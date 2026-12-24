'use strict';
/* ===== 場景小圖:把畫面上的 Emoji 換成同一種繪本風的圖(小鎮的場景和大部分畫面都用) =====
   圖由 tools/scene_art.js 畫成 img/town/icons/<代號>.webp,再由 tools/scene_paint.js 打包成 img/town/art/icons.bin,遊戲只讀打包的檔。程式照樣寫 Emoji,不用改;要多一張圖就畫好、加進 SA_IC。
   場景開始時呼叫 saWatch(sc),場景和它的視窗裡新出現的 Emoji 都會自動換;圖載不到就留著原本的 Emoji,離開場景就停止。 */
const SA_IC = {
  '🏅': 'medal', '🌸': 'spring', '🌻': 'summer', '🍁': 'autumn', '❄️': 'winter', '🌧️': 'rain', '☀️': 'sun', '⛅': 'cloudsun', '🌬️': 'wind', '🌀': 'typhoon', '🟤': 'compost', '🐝': 'bee', '🚜': 'planter',
  '🌾': 'rice', '🎯': 'target', '📖': 'book', '🌱': 'sprout', '⛺': 'stall', '🔨': 'hammer', '🚩': 'flag', '⭐': 'star', '✨': 'spark', '💧': 'water', '🚿': 'can', '🏡': 'greenhouse', '🎪': 'fest', '🎀': 'ribbon', '🎁': 'gift',
  '🐢': 'turtle', '🧺': 'basket', '⏳': 'hourglass', '👣': 'feet', '📅': 'calendar', '🏆': 'trophy', '🌼': 'blossom', '📋': 'board', '🗼': 'tower', '💡': 'bulb', '🥬': 'cabbage', '🍎': 'apple', '🍵': 'tea', '🎉': 'party', '🎊': 'party',
  '🔍': 'search', '🐛': 'aphid', '🐌': 'snail', '🪰': 'fly', '🦗': 'hopper', '🐞': 'ladybug', '🧑‍🌾': 'crow', '🔄': 'rotate', '🔧': 'wrench', '🍠': 'potato', '📒': 'notebook', '❔': 'ask', '🍃': 'leaves', '🥶': 'cold', '🥵': 'hot',
  // 牧場、漁港、加工坊、雜貨舖、小鎮地圖、廚房
  '🐔': 'chicken', '🐓': 'chicken', '🐤': 'chick', '🐥': 'chick', '🐣': 'chick', '🦆': 'duck', '🦃': 'turkey', '🐄': 'cow', '🐮': 'cow', '🐂': 'ox', '🐖': 'pig', '🐷': 'pig', '🐑': 'sheep', '🐐': 'goat',
  '🐰': 'rabbit', '🦀': 'crab', '🐟': 'fish', '🐠': 'tropic', '🦐': 'shrimp', '🍤': 'shrimp', '🦪': 'oyster', '🦢': 'swan', '🐚': 'shell', '🌿': 'grass', '🛒': 'cart', '🥚': 'egg', '🔔': 'bell', '🚰': 'tap',
  '🪢': 'rope', '🧹': 'broom', '🧵': 'thread', '🍚': 'ricebowl', '🫧': 'bubbles', '🎣': 'fishing', '🌊': 'wave', '♻': 'recycle', '⚓': 'anchor', '🚢': 'ship', '🧂': 'salt', '⚙': 'gear', '🧣': 'scarf', '🧢': 'cap',
  '🦺': 'vest', '🛋': 'sofa', '🟧': 'swatch', '⭕': 'ring', '🧶': 'yarn', '🪮': 'comb', '🪡': 'needle', '🏭': 'works', '🪨': 'stone', '🍜': 'noodle', '🏺': 'vase', '🎋': 'bamboo', '♨': 'steam', '🥛': 'milk',
  '🫘': 'beans', '🍡': 'dango', '🧸': 'bear', '⚽': 'soccer', '🧩': 'puzzle', '🧼': 'soap', '🪣': 'bucket', '🥕': 'carrot', '🧄': 'garlic', '🌽': 'corn', '🧅': 'onion', '🌶': 'chili', '📄': 'paper', '💗': 'heart',
  '❤': 'heartr', '🤍': 'heartw', '💞': 'hearts', '💰': 'money', '🍄': 'mushroom', '🪁': 'kite', '🔭': 'scope', '🚲': 'bike', '🎠': 'horse', '🎡': 'ferris', '🎈': 'balloon', '🏠': 'house', '🚉': 'station', '📦': 'box',
  '🪙': 'coin', '⛵': 'sail', '🚂': 'train', '🧳': 'luggage', '💐': 'bouquet', '☕': 'coffee', '🍰': 'cake', '🪑': 'chair', '🚧': 'barrier', '📐': 'ruler', '🌷': 'tulip', '🪵': 'wood', '🎆': 'firework', '💌': 'letter',
  '📰': 'news', '🏘': 'village', '🔒': 'lock', '📚': 'books', '🌲': 'pine', '🗺': 'map', '🏗': 'crane', '🏀': 'basket2', '🛏': 'bed', '🏋': 'dumbbell', '🏃': 'shoe', '🧘': 'mat', '🏪': 'shop', '🏦': 'bank',
  '🪞': 'mirror', '🎐': 'chime', '🛁': 'bath', '🪴': 'plant', '🥩': 'meat', '🍼': 'bottle', '🍽': 'dish', '✋': 'hand', '👐': 'hand', '💩': 'poop', '🔪': 'knife', '🥄': 'spoon', '🍳': 'pan', '🥢': 'sticks',
  '🫗': 'pour', '🕒': 'clock', '⏱': 'clock', '🏁': 'finish', '❓': 'ask',
  // 小鎮以外的畫面:主畫面、冒險、玩耍、小遊戲
  '🐦': 'bird', '🦅': 'eagle', '🐸': 'frog', '🦋': 'butterfly', '🪲': 'beetle', '🦈': 'shark', '🐋': 'whale', '🐳': 'whale', '🐙': 'octopus', '🦑': 'squid', '🪸': 'coral', '🦉': 'owl', '🐍': 'snake', '🐆': 'leopard', '🐈': 'cat', '🐱': 'cat',
  '🐕': 'dog', '🐶': 'dog', '🐻': 'bear2', '🐼': 'panda', '🐧': 'penguin', '🐒': 'monkey', '🐵': 'monkey', '🐿': 'squirrel', '🦦': 'otter', '🦔': 'hedgehog', '🦝': 'raccoon', '🦌': 'deer', '🦎': 'lizard', '🐾': 'paw', '🐇': 'rabbit', '🐘': 'elephant',
  '🦒': 'giraffe', '🐨': 'koala', '🐬': 'dolphin', '🦭': 'seal', '🦜': 'parrot', '🐪': 'camel', '🦓': 'zebra', '🐻\u200d❄': 'pbear', '🐯': 'tiger', '🦁': 'lion', '🦊': 'fox', '🐺': 'wolf', '🐗': 'boar', '🐊': 'croc', '🕊': 'dove', '🪺': 'nest',
  '🌳': 'tree', '🌴': 'palm', '🌺': 'hibiscus', '🪷': 'lotus', '🌵': 'cactus', '🌹': 'rose', '🏵': 'daylily', '🪻': 'lavender', '🌰': 'chestnut', '🍊': 'orange', '🍅': 'tomato', '🍆': 'eggplant', '🥜': 'peanut', '🥭': 'mango', '🍌': 'banana', '🍓': 'strawberry',
  '🍑': 'peach', '🍇': 'grape', '🍈': 'melon', '🥒': 'cucumber', '🍉': 'watermelon', '🍒': 'cherry', '🍍': 'pineapple', '🍐': 'pear', '🍲': 'stew', '🥣': 'soup', '🍱': 'bento', '🥟': 'dumpling', '🍮': 'pudding', '🍬': 'candy', '🥞': 'pancake', '🍙': 'onigiri',
  '🍞': 'bread', '🥫': 'tin', '🥤': 'cup', '🚗': 'car', '🚙': 'carb', '🚕': 'taxi', '🚌': 'bus', '🛶': 'canoe', '🌙': 'moon', '🌕': 'fullmoon', '👀': 'eyes', '👆': 'point', '🔥': 'fire', '🧊': 'ice', '🎮': 'gamepad', '📸': 'camera', '📷': 'camera', '🎨': 'palette',
  '💣': 'bomb', '🧾': 'receipt', '👛': 'purse', '🛍': 'bag', '⚠': 'warn', '💾': 'disk', '📁': 'folder', '🤗': 'hug', '🧠': 'brain', '📜': 'scroll', '🗿': 'stele', '🏔': 'snowmt', '🗻': 'snowmt', '⛰': 'mount', '🏖': 'beach', '🌉': 'bridge', '🏰': 'castle', '⛩': 'torii',
  '🏯': 'jcastle', '🧧': 'redpack', '🏮': 'lantern', '🔦': 'torch', '🪥': 'toothbrush', '💎': 'gem', '🎵': 'note', '🎶': 'note', '🎤': 'mic', '🧽': 'sponge', '🚽': 'toilet', '💤': 'zzz', '🚦': 'traffic', '🛟': 'buoy', '🖼': 'frame', '🧭': 'compass', '👕': 'shirt',
  '⚡': 'bolt', '😊': 'smile', '🙂': 'smile', '🌟': 'star', '🔎': 'search', '✅': 'check', '🦠': 'germ', '🎎': 'dolls', '🥸': 'mask2', '👍': 'thumb', '👵': 'elder', '👴': 'eldman', '👨': 'man', '👩': 'woman', '👦': 'boy', '👧': 'girl', '➡': 'arrowr', '⬅': 'arrowl', '🏜': 'desert', '⚖': 'scale', '🐭': 'mouse', '🐁': 'mouse', '🐹': 'mouse',
};
const SA_V = String.fromCharCode(0xFE0F), SA_J = String.fromCharCode(0x200D);      // Emoji 後面看不見的字:變體記號、連接記號
Object.keys(SA_IC).forEach(k => { if (k.endsWith(SA_V)) { SA_IC[k.slice(0, -1)] = SA_IC[k]; delete SA_IC[k]; } });
const SA_OK = {}, SA_RE = new RegExp('(' + Object.keys(SA_IC).sort((a, b) => b.length - a.length).join('|') + ')' + SA_V + '?', 'g');
// 小圖示打包在 img/town/art/icons.bin,整包好了才一起換,所以不會出現破圖。got() = 可以換了
let SA_ICP = null;
/** 下載一包圖。網址帶版本(內容的代號),圖包換新時不會拿到快取裡的舊檔;長度不對就當作沒載到 */
function saBin(p, len) {
  const u = `img/town/art/${p}.bin?v=${SA_VER[p]}`;
  return fetch(u).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(b => {
    if (b.byteLength !== len) throw len;
    try { if (window.caches) caches.has('eel-art').then(h => h && caches.open('eel-art').then(ca => ca.keys().then(K => K.forEach(q => { if (q.url.includes(`/art/${p}.bin`) && !q.url.endsWith(u)) ca.delete(q); })))).catch(() => { }); } catch (e) { }      // 舊版的圖包清掉,不佔空間
    return b;
  });
}
function saLoad(got) {
  const M = typeof SA_MAP !== 'undefined' && SA_MAP.icons; if (!M) return;
  if (!SA_ICP) SA_ICP = saBin('icons', Object.values(M).reduce((a, n) => a + n, 0)).then(b => { let at = 0; return Promise.all(Object.keys(M).map(c => { const im = new Image(); im.src = URL.createObjectURL(new Blob([b.slice(at, at += M[c])], { type: 'image/webp' })); return im.decode().then(() => { SA_OK[c] = im; }, () => { }); })); }).catch(() => { SA_ICP = null; });
  SA_ICP.then(got);
}
/** 指定一張圖:載好了回傳圖,還沒載好回傳 Emoji */
const saIc = (c, em) => SA_OK[c] ? `<img class="saic" src="${SA_OK[c].src}" alt="" draggable="false">` : em;
/* 和 emoart.js 的分工,同一個 Emoji 只有一支檔會換:
   - 小鎮的場景裡,SA_IC 有畫的小圖示歸這支檔;沒有畫的、有記號字(照名字指定了圖)的歸 emoart.js。
   - 小鎮以外(misc)的 Emoji 全部歸 emoart.js,這支檔只管向量圖和按鈕圖示(img/ui、img/games)。 */
