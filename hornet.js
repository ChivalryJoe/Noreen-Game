'use strict';
/* ===== 虎頭蜂來了!核心:全物理(planck.js = Box2D 的 JS 版,vendor/planck.min.js)=====
   沒有畫面,node 也能跑,用來自動驗證每一關(tools/hn_check.js)。
   - 地形固定不動。畫的線一筆就是一個實體,全部受重力:會掉、會倒、會轉、會滑,也會被蜂推走,線和線會互相堆疊。
     沒有釘子,要靠形狀卡在牆、地面、石台之間才撐得住。被啃斷以後每一截各自掉。石頭、竹籃、紙箱也都是實體。
   - 虎頭蜂是會飛的小球(不受重力):照距離場找路,找得到路就繞過去;被線擋住就去推、去啃,同一處被啃夠久就破洞,線斷成兩截。
   - 固定時間步長 1/60 秒、固定亂數種子:同一台裝置上,同樣的線一定得到同樣的結果。
   座標一律用像素(畫面 1024×540,y 往下);丟給物理引擎時才換成公尺(HN.PX 像素 = 1 公尺)。 */
const HN = {
  // SP:蜂飛的速度(像素/秒,原本 118 → ×1.7)。每一步最多飛 (SP×1.3 嚇跑 + 22 擺動 + 230 風) / 60 ≈ 8.5 像素,
  // 遠小於蜂穿過一條線要走的 2×(LW+WR)=28 像素,所以 1/60 秒一步不會穿牆(tools/hn_check.js 每關都量一次)
  W: 1024, H: 540, CS: 16, DT: 1 / 60, SP: 200, WALL_R: 11, HOLE_R: 20, SPACING: 6, SEG: 16, LW: 5, FE: 95, FH: 64,
  PX: 30,       // 1 公尺 = 30 像素
  G: 750,       // 重力(像素/秒²)
  PUSH: 10,     // 一隻蜂推東西的最大力氣(牛頓)
  SB: 14,       // 煙往上飄的力道(像素/秒²)
  FEAR: .8,     // 蜂碰到煙以後,嚇得逃開的秒數
  WR: 9,        // 蜂的半徑(像素)
  LD: .15,      // 線的密度(很輕:沒靠東西的屋頂,3 隻蜂一起推就推得走)
  LF: .45,      // 線的摩擦力
  PK: 30,       // 蜂追速度的力道(越大越用力;上限是 PUSH)
  RD: 2.5,      // 石頭的密度
  RR: .15,     // 石頭的彈性
  RG: 4 / 3,    // 石頭的重力倍數(和最初的引擎一樣是 1000 像素/秒²,石頭掉落的路線才會和關卡設計的一樣)
  STK: .5,      // 蜂被擋住、幾乎不動幾秒,就開始沿著擋住牠的東西往旁邊繞
  SLT: 1,       // 第一次往旁邊繞幾秒(第二次換另一邊,繞兩倍久)
  CHW: 2.5,     // 兩邊都繞不過去,就留在原地啃幾秒再繞
  SPR: .3,      // 多隻蜂分散:離小鰻還遠時,一隻偏上、一隻偏下(偏多少)
  WF: .3,       // 風吹線的力道(畫在風裡的線會被吹走)
  LE: 1         // 1 = 線碰得到小鰻(線碰到小鰻就輸);0 = 線穿過小鰻
};
HN.cols = Math.ceil(HN.W / HN.CS); HN.rows = Math.ceil(HN.H / HN.CS);
HN.rnd = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hnLen = pl => { let s = 0; for (let i = 1; i < pl.length; i++) s += Math.hypot(pl[i][0] - pl[i - 1][0], pl[i][1] - pl[i - 1][1]); return s; };
HN.circleRect = (cx, cy, s) => { const nx = Math.max(s[0], Math.min(cx, s[0] + s[2])), ny = Math.max(s[1], Math.min(cy, s[1] + s[3])); return [Math.hypot(cx - nx, cy - ny), nx, ny]; };
HN.segPt = (px, py, ax, ay, bx, by) => { const ux = bx - ax, uy = by - ay, l2 = ux * ux + uy * uy || 1, t = Math.max(0, Math.min(1, ((px - ax) * ux + (py - ay) * uy) / l2)), qx = ax + t * ux, qy = ay + t * uy; return [Math.hypot(px - qx, py - qy), qx, qy]; };
HN.inPoly = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
HN.polyDist = (x, y, P) => { if (HN.inPoly(x, y, P)) return 0; let d = 1e9; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; d = Math.min(d, HN.segPt(x, y, a[0], a[1], b[0], b[1])[0]); } return d; };
// 地形 = 方塊(solids)+ 凸多邊形斜坡(polys)+ 煙霧機的機身
HN.sol = L => [...(L.solids || []), ...(L.smokers || []).map(m => [m.x - 16, m.y - 14, 32, 28])];
HN.terDist = (L, x, y) => { let d = 1e9; HN.sol(L).forEach(s => { d = Math.min(d, HN.circleRect(x, y, s)[0]); }); (L.polys || []).forEach(P => { d = Math.min(d, HN.polyDist(x, y, P)); }); return d; };
HN.eelRect = L => [L.ex - 18, L.ey - 64, 36, 64];
HN.eels = L => L.eels || [{ x: L.ex, y: L.ey }];      // 自訂關卡可以有 1~3 隻花園鰻;一般關卡只有 L.ex、L.ey 這一隻
HN.eelRects = L => HN.eels(L).map(e => [e.x - 18, e.y - 64, 36, 64]);
HN.eelT = (W, x, y) => { const es = HN.eels(W.L); if (es.length === 1) return [es[0].x, es[0].y - 30];      // 蜂要去找的那隻:最近、沒被防風布蓋住的
  let b = es[0], bd = Infinity; es.forEach((e, i) => { const d = Math.hypot(x - e.x, y - e.y + 30) + (W.hidE && W.hidE[i] ? 1e6 : 0); if (d < bd) { bd = d; b = e; } }); return [b.x, b.y - 30]; };

