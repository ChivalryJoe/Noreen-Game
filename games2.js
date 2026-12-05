'use strict';
/* ===== 小遊戲(主角都是小朋友現在扮演的鰻)=====
   畫線保護(100 關,有地形)、迷宮(50 關)、接星星(自選時間)、馬戲團(3 關) */

const BONUS = { n: 0 };            // 接星星得到的額外食材份數(過關領獎時加上)
const mulb = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const circleRect = (cx, cy, r, s) => { const nx = Math.max(s[0], Math.min(cx, s[0] + s[2])), ny = Math.max(s[1], Math.min(cy, s[1] + s[3])); return [Math.hypot(cx - nx, cy - ny), nx, ny]; };
const pickN = (n, max) => shuffle(Array.from({ length: max }, (_, i) => i + 1)).slice(0, n).sort((a, b) => a - b);   // 從 1~max 隨機取 n 關,由易到難

// 目前扮演的鰻(含衣服),縮小成圖片,畫在 canvas 上
function eelImage(h = 80) {
  const e = S.eels[S.active], w = Math.round(h / 1.8);
  const svg = eelSVG(S.active, e.outfit, w).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace('<g class="ol">', '<g fill="none" stroke="none">');   // 圖片裡讀不到網頁樣式,外框要直接寫成不填色
  const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  return im;
}
const imgReady = im => im && im.complete && im.naturalWidth > 0;

/* ===== 畫線保護:100 個關卡,每關有不同的地形 ===== */
const BW = 1024, BH = 540, BG0 = 450;
function genBridge(n, t) {
  const R = mulb(n * 7919 + t * 104729 + 13), ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pk = a => a[Math.floor(R() * a.length)];
  const solids = []; let ex = ri(330, 700), ey = BG0;
  const floor = (x0, x1, y) => solids.push([x0, y, x1 - x0, BH - y]);
  const tp = pk(n < 8 ? [0, 0, 1] : n < 25 ? [0, 1, 2, 3] : [0, 1, 2, 3, 4, 5, 6]);
  if (tp === 2) { const pw = ri(130, 180), px = ex - pw / 2; floor(0, px, BG0); floor(px + pw, BW, BG0); solids.push([px, BG0 + 60, pw, BH - BG0 - 60]); ey = BG0 + 60; }
  else floor(0, BW, BG0);
  if (tp === 1) { const h = ri(70, 150), pw = ri(170, 260), px = Math.max(20, Math.min(BW - pw - 20, ex - pw / 2)); solids.push([px, BG0 - h, pw, h]); ex = px + pw / 2 + ri(-30, 30); ey = BG0 - h; }
  if (tp === 3) { const sw = ri(150, 220); solids.push([ex - sw / 2 + ri(-50, 50), BG0 - 64 - ri(40, 90) - 14, sw, 14]); }
  if (tp === 4) { solids.push([ex - 70, BG0 - 110, 20, 110], [ex + 50, BG0 - 110, 20, 110], [ex - 70 + (R() < .5 ? 0 : 60), BG0 - 132, 80, 22]); ex -= 10; }
  if (tp === 5) { solids.push([ex - 90, BG0 - 90, 180, 90], [ex - 180, BG0 - 45, 90, 45], [ex + 90, BG0 - 45, 90, 45]); ey = BG0 - 90; }
  if (tp === 6) { solids.push([ex - 100, 300, 200, 24]); ey = 300; }
  const eelBox = [ex - 18, ey - 64, 36, 64];
  for (let k = 0; k < Math.floor(n / 10); k++) {      // 愈後面的關卡,空中的石塊愈多
    const s = [ri(40, BW - 150), ri(140, 380), ri(50, 110), pk([18, 22, 60])];
    const r = [s[0], s[1], s[2], s[3]];
    if (circleRect(ex, ey - 32, 120, r)[0] < 120) continue;
    solids.push(r);
  }
  // 蜂窩位置
  const spots = shuffle([[90, 100], [934, 100], [512, 50], [250, 190], [774, 190], [90, 270], [934, 270], [420, 130], [610, 130]]);
  const hives = [], want = 1 + Math.floor((n - 1) / 30);
  spots.forEach(h => { if (hives.length < want && Math.hypot(h[0] - ex, h[1] - ey) > 260 && !solids.some(s => circleRect(h[0], h[1], 36, s)[0] < 36)) hives.push(h); });
  // 地形導航圖:蜜蜂繞過地形飛向小鰻(用 20px 方格做距離場)
  const CS = 20, cols = Math.ceil(BW / CS), rows = Math.ceil(BH / CS), dist = new Int16Array(cols * rows).fill(9999);
  const blocked = (c, r) => { const x = c * CS + CS / 2, y = r * CS + CS / 2; return solids.some(s => x > s[0] - 12 && x < s[0] + s[2] + 12 && y > s[1] - 12 && y < s[1] + s[3] + 12); };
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
  return { n, tp, solids, ex, ey, hives, nb: 3 + Math.floor(n / 15), sp: 1.6 + n * .014, time: 5 + Math.round(n * .07), ink: 800 - Math.round(n * 3.2), wind: n > 40 ? (R() < .5 ? -1 : 1) * (.12 + n * .003) : 0, dist, cols, rows, CS, ok: reach };
}
function bridgeLevel(n) { for (let t = 0; t < 60; t++) { const L = genBridge(n, t); if (L.ok) return L; } return genBridge(n, 0); }

