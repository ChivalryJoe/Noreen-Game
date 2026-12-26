'use strict';
/* ===== 旅行去!:景點成就 =====
   189 個景點各有一個特殊條件,完成拿到獎盃、稱號(有的送衣服)。9 種共用玩法 + 5 個招牌玩法(tripspot.js 的 SIG)。
   玩法內容在 tripfeat_data.js(FEAT_D)。也決定每個景點今天有哪些小遊戲(locGames)。
   對外:FEATS、featGo、featHas、featGive、locGames、featPage、ftSolve(測試用的自動解)。
   沒有失敗:錯了給提示再試;提示按兩次以上會把下一步亮起來。 */
// 稱號、條件、玩法、衣服、小遊戲:照 docs/trip-feats.md(由 .scratch/trip5/feat_gen.js 抄進來,不要手改)
const FEAT_ROWS = `
oldst|河岸點心通|把阿給、魚酥、鐵蛋、酸梅湯和它們的樣子配對|分||ferry、cooking
fort|紅毛城時光師|把西班牙人建城、荷蘭人重建、英國領事館排成對的順序|排||
wharf|情人橋夕陽|等太陽碰到海面的那一刻按快門，把情人橋一起拍進去|等||ferry
mangrove|水筆仔接班人|看水筆仔的胎生苗怎麼長大，把 4 張圖排好|排||photo、foodchain、diff
bali|渡輪小船長|把渡輪從八里開到淡水，靠岸停好|走||foodchain、ferry
taipei101|風阻尼球守護員|強風來的時候，讓風阻尼球往反方向擺，穩住大樓 3 次|等||
chiang|八角屋頂拼圖師|把藍色的八角屋頂和白色大門拼回去|拼||
longshan|屋頂尋龍人|在廟的屋頂上找到 5 條龍|找||
npm|翠玉白菜小偵探|在翠玉白菜上找到躲著的兩隻昆蟲|找||
shilin|夜市小老闆|照 3 位客人說的，做好大餅包小餅|做|夜市圍裙|cooking
beitou|溫泉蛋計時員|在旅館廚房看著鍋子的溫度計，等溫泉蛋剛剛好再撈起來|等||
zoo|動物搬家隊|把 6 種動物送到適合牠們的展示區|分||photo、foodchain、diff
maokong|纜車賞茶人|坐纜車上山，數出沿路有幾塊茶園|數||guard、bridge
dadaocheng|年貨採買王|照家人的清單，在老街找齊 6 樣年貨|找||cooking
yangming|火山觀察員|在草原和山谷找到 3 個證據，說明陽明山是火山|找||bridge
jiufen|紅燈籠點燈人|從石階最下面走到最上面，把紅燈籠一盞一盞點亮|走|礦工頭燈帽|cooking
pingxi|許願天燈師|設計一盞天燈，選一個願望放上天|做|天燈圍巾|bridge
yehliu|奇岩想像家|完成招牌玩法「奇岩想像」|招||diff
wulai|台車小司機|開台車到瀑布，路上找到 3 個風景|走||bridge
bitan|天鵝船船長|踩天鵝船穿過吊橋下面，再繞回岸邊|走||ferry
yingge|小小陶藝家|拉坯、上釉、燒窯，做一個自己的陶杯|做|陶藝圍裙|
sanxia|紅磚拱廊師|把紅磚拱廊缺掉的磚塊補回去|拼||cooking
fulong|沙雕藝術家|用沙子堆一座自己設計的沙雕|做||cooking
houtong|貓咪點名員|完成招牌玩法「貓咪點名」|招||photo
jinshan|挖地瓜好手|看葉子和藤蔓，找到土裡的 5 顆地瓜|找||guard、cooking
keelung|雨港美食家|在下雨的晚上，照線索找到 5 個攤位|找||cooking
shimen|水庫管理員|看水位決定什麼時候開水門，讓水量剛剛好|等||
lalashan|神木年輪師|放大看，數出一段年輪有幾圈|數||guard、bridge
daxi|巴洛克花紋師|把老房子正面的花紋拼回去|拼||cooking
beipu|擂茶小師傅|照順序放材料、磨細、沖熱水，做好一碗擂茶|排||cooking
neiwan|小火車站長|照時刻表，讓小火車準時進站 3 次|等||cooking
nanliao|風箏飛行員|設計一個風箏，看風向把它放到最高|做||
shitoushan|獅頭描線員|在山的稜線上，描出獅子頭的樣子|找||bridge
nanzhuang|溪邊蝴蝶員|不驚動牠們，數出溪邊停了幾隻蝴蝶|數||photo、cooking、bridge
sanyi|木雕小師傅|選一塊木頭，一步一步刻出一隻動物|做|桐花髮飾、木雕圍裙|colorzzle、bridge
gaomei|風車與夕陽|等太陽落到兩座風車中間，拍一張照|等||photo、foodchain、diff
fengchia|雞排攤小幫手|記住 5 位客人點的東西，全部送對|分||cooking
rainbow|彩色牆畫家|在一面空白的牆上，畫出自己設計的圖|做||colorzzle
wuling|鉤吻鮭領航員|完成招牌玩法「櫻花鉤吻鮭往上游」|招||foodchain、colorzzle、guard
guguan|藍色小鳥在哪裡|在樹林裡找到 4 隻黑枕藍鶲，不驚動牠們|找||photo、bridge
lukang|九曲巷嚮導|走出彎彎曲曲的九曲巷|走||cooking
baguashan|鷹群計數員|用望遠鏡，數出天空有幾隻灰面鵟鷹|數||photo
sunmoonlake|環湖小騎士|騎腳踏車沿著湖邊走，停 3 站看湖|走||ferry
qingjing|牧羊小幫手|吹哨子請牧羊犬幫忙，帶 8 隻綿羊回羊圈|走||guard
xitou|竹林測量員|比一比，找出竹林裡最高的 3 棵孟宗竹|找||photo、diff、bridge
hehuan|高山四季師|把合歡山四個季節的風景排好|排|水鹿鹿角|photo、foodchain、diff
yushan|玉山登頂隊員|看天氣和體力安排休息，慢慢走到山頂|走|黑熊頭套|photo、foodchain
beigang|廟會小鼓手|跟著鑼鼓的節奏，打完一段|等||
gukeng|咖啡小農|把白花、紅果、咖啡豆、一杯咖啡排好|排||guard、cooking、bridge
alishan|雲海日出|坐小火車上山，等太陽從雲海升起來的那一刻|等||photo、bridge
fenqihu|鐵路便當師|把菜擺進便當盒，蓋子要蓋得起來|拼||cooking、bridge
chiayi|夜市算帳王|幫老闆算對要找 5 位客人多少錢|分||cooking
dongshi|蚵架小幫手|等潮水退了，把蚵串掛滿一排蚵架|等||foodchain、cooking
anping|古堡修復員|照形狀，把古堡缺掉的牆補回去|拼||
chikan|石龜點名員|數出院子裡有幾隻背著石碑的石龜|數||
qigu|琵鷺計數員|完成招牌玩法「賞鳥望遠鏡」|招|曬鹽防曬面罩|photo、foodchain、diff
sicao|綠色隧道船夫|撐著小船慢慢通過，不碰到樹根|走||photo、foodchain、diff、ferry
guanziling|蘭花園丁|把隔壁後壁區溫室送來的蝴蝶蘭，照顏色和花紋分好|分||colorzzle、guard、bridge
lotus|龍進虎出|從龍的嘴巴走進去，從老虎的嘴巴走出來|走||
cijin|燈塔守護員|晚上點亮燈塔，帶 3 艘船平安進港|走||ferry
foguang|包水餃高手|包好 5 顆不會破的素水餃|做||cooking
pier2|倉庫大變身|把一間舊倉庫，布置成自己的藝術展|做||
maolin|紫蝶調查員|不驚動牠們，數出一棵樹上有幾隻紫斑蝶|數|紫蝶翅膀|photo、diff、bridge
shoushan|獼猴好鄰居|遇到獼猴的 3 種情況，都選對怎麼做|分||photo、diff、bridge
kenting|梅花鹿追蹤員|跟著地上的腳印走，遠遠看到梅花鹿|走||photo、sokoban、bubble
eluanbi|椰子蟹護送隊|晚上請車子慢下來，讓椰子蟹平安過馬路|等|船長帽|sokoban、bubble
xiaoliuqiu|海龜分辨員|看嘴巴和背甲，分清楚綠蠵龜和玳瑁|分|浮潛面鏡|diff、sokoban、bubble、ferry
sandimen|琉璃珠串珠師|選喜歡的花紋，串一條自己的琉璃珠項鍊|做|琉璃珠項鍊|bridge
nmmba|深海潛水員|坐潛水艇往下，在對的深度找到 4 種深海動物|找|研究員白袍|photo、foodchain、diff、bubble
jiaoxi|溫泉菜農|用放涼的溫泉水種空心菜，等長高了再採|等||guard
taipingshan|檜木林司機|開小火車穿過雲海，看清楚軌道再轉彎|走||photo、bridge
guishan|海上龜島|坐船繞島一圈，找到它最像烏龜的角度|找||ferry
luodong|卜肉小廚師|看顏色、聽聲音，等卜肉炸得剛剛好|等||cooking
suao|冷泉實驗家|把溫度計放對地方，分清楚冷泉和溫泉|分||
taroko|峽谷的祕密|照順序，看河水怎麼把大理石切成峽谷|排||foodchain、bridge
qixingtan|疊石頭高手|在海灘疊好 5 層石頭，再放回原來的地方|拼||
liyu|鯉魚潭划船手|划船繞過 5 個浮球|走||ferry
qingshui|斷崖瞭望員|用望遠鏡，在海上和天空找到 3 樣東西|找||
yuli|紅鳥尋蹤人|在森林裡找到紅色的朱鸝，不驚動牠|找||photo、guard、bridge
hualienport|賞鯨解說員|看噴氣和背鰭的樣子，認出是哪一種鯨豚|分|賞鯨救生衣|photo、foodchain、diff、ferry
chishang|稻田四格畫|把插秧、長高、結穗、收割排好|排|斗笠|colorzzle、guard
zhiben|黃裳鳳蝶變身|把黃裳鳳蝶從卵到長出翅膀的樣子排好|排||bridge
sanxiantai|跨海拱橋|數出橋有幾個拱，走到對面的小島|數||sokoban、bubble
ludao|浮潛記錄員|認出 5 種珊瑚礁的魚，只看不碰|找||sokoban、bubble、ferry
lanyu|拼板舟學徒|把一片一片木板，拼成一艘拼板舟|拼|達悟銀盔|sokoban、bubble、ferry
luye|熱氣球駕駛員|升高或降低找到順風，飛到終點|走||guard
penghu_qimei|雙心石滬修復師|用石頭把石滬的缺口補好|拼||sokoban、bubble、ferry
jibei|沙灘清潔隊|把沙灘上的垃圾撿乾淨，分類放好|分||sokoban、bubble、ferry
penghubridge|跨海大橋駕駛|過橋時吹來強風，穩穩開到對岸|走||
mazu|古廟雕刻尋寶|在廟的樑柱上找到 5 種雕刻|找|平安符|
juguang|蜂虎好鄰居|遠遠數出土坡上有幾個栗喉蜂虎的洞|數||photo、diff
zhaishan|坑道搖槳人|用燈照路，把小船從坑道划出來|走||ferry
shuitou|紅磚古厝師|用石頭、紅磚和紅瓦，拼好一間古厝的牆和屋頂|拼||
beigan|石頭村找路員|在山坡的石頭屋之間，走到海邊|走||ferry
nangan|藍眼淚之夜|把燈關掉，等眼睛習慣黑暗，看到海邊的藍光|等||ferry
dongyin|黑尾鷗守望員|在海崖上的一群海鳥裡，找出黑尾鷗|找||photo、diff、ferry
wangan|海龜媽媽守護員|把海邊的燈一盞一盞關掉，讓綠蠵龜媽媽安心上岸生蛋|等|綠蠵龜殼背包|sokoban、bubble、ferry
fanshed|轉車台調度員|轉動轉車台，把 4 輛火車頭送進車庫|走||
wanggong|採蚵鐵牛隊|看潮汐表，趁退潮開鐵牛車去採蚵|等|漁夫帽|foodchain、cooking
xiluo|大橋組裝師|把鋼架一節一節接起來，讓大橋通到對岸|拼||
hinoki|日式木屋管理員|在木屋裡找到 5 樣以前的東西|找||
lantan|蘭潭泛月|等月亮升到湖面上，拍下水上的月光|等||ferry
budai|鹽田小工人|照順序，把海水曬成白白的鹽|排||cooking
opera|曲面探險家|在沒有直角的走廊裡，找到路走到舞台|走||
jiji|綠色隧道列車長|開小火車沿著綠色隧道走，停 3 站載客人|走|站長帽|bridge
donding|製茶學徒|照順序做茶，把茶葉揉成小球的樣子|排|採茶頭巾|guard、bridge
yujing|芒果套袋員|幫芒果套上袋子，等熟了再採|等|農夫吊帶褲|guard
chimei|提琴耳朵王|聽聲音，分清楚小提琴和大提琴|聽||
meinong|油紙傘畫師|畫一把自己設計的油紙傘|做|客家藍衫|colorzzle、guard
qishan|香蕉列車裝貨員|把香蕉一串一串，剛剛好裝滿車廂|拼||guard、cooking
hengchun|四城門嚮導|走一圈，找齊東、西、南、北四座城門|走||
wutai|石板屋工匠|用一片一片的石板，疊好一間石板屋|拼|百合花冠|bridge
heping|海蝕觀察員|照順序，看海浪和風怎麼做出蘑菇石|排||foodchain、diff、sokoban
chaojing|潮間帶觀察員|跟著解說員，在潮間帶找到 5 種生物，只看不帶走|找||foodchain、diff、sokoban、bubble
xinpu|曬柿餅師傅|把削皮、日曬、風乾排好，做出柿餅|排||cooking
hccity|廟宇屋頂師|把城隍廟的屋頂，一層一層疊回去|拼||cooking
coast17|濱海騎士|沿著海岸騎車，經過紅樹林、濕地和賞鳥區|走||photo、foodchain、diff
ncfta|戲班小幫手|幫 4 位演員，配好角色的妝和衣服|分|歌仔戲頭冠|
liushi|金針採收員|只採還沒開的花苞，裝滿一籃|找||colorzzle、guard
guangfu|糖廠小廠長|把甘蔗變成糖的步驟排好|排||
taimali|第一道陽光|等太陽從太平洋升起來的那一刻|等||
dulan|都蘭音樂家|選喜歡的樂器，排出一段自己的音樂|做|豐年祭羽毛頭飾|
xitai|砲台探路員|穿過兩道拱門，找到看得最遠的地方|走||
guningtou|老房子修補員|把紅磚老房子的破洞補好，讓它恢復原來的樣子|拼||
longtan|菱角採收員|划小船找到菱角，裝滿一籃|找||ferry、guard
sapporo|雪祭雪雕師|設計一座比房子還高的雪雕|做|防寒耳罩|
otaru|運河倒影師|把水面上的倒影，拼成完整的石頭倉庫|拼||
furano|花田設計師|用不同顏色的花，排出一片自己的花田|做|薰衣草花環|colorzzle、guard
hakodate|夜景攝影師|等天空從橘色變成深藍色，拍下函館的夜景|等||
shiretoko|棕熊安全員|遇到棕熊的 3 種情況，都選對怎麼做|分|阿伊努花紋頭帶|photo、foodchain
kushiro|鶴舞學徒|跟著丹頂鶴的動作，跳完一支舞|等||photo、foodchain、diff
noboribetsu|溫泉尋源人|跟著白煙，找到 4 個冒溫泉的地方|找||
aomori|蘋果分級員|照大小和顏色，把 10 顆蘋果分好|分||guard、bridge
sendai|七夕紙飾師|做一串七夕的紙裝飾，選一個願望掛上去|做|法被|
zao|雪怪成形記|照順序，看樹怎麼變成一隻隻雪怪|排||
akita|秋田犬知心人|看耳朵和尾巴，猜對秋田犬的 3 種心情|分||photo
nikko|三猿記憶王|看牆上三隻猴子的樣子，照「不看、不說、不聽」的順序跟著做對|排||
asakusa|大燈籠師傅|做一個自己的大紅燈籠，掛起來|做||
tsukiji|早市小師傅|認出 4 種魚，配成對的壽司|分||cooking
kamakura|繡球花小徑|走過開滿繡球花的小路，走到大佛前面|走||colorzzle
fuji|倒過來的富士山|在湖面上，找到倒過來的富士山|找||
hakone|黑玉子實驗家|把蛋放進溫泉池，等殼變成黑色|等||ferry
jigokudani|雪猴觀察員|不靠近、不餵，數出溫泉裡有幾隻猴子|數||photo、diff
kanazawa|雪吊師傅|幫松樹綁好繩子，讓大雪壓不斷樹枝|拼|和服|
nagoya|金鯱修復師|把屋頂上的一對金鯱拼回去|拼||
fushimi|鳥居嚮導|穿過一座座紅色鳥居，選對岔路走到山上|走|狐狸面具|
arashiyama|竹林聽風人|放慢腳步，聽出竹林裡的 4 種聲音|聽||
nara|鹿語小博士|完成招牌玩法「和鹿打招呼」|招|神鹿耳朵|photo
osaka|章魚燒職人|看時間翻面，把章魚燒烤得圓圓的|等||cooking
kobe|港口信號員|看懂信號，讓 4 艘船停進對的碼頭|分||
kumano|古道旅人|照著古老的路標，走完一段山路|走||bridge
tottori|風紋藝術家|控制風的方向，在沙丘上吹出自己的風紋|做||
izumo|大草繩師傅|和大家一起，把稻草搓成粗粗的大草繩|做||
hiroshima|潮起潮落|等潮水漲上來，看鳥居像浮在水上|等||ferry
okayama|桃太郎的夥伴|照故事的線索，找齊狗、猴子、雉雞三位夥伴|找||colorzzle
dogo|蜜柑採收員|找出熟了的蜜柑，裝滿一籃|找||guard
kochi|一支釣漁夫|看準時間，一尾一尾釣起 5 條鰹魚|等||cooking
fukuoka|屋台小老闆|照 3 位客人的口味，煮好豚骨拉麵|做|鉢卷|cooking
kumamoto|石牆修復隊|把熊本城的石牆，一塊一塊放回去|拼||
kagoshima|火山灰觀測員|看風往哪裡吹，猜對火山灰會飄到哪一邊|分||ferry
yakushima|青苔森林嚮導|踩著石頭走，不踩到青苔，走到大杉樹|走||photo、foodchain、bridge
churaumi|水族館解說員|幫美麗海水族館的 4 種動物，配對牠們吃的東西|分||photo、foodchain、diff、bubble
iriomote|山貓調查員|看自動相機的照片和腳印，找出西表山貓|找||photo、foodchain、sokoban、bubble、ferry
amami|黑兔守護員|晚上慢慢開車，看到奄美黑兔就停下來等牠過|等||photo、foodchain、diff、sokoban、bubble
biwako|琵琶湖拼圖師|把湖的形狀拼好，看看像不像一把琵琶|拼||foodchain、ferry
shimonoseki|關門海峽船長|看懂潮水的方向，把船從下關開到九州|走||ferry
hiraizumi|金箔師傅|把一片木雕貼滿金箔，一格都不漏|拼||
aizu|紅瓦師傅|把紅色的瓦片，鋪滿鶴城的屋頂|拼||
kairakuen|賞梅專家|看花瓣和花梗，分清楚梅花和櫻花|分|梅花髮飾|diff、colorzzle
kusatsu|攪溫泉好手|跟著節奏，用長木板攪動熱水，讓它變涼|等||
kawagoe|時之鐘報時員|看懂時鐘，幫時之鐘敲對 3 次時間|分||
narita|參道尋店人|照線索，在老店街找到 4 家店|找|御守|
sado|朱鷺回來了|照順序，看大家怎麼讓朱鷺飛回天空|排||photo、foodchain、ferry、guard
toyama|雪壁測量員|用巴士當尺，量出雪壁有幾輛巴士那麼高|數||photo
fukui|化石挖掘隊|用小刷子清出化石，拼成一隻恐龍|拼||diff
makinohara|採茶好手|只採最上面的嫩葉，裝滿一籃|找|日本茶摘笠|guard
shirakawago|合掌屋頂師|試試不同的斜度，找到雪會自己滑下來的屋頂|分|蓑衣|guard
ise|二十年一次|照順序，幫忙把神宮的建築重新蓋好|排|海女頭巾|
naruto|漩渦觀測員|看懂潮水的時間，等到最大的漩渦|等||ferry
takamatsu|松樹造型師|幫松樹修剪出自己喜歡的形狀|做||
yoshinogari|古村落建築師|把房子、倉庫、壕溝放回對的位置|拼||
nagasaki|出島貨物員|把船上的貨物，搬進對的倉庫|分||
beppu|地獄溫泉配色師|看顏色，把溫泉和它們的名字配對|分|浴衣|colorzzle
takachiho|石柱的祕密|照順序，看火山和河水怎麼做出峽谷|排||bridge
shuri|琉球航海家|看著航海圖，把船開到做生意的地方|走|紅型花衣|
matsumoto|城堡剪影王|看剪影，從 5 座城堡裡認出松本城|分|武士頭盔|
asahiyama|企鵝散步隊長|跟企鵝保持距離，陪牠們排隊走完一圈|走||photo、diff
ueno|腳印配對王|把 5 種動物和牠們的腳印配對|分||photo、diff
kaiyukan|環太平洋潛水員|把 5 種動物，放回牠們住的海|分||photo、foodchain、diff、bubble
`;
/** FEATS[景點] = { t 稱號, c 條件, m 玩法, w 送的衣服(、分開), g 配的小遊戲, d 內容 } */
const FEATS = {};
FEAT_ROWS.trim().split('\n').forEach(r => { const [id, t, c, m, w, g] = r.split('|'); FEATS[id] = { t, c, m, w, g: g ? g.split('、') : [], get d() { return (typeof FEAT_D === 'object' && FEAT_D[id]) || {}; } }; });      // 內容晚一點載入也可以

