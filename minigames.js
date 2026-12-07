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
// 同一個顏色區塊裡,如果有互相分開的幾個物件(例如兩朵雲),拆成各自獨立的物件,小朋友才點得到每一朵
function splitRegions(svg) {   // 明信片上色與找不同都會用到
  [...svg.querySelectorAll('.rg')].forEach(g => {
    // 朋友明信片的每個區塊外面包了一層縮放用的 <g transform>,先攤平,裡面的東西才分得開
    const w = g.children.length === 1 ? g.children[0] : null;
    if (w && w.tagName === 'g' && w.getAttribute('transform') && !g.getAttribute('transform') && w.attributes.length === 1) { g.setAttribute('transform', w.getAttribute('transform')); while (w.firstChild) g.insertBefore(w.firstChild, w); w.remove(); }
    // 一條 <path> 裡如果用 M 畫了好幾個分開的形狀(例如兩隻海鷗、兩棟大樓),先拆成一個一個,後面再依位置分組
    [...g.children].forEach(k => {
      if (k.tagName !== 'path') return; const d = k.getAttribute('d') || '';
      if (/[m]/.test(d) || (d.match(/M/g) || []).length < 2) return;
      d.split(/(?=M)/).filter(x => x.trim()).forEach(x => { const n = k.cloneNode(false); n.setAttribute('d', x); n._orig = k; g.insertBefore(n, k); }); k.remove();
    });
    const kids = [...g.children]; if (kids.length < 2) return;
    const bbox = k => {      // 物件自己的 transform(移動、縮放)也要算進去,不然每朵雲都會疊在原點
      const b = k.getBBox(), t = k.transform && k.transform.baseVal.numberOfItems ? k.transform.baseVal.consolidate() : null; if (!t) return b;
      const m = t.matrix, xs = [], ys = []; [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].forEach(([x, y]) => { xs.push(m.a * x + m.c * y + m.e); ys.push(m.b * x + m.d * y + m.f); });
      return { x: Math.min(...xs), y: Math.min(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) };
    };
    const bb = kids.map(bbox), root = kids.map((_, i) => i), find = i => root[i] === i ? i : (root[i] = find(root[i]));
    const near = (a, b) => a.x < b.x + b.width + 8 && b.x < a.x + a.width + 8 && a.y < b.y + b.height + 8 && b.y < a.y + a.height + 8;
    for (let i = 0; i < kids.length; i++) for (let j = i + 1; j < kids.length; j++) if (near(bb[i], bb[j])) root[find(j)] = find(i);
    const parts = new Map(); kids.forEach((k, i) => { const r = find(i); if (!parts.has(r)) parts.set(r, []); parts.get(r).push(k); });
    if (parts.size < 2) { const by = new Map(); kids.forEach(k => { if (!k._orig) return; if (by.has(k._orig)) { const f = by.get(k._orig); f.setAttribute('d', f.getAttribute('d') + k.getAttribute('d')); k.remove(); } else by.set(k._orig, k); }); return; }
    let n = 0; parts.forEach(list => { const ng = g.cloneNode(false); if (g.dataset && g.dataset.i !== undefined) ng.dataset.i = g.dataset.i + '.' + (n++); const by = new Map(); list.forEach(k => { if (k._orig && by.has(k._orig)) { const f = by.get(k._orig); f.setAttribute('d', f.getAttribute('d') + k.getAttribute('d')); } else { if (k._orig) by.set(k._orig, k); ng.appendChild(k); } }); g.parentNode.insertBefore(ng, g); });
    g.remove();
  });
}
const stkSvg = c => c.svg.replace(/ id="(stk|ink)"/g, '');   // 貼紙裡的 id 會和明信片的重複,抓錯地方,先拿掉
// 貼紙實際佔的範圍 [x,y,寬,高](畫面座標);第一次用到時量一次存起來
function stkBB(c) {
  if (c && c.bb) return c.bb;
  const m = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); m.style.cssText = 'position:absolute;width:0;height:0'; m.innerHTML = stkSvg(c); document.body.appendChild(m);
  let bb = [150, 52, 314, 300]; try { const q = m.getBBox(); if (q.width > 10) bb = [Math.round(q.x - 4), Math.round(q.y - 4), Math.round(q.width + 8), Math.round(q.height + 8)]; } catch (e) { } m.remove();
  c.bb = bb; return bb;
}
function colorGame(play, done, regs, extra, init, opts) {
  const filled = new Set(); let col = PAL[0], tool = 'fill', size = 7; const strokes = [];
  play.innerHTML = `<svg id="sv" class="frame" viewBox="0 0 600 400" width="720" height="480" style="position:absolute;left:28px;top:18px;background:#fffdf6">
    <defs>
      <filter id="paint" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur in="SourceAlpha" stdDeviation="3" result="b"/><feSpecularLighting in="b" surfaceScale="4" specularConstant=".7" specularExponent="22" lighting-color="#fff" result="s"><feDistantLight azimuth="235" elevation="50"/></feSpecularLighting><feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/><feComposite in="SourceGraphic" in2="s2" operator="arithmetic" k1="0" k2="1" k3=".45" k4="0"/></filter>
      <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .35 0 0 0 0 .3 0 0 0 0 .2 0 0 0 .55 0"/></filter>
      <radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#3a2a10" stop-opacity=".28"/></radialGradient>
    </defs>
    ${regs.map((r, i) => `<g class="rg" data-i="${i}" filter="url(#paint)" fill="#fffdf6" stroke="#3a3a3a" stroke-opacity=".8" stroke-width="1.8" stroke-linejoin="round">${r[1]}</g>`).join('')}
    <g style="pointer-events:none" fill="none" stroke="#3a3a3a" stroke-opacity=".85" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${extra || ''}</g>
    <g id="stk" style="pointer-events:none"></g>
    <g id="ink" fill="none" stroke-linecap="round" stroke-linejoin="round" style="pointer-events:none"></g>
    <rect width="600" height="400" filter="url(#grain)" opacity=".2" style="pointer-events:none"/><rect width="600" height="400" fill="url(#vig)" style="pointer-events:none"/></svg>
    <div id="pal" style="position:absolute;left:790px;top:18px;width:206px;display:flex;flex-wrap:wrap;gap:4px"></div>`;
  splitRegions(document.getElementById('sv'));
  const pal = document.getElementById('pal');
  PAL.forEach((c, i) => {
    const b = document.createElement('button');
    b.style.cssText = `width:30px;height:30px;border-radius:50%;border:3px solid ${i ? '#fff' : '#6b5a3a'};background:${c};box-shadow:0 2px 0 rgba(0,0,0,.25);padding:0`;
    b.onclick = () => { col = c; if (tool === 'erase' || tool === 'stk') { tool = 'fill'; mark(); } SND.pop(); pal.querySelectorAll('button').forEach(x => x.style.borderColor = '#fff'); b.style.borderColor = '#6b5a3a'; };
    pal.appendChild(b);
  });
  // 工具:填色(點一下整塊上色)/ 畫筆(自由畫)/ 橡皮擦(擦掉畫的線)
  play.querySelectorAll('.rg').forEach(g => g.onpointerdown = () => {
    if (tool === 'erase') { g.setAttribute('fill', '#fffdf6'); filled.delete(g.dataset.i); SND.pop(); return; }   // 橡皮擦:把這一塊的顏色擦掉
    if (tool !== 'fill') return;
    g.setAttribute('fill', col); SND.pop(); filled.add(g.dataset.i);
  });
  const sv = document.getElementById('sv'), ink = sv.querySelector('#ink'), NS = 'http://www.w3.org/2000/svg';
  sv.style.touchAction = 'none';
  let cur = null;
  const pt = e => svgPoint(sv, e, 600, 400), f1 = n => n.toFixed(1);
  const eraseAt = p => strokes.slice().forEach(s => { if (s.pts.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 12)) { s.el.remove(); strokes.splice(strokes.indexOf(s), 1); } });
  // ----- 貼紙:把收藏的貼紙貼到這張明信片;一指拖著移動、兩指捏合放大縮小、拖到明信片外面放開就拿掉 -----
  const stkG = sv.querySelector('#stk'), stkL = []; let sel = null, drag = null, selEl = null;
  const stkT = o => { const b = o.bb; return `translate(${o.x} ${o.y}) scale(${o.s}) translate(${-(b[0] + b[2] / 2)} ${-(b[1] + b[3] / 2)})`; };
  const addStk = (k, x = 300, y = 215, s = .5) => {
    const c = (S.stickers || {})[k]; if (!c) return null; const bb = stkBB(c);
    const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'stkg'); g.innerHTML = `<rect x="${bb[0]}" y="${bb[1]}" width="${bb[2]}" height="${bb[3]}" fill="#000" fill-opacity="0"/>` + stkSvg(c);   // 透明底板:點到貼紙範圍內任何地方都能拖
    const o = { k, x, y, s, bb, el: g }; g.setAttribute('transform', stkT(o)); stkG.appendChild(g); stkL.push(o); return o;
  };
  const tray = document.createElement('div'); tray.style.cssText = 'position:absolute;left:790px;top:232px;width:206px;max-height:320px;overflow:auto;display:none;background:#fff8e0;border:3px solid #c9b48a;border-radius:14px;padding:6px;box-sizing:border-box';
  play.appendChild(tray);
  function select(o) {
    sel = o; if (selEl) { selEl.remove(); selEl = null; }
    if (o) { selEl = document.createElementNS(NS, 'rect'); selEl.setAttribute('x', o.bb[0]); selEl.setAttribute('y', o.bb[1]); selEl.setAttribute('width', o.bb[2]); selEl.setAttribute('height', o.bb[3]); selEl.setAttribute('fill', 'none'); selEl.setAttribute('stroke', '#ffb02e'); selEl.setAttribute('stroke-width', 3 / o.s); selEl.setAttribute('stroke-dasharray', '10 6'); selEl.setAttribute('transform', stkT(o)); selEl.style.pointerEvents = 'none'; sv.appendChild(selEl); }
  }
  const upd = o => { o.el.setAttribute('transform', stkT(o)); if (sel === o && selEl) { selEl.setAttribute('transform', stkT(o)); selEl.setAttribute('stroke-width', 3 / o.s); } };
  function drawTray() {
    const ks = Object.keys(S.stickers || {});
    tray.innerHTML = ks.length ? `<div style="font-size:17px;margin-bottom:4px;line-height:1.4">${zh('點貼紙貼上去,用手指拖到想要的地方。兩指捏合可以放大縮小,拖到明信片外面放開就拿掉。')}</div>` + ks.map(k => `<button data-k="${k}" style="width:76px;height:72px;margin:2px;border:2px solid #c9b48a;border-radius:10px;background:#fff;padding:0"><svg viewBox="${stkBB(S.stickers[k]).join(' ')}" width="68" height="64">${stkSvg(S.stickers[k])}</svg></button>`).join('')
      : `<div style="font-size:18px">${zh('還沒有貼紙。認識新朋友、幫他上色,就會有貼紙喔!')}</div>`;
    tray.querySelectorAll('button[data-k]').forEach(b => b.onclick = () => { const o = addStk(b.dataset.k); if (o) { SND.pop(); select(o); } });
  }
  const ptrs = new Map(); let pinch = null;      // 正在碰畫布的手指(貼紙模式)
  const gap = () => { const [a, b] = [...ptrs.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; };
  const nearEdge = o => o.x < 30 || o.x > 570 || o.y < 30 || o.y > 370, outside = o => o.x < 0 || o.x > 600 || o.y < 0 || o.y > 400;
  sv.addEventListener('pointerdown', e => {
    if (tool === 'stk') {
      e.preventDefault(); try { sv.setPointerCapture(e.pointerId); } catch (x) { }
      ptrs.set(e.pointerId, pt(e));
      if (ptrs.size === 2 && sel) { if (drag) drag.o.el.style.opacity = ''; drag = null; pinch = { o: sel, d0: gap(), s0: sel.s }; return; }   // 第二根手指:捏合縮放選中的貼紙
      if (ptrs.size > 1) return;
      const g = e.target.closest && e.target.closest('.stkg'), o = stkL.find(q => q.el === g) || null; select(o);
      if (o) { const p = ptrs.get(e.pointerId); drag = { o, dx: p[0] - o.x, dy: p[1] - o.y }; sv.style.overflow = 'visible'; }   // 拖出框外時還看得到貼紙
      return;
    }
    if (tool === 'fill') return;
    e.preventDefault(); try { sv.setPointerCapture(e.pointerId); } catch (x) { }
    const p = pt(e);
    if (tool === 'pen') {
      const el = document.createElementNS(NS, 'path'); el.setAttribute('stroke', col); el.setAttribute('stroke-width', size);
      cur = { el, pts: [p], d: `M${f1(p[0])} ${f1(p[1])}l.01 0` }; el.setAttribute('d', cur.d); ink.appendChild(el); strokes.push(cur);
    } else { eraseAt(p); cur = { erase: true }; }
  });
  sv.addEventListener('pointermove', e => {
    if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, pt(e));
    if (pinch) { if (ptrs.size >= 2) { pinch.o.s = Math.max(.15, Math.min(2, pinch.s0 * gap() / pinch.d0)); upd(pinch.o); } return; }
    if (drag) { const p = pt(e); drag.o.x = p[0] - drag.dx; drag.o.y = p[1] - drag.dy; drag.o.el.style.opacity = nearEdge(drag.o) ? .4 : ''; upd(drag.o); return; }   // 靠近邊緣變半透明:放開在外面就會拿掉
    if (!cur) return; const p = pt(e);
    if (cur.erase) { eraseAt(p); return; }
    const l = cur.pts[cur.pts.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) < 1.2) return;
    cur.pts.push(p); cur.d += `L${f1(p[0])} ${f1(p[1])}`; cur.el.setAttribute('d', cur.d);
  });
  const end = e => {
    ptrs.delete(e.pointerId); if (!ptrs.size) sv.style.overflow = '';
    if (pinch) { if (ptrs.size < 2) pinch = null; return; }
    if (drag) {
      const o = drag.o; o.el.style.opacity = '';
      if (e.type === 'pointerup' && outside(o)) { o.el.remove(); stkL.splice(stkL.indexOf(o), 1); select(null); SND.pop(); toast('貼紙拿掉了'); }
      else if (outside(o)) { o.x = Math.max(0, Math.min(600, o.x)); o.y = Math.max(0, Math.min(400, o.y)); upd(o); }   // 被系統手勢打斷:放回框內,不刪
    }
    cur = null; drag = null;
  };
  sv.addEventListener('pointerup', end); sv.addEventListener('pointercancel', end);
  // 繼續編輯:還原先前的顏色與畫過的線
  const strokeD = pts => `M${f1(pts[0][0])} ${f1(pts[0][1])}l.01 0` + pts.slice(1).map(p => `L${f1(p[0])} ${f1(p[1])}`).join('');
  if (init) {
    const gs = [...play.querySelectorAll('.rg')];
    Object.keys(init.fills || {}).forEach(i => {      // 舊的明信片整塊同色:拆開後,每一小塊都套用原本的顏色
      gs.filter(g => g.dataset.i === String(i) || g.dataset.i.startsWith(i + '.')).forEach(g => { g.setAttribute('fill', init.fills[i]); filled.add(g.dataset.i); });
    });
    (init.stk || []).forEach(o => addStk(o.k, o.x, o.y, o.s));
    (init.strokes || []).forEach(s => {
      if (!s.p || !s.p.length) return;
      const el = document.createElementNS(NS, 'path'); el.setAttribute('stroke', s.c); el.setAttribute('stroke-width', s.w);
      const d = strokeD(s.p); el.setAttribute('d', d); ink.appendChild(el); strokes.push({ el, pts: s.p, d });
    });
  }
  // 目前的內容(每區塊顏色 + 每一筆的軌跡),收藏時一起存起來,下次才能接著編輯
  const getState = () => ({
    fills: Object.fromEntries([...play.querySelectorAll('.rg')].map((g, i) => [i, g.getAttribute('fill')]).filter(([i, f]) => f !== '#fffdf6')),
    stk: stkL.map(o => ({ k: o.k, x: Math.round(o.x), y: Math.round(o.y), s: +o.s.toFixed(2) })),
    strokes: strokes.map(s => ({ c: s.el.getAttribute('stroke'), w: +s.el.getAttribute('stroke-width'), p: s.pts.map(q => [Math.round(q[0] * 10) / 10, Math.round(q[1] * 10) / 10]) }))
  });
  // 工具列
  const bar = document.createElement('div'); bar.style.cssText = 'position:absolute;left:28px;top:508px;width:740px;display:flex;gap:8px;flex-wrap:wrap;align-items:center';
  play.appendChild(bar);
  const tb = {};
  const mk = (key, label, fn) => { const b = btn(label, 0, 0, fn, ''); b.style.position = 'static'; b.style.fontSize = '20px'; b.style.padding = '0 12px'; bar.appendChild(b); tb[key] = b; return b; };
  const mark = () => { ['fill', 'pen', 'erase', 'stk'].forEach(k => tb[k] && (tb[k].style.boxShadow = k === tool ? '0 0 0 5px #ffb02e' : '')); tray.style.display = tool === 'stk' ? 'block' : 'none'; stkG.style.pointerEvents = tool === 'stk' ? 'all' : 'none'; if (tool !== 'stk') select(null); [3, 7, 14].forEach(s => tb['s' + s].style.boxShadow = s === size ? '0 0 0 5px #ffb02e' : ''); };
  mk('fill', '🪣 填色', () => { tool = 'fill'; mark(); });
  mk('pen', '✏️ 畫筆', () => { tool = 'pen'; mark(); });
  mk('erase', '🧽 橡皮擦', () => { tool = 'erase'; mark(); toast('點一塊顏色擦掉它,或在畫的線上滑動擦掉線', 2200); });
  mk('s3', '· 細', () => { size = 3; if (tool === 'fill' || tool === 'stk') tool = 'pen'; mark(); });
  mk('s7', '● 中', () => { size = 7; if (tool === 'fill' || tool === 'stk') tool = 'pen'; mark(); });
  mk('s14', '⬤ 粗', () => { size = 14; if (tool === 'fill' || tool === 'stk') tool = 'pen'; mark(); });
  if (!(opts && opts.noStk)) mk('stk', '🏷️ 貼紙', () => { tool = 'stk'; drawTray(); mark(); });
  mk('undo', '↩ 還[ㄏㄨㄢˊ]原', () => { const s = strokes.pop(); if (s) s.el.remove(); });
  mk('clr', '🗑 清除畫筆', () => { strokes.splice(0).forEach(s => s.el.remove()); });
  mark();
  put(play, btn('✅ 完成', 776, 560, () => {
    select(null);
    if (!filled.size) { SND.soft(); toast('至少要幫一個地方塗上顏色喔'); return; }   // 不用每一塊都上色,至少一塊就可以完成
    done(document.getElementById('sv').innerHTML, getState());
  }, 'ok'));
  say('選一個顏色。點圖案填色,也可以用畫筆自己畫畫。不需要每個地方都上色,畫好了就按完成');
  return {
    hint() {
      const g = [...play.querySelectorAll('.rg')].find(x => !filled.has(x.dataset.i)); if (!g) return;
      g.setAttribute('stroke', '#ffb02e'); g.setAttribute('stroke-width', 6);
      setTimeout(() => { g.setAttribute('stroke', '#3a3a3a'); g.setAttribute('stroke-width', 1.8); }, 1800);
      say('這裡還沒有顏色喔');
    }
  };
}
function saveCard(key, title, svg, st, v2) { S.cards[key] = { t: title, svg, st, v: v2 ? 2 : undefined }; save(); }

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
  if (ART.missing.has('c:' + key)) { toast('這張明信片的圖要先從備份還原'); return; }
  const st = Object.assign({}, c.st || stateFromSvg(c.svg), { legacy: !c.v }), back = () => { home(); collection(); };
  if (key.startsWith('card_')) postcard(key.slice(5), back, st, back);
  else if (key.startsWith('scene_')) { const l = LOCS.find(x => x.id === key.slice(6)); if (l) scenePostcard(l, back, st, back); }
}