GAMES.bridge = (play, done) => {
  const LW = 5, BR = 11;
  const RS = loadResume();
  const lvls = RS ? RS.lv : pickN(3, 100);
  let si = RS ? RS.si : 0, L = bridgeLevel(lvls[si]), lines = [], cur = null, ink, bees = [], phase = 'draw', t0 = 0, sad = 0, stopped = false, raf, fails = 0;
  const eelIm = eelImage(64);
  play.innerHTML = `<canvas id="cv" width="${BW}" height="${BH}" style="position:absolute;left:0;top:40px;touch-action:none"></canvas>
    <div class="say" id="inkbar" style="left:20px;top:0;font-size:22px;padding:0 20px;z-index:3"></div>`;
  const cv = document.getElementById('cv'), g = cv.getContext('2d');
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * BW / r.width, (e.clientY - r.top) * BH / r.height]; };
  function makeBees() {
    bees = []; let k = 0;
    L.hives.forEach(h => { for (let i = 0; i < L.nb; i++) bees.push({ x: h[0] + rnd(-16, 16), y: h[1] + rnd(-14, 14), rel: i * 330 + k * 150, ph: Math.random() * 6 }); k++; });
  }
  function showInk() { const n = Math.max(0, Math.round(ink / L.ink * 12)); document.getElementById('inkbar').innerHTML = zh('第' + (si + 1) + '關') + '·' + zh('關卡') + (lvls[si]) + '/100 ' + zh('墨水') + ' ' + '▮'.repeat(n) + '▯'.repeat(12 - n); }
  function reset(keepLines) { phase = 'draw'; makeBees(); if (!keepLines) { lines = []; ink = L.ink; } showInk(); }
  cv.onpointerdown = e => { if (phase !== 'draw') return; try { cv.setPointerCapture(e.pointerId); } catch (x) { } cur = [pos(e)]; };
  cv.onpointermove = e => {
    if (!cur) return; const p = pos(e), q = cur[cur.length - 1], d = Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (d < 8 || ink < d) return; ink -= d; cur.push(p); showInk();
  };
  cv.onpointerup = cv.onpointercancel = () => { if (cur && cur.length > 1) lines.push(cur); cur = null; };
  const allSegs = () => { const out = []; lines.forEach(pl => { for (let i = 1; i < pl.length; i++) out.push([pl[i - 1], pl[i]]); }); return out; };
  function start() { if (phase !== 'draw') return; if (cur) { if (cur.length > 1) lines.push(cur); cur = null; } phase = 'run'; t0 = performance.now(); SND.bird(); say('蜜蜂來了!'); }
  const clear = (ax, ay, bx, by) => { const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 10); for (let i = 1; i < n; i++) { const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n; if (L.solids.some(s => x > s[0] - 10 && x < s[0] + s[2] + 10 && y > s[1] - 10 && y < s[1] + s[3] + 10)) return false; } return true; };
  function heading(b) {
    const tx = L.ex, ty = L.ey - 32;
    if (clear(b.x, b.y, tx, ty)) { const d = Math.hypot(tx - b.x, ty - b.y) || 1; return [(tx - b.x) / d, (ty - b.y) / d]; }
    const c = Math.max(0, Math.min(L.cols - 1, Math.floor(b.x / L.CS))), r = Math.max(0, Math.min(L.rows - 1, Math.floor(b.y / L.CS)));
    let best = L.dist[r * L.cols + c], bx = 0, by = 0;
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { const nc = c + dx, nr = r + dy; if (nc < 0 || nr < 0 || nc >= L.cols || nr >= L.rows) continue; const d = L.dist[nr * L.cols + nc]; if (d < best) { best = d; bx = dx; by = dy; } }
    if (!bx && !by) { const d = Math.hypot(tx - b.x, ty - b.y) || 1; return [(tx - b.x) / d, (ty - b.y) / d]; }
    const m = Math.hypot(bx, by); return [bx / m, by / m];
  }
  function lose(now) {
    phase = 'draw'; sad = now + 1400; SND.soft(); fails++;
    if (fails >= 10) {      // 同一關失敗 10 次:換一個隨機的關卡(不會比這關更難)
      const cands = Array.from({ length: Math.max(3, lvls[si]) }, (_, i) => i + 1).filter(x => !lvls.includes(x));
      const nl = cands.length ? rand(cands) : rnd(1, 100); lvls[si] = nl; L = bridgeLevel(nl); fails = 0; lines = []; saveResume({ lv: lvls, si });
      toast('這一關有一點難,幫你換一關試試看!', 2600); say('這一關有一點難,幫你換一關試試看'); reset(false); return;
    }
    toast('哎呀,被叮到了!改一改再試試'); say('哎呀,被叮到了,改一改再試試'); makeBees();
  }
  function step(now) {
    const sg = allSegs(), el = now - t0, dizzy = zapped(), eb = [L.ex - 18, L.ey - 64, 36, 64];
    for (const b of bees) {
      if (el < b.rel) continue;
      if (dizzy) { b.dz = 1; continue; } b.dz = 0;
      for (let sub = 0; sub < 2; sub++) {
        const [hx, hy] = heading(b), w = Math.sin(now / 260 + b.ph) * 1.1;
        b.x += (hx * L.sp - hy * w + L.wind) / 2; b.y += (hy * L.sp + hx * w) / 2;
        for (const [a, c] of sg) {
          const ux = c[0] - a[0], uy = c[1] - a[1], l2 = ux * ux + uy * uy || 1;
          let t = ((b.x - a[0]) * ux + (b.y - a[1]) * uy) / l2; t = Math.max(0, Math.min(1, t));
          const px = a[0] + t * ux, py = a[1] + t * uy; let nx = b.x - px, ny = b.y - py; const dd = Math.hypot(nx, ny), rr = BR + LW;
          if (dd < rr) { if (dd < 1e-6) { nx = 0; ny = -1; } else { nx /= dd; ny /= dd; } b.x += nx * (rr - dd); b.y += ny * (rr - dd); }
        }
        for (const s of L.solids) {        // 地形擋住蜜蜂
          const [dd, nx0, ny0] = circleRect(b.x, b.y, BR, s);
          if (dd < BR) { let nx = b.x - nx0, ny = b.y - ny0; if (dd < 1e-6) { nx = 0; ny = -1; } else { nx /= dd; ny /= dd; } b.x += nx * (BR - dd); b.y += ny * (BR - dd); }
        }
        b.x = Math.max(BR, Math.min(BW - BR, b.x)); b.y = Math.max(BR, Math.min(BH - BR, b.y));
      }
      if (circleRect(b.x, b.y, BR, eb)[0] < BR - 2) { lose(now); return; }
    }
    if (el >= L.time * 1000) {
      phase = 'won'; SND.ok(); si++; bees.forEach(b => { b.rel = 1e9; });
      if (si >= lvls.length) { toast('三關全部通過!蜜蜂都回家了'); done(); }
      else { saveResume({ lv: lvls, si }); fails = 0; toast('撐住了!蜜蜂回家了,下一關更難'); setTimeout(() => { if (!stopped) { L = bridgeLevel(lvls[si]); reset(false); } }, 1500); }
    }
  }
  function render(now) {
    g.clearRect(0, 0, BW, BH);
    const sky = g.createLinearGradient(0, 0, 0, BH); sky.addColorStop(0, '#9edcff'); sky.addColorStop(1, '#e9f9ff'); g.fillStyle = sky; g.fillRect(0, 0, BW, BH);
    L.solids.forEach(s => { g.fillStyle = '#b58a5a'; g.fillRect(s[0], s[1], s[2], s[3]); g.fillStyle = '#8fd070'; g.fillRect(s[0], s[1], s[2], Math.min(10, s[3])); g.strokeStyle = '#7a5a34'; g.lineWidth = 2; g.strokeRect(s[0], s[1], s[2], s[3]); });
    if (L.wind) { g.fillStyle = 'rgba(255,255,255,.7)'; g.font = '26px serif'; g.textAlign = 'center'; g.fillText(L.wind > 0 ? '💨 →' : '← 💨', 940, 60); }
    L.hives.forEach(h => { g.fillStyle = '#e2a73c'; g.beginPath(); g.ellipse(h[0], h[1], 34, 30, 0, 0, 7); g.fill(); g.strokeStyle = '#a8741f'; g.lineWidth = 4; [-12, 0, 12].forEach(o => { g.beginPath(); g.ellipse(h[0], h[1] + o, 32 - Math.abs(o), 6, 0, 0, 7); g.stroke(); }); g.fillStyle = '#5a3a12'; g.beginPath(); g.arc(h[0], h[1] + 8, 7, 0, 7); g.fill(); });
    g.strokeStyle = '#7b4a1f'; g.lineWidth = LW * 2; g.lineCap = 'round'; g.lineJoin = 'round';
    [...lines, ...(cur ? [cur] : [])].forEach(pl => { g.beginPath(); g.moveTo(pl[0][0], pl[0][1]); pl.slice(1).forEach(p => g.lineTo(p[0], p[1])); g.stroke(); });
    // 被保護的小鰻(縮小的、現在扮演的鰻)
    const ew = 36, eh = 64;
    if (imgReady(eelIm)) g.drawImage(eelIm, L.ex - ew / 2, L.ey - eh, ew, eh); else { g.fillStyle = '#fffdf6'; g.fillRect(L.ex - ew / 2, L.ey - eh, ew, eh); }
    if (now < sad) { g.font = '22px serif'; g.textAlign = 'center'; g.fillText('😢', L.ex, L.ey - eh - 6); }
    g.font = '26px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    bees.forEach(b => {
      if (phase === 'run' && now - t0 < b.rel) return;
      const wob = phase === 'draw' ? Math.sin(now / 200 + b.ph) * 4 : 0;
      g.fillText('🐝', b.x + wob, b.y + (phase === 'draw' ? Math.cos(now / 240 + b.ph) * 3 : 0));
      if (b.dz) g.fillText('💫', b.x, b.y - 18);
    });
    if (phase === 'run') { const f = Math.min(1, (now - t0) / (L.time * 1000)); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(312, 14, 400, 18); g.fillStyle = '#43a047'; g.fillRect(312, 14, 400 * f, 18); g.strokeStyle = '#6b5a3a'; g.lineWidth = 3; g.strokeRect(312, 14, 400, 18); }
  }
  const loop = now => { if (phase === 'run') step(now); render(now); if (!stopped) raf = requestAnimationFrame(loop); };
  put(play, btn('🐝 放蜜蜂', 540, 600, start, 'go'));
  put(play, btn('↺ 重畫', 790, 600, () => { if (phase === 'draw') reset(false); }, ''));
  reset(false); raf = requestAnimationFrame(loop);
  say('小蜜蜂想找蜂蜜!用手指畫線,擋在小鰻身邊,畫好了就按放蜜蜂。撐到時間結束就過關');
  window.__bridge = { lvls, get L() { return L; }, get fails() { return fails; }, get si() { return si; }, lose: () => lose(performance.now()), start, get lines() { return lines; } };
  return {
    stop() { stopped = true; cancelAnimationFrame(raf); },
    hint() { say('畫一個彎彎的屋頂,蓋住小鰻,蜜蜂就叮不到了'); toast('畫一個彎彎的屋頂蓋住小鰻'); }
  };
};

