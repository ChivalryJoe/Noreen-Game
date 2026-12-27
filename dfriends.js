'use strict';
/* ===== D-4:新朋友 —— 台灣花卉 15、小型哺乳類 8、爬蟲 8、甲蟲 8(共 38 位)=====
   寫法和 friends2.js 一樣:  編號|名字|圖示|叫聲|類型|自我介紹
   類型:mam 哺乳類(爬蟲也用)、bf 昆蟲、plant 植物。圖畫在 DART,放進景點用 placeFriends。
   新朋友一律有 SVG 圖(可上色),所以不需要等美術。D-5 之後的海洋生物、動物園也沿用 registerFriends / placeFriends。 */

function registerFriends(rows, art) {
  rows.forEach(([id, n, e, snd, grp, intro], i) => {
    const G = GROUP3[grp], h = i * 7 + n.length * 3, [g, pitch, rate] = G.v[h % G.v.length];
    FRIENDS[id] = { n, e, snd, line: `我是${n},我們做朋友吧!` };
    if (grp === 'plant') FRIENDS[id].plant = true;
    INTRO[id] = intro; VOICE_PROFILES[id] = { g, pitch, rate };
    VOICE_OF_NAME[n] = id; FRIEND_BY_NAME[n] = id; FRIEND_GROUP[id] = grp;
    VSTYLE[id] = { pre: G.pre[h % G.pre.length], suf: G.suf[(h >> 1) % G.suf.length], chunk: G.chunk, cont: G.cont, rate: G.rate || 1 };
    if (art[id]) FRIEND_ART[id] = art[id]; else console.warn('沒有圖', id);
  });
}
// map: { 朋友編號: [景點編號…] },把朋友放進(現有或新的)景點
function placeFriends(map) {
  Object.entries(map).forEach(([f, spots]) => spots.forEach(sid => {
    const l = LOCS.find(x => x.id === sid);
    if (!l) return console.warn('沒有這個景點', sid);
    if (!FRIENDS[f]) return console.warn('沒有這位朋友', f);
    if (!l.friends.includes(f)) l.friends.push(f);
  }));
}

