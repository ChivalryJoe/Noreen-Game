'use strict';
/* ===== 所有動植物的角色圖(原創可愛風格,SVG)=====
   每種生物:regs = 可上色區塊 [名稱, 圖形, 預設顏色],extra = 眼睛、嘴巴等線條。
   同一份資料同時給「角色小圖」和「明信片上色」使用。
   畫法原則:保留真實生物最有辨識度的特徵(顏色、斑紋、形狀),身體圓圓的、眼睛大大的。 */

const BLUSH = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="6" fill="#ff9db1" stroke="none" opacity=".7"/>`;
const SMILE = (x, y, w = 10) => `<path d="M${x - w} ${y} Q${x} ${y + w * .9} ${x + w} ${y}"/>`;

// 原本 6 位的預設顏色(依 art.js 裡 regs 的順序)
const ART_FILL = {
  mochi: ['#9b7653', '#ead9b8', '#a87a4f', '#f6ead2', '#8a4f2a', '#3a3a3a', '#ffcf5c'],
  biscuit: ['#f7b6c8', '#fbd0dc', '#f7b6c8', '#ff6f91', '#fde3ea'],
  dot: ['#ecd2a8', '#f4a98a', '#f4a98a', '#e53935'],
  tide: ['#c97c4a', '#c97c4a', '#ff8a5c'],
  pen: ['#b99a73', '#66bb6a', '#66bb6a', '#aed581', '#8d6e63'],
  mud: ['#8fb3a8', '#6f8f86', '#a9a98c', '#8fb3a8']
};

/* ----- 鳥類共用骨架(臉朝右,頭圓圓、身體胖胖) ----- */
const birdArt = o => ({
  regs: [
    ['尾巴', o.tail || '<path d="M52 128 L8 152 L14 112 L48 108Z"/>', o.tc || o.body],
    ['身體', '<ellipse cx="96" cy="124" rx="60" ry="46"/>', o.body],
    ['肚子', '<ellipse cx="106" cy="140" rx="38" ry="27"/>', o.belly],
    ['翅膀', '<path d="M60 110 Q96 82 134 122 Q98 156 60 132Z"/>', o.wing],
    ['頭', '<circle cx="142" cy="78" r="36"/>', o.head],
    ...(o.more || []),
    ['嘴巴', o.beak || '<path d="M174 76 L200 86 L174 96Z"/>', o.bc]],
  extra: (o.legs || '<path d="M88 168 V190 M110 168 V190 M78 192 H98 M100 192 H120"/>') + EYE(152, 72) + BLUSH(158, 92) + SMILE(150, 96, 6) + (o.extra || '')
});

const SPECIES = {
  /* 台灣藍鵲:黑頭、藍身、紅嘴紅腳、白尖的長尾巴 */
  lanque: birdArt({
    body: '#3f6fd1', belly: '#7fa0ea', wing: '#2c55b5', head: '#2b2b38', bc: '#e53935',
    tail: '<path d="M52 126 L2 176 L16 124 L4 98 L50 108Z"/>', tc: '#3f6fd1',
    more: [['尾巴尖', '<path d="M2 176 L16 124 L24 152Z"/>', '#ffffff']],
    legs: '<path d="M88 168 V190 M110 168 V190" stroke="#e53935"/><path d="M78 192 H98 M100 192 H120" stroke="#e53935"/>'
  }),
  /* 白頭翁:黑頭、後腦有一塊白、橄欖灰身體 */
  bulbul: birdArt({
    body: '#8f9a7a', belly: '#e9e9de', wing: '#6e7a5a', head: '#2b2b2b', bc: '#333333', beak: '<path d="M174 78 L196 86 L174 94Z"/>',
    more: [['白斑', '<path d="M112 66 Q116 42 140 40 Q126 54 126 74Z"/>', '#ffffff'], ['耳羽', '<ellipse cx="138" cy="92" rx="10" ry="7"/>', '#f2f2f2']]
  }),
  /* 燕子:深藍背、橘紅喉嚨、奶油肚子、剪刀尾 */
  swallow: birdArt({
    body: '#2a3b86', belly: '#f7ebd4', wing: '#1f2d6b', head: '#2a3b86', bc: '#3a3a3a', beak: '<path d="M174 80 L192 86 L174 92Z"/>',
    tail: '<path d="M52 130 L4 180 L26 134 L4 100 L50 108Z"/>',
    more: [['喉嚨', '<ellipse cx="160" cy="98" rx="14" ry="9"/>', '#e8742c']]
  }),
  /* 五色鳥:綠身體,紅、黃、藍、黑的頭,粗粗的嘴 */
  barbet: birdArt({
    body: '#6cc24a', belly: '#a6dd7a', wing: '#4aa63a', head: '#6cc24a', bc: '#f3e6c4',
    beak: '<path d="M172 68 L200 80 L172 98Z"/>',
    more: [['紅額頭', '<path d="M116 62 Q138 36 166 52 Q144 52 126 72Z"/>', '#e53935'], ['藍臉頰', '<ellipse cx="130" cy="86" rx="10" ry="8"/>', '#29a3e0'], ['黃喉嚨', '<ellipse cx="156" cy="102" rx="14" ry="8"/>', '#ffd54a']]
  }),
  /* 黑冠麻鷺:褐色身體、頭頂黑色羽冠 */
  heron: birdArt({
    body: '#9a6b3f', belly: '#dcc08e', wing: '#7a4f2a', head: '#8a5a30', bc: '#cfc35a',
    beak: '<path d="M174 78 L206 84 L174 94Z"/>',
    more: [['黑羽冠', '<path d="M114 58 Q126 22 158 38 Q138 44 132 64Z"/>', '#2b2b2b']]
  }),
  /* 翠鳥:藍背、橘肚子、又長又直的嘴 */
  kingfisher: birdArt({
    body: '#2fa4d6', belly: '#ff9a3d', wing: '#1b7fb0', head: '#2fa4d6', bc: '#2b2b2b',
    beak: '<path d="M174 74 L208 82 L174 90Z"/>', tail: '<path d="M52 128 L18 146 L22 116 L48 110Z"/>',
    more: [['橘臉頰', '<ellipse cx="132" cy="90" rx="10" ry="7"/>', '#ff9a3d']],
    legs: '<path d="M88 168 V186 M110 168 V186" stroke="#e53935"/>'
  }),
  /* 海鷗:白身體、灰翅膀、黃嘴 */
  gull: birdArt({
    body: '#ffffff', belly: '#ffffff', wing: '#b5c0cb', head: '#ffffff', bc: '#ffc21a',
    legs: '<path d="M88 168 V190 M110 168 V190 M78 192 H98 M100 192 H120" stroke="#ff9a3d"/>',
    more: [['翅尖', '<path d="M60 132 Q76 150 100 152 Q86 140 82 124Z"/>', '#4a5560']]
  }),
  /* 鴨子:胖胖的,扁扁的橘色嘴,橘色蹼 */
  duck: birdArt({
    body: '#fffdf0', belly: '#fff3c0', wing: '#f1e6b4', head: '#fffdf0', bc: '#ff9a1a',
    beak: '<path d="M170 80 Q208 76 206 92 Q190 100 170 94Z"/>', tail: '<path d="M52 122 L16 112 L30 134 L50 138Z"/>',
    legs: '<path d="M88 168 V186 M110 168 V186" stroke="#ff9a1a"/><path d="M74 190 Q92 180 104 192 Z M98 190 Q116 180 128 192 Z" stroke="#ff9a1a"/>'
  }),

  /* 領角鴞:正面,圓圓大眼睛、兩撮耳羽、褐色身體 */
  owl: {
    regs: [
      ['翅膀', '<path d="M44 100 Q28 140 50 178 Q64 142 62 104Z"/><path d="M156 100 Q172 140 150 178 Q136 142 138 104Z"/>', '#8a5f3a'],
      ['身體', '<ellipse cx="100" cy="126" rx="56" ry="62"/>', '#a67c52'],
      ['肚子', '<ellipse cx="100" cy="142" rx="34" ry="42"/>', '#efe0c4'],
      ['左耳羽', '<path d="M54 60 L60 16 L90 46Z"/>', '#a67c52'],
      ['右耳羽', '<path d="M146 60 L140 16 L110 46Z"/>', '#a67c52'],
      ['臉盤', '<ellipse cx="100" cy="76" rx="52" ry="40"/>', '#d9b98a'],
      ['眼圈', '<circle cx="76" cy="76" r="22"/><circle cx="124" cy="76" r="22"/>', '#fff2cf'],
      ['嘴巴', '<path d="M100 84 L91 100 L109 100Z"/>', '#f2a93b']],
    extra: EYE(76, 76, 12) + EYE(124, 76, 12) + BLUSH(58, 98) + BLUSH(142, 98) + '<path d="M84 150 H96 M104 150 H116 M88 164 H112"/><path d="M84 186 V196 M116 186 V196"/>'
  },

  /* 蝙蝠:張開的翅膀、尖尖的大耳朵 */
  bat: {
    regs: [
      ['左翅膀', '<path d="M76 92 Q36 50 4 76 Q18 92 10 118 Q30 110 42 132 Q58 112 80 128Z"/>', '#8a6a4a'],
      ['右翅膀', '<path d="M124 92 Q164 50 196 76 Q182 92 190 118 Q170 110 158 132 Q142 112 120 128Z"/>', '#8a6a4a'],
      ['身體', '<ellipse cx="100" cy="124" rx="26" ry="40"/>', '#a07c58'],
      ['左耳朵', '<path d="M76 62 L72 24 L98 48Z"/>', '#a07c58'],
      ['右耳朵', '<path d="M124 62 L128 24 L102 48Z"/>', '#a07c58'],
      ['頭', '<circle cx="100" cy="78" r="30"/>', '#a07c58'],
      ['口鼻', '<ellipse cx="100" cy="90" rx="14" ry="10"/>', '#e8b9a0']],
    extra: EYE(86, 74, 5.5) + EYE(114, 74, 5.5) + BLUSH(76, 90) + BLUSH(124, 90) + '<path d="M94 96 Q100 102 106 96"/><path d="M96 98 L98 104 M104 98 L102 104" stroke-width="2"/><path d="M92 128 Q100 138 108 128"/>'
  },

  /* 大貓熊:黑耳朵、黑眼圈、黑手腳,手上抱著竹子 */
  panda: {
    regs: [
      ['身體', '<ellipse cx="100" cy="146" rx="56" ry="46"/>', '#ffffff'],
      ['黑手臂', '<ellipse cx="50" cy="142" rx="16" ry="30" transform="rotate(14 50 142)"/><ellipse cx="150" cy="142" rx="16" ry="30" transform="rotate(-14 150 142)"/>', '#2b2b2b'],
      ['黑腳', '<ellipse cx="70" cy="186" rx="18" ry="11"/><ellipse cx="130" cy="186" rx="18" ry="11"/>', '#2b2b2b'],
      ['竹子', '<rect x="128" y="112" width="11" height="74" rx="4"/>', '#7cc45a'],
      ['耳朵', '<circle cx="56" cy="52" r="17"/><circle cx="144" cy="52" r="17"/>', '#2b2b2b'],
      ['頭', '<circle cx="100" cy="86" r="46"/>', '#ffffff'],
      ['黑眼圈', '<ellipse cx="76" cy="84" rx="12" ry="16" transform="rotate(20 76 84)"/><ellipse cx="124" cy="84" rx="12" ry="16" transform="rotate(-20 124 84)"/>', '#2b2b2b'],
      ['鼻子', '<ellipse cx="100" cy="102" rx="8" ry="6"/>', '#2b2b2b']],
    extra: '<circle cx="78" cy="82" r="4" fill="#fff" stroke="none"/><circle cx="122" cy="82" r="4" fill="#fff" stroke="none"/><circle cx="79" cy="81" r="1.6" fill="#333" stroke="none"/><circle cx="121" cy="81" r="1.6" fill="#333" stroke="none"/>' + SMILE(100, 112, 9) + BLUSH(62, 108) + BLUSH(138, 108)
  },

  /* 白鼻心:臉上有一條白線從頭頂連到鼻子,長尾巴 */
  civet: {
    regs: [
      ['尾巴', '<path d="M146 158 Q204 140 194 76 Q176 100 156 124Z"/>', '#4a4036'],
      ['身體', '<ellipse cx="100" cy="148" rx="52" ry="40"/>', '#8c7b66'],
      ['腳', '<ellipse cx="72" cy="186" rx="14" ry="9"/><ellipse cx="128" cy="186" rx="14" ry="9"/>', '#3b332b'],
      ['耳朵', '<ellipse cx="62" cy="52" rx="14" ry="17"/><ellipse cx="138" cy="52" rx="14" ry="17"/>', '#3b332b'],
      ['頭', '<circle cx="100" cy="88" r="42"/>', '#5a4d40'],
      ['白線', '<path d="M92 50 Q100 40 108 50 L107 102 Q100 108 93 102Z"/>', '#ffffff'],
      ['白眉', '<ellipse cx="68" cy="76" rx="9" ry="6"/><ellipse cx="132" cy="76" rx="9" ry="6"/>', '#ffffff'],
      ['鼻子', '<ellipse cx="100" cy="100" rx="7" ry="5"/>', '#222222']],
    extra: EYE(80, 88, 5) + EYE(120, 88, 5) + SMILE(100, 108, 8) + BLUSH(66, 100) + BLUSH(134, 100)
  },

  /* 貓:橘色虎斑、尖耳朵、長鬍鬚 */
  cat: {
    regs: [
      ['尾巴', '<path d="M146 164 Q198 156 192 100 Q172 126 148 136Z"/>', '#f0a050'],
      ['身體', '<ellipse cx="100" cy="148" rx="52" ry="40"/>', '#f0a050'],
      ['肚子', '<ellipse cx="100" cy="158" rx="30" ry="26"/>', '#fff3de'],
      ['腳', '<ellipse cx="72" cy="186" rx="15" ry="9"/><ellipse cx="128" cy="186" rx="15" ry="9"/>', '#fff3de'],
      ['左耳', '<path d="M56 64 L52 22 L90 46Z"/>', '#f0a050'],
      ['右耳', '<path d="M144 64 L148 22 L110 46Z"/>', '#f0a050'],
      ['頭', '<ellipse cx="100" cy="90" rx="48" ry="42"/>', '#f0a050'],
      ['口鼻', '<ellipse cx="100" cy="106" rx="16" ry="11"/>', '#fff3de']],
    extra: EYE(78, 86, 6) + EYE(122, 86, 6) + '<path d="M100 54 V68 M86 58 L88 70 M114 58 L112 70" stroke="#b86a22"/><path d="M95 98 H105 L100 104Z" fill="#ff9db1"/><path d="M100 104 Q94 112 88 108 M100 104 Q106 112 112 108"/><path d="M60 100 L36 94 M60 108 L36 112 M140 100 L164 94 M140 108 L164 112" stroke-width="2"/><path d="M62 150 Q76 140 90 152 M110 152 Q124 140 138 150" stroke="#b86a22"/>'
  },

  /* 牛:黑白斑塊、短短的角、粉紅色大鼻子 */
  cow: {
    regs: [
      ['尾巴', '<path d="M158 130 Q190 140 184 176 Q172 150 156 146Z"/>', '#3a3030'],
      ['身體', '<ellipse cx="100" cy="146" rx="62" ry="46"/>', '#ffffff'],
      ['斑塊', '<path d="M56 114 Q84 100 92 130 Q72 152 50 142Z"/><path d="M124 140 Q152 124 158 152 Q142 172 122 162Z"/>', '#3a3030'],
      ['腳', '<rect x="60" y="172" width="22" height="24" rx="8"/><rect x="118" y="172" width="22" height="24" rx="8"/>', '#ffffff'],
      ['角', '<path d="M58 54 Q38 36 52 22 Q62 40 74 48Z"/><path d="M142 54 Q162 36 148 22 Q138 40 126 48Z"/>', '#f3e6c4'],
      ['耳朵', '<ellipse cx="40" cy="74" rx="20" ry="11" transform="rotate(-20 40 74)"/><ellipse cx="160" cy="74" rx="20" ry="11" transform="rotate(20 160 74)"/>', '#ffffff'],
      ['頭', '<ellipse cx="100" cy="82" rx="42" ry="38"/>', '#ffffff'],
      ['頭斑', '<ellipse cx="74" cy="64" rx="15" ry="12"/>', '#3a3030'],
      ['鼻口', '<ellipse cx="100" cy="102" rx="27" ry="17"/>', '#ffb3c1']],
    extra: EYE(80, 80, 5.5) + EYE(120, 80, 5.5) + '<ellipse cx="90" cy="102" rx="3.5" ry="5" fill="#c9667a" stroke="none"/><ellipse cx="110" cy="102" rx="3.5" ry="5" fill="#c9667a" stroke="none"/>' + BLUSH(66, 94) + BLUSH(134, 94)
  },

  /* 山羌:小小的鹿,褐色,短短的角,大耳朵,白色的短尾巴 */
  muntjac: {
    regs: [
      ['尾巴', '<ellipse cx="38" cy="116" rx="13" ry="10"/>', '#ffffff'],
      ['身體', '<ellipse cx="96" cy="130" rx="56" ry="36"/>', '#b9753a'],
      ['腳', '<rect x="62" y="150" width="13" height="44" rx="6"/><rect x="118" y="150" width="13" height="44" rx="6"/>', '#8b5a2b'],
      ['脖子', '<path d="M116 114 L134 62 L164 72 L148 128Z"/>', '#b9753a'],
      ['大耳朵', '<ellipse cx="128" cy="44" rx="10" ry="17" transform="rotate(-30 128 44)"/>', '#c98a4a'],
      ['短角', '<path d="M146 42 L144 14 L156 40Z"/>', '#6b4a2a'],
      ['頭', '<ellipse cx="152" cy="64" rx="28" ry="24"/>', '#c98a4a'],
      ['鼻子', '<ellipse cx="178" cy="70" rx="9" ry="7"/>', '#3a2a2a']],
    extra: EYE(158, 58, 5) + BLUSH(150, 78) + SMILE(164, 82, 6) + '<path d="M70 124 Q96 116 122 126" stroke="#8b5a2b"/>'
  },

  /* 翠玉白菜:白色的菜幫、翠綠的菜葉,葉子上停著一隻小蟲 */
  cabbage: {
    regs: [
      ['底座', '<ellipse cx="100" cy="184" rx="54" ry="12"/>', '#c9b38a'],
      ['菜幫', '<path d="M70 178 Q54 112 82 72 L118 72 Q146 112 130 178Z"/>', '#f5f5e0'],
      ['左葉', '<path d="M70 178 Q20 142 34 84 Q34 54 70 40 Q64 106 88 152Z"/>', '#4cc67d'],
      ['右葉', '<path d="M130 178 Q180 142 166 84 Q166 54 130 40 Q136 106 112 152Z"/>', '#4cc67d'],
      ['中心葉', '<path d="M84 72 Q100 18 116 72 Q100 82 84 72Z"/>', '#86e3a6'],
      ['小蟲', '<ellipse cx="146" cy="52" rx="13" ry="7"/>', '#f0c060']],
    extra: EYE(88, 122, 5) + EYE(112, 122, 5) + SMILE(100, 138, 9) + BLUSH(78, 136) + BLUSH(122, 136) + '<path d="M136 58 L130 70 M148 58 L152 70 M158 50 L168 44"/><path d="M100 150 V176" stroke-width="2"/>'
  },

  /* 白鷺鷥:全身雪白、細細的長脖子、黑嘴、黑腳、黃腳趾(小白鷺) */
  egret: {
    regs: [
      ['尾巴', '<path d="M52 134 L8 152 L22 120Z"/>', '#ffffff'],
      ['身體', '<ellipse cx="92" cy="130" rx="52" ry="34"/>', '#ffffff'],
      ['翅膀', '<path d="M52 120 Q92 98 128 124 Q92 150 52 136Z"/>', '#eef2f4'],
      ['長脖子', '<path d="M118 114 Q152 98 140 62 L160 56 Q180 102 140 130Z"/>', '#ffffff'],
      ['飾羽', '<path d="M140 32 Q122 18 108 30 Q126 30 136 42Z"/>', '#ffffff'],
      ['頭', '<circle cx="152" cy="44" r="23"/>', '#ffffff'],
      ['嘴巴', '<path d="M170 40 L206 48 L170 54Z"/>', '#2f2f33'],
      ['腳', '<rect x="76" y="160" width="6" height="34"/><rect x="102" y="160" width="6" height="34"/>', '#3a3a3a']],
    extra: EYE(158, 40, 4.5) + BLUSH(160, 58) + '<path d="M66 194 H88 M96 194 H118" stroke="#e8b61c" stroke-width="5"/>'
  },

  /* 螢火蟲:黑色身體、橘紅色的胸、屁股會發光 */
  firefly: {
    regs: [
      ['光暈', '<circle cx="100" cy="170" r="30"/>', '#fff9c4'],
      ['翅膀', '<path d="M62 100 Q22 112 24 160 Q62 170 94 124Z"/><path d="M138 100 Q178 112 176 160 Q138 170 106 124Z"/>', '#6a5340'],
      ['身體', '<ellipse cx="100" cy="126" rx="38" ry="44"/>', '#4b3a2a'],
      ['發光尾', '<ellipse cx="100" cy="168" rx="26" ry="18"/>', '#fff176'],
      ['胸', '<ellipse cx="100" cy="82" rx="30" ry="17"/>', '#ff9a3d'],
      ['頭', '<circle cx="100" cy="52" r="26"/>', '#3b2e24']],
    extra: EYE(90, 52, 5.5) + EYE(110, 52, 5.5) + SMILE(100, 64, 7) + BLUSH(80, 62) + BLUSH(120, 62) + '<path d="M88 30 Q76 10 62 14 M112 30 Q124 10 138 14"/><path d="M52 186 L38 196 M148 186 L162 196 M100 192 V200"/>'
  },

  /* 寄居蟹:背著一個螺旋殼的小橘蟹 */
  hermit: {
    regs: [
      ['身體', '<ellipse cx="146" cy="158" rx="40" ry="26"/>', '#ff8a5c'],
      ['大螯', '<ellipse cx="184" cy="122" rx="15" ry="12"/>', '#ff8a5c'],
      ['貝殼', '<path d="M26 150 Q16 80 88 68 Q158 64 164 128 Q166 176 108 182 Q56 184 26 150Z"/>', '#f6d6b0'],
      ['螺旋', '<path d="M64 132 Q70 100 100 104 Q124 110 118 134 Q100 148 82 140Z"/>', '#e8a96f']],
    extra: '<path d="M146 134 V114 M166 138 V116 M170 126 L180 122"/>' + EYE(146, 110, 5.5) + EYE(166, 112, 5.5) + SMILE(152, 160, 8) + BLUSH(132, 164) + '<path d="M120 178 L112 194 M140 182 L136 198 M162 182 L168 198"/>'
  },

  /* 蝴蝶:大大的翅膀、翅膀上有圓點 */
  butterfly: {
    regs: [
      ['左上翅', '<path d="M96 100 Q60 16 20 38 Q4 90 58 116Z"/>', '#ffb454'],
      ['右上翅', '<path d="M104 100 Q140 16 180 38 Q196 90 142 116Z"/>', '#ffb454'],
      ['左下翅', '<path d="M96 108 Q40 112 36 160 Q76 184 98 132Z"/>', '#ffd36e'],
      ['右下翅', '<path d="M104 108 Q160 112 164 160 Q124 184 102 132Z"/>', '#ffd36e'],
      ['身體', '<ellipse cx="100" cy="116" rx="9" ry="50"/>', '#4a3a2a'],
      ['頭', '<circle cx="100" cy="62" r="16"/>', '#4a3a2a'],
      ['翅膀圓點', '<circle cx="46" cy="64" r="9"/><circle cx="154" cy="64" r="9"/><circle cx="64" cy="150" r="7"/><circle cx="136" cy="150" r="7"/>', '#ffffff']],
    extra: '<path d="M94 48 Q82 22 66 20 M106 48 Q118 22 134 20"/>' + EYE(94, 60, 3.6) + EYE(106, 60, 3.6) + SMILE(100, 70, 4)
  },

  /* 綠蠵龜:綠色的龜殼、像船槳的鰭 */
  turtle: {
    regs: [
      ['後鰭', '<path d="M50 150 Q14 168 22 190 Q54 188 68 166Z"/>', '#7aa66a'],
      ['前鰭', '<path d="M118 140 Q152 174 130 192 Q104 176 98 150Z"/>', '#7aa66a'],
      ['脖子', '<path d="M128 112 L160 98 L166 128 L130 132Z"/>', '#8cb878'],
      ['龜殼', '<path d="M28 134 Q38 62 100 58 Q162 62 172 134 Q100 160 28 134Z"/>', '#7b9a3c'],
      ['殼紋', '<path d="M58 114 L82 90 L116 90 L142 114 L118 130 L84 130Z"/>', '#a8c85e'],
      ['頭', '<ellipse cx="170" cy="104" rx="26" ry="22"/>', '#8cb878']],
    extra: EYE(176, 98, 5) + SMILE(176, 112, 7) + BLUSH(160, 112) + '<path d="M82 90 L72 70 M116 90 L128 70 M100 90 V62" stroke-width="2"/>'
  }
};

// 登記角色圖:原本 6 位保留 art.js 的線稿,補上預設顏色;新的角色用 SPECIES
Object.keys(SPECIES).forEach(k => { FRIEND_ART[k] = SPECIES[k]; });

// 角色圖的內容(不含外層 svg):預設顏色 + 線條
// 朋友圖的檔案:有全彩繪本風(FRIEND_COLOR)就用,再來是 B 扁平貼紙風(FRIEND_IMG),都沒有回傳空字串。路徑會隨郵票存進明信片存檔,不要改名或刪圖
const friendSrc = id => FRIEND_COLOR.has(id) ? `img/friends/${id}.webp` : FRIEND_IMG.has(id) ? `img/friends/${id}.svg` : '';
// 放進 SVG 裡的朋友(找不同的風景、明信片郵票):有新圖就用新圖,座標和 iconInner 一樣(約 -14 -12 238 224)
function friendInner(id) {
  return friendSrc(id) ? `<image href="${friendSrc(id)}" x="-14" y="-12" width="238" height="224" preserveAspectRatio="xMidYMid meet"/>` : iconInner(id);
}
function iconInner(id) {
  const A = FRIEND_ART[id]; if (!A) return '';
  const fills = ART_FILL[id] || [];
  return `<g stroke="#4a3826" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${A.regs.map(([n, s, f], i) => `<g fill="${f || fills[i] || '#ffffff'}">${s}</g>`).join('')}</g>` +
    `<g fill="none" stroke="#4a3826" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${A.extra}</g>`;
}
// 動植物的圖:有新圖(friendSrc)就用新圖;其餘、或新圖載不到時,用原本畫的可愛角色
// (原本的線稿 FRIEND_ART 保留給明信片著色用)
// FRIEND_COLOR、FRIEND_IMG:有新圖的朋友,寫在 artindex.js(tools/art_index.py 自動產生)
function faceArt(id, px) {
  if (!FRIEND_ART[id]) return FRIENDS[id] ? emFor(FRIENDS[id].e, FRIENDS[id].n) : '';
  return `<svg viewBox="-14 -12 238 224" width="${px}" height="${px}" style="vertical-align:middle;border-radius:50%;background:#e3f4ff">${iconInner(id)}</svg>`;
}
function face(id, px) {
  if (!friendSrc(id)) return faceArt(id, px);
  return `<span class="fface" style="width:${px}px;height:${px}px"><img src="${friendSrc(id)}" alt="" draggable="false" onerror="this.parentNode.outerHTML=faceArt('${id}',${px})"></span>`;
}
