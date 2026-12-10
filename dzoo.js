'use strict';
/* ===== D-6:動物園與水族館(共 7 處,每處 12–20 位朋友)=====
   台北市立動物園、壽山動物園、海洋生物博物館(D-5 已有 12 位)、沖繩美麗海水族館(已有),新增旭山動物園、上野動物園、大阪海遊館。
   新朋友 29 位(動物園裡常見的動物),全部有可上色的 SVG 圖。放進景點時,只放「那個園真的有」的動物。 */

const FRIENDS_ZOO = `asianElephant|亞洲象|🐘|squeak|mam|我是亞洲象,耳朵比非洲象小,背是圓圓拱起來的。我用長長的鼻子喝水、拿東西,還會用鼻子打招呼,一天要吃好多好多草和樹葉喔!
africanElephant|非洲象|🐘|squeak|mam|我是非洲象,是陸地上最大的動物。我有一對像扇子的大耳朵,可以搧風幫身體散熱,鼻子尖端有兩個小突起,可以像手指一樣捏東西喔!
tiger|老虎|🐯|squeak|mam|我是老虎。我的身上有一條一條黑色的條紋,每隻老虎的條紋都不一樣,就像人的指紋。我喜歡一個人生活,也很愛游泳喔!
sunBear|馬來熊|🐻|squeak|mam|我是馬來熊,是世界上最小的熊。我的胸前有一塊像太陽一樣的黃白色花紋,舌頭很長,最愛用來舔蜂蜜和白蟻喔!
leopard|花豹|🐆|squeak|mam|我是花豹。我的身上有一圈一圈像梅花的黑色斑紋,很會爬樹,還會把抓到的獵物拖到樹上,不讓別人搶走喔!
koala|無尾熊|🐨|squeak|mam|我是無尾熊,是澳洲才有的動物。我其實不是熊,而是有育兒袋的有袋動物。我最愛吃尤加利葉,一天大部分的時間都在睡覺喔!
kingPenguin|國王企鵝|🐧|squeak|aq|我是國王企鵝,是第二大的企鵝,只比皇帝企鵝小一點。我的脖子旁邊有橘黃色的斑,企鵝爸爸和媽媽會輪流把蛋放在腳背上孵喔!
wolf|狼|🐺|squeak|mam|我是狼,我們是一家人一起生活的動物,會合作去抓獵物。我們用嚎叫來聯絡家人,在很遠的地方也聽得到喔!
snowyOwl|雪鴞|🦉|hoot|bird|我是雪鴞,住在北方很冷的地方。我的羽毛是白色的,連腳上都有厚厚的羽毛,白天也會出來抓老鼠吃喔!
redPanda|小貓熊|🐼|squeak|mam|我是小貓熊,和大貓熊不一樣喔,我的毛是紅棕色的,尾巴上有一圈一圈的條紋。我愛爬樹,最愛吃竹子的嫩葉。
orangutan|紅毛猩猩|🐒|squeak|mam|我是紅毛猩猩,我的毛是紅橘色的,手臂又長又有力,在樹上盪來盪去。我會用樹枝和樹葉,在樹上做一張床睡覺喔!
snowLeopard|雪豹|🐆|squeak|mam|我是雪豹,住在很高很冷的山上。我的毛又厚又軟,尾巴又粗又長,睡覺的時候可以圍在身上,像一條圍巾喔!
gorilla|大猩猩|🦍|squeak|mam|我是大猩猩,是現在最大的靈長類。我的力氣很大,脾氣卻很溫和,大部分時間都在吃植物。爸爸的背上有一塊銀色的毛,所以叫銀背喔!
hippo|河馬|🦛|squeak|mam|我是河馬,白天泡在水裡,晚上才上岸吃草。我的嘴巴可以張得非常大,皮膚還會流出像紅色汗水的液體,可以保護我的皮膚喔!
giraffe|長頸鹿|🦒|squeak|mam|我是長頸鹿,是世界上最高的動物。我的脖子雖然很長,脖子裡的骨頭和人一樣,也是七節喔!
rhino|犀牛|🦏|squeak|mam|我是犀牛,鼻子上有尖尖的角,那是用像頭髮一樣的角蛋白長成的。我的皮膚很厚,像穿著一件盔甲,可是視力不太好喔!
okapi|霍加狓|🦓|squeak|mam|我是霍加狓,住在非洲的森林裡。我是長頸鹿的親戚,雖然長得像斑馬,但只有腿上和屁股有白色的條紋喔!
shoebill|鯨頭鸛|🐦|bird|bird|我是鯨頭鸛,我的嘴巴又大又寬,像一隻大鞋子,所以英文叫鞋嘴鳥。我常常站著不動,等魚游過來,再一口咬住喔!
lion|獅子|🦁|squeak|mam|我是獅子,是貓科動物裡唯一會一大群一起生活的。爸爸有一圈漂亮的鬃毛,獅子媽媽負責帶大家一起去抓獵物喔!
capybara|水豚|🐹|squeak|mam|我是水豚,是世界上最大的囓齒動物,是老鼠和松鼠的遠親。我很愛泡在水裡,脾氣很好,很多動物都喜歡跟我做朋友喔!
alpaca|羊駝|🦙|squeak|mam|我是羊駝,住在南美洲的高山上。我的毛又長又軟,可以做成溫暖的毛線。我生氣的時候,會對討厭的對象吐口水喔!
miniDonkey|迷你驢|🐴|squeak|mam|我是迷你驢,個子比一般的驢小很多,耳朵卻長長的。我的叫聲很特別,聽起來像在唱「嗯啊嗯啊」喔!
pygmyGoat|侏儒羊|🐐|squeak|mam|我是侏儒羊,身體小小圓圓的,腳短短的,很會跳也很會爬。我愛吃草和樹葉,在動物園裡很受歡迎喔!
zebra|斑馬|🦓|squeak|mam|我是斑馬,身上有黑白相間的條紋,每隻斑馬的條紋都不一樣。有人研究發現,這些條紋可能可以讓吸血的蒼蠅不容易停在我身上喔!
pygmyHippo|侏儒河馬|🦛|squeak|mam|我是侏儒河馬,比河馬小很多,住在西非的森林和沼澤裡。我不像河馬那樣一大群住在一起,大多自己或一家人一起生活喔!
pigtailMacaque|豬尾猴|🐒|squeak|mam|我是豬尾猴,因為我的尾巴短短、捲捲的,像小豬的尾巴。我愛在地上找東西吃,也會爬樹喔!
coati|長鼻浣熊|🦝|squeak|mam|我是長鼻浣熊,有一個又長又靈活的鼻子,可以伸進泥土裡找蟲和水果吃。走路的時候,我的尾巴常常翹得高高的,像一支小旗子喔!
arapaima|巨骨舌魚|🐟|squeak|aq|我是巨骨舌魚,是亞馬遜河裡最大的淡水魚之一。我會浮到水面上呼吸空氣,所以在缺氧的水裡也能活下來喔!
moonJelly|海月水母|🌙|squeak|aq|我是海月水母,身體像一個透明的圓盤,中間有四個圈圈。我沒有腦,也沒有心臟,就隨著海水輕輕漂浮喔!`.split('\n').map(l => l.split('|'));

