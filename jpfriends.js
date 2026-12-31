'use strict';
/* ===== 日本的朋友:日本常見的動植物,加上日本特有種(只住在日本、別的地方沒有的)=====
   寫法和 friends2.js 一樣:  編號|名字|圖示|叫聲|類型|自我介紹
   類型:mam 哺乳類、aq 水裡的生物、bird 鳥、bf 昆蟲、plant 植物。沒有數量上限,新增就在最下面加一行、在 JPART 加一張圖。
   介紹裡有「只有日本才有」的,就是日本特有種。 */
const FRIENDS_JP = `jpMacaque|日本獼猴|🐒|squeak|mam|我是日本獼猴,是只有日本才有的猴子,也是住得最北邊的猴子。冬天很冷,我們會泡在溫泉裡取暖,所以大家也叫我雪猴喔!
jpDeer|奈良鹿|🦌|squeak|mam|我是日本鹿,在奈良公園,大家都叫我奈良鹿。我會對人點頭鞠躬,討鹿仙貝吃,公鹿春天頭上還會長[ㄓㄤˇ]出新的角喔!
jpSerow|日本羚羊|🐐|squeak|mam|我是日本羚羊,也叫日本長鬃山羊,只有日本才有。我住在山上,身上的毛多半是黑褐色到灰褐色,爬陡陡的山坡一點都不怕喔!
jpBlackBear|日本黑熊|🐻|squeak|mam|我是日本黑熊,胸前有一個白色的月牙。我住在日本的山林裡,愛吃果子和橡實,冬天會躲在樹洞裡睡覺喔!
jpBrownBear|北海道棕熊|🐻|squeak|mam|我是北海道棕熊。我是日本最大的陸地動物,只住在北海道,很愛在河邊抓鮭魚吃喔!
jpFox|北海道赤狐|🦊|squeak|mam|我是北海道赤狐。我的毛是橘紅色的,尾巴蓬蓬的,尾巴尖尖是白色的,冬天會在雪地裡抓老鼠吃喔!
jpTanuki|日本狸|🦝|squeak|mam|我是日本狸,也叫日本貉,是只住在日本的貉。我長[ㄓㄤˇ]得像小浣熊,臉上有黑黑的眼罩,在日本的故事裡,我會變身,很調皮喔!
jpMarten|日本貂|🐾|squeak|mam|我是日本貂,日本特有的動物,老家在本州、四國和九州。我身手靈活,很會爬樹,冬天的毛是黃黃的,夏天會變成咖啡色喔!
jpWeasel|日本鼬|🐾|squeak|mam|我是日本鼬,只有日本才有。我的身體細細長長的,動作很快,可以鑽進小小的洞裡抓老鼠喔!
jpHare|日本野兔|🐇|squeak|mam|我是日本野兔,只有日本才有。我有長長的耳朵和有力的後腳,跑得好快喔!
jpAmamiRabbit|奄美黑兔|🐇|squeak|mam|我是奄美黑兔,只住在奄美大島和德之島,是很古老的兔子。我的毛黑黑的,耳朵短短的,晚上才出來吃東西喔!
jpFlyingSquirrel|日本鼯鼠|🐿️|squeak|mam|我是日本鼯鼠,只有日本才有。我的手和腳之間有一層皮膜,張開來可以在森林裡滑翔,像會飛一樣喔!
jpSquirrel|日本松鼠|🐿️|squeak|mam|我是日本松鼠,只有日本才有。我會把堅果藏起來,留著冬天吃,有時候自己都忘記藏在哪裡喔!
jpDormouse|日本睡鼠|🐭|squeak|mam|我是日本睡鼠,只有日本才有,是很小的保育動物。我一年有將近半年在冬眠,冬天會縮成一小團睡覺喔!
jpBoar|日本野豬|🐗|squeak|mam|我是日本野豬。我有一個大鼻子,會在地上挖東西吃,小時候身上有一條一條的花紋,像小西瓜喔!
jpMisakiHorse|御崎馬|🐎|squeak|mam|我是御崎馬,住在宮崎縣最南邊的都井岬。我是日本很古老的馬,個子不高,在草原上自由自在吃草喔!
jpIriomote|西表山貓|🐈|meow|mam|我是西表山貓,只住在沖繩的西表島,別的地方都沒有。我的腳和尾巴粗粗的,耳朵後面有白色的斑點,很會游泳抓魚喔!
jpSeaOtter|海獺|🦦|squeak|aq|我是海獺。我愛仰躺在海面上,用肚子當桌子敲開貝殼吃,睡覺時還會和朋友手牽手,才不會漂走喔!
jpSeal|斑海豹|🦭|squeak|aq|我是斑海豹。我身上有一個一個的小斑點,冬天會跟著流冰漂到北海道的海邊,趴在冰上休息喔!
jpOrca|虎鯨|🐋|squeak|aq|我是虎鯨,是海豚的親戚。我黑白相間,很聰明,一家人會一起合作抓魚,在知床的海上看得到我喔!
jpHumpback|座頭鯨|🐋|squeak|aq|我是座頭鯨。我的胸鰭又長又大,會跳出海面,還會唱出很長很好聽的歌,冬天會游到沖繩的海邊生寶寶喔!
jpDugong|儒艮|🌊|squeak|aq|我是儒艮。我是吃海草的哺乳類,住在溫暖的海裡,聽說水手看到我,才編出美人魚的故事喔!
jpCrane|丹頂鶴|🦢|bird|bird|我是丹頂鶴。我的頭頂紅紅的,身體白白的,脖子和翅膀後端是黑色的,在北海道的釧路濕原,我會跳優雅的舞蹈喔!
jpIbis|朱鷺|🐦|bird|bird|我是朱鷺。我的羽毛白裡帶一點粉紅色,臉紅紅的,嘴巴長長彎彎的,曾經幾乎消失,現在大家一起保護我喔!
jpPheasant|日本雉|🐦|bird|bird|我是日本雉,只有日本才有,是日本的國鳥。男生的身體是漂亮的綠色,臉是紅色的,叫起來很響亮喔!
jpFishOwl|毛腿漁鴞|🦉|hoot|bird|我是毛腿漁鴞,是世界上很大的貓頭鷹。我住在北海道,晚上在河邊守著,看到魚就抓起來吃喔!
jpRail|山原水雞|🐦|bird|bird|我是山原水雞,只住在沖繩本島北部的山原森林。我幾乎不會飛,大多在地上走來走去,是 1981 年才被發現的新鳥類喔!
jpWoodpecker|野口啄木鳥|🐦|bird|bird|我是野口啄木鳥,只住在沖繩的山原森林,是很稀有的啄木鳥。我用嘴巴篤篤篤敲樹,找蟲吃喔!
jpLongTailed|北方長尾山雀|🐦|bird|bird|我是北方長尾山雀,在日本叫雪精靈。我圓滾滾的像一顆小雪球,臉白白的,尾巴細細長長的,住在北海道喔!
jpCrow|大嘴烏鴉|🐦|bird|bird|我是大嘴烏鴉。我全身黑黑的,嘴巴又粗又大,頭腦很聰明,在日本的城市裡到處都看得到我喔!
jpSeaEagle|虎頭海鵰|🦅|bird|bird|我是虎頭海鵰。我有白色的肩膀和尾巴,黃黃的大嘴巴,冬天會飛到北海道的海邊,從冰上抓魚吃喔!
jpSwan|大天鵝|🦢|bird|bird|我是大天鵝。我全身雪白,脖子長長的,冬天從很冷的北方,飛到日本的湖邊過冬喔!
jpHeron|蒼鷺|🐦|bird|bird|我是蒼鷺。我有長長的腿和長長的脖子,常常一動也不動站在水邊,看到小魚就一下子抓起來喔!
jpPuffin|角嘴海雀|🐦|bird|bird|我是角嘴海雀。我的背黑黑的,肚子白白的,嘴巴是橘色的,在北海道外海的小島上做窩,會潛到海裡抓小魚喔!
jpAlbatross|短尾信天翁|🐦|bird|bird|我是短尾信天翁。我的翅膀又長又寬,可以在海上飛很遠,曾經快要消失,現在已經慢慢變多了喔!
jpWarbler|日本樹鶯|🐦|bird|bird|我是日本樹鶯。春天到了,我會唱出好聽的歌,雖然很少有人看到我的樣子,大家卻都聽過我的聲音喔!
jpGiantSalamander|日本大鯢|🦎|newt|aq|我是日本大鯢,只有日本才有,是世界上很大的兩棲動物,可以長[ㄓㄤˇ]到一公尺多。我住在乾淨冰涼的溪流裡,從很久很久以前一直活到現在喔!
jpNewt|日本火腹蠑螈|🦎|newt|aq|我是日本火腹蠑螈,只有日本才有。我的背是黑褐色的,肚子是紅紅的,像一團小小的火,住在池塘和水田裡喔!
jpTreeFrog|日本雨蛙|🐸|newt|aq|我是日本雨蛙。我小小的、綠綠的,腳趾有吸盤,可以黏在葉子上,下雨以前會呱呱呱的叫喔!
jpStoneTurtle|日本石龜|🐢|newt|aq|我是日本石龜,只有日本才有。我的殼是咖啡色的,很小一隻,住在池塘和溪流裡,常常趴在石頭上曬太陽喔!
jpLoggerhead|赤蠵龜|🐢|newt|aq|我是赤蠵龜。我的頭很大,殼是紅褐色的,每年夏天,媽媽會爬到日本的沙灘上,挖洞生蛋喔!
jpEel|日本鰻|🐟|fish|aq|我是日本鰻,身體像一條長長的蛇,滑滑的。我出生在很遠很遠的海裡,小時候就游到日本的河裡長[ㄓㄤˇ]大,是日本人很喜歡吃的魚喔!
jpPufferfish|河豚|🐡|fish|aq|我是河豚。遇到危險的時候,我會吸水把肚子鼓得圓圓的,嚇走敵人。我身上有毒,要交給有河豚處理資格的人處理喔!
jpSeaBream|真鯛|🐟|fish|aq|我是真鯛。我的身體是漂亮的粉紅色,背上有一點一點的藍色小點,在日本是慶祝時吃的吉祥魚喔!
jpYellowtail|鰤魚|🐟|fish|aq|我是鰤魚。我每長[ㄓㄤˇ]大一點,名字就換一個,身體長長胖胖的,冬天的我最好吃喔!
jpBonito|鰹魚|🐟|fish|aq|我是鰹魚。我游得很快,身上有黑色的橫條紋,日本人把我曬乾刨成薄片,叫做柴魚片,拿來煮好喝的湯喔!
jpSaury|秋刀魚|🐟|fish|aq|我是秋刀魚。我的身體細細長長的,像一把閃亮的小刀,每年秋天最好吃,所以名字有一個秋字喔!
jpMasu|櫻鱒|🐟|fish|aq|我是櫻鱒,是鮭魚的親戚。春天我會從海裡游回河裡,等到秋天才生寶寶,成熟的時候,我的身上會出現像櫻花一樣的粉紅色喔!
jpSalmon|鮭魚|🐟|fish|aq|我是鮭魚。我在河裡出生,長[ㄓㄤˇ]大後游到大海,幾年以後,又會游回出生的河裡生寶寶,路上還要跳過好多小瀑布喔!
jpBiwaCatfish|琵琶湖鯰|🐟|fish|aq|我是琵琶湖鯰,只住在滋賀縣的琵琶湖。我的嘴巴大大的,有長長的鬍鬚,白天躲在水草裡,晚上才出來找小魚吃喔!
jpMedaka|日本青鱂|🐟|fish|aq|我是日本青鱂,日本人叫我鱂魚,只有日本才有。我很小,身長大約只有4公分,住在水田和小水溝裡,眼睛大大的,好可愛喔!
jpGoldfish|金魚|🐠|fish|aq|我是金魚。我的祖先是灰灰的小魚,養了很久,才變成紅色、橘色,尾巴像裙子一樣的漂亮魚,日本夏天的祭典可以撈金魚喔!
jpAyu|香魚|🐟|fish|aq|我是香魚。我住在乾淨的河裡,吃石頭上的青苔長[ㄓㄤˇ]大,身體有淡淡的香味,夏天最好吃,所以叫香魚喔!
jpOcto|章魚|🐙|crab|aq|我是章魚。我有八隻腳,上面有好多吸盤,遇到危險會噴出墨汁,還會把身體變成跟石頭一樣的顏色躲起來喔!
jpSquid|螢火魷|🦑|crab|aq|我是螢火魷。我的身體小小的,會發出藍藍的光,每年春天,在富山灣的海面,像一片會發亮的星星喔!
jpUrchin|海膽|🦔|crab|aq|我是海膽。我的身體圓圓的,全身都是長長的刺,慢慢爬在海底的岩石上吃海帶,我肚子裡橘黃色的部分很好吃喔!
jpKingCrab|帝王蟹|🦀|crab|aq|我是帝王蟹。我的腳張開來有一公尺那麼長,住在北海道很冷的海裡,蟹肉又甜又嫩喔!
jpSnowCrab|松葉蟹|🦀|crab|aq|我是松葉蟹。我的腳細細長長的,像松樹的針葉,每年冬天,日本海的漁夫會去抓我喔!
jpSpiderCrab|高腳蟹|🦀|crab|aq|我是高腳蟹,是世界上腳最長的螃蟹。我的腳張開來可以超過三公尺,住在日本附近很深的海裡,動作慢慢的喔!
jpBeetle|日本獨角仙|🪲|bug|bf|我是日本獨角仙。男生頭上有一支像鹿角的大角,力氣很大,夏天的晚上會在樹上喝樹汁,是日本小朋友最愛的昆蟲喔!
jpStagBeetle|鍬形蟲|🪲|bug|bf|我是鍬形蟲。我的大顎像一把大鉗子,男生的特別大,夏天夜裡喜歡聚在樹上吸樹汁喔!
jpFirefly|源氏螢|✨|bug|bf|我是源氏螢,只有日本才有。夏天的晚上,我的屁股會亮起黃綠色的光,一閃一閃,是日本人很喜歡的夏天風景喔!
jpDragonfly|赤蜻蜓|🪰|bug|bf|我是赤蜻蜓。我的身體紅紅的,秋天的時候,我會成群飛過稻田,所以日本人說我是秋天的使者喔!
jpCicada|蟬|🦗|bug|bf|我是蟬。我在地底下住了好幾年,爬出來以後,夏天在樹上大聲唱歌,只有男生會叫,聲音大到整座森林都聽得到喔!
jpSakura|染井吉野櫻|🌸|plant|plant|我是染井吉野櫻,是日本最常見的櫻花。春天我的花先開,葉子後長出來,整棵樹粉粉白白的,日本人會在樹下野餐賞花喔!
jpFujiSakura|富士櫻|🌸|plant|plant|我是富士櫻,是長[ㄓㄤˇ]在富士山附近的小櫻花,只有日本才有。我的樹不高,花小小的、低著頭,很可愛喔!
jpUme|梅花|🌸|plant|plant|我是梅花。我是春天最早開花的樹之一,在冷冷的冬末,就開出又香又美的花,果子可以做成酸酸的梅子喔!
jpMaple|日本楓|🍁|plant|plant|我是日本楓。秋天的時候,我的葉子會變成金黃色和紅色,像一隻隻小手掌,日本人會專門去看紅葉喔!
jpGinkgo|銀杏|🌳|plant|plant|我是銀杏。我的葉子像一把小扇子,秋天變成金黃色,我是很古老的植物,從恐龍時代活到現在,有人叫我活化石喔!
jpSugi|日本柳杉|🌲|plant|plant|我是日本柳杉,只有日本才有。我長[ㄓㄤˇ]得又高又直,是日本很常見的樹,也被用來蓋房子和寺廟喔!
jpHinoki|日本扁柏|🌲|plant|plant|我是日本扁柏,只有日本才有。我聞起來有淡淡的香味,木頭很耐用,日本很多古老的寺廟和城堡都是用我蓋的喔!
jpYakusugi|屋久杉|🌲|plant|plant|我是屋久杉,住在屋久島。活了超過一千年的杉樹,才可以叫屋久杉,最老的繩文杉,已經活了好幾千年喔!
jpPine|日本黑松|🌲|plant|plant|我是日本黑松。我的葉子像細細的針,喜歡長[ㄓㄤˇ]在海邊,樹枝彎彎曲曲,日本的庭院裡常常有我喔!
jpBeech|日本山毛櫸|🌳|plant|plant|我是日本山毛櫸,是青森白神山地大森林的主角。我的樹幹是灰白色的,一大片森林像一座大水庫,可以把雨水存起來喔!
jpWisteria|紫藤|🌿|plant|plant|我是紫藤。春天的時候,我開出一串一串紫色的花,從架子上垂下來,像紫色的瀑布,香香的喔!
jpHydrangea|繡球花|💠|plant|plant|我是繡球花。梅雨季到了,我開出一大球一大球的花,顏色會隨著泥土變成藍色、紫色或粉紅色,日本的鎌倉很多喔!
jpIris|花菖蒲|🪻|plant|plant|我是花菖蒲。初夏的時候,我在水邊開出大大的紫色花朵,花瓣像一隻隻展開的蝴蝶,日本的庭園裡很常見喔!
jpLavender|薰衣草|🪻|plant|plant|我是薰衣草。夏天,北海道富良野一整片紫色的我,在風裡搖搖晃晃,聞起來香香的,可以讓人放鬆喔!
jpNemophila|粉蝶花|💙|plant|plant|我是粉蝶花。春天到了,在茨城的海濱公園,有好幾百萬朵藍色的我,蓋滿一座山坡,像一片藍色的海喔!
jpCamellia|山茶花|🌺|plant|plant|我是山茶花。我在冬天開出紅色、粉紅色或白色的花,有的花掉下來的時候,整朵一起落下,花瓣不會一片一片散開喔!
jpChrysanthemum|菊花|🌼|plant|plant|我是菊花。我在秋天開花,花瓣一圈一圈的,日本人很喜歡我,日本護照上也有我的圖案喔!
jpSpiderLily|彼岸花|🌺|plant|plant|我是彼岸花。秋天,我在田邊開出紅紅的花,花瓣細細捲捲,像一隻隻紅色的小手,花開的時候,葉子已經不見了喔!
jpSusuki|芒草|🌾|plant|plant|我是芒草,日本叫做ススキ。秋天,我的穗子像白色的尾巴,在風裡搖來搖去,日本人在賞月的時候,會把我插在花瓶裡喔!
jpMoss|苔蘚|🌿|plant|plant|我是苔蘚。我是很小很小的植物,屋久島的森林又濕又涼,我像一層綠色的地毯,蓋滿石頭和樹根喔!
jpTea|茶樹|🍵|plant|plant|我是茶樹。我的嫩葉可以做成綠茶,日本京都的宇治,有很有名的抹茶,就是用我的葉子磨成粉喔!
jpMikan|溫州蜜柑|🍊|plant|plant|我是溫州蜜柑。冬天的時候,我的樹上掛滿橘色的小果子,皮很好剝,甜甜酸酸,日本人冬天最愛一邊烤暖爐一邊吃我喔!
jpYuzu|柚子|🍋|plant|plant|我是柚子,我的果子香香的,又叫香橙。日本人冬至那天,會把我放進洗澡水裡泡澡,讓身體暖呼呼的喔!
jpPersimmon|柿子樹|🍊|plant|plant|我是柿子樹。秋天,我的葉子掉光了,樹上還掛著橘紅色的柿子,像一盞一盞的小燈籠,有的還會被曬成柿餅喔!
jpRice|稻子|🌾|plant|plant|我是稻子。日本的春天,農夫會把我種在水田裡,秋天,我變成金黃色低下頭,收成的米,可以煮成白白的米飯喔!
jpRapeseed|油菜花|🌼|plant|plant|我是油菜花。春天,我在田野開出一大片黃色的小花,吸引蜜蜂和蝴蝶,種子還可以榨出菜籽油喔!`.split('\n').map(l => l.split('|'));