/* ---------- 能不能畫:禁畫區(小鰻、蜂窩、石頭周圍、關卡指定)、地形裡面、物件上面、和別筆線重疊 ---------- */
HN.zones = L => [...HN.eels(L).map(e => [e.x, e.y - 32, HN.FE]), ...(L.hives || []).map(h => [h.x, h.y, HN.FH]), ...(L.rocks || []).map(r => [r.x, r.y, r.r + 10]), ...(L.forbid || [])];
HN.inZone = (L, x, y) => HN.zones(L).some(z => Math.hypot(x - z[0], y - z[1]) < z[2]);
// 太貼近地形的點(還在地形外面)往外推到剛好畫得出來的距離:沿著地面畫線,線就躺在地上,不會被切斷
HN.snap = (L, x, y) => {
  const m = HN.LW + 3;
  for (let k = 0; k < 3; k++) { const d = HN.terDist(L, x, y); if (d >= m || d <= .5) break;
    const gx = HN.terDist(L, x + 1, y) - HN.terDist(L, x - 1, y), gy = HN.terDist(L, x, y + 1) - HN.terDist(L, x, y - 1), g = Math.hypot(gx, gy); if (g < 1e-6) break;
    x += gx / g * (m + .6 - d); y += gy / g * (m + .6 - d); }
  return [x, y];
};
HN.cut = (L, prev, x, y) => {
  const m = HN.LW + 3, o2 = 2 * HN.LW + 2;
  if (x < m || x > HN.W - m || y < m || y > HN.H - m || HN.inZone(L, x, y) || HN.terDist(L, x, y) < m) return true;
  if ((L.objs || []).some(o => x > o.x - m && x < o.x + o.w + m && y > o.y - m && y < o.y + o.h + m)) return true;
  for (const pl of prev) for (const q of pl) if (Math.abs(q[0] - x) < o2 && Math.abs(q[1] - y) < o2 && Math.hypot(q[0] - x, q[1] - y) < o2) return true;
  return false;
};
// 手指走進不能畫的地方:從線的最後一點 q 往手指 p 走一小步。直走走得通就直走;走不通就在 q 周圍找「畫得出來、而且離手指更近」的點,
// 線就沿著禁畫區、地形、別條線的邊緣滑過去。完全走不動(卡在角落)回傳 null,線停在邊上等手指回來。
HN.edge = (L, prev, q, p) => {
  const S = HN.SPACING, d0 = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d0 < 1) return null;
  const st = Math.min(S, d0), nx = q[0] + (p[0] - q[0]) / d0 * st, ny = q[1] + (p[1] - q[1]) / d0 * st, a = HN.snap(L, nx, ny);
  if (!HN.cut(L, prev, a[0], a[1]) && Math.hypot(a[0] - q[0], a[1] - q[1]) < S * 1.6) return a;
  let best = null, bd = d0 - .8;
  for (const r of [S, S * .6]) for (let k = 0; k < 36; k++) {
    const t = k / 36 * 6.2832, c = HN.snap(L, q[0] + Math.cos(t) * r, q[1] + Math.sin(t) * r);
    if (Math.hypot(c[0] - q[0], c[1] - q[1]) > S * 1.6 || HN.cut(L, prev, c[0], c[1])) continue;
    const d = Math.hypot(c[0] - p[0], c[1] - p[1]); if (d < bd) { bd = d; best = c; } }
  return best;
};
// 把一組線整理成遊戲裡真正會畫出來的樣子:每 SPACING 像素一個點、跳過不能畫的地方(線就斷開)、墨水用完就停。回傳 { lines, ink }
HN.clean = (L, lines, budget = L.ink) => {
  let used = 0; const out = [];
  for (const pl of lines) {
    let cur = null, prev = null;
    const flush = () => { if (cur && cur.length > 1) out.push(cur); cur = null; prev = null; };
    const take = p0 => {
      const p = HN.snap(L, p0[0], p0[1]); if (HN.cut(L, out, p[0], p[1])) { flush(); return true; }
      const d = prev ? Math.hypot(p[0] - prev[0], p[1] - prev[1]) : 0;
      if (used + d > budget + 1e-6) { flush(); return false; }
      used += d; if (!cur) cur = []; cur.push(p); prev = p; return true;
    };
    for (let i = 0; i < pl.length; i++) {
      if (!i) { if (!take([pl[0][0], pl[0][1]])) return { lines: out, ink: used }; continue; }
      const a = pl[i - 1], b = pl[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / HN.SPACING));
      for (let k = 1; k <= n; k++) if (!take([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n])) return { lines: out, ink: used };
    }
    flush();
  }
  return { lines: out, ink: used };
};
// 手指描一筆線(遊戲畫面和 tools/hn_check.js 共用):手指位置 feed 進來,每 SPACING 取一點;經過不能畫的地方,線沿著邊緣滑過去(不會斷);
// 墨水用完畫到剛好用完的地方為止。drawn = 之前畫好的線(不能重疊)。tr.bad / tr.dryNow:這次 feed 碰到不能畫的地方 / 剛好用完墨水(畫面用來閃 ✕、說明)
HN.tracer = (L, drawn, ink) => {
  const S = HN.SPACING, tr = { cur: [], ink, dry: false, bad: null, dryNow: false };
  let rp = null, lr = null;
  const put1 = p => {
    const q = tr.cur[tr.cur.length - 1];
    if (q) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < 1) return;
      if (tr.ink < d) { const f = tr.ink / d; if (tr.ink >= 1) tr.cur.push([q[0] + (p[0] - q[0]) * f, q[1] + (p[1] - q[1]) * f]); tr.ink = 0; tr.dry = tr.dryNow = true; return; }
      tr.ink -= d; }
    tr.cur.push(p);
  };
  const take = p0 => {
    if (tr.dry) return;
    const p = HN.snap(L, p0[0], p0[1]), ok = !HN.cut(L, drawn, p[0], p[1]);
    if (!ok) tr.bad = [p0[0], p0[1]];
    let q = tr.cur[tr.cur.length - 1];
    if (!q) { if (ok) put1(p); return; }      // 從不能畫的地方開始按:等手指移到可以畫的地方才開始
    for (let it = 0; it < 120 && !tr.dry; it++) {
      if (ok && Math.hypot(p[0] - q[0], p[1] - q[1]) <= S * 1.5) { put1(p); return; }
      const c = HN.edge(L, drawn, q, p); if (!c) return; put1(c); q = c;
    }
  };
  tr.feed = p => {
    lr = p; if (!rp) { rp = p; take(p); return; }
    const d = Math.hypot(p[0] - rp[0], p[1] - rp[1]), n = Math.floor(d / S); if (!n) return;
    const ux = (p[0] - rp[0]) / d, uy = (p[1] - rp[1]) / d;
    for (let k = 1; k <= n; k++) take([rp[0] + ux * S * k, rp[1] + uy * S * k]);
    rp = [rp[0] + ux * S * n, rp[1] + uy * S * n];
  };
  tr.end = () => { if (lr && rp && Math.hypot(lr[0] - rp[0], lr[1] - rp[1]) > 1) take(lr);
    if (tr.cur.length === 1) {
      const [x, y] = tr.cur[0];
      if (tr.ink >= 1 && !HN.cut(L, drawn, x + 1, y)) put1([x + 1, y]);
      else tr.cur.length = 0;
    }
    return tr.cur;
  };      // 補上手指最後的位置
  return tr;
};
// 沿著線每 SEG 像素取一個點(物理用;每兩點之間是一小段「線段」,蜂啃的就是線段)
HN.resample = (pl, step = HN.SEG) => {
  const out = [pl[0].slice()]; let need = step;
  for (let i = 1; i < pl.length; i++) {
    let [ax, ay] = pl[i - 1]; const [bx, by] = pl[i]; let d = Math.hypot(bx - ax, by - ay);
    while (d >= need) { const t = need / d; ax += (bx - ax) * t; ay += (by - ay) * t; out.push([ax, ay]); d -= need; need = step; }
    need -= d;
  }
  const last = pl[pl.length - 1], q = out[out.length - 1], r = Math.hypot(last[0] - q[0], last[1] - q[1]);
  if (r > step * .35 || out.length < 2) out.push(last.slice()); else out[out.length - 1] = last.slice();
  return out;
};

