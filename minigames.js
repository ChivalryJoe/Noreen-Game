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
/* ===== 新線圖:朋友和景點的著色線圖(img/lines,tools/line_art.mjs 從交件的線稿描出來),和全彩圖是同一張。用到才下載 =====
   作品記 la(明信片是線圖的景點 id,貼紙是 1);沒有 la 的是舊線圖畫的「珍藏版」,永遠保留、照樣能編輯。
   原本的位置被珍藏版占住時,新作品存在「原本的 key~n」。新玩家沒有珍藏版,一律用原本的 key。 */
const LINE = new Map(), LINE_INK = '#5b3a24', PAPER = '#fffdf6';
/** kind 'friends'(360×360)或 'postcards'(600×400)→ Promise<{ regs:[格子的 path], line:線條的 path }> */
function lineArt(kind, id) {
  const k = kind + '/' + id;
  if (!LINE.has(k)) LINE.set(k, fetch(`img/lines/${k}.svg`).then(r => r.ok ? r.text() : Promise.reject(r.status)).then(t => { const L = t.match(/<path [^>]*>/g), line = / d="([^"]+)"/.exec(L.pop())[1]; return { regs: L, line }; }).catch(e => { LINE.delete(k); throw e; }));
  return LINE.get(k);
}
// 重畫過線稿的景點 → 舊線稿的格子數。顏色照格子編號存,所以用舊線稿畫的作品(格子數 st.n 相同,或 v284 以前沒記)要拿舊線稿編輯
const LINE_OLD = { wuling: 67, bali: 50 };
const cardLines = (la, st) => st && LINE_OLD[la] && (st.n || LINE_OLD[la]) === LINE_OLD[la] ? 'postcards_old' : 'postcards';
const lineTop = (A, T = '') => `<path stroke="none" fill="${LINE_INK}" fill-rule="evenodd" ${T} d="${A.line}"/>`;
/** 等線圖下載好再 ok(線圖);沒有網路又沒存過就說一聲,走 no()。等的時候離開了就算了 */
function withLine(kind, id, ok, no) {
  const sc = screen('bg-game', `<div class="title" style="top:320px;font-size:34px">${zh('正在準備畫紙…')}</div>`);
  lineArt(kind, id).then(A => { if (sc.isConnected) ok(A); }, () => { if (!sc.isConnected) return; toast('現在沒有網路,線圖拿不到。連上網路以後再畫喔!', 3200); no && no(); });
}
const artId = k => k.replace(/~n$/, '');
/** 這張明信片是不是舊圖(珍藏版);還沒有新圖的景點不算。圖要從備份還原時看不出來,先當成新的 */
function cardOld(k) {
  const c = (S.cards || {})[k], l = cardLoc(k); if (!c || c.la || ART.missing.has('c:' + k)) return false;
  return k.startsWith('card_') ? !!lineBg(k.slice(5)) : !!l && CARD_IMG.has(l.id) && !(k.startsWith('scene_') && String(c.svg).includes('img/postcards/'));
}
const cardKey = k => cardOld(k) ? k + '~n' : k;
const stkOld = f => !!(S.stickers || {})[f] && FRIEND_COLOR.has(f) && !S.stickers[f].la, stkKey = f => stkOld(f) ? f + '~n' : f;
/** 這位朋友還能不能上色(還沒畫過,或只有珍藏版) */
const stkTodo = f => !(S.stickers || {})[stkKey(f)] && !!FRIEND_ART[f];
const stkOf = f => (S.stickers || {})[f + '~n'] || (S.stickers || {})[f];
/** 朋友明信片的背景:牠住的景點裡有新線圖的那一個;都沒有是 '' */
function lineBg(f) { const b = String(FRIEND_BG[f] || '').replace('loc_', ''); if (CARD_IMG.has(b) && LOCS.some(l => l.id === b)) return b; const l = LOCS.find(l => l.friends.includes(f) && CARD_IMG.has(l.id)); return l ? l.id : ''; }

function artLeave(sc, leave, editing) {
  const b = put(sc, btn(editing ? '🏠 先離開' : '以後再畫', 14, 14, () => {
    sc.style.pointerEvents = 'none';
    leave();
  }));
  b.style.zIndex = 6;
}
// 手作棚與旅行共用調色盤。第一次開啟時才載入，路徑與離線快取一致。
const pickerAssets = {};
function loadPickerAsset(ext) {
  if (!pickerAssets[ext]) pickerAssets[ext] = new Promise(resolve => {
    const css = ext === 'css', url = 'try/workshop_finish.' + ext + '?v=2';
    const el = document.createElement(css ? 'link' : 'script');
    if (css) { el.rel = 'stylesheet'; el.href = url; }
    else el.src = url;
    el.onload = () => resolve(true);
    el.onerror = () => { el.remove(); delete pickerAssets[ext]; resolve(false); };
    document.head.appendChild(el);
  });
  return pickerAssets[ext];
}
function artReference(play, loc, friend) {
  const scene = loc && (CARD_IMG.has(loc.id) || SCENES[loc.scene]);
  if (!scene && !friend) return;
  const view = scene ? '0 0 600 400' : '-16 -14 242 228';
  const pic = scene ? cardScene(loc) : friendInner(friend);
  const svg = h => `<svg data-sa="0" viewBox="${view}" style="display:block;width:100%;height:${h}px">${pic}</svg>`;
  const preview = document.createElement('button');
  preview.className = 'art-ref';
  preview.style.cssText = 'position:absolute;left:790px;top:350px;width:206px;padding:5px;border:3px solid #c9b48a;border-radius:16px;background:#fff8e0;color:#624320;font-family:inherit;font-size:18px;line-height:1.3;cursor:zoom-in';
  preview.innerHTML = svg(130) + zh('點一下放大');
  preview.onclick = () => {
    const o = overlay(scene ? loc.n : FRIENDS[friend].n, svg(450));
    o.querySelector('.pb').onclick = () => o.querySelector('.pf .btn').click();
  };
  play.appendChild(preview);
}
// opts.la:regs 是新線圖的格子(不加打光濾鏡、不用拆;存檔只留塗過的格子)
function colorGame(play, done, regs, extra, init, opts) {
  const la = !!(opts && opts.la);
  const filled = new Set(); let col = PAL[0], tool = 'fill', size = 7; const strokes = [];
  play.innerHTML = `<svg id="sv" class="frame" viewBox="0 0 600 400" width="720" height="480" style="position:absolute;left:28px;top:18px;background:#fffdf6">
    <defs>
      <filter id="paint" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur in="SourceAlpha" stdDeviation="3" result="b"/><feSpecularLighting in="b" surfaceScale="4" specularConstant=".7" specularExponent="22" lighting-color="#fff" result="s"><feDistantLight azimuth="235" elevation="50"/></feSpecularLighting><feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/><feComposite in="SourceGraphic" in2="s2" operator="arithmetic" k1="0" k2="1" k3=".45" k4="0"/></filter>
      <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .35 0 0 0 0 .3 0 0 0 0 .2 0 0 0 .55 0"/></filter>
      <radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#3a2a10" stop-opacity=".28"/></radialGradient>
    </defs>
    ${regs.map((r, i) => la ? `<g class="rg" data-i="${i}" fill="${PAPER}" fill-rule="evenodd">${r[1]}</g>` : `<g class="rg" data-i="${i}" filter="url(#paint)" fill="#fffdf6" stroke="#4a3826" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${r[1]}</g>`).join('')}
    <g style="pointer-events:none" fill="none" stroke="#4a3826" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${extra || ''}</g>
    <g id="stk" style="pointer-events:none"></g>
    <g id="ink" fill="none" stroke-linecap="round" stroke-linejoin="round" style="pointer-events:none"></g>
    <rect width="600" height="400" filter="url(#grain)" opacity=".2" style="pointer-events:none"/><rect width="600" height="400" fill="url(#vig)" style="pointer-events:none"/></svg>
    <div id="pal" style="position:absolute;left:790px;top:18px;width:206px;display:flex;flex-wrap:wrap;gap:4px"></div>`;
  if (!la) splitRegions(document.getElementById('sv'));
  const pal = document.getElementById('pal');
  function choose(c, b) {
    col = c;
    if (tool === 'erase' || tool === 'stk') { tool = 'fill'; mark(); }
    SND.pop();
    pal.querySelectorAll('button').forEach(x => x.style.borderColor = '#fff');
    b.style.borderColor = '#6b5a3a';
  }
  PAL.forEach((c, i) => {
    const b = document.createElement('button');
    b.style.cssText = `width:30px;height:30px;border-radius:50%;border:3px solid ${i ? '#fff' : '#6b5a3a'};background:${c};box-shadow:0 2px 0 rgba(0,0,0,.25);padding:0`;
    b.onclick = () => choose(c, b);
    pal.appendChild(b);
  });
  const custom = document.createElement('button');
  custom.style.cssText = 'width:100%;height:50px;margin-top:5px;border:3px solid white;border-radius:15px;background:#fff4cb;color:#624320;font-family:inherit;font-size:20px;cursor:pointer';
  custom.innerHTML = `<i style="display:inline-block;width:24px;height:24px;border:2px solid #987;border-radius:50%;vertical-align:middle;background:${col}"></i> ${zh('自訂顏色')}`;
  custom.onclick = async () => {
    custom.disabled = true;
    const ready = await Promise.all(['css', 'js'].map(loadPickerAsset));
    custom.disabled = false;
    if (!play.isConnected) return;
    if (!ready.every(Boolean) || typeof WorkshopFinish === 'undefined') return toast('自訂顏色載入失敗,請稍後再試');
    WorkshopFinish.pickColor(col, c => { custom.querySelector('i').style.background = c; choose(c, custom); });
  };
  pal.appendChild(custom);
  artReference(play, opts?.loc, opts?.friend);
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
  const tray = document.createElement('div'); tray.style.cssText = 'position:absolute;left:790px;top:346px;width:206px;height:204px;overflow:auto;display:none;background:#fff8e0;border:3px solid #c9b48a;border-radius:14px;padding:6px;box-sizing:border-box';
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
    n: regs.length,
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
    const out = document.getElementById('sv').cloneNode(true); if (la && !opts.all) { out.querySelectorAll(`.rg[fill="${PAPER}"]`).forEach(g => g.remove()); out.insertAdjacentHTML('afterbegin', `<rect width="600" height="400" fill="${PAPER}"/>`); }
    play.parentElement.style.pointerEvents = 'none';
    done(out.innerHTML, getState());
  }, 'ok'));
  say('選一個顏色。點圖案填色,也可以用畫筆自己畫畫。不需要每個地方都上色,畫好了就按完成');
  return {
    hint() {
      const g = [...play.querySelectorAll('.rg')].find(x => !filled.has(x.dataset.i)); if (!g) return;
      g.setAttribute('stroke', '#ffb02e'); g.setAttribute('stroke-width', 6);
      setTimeout(() => { g.setAttribute('stroke', la ? 'none' : '#3a3a3a'); g.setAttribute('stroke-width', 1.8); }, 1800);
      say('這裡還沒有顏色喔');
    }
  };
}
function saveCard(key, title, svg, st, v2, la) { S.cards[key] = { t: title, svg, st, v: v2 ? 2 : undefined, la: la || undefined }; save(); }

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
  if (key.startsWith('card_')) postcard(artId(key).slice(5), back, st, back, key, c.la);
  else if (/^(scene|mine)_/.test(key)) { const l = cardLoc(key); if (l) scenePostcard(l, back, st, back, key, c.la); }
}

