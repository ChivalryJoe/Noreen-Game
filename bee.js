'use strict';
/* ===== 畫線保護的核心(沒有畫面):關卡無上限(依序越來越難)、剛體物理、蜜蜂 =====
   線條放蜜蜂後會變成受重力的剛體;蜜蜂繞過地形、被線條擋住並推動線條;石頭滾動並壓扁蜜蜂(也會砸到小鰻);
   荊棘刺蜜蜂;風區吹蜜蜂。每一關都用「參考解(一間小屋)」模擬過才採用,並確認「什麼都不畫」會輸。 */
const mulb = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const circleRect = (cx, cy, r, s) => { const nx = Math.max(s[0], Math.min(cx, s[0] + s[2])), ny = Math.max(s[1], Math.min(cy, s[1] + s[3])); return [Math.hypot(cx - nx, cy - ny), nx, ny]; };
const BW = 1024, BH = 540, BG0 = 450, LW = 5, BR = 11, BN = 500, BSS = 3, BGR = 1100, BSLEEP = 45;
const segPt = (px, py, a, c) => { const ux = c[0] - a[0], uy = c[1] - a[1], l2 = ux * ux + uy * uy || 1; const t = Math.max(0, Math.min(1, ((px - a[0]) * ux + (py - a[1]) * uy) / l2)); const qx = a[0] + t * ux, qy = a[1] + t * uy; return [Math.hypot(px - qx, py - qy), qx, qy]; };

