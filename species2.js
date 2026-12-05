'use strict';
/* ===== 第二批角色圖:貓、狗、蝴蝶的各種品種,和台灣特有種、各地的動植物 =====
   每種都先對照真實樣貌的特徵(毛色、斑紋、耳朵、嘴、尾巴),再畫成圓圓可愛的卡通風格。
   做法:幾個「樣板」(貓、狗、蝴蝶、四腳動物、鳥、魚、蛙、樹、花),只要換顏色和特徵就能畫出新角色。 */
const EYEC = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="none"/><circle cx="${x}" cy="${y}" r="${r * .5}" fill="#222" stroke="none"/><circle cx="${x + r * .3}" cy="${y - r * .3}" r="${r * .3}" fill="#fff" stroke="none"/>`;
const mir = s => s;   // 左右對稱的東西各寫一份,保持簡單
const dot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;
const oval = (x, y, rx, ry, rot = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ''}/>`;

/* ---------- 貓 ---------- */
// o: body 身體色, belly 肚子/口鼻/腳, ear 耳朵色, tail 尾巴色, eye 眼睛色, marks 臉上的線條(顏色 mc),
//    body2/head2 = 身體或頭上的色塊 [[名稱, 圖形, 顏色]], fold 折耳, fluffy 毛蓬蓬, big 大耳朵(無毛貓), flat 扁臉(波斯), points 重點色(暹邏、布偶)
const catArt = o => {
  const ear = o.ear || o.body, big = o.big, fold = o.fold;
  const lEar = fold ? '<path d="M56 62 Q50 40 78 44 Q82 58 72 68Z"/>' : big ? '<path d="M50 70 L36 14 L92 44Z"/>' : '<path d="M56 64 L52 22 L90 46Z"/>';
  const rEar = fold ? '<path d="M144 62 Q150 40 122 44 Q118 58 128 68Z"/>' : big ? '<path d="M150 70 L164 14 L108 44Z"/>' : '<path d="M144 64 L148 22 L110 46Z"/>';
  const regs = [
    ['尾巴', o.fluffy ? '<path d="M146 168 Q204 160 198 92 Q178 116 150 140Z"/>' : '<path d="M146 164 Q198 156 192 100 Q172 126 148 136Z"/>', o.tail || o.body],
    ['身體', '<ellipse cx="100" cy="148" rx="52" ry="40"/>', o.body],
    ...(o.body2 || []),
    ...(o.belly ? [['肚子', '<ellipse cx="100" cy="158" rx="30" ry="26"/>', o.belly]] : []),
    ['腳', '<ellipse cx="72" cy="186" rx="15" ry="9"/><ellipse cx="128" cy="186" rx="15" ry="9"/>', o.feet || o.belly || o.body],
    ['左耳', lEar, ear], ['右耳', rEar, ear],
    ...(o.fluffy ? [['毛領', '<path d="M42 104 Q56 138 100 142 Q144 138 158 104 Q130 124 100 124 Q70 124 42 104Z"/>', o.ruff || o.belly || o.body]] : []),
    ['頭', o.flat ? '<ellipse cx="100" cy="92" rx="52" ry="42"/>' : '<ellipse cx="100" cy="90" rx="48" ry="42"/>', o.head || o.body],
    ...(o.head2 || []),
    ['口鼻', o.flat ? '<ellipse cx="100" cy="106" rx="20" ry="13"/>' : '<ellipse cx="100" cy="106" rx="16" ry="11"/>', o.muzzle || o.belly || o.body]];
  const eyes = o.eye ? EYEC(78, 86, 7, o.eye) + EYEC(122, 86, 7, o.eye) : EYE(78, 86, 6) + EYE(122, 86, 6);
  const mk = o.mc || '#b86a22';
  return {
    regs,
    extra: eyes + (o.marks ? `<g stroke="${mk}">${o.marks}</g>` : '') + `<path d="M95 98 H105 L100 104Z" fill="${o.nose || '#ff9db1'}"/><path d="M100 104 Q94 112 88 108 M100 104 Q106 112 112 108"/>` +
      (o.wrinkle ? '<path d="M70 70 Q100 62 130 70 M64 82 Q100 72 136 82" stroke-width="2"/>' : '') +
      '<path d="M60 100 L36 94 M60 108 L36 112 M140 100 L164 94 M140 108 L164 112" stroke-width="2"/>'
  };
};

/* ---------- 狗 ---------- */
// o: body 身體, chest 胸口/肚子, ear 耳朵, muzzle 嘴巴, ears: floppy 垂耳 | prick 立耳 | round 圓小耳 | big 大立耳,
//    long 長身短腿(臘腸), flat 扁臉(鬥牛犬、巴哥), fluff 蓬蓬毛, spots 斑點, mask 臉上花紋 [[名,圖形,色]], tail 尾巴形狀 curl|down|fluff
const dogArt = o => {
  const e = o.ears || 'floppy', ear = o.ear || o.body;
  const ears = e === 'floppy' ? ['<ellipse cx="52" cy="86" rx="17" ry="32" transform="rotate(12 52 86)"/>', '<ellipse cx="148" cy="86" rx="17" ry="32" transform="rotate(-12 148 86)"/>']
    : e === 'prick' ? ['<path d="M58 62 L52 18 L90 46Z"/>', '<path d="M142 62 L148 18 L110 46Z"/>']
    : e === 'big' ? ['<path d="M52 70 L30 14 L92 44Z"/>', '<path d="M148 70 L170 14 L108 44Z"/>']
    : e === 'rose' ? ['<path d="M56 60 Q38 56 44 82 Q66 80 72 62Z"/>', '<path d="M144 60 Q162 56 156 82 Q134 80 128 62Z"/>']
    : ['<circle cx="60" cy="58" r="16"/>', '<circle cx="140" cy="58" r="16"/>'];
  const bodyP = o.long ? '<ellipse cx="96" cy="160" rx="78" ry="28"/>' : '<ellipse cx="100" cy="152" rx="50" ry="38"/>';
  const tail = o.tail === 'fluff' ? '<path d="M138 150 Q198 120 184 76 Q168 118 140 134Z"/>' : o.tail === 'down' ? '<path d="M150 170 Q192 184 190 160 Q176 172 150 160Z"/>' : '<path d="M146 164 Q190 158 180 118 Q168 146 146 150Z"/>';
  const regs = [
    ['尾巴', tail, o.tailc || o.body],
    ...(o.fluff ? [['蓬毛', '<circle cx="56" cy="130" r="26"/><circle cx="144" cy="130" r="26"/><circle cx="60" cy="166" r="22"/><circle cx="140" cy="166" r="22"/>', o.body]] : []),
    ['身體', bodyP, o.body],
    ...(o.body2 || []),
    ...(o.chest ? [['胸口', o.long ? '<ellipse cx="100" cy="166" rx="34" ry="18"/>' : '<ellipse cx="100" cy="160" rx="28" ry="26"/>', o.chest]] : []),
    ['腳', o.long ? '<ellipse cx="46" cy="192" rx="14" ry="8"/><ellipse cx="146" cy="192" rx="14" ry="8"/>' : '<ellipse cx="72" cy="186" rx="15" ry="9"/><ellipse cx="128" cy="186" rx="15" ry="9"/>', o.feet || o.chest || o.body],
    ['左耳', ears[0], ear], ['右耳', ears[1], ear],
    ...(o.fluff ? [['頭毛', '<circle cx="62" cy="72" r="26"/><circle cx="138" cy="72" r="26"/><circle cx="100" cy="48" r="26"/>', o.body]] : []),
    ['頭', '<circle cx="100" cy="90" r="44"/>', o.head || o.body],
    ...(o.mask || []),
    ['嘴巴', o.flat ? '<ellipse cx="100" cy="108" rx="22" ry="14"/>' : '<ellipse cx="100" cy="108" rx="24" ry="17"/>', o.muzzle || o.chest || o.body],
    ['鼻子', o.flat ? '<ellipse cx="100" cy="99" rx="9" ry="6"/>' : '<ellipse cx="100" cy="99" rx="8" ry="6"/>', '#2a2a2a']];
  const spots = o.spots ? `<g fill="#2b2b2b" stroke="none">${o.spots}</g>` : '';
  return {
    regs,
    extra: spots + (o.eyeW ? EYEC(80, 84, 7, '#ffffff') + EYEC(120, 84, 7, '#ffffff') : EYE(80, 84, 5.5) + EYE(120, 84, 5.5)) + '<path d="M100 105 V110 M90 114 Q100 124 110 114"/><path d="M96 118 Q100 130 104 118Z" fill="#ff8aa0"/>' + (o.wrinkle ? '<path d="M78 66 Q100 58 122 66 M84 74 Q100 68 116 74" stroke-width="2"/>' : '') + (o.brow ? '<circle cx="80" cy="72" r="3" fill="#caa86a" stroke="none"/><circle cx="120" cy="72" r="3" fill="#caa86a" stroke="none"/>' : '')
  };
};

/* ---------- 蝴蝶 ---------- */
// o: up 前翅, lo 後翅, edge 翅邊, dots 圓點, dc 圓點色, tails 後翅尾突, band 斑帶(色), eye 眼斑(孔雀蛺蝶), leaf 枯葉
const butterflyArt = o => {
  const regs = [
    ['左上翅', '<path d="M96 100 Q60 16 20 38 Q4 90 58 116Z"/>', o.up], ['右上翅', '<path d="M104 100 Q140 16 180 38 Q196 90 142 116Z"/>', o.up],
    ['左下翅', o.tails ? '<path d="M96 108 Q40 112 36 150 Q36 170 28 190 Q56 186 76 172 Q96 156 98 132Z"/>' : '<path d="M96 108 Q40 112 36 160 Q76 184 98 132Z"/>', o.lo || o.up],
    ['右下翅', o.tails ? '<path d="M104 108 Q160 112 164 150 Q164 170 172 190 Q144 186 124 172 Q104 156 102 132Z"/>' : '<path d="M104 108 Q160 112 164 160 Q124 184 102 132Z"/>', o.lo || o.up]];
  if (o.edge) regs.push(['翅邊', '<path d="M20 38 Q4 90 58 116 Q22 90 30 48Z"/><path d="M180 38 Q196 90 142 116 Q178 90 170 48Z"/>', o.edge]);
  if (o.band) regs.push(['斑帶', '<path d="M50 56 Q76 54 90 84 Q66 86 46 74Z"/><path d="M150 56 Q124 54 110 84 Q134 86 154 74Z"/>', o.band]);
  if (o.dots) regs.push(['圓點', '<circle cx="46" cy="64" r="8"/><circle cx="154" cy="64" r="8"/><circle cx="62" cy="148" r="6"/><circle cx="138" cy="148" r="6"/><circle cx="34" cy="86" r="5"/><circle cx="166" cy="86" r="5"/>', o.dots]);
  if (o.eyes) regs.push(['眼斑', '<circle cx="42" cy="62" r="11"/><circle cx="158" cy="62" r="11"/><circle cx="60" cy="146" r="8"/><circle cx="140" cy="146" r="8"/>', o.eyes]);
  regs.push(['身體', '<ellipse cx="100" cy="116" rx="9" ry="50"/>', o.body || '#4a3a2a'], ['頭', '<circle cx="100" cy="62" r="16"/>', o.body || '#4a3a2a']);
  return { regs, extra: '<path d="M94 48 Q82 22 66 20 M106 48 Q118 22 134 20"/>' + EYE(94, 60, 3.6) + EYE(106, 60, 3.6) + SMILE(100, 70, 4) + (o.extra || '') };
};

