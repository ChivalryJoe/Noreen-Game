// Emoji 圖的共用零件:在 art_kit.js 上加動物、鳥、魚、碗盤這些常用的樣子。座標 512×512,臉朝左。
const K = require('../art_kit.js'), { P, E, R, L, T, mix, hi, INK } = K;
const C = (x, y, r, c, w) => E(x, y, r, r, c, w);
const eye = (x, y, r = 15) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#3b2116"/><circle cx="${x - r * .3}" cy="${y - r * .35}" r="${r * .36}" fill="#fff"/>`;
const blush = (x, y, r = 20) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .6}" fill="#f58f86" opacity=".6"/>`;
const smile = (x, y, w = 24) => L(`M${x - w} ${y}Q${x} ${y + w * .9} ${x + w} ${y}`, '#3b2116', 10);
const two = (d, c, w = 30, o = 24) => L(d, INK, w + o) + L(d, c, w);      // 有外框的粗線
const blob = (d, c, o = 1) => `<path d="${d}" fill="${c}" opacity="${o}"/>`;      // 沒有外框的色塊(花紋)
const dot = (x, y, r, c, o = 1, ry = r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="${c}" opacity="${o}"/>`;
/** 夾在形狀裡的花紋:d 是形狀,b 是花紋;外框再描一次 */
let N = 0; const clip = (d, c, b) => { const id = 'k' + (++N); return P(d, c, 0) + `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${b}</g>` + P(d, null); };
/** 正面的頭:c 毛色,o: ear(畫在頭後面)、mz 口鼻的顏色、nose、top(畫在臉上、眼睛下面)、after(最上面)、rx、ry、ex 眼距、ny 鼻子高 */
const head = (c, o = {}) => { const { rx = 176, ry = 156, ex = 74, ey = 262, ny = 318, y = 286 } = o; return (o.ear || '') + clip(`M${256 - rx} ${y}A${rx} ${ry} 0 0 1 ${256 + rx} ${y}A${rx} ${ry} 0 0 1 ${256 - rx} ${y}Z`, c, (o.top || '') + (o.mz ? dot(256, ny + 26, o.mx || 74, o.mz, 1, o.my || 54) : '')) + eye(256 - ex, ey, o.er || 19) + eye(256 + ex, ey, o.er || 19) + (o.nb ? '' : blush(256 - ex - 34, ey + 50, 24) + blush(256 + ex + 34, ey + 50, 24)) + (o.nose === 0 ? '' : E(256, ny, 24, 17, o.nose || '#4a2f22', 0) + L(`M256 ${ny + 14}V${ny + 28}M226 ${ny + 32}Q240 ${ny + 48} 256 ${ny + 30}Q272 ${ny + 48} 286 ${ny + 32}`, '#3b2116', 9)) + (o.after || ''); };
const ears = (x, y, r, c, i) => [-1, 1].map(k => C(256 + k * x, y, r, c) + (i ? C(256 + k * x, y, r * .55, i, 0) : '')).join('');      // 圓耳朵
const tips = (c, i, x = 116, y = 60, w = 62) => [-1, 1].map(k => P(`M${256 + k * (x - w)} 190L${256 + k * (x + 26)} ${y}L${256 + k * (x + w - 6)} 230Z`, c) + (i ? blob(`M${256 + k * (x - w * .4)} 186L${256 + k * (x + 18)} ${y + 40}L${256 + k * (x + w * .6)} 212Z`, i) : '')).join('');      // 尖耳朵
/** 側面站著的四腳動物(朝左)。c 毛色;o: hx hy hr 頭的位置大小、bx by rx ry 身體、leg 腳長、lw 腳粗、neck 1 = 畫脖子、tail、back(身體上的花紋,會剪在身體裡)、ear、face(頭上的東西)、sn [長, 粗, 色] 口鼻、hoof */
const quad = (c, o = {}) => {
  const { bx = 296, by = 270, rx = 138, ry = 80, leg = 110, lw = 34, hx = 128, hy = 196, hr = 64, hoof } = o, d = mix(c, '#6a3a1e', .28), y0 = by + ry * .45, lg = (x, k) => two(`M${x} ${y0}V${by + ry * .5 + leg}`, k, lw) + (hoof ? two(`M${x} ${by + ry * .5 + leg - 8}V${by + ry * .5 + leg}`, hoof, lw) : '');
  return (o.tail || '') + lg(bx - rx * .42, d) + lg(bx + rx * .84, d) + lg(bx - rx * .74, c) + lg(bx + rx * .54, c) + (o.neck ? P(`M${hx - 10} ${hy + 10}L${bx - rx * .92} ${by + ry * .5}L${bx - rx * .1} ${by - ry * .7}L${hx + hr * .7} ${hy - hr * .4}Z`, c) : '') +
    clip(`M${bx - rx} ${by}A${rx} ${ry} 0 0 1 ${bx + rx} ${by}A${rx} ${ry} 0 0 1 ${bx - rx} ${by}Z`, c, o.back || '') + (o.neck ? P(`M${hx + 4} ${hy + 16}L${bx - rx * .82} ${by + ry * .4}L${bx - rx * .3} ${by - ry * .4}L${hx + hr * .7} ${hy - hr * .3}Z`, c, 0) : '') + (o.mid || '') + (o.ear2 || '') +
    (o.sn ? E(hx - hr * .62, hy + hr * .3, o.sn[0], o.sn[1], o.sn[2] || c) : '') + C(hx, hy, hr, c) + (o.sn ? E(hx - hr * .62, hy + hr * .3, o.sn[0] - 4, o.sn[1] - 4, o.sn[2] || c, 0) + E(hx - hr * .62 - o.sn[0] * .8, hy + hr * .16, 12, 10, '#3b2116', 0) : '') + (o.ear || '') + eye(hx - hr * .18, hy - hr * .16, o.er || 11) + (o.face || '');
};
/** 側面的鳥(朝左)。o: belly 肚子色、wing 翅膀色、beak 嘴色、bl 嘴長、leg 腳色、tail 尾巴色、cap 頭上的花紋、after */
const bird = (c, o = {}) => { const w = o.wing || mix(c, '#6a3a1e', .25);
  return L('M236 400V460M206 462H258M296 396V460M266 462H318', o.leg || '#c9803a', 14) + P('M370 290L494 226L480 318L390 370Z', o.tail || w) + P(`M108 176L${108 - (o.bl || 58)} 200L112 224Z`, o.beak || '#f2b04a') +
    clip('M96 190Q96 96 190 92Q268 92 292 172Q420 196 418 300Q400 416 266 410Q136 400 124 280Q94 240 96 190Z', c, (o.belly ? dot(196, 350, 116, o.belly, 1, 100) : '') + (o.cap || '')) + P('M250 238Q360 210 408 306Q330 372 256 330Q222 284 250 238Z', w) + L('M290 300Q330 310 366 294', mix(w, '#4a2a18', .4), 10) + eye(172, 170, 17) + (o.nb ? '' : blush(158, 218, 18)) + (o.after || ''); };
/** 側面的魚(朝左) */
const fish = (c, o = {}) => { const f = o.fin || mix(c, '#6a3a1e', .2); return P('M372 256L486 150Q466 256 486 362Z', f) + P(o.dorsal || 'M190 160Q270 70 350 172Z', f) + P('M230 350Q270 430 320 340Z', f) + clip(o.body || 'M40 262Q110 130 250 134Q360 146 404 256Q360 372 250 380Q110 384 40 262Z', c, (o.belly ? dot(210, 384, 200, o.belly, .9, 78) : '') + (o.mark || '')) + L('M168 190Q200 256 168 326', mix(c, '#4a2a18', .35), 10) + P('M214 256Q280 240 290 290Q250 316 214 256Z', f, 9) + eye(112, 238, 18) + L('M52 278Q74 290 92 282', '#3b2116', 9) + (o.after || ''); };
/** 碗:裡面放 b(畫在碗口),外面 c 色 */
const bowl = (c, b, o = {}) => (o.back || '') + E(256, 236, 216, 74, mix(c, '#6a3a1e', .15)) + E(256, 240, 190, 56, o.soup || '#e8b36a', 7) + b + P('M40 240Q256 356 472 240Q466 400 340 436V462H172V436Q46 400 40 240Z', c) + (o.band ? L('M58 312Q256 416 454 312', o.band, 16) : '') + hi('M84 306Q104 366 158 398', 14, .6);
const plate = (b, c = '#fffaf0') => E(256, 372, 236, 88, c) + E(256, 362, 170, 54, mix(c, '#c9a57a', .18), 7) + b;
const steam = (x = 256, y = 150) => [-70, 0, 70].map(k => L(`M${x + k} ${y}q-24 -34 0 -66t0 -62`, '#d9c9b2', 13, .9)).join('');
const cup = (c, top, b = '') => P('M96 170H416L380 452Q256 480 132 452Z', c) + E(256, 170, 160, 46, mix(c, '#ffffff', .4)) + E(256, 174, 134, 33, top, 7) + b;
/** 房子:x y 是左下角 */
const house = (x, y, w, h, c, roof, o = {}) => R(x, y - h, w, h, 6, c) + (o.flat ? R(x - 14, y - h - 26, w + 28, 40, 8, roof) : P(`M${x - 26} ${y - h}L${x + w / 2} ${y - h - (o.rh || 90)}L${x + w + 26} ${y - h}Z`, roof)) + (o.b || '');
const win = (x, y, w = 40, h = 44, c = '#bfe3f2') => R(x, y, w, h, 5, c, 8);
const leaf = (x, y, s, r, c = '#8fc46c') => K.leafy(x, y, s, r, c);
/** 人的頭:hair 是後面的頭髮、front 是前面的 */
const person = (hair, front, o = {}) => (o.back || '') + P('M96 480Q100 372 256 366Q412 372 416 480Z', o.cloth || '#7fb8dc') + (hair || '') + C(256, 236, 124, o.skin || '#f8d3ae') + eye(210, 246, 15) + eye(302, 246, 15) + blush(180, 284) + blush(332, 284) + smile(256, 292, 26) + (front || '') + (o.after || '');
module.exports = Object.assign({}, K, { C, eye, blush, smile, two, blob, dot, clip, head, ears, tips, quad, bird, fish, bowl, plate, steam, cup, house, win, leaf, person });
