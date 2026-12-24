'use strict';
/* ===== 牧場改版:會動的牧場、帶去吃草、收成的手勢 =====
   資料和規則(動物、欄舍、親密度、產量、配對)都沿用 ranch2.js,這裡只換畫面和玩法:
   - 總覽 paRanch 取代 ranch2();欄舍裡面 penScene、動物卡 animalCard 只把表情符號換成 SVG,原本的函式照樣執行。
   - 收成先玩手勢,做完才呼叫原本的 harvest();中途關掉什麼都不會變。
   - 新存檔欄位只有 animals[].gz = 上次去吃草是第幾天(gd()),沒有就當作還沒去過。 */

/* ---------- 規則(不碰畫面) ---------- */
const PA_MAX = 12;      // 同時在畫面上走動的上限(iPad 效能)
const PA_PROD = { 雞蛋: 'chicken', 鴨蛋: 'duck', 牛奶: 'dairy', 羊奶: 'goat' };      // 小鎮會要的東西 → 誰產的
// 走路的樣子:v 速度、r 身體半徑、line 排成一列、stop/rest 每隔幾秒停下來多久
const PA_GAIT = {
  chicken: { v: 150, r: 24, stop: 2.2, rest: .7 }, duck: { v: 118, r: 25, line: 1 }, turkey: { v: 122, r: 32, stop: 5, rest: .8 }, pig: { v: 118, r: 38, stop: 4, rest: 1.6 },
  dairy: { v: 94, r: 46 }, beef: { v: 90, r: 46 }, sheep: { v: 128, r: 38 }, goat: { v: 136, r: 36, stop: 5, rest: 1 }
};
const paSm = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
// 挑 n 隻:每種動物輪流挑,畫面上才會什麼都有
function paPick(L, n) {
  const Q = {}, out = []; L.forEach(a => (Q[a.sp] = Q[a.sp] || []).push(a));
  while (out.length < n && Object.keys(Q).length) Object.keys(Q).forEach(s => { if (out.length < n) out.push(Q[s].shift()); if (!Q[s].length) delete Q[s]; });
  return out;
}
// 靠太近就互相推開;畫面是斜斜往下看的,所以上下的距離算寬一點
function paApart(H, B) {
  for (let n = 0; n < 3; n++) for (let i = 0; i < H.length; i++) for (let j = i + 1; j < H.length; j++) {
    const a = H[i], b = H[j], dx = b.x - a.x || (i - j) * .01, dy = (b.y - a.y) * 1.7, d = Math.hypot(dx, dy) || .01, k = (a.r + b.r - d) / 2; if (k <= 0) continue;
    a.x -= dx / d * k; b.x += dx / d * k; a.y -= dy / d * k / 1.7; b.y += dy / d * k / 1.7;
  }
  H.forEach(o => { o.x = Math.max(B[0], Math.min(B[1], o.x)); o.y = Math.max(B[2], Math.min(B[3], o.y)); });
}
function paGo(o, x, y, v, gap, dt) {      // 往 (x, y) 走一步;到了回傳 true
  const dx = x - o.x, dy = y - o.y, d = Math.hypot(dx, dy); if (d <= gap) { o.mv = 0; return true; }
  const s = Math.min(d, v * Math.min(1, .35 + (d - gap) / 60) * dt); o.x += dx / d * s; o.y += dy / d * s; o.mv = 1; if (Math.abs(dx) > 8) o.left = dx < 0; return false;
}
const paHerd = L => L.map(a => ({ a, sp: a.sp, r: PA_GAIT[a.sp].r * (isMature(a) ? 1 : .7), x: 0, y: 0, mv: 0, nx: 1 + Math.random() * 3, rest: 0, wait: Math.random() * 3 }));
/**
 * 一群動物跟著 lead 走一小步。每隻有自己的位置(lead 後面三隻一排),鴨子一隻跟著一隻排成列;落後太多會小跑步追上來
 * @param {Array} H paHerd() 做的  @param {{x:number,y:number,dir:number}|null} lead 青草的位置,null = 原地等  @param {number} dt 秒  @param {Array} pud 水坑 [x, y, rx, ry]
 */
function paStep(H, lead, dt, pud, B) {
  const row = lead ? H.filter(o => PA_GAIT[o.sp].line).sort((a, b) => Math.hypot(a.x - lead.x, a.y - lead.y) - Math.hypot(b.x - lead.x, b.y - lead.y)) : [];
  if (lead) { const cx = H.reduce((s, o) => s + o.x, 0) / H.length; if (Math.abs(lead.x - cx) > 60) lead.dir = lead.x > cx ? 1 : -1; }
  H.forEach((o, i) => {
    const K = PA_GAIT[o.sp]; o.pose = ''; if (!lead) { o.mv = 0; return; }
    let x = lead.x - (lead.dir || 1) * (80 + 98 * Math.floor(i / 3)), y = lead.y + [0, -66, 66][i % 3], gap = 14;
    const duck = K.line && row[row.indexOf(o) - 1]; if (duck) { x = duck.x; y = duck.y; gap = duck.r + o.r + 3; }      // 離青草最近的帶頭,才不會排反了互相擋住
    const far = Math.hypot(x - o.x, y - o.y) > 300;
    if (o.rest > 0 && !far) { o.rest -= dt; o.mv = 0; o.pose = 'eat'; return; }
    if (K.stop && !far && (o.nx -= dt) < 0) { o.nx = K.stop * (.7 + Math.random() * .6); o.rest = K.rest; }
    paGo(o, x, y, K.v * (far ? 1.9 : 1), gap, dt);
    if (!K.line) (pud || []).forEach(p => { const u = (o.x - p[0]) / (p[2] + o.r), w = (o.y - p[1]) / (p[3] + 14); if (u * u + w * w < 1) o.y += (w < 0 ? -1 : 1) * 90 * dt; });      // 只往上下讓開,不會被水坑卡住;鴨子直接踩過去
  });
  paApart(H, B);
}
// 自己在草地上慢慢走、吃草、休息
function paRoam(H, B, dt, lim = B) {      // B = 想去的範圍,lim = 不能超出的範圍
  H.forEach(o => {
    if (o.wait > 0) { o.wait -= dt; o.mv = 0; return; }
    if (o.tx == null) { o.tx = B[0] + Math.random() * (B[1] - B[0]); o.ty = B[2] + Math.random() * (B[3] - B[2]); o.lim = 9; o.pose = ''; }
    if (paGo(o, o.tx, o.ty, PA_GAIT[o.sp].v * .32, 8, dt) || (o.lim -= dt) < 0) { o.mv = 0; o.tx = null; o.wait = 3 + Math.random() * 6; const z = Math.random(); o.pose = z < .62 ? 'eat' : z < .75 ? 'sleep' : ''; }
  });
  paApart(H, lim);
}
// 吃到草了:每隻一天一次,先存檔再播動畫。回傳這次有幾隻加了親密度
function paGrazed(L) { const d = gd(); let n = 0; L.forEach(a => { if (a.gz === d || !R2().animals.includes(a)) return; a.gz = d; loveAdd(a, 6); n++; }); save(); return n; }
const paEggOk = x => x.fert || !SPS[x.sp].egg.hatchOnly;      // 沒受精的火雞蛋沒有「收成」可以按,不能算進來,不然提醒永遠不會消失
function paReady(p) {
  const r = R2(), as = r.animals.filter(a => penOf(a) === p);
  return { egg: r.eggs.filter(x => SPS[x.sp].pen === p && paEggOk(x)), milk: as.filter(a => a.stock), wool: as.filter(a => a.woolReady) };
}
const paCount = p => Object.values(paReady(p)).reduce((n, l) => n + l.length, 0);
// 小鎮要的東西怎麼拿到:[去哪裡('reap' 收成、'pen' 欄舍、'stall' 小動物攤), 要說的話]
function paWay(k) {
  const sp = PA_PROD[k], X = SPS[sp], n = X.n, r = R2(), L = r.animals.filter(a => a.sp === sp), big = L.filter(isMature), fem = big.filter(a => a.sx === 'f'), on = X.egg ? fem : fem.filter(a => a.milk);
  if (X.egg ? r.eggs.some(x => x.sp === sp) : L.some(a => a.stock)) return ['reap', PENS[X.pen].n + '裡有' + k + '可以收成了!'];
  if (on.length) return ['pen', on.every(a => a.pd === gd()) ? '今天的' + k + '已經收過了,明天餵飽牠們就會再有' : X.egg ? '餵飽母' + n + ',牠就會下蛋' : '餵飽' + n + '媽媽,就可以擠' + k];
  if (!L.length) return ['stall', X.egg ? `先買一隻小${n}。長大以後如果是母${n},就會下蛋` : `先買小${n}。母的${n}長大、生了寶寶,才會有${k}`];
  if (!big.length) return ['pen', `小${n}還在長大,再過 ${Math.min(...L.map(a => a.born + X.mature - gd()))} 天就長大了`];
  if (!fem.length) return ['stall', `長大的${n}都是公的,再買一隻小${n}試試看吧`];
  if (fem.some(a => a.preg)) return ['pen', `${n}媽媽肚子裡有寶寶,生下來就會有${k}`];
  if (!big.some(a => a.sx === 'm')) return ['stall', `${n}媽媽生了寶寶才會有${k},還需要一隻公的${n}`];
  return ['pen', `${n}生了寶寶才會有${k}。公的和母的都變成好朋友,就可以按「配對」`];
}

