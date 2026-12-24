'use strict';
/* 樣稿共用(PROTOTYPE,不是遊戲的一部分):農場和牧場的畫面、作物、動物。接在 town-kit.js 後面(小工具用它的),10 種風格在 farm-ranch-styles.html。
   座標和遊戲一樣:農場照 farm.js 的 FARM_X、FARM_Y,牧場照 pasture.js 的欄舍和草地範圍。
   每一種風格 T 決定「材質」T.f(路徑, 顏色),作物、動物、房子都經過它,所以換風格時整張圖一起變。 */
let T = null;
const S = (d, c, x = '') => T.f(d, c, x);
const oval = (x, y, a, b = a) => `M${x - a} ${y} a${a} ${b} 0 1 0 ${2 * a} 0 a${a} ${b} 0 1 0 ${-2 * a} 0Z`;
const rrect = (x, y, w, h, r) => `M${x + r} ${y} H${x + w - r} q${r} 0 ${r} ${r} V${y + h - r} q0 ${r} ${-r} ${r} H${x + r} q${-r} 0 ${-r} ${-r} V${y + r} q0 ${-r} ${r} ${-r}Z`;
const SE = (x, y, a, b, c) => S(oval(x, y, a, b), c), SR = (x, y, w, h, r, c) => S(rrect(x, y, w, h, r), c);
// 毛茸茸的一團:一圈小圓弧接成一條路徑
const fluff = (cx, cy, a, b, n) => { const Q = Array.from({ length: n }, (_, i) => [cx + a * Math.cos(2 * Math.PI * i / n), cy + b * Math.sin(2 * Math.PI * i / n)]), k = v => v.toFixed(1); return 'M' + k(Q[0][0]) + ' ' + k(Q[0][1]) + Q.map((p, i) => { const q = Q[(i + 1) % n], r = k(Math.hypot(q[0] - p[0], q[1] - p[1]) * .56); return `A${r} ${r} 0 0 1 ${k(q[0])} ${k(q[1])}`; }).join('') + 'Z'; };
const line = (c, w) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

/* ---------- 材質 ---------- */
const FIN = {
  crisp: (d, c, x) => pa(d, V(c), line(dk(c, .5), 3) + x),                      // 亮亮的漸層+同色深邊
  ink: (d, c, x) => pa(d, V(c), line('#6b4632', 3) + x),                        // 童話書:咖啡色線
  gel: (d, c, x) => pa(d, R(c), line(dk(c, .2), 2.4) + x),                      // 果凍、軟糖
  soft: (d, c, x) => pa(d, R(c), line(dk(c, .14), 2) + x),                      // 棉花糖
  clay: (d, c, x) => `<g transform="translate(0 4)">${pa(d, dk(c, .3), N)}</g>` + pa(d, R(c), N + x),      // 黏土:沒有線,下面有厚度
  felt: (d, c, x) => pa(d, dk(c, .34), line(dk(c, .34), 7)) + pa(d, c, line(c, 3.5) + x) + pa(d, 'none', `stroke="${mix(c, '#ffffff', .75)}" stroke-width="1.7" stroke-dasharray="5 4"`),      // 不織布+縫線
  glow: (d, c, x) => pa(d, 'none', line(c, 9) + ' opacity=".28"') + pa(d, V(c), line(lt(c, .6), 2.4) + x)      // 夜光
};