/* ---------- 關卡 ---------- */
// 1~500 關的種子已驗證過(beelv.js),所以 n ≤ BN 時的數字不能改;超過 500 關各項上限放寬,沒有上限,執行時再逐關驗證參考解 */
function genBridge(n, t) {
  const R = mulb(n * 7919 + t * 104729 + 13), ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pk = a => a[Math.floor(R() * a.length)];
  const solids = []; let ex = ri(330, 700), ey = BG0;
  const floor = (x0, x1, y) => solids.push([x0, y, x1 - x0, BH - y]);
  const tp = pk(n < 25 ? [0, 0, 1] : n < 80 ? [0, 1, 2, 3] : [0, 1, 2, 3, 4, 5, 6]);
  if (tp === 2) { const pw = ri(130, 180), px = ex - pw / 2; floor(0, px, BG0); floor(px + pw, BW, BG0); solids.push([px, BG0 + 60, pw, BH - BG0 - 60]); ey = BG0 + 60; }
  else floor(0, BW, BG0);
  if (tp === 1) { const h = ri(70, 150), pw = ri(170, 260), px = Math.max(20, Math.min(BW - pw - 20, ex - pw / 2)); solids.push([px, BG0 - h, pw, h]); ex = px + pw / 2 + ri(-30, 30); ey = BG0 - h; }
  if (tp === 3) { const sw = ri(150, 220); solids.push([ex - sw / 2 + ri(-50, 50), BG0 - 64 - ri(40, 90) - 14, sw, 14]); }
  if (tp === 4) { solids.push([ex - 70, BG0 - 110, 20, 110], [ex + 50, BG0 - 110, 20, 110], [ex - 70 + (R() < .5 ? 0 : 60), BG0 - 132, 80, 22]); ex -= 10; }
  if (tp === 5) { solids.push([ex - 90, BG0 - 90, 180, 90], [ex - 180, BG0 - 45, 90, 45], [ex + 90, BG0 - 45, 90, 45]); ey = BG0 - 90; }
  if (tp === 6) { solids.push([ex - 100, 300, 200, 24]); ey = 300; }
  for (let k = 0; k < Math.min(n > BN ? 12 : 8, Math.floor(n / 45)); k++) {      // 愈後面的關卡,空中的石塊愈多
    const r = [ri(40, BW - 150), ri(140, 380), ri(50, 110), pk([18, 22, 60])];
    if (circleRect(ex, ey - 32, 120, r)[0] < 120) continue;
    solids.push(r);
  }
  // 石頭:放在小鰻旁邊的高處石架上,一推就會滾下來(可能砸到小鰻,也可能壓扁蜜蜂)
  const rocks = [];
  if (n >= 25) for (let k = 0, nr = Math.min(n > BN ? 5 : 3, 1 + Math.floor((n - 25) / 160)); k < nr; k++) {
    if (R() > .75) continue;
    const side = R() < .5 ? -1 : 1, lw = ri(110, 170), rr = ri(20, 28), lx = side > 0 ? ex + ri(70, 140) : ex - ri(70, 140) - lw, ly = Math.max(130, ey - ri(100, 190));
    if (lx < 10 || lx + lw > BW - 10) continue;
    solids.push([lx, ly, lw, 16]); rocks.push([side > 0 ? lx + rr + 6 : lx + lw - rr - 6, ly - rr, rr]);
  }
  // 荊棘:蜜蜂碰到就會被刺走(蜜蜂會繞開,但被線條或風推到就會中招)
  const thorns = [];
  if (n >= 15) for (let k = 0, nt = Math.min(n > BN ? 6 : 3, 1 + Math.floor((n - 15) / 130)); k < nt; k++) {
    if (R() > .75) continue;
    const x = ri(40, BW - 120); if (Math.abs(x - ex) < 150) continue;
    thorns.push(R() < .6 ? [x, BG0 - 28, ri(50, 80), 28] : [x, 0, ri(40, 60), ri(80, 170)]);
  }
  // 風區:路過的蜜蜂會被吹走
  const winds = [];
  if (n >= 60) for (let k = 0, nw = n > BN ? Math.min(4, 1 + Math.floor(n / 220)) : n < 220 ? 1 : 2; k < nw; k++) if (R() < .65) winds.push([ri(80, 700), ri(60, 260), ri(160, 260), ri(140, 220), pk([-1, 1]) * (.7 + R() * .8), pk([-.5, 0, .5]) * (.5 + R())]);
  // 蜂窩位置
  const spots = [[90, 100], [934, 100], [512, 50], [250, 190], [774, 190], [90, 270], [934, 270], [420, 130], [610, 130]];
  for (let i = spots.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [spots[i], spots[j]] = [spots[j], spots[i]]; }
  const hives = [], want = Math.min(n > BN ? 7 : 5, 1 + Math.floor((n - 1) / 100));
  spots.forEach(h => { if (hives.length < want && Math.hypot(h[0] - ex, h[1] - ey) > 260 && ![...solids, ...thorns].some(s => circleRect(h[0], h[1], 36, s)[0] < 36)) hives.push(h); });
  const nb = Math.min(3 + Math.floor(n / 90), Math.floor((n > BN ? 40 : 28) / want)), hp = n < 50 ? 0 : Math.min(n > BN ? .9 : .5, (n - 50) / 600), bees = [];
  hives.forEach((h, k) => { for (let i = 0; i < nb; i++) bees.push({ x: h[0] + R() * 32 - 16, y: h[1] + R() * 28 - 14, rel: i * 330 + k * 150, ph: R() * 6, t: R() < hp ? 1 : 0 }); });
  // 地形導航圖:蜜蜂繞過地形與荊棘飛向小鰻(用 20px 方格做距離場)
  const nav = solids.concat(thorns), CS = 20, cols = Math.ceil(BW / CS), rows = Math.ceil(BH / CS), dist = new Int16Array(cols * rows).fill(9999);
  const blocked = (c, r) => { const x = c * CS + CS / 2, y = r * CS + CS / 2; return nav.some(s => x > s[0] - 12 && x < s[0] + s[2] + 12 && y > s[1] - 12 && y < s[1] + s[3] + 12); };
  const tc = Math.max(0, Math.min(cols - 1, Math.floor(ex / CS))), tr = Math.max(0, Math.min(rows - 1, Math.floor((ey - 32) / CS)));
  dist[tr * cols + tc] = 0; const q = [[tc, tr]];
  for (let i = 0; i < q.length; i++) {
    const [c, r] = q[i], d = dist[r * cols + c];
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      if (!dx && !dy) continue; const nc = c + dx, nr = r + dy; if (nc < 0 || nr < 0 || nc >= cols || nr >= rows || dist[nr * cols + nc] !== 9999 || blocked(nc, nr)) continue;
      dist[nr * cols + nc] = d + 1; q.push([nc, nr]);
    }
  }
  const reach = hives.length === want && hives.every(h => dist[Math.floor(h[1] / CS) * cols + Math.floor(h[0] / CS)] < 9999);
  return { n, tp, solids, nav, thorns, winds, rocks, ex, ey, hives, bees, nb, sp: Math.min(6, 1.9 + n * .0035), time: Math.min(30, 5 + Math.round(n * .018)), dist, cols, rows, CS, ok: reach, hut: 0 };
}

