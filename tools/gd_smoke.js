// 守護家園 畫面冒煙測試(無頭瀏覽器,不截圖):遊戲、編輯器、試看板開得起來、沒有 console error、注音不會破版;node tools/gd_smoke.js [game|editor|board]
const http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
let pw; try { pw = require('playwright'); } catch (e) { console.log('沒有 playwright:編輯器、試看板改用 Chrome 測;遊戲畫面請跑 ../交接工具/smoke/run.mjs t_guard.js'); try { require('child_process').execFileSync(process.execPath, [path.join(__dirname, 'gd_page_smoke.js')], { stdio: 'inherit' }); process.exit(0); } catch (x) { process.exit(1); } }
const TY = { js: 'text/javascript', html: 'text/html', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', woff2: 'font/woff2', mp3: 'audio/mpeg' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TY[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
const only = process.argv[2]; let bad = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) bad++; };
/** 找跑出容器的東西:橫向超出面板、卡片,或字被切掉 */
const OVER = sel => {
  const out = []; document.querySelectorAll(sel).forEach(box => { const B = box.getBoundingClientRect(); box.querySelectorAll('.zy,.btn,button,b,span,div').forEach(e => { const q = e.getBoundingClientRect(); if (q.width && (q.right > B.right + 2 || q.left < B.left - 2)) out.push((e.textContent || e.tagName).slice(0, 20)); }); });
  return [...new Set(out)].slice(0, 6);
};
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://127.0.0.1:' + srv.address().port, br = await pw.chromium.launch(require('./browser.js'));
  const open = async (url, vp) => {
    const pg = await (await br.newContext({ viewport: vp || { width: 1024, height: 768 }, serviceWorkers: 'block' })).newPage(), er = []; pg.on('pageerror', e => er.push('pageerror ' + e.message + ' ' + String(e.stack).split('\n')[1])); pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_|net::/.test(m.text())) er.push(m.text()); });
    await pg.goto(base + url, { waitUntil: 'load' }); await pg.waitForTimeout(400); return [pg, er];
  };
  const game = async zy => {
    const T = zy ? '注音' : '一般', [pg, er] = await open('/index.html');
    await pg.evaluate(zy => {
      window.__fr = Object.keys(GD.HIDE).filter(k => GD.HIDE[k].by && !FRIENDS[GD.HIDE[k].by]);
      S = migrateSave({ name: 'smoke', active: 'a', eels: { a: mkEel('橘橘'), b: mkEel('白白') }, ver: SAVE_VER, t: Date.now() }); S.settings = Object.assign(S.settings || {}, { zy, mute: true }); ZY_ON = zy; S.friends = ['mochi', 'biscuit', 'dot', 'mole', 'cactus'];
      const G = gdSave(); G.tech = []; screen('bg-game', '<div id="play"></div>'); GAMES.guard(document.querySelector('#play'), () => { }, null, [Object.assign({ gi: 3 }, {})]);
    }, zy);
    ok((await pg.evaluate(() => window.__fr)).length === 0, T + ':隱藏獎勵的朋友都存在'); await pg.waitForTimeout(500);
    ok(await pg.evaluate(() => !!document.querySelector('.overlay .pb') && document.querySelectorAll('.overlay .btn').length > 25), T + ':出發畫面有所有塔');
    let o = await pg.evaluate(OVER, '.overlay .panel'); ok(!o.length, T + ':出發畫面沒有超出 ' + o);
    // 進化樹:每一種塔
    const evo = await pg.evaluate(async ([OV]) => {
      const f = eval('(' + OV + ')'), bad = [], n = {}; for (const k of GD.TOWER_KEYS.filter(k => !GD.TOWERS[k].pol)) { const o = __gd.evo(k); await new Promise(r => setTimeout(r, 60)); const c = o.querySelectorAll('[data-n]').length, l = o.querySelectorAll('.gdlines path').length; if (c !== Object.keys(GD.SPEC[k]).length || l < 10) bad.push(k + ':' + c + '/' + l); const x = [...o.querySelectorAll('[data-n]')].filter(e => e.scrollWidth > e.clientWidth + 1); if (x.length) bad.push(k + ' 卡片字超出'); const v = f('.overlay:last-child .panel'); if (v.length) bad.push(k + ' ' + v); o.remove(); } return bad;
    }, [OVER.toString()]); ok(!evo.length, T + ':28 棵進化樹都畫得出來、不破版 ' + evo.join('|'));
    o = await pg.evaluate(async () => { const o = __gd.evoBook(), n = o.querySelectorAll('.btn').length; o.remove(); __gd.hideTable(); const m = document.querySelectorAll('.overlay:last-child .row').length; document.querySelector('.overlay:last-child').remove(); return [n, m]; }); ok(o[0] >= 27 && o[1] >= 27, T + ':進化樹目錄、隱藏獎勵 ' + o);
    // 科技樹每一枝
    o = await pg.evaluate(async OV => { const f = eval('(' + OV + ')'), bad = []; for (const b of Object.keys(GD.TECH)) { __gd.techTree(null, b); await new Promise(r => setTimeout(r, 60)); const v = f('.overlay:last-child .panel'); if (v.length) bad.push(b + v); document.querySelector('.overlay:last-child').remove(); } return bad; }, OVER.toString()); ok(!o.length, T + ':科技樹不破版 ' + o);
    // 開打:蓋塔、升級、進化、合體、領域、面板
    const r = await pg.evaluate(async OV => {
      const f = eval('(' + OV + ')'), bad = [], wait = ms => new Promise(r => setTimeout(r, ms)), chk = n => { const v = f('#play > div:last-child'); if (v.length) bad.push(n + ':' + v); };
      const clear = () => { document.querySelectorAll('.overlay .pf .btn.go').forEach(b => b.click()); };
      __gd.loadout({ school: 'phys', towers: GD.TOWER_KEYS.filter(k => !GD.TOWERS[k].pol), team: ['eelA', 'eelB'] }); let W = __gd.W; W.gold = 1e6; W.tk = Object.assign({}, W.tk); Object.values(GD.TECH).forEach(B => B.t.forEach(row => row.forEach(N => Object.keys(N.fx).forEach(k => { if (/^(evo|fuse|merge|fieldAdv)/.test(k)) W.tk[k] = 1; }))));
      const spots = []; for (let y = 60; y < GD.H - 40; y += 20) for (let x = 60; x < GD.W - 40; x += 20) if (GD.canBuild(W, x, y) && spots.every(s => Math.hypot(s[0] - x, s[1] - y) > 60)) spots.push([x, y]);
      __gd.buildPanel(...spots[0]); await wait(30); chk('蓋塔選單'); __gd.closePanel();
      const up = (t, path) => { while (t.lv < 9) { const P = GD.picks(t); t.stat && 0; if (!GD.upgrade(W, t, P ? path.shift() || P.find(p => GD.canPick(W, t, p)) : null)) return false; __gd.towerPanel(t); chk(t.k + t.lv); } return true; };
      const put = k => { const s = GD.spots(W, GD.TOWERS[k])[0]; return s ? GD.build(W, s.x, s.y, k) : null; };      // 塔佔 1、2、4 格:照遊戲的規則找空位
      for (const k of W.allow.slice()) { W.towers.length = 0; const t = put(k); if (!t) { bad.push('蓋不了 ' + k); continue; } if (!up(t, []) && !(GD.picks(t) || []).every(p => /^要電/.test(GD.pickWhy(W, t, p)))) bad.push('升不滿 ' + k + t.lv); clear(); }
      if (GD.MERGE) for (const [key, M] of Object.entries(GD.MERGE)) {      // 合體:兩座放在一起,各走配方的路
        W.towers.length = 0; const [A, B] = M.from, route = (k, ids) => { const t2 = (ids && ids[0]) || Object.keys(GD.SPEC[k]).find(i => i[0] === '2'); return [GD.specReqs(k, t2)[0], t2]; }, mk = ([k, ids], d) => { const t = put(k); if (!t) return null; const p = route(k, ids); Object.assign(t, { k, D: GD.TOWERS[k], x: 500 + d, y: 300, lv: 6, specPath: p, p1: p[0], p2: p[1] }); t.stat = GD.tstat(t, W); return t; };
        const a = mk(A, 0), b = mk(B, 60); if (!a || !b) { bad.push(key + ' 蓋不了'); continue; } __gd.towerPanel(a); chk('合體選單'); if (![...document.querySelectorAll('#play .btn')].some(x => x.textContent.includes('🤝'))) bad.push(key + ' 沒有合體鈕'); const n = GD.merge(W, a, key); if (!n) { bad.push(key + ' 合不起來 ' + GD.merges(W, a).map(m => m.why)); continue; } __gd.towerPanel(n); chk('合體塔'); if (W.towers.length !== 1) bad.push(key + ' 沒有空出一格');
      }
      __gd.closePanel(); { const a0 = W.allow, tk0 = W.tk; W.allow = ['heat', 'wind', 'water', 'elec', 'cold', 'quake']; W.tk = {}; W.coreN = 2; __gd.corePick(); await wait(80); const n = document.querySelectorAll('.gdcore').length, v = f('.overlay:last-child .panel'); if (n !== 6 || v.length) bad.push('元素核心 ' + n + v); document.querySelector('.gdcore .btn.ok').click(); await wait(80); if (W.coreN !== 1 || W.core.fire !== 1) bad.push('選元素核心沒有用'); W.coreN = 0; clear(); W.allow = a0; W.tk = tk0; W.core = {}; }
      document.querySelectorAll('.overlay').forEach(o => o.remove()); { W.hand = ['bench', 'heart', 'swarm']; __gd.cardPick(); await wait(400); const n = document.querySelectorAll('.gdcard').length, im = [...document.querySelectorAll('.gdcpic img')].filter(i => i.naturalWidth === 512).length, v = f('.overlay:last-child .panel'); if (n !== 3 || im !== 3 || v.length) bad.push('補給箱 ' + n + ' 圖 ' + im + v); document.querySelector('.gdcard .btn.ok').click(); await wait(80); if (W.hand || W.bench !== 1 || document.querySelector('.gdcard')) bad.push('選補給箱沒有用'); W.bench = 0; W.cards = null; clear(); }
      __gd.closePanel(); let F = null; for (let d = 80; d < W.routes[0].len - 80 && !F; d += 20) { const [x, y] = GD.at(W.routes[0], d); if (GD.fieldAt(W, x, y)) F = [x, y]; } __gd.fieldPanel(...F); await wait(30); chk('領域選單'); __gd.closePanel(); const fl = GD.setField(W, 'puddle', ...F); if (!fl) bad.push('放不了領域'); else { __gd.fieldInfo(fl); chk('領域說明'); }
      __gd.closePanel(); ['water', 'elec', 'heat', 'wind', 'quake', 'bat'].forEach((k, i) => { const s = spots[i]; if (s) GD.build(W, s[0], s[1], k); });
      [...document.querySelectorAll('.btn')].find(b => b.textContent.includes('開始')) && GD.callWave(W); const t0 = W.t; for (let i = 0; i < 60; i++) { __gd.run(60); await wait(5); clear(); if (FRZ.on) await wait(30); } await wait(300);
      return { bad, t: W.t - t0, n: W.towers.length, f: W.fields.length };
    }, OVER.toString());
    ok(!r.bad.length, T + ':蓋塔、進化、合體、領域面板 ' + r.bad.slice(0, 8).join('|')); ok(r.t > 10, T + ':打了 ' + r.t.toFixed(0) + ' 秒'); ok(!er.length, T + ':沒有 console error ' + er.slice(0, 4).join('|')); await pg.close();
  };
  const jobs = []; if (!only || only === 'game') jobs.push(game(false), game(true));
  if (!only || only === 'editor') jobs.push(require('./gd_smoke_edit.js').editor(open, ok, OVER));
  if (!only || only === 'board') jobs.push(require('./gd_smoke_edit.js').board(open, ok, OVER));
  await Promise.all(jobs.map(j => j.catch(e => ok(false, '測試當掉 ' + e.message.slice(0, 600))))); await br.close(); srv.close(); console.log(bad ? '有 ' + bad + ' 項不過 ✗' : 'ALL OK'); process.exit(bad ? 1 : 0);
})();