/* ===== 迷宮:50 個關卡,每次隨機 3 關,拖曳小鰻走到星星,不能穿牆 ===== */
function mazeLevel(n) {
  const R = mulb(n * 131 + 7), cols = 5 + Math.floor((n - 1) * 17 / 49), rows = 4 + Math.floor((n - 1) * 10 / 49);
  const cell = Math.min(Math.floor(980 / cols), Math.floor(500 / rows), 120);
  const V = Array.from({ length: rows }, () => Array(cols).fill(true)), Hh = Array.from({ length: rows }, () => Array(cols).fill(true));   // V:右邊有牆,Hh:下面有牆
  const seen = Array.from({ length: rows }, () => Array(cols).fill(false)), st = [[0, 0]]; seen[0][0] = true;
  while (st.length) {
    const [c, r] = st[st.length - 1], nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => { const nc = c + dx, nr = r + dy; return nc >= 0 && nr >= 0 && nc < cols && nr < rows && !seen[nr][nc]; });
    if (!nb.length) { st.pop(); continue; }
    const [dx, dy] = nb[Math.floor(R() * nb.length)], nc = c + dx, nr = r + dy;
    if (dx === 1) V[r][c] = false; else if (dx === -1) V[r][nc] = false; else if (dy === 1) Hh[r][c] = false; else Hh[nr][c] = false;
    seen[nr][nc] = true; st.push([nc, nr]);
  }
  const open = Math.round(cols * rows * .15 * (50 - n) / 50);     // 前面的關卡多開幾個洞,路比較多、比較簡單
  for (let k = 0; k < open; k++) { const c = Math.floor(R() * (cols - 1)), r = Math.floor(R() * (rows - 1)); if (R() < .5) V[r][c] = false; else Hh[r][c] = false; }
  const flip = R() < .5;      // 有時候從下面走到上面
  return { n, cols, rows, cell, V, Hh, start: [0, flip ? rows - 1 : 0], goal: [cols - 1, flip ? 0 : rows - 1] };
}
GAMES.maze = (play, done) => {
  const RS = loadResume(), lvls = RS ? RS.lv : pickN(3, 50);
  let si = RS ? RS.si : 0, M, ox, oy, rects, ex, ey, r, drag = null, off = [0, 0], stopped = false, raf, hintUntil = 0, won = false;
  const W = 1024, H = 540, T = 6, eelIm = eelImage(80);
  play.innerHTML = `<canvas id="cv" width="${W}" height="${H}" style="position:absolute;left:0;top:40px;touch-action:none"></canvas><div class="say" id="mz" style="left:20px;top:0;font-size:22px;padding:0 20px;z-index:3"></div>`;
  const cv = document.getElementById('cv'), g = cv.getContext('2d');
  const pos = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height]; };
  const cc = (c, rr) => [ox + (c + .5) * M.cell, oy + (rr + .5) * M.cell];
  function load() {
    M = mazeLevel(lvls[si]); ox = (W - M.cols * M.cell) / 2; oy = (H - M.rows * M.cell) / 2; r = Math.max(9, M.cell * .27);
    rects = [[ox - T / 2, oy - T / 2, M.cols * M.cell + T, T], [ox - T / 2, oy + M.rows * M.cell - T / 2, M.cols * M.cell + T, T], [ox - T / 2, oy - T / 2, T, M.rows * M.cell + T], [ox + M.cols * M.cell - T / 2, oy - T / 2, T, M.rows * M.cell + T]];
    for (let rr = 0; rr < M.rows; rr++) for (let c = 0; c < M.cols; c++) {
      if (c < M.cols - 1 && M.V[rr][c]) rects.push([ox + (c + 1) * M.cell - T / 2, oy + rr * M.cell - T / 2, T, M.cell + T]);
      if (rr < M.rows - 1 && M.Hh[rr][c]) rects.push([ox + c * M.cell - T / 2, oy + (rr + 1) * M.cell - T / 2, M.cell + T, T]);
    }
    [ex, ey] = cc(...M.start); won = false; drag = null; hintUntil = 0;
    document.getElementById('mz').innerHTML = zh('第' + (si + 1) + '關') + '·' + zh('迷宮') + lvls[si] + '/50 ' + zh('把小鰻拖到星星那裡');
  }
  function move(tx, ty) {        // 朝目標前進,一小步一小步走,碰到牆就被擋住
    const dx = tx - ex, dy = ty - ey, d = Math.hypot(dx, dy); if (d < .5) return;
    const total = Math.min(d, M.cell * .5), n = Math.ceil(total / (r / 3));
    for (let i = 0; i < n; i++) {
      ex += dx / d * total / n; ey += dy / d * total / n;
      for (let k = 0; k < 2; k++) for (const s of rects) {
        if (Math.abs(ex - (s[0] + s[2] / 2)) > s[2] / 2 + r + 2 || Math.abs(ey - (s[1] + s[3] / 2)) > s[3] / 2 + r + 2) continue;
        const [dd, nx0, ny0] = circleRect(ex, ey, r, s);
        if (dd < r) { let nx = ex - nx0, ny = ey - ny0; if (dd < 1e-6) { nx = 0; ny = -1; } else { nx /= dd; ny /= dd; } ex += nx * (r - dd); ey += ny * (r - dd); }
      }
    }
  }
  function path() {         // 從小鰻目前的格子,找最短路線到星星(提示用)
    const c0 = Math.max(0, Math.min(M.cols - 1, Math.floor((ex - ox) / M.cell))), r0 = Math.max(0, Math.min(M.rows - 1, Math.floor((ey - oy) / M.cell)));
    const prev = {}, q = [[c0, r0]]; prev[c0 + ',' + r0] = null;
    const can = (c, rr, dx, dy) => dx === 1 ? !M.V[rr][c] : dx === -1 ? !M.V[rr][c - 1] : dy === 1 ? !M.Hh[rr][c] : !M.Hh[rr - 1][c];
    for (let i = 0; i < q.length; i++) {
      const [c, rr] = q[i]; if (c === M.goal[0] && rr === M.goal[1]) break;
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const nc = c + dx, nr = rr + dy; if (nc < 0 || nr < 0 || nc >= M.cols || nr >= M.rows || prev[nc + ',' + nr] !== undefined || !can(c, rr, dx, dy)) return; prev[nc + ',' + nr] = [c, rr]; q.push([nc, nr]); });
    }
    const out = []; let p = [M.goal[0], M.goal[1]]; while (p) { out.push(p); p = prev[p[0] + ',' + p[1]]; } return out.reverse();
  }
  cv.onpointerdown = e => { if (won) return; try { cv.setPointerCapture(e.pointerId); } catch (x) { } const p = pos(e); drag = p; off = Math.hypot(p[0] - ex, p[1] - ey) < r * 2.4 ? [p[0] - ex, p[1] - ey] : [0, 0]; };
  cv.onpointermove = e => { if (drag) drag = pos(e); };
  cv.onpointerup = cv.onpointercancel = () => { drag = null; };
  function render(now) {
    g.clearRect(0, 0, W, H); g.fillStyle = '#e8f7d8'; g.fillRect(0, 0, W, H);
    for (let rr = 0; rr < M.rows; rr++) for (let c = 0; c < M.cols; c++) { g.fillStyle = (c + rr) % 2 ? '#f6fbe9' : '#fffdf2'; g.fillRect(ox + c * M.cell, oy + rr * M.cell, M.cell, M.cell); }
    g.fillStyle = '#c4ecb0'; const [sx, sy] = cc(...M.start); g.beginPath(); g.arc(sx, sy, M.cell * .35, 0, 7); g.fill();
    g.strokeStyle = '#8d6e63'; g.lineWidth = T; g.lineCap = 'round'; g.beginPath();
    rects.forEach(s => { if (s[2] > s[3]) { g.moveTo(s[0] + T / 2, s[1] + T / 2); g.lineTo(s[0] + s[2] - T / 2, s[1] + T / 2); } else { g.moveTo(s[0] + T / 2, s[1] + T / 2); g.lineTo(s[0] + T / 2, s[1] + s[3] - T / 2); } });
    g.stroke();
    if (now < hintUntil) { g.strokeStyle = 'rgba(255,176,46,.9)'; g.lineWidth = Math.max(4, M.cell * .12); g.setLineDash([8, 10]); g.beginPath(); path().forEach(([c, rr], i) => { const [x, y] = cc(c, rr); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); g.setLineDash([]); }
    const [gx, gy] = cc(...M.goal); g.font = Math.floor(M.cell * .75) + 'px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('⭐', gx, gy + Math.sin(now / 250) * 3);
    const eh = Math.min(M.cell * .95, 120), ew = eh / 1.8;
    if (imgReady(eelIm)) g.drawImage(eelIm, ex - ew / 2, ey - eh / 2, ew, eh); else { g.fillStyle = '#ffa23a'; g.beginPath(); g.arc(ex, ey, r, 0, 7); g.fill(); }
  }
  const loop = now => {
    if (!won && drag) move(drag[0] - off[0], drag[1] - off[1]);
    if (!won && M && Math.hypot(ex - cc(...M.goal)[0], ey - cc(...M.goal)[1]) < r + M.cell * .22) {
      won = true; SND.ok(); si++;
      if (si >= lvls.length) { toast('三個迷宮都走出來了!'); done(); }
      else { saveResume({ lv: lvls, si }); toast('找到星星了!下一個迷宮更大喔'); setTimeout(() => !stopped && load(), 1300); }
    }
    render(now); if (!stopped) raf = requestAnimationFrame(loop);
  };
  load(); raf = requestAnimationFrame(loop);
  say('用手指拖著小鰻走迷宮,不可以穿過牆壁,走到星星那裡就過關');
  window.__maze = { lvls, get M() { return M; }, get pos() { return [ex, ey]; }, get walls() { return rects; }, set pos(p) { [ex, ey] = p; }, move, cc, path };
  return { stop() { stopped = true; cancelAnimationFrame(raf); }, hint() { hintUntil = performance.now() + 2500; say('看看橘色的虛線,沿著它走'); } };
};