let FT_RATE = 1;      // 測試用:計時加快幾倍
let ftNow = null;     // 正在玩的那一局

/* ---------- 規則 ---------- */
/** 拿到景點成就了沒(舊存檔做過招牌玩法的也算) */
function featHas(id) { return !!(S.feat && S.feat[id]) || (!!SIG[id] && ((S.did || {})[id] || []).includes('sig')); }
/** 記下景點成就、送衣服;第一次才回傳 true */
function featGive(id) {
  const F = FEATS[id]; S.feat = S.feat || {};
  if (!F || S.feat[id]) return false;
  S.feat[id] = gDay(); F.w.split('、').forEach(n => { if (n && !S.outfits.includes(n)) S.outfits.push(n); }); save(); return true;
}
function ftHash(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; return h; }
/** 今天這個景點有的小遊戲:知識問答 + 配的;一款都沒配的,每天隨機 2 款(同一天不變) */
function locGames(loc) {
  const F = FEATS[loc.id], has = k => k !== 'quiz' && GAMES[k], a = F ? F.g.filter(has) : [];
  if (!a.length) { const pool = ADV_GAMES.map(x => x[0]).filter(has); for (let i = 0; i < 2 && pool.length; i++) a.push(pool.splice(ftHash(gDay() + loc.id + i) % pool.length, 1)[0]); }
  return ['quiz', ...a];
}
/** 收藏頁「景點成就」:拿到的是獎盃和稱號,沒拿到的是獎盃影子和條件 */
function featPage(q, has = () => true) {
  return [['台灣', l => !isJapanLoc(l)], ['日本', isJapanLoc]].map(([name, f]) => {
    const ls = LOCS.filter(l => FEATS[l.id] && f(l)), got = ls.filter(l => featHas(l.id)), show = [...got, ...ls.filter(l => !featHas(l.id))].filter(l => has(l.n) || has(FEATS[l.id].t));
    return show.length ? `<div class="row"><b>${zh(name + ' ' + got.length + ' / ' + ls.length)}</b></div>` + show.map(l => { const F = FEATS[l.id], y = featHas(l.id); return `<div class="row" data-feat="${l.id}" style="display:flex;gap:12px;align-items:center"><span style="font-size:40px${y ? '' : ';filter:brightness(0) opacity(.28)'}">🏆</span><div style="flex:1;min-width:0">${y ? `<b>${zh(F.t)}</b> <small>${zh(l.n)}</small>` : `<b>${zh(l.n)}</b><div style="font-size:19px">${zh(F.c)}</div>`}</div></div>`; }).join('') : '';
  }).join('');
}
COLL_EXTRA['景點成就'] = featPage;