/* ===== 景點明信片:每個景點一張精緻的插圖(scenes.js),完成後收藏 ===== */
function scenePostcard(loc, done, init, onLeave) {
  const make = SCENES[loc.scene]; if (!make) { done && done(); return; }
  const art = make();
  const sc = screen('bg-game', `<div class="title" style="top:14px;font-size:34px;${onLeave ? 'left:270px;right:10px;' : ''}white-space:nowrap">${zh((init ? '繼續編輯' : '幫') + loc.n + '的明信片' + (init ? '' : '上色'))}</div><div id="play"></div>`);
  if (onLeave) put(sc, btn('🏠 先離開', 14, 14, onLeave, '')).style.zIndex = 6;
  const play = sc.querySelector('#play'); fitTitle(sc.querySelector('.title'));
  const frame = `<rect x="7" y="7" width="586" height="386" rx="16" stroke="#ef8a8a" stroke-width="10" stroke-dasharray="30 18"/>
    <rect x="7" y="7" width="586" height="386" rx="16" stroke="#6fa8ef" stroke-width="10" stroke-dasharray="30 18" stroke-dashoffset="24"/>
    <g transform="translate(500 22)"><rect width="74" height="90" fill="#fffdf2" stroke="#d99" stroke-width="3" stroke-dasharray="5 4"/><text x="37" y="64" font-size="46" text-anchor="middle" stroke="none" fill="#333">${loc.e}</text></g>
    <circle cx="470" cy="64" r="30" stroke="#8a8a8a" stroke-width="2"/><path d="M432 54 H508 M432 66 H508 M432 78 H508" stroke="#8a8a8a" stroke-width="2"/>`;
  colorGame(play, (svg, st) => { saveCard('scene_' + loc.id, loc.n + '的明信片', svg, st); SND.ok(); toast(init ? '明信片已更新!' : '明信片已收藏!'); setTimeout(done, 900); }, art.regs, art.extra + frame, init);
}

