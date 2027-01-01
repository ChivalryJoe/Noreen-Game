'use strict';
/* ===== 試玩頁的圖(共用):按鈕圖示、東西、動物、居民、花園鰻、飾品 =====
   畫風還沒選定,所以圖只放在 art.js 和 art_ranch.js、art_farm.js、art_town.js、art_clinic.js;選好以後只換這幾支。
   全部是回傳 SVG 字串的函式;INK 是外框色。 */
const INK = '#4a3826';
const svg = (w, h, s, sw = 2.6) => `<svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" style="display:block;overflow:visible"><g fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round">${s}</g></svg>`;
let ART_ID = 0; const aid = () => 'a' + (++ART_ID);

/* ---------- 按鈕圖示 ---------- */
const ICN = {
  x: svg(24, 24, '<path d="M6 6 L18 18 M18 6 L6 18"/>', 4), next: svg(24, 24, '<path d="M8 5 L17 12 L8 19Z" fill="#f4b942"/>'), back: svg(24, 24, '<path d="M14 5 L7 12 L14 19"/>', 4), ok: svg(24, 24, '<path d="M4 13 L10 19 L20 6" stroke="#3f9a5a"/>', 4.5),
  home: svg(32, 32, '<path d="M4 16 L16 5 L28 16" /><path d="M7 14 V27 H25 V14 L16 6Z" fill="#ffe0a0"/><path d="M13 27 V19 H19 V27Z" fill="#d6865c"/>'), coin: svg(32, 32, '<circle cx="16" cy="16" r="12" fill="#ffd24d"/><circle cx="16" cy="16" r="7.5" fill="#ffe48a" stroke-width="2"/>'),
  bag: svg(32, 32, '<path d="M11 11 Q11 4 16 4 Q21 4 21 11"/><path d="M6 11 H26 L28 28 H4Z" fill="#e8a868"/><path d="M4.8 20 H27" stroke-width="2"/><circle cx="16" cy="20" r="2.6" fill="#ffe48a"/>'), moon: svg(32, 32, '<path d="M20 4 A12.5 12.5 0 1 0 28 21 A10 10 0 0 1 20 4Z" fill="#ffe48a"/>'),
  snd: svg(32, 32, '<path d="M5 12 H11 L18 6 V26 L11 20 H5Z" fill="#9fd8a8"/><path d="M22 12 q3 4 0 8 M25.5 9 q6 7 0 14"/>'), mute: svg(32, 32, '<path d="M5 12 H11 L18 6 V26 L11 20 H5Z" fill="#d8d2c4"/><path d="M22 12 L29 20 M29 12 L22 20"/>'),
  dice: svg(32, 32, '<rect x="5" y="5" width="22" height="22" rx="6" fill="#fff"/><g fill="#d6604c" stroke="none"><circle cx="11" cy="11" r="2.6"/><circle cx="21" cy="21" r="2.6"/><circle cx="16" cy="16" r="2.6"/><circle cx="21" cy="11" r="2.6"/><circle cx="11" cy="21" r="2.6"/></g>'),
  heart: svg(32, 32, '<path d="M16 27 Q3 18 4 11 Q6 4 12 6 Q15 7 16 10 Q17 7 20 6 Q26 4 28 11 Q29 18 16 27Z" fill="#f27a8a"/>'), heart0: svg(32, 32, '<path d="M16 27 Q3 18 4 11 Q6 4 12 6 Q15 7 16 10 Q17 7 20 6 Q26 4 28 11 Q29 18 16 27Z" fill="#f3ead6" stroke="#cbb994"/>'),
  star: svg(32, 32, '<path d="M16 4 L19.6 12 L28 13 L21.6 19 L23.4 27.6 L16 23 L8.6 27.6 L10.4 19 L4 13 L12.4 12Z" fill="#ffd24d"/>'), note: svg(32, 32, '<path d="M12 24 V7 L25 5 V21"/><ellipse cx="8.5" cy="24" rx="4.5" ry="3.6" fill="#7ab8e0"/><ellipse cx="21.5" cy="21.5" rx="4.5" ry="3.6" fill="#7ab8e0"/>'),
  help: svg(40, 40, '<path d="M20 4 Q36 4 36 18 Q36 31 22 31 L14 38 L15 30 Q4 28 4 18 Q4 4 20 4Z" fill="#ffe0dc"/><path d="M20 10 V20" stroke="#d9483b" stroke-width="5"/><circle cx="20" cy="26" r="2.4" fill="#d9483b" stroke="none"/>'), talk: svg(40, 40, '<path d="M20 5 Q36 5 36 18 Q36 30 22 30 L14 37 L15 29 Q4 28 4 18 Q4 5 20 5Z" fill="#fff"/><g fill="#4a3826" stroke="none"><circle cx="13" cy="18" r="2.4"/><circle cx="20" cy="18" r="2.4"/><circle cx="27" cy="18" r="2.4"/></g>'),
  drop: svg(32, 32, '<path d="M16 4 Q26 17 26 21 Q25 29 16 29 Q7 29 6 21 Q6 17 16 4Z" fill="#8fd0f0"/>'), spark: svg(32, 32, '<path d="M16 3 Q17 14 29 16 Q17 18 16 29 Q15 18 3 16 Q15 14 16 3Z" fill="#ffe48a"/>'), leaf: svg(32, 32, '<path d="M5 27 Q3 8 27 5 Q28 26 9 25 M5 27 Q12 16 20 12" fill="#9ccf6c"/>'),
  book: svg(32, 32, '<path d="M4 7 Q11 4 16 8 Q21 4 28 7 V25 Q21 22 16 26 Q11 22 4 25Z" fill="#fff"/><path d="M16 8 V26"/>'), gift: svg(32, 32, '<rect x="5" y="13" width="22" height="15" rx="2" fill="#f29a94"/><rect x="3" y="9" width="26" height="6" rx="2" fill="#f7b8b0"/><path d="M16 9 V28" stroke="#fff3c4" stroke-width="4"/><path d="M16 9 Q6 0 9 7 Q11 9 16 9 Q26 0 23 7 Q21 9 16 9Z" fill="#fff3c4"/>'),
  phone: svg(32, 32, '<path d="M8 4 L13 5 L14 12 L11 14 Q13 19 18 21 L20 18 L27 19 L28 24 Q26 29 21 28 Q5 24 4 9 Q4 5 8 4Z" fill="#8fd08f"/>')
};

/* ---------- 東西(食材、種子、材料、紀念品) ----------
   k:food 食材、seed 種子、mat 手作材料、fun 紀念品;其他頁可以再 Object.assign(ITEM, {...}) */