/* ---------- 碰撞分類 ---------- */
const HC = { TER: 1, LINE: 2, ROCK: 4, OBJ: 8, WASP: 16, HIVE: 32, EEL: 64 };
const HM = { TER: 0xffff, LINE: 0xffff, ROCK: 0xffff, OBJ: 0xffff, WASP: HC.TER | HC.LINE | HC.ROCK | HC.OBJ | HC.WASP | HC.EEL, HIVE: HC.LINE | HC.ROCK | HC.OBJ, EEL: HC.LINE | HC.ROCK | HC.OBJ | HC.WASP };
const hnV = (x, y) => ({ x: x / HN.PX, y: y / HN.PX });
const hnFx = (cat, ud, o) => Object.assign({ filterCategoryBits: HC[cat], filterMaskBits: HN.LE ? HM[cat] : cat === 'LINE' ? HM[cat] & ~HC.EEL : cat === 'EEL' ? HM[cat] & ~HC.LINE : HM[cat], userData: ud }, o);

// 一筆線 = 一個剛體。lp:相對於剛體原點的點(像素);sg:每一小段的狀態(hp、還在不在)
function hnStrokeBody(W, lp, x, y, a, sg) {
  const P = HN.PX, r = HN.LW / P, b = W.pw.createBody({ type: 'dynamic', position: hnV(x, y), angle: a, angularDamping: .15, linearDamping: .02 }), st = { b, lp, sg };
  const fd = i => hnFx('LINE', { t: 'seg', st, i }, { density: HN.LD, friction: HN.LF, restitution: .05 });
  for (let i = 0; i + 1 < lp.length; i++) {
    const [ax, ay] = lp[i], [bx, by] = lp[i + 1], len = Math.hypot(bx - ax, by - ay) / P;
    if (len > 1e-3) b.createFixture(Object.assign({ shape: new planck.Box(len / 2, r, hnV((ax + bx) / 2, (ay + by) / 2), Math.atan2(by - ay, bx - ax)) }, fd(i)));
    if (!i) b.createFixture(Object.assign({ shape: new planck.Circle(hnV(ax, ay), r) }, fd(i)));
    b.createFixture(Object.assign({ shape: new planck.Circle(hnV(bx, by), r) }, fd(i)));
  }
  b.setUserData({ t: 'stroke', st });
  return st;
}
// 線上的點 → 畫面座標
HN.wp = (st, p) => { const b = st.b, q = b.getPosition(), a = b.getAngle(), c = Math.cos(a), s = Math.sin(a); return [q.x * HN.PX + c * p[0] - s * p[1], q.y * HN.PX + s * p[0] + c * p[1]]; };
HN.strokePts = st => st.lp.map(p => HN.wp(st, p));
// 還在的線段(畫面座標),每一步算一次
HN.segs = W => {
  if (W._sT === W.tick && W._s) return W._s;
  const out = []; W.strokes.forEach(st => { const P = HN.strokePts(st); st.sg.forEach((g, i) => { if (g.alive) out.push({ ax: P[i][0], ay: P[i][1], bx: P[i + 1][0], by: P[i + 1][1], st, i }); }); });
  W._s = out; W._sT = W.tick; return out;
};
// 被啃破洞:那一段附近的線段消失,剩下的每一截各自變成一個新的剛體(保留原本的位置和速度)
function hnSplit(W, st) {
  const b = st.b, v = b.getLinearVelocity(), c0 = b.getWorldCenter(), w = b.getAngularVelocity(), pos = b.getPosition(), a = b.getAngle();
  const v0 = { x: v.x, y: v.y }, c = { x: c0.x, y: c0.y }, px = pos.x * HN.PX, py = pos.y * HN.PX;
  const runs = []; let r = null;
  st.sg.forEach((g, i) => { if (g.alive) { if (!r) runs.push(r = { i0: i, i1: i }); else r.i1 = i; } else r = null; });
  W.pw.destroyBody(b); W.strokes.splice(W.strokes.indexOf(st), 1);
  runs.forEach(({ i0, i1 }) => {
    const ns = hnStrokeBody(W, st.lp.slice(i0, i1 + 2), px, py, a, st.sg.slice(i0, i1 + 1)), nc = ns.b.getWorldCenter();
    ns.b.setLinearVelocity({ x: v0.x - w * (nc.y - c.y), y: v0.y + w * (nc.x - c.x) }); ns.b.setAngularVelocity(w); ns.m0 = st.m0; ns.m1 = st.m1; ns.wind = st.wind; ns.bt = st.bt; ns.bm = st.bm; if (st.c0) ns.c0 = hnCen(ns); W.strokes.push(ns);
  });
  W._s = null; W.dirty = true;
}

