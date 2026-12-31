'use strict';
/* ===== 漁港(漁港場景升級):一座活的港口;核心手勢是「拉」和「開船撒網」 =====
   取代 port.js 的 port2();養殖場的資料、天氣、知識句(FARM_T、FT、IVL、weatherNow、waterOf、portData、portKnowHtml)沿用 port.js。
   存檔 S.port 的欄位不變;只有漁船 boat 多兩個欄位:trip(1 = 這一趟玩過「一起出海」)、sq(回港時多幾隻魷魚,0 或 1)。
   收成、收漁船、收鹽都是「點一下」當場入庫,手勢和動畫在存檔以後才播,中途關掉不會少拿。 */

/* ---------- 規則(不碰畫面) ---------- */
// 小鎮要的東西在漁港的哪裡拿:養殖場代號、boat(漁船)、salt(鹽田)
const HB_AT = { 虱目魚: 'fish', 蚵仔: 'oyster', 蝦: 'shrimp', 海帶: 'kelp', 魷魚: 'boat', 鹽: 'salt' };
/** 照顧的步驟:kind = 用哪個手勢(HB_TASK),lab = 牌子上的字 */
const HB_DO = {
  cold: { kind: 'gate', ic: '🚰', lab: '加深水', title: '🥶 寒流來了', say: '寒流來了!虱目魚怕冷,要把魚塭的水加深。把水閘往上拉,放水進來' },
  hot: { kind: 'spin', ic: '🌀', lab: '開水車', title: '🥵 悶熱的下午', say: '夏天下午悶熱,水裡的氧氣不夠。用手指畫圈圈轉水車,把空氣打進水裡' },
  ty: { kind: 'pull', ic: '🪢', lab: '固定繩子', title: '🌀 颱風要來了', say: '颱風要來了,先把海上的繩子固定好,減少大浪的衝擊。把繩子一把一把往下拉緊' },
  water: { kind: 'gate', ic: '💧', lab: '看水色', title: '💧 水色不對' },
  bar: { kind: 'rub', ic: '🧹', lab: '清藤壺', title: '🧹 清藤壺', say: '蚵殼外面長[ㄓㄤˇ]了藤壺。拿刷子來回刷,把藤壺清掉,蚵仔才長得好' },
  rope: { kind: 'plant', ic: '🧵', lab: '分苗上繩', title: '🧵 分苗上繩', say: '把小小的海帶苗,一株一株拖到繩子上夾好' },
  feed: { kind: 'feed', ic: '🍚', lab: '餵飼料', title: '🍚 餵飼料', say: '手指在水面上滑一滑,把飼料撒[ㄙㄚˇ]出去,牠們就會游過來吃' }
};
/** 這一次要做哪個步驟(HB_DO 的代號);null = 看一看就好。條件和舊版漁港的 advance() 一樣。good = 蝦池水色好不好 */
function hbCare(t, w, W, good) {
  if (t === 'fish') return W.cold ? 'cold' : W.hot ? 'hot' : 'feed';
  if (t === 'kelp') return W.typhoon ? 'ty' : w === 0 ? 'rope' : null;
  if (t === 'shrimp') return w === 1 ? 'feed' : good ? null : 'water';
  return w < 2 ? 'bar' : null;
}
/** 一起出海撈到的東西:to = 該放哪裡(sea 放回海裡、bin 垃圾桶、keep 留下) */
const HB_CATCH = {
  squid: { to: 'keep', clue: '身體長長的,頭上有好多條腕足,是魷魚!可以留下' },
  small: { to: 'sea', clue: '牠比尺上的紅線還短,是還沒長大的小魚', know: '小魚還沒長大。放回海裡,牠才有機會長大、生下一代。' },
  crab: { to: 'sea', clue: '肚子下面有一大團橘色的卵,是抱卵的母蟹', know: '抱卵的母蟹放回海裡,蟹寶寶就有機會出生。台灣每年有一段時間禁止捕撈抱卵的母蟹。' },
  turtle: { to: 'sea', clue: '有硬硬的殼,腳像船槳,是海龜', know: '海龜要浮到水面換氣,被漁網困住會很危險;不要自己解,要馬上請大人打 118,讓專業人員解開漁網,讓牠回到大海。' },
  trash: { to: 'bin', clue: '是塑膠瓶和破漁網,不是海裡的動物', know: '台灣有很多漁船會把海上的垃圾帶回漁港,交給環保單位處理。' }
};
const HB_SEQ = ['squid', 'small', 'squid', 'trash', 'squid', 'crab', 'squid', 'turtle', 'small'], HB_HAULS = 3;
// 玩完一趟:記在這一趟的漁船上。最多多 1 隻魷魚,只算一次
function hbTripEnd(b, kept) { if (b.trip) return; b.trip = 1; b.sq = kept > 0 ? 1 : 0; save(); }
// 颱風天漁船留在港裡避風:不能出航,也不能「一起出海」。颱風來之前就出航的船照樣可以收網,漁獲一樣多
const hbStorm = () => weatherNow().typhoon;
const HB_STORM = '颱風天風浪很大,漁船留在港裡避風。等天氣好了再出海吧!';
// 舊存檔、缺欄位都補齊;完整的存檔不會多出東西
function hbData() {
  const D = portData(); if (!Array.isArray(D.slots)) D.slots = [];
  while (D.slots.length < 8) D.slots.push(null);
  D.seed = D.seed || {}; D.know = D.know || {}; return D;
}

