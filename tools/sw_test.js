// sw.js 的測試(file:// 冒煙測試不會啟動 service worker):配音 Range 切段、離線、逾時退快取、FILES 都存在;node tools/sw_test.js
const vm = require('vm'), fs = require('fs'), path = require('path'), assert = require('assert/strict');
const root = path.join(__dirname, '..'), src = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
const MP3 = Buffer.from('0123456789'), HD = { headers: { 'Content-Type': 'audio/mpeg' } };

/** 開一個全新的 service worker;net(網址) 是假的網路;putFail = 快取寫不進去;計時器快 100 倍 */
function boot(net, putFail) {
  const on = {}, store = new Map(), log = [];
  const cache = n => { if (!store.has(n)) store.set(n, new Map()); const m = store.get(n); return { match: async r => { const v = m.get(r.url); return v && v.clone(); }, put: async (r, v) => { if (putFail) throw new Error('滿了'); if (v.status === 206) throw new TypeError('206 不能存'); m.set(r.url, new Response(await v.arrayBuffer(), { status: v.status, headers: v.headers })); }, addAll: async () => { } }; };
  const ctx = vm.createContext({
    self: { addEventListener: (t, f) => { on[t] = f; }, skipWaiting() { }, clients: { claim() { } } }, Response, AbortController, Request: function () { }, clearTimeout, setTimeout: (f, ms) => setTimeout(f, ms / 100),
    caches: { open: async n => cache(n), keys: async () => [...store.keys()], delete: async k => store.delete(k), match: async r => { for (const m of store.values()) if (m.has(r.url)) return m.get(r.url).clone(); } },
    fetch: async (q, o) => { log.push(q); return net(typeof q === 'string' ? q : q.url, o); }
  });
  vm.runInContext(src + ';this.FILES = FILES;', ctx);
  const get = async (p, range) => {
    let res; const wait = [];
    on.fetch({ request: { url: 'https://x/' + p, method: 'GET', headers: new Headers(range ? { Range: range } : {}) }, respondWith: v => { res = v; }, waitUntil: v => wait.push(v) });
    const r = await res; return { r, body: r && Buffer.from(await r.clone().arrayBuffer()).toString(), saved: () => Promise.all(wait) };
  };
  return { get, log, store, cache, FILES: ctx.FILES, has: p => [...store.values()].some(m => m.has('https://x/' + p)) };
}
const T = {
  async '配音切段:第一次下載和離線第二次都對'() {
    let on = true; const s = boot(() => { if (!on) throw new TypeError('沒網路'); return new Response(MP3, HD); });
    const chk = async () => {
      for (const [q, body, cr] of [['bytes=0-1', '01', '0-1/10'], ['bytes=2-5', '2345', '2-5/10'], ['bytes=7-', '789', '7-9/10'], ['bytes=-3', '789', '7-9/10'], ['bytes=8-99', '89', '8-9/10'], ['bytes=-99', '0123456789', '0-9/10']]) {
        const g = await s.get('audio/a.mp3', q), h = k => g.r.headers.get(k); await g.saved();
        assert.equal(g.r.status, 206, q); assert.equal(g.body, body, q); assert.equal(h('Content-Range'), 'bytes ' + cr, q); assert.equal(h('Content-Length'), String(body.length), q); assert.equal(h('Content-Type'), 'audio/mpeg'); assert.equal(h('Accept-Ranges'), 'bytes');
      }
      for (const q of ['bytes=10-', 'bytes=99-100', 'bytes=-0']) { const g = await s.get('audio/a.mp3', q); assert.equal(g.r.status, 416, q); assert.equal(g.r.headers.get('Content-Range'), 'bytes */10', q); }
      for (const q of [undefined, 'bytes=-', 'bytes=5-2', 'bytes=0-1,4-5']) { const g = await s.get('audio/a.mp3', q); assert.equal(g.r.status, 200, String(q)); assert.equal(g.body, '0123456789', String(q)); }
    };
    await chk(); assert.equal(s.log.length, 1, '只下載一次'); assert.equal(s.log[0], 'https://x/audio/a.mp3', '用網址抓,不帶 Range'); assert.ok(s.store.get('eel-audio').has('https://x/audio/a.mp3'));
    on = false; await chk();
  },
  async '同一個檔同時要兩次只下載一次'() {
    const s = boot(() => new Response(MP3, HD)), [a, b] = await Promise.all([s.get('audio/a.mp3', 'bytes=0-1'), s.get('audio/a.mp3', 'bytes=2-')]);
    assert.deepEqual([a.body, b.body, s.log.length], ['01', '23456789', 1]);
  },
  async '404 原樣回傳、不存,下次重新抓'() {
    const s = boot(() => new Response('no', { status: 404 }));
    for (let i = 1; i < 3; i++) { const g = await s.get('audio/a.mp3', 'bytes=0-1'); await g.saved(); assert.equal(g.r.status, 404); assert.ok(!s.has('audio/a.mp3')); assert.equal(s.log.length, i); }
  },
  async '配音下載卡住會逾時放棄,下次重新抓'() {
    let stuck = true; const s = boot((u, o) => stuck ? new Promise((_, no) => o.signal.addEventListener('abort', () => no(o.signal.reason))) : new Response(MP3, HD));
    await assert.rejects(s.get('audio/a.mp3', 'bytes=0-1'), { name: 'AbortError' }); await new Promise(r => setTimeout(r, 20)); stuck = false;
    assert.equal((await s.get('audio/a.mp3', 'bytes=0-1')).body, '01'); assert.equal(s.log.length, 2);
  },
  async '快取寫不進去還是能播'() { const g = await boot(() => new Response(MP3, HD), true).get('audio/a.mp3', 'bytes=0-1'); await g.saved(); assert.equal(g.body, '01'); },
  async '逾時有快取就先用快取,晚到的新檔照樣存'() {
    const s = boot(() => new Promise(r => setTimeout(() => r(new Response('新')), 300))); await s.cache('舊版').put({ url: 'https://x/game.js' }, new Response('舊'));
    const g = await s.get('game.js'); assert.equal(g.body, '舊'); await g.saved(); await new Promise(r => setTimeout(r, 20));
    const V = /VERSION = '([^']+)'/.exec(src)[1]; assert.equal(await s.store.get(V).get('https://x/game.js').clone().text(), '新');
  },
  async '逾時沒有快取就等到下載完'() { assert.equal((await boot(() => new Promise(r => setTimeout(() => r(new Response('新')), 300))).get('game.js')).body, '新'); },
  async '沒網路用快取'() { const s = boot(() => { throw new TypeError('沒網路'); }); await s.cache('v').put({ url: 'https://x/game.js' }, new Response('舊')); assert.equal((await s.get('game.js')).body, '舊'); },
  async '360 全景:不預載,看過一次離線也能開'() {
    let on = true; const s = boot(() => { if (!on) throw new TypeError('沒網路'); return new Response('全景'); }), u = 'img/pano/yehliu_1_book.webp';
    assert.ok(!s.FILES.some(f => f.startsWith('img/pano/')), '不放進 FILES'); assert.ok(s.FILES.includes('pano.js'));
    await (await s.get(u)).saved(); await new Promise(r => setTimeout(r, 20)); assert.ok(s.store.get('eel-art').has('https://x/' + u)); on = false; assert.equal((await s.get(u)).body, '全景');
  },
  async 'FILES 每一個都在,大小寫也一樣'() {      // Windows 不分大小寫、線上分,所以逐層比對檔名;少一個就整個裝不起來
    const F = boot(() => { }).FILES, bad = F.filter(f => {
      const pathname = f.split('?')[0].replace(/\/$/, '/index.html').replace(/^\.\//, '');
      return !pathname.split('/').reduce((d, n) => d && fs.readdirSync(d).includes(n) && path.join(d, n), root);
    });
    assert.deepEqual([...bad], []); assert.equal(new Set(F).size, F.length, '有重複');
  },
  async '小鎮壓縮模型與原始 GLB 逐位元組相同'() {
    const source = fs.readFileSync(path.join(root, 'try/meadow.glb.js'), 'ascii').split("'")[1];
    const compressed = fs.readFileSync(path.join(root, 'try/meadow.bin'));
    assert.ok(require('zlib').gunzipSync(compressed).equals(Buffer.from(source, 'base64')));
  },
  async '離線小鎮預載所有樣式及腳本，包含原本的查詢字串'() {
    const html = fs.readFileSync(path.join(root, 'try/index.html'), 'utf8');
    const files = new Set(boot(() => {}).FILES);
    assert.ok(files.has('try/'));
    for (const [, file] of html.matchAll(/<(?:script src|link rel="stylesheet" href)="([^"]+)"/g)) {
      const url = new URL(file, 'https://example.test/try/');
      assert.ok(files.has(url.pathname.slice(1) + url.search), file);
    }
    for (const file of fs.readdirSync(path.join(root, 'try/img')).filter(f => /^eel_.*\.webp$/.test(f))) {
      assert.ok(files.has('try/img/' + file), file);
    }
  }
};
(async () => { let bad = 0; for (const k in T) try { await T[k](); console.log('✓ ' + k); } catch (e) { bad++; console.log('✗ ' + k + '\n  ' + e.message); } console.log(bad ? `有 ${bad} 項不過 ✗` : 'ALL OK'); process.exit(bad ? 1 : 0); })();