/* ---------- 世界 ---------- */
HN.world = (L, lines) => {
  const P = HN.PX, R = HN.rnd((L.seed || 1) * 7919 + 17), pw = new planck.World({ gravity: { x: 0, y: HN.G / P } });
  const W = {
    L, R, pw, t: 0, tick: 0, strokes: [], wasps: [], rocks: [], objs: [], smoke: [], puffs: [],
    baits: (L.baits || []).map(b => Object.assign({ n: 0, cap: 6 }, b)), smokers: (L.smokers || []).map(m => Object.assign({ next: 0 }, m)),
    hives: (L.hives || []).map(h => Object.assign({ cool: 0, hit: 0, q: Array.from({ length: h.n }, (_, k) => ((h.t0 || 0) + k * (h.gap || .6)) * 1000) }, h)),
    trapped: 0, bumps: 0, kills: 0, squash: 0, alarms: 0, holes: 0, feared: 0, windBack: 0, rockHit: 0, smokeHive: 0, lost: null, won: false, dirty: true, strokesN: lines.length, ink: 0
  };
  // 地形(固定)與畫面四周看不見的牆
  const ter = pw.createBody(), tf = { friction: .8, restitution: .05 };
  HN.sol(L).forEach(s => ter.createFixture(Object.assign({ shape: new planck.Box(s[2] / 2 / P, s[3] / 2 / P, hnV(s[0] + s[2] / 2, s[1] + s[3] / 2), 0) }, hnFx('TER', { t: 'ter' }, tf))));
  (L.polys || []).forEach(poly => ter.createFixture(Object.assign({ shape: new planck.Polygon(poly.map(p => hnV(p[0], p[1]))) }, hnFx('TER', { t: 'ter' }, tf))));
  [[-60, -300, 60, HN.H + 600], [HN.W, -300, 60, HN.H + 600], [-60, -60, HN.W + 120, 60]].forEach(s => ter.createFixture(Object.assign({ shape: new planck.Box(s[2] / 2 / P, s[3] / 2 / P, hnV(s[0] + s[2] / 2, s[1] + s[3] / 2), 0) }, hnFx('TER', { t: 'ter' }, tf))));
  // 小鰻(固定的方塊:線可以靠在牠身上,石頭砸到就輸)
  const eb = pw.createBody(); HN.eelRects(L).forEach(E => eb.createFixture(Object.assign({ shape: new planck.Box(E[2] / 2 / P, E[3] / 2 / P, hnV(E[0] + E[2] / 2, E[1] + E[3] / 2), 0) }, hnFx('EEL', { t: 'eel' }, { friction: .8 }))));
  // 蜂窩(固定;蜂穿得過去,線和石頭撞得到)
  W.hives.forEach(h => { const hb = pw.createBody({ position: hnV(h.x, h.y) }); hb.createFixture(Object.assign({ shape: new planck.Circle(28 / P) }, hnFx('HIVE', { t: 'hive', h }, { friction: .6 }))); });
  // 石頭:放在斜的石架上(關卡檔把石架變成斜坡),一開始就因為重力自己滾下去;平地上的石頭不會自己動
  (L.rocks || []).forEach(r0 => {
    const b = pw.createBody({ type: 'dynamic', position: hnV(r0.x, r0.y), angularDamping: .05, gravityScale: HN.RG }), r = { b, r: r0.r, dead: 0, x: r0.x, y: r0.y, a: 0, sp: 0 };
    b.createFixture(Object.assign({ shape: new planck.Circle(r0.r / P) }, hnFx('ROCK', { t: 'rock', r }, { density: HN.RD, friction: .6, restitution: HN.RR })));
    W.rocks.push(r);
  });
  // 可推物件:竹籃很輕、紙箱比較重、樹枝最重
  (L.objs || []).forEach(o0 => {
    const den = o0.k === 'basket' ? .15 : o0.k === 'box' ? .2 : 2.2, fr = o0.k === 'basket' ? .45 : .8, b = pw.createBody({ type: 'dynamic', position: hnV(o0.x + o0.w / 2, o0.y + o0.h / 2), angularDamping: .1 }), o = Object.assign({}, o0, { b, x: o0.x + o0.w / 2, y: o0.y + o0.h / 2, a: 0, moved: 0, x0: o0.x + o0.w / 2 });
    b.createFixture(Object.assign({ shape: new planck.Box(o0.w / 2 / P, o0.h / 2 / P) }, hnFx('OBJ', { t: 'obj', o }, { density: o0.den || den, friction: fr, restitution: .02 })));
    W.objs.push(o);
  });
  // 畫的線
  lines.forEach(pl => {
    if (pl.length < 2) return; W.ink += hnLen(pl);
    const rp = HN.resample(pl), x0 = rp[0][0], y0 = rp[0][1];
    W.strokes.push(hnStrokeBody(W, rp.map(p => [p[0] - x0, p[1] - y0]), x0, y0, 0, rp.slice(1).map(() => ({ hp: L.hp || 6, alive: true, n: 0 }))));
  });
  HN.EX.world(W);
  return W;
};
const hnCell = (x, y) => [Math.max(0, Math.min(HN.cols - 1, Math.floor(x / HN.CS))), Math.max(0, Math.min(HN.rows - 1, Math.floor(y / HN.CS)))];