/* ---------- 動物:頭(也用在招牌、按鈕上),中心 0,0 ---------- */
const eye = (x, y, r = 4.4) => T.eye === 'btn' ? ci(x, y, r + 1, '#3d3040') + ci(x - 1.4, y, .9, '#fff') + ci(x + 1.4, y, .9, '#fff') : T.eye === 'zz' ? ln(`M${x - 5} ${y} q5 5 10 0`, '#3a2c4a', 2.6) : ci(x, y, r, '#33241f') + ci(x - r * .3, y - r * .38, r * .4, '#fff') + ci(x + r * .35, y + r * .4, r * .2, '#fff');
const cheek = (x, y, c = '#ff9aa8') => el(x, y, 5, 3.2, c, 'opacity=".75"');
const smile = (y, w = 5) => ln(`M${-w} ${y} q${w / 2} 4 ${w} 0 q${w / 2} 4 ${w} 0`, '#6a3f3a', 2);
const AC = { cow: '#ffffff', spot: '#4d4250', ox: '#d9934a', pig: '#ffb0b8', wool: '#ffffff', sface: '#f6d7b6', goat: '#fbeed6', gpatch: '#b98255', hen: '#e2a15e', chick: '#ffdf5a', duckh: '#3f9d63', duck: '#ece6da', turkey: '#8f5f42', muz: '#ffc3bb', horn: '#f1dcae', red: '#f0524e', beak: '#ffab3d', leg: '#f59a35' };
const ac = k => (T.ac || {})[k] || AC[k];
const HEAD = {
  cow: () => S('M-22 -12 Q-44 -22 -42 -6 Q-34 4 -22 -2Z M22 -12 Q44 -22 42 -6 Q34 4 22 -2Z', ac('cow')) + S('M-14 -20 Q-20 -34 -9 -36 Q-9 -28 -4 -22Z M14 -20 Q20 -34 9 -36 Q9 -28 4 -22Z', ac('horn')) + SE(0, 0, 28, 25, ac('cow')) + pa('M3 -23 Q24 -24 26 -4 Q22 10 10 6 Q0 -4 3 -23Z', ac('spot')) + SE(0, 14, 20, 12, ac('muz')) + el(-7, 12, 2.4, 3, '#b8615e') + el(7, 12, 2.4, 3, '#b8615e') + ln('M-5 19 q5 4 10 0', '#b8615e', 2) + eye(-11, -4) + (T.eye ? eye(12, -4) : ci(12, -4, 5.6, '#fff') + eye(12, -4, 4)),
  ox: () => S('M-22 -12 Q-44 -20 -42 -4 Q-34 6 -22 0Z M22 -12 Q44 -20 42 -4 Q34 6 22 0Z', ac('ox')) + S('M-12 -20 Q-34 -26 -28 -44 Q-20 -32 -4 -24Z M12 -20 Q34 -26 28 -44 Q20 -32 4 -24Z', ac('horn')) + SE(0, 0, 28, 25, ac('ox')) + SE(0, 14, 20, 12, '#ffe6c8') + el(-7, 12, 2.4, 3, '#8a5a3a') + el(7, 12, 2.4, 3, '#8a5a3a') + ln('M-5 19 q5 4 10 0', '#8a5a3a', 2) + eye(-12, -4) + eye(12, -4),
  pig: () => S('M-24 -8 Q-32 -32 -8 -24Z M24 -8 Q32 -32 8 -24Z', dk(ac('pig'), .12)) + SE(0, 0, 28, 25, ac('pig')) + SE(0, 8, 12, 9, dk(ac('pig'), .14)) + el(-4.5, 8, 2.2, 3.4, '#a84f5c') + el(4.5, 8, 2.2, 3.4, '#a84f5c') + eye(-14, -4) + eye(14, -4) + cheek(-20, 6, '#ff8296') + cheek(20, 6, '#ff8296'),
  sheep: () => S(fluff(0, -2, 26, 24, 11), ac('wool')) + S('M-16 0 Q-36 -4 -34 10 Q-24 16 -14 8Z M16 0 Q36 -4 34 10 Q24 16 14 8Z', ac('sface')) + SE(0, 5, 18, 19, ac('sface')) + S(fluff(0, -14, 15, 8, 7), ac('wool')) + eye(-8, 3) + eye(8, 3) + smile(13, 4) + cheek(-12, 11) + cheek(12, 11),
  goat: () => S('M-8 -18 Q-14 -42 -30 -40 Q-22 -30 -18 -14Z M8 -18 Q14 -42 30 -40 Q22 -30 18 -14Z', '#c2a27c') + S('M-18 -8 Q-42 -8 -40 6 Q-26 10 -16 2Z M18 -8 Q42 -8 40 6 Q26 10 16 2Z', ac('gpatch')) + S('M-7 20 Q0 44 7 20Z', '#ffffff') + S('M-22 -8 Q-20 -24 0 -24 Q20 -24 22 -8 Q22 24 0 25 Q-22 24 -22 -8Z', ac('goat')) + pa('M-6 -23 H6 L4 0 Q0 4 -4 0Z', ac('gpatch'), N) + eye(-11, -4) + eye(11, -4) + el(0, 12, 5, 3.4, '#e79a92') + ln('M0 15 v3 M-4 20 q4 3 8 0', '#8a5a4a', 2) + cheek(-14, 8) + cheek(14, 8),
  hen: () => S('M-10 -16 Q-16 -32 -4 -28 Q0 -40 6 -28 Q16 -30 11 -15Z', ac('red')) + SE(0, 0, 21, 20, ac('hen')) + S('M-5 10 Q-9 22 -2 22 Q0 18 2 22 Q9 22 5 10Z', ac('red')) + S('M-9 4 L0 -1 L9 4 L0 12Z', ac('beak')) + eye(-10, -4) + eye(10, -4) + cheek(-14, 5) + cheek(14, 5),
  chick: () => S('M-3 -18 Q-8 -30 0 -30 Q4 -36 6 -26 Q8 -20 3 -18Z', ac('chick')) + SE(0, 0, 21, 20, ac('chick')) + S('M-7 4 L0 0 L7 4 L0 10Z', ac('beak')) + eye(-9, -3) + eye(9, -3) + cheek(-14, 5) + cheek(14, 5),
  duck: () => SE(0, 0, 21, 20, ac('duckh')) + S('M-15 6 Q0 -4 15 6 Q12 15 0 14 Q-12 15 -15 6Z', ac('beak')) + ci(-3, 5, 1.2, '#a85c1a') + ci(3, 5, 1.2, '#a85c1a') + eye(-9, -5) + eye(9, -5),
  turkey: () => SE(0, 0, 18, 18, '#9cc4e4') + S('M-5 6 Q-10 28 0 28 Q10 28 5 6Z', ac('red')) + S('M-7 2 L0 -2 L7 2 L0 9Z', ac('beak')) + eye(-8, -4, 3.8) + eye(8, -4, 3.8)
};
const badge = (sp, x, y, s, c = '#ffffff') => at(x, y, s, SE(0, 0, 44, 42, c) + at(0, sp === 'goat' || sp === 'ox' ? 6 : 2, .92, HEAD[sp]()));

