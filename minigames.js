'use strict';
/* ===== 共用工具 ===== */
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
function makeDrag(el, onEnd) {
  el.onpointerdown = e => {
    e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (x) { }
    el.style.zIndex = 9;
    const sx = e.clientX, sy = e.clientY, ox = el.offsetLeft, oy = el.offsetTop;
    el.onpointermove = ev => { el.style.left = ox + (ev.clientX - sx) / SC + 'px'; el.style.top = oy + (ev.clientY - sy) / SC + 'px'; };
    el.onpointerup = ev => { el.onpointermove = el.onpointerup = null; el.style.zIndex = 2; onEnd(ev); };
  };
}
const svgPoint = (svg, e, vw, vh) => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) * vw / r.width, (e.clientY - r.top) * vh / r.height]; };

/* ===== 上色(風景素描、明信片共用),寫實質感:高光、紙張顆粒、暗角 ===== */
function colorGame(play, done, regs, extra, init) {
  const filled = new Set(); let col = PAL[0];
  play.innerHTML = `<svg id="sv" class="frame" viewBox="0 0 600 400" width="720" height="480" style="position:absolute;left:28px;top:18px;background:#fffdf6">
    <defs>
      <filter id="paint" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur in="SourceAlpha" stdDeviation="3" result="b"/><feSpecularLighting in="b" surfaceScale="4" specularConstant=".7" specularExponent="22" lighting-color="#fff" result="s"><feDistantLight azimuth="235" elevation="50"/></feSpecularLighting><feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/><feComposite in="SourceGraphic" in2="s2" operator="arithmetic" k1="0" k2="1" k3=".45" k4="0"/></filter>
      <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .35 0 0 0 0 .3 0 0 0 0 .2 0 0 0 .55 0"/></filter>
      <radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#3a2a10" stop-opacity=".28"/></radialGradient>
    </defs>
    ${regs.map((r, i) => `<g class="rg" data-i="${i}" filter="url(#paint)" fill="#fffdf6" stroke="#3a3a3a" stroke-opacity=".8" stroke-width="1.8" stroke-linejoin="round">${r[1]}</g>`).join('')}
    <g style="pointer-events:none" fill="none" stroke="#3a3a3a" stroke-opacity=".85" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${extra || ''}</g>
    <g id="ink" fill="none" stroke-linecap="round" stroke-linejoin="round" style="pointer-events:none"></g>
    <rect width="600" height="400" filter="url(#grain)" opacity=".2" style="pointer-events:none"/><rect width="600" height="400" fill="url(#vig)" style="pointer-events:none"/></svg>
    <div id="pal" style="position:absolute;left:790px;top:18px;width:206px;display:flex;flex-wrap:wrap;gap:6px"></div>`;
  const pal = document.getElementById('pal');
  PAL.forEach((c, i) => {
    const b = document.createElement('button');
    b.style.cssText = `width:62px;height:62px;border-radius:50%;border:5px solid ${i ? '#fff' : '#6b5a3a'};background:${c};box-shadow:0 3px 0 rgba(0,0,0,.2);font-size:26px;padding:0`;
    if (c === '#ffffff') b.textContent = '🧽';
    b.onclick = () => { col = c; SND.pop(); pal.querySelectorAll('button').forEach(x => x.style.borderColor = '#fff'); b.style.borderColor = '#6b5a3a'; };
    pal.appendChild(b);
  });
  // 工具:填色(點一下整塊上色)/ 畫筆(自由畫)/ 橡皮擦(擦掉畫的線)
  let tool = 'fill', size = 7; const strokes = [];
  play.querySelectorAll('.rg').forEach(g => g.onpointerdown = () => {
    if (tool !== 'fill') return;
    g.setAttribute('fill', col === '#ffffff' ? '#fffdf6' : col); SND.pop();
    if (col === '#ffffff') filled.delete(g.dataset.i); else filled.add(g.dataset.i);
  });
  const sv = document.getElementById('sv'), ink = sv.querySelector('#ink'), NS = 'http://www.w3.org/2000/svg';
  sv.style.touchAction = 'none';
  let cur = null;
  const pt = e => svgPoint(sv, e, 600, 400), f1 = n => n.toFixed(1);
  const eraseAt = p => strokes.slice().forEach(s => { if (s.pts.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 12)) { s.el.remove(); strokes.splice(strokes.indexOf(s), 1); } });
  sv.addEventListener('pointerdown', e => {
    if (tool === 'fill') return;
    e.preventDefault(); try { sv.setPointerCapture(e.pointerId); } catch (x) { }
    const p = pt(e);
    if (tool === 'pen') {
      const el = document.createElementNS(NS, 'path'); el.setAttribute('stroke', col); el.setAttribute('stroke-width', size);
      cur = { el, pts: [p], d: `M${f1(p[0])} ${f1(p[1])}l.01 0` }; el.setAttribute('d', cur.d); ink.appendChild(el); strokes.push(cur);
    } else { eraseAt(p); cur = { erase: true }; }
  });
  sv.addEventListener('pointermove', e => {
    if (!cur) return; const p = pt(e);
    if (cur.erase) { eraseAt(p); return; }
    const l = cur.pts[cur.pts.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) < 1.2) return;
    cur.pts.push(p); cur.d += `L${f1(p[0])} ${f1(p[1])}`; cur.el.setAttribute('d', cur.d);
  });
  const end = () => { cur = null; };
  sv.addEventListener('pointerup', end); sv.addEventListener('pointercancel', end);
  // 繼續編輯:還原先前的顏色與畫過的線
  const strokeD = pts => `M${f1(pts[0][0])} ${f1(pts[0][1])}l.01 0` + pts.slice(1).map(p => `L${f1(p[0])} ${f1(p[1])}`).join('');
  if (init) {
    const gs = play.querySelectorAll('.rg');
    Object.keys(init.fills || {}).forEach(i => { if (gs[i]) { gs[i].setAttribute('fill', init.fills[i]); filled.add(String(i)); } });
    (init.strokes || []).forEach(s => {
      if (!s.p || !s.p.length) return;
      const el = document.createElementNS(NS, 'path'); el.setAttribute('stroke', s.c); el.setAttribute('stroke-width', s.w);
      const d = strokeD(s.p); el.setAttribute('d', d); ink.appendChild(el); strokes.push({ el, pts: s.p, d });
    });
  }
  // 目前的內容(每區塊顏色 + 每一筆的軌跡),收藏時一起存起來,下次才能接著編輯
  const getState = () => ({
    fills: Object.fromEntries([...play.querySelectorAll('.rg')].map((g, i) => [i, g.getAttribute('fill')]).filter(([i, f]) => f !== '#fffdf6')),
    strokes: strokes.map(s => ({ c: s.el.getAttribute('stroke'), w: +s.el.getAttribute('stroke-width'), p: s.pts.map(q => [Math.round(q[0] * 10) / 10, Math.round(q[1] * 10) / 10]) }))
  });
  // 工具列
  const bar = document.createElement('div'); bar.style.cssText = 'position:absolute;left:28px;top:512px;width:730px;display:flex;gap:10px;flex-wrap:wrap;align-items:center';
  play.appendChild(bar);
  const tb = {};
  const mk = (key, label, fn) => { const b = btn(label, 0, 0, fn, ''); b.style.position = 'static'; b.style.fontSize = '22px'; b.style.padding = '2px 16px'; bar.appendChild(b); tb[key] = b; return b; };
  const mark = () => { ['fill', 'pen', 'erase'].forEach(k => tb[k].style.boxShadow = k === tool ? '0 0 0 5px #ffb02e' : ''); [3, 7, 14].forEach(s => tb['s' + s].style.boxShadow = s === size ? '0 0 0 5px #ffb02e' : ''); };
  mk('fill', '🪣 填色', () => { tool = 'fill'; mark(); });
  mk('pen', '✏️ 畫筆', () => { tool = 'pen'; mark(); });
  mk('erase', '🧽 橡皮擦', () => { tool = 'erase'; mark(); });
  mk('s3', '· 細', () => { size = 3; if (tool === 'fill') tool = 'pen'; mark(); });
  mk('s7', '● 中', () => { size = 7; if (tool === 'fill') tool = 'pen'; mark(); });
  mk('s14', '⬤ 粗', () => { size = 14; if (tool === 'fill') tool = 'pen'; mark(); });
  mk('undo', '↩ 還[ㄏㄨㄢˊ]原', () => { const s = strokes.pop(); if (s) s.el.remove(); });
  mk('clr', '🗑 清除畫筆', () => { strokes.splice(0).forEach(s => s.el.remove()); });
  mark();
  put(play, btn('✅ 完成', 776, 560, () => {
    if (!filled.size && !strokes.length) { SND.soft(); toast('先塗一點顏色,或畫幾筆吧'); return; }
    done(document.getElementById('sv').innerHTML, getState());
  }, 'ok'));
  say('選一個顏色。可以點圖案填色,也可以選畫筆,自己畫畫。畫好了,就按完成');
  return {
    hint() {
      const k = regs.findIndex((r, i) => !filled.has(String(i))); if (k < 0) return;
      const g = play.querySelectorAll('.rg')[k];
      g.setAttribute('stroke', '#ffb02e'); g.setAttribute('stroke-width', 6);
      setTimeout(() => { g.setAttribute('stroke', '#3a3a3a'); g.setAttribute('stroke-width', 1.8); }, 1800);
      say('這裡還沒有顏色喔');
    }
  };
}
function saveCard(key, title, svg, st) { S.cards = S.cards || {}; S.cards[key] = { t: title, svg, st }; save(); }

