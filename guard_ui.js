'use strict';
/* ===== 守護家園 畫面(GAMES.guard) =====
   canvas 畫地圖、塔、害蟲、英雄;點建塔點蓋塔、點塔升級或賣掉、點英雄再點路叫牠走過去。
   規則在 guard.js(GD),地圖和關卡在 guard_lv.js。這個檔只管畫面和觸控。 */
MGL.guard = GD.LV.map((L, i) => ({ gi: i, t: L.t }));
// 第 3 顆星的條件不主動顯示(每關不同),要在遊戲裡點「⭐ 說明」才看得到
STAR_RULES.guard = ['守住家園,過關', '家的心剩一半以上', '做到一個小挑戰(在遊戲裡點「⭐ 說明」看)'];
const GD_SPD = [.5, .75, 1, 1.25, 1.5, 1.75];
let gdSlowNote = false;      // 調慢的提醒:同一次開遊戲只說一次
const GD_SC = { phys: '#9fd3ff', eco: '#b9e8a2', magic: '#dcc6ff' };
const GD_EL = { water: '#3d9bff', cold: '#8fe3ff', heat: '#ff7a2a', elec: '#ffd400', wind: '#ffffff', natural: '#e8483c', sticky: '#f4f4f4', light: '#fff59d', dark: '#4b2f7c', poison: '#79c043', music: '#ff8fd0', sleep: '#b9a6ff' };
const GD_ST = [['frozen', '🧊'], ['wet', '💧'], ['cold', '❄️'], ['heat', '🔥'], ['stun', '⚡'], ['sticky', '🕸️'], ['weak', '🧪'], ['lure', '✨'], ['lost', '❓'], ['shade', '🌑'], ['dance', '🎵'], ['sleep', '💤']];
const GD_EEL = { eelA: 'a', eelB: 'b' };
// 視窗裡的一列字:.row 是 flex,字直接放進去會被標點切成好幾欄,外面再包一層才會正常換行
const gdRow = (html, st = '') => `<div class="row" style="font-size:22px;${st}"><div style="flex:1;min-width:0">${html}</div></div>`;
const GD_CHEER = ['沒關係!害蟲這次比較多,換個方法再試一次。', '差一點點!試試把塔蓋在不一樣的地方。', '每一次重來,都更了解害蟲一點。再來一次!'];

