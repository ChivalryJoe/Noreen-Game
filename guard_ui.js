'use strict';
/* ===== 守護家園 畫面(GAMES.guard) =====
   canvas 畫地圖、塔、害蟲、英雄;點建塔點蓋塔、點塔升級或賣掉、點英雄再點路叫牠走過去。
   防治派:點會放東西的塔 →「放籠子/網子」→ 點範圍裡的路;點壞掉的籠子、網子可以修;點政策建築發布政策。
   規則在 guard.js(GD),地圖和關卡在 guard_lv.js。這個檔只管畫面和觸控。 */
MGL.guard = GD.LV.map((L, i) => ({ gi: i, t: L.t }));
// 第 3 顆星的條件不主動顯示(每關不同),要在遊戲裡點「⭐ 說明」才看得到
STAR_RULES.guard = ['守住家園,過關', '家的心剩一半以上', '做到一個小挑戰(在遊戲裡點「⭐ 說明」看)'];
/**
 * 存檔 S.gd(守護家園自己的紀錄;沒有就補,不升 SAVE_VER)。
 * @typedef {{seenR:Object<string,number>, seenP:Object<string,number>, seenT:Object<string,number>}} GdSave
 * seenR 看過知識卡的反應;seenP 在守護家園遇過的害蟲(第一次會跳「要小心的生物」卡,也記進 S.pests);seenT 看過知識卡的防治工具和政策
 */
const gdSave = () => { const G = S.gd = S.gd || {}; G.seenR = G.seenR || {}; G.seenP = G.seenP || {}; G.seenT = G.seenT || {}; return G; };
const GD_SPD = [.5, .75, 1, 1.25, 1.5, 1.75];
let gdSlowNote = false;      // 調慢的提醒:同一次開遊戲只說一次
const GD_SC = { phys: '#9fd3ff', eco: '#b9e8a2', magic: '#dcc6ff', ctl: '#ffd9a8' };
const GD_EL = { water: '#3d9bff', cold: '#8fe3ff', heat: '#ff7a2a', elec: '#ffd400', wind: '#ffffff', natural: '#e8483c', sticky: '#f4f4f4', light: '#fff59d', dark: '#4b2f7c', poison: '#79c043', music: '#ff8fd0', sleep: '#b9a6ff', scare: '#c9a35b', phero: '#ff9ad5' };
const GD_ST = [['frozen', '🧊'], ['wet', '💧'], ['cold', '❄️'], ['heat', '🔥'], ['stun', '⚡'], ['glued', '📌'], ['sticky', '🕸️'], ['weak', '🧪'], ['lure', '✨'], ['lost', '❓'], ['shade', '🌑'], ['dance', '🎵'], ['sleep', '💤'], ['check', '🛂'], ['bait', '💗'], ['fear', '😱']];
const GD_EEL = { eelA: 'a', eelB: 'b' };
const GD_ZONE = { fog: 'rgba(255,255,255,.45)', poison: 'rgba(120,200,60,.32)', frost: 'rgba(200,240,255,.45)', glue: 'rgba(240,225,170,.5)', hot: 'rgba(255,140,60,.3)' };
// 視窗裡的一列字:.row 是 flex,字直接放進去會被標點切成好幾欄,外面再包一層才會正常換行
const gdRow = (html, st = '') => `<div class="row" style="font-size:22px;${st}"><div style="flex:1;min-width:0">${html}</div></div>`;
const GD_CHEER = ['沒關係!害蟲這次比較多,換個方法再試一次。', '差一點點!試試把塔蓋在不一樣的地方。', '每一次重來,都更了解害蟲一點。再來一次!'];

