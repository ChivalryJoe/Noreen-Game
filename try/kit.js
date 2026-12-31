'use strict';
/* ===== 試玩頁共用底座:舞台縮放、注音、聲音、手勢、視窗、對話、存檔、過一天 =====
   先載入 try-safe.js、zhuyin.js、voice.js;畫圖的東西都在 art*.js。說明:docs/try-pages.md */
const TRY_VER = 'try-1';
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const el = (h, p) => { const t = document.createElement('template'); t.innerHTML = h.trim(); const e = t.content.firstElementChild; if (p) p.appendChild(e); return e; };
const rnd = n => Math.floor(Math.random() * n), pick1 = a => a[rnd(a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const uid = () => Math.random().toString(36).slice(2, 9);

/* ---------- 注音(和 game.js 同一套;從 game.js 複製) ---------- */
const Zmap = {};
(function () { let cur = null; for (const ch of ZSTR) { const c = ch.codePointAt(0); if ((c >= 0x3100 && c <= 0x312f) || 'ˊˇˋ˙'.includes(ch)) { if (cur) Zmap[cur] += ch; } else { cur = ch; Zmap[cur] = ''; } } })();
function zyHTML(c, z) {
  const neutral = z.startsWith('˙'); let s = z.replace('˙', ''), tone = '';
  const m = s.match(/[ˊˇˋ]$/); if (m) { tone = m[0]; s = s.slice(0, -1); }
  const sy = [...s];
  const col = sy.map((ch, i) => `<span class="b"><span class="sy">${ch}</span>${i === sy.length - 1 && tone ? `<span class="tn">${tone}</span>` : ''}</span>`).join('');
  return `<span class="zy"><span class="c">${c}</span><span class="p${sy.length >= 3 ? ' p-long' : ''}">${neutral ? '<span class="nd">˙</span>' : ''}${col}</span></span>`;
}
let ZY_ON = false;
const FWP = { '!': '！', ',': '，', '?': '？', ';': '；', ':': '：', '(': '（', ')': '）' };
const fwPunct = t => String(t).replace(/([\u3400-\u9fff\]」）])([!,?;:)])|([!,?;:(])(?=[\u3400-\u9fff「])/g, (m, a, p, q) => a ? a + FWP[p] : FWP[q]);
const esc = t => String(t).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]);
const plain = t => fwPunct(t).replace(/\[[^\]]+\]/g, '');
const ZCLOSE = '，。！？；：、」）』…';
// 所有給玩家看的字都要經過 zh();\n 會換行
function zh(t) {
  t = fwPunct(t); if (!ZY_ON) return esc(plain(t)).replace(/\n/g, '<br>');
  const ov = typeof zctx === 'function' ? zctx(t) : {}; let i = 0; const out = [];
  t.replace(/(.)\[([^\]]+)\]|([\s\S])/gu, (m, a, b, c) => {
    const k = i++; if (a) { out.push(zyHTML(a, b)); return ''; }
    if (c === '\n') { out.push('<br>'); return ''; }
    if (ZCLOSE.includes(c) && out.length) { out[out.length - 1] = `<span class="pnow">${out[out.length - 1]}${c}</span>`; return ''; }
    const z = ov[k] || Zmap[c]; if (!z && /[\u4e00-\u9fff]/.test(c)) KIT.noZy.add(c);
    out.push(z ? zyHTML(c, z) : esc(c)); return '';
  });
  return out.join('');
}