/* ---------- 剛體 ---------- */
function bUpd(b) {
  const c = Math.cos(b.a), s = Math.sin(b.a);
  b.wp = b.lp.map(q => [b.x + c * q[0] - s * q[1], b.y + s * q[0] + c * q[1]]);
  b.ws = b.wp.length > 1 ? b.wp.slice(1).map((q, i) => [b.wp[i], q]) : [[b.wp[0], b.wp[0]]];
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of b.wp) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
  b.bb = [x0 - b.r - 2, y0 - b.r - 2, x1 + b.r + 2, y1 + b.r + 2];
}
function bBody(k, lp, x, y, r, m, I) { const b = { k, lp, x, y, a: 0, vx: 0, vy: 0, w: 0, r, m, im: 1 / m, iI: 1 / I, sl: 0 }; bUpd(b); return b; }
function bStroke(raw) {      // 把畫出來的線(每 8px 一點)變成剛體
  const p = [raw[0].slice()];
  for (let i = 1; i < raw.length; i++) { const a = p[p.length - 1], c = raw[i], n = Math.max(1, Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) / 8)); for (let k = 1; k <= n; k++) p.push([a[0] + (c[0] - a[0]) * k / n, a[1] + (c[1] - a[1]) * k / n]); }
  let len = 0, cx = 0, cy = 0; for (let i = 0; i < p.length; i++) { if (i) len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); cx += p[i][0]; cy += p[i][1]; }
  cx /= p.length; cy /= p.length;
  const m = Math.max(1.5, len / 30); let I = m * 30; for (const q of p) I += (m / p.length) * ((q[0] - cx) ** 2 + (q[1] - cy) ** 2);
  return bBody('s', p.map(q => [q[0] - cx, q[1] - cy]), cx, cy, LW, m, I);
}
function bRock(x, y, r) { const m = r * r / 18; return bBody('r', [[0, 0]], x, y, r, m, .5 * m * r * r); }
const bAsleep = b => b.sl > BSLEEP;
function bApply(o, px, py, jx, jy) { o.sl = 0; o.vx += jx * o.im; o.vy += jy * o.im; o.w += ((px - o.x) * jy - (py - o.y) * jx) * o.iI; }

