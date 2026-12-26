'use strict';
/* 異洞雙鰻(第一人稱):2D 版第 1、4、7 間改成 3D。規則用 hole_lv.js 的 HOLE.RULE,提示和名稱也從那裡拿。
   前半是不碰畫面的規則、房間、物理(node 讀得到);後半是原生 WebGL 1 的畫面和觸控。
   座標單位是「格」,x 往東、y 往上、z 往南;yaw 0 看北邊(-z),yaw 90 度看東邊(+x);方盒子都是 [x0,y0,z0,x1,y1,z1] */
const HOLE3D = (() => {
  const G2 = typeof HOLE !== 'undefined' ? HOLE : require('./hole_lv.js'), R = G2.RULE, DT = 1 / 120, UP = [0, 1, 0], DN = [0, -1, 0], EYE = .38;
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = a => Math.hypot(...a), cl = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ===== 1. 轉方向。3×3 矩陣 = 三個欄向量 [X, Y, Z] ===== */
  const mv = (m, v) => [0, 1, 2].map(i => m[0][i] * v[0] + m[1][i] * v[1] + m[2][i] * v[2]), mm = (a, b) => b.map(c => mv(a, c)), tr = m => [0, 1, 2].map(i => [m[0][i], m[1][i], m[2][i]]);
  const look = (yaw, p) => { const s = Math.sin(yaw), c = Math.cos(yaw), q = Math.cos(p), t = Math.sin(p), f = [s * q, t, -c * q], r = [c, 0, s]; return [r, cross(r, f), f.map(v => -v)]; };      // 站直時的鏡頭:[右, 上, 後]
  const axis = (a, w) => { const [x, y, z] = a, c = Math.cos(w), s = Math.sin(w), t = 1 - c; return [[t * x * x + c, t * x * y + s * z, t * x * z - s * y], [t * x * y - s * z, t * y * y + c, t * y * z + s * x], [t * x * z + s * y, t * y * z - s * x, t * z * z + c]]; };
  function axisOf(m) {      // 旋轉矩陣 → 轉軸和角度;接近 180 度時從對角線找轉軸才準
    const w = Math.acos(cl((m[0][0] + m[1][1] + m[2][2] - 1) / 2, -1, 1)); let a = [m[1][2] - m[2][1], m[2][0] - m[0][2], m[0][1] - m[1][0]]; if (w < 1e-6) return { a: UP, w: 0 };
    if (w > 3.1) { const i = [0, 1, 2].sort((p, q) => m[q][q] - m[p][p])[0], b = [0, 1, 2].map(j => m[i][j] + m[j][i]); b[i] += 2; a = dot(a, b) < 0 ? b.map(v => -v) : b; }
    const l = len(a); return { a: a.map(v => v / l), w };
  }
  /* 洞 h = { c 顏色, w 幾格寬, p 中心, n 朝向, u 洞的「上」 }。從 h1 進、h2 出:往洞裡的方向變成往外,洞的上對上 */
  function turn(h1, h2) { const r1 = cross(h1.u, h1.n), r2 = cross(h2.u, h2.n); return [0, 1, 2].map(j => [0, 1, 2].map(i => -h2.n[i] * h1.n[j] + h2.u[i] * h1.u[j] - r2[i] * r1[j])); }
  const move = (h1, h2, p) => add(h2.p, mv(turn(h1, h2), add(p, h1.p, -1)), h2.w / h1.w);      // 位置;大小環的兩個洞不一樣大,距離也跟著縮放
  // 東西穿過洞:b = { p, v, k }。速度大小不變,只有太慢時輕輕推一下(RULE.speed)
  function pass(h1, h2, ring, b) { let v = mv(turn(h1, h2), b.v); const vn = dot(v, h2.n); v = add(v, h2.n, R.speed(vn, h2.n, DN) - vn); return { p: move(h1, h2, b.p), v, k: R.size(ring, h1.c, b.k) }; }

  /* ===== 2. 房間 =====
     size 裡面的大小;solid 牆塊;glass 玻璃;white 能開洞的白牆 { n 朝向, r 範圍(厚度 0) };pit 深坑(中心進去就回原地);trap 沒開洞就出不來的地方,站一下就回原地
     start:[代號, x, y(腳底), z, 朝向];exit:{ who '' 兩隻都行, r };btn、gate 和 2D 一樣,代號相同就連在一起
     hint、t 用 2D 的;sol 參考解、bad 直覺錯解,寫法看 play() */
  const E = Math.PI / 2, W0 = -Math.PI / 2;
  const LV = [
    { i: 0, size: [16, 5, 7], solid: [], glass: [[7.9, 0, 0, 8.1, 5, 7]], white: [{ n: [1, 0, 0], r: [0, 0, 1, 0, 4, 6] }, { n: [-1, 0, 0], r: [16, 0, 1, 16, 4, 6] }], start: [['a', 2.5, 0, 3.5, E], ['b', 13.5, 0, 3.5, W0]],
      exit: [{ who: 'a', r: [10, 0, 4.4, 12, 2, 6.4] }, { who: 'b', r: [4, 0, .6, 6, 2, 2.6] }], at: [11, 1, 5.4], demo: 1,
      sol: [['o', 'b', [0, 1.2, 3.4]], ['o', 'o', [16, 1.2, 3.4]], ['in', 'b'], ['go', 11, 5.4], ['w'], ['in', 'o'], ['go', 5, 1.6]],
      bad: { 兩個洞都開在自己這邊: [['o', 'b', [0, 1, 2]], ['o', 'o', [0, 1, 5]], ['in', 'b'], ['go', 7, 5], ['w'], ['go', 9, 2]], 直接走過去: [['d', 1, 0, 3], ['d', 1, 0, 2, 1], ['w'], ['d', -1, 0, 3]] } },
    { i: 3, size: [24, 14, 8], solid: [[0, 0, 0, 3, 8, 8], [3, 0, 0, 5, 8, 5], [3, 0, 7, 5, 8, 8], [5, 0, 0, 6, 8, 8], [12, 0, 0, 24, 6, 8]], glass: [], white: [{ n: [0, 1, 0], r: [3, 0, 5, 5, 0, 7] }, { n: [1, 0, 0], r: [0, 10, 1, 0, 14, 7] }], pit: [[6, -2, 0, 12, 4, 8]], trap: [3, 0, 5, 5, 2, 7], start: [['a', .8, 8, 2.2, E + .3], ['b', 1.1, 8, 6, E]],
      exit: [{ who: '', r: [17, 6, 2, 21, 8, 6] }], at: [4, 7.6, 6], demo: 2,
      sol: [['go', 4, 5.2], ['o', 'b', [4, 0, 6.3]], ['o', 'o', [0, 12, 4]], ['in', 'b'], ['land'], ['go', 19, 3], ['w'], ['go', 2, 4.3], ['go', 4, 4.4], ['in', 'b'], ['land'], ['go', 19, 5]],
      bad: { 用力跳: [['go', 3, 1.5], ['d', 1, 0, 2.5, 1], ['d', 1, 0, 2.5, 1]], 兩個洞都開在牆上: [['go', 1, 4], ['o', 'b', [0, 12, 2]], ['o', 'o', [0, 12, 5]], ['go', 3, 1.5], ['d', 1, 0, 2, 1]], 只開深洞底下的洞: [['go', 4, 5.2], ['o', 'b', [4, 0, 6.3]], ['d', 0, 1, 2]] } },
    { i: 6, size: [21, 7, 8], solid: [[15, 0, 0, 16, 7, 3], [15, 2, 3, 16, 7, 5], [15, 3, 5, 16, 7, 8]], glass: [[15.4, 0, 5, 15.6, 3, 8]], white: [{ n: [0, 1, 0], r: [4, 0, 2, 8, 0, 6] }, { n: [0, -1, 0], r: [10, 7, 2, 14, 7, 6] }], start: [['a', 1.6, 0, 3, E], ['b', 1.6, 0, 5.5, E], ['c0', 5.5, 0, 1.2, 0]],
      btn: [{ id: 'd', r: [11.05, 0, 3.05, 12.95, .12, 4.95], need: 4 }], gate: [{ id: 'd', r: [15.25, 0, 3, 15.75, 2, 5] }], exit: [{ who: '', r: [17, 0, 4, 20, 2, 7.6] }], at: [12, .3, 4], demo: 1,
      sol: [['o', 'o', [6.5, 0, 4.5]], ['o', 'b', [12, 7, 4]], ['go', 4.4, 1.2], ['t'], ['go', 5.1, 4.5], ['look', [6.5, 0, 4.5]], ['t'], ['s', 1.6], ['go', 5, 7], ['go', 14, 7], ['go', 14.2, 4], ['go', 18, 6.6], ['w'], ['go', 5, 7], ['go', 14, 7], ['go', 14.2, 4], ['go', 18, 5]],
      bad: { 直接放箱子: [['go', 4.4, 1.2], ['t'], ['go', 10.4, 4], ['look', [12, 0, 4]], ['t'], ['s', .5], ['go', 10, 7], ['go', 14, 7], ['go', 14.2, 4], ['d', 1, 0, 2]], 先藍再橘: [['o', 'b', [6, 0, 4]], ['o', 'o', [12, 7, 4]], ['go', 4.4, 1.2], ['t'], ['go', 4.4, 4], ['look', [6, 0, 4]], ['t'], ['s', 1.6], ['go', 4, 7], ['go', 14, 7], ['go', 14.2, 4], ['d', 1, 0, 2]], 自己踩: [['go', 12, 4], ['w'], ['go', 5, 7], ['go', 14, 7], ['go', 14.2, 4], ['go', 18, 5], ['w'], ['go', 18, 6.5]] } }
  ].map(L => Object.assign(L, (({ t, ring, hint }) => ({ t, ring, hint }))(G2.LV[L.i])));

  /* ===== 3. 物理(固定步長 1/120 秒;同樣的輸入,結果一樣) =====
     東西都是正方體、不會歪。開了洞就真的在牆上挖一格深的凹洞,中心過了洞口就換到另一邊 */
  const hit = (a, b, e = 1e-6) => a[0] < b[3] - e && b[0] < a[3] - e && a[1] < b[4] - e && b[1] < a[4] - e && a[2] < b[5] - e && b[2] < a[5] - e, inR = (p, r) => [0, 1, 2].every(i => p[i] > r[i] && p[i] < r[i + 3]);
  function carve(r, c) {      // 從 r 挖掉 c,剩下的切成幾塊
    if (!hit(r, c)) return [r]; const out = []; r = r.slice(); for (let i = 0; i < 3; i++) { if (r[i] < c[i]) { const a = r.slice(); a[i + 3] = c[i]; out.push(a); r[i] = c[i]; } if (r[i + 3] > c[i + 3]) { const a = r.slice(); a[i] = c[i + 3]; out.push(a); r[i + 3] = c[i + 3]; } } return out;
  }
  // 視線碰到哪個盒子:回傳 { t 距離, n 那一面的朝向 }
  function ray(o, d, list) {
    let best = null; for (const r of list) { let a = 0, b = 1e9, n = null; for (let i = 0; i < 3; i++) { if (Math.abs(d[i]) < 1e-9) { if (o[i] <= r[i] || o[i] >= r[i + 3]) { b = -1; break; } continue; } const s = (r[d[i] > 0 ? i : i + 3] - o[i]) / d[i], e = (r[d[i] > 0 ? i + 3 : i] - o[i]) / d[i]; if (s > a) { a = s; n = [0, 0, 0]; n[i] = -Math.sign(d[i]); } b = Math.min(b, e); } if (n && a < b && (!best || a < best.t)) best = { t: a, n, r }; } return best;
  }
  const half = b => (b.kind === 'eel' ? R.EEL : R.BOX) * b.k / 2, rect = (b, g = 0) => { const s = half(b) + g; return [b.p[0] - s, b.p[1] - s, b.p[2] - s, b.p[0] + s, b.p[1] + s, b.p[2] + s]; };
  const dist = (p, h) => dot(add(p, h.p, -1), h.n), side = (p, h) => { const d = add(p, h.p, -1), r = cross(h.u, h.n); return [dot(d, h.u), dot(d, r)]; }, inside = (p, h, g = 0) => side(p, h).every(v => Math.abs(v) <= h.w / 2 + g);
  const tilt = b => b.turn ? axis(b.turn.a, b.turn.w * (1 - (q => q * q * (3 - 2 * q))(Math.min(1, b.turn.t / .32)))) : null;      // 從地板、天花板的洞出來時身體是歪的,0.32 秒內轉正
  // 鏡頭:眼睛在頭上,身體歪的時候跟著歪
  function eye(b, late = 0) { const e = tilt(b), m = look(b.yaw, b.pit); return { p: add(add(b.p, b.v, late), e ? e[1] : UP, EYE * b.k), m: e ? mm(e, m) : m }; }

  function make(L) {
    const [X, Y, Z] = L.size, ring = L.ring, S = { L, t: 0, cur: 'a', holes: { b: null, o: null }, B: [], gates: [], on: {}, load: {}, at: {}, ev: [], hist: [], won: false, passN: 0, jb: 0, jl: 0, free: 0, said: -999 };
    const opq = [[-1, -1, -1, X + 1, 0, Z + 1], [-1, Y, -1, X + 1, Y + 1, Z + 1], [-1, 0, -1, 0, Y, Z + 1], [X, 0, -1, X + 1, Y, Z + 1], [0, 0, -1, X, Y, 0], [0, 0, Z, X, Y, Z + 1]].concat(L.solid); let hard;
    const get = id => S.B.find(b => b.id === id), open = () => !!(S.holes.b && S.holes.o), both = () => ['b', 'o'].map(c => S.holes[c]);
    const tun = h => { const r = cross(h.u, h.n), a = add(add(h.p, h.u, h.w / 2), r, h.w / 2), b = add(add(add(h.p, h.u, -h.w / 2), r, -h.w / 2), h.n, -1); return [0, 1, 2].map(i => Math.min(a[i], b[i])).concat([0, 1, 2].map(i => Math.max(a[i], b[i]))); };
    const wall = () => { hard = opq.concat(L.glass); if (open()) both().forEach(h => { hard = hard.flatMap(r => carve(r, tun(h))); }); };
    const gateR = g => { const r = g.r.slice(); r[1] = r[1] + (r[4] - r[1]) * g.open; return r; }, shut = () => S.gates.filter(g => g.open < .98).map(gateR);

    /* 存一份、放回去(退一步用) */
    const snap = () => JSON.stringify({ t: S.t, cur: S.cur, holes: S.holes, B: S.B, open: S.gates.map(g => g.open) }), mark = () => { S.hist.push(snap()); if (S.hist.length > 80) S.hist.shift(); };
    S.undo = () => { if (!S.hist.length) return false; const d = JSON.parse(S.hist.pop()); S.t = d.t; S.cur = d.cur; S.holes = d.holes; S.B = d.B; S.gates.forEach((g, i) => { g.open = d.open[i]; }); S.won = false; S.jb = 0; S.said = -999; wall(); sense(); return true; };

    /* 準星對到哪裡。回傳 { h 可以開的洞 } 或 { why:'far 不是白牆、small 牆太窄、lap 兩個洞疊在一起' };洞對齊白牆的格子 */
    S.aim = c => {
      const b = get(S.cur), e = eye(b), f = e.m[2].map(v => -v); if (open() && both().some(h => dist(e.p, h) < 0 && dist(e.p, h) > -1.2 && inside(e.p, h))) return { why: 'far' };
      const q = ray(e.p, f, opq.concat(shut(), S.B.filter(o => o.kind === 'box' && !o.held).map(o => rect(o)))); if (!q) return { why: 'far' }; const at = add(e.p, f, q.t), P = L.white.find(P => dot(P.n, q.n) > .5 && at.every((v, i) => v > P.r[i] - .01 && v < P.r[i + 3] + .01)); if (!P) return { why: 'far', at };
      const w = R.wide(ring, c), k = P.n.findIndex(v => v), [i, j] = [0, 1, 2].filter(v => v !== k), o = S.holes[R.other(c)], want = at.slice(), C = []; if (P.r[i + 3] - P.r[i] < w || P.r[j + 3] - P.r[j] < w) return { why: 'small', at };
      if (!P.n[1] && P.r[1] < .1 && at[1] < w) want[1] = w / 2;      // 對著牆的下半部:洞貼著地板,走得進去
      for (let x = P.r[i] + w / 2; x <= P.r[i + 3] - w / 2; x++) for (let y = P.r[j] + w / 2; y <= P.r[j + 3] - w / 2; y++) { const p = at.slice(); p[k] = P.r[k]; p[i] = x; p[j] = y; if (o && dot(o.n, P.n) > .5 && Math.abs(o.p[k] - p[k]) < .1 && Math.abs(o.p[i] - x) < (w + o.w) / 2 - .01 && Math.abs(o.p[j] - y) < (w + o.w) / 2 - .01) continue; C.push([Math.hypot(want[i] - x, want[j] - y), p]); }
      C.sort((a, b) => a[0] - b[0]); if (!C.length || C[0][0] > w + .3) return { why: 'lap', at };
      const s = Math.sin(b.yaw), t = -Math.cos(b.yaw); return { at, h: { c, w, p: C[0][1], n: P.n, u: P.n[1] ? Math.abs(s) > Math.abs(t) ? [Math.sign(s), 0, 0] : [0, 0, Math.sign(t)] : UP } };      // 地板、天花板的洞:「上」是開洞的人面對的方向,這樣掉進去、從牆上出來時頭還是朝上
    };
    S.tap = c => {
      const A = S.aim(c), h = A.h, old = S.holes[c]; if (A.why) return A.why; if (old && len(add(old.p, h.p, -1)) < .01 && dot(old.n, h.n) > .5 && dot(old.u, h.u) > .5) return ''; mark();
      if (open()) S.B.forEach(b => both().forEach(o => { const s = half(b), d = dist(b.p, o); if (b.held || !inside(b.p, o) || d > s || d < -s) return; b.p = add(b.p, o.n, s + .002 - d); const v = dot(b.v, o.n); if (v < 0) b.v = add(b.v, o.n, -v); }));      // 洞關掉時,卡在洞口的先推出來
      S.holes[c] = h; S.B.forEach(b => { b.out = null; b.lid = {}; }); wall(); S.ev.push(['hole', c]); return '';
    };
    S.swap = () => { mark(); S.cur = S.cur === 'a' ? 'b' : 'a'; S.ev.push(['swap']); };
    S.look = (dy, dp) => { const b = get(S.cur); b.yaw += dy; b.pit = cl(b.pit + dp, -1.5, 1.5); S.free = 60; };

    /* 拿、放箱子:只拿得動和自己一樣大或更小的。放下時前面剛好有地板的洞或開關,就對準正中間 */
    S.grabbable = () => { const e = get(S.cur), r = rect(e, .75); return e.hold ? null : S.B.filter(b => b.kind === 'box' && !b.held && b.k <= e.k && hit(r, rect(b))).sort((a, b) => len(add(a.p, e.p, -1)) - len(add(b.p, e.p, -1)))[0]; };
    S.take = () => {
      const e = get(S.cur); if (!e.hold) { const c = S.grabbable(); if (!c) return false; mark(); c.held = e.id; e.hold = c.id; c.out = null; S.ev.push(['take']); return true; }
      if (!e.gnd) return false; const c = get(e.hold), se = half(e), sc = half(c), solid = hard.concat(shut(), S.B.filter(b => b.kind === 'box' && b !== c && !b.held).map(b => rect(b)));
      for (const w of [0, .5, -.5, 1, -1, 1.57, -1.57, 3.14]) {
        const x = Math.sin(e.yaw + w), z = -Math.cos(e.yaw + w), l = (se + sc + .04) / Math.max(Math.abs(x), Math.abs(z)), p = [e.p[0] + x * l, e.p[1] - se + sc + .01, e.p[2] + z * l], near = (q, g) => Math.hypot(q[0] - p[0], q[2] - p[2]) < g;
        const h = open() && both().find(h => h.n[1] > .5 && Math.abs(h.p[1] - p[1] + sc) < .1 && h.w > sc * 2 && near(h.p, h.w / 2 + .5)), g = (L.btn || []).map(g => [(g.r[0] + g.r[3]) / 2, 0, (g.r[2] + g.r[5]) / 2]).find(q => near(q, .9)), q = h ? h.p : g; if (q) { p[0] = q[0]; p[2] = q[2]; }
        const b = Object.assign({}, c, { p }); if (solid.some(r => hit(rect(b), r)) || q && hit(rect(b), rect(e))) continue; mark(); Object.assign(c, { p, v: [0, 0, 0], held: null, out: null, lid: {} }); e.hold = null; S.ev.push(['put']); return true;
      } return false;
    };

    function sense() {
      const on = {}; (L.btn || []).forEach(q => { const L1 = S.B.filter(b => !b.held && hit(rect(b), q.r)); L1.slice().forEach(b => { if (b.hold) L1.push(get(b.hold)); }); S.load[q.id] = L1.reduce((s, b) => s + R.kg(b.kind, b.k), 0) / q.need; if (R.pressed(q.need, L1)) on[q.id] = true; }); S.on = on;
      S.gates.forEach(g => { const to = on[g.id] ? 1 : 0; if (g.open === to) return; const was = g.open; g.open = cl(was + (to ? 4 : -4) * DT, 0, 1); if (to) return; const In = S.B.filter(b => !b.held && hit(rect(b), b.kind === 'eel' ? g.r : gateR(g), .02)); if (In.length) { g.open = was; In.forEach(b => { if (b.kind === 'eel') b.shove = b.p[0] < (g.r[0] + g.r[3]) / 2 ? -7 : 7; }); } });      // 門碰到箱子就停住;鰻會被輕輕推到旁邊,不能幫忙擋門
    }
    // 能不能進這個洞:大小到底了、出口前面放不下,都不行。穿不過去時洞口像牆一樣硬
    function lidOf(b, h) {
      const g = S.holes[R.other(h.c)], c = b.hold && get(b.hold); if (!R.sizeOk(ring, h.c, b.k) || c && !R.sizeOk(ring, h.c, c.k)) return b.k > 1 ? 'big' : 'min'; if (half(b) * 2 > h.w) return 'big';
      const e = h.w / 2 - half(b), r = cross(h.u, h.n), [a, d] = side(b.p, h).map(v => cl(v, -e, e)), k = R.size(ring, h.c, b.k), q = { kind: b.kind, k, p: move(h, g, add(add(h.p, h.u, a), r, d)) }; q.p = add(q.p, g.n, half(q) + .02); return hard.concat(shut(), S.B.filter(o => o !== b && o.kind === 'box' && o.k > 1 && !o.held).map(o => rect(o))).some(o => hit(rect(q), o, .03)) ? 'fit' : '';
    }

    /* 走一步。I = { x 往右, y 往前(-1~1), j 跳 } */
    S.step = (I = {}) => {
      S.t++; if (S.free) S.free--; sense(); if (I.j && !S.jl) S.jb = 15; S.jl = I.j; if (S.jb) S.jb--;
      for (const b of S.B) {
        if (b.turn && (b.turn.t += DT) >= .32) b.turn = null; if (b.held) continue; const eel = b.kind === 'eel', me = b.id === S.cur, s = half(b);
        let hx = b.v[0], hz = b.v[2]; const w = eel ? R.WALK * (b.k < 1 ? .75 : 1) * (b.brink ? .16 : 1) : 0, sp = Math.hypot(hx, hz), near = (x, z, a) => { const dx = x - hx, dz = z - hz, l = Math.hypot(dx, dz); return l <= a ? [x, z] : [hx + dx / l * a, hz + dz / l * a]; };
        let ix = 0, iz = 0; if (eel && me && (I.x || I.y)) { const c = Math.cos(b.yaw), n = Math.sin(b.yaw), l = Math.max(1, Math.hypot(I.x || 0, I.y || 0)); ix = ((I.x || 0) * c + (I.y || 0) * n) / l; iz = ((I.x || 0) * n - (I.y || 0) * c) / l; }
        if (b.gnd) [hx, hz] = near(ix * w, iz * w, 60 * DT); else if (ix || iz) { if (sp <= w + .1) [hx, hz] = near(ix * w, iz * w, 30 * DT); else { hx += ix * 4 * DT; hz += iz * 4 * DT; const l = Math.hypot(hx, hz); if (l > sp) { hx *= sp / l; hz *= sp / l; } } } else if (eel && sp <= w + .1) [hx, hz] = near(0, 0, 6 * DT);      // 飛得很快時拐不了彎
        b.v[0] = hx; b.v[2] = hz; if (b.gnd) b.cg = 10; else if (b.cg) b.cg--;
        if (eel && me && S.jb && b.cg) { b.v[1] = R.JUMP * (b.k < 1 ? .72 : 1); S.jb = b.cg = 0; b.gnd = false; S.ev.push(['jump']); } b.v[1] -= R.G * DT;
        if (b.shove) { b.v[0] = b.shove; b.shove = 0; }
        if (eel) for (const o of S.B) if (o.kind === 'box' && !o.held && hit(rect(b), rect(o), .02)) { const i = Math.abs(b.p[0] - o.p[0]) > Math.abs(b.p[2] - o.p[2]) ? 0 : 2; b.v[i] = b.p[i] < o.p[i] ? -4 : 4; }      // 箱子掉在頭上:輕輕推到旁邊
        if (open()) {
          for (const h of both()) {
            const c = h.c, d = dist(b.p, h), near = inside(b.p, h, s) && d < s + 1.3 && d > -1.2; if (!near) b.lid[c] = ''; else if (d >= s - .03) b.lid[c] = lidOf(b, h);
            const v = -dot(b.v, h.n), [a, e] = side(b.p, h), slack = h.w / 2 - s; if (b.lid[c]) { if (d < s + .06 && inside(b.p, h) && (h.n[1] || v > 1) && S.t - S.said > 300) { S.said = S.t; S.ev.push(['no', b.lid[c]]); } continue; } if (slack < 0 || d < 0 || b.out) continue;
            const r = cross(h.u, h.n), pull = k => { const t = add(h.u.map(x => -a * k * x), r, -e * k); [0, 1, 2].forEach(i => { if (!h.n[i]) b.v[i] = t[i]; }); };
            if (h.n[1] > 0) { const still = !(ix || iz); if (b.gnd && slack < .2 && d < s + .1 && Math.abs(a) < .4 && Math.abs(e) < .4) pull(12); else if (!b.gnd && still && v > 1 && d < 9 && sp < 6 && inside(b.p, h, .3)) pull(5); }      // 掉下去時輕輕對準洞口
            else if (!h.n[1] && v > 1 && d < s + .3 && Math.abs(e) > slack - .01 && Math.abs(e) < slack + .5 && Math.abs(a) <= slack + .01) b.v = add(b.v, r, -Math.sign(e) * 3 - dot(b.v, r));      // 擦到洞的邊邊:滑進去
            if (h.n[1] > 0 && eel && v > 1.5 && inside(b.p, h, .3) && !(me && S.free)) b.pit += cl(-1.42 - b.pit, -3.6 * DT, 3.6 * DT);      // 往洞裡掉:慢慢低頭,看得到洞裡,出來時正好看前面。自己在轉頭就不管
          }
          const h = b.out && S.holes[b.out]; if (h && !h.n[1]) { const v = dot(b.v, h.n), back = ix * h.n[0] + iz * h.n[2] < -.1; if (v < 3 && !back) b.v = add(b.v, h.n, 3 - v); }
        }
        const sp3 = len(b.v); if (sp3 > R.VMAX) b.v = b.v.map(v => v * R.VMAX / sp3);
        const list = hard.concat(shut(), S.B.filter(o => o !== b && o.kind === 'box' && !o.held).map(o => rect(o)), open() ? both().filter(h => b.lid[h.c]).map(tun) : []); b.gnd = false;
        for (const i of [0, 2, 1]) { const was = rect(b), d = b.v[i] * DT; b.p[i] += d; for (const r of list) if (hit(rect(b), r) && !hit(was, r)) { b.p[i] = d > 0 ? r[i] - s : r[i + 3] + s; if (i === 1 && d < 0) b.gnd = true; b.v[i] = 0; } }
        if (open()) through(b); const F = [-1, 1].every(x => [-1, 1].every(z => hard.some(r => inR([b.p[0] + x * s * .9, b.p[1] - s - .03, b.p[2] + z * s * .9], r)))), trap = L.trap && inR(b.p, L.trap) && b.gnd;
        const low = eel && b.gnd && !(open() && both().some(h => h.n[1] > 0 && inside(b.p, h))) && ray(b.p, DN, hard); b.brink = !!low && low.t > s + 2;      // 身體探出懸崖邊:慢下來,有時間往下看
        b.stuck = trap ? (b.stuck || 0) + 1 : 0; if (b.stuck > 100 || (L.pit || []).some(r => inR(b.p, r)) || b.p.some((v, i) => v < -1.5 || v > L.size[i] + 1.5)) back(b); else if (eel && b.gnd && !b.out && !trap && F) b.safe = { p: b.p.slice(), k: b.k };
      }
      S.B.forEach(e => { if (e.hold) { const c = get(e.hold), u = half(e) + half(c) * .3; c.p = add(e.p, UP, u); c.yaw = e.yaw; } });
      S.B.forEach(b => { if (b.kind === 'eel') S.at[b.id] = b.gnd && L.exit.some(z => (!z.who || z.who === b.id) && inR(b.p, z.r)); }); if (!S.won && R.won(S.at)) { S.won = true; S.ev.push(['won']); }
    };
    function through(b) {
      if (b.out) { const h = S.holes[b.out]; if (dist(b.p, h) >= half(b) + .01 || !inside(b.p, h)) b.out = null; }
      for (const h of both()) {
        const d = dist(b.p, h); if (b.lid[h.c] || d >= 0 || d < -1.2 || !inside(b.p, h)) continue; const g = S.holes[R.other(h.c)], q = pass(h, g, ring, b), m = turn(h, g), full = mm(m, eye(b).m), was = b.k;
        // 鏡頭:洞的朝向讓「上」變了,就算出站直以後要看哪裡(從牆上飛出來時看正前方),歪的部分交給 tilt() 慢慢轉正
        const f = full[2].map(v => -v), up = full[1], keep = mv(m, UP)[1] > .99, t = add(f, up, -f[1]); if (keep && !b.turn) b.yaw = Math.atan2(f[0], -f[2]); else { if (!keep && !g.n[1]) b.yaw = Math.atan2(g.n[0], -g.n[2]); else if (Math.hypot(t[0], t[2]) > .01) b.yaw = Math.atan2(t[0], -t[2]); b.pit = !keep && !g.n[1] && len(q.v) > 8 ? -.24 : cl(Math.asin(cl(f[1], -1, 1)), -.3, .3); const x = axisOf(mm(full, tr(look(b.yaw, b.pit)))); b.turn = { a: x.a, w: x.w, t: 0 }; }
        Object.assign(b, q, { out: g.c, lid: {} }); const e = g.w / 2 - half(b) - 1e-4, r = cross(g.u, g.n); if (e > 0) { const [a, c] = side(b.p, g); b.p = add(add(b.p, g.u, cl(a, -e, e) - a), r, cl(c, -e, e) - c); }
        if (b.hold) { const c = get(b.hold); c.k = R.size(ring, h.c, c.k); } S.passN++; S.ev.push(['pass', b.id, b.k !== was ? b.k : 0, len(b.v)]); break;
      }
    }
    function back(b) { const s = b.kind === 'eel' && b.safe || b.home; Object.assign(b, { p: s.p.slice(), k: s.k, v: [0, 0, 0], out: null, lid: {}, turn: null, stuck: 0 }); if (b.kind === 'eel') b.pit = cl(b.pit, -.5, .3); S.ev.push(['back', b.id]); }

    S.gates = (L.gate || []).map(g => ({ id: g.id, r: g.r, open: 0 }));
    S.B = L.start.map(([id, x, y, z, yaw]) => { const kind = id[0] === 'c' ? 'box' : 'eel', p = [x, y + (kind === 'eel' ? R.EEL : R.BOX) / 2, z]; return { id, kind, p, v: [0, 0, 0], k: 1, yaw, pit: 0, turn: null, out: null, lid: {}, hold: null, held: null, gnd: true, home: { p: p.slice(), k: 1 } }; });
    Object.assign(S, { get, open, gateR, solids: () => hard, opq, eye: (late) => eye(get(S.cur), late) }); wall(); sense(); return S;
  }

  /* ===== 4. 照著步驟自己玩(測試重播、提示示範用) =====
     o 顏色 點:轉頭看那一點再開洞;look 點:轉頭;go x z 走過去;in 顏色:走進那個洞;d x z 秒 [1 邊跳]:往那個方向一直走;w 換另一隻;t 拿或放;s 秒 等;land 飛完站好 */
  function play(S, steps) {
    let i = 0, n = 0, q = 0; const bad = [], me = () => S.get(S.cur), walk = (x, z, j) => { const b = me(), l = Math.hypot(x, z) || 1, c = Math.cos(b.yaw), s = Math.sin(b.yaw), k = Math.min(1, l * 3) / l; return { x: (x * c + z * s) * k, y: (x * s - z * c) * k, j }; };
    const face = p => { const b = me(), d = add(p, S.eye().p, -1), y = Math.atan2(d[0], -d[2]), t = Math.atan2(d[1], Math.hypot(d[0], d[2])); let a = (y - b.yaw) % (2 * Math.PI); if (a > Math.PI) a -= 2 * Math.PI; if (a < -Math.PI) a += 2 * Math.PI; const c = t - b.pit, m = 2.6 * DT; S.look(cl(a, -m, m), cl(c, -m, m)); return Math.abs(a) < m && Math.abs(c) < m; };
    return { bad, get i() { return i; }, tick() {      // 回傳 false = 做完了
      if (i >= steps.length) { S.step({}); return false; } const [c, a, b, d, e] = steps[i], sec = n * DT; let I = {}, end = false; if (!n) q = S.passN;
      if (c === 'o') { if (face(b)) { const w = S.tap(a); if (w) bad.push(i + ':' + w); end = true; } } else if (c === 'look') end = face(a); else if (c === 'w') { S.swap(); end = true; } else if (c === 't') { if (!S.take()) bad.push(i + ':take'); end = true; } else if (c === 's') end = sec >= a;
      else if (c === 'go') { const p = me().p; I = walk(a - p[0], b - p[2]); end = Math.hypot(a - p[0], b - p[2]) < .12; } else if (c === 'in') { const h = S.holes[a], p = me().p; if (h) I = walk(h.p[0] - h.n[0] - p[0], h.p[2] - h.n[2] - p[2]); end = S.passN > q && !me().out; } else if (c === 'd') { I = walk(a, b, e && n % 40 < 20 ? 1 : 0); end = sec >= d; } else if (c === 'land') end = me().gnd && len(me().v) < .5;
      S.step(I); n++; if (end || sec > 7) { if (!end) bad.push(i + ':time'); i++; n = 0; } return true;
    } };
  }
  function run(L, steps, after = 1.5) { const S = make(L), p = play(S, steps); let g = 0; while (p.tick() && !S.won && g++ < 20000); for (let k = 0; k < after * 120 && !S.won; k++) S.step({}); return { won: S.won, t: S.t * DT, bad: p.bad, S }; }
  return { LV, make, play, run, pass, move, turn, look, eye, axis, axisOf, tilt, half, rect, dist, inside, inR, ray, add, dot, cross, len, mv, mm, tr, cl, UP, EYE, DT, R };
})();
if (typeof module !== 'undefined') module.exports = HOLE3D;

