'use strict';
/* 樣稿共用(PROTOTYPE,不是遊戲的一部分):農場和牧場的畫面、作物、動物。接在 town-kit.js 後面(小工具用它的),10 種風格在 farm-ranch-styles.html。
   每一種風格 T 有自己的材質 T.f(路徑, 顏色)和自己的地形:農場 T.fl = 8 塊田的 [中心 x, y, 大小, 斜度],牧場 T.rl = 5 間房子的 [中心 x, 地面 y, 大小, 斜度]。沒有格線,也沒有上面那排頁籤。 */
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
  tea: () => [[74, 74], [170, 74], [122, 98], [64, 120], [180, 120]].map(([x, y]) => at(x, y, 1, S('M-34 6 Q-40 -18 -18 -20 Q-10 -32 2 -26 Q18 -32 24 -18 Q42 -14 34 6Z', '#3f9b4c') + [[-20, -20], [2, -28], [22, -18]].map(([a, b]) => pa(`M${a} ${b} q-9 -4 -8 -13 q8 1 8 13 q1 -12 9 -13 q1 9 -9 13Z`, '#c4ee72', line('#5fa83a', 1.6))).join(''))).join(''),
  none: () => ''
};
/* 田的形狀:有一點歪的圓,每塊都不一樣。g = 往外擴多少;w = 歪的程度;e 越小越方 */
const PTS = (i, g = 0) => { const [a, b, e, w] = T.sh || [104, 72, .74, .05]; return Array.from({ length: 28 }, (_, n) => { const t = 2 * Math.PI * n / 28, c = Math.cos(t), q = Math.sin(t), k = 1 + w * (Math.sin(2 * t + i * 1.7) + .8 * Math.sin(3 * t + i * 2.3)), f = v => Math.sign(v) * Math.abs(v) ** e; return [122 + a * f(c) * k + g * c, 92 + b * f(q) * k + g * q]; }); };
const blob = (i, g) => { const Q = PTS(i, g), m = (p, q) => ((p[0] + q[0]) / 2).toFixed(1) + ' ' + ((p[1] + q[1]) / 2).toFixed(1); return 'M' + m(Q[27], Q[0]) + Q.map((p, n) => `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${m(p, Q[(n + 1) % 28])}`).join('') + 'Z'; };
const rim = (i, g, step, f) => PTS(i, g).map((p, n) => n % step ? '' : f(Math.round(p[0]), Math.round(p[1]), n / step)).join('');      // 沿著田邊擺東西
/* 每塊田的底色和紋路:水田有水、菜園有土壟、果園有草、茶園有一階一階的茶行 */
const zoneIn = (z, d, x = 6, y = 12, w = 232, h = 162) => {
  const [a, b] = T.zc[z], cid = P + 'z' + (zoneIn.n = (zoneIn.n || 0) + 1), W = (yy, k = 13) => { let l = `M${x} ${yy}`; for (let i = 0; i < w; i += k * 2) l += ` q${k / 2} -8 ${k} 0 t${k} 0`; return l; };
  DEFS[cid] = `<clipPath id="${cid}"><path d="${d}"/></clipPath>`;
  const m = z === 'paddy' ? [.22, .5, .78].map(k => ln(W(y + h * k), b, 4)).join('') : z === 'veg' ? [.36, .64, .92].map(k => ln(W(y + h * k, 30), b, 14)).join('')
    : z === 'orch' ? [[.2, .36], [.8, .34], [.2, .74], [.82, .72], [.5, .16]].map(([p, q]) => ln(`M${x + w * p - 8} ${y + h * q} l-3 -11 M${x + w * p} ${y + h * q} v-14 M${x + w * p + 8} ${y + h * q} l4 -11`, b, 4)).join('') + el(122, 130, 58, 13, T.zc.veg[0])
    : [.3, .6, .9].map(k => ln(`M${x} ${y + h * k} Q${x + w / 2} ${y + h * k - 26} ${x + w} ${y + h * k}`, b, 13)).join('');
  return pa(d, a, N) + `<g clip-path="url(#${cid})">${m}</g>`;
};
const ZN = { paddy: '水田', veg: '菜園', orch: '果園', tea: '茶園' };
const ZI = { paddy: () => ln('M0 13 Q-4 -2 -11 -9 M0 13 Q0 -4 0 -13 M0 13 Q5 -2 11 -9', '#c9a030', 3) + [[-11, -10], [0, -14], [11, -10]].map(([x, y]) => ci(x, y, 4, '#ffd347')).join(''), veg: () => at(0, 0, .95, EM.farm), orch: () => ci(0, 3, 11, '#f4483f') + ci(-4, -1, 3, '#ffb0a4') + ln('M0 -7 q0 -6 5 -8', '#6a4a2a', 3), tea: () => pa('M0 13 Q-17 4 -11 -12 Q3 -6 0 13 Q0 -6 13 -10 Q16 6 0 13Z', '#5fbb4e') };