const seedIc = c => svg(48, 48, `<path d="M10 14 H38 L35 43 H13Z" fill="#f7ecd2"/><path d="M8 8 H40 V16 H8Z" fill="${c}"/><ellipse cx="19" cy="30" rx="4" ry="6" fill="${c}" transform="rotate(-20 19 30)"/><ellipse cx="29" cy="32" rx="4" ry="6" fill="${c}" transform="rotate(20 29 32)"/>`);
const ITEM = {
  corn: { n: '玉米', k: 'food', ic: svg(48, 48, '<path d="M24 4 Q34 10 32 32 Q24 40 16 32 Q14 10 24 4Z" fill="#ffd24d"/><path d="M19 12 h10 M17 18 h14 M16.5 24 h15 M17 30 h14 M24 6 V34 M20 8 V33 M28 8 V33" stroke="#d99a2c" stroke-width="1.6"/><path d="M24 44 Q8 38 11 20 Q20 26 24 44 Q28 26 37 20 Q40 38 24 44Z" fill="#8cc864"/>') },
  sweet: { n: '地瓜', k: 'food', ic: svg(48, 48, '<path d="M4 30 Q8 14 24 12 Q38 10 44 20 Q42 36 26 38 Q12 40 4 30Z" fill="#c9627a"/><path d="M14 22 q4 -2 7 0 M27 30 q5 1 8 -2 M30 18 l4 1" stroke="#8f3f55"/>') },
  radish: { n: '蘿蔔', k: 'food', ic: svg(48, 48, '<path d="M24 16 Q14 4 8 8 Q12 14 20 18 M24 16 Q22 2 28 2 Q32 8 27 17 M26 17 Q36 4 42 10 Q36 16 28 19" fill="#7fbf5a"/><path d="M24 15 Q40 15 36 28 Q32 38 24 46 Q16 38 12 28 Q8 15 24 15Z" fill="#fffaf0"/><path d="M15 26 h6 M28 32 h5" stroke="#cbb994"/>') },
  apple: { n: '蘋果', k: 'food', ic: svg(48, 48, '<path d="M24 14 Q24 6 30 4"/><path d="M26 10 Q34 2 40 8 Q34 15 26 10Z" fill="#8cc864"/><path d="M24 15 Q34 9 41 17 Q45 28 36 40 Q30 46 24 42 Q18 46 12 40 Q3 28 7 17 Q14 9 24 15Z" fill="#e5594f"/><path d="M13 20 Q11 25 13 30" stroke="#ffc9c0" stroke-width="4"/>') },
  wheat: { n: '小麥', k: 'food', ic: svg(48, 48, '<path d="M24 46 V14 M16 44 Q18 30 14 18 M32 44 Q30 30 34 18" stroke="#c79a3c"/><g fill="#f3cc58"><path d="M24 3 Q29 8 24 13 Q19 8 24 3Z"/><path d="M24 13 Q31 13 30 20 Q24 20 24 13 Q17 13 18 20 Q24 20 24 13Z"/><path d="M24 21 Q31 21 30 28 Q24 28 24 21 Q17 21 18 28 Q24 28 24 21Z"/><path d="M13 8 Q18 12 14 18 Q9 14 13 8Z M35 8 Q30 12 34 18 Q39 14 35 8Z"/><path d="M14 18 Q19 20 16 26 Q11 24 14 18Z M34 18 Q29 20 32 26 Q37 24 34 18Z"/></g>') },
  scallion: { n: '蔥', k: 'food', ic: svg(48, 48, '<path d="M18 42 Q16 24 8 6 Q20 14 22 30 M24 42 Q24 20 24 3 Q32 16 27 32 M30 42 Q32 24 41 9 Q42 24 32 34" fill="#7fbf5a"/><path d="M16 30 H32 L30 43 H18Z" fill="#fffaf0"/><path d="M20 43 l-2 4 M24 43 v4 M28 43 l2 4" stroke-width="2"/>') },
  tomato: { n: '番茄', k: 'food', ic: svg(48, 48, '<path d="M24 14 Q42 9 43 27 Q41 43 24 43 Q7 43 5 27 Q6 9 24 14Z" fill="#ef6a50"/><path d="M24 15 L14 10 M24 15 L17 20 M24 15 L31 20 M24 15 L34 10 M24 15 V7" stroke="#4d8a2e" stroke-width="4"/><path d="M12 26 Q12 31 15 34" stroke="#ffc9b8" stroke-width="4"/>') },
  pumpkin: { n: '南瓜', k: 'food', ic: svg(48, 48, '<path d="M23 14 Q22 6 28 4 L31 7 Q27 9 28 14Z" fill="#7a9a4a"/><path d="M24 14 Q43 9 45 27 Q43 42 24 42 Q5 42 3 27 Q5 9 24 14Z" fill="#f09a3c"/><path d="M24 14 Q16 28 24 42 Q32 28 24 14 M12 14 Q5 28 13 40 M36 14 Q43 28 35 40" stroke="#c46f1e"/>') },
  egg: { n: '雞蛋', k: 'food', ic: svg(48, 48, '<path d="M24 5 Q38 14 39 29 Q37 43 24 43 Q11 43 9 29 Q10 14 24 5Z" fill="#fbe3c8"/><path d="M16 22 Q17 16 21 13" stroke="#fff" stroke-width="4"/>') },
  duckegg: { n: '鴨蛋', k: 'food', ic: svg(48, 48, '<path d="M24 5 Q38 14 39 29 Q37 43 24 43 Q11 43 9 29 Q10 14 24 5Z" fill="#d8ece8"/><path d="M16 22 Q17 16 21 13" stroke="#fff" stroke-width="4"/>') },
  milk: { n: '牛奶', k: 'food', ic: svg(48, 48, '<path d="M17 4 H31 V12 Q37 16 37 22 V42 Q37 45 34 45 H14 Q11 45 11 42 V22 Q11 16 17 12Z" fill="#fff"/><path d="M11 26 H37 V38 H11Z" fill="#8fc6e8"/><path d="M17 8 H31" stroke-width="5" stroke="#8fc6e8"/>') },
  goatmilk: { n: '羊奶', k: 'food', ic: svg(48, 48, '<path d="M17 4 H31 V12 Q37 16 37 22 V42 Q37 45 34 45 H14 Q11 45 11 42 V22 Q11 16 17 12Z" fill="#fffaf0"/><path d="M11 26 H37 V38 H11Z" fill="#d9b48a"/><path d="M17 8 H31" stroke-width="5" stroke="#d9b48a"/>') },
  pork: { n: '豬肉', k: 'food', ic: svg(48, 48, '<path d="M6 26 Q6 10 22 9 Q42 8 43 24 Q42 38 26 39 Q8 40 6 26Z" fill="#f29a94"/><path d="M12 26 Q12 15 23 15 Q36 14 37 24" stroke="#fff0ea" stroke-width="5"/><circle cx="27" cy="29" r="4" fill="#fffaf0"/>') },
  flour: { n: '麵粉', k: 'food', ic: svg(48, 48, '<path d="M12 10 Q24 4 36 10 L40 42 Q24 47 8 42Z" fill="#fffaf0"/><path d="M12 10 Q24 16 36 10"/><path d="M24 22 V38 M24 24 q5 0 5 5 q-5 0 -5 -5 q-5 0 -5 5 q5 0 5 -5 M24 31 q5 0 5 5 q-5 0 -5 -5 q-5 0 -5 5 q5 0 5 -5" stroke="#d99a2c" stroke-width="2"/>') },
  cabbage: { n: '紫高麗菜', k: 'food', ic: svg(48, 48, '<path d="M24 7 Q44 8 43 27 Q40 43 24 43 Q8 43 5 27 Q4 8 24 7Z" fill="#a878c0"/><path d="M24 43 Q22 24 24 12 M24 30 Q14 26 11 17 M24 30 Q34 26 37 17 M24 38 Q15 37 9 31 M24 38 Q33 37 39 31" stroke="#ecd8f4"/>') },
  lemon: { n: '檸檬', k: 'food', ic: svg(48, 48, '<path d="M5 27 Q9 22 12 18 Q22 7 34 13 Q38 16 43 15 Q41 20 41 26 Q38 40 24 40 Q14 40 11 33 Q9 30 5 27Z" fill="#ffe25a"/><path d="M18 20 Q22 16 27 16" stroke="#fff8c8" stroke-width="4"/>') },
  berry: { n: '野莓', k: 'food', ic: svg(48, 48, '<path d="M24 14 Q22 6 28 3"/><g fill="#d84a6a"><circle cx="18" cy="22" r="7"/><circle cx="30" cy="22" r="7"/><circle cx="24" cy="31" r="7"/><circle cx="14" cy="31" r="6"/><circle cx="34" cy="31" r="6"/><circle cx="24" cy="40" r="6"/></g><path d="M24 15 L14 11 M24 15 L34 11" stroke="#4d8a2e" stroke-width="4"/>') },
  mush: { n: '香菇', k: 'food', ic: svg(48, 48, '<path d="M18 24 H30 L32 42 Q24 46 16 42Z" fill="#fff3dc"/><path d="M5 26 Q6 8 24 7 Q42 8 43 26 Q24 32 5 26Z" fill="#a5673c"/><g fill="#e8c49a" stroke="none"><circle cx="17" cy="17" r="3"/><circle cx="30" cy="15" r="3.4"/><circle cx="35" cy="22" r="2.4"/></g>') },
  s_corn: { n: '玉米種子', k: 'seed', ic: seedIc('#ffd24d') }, s_sweet: { n: '地瓜苗', k: 'seed', ic: seedIc('#c9627a') }, s_radish: { n: '蘿蔔種子', k: 'seed', ic: seedIc('#e8dcc0') }, s_apple: { n: '蘋果樹苗', k: 'seed', ic: seedIc('#e5594f') },
  s_wheat: { n: '小麥種子', k: 'seed', ic: seedIc('#d9a83c') }, s_scallion: { n: '蔥苗', k: 'seed', ic: seedIc('#7fbf5a') }, s_tomato: { n: '番茄種子', k: 'seed', ic: seedIc('#ef6a50') }, s_pumpkin: { n: '南瓜種子', k: 'seed', ic: seedIc('#f09a3c') },
  s_myst: { n: '神祕種子', k: 'seed', ic: svg(48, 48, '<path d="M24 6 Q40 18 38 32 Q34 44 24 44 Q14 44 10 32 Q8 18 24 6Z" fill="#a88ad8"/><path d="M19 22 Q19 16 25 17 Q31 19 28 24 Q24 27 24 30" stroke="#fff3c4" stroke-width="4"/><circle cx="24" cy="37" r="2.6" fill="#fff3c4" stroke="none"/>') },
  wool: { n: '羊毛', k: 'mat', ic: svg(48, 48, '<path d="M12 34 Q2 30 7 22 Q6 12 16 14 Q20 5 29 10 Q39 8 39 18 Q47 24 40 32 Q36 42 27 38 Q17 43 12 34Z" fill="#fffaf0"/><path d="M16 24 q4 4 8 0 M27 20 q4 4 8 0 M22 32 q4 4 8 0" stroke="#d6c6a8"/>') },
  feather: { n: '羽毛', k: 'mat', ic: svg(48, 48, '<path d="M8 42 Q14 12 40 5 Q44 28 18 34" fill="#fff"/><path d="M6 45 Q18 26 34 12 M20 27 l-5 -4 M26 20 l-4 -5 M22 28 l10 0" stroke-width="2"/>') },
  cloth: { n: '白布', k: 'mat', ic: svg(48, 48, '<path d="M5 14 Q24 6 43 14 V36 Q24 28 5 36Z" fill="#fff"/><path d="M5 22 Q24 14 43 22" stroke="#d8d2c4"/>') },
  ribbon: { n: '緞帶', k: 'mat', ic: svg(48, 48, '<path d="M24 22 Q6 6 6 20 Q6 32 24 22 Q42 6 42 20 Q42 32 24 22Z" fill="#f29ab8"/><path d="M22 24 L14 42 L20 38 M26 24 L34 42 L28 38" fill="#f7bcd0"/><circle cx="24" cy="22" r="4" fill="#f7bcd0"/>') },
  button: { n: '鈕扣', k: 'mat', ic: svg(48, 48, '<circle cx="24" cy="24" r="17" fill="#8fc6e8"/><circle cx="24" cy="24" r="12" stroke-width="2"/><g fill="#4a3826" stroke="none"><circle cx="20" cy="20" r="2"/><circle cx="28" cy="20" r="2"/><circle cx="20" cy="28" r="2"/><circle cx="28" cy="28" r="2"/></g>') },
  shell: { n: '貝殼', k: 'mat', ic: svg(48, 48, '<path d="M24 42 L6 22 Q8 7 24 7 Q40 7 42 22Z" fill="#fbd3c0"/><path d="M24 42 L14 11 M24 42 V7 M24 42 L34 11" stroke="#d99a86"/>') },
  cone: { n: '松果', k: 'mat', ic: svg(48, 48, '<path d="M24 5 Q40 18 37 32 Q32 44 24 44 Q16 44 11 32 Q8 18 24 5Z" fill="#a5733f"/><path d="M14 20 Q19 26 24 20 Q29 26 34 20 M12 29 Q18 35 24 29 Q30 35 36 29 M17 38 Q21 42 24 37 Q27 42 31 38" stroke="#6a4426"/>') },
  flower: { n: '小花', k: 'mat', ic: svg(48, 48, '<path d="M24 24 V46 M24 38 Q32 32 37 36" stroke="#4d8a2e" stroke-width="3.5"/><g fill="#ff9db8"><circle cx="24" cy="10" r="7"/><circle cx="34" cy="18" r="7"/><circle cx="30" cy="29" r="7"/><circle cx="18" cy="29" r="7"/><circle cx="14" cy="18" r="7"/></g><circle cx="24" cy="20" r="6" fill="#ffd24d"/>') },
  bead: { n: '珠子', k: 'mat', ic: svg(48, 48, '<circle cx="16" cy="18" r="9" fill="#8fd0c0"/><circle cx="32" cy="20" r="9" fill="#ffc24d"/><circle cx="24" cy="34" r="9" fill="#d88ad0"/><g fill="#fff" stroke="none"><circle cx="13" cy="15" r="2.4"/><circle cx="29" cy="17" r="2.4"/><circle cx="21" cy="31" r="2.4"/></g>') },
  paw: { n: '腳印畫', k: 'fun', ic: svg(48, 48, '<rect x="6" y="4" width="36" height="40" rx="3" fill="#fffdf4"/><g fill="#e8a868" stroke="none"><ellipse cx="24" cy="29" rx="8" ry="6.5"/><circle cx="14" cy="20" r="3.6"/><circle cx="21" cy="15" r="3.6"/><circle cx="29" cy="15" r="3.6"/><circle cx="35" cy="21" r="3.6"/></g>') },
  stone: { n: '漂亮石頭', k: 'fun', ic: svg(48, 48, '<path d="M8 32 Q6 18 20 12 Q36 8 42 24 Q42 38 26 40 Q12 40 8 32Z" fill="#a8c4d8"/><path d="M17 22 q6 -6 13 -2 M20 32 h10" stroke="#fff"/>') },
  photo: { n: '旅行照片', k: 'fun', ic: svg(48, 48, '<rect x="5" y="6" width="38" height="36" rx="2" fill="#fff"/><path d="M9 10 H39 V32 H9Z" fill="#a8dcf0"/><path d="M9 32 L20 20 L28 28 L33 24 L39 32Z" fill="#8cc864"/><circle cx="33" cy="15" r="3" fill="#ffe48a"/>') }
};
const CROPS = ['corn', 'sweet', 'radish', 'apple', 'wheat', 'scallion', 'tomato', 'pumpkin'];

