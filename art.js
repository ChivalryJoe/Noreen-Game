/* 上色用的圖案資料(原創線稿,SVG)
   regs  = 可以上色的區塊 [名稱, svg]  (後面的區塊畫在前面的上方)
   extra = 不能上色的線條細節(眼睛、嘴巴、腳…) */
// 48 色色鉛筆(依顏色家族排列:紅粉、橘黃、綠、藍、紫、咖啡、黑白灰)
const PAL = ['#8b1a1a', '#c62828', '#e53935', '#ff6f60', '#ff8a80', '#f48fb1', '#ec407a', '#ad1457',
  '#e65100', '#ff7043', '#ff9800', '#ffb74d', '#ffca28', '#ffd54f', '#fff176', '#f9a825',
  '#1b5e20', '#2e7d32', '#43a047', '#7cb342', '#aed581', '#c0ca33', '#9ccc65', '#00695c',
  '#26a69a', '#4dd0e1', '#29b6f6', '#1e88e5', '#1565c0', '#0d47a1', '#81d4fa', '#80deea',
  '#3949ab', '#5e35b1', '#7e57c2', '#ab47bc', '#ce93d8', '#6a1b9a',
  '#4e342e', '#6d4c41', '#8d6e63', '#bcaaa4', '#ffccbc', '#d7a86e',
  '#212121', '#757575', '#bdbdbd', '#ffffff'];

const EYE = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#333" stroke="none"/><circle cx="${x + r * .35}" cy="${y - r * .35}" r="${r * .38}" fill="#fff" stroke="none"/>`;

