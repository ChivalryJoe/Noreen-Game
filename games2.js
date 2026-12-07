'use strict';
/* ===== 小遊戲(主角都是小朋友現在扮演的鰻)=====
   畫線保護(500 關,物理)、迷宮(50 關)、接星星(自選時間);難度由設定裡的 S.settings.level(0 簡單、1 普通、2 困難)決定 */

const BONUS = { n: 0 };            // 接星星得到的額外食材份數(過關領獎時加上)
const pickN = (n, max, min = 1) => shuffle(Array.from({ length: max - min + 1 }, (_, i) => i + min)).slice(0, n).sort((a, b) => a - b);   // 從 min~max 隨機取 n 關,由易到難
const LV = (a, b, c) => [a, b, c][lvl()];   // 依難度設定取值:簡單、普通、困難

// 目前扮演的鰻(含衣服),縮小成圖片,畫在 canvas 上
function eelImage(h = 80) {
  const e = S.eels[S.active], w = Math.round(h / 1.8);
  const svg = eelSVG(S.active, e.outfit, w).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace('<g class="ol">', '<g fill="none" stroke="none">');   // 圖片裡讀不到網頁樣式,外框要直接寫成不填色
  const im = new Image(w, Math.round(w * 1.8)); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  return im;
}
const imgReady = im => im && im.complete && im.naturalWidth > 0;
// 鰻的圖片還沒載入、或這台裝置畫不出來時,改用 canvas 直接畫一隻縮小的鰻(底部中心 x,y;高 h),不要變成色塊
function miniEel(g, x, y, h) {
  const w = h / 1.8, orange = S.active === 'a', top = y - h;
  g.save(); g.lineWidth = Math.max(2, h / 28); g.strokeStyle = '#d9cdb8';
  g.beginPath(); g.moveTo(x - w * .4, y); g.lineTo(x - w * .4, top + w * .5); g.arc(x, top + w * .5, w * .4, Math.PI, 0); g.lineTo(x + w * .4, y); g.closePath();
  g.fillStyle = '#fffdf6'; g.fill(); g.save(); g.clip();
  if (orange) { g.fillStyle = '#ffa23a'; g.fillRect(x - w, top, w * 2, h * .3); [.5, .64, .82].forEach(f => g.fillRect(x - w, top + h * f, w * 2, h * .08)); }
  else { g.fillStyle = '#4a3826'; [[.12, .25, .1], [.45, .62, .08], [.6, .4, .09], [.8, .55, .1]].forEach(([fy, fx, fr]) => { g.beginPath(); g.arc(x - w * .4 + w * .8 * fx, top + h * fy, h * fr * .6, 0, 7); g.fill(); }); }
  g.restore(); g.stroke();
  const ex = x + w * .12, ey = top + w * .55;
  g.fillStyle = orange ? '#fff' : '#ffd400'; g.beginPath(); g.arc(ex, ey, w * .17, 0, 7); g.fill();
  g.fillStyle = '#4a3826'; g.beginPath(); g.arc(ex, ey, w * .11, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + w * .04, ey - w * .04, w * .04, 0, 7); g.fill();
  g.strokeStyle = '#4a3826'; g.lineWidth = Math.max(1.5, h / 40); g.beginPath(); g.arc(x + w * .1, top + w * .85, w * .12, .2, Math.PI - .2); g.stroke();
  g.restore();
}