const saOwn = (el, em) => !!(SA_MO && SA_TX && SA_MO.sc.isConnected && SA_IC[em.replaceAll(SA_V, '')] && stage.contains(el));
/** 把 root 裡面的 Emoji 文字換成圖。文字、注音、按鈕都不動 */
function saSwap(root) {
  if (root.nodeType === 3) { if (root.parentNode && SA_TX) saText(root); return; }
  if (root.nodeType !== 1) return;
  saUi(root); if (!SA_TX) return; if (root.closest('svg')) { saSvg(root.localName === 'text' ? [root] : root.querySelectorAll('text')); return; }
  saSvg(root.querySelectorAll('svg text'));
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), L = []; while (w.nextNode()) L.push(w.currentNode); L.forEach(saText);
}
/** 按鈕和遊戲廳的扁平小圖(img/ui/*.svg、img/games/*.svg)換成上過色的,代號是 ui-名稱、games-名稱 */
function saUi(root) {
  (root.localName === 'img' ? [root] : root.querySelectorAll('img[src$=".svg"]')).forEach(im => { const m = /^img\/(ui|games)\/([\w-]+)\.svg$/.exec(im.getAttribute('src')), o = m && SA_OK[m[1] + '-' + m[2]]; if (o) im.src = o.src; });
}
/** 向量圖裡的 Emoji(<text>)換成 <image>,位置和大小照字的 */
function saSvg(L) {
  L.forEach(t => {
    const c = SA_IC[t.textContent.trim().replace(SA_V, '')], s = +t.getAttribute('font-size'); if (!SA_OK[c] || !s) return;
    const im = document.createElementNS('http://www.w3.org/2000/svg', 'image'), w = s * 1.12, x = +t.getAttribute('x') || 0; [...t.attributes].forEach(a => { if (!/^(x|y|font-size|text-anchor)$/.test(a.name)) im.setAttribute(a.name, a.value); });
    im.setAttribute('x', t.getAttribute('text-anchor') === 'middle' ? x - w / 2 : x); im.setAttribute('y', (+t.getAttribute('y') || 0) - s * .93); im.setAttribute('width', w); im.setAttribute('height', w); im.setAttribute('href', SA_OK[c].src); t.replaceWith(im);
  });
}
function saText(t) {
  const s = t.nodeValue; SA_RE.lastIndex = 0; if (!SA_RE.test(s) || t.parentNode.closest('svg,script,style,[data-sa="0"]')) return;
  const box = t.parentNode.localName === 'em-i'; if (box && (t.parentNode.dataset.own || !SA_IC[s.replaceAll(SA_V, '')])) return;      // emoart.js 先換好的:歸這支檔的整個換掉,其他的不動
  const f = document.createDocumentFragment(); let i = 0, hit = 0;
  s.replace(SA_RE, (m, em, at) => { const c = SA_IC[em]; if (!SA_OK[c] || s[at - 1] === SA_J || s[at + m.length] === SA_J || /[\uE800-\uEFFF]/.test(s[at + m.length] || '')) return m; if (at > i) f.append(s.slice(i, at)); const im = SA_OK[c].cloneNode(); im.className = 'saic'; im.alt = ''; im.draggable = false; f.append(im); i = at + m.length; hit++; return m; });
  if (!hit) return; if (i < s.length) f.append(s.slice(i)); (box ? t.parentNode : t).replaceWith(f);
}