// 舊版收藏沒有存「顏色與筆畫」,從存下來的圖形裡讀回來,讓舊的明信片也能繼續編輯
function stateFromSvg(svg) {
  const box = document.createElement('div'); box.innerHTML = `<svg>${svg}</svg>`;
  const fills = {}; box.querySelectorAll('.rg').forEach(g => { const f = g.getAttribute('fill'); if (f && f !== '#fffdf6' && f !== '#fff') fills[g.dataset.i] = f; });
  const strokes = [];
  box.querySelectorAll('#ink path').forEach(p => {
    const pts = []; (p.getAttribute('d') || '').replace(/([ML])\s*(-?[\d.]+)[ ,](-?[\d.]+)/g, (m, c, x, y) => { pts.push([+x, +y]); return m; });
    if (pts.length) strokes.push({ c: p.getAttribute('stroke'), w: +p.getAttribute('stroke-width'), p: pts });
  });
  return { fills, strokes };
}
// 從收藏回到編輯畫面;完成後存回同一張,並回到收藏
function editCard(key) {
  const c = S.cards && S.cards[key]; if (!c) return;
  const st = c.st || stateFromSvg(c.svg), back = () => { home(); collection(); };
  if (key.startsWith('card_')) postcard(key.slice(5), back, st, back);
  else if (key.startsWith('scene_')) { const l = LOCS.find(x => x.id === key.slice(6)); if (l) scenePostcard(l, back, st, back); }
  else if (key === 'sketch_wharf') { window.__editInit = st; playGame(LOCS[2], 'sketch', back); }
}

// 漁人碼頭:風景素描(完成後收藏)
GAMES.sketch = (play, done) => {
  const init = window.__editInit; window.__editInit = null;
  return colorGame(play, (svg, st) => { saveCard('sketch_wharf', '漁人碼頭風景', svg, st); toast('已收藏到收藏冊'); done(); }, SKETCH_WHARF.regs, SKETCH_WHARF.extra, init);
};

/* ===== 景點明信片:每個景點一張精緻的插圖(scenes.js),完成後收藏 ===== */
function scenePostcard(loc, done, init, onLeave) {
  const make = SCENES[loc.scene]; if (!make) { done && done(); return; }
  const art = make();
  const sc = screen('bg-game', `<div class="title" style="top:14px;font-size:34px">${zh((init ? '繼續編輯' : '幫') + loc.n + '的明信片' + (init ? '' : '上色'))}</div><div id="play"></div>`);
  if (onLeave) put(sc, btn('🏠 先離開', 14, 14, onLeave, '')).style.zIndex = 6;
  const play = sc.querySelector('#play');
  const frame = `<rect x="7" y="7" width="586" height="386" rx="16" stroke="#ef8a8a" stroke-width="10" stroke-dasharray="30 18"/>
    <rect x="7" y="7" width="586" height="386" rx="16" stroke="#6fa8ef" stroke-width="10" stroke-dasharray="30 18" stroke-dashoffset="24"/>
    <g transform="translate(500 22)"><rect width="74" height="90" fill="#fffdf2" stroke="#d99" stroke-width="3" stroke-dasharray="5 4"/><text x="37" y="64" font-size="46" text-anchor="middle" stroke="none" fill="#333">${loc.e}</text></g>
    <circle cx="470" cy="64" r="30" stroke="#8a8a8a" stroke-width="2"/><path d="M432 54 H508 M432 66 H508 M432 78 H508" stroke="#8a8a8a" stroke-width="2"/>`;
  colorGame(play, (svg, st) => { saveCard('scene_' + loc.id, loc.n + '的明信片', svg, st); SND.ok(); toast(init ? '明信片已更新!' : '明信片已收藏!'); setTimeout(done, 900); }, art.regs, art.extra + frame, init);
}

