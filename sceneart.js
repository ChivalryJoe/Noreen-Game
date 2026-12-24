'use strict';
/* ===== 場景小圖:把畫面上的 Emoji 換成同一種繪本風的圖(農場第一個用) =====
   圖在 img/town/icons/<代號>.webp,由 tools/scene_art.js 畫出來。程式照樣寫 Emoji,不用改;要多一張圖就畫好、加進 SA_IC。
   場景開始時呼叫 saWatch(sc),場景和它的視窗裡新出現的 Emoji 都會自動換;圖載不到就留著原本的 Emoji,離開場景就停止。 */
const SA_IC = {
  '🏅': 'medal', '🌸': 'spring', '🌻': 'summer', '🍁': 'autumn', '❄️': 'winter', '🌧️': 'rain', '☀️': 'sun', '⛅': 'cloudsun', '🌬️': 'wind', '🌀': 'typhoon', '🟤': 'compost', '🐝': 'bee', '🚜': 'planter',
  '🌾': 'rice', '🎯': 'target', '📖': 'book', '🌱': 'sprout', '⛺': 'stall', '🔨': 'hammer', '🚩': 'flag', '⭐': 'star', '✨': 'spark', '💧': 'water', '🚿': 'can', '🏡': 'greenhouse', '🎪': 'fest', '🎀': 'ribbon', '🎁': 'gift',
  '🐢': 'turtle', '🧺': 'basket', '⏳': 'hourglass', '👣': 'feet', '📅': 'calendar', '🏆': 'trophy', '🌼': 'blossom', '📋': 'board', '🗼': 'tower', '💡': 'bulb', '🥬': 'cabbage', '🍎': 'apple', '🍵': 'tea', '🎉': 'party', '🎊': 'party',
  '🔍': 'search', '🐛': 'aphid', '🐌': 'snail', '🪰': 'fly', '🦗': 'hopper', '🐞': 'ladybug', '🧑‍🌾': 'crow', '🔄': 'rotate', '🔧': 'wrench', '🍠': 'potato', '📒': 'notebook', '❔': 'ask', '🍃': 'leaves', '🥶': 'cold', '🥵': 'hot'
};
const SA_MORE = ['harvester'];      // 不是照 Emoji 換,由程式用 saIc() 指定的
const SA_OK = {}, SA_RE = new RegExp(Object.keys(SA_IC).sort((a, b) => b.length - a.length).join('|'), 'g');
// 載入成功的才會拿來換,所以不會出現破圖。got() = 又載好幾張了
function saLoad(got) {
  let t = 0; [...new Set(Object.values(SA_IC).concat(SA_MORE))].filter(c => !SA_OK[c]).forEach(c => { const im = new Image(); im.onload = () => { SA_OK[c] = im; if (!t) t = setTimeout(() => { t = 0; got(); }, 30); }; im.src = `img/town/icons/${c}.webp`; });
}
/** 指定一張圖:載好了回傳圖,還沒載好回傳 Emoji */
const saIc = (c, em) => SA_OK[c] ? `<img class="saic" src="img/town/icons/${c}.webp" alt="" draggable="false">` : em;
/** 把 root 裡面的 Emoji 文字換成圖。文字、注音、按鈕都不動 */
function saSwap(root) {
  if (root.nodeType === 3) { if (root.parentNode) saText(root); return; }
  if (root.nodeType !== 1 || root.closest('svg')) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), L = []; while (w.nextNode()) L.push(w.currentNode); L.forEach(saText);
}
function saText(t) {
  const s = t.nodeValue; SA_RE.lastIndex = 0; if (!SA_RE.test(s) || t.parentNode.closest('svg,script,style')) return;
  const f = document.createDocumentFragment(); let i = 0, hit = 0;
  s.replace(SA_RE, (m, at) => { const c = SA_IC[m]; if (!SA_OK[c]) return m; if (at > i) f.append(s.slice(i, at)); const im = SA_OK[c].cloneNode(); im.className = 'saic'; im.alt = ''; im.draggable = false; f.append(im); i = at + m.length; hit++; return m; });
  if (!hit) return; if (i < s.length) f.append(s.slice(i)); t.replaceWith(f);
}
let SA_MO = null;
function saWatch(sc) {
  if (SA_MO) SA_MO.disconnect();
  const mo = SA_MO = new MutationObserver(R => { if (!sc.isConnected) { mo.disconnect(); return; } R.forEach(r => r.addedNodes.forEach(saSwap)); });
  saSwap(stage); mo.observe(stage, { childList: true, subtree: true }); saLoad(() => { if (SA_MO === mo && sc.isConnected) saSwap(stage); });
}