/* ---------- 動物:全身,腳底在 0,0。寬約 110 ---------- */
const quad = (sp, body, legc, hoof, extra = '', back = '') => {
  const L = T.leg || 22, y = -L, h = T.hs || 1, B = T.puff && sp !== 'sheep' ? fluff(10, y - 22, 38, 23, 12) : `M-32 ${y - 24} Q-34 ${y - 52} 8 ${y - 50} Q52 ${y - 52} 54 ${y - 22} Q54 ${y + 6} 10 ${y + 6} Q-32 ${y + 6} -32 ${y - 24}Z`;
  const leg = x => SR(x, y - 6, 15, L + 6, 6, legc) + pa(`M${x + 1} -6 h13 v2 q0 4 -4 4 h-5 q-4 0 -4 -4Z`, hoof, N);
  return el(10, 1, 52, 8, T.shade || '#2f4a1e', 'opacity=".22"') + back + leg(-20) + leg(26) + leg(-4) + leg(40) + S(sp === 'sheep' ? fluff(10, y - 22, 40, 26, 12) : B, body) + extra.replace(/Y(-?\d+)/g, (_, n) => y + +n) + at(-26, y - 44, h, HEAD[sp]());
};
const BODY = {
  cow: () => quad('cow', ac('cow'), ac('cow'), '#6a5048', (T.spot ? [[6, -34, 1.1], [34, -26, 1.3], [20, -6, .8]].map(([x, y, s]) => at(x, y - (T.leg || 22), s, T.spot(ac('spot')))).join('') : pa('M0 Y-46 q20 -4 20 12 q-6 14 -18 6 q-10 -8 -2 -18Z M34 Y-34 q18 -4 18 14 q-6 14 -18 8 q-10 -12 0 -22Z', ac('spot'), N)) + S('M14 Y2 q0 14 12 14 q12 0 12 -14Z', '#ffb0b4'), `<g transform="translate(0 ${-(T.leg || 22)})">${ln('M52 -36 Q70 -34 64 -10', dk(ac('cow'), .5), 6) + ln('M52 -36 Q70 -34 64 -10', ac('cow'), 3)}${ci(64, -7, 6, ac('spot'))}</g>`),
  ox: () => quad('ox', ac('ox'), dk(ac('ox'), .1), '#5a4030', '', `<g transform="translate(0 ${-(T.leg || 22)})">${ln('M52 -36 Q70 -34 64 -10', dk(ac('ox'), .3), 5)}${ci(64, -7, 6, '#7a4a28')}</g>`),
  pig: () => quad('pig', ac('pig'), dk(ac('pig'), .1), '#a86a60', '', `<g transform="translate(0 ${-(T.leg || 22)})">${ln('M52 -28 q12 -10 14 0 q-2 10 -10 6 q-2 -8 8 -10', dk(ac('pig'), .24), 4.4)}</g>`),
  sheep: () => quad('sheep', ac('wool'), ac('sface'), '#7a5a48', ln('M2 Y-30 q6 7 12 0 M26 Y-22 q6 7 12 0 M8 Y-12 q6 7 12 0', dk(ac('wool'), .16), 2.6)),
  goat: () => quad('goat', ac('goat'), ac('gpatch'), '#5a4038', pa('M-8 Y-48 Q22 Y-53 46 Y-42 Q40 Y-34 14 Y-38 Q-6 Y-38 -8 Y-48Z', ac('gpatch'), N), `<g transform="translate(0 ${-(T.leg || 22)})">${S('M46 -40 Q58 -58 66 -46 Q64 -34 52 -30Z', ac('gpatch'))}</g>`)
};
const bird = (sp, body, wing, tail) => {
  const h = (T.hs || 1) * (sp === 'chick' ? .95 : 1), web = sp === 'duck', f = x => ln(`M${x} -14 V-2 ${web ? `M${x - 7} -1 H${x + 6}` : `M${x - 7} 0 L${x} -4 L${x + 6} 0`}`, ac('leg'), 4);
  return el(4, 1, 34, 6, T.shade || '#2f4a1e', 'opacity=".22"') + tail + f(-4) + f(12) + S(T.puff ? fluff(4, -30, 27, 19, 10) : 'M-24 -34 Q-20 -10 6 -10 Q34 -10 38 -40 Q24 -34 10 -48 Q-18 -56 -24 -34Z', body) + S('M0 -34 Q16 -42 26 -28 Q18 -16 6 -20 Q-2 -24 0 -34Z', wing) + (web ? SE(-14, -46, 13, 6, '#ffffff') : '') + at(-15, -58, h * .92, HEAD[sp]());
};
Object.assign(BODY, {
  hen: () => bird('hen', ac('hen'), dk(ac('hen'), .16), S('M24 -30 Q30 -62 48 -60 Q46 -50 54 -48 Q50 -40 54 -32 Q42 -18 24 -20Z', dk(ac('hen'), .2))),
  duck: () => bird('duck', ac('duck'), dk(ac('duck'), .14), S('M26 -36 Q46 -52 52 -42 Q50 -24 28 -18Z', ac('duck'))),
  turkey: () => el(4, 1, 40, 7, '#2f4a1e', 'opacity=".2"') + Array.from({ length: 9 }, (_, i) => `<g transform="rotate(${-88 + i * 22} 8 -34)">${S('M8 -34 L-4 -80 Q8 -96 20 -80Z', i % 2 ? '#c98a56' : '#a86c44')}${el(8, -80, 7, 5, '#ffe3b0', N)}</g>`).join('') + ln('M0 -14 V-2 M-7 0 L0 -4 L6 0 M16 -14 V-2 M9 0 L16 -4 L22 0', ac('leg'), 4) + SE(8, -32, 28, 24, ac('turkey')) + S('M18 -38 Q34 -40 34 -26 Q26 -16 16 -22Z', dk(ac('turkey'), .2)) + at(0, -56, T.hs || 1, HEAD.turkey()),
  chick: () => el(0, 1, 18, 4, '#2f4a1e', 'opacity=".2"') + ln('M-6 -8 V-1 M6 -8 V-1', ac('leg'), 3.4) + SE(0, -18, 18, 14, ac('chick')) + at(-4, -36, .78, HEAD.chick())
});

