'use strict';
/* 把一款小遊戲單獨打包成能自己跑、能離線的網頁(以後可以各自上架)。不改正式遊戲的程式。
     node tools/pack.js                  有哪些可以打包
     node tools/pack.js guard            產生 dist/guard/(不進 git)
     node tools/pack.js guard --test     產生後用無頭瀏覽器試玩:開始畫面、關卡表、第 1 關、存檔、注音、沒有錯誤、沒有少檔案(要有 playwright)
     node tools/pack.js all --test       全部
   做法:設定在 solo/solo.json。整支放進去的有共用底座(BASE)、solo/host.js(替身)、這款遊戲自己的檔;
   還缺的全域名稱,從正式遊戲「只抓那一段宣告」放進 lib.js,一層一層抓到不缺為止。
   抓進來太多(LIMIT)代表這款遊戲又和別的系統黏在一起了:去 solo/host.js 加替身,或把相依拿掉。 */
const fs = require('fs'), path = require('path'), cp = require('child_process'), ROOT = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
if (require.main === module && !process.execArgv.includes('--expose-internals')) process.exit(cp.spawnSync(process.execPath, ['--expose-internals', __filename, ...process.argv.slice(2)], { stdio: 'inherit' }).status ?? 1);
const { scan, build } = require('./mod.js'), CFG = JSON.parse(rd('solo/solo.json')), LIMIT = 60 * 1024;
const BASE = ['zhuyin.js', 'voice.js', 'emolist.js', 'emoart.js', 'uikit.js', 'zhuyin2.js', 'zhuyin3.js', 'zhuyin4.js', 'solverw.js'];
const CREDITS = ['字型:NoreenRound,由開源字型裁切改名,授權 SIL Open Font License 1.1(fonts/OFL.txt)。', '畫面、文字和程式:花園鰻大冒險。'];

/** 頂層宣告:名稱 → { 檔, 位置, 原文 } */
function decls(G) {
  const A = require('internal/deps/acorn/acorn/dist/acorn'), D = new Map();
  G.files.forEach((f, fi) => { const s = rd(f); for (const n of A.parse(s, { ecmaVersion: 'latest' }).body) if (/Declaration$/.test(n.type)) { const t = s.slice(n.start, n.end); for (const x of scan(t).defs.keys()) if (!D.has(x)) D.set(x, { f, fi, at: n.start, t }); } }); return D;
}
/** 從 files 出發,找出要從正式遊戲抓哪幾段 */
function need(G, D, files) {
  const have = new Set(), pull = new Map(), q = [], bad = []; const add = r => { r.defs.forEach((k, x) => have.add(x)); return r; };
  files.map(f => [f, add(scan(rd(f)))]).forEach(([f, r]) => r.refs.forEach((v, x) => q.push([x, f])));
  while (q.length) { const [x, by] = q.pop(); if (have.has(x) || pull.has(x) || !G.own.has(x)) continue; if (GUARDED.has(x) && BASE.includes(by)) continue; const d = D.get(x); if (!d) { bad.push(`${x}(${by} 要用)`); continue; } pull.set(x, Object.assign({ by }, d)); scan(d.t).refs.forEach((v, y) => q.push([y, x])); }
  return { pull, bad };
}
/** 底座裡用 typeof 保護、沒有也能跑的名稱:不抓 */
const GUARDED = new Set(['friendSrc', 'saOwn', 'CHAINS', 'CHAINS4', 'ECODB', '_fa', 'AH', 'MK', 'RH', 'CZ', 'PESTS', 'DECOR', 'FARM_T', 'SHOP']);
const copy = (from, to) => { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.cpSync(path.join(ROOT, from), to, { recursive: true }); };

