'use strict';
(function () {
/* ===== 換裝:51 件,分成 頭、臉、脖子、身體 四個部位,每個部位可以各穿一件 =====
   座標是鰻圖(寬 200、高 360)上的位置:頭的中心約 (100,112),眼睛約 (122,106),身體寬約 60~140。
   新增衣服:在 OUTFIT 加一行 名稱: [部位, 圖] 即可(部位:頭、臉、脖子、身體)。 */
const OK = 'stroke="#4a3826" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const op = (d, f, x = '') => `<path d="${d}" fill="${f}" ${OK} ${x}/>`;
const oe = (cx, cy, rx, ry, f, x = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" ${OK} ${x}/>`;
const orc = (x, y, w, h, r, f, xx = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${OK} ${xx}/>`;
const ol_ = (d, c, w = 4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const od = (arr, r, f) => arr.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`).join('');
const flower = (x, y, c, r = 7) => [0, 72, 144, 216, 288].map(a => `<circle cx="${(x + r * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(y + r * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="${r * .75}" fill="${c}" stroke="#4a3826" stroke-width="1.6"/>`).join('') + `<circle cx="${x}" cy="${y}" r="${r * .55}" fill="#ffd23a" stroke="#4a3826" stroke-width="1.6"/>`;
const star = (x, y, r, f) => `<path d="${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; return (i ? 'L' : 'M') + (x + rr * Math.cos(a)).toFixed(1) + ' ' + (y + rr * Math.sin(a)).toFixed(1); }).join('')}Z" fill="${f}" ${OK} stroke-width="2"/>`;
const heartP = (x, y, s, f) => `<path d="M${x} ${y + s * .8} C${x - s * 1.6} ${y - s * .2} ${x - s * .7} ${y - s * 1.1} ${x} ${y - s * .3} C${x + s * .7} ${y - s * 1.1} ${x + s * 1.6} ${y - s * .2} ${x} ${y + s * .8}Z" fill="${f}" ${OK} stroke-width="2.4"/>`;

const OUTFIT = {
  /* ---- 頭 ---- */
  帽子: ['頭', '<path d="M58 84 Q100 6 146 84 Z" fill="#e53935" ' + OK + '/><circle cx="102" cy="26" r="9" fill="#fff" ' + OK + '/>' + od([[84, 62], [104, 50], [120, 68]], 4, '#ffd23a')],
  皇冠: ['頭', op('M62 78 L66 40 L84 58 L100 30 L116 58 L134 40 L138 78 Q100 90 62 78Z', '#ffd23a') + od([[100, 56], [78, 66], [124, 66]], 5, '#e5473f') + ol_('M64 74 Q100 84 136 74', '#c89a1a', 3)],
  廚師帽: ['頭', oe(72, 54, 19, 19, '#fff') + oe(130, 54, 19, 19, '#fff') + oe(101, 42, 25, 24, '#fff') + orc(66, 60, 70, 24, 7, '#fff') + ol_('M72 72 H130', '#d8d8d8', 2)],
  魔法帽: ['頭', op('M58 80 L108 -6 L148 80Z', '#6a3fb5') + oe(102, 82, 58, 10, '#5a2fa5') + star(100, 44, 9, '#ffd23a') + star(122, 64, 6, '#ffd23a') + orc(70, 70, 66, 8, 2, '#ffd23a')],
  草帽: ['頭', op('M70 78 Q72 36 102 34 Q132 36 134 78Z', '#f4d680') + oe(102, 80, 70, 12, '#ecc65c') + orc(72, 64, 60, 11, 3, '#e5473f')],
  棒球帽: ['頭', op('M56 82 Q58 40 102 40 Q146 42 148 82Z', '#3a7bd5') + op('M120 76 Q170 70 178 84 Q150 94 120 86Z', '#2a5ba5') + star(98, 62, 10, '#fff') + `<circle cx="102" cy="40" r="5" fill="#2a5ba5" ${OK}/>`],
  貝雷帽: ['頭', oe(98, 66, 52, 22, '#d83a3a', 'transform="rotate(-10 98 66)"') + orc(96, 38, 7, 14, 3, '#a82a2a') + ol_('M62 70 Q96 80 134 68', '#a82a2a', 3)],
  牛仔帽: ['頭', op('M42 82 Q58 94 102 92 Q146 94 162 82 Q150 70 140 74 L134 44 Q102 34 70 44 L64 74 Q54 70 42 82Z', '#a8683a') + orc(66, 62, 70, 9, 3, '#6a3a1a') + od([[84, 66], [102, 66], [120, 66]], 2.4, '#ffd23a')],
  安全帽: ['頭', op('M54 84 Q58 34 102 32 Q146 34 150 84Z', '#ffd23a') + orc(94, 28, 16, 56, 6, '#f2b800') + orc(48, 78, 108, 10, 5, '#f2b800')],
  兔耳朵: ['頭', oe(76, 22, 14, 46, '#fff', 'transform="rotate(-8 76 22)"') + oe(76, 24, 7, 32, '#ffb3c8', 'transform="rotate(-8 76 24)" stroke="none"') + oe(126, 22, 14, 46, '#fff', 'transform="rotate(10 126 22)"') + oe(126, 24, 7, 32, '#ffb3c8', 'transform="rotate(10 126 24)" stroke="none"')],
  貓耳朵: ['頭', op('M54 80 L60 32 L96 62Z', '#c9a27a') + op('M148 80 L142 32 L106 62Z', '#c9a27a') + op('M64 66 L66 46 L82 62Z', '#ffb3c8', 'stroke="none"') + op('M138 66 L136 46 L120 62Z', '#ffb3c8', 'stroke="none"')],
  花冠: ['頭', [[62, 78, '#ff7eb6'], [74, 64, '#fff'], [90, 57, '#ffd23a'], [108, 57, '#ff7eb6'], [124, 64, '#fff'], [138, 78, '#ffd23a']].map(([x, y, c]) => flower(x, y, c, 7)).join('')],
  聖誕帽: ['頭', op('M56 82 Q64 22 128 34 Q154 40 150 64 L148 84Z', '#e53935') + orc(52, 74, 100, 16, 8, '#fff') + `<circle cx="152" cy="62" r="10" fill="#fff" ${OK}/>`],
  海盜帽: ['頭', op('M48 84 Q58 34 102 34 Q146 34 156 84 Q102 62 48 84Z', '#2a2a30') + `<circle cx="102" cy="58" r="9" fill="#fff" ${OK} stroke-width="2"/>` + ol_('M90 74 L114 68 M90 68 L114 74', '#fff', 3) + od([[98, 56], [106, 56]], 2, '#2a2a30')],
  頭巾: ['頭', op('M56 84 Q60 50 102 48 Q144 50 148 84 Q102 70 56 84Z', '#e53935') + od([[78, 66], [100, 60], [124, 66], [90, 74], [114, 72]], 3, '#fff') + op('M58 78 L34 70 L40 96Z', '#e53935')],
  小鴨: ['頭', oe(100, 54, 26, 16, '#ffd23a') + `<circle cx="120" cy="34" r="13" fill="#ffd23a" ${OK}/>` + op('M130 34 L144 38 L130 42Z', '#ff8a2a') + `<circle cx="123" cy="31" r="2.4" fill="#2a1c14"/>`],
  愛心髮箍: ['頭', ol_('M54 82 Q102 22 150 82', '#ff7eb6', 7) + heartP(102, 42, 14, '#ff3d7f')],
  蝴蝶髮夾: ['頭', op('M138 68 Q160 46 158 70 Q150 78 138 68Z', '#ff9ad0') + op('M138 68 Q160 94 150 98 Q140 90 138 68Z', '#ff7eb6') + op('M138 68 Q116 46 118 70 Q126 78 138 68Z', '#ff9ad0') + op('M138 68 Q116 94 126 98 Q136 90 138 68Z', '#ff7eb6') + `<ellipse cx="138" cy="68" rx="3" ry="9" fill="#4a3826"/>`],
  水手帽: ['頭', oe(102, 60, 48, 22, '#fff') + orc(54, 66, 96, 16, 7, '#2a5aa0') + oe(102, 84, 52, 8, '#fff') + star(102, 58, 7, '#e5473f')],
  /* ---- 臉 ---- */
  墨鏡: ['臉', '<rect x="100" y="94" width="50" height="26" rx="10" fill="#111" opacity=".93"/><path d="M106 100 L116 100" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/>' + ol_('M100 104 L60 96', '#111', 5)],
  圓框眼鏡: ['臉', `<circle cx="123" cy="106" r="22" fill="rgba(255,255,255,.25)" stroke="#4a3826" stroke-width="5"/>` + ol_('M101 104 L62 98', '#4a3826', 4)],
  愛心眼鏡: ['臉', heartP(123, 108, 17, 'rgba(255,90,150,.3)').replace('stroke-width="2.4"', 'stroke-width="5"').replace('#4a3826', '#e5256a') + ol_('M100 104 L62 98', '#e5256a', 4)],
  星星眼鏡: ['臉', star(123, 106, 25, 'rgba(255,210,58,.45)').replace('stroke-width="2"', 'stroke-width="4.5"') + ol_('M100 104 L62 98', '#4a3826', 4)],
  泳鏡: ['臉', orc(46, 94, 60, 14, 4, '#2a5aa0') + `<circle cx="123" cy="106" r="22" fill="rgba(120,200,255,.5)" stroke="#2a5aa0" stroke-width="6"/>` + ol_('M112 98 Q118 94 126 96', '#fff', 3)],
  小丑鼻: ['臉', `<circle cx="150" cy="124" r="10" fill="#e53935" ${OK}/>` + '<circle cx="146" cy="120" r="3" fill="#fff" opacity=".7"/>'],
  鬍子: ['臉', op('M102 134 Q114 122 128 134 Q142 122 156 134 Q142 144 128 138 Q114 144 102 134Z', '#4a3020')],
  海盜眼罩: ['臉', `<circle cx="123" cy="106" r="20" fill="#1a1a1e" ${OK}/>` + ol_('M104 98 L50 90 M142 98 L150 94', '#1a1a1e', 5)],
  口罩: ['臉', op('M96 126 Q126 118 156 126 L154 158 Q126 168 98 158Z', '#bfe6ff') + ol_('M100 136 H152 M100 146 H152', '#8fc6ee', 2.4) + ol_('M96 130 Q80 126 66 122', '#4a3826', 3)],
  /* ---- 脖子 ---- */
  蝴蝶結: ['脖子', '<path d="M100 160 L66 142 L66 178 Z M100 160 L134 142 L134 178 Z" fill="#ff7eb6" ' + OK + '/><circle cx="100" cy="160" r="8" fill="#e91e8c" ' + OK + '/>'],
  圍巾: ['脖子', '<rect x="54" y="150" width="92" height="22" rx="11" fill="#43a047" ' + OK + '/><rect x="108" y="160" width="18" height="46" rx="8" fill="#2e7d32" ' + OK + '/>' + ol_('M64 158 H136 M64 164 H136', '#7ccf80', 2)],
  領結: ['脖子', op('M100 160 L70 146 L70 174Z M100 160 L130 146 L130 174Z', '#223a7a') + `<rect x="92" y="150" width="16" height="20" rx="5" fill="#2e4aa0" ${OK}/>`],
  珍珠項鍊: ['脖子', [...Array(11)].map((_, i) => { const t = i / 10, x = 62 + t * 76, y = 152 + Math.sin(t * Math.PI) * 24; return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.2" fill="#fffdf6" stroke="#b8b0a0" stroke-width="1.6"/>`; }).join('')],
  鈴鐺項圈: ['脖子', orc(58, 150, 84, 13, 6, '#e53935') + `<circle cx="100" cy="176" r="11" fill="#ffd23a" ${OK}/>` + ol_('M90 176 H110 M100 176 V184', '#c89a1a', 2.4)],
  金牌: ['脖子', ol_('M66 150 L100 192 M134 150 L100 192', '#e53935', 6) + `<circle cx="100" cy="204" r="16" fill="#ffd23a" ${OK}/>` + star(100, 204, 9, '#fff3b0')],
  花環: ['脖子', [...Array(9)].map((_, i) => { const t = i / 8, x = 62 + t * 76, y = 152 + Math.sin(t * Math.PI) * 26; return flower(x, y, ['#ff7eb6', '#ff9a3a', '#fff', '#ff7eb6'][i % 4], 7); }).join('')],
  紅領巾: ['脖子', op('M58 148 L142 148 L100 202Z', '#e53935') + od([[80, 160], [100, 156], [120, 160], [90, 174], [110, 174], [100, 188]], 3, '#fff')],
  粉紅圍巾: ['脖子', orc(52, 148, 96, 26, 13, '#ff9ac0') + ol_('M64 156 H136 M64 166 H136', '#ffc8dc', 3) + orc(106, 164, 22, 52, 9, '#ff80b0') + ol_('M112 200 H124', '#ffc8dc', 3)],
  聖誕圍巾: ['脖子', orc(52, 148, 96, 26, 13, '#fff') + [66, 82, 98, 114, 130].map(x => `<path d="M${x} 150 l10 22" stroke="#e53935" stroke-width="7" stroke-linecap="round"/>`).join('') + orc(106, 164, 22, 52, 9, '#e53935') + [176, 190, 204].map(y => `<path d="M108 ${y} h18" stroke="#fff" stroke-width="5"/>`).join('')],
  愛心項鍊: ['脖子', ol_('M64 150 Q100 200 136 150', '#c8b070', 2.6) + heartP(100, 186, 11, '#ff3d7f')],
  /* ---- 身體 ---- */
  背心: ['身體', orc(58, 184, 84, 94, 14, '#43a047') + ol_('M100 184 V278', '#2e7d32', 3) + od([[92, 210], [92, 232], [92, 254]], 3.2, '#ffd23a') + orc(112, 240, 22, 18, 4, '#2e7d32')],
  毛衣: ['身體', orc(56, 178, 88, 116, 16, '#e8607e') + [196, 216, 236, 256, 276].map(y => `<path d="M58 ${y} H142" stroke="#ffd0dc" stroke-width="7"/>`).join('') + orc(70, 172, 60, 16, 8, '#c8405e')],
  披風: ['身體', op('M62 168 Q18 220 26 336 L66 300Z', '#d83a3a') + op('M138 168 Q182 220 174 336 L134 300Z', '#d83a3a') + `<circle cx="100" cy="170" r="9" fill="#ffd23a" ${OK}/>`],
  小翅膀: ['身體', op('M62 204 Q8 160 4 224 Q22 236 42 230 Q20 252 48 262 Q58 246 64 234Z', '#fff') + op('M138 204 Q192 160 196 224 Q178 236 158 230 Q180 252 152 262 Q142 246 136 234Z', '#fff') + ol_('M24 214 Q36 222 44 222 M176 214 Q164 222 156 222', '#cfd8e8', 2.4)],
  蝴蝶翅膀: ['身體', op('M62 200 Q6 150 6 214 Q8 244 60 236Z', '#ff9ad0') + op('M62 236 Q16 250 30 284 Q56 280 64 244Z', '#9ad0ff') + op('M138 200 Q194 150 194 214 Q192 244 140 236Z', '#ff9ad0') + op('M138 236 Q184 250 170 284 Q144 280 136 244Z', '#9ad0ff') + od([[30, 206], [172, 206], [40, 268], [160, 268]], 6, '#fff')],
  游泳圈: ['身體', `<ellipse cx="100" cy="262" rx="64" ry="20" fill="none" stroke="#ff5a5a" stroke-width="17"/><ellipse cx="100" cy="262" rx="64" ry="20" fill="none" stroke="#fff" stroke-width="17" stroke-dasharray="26 52"/><ellipse cx="100" cy="262" rx="72" ry="26" fill="none" stroke="#4a3826" stroke-width="2.4"/><ellipse cx="100" cy="262" rx="56" ry="14" fill="none" stroke="#4a3826" stroke-width="2.4"/>`],
  圍裙: ['身體', op('M72 190 H128 L138 304 H62Z', '#fffdf6') + ol_('M72 190 L66 160 M128 190 L134 160', '#4a3826', 3) + orc(80, 244, 40, 26, 5, '#ffe9a8') + od([[84, 216], [116, 216]], 3, '#ff7eb6')],
  救生衣: ['身體', orc(56, 182, 88, 82, 14, '#ff8a2a') + [200, 220, 240].map(y => `<path d="M58 ${y} H142" stroke="#fff" stroke-width="6"/>`).join('') + ol_('M100 182 V264', '#c8601a', 3) + orc(70, 262, 60, 8, 4, '#4a3826')],
  背包: ['身體', ol_('M70 170 Q66 220 76 280 M130 170 Q134 220 124 280', '#2a5aa0', 6) + orc(132, 206, 34, 62, 10, '#3a7bd5') + orc(138, 232, 22, 20, 5, '#2a5aa0') + `<circle cx="149" cy="242" r="3" fill="#ffd23a"/>`],
  蓬蓬裙: ['身體', op('M60 262 Q20 270 14 304 Q40 296 60 306 Q76 316 100 308 Q124 316 140 306 Q160 296 186 304 Q180 270 140 262Z', '#ff9ac0') + ol_('M30 300 Q50 288 70 298 M130 298 Q152 288 170 300', '#ffc8dc', 3) + orc(60, 254, 80, 12, 6, '#ff7eb0')],
  腰帶: ['身體', orc(56, 246, 88, 16, 7, '#8a4a1a') + orc(90, 244, 20, 20, 5, '#ffd23a') + `<rect x="96" y="250" width="8" height="8" rx="2" fill="#8a4a1a"/>`],
  T恤: ['身體', op('M58 188 Q80 178 100 184 Q120 178 142 188 L146 214 L136 220 L136 296 H64 V220 L54 214Z', '#3a9ad5') + star(100, 236, 16, '#ffd23a')]
};
const OUTFIT_SLOTS = ['頭', '臉', '脖子', '身體'];
const OUTFIT_VB = { 頭: '24 -10 150 130', 臉: '52 70 120 100', 脖子: '30 120 140 110', 身體: '10 150 180 200' };
const OUTFIT_ORDER = ['身體', '脖子', '臉', '頭'];   // 畫的順序:先穿身體,最後戴帽子
const outfitList = o => (Array.isArray(o) ? o : o ? [o] : []).filter(n => OUTFIT[n]);
// fit:各部位的 transform(新鰻圖的頭、臉、脖子、身體位置和舊貼紙鰻不同,見 game.js EEL_FIT)
function outfitSVG(o, fit) {
  const l = outfitList(o);
  return OUTFIT_ORDER.map(s => { const g = l.filter(n => OUTFIT[n][0] === s).map(n => OUTFIT[n][1]).join(''); return g && fit ? `<g class="ofs" transform="${fit[s]}">${g}</g>` : g; }).join('');
}
/** 穿在新鰻圖上的衣服做成一張圖(畫布用),對應 200×360 外框的 (0,-14,200,374);沒穿、穿睡衣(畫在鰻圖裡)是 null */
function outfitImg(o) {
  if (outfitList(o).some(n => /睡衣$/.test(n)) || !outfitList(o).length) return null;
  const d = document.createElement('div'); d.innerHTML = `<svg viewBox="0 -14 200 374" width="400" height="748">${outfitSVG(o, EEL_FIT)}</svg>`;
  const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(d.firstChild)); return im;      // 先給瀏覽器讀過再轉出來:有些衣服的屬性寫了兩次,直接當圖片會整張畫不出來
}
const OUTFIT_NAMES = Object.keys(OUTFIT);
const OUTFIT_EXTRA = [];   // 不會在冒險掉落、要用別的方式取得的衣服(毛線工坊做的)

// 換裝畫面:上面是穿上的樣子,下面分部位挑衣服(沒得到的衣服是灰色的問號)
function outfitMenu(back = () => roomScreen('bed')) {
  let k = S.active, e = S.eels[k];   // 幫哪一隻換:預設是現在選的鰻,預覽左邊的兩個小圖可以切換
  e.outfit = outfitList(e.outfit).slice();
  let tab = '頭', q = '';
  const o = overlay('換裝', '', back, '↩ 返回');
  const cb = o.querySelector('.pf .btn'); o.appendChild(cb); cb.style.cssText += ';position:absolute;left:auto;right:14px;top:14px;z-index:6';   // 返回一律在畫面右上角
  const pb = o.querySelector('.pb'); pb.style.cssText = 'display:flex;flex-direction:column;overflow:hidden'; o.querySelector('.panel').classList.add('wide');
  function card(n) {
    const own = S.outfits.includes(n), worn = e.outfit.includes(n), sl = OUTFIT[n][0];
    const pic = own ? `<svg viewBox="${OUTFIT_VB[sl]}" width="110" height="94" style="background:#fff7e0;border-radius:16px">${OUTFIT[n][1]}</svg>` : `<div style="width:110px;height:94px;border-radius:16px;background:#e8e8e8;font-size:50px;line-height:94px;color:#b0b0b0">?</div>`;
    return `<div data-n="${n}" data-own="${own ? 1 : 0}" style="display:inline-block;width:132px;margin:6px;text-align:center;cursor:pointer;vertical-align:top;font-size:20px;padding:6px 0;border-radius:18px;${worn ? 'background:#ffe27a;box-shadow:0 0 0 3px #ffb028' : ''}">${pic}<div>${own ? zh(n) : zh('還沒得到')}</div>${worn ? '<div style="font-size:16px">✔ ' + zh('穿著') + '</div>' : ''}</div>`;
  }
  function render() {
    const ol0 = pb.querySelector('#ol'), keep = ol0 ? ol0.scrollTop : 0;
    const ALL = [...OUTFIT_NAMES, ...OUTFIT_EXTRA], have = S.outfits.filter(n => ALL.includes(n)).length;
    const names = ALL.filter(n => (q ? n.includes(q) : OUTFIT[n][0] === tab));
    const pick = ['a', 'b'].map(x => `<button class="btn" data-eel="${x}" style="position:static;display:block;width:62px;height:62px;padding:0;margin:0 0 8px;border-radius:50%;overflow:hidden;${x === k ? 'background:#ffe27a;box-shadow:0 0 0 4px #ffb028' : 'opacity:.5'}"><div style="width:40px;height:52px;margin:8px auto 0;overflow:hidden;pointer-events:none">${eelSVG(x, S.eels[x].outfit, 40)}</div></button>`).join('');
    pb.innerHTML = `<div style="flex:none;display:flex;align-items:center;gap:14px"><div style="flex:none;padding:5px 4px 0">${pick}</div><div style="flex:none;width:130px;height:140px;overflow:hidden;background:#dff2ff;border-radius:24px;text-align:center">${eelSVG(k, e.outfit, 84)}</div>
      <div style="flex:1;min-width:0"><div class="row" style="background:#fff7d6;margin:4px 0;flex-wrap:wrap">${zh(e.name + ' 穿著:')}${e.outfit.length ? e.outfit.map(zh).join('、') : zh('什麼都沒穿')}</div>
      <div class="row" style="margin:4px 0;gap:8px;padding:4px 10px"><span style="white-space:nowrap">${zh('收集了')} ${have}/${ALL.length} ${zh('件')}</span><button class="btn" data-clear="1" style="white-space:nowrap;padding:0 12px;font-size:20px;flex:none;margin-left:8px">${zh('全部脫掉')}</button><span style="font-size:28px">🔍</span><input id="oq" value="${q}" style="font-size:22px;flex:1;border:3px solid #c9b48a;border-radius:14px;padding:2px 10px;font-family:inherit;min-width:0"></div></div></div>
      <div style="flex:none;margin:8px 0">${OUTFIT_SLOTS.map(s => `<button class="btn" data-tab="${s}" style="position:static;padding:0 22px;margin-right:8px;font-size:24px;${!q && tab === s ? 'background:#ffd54f' : 'opacity:.8'}">${zh(s)}</button>`).join('')}</div>
      <div id="ol" style="flex:1;min-height:0;overflow-y:auto;overflow-x:hidden">${names.map(card).join('') || zh('沒有符合的衣服')}</div>`;      // 衣服清單自己一個捲動區:上面的預覽、搜尋、部位鈕固定不動,清單才有足夠的高度
    pb.querySelector('#ol').scrollTop = keep;
    pb.querySelectorAll('[data-eel]').forEach(b => b.onclick = () => { if (b.dataset.eel === k) return; k = b.dataset.eel; e = S.eels[k]; e.outfit = outfitList(e.outfit).slice(); SND.pop(); render(); });
    pb.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; q = ''; render(); });
    pb.querySelector('[data-clear]').onclick = () => { e.outfit = []; save(); SND.pop(); render(); };
    const inp = pb.querySelector('#oq'); inp.oninput = () => { q = inp.value.trim(); render(); const i2 = pb.querySelector('#oq'); i2.focus(); i2.setSelectionRange(q.length, q.length); };
    pb.querySelectorAll('[data-n]').forEach(c => c.onclick = () => {
      const n = c.dataset.n; if (c.dataset.own !== '1') { SND.soft(); toast(window.outfitHint ? outfitHint(n) : '到景點的「逛街」找找看!', 3200); return; }
      const sl = OUTFIT[n][0];
      if (e.outfit.includes(n)) e.outfit = e.outfit.filter(x => x !== n);
      else { e.outfit = e.outfit.filter(x => OUTFIT[x][0] !== sl).concat(n); const inf = window.OUTFIT_INFO && OUTFIT_INFO[n]; if (inf && inf.k) { toast(n + ':' + inf.k, 4200); say(inf.k, 'guide'); } }
      save(); SND.pop(); render();
    });
  }
  render();
}

Object.assign(window, { OUTFIT, OUTFIT_NAMES, OUTFIT_EXTRA, OUTFIT_SLOTS, outfitList, outfitSVG, outfitImg, outfitMenu });
})();