/* ---------- 聲音 ---------- */
let AC, TONE_OUT;
function tone(f, d, type = 'sine', at = 0, v = .12, to) {      // to = 滑到哪個頻率
  if (MUTE) return;
  try {
    if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); const m = AC.createGain(), c = AC.createDynamicsCompressor(); m.gain.value = 2; c.threshold.value = -10; c.ratio.value = 8; m.connect(c); c.connect(AC.destination); TONE_OUT = m; }
    if (AC.state === 'suspended') AC.resume();
    const t = AC.currentTime + at, o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(TONE_OUT); o.start(t); o.stop(t + d);
  } catch (e) { }
}
function noise(d, at = 0, v = .08, hz = 1800) {      // 沙沙聲:梳毛、澆水、剪毛、挖土
  if (MUTE) return; tone(1, .01, 'sine', 0, .0001); if (!AC) return;
  try {
    const n = Math.floor(AC.sampleRate * d), b = AC.createBuffer(1, n, AC.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = hz; g.gain.value = v; s.connect(f); f.connect(g); g.connect(TONE_OUT); s.start(AC.currentTime + at);
  } catch (e) { }
}
const SND = {
  pop: () => tone(800, .07), ok: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .15, 'sine', i * .11)), soft: () => { tone(330, .2); tone(262, .25, 'sine', .15); },
  no: () => { tone(500, .15, 'triangle'); tone(420, .2, 'triangle', .12); }, heart: () => { tone(660, .12); tone(990, .2, 'sine', .1); }, coin: () => { tone(988, .08, 'square', 0, .05); tone(1319, .25, 'square', .08, .05); },
  snip: () => { noise(.06, 0, .12, 5000); noise(.05, .07, .1, 4200); }, rub: () => noise(.16, 0, .07, 2200), dig: () => noise(.14, 0, .14, 500), water: () => noise(.3, 0, .06, 3200), pull: () => tone(180, .22, 'triangle', 0, .16, 520), bell: () => { tone(1568, .5, 'sine', 0, .08); tone(2093, .6, 'sine', .05, .05); },
  siren: () => [0, .5, 1].forEach(a => { tone(760, .25, 'sine', a, .06); tone(960, .25, 'sine', a + .25, .06); }),
  eel: () => { tone(300, .12); tone(450, .12, 'sine', .12); tone(380, .15, 'sine', .24); }
};
// 動物叫聲;p = 這一隻的音高(0.8~1.25),n = 要唱哪個音(頻率)時用
const CRY = {
  chicken: (p = 1, at = 0) => { tone(720 * p, .07, 'triangle', at, .12, 520 * p); tone(700 * p, .07, 'triangle', at + .12, .12, 520 * p); tone(940 * p, .2, 'triangle', at + .24, .13, 600 * p); },
  duck: (p = 1, at = 0) => [0, .18].forEach(a => tone(430 * p, .14, 'sawtooth', at + a, .06, 300 * p)),
  turkey: (p = 1, at = 0) => { for (let i = 0; i < 6; i++) tone((620 - i * 40) * p, .06, 'triangle', at + i * .06, .11, 420 * p); },
  pig: (p = 1, at = 0) => [0, .16].forEach(a => tone(170 * p, .12, 'sawtooth', at + a, .08, 120 * p)),
  dairy: (p = 1, at = 0) => tone(200 * p, .75, 'sawtooth', at, .06, 140 * p), beef: (p = 1, at = 0) => tone(165 * p, .8, 'sawtooth', at, .07, 115 * p),
  sheep: (p = 1, at = 0) => { for (let i = 0; i < 6; i++) tone((430 + (i % 2) * 35) * p, .07, 'sawtooth', at + i * .065, .05); },
  goat: (p = 1, at = 0) => { for (let i = 0; i < 7; i++) tone((560 + (i % 2) * 60) * p, .055, 'sawtooth', at + i * .05, .045); }
};
const speak = t => say(plain(t), 'guide');