/* ---------- 程式畫的向量圖(<svg>)換成繪本風 ----------
   各場景的檔案照樣寫向量圖,不用改。tools/scene_paint.js 會把每張向量圖加上水彩和紙紋,一個場景打包成一個檔 img/town/art/<場景>.bin(很多張 WebP 接在一起),清單在 sceneart_map.js 的 SA_MAP。
   代號是照向量圖的內容算的:圖改了,代號就對不到,畫面會先用原本的向量圖,重跑 tools/scene_paint.js 就好。
   會動、會變色的零件(有 class、id、data-、style 或 currentColor 的)留在原位,只換裡面不會動的部分,所以動畫和手勢都照舊。 */
const SA_SKIP = new Set('text image use defs clipPath mask pattern linearGradient radialGradient filter foreignObject style animate animateTransform title'.split(' '));
const SA_PIC = {}, SA_PACK = {}, SA_INH = ['fill', 'stroke', 'stroke-width', 'stroke-linejoin', 'stroke-linecap'];      // SA_PIC[代號] = [圖的網址, [x, y, 寬, 高]],整包載好才會有
const saLive = e => SA_SKIP.has(e.localName) || [...e.attributes].some(a => a.value === 'currentColor' || /^(class|id|style|clip-path|mask|filter|data-.*)$/.test(a.name));
function saHash(s) { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); }
/** 找出一張 svg 裡「連續而且不會動」的零件,一段一段交給 fn(元素們, 內容, 繼承的屬性, defs) */
function saRuns(svg, fn) {
  let defs = null; const getDefs = () => defs == null ? defs = [...svg.querySelectorAll('defs')].map(d => d.outerHTML).join('') : defs;
  const still = e => !saLive(e) && [...e.children].every(still);
  const inh = e => { const o = {}; for (; e && e.getAttribute; e = e.localName === 'svg' ? null : e.parentNode) SA_INH.forEach(k => { if (!(k in o) && e.hasAttribute(k)) o[k] = e.getAttribute(k); }); return SA_INH.filter(k => k in o).map(k => `${k}="${o[k]}"`).join(' '); };
  (function walk(p) {
    let L = []; const end = () => { if (!L.length) return; const s = L.map(e => e.outerHTML).join(''), i = inh(p); fn(L, s, i, s.includes('url(#') ? getDefs() : ''); L = []; };
    [...p.children].forEach(e => { if (still(e)) L.push(e); else { end(); if (!SA_SKIP.has(e.localName)) walk(e); } }); end();
  })(svg);
}
/** 載入一個場景的圖,整包好了才一起換。載不到就留著原本的向量圖 */
function saPack(p, done) {
  const M = typeof SA_MAP !== 'undefined' && SA_MAP[p]; if (!M) return;
  if (!SA_PACK[p]) SA_PACK[p] = saBin(p, Object.values(M).reduce((a, x) => a + x[4], 0)).then(b => { let at = 0; Object.keys(M).forEach(k => { const [x, y, w, h, n] = M[k]; SA_PIC[k] = [URL.createObjectURL(new Blob([b.slice(at, at += n)], { type: 'image/webp' })), [x, y, w, h]]; }); return true; }).catch(() => { delete SA_PACK[p]; });
  SA_PACK[p].then(ok => ok && done());
}
// 維持原樣、不上色也不換圖的:明信片(600×400 的風景)和著色頁 #sv(內容會存進存檔)、冒險認識的朋友(faceArt 的圖)、真實地圖,還有標 data-sa="0" 的
const SA_KEEP = '#sv,#mapv,svg[viewBox="0 0 600 400"],svg[viewBox="-14 -12 238 224"],.fface,[data-sa="0"]';
function saPaint(root) {
  if (root.nodeType !== 1 || (typeof SA_MAP === 'undefined' && !window.SA_REC)) return;
  if (root.namespaceURI === 'http://www.w3.org/2000/svg') root = root.ownerSVGElement ? (root.localName === 'image' ? null : root.ownerSVGElement) : root;
  if (!root) return; (root.localName === 'svg' ? [root] : root.querySelectorAll('svg')).forEach(svg => {
    if (svg.ownerSVGElement || svg.closest(SA_KEEP)) return;
    saRuns(svg, (L, s, inh, defs) => {
      const k = saHash(s + inh + defs); if (window.SA_REC) return SA_REC(k, L, s, inh, defs, svg);
      const U = SA_PIC[k]; if (!U) return;
      const im = document.createElementNS('http://www.w3.org/2000/svg', 'image'), [x, y, w, h] = U[1]; im.setAttribute('x', x); im.setAttribute('y', y); im.setAttribute('width', w); im.setAttribute('height', h);
      L[0].before(im); im.onload = () => L.forEach(e => e.remove()); im.setAttribute('href', U[0]);      // 圖真的畫得出來才拿掉向量圖,畫面不會閃
    });
  });
}
let SA_MO = null, SA_TX = true;      // SA_TX = Emoji 也換(小鎮的場景才換;小鎮以外歸 emoart.js)
/** 場景開始時呼叫。pack = 要載哪一包圖(SA_MAP 的名字) */
function saWatch(sc, pack) {
  SA_TX = pack !== 'misc';   if (SA_MO) SA_MO.disconnect();
  const mo = SA_MO = new MutationObserver(R => { if (!sc.isConnected) { mo.disconnect(); return; } const D = new Set(); R.forEach(r => r.addedNodes.forEach(n => { saSwap(n); if (n.nodeType === 1 && n.localName !== 'image') D.add(n.ownerSVGElement || n); })); D.forEach(n => { if (n.isConnected) saPaint(n); }); });
  mo.sc = sc; mo.on = () => SA_MO === mo && sc.isConnected; stage.classList.add('sa'); stage.classList.toggle('sat', SA_TX);      // sat = 小鎮的場景:朋友去背(style.css)
 
  saSwap(stage); saPaint(stage); mo.observe(stage, { childList: true, subtree: true }); saLoad(() => { if (mo.on()) saSwap(stage); });
  ['base', pack].forEach(p => saPack(p, () => { if (mo.on()) saPaint(stage); }));      // base = 好幾個場景都用到的,例如食材
}

/* ---------- 小鎮以外的畫面 ----------
   每次換畫面(screen)自動套用 misc 這一包,各檔案不用改。場景自己呼叫過 saWatch 的就照它自己的。
   不套的:真實地圖、守護家園、虎頭蜂(元素多、一直在動,而且有自己的畫風),還有 screen 以外自己接管整個舞台的畫面 */
const SA_NO = new Set(['guard', 'guardH', 'bridge']);
function saAuto(sc) {
  Promise.resolve().then(() => {
    if (!sc.isConnected || SA_MO && SA_MO.sc === sc) return;
    if (sc.querySelector('#mapv') || sc.querySelector('#play') && SA_NO.has(ADV.g)) { if (SA_MO) SA_MO.disconnect(); SA_MO = null; return; }
    saWatch(sc, 'misc');
  });
}
{ const _sc = screen; screen = function (...a) { const sc = _sc(...a); saAuto(sc); return sc; }; }
if (stage.firstElementChild) saAuto(stage.firstElementChild);      // 遊戲一打開的起始頁,比這個檔早畫好