GAMES.guard = (play, done, loc, Ls) => {
  const gi = Math.max(0, Math.min(GD.LV.length - 1, (Ls[0] && Ls[0].gi) || 0)), L = GD.LV[gi], M = GD.MAPS[L.map], BW = GD.W, BH = GD.H;
  const heroes = ['eelA', 'eelB'];      // shortcut: 出發畫面(eel-v163)做好前,固定帶兩隻鰻、12 種塔都能蓋
  let W, stopped = false, raf, acc = 0, last = 0, paused = false, phase = 'play', fails = 0, sel = null, panel = null, selSpot = -1, selTower = null, placing = null, spd = 1, fx = [], uiT = 0, told = new Set();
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
  function closePanel() { if (panel) { panel.remove(); panel = null; } selSpot = -1; selTower = null; placing = null; }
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
        if (GD.build(W, si, k)) { SND.ok(); closePanel(); if (!toolCard(k, T)) toast(T.n + ':' + T.d, 2400); }
      }, '', W.gold < c);
    });
  }
  function towerPanel(t) {
    const T = t.D, N = GD.node(t), P = GD.picks(t), mx = GD.maxLv(t), c = t.lv < mx ? GD.cost(W, t.k, t.lv + 1) : 0;
    if (T.pol) { policyPanel(t); return; }
    const off = t.stat.power && !GD.powered(W, t) ? ' 🔌' + zh('沒電了:旁邊要有閃電塔或發電機') : '';
    const row = openPanel(t.y, `${T.em} ${GD.tname(t)} · 第 ${t.lv} 級:${N ? N.d : T.d}${off}`); selTower = t;
    const up = pk => {
      if (pk && !GD.canPick(W, t, pk)) { toast('要電:先在旁邊蓋閃電塔或發電機', 2600); return; }
      if (!GD.upgrade(W, t, pk)) { toast('除害獎勵不夠,捉更多害蟲就有了'); return; }
      SND.ok(); towerPanel(t); if (pk && !toolCard(pk, GD.SPEC[t.k][pk])) toast(GD.tname(t) + '!' + GD.SPEC[t.k][pk].d, 2600);
      if (t.stat.place && pk) once('place:' + t.id, '路上放好了' + (t.stat.place[0] === 'cage' ? '籠子' : '網子') + ',想換地方就按「📍」再點路');
    };
    if (P) {      // 升到第 3、6、9 級:選一種特化(稻草人第 3 級三選一)
      P.forEach(pk => {
        const Q = GD.SPEC[t.k][pk], ok = GD.canPick(W, t, pk), box = document.createElement('div'); box.style.cssText = 'flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:4px;font-size:19px'; row.appendChild(box);
        pbtn(box, '⬆ ' + Q.n + ' 🏅' + c, () => up(pk), 'ok', W.gold < c || !ok); const d = document.createElement('div'); d.innerHTML = zh(Q.d) + (ok ? '' : ' 🔌'); box.appendChild(d);
      });
      row.insertAdjacentHTML('beforeend', '<div style="flex-basis:100%;height:0"></div>');
    } else if (t.lv < mx) pbtn(row, '⬆ 升級 🏅' + c, () => up(), 'ok', W.gold < c);
    else pbtn(row, '⭐ 已經是最高級', () => { }, '', true);
    if (t.stat.place) pbtn(row, '📍 搬' + (t.stat.place[0] === 'cage' ? '籠子' : '網子'), () => { const tt = t; closePanel(); placing = tt; selTower = tt; toast('點範圍裡的路,把' + (tt.stat.place[0] === 'cage' ? '籠子' : '網子') + '搬過去', 2400); });
    pbtn(row, '💰 賣掉 +🏅' + Math.floor(t.paid * GD.SELL), () => { const n = GD.sell(W, t); SND.pop(); closePanel(); toast('賣掉了,拿回 🏅' + n); });
    pbtn(row, '關閉', closePanel);
  }
  function policyPanel(t) {
    const T = t.D, row = openPanel(t.y, `${T.em} ${T.n}:${T.ad}(這一關還能發布 ${t.uses} 次)`); selTower = t;
    pbtn(row, '📜 ' + T.act, () => { if (GD.act(W, t)) { SND.ok(); closePanel(); say(T.act + '!'); toast(T.ad, 2600); } }, 'ok', t.uses <= 0);
    pbtn(row, '💰 賣掉 +🏅' + Math.floor(t.paid * GD.SELL), () => { const n = GD.sell(W, t); SND.pop(); closePanel(); toast('賣掉了,拿回 🏅' + n); });
    pbtn(row, '關閉', closePanel);
  }
  function objPanel(o) {      // 壞掉或受傷的籠子、網子:花除害獎勵修好
    const c = GD.repairCost(o), nm = o.k === 'cage' ? '籠子' : '網子', row = openPanel(o.y, (o.k === 'cage' ? '🧺 ' : '🥅 ') + nm + (o.rest > 0 ? '壞掉了' : '有一點破了'));
    pbtn(row, '🔧 修好 🏅' + c, () => { if (GD.repair(W, o)) { SND.ok(); closePanel(); } else toast('除害獎勵不夠,捉更多害蟲就有了'); }, 'ok', W.gold < c);
    pbtn(row, '關閉', closePanel);
  }

  /* ---------- 觸控 ---------- */
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * BW / r.width, (e.clientY - r.top) * BH / r.height]; };
  cv.onpointerdown = e => {
    if (phase !== 'play') return;
    const [x, y] = pos(e), h = W.heroes.find(h => h.rest <= 0 && Math.hypot(h.x - x, h.y - 8 - y) < 36);
    if (h) { closePanel(); sel = sel === h ? null : h; SND.pop(); if (sel) once('move', '點路上的一個地方,' + heroName(h) + '就會走過去'); return; }
    if (placing) {      // 搬籠子或網子:要點在塔的範圍裡的路上
      const t = placing; if (GD.place(W, t, x, y)) { SND.pop(); closePanel(); } else toast('要點在塔範圍裡的路上(關著害蟲的籠子不能搬)', 2400);
      return;
    }
    if (sel) {      // 叫英雄走過去:點在路旁邊就站到路上(才擋得住害蟲)
      const n = W.routes.map(R => GD.near(R, x, y)).sort((a, b) => a.dist - b.dist)[0];
      GD.moveHero(W, sel, ...(n.dist < 70 ? [n.x, n.y] : [x, y])); sel = null; SND.pop(); return;
    }
    const t = W.towers.find(t => Math.hypot(t.x - x, t.y - y) < 32); if (t) { towerPanel(t); return; }
    const o = W.objs.find(o => o.hp < o.max && Math.hypot(o.x - x, o.y - y) < 26); if (o) { objPanel(o); return; }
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

  /* ---------- 知識卡(第一次遇到反應、害蟲):遊戲暫停,一次一張 ---------- */
  const cards = [];
  function card(title, body, speak) { cards.push([title, body, speak]); if (cards.length === 1) showCard(); }
  function showCard() {
    const c = cards[0]; if (!c || stopped) return;
    explainBegin(); say(c[2]);
    overlay(c[0], c[1], () => { explainEnd(); cards.shift(); showCard(); }, '知道了');
  }
  function pestCard(id) {
    const G = gdSave(), P = W.PD[id]; if (G.seenP[id]) return; G.seenP[id] = 1;
    const B = (S.pests = S.pests || {}), isNew = !B[id]; B[id] = 1; save();
    const kind = P.kind === '要小心' ? '要小心的生物' : P.kind;
    card('📕 ' + P.n, gdRow(P.em + ' ' + zh(P.n + '是一種' + kind + '。' + P.b)) + (P.td.know ? gdRow('📖 ' + zh(P.td.know), 'background:#e8f6ff') : '') +
      gdRow('🏡 ' + zh('在守護家園裡:' + P.td.tip), 'background:#fff7d6') + (isNew ? gdRow(zh('「要小心的生物」書裡多了:' + P.n), 'font-size:19px') : ''), P.n + '。' + (P.td.know || P.b));
  }
  function toolCard(k, D) {      // 防治派:第一次蓋、第一次演化成某種工具,跳出發明史和用途
    const G = gdSave(); if (!D.k || G.seenT[k]) return false; G.seenT[k] = 1; save();
    card('🛠️ ' + (D.em || '👒') + ' ' + D.n, gdRow(zh(D.d)) + gdRow('📖 ' + zh(D.k), 'background:#e8f6ff'), D.n + '。' + D.k); return true;
  }
  function reactCard(r) {
    const G = gdSave(), R = GD.REACT[r]; if (G.seenR[r]) return false; G.seenR[r] = 1; save();
    card('🔬 ' + R.em + ' ' + R.n, gdRow(zh('剛剛發生了:' + R.d)) + gdRow('📖 ' + zh(R.k), 'background:#e8f6ff'), R.n + '。' + R.k); return true;
  }

  /* ---------- 事件 → 特效 ---------- */
  function events(now) {
    W.ev.forEach(e => {
      if (e.k === 'shot' || e.k === 'zap' || e.k === 'pulse') fx.push(Object.assign({ t0: now }, e));
      else if (e.k === 'react') { fx.push({ k: 'react', t0: now, x: e.x, y: e.y, em: GD.REACT[e.r].em }); SND.pop(); const R = GD.REACT[e.r]; if (!reactCard(e.r)) once('r:' + e.r, R.em + ' ' + R.n + '!' + R.d, 3000); }
      else if (e.k === 'spawn') pestCard(e.id);
      else if (e.k === 'cap') { const P = W.PD[e.id]; fx.push({ k: 'cap', t0: now, x: e.x, y: e.y, em: P.em, box: e.cls === 'insect' ? '🫙' : '🥅', g: Math.round(P.td.reward * W.mod.gold) }); SND.eel(); }
      else if (e.k === 'leak') { perfMiss(); fx.push({ k: 'leak', t0: now }); SND.soft(); if (e.blocked) toast('再生護盾擋住了一次!'); else once('leak', '害蟲碰到家門,少一顆心!'); }
      else if (e.k === 'tired') { const h = W.heroes.find(h => h.id === e.id); once('t:' + e.id, heroName(h) + '累了,回家休息一下再回來'); }
      else if (e.k === 'broken') { SND.soft(); once('broken', (e.ok === 'cage' ? '籠子' : '網子') + '被打壞了' + (e.n ? ',關著的害蟲跑出來了' : '') + '!點它可以修', 2800); }
      else if (e.k === 'policy') fx.push({ k: 'pulse', t0: now, x: e.x, y: e.y, r: 120, el: 'policy' });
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
    W.zones.forEach(z => ring(z.x, z.y, z.r, GD_ZONE[z.k]));
    if (W.night) { g.fillStyle = 'rgba(20,30,90,.34)'; g.fillRect(0, 0, BW, BH); W.towers.filter(t => t.k === 'light').forEach(t => ring(t.x, t.y, t.stat.rng, 'rgba(255,245,160,.18)')); }
    // 建塔點和範圍
    M.spots.forEach((s, i) => { if (!W.towers.some(t => t.si === i)) { ring(s[0], s[1], 26, 'rgba(255,255,255,.35)', i === selSpot ? '#ffb300' : 'rgba(255,255,255,.95)', 3, [6, 6]); label('🔨', s[0], s[1], 18); } });
    if (selSpot >= 0) ring(M.spots[selSpot][0], M.spots[selSpot][1], 110, 'rgba(255,255,255,.12)', 'rgba(255,255,255,.7)', 2, [8, 8]);
    if (selTower && selTower.stat.rng) ring(selTower.x, selTower.y, selTower.stat.rng, placing ? 'rgba(255,220,0,.16)' : 'rgba(255,255,255,.14)', placing ? '#ffd400' : 'rgba(255,255,255,.8)', placing ? 4 : 2);
    if (W.t < W.boostT) W.towers.filter(t => t.stat.power).forEach(t => ring(t.x, t.y, 34, 'rgba(255,230,0,.35)'));      // 全力供電
    // 路上的籠子、網子
    W.objs.forEach(o => {
      g.save(); if (o.rest > 0) g.globalAlpha = .4; ring(o.x, o.y, 19, 'rgba(90,60,20,.45)', '#fff', 2);      // 深色底:路是淺色的
      label(o.k === 'cage' ? '🧺' : o.shock ? '⚡' : '🥅', o.x, o.y, 30); g.restore();
      if (o.rest > 0) label('🔧', o.x + 16, o.y - 16, 16); else if (o.hp < o.max) barAt(o.x, o.y - 26, o.hp / o.max, 30);
    });
    // 塔
    W.towers.forEach(t => {
      ring(t.x, t.y, 27, t.pause > 0 ? '#bbb' : GD_SC[t.D.sc], '#fff', 3); label(t.D.em, t.x, t.y + 1, 30);
      if (!t.D.pol) { const w = t.lv > 6 ? 9 : 13; for (let i = 0; i < t.lv; i++) label('⭐', t.x - (t.lv - 1) * w / 2 + i * w, t.y + 32, t.lv > 6 ? 10 : 12); }
      if (t.D.pol) { g.fillStyle = '#7a4a10'; label('×' + t.uses, t.x + 24, t.y + 24, 17); }      // 政策還能發布幾次
      if (t.stat.power && !GD.powered(W, t)) label('🔌', t.x - 22, t.y - 22, 18);
      if (t.p1) { g.fillStyle = t.p3 ? '#e8483c' : t.p2 ? '#ff9a2e' : '#ffd23d'; g.beginPath(); g.arc(t.x + 21, t.y - 21, 7, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); }      // 特化過:右上角小圓點(橘色 = 兩次)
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
      if (p.trap) label('🧺', p.x, y + 6, 26);      // 關在籠子裡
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
      else if (f.k === 'pulse') { const em = { music: '🎵', policy: '📜' }[f.el]; g.globalAlpha = a * .8; ring(f.x, f.y, f.r * (t / D), null, GD_EL[f.el] || '#ffd400', 3); if (em) label(em, f.x + 20, f.y - 30 - t / 20, 20); g.globalAlpha = 1; }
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
  function tick(now) {
    if (window.__gd.auto) GD.bot(W, window.__gd.auto, window.__gd.spec);      // 冒煙測試用:自動建塔
    GD.step(W); events(now); if (W.lost) lose(); else if (W.won) win();
  }
  const loop = now => {
    if (phase === 'play' && !paused) {
      acc += Math.min(50, now - last);
      while (acc >= 1000 / 60 && phase === 'play' && !FRZ.on) { acc -= 1000 / 60; tick(now); }      // 知識卡打開:這一格剩下的步數也停
    }
    last = now; if (now - uiT > 250) { uiT = now; ui(); }
    draw(now); if (!stopped) raf = vRAF(loop);
  };
  window.__gd = { get W() { return W; }, get phase() { return phase; }, auto: null, spec: null, setSpd, mk, starHelp,
    run: n => { for (let i = 0; i < n && phase === 'play' && !FRZ.on; i++) tick(vnow()); } };      // run:冒煙測試直接推進 n 步(無頭瀏覽器很少有畫面影格)
  mk(); last = vnow(); raf = vRAF(loop);
  say(L.t); if (gi === 0) once('start', '點路旁的圓圈蓋塔,蓋好按「▶ 開始」', 3600);
  return {
    stop() { stopped = true; vCAF(raf); },
    hint() { say(L.hint); toast(L.hint, 4200); }
  };
};