/* ---------- 作物:畫在一塊 244×184 的田裡 ---------- */
const CROP = {
  rice: r => [44, 96, 148, 200].map((x, i) => at(x, 122 + (i % 2) * 8, r ? 1 : .8, ln('M0 0 Q-4 -30 -16 -50 M0 0 Q-1 -36 -4 -60 M0 0 Q2 -34 8 -58 M0 0 Q6 -28 20 -46', r ? '#c9a030' : '#4fa83c', 5) + (r ? [[-19, -50, -34], [-5, -62, -8], [10, -60, 14], [24, -45, 38]].map(([a, b, t]) => `<g transform="translate(${a} ${b}) rotate(${t})">${S(oval(0, 0, 6, 13), '#ffd347')}</g>`).join('') : ''))).join(''),
  carrot: () => [52, 122, 192].map(x => at(x, 122, 1, ln('M0 -16 Q-6 -36 -22 -44 M0 -16 Q-1 -40 -4 -56 M0 -16 Q4 -38 14 -52 M0 -16 Q10 -30 26 -36', '#4fae44', 6) + S('M-17 -10 Q0 -26 17 -10 Q16 6 9 10 H-9 Q-16 6 -17 -10Z', '#ff9238') + ln('M-10 -2 h7 M4 -8 h7', '#d96a1c', 2.4))).join(''),
  cabbage: () => [56, 122, 188].map(x => at(x, 100, 1, S('M-32 10 Q-38 -20 -12 -20 Q-10 14 -4 20 Q-26 24 -32 10Z M32 10 Q38 -20 12 -20 Q10 14 4 20 Q26 24 32 10Z', '#6cc25c') + SE(0, -2, 23, 22, '#b9e88a') + ln('M0 18 V-14 M0 4 Q-12 0 -14 -10 M0 4 Q12 0 14 -10', '#6fb650', 2.6))).join(''),
  apple: () => at(122, 132, 1, S('M-9 0 L-6 -40 H6 L9 0Z', '#b47a48') + S(fluff(0, -66, 50, 34, 10), T.tree || '#62bd52') + [[-30, -72], [-6, -50], [24, -58], [4, -88], [36, -80], [-22, -94]].map(([x, y]) => S(oval(x, y, 9, 8.6), '#f4483f') + el(x - 3, y - 3, 2.4, 1.8, '#fff', N) + ln(`M${x} ${y - 8} q1 -4 4 -5`, '#6a4a2a', 2)).join('')),
  tea: () => [[62, 76], [182, 76], [122, 100], [52, 126], [192, 126]].map(([x, y]) => at(x, y, 1, S('M-34 6 Q-40 -18 -18 -20 Q-10 -32 2 -26 Q18 -32 24 -18 Q42 -14 34 6Z', '#3f9b4c') + [[-20, -20], [2, -28], [22, -18]].map(([a, b]) => pa(`M${a} ${b} q-9 -4 -8 -13 q8 1 8 13 q1 -12 9 -13 q1 9 -9 13Z`, '#c4ee72', line('#5fa83a', 1.6))).join(''))).join(''),
  none: () => ''
};
/* 每塊田的底色和紋路:水田有水、菜園有土壟、果園有草、茶園有一階一階的茶行 */
const zoneIn = (z, x, y, w, h, r) => {
  const [a, b] = T.zc[z], cid = P + z + Math.round(x * 9 + y), W = (yy, k = 13) => { let d = `M${x} ${yy}`; for (let i = 0; i < w; i += k * 2) d += ` q${k / 2} -8 ${k} 0 t${k} 0`; return d; };
  DEFS[cid] = `<clipPath id="${cid}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/></clipPath>`;
  const m = z === 'paddy' ? ln(W(y + h * .24), b, 4) + ln(W(y + h * .52), b, 4) + ln(W(y + h * .8), b, 4)
    : z === 'veg' ? [.36, .66, .96].map(k => ln(W(y + h * k, 30), b, 15)).join('')
    : z === 'orch' ? [[.14, .3], [.86, .28], [.12, .8], [.88, .78], [.5, .14]].map(([p, q]) => ln(`M${x + w * p - 8} ${y + h * q} l-3 -11 M${x + w * p} ${y + h * q} v-14 M${x + w * p + 8} ${y + h * q} l4 -11`, b, 4)).join('') + el(x + w / 2, y + h * .72, 62, 14, T.zc.veg[0])
    : [.3, .62, .94].map(k => ln(`M${x} ${y + h * k} Q${x + w / 2} ${y + h * k - 26} ${x + w} ${y + h * k}`, b, 13)).join('');
  return re(x, y, w, h, r, a) + `<g clip-path="url(#${cid})">${m}</g>`;
};
const ZN = { paddy: '水田', veg: '菜園', orch: '果園', tea: '茶園' };
const ZI = { paddy: () => ln('M0 13 Q-4 -2 -11 -9 M0 13 Q0 -4 0 -13 M0 13 Q5 -2 11 -9', '#c9a030', 3) + [[-11, -10], [0, -14], [11, -10]].map(([x, y]) => ci(x, y, 4, '#ffd347')).join(''), veg: () => at(0, 0, .95, EM.farm), orch: () => ci(0, 3, 11, '#f4483f') + ci(-4, -1, 3, '#ffb0a4') + ln('M0 -7 q0 -6 5 -8', '#6a4a2a', 3), tea: () => pa('M0 13 Q-17 4 -11 -12 Q3 -6 0 13 Q0 -6 13 -10 Q16 6 0 13Z', '#5fbb4e') };