/* ===== 景點明信片:每個景點一張精緻的插圖(scenes.js),完成後收藏 ===== */
const sceneFrame = loc => `<rect x="7" y="7" width="586" height="386" rx="16" stroke="#ef8a8a" stroke-width="10" stroke-dasharray="30 18"/>
    <rect x="7" y="7" width="586" height="386" rx="16" stroke="#6fa8ef" stroke-width="10" stroke-dasharray="30 18" stroke-dashoffset="24"/>
    <g transform="translate(500 22)"><rect width="74" height="90" fill="#fffdf2" stroke="#d99" stroke-width="3" stroke-dasharray="5 4"/><text x="37" y="64" font-size="46" text-anchor="middle" stroke="none" fill="#333">${loc.e}</text></g>
    <circle cx="470" cy="64" r="30" stroke="#8a8a8a" stroke-width="2"/><path d="M432 54 H508 M432 66 H508 M432 78 H508" stroke="#8a8a8a" stroke-width="2"/>`;
// key:'scene_' 是旅行拿到的(以前是自己上色的),'mine_' 是自己設計的(tripdir.js)。la:用新線圖;編輯舊作品時沒有 la,照舊線圖
function scenePostcard(loc, done, init, onLeave, key = 'scene_' + loc.id, la = init ? '' : CARD_IMG.has(loc.id) && loc.id, A = null) {
  if (la && !A) return withLine(cardLines(la, init), la, a => scenePostcard(loc, done, init, onLeave, key, la, a), onLeave || done);
  const make = SCENES[loc.scene]; if (!make && !A) { done && done(); return; }
  const art = A ? { regs: A.regs.map(d => ['', d]), extra: lineTop(A) } : make();
  const sc = screen('bg-game', `<div class="title" style="top:14px;font-size:34px;white-space:nowrap">${zh((init ? '繼續編輯' : '幫') + loc.n + '的明信片' + (init ? '' : '上色'))}</div><div id="play"></div>`);
  if (onLeave) artLeave(sc, onLeave, init);
  const play = sc.querySelector('#play'); midTitle(sc.querySelector('.title'));
  const frame = sceneFrame(loc);
  colorGame(play, (svg, st) => { saveCard(key, loc.n + '的明信片', svg, st, 0, la); SND.ok(); toast(init ? '明信片已更新!' : '明信片已收藏!'); setTimeout(done, 900); }, art.regs, art.extra + frame, init, { la, loc });
}