/* ===== 明信片:朋友插圖 + 景點背景 + 郵票郵戳,完成後收藏 ===== */
const FRIEND_BG = { mochi: 'oldst', biscuit: 'fort', dot: 'wharf', tide: 'mangrove', pen: 'mangrove', mud: 'mangrove' };
/* 新朋友:先單獨上色,存成「貼紙」(之後可以貼在任何明信片) */
function stickerColor(f, done) {
  const F = FRIENDS[f], art = FRIEND_ART[f], T = 'translate(160 62) scale(1.4)';
  const sc = screen('bg-game', `<div class="title" style="top:14px;font-size:36px">${zh('幫' + F.n + '上色,變成貼紙')}</div><div id="play"></div>`);
  const regs = art.regs.map(([n, s]) => [F.n + n, `<g transform="${T}">${s}</g>`]);
  colorGame(sc.querySelector('#play'), svg => {
    const box = document.createElement('div'); box.innerHTML = `<svg>${svg}</svg>`;
    box.querySelectorAll('svg > rect').forEach(r => r.remove());   // 紙張顆粒、暗角不要跟著貼紙
    box.querySelectorAll('.rg').forEach(g => g.setAttribute('class', 'sg')); box.querySelectorAll('[id=ink]').forEach(e => e.removeAttribute('id'));
    S.stickers[f] = { svg: box.firstChild.innerHTML.replace(/ id="(stk|ink)"/g, '') }; S.stickers[f].bb = stkBB(S.stickers[f]); save(); SND.ok(); toast(F.n + '變成貼紙了!'); setTimeout(done, 900);
  }, regs, `<g transform="${T}">${art.extra}</g>`, null, { noStk: true });
}
function postcard(f, done, init, onLeave) {
  const F = FRIENDS[f], art = FRIEND_ART[f], bg = BG_ART[FRIEND_BG[f]], legacy = !!(init && init.legacy), stk = (S.stickers || {})[f];
  const sc = screen('bg-game', `<div class="title" style="top:14px;font-size:36px;${onLeave ? 'left:270px;right:10px;' : ''}white-space:nowrap">${zh((init ? '繼續編輯' : '幫') + F.n + '的明信片' + (init ? '' : '上色'))}</div><div id="play"></div>`);
  if (onLeave) put(sc, btn('🏠 先離開', 14, 14, onLeave, '')).style.zIndex = 6;   // 編輯舊明信片時,可以不存檔就離開
  const play = sc.querySelector('#play'); fitTitle(sc.querySelector('.title'));
  const T = 'translate(160 62) scale(1.4)';
  const regs = legacy ? bg.regs.concat(art.regs.map(([n, s]) => [F.n + n, `<g transform="${T}">${s}</g>`])) : bg.regs;   // 新版:正中央不放朋友,朋友變成右上角的郵票貼紙
  const sb = stk && stkBB(stk), ss = sb && Math.min(64 / sb[2], 80 / sb[3]);   // 還沒有這個朋友的貼紙(舊明信片)就不量
  const stamp = !legacy && stk ? `<g transform="translate(37 45) scale(${ss.toFixed(3)}) translate(${-(sb[0] + sb[2] / 2)} ${-(sb[1] + sb[3] / 2)})">${stkSvg(stk)}</g>` : `<g transform="translate(5 21) scale(.3)">${iconInner(f)}</g>`;
  const frame = `<rect x="7" y="7" width="586" height="386" rx="16" stroke="#ef8a8a" stroke-width="10" stroke-dasharray="30 18"/>
    <rect x="7" y="7" width="586" height="386" rx="16" stroke="#6fa8ef" stroke-width="10" stroke-dasharray="30 18" stroke-dashoffset="24"/>
    <g transform="translate(500 22)"><rect width="74" height="90" fill="#fffdf2" stroke="#d99" stroke-width="3" stroke-dasharray="5 4"/>${stamp}</g>
    <circle cx="470" cy="64" r="30" stroke="#8a8a8a" stroke-width="2"/><path d="M432 54 H508 M432 66 H508 M432 78 H508" stroke="#8a8a8a" stroke-width="2"/>`;
  const extra = bg.extra + frame + (legacy ? `<g transform="${T}">${art.extra}</g>` : '');
  if (!legacy && stk && !init) setTimeout(() => toast(F.n + '變成郵票,貼在明信片的右上角了!', 2600), 400);
  colorGame(play, (svg, st) => { saveCard('card_' + f, F.n + '的明信片', svg, st, !legacy); SND.ok(); toast(init ? '明信片已更新!' : '明信片已收藏!'); setTimeout(done, 900); }, regs, extra, init);
}

