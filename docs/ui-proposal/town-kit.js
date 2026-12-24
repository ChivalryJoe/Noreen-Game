'use strict';
/* 樣稿共用(PROTOTYPE,不是遊戲的一部分):town-styles.html 和 town-dessert.html 都用。座標和 townmap.js 一樣 */
/* ---------- 共用:座標、小工具 ---------- */
const LOT = { farm: ['農場', 10, 142], ranch: ['牧場', 190, 142], factory: ['加工坊', 370, 142], shop: ['雜貨舖', 550, 142], bank: ['銀行', 730, 142], station: ['車站', 6, 310], florist: ['花店', 848, 310], port: ['漁港', 6, 474], cafe: ['小餐館', 848, 474] };
const ROAD = 'M95 296 Q200 330 330 400 M275 296 Q330 340 390 380 M455 296 L470 370 M635 296 Q610 340 590 380 M815 296 Q740 340 680 400 M150 440 Q200 460 230 470 M150 590 Q210 580 280 550 M870 440 L790 470 M870 600 Q800 590 740 550';
const WATER = 'M0 560 Q90 548 150 600 Q196 650 170 768 H0Z', BANK = 'M0 560 Q90 548 150 600 Q196 650 170 768';
const LAND = 'M0 250 Q260 214 512 238 T1024 234 V768 H0Z';
let P = '', DEFS = {};      // 每一種風格自己的前綴和漸層,id 才不會撞在一起
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const lt = (c, t = .4) => mix(c, '#ffffff', t), dk = (c, t = .2) => mix(c, '#5a3050', t);
const def = (key, f) => { const id = P + key.replace(/\W/g, ''); if (!DEFS[id]) DEFS[id] = f(id); return `url(#${id})`; };
const V = (c, d = dk(c, .12)) => def('v' + c + d, id => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lt(c, .3)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></linearGradient>`);
const R = c => def('r' + c, id => `<radialGradient id="${id}" cx=".36" cy=".24" r=".95"><stop offset="0" stop-color="${lt(c, .55)}"/><stop offset=".45" stop-color="${c}"/><stop offset="1" stop-color="${dk(c, .24)}"/></radialGradient>`);
const pat = (key, w, h, s) => def(key, id => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${s}</pattern>`);
const N = 'stroke="none"';
const pa = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
const ln = (d, c, w, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const el = (cx, cy, rx, ry, f, x = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${x}/>`;
const ci = (cx, cy, r, f, x = '') => el(cx, cy, r, r, f, x);
const re = (x, y, w, h, r, f, k = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${k}/>`;
const at = (x, y, s, i, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${i}</g>`;
const tx = (x, y, s, c, t, a = 'middle') => `<text x="${x}" y="${y}" font-size="${s}" fill="${c}" text-anchor="${a}">${t}</text>`;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const star = (r, k = .5, n = 5) => 'M' + Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI * i / n - Math.PI / 2, q = i % 2 ? r * k : r; return (q * Math.cos(a)).toFixed(1) + ' ' + (q * Math.sin(a)).toFixed(1); }).join('L') + 'Z';
const ring = (cx, cy, rx, ry, n, f) => Array.from({ length: n }, (_, i) => { const a = 2 * Math.PI * i / n; return f(+(cx + rx * Math.cos(a)).toFixed(1), +(cy + ry * Math.sin(a)).toFixed(1), i); }).join('');
const door = (x, y, w, h, f, k = '#ffd76a') => pa(`M${x - w / 2} ${y} V${y - h + w / 2} a${w / 2} ${w / 2} 0 0 1 ${w} 0 V${y}Z`, f) + ci(x + w * .27, y - h * .38, 2.2, k, N);
const win = (x, y, r, f, c) => ci(x, y, r, f) + ln(`M${x - r} ${y} H${x + r} M${x} ${y - r} V${y + r}`, c, 1.8);
const drip = (x, y, w, n, L, f, x2 = '') => { const s = w / n; let d = `M${x} ${y} H${x + w} V${y + 5}`; for (let i = 0; i < n; i++) d += `q${-s / 2} ${L[i % L.length] * 2} ${-s} 0`; return pa(d + 'Z', f, x2); };
const puffs = (L, f, x = '') => L.map(([a, b, r]) => ci(a, b, r, f, x)).join('');
const heart = 'M0 9 C-16 -2 -9 -13 0 -5 C9 -13 16 -2 0 9Z';
// 散在地上的小東西:避開房子、廣場、水和按鈕
const scatter = (seed, n, f) => { const r = rng(seed); let s = '', k = 0; for (let i = 0; i < 900 && k < n; i++) { const x = 20 + r() * 984, y = 318 + r() * 360; if (((x - 512) / 345) ** 2 + ((y - 486) / 162) ** 2 < 1 || (x < 196 && y > 300) || (x > 836 && y < 652)) continue; s += f(Math.round(x), Math.round(y), k++, r); } return s; };

/* 招牌小圖,中心在 0,0,大約 ±15 */
const EM = {
  farm: pa('M-8 -4 Q0 -10 8 -4 Q6 8 1 15 Q0 16 -1 15 Q-6 8 -8 -4Z', '#ff9550') + pa('M0 -6 Q-10 -10 -7 -17 Q-1 -15 0 -10 Q1 -15 7 -17 Q10 -10 0 -6Z', '#74c465'),
  ranch: pa('M-6 -12 H6 V-7 Q10 -3 10 2 V12 Q10 15 7 15 H-7 Q-10 15 -10 12 V2 Q-10 -3 -6 -7Z', '#ffffff') + pa('M-10 3 Q-5 0 0 3 T10 3 V12 Q10 15 7 15 H-7 Q-10 15 -10 12Z', '#a9ddf5') + re(-7, -17, 14, 6, 2, '#ff9db5'),
  factory: Array.from({ length: 8 }, (_, i) => `<rect x="-3.5" y="-15" width="7" height="8" rx="2" fill="#ffc75f" transform="rotate(${i * 45})"/>`).join('') + ci(0, 0, 10.5, '#ffc75f') + ci(0, 0, 4, '#fff6df'),
  shop: ln('M-6 -4 Q-6 -15 0 -15 Q6 -15 6 -4', '#c98452', 3) + pa('M-12 -5 H12 L9 14 H-9Z', '#ffb3c4') + at(0, 5, .55, pa(heart, '#ffffff', N)),
  bank: ci(0, 0, 14, '#ffd25e') + ci(0, 0, 10, '#ffe79a', N) + pa(star(8), '#f5ad3a', N),
  port: ln('M0 -16 V6', '#a8743c', 3) + pa('M2 -15 L13 3 H2Z', '#ffffff') + pa('M-2 -11 L-11 3 H-2Z', '#ff9db5') + pa('M-14 6 H14 Q11 15 5 15 H-5 Q-11 15 -14 6Z', '#6bb7e6'),
  station: re(-12, -14, 24, 25, 7, '#ff8f80') + re(-8, -10, 16, 9, 3, '#d8f2ff') + ci(-6, 5, 2.6, '#fff0a8') + ci(6, 5, 2.6, '#fff0a8') + re(-14, 10, 28, 5, 2.5, '#8d7bb0'),
  florist: ring(0, 0, 8.5, 8.5, 5, (x, y) => ci(x, y, 6.6, '#ff9dbd')) + ci(0, 0, 5, '#ffd95e'),
  cafe: ln('M10 -3 Q18 -3 16 4 Q14 9 8 8', '#e39a72', 3.4) + pa('M-12 -6 H11 Q12 13 0 14 Q-12 13 -12 -6Z', '#ffffff') + el(-.5, -6, 11.5, 3.4, '#a9714b') + ln('M-4 -11 q-3-3 0-6 M3 -11 q-3-3 0-6', '#ffffff', 2.2)
};
const em = (b, x, y, s, c, w = 2.2) => at(x, y, s, `<g ${c ? `stroke="${c}" stroke-width="${w}" stroke-linejoin="round"` : ''}>${EM[b]}</g>`);
/* 下排按鈕的小圖 */
const IC = {
  '佈告欄': re(-13, -11, 26, 21, 4, '#d99a5a') + re(-9, -7, 8, 11, 1, '#ffffff') + re(2, -7, 7, 8, 1, '#ffe27a'),
  '訪客': re(-13, -9, 26, 19, 4, '#ffffff') + pa('M-13 -7 L0 4 L13 -7', 'none', 'stroke="#e58aa5" stroke-width="2.4"') + at(0, 3, .55, pa(heart, '#ff7f9f')),
  '建設': at(0, 0, 1, re(-3, -6, 6, 20, 3, '#c98a4a') + re(-11, -13, 22, 10, 4, '#8fa3c0'), 25),
  '佈置': ln('M0 13 V0 M0 10 Q-8 8 -8 2', '#66b45a', 3.4) + pa('M-8 -13 L-3 -8 L0 -14 L3 -8 L8 -13 Q11 2 0 3 Q-11 2 -8 -13Z', '#ff8fae'),
  '小鎮日記': re(-11, -13, 22, 26, 4, '#8cc8ee') + re(-11, -13, 6, 26, 2, '#5f9fd0') + pa(star(6), '#ffe27a')
};

/* 倒在地上的圓筒:樹幹車站、蛋糕捲車站 */
const roll = (side, face, line, swirl) => re(12, 40, 124, 80, 30, side) + el(134, 80, 26, 40, face) + swirl + ci(134, 86, 0, line);

/* ---------- 甜點、糖果共用 ---------- */
const SP = ['#ff8fae', '#ffd45e', '#8fd3f4', '#a5dd8e', '#c9a6f2'];
const cherry = (x, y, r = 9) => ln(`M${x} ${y - r} q2-10 10-12`, '#7cae5a', 2.6) + ci(x, y, r, R('#f0566a')) + ci(x - r * .35, y - r * .35, r * .22, '#ffffff', N);
const sprk = (L, C = SP) => L.map(([x, y, a], i) => `<path d="M-3 0 H3" transform="translate(${x} ${y}) rotate(${a})" stroke="${C[i % C.length]}" stroke-width="4" stroke-linecap="round"/>`).join('');
const hills = (y, C, f) => C.map((c, i) => at(i * 1024 / (C.length - 1), y, 1, f(c, i))).join('');
const lawn = (a, b, edge, r = 20) => pa(LAND, V(a, b)) + Array.from({ length: 28 }, (_, i) => ci(i * 39 - 8, 245 - Math.sin(i / 3) * 6, r, edge)).join('');
const plaza = (dy, rim, side, top) => ring(512, 484 + dy, 318, 136, 44, (x, y) => ci(x, y, 20, side)) + ring(512, 484, 318, 136, 44, (x, y) => ci(x, y, 20, rim)) + el(512, 484, 318, 136, top);
// 亮亮的糖果:同色系的邊、白色反光,沒有咖啡色外框
const gel = (d, c, x = '') => pa(d, R(c), `stroke="${dk(c, .16)}" stroke-width="2.6" stroke-linejoin="round" ${x}`), gc = (x, y, r, c) => ci(x, y, r, R(c), `stroke="${dk(c, .16)}" stroke-width="2.2"`) + el(x - r * .35, y - r * .4, r * .28, r * .17, '#ffffff', 'opacity=".85"');
const gb = (x, y, w, h, r, c) => re(x, y, w, h, r, V(c), `stroke="${dk(c, .16)}" stroke-width="2.6"`), sh = (d, w = 6) => ln(d, '#ffffff', w, 'opacity=".75"');
const cane = (d, w, c = '#ff6f8f') => ln(d, dk(c, .1), w + 4) + ln(d, '#ffffff', w) + `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="9 10"/>`;
const lol = (x, y, r, c) => gc(x, y, r, c) + ln(`M${x} ${y} q${r * .3} ${-r * .24} ${r * .34} ${r * .2} q${-r * .14} ${r * .5} ${-r * .72} ${r * .2} q${-r * .34} ${-r * .7} ${r * .34} ${-r * .96} q${r * .88} 0 ${r * .84} ${r * .84}`, '#ffffff', r * .2);
const sug = L => L.map(([x, y]) => ci(x, y, 1.8, '#ffffff', 'opacity=".9"')).join('');
const drop = (x, y, s, c) => at(x, y, s, gel('M-18 0 Q-16 -30 0 -32 Q16 -30 18 0 Q0 6 -18 0Z', c) + sug([[-8, -10], [0, -22], [8, -12], [-2, -8], [6, -24]]) + sh('M-9 -14 Q-7 -22 -3 -25', 3));

/* ---------- 組成一張畫面 ---------- */
const DECO = [['tree', 236, 442, 92], ['tree2', 800, 420, 84], ['lamp', 352, 418, 58], ['lamp', 672, 418, 58], ['fountain', 512, 492, 130], ['flower', 262, 648, 74], ['flower', 768, 648, 74], ['bench', 640, 640, 84], ['tree2', 212, 660, 74], ['tree', 822, 676, 84]];      // [代號, 中心 x, 腳底 y, 寬],和 TM_DECO 一樣
const PET = [['rabbit', 318, 512, 'farm'], ['otter', 700, 510], ['blackBear', 408, 578, 'ranch'], ['pangolin', 598, 566], ['owl', 420, 458], ['leopardCat', 728, 590], ['capybara', 510, 640, 'cafe']];      // [朋友, 中心 x, 腳底 y, 想要什麼];大小 87 = 遊戲裡的 66 × 1.32
const btn = (U, x, y, w, t, go, ic) => { const h = 50; return `<g data-box="${t}">` + (U.fat ? re(x, y + 6, w, h, U.r, U.fat) : '') + re(x, y, w, h, U.r, go ? U.go : U.bg, `stroke="${U.bd}" stroke-width="3.5"`) + (U.st ? re(x + 5, y + 5, w - 10, h - 10, U.r - 4, 'none', `stroke="${U.bd}" stroke-width="1.8" stroke-dasharray="6 5"`) : '') + '</g>' + (ic ? at(x + 28, y + 25, 1, ic) : '') + tx(x + w / 2 + (ic ? 16 : 0), y + 34, 24, U.tx, t); };
function scene(s, i) {
  P = 's' + (i + 1); DEFS = {}; const U = s.ui, D = s.deco();
  const lots = Object.entries(LOT).map(([b, [, x, y]]) => `<g transform="translate(${x} ${y})">${s.house(b)}</g>`).join('') + Object.values(LOT).map(([n, x, y]) => { const w = n.length * 21 + 30; return `<g transform="translate(${x} ${y})"><g data-box="${n}">${U.plate(85 - w / 2, 126, w)}</g>${tx(85, 150, 21, U.tx, n)}</g>`; }).join('');
  const deco = DECO.map(([k, x, y, w]) => [y, `<g transform="translate(${x - w / 2} ${y - w * 1.2}) scale(${w / 80})">${D[k]}</g>`]);
  const pets = PET.map(([f, x, y, q]) => [y, el(x, y, 36, 8, '#46301a', 'opacity=".24"') + `<image href="../../img/friends/${f}.webp" x="${x - 44}" y="${y - 85}" width="87" height="87" preserveAspectRatio="xMidYMax meet"/>` + (q ? re(x - 27, y - 142, 54, 50, 18, '#ffffff', `stroke="${U.fat || U.bd}" stroke-width="3"`) + pa(`M${x - 7} ${y - 93} h14 l-7 9Z`, U.fat || U.bd) + em(q, x, y - 117, 1.1, U.tx, 1.4) : '')]);
  const hud = `<g data-box="hud">${(U.fat ? re(12, 18, 540, 50, 25, U.fat) : '') + re(12, 12, 540, 50, U.r, U.bg, `stroke="${U.bd}" stroke-width="3.5"`)}</g>` + tx(34, 45, 23, U.tx, '溫馨小鎮 Lv 5', 'start') + re(206, 23, 156, 28, 14, mix(U.bar, '#ffffff', .72)) + re(206, 23, 100, 28, 14, U.bar) + tx(284, 43, 17, U.tx, '96 / 150') + at(388, 37, 1, re(-12, -8, 24, 8, 4, '#c98f5a') + re(-12, 1, 24, 8, 4, '#dcae78')) + tx(408, 45, 23, U.tx, '12', 'start') + em('bank', 462, 37, .9) + tx(484, 45, 23, U.tx, '350', 'start');
  let x = 88; const bar = Object.keys(IC).map((t, k) => { const w = t.length * 24 + 64, r = btn(U, x, 698, w, t, !k, IC[t]); x += w + 14; return r; }).join('');
  const body = s.ground() + lots + [...deco, ...pets].sort((a, b) => a[0] - b[0]).map(a => a[1]).join('') + hud + btn(U, 916, 12, 96, '返回') + btn(U, 916, 74, 96, '說明') + bar;
  return `<section id="town${i + 1}"><h2>${s.k || i + 1} 號:${s.n}</h2><p>${s.d}</p><svg viewBox="0 0 1024 768" role="img" aria-label="${s.k || i + 1} 號 ${s.n}"><defs>${Object.values(DEFS).join('')}</defs>${body}</svg></section>`;
}
/** 把一組風格畫到頁面上 */
function show(L) {
  document.getElementById('out').innerHTML = L.map(scene).join('');
  document.getElementById('nav').innerHTML = L.map((s, i) => `<a href="#town${i + 1}">${s.k || i + 1} ${s.n}</a>`).join('');
}