/* ---------- 四腳動物(熊、豹、猴、鹿、羊…) ---------- */
// o: body, belly, head, ear, snout, tail, legs, horns(色), antler(色), mark(胸口白V等), spots(身體斑塊 [name,svg,color]), tailLong 長尾, earBig
const quadArt = o => {
  const regs = [
    ['尾巴', o.tailLong ? '<path d="M142 160 Q214 170 206 96 Q192 140 146 142Z"/>' : o.tailShort ? '<ellipse cx="160" cy="150" rx="12" ry="10"/>' : '<path d="M146 162 Q190 154 184 116 Q170 142 148 146Z"/>', o.tail || o.body],
    ['身體', '<ellipse cx="100" cy="148" rx="54" ry="42"/>', o.body],
    ...(o.spots || []),
    ...(o.belly ? [['肚子', '<ellipse cx="100" cy="160" rx="30" ry="26"/>', o.belly]] : []),
    ['腳', '<ellipse cx="70" cy="188" rx="17" ry="10"/><ellipse cx="130" cy="188" rx="17" ry="10"/>', o.legs || o.body],
    ...(o.antler ? [['角', '<path d="M64 52 L50 14 M56 36 L36 30 M64 40 L66 12 M136 52 L150 14 M144 36 L164 30 M136 40 L134 12" fill="none" stroke="' + o.antler + '" stroke-width="7"/>', 'none']] : []),
    ...(o.horns ? [['角', '<path d="M62 56 Q40 40 52 14 Q62 36 78 48Z"/><path d="M138 56 Q160 40 148 14 Q138 36 122 48Z"/>', o.horns]] : []),
    ['耳朵', o.earBig ? '<ellipse cx="46" cy="62" rx="18" ry="26"/><ellipse cx="154" cy="62" rx="18" ry="26"/>' : '<circle cx="56" cy="56" r="17"/><circle cx="144" cy="56" r="17"/>', o.ear || o.body],
    ['頭', o.headShape || '<circle cx="100" cy="88" r="44"/>', o.head || o.body],
    ...(o.head2 || []),
    ['口鼻', '<ellipse cx="100" cy="104" rx="22" ry="16"/>', o.snout || o.belly || o.head || o.body]];
  return { regs, extra: (o.eyeW ? EYEC(80, 82, 7, '#ffffff') + EYEC(120, 82, 7, '#ffffff') : EYE(80, 82, 5.5) + EYE(120, 82, 5.5)) + '<ellipse cx="100" cy="98" rx="7" ry="5" fill="#2a2a2a" stroke="none"/><path d="M100 103 V108 M92 112 Q100 119 108 112"/>' + BLUSH(64, 98) + BLUSH(136, 98) + (o.extra || '') };
};

/* ---------- 鳥(換顏色的鳥)用原本的 birdArt;貓頭鷹換顏色 ---------- */
const owlArt = c => ({
  regs: [
    ['翅膀', '<path d="M44 100 Q28 140 50 178 Q64 142 62 104Z"/><path d="M156 100 Q172 140 150 178 Q136 142 138 104Z"/>', c.wing],
    ['身體', '<ellipse cx="100" cy="126" rx="56" ry="62"/>', c.body], ['肚子', '<ellipse cx="100" cy="142" rx="34" ry="42"/>', c.belly],
    ['左耳羽', '<path d="M54 60 L60 16 L90 46Z"/>', c.body], ['右耳羽', '<path d="M146 60 L140 16 L110 46Z"/>', c.body],
    ['臉盤', '<ellipse cx="100" cy="76" rx="52" ry="40"/>', c.face], ['眼圈', '<circle cx="76" cy="76" r="22"/><circle cx="124" cy="76" r="22"/>', c.ring || '#fff2cf'], ['嘴巴', '<path d="M100 84 L91 100 L109 100Z"/>', '#f2a93b']],
  extra: EYEC(76, 76, 12, c.eye || '#ffb300') + EYEC(124, 76, 12, c.eye || '#ffb300') + BLUSH(58, 98) + BLUSH(142, 98) + '<path d="M84 150 H96 M104 150 H116 M88 164 H112"/><path d="M84 186 V196 M116 186 V196"/>'
});

/* ---------- 魚、鯨豚、青蛙、山椒魚 ---------- */
const fishArt = o => ({
  regs: [
    ['尾鰭', '<path d="M40 100 L2 66 Q22 100 2 134Z"/>', o.fin], ['背鰭', '<path d="M70 66 Q100 28 138 62Z"/>', o.fin], ['腹鰭', '<path d="M96 132 L120 168 L72 150Z"/>', o.fin],
    ['身體', '<path d="M30 100 Q60 52 128 56 Q196 62 200 100 Q196 138 128 142 Q60 148 30 100Z"/>', o.body],
    ['肚子', '<path d="M60 118 Q110 150 188 112 Q160 142 110 142 Q72 140 60 118Z"/>', o.belly],
    ...(o.marks ? [['斑紋', o.marks, o.mc]] : []),
    ['胸鰭', '<path d="M116 108 Q96 130 112 140 Q128 130 128 112Z"/>', o.fin]],
  extra: EYE(166, 90, 6) + SMILE(184, 108, 6) + BLUSH(160, 108) + (o.extra || '') + '<path d="M138 70 Q146 100 138 134" stroke-width="2"/>'
});
const dolphinArt = o => ({
  regs: [
    ['尾巴', '<path d="M30 118 Q6 102 2 80 Q22 84 40 98 Q30 108 40 126 Q12 134 2 156 Q6 128 30 118Z"/>', o.fin],
    ['身體', '<path d="M24 118 Q60 52 140 62 Q186 68 204 98 Q170 96 150 120 Q100 156 24 118Z"/>', o.body], ['背鰭', '<path d="M90 70 Q106 36 130 64Z"/>', o.fin],
    ['肚子', '<path d="M50 124 Q110 150 160 116 Q150 134 108 142 Q70 144 50 124Z"/>', o.belly], ['胸鰭', '<path d="M112 120 Q100 150 122 156 Q128 138 128 122Z"/>', o.fin], ...(o.more || [])],
  extra: EYE(166, 84, 5.5) + SMILE(184, 100, 8) + BLUSH(158, 98) + (o.extra || '')
});
const frogArt = o => ({
  regs: [
    ['後腿', '<path d="M52 150 Q14 160 16 190 Q56 196 76 168Z"/><path d="M148 150 Q186 160 184 190 Q144 196 124 168Z"/>', o.body],
    ['身體', '<ellipse cx="100" cy="140" rx="56" ry="46"/>', o.body], ['肚子', '<ellipse cx="100" cy="154" rx="34" ry="28"/>', o.belly],
    ['頭', '<ellipse cx="100" cy="88" rx="52" ry="38"/>', o.head || o.body], ['眼睛突起', '<circle cx="66" cy="56" r="20"/><circle cx="134" cy="56" r="20"/>', o.head || o.body],
    ...(o.more || []), ['趾頭', '<circle cx="56" cy="194" r="7"/><circle cx="144" cy="194" r="7"/><circle cx="78" cy="196" r="7"/><circle cx="122" cy="196" r="7"/>', o.toe || o.belly]],
  extra: EYE(66, 56, 9) + EYE(134, 56, 9) + '<path d="M62 96 Q100 122 138 96"/>' + BLUSH(58, 90) + BLUSH(142, 90) + (o.extra || '')
});
const salamanderArt = o => ({
  regs: [
    ['尾巴', '<path d="M40 150 Q2 140 8 110 Q30 130 56 134Z"/>', o.body],
    ['身體', '<ellipse cx="104" cy="144" rx="62" ry="32"/>', o.body],
    ['四肢', '<ellipse cx="62" cy="180" rx="12" ry="9"/><ellipse cx="146" cy="180" rx="12" ry="9"/><ellipse cx="86" cy="116" rx="9" ry="7"/>', o.belly || o.body],
    ['斑點', '<circle cx="80" cy="132" r="6"/><circle cx="108" cy="126" r="5"/><circle cx="132" cy="136" r="6"/><circle cx="96" cy="148" r="5"/>', o.spot || '#f2d98a'],
    ['頭', '<ellipse cx="160" cy="116" rx="36" ry="28"/>', o.body]],
  extra: EYE(166, 104, 6) + SMILE(170, 124, 8) + BLUSH(152, 124)
});

