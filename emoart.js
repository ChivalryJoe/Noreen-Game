'use strict';
/* ===== 全遊戲的 Emoji 換成圖(補給箱卡片的畫風) =====
   資料、存檔、語音裡的 Emoji 都不改,只在「顯示時」換圖:圖在 img/emo/<代號>.webp,由 tools/emo_art.js 畫;哪個 Emoji 用哪張圖看 emolist.js。
   - 網頁:有新的文字放進畫面,就把裡面的 Emoji 包成 <em-i>。原本的 Emoji 還留在裡面(看不見),所以 textContent、配音、伴讀、答案比對都和以前一樣。
   - 畫布:fillText 畫到 Emoji 時改畫圖,每種大小只縮一次;SVG 的 <text> 旁邊補一張 <image>。
   - 小鎮場景裡的小圖示歸 sceneart.js(分工寫在它的 saOwn);明信片、著色頁、冒險遇到的朋友、標 data-sa="0" 的不換(EMO_KEEP)。
   - 用到才下載;還沒載好、載不到、沒有畫的,照舊顯示 Emoji。
   - 同一個 Emoji 代表不同東西(🐟 = 虱目魚、鮪魚…)時,資料後面加一個看不見的記號字:emAs('🐟', 'img/friends/tuna.webp')。emTags() 照名字自動加。
     記號字用 \uE800-\uEFFF(守護家園的 gdTok 用 \uE000-\uE7FF),語音會自己去掉。⚠️ 有記號的 Emoji 不能寫進存檔。 */
const EMO_RE = /(?:\p{Regional_Indicator}{2}|\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})*(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})*|\u200D[♀♂]\uFE0F?)*)[\uE800-\uEFFF]?/gu;
const EMO_HAS = /[\p{Extended_Pictographic}\uE800-\uEFFF]/u, EMO_VAR = [], EMO_VARN = {}, EMO_IMG = {}, EMO_WAIT = {};      // EMO_IMG:路徑 → 圖(0 = 下載中或載不到);EMO_WAIT:路徑 → 等著換圖的元素
/** 加上記號字:這個 Emoji 改用 path 這張圖 */
const emAs = (em, path) => { if (EMO_VARN[path] === undefined) { EMO_VARN[path] = EMO_VAR.length; EMO_VAR.push(path); } return em.replace(/[\uE800-\uEFFF]/g, '') + String.fromCharCode(0xE800 + EMO_VARN[path]); };
const emBare = t => t.replace(/[\uE800-\uEFFF]/g, '');
/** Emoji(可以有記號字)→ 圖的路徑;沒有畫的回傳 '' */
function emPath(t) {
  const v = t.charCodeAt(t.length - 1) - 0xE800; if (v >= 0 && v < 0x800) return EMO_VAR[v] || '';
  const k = EMO[t.replace(/\uFE0F/g, '')]; return k ? 'img/' + (k.includes('/') ? k : 'emo/' + k) + '.webp' : '';
}
/** 拿圖;第一次問才下載,還沒好回傳 null。done:載好時通知一次 */
function emImg(p, done) {
  const im = EMO_IMG[p]; if (im) return im; if (done) (EMO_WAIT[p] = EMO_WAIT[p] || []).push(done);
  if (im === undefined) { EMO_IMG[p] = 0; const n = new Image(); n.onload = () => { EMO_IMG[p] = n; (EMO_WAIT[p] || []).forEach(f => f()); delete EMO_WAIT[p]; }; n.onerror = () => { delete EMO_WAIT[p]; }; n.src = p; }
  return null;
}