/* ===== 明信片:朋友插圖 + 景點背景 + 郵票郵戳,完成後收藏 ===== */
const FRIEND_BG = { mochi: 'oldst', biscuit: 'fort', dot: 'wharf', tide: 'mangrove', pen: 'mangrove', mud: 'mangrove' };
function postcard(f, done, init, onLeave) {
  const F = FRIENDS[f], art = FRIEND_ART[f], bg = BG_ART[FRIEND_BG[f]];
  const sc = screen('bg-game', `<div class="title" style="top:14px;font-size:36px">${zh((init ? '繼續編輯' : '幫') + F.n + '的明信片' + (init ? '' : '上色'))}</div><div id="play"></div>`);
  if (onLeave) put(sc, btn('🏠 先離開', 14, 14, onLeave, '')).style.zIndex = 6;   // 編輯舊明信片時,可以不存檔就離開
  const play = sc.querySelector('#play');
  const T = 'translate(160 62) scale(1.4)';
  const regs = bg.regs.concat(art.regs.map(([n, s]) => [F.n + n, `<g transform="${T}">${s}</g>`]));
  const frame = `<rect x="7" y="7" width="586" height="386" rx="16" stroke="#ef8a8a" stroke-width="10" stroke-dasharray="30 18"/>
    <rect x="7" y="7" width="586" height="386" rx="16" stroke="#6fa8ef" stroke-width="10" stroke-dasharray="30 18" stroke-dashoffset="24"/>
    <g transform="translate(500 22)"><rect width="74" height="90" fill="#fffdf2" stroke="#d99" stroke-width="3" stroke-dasharray="5 4"/><g transform="translate(5 21) scale(.3)">${iconInner(f)}</g></g>
    <circle cx="470" cy="64" r="30" stroke="#8a8a8a" stroke-width="2"/><path d="M432 54 H508 M432 66 H508 M432 78 H508" stroke="#8a8a8a" stroke-width="2"/>`;
  const extra = bg.extra + frame + `<g transform="${T}">${art.extra}</g>`;
  colorGame(play, (svg, st) => { saveCard('card_' + f, F.n + '的明信片', svg, st); SND.ok(); toast(init ? '明信片已更新!' : '明信片已收藏!'); setTimeout(done, 900); }, regs, extra, init);
}

/* ===== 1. 找不同:三回合,差異愈來愈多、愈來愈小 ===== */
GAMES.diff = (play, done) => {
  // 差異編號 → [x, y, 半徑]
  const HS = [[340, 46, 34], [90, 48, 40], [74, 100, 34], [193, 190, 40], [311, 208, 26], [136, 166, 18], [250, 158, 18], [207, 92, 26], [52, 149, 18], [250, 226, 20], [60, 66, 16], [162, 262, 20], [312, 100, 40]];
  const town = alt => {
    const a = id => alt.has(id);
    return `<svg class="frame" viewBox="0 0 400 300" width="480" height="360"><rect width="400" height="300" fill="#bde3ff"/>
    ${a(0) ? '' : '<circle cx="340" cy="46" r="26" fill="#ffd54a"/>'}
    ${a(1) ? '' : '<g fill="#fff"><ellipse cx="90" cy="48" rx="34" ry="12"/><circle cx="78" cy="42" r="13"/><circle cx="102" cy="40" r="15"/></g>'}
    <rect y="236" width="400" height="64" fill="#d8b98a"/>
    <rect x="26" y="118" width="96" height="118" fill="#e8794a"/><polygon points="16,118 74,76 132,118" fill="${a(2) ? '#4caf50' : '#8d4b2f'}"/>
    ${a(8) ? '' : '<rect x="40" y="136" width="24" height="26" fill="#fff6c2"/>'}<rect x="82" y="136" width="24" height="26" fill="#fff6c2"/><rect x="52" y="190" width="26" height="46" fill="#7a4a2a"/>
    <rect x="150" y="146" width="86" height="90" fill="${a(3) ? '#8fd3a0' : '#f2c14e'}"/><polygon points="142,146 193,110 244,146" fill="#8d4b2f"/><rect x="176" y="190" width="34" height="46" fill="#7a4a2a"/>
    <rect x="262" y="104" width="100" height="132" fill="#e8794a"/><polygon points="252,104 312,62 372,104" fill="#8d4b2f"/>
    <rect x="296" y="180" width="30" height="56" fill="${a(4) ? '#3f7de0' : '#7a4a2a'}"/><rect x="276" y="124" width="22" height="24" fill="#fff6c2"/><rect x="326" y="124" width="22" height="24" fill="#fff6c2"/>
    <circle cx="136" cy="166" r="11" fill="${a(5) ? '#3f7de0' : '#e53935'}"/>${a(6) ? '' : '<circle cx="250" cy="158" r="11" fill="#e53935"/>'}
    ${a(7) ? '<line x1="193" y1="110" x2="193" y2="84" stroke="#333" stroke-width="3"/><polygon points="193,84 220,92 193,100" fill="#e53935"/>' : ''}
    <circle cx="250" cy="226" r="14" fill="${a(9) ? '#f48fb1' : '#6fc56a'}"/>
    ${a(10) ? '<text x="52" y="76" font-size="20">🐦</text>' : ''}${a(11) ? '<text x="150" y="268" font-size="24">🐈</text>' : ''}
    ${a(12) ? '<path d="M270 98 q42 16 84 0" stroke="#e53935" stroke-width="4" fill="none"/>' : ''}</svg>`;
  };
  const ROUNDS = [4, 5, 6]; const RS = loadResume(); let r = RS ? RS.r : 0, found, diffs, stopped = false;
  function round() {
    diffs = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(0, ROUNDS[r]); found = new Set();
    play.innerHTML = `<div style="position:absolute;left:20px;top:70px">${town(new Set())}</div><div style="position:absolute;left:524px;top:70px">${town(new Set(diffs))}</div>
      <div class="say" id="cnt" style="left:300px;top:470px;font-size:30px;padding:0 24px">${zh('第' + (r + 1) + '關')}  ${zh('找到')} 0/${diffs.length}</div>`;
    play.querySelectorAll('svg').forEach(s => s.onpointerdown = e => {
      const [x, y] = svgPoint(s, e, 400, 300);
      const hit = diffs.find(id => !found.has(id) && Math.hypot(HS[id][0] - x, HS[id][1] - y) < HS[id][2] + 10);
      if (hit === undefined) { SND.soft(); play.querySelectorAll('svg').forEach(v => { v.insertAdjacentHTML('beforeend', `<text class="xx" x="${x - 8}" y="${y + 8}" font-size="22" fill="#e53935">✖</text>`); setTimeout(() => v.querySelectorAll('.xx').forEach(n => n.remove()), 500); }); return; }
      found.add(hit); SND.pop();
      play.querySelectorAll('svg').forEach(v => v.insertAdjacentHTML('beforeend', `<circle cx="${HS[hit][0]}" cy="${HS[hit][1]}" r="${HS[hit][2]}" fill="none" stroke="#2ecc71" stroke-width="5"/>`));
      document.getElementById('cnt').innerHTML = zh('第' + (r + 1) + '關') + '  ' + zh('找到') + ` ${found.size}/${diffs.length}`;
      if (found.size === diffs.length) { SND.ok(); r++; if (r >= ROUNDS.length) done(); else { saveResume({ r }); toast('很棒!下一關更多喔'); setTimeout(() => !stopped && round(), 1200); } }
    });
    say('找出左右兩張圖,' + ROUNDS[r] + '個不一樣的地方');
  }
  round();
  return {
    stop() { stopped = true; },
    hint() {
      const id = diffs.find(i => !found.has(i)); if (id === undefined) return;
      const s = play.querySelectorAll('svg')[1];
      s.insertAdjacentHTML('beforeend', `<circle class="hn" cx="${HS[id][0]}" cy="${HS[id][1]}" r="${HS[id][2] + 18}" fill="none" stroke="#ffb02e" stroke-width="5" stroke-dasharray="8"/>`);
      setTimeout(() => s.querySelectorAll('.hn').forEach(n => n.remove()), 2000); say('看看橘色圈圈的地方');
    }
  };
};

