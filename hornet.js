'use strict';
/* ===== 虎頭蜂來了!核心(沒有畫面,node 也能跑,用來自動驗證每一關)=====
   畫的線是「完全固定的牆」:不掉、不倒、不轉、不滑。只有石頭會滾,只有可推物件會在地上水平滑動。
   虎頭蜂照距離場找路(牆擋住就找不到路),找不到路時會往「假裝牆不存在」的最短路走,撞到牆就啃;同一處被啃夠久就破洞。
   固定時間步長 1/60 秒、固定亂數種子,同樣的線一定得到同樣的結果。 */
const HN = { W: 1024, H: 540, G: 450, CS: 16, DT: 1 / 60, SP: 118, WALL_R: 11, HOLE_R: 22, SPACING: 6, LW: 5, FE: 95, FH: 64 };
HN.cols = Math.ceil(HN.W / HN.CS); HN.rows = Math.ceil(HN.H / HN.CS);
HN.rnd = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hnLen = pl => { let s = 0; for (let i = 1; i < pl.length; i++) s += Math.hypot(pl[i][0] - pl[i - 1][0], pl[i][1] - pl[i - 1][1]); return s; };
HN.circleRect = (cx, cy, s) => { const nx = Math.max(s[0], Math.min(cx, s[0] + s[2])), ny = Math.max(s[1], Math.min(cy, s[1] + s[3])); return [Math.hypot(cx - nx, cy - ny), nx, ny]; };
HN.segPt = (px, py, ax, ay, bx, by) => { const ux = bx - ax, uy = by - ay, l2 = ux * ux + uy * uy || 1, t = Math.max(0, Math.min(1, ((px - ax) * ux + (py - ay) * uy) / l2)), qx = ax + t * ux, qy = ay + t * uy; return [Math.hypot(px - qx, py - qy), qx, qy]; };

/* ---------- 禁畫區:小鰻與蜂窩周圍,還有關卡指定的地方 ---------- */
HN.zones = L => [[L.ex, L.ey - 32, HN.FE], ...(L.hives || []).map(h => [h.x, h.y, HN.FH]), ...(L.rocks || []).map(r => [r.x, r.y, r.r + 10]), ...(L.forbid || [])];
HN.inZone = (L, x, y) => HN.zones(L).some(z => Math.hypot(x - z[0], y - z[1]) < z[2]);
// 把一組線整理成遊戲裡真正會畫出來的樣子:每 SPACING 像素一個點、跳過禁畫區、墨水用完就停。回傳 { lines, ink }
HN.clean = (L, lines, budget = L.ink) => {
  let used = 0; const out = [];
  for (const pl of lines) {
    let cur = null, prev = null;
    for (let i = 0; i < pl.length; i++) {
      const a = i ? pl[i - 1] : pl[0], b = pl[i], n = i ? Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / HN.SPACING)) : 1;
      for (let k = i ? 1 : 0; k <= n; k++) {
        const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n];
        if (HN.inZone(L, p[0], p[1])) { if (cur && cur.length) out.push(cur); cur = null; prev = null; continue; }
        const d = prev ? Math.hypot(p[0] - prev[0], p[1] - prev[1]) : 0;
        if (used + d > budget + 1e-6) { if (cur && cur.length) out.push(cur); return { lines: out.filter(l => l.length), ink: used }; }
        used += d; if (!cur) cur = []; cur.push(p); prev = p;
      }
    }
    if (cur && cur.length) out.push(cur);
  }
  return { lines: out.filter(l => l.length), ink: used };
};