/* ---------- 圖:全部用程式畫 ---------- */
const HB_O = 'stroke="#4a3826" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
const hbG = (x, y, s, h, c = '', d = 0) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="${c}"${d ? ` style="animation-delay:-${d}s"` : ''}>${h}</g></g>`;
const HB_ART = {
  // 虱目魚:銀白的流線身體、像剪刀一樣深深分岔的尾巴
  fish: `<path d="M-24 0 L-46 -17 L-35 0 L-46 17Z" fill="#9fb2bc" ${HB_O}/><path d="M-4 -10 L4 -21 L11 -9Z M-2 10 L4 18 L9 9Z" fill="#9fb2bc" ${HB_O}/><path d="M-27 0 Q-4 -17 26 -4 Q32 0 26 4 Q-4 17 -27 0Z" fill="#dfe8ec" ${HB_O}/><path d="M-18 -3 Q2 -12 22 -4" fill="none" stroke="#8fa6b3" stroke-width="3" stroke-linecap="round"/><circle cx="20" cy="-1" r="2.6" fill="#33241a"/>`,
  shrimp: `<path d="M22 -8 Q44 -22 54 -6 M22 -6 Q42 -10 50 6" fill="none" stroke="#c96a4a" stroke-width="2" stroke-linecap="round"/><path d="M-10 10 l-4 10 M0 9 l-2 10 M10 7 l2 9" stroke="#c96a4a" stroke-width="3" stroke-linecap="round"/><path d="M26 -6 Q14 -20 -6 -16 Q-26 -10 -30 8 L-40 16 L-30 20 L-22 14 Q-14 4 -2 8 Q16 12 26 -6Z" fill="#f3b093" ${HB_O}/><path d="M6 -17 Q4 -4 8 7 M-8 -15 Q-10 -4 -4 7 M-20 -7 Q-18 2 -13 7" fill="none" stroke="#c96a4a" stroke-width="2"/><circle cx="19" cy="-8" r="2.6" fill="#33241a"/>`,
  shell: `<path d="M-3 -17 Q17 -17 17 2 Q14 19 -4 17 Q-19 11 -17 -3 Q-14 -15 -3 -17Z" fill="#a39d90" ${HB_O}/><path d="M-9 -7 Q2 -13 10 -5 M-11 2 Q1 -4 13 3 M-8 10 Q0 6 9 10" fill="none" stroke="#e4ded0" stroke-width="2.5" stroke-linecap="round"/>`,
  barnacle: `<path d="M-13 9 L-6 -8 H6 L13 9 Q0 14 -13 9Z" fill="#f4efe2" ${HB_O}/><ellipse cy="-7" rx="6" ry="3" fill="#6b5a48"/><path d="M-5 0 L-7 8 M4 0 L6 8" stroke="#b8ad98" stroke-width="2"/>`,
  blade: `<path d="M0 0 Q-13 24 -4 50 Q4 76 -5 100 Q10 88 10 58 Q6 26 9 0Z" fill="#7d7a2c" ${HB_O}/><path d="M4 6 Q-3 30 4 54 Q7 74 2 90" fill="none" stroke="#b5ad4e" stroke-width="2.5"/>`,
  // 魷魚:箭頭形的鰭、長筒身體、大眼睛、八隻腕和兩條長觸腕
  squid: `<path d="M-14 38 q-12 20 -7 32 M-10 41 q-8 20 -4 34 M-6 42 q-4 20 -2 36 M-2 42 v38 M2 42 v38 M6 42 q4 20 2 36 M10 41 q8 20 4 34 M14 38 q12 20 7 32" fill="none" stroke="#e08aa0" stroke-width="3.5" stroke-linecap="round"/><path d="M-11 42 Q-30 66 -20 92 M11 42 Q30 66 20 92" fill="none" stroke="#e08aa0" stroke-width="4" stroke-linecap="round"/><path d="M0 -56 L-32 -22 L-15 -14 L15 -14 L32 -22Z" fill="#f0a6b6" ${HB_O}/><path d="M0 -56 Q21 -28 16 34 Q0 48 -16 34 Q-21 -28 0 -56Z" fill="#fbd3da" ${HB_O}/><circle cx="-10" cy="30" r="6.5" fill="#fff" ${HB_O}/><circle cx="10" cy="30" r="6.5" fill="#fff" ${HB_O}/><circle cx="-10" cy="31" r="2.8" fill="#33241a"/><circle cx="10" cy="31" r="2.8" fill="#33241a"/><path d="M-6 -30 v14 M5 -22 v16 M-4 2 v10" stroke="#e08aa0" stroke-width="3" stroke-linecap="round"/>`,
  small: `<g transform="translate(-14 -14) scale(.9)"><path d="M-24 0 L-44 -14 L-36 0 L-44 14Z" fill="#7fb2cf" ${HB_O}/><path d="M-27 0 Q-4 -19 26 -4 Q32 0 26 4 Q-4 19 -27 0Z" fill="#bfe0ef" ${HB_O}/><circle cx="18" cy="-2" r="4" fill="#33241a"/><circle cx="19" cy="-3" r="1.3" fill="#fff"/></g><path d="M-56 26 H60 V48 H-56Z" fill="#ffe9a8" ${HB_O}/><path d="M-44 26 v9 M-30 26 v6 M-16 26 v9 M-2 26 v6 M12 26 v9 M26 26 v6" stroke="#4a3826" stroke-width="2"/><path d="M44 -34 V48" stroke="#e0483c" stroke-width="5" stroke-linecap="round" stroke-dasharray="9 8"/>`,
  // 抱卵的母蟹:翻過來看得到肚臍下面一大團橘色的卵
  crab: `<path d="M-36 2 L-60 -10 M-36 10 L-63 8 M-33 19 L-61 26 M-28 27 L-50 44 M36 2 L60 -10 M36 10 L63 8 M33 19 L61 26 M28 27 L50 44" fill="none" stroke="#4a3826" stroke-width="7" stroke-linecap="round"/><path d="M-36 2 L-60 -10 M-36 10 L-63 8 M-33 19 L-61 26 M-28 27 L-50 44 M36 2 L60 -10 M36 10 L63 8 M33 19 L61 26 M28 27 L50 44" fill="none" stroke="#8fa890" stroke-width="4" stroke-linecap="round"/><path d="M-34 -10 Q-54 -22 -48 -44 Q-40 -58 -30 -46 L-38 -36 L-24 -40 Q-20 -22 -30 -8Z M34 -10 Q54 -22 48 -44 Q40 -58 30 -46 L38 -36 L24 -40 Q20 -22 30 -8Z" fill="#a9c2a4" ${HB_O}/><path d="M-50 4 Q-34 -20 0 -20 Q34 -20 50 4 Q36 32 0 34 Q-36 32 -50 4Z" fill="#f2ead2" ${HB_O}/><circle cx="-10" cy="-20" r="4" fill="#33241a"/><circle cx="10" cy="-20" r="4" fill="#33241a"/><path d="M-22 14 Q-26 46 0 50 Q26 46 22 14 Q0 2 -22 14Z" fill="#f59a3c" ${HB_O}/><g fill="#ffc67a">${[[-12, 20], [0, 16], [12, 20], [-14, 31], [-4, 28], [7, 29], [15, 32], [-7, 40], [4, 41]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4"/>`).join('')}</g>`,
  turtle: `<path d="M-26 -18 Q-58 -40 -62 -10 Q-46 -6 -26 -6Z M-22 22 Q-44 44 -36 50 Q-20 48 -10 28Z M24 -20 Q44 -52 58 -36 Q50 -14 30 -8Z M20 22 Q34 46 44 42 Q44 26 30 14Z" fill="#8fb87a" ${HB_O}/><path d="M34 -8 Q52 -18 62 -4 Q62 10 48 12 Q38 12 34 8Z" fill="#a9cf90" ${HB_O}/><circle cx="52" cy="-3" r="3" fill="#33241a"/><path d="M-40 2 Q-30 -30 4 -30 Q38 -26 40 0 Q34 30 0 30 Q-32 28 -40 2Z" fill="#a8743c" ${HB_O}/><path d="M-14 -12 L4 -18 L18 -8 L16 10 L0 18 L-16 8Z M-14 -12 L-26 -20 M4 -18 L6 -29 M18 -8 L34 -14 M16 10 L28 20 M0 18 V29 M-16 8 L-32 16" fill="#c9965a" stroke="#6b4520" stroke-width="2.5" stroke-linejoin="round"/>`,
  trash: `<path d="M-52 -26 Q-10 -44 40 -24 Q58 6 40 38 Q-10 50 -50 34 Q-60 4 -52 -26Z" fill="none" stroke="#5f8f6a" stroke-width="3"/><path d="M-54 -10 Q-4 -24 48 -8 M-56 10 Q-4 0 50 10 M-52 26 Q-4 18 46 26 M-34 -34 Q-40 4 -32 42 M-10 -36 Q-14 4 -8 44 M16 -32 Q14 6 18 44" fill="none" stroke="#5f8f6a" stroke-width="2.5"/><g transform="rotate(-24)"><path d="M-16 -22 H16 V28 Q0 34 -16 28Z M-8 -36 H8 V-28 L16 -20 H-16 L-8 -28Z" fill="#cfeaf4" fill-opacity=".92" ${HB_O}/><rect x="-9" y="-44" width="18" height="10" rx="3" fill="#e5605a" ${HB_O}/><rect x="-16" y="-8" width="32" height="18" fill="#5b9bd5" ${HB_O}/></g>`
};
// 海面下的影子:只看得出大概的形狀
const HB_SHADE = {
  squid: 'M0 -44 L-24 -18 L-13 -12 L-13 24 L-22 58 L-6 30 L0 60 L6 30 L22 58 L13 24 L13 -12 L24 -18Z', small: 'M-20 0 L-36 -13 L-29 0 L-36 13Z M-22 0 Q0 -18 28 0 Q0 18 -22 0Z',
  crab: 'M-34 0 Q0 -30 34 0 Q0 32 -34 0Z M-28 -8 L-50 -28 L-30 -32Z M28 -8 L50 -28 L30 -32Z M-30 10 L-52 22 L-28 18Z M30 10 L52 22 L28 18Z',
  turtle: 'M-40 0 Q-20 -30 14 -26 Q34 -16 38 -8 Q60 -14 60 2 Q50 12 38 8 Q20 30 -10 26 Q-34 20 -40 0Z M-14 -22 L-44 -44 L-28 -12Z M-12 20 L-34 44 L-22 14Z M20 -22 L36 -48 L34 -12Z', trash: 'M-14 -30 H10 V-20 L18 -10 V34 H-22 V-10 L-14 -20Z'
};
// 台灣的燈火漁船:白色船身、藍色船緣、駕駛艙,船上掛一整排集魚燈
const hbBoat = lit => `<svg viewBox="0 0 250 132" width="250" height="132">${lit ? '<ellipse class="hb-glow" cx="116" cy="38" rx="112" ry="36" fill="#fff3b0" opacity=".3"/>' : ''}<path d="M34 78 V14 M196 78 V14 M34 20 Q115 34 196 20" fill="none" stroke="#4a3826" stroke-width="4" stroke-linecap="round"/>${[52, 74, 96, 118, 140, 162, 180].map((x, i) => `<path d="M${x} ${24 + [2, 3, 4, 4, 3, 2, 0][i]} v6" stroke="#4a3826" stroke-width="2"/><circle cx="${x}" cy="${37 + [2, 3, 4, 4, 3, 2, 0][i]}" r="7" fill="${lit ? '#fff27a' : '#f4f6f0'}" ${HB_O}/>`).join('')}
  <path d="M146 80 V48 H192 L200 80Z" fill="#fffaf0" ${HB_O}/><path d="M140 48 H198 L194 40 H144Z" fill="#e5605a" ${HB_O}/><rect x="154" y="55" width="14" height="12" rx="2" fill="${lit ? '#ffe27a' : '#9fd8ee'}" ${HB_O}/><rect x="174" y="55" width="14" height="12" rx="2" fill="${lit ? '#ffe27a' : '#9fd8ee'}" ${HB_O}/>
  <path d="M8 74 H222 Q236 72 246 60 Q242 104 214 122 H36 Q14 108 8 74Z" fill="#fff" ${HB_O}/><path d="M8 74 H222 Q236 72 246 60 L243 78 Q232 88 218 88 H11Z" fill="#4f93c4" ${HB_O}/><path d="M24 112 Q30 119 36 122 H214 Q224 116 230 106Z" fill="#d9695c"/><circle cx="222" cy="98" r="4" fill="#4a3826"/><path d="M30 74 v-14 h60 v14" fill="#7cc4a0" ${HB_O}/><path d="M36 60 l10 14 l10 -14 l10 14 l10 -14 l8 14" fill="none" stroke="#4a3826" stroke-width="2"/></svg>`;
const HB_HUT = `<svg viewBox="0 0 170 116" width="170" height="116"><path d="M18 108 V50 H122 V108Z" fill="#fff6e2" ${HB_O}/><path d="M8 54 L70 14 L132 54Z" fill="#ff9d7a" ${HB_O}/><path d="M34 41 H106 M50 30 H90" stroke="#e07a58" stroke-width="3"/><rect x="28" y="64" width="34" height="26" rx="4" fill="#9fd8ee" ${HB_O}/><path d="M34 80 q5 -7 11 0 q-6 7 -11 0Z M50 74 q4 -5 8 0 q-4 5 -8 0Z" fill="#5b9bd5"/><path d="M76 108 V66 H106 V108Z" fill="#c99a62" ${HB_O}/><path d="M116 108 V78 Q138 70 160 78 V108Z" fill="#5fb6dc" ${HB_O}/><ellipse cx="138" cy="78" rx="22" ry="7" fill="#bfe8f5" ${HB_O}/><path d="M130 94 q6 -6 12 0 q-6 6 -12 0Z" fill="#fff"/></svg>`;
const HB_BOOK = `<svg viewBox="0 0 100 100" width="100" height="100"><path d="M22 96 V46 M78 96 V46" stroke="#4a3826" stroke-width="9" stroke-linecap="round"/><path d="M22 96 V46 M78 96 V46" stroke="#b98a52" stroke-width="5" stroke-linecap="round"/><rect x="8" y="14" width="84" height="54" rx="8" fill="#f0cf94" ${HB_O}/><path d="M50 28 Q38 20 22 24 V54 Q38 50 50 58 Q62 50 78 54 V24 Q62 20 50 28Z M50 28 V58" fill="#fffaf0" ${HB_O}/><path d="M29 34 q8 -2 14 2 M29 42 q8 -2 14 2" fill="none" stroke="#5b9bd5" stroke-width="2.5" stroke-linecap="round"/><path d="M58 42 q8 -8 14 0 q-6 8 -14 0Z" fill="#5fb6dc"/></svg>`;
// 鹽田:s = 0 空的、1 正在曬、2 曬好了(白白的鹽)
const hbPan = s => `<svg viewBox="0 0 190 108" width="184" height="105"><path d="M34 22 H156 L184 100 H6Z" fill="#c9a36a" ${HB_O}/>${[['M42 30 H90 L84 58 H31Z', 57, 47], ['M98 30 H148 L159 58 H106Z', 126, 47], ['M29 66 H83 L78 93 H17Z', 52, 84], ['M107 66 H162 L173 93 H112Z', 138, 84]].map(([d, x, y]) => `<path d="${d}" fill="${['#e9d9b6', '#8fd0e4', '#fbfbf6'][s]}" stroke="#8a6a40" stroke-width="2.5" stroke-linejoin="round"/>` + (s === 2 ? `<path d="M${x - 18} ${y + 5} Q${x} ${y - 26} ${x + 18} ${y + 5}Z" fill="#fff" ${HB_O}/>` : s ? `<path d="M${x - 14} ${y - 3} h12 M${x} ${y + 4} h13" stroke="#e9fbff" stroke-width="3" stroke-linecap="round"/>` : '')).join('')}</svg>`;
const HB_WHEEL = `<g ${HB_O}>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<g transform="rotate(${a})"><path d="M0 0 V-24" stroke-width="4"/><rect x="-8" y="-33" width="16" height="12" rx="3" fill="#ffd36a"/></g>`).join('')}<circle r="8" fill="#e5605a"/></g>`;
// 一格養殖場的樣子:w = 照顧過幾次(3 = 可以收成,-1 = 空的);c = 蝦池的水色
function hbPond(t, w, c) {
  const z = [.34, .58, .8, 1][Math.max(w, 0)], svg = h => `<svg viewBox="0 0 244 178" width="244" height="178">${h}</svg>`;
  const ripples = '<path class="hb-wv" d="M46 60 q9 -6 18 0 t18 0 M112 128 q9 -6 18 0 t18 0 M56 108 q9 -6 18 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>';
  if (t === 'fish' || t === 'shrimp') {
    const f = t === 'fish', at = w < 0 ? [] : w === 0 ? [[56, 76], [92, 98], [130, 74], [150, 106], [78, 122]] : w === 1 ? [[66, 82], [128, 74], [96, 116], [160, 112]] : [[76, 80], [148, 104], [80, 126]];
    return svg(`<path d="M24 12 Q122 2 220 12 Q240 88 230 164 Q122 176 14 164 Q4 88 24 12Z" fill="${f ? '#cfa96e' : '#b9c0b8'}" ${HB_O}/><path d="M36 26 Q122 17 208 26 Q224 88 215 150 Q122 160 29 150 Q20 88 36 26Z" fill="${f ? '#7cc8d2' : c}" ${HB_O}/>${ripples}${at.map(([x, y], i) => hbG(x, y, z, HB_ART[t], 'hb-sw', i * 1.3)).join('')}
      ${f ? `<path d="M164 62 H214" stroke="#4a3826" stroke-width="9" stroke-linecap="round"/><path d="M164 62 H214" stroke="#8fb4d8" stroke-width="5" stroke-linecap="round"/>${hbG(189, 54, .78, HB_WHEEL, 'hb-spin')}<path d="M160 70 q8 7 16 0 t16 0 t16 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` : `<path d="M184 24 V56 H214 V24" fill="#d8cdb4" ${HB_O}/><path d="M188 50 h22" stroke="#7a5a30" stroke-width="5" stroke-linecap="round"/>`}`);
  }
  if (t === 'oyster') return svg(`<path d="M10 64 Q122 54 234 64 V160 Q122 174 10 160Z" fill="#6fbcd8" opacity=".75"/>${[[44, 0], [84, 1], [122, 2], [160, 3], [200, 4]].map(([x, k]) => `<path d="M${x} 48 V146" stroke="#8a6a40" stroke-width="3"/>` + (w < 0 ? '' : [74, 102, 130].map((y, j) => hbG(x + (j % 2 ? 3 : -3), y, z * .74, HB_ART.shell + (w < 2 && (k + j) % 2 ? `<g transform="translate(6 -4)">${HB_ART.barnacle}</g>` : ''))).join(''))).join('')}
    <path d="M24 164 V26 M220 164 V26 M122 160 V30 M8 48 H236 M16 38 H228" stroke="#4a3826" stroke-width="11" stroke-linecap="round"/><path d="M24 164 V26 M220 164 V26 M122 160 V30 M8 48 H236 M16 38 H228" stroke="#d9bd72" stroke-width="6.5" stroke-linecap="round"/><path d="M19 80 h10 M19 120 h10 M215 80 h10 M215 120 h10 M70 43 v10 M176 43 v10" stroke="#8a6a30" stroke-width="2.5"/><path class="hb-wv" d="M10 68 q10 -7 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="#e9fbff" stroke-width="4" stroke-linecap="round"/>`);
  return svg(`<path d="M8 54 Q122 44 236 54 V164 Q122 176 8 164Z" fill="#4f9cbc" opacity=".6"/>${w < 0 ? '' : [46, 84, 122, 160, 198].map((x, i) => `<g transform="translate(${x} 56) scale(${.45 + z * .55} ${[.22, .5, .78, 1][w]})"><g class="hb-sway" style="animation-delay:-${i * .7}s">${HB_ART.blade}</g></g>`).join('')}
    <path d="M10 48 Q66 62 122 50 T234 48" fill="none" stroke="#4a3826" stroke-width="8" stroke-linecap="round"/><path d="M10 48 Q66 62 122 50 T234 48" fill="none" stroke="#e8c98a" stroke-width="4.5" stroke-linecap="round"/>${[[20, 48], [66, 54], [122, 49], [178, 44], [226, 48]].map(([x, y]) => `<g class="hb-bob"><circle cx="${x}" cy="${y}" r="13" fill="#ff9d5c" ${HB_O}/><path d="M${x - 7} ${y - 4} q4 -5 9 -4" fill="none" stroke="#ffe0c4" stroke-width="3" stroke-linecap="round"/></g>`).join('')}`);
}
const hbWaves = (L, op = .55) => L.map(([x, y], i) => `<path class="hb-wv" style="animation-delay:-${i * .9}s" d="M${x} ${y} q12 -9 24 0 t24 0 t24 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="${op}"/>`).join('');
const hbSky = (ph, W) => W.typhoon ? ph === 'night' ? ['#2b3448', '#58667c'] : ['#8796a4', '#c3ced4'] : ph !== 'night' && W.cold ? ['#a9c3dc', '#e8f0f6'] : W.hot ? ['#7ccbf2', '#ffefc2'] : { morning: ['#ffd9c4', '#e4f4fb'], day: ['#8fd3f5', '#e4f6fb'], dusk: ['#f7a87a', '#ffe0b0'], night: ['#1f2f5f', '#4a6a9a'] }[ph];
// 港口的背景:左邊是岸上(魚塭、鹽田),右邊是海(蚵棚、海帶),後面有防波堤和燈塔
function hbScene(ph, W) {
  const N = ph === 'night', sky = hbSky(ph, W), sea = W.typhoon ? ['#7d9aa6', '#54788a'] : N ? ['#3f6a9a', '#27497a'] : ph === 'dusk' ? ['#e9b48a', '#5fa2b8'] : ['#a6dff0', '#58b0d2'], cl = W.typhoon ? '#6f7d8a' : '#fff', land = N ? ['#8a8468', '#5a7f5f'] : ['#f3dfb0', '#b4dc8a'];
  return `<svg viewBox="0 0 1024 768" width="1024" height="768"><defs><linearGradient id="hb-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient><linearGradient id="hb-seag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sea[0]}"/><stop offset="1" stop-color="${sea[1]}"/></linearGradient></defs>
    <rect width="1024" height="236" fill="url(#hb-sky)"/>${N ? '<circle cx="640" cy="34" r="20" fill="#fff3c4"/>' + [[180, 30], [330, 20], [470, 44], [560, 190], [840, 192]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#fff"/>`).join('') : W.typhoon ? '' : `<circle cx="640" cy="34" r="${W.hot ? 28 : 22}" fill="${W.cold ? '#fff6d8' : '#ffe27a'}"/>`}
    <g fill="${cl}" opacity="${N && !W.typhoon ? .2 : .85}"><path d="M180 44 q4 -18 24 -14 q12 -18 30 -4 q22 -4 22 18Z M420 38 q4 -14 20 -10 q10 -16 26 -4 q18 -2 18 14Z"/>${W.typhoon || W.cold ? '<path d="M20 190 q10 -34 50 -26 q30 -34 70 -8 q50 -10 56 34Z M560 186 q10 -34 54 -26 q30 -32 72 -8 q48 -10 54 34Z M300 196 q8 -24 40 -18 q20 -24 52 -6 q36 -6 40 24Z"/>' : ''}</g>
    <rect y="214" width="1024" height="554" fill="url(#hb-seag)"/><path d="M560 214 Q610 192 664 206 Q700 188 752 214Z" fill="${N ? '#35557a' : '#9cc4b8'}"/>
    <path d="M0 226 Q150 206 300 220 T470 244 Q500 262 494 322 Q520 420 506 520 T512 690 Q440 716 400 768 H0Z" fill="${land[0]}" ${HB_O}/><path d="M0 238 Q150 220 292 232 T450 252 Q474 300 470 380 T476 640 Q400 690 350 768 H0Z" fill="${land[1]}"/><path d="M0 300 Q230 288 468 316" fill="none" stroke="${land[0]}" stroke-width="14" stroke-linecap="round"/>
    <path d="M880 318 Q884 270 920 264 Q944 246 986 258 Q1024 256 1024 256 V318Z" fill="${N ? '#6a6a72' : '#b9ab98'}" ${HB_O}/><path d="M900 300 l16 -14 l18 12 M960 296 l18 -14 l22 14" fill="none" stroke="#8a7a68" stroke-width="3" stroke-linecap="round"/>
    ${N ? '<path class="hb-beam" d="M962 146 L560 104 V214Z" fill="#fff3b0" opacity=".34"/>' : ''}<path d="M940 266 L948 164 H976 L984 266Z" fill="#fff" ${HB_O}/><path d="M945.500 196 L946.900 178 H977.100 L978.500 196Z M941.700 244 L943.100 226 H980.900 L982.300 244Z" fill="#e5605a"/><path d="M942 164 H982 V156 H942Z" fill="#4f93c4" ${HB_O}/><rect x="949" y="136" width="26" height="20" fill="${N ? '#fff27a' : '#dff5fb'}" ${HB_O}/><path d="M944 136 L962 122 L980 136Z" fill="#e5605a" ${HB_O}/>
    <path d="M452 296 V324 M560 300 V330 M660 300 V330 M724 300 V330" stroke="#4a3826" stroke-width="12" stroke-linecap="round"/><path d="M430 288 H740 V304 H430Z" fill="#c79a66" ${HB_O}/><path d="M470 288 V304 M510 288 V304 M550 288 V304 M590 288 V304 M630 288 V304 M670 288 V304 M710 288 V304" stroke="#8a6436" stroke-width="2.5"/>
    ${hbWaves([[540, 236], [760, 236], [806, 300], [530, 500], [764, 502], [560, 716], [700, 740], [860, 724], [640, 700]])}<ellipse cx="512" cy="764" rx="92" ry="22" fill="#e8cf9a" ${HB_O}/></svg>`;
}

/* ---------- 照顧的手勢:同一個視窗,每種手勢只寫「怎麼算進度」和「畫面怎麼變」 ----------
   K = { svg, step(點一下走多少), down(x,y), move(x,y,dx,dy) → 增加的進度, up(x,y,點一下?) → 增加的進度, set(sv, q) } */
const hbTf = (el, x, y, z = 1) => { el.style.transform = `translate(${x}px,${y}px) scale(${z})`; };
// 刷藤壺、推鹽共用:手指經過的東西就算清掉一個;goto(x,y) = 清掉後去哪裡
function hbRub(back, items, art, tool, goto) {
  let sv, left = items.map((p, i) => i); const step = 1 / items.length;
  const go = i => { left = left.filter(n => n !== i); const g = sv.querySelectorAll('.hb-it')[i]; g.classList.add('gone'); hbTf(g, ...goto(...items[i])); };
  return {
    svg: back + items.map(([x, y]) => `<g class="hb-it" style="transform:translate(${x}px,${y}px) scale(1)">${art}</g>`).join('') + `<g class="hb-tool" style="transform:translate(350px,330px) scale(1)">${tool}</g>`, step,
    bind(s) { sv = s; },
    move(x, y) { hbTf(sv.querySelector('.hb-tool'), x, y); const hit = left.filter(i => Math.hypot(items[i][0] - x, items[i][1] - y) < 50); hit.forEach(go); if (hit.length) SND.pop(); return hit.length * step; },
    set(q) { while (left.length > items.length - Math.round(q * items.length)) go(left[0]); }
  };
}
const HB_TASK = {
  spin() {
    let sv, a0 = null, dir = 1, rot = 0, was = 0;
    return {
      svg: `<rect width="700" height="380" rx="24" fill="#8fd6e2"/>${[[110, 330, 1], [560, 340, 1.1], [240, 356, .9], [450, 330, .8]].map(([x, y, s]) => `<g class="hb-rise">${hbG(x, y, s, HB_ART.fish)}</g>`).join('')}<path d="M190 236 H510" stroke="#4a3826" stroke-width="24" stroke-linecap="round"/><path d="M190 236 H510" stroke="#8fb4d8" stroke-width="17" stroke-linecap="round"/><g transform="translate(350 190)"><g class="hb-w">${hbG(0, 0, 4.3, HB_WHEEL)}</g></g><g class="hb-foam" fill="#fff" ${HB_O}>${[[170, 262, 16], [204, 286, 11], [252, 304, 15], [306, 318, 12], [366, 320, 17], [424, 308, 12], [470, 292, 16], [518, 268, 13]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g><path d="M350 24 a166 166 0 0 1 144 83 l12 -22 m-12 22 l-24 -8" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`, step: .26,
      bind(s) { sv = s; }, down(x, y) { a0 = Math.atan2(y - 190, x - 350); },
      move(x, y) { const a = Math.atan2(y - 190, x - 350); let d = a - a0; a0 = a; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; if (d) dir = Math.sign(d); return Math.abs(d) / (6 * Math.PI); },
      set(q) { rot += dir * (q - was) * 1080; was = q; sv.querySelector('.hb-w').style.transform = `rotate(${rot}deg)`; sv.querySelector('.hb-foam').style.opacity = q; sv.querySelectorAll('.hb-rise').forEach(g => { g.style.transform = `translateY(${-q * 46}px)`; }); }
    };
  },
  gate(v, c) {      // v:cold 加深水、water 換水、salt 引海水進鹽田
    let sv, got = 0; const h0 = v === 'salt' ? 6 : v === 'cold' ? 100 : 170, h1 = v === 'salt' ? 60 : v === 'cold' ? 220 : 170, top = v === 'salt' ? 300 : 340;
    return {
      svg: `<rect width="700" height="380" rx="24" fill="#e4f6fb"/><path d="M0 70 H322 V380 H24 Q0 380 0 356Z" fill="#5fb6dc"/>${hbWaves([[40, 110], [170, 150], [70, 240], [190, 300]])}
        <g class="hb-fill" style="transform-origin:0 ${top}px;transform:scaleY(${h0 / h1})"><rect x="396" y="${top - h1}" width="290" height="${h1}" fill="${v === 'water' ? c : '#7cc8d2'}"/><rect class="hb-new" x="396" y="${top - h1}" width="290" height="${h1}" fill="#8fdcc4" opacity="0"/></g>
        ${v === 'salt' ? [440, 510, 580, 650].map(x => `<path d="M${x} 296 h26" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`).join('') : [[470, 306], [590, 290], [540, 320]].map(([x, y], i) => hbG(x, y, .95, HB_ART[v === 'cold' ? 'fish' : 'shrimp'], 'hb-sw', i)).join('')}
        <path d="M396 ${top} H700 V356 Q700 380 676 380 H396Z" fill="#c9a36a" ${HB_O}/><path class="hb-flow" d="M330 ${top - 40} Q420 ${top - 46} 452 ${top - 8}" fill="none" stroke="#bfeaf6" stroke-width="26" stroke-linecap="round" opacity="0"/>
        <g class="hb-door"><rect x="328" y="150" width="62" height="200" fill="#c79a66" ${HB_O}/><path d="M328 200 H390 M328 250 H390 M328 300 H390" stroke="#8a6436" stroke-width="3"/><path d="M359 150 V112" stroke="#4a3826" stroke-width="12"/><circle cx="359" cy="96" r="30" fill="#ffd36a" ${HB_O}/><path d="M359 112 V82 M347 93 L359 80 L371 93" fill="none" stroke="#4a3826" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>
        <path d="M310 380 V60 H328 V380Z M390 380 V60 H408 V380Z" fill="#a9b4bc" ${HB_O}/>`, step: .26,
      bind(s) { sv = s; }, down() { got = 0; },
      move(x, y, dx, dy) { const d = Math.min(Math.max(0, -dy) / 420, .35 - got); got += d; return d; },      // 水閘很重:一次拉三分之一,放手再拉
      set(q) { sv.querySelector('.hb-door').style.transform = `translateY(${-q * 60}px)`; sv.querySelector('.hb-fill').style.transform = `scaleY(${(h0 + (h1 - h0) * q) / h1})`; sv.querySelector('.hb-flow').style.opacity = q > 0 && q < 1 ? 1 : 0; if (v === 'water') sv.querySelector('.hb-new').style.opacity = q; }
    };
  },
  rub: () => hbRub(`<rect width="700" height="380" rx="24" fill="#8fcfe4"/>` + [140, 350, 560].map(x => `<path d="M${x} 0 V380" stroke="#8a6a40" stroke-width="7"/>` + [72, 190, 308].map(y => hbG(x, y, 3, HB_ART.shell)).join('')).join(''),
    [[118, 58], [164, 96], [126, 196], [160, 306], [336, 84], [372, 182], [334, 316], [548, 62], [580, 200], [544, 300]], `<g transform="scale(1.5)">${HB_ART.barnacle}</g>`, `<g transform="rotate(24)"><rect x="-13" y="-8" width="26" height="92" rx="12" fill="#e5a15c" ${HB_O}/><rect x="-38" y="-26" width="76" height="24" rx="8" fill="#5b9bd5" ${HB_O}/><path d="M-32 -28 V-44 M-20 -28 V-44 M-8 -28 V-44 M4 -28 V-44 M16 -28 V-44 M28 -28 V-44" stroke="#4a3826" stroke-width="5" stroke-linecap="round"/></g>`, (x, y) => [x, y + 90, .7]),
  rake: () => hbRub(`<rect width="700" height="380" rx="24" fill="#c9a36a"/><rect x="22" y="22" width="656" height="336" rx="14" fill="#f1ece0" ${HB_O}/><path d="M22 134 H678 M22 246 H678 M186 22 V358 M350 22 V358 M514 22 V358" stroke="#d8cfba" stroke-width="3"/><g class="hb-pile" style="transform-origin:350px 210px;transform:scale(.15)"><path d="M210 214 Q290 190 350 66 Q410 190 490 214 Q350 246 210 214Z" fill="#fff" ${HB_O}/><path d="M330 130 l10 10 M372 150 l8 10 M300 190 l12 4 M392 196 l12 -2" stroke="#cfd8dc" stroke-width="5" stroke-linecap="round"/></g>`,
    [[90, 80], [206, 66], [496, 70], [612, 86], [78, 190], [180, 178], [530, 184], [628, 200], [100, 306], [230, 318], [470, 314], [606, 304]], `<path d="M-40 12 Q-24 -14 0 -12 Q28 -16 40 12 Q0 24 -40 12Z" fill="#fff" ${HB_O}/>`, `<path d="M0 0 L34 96" stroke="#4a3826" stroke-width="15" stroke-linecap="round"/><path d="M0 0 L34 96" stroke="#d9a866" stroke-width="9" stroke-linecap="round"/><rect x="-46" y="-14" width="92" height="22" rx="6" fill="#c79a66" ${HB_O}/>`, () => [350, 190, .3]),
  plant() {
    const n = 5, X = i => 110 + i * 120, on = Array(n).fill(false); let sv, cur = -1;
    const el = i => sv.querySelectorAll('.hb-it')[i], place = i => { on[i] = true; hbTf(el(i), X(i), 78); SND.pop(); };
    return {
      svg: `<rect width="700" height="380" rx="24" fill="#8fcfe4"/>${hbWaves([[70, 200], [300, 180], [520, 206]])}<path d="M10 66 Q350 92 690 66" fill="none" stroke="#4a3826" stroke-width="16"/><path d="M10 66 Q350 92 690 66" fill="none" stroke="#e8c98a" stroke-width="10"/>${Array.from({ length: n }, (_, i) => `<path d="M${X(i) - 12} 62 h24 v26 h-24Z" fill="#ffd36a" ${HB_O}/>`).join('')}<path d="M50 306 H650 L620 372 H80Z" fill="#c79a66" ${HB_O}/>${Array.from({ length: n }, (_, i) => `<g class="hb-it" style="transform:translate(${X(i)}px,250px) scale(1)"><rect x="-44" y="-16" width="88" height="110" fill="transparent"/><g transform="scale(1 .8)">${HB_ART.blade}</g></g>`).join('')}`, step: 1 / n,
      bind(s) { sv = s; },
      down(x, y) { cur = on.findIndex((o, i) => !o && Math.abs(x - X(i)) < 58 && y > 210); if (cur >= 0) el(cur).classList.add('drag'); },
      move(x, y) { if (cur >= 0) hbTf(el(cur), x, y - 40); return 0; },
      up(x, y, tapped) { const i = cur; cur = -1; if (i < 0) return 0; el(i).classList.remove('drag'); if (!tapped && y > 190) { hbTf(el(i), X(i), 250); return 0; } place(i); return 1 / n; },
      set(q) { for (let i = 0; i < n && on.filter(Boolean).length < Math.round(q * n); i++) if (!on[i] && i !== cur) place(i); }
    };
  },
  pull() {
    let sv, got = 0;
    return {
      svg: `<rect width="700" height="380" rx="24" fill="#a9bcc6"/><path d="M0 214 q35 -26 70 0 t70 0 t70 0 t70 0 t70 0 t70 0 t70 0 t70 0 t70 0 t70 0 V356 Q700 380 676 380 H24 Q0 380 0 356Z" fill="#5f8a9c" ${HB_O}/><path d="M60 40 l-26 60 M150 20 l-26 60 M250 50 l-26 60 M620 30 l-26 60 M430 24 l-26 60" stroke="#dbe8ee" stroke-width="4" stroke-linecap="round"/>
        <g class="hb-line"><path d="M-60 236 Q240 262 560 120" fill="none" stroke="#e8c98a" stroke-width="10"/>${[[40, 246], [170, 244], [300, 222], [420, 184]].map(([x, y]) => `<g transform="translate(${x} ${y})"><g transform="translate(-6 0) scale(1.1 .9)">${HB_ART.blade}</g><circle r="22" fill="#ff9d5c" ${HB_O}/></g>`).join('')}</g>
        <path d="M520 380 V70 H700" fill="none" stroke="#4a3826" stroke-width="22" stroke-linejoin="round"/><path d="M520 380 V70 H700" fill="none" stroke="#c79a66" stroke-width="14" stroke-linejoin="round"/><circle cx="590" cy="104" r="34" fill="#ffd36a" ${HB_O}/><circle cx="590" cy="104" r="9" fill="#4a3826"/><path d="M624 104 V380" stroke="#4a3826" stroke-width="20"/><path class="hb-rp" d="M624 104 V380" stroke="#e8c98a" stroke-width="13"/><path class="hb-rp" d="M624 104 V380" stroke="#a88644" stroke-width="13" stroke-dasharray="4 24"/><path d="M664 170 v90 m-14 -18 l14 20 l14 -20" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`, step: .26,
      bind(s) { sv = s; }, down() { got = 0; },
      move(x, y, dx, dy) { const d = Math.min(Math.max(0, dy) / 520, .27 - got); got += d; return d; },      // 一把最多拉四分之一,放手再抓下一把
      set(q) { sv.querySelector('.hb-line').style.transform = `translate(${q * 240}px,${-q * 40}px)`; sv.querySelectorAll('.hb-rp').forEach(r => { r.style.strokeDashoffset = -q * 560; }); }
    };
  },
  feed(v) {
    let sv, at = null, cnt = 0, was = 0; const z = v === 'shrimp' ? .95 : 1.05, P = [[90, 90], [600, 80], [110, 310], [590, 300], [350, 330], [340, 60]];
    const drop = (x, y) => { const g = sv.querySelector('.hb-food'); for (const [a, b] of [[-14, -6], [10, -12], [2, 12]]) g.insertAdjacentHTML('beforeend', `<circle cx="${x + a}" cy="${y + b}" r="6"/>`); while (g.children.length > 36) g.firstChild.remove(); };
    return {
      svg: `<rect width="700" height="380" rx="24" fill="#cfa96e"/><rect x="18" y="18" width="664" height="344" rx="40" fill="#7cc8d2" ${HB_O}/>${hbWaves([[120, 160], [420, 120], [260, 270], [520, 230]])}<g class="hb-food" fill="#b9793a" stroke="#4a3826" stroke-width="1.5"></g>${P.map(([x, y]) => `<g class="hb-it slow" style="transform:translate(${x}px,${y}px) scale(1)">${hbG(0, 0, z, HB_ART[v])}</g>`).join('')}`, step: .26,
      bind(s) { sv = s; }, down(x, y) { at = [x, y]; }, move(x, y, dx, dy) { at = [x, y]; return Math.hypot(dx, dy) / 2200; },
      set(q) {
        const [x, y] = at || [350 + 170 * Math.cos(q * 9), 190 + 80 * Math.sin(q * 9)]; if (q - was > .035 || q >= 1) { was = q; drop(x, y); }
        if ((cnt = Math.floor(q * 5)) !== this.n) { this.n = cnt; sv.querySelectorAll('.hb-it').forEach((g, i) => { const a = i / 6 * 6.28, m = 1 - q * .8, tx = P[i][0] * m + (x + 90 * Math.cos(a)) * (1 - m), ty = P[i][1] * m + (y + 60 * Math.sin(a)) * (1 - m); g.style.transform = `translate(${Math.max(60, Math.min(640, tx))}px,${Math.max(50, Math.min(330, ty))}px) scale(${tx > P[i][0] ? 1 : -1},1)`; }); }
      }
    };
  }
};
/**
 * 開一個手勢小任務。done 在做滿的那一刻就呼叫(先存檔),視窗晚一點才收起來;中途關掉不會呼叫 done
 * @param {{kind: string, title: string, say: string, arg?: Array}} o
 */
function hbTask(o, done) {
  const K = HB_TASK[o.kind](...(o.arg || [])), ov = overlay(o.title, `<div class="hb-hint">${zh(o.say)}</div><svg class="hb-ts" viewBox="0 0 700 380">${K.svg}</svg><div class="hb-bar"><i></i></div>`, null, '先不要');
  ov.classList.add('hb-task');
  const sv = ov.querySelector('.hb-ts'), bar = ov.querySelector('.hb-bar i'); let q = 0, over = false, pt = null, iv = 0;
  K.bind(sv);
  const xy = ev => { const r = sv.getBoundingClientRect(); return [(ev.clientX - r.left) * 700 / r.width, (ev.clientY - r.top) * 380 / r.height]; };
  function go(d) {
    if (over || !(d > 0)) return; q = q + d > .995 ? 1 : q + d; K.set(q); bar.style.transform = `scaleX(${q})`; if (q < 1) return;
    over = true; clearInterval(iv); SND.ok(); ov.querySelector('.pf').style.visibility = 'hidden'; done(); setTimeout(() => ov.remove(), 1000);
  }
  const help = btn('🫧 幫我做', 0, 0, () => { help.disabled = true; iv = setInterval(() => ov.isConnected ? go(.05) : clearInterval(iv), 50); }, 'ok'); ov.querySelector('.pf').prepend(help);
  sv.onpointerdown = ev => { if (pt || over) return; const [x, y] = xy(ev); pt = { id: ev.pointerId, x, y, far: 0, q0: q }; try { sv.setPointerCapture(ev.pointerId); } catch (e) { } if (K.down) K.down(x, y); };
  sv.onpointermove = ev => { if (!pt || ev.pointerId !== pt.id) return; const [x, y] = xy(ev), dx = x - pt.x, dy = y - pt.y; pt.x = x; pt.y = y; pt.far += Math.hypot(dx, dy); go(K.move(x, y, dx, dy)); };
  const end = ok => ev => { if (!pt || ev.pointerId !== pt.id) return; const p = pt, tapped = ok && p.far < 10; pt = null; if (K.up) go(K.up(ok ? p.x : 0, ok ? p.y : 999, tapped)); if (tapped && q === p.q0) { SND.pop(); go(K.step); } };
  sv.onpointerup = end(true); sv.onpointercancel = end(false);
}

/* ---------- 一起出海:左右拖著開船,按住海裡放網,放開收網;撈上來的東西分一分 ---------- */
const HB_SEA_HELP = '手指按在海裡,漁網就會放下去,左右移動可以開船。看到影子進了網子就放開,把網子拉上來!';
function hbTrip() {
  const D = hbData(), b = D.boat; if (!b || b.trip || hbStorm()) return;
  const night = !!b.night, key = S.active === 'a' ? 'eelA' : 'eelB', sky = night ? ['#1f2f5f', '#4a6a9a'] : ['#8fd3f5', '#e4f6fb'], water = night ? ['#2f5f92', '#142a52'] : ['#7fcbe4', '#2f7fae'];
  const sc = screen('hbs hb-sea', `<svg class="hb-bg" viewBox="0 0 1024 768" width="1024" height="768"><defs><linearGradient id="hb-s1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient><linearGradient id="hb-s2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${water[0]}"/><stop offset="1" stop-color="${water[1]}"/></linearGradient></defs><rect width="1024" height="300" fill="url(#hb-s1)"/>${night ? '<circle cx="140" cy="200" r="24" fill="#fff3c4"/>' : '<circle cx="140" cy="200" r="28" fill="#ffe27a"/>'}<rect y="292" width="1024" height="476" fill="url(#hb-s2)"/><path d="M0 768 V738 Q140 712 300 736 T640 730 T1024 726 V768Z" fill="${night ? '#5a6a7a' : '#e3cf9c'}" ${HB_O}/>${hbWaves([[30, 296], [240, 300], [470, 296], [700, 300], [900, 296]], .8)}</svg>
    <div class="hb-touch"></div><div class="hb-shs"></div><div class="hb-line2"></div><div class="hb-net"><svg viewBox="0 0 170 100" width="170" height="100"><path d="M8 14 Q14 92 85 94 Q156 92 162 14" fill="#fff" fill-opacity=".22" stroke="#4a3826" stroke-width="4"/><path d="M34 16 Q40 70 70 92 M64 16 Q66 60 80 94 M106 16 Q104 60 90 94 M136 16 Q130 70 100 92 M12 40 H158 M22 64 H148" fill="none" stroke="#fffaf0" stroke-width="2.5"/><path d="M4 14 H166" stroke="#4a3826" stroke-width="9" stroke-linecap="round"/><path d="M4 14 H166" stroke="#ff9d5c" stroke-width="5" stroke-linecap="round"/></svg></div>
    <div class="hb-boat">${night ? '<div class="hb-lamp"></div>' : ''}${hbBoat(night)}</div><div class="hb-tip"></div><div class="hb-cnt"></div><div class="hb-deck" hidden></div>`, 'backgrounds/home_day.jpg');
  saWatch(sc, 'port');
  const old = sc.querySelector('.bgimg'); if (old) old.remove();
  const $ = s => sc.querySelector(s), touch = $('.hb-touch'), boat = $('.hb-boat'), net = $('.hb-net'), line = $('.hb-line2'), deck = $('.hb-deck');
  const tip = t => { $('.hb-tip').innerHTML = zh(t); say(t, key); }, cnt = () => { $('.hb-cnt').innerHTML = '🎣 ' + zh(`第 ${Math.min(haul + 1, HB_HAULS)} 網,一共 ${HB_HAULS} 網`); };
  let bx = 512, tx = 512, dep = 0, mode = 'idle', auto = 0, lure = night, haul = 0, seq = 0, raf = 0, last = 0, pt = null, got = []; const tot = { squid: 0, small: 0, crab: 0, turtle: 0, trash: 0 }, told = {};
  const spawn = x => { const k = HB_SEQ[seq++ % HB_SEQ.length], el = document.createElement('div'), v = (seq % 2 ? 1 : -1) * (22 + seq * 7 % 26); el.className = 'hb-sh'; el.innerHTML = `<svg viewBox="-64 -64 128 128" width="128" height="128"><path d="${HB_SHADE[k]}" fill="${night ? k === 'squid' ? '#cfe4f7' : '#0b1c3c' : '#14496a'}" opacity=".5"/></svg>`; $('.hb-shs').appendChild(el); return { k, el, v, x: x == null ? v > 0 ? -60 : 1084 : x, y: 400 + seq * 97 % 270 }; };
  let sh = [90, 200, 320, 420, 540, 650, 760, 860, 960].map(spawn);
  function sort() {      // 這一網的東西倒在甲板上,一樣一樣分
    mode = 'sort'; let left = got.length, sel = null; const L = got; got = [];
    deck.hidden = false; deck.innerHTML = `<div class="hb-floor"></div>` + L.map((k, i) => `<div class="hb-got" data-n="${i}" role="button" tabindex="0" style="left:${512 - L.length * 110 + i * 220 + 20}px"><svg viewBox="-66 -66 132 162" width="180" height="180">${HB_ART[k]}</svg></div>`).join('') +
      [['sea', '🌊', '放回海裡'], ['bin', '♻️', '垃圾桶'], ['keep', '🧺', '留下來']].map(([id, ic, n], i) => `<div class="hb-bin b-${id}" data-to="${id}" role="button" tabindex="0" style="left:${32 + i * 328}px"><i>${ic}</i><div>${zh(n)}</div></div>`).join('');
    tip('撈到了!把牠們拖到該去的地方。不確定的話,點一下看清楚');
    const bin = id => deck.querySelector(`[data-to="${id}"]`), pick = el => { if (sel) sel.classList.remove('sel'); sel = el; if (el) el.classList.add('sel'); };
    function put1(el, to) {
      if (el._out) return; const k = L[el.dataset.n], C = HB_CATCH[k]; el.style.transform = '';
      if (to !== C.to) { SND.soft(); el.classList.remove('hb-no'); void el.offsetWidth; el.classList.add('hb-no'); pick(el); tip(C.clue + (C.to === 'keep' ? '' : '。再想想看,牠該去哪裡?')); return; }
      el._out = 1; pick(null); tot[k]++; left--; SND.pop(); const r = bin(to); el.style.transition = 'transform .45s ease-in,opacity .45s'; el.style.transform = `translate(${r.offsetLeft + 150 - el.offsetLeft - 90}px,250px) scale(.4)`; el.style.opacity = 0; el.style.pointerEvents = 'none';
      if (C.know && !told[k]) { told[k] = 1; tip(C.know); } else if (left) tip(to === 'keep' ? '魷魚留下來!' : to === 'bin' ? '垃圾收好了!' : '回海裡去吧,再見!');
      if (!left) { haul++; if (haul >= HB_HAULS) hbTripEnd(b, tot.squid); setTimeout(() => { if (!sc.isConnected) return; if (haul >= HB_HAULS) return end(); deck.hidden = true; deck.innerHTML = ''; mode = 'idle'; cnt(); if (C.know) return; tip('再撒一網吧!'); }, 900); }
    }
    deck.querySelectorAll('.hb-got').forEach(el => {
      let p = null;
      el.onpointerdown = ev => { if (p || el._out) return; p = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, dx: 0, dy: 0 }; el.style.transition = 'none'; try { el.setPointerCapture(ev.pointerId); } catch (e) { } };
      el.onpointermove = ev => { if (!p || ev.pointerId !== p.id) return; p.dx = (ev.clientX - p.x) / SC; p.dy = (ev.clientY - p.y) / SC; el.style.transform = `translate(${p.dx}px,${p.dy}px)`; };
      const up = ok => ev => {
        if (!p || ev.pointerId !== p.id) return; const q = p; p = null; el.style.transition = '';
        if (ok && Math.hypot(q.dx, q.dy) >= 12) { const cx = el.offsetLeft + 90 + q.dx, cy = el.offsetTop + 90 + q.dy, i = Math.floor((cx - 20) / 328); if (cy > 320 && i >= 0 && i < 3) return put1(el, ['sea', 'bin', 'keep'][i]); el.style.transform = ''; return; }
        el.style.transform = ''; if (!ok) return;
        if (sel === el) return put1(el, HB_CATCH[L[el.dataset.n]].to);      // 同一個再點一下:直接幫忙放對地方
        SND.pop(); pick(el); tip(HB_CATCH[L[el.dataset.n]].clue);
      };
      el.onpointerup = up(true); el.onpointercancel = up(false);
    });
    deck.querySelectorAll('.hb-bin').forEach(x => { x.onclick = () => { if (sel) put1(sel, x.dataset.to); else tip('先點一下甲板上的東西,再點要放的地方'); }; });
  }
  function end() {
    const back = tot.small + tot.crab + tot.turtle, L = [['🧺', `留下 ${tot.squid} 隻魷魚`], ['🌊', `放回海裡 ${back} 隻`], ['♻️', `撿起 ${tot.trash} 份垃圾`]];
    overlay('⚓ 今天辛苦了', L.map(([i, t]) => `<div class="row"><span style="font-size:40px">${i}</span>${zh(t)}</div>`).join('') + `<div class="row">${zh(b.sq ? '漁獲大家一起分。等漁船回港收網的時候,會多給你 1 隻魷魚!' : '這次沒有留下魷魚,漁船回港時還是會帶回原本的漁獲。')}</div>`, () => town('port'), '回漁港'); SND.ok();
  }
  function tick(t) {
    raf = requestAnimationFrame(tick); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (mode === 'sort') return;
    const m = 460 * dt; bx += Math.max(-m, Math.min(m, tx - bx));
    if (mode === 'down') { dep = Math.min(360, dep + 260 * dt); if (auto && dep >= auto) mode = 'up'; } else if (mode === 'up') dep = Math.max(0, dep - 300 * dt);
    const ny = 300 + dep;
    sh.forEach(s => {
      if (lure && s.k === 'squid') { const d = bx - s.x; if (Math.abs(d) > 24) s.v = Math.sign(d) * 46; }
      s.x += s.v * dt; if (s.x < -80) s.x = 1090; if (s.x > 1104) s.x = -70;
      if (dep > 30 && got.length < 3 && Math.abs(s.x - bx) < 84 && Math.abs(s.y - ny - 40) < 48) { got.push(s.k); s.el.remove(); s.k = null; SND.pop(); }
      else s.el.style.transform = `translate(${s.x - 64}px,${s.y - 64}px) scale(${s.v > 0 ? 1 : -1},1)`;
    });
    sh = sh.map(s => s.k ? s : spawn());
    boat.style.transform = `translate(${bx - 125}px,196px)`; net.style.transform = `translate(${bx - 85}px,${ny - 14}px)`; net.style.opacity = dep > 2 ? 1 : 0; line.style.transform = `translate(${bx - 2}px,300px) scaleY(${dep / 100})`;
    if (mode === 'up' && !dep) { mode = 'idle'; auto = 0; if (got.length) sort(); else { lure = true; SND.soft(); tip('這一網是空的,沒關係!等影子游到漁船下面,再撒一次'); } }
  }
  const at = ev => { const r = stage.getBoundingClientRect(); return [(ev.clientX - r.left) / SC, (ev.clientY - r.top) / SC]; }, steer = x => { tx = Math.max(130, Math.min(894, x)); };
  touch.onpointerdown = ev => { if (pt || mode !== 'idle') return; const [x, y] = at(ev); pt = { id: ev.pointerId, t: performance.now(), y }; try { touch.setPointerCapture(ev.pointerId); } catch (e) { } steer(x); if (y > 300) { mode = 'down'; auto = 0; tone(420, .15, 'sine', 0, .06); } };
  touch.onpointermove = ev => { if (pt && ev.pointerId === pt.id) steer(at(ev)[0]); };
  touch.onpointerup = touch.onpointercancel = ev => { if (!pt || ev.pointerId !== pt.id) return; const p = pt; pt = null; if (mode !== 'down') return; if (performance.now() - p.t < 300) auto = Math.max(60, p.y - 340); else mode = 'up'; };      // 點一下:網子自己放到那麼深再收上來
  backBtn(sc, () => town('port')); cnt(); tip(HB_SEA_HELP + (night ? '晚上開大燈,魷魚會靠過來' : ''));
  raf = requestAnimationFrame(tick); cleanup = () => cancelAnimationFrame(raf);
}

/* ---------- 港口 ---------- */
const HB_HELP = '點空的養殖場放苗,看到提醒就來照顧,照顧三次就可以收成。漁船出海以後,可以跟著一起去撒網。上面的牌子寫著小鎮現在需要的海產。';
const HB_X = { fish: 10, shrimp: 258, oyster: 522, kelp: 770 }, HB_Y = [324, 506];
function port2() {
  const D = hbData(), e = S.eels[S.active], key = S.active === 'a' ? 'eelA' : 'eelB', now = () => Date.now(), d = dayNum(gDay()), W = weatherNow(), ph = todPhase();
  const first = D.fresh; delete D.fresh;
  D.slots.forEach((p, i) => { if (p && !p.id) p.id = i + 1; });
  const sc = screen('hbs' + (W.typhoon ? ' hb-rough' : ''), `<div class="hb-bg">${hbScene(ph, W)}</div><div class="say">${zh(HB_HELP)}</div><div class="hb-out"></div><div id="fneed"></div><div id="plots" class="hb-plots"></div><div class="homebtns"></div><div class="hb-wx">${zh(wxTxt(W))}</div>${W.typhoon ? '<div class="hb-rain"></div>' : W.cold ? '<div class="hb-cold"></div>' : ''}`, 'backgrounds/home_day.jpg');
  saWatch(sc, 'port');
  const old = sc.querySelector('.bgimg'); if (old) old.remove();      // 漁港自己畫背景(和農場一樣)
  requestAnimationFrame(() => { if (sc.isConnected) sc.insertAdjacentHTML('beforeend', `<div class="eelw wiggle feel">${eelSVG(S.active, e.outfit, 96)}</div>`); });      // 晚一格再畫:eelSVG 會用掉一次亂數,收成的亂數順序才和以前一樣(黃金快照會比對)
  const box = sc.querySelector('#plots'), need = sc.querySelector('#fneed'), fb = sc.querySelector('.homebtns');
  const msg = t => { toast(t, 2600); say(t, key); }, paint = (el, h) => { if (el._h !== h) { el._h = h; el.innerHTML = h; } }, good = p => !!waterOf(p, d)[1];
  const flash = el => el.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-12px)' }, { transform: 'translateY(0)' }], { duration: 380, iterations: 3 });
  function view(p, i) {
    const t = FT[i % 4], T = FARM_T[t]; let st = '', pill = '➕ ' + zh('放苗');
    if (p) {
      const wait = IVL - (now() - p.last), k = hbCare(t, p.w, W, good(p)), a = T.acts[Math.min(p.w, 2)].split(' ');
      if (p.w >= 3) { st = ' ready'; pill = '🧺 ' + zh('收成'); } else if (wait > 0) pill = `⏳ <span class="cd" data-end="${p.last + IVL}"></span>`; else { st = ' todo'; pill = k ? HB_DO[k].ic + ' ' + zh(t === 'shrimp' && k === 'feed' ? '餵食' : HB_DO[k].lab) : a[0] + ' ' + zh(a[1]); }
    }
    return `<div class="plot${st}" data-i="${i}" role="button" tabindex="0" style="left:${HB_X[t]}px;top:${HB_Y[i >> 2]}px">${hbPond(t, p ? Math.min(p.w, 3) : -1, p ? waterOf(p, d)[2] : '#9ccfc4')}<div class="hb-name">${zh(T.n)}${p && p.w < 3 ? `<span class="hb-dot">${[0, 1, 2].map(n => `<i${n < p.w ? ' class="on"' : ''}></i>`).join('')}</span>` : ''}</div>${p && p.w >= 3 ? `<span class="hb-ic">${ico(T.out)}</span>` : ''}<div class="hb-pill">${pill}</div></div>`;
  }
  function render() {      // 只換有變的格子,倒數只改字(iPad 才不會閃)
    const h = D.slots.slice(0, 8).map(view);
    if (box.children.length !== 8) { box.innerHTML = h.join(''); [...box.children].forEach((c, i) => { c._h = h[i]; }); } else h.forEach((x, i) => { if (box.children[i]._h !== x) { box.children[i].outerHTML = x; box.children[i]._h = x; } });
    const b = D.boat, s = D.salt, home = !b || now() >= b.back, storm = hbStorm();
    paint(bBoat, `<span class="hb-art${home ? '' : ' away'}">${hbBoat(ph === 'night')}</span><span class="hb-tag${b && home ? ' go' : ''}">${b ? home ? '🚢 ' + zh('收網!') : `🚢 <span class="cd" data-end="${b.back}"></span>` : '🚢 ' + zh(storm ? '在港裡避風' : '出海捕魷魚')}</span>`);
    const dry = s && now() >= s.t; paint(bSalt, `<span class="hb-art">${hbPan(!s ? 0 : dry ? 2 : 1)}</span><span class="hb-tag${dry ? ' go' : ''}">🧂 ${s ? dry ? zh('收鹽!') : `<span class="cd" data-end="${s.t}"></span>` : zh('鹽田曬鹽')}</span>`);
    bGo.style.display = b && !b.trip && !storm ? '' : 'none'; paint(sc.querySelector('.hb-out'), home ? '' : hbBoat(b.night));
    sc.querySelectorAll('.cd').forEach(c => { c.textContent = mmss(c.dataset.end - now()); });
    paint(need, needBar(farmNeeds(k => k in HB_AT), '小鎮現在不缺海產,養你喜歡的吧!'));
  }
  const fx = (i, set) => burst(HB_X[FT[i % 4]] + 122, HB_Y[i >> 2] + 80, set);
  // 漁網撈起來,寫著拿到幾個(提示框一個蓋一個,數量在這裡才一定看得到)
  function lift(k, n, x, y) { const g = Object.assign(document.createElement('div'), { className: 'hb-lift', innerHTML: `${ico(k)}<b>+${n}</b>` }); g.style.left = x + 'px'; g.style.top = y + 'px'; sc.appendChild(g); setTimeout(() => g.remove(), 1600); }
  function plant(i) {
    const t = FT[i % 4], T = FARM_T[t];
    if (!(D.seed[T.seed] > 0)) { SND.soft(); msg(T.seed + '用完了,到「育苗場」買。真實的養殖場也是向育苗場買苗的'); flash(bShop); return; }
    D.seed[T.seed]--; D.slots[i] = { id: i + 1, w: 0, last: now() - IVL }; save(); SND.pop(); render(); fx(i, ['🫧']); msg('放下' + T.seed + '了!' + (t === 'oyster' ? '蚵仔吃海裡的浮游生物,不用餵,記得常常清藤壺' : '依照提醒照顧牠們'));
  }
  function advance(i) {      // 一次照顧:天氣、水質的步驟做完才算(p.gate 記住今天做過了)
    const p = D.slots[i], t = FT[i % 4], T = FARM_T[t], k = hbCare(t, p.w, W, good(p)), w = waterOf(p, d);
    const fin = () => { if (D.slots[i] !== p) return; p.w++; p.last = now(); delete p.gate; save(); SND.pop(); tone(900, .1, 'sine', .08); render(); fx(i, ['💧', '✨']); if (p.w >= 3) { SND.ok(); msg(T.n + '裡的' + T.out + '長大了,可以收成!'); } else toast('照顧好了,要多等一下'); };
    if (!k) { if (t === 'shrimp') msg('水色是' + w[0] + ',很健康!'); return fin(); }
    if (p.gate === k + d) return fin();
    const o = HB_DO[k]; hbTask({ kind: o.kind, title: o.title, say: k === 'water' ? `水色是${w[0]},水質不好,蝦會不舒服。把水閘往上拉,換一些新水吧` : o.say, arg: o.kind === 'gate' ? [k, w[2]] : [t] }, fin);
    say(k === 'water' ? `水色是${w[0]},水質不好,蝦會不舒服。把水閘往上拉,換一些新水吧` : o.say, 'guide');
  }
  function reap(i) {
    const p = D.slots[i], t = FT[i % 4], T = FARM_T[t], n = 3 + (Math.random() < .25 ? 1 : 0), was = farmReady();
    invAdd(T.out, n); D.slots[i] = null; add(e, 'mood', 3); SND.ok();
    const k = D.know[t] || 0; if (k < 3) { D.know[t] = k + 1; setTimeout(() => { if (!sc.isConnected) return; toast('📖 漁港小知識'); say(T.know[k], 'guide'); }, 900); }
    save(); render(); toast(`收成了!得到 ${n} 個${T.out}` + orderMsg(was), 2200);
    lift(T.out, n, HB_X[t] + 72, HB_Y[i >> 2] + 60); fx(i, ['✨', '⭐', '🫧']);
  }
  box.onclick = ev => {
    const el = ev.target.closest('.plot'); if (!el) return; const i = +el.dataset.i, p = D.slots[i];
    if (!p) return plant(i);
    if (p.w >= 3) return reap(i);
    const wait = IVL - (now() - p.last); if (wait > 0) { SND.soft(); toast('還要等 ' + mmss(wait)); return; }
    advance(i);
  };
  const A = (x, y, w, f, h = '') => { const b = btn('', x, y, f, 'hb-ob', w); b.innerHTML = h; fb.appendChild(b); return b; };      // 順序固定:育苗場、漁船、鹽田、圖鑑(測試用 nth-child 找)
  const bShop = A(8, 178, 170, () => seedShop(), `<span class="hb-art">${HB_HUT}</span><span class="hb-tag">🛒 ${zh('育苗場')}</span>`), bBoat = A(476, 176, 250, () => boat()), bSalt = A(288, 178, 186, () => salt());
  A(182, 178, 102, () => overlay('📖 漁港', FT.map(portKnowHtml).join('')).classList.add('hb-task'), `<span class="hb-art">${HB_BOOK}</span><span class="hb-tag">${zh('圖鑑')}</span>`);
  const bGo = sc.appendChild(btn('🎣 一起出海', 730, 204, () => hbTrip(), 'go hb-go'));
  put(sc, btn('漁市場', 824, 700, () => shopSell(true), 'go', 176));
  function seedShop() {
    const o = overlay('🛒 育苗場', `<div style="margin-bottom:6px;color:#8a6a2a">${zh('真實的養殖場也是向育苗場買苗,再照顧到長大。')}</div><div id="sd"></div>`); o.classList.add('hb-task');
    const draw = () => {
      o.querySelector('#sd').innerHTML = FT.map(t => { const T = FARM_T[t]; return `<div class="row"><span style="font-size:40px">${ico(T.out)}</span><div style="flex:1">${zh(T.seed)} <small style="color:#8a6a2a">${zh('手上有 ' + (D.seed[T.seed] || 0))}</small></div><button class="btn" data-t="${t}">${zh(T.p + ' 元')}</button></div>`; }).join('');
      o.querySelectorAll('[data-t]').forEach(b => { b.onclick = () => { const T = FARM_T[b.dataset.t]; if (!spend(T.p)) { SND.soft(); toast('錢不夠喔'); return; } D.seed[T.seed] = (D.seed[T.seed] || 0) + 1; save(); SND.ok(); toast('買了' + T.seed); draw(); }; });
    };
    draw();
  }
  function boat() {
    const b = D.boat;
    if (!b && hbStorm()) { SND.soft(); msg(HB_STORM); return; }
    if (!b) { const night = todPhase() === 'night'; D.boat = { back: now() + IVL, night }; save(); const t = night ? '漁船夜裡開著大燈出海了!魷魚會被燈光吸引,收穫比較多' : '漁船出海了!白天也能捕魚,不過魷魚晚上比較多'; toast(t + '。點「一起出海」,可以跟著去撒網', 3400); say(t, key); render(); return; }
    if (now() < b.back) { SND.soft(); toast(hbStorm() ? '漁船正在回港裡避風,再等一下' : '漁船還沒回來'); return; }
    const was = farmReady(), n = 2 + (b.night ? 2 : 0) + (Math.random() < .3 ? 1 : 0) + (b.sq ? 1 : 0); invAdd('魷魚', n); D.boat = null; save(); SND.ok(); toast(`漁船回來了!捕到 ${n} 隻魷魚`, 2400); msg('魷魚晚上會被燈光吸引,漁船在夜裡開著大燈捕魷魚' + orderMsg(was)); render(); lift('魷魚', n, 550, 210);
  }
  function salt() {
    const s = D.salt;
    if (!s) {
      if (W.typhoon) { SND.soft(); msg('颱風天下雨又起風,不能曬鹽'); return; }
      const t = '把水閘往上拉,讓海水流進鹽田'; hbTask({ kind: 'gate', title: '🧂 引海水', say: t, arg: ['salt'] }, () => { if (D.salt) return; D.salt = { t: now() + IVL }; save(); msg('把海水引進鹽田,讓太陽慢慢曬乾'); render(); }); say(t, 'guide'); return;
    }
    if (now() < s.t) { SND.soft(); toast('還在曬'); return; }
    const was = farmReady(); invAdd('鹽', 2); D.salt = null; save(); render();      // 鹽先入庫;推鹽是收好以後的手感,關掉也不會少拿
    hbTask({ kind: 'rake', title: '🧂 收鹽', say: '拿鹽耙在鹽田上推一推,把鹽推成一座小鹽山' }, () => toast('推成小鹽山了,收到 2 份鹽!' + orderMsg(was), 2400));
    SND.ok(); toast('收到 2 份鹽!'); msg('鹽田靠太陽和風把海水曬乾,留下白白的鹽' + orderMsg(was));
  }
  need.onclick = ev => {
    if (ev.target.closest('[data-bd]')) { SND.pop(); farmToBoard(); return; }
    const c = ev.target.closest('[data-n]'); if (!c) return; SND.pop(); const k = c.dataset.n, at = HB_AT[k];
    if (at === 'boat') { flash(bBoat); const b = D.boat; if (!b && hbStorm()) { msg('今天是颱風天,漁船不能出海捕魷魚。訂單會幫你留著,等天氣好了再去,也可以先準備別的東西'); return; } toast(!b ? '魷魚要靠漁船去捕,點漁船出海吧!' : now() >= b.back ? '漁船回來了,點漁船收網!' : (hbStorm() ? '漁船正在回港裡避風' : '漁船正在捕魷魚') + ',還要等 ' + mmss(b.back - now()), 2400); return; }
    if (at === 'salt') { flash(bSalt); const s = D.salt; toast(!s ? '鹽要用海水曬出來,點鹽田開始曬吧!' : now() >= s.t ? '鹽曬好了,點鹽田收鹽!' : '鹽還在曬,還要等 ' + mmss(s.t - now()), 2400); return; }
    const I = [FT.indexOf(at), FT.indexOf(at) + 4], T = FARM_T[at], f = q => I.find(i => q(D.slots[i])), say1 = (i, t) => { flash(box.children[i]); toast(t, 2400); };
    let i = f(p => p && p.w >= 3); if (i != null) return say1(i, k + '可以收成了!');
    i = f(p => p && now() - p.last >= IVL); if (i != null) return say1(i, T.n + '要照顧了,點一下吧!');
    i = f(p => !p); if (i != null && D.seed[T.seed] > 0) return say1(i, '點' + T.n + ',把' + T.seed + '放進去吧!');
    i = f(p => p); if (i != null) return say1(i, k + '正在長大,還要等 ' + mmss(IVL - (now() - D.slots[i].last)));
    seedShop(); toast('先買' + T.seed + ',再放進' + T.n + '!', 2400);
  };
  backBtn(sc, () => town());
  render();
  const iv = setInterval(render, 1000); cleanup = () => clearInterval(iv);
  say(first ? '歡迎來到漁港!送你一組苗,放進養殖場試試看吧' : '歡迎來到漁港!', key);
}
