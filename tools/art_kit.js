// 守護家園圖片共用的畫法:深棕圓線、暖色漸層、水彩斑和紙張顆粒的濾鏡,還有小塔、獎章、齒輪、葉子、花這些零件。
// tools/card_art.js(補給箱卡片)和 tools/guard_art.js(場景、塔、害蟲、圖示)都用這一份;改這裡兩邊的圖都會變。
const INK = '#6a3a1e';
let SW = 9, defs = {}, K = 1;      // K:目前這一組放大幾倍(線寬要除回去,每張圖的線才一樣粗)
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
/** 底色 → 左上亮、右下暗的漸層 */
const G = c => { if (c[0] !== '#') return c; const id = 'g' + c.slice(1); defs[id] = `<linearGradient id="${id}" x1=".15" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="${mix(c, '#fff6d8', .42)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${mix(c, '#7a3b2a', .24)}"/></linearGradient>`; return `url(#${id})`; };
const st = (w = SW) => w ? `stroke="${INK}" stroke-width="${w / K}" stroke-linejoin="round" stroke-linecap="round"` : '';
const P = (d, c, w) => `<path d="${d}" fill="${c ? G(c) : 'none'}" ${st(w)}/>`;
const E = (x, y, rx, ry, c, w, rot = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c ? G(c) : 'none'}" ${st(w)} ${rot ? `transform="rotate(${rot} ${x} ${y})"` : ''}/>`;
const R = (x, y, w, h, r, c, s) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${G(c)}" ${st(s)}/>`;
const L = (d, c = INK, w = SW, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w / K}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
const hi = (d, w = 9, o = .6) => L(d, '#fffdf2', w, o), sh = (d, o = .16) => `<path d="${d}" fill="#6a2f1a" opacity="${o}"/>`;
const T = (x, y, s, rot, f) => { const k = K; K *= s; const b = f(); K = k; return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${b}</g>`; };
const ground = (x, y, rx, ry = 16) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#8a5a34" opacity=".22"/>`;
const star = (x, y, r, c = '#fff3c4', w = 5) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .5 : r; d += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1); } return P(d + 'Z', c, w); };
const twinkle = (x, y, r, c = '#ffd75e') => P(`M${x} ${y - r}Q${x + r * .18} ${y - r * .18} ${x + r} ${y}Q${x + r * .18} ${y + r * .18} ${x} ${y + r}Q${x - r * .18} ${y + r * .18} ${x - r} ${y}Q${x - r * .18} ${y - r * .18} ${x} ${y - r}Z`, c, 5);
/** 小塔(底在 0,0,高約 200) */
const tower = (x, y, s = 1, roof = '#ee7a5f', rot = 0) => T(x, y, s, rot, () => P('M-46 0L-38 -104H38L46 0Q0 14 -46 0Z', '#f3dfb8') + sh('M14 -104H38L46 0Q30 5 14 6Z', .13) + L('M-40 -34H-16M8 -34H42M-26 -68H4M22 -70H39', '#c79f6b', 6) + P('M-52 -104H52V-124Q52 -132 44 -132H-44Q-52 -132 -52 -124Z', '#d9a469') + P('M-60 -132L0 -206L60 -132Q0 -116 -60 -132Z', roof) + hi('M-32 -146L-8 -176', 8) + P('M-15 -46V-66Q0 -84 15 -66V-46Z', '#7fb8dc', 6));
/** 獎章(中心在 0,0,半徑 50) */
const medal = (x, y, s = 1, rot = 0) => T(x, y, s, rot, () => P('M-34 -96H-6L14 -40L-14 -34Z', '#7fb8dc') + P('M34 -96H6L-14 -40L14 -34Z', '#ee7a5f') + E(0, 0, 50, 50, '#f9c846') + E(0, 0, 36, 36, '#ffe08a', 5) + star(0, 1, 24, '#f6a92f', 5) + hi('M-34 -20Q-28 -34 -14 -40', 7));
const gear = (x, y, r, c) => { let d = ''; const n = 8; for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n, p = (q, t) => (x + Math.cos(a + t) * q).toFixed(1) + ' ' + (y + Math.sin(a + t) * q).toFixed(1); d += (i ? 'L' : 'M') + p(r * .76, -.3) + 'L' + p(r, -.19) + 'L' + p(r, .19) + 'L' + p(r * .76, .3); } return P(d + 'Z', c) + E(x, y, r * .3, r * .3, '#fff3d6', 7); };
const leafy = (x, y, s, rot, c = '#8fc46c') => T(x, y, s, rot, () => P('M0 0Q-34 -34 0 -84Q34 -34 0 0Z', c) + L('M0 -4V-58', '#5d8f45', 5));
const flower = (x, y, r, c, m = '#f9c846') => { let s = ''; for (let i = 0; i < 5; i++) { const a = -90 + i * 72, q = a * Math.PI / 180; s += E(x + Math.cos(q) * r * .62, y + Math.sin(q) * r * .62, r * .5, r * .4, c, 6, a); } return s + E(x, y, r * .32, r * .32, m, 6); };
const face = (x, y, s) => T(x, y, s, 0, () => [-1, 1].map(k => `<circle cx="${k * 34}" cy="0" r="13" fill="#3b2116"/><circle cx="${k * 34 - 4}" cy="-5" r="5" fill="#fff"/><ellipse cx="${k * 58}" cy="22" rx="14" ry="9" fill="#f58f86" opacity=".7"/>`).join('') + L('M-15 17Q0 32 15 17', '#3b2116', 7));

/** 一張 SVG:先畫,再過「手繪」濾鏡(線條一點點抖動、水彩斑、色鉛筆顆粒) */
const svgOf = (id, draw, px, sw = 9) => { defs = {}; K = 1; SW = sw; const b = draw().replace(/"cl"/g, `"cl_${id}"`).replace(/#cl\)/g, `#cl_${id})`); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-16 -16 544 544" width="${px}" height="${px}"><defs>${Object.values(defs).join('')}
<filter id="paint" filterUnits="userSpaceOnUse" x="-16" y="-16" width="544" height="544" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="4" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="5" xChannelSelector="R" yChannelSelector="G" result="s"/>
<feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .97  0 0 0 0 .88  1.3 0 0 0 -.6" result="g1"/><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="3" seed="21"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .2  0 0 0 0 .1  0 1.1 0 0 -.56" result="g2"/><feTurbulence type="fractalNoise" baseFrequency=".014 .02" numOctaves="3" seed="13"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .95  0 0 0 0 .8  0 0 1.1 0 -.56" result="b1"/>
<feMerge result="m"><feMergeNode in="s"/><feMergeNode in="b1"/><feMergeNode in="g1"/><feMergeNode in="g2"/></feMerge><feComposite in="m" in2="s" operator="in"/></filter></defs><g filter="url(#paint)">${b}</g></svg>`; };
module.exports = { INK, mix, G, P, E, R, L, hi, sh, T, ground, star, twinkle, tower, medal, gear, leafy, flower, face, svgOf };