GAMES.guard = (play, done, loc, Ls) => {
  const gi = Math.max(0, Math.min(GD.LV.length - 1, (Ls[0] && Ls[0].gi) || 0)), L = GD.LV[gi], M = GD.MAPS[L.map], BW = GD.W, BH = GD.H;
  const heroes = ['eelA', 'eelB'];      // shortcut: 出發畫面(eel-v163)做好前,固定帶兩隻鰻、12 種塔都能蓋
  let W, stopped = false, raf, acc = 0, last = 0, paused = false, phase = 'play', fails = 0, sel = null, panel = null, selSpot = -1, selTower = null, spd = 1, fx = [], uiT = 0, told = new Set();
  play.innerHTML = `<div id="gdbar" style="position:absolute;left:12px;top:0;width:1000px;height:42px;display:flex;align-items:center;gap:22px;font-size:22px;white-space:nowrap"></div>` +
    `<canvas id="cv" style="position:absolute;left:12px;top:46px;touch-action:none;border-radius:14px"></canvas>` +
    `<div class="say" id="gdspd" style="left:548px;top:616px;font-size:22px;padding:6px 14px;white-space:nowrap"></div>`;
  const cv = play.querySelector('#cv'), g = hidpi(cv, BW, BH), bar = play.querySelector('#gdbar'), spdLab = play.querySelector('#gdspd');
  const eelIm = Object.fromEntries(heroes.map(h => [h, eelImage(60, GD_EEL[h])]));
  const heroName = h => (S.eels[GD_EEL[h.id]] || {}).name || h.D.n;
  const once = (k, t, ms = 2600) => { if (told.has(k)) return; told.add(k); toast(t, ms); };

  /* ---------- 背景(只畫一次) ---------- */
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  const line = (c, pts) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); };
  const bg = document.createElement('canvas'), bgG = hidpi(bg, BW, BH);
  (c => {
    c.fillStyle = '#b6dc8f'; c.fillRect(0, 0, BW, BH);
    const R = GD.rnd(3); c.fillStyle = 'rgba(70,130,50,.22)'; for (let i = 0; i < 260; i++) { c.beginPath(); c.arc(R() * BW, R() * BH, 1.5 + R() * 2.5, 0, 7); c.fill(); }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    M.fields.forEach(([x, y, w, h]) => { c.fillStyle = '#c99d6a'; rr(c, x, y, w, h, 12); c.fill(); c.font = '20px sans-serif'; for (let yy = y + 18; yy < y + h - 6; yy += 28) for (let xx = x + 18; xx < x + w - 6; xx += 28) c.fillText('🥬', xx, yy); });
    M.routes.forEach(p => { c.lineJoin = c.lineCap = 'round'; c.strokeStyle = '#b88a55'; c.lineWidth = 52; line(c, p); c.stroke(); c.strokeStyle = '#e6c891'; c.lineWidth = 40; line(c, p); c.stroke(); });
    M.routes.forEach(p => { c.font = '40px sans-serif'; c.fillText('🌿', Math.max(24, p[0][0] + 30), p[0][1] - 40); });
    const [hx, hy] = M.home; c.font = '74px sans-serif'; c.fillText('🏡', hx - 8, hy - 16); c.font = '34px sans-serif'; c.fillText('🧑‍🌾', hx - 4, hy + 50);
  })(bgG);

  /* ---------- 開局、重來 ---------- */
  function mk() { W = GD.init(L, { heroes, seed: 7 + fails, shield: PERF.shield }); if (spd !== 1) GD.setSpeed(W, spd); phase = 'play'; acc = 0; fx = []; told = new Set(); sel = null; closePanel(); ui(); }

  /* ---------- 選單 ---------- */
  function closePanel() { if (panel) { panel.remove(); panel = null; } selSpot = -1; selTower = null; }
  function openPanel(y, title) {
    closePanel(); const d = document.createElement('div');
    d.style.cssText = `position:absolute;left:52px;width:920px;${y > BH / 2 ? 'top:54px' : 'bottom:80px'};z-index:5;background:rgba(255,251,232,.97);border:4px solid #f1e1b0;border-radius:22px;padding:10px 14px;box-shadow:0 6px 18px rgba(60,40,0,.25)`;
    d.innerHTML = `<div style="display:flex;align-items:center;gap:16px;font-size:24px;margin-bottom:8px"><span style="flex:1">${zh(title)}</span><span>🏅 ${W.gold}</span></div><div class="gdrow" style="display:flex;flex-wrap:wrap;gap:8px"></div>`;
    play.appendChild(d); panel = d; return d.querySelector('.gdrow');
  }
  const pbtn = (row, label, fn, cls = '', dim = false) => { const b = btn(label, 0, 0, fn, cls); b.style.cssText += ';position:relative;left:auto;top:auto;font-size:20px;padding:4px 14px' + (dim ? ';opacity:.45' : ''); row.appendChild(b); return b; };
  function buildPanel(si) {
    const row = openPanel(M.spots[si][1], '蓋哪一種塔?'); selSpot = si;
    W.allow.forEach(k => {
      const T = GD.TOWERS[k], c = GD.cost(W, k, 1);
      pbtn(row, `${T.em} ${T.n} 🏅${c}`, () => {
        if (W.gold < c) { toast('除害獎勵不夠,捉更多害蟲就有了'); return; }
        if (GD.build(W, si, k)) { SND.ok(); closePanel(); toast(T.n + ':' + T.d, 2400); }
      }, '', W.gold < c);
    });
  }
  function towerPanel(t) {
    const T = t.D, row = openPanel(t.y, `${T.em} ${T.n} · 第 ${t.lv} 級:${T.d}`); selTower = t;
    if (t.lv < GD.MAXLV) { const c = GD.cost(W, t.k, t.lv + 1); pbtn(row, '⬆ 升級 🏅' + c, () => { if (GD.upgrade(W, t)) { SND.ok(); towerPanel(t); } else toast('除害獎勵不夠,捉更多害蟲就有了'); }, 'ok', W.gold < c); }
    else pbtn(row, '⭐ 已經是最高級', () => { }, '', true);
    pbtn(row, '💰 賣掉 +🏅' + Math.floor(t.paid * GD.SELL), () => { const n = GD.sell(W, t); SND.pop(); closePanel(); toast('賣掉了,拿回 🏅' + n); });
    pbtn(row, '關閉', closePanel);
  }

  /* ---------- 觸控 ---------- */
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * BW / r.width, (e.clientY - r.top) * BH / r.height]; };
  cv.onpointerdown = e => {
    if (phase !== 'play') return;
    const [x, y] = pos(e), h = W.heroes.find(h => h.rest <= 0 && Math.hypot(h.x - x, h.y - 8 - y) < 36);
    if (h) { closePanel(); sel = sel === h ? null : h; SND.pop(); if (sel) once('move', '點路上的一個地方,' + heroName(h) + '就會走過去'); return; }
    if (sel) {      // 叫英雄走過去:點在路旁邊就站到路上(才擋得住害蟲)
      const n = W.routes.map(R => GD.near(R, x, y)).sort((a, b) => a.dist - b.dist)[0];
      GD.moveHero(W, sel, ...(n.dist < 70 ? [n.x, n.y] : [x, y])); sel = null; SND.pop(); return;
    }
    const t = W.towers.find(t => Math.hypot(t.x - x, t.y - y) < 32); if (t) { towerPanel(t); return; }
    const si = M.spots.findIndex(s => Math.hypot(s[0] - x, s[1] - y) < 34); if (si >= 0) { buildPanel(si); return; }
    closePanel();
  };

  /* ---------- 下面一排按鈕 ---------- */
  const bWave = put(play, btn('▶ 開始', 14, 612, () => {
    if (phase !== 'play') return;
    if (W.wave < 0) { GD.callWave(W); say('害蟲來了!'); return; }
    const b = GD.callWave(W); if (b) toast('提早放下一波,多拿 🏅' + b, 1600);
  }, 'go'));
  const bPause = put(play, btn('⏸ 暫停', 290, 612, () => { paused = !paused; bPause.innerHTML = iconLabel(paused ? '▶ 繼續' : '⏸ 暫停'); }));
  const setSpd = d => {
    spd = GD_SPD[Math.max(0, Math.min(GD_SPD.length - 1, GD_SPD.indexOf(spd) + d))]; GD.setSpeed(W, spd);
    if (spd < 1 && !gdSlowNote) { gdSlowNote = true; toast('慢慢來沒關係!不過調到 1 倍以下,這一關最多 1 顆星喔。', 3400); }
    ui();
  };
  put(play, btn('🐢', 470, 612, () => setSpd(-1), '', 70));
  put(play, btn('🐇', 640, 612, () => setSpd(1), '', 70));
  const bStar = put(play, btn('⭐ 說明', 0, 612, starHelp)); bStar.style.left = 'auto'; bStar.style.right = '14px';
  let wLab = '';
  function ui() {
    if (!W) return;
    const n = L.waves.length, hf = Math.floor(W.hearts);
    bar.innerHTML = `<span>${zh('第 ' + Math.max(1, W.wave + 1) + '/' + n + ' 波')}${W.night ? ' 🌙' : ''}</span>` +
      `<span style="letter-spacing:1px">${'❤️'.repeat(hf)}${'🤍'.repeat(Math.max(0, W.maxHearts - hf))}</span><span>🏅 ${W.gold}</span>` +
      (W.wave >= 0 && !W.queue.length && W.wave < n - 1 ? `<span>${zh('下一波 ' + Math.ceil(W.waveT) + ' 秒')}</span>` : '') + (W.slowed ? `<span>🐢 ${zh('最多 1')}⭐</span>` : '');
    const lab = W.wave < 0 ? '▶ 開始' : !W.queue.length && W.wave < n - 1 ? '⏩ 下一波 +🏅' + Math.floor(W.waveT * 2) : '';
    if (lab !== wLab) { wLab = lab; bWave.style.visibility = lab ? 'visible' : 'hidden'; if (lab) bWave.innerHTML = iconLabel(lab); }
    spdLab.textContent = spd + '×';
  }

  /* ---------- ⭐ 說明 ---------- */
  const prog = c => ({ react: '(現在 ' + W.reactN + ' 次)', react1: '(現在 ' + (W.react[c.r] || 0) + ' 次)', accel: '(現在 ' + Math.floor(W.accel) + ')', towers: '(現在最多 ' + W.maxTowers + ' 座)' })[c.k] || '';
  function starHelp() {
    if (FRZ.on || !W) return;
    const row = (t, bgc) => gdRow(t, bgc ? 'background:' + bgc : '');
    explainBegin();
    overlay('⭐ 星星怎麼拿', row('⭐ ' + zh('守住家園,過關')) + row('⭐ ' + zh('家的心剩一半以上(現在 ' + W.hearts + ' 顆)')) + row('⭐ ' + zh('做到下面任何一個小挑戰:')) +
      L.star3.map(c => row((GD.star3ok(W, c, heroes.length) ? '✅ ' : '⬜ ') + zh(GD.star3txt(c) + prog(c)))).join('') +
      row(zh('害蟲調到 1 倍以下過關,最多 1 顆星;用了 💡 提示,最多 2 顆星。'), '#fff7d6'), () => explainEnd(), '知道了');
  }

  /* ---------- 事件 → 特效 ---------- */
  function events(now) {
    W.ev.forEach(e => {
      if (e.k === 'shot' || e.k === 'zap' || e.k === 'pulse') fx.push(Object.assign({ t0: now }, e));
      else if (e.k === 'react') { fx.push({ k: 'react', t0: now, x: e.x, y: e.y, em: GD.REACT[e.r].em }); SND.pop(); const R = GD.REACT[e.r]; once('r:' + e.r, R.em + ' ' + R.n + '!' + R.d, 3000); }
      else if (e.k === 'cap') { const P = W.PD[e.id]; fx.push({ k: 'cap', t0: now, x: e.x, y: e.y, em: P.em, box: e.cls === 'insect' ? '🫙' : '🥅', g: Math.round(P.td.reward * W.mod.gold) }); SND.eel(); }
      else if (e.k === 'leak') { perfMiss(); fx.push({ k: 'leak', t0: now }); SND.soft(); if (e.blocked) toast('再生護盾擋住了一次!'); else once('leak', '害蟲碰到家門,少一顆心!'); }
      else if (e.k === 'tired') { const h = W.heroes.find(h => h.id === e.id); once('t:' + e.id, heroName(h) + '累了,回家休息一下再回來'); }
      else if (e.k === 'wave') { if (e.i === L.waves.length - 1) toast('最後一波!', 1600); else if (W.night) toast('🌙 天黑了!', 1600); }
    });
    W.ev.length = 0;
  }

  /* ---------- 輸贏 ---------- */
  function lose() {
    phase = 'lost'; fails++; SND.soft(); closePanel(); sel = null;
    overlay('家園的心用完了', gdRow(zh(GD_CHEER[(fails - 1) % GD_CHEER.length]), 'font-size:24px') + gdRow('🔑 ' + zh('過關提示:' + L.key), 'font-size:24px;background:#fff7d6') +
      (fails >= 3 ? gdRow(zh('還是很難的話,按右上角的 💡 提示看看。'), 'font-size:20px;background:#e8f6ff') : ''), () => { if (!stopped) mk(); }, '↺ 再試一次');
  }
  function win() {
    phase = 'won'; closePanel(); sel = null;
    const J = GD.judge(W, heroes.length), C = W.capBy, tot = W.cap.insect + W.cap.other;
    const t2 = W.slowed ? '害蟲沒有調到 1 倍以下' : '家的心剩一半以上', t3 = J.hit3 ? '小挑戰:' + GD.star3txt(J.hit3) : '做到「⭐ 說明」裡任何一個小挑戰';
    const res = { sc: W.hearts / W.maxHearts, ok: [J.n >= 1, J.n >= 2], rules: ['守住家園,過關'].concat(J.ok3 && !J.ok2 ? [t3, t2] : [t2, t3]) };
    const body = gdRow(zh('捉到 ' + tot + ' 隻害蟲,都交給大人送走了:昆蟲 ' + W.cap.insect + ' 隻、其他動物 ' + W.cap.other + ' 隻。'), 'font-size:24px;background:#fff7d6') +
      Object.keys(C).map(id => { const P = W.PD[id]; return gdRow(P.em + ' ' + zh(P.n + ' ' + C[id] + ' 隻:' + P.td.grp)); }).join('') +
      gdRow(zh('觸發反應 ' + W.reactN + ' 次 · 家的心還有 ' + W.hearts + ' 顆'));
    say('守住家園了!');
    overlay('守住家園了!', body, () => { if (!stopped) done(res); }, '看星星 ▶');
  }

  /* ---------- 畫面 ---------- */
  const label = (t, x, y, sz) => { g.font = sz + 'px sans-serif'; g.fillText(t, x, y); };
  const ring = (x, y, r, fill, stroke, lw = 3, dash) => { g.beginPath(); g.arc(x, y, r, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { if (dash) g.setLineDash(dash); g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); g.setLineDash([]); } };
  const barAt = (x, y, f, w = 38) => { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - w / 2, y, w, 6); g.fillStyle = f > .5 ? '#5bd45b' : f > .25 ? '#ffc23d' : '#ff5a4a'; g.fillRect(x - w / 2, y, w * Math.max(0, f), 6); };
  function draw(now) {
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.drawImage(bg, 0, 0, BW, BH);
    W.zones.forEach(z => ring(z.x, z.y, z.r, z.k === 'fog' ? 'rgba(255,255,255,.45)' : 'rgba(120,200,60,.32)'));
    if (W.night) { g.fillStyle = 'rgba(20,30,90,.34)'; g.fillRect(0, 0, BW, BH); W.towers.filter(t => t.k === 'light').forEach(t => ring(t.x, t.y, t.D.rng, 'rgba(255,245,160,.18)')); }
    // 建塔點和範圍
    M.spots.forEach((s, i) => { if (!W.towers.some(t => t.si === i)) { ring(s[0], s[1], 26, 'rgba(255,255,255,.35)', i === selSpot ? '#ffb300' : 'rgba(255,255,255,.95)', 3, [6, 6]); label('🔨', s[0], s[1], 18); } });
    if (selSpot >= 0) ring(M.spots[selSpot][0], M.spots[selSpot][1], 110, 'rgba(255,255,255,.12)', 'rgba(255,255,255,.7)', 2, [8, 8]);
    if (selTower) ring(selTower.x, selTower.y, selTower.D.rng * (1 + (selTower.lv - 1) * .08), 'rgba(255,255,255,.14)', 'rgba(255,255,255,.8)', 2);
    // 塔
    W.towers.forEach(t => {
      ring(t.x, t.y, 27, t.pause > 0 ? '#bbb' : GD_SC[t.D.sc], '#fff', 3); label(t.D.em, t.x, t.y + 1, 30);
      for (let i = 0; i < t.lv; i++) label('⭐', t.x - (t.lv - 1) * 8 + i * 16, t.y + 32, 13);
      if (t.pause > 0) label('⚠️', t.x + 22, t.y - 22, 18);
    });
    // 英雄
    W.heroes.forEach(h => {
      const im = eelIm[h.id], k = GD_EEL[h.id];
      g.save(); if (h.rest > 0) g.globalAlpha = .45;
      if (h === sel) ring(h.x, h.y - 8, 34, 'rgba(255,220,0,.25)', '#ffd400', 4);
      if (imgReady(im)) g.drawImage(im, h.x - im.width / 2, h.y + 22 - im.height, im.width, im.height); else miniEel(g, h.x, h.y + 22, 60, k);
      g.restore();
      if (h.rest > 0) label('💤' + Math.ceil(h.rest), h.x, h.y - 46, 18); else if (h.hp < h.D.hp) barAt(h.x, h.y - 46, h.hp / h.D.hp);
    });
    // 害蟲
    W.pests.forEach(p => {
      const s = p.st, sz = p.P.td.cls === 'insect' ? 30 : 36, bob = s.dance > 0 ? Math.sin(now / 90) * 6 : 0, y = p.y - 6 + bob;
      if (s.weak > 0) ring(p.x, y, sz * .55, 'rgba(120,200,60,.35)');
      label(p.P.em, p.x, y, sz);
      if (s.frozen > 0) { g.fillStyle = 'rgba(170,225,255,.55)'; rr(g, p.x - sz * .62, y - sz * .62, sz * 1.24, sz * 1.24, 8); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); }
      if (p.hp < p.max) barAt(p.x, y - sz * .5 - 12, p.hp / p.max, 34);
      const ic = GD_ST.filter(([k]) => s[k] > 0).map(a => a[1]).slice(0, 3);
      ic.forEach((e, i) => label(e, p.x - (ic.length - 1) * 9 + i * 18, y - sz * .5 - 26, 15));
    });
    // 特效
    fx = fx.filter(f => {
      const t = now - f.t0, D = { shot: 140, zap: 220, pulse: 600, react: 1300, cap: 1100, leak: 600 }[f.k]; if (t > D) return false;
      const a = 1 - t / D;
      if (f.k === 'shot') { g.globalAlpha = a; g.strokeStyle = GD_EL[f.el] || '#fff'; g.lineWidth = 4; line(g, [[f.x, f.y], [f.x2, f.y2]]); g.stroke(); ring(f.x2, f.y2, 6, GD_EL[f.el] || '#fff'); g.globalAlpha = 1; }
      else if (f.k === 'zap') { g.globalAlpha = a; g.strokeStyle = '#ffe14a'; g.lineWidth = 3; const mx = (f.x + f.x2) / 2 + (Math.sin(f.t0) * 12), my = (f.y + f.y2) / 2 + (Math.cos(f.t0) * 12); line(g, [[f.x, f.y], [mx, my], [f.x2, f.y2]]); g.stroke(); g.globalAlpha = 1; }
      else if (f.k === 'pulse') { g.globalAlpha = a * .8; ring(f.x, f.y, f.r * (t / D), null, '#ff8fd0', 3); label('🎵', f.x + 20, f.y - 30 - t / 20, 20); g.globalAlpha = 1; }
      else if (f.k === 'react') { g.globalAlpha = Math.min(1, a * 2); label(f.em, f.x, f.y - 30 - t / 30, 30); g.globalAlpha = 1; }
      else if (f.k === 'cap') {      // 捕蟲盒(昆蟲)或網子(其他動物)罩住,縮小飄到家門口的大人那裡
        const [hx, hy] = M.home, u = Math.max(0, (t - 380) / 720), x = f.x + (hx - 4 - f.x) * u, y = f.y + (hy + 50 - f.y) * u, sc = 1 - u * .7;
        label(f.box, x, y - (t < 380 ? 30 * (1 - t / 380) : 0), 34 * sc);
        if (t < 900) { g.globalAlpha = a; label('+🏅' + f.g, f.x, f.y - 34 - t / 25, 18); g.globalAlpha = 1; }
      }
      else if (f.k === 'leak') { ring(M.home[0], M.home[1] - 10, 50 + t / 10, 'rgba(255,80,80,' + (a * .4) + ')'); }
      return true;
    });
    if (paused) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, BW, BH); label('⏸', BW / 2, BH / 2, 90); }
  }

  /* ---------- 主迴圈(固定步長 1/60 秒) ---------- */
  const loop = now => {
    if (phase === 'play' && !paused) {
      acc += Math.min(50, now - last);
      while (acc >= 1000 / 60 && phase === 'play') {
        acc -= 1000 / 60; if (window.__gd.auto) GD.bot(W, window.__gd.auto);      // 冒煙測試用:自動建塔
        GD.step(W); events(now); if (W.lost) lose(); else if (W.won) win();
      }
    }
    last = now; if (now - uiT > 250) { uiT = now; ui(); }
    draw(now); if (!stopped) raf = vRAF(loop);
  };
  window.__gd = { get W() { return W; }, get phase() { return phase; }, auto: null, setSpd, mk, starHelp };
  mk(); last = vnow(); raf = vRAF(loop);
  say(L.t); if (gi === 0) once('start', '點路旁的圓圈蓋塔,蓋好按「▶ 開始」', 3600);
  return {
    stop() { stopped = true; vCAF(raf); },
    hint() { say(L.hint); toast(L.hint, 4200); }
  };
};