const ZOOART = {};
const BODYSTRIPES = c => `<path d="M60 124 L84 118 L72 134Z"/><path d="M96 112 L112 122 L100 134Z"/><path d="M126 124 L144 132 L124 138Z"/><path d="M70 154 L88 150 L78 164Z"/><path d="M116 156 L134 152 L124 166Z"/>`;
ZOOART.asianElephant = quadArt({ body: '#9a9aa2', belly: '#b0b0b8', head: '#9a9aa2', ear: '#8a8a94', snout: '#9a9aa2', tailShort: true, legs: '#8a8a94', earBig: true, head2: [['象鼻', '<path d="M88 100 Q82 150 96 178 Q110 180 108 170 Q98 150 110 104Z"/>', '#9a9aa2'], ['象牙', '<path d="M68 110 Q60 130 76 142 Q72 126 78 110Z"/><path d="M132 110 Q140 130 124 142 Q128 126 122 110Z"/>', '#fff6dc']] });
ZOOART.africanElephant = quadArt({ body: '#8a8a92', belly: '#a0a0a8', head: '#8a8a92', ear: '#8a8a92', snout: '#8a8a92', tailShort: true, legs: '#7a7a84', spots: [['大耳朵', '<ellipse cx="22" cy="80" rx="30" ry="42"/><ellipse cx="178" cy="80" rx="30" ry="42"/>', '#a4a4ae']], head2: [['象鼻', '<path d="M88 100 Q82 150 96 178 Q110 180 108 170 Q98 150 110 104Z"/>', '#8a8a92'], ['象牙', '<path d="M66 112 Q58 134 76 146 Q70 128 78 112Z"/><path d="M134 112 Q142 134 124 146 Q130 128 122 112Z"/>', '#fff6dc']] });
ZOOART.tiger = quadArt({ body: '#f0902a', belly: '#fff4e0', head: '#f0902a', ear: '#f0902a', snout: '#fff4e0', tailLong: true, tail: '#f0902a', spots: [['身體條紋', BODYSTRIPES(), '#2a2a2a']], head2: [['臉上條紋', '<path d="M60 70 L74 78 L60 82Z"/><path d="M140 70 L126 78 L140 82Z"/><path d="M96 46 H104 V66 H96Z"/>', '#2a2a2a']] });
ZOOART.sunBear = quadArt({ body: '#2a2a2e', belly: '#2a2a2e', head: '#2a2a2e', ear: '#2a2a2e', snout: '#d8b078', tailShort: true, eyeW: true, spots: [['胸前花紋', '<path d="M80 122 Q100 148 120 122 Q118 144 100 164 Q82 144 80 122Z"/>', '#f4d27a']] });
ZOOART.leopard = quadArt({ body: '#f0c050', belly: '#fff0cc', head: '#f0c050', ear: '#f0c050', snout: '#fff0cc', tailLong: true, tail: '#f0c050', spots: [['斑紋', '<circle cx="68" cy="130" r="7"/><circle cx="92" cy="122" r="7"/><circle cx="122" cy="130" r="7"/><circle cx="138" cy="148" r="6"/><circle cx="76" cy="156" r="6"/><circle cx="108" cy="152" r="6"/>', '#6a4a1a']], head2: [['臉上斑點', '<circle cx="72" cy="80" r="4"/><circle cx="128" cy="80" r="4"/><circle cx="86" cy="62" r="4"/><circle cx="114" cy="62" r="4"/>', '#6a4a1a']] });
ZOOART.koala = quadArt({ body: '#9a9ea6', belly: '#e8e8ec', head: '#9a9ea6', ear: '#9a9ea6', snout: '#9a9ea6', tailShort: false, earBig: true, head2: [['白耳毛', '<circle cx="44" cy="62" r="11"/><circle cx="156" cy="62" r="11"/>', '#f4f4f4'], ['大黑鼻', '<ellipse cx="100" cy="98" rx="13" ry="17"/>', '#3a3a3e']] });
ZOOART.kingPenguin = birdArt({ body: '#2a2a36', belly: '#fffaf0', wing: '#22222c', head: '#2a2a36', bc: '#f2802a', beak: '<path d="M176 80 L204 90 L176 98Z"/>', more: [['橘色耳斑', '<ellipse cx="132" cy="96" rx="14" ry="10"/>', '#ff9a2a'], ['橘色胸斑', '<path d="M122 112 Q140 128 120 134Z"/>', '#ffb84a']], legs: '<path d="M88 168 V186 M112 168 V186" stroke="#3a3a46" stroke-width="5"/><path d="M76 190 H98 M104 190 H126" stroke="#3a3a46" stroke-width="6"/>' });
ZOOART.wolf = quadArt({ body: '#8a8e96', belly: '#d8dade', head: '#8a8e96', ear: '#6a6e76', snout: '#d8dade', tailLong: true, tail: '#7a7e86', head2: [['尖耳朵', '<path d="M54 56 L58 18 L84 46Z"/><path d="M146 56 L142 18 L116 46Z"/>', '#6a6e76']] });
ZOOART.snowyOwl = owlArt({ body: '#fafafc', belly: '#ffffff', wing: '#e4e4ea', face: '#ffffff', ring: '#fffbe8', eye: '#ffcc00' });
ZOOART.redPanda = quadArt({ body: '#c8542a', belly: '#3a2a22', head: '#c8542a', ear: '#c8542a', snout: '#f6f0e4', tailLong: true, tail: '#c8542a', legs: '#3a2a22', head2: [['白臉頰', '<ellipse cx="68" cy="86" rx="14" ry="12"/><ellipse cx="132" cy="86" rx="14" ry="12"/>', '#ffffff']] });
ZOOART.orangutan = quadArt({ body: '#c8602a', belly: '#d8783a', head: '#c8602a', ear: '#c8602a', snout: '#e8b88a', tailShort: true, legs: '#c8602a', spots: [['長手臂', '<ellipse cx="34" cy="150" rx="16" ry="40"/><ellipse cx="166" cy="150" rx="16" ry="40"/>', '#c8602a']], head2: [['臉盤', '<ellipse cx="100" cy="92" rx="32" ry="30"/>', '#e8b88a']] });
ZOOART.snowLeopard = quadArt({ body: '#cfd2d6', belly: '#f4f4f6', head: '#cfd2d6', ear: '#cfd2d6', snout: '#f4f4f6', tailLong: true, tail: '#bfc2c8', spots: [['斑紋', '<circle cx="68" cy="130" r="9"/><circle cx="96" cy="122" r="8"/><circle cx="124" cy="130" r="9"/><circle cx="140" cy="150" r="7"/><circle cx="76" cy="156" r="7"/>', '#5a5e66']] });
ZOOART.gorilla = quadArt({ body: '#3a3a42', belly: '#4a4a52', head: '#3a3a42', ear: '#3a3a42', snout: '#6a6a72', tailShort: true, legs: '#3a3a42', eyeW: true, spots: [['粗手臂', '<ellipse cx="34" cy="150" rx="20" ry="38"/><ellipse cx="166" cy="150" rx="20" ry="38"/>', '#3a3a42'], ['銀背', '<ellipse cx="100" cy="124" rx="38" ry="12"/>', '#a8a8b0']], head2: [['眉骨', '<path d="M68 72 Q100 56 132 72 Q100 82 68 72Z"/>', '#2a2a32']] });
ZOOART.hippo = quadArt({ body: '#9a8a98', belly: '#b0a0ae', head: '#9a8a98', ear: '#9a8a98', snout: '#b8a8b8', tailShort: true, legs: '#8a7a88', head2: [['大嘴', '<ellipse cx="100" cy="110" rx="36" ry="22"/>', '#b8a8b8'], ['鼻孔', '<circle cx="86" cy="104" r="3"/><circle cx="114" cy="104" r="3"/>', '#5a4a58']] });
ZOOART.pygmyHippo = quadArt({ body: '#7a6a76', belly: '#94848f', head: '#7a6a76', ear: '#7a6a76', snout: '#94848f', tailShort: true, legs: '#6a5a66', head2: [['嘴', '<ellipse cx="100" cy="108" rx="28" ry="18"/>', '#94848f'], ['鼻孔', '<circle cx="90" cy="102" r="3"/><circle cx="110" cy="102" r="3"/>', '#4a3a46']] });
ZOOART.giraffe = { regs: [['尾巴', '<path d="M50 150 Q22 156 24 186 Q40 170 56 164Z"/>', '#e8b04a'], ['腳', '<rect x="66" y="170" width="14" height="30" rx="5"/><rect x="88" y="172" width="14" height="28" rx="5"/><rect x="112" y="172" width="14" height="28" rx="5"/><rect x="134" y="170" width="14" height="30" rx="5"/>', '#d89a3a'], ['身體', '<ellipse cx="102" cy="150" rx="56" ry="36"/>', '#f0c060'], ['長脖子', '<path d="M118 130 L136 34 L162 40 L148 134Z"/>', '#f0c060'], ['頭', '<ellipse cx="156" cy="30" rx="24" ry="17" transform="rotate(-12 156 30)"/>', '#f0c060'], ['斑塊', '<path d="M74 138 L92 132 L96 148 L78 152Z"/><path d="M104 154 L122 150 L124 166 L106 168Z"/><path d="M80 164 L94 160 L96 174 L82 176Z"/><path d="M132 90 L146 88 L146 104 L134 104Z"/><path d="M128 62 L140 60 L142 74 L130 76Z"/>', '#a8662a'], ['小角', '<rect x="144" y="6" width="5" height="14"/><rect x="160" y="8" width="5" height="14"/>', '#a8662a']], extra: EYE(162, 26, 4.5) + SMILE(172, 38, 6) + BLUSH(152, 38) };
ZOOART.rhino = quadArt({ body: '#8a8a92', belly: '#a0a0a8', head: '#8a8a92', ear: '#7a7a82', snout: '#8a8a92', tailShort: true, legs: '#7a7a82', head2: [['犀牛角', '<path d="M88 106 L100 62 L112 106Z"/>', '#e8e0cc']] });
ZOOART.okapi = quadArt({ body: '#6a3a2a', belly: '#7a4a38', head: '#7a4a38', ear: '#7a4a38', snout: '#3a2a22', tailShort: true, legs: '#f4f0e8', earBig: true, spots: [['白條紋', '<path d="M54 150 H82 V156 H54Z"/><path d="M52 166 H84 V172 H52Z"/><path d="M118 150 H146 V156 H118Z"/><path d="M116 166 H148 V172 H116Z"/>', '#f4f0e8']] });
ZOOART.shoebill = birdArt({ body: '#8a929a', belly: '#a4acb4', wing: '#7a828a', head: '#8a929a', bc: '#c8c0a8', beak: '<path d="M170 58 Q212 62 208 98 Q188 114 168 98Z"/>', legs: '<path d="M88 168 V192 M110 168 V192 M76 194 H98 M100 194 H122" stroke="#4a4e54" stroke-width="5"/>' });
ZOOART.lion = quadArt({ body: '#e0a850', belly: '#f6dcaa', head: '#e0a850', ear: '#c8903a', snout: '#f6dcaa', tailLong: true, tail: '#e0a850', spots: [['鬃毛', '<circle cx="100" cy="90" r="62"/>', '#a8662a']] });
ZOOART.capybara = quadArt({ body: '#9a7a56', belly: '#b8946a', head: '#9a7a56', ear: '#7a5a3a', snout: '#6a4a30', tailShort: true, headShape: '<rect x="52" y="48" width="96" height="78" rx="32"/>', legs: '#7a5a3a' });
ZOOART.alpaca = quadArt({ body: '#f1e6d0', belly: '#fff6e4', head: '#f1e6d0', ear: '#f1e6d0', snout: '#c9b08a', tailShort: true, legs: '#e8dcc0', head2: [['長耳朵', '<ellipse cx="68" cy="34" rx="9" ry="26"/><ellipse cx="132" cy="34" rx="9" ry="26"/>', '#f1e6d0'], ['頭頂毛', '<circle cx="100" cy="46" r="18"/>', '#fff6e4']] });
ZOOART.miniDonkey = quadArt({ body: '#9a8a7a', belly: '#d8ccb8', head: '#9a8a7a', ear: '#9a8a7a', snout: '#e8dcc8', tailShort: true, legs: '#7a6a5a', head2: [['長耳朵', '<ellipse cx="62" cy="28" rx="11" ry="34" transform="rotate(-12 62 28)"/><ellipse cx="138" cy="28" rx="11" ry="34" transform="rotate(12 138 28)"/>', '#9a8a7a']] });
ZOOART.pygmyGoat = quadArt({ body: '#d8c8a8', belly: '#f4ecd8', head: '#d8c8a8', ear: '#b8a888', snout: '#f4ecd8', tailShort: true, horns: '#6a5a40', head2: [['小鬍子', '<path d="M90 116 Q100 136 110 116Z"/>', '#f4ecd8']] });
ZOOART.zebra = quadArt({ body: '#f8f8f8', belly: '#ffffff', head: '#f8f8f8', ear: '#2a2a2a', snout: '#d8d8d8', tailLong: true, tail: '#2a2a2a', spots: [['身上條紋', '<path d="M60 112 L72 108 L74 150 L62 154Z"/><path d="M84 106 L96 104 L98 160 L86 162Z"/><path d="M110 106 L122 108 L120 160 L108 160Z"/><path d="M134 114 L146 120 L140 156 L130 152Z"/>', '#2a2a2a']], head2: [['臉上條紋', '<path d="M70 60 L84 66 L70 70Z"/><path d="M130 60 L116 66 L130 70Z"/><path d="M96 46 H104 V64 H96Z"/>', '#2a2a2a']] });
ZOOART.pigtailMacaque = quadArt({ body: '#a88a5a', belly: '#d8c49a', head: '#a88a5a', ear: '#c8a07a', snout: '#e0b898', tailShort: true, head2: [['臉', '<ellipse cx="100" cy="94" rx="30" ry="26"/>', '#e0b898']] });
ZOOART.coati = quadArt({ body: '#8a6a46', belly: '#c8a878', head: '#8a6a46', ear: '#6a4a2e', snout: '#e8d8c0', tailLong: true, tail: '#6a4a2e', head2: [['長鼻', '<path d="M84 98 L100 130 L116 98Z"/>', '#e8d8c0']] });
ZOOART.arapaima = fishArt({ body: '#5a8a6a', belly: '#e8b8a0', fin: '#c84a3a', marks: '<path d="M130 70 Q160 96 150 132 L170 132 Q176 90 148 66Z"/>', mc: '#c84a3a' });
ZOOART.moonJelly = { regs: [['口腕', '<path d="M62 116 Q54 154 64 192 Q76 160 84 116Z"/><path d="M92 116 Q88 162 100 198 Q112 162 108 116Z"/><path d="M116 116 Q124 160 136 190 Q146 152 138 116Z"/>', '#e8f0ff'], ['傘蓋', '<path d="M24 118 Q24 26 100 24 Q176 26 176 118Z"/>', '#d8e8ff'], ['四個圈圈', '<circle cx="70" cy="92" r="11"/><circle cx="130" cy="92" r="11"/><circle cx="90" cy="108" r="9"/><circle cx="110" cy="108" r="9"/>', '#f4b8d8']], extra: FACE(100, 58, .95) };