/* ---------- 動物(從 pasture.js 複製,多了花色、戴的東西、羊毛長短;160×130,腳在 y=124,面向右) ---------- */
const PA_INK = '#4a3826';
const paO = w => `stroke="${PA_INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
// 毛茸茸的邊:沿著橢圓一圈小圓弧
function paFluff(cx, cy, rx, ry, n) {
  const P = Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; });
  return 'M' + P[0].map(v => v.toFixed(1)).join(' ') + P.map((p, i) => { const q = P[(i + 1) % n], r = (Math.hypot(q[0] - p[0], q[1] - p[1]) * .56).toFixed(1); return `A${r} ${r} 0 0 1 ${q[0].toFixed(1)} ${q[1].toFixed(1)}`; }).join('') + 'Z';
}
const paLeg = (x, y, s, h) => `<g transform="translate(${x} ${y})"><g class="pa-leg ${s}">${h}</g></g>`;
// 脖子從 (x, y) 長出去 L 長,up/dn = 抬頭、低頭吃草的角度;臉在抬頭時是平的
const paNeck = (x, y, up, dn, L, neck, face, k = 1, tilt = 6) => `<g transform="translate(${x} ${y})"><g class="pa-neck" style="--up:${up}deg;--dn:${dn}deg">${neck}<g transform="translate(${L * .5} 0) rotate(${-up})"><!--N--></g><g transform="translate(${L} 0) rotate(${tilt - up}) scale(${k})">${face}<!--H--></g></g></g>`;
const paEye = (x, y, r = 3) => `<circle class="pa-eye" cx="${x}" cy="${y}" r="${r}" fill="#33241a" stroke="none"/><path class="pa-shut" d="M${x - 4} ${y} q4 4 8 0" fill="none" stroke-width="2.5"/>`;
const paCheek = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="4.5" ry="3" fill="#f7a8a0" opacity=".7" stroke="none"/>`;