/* ===== 2. 知識問答:八題抽五題,四選一 ===== */
GAMES.quiz = (play, done, loc) => {
  const POOL = [
    { q: '紅毛城是什麼顏色的?', o: ['紅色', '藍色', '綠色', '黃色'], a: 0 },
    { q: '淡水河最後會流到哪裡?', o: ['沙漠', '大海', '高山', '森林'], a: 1 },
    { q: '紅毛城以前是哪一國的領事館?', o: ['英國', '日本', '法國', '埃及'], a: 0 },
    { q: '紅毛城最早是哪一國的人蓋的?', o: ['西班牙', '韓國', '印度', '美國'], a: 0 },
    { q: '淡水有一種小吃,是用豆腐皮包粉絲,叫什麼?', o: ['阿給', '漢堡', '披薩', '壽司'], a: 0 },
    { q: '漁人碼頭有一座有名的橋,叫什麼橋?', o: ['情人橋', '金門大橋', '鐵橋', '斷橋'], a: 0 },
    { q: '種子會在樹上先發芽的樹,叫什麼?', o: ['水筆仔', '椰子樹', '香蕉樹', '松樹'], a: 0 },
    { q: '男生招潮蟹有什麼特別的地方?', o: ['有一隻特別大的螯', '會飛', '有翅膀', '有四隻眼睛'], a: 0 }
  ];
  const RS = loadResume();
  const Q = RS ? RS.Q : shuffle((loc && loc.quiz && loc.quiz.length) ? loc.quiz : POOL).slice(0, 5).map(q => { const right = q.o[q.a], o = shuffle(q.o); return { q: q.q, o, a: o.indexOf(right) }; });
  let i = RS ? RS.i : 0, mistakes = 0;
  const render = () => {
    const q = Q[i];
    play.innerHTML = `<div class="say" style="left:62px;top:40px;width:900px;text-align:center;font-size:40px;box-sizing:border-box">${zh(q.q)}</div>` +
      q.o.map((t, k) => `<button class="btn opt" data-k="${k}" style="left:${[90, 540][k % 2]}px;top:${[220, 400][Math.floor(k / 2)]}px;width:390px;height:130px">${zh(t)}</button>`).join('') +
      `<div class="say" style="left:370px;top:590px;font-size:26px;padding:0 24px">${zh('第' + (i + 1) + '題')} / ${zh('共' + Q.length + '題')}</div>`;
    play.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      say(q.o[b.dataset.k]);
      if (+b.dataset.k === q.a) { SND.ok(); b.style.background = '#c4ecb0'; setTimeout(() => { i++; if (i >= Q.length) { toast(mistakes === 0 ? '全部答對!太厲害了!⭐⭐⭐' : '完成!⭐⭐'); done(); } else { saveResume({ Q, i }); render(); } }, 800); }
      else { SND.soft(); mistakes++; b.classList.add('shake'); b.style.opacity = .4; b.disabled = true; setTimeout(() => b.classList.remove('shake'), 400); toast('再想想看喔'); }
    });
    say(q.q);
  };
  render();
  return { hint() { const q = Q[i]; const bad = [...play.querySelectorAll('.opt')].find(b => +b.dataset.k !== q.a && !b.disabled); if (bad) { bad.disabled = true; bad.style.opacity = .4; say('這個不是答案'); } } };
};

/* ===== 3. 密碼鎖(像《12 locks》):兩道鎖,找線索、算出密碼 ===== */
GAMES.lock = (play, done) => {
  const RS = loadResume(); let stage = RS ? RS.stage : 0, code, tries = 0; const dig = [0, 0, 0];
  function draw(clueHTML, title, tip) {
    play.innerHTML = `<div class="say" style="left:28px;top:6px;font-size:28px;padding:0 24px">${zh(title)}</div>
      <div id="clue" style="position:absolute;left:28px;top:70px;width:560px;height:340px">${clueHTML}</div>
      <div class="say" style="left:28px;top:430px;width:560px;box-sizing:border-box;font-size:26px;padding:0 24px">${zh(tip)}</div>
      <div class="say" style="left:620px;top:70px;width:370px;height:360px;box-sizing:border-box;text-align:center;padding:10px" id="dials"></div>`;
    const d = document.getElementById('dials');
    d.innerHTML = `<div style="font-size:50px">🔒</div><div id="row3" style="display:flex;justify-content:center;gap:12px"></div>`;
    const row = d.querySelector('#row3');
    dig.fill(0);
    for (let k = 0; k < 3; k++) {
      const col = document.createElement('div'); col.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:4px';
      const up = btn('▲', 0, 0, () => { dig[k] = (dig[k] + 1) % 10; num.textContent = dig[k]; }, '', 74); up.style.position = 'static'; up.style.padding = '0';
      const num = document.createElement('div'); num.style.cssText = 'font-size:70px;font-weight:700;background:#fff;border-radius:18px;width:84px;box-shadow:inset 0 3px 0 rgba(0,0,0,.12)'; num.textContent = 0;
      const dn = btn('▼', 0, 0, () => { dig[k] = (dig[k] + 9) % 10; num.textContent = dig[k]; }, '', 74); dn.style.position = 'static'; dn.style.padding = '0';
      col.append(up, num, dn); row.appendChild(col);
    }
    const open = btn('🔓 開鎖', 0, 0, () => {
      if (dig.join('') === code.join('')) { SND.ok(); toast('喀啦!鎖打開了!'); stage++; if (stage >= 2) done(); else { saveResume({ stage }); setTimeout(next, 1300); } }
      else { tries++; SND.bad(); d.classList.add('shake'); setTimeout(() => d.classList.remove('shake'), 400); toast('密碼不對喔,再數一數、算一算'); }
    }, 'go'); open.style.position = 'static'; open.style.marginTop = '14px'; d.appendChild(open);
  }
  function next() {
    if (stage === 0) { // 數一數
      const n = [rnd(2, 6), rnd(2, 6), rnd(2, 6)]; code = n;
      const cells = shuffle([...Array(8 * 4).keys()]); let ci = 0, html = '<div style="position:absolute;inset:0;background:#fffbe8;border-radius:24px;border:5px solid #f1e1b0"></div>';
      const put1 = e => { const c = cells[ci++], x = 20 + (c % 8) * 66 + rnd(-6, 6), y = 18 + Math.floor(c / 8) * 78 + rnd(-6, 6); html += `<div class="it" style="position:absolute;left:${x}px;top:${y}px;font-size:46px">${e}</div>`; };
      n.forEach((cnt, k) => { for (let i = 0; i < cnt; i++) put1(['⭐', '🚩', '🌸'][k]); });
      for (let i = 0; i < rnd(4, 6); i++) put1(rand(['🍎', '🐝', '🍀']));
      draw(html, '第一道鎖:數一數', '數一數,星星、旗子、花朵各有幾個?照順序輸入密碼');
      say('數一數,星星、旗子、花朵各有幾個,照順序輸入密碼');
    } else { // 算一算,信封
      const a = rnd(1, 5), b = rnd(1, 4), p = rnd(5, 9), q = rnd(1, p), m = rnd(1, 3), n2 = rnd(1, 3);
      code = [a + b, p - q, m * n2];
      const notes = [`${a} + ${b} = ?`, `${p} − ${q} = ?`, `${m} × ${n2} = ?`];
      let html = '<div style="position:absolute;inset:0;background:#fffbe8;border-radius:24px;border:5px solid #f1e1b0"></div>';
      notes.forEach((t, k) => { html += `<div class="env" data-t="${t}" style="position:absolute;left:${30 + k * 175}px;top:${100 + (k % 2) * 80}px;width:150px;height:110px;background:#ffe9a0;border-radius:16px;border:4px solid #f4b942;text-align:center;font-size:30px;line-height:100px;cursor:pointer;box-shadow:0 5px 0 #e2cf9a">✉️ ${k + 1}</div>`; });
      draw(html, '第二道鎖:算一算', '點開三封信,算出答案,照順序輸入密碼');
      play.querySelectorAll('.env').forEach(e => e.onclick = () => { SND.pop(); e.textContent = e.dataset.t; e.style.background = '#fff'; e.style.fontSize = '34px'; say(e.dataset.t.replace('−', '減').replace('×', '乘').replace('+', '加').replace('=', '等於').replace('?', '多少')); });
      say('點開三封信,算出答案,照順序輸入密碼');
    }
  }
  next();
  return { hint() { const k = Math.floor(Math.random() * 3); say('第' + (k + 1) + '個數字是' + code[k]); toast('第' + (k + 1) + '個數字是 ' + code[k]); } };
};