/* ---------- 畫面共用 ---------- */
const ftEl = (tag, cls, html, parent) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; if (parent) parent.appendChild(e); return e; };
const ftBtn = (parent, html, fn, cls = '') => { const b = ftEl('button', 'ft-b ' + cls, html, parent); b.onclick = () => fn(b); return b; };
const ftCut = s => { const i = s.indexOf(' '); return i < 0 ? ['', s] : [s.slice(0, i), s.slice(i + 1)]; };      // '圖 名'
const ftWrong = (G, t) => { SND.soft(); G.tell(t || '不是這個,再試一次。'); };

/** 玩這個景點的特殊條件;做完才呼叫 cb,中途離開什麼都不記 */
function featGo(loc, cb) {
  const F = FEATS[loc.id]; if (!F) return;
  if (F.m === '招') { ftNow = { sig: loc.id, i: 0 }; return SIG[loc.id].run(loc, () => { featGive(loc.id); cb && cb(); }); }
  const D = dirScene(loc, '🏆 ' + F.t), d = F.d, box = ftEl('div', 'ft', '', D.box);
  ftEl('div', 'ft-cond', zh(F.c) + (d.q ? `<br><small>${zh(d.q)}</small>` : ''), box);
  const play = ftEl('div', 'ft-play', '', box), inn = ftEl('div', 'ft-in', '', play), acts = ftEl('div', 'ft-acts', '', box);
  const G = ftNow = { loc, F, d, D, box, in: inn, hints: 0, next: () => null, tell: t => D.tell(t), at: (f, ms) => D.at(f, ms / FT_RATE) };
  G.acts = ftEl('div', 'ft-row', '', acts);
  G.fit = () => { let z = 1; inn.style.zoom = 1; while (z > .62 && (inn.scrollHeight * z > play.clientHeight + 1 || inn.scrollWidth * z > play.clientWidth + 1)) inn.style.zoom = z -= .04; };
  G.glow = () => { box.querySelectorAll('.ft-hint').forEach(e => e.classList.remove('ft-hint')); if (G.hints < 2 || D.done) return; const e = G.next(); if (e) e.classList.add('ft-hint'); };
  G.draw = () => { G.fit(); G.glow(); };
  G.hb = ftBtn(acts, zh('💡 提示'), () => { G.hints++; G.tell(G.hints < 2 ? (d.h || '慢慢看條件。再按一次提示,會把下一步亮起來。') : '亮起來的就是下一步。'); if (G.onHint) G.onHint(); G.glow(); });
  G.win = () => {
    if (D.done) return; D.done = 1; const first = featGive(loc.id), w = first && F.w ? '送你:' + F.w : ''; SND.ok();
    inn.innerHTML = `<div class="ft-big">🏆</div><div class="ft-say">${zh('景點成就「' + F.t + '」')}${w ? '<br>' + zh(w) : ''}${d.end ? '<br>' + zh(d.end) : ''}</div>`; acts.innerHTML = ''; G.tell(first ? '完成了!拿到景點成就!' : '又完成一次,好厲害!');
    let done = 0; G.ok = ftBtn(acts, zh('✅ 好了'), () => { if (!done) { done = 1; ftNow = null; cb && cb(); } }, 'go'); G.next = () => G.ok; G.fit();
  };
  G.tell(F.c); FT_PLAY[F.m](G); D.at(G.draw, 30);
}