/* ---------- 世界 ---------- */
HN.world = (L, lines) => {
  const R = HN.rnd((L.seed || 1) * 7919 + 17), W = {
    L, R, t: 0, tick: 0, walls: [], wasps: [], rocks: (L.rocks || []).map(r => ({ x: r.x, y: r.y, r: r.r, vx: r.vx || 0, vy: 0, a: 0, go: !r.tr, tr: r.tr || 0, rest: 0, still: 0, dead: 0 })),
    objs: (L.objs || []).map(o => Object.assign({ f: 0, need: o.need || (o.k === 'basket' ? 1 : o.k === 'box' ? 3 : 5), moved: 0 }, o)),
    baits: (L.baits || []).map(b => Object.assign({ n: 0, cap: 6 }, b)), smokers: (L.smokers || []).map(m => Object.assign({ next: 0 }, m)), smoke: [], trapped: 0, bumps: 0, hives: (L.hives || []).map(h => Object.assign({ cool: 0, hit: 0, q: Array.from({ length: h.n }, (_, k) => ((h.t0 || 0) + k * (h.gap || .6)) * 1000) }, h)), kills: 0, alarms: 0, holes: 0, lost: null, won: false, puffs: [], dirty: true, strokes: lines.length, ink: 0
  };
  lines.forEach((pl, s) => { pl.forEach((p, i) => W.walls.push({ x: p[0], y: p[1], hp: L.hp || 6, s, i, alive: true, g: 0 })); if (pl.length > 1) W.ink += hnLen(pl); });
  W.strokeIdx = lines.map((pl, s) => W.walls.filter(w => w.s === s));
  return W;
};
const hnCell = (x, y) => [Math.max(0, Math.min(HN.cols - 1, Math.floor(x / HN.CS))), Math.max(0, Math.min(HN.rows - 1, Math.floor(y / HN.CS)))];
// 活著的牆段(相鄰兩點都活著才算有牆)
HN.segs = W => { if (W._s) return W._s; const out = []; W.strokeIdx.forEach(st => { for (let i = 0; i < st.length; i++) { if (!st[i].alive) continue; if (i + 1 < st.length && st[i + 1].alive) out.push([st[i], st[i + 1]]); else if (!(i > 0 && st[i - 1].alive)) out.push([st[i], st[i]]); } }); W._s = out; return out; };
HN.field = W => {
  const L = W.L, C = HN.CS, n = HN.cols * HN.rows, sol = new Uint8Array(n), obj = new Uint8Array(n), wal = new Uint8Array(n);
  const mark = (arr, x0, y0, x1, y1) => { const a = hnCell(x0, y0), b = hnCell(x1, y1); for (let r = a[1]; r <= b[1]; r++) for (let c = a[0]; c <= b[0]; c++) arr[r * HN.cols + c] = 1; };
  const infl = 8;
  L.solids.forEach(s => mark(sol, s[0] - infl, s[1] - infl, s[0] + s[2] + infl, s[1] + s[3] + infl));
  W.rocks.forEach(r => { if (r.rest) mark(sol, r.x - r.r - infl, r.y - r.r - infl, r.x + r.r + infl, r.y + r.r + infl); });
  W.objs.forEach(o => mark(obj, o.x - infl, o.y - infl, o.x + o.w + infl, o.y + o.h + infl));
  const segs = HN.segs(W);
  segs.forEach(([a, b]) => { const x0 = Math.min(a.x, b.x) - HN.WALL_R - C, x1 = Math.max(a.x, b.x) + HN.WALL_R + C, y0 = Math.min(a.y, b.y) - HN.WALL_R - C, y1 = Math.max(a.y, b.y) + HN.WALL_R + C, c0 = hnCell(x0, y0), c1 = hnCell(x1, y1);
    for (let r = c0[1]; r <= c1[1]; r++) for (let c = c0[0]; c <= c1[0]; c++) if (HN.segPt(c * C + C / 2, r * C + C / 2, a.x, a.y, b.x, b.y)[0] < HN.WALL_R) wal[r * HN.cols + c] = 1; });
  const ec = hnCell(L.ex, L.ey - 30);
  for (let r = ec[1] - 2; r <= ec[1] + 2; r++) for (let c = ec[0] - 2; c <= ec[0] + 2; c++) if (r >= 0 && c >= 0 && r < HN.rows && c < HN.cols) { sol[r * HN.cols + c] = 0; obj[r * HN.cols + c] = 0; wal[r * HN.cols + c] = 0; }
  const bfsFrom = (e0, blk) => {
    const d = new Int16Array(n).fill(9999), q = [e0[1] * HN.cols + e0[0]]; d[q[0]] = 0;
    for (let i = 0; i < q.length; i++) { const k = q[i], r = Math.floor(k / HN.cols), c = k % HN.cols;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dc, dr]) => { const cc = c + dc, rr = r + dr; if (cc < 0 || rr < 0 || cc >= HN.cols || rr >= HN.rows) return; const j = rr * HN.cols + cc; if (d[j] !== 9999 || blk(j)) return; d[j] = d[k] + 1; q.push(j); }); }
    return d;
  }, bfs = blk => bfsFrom(ec, blk);
  W.F = { sol, obj, wal, d1: bfs(j => sol[j] || obj[j] || wal[j]), d2: bfs(j => sol[j]) }; W.F.db = W.baits.map(b => bfsFrom(hnCell(b.x, b.y), j => sol[j] || obj[j] || wal[j])); W.dirty = false;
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
HN.alarm = (W, h) => { if (h.cool > 0) return false; h.cool = 3; h.hit++; for (let k = 0; k < 3; k++) h.q.push(W.t + 100 + k * 300); W.alarms++; return true; };
HN.eelRect = L => [L.ex - 18, L.ey - 64, 36, 64];
HN.step = W => {
  const L = W.L, dt = HN.DT; if (W.lost || W.won) return;
  W.t += dt * 1000; W.tick++;
  if (W.dirty) HN.field(W);
  W.walls.forEach(w => w.g = 0);
  // 蜂窩放蜂(依時間一隻一隻放;蜂窩被打擾會多飛出一批)
  W.hives.forEach((h, hi) => {
    while (h.q.length && h.q[0] <= W.t) { h.q.shift(); W.wasps.push({ x: h.x + (W.R() - .5) * 20, y: h.y + (W.R() - .5) * 18, ph: W.R() * 6.28, hi, alive: true, age: 0 }); }
    if (h.cool > 0) h.cool -= dt;
  });
  // 煙霧機放出一團一團的煙,順風飄,碰到地形或牆就停住;煙飄進蜂窩會惹蜂窩生氣
  W.smokers.forEach(m => { if (W.t >= m.next) { m.next = W.t + (m.gap || 380); const a = Math.atan2(m.dy, m.dx) + (W.R() - .5) * .5, sp = (m.sp || 95) * (.8 + W.R() * .4); W.smoke.push({ x: m.x, y: m.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, age: 0, life: m.life || 4, r: 22 }); } });
  W.smoke.forEach(c => {
    c.age += dt; c.r = Math.min(46, 22 + c.age * 9); c.vy -= 10 * dt;
    (L.winds || []).forEach(z => { if (c.x > z.x && c.x < z.x + z.w && c.y > z.y && c.y < z.y + z.h) { c.vx += z.vx * dt * .8; c.vy += z.vy * dt * .8; } });
    // 煙碰到牆會順著牆滑(畫斜線就能把煙導到想要的地方);碰到地形就慢下來
    const nx = c.x + c.vx * dt, ny = c.y + c.vy * dt, bad = (x, y) => x < 5 || x > HN.W - 5 || y < 5 || y > HN.H - 5 || L.solids.some(s => HN.circleRect(x, y, s)[0] < 8);
    let px = nx, py = ny;
    for (const [a, b] of HN.segs(W)) { const q = HN.segPt(px, py, a.x, a.y, b.x, b.y); if (q[0] < 14) { const d = q[0] || 1, ux = (px - q[1]) / d, uy = (py - q[2]) / d, vn = c.vx * ux + c.vy * uy; if (vn < 0) { c.vx -= vn * ux; c.vy -= vn * uy; } px = q[1] + ux * 14; py = q[2] + uy * 14; } }
    if (bad(px, py)) { if (!bad(px, c.y)) py = c.y; else if (!bad(c.x, py)) px = c.x; else { px = c.x; py = c.y; } c.vx *= .3; c.vy *= .3; }
    c.x = px; c.y = py;
    W.hives.forEach(h => { if (Math.hypot(h.x - c.x, h.y - c.y) < 42) HN.alarm(W, h); });
  });
  W.smoke = W.smoke.filter(c => c.age < c.life);
  const E = HN.eelRect(L), ecx = L.ex, ecy = L.ey - 30, F = W.F;
  // 虎頭蜂
  W.wasps.forEach(w => {
    if (!w.alive) return; w.age += dt; if (W.stun) return;      // 雷魔法:蜂暈暈的停下來
    let dx, dy, sp = HN.SP, mode = 'free';
    const sm = W.smoke.find(c => Math.hypot(w.x - c.x, w.y - c.y) < c.r + 6);      // 蜂怕煙:碰到煙就被趕回去
    if (sm) { const d = Math.hypot(w.x - sm.x, w.y - sm.y) || 1, fx = w.x + (w.x - sm.x) / d * HN.SP * 1.4 * dt, fy = w.y + (w.y - sm.y) / d * HN.SP * 1.4 * dt; if (!L.solids.some(s => fx > s[0] - 5 && fx < s[0] + s[2] + 5 && fy > s[1] - 5 && fy < s[1] + s[3] + 5) && !hnBlockedAt(W, fx, fy)) { w.x = fx; w.y = fy; } return; }
    // 糖水誘捕瓶:比小鰻更近(走得到)的瓶子,蜂就飛過去,掉進瓶子裡
    let bt = null; if (W.baits.length) { const [c0, r0] = hnCell(w.x, w.y), j0 = r0 * HN.cols + c0, dE = F.d1[j0];
      W.baits.forEach((b, k) => { if (b.n >= b.cap) return; const d = F.db[k][j0]; if (d < 9999 && d <= dE && (!bt || d < bt.d)) bt = { k, d, b }; }); }
    if (bt) {
      if (Math.hypot(w.x - bt.b.x, w.y - bt.b.y) < 24) { w.alive = false; bt.b.n++; W.trapped++; W.puffs.push([w.x, w.y, W.t]); return; }
      let tx, ty; if (HN.los(W, w.x, w.y, bt.b.x, bt.b.y)) { tx = bt.b.x; ty = bt.b.y; } else { const nx2 = hnNext(F.db[bt.k], w.x, w.y); tx = nx2[0]; ty = nx2[1]; }
      const dx2 = tx - w.x, dy2 = ty - w.y, m2 = Math.hypot(dx2, dy2) || 1, px = w.x + dx2 / m2 * HN.SP * dt, py = w.y + dy2 / m2 * HN.SP * dt;
      if (!L.solids.some(s => px > s[0] - 5 && px < s[0] + s[2] + 5 && py > s[1] - 5 && py < s[1] + s[3] + 5)) { w.x = px; w.y = py; } return;
    }
    const own = hnBlockedAt(W, w.x, w.y);
    if (w.lc > 0) w.lc--; else { w.lc = 3; w.los = !own && HN.los(W, w.x, w.y, ecx, ecy); }      // 視線每 4 步看一次就夠了
    if (w.los && !own) { dx = ecx - w.x; dy = ecy - w.y; }
    else { let nx = hnNext(F.d1, w.x, w.y);
      if (nx[2] >= 9999) { nx = hnNext(F.d2, w.x, w.y); mode = 'frus'; }
      dx = nx[0] - w.x; dy = nx[1] - w.y; if (Math.hypot(dx, dy) < 2) { dx = ecx - w.x; dy = ecy - w.y; } }
    const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
    let mx = dx * sp * dt + -dy * Math.sin(W.t / 190 + w.ph) * 22 * dt, my = dy * sp * dt + dx * Math.sin(W.t / 190 + w.ph) * 22 * dt;
    (L.winds || []).forEach(z => { if (w.x > z.x && w.x < z.x + z.w && w.y > z.y && w.y < z.y + z.h) { mx += z.vx * dt; my += z.vy * dt; } });
    const nx = w.x + mx, ny = w.y + my;
    // 撞牆:啃(同一個點最多 3 隻一起啃);撞可推物件:推
    const rc = mode === 'frus' ? HN.WALL_R - 4 : 3;      // 找得到路時,蜂貼著牆邊飛過去不會被卡住;找不到路才會撞牆啃牆
    let hit = null, bd = rc;
    for (const p of W.walls) { if (!p.alive) continue; const dd = Math.hypot(p.x - nx, p.y - ny); if (dd < bd) { bd = dd; hit = p; } }
    // 也要看兩點之間的牆段
    if (!hit) { for (const [a, b] of HN.segs(W)) { if (a === b) continue; const q = HN.segPt(nx, ny, a.x, a.y, b.x, b.y); if (q[0] < rc) { hit = Math.hypot(a.x - q[1], a.y - q[2]) < Math.hypot(b.x - q[1], b.y - q[2]) ? a : b; break; } } }
    if (hit) { if (mode === 'frus') { if (hit.g < 3) { hit.g++; hit.hp -= dt; if (L.phero) { W.bumps += dt; if (W.bumps > (L.pa || 8)) { W.bumps = 0; const h0 = W.hives.find(h => h.cool <= 0); if (h0) HN.alarm(W, h0); } } if (hit.hp <= 0) { W.strokeIdx[hit.s].forEach(q => { if (q.alive && Math.hypot(q.x - hit.x, q.y - hit.y) <= HN.HOLE_R) q.alive = false; }); W.holes++; W.dirty = true; W._s = null; SNDHN && SNDHN('hole'); } } w.gn = 1; return; } return; }
    let ob = null; for (const o of W.objs) if (nx > o.x - 7 && nx < o.x + o.w + 7 && ny > o.y - 7 && ny < o.y + o.h + 7) { ob = o; break; }
    if (ob) { if (mode === 'frus') ob.f += Math.sign(ob.x + ob.w / 2 - w.x) || 1; return; }
    if (L.solids.some(s => nx > s[0] - 5 && nx < s[0] + s[2] + 5 && ny > s[1] - 5 && ny < s[1] + s[3] + 5)) return;
    if (W.rocks.some(r => r.rest && Math.hypot(nx - r.x, ny - r.y) < r.r + 6)) return;
    w.x = nx; w.y = ny; w.gn = 0;
    if (nx > E[0] - 10 && nx < E[0] + E[2] + 10 && ny > E[1] - 10 && ny < E[1] + E[3] + 10) { W.lost = 'sting'; }
  });
  // 可推物件:一邊的蜂越多推得越快,只在地上水平滑動
  W.objs.forEach(o => {
    if (Math.abs(o.f) >= o.need) {
      const sg = Math.sign(o.f), v = (10 + 8 * (Math.abs(o.f) - o.need)) * dt, nx = o.x + sg * v;
      const bad = L.solids.some(s => nx < s[0] + s[2] && nx + o.w > s[0] && o.y < s[1] + s[3] && o.y + o.h > s[1] + 1 && !(s[1] >= o.y + o.h - 1)) || nx < 0 || nx + o.w > HN.W ||
        W.objs.some(q => q !== o && nx < q.x + q.w && nx + o.w > q.x && o.y < q.y + q.h && o.y + o.h > q.y) || W.walls.some(p => p.alive && p.x > nx - 4 && p.x < nx + o.w + 4 && p.y > o.y - 4 && p.y < o.y + o.h + 4);
      if (!bad) { o.x = nx; o.moved += Math.abs(v); W.dirty = true; }
    }
    o.f = 0;
  });
  // 石頭
  const subs = 3;
  W.rocks.forEach(r => {
    if (r.dead) return;
    if (!r.go) { if (W.wasps.some(w => w.alive && Math.hypot(w.x - r.x, w.y - r.y) < r.tr)) r.go = true; else return; }
    if (r.rest) return;
    for (let s = 0; s < subs; s++) {
      const h = dt / subs; r.vy += 1000 * h; r.x += r.vx * h; r.y += r.vy * h; r.a += r.vx / r.r * h;
      const push = (nx, ny, d, rr) => { const m = d || 1, ux = (r.x - nx) / m, uy = (r.y - ny) / m; r.x = nx + ux * rr; r.y = ny + uy * rr; const vn = r.vx * ux + r.vy * uy; if (vn < 0) { r.vx -= (1 + .22) * vn * ux; r.vy -= (1 + .22) * vn * uy; const tx = -uy, ty = ux, vt = r.vx * tx + r.vy * ty; r.vx -= vt * .002 * tx; r.vy -= vt * .002 * ty; } };
      L.solids.forEach(sd => { const q = HN.circleRect(r.x, r.y, sd); if (q[0] < r.r) { if (q[0] === 0) { r.y = sd[1] - r.r; r.vy = -Math.abs(r.vy) * .2; } else push(q[1], q[2], q[0], r.r); } });
      W.objs.forEach(o => { const q = HN.circleRect(r.x, r.y, [o.x, o.y, o.w, o.h]); if (q[0] < r.r && q[0] > 0) push(q[1], q[2], q[0], r.r); });
      HN.segs(W).forEach(([a, b]) => { const q = HN.segPt(r.x, r.y, a.x, a.y, b.x, b.y); if (q[0] < r.r + HN.LW) push(q[1], q[2], q[0], r.r + HN.LW); });
      r.vx *= .9995; if (r.x < r.r) { r.x = r.r; r.vx = Math.abs(r.vx) * .3; } if (r.x > HN.W - r.r) { r.x = HN.W - r.r; r.vx = -Math.abs(r.vx) * .3; }
    }
    const sp = Math.hypot(r.vx, r.vy); r.still = sp < 14 ? r.still + 1 : 0;
    if (r.still > 40) { r.rest = 1; W.dirty = true; r.vx = r.vy = 0; }
    // 壓到蜂 / 撞到蜂窩 / 砸到小鰻
    if (sp > 70) W.wasps.forEach(w => { if (w.alive && Math.hypot(w.x - r.x, w.y - r.y) < r.r + 22) { w.alive = false; W.kills++; W.puffs.push([w.x, w.y, W.t]); } });
    W.hives.forEach(h => { if (sp > 60 && Math.hypot(h.x - r.x, h.y - r.y) < r.r + 32) HN.alarm(W, h); });
    if (HN.circleRect(r.x, r.y, E)[0] < r.r - 2 && sp > 30) W.lost = 'rock';
  });
  if (!W.lost && W.t >= L.T * 1000) W.won = true;
};
let SNDHN = null; HN.onSound = f => { SNDHN = f; };

/* ---------- 一口氣模擬(自動驗證用)---------- */
HN.sim = (L, lines, opt = {}) => {
  const cl = opt.raw ? { lines, ink: lines.reduce((a, p) => a + hnLen(p), 0) } : HN.clean(L, lines), W = HN.world(L, cl.lines), max = (opt.max || L.T + 4) * 60;
  for (let i = 0; i < max && !W.won && !W.lost; i++) HN.step(W);
  const alive = W.wasps.filter(w => w.alive).length;
  return { win: !!W.won, why: W.lost, t: W.t, kills: W.kills, trapped: W.trapped, total: W.wasps.length, alarms: W.alarms, holes: W.holes, ink: cl.ink, strokes: cl.lines.length, alive, W, lines: cl.lines };
};