/* ===== 畫線保護:500 個關卡(核心在 bee.js)。放出蜜蜂後,畫的線會受重力掉下來,蜜蜂、石頭、荊棘、風、地形都會互動 ===== */
GAMES.bridge = (play, done, loc, Ls) => {
  const RS = loadResume(), fixed = Ls.map(s => s.n).filter(Boolean);      // 小遊戲頁:玩關卡表指定的那一關(levels.js);出門冒險:沿用 S.bee 一路往上
  const STEP = 5, nx = () => (S.bee || 0) ? S.bee + STEP : 1;      // 關卡沒有上限:每過一關,下一關的編號 +5(地形、蜜蜂、機關都明顯變多變強)
  const lvls = RS ? RS.lv : fixed.length ? fixed : [nx(), nx() + STEP, nx() + 2 * STEP];
  let si = RS ? RS.si : 0, L = bridgeLevel(lvls[si]), drawn = [], cur = null, ink = 0, W, phase = 'draw', sad = 0, stopped = false, raf, fails = 0, acc = 0, last = 0, t0 = 0;
  const eelIm = eelImage(64), inkFor = L => Math.round(L.hut * Math.max(1.2, ((L.dn || L.n) <= BN ? 3.2 - 1.4 * L.n / BN : Math.max(1.25, 1.8 - (L.dn - BN) * .0008)) + LV(.6, 0, -.4))), kSp = () => LV(.88, 1, 1.12);
  play.innerHTML = `<canvas id="cv" width="${BW}" height="${BH}" style="position:absolute;left:0;top:40px;touch-action:none"></canvas>
    <div class="say" id="inkbar" style="left:20px;top:0;font-size:22px;padding:0 20px;z-index:3"></div>`;
  const cv = document.getElementById('cv'), g = hidpi(cv, BW, BH);
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * BW / r.width, (e.clientY - r.top) * BH / r.height]; };
  const world = () => bWorld(L, drawn, kSp(), 0);
  function showInk() { const n = Math.max(0, Math.round(ink / inkFor(L) * 12)); document.getElementById('inkbar').innerHTML = (fixed.length ? (lvls.length > 1 ? zh('第' + (si + 1) + '輪') + ' / ' + lvls.length : '') : zh('第' + (Math.floor(((L.dn || L.n) - 1) / STEP) + 1) + '關')) + ' ' + zh('墨水') + ' ' + '▮'.repeat(n) + '▯'.repeat(12 - n); }
  function reset(keepLines) { phase = 'draw'; if (!keepLines) { drawn = []; ink = inkFor(L); } W = world(); showInk(); }
  cv.onpointerdown = e => { if (phase !== 'draw') return; try { cv.setPointerCapture(e.pointerId); } catch (x) { } cur = [pos(e)]; };
  cv.onpointermove = e => {
    if (!cur) return; const p = pos(e), q = cur[cur.length - 1], d = Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (d < 8 || ink < d) return; ink -= d; cur.push(p); showInk();
  };
  cv.onpointerup = cv.onpointercancel = () => { if (cur && cur.length > 1) { drawn.push(cur); W.bodies.push(bStroke(cur)); } cur = null; };
  function start() { if (phase !== 'draw') return; if (cur) { if (cur.length > 1) { drawn.push(cur); } cur = null; } phase = 'run'; W = world(); acc = 0; last = performance.now(); SND.bird(); say('蜜蜂來了!'); }
  function lose(now) {
    phase = 'draw'; sad = now + 1400; SND.soft(); fails++; perfMiss();
    if (fails >= 10) {      // 同一關失敗 10 次:換一個隨機、不會更難的關卡
      const cands = [1, 2, 3].map(k => lvls[si] - k * STEP).filter(x => x >= 1 && !lvls.includes(x));
      const nl = cands.length ? rand(cands) : Math.max(1, lvls[si] - 1); lvls[si] = nl; L = bridgeLevel(nl); fails = 0; saveResume({ lv: lvls, si });
      toast('這一關有一點難,幫你換一關試試看!', 2600); say('這一關有一點難,幫你換一關試試看'); reset(false); return;
    }
    toast(W.lostBy === 'rock' ? '哎呀,石頭砸到小鰻了!改一改再試試' : '哎呀,被叮到了!改一改再試試'); say(W.lostBy === 'rock' ? '哎呀,石頭砸到小鰻了,改一改再試試' : '哎呀,被叮到了,改一改再試試'); W = world();
  }
  function win() {
    phase = 'won'; SND.ok(); if (!fixed.length) { S.bee = Math.max(S.bee || 0, L.dn || L.n); save(); } si++;
    if (si >= lvls.length) { toast(lvls.length > 1 ? '三關全部通過!蜜蜂都回家了' : '撐住了!蜜蜂都回家了'); done(); }
    else { saveResume({ lv: lvls, si }); fails = 0; toast(W.kills ? '過關!還擊退了 ' + W.kills + ' 隻蜜蜂,下一關更難' : '撐住了!蜜蜂回家了,下一關更難'); setTimeout(() => { if (!stopped) { L = bridgeLevel(lvls[si]); reset(false); } }, 1500); }
  }
  function render(now) {
    g.clearRect(0, 0, BW, BH);
    const sky = g.createLinearGradient(0, 0, 0, BH); sky.addColorStop(0, '#9edcff'); sky.addColorStop(1, '#e9f9ff'); g.fillStyle = sky; g.fillRect(0, 0, BW, BH);
    L.winds.forEach(z => {      // 風區:淡藍色方塊,上面的小箭頭順著風向飄
      g.fillStyle = 'rgba(120,190,255,.18)'; g.fillRect(z[0], z[1], z[2], z[3]); g.strokeStyle = 'rgba(70,140,220,.5)'; g.lineWidth = 3; g.lineCap = 'round';
      const m = Math.hypot(z[4], z[5]) || 1, ux = z[4] / m, uy = z[5] / m;
      for (let i = 0; i < 6; i++) { const f = ((now / 900 + i / 6) % 1), x = z[0] + ((i * 53 + f * z[2] * ux * 1) % z[2] + z[2]) % z[2], y = z[1] + ((i * 71 + f * z[3] * uy) % z[3] + z[3]) % z[3]; g.beginPath(); g.moveTo(x - ux * 14, y - uy * 14); g.lineTo(x + ux * 14, y + uy * 14); g.stroke(); }
    });
    L.solids.forEach(s => { g.fillStyle = '#b58a5a'; g.fillRect(s[0], s[1], s[2], s[3]); g.fillStyle = '#8fd070'; g.fillRect(s[0], s[1], s[2], Math.min(10, s[3])); g.strokeStyle = '#7a5a34'; g.lineWidth = 2; g.strokeRect(s[0], s[1], s[2], s[3]); });
    L.thorns.forEach(s => {      // 荊棘:深綠色底配尖刺
      g.fillStyle = '#2f7a3a'; g.fillRect(s[0], s[1], s[2], s[3]); g.fillStyle = '#c0392b'; const down = s[1] === 0;
      for (let x = s[0]; x < s[0] + s[2] - 6; x += 12) { g.beginPath(); if (down) { g.moveTo(x, s[1] + s[3]); g.lineTo(x + 12, s[1] + s[3]); g.lineTo(x + 6, s[1] + s[3] + 14); } else { g.moveTo(x, s[1]); g.lineTo(x + 12, s[1]); g.lineTo(x + 6, s[1] - 14); } g.fill(); }
    });
    L.hives.forEach(h => { g.fillStyle = '#e2a73c'; g.beginPath(); g.ellipse(h[0], h[1], 34, 30, 0, 0, 7); g.fill(); g.strokeStyle = '#a8741f'; g.lineWidth = 4; [-12, 0, 12].forEach(o => { g.beginPath(); g.ellipse(h[0], h[1] + o, 32 - Math.abs(o), 6, 0, 0, 7); g.stroke(); }); g.fillStyle = '#5a3a12'; g.beginPath(); g.arc(h[0], h[1] + 8, 7, 0, 7); g.fill(); });
    // 石頭
    W.bodies.forEach(b => { if (b.k !== 'r') return; g.save(); g.translate(b.x, b.y); g.rotate(b.a); const gr = g.createRadialGradient(-b.r / 3, -b.r / 3, 2, 0, 0, b.r); gr.addColorStop(0, '#b9b9c2'); gr.addColorStop(1, '#6f6f7a'); g.fillStyle = gr; g.strokeStyle = '#4b4b55'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, b.r, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-b.r * .5, -b.r * .1); g.lineTo(0, b.r * .1); g.lineTo(b.r * .3, -b.r * .4); g.stroke(); g.restore(); });
    // 線:放蜜蜂後會受重力掉下來,畫的是剛體目前的位置
    g.strokeStyle = '#7b4a1f'; g.lineWidth = LW * 2; g.lineCap = 'round'; g.lineJoin = 'round';
    [...W.bodies.filter(b => b.k === 's').map(b => b.wp), ...(cur ? [cur] : [])].forEach(pl => { g.beginPath(); g.moveTo(pl[0][0], pl[0][1]); pl.slice(1).forEach(p => g.lineTo(p[0], p[1])); g.stroke(); });
    // 被保護的小鰻(縮小的、現在扮演的鰻)
    const ew = 36, eh = 64, near = W.bees.some(b => !b.dead && now && Math.hypot(b.x - L.ex, b.y - L.ey + 32) < 150 && (phase === 'run'));
    if (imgReady(eelIm)) g.drawImage(eelIm, L.ex - ew / 2, L.ey - eh, ew, eh); else miniEel(g, L.ex, L.ey, eh);
    g.font = '22px serif'; g.textAlign = 'center'; if (now < sad) g.fillText('😢', L.ex, L.ey - eh - 6); else if (near) g.fillText('😨', L.ex, L.ey - eh - 6);
    g.font = '26px serif'; g.textBaseline = 'middle';
    W.bees.forEach(b => {
      if (b.dead || (phase === 'run' && W.t < b.rel)) return;
      const wob = phase === 'draw' ? Math.sin(now / 200 + b.ph) * 4 : 0;
      if (b.hornet) { g.font = '34px serif'; g.fillText('🐝', b.x + wob, b.y); g.strokeStyle = '#d32f2f'; g.lineWidth = 3; g.beginPath(); g.arc(b.x + wob, b.y, 17, 0, 7); g.stroke(); g.font = '26px serif'; }
      else g.fillText('🐝', b.x + wob, b.y + (phase === 'draw' ? Math.cos(now / 240 + b.ph) * 3 : 0));
      if (b.dz) g.fillText('💫', b.x, b.y - 18);
    });
    W.puffs.forEach(p => { const a = (W.t - p[2]) / 600; if (a < 1) { g.globalAlpha = 1 - a; g.fillText('💥', p[0], p[1] - a * 20); g.globalAlpha = 1; } });
    if (phase === 'run') { const f = Math.min(1, W.t / (L.time * 1000)); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(312, 14, 400, 18); g.fillStyle = '#43a047'; g.fillRect(312, 14, 400 * f, 18); g.strokeStyle = '#6b5a3a'; g.lineWidth = 3; g.strokeRect(312, 14, 400, 18); if (W.kills) { g.fillStyle = '#6b5a3a'; g.textAlign = 'left'; g.fillText('💥×' + W.kills, 730, 24); g.textAlign = 'center'; } }
  }
  const loop = now => {
    if (phase === 'run') {
      acc += Math.min(50, now - last); last = now; W.dizzy = zapped() ? 1 : 0;
      while (acc >= 1000 / 60 && phase === 'run') { acc -= 1000 / 60; bStep(W); if (W.lost) { lose(now); } else if (W.won) win(); }
    }
    render(now); if (!stopped) raf = requestAnimationFrame(loop);
  };
  put(play, btn('🐝 放蜜蜂', 540, 600, start, 'go'));
  put(play, btn('↺ 重畫', 790, 600, () => { if (phase === 'draw') reset(false); }, ''));
  reset(false); raf = requestAnimationFrame(loop);
  if (L.n < 40) toast('放出蜜蜂以後,畫的線會受重力掉下來喔!', 4200);
  say('小蜜蜂想找蜂蜜!用手指畫線,保護小鰻。放出蜜蜂以後,線會掉下來,蜜蜂、石頭和荊棘都會互動。撐到時間結束就過關');
  window.__bridge = { lvls, get L() { return L; }, get W() { return W; }, get fails() { return fails; }, get si() { return si; }, get phase() { return phase; }, start, get drawn() { return drawn; }, addLine: pl => { drawn.push(pl); W.bodies.push(bStroke(pl)); } };
  return {
    stop() { stopped = true; cancelAnimationFrame(raf); },
    hint() { say('畫一個像小屋的形狀,蓋住小鰻,蜜蜂就叮不到了'); toast('畫一個像小屋的形狀蓋住小鰻'); }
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
GAMES.maze = (play, done, loc, Ls) => {
  const RS = loadResume(); let si = RS ? Math.min(RS.si || 0, Ls.length - 1) : 0, sp, M, ox, oy, rects, ex, ey, r, drag = null, off = [0, 0], stopped = false, raf, hintUntil = 0, won = false;
  // 計分:走過的格子數 vs 最少要走的格子數,每用一次提示扣一點;好幾關時平均
  const scs = RS ? RS.scs || [] : []; let seen, best, hints, items, door, cur, warp, wcool, warn = 0;
  const W = 1024, H = 540, T = 6, eelIm = eelImage(80), DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  play.innerHTML = `<canvas id="cv" width="${W}" height="${H}" style="position:absolute;left:0;top:40px;touch-action:none"></canvas><div class="say" id="mz" style="left:20px;top:0;font-size:22px;padding:0 20px;z-index:3"></div>`;
  const cv = document.getElementById('cv'), g = hidpi(cv, W, H);
  const pos = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height]; };
  const cc = (c, rr) => [ox + (c + .5) * M.cell, oy + (rr + .5) * M.cell], same = (a, b) => a[0] === b[0] && a[1] === b[1];
  const cellOf = () => [Math.max(0, Math.min(M.cols - 1, Math.floor((ex - ox) / M.cell))), Math.max(0, Math.min(M.rows - 1, Math.floor((ey - oy) / M.cell)))];
  const can = (c, rr, dx, dy) => { const nc = c + dx, nr = rr + dy; return nc >= 0 && nr >= 0 && nc < M.cols && nr < M.rows && (dx === 1 ? !M.V[rr][c] : dx === -1 ? !M.V[rr][c - 1] : dy === 1 ? !M.Hh[rr][c] : !M.Hh[rr - 1][c]); };
  const near = (p, k = .4) => { const [x, y] = cc(...p); return Math.hypot(ex - x, ey - y) < M.cell * k + r; };
  function route(from, to, useDoor = true) {      // 最短路線(一格一格);鎖著的門走不過去,漩渦可以直接跳到另一個漩渦
    const prev = { [from]: null }, q = [from];
    for (let i = 0; i < q.length && !same(q[i], to); i++) {
      const [c, rr] = q[i], nb = DIRS.filter(([dx, dy]) => can(c, rr, dx, dy)).map(([dx, dy]) => [c + dx, rr + dy]);
      if (warp) warp.forEach((w, k) => { if (same(w, q[i])) nb.push(warp[1 - k]); });
      nb.forEach(p => { if (prev[p] !== undefined || (useDoor && door && !door.open && same(p, door.c))) return; prev[p] = q[i]; q.push(p); });
    }
    if (prev[to] === undefined) return [];
    const out = []; for (let p = to; p; p = prev[p]) out.push(p); return out.reverse();
  }
  function target() {      // 下一個要去的地方:最近的貝殼或鑰匙,都拿到了才是星星
    const here = cellOf(), opts = items.filter(it => !it.got).map(it => it.c).concat(door && !door.open ? [door.k] : []);
    const rs = opts.map(c => route(here, c)).filter(p => p.length).sort((a, b) => a.length - b.length);
    return rs.length ? rs[0] : route(here, M.goal);
  }
  function load() {
    sp = Ls[si] || {}; M = mazeLevel(sp.n || 1); ox = (W - M.cols * M.cell) / 2; oy = (H - M.rows * M.cell) / 2; r = Math.max(9, M.cell * .27);
    rects = [[ox - T / 2, oy - T / 2, M.cols * M.cell + T, T], [ox - T / 2, oy + M.rows * M.cell - T / 2, M.cols * M.cell + T, T], [ox - T / 2, oy - T / 2, T, M.rows * M.cell + T], [ox + M.cols * M.cell - T / 2, oy - T / 2, T, M.rows * M.cell + T]];
    for (let rr = 0; rr < M.rows; rr++) for (let c = 0; c < M.cols; c++) {
      if (c < M.cols - 1 && M.V[rr][c]) rects.push([ox + (c + 1) * M.cell - T / 2, oy + rr * M.cell - T / 2, T, M.cell + T]);
      if (rr < M.rows - 1 && M.Hh[rr][c]) rects.push([ox + c * M.cell - T / 2, oy + (rr + 1) * M.cell - T / 2, M.cell + T, T]);
    }
    // 這一關的機關:放在「不是起點、終點、正確路線」的格子,死路優先(要繞進去才拿得到)
    items = []; door = null; cur = {}; warp = null; wcool = false;
    const sol = route(M.start, M.goal), onSol = new Set(sol.map(String)), used = new Set([M.start + '', M.goal + '']), cells = [];
    for (let rr = 0; rr < M.rows; rr++) for (let c = 0; c < M.cols; c++) cells.push([c, rr]);
    const deg = p => DIRS.filter(([dx, dy]) => can(p[0], p[1], dx, dy)).length, free = p => !onSol.has(p + '') && !used.has(p + '');
    const take = list => { const p = list.find(x => !used.has(x + '')); if (p) used.add(p + ''); return p; };
    const spots = () => shuffle(cells.filter(p => free(p) && deg(p) === 1)).concat(shuffle(cells.filter(free)));
    if (sp.key && sol.length > 4) {      // 鑰匙門:門在正確路線上,鑰匙在門前面那一側的死路
      door = { c: sol[Math.floor(sol.length * .6)], open: false }; used.add(door.c + '');
      door.k = take(spots().filter(p => route(M.start, p).length));
      if (door.k) { const [x, y] = [ox + door.c[0] * M.cell, oy + door.c[1] * M.cell]; door.rect = [x + 3, y + 3, M.cell - 6, M.cell - 6]; rects.push(door.rect); } else door = null;
    }
    for (let k = 0; k < (sp.sh || 0); k++) { const p = take(spots()); if (p) items.push({ c: p }); }
    if (sp.wp && sol.length > 6) {      // 漩渦:一個在路線前段,另一個在遠處(有門時只放在門前面那一側,不能繞過門)
      const a = sol[Math.max(1, Math.floor(sol.length * .25))]; used.add(a + '');
      const cand = cells.filter(p => free(p) && (!door || route(M.start, p).length)).sort((p, q) => route(a, q, false).length - route(a, p, false).length);
      const b = take(cand.slice(0, 4).concat(door ? [] : sol.slice(Math.floor(sol.length * .7), -1)));
      if (b) warp = [a, b];
    }
    for (let k = 0; k < (sp.cur || 0); k++) {      // 水流:一半順著正確路線(幫忙往前),一半在岔路上
      const onPath = k % 2 === 0, i = rnd(1, Math.max(1, sol.length - 3)), p = onPath ? sol[i] : take(spots());
      if (!p || cur[p] || (onPath && (!sol[i + 1] || used.has(p + '')))) continue;
      const d = onPath ? [sol[i + 1][0] - p[0], sol[i + 1][1] - p[1]] : rand(DIRS.filter(([dx, dy]) => can(p[0], p[1], dx, dy)) || [[1, 0]]);
      if (d) cur[p] = d;
    }
    [ex, ey] = cc(...M.start); won = false; drag = null; hintUntil = 0;
    // 最少要走的格子:起點 → 每個貝殼、鑰匙(每次去最近的)→ 星星
    const stops = items.map(it => it.c).concat(door ? [door.k] : []), uni = new Set([M.start + '']); let at = M.start;
    while (stops.length) { stops.sort((p, q) => route(at, p, false).length - route(at, q, false).length); const s = stops.shift(); route(at, s, false).forEach(p => uni.add(p + '')); at = s; }
    route(at, M.goal, false).forEach(p => uni.add(p + '')); best = uni.size;
    seen = new Set([M.start + '']); hints = 0;
    document.getElementById('mz').innerHTML = (Ls.length > 1 ? zh('第' + (si + 1) + '輪') + ' / ' + Ls.length + ' ' : '') + zh(sp.t ? '🆕 ' + sp.t : '把小鰻拖到星星那裡');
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
  cv.onpointerdown = e => { if (won) return; try { cv.setPointerCapture(e.pointerId); } catch (x) { } const p = pos(e); drag = p; off = Math.hypot(p[0] - ex, p[1] - ey) < r * 2.4 ? [p[0] - ex, p[1] - ey] : [0, 0]; };
  cv.onpointermove = e => { if (drag) drag = pos(e); };
  cv.onpointerup = cv.onpointercancel = () => { drag = null; };
  const emo = (e, p, s, a = 1) => { const [x, y] = cc(...p); g.globalAlpha = a; g.font = Math.floor(M.cell * s) + 'px serif'; g.fillText(e, x, y); g.globalAlpha = 1; };
  function render(now) {
    g.clearRect(0, 0, W, H); g.fillStyle = '#e8f7d8'; g.fillRect(0, 0, W, H);
    for (let rr = 0; rr < M.rows; rr++) for (let c = 0; c < M.cols; c++) { g.fillStyle = (c + rr) % 2 ? '#f6fbe9' : '#fffdf2'; g.fillRect(ox + c * M.cell, oy + rr * M.cell, M.cell, M.cell); }
    Object.keys(cur).forEach(k => {      // 水流:淡藍色的格子,箭頭往水流的方向動
      const [c, rr] = k.split(',').map(Number), [dx, dy] = cur[k], [x, y] = cc(c, rr), f = (now / 700) % 1, L = M.cell * .3;
      g.fillStyle = 'rgba(90,170,255,.28)'; g.fillRect(ox + c * M.cell, oy + rr * M.cell, M.cell, M.cell);
      g.strokeStyle = 'rgba(30,110,220,.8)'; g.lineWidth = Math.max(3, M.cell * .08); g.lineCap = 'round';
      const bx = x + dx * (f - .5) * L, by = y + dy * (f - .5) * L; g.beginPath(); g.moveTo(bx - dx * L, by - dy * L); g.lineTo(bx + dx * L * .6, by + dy * L * .6); g.moveTo(bx + dx * L * .6 - dy * L * .4 - dx * L * .4, by + dy * L * .6 + dx * L * .4 - dy * L * .4); g.lineTo(bx + dx * L * .6, by + dy * L * .6); g.lineTo(bx + dx * L * .6 + dy * L * .4 - dx * L * .4, by + dy * L * .6 - dx * L * .4 - dy * L * .4); g.stroke();
    });
    g.fillStyle = '#c4ecb0'; const [sx, sy] = cc(...M.start); g.beginPath(); g.arc(sx, sy, M.cell * .35, 0, 7); g.fill();
    g.strokeStyle = '#8d6e63'; g.lineWidth = T; g.lineCap = 'round'; g.beginPath();
    rects.forEach(s => { if (door && s === door.rect) return; if (s[2] > s[3]) { g.moveTo(s[0] + T / 2, s[1] + T / 2); g.lineTo(s[0] + s[2] - T / 2, s[1] + T / 2); } else { g.moveTo(s[0] + T / 2, s[1] + T / 2); g.lineTo(s[0] + T / 2, s[1] + s[3] - T / 2); } });
    g.stroke();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if (door && !door.open) { const s = door.rect; g.fillStyle = '#a0522d'; g.fillRect(s[0], s[1], s[2], s[3]); emo('🔒', door.c, .5); emo('🔑', door.k, .6); }
    items.forEach(it => { if (!it.got) emo('🐚', it.c, .6); });
    if (warp) warp.forEach(w => { const [x, y] = cc(...w); g.save(); g.translate(x, y); g.rotate(now / 300); g.font = Math.floor(M.cell * .7) + 'px serif'; g.fillText('🌀', 0, 0); g.restore(); });
    if (now < hintUntil) { g.strokeStyle = 'rgba(255,176,46,.9)'; g.lineWidth = Math.max(4, M.cell * .12); g.setLineDash([8, 10]); g.beginPath(); target().forEach(([c, rr], i) => { const [x, y] = cc(c, rr); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); g.setLineDash([]); }
    const left = items.filter(it => !it.got).length, [gx, gy] = cc(...M.goal);
    const star = () => { g.globalAlpha = left ? .35 : 1; g.font = Math.floor(M.cell * .75) + 'px serif'; g.fillText('⭐', gx, gy + Math.sin(now / 250) * 3); g.globalAlpha = 1; };
    star();
    const eh = Math.min(M.cell * 1.3, 130), ew = eh / 1.8;
    if (imgReady(eelIm)) g.drawImage(eelIm, ex - ew / 2, ey - eh / 2, ew, eh); else miniEel(g, ex, ey + eh / 2, eh);
    if (sp.dark) {      // 黑暗迷宮:只看得到小鰻身邊;星星和貝殼會發光
      g.save(); g.fillStyle = 'rgba(12,16,40,.94)'; g.beginPath(); g.rect(0, 0, W, H); g.arc(ex, ey, Math.max(90, M.cell * 1.7), 0, Math.PI * 2, true); g.fill('evenodd'); g.restore();
      g.shadowColor = '#ffe27a'; g.shadowBlur = 18; star(); items.forEach(it => { if (!it.got) emo('🐚', it.c, .6, .8); }); g.shadowBlur = 0;
    }
  }
  const loop = now => {
    if (!won && drag) move(drag[0] - off[0], drag[1] - off[1]);
    if (!won && !drag) { const d = cur[cellOf()]; if (d) move(ex + d[0] * 3.2, ey + d[1] * 3.2); }      // 水流:放開手指就會被沖著走
    if (!won && M) {
      seen.add(cellOf() + '');
      items.forEach(it => { if (!it.got && near(it.c)) { it.got = 1; SND.pop(); toast('🐚 撿到貝殼 ' + items.filter(x => x.got).length + ' / ' + items.length); } });
      if (door && !door.open && near(door.k)) { door.open = true; rects = rects.filter(x => x !== door.rect); SND.ok(); toast('🔑 拿到鑰匙,門打開了!'); }
      if (warp) { const k = warp.findIndex(w => same(w, cellOf())); if (k < 0) wcool = false; else if (!wcool && near(warp[k], .3)) { [ex, ey] = cc(...warp[1 - k]); wcool = true; drag = null; SND.pop(); toast('🌀 咻!從另一個漩渦冒出來了'); } }
      if (near(M.goal, .22)) {
        const left = items.filter(it => !it.got).length;
        if (left) { if (now > warn) { warn = now + 2500; SND.soft(); toast('還有 ' + left + ' 個貝殼沒撿到,星星還沒亮喔'); } }
        else {
          won = true; SND.ok(); si++; seen.add(M.goal + ''); scs.push(Math.max(0, Math.min(1, best / seen.size) - hints * .15));
          if (si >= Ls.length) { toast(Ls.length > 1 ? '迷宮都走出來了!' : '找到星星了!'); done({ sc: scs.reduce((a, b) => a + b, 0) / scs.length }); }
          else { saveResume({ si, scs }); toast('找到星星了!下一個迷宮更大喔'); setTimeout(() => !stopped && load(), 1300); }
        }
      }
    }
    render(now); if (!stopped) raf = requestAnimationFrame(loop);
  };
  load(); raf = requestAnimationFrame(loop);
  say('用手指拖著小鰻走迷宮,不可以穿過牆壁,走到星星那裡就過關');
  window.__maze = { get M() { return M; }, get pos() { return [ex, ey]; }, get walls() { return rects; }, set pos(p) { [ex, ey] = p; }, move, cc, path: target, route, get items() { return items; }, get door() { return door; }, get warp() { return warp; }, get cur() { return cur; }, get sp() { return sp; } };
  return { stop() { stopped = true; cancelAnimationFrame(raf); }, hint() { hintUntil = performance.now() + 2500; hints++; say('看看橘色的虛線,沿著它走'); } };
};

/* ===== 接星星:自己選時間,接到愈多星星,過關得到的食材愈多 ===== */
GAMES.stars = (play, done, loc, Ls) => {
  let stopped = false, raf, started = false;
  const W = 1024, H = 540, eelIm = eelImage(110), sp = Ls[0] || {}, gP = sp.g != null ? sp.g : .12, spP = sp.sp || 0, meP = sp.me || 0;
  const choose = () => {      // 玩耍:自己選時間;小遊戲頁:每一關的時間是固定的(關卡表的 T)
    play.innerHTML = `<div class="say" style="left:162px;top:60px;width:700px;text-align:center;font-size:36px;box-sizing:border-box">${zh('想接多久的星星?')}</div>
      <div class="say" style="left:162px;top:175px;width:700px;text-align:center;font-size:26px;box-sizing:border-box">${zh('接到愈多星星,得到的食材愈多喔!')}</div>`;
    [30, 45, 60, 90].forEach((s, i) => put(play, btn(s + ' ' + '秒', 100 + i * 220, 300, () => begin(s), 'go big', 190)));
    say('想接多久的星星?接到愈多星星,得到的食材愈多喔');
  };
  function begin(T) {
    started = true;
    play.innerHTML = `<canvas id="cv" width="${W}" height="${H}" style="position:absolute;left:0;top:40px;touch-action:none"></canvas><div class="say" id="sc" style="left:20px;top:0;font-size:24px;padding:0 20px;z-index:3"></div>`;
    const cv = document.getElementById('cv'), g = hidpi(cv, W, H);
    const pos = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height]; };
    let ex = 512, ey = 430, tx = 512, ty = 430, down = false, stars = [], fx = [], caught = 0, t0 = performance.now(), last = t0, nextSpawn = t0 + 600, over = false, spawned = 0;   // 計分:接到的 / 掉下來的總值(接到八成就是滿分)
    const clouds = sp.cl ? [{ x: 220, y: 150, w: 280, v: 26 }, { x: 760, y: 250, w: 320, v: -20 }] : [];
    cv.onpointerdown = e => { try { cv.setPointerCapture(e.pointerId); } catch (x) { } down = true;[tx, ty] = pos(e); };
    cv.onpointermove = e => { if (down) [tx, ty] = pos(e); };
    cv.onpointerup = cv.onpointercancel = () => { down = false; };
    const show = () => { document.getElementById('sc').innerHTML = '⭐ ' + caught + '  ' + zh('剩下') + ' ' + Math.max(0, Math.ceil(T - (performance.now() - t0) / 1000)) + ' ' + zh('秒'); };
    const spike = (x, y, rot) => { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = '#6a1b9a'; g.beginPath(); for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10, rr = i % 2 ? 14 : 27; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-4, -4, 3, 0, 7); g.arc(5, -4, 3, 0, 7); g.fill(); g.restore(); };
    const cloud = c => { g.fillStyle = 'rgba(255,255,255,.97)'; [[0, 0, .5], [-.3, .15, .32], [.3, .12, .36], [.05, .25, .4]].forEach(([dx, dy, k]) => { g.beginPath(); g.ellipse(c.x + dx * c.w, c.y + dy * c.w * .5, c.w * k, c.w * k * .45, 0, 0, 7); g.fill(); }); };
    function loop(now) {
      const dt = Math.min(.05, (now - last) / 1000); last = now; const prog = Math.min(1, (now - t0) / (T * 1000)), wind = sp.wd ? Math.sin((now - t0) / 2600) * 140 : 0;
      if (!over) {
        ex += (tx - ex) * Math.min(1, dt * 12); ey += (Math.max(250, Math.min(H - 20, ty)) - ey) * Math.min(1, dt * 12); ex = Math.max(30, Math.min(W - 30, ex));
        if (now >= nextSpawn) {
          const k = Math.random(), v = LV(.8, 1.1, 1.4) * (150 + 170 * prog) * (.85 + Math.random() * .3);
          if (k < meP) { const L = Math.random() < .5; spawned += 5; stars.push({ x: L ? -20 : W + 20, y: rnd(-10, 90), vx: (L ? 1 : -1) * rnd(260, 330), v: rnd(170, 220), met: 1, rot: 0 }); }      // 流星:斜斜的飛過來
          else if (k < meP + spP) stars.push({ x: rnd(40, W - 40), y: -30, v: v * .9, spike: 1, rot: Math.random() * 6 });      // 刺球:不要接
          else { const gold = k < meP + spP + gP; spawned += gold ? 3 : 1; stars.push({ x: rnd(40, W - 40), y: -30, v, gold, rot: Math.random() * 6 }); }
          nextSpawn = now + (900 - 520 * prog) * (.7 + Math.random() * .6) / LV(.9, 1.1, 1.4);
        }
        stars.forEach(s => { s.y += s.v * dt; s.x += ((s.vx || 0) + (s.met ? 0 : wind)) * dt; if (!s.met) s.x = Math.max(24, Math.min(W - 24, s.x)); s.rot += dt * 3; });
        clouds.forEach(c => { c.x += c.v * dt; if (c.x > W + c.w) c.x = -c.w; if (c.x < -c.w) c.x = W + c.w; });
        stars = stars.filter(s => {
          if (Math.hypot(s.x - ex, s.y - (ey - 55)) < 52) {
            if (s.spike) { if (perfMiss()) { caught = Math.max(0, caught - 2); fx.push({ x: s.x, y: s.y, t: 0, txt: '-2' }); } SND.soft(); toast('哎呀,是刺球!'); }
            else { const v = s.met ? 5 : s.gold ? 3 : 1; caught += v; fx.push({ x: s.x, y: s.y, t: 0, txt: '+' + v }); SND.pop(); }
            return false;
          }
          return s.y < H + 40 && s.x > -60 && s.x < W + 60;
        });
        fx.forEach(f => { f.t += dt; f.y -= 40 * dt; }); fx = fx.filter(f => f.t < .7);
        if (now - t0 >= T * 1000) {
          over = true; const bonus = Math.min(8, Math.floor(caught / 6)); BONUS.n = bonus; SND.ok();
          toast('時間到!接到 ' + caught + ' 顆星星' + (bonus ? ',多得到 ' + bonus + ' 份食材!' : '!'), 2400); say('時間到!接到' + caught + '顆星星' + (bonus ? ',多得到' + bonus + '份食材' : ''));
          done({ sc: Math.min(1, caught / Math.max(1, spawned * .8)) });
        }
        show();
      }
      g.clearRect(0, 0, W, H); const sk = g.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, '#1f2a5c'); sk.addColorStop(1, '#7b8fd8'); g.fillStyle = sk; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 24; i++) g.fillRect((i * 97) % W, (i * 53) % 230, 3, 3);
      g.fillStyle = '#4f7a52'; g.fillRect(0, H - 22, W, 22);
      g.font = '44px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      stars.forEach(s => { if (s.spike) return spike(s.x, s.y, s.rot); g.save(); g.translate(s.x, s.y); g.rotate(s.met ? Math.atan2(s.v, s.vx) - Math.PI * .75 : Math.sin(s.rot) * .3); g.font = (s.met ? 54 : s.gold ? 56 : 44) + 'px serif'; g.fillText(s.met ? '☄️' : s.gold ? '🌟' : '⭐', 0, 0); g.restore(); });
      clouds.forEach(cloud);
      if (sp.wd) { g.font = '30px serif'; g.fillStyle = '#fff'; g.fillText(Math.abs(wind) < 25 ? '🌬️' : wind > 0 ? '🌬️ ➡️' : '⬅️ 🌬️', W - 90, 30); }
      const eh = 110, ew = eh / 1.8; if (imgReady(eelIm)) g.drawImage(eelIm, ex - ew / 2, ey - eh, ew, eh); else miniEel(g, ex, ey, eh);
      g.font = '28px sans-serif'; g.fillStyle = '#fff'; fx.forEach(f => g.fillText(f.txt, f.x, f.y));
      if (!stopped) raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);
    window.__stars = { get caught() { return caught; }, T, add(n) { caught += n; }, end() { t0 = performance.now() - T * 1000 - 10; }, get stars() { return stars; } };
    say(spP ? '拖著小鰻接住星星,要閃開紫色的刺球!' : '用手指拖著小鰻左右移動,接住掉下來的星星!金色的星星算三顆');
  }
  if (sp.T) begin(sp.T); else choose();
  return { stop() { stopped = true; cancelAnimationFrame(raf); }, hint() { say(started ? '拖著小鰻,接住掉下來的星星' : '選一個你想挑戰的時間'); } };
};