/* ===== 明信片:朋友插圖 + 景點背景 + 郵票郵戳,完成後收藏 ===== */
const FRIEND_BG = { mochi: 'oldst', biscuit: 'fort', dot: 'wharf', tide: 'mangrove', pen: 'mangrove', mud: 'mangrove' };
/* 新朋友:先單獨上色,存成「貼紙」(之後可以貼在任何明信片) */
function stickerColor(f, done, A = null) {
  if (FRIEND_COLOR.has(f) && !A) return withLine('friends', f, a => stickerColor(f, done, a), done);
  const F = FRIENDS[f], T = A ? 'translate(120 20)' : 'translate(160 62) scale(1.4)', key = stkKey(f), art = A ? { regs: A.regs.map(d => ['', d]), extra: lineTop(A) } : FRIEND_ART[f];
  const sc = screen('bg-game', `<div class="title" style="top:14px;font-size:36px">${zh('幫' + F.n + '上色,變成貼紙')}</div><div id="play"></div>`);
  artLeave(sc, done, false); midTitle(sc.querySelector('.title'));
  const regs = art.regs.map(([n, s]) => [F.n + n, `<g transform="${T}">${s}</g>`]);
  colorGame(sc.querySelector('#play'), svg => {
    const box = document.createElement('div'); box.innerHTML = `<svg>${svg}</svg>`;
    box.querySelectorAll('svg > rect').forEach(r => r.remove());   // 紙張顆粒、暗角不要跟著貼紙
    box.querySelectorAll('.rg').forEach(g => g.setAttribute('class', 'sg')); box.querySelectorAll('[id=ink]').forEach(e => e.removeAttribute('id'));
    box.querySelectorAll('defs').forEach(d => A && d.remove());
    S.stickers[key] = { svg: box.firstChild.innerHTML.replace(/ id="(stk|ink)"/g, ''), la: A ? 1 : undefined }; S.stickers[key].bb = stkBB(S.stickers[key]); save(); SND.ok(); toast(F.n + '變成貼紙了!'); setTimeout(done, 900);
  }, regs, `<g transform="${T}">${art.extra}</g>`, null, { noStk: true, la: !!A, all: 1, friend: f });
}
// 舊作品依線圖或初遇地點辨認。旅行送的彩色成品不算自己畫過。
function hasDrawnAt(loc) {
  return Object.entries(S.cards).some(([k, c]) => !c.pre && (
    c.la === loc.id || artId(k) === 'mine_' + loc.id || artId(k) === 'scene_' + loc.id ||
    (!c.la && k.startsWith('card_') && S.met?.[artId(k).slice(5)]?.a?.[0] === loc.id)));
}
function drawAt(loc, next) {
  const f = S.laterCards[loc.id];
  if (BG_ART['loc_' + loc.id]) FRIEND_BG[f] = 'loc_' + loc.id;
  postcard(f, () => {
    delete S.laterCards[loc.id];
    save();
    next();
  }, null, next, '', CARD_IMG.has(loc.id) ? loc.id : '');
}
function postcard(f, done, init, onLeave, key = '', la = init ? '' : lineBg(f), A = null) {
  if (la && !A) return withLine(cardLines(la, init), la, a => postcard(f, done, init, onLeave, key, la, a), onLeave || done);
  key = key || cardKey('card_' + f);
  const F = FRIENDS[f], art = FRIEND_ART[f], bg = A ? { regs: A.regs.map(d => ['', d]), extra: lineTop(A) } : BG_ART[FRIEND_BG[f]], legacy = !A && !!(init && init.legacy), stk = init && !A ? (S.stickers || {})[f] : stkOf(f);
  const sc = screen('bg-game', `<div class="title" style="top:14px;font-size:36px;white-space:nowrap">${zh((init ? '繼續編輯' : '幫') + F.n + '的明信片' + (init ? '' : '上色'))}</div><div id="play"></div>`);
  if (onLeave) artLeave(sc, onLeave, init);
  const play = sc.querySelector('#play'); midTitle(sc.querySelector('.title'));
  const T = 'translate(160 62) scale(1.4)';
  const regs = legacy ? bg.regs.concat(art.regs.map(([n, s]) => [F.n + n, `<g transform="${T}">${s}</g>`])) : bg.regs;   // 新版:正中央不放朋友,朋友變成右上角的郵票貼紙
  const sb = stk && stkBB(stk), ss = sb && Math.min(64 / sb[2], 80 / sb[3]);   // 還沒有這個朋友的貼紙(舊明信片)就不量
  const stamp = !legacy && stk ? `<g transform="translate(37 45) scale(${ss.toFixed(3)}) translate(${-(sb[0] + sb[2] / 2)} ${-(sb[1] + sb[3] / 2)})">${stkSvg(stk)}</g>` : `<g transform="translate(5 21) scale(.3)">${friendInner(f)}</g>`;
  const frame = `<rect x="7" y="7" width="586" height="386" rx="16" stroke="#ef8a8a" stroke-width="10" stroke-dasharray="30 18"/>
    <rect x="7" y="7" width="586" height="386" rx="16" stroke="#6fa8ef" stroke-width="10" stroke-dasharray="30 18" stroke-dashoffset="24"/>
    <g transform="translate(500 22)"><rect width="74" height="90" fill="#fffdf2" stroke="#d99" stroke-width="3" stroke-dasharray="5 4"/>${stamp}</g>
    <circle cx="470" cy="64" r="30" stroke="#8a8a8a" stroke-width="2"/><path d="M432 54 H508 M432 66 H508 M432 78 H508" stroke="#8a8a8a" stroke-width="2"/>`;
  const extra = bg.extra + frame + (legacy ? `<g transform="${T}">${art.extra}</g>` : '');
  if (!legacy && stk && !init) setTimeout(() => toast(F.n + '變成郵票,貼在明信片的右上角了!', 2600), 400);
  colorGame(play, (svg, st) => { saveCard(key, F.n + '的明信片', svg, st, !legacy, la); SND.ok(); toast(init ? '明信片已更新!' : '明信片已收藏!'); setTimeout(done, 900); }, regs, extra, init, { la, loc: LOCS.find(l => l.id === (la || S.met?.[f]?.a?.[0] || String(FRIEND_BG[f]).replace('loc_', ''))), friend: f });
}