// 從格子 e0 出發的距離場(blk(j) = 這格走不過去)
HN.bfs = (e0, blk) => {
  const d = new Int16Array(HN.cols * HN.rows).fill(9999), q = (Array.isArray(e0[0]) ? e0 : [e0]).map(e => e[1] * HN.cols + e[0]); q.forEach(j => { d[j] = 0; });      // e0 可以是好幾格(好幾隻花園鰻)
  for (let i = 0; i < q.length; i++) { const k = q[i], r = Math.floor(k / HN.cols), c = k % HN.cols;
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const cc = c + dc, rr = r + dr; if (cc < 0 || rr < 0 || cc >= HN.cols || rr >= HN.rows) continue; const j = rr * HN.cols + cc; if (d[j] !== 9999 || blk(j)) continue; d[j] = d[k] + 1; q.push(j); } }
  return d;
};
/* ---------- 距離場:蜂照著它找路。地形只算一次(d2);線、石頭、物件會動,每 0.1 秒重算(d1、誘捕瓶 db) ---------- */
HN.field = W => {
  const L = W.L, C = HN.CS, n = HN.cols * HN.rows, ec = HN.eels(L).map(e => hnCell(e.x, e.y - 30)), clr = a => ec.forEach(([c0, r0]) => { for (let r = r0 - 2; r <= r0 + 2; r++) for (let c = c0 - 2; c <= c0 + 2; c++) if (r >= 0 && c >= 0 && r < HN.rows && c < HN.cols) a[r * HN.cols + c] = 0; });
  const bfsFrom = HN.bfs;
  if (!W.F0) {
    const sol = new Uint8Array(n);
    for (let r = 0; r < HN.rows; r++) for (let c = 0; c < HN.cols; c++) if (HN.terDist(L, c * C + C / 2, r * C + C / 2) < C / 2 + 8) sol[r * HN.cols + c] = 1;
    clr(sol); W.F0 = { sol, d2: bfsFrom(ec, j => sol[j]) };
  }
  const sol = W.F0.sol, obj = new Uint8Array(n), wal = new Uint8Array(n);
  const markR = (x0, y0, x1, y1, f) => { const a = hnCell(x0, y0), b = hnCell(x1, y1); for (let r = a[1]; r <= b[1]; r++) for (let c = a[0]; c <= b[0]; c++) if (f(c * C + C / 2, r * C + C / 2)) obj[r * HN.cols + c] = 1; };
  W.rocks.forEach(r => { if (!r.dead) markR(r.x - r.r - 8, r.y - r.r - 8, r.x + r.r + 8, r.y + r.r + 8, (x, y) => Math.hypot(x - r.x, y - r.y) < r.r + 8); });
  W.objs.forEach(o => { const R0 = Math.hypot(o.w, o.h) / 2 + 8, c = Math.cos(-o.a), s = Math.sin(-o.a); markR(o.x - R0, o.y - R0, o.x + R0, o.y + R0, (x, y) => { const dx = x - o.x, dy = y - o.y, lx = c * dx - s * dy, ly = s * dx + c * dy; return Math.abs(lx) < o.w / 2 + 8 && Math.abs(ly) < o.h / 2 + 8; }); });
  HN.segs(W).forEach(g => { const x0 = Math.min(g.ax, g.bx) - HN.WALL_R - C, x1 = Math.max(g.ax, g.bx) + HN.WALL_R + C, y0 = Math.min(g.ay, g.by) - HN.WALL_R - C, y1 = Math.max(g.ay, g.by) + HN.WALL_R + C, c0 = hnCell(x0, y0), c1 = hnCell(x1, y1);
    for (let r = c0[1]; r <= c1[1]; r++) for (let c = c0[0]; c <= c1[0]; c++) if (HN.segPt(c * C + C / 2, r * C + C / 2, g.ax, g.ay, g.bx, g.by)[0] < HN.WALL_R) wal[r * HN.cols + c] = 1; });
  clr(obj); clr(wal);
  const blk = j => sol[j] || obj[j] || wal[j];
  W.F = { sol, obj, wal, d1: bfsFrom(ec, blk), d2: W.F0.d2 }; W.F.db = W.baits.map(b => bfsFrom(hnCell(b.x, b.y), blk)); W.dirty = false; W.fT = W.tick;
};
const hnBlockedAt = (W, x, y) => { const [c, r] = hnCell(x, y), j = r * HN.cols + c; return W.F.sol[j] || W.F.obj[j] || W.F.wal[j]; };
HN.los = (W, x0, y0, x1, y1) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 8); for (let i = 1; i < n; i++) if (hnBlockedAt(W, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n)) return false; return true; };
const hnNext = (d, x, y) => { // 往距離場最低的鄰格走(8 方向,不切角)
  const [c, r] = hnCell(x, y); let best = d[r * HN.cols + c], bc = c, br = r;
  for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { if (!dc && !dr) continue; const cc = c + dc, rr = r + dr; if (cc < 0 || rr < 0 || cc >= HN.cols || rr >= HN.rows) continue;
    if (dc && dr && (d[r * HN.cols + cc] >= 9999 || d[rr * HN.cols + c] >= 9999)) continue; const v = d[rr * HN.cols + cc] + (dc && dr ? .4 : 0); if (v < best) { best = v; bc = cc; br = rr; } }
  return [bc * HN.CS + HN.CS / 2, br * HN.CS + HN.CS / 2, best];
};