// 日本特有種(介紹裡有「只有日本才有」「只住在…」的),共用同一份清單:朋友清單可以標星星
const JP_ENDEMIC = new Set(FRIENDS_JP.filter(r => /只有日本才有|只住在/.test(r[5])).map(r => r[0]));

/* ---------- 角色圖:沿用台灣朋友的畫法(quadArt、birdArt、fishArt…),再換成日本動植物的顏色與特徵 ---------- */
const JPART = {};
const ARC = (n, f) => [...Array(n)].map((_, i) => f(i * 360 / n)).join('');
const petal5 = (cx, cy, rx, ry) => ARC(5, a => `<ellipse cx="100" cy="${82 - ry * .6 - 8}" rx="${rx}" ry="${ry}" transform="rotate(${a} 100 82)"/>`);
// 哺乳類
JPART.jpMacaque = quadArt({ body: '#a89c88', belly: '#c9bfae', head: '#a89c88', ear: '#d98a78', snout: '#e8a094', tailShort: true, earBig: true, head2: [['紅臉', '<ellipse cx="100" cy="90" rx="30" ry="26"/>', '#e8887c']] });
JPART.jpDeer = quadArt({ body: '#b9783a', belly: '#f3dcb8', head: '#b9783a', ear: '#b9783a', snout: '#f3dcb8', tailShort: true, antler: '#a8744a', earBig: true, spots: [['白點', '<circle cx="70" cy="130" r="5"/><circle cx="92" cy="122" r="5"/><circle cx="118" cy="128" r="5"/><circle cx="138" cy="140" r="5"/><circle cx="80" cy="150" r="5"/>', '#ffffff']] });
JPART.jpSerow = quadArt({ body: '#d8d2c6', belly: '#efeae0', head: '#d8d2c6', ear: '#b8b2a6', snout: '#8a8478', tailShort: true, horns: '#4a4640', head2: [['白下巴', '<path d="M86 108 Q100 128 114 108Z"/>', '#ffffff']] });
JPART.jpBlackBear = quadArt({ eyeW: true, body: '#2a2a30', belly: '#2a2a30', head: '#2a2a30', ear: '#2a2a30', snout: '#c9a47a', legs: '#2a2a30', tailShort: true, spots: [['胸前白月牙', '<path d="M66 118 Q100 156 134 118 Q116 124 100 140 Q84 124 66 118Z"/>', '#ffffff']] });
JPART.jpBrownBear = quadArt({ eyeW: true, body: '#7a4e2c', belly: '#8a5e3a', head: '#7a4e2c', ear: '#6a4020', snout: '#c9a47a', legs: '#6a4020', tailShort: true });
JPART.jpFox = quadArt({ body: '#e8803a', belly: '#fff4e2', head: '#e8803a', ear: '#2e2420', snout: '#fff4e2', tailLong: true, tail: '#e8803a', earBig: true, legs: '#4a3228', spots: [['尾尖', '<path d="M196 112 Q214 100 206 96 Q198 104 192 118Z"/>', '#ffffff']] });
JPART.jpTanuki = quadArt({ eyeW: true, body: '#9a8468', belly: '#cbb99a', head: '#a89478', ear: '#4a3a2e', snout: '#d8c8aa', tailShort: true, legs: '#4a3a2e', head2: [['黑眼罩', '<ellipse cx="78" cy="84" rx="15" ry="11"/><ellipse cx="122" cy="84" rx="15" ry="11"/>', '#3a2e26']] });
JPART.jpMarten = quadArt({ eyeW: true, body: '#d9a24a', belly: '#f6e2a8', head: '#e8c070', ear: '#3a2e26', snout: '#f6e2a8', tailLong: true, tail: '#d9a24a', legs: '#6a4a2a' });
JPART.jpWeasel = quadArt({ body: '#b9783a', belly: '#f3e4be', head: '#b9783a', ear: '#b9783a', snout: '#f3e4be', tailLong: true, tail: '#b9783a' });
JPART.jpHare = quadArt({ body: '#a8825a', belly: '#f1e2c4', head: '#a8825a', ear: '#a8825a', snout: '#f1e2c4', tailShort: true, head2: [['長耳朵', '<ellipse cx="72" cy="22" rx="12" ry="36"/><ellipse cx="128" cy="22" rx="12" ry="36"/>', '#a8825a'], ['耳朵內側', '<ellipse cx="72" cy="26" rx="6" ry="25"/><ellipse cx="128" cy="26" rx="6" ry="25"/>', '#e8b8b0']] });
JPART.jpAmamiRabbit = quadArt({ body: '#34302e', belly: '#4a4440', head: '#34302e', ear: '#34302e', snout: '#4a4440', tailShort: true, eyeW: true, head2: [['短耳朵', '<ellipse cx="66" cy="44" rx="12" ry="18"/><ellipse cx="134" cy="44" rx="12" ry="18"/>', '#34302e']] });
JPART.jpFlyingSquirrel = quadArt({ eyeW: true, body: '#9a8a7a', belly: '#e8dcc8', head: '#9a8a7a', ear: '#7a6a5a', snout: '#e8dcc8', tailLong: true, tail: '#6a5a4a', spots: [['滑翔膜', '<path d="M50 130 Q10 150 26 192 Q58 176 70 152Z"/><path d="M150 130 Q190 150 174 192 Q142 176 130 152Z"/>', '#c9b49a']] });
JPART.jpSquirrel = quadArt({ body: '#b8683a', belly: '#f3e4be', head: '#b8683a', ear: '#8a4a2a', snout: '#f3e4be', tailLong: true, tail: '#c8783a' });
JPART.jpDormouse = quadArt({ eyeW: true, body: '#d8a860', belly: '#f6e6c4', head: '#d8a860', ear: '#c8985a', snout: '#f6e6c4', tailLong: true, tail: '#c8985a' });
JPART.jpBoar = quadArt({ body: '#6a5240', belly: '#7a6250', head: '#6a5240', ear: '#5a4230', snout: '#9a8068', tailShort: true, legs: '#4a3a2c', head2: [['獠牙', '<path d="M86 112 L82 100 L92 108Z"/><path d="M114 112 L118 100 L108 108Z"/>', '#ffffff']] });
JPART.jpMisakiHorse = quadArt({ body: '#8a5a38', belly: '#8a5a38', head: '#8a5a38', ear: '#6a4228', snout: '#5a3a24', tailLong: true, tail: '#2e2420', legs: '#3a2a20', head2: [['鬃毛', '<path d="M72 46 Q100 24 128 46 L122 60 Q100 44 78 60Z"/>', '#2e2420']] });
JPART.jpIriomote = quadArt({ body: '#b8905a', belly: '#f3e4c4', head: '#b8905a', ear: '#3a2e24', snout: '#f3e4c4', tail: '#b8905a', spots: [['斑點', '<circle cx="68" cy="130" r="7"/><circle cx="92" cy="122" r="7"/><circle cx="120" cy="128" r="7"/><circle cx="140" cy="142" r="7"/><circle cx="78" cy="154" r="6"/>', '#5a4030']], head2: [['耳後白斑', '<circle cx="56" cy="52" r="6"/><circle cx="144" cy="52" r="6"/>', '#ffffff']] });
JPART.jpSeaOtter = quadArt({ body: '#5e4632', belly: '#7a5e44', head: '#e0cfb4', ear: '#5e4632', snout: '#c8b090', tailLong: true, tail: '#5e4632' });
const sealArt = o => ({
  regs: [['後鰭', '<path d="M40 150 Q6 140 4 168 Q30 178 52 166Z"/>', o.fin], ['身體', '<path d="M30 150 Q40 100 110 96 Q176 98 190 140 Q170 178 100 178 Q44 180 30 150Z"/>', o.body], ['斑點', '<circle cx="70" cy="128" r="6"/><circle cx="96" cy="118" r="5"/><circle cx="124" cy="132" r="6"/><circle cx="92" cy="150" r="5"/><circle cx="144" cy="150" r="5"/>', o.spot],
    ['頭', '<ellipse cx="160" cy="104" rx="30" ry="26"/>', o.body], ['前鰭', '<path d="M110 152 Q104 186 128 188 Q136 168 130 150Z"/>', o.fin]],
  extra: EYE(166, 96, 5.5) + '<ellipse cx="186" cy="108" rx="6" ry="4" fill="#2a2a2a" stroke="none"/><path d="M180 112 L200 108 M180 116 L200 118" stroke-width="2"/>' + SMILE(172, 120, 7) + BLUSH(152, 112)
});
JPART.jpSeal = sealArt({ body: '#aab0b8', spot: '#4a4a52', fin: '#8a9098' });
JPART.jpOrca = dolphinArt({ body: '#2a2a34', belly: '#ffffff', fin: '#3a3a46', extra: '<ellipse cx="150" cy="78" rx="10" ry="5" fill="#fff" stroke="none" transform="rotate(-20 150 78)"/>' });
JPART.jpHumpback = dolphinArt({ body: '#4a5a72', belly: '#e8eef4', fin: '#3a4a62', extra: '<circle cx="190" cy="104" r="2.5" fill="#e8eef4" stroke="none"/><circle cx="178" cy="108" r="2.5" fill="#e8eef4" stroke="none"/>' });
JPART.jpDugong = dolphinArt({ body: '#a0a0a8', belly: '#cfcfd4', fin: '#80808a' });
// 鳥
JPART.jpCrane = birdArt({ body: '#ffffff', belly: '#ffffff', wing: '#f1f1f1', head: '#ffffff', bc: '#d8b86a', beak: '<path d="M174 80 L206 86 L174 92Z"/>', tail: '<path d="M52 128 L8 152 L14 112 L48 108Z"/>', tc: '#2b2b2b', legs: legsY('#2b2b2b'),
  more: [['黑脖子', '<path d="M120 100 Q140 120 160 100 L162 110 Q140 128 118 112Z"/>', '#2b2b2b'], ['紅頭頂', '<path d="M126 48 Q142 36 160 50 Q142 56 126 54Z"/>', '#e8302a']] });