/* ===== 5. 畫面(原生 WebGL 1) =====
   洞裡的畫面:先用模板緩衝框出洞的形狀,再從「洞另一邊的鏡頭」把整個房間重畫一次,最多往裡面 3 層 */
if (typeof PAGE !== 'undefined') (() => {
  const { add, dot, cross, len, mv, mm, look, axis, half, dist, inside, cl, UP, EYE, R } = HOLE3D, W = 1024, H = 704, FOVY = 58 * Math.PI / 180, COL = { b: ['#2f8fe8', [.18, .56, .95]], o: ['#f08a1d', [.96, .55, .1]] };

  const VS = `attribute vec3 p,n,c;attribute vec2 t;attribute float m;uniform mat4 vp,mo;uniform vec4 clip;uniform float mat;varying vec3 N,C,P;varying vec2 T;varying float M,D,Z;
void main(){vec4 w=mo*vec4(p,1.);P=w.xyz;N=mat3(mo)*n;C=c;T=t;M=m+mat;D=dot(clip,w);gl_Position=vp*w;Z=gl_Position.w;}`;
  const FS = `#extension GL_OES_standard_derivatives:enable
precision highp float;varying vec3 N,C,P;varying vec2 T;varying float M,D,Z;uniform vec4 tint;uniform vec3 eye;uniform float time;uniform sampler2D tex;
float ln(vec2 u,float w){vec2 d=min(u,1.-u),f=fwidth(u)+1e-4,a=1.-smoothstep(vec2(w)-f,vec2(w)+f,d);return max(a.x,a.y);}
float spot(vec2 u,float x,float y,float r){vec2 d=u-vec2(x,y);d.x=(d.x-floor(d.x+.5))*1.15;return smoothstep(r+.012,r-.012,length(d));}
void main(){if(D<0.)discard;int m=int(M+.5);vec3 n=normalize(N),c=C*tint.rgb;float a=tint.a,li=m==2?.96+.06*n.y:.74+.2*n.y+.1*n.x*n.x+.06*dot(n,vec3(.5,0.,.6));
if(m==4){gl_FragColor=vec4(c,a);return;}
if(m==5){vec4 s=texture2D(tex,T);if(s.a<.5)discard;gl_FragColor=vec4(s.rgb,1.);return;}
if(m==6){float r=length(T);c*=.62+.4*r+.07*sin(r*16.-time*3.);gl_FragColor=vec4(c,1.);return;}
if(m==8){float r=length(T*2.-1.);gl_FragColor=vec4(.12,.1,.22,a*(1.-smoothstep(.35,1.,r)));return;}
if(m==9){float s=fract((P.x+P.y+P.z)*.16);a+=.13*smoothstep(.0,.02,s)*smoothstep(.16,.14,s)+.09*smoothstep(.2,.22,s)*smoothstep(.27,.25,s);gl_FragColor=vec4(c,a);return;}
if(m==1)c*=1.-.24*ln(T,.018);
if(m==2){vec2 d=min(T,1.-T);float q=min(d.x,d.y),f=fwidth(q)+1e-4;c*=1.-.3*ln(T,.028);c*=1.-.09*smoothstep(.1-f,.1+f,q)*(1.-smoothstep(.14-f,.14+f,q));}
if(m==3){float x=min(abs(T.x-T.y),abs(T.x+T.y-1.)),f=fwidth(x)+1e-4,b=ln(T,.13),e=ln(T,.03);c*=mix(mix(.86,1.,1.-smoothstep(.07-f,.07+f,x)),1.04,b);c*=1.-.45*e-.3*(b-ln(T,.105));}
if(m==7){float s=fract((P.y+P.z)*1.1),f=fwidth(P.y+P.z)*1.1;c=mix(c,vec3(.36,.29,.17),smoothstep(.5-f,.5+f,s)*(1.-smoothstep(1.-f,1.,s)));}
if(m==12)c=mix(c,vec3(.2,.55,.32),ln(T,.05));
if(m==10||m==11){float v=T.y;
if(m==10){float w=0.;w+=smoothstep(.10,.115,v)*smoothstep(.20,.185,v);w+=smoothstep(.31,.325,v)*smoothstep(.41,.395,v);w+=smoothstep(.52,.535,v)*smoothstep(.62,.605,v);w+=smoothstep(.70,.715,v)*smoothstep(.77,.755,v);c=mix(vec3(.97,.56,.16),vec3(1.,.97,.9),w);}
else{float w=spot(T,.12,.2,.07)+spot(T,.42,.13,.045)+spot(T,.68,.24,.085)+spot(T,.9,.42,.05)+spot(T,.3,.4,.08)+spot(T,.55,.5,.05)+spot(T,.78,.6,.08)+spot(T,.08,.62,.06)+spot(T,.4,.66,.075)+spot(T,.6,.74,.03)+spot(T,.2,.76,.03);c=mix(vec3(.99,.97,.92),vec3(.17,.16,.18),min(w,1.));}
float e=dot(n,normalize(eye-P));c=mix(m==10?vec3(.6,.27,.08):vec3(.42,.4,.44),c,smoothstep(.18,.34,e));li=.86+.16*n.y;}
c*=li;c=mix(c,vec3(.82,.9,.95),clamp((Z-7.)/70.,0.,.3));gl_FragColor=vec4(c,a);}`;

  /* ---------- 形狀:每個頂點 12 個數 = 位置 3、朝向 3、貼圖座標 2、顏色 3、材質 1 ---------- */
  const quad = (o, p, n, c, m, uv = [[0, 0], [1, 0], [1, 1], [0, 1]], flip) => { for (const i of flip ? [1, 2, 3, 1, 3, 0] : [0, 1, 2, 0, 2, 3]) o.push(...p[i], ...n, ...uv[i], ...(Array.isArray(c[0]) ? c[i] : c), m); };
  function box(o, r, c, m = 0) { for (let k = 0; k < 3; k++) for (const s of [0, 1]) { const i = (k + 1) % 3, j = (k + 2) % 3, P = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => { const p = []; p[k] = r[k + 3 * s]; p[i] = r[i + 3 * a]; p[j] = r[j + 3 * b]; return p; }), n = [0, 0, 0], uv = k === 0 ? [[0, 0], [0, 1], [1, 1], [1, 0]] : undefined; n[k] = s ? 1 : -1; quad(o, s ? P : P.slice().reverse(), n, c, m, uv); } return o; }
  const SE = i => { const a = i / 40 * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), q = v => Math.sign(v) * Math.abs(v) ** .4; return [q(c), q(s)]; };      // 洞的形狀:圓角的方形,走過去時眼睛一定在裡面
  function disc(o) { for (let i = 0; i < 40; i++) for (const [x, y] of [[0, 0], SE(i), SE(i + 1)]) o.push(x, y, 0, 0, 0, 1, x, y, 1, 1, 1, 0); return o; }
  function ring(o, r0, r1, sq = true) { for (let i = 0; i < 40; i++) { const f = j => sq ? SE(j) : [Math.cos(j / 40 * 6.28319), Math.sin(j / 40 * 6.28319)], [a, b] = [f(i), f(i + 1)]; quad(o, [[a[0] * r0, a[1] * r0, 0], [a[0] * r1, a[1] * r1, 0], [b[0] * r1, b[1] * r1, 0], [b[0] * r0, b[1] * r0, 0]], [0, 0, 1], [1, 1, 1], 0); } return o; }
  function tube(o) { for (let i = 0; i < 40; i++) { const a = SE(i), b = SE(i + 1); quad(o, [[...a, 0], [...b, 0], [...b, -1], [...a, -1]], [0, 0, 1], [1, 1, 1], 0); for (const [x, y] of [[0, 0], a, b]) o.push(x, y, -1, 0, 0, 1, x, y, 1, 1, 1, 0); } return o; }
  function ball(o, c, r, col, m = 0) { const P = (i, j) => { const a = i / 10 * Math.PI, b = j / 14 * 2 * Math.PI; return [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)]; }; for (let i = 0; i < 10; i++) for (let j = 0; j < 14; j++) for (const q of [[i, j], [i, j + 1], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i + 1, j]]) { const n = P(...q); o.push(...c.map((v, k) => v + n[k] * (Array.isArray(r) ? r[k] : r)), ...n, 0, 0, ...col, m); } return o; }
  // 鰻:一根管子,上面往前(-z)彎成頭;花紋在著色器裡照長度和角度畫
  function eelMesh(id) {
    const o = [], K = 34, N = 20, Q = []; for (let i = 0; i <= K; i++) { const t = i / K; let y, z, a = 0, r = .165 + .035 * t; if (t < .08) { r *= Math.sqrt(1 - (1 - t / .08) ** 2) * .3 + .7; } if (t < .6) { y = -.45 + t / .6 * .5; z = .13 - .03 * Math.sin(t / .6 * 3.1); } else { const q = Math.min(1, (t - .6) / .25); a = q * 1.75; y = .05 + .19 * Math.sin(a); z = .13 - .19 * (1 - Math.cos(a)); if (t > .85) { const e = (t - .85) / .15; y += Math.cos(a) * e * .2; z -= Math.sin(a) * e * .2; r *= Math.sqrt(Math.max(0, 1 - e * e)); } } Q.push({ y, z, a, r, t }); }
    const V = (q, j) => { const b = j / N * 2 * Math.PI, c = Math.cos(b), s = Math.sin(b), n = [s, Math.sin(q.a) * c, Math.cos(q.a) * c], e = q.t > .85 ? Math.min(1, (q.t - .85) / .15) : 0, d = [0, Math.cos(q.a), -Math.sin(q.a)]; return [n[0] * q.r, q.y + n[1] * q.r, q.z + n[2] * q.r, ...n.map((v, k) => v * Math.sqrt(1 - e * e) + d[k] * e), j / N, q.t, 1, 1, 1, id === 'a' ? 10 : 11]; };
    for (let i = 0; i < K; i++) for (let j = 0; j < N; j++) for (const [a, b] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) o.push(...V(Q[i + a], j + b));
    for (const s of [-1, 1]) { ball(o, [s * .15, .265, -.15], [.045, .072, .072], id === 'a' ? [1, .99, .95] : [1, .82, .2]); ball(o, [s * .165, .266, -.16], [.037, .053, .053], [.2, .13, .1]); ball(o, [s * .196, .286, -.178], .013, [1.2, 1.2, 1.2], 4); ball(o, [s * .15, .165, -.13], [.045, .034, .045], [.98, .66, .6]); }
    for (let i = -9; i <= 9; i++) { const a = i * .075; ball(o, [Math.sin(a) * .15, .125 + a * a * .07, -.175 - Math.cos(a) * .118], .011, [.32, .18, .12]); } return o;
  }
  // 房間:每一格露出來的面畫一塊,角落比較暗(看得出牆和地板的交界),地板是棋盤格
  function roomMesh(L) {
    const o = [], [X, Y, Z] = L.size, solid = (x, y, z) => x < 0 || y < 0 || z < 0 || x >= X || y >= Y || z >= Z || L.solid.some(r => HOLE3D.inR([x + .5, y + .5, z + .5], r));
    for (let x = 0; x < X; x++) for (let y = 0; y < Y; y++) for (let z = 0; z < Z; z++) if (!solid(x, y, z)) for (let k = 0; k < 3; k++) for (const s of [-1, 1]) {
      const c = [x, y, z], d = [0, 0, 0]; d[k] = s; if (!solid(x + d[0], y + d[1], z + d[2])) continue; const i = (k + 1) % 3, j = (k + 2) % 3, n = d.map(v => -v), ao = [], P = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => { const p = c.slice(), q = (u, v) => { const e = c.slice(); e[i] += u; e[j] += v; return solid(...e) ? 1 : 0; }, u = a ? 1 : -1, v = b ? 1 : -1, s1 = q(u, 0), s2 = q(0, v); ao.push([1, .86, .74, .62][s1 && s2 ? 3 : s1 + s2 + q(u, v)]); p[k] += s > 0 ? 1 : 0; p[i] += a; p[j] += b; return p; });
      const mid = c.map((v, e) => v + .5 + d[e] * .5), W1 = L.white.some(w => dot(w.n, n) > .5 && mid.every((v, e) => v >= w.r[e] - .01 && v <= w.r[e + 3] + .01)), pit = (L.pit || []).some(r => mid[0] >= r[0] && mid[0] <= r[3] && mid[2] >= r[2] && mid[2] <= r[5]), odd = (x + y + z) & 1; let col = W1 ? [1, .985, .94] : k === 1 ? s < 0 ? odd ? [.8, .87, .89] : [.7, .79, .84] : [.66, .72, .78] : odd ? [.56, .65, .76] : [.52, .61, .72];
      if (L.trap && !W1 && y < 3 && mid.every((v, e) => v >= L.trap[e] - .01 && v <= L.trap[e + 3] + 1.01)) col = col.map((v, e) => v + ([.95, .93, .87][e] - v) * (.75 - y * .22));      // 深洞底下是白的:光映在旁邊的牆上,從上面看得出來
      if (pit && !W1) { const q = cl((y - 3) / 9, 0, 1); col = col.map((v, e) => v * q + [.5, .38, .72][e] * (1 - q)); }      // 深坑連旁邊的牆都偏紫色,遠遠就看得出那一段沒有地板
      const f = s < 0, C = ao.map(a => col.map(v => v * (W1 ? (a + 1) / 2 : a))), or = a => f ? a : a.slice().reverse(), uv = [[0, 0], [1, 0], [1, 1], [0, 1]]; quad(o, or(P), n, or(C), W1 ? 2 : 1, or(uv), or(ao)[0] + or(ao)[2] < or(ao)[1] + or(ao)[3]);
    }
    L.glass.forEach(r => { for (const y of [r[1], r[4] - .1]) box(o, [r[0] - .06, y, r[2], r[3] + .06, y + .1, r[5]], [.93, .97, 1]); }); return o;
  }

  /* ---------- 4×4 矩陣(一欄一欄排) ---------- */
  const M4 = (m, p, s = 1) => [...m[0].map(v => v * (s[0] || s)), 0, ...m[1].map(v => v * (s[1] || s)), 0, ...m[2].map(v => v * (s[2] || s)), 0, ...p, 1], I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const mul = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[r + 4] * b[c * 4 + 1] + a[r + 8] * b[c * 4 + 2] + a[r + 12] * b[c * 4 + 3]; return o; };
  const jump = (h1, h2) => { const m = HOLE3D.turn(h1, h2), q = h2.w / h1.w; return M4(m, add(h2.p, mv(m, h1.p), -q), q); }, frame = (h, k = 1, off = 0) => M4([cross(h.u, h.n), h.u, h.n], add(h.p, h.n, off), [h.w / 2 * k, h.w / 2 * k, 1]);
  const at4 = (m, p) => [0, 1, 2, 3].map(r => m[r] * p[0] + m[r + 4] * p[1] + m[r + 8] * p[2] + m[r + 12]);

  /* 每一間共用同一張畫布和同一個 WebGL 環境。以前每換一間就丟掉舊的、馬上建新的,新的有時在準備到一半就失效,整間變全黑(2026-12-27 實機遇到) */
  let GLC = null; const glCanvas = () => { const g = GLC && GLC.getContext('webgl'); if (!g || g.isContextLost()) { GLC = document.createElement('canvas'); GLC.className = 'h3-c'; } return GLC; };
  /** 建好 WebGL;不行就回傳 null */
  function view(cv, L) {
    const gl = cv.getContext('webgl', { alpha: false, antialias: true, stencil: true, powerPreference: 'high-performance' }); if (!gl || gl.isContextLost()) return null; gl.getExtension('OES_standard_derivatives');
    const pr = gl.createProgram(), BUF = [], TEX = []; for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(pr, o); } const names = ['p', 'n', 't', 'c', 'm']; names.forEach((n, i) => gl.bindAttribLocation(pr, i, n)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS) || !gl.getContextAttributes().stencil) return null;
    gl.useProgram(pr); const U = Object.fromEntries(['vp', 'mo', 'clip', 'mat', 'tint', 'eye', 'time', 'tex'].map(n => [n, gl.getUniformLocation(pr, n)])), V = { gl, calls: 0, max: 3 }, mesh = a => { const b = gl.createBuffer(); BUF.push(b); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STATIC_DRAW); return { b, n: a.length / 12 }; };
    const Q = { room: mesh(roomMesh(L)), cube: mesh(box([], [-.5, -.5, -.5, .5, .5, .5], [1, 1, 1])), disc: mesh(disc([])), tube: mesh(tube([])), rim: mesh(ring([], .9, 1)), round: mesh(ring([], .86, 1, false)), a: mesh(eelMesh('a')), b: mesh(eelMesh('b')), flat: mesh((o => { quad(o, [[-.5, 0, .5], [.5, 0, .5], [.5, 0, -.5], [-.5, 0, -.5]], UP, [1, 1, 1], 0); return o; })([])), card: mesh((o => { quad(o, [[-.5, -.5, 0], [.5, -.5, 0], [.5, .5, 0], [-.5, .5, 0]], [0, 0, 1], [1, 1, 1], 0, [[0, 1], [1, 1], [1, 0], [0, 0]]); return o; })([])) };
    names.forEach((n, i) => gl.enableVertexAttribArray(i)); let last = null, cam; gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.enable(gl.STENCIL_TEST); gl.enable(gl.SCISSOR_TEST); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.uniform1i(U.tex, 0);
    function D(q, mo, mat = 0, tint = [1, 1, 1], a = 1) {
      if (last !== q) { last = q; gl.bindBuffer(gl.ARRAY_BUFFER, q.b); [[3, 0], [3, 12], [2, 24], [3, 32], [1, 44]].forEach(([n, o], i) => gl.vertexAttribPointer(i, n, gl.FLOAT, false, 48, o)); }
      gl.uniformMatrix4fv(U.mo, false, mo); gl.uniform1f(U.mat, mat); gl.uniform4f(U.tint, tint[0], tint[1], tint[2], a); gl.drawArrays(gl.TRIANGLES, 0, q.n); V.calls++;
    }
    const cube = (r, mat, tint, a) => D(Q.cube, M4(I3, [0, 1, 2].map(i => (r[i] + r[i + 3]) / 2), [0, 1, 2].map(i => r[i + 3] - r[i])), mat, tint, a), I4 = M4(I3, [0, 0, 0]);
    // 出口的牌子:畫上是哪一隻鰻
    const sign = L.exit.map(z => { const t = gl.createTexture(), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 256; const who = z.who ? [z.who] : ['a', 'b'], im = who.map(k => { const i = new Image(); i.onload = put; i.src = eelSrc('eel_' + k); return i; });
      TEX.push(t); function put() { if (V.off || gl.isContextLost()) return; g.clearRect(0, 0, 256, 256); g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fillStyle = '#fffbe8'; g.fill(); g.lineWidth = 16; g.strokeStyle = '#4ea564'; g.stroke(); im.forEach((i, k) => { if (i.complete && i.naturalWidth) { const h = who.length > 1 ? 158 : 200, w = h * .75; g.drawImage(i, 128 - w / 2 + (k - (who.length - 1) / 2) * 92, 128 - h / 2, w, h); } }); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
      put(); return t; });

    V.draw = (S, o = {}) => {      // o = { late 最後一步之後過了幾秒, time, ghost 準星對到的洞, color, at 提示要看的地方 }
      if (gl.isContextLost()) return; const late = o.late || 0, time = o.time || 0, op = S.open(), H2 = ['b', 'o'].map(c => S.holes[c]).filter(Boolean), me = S.get(S.cur), e = HOLE3D.eye(me, late), t = Math.tan(FOVY / 2), near = .03, far = 90, P = [H / W / t, 0, 0, 0, 0, 1 / t, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0];
      const tm = HOLE3D.tr(e.m); let vm = M4(tm, mv(tm, e.p).map(v => -v)), pos = e.p; V.calls = 0; V.deep = 0;
      if (op) for (const h of H2) { const d = dist(e.p, h); if (!me.lid[h.c] && d < 0 && d > -1.2 * h.w / 2 && inside(e.p, h)) { const g = S.holes[R.other(h.c)]; vm = mul(vm, jump(g, h)); pos = HOLE3D.move(h, g, e.p); break; } }      // 眼睛已經過了洞口、身體還沒(或反過來):從另一邊看,畫面才會連續
      // 會動的東西:穿到一半的,兩邊各畫一個
      const Bs = []; for (const b of S.B) {
        if (b.held) continue; const p = add(b.p, b.v, late), y = axis(UP, -b.yaw), ti = b.kind === 'eel' ? HOLE3D.tilt(b) : null, m = ti ? mm(ti, y) : y, c = b.hold && S.get(b.hold), L1 = b.kind === 'eel' ? [[Q[b.id], M4(m, p, b.k), 0]] : [[Q.cube, M4(I3, p, half(b) * 2), 3]]; if (c) L1.push([Q.cube, M4(m, add(p, mv(m, [0, -.12, -.72]), b.k), half(c) * 1.05), 3]);
        const it = { L: L1, eye: b.kind === 'eel' ? add(p, m[1], EYE * b.k) : null, k: b.k, id: b.id, hold: !!c }; Bs.push(it); if (op) for (const h of H2) { const d = dist(p, h); if (!b.lid[h.c] && d < half(b) + (c ? .8 : .05) && d > -1.2 && inside(p, h)) { const g = S.holes[R.other(h.c)], T4 = jump(h, g); Bs.push(Object.assign({}, it, { L: L1.map(([q, mo, ma]) => [q, mul(T4, mo), ma]), eye: it.eye && HOLE3D.move(h, g, it.eye) })); } }
      }
      const shade = S.B.filter(b => !b.held).map(b => { const p = add(b.p, b.v, late), q = HOLE3D.ray(p, [0, -1, 0], S.solids().concat(b.kind === 'eel' ? S.B.filter(c => c.kind === 'box' && !c.held).map(c => HOLE3D.rect(c)) : [])); if (!q || q.t > 14) return null; const s = half(b) * (2.2 + q.t * .06); return [M4(I3, [p[0], p[1] - q.t + .014, p[2]], s), cl(.5 - q.t * .025, .18, .5)]; }).filter(Boolean);
      gl.viewport(0, 0, cv.width, cv.height); gl.scissor(0, 0, cv.width, cv.height); gl.colorMask(true, true, true, true); gl.depthMask(true); gl.stencilMask(255); gl.clearColor(.55, .62, .72, 1); gl.clearStencil(0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); gl.uniform1f(U.time, time); last = null;

      const use = c => { gl.uniformMatrix4fv(U.vp, false, c.vp); gl.uniform4f(U.clip, ...c.clip); gl.uniform3f(U.eye, ...c.pos); gl.scissor(...c.sc); };
      function portal(h, close) { D(Q.disc, frame(h, .92, .004)); if (close) { const f = frame(h, .92, .004); for (let i = 8; i < 11; i++) f[i] *= .2; D(Q.tube, f); } }      // 貼著洞口時,前面那一片會被近平面切掉,後面補一個淺淺的盒子
      function scene(c, lv) {
        use(c); gl.stencilFunc(gl.EQUAL, lv, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP); gl.depthFunc(gl.LEQUAL); gl.depthRange(0, 1); gl.colorMask(true, true, true, true); gl.depthMask(true); V.deep = Math.max(V.deep, lv);
        D(Q.room, I4); for (const b of Bs) { const mine = b.eye && len(add(b.eye, c.pos, -1)) < .22 * b.k; b.L.forEach(([q, mo, ma], i) => { if (!mine || i) D(q, mo, ma, ma === 3 ? [.93, .7, .42] : undefined); }); }      // 鏡頭就在自己頭裡:不畫自己的身體,只畫手上的箱子
        S.gates.forEach(g => { if (g.open < .98) cube(S.gateR(g), 7, [.95, .76, .28]); });
        (L.btn || []).forEach(q => { const on = S.on[q.id], v = Math.min(1, S.load[q.id] || 0), r = q.r.slice(), g = S.gates.find(g => g.id === q.id), z = (r[2] + r[5]) / 2, x = r[3] + .1; cube([r[0] - .1, 0, r[2] - .1, r[3] + .1, .025, r[5] + .1], 0, [.3, .33, .4]); r[4] = .15 - .11 * v; cube(r, 0, on ? [.42, .84, .56] : [.94, .4, .33]); cube([x, .001, z - .09, g.r[0], .02, z + .09], 4, on ? [1, .84, .32] : [.36, .4, .5]);
          const px = (r[0] + r[3]) / 2, pz = r[2] - .55; cube([px - .06, 0, pz - .24, px + .06, 1.75, pz + .24], 0, [.27, .3, .38]); if (v > 0) cube([px - .09, .1, pz - .17, px + .09, .1 + 1.55 * v, pz + .17], 4, on ? [.42, .84, .56] : [1, .72, .3]); });      // 重量柱:裝滿了門才會開
        L.exit.forEach((z, i) => { const r = z.r, on = (z.who ? [z.who] : ['a', 'b']).every(k => S.at[k]), m = [(r[0] + r[3]) / 2, r[1] + 1.75 + Math.sin(time * 2) * .05, (r[2] + r[5]) / 2], d = add(c.pos, m, -1), y = Math.atan2(d[0], d[2]), s = (z.who ? 1.15 : 1.5) * cl(len(d) / 6, .4, 1);      // 走近了牌子變小,才不會擋住
          cube([r[0], r[1], r[2], r[3], r[1] + .02, r[5]], 12, on ? [1, .95, .55] : [.6, .9, .66]); gl.bindTexture(gl.TEXTURE_2D, sign[i]); D(Q.card, M4(axis(UP, y), m, s), 5); });
        H2.forEach(h => { D(Q.rim, frame(h, 1, .012), 4, COL[h.c][1]); D(Q.rim, frame(h, .925, .016), 4, h.c === 'b' ? [.72, .88, 1] : [1, .86, .62]); if (!op || lv >= V.max) D(Q.disc, frame(h, .92, .004), 6, op ? COL[h.c][1].map(v => v * .5 + .25) : COL[h.c][1].map(v => v * .55 + .4)); });
        gl.enable(gl.BLEND); gl.depthMask(false); shade.forEach(([mo, a]) => D(Q.flat, mo, 8, [1, 1, 1], a)); gl.depthMask(true); gl.disable(gl.BLEND);
        if (op && lv < V.max) for (const h of H2) {
          const d = dist(c.pos, h); if (d < 0 || dot(c.clip.slice(0, 3), h.p) + c.clip[3] < -.01 && len(c.clip.slice(0, 3)) && Math.abs(dot(c.clip.slice(0, 3), h.n)) > .5) continue; const r = cross(h.u, h.n); let sc = c.sc, x0 = 1, x1 = -1, y0 = 1, y1 = -1, all = true;
          for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const q = at4(c.vp, add(add(h.p, h.u, a * h.w / 2), r, b * h.w / 2)); if (q[3] < .1) { all = false; break; } x0 = Math.min(x0, q[0] / q[3]); x1 = Math.max(x1, q[0] / q[3]); y0 = Math.min(y0, q[1] / q[3]); y1 = Math.max(y1, q[1] / q[3]); }
          if (all) { const a = Math.max(sc[0], Math.floor((x0 + 1) / 2 * cv.width) - 1), b = Math.max(sc[1], Math.floor((y0 + 1) / 2 * cv.height) - 1), w = Math.min(sc[0] + sc[2], Math.ceil((x1 + 1) / 2 * cv.width) + 1) - a, k = Math.min(sc[1] + sc[3], Math.ceil((y1 + 1) / 2 * cv.height) + 1) - b; if (w <= 2 || k <= 2) continue; sc = [a, b, w, k]; } else if ([[-1, -1], [1, -1], [1, 1], [-1, 1]].every(([a, b]) => at4(c.vp, add(add(h.p, h.u, a * h.w / 2), r, b * h.w / 2))[3] < -.1)) continue;      // 洞在畫面外或很小:不用畫裡面
          const close = d < .4, g = S.holes[R.other(h.c)]; gl.scissor(...sc); gl.disable(gl.CULL_FACE); gl.colorMask(false, false, false, false); gl.depthMask(false); gl.stencilFunc(gl.EQUAL, lv, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); portal(h, close);      // 1. 框出洞的形狀
          gl.stencilFunc(gl.EQUAL, lv + 1, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP); gl.colorMask(true, true, true, true); gl.depthMask(true); gl.depthFunc(gl.ALWAYS); gl.depthRange(1, 1); portal(h, close); gl.enable(gl.CULL_FACE);      // 2. 清掉裡面的深度
          scene({ vp: mul(c.vp, jump(g, h)), pos: HOLE3D.move(h, g, c.pos), clip: [...g.n, -dot(g.n, g.p) + .002], sc }, lv + 1);      // 3. 從另一邊再畫一次;出口後面的東西切掉
          use(c); gl.scissor(...sc); gl.disable(gl.CULL_FACE); gl.colorMask(false, false, false, false); gl.stencilFunc(gl.EQUAL, lv + 1, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.DECR); gl.depthFunc(gl.ALWAYS); gl.depthRange(0, 1); portal(h, close);      // 4. 補回洞口的深度
          gl.enable(gl.CULL_FACE); gl.colorMask(true, true, true, true); gl.depthFunc(gl.LEQUAL); gl.stencilFunc(gl.EQUAL, lv, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP); gl.scissor(...c.sc);
        }
        gl.enable(gl.BLEND); gl.depthMask(false); gl.disable(gl.CULL_FACE); L.glass.forEach(r => cube(r, 9, [.86, .96, 1], .1));
        if (!lv && o.ghost && !H2.some(h => len(add(h.p, o.ghost.p, -1)) < .1)) { const g = o.ghost, k = (.5 + .3 * Math.sin(time * 6)) * (op ? .5 : 1); D(Q.disc, frame(g, .9, .02), 4, COL[g.c][1], .34 * k); D(Q.rim, frame(g, 1, .03), 4, COL[g.c][1], .25 + .8 * k); }
        if (!lv && o.at) { gl.disable(gl.DEPTH_TEST); const m = c.view; D(Q.round, M4([0, 1, 2].map(i => [m[i], m[i + 4], m[i + 8]]), o.at, 1.1 + .1 * Math.sin(time * 5)), 4, [1, .37, .63], .9); gl.enable(gl.DEPTH_TEST); }
        gl.enable(gl.CULL_FACE); gl.depthMask(true); gl.disable(gl.BLEND);
      }
      scene({ vp: mul(P, vm), view: vm, pos, clip: [0, 0, 0, 1], sc: [0, 0, cv.width, cv.height] }, 0);
    };
    V.free = () => { V.off = 1; BUF.forEach(b => gl.deleteBuffer(b)); TEX.forEach(t => gl.deleteTexture(t)); gl.deleteProgram(pr); };
    return V;
  }

  /* ---------- 選房間、按鈕、說明 ---------- */
  const INKC = '#4a3826', sv = (w, h, s) => `<svg viewBox="0 0 ${w} ${h}" fill="none" stroke="${INKC}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${s}</svg>`, oval = (x, c, r = 24) => `<ellipse cx="${x}" cy="30" rx="${r * .62}" ry="${r}" fill="#2b2440" stroke="${COL[c][0]}" stroke-width="9"/>`;
  const IC = {
    b: sv(60, 60, oval(30, 'b')), o: sv(60, 60, oval(30, 'o')), j: sv(60, 60, '<path d="M30 6 L48 28 H37 V42 H23 V28 H12Z" fill="#a8dc9c"/><path d="M12 53 H48" stroke-width="5"/>'),
    t: sv(60, 60, '<rect x="16" y="26" width="28" height="26" rx="4" fill="#e8b878"/><path d="M16 26 L44 52 M44 26 L16 52" stroke-width="2"/><path d="M30 20 V5 M22 12 L30 4 L38 12" stroke-width="5"/>'), u: sv(60, 60, '<rect x="16" y="28" width="28" height="24" rx="4" fill="#e8b878"/><path d="M16 28 L44 52 M44 28 L16 52" stroke-width="2"/><path d="M30 4 V20 M22 13 L30 21 L38 13" stroke-width="5"/>'),
    list: sv(32, 32, '<path d="M4 4 H14 V14 H4Z M18 4 H28 V14 H18Z M4 18 H14 V28 H4Z M18 18 H28 V28 H18Z" fill="#ffe0a0"/>'), undo: sv(32, 32, '<path d="M12 6 L5 13 L12 20 M6 13 H19 Q27 13 27 20 Q27 26 19 26 H12" stroke-width="4"/>'), again: sv(32, 32, '<path d="M26 16 A10 10 0 1 1 22 8 M23 3 V10 H16" stroke-width="4"/>'), bulb: sv(32, 32, '<path d="M16 3 Q26 3 26 13 Q26 18 21 21 V25 H11 V21 Q6 18 6 13 Q6 3 16 3Z" fill="#ffe48a"/><path d="M12 29 H20"/>'),
    size: sv(180, 60, `${oval(26, 'b', 24)}${oval(158, 'o', 13)}<circle cx="66" cy="30" r="17" fill="#fff"/><path d="M92 30 H114 M108 23 L116 30 L108 37 M98 23 L90 30 L98 37" stroke-width="4"/><circle cx="133" cy="30" r="9" fill="#fff"/>`),
    how: sv(520, 150, `<rect x="4" y="4" width="512" height="142" rx="20" fill="#dcebf2"/><path d="M260 8 V142" stroke-dasharray="8 8"/><circle cx="118" cy="76" r="46" fill="#fff"/><circle cx="118" cy="58" r="21" fill="#8fcbe0"/><path d="M118 20 V10 M110 17 L118 9 L126 17" stroke-width="4"/><path d="M342 76 H440 M356 60 L340 76 L356 92 M426 60 L442 76 L426 92" stroke-width="6"/><circle cx="391" cy="76" r="17" fill="#8fcbe0"/>`)
  };
  const PICS = [sv(200, 90, `<path d="M4 80 H196" stroke-width="5"/><path d="M100 6 V78" stroke="#7fb8d2" stroke-width="8"/>${`<g transform="translate(-8 14)">${oval(30, 'b', 26)}</g>`}<g transform="translate(150 14)">${oval(30, 'o', 26)}</g><circle cx="62" cy="62" r="13" fill="#f8a13c"/><circle cx="136" cy="62" r="13" fill="#fff"/>`), sv(200, 90, '<path d="M4 40 H50 V84 H74 V40 H88 V84 M150 84 V60 H196" stroke-width="5"/><path d="M62 30 V70" stroke-dasharray="6 6"/><path d="M12 16 Q120 4 168 50 M168 34 V51 H152" stroke="#f08a1d" stroke-width="5"/>'), sv(200, 90, '<path d="M4 80 H196" stroke-width="5"/><rect x="22" y="56" width="22" height="22" fill="#e8b878"/><path d="M62 60 H94 M84 50 L96 60 L84 70" stroke-width="5"/><rect x="116" y="30" width="48" height="48" fill="#e8b878"/><path d="M116 30 L164 78 M164 30 L116 78" stroke-width="2"/>')];
  const CSS = `.pg-hole3d{background:#dfeaf0}.h3-m{position:absolute;left:32px;top:84px;width:960px}.h3-m p{margin:0 0 18px;font-size:23px;line-height:1.5;text-align:center}.h3-g{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}.h3-r{position:relative;height:330px;border-radius:30px;border:4px solid var(--line);box-shadow:0 7px 0 rgba(74,56,38,.3);background:#fff;padding:18px 12px;display:flex;flex-direction:column;align-items:center;justify-content:space-between}.h3-r:active{transform:translateY(4px)}.h3-r b{font-size:46px;line-height:1}.h3-r span.n{font-size:27px;font-weight:700;line-height:1.35}.h3-r .k svg{width:230px;height:104px}.h3-r .ok{position:absolute;right:12px;top:12px;width:50px;height:50px}
.h3-c{position:absolute;left:0;top:64px;width:1024px;height:704px;touch-action:none}.h3-p{position:absolute;top:64px;width:512px;height:704px;touch-action:none}
.h3-top{position:absolute;left:268px;top:4px;z-index:21;display:flex;gap:8px}.h3-top .bt{min-height:56px;height:56px;padding:2px 12px;font-size:20px;border-radius:18px;box-shadow:none;gap:5px}.h3-top .bi{width:26px;height:26px}
.h3-k{position:absolute;width:98px;height:98px;border-radius:28px;border:4px solid var(--line);background:rgba(255,255,255,.88);display:grid;place-items:center;box-shadow:0 5px 0 rgba(74,56,38,.35);touch-action:none}.h3-k svg{width:66px;height:66px}.h3-k.on{transform:translateY(4px);background:var(--sun);box-shadow:none}.h3-k.off{opacity:.38}.h3-k.b{background:rgba(214,235,255,.92)}.h3-k.o{background:rgba(255,232,204,.92)}.h3-k .e{width:52px;height:84px}
.h3-s{position:absolute;width:150px;height:150px;margin:-75px 0 0 -75px;border-radius:50%;border:4px solid rgba(255,255,255,.75);background:rgba(74,86,110,.22);pointer-events:none;opacity:.6}.h3-s i{position:absolute;left:43px;top:43px;width:56px;height:56px;border-radius:50%;background:rgba(255,255,255,.85);border:3px solid rgba(74,56,38,.5)}.h3-s.on{opacity:1}
.h3-x{position:absolute;left:482px;top:386px;width:60px;height:60px;pointer-events:none}.h3-f{position:absolute;left:0;top:64px;width:1024px;height:704px;background:#26335e;opacity:0;pointer-events:none;transition:opacity .16s}
.h3-i{position:absolute;right:12px;top:76px;display:flex;align-items:center;gap:10px;font-size:22px;font-weight:700;background:rgba(255,251,232,.9);border:3px solid var(--line);border-radius:20px;padding:4px 16px;min-height:56px}.h3-i button{width:150px;height:56px}.h3-i button svg{width:150px;height:50px}
.h3-h{position:absolute;left:122px;top:148px;width:780px;z-index:30;background:var(--cream);border:4px solid var(--line);border-radius:26px;display:flex;align-items:center;gap:14px;padding:10px 16px;box-shadow:0 6px 0 rgba(74,56,38,.35)}.h3-h .x{flex:1;font-size:24px;line-height:1.4}.h3-h .o{display:flex;flex-direction:column;gap:8px;flex:none}.h3-h .bt{min-height:58px;font-size:20px;padding:2px 14px}
.h3-n{font-size:23px;line-height:1.55;display:flex;flex-direction:column;gap:10px;align-items:center;text-align:center}.h3-n svg{width:360px;height:104px}.h3-w{display:flex;flex-direction:column;align-items:center;gap:18px}.h3-w .e{display:flex;gap:30px;height:190px}.h3-w .e>div{width:106px;height:190px}
.h3-bad{position:absolute;left:132px;top:220px;width:760px;background:var(--cream);border:4px solid var(--line);border-radius:30px;padding:26px;font-size:25px;line-height:1.6;text-align:center;z-index:31}.h3-bad .row{margin-top:18px}`;
  const TELL = { base: ['怎麼走、怎麼看', '左邊按住拖：走路。右邊按住拖：看四周。\n中間的圈對準白色的牆，再按藍色或橘色的洞。\n兩隻鰻共用同一對洞。從藍色進去，會從橘色出來。\n按左上角的鰻，就換牠走。兩隻都到出口就過關。', 'how'], size: ['大小環', '藍色進、橘色出：變成一半大。\n橘色進、藍色出：變成兩倍大。\n長、寬、高都變一半，重量只剩八分之一。', 'size'] };
  let cur = null, lastZy = null, X = null;      // X = 目前這一間的全部狀態;離開就清掉

  function tell(k) { const [t, x, r] = TELL[k]; T.hole3d.seen[k] = 1; save(); const w = win({ t, w: 860, h: k === 'base' ? 560 : 460, html: `<div class="h3-n">${IC[r]}<div>${zh(x)}</div>${btn('知道了')}</div>` }); tap($('.bt', w.el), () => { SND.pop(); w.close(); }); }
  function menu(sc) {
    cur = null; sc.innerHTML = `<style>${CSS}</style><div class="h3-m"><p>${zh('走進房間裡面玩。先選一間吧！')}</p><div class="h3-g">${HOLE3D.LV.map((L, i) => `<button class="h3-r" data-i="${i}"><b>${L.i + 1}</b><span class="k">${PICS[i]}</span><span class="n">${zh(L.t)}</span>${T.hole3d.done[L.i] ? `<span class="ok">${ICN.star}</span>` : ''}</button>`).join('')}</div></div>`;
    $$('.h3-r', sc).forEach(b => tap(b, () => { SND.ok(); go('hole3d', +b.dataset.i); }));
  }
  function sorry(sc, i, lost) {      // 沒有 WebGL,或顯示卡中斷
    const e = el(`<div class="h3-bad">${zh(lost ? '3D 畫面中斷了。再打開一次就好。' : '這台裝置打不開 3D 畫面。\n可以改玩側面的版本，房間是一樣的。')}<div class="row c">${lost ? btn('再打開一次', 'g') : btn('玩側面的版本', 'g')}${btn('選房間', 'w')}</div></div>`, sc), B = $$('.bt', e); tap(B[0], () => lost ? go('hole3d', i) : go('hole', HOLE3D.LV[i].i)); tap(B[1], () => go('hole3d', -1));
  }

  function room(sc, i) {
    cur = i; const L = HOLE3D.LV[i];
    sc.innerHTML = `<style>${CSS}</style><div class="h3-p l" style="left:0"></div><div class="h3-p r" style="left:512px"></div><div class="h3-s" style="left:140px;top:630px"><i></i></div><svg class="h3-x" viewBox="0 0 60 60" fill="none" stroke-linecap="round"></svg><div class="h3-f"></div>
      <div class="h3-top">${btn('選房間', 'w', IC.list)}${btn('提示', '', IC.bulb)}${btn('退一步', 'w', IC.undo)}${btn('重來', 'w', IC.again)}</div><div class="h3-i"><span>${zh(`${L.i + 1}　${L.t}`)}</span>${L.ring ? `<button aria-label="說明">${IC.size}</button>` : ''}</div>
      ${[['w', 12, 76, '換另一隻鰻'], ['b', 804, 548, '開藍洞'], ['o', 914, 548, '開橘洞'], ['t', 804, 658, '拿或放箱子'], ['j', 914, 658, '跳']].map(([k, x, y, n]) => `<button class="h3-k ${k}" data-k="${k}" style="left:${x}px;top:${y}px" aria-label="${n}">${IC[k] || ''}</button>`).join('')}`;
    const C = glCanvas(); sc.insertBefore(C, $('.h3-p', sc)); let V = null, err = null; try { V = view(C, L); } catch (e) { err = e; console.warn('3D 準備失敗', e); } if (!V) GLC = null;
    const q0 = Math.min(1.5, (window.devicePixelRatio || 1) * SC), size = q => { x.q = q; C.width = Math.round(W * q); C.height = Math.round(H * q); }, x = X = { S: null, V, C, L, I: {}, key: {}, stick: null, col: 'b', demo: null, busy: false, time: 0, acc: 0, at: 0, ms: [], off: [], frames: 0 };
    const T4 = $$('.h3-top .bt', sc); tap(T4[0], () => { SND.pop(); go('hole3d', -1); }); if (!V) { X = null; $$('.h3-k,.h3-p,.h3-s,.h3-x,.h3-i', sc).forEach(e => e.remove()); T4.slice(1).forEach(b => b.remove()); return sorry(sc, i, !!err); }
    size(q0); x.size = size; restart();
    KIT.stops.push(() => { x.off.forEach(f => f()); x.dead = true; V.free(); if (X === x) X = null; });
    const lost = e => { e.preventDefault(); if (x.dead) return; x.dead = true; x.stop(); $$('.h3-k,.h3-p', sc).forEach(e => e.remove()); sorry(sc, i, true); }; C.addEventListener('webglcontextlost', lost); x.off.push(() => C.removeEventListener('webglcontextlost', lost));
    tap(T4[1], () => { if (x.busy) return; SND.pop(); hint(sc); }); tap(T4[2], () => { if (x.busy) return; x.demo = null; if (x.S.undo()) { SND.soft(); fade(); mark(); } else SND.no(); }); tap(T4[3], () => { if (x.busy) return; SND.soft(); fade(); restart(); });
    $$('.h3-k', sc).forEach(b => { const k = b.dataset.k; drag(b, { down() { b.classList.add('on'); if (k === 'j') { x.demo = null; x.I.j = x.I.q = 1; } else press(k); }, up() { b.classList.remove('on'); if (k === 'j') x.I.j = 0; } }); });
    // 左半邊:手指放哪裡,搖桿就從哪裡開始;右半邊:看四周
    const J = $('.h3-s', sc), knob = $('i', J); drag($('.h3-p.l', sc), { down(a, b) { x.demo = null; x.stick = [a, b]; J.style.left = a + 'px'; J.style.top = b + 'px'; J.classList.add('on'); }, move(a, b) { let dx = (a - x.stick[0]) / 62, dy = (b - x.stick[1]) / 62; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } knob.style.transform = `translate(${dx * 46}px,${dy * 46}px)`; const g = Math.min(l, 1) < .16 ? 0 : 1; x.I.x = dx * g; x.I.y = -dy * g; }, up() { x.stick = null; x.I.x = x.I.y = 0; knob.style.transform = ''; J.classList.remove('on'); J.style.left = '140px'; J.style.top = '630px'; } });
    drag($('.h3-p.r', sc), { down() { x.demo = null; }, move(a, b, dx, dy) { if (!x.busy) x.S.look(dx * .0048, -dy * .0042); } });
    // 電腦上測試:WASD 走路、空白鍵跳、Q E 開洞、F 拿放、Tab 換鰻;拖畫面看四周
    const K = { w: 1, a: 1, s: 1, d: 1 }, kd = e => { const k = e.key.toLowerCase(); if ($('.mask')) return; if (K[k]) x.key[k] = 1; else if (k === ' ') { x.I.j = 1; if (!e.repeat) x.I.q = 1; } else if (!e.repeat && { q: 1, e: 1, f: 1, tab: 1 }[k]) press({ q: 'b', e: 'o', f: 't', tab: 'w' }[k]); else return; x.demo = null; e.preventDefault(); }, ku = e => { const k = e.key.toLowerCase(); if (K[k]) x.key[k] = 0; if (k === ' ') x.I.j = 0; };
    addEventListener('keydown', kd); addEventListener('keyup', ku); x.off.push(() => { removeEventListener('keydown', kd); removeEventListener('keyup', ku); });
    const info = $('.h3-i button', sc), n = !T.hole3d.seen.base ? 'base' : L.ring; if (info) tap(info, () => { SND.pop(); tell(L.ring); }); x.stop = loop(tick, C); if (n && !T.hole3d.seen[n]) { tell(n); if (n === 'base' && L.ring && !T.hole3d.seen[L.ring]) { const m = $('.mask'); tap($('.wb .bt', m), () => { m.remove(); tell(L.ring); }); } }
  }
  function restart() { const x = X; x.S = HOLE3D.make(x.L); x.demo = null; x.busy = false; x.at = 0; x.col = 'b'; x.acc = 0; mark(); }
  function mark() { const e = $('.h3-k.w'); if (e && e.v !== X.S.cur) { e.v = X.S.cur; e.innerHTML = `<div class="e">${eelPic(X.S.cur === 'a' ? 'b' : 'a', { wear: {} })}</div>`; } }
  function fade() { const f = $('.h3-f'); if (!f) return; f.style.transition = 'none'; f.style.opacity = 1; f.getBoundingClientRect(); f.style.transition = ''; f.style.opacity = 0; }
  async function press(k) {
    const x = X, S = x.S; if (x.busy) return; x.demo = null;
    if (k === 'w') { x.busy = true; SND.eel(); $('.h3-f').style.opacity = 1; await wait(170); if (X !== x) return; S.swap(); mark(); $('.h3-f').style.opacity = 0; x.busy = false; return; }
    if (k === 't') { if (!S.take()) SND.no(); return; }
    const w = S.tap(k); if (!w) { x.col = R.other(k); return; } x.flash = .4; if (w === 'far') { SND.no(); return; } SND.no(); toast({ small: '這面牆太窄，放不下這個洞。', lap: '兩個洞不能疊在一起。' }[w], 1800);
  }
  /* 提示分三段:看哪裡 → 想什麼 → 示範第一步 */
  function hint(sc, n = 0) {
    const x = X, L = x.L, old = $('.h3-h', sc); if (old) old.remove(); const last = n === 2, e = el(`<div class="h3-h"><div class="x">${zh(L.hint[n])}</div><div class="o">${btn(last ? '示範第一步' : '再多一點', last ? 'g' : '')}${btn('我再想想', 'w')}</div></div>`, sc), B = $$('.bt', e); x.at = n ? 0 : 6; if (!n) { x.demo = HOLE3D.play(x.S, [['look', L.at]]); }
    tap(B[0], () => { SND.pop(); if (!last) return hint(sc, n + 1); e.remove(); fade(); restart(); x.demo = HOLE3D.play(x.S, L.sol.slice(0, L.demo)); }); tap(B[1], () => { SND.pop(); e.remove(); });
  }
  async function done() {
    const x = X, i = cur; x.busy = true; x.I = {}; T.hole3d.done[x.L.i] = 1; save(); SND.ok(); [360, 664].forEach(a => puff(a, 420, ICN.star, 8, 130)); await wait(900); if (X !== x) return;
    const n = i + 1 < HOLE3D.LV.length, w = win({ t: '兩隻都出來了！', w: 640, h: 430, x: false, html: `<div class="h3-w"><div class="e"><div>${eelPic('a', { mood: 'happy', wear: {} })}</div><div>${eelPic('b', { mood: 'happy', wear: {} })}</div></div><div class="row c">${btn('選房間', 'w')}${btn('再玩一次', 'w')}${n ? btn('下一間', 'g') : ''}</div></div>` }), B = $$('.bt', w.el);
    tap(B[0], () => go('hole3d', -1)); tap(B[1], () => { w.close(); fade(); restart(); }); if (n) tap(B[2], () => { SND.ok(); go('hole3d', i + 1); });
  }

  /* ---------- 每一格畫面 ---------- */
  function tick(dt) {
    const x = X; if (!x || x.dead) return; const S = x.S, k = x.key, stop = $('.mask') || x.busy; if (stop && !S.won) dt = 0; x.time += dt; x.acc = Math.min(x.acc + dt, .1); const kx = (k.d ? 1 : 0) - (k.a ? 1 : 0), ky = (k.w ? 1 : 0) - (k.s ? 1 : 0);
    while (x.acc >= HOLE3D.DT) { x.acc -= HOLE3D.DT; if (x.demo) { if (!x.demo.tick()) x.demo = null; } else { S.step(S.won ? {} : { x: x.I.x || kx, y: x.I.y || ky, j: x.I.j || x.I.q }); x.I.q = 0; } }
    for (const e of S.ev.splice(0)) {
      if (e[0] === 'pass') { noise(.12 + Math.min(.4, e[3] / 60), 0, .04 + Math.min(.08, e[3] / 250), 900); tone(e[2] ? e[2] < 1 ? 700 : e[2] > 1 ? 260 : 420 : 520, .14, 'sine', 0, .09, e[2] ? e[2] < 1 ? 1200 : 140 : 760); } else if (e[0] === 'hole') tone(e[1] === 'b' ? 440 : 587, .18, 'triangle', 0, .12, e[1] === 'b' ? 880 : 1175); else if (e[0] === 'jump') tone(330, .12, 'sine', 0, .06, 520); else if (e[0] === 'back') { SND.soft(); if (e[1] === S.cur) fade(); }
      else if (e[0] === 'take' || e[0] === 'put') SND.pop(); else if (e[0] === 'no') { SND.no(); toast({ fit: '出口前面太窄，放不下。', min: '已經最小了，不能再縮小。', big: '太大了，塞不進去。' }[e[1]], 2200); } else if (e[0] === 'won') done();
    }
    const on = Object.keys(S.on).join(); if (on !== x.was) { if ((x.was || '').length < on.length) SND.bell(); x.was = on; } if (x.at > 0) x.at -= dt; if (x.flash > 0) x.flash -= dt;
    const G = $('.h3-k.t'), have = !!S.get(S.cur).hold, off = !have && !S.grabbable(); if (G.have !== have) { G.have = have; G.innerHTML = have ? IC.u : IC.t; } if (G.off !== off) { G.off = off; G.classList.toggle('off', off); }
    // 準星:對到能開洞的牆是亮的實心點,不能開的是暗的叉
    const A = S.aim(x.col), good = !!A.h, key = [good, !!S.holes.b, !!S.holes.o, x.flash > 0].join(); if (key !== x.cross) { x.cross = key; $('.h3-x').innerHTML = good ? `<path d="M30 8 A22 22 0 0 0 30 52" stroke="#fff" stroke-width="10"/><path d="M30 8 A22 22 0 0 1 30 52" stroke="#fff" stroke-width="10"/><path d="M30 8 A22 22 0 0 0 30 52" stroke="${COL.b[0]}" stroke-width="6"/><path d="M30 8 A22 22 0 0 1 30 52" stroke="${COL.o[0]}" stroke-width="6"/><circle cx="30" cy="30" r="5" fill="#57c26d" stroke="#fff" stroke-width="2"/>` : `<circle cx="30" cy="30" r="14" stroke="#fff" stroke-width="6" opacity=".6"/><circle cx="30" cy="30" r="14" stroke="${x.flash > 0 ? '#d6493b' : '#4b5365'}" stroke-width="3"/><path d="M25 25 L35 35 M35 25 L25 35" stroke="${x.flash > 0 ? '#d6493b' : '#4b5365'}" stroke-width="3"/>`; }
    x.V.draw(S, { late: x.demo ? 0 : x.acc, time: x.time, ghost: A.h, at: x.at > 0 ? x.L.at : null }); x.frames++;
    // 太慢就降解析度,再慢就少畫一層洞
    const t = performance.now(); if (x.lt) x.ms.push(t - x.lt); x.lt = t; if (x.ms.length >= 45) { const m = x.ms.sort((a, b) => a - b)[22]; x.mid = m; x.ms = []; if (m > 24) { if (x.q > .55) x.size(Math.max(.5, x.q * .8)); else x.V.max = 2; } }
  }

  PAGE.hole3d = {
    t: '異洞雙鰻', back: 'hall', init() { T.hole3d = Object.assign({ done: {}, seen: {} }, T.hole3d); },
    open(sc, i) { sc.classList.add('gm'); if (i == null && cur != null && lastZy !== null && lastZy !== T.zy) i = cur; lastZy = T.zy; if (i >= 0) room(sc, i); else menu(sc); },      // 換注音時留在原來的房間
    see: () => X      // 測試用
  };
})();