/* ---------- 介面 ---------- */
const plate = (x, y, w, h, on, r = T.ui.r) => { const U = T.ui; return re(x, y + 5, w, h, Math.min(r, h / 2), U.fat) + re(x, y, w, h, Math.min(r, h / 2), on ? U.go : U.bg, `stroke="${U.bd}" stroke-width="3.5"`) + (U.st ? re(x + 5, y + 5, w - 10, h - 10, Math.min(r, h / 2) - 4, 'none', `stroke="${U.bd}" stroke-width="1.8" stroke-dasharray="6 4"`) : ''); };
const pill = (x, y, w, h, t, on, ic, fs = 22) => `<g data-box="${t}">${plate(x, y, w, h, on)}${ic ? at(x + 27, y + h / 2, .92, ic) : ''}${tx(x + w / 2 + (ic ? 15 : 0), y + h / 2 + fs * .36, fs, T.ui.tx, t)}</g>`;
const drop1 = pa('M0 -13 Q11 1 8 7 Q0 15 -8 7 Q-11 1 0 -13Z', '#58bff0'), clock = ci(0, 0, 11, '#ffffff', 'stroke="#9a7ac0" stroke-width="3"') + ln('M0 -6 V0 H5', '#9a7ac0', 3), leaf2 = ln('M0 12 V0', '#5aae46', 4) + pa('M0 2 Q-14 2 -13 -10 Q-1 -9 0 2 Q0 -11 13 -11 Q13 2 0 2Z', '#7fd05e'), bask = ln('M-9 -1 Q0 -20 9 -1', '#a8683a', 3) + pa('M-13 -2 H13 L9 12 H-9Z', '#e8a85c');

/* 上面只留一塊牌子(和小鎮地圖一樣)、需求和佈告欄;返回、說明在右上角 */
const hud = (name, need) => {
  let x = 184; const chips = need.map(([ic, t, ok]) => { const s = re(x, 21, 96, 36, 18, ok ? '#c9f2b4' : '#ffffff', `stroke="${T.ui.bd}" stroke-width="2.2"`) + at(x + 22, 39, .84, ic) + tx(x + 62, 46, 19, '#4a3440', t); x += 104; return s; }).join('');
  return `<g data-box="hud">${plate(12, 12, x - 4, 54)}${tx(30, 47, 23, T.ui.tx, name + ' Lv 3', 'start')}${chips}</g>` + round(x + 42, 39, 27, IC['佈告欄'], 1) + ci(x + 63, 18, 12, '#f0525c', 'stroke="#fff" stroke-width="2.5"') + tx(x + 63, 24, 16, '#ffffff', '1') + pill(900, 12, 112, 46, '返回') + pill(900, 70, 112, 46, '說明');
};
const round = (x, y, r, ic, on) => ci(x, y + 5, r, T.ui.fat) + ci(x, y, r, on ? T.ui.go : T.ui.bg, `stroke="${T.ui.bd}" stroke-width="3.5"`) + at(x, y, r / 24, ic);
const tool = (x, y, ic, t) => `<g data-box="${t}">${round(x, y, 31, ic)}${re(x - t.length * 9.5 - 8, y + 27, t.length * 19 + 16, 25, 12.5, T.ui.bg, `stroke="${T.ui.bd}" stroke-width="2.2"`)}${tx(x, y + 46, 18, T.ui.tx, t)}</g>`;
// 頭上的泡泡,和小鎮地圖的居民一樣
const bub = (x, y, ic, c = '#ffffff', t = '') => { const w = t ? 82 : 50; return pa(`M${x - 8} ${y + 20} L${x} ${y + 32} L${x + 8} ${y + 20}Z`, c, `stroke="${T.ui.bd}" stroke-width="3"`) + re(x - w / 2, y - 22, w, 44, 16, c, `stroke="${T.ui.bd}" stroke-width="3"`) + pa(`M${x - 7} ${y + 17} h14 v5 h-14Z`, c, N) + at(t ? x - 22 : x, y, 1, ic) + (t ? tx(x + 14, y + 7, 19, '#4a3440', t) : ''); };
const plank = (x, y, t, fs = 19) => { const w = t.length * fs * .82 + 26; return `<g data-box="${t}">${re(x - w / 2, y - 15, w, 31, T.ui.st ? 8 : 15, T.ui.bg, `stroke="${T.ui.bd}" stroke-width="3"`)}${tx(x, y + 7, fs, T.ui.tx, t)}</g>`; };
const road = (d, w, c, e) => ln(d, e, w + 9) + ln(d, c, w);

