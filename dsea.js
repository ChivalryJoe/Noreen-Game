'use strict';
/* ===== D-5:海洋生物 40 位 =====
   深海 6、珊瑚礁 15、大洋 6、潮間帶 6,還有極地與外海 7(先登記,放進動物園和水族館景點在 D-6)。
   寫法同 dfriends.js:名字|圖示|叫聲|類型(aq)|自我介紹;圖在 SEAART。 */
const FACE = (x, y, s = 1) => EYE(x - 12 * s, y, 4.5 * s) + EYE(x + 12 * s, y, 4.5 * s) + SMILE(x, y + 12 * s, 7 * s) + BLUSH(x - 22 * s, y + 8 * s) + BLUSH(x + 22 * s, y + 8 * s);
const withRegs = (a, regs, extra = '') => ({ regs: a.regs.concat(regs), extra: a.extra + extra });

const FRIENDS_SEA = `dumbo|扁面蛸|🐙|squeak|aq|我是扁面蛸,住在很深很深的海底。我的頭上有兩片像耳朵的鰭,游泳的時候輕輕拍動,就像會飛的小象一樣喔!
isopod|大王具足蟲|🦐|squeak|aq|我是大王具足蟲,住在很深很暗的海底。我是同類裡最大的,長得像一隻超大的鼠婦。海裡有動物死掉,我就會去吃,是海底的清潔工喔!
vampireSquid|幽靈蛸|🐙|squeak|aq|我是幽靈蛸,住在很深很暗的海裡。我不是章魚也不是烏賊,身上有很多會發光的小點,遇到敵人,還會噴出會發光的黏液喔!
anglerfish|鮟鱇魚|🐟|squeak|aq|我是深海裡的鮟鱇魚。我的頭上有一根像釣竿的長角,尖端會發亮,小魚被亮光吸引過來,就被我一口吃掉了喔!
pelicanEel|吞噬鰻|🐟|squeak|aq|我是吞噬鰻,也叫鵜鶘鰻。我的嘴巴大得不得了,像一個大袋子,可以一口吞下很大的食物喔!
giantSquid|大王烏賊|🦑|squeak|aq|我是大王烏賊,住在很深的海裡。我有動物界裡最大的眼睛之一,像盤子那麼大,在黑漆漆的深海也能看得很清楚喔!
blueTang|藍倒吊|🐠|squeak|aq|我是藍倒吊,也叫藍刀鯛。我的身體是亮亮的藍色,有黑色的花紋和黃色的尾巴,尾巴旁邊有尖尖的刺,遇到危險可以保護自己喔!
anemone|海葵|🪸|squeak|aq|我是海葵,看起來像一朵花,其實是動物。我的觸手上有會刺人的細胞,可以抓小魚小蝦吃,小丑魚卻不怕我的刺,還住在我身邊喔!
starfish|海星|⭐|squeak|aq|我是海星,身體像一顆星星,大多有五隻腕。我的腕底下有很多小小的管足,可以慢慢爬行,腕斷掉了還能再長出來喔!
butterflyfish|蝴蝶魚|🐠|squeak|aq|我是蝴蝶魚。我的身體扁扁的,像一片蝴蝶的翅膀,眼睛上有一條黑線,尾巴旁邊還有一個假眼睛,讓敵人分不清楚我的頭在哪一邊喔!
angelfish|刺蓋魚|🐠|squeak|aq|我是刺蓋魚,也叫神仙魚,住在珊瑚礁。我的身上有漂亮的條紋,游起來慢慢的很優雅。我小時候的花紋和長大後不一樣,像換了一件衣服喔!
parrotfish|鸚哥魚|🐠|squeak|aq|我是鸚哥魚。我的牙齒連在一起,像鸚鵡的嘴,可以啃珊瑚上的藻類。我吃下去的石灰質,最後會變成細細的白沙喔!
lionfish|獅子魚|🐠|squeak|aq|我是獅子魚。我的背上和胸前有長長的刺,像獅子的鬃毛,刺裡有毒,所以大家看到我都會躲開。我是漂亮但有點危險的魚喔!
seahorse|海馬|🐠|squeak|aq|我是海馬,頭長得像小馬。生寶寶的是爸爸,海馬爸爸的肚子有一個育兒袋,把寶寶孵在裡面,時間到了再生出來喔!
staghornCoral|鹿角珊瑚|🪸|squeak|aq|我是鹿角珊瑚,長得像一棵鹿角樹。珊瑚其實是很多很多小小的動物,叫做珊瑚蟲,他們和身體裡的藻類是好朋友,一起把珊瑚礁蓋起來喔!
brainCoral|腦紋珊瑚|🪸|squeak|aq|我是腦紋珊瑚,我的表面有彎彎曲曲的溝紋,像一顆大腦。我長得很慢,一年只長一點點,可是可以活很久很久喔!
cleanerShrimp|清潔蝦|🦐|squeak|aq|我是清潔蝦。我會站在固定的地方,等魚兒游過來,就爬到牠身上,幫牠吃掉身上的小寄生蟲,大家都很喜歡我喔!
cleanerWrasse|裂唇魚|🐠|squeak|aq|我是裂唇魚。我在珊瑚礁開了一家海底清潔站,大魚會排隊來,張開嘴巴讓我清理,我吃掉牠們身上的寄生蟲和死掉的皮膚喔!
nudibranch|海蛞蝓|🐌|squeak|aq|我是海蛞蝓,是沒有殼的海螺親戚。我的身體顏色鮮豔,有的像彩虹一樣,這是在告訴大家:我不好吃喔!
damselfish|雀鯛|🐠|squeak|aq|我是雀鯛,是珊瑚礁邊很常見的小魚。我的個子小小的,脾氣卻很大,會趕走靠近我家的大魚喔!
boxfish|箱魨|🐡|squeak|aq|我是箱魨。我的身體像一個方方的小盒子,外面有硬硬的骨板,游起來慢慢的,有點笨拙,卻很可愛喔!
whaleShark|鯨鯊|🦈|squeak|aq|我是鯨鯊,是世界上最大的魚,最長可以到十二公尺左右。我的身上有白色的點點,張大嘴巴游一游,吃海裡的浮游生物。在台灣,我受到法律保護喔!
manta|鬼蝠魟|🐟|squeak|aq|我是鬼蝠魟,也叫魔鬼魟。我的身體像一對大翅膀,在海裡像飛一樣游。我吃浮游生物,不會咬人,台灣把我列為保育類喔!
sunfish|翻車魚|🐟|squeak|aq|我是翻車魚,身體圓圓扁扁的,像一個大盤子,好像只有頭沒有尾巴。我愛側著身子浮在海面,最愛吃水母喔!
blueWhale|藍鯨|🐋|squeak|aq|我是藍鯨,是地球上最大的動物。我的身體比兩輛公車連起來還要長,卻只吃小小的磷蝦,一天要吃好多好多喔!
hammerhead|雙髻鯊|🦈|squeak|aq|我是雙髻鯊,我的頭像一把鐵鎚,兩隻眼睛長在鐵鎚的兩邊,可以看到很大的範圍。我常常成群游在海裡喔!
greatWhite|大白鯊|🦈|squeak|aq|我是大白鯊,是海裡最有名的大型獵食者。我的牙齒又尖又利,掉了一顆,新的牙齒馬上補上來,一輩子會換上好多好多顆喔!
seaCucumber|海參|🐛|squeak|aq|我是海參,身體軟軟長長的,像一條小黃瓜。我在海底慢慢爬,吃沙裡的小東西,再把乾淨的沙排出來,是海底的清潔工喔!
brittleStar|陽遂足|⭐|squeak|aq|我是陽遂足,長得像海星,可是我的腕又細又長,像蛇一樣會扭動,爬得比海星快。我的腕很脆弱,斷了還能長回來喔!
barnacle|藤壺|🐚|squeak|aq|我是藤壺,看起來像一座座小火山,其實我是蝦蟹的親戚!我小時候會游泳,長大後就黏在岩石上,漲潮的時候才打開殼吃東西喔!
seaHare|海兔|🐌|squeak|aq|我是海兔,頭上有兩對觸角,其中一對像兔子的耳朵,所以叫海兔。我是沒有殼的海螺親戚,愛吃海藻喔!
chiton|石鱉|🐚|squeak|aq|我是石鱉,背上有八片連在一起的殼板,像一件鎧甲,遇到危險可以捲成一小團。我用腳牢牢吸在岩石上,慢慢啃岩石上的藻類喔!
dogWhelk|荔枝螺|🐚|squeak|aq|我是荔枝螺,殼上有一粒一粒的突起,像荔枝。我是岩岸的小獵人,會在別人的殼上鑽洞,吃裡面的肉喔!
emperorPenguin|皇帝企鵝|🐧|squeak|aq|我是皇帝企鵝,是最大的企鵝。南極的冬天很冷,企鵝媽媽生下蛋,企鵝爸爸就把蛋放在腳背上,用肚子的皮蓋住,站著孵兩個多月喔!
seaLion|海獅|🦭|squeak|aq|我是海獅,我有小小的外耳朵,前鰭很有力,可以撐著身體在陸地上走路。我很聰明,在水族館還會表演頂球喔!
walrus|海象|🦭|squeak|aq|我是海象,我有一對長長的象牙,其實是很長的牙齒,可以幫我爬上冰塊。我的嘴邊有一圈硬硬的鬍鬚,用來在海底找貝類喔!
polarBear|北極熊|🐻|squeak|aq|我是北極熊。我的毛看起來是白色的,其實毛是透明的,皮膚是黑色的,可以吸收太陽的熱。我愛吃海豹,也很會游泳喔!
harborSeal|海豹|🦭|squeak|aq|我是海豹。我沒有外耳朵,後鰭向後,在陸地上只能像毛毛蟲一樣用肚子滑動,可是在水裡游得又快又靈活喔!
krill|磷蝦|🦐|squeak|aq|我是磷蝦,是長得像小蝦的小動物,只有幾公分長。我的數量非常多,是鯨魚、企鵝和很多魚最愛吃的食物,是海洋食物鏈很重要的一環喔!
arcticTern|北極燕鷗|🐦|bird|aq|我是北極燕鷗,是飛得最遠的鳥。我每年從北極飛到南極,再飛回來,一年的旅程長達好幾萬公里喔!`.split('\n').map(l => l.split('|'));