/* ---------- 網頁 ---------- */
const EMO_KEEP = '#sv,svg[viewBox="0 0 600 400"]:not(.dfn),svg[viewBox="-14 -12 238 224"],.fface,[data-sa="0"]';      // 著色頁 #sv 的內容會存進存檔,絕對不能換;.dfn 是找不同的新風景,不存檔
const emTheirs = (el, em) => typeof saOwn === 'function' && saOwn(el, em);
const EMO_SKIP = /^(EM-I|SCRIPT|STYLE|TEXTAREA|OPTION|TITLE|INPUT)$/i;
function emEl(t, p) {
  const e = document.createElement('em-i'); e.textContent = emBare(t); if (emBare(t) !== t) e.dataset.own = 1;      // data-own:照名字指定的圖,sceneart.js 不能再換
  const on = () => { e.style.backgroundImage = `url("${p}")`; e.className = 'on'; }; if (emImg(p, on)) on(); return e;
}
/** 一段文字:裡面有畫過的 Emoji 就換掉 */
function emText(n) {
  const s = n.data, el = n.parentNode; if (!el || !EMO_HAS.test(s) || EMO_SKIP.test(el.nodeName)) return;
  if (el.closest(EMO_KEEP)) { if (emBare(s) !== s) n.data = emBare(s); return; }
  if (el.namespaceURI === 'http://www.w3.org/2000/svg') return emSvg(n, el);
  const out = []; let at = 0, m; EMO_RE.lastIndex = 0;
  while ((m = EMO_RE.exec(s))) { if (emTheirs(el, m[0])) continue; const p = emPath(m[0]); if (!p) { if (emBare(m[0]) !== m[0]) { out.push(s.slice(at, m.index) + emBare(m[0])); at = EMO_RE.lastIndex; } continue; } if (m.index > at) out.push(s.slice(at, m.index)); out.push(emEl(m[0], p)); at = EMO_RE.lastIndex; }
  if (!at) return; if (at < s.length) out.push(s.slice(at));
  if (out.length > 1 && /flex|grid/.test(getComputedStyle(el).display)) { const w = document.createElement('span'); w.append(...out); n.replaceWith(w); } else n.replaceWith(...out);      // flex 裡面每一段會各佔一格,所以先包起來
}
/** SVG 的 <text>🍎</text>:旁邊補一張圖,原本的字變透明(還點得到) */
function emSvg(n, el) {
  if (el.nodeName !== 'text' || el._emo) return; const t = n.data.trim(), m = t.match(EMO_RE), p = m && m.length === 1 && m[0] === t && !emTheirs(el, t) && emPath(t); if (!p) { if (emBare(n.data) !== n.data) n.data = emBare(n.data); return; } el._emo = 1; if (emBare(t) !== t) n.data = emBare(t);
  const on = () => {
    if (!el.parentNode) return; const cs = getComputedStyle(el), fs = parseFloat(cs.fontSize) || 16, w = fs * 1.2, a = cs.textAnchor, x = +el.getAttribute('x') || 0, y = +el.getAttribute('y') || 0, i = document.createElementNS('http://www.w3.org/2000/svg', 'image');
    ['class', 'style', 'transform', 'opacity', 'filter'].forEach(k => el.hasAttribute(k) && i.setAttribute(k, el.getAttribute(k)));
    i.setAttribute('href', p); i.setAttribute('width', w); i.setAttribute('height', w); i.setAttribute('x', a === 'middle' ? x - w / 2 : a === 'end' ? x - w : x); i.setAttribute('y', cs.dominantBaseline === 'central' || cs.dominantBaseline === 'middle' ? y - w / 2 : y - fs * .95); i.style.pointerEvents = 'none';
    el.after(i); el.style.opacity = 0;
  };
  if (emImg(p, on)) on();
}
function emDress(el) {
  if (el.nodeType === 3) return emText(el); if (el.nodeType !== 1 || EMO_SKIP.test(el.nodeName) || !EMO_HAS.test(el.textContent)) return;
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), L = []; while (w.nextNode()) if (EMO_HAS.test(w.currentNode.data)) L.push(w.currentNode); L.forEach(emText);
}
if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined' && document.documentElement) {
  new MutationObserver(ms => { for (const m of ms) if (m.type === 'characterData') emText(m.target); else m.addedNodes.forEach(n => { if (n.isConnected) emDress(n); }); }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });      // 只看新放進來的,不會每次掃整頁
  emDress(document.documentElement);
}