/* ---------- 介面 ---------- */
const plate = (x, y, w, h, on, r = T.ui.r) => { const U = T.ui; return re(x, y + 5, w, h, Math.min(r, h / 2), U.fat) + re(x, y, w, h, Math.min(r, h / 2), on ? U.go : U.bg, `stroke="${U.bd}" stroke-width="3.5"`) + (U.st ? re(x + 5, y + 5, w - 10, h - 10, Math.min(r, h / 2) - 4, 'none', `stroke="${U.bd}" stroke-width="1.8" stroke-dasharray="6 4"`) : ''); };
const pill = (x, y, w, h, t, on, ic, fs = 22) => `<g data-box="${t}">${plate(x, y, w, h, on)}${ic ? at(x + 27, y + h / 2, .92, ic) : ''}${tx(x + w / 2 + (ic ? 15 : 0), y + h / 2 + fs * .36, fs, T.ui.tx, t)}</g>`;
const topBar = (cur, need, bd) => {
  let x = 12; const tabs = ['農場', '牧場', '漁港', '加工坊', '雜貨舖', '銀行'].map(t => { const w = t.length * 22 + 40, s = pill(x, 66, w, 40, t, t === cur, '', 21); x += w + 12; return s; }).join('');
  let nx = 24; const chips = need.map(([ic, t, ok]) => { const w = 132, s = re(nx, 124, w, 38, 14, ok ? '#c9f2b4' : '#ffffff', `stroke="${T.ui.bd}" stroke-width="2.4"`) + at(nx + 24, 143, .9, ic) + tx(nx + 80, 150, 20, '#4a3440', t); nx += w + 10; return s; }).join('');
  return tabs + plate(12, 116, 640, 50) + chips + pill(664, 116, 178, 50, '交訂單 1', 1, IC['佈告欄']) + pill(900, 12, 112, 46, '返回') + pill(900, 72, 112, 46, '說明');
};
const STAT = { ripe: ['收成', '#ffd94a', '#e8960a'], dry: ['澆水', '#b4e6ff', '#3f9fd8'], wait: ['2:30', '#ffffff', ''], none: ['種東西', '#ffffff', ''] };
const drop1 = pa('M0 -13 Q11 1 8 7 Q0 15 -8 7 Q-11 1 0 -13Z', '#58bff0'), clock = ci(0, 0, 11, '#ffffff', 'stroke="#9a7ac0" stroke-width="3"') + ln('M0 -6 V0 H5', '#9a7ac0', 3), leaf2 = ln('M0 12 V0', '#5aae46', 4) + pa('M0 2 Q-14 2 -13 -10 Q-1 -9 0 2 Q0 -11 13 -11 Q13 2 0 2Z', '#7fd05e'), bask = ln('M-9 -1 Q0 -20 9 -1', '#a8683a', 3) + pa('M-13 -2 H13 L9 12 H-9Z', '#e8a85c');