/* ===== 接星星:自己選時間,接到愈多星星,過關得到的食材愈多 ===== */
GAMES.stars = (play, done) => {
  let stopped = false, raf, started = false;
  const W = 1024, H = 540, eelIm = eelImage(110);
  const choose = () => {
    play.innerHTML = `<div class="say" style="left:162px;top:60px;width:700px;text-align:center;font-size:36px;box-sizing:border-box">${zh('想接多久的星星?')}</div>
      <div class="say" style="left:162px;top:140px;width:700px;text-align:center;font-size:26px;box-sizing:border-box">${zh('接到愈多星星,得到的食材愈多喔!')}</div>`;
    [30, 45, 60, 90].forEach((s, i) => put(play, btn(s + ' ' + '秒', 100 + i * 220, 300, () => begin(s), 'go big', 190)));
    say('想接多久的星星?接到愈多星星,得到的食材愈多喔');
  };
  function begin(T) {
    started = true;
    play.innerHTML = `<canvas id="cv" width="${W}" height="${H}" style="position:absolute;left:0;top:40px;touch-action:none"></canvas><div class="say" id="sc" style="left:20px;top:0;font-size:24px;padding:0 20px;z-index:3"></div>`;
    const cv = document.getElementById('cv'), g = cv.getContext('2d');
    const pos = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height]; };
    let ex = 512, ey = 430, tx = 512, ty = 430, down = false, stars = [], fx = [], score = 0, caught = 0, t0 = performance.now(), last = t0, nextSpawn = t0 + 600, over = false;
    cv.onpointerdown = e => { try { cv.setPointerCapture(e.pointerId); } catch (x) { } down = true;[tx, ty] = pos(e); };
    cv.onpointermove = e => { if (down) [tx, ty] = pos(e); };
    cv.onpointerup = cv.onpointercancel = () => { down = false; };
    const show = () => { document.getElementById('sc').innerHTML = '⭐ ' + caught + '  ' + zh('剩下') + ' ' + Math.max(0, Math.ceil(T - (performance.now() - t0) / 1000)) + ' ' + zh('秒'); };
    function loop(now) {
      const dt = Math.min(.05, (now - last) / 1000); last = now; const prog = Math.min(1, (now - t0) / (T * 1000));
      if (!over) {
        ex += (tx - ex) * Math.min(1, dt * 12); ey += (Math.max(250, Math.min(H - 20, ty)) - ey) * Math.min(1, dt * 12); ex = Math.max(30, Math.min(W - 30, ex));
        if (now >= nextSpawn) { const gold = Math.random() < .12; stars.push({ x: rnd(40, W - 40), y: -30, v: (150 + 170 * prog) * (.85 + Math.random() * .3), gold, rot: Math.random() * 6 }); nextSpawn = now + (900 - 520 * prog) * (.7 + Math.random() * .6); }
        stars.forEach(s => { s.y += s.v * dt; s.rot += dt * 3; });
        stars = stars.filter(s => {
          if (Math.hypot(s.x - ex, s.y - (ey - 55)) < 52) { const v = s.gold ? 3 : 1; caught += v; fx.push({ x: s.x, y: s.y, t: 0, txt: '+' + v }); SND.pop(); return false; }
          return s.y < H + 40;
        });
        fx.forEach(f => { f.t += dt; f.y -= 40 * dt; }); fx = fx.filter(f => f.t < .7);
        if (now - t0 >= T * 1000) {
          over = true; const bonus = Math.min(8, Math.floor(caught / 6)); BONUS.n = bonus; SND.ok();
          toast('時間到!接到 ' + caught + ' 顆星星' + (bonus ? ',多得到 ' + bonus + ' 份食材!' : '!'), 2400); say('時間到!接到' + caught + '顆星星' + (bonus ? ',多得到' + bonus + '份食材' : ''));
          done();
        }
        show();
      }
      g.clearRect(0, 0, W, H); const sk = g.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, '#1f2a5c'); sk.addColorStop(1, '#7b8fd8'); g.fillStyle = sk; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 24; i++) g.fillRect((i * 97) % W, (i * 53) % 230, 3, 3);
      g.fillStyle = '#4f7a52'; g.fillRect(0, H - 22, W, 22);
      g.font = '44px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      stars.forEach(s => { g.save(); g.translate(s.x, s.y); g.rotate(Math.sin(s.rot) * .3); g.font = (s.gold ? 56 : 44) + 'px serif'; g.fillText(s.gold ? '🌟' : '⭐', 0, 0); g.restore(); });
      const eh = 110, ew = eh / 1.8; if (imgReady(eelIm)) g.drawImage(eelIm, ex - ew / 2, ey - eh, ew, eh); else { g.fillStyle = '#ffa23a'; g.fillRect(ex - 25, ey - eh, 50, eh); }
      g.font = '28px sans-serif'; g.fillStyle = '#fff'; fx.forEach(f => g.fillText(f.txt, f.x, f.y));
      if (!stopped) raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);
    window.__stars = { get caught() { return caught; }, T, add(n) { caught += n; }, end() { t0 = performance.now() - T * 1000 - 10; } };
    say('用手指拖著小鰻左右移動,接住掉下來的星星!金色的星星算三顆');
  }
  choose();
  return { stop() { stopped = true; cancelAnimationFrame(raf); }, hint() { say(started ? '拖著小鰻,接住掉下來的星星' : '選一個你想挑戰的時間'); } };
};