function paBird(sp, o) {
  const m = o.m, b = o.baby, foot = (len, c, web) => `<path d="M0 0 V${len}" fill="none" stroke-width="9"/><path d="M0 0 V${len}" fill="none" stroke="${c}" stroke-width="4"/><path d="${web ? `M-4 ${len + 3} L14 ${len + 3} L0 ${len - 5}Z` : `M-7 ${len + 3} L0 ${len - 1} L12 ${len + 3} M0 ${len - 1} L5 ${len + 4}`}" fill="${web ? c : 'none'}" stroke-width="3"/>`;
  if (b) {      // 雛鳥:一團絨毛
    const c = { chicken: '#ffe07a', duck: '#ffe27a', turkey: '#e8c892' }[sp], beak = sp === 'duck' ? '<path d="M17 -2 Q34 -2 34 5 Q24 11 16 8Z" fill="#f0a040"/>' : '<path d="M18 -3 L31 3 L18 8Z" fill="#f0a040"/>';
    return { w: 5, lie: 14, bot: paLeg(62, 104, 'a', foot(17, '#f0a040', sp === 'duck')) + paLeg(82, 104, 'b', foot(17, '#f0a040', sp === 'duck')),
      top: `<path d="M34 86 Q18 80 20 66 Q34 66 42 74Z" fill="${c}"/><ellipse cx="72" cy="84" rx="38" ry="27" fill="${c}"/><path d="M52 80 Q64 72 80 84 Q72 98 58 94Z" fill="#fff" opacity=".45"/>${sp === 'turkey' ? '<path d="M44 66 Q58 60 72 62 M50 74 Q60 68 74 71" fill="none" stroke="#8a5a2a" stroke-width="5"/>' : ''}` +
        paNeck(98, 70, -58, 44, 20, '', `${beak}<circle r="24" fill="${c}"/>${sp === 'duck' ? '<path d="M-22 -8 Q-10 -28 14 -20 Q2 -10 -22 -8Z" fill="#a87a3a" stroke="none"/>' : ''}${sp === 'turkey' ? '<path d="M-12 -18 Q-4 -22 6 -20" fill="none" stroke="#8a5a2a" stroke-width="5"/>' : ''}${paEye(8, -3, 3.6)}${paCheek(6, 8)}`) };
  }
  if (sp === 'chicken') {
    const c = m ? '#b8562c' : '#d99a5b', nk = m ? '#f0b64a' : '#e6b27a', comb = m ? 'M-11 -8 Q-19 -24 -9 -21 Q-7 -36 1 -24 Q8 -36 12 -22 Q20 -20 13 -5Z' : 'M-6 -10 Q-7 -18 -1 -16 Q3 -22 7 -15 Q12 -14 10 -7Z';
    return { w: 4.5, lie: 20, bot: paLeg(66, 98, 'a', foot(23, '#f0b040')) + paLeg(84, 98, 'b', foot(23, '#f0b040')),
      top: (m ? '<path d="M44 66 Q14 74 6 104 Q-4 58 34 48Z M46 62 Q2 40 8 74 Q-4 22 46 44Z M50 60 Q30 8 10 32 Q14 2 62 46Z" fill="#2f6a55"/>' : `<path d="M44 72 Q22 60 18 34 Q36 34 58 58Z" fill="#b87840"/>`) +
        paNeck(98, 74, -64, 46, 32, `<path d="M-16 -17 Q12 -17 32 -10 L32 10 Q12 18 -16 18Z" fill="${nk}"/>`, `<path d="${comb}" fill="#e5473f"/><path d="M11 -4 L25 2 L11 7Z" fill="#f0a040"/><path d="${m ? 'M6 8 Q2 26 10 26 Q18 24 14 7Z' : 'M8 8 Q5 17 10 17 Q15 16 13 7Z'}" fill="#e5473f"/><circle r="13.5" fill="${nk}"/>${paEye(4, -3)}`) +
        `<path d="M34 64 Q36 106 76 106 Q112 104 112 72 Q104 58 88 64 Q66 76 50 58 Q40 54 34 64Z" fill="${c}"/><path d="M50 76 Q70 66 90 80 Q80 98 60 94 Q50 88 50 76Z" fill="${m ? '#8f3f22' : '#c5854a'}"/>` };
  }
  if (sp === 'duck') {
    const hd = m ? '#3f8a5a' : '#c79a66', bd = m ? '#dcd8cc' : '#c79a66';
    return { w: 4.5, lie: 12, bot: paLeg(64, 104, 'a', foot(17, '#f0913a', 1)) + paLeg(82, 104, 'b', foot(17, '#f0913a', 1)),
      top: (m ? '<path d="M28 74 Q12 60 22 52 Q34 54 26 62" fill="none" stroke-width="6"/>' : '') +
        paNeck(102, 84, -74, 34, 38, `<path d="M-14 -13 Q12 -12 38 -9 L38 9 Q12 13 -14 15Z" fill="${hd}"/>${m ? '<path d="M9 -11 L16 -10 L16 11 L9 12Z" fill="#fff" stroke="none"/>' : ''}`, `<path d="M11 -5 Q28 -3 33 4 Q24 10 10 8Z" fill="${m ? '#f3cc58' : '#e89a4a'}"/><circle r="15" fill="${hd}"/>${m ? '' : '<path d="M-8 -5 Q4 -10 14 -5" fill="none" stroke="#7a5230" stroke-width="4"/>'}${paEye(4, -3)}`) +
        `<path d="M18 70 Q32 80 48 74 Q78 62 110 78 Q122 104 92 112 Q52 116 32 102 Q18 90 18 70Z" fill="${bd}"/>${m ? '<path d="M100 73 Q124 80 116 100 Q104 104 96 108 Q88 88 100 73Z" fill="#8a5236"/>' : '<path d="M88 96 l7 4 M100 90 l6 4 M78 104 l7 2" fill="none" stroke="#7a5230" stroke-width="3.5"/>'}<path d="M44 82 Q66 74 88 86 Q76 102 54 98 Q42 92 44 82Z" fill="${m ? '#b9b4a6' : '#a8764a'}"/>` };
  }
  const fan = m ? Array.from({ length: 9 }, (_, i) => `<g transform="rotate(${-112 + i * 20} 58 78)"><path d="M58 78 L44 18 Q58 4 72 18Z" fill="#7a4a30"/><path d="M45 22 Q58 8 71 22 L70 27 Q58 15 46 27Z" fill="#f3dcae" stroke="none"/></g>`).join('') : '<path d="M46 74 Q18 78 8 98 Q32 104 56 92Z" fill="#8a6a50"/>';
  return { w: 4, lie: 14, bot: paLeg(66, 100, 'a', foot(21, '#d98a7a')) + paLeg(86, 100, 'b', foot(21, '#d98a7a')),
    top: fan + paNeck(102, 72, -66, 48, 36, `<path d="M-14 -13 Q10 -10 36 -6 L36 7 Q10 12 -14 16Z" fill="${m ? '#d8564c' : '#c9a49a'}"/>`, `${m ? '<path d="M4 8 Q-2 32 8 32 Q18 28 12 6Z" fill="#e5473f"/>' : ''}<path d="M9 -4 L23 2 L9 7Z" fill="#e8c06a"/>${m ? '<path d="M8 -7 Q22 -8 21 12" fill="none" stroke="#e5473f" stroke-width="6"/>' : ''}<circle r="11.5" fill="${m ? '#a9c4e2' : '#c4b4b4'}"/>${paEye(2, -2, 2.6)}`) +
      `<path d="M32 78 Q34 108 74 108 Q112 106 114 76 Q104 54 76 56 Q42 54 32 78Z" fill="${m ? '#5f4334' : '#9a7a60'}"/><path d="M46 78 Q66 66 90 82 Q78 100 56 96Z" fill="${m ? '#7f5c46' : '#b5957a'}"/><path d="M54 84 H80 M58 91 H74" fill="none" stroke="#f3dcae" stroke-width="2.5"/>` };
}
function paQuad(sp, o) {
  const m = o.m, f = o.f, k = o.baby ? 1.22 : 1, W = 3;
  const legs = (xs, y, w, c, hoof) => xs.map((x, i) => paLeg(x, y, i % 2 ? 'b' : 'a', `<rect x="${-w / 2}" y="-6" width="${w}" height="${128 - y}" rx="${w / 3}" fill="${c}"/><path d="M${-w / 2} ${117 - y} h${w} v5 h${-w}Z" fill="${hoof}"/>`)).join('');
  const neck = (L, a, b, c) => `<path d="M-16 ${-a} Q${L / 2} ${-a} ${L} ${-b} L${L} ${b} Q${L / 2} ${a + 2} -16 ${a + 2}Z" fill="${c}"/>`;
  if (sp === 'pig') {
    const c = '#f7bcb4';
    return { w: W, lie: 20, bot: legs([42, 54, 88, 100], 94, 12, '#eeaaa2', '#8a5a4a'),
      top: `<path d="M22 62 q-14 0 -12 -10 q6 -8 10 0 q0 10 -14 8" fill="none" stroke-width="4"/>` + paNeck(98, 68, -6, 34, 20, neck(20, 23, 21, c), `<path d="M-18 -20 Q4 -26 16 -10 L31 -7 V12 L15 15 Q-4 23 -20 15Z" fill="${c}"/><ellipse cx="31" cy="3" rx="5.5" ry="10.5" fill="#f29a94"/><path d="M30 -2 v3 M30 5 v3" fill="none"/>${m ? '<path d="M19 13 q3 -9 7 -8 q-1 6 -3 9Z" fill="#fffaf0" stroke-width="2"/>' : ''}<path d="M-8 -22 Q10 -30 12 -10 Q2 -2 -2 -10Z" fill="#f29a94"/>${paEye(11, -5)}${paCheek(8, 6)}`, k) +
        `<path d="M20 66 Q18 40 56 38 Q106 34 112 64 Q114 100 78 102 Q24 106 20 66Z" fill="${c}"/>${f ? '<path d="M50 102 v4 M61 103 v4 M72 103 v4 M83 101 v4" stroke="#e08a86" stroke-width="5"/>' : ''}` };
  }
  if (sp === 'sheep') {
    const w = o.shorn ? '#fbeadb' : '#fffaf0', fc = '#efdcc4';
    const horn = m ? '<path d="M-4 -9 Q-22 -26 -31 -6 Q-34 16 -17 18 Q-6 16 -9 6 Q-16 0 -19 7" fill="none" stroke-width="12"/><path d="M-4 -9 Q-22 -26 -31 -6 Q-34 16 -17 18 Q-6 16 -9 6 Q-16 0 -19 7" fill="none" stroke="#cfa86a" stroke-width="6.5"/>' : '';
    return { w: W, lie: 24, bot: legs([42, 54, 88, 100], 88, 9, fc, '#6a5040'),
      top: paNeck(100, 62, -34, 50, 32, o.shorn ? neck(32, 12, 9, w) : `<path d="${paFluff(10, 0, 22, 17, 9)}" fill="${w}"/>`, `<path d="M-9 -4 Q-25 -8 -26 3 Q-14 9 -6 4Z" fill="${fc}"/><path d="M-13 -11 Q4 -17 19 -3 Q27 8 17 13 Q-2 17 -13 9Z" fill="${fc}"/>${o.shorn ? '' : `<path d="${paFluff(-6, -11, 11, 7, 6)}" fill="${w}"/>`}${horn}${paEye(6, -2)}<path d="M19 5 l3 2 M15 10 q-4 1 -7 -1" fill="none" stroke-width="2"/>${paCheek(4, 7)}`, k) +
        (o.shorn ? `<path d="M26 60 Q28 42 50 44 L94 44 Q110 48 110 66 Q108 88 90 90 Q60 96 36 88 Q24 78 26 60Z" fill="${w}"/><path d="M27 56 q-10 4 -8 16" fill="none" stroke-width="5"/><path d="M46 56 q8 5 16 0 M66 66 q8 5 16 0 M46 76 q8 5 16 0" fill="none" stroke="#e2c8b0" stroke-width="2.5"/>` : `<path d="${o.wool ? woolPath(o.wool) : paFluff(68, 64, 44, 28, 13)}" fill="${w}"/><path d="M46 56 q6 7 13 0 M66 68 q6 7 13 0 M82 52 q6 7 12 0 M44 76 q6 7 12 0" fill="none" stroke="#dccdb4" stroke-width="2.5"/>`) };
  }
  if (sp === 'goat') {
    const c = '#f3e6cf', h = m ? 'M-9 -9 Q-12 -38 -40 -38 Q-26 -28 -20 -7Z' : f ? 'M-8 -9 Q-10 -25 -23 -27 Q-17 -18 -15 -8Z' : '';
    return { w: W, lie: 26, bot: legs([42, 53, 90, 101], 84, 8.5, '#a87a50', '#5a4030'),
      top: `<path d="M32 54 Q16 48 18 32 Q32 36 40 50Z" fill="#a87a50"/>` + paNeck(102, 60, -44, 52, 36, neck(36, m ? 15 : 12, 9, c), `${h ? `<path d="${h}" fill="#a08a6a"/>` : ''}<path d="M-7 -3 Q-24 -2 -24 8 Q-12 11 -4 4Z" fill="#a87a50"/>${o.baby ? '' : `<path d="M10 11 Q${m ? '4 34 14 36' : '7 23 12 24'} Q18 22 18 9Z" fill="#fffaf0"/>`}<path d="M-12 -11 Q4 -15 22 -3 Q29 8 19 12 Q-2 15 -12 8Z" fill="${c}"/><path d="M-4 -11 Q10 -11 24 1 Q12 0 -2 -5Z" fill="#a87a50" stroke="none"/>${paEye(5, -1)}<path d="M21 4 l3 2 M17 9 q-4 1 -7 -1" fill="none" stroke-width="2"/>`, k) +
        `<path d="M26 58 Q28 45 48 47 L96 44 Q112 48 112 66 Q110 86 96 88 Q66 95 36 88 Q24 78 26 58Z" fill="${c}"/><path d="M34 47 Q70 43 104 46 Q100 53 70 53 Q44 53 34 47Z" fill="#a87a50" stroke="none"/>${f ? '<g class="pa-ud"><path d="M44 90 Q44 106 54 106 Q66 106 66 91Z" fill="#f7b8b0"/><path d="M50 105 v6 M60 105 v6" stroke="#f29a94" stroke-width="5"/></g>' : ''}` };
  }
  const D = sp === 'dairy', c = D ? '#fffaf0' : '#cf9455', hc = D ? '#4e4540' : c, g = m ? 25 : 17, horn = D || o.baby ? '' : m ? '<path d="M-6 -13 Q-6 -34 14 -34 Q6 -26 6 -13Z" fill="#f3e6cf"/>' : '<path d="M-5 -13 Q-5 -25 6 -26 Q3 -20 4 -13Z" fill="#f3e6cf"/>';
  return { w: W, lie: 26, bot: legs([36, 49, 92, 106], 88, m ? 13 : 11, D ? '#fffaf0' : '#b87d42', '#4a3a30'),
    top: `<path d="M24 50 Q8 58 11 86" fill="none" stroke-width="7"/><path d="M24 50 Q8 58 11 86" fill="none" stroke="${c}" stroke-width="2.5"/><path d="M6 84 Q11 80 16 84 Q18 98 11 102 Q4 98 6 84Z" fill="${D ? '#4e4540' : '#6a4426'}"/>` +
      paNeck(100, 60, -26, 54, 28, neck(28, g, 13, D ? '#4e4540' : c), `${horn}<path d="M-10 -9 Q-28 -16 -30 -4 Q-18 6 -7 0Z" fill="${hc}"/><path d="M-14 -13 Q2 -20 16 -11 L32 -8 Q42 0 34 11 Q14 17 -6 15 Q-20 5 -14 -13Z" fill="${hc}"/>${D ? '<path d="M4 -15 Q14 -13 24 -9 L24 -2 Q12 -4 4 -15Z" fill="#fffaf0" stroke="none"/>' : ''}<ellipse cx="32" cy="2" rx="8.5" ry="10.5" fill="#f7c4ba"/><path d="M34 -2 l2 1 M28 9 q4 2 7 0" fill="none" stroke-width="2.5"/>${D ? '<circle cx="6" cy="-3" r="5.5" fill="#fff" stroke="none"/>' : ''}${paEye(6, -3)}`, k) +
      `<path d="M20 54 Q22 40 42 42 L${m ? '80 40 Q100 30 116 46 L' : '100 41 Q116 43'} 118 64 Q118 88 102 94 Q70 102 36 95 Q18 88 20 54Z" fill="${c}"/>${D ? '<path d="M40 44 Q62 42 64 56 Q58 72 44 68 Q30 58 40 44Z M78 60 Q94 52 104 64 Q104 84 88 86 Q72 80 78 60Z M24 74 Q36 72 38 84 Q34 92 27 88Z" fill="#4e4540" stroke="none"/>' : '<path d="M34 84 Q66 94 100 84" fill="none" stroke="#b87d42" stroke-width="3"/>'}${f ? `<g class="pa-ud"><path d="M42 95 Q42 ${D ? 112 : 104} 55 ${D ? 112 : 104} Q68 ${D ? 112 : 104} 68 95Z" fill="#f7b8b0"/>${D ? '<path d="M49 110 v5 M61 110 v5" stroke="#f29a94" stroke-width="5"/>' : ''}</g>` : ''}` };
}
// 羊毛:14 撮,每一撮的長度 0(剪光)~1.4(很長);畫成一圈毛茸茸的邊
function woolPath(L) {
  const n = L.length, P = L.map((v, i) => { const t = i / n * Math.PI * 2 - Math.PI / 2, k = .74 + .3 * v; return [68 + 44 * k * Math.cos(t), 64 + 28 * k * Math.sin(t)]; });
  return 'M' + P[0].map(v => v.toFixed(1)).join(' ') + P.map((p, i) => { const q = P[(i + 1) % n], r = (Math.hypot(q[0] - p[0], q[1] - p[1]) * (.52 + .1 * L[i])).toFixed(1); return `A${r} ${r} 0 0 1 ${q[0].toFixed(1)} ${q[1].toFixed(1)}`; }).join('') + 'Z';
}
const SPN = { chicken: '雞', duck: '鴨', turkey: '火雞', pig: '豬', dairy: '乳牛', beef: '肉牛', sheep: '綿羊', goat: '山羊' };
const BIRD = { chicken: 1, duck: 1, turkey: 1 };
const AN_W = { chicken: 84, duck: 88, turkey: 116, pig: 124, dairy: 162, beef: 162, sheep: 132, goat: 126 };      // 畫面上的寬度
// 花色:把原本的顏色換掉;第 0 個是原色
const SKIN = {
  chicken: [{}, { '#d99a5b': '#fff6e6', '#e6b27a': '#fffdf6', '#b87840': '#efe0c4', '#c5854a': '#f0e2c8' }, { '#d99a5b': '#6a5a55', '#e6b27a': '#857069', '#b87840': '#4a3d3a', '#c5854a': '#57494a' }, { '#d99a5b': '#c4663c', '#e6b27a': '#e8b45a', '#b87840': '#7a3a24', '#c5854a': '#a04c2c' }],
  duck: [{}, { '#c79a66': '#fffaf0', '#a8764a': '#ece2cc', '#7a5230': '#e2d6bc' }, { '#c79a66': '#8a8078', '#a8764a': '#6a6260', '#7a5230': '#4a4444' }],
  turkey: [{}, { '#9a7a60': '#f6ead6', '#b5957a': '#fffaf0', '#8a6a50': '#e2d0b4' }, { '#9a7a60': '#7a5a6a', '#b5957a': '#94707e', '#8a6a50': '#5e4452' }],
  pig: [{}, { '#f7bcb4': '#fbe3d4', '#eeaaa2': '#f0d0bc' }, { '#f7bcb4': '#a5786a', '#eeaaa2': '#8f6558', '#f29a94': '#c99a88' }, { '#f7bcb4': '#f7a8a8', '#eeaaa2': '#e58f92' }],
  dairy: [{}, { '#4e4540': '#a5673c' }, { '#4e4540': '#8d8a98' }, { '#4e4540': '#d9a05c' }],
  beef: [{}, { '#cf9455': '#8a5236', '#b87d42': '#74432c' }, { '#cf9455': '#ecd0a2', '#b87d42': '#d6b684' }, { '#cf9455': '#5e4e48', '#b87d42': '#4c3e3a' }],
  sheep: [{}, { '#efdcc4': '#5e4e48' }, { '#efdcc4': '#c99a70' }],
  goat: [{}, { '#f3e6cf': '#fffdf6', '#a87a50': '#4e4540' }, { '#f3e6cf': '#d9a878', '#a87a50': '#8a5236' }, { '#f3e6cf': '#fffdf6', '#a87a50': '#e8d8ba' }]
};
const PIG_SPOT = '<path d="M44 44 Q60 42 60 56 Q50 66 40 58 Q36 48 44 44Z M82 64 Q96 58 98 72 Q92 86 80 80 Q74 70 82 64Z" fill="#8a5a4a" opacity=".55" stroke="none"/>';
// 頭上戴的、脖子戴的要放多大;單位圖寬 60
const AN_HEAD = { chicken: [-1, -12, .5], duck: [-2, -13, .55], turkey: [-1, -10, .44], pig: [2, -18, .62], dairy: [0, -14, .62], beef: [0, -14, .62], sheep: [-3, -13, .6], goat: [0, -11, .52] }, AN_NECK = { chicken: .5, duck: .5, turkey: .46 },
  // 四隻腳的:頭和身體會蓋住脖子,所以脖子的飾品另外疊在最上層,和頭一起動。[脖子的 x, y, 往上, 往下, 飾品往右, 往下, 轉, 大小];前四個要和 paQuad 的 paNeck 一樣
  AN_NK4 = { pig: [98, 68, -6, 34, 10, 21, -24, .62], dairy: [100, 60, -26, 54, 15, 8, -22, .62], beef: [100, 60, -26, 54, 15, 8, -22, .62], sheep: [100, 62, -34, 50, 13, 3, -20, .58], goat: [102, 60, -44, 52, 15, -8, -18, .5] };