/* ===== 4. 畫線保護(像《Draw Cat》):在蜜蜂飛來之前,畫線保護小鰻,撐到時間結束就過關 ===== */
GAMES.bridge = (play, done) => {
  const W = 1024, H = 540, GY = 480, EX = 512, EY = GY - 30, ER = 30, BR = 11, LW = 5;
  const STAGES = [
    { ink: 650, time: 6, hives: [[110, 110]], n: 5, sp: 1.9 },
    { ink: 750, time: 7, hives: [[110, 110], [914, 110]], n: 4, sp: 2.1 },
    { ink: 850, time: 8, hives: [[110, 110], [914, 110], [512, 36]], n: 4, sp: 2.3 }
  ];
  const RS = loadResume();
  let si = RS ? RS.si : 0, lines = [], cur = null, ink, bees = [], phase = 'draw', t0 = 0, sad = 0, stopped = false, raf;
  play.innerHTML = `<canvas id="cv" width="${W}" height="${H}" style="position:absolute;left:0;top:40px;touch-action:none"></canvas>
    <div class="say" id="inkbar" style="left:20px;top:0;font-size:24px;padding:0 20px;z-index:3"></div>`;
  const cv = document.getElementById('cv'), g = cv.getContext('2d');
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  const S0 = () => STAGES[Math.min(si, STAGES.length - 1)];
  function makeBees() {
    bees = []; let k = 0;
    S0().hives.forEach(h => { for (let i = 0; i < S0().n; i++) bees.push({ hx: h[0], hy: h[1], x: h[0] + rnd(-16, 16), y: h[1] + rnd(-14, 14), rel: i * 380 + k * 160, ph: Math.random() * 6 }); k++; });
  }
  function showInk() { const n = Math.max(0, Math.round(ink / S0().ink * 12)); document.getElementById('inkbar').innerHTML = zh('第' + (si + 1) + '關') + ' ' + zh('墨水') + ' ' + '▮'.repeat(n) + '▯'.repeat(12 - n); }
  function reset(keepLines) { phase = 'draw'; makeBees(); if (!keepLines) { lines = []; ink = S0().ink; } showInk(); }
  cv.onpointerdown = e => { if (phase !== 'draw') return; try { cv.setPointerCapture(e.pointerId); } catch (x) { } cur = [pos(e)]; };
  cv.onpointermove = e => {
    if (!cur) return; const p = pos(e), q = cur[cur.length - 1], d = Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (d < 8 || ink < d) return; ink -= d; cur.push(p); showInk();
  };
  cv.onpointerup = cv.onpointercancel = () => { if (cur && cur.length > 1) lines.push(cur); cur = null; };
  const allSegs = () => { const out = []; lines.forEach(pl => { for (let i = 1; i < pl.length; i++) out.push([pl[i - 1], pl[i]]); }); return out; };
  function start() {
    if (phase !== 'draw') return;
    if (cur) { if (cur.length > 1) lines.push(cur); cur = null; }
    phase = 'run'; t0 = performance.now(); SND.bird(); say('蜜蜂來了!');
  }
  function step(now) {
    const sg = allSegs(), el = now - t0, dizzy = zapped(), sp = S0().sp;
    for (const b of bees) {
      if (el < b.rel) continue;
      if (dizzy) { b.dz = 1; continue; } b.dz = 0;
      for (let sub = 0; sub < 2; sub++) {
        let dx = EX - b.x, dy = EY - b.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
        const w = Math.sin(now / 260 + b.ph) * 1.1;                       // 左右晃一晃,才會繞過線的邊緣
        b.x += (dx * sp - dy * w) / 2; b.y += (dy * sp + dx * w) / 2;
        for (const [a, c] of sg) {
          const ux = c[0] - a[0], uy = c[1] - a[1], l2 = ux * ux + uy * uy || 1;
          let t = ((b.x - a[0]) * ux + (b.y - a[1]) * uy) / l2; t = Math.max(0, Math.min(1, t));
          const px = a[0] + t * ux, py = a[1] + t * uy; let nx = b.x - px, ny = b.y - py; const dd = Math.hypot(nx, ny), rr = BR + LW;
          if (dd < rr) { if (dd < 1e-6) { nx = 0; ny = -1; } else { nx /= dd; ny /= dd; } b.x += nx * (rr - dd); b.y += ny * (rr - dd); }
        }
        if (b.y > GY - BR) b.y = GY - BR;
      }
      if (Math.hypot(b.x - EX, b.y - EY) < ER + BR - 4) {
        phase = 'draw'; sad = now + 1400; SND.soft(); toast('哎呀,被叮到了!改一改再試試'); say('哎呀,被叮到了,改一改再試試'); makeBees(); return;
      }
    }
    if (el >= S0().time * 1000) {
      phase = 'won'; SND.ok(); si++; bees.forEach(b => { b.rel = 1e9; });
      if (si >= STAGES.length) { toast('三關全部通過!蜜蜂都回家了'); done(); }
      else { saveResume({ si }); toast('撐住了!蜜蜂回家了,下一關更多喔'); setTimeout(() => { if (!stopped) reset(false); }, 1500); }
    }
  }
  function drawEel(now) {
    const a = S.active === 'a', happy = now > sad;
    g.save(); g.translate(EX, EY); g.lineWidth = 3; g.strokeStyle = '#4a3826';
    g.fillStyle = a ? '#ffa23a' : '#fffdf6'; g.beginPath(); g.arc(0, 0, ER, 0, 7); g.fill(); g.stroke();
    if (a) { g.strokeStyle = '#fffdf6'; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 20, 2.2, 5.2); g.stroke(); }
    else { g.fillStyle = '#4a3826'; [[-14, -8, 6], [-6, 16, 5], [16, 12, 7], [14, -16, 4]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); }
    g.fillStyle = '#4a3826'; g.beginPath(); g.arc(-9, -4, 4.5, 0, 7); g.arc(10, -4, 4.5, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(-7.5, -5.5, 1.6, 0, 7); g.arc(11.5, -5.5, 1.6, 0, 7); g.fill();
    g.strokeStyle = '#4a3826'; g.lineWidth = 2.5; g.lineCap = 'round'; g.beginPath();
    if (happy) g.arc(1, 5, 8, .2, Math.PI - .2); else g.arc(1, 14, 7, Math.PI + .3, -.3);
    g.stroke(); g.restore();
  }
  function render(now) {
    g.clearRect(0, 0, W, H);
    const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#9edcff'); sky.addColorStop(1, '#e9f9ff'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
    g.fillStyle = '#9ad97a'; g.fillRect(0, GY, W, H - GY); g.fillStyle = '#b4e394'; g.fillRect(0, GY, W, 8);
    // 蜂窩
    S0().hives.forEach(h => { g.fillStyle = '#e2a73c'; g.beginPath(); g.ellipse(h[0], h[1], 34, 30, 0, 0, 7); g.fill(); g.strokeStyle = '#a8741f'; g.lineWidth = 4; [-12, 0, 12].forEach(o => { g.beginPath(); g.ellipse(h[0], h[1] + o, 32 - Math.abs(o), 6, 0, 0, 7); g.stroke(); }); g.fillStyle = '#5a3a12'; g.beginPath(); g.arc(h[0], h[1] + 8, 7, 0, 7); g.fill(); });
    // 玩家畫的線
    g.strokeStyle = '#7b4a1f'; g.lineWidth = LW * 2; g.lineCap = 'round'; g.lineJoin = 'round';
    [...lines, ...(cur ? [cur] : [])].forEach(pl => { g.beginPath(); g.moveTo(pl[0][0], pl[0][1]); pl.slice(1).forEach(p => g.lineTo(p[0], p[1])); g.stroke(); });
    drawEel(now);
    // 蜜蜂
    g.font = '26px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    bees.forEach(b => {
      if (phase === 'run' && now - t0 < b.rel) return;
      const wob = phase === 'draw' ? Math.sin(now / 200 + b.ph) * 4 : 0;
      g.fillText('🐝', b.x + wob, b.y + (phase === 'draw' ? Math.cos(now / 240 + b.ph) * 3 : 0));
      if (b.dz) g.fillText('💫', b.x, b.y - 18);
    });
    // 倒數條
    if (phase === 'run') { const f = Math.min(1, (now - t0) / (S0().time * 1000)); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(312, 14, 400, 18); g.fillStyle = '#43a047'; g.fillRect(312, 14, 400 * f, 18); g.strokeStyle = '#6b5a3a'; g.lineWidth = 3; g.strokeRect(312, 14, 400, 18); }
  }
  const loop = now => { if (phase === 'run') step(now); render(now); if (!stopped) raf = requestAnimationFrame(loop); };
  put(play, btn('🐝 放蜜蜂', 540, 600, start, 'go'));
  put(play, btn('↺ 重畫', 790, 600, () => { if (phase === 'draw') reset(false); }, ''));
  reset(false); raf = requestAnimationFrame(loop);
  say('小蜜蜂想找蜂蜜!用手指畫線,擋在小鰻身邊,畫好了就按放蜜蜂。撐到時間結束就過關');
  return {
    stop() { stopped = true; cancelAnimationFrame(raf); },
    hint() { say('畫一個彎彎的屋頂,蓋住小鰻,蜜蜂就叮不到了'); toast('畫一個彎彎的屋頂蓋住小鰻'); }
  };
};