/* ===== 馬戲團(像紅白機《馬戲團》):三關由易到難,按跳躍鍵跳過火盆、穿過火圈、跳過空隙 ===== */
function circusLevels() {
  const R = mulb(2024), ri = (a, b) => a + Math.floor(R() * (b - a + 1));
  const L1 = { name: '騎獅子穿火圈', v: 290, len: 4300, plat: [[-400, 4900, 0]], obs: [['pot', 800], ['hoop', 1250], ['pot', 1750], ['hoop', 2200], ['pot', 2600], ['pot', 2850], ['hoop', 3300], ['pot', 3800]], ride: '🦁' };
  const plat2 = [], obs2 = []; let x = -400;
  for (let i = 0; i < 6; i++) { const w = i ? ri(520, 760) : 1000; plat2.push([x, w, 0]); if (i) obs2.push(['monkey', x + ri(240, w - 180)]); x += w + ri(150, 185); }
  const L2 = { name: '走鋼索', v: 330, len: x - 700, plat: plat2, obs: obs2, ride: '' };
  const plat3 = []; let x3 = -400; const yo = [0, -35, 25, -15, 30, -30, 10, -40];
  for (let i = 0; i < 22; i++) { const w = i ? 140 : 700; plat3.push([x3, w, yo[i % yo.length]]); x3 += w + (i ? ri(90, 150) : 100); }
  const L3 = { name: '跳大球', v: 350, len: x3 - 500, plat: plat3, obs: [], ride: '' };
  return [L1, L2, L3];
}
GAMES.circus = (play, done) => {
  const RS = loadResume(), LV = circusLevels(), W = 1024, H = 540, GY = 400, SX = 230, EW = 40, EH = 72, G = 2600, J0 = 930;
  let li = RS ? RS.li : 0, Lc, X, feet, vy, onP, inv, stopped = false, raf, last = 0, jumpReq = false, fin = false, lastGround, msgUntil = 0;
  const eelIm = eelImage(EH);
  play.innerHTML = `<canvas id="cv" width="${W}" height="${H}" style="position:absolute;left:0;top:40px;touch-action:none"></canvas><div class="say" id="cl" style="left:20px;top:0;font-size:22px;padding:0 20px;z-index:3"></div>`;
  const cv = document.getElementById('cv'), g = cv.getContext('2d');
  const platUnder = x => Lc.plat.find(p => x >= p[0] && x <= p[0] + p[1]);
  function load() {
    Lc = LV[li]; X = 0; feet = GY; vy = 0; onP = Lc.plat[0]; inv = 0; fin = false; lastGround = { p: onP, X: 0 };
    document.getElementById('cl').innerHTML = zh('第' + (li + 1) + '關') + ' ' + zh(Lc.name);
    say(['按跳躍鍵,跳過火盆,穿過火圈', '走鋼索!跳過小猴子和斷掉的地方', '一顆一顆大球,跳過去,不要掉下去'][li]);
  }
  function respawn(back) {
    const p = lastGround.p; X = Math.max(p[0] + 40, lastGround.X - back); feet = GY + p[2]; vy = 0; onP = p; inv = 1.3; SND.soft();
  }
  const jump = () => { jumpReq = true; };
  cv.onpointerdown = e => { e.preventDefault(); jump(); };
  const keyH = e => { if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); jump(); } };
  addEventListener('keydown', keyH);
  function update(dt) {
    if (fin) return;
    X += Lc.v * dt; inv = Math.max(0, inv - dt);
    if (jumpReq && onP) { vy = -J0; onP = null; SND.pop(); } jumpReq = false;
    if (onP) {
      if (X + 12 < onP[0] || X - 12 > onP[0] + onP[1]) onP = null;     // 走出平台邊緣
      else { lastGround = { p: onP, X }; }
    }
    if (!onP) {
      const prev = feet; vy += G * dt; feet += vy * dt;
      if (vy >= 0) for (const p of Lc.plat) { const py = GY + p[2]; if (X + 14 > p[0] && X - 14 < p[0] + p[1] && prev <= py + 6 && feet >= py) { feet = py; vy = 0; onP = p; break; } }
      if (feet > H + 60) { toast('掉下去了!再試一次'); respawn(260); }
    } else feet = GY + onP[2];
    if (!inv) for (const [t, ox] of Lc.obs) {
      const p = platUnder(ox); if (!p) continue; const py = GY + p[2];
      if (t === 'hoop') { if (Math.abs(X - ox) < 12) { const cy = py - 118, top = feet - EH, bot = feet; if (!(bot < cy + 70 && top > cy - 70)) { toast('哎呀!碰到火圈了'); respawn(Math.max(0, X - ox + 300)); break; } } }
      else if (Math.abs(X - ox) < 14 + 20 && feet > py - 52) { toast(t === 'pot' ? '哎呀!碰到火盆了' : '哎呀!碰到小猴子了'); respawn(Math.max(0, X - ox + 300)); break; }
    }
    if (X >= Lc.len) {
      fin = true; SND.ok(); li++;
      if (li >= LV.length) { toast('馬戲團表演大成功!🎉'); done(); }
      else { saveResume({ li }); toast('過關了!下一關更難'); setTimeout(() => { if (!stopped) load(); }, 1500); }
    }
  }
  function render(now) {
    g.clearRect(0, 0, W, H);
    const sk = g.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, '#ffd6e0'); sk.addColorStop(1, '#fff3d6'); g.fillStyle = sk; g.fillRect(0, 0, W, H);
    const bx = -((X * .25) % 160);      // 遠處的帳篷旗子,慢慢往後移
    for (let i = -1; i < 9; i++) { g.fillStyle = i % 2 ? '#ef5350' : '#fff'; g.beginPath(); g.moveTo(bx + i * 160, 0); g.lineTo(bx + i * 160 + 160, 0); g.lineTo(bx + i * 160 + 80, 190); g.closePath(); g.fill(); }
    g.fillStyle = '#fff3d6'; g.fillRect(0, 190, W, 40);
    g.font = '30px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < 12; i++) g.fillText(['🎈', '🎪', '🎠', '🤡'][i % 4], ((i * 190 - X * .5) % 2300 + 2300) % 2300 - 120, 250 + (i % 3) * 18);
    const sx = wx => SX + (wx - X);
    // 地面 / 鋼索 / 大球
    Lc.plat.forEach(p => {
      const x0 = sx(p[0]), x1 = sx(p[0] + p[1]), y = GY + p[2]; if (x1 < -200 || x0 > W + 200) return;
      if (li === 0) { g.fillStyle = '#e8c07a'; g.fillRect(x0, y + 50, x1 - x0, H); g.fillStyle = '#d9a95a'; g.fillRect(x0, y + 50, x1 - x0, 10); }
      else if (li === 1) { g.strokeStyle = '#5d4037'; g.lineWidth = 5; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); g.fillStyle = '#8d6e63'; g.fillRect(x0 - 5, y, 10, 200); g.fillRect(x1 - 5, y, 10, 200); }
      else { const r = p[1] / 2; g.fillStyle = '#ef5350'; g.beginPath(); g.arc((x0 + x1) / 2, y + r, r, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc((x0 + x1) / 2, y + r, r, Math.PI * 1.1 + now / 400, Math.PI * 1.5 + now / 400); g.lineTo((x0 + x1) / 2, y + r); g.fill(); g.strokeStyle = '#b71c1c'; g.lineWidth = 3; g.beginPath(); g.arc((x0 + x1) / 2, y + r, r, 0, 7); g.stroke(); }
    });
    // 障礙
    Lc.obs.forEach(([t, ox]) => {
      const p = platUnder(ox); if (!p) return; const py = GY + p[2], x = sx(ox); if (x < -80 || x > W + 80) return;
      if (t === 'pot') { g.font = '60px serif'; g.fillText('🔥', x, py - 26); g.fillStyle = '#6d4c41'; g.fillRect(x - 22, py - 14, 44, 14); }
      else if (t === 'monkey') { g.font = '56px serif'; g.fillText('🐒', x, py - 28 - Math.abs(Math.sin(now / 220)) * 8); }
      else { const cy = py - 118; g.strokeStyle = '#ff7043'; g.lineWidth = 12; g.beginPath(); g.ellipse(x, cy, 18, 100, 0, 0, 7); g.stroke(); g.strokeStyle = '#ffd54f'; g.lineWidth = 5; g.beginPath(); g.ellipse(x, cy, 18, 100, 0, 0, 7); g.stroke(); g.font = '34px serif'; g.fillText('🔥', x, cy - 104); g.fillText('🔥', x, cy + 104); }
    });
    g.font = '60px serif'; g.fillText('🏁', sx(Lc.len), GY - 30);
    // 小鰻(騎在獅子上 / 走鋼索 / 站在大球上)
    g.save(); g.translate(SX, feet);
    if (Lc.ride) { g.font = '82px serif'; g.fillText(Lc.ride, 0, 34); }
    if (inv && Math.floor(now / 120) % 2) g.globalAlpha = .45;
    g.rotate(onP ? Math.sin(now / 150) * .04 : Math.max(-.25, Math.min(.25, vy / 4000)));
    if (imgReady(eelIm)) g.drawImage(eelIm, -EW / 2, -EH + 6, EW, EH); else { g.fillStyle = '#ffa23a'; g.fillRect(-EW / 2, -EH, EW, EH); }
    g.restore();
    g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(312, 14, 400, 16); g.fillStyle = '#43a047'; g.fillRect(312, 14, 400 * Math.min(1, X / Lc.len), 16); g.strokeStyle = '#6b5a3a'; g.lineWidth = 3; g.strokeRect(312, 14, 400, 16);
  }
  const loop = now => { const dt = Math.min(.04, (now - (last || now)) / 1000); last = now; update(dt); render(now); if (!stopped) raf = requestAnimationFrame(loop); };
  const jb = put(play, btn('⬆️ 跳!', 380, 610, jump, 'go big', 260)); jb.style.zIndex = 5;
  load(); raf = requestAnimationFrame(loop);
  window.__circus = { get X() { return X; }, get li() { return li; }, get Lc() { return Lc; }, jump, skip() { X = Lc.len + 1; }, update, get feet() { return feet; } };
  return { stop() { stopped = true; cancelAnimationFrame(raf); removeEventListener('keydown', keyH); }, hint() { say('看到火盆或火圈,要在前面按跳躍鍵'); toast('看到火盆,提早按跳!'); } };
};