function bRect(C, b, p, s, eel) {
  if (p[0] < s[0] - b.r || p[0] > s[0] + s[2] + b.r || p[1] < s[1] - b.r || p[1] > s[1] + s[3] + b.r) return;      // 先用方框快速排除
  const [d, qx, qy] = circleRect(p[0], p[1], b.r, s); if (d >= b.r) return;
  let nx, ny, dep;
  if (d > 1e-6) { nx = (p[0] - qx) / d; ny = (p[1] - qy) / d; dep = b.r - d; }
  else {      // 中心已經在方塊裡:從最近的邊推出來
    const l = p[0] - s[0], r = s[0] + s[2] - p[0], t = p[1] - s[1], u = s[1] + s[3] - p[1], m = Math.min(l, r, t, u);
    if (m === t) { nx = 0; ny = -1; dep = t + b.r; } else if (m === l) { nx = -1; ny = 0; dep = l + b.r; } else if (m === r) { nx = 1; ny = 0; dep = r + b.r; } else { nx = 0; ny = 1; dep = u + b.r; }
  }
  C.push({ a: b, o: null, nx, ny, dep, cx: p[0] - nx * b.r, cy: p[1] - ny * b.r, eel });
}
function bSolve(c, W) {
  const A = c.a, B = c.o, ia = bAsleep(A) ? 0 : A.im, iA = bAsleep(A) ? 0 : A.iI, ib = B && !bAsleep(B) ? B.im : 0, iB = B && !bAsleep(B) ? B.iI : 0;
  if (!ia && !ib) return;
  const rax = c.cx - A.x, ray = c.cy - A.y, rbx = B ? c.cx - B.x : 0, rby = B ? c.cy - B.y : 0;
  const rel = () => [A.vx - A.w * ray - (B ? B.vx - B.w * rby : 0), A.vy + A.w * rax - (B ? B.vy + B.w * rbx : 0)];
  let [rvx, rvy] = rel(); const vn = rvx * c.nx + rvy * c.ny; if (vn >= 0) return;
  if (W && c.eel && A.k === 'r' && -vn > 200) W.lost = 1;      // 石頭砸到小鰻
  const ra = rax * c.ny - ray * c.nx, rb = rbx * c.ny - rby * c.nx, kn = ia + ib + ra * ra * iA + rb * rb * iB;
  const e = A.k === 'r' && -vn > 150 ? .2 : 0, j = -(1 + e) * vn / kn;
  const put = (jx, jy) => { A.vx += jx * ia; A.vy += jy * ia; A.w += (rax * jy - ray * jx) * iA; if (B) { B.vx -= jx * ib; B.vy -= jy * ib; B.w -= (rbx * jy - rby * jx) * iB; } };
  put(c.nx * j, c.ny * j);
  [rvx, rvy] = rel(); const tx = -c.ny, ty = c.nx, vt = rvx * tx + rvy * ty, ca = rax * ty - ray * tx, cb = rbx * ty - rby * tx, kt = ia + ib + ca * ca * iA + cb * cb * iB;
  const jt = Math.max(-.6 * j, Math.min(.6 * j, -vt / kt)); put(tx * jt, ty * jt);
}
function bPhys(W, dt) {
  const B = W.bodies, C = [];
  for (const b of B) { if (bAsleep(b)) continue; b.vy += BGR * dt; b.vx *= .9995; b.vy *= .9995; b.w *= .998; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; bUpd(b); }
  for (const b of B) {
    if (!bAsleep(b)) for (const p of b.wp) { for (const s of W.S) bRect(C, b, p, s, 0); bRect(C, b, p, W.eb, 1); }
    for (const o of B) {
      if (o === b || (bAsleep(b) && bAsleep(o)) || b.bb[2] < o.bb[0] || o.bb[2] < b.bb[0] || b.bb[3] < o.bb[1] || o.bb[3] < b.bb[1]) continue;
      for (const p of b.wp) for (const [s0, s1] of o.ws) {
        const [d, qx, qy] = segPt(p[0], p[1], s0, s1), rr = b.r + o.r; if (d >= rr) continue;
        const nx = d > 1e-6 ? (p[0] - qx) / d : 0, ny = d > 1e-6 ? (p[1] - qy) / d : -1;
        C.push({ a: b, o, nx, ny, dep: rr - d, cx: qx + nx * o.r, cy: qy + ny * o.r });
      }
    }
  }
  for (const c of C) {      // 睡著的線被動著的東西撞到就醒來;再把穿進去的部分推出來
    const A = c.a, O = c.o;
    if (O && bAsleep(A) && !bAsleep(O) && Math.hypot(O.vx, O.vy) > 15) A.sl = 0;
    const ia = bAsleep(A) ? 0 : A.im, ib = O && !bAsleep(O) ? O.im : 0, sum = ia + ib; if (!sum) continue;
    const k = .8 * Math.max(c.dep - .3, 0); A.x += c.nx * k * ia / sum; A.y += c.ny * k * ia / sum; if (O) { O.x -= c.nx * k * ib / sum; O.y -= c.ny * k * ib / sum; }
  }
  if (C.length) { B.forEach(bUpd); for (let it = 0; it < 6; it++) for (const c of C) bSolve(c, it ? null : W); }
  for (const b of B) { if (bAsleep(b)) continue; b.sl = b.vx * b.vx + b.vy * b.vy < 20 && b.w * b.w < .02 ? b.sl + 1 : 0; if (bAsleep(b)) { b.vx = b.vy = b.w = 0; } }
}

