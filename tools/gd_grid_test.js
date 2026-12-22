// 守護家園 虛線格子(佔地)測試:node tools/gd_grid_test.js
const fs = require('fs'), path = require('path'), vm = require('vm'), root = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const ctx = vm.createContext({ Math, console }); vm.runInContext(rd('pests.js').match(/const PESTS = \[[\s\S]*?\n\];/)[0], ctx);
for (const f of ['guard.js', 'guard_trait.js', 'guard_tech.js', 'guard_fx.js', 'guard_content.js', 'guard_auto.js', 'guard_lv.js']) vm.runInContext(rd(f), ctx, { filename: f });
vm.runInContext('this.GD = GD; this.PESTS = PESTS;', ctx); const GD = ctx.GD, C = GD.CELL; let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
// 測試地圖:一條橫的路(第 6 列),上下各一塊;右邊有一塊 3×3、隔一欄再一塊 3×3
GD.MAPS._t = { n: '測試', routes: [[[-20, 260], [940, 260]]], home: [962, 260], rally: [[500, 260]], pads: [[2, 2, 4, 4], [2, 7, 4, 4], [10, 2, 3, 3], [14, 2, 3, 3]] };
const L = { ch: 1, map: '_t', gold: 220, waves: [{ g: [['armyworm', 3, 1]] }], star3: [] };
const mk = (tk = {}) => { const W = GD.init(L, { pests: ctx.PESTS, towers: GD.TOWER_KEYS, tk }); W.gold = 1e6; return W; }, at = (c, r) => [(c + .5) * C, (r + .5) * C], b = (W, k, c, r, rot) => GD.build(W, ...at(c, r), k, rot);
{ // 資料:每座塔、每座合體塔都有佔地,只有 1、2、4 格
  GD.TOWER_KEYS.concat(GD.MERGE_KEYS).forEach(k => { const D = GD.TOWERS[k] || GD.MERGE[k].D; ok(Array.isArray(D.footprint) && [1, 2, 4].includes(GD.cells(D)) && Math.max(...D.footprint) <= 2, k + ' 佔地不對'); });
  Object.values(GD.MERGE).forEach(M => ok(GD.cells(M.D) === Math.max(...M.from.map(f => GD.cells(GD.TOWERS[f[0]]))), M.D.n + ' 合體後不是佔比較大那座的格數'));
}
{ // 蓋塔:對齊格子、不能重疊、不能超出虛線、會自動轉向、1 座 4 格塔佔 4 格
  const W = mk(), q = b(W, 'quake', 2, 2); ok(q && q.fp.join() === '2,2,2,2' && q.x === 120 && q.y === 120, '2×2 沒有對齊格子 ' + (q && q.fp));
  ok(!b(W, 'light', 3, 3), '蓋到別的塔上面'); ok(!b(W, 'light', 6, 3), '蓋到虛線外面'); ok(!b(W, 'light', 2, 6), '蓋到路上'); ok(b(W, 'light', 4, 2), '旁邊的空格蓋不了');
  const w = b(W, 'water', 4, 3); ok(w && w.fp[2] === 1 && w.fp[3] === 2, '1×2 沒有直放 ' + (w && w.fp)); const h = b(W, 'water', 2, 4, 1); ok(h && h.fp[2] === 2 && h.fp[3] === 1 && GD.isRot(h), '轉 90 度沒有橫放');
  b(W, 'light', 2, 5); const n = b(W, 'water', 3, 5); ok(n && n.fp.join() === '3,5,2,1', '直的放不下沒有自動轉成橫的 ' + (n && n.fp)); ok(!GD.canBuild(W, ...at(5, 5), 'quake') || GD.fit(W, GD.TOWERS.quake, ...at(5, 5)), '4 格放不下的判斷'); ok(GD.ghost(W, GD.TOWERS.quake, ...at(3, 4)).ok === 0 && GD.ghost(W, GD.TOWERS.quake, ...at(11, 3)).ok === 1, '預覽的紅綠框');
  const used = new Set(); W.towers.forEach(t => { for (let y = 0; y < t.fp[3]; y++) for (let x = 0; x < t.fp[2]; x++) { const k = (t.fp[0] + x) + ',' + (t.fp[1] + y); ok(!used.has(k), '兩座塔佔到同一格 ' + k); used.add(k); } });
}
{ // 搬家(可以和自己原本的格子重疊)、賣掉空出格子
  const W = mk({ move: 1 }), q = b(W, 'quake', 2, 2); ok(GD.move(W, q, ...at(4, 3)) && q.fp[0] > 2, '搬不到旁邊'); ok(!GD.move(W, q, ...at(8, 3)), '搬到虛線外面'); GD.sell(W, q); ok(b(W, 'quake', 4, 3), '賣掉的塔還佔著格子');
}
{ // 分享元素:隔一條路、跨虛線區塊的鄰近格都連得到(最遠的 4 格對 4 格也要)
  const I = GD.INTERACTIONS, big = GD.TOWER_KEYS.filter(k => GD.cells(GD.TOWERS[k]) === 4), pair = [...big].flatMap(a => big.map(c => [a, c])).find(([a, c]) => a !== c && I[GD.ttKey(a, c)]); ok(pair, '沒有兩座 4 格塔的組合');
  const W = mk(), a = b(W, pair[0], 2, 5), c = b(W, pair[1], 2, 7); GD.relink(W); ok(a && c && W.links.length > 0, '隔一條路的兩座 4 格塔沒有連起來'); const V = mk(), e = b(V, 'water', 12, 2), f = b(V, 'cold', 14, 2); GD.relink(V); ok(e && f && V.links.length > 0, '跨虛線區塊沒有連起來');
}
{ // 合體:12 種都合得起來(隔一條路、同一塊),合體後佔地對、不重疊;被點的是哪一座都行
  GD.MERGE_KEYS.forEach(key => [0, 1].forEach(i => {
    const M = GD.MERGE[key], W = mk({ [M.tech]: 1 }), [A, B] = M.from, a = b(W, A[0], 2, 5), c = b(W, B[0], 2, 7); if (!a || !c) return ok(0, key + ' 蓋不了');
    [[a, A], [c, B]].forEach(([t, F]) => { t.lv = 6; const id = (F[1] || [])[0]; if (id) t.specPath = GD.specReqs(t.k, id).slice(0, 1).concat(id); }); const n0 = GD.cells(a.D) + GD.cells(c.D), n = GD.merge(W, i ? a : c, key);
    ok(n && n.fp[2] * n.fp[3] === GD.cells(M.D) && GD.cells(M.D) <= n0 && W.towers.length === 1 && GD.cellsFree(W, ...n.fp, [n]), key + ' 合體後佔地不對 ' + (n ? n.fp : GD.merges(W, a).map(m => m.why)));
  }));
}
{ // 升級(包含第 9 級奇觀)不會多佔格子
  const W = mk(), q = b(W, 'water', 10, 2), f = q.fp.join(); while (q.lv < 9 && GD.upgrade(W, q, (GD.picks(q) || [])[0])); ok(q.lv >= 6 && q.fp.join() === f, '升級後佔地變了');
}
{ // 自動擺塔:1、2、4 格混著蓋到滿,都在虛線裡、不重疊;大塔放不下也不會卡住,錢會拿去升級
  const W = mk(), K = ['quake', 'water', 'light', 'heat', 'grav', 'thorn']; for (let i = 0; i < 400; i++) GD.bot(W, K, null, 1); const n = W.towers.reduce((a, t) => a + GD.cells(t.D), 0);
  ok(W.towers.every(t => GD.cellsFree(W, ...t.fp, [t])), '自動擺塔重疊或超出虛線'); ok(new Set(W.towers.map(t => GD.cells(t.D))).size === 3, '自動擺塔沒有三種大小'); ok(n >= 24, '自動擺塔只用了 ' + n + ' 格'); ok(W.towers.every(t => t.lv >= 6), '格子滿了沒有去升級');
}
{ // 每一張地圖:虛線區塊不壓到路、家、彼此,在地圖裡,而且夠大
  Object.entries(GD.MAPS).filter(([k]) => k[0] !== '_').forEach(([k, M]) => {
    const seen = new Set(), R = M.routes.map(GD.route); let n = 0; ok(M.pads && M.pads.length, k + ' 沒有虛線區塊');
    M.pads.forEach(([c, r, w, h]) => { ok(c >= 0 && r >= 0 && c + w <= GD.COLS && r + h <= GD.ROWS, k + ' 區塊超出地圖 ' + [c, r, w, h]); ok(Math.min(w, h) >= 2, k + ' 區塊太窄,放不下 2×2 ' + [c, r, w, h]);
      for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) { const [px, py] = at(x, y), q = x + ',' + y; n++; if (seen.has(q)) ok(0, k + ' 區塊重疊 ' + q); seen.add(q); if (R.some(z => GD.near(z, px, py).dist < C - 1)) ok(0, k + ' 區塊壓到路 ' + q); if (Math.hypot(px - M.home[0], py - M.home[1]) < 60) ok(0, k + ' 區塊壓到家 ' + q); } });
    ok(n >= 60, k + ' 只有 ' + n + ' 格'); M.rally.forEach(p => ok(p[0] > 0 && p[0] < GD.W && p[1] > 0 && p[1] < GD.H, k + ' 英雄站的地方不在地圖裡'));
    const W = GD.init(Object.assign({}, L, { map: k }), { pests: ctx.PESTS, towers: GD.TOWER_KEYS }); W.gold = 1e6; let q = 0; while (GD.autoSpot(W, 'quake') && q < 40) { const s = GD.autoSpot(W, 'quake'); GD.build(W, s.x, s.y, 'quake'); q++; } ok(q >= 8, k + ' 靠路的好位置只放得下 ' + q + ' 座 4 格塔');
  });
}
console.log(bad ? bad + ' 個問題' : 'ALL OK'); process.exit(bad ? 1 : 0);