/* ---------- 9 種玩法。每一種都設定 G.next():下一個要按的東西(自動解和提示共用) ---------- */
/** 要先按幾下才能開始(或做完) */
function ftTaps(G, spec, then) {
  const [e, label, n] = spec.split('|'); let k = 0; G.in.innerHTML = '';
  ftEl('div', 'ft-big', e, G.in); const c = ftEl('div', 'ft-say', '', G.in), show = () => { c.innerHTML = zh(label + ' ' + k + ' / ' + n); };
  const b = ftBtn(G.in, e + ' ' + zh(label), () => { if (k >= +n) return; k++; SND.pop(); show(); if (k >= +n) { b.disabled = true; G.next = () => null; G.at(then, 500); } else G.glow(); }, 'go');
  show(); G.next = () => b; G.draw();
}
const FT_PLAY = {
  找(G) {
    const d = G.d, parse = (s, ok) => { const [e, n, say, clue] = s.split('|'); return { e, n, say, clue, ok }; };
    const T = d.t.map(s => parse(s, 1)), all = shuffle([...T, ...d.x.map(s => parse(s, 0))]); let got = 0;
    const top = ftEl('div', 'ft-say', '', G.in), row = ftEl('div', 'ft-row', '', G.in);
    const head = () => { top.innerHTML = zh('🔎 ' + got + ' / ' + T.length + (d.c && got < T.length ? ' 找找看:' + T[got].clue : '')); };
    all.forEach(o => {
      const bam = o.e[0] === 'H', pic = bam ? `<div class="ft-bam" style="height:${+o.e.slice(1) * 9}px"></div>` : `<span class="ft-ico${o.e[0] === '~' ? ' ft-flip' : ''}">${o.e.replace('~', '')}</span>`;
      o.b = ftBtn(row, pic + (bam ? '' : `<span>${zh(o.n)}</span>`), b => {
        if (G.D.done || o.got) return;
        if (!o.ok) return ftWrong(G, o.say);
        if (d.c && o !== T[got]) return ftWrong(G, '這個等一下再找,先看現在的線索。');
        o.got = 1; got++; b.classList.add('ok'); SND.ok(); G.tell(o.say); head(); if (got === T.length) G.at(G.win, 700); else G.glow();
      }, 'ft-card'); if (bam) o.b.style.width = '56px';
    });
    head(); G.next = () => { const o = d.c ? T[got] : T.find(x => !x.got); return o && o.b; };
  },
  等(G) {
    const d = G.d;
    if (d.mv) {      // 照著做:按對的動作,不趕時間
      const M = d.mv.map(s => s.split('|')); let i = 0;
      const strip = ftEl('div', 'ft-strip', '', G.in), big = ftEl('div', 'ft-say', '', G.in), row = ftEl('div', 'ft-row', '', G.in);
      const show = () => { const m = M[d.seq[i]]; strip.innerHTML = d.seq.map((k, j) => `<span class="${j < i ? 'done' : j === i ? 'on' : ''}">${d.cue ? j + 1 : M[k][0]}</span>`).join(''); big.innerHTML = d.cue ? zh(d.cue[i]) : `<div class="ft-big">${m[0]}</div>${zh(m[1])}`; G.draw(); };
      const bs = M.map(([e, n], k) => ftBtn(row, e + ' ' + zh(n), () => { if (G.D.done) return; if (k !== d.seq[i]) return ftWrong(G, d.h); SND.pop(); tone(200 + k * 130, .18, 'triangle'); i++; if (i < d.seq.length) show(); else G.win(); }));
      G.next = () => bs[d.seq[i]]; return show();
    }
    const P = d.ph.map(s => s.split('|')), R = d.r || 1; let round = 0, cur = 0, on = 0, strip, big, lab, b;
    const paint = () => { big.textContent = P[cur][0]; lab.innerHTML = zh(P[cur][1]); [...strip.children].forEach((e, i) => e.classList.toggle('on', i === cur)); G.glow(); };
    const tick = () => { if (G.D.done || !on) return; if (!(G.hints >= 2 && cur === d.at) && !document.querySelector('.overlay')) { cur = (cur + 1) % P.length; paint(); } G.at(tick, 1500); };
    const start = () => {
      G.in.innerHTML = ''; if (d.rs || R > 1) ftEl('div', 'ft-say', zh((d.rs ? d.rs[round] : '第 ' + (round + 1) + ' 次') + '(' + (round + 1) + ' / ' + R + ')'), G.in);
      strip = ftEl('div', 'ft-strip', P.map(p => `<span>${p[0]} ${zh(p[1])}</span>`).join(''), G.in); big = ftEl('div', 'ft-big', '', G.in); lab = ftEl('div', 'ft-say', '', G.in);
      b = ftBtn(G.in, zh(d.b), () => {
        if (G.D.done || !on) return; if (cur !== d.at) return ftWrong(G, cur < d.at ? d.early : d.late);
        SND.ok(); on = 0; round++; G.next = () => null; b.disabled = true; b.classList.remove('ft-hint'); G.tell('剛剛好!');
        G.at(() => { if (round < R) start(); else if (d.post) ftTaps(G, d.post, G.win); else G.win(); }, 700);
      }, 'go');
      cur = 0; on = 1; G.next = () => cur === d.at ? b : null; paint(); G.draw(); const my = round; G.at(function t() { if (round === my) tick(); }, 1500);
    };
    if (d.pre) ftTaps(G, d.pre, start); else start();
  },
  走(G) {
    const d = G.d, n = d.s.length; let i = 0;
    const road = ftEl('div', 'ft-road', `<svg viewBox="0 0 860 74" data-sa="0"><path d="M40 56 Q 250 26 430 56 T 820 56" fill="none" stroke="#c8a24a" stroke-width="12" stroke-linecap="round" stroke-dasharray="2 20"/>${Array.from({ length: n + 1 }, (_, k) => `<circle cx="${40 + 780 * k / n}" cy="56" r="10" fill="#fff" stroke="#8a6a2a" stroke-width="4"/>`).join('')}</svg>`, G.in);
    const me = ftEl('b', '', d.v, road), ask = ftEl('div', 'ft-say', '', G.in), row = ftEl('div', 'ft-row', '', G.in); let good;
    const step = () => {
      me.style.left = 40 + 780 * i / n + 'px'; if (i >= n) { row.innerHTML = ''; ask.innerHTML = zh('🏁 到了!'); G.next = () => null; return G.at(G.win, 800); }
      const [q, ok, ...bad] = d.s[i].split('|'); ask.innerHTML = zh(q); row.innerHTML = '';
      shuffle([ok, ...bad]).forEach(s => { const [t, why] = s.split('='), [e, name] = ftCut(t); const b = ftBtn(row, `<span class="ft-ico">${e}</span>${zh(name)}`, () => { if (G.D.done) return; if (s !== ok) { b.disabled = true; return ftWrong(G, why); } SND.ok(); i++; step(); }, 'ft-card'); b.style.width = '270px'; if (s === ok) good = b; });
      G.next = () => good; G.draw();
    }; step();
  },
  分(G) {
    const d = G.d; let i = 0;
    const count = ftEl('div', 'ft-say', '', G.in), card = ftEl('div', 'ft-say', '', G.in), row = ftEl('div', 'ft-row', '', G.in);
    const L = d.qs ? d.qs.map(s => { const a = s.split('|'), why = a[a.length - 1][0] === '=' ? a.pop().slice(1) : ''; return { e: a[0], q: a[1], o: a.slice(2), k: a[2], why }; }) : shuffle(d.it.slice()).map(s => { const [e, q, k, why] = s.split('|'); return { e, q, k: +k, why }; });
    const bins = d.bins && d.bins.map(s => s.split('|')), why = t => t || d.h;
    const step = () => {
      if (i >= L.length) return G.win(); const it = L[i]; let good; row.innerHTML = ''; count.innerHTML = zh((i + 1) + ' / ' + L.length);
      card.innerHTML = `<span class="ft-ico">${it.e}</span>${zh(it.q)}`;
      const pick = (b, ok) => { if (G.D.done) return; if (!ok) { b.disabled = true; return ftWrong(G, why(it.why)); } SND.ok(); G.tell(it.why || '對了!'); i++; step(); };
      const opts = () => {
        row.innerHTML = '';
        if (bins) bins.forEach(([e, n], k) => { const b = ftBtn(row, `<span class="ft-ico">${e}</span>${zh(n)}`, () => pick(b, k === it.k), 'ft-card'); if (k === it.k) good = b; });
        else shuffle(it.o.slice()).forEach(t => { const b = ftBtn(row, zh(t), () => pick(b, t === it.k)); if (t === it.k) good = b; });
        G.next = () => good; G.draw();
      };
      if (!d.memo) return opts();
      const look = () => { card.innerHTML = `<span class="ft-ico">${it.e}</span>${zh('客人說:「' + it.k + '」')}`; row.innerHTML = ''; const b = ftBtn(row, zh('👍 記住了'), () => { card.innerHTML = `<span class="ft-ico">${it.e}</span>${zh(it.q)}`; opts(); ftBtn(row, zh('🔁 請再說一次'), look); G.draw(); }, 'go'); G.next = () => b; G.draw(); };
      look();
    }; step();
  },
  排(G) {
    const C = G.d.c.map(s => s.split('|')); let n = 0, order = shuffle(C.map((c, i) => i)); if (order.every((v, i) => v === i)) order.reverse();
    const line = ftEl('div', 'ft-strip', C.map((c, i) => `<span>${i + 1}</span>`).join(''), G.in), row = ftEl('div', 'ft-row', '', G.in), bs = [];
    order.forEach(i => { bs[i] = ftBtn(row, `<span class="ft-ico">${C[i][0]}</span>${zh(C[i][1])}`, b => {
      if (G.D.done || b.classList.contains('ok')) return; if (i !== n) return ftWrong(G, G.d.h);
      SND.pop(); tone(330 + n * 70, .2); b.classList.add('ok'); b.style.visibility = 'hidden'; line.children[n].innerHTML = `${C[i][0]} ${zh(C[i][1])}`; line.children[n].className = 'done'; n++; G.draw();
      if (n < C.length) return;
      row.innerHTML = ''; G.next = () => null; let k = 0; const play = () => { if (k >= C.length) return G.win(); [...line.children].forEach((e, j) => e.classList.toggle('on', j === k)); tone(440 + k * 90, .25); k++; G.at(play, 700); }; play();      // 排好演一次
    }, 'ft-card'); });
    G.next = () => bs[n];
  },
  拼(G) {
    const d = G.d, piece = s => { const [name, w, sh, c] = s.split(','); return { name, w: +w, sh, c, key: [w, sh, c].join() }; };
    const R = d.rows.map(r => r.map(piece)), P = [], mx = Math.max(...R.map(r => r.reduce((a, p) => a + p.w + 4, 0))), k = Math.min(1, (d.mirror ? 520 : 640) / mx);
    const draw = () => {
      let sel = null, left = 0; G.in.innerHTML = '';
      if (d.mirror) ftEl('div', 'ft-build', R.map(r => `<div>${r.map(p => `<span class="ft-pc sh-${p.sh}" style="width:${p.w * k}px;height:40px;background:${p.c}"></span>`).join('')}</div>`).join('') + '<div style="width:560px;height:6px;background:#6cc4e8;border-radius:3px"></div>', G.in);
      const build = ftEl('div', 'ft-build', '', G.in), tray = ftEl('div', 'ft-row ft-tray', '', G.in), slots = [];
      (d.mirror ? R.slice().reverse() : R).forEach((r, y) => { const row = ftEl('div', '', '', build); r.forEach(p => {
        const s = ftEl('button', 'ft-slot sh-' + p.sh, d.lab ? zh(p.name) : '', row); s.style.width = p.w * k + 'px'; if (d.mirror) s.style.height = '40px'; slots.push({ s, p, y }); left++;
        s.onclick = () => put1(slots.find(x => x.s === s));
      }); });
      const lowest = () => Math.max(...slots.filter(x => !x.done).map(x => x.y));
      const fits = (x, q) => !x.done && x.p.key === q.p.key && (!d.lab || x.p.name === q.p.name) && (!d.up || x.y === lowest());
      const put1 = x => {
        if (G.D.done || !x || x.done) return; if (!sel) return ftWrong(G, '先點下面的一塊,再點要放的地方。');
        if (d.up && x.y !== lowest()) return ftWrong(G, '要從下面開始,一層一層往上。');
        if (!fits(x, sel)) return ftWrong(G, d.h || '形狀不一樣,換一個地方。');
        x.done = 1; SND.pop(); tone(500, .12, 'triangle'); x.s.className = 'ft-pc sh-' + x.p.sh; x.s.style.background = sel.p.c; x.s.innerHTML = ''; sel.b.remove(); sel = null; left--; if (!left) { G.next = () => null; G.at(G.win, 900); } else G.draw();
      };
      shuffle(R.flat().slice()).forEach(p => {
        const q = { p }, pickIt = () => { if (G.D.done) return; sel = q; [...tray.children].forEach(e => e.classList.toggle('sel', e === q.b)); G.glow(); };
        q.b = ftBtn(tray, `<span class="ft-pc sh-${p.sh}" style="width:${Math.max(56, p.w * .34)}px;background:${p.c}"></span><span>${zh(p.name)}</span>`, pickIt);
        q.b.onpointerdown = e => { pickIt(); try { q.b.setPointerCapture(e.pointerId); } catch (z) { } }; q.b.onpointerup = e => { const t = document.elementFromPoint(e.clientX, e.clientY), s = t && t.closest('.ft-slot'); if (s) put1(slots.find(x => x.s === s)); };      // 也可以用拖的
        P.push(q);
      });
      G.next = () => { if (sel) { const x = slots.find(x => fits(x, sel)); if (x) return x.s; } const low = slots.filter(x => !x.done && (!d.up || x.y === lowest()))[0]; const q = low && P.find(q => q.b.isConnected && fits(low, q)); return q ? q.b : null; };
      G.draw();
    };
    if (d.pre) ftTaps(G, d.pre, draw); else draw();
  },
  做(G) {
    const d = G.d; let i = 0; const made = [];
    const pre = ftEl('div', 'ft-pre', '', G.in), ask = ftEl('div', 'ft-say', '', G.in), row = ftEl('div', 'ft-row', '', G.in);
    const sound = k => { const S0 = [[110, 'sine'], [523, 'triangle'], [220, 'triangle'], [1568, 'sine'], [330, 'square'], [880, 'sine'], [196, 'sawtooth']][k]; if (S0) tone(S0[0], .3, S0[1]); };
    const step = () => {
      if (i >= d.st.length) {
        if (!d.play) return G.win();
        ask.innerHTML = zh('按播放聽聽看。不喜歡可以再排一次。'); row.innerHTML = '';
        ftBtn(row, zh('▶ 播放'), () => made.forEach((m, j) => G.at(() => sound(m.k), j * 380)));
        ftBtn(row, zh('🔁 再排一次'), () => { made.length = 0; pre.innerHTML = ''; i = 0; step(); });
        const ok = ftBtn(row, zh('✅ 完成'), G.win, 'go'); G.next = () => ok; return G.draw();
      }
      const [q0, ...os] = d.st[i].split('|'), [q, nn] = q0.split('*'), must = os.filter(o => o[0] === '+').length, need = +nn || must || 1, done = new Set(); let count = 0; const bs = [];
      ask.innerHTML = zh(q + (need > 1 ? '(選 ' + need + ' 個)' : '')); row.innerHTML = '';
      os.forEach((o, k) => {
        const [t, why] = o.replace(/^\+/, '').split('='), col = t[0] === '#' ? t.slice(0, 7) : '', [e, name] = col ? ['', t.slice(8)] : ftCut(t);
        bs[k] = ftBtn(row, col ? `<span class="ft-sw" style="background:${col}"></span>${zh(name)}` : `<span class="ft-ico">${e}</span>${zh(name)}`, b => {
          if (G.D.done || count >= need) return;
          if (must && o[0] !== '+') { b.disabled = true; return ftWrong(G, why); }
          count++; done.add(k); if (!d.play) b.classList.add('ok'); if (must) b.disabled = true; SND.pop(); if (d.play) sound(k);
          if (col) pre.style.background = col + '55'; else { made.push({ k }); ftEl('span', '', e, pre); }
          if (d.wave && i === 2) pre.style.background = `repeating-linear-gradient(${k < 2 ? 0 : 90}deg,#e8cf8a 0 12px,#f7e7b5 12px 26px)`;
          if (count >= need) { i++; G.next = () => null; G.at(step, d.play ? 100 : 450); } else G.draw();
        }, 'ft-card'); if (os.length > 6) bs[k].style.width = '132px';
      });
      G.next = () => bs.find((b, k) => (must ? os[k][0] === '+' : true) && !(must && done.has(k))); G.draw();
    }; step();
  },
  數(G) {
    const d = G.d, [te, tn] = d.t.split('|'), n = Array.isArray(d.n) ? rnd(d.n[0], d.n[1]) : d.n;
    const sum = () => { G.tell('答對了,是 ' + n + '!'); G.next = () => null; G.at(G.win, 900); };
    if (d.stack) {      // 一個一個疊上去比高度
      let k = 0; const row = ftEl('div', 'ft-row', '', G.in), pile = ftEl('div', '', '', row); ftEl('div', '', `<div style="width:120px;height:${n * 44}px;background:repeating-linear-gradient(#fff 0 20px,#cfe6f5 20px 23px);border-radius:10px 10px 0 0;border:3px solid #9bc"></div>`, row);
      pile.style.cssText = `display:flex;flex-direction:column-reverse;height:${n * 44 + 50}px;width:100px;font-size:36px;line-height:44px;text-align:center`;
      const add = ftBtn(G.acts, te + ' ' + zh('疊一輛'), () => { if (G.D.done || k > n) return; k++; SND.pop(); ftEl('div', '', te, pile); G.glow(); }), less = ftBtn(G.acts, zh('➖ 拿掉'), () => { if (!G.D.done && k) { k--; pile.lastChild.remove(); G.glow(); } }),
        ok = ftBtn(G.acts, zh('✅ 一樣高了'), () => { if (G.D.done) return; if (k !== n) return ftWrong(G, k < n ? '還比雪壁矮。' : '比雪壁高了,拿掉一輛。'); SND.ok(); sum(); }, 'go');
      G.next = () => k < n ? add : k > n ? less : ok; return;
    }
    const marks = [], mark = (e, b) => { if (G.D.done || b.dataset.m) return; b.dataset.m = 1; marks.push(b); SND.pop(); b.appendChild(e); G.glow(); }, num = () => ftEl('i', '', marks.length + 1);
    if (d.rings) ftEl('div', '', `<svg width="260" height="260" viewBox="-130 -130 260 260" data-sa="0"><circle r="126" fill="#7a4a2a"/><circle r="118" fill="#f2cfa8"/>${Array.from({ length: n }, (_, k) => `<circle r="${(k + 1) * 112 / n - (k % 3 === 1 ? 2 : 0)}" fill="none" stroke="#8a4f2e" stroke-width="2.6"/>`).join('')}</svg>`, G.in);
    else {
      const f = ftEl('div', 'ft-field', '', G.in), others = d.arch ? [] : d.x.flatMap(s => [s, s]), total = d.arch ? 0 : n + others.length;
      const cells = shuffle(Array.from({ length: 44 }, (_, k) => k)).slice(0, total);
      if (d.arch) { f.style.height = '150px'; for (let k = 0; k < n; k++) { const b = ftEl('button', '', `<svg width="96" height="80" viewBox="0 0 96 80" data-sa="0"><path d="M0 76 Q48 -30 96 76" fill="none" stroke="#d9503f" stroke-width="12"/></svg>`, f); b.style.cssText = `left:${40 + k * 800 / n}px;top:40px;width:${800 / n}px;height:90px;overflow:hidden`; b.onclick = () => mark(num(), b); } }
      else cells.forEach((c, j) => { const hit = j < n, [e, name] = (hit ? d.t : others[j - n]).split('|'), b = ftEl('button', '', e, f); b.title = name; b.style.left = (c % 11) * 80 + 6 + (c % 3) * 4 + 'px'; b.style.top = Math.floor(c / 11) * 60 + 6 + 'px'; if (hit) b.dataset.hit = 1; b.onclick = () => { if (!hit) return ftWrong(G, '這是' + name + ',不算喔。'); mark(num(), b); }; });
    }
    ftEl('div', 'ft-say', zh('要數的是 ' + te + ' ' + tn + '。點一點可以做記號。有幾個?'), G.in);
    const nums = shuffle([n - 2, n - 1, n, n + 1, n + 2].filter(v => v !== n && v > 0)).slice(0, 3).concat(n).sort((a, b) => a - b); let good;
    nums.forEach(v => { const b = ftBtn(G.acts, String(v), () => { if (G.D.done) return; if (v !== n) { b.disabled = true; return ftWrong(G, '再數一次,點一點做記號比較不會漏。'); } SND.ok(); sum(); }); if (v === n) good = b; });
    G.next = () => G.in.querySelector(d.arch ? '.ft-field>button:not([data-m])' : '.ft-field>button[data-hit]:not([data-m])') || good;
  },
  聽(G) {
    const d = G.d, O = d.o.map(s => s.split('|')); let i = 0;
    const count = ftEl('div', 'ft-say', '', G.in), wave = ftEl('div', 'ft-say', '', G.in), again = ftBtn(G.in, zh('🔊 再聽一次'), () => ftSound(d.r[i][0])), row = ftEl('div', 'ft-row', '', G.in);
    const step = () => {
      if (i >= d.r.length) return G.win(); const [snd, a, cap] = d.r[i]; let good; row.innerHTML = '';
      count.innerHTML = zh('🎧 ' + (i + 1) + ' / ' + d.r.length + ' 這是什麼聲音?'); wave.innerHTML = zh(cap); ftSound(snd);
      O.forEach(([e, n], k) => { const b = ftBtn(row, `<span class="ft-ico">${e}</span>${zh(n)}`, () => { if (G.D.done) return; if (k !== a) { b.disabled = true; ftSound(snd); return ftWrong(G, d.h); } SND.ok(); i++; step(); }, 'ft-card'); if (k === a) good = b; });
      G.next = () => good; G.draw();
    }; step();
  }
};
/** 即時合成的聲音(靜音時不出聲,畫面上的字也看得出答案) */
function ftSound(k) {
  const run = (notes, type, gap, len, v) => notes.forEach((f, i) => tone(f, len, type, i * gap, v));
  if (k === 'violin') return run([392, 440, 587, 659, 523], 'sawtooth', .28, .3, .05);      // G3 以上
  if (k === 'cello') return run([65, 98, 147, 220, 147], 'sawtooth', .34, .4, .09);      // C2 到 A3
  if (k === 'bird') return run([2100, 2600, 2300, 0, 2100, 2600].filter(Boolean), 'sine', .14, .1, .08);
  if (k === 'knock') return run([620, 540], 'triangle', .45, .08, .2);
  if (k === 'steps') return run([140, 120, 140], 'square', .45, .07, .08);
  run(Array.from({ length: 40 }, () => 2500 + Math.random() * 3500), 'triangle', .022, .03, .025);      // 沙沙
}