/* ---------- 世界與蜜蜂 ---------- */
function bWorld(L, strokes = [], k = 1, jit = 0) {
  const W = {
    L, k, t: 0, kills: 0, lost: 0, won: 0, puffs: [], dizzy: 0, eb: [L.ex - 18, L.ey - 64, 36, 64],
    S: L.solids.concat([[-200, -400, 200, BH + 800], [BW, -400, 200, BH + 800]]),      // 左右兩側的牆
    bodies: strokes.map(bStroke).concat(L.rocks.map(r => bRock(r[0], r[1], r[2]))),
    bees: L.bees.map(q => ({ x: q.x, y: q.y, rel: q.rel, ph: q.ph + jit, sp: q.t ? 1.3 : 1, r: q.t ? 13 : BR, hornet: q.t, dead: 0, dz: 0, vx: 0, vy: 0 }))
  };
  return W;
}
const bClear = (L, ax, ay, bx, by) => { const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 10); for (let i = 1; i < n; i++) { const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n; if (L.nav.some(s => x > s[0] - 10 && x < s[0] + s[2] + 10 && y > s[1] - 10 && y < s[1] + s[3] + 10)) return false; } return true; };
function bHead(L, b) {
  const tx = L.ex, ty = L.ey - 32;
  if (bClear(L, b.x, b.y, tx, ty)) { const d = Math.hypot(tx - b.x, ty - b.y) || 1; return [(tx - b.x) / d, (ty - b.y) / d]; }
  const c = Math.max(0, Math.min(L.cols - 1, Math.floor(b.x / L.CS))), r = Math.max(0, Math.min(L.rows - 1, Math.floor(b.y / L.CS)));
  let best = L.dist[r * L.cols + c], bx = 0, by = 0;
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { const nc = c + dx, nr = r + dy; if (nc < 0 || nr < 0 || nc >= L.cols || nr >= L.rows) continue; const d = L.dist[nr * L.cols + nc]; if (d < best) { best = d; bx = dx; by = dy; } }
  if (!bx && !by) { const d = Math.hypot(tx - b.x, ty - b.y) || 1; return [(tx - b.x) / d, (ty - b.y) / d]; }
  const m = Math.hypot(bx, by); return [bx / m, by / m];
}
function bKill(W, b) { b.dead = 1; W.kills++; W.puffs.push([b.x, b.y, W.t]); }
function bStep(W) {      // 固定每步 1/60 秒;畫面與驗證用同一個函式
  const L = W.L; if (W.lost || W.won) return; W.t += 1000 / 60;
  for (let s = 0; s < BSS; s++) bPhys(W, 1 / 60 / BSS);
  const act = W.bees.filter(b => !b.dead && W.t >= b.rel);
  for (const b of act) {
    if (W.dizzy) { b.dz = 1; continue; } b.dz = 0;
    const sp = L.sp * W.k * b.sp, br = b.r;
    for (let sub = 0; sub < 2; sub++) {
      const [hx, hy] = bHead(L, b), w = Math.sin(W.t / 260 + b.ph) * 1.1;
      let vx = hx * sp - hy * w, vy = hy * sp + hx * w;
      for (const z of L.winds) if (b.x > z[0] && b.x < z[0] + z[2] && b.y > z[1] && b.y < z[1] + z[3]) { vx += z[4]; vy += z[5]; }
      b.x += vx / 2; b.y += vy / 2; b.vx = vx * 60; b.vy = vy * 60;
      for (const o of W.bodies) {
        if (b.x < o.bb[0] - br || b.x > o.bb[2] + br || b.y < o.bb[1] - br || b.y > o.bb[3] + br) continue;
        for (const [a, c] of o.ws) {
          const [dd, qx, qy] = segPt(b.x, b.y, a, c), rr = br + o.r; if (dd >= rr) continue;
          const nx = dd > 1e-6 ? (b.x - qx) / dd : 0, ny = dd > 1e-6 ? (b.y - qy) / dd : -1;
          b.x += nx * (rr - dd); b.y += ny * (rr - dd);
          const rx = qx - o.x, ry = qy - o.y, hit = (o.vx - o.w * ry) * nx + (o.vy + o.w * rx) * ny;      // 線或石頭朝蜜蜂撞過來的速度
          if (!bAsleep(o) && hit > 170) { bKill(W, b); break; }
          const inn = -(b.vx * nx + b.vy * ny); if (inn > 0) bApply(o, qx, qy, -nx * inn * .15, -ny * inn * .15);      // 蜜蜂頂著線,線會被推動
        }
        if (b.dead) break;
      }
      if (b.dead) break;
      for (const s of W.S) {
        if (b.x < s[0] - br || b.x > s[0] + s[2] + br || b.y < s[1] - br || b.y > s[1] + s[3] + br) continue;
        const [dd, nx0, ny0] = circleRect(b.x, b.y, br, s);
        if (dd < br) { let nx = b.x - nx0, ny = b.y - ny0; if (dd < 1e-6) { nx = 0; ny = -1; } else { nx /= dd; ny /= dd; } b.x += nx * (br - dd); b.y += ny * (br - dd); }
      }
      for (const th of L.thorns) if (circleRect(b.x, b.y, br, th)[0] < br) { bKill(W, b); break; }
      if (b.dead) break;
      b.x = Math.max(br, Math.min(BW - br, b.x)); b.y = Math.max(br, Math.min(BH - br, b.y));
    }
    if (b.dead) continue;
    if (circleRect(b.x, b.y, br, W.eb)[0] < br - 2) { W.lost = 1; return; }
  }
  for (let i = 0; i < act.length; i++) for (let j = i + 1; j < act.length; j++) {      // 蜜蜂互相擠開,不會疊在一起
    const a = act[i], c = act[j]; if (a.dead || c.dead) continue; const dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy), m = (a.r + c.r) * .7;
    if (d < m && d > 1e-6) { const p = (m - d) / 2 / d; a.x -= dx * p; a.y -= dy * p; c.x += dx * p; c.y += dy * p; }
  }
  if (W.lost) return;
  if (W.t >= L.time * 1000 || W.bees.every(b => b.dead)) W.won = 1;
}