/* ===== 5. 招潮蟹過馬路過河(像《Frogger》):躲車子、跳上浮木,掉進水裡或被撞到就回起點 ===== */
GAMES.cross = (play, done) => {
  const CELL = 64, COLS = 11, FW = COLS * CELL, ROWS = 10, OFF = 16;
  const rowY = r => OFF + r * CELL;
  const roadRows = { 5: 2.2, 6: -3.0, 7: 2.7, 8: -3.6 };
  const riverRows = { 1: [1.4, 192], 2: [-1.9, 160], 3: [1.1, 224] };
  const cars = [], logs = []; let col = 5, row = 9, ride = null, hit = false, finished = false, stopped = false, raf, steps = 0;
  play.innerHTML = `<div id="field" style="position:absolute;left:20px;top:0;width:${FW}px;height:${ROWS * CELL + OFF * 2}px;overflow:hidden;border-radius:28px;box-shadow:0 8px 0 rgba(0,0,0,.15)"></div>
    <div class="say" style="left:750px;top:10px;font-size:22px;padding:0 16px;width:240px;box-sizing:border-box;line-height:1.7">${zh('過馬路,再跳上浮木過河,到對面的樹下!')}</div>`;
  const F = document.getElementById('field');
  let bg = '';
  for (let r = 0; r < ROWS; r++) {
    const c = r === 0 ? '#7fd36d' : riverRows[r] ? '#6fd0e4' : roadRows[r] ? '#8b8f9c' : '#9ad97a';
    bg += `<div style="position:absolute;left:0;top:${rowY(r)}px;width:${FW}px;height:${CELL}px;background:${c};${roadRows[r] ? 'border-top:3px dashed #f1efe6;box-sizing:border-box' : ''}"></div>`;
  }
  F.innerHTML = `<div style="position:absolute;inset:0;background:#9ad97a"></div>${bg}<div id="lg"></div><div id="cr"></div><div id="crab" style="position:absolute;font-size:56px;line-height:${CELL}px;width:${CELL}px;text-align:center;transition:left .12s,top .12s">🦀</div><div style="position:absolute;left:${5 * CELL}px;top:${rowY(0)}px;font-size:56px;line-height:${CELL}px;width:${CELL}px;text-align:center">🌳</div>`;
  const LG = document.getElementById('lg'), CR = document.getElementById('cr'), crab = document.getElementById('crab');
  Object.keys(riverRows).forEach(r => { const [sp, w] = riverRows[r]; let x = rnd(0, 200); while (x < FW + 200) { const el = document.createElement('div'); el.style.cssText = `position:absolute;top:${rowY(r) + 6}px;width:${w}px;height:${CELL - 12}px;background:linear-gradient(#b98a5a,#8d6a3f);border-radius:20px;box-shadow:0 3px 0 rgba(0,0,0,.2)`; LG.appendChild(el); logs.push({ el, x, w, row: +r, sp }); x += w + rnd(110, 170); } });
  Object.keys(roadRows).forEach(r => { const sp = roadRows[r]; let x = rnd(0, 150); while (x < FW + 200) { const el = document.createElement('div'); el.style.cssText = `position:absolute;top:${rowY(r)}px;font-size:48px;line-height:${CELL}px;transform:scaleX(${sp > 0 ? -1 : 1})`; el.textContent = rand(['🚗', '🚕', '🚌', '🛵', '🚚']); CR.appendChild(el); cars.push({ el, x, row: +r, sp }); x += rnd(230, 330); } });
  let cx = col * CELL;
  const place = () => { crab.style.left = cx + 'px'; crab.style.top = rowY(row) + 'px'; };
  place();
  function die(msg, ic) { if (hit) return; hit = true; SND.bad(); crab.textContent = ic; toast(msg); setTimeout(() => { crab.textContent = '🦀'; row = 9; cx = 5 * CELL; ride = null; hit = false; place(); }, 1000); }
  function move(dx, dy) {
    if (finished || hit) return; SND.crab();
    if (dy) { row = Math.max(0, Math.min(9, row + dy)); if (!riverRows[row]) cx = Math.round(cx / CELL) * CELL; }
    if (dx) cx = Math.max(0, Math.min(FW - CELL, cx + dx * CELL));
    place();
    if (row === 0) { finished = true; setTimeout(() => SND.ok(), 200); done(); }
  }
  const keyH = e => { const k = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (k) { e.preventDefault(); move(k[0], k[1]); } };
  addEventListener('keydown', keyH);
  const pad = [['⬆️', 870, 250, 0, -1], ['⬅️', 790, 340, -1, 0], ['⬇️', 870, 340, 0, 1], ['➡️', 950, 340, 1, 0]];
  pad.forEach(([l, x, y, dx, dy]) => { const b = put(play, btn(l, x - 44, y, () => move(dx, dy), 'go', 80)); b.style.padding = '12px 0'; b.style.fontSize = '34px'; b.style.textAlign = 'center'; });
  const loop = () => {
    const zp = zapped();
    cars.forEach(c => { if (!zp) c.x += c.sp; c.el.style.opacity = zp ? .45 : 1; if (c.sp > 0 && c.x > FW + 80) c.x = -120; if (c.sp < 0 && c.x < -120) c.x = FW + 80; c.el.style.left = c.x + 'px'; if (!zp && !hit && !finished && c.row === row && Math.abs(c.x + 28 - (cx + 32)) < 44) die('撞到了!回到起點', '😵'); });
    let on = null;
    logs.forEach(l => { l.x += l.sp; if (l.sp > 0 && l.x > FW + 40) l.x = -l.w - 60; if (l.sp < 0 && l.x < -l.w - 40) l.x = FW + 40; l.el.style.left = l.x + 'px'; if (l.row === row && cx + 32 > l.x + 6 && cx + 32 < l.x + l.w - 6) on = l; });
    if (!hit && !finished && riverRows[row]) {
      if (on) { cx += on.sp; crab.style.transition = 'top .12s'; crab.style.left = cx + 'px'; if (cx < -20 || cx > FW - 44) die('被水沖走了!回到起點', '💦'); }
      else die('掉進水裡了!回到起點', '💦');
    } else crab.style.transition = 'left .12s,top .12s';
    if (!stopped) raf = requestAnimationFrame(loop);
  };
  loop();
  say('用箭頭按鈕移動。馬路上要躲車子,河裡要跳上浮木,掉進水裡或被撞到就回到起點');
  return {
    stop() { stopped = true; cancelAnimationFrame(raf); removeEventListener('keydown', keyH); },
    hint() { say('先等車子開走再往前。到河邊,看準浮木再跳,浮木會帶著你走'); toast('浮木會帶著你走,要提早跳下來'); }
  };
};