/* ---------- 畫布 ---------- */
const EMO_SPR = new Map(), EMO_SPR_MAX = 240;
/** 縮好的小圖,長邊 px 像素;滿了丟最舊的 */
function emSpr(p, px) {
  const im = emImg(p); if (!im) return null; px = Math.min(192, Math.max(8, Math.ceil(px / 4) * 4)); const key = p + '|' + px, hit = EMO_SPR.get(key); if (hit) return hit;
  const r = px / Math.max(im.naturalWidth, im.naturalHeight), c = document.createElement('canvas'), g = c.getContext('2d'); if (!g) return null;
  c.width = Math.max(1, Math.round(im.naturalWidth * r)); c.height = Math.max(1, Math.round(im.naturalHeight * r)); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height);
  if (EMO_SPR.size >= EMO_SPR_MAX) EMO_SPR.delete(EMO_SPR.keys().next().value); EMO_SPR.set(key, c); return c;
}
/** 這段文字的圖都好了嗎(要把畫好的字存起來重用的地方先問) */
const emReady = t => !EMO_HAS.test(t) || (String(t).match(EMO_RE) || []).every(m => { const p = emPath(m); return !p || !!emImg(p); });
/** 一段文字拆成 [字, 圖的路徑];同一句每一幀都會畫,所以記起來 */
const EMO_SEG = new Map();
function emSeg(t) {
  let L = EMO_SEG.get(t); if (L) return L; L = []; let at = 0; for (const m of t.matchAll(EMO_RE)) { if (m.index > at) L.push([t.slice(at, m.index), '']); L.push([emBare(m[0]), emPath(m[0])]); at = m.index + m[0].length; } if (at < t.length) L.push([t.slice(at), '']);
  if (EMO_SEG.size > 400) EMO_SEG.clear(); EMO_SEG.set(t, L); return L;
}
if (typeof CanvasRenderingContext2D !== 'undefined') {
  const FT = CanvasRenderingContext2D.prototype.fillText, MT = CanvasRenderingContext2D.prototype.measureText;
  CanvasRenderingContext2D.prototype.measureText = function (t) { return MT.call(this, EMO_HAS.test(t) ? emBare(String(t)) : t); };
  CanvasRenderingContext2D.prototype.fillText = function (t, x, y, ...o) {
    if (typeof t !== 'string' || !EMO_HAS.test(t)) return FT.call(this, t, x, y, ...o);
    const L = emSeg(t).map(([s, p]) => [s, p && emImg(p) ? p : '']), any = L.some(s => s[1]);
    if (!any) return FT.call(this, emBare(t), x, y, ...o);
    const fs = parseFloat((/([\d.]+)px/.exec(this.font) || [0, 16])[1]), al = this.textAlign, bl = this.textBaseline, w = L.map(s => MT.call(this, s[0]).width), W = w.reduce((a, b) => a + b, 0), M = this.getTransform(), k = Math.hypot(M.a, M.b) || 1, h = fs * 1.2;
    let q = al === 'center' ? x - W / 2 : al === 'right' || al === 'end' ? x - W : x; const cy = bl === 'middle' ? y - fs * .02 : bl === 'top' || bl === 'hanging' ? y + fs * .5 : bl === 'bottom' || bl === 'ideographic' ? y - fs * .5 : y - fs * .35;
    if (L.length > 1) this.textAlign = 'left';
    L.forEach(([s, p], i) => { if (p) { const c = emSpr(p, h * k), r = h / Math.max(c.width, c.height); this.drawImage(c, q + w[i] / 2 - c.width * r / 2, cy - c.height * r / 2, c.width * r, c.height * r); } else FT.call(this, s, L.length > 1 ? q : x, y); q += w[i]; });
    this.textAlign = al;
  };
}

/* ---------- 照名字加記號字 ---------- */
/** 名字 → 圖。先看 emolist.js 的 EMO_NAME,再看有圖的朋友 */
let EMO_FR = null;
function emNamed(n) {
  const fr = id => (typeof friendSrc === 'function' && friendSrc(id)) || '', k = EMO_NAME[n]; if (k) return k.startsWith('friends/') ? fr(k.slice(8)) : 'img/emo/' + k + '.webp';
  if (!EMO_FR) { EMO_FR = {}; if (typeof FRIENDS !== 'undefined') Object.keys(FRIENDS).forEach(id => { if (FRIENDS[id].n) EMO_FR[FRIENDS[id].n] = id; }); }
  return EMO_FR[n] ? fr(EMO_FR[n]) : '';
}
/** 名字找得到圖就加記號字,找不到就照原來的 Emoji */
const emFor = (em, n) => { const p = emNamed(n); return p ? emAs(em, p) : em; };
/** 資料裡的 [名字, Emoji]、[Emoji, 名字]、{ n, e / em / ic }:名字找得到圖,Emoji 後面就加記號字(直接改資料;只給不會進存檔的資料用) */
function emTags(o) {
  if (!o || typeof o !== 'object') return o; const pic = s => typeof s === 'string' && s.length < 12 && (s.match(EMO_RE) || [])[0] === s, name = s => typeof s === 'string' && s.length < 12 && emNamed(s);
  if (Array.isArray(o)) { for (const [a, b] of [[0, 1], [1, 0]]) if (pic(o[a]) && name(o[b])) { o[a] = emAs(o[a], name(o[b])); break; } } else for (const k of ['e', 'em', 'ic']) if (pic(o[k]) && name(o.n)) o[k] = emAs(o[k], name(o.n));
  Object.values(o).forEach(emTags); return o;
}
/** 遊戲檔都載入以後(index.html 最後)呼叫一次:這些資料的 Emoji 只拿來顯示,不當答案、不進存檔 */
function emTagAll() {
  if (typeof CHAINS !== 'undefined') emTags([CHAINS, CHAINS4]); if (typeof ECO !== 'undefined') emTags(ECO.HAB.map(h => h.ok)); if (typeof ECODB !== 'undefined') emTags(ECODB.ANI);
  if (typeof _fa !== 'undefined') emTags(_fa); if (typeof AH !== 'undefined') emTags(AH.AN); if (typeof MK !== 'undefined') emTags(MK.IT);
  if (typeof RH !== 'undefined') emTags(RH.AN); if (typeof CZ !== 'undefined') emTags(CZ.PLANT); if (typeof PESTS !== 'undefined') emTags(PESTS); if (typeof DECOR !== 'undefined') emTags(DECOR); if (typeof FARM_T !== 'undefined') emTags(FARM_T); if (typeof SHOP !== 'undefined') emTags(SHOP);
}