/* ---------- 參考解與關卡驗證 ---------- */
const bHutPts = L => { const x = L.ex, y = L.ey - LW - 1; return [[x - 38, y], [x - 38, y - 100], [x + 38, y - 100], [x + 38, y]]; };
function bSim(L, strokes, k, jit) {      // 回傳 true = 小鰻平安
  const W = bWorld(L, strokes, k, jit); for (let i = 0, n = Math.ceil(L.time * 60) + 2; i < n && !W.lost && !W.won; i++) bStep(W);
  return !W.lost;
}
const bCache = {};
/* 第 501 關以後(沒有上限):輪流用已驗證過的最難地形(401~500 關),地形與蜜蜂完全不動(小屋參考解很敏感,改一點點就可能撐不過),
   但墨水愈來愈少(games2.js 的 inkFor:從 1.8 倍小屋長度,每關少一點,最少 1.25 倍),編號 dn 繼續往上加。 */
function beyondLevel(n) { return Object.assign({}, bridgeLevel(400 + (n * 37) % 101), { dn: n }); }
function bridgeLevel(n) {
  if (bCache[n]) return bCache[n];
  if (n > BN) return bCache[n] = beyondLevel(n);
  const hutLen = L => { const h = bHutPts(L); return h.reduce((s, p, i) => i ? s + Math.hypot(p[0] - h[i - 1][0], p[1] - h[i - 1][1]) : 0, 0); };
  if (typeof BLV !== 'undefined' && BLV[n - 1] != null) { const L = genBridge(n, BLV[n - 1]); L.hut = hutLen(L); L.t = BLV[n - 1]; L.verified = 1; return bCache[n] = L; }      // 已在 tools/bee_check.js 驗證過的種子表(beelv.js)
  let first = null;
  for (let t = 0; t < 200; t++) {
    const L = genBridge(n, t); if (!L.ok) continue; first = first || L;
    const hut = bHutPts(L); L.hut = hutLen(L);
    if (bSim(L, [hut], 1.12, 0) && bSim(L, [hut], 1.12, 3) && !bSim(L, [], 1.12, 0)) { L.t = t; L.verified = 1; return bCache[n] = L; }
  }
  first = first || genBridge(n, 0); first.hut = 276; return bCache[n] = first;      // shortcut: 找不到驗證過的版本時退回第一個可到達的,正式關卡用 tools/bee_check.js 確認沒有走到這裡
}