const SEAART = {};
/* 魚類(用現成的 fishArt) */
SEAART.blueTang = fishArt({ body: '#2f7de0', belly: '#3a8cf0', fin: '#ffd633', marks: '<path d="M70 78 Q96 54 128 68 Q112 90 132 114 Q100 124 78 108 Q94 92 70 78Z"/>', mc: '#1a1a4a' });
SEAART.butterflyfish = fishArt({ body: '#ffe14a', belly: '#fff4a8', fin: '#ffd24a', marks: '<path d="M150 64 Q160 100 152 138 L170 138 Q178 100 168 64Z"/>', mc: '#2a2a2a', extra: '<circle cx="62" cy="100" r="8" fill="#2a2a2a" stroke="none"/>' });
SEAART.angelfish = fishArt({ body: '#2c5aa8', belly: '#f4d24a', fin: '#f4d24a', marks: '<path d="M78 62 H88 V140 H78Z"/><path d="M104 58 H114 V142 H104Z"/><path d="M130 58 H140 V140 H130Z"/>', mc: '#fff0a0' });
SEAART.parrotfish = fishArt({ body: '#38b89a', belly: '#ffb0c0', fin: '#2a8aba', marks: '<path d="M70 90 Q100 70 130 90 Q100 84 70 90Z"/>', mc: '#2a8aba', extra: '<path d="M190 98 L206 102 L190 112Z" fill="#fff"/>' });
SEAART.lionfish = fishArt({ body: '#d8603a', belly: '#f2c8a8', fin: '#c8402a', marks: '<path d="M76 62 H84 V140 H76Z"/><path d="M104 58 H112 V142 H104Z"/><path d="M132 62 H140 V138 H132Z"/>', mc: '#ffffff', extra: '<path d="M80 66 L72 30 M98 62 L96 24 M116 62 L120 22 M134 66 L146 30" stroke-width="4"/>' });
SEAART.cleanerWrasse = fishArt({ body: '#4aa8e8', belly: '#e8f6ff', fin: '#ffffff', marks: '<path d="M36 100 L196 96 L196 110 L36 112Z"/>', mc: '#1a1a2a' });
SEAART.damselfish = fishArt({ body: '#2a6ad8', belly: '#4a8af0', fin: '#ffd633' });
SEAART.anglerfish = fishArt({ body: '#5a4a52', belly: '#7a6a72', fin: '#4a3a42', extra: '<path d="M118 66 Q112 26 150 18" fill="none" stroke-width="3"/><circle cx="152" cy="18" r="8" fill="#ffe27a"/><path d="M178 112 L184 122 L190 110 L196 122 L200 112" stroke="#fff" stroke-width="2"/>' });
SEAART.pelicanEel = fishArt({ body: '#2e2e3a', belly: '#3e3e4c', fin: '#2e2e3a', extra: '<path d="M182 90 Q206 96 202 126 Q172 132 164 108Z" fill="#7a2a3a"/><circle cx="36" cy="100" r="6" fill="#ff7ab8" stroke="none"/>' });
SEAART.boxfish = { regs: [['尾巴', '<path d="M36 100 L8 76 L8 128Z"/>', '#f2c43a'], ['身體', '<rect x="34" y="56" width="134" height="98" rx="28"/>', '#ffe05a'], ['斑點', '<circle cx="70" cy="80" r="7"/><circle cx="96" cy="110" r="7"/><circle cx="62" cy="126" r="7"/><circle cx="120" cy="82" r="7"/><circle cx="106" cy="138" r="6"/>', '#3a3a3a'], ['腹鰭', '<path d="M92 152 L110 180 L76 170Z"/>', '#f2c43a']], extra: FACE(140, 96, .85) + '<path d="M104 60 L116 34 L128 60Z" fill="#f2c43a"/>' };
/* 鯨鯊、鯊魚、魟 */
const sharkArt = o => ({
  regs: [['尾鰭', '<path d="M34 112 Q14 90 4 48 Q42 70 54 102 Q38 120 14 156 Q26 128 34 112Z"/>', o.fin], ['身體', '<path d="M30 108 Q70 62 140 70 Q196 82 204 112 Q150 140 90 132 Q44 130 30 108Z"/>', o.body],
    ...(o.spots ? [['白點', o.spots, '#ffffff']] : []), ['肚子', '<path d="M60 124 Q120 146 192 116 Q160 140 110 142 Q76 140 60 124Z"/>', o.belly], ['背鰭', '<path d="M96 76 Q116 34 134 72Z"/>', o.fin], ['胸鰭', '<path d="M112 124 Q92 158 124 168 Q134 146 130 126Z"/>', o.fin],
    ...(o.head ? [['鎚形頭', o.head, o.body]] : [])],
  extra: (o.head ? EYE(196, 76, 4.5) + EYE(168, 116, 4.5) : EYE(172, 100, 5)) + '<path d="M178 122 Q196 128 204 114"/><path d="M130 88 V112 M138 88 V112 M146 90 V110" stroke-width="2"/>' + BLUSH(160, 116) + (o.extra || '')
});
SEAART.whaleShark = sharkArt({ body: '#4a6a8a', belly: '#e8eef4', fin: '#3a5a7a', spots: '<circle cx="80" cy="100" r="4"/><circle cx="100" cy="92" r="4"/><circle cx="120" cy="96" r="4"/><circle cx="140" cy="90" r="4"/><circle cx="92" cy="112" r="4"/><circle cx="116" cy="112" r="4"/><circle cx="64" cy="106" r="3"/><circle cx="158" cy="100" r="4"/>' });
SEAART.hammerhead = sharkArt({ body: '#7a8896', belly: '#f0f2f4', fin: '#6a7886', head: '<path d="M164 76 L190 62 L204 70 L194 94 L206 116 L194 128 L164 108Z"/>' });
SEAART.greatWhite = sharkArt({ body: '#8a96a2', belly: '#ffffff', fin: '#7a8692', extra: '<path d="M184 122 L188 130 L192 120 L196 128" stroke="#fff"/>' });
SEAART.manta = { regs: [['尾巴', '<path d="M95 144 L100 198 L105 144Z"/>', '#2e4258'], ['身體', '<path d="M100 44 Q8 40 2 100 Q50 92 100 152 Q150 92 198 100 Q192 40 100 44Z"/>', '#2e4258'], ['肚子', '<ellipse cx="100" cy="96" rx="32" ry="30"/>', '#f0f4f8'], ['頭鰭', '<path d="M72 46 Q60 22 76 14 Q80 32 90 46Z"/><path d="M128 46 Q140 22 124 14 Q120 32 110 46Z"/>', '#2e4258']], extra: FACE(100, 76, .85) };
SEAART.sunfish = { regs: [['背鰭', '<path d="M92 48 L112 2 L132 54Z"/>', '#98a4b0'], ['臀鰭', '<path d="M92 154 L112 198 L132 148Z"/>', '#98a4b0'], ['尾鰭', '<path d="M160 70 Q200 100 160 132Z"/>', '#a8b4c0'], ['身體', '<ellipse cx="96" cy="102" rx="68" ry="58"/>', '#b8c2cc'], ['嘴巴', '<ellipse cx="38" cy="104" rx="8" ry="6"/>', '#e8a0a0']], extra: FACE(80, 92, .9) };
SEAART.blueWhale = dolphinArt({ body: '#5a7a9a', belly: '#c8dce8', fin: '#4a6a88' });
/* 深海 */
const octoArt = o => ({
  regs: [...(o.ears ? [['耳鰭', '<ellipse cx="40" cy="56" rx="18" ry="26" transform="rotate(-30 40 56)"/><ellipse cx="160" cy="56" rx="18" ry="26" transform="rotate(30 160 56)"/>', o.ears]] : []),
    ['腕足', '<path d="M52 104 Q40 150 60 176 Q70 160 78 180 Q90 160 100 182 Q110 160 122 180 Q130 160 140 176 Q160 150 148 104Z"/>', o.arm || o.body], ['頭', '<ellipse cx="100" cy="76" rx="50" ry="46"/>', o.body],
    ...(o.glow ? [['發光點', '<circle cx="74" cy="132" r="5"/><circle cx="100" cy="140" r="5"/><circle cx="126" cy="132" r="5"/><circle cx="62" cy="56" r="4"/><circle cx="138" cy="56" r="4"/>', o.glow]] : [])],
  extra: FACE(100, 84, 1)
});
SEAART.dumbo = octoArt({ body: '#f4a0b4', ears: '#f08aa4' });
SEAART.vampireSquid = octoArt({ body: '#9a2848', arm: '#7a1c38', ears: '#b8385a', glow: '#7fe0ff' });
SEAART.giantSquid = { regs: [['尾鰭', '<path d="M100 2 L142 40 L100 30 L58 40Z"/>', '#c05a64'], ['腕足', '<path d="M66 126 L134 126 L144 192 Q122 202 114 186 Q106 202 100 190 Q94 202 86 186 Q78 202 56 192Z"/>', '#b24a58'], ['身體', '<path d="M100 8 Q156 56 134 132 L66 132 Q44 56 100 8Z"/>', '#d2606a'], ['大眼睛', '<circle cx="74" cy="96" r="17"/><circle cx="126" cy="96" r="17"/>', '#ffffff']], extra: EYEC(74, 96, 11, '#222') + EYEC(126, 96, 11, '#222') + SMILE(100, 122, 8) + BLUSH(86, 114) + BLUSH(114, 114) };
SEAART.isopod = { regs: [['尾板', '<path d="M64 168 Q100 202 136 168Z"/>', '#a898a8'], ['身體', '<path d="M28 108 Q28 54 100 52 Q172 54 172 108 Q172 166 100 172 Q28 166 28 108Z"/>', '#b8a8b8'], ['背殼節', '<path d="M42 92 Q100 76 158 92 M38 114 Q100 98 162 114 M42 138 Q100 122 158 138" fill="none" stroke="#7a6a80" stroke-width="4"/>', 'none']], extra: '<path d="M38 100 L12 90 M36 124 L8 130 M44 146 L18 164 M162 100 L188 90 M164 124 L192 130 M156 146 L182 164"/><path d="M82 54 Q72 30 56 22 M118 54 Q128 30 144 22"/>' + EYEC(78, 68, 8, '#2a2a3a') + EYEC(122, 68, 8, '#2a2a3a') + SMILE(100, 90, 8) + BLUSH(76, 84) + BLUSH(124, 84) };
/* 珊瑚礁 */
SEAART.seahorse = { regs: [['尾巴', '<path d="M104 140 Q96 172 70 176 Q56 160 70 150 Q82 156 86 148 Q96 130 104 140Z"/>', '#f2b44a'], ['身體', '<path d="M92 66 Q142 64 138 112 Q134 146 102 156 Q82 150 90 124 Q94 100 80 88Z"/>', '#f2b44a'], ['肚子紋', '<path d="M110 96 Q130 104 124 126 Q112 128 106 114Z"/>', '#ffd88a'], ['背鰭', '<path d="M142 92 Q168 104 158 134 Q144 124 138 112Z"/>', '#e8984a'], ['頭', '<ellipse cx="86" cy="62" rx="30" ry="26"/>', '#f2b44a'], ['嘴吻', '<path d="M62 62 L28 68 L28 78 L64 76Z"/>', '#f2b44a'], ['冠', '<path d="M80 40 L84 22 L92 40 L100 24 L102 44Z"/>', '#e8984a']], extra: EYE(84, 56, 5) + BLUSH(86, 72) };
SEAART.staghornCoral = { regs: [['底座', '<path d="M52 196 Q64 170 100 168 Q136 170 148 196Z"/>', '#c8a888'], ['珊瑚枝', '<path d="M90 174 L90 122 L62 86 L66 34 L82 34 L80 76 L98 100 L106 56 L108 18 L124 18 L122 64 L136 94 L156 66 L166 72 L148 116 L114 132 L114 174Z"/>', '#f08a6a']], extra: FACE(102, 150, .8) };
SEAART.brainCoral = { regs: [['珊瑚球', '<path d="M22 182 Q22 62 100 58 Q178 62 178 182Z"/>', '#8ac86a'], ['腦紋', '<path d="M46 124 Q66 104 86 124 T126 124 T166 124 M40 152 Q62 134 82 152 T122 152 T162 152 M58 96 Q78 80 98 96 T138 96" fill="none" stroke="#5a9a44" stroke-width="5"/>', 'none']], extra: FACE(100, 140, .9) };
SEAART.anemone = { regs: [['底座', '<path d="M58 198 Q54 132 84 112 L116 112 Q146 132 142 198Z"/>', '#f08a6a'], ['觸手', '<path d="M80 114 Q58 70 68 38 Q86 70 92 114Z"/><path d="M96 112 Q90 62 100 26 Q110 62 108 112Z"/><path d="M112 114 Q114 70 136 42 Q144 76 122 116Z"/><path d="M70 124 Q38 100 34 72 Q58 88 82 116Z"/><path d="M130 124 Q162 100 166 72 Q142 88 118 116Z"/>', '#ffb4a0']], extra: FACE(100, 152, .85) };
const starArt = (o, thin) => ({ regs: [['腕', thin ? petal(5, '<path d="M92 104 L100 4 L108 104Z"/>', 104) : petal(5, '<path d="M76 100 Q100 -4 124 100Z"/>', 104), o.arm], ['中央', '<circle cx="100" cy="104" r="' + (thin ? 26 : 30) + '"/>', o.mid || o.arm], ...(o.dots ? [['斑點', o.dots, o.dc]] : [])], extra: FACE(100, 100, .7) });
SEAART.starfish = starArt({ arm: '#f2803a', dots: '<circle cx="100" cy="52" r="5"/><circle cx="152" cy="86" r="5"/><circle cx="134" cy="146" r="5"/><circle cx="66" cy="146" r="5"/><circle cx="48" cy="86" r="5"/>', dc: '#ffe6c8' });
SEAART.brittleStar = starArt({ arm: '#a888c8', mid: '#b898d8' }, true);
const shrimpArt = o => ({ regs: [['尾扇', '<path d="M46 154 Q16 150 8 178 Q32 184 58 168Z"/>', o.fin], ['身體', '<path d="M40 152 Q30 92 90 72 Q152 58 170 98 Q178 122 150 128 Q120 114 104 128 Q82 146 72 162 Q52 172 40 152Z"/>', o.body], ...(o.stripe ? [['條紋', '<path d="M60 130 Q70 100 100 90 L108 104 Q84 112 74 140Z"/>', o.stripe]] : [])], extra: '<path d="M170 92 Q196 66 206 74 M168 86 Q190 52 202 56"/><path d="M80 170 L74 192 M100 150 L98 178 M122 132 L126 158"/>' + FACE(148, 104, .7) });
SEAART.cleanerShrimp = shrimpArt({ body: '#ffffff', fin: '#e8504a', stripe: '#e8504a' });
SEAART.krill = shrimpArt({ body: '#ffb4a0', fin: '#f08a78' });
SEAART.nudibranch = { regs: [['身體', '<ellipse cx="100" cy="152" rx="70" ry="28"/>', '#7a4ae8'], ['背上羽鰓', '<path d="M64 134 Q58 92 72 68 Q88 100 82 132Z"/><path d="M92 130 Q92 82 104 58 Q116 98 108 130Z"/><path d="M120 134 Q128 92 144 74 Q144 108 130 138Z"/>', '#ff8a3a'], ['觸角', '<path d="M150 126 Q160 98 172 92 Q170 114 162 130Z"/><path d="M138 126 Q138 94 150 84 Q154 108 150 128Z"/>', '#ffd633']], extra: FACE(140, 158, .6) };
/* 潮間帶 */
SEAART.seaCucumber = { regs: [['身體', '<path d="M16 122 Q16 80 68 76 L136 76 Q188 80 188 122 Q188 164 136 168 L68 168 Q16 164 16 122Z"/>', '#8a6a4a'], ['疣足', '<circle cx="46" cy="98" r="7"/><circle cx="78" cy="90" r="7"/><circle cx="112" cy="88" r="7"/><circle cx="146" cy="92" r="7"/><circle cx="62" cy="150" r="7"/><circle cx="100" cy="154" r="7"/><circle cx="138" cy="150" r="7"/>', '#c8a074'], ['觸手', '<path d="M184 100 Q204 90 206 106 Q198 110 188 112Z"/><path d="M184 122 Q206 122 204 138 Q194 138 186 134Z"/>', '#e8c89a']], extra: FACE(110, 122, .9) };
SEAART.barnacle = { regs: [['石頭', '<path d="M6 196 Q18 168 100 170 Q182 168 194 196Z"/>', '#8a8a90'], ['藤壺', '<path d="M38 182 L58 92 L78 182Z"/><path d="M78 186 L104 60 L130 186Z"/><path d="M130 182 L148 100 L168 182Z"/>', '#d8d4c8'], ['開口', '<ellipse cx="104" cy="64" rx="9" ry="5"/>', '#4a3a3a']], extra: FACE(104, 128, .8) };
SEAART.seaHare = { regs: [['身體', '<ellipse cx="100" cy="152" rx="76" ry="34"/>', '#9ac86a'], ['背部隆起', '<path d="M40 152 Q56 88 100 92 Q146 88 160 152Z"/>', '#7aa84a'], ['耳朵觸角', '<path d="M140 128 Q130 70 152 48 Q166 76 158 128Z"/><path d="M118 126 Q102 74 118 54 Q136 80 134 126Z"/>', '#b8dc88']], extra: FACE(146, 154, .65) };
SEAART.chiton = { regs: [['身體', '<ellipse cx="100" cy="122" rx="78" ry="50"/>', '#7a8a8a'], ['八片殼板', [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${42 + i * 14}" y="${82 + Math.abs(3.5 - i) * 4}" width="11" height="${76 - Math.abs(3.5 - i) * 8}" rx="5"/>`).join(''), '#4a5a5a']], extra: EYE(84, 122, 4.5) + EYE(116, 122, 4.5) + SMILE(100, 136, 7) + BLUSH(72, 132) + BLUSH(128, 132) };
SEAART.dogWhelk = { regs: [['腳', '<path d="M18 184 Q100 206 194 184 Q194 170 168 168 L38 168Z"/>', '#c9b9a0'], ['殼', '<path d="M28 162 Q28 72 100 48 Q172 72 172 150 Q150 182 90 182 Q40 184 28 162Z"/>', '#e8e0c8'], ['螺紋', '<path d="M58 152 Q100 122 150 152 M64 124 Q100 98 140 124 M80 96 Q100 80 124 96" fill="none" stroke="#9a8a6a" stroke-width="5"/>', 'none'], ['突起', '<circle cx="60" cy="170" r="4"/><circle cx="90" cy="176" r="4"/><circle cx="126" cy="176" r="4"/><circle cx="154" cy="168" r="4"/>', '#b8a888']], extra: FACE(100, 150, .7) };
/* 極地與外海 */
SEAART.emperorPenguin = birdArt({ body: '#2a2a36', belly: '#ffffff', wing: '#22222c', head: '#2a2a36', bc: '#f2802a', beak: '<path d="M176 80 L202 90 L176 98Z"/>', more: [['黃耳斑', '<ellipse cx="132" cy="96" rx="12" ry="9"/>', '#ffd24a']], legs: '<path d="M88 168 V186 M112 168 V186" stroke="#f2802a" stroke-width="5"/><path d="M76 190 H98 M104 190 H126" stroke="#f2802a" stroke-width="6"/>' });
SEAART.arcticTern = birdArt({ body: '#e8eef2', belly: '#ffffff', wing: '#c0ccd6', head: '#f4f8fa', bc: '#e8302a', beak: '<path d="M176 80 L206 84 L176 90Z"/>', tail: '<path d="M56 124 L2 152 L26 120 L6 98Z"/>', tc: '#c0ccd6', more: [['黑頂', '<path d="M112 66 Q140 34 176 66 Q144 60 112 66Z"/>', '#2a2a30']], legs: '<path d="M92 168 V184 M112 168 V184" stroke="#e8302a" stroke-width="4"/>' });
SEAART.harborSeal = sealArt({ body: '#c8c0b4', spot: '#6a6258', fin: '#a8a094' });
SEAART.seaLion = withRegs(sealArt({ body: '#7a5a3e', spot: '#7a5a3e', fin: '#5e432c' }), [['外耳', '<ellipse cx="146" cy="84" rx="7" ry="11"/>', '#5e432c']]);
SEAART.walrus = withRegs(sealArt({ body: '#a8826a', spot: '#a8826a', fin: '#8a6850' }), [['長牙', '<path d="M176 118 L170 156 L182 154Z"/><path d="M190 118 L194 156 L202 150Z"/>', '#fff4d0']], '<path d="M178 112 L164 110 M180 116 L166 120" stroke-width="2"/>');
SEAART.polarBear = quadArt({ body: '#f6f6f2', belly: '#ffffff', head: '#f6f6f2', ear: '#f6f6f2', snout: '#e8e4da', tailShort: true, legs: '#f0f0ec' });

registerFriends(FRIENDS_SEA, SEAART);

/* ---------- 放進景點:海洋生物博物館、墾丁、小琉球、綠島、花蓮賞鯨、岩岸… ---------- */
placeFriends({
  dumbo: ['nmmba', 'churaumi'], isopod: ['nmmba', 'churaumi'], vampireSquid: ['nmmba'], anglerfish: ['nmmba', 'churaumi'], pelicanEel: ['nmmba'], giantSquid: ['nmmba', 'churaumi'],
  blueTang: ['kenting', 'nmmba', 'churaumi'], anemone: ['xiaoliuqiu', 'kenting', 'churaumi'], starfish: ['kenting', 'heping'], butterflyfish: ['kenting', 'xiaoliuqiu', 'ludao'],
  angelfish: ['kenting', 'ludao', 'churaumi'], parrotfish: ['xiaoliuqiu', 'ludao', 'kenting'], lionfish: ['kenting', 'lanyu', 'nmmba'], seahorse: ['nmmba', 'penghu_qimei'],
  staghornCoral: ['kenting', 'xiaoliuqiu', 'ludao'], brainCoral: ['kenting', 'ludao', 'jibei'], cleanerShrimp: ['nmmba', 'xiaoliuqiu'], cleanerWrasse: ['kenting', 'ludao'],
  nudibranch: ['ludao', 'lanyu', 'xiaoliuqiu'], damselfish: ['kenting', 'xiaoliuqiu', 'lanyu'], boxfish: ['xiaoliuqiu', 'lanyu'],
  whaleShark: ['churaumi', 'hualienport', 'kenting'], manta: ['churaumi', 'hualienport', 'ludao'], sunfish: ['hualienport', 'suao', 'sanxiantai'], blueWhale: ['hualienport'],
  hammerhead: ['ludao', 'lanyu'], greatWhite: ['nmmba'],
  seaCucumber: ['heping', 'yehliu', 'fulong'], brittleStar: ['heping', 'chaojing'], barnacle: ['heping', 'yehliu', 'xitai'], seaHare: ['chaojing', 'yehliu'], chiton: ['heping', 'penghu_qimei'], dogWhelk: ['yehliu', 'fulong', 'xiaoliuqiu']
  // 皇帝企鵝、海獅、海象、北極熊、海豹、磷蝦、北極燕鷗:D-6 放進動物園與水族館
});