const FRIENDS_D4 = `plum|國花梅花|🌸|plant|plant|我是梅花,是中華民國的國花。我在寒冷的冬天快結束的時候開花,有五片圓形的花瓣,帶著清香,象徵不怕冷、很堅強。
tung|油桐花|🤍|plant|plant|我是油桐花。每年四、五月我會開出白色的小花,風一吹就一朵一朵落下來,像下雪一樣,客家人還有一個桐花祭。
kapok|木棉花|🌺|plant|plant|我是木棉花。春天的時候,我的葉子還沒長出來,樹上就先開滿大大的橘紅色花,花掉到地上還會發出咚的一聲。
phoenix|鳳凰花|🌺|plant|plant|我是鳳凰花,也叫鳳凰木。我在六月畢業的季節開滿紅色的花,所以大家一看到我,就想到要和同學說再見了。台南市把我選成市樹。
hydrangea|八仙花|💠|plant|plant|我是八仙花,也叫繡球花。我的花團圓形的,顏色會跟著土壤改變:泥土比較酸就變藍色,比較鹼就變粉紅色,春末夏初開得最漂亮。
calla|海芋|🤍|plant|plant|我是海芋。我白色的「花瓣」像一個小喇叭,其實是包著花的苞片,裡面黃黃細緻的才是花。陽明山竹子湖每年春天都有很多人來看我。
ginger|野薑花|🤍|plant|plant|我是野薑花。我的花是白色的,像一隻隻小蝴蝶,有很濃很香的味道,喜歡長在水邊潮濕的地方,夏天和秋天開花。
lotus|蓮花|🌸|plant|plant|我是蓮花。我長在池塘裡,根埋在泥巴裡,花卻乾乾淨淨又漂亮。我的葉子很會防水,水珠滾上去不會沾濕,會變成圓形的小水珠。
roselle|洛神花|🌺|plant|plant|我是洛神花。大家吃的紅色部分,其實是我的花萼,不是花瓣。花瓣開一天就謝了,花萼留下來慢慢變紅,台東的冬天一片紅通通的。
cosmos|波斯菊|🌸|plant|plant|我是波斯菊。我的花瓣一片一片像小風車,有粉紅色、白色和橘色。秋天的田野裡,我一大片一大片地開,風一吹就輕輕搖擺。
sunflower|向日葵|🌻|plant|plant|我是向日葵。我的花盤大大圓圓的,像一個小太陽,我在花苞發育階段會隨太陽由東向西轉動(向日性);但開花成熟後,花盤多半會固定朝向東方,讓早晨陽光快速升溫以吸引昆蟲授粉。花謝了以後,我的種子就是葵花子,可以拿來吃。
wisteria|紫藤花|💜|plant|plant|我是紫藤花。我的花是一串一串垂下來的紫色,像一串串葡萄。我的藤會纏著架子往上爬,春天開花的時候最漂亮。
osmanthus|桂花|🌼|plant|plant|我是桂花。我的花小小的,常見白色和黃色,聞起來很香,秋天開花。人們會把我曬乾,拿來泡茶或做桂花糕,也會加進甜點裡。
magnolia|玉蘭花|🤍|plant|plant|我是玉蘭花。我的花是白白細細長長的,很香很香。在台灣的夏天,常常有人把我串成一小串,掛在車上或帶在身上。
badger|鼬獾|🦡|squeak|mam|我是鼬獾。我的背上和臉上有白色的毛,像戴了花面具。我白天躲在洞裡休息,傍晚才出來,在地上挖挖翻翻找蚯蚓吃。
mongoose|食蟹獴|🦡|squeak|mam|我是食蟹獴。我住在山上的溪流附近,腳趾之間有蹼,很會游泳。我會到溪裡抓螃蟹、青蛙和小魚吃,所以才叫食蟹獴。
redSquirrel|赤腹松鼠|🐿️|squeak|mam|我是赤腹松鼠。我的肚子是紅棕色的,有一條蓬鬆的長尾巴,常在公園的大樹上跳來跳去,愛吃果子和種子。
stripeSquirrel|條紋松鼠|🐿️|squeak|mam|我是條紋松鼠。我的背上有一條一條的條紋,個子比赤腹松鼠小,常常在樹上爬來爬去找果子吃。
mole|台灣鼴鼠|🐾|squeak|mam|我是台灣鼴鼠。我的眼睛很小,前腳像一雙大鏟子,最會在土裡挖地道。我住在地底下,平常很難被看見。
wildBoar|山豬|🐗|squeak|mam|我是山豬,也叫台灣野豬。我有大大的鼻子,會在地上拱土找食物,公山豬還有長長的獠牙。我在原住民族的文化裡是很重要的動物。
weasel|黃鼠狼|🐾|squeak|mam|我是黃鼠狼,身體細細長長,毛是黃褐色的,動作靈活,可以鑽進很小的洞裡。我喜歡抓老鼠吃,細細的身體還能鑽進鼠洞裡。
hedgehog|刺蝟|🦔|squeak|mam|我是刺蝟。我的背上有很多又硬又尖的刺,遇到危險就縮成一顆刺球。我在日本是外來種,是被人從外國帶來的,現在箱根附近的小田原也找得到我。
bambooViper|赤尾青竹絲|🐍|squeak|mam|我是赤尾青竹絲。我的身體是綠色的,尾巴尖尖紅色的,常躲在草叢和樹枝上。我有毒,看到我請慢慢走開,不要靠近。
cobra|眼鏡蛇|🐍|squeak|mam|我是台灣眼鏡蛇。我生氣的時候會把脖子兩邊撐開,變得扁扁的,是有毒的蛇。看到我請走開,趕快告訴大人。
pitViper|龜殼花|🐍|squeak|mam|我是龜殼花。我的身上有一塊一塊像龜殼的花紋,頭是三角形的,是有毒的蛇。我常常躲在草叢和石頭邊,走路要小心。
treeLizard|斯文豪氏攀蜥|🦎|squeak|mam|我是斯文豪氏攀蜥,是台灣的樹上小蜥蜴。我常常趴在樹幹上曬太陽,身上的顏色是很好的保護色,不容易被發現。
gecko|壁虎|🦎|squeak|mam|我是壁虎。我的腳趾下面有很多細緻的小毛,可以黏在牆壁上爬來爬去。晚上我會在燈光旁邊抓蚊子和小蟲吃。
skink|麗紋石龍子|🦎|squeak|mam|我是麗紋石龍子。我的身體光滑亮亮的,有黃色的線條。小時候我的尾巴是藍色的,遇到危險尾巴會斷掉,讓敵人去追尾巴。
boxTurtle|食蛇龜|🐢|squeak|mam|我是食蛇龜,背上的殼拱得高高的,肚子的殼可以前後合起來,把頭和腳都藏進去。我現在很少很少了,是受到法律保護的野生動物。
pondTurtle|斑龜|🐢|squeak|mam|我是斑龜。我住在池塘和溪邊,脖子兩邊有黃綠色的條紋,喜歡趴在石頭上曬太陽,有人靠近就趕快溜進水裡。
rhinoBeetle|獨角仙|🪲|bug|bf|我是獨角仙。爸爸頭上有一根前端分叉的大角,力氣很大。我小時候住在腐爛的木頭和落葉堆裡,長大才變成會飛的甲蟲。
stagBeetle|台灣大鍬形蟲|🪲|bug|bf|我是台灣大鍬形蟲,是台灣特有亞種的甲蟲。我全身黑亮亮的,爸爸有像大剪刀一樣的大顎,最大可以長到八公分左右。我小時候要住在倒下的樹木裡。
armBeetle|台灣長臂金龜|🪲|bug|bf|我是台灣長臂金龜。爸爸的前腳特別長,像一雙長長的手臂,所以叫長臂金龜。我住在山區的森林裡,是台灣體型最大的金龜子,是受到法律保護的昆蟲。
longhorn|星天牛|🪲|bug|bf|我是星天牛。我的身體黑色的,翅膀上有一顆一顆白色的星星斑點,觸角細細長長的,小時候會躲在樹幹裡啃木頭。
ladybug|七星瓢蟲|🐞|bug|bf|我是七星瓢蟲。我的紅色翅膀上有七個黑色的圓點,最愛吃蚜蟲,是農夫的好幫手。遇到危險,我會假裝死掉,還會流出具刺激性氣味的液體。
weevil|象鼻蟲|🪲|bug|bf|我是象鼻蟲。我的頭前面有一根長長的像大象鼻子的口吻,嘴巴就在最前面的尖尖那端,我會用它在果實或種子上鑽洞,把蛋生在裡面。
dungBeetle|糞金龜|🪲|bug|bf|我是糞金龜。有的糞金龜會把動物的糞便滾成一顆球,推進地洞裡當食物。我是大自然的清潔工,讓草地變得乾淨又肥沃。
scarab|金龜子|🪲|bug|bf|我是金龜子。我的身體圓圓的,翅膀亮亮的像閃著金屬光澤,晚上會飛向燈光。我小時候是白白胖胖的幼蟲,住在土裡。`.split('\n').map(l => l.split('|'));