/* ---------- 一步 ---------- */
HN.alarm = (W, h) => {
  if (h.cool > 0) return false;
  h.cool = 3; h.hit++;
  // 先放完原定蜂群。關卡的創意解依賴這個順序，增援不能插隊。
  const wave = h.q[h.q.length - 1] || W.t;
  for (let k = 0; k < 3; k++) h.q.push(Math.max(wave, W.t + 100 + k * 300));
  W.alarms++; return true;
};
const hnSpeed = b => { const v = b.getLinearVelocity(); return Math.hypot(v.x, v.y) * HN.PX; };
const hnCen = st => { const c = st.b.getWorldCenter(); return [c.x * HN.PX, c.y * HN.PX]; };
const hnSide = (z, x, y) => { const d = [z.x - x, x - z.x - z.w, z.y - y, y - z.y - z.h]; return 'LRTB'[d.indexOf(Math.max(...d))]; };      // 點在風區的哪一邊外面
HN.step = W => {
  const L = W.L, dt = HN.DT, P = HN.PX; if (W.lost || W.won) return;
  W.t += dt * 1000; W.tick++;
  if (W.dirty || W.tick - W.fT >= 6) HN.field(W);
  const F = W.F, ER = HN.eelRects(L);
  // 蜂窩放蜂(依時間一隻一隻放;蜂窩被打擾會多飛出一批)
  W.hives.forEach((h, hi) => {
    while (h.q.length && h.q[0] <= W.t) {
      h.q.shift(); const w = { hi, ph: W.R() * 6.28, alive: true, age: 0, lc: 0, los: false, mode: 'free', sd: W.wasps.length % 2 ? 1 : -1, stk: 0, sl: 0, n: 0, hold: 0, x: h.x + (W.R() - .5) * 20, y: h.y + (W.R() - .5) * 18 };
      w.b = W.pw.createBody({ type: 'dynamic', position: hnV(w.x, w.y), gravityScale: 0, fixedRotation: true, linearDamping: .3 });
      w.b.createFixture(Object.assign({ shape: new planck.Circle(HN.WR / P) }, hnFx('WASP', { t: 'wasp', w }, { density: .5, friction: .1, restitution: .2 })));
      W.wasps.push(w);
    }
    if (h.cool > 0) h.cool -= dt;
  });
  // 煙霧機放出一團一團的煙,順風飄;碰到線會順著線滑(畫斜線就能把煙導到想要的地方);碰到地形就慢下來;煙飄進蜂窩會惹蜂窩生氣
  W.smokers.forEach(m => { if (W.t >= m.next) { m.next = W.t + (m.gap || 380); const a = Math.atan2(m.dy, m.dx) + (W.R() - .5) * .5, sp = (m.sp || 95) * (.8 + W.R() * .4); W.smoke.push({ x: m.x + Math.cos(a) * 30, y: m.y + Math.sin(a) * 30, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, age: 0, life: m.life || 4, r: 22 }); } });
  const segs = HN.segs(W);
  W.smoke.forEach(c => {
    c.age += dt; c.r = Math.min(46, 22 + c.age * 9); c.vy -= HN.SB * dt; c.vx *= 1 - .25 * dt;
    (L.winds || []).forEach(z => { if (c.x > z.x && c.x < z.x + z.w && c.y > z.y && c.y < z.y + z.h) { c.vx += z.vx * dt * .8; c.vy += z.vy * dt * .8; } });
    let px = c.x + c.vx * dt, py = c.y + c.vy * dt; const bad = (x, y) => x < 5 || x > HN.W - 5 || y < 5 || y > HN.H - 5 || HN.terDist(L, x, y) < 8;
    for (const g of segs) { const q = HN.segPt(px, py, g.ax, g.ay, g.bx, g.by); if (q[0] < 14) { const d = q[0] || 1, ux = (px - q[1]) / d, uy = (py - q[2]) / d, vn = c.vx * ux + c.vy * uy; if (vn < 0) { c.vx -= vn * ux; c.vy -= vn * uy; } px = q[1] + ux * 14; py = q[2] + uy * 14; } }
    if (bad(px, py)) { if (!bad(px, c.y)) py = c.y; else if (!bad(c.x, py)) px = c.x; else { px = c.x; py = c.y; } c.vx *= .3; c.vy *= .3; }
    c.x = px; c.y = py;
    W.hives.forEach(h => { if (Math.hypot(h.x - c.x, h.y - c.y) < 42) { W.smokeHive = 1; HN.alarm(W, h); } });
  });
  W.smoke = W.smoke.filter(c => c.age < c.life);
  // 風也會吹線:畫在風裡的線會被吹走(有風的窗口,蜂本來就飛不過去,不用擋)
  if (L.winds) segs.forEach(g => { const mx = (g.ax + g.bx) / 2, my = (g.ay + g.by) / 2, l = Math.hypot(g.bx - g.ax, g.by - g.ay) / P;
    L.winds.forEach(z => { if (mx > z.x && mx < z.x + z.w && my > z.y && my < z.y + z.h) { g.st.b.applyForce({ x: z.vx / P * l * HN.WF, y: z.vy / P * l * HN.WF }, { x: mx / P, y: my / P }, true); g.st.wind = 1; } }); });
  HN.EX.pre(W);
  // 虎頭蜂:算出想飛的速度,用力氣去追(被擋住時,這股力氣就推在擋住牠的東西上)
  W.wasps.forEach(w => {
    if (!w.alive) return; w.age += dt;
    if (W.stun) { w.b.setLinearVelocity({ x: 0, y: 0 }); return; }      // 雷魔法:蜂暈暈的停下來
    let dx, dy, sp = HN.SP; w.mode = 'free'; const [ecx, ecy] = HN.eelT(W, w.x, w.y);
    const xa = HN.EX.wasp(W, w); if (xa === true) return;      // 進階篇:被抓住、濕答答……這一步不飛
    const sm = W.smoke.find(c => Math.hypot(w.x - c.x, w.y - c.y) < c.r + 6);      // 蜂怕煙:碰到煙就嚇得逃開一陣子
    if (sm) { const d = Math.hypot(w.x - sm.x, w.y - sm.y) || 1; if (!w.fr) { w.fr = 1; W.feared++; } w.fear = HN.FEAR; w.fx = (w.x - sm.x) / d; w.fy = (w.y - sm.y) / d; }
    if (w.fear > 0) { w.fear -= dt; dx = w.fx; dy = w.fy; sp = HN.SP * 1.3; }
    else if (xa) { dx = xa[0]; dy = xa[1]; }      // 進階篇的誘餌(氣球、蜂箱、豬籠草、熟果)
    else {
      // 糖水誘捕瓶:比小鰻更近(走得到)的瓶子,蜂就飛過去,掉進瓶子裡
      let bt = null; if (W.baits.length) { const [c0, r0] = hnCell(w.x, w.y), j0 = r0 * HN.cols + c0, dE = F.d1[j0];
        W.baits.forEach((b, k) => { if (b.n >= b.cap) return; const d = F.db[k][j0]; if (d < 9999 && d < dE && (!bt || d < bt.d)) bt = { k, d, b }; }); }
      if (bt) {
        if (Math.hypot(w.x - bt.b.x, w.y - bt.b.y) < 24) { w.alive = false; w.trap = 1; bt.b.n++; W.trapped++; W.puffs.push([w.x, w.y, W.t]); return; }
        let tx, ty; if (HN.los(W, w.x, w.y, bt.b.x, bt.b.y)) { tx = bt.b.x; ty = bt.b.y; } else { const n2 = hnNext(F.db[bt.k], w.x, w.y); tx = n2[0]; ty = n2[1]; }
        dx = tx - w.x; dy = ty - w.y;
      } else {
        const own = hnBlockedAt(W, w.x, w.y);
        if (w.lc > 0) w.lc--; else { w.lc = 3; w.los = !own && HN.los(W, w.x, w.y, ecx, ecy); }      // 視線每 4 步看一次就夠了
        if (w.los && !own) { dx = ecx - w.x; dy = ecy - w.y; }
        else { let nx = hnNext(F.d1, w.x, w.y);
          if (nx[2] >= 9999) { nx = hnNext(F.d2, w.x, w.y); w.mode = 'frus'; }      // 找不到路:照地形直直衝,被線擋住就推、就啃
          dx = nx[0] - w.x; dy = nx[1] - w.y; if (Math.hypot(dx, dy) < 2) { dx = ecx - w.x; dy = ecy - w.y; } }
        // 分散包夾:離小鰻還遠時,一隻偏上(左)、一隻偏下(右)飛,從不同方向圍過來;偏的那一邊是牆就不偏
        if (Math.hypot(w.x - ecx, w.y - ecy) > 160) { const m0 = Math.hypot(dx, dy) || 1, px = -dy / m0 * w.sd, py = dx / m0 * w.sd;
          if (!hnBlockedAt(W, w.x + px * 24, w.y + py * 24)) { dx = dx / m0 + px * HN.SPR; dy = dy / m0 + py * HN.SPR; } }
      }
      const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
      // 受阻繞路:幾乎不動超過 STK 秒,就貼著擋住牠的東西往旁邊滑(還是輕輕頂著,滑到缺口就鑽過去)。
      // 第 1 次往 sd 那邊滑 SLT 秒,第 2 次換另一邊滑 2×SLT 秒(滑回來再過頭),兩邊都不通就留在原地啃 CHW 秒,再重來
      if (w.hold > 0) w.hold -= dt;
      else { w.stk = hnSpeed(w.b) < HN.SP * .25 ? w.stk + dt : Math.max(0, w.stk - dt * .5);
        if (w.stk > HN.STK) { w.stk = 0; w.n++; const k = w.n % 3, s = k === 1 ? w.sd : -w.sd; w.sl = HN.SLT * k; w.tx = -dy * s; w.ty = dx * s; if (!k) w.hold = HN.CHW; } }      // 滑的方向在開始時定好,滑的途中不會轉回去
      if (w.sl > 0) { w.sl -= dt; dx = w.tx + dx * .35; dy = w.ty + dy * .35; }
    }
    const wig = Math.sin(W.t / 190 + w.ph) * 22;
    let vx = dx * sp - dy * wig, vy = dy * sp + dx * wig;
    (L.winds || []).forEach(z => { if (w.x > z.x && w.x < z.x + z.w && w.y > z.y && w.y < z.y + z.h) { vx += z.vx; vy += z.vy; } });
    const b = w.b, m = b.getMass(), v = b.getLinearVelocity();
    let fx = m * (vx / P - v.x) * HN.PK, fy = m * (vy / P - v.y) * HN.PK; const f = Math.hypot(fx, fy); if (f > HN.PUSH) { fx *= HN.PUSH / f; fy *= HN.PUSH / f; }
    b.applyForceToCenter({ x: fx, y: fy }, true);
  });
  // 記下撞擊前的速度(撞到以後速度就變小了)
  W.rocks.forEach(r => { r.sp = r.dead ? 0 : hnSpeed(r.b); });
  W.strokes.forEach(st => { st.sp = hnSpeed(st.b); });
  W.objs.forEach(o => { o.sp = hnSpeed(o.b); });
  W.pw.step(dt, 8, 3);
  // 同步位置
  W.wasps.forEach(w => { if (!w.alive) return; const p = w.b.getPosition(); w.x = p.x * P; w.y = p.y * P; });
  W.rocks.forEach(r => { if (r.dead) return; const p = r.b.getPosition(); r.x = p.x * P; r.y = p.y * P; r.a = r.b.getAngle(); });
  W.objs.forEach(o => { const p = o.b.getPosition(), nx = p.x * P; o.moved += Math.abs(nx - o.x); o.x = nx; o.y = p.y * P; o.a = o.b.getAngle(); });
  W.strokes.forEach(st => { const s = hnSpeed(st.b) * dt; if (W.t < 1500) st.m0 = (st.m0 || 0) + s; else st.m1 = (st.m1 || 0) + s; });
  if (L.winds) W.wasps.forEach(w => { if (!w.alive) return; if (!w.wz) { w.wz = {}; w.ox = w.x; w.oy = w.y; }      // 蜂從風區的某一邊進去、又從同一邊出來 = 被風吹回去(每隻蜂只算一次)
    L.winds.forEach((z, k) => { const inZ = w.x > z.x && w.x < z.x + z.w && w.y > z.y && w.y < z.y + z.h;
      if (inZ && !w.wz[k]) w.wz[k] = hnSide(z, w.ox, w.oy); else if (!inZ && w.wz[k]) { if (hnSide(z, w.x, w.y) === w.wz[k] && !w.wb) { w.wb = 1; W.windBack++; } w.wz[k] = 0; } });
    w.ox = w.x; w.oy = w.y; });
  if (!W.s0 && W.t >= 1500) { W.s0 = 1; W.objs.forEach(o => { o.s0 = [o.x, o.y]; }); W.strokes.forEach(st => { st.c0 = hnCen(st); }); }      // 落定的位置:之後被推、被吹都從這裡量
  if (!W.tPush && W.strokes.some(st => st.m1 > 40)) W.tPush = W.t;
  W._s = null;
  // 碰撞:蜂啃線、蜂叮到小鰻、石頭砸到小鰻、東西撞到蜂窩
  W.strokes.forEach(st => st.sg.forEach(g => { g.n = 0; }));
  const cut = new Set();
  for (let c = W.pw.getContactList(); c; c = c.getNext()) {
    if (!c.isTouching()) continue;
    let A = c.getFixtureA().getUserData(), B = c.getFixtureB().getUserData(); if (!A || !B) continue;
    if (A.t > B.t) { const t = A; A = B; B = t; }      // 依名稱排序:eel < hive < obj < rock < seg < ter < wasp
    if (A.t === 'eel' && B.t === 'wasp') { if (B.w.alive) W.lost = 'sting'; }
    else if (A.t === 'eel' && B.t === 'seg') { if (B.st.sg[B.i] && B.st.sg[B.i].alive) W.lost = 'touch'; }      // 線碰到小鰻就輸(被蜂推過去、掉下去壓到都算)
    else if (A.t === 'eel' && B.t === 'obj' && B.o.k === 'branch' && B.o.sp >= 70) W.lost = W.lost || 'branch';
    else if (A.t === 'eel' && B.t === 'rock') { if (B.r.sp > 45) W.lost = 'rock'; }
    else if (A.t === 'hive' && (B.t === 'rock' && B.r.sp > 60 || B.t === 'seg' && B.st.sp > 90 || B.t === 'obj' && B.o.sp > 60)) { if (B.t === 'rock') W.rockHit = 1; HN.alarm(W, A.h); }
    else if (A.t === 'seg' && B.t === 'wasp') {
      const w = B.w, g = A.st.sg[A.i]; if (!w.alive || w.mode !== 'frus' || !g || !g.alive || g.n >= 3 || w.chew === W.tick) continue;
      w.chew = W.tick; g.n++; g.hp -= dt;
      if (L.phero) { W.bumps += dt; if (W.bumps > (L.pa || 8)) { W.bumps = 0; const h0 = W.hives.find(h => h.cool <= 0); if (h0) HN.alarm(W, h0); } }
      if (g.hp <= 0) {      // 破洞:附近的線段一起消失
        const st = A.st, mid = i => [(st.lp[i][0] + st.lp[i + 1][0]) / 2, (st.lp[i][1] + st.lp[i + 1][1]) / 2], m0 = mid(A.i);
        st.sg.forEach((q, i) => { const mi = mid(i); if (Math.hypot(mi[0] - m0[0], mi[1] - m0[1]) <= HN.HOLE_R) q.alive = false; });
        W.holes++; W.tHole = W.tHole || W.t; cut.add(st); SNDHN && SNDHN('hole');
      }
    }
  }
  cut.forEach(st => hnSplit(W, st));
  // 叮到小鰻:真的碰到才算(中間隔著線就不算);靠近小鰻 150 像素以內記下來
  if (!W.near && W.wasps.some(w => w.alive && HN.eels(L).some(e => Math.hypot(w.x - e.x, w.y - e.y + 32) < 150))) W.near = 1;
  W.wasps.forEach(w => { if (w.alive && w.inPit == null && ER.some(E => HN.circleRect(w.x, w.y, E)[0] <= HN.WR + 1)) W.lost = W.lost || 'sting'; });
  // 滾得快的石頭、掉得快的線會壓扁蜂
  W.wasps.forEach(w => {
    if (!w.alive || w.inPit != null) return;
    const rk = W.rocks.find(r => !r.dead && r.sp > 70 && Math.hypot(w.x - r.x, w.y - r.y) < r.r + 22);      // 和最初的引擎一樣:石頭周圍 22 像素內的蜂都算壓到
    if (rk) { w.alive = false; w.kb = rk; W.kills++; W.puffs.push([w.x, w.y, W.t]); return; }
    for (const g of HN.segs(W)) if (g.st.sp > 170 && HN.segPt(w.x, w.y, g.ax, g.ay, g.bx, g.by)[0] < HN.LW + HN.WR + 3) { w.alive = false; w.kb = g.st; W.squash++; W.puffs.push([w.x, w.y, W.t]); return; }
  });
  HN.EX.post(W);
  W.wasps.forEach(w => { if (!w.alive && w.b) { W.pw.destroyBody(w.b); w.b = null; } });
  if (W.puffs.length > 40) W.puffs = W.puffs.slice(-40);
  // 過關條件:撐到時間到(預設)/ 壓扁 need 隻(squash)/ 全部抓進誘捕瓶(trap)。蜂都出來了也都沒了,就提早算結果
  if (!W.lost) {
    const over = W.wasps.length > 0 && W.hives.every(h => !h.q.length) && !W.wasps.some(w => w.alive), tEnd = W.tick >= Math.round(L.T / HN.DT);
    if (L.goal === 'squash') { if (W.kills >= L.need) W.won = true; else if (tEnd || over) W.lost = 'miss'; }
    else if (L.goal === 'trap') { if (over && W.trapped >= W.wasps.length) W.won = true; else if (tEnd || over) W.lost = 'miss'; }
    else if (tEnd) W.won = true;
  }
};
// 輸的原因(給孩子看的提示用):touch 線碰到小鰻 / rock 石頭砸到 / miss 目標沒達成 / wind 線被風吹走 / push 線被推開 / hole 線被咬破 / fall 線掉下去 / gap 從縫鑽進來
HN.cause = W => {
  if (W.lost !== 'sting') return W.lost; const S = W.strokes;
  if (S.some(s => s.wind && (s.m0 || 0) + (s.m1 || 0) > 60)) return 'wind';
  if (W.tPush && (!W.tHole || W.tPush <= W.tHole)) return 'push';
  if (W.tHole) return 'hole';
  return S.some(s => (s.m0 || 0) > 90) ? 'fall' : 'gap';
};
HN.EX = { world() {}, pre() {}, wasp() {}, post() {} };      // hornet_ex.js 會換掉
let SNDHN = null; HN.onSound = f => { SNDHN = f; };