/* ---------- 一張農場 ---------- */
const FX = [12, 264, 516, 768], FY = [224, 414], ZK = ['paddy', 'veg', 'orch', 'tea'];
const PLAN = [['rice', 1, 'ripe'], ['carrot', 1, 'dry'], ['apple', 1, 'ripe'], ['tea', 1, 'wait'], ['rice', 0, 'wait'], ['cabbage', 1, 'ripe'], ['none', 0, 'none'], ['tea', 1, 'dry']];
function farmPic() {
  const signs = ZK.map((z, i) => pill(FX[i] + 40, 176, 164, 40, ZN[z], 0, ZI[z]())).join('');
  const plots = PLAN.map(([c, r, st], i) => { const z = ZK[i % 4], [t, col, bd] = STAT[st], ic = { ripe: bask, dry: drop1, wait: clock, none: leaf2 }[st], w = t.length * 20 + 62; return at(FX[i % 4], FY[i >> 2], 1, CROP[c](r) + (bd ? re(...(T.ring || [2, 2, 240, 180, 26]), 'none', `stroke="${bd}" stroke-width="5" opacity=".95"`) : '') + `<g data-box="${t}">${re(122 - w / 2, 141, w, 36, T.ui.st ? 10 : 18, col, `stroke="${bd || T.ui.bd}" stroke-width="3"`)}${at(122 - w / 2 + 24, 159, .8, ic)}${tx(122 + 14, 166, 20, '#4a3440', t)}</g>`); }).join('');
  const beds = PLAN.map((_, i) => at(FX[i % 4], FY[i >> 2], 1, T.plot(ZK[i % 4], i))).join('');      // 田先全部畫完,下一排的花邊才不會蓋到上一排的按鈕
  const eel = T.eelHole ? T.eelHole() : el(512, 762, 92, 20, T.sand || '#ffe2a0', `stroke="${dk(T.sand || '#ffe2a0', .3)}" stroke-width="3"`);
  return T.bg('farm') + T.fence('farm') + beds + plots + signs + `<image href="../../img/eels/eel_a_base_happy.png" x="460" y="664" width="104" height="100" preserveAspectRatio="xMidYMin slice"/>` + eel
    + topBar('農場', [[ZI.paddy(), '6/6', 1], [EM.farm, '1/3'], [ZI.orch(), '0/2']], '') + pill(292, 608, 440, 46, '收成 3 種作物   2/3', 0, IC['小鎮日記'])
    + [['1 級', 12, at(0, 0, 1.1, pa(star(13), '#ffc93c'))], ['季節', 92, ring(0, 0, 7.5, 7.5, 5, (x, y) => ci(x, y, 6, '#ff9dbd')) + ci(0, 0, 4.4, '#ffe27a')], ['圖鑑', 856, IC['小鎮日記']], ['市集', 936, EM.shop]].map(([t, x, ic]) => `<g data-box="${t}">${plate(x, 682, 72, 74, 0, 18)}${at(x + 36, 708, 1.1, ic)}${tx(x + 36, 746, 18, T.ui.tx, t)}</g>`).join('');
}
/* ---------- 一張牧場 ---------- */
const PEN = [['coop', '雞舍', 'hen', '4/8'], ['duck', '鴨池', 'duck', '2/6'], ['pig', '豬圈', 'pig', '2/4'], ['barn', '牛棚', 'cow', '4/4'], ['sheep', '羊圈', 'sheep', '4/6']];
const HERD = [['hen', 96, 446, .92], ['chick', 164, 466, .9], ['chick', 206, 446, .8], ['cow', 330, 494, 1.14], ['duck', 486, 446, .95], ['ox', 622, 500, 1.14, 1], ['goat', 800, 474, 1.02], ['turkey', 944, 476, 1], ['sheep', 118, 616, 1.12], ['pig', 296, 626, 1.08, 1], ['duck', 426, 604, .92], ['cow', 546, 632, 1.14], ['sheep', 704, 620, 1.12, 1], ['hen', 824, 606, .95, 1], ['pig', 946, 632, .96]];
function ranchPic() {
  const pens = PEN.map(([k, n, sp, q], i) => at(12 + 202 * i, 178, 1, T.house(k, i, sp) + `<g data-box="${n}">${plate(22, 134, 146, 36)}${tx(95, 159, 20, T.ui.tx, `${n} ${q}`)}</g>`)).join('');
  const care = [0, 3].map(i => at(12 + 202 * i + 22, 200, 1, ci(0, 0, 21, '#ffffff', `stroke="${T.ui.bd}" stroke-width="3.5"`) + at(0, 0, .95, drop1))).join('') + at(12 + 202 + 170, 202, 1, ci(0, 0, 21, '#ffd94a', `stroke="${T.ui.bd}" stroke-width="3.5"`) + bask);
  const herd = HERD.map(([k, x, y, s, f], i) => at(x, y, s, `<g transform="scale(${f ? -1 : 1} 1)">${BODY[k]()}${T.hat && i % 3 === 0 && k !== 'chick' ? (['cow', 'ox', 'pig', 'sheep', 'goat'].includes(k) ? at(-26, -(T.leg || 22) - 44 - 26 * (T.hs || 1), 1, T.hat(i)) : at(-15, -58 - 24 * (T.hs || 1), .8, T.hat(i))) : ''}</g>`)).join('');
  let x = 24; const bar = [['小動物攤', at(0, 1, .42, HEAD.chick())], ['孵蛋器', el(0, 0, 9, 12, '#fff1d6', 'stroke="#d9a86a" stroke-width="2.4"')], ['牧場動物', IC['小鎮日記']], ['帶去吃草', leaf2]].map(([t, ic], i) => { const w = t.length * 24 + 84, s = pill(x, 700, w, 52, t, i === 3, ic, 24); x += w + (1024 - 48 - 4 * 84 - 15 * 24) / 3; return s; }).join('');
  return T.bg('ranch') + pens + T.fence('ranch') + herd + care + topBar('牧場', [[el(0, 0, 9, 12, '#fff1d6', 'stroke="#d9a86a" stroke-width="2.4"'), '4/4', 1], [`<g stroke="#7a93b8" stroke-width="2.2">${EM.ranch}</g>`, '1/2']], '') + bar;
}
/** 把 10 種風格畫到頁面上:which = 'farm' 或 'ranch' */
function showFR(L, which, box) {
  box.innerHTML = L.map((s, i) => { P = which + (i + 1); DEFS = {}; T = s; const b = (which === 'farm' ? farmPic : ranchPic)(), nm = (which === 'farm' ? '農場 ' : '牧場 ') + (i + 1);
    return `<section id="${which}${i + 1}"><h2>${nm} 號:${s.n}</h2><p>${s[which]}</p><svg viewBox="0 0 1024 768" role="img" aria-label="${nm} 號 ${s.n}"><defs>${Object.values(DEFS).join('')}</defs>${b}</svg></section>`; }).join('');
}