/* ===== 6. 渡船裝載(裝箱謎題):每艘船都要剛好坐滿,三關 ===== */
GAMES.ferry = (play, done) => {
  const STAGES = [
    { caps: [8, 7], w: [5, 3, 4, 2, 1], sol: [[5, 3], [4, 2, 1]] },
    { caps: [10, 9, 6], w: [6, 5, 4, 4, 3, 2, 1], sol: [[6, 4], [5, 4], [3, 2, 1]] },
    { caps: [12, 9, 7], w: [7, 6, 5, 4, 3, 2, 1], sol: [[7, 5], [6, 3], [4, 2, 1]] }
  ];
  const EMO = ['🐧', '🐼', '🐰', '🦊', '🐤', '🐻', '🐸', '🐨'];
  const RS = loadResume(); let si = RS ? RS.si : 0, stopped = false;
  function stage() {
    const S2 = STAGES[si], n = S2.caps.length, bw = Math.floor((960 - (n - 1) * 20) / n);
    play.innerHTML = `<div class="say" style="left:62px;top:8px;width:900px;text-align:center;font-size:30px;box-sizing:border-box;padding:0 20px">${zh('第' + (si + 1) + '關')}  ${zh('每艘船都要剛好坐滿')}</div>`;
    const boats = S2.caps.map((cap, b) => {
      const el = document.createElement('div'); el.style.cssText = `position:absolute;left:${32 + b * (bw + 20)}px;top:360px;width:${bw}px;height:210px;background:#c8793c;border:6px solid #8d4b1f;border-radius:30px 30px 100px 100px;box-sizing:border-box`;
      el.innerHTML = `<div class="say" style="left:${bw / 2 - 90}px;top:-70px;font-size:26px;padding:0 20px;white-space:nowrap">${zh('位子')} <b class="sm">0</b> / ${cap}</div>`; play.appendChild(el);
      return { el, cap, items: [] };
    });
    const chips = S2.w.map((w, i) => {
      const el = document.createElement('div'); el.className = 'chip'; el.innerHTML = `${EMO[i]}<small>${w}</small>`; el.style.zIndex = 2;
      const hx = 40 + i * 126, hy = 90; el.style.left = hx + 'px'; el.style.top = hy + 'px'; play.appendChild(el);
      const c = { el, w, hx, hy, boat: -1 };
      makeDrag(el, ev => {
        const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let target = -1;
        boats.forEach((B, k) => { const br = B.el.getBoundingClientRect(); if (cx > br.left && cx < br.right && cy > br.top - 70 && cy < br.bottom) target = k; });
        c.boat = target; SND.pop(); layout();
      });
      return c;
    });
    function layout() {
      boats.forEach(B => B.items = []);
      chips.forEach(c => { if (c.boat >= 0) boats[c.boat].items.push(c); else { c.el.style.left = c.hx + 'px'; c.el.style.top = c.hy + 'px'; } });
      let ok = 0;
      boats.forEach((B, k) => {
        B.items.forEach((c, j) => { c.el.style.left = (32 + k * (bw + 20) + 14 + (j % 3) * 100) + 'px'; c.el.style.top = (330 + 14 + Math.floor(j / 3) * 0 + 0) + 'px'; c.el.style.top = (350 + Math.floor(j / 3) * 100) + 'px'; });
        const s = B.items.reduce((a, c) => a + c.w, 0); B.el.querySelector('.sm').textContent = s;
        B.el.style.borderColor = s === B.cap ? '#43a047' : s > B.cap ? '#e53935' : '#8d4b1f'; if (s === B.cap) ok++;
      });
      if (ok === boats.length) { SND.ok(); si++; if (si >= STAGES.length) { toast('全部坐好了!'); done(); } else { saveResume({ si }); toast('太棒了!下一關更難'); setTimeout(() => !stopped && stage(), 1400); } }
    }
    say('把小動物拖到船上,讓每艘船的位子剛好坐滿');
    window.__ferryHint = () => {
      const b = boats.findIndex(B => B.items.reduce((a, c) => a + c.w, 0) !== B.cap), sol = S2.sol[b < 0 ? 0 : b];
      toast('第' + ((b < 0 ? 0 : b) + 1) + '艘船,試試 ' + sol.join(' + ') + ' = ' + S2.caps[b < 0 ? 0 : b]); say('第' + ((b < 0 ? 0 : b) + 1) + '艘船,試試' + sol.join('加') + '等於' + S2.caps[b < 0 ? 0 : b]);
    };
  }
  stage();
  return { stop() { stopped = true; }, hint() { window.__ferryHint && window.__ferryHint(); } };
};