const FRIEND_ART = {
  mochi: { // 麻雀
    regs: [
      ['尾巴', '<path d="M48 128 L8 156 L16 120 L44 108Z"/>'],
      ['身體', '<ellipse cx="100" cy="125" rx="60" ry="46"/>'],
      ['翅膀', '<path d="M66 112 Q102 84 140 124 Q104 156 66 134Z"/>'],
      ['頭', '<circle cx="148" cy="80" r="36"/>'],
      ['頭頂', '<path d="M113 76 A36 36 0 0 1 183 72 Q150 56 113 76Z"/>'],
      ['臉頰', '<ellipse cx="152" cy="96" rx="11" ry="9"/>'],
      ['嘴巴', '<path d="M182 82 L204 90 L182 98Z"/>']],
    extra: '<path d="M92 170 L92 190 M112 170 L112 190 M80 192 H100 M104 192 H124"/><path d="M78 124 Q100 110 124 126 M82 134 Q104 122 126 136"/>' + EYE(160, 76)
  },
  biscuit: { // 粉紅色蠑螈
    regs: [
      ['尾巴', '<path d="M52 132 Q8 112 6 150 Q30 170 54 150Z"/>'],
      ['身體', '<ellipse cx="108" cy="132" rx="62" ry="32"/>'],
      ['腳', '<ellipse cx="86" cy="164" rx="12" ry="9"/><ellipse cx="130" cy="166" rx="12" ry="9"/>'],
      ['外鰓', '<ellipse cx="124" cy="80" rx="27" ry="7" transform="rotate(-40 124 80)"/><ellipse cx="112" cy="99" rx="29" ry="7" transform="rotate(-12 112 99)"/><ellipse cx="116" cy="118" rx="27" ry="7" transform="rotate(18 116 118)"/>'],
      ['頭', '<ellipse cx="158" cy="104" rx="42" ry="34"/>']],
    extra: EYE(172, 94) + '<path d="M166 118 Q182 130 198 114"/><ellipse cx="170" cy="110" rx="7" ry="4" fill="#ff9db1" stroke="none" opacity=".7"/><path d="M70 130 Q108 120 150 132" stroke-dasharray="2 8"/>'
  },
  dot: { // 三點蟹
    regs: [
      ['殼', '<path d="M30 120 Q36 70 100 66 Q164 70 170 120 Q140 160 100 160 Q60 160 30 120Z"/>'],
      ['左螯', '<ellipse cx="32" cy="58" rx="24" ry="18"/>'],
      ['右螯', '<ellipse cx="168" cy="58" rx="24" ry="18"/>'],
      ['斑點', '<circle cx="100" cy="100" r="9"/><circle cx="72" cy="124" r="8"/><circle cx="128" cy="124" r="8"/>']],
    extra: '<path d="M52 66 L66 92 M148 66 L134 92 M16 52 L34 60 M184 52 L166 60"/><path d="M34 118 L8 128 M38 134 L12 152 M52 148 L30 174 M70 158 L56 186 M166 118 L192 128 M162 134 L188 152 M148 148 L170 174 M130 158 L144 186"/><path d="M84 68 L82 48 M116 68 L118 48"/><circle cx="82" cy="44" r="7" fill="#fff"/><circle cx="118" cy="44" r="7" fill="#fff"/>' + EYE(82, 44, 3.2) + EYE(118, 44, 3.2) + '<path d="M86 134 Q100 146 114 134"/>'
  },
  tide: { // 招潮蟹
    regs: [
      ['殼', '<path d="M30 124 Q36 82 100 78 Q164 82 170 124 Q140 160 100 160 Q60 160 30 124Z"/>'],
      ['小螯', '<ellipse cx="34" cy="68" rx="14" ry="11"/>'],
      ['大螯', '<path d="M150 74 Q148 24 188 20 Q206 44 196 74 Q184 96 160 92Z"/><path d="M162 40 L190 8 Q206 22 198 46Z"/>']],
    extra: '<path d="M48 74 L66 96 M150 84 L134 98"/><path d="M34 122 L8 132 M38 138 L12 156 M52 150 L30 176 M70 158 L56 186 M166 126 L192 136 M162 140 L188 158 M148 152 L170 178"/><path d="M84 80 L82 60 M116 80 L118 60"/><circle cx="82" cy="56" r="7" fill="#fff"/><circle cx="118" cy="56" r="7" fill="#fff"/>' + EYE(82, 56, 3.2) + EYE(118, 56, 3.2) + '<path d="M86 138 Q100 148 114 138"/>'
  },
  pen: { // 水筆仔
    regs: [
      ['泥土', '<ellipse cx="100" cy="188" rx="82" ry="16"/>'],
      ['左葉', '<ellipse cx="60" cy="42" rx="34" ry="13" transform="rotate(-25 60 42)"/>'],
      ['右葉', '<ellipse cx="140" cy="42" rx="34" ry="13" transform="rotate(25 140 42)"/>'],
      ['胚軸', '<path d="M100 44 Q136 120 100 192 Q64 120 100 44Z"/>'],
      ['帽子', '<path d="M82 60 Q100 12 118 60 Q100 70 82 60Z"/>']],
    extra: EYE(88, 112, 4.5) + EYE(112, 112, 4.5) + '<path d="M90 130 Q100 142 110 130"/><ellipse cx="82" cy="126" rx="6" ry="4" fill="#ff9db1" stroke="none" opacity=".7"/><ellipse cx="118" cy="126" rx="6" ry="4" fill="#ff9db1" stroke="none" opacity=".7"/><path d="M76 140 Q58 146 52 132 M124 140 Q142 146 148 132"/>'
  },
  mud: { // 彈塗魚
    regs: [
      ['尾巴', '<path d="M42 120 L6 92 Q0 120 10 150Z"/>'],
      ['背鰭', '<path d="M76 96 Q96 50 140 74 Q152 84 150 98Z"/>'],
      ['身體', '<path d="M40 122 Q60 86 120 90 Q172 92 192 120 Q172 152 112 152 Q60 154 40 122Z"/>'],
      ['胸鰭', '<path d="M110 142 Q132 144 148 172 Q116 174 102 150Z"/>']],
    extra: '<circle cx="164" cy="90" r="13" fill="#fff"/>' + EYE(166, 90, 6) + '<path d="M186 124 Q192 126 196 120"/><path d="M132 106 Q138 120 132 134"/><circle cx="80" cy="120" r="4" fill="#555" stroke="none"/><circle cx="98" cy="132" r="3" fill="#555" stroke="none"/><circle cx="64" cy="132" r="3" fill="#555" stroke="none"/>'
  }
};

const SKY = ['天空', '<rect width="600" height="400"/>'];
const SUN = ['太陽', '<circle cx="300" cy="62" r="34"/>'];
const CLOUD = ['雲', '<g><ellipse cx="108" cy="72" rx="48" ry="16"/><circle cx="88" cy="62" r="18"/><circle cx="124" cy="56" r="22"/></g><g><ellipse cx="420" cy="48" rx="40" ry="13"/><circle cx="404" cy="40" r="14"/><circle cx="434" cy="36" r="17"/></g>'];