/* ---------- 動物(SVG,160×130,腳踩在 y=124,面向右) ---------- */
const PA_W = { chicken: 84, duck: 88, turkey: 116, pig: 124, dairy: 162, beef: 162, sheep: 132, goat: 126 };
const paSize = a => Math.round(PA_W[a.sp] * (isMature(a) ? 1 : SPS[a.sp].egg ? .74 : .64));
const PA_INK = '#4a3826';
const paO = w => `stroke="${PA_INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
// 毛茸茸的邊:沿著橢圓一圈小圓弧
function paFluff(cx, cy, rx, ry, n) {
  const P = Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; });
  return 'M' + P[0].map(v => v.toFixed(1)).join(' ') + P.map((p, i) => { const q = P[(i + 1) % n], r = (Math.hypot(q[0] - p[0], q[1] - p[1]) * .56).toFixed(1); return `A${r} ${r} 0 0 1 ${q[0].toFixed(1)} ${q[1].toFixed(1)}`; }).join('') + 'Z';
}
const paLeg = (x, y, s, h) => `<g transform="translate(${x} ${y})"><g class="pa-leg ${s}">${h}</g></g>`;
// 脖子從 (x, y) 長出去 L 長,up/dn = 抬頭、低頭吃草的角度;臉在抬頭時是平的
const paNeck = (x, y, up, dn, L, neck, face, k = 1, tilt = 6) => `<g transform="translate(${x} ${y})"><g class="pa-neck" style="--up:${up}deg;--dn:${dn}deg">${neck}<g transform="translate(${L} 0) rotate(${tilt - up}) scale(${k})">${face}</g></g></g>`;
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
        (o.shorn ? `<path d="M26 60 Q28 42 50 44 L94 44 Q110 48 110 66 Q108 88 90 90 Q60 96 36 88 Q24 78 26 60Z" fill="${w}"/><path d="M27 56 q-10 4 -8 16" fill="none" stroke-width="5"/><path d="M46 56 q8 5 16 0 M66 66 q8 5 16 0 M46 76 q8 5 16 0" fill="none" stroke="#e2c8b0" stroke-width="2.5"/>` : `<path d="${paFluff(68, 64, 44, 28, 13)}" fill="${w}"/><path d="M46 56 q6 7 13 0 M66 68 q6 7 13 0 M82 52 q6 7 12 0 M44 76 q6 7 12 0" fill="none" stroke="#dccdb4" stroke-width="2.5"/>`) };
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
const paKept = {};
// o:{ baby, m 公, f 母, shorn 剛剪過毛 };還沒揭曉公母的不畫出差別
function paDraw(sp, o) {
  const key = sp + JSON.stringify(o); if (paKept[key]) return paKept[key];
  const d = (SPS[sp].egg ? paBird : paQuad)(sp, o);
  return paKept[key] = `<svg viewBox="0 0 160 130" width="100%" style="--lie:${d.lie}px;display:block;overflow:visible"><ellipse cx="72" cy="124" rx="52" ry="6" fill="#33401a" opacity=".16"/><g fill="none" ${paO(d.w)}>${d.bot}<g class="pa-bod">${d.top}</g><path class="pa-zz" d="M128 24 h12 l-12 14 h12 M146 6 h9 l-9 10 h9" stroke="#fff" stroke-width="4"/></g></svg>`;
}
const paSVG = a => paDraw(a.sp, isMature(a) ? { m: a.rev && a.sx === 'm' ? 1 : 0, f: a.rev && a.sx === 'f' ? 1 : 0, shorn: a.sp === 'sheep' && a.woolD != null && gd() - a.woolD < 2 ? 1 : 0 } : { baby: 1 });

/* 畫面上的一隻:外層只動 transform;走路是兩張姿勢輪流換,不讓 SVG 裡面一直跑動畫(iPad 會慢) */
function paSpawn(box, H) {
  box.innerHTML = ''; H.forEach(o => { o.w = paSize(o.a); o.h = o.w * 130 / 160; o.st = Math.random() * .4; const e = o.el = document.createElement('div'); e.className = 'pa-ani'; e.dataset.id = o.a.id; e.style.width = o.w + 'px'; e.innerHTML = `<div class="pa-f">${paSVG(o.a)}</div>`; box.appendChild(e); });
}
function paShow(H, dt, up) {
  H.forEach(o => {
    o.st += dt; const y = up ? o.y - up(o.x) : o.y, step = o.mv ? (o.st * 5 | 0) % 2 + 1 : 0, c = `pa-ani${o.left ? ' pa-l' : ''}${step ? ' pa-s' + step : o.pose ? ' pa-' + o.pose : ''}`;
    o.sy = y; o.el.style.transform = `translate3d(${(o.x - o.w / 2).toFixed(1)}px,${(y - o.h * .955 - (step === 2 ? 3 : 0)).toFixed(1)}px,0)`;
    if (o.c !== c) o.el.className = o.c = c; const z = Math.round(o.y); if (o.z !== z) o.el.style.zIndex = o.z = z;
  });
}
function paLoop(fn) { let id, last = 0; const f = t => { id = requestAnimationFrame(f); const dt = Math.min(.05, (t - (last || t)) / 1000); last = t; fn(dt); }; id = requestAnimationFrame(f); return () => cancelAnimationFrame(id); }
const paXY = ev => { const r = stage.getBoundingClientRect(); return [(ev.clientX - r.left) / SC, (ev.clientY - r.top) / SC]; };
const paCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const paKey = () => S.active === 'a' ? 'eelA' : 'eelB';

/* ---------- 背景 ---------- */
const paPal = ph => ph === 'night' ? { sky: ['#1f2f5f', '#4a6a9a'], far: ['#3b5478', '#446a68'], g: ['#4f7f5a', '#44724f', '#5c8a62'], dirt: '#8f8368' } : { sky: { morning: ['#ffe3c8', '#bfe8f5'], day: ['#8fd3f5', '#e4f6fb'], dusk: ['#f7a87a', '#ffe0b0'] }[ph], far: ph === 'dusk' ? ['#c9a0a8', '#b8b07a'] : ['#a9cfe0', '#a5d6a0'], g: ['#a8d878', '#9bce6c', '#bfe592'], dirt: '#eed7a4' };
function paSky(ph) {
  const C = paPal(ph);
  return `<defs><linearGradient id="pa-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.sky[0]}"/><stop offset="1" stop-color="${C.sky[1]}"/></linearGradient></defs><rect width="1024" height="420" fill="url(#pa-sky)"/>${ph === 'night' ? '<circle cx="700" cy="40" r="22" fill="#fff3c4"/>' + [[120, 40], [260, 90], [420, 30], [560, 70], [860, 80], [960, 30], [340, 130]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#fff"/>`).join('') : `<circle cx="700" cy="${ph === 'day' ? 40 : 92}" r="24" fill="${ph === 'dusk' ? '#ff9d5c' : '#ffe27a'}"/><path d="M150 50 q4 -18 24 -14 q12 -18 30 -4 q22 -4 22 18Z M420 90 q4 -14 20 -10 q10 -16 26 -4 q18 -2 18 14Z" fill="#fff" opacity=".85"/>`}
    <path d="M0 200 L110 96 L190 168 L330 70 L470 190 L600 104 L720 180 L860 82 L1024 190 V420 H0Z" fill="${C.far[0]}"/><path d="M300 92 L330 70 L358 94 L338 90 L326 98Z M836 98 L860 82 L888 100 L866 96Z" fill="#fff" opacity=".8"/><path d="M0 214 Q150 150 320 200 T660 188 T1024 196 V420 H0Z" fill="${C.far[1]}"/>`;
}
const paTuft = (x, y, s = 1, c = '#5fa043') => `<path transform="translate(${x} ${y}) scale(${s})" d="M-9 0 L-13 -13 M-3 0 L-3 -18 M4 0 L8 -15 M9 0 L16 -9" fill="none" stroke="${c}" stroke-width="3.5" stroke-linecap="round"/>`;
const paDaisy = (x, y, c, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${PA_INK}" stroke-width="1.5"><path d="M0 0 V16" stroke="#4d8a2e" stroke-width="3"/>${[0, 72, 144, 216, 288].map(r => `<ellipse cx="0" cy="-7" rx="4.6" ry="6.5" transform="rotate(${r})" fill="${c}"/>`).join('')}<circle r="4" fill="#ffc23d"/></g>`;
function paField(ph) {
  const C = paPal(ph), F = ['#fff', '#ff9db8', '#ffe27a', '#c9a0f0'], posts = Array.from({ length: 15 }, (_, i) => 8 + i * 72);
  return `<svg viewBox="0 0 1024 768" width="1024" height="768">${paSky(ph)}<path d="M0 246 Q256 222 512 240 T1024 236 V768 H0Z" fill="${C.g[2]}"/><path d="M0 352 Q300 330 620 350 T1024 346 V768 H0Z" fill="${C.g[0]}"/><path d="M0 520 Q300 490 600 516 T1024 506 V768 H0Z" fill="${C.g[1]}"/>
    ${[[60, 420], [250, 392], [430, 470], [610, 402], [790, 486], [960, 420], [150, 560], [350, 610], [540, 560], [720, 620], [900, 580]].map(([x, y]) => paTuft(x, y, 1, ph === 'night' ? '#3a6644' : '#6fae4c')).join('')}${[[110, 480], [320, 530], [500, 420], [690, 560], [860, 420], [960, 640], [220, 640], [580, 650]].map(([x, y], i) => paDaisy(x, y, F[i % 4])).join('')}
    <path d="M0 690 Q300 676 620 690 T1024 686 V768 H0Z" fill="${C.dirt}"/><g ${paO(2.5)}>${[660, 678].map(y => `<path d="M-4 ${y} H1030" stroke="${PA_INK}" stroke-width="12"/><path d="M-4 ${y} H1030" stroke="#d6a870" stroke-width="7"/>`).join('')}${posts.map(x => `<path d="M${x} 696 V650 L${x + 7} 643 L${x + 14} 650 V696Z" fill="#c08a50"/>`).join('')}</g></svg>`;
}
/* 五間欄舍,190×146,地面在 y=136 */
const PA_BARN = {
  coop: l => `<path d="M44 134 V104 M146 134 V104" stroke-width="9"/><path d="M34 106 H156 V60 H34Z" fill="#f3cf8c"/><path d="M34 76 H156 M34 91 H156" stroke="#d9a85c"/><path d="M20 64 L95 18 L170 64 L160 72 L95 34 L30 72Z" fill="#d86a52"/><path d="M76 106 V82 Q95 64 114 82 V106Z" fill="${l}"/><path d="M80 106 L56 136 H76 L110 106Z" fill="#c08a50"/><path d="M76 114 h22 M69 122 h22 M62 130 h20" stroke-width="2.5"/><rect x="122" y="76" width="24" height="18" rx="3" fill="${l}"/><path d="M122 90 h24" stroke="#f3cc58" stroke-width="6"/><path d="M95 18 V4 M84 4 q4 -8 10 -4 q8 -6 12 2 l-6 6 h-12Z" fill="#8a4a3a"/>`,
  duck: l => `<ellipse cx="112" cy="118" rx="72" ry="22" fill="#8fd0e4"/><path d="M70 118 h22 M110 128 h26 M130 110 h20" stroke="#e8f8fc" stroke-width="4"/><path d="M16 112 V66 H88 V112Z" fill="#a9c9d8"/><path d="M34 66 V112 M52 66 V112 M70 66 V112" stroke="#86adbf" stroke-width="2.5"/><path d="M6 70 L52 32 L98 70Z" fill="#5f9ab0"/><path d="M36 112 V90 Q52 74 68 90 V112Z" fill="${l}"/><path d="M160 116 V66 M172 120 V76 M150 112 V80" stroke="#5f8a3c" stroke-width="4"/><path d="M160 80 V62 M172 88 V72 M150 92 V78" stroke="#8a5a2a" stroke-width="8"/><ellipse cx="146" cy="126" rx="12" ry="5" fill="#8cc864"/>`,
  pig: l => `<path d="M28 116 V70 H128 V116Z" fill="#e9b98c"/><path d="M18 74 L34 42 H122 L138 74Z" fill="#a8743c"/><path d="M36 60 H132 M30 68 H134" stroke="#8a5a2a" stroke-width="2.5"/><path d="M46 116 V90 Q62 76 78 90 V116Z" fill="${l}"/><circle cx="105" cy="92" r="13" fill="#f7bcb4"/><ellipse cx="105" cy="95" rx="6.5" ry="4.5" fill="#f29a94"/><path d="M103 95 v1 M107 95 v1 M95 82 l3 6 M115 82 l-3 6"/><path d="M96 134 Q90 118 118 118 Q136 110 158 118 Q184 120 176 134Z" fill="#9a6a44"/><path d="M118 126 q8 -5 16 0 M142 128 q8 -4 14 0" stroke="#c79a72" stroke-width="3"/><path d="M144 116 V82 M176 116 V82 M136 92 H186 M136 104 H186" stroke-width="6"/>`,
  barn: l => `<path d="M26 134 V74 L46 38 L95 14 L144 38 L164 74 V134Z" fill="#d8604c"/><path d="M14 80 L40 32 L95 4 L150 32 L176 80 L164 82 L142 42 L95 20 L48 42 L26 82Z" fill="#8a4a3a"/><rect x="80" y="40" width="30" height="24" rx="3" fill="${l}"/><path d="M80 58 q15 -12 30 0 v6 h-30Z" fill="#f3cc58"/><path d="M58 134 V82 H132 V134Z" fill="${l}"/><path d="M58 134 V82 H95 V134Z M95 82 H132 V134 H95" fill="none" stroke="#fffaf0" stroke-width="5"/><path d="M58 82 L95 134 M95 82 L58 134" stroke="#fffaf0" stroke-width="5"/><rect x="142" y="112" width="40" height="22" rx="8" fill="#f3cc58"/><path d="M152 112 v22 M170 112 v22" stroke="#b8963a"/>`,
  sheep: l => `<path d="M30 112 V68 H122 V112Z" fill="#f3e3c4"/><path d="M12 76 Q24 40 76 32 Q128 40 140 76 Q122 66 108 76 Q92 64 76 76 Q60 64 44 76 Q28 66 12 76Z" fill="#e0b85c"/><path d="M40 52 l-4 10 M62 44 l-2 12 M90 44 l2 12 M112 52 l4 10" stroke="#b8903a" stroke-width="3"/><path d="M56 112 V88 Q76 72 96 88 V112Z" fill="${l}"/><path d="M8 134 V104 M52 134 V108 M100 134 V108 M144 134 V104 M184 134 V104 M2 112 H188 M2 124 H188" stroke-width="6"/><path d="${paFluff(158, 92, 17, 13, 8)}" fill="#fffaf0"/>`
};
const paBarn = (p, ph) => `<svg viewBox="0 0 190 146" width="190" height="146"><ellipse cx="95" cy="135" rx="90" ry="9" fill="#33401a" opacity=".16"/><g fill="none" ${paO(3)}>${PA_BARN[p](ph === 'night' || ph === 'dusk' ? '#ffd76a' : '#7a5236')}</g></svg>`;
const PA_PAIL = `<svg viewBox="0 0 40 40" width="34" height="34"><g fill="none" ${paO(2.5)}><path d="M9 16 Q20 -6 31 16"/><path d="M8 16 H32 L28 35 H12Z" fill="#8fc0da"/><path d="M9 16 Q12 6 18 12 Q22 4 25 12 Q31 8 31 16Z" fill="#8cc864"/></g></svg>`;
const PA_BASKET = `<svg viewBox="0 0 44 40" width="38" height="34"><g fill="none" ${paO(2.5)}><path d="M8 20 Q22 -10 36 20"/><ellipse cx="16" cy="18" rx="6" ry="7.5" fill="#fff6e4"/><ellipse cx="27" cy="18" rx="6" ry="7.5" fill="#f0c9a0"/><path d="M5 20 H39 L34 36 H10Z" fill="#d6a05c"/><path d="M8 27 H36 M16 20 l2 16 M28 20 l-2 16" stroke-width="2"/></g></svg>`;

/* ---------- 牧場總覽 ---------- */
const PA_HELP = '動物們在草地上散步,點牠就能摸摸牠。點欄舍可以進去照顧動物;掛著小水桶,就是今天還沒餵飽或還沒打掃。看到籃子,就是有東西可以收成。每天還可以帶大家到山坡上吃草!';
const PA_BOX = [80, 944, 462, 640];      // 動物走動的範圍(腳的位置)
function paRanch() {
  const msgs = (R2(), ranchTick()), r = R2(), ph = todPhase(), N = ph === 'night', key = paKey();
  const sc = screen('pa-ranch', `<div class="pa-bg">${paField(ph)}</div><div class="say">${zh(PA_HELP)}</div><div id="fneed"></div><div id="pa-pens"></div><div id="pa-hit"></div><div id="pa-field"></div><div class="pa-bar"></div>`, 'backgrounds/home_day.jpg');
  saWatch(sc, 'ranch');
  const old = sc.querySelector('.bgimg'); if (old) old.remove();
  const pens = sc.querySelector('#pa-pens'), field = sc.querySelector('#pa-field'), need = sc.querySelector('#fneed'), bar = sc.querySelector('.pa-bar'), msg = t => say(t, key);
  const paint = (el, h) => { if (el._h !== h) { el._h = h; el.innerHTML = h; } };
  let H = [];
  function herd() {      // 有買賣、長大才重新放一次;還在的動物留在原地
    const pos = {}; H.forEach(o => pos[o.a.id] = o);
    if (N) {      // 晚上:睡在自己欄舍門口的稻草上
      H = Object.keys(PENS).flatMap((p, i) => paHerd(r.animals.filter(a => penOf(a) === p).slice(0, 3)).map((o, j) => Object.assign(o, { x: 107 + 202 * i + (j % 2 ? 22 : -14), y: 448 + j * 92, pose: 'sleep', left: j % 2 })));
      paSpawn(field, H); field.insertAdjacentHTML('afterbegin', `<svg class="pa-bed" viewBox="0 0 1024 768" width="1024" height="768">${H.map(o => `<ellipse cx="${o.x}" cy="${o.y - 3}" rx="${o.w * .56}" ry="15" fill="#e8c874" stroke="#b8903a" stroke-width="3"/>`).join('')}</svg>`);
    } else {
      H = paHerd(paPick(r.animals, PA_MAX)); H.forEach((o, i) => { const q = pos[o.a.id]; if (q) { o.x = q.x; o.y = q.y; } else { o.x = 110 + i % 6 * 160 + Math.random() * 40; o.y = 480 + (i / 6 | 0) * 130 + Math.random() * 20; } o.pose = Math.random() < .6 ? 'eat' : ''; o.left = Math.random() < .5; });
      paApart(H, PA_BOX); paSpawn(field, H);
    }
    paShow(H, 0);
  }
  function render() {
    const d = gd(), left = r.animals.filter(a => a.gz !== d).length;
    paint(pens, Object.keys(PENS).map((p, i) => {
      const n = r.animals.filter(a => penOf(a) === p).length, q = r.pd[p] || {}, c = paCount(p);
      return `<div class="pa-pen" data-p="${p}" role="button" tabindex="0" style="left:${12 + 202 * i}px">${paBarn(p, ph)}${n && (q.fed !== d || q.clean !== d) ? `<span class="pa-care">${PA_PAIL}</span>` : ''}${c ? `<span class="pa-got" data-h="${p}" role="button" tabindex="0" aria-label="收成">${PA_BASKET}<b>${c}</b></span>` : ''}<span class="pa-nm">${zh(PENS[p].n)} ${n}/${capOf(p)}</span></div>`;
    }).join(''));
    paint(need, needBar(farmNeeds(k => PA_PROD[k]), '小鎮現在不缺蛋和奶,去陪動物玩吧!'));
    go.innerHTML = '🌿 ' + zh(left || !r.animals.length ? '帶去吃草' : '去山坡散步');
  }
  const redraw = () => { if (sc.isConnected) { herd(); render(); } };
  [['🛒 小動物攤', () => animalStall(null, redraw)], ['🥚 孵蛋器', () => incubator()], ['📖 牧場動物', () => ranchBook()]].forEach(([l, f]) => bar.appendChild(btn(l, 0, 0, f)));
  const go = bar.appendChild(btn('🌿 帶去吃草', 0, 0, () => paWalk(), 'go'));
  pens.onclick = ev => {
    const el = ev.target.closest('.pa-pen'); if (!el) return; SND.pop(); const p = el.dataset.p;
    if (ev.target.closest('.pa-got')) paReap(p, () => harvest(p, redraw, msg)); else penScene(p);
  };
  // 動物會互相走近,所以由整片草地接手指,挑最近的一隻
  sc.querySelector('#pa-hit').onclick = ev => {
    const [x, y] = paXY(ev), q = H.map(o => [Math.max(0, Math.abs(x - o.x) - o.w * .35) + Math.max(0, Math.abs(y - (o.sy - o.h * .45)) - o.h * .35), o]).sort((a, b) => a[0] - b[0])[0];
    if (!q || q[0] > 26) return; const a = q[1].a; tone(500 + a.id % 5 * 60, .12, 'triangle', .1); toast(SPS[a.sp].cry); animalCard(a, redraw, msg);
  };
  need.onclick = ev => {
    if (ev.target.closest('[data-bd]')) { SND.pop(); farmToBoard(); return; }
    const c = ev.target.closest('[data-n]'); if (!c) return; SND.pop(); const k = c.dataset.n, p = SPS[PA_PROD[k]].pen, [w, t] = paWay(k);
    if (w === 'reap') paReap(p, () => harvest(p, redraw, msg)); else if (w === 'pen') penScene(p); else animalStall(p, redraw);
    toast(t, 3200); say(t, key);
  };
  backBtn(sc, () => town());
  herd(); render();
  const stop = N || paCalm() ? () => { } : paLoop(dt => { if (!stage.querySelector('.overlay')) { paRoam(H, PA_BOX, dt); paShow(H, dt); } });
  cleanup = stop;
  say(msgs.length ? msgs.join(' ') : r.fresh ? '歡迎來到快樂牧場!送你兩隻母雞和一些小米,每天餵牠們吃東西吧' : '歡迎來到快樂牧場!', key);
  if (msgs.length) toast(msgs[0], 3000);
  if (r.fresh) { delete r.fresh; save(); }
}
ranch2 = function () { paRanch(); };      // ranch()、TOWN_FN.ranch 都會叫到這裡

/* ---------- 帶去吃草:按住草地拿出一把青草,動物跟著走上山坡 ---------- */
const PA_WW = 2400, PA_GOAL = 1880, PA_ZONE = [60, 2350, 440, 690];
const paLift = x => 84 * paSm((x - 1450) / 500);      // 越往右邊,山坡越高
const PA_PUD = [[640, 520, 78, 22], [1010, 640, 92, 24], [1380, 505, 70, 20]];
// 走到以後說一句;前四句新寫的(來源見回報),其他沿用圖鑑
const PA_KNOW = {
  sheep: '綿羊喜歡成群行動。一隻綿羊往前走,其他的常常也會跟上去。',
  duck: '小鴨跟在媽媽後面排成一列游泳,媽媽划出的水波會推著牠們前進,游起來比較省力。',
  dairy: '牛的上排前面沒有門牙。牠會用長長的舌頭把草捲起來,再扯斷吃下去。',
  goat: '山羊不只吃草,也很愛吃灌木的樹葉和嫩枝。',
  pig: SPS.pig.know[2], chicken: SPS.chicken.know[2], turkey: SPS.turkey.know[1]
};
PA_KNOW.beef = PA_KNOW.dairy;
const PA_GRASS = `<svg viewBox="0 0 90 100" width="90" height="100"><g fill="none" ${paO(3)}><path d="M40 92 Q30 50 8 28 Q36 38 44 66 Q34 28 26 6 Q48 26 50 62 Q52 24 66 4 Q66 32 58 66 Q66 40 86 28 Q72 50 56 92Z" fill="#7cc653"/><path d="M36 74 H60 V84 H36Z" fill="#e5735c"/></g></svg>`;
const PA_FLY = `<svg viewBox="0 0 44 36" width="44" height="36"><g ${paO(2)}><path d="M22 18 Q6 -4 3 12 Q2 22 22 20 Q8 24 10 32 Q18 36 22 22 Q26 36 34 32 Q36 24 22 20 Q42 22 41 12 Q38 -4 22 18Z" fill="#ffd36a"/><path d="M22 12 V28" stroke-width="4"/></g></svg>`;
function paWorld(ph) {
  const C = paPal(ph), t = ph === 'night' ? '#3a6644' : '#5fa043', at = (x, y) => y - paLift(x), tree = (x, s) => `<g transform="translate(${x} ${at(x, 392)}) scale(${s})" ${paO(3)}><path d="M-9 0 L-6 -44 H6 L9 0Z" fill="#a8743c"/><path d="M-44 -46 q-14 -24 10 -34 q6 -28 36 -22 q30 -6 34 22 q22 12 6 34 q-20 18 -42 6 q-26 12 -44 -6Z" fill="${ph === 'night' ? '#3f6b4c' : '#7cbf5a'}"/></g>`;
  const top = y => `M0 ${y} H1450 C1650 ${y} 1750 ${y - 84} 1950 ${y - 84} H${PA_WW}`;
  return `<svg viewBox="0 0 ${PA_WW} 768" width="${PA_WW}" height="768"><path d="${top(376)} V768 H0Z" fill="${C.g[0]}"/><path d="${top(620)} V768 H0Z" fill="${C.g[1]}"/><path d="M0 566 H1450 C1650 566 1700 500 1820 486" fill="none" stroke="${C.dirt}" stroke-width="74" stroke-linecap="round"/>
    ${[[420, .9], [900, 1.1], [1260, .8], [1700, 1], [2280, 1.2]].map(([x, s]) => tree(x, s)).join('')}<g ${paO(2.5)}>${[0, 60, 120, 180].map(x => `<path d="M${x} 412 V372 L${x + 7} 365 L${x + 14} 372 V412Z" fill="#c08a50"/>`).join('')}<path d="M0 384 H196 M0 398 H196" stroke-width="7"/></g>
    ${PA_PUD.map(([x, y, a, b]) => `<ellipse cx="${x}" cy="${at(x, y)}" rx="${a}" ry="${b}" fill="${ph === 'night' ? '#4a6f96' : '#9fd8ea'}" stroke="#b8935c" stroke-width="5"/><path d="M${x - a * .5} ${at(x, y) - 3} h${a * .4} M${x} ${at(x, y) + 7} h${a * .45}" stroke="#e8f8fc" stroke-width="4" stroke-linecap="round"/>`).join('')}
    ${Array.from({ length: 26 }, (_, i) => { const x = 60 + i * 72, y = 410 + (i * 97) % 300; return paTuft(x, at(x, y), 1, t); }).join('')}${Array.from({ length: 44 }, (_, i) => { const x = 1850 + (i * 131) % 530, y = 420 + (i * 59) % 300; return paTuft(x, at(x, y), 1.5, t); }).join('')}${Array.from({ length: 14 }, (_, i) => { const x = 1860 + (i * 173) % 510, y = 440 + (i * 83) % 250; return paDaisy(x, at(x, y), ['#fff', '#ff9db8', '#ffe27a'][i % 3], .9); }).join('')}</svg>`;
}
function paWalk() {
  const r = R2(), all = r.animals, d = gd(), key = paKey(), ph = todPhase();
  if (!all.length) { toast('牧場裡還沒有動物,先到小動物攤看看吧!', 2600); say('牧場裡還沒有動物,先到小動物攤看看吧', key); return; }
  const left = all.filter(a => a.gz !== d), H = paHerd(paPick(left.length ? left : all, PA_MAX)); let st = 'go';
  const sc = screen('pa-walk', `<div class="pa-bg"><svg viewBox="0 0 1024 768" width="1024" height="768">${paSky(ph)}</svg></div><div class="pa-world">${paWorld(ph)}<div id="pa-herd"></div></div><div id="pa-lead">${PA_GRASS}</div>
    <div class="pa-way"><i></i></div><div class="say pa-tip">${zh('按住草地,拿出一把青草。慢慢往右邊走,動物就會跟著你上山坡!')}</div><div class="pa-end"></div>`, 'backgrounds/home_day.jpg');
  saWatch(sc, 'ranch');
  const old = sc.querySelector('.bgimg'); if (old) old.remove();
  const W = sc.querySelector('.pa-world'), box = sc.querySelector('#pa-herd'), G = sc.querySelector('#pa-lead'), dot = sc.querySelector('.pa-way i'), end = sc.querySelector('.pa-end'), tip = sc.querySelector('.pa-tip');
  H.sort((a, b) => PA_GAIT[b.sp].v - PA_GAIT[a.sp].v || (a.sp < b.sp ? -1 : 1));      // 走得快的在前面,同一種的走在一起
  H.forEach((o, i) => { o.x = 370 - 92 * (i / 3 | 0) + Math.random() * 12; o.y = 560 + [0, -72, 72][i % 3]; }); paApart(H, PA_ZONE); paSpawn(box, H);
  // 路邊的花苞,走近就開;蝴蝶碰到就跟著一起飛
  const put2 = (cls, h, x, y) => { const e = document.createElement('div'); e.className = cls; e.innerHTML = h; e.style.transform = `translate3d(${x}px,${y - paLift(x)}px,0)`; e.style.zIndex = Math.round(y); box.appendChild(e); return e; };
  const buds = [[520, 470], [760, 620], [880, 480], [1160, 560], [1260, 670], [1500, 610], [1620, 500], [1760, 640]].map(([x, y], i) => ({ x, y, e: put2('pa-bud', `<svg viewBox="-20 -20 40 44" width="48" height="53">${paDaisy(0, 0, ['#ff9db8', '#fff', '#ffe27a', '#c9a0f0'][i % 4], 1.3)}</svg>`, x - 24, y - 44) }));
  const fly = [[700, 440], [1120, 470], [1560, 440]].map(([x, y], i) => ({ x, y, i, t: i * 2, e: put2('pa-fly', `<div>${PA_FLY}</div>`, x, y) }));
  let lead = null, hold = null, fx = 0, fy = 0, cam = 0, bell = 0, chew = 0;
  const mid = () => H.reduce((s, o) => s + o.x, 0) / H.length;
  const aim = (x, y) => { x = Math.max(PA_ZONE[0], Math.min(2300, x)); lead = lead || { dir: 1 }; lead.x = x; lead.y = Math.max(470, Math.min(660, y + paLift(x))); };
  W.onpointerdown = ev => { if (st === 'eat' || hold != null) return; hold = ev.pointerId; bell = 0; [fx, fy] = paXY(ev); aim(fx + cam, fy); try { W.setPointerCapture(ev.pointerId); } catch (e) { } tip.style.opacity = 0; tone(620, .08, 'sine', 0, .08); };
  W.onpointermove = ev => { if (ev.pointerId === hold) [fx, fy] = paXY(ev); };
  W.onpointerup = W.onpointercancel = ev => { if (ev.pointerId === hold) hold = null; };      // 放開手指,青草留在原地,動物還是會走過來
  put(sc, btn('🔔 搖牧羊鈴', 12, 14, () => { if (st === 'eat') return; bell = 1; tip.style.opacity = 0; [0, .16, .32].forEach(t => tone(1320, .14, 'triangle', t, .1)); }, 'pa-bell'));
  backBtn(sc, () => town('ranch'));
  function arrive() {
    st = 'eat'; hold = null; lead = null; G.style.opacity = 0; const L = H.map(o => o.a), n = paGrazed(L), sps = [...new Set(L.map(a => a.sp))], know = PA_KNOW[sps[d % sps.length]], t = n ? '大家吃得好開心,和[ㄏㄢˋ]你更要好了!' : '大家又來山坡上散步了!';
    H.forEach(o => { o.tx = null; o.wait = 2 + Math.random() * 5; o.pose = 'eat'; if (o.y > 600 || o.x < 1850) { o.wait = 0; o.lim = 9; o.tx = Math.max(1870, Math.min(2290, o.x)); o.ty = Math.min(595, o.y); } });      // 站在說明框下面的先往上走幾步 SND.ok(); [1950, 2080, 2210].forEach((x, i) => setTimeout(() => { if (sc.isConnected) burst(x - cam, 430 + i * 20, ['💗', '💖', '✨']); }, i * 260));
    end.innerHTML = `<div class="pa-kn"><b>${zh(t)}</b> ${zh(know)}</div><div class="pa-eb"></div>`; const eb = end.lastChild; say(t + know, key);
    eb.appendChild(btn('一起走回家', 0, 0, () => { st = 'back'; end.classList.remove('on'); say('慢慢往左邊走,帶大家回家吧', key); }));
    eb.appendChild(btn('在這裡多玩一[ㄧˋ]會[ㄏㄨㄟˇ]兒', 0, 0, () => { town('ranch'); const m = '動物們玩夠了,傍晚會自己走回家'; toast(m, 2600); say(m, key); }, 'go'));
    setTimeout(() => { if (st === 'eat') end.classList.add('on'); }, paCalm() ? 0 : 1300);
  }
  function tick(dt) {
    const cx = mid();
    if (hold != null) aim(fx + cam, fy);
    else if (bell) { const go = st === 'back' ? -1 : 1; aim(Math.min(cx + 330, Math.max(cx - 330, (lead ? lead.x : cx) + go * 150 * dt)), 560 - paLift(lead ? lead.x : cx)); }
    if (st === 'eat') { paRoam(H, [1850, 2310, 470, 600], dt, PA_ZONE); if ((chew -= dt) < 0) { chew = .5; tone(180 + Math.random() * 60, .05, 'triangle', 0, .04); } } else paStep(H, lead, dt, PA_PUD, PA_ZONE);
    const want = Math.max(0, Math.min(PA_WW - 1024, st === 'eat' ? PA_WW : cx - 420)); cam += (want - cam) * (1 - Math.exp(-2.2 * dt));
    W.style.transform = `translate3d(${-cam.toFixed(1)}px,0,0)`; paShow(H, dt, paLift);
    if (lead) { G.style.opacity = 1; G.style.transform = `translate3d(${(lead.x - cam - 45).toFixed(1)}px,${(lead.y - paLift(lead.x) - 96).toFixed(1)}px,0)`; }
    dot.style.transform = `translateX(${(Math.max(0, Math.min(1, (cx - 300) / (PA_GOAL - 300))) * 300).toFixed(1)}px)`;
    if (lead) buds.forEach((b, i) => { if (!b.on && Math.hypot(lead.x - b.x, lead.y - b.y) < 100) { b.on = 1; b.e.classList.add('on'); tone(660 + i * 70, .12, 'sine', 0, .08); } });
    fly.forEach(f => { f.t += dt; if (lead && Math.hypot(lead.x - f.x, lead.y - 40 - f.y) < 110) f.on = 1; if (f.on && lead) { f.x += (lead.x - 60 + f.i * 50 - f.x) * dt * 1.6; f.y += (lead.y - 70 - f.y) * dt * 1.6; } f.e.style.transform = `translate3d(${(f.x + Math.sin(f.t * 1.7) * 26).toFixed(1)}px,${(f.y - paLift(f.x) + Math.sin(f.t * 2.9) * 14).toFixed(1)}px,0)`; });
    H.forEach(o => { if (o.sp !== 'duck' || !o.mv || (o.sp2 = (o.sp2 || 0) - dt) > 0) return; if (PA_PUD.some(p => ((o.x - p[0]) / p[2]) ** 2 + ((o.y - p[1]) / p[3]) ** 2 < 1)) { o.sp2 = .9; burst(o.x - cam, o.sy, ['💧']); tone(900, .05, 'sine', 0, .06); } });
    if (st === 'go' && cx > PA_GOAL && H.every(o => o.x > PA_GOAL - 330)) arrive();
    else if (st === 'back' && cx < 420) { st = 'home'; SND.ok(); town('ranch'); const m = '大家都回到家了!謝謝你帶路'; toast(m, 2400); say(m, key); }
  }
  paWalk.tick = tick;      // 測試用:直接推進時間,不用真的等
  cleanup = paLoop(tick); tick(0);
  say(ph === 'night' ? '月亮好亮,大家醒來陪你散步。按住草地,拿出一把青草,帶牠們上山坡吧' : '按住草地,拿出一把青草。慢慢往右邊走,動物就會跟著你上山坡', key);
}

/* ---------- 收成的手勢:撥稻草找蛋、擠奶、剪羊毛 ---------- */
// 手勢做完才真的收:開原本的 harvest 視窗、按裡面的按鈕,產量和存檔都由它處理。能孵的蛋留在視窗裡讓孩子自己選
function paCollect(open) {
  const was = farmReady(), a0 = { ...S.inv }, w0 = S.wool || 0, ok = SND.ok; SND.ok = () => { };      // 一次收很多份,音效只在最後響一次
  let o; try {
    open(); o = [...stage.querySelectorAll('.overlay')].pop();
    for (let n = 0; n < 60; n++) { const b = o.querySelector('[data-t]') || [...o.querySelectorAll('[data-m="food"]')].find(x => !x.parentNode.querySelector('[data-m="hatch"]')); if (!b) break; b.click(); }
  } finally { SND.ok = ok; }
  stage.querySelectorAll('.toast').forEach(t => t.remove());
  const g = Object.keys(PA_PROD).map(k => [k, (S.inv[k] || 0) - (a0[k] || 0)]).filter(x => x[1] > 0).map(([k, n]) => n + (/蛋/.test(k) ? ' 顆' : ' 瓶') + k); if ((S.wool || 0) > w0) g.push((S.wool - w0) + ' 團羊毛');
  if (!o.querySelector('[data-m]')) o.remove();
  SND.ok(); if (!g.length) return; const m = '收成了 ' + g.join('、') + orderMsg(was); toast(m, 2800); say(m, paKey());
}
const PA_STRAW = [0, 1].map(k => `<svg viewBox="0 0 190 130" width="190" height="130"><g fill="none" stroke-linecap="round">${Array.from({ length: 17 }, (_, i) => { const x = 28 + (i * 47 + k * 31) % 104, y = 30 + (i * 29 + k * 13) % 74, a = ((i * 53 + k * 40) % 120 - 60) * Math.PI / 180, dx = Math.cos(a) * 46, dy = Math.sin(a) * 34; return `<path d="M${x - dx / 3} ${y - dy / 3} Q${x + dx / 2} ${y - 8} ${x + dx} ${y + dy}" stroke="#a87c2e" stroke-width="12"/><path d="M${x - dx / 3} ${y - dy / 3} Q${x + dx / 2} ${y - 8} ${x + dx} ${y + dy}" stroke="${['#f3cf6a', '#e8bd52', '#fadf92'][i % 3]}" stroke-width="7.5"/>`; }).join('')}</g></svg>`);
const paEgg = sp => `<svg viewBox="0 0 64 78" width="64" height="78"><path d="M32 4 C48 4 59 30 58 48 Q56 74 32 74 Q8 74 6 48 C5 30 16 4 32 4Z" fill="${{ chicken: '#f0c9a0', duck: '#d8ebe0', turkey: '#f6ead2' }[sp]}" ${paO(3)}/><path d="M22 24 Q15 34 16 44" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>${sp === 'turkey' ? '<path d="M38 22 h1 M46 40 h1 M34 48 h1 M44 60 h1 M24 60 h1 M30 34 h1" stroke="#b98a5a" stroke-width="5" stroke-linecap="round"/>' : ''}</svg>`;
const paInside = (wall, floor) => `<svg viewBox="0 0 1024 768" width="1024" height="768"><rect width="1024" height="768" fill="${wall[0]}"/><path d="${Array.from({ length: 12 }, (_, i) => `M${i * 92} 0 V560`).join(' ')}" stroke="${wall[1]}" stroke-width="5"/><path d="M0 74 H1024" stroke="${wall[1]}" stroke-width="16"/><path d="M0 ${floor[2]} Q300 ${floor[2] - 14} 600 ${floor[2]} T1024 ${floor[2] - 4} V768 H0Z" fill="${floor[0]}"/><path d="${Array.from({ length: 34 }, (_, i) => `M${(i * 173) % 1010} ${floor[2] + 24 + (i * 67) % (740 - floor[2])} l${24 + i % 3 * 8} ${i % 2 ? 8 : -8}`).join(' ')}" stroke="${floor[1]}" stroke-width="5" stroke-linecap="round"/></svg>`;
const PA_JOB = {
  egg: { t: n => `把稻草撥開,找出 ${n} 顆蛋`, say: '用手指把稻草撥開,找找看蛋在哪裡' },
  milk: { t: () => '左邊、右邊,輪流往下拉', say: '輕輕往下拉,左邊一下,右邊一下,輪流擠奶' },
  wool: { t: () => '手指沿著羊的身體滑過去', say: '手指沿著羊的身體滑過去,把羊毛剪下來' }
};
function paReap(p, open) {
  const R = paReady(p), jobs = ['egg', 'milk', 'wool'].filter(k => R[k].length); if (!jobs.length) { open(); return; }
  const o = document.createElement('div'); o.className = 'overlay pa-hv'; o.innerHTML = `<div class="pa-bg">${paInside(['#e8c79a', '#d6ad78'], ['#ecd08a', '#c9a24e', 400])}</div><div class="pa-hs"></div><div class="pa-ht"></div>`; stage.appendChild(o);
  const hs = o.querySelector('.pa-hs'), ht = o.querySelector('.pa-ht');
  const done = () => { o.remove(); paCollect(open); }, next = () => { if (!o.isConnected) return; const k = jobs.shift(); if (!k) return done(); hs.innerHTML = ''; hs.onpointerdown = hs.onpointermove = hs.onpointerup = hs.onpointercancel = null; ht.innerHTML = zh(PA_JOB[k].t(R[k].length)); say(PA_JOB[k].say, paKey()); JOB[k](R[k], hs, () => setTimeout(next, paCalm() ? 50 : 800)); };
  const JOB = { egg: paEggs, milk: paMilk, wool: paShear };
  const b = put(o, btn('一次收完', 0, 690, done, 'go')); b.style.left = 'auto'; b.style.right = '14px';      // 不想玩手勢、或動物很多時,按一下就好
  backBtn(o, () => o.remove());      // 還沒收的都還在
  next();
}
// 手指滑過去;fn(x, y, 移動了多少),點一下時 far = Infinity
function paRub(hs, fn) {
  let id = null, x0, y0, on;
  hs.onpointerdown = ev => { if (id != null) return; id = ev.pointerId; [x0, y0] = paXY(ev); on = 0; try { hs.setPointerCapture(id); } catch (e) { } };
  hs.onpointermove = ev => { if (ev.pointerId !== id) return; const [x, y] = paXY(ev), d = Math.hypot(x - x0, y - y0); if (!on && d < 12) return; on = 1; for (let i = 1, n = Math.ceil(d / 24); i <= n; i++) fn(x0 + (x - x0) * i / n, y0 + (y - y0) * i / n, d / n); x0 = x; y0 = y; };      // 滑很快時中間也要算到
  hs.onpointerup = ev => { if (ev.pointerId !== id) return; id = null; if (!on) fn(x0, y0, Infinity); };
  hs.onpointercancel = ev => { if (ev.pointerId === id) id = null; };
}
const paFall = (e, dx, dy, rot, ms) => { const a = e.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) rotate(${rot}deg)`, opacity: 0 }], { duration: paCalm() ? 1 : ms, easing: 'ease-in', fill: 'forwards' }); a.onfinish = () => e.remove(); };
function paEggs(L, hs, done) {
  const eggs = shuffle(L).slice(0, 10), at = shuffle(Array.from({ length: 10 }, (_, i) => i)), B = at.map((q, i) => ({ x: 142 + q % 5 * 185, y: 330 + (q / 5 | 0) * 190, egg: eggs[i], hp: 2, d: 0 })); let found = 0, full = 0;
  B.forEach(s => {
    if (s.egg) { s.e = hs.appendChild(Object.assign(document.createElement('div'), { className: 'pa-egg', innerHTML: paEgg(s.egg.sp) })); s.e.style.left = s.x - 32 + 'px'; s.e.style.top = s.y - 40 + 'px'; }
    s.t = [0, 1].map(k => { const t = hs.appendChild(Object.assign(document.createElement('div'), { className: 'pa-st', innerHTML: PA_STRAW[k] })); t.style.left = s.x - 95 + 'px'; t.style.top = s.y - 65 + 'px'; return t; });
  });
  paRub(hs, (x, y, d) => {
    if (full) return; const s = B.find(q => q.hp && Math.abs(x - q.x) < 88 && Math.abs(y - q.y) < 62); if (!s || (s.d += d) < 60) return; s.d = 0;
    for (let n = d === Infinity ? s.hp : 1; n--;) { s.hp--; paFall(s.t[s.hp], (x < s.x ? 1 : -1) * (90 + Math.random() * 60), 40, x < s.x ? 50 : -50, 420); } tone(240 + Math.random() * 120, .06, 'triangle', 0, .05);
    if (s.hp || !s.egg) return; found++; s.e.classList.add('on'); tone(700 + found * 60, .12, 'sine', 0, .1); burst(s.x, s.y - 30, ['✨', '⭐']); if (found === eggs.length) { full = 1; done(); }
  });
}
function paMilk(L, hs, done) {
  const cow = L[0].sp === 'dairy', PULL = 10; let n = 0, last = -1; const act = {}, skin = cow ? '#fffaf0' : '#f3e6cf';
  hs.innerHTML = `<svg class="pa-cow" viewBox="0 0 1024 768" width="1024" height="768"><g ${paO(5)}><path d="M196 300 L190 648 H250 L280 300Z M790 290 L800 648 H860 L880 280Z" fill="${cow ? skin : '#a87a50'}"/><path d="M190 620 H250 V650 H190Z M800 620 H860 V650 H800Z" fill="#4a3a30"/><path d="M60 90 Q80 60 200 66 H840 Q960 66 966 200 Q966 320 860 350 Q520 400 180 350 Q50 320 60 90Z" fill="${skin}"/></g>${cow ? '<path d="M180 78 Q340 70 330 160 Q290 240 200 210 Q130 150 180 78Z M560 200 Q700 160 760 250 Q740 340 620 340 Q530 290 560 200Z M860 90 Q950 100 952 190 Q900 220 860 180Z" fill="#4e4540"/>' : '<path d="M150 72 H860 Q800 112 500 112 Q220 112 150 72Z" fill="#a87a50"/>'}<path d="M330 352 Q330 470 430 486 Q510 500 590 486 Q690 470 690 352 Q510 396 330 352Z" fill="#f7b8b0" ${paO(5)}/></svg>
    <div class="pa-teat" data-i="0" role="button" aria-label="左邊" style="left:360px"><svg viewBox="0 0 100 130" width="100" height="130"><path d="M18 0 Q24 60 32 96 Q50 116 68 96 Q76 60 82 0Z" fill="#f29a94" ${paO(5)}/></svg></div><div class="pa-teat" data-i="1" role="button" aria-label="右邊" style="left:560px"><svg viewBox="0 0 100 130" width="100" height="130"><path d="M18 0 Q24 60 32 96 Q50 116 68 96 Q76 60 82 0Z" fill="#f29a94" ${paO(5)}/></svg></div><i class="pa-jet" style="left:406px"></i><i class="pa-jet" style="left:606px"></i>
    <svg class="pa-can" viewBox="0 0 360 130" width="360" height="130"><defs><clipPath id="pa-cc"><path d="M14 10 H346 L316 122 H44Z"/></clipPath></defs><path d="M14 10 H346 L316 122 H44Z" fill="#c9d4dc"/><g clip-path="url(#pa-cc)"><rect class="pa-lv" y="122" width="360" height="130" fill="#fffdf6"/></g><path d="M14 10 H346 L316 122 H44Z" fill="none" ${paO(5)}/></svg>`;
  const T = [...hs.querySelectorAll('.pa-teat')], J = [...hs.querySelectorAll('.pa-jet')], lv = hs.querySelector('.pa-lv'), hint = i => T.forEach((t, j) => t.classList.toggle('on', i === j)); hint(0);
  function pull(i) {      // 輪流拉擠得多;一直拉同一邊也擠得出來,只是比較慢
    if (n >= PULL) return; n += i === last ? .5 : 1; last = i; tone(i ? 520 : 440, .1, 'triangle', 0, .08); tone(1500, .08, 'sine', .05, .03);
    J[i].animate([{ transform: 'scaleY(0)', opacity: 1 }, { transform: 'scaleY(1)', opacity: 1, offset: .5 }, { transform: 'scaleY(1)', opacity: 0 }], { duration: 320 }); lv.style.transform = `translateY(${-Math.min(1, n / PULL) * 92}px)`; hint(1 - i); if (n >= PULL) { hint(-1); burst(512, 560, ['✨', '⭐']); done(); }
  }
  // 兩隻手可以一起拉,所以每根手指分開記
  hs.onpointerdown = ev => { const t = ev.target.closest('.pa-teat'); if (!t) return; act[ev.pointerId] = { i: +t.dataset.i, y: paXY(ev)[1] }; try { hs.setPointerCapture(ev.pointerId); } catch (e) { } };
  hs.onpointermove = ev => { const a = act[ev.pointerId]; if (!a) return; const d = Math.max(0, Math.min(60, paXY(ev)[1] - a.y)); T[a.i].style.transform = `scaleY(${1 + d / 200})`; if (d >= 45 && !a.ok) { a.ok = 1; pull(a.i); } };
  hs.onpointerup = ev => { const a = act[ev.pointerId]; if (!a) return; delete act[ev.pointerId]; T[a.i].style.transform = ''; if (!a.ok) pull(a.i); };
  hs.onpointercancel = ev => { const a = act[ev.pointerId]; if (a) { delete act[ev.pointerId]; T[a.i].style.transform = ''; } };
}
function paShear(L, hs, done) {
  const m = L[0].sx === 'm' && L[0].rev ? 1 : 0, w = 640, k = w / 160, x0 = 190, y0 = 150, P = [];
  hs.innerHTML = `<div class="pa-ewe" style="left:${x0}px;top:${y0}px;width:${w}px">${paDraw('sheep', { m, f: 1 - m, shorn: 1 })}</div>`;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) { const x = 28 + c * 16 + r % 2 * 8, y = 42 + r * 12; if (((x - 68) / 48) ** 2 + ((y - 66) / 32) ** 2 < 1.05) P.push({ x: x0 + x * k, y: y0 + y * k }); }
  P.forEach((q, i) => { q.e = hs.appendChild(Object.assign(document.createElement('div'), { className: 'pa-wl', innerHTML: `<svg viewBox="0 0 110 100" width="110" height="100"><path d="${paFluff(55, 50, 38, 33, 7 + i % 2)}" fill="#fffaf0" ${paO(4)}/><path d="M38 46 q9 10 18 0 M56 60 q8 8 15 0" fill="none" stroke="#dccdb4" stroke-width="4" stroke-linecap="round"/></svg>` })); q.e.style.left = q.x - 55 + 'px'; q.e.style.top = q.y - 50 + 'px'; });
  let left = P.length, buzz = 0; const off = q => { q.off = 1; left--; paFall(q.e, (Math.random() - .5) * 120, 640 - q.y, (Math.random() - .5) * 160, 700); };
  paRub(hs, (x, y) => {
    if (!left) return; P.filter(q => !q.off && Math.hypot(q.x - x, q.y - y) < 50).forEach(off); if (++buzz % 3 === 0) tone(170, .04, 'sawtooth', 0, .025);
    if (left <= 2) { P.filter(q => !q.off).forEach(off); left = 0; tone(700, .15, 'sine', 0, .1); burst(500, 380, ['✨', '⭐']); done(); }      // 剩一兩片找不到也算剪完
  });
}

/* ---------- 欄舍裡面、動物卡:照原本的函式跑,只換圖;「收成」先玩手勢 ---------- */
const PA_ROOM = { coop: [['#f0d3a0', '#dcb67c'], ['#ecd08a', '#c9a24e', 236]], duck: [['#c9dfe6', '#a9c8d2'], ['#9ad4e6', '#e4f6fb', 236]], pig: [['#f0cdb4', '#dcb094'], ['#c89a6c', '#a8784c', 236]], barn: [['#e2a08c', '#cc8470'], ['#ecd08a', '#c9a24e', 236]], sheep: [['#efe3c8', '#d9c8a0'], ['#d9dc94', '#b5bc62', 236]] };
const paPenOld = penScene, paCardOld = animalCard;
penScene = function (p) {
  paPenOld(p); const sc = stage.firstChild, field = sc.querySelector('#field'), bg = sc.querySelector(':scope>div'); let skip = 0;
  sc.classList.add('pa-in'); bg.innerHTML = paInside(...PA_ROOM[p]);
  // 原本的 draw() 照 animals 的順序放元素,所以用順序對回是哪一隻
  const skin = () => { const as = R2().animals.filter(a => penOf(a) === p); [...field.children].forEach((el, i) => { const t = el.firstChild, a = as[i]; if (!a || !t || (t.nodeType !== 3 && t.className !== 'saic' && t.localName !== 'em-i')) return;      /* Emoji 可能已經被 sceneart.js 或 emoart.js 換成小圖 */ const f = document.createElement('div'); f.className = 'pa-ani pa-pin'; f.style.width = paSize(a) + 'px'; f.innerHTML = `<div class="pa-f">${paSVG(a)}</div>`; el.replaceChild(f, t); el._x = parseFloat(el.style.left); }); };
  const turn = () => [...field.children].forEach(el => { const x = parseFloat(el.style.left), f = el.firstChild; if (el._x != null && x !== el._x && f.classList) f.classList.toggle('pa-l', x < el._x); el._x = x; });      // 臉朝要走過去的方向
  skin(); new MutationObserver(() => { skin(); turn(); }).observe(field, { childList: true, subtree: true, attributeFilter: ['style'] });
  const hb = [...sc.querySelectorAll('.btn')].find(b => b.innerHTML === iconLabel('🧺 收成'));
  sc.addEventListener('click', ev => {
    if (skip || !(ev.target.closest('#nbtn') || (hb && hb.contains(ev.target)))) return; ev.stopPropagation(); SND.pop();
    paReap(p, () => { skip = 1; try { hb.click(); } finally { skip = 0; } });      // 再按一次原本的鈕,它才知道收完要重畫這間欄舍
  }, true);
};
animalCard = function (a, redraw, msg) {
  paCardOld(a, redraw, msg); const e = [...stage.querySelectorAll('.overlay')].pop().querySelector('.pb>div'); if (e) e.innerHTML = `<div style="width:${Math.min(190, paSize(a) * 1.5)}px;margin:0 auto">${paSVG(a)}</div>`;
};