registerFriends(FRIENDS_ZOO, ZOOART);

/* ---------- 3 個新景點:旭山動物園、上野動物園、大阪海遊館(日本)---------- */
addSpots([
  { id: 'asahiyama', n: '旭山動物園', e: '🐧', lat: 43.7681, lon: 142.4789, cn: '北海道', game: 'diff', theme: 'forest', friends: ['polarBear', 'jpSeal', 'kingPenguin', 'wolf', 'snowyOwl', 'redPanda', 'orangutan', 'snowLeopard', 'tiger', 'jpBrownBear', 'jpFox', 'jpCrane', 'jpSeaEagle', 'jpMacaque'],
    blurb: '旭山動物園在北海道的旭川,冬天有雪,可以看到企鵝在雪地上排隊散步。旭山動物園的「行動展示」,是讓遊客看到動物自然的動作,像企鵝在水中隧道裡游泳,海豹在圓柱形的水槽裡上下穿梭。',
    story: '旭山動物園的企鵝散步只在冬天舉行,大約從十二月中到三月中,要有積雪才會舉行。',
    d1: ['旭川醬油拉麵', { 麵條: 1, 豬肉: 1 }, '🍜', '全穀', 'boil|麵條放進滾水煮熟|約 3 分鐘#simmer|醬油加水和豬骨煮成湯底|約 30 分鐘#add|麵條放進碗裡,倒入熱湯,擺上叉燒肉'],
    d2: ['北海道烤玉米', { 玉米: 2, 醬油: 1 }, '🌽', '蔬菜', 'boil|玉米剝掉外葉,放進水裡煮熟|約 10 分鐘#grill|放在烤網上烤出焦香|約 5 分鐘#pour|刷上醬油,再烤一下'],
    cards: [['旭山動物園', 'forest', '🐧'], ['企鵝館', 'lake', '🐧'], ['海豹館', 'harbor', '🦭']],
    qs: [['旭山動物園的企鵝散步是在什麼季節?', '冬天', '夏天', '半夜', '沒有季節'], ['旭山動物園的「行動展示」是什麼意思?', '讓遊客看到動物自然的動作', '讓動物一直睡覺', '讓動物表演魔術', '讓遊客餵所有動物'], ['旭山動物園在哪個地方?', '北海道', '沖繩', '九州', '東京']] },
  { id: 'ueno', n: '上野動物園', e: '🐼', lat: 35.7164, lon: 139.7714, cn: '東京都', game: 'quiz', theme: 'forest', friends: ['panda', 'tiger', 'asianElephant', 'gorilla', 'hippo', 'giraffe', 'rhino', 'okapi', 'shoebill', 'polarBear', 'jpBlackBear', 'jpMacaque', 'jpSerow', 'jpTanuki'],
    blurb: '上野動物園在東京的上野恩賜公園裡,有大象、大猩猩、老虎和北極熊。上野動物園是日本最早的動物園,在一八八二年開園。',
    story: '一九七二年,中國送了一對大貓熊康康和蘭蘭到日本,日本掀起了一陣大貓熊熱潮。',
    d1: ['熊貓饅頭', { 麵粉: 1, 紅豆: 1 }, '🐼', '甜點', 'knead|麵粉加水和糖,揉成軟軟的麵糰#add|包進紅豆餡,捏成圓圓的熊貓頭#add|用巧克力醬畫上黑耳朵和黑眼睛#steam|放進蒸籠蒸熟|約 15 分鐘'],
    d2: ['上野炸豬排', { 豬肉: 1, 麵粉: 1 }, '🍖', '蛋白質', 'season|豬排兩面撒上鹽和胡椒#mix|依序沾麵粉、蛋液和麵包粉#deepfry|放進熱油炸到金黃酥脆|約 6 分鐘#chop|切成一條一條'],
    cards: [['上野動物園', 'forest', '🐼'], ['五重塔', 'temple', '🏯']],
    qs: [['上野動物園是日本怎麼樣的動物園?', '日本最早的動物園', '最新的動物園', '在海底', '在火星'], ['上野動物園在哪個公園裡?', '上野恩賜公園', '大通公園', '偕樂園', '奈良公園'], ['一九七二年,日本迎接了哪一種動物?', '大貓熊', '企鵝', '無尾熊', '獅子']] },
  { id: 'kaiyukan', n: '大阪海遊館', e: '🦈', lat: 34.6545, lon: 135.429, cn: '大阪府', game: 'diff', theme: 'harbor', friends: ['whaleShark', 'manta', 'sunfish', 'harborSeal', 'jpSpiderCrab', 'arapaima', 'blueTang', 'anemone', 'clown', 'moonJelly', 'turtle', 'staghornCoral'],
    blurb: '大阪海遊館在大阪港邊,是日本有名的大型水族館,用大水槽重現環太平洋的海洋。海遊館在一九九〇年開館,中間的太平洋水槽深約九公尺,水量約五千四百噸。',
    story: '太平洋水槽的主角是鯨鯊,還有大型的鯊魚和魟魚一起在裡面游泳。',
    d1: ['大阪狐狸烏龍麵', { 麵條: 1, 豆腐: 1 }, '🍜', '全穀', 'boil|烏龍麵放進滾水煮熟|約 3 分鐘#simmer|醬油和高湯煮成湯底|約 10 分鐘#add|麵條放進碗裡,倒入湯,擺上甜甜的炸豆腐'],
    d2: ['海洋布丁', { 牛奶: 1, 雞蛋: 1 }, '🍮', '甜點', 'mix|牛奶加糖煮熱,慢慢倒進蛋液裡拌勻#pour|過濾後倒進杯子#steam|蒸到凝固|約 20 分鐘#cool|放涼後冰進冰箱|約 2 小時'],
    cards: [['海遊館', 'harbor', '🐋'], ['太平洋水槽', 'island', '🦈']],
    qs: [['大阪海遊館中間的大水槽叫什麼?', '太平洋水槽', '大西洋水槽', '北極水槽', '月亮水槽'], ['太平洋水槽的主角是哪一種大魚?', '鯨鯊', '金魚', '小丑魚', '鯉魚'], ['海遊館是什麼地方?', '大型水族館', '機場', '學校', '火車站']] }
], 'jp');