function pack(k) {
  const C = CFG[k], G = build(), D = decls(G), out = path.join(ROOT, 'dist', k), own = fs.existsSync(path.join(ROOT, `solo/${k}.js`)) ? [`solo/${k}.js`] : [], mine = C.files.filter(f => !f.startsWith('vendor/'));
  const { pull, bad } = need(G, D, [...BASE, 'solo/host.js', ...own, ...mine]); if (bad.length) throw Error('這些名稱沒辦法單獨抓,要在 solo/host.js 給替身:' + bad.join('、'));
  const seen = new Set(), L = [...pull.values()].filter(d => { const i = d.f + d.at; return !seen.has(i) && seen.add(i); }).sort((a, b) => a.fi - b.fi || a.at - b.at); let last = '';
  const lib = "'use strict';\n/* 自動產生(tools/pack.js):從正式遊戲抓來的共用程式,不要手改 */\n" + L.map(d => { const h = d.f !== last ? `\n/* ${d.f} */\n` : ''; last = d.f; return h + d.t; }).join('\n') + '\n';
  if (lib.length > LIMIT) throw Error(`從正式遊戲抓了 ${Math.round(lib.length / 1024)} KB,超過 ${LIMIT / 1024} KB:有東西黏進來了。最大的:` + L.sort((a, b) => b.t.length - a.t.length).slice(0, 6).map(d => d.t.slice(0, 40).split('\n')[0]).join(' | '));
  fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  const js = [...BASE, 'solo/host.js', ...own, 'lib.js', ...C.files]; js.filter(f => f !== 'lib.js').forEach(f => copy(f, path.join(out, f))); fs.writeFileSync(path.join(out, 'lib.js'), lib);
  ['style.css', 'fonts', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'].forEach(f => copy(f, path.join(out, f))); C.img.forEach(f => copy('img/' + f, path.join(out, 'img', f)));
  const text = js.filter(f => !/emolist|vendor/.test(f)).map(f => fs.readFileSync(path.join(out, f), 'utf8')).join(''), EMO = JSON.parse(rd('emolist.js').match(/const EMO = (\{.*?\})/)[1]);      // Emoji 的圖只帶用得到的
  Object.entries(EMO).map(([e, p]) => [e, p.includes('/') ? `img/${p}.webp` : `img/emo/${p}.webp`]).filter(([e, f]) => text.includes(e) && fs.existsSync(path.join(ROOT, f))).forEach(([e, f]) => copy(f, path.join(out, f)));
  fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify({ name: C.title, short_name: C.title, lang: 'zh-Hant', start_url: './index.html', display: 'standalone', orientation: 'landscape', background_color: C.color, theme_color: C.color, icons: [192, 512].map(n => ({ src: `icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png' })) }, null, 1));
  const filt = rd('index.html').match(/<svg width="0"[\s\S]*?<\/svg>/)[0], cfg = JSON.stringify({ key: k, title: C.title, sub: C.sub, store: C.store, games: C.games, credits: CREDITS });
  fs.writeFileSync(path.join(out, 'index.html'), `<!doctype html>\n<html lang="zh-TW">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="theme-color" content="${C.color}">\n<link rel="manifest" href="manifest.json">\n<link rel="apple-touch-icon" href="apple-touch-icon.png">\n<link rel="icon" href="icon-192.png">\n<title>${C.title}</title>\n<link rel="stylesheet" href="style.css">\n</head>\n<body>\n${filt}\n<div id="sa"></div>\n<div id="vp"><div id="stage"></div></div>\n<script>window.SOLO=${cfg}</script>\n${js.map(f => `<script src="${f}"></script>`).join('\n')}\n<script>soloBoot();if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js')</script>\n</body>\n</html>\n`);
  const all = []; (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? walk(p) : all.push(p); } })(out); const rel = all.map(p => path.relative(out, p).replace(/\\/g, '/')), h = require('crypto').createHash('sha1'); all.forEach(p => h.update(fs.readFileSync(p)));
  fs.writeFileSync(path.join(out, 'sw.js'), `const V='${k}-${h.digest('hex').slice(0, 10)}',F=${JSON.stringify(['./', ...rel])};\naddEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>skipWaiting())));\naddEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('${k}-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));\naddEventListener('fetch',e=>{if(e.request.method==='GET')e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request)))});\n`);
  const size = all.reduce((t, p) => t + fs.statSync(p).size, 0); console.log(`✓ dist/${k}:${rel.length} 個檔,${(size / 1048576).toFixed(1)} MB;從正式遊戲抓 ${L.length} 段(${Math.round(lib.length / 1024)} KB):${[...new Set(L.map(d => d.f))].sort().join(' ')}`); return out;
}

async function test(k) {
  const http = require('http'), TY = { js: 'text/javascript', html: 'text/html', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2' }, dir = path.join(ROOT, 'dist', k), miss = []; let bad = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + k + ':' + m); if (!c) bad++; };
  const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(dir, u === '/' ? 'index.html' : u); if (!f.startsWith(dir) || !fs.existsSync(f)) { if (!/audio\/|favicon/.test(u)) miss.push(u); r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TY[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }); await new Promise(r => srv.listen(0, r));
  const b = await require('playwright').chromium.launch(require('./browser.js')), p = await (await b.newContext({ viewport: { width: 1024, height: 768 }, serviceWorkers: 'block' })).newPage(), er = []; p.on('pageerror', e => er.push(e.message)); p.on('console', m => m.type() === 'error' && !/404/.test(m.text()) && er.push(m.text()));
  const click = async t => { await p.locator('.btn', { hasText: t }).last().click({ timeout: 5000, force: true }); await p.waitForTimeout(250); }, url = `http://127.0.0.1:${srv.address().port}/`, C = CFG[k];
  try {
    await p.goto(url); await p.waitForTimeout(500); ok(await p.evaluate(t => document.querySelector('.title').textContent.includes(t), C.title.slice(0, 2)), '開始畫面'); await click('開始玩'); ok(await p.locator('.mgcell').count() > 5, '關卡表 ' + await p.locator('.mgcell').count() + ' 格'); await p.locator('.mgcell').first().click(); await p.waitForTimeout(400); ok(await p.evaluate(() => !!document.querySelector('#play')), '進得去第 1 關');
    for (let i = 0; i < 4; i++) { const g = p.locator('.overlay .pf .btn.go'); if (!await g.count()) break; await g.last().click({ force: true }); await p.waitForTimeout(400); } await p.waitForTimeout(1200); ok(await p.evaluate(() => { const c = document.querySelector('#play canvas'); if (!c) return false; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const s = new Set(); for (let i = 0; i < d.length; i += 4004) s.add(d[i] + ',' + d[i + 1] + ',' + d[i + 2]); return s.size > 3; }), '遊戲畫面有畫出來');
    const r = await p.evaluate(g => { const { J } = mgSettle(g, 1, { ok: [true, true] }); return [J.s, mgState().next[g], !!localStorage.getItem(SOLO.store)]; }, C.games[0]); ok(r[0] === 3 && r[1] === 2 && r[2], '過關:3 顆星、開第 2 關、有存檔'); await p.evaluate(g => mgCard(g, 1, Object.assign(judgeStars(g, { ok: [true, true] }), { g }), { newStars: [], best: true, old: null }, [], { got: 0, ups: [] }, 0), C.games[0]); await p.waitForTimeout(200); ok(await p.locator('.overlay.mgc').count() === 1, '結算卡');
    await p.reload(); await p.waitForTimeout(400); await click('注音：關'); ok(await p.locator('.zy').count() > 3, '注音打開'); await p.locator('.scr > .btn.go').first().click(); await p.waitForTimeout(300); ok(await p.evaluate(g => mgState().next[g] === 2, C.games[0]), '重開後進度還在'); await p.evaluate(() => { ZY_ON = false; S.settings.zy = false; home(); }); await click('關於'); ok(await p.locator('.overlay').count() === 1, '關於頁');
  } catch (e) { ok(false, '試玩中斷:' + e.message.split('\n')[0]); }
  ok(!er.length, '沒有程式錯誤 ' + [...new Set(er)].slice(0, 4).join(' | ')); ok(!miss.length, '沒有少檔案 ' + [...new Set(miss)].slice(0, 8).join(' ')); await b.close(); srv.close(); return bad;
}
(async () => {
  const a = process.argv.slice(2), ks = a[0] === 'all' ? Object.keys(CFG) : a.filter(x => CFG[x]); if (!ks.length) return console.log(Object.entries(CFG).map(([k, c]) => `${k}　${c.title}`).join('\n') + '\n\nnode tools/pack.js <代號|all> [--test]');
  for (const k of ks) pack(k); if (a.includes('--test')) process.exitCode = (await Promise.all(ks.map(test))).some(Boolean) ? 1 : 0;
})().catch(e => { console.log('✗ ' + e.message); process.exitCode = 1; });