/* ===== 7. 划船競速(像《瑪利歐賽車》):三條水道換道、閃石頭、撿魚加速,要比對手先到 ===== */
GAMES.race = (play, done) => {
  const LW = 150, LX = 212, BOATY = 480, D = 7000, VIEW = 520;
  let lane = 1, p, rv, slow, boost, items, stopped = false, raf, over = false, runId = 0;
  play.innerHTML = `<div id="rv" style="position:absolute;left:${LX - 10}px;top:0;width:${LW * 3 + 20}px;height:620px;overflow:hidden;border-radius:28px;background:linear-gradient(#5cc3df,#8fe0ee);box-shadow:0 8px 0 rgba(0,0,0,.15)"></div>
    <div class="say" id="trk" style="left:20px;top:0;width:180px;box-sizing:border-box;font-size:20px;padding:6px 10px;line-height:1.5"></div>
    <div class="say" style="left:790px;top:10px;font-size:22px;padding:0 16px;width:220px;box-sizing:border-box;line-height:1.7">${zh('點左邊或右邊換水道。閃開石頭,撿小魚會加速!')}</div>`;
  const R = document.getElementById('rv');
  for (let i = 1; i < 3; i++) R.insertAdjacentHTML('beforeend', `<div style="position:absolute;left:${10 + i * LW}px;top:0;width:3px;height:620px;background:rgba(255,255,255,.5)"></div>`);
  const boat = document.createElement('div'); boat.style.cssText = `position:absolute;top:${BOATY}px;font-size:64px;line-height:1;transition:left .12s;z-index:3`; boat.textContent = '🚣'; R.appendChild(boat);
  const setLane = l => { lane = Math.max(0, Math.min(2, l)); boat.style.left = (10 + lane * LW + LW / 2 - 32) + 'px'; };
  function build() {
    items && items.forEach(i => i.el.remove()); items = []; let y = 500;
    while (y < D + 200) { const l = rnd(0, 2), rock = Math.random() < .62; const el = document.createElement('div'); el.style.cssText = 'position:absolute;font-size:50px;line-height:1'; el.textContent = rock ? rand(['🪨', '🪵']) : '🐟'; R.appendChild(el); items.push({ el, y, l, rock, done: false }); y += rnd(150, 260); if (Math.random() < .35) { const l2 = (l + rnd(1, 2)) % 3; const e2 = document.createElement('div'); e2.style.cssText = 'position:absolute;font-size:50px;line-height:1'; e2.textContent = '🐟'; R.appendChild(e2); items.push({ el: e2, y: y - 90, l: l2, rock: false, done: false }); } }
  }
  function restart() { p = 0; rv = 0; slow = 0; boost = 0; over = false; build(); setLane(1); }
  const tap = e => { if (over) return; const r = R.getBoundingClientRect(); setLane(lane + ((e.clientX - r.left) < r.width / 2 ? -1 : 1)); SND.pop(); };
  R.onpointerdown = tap;
  const keyH = e => { if (e.key === 'ArrowLeft') setLane(lane - 1); if (e.key === 'ArrowRight') setLane(lane + 1); };
  addEventListener('keydown', keyH);
  const loop = () => {
    if (!over) {
      let v = 6.6; if (slow > 0) { v *= .45; slow--; } if (boost > 0) { v *= 1.45; boost--; }
      p += v; rv += 6.5;
      items.forEach(it => {
        const sy = BOATY - (it.y - p) + 20; it.el.style.top = sy + 'px'; it.el.style.left = (10 + it.l * LW + LW / 2 - 25) + 'px'; it.el.style.display = sy > -60 && sy < 640 ? 'block' : 'none';
        if (!it.done && it.l === lane && Math.abs(sy - (BOATY + 14)) < 36) { it.done = true; it.el.style.opacity = .25; if (it.rock) { slow = 45; SND.bad(); } else { boost = 70; SND.pop(); SND.pop(); } }
      });
      const pp = Math.min(1, p / D), rr = Math.min(1, rv / D);
      document.getElementById('trk').innerHTML = `${zh('你')} 🚣 ${Math.round(pp * 100)}%<br>${zh('對手')} 🛶 ${Math.round(rr * 100)}%`;
      if (p >= D) { over = true; SND.ok(); toast('你贏了!🏆'); done(); }
      else if (rv >= D) { over = true; SND.soft(); toast('對手先到了!再來一次'); setTimeout(() => !stopped && restart(), 1400); }
    }
    if (!stopped) raf = requestAnimationFrame(loop);
  };
  restart(); loop();
  say('划船競速!點左邊或右邊換水道,閃開石頭,撿小魚加速,要比對手先到終點');
  return {
    stop() { stopped = true; cancelAnimationFrame(raf); removeEventListener('keydown', keyH); },
    hint() { say('石頭會讓你變慢,小魚會讓你加速'); toast('閃石頭、撿小魚'); }
  };
};