/* ---------- 放進景點 ---------- */
placeFriends({
  // 台北市立動物園(木柵):台灣動物區、熱帶雨林區、企鵝館、無尾熊館、大貓熊館
  kingPenguin: ['zoo'], koala: ['zoo'], pangolin: ['zoo'], leopardCat: ['zoo'], blackBear: ['zoo'], macaque: ['zoo'], sambarDeer: ['zoo'], muntjac: ['zoo'], goat: ['zoo'],
  asianElephant: ['zoo'], tiger: ['zoo'], sunBear: ['zoo'], leopard: ['zoo'],
  // 壽山動物園
  africanElephant: ['shoushan'], lion: ['shoushan'], capybara: ['shoushan'], alpaca: ['shoushan'], miniDonkey: ['shoushan'], pygmyGoat: ['shoushan'], zebra: ['shoushan'],
  pygmyHippo: ['shoushan'], pigtailMacaque: ['shoushan'], rhino: ['shoushan', 'ueno'], coati: ['shoushan'],
  // 北海道:知床的海獅、磷蝦、北極燕鷗
  seaLion: ['shiretoko'], krill: ['shiretoko'], arcticTern: ['shiretoko'],
  // 上野與旭山還沒放到的新朋友,在 addSpots 的朋友清單裡已經處理
});
// 靠近水族館的景點補朋友(沖繩美麗海已有 10 位以上,這裡再補上和展示相關的)
placeFriends({ whaleShark: ['churaumi'], manta: ['churaumi'], blueTang: ['churaumi'] });