/* ---------- 自動解(測試和「亮起下一步」共用 G.next) ---------- */
/** 做一步;回傳 'click' 按了一下、'wait' 要等、'none' 沒有在玩 */
function ftSolve() {
  const o = [...document.querySelectorAll('.overlay:not(.out)')].pop();
  if (o) { (o.querySelector('.pf .btn.go') || o.querySelector('.pf .btn') || o).click(); return 'click'; }
  const G = ftNow; if (!G) return 'none';
  const el = G.sig ? ftSigStep(G) : G.next(); if (!el) return 'wait'; el.click(); return 'click';
}
function ftSigStep(G) {      // 招牌玩法沒有自己的 next,從畫面上找
  const box = document.getElementById('dbx'); if (!box) return null;
  if (G.sig === 'nara') {
    const t = box.querySelector('.dit.thing[data-y="1"]:not([data-z])'); if (t) return t;
    const w = box.querySelector('.btn.go'); if (w && box.querySelector('.dit.me')) { w.dispatchEvent(new PointerEvent(w.dataset.a ? 'pointerup' : 'pointerdown')); return null; }      // 按住走,鹿抬頭就放手
  }
  if (G.sig === 'houtong') { const a = box.querySelectorAll('.dit[data-f]:not(.ok)'); return a[G.i++ % a.length]; }
  if (G.sig === 'qigu') return box.querySelector('.dit[data-f="spoonbill"]:not(.ok)') || box.querySelector('.btn.go');
  if (G.sig === 'wuling') { const g = box.querySelector('[data-s="b"]'); if (g) { const r = g.getBoundingClientRect(); box.onpointermove({ clientX: r.left + r.width / 2 }); } return null; }
  return box.querySelector('.dopt .btn[data-o="ok"]') || box.querySelector('.dopt .btn:not(:disabled)') || box.querySelector('.btn.go');
}