/* ===== 1. 找不同:用這個景點的彩色風景圖(有朋友站在裡面),三回合,差異愈來愈多 ===== */
const DIFF_PASTEL = ['#ffd6a5', '#fdffb6', '#caffbf', '#9bf6ff', '#a0c4ff', '#bdb2ff', '#ffc6ff', '#ffadad', '#d4a373', '#b5e48c'];
function regColor(name, i) {
  const m = [[/主堡|^塔$/, '#c9573f'], [/房子/, '#f3b985'], [/天空/, '#bfe6ff'], [/太陽/, '#ffd54f'], [/雲/, '#ffffff'], [/樹冠|草|葉/, '#7bc96f'], [/樹幹|木|台階|石/, '#b98c5e'], [/海|河|水|泥/, '#8fd6ec'], [/山/, '#a8d5a0'],
    [/屋頂|瓦|簷|頂/, '#d9604c'], [/牆|白/, '#f6e7c8'], [/紅/, '#e5675a'], [/燈籠|旗/, '#ef5350'], [/廣場|地面|地/, '#e9dfb8']].find(([re]) => re.test(name));
  return m ? m[1] : DIFF_PASTEL[i % DIFF_PASTEL.length];
}
GAMES.diff = (play, done, loc, Ls) => {
  const make = SCENES[(loc && loc.scene) || 'oldst'] || SCENES.oldst, art = make();
  const fid = loc && loc.friends && loc.friends[0];
  const nl = loc && CARD_IMG.has(loc.id); let LA = null;      // 有新圖的景點:全彩圖上面疊透明的格子,變色、沒塗到顏色時才塗滿;線條最後再疊一次
  const pic = () => LA ? `<svg class="frame dfn" viewBox="0 0 600 400" width="480" height="320" style="background:#fffdf6"><image href="img/postcards/${loc.id}.webp" width="600" height="400" preserveAspectRatio="none"/>${LA.regs.map(d => d.replace('<path ', '<path class="rg" fill="none" fill-rule="evenodd" ')).join('')}${lineTop(LA)}${fid ? `<g class="fr" transform="translate(396 232) scale(.8)">${friendInner(fid)}</g>` : ''}</svg>` : `<svg class="frame" viewBox="0 0 600 400" width="480" height="320" style="background:#fffdf6">
    ${art.regs.map((r, i) => `<g class="rg" fill="${regColor(r[0], i)}" stroke="#4a3826" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">${r[1]}</g>`).join('')}
    <g fill="none" stroke="#4a3826" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${art.extra || ''}</g>
    ${fid && typeof friendInner === 'function' ? `<g class="fr" transform="translate(396 232) scale(.8)">${friendInner(fid)}</g>` : ''}</svg>`;
  const STICK = ['🎈', '🐦', '🦋', '⭐', '🌸', '🍎', '🐞', '🎀', '🍄', '🐝'], NEWC = ['#e53935', '#1e88e5', '#ffd54f', '#8e24aa', '#26a69a', '#ff7043'];
  const cdif = (p, q) => [1, 3, 5].reduce((s, i) => s + Math.abs(parseInt(p.slice(i, i + 2), 16) - parseInt(q.slice(i, i + 2), 16)), 0);      // 兩個顏色差多少:太像的(黃太陽換成同一種黃)看不出來,不能選
  const MIRR = ['🐦', '🐟', '🐌', '🦆', '🐢', '🐇', '🦒', '🐿️', '🐊', '🦜', '🐳', '🐕'];      // 左右不對稱的圖,照鏡子才看得出來
  // 回合計畫:出門冒險每個小關一輪(依序換玩法);遊戲廳一關兩輪,a 找不同 / c 相似物種大比對
  const plan = Ls.length > 1 ? Ls.map((sp, i) => ({ s: sp, m: 'ac'[i % 2] })) : [...(Ls[0].m || 'ac')].map(m => ({ s: Ls[0], m }));
  const RS = loadResume(); let r = RS ? Math.min(RS.r || 0, plan.length - 1) : 0, found, diffs, stopped = false, cur = null, zoom = 1, stg = null;
  function build(sp) {        // 依這一關的種類,在右邊那張圖做出 n 個不一樣的地方
    const n = sp.n || 5, ks = [...(sp.k || 'chs')], fs = sp.sm ? 28 : 40, L = play.querySelectorAll('svg')[0], R = play.querySelectorAll('svg')[1];
    const lg = [...L.querySelectorAll('.rg')], rg = [...R.querySelectorAll('.rg')];
    const cand = shuffle(lg.map((g, i) => { const b = g.getBBox(); return { i, x: b.x + b.width / 2, y: b.y + b.height / 2, w: b.width, h: b.height, a: +g.dataset.a, c: g.dataset.c }; }).filter(c => !LA || (c.a > (sp.sm ? 150 : 450) && c.a > c.w * c.h * .4)).filter(c => sp.sm ? c.w * c.h > 250 && c.w * c.h < 5000 : c.w < 330 && c.h < 260 && c.w * c.h > 500));
    const out = [], far = (x, y) => !(LA && fid && x > 370 && y > 210) && out.every(d => Math.hypot(d.x - x, d.y - y) > 90);      // 新圖:不疊在朋友身上
    for (let k = 0; out.length < n && k < 300; k++) {
      let kind = ks[out.length % ks.length]; if (LA) kind = { b: 'c', m: 'h' }[kind] || kind;      // 新圖的格子移開或放大會露出破洞:改成變色、沒塗到顏色
      const c = 'chbm'.includes(kind) && cand.find(c => !c.used && far(c.x, c.y) && (kind !== 'h' || c.w * c.h < 9000) && (kind !== 'b' || c.w * c.h < 30000));
      if ('chbm'.includes(kind) && !c) kind = 's';      // 找不到合適的東西,就改成貼紙
      if (kind === 'k') {      // 知識型差異:同一個地方,左邊是前一個樣子,右邊是後一個樣子
        stg = stg && stg.length ? stg : shuffle(ECO.STG); const g = stg[stg.length - 1], x = rnd(70, 530), y = rnd(60, 330); if (!far(x, y)) continue; stg.pop();
        [L, R].forEach((v, j) => v.insertAdjacentHTML('beforeend', `<text x="${x}" y="${y + fs * .3}" font-size="${fs + 4}" text-anchor="middle">${g[j]}</text>`));
        out.push({ x, y, r: sp.sm ? 22 : 28, fact: g[2] }); continue;
      }
      if (kind === 's' || kind === 'f') {
        const x = rnd(70, 530), y = rnd(60, 330); if (!far(x, y)) continue;
        if (kind === 's') R.insertAdjacentHTML('beforeend', `<text x="${x}" y="${y + fs * .3}" font-size="${fs}" text-anchor="middle">${rand(STICK)}</text>`);
        else { const e = rand(MIRR); [L, R].forEach((v, j) => v.insertAdjacentHTML('beforeend', `<g transform="translate(${x} ${y})${j ? ' scale(-1 1)' : ''}"><text y="${fs * .3}" font-size="${fs}" text-anchor="middle">${e}</text></g>`)); }
        out.push({ x, y, r: sp.sm ? 22 : 28 }); continue;
      }
      c.used = 1; const rad = Math.max(24, Math.min(70, Math.max(c.w, c.h) / 2 + 4)), el = rg[c.i];   // 整個物件都要點得到(例如一整棟房子)
      if (LA) { const w = kind === 'h' && cdif(c.c, PAPER) > 130; el.setAttribute('fill', w ? PAPER : rand(NEWC.filter(q => cdif(q, c.c) > 180))); if (!w) el.setAttribute('fill-opacity', .82); out.push({ x: c.x, y: c.y, r: rad, w: c.w, h: c.h }); }
      else if (kind === 'h') { el.style.display = 'none'; out.push({ x: c.x, y: c.y, r: rad, w: c.w, h: c.h }); }
      else if (kind === 'c') { el.setAttribute('fill', rand(NEWC.filter(q => cdif(q, el.getAttribute('fill')) > 130))); out.push({ x: c.x, y: c.y, r: rad, w: c.w, h: c.h }); }
      else if (kind === 'b') { el.setAttribute('transform', `translate(${c.x} ${c.y}) scale(1.35) translate(${-c.x} ${-c.y})`); out.push({ x: c.x, y: c.y, r: rad * 1.35, w: c.w * 1.35, h: c.h * 1.35 }); }
      else { const dx = rand([-1, 1]) * rnd(26, 40), dy = rand([-1, 1]) * rnd(14, 26); el.setAttribute('transform', `translate(${dx} ${dy})`); out.push({ x: c.x + dx / 2, y: c.y + dy / 2, r: rad + 20, w: c.w + Math.abs(dx), h: c.h + Math.abs(dy) }); }
    }
    return out;
  }
  function round() {
    const { s: sp, m: mode } = plan[r]; cur = null; zoom = 1;
    const win = () => { if (stopped) return; r++; if (r >= plan.length) done(); else { saveResume({ r }); toast('很棒!下一輪換個玩法'); setTimeout(() => !stopped && round(), 1200); } };
    const io = { win, say, cnt: (f, t) => { const e = document.getElementById('cnt'); if (e) e.innerHTML = (plan.length > 1 && mode !== 'c' ? zh('第' + (r + 1) + '輪') + '/' + plan.length + '  ' : '') + (mode === 'c' ? '' : zh('找到')) + ` ${f}/${t}`; } };
    const cntDiv = `<div class="say" id="cnt" style="${mode === 'c' ? 'left:468px;top:110px;width:88px;padding:0;text-align:center;font-size:30px' : 'left:300px;top:470px;font-size:28px;padding:0 24px'}"></div>`;
    if (mode !== 'a') {
      play.innerHTML = cntDiv; cur = ECO.roundC(play, sp, io); return;
    }
    const zw = x => `<div class="zw" style="position:absolute;left:${x}px;top:70px;width:480px;height:320px;overflow:hidden;border-radius:10px">${pic()}</div>`;
    play.innerHTML = zw(20) + zw(524) + cntDiv + `<button id="zbtn" style="position:absolute;left:20px;top:466px;font-size:26px;padding:4px 18px;border-radius:20px;border:4px solid #8a6d3b;background:#fff">🔍 放大</button>`;
    if (!LA) play.querySelectorAll('svg').forEach(splitRegions);
    diffs = build(sp); found = new Set();
    const cnt = () => io.cnt(found.size, diffs.length); cnt();
    const setZ = (z, ox, oy) => { zoom = Math.max(1, Math.min(2.6, z)); if (ox != null) play.querySelectorAll('.zw svg').forEach(v => v.style.transformOrigin = ox + '% ' + oy + '%'); play.querySelectorAll('.zw svg').forEach(v => v.style.transform = 'scale(' + zoom + ')'); document.getElementById('zbtn').innerHTML = zh(zoom > 1.05 ? '↩ 還原' : '🔍 放大'); };
    document.getElementById('zbtn').onclick = () => setZ(zoom > 1.05 ? 1 : 2, 50, 50);
    const tap = (s, e) => {
      if (found.size === diffs.length) return;      // 全部找到了:等說明念完的時候亂點,不算失誤
      const [x, y] = svgPoint(s, e, 600, 400);
      let hit = -1, best = 1e9;     // 點在圓圈內,或點在那個物件的範圍內都算;多個符合就選最近的
      diffs.forEach((d, k) => { if (found.has(k)) return; const dist = Math.hypot(d.x - x, d.y - y);
        if ((dist < d.r + 12 || (d.w && Math.abs(d.x - x) < d.w / 2 + 8 && Math.abs(d.y - y) < d.h / 2 + 8)) && dist < best) { best = dist; hit = k; } });
      if (hit < 0) { perfMiss(); SND.soft(); play.querySelectorAll('svg').forEach(v => { v.insertAdjacentHTML('beforeend', `<text class="xx" x="${x - 10}" y="${y + 10}" font-size="30" fill="#e53935">✖</text>`); setTimeout(() => v.querySelector('.xx') && v.querySelector('.xx').remove(), 500); }); return; }
      found.add(hit); SND.pop(); const d = diffs[hit];
      play.querySelectorAll('svg').forEach(v => v.insertAdjacentHTML('beforeend', `<circle cx="${d.x}" cy="${d.y}" r="${d.r}" fill="none" stroke="#2ecc71" stroke-width="6"/>`));
      if (d.fact) { toast(d.fact, 3600); say(d.fact); }
      cnt();
      if (found.size === diffs.length) { SND.ok(); whenVoiceDone(() => setTimeout(win, d.fact ? 500 : 0)); }
    };
    // 單指點一下 = 點選;兩指拉開 = 兩張圖一起放大(放開手指才算點,所以雙指操作不會被算成失誤)
    const ptrs = new Map(); let gest = false, d0 = 1, z0 = 1;
    play.querySelectorAll('svg').forEach(s => {
      s.style.touchAction = 'none';
      s.onpointerdown = e => {
        ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY });
        if (ptrs.size === 2) {
          gest = true; const [a, b] = [...ptrs.values()]; d0 = Math.hypot(a.x - b.x, a.y - b.y) || 1; z0 = zoom;
          if (zoom < 1.05) { const w = s.parentNode.getBoundingClientRect(); setZ(zoom, ((a.x + b.x) / 2 - w.left) * 100 / w.width, ((a.y + b.y) / 2 - w.top) * 100 / w.height); }
        }
      };
      s.onpointermove = e => { const p = ptrs.get(e.pointerId); if (!p) return; p.x = e.clientX; p.y = e.clientY; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; setZ(z0 * Math.hypot(a.x - b.x, a.y - b.y) / d0); } };
      s.onpointerup = s.onpointercancel = e => { const p = ptrs.get(e.pointerId); ptrs.delete(e.pointerId); if (!p) return; if (!gest && e.type === 'pointerup' && Math.hypot(e.clientX - p.sx, e.clientY - p.sy) < 14) tap(s, e); if (!ptrs.size) gest = false; };
    });
    say('找出左右兩張圖,' + diffs.length + '個不一樣的地方');
    window.__diffTap = tap;
  }
  if (nl) lineArt('postcards', loc.id).then(a => { LA = a; }, () => { }).then(() => { if (!stopped) round(); }); else round();      // 線圖拿不到(離線)就用舊的風景
  window.__diff = { get la() { return !!LA; }, get diffs() { return diffs; }, get found() { return found; }, get cur() { return cur; }, get plan() { return plan; }, get r() { return r; } };
  return {
    stop() { stopped = true; },
    hint() {
      if (cur && cur.hint) return cur.hint(); if (!diffs) return;
      const k = diffs.findIndex((d, i) => !found.has(i)); if (k < 0) return; const d = diffs[k]; if (zoom > 1.05) { play.querySelectorAll('.zw svg').forEach(v => v.style.transform = 'scale(1)'); zoom = 1; }
      const s = play.querySelectorAll('svg')[1];
      s.insertAdjacentHTML('beforeend', `<circle class="hn" cx="${d.x}" cy="${d.y}" r="${d.r + 18}" fill="none" stroke="#ffb02e" stroke-width="6" stroke-dasharray="8"/>`);
      vTimeout(() => s.querySelectorAll('.hn').forEach(n => n.remove()), 2000); say('看看橘色圈圈的地方');      // 遊戲時間:說明念完後還看得到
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