/* ---------- 舞台 ---------- */
let SC = 1, stage, vpEl;
function fit() {
  const v = window.visualViewport, de = document.documentElement, W = v ? v.width : de.clientWidth, H = v ? v.height : de.clientHeight, X = v ? v.offsetLeft : 0, Y = v ? v.offsetTop : 0;
  const cs = getComputedStyle($('#sa')), n = p => parseFloat(cs[p]) || 0, l = n('paddingLeft'), t = n('paddingTop'), aw = W - l - n('paddingRight'), ah = H - t - n('paddingBottom');
  if (!(W > 0 && H > 0)) return;
  vpEl.style.cssText = `left:${X}px;top:${Y}px;width:${W}px;height:${H}px`; SC = Math.max(.05, Math.min(aw / 1024, ah / 768));
  stage.style.transform = `translate(${l + (aw - 1024 * SC) / 2}px,${t + (ah - 768 * SC) / 2}px) scale(${SC})`;
}
const xy = ev => { const r = stage.getBoundingClientRect(); return [(ev.clientX - r.left) / SC, (ev.clientY - r.top) / SC]; };      // 舞台座標 0~1024、0~768
const KIT = { fast: 1, noZy: new Set(), stops: [], page: '' };      // fast:測試用,等待時間除以它
const wait = ms => new Promise(r => setTimeout(r, ms / KIT.fast));
// 每一格畫面呼叫 fn(dt 秒);換頁、關視窗時自動停。回傳「停止」函式
function loop(fn, owner) {
  let id, last = 0, on = true; const f = t => { if (!on) return; if (owner && !owner.isConnected) return stop(); id = requestAnimationFrame(f); const dt = Math.min(.05, (t - (last || t)) / 1000); last = t; fn(dt); };
  const stop = () => { on = false; cancelAnimationFrame(id); }; id = requestAnimationFrame(f); KIT.stops.push(stop); return stop;
}
// 手指按住拖:H = { down(x,y,ev), move(x,y,dx,dy,ev), up(x,y,moved,ev) }。down 回傳 false = 不理這一下。只跟一根手指
function drag(e, H) {
  let id = null, lx, ly, mv = 0; e.style.touchAction = 'none';
  e.addEventListener('pointerdown', ev => { if (id !== null) return; const [x, y] = xy(ev); if (H.down && H.down(x, y, ev) === false) return; id = ev.pointerId; lx = x; ly = y; mv = 0; try { e.setPointerCapture(id); } catch (_) { } ev.preventDefault(); ev.stopPropagation(); });
  e.addEventListener('pointermove', ev => { if (ev.pointerId !== id) return; const [x, y] = xy(ev), dx = x - lx, dy = y - ly; mv += Math.hypot(dx, dy); lx = x; ly = y; H.move && H.move(x, y, dx, dy, ev); });
  const end = ev => { if (ev.pointerId !== id) return; id = null; const [x, y] = xy(ev); H.up && H.up(x, y, mv, ev); };
  e.addEventListener('pointerup', end); e.addEventListener('pointercancel', end);
}
const inBox = (x, y, e, pad = 0) => { const r = e.getBoundingClientRect(), s = stage.getBoundingClientRect(), l = (r.left - s.left) / SC, t = (r.top - s.top) / SC; return x > l - pad && x < l + r.width / SC + pad && y > t - pad && y < t + r.height / SC + pad; };      // 舞台座標 (x,y) 在不在元素裡
const boxOf = e => { const r = e.getBoundingClientRect(), s = stage.getBoundingClientRect(); return { x: (r.left - s.left) / SC, y: (r.top - s.top) / SC, w: r.width / SC, h: r.height / SC }; };
const tap = (e, fn) => { e.addEventListener('click', ev => { ev.stopPropagation(); fn(ev); }); return e; };

