'use strict';
/* ===== 開心農場(eel-v212 改版):水田、菜園、果園、茶園;種植 → 澆水 3 次 → 收成 → 交小鎮訂單 =====
   接在 town2.js、scenekit.js 後面(田的分類 ZONES、zoneOf 在 town2.js),時間和台詞在 ranch.js 的 GROW.farm。
   季節、地力、品質、機器、市集的規則在 farmdata.js;手勢和視窗在 farmplay.js。規格看 docs/farm-spec.md。 */

/* ---------- 小鎮需要什麼(各場景共用;測試在 tools/town_test.js) ---------- */
/**
 * 小鎮現在需要哪些農作物:訂單和訪客心願直接要的,加上加工品、料理缺的原料
 * @returns {Object<string, number>} 作物名稱 → 一共要幾個(不扣手上的)
 */
function farmNeeds(want = k => KIND[k] === 'plant') {
  const N = {}, T = S.town; if (!T) return N;      // 還沒進過小鎮:不能呼叫 townData(),那會把小鎮建起來
  const go = (t, k, n) => {
    if (t === 'see') return;
    if (t === 'item' && want(k)) { N[k] = (N[k] || 0) + n; return; }
    const r = t === 'dish' && Object.keys(RECIPES).find(x => RECIPES[x].n === k), lack = n - ((t === 'dish' ? S.dishes[k] : S.inv[k]) || 0);
    const raw = t === 'dish' ? r && RECIPES[r].need : (FACTORY[k] || {}).need, one = t === 'dish' ? 1 : FACTORY_YIELD;
    if (raw && lack > 0) Object.entries(raw).forEach(([x, q]) => go('item', x, q * Math.ceil(lack / one)));
  };
  T.ord.forEach(o => { if (!o.wr) o.need.forEach(q => go(q.t, q.k, q.n)); });      // 包好的訂單材料已經夠了
  if (T.vis && !T.vis.ok) go(T.vis.w.t, T.vis.w.k, T.vis.w.n);
  return N;
}
const farmReady = () => S.town ? S.town.ord.filter(tmReady) : [];
// 收成後剛好湊齊訂單:在同一句話裡說,不另外跳提示。was = 收成前的 farmReady()
const orderMsg = was => { const o = farmReady().find(x => !was.includes(x)); return o ? `,${TM_RES[o.who].n}的訂單可以交了!` : ''; };
/** 小鎮需求牌子的 HTML,各場景共用。N = farmNeeds(…);none = 什麼都不缺時說的話。牌子是 [data-n],佈告欄鈕是 [data-bd](按了呼叫 farmToBoard) */
function needBar(N, none) {
  const rdy = farmReady().length, ks = Object.keys(N).sort((a, b) => ((S.inv[a] || 0) >= N[a]) - ((S.inv[b] || 0) >= N[b]));
  return `<div class="fnl">${ks.length ? ks.slice(0, 3).map(k => { const h = S.inv[k] || 0; return `<button class="fchip${h >= N[k] ? ' ok' : ''}" data-n="${k}"><span style="font-size:32px">${ico(k)}</span>${zh(k)} ${Math.min(h, N[k])}/${N[k]}${h >= N[k] ? ' ✔' : ''}</button>`; }).join('') + (ks.length > 3 ? `<b>+${ks.length - 3}</b>` : '') : `<span class="fnone">${zh(none)}</span>`}</div><button class="btn${rdy ? ' go' : ''}" data-bd="1">📋 ${zh(rdy ? '交訂單' : '佈告欄')}${rdy ? ' ' + rdy : ''}</button>`;
}

/* ---------- 圖:全部用程式畫。正式的圖在 img/town/farm2/<代號>.webp(tools/scene_art.js 畫的),代號列在 FARM_ART;載入成功才換上,載不到就用程式畫的 ---------- */
const FARM_ART = ('plot_paddy plot_veg plot_orch plot_tea plot_new greenhouse sparrow plant_seed plant_sprout ' + ['grain', 'cane', 'palm', 'tree', 'bush', 'leaf'].flatMap(k => [`plant_${k}_2`, `plant_${k}_3`]).join(' ')
  + ' crow_pole crow_head crow_c0 crow_c1 crow_c2 crow_c3 crow_h0 crow_h1 crow_h2 crow_h3 crow_t1 crow_t2 crow_t3 g_snail g_aphid g_egg g_hop g_lady g_frog g_spider g_fruit g_bag g_fall g_leaf g_under g_trans g_comb g_bee g_wash').split(' '), FARM_OK = {};