/* ---------- 新的畫法:蛇、蜥蜴、陸龜、甲蟲 ---------- */
const snakeArt = o => ({
  regs: [
    ...(o.hood ? [['頸部', '<path d="M50 58 Q100 0 150 58 Q142 88 100 92 Q58 88 50 58Z"/>', o.hood]] : []),
    ['尾尖', '<path d="M54 196 Q18 204 16 184 Q40 190 64 186Z"/>', o.tail || o.body],
    ['身體', '<path d="M62 196 Q8 172 52 148 Q108 126 68 102 Q36 82 78 66 L126 66 Q154 88 122 112 Q84 132 128 150 Q176 174 138 196Z"/>', o.body],
    ...(o.pattern ? [['花紋', o.pattern, o.pc]] : []),
    ['頭', o.headShape || '<ellipse cx="100" cy="46" rx="36" ry="28"/>', o.head || o.body]],
  extra: EYE(86, 42, 5) + EYE(114, 42, 5) + '<path d="M90 58 Q100 66 110 58"/><path d="M100 64 V80 M100 80 L94 88 M100 80 L106 88" stroke="#e0405a"/>' + BLUSH(74, 54) + BLUSH(126, 54) + (o.extra || '')
});
const lizardArt = o => ({
  regs: [
    ['尾巴', '<path d="M52 126 Q4 128 8 176 Q24 150 58 146Z"/>', o.tail || o.body],
    ['後腳', '<ellipse cx="58" cy="168" rx="22" ry="11"/><ellipse cx="112" cy="170" rx="22" ry="11"/>', o.legs || o.body],
    ['身體', '<ellipse cx="96" cy="130" rx="54" ry="32"/>', o.body],
    ...(o.belly ? [['肚子', '<ellipse cx="100" cy="146" rx="38" ry="14"/>', o.belly]] : []),
    ...(o.pattern ? [['花紋', o.pattern, o.pc]] : []),
    ['前腳', '<ellipse cx="134" cy="170" rx="20" ry="11"/>', o.legs || o.body],
    ...(o.pads ? [['腳趾吸盤', '<circle cx="40" cy="170" r="6"/><circle cx="130" cy="176" r="6"/><circle cx="154" cy="174" r="6"/><circle cx="78" cy="174" r="6"/>', o.pads]] : []),
    ['頭', '<ellipse cx="156" cy="110" rx="32" ry="26"/>', o.head || o.body]],
  extra: EYE(166, 102, 5) + SMILE(172, 122, 8) + BLUSH(152, 120) + (o.extra || '')
});
const landTurtleArt = o => ({
  regs: [
    ['腳', '<ellipse cx="62" cy="178" rx="20" ry="12"/><ellipse cx="136" cy="178" rx="20" ry="12"/>', o.skin],
    ['尾巴', '<path d="M30 158 L6 168 L32 170Z"/>', o.skin],
    ['頭', '<ellipse cx="178" cy="132" rx="24" ry="20"/>', o.head || o.skin],
    ['殼', '<path d="M22 168 Q22 54 100 52 Q178 54 178 168Z"/>', o.shell],
    ['殼紋', '<path d="M100 66 L128 82 L122 114 L78 114 L72 82Z"/><path d="M44 122 L72 120 L66 154 L38 150Z"/><path d="M156 122 L128 120 L134 154 L162 150Z"/>', o.pattern],
    ['殼邊', '<rect x="18" y="158" width="164" height="16" rx="8"/>', o.rim || o.shell]],
  extra: EYE(186, 126, 4.5) + SMILE(184, 142, 7) + BLUSH(172, 140) + (o.extra || '')
});
const beetleArt = o => {
  const regs = [
    ['左翅鞘', '<path d="M99 84 Q50 86 48 140 Q54 194 99 198Z"/>', o.shell], ['右翅鞘', '<path d="M101 84 Q150 86 152 140 Q146 194 101 198Z"/>', o.shell],
    ...(o.spots ? [['斑點', o.spots, o.sc || '#2b2b2b']] : []),
    ['胸', '<ellipse cx="100" cy="70" rx="34" ry="24"/>', o.thorax || o.shell],
    ...(o.horn ? [['大角', o.horn, o.hc || '#3a2a1c']] : []),
    ['頭', '<ellipse cx="100" cy="40" rx="20" ry="18"/>', o.head || o.thorax || o.shell]];
  const legs = o.armLegs ? '<path d="M68 84 Q30 70 14 30 M132 84 Q170 70 186 30" stroke-width="8"/><path d="M52 130 L22 142 M56 162 L28 184 M148 130 L178 142 M144 162 L172 184"/>'
    : '<path d="M60 82 L28 66 M54 130 L22 138 M58 164 L30 186 M140 82 L172 66 M146 130 L178 138 M142 164 L170 186"/>';
  return { regs, extra: legs + (o.ant || '<path d="M92 26 Q82 8 68 8 M108 26 Q118 8 132 8"/>') + '<path d="M100 84 V196" stroke-width="2"/>' + EYE(92, 40, 3.6) + EYE(108, 40, 3.6) + SMILE(100, 50, 4) + (o.extra || '') };
};