JPART.jpIbis = birdArt({ body: '#fff2ee', belly: '#ffe8e2', wing: '#f6d8d0', head: '#fff2ee', bc: '#2b2b2b', beak: '<path d="M174 74 L206 90 Q204 96 196 94 L174 90Z"/>', legs: legsY('#e8503a'), more: [['紅臉', '<ellipse cx="154" cy="82" rx="16" ry="12"/>', '#e8503a']] });
JPART.jpPheasant = birdArt({ body: '#3a8a5a', belly: '#2e6a46', wing: '#4a9a6a', head: '#2a5a8a', bc: '#e8c84a', legs: legsY('#c8a05a'), tail: '<path d="M52 128 L-8 170 L6 116 L48 108Z"/>', tc: '#b88a4a', more: [['紅臉', '<ellipse cx="148" cy="86" rx="15" ry="11"/>', '#e8302a']] });
JPART.jpFishOwl = owlArt({ body: '#b8905a', wing: '#8a6a3a', belly: '#f0e0c4', face: '#c8a06a', eye: '#ffb300', ring: '#e8d0a0' });
JPART.jpRail = birdArt({ body: '#5a4a3a', belly: '#9a9a90', wing: '#4a3a2c', head: '#4a4a46', bc: '#e8402a', legs: legsY('#e8402a'), more: [['白眼線', '<path d="M126 70 H164 V75 H126Z"/>', '#ffffff']] });
JPART.jpWoodpecker = birdArt({ body: '#6a4a30', belly: '#8a6a4a', wing: '#4a3220', head: '#6a4a30', bc: '#3a3a3a', beak: '<path d="M174 76 L208 84 L174 92Z"/>', legs: legsY('#555'), more: [['紅頭頂', '<path d="M118 52 Q140 32 166 48 Q140 56 118 62Z"/>', '#e8302a']] });
JPART.jpLongTailed = birdArt({ body: '#fffaf2', belly: '#ffffff', wing: '#6a6a72', head: '#ffffff', bc: '#3a3a3a', beak: '<path d="M174 80 L186 84 L174 90Z"/>', tail: '<path d="M52 128 L-6 166 L4 130 L48 108Z"/>', tc: '#3a3a42' });
JPART.jpCrow = birdArt({ body: '#26262e', belly: '#2e2e38', wing: '#1e1e26', head: '#26262e', bc: '#3a3a42', beak: '<path d="M174 70 L206 84 L174 98Z"/>', legs: legsY('#333') });
JPART.jpSeaEagle = birdArt({ body: '#5a4030', belly: '#6a4e3a', wing: '#2e2420', head: '#6a5a4a', bc: '#f2c23a', beak: '<path d="M172 68 L204 82 Q198 100 172 96Z"/>', tail: '<path d="M52 128 L6 156 L14 112 L48 108Z"/>', tc: '#ffffff', legs: legsY('#f2c23a'), more: [['白肩膀', '<ellipse cx="86" cy="106" rx="22" ry="10"/>', '#ffffff']] });
JPART.jpSwan = birdArt({ body: '#ffffff', belly: '#ffffff', wing: '#eef2f6', head: '#ffffff', bc: '#2b2b2b', beak: '<path d="M174 74 L204 84 L174 94Z"/>', legs: legsY('#2b2b2b'), more: [['黃嘴基', '<path d="M166 72 L186 79 L166 90Z"/>', '#ffd23a']] });
JPART.jpHeron = birdArt({ body: '#9aa8b4', belly: '#e8ecee', wing: '#7a8a98', head: '#e8ecee', bc: '#e8b83a', beak: '<path d="M174 78 L212 84 L174 92Z"/>', legs: legsY('#6a6a50'), more: [['黑眉', '<path d="M118 58 Q140 50 168 62 L168 68 Q140 60 118 66Z"/>', '#2b2b2b']] });
JPART.jpPuffin = birdArt({ body: '#2e2e36', belly: '#fffaf0', wing: '#26262e', head: '#2e2e36', bc: '#f2802a', beak: '<path d="M172 68 L204 80 L204 94 L172 96Z"/>', legs: legsY('#f2802a'), more: [['白臉', '<ellipse cx="150" cy="86" rx="14" ry="10"/>', '#ffffff']] });
JPART.jpAlbatross = birdArt({ body: '#ffffff', belly: '#ffffff', wing: '#2b2b32', head: '#ffe8a8', bc: '#f2a0b0', beak: '<path d="M174 72 L208 84 Q204 96 174 96Z"/>', legs: legsY('#f2a0b0') });
JPART.jpWarbler = birdArt({ body: '#8a7a50', belly: '#e8e0c0', wing: '#6a5c3a', head: '#8a7a50', bc: '#6a5a40', more: [['白眉', '<path d="M124 64 H162 V70 H124Z"/>', '#f6f0d8']] });
// 兩棲與爬蟲
JPART.jpGiantSalamander = salamanderArt({ body: '#6a5a46', belly: '#4a3e30', spot: '#4a3e30' });
JPART.jpNewt = salamanderArt({ body: '#4a3e34', belly: '#e8402a', spot: '#e8402a' });
JPART.jpTreeFrog = frogArt({ body: '#58c050', belly: '#e8f6c8', toe: '#a8e070', more: [['側線', '<path d="M52 110 Q100 130 148 110 L148 116 Q100 136 52 116Z"/>', '#3a7a2a']] });
JPART.jpStoneTurtle = { regs: SPECIES.turtle.regs.map(r => r.slice()), extra: SPECIES.turtle.extra };
JPART.jpStoneTurtle.regs[3][2] = '#7a5a38'; JPART.jpStoneTurtle.regs[4][2] = '#9a7a52';
JPART.jpLoggerhead = { regs: SPECIES.turtle.regs.map(r => r.slice()), extra: SPECIES.turtle.extra };
JPART.jpLoggerhead.regs[3][2] = '#a8502a'; JPART.jpLoggerhead.regs[4][2] = '#c87a4a';
// 魚與水裡的生物
const eelArt = {
  regs: [['身體', '<path d="M8 150 Q40 108 80 130 Q120 152 150 110 Q170 86 192 98 Q198 120 176 132 Q150 164 112 162 Q70 160 40 178 Q16 178 8 150Z"/>', '#6a5a4a'],
    ['肚子', '<path d="M30 168 Q70 150 112 154 Q150 152 176 128 Q152 158 112 162 Q70 162 40 178Z"/>', '#f0e0c0'], ['背鰭', '<path d="M48 124 Q80 106 112 130 L112 138 Q80 118 48 134Z"/>', '#4a3e32']],
  extra: EYE(178, 104, 5) + SMILE(186, 118, 6) + BLUSH(170, 118)
};
JPART.jpEel = eelArt;
JPART.jpPufferfish = {
  regs: [['尾鰭', '<path d="M34 110 L2 84 Q14 110 2 136Z"/>', '#b9a47a'], ['身體', '<circle cx="106" cy="110" r="70"/>', '#c9b88a'], ['肚子', '<path d="M54 130 Q106 190 158 130 Q106 156 54 130Z"/>', '#fff6dc'],
    ['斑點', '<circle cx="76" cy="84" r="7"/><circle cx="104" cy="70" r="7"/><circle cx="84" cy="112" r="6"/><circle cx="114" cy="100" r="6"/><circle cx="66" cy="136" r="5"/>', '#5a4a34'], ['胸鰭', '<ellipse cx="112" cy="128" rx="14" ry="9"/>', '#d8c898']],
  extra: EYE(140, 92, 8) + '<path d="M172 112 Q178 116 172 122"/>' + BLUSH(142, 116) + '<path d="M60 70 L52 62 M80 50 L76 40 M120 44 L122 34" stroke-width="3"/>'
};
JPART.jpSeaBream = fishArt({ body: '#f0907a', belly: '#fde0d0', fin: '#e8705a', marks: '<circle cx="90" cy="82" r="3"/><circle cx="106" cy="76" r="3"/><circle cx="122" cy="80" r="3"/><circle cx="100" cy="92" r="3"/>', mc: '#5ab0e8' });
JPART.jpYellowtail = fishArt({ body: '#6a8aa8', belly: '#f4f0e0', fin: '#e8c04a', marks: '<path d="M44 104 Q100 112 196 100 L196 108 Q100 120 44 112Z"/>', mc: '#f2c83a' });
JPART.jpBonito = fishArt({ body: '#3a5a8a', belly: '#e0e8f0', fin: '#4a6a9a', marks: '<path d="M84 100 Q96 124 100 142 M106 98 Q118 122 122 140 M128 96 Q140 120 144 138" fill="none" stroke="#2a3a5a" stroke-width="5" stroke-linecap="round"/>', mc: 'none' });
JPART.jpSaury = fishArt({ body: '#6a88a8', belly: '#e8eef4', fin: '#8aa0b8', marks: '<path d="M44 106 H190 V112 H44Z"/>', mc: '#c8d8e8', extra: '<path d="M196 98 L210 100 L196 106Z" fill="#f2c83a"/>' });
JPART.jpMasu = fishArt({ body: '#b8c4cc', belly: '#fde8e8', fin: '#e8a0a8', marks: '<path d="M44 100 Q100 112 190 98 L190 108 Q100 124 44 112Z"/>', mc: '#f6a0b4' });
JPART.jpSalmon = fishArt({ body: '#aab8c2', belly: '#f6dcd2', fin: '#c8887a', marks: '<circle cx="84" cy="84" r="3"/><circle cx="110" cy="80" r="3"/><circle cx="136" cy="84" r="3"/><circle cx="98" cy="94" r="3"/>', mc: '#5a6a78' });
JPART.jpBiwaCatfish = fishArt({ body: '#6a6a5a', belly: '#d8d4b8', fin: '#5a5a4a', extra: '<path d="M196 100 Q214 92 220 100 M196 110 Q214 114 220 108" fill="none" stroke="#4a4a3a" stroke-width="3"/>' });
JPART.jpMedaka = fishArt({ body: '#e8d8a8', belly: '#fffaec', fin: '#d8c890', extra: '<circle cx="168" cy="90" r="3" fill="#fff" stroke="none"/>' });
JPART.jpGoldfish = fishArt({ body: '#ff7a2a', belly: '#ffa860', fin: '#ff9a4a', marks: '<path d="M60 80 Q96 62 134 70 Q110 94 70 96Z"/>', mc: '#ff5a1a' });
JPART.jpAyu = fishArt({ body: '#b8c488', belly: '#fffbe0', fin: '#c8d098', extra: '<path d="M156 80 Q170 74 178 88 Q166 92 156 90Z" fill="#ffd23a" stroke="none"/>' });
JPART.jpOcto = {
  regs: [['觸手', '<path d="M32 130 Q8 150 20 182 Q30 192 38 178 Q36 158 56 150Z"/><path d="M62 150 Q50 188 70 198 Q82 194 80 174 Q86 162 100 158Z"/><path d="M100 158 Q112 162 120 174 Q118 194 130 198 Q150 190 140 150Z"/><path d="M144 150 Q164 158 162 178 Q170 192 182 182 Q192 150 168 130Z"/>', '#e0605a'],
    ['頭', '<path d="M30 110 Q30 20 100 18 Q170 20 170 110 Q170 150 100 156 Q30 150 30 110Z"/>', '#e8706a'], ['吸盤', '<circle cx="28" cy="170" r="3"/><circle cx="70" cy="184" r="3"/><circle cx="126" cy="184" r="3"/><circle cx="170" cy="170" r="3"/><circle cx="100" cy="150" r="3"/>', '#f6c8c0']],
  extra: EYE(78, 98, 8) + EYE(122, 98, 8) + SMILE(100, 124, 10) + BLUSH(58, 116) + BLUSH(142, 116)
};
JPART.jpSquid = {
  regs: [['觸手', '<path d="M70 128 L60 190 M86 130 L82 196 M100 130 V198 M114 130 L118 196 M130 128 L140 190" fill="none" stroke="#7ac0d8" stroke-width="7" stroke-linecap="round"/>', 'none'],
    ['身體', '<path d="M100 10 Q158 50 144 134 L56 134 Q42 50 100 10Z"/>', '#9ad8e8'], ['鰭', '<path d="M100 10 L56 44 L100 58 L144 44Z"/>', '#7ac0d8'], ['發光點', '<circle cx="80" cy="80" r="4"/><circle cx="104" cy="70" r="4"/><circle cx="120" cy="96" r="4"/><circle cx="90" cy="108" r="4"/><circle cx="70" cy="112" r="4"/>', '#e8ffff']],
  extra: EYE(82, 118, 6) + EYE(118, 118, 6) + SMILE(100, 130, 6) + '<circle cx="100" cy="42" r="14" fill="#d8ffff" opacity=".5" stroke="none"/>'
};
JPART.jpUrchin = {
  regs: [['刺', ARC(18, a => `<path d="M100 110 L100 40" stroke-width="7" stroke-linecap="round" fill="none" stroke="#3a2a52" transform="rotate(${a} 100 110)"/>`), 'none'], ['身體', '<circle cx="100" cy="110" r="50"/>', '#5a3a7a'], ['高光', '<ellipse cx="82" cy="88" rx="14" ry="8"/>', '#8a6aa8']],
  extra: EYE(84, 108, 6) + EYE(116, 108, 6) + SMILE(100, 124, 8) + BLUSH(70, 122) + BLUSH(130, 122)
};
const crabArt = o => ({
  regs: [['大螯', '<ellipse cx="30" cy="112" rx="22" ry="15"/><ellipse cx="170" cy="112" rx="22" ry="15"/>', o.claw || o.body], ['身體', '<ellipse cx="100" cy="132" rx="52" ry="38"/>', o.body],
    ['腿', o.legs, 'none'], ['頭殼', '<ellipse cx="100" cy="98" rx="34" ry="24"/>', o.shell || o.body]],
  extra: '<path d="M88 78 V62 M112 78 V62"/>' + EYE(88, 60, 6) + EYE(112, 60, 6) + SMILE(100, 108, 8) + BLUSH(80, 108) + BLUSH(120, 108)
});
const legsOf = (c, w) => `<path d="M56 150 L30 184 M70 160 L58 196 M144 160 L156 196 M144 150 L170 184" fill="none" stroke="${c}" stroke-width="${w}"/>`;
JPART.jpKingCrab = crabArt({ body: '#c8503a', shell: '#d8644a', claw: '#b8402e', legs: legsOf('#b8402e', 8) });
JPART.jpSnowCrab = crabArt({ body: '#e8905a', shell: '#f0a070', claw: '#d8804a', legs: '<path d="M60 146 L10 170 M70 158 L24 196 M140 158 L176 196 M140 146 L190 170" fill="none" stroke="#d8804a" stroke-width="5"/>' });
JPART.jpSpiderCrab = crabArt({ body: '#e8703a', shell: '#f08a52', claw: '#d8602e', legs: '<path d="M58 146 L6 120 M64 158 L8 160 M70 164 L16 196 M142 164 L186 196 M142 158 L194 160 M142 146 L194 120" fill="none" stroke="#d8602e" stroke-width="5"/>' });
// 昆蟲
JPART.jpBeetle = {
  regs: [['腳', '<path d="M60 146 L34 184 M100 160 V198 M140 146 L166 184" fill="none" stroke="#3a2a20" stroke-width="7" stroke-linecap="round"/>', 'none'], ['身體', '<ellipse cx="100" cy="128" rx="50" ry="58"/>', '#6a3a22'], ['翅線', '<path d="M100 76 V184" fill="none" stroke="#4a2616" stroke-width="3"/>', 'none'],
    ['頭', '<ellipse cx="100" cy="66" rx="26" ry="20"/>', '#4a2a1a'], ['角', '<path d="M100 50 Q100 12 70 6 Q90 22 94 48Z"/><path d="M104 44 Q134 28 142 6 Q128 36 110 52Z"/>', '#3a2012']],
  extra: EYE(88, 68, 4.5) + EYE(112, 68, 4.5) + SMILE(100, 80, 6)
};
JPART.jpStagBeetle = {
  regs: [['腳', '<path d="M60 150 L34 188 M100 164 V198 M140 150 L166 188" fill="none" stroke="#1e140e" stroke-width="7" stroke-linecap="round"/>', 'none'], ['身體', '<ellipse cx="100" cy="130" rx="46" ry="56"/>', '#2e2018'], ['翅線', '<path d="M100 80 V186" fill="none" stroke="#1a100a" stroke-width="3"/>', 'none'],
    ['頭', '<ellipse cx="100" cy="68" rx="28" ry="20"/>', '#3a2a20'], ['大顎', '<path d="M84 56 Q56 28 46 44 Q70 42 90 64Z"/><path d="M116 56 Q144 28 154 44 Q130 42 110 64Z"/>', '#4a3224']],
  extra: EYE(88, 70, 4.5) + EYE(112, 70, 4.5) + SMILE(100, 82, 6)
};
JPART.jpFirefly = {
  regs: [['翅膀', '<ellipse cx="60" cy="100" rx="24" ry="50" transform="rotate(20 60 100)"/><ellipse cx="140" cy="100" rx="24" ry="50" transform="rotate(-20 140 100)"/>', '#dfeaf2'], ['身體', '<ellipse cx="100" cy="110" rx="26" ry="48"/>', '#4a3a30'], ['光', '<ellipse cx="100" cy="150" rx="24" ry="20"/>', '#f6f06a'], ['頭', '<circle cx="100" cy="56" r="22"/>', '#3a2e26'], ['紅前胸', '<path d="M78 70 Q100 62 122 70 L118 84 Q100 78 82 84Z"/>', '#e8504a']],
  extra: EYE(92, 54, 4.5) + EYE(108, 54, 4.5) + '<path d="M90 36 L82 18 M110 36 L118 18"/><circle cx="100" cy="150" r="34" fill="#fff27a" opacity=".3" stroke="none"/>'
};
JPART.jpDragonfly = {
  regs: [['翅膀', '<ellipse cx="44" cy="84" rx="42" ry="11" transform="rotate(-8 44 84)"/><ellipse cx="156" cy="84" rx="42" ry="11" transform="rotate(8 156 84)"/><ellipse cx="50" cy="108" rx="38" ry="10" transform="rotate(8 50 108)"/><ellipse cx="150" cy="108" rx="38" ry="10" transform="rotate(-8 150 108)"/>', '#e2eef6'],
    ['身體', '<path d="M91 60 H109 V186 Q100 198 91 186Z"/>', '#d83a2a'], ['頭', '<circle cx="100" cy="48" r="24"/>', '#c82a1a']],
  extra: EYE(88, 46, 6) + EYE(112, 46, 6) + SMILE(100, 62, 5)
};
JPART.jpCicada = {
  regs: [['翅膀', '<ellipse cx="62" cy="118" rx="22" ry="62" transform="rotate(14 62 118)"/><ellipse cx="138" cy="118" rx="22" ry="62" transform="rotate(-14 138 118)"/>', '#e6efe0'], ['身體', '<ellipse cx="100" cy="116" rx="30" ry="54"/>', '#4a4a30'], ['頭', '<ellipse cx="100" cy="56" rx="40" ry="22"/>', '#3a4a2a'], ['翅脈', '<path d="M62 70 L66 170 M138 70 L134 170" fill="none" stroke="#8a9a7a" stroke-width="2.5"/>', 'none']],
  extra: EYE(76, 54, 6) + EYE(124, 54, 6) + SMILE(100, 66, 6)
};
// 植物
JPART.jpSakura = treeArt({ trunk: '#6a4a3a', leaf: '#ffc8d8', crown: '<circle cx="100" cy="62" r="46"/><circle cx="56" cy="86" r="32"/><circle cx="144" cy="86" r="32"/>', more: [['花瓣', '<circle cx="72" cy="48" r="8"/><circle cx="124" cy="44" r="8"/><circle cx="142" cy="82" r="8"/><circle cx="58" cy="92" r="8"/><circle cx="100" cy="76" r="8"/>', '#fff0f4']] });
JPART.jpFujiSakura = flowerArt({ color: '#ffb8cc', center: '#ffe27a', petals: petal5(0, 0, 22, 30) });
JPART.jpUme = flowerArt({ color: '#ff8fb0', center: '#ffd54f', petals: petal5(0, 0, 24, 28) });
JPART.jpMaple = treeArt({ trunk: '#7a4e34', leaf: '#e8402a', crown: SP2.maple.regs[1][1] });
JPART.jpGinkgo = treeArt({ trunk: '#8a6a4a', leaf: '#ffd23a', crown: '<path d="M100 14 Q36 18 26 94 Q62 70 100 92 Q138 70 174 94 Q164 18 100 14Z"/>' });
JPART.jpSugi = treeArt({ trunk: '#8a5230', leaf: '#2f7a4a', crown: SP2.cedar.regs[1][1] });
JPART.jpHinoki = treeArt({ trunk: '#b8723e', leaf: '#58a86a', crown: '<path d="M100 6 Q60 30 64 62 Q40 72 48 104 Q70 94 100 98 Q130 94 152 104 Q160 72 136 62 Q140 30 100 6Z"/>' });
JPART.jpYakusugi = treeArt({ trunk: '#7a5230', leaf: '#2a6a3e', crown: SP2.cedar.regs[1][1], more: [['苔', '<ellipse cx="100" cy="190" rx="34" ry="9"/><ellipse cx="86" cy="110" rx="12" ry="6"/>', '#6cc24a']] });
JPART.jpPine = treeArt({ trunk: '#6a4a32', leaf: '#2e7a4a', crown: '<path d="M30 70 Q100 20 170 70 Q100 86 30 70Z"/><path d="M40 40 Q100 4 160 40 Q100 52 40 40Z"/><path d="M26 100 Q100 60 174 100 Q100 116 26 100Z"/>' });
JPART.jpBeech = treeArt({ trunk: '#c8c4b8', leaf: '#7ac05a', crown: '<circle cx="100" cy="62" r="46"/><circle cx="56" cy="88" r="32"/><circle cx="144" cy="88" r="32"/>' });
JPART.jpWisteria = treeArt({ trunk: '#7a5a42', leaf: '#6cc24a', crown: '<path d="M20 40 Q100 -10 180 40 L180 62 H20Z"/>', more: [['藤花', '<path d="M38 62 Q32 90 40 110 Q50 90 50 62Z"/><path d="M74 62 Q68 94 76 116 Q88 94 88 62Z"/><path d="M112 62 Q106 94 114 114 Q126 94 126 62Z"/><path d="M148 62 Q144 90 152 106 Q162 90 160 62Z"/>', '#b48ae0']] });
JPART.jpHydrangea = flowerArt({ color: '#6a9ae8', center: '#8ab4ff', petals: [[64, 44], [100, 30], [136, 44], [50, 76], [150, 76], [84, 54], [116, 54]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="22"/>`).join('') });
JPART.jpIris = flowerArt({ color: '#7a5ad8', center: '#ffe27a', petals: '<ellipse cx="68" cy="70" rx="16" ry="34" transform="rotate(-40 68 70)"/><ellipse cx="132" cy="70" rx="16" ry="34" transform="rotate(40 132 70)"/><ellipse cx="100" cy="36" rx="16" ry="30"/>' });
JPART.jpLavender = flowerArt({ color: '#9a6ad8', center: '#b48ae8', petals: '<rect x="56" y="22" width="22" height="70" rx="11"/><rect x="89" y="6" width="22" height="84" rx="11"/><rect x="122" y="22" width="22" height="70" rx="11"/>' });
JPART.jpNemophila = flowerArt({ color: '#7ab8f2', center: '#ffffff', petals: petal5(0, 0, 22, 30) });
JPART.jpCamellia = flowerArt({ color: '#e8303a', center: '#ffd54f', petals: ARC(7, a => `<ellipse cx="100" cy="44" rx="22" ry="34" transform="rotate(${a} 100 82)"/>`) });
JPART.jpChrysanthemum = flowerArt({ color: '#ffd23a', center: '#e8a020', petals: ARC(14, a => `<ellipse cx="100" cy="48" rx="9" ry="30" transform="rotate(${a} 100 82)"/>`) });
JPART.jpSpiderLily = flowerArt({ color: '#e8303a', center: '#c0202a', petals: ARC(6, a => `<path d="M100 82 Q90 30 66 16 Q104 34 108 82Z" transform="rotate(${a} 100 82)"/>`) });
JPART.jpSusuki = treeArt({ trunk: '#c8b46a', leaf: '#e8dcb0', crown: '<path d="M100 100 Q54 60 30 6 Q76 40 100 66 Q124 40 170 6 Q146 60 100 100Z"/>' });
JPART.jpMoss = treeArt({ trunk: '#8a6a4a', leaf: '#58a840', crown: '<path d="M10 124 Q20 60 100 54 Q180 60 190 124Z"/>' });
JPART.jpTea = treeArt({ trunk: '#8a6a4a', leaf: '#3f9a46', crown: '<circle cx="100" cy="62" r="46"/><circle cx="56" cy="88" r="32"/><circle cx="144" cy="88" r="32"/>', more: [['新芽', '<ellipse cx="74" cy="44" rx="8" ry="12"/><ellipse cx="126" cy="40" rx="8" ry="12"/><ellipse cx="142" cy="78" rx="8" ry="12"/><ellipse cx="62" cy="86" rx="8" ry="12"/>', '#a8e070']] });
const fruitDots = c => `<circle cx="70" cy="50" r="10"/><circle cx="120" cy="38" r="10"/><circle cx="140" cy="76" r="10"/><circle cx="64" cy="94" r="10"/><circle cx="100" cy="84" r="10"/>`;
JPART.jpMikan = treeArt({ trunk: '#7a5a3a', leaf: '#4aa84a', crown: '<circle cx="100" cy="62" r="46"/><circle cx="56" cy="88" r="32"/><circle cx="144" cy="88" r="32"/>', more: [['蜜柑', fruitDots(), '#ff9a1a']] });
JPART.jpYuzu = treeArt({ trunk: '#7a5a3a', leaf: '#4aa84a', crown: '<circle cx="100" cy="62" r="46"/><circle cx="56" cy="88" r="32"/><circle cx="144" cy="88" r="32"/>', more: [['柚子', fruitDots(), '#f2d23a']] });
JPART.jpPersimmon = treeArt({ trunk: '#6a4a32', leaf: '#b8c860', crown: '<circle cx="100" cy="62" r="46"/><circle cx="56" cy="88" r="32"/><circle cx="144" cy="88" r="32"/>', more: [['柿子', '<circle cx="70" cy="52" r="12"/><circle cx="122" cy="42" r="12"/><circle cx="142" cy="80" r="12"/><circle cx="62" cy="96" r="12"/><circle cx="100" cy="86" r="12"/>', '#ff7a2a']] });
JPART.jpRice = treeArt({ trunk: '#a8c050', leaf: '#e8c04a', crown: '<path d="M100 120 Q60 60 24 26 Q70 48 104 100 Q140 40 176 26 Q146 74 106 120Z"/>', more: [['稻穗', '<ellipse cx="34" cy="34" rx="8" ry="14"/><ellipse cx="166" cy="34" rx="8" ry="14"/><ellipse cx="60" cy="58" rx="7" ry="12"/><ellipse cx="140" cy="58" rx="7" ry="12"/>', '#f2d868']] });
JPART.jpRapeseed = flowerArt({ color: '#ffd23a', center: '#f2a010', petals: ARC(4, a => `<ellipse cx="100" cy="48" rx="24" ry="30" transform="rotate(${a + 45} 100 82)"/>`) });

/* ---------- 放進遊戲:朋友、介紹、叫聲、聲音(和 friends2.js 一樣的做法)---------- */
FRIENDS_JP.forEach(([id, n, e, snd, grp, intro], i) => {
  const G = GROUP3[grp], h = i * 7 + n.length * 3, [g, pitch, rate] = G.v[h % G.v.length];
  FRIENDS[id] = { n, e, snd, line: `我是${n},我們做朋友吧!` };
  if (grp === 'plant') FRIENDS[id].plant = true;
  INTRO[id] = intro; VOICE_PROFILES[id] = { g, pitch, rate };
  VOICE_OF_NAME[n] = id; FRIEND_BY_NAME[n] = id; FRIEND_GROUP[id] = grp;
  VSTYLE[id] = { pre: G.pre[h % G.pre.length], suf: G.suf[(h >> 1) % G.suf.length], chunk: G.chunk, cont: G.cont, rate: G.rate || 1 };
  FRIEND_ART[id] = JPART[id];
});