/* ===== 每個景點都可能玩到所有出門冒險的小遊戲 =====
   第一次來:先玩這個景點的特色小遊戲;之後優先玩還沒玩過的,都玩過了就隨機。 */
const ALLG = ['diff', 'quiz', 'lock', 'bridge', 'ferry', 'race'];      // 出門冒險的小遊戲(迷宮、接星星、馬戲團放在主畫面的「玩耍」)
LOCS.forEach(l => { const f = (l.games || []).find(x => ALLG.includes(x)) || 'diff'; l.games = [f, ...ALLG.filter(x => x !== f)]; });

// 口頭禪裡比較少見的字,補上注音
const ZEXTRA = { 啾: 'ㄐㄧㄡ', 嘰: 'ㄐㄧ', 喳: 'ㄔㄚ', 叩: 'ㄎㄡˋ', 咻: 'ㄒㄧㄡ', 嘎: 'ㄍㄚ', 咕: 'ㄍㄨ', 吱: 'ㄓ', 閃: 'ㄕㄢˇ', 哞: 'ㄇㄡ', 嗯: 'ㄣ', 嚼: 'ㄐㄧㄠˊ', 呼: 'ㄏㄨ', 呱: 'ㄍㄨㄚ', 喀: 'ㄎㄚ', 喵: 'ㄇㄧㄠ', 嘿: 'ㄏㄟ', 哈: 'ㄏㄚ', 哼: 'ㄏㄥ', 噗: 'ㄆㄨ', 嚕: 'ㄌㄨ', 嗖: 'ㄙㄡ', 噓: 'ㄒㄩ', 啦: '˙ㄌㄚ', 喔: 'ㄛ', 跳: 'ㄊㄧㄠˋ', 呦: 'ㄧㄡ', 囉: '˙ㄌㄨㄛ', 慢: 'ㄇㄢˋ', 來: 'ㄌㄞˊ', 那: 'ㄋㄚˋ', 個: '˙ㄍㄜ' };
Object.keys(ZEXTRA).forEach(c => { if (!Zmap[c]) Zmap[c] = ZEXTRA[c]; });