const petal = (n, shape, cy = 82) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${i * 360 / n} 100 ${cy})">${shape}</g>`).join('');
const DART = {};
/* 花與樹 */
DART.plum = flowerArt({ color: '#ff9ab8', center: '#ffe27a', petals: petal(5, '<circle cx="100" cy="46" r="26"/>') });
DART.tung = flowerArt({ color: '#ffffff', center: '#ffb86b', petals: petal(5, '<ellipse cx="100" cy="46" rx="22" ry="36"/>') });
DART.kapok = flowerArt({ color: '#ff6a3a', center: '#ffd54f', petals: petal(5, '<ellipse cx="100" cy="42" rx="24" ry="40"/>') });
DART.phoenix = treeArt({ trunk: '#7a5240', leaf: '#e63b2e', crown: '<circle cx="100" cy="52" r="46"/><circle cx="52" cy="82" r="32"/><circle cx="148" cy="82" r="32"/>', more: [['綠葉', '<circle cx="76" cy="40" r="10"/><circle cx="130" cy="64" r="10"/><circle cx="104" cy="88" r="10"/>', '#6cc24a']] });
DART.hydrangea = flowerArt({ color: '#7a98ee', center: '#c8d6ff', petals: '<circle cx="62" cy="62" r="24"/><circle cx="100" cy="42" r="24"/><circle cx="138" cy="62" r="24"/><circle cx="48" cy="98" r="22"/><circle cx="152" cy="98" r="22"/>', more: [] });
DART.calla = { regs: [['莖', '<rect x="95" y="116" width="10" height="86" rx="4"/>', '#5fb04a'], ['葉子', '<path d="M100 176 Q56 150 44 184 Q80 196 100 184Z"/><path d="M100 166 Q144 142 156 176 Q120 188 100 174Z"/>', '#6cc24a'],
  ['花苞片', '<path d="M100 10 Q158 34 138 108 Q100 136 62 108 Q42 34 100 10Z"/>', '#ffffff'], ['花序', '<ellipse cx="100" cy="88" rx="11" ry="34"/>', '#ffd54f']],
  extra: EYE(78, 76, 4.5) + EYE(122, 76, 4.5) + SMILE(100, 102, 7) + BLUSH(70, 90) + BLUSH(130, 90) };