const BG_ART = {
  oldst: { // 淡水老街
    regs: [SKY, SUN, CLOUD,
      ['老街地面', '<path d="M0 300 H600 V400 H0Z"/>'],
      ['房子', '<path d="M20 300 V190 H150 V300Z"/><path d="M430 300 V180 H580 V300Z"/>'],
      ['屋頂', '<path d="M8 190 L85 140 L162 190Z"/><path d="M418 180 L505 128 L592 180Z"/>'],
      ['燈籠', '<ellipse cx="186" cy="186" rx="16" ry="22"/><ellipse cx="236" cy="176" rx="14" ry="19"/><ellipse cx="392" cy="176" rx="16" ry="22"/>']],
    extra: '<path d="M150 160 Q300 200 430 150"/><path d="M186 164 V166 M236 157 V158 M392 154 V156"/><rect x="52" y="226" width="34" height="74" rx="4"/><rect x="460" y="220" width="34" height="80" rx="4"/><rect x="104" y="210" width="26" height="26"/><rect x="520" y="206" width="26" height="26"/>',
    emoji: '🏮'
  },
  fort: { // 紅毛城
    regs: [SKY, SUN, CLOUD,
      ['草地', '<path d="M0 290 Q300 262 600 290 V400 H0Z"/>'],
      ['主堡', '<path d="M176 290 V150 H424 V290Z"/>'],
      ['塔', '<path d="M110 290 V120 H166 V290Z"/><path d="M434 290 V120 H490 V290Z"/>'],
      ['塔頂', '<path d="M102 120 L138 78 L174 120Z"/><path d="M426 120 L462 78 L498 120Z"/>'],
      ['旗子', '<path d="M138 78 V44 L172 58 L138 72Z"/>'],
      ['小路', '<path d="M240 400 Q282 330 340 290 L420 290 Q382 340 404 400Z"/>']],
    extra: '<path d="M176 150 V136 H196 V150 M216 150 V136 H236 V150 M256 150 V136 H276 V150 M296 150 V136 H316 V150 M336 150 V136 H356 V150 M376 150 V136 H396 V150 M416 150 V136 H424"/><path d="M210 290 V230 Q240 200 270 230 V290 M330 290 V230 Q360 200 390 230 V290"/><path d="M130 200 V180 M470 200 V180"/>',
    emoji: '🏰'
  },
  wharf: { // 漁人碼頭
    regs: [SKY, SUN, CLOUD,
      ['海', '<path d="M0 230 H600 V400 H0Z"/>'],
      ['橋身', '<path d="M20 238 Q300 120 580 238 V258 Q300 142 20 258Z"/>'],
      ['橋柱', '<rect x="110" y="232" width="14" height="42"/><rect x="290" y="196" width="14" height="56"/><rect x="470" y="232" width="14" height="42"/>'],
      ['小船', '<path d="M60 332 H170 L150 366 H80Z"/>'],
      ['帆', '<path d="M112 274 V330 L156 330Z"/>']],
    extra: '<path d="M30 300 q16 -10 32 0 t32 0 M400 330 q16 -10 32 0 t32 0 M470 370 q16 -10 32 0 t32 0 M200 372 q16 -10 32 0 t32 0"/><path d="M112 274 V332"/>',
    emoji: '🌉'
  },
  mangrove: { // 紅樹林
    regs: [SKY, SUN, CLOUD,
      ['水', '<path d="M0 220 H600 V300 H0Z"/>'],
      ['泥灘', '<path d="M0 290 Q300 260 600 290 V400 H0Z"/>'],
      ['樹幹', '<path d="M84 180 H100 L106 262 H76Z"/><path d="M512 170 H530 L536 262 H500Z"/>'],
      ['樹冠', '<circle cx="90" cy="130" r="56"/><circle cx="142" cy="152" r="42"/><circle cx="520" cy="120" r="60"/><circle cx="468" cy="152" r="42"/>']],
    extra: '<path d="M70 262 Q58 282 66 304 M110 262 Q122 282 112 304 M504 262 Q492 282 500 304 M540 262 Q552 284 544 304"/><path d="M30 250 q16 -10 32 0 t32 0 M250 250 q16 -10 32 0 t32 0 M420 262 q16 -10 32 0 t32 0"/>',
    emoji: '🌳'
  }
};

// 漁人碼頭「風景素描」(沒有朋友,畫面更滿)
const SKETCH_WHARF = {
  regs: [SKY, SUN, CLOUD,
    ['遠山', '<path d="M0 232 Q80 170 170 216 Q260 160 360 222 Q450 180 600 228 V250 H0Z"/>'],
    ['海', '<path d="M0 240 H600 V400 H0Z"/>'],
    ['沙灘', '<path d="M0 340 Q150 320 300 342 T600 336 V400 H0Z"/>'],
    ['橋身', '<path d="M20 252 Q300 124 580 252 V272 Q300 146 20 272Z"/>'],
    ['橋柱', '<rect x="110" y="246" width="14" height="44"/><rect x="290" y="200" width="14" height="62"/><rect x="470" y="246" width="14" height="44"/>'],
    ['小船', '<path d="M360 318 H470 L450 352 H380Z"/>'],
    ['帆', '<path d="M412 258 V316 L456 316Z"/>'],
    ['燈塔', '<path d="M60 344 L74 262 H98 L112 344Z"/><path d="M68 262 L86 232 L104 262Z"/>']],
  extra: '<path d="M30 300 q16 -10 32 0 t32 0 M200 310 q16 -10 32 0 t32 0 M500 296 q16 -10 32 0 t32 0"/><path d="M412 258 V318"/><path d="M130 100 q10 -10 20 0 q10 -10 20 0 M220 130 q8 -8 16 0 q8 -8 16 0"/><path d="M70 300 H102 M66 320 H106"/>',
  emoji: '🌉'
};