/* 一隻動物。a = { sp, skin 花色編號, baby, m 公 };o = { wear:{head,neck} 飾品, wool:[14 撮長度], wc 羊毛顏色, shorn, ov 蓋在身體上的 SVG(泥巴、葉子;身體大約 x 28~108、y 46~96) }
   動作用 class 控制,加在外層:pa-s1 / pa-s2 走路、pa-eat 低頭、pa-sleep 睡覺(見 try.css) */
function animal(a, o = {}) {
  const sp = a.sp, baby = a.baby ? 1 : 0, m = a.m ? 1 : 0, w = o.wear || {};
  const d = (BIRD[sp] ? paBird : paQuad)(sp, { m, f: m ? 0 : 1, baby, shorn: o.shorn, wool: sp === 'sheep' && !baby ? o.wool : null });
  let top = d.top, bot = d.bot; const map = SKIN[sp][a.skin || 0] || {}, paint = s => s.replace(/#[0-9a-f]{6}/g, c => map[c] || c);
  if (o.wc && sp === 'sheep') top = top.split('#fffaf0').join(o.wc);
  if (!baby || !BIRD[sp]) { top = paint(top); bot = paint(bot); }
  const H = AN_HEAD[sp], k = baby ? 1.5 : 1, hd = w.head ? `<g transform="translate(${H[0]} ${H[1] * (baby && BIRD[sp] ? 1.7 : 1)}) scale(${H[2] * k})">${craftWear(w.head)}</g>` : '', Q = AN_NK4[sp], nk = w.neck && !Q ? `<g transform="scale(${AN_NECK[sp] * (baby ? .8 : 1)})">${craftWear(w.neck)}</g>` : '',
    nk4 = w.neck && Q ? `<g transform="translate(${Q[0]} ${Q[1]})"><g class="pa-neck" style="--up:${Q[2]}deg;--dn:${Q[3]}deg"><g transform="rotate(${-Q[2]}) translate(${Q[4]} ${Q[5]}) rotate(${Q[6]}) scale(${Q[7]})">${craftWear(w.neck)}</g></g></g>` : '';
  top = top.replace('<!--N-->', nk).replace('<!--H-->', hd) + (sp === 'pig' && a.skin === 3 ? PIG_SPOT : '') + nk4 + (o.ov || '');
  return `<svg viewBox="0 0 160 130" width="100%" style="--lie:${d.lie}px;display:block;overflow:visible"><ellipse cx="72" cy="124" rx="52" ry="6" fill="#33401a" opacity=".16"/><g fill="none" ${paO(d.w)}>${bot}<g class="pa-bod">${top}</g><path class="pa-zz" d="M128 24 h12 l-12 14 h12 M146 6 h9 l-9 10 h9" stroke="#fff" stroke-width="4"/></g></svg>`;
}

/* ---------- 居民(正面,160×220,腳在 y=212;頭心 (80,72)、嘴 (80,92)、肚子 (80,156)、兩手 (34,158)(126,158)) ---------- */
const NPC = {
  rabbit: { n: '蹦蹦', sp: '台灣野兔', fur: '#c9a37a', in: '#f3dcc0', cl: '#8fc6a0' }, otter: { n: '滑滑', sp: '歐亞水獺', fur: '#8a6448', in: '#ecd8bc', cl: '#8fc0e0' }, bear: { n: '胖吉', sp: '台灣黑熊', fur: '#574a48', in: '#c9a888', cl: '#f3cc58' },
  pangolin: { n: '捲捲', sp: '台灣穿山甲', fur: '#b8905c', in: '#f0dcb8', cl: '#e8a868' }, owl: { n: '咕咕', sp: '領角鴞', fur: '#a88460', in: '#f3e3c4', cl: '#a890c8' }, cat: { n: '阿石', sp: '石虎', fur: '#d0a468', in: '#fbf0dc', cl: '#d6806c' },
  granny: { n: '山羊奶奶', sp: '山羊', fur: '#f3e9d8', in: '#fffaf0', cl: '#c89ab8' }, bun: { n: '豆豆', sp: '小兔子', fur: '#f7efe4', in: '#fff', cl: '#ffc08a', kid: 1 }, pigchef: { n: '阿福老闆', sp: '小豬', fur: '#f7bcb4', in: '#fbd8d0', cl: '#fffaf0' },
  squirrel: { n: '栗栗', sp: '松鼠', fur: '#b8703c', in: '#f7dcb8', cl: '#a8cc70' }, frog: { n: '跳跳', sp: '青蛙', fur: '#8cc06a', in: '#e8f3c8', cl: '#f29a94' }, dog: { n: '旺旺', sp: '小狗', fur: '#e8c08a', in: '#fff3dc', cl: '#6fa8c8' }
};
const NPC_IDS = Object.keys(NPC);
// 日常服裝共用配色。全彩動物圖示沿用原圖，服裝出現在可動的居民身上。
const NPC_TAILOR = {
  rabbit: ['bibs','#648e75','#f6d88f'], otter: ['coat','#87aabd','#eaf3ed'],
  bear: ['vest','#737963','#e9c583'], pangolin: ['bibs','#917257','#e6bd7b'],
  owl: ['knit','#746789','#f2d4a3'], cat: ['coat','#637f9d','#f1cf7c'],
  granny: ['knit','#9c6e85','#f3d5c1'], bun: ['bibs','#b77964','#fcce8b'],
  pigchef: ['apron','#986551','#fff0d7'], squirrel: ['apron','#70824d','#ebd6a1'],
  frog: ['bibs','#5c898d','#f4d47a'], dog: ['vest','#617685','#c8ddb6']
};
function npcClothes(id) {
  const [style,dark,light] = NPC_TAILOR[id];
  const seam = 'stroke-width="1.5"';
  const pocket = '<path d="M67 162H93V176Q80 184 67 176Z"/><path d="M70 166H90"/>';
  if (style === 'bibs' || style === 'apron') {
    const apron = style === 'apron';
    return `<path d="M54 124l8-3 8 25h20l8-25 8 3-7 26 8 36Q80 200 53 186l8-36Z" fill="${apron ? light : dark}" ${seam}/><g fill="${apron ? dark : light}" ${seam}><circle cx="66" cy="148" r="3"/><circle cx="94" cy="148" r="3"/></g><g ${seam}>${pocket}</g>`;
  }
  if (style === 'coat' || style === 'vest') {
    const split = id === 'bear' ? '<path d="M61 126l19 21 19-21" stroke="#fff7e3" stroke-width="5"/>' : `<path d="M55 125l25 22 25-22-11-4-14 12-14-12Z" fill="${light}"/>`;
    return `<g ${seam}><path d="M52 126Q61 121 67 125L80 147 92 125Q103 121 108 126L112 190Q80 200 48 190Z" fill="${dark}"/>${split}<path d="M80 147V191 M53 169H65 M94 169h13"/><circle cx="85" cy="158" r="2" fill="${light}"/><circle cx="85" cy="175" r="2" fill="${light}"/></g>`;
  }
  return `<g ${seam}><path d="M47 133Q80 154 113 133L117 147Q80 168 43 147Z" fill="${dark}"/><path d="M45 177Q80 187 115 177" stroke="${dark}" stroke-width="6"/><path d="m56 145 8-5 8 8 8-5 8 5 8-8 8 5" stroke="${light}" stroke-width="3"/></g>`;
}
const NPC_PAINT = {
  rabbit: 'rabbit', otter: 'otter', bear: 'blackBear', pangolin: 'pangolin',
  owl: 'owl', cat: 'leopardCat', granny: 'goat', bun: 'resident_bun',
  pigchef: 'resident_pigchef', squirrel: 'resident_squirrel', frog: 'treeFrog', dog: 'dogGolden'
};
function npcPortrait(id) {
  const image = NPC_PAINT[id];
  const src = TRY_IMG[image] || (image.startsWith('resident_') ? `img/${image}.webp` : `../img/friends/${image}.webp`);
  const size = id === 'bun' ? 138 : 160;
  return svg(160, 220, `<image class="resident-paint" href="${src}" x="${(160 - size) / 2}" y="${206 - size}" width="${size}" height="${size}"/>`, 0);
}
const EARS = {
  rabbit: c => `<path d="M58 40 Q38 -14 52 -18 Q68 -14 72 34Z" fill="${c.fur}"/><path d="M59 26 Q50 -4 54 -8 Q62 -4 66 26Z" fill="#f2b0a8" stroke="none"/><path d="M102 40 Q122 -14 108 -18 Q92 -14 88 34Z" fill="${c.fur}"/><path d="M101 26 Q110 -4 106 -8 Q98 -4 94 26Z" fill="#f2b0a8" stroke="none"/>`,
  round: c => `<circle cx="42" cy="38" r="15" fill="${c.fur}"/><circle cx="42" cy="38" r="7" fill="${c.in}" stroke="none"/><circle cx="118" cy="38" r="15" fill="${c.fur}"/><circle cx="118" cy="38" r="7" fill="${c.in}" stroke="none"/>`,
  tri: c => `<path d="M36 52 L34 14 L66 32Z" fill="${c.fur}"/><path d="M42 42 L41 24 L56 33Z" fill="#f2b0a8" stroke="none"/><path d="M124 52 L126 14 L94 32Z" fill="${c.fur}"/><path d="M118 42 L119 24 L104 33Z" fill="#f2b0a8" stroke="none"/>`,
  small: c => `<circle cx="36" cy="56" r="9" fill="${c.fur}"/><circle cx="124" cy="56" r="9" fill="${c.fur}"/>`, tuft: c => `<path d="M40 48 L30 14 L62 34Z M120 48 L130 14 L98 34Z" fill="${c.fur}"/>`,
  goat: c => `<path d="M56 34 Q46 6 60 0 Q68 14 68 32Z M104 34 Q114 6 100 0 Q92 14 92 32Z" fill="#cbb088"/><path d="M36 58 Q8 54 10 72 Q24 80 38 70Z M124 58 Q152 54 150 72 Q136 80 122 70Z" fill="${c.fur}"/>`,
  pig: c => `<path d="M42 48 Q30 18 62 32Z M118 48 Q130 18 98 32Z" fill="#f29a94"/>`, frog: c => `<circle cx="54" cy="34" r="18" fill="${c.fur}"/><circle cx="106" cy="34" r="18" fill="${c.fur}"/>`, dog: c => `<path d="M42 40 Q14 40 20 84 Q38 92 44 64Z M118 40 Q146 40 140 84 Q122 92 116 64Z" fill="#b8804c"/>`
};
const EAR_OF = { rabbit: 'rabbit', bun: 'rabbit', bear: 'round', otter: 'small', pangolin: 'small', owl: 'tuft', cat: 'tri', granny: 'goat', pigchef: 'pig', squirrel: 'tri', frog: 'frog', dog: 'dog' };
const MARK = {
  otter: '<path d="M50 88 Q80 118 110 88 Q104 112 80 113 Q56 112 50 88Z" fill="#ecd8bc" stroke="none"/>', bear: '<ellipse cx="80" cy="90" rx="22" ry="16" fill="#c9a888" stroke="none"/>', cat: '<path d="M70 31 V52 M90 31 V52" stroke="#fff" stroke-width="5"/><path d="M80 30 V46 M34 74 l12 3 M34 86 l12 0 M126 74 l-12 3 M126 86 l-12 0" stroke="#7a5230" stroke-width="4"/>',
  pangolin: '<path d="M38 50 Q80 8 122 50 Q104 40 80 41 Q56 40 38 50Z" fill="#8a6a40"/><path d="M52 40 Q58 48 66 38 Q74 46 80 34 Q86 46 94 38 Q102 48 108 40" stroke-width="2"/>', owl: '<ellipse cx="60" cy="74" rx="21" ry="22" fill="#f3e3c4" stroke="none"/><ellipse cx="100" cy="74" rx="21" ry="22" fill="#f3e3c4" stroke="none"/>',
  squirrel: '<ellipse cx="80" cy="92" rx="24" ry="16" fill="#f7dcb8" stroke="none"/>', dog: '<path d="M62 32 Q80 60 98 32 Q90 27 80 27 Q70 27 62 32Z" fill="#fff3dc" stroke="none"/><ellipse cx="80" cy="92" rx="22" ry="15" fill="#fff3dc" stroke="none"/>', granny: '<path d="M68 112 Q80 140 92 112Z" fill="#fffaf0"/>'
};
const TAIL = {
  squirrel: '<path d="M108 192Q129 176 120 153Q111 115 137 100Q160 88 164 119Q164 135 152 142Q163 181 119 200Z" fill="#b8703c"/><path d="M126 176q25-35 11-61m-9 75q25-16 24-36" stroke="#8d593e" stroke-width="2"/>',
  cat: '<path d="M116 192 Q148 190 144 152" stroke-width="13"/><path d="M116 192 Q148 190 144 152" stroke="#d0a468" stroke-width="8"/><path d="M145 152v6m-1 7-7-1m6 12-8-2" stroke-width="3"/>',
  otter: '<path d="M108 182Q142 196 158 172Q154 201 116 210Z" fill="#8a6448"/>',
  pangolin: '<path d="M107 169Q138 175 159 205Q133 214 105 201Z" fill="#b8905c"/><path d="M131 179q-6 8-3 24m11-17q-3 8 1 17m5-10q0 8 3 11" stroke="#886841" stroke-width="2"/>',
  pigchef: '<path d="M110 181q31 4 37-15q2-10-6-9q-8 1-4 11q6 9 15 1" stroke="#c27d70" stroke-width="5"/>',
  dog: '<path d="M116 178 Q138 168 134 150" stroke-width="12"/><path d="M116 178 Q138 168 134 150" stroke="#e8c08a" stroke-width="7"/>'
};
const NOSE = { pigchef: '<ellipse cx="80" cy="84" rx="13" ry="9" fill="#f29a94"/><path d="M76 82 v4 M84 82 v4"/>', owl: '<path d="M73 80 L87 80 L80 92Z" fill="#f0b040"/>', frog: '' };
// 這些輪廓與花紋避開表情和裝飾的位置，診所仍可疊上疹子、口罩和繃帶。
const NPC_HEAD = {
  rabbit: 'M80 27C111 26 124 47 123 72Q123 96 97 113Q80 124 63 113Q37 96 37 72C36 47 49 26 80 27Z',
  pangolin: 'M80 26Q122 27 126 63Q129 84 99 101L85 114Q80 120 75 114L61 101Q31 84 34 63Q38 27 80 26Z',
  frog: 'M80 42Q109 42 129 56Q149 72 132 93Q115 111 80 109Q45 111 28 93Q11 72 31 56Q51 42 80 42Z',
  granny: 'M80 27Q123 28 122 60Q120 96 92 112Q80 123 68 112Q40 96 38 60Q37 28 80 27Z'
};
const NPC_FACE_DETAIL = {
  rabbit:'<path d="M63 92 44 86m19 10-19 2m53-6 19-6m-19 10 19 2" stroke="#8a6d58" stroke-width="1.4"/>',
  bun:'<path d="M63 92 44 86m19 10-19 2m53-6 19-6m-19 10 19 2" stroke="#9d8271" stroke-width="1.4"/>',
  otter:'<g fill="#9d7558" stroke="none"><circle cx="54" cy="91" r="2"/><circle cx="61" cy="94" r="2"/><circle cx="106" cy="91" r="2"/><circle cx="99" cy="94" r="2"/></g><path d="M58 94 42 91m17 7-15 5m58-9 16-3m-17 7 15 5" stroke="#966e52" stroke-width="1.6"/>',
  cat:'<g fill="#735137" stroke="none"><ellipse cx="47" cy="51" rx="4" ry="6"/><ellipse cx="113" cy="51" rx="4" ry="6"/><ellipse cx="61" cy="39" rx="4" ry="5"/><ellipse cx="99" cy="39" rx="4" ry="5"/><circle cx="41" cy="63" r="3"/><circle cx="119" cy="63" r="3"/></g>',
  owl:'<path d="M38 48l6 4m-10 7 6 4m82-15-6 4m10 7-6 4m-64 37 5 4 5-4m28 0 5 4 5-4" stroke="#77593d" stroke-width="2"/>',
  frog:'<path d="M32 79q13 15 30 17m66-17q-13 15-30 17" stroke="#d8edb0" stroke-width="4"/><circle cx="73" cy="67" r="1.5" fill="#588447"/><circle cx="87" cy="67" r="1.5" fill="#588447"/>'
};
/* 居民。o = { mood:'ok|happy|sad|sick|pain|sleep|wow', wear:{head,neck}, arm:'down|up|wave|belly|cheek|hold', spot:'rash|pox' 身上的疹子, hot:1 臉紅發燒, ov 最上層再蓋的 SVG, cl 衣服顏色, nobody 只要頭 } */
function npc(id, o = {}) {
  const c = NPC[id], md = o.mood || 'ok', cl = o.cl || c.cl, w = o.wear || {}, fy = id === 'frog' ? 34 : 70, ex = id === 'frog' ? 26 : 20;
  const eye = s => { const x = 80 + s * ex; if (md === 'happy') return `<path d="M${x - 7} ${fy + 2} Q${x} ${fy - 8} ${x + 7} ${fy + 2}" stroke-width="4"/>`; if (md === 'sleep') return `<path d="M${x - 7} ${fy} Q${x} ${fy + 7} ${x + 7} ${fy}" stroke-width="4"/>`; if (md === 'pain') return `<path d="M${x - 6 * s} ${fy - 5} L${x + 5 * s} ${fy} L${x - 6 * s} ${fy + 5}" stroke-width="4"/>`; const r = md === 'wow' ? 8 : 6.5; return `${id === 'frog' || id === 'owl' ? `<circle cx="${x}" cy="${fy}" r="12" fill="#fff" stroke-width="2"/>` : ''}<circle cx="${x}" cy="${fy}" r="${r}" fill="#33241a" stroke="none"/><circle cx="${x + 2}" cy="${fy - 2.5}" r="2.2" fill="#fff" stroke="none"/>${md === 'sick' ? `<path d="M${x - 9} ${fy - 6} Q${x} ${fy - 3} ${x + 9} ${fy - 6} V${fy - 10} H${x - 9}Z" fill="${c.fur}" stroke="none"/><path d="M${x - 8} ${fy - 4} H${x + 8}" stroke-width="3"/>` : ''}${md === 'sad' || md === 'sick' ? `<path d="M${x - 8 * s} ${fy - 17} L${x + 6 * s} ${fy - 13}" stroke-width="3"/>` : ''}`; };
  const my = id === 'frog' ? 84 : 95, mouth = id === 'owl' ? '' : { ok: `<path d="M72 ${my - 2} Q80 ${my + 5} 88 ${my - 2}" stroke-width="3"/>`, happy: `<path d="M68 ${my - 3} Q80 ${my + 16} 92 ${my - 3}Z" fill="#e5706a"/>`, sad: `<path d="M72 ${my + 5} Q80 ${my - 3} 88 ${my + 5}" stroke-width="3"/>`, sick: `<path d="M70 ${my + 2} q5 -5 10 0 t10 0" stroke-width="3"/>`, pain: `<path d="M70 ${my + 5} Q80 ${my - 6} 90 ${my + 5}Z" fill="#e5706a"/>`, sleep: `<path d="M76 ${my} q4 4 8 0" stroke-width="3"/>`, wow: `<ellipse cx="80" cy="${my + 2}" rx="6" ry="8" fill="#e5706a"/>` }[md];
  const nose = id in NOSE ? NOSE[id] : '<path d="M74 82 Q80 79 86 82 Q84 89 80 89 Q76 89 74 82Z" fill="#6a4a40"/>', hot = o.hot || md === 'sick';
  const cheek = `<ellipse cx="46" cy="88" rx="9" ry="6" fill="#f58f86" opacity="${hot ? .85 : .45}" stroke="none"/><ellipse cx="114" cy="88" rx="9" ry="6" fill="#f58f86" opacity="${hot ? .85 : .45}" stroke="none"/>${o.hot ? '<path d="M112 38 q8 10 2 14 q-8 0 -2 -14Z" fill="#8fd0f0" stroke-width="2"/>' : ''}`;
  const spot = o.spot ? [[52, 52], [104, 48], [98, 104], [62, 108], [116, 72], [40, 72]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${o.spot === 'pox' ? 4 : 5}" fill="${o.spot === 'pox' ? '#ffd8d0' : '#f07a70'}" stroke="${o.spot === 'pox' ? '#d8604c' : 'none'}" stroke-width="2"/>`).join('') : '';
  const A = { down: [[34, 158], [126, 158]], up: [[26, 104], [134, 104]], wave: [[34, 158], [136, 100]], belly: [[66, 162], [94, 162]], cheek: [[34, 158], [122, 98]], hold: [[58, 148], [102, 148]] }[o.arm || 'down'];
  const arm = (x0, [x, y]) => `<path d="M${x0} 130 Q${(x0 + x) / 2 + (x0 < 80 ? -8 : 8)} ${(130 + y) / 2 + 4} ${x} ${y}" stroke-width="21"/><path d="M${x0} 130 Q${(x0 + x) / 2 + (x0 < 80 ? -8 : 8)} ${(130 + y) / 2 + 4} ${x} ${y}" stroke="${cl}" stroke-width="16"/><circle cx="${x}" cy="${y}" r="9" fill="${c.fur}"/>`;
  const arms = arm(50, A[0]) + arm(110, A[1]);
  const body = `${TAIL[id] || ''}<ellipse cx="62" cy="204" rx="16" ry="9" fill="${c.fur}"/><ellipse cx="98" cy="204" rx="16" ry="9" fill="${c.fur}"/><path d="M50 122 Q80 108 110 122 Q124 160 116 196 Q80 206 44 196 Q36 160 50 122Z" fill="${cl}"/>${o.cl ? '' : npcClothes(id)}`;
  const hatY = id === 'frog' ? 17 : 34, face = `${EARS[EAR_OF[id]](c)}<path d="${NPC_HEAD[id] || 'M80 26 Q132 26 131 74 Q128 118 80 118 Q32 118 29 74 Q28 26 80 26Z'}" fill="${c.fur}"/>${MARK[id] || ''}${NPC_FACE_DETAIL[id] || ''}${spot}${cheek}${eye(-1)}${eye(1)}${nose}${mouth}${id === 'granny' ? '<g stroke-width="2.5"><circle cx="60" cy="70" r="13"/><circle cx="100" cy="70" r="13"/><path d="M73 70 h14"/></g>' : ''}`;
  const g = c.kid ? 'transform="translate(20 53) scale(.76)"' : '';
  const fur = aid(), cloth = aid();
  const wash = (name, color, light, shade) => `<radialGradient id="${name}" cx="38%" cy="28%" r="76%"><stop stop-color="${light}"/><stop offset=".54" stop-color="${color}"/><stop offset="1" stop-color="${shade}"/></radialGradient>`;
  const texture = (color, amt) => {
    const n = parseInt(color.slice(1), 16);
    return `rgb(${[16, 8, 0].map(bit => {
      const base = n >> bit & 255;
      return Math.round(base + ((amt > 0 ? 255 : 60) - base) * Math.abs(amt));
    }).join(',')})`;
  };
  const paint = part => part.replaceAll(`fill="${c.fur}"`, `fill="url(#${fur})"`).replaceAll(`fill="${cl}"`, `fill="url(#${cloth})"`);
  return `<svg viewBox="0 0 160 220" width="100%" height="100%" style="display:block;overflow:visible"><defs>${wash(fur, c.fur, texture(c.fur, .25), texture(c.fur, -.3))}${wash(cloth, cl, texture(cl, .35), texture(cl, -.23))}</defs><g fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" ${g}>${o.nobody ? '' : `<ellipse cx="80" cy="212" rx="48" ry="7" fill="#33401a" opacity=".16" stroke="none"/>${paint(body)}${o.arm && /belly|hold|cheek|up/.test(o.arm) ? '' : paint(arms)}`}${paint(face)}${o.nobody ? '' : `${w.neck ? `<g transform="translate(80 121) scale(1.1)">${craftWear(w.neck)}</g>` : ''}${o.arm && /belly|hold|cheek|up/.test(o.arm) ? paint(arms) : ''}`}${w.head ? `<g transform="translate(80 ${hatY}) scale(1.35)">${craftWear(w.head)}</g>` : ''}${o.ov || ''}</g></svg>`;
}
const who = (id, mood) => {
  const wear = T && T.wear[id];
  return { n: NPC[id].n, pic: mood && !['ok', 'happy'].includes(mood) || wear?.head || wear?.neck
    ? npc(id, { mood, wear }) : npcPortrait(id) };
};

/* ---------- 花園鰻(img/eels 縮小的圖,200×360) ---------- */
const TRY_IMG = {};      // 打包成單一檔案時,把圖放在這裡(tools/try_pack.js)
const eelSrc = f => TRY_IMG[f] || `img/${f}.webp`;
// o = { mood:'happy|eat|yawn', wear:{head,neck}, hair:'髮型 SVG'(頭頂為 (0,0),寬約 60) }
function eelPic(k = T.eel, o = {}) {
  const f = `eel_${k}${o.mood ? '_' + o.mood : ''}`, small = ['eel_a_yawn', 'eel_a_happy', 'eel_a_eat', 'eel_b_happy', 'eel_b_eat'].includes(f), B = small ? [-23.35, 2.4, 257.8, 343.7] : [-17, 19, 233.3, 311], w = o.wear || T.wear['eel' + k] || {};
  return `<svg viewBox="0 0 200 360" width="100%" height="100%" style="display:block;overflow:visible"><image href="${eelSrc(f)}" x="${B[0]}" y="${B[1]}" width="${B[2]}" height="${B[3]}"/><g fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${w.neck ? `<g transform="translate(72 150) rotate(8) scale(1.45)">${craftWear(w.neck)}</g>` : ''}${o.hair ? `<g transform="translate(100 40) rotate(-12) scale(1.3)">${o.hair}</g>` : ''}${w.head ? `<g transform="translate(100 42) rotate(-12) scale(1.45)">${craftWear(w.head)}</g>` : ''}</g></svg>`;
}
const EEL_N = { a: '橘白鰻', b: '黑斑鰻' };

/* ---------- 飾品(手作桌做的東西) ----------
   一件 = { id, type, n 名字, c:[主色, 花紋色, 邊色], pat:'plain|stripe|dot|check|star|tie', deco:[{ k:'flower|leaf|star|heart|button|shell', c }], beads:[{ k:'ball|star|heart|wood|shell', c }] }
   戴的位置 CRAFT_AT:head 頭、neck 脖子、null 不能戴。craftWear 的座標:head 以頭頂為 (0,0) 往上畫、寬 60;neck 以脖子為 (0,0) 往下垂、寬 60 */
const CRAFT_AT = { scarf: 'neck', bandana: 'neck', beads: 'neck', bell: 'neck', crown: 'head', bow: 'head', beanie: 'head', straw: 'head', party: 'head', card: null };
const CRAFT_N = { scarf: '圍巾', bandana: '領巾', beads: '項鍊', bell: '鈴鐺', crown: '花圈', bow: '蝴蝶結', beanie: '毛帽', straw: '草帽', party: '派對帽', card: '壓花卡片' };
const decoPic = (k, c, x = 0, y = 0, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" stroke-width="1.6">${{
  flower: `${[0, 72, 144, 216, 288].map(r => `<ellipse cy="-5" rx="3.6" ry="4.6" transform="rotate(${r})" fill="${c}"/>`).join('')}<circle r="2.8" fill="#ffd24d"/>`, leaf: `<path d="M0 8 Q-7 0 0 -9 Q7 0 0 8 M0 8 V-3" fill="${c}"/>`, star: `<path d="M0 -8 L2.4 -2.6 L8 -2 L3.8 2 L5 8 L0 5 L-5 8 L-3.8 2 L-8 -2 L-2.4 -2.6Z" fill="${c}"/>`, heart: `<path d="M0 7 Q-9 0 -7 -4 Q-4 -8 0 -3 Q4 -8 7 -4 Q9 0 0 7Z" fill="${c}"/>`,
  button: `<circle r="6" fill="${c}"/><circle cx="-1.8" r=".9" fill="${INK}"/><circle cx="1.8" r=".9" fill="${INK}"/>`, shell: `<path d="M0 7 L-7 -1 Q-5 -7 0 -7 Q5 -7 7 -1Z M0 7 V-7 M0 7 L-4 -6 M0 7 L4 -6" fill="${c}"/>`, ball: `<circle r="5.4" fill="${c}"/><circle cx="-1.8" cy="-1.8" r="1.2" fill="#fff" stroke="none"/>`, wood: `<rect x="-5" y="-4" width="10" height="8" rx="3" fill="${c}"/>`
}[k] || ''}</g>`;
// 布或毛線的花紋:在 (x,y,w,h) 的範圍裡畫,再用 path d 裁切
function patFill(i, x, y, w, h, d) {
  const [a, b = '#fff', e = b] = i.c || ['#f29a94'], id = aid(); let p = '';
  if (i.pat === 'stripe') for (let k = 0; k < w; k += 10) p += `<rect x="${x + k}" y="${y}" width="5" height="${h}" fill="${k % 20 ? e : b}"/>`;
  else if (i.pat === 'dot') for (let r = 0, yy = y + 4; yy < y + h + 4; yy += 8, r++) for (let xx = x + (r % 2 ? 9 : 4); xx < x + w; xx += 10) p += `<circle cx="${xx}" cy="${yy}" r="2.4" fill="${r % 2 ? e : b}"/>`;
  else if (i.pat === 'check') { for (let k = 0; k < w; k += 12) p += `<rect x="${x + k}" y="${y}" width="6" height="${h}" fill="${b}" opacity=".7"/>`; for (let k = 0; k < h; k += 12) p += `<rect x="${x}" y="${y + k}" width="${w}" height="6" fill="${e}" opacity=".7"/>`; }
  else if (i.pat === 'star') for (let r = 0, yy = y + 6; yy < y + h; yy += 13, r++) for (let xx = x + (r % 2 ? 14 : 6); xx < x + w; xx += 16) p += decoPic('star', r % 2 ? e : b, xx, yy, .5).replace('stroke-width="1.6"', 'stroke="none"');
  else if (i.pat === 'tie') for (let r = Math.max(w, h) * .6, k = 0; r > 3; r -= 6, k++) p += `<circle cx="${x + w / 2}" cy="${y + h / 2}" r="${r}" fill="${[b, a, e][k % 3]}"/>`;
  return `<path d="${d}" fill="${a}"/>${p ? `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})" stroke="none">${p}</g><path d="${d}"/>` : ''}`;
}
function craftWear(i) {
  const c = i.c || ['#f29a94', '#fff', '#fff'], D = i.deco || [];
  if (i.type === 'scarf') return patFill(i, 4, 0, 20, 46, 'M8 2 L22 2 L25 42 L9 44Z') + `<path d="M11 44 v5 M16 44 v5 M21 43 v5" stroke-width="2"/>` + patFill(i, -32, -11, 64, 22, 'M-29 -9 Q0 4 29 -9 Q33 0 29 8 Q0 20 -29 8 Q-33 0 -29 -9Z') + D.slice(0, 2).map((d, k) => decoPic(d.k, d.c, k ? 16 : -14, k ? 30 : 6, 1)).join('');
  if (i.type === 'bandana') return patFill(i, -32, -9, 64, 46, 'M-30 -8 Q0 6 30 -8 Q22 16 0 34 Q-22 16 -30 -8Z') + D.slice(0, 3).map((d, k) => decoPic(d.k, d.c, [0, -13, 13][k], [18, 6, 6][k], .9)).join('');
  if (i.type === 'beads') { const B = i.beads || []; return `<path d="M-29 -7 Q0 34 29 -7" stroke="#a5733f" stroke-width="2"/>` + B.map((b, k) => { const t = B.length < 2 ? .5 : (k + .5) / B.length, x = -29 + 58 * t, y = -7 + 41 * 2 * t * (1 - t); return decoPic(b.k, b.c, x, y, B.length > 7 ? .8 : 1); }).join(''); }
  if (i.type === 'bell') return `<path d="M-29 -7 Q0 16 29 -7" stroke="${c[0]}" stroke-width="7"/><path d="M-9 20 Q-9 4 0 4 Q9 4 9 20 L12 23 H-12Z" fill="#ffd24d"/><circle cy="25" r="3" fill="#d99a2c"/>`;
  if (i.type === 'crown') return `<path d="M-28 3 Q0 -13 28 3" stroke="#5f9a4a" stroke-width="5"/>` + (D.length ? D : [{ k: 'flower', c: '#ff9db8' }]).map((d, k, A) => { const t = A.length < 2 ? .5 : k / (A.length - 1); return decoPic(d.k, d.c, -25 + 50 * t, 1 - 26 * t * (1 - t), 1.15); }).join('');
  if (i.type === 'bow') return patFill(i, -26, -22, 24, 26, 'M0 -7 Q-24 -26 -25 -9 Q-24 6 0 -7Z') + patFill(i, 1, -22, 26, 26, 'M0 -7 Q24 -26 25 -9 Q24 6 0 -7Z') + `<circle cy="-7" r="5" fill="${c[1] || c[0]}"/>` + D.slice(0, 1).map(d => decoPic(d.k, d.c, 0, -7, .8)).join('');
  if (i.type === 'beanie') return patFill(i, -27, -34, 54, 36, 'M-26 0 Q-27 -33 0 -33 Q27 -33 26 0Z') + `<path d="M-29 -5 Q0 -14 29 -5 V4 Q0 -4 -29 4Z" fill="${c[1] || '#fff'}"/><circle cy="-36" r="7" fill="${c[2] || c[1] || '#fff'}"/>` + D.slice(0, 1).map(d => decoPic(d.k, d.c, 0, -18, 1.1)).join('');
  if (i.type === 'straw') return `<path d="M-42 2 Q0 -14 42 2 Q36 12 0 6 Q-36 12 -42 2Z" fill="#f0d08a"/><path d="M-22 -2 Q-22 -26 0 -26 Q22 -26 22 -2 Q0 -9 -22 -2Z" fill="#f0d08a"/><path d="M-22 -3 Q0 -11 22 -3 V-9 Q0 -17 -22 -9Z" fill="${c[0]}"/>` + D.slice(0, 2).map((d, k) => decoPic(d.k, d.c, k ? 6 : 16, -8, 1)).join('');
  if (i.type === 'party') return patFill(i, -20, -46, 40, 48, 'M-19 0 Q0 -8 19 0 L0 -44Z') + decoPic('star', '#ffd24d', 0, -45, 1);
  return '';
}
function craftIcon(i) {
  if (i.type === 'card') return svg(60, 60, `<rect x="8" y="4" width="44" height="52" rx="3" fill="${(i.c || ['#fffaf0'])[0]}"/>` + (i.deco || []).map(d => decoPic(d.k, d.c, 8 + (d.x == null ? .5 : d.x) * 44, 4 + (d.y == null ? .5 : d.y) * 52, d.s || 1)).join(''), 2);
  const at = CRAFT_AT[i.type]; return svg(70, 60, `<g transform="translate(35 ${at === 'head' ? (i.type === 'party' || i.type === 'beanie' ? 50 : 38) : 16}) scale(.95)">${craftWear(i)}</g>`, 2);
}
const wearOn = (id, item) => { const at = CRAFT_AT[item.type]; if (!at) return false; (T.wear[id] = T.wear[id] || {})[at] = item; save(); return true; };      // id:'eela'、'eelb'、居民 id、動物的 id