DART.ginger = flowerArt({ color: '#ffffff', center: '#fff2a8', petals: '<ellipse cx="58" cy="60" rx="36" ry="22" transform="rotate(-24 58 60)"/><ellipse cx="142" cy="60" rx="36" ry="22" transform="rotate(24 142 60)"/><ellipse cx="100" cy="30" rx="22" ry="28"/>' });
DART.lotus = flowerArt({ color: '#ff9ec4', center: '#ffd54f', petals: [-56, -28, 0, 28, 56].map(a => `<path d="M100 84 Q64 44 100 4 Q136 44 100 84Z" transform="rotate(${a} 100 84)"/>`).join('') });
DART.roselle = flowerArt({ color: '#c4163a', center: '#ff6a80', petals: petal(5, '<path d="M100 82 L80 18 L100 2 L120 18Z"/>') });
DART.cosmos = flowerArt({ color: '#ff8fb8', center: '#ffcf33', petals: petal(8, '<ellipse cx="100" cy="50" rx="15" ry="32"/>') });
DART.sunflower = flowerArt({ color: '#ffd633', center: '#7a4a1f', petals: petal(12, '<ellipse cx="100" cy="40" rx="10" ry="26"/>') });
DART.wisteria = treeArt({ trunk: '#8a6a4a', leaf: '#b98cf0', crown: '<path d="M30 44 Q100 -10 170 44 Q160 66 100 60 Q40 66 30 44Z"/>', more: [['花串', '<path d="M52 58 Q44 98 56 130 Q68 98 64 60Z"/><path d="M90 62 Q82 106 94 144 Q106 106 102 62Z"/><path d="M130 58 Q122 98 134 130 Q146 98 142 60Z"/>', '#9a6adf']] });
DART.osmanthus = flowerArt({ color: '#ffb84d', center: '#ffe27a', petals: petal(4, '<ellipse cx="100" cy="50" rx="16" ry="30"/>') });
DART.magnolia = flowerArt({ color: '#fffdf0', center: '#cfe8a8', petals: petal(6, '<ellipse cx="100" cy="42" rx="13" ry="42"/>') });
/* 小型哺乳類 */
DART.badger = quadArt({ body: '#4a403a', belly: '#6a5e54', head: '#4a403a', ear: '#4a403a', snout: '#f0e8dc', tailShort: true, legs: '#2e2824', head2: [['白臉紋', '<path d="M92 48 H108 V70 H92Z"/><ellipse cx="70" cy="86" rx="12" ry="9"/><ellipse cx="130" cy="86" rx="12" ry="9"/>', '#ffffff']], spots: [['背上白毛', '<path d="M60 112 Q100 100 140 112 Q100 122 60 112Z"/>', '#ffffff']] });
DART.mongoose = quadArt({ body: '#8a7a68', belly: '#a89a86', head: '#8a7a68', ear: '#6a5a48', snout: '#c9b8a0', tailLong: true, tail: '#8a7a68', legs: '#5a4a3a' });
DART.redSquirrel = quadArt({ body: '#8a7a62', belly: '#d88a4e', head: '#8a7a62', ear: '#8a7a62', snout: '#e8d8bc', tailLong: true, tail: '#8a7a62', legs: '#6a5a46' });
DART.stripeSquirrel = quadArt({ body: '#b89a72', belly: '#f1e6cf', head: '#b89a72', ear: '#b89a72', snout: '#f1e6cf', tailLong: true, tail: '#9a7a52', spots: [['背上條紋', '<path d="M64 112 H136 V120 H64Z"/><path d="M60 128 H140 V136 H60Z"/><path d="M62 144 H138 V150 H62Z"/>', '#4a3a2a']] });
DART.mole = quadArt({ body: '#4a4650', belly: '#5e5a66', head: '#4a4650', ear: '#4a4650', snout: '#f0a0a8', tailShort: true, legs: '#f0a0a8', head2: [['大鏟手', '<ellipse cx="62" cy="168" rx="22" ry="14"/><ellipse cx="138" cy="168" rx="22" ry="14"/>', '#f0b8a8']] });
DART.wildBoar = quadArt({ body: '#6a5a48', belly: '#7a6a58', head: '#6a5a48', ear: '#5a4a38', snout: '#c9a79a', tailShort: true, legs: '#3a2e26', head2: [['獠牙', '<path d="M76 106 L64 122 L84 114Z"/><path d="M124 106 L136 122 L116 114Z"/>', '#ffffff']] });
DART.weasel = quadArt({ body: '#c98a42', belly: '#f1d6a8', head: '#c98a42', ear: '#c98a42', snout: '#fff0d6', tailLong: true, tail: '#a8702e', legs: '#a8702e' });
DART.hedgehog = quadArt({ body: '#8a7258', belly: '#f1e0c6', head: '#c9b08a', ear: '#8a7258', snout: '#f1e0c6', tailShort: true, spots: [['背上的刺', '<path d="M48 140 L56 106 L68 128 L78 98 L90 124 L102 94 L114 122 L128 98 L136 126 L152 106 L152 146Z"/>', '#5a4430']], legs: '#c9b08a' });
/* 爬蟲 */
DART.bambooViper = snakeArt({ body: '#7cc24a', head: '#7cc24a', tail: '#d6483a', headShape: '<path d="M62 50 Q100 8 138 50 Q100 76 62 50Z"/>', pattern: '<ellipse cx="94" cy="104" rx="12" ry="5"/><ellipse cx="104" cy="152" rx="12" ry="5"/>', pc: '#fff4a8' });
DART.cobra = snakeArt({ body: '#5a4a3a', head: '#5a4a3a', hood: '#7a6650', tail: '#3a2e24', pattern: '<ellipse cx="100" cy="108" rx="14" ry="5"/><ellipse cx="102" cy="152" rx="14" ry="5"/>', pc: '#d8c8a8' });
DART.pitViper = snakeArt({ body: '#a08a5a', head: '#a08a5a', headShape: '<path d="M64 54 Q100 4 136 54 Q100 74 64 54Z"/>', pattern: '<ellipse cx="88" cy="100" rx="13" ry="9"/><ellipse cx="112" cy="124" rx="13" ry="9"/><ellipse cx="96" cy="150" rx="13" ry="9"/><ellipse cx="120" cy="176" rx="12" ry="8"/>', pc: '#5a4026' });
DART.treeLizard = lizardArt({ body: '#8a7a56', belly: '#c9bd98', head: '#8a7a56', legs: '#6a5c3e', pattern: '<path d="M60 118 L72 108 L84 118Z"/><path d="M92 112 L104 102 L116 112Z"/>', pc: '#4a4028' });
DART.gecko = lizardArt({ body: '#d6c3a0', belly: '#f0e6d2', head: '#d6c3a0', legs: '#c2ad86', pads: '#f2a98a', pattern: '<circle cx="70" cy="122" r="6"/><circle cx="96" cy="116" r="6"/><circle cx="122" cy="124" r="6"/>', pc: '#a8906a' });
DART.skink = lizardArt({ body: '#6a5240', belly: '#c9b490', head: '#6a5240', tail: '#3aa0e8', legs: '#5a4636', pattern: '<path d="M56 112 H138 V120 H56Z"/>', pc: '#e8c84a' });
DART.boxTurtle = landTurtleArt({ skin: '#c9b27a', shell: '#5a4a30', pattern: '#8a7448', rim: '#e8d28a', head: '#c9b27a' });
DART.pondTurtle = landTurtleArt({ skin: '#8a9a5a', shell: '#4a4234', pattern: '#6a5e46', rim: '#b8a878', head: '#8a9a5a', extra: '<path d="M170 124 L184 122 M170 130 L186 130" stroke="#ffd54f" stroke-width="3"/>' });
/* 甲蟲 */
DART.rhinoBeetle = beetleArt({ shell: '#8a5a2e', thorax: '#6a4020', head: '#6a4020', horn: '<path d="M92 30 Q92 -2 112 -8 Q104 8 108 30Z"/>', hc: '#4a2c14' });
DART.stagBeetle = beetleArt({ shell: '#2e2e34', thorax: '#2e2e34', head: '#2e2e34', horn: '<path d="M86 34 Q58 30 60 4 Q74 20 90 26Z"/><path d="M114 34 Q142 30 140 4 Q126 20 110 26Z"/>', hc: '#2e2e34', ant: '<path d="M90 24 Q82 14 74 16 M110 24 Q118 14 126 16"/>' });
DART.armBeetle = beetleArt({ shell: '#2c6a4a', thorax: '#1f4a34', head: '#1f4a34', spots: '<path d="M60 110 Q76 100 90 110 Q76 124 60 120Z"/><path d="M110 110 Q124 100 140 110 Q124 124 110 120Z"/>', sc: '#e8b83a', armLegs: true });
DART.longhorn = beetleArt({ shell: '#26262e', thorax: '#26262e', head: '#26262e', spots: '<circle cx="74" cy="112" r="6"/><circle cx="126" cy="112" r="6"/><circle cx="68" cy="148" r="6"/><circle cx="132" cy="148" r="6"/><circle cx="86" cy="172" r="6"/><circle cx="114" cy="172" r="6"/>', sc: '#ffffff', ant: '<path d="M92 26 Q50 -4 8 30 M108 26 Q150 -4 192 30"/>' });
DART.ladybug = beetleArt({ shell: '#e8362e', thorax: '#2a2a2a', head: '#2a2a2a', spots: '<circle cx="74" cy="112" r="8"/><circle cx="126" cy="112" r="8"/><circle cx="66" cy="150" r="8"/><circle cx="134" cy="150" r="8"/><circle cx="100" cy="132" r="7"/><circle cx="82" cy="178" r="7"/><circle cx="118" cy="178" r="7"/>', sc: '#2a2a2a' });
DART.weevil = beetleArt({ shell: '#6a5a40', thorax: '#5a4a32', head: '#5a4a32', horn: '<path d="M96 34 Q92 6 106 -2 Q108 14 104 34Z"/>', hc: '#5a4a32', ant: '<path d="M96 14 Q80 6 70 14 M104 14 Q120 6 130 14"/>' });
DART.dungBeetle = beetleArt({ shell: '#2a2a32', thorax: '#2a2a32', head: '#2a2a32', horn: '<path d="M92 30 L100 6 L108 30Z"/>', hc: '#3a3a44', extra: '<circle cx="164" cy="170" r="22" fill="#8a6a44"/><path d="M150 164 Q164 156 176 164" stroke="#5a4028"/>' });
DART.scarab = beetleArt({ shell: '#3aa06a', thorax: '#2a7a50', head: '#2a7a50', extra: '' });