/* ---------- 一張農場 ---------- */
const ZK = ['paddy', 'veg', 'orch', 'tea'];
const PLAN = [['rice', 1, 'ripe'], ['carrot', 1, 'dry'], ['apple', 1, 'ripe'], ['tea', 1, 'wait'], ['rice', 0, ''], ['cabbage', 1, 'ripe'], ['none', 0, 'none'], ['tea', 1, 'dry']];
let AV = [];      // 空地上撒小東西時要避開的地方 [x, y, 寬一半, 高一半]
function farmPic() {
  const [ex, ey] = T.eel || [470, 700]; AV = T.fl.map(([x, y, s]) => [x, y, 128 * s, 104 * s]).concat([[ex + 90, ey - 10, 250, 70], [850, 700, 200, 70], [300, 40, 330, 50], [950, 60, 90, 70]], T.fav || []);
  const F = T.fl.map(([x, y, s, r = 0], i) => [x, y, s, r, i]).sort((a, b) => a[1] - b[1]);
  const beds = F.map(([x, y, s, r, i]) => { const [c, g, st] = PLAN[i], z = ZK[i % 4]; return `<g transform="translate(${x} ${y}) rotate(${r || 0}) scale(${s}) translate(-122 -92)">${T.plot(z, i)}${st === 'ripe' ? pa(blob(i, 6), 'none', 'stroke="#ffcf2e" stroke-width="7"') : ''}${CROP[c](g)}</g>`; }).join('');
  const marks = F.map(([x, y, s, r, i]) => { const st = PLAN[i][2], bx = x + 74 * s, by = y - 84 * s; return (i < 4 ? plank(x - 30 * s, y + 88 * s, ZN[ZK[i]]) : '') + (st === 'ripe' ? bub(bx, by, bask, '#ffe27a') : st === 'dry' ? bub(bx, by, drop1) : st === 'wait' ? bub(bx, by, clock, '#ffffff', '2:30') : st === 'none' ? bub(x, y - 30 * s, leaf2) : ''); }).join('');
  const t = '收成 3 種作物,已經 2 種了!', say = pa(`M${ex + 52} ${ey - 24} l-18 14 l20 6Z`, '#ffffff', `stroke="${T.ui.bd}" stroke-width="3"`) + re(ex + 50, ey - 52, 300, 46, 23, '#ffffff', `stroke="${T.ui.bd}" stroke-width="3"`) + pa(`M${ex + 51.6} ${ey - 24} v11 h4 v-13Z`, '#ffffff', N) + tx(ex + 200, ey - 22, 20, '#4a3440', t);
  return T.bg('farm') + (T.fs ? T.fs() : '') + beds + (T.fs2 ? T.fs2() : '') + marks + `<svg x="${ex - 54}" y="${ey - 74}" width="108" height="92" viewBox="0 0 108 92"><image href="../../img/eels/eel_a_base_happy.png" width="108" height="104" preserveAspectRatio="xMidYMin slice"/></svg>`
    + SE(ex, ey + 20, 62, 15, T.sand || '#ffe2a0') + say + hud('農場', [[ZI.paddy(), '6/6', 1], [EM.farm, '1/3'], [ZI.orch(), '0/2']]) + tool(818, 692, ring(0, 0, 7.5, 7.5, 5, (x, y) => ci(x, y, 6, '#ff9dbd')) + ci(0, 0, 4.4, '#ffe27a'), '季節') + tool(898, 692, IC['小鎮日記'], '圖鑑') + tool(978, 692, EM.shop, '市集');
}
/* ---------- 一張牧場 ---------- */
const PEN = [['coop', '雞舍', 'hen', '4/8'], ['duck', '鴨池', 'duck', '2/6'], ['pig', '豬圈', 'pig', '2/4'], ['barn', '牛棚', 'cow', '4/4'], ['sheep', '羊圈', 'sheep', '4/6']];
// 誰住哪一間:動物從自己家附近出發,互相推開(也避開房子、池塘、按鈕),就不會疊在一起或排成一列
const HERD = [['cow', 3], ['ox', 3], ['sheep', 4], ['sheep', 4], ['goat', 4], ['pig', 2], ['hen', 0], ['chick', 0], ['chick', 0], ['turkey', 0]];
const FAR = y => .56 + Math.max(0, y - 260) / 400 * .46;      // 越遠越小
function herdAt() {
  const r = rng(T.seed || 9), [cx, cy, a, b] = T.past, fix = T.rl.map(([x, y, s]) => [x, y - 34 * s, 98 * s, 84 * s]).concat([[...T.pond.slice(0, 2), T.pond[2] + 20, T.pond[3] + 26], [165, 712, 180, 52], [890, 716, 150, 46]], T.rav || []);
  const H = HERD.map(([k, h]) => { const [x, y] = T.rl[h]; return { k, x: x + (cx - x) * (.35 + r() * .45) + (r() - .5) * 190, y: y + (cy - y) * .5 + 40 + r() * 90, w: ['cow', 'ox', 'sheep', 'goat', 'pig'].includes(k) ? 80 : k === 'chick' ? 26 : 58 }; });
  for (let n = 0; n < 260; n++) {
    for (let i = 0; i < H.length; i++) for (let j = i + 1; j < H.length; j++) { const p = H[i], q = H[j], dx = q.x - p.x || .1, dy = (q.y - p.y) * 1.25, d = Math.hypot(dx, dy) || .1, k = ((p.w * FAR(p.y) + q.w * FAR(q.y)) * 1.06 - d) / 2; if (k > 0) { p.x -= dx / d * k; q.x += dx / d * k; p.y -= dy / d * k / 1.25; q.y += dy / d * k / 1.25; } }
    H.forEach(o => { fix.forEach(([x, y, w, h]) => { const A = w + o.w * FAR(o.y) * .8, B = h + 40 * FAR(o.y), my = o.y - 42 * FAR(o.y), u = (o.x - x) / A, v = (my - y) / B, d = Math.hypot(u, v); if (d < 1) { const e = (1 - d) * .5; o.x += (u / (d || 1)) * A * e; o.y += (v / (d || 1)) * B * e; } });
      const u = (o.x - cx) / a, v = (o.y - cy) / b, d = Math.hypot(u, v); if (d > 1) { o.x = cx + u / d * a; o.y = cy + v / d * b; } });
  }
  return H.sort((p, q) => p.y - q.y);
}
function ranchPic() {
  const H = herdAt(), [px, py, pa1, pb] = T.pond; AV = H.map(o => [o.x, o.y - 30, 66, 60]).concat(T.rl.map(([x, y, s]) => [x, y - 40 * s, 105 * s, 100 * s]), [[px, py, pa1 + 14, pb + 14], [165, 712, 190, 62], [890, 716, 160, 60], [300, 40, 300, 50], [950, 60, 90, 70]], T.rav || []);
  const items = T.rl.map(([x, y, s, rot], i) => { const [k, n, sp, q] = PEN[i]; return [y, `<g transform="translate(${x} ${y}) rotate(${rot || 0}) scale(${s}) translate(-95 -136)">${T.house(k, i, sp)}</g>` + plank(x, y + 12, n + ' ' + q, 18)]; })
    .concat(H.map((o, i) => { const s = FAR(o.y) * (o.k === 'chick' ? .95 : 1.05), k = o.k, big = o.w > 60; return [o.y, at(Math.round(o.x), Math.round(o.y), s.toFixed(2), `<g transform="scale(${o.x < T.past[0] ? -1 : 1} 1)">${BODY[k]()}${T.hat && i % 3 === 0 && k !== 'chick' ? (big ? at(-26, -(T.leg || 22) - 44 - 26 * (T.hs || 1), 1, T.hat(i)) : at(-15, -58 - 24 * (T.hs || 1), .8, T.hat(i))) : ''}</g>`)]; })).sort((a, b) => a[0] - b[0]).map(a => a[1]).join('');
  const swim = (pa1 < 80 ? [[-.36, -.1, 1], [.44, .3, -1]] : [[-.5, -.14, 1], [.06, .4, 1], [.56, -.16, -1]]).map(([u, v, f]) => { const x = px + pa1 * u, y = py + pb * v, s = FAR(py) * .9; return at(x, y, s, `<g transform="scale(${f} 1)">${S('M-24 -20 Q-20 6 8 6 Q34 6 40 -26 Q26 -20 10 -32 Q-18 -40 -24 -20Z', ac('duck'))}${SE(-14, -30, 12, 6, '#ffffff')}${at(-15, -42, .95 * (T.hs || 1), HEAD.duck())}</g>` + ln('M-38 8 q10 -7 20 0 t20 0 t20 0 t20 0', T.zc.paddy[1], 4)); }).join('');
  const marks = [[3, drop1], [0, bask, '#ffe27a'], [4, drop1]].map(([i, ic, c]) => { const [x, y, s] = T.rl[i]; return bub(x + 62 * s, y - 128 * s, ic, c); }).join('');
  return T.bg('ranch') + (T.rs ? T.rs() : '') + (T.pondArt ? T.pondArt() : S(oval(px, py, pa1, pb), T.zc.paddy[0]) + ln(`M${px - pa1 * .6} ${py - pb * .5} h34 M${px + pa1 * .2} ${py - pb * .62} h26 M${px - pa1 * .1} ${py + pb * .66} h40`, T.zc.paddy[1], 4)) + swim + items + marks
    + hud('牧場', [[el(0, 0, 9, 12, '#fff1d6', 'stroke="#d9a86a" stroke-width="2.4"'), '4/4', 1], [`<g stroke="#7a93b8" stroke-width="2.2">${EM.ranch}</g>`, '1/2']]) + tool(52, 692, at(0, 2, .72, HEAD.chick()), '動物攤') + tool(142, 692, el(0, 0, 10, 13, '#fff1d6', 'stroke="#d9a86a" stroke-width="2.6"'), '孵蛋器') + tool(232, 692, IC['小鎮日記'], '圖鑑') + pill(806, 686, 200, 58, '帶去吃草', 1, leaf2, 25);
}
/** 把 10 種風格畫到頁面上:which = 'farm' 或 'ranch' */
function showFR(L, which, box) {
  box.innerHTML = L.map((s, i) => { P = which + (i + 1); DEFS = {}; T = s; const b = (which === 'farm' ? farmPic : ranchPic)(), nm = (which === 'farm' ? '農場 ' : '牧場 ') + (i + 1);
    return `<section id="${which}${i + 1}"><h2>${nm} 號:${s.n}</h2><p>${s[which]}</p><svg viewBox="0 0 1024 768" role="img" aria-label="${nm} 號 ${s.n}"><defs>${Object.values(DEFS).join('')}</defs>${b}</svg></section>`; }).join('');
}