/* ===== 1. 找不同:用這個景點的彩色風景圖(有朋友站在裡面),三回合,差異愈來愈多 ===== */
const DIFF_PASTEL = ['#ffd6a5', '#fdffb6', '#caffbf', '#9bf6ff', '#a0c4ff', '#bdb2ff', '#ffc6ff', '#ffadad', '#d4a373', '#b5e48c'];
function regColor(name, i) {
  const m = [[/主堡|^塔$/, '#c9573f'], [/房子/, '#f3b985'], [/天空/, '#bfe6ff'], [/太陽/, '#ffd54f'], [/雲/, '#ffffff'], [/樹冠|草|葉/, '#7bc96f'], [/樹幹|木|台階|石/, '#b98c5e'], [/海|河|水|泥/, '#8fd6ec'], [/山/, '#a8d5a0'],
    [/屋頂|瓦|簷|頂/, '#d9604c'], [/牆|白/, '#f6e7c8'], [/紅/, '#e5675a'], [/燈籠|旗/, '#ef5350'], [/廣場|地面|地/, '#e9dfb8']].find(([re]) => re.test(name));
  return m ? m[1] : DIFF_PASTEL[i % DIFF_PASTEL.length];
}
GAMES.diff = (play, done, loc) => {
  const make = SCENES[(loc && loc.scene) || 'oldst'] || SCENES.oldst, art = make();
  const fid = loc && loc.friends && loc.friends[0];
  const pic = () => `<svg class="frame" viewBox="0 0 600 400" width="480" height="320" style="background:#fffdf6">
    ${art.regs.map((r, i) => `<g class="rg" fill="${regColor(r[0], i)}" stroke="#5a4a3a" stroke-opacity=".75" stroke-width="1.4" stroke-linejoin="round">${r[1]}</g>`).join('')}
    <g fill="none" stroke="#5a4a3a" stroke-opacity=".8" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${art.extra || ''}</g>
    ${fid && typeof iconInner === 'function' ? `<g class="fr" transform="translate(396 232) scale(.8)">${iconInner(fid)}</g>` : ''}</svg>`;
  const STICK = ['🎈', '🐦', '🦋', '⭐', '🌸', '🍎', '🐞', '🎀', '🍄', '🐝'], NEWC = ['#e53935', '#1e88e5', '#ffd54f', '#8e24aa', '#26a69a', '#ff7043'];
  const ROUNDS = [[4, 5, 6], [5, 7, 9], [7, 9, 11]][lvl()]; const RS = loadResume(); let r = RS ? RS.r : 0, found, diffs, stopped = false;
  function build(n) {        // 在右邊那張圖做出 n 個不一樣的地方:換顏色、少一樣東西、多一樣東西
    const L = play.querySelectorAll('svg')[0], R = play.querySelectorAll('svg')[1];
    const lg = [...L.querySelectorAll('.rg')], rg = [...R.querySelectorAll('.rg')];
    const cand = shuffle(lg.map((g, i) => { const b = g.getBBox(); return { i, x: b.x + b.width / 2, y: b.y + b.height / 2, w: b.width, h: b.height }; }).filter(c => c.w < 330 && c.h < 260 && c.w * c.h > 500));
    const out = [], far = (x, y) => out.every(d => Math.hypot(d.x - x, d.y - y) > 90);
    for (const c of cand) {
      if (out.length >= Math.ceil(n * .65)) break; if (!far(c.x, c.y)) continue;
      const rad = Math.max(24, Math.min(70, Math.max(c.w, c.h) / 2 + 4));   // 整個物件都要點得到(例如一整棟房子)
      if (c.w * c.h < 9000 && Math.random() < .45) { rg[c.i].style.display = 'none'; out.push({ x: c.x, y: c.y, r: rad, w: c.w, h: c.h }); }
      else { rg[c.i].setAttribute('fill', rand(NEWC)); out.push({ x: c.x, y: c.y, r: rad, w: c.w, h: c.h }); }
    }
    for (let k = 0; out.length < n && k < 80; k++) {
      const x = rnd(70, 530), y = rnd(60, 330); if (!far(x, y)) continue;
      R.insertAdjacentHTML('beforeend', `<text x="${x}" y="${y + 12}" font-size="40" text-anchor="middle">${rand(STICK)}</text>`); out.push({ x, y, r: 28 });
    }
    return out;
  }
  function round() {
    play.innerHTML = `<div style="position:absolute;left:20px;top:70px">${pic()}</div><div style="position:absolute;left:524px;top:70px">${pic()}</div>
      <div class="say" id="cnt" style="left:300px;top:470px;font-size:30px;padding:0 24px"></div>`;
    play.querySelectorAll('svg').forEach(splitRegions);
    diffs = build(ROUNDS[r]); found = new Set();
    const cnt = () => { document.getElementById('cnt').innerHTML = zh('第' + (r + 1) + '關') + '  ' + zh('找到') + ` ${found.size}/${diffs.length}`; }; cnt();
    play.querySelectorAll('svg').forEach(s => s.onpointerdown = e => {
      const [x, y] = svgPoint(s, e, 600, 400);
      let hit = -1, best = 1e9;     // 點在圓圈內,或點在那個物件的範圍內都算;多個符合就選最近的
      diffs.forEach((d, k) => { if (found.has(k)) return; const dist = Math.hypot(d.x - x, d.y - y);
        if ((dist < d.r + 12 || (d.w && Math.abs(d.x - x) < d.w / 2 + 8 && Math.abs(d.y - y) < d.h / 2 + 8)) && dist < best) { best = dist; hit = k; } });
      if (hit < 0) { perfMiss(); SND.soft(); play.querySelectorAll('svg').forEach(v => { v.insertAdjacentHTML('beforeend', `<text class="xx" x="${x - 10}" y="${y + 10}" font-size="30" fill="#e53935">✖</text>`); setTimeout(() => v.querySelectorAll('.xx').forEach(n => n.remove()), 500); }); return; }
      found.add(hit); SND.pop(); const d = diffs[hit];
      play.querySelectorAll('svg').forEach(v => v.insertAdjacentHTML('beforeend', `<circle cx="${d.x}" cy="${d.y}" r="${d.r}" fill="none" stroke="#2ecc71" stroke-width="6"/>`));
      cnt();
      if (found.size === diffs.length) { SND.ok(); r++; if (r >= ROUNDS.length) done(); else { saveResume({ r }); toast('很棒!下一關更多喔'); setTimeout(() => !stopped && round(), 1200); } }
    });
    say('找出左右兩張圖,' + diffs.length + '個不一樣的地方');
  }
  round();
  window.__diff = { get diffs() { return diffs; }, get found() { return found; } };
  return {
    stop() { stopped = true; },
    hint() {
      const k = diffs.findIndex((d, i) => !found.has(i)); if (k < 0) return; const d = diffs[k];
      const s = play.querySelectorAll('svg')[1];
      s.insertAdjacentHTML('beforeend', `<circle class="hn" cx="${d.x}" cy="${d.y}" r="${d.r + 18}" fill="none" stroke="#ffb02e" stroke-width="6" stroke-dasharray="8"/>`);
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
  const Q = RS ? RS.Q : shuffle((loc && loc.quiz && loc.quiz.length) ? loc.quiz : POOL).slice(0, [5, 8, 10][lvl()]).map(q => { const right = q.o[q.a], o = shuffle(q.o); return { q: q.q, o, a: o.indexOf(right) }; });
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
  const RS = loadResume(); let stage = RS ? RS.stage : 0, code, tries = 0; const NST = [2, 3, 3][lvl()], HI = lvl() === 2, CMAX = [6, 7, 8][lvl()]; const dig = [0, 0, 0];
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
      if (dig.join('') === code.join('')) { SND.ok(); toast('喀啦!鎖打開了!'); stage++; if (stage >= NST) done(); else { saveResume({ stage }); setTimeout(next, 1300); } }
      else { tries++; perfMiss(); SND.bad(); d.classList.add('shake'); setTimeout(() => d.classList.remove('shake'), 400); toast('密碼不對喔,再數一數、算一算'); }
    }, 'go'); open.style.position = 'static'; open.style.marginTop = '14px'; d.appendChild(open);
  }
  function next() {
    if (stage === 0) { // 數一數
      const n = [rnd(2, CMAX), rnd(2, CMAX), rnd(2, CMAX)]; code = n;
      const cells = shuffle([...Array(8 * 4).keys()]); let ci = 0, html = '<div style="position:absolute;inset:0;background:#fffbe8;border-radius:24px;border:5px solid #f1e1b0"></div>';
      const put1 = e => { const c = cells[ci++], x = 20 + (c % 8) * 66 + rnd(-6, 6), y = 18 + Math.floor(c / 8) * 78 + rnd(-6, 6); html += `<div class="it" style="position:absolute;left:${x}px;top:${y}px;font-size:46px">${e}</div>`; };
      n.forEach((cnt, k) => { for (let i = 0; i < cnt; i++) put1(['⭐', '🚩', '🌸'][k]); });
      for (let i = 0; i < rnd(4, 6); i++) put1(rand(['🍎', '🐝', '🍀']));
      draw(html, '第一道鎖:數一數', '數一數,星星、旗子、花朵各有幾個?照順序輸入密碼');
      say('數一數,星星、旗子、花朵各有幾個,照順序輸入密碼');
    } else { // 算一算,信封
      let notes;
      if (stage >= 2 || HI) {   // 兩步驟的算式:先算,再加或減(答案都是 0~9)
        const a = rnd(3, 9), b = rnd(1, a), c = rnd(0, 9 - a + b), m = rnd(2, 3), n2 = rnd(2, 3), r = rnd(0, 9 - m * n2), u = rnd(10, 16), v = rnd(Math.max(1, u - 9), 9), w = rnd(0, 9 - (u - v));
        code = [a - b + c, m * n2 + r, u - v + w];
        notes = [`${a} − ${b} + ${c} = ?`, `${m} × ${n2} + ${r} = ?`, `${u} − ${v} + ${w} = ?`];
      } else {
        const a = rnd(1, 5), b = rnd(1, 4), p = rnd(5, 9), q = rnd(1, p), m = rnd(1, 3), n2 = rnd(1, 3);
        code = [a + b, p - q, m * n2];
        notes = [`${a} + ${b} = ?`, `${p} − ${q} = ?`, `${m} × ${n2} = ?`];
      }
      let html = '<div style="position:absolute;inset:0;background:#fffbe8;border-radius:24px;border:5px solid #f1e1b0"></div>';
      notes.forEach((t, k) => { html += `<div class="env" data-t="${t}" style="position:absolute;left:${30 + k * 175}px;top:${100 + (k % 2) * 80}px;width:150px;height:110px;background:#ffe9a0;border-radius:16px;border:4px solid #f4b942;text-align:center;font-size:30px;line-height:100px;cursor:pointer;box-shadow:0 5px 0 #e2cf9a">✉️ ${k + 1}</div>`; });
      draw(html, stage === 1 ? '第二道鎖:算一算' : '第三道鎖:算兩步', '點開三封信,算出答案,照順序輸入密碼');
      play.querySelectorAll('.env').forEach(e => e.onclick = () => { SND.pop(); e.textContent = e.dataset.t; e.style.background = '#fff'; e.style.fontSize = '34px'; say(e.dataset.t.replace('−', '減').replace('×', '乘').replace('+', '加').replace('=', '等於').replace('?', '多少')); });
      say('點開三封信,算出答案,照順序輸入密碼');
    }
  }
  next();
  return { hint() { const k = Math.floor(Math.random() * 3); say('第' + (k + 1) + '個數字是' + code[k]); toast('第' + (k + 1) + '個數字是 ' + code[k]); } };
};