// 手勢的 svg 裡用的圖:x、y 是左上角;還沒載入就用 old(原本的向量圖)
const farmG = (code, x, y, w, h, old) => FARM_OK[code] ? `<image href="img/town/farm2/${code}.webp" x="${x}" y="${y}" width="${w}" height="${h}"/>` : old;
const farmPic = (code, svg) => FARM_OK[code] ? `<img class="fimg" src="img/town/farm2/${code}.webp" alt="" draggable="false">` : svg;
const FA_O = 'stroke="#4a3826" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
// 作物的樣子:沒列到的都是一叢葉子(leaf);self = 直接用食材圖慢慢長大
const FARM_SHAPE = {};
Object.entries({ grain: '稻米 糯米 小麥 小米 蕎麥 芝麻 茭白筍', cane: '甘蔗 竹筍 竹筒 粽葉 玉米', palm: '椰子 香蕉', bush: '茶葉 咖啡豆 桂花 花椒 辣椒 茄子 番茄', self: '仙人掌 香菇', leaf: '鳳梨 草莓 蜜瓜' }).forEach(([s, l]) => l.split(' ').forEach(k => { FARM_SHAPE[k] = s; }));
const farmShape = k => FARM_SHAPE[k] || (zoneOf(k) === 'orch' ? 'tree' : 'leaf');
// 每種樣子的根在 (0,0),往上長
const FARM_DRAW = {
  seed: () => `<path d="M-24 4 Q0 -14 24 4Z" fill="#7a4a22" ${FA_O}/><circle cx="-6" cy="-3" r="2.6" fill="#ffe3a0"/><circle cx="6" cy="-2" r="2.6" fill="#ffe3a0"/>`,
  sprout: () => `<path d="M0 2 V-18" stroke="#4d8a2e" stroke-width="4" stroke-linecap="round"/><path d="M0 -14 Q-20 -14 -20 -30 Q-2 -30 0 -14 Q2 -32 20 -32 Q20 -15 0 -14Z" fill="#9ada6c" ${FA_O}/>`,
  grain: r => `<path d="M0 2 Q-5 -30 -22 -50 M0 2 Q-2 -34 -8 -62 M0 2 Q2 -34 9 -62 M0 2 Q6 -28 23 -48" fill="none" stroke="${r ? '#b8963a' : '#5fa83e'}" stroke-width="5" stroke-linecap="round"/>${r ? [[-24, -50, -35], [-9, -62, -12], [10, -62, 14], [25, -48, 36]].map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="5.5" ry="13" transform="rotate(${a} ${x} ${y})" fill="#f3cc58" stroke="#8a6420" stroke-width="2"/>`).join('') : ''}`,
  cane: () => `<path d="M-9 2 V-66 M9 2 V-58" stroke="#4a3826" stroke-width="13" stroke-linecap="round"/><path d="M-9 2 V-66 M9 2 V-58" stroke="#8fc45a" stroke-width="8.5" stroke-linecap="round"/><path d="M-14 -20 H-4 M-14 -42 H-4 M4 -16 H14 M4 -38 H14" stroke="#4d7a2a" stroke-width="2.5"/><path d="M-9 -60 Q-34 -66 -38 -46 Q-22 -50 -9 -60Z M9 -52 Q34 -60 38 -40 Q22 -42 9 -52Z M-9 -66 Q-8 -86 12 -84 Q6 -72 -9 -66Z" fill="#6fb04a" ${FA_O}/>`,
  palm: () => `<path d="M-6 2 Q-2 -34 4 -62 L12 -62 Q10 -30 10 2Z" fill="#b98a52" ${FA_O}/><path d="M8 -62 Q-26 -84 -44 -52 Q-18 -62 8 -62Z M8 -62 Q42 -86 58 -52 Q32 -62 8 -62Z M8 -62 Q-14 -98 -32 -84 Q-8 -78 8 -62Z M8 -62 Q30 -98 48 -84 Q24 -78 8 -62Z" fill="#6fb04a" ${FA_O}/>`,
  tree: () => `<path d="M-8 2 L-5 -36 H5 L8 2Z" fill="#a8743c" ${FA_O}/><path d="M-34 -34 q-18 -14 -4 -30 q0 -24 26 -22 q18 -12 32 4 q24 2 20 24 q10 18 -12 26 q-14 10 -30 2 q-18 8 -32 -4Z" fill="#6fb04a" ${FA_O}/><path d="M-22 -58 q6 -8 14 -4 M10 -66 q8 -4 14 4" fill="none" stroke="#a5d97c" stroke-width="4" stroke-linecap="round"/>`,
  bush: () => `<path d="M-30 2 q-12 -14 2 -26 q0 -20 20 -18 q12 -12 24 0 q18 0 16 18 q12 14 -2 26Z" fill="#4f9a4c" ${FA_O}/><path d="M-18 -18 q6 -8 12 0 M4 -28 q6 -8 12 0 M2 -8 q6 -8 12 0" fill="none" stroke="#a5d97c" stroke-width="3.5" stroke-linecap="round"/>`,
  leaf: () => `<path d="M0 2 Q-36 0 -36 -26 Q-12 -26 0 2 Q-24 -28 -12 -48 Q6 -32 0 2 Q-2 -32 16 -48 Q26 -26 0 2 Q12 -26 38 -24 Q36 0 0 2Z" fill="#7cc653" ${FA_O}/><path d="M0 0 Q-14 -16 -24 -18 M0 0 Q14 -16 26 -17 M0 -2 Q-3 -22 -8 -34 M1 -2 Q8 -22 13 -34" fill="none" stroke="#4d8a2e" stroke-width="2"/>`
};
// 一塊田的作物:w = 澆過幾次水(3 = 可以收成);大樹一棵,其他種一排三棵
function farmPlants(k, w) {
  const sh = farmShape(k), big = sh === 'tree' || sh === 'palm', xs = big ? [122] : [58, 122, 186], z = (w >= 3 ? 1 : .74) * (big ? 1.12 : 1);
  const one = w === 0 ? 'seed' : w === 1 ? 'sprout' : sh;
  const svg = one === 'self' ? '' : `<svg viewBox="0 0 244 120" width="244" height="120">${(w < 2 ? [58, 122, 186] : xs).map(x => `<g transform="translate(${x} 108) scale(${w < 2 ? 1 : z})">${FARM_DRAW[one](w >= 3)}</g>`).join('')}</svg>`;
  const at = big ? [[62, 42], [105, 62], [148, 42]] : [[40, 62], [104, 62], [168, 62]], px = one === 'self' ? (w >= 3 ? 56 : 38) : big ? 32 : 38;      // 長大後看得到真的作物
  const ic = w >= 3 || one === 'self' ? (one === 'self' ? [[58, 0], [122, 0], [186, 0]].map(([x]) => [x - px / 2, 112 - px]) : at).map(([x, y]) => `<span class="fic" style="left:${x}px;top:${y}px;font-size:${px}px">${ico(k)}</span>`).join('') : '';
  return (one === 'self' ? '' : farmPic(w < 2 ? 'plant_' + one : `plant_${sh}_${Math.min(w, 3)}`, svg)) + ic;
}
const FARM_GROUND = {
  paddy: '<rect x="3" y="3" width="238" height="178" rx="22" fill="#8a6a40" stroke="#5f4526" stroke-width="4"/><rect x="13" y="13" width="218" height="158" rx="16" fill="#8fd0e4"/><path d="M30 44 h34 M150 34 h44 M94 70 h30 M40 128 h26 M170 122 h34 M100 150 h40" stroke="#dff5fb" stroke-width="5" stroke-linecap="round"/>',
  veg: '<rect x="3" y="3" width="238" height="178" rx="22" fill="#a8743c" stroke="#6b4520" stroke-width="4"/><path d="M16 52 q26 -14 53 0 t53 0 t53 0 t53 0 M16 90 q26 -14 53 0 t53 0 t53 0 t53 0 M16 128 q26 -14 53 0 t53 0 t53 0 t53 0" fill="none" stroke="#8a5a2a" stroke-width="9" stroke-linecap="round"/>',
  orch: '<rect x="3" y="3" width="238" height="178" rx="22" fill="#9ad06a" stroke="#4d8a2e" stroke-width="4"/><ellipse cx="122" cy="110" rx="66" ry="17" fill="#a8743c"/><path d="M26 40 l5 -10 l5 10 M200 48 l5 -10 l5 10 M34 140 l5 -10 l5 10 M206 136 l5 -10 l5 10" fill="none" stroke="#4d8a2e" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
  tea: '<rect x="3" y="3" width="238" height="178" rx="22" fill="#6fae62" stroke="#2f6a30" stroke-width="4"/><path d="M8 60 Q122 26 236 60 M8 104 Q122 70 236 104 M8 148 Q122 114 236 148" fill="none" stroke="#4a8a48" stroke-width="12"/><path d="M8 70 Q122 36 236 70 M8 114 Q122 80 236 114" fill="none" stroke="#8cc77c" stroke-width="4"/>'
};
// 麻雀:栗褐色的頭頂、白臉頰上有黑斑、黑喉嚨
const SPARROW = `<svg viewBox="0 0 88 88" width="88" height="88"><path d="M10 58 L30 50 L32 60Z" fill="#7a5230" ${FA_O}/><path d="M36 76 v8 M46 76 v8" stroke="#c98a5a" stroke-width="3" stroke-linecap="round"/><ellipse cx="42" cy="58" rx="22" ry="19" fill="#efe2cc" ${FA_O}/><path d="M24 54 Q34 38 52 50 Q46 68 28 66Z" fill="#a8703c" ${FA_O}/><path d="M32 54 l8 8 M39 50 l7 8" stroke="#5a3a1c" stroke-width="3" stroke-linecap="round"/><circle cx="58" cy="34" r="17" fill="#fffaf0" ${FA_O}/><path d="M41 32 Q42 16 58 17 Q73 18 75 32 Q58 24 41 32Z" fill="#9a5630" ${FA_O}/><ellipse cx="54" cy="39" rx="4.5" ry="4" fill="#33241a"/><circle cx="65" cy="31" r="2.8" fill="#33241a"/><path d="M74 33 L84 37 L74 40Z" fill="#4a3826"/><path d="M64 47 q6 -1 9 -5 q1 9 -7 9Z" fill="#33241a"/></svg>`;
function farmScene(ph, se = 0, wet = false) {
  const N = ph === 'night', sky = wet && !N ? ['#8fa3b4', '#d3dde2'] : { morning: ['#ffe3c8', '#bfe8f5'], day: ['#8fd3f5', '#e4f6fb'], dusk: ['#f7a87a', '#ffe0b0'], night: ['#1f2f5f', '#4a6a9a'] }[ph], g = N ? ['#4f7f5a', '#6a9070', '#3f6b4c'] : [['#a8d878', '#c4e69a', '#8cc864'], ['#94cf68', '#aedd84', '#74b850'], ['#d9cd78', '#ecc27a', '#b9b45c'], ['#c3d6a8', '#dfe9e0', '#a3bf8c']][se], tr = N ? ['#40694e', '#40694e', '#6a6a4a', '#55705f'][se] : ['#ffc4d6', '#5da24a', '#e58a45', '#a9bda0'][se];
  return `<svg viewBox="0 0 1024 768" width="1024" height="768"><defs><linearGradient id="fsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs><rect width="1024" height="300" fill="url(#fsky)"/>
    ${wet ? `<path d="M180 44 q4 -18 24 -14 q12 -18 30 -4 q22 -4 22 18Z M420 38 q4 -14 20 -10 q10 -16 26 -4 q18 -2 18 14Z M620 46 q4 -18 24 -14 q12 -18 30 -4 q22 -4 22 18Z" fill="${N ? '#5a6a86' : '#f0f4f6'}"/>` : N ? '<circle cx="640" cy="34" r="20" fill="#fff3c4"/>' + [[180, 30], [330, 20], [470, 44], [760, 26], [840, 46]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#fff"/>`).join('') : '<circle cx="640" cy="34" r="22" fill="#ffe27a"/><path d="M180 44 q4 -18 24 -14 q12 -18 30 -4 q22 -4 22 18Z M420 38 q4 -14 20 -10 q10 -16 26 -4 q18 -2 18 14Z" fill="#fff" opacity=".85"/>'}
    <path d="M0 150 Q160 70 330 140 T680 128 T1024 140 V320 H0Z" fill="${g[1]}"/>${[[60, 150], [128, 138], [900, 146], [968, 154]].map(([x, y]) => `<path d="M${x} ${y} v26" stroke="#8a5a2a" stroke-width="7" stroke-linecap="round"/><circle cx="${x}" cy="${y - 12}" r="24" fill="${tr}" ${FA_O}/>`).join('')}<path d="M0 184 Q260 150 512 176 T1024 168 V768 H0Z" fill="${g[0]}"/><path d="M0 692 Q256 672 512 690 T1024 684 V768 H0Z" fill="${g[2]}"/>
    <path d="M20 736 H380 M644 736 H1004 M20 754 H380 M644 754 H1004" stroke="#c79a66" stroke-width="7" stroke-linecap="round"/><path d="${[40, 120, 200, 280, 360, 664, 744, 824, 904, 984].map(x => `M${x} 722 V766`).join(' ')}" stroke="#a8743c" stroke-width="9" stroke-linecap="round"/>
    ${[[80, '#ff8aa8'], [160, '#ffd54f'], [240, '#fff'], [320, '#c58af0'], [704, '#ff9d5c'], [784, '#fff'], [864, '#ff8aa8'], [944, '#ffd54f']].map(([x, c]) => `<path d="M${x} 726 v-14" stroke="#4d8a2e" stroke-width="3"/><circle cx="${x}" cy="710" r="7" fill="${c}" stroke="#4a3826" stroke-width="1.5"/><circle cx="${x}" cy="710" r="2.5" fill="#e8960a"/>`).join('')}
    <ellipse cx="512" cy="764" rx="92" ry="22" fill="#e8cf9a" ${FA_O}/></svg>`;
}

/* ---------- 畫面 ---------- */
const SPARROW_SAY = '麻雀最愛吃穀子,會飛到田裡偷吃。點一點把牠們趕走,也可以請稻草人來守著';
const FARM_HELP = '點空地種東西,口渴了就澆水,澆三次就長大。手指在田上滑過去,可以一次澆很多塊田,也可以一次收成。上面的牌子寫著小鎮現在需要的作物。';
const FARM_X = [12, 264, 516, 768], FARM_Y = [224, 414];      // 各田左上角;和 style.css .fgrid 的格線一致(麻雀、水滴用)
const FM_GLASS = `<svg class="fgls" viewBox="0 0 244 184" width="244" height="184"><path d="M10 170 V52 L122 8 L234 52 V170Z" fill="#dff5ff" fill-opacity=".32" stroke="#fff" stroke-width="7" stroke-linejoin="round"/><path d="M10 52 H234 M84 23 V170 M160 23 V170" stroke="#fff" stroke-width="4"/><path d="M26 74 L56 58 M26 96 L70 72" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/><path d="M10 170 V52 L122 8 L234 52 V170Z" fill="none" stroke="#4a3826" stroke-width="2"/></svg>`;
const FM_FLAG = `<svg viewBox="0 0 244 184" width="244" height="184"><rect x="3" y="3" width="238" height="178" rx="22" fill="#b7cf86" stroke="#7f9a55" stroke-width="4" stroke-dasharray="14 10"/><path d="M30 60 l6 -13 l6 13 M196 52 l6 -13 l6 13 M44 142 l6 -13 l6 13 M190 148 l6 -13 l6 13" fill="none" stroke="#5f8a3a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="70" cy="96" rx="20" ry="12" fill="#c9c3b4" ${FA_O}/><path d="M122 122 V34" stroke="#8a5a2a" stroke-width="6" stroke-linecap="round"/><path d="M125 36 L170 50 L125 66Z" fill="#ff9d5c" ${FA_O}/></svg>`;
const FM_STRAW = '<svg class="fmul" viewBox="0 0 244 184" width="244" height="184"><path d="' + Array.from({ length: 26 }, (_, i) => `M${18 + i * 37 % 186} ${104 + i * 23 % 60} l${22 - i % 3 * 5} ${i % 2 ? 9 : -8}`).join(' ') + '" stroke="#e8c566" stroke-width="6" stroke-linecap="round"/></svg>';      // 鋪好的稻草
let FM_PG = 0;      // 現在看第幾頁田
// 從農場回小鎮並打開佈告欄;小鎮有歡迎對話或新的一天的日報要先看時,只回小鎮
function farmToBoard() {
  const T = S.town, open = T && T.intro && T.day === gDay(); town();
  const b = open && document.querySelector('#tbar .btn'); if (b) b.click();
}
function farm2() {
  const C = GROW.farm, e = S.eels[S.active], key = S.active === 'a' ? 'eelA' : 'eelB';
  let first = false;
  if (!S.farm) { S.farm = { plots: Array(8).fill(null) }; Object.keys(C.first).forEach(k => invAdd(k, C.first[k])); first = true; }
  const data = fmData(); snDay('farm'); save();
  const now = () => Date.now(), ph = todPhase(), on = fmOn;
  FM_PG = Math.min(FM_PG, fmPages() - 1);
  let mode = null;      // 'comp' = 正在撒堆肥,'gh' = 正在選溫室的位置,'mulch' = 正在鋪稻草
  const birds = () => on('season');      // 稻草人、麻雀:農場 2 級開放
  const sc = screen('fms fmf', `<div class="fbg"></div><div class="frain" hidden></div><div class="say">${zh(FARM_HELP)}${skLv(C.skill) ? `<div>🏅 ${zh(C.skill + '讓等待縮短了')}<b class="fpct">${pct(skLv(C.skill))}%</b></div>` : ''}</div>
    <div class="eelw wiggle feel">${eelSVG(S.active, e.outfit, 84)}</div><div id="fneed"></div><div id="fpg"></div><div id="plots" class="fgrid"></div><div id="ftl" class="ftl"></div><div id="ftr" class="ftl r"></div><div id="fmode" hidden></div><div id="sps"></div>`, 'backgrounds/home_day.jpg');
  const old = sc.querySelector('.bgimg'); if (old) old.remove();      // 農場自己畫背景;傳照片只是不讓 screen() 多畫一次場景(和小鎮地圖一樣)
  const $ = s => sc.querySelector(s), box = $('#plots'), need = $('#fneed'), bg = $('.fbg');
  const load = c => FARM_OK[c] || upg(`town/farm2/${c}.webp`, () => { FARM_OK[c] = 1; if (!ready) return; clearTimeout(load.t); load.t = setTimeout(() => { if (sc.isConnected) render(); }, 60); });      // 一次載好幾張,等一下再一起畫
  let ready = false; const bgCode = () => `farm_bg_${on('season') ? seasonNow().i : 0}_${ph}`; FARM_ART.concat(bgCode()).forEach(load);      // 背景只載現在這一季、這個時間的
  saWatch(sc, 'farm');
  const paint = (el, h) => { if (el._h !== h) { el._h = h; el.innerHTML = h; } };
  const at = i => i - FM_PG * 8;      // 田的編號 → 畫面上第幾格
  function view(i) {
    const p = data.plots[i], j = at(i), Z = ZONES[i % 4], ga = `grid-area:${2 + (j >> 2)}/${1 + j % 4}`;
    if (!fmOpen(i)) return `<div class="plot flock" data-i="${i}" role="button" tabindex="0" style="${ga}"><div class="pg">${farmPic('plot_new', FM_FLAG)}</div><div class="pbtn">🚩 ${zh('開墾')} ${fmLandCost(i)} ${zh('元')}</div></div>`;
    let st = '', arid = fmArid(), pill = '🌱 ' + zh('種[ㄓㄨㄥˋ]東西'), mid = '', bee = '';
    if (p) {
      const ripe = fmRipe(p), thirsty = fmDry(i), slow = !ripe && fmSlow(i, p.k), bug = fmBug(i); st = (ripe ? ' ready' : thirsty ? ' thirsty' : '') + (thirsty && !p.mu && arid ? ' crack' : '');
      pill = ripe ? '🧺 ' + zh('收成') : bug ? '🔍 ' + zh('有害蟲') : thirsty ? C.actIcon + ' ' + zh(C.act) : `⏳ <span class="cd" data-end="${p.last + fmIvl(i, p.k)}"></span>`;      // 倒數的字由 render 另外填,格子本身不用每秒重建
      mid = `<div class="pcrop">${farmPlants(p.k, Math.min(p.w, 3))}</div><div class="pname">${zh(p.k)}${ripe ? on('star') ? `<span class="fstar">${'★'.repeat(fmStars(i))}</span>` : '' : `<span class="pdot">${[0, 1, 2].map(n => `<i${n < p.w ? ' class="on"' : ''}></i>`).join('')}</span>${slow || p.thin ? '🐢' : ''}`}</div>`; if (p.mu) mid = FM_STRAW + mid; if (p.bug) mid += `<div class="fbug">${fmPest(i)[1]}</div>`;
      if (p.bee || fmFlower(i)) bee = `<div class="fblo">${p.bee ? '🐝' : '🌼🌼🌼'}</div>`;
    }
    const s = on('soil') ? fmSoil(i) : null, soil = s ? `<div class="fsoil${s.c ? ' c' : ''}">${[0, 1, 2, 3].map(n => `<i${n < s.f ? ' class="on"' : ''}></i>`).join('')}</div>` : '';
    return `<div class="plot z-${Z.id}${st}${(data.tool.canal || {})[i >> 2] ? ' can' : ''}" data-i="${i}" role="button" tabindex="0" style="${ga}"><div class="pg">${farmPic('plot_' + Z.id, `<svg viewBox="0 0 244 184" width="244" height="184">${FARM_GROUND[Z.id]}</svg>`)}</div>${mid}${fmGH(i) ? farmPic('greenhouse', FM_GLASS).replace('"fimg"', '"fimg fgls"') : ''}${bee}${soil}<div class="pbtn">${pill}</div></div>`;
  }
  // 最下面一列:稻草人;還沒開放時,改成現在的任務(剛開始只要看這一件事)
  function goal() {
    const t = snList('farm', 1)[0], D = data; if (!t) return '';
    const ok = snReady(D, t); return `<div class="fgoal${ok ? ' ok' : ''}" data-goal="1" role="button" tabindex="0" style="grid-area:4/1/5/5">🎯 <b>${zh(t.n)}</b><span>${snGot(D, t)}/${t.g}</span>${ok ? `<em>🎁 ${zh('領獎')}</em>` : ''}</div>`;
  }
  const zoneBar = () => ZONES.map((Z, c) => `<div class="fsign" style="grid-area:1/${c + 1}">${birds() && data.crow.z === Z.id ? `<i class="fsc${fmFresh() ? '' : ' old'}">${fmCrowSVG(data.crow)}</i>` : ''}${Z.ic} ${zh(Z.n)}</div>`).concat(birds() ? fmCareCells() : [goal()]);
  /* 下面兩排小牌子:等級到了、買了,才會出現 */
  const tile = (id, ic, l, hot, n) => `<button class="ftile${hot ? ' hot' : ''}${mode === id ? ' on' : ''}" data-t="${id}"><span>${ic}</span><small>${zh(l)}</small>${n ? `<b>${n}</b>` : ''}</button>`;
  function tiles() {
    const T = data.tool, SE = seasonNow(), W = weatherNow(), rn = snReadyN('farm'), fest = on('season') && !fmFestDone() && fmFestN() >= FM_FEST;
    paint($('#ftl'), tile('lv', '🏅', data.lv + ' 級') + (on('season') ? tile('season', W.rain ? '🌧️' : SE.ic, SE.n, fest) : '') + (on('soil') ? tile('comp', '🟤', '堆肥', fmBinReady(), T.comp || 0) : '')
      + (T.bee ? tile('bee', '🐝', '蜜蜂', fmAll().some(fmFlower)) : '') + (T.trans ? tile('trans', '🚜', '插秧') : '') + (T.comb ? tile('comb', saIc('harvester', '🌾'), '收割', fmGold().length > 1) : ''));
    paint($('#ftr'), (birds() ? tile('task', '🎯', '任務', rn, rn) : '') + (on('season') ? tile('book', '📖', '圖鑑') + tile('seed', '🌱', '種子攤') : '') + (on('star') ? tile('mk', '⛺', '市集', !!fmCust() && fmGoods().length > 0) : '') + (on('bug') ? tile('shed', '🔨', '蓋東西') : ''));
    const P = fmPages(); paint($('#fpg'), P > 1 ? Array.from({ length: P }, (_, i) => `<button class="${i === FM_PG ? 'on' : ''}${data.plots.slice(i * 8, i * 8 + 8).some(fmRipe) ? ' rdy' : ''}" data-p="${i}" aria-label="${i + 1}">${i + 1}</button>`).join('') : '');
    paint($('#fmode'), mode ? `<span>${zh(mode === 'comp' ? `點一塊田,把堆肥撒進去。還有 ${T.comp || 0} 份` : mode === 'mulch' ? `點一塊種[ㄓㄨㄥˋ]了東西的田,鋪上稻草。還有 ${T.straw || 0} 份` : '點一塊菜園或果園,在上面蓋溫室')}</span><button class="btn go" data-x="1">${zh('好了')}</button>` : ''); $('#fmode').hidden = !mode;
  }
  // 只換掉內容有變的格子:田和木牌不會每秒整片重建(iPad 上會一直閃);倒數只改 .cd 的字
  function render() {
    const h = zoneBar().concat([0, 1, 2, 3, 4, 5, 6, 7].map(j => view(FM_PG * 8 + j)));
    if (box.children.length !== h.length) { box.innerHTML = h.join(''); [...box.children].forEach((c, i) => { c._h = h[i]; }); }
    else h.forEach((x, i) => { const c = box.children[i]; if (c._h !== x) { c.outerHTML = x; box.children[i]._h = x; } });
    box.querySelectorAll('.cd').forEach(s => { s.textContent = mmss(s.dataset.end - now()); });
    const wet = on('season') && weatherNow().rain; $('.frain').hidden = !wet;
    paint(need, needBar(farmNeeds(), '小鎮現在不缺農作物,種[ㄓㄨㄥˋ]你喜歡的吧!')); sc.classList.toggle('arid', fmArid()); sc.classList.toggle('wet', wet); load(bgCode()); paint(bg, farmPic(bgCode(), farmScene(ph, on('season') ? seasonNow().i : 0, wet))); tiles();
  }
  const isOn = () => sc.isConnected && stage.contains(sc);
  // 升級:先把這次的結果說完,再開升級視窗
  const ups = L => { if (L && L.length) { save(); setTimeout(() => { if (isOn()) snLvShow('farm', L, () => { if (isOn()) render(); }); }, 900); } };
  const API = { sc, key, render, ups, isOn, page: p => { FM_PG = p; render(); }, mode: m => { mode = m; render(); }, bird: i => { sparrowGo(); sparrowCome(i); } };
  function picker(i) {
    const Z = ZONES[i % 4], N = farmNeeds(), fit = k => zoneOf(k) === Z.id, lack = k => (N[k] || 0) > (S.inv[k] || 0), sd = S.seed || {};      // 市場買的種子(S.seed)也能種
    const good = k => on('season') && !!FM_SE[k] && fmIn(k), so = on('soil') ? fmSoil(i) : null, dryNow = fmArid();
    const items = [...new Set(Object.keys(S.inv).concat(Object.keys(sd)))].filter(k => fmCan(k) && C.ok(k)).sort((a, b) => fit(b) - fit(a) || lack(b) - lack(a) || good(b) - good(a));      // 這塊田能種的排前面,小鎮缺的再往前,再來是當季的
    const tag = k => !fit(k) ? '' : (N[k] ? ` <small class="fwant">📋 ${zh('小鎮要 ' + N[k] + ' 個')}</small>` : '') + (on('season') && FM_SE[k] ? fmGH(i) ? '' : fmIn(k) ? ` <small class="fsea">${seasonNow().ic} ${zh('當季')}</small>` : ` <small class="fslow">🐢 ${zh('長得慢')}</small>` : '') + (dryNow && FM_TOUGH.includes(k) ? ` <small class="fsea">💧 ${zh('省水')}</small>` : '') + (so && FM_BEAN.includes(k) ? ` <small class="fsea">${zh('地力變好')}</small>` : so && so.k === k ? ` <small class="fslow">${zh('地力會變少')}</small>` : '');
    const rows = items.map(k => `<div class="row"><span style="font-size:40px">${ico(k)}</span>${zh(k)}${(S.inv[k] || 0) > 0 ? ' x' + S.inv[k] : ''}${(sd[k] || 0) > 0 ? ' 🌱' + zh('種子') + ' x' + sd[k] : ''}${tag(k)}${fit(k) ? `<button class="btn go" data-k="${k}">${zh('種')}</button>` : `<button class="btn" data-w="${k}" style="opacity:.5">${zh('要種在' + ZONES.find(z => z.id === zoneOf(k)).n)}</button>`}</div>`).join('');
    const o = overlay('種什麼?', `<div style="margin-bottom:8px">${Z.ic} ${zh('這是' + Z.n + ':' + Z.why)}</div>` + (items.some(fit) ? '' : `<div class="row">${zh('還沒有能種在' + Z.n + '的作物,' + (on('season') ? '到種子攤看看,或' : '') + '出門冒險就會得到!')}</div>`) + rows);
    if (on('season')) o.querySelector('.pf').prepend(btn('🌱 種子攤', 0, 0, () => { o.remove(); fmSeedStall(API); }, 'ok'));
    o.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { const Z2 = ZONES.find(z => z.id === zoneOf(b.dataset.w)); SND.soft(); say(b.dataset.w + '要種在' + Z2.n + '。' + Z2.why, 'guide'); });
    o.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k, page = dryNow && FM_TOUGH.includes(k) ? 'tough' : so && so.k && so.k !== k ? 'rot' : ''; if (!fmPlant(i, k)) return; save(); SND.pop(); o.remove(); render(); if (page && fmTeach(API, page)) return; toast(C.start(k)); say(C.startSay(k), key); });
  }
  const fx = (i, set) => { if (at(i) >= 0 && at(i) < 8) burst(FARM_X[i % 4] + 122, FARM_Y[at(i) >> 2] + 70, set); };
  function reap(i) { const r = fmReap(i); add(e, 'mood', 3); save(); render(); fx(i, r.star > 2 ? ['⭐', '⭐', '✨'] : ['✨', '⭐', '🧺']); return r; }
  function water(i) { const L = fmWaterRow(i); save(); render(); L.forEach(j => fx(j, ['💧'])); return L; }
  /* 滑過去一次澆水、收成:手指移動超過 14px 才算滑,平常點一下還是照舊 */
  let sw = null, swiped = false;
  const plotAt = (x, y) => { const el = document.elementFromPoint(x, y), p = el && el.closest('.fgrid .plot'); return p ? +p.dataset.i : -1; };
  function sweep(x, y) {
    const i = plotAt(x, y); if (i < 0 || sw.hit.has(i) || mode || !fmOpen(i)) return; sw.hit.add(i);
    if (fmRipe(data.plots[i])) { const r = reap(i); sw.got[r.k] = (sw.got[r.k] || 0) + r.n; sw.up.push(...r.up); SND.ok(); } else if (fmDry(i)) { sw.wet += water(i).length; SND.pop(); }
  }
  box.onpointerdown = ev => { swiped = false; if (!sw || ev.isPrimary) sw = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, on: 0, hit: new Set(), got: {}, wet: 0, up: [], was: farmReady() }; };
  box.onpointermove = ev => {
    if (!sw || ev.pointerId !== sw.id) return;
    if (!sw.on) {
      if (ev.pointerType === 'mouse' && !ev.buttons) { sw = null; return; }
      if (Math.hypot(ev.clientX - sw.x, ev.clientY - sw.y) < 14) return;
      sw.on = 1; swiped = true; try { box.setPointerCapture(ev.pointerId); } catch (err) { }      // 格子收成後會換成新的元素,由外框接住手指才不會斷
      sweep(sw.x, sw.y);
    }
    sweep(ev.clientX, ev.clientY);
  };
  box.onpointerup = box.onpointercancel = ev => {
    if (!sw || ev.pointerId !== sw.id) return; const w = sw; sw = null; if (!w.on) return;
    const g = Object.entries(w.got).map(([k, n]) => `${n} 個${k}`).join('、'), t = [w.wet ? `澆了 ${w.wet} 塊田` : '', g ? '收成了 ' + g : ''].filter(Boolean).join(','); if (!t) return;
    const m = t + (g ? orderMsg(w.was) : ''); toast(m, 2600); say(m, key); ups(w.up);
  };
  function land(i) {
    const c = fmLandCost(i), Z = ZONES[i % 4], o = overlay('🚩 開墾' + Z.n + '?', `<div class="row">${zh(`付 ${c} 元,這塊地就變成${Z.n},可以多種[ㄓㄨㄥˋ]一種作物。`)}</div><div class="row">${zh(`口袋裡有 ${wallet().twd} 元`)}</div>`, null, '先不要');
    o.querySelector('.pf').prepend(btn('開墾', 0, 0, () => { if (!fmLand(i)) { SND.soft(); toast('錢不夠,交訂單就能賺到'); return; } o.remove(); SND.ok(); render(); fx(i, ['✨', '🌱']); toast('多了一塊' + Z.n + '!'); say('多了一塊' + Z.n, key); }, 'ok'));
  }
  function useMode(i) {
    if (!fmOpen(i)) { SND.soft(); return; }
    if (mode === 'mulch') { if (!fmMulch(i)) { SND.soft(); toast(ZONES[i % 4].id === 'paddy' ? '水田裡要留著水,不用鋪稻草' : !data.plots[i] ? '先種東西,再鋪稻草' : '這塊田已經鋪好稻草了'); return; } SND.pop(); if (!(data.tool.straw > 0)) mode = null; render(); fx(i, ['🌾', '🌾']); if (!fmTeach(API, 'mulch')) toast('鋪好稻草,泥土比較不容易乾'); return; }
    if (mode === 'gh') { if (!fmGreen(i)) { SND.soft(); toast(fmGH(i) ? '這裡已經有溫室了' : ['veg', 'orch'].includes(ZONES[i % 4].id) ? '錢不夠,再存一存' : '溫室要蓋在菜園或果園'); return; } mode = null; SND.ok(); render(); fx(i, ['✨', '🏡']); toast('溫室蓋好了!', 2200); say('溫室蓋好了,每一季的作物都長得一樣快', key); return; }
    if (!fmCompost(i)) { SND.soft(); toast('這塊田已經加過堆肥了'); return; } SND.pop(); if (!(data.tool.comp > 0)) mode = null; render(); fx(i, ['✨', '🌱']); toast('撒好堆肥,地力加滿了!');
  }
  const openTask = () => snTaskPanel('farm', u => { render(); if (u.length) snLvShow('farm', u, () => { if (isOn()) render(); }); });
  box.onclick = ev => {
    if (swiped) { swiped = false; return; }
    if (ev.target.closest('.fgoal')) {
      const t = snList('farm', 1)[0], r = t && snClaim('farm', t.id); if (!r) { SND.pop(); if (t) say(t.n, 'guide'); return; }
      SND.ok(); toast('任務完成!' + (r.net ? `得到 ${r.net} 元,` : '') + '太棒了', 2000); render(); if (r.up.length) ups(r.up); else { const x = snList('farm', 1)[0]; if (x) say('任務完成!接下來,' + x.n, 'guide'); } return;
    }
    const z = ev.target.closest('.scz'); if (z) { SND.pop(); if (mode) { mode = null; render(); } fmCareGo(API, z.dataset.care); return; }
    const el = ev.target.closest('.plot'); if (!el) return; const i = +el.dataset.i, p = data.plots[i];
    if (mode) { useMode(i); return; }
    if (!fmOpen(i)) { SND.pop(); land(i); return; }
    if (!p) { picker(i); return; }
    if (fmRipe(p)) {
      const was = farmReady(), r = reap(i), m = (r.nw ? ',圖鑑多了一種' : '') + (r.soil < 0 && fmSoil(i).f <= 1 ? ',地力變少了,換一種作物吧' : '') + orderMsg(was); SND.ok(); toast(`收成了!${on('star') ? '★'.repeat(r.star) + ' ' : ''}得到 ${r.n} 個${r.k}` + m, 2400); say(`收成了,得到${r.n}個${r.k}` + m, key); ups(r.up); return;
    }
    if (fmBug(i)) { SND.pop(); fmPestGo(API, i); return; }
    if (!fmDry(i)) { SND.soft(); toast(C.tired + mmss(fmIvl(i, p.k) - (now() - p.last)) + ' 後再來'); return; }
    const L = water(i), newBug = L.find(fmBug); SND.pop(); tone(900, .1, 'sine', .08);
    if (newBug != null) { const t = `${ZONES[newBug % 4].n}有${fmPest(newBug)[0]}!點那塊田去處理`; toast(t, 2600); say(t, 'guide'); return; }
    if (p.thin) { const t = '水池的水不夠了,從遠遠的地方提水來澆,會長得慢一點'; toast(t, 2600); say(t, 'guide'); return; }
    if (L.length > 1) { const m = `水圳的水流過來了,一次澆了 ${L.length} 塊田`; toast(m); say(m, key); return; }
    if (fmRipe(p)) { SND.ok(); toast(C.grown(p.k), 2000); say(C.grownSay(p.k), key); } else { toast(C.done); say(C.doneSay, key); }
  };
  need.onclick = ev => {
    if (ev.target.closest('[data-bd]')) { SND.pop(); farmToBoard(); return; }
    const c = ev.target.closest('[data-n]'); if (!c) return; SND.pop(); const k = c.dataset.n, Z = ZONES.find(z => z.id === zoneOf(k)), i = fmAll().find(j => !data.plots[j] && ZONES[j % 4].id === Z.id);
    const mine = data.plots.filter(p => p && p.k === k); if (mine.length) { toast(k + (mine.some(fmRipe) ? '可以收成了!' : '正在田裡長大')); return; }
    if (!fmCan(k)) { toast(k === '小麥' && !S.factory ? '加工坊會送你小麥,先去加工坊看看吧!' : '手上沒有' + k + ',按「旅行去!」就會得到!', 2400); return; }      // 第一次進加工坊送 2 袋小麥(ranch.js factory)
    if (i == null) { toast(Z.n + '種[ㄓㄨㄥˋ]滿了,收成以後再種[ㄓㄨㄥˋ]'); return; }
    FM_PG = i >> 3; render(); picker(i);
  };
  $('#fpg').onclick = ev => { const b = ev.target.closest('[data-p]'); if (!b) return; SND.pop(); if (sp) sparrowGo(); FM_PG = +b.dataset.p; render(); };
  $('#fmode').onclick = ev => { if (ev.target.closest('[data-x]')) { SND.pop(); mode = null; render(); } };
  const GO = { lv: () => snLvPanel('farm'), season: () => fmSeason(API), comp: () => fmCompPanel(API), bee: () => fmBeeGo(API), trans: () => fmTransGo(API), comb: () => fmCombGo(API), task: openTask, book: () => fmBook(), seed: () => fmSeedStall(API), mk: () => fmMarket(API), shed: () => fmShed(API) };
  $('#ftl').onclick = $('#ftr').onclick = ev => { const b = ev.target.closest('[data-t]'); if (!b) return; SND.pop(); if (mode) { mode = null; render(); } GO[b.dataset.t](); };
  /* 麻雀:偶爾飛來,最愛稻子和麥子(一次來 3 隻)。稻草人守著的田:稻草人跳出來揮手,麻雀嚇跑;看膩了就不怕,還會站到帽子上。
     沒人趕的話,12 秒後偷吃一點(長大多等 30 秒,不會損失作物)。溫室飛不進去 */
  let sp = null;
  const spLayer = $('#sps');
  const fly = el => { el.style.pointerEvents = 'none'; el.style.transition = 'transform .8s ease-in,opacity .8s'; el.style.transform = 'translate(260px,-220px) scale(.6)'; el.style.opacity = 0; setTimeout(() => el.remove(), 850); };
  function sparrowGo() { if (!sp) return; const s = sp; sp = null; clearTimeout(s.t); clearTimeout(s.t2); s.els.forEach(el => { if (el.isConnected) fly(el); }); if (s.crow) setTimeout(() => s.crow.remove(), 900); }
  function sparrowTick() {
    if (sp || mode || !birds() || document.hidden || sc.querySelector('.overlay') || Math.random() > .025) return;
    const live = data.plots.map((p, i) => p && p.w < C.stages && at(i) >= 0 && at(i) < 8 && !fmGH(i) ? i : -1).filter(i => i >= 0); if (!live.length) return;
    const gr = live.filter(i => FM_GRAIN.includes(data.plots[i].k)); sparrowCome(rand(gr.length && Math.random() < .7 ? gr : live));
  }
  function sparrowCome(i) {
    const n = FM_GRAIN.includes(data.plots[i].k) ? 3 : 1, g = fmGuard(i), ok = g && fmFresh(), x = FARM_X[i % 4], y = FARM_Y[at(i) >> 2]; let left = n;
    const S1 = sp = { els: [], t: 0, t2: 0, crow: null };
    if (g) { const c = document.createElement('div'); c.className = 'fcrow' + (ok ? ' go' : ''); c.style.cssText = `left:${x + 4}px;top:${y + 20}px`; c.innerHTML = fmCrowSVG(data.crow); spLayer.appendChild(c); S1.crow = c; }
    for (let j = 0; j < n; j++) {
      const el = document.createElement('div'); el.className = 'fsp'; el.innerHTML = farmPic('sparrow', SPARROW); el.style.left = x + (g && !ok && !j ? 8 : 150 - j * 62) + 'px'; el.style.top = y + (g && !ok && !j ? -44 : -18 + j % 2 * 34) + 'px'; if (ok) el.style.pointerEvents = 'none';      // 會自己飛走的不擋田
      spLayer.appendChild(el); S1.els.push(el); requestAnimationFrame(() => requestAnimationFrame(() => { el.style.transform = 'none'; }));
      el.onpointerdown = () => { if (sp !== S1) return; SND.pop(); fly(el); if (--left) return; snAdd('farm', 'scare'); save(); SND.ok(); toast('趕走麻雀了!'); sparrowGo(); };
    }
    if (!data.spSeen) { data.spSeen = 1; save(); say(SPARROW_SAY, 'guide'); }
    if (ok) { S1.t = setTimeout(() => { SND.ok(); toast('稻草人揮揮手,麻雀嚇跑了!'); sparrowGo(); }, 2200); return; }
    if (g) S1.t2 = setTimeout(() => { const t = '麻雀看膩了,一點都不怕稻草人。幫稻草人換個位置或換裝吧'; toast(t, 3200); say(t, 'guide'); }, 900);
    S1.t = setTimeout(() => { const p = data.plots[i]; if (p) { p.last += 30000; save(); } toast('麻雀偷吃了一點,要多等一下'); SND.soft(); sparrowGo(); render(); }, 12000);
  }
  backBtn(sc, () => town());
  const wet0 = fmRain(); if (wet0) save(); ready = true; render();
  const iv = setInterval(() => { if (fmRain()) save(); render(); sparrowTick(); }, 1000);
  cleanup = () => { clearInterval(iv); if (sp) { clearTimeout(sp.t); clearTimeout(sp.t2); } };
  if (wet0) toast(`下雨了!雨水幫你澆了 ${wet0} 塊田`, 2600);
  say(first ? C.firstSay : wet0 ? '下雨了,雨水幫你澆好田了' : C.welcome, key);
}
farm = function () { farm2(); };