/* ---------- 一口氣模擬(自動驗證用)---------- */
HN.stats = (W, cl) => ({ win: !!W.won, why: W.lost && HN.cause(W), near: !!W.near, t: W.t, kills: W.kills, squash: W.squash, trapped: W.trapped, total: W.wasps.length, alarms: W.alarms, holes: W.holes, ink: cl.ink, strokes: cl.lines.length, alive: W.wasps.filter(w => w.alive).length,
  feared: W.feared, windBack: W.windBack, rockHit: W.rockHit, smokeHive: W.smokeHive, baitN: W.baits.map(b => b.n),
  objMove: Math.max(0, ...W.objs.map(o => o.s0 ? Math.hypot(o.x - o.s0[0], o.y - o.s0[1]) : 0)),      // 竹籃、紙箱落定後被推多遠(最遠的那個)
  blown: W.strokes.filter(st => { if (!st.wind) return false; const c = hnCen(st); return c[0] < 0 || c[0] > HN.W || c[1] > HN.H || !!(st.c0 && Math.hypot(c[0] - st.c0[0], c[1] - st.c0[1]) > 40); }).length });      // 被風吹走的線:落定後質心移動超過 40 像素,或被吹出畫面
HN.sim = (L, lines, opt = {}) => {
  const cl = opt.raw ? { lines, ink: lines.reduce((a, p) => a + hnLen(p), 0) } : HN.clean(L, lines), W = HN.world(L, cl.lines), max = (opt.max || L.T + 4) * 60;
  for (let i = 0; i < max && !W.won && !W.lost; i++) HN.step(W);
  return Object.assign(HN.stats(W, cl), { W, lines: cl.lines });
};