/* ===== 6. 渡船裝載(裝箱謎題):每艘船都要剛好坐滿,三關 ===== */
GAMES.ferry = (play, done) => {
  const STAGES = [
    { caps: [8, 7], w: [5, 3, 4, 2, 1], sol: [[5, 3], [4, 2, 1]] },
    { caps: [10, 9, 6], w: [6, 5, 4, 4, 3, 2, 1], sol: [[6, 4], [5, 4], [3, 2, 1]] },
    { caps: [12, 9, 7], w: [7, 6, 5, 4, 3, 2, 1], sol: [[7, 5], [6, 3], [4, 2, 1]] },
    { caps: [11, 10, 8], w: [7, 4, 6, 3, 1, 5, 3], sol: [[7, 4], [6, 3, 1], [5, 3]] },
    { caps: [13, 11, 9, 7], w: [8, 5, 7, 4, 6, 3, 4, 3], sol: [[8, 5], [7, 4], [6, 3], [4, 3]] }
  ].slice(0, [3, 4, 5][lvl()]);
  const EMO = ['🐧', '🐼', '🐰', '🦊', '🐤', '🐻', '🐸', '🐨'];
  const RS = loadResume(); let si = RS ? RS.si : 0, stopped = false, drops = RS ? RS.drops || 0 : 0, need = RS ? RS.need || 0 : 0;   // 計分:放上船的次數 vs 最少需要的次數(超載算失誤)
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
        c.boat = target; if (target >= 0) drops++; SND.pop(); layout(target);
      });
      return c;
    });
    function layout(hit = -1) {
      boats.forEach(B => B.items = []);
      chips.forEach(c => { if (c.boat >= 0) boats[c.boat].items.push(c); else { c.el.style.left = c.hx + 'px'; c.el.style.top = c.hy + 'px'; } });
      let ok = 0;
      boats.forEach((B, k) => {
        B.items.forEach((c, j) => { c.el.style.left = (32 + k * (bw + 20) + 14 + (j % 3) * 100) + 'px'; c.el.style.top = (330 + 14 + Math.floor(j / 3) * 0 + 0) + 'px'; c.el.style.top = (350 + Math.floor(j / 3) * 100) + 'px'; });
        const s = B.items.reduce((a, c) => a + c.w, 0); B.el.querySelector('.sm').textContent = s;
        B.el.style.borderColor = s === B.cap ? '#43a047' : s > B.cap ? '#e53935' : '#8d4b1f'; if (s === B.cap) ok++;
        if (k === hit && s > B.cap) { if (!perfMiss()) drops--; SND.soft(); toast('太重了,船會沉下去!換一隻試試'); }   // 夥伴擋下的那次超載不算
      });
      if (ok === boats.length) { SND.ok(); si++; need += S2.w.length; if (si >= STAGES.length) { toast('全部坐好了!'); done({ sc: Math.min(1, need / Math.max(1, drops)) }); } else { saveResume({ si, drops, need }); toast('太棒了!下一關更難'); setTimeout(() => !stopped && stage(), 1400); } }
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