/* ---------- 畫面、視窗、對話 ---------- */
const PAGE = {};      // 每一頁登記自己:PAGE.ranch = { t:'牧場', ic, init(), open(sc, arg), day() }
function screen(cls, html) {      // 換一個新畫面(清掉舊的、停掉舊的動畫);回傳畫面元素。上面 64px 是共用的列,html 自己畫 1024×768
  KIT.stops.splice(0).forEach(f => f()); stage.innerHTML = ''; const s = el(`<div class="scr ${cls}">${html}</div>`, stage); return s;
}
function win(o) {      // 視窗:{ t 標題, html, w=820, h=600, cls, x=true 有沒有關閉鈕, onClose }。回傳 { el 內容區, close(), box }
  const w = o.w || 820, h = o.h || 600;
  const m = el(`<div class="mask ${o.cls || ''}"><div class="win" style="width:${w}px;height:${h}px">${o.t ? `<div class="wt">${zh(o.t)}</div>` : ''}<div class="wb"></div></div></div>`, stage), b = $('.wb', m); b.innerHTML = o.html || '';
  let on = true; const W = { el: b, box: $('.win', m), mask: m, close() { if (!on) return; on = false; m.remove(); o.onClose && o.onClose(); } };
  if (o.x !== false) tap(el(`<button class="wx" aria-label="關閉">${ICN.x}</button>`, W.box), () => { SND.pop(); W.close(); });
  return W;
}
const btn = (t, cls = '', ic = '') => `<button class="bt ${cls}">${ic ? `<span class="bi">${ic}</span>` : ''}<span>${zh(t)}</span></button>`;
let toastEl; function toast(t, ms = 2600, ic = '') { if (toastEl) toastEl.remove(); const e = toastEl = el(`<div class="toast">${ic ? `<span class="bi">${ic}</span>` : ''}<span>${zh(t)}</span></div>`, stage); setTimeout(() => e.remove(), ms); return e; }
/* 對話:who = { n 名字, pic SVG 字串 };lines 字串或陣列(點一下看下一句);opts = 選項陣列。回傳選了第幾個(沒有選項回傳 0) */
function talk(who, lines, opts, o = {}) {
  lines = [].concat(lines); return new Promise(res => {
    const m = el(`<div class="mask tk"><div class="tkb">${who && who.pic ? `<div class="tkp">${who.pic}</div>` : ''}<div class="tkm">${who && who.n ? `<div class="tkn">${zh(who.n)}</div>` : ''}<div class="tkt"></div><div class="tko"></div></div><div class="tkg">${ICN.next}</div></div></div>`, stage);
    let i = -1; const T = $('.tkt', m), O = $('.tko', m), G = $('.tkg', m);
    const next = () => {
      if (++i >= lines.length) { if (!opts) { m.remove(); stopVoice(); res(0); } return; }
      T.innerHTML = zh(lines[i]); if (o.voice !== false) speak(lines[i]);
      if (i === lines.length - 1 && opts) { G.style.display = 'none'; opts.forEach((t, k) => tap(el(btn(t, k && opts.length === 2 ? 'w' : ''), O), () => { SND.pop(); stopVoice(); m.remove(); res(k); })); }
    };
    m.addEventListener('click', () => { if (i === lines.length - 1 && opts) return; SND.pop(); next(); }); next();
  });
}
/* 從幾樣東西裡選:items = [{ pic, t, sub, off 不能選 }]。回傳第幾個;關掉回傳 -1 */
function choose(t, items, o = {}) {
  return new Promise(res => {
    const W = win({ t, w: o.w || Math.min(960, 90 + items.length * 210), h: o.h || (items.length > 4 && !o.w ? 600 : 420), html: `<div class="chs">${items.map(i => `<button class="ch ${i.off ? 'off' : ''}"><div class="chp">${i.pic || ''}</div><div class="cht">${zh(i.t)}</div>${i.sub ? `<div class="chs2">${zh(i.sub)}</div>` : ''}</button>`).join('')}</div>`, x: o.x, onClose: () => res(-1) });
    $$('.ch', W.el).forEach((b, k) => tap(b, () => { if (items[k].off) { SND.no(); toast(items[k].off); return; } SND.pop(); res(k); W.close(); }));
  });
}
function askName(t, def, ideas) {      // 取名字:可以打字,也可以按骰子換一個。回傳名字
  return new Promise(res => {
    const W = win({ t, w: 620, h: 330, x: false, html: `<div class="nm"><input maxlength="6" value="${esc(def)}"><button class="bt w dice">${ICN.dice}</button></div><div class="row c">${btn('就叫這個名字')}</div>` }), I = $('input', W.el);
    tap($('.dice', W.el), () => { SND.pop(); I.value = pick1(ideas.filter(n => n !== I.value)); });
    tap($('.row .bt', W.el), () => { const v = I.value.replace(/[<>&"\[\]]/g, '').trim() || def; I.blur(); W.close(); res(v); });
  });
}
// 小東西飛過去:從 (x,y) 飛到元素或座標
function fly(svg, x, y, to, ms = 700, size = 54) {
  const e = el(`<div class="fly" style="left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px">${svg}</div>`, stage); const b = to instanceof Element ? boxOf(to) : null, X = b ? b.x + b.w / 2 : to[0], Y = b ? b.y + b.h / 2 : to[1];
  const a = e.animate([{ transform: 'none' }, { transform: `translate(${(X - x) / 2}px,${(Y - y) / 2 - 90}px) scale(1.2)` }, { transform: `translate(${X - x}px,${Y - y}px) scale(.5)`, opacity: .6 }], { duration: ms / KIT.fast, easing: 'ease-in-out' }); return new Promise(r => { a.onfinish = () => { e.remove(); r(); }; });
}
function puff(x, y, svg, n = 6, r = 70) { for (let i = 0; i < n; i++) { const e = el(`<div class="fly" style="left:${x - 14}px;top:${y - 14}px;width:28px;height:28px">${svg}</div>`, stage), t = i / n * 6.28 + Math.random(); e.animate([{ transform: 'scale(.4)', opacity: 1 }, { transform: `translate(${Math.cos(t) * r}px,${Math.sin(t) * r - 30}px) scale(1)`, opacity: 0 }], { duration: 900, easing: 'ease-out' }).onfinish = () => e.remove(); } }

/* ---------- 存檔、背包 ---------- */
const SAVE_KEY = 'try_save_v1'; let T, trialEel;
const townGame = window.frameElement?.townGame;
function openEelHome() {
  if (!townGame) return go('eelhome');
  saveNow();
  parent.postMessage({type:'town.visit', key:'home'}, location.origin);
}
const T0 = () => ({ v: 1, day: 1, money: 60, zy: 1, mute: 0, eel: 'a', bag: {}, craft: [], wear: {}, seen: {} });
let saveTm; const save = () => { clearTimeout(saveTm); saveTm = setTimeout(saveNow, 300); }, saveNow = () => { clearTimeout(saveTm); try { localStorage.setItem(SAVE_KEY, JSON.stringify(townGame ? { ...T, eel: trialEel } : T)); } catch (e) { } };
function loadT() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch {}
  T = Object.assign(T0(), d?.v === 1 ? d : {});
  T.eel = trialEel = T.eel === 'b' ? 'b' : 'a';
  if (townGame) Object.defineProperty(T, 'eel', {
    enumerable: false, get: () => townGame.active, set: key => { townGame.active = key; }
  });
  ZY_ON = !!T.zy;
  setMute(!!T.mute);
  Object.values(PAGE).forEach(p => p.init && p.init());
}
// 東西都登記在 ITEM(art.js):ITEM.corn = { n:'玉米', k:'food', ic:'<svg…>' }。k:food 食材、seed 種子、mat 手作材料、fun 紀念品
const has = id => T.bag[id] || 0;
const give = (id, n = 1) => { if (!ITEM[id]) throw new Error('沒有這個東西:' + id); T.bag[id] = has(id) + n; save(); };
const take = (id, n = 1) => { if (has(id) < n) return false; T.bag[id] -= n; if (!T.bag[id]) delete T.bag[id]; save(); return true; };
const cash = n => { if (T.money + n < 0) return false; T.money += n; save(); const m = $('.tb .mny b'); if (m) m.textContent = T.money; return true; };
const itemPic = (id, n) => `<span class="it">${ITEM[id].ic}${n != null ? `<b>${n}</b>` : ''}</span>`;
function openBag() {
  const K = [['food', '食材'], ['seed', '種子'], ['mat', '手作材料'], ['fun', '紀念品']], g = K.map(([k, t]) => { const L = Object.keys(T.bag).filter(i => ITEM[i] && ITEM[i].k === k); return L.length ? `<div class="bgt">${zh(t)}</div><div class="bgr">${L.map(i => `<div class="bgi">${itemPic(i, has(i))}<span>${zh(ITEM[i].n)}</span></div>`).join('')}</div>` : ''; }).join('');
  const c = T.craft.length && typeof craftIcon === 'function' ? `<div class="bgt">${zh('我做的東西')}</div><div class="bgr">${T.craft.map(i => `<div class="bgi"><span class="it">${craftIcon(i)}</span><span>${zh(i.n)}</span></div>`).join('')}</div>` : '';
  win({ t: '背包', w: 860, h: 640, html: `<div class="scroll">${g + c || `<p class="c">${zh('背包空空的，去外面逛逛吧！')}</p>`}</div>` });
}

/* ---------- 上面一列、換頁、過一天 ---------- */
function topbar(sc, t) {
  const b = el(`<div class="tb"><button class="tbb home" aria-label="回到小鎮">${ICN.home}</button><div class="tbt">${zh(t)}</div><div class="tbs"></div><div class="mny">${ICN.coin}<b>${T.money}</b></div><button class="tbb bag" aria-label="背包">${ICN.bag}</button><button class="tbb zyb ${T.zy ? 'on' : ''}" aria-label="注音">ㄅ</button><button class="tbb mu" aria-label="聲音">${T.mute ? ICN.mute : ICN.snd}</button><button class="bt day">${ICN.moon}<span>${zh('過一天')}</span></button></div>`, sc);
  tap($('.home', b), () => { SND.pop(); const back = PAGE[KIT.page].back; if (typeof back === 'function') back(); else go(back || 'home'); }); tap($('.bag', b), () => { SND.pop(); openBag(); });
  tap($('.zyb', b), () => { T.zy = T.zy ? 0 : 1; ZY_ON = !!T.zy; save(); go(KIT.page); }); tap($('.mu', b), () => { T.mute = T.mute ? 0 : 1; setMute(!!T.mute); save(); $('.mu', b).innerHTML = T.mute ? ICN.mute : ICN.snd; });
  tap($('.day', b), () => nextDay()); Places.bar(sc,KIT.page); return b;
}
function go(p, arg) {      // 換頁;arg 會傳給那一頁的 open(例如 go('clinic', { from:'town', npc:'rabbit' }))
  if (!PAGE[p]) p = 'home'; stopVoice(); KIT.page = p; try { history.replaceState(null, '', p === 'home' ? '#' : '#' + p); } catch (e) { }
  const sc = screen('pg-' + p, ''); try { PAGE[p].open(sc, arg); } finally { if (p !== 'home') topbar(sc, PAGE[p].t); }      // 那一頁就算出錯,還是有「家」可以按
  townGame?.setLabPlaying?.(sc.matches('.lab-playing,.hall-room'));
  saveNow(); return sc;
}
let dayBusy = false;
async function nextDay() {      // 試玩專用:一按就到明天。每一頁的 day() 都會跑,所以在牧場過夜,田裡也會長大
  if (dayBusy) return; dayBusy = true; SND.soft(); const n = el(`<div class="night"><div>${ICN.moon}</div></div>`, stage); await wait(700);
  T.day++; Object.values(PAGE).forEach(p => p.day && p.day()); saveNow(); await wait(300); dayBusy = false; go(KIT.page); toast(`第 ${T.day} 天，早安！`);
}
function resetAll() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { } clearTimeout(saveTm); loadT(); saveNow(); go('home'); }
function boot(startPage = 'home') {
  vpEl = $('#vp'); stage = $('#stage'); fit(); addEventListener('resize', fit); if (window.visualViewport) { visualViewport.addEventListener('resize', fit); visualViewport.addEventListener('scroll', fit); }
  document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('contextmenu', e => e.preventDefault()); addEventListener('pagehide', () => saveNow()); document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });
  loadT(); go(townGame ? startPage : (location.hash || '').slice(1) || startPage);
}