/* ---------- 樹與花(擬人化的植物,有五官) ---------- */
const treeArt = o => ({
  regs: [
    ['樹幹', '<path d="M80 200 Q86 150 84 100 L116 100 Q114 150 120 200Z"/>', o.trunk],
    ['樹冠', o.crown || '<circle cx="100" cy="64" r="48"/><circle cx="58" cy="90" r="34"/><circle cx="142" cy="90" r="34"/>', o.leaf],
    ...(o.more || [])],
  extra: EYE(88, 124, 5) + EYE(112, 124, 5) + SMILE(100, 138, 8) + BLUSH(80, 134) + BLUSH(120, 134) + (o.extra || '')
});
const flowerArt = o => ({
  regs: [
    ['莖', '<rect x="95" y="116" width="10" height="86" rx="4"/>', '#5fb04a'], ['葉子', '<path d="M100 170 Q60 150 52 176 Q84 188 100 178Z"/><path d="M100 160 Q140 140 150 166 Q118 178 100 168Z"/>', '#6cc24a'],
    ['花瓣', o.petals || [0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="100" cy="46" rx="22" ry="38" transform="rotate(${a} 100 82)"/>`).join(''), o.color],
    ...(o.more || []), ['花心', '<circle cx="100" cy="82" r="28"/>', o.center || '#ffd54f']],
  extra: EYE(90, 78, 4.5) + EYE(110, 78, 4.5) + SMILE(100, 92, 7) + BLUSH(82, 88) + BLUSH(118, 88)
});

const SP2 = {};
/* ===== 貓(17 種) ===== */
const STRIPE = (c) => `<path d="M100 54 V68 M86 58 L88 70 M114 58 L112 70" stroke="${c}"/>`;
SP2.catOrange = catArt({ body: '#f2a54a', belly: '#fff0d6', marks: STRIPE('#c9701f') + '<path d="M54 92 L66 94 M146 92 L134 94" stroke="#c9701f"/>', body2: [['背上條紋', '<path d="M70 120 Q82 112 84 128Z"/><path d="M116 128 Q118 112 130 120Z"/><path d="M96 112 H104 V126 H96Z"/>', '#d98a30']] });
SP2.catCalico = catArt({ body: '#ffffff', belly: '#ffffff', body2: [['橘色斑', '<path d="M52 140 Q70 108 96 124 Q88 160 56 164Z"/>', '#f2a54a'], ['黑色斑', '<path d="M116 120 Q146 112 150 148 Q124 164 112 144Z"/>', '#2f2f38']], head2: [['頭頂橘斑', '<path d="M56 64 Q72 44 98 58 L98 70 Q70 74 56 80Z"/>', '#f2a54a'], ['頭頂黑斑', '<path d="M102 58 Q130 44 146 66 Q140 76 102 70Z"/>', '#2f2f38']], ear: '#f2a54a', tail: '#2f2f38' });
SP2.catBlack = catArt({ body: '#34343e', belly: '#34343e', eye: '#ffc400', nose: '#ff8aa0', mc: '#555' });
SP2.catWhite = catArt({ body: '#ffffff', belly: '#ffffff', ear: '#ffd9e0', eye: '#4aa8e8' });
SP2.catTabby = catArt({ body: '#a8957c', belly: '#e8dcc8', marks: STRIPE('#5f4f3c') + '<path d="M54 92 L68 96 M146 92 L132 96" stroke="#5f4f3c"/>', body2: [['背上條紋', '<path d="M62 124 Q74 112 80 130Z"/><path d="M120 130 Q126 112 138 124Z"/><path d="M94 112 H106 V128 H94Z"/>', '#7a6850']], mc: '#5f4f3c' });
SP2.catTortie = catArt({ body: '#34343e', belly: '#34343e', body2: [['橘色斑', '<path d="M50 138 Q74 114 96 132 Q86 164 58 160Z"/><path d="M118 126 Q146 118 150 146 Q130 160 116 146Z"/>', '#e98a3a']], head2: [['臉上橘斑', '<path d="M100 50 Q122 52 128 76 Q108 80 100 70Z"/>', '#e98a3a']], eye: '#ffb300' });
SP2.catBlue = catArt({ body: '#8c9dae', belly: '#a9b7c5', eye: '#ff9e2c', head: '#8c9dae', flat: true, nose: '#d98a9a' });
SP2.catSiamese = catArt({ body: '#f3e6cf', belly: '#f3e6cf', ear: '#5b4333', feet: '#5b4333', tail: '#5b4333', muzzle: '#5b4333', head2: [['臉上深色面具', '<ellipse cx="100" cy="100" rx="30" ry="22"/>', '#5b4333']], eye: '#3fa6e0', nose: '#3a2a20' });
SP2.catRagdoll = catArt({ body: '#efe4d4', belly: '#ffffff', ear: '#8a6a52', tail: '#8a6a52', feet: '#ffffff', fluffy: true, ruff: '#ffffff', head2: [['臉上褐色', '<path d="M56 74 Q100 50 144 74 Q132 92 118 92 Q100 82 82 92 Q68 92 56 74Z"/>', '#9a7a62']], muzzle: '#ffffff', eye: '#3fa6e0' });
SP2.catPersian = catArt({ body: '#fff1dc', belly: '#fff7ea', fluffy: true, flat: true, eye: '#ff9e2c', ruff: '#fff7ea', nose: '#e88aa0' });
SP2.catMaine = catArt({ body: '#9a7650', belly: '#e0c9a6', ear: '#7a5a38', fluffy: true, ruff: '#e0c9a6', marks: STRIPE('#5a3e22'), mc: '#5a3e22', eye: '#6fbf5a', body2: [['背上條紋', '<path d="M64 124 Q76 112 82 130Z"/><path d="M118 130 Q124 112 136 124Z"/>', '#6e4e2e']] });
SP2.catSphynx = catArt({ body: '#f2c9b4', belly: '#f7d9c8', big: true, wrinkle: true, eye: '#58b8c8', nose: '#e88a9a', ear: '#f5bfa8' });
SP2.catFold = catArt({ body: '#aeb6c0', belly: '#d8dde3', fold: true, flat: true, eye: '#f3a22c', ear: '#98a2ae' });
SP2.catBengal = catArt({ body: '#d9a04a', belly: '#fbf0d8', marks: '<path d="M54 92 L68 96 M146 92 L132 96" stroke="#7a4a14"/>', body2: [['玫瑰斑', '<circle cx="76" cy="132" r="9"/><circle cx="124" cy="136" r="9"/><circle cx="100" cy="124" r="8"/><circle cx="62" cy="156" r="7"/><circle cx="138" cy="158" r="7"/>', '#7a4a14']], head2: [['額頭斑', '<circle cx="82" cy="62" r="5"/><circle cx="118" cy="62" r="5"/><circle cx="100" cy="58" r="5"/>', '#7a4a14']], eye: '#58b858' });
SP2.catNorwegian = catArt({ body: '#7f7468', belly: '#fffaf0', fluffy: true, ruff: '#fffaf0', ear: '#6a6055', eye: '#5fbf6a', marks: STRIPE('#4a4036'), mc: '#4a4036', muzzle: '#fffaf0' });
SP2.catCow = catArt({ body: '#ffffff', belly: '#ffffff', body2: [['黑斑身體', '<path d="M54 134 Q80 112 100 140 Q80 168 56 160Z"/><path d="M122 130 Q148 122 152 150 Q136 166 120 150Z"/>', '#2b2b30']], head2: [['頭上黑斑', '<path d="M54 76 Q70 46 98 56 Q96 86 74 96Z"/>', '#2b2b30']], ear: '#2b2b30', tail: '#2b2b30' });
SP2.catSilver = catArt({ body: '#cfd5dc', belly: '#eef1f4', head: '#dde2e8', eye: '#4fc08a', nose: '#e0909e', ear: '#b8c0c8', body2: [['背上深色', '<path d="M62 120 Q100 98 138 120 Q100 130 62 120Z"/>', '#aab3bd']] });

/* ===== 狗(25 種) ===== */
SP2.dogShiba = dogArt({ body: '#e8a45c', chest: '#fff4e2', ears: 'prick', ear: '#e8a45c', muzzle: '#fff4e2', tail: 'curl', brow: true, mask: [['臉頰白毛', '<path d="M60 96 Q70 80 86 92 Q80 112 62 112Z"/><path d="M140 96 Q130 80 114 92 Q120 112 138 112Z"/>', '#fff4e2']] });
SP2.dogAkita = dogArt({ body: '#d99a52', chest: '#ffffff', ears: 'prick', ear: '#c98440', muzzle: '#ffffff', tail: 'fluff', fluff: false, mask: [['臉上白毛', '<path d="M58 98 Q70 78 88 94 Q82 116 62 116Z"/><path d="M142 98 Q130 78 112 94 Q118 116 138 116Z"/>', '#ffffff']] });
SP2.dogBulldog = dogArt({ body: '#f1e6d2', chest: '#ffffff', ear: '#c98f5a', ears: 'rose', flat: true, wrinkle: true, muzzle: '#e3c9a8', tail: 'down', spots: '<path d="M60 122 Q80 108 92 126 Q76 144 58 138Z"/>', body2: [['褐色斑', '<path d="M60 122 Q80 108 92 126 Q76 144 58 138Z"/>', '#c98f5a']], head2: [] });
SP2.dogFrenchie = dogArt({ eyeW: true, body: '#4a4440', chest: '#f3efe6', ears: 'big', ear: '#4a4440', flat: true, muzzle: '#3a3632', tail: 'down' });
SP2.dogGolden = dogArt({ body: '#e8b85c', chest: '#f4d58a', ears: 'floppy', ear: '#d99d3c', muzzle: '#f4d58a', tail: 'fluff' });
SP2.dogLab = dogArt({ body: '#e9d29a', chest: '#f4e6c0', ears: 'floppy', ear: '#d6bb7c', muzzle: '#f4e6c0', tail: 'down' });
SP2.dogHusky = dogArt({ body: '#7d8794', chest: '#ffffff', ears: 'prick', ear: '#6c7683', muzzle: '#ffffff', tail: 'fluff', mask: [['臉上面具', '<path d="M56 70 Q100 40 144 70 L134 82 Q116 66 100 82 Q84 66 66 82Z"/>', '#5b6572']] });
SP2.dogCorgi = dogArt({ body: '#e8a45c', chest: '#ffffff', ears: 'big', ear: '#e8a45c', muzzle: '#ffffff', tail: 'down', mask: [['臉上白線', '<path d="M92 50 H108 L110 110 H90Z"/>', '#ffffff']] });
SP2.dogDachshund = dogArt({ body: '#9a5a32', chest: '#b4764a', ears: 'floppy', ear: '#7a4224', long: true, muzzle: '#b4764a', tail: 'down' });
SP2.dogPoodle = dogArt({ body: '#d9a86a', chest: '#d9a86a', ears: 'floppy', ear: '#d9a86a', fluff: true, muzzle: '#d9a86a', tail: 'fluff' });
SP2.dogChihuahua = dogArt({ body: '#e6c08a', chest: '#f6e2bc', ears: 'big', ear: '#e6c08a', muzzle: '#f6e2bc', tail: 'curl' });
SP2.dogPomeranian = dogArt({ body: '#f0a458', chest: '#f8d49a', ears: 'round', ear: '#f0a458', fluff: true, muzzle: '#f8d49a', tail: 'fluff' });
SP2.dogBeagle = dogArt({ body: '#c68a50', chest: '#ffffff', ears: 'floppy', ear: '#7a4a28', muzzle: '#ffffff', tail: 'curl', mask: [['背上黑毛', '<path d="M60 130 Q100 112 140 130 Q100 140 60 130Z"/>', '#4a3a2c']] });
SP2.dogTaiwan = dogArt({ body: '#c89a5c', chest: '#e8d2a6', ears: 'prick', ear: '#8a6030', muzzle: '#2f2a24', tail: 'curl', mask: [['臉上黑毛', '<path d="M70 96 Q100 84 130 96 Q126 122 100 126 Q74 122 70 96Z"/>', '#2f2a24']] });
SP2.dogMaltese = dogArt({ body: '#ffffff', chest: '#ffffff', ears: 'floppy', ear: '#fbfbfb', fluff: true, muzzle: '#ffffff', tail: 'fluff' });
SP2.dogYorkie = dogArt({ body: '#6e7280', chest: '#d9a05a', ears: 'prick', ear: '#c08a48', muzzle: '#d9a05a', tail: 'down', head2: [['臉上金色', '<path d="M62 70 Q100 44 138 70 Q126 106 100 106 Q74 106 62 70Z"/>', '#d9a05a']] });
SP2.dogSchnauzer = dogArt({ body: '#8c8f96', chest: '#d9dade', ears: 'rose', ear: '#6a6d74', muzzle: '#d9dade', tail: 'curl', mask: [['鬍鬚', '<path d="M70 108 Q100 96 130 108 Q130 134 100 140 Q70 134 70 108Z"/>', '#e6e7ea']] });
SP2.dogBorder = dogArt({ eyeW: true, body: '#2b2b30', chest: '#ffffff', ears: 'rose', ear: '#2b2b30', muzzle: '#ffffff', tail: 'fluff', mask: [['臉上白線', '<path d="M94 48 H106 L110 110 H90Z"/>', '#ffffff']] });
SP2.dogGsd = dogArt({ body: '#c8903e', chest: '#d9a85a', ears: 'big', ear: '#8a5a22', muzzle: '#4a3a28', tail: 'fluff', body2: [['背上黑毛', '<path d="M54 134 Q100 108 146 134 Q100 148 54 134Z"/>', '#3a2e24']] });
SP2.dogDalmatian = dogArt({ body: '#ffffff', chest: '#ffffff', ears: 'floppy', ear: '#2b2b30', muzzle: '#ffffff', tail: 'down', spots: '<circle cx="72" cy="132" r="7"/><circle cx="122" cy="126" r="8"/><circle cx="96" cy="156" r="6"/><circle cx="136" cy="156" r="6"/><circle cx="80" cy="60" r="5"/><circle cx="124" cy="66" r="5"/>' });
SP2.dogSamoyed = dogArt({ body: '#ffffff', chest: '#ffffff', ears: 'round', ear: '#fff0f0', fluff: true, muzzle: '#ffffff', tail: 'fluff' });
SP2.dogBichon = dogArt({ body: '#ffffff', chest: '#ffffff', ears: 'floppy', ear: '#fafafa', fluff: true, muzzle: '#ffffff', tail: 'fluff' });
SP2.dogPug = dogArt({ body: '#e8c996', chest: '#f3dfb8', ears: 'rose', ear: '#3a3430', flat: true, wrinkle: true, muzzle: '#3a3430', tail: 'curl' });
SP2.dogShihTzu = dogArt({ body: '#ffffff', chest: '#ffffff', ears: 'floppy', ear: '#b88a58', fluff: true, flat: true, muzzle: '#ffffff', tail: 'fluff', head2: [['頭上褐毛', '<path d="M60 70 Q100 40 140 70 Q132 84 100 78 Q68 84 60 70Z"/>', '#b88a58']] });
SP2.dogStBernard = dogArt({ body: '#ffffff', chest: '#ffffff', ears: 'floppy', ear: '#a85a2a', muzzle: '#ffffff', tail: 'fluff', body2: [['褐色斑', '<path d="M50 130 Q74 110 94 128 Q78 160 54 156Z"/><path d="M114 126 Q140 114 152 144 Q130 160 112 146Z"/>', '#c27a3c']], mask: [['臉上褐毛', '<path d="M60 64 Q100 40 140 64 Q126 82 112 78 L100 96 L88 78 Q74 82 60 64Z"/>', '#c27a3c']] });

/* ===== 蝴蝶(15 種)—— 台灣常見 ===== */
SP2.bfSwallowtail = butterflyArt({ up: '#2b2b32', lo: '#2b2b32', tails: true, dots: '#ff7a8a', edge: '#4a4a56' });
SP2.bfCabbage = butterflyArt({ up: '#ffffff', lo: '#fff8e0', dots: '#3a3a3a', edge: '#d8d8d8', body: '#555' });
SP2.bfYellow = butterflyArt({ up: '#ffe14a', lo: '#ffd21c', edge: '#7a5a1a', dots: '#e08a1c', body: '#6a4a22' });
SP2.bfPurpleEmperor = butterflyArt({ up: '#5a4aa8', lo: '#5a4aa8', band: '#ffffff', dots: '#ffffff', edge: '#2e2662', body: '#3a2c20' });
SP2.bfBlueTiger = butterflyArt({ up: '#7ab8e8', lo: '#d6ecfa', edge: '#2b2b32', dots: '#ffffff', body: '#2b2b32' });
SP2.bfPurpleCrow = butterflyArt({ up: '#4a3a7a', lo: '#6a4aa8', dots: '#c8b8ff', edge: '#2e244a', body: '#2b2b32' });
SP2.bfBirdwing = butterflyArt({ up: '#3a3a40', lo: '#ffd21c', tails: false, dots: '#ffffff', edge: '#2b2b32', body: '#e8a01c' });
SP2.bfLeaf = butterflyArt({ up: '#a8784a', lo: '#8a5a32', band: '#f3a43c', edge: '#5a3a1e', body: '#5a3a1e', tails: true });
SP2.bfPaperkite = butterflyArt({ up: '#ffffff', lo: '#fafafa', edge: '#2b2b32', dots: '#2b2b32', band: '#8a8a94', body: '#2b2b32' });
SP2.bfPeacock = butterflyArt({ up: '#b84a32', lo: '#9a3a2a', eyes: '#3a56c8', edge: '#5a2a1e', body: '#3a2a20' });
SP2.bfBlue = butterflyArt({ up: '#8ac4f0', lo: '#a8d4f6', edge: '#4a7aa8', dots: '#ffffff', body: '#3a4a60' });
SP2.bfGlassy = butterflyArt({ up: '#26303c', lo: '#26303c', tails: true, band: '#7fe0d4', dots: '#7fe0d4', edge: '#3a4a5a', body: '#26303c' });
SP2.bfZebra = butterflyArt({ up: '#2b2b32', lo: '#2b2b32', band: '#ffffff', tails: true, dots: '#e8403a', edge: '#3a3a46', body: '#2b2b32' });
SP2.bfMonarchStyle = butterflyArt({ up: '#f08a2c', lo: '#f6a64a', edge: '#2b2b32', dots: '#ffffff', body: '#2b2b32' });
SP2.bfGreen = butterflyArt({ up: '#6cc24a', lo: '#8ed86a', edge: '#2e6a22', dots: '#fff7a8', tails: true, body: '#2e4a22' });

/* ===== 台灣特有種與各地動植物 ===== */
SP2.blackBear = quadArt({ eyeW: true, body: '#2e2c34', belly: '#2e2c34', head: '#2e2c34', ear: '#2e2c34', snout: '#c9a47a', legs: '#2e2c34', tailShort: true,
  spots: [['胸前白V', '<path d="M70 118 Q100 150 130 118 Q116 118 100 134 Q84 118 70 118Z"/>', '#ffffff']] });
SP2.cloudLeopard = quadArt({ body: '#d9b878', belly: '#f3e4be', head: '#d9b878', ear: '#d9b878', snout: '#f3e4be', tailLong: true, tail: '#d9b878',
  spots: [['雲朵斑', '<path d="M56 130 Q70 114 86 128 Q80 144 62 144Z"/><path d="M114 126 Q132 112 148 130 Q140 146 120 142Z"/><path d="M82 160 Q96 150 112 160 Q104 172 88 170Z"/>', '#6a5238']],
  head2: [['額頭斑', '<circle cx="82" cy="60" r="6"/><circle cx="118" cy="60" r="6"/><circle cx="100" cy="54" r="6"/>', '#6a5238']] });
SP2.macaque = quadArt({ body: '#8a8478', belly: '#b3ac9c', head: '#8a8478', ear: '#c97a66', snout: '#d98a78', tailLong: true, tail: '#8a8478', earBig: true,
  head2: [['紅臉', '<ellipse cx="100" cy="90" rx="30" ry="26"/>', '#e08a7c']] });
SP2.sikaDeer = quadArt({ body: '#c8814a', belly: '#f3dcb8', head: '#c8814a', ear: '#c8814a', snout: '#f3dcb8', tailShort: true, antler: '#a8744a', earBig: true,
  spots: [['白點', '<circle cx="70" cy="130" r="5"/><circle cx="92" cy="122" r="5"/><circle cx="118" cy="128" r="5"/><circle cx="138" cy="140" r="5"/><circle cx="80" cy="150" r="5"/><circle cx="110" cy="146" r="5"/>', '#ffffff']] });
SP2.sambarDeer = quadArt({ eyeW: true, body: '#6e5238', belly: '#8a6a4c', head: '#6e5238', ear: '#6e5238', snout: '#a88a68', tailShort: true, antler: '#d9c8a0', earBig: true });
SP2.pangolin = {
  regs: [
    ['尾巴', '<path d="M46 150 Q4 150 8 120 Q28 134 56 130Z"/>', '#8a6a48'], ['身體', '<ellipse cx="104" cy="140" rx="64" ry="42"/>', '#a8825a'],
    ['鱗片', [0, 1, 2, 3, 4].map(i => `<path d="M${50 + i * 24} 118 Q${62 + i * 24} 104 ${74 + i * 24} 118 Q${62 + i * 24} 134 ${50 + i * 24} 118Z"/><path d="M${62 + i * 24} 144 Q${74 + i * 24} 130 ${86 + i * 24} 144 Q${74 + i * 24} 160 ${62 + i * 24} 144Z"/>`).join(''), '#c9a070'],
    ['腳', '<ellipse cx="70" cy="184" rx="14" ry="9"/><ellipse cx="136" cy="184" rx="14" ry="9"/>', '#8a6a48'], ['頭', '<path d="M142 110 Q150 80 182 96 Q204 112 196 130 Q170 142 142 134Z"/>', '#c9a070']],
  extra: EYE(166, 104, 5) + '<path d="M196 118 H204" stroke-width="3"/>' + SMILE(176, 124, 6) + BLUSH(158, 122)
};
SP2.leopardCat = quadArt({ body: '#d6a566', belly: '#fff0d6', head: '#d6a566', ear: '#3a2e24', snout: '#fff0d6', tail: '#d6a566',
  spots: [['斑點', '<circle cx="68" cy="130" r="7"/><circle cx="92" cy="122" r="7"/><circle cx="120" cy="128" r="7"/><circle cx="140" cy="142" r="7"/><circle cx="78" cy="154" r="6"/><circle cx="112" cy="150" r="6"/>', '#5a4030']],
  head2: [['臉上白線', '<path d="M80 52 L86 78 L78 78Z"/><path d="M120 52 L114 78 L122 78Z"/>', '#ffffff'], ['額頭條紋', '<path d="M96 46 H104 V70 H96Z"/>', '#5a4030']] });
SP2.goat = quadArt({ body: '#8a8478', belly: '#b3ac9c', head: '#9a948a', ear: '#7a7468', snout: '#d8d2c4', tailShort: true, horns: '#3a3630',
  head2: [['長鬍子', '<path d="M88 112 Q100 140 112 112Z"/>', '#e8e4da']] });
SP2.marten = quadArt({ eyeW: true, body: '#7a5a3a', belly: '#e8c04a', head: '#3a2e26', ear: '#3a2e26', snout: '#3a2e26', tailLong: true, tail: '#2e2420', legs: '#2e2420',
  spots: [['黃色胸口', '<ellipse cx="100" cy="132" rx="30" ry="22"/>', '#f2c84a']] });
SP2.otter = quadArt({ body: '#7a5a3e', belly: '#c9a77c', head: '#8a6a4c', ear: '#7a5a3e', snout: '#d9c3a0', tailLong: true, tail: '#6a4a30' });
SP2.rabbit = quadArt({ body: '#d8c6a8', belly: '#fff6e6', head: '#d8c6a8', ear: '#d8c6a8', snout: '#fff6e6', tailShort: true, earBig: false,
  head2: [['長耳朵', '<ellipse cx="74" cy="24" rx="12" ry="34"/><ellipse cx="126" cy="24" rx="12" ry="34"/>', '#d8c6a8'], ['耳朵內側', '<ellipse cx="74" cy="26" rx="6" ry="24"/><ellipse cx="126" cy="26" rx="6" ry="24"/>', '#ffb3c1']] });
// 水中與海邊
SP2.salmon = fishArt({ body: '#b8c4cc', belly: '#f4d8d0', fin: '#e07a6a', marks: '<ellipse cx="88" cy="94" rx="8" ry="14"/><ellipse cx="114" cy="92" rx="8" ry="14"/><ellipse cx="140" cy="90" rx="8" ry="14"/>', mc: '#d86a7a' });
SP2.flyingFish = fishArt({ body: '#5a8ec8', belly: '#dce9f6', fin: '#a8d0f0', extra: '<path d="M96 108 Q60 60 20 70 Q56 90 88 118" fill="#a8d0f0"/>' });
SP2.whiteDolphin = dolphinArt({ body: '#f7c8d0', belly: '#fff0f0', fin: '#f0a8b8', extra: '<circle cx="110" cy="92" r="3" fill="#f08a9a" stroke="none"/><circle cx="90" cy="100" r="3" fill="#f08a9a" stroke="none"/><circle cx="132" cy="86" r="3" fill="#f08a9a" stroke="none"/>' });
SP2.spinnerDolphin = dolphinArt({ body: '#8a98a8', belly: '#e8eef4', fin: '#5a6878' });
SP2.sperm = dolphinArt({ body: '#6a7a8c', belly: '#c8d4de', fin: '#4a5a6c', extra: '<path d="M170 80 Q196 84 202 96" />' });
SP2.hawksbill = { regs: SPECIES.turtle.regs.map(r => r.slice()), extra: SPECIES.turtle.extra };
SP2.hawksbill.regs[3][2] = '#b8742a'; SP2.hawksbill.regs[4][2] = '#e0a050'; SP2.hawksbill.regs[0][2] = '#d9a860'; SP2.hawksbill.regs[1][2] = '#d9a860'; SP2.hawksbill.regs[2][2] = '#e4c080'; SP2.hawksbill.regs[5][2] = '#e4c080';
SP2.horseshoeCrab = {
  regs: [['尾劍', '<path d="M30 130 L2 150 L34 144Z"/>', '#8a6a48'], ['後殼', '<path d="M30 134 Q40 90 90 92 L96 148 Q58 160 30 134Z"/>', '#a88a5a'], ['前殼', '<path d="M88 92 Q130 40 184 92 Q198 140 150 154 Q110 160 96 148Z"/>', '#9a7a4a'], ['殼紋', '<path d="M120 80 Q150 70 168 100 Q150 90 124 94Z"/>', '#c4a470'], ['腳', '<path d="M104 160 L96 190 M132 162 L130 192 M158 154 L170 186" fill="none" stroke="#8a6a48" stroke-width="6"/>', 'none']],
  extra: EYE(148, 84, 5) + EYE(168, 94, 4.5) + SMILE(158, 118, 7)
};
SP2.coconutCrab = {
  regs: [['大螯', '<ellipse cx="30" cy="112" rx="22" ry="15"/><ellipse cx="170" cy="112" rx="22" ry="15"/>', '#7a5a8a'], ['身體', '<ellipse cx="100" cy="132" rx="52" ry="38"/>', '#8a6a9a'], ['腿', '<path d="M56 150 L30 184 M70 160 L58 196 M144 160 L156 196 M144 150 L170 184" fill="none" stroke="#7a5a8a" stroke-width="7"/>', 'none'], ['頭殼', '<ellipse cx="100" cy="98" rx="34" ry="24"/>', '#9a7aaa']],
  extra: '<path d="M88 78 V62 M112 78 V62"/>' + EYE(88, 60, 6) + EYE(112, 60, 6) + SMILE(100, 108, 8) + BLUSH(80, 108) + BLUSH(120, 108)
};
SP2.treeFrog = frogArt({ body: '#7cc84a', belly: '#e8f6c8', toe: '#f6e08a', more: [['側線', '<path d="M52 110 Q100 130 148 110 L148 118 Q100 138 52 118Z"/>', '#fff4a8']] });
SP2.treeFrog2 = frogArt({ body: '#58b868', belly: '#f2f6d0', toe: '#f6c08a', more: [['背上斑', '<ellipse cx="100" cy="118" rx="20" ry="9"/><circle cx="70" cy="130" r="6"/><circle cx="132" cy="130" r="6"/>', '#2e7a3a']] });
SP2.salamander = salamanderArt({ body: '#8a6a4a', belly: '#6a4e34', spot: '#f2d98a' });
// 鳥
SP2.mikado = birdArt({ body: '#2c3a6a', belly: '#46588c', wing: '#1e2a52', head: '#26325a', bc: '#2b2b2b', tail: '<path d="M52 128 L4 156 L16 116 L50 108Z"/>', tc: '#1e2a52', more: [['紅臉', '<ellipse cx="146" cy="90" rx="14" ry="9"/>', '#e53935'], ['白尾條', '<path d="M44 122 L16 138 L22 126 L46 114Z"/>', '#ffffff']], legs: '<path d="M88 168 V190 M110 168 V190 M78 192 H98 M100 192 H120" stroke="#e53935"/>' });
SP2.swinhoe = birdArt({ body: '#27419a', belly: '#4a62c0', wing: '#1c2e78', head: '#27419a', bc: '#e8d870', tail: '<path d="M52 128 L-12 176 L8 124 L48 108Z"/>', tc: '#ffffff', more: [['紅臉', '<ellipse cx="146" cy="88" rx="15" ry="11"/>', '#e53935'], ['冠羽', '<path d="M130 44 Q118 14 150 30 Q138 36 138 48Z"/>', '#27419a']], legs: '<path d="M88 168 V190 M110 168 V190 M78 192 H98 M100 192 H120" stroke="#e53935"/>' });
SP2.spoonbill = birdArt({ body: '#ffffff', belly: '#ffffff', wing: '#f1f5f8', head: '#ffffff', bc: '#2b2b2b', beak: '<path d="M174 74 L190 74 Q210 70 212 86 Q206 98 190 98 L174 94Z"/>', more: [['黑臉', '<ellipse cx="156" cy="82" rx="18" ry="14"/>', '#2b2b2b'], ['冠羽', '<path d="M118 56 Q100 40 96 62 Q112 60 122 68Z"/>', '#ffe8a8']], legs: '<path d="M88 168 V196 M110 168 V196 M78 198 H98 M100 198 H120" stroke="#2b2b2b"/>' });
SP2.oriole = birdArt({ body: '#e03a3a', belly: '#f26a5a', wing: '#2b2b2b', head: '#2b2b2b', bc: '#f2b8a8', tail: '<path d="M52 128 L6 152 L14 112 L48 108Z"/>', tc: '#2b2b2b' });
SP2.buzzard = birdArt({ body: '#8a6a4a', belly: '#e8d8bc', wing: '#6a4e34', head: '#9a9690', bc: '#e8b83a', beak: '<path d="M174 74 L194 82 Q188 96 174 94Z"/>', more: [['眉紋', '<path d="M136 66 H168 V72 H136Z"/>', '#ffffff']], legs: '<path d="M88 168 V190 M110 168 V190" stroke="#e8b83a"/>' });
SP2.whistlingThrush = birdArt({ body: '#2c3a8a', belly: '#3c4ca8', wing: '#1e2a66', head: '#2c3a8a', bc: '#f2d83a', more: [['亮斑', '<circle cx="118" cy="86" r="4"/><circle cx="104" cy="116" r="4"/><circle cx="130" cy="130" r="4"/><circle cx="84" cy="130" r="4"/>', '#8ab4ff']] });
SP2.tit = birdArt({ body: '#a8a8a0', belly: '#e8e4d8', wing: '#8a8a82', head: '#8a8a82', bc: '#4a4a46', more: [['冠羽', '<path d="M118 48 Q130 16 164 34 Q142 38 138 56Z"/>', '#8a8a82'], ['眉線', '<path d="M122 66 H160 V72 H122Z"/>', '#ffffff']] });
SP2.tern = birdArt({ body: '#ffffff', belly: '#ffffff', wing: '#d8dee4', head: '#ffffff', bc: '#ffc21a', beak: '<path d="M174 74 L206 82 L174 90Z"/>', tail: '<path d="M52 130 L4 180 L26 134 L4 100 L50 108Z"/>', more: [['黑冠', '<path d="M110 70 Q122 36 160 44 Q146 56 144 70Z"/>', '#2b2b2b']], legs: '<path d="M88 168 V186 M110 168 V186" stroke="#ff7a3a"/>' });
SP2.beeEater = birdArt({ body: '#58b858', belly: '#a8dc7a', wing: '#3a9a4a', head: '#58b858', bc: '#2b2b2b', beak: '<path d="M174 78 L206 90 L174 92Z"/>', more: [['栗色喉', '<ellipse cx="156" cy="96" rx="14" ry="9"/>', '#b8602a'], ['黃肩', '<ellipse cx="124" cy="104" rx="14" ry="8"/>', '#ffd54f'], ['黑眼線', '<path d="M134 70 H172 V76 H134Z"/>', '#2b2b2b']] });
SP2.owlLanyu = owlArt({ body: '#9a6a3a', wing: '#7a4e28', belly: '#efe0c0', face: '#d4a870', eye: '#ffa000' });
SP2.owlBarn = owlArt({ body: '#d8b078', wing: '#b88a50', belly: '#fff8ea', face: '#fff8ea', ring: '#fff3d8', eye: '#3a2a20' });
SP2.egretYellow = birdArt({ body: '#f2f2ea', belly: '#ffffff', wing: '#e0e4e6', head: '#f2f2ea', bc: '#2b2b2b', beak: '<path d="M174 76 L206 82 L174 90Z"/>', more: [['黃羽', '<path d="M116 56 Q96 40 94 66 Q112 62 124 72Z"/>', '#ffc21a']], legs: '<path d="M88 168 V196 M110 168 V196" stroke="#f2c21a"/>' });
SP2.kingBird = birdArt({ body: '#58a8d8', belly: '#f0f6fa', wing: '#3a88b8', head: '#2f6a98', bc: '#f2b83a', more: [['白眉', '<path d="M130 66 H166 V72 H130Z"/>', '#ffffff']] });
// 植物(擬人化,有五官)
SP2.cedar = treeArt({ trunk: '#8a5a3c', leaf: '#3c9a5a', crown: '<path d="M100 8 L60 54 L80 54 L46 96 L72 96 L40 140 H160 L128 96 L154 96 L120 54 L140 54Z"/>' });
SP2.cypress = treeArt({ trunk: '#c26a42', leaf: '#4aa05a', crown: '<path d="M100 4 Q54 40 56 78 Q40 88 44 112 Q76 100 100 108 Q124 100 156 112 Q160 88 144 78 Q146 40 100 4Z"/>' });
SP2.maple = treeArt({ trunk: '#8a5a3c', leaf: '#e8602a', crown: '<path d="M100 10 L114 40 L146 32 L134 62 L162 78 L132 90 L140 118 L106 106 L100 134 L94 106 L60 118 L68 90 L38 78 L66 62 L54 32 L86 40Z"/>' });
SP2.golden = treeArt({ trunk: '#8a6a4a', leaf: '#ffb028', crown: '<circle cx="100" cy="62" r="46"/><circle cx="56" cy="86" r="32"/><circle cx="144" cy="86" r="32"/>', more: [['紅色燈籠果', '<circle cx="70" cy="50" r="9"/><circle cx="120" cy="38" r="9"/><circle cx="140" cy="76" r="9"/><circle cx="64" cy="94" r="9"/><circle cx="100" cy="86" r="9"/>', '#e8503a']] });
SP2.cherry = treeArt({ trunk: '#7a5240', leaf: '#ffb3c8', crown: '<circle cx="100" cy="62" r="46"/><circle cx="56" cy="86" r="32"/><circle cx="144" cy="86" r="32"/>', more: [['花瓣', '<circle cx="72" cy="48" r="8"/><circle cx="124" cy="44" r="8"/><circle cx="142" cy="82" r="8"/><circle cx="58" cy="92" r="8"/><circle cx="100" cy="76" r="8"/>', '#ffe0ea']] });
SP2.palm = treeArt({ trunk: '#a8825a', leaf: '#4ab04a', crown: '<path d="M100 60 Q60 20 16 44 Q54 46 90 70Z"/><path d="M100 60 Q140 20 184 44 Q146 46 110 70Z"/><path d="M100 56 Q90 8 56 2 Q86 30 96 66Z"/><path d="M100 56 Q110 8 144 2 Q114 30 104 66Z"/>', more: [['椰子', '<circle cx="92" cy="82" r="11"/><circle cx="112" cy="84" r="11"/>', '#8a5a2a']] });
SP2.cactus = treeArt({ trunk: '#4a9a4a', leaf: '#4a9a4a', crown: '<path d="M70 120 V50 Q70 30 90 30 Q110 30 110 50 V120Z"/><path d="M50 90 Q36 90 36 74 V60 Q36 50 46 50 Q56 50 56 60 V80 H70V96H50Z"/><path d="M130 100 Q146 100 146 84 V70 Q146 60 136 60 Q126 60 126 70 V88 H110V104H130Z"/>', more: [['花', '<circle cx="90" cy="26" r="10"/>', '#ff6a8a']], extra: '' });
SP2.lily = flowerArt({ color: '#ffffff', center: '#ffe27a', petals: [0, 72, 144, 216, 288].map(a => `<ellipse cx="100" cy="42" rx="17" ry="40" transform="rotate(${a} 100 82)"/>`).join(''), more: [['花瓣紋', '<path d="M100 52 V70 M62 84 L80 84 M138 84 L120 84" fill="none" stroke="#d8b8e8" stroke-width="3"/>', 'none']] });
SP2.azalea = flowerArt({ color: '#ff5a7a', center: '#ffd54f' });
SP2.orchid = flowerArt({ color: '#ff8ad0', center: '#ffe27a', petals: '<ellipse cx="54" cy="64" rx="38" ry="30"/><ellipse cx="146" cy="64" rx="38" ry="30"/><ellipse cx="100" cy="30" rx="22" ry="26"/>' });
SP2.gaillardia = flowerArt({ color: '#ffb028', center: '#c0392b', petals: [0, 40, 80, 120, 160, 200, 240, 280, 320].map(a => `<path d="M100 82 L88 34 L112 34Z" transform="rotate(${a} 100 82)"/>`).join('') });
SP2.reed = treeArt({ trunk: '#c8b46a', leaf: '#e8dcb0', crown: '<path d="M100 100 Q60 60 40 10 Q80 40 100 70 Q120 40 160 10 Q140 60 100 100Z"/>' });
SP2.bamboo = {
  regs: [['竹節', '<rect x="78" y="10" width="44" height="46" rx="8"/><rect x="78" y="62" width="44" height="46" rx="8"/><rect x="78" y="114" width="44" height="46" rx="8"/><rect x="78" y="166" width="44" height="30" rx="8"/>', '#8ccf5a'], ['葉子', '<path d="M122 40 Q170 16 188 40 Q150 54 122 48Z"/><path d="M78 92 Q30 70 14 92 Q50 108 78 100Z"/>', '#5fb04a']],
  extra: EYE(92, 36, 5) + EYE(108, 36, 5) + SMILE(100, 48, 6) + BLUSH(84, 44) + BLUSH(116, 44) + '<path d="M78 58 H122 M78 110 H122 M78 162 H122" stroke-width="2"/>'
};
/* ===== 第三批:牛(5 種)、魚(15 種)、貝類(11 種)、常見的鳥(18 種) ===== */
// 牛:以原本的乳牛圖為底,換顏色與角(順序:尾巴、身體、斑塊、腳、角、耳朵、頭、頭斑、鼻口)
const cowRecolor = (c) => {
  const base = SPECIES.cow, ix = { tail: 0, body: 1, patch: 2, leg: 3, horn: 4, ear: 5, head: 6, hpatch: 7, nose: 8 };
  const regs = base.regs.map(r => r.slice());
  Object.keys(c).forEach(k => { if (k !== 'hornPath' && ix[k] !== undefined) regs[ix[k]][2] = c[k]; });
  if (c.hornPath) regs[4][1] = c.hornPath;
  return { regs, extra: base.extra };
};
SP2.cowHolstein = { regs: SPECIES.cow.regs.map(r => r.slice()), extra: SPECIES.cow.extra };
SP2.cowYellow = cowRecolor({ tail: '#a8742a', body: '#e0b050', patch: '#e0b050', leg: '#e0b050', ear: '#e0b050', head: '#e0b050', hpatch: '#e0b050', nose: '#f2c0a8' });
SP2.cowWater = cowRecolor({ tail: '#3a3e46', body: '#6a707a', patch: '#6a707a', leg: '#555b64', ear: '#6a707a', head: '#6a707a', hpatch: '#6a707a', nose: '#9a8a90', horn: '#e8dcc0',
  hornPath: '<path d="M58 62 Q24 52 12 80 Q36 64 68 74Z"/><path d="M142 62 Q176 52 188 80 Q164 64 132 74Z"/>' });
SP2.cowJersey = cowRecolor({ tail: '#8a5a38', body: '#b8825a', patch: '#b8825a', leg: '#b8825a', ear: '#b8825a', head: '#b8825a', hpatch: '#a2704a', nose: '#f3dcc8' });
SP2.cowWagyu = cowRecolor({ tail: '#1a1a20', body: '#2a2a30', patch: '#2a2a30', leg: '#2a2a30', ear: '#2a2a30', head: '#2a2a30', hpatch: '#2a2a30', nose: '#5a5a62', horn: '#d8d0c0' });

// 魚(同一個身體,換顏色與花紋)
const WAVES = (c) => `<path d="M70 72 Q80 62 90 74 M98 66 Q108 56 118 68 M126 62 Q136 54 146 66" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`;
const BARS = (c) => `<path d="M84 64 Q92 100 84 140 M108 60 Q116 100 108 142 M132 58 Q140 100 132 142" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round" opacity=".55"/>`;
const SPOTS = (c) => `<circle cx="84" cy="80" r="4" fill="${c}"/><circle cx="104" cy="74" r="4" fill="${c}"/><circle cx="124" cy="76" r="4" fill="${c}"/><circle cx="96" cy="96" r="4" fill="${c}"/><circle cx="118" cy="98" r="4" fill="${c}"/><circle cx="140" cy="92" r="4" fill="${c}"/>`;
SP2.milkfish = fishArt({ body: '#c9d3da', belly: '#f3f5f7', fin: '#8f9ca8', marks: '<path d="M60 96 Q110 76 190 92" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity=".7"/>', mc: 'none' });
SP2.tilapia = fishArt({ body: '#93a08a', belly: '#e6ead8', fin: '#d86a6a', marks: BARS('#5a6a52'), mc: 'none' });
SP2.mackerel = fishArt({ body: '#3f86a6', belly: '#e9f0f4', fin: '#2b5a74', marks: WAVES('#1d3a4a'), mc: 'none' });
SP2.tuna = fishArt({ body: '#2c4a7a', belly: '#c8d4e4', fin: '#1c3050', extra: '<path d="M44 92 L52 84 L56 96 L66 88 L66 100Z" fill="#f2d03a" stroke="none"/>' });
SP2.marlin = fishArt({ body: '#3a6aa8', belly: '#dce6f2', fin: '#22407c', extra: '<path d="M62 62 Q100 4 152 56 Q108 46 62 62Z" fill="#2a4a8c"/><path d="M196 96 L212 90 L200 106Z" fill="#6a7a8a"/>' });
SP2.mullet = fishArt({ body: '#8a9aa8', belly: '#f4f4f0', fin: '#66768a', marks: '<path d="M58 92 H186 M60 104 H180" fill="none" stroke="#b8c4cc" stroke-width="3" opacity=".8"/>', mc: 'none' });
SP2.cutlass = fishArt({ body: '#dfe6ea', belly: '#ffffff', fin: '#c0ccd4', marks: '<path d="M60 100 Q110 84 190 100" fill="none" stroke="#a8b6c0" stroke-width="3"/>', mc: 'none' });
SP2.bass = fishArt({ body: '#9ab0a0', belly: '#f2f4ee', fin: '#6a806c', marks: SPOTS('#2e3a32'), mc: 'none' });
SP2.carp = fishArt({ body: '#d6a85a', belly: '#f2dca4', fin: '#c8742a', extra: '<path d="M190 104 Q204 110 198 120 M186 110 Q196 120 190 128" fill="none"/>' });
SP2.koi = fishArt({ body: '#ffffff', belly: '#fffaf6', fin: '#ffd8c0', marks: '<path d="M70 80 Q96 62 124 74 Q110 98 78 98Z" fill="#e8402a" stroke="none"/><path d="M134 90 Q158 80 172 96 Q158 112 138 108Z" fill="#2b2b2b" stroke="none"/>', mc: 'none' });
SP2.clown = fishArt({ body: '#ff8a1c', belly: '#ff9e3a', fin: '#ff8a1c', marks: '<path d="M96 56 Q106 100 96 144 L112 144 Q122 100 112 56Z" fill="#ffffff"/><path d="M150 62 Q158 100 150 138 L162 136 Q170 100 162 64Z" fill="#ffffff"/>', mc: 'none' });
SP2.fighter = fishArt({ body: '#4a8ac8', belly: '#a8d0f0', fin: '#e8403a', marks: '<path d="M64 84 H176 M66 100 H180 M70 116 H172" fill="none" stroke="#e8403a" stroke-width="5" opacity=".75"/>', mc: 'none' });
SP2.chub = fishArt({ body: '#9ab8c4', belly: '#eaf2f4', fin: '#e8883a', marks: BARS('#3a86a6'), mc: 'none' });
SP2.seabream = fishArt({ body: '#ee7a7a', belly: '#fbd8d4', fin: '#e85a5a', marks: '<circle cx="90" cy="84" r="3" fill="#6aa8ff"/><circle cx="108" cy="78" r="3" fill="#6aa8ff"/><circle cx="126" cy="82" r="3" fill="#6aa8ff"/><circle cx="100" cy="96" r="3" fill="#6aa8ff"/>', mc: 'none' });
SP2.grouper = fishArt({ body: '#b8785a', belly: '#e8c8a8', fin: '#a05a3a', marks: SPOTS('#6a3a24'), mc: 'none' });

// 貝類:雙殼貝(扇形、圓形、不規則…)與螺
const shellFace = (y) => EYE(80, y, 6) + EYE(120, y, 6) + SMILE(100, y + 18, 9) + BLUSH(64, y + 14) + BLUSH(136, y + 14);
const RIBS = (c, n) => `<path d="${[...Array(n)].map((_, i) => { const x = 40 + i * (120 / (n - 1)); return `M100 160 L${x} 50`; }).join(' ')}" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" opacity=".6"/>`;
const RINGS = (c) => `<path d="M44 108 Q100 70 156 108 M36 126 Q100 82 164 126 M54 90 Q100 62 146 90" fill="none" stroke="${c}" stroke-width="3.5" opacity=".6"/>`;
const bivalve = (o) => ({
  regs: [['殼', o.path, o.shell], ['殼紋', o.deco, 'none'], ...(o.more || [])],
  extra: shellFace(o.fy || 108)
});
const FAN = '<path d="M20 150 Q20 50 100 40 Q180 50 180 150 Q100 176 20 150Z"/>';
SP2.oyster = bivalve({ path: '<path d="M30 130 Q18 70 70 50 Q110 28 152 54 Q192 90 170 140 Q130 178 70 170 Q36 160 30 130Z"/>', shell: '#b6ab98', deco: '<path d="M44 120 Q50 80 86 66 M62 150 Q60 100 100 78 M96 160 Q100 110 140 84 M130 156 Q144 120 166 108" fill="none" stroke="#8a806c" stroke-width="4" stroke-linecap="round"/>', more: [['殼邊', '<path d="M40 150 Q100 176 164 144 Q150 168 100 172 Q56 170 40 150Z"/>', '#e8e0d0']] });
SP2.clam = bivalve({ path: '<ellipse cx="100" cy="106" rx="78" ry="64"/>', shell: '#e0c9a0', deco: RINGS('#a8865a'), fy: 100 });
SP2.shijimi = bivalve({ path: '<ellipse cx="100" cy="108" rx="62" ry="58"/>', shell: '#8a7a62', deco: '<path d="M52 110 Q100 76 148 110 M58 130 Q100 94 142 130 M66 92 Q100 70 134 92" fill="none" stroke="#7a6e5c" stroke-width="3.5"/>', fy: 100 });
SP2.venus = bivalve({ path: '<path d="M24 140 Q26 66 100 56 Q174 66 176 140 Q100 168 24 140Z"/>', shell: '#d6c2a6', deco: '<path d="M100 150 L56 70 M100 150 L78 62 M100 150 L100 58 M100 150 L122 62 M100 150 L144 70" fill="none" stroke="#9a8264" stroke-width="3.5" opacity=".7"/>', more: [['斑紋', '<circle cx="60" cy="120" r="5"/><circle cx="140" cy="120" r="5"/><circle cx="100" cy="82" r="5"/>', '#8a6e50']], fy: 106 });
SP2.abalone = bivalve({ path: '<path d="M22 122 Q26 62 100 50 Q176 58 182 122 Q178 172 100 178 Q28 172 22 122Z"/>', shell: '#8a6a8e', deco: '<path d="M44 120 Q60 80 100 70 M60 150 Q80 100 130 90" fill="none" stroke="#b49abc" stroke-width="5" stroke-linecap="round" opacity=".7"/>', more: [['殼上的孔', '<circle cx="138" cy="66" r="5"/><circle cx="154" cy="78" r="5"/><circle cx="166" cy="94" r="5"/><circle cx="172" cy="112" r="5"/>', '#2b2530']], fy: 112 });
SP2.mussel = bivalve({ path: '<path d="M40 150 Q26 76 96 42 Q152 30 178 92 Q190 142 122 164 Q72 172 40 150Z"/>', shell: '#5a6f96', deco: '<path d="M60 140 Q56 90 100 62 M82 154 Q80 108 130 76 M110 160 Q116 120 158 96" fill="none" stroke="#56688a" stroke-width="4" stroke-linecap="round" opacity=".8"/>', fy: 108 });
SP2.scallop = bivalve({ path: '<path d="M100 30 Q30 40 22 140 Q100 178 178 140 Q170 40 100 30Z"/>', shell: '#f0a07a', deco: RIBS('#c8643c', 7), more: [['殼耳', '<path d="M64 36 L100 28 L136 36 L128 54 L72 54Z"/>', '#f6b896']], fy: 112 });
SP2.giantclam = bivalve({ path: '<path d="M20 140 Q14 100 30 80 Q36 50 60 48 Q80 30 100 40 Q120 30 140 48 Q164 50 170 80 Q186 100 180 140 Q100 174 20 140Z"/>', shell: '#e8dcc8', deco: '<path d="M100 150 Q64 100 60 52 M100 150 Q88 96 100 42 M100 150 Q112 96 140 52" fill="none" stroke="#b8a888" stroke-width="5" stroke-linecap="round"/>', more: [['彩色的邊', '<path d="M34 138 Q100 168 166 138 Q176 148 164 154 Q100 184 36 154 Q24 148 34 138Z"/>', '#2a9ad8']], fy: 104 });
// 螺
const snail = (o) => ({
  regs: [
    ['腳', '<ellipse cx="100" cy="168" rx="76" ry="20"/>', o.foot],
    ['頭', '<ellipse cx="158" cy="132" rx="30" ry="28"/>', o.foot],
    ['觸角', '<path d="M154 108 L158 78 M172 112 L190 88" fill="none" stroke="' + o.foot + '" stroke-width="7" stroke-linecap="round"/>', 'none'],
    ['殼', o.cone ? '<path d="M24 152 Q30 76 96 56 L110 18 L124 58 Q178 78 176 136 Q150 172 90 168 Q38 164 24 152Z"/>' : '<circle cx="88" cy="106" r="66"/>', o.shell],
    ['殼紋', o.cone ? '<path d="M44 130 Q96 112 150 130 M52 104 Q100 88 146 104 M70 80 Q104 68 128 80" fill="none" stroke="' + o.line + '" stroke-width="5" stroke-linecap="round"/><path d="M96 56 L108 26 M126 70 L142 54 M156 92 L176 84" fill="none" stroke="' + o.line + '" stroke-width="6" stroke-linecap="round"/>' : '<path d="M88 106 m0 0 a10 10 0 1 1 10 10 a22 22 0 1 1 -22 -22 a36 36 0 1 1 36 36 a50 50 0 1 1 -50 -50" fill="none" stroke="' + o.line + '" stroke-width="5" stroke-linecap="round"/>', 'none'],
    ...(o.more || [])],
  extra: EYE(166, 126, 5) + SMILE(160, 142, 7) + BLUSH(148, 140)
});
SP2.fieldsnail = snail({ foot: '#9a8a6a', shell: '#6a5a3a', line: '#a8946a' });
SP2.conch = snail({ foot: '#f2c8b0', shell: '#f6dcc0', line: '#d88a5a', cone: true });
SP2.turban = snail({ foot: '#8aa090', shell: '#7a9a6a', line: '#4a6a3a', more: [['突起', '<circle cx="46" cy="96" r="5"/><circle cx="60" cy="58" r="5"/><circle cx="96" cy="42" r="5"/><circle cx="132" cy="62" r="5"/>', '#e8dcc0']] });

// 常見的鳥
const legsY = (c) => `<path d="M88 168 V190 M110 168 V190 M78 192 H98 M100 192 H120" stroke="${c}"/>`;
const HOOK = '<path d="M174 74 L196 82 Q190 98 174 94Z"/>', FORK = '<path d="M52 128 L2 160 L16 128 L2 106 L48 108Z"/>';
SP2.whiteeye = birdArt({ body: '#9ac85a', belly: '#f2f0d8', wing: '#7aa83e', head: '#9ac85a', bc: '#6a6a50', more: [['白眼圈', '<circle cx="152" cy="72" r="13"/>', '#ffffff']] });
SP2.blackbulbul = birdArt({ body: '#3a3a42', belly: '#4a4a52', wing: '#2b2b32', head: '#3a3a42', bc: '#e8403a', legs: legsY('#e8403a'), more: [['冠羽', '<path d="M124 54 Q120 22 152 36 Q140 40 142 56Z"/>', '#3a3a42']] });
SP2.dove = birdArt({ body: '#b89a82', belly: '#e6d4c4', wing: '#9a7e66', head: '#c8aa96', bc: '#4a3a30', more: [['頸環', '<path d="M104 100 Q126 92 146 108 Q124 124 104 116Z"/>', '#3a3a3a'], ['珍珠斑', '<circle cx="112" cy="102" r="3.5"/><circle cx="126" cy="100" r="3.5"/><circle cx="118" cy="112" r="3.5"/><circle cx="134" cy="108" r="3.5"/>', '#ffffff']], legs: legsY('#e8788a') });
SP2.pigeon = birdArt({ body: '#8a96a8', belly: '#a8b2c0', wing: '#6a7688', head: '#7a8698', bc: '#e8a8a0', legs: legsY('#e8788a'), more: [['頸部閃光', '<path d="M108 98 Q128 90 146 106 Q126 120 108 114Z"/>', '#58b8a0'], ['翅膀橫紋', '<path d="M74 114 Q96 104 114 114 L112 120 Q94 112 76 122Z"/>', '#4a5668']] });
SP2.myna = birdArt({ body: '#2f2f36', belly: '#3a3a42', wing: '#26262c', head: '#2f2f36', bc: '#ffcc33', legs: legsY('#ffcc33'), more: [['白翅斑', '<path d="M72 116 Q94 106 112 116 Q94 128 72 124Z"/>', '#ffffff'], ['額頭羽', '<path d="M170 56 Q176 38 158 44Z"/>', '#2f2f36']] });
SP2.drongo = birdArt({ body: '#26262e', belly: '#2e2e38', wing: '#1e1e26', head: '#26262e', bc: '#555560', tail: FORK, tc: '#1e1e26', legs: legsY('#333') });
SP2.nightHeron = birdArt({ body: '#8a9aa8', belly: '#e8ecee', wing: '#6a7a88', head: '#2c3a48', bc: '#2b2b2b', legs: legsY('#e8c23a'), more: [['白羽', '<path d="M112 52 Q90 46 80 60 Q100 58 114 68Z"/>', '#ffffff']] });
SP2.moorhen = birdArt({ body: '#3a4252', belly: '#4a5262', wing: '#2e3644', head: '#2a3040', bc: '#ffd23a', legs: legsY('#b8d84a'), more: [['紅額', '<path d="M164 54 Q176 52 178 66 Q168 70 160 66Z"/>', '#e8403a'], ['白線', '<path d="M62 134 Q88 128 112 132 L112 138 Q88 136 62 142Z"/>', '#ffffff']] });
SP2.mandarin = birdArt({ body: '#e8883a', belly: '#ffffff', wing: '#2a4a8a', head: '#2f8a6a', bc: '#e8403a', legs: legsY('#f2a23a'), more: [['白眉', '<path d="M136 62 Q160 54 176 70 L172 74 Q156 62 136 68Z"/>', '#ffffff'], ['橘羽', '<path d="M116 70 Q104 58 92 78 Q110 80 120 86Z"/>', '#f2a23a']] });
SP2.kite = birdArt({ body: '#6a4a32', belly: '#8a6a4a', wing: '#4a3222', head: '#7a5a3e', bc: '#f2c23a', beak: HOOK, tail: FORK, tc: '#4a3222', legs: legsY('#f2c23a') });
SP2.serpentEagle = birdArt({ body: '#7a5a3a', belly: '#d8c4a6', wing: '#5a3e26', head: '#6a4a30', bc: '#f2c23a', beak: HOOK, legs: legsY('#f2c23a'), more: [['腹部斑點', '<circle cx="96" cy="140" r="3.5"/><circle cx="110" cy="132" r="3.5"/><circle cx="118" cy="146" r="3.5"/><circle cx="100" cy="152" r="3.5"/>', '#5a3a22'], ['黑白冠羽', '<path d="M122 52 Q112 20 146 34 Q134 38 134 54Z"/><path d="M108 56 Q94 38 126 40Z"/>', '#2b2b2b']] });
SP2.cormorant = birdArt({ body: '#26303a', belly: '#303a44', wing: '#1e2830', head: '#26303a', bc: '#c8a850', beak: HOOK, legs: legsY('#333'), more: [['黃臉', '<ellipse cx="160" cy="86" rx="14" ry="9"/>', '#f2c23a'], ['白臉頰', '<ellipse cx="140" cy="94" rx="10" ry="7"/>', '#ffffff']] });
SP2.bambooPartridge = birdArt({ body: '#8a7050', belly: '#8a98a8', wing: '#6a5238', head: '#8a98a8', bc: '#6a5a4a', legs: legsY('#c86a4a'), more: [['白眉', '<path d="M126 66 H162 V72 H126Z"/>', '#ffffff'], ['背上花紋', '<circle cx="76" cy="108" r="4"/><circle cx="94" cy="100" r="4"/><circle cx="112" cy="106" r="4"/>', '#4a3a2a']] });
SP2.chicken = birdArt({ body: '#f2f0ea', belly: '#ffffff', wing: '#e8e0d0', head: '#f2f0ea', bc: '#f2a23a', legs: legsY('#f2a23a'), tail: '<path d="M52 128 L18 76 L36 108 L30 66 L52 106Z"/>', tc: '#d8cdb8', more: [['雞冠', '<path d="M128 48 Q134 24 146 40 Q152 22 160 42 Q168 30 170 52 Q150 60 128 56Z"/>', '#e8403a'], ['肉垂', '<ellipse cx="170" cy="106" rx="8" ry="12"/>', '#e8403a']] });
SP2.goose = birdArt({ body: '#ffffff', belly: '#ffffff', wing: '#eef0f2', head: '#ffffff', bc: '#f2a23a', legs: legsY('#f2a23a'), more: [['橘色凸起', '<ellipse cx="174" cy="66" rx="9" ry="7"/>', '#f2a23a']] });
SP2.turkey = birdArt({ body: '#6a4a32', belly: '#8a6a4a', wing: '#4a3222', head: '#6aa8d8', bc: '#e8a23a', legs: legsY('#e8788a'), tail: '<path d="M52 132 L-4 170 L2 102 L22 138 L18 78 L52 108Z"/>', tc: '#8a5a3a', more: [['紅肉垂', '<ellipse cx="172" cy="104" rx="8" ry="14"/>', '#e8403a']] });
SP2.woodpecker = birdArt({ body: '#6a6a68', belly: '#e8e4da', wing: '#3a3a3a', head: '#7a7a78', bc: '#3a3a3a', beak: '<path d="M174 76 L208 84 L174 92Z"/>', legs: legsY('#555'), more: [['白斑', '<circle cx="80" cy="114" r="4"/><circle cx="98" cy="106" r="4"/><circle cx="116" cy="114" r="4"/>', '#ffffff']] });
SP2.mallard = birdArt({ body: '#8a7a6a', belly: '#d8d0c4', wing: '#6a5e50', head: '#1f8a5a', bc: '#ffd23a', beak: '<path d="M174 78 L208 84 Q208 96 174 94Z"/>', legs: legsY('#f2a23a'), more: [['白頸圈', '<path d="M116 100 Q138 112 152 100 L152 108 Q138 118 116 108Z"/>', '#ffffff']] });

Object.keys(SP2).forEach(k => { FRIEND_ART[k] = SP2[k]; });