registerFriends(FRIENDS_D4, DART);

/* ---------- 放進景點:挑「那裡真的常見或有名」的地方 ---------- */
placeFriends({ rabbit: ['gaomei', 'qigu'],
  plum: ['chiang', 'wuling'], tung: ['sanyi', 'shitoushan', 'beipu', 'daxi'], kapok: ['shoushan', 'lotus'], phoenix: ['anping', 'chikan'],
  hydrangea: ['yangming', 'nanzhuang', 'xitou'], calla: ['yangming', 'beitou'], ginger: ['wulai', 'bitan'],
  lotus: ['lotus', 'guanziling'], roselle: ['taimali', 'luye', 'chishang'], cosmos: ['yuli', 'chishang'], sunflower: ['yuli', 'qixingtan', 'luye'],
  wisteria: ['maokong', 'chiang'], osmanthus: ['xitou', 'sanxia'], magnolia: ['longshan', 'lukang'],
  badger: ['wulai', 'maokong'], mongoose: ['wulai', 'taroko'], redSquirrel: ['chiang', 'baguashan', 'sanyi'], stripeSquirrel: ['xitou', 'alishan'],
  hedgehog: ['hakone'], mole: ['hehuan', 'alishan'], wildBoar: ['sandimen', 'wutai', 'taroko'], weasel: ['beipu', 'neiwan'],
  bambooViper: ['wulai', 'taipingshan', 'sanxia'], cobra: ['daxi', 'guanziling'], pitViper: ['maokong', 'lalashan'], treeLizard: ['taroko', 'sanxia'],
  gecko: ['jiufen', 'shilin', 'lukang'], skink: ['yangming', 'shoushan'], boxTurtle: ['xitou', 'sanyi', 'wutai'], pondTurtle: ['lotus', 'bitan', 'lantan'],
  rhinoBeetle: ['xitou', 'lalashan', 'sanyi'], stagBeetle: ['alishan', 'lalashan'], armBeetle: ['taipingshan', 'wulai'], longhorn: ['yangming', 'baguashan'],
  ladybug: ['qingjing', 'gukeng'], weevil: ['nanzhuang', 'beipu'], dungBeetle: ['yangming', 'qingjing', 'chishang'], scarab: ['fengchia', 'daxi', 'sanyi']
});