/* ===== 每個景點都可能玩到所有出門冒險的小遊戲 =====
   每次都隨機:優先抽還沒玩過的,都玩過了就從全部裡隨機。 */
const ALLG = ['diff', 'quiz', 'lock', 'bridge', 'ferry'];      // 出門冒險的小遊戲(迷宮、接星星放在主畫面的「玩耍」)
LOCS.forEach(l => { const f = (l.games || []).find(x => ALLG.includes(x)) || 'diff'; l.games = [f, ...ALLG.filter(x => x !== f)]; });

// 口頭禪裡比較少見的字,補上注音
const ZEXTRA = { 啾: 'ㄐㄧㄡ', 嘰: 'ㄐㄧ', 喳: 'ㄔㄚ', 叩: 'ㄎㄡˋ', 咻: 'ㄒㄧㄡ', 嘎: 'ㄍㄚ', 咕: 'ㄍㄨ', 吱: 'ㄓ', 閃: 'ㄕㄢˇ', 哞: 'ㄇㄡ', 嗯: 'ㄣ', 嚼: 'ㄐㄧㄠˊ', 呼: 'ㄏㄨ', 呱: 'ㄍㄨㄚ', 喀: 'ㄎㄚ', 喵: 'ㄇㄧㄠ', 嘿: 'ㄏㄟ', 哈: 'ㄏㄚ', 哼: 'ㄏㄥ', 噗: 'ㄆㄨ', 嚕: 'ㄌㄨ', 嗖: 'ㄙㄡ', 噓: 'ㄒㄩ', 啦: '˙ㄌㄚ', 喔: 'ㄛ', 跳: 'ㄊㄧㄠˋ', 呦: 'ㄧㄡ', 囉: '˙ㄌㄨㄛ', 慢: 'ㄇㄢˋ', 來: 'ㄌㄞˊ', 那: 'ㄋㄚˋ', 個: '˙ㄍㄜ' };
Object.keys(ZEXTRA).forEach(c => { if (!Zmap[c]) Zmap[c] = ZEXTRA[c]; });
