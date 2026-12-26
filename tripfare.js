'use strict';
/* ===== 旅行去!:真實物價 =====
   遊戲裡 1 元 = 真實 10 元(日圓也是 1 円 = 真實 10 円)。真實過一小時的最低工資是 196 元(2026 台灣)、1177 円(2026 日本全國平均),
   和過一關的 20 元、100 円剛好差 10 倍,所以賺錢的地方都不用改。
   價格都寫「真實」的數字,用 gm() 換成遊戲的錢。車票、船票、門票、團費都是一張兒童票(兩隻鰻當成一個小朋友出門);查不到兒童價的用一張全票。住宿一間房、美食一份。
   2026-12 查的。查不到公開數字的用同類的距離推算,或寫一般行情,所以畫面上一律說「大約」。
   主要出處:
   台灣交通:台鐵 2025-06-23 新票價、高鐵標準車廂全票(bnext、公視、中央社)、日月潭線 193 元(gofunit)、富岡綠島船票(公視 2026)、台北金門全額票價 2458 元(公視)。
   日本交通:JR 各公司 2026 年指定席(tabiris、jreast)、JR 幹線普通運賃 50 公里 860 円(jr-group.jp 2026-03)、東京地鐵與京都公車官網、JAL/Peach 官網最低價、各渡輪 2026 年票價。
   住宿:觀光署 2025 年平均房價 旅館 2984 元、民宿 2438 元;東京商工リサーチ 2025 年度商務旅館 14463 円、青年旅館床位中位數 4265 円(hostelz)。
   門票:各縣市政府、寺社、場館官網和 2025～2026 年的報導;寫 0 的是不收門票。標 🟡 的是查不到、用同類或一般行情估的。 */
const FARE_K = 10, gm = p => p > 0 ? Math.max(1, Math.round(p / FARE_K)) : 0;
/** 「58 元(現實中大約要 583 元)」 */
const gmTxt = (g, c = 'twd') => money(g, c) + (g ? `(現實中大約要 ${g * FARE_K} ${CUR[c].u})` : '');

/* ---------- 座標修正:原始資料檔不動,在這裡改(地圖的釘子跟著移) ---------- */
const TF_FIX = { jiaoxi: [24.827, 121.774], penghubridge: [23.6495, 119.5195], zhaishan: [24.3887, 118.3188], shuitou: [24.4135, 118.2957], pingxi: [25.0413, 121.7757], shitoushan: [24.6432, 121.0036], gukeng: [23.5893, 120.5985] };
LOCS.forEach(l => { const f = TF_FIX[l.id]; if (f) [l.lat, l.lon] = f; });

/* ---------- 住在哪裡:有景點的鄉鎮市區 ---------- */
const AREA_OF = Object.fromEntries(Object.entries({
  淡水區: 'oldst fort wharf mangrove', 八里區: 'bali', 信義區: 'taipei101', 中正區: 'chiang heping chaojing', 萬華區: 'longshan', 士林區: 'npm shilin yangming', 北投區: 'beitou', 文山區: 'zoo maokong', 大同區: 'dadaocheng',
  瑞芳區: 'jiufen houtong', 平溪區: 'pingxi', 萬里區: 'yehliu', 烏來區: 'wulai', 新店區: 'bitan', 鶯歌區: 'yingge', 三峽區: 'sanxia', 貢寮區: 'fulong', 金山區: 'jinshan', 仁愛區: 'keelung',
  龍潭區: 'shimen longtan', 復興區: 'lalashan', 大溪區: 'daxi', 北埔鄉: 'beipu', 橫山鄉: 'neiwan', 新埔鎮: 'xinpu', 北區: 'nanliao hccity', 香山區: 'coast17', 南庄鄉: 'shitoushan nanzhuang', 三義鄉: 'sanyi',
  清水區: 'gaomei', 西屯區: 'fengchia opera', 南屯區: 'rainbow', 和平區: 'wuling guguan', 鹿港鎮: 'lukang', 彰化市: 'baguashan fanshed', 芳苑鄉: 'wanggong', 魚池鄉: 'sunmoonlake', 仁愛鄉: 'qingjing hehuan', 鹿谷鄉: 'xitou donding', 信義鄉: 'yushan', 集集鎮: 'jiji',
  北港鎮: 'beigang', 古坑鄉: 'gukeng', 西螺鎮: 'xiluo', 阿里山鄉: 'alishan', 竹崎鄉: 'fenqihu', 東石鄉: 'dongshi', 布袋鎮: 'budai', 西區: 'chiayi', 東區: 'hinoki lantan',
  安平區: 'anping', 中西區: 'chikan', 七股區: 'qigu', 安南區: 'sicao', 白河區: 'guanziling', 玉井區: 'yujing', 仁德區: 'chimei',
  左營區: 'lotus', 旗津區: 'cijin', 大樹區: 'foguang', 鹽埕區: 'pier2', 茂林區: 'maolin', 鼓山區: 'shoushan', 美濃區: 'meinong', 旗山區: 'qishan',
  恆春鎮: 'hengchun kenting eluanbi', 琉球鄉: 'xiaoliuqiu', 三地門鄉: 'sandimen', 車城鄉: 'nmmba', 霧台鄉: 'wutai',
  礁溪鄉: 'jiaoxi', 大同鄉: 'taipingshan', 頭城鎮: 'guishan', 羅東鎮: 'luodong', 蘇澳鎮: 'suao', 五結鄉: 'ncfta', 秀林鄉: 'taroko qingshui', 新城鄉: 'qixingtan', 壽豐鄉: 'liyu', 玉里鎮: 'yuli', 花蓮市: 'hualienport', 富里鄉: 'liushi', 光復鄉: 'guangfu',
  池上鄉: 'chishang', 卑南鄉: 'zhiben', 成功鎮: 'sanxiantai', 綠島鄉: 'ludao', 蘭嶼鄉: 'lanyu', 鹿野鄉: 'luye', 太麻里鄉: 'taimali', 東河鄉: 'dulan',
  七美鄉: 'penghu_qimei', 白沙鄉: 'penghubridge jibei', 馬公市: 'mazu', 望安鄉: 'wangan', 西嶼鄉: 'xitai', 金城鎮: 'juguang zhaishan shuitou', 金寧鄉: 'guningtou', 北竿鄉: 'beigan', 南竿鄉: 'nangan', 東引鄉: 'dongyin'
}).flatMap(([a, v]) => v.split(' ').map(id => [id, a])));
const locBy = id => LOCS.find(l => l.id === id);
let AREA_L = null;
/** 可以住的地方:{ k 縣市+區, cn, n, ids, lat, lon, g } */
function areas() {
  if (AREA_L) return AREA_L; const M = new Map();
  LOCS.forEach(l => { const a = AREA_OF[l.id]; if (!a) return; const k = l.cn + a; if (!M.has(k)) { const h = l.id === 'jibei' ? locBy('penghubridge') : l; M.set(k, { k, cn: l.cn, n: a, ids: [], lat: h.lat, lon: h.lon, g: gOf(h) }); } M.get(k).ids.push(l.id); });
  const T = M.get('宜蘭縣頭城鎮'); if (T) Object.assign(T, { lat: 24.859, lon: 121.823, g: 'tw' });      // 龜山島沒有人住,家在頭城
  return AREA_L = [...M.values()];
}
const areaBy = k => areas().find(a => a.k === k) || null;
const homeArea = () => areaBy((S.settings || {}).live);
/** 景點在哪一區(日本是 null) */
const areaOfLoc = loc => (AREA_OF[loc.id] && areaBy(loc.cn + AREA_OF[loc.id])) || null;

/* ---------- 交通 ---------- */
// 不同的島之間要坐船或飛機
const G_OF = Object.fromEntries(Object.entries({ lq: 'xiaoliuqiu', gi: 'ludao', ly: 'lanyu', gs: 'guishan', jb: 'jibei', qm: 'penghu_qimei', wa: 'wangan', ph: 'mazu penghubridge xitai', km: 'juguang zhaishan shuitou guningtou', mn: 'nangan', mb: 'beigan', md: 'dongyin', ok: 'churaumi shuri', ir: 'iriomote', yk: 'yakushima', am: 'amami', sd: 'sado', my: 'hiroshima', sk: 'kagoshima' }).flatMap(([g, v]) => v.split(' ').map(id => [id, g])));
const gOf = l => G_OF[l.id] || (l.country === 'jp' ? l.cn === '北海道' ? 'hk' : 'jp' : 'tw');
const JP_G = new Set(['jp', 'hk', 'ok', 'is', 'ir', 'yk', 'am', 'sd', 'my', 'sk']);
// [島, 緯, 經, 名, 島, 緯, 經, 名, 坐什麼, 一張兒童票(或全票)的真實價格, 錢, 幾小時]
const LINKS = [
  // 國內機票查不到兒童價,用全票(立榮,storm.mg 2026);松山–北竿沒查到,照南竿 🟡
  ['tw', 25.0697, 121.5525, '松山機場', 'ph', 23.5687, 119.6283, '馬公機場', 'plane', 2197, 'twd', 1.9], ['tw', 22.5771, 120.35, '高雄機場', 'ph', 23.5687, 119.6283, '馬公機場', 'plane', 1812, 'twd', 1.6], ['tw', 24.2647, 120.6208, '台中機場', 'ph', 23.5687, 119.6283, '馬公機場', 'plane', 1705, 'twd', 1.6], ['tw', 23.3795, 120.1336, '布袋港', 'ph', 23.5634, 119.5663, '馬公港', 'ferry', 1400, 'twd', 2],      // 🟡 布袋–馬公
  ['tw', 25.0697, 121.5525, '松山機場', 'km', 24.4279, 118.3592, '金門機場', 'plane', 2458, 'twd', 2.1], ['tw', 24.2647, 120.6208, '台中機場', 'km', 24.4279, 118.3592, '金門機場', 'plane', 2137, 'twd', 2], ['tw', 22.5771, 120.35, '高雄機場', 'km', 24.4279, 118.3592, '金門機場', 'plane', 2284, 'twd', 2],
  ['tw', 25.0697, 121.5525, '松山機場', 'mn', 26.1598, 119.9584, '南竿機場', 'plane', 2102, 'twd', 1.9], ['tw', 25.0697, 121.5525, '松山機場', 'mb', 26.2242, 120.0028, '北竿機場', 'plane', 2102, 'twd', 1.9], ['tw', 25.133, 121.742, '基隆港', 'mn', 26.1597, 119.941, '福澳港', 'ferry', 315, 'twd', 8.5], ['mn', 26.1597, 119.941, '福澳港', 'mb', 26.2106, 119.978, '白沙港', 'ferry', 50, 'twd', .6], ['mn', 26.1597, 119.941, '福澳港', 'md', 26.366, 120.483, '中柱港', 'ferry', 400, 'twd', 2.3],      // 🟡 馬祖的船
  // 綠島、蘭嶼、琉球查得到兒童價;望安、七美有半票;吉貝是估的 🟡;龜山島是登島繞島行程的一半(來回 1200)
  ['tw', 22.7919, 121.1919, '富岡漁港', 'gi', 22.6613, 121.473, '南寮漁港', 'ferry', 330, 'twd', 1.2], ['tw', 22.7919, 121.1919, '富岡漁港', 'ly', 22.0581, 121.506, '開元港', 'ferry', 600, 'twd', 2.9], ['tw', 21.9459, 120.7432, '後壁湖', 'ly', 22.0581, 121.506, '開元港', 'ferry', 600, 'twd', 2.7],
  ['tw', 22.4655, 120.442, '東港', 'lq', 22.3543, 120.3835, '白沙尾港', 'ferry', 113, 'twd', .7], ['tw', 24.87, 121.836, '烏石港', 'gs', 24.8427, 121.951, '龜山島', 'ferry', 600, 'twd', .8],
  ['ph', 23.6489, 119.6036, '岐頭', 'jb', 23.739, 119.611, '吉貝', 'ferry', 150, 'twd', .5], ['ph', 23.5634, 119.5663, '馬公港', 'qm', 23.206, 119.432, '七美港', 'ferry', 219, 'twd', 1.6], ['ph', 23.5634, 119.5663, '馬公港', 'wa', 23.3737, 119.505, '望安港', 'ferry', 137, 'twd', 1],
  // 台灣飛日本:廉航沒有兒童價;單程一人(虎航 2026-08 東京來回含稅約 10500,比價網大阪約 8500)
  ['tw', 25.0797, 121.2342, '桃園機場', 'jp', 35.772, 140.393, '成田機場', 'plane', 4500, 'twd', 5], ['tw', 25.0797, 121.2342, '桃園機場', 'jp', 34.4347, 135.244, '關西機場', 'plane', 4250, 'twd', 4.6], ['tw', 25.0797, 121.2342, '桃園機場', 'jp', 33.5859, 130.4507, '福岡機場', 'plane', 3750, 'twd', 4.2],
  ['tw', 25.0797, 121.2342, '桃園機場', 'hk', 42.7752, 141.6923, '新千歲機場', 'plane', 4750, 'twd', 5.7], ['tw', 25.0797, 121.2342, '桃園機場', 'ok', 26.2064, 127.6465, '那霸機場', 'plane', 2750, 'twd', 3.4],
  // 日本:ANA 兒童約 75 折;JR、渡輪兒童半價;Peach 沒有兒童價
  ['jp', 35.5494, 139.7798, '羽田機場', 'hk', 42.7752, 141.6923, '新千歲機場', 'plane', 9700, 'jpy', 3], ['jp', 40.8275, 140.6933, '新青森站', 'hk', 41.9047, 140.6486, '新函館北斗站', 'shin', 3850, 'jpy', 1.2], ['jp', 35.5494, 139.7798, '羽田機場', 'ok', 26.2064, 127.6465, '那霸機場', 'plane', 9900, 'jpy', 4.2], ['jp', 33.5859, 130.4507, '福岡機場', 'ok', 26.2064, 127.6465, '那霸機場', 'plane', 4990, 'jpy', 3.2],
  ['ok', 26.2064, 127.6465, '那霸機場', 'is', 24.3964, 124.245, '石垣機場', 'plane', 4900, 'jpy', 2.4], ['is', 24.3367, 124.155, '石垣港', 'ir', 24.28, 123.88, '西表島', 'ferry', 1290, 'jpy', 1.1],
  ['jp', 31.596, 130.565, '鹿兒島港', 'yk', 30.429, 130.571, '屋久島', 'ferry', 5400, 'jpy', 2.8], ['jp', 31.596, 130.565, '鹿兒島港', 'sk', 31.5906, 130.5986, '櫻島港', 'ferry', 130, 'jpy', .4], ['jp', 31.8034, 130.7195, '鹿兒島機場', 'am', 28.4306, 129.7125, '奄美機場', 'plane', 9000, 'jpy', 2.4],
  ['jp', 37.929, 139.061, '新潟港', 'sd', 38.083, 138.441, '佐渡島', 'ferry', 1820, 'jpy', 3], ['jp', 34.312, 132.303, '宮島口', 'my', 34.302, 132.322, '宮島', 'ferry', 100, 'jpy', .3]
];
// 同一塊陸地上也要坐渡輪的兩岸:[這邊的景點, 那邊的景點, 這邊的碼頭, 那邊的碼頭, 兒童票]
const TF_PIER = [
  [['bali'], ['oldst', 'fort', 'wharf', 'mangrove'], { n: '八里渡船頭', lat: 25.1590, lon: 121.4356 }, { n: '淡水渡船頭', lat: 25.1696, lon: 121.4394 }, 20],      // traffic.ntpc.gov.tw 2026-05
  [['cijin'], ['pier2', 'shoushan'], { n: '旗津輪渡站', lat: 22.6133, lon: 120.2676 }, { n: '鼓山輪渡站', lat: 22.6195, lon: 120.2697 }, 15]      // 現金兒童票(旅遊網站)🟡
];
/* 台鐵:車站在環島鐵路上的位置(從台北往西繞一圈 876 公里)和支線多走幾公里 */
const TRA = [['台北', 25.0478, 121.517, 0], ['板橋', 25.0143, 121.4637, 7], ['鶯歌', 24.9544, 121.3553, 21], ['桃園', 24.9892, 121.3134, 29], ['中壢', 24.9537, 121.2257, 39], ['新竹', 24.8016, 120.9717, 78], ['內灣', 24.7053, 121.1823, 78, 28], ['竹南', 24.6866, 120.8806, 97], ['苗栗', 24.57, 120.8223, 112], ['三義', 24.42, 120.774, 131], ['台中', 24.137, 120.6868, 165], ['彰化', 24.0817, 120.5385, 183], ['員林', 23.959, 120.5697, 197], ['二水', 23.813, 120.618, 215], ['集集', 23.8264, 120.785, 215, 20], ['斗六', 23.7119, 120.5411, 232], ['嘉義', 23.4791, 120.4411, 264], ['新營', 23.3067, 120.3231, 288], ['台南', 22.9972, 120.2126, 325], ['新左營', 22.6878, 120.3073, 362], ['高雄', 22.6396, 120.3021, 371], ['屏東', 22.669, 120.4861, 392], ['潮州', 22.5501, 120.5364, 407], ['枋寮', 22.368, 120.5952, 432], ['太麻里', 22.6188, 121.0053, 506], ['知本', 22.7102, 121.0607, 518], ['台東', 22.7937, 121.1232, 530], ['鹿野', 22.9126, 121.137, 548], ['池上', 23.1262, 121.2195, 578], ['富里', 23.1793, 121.2486, 585], ['玉里', 23.3316, 121.3117, 599], ['光復', 23.6664, 121.4212, 639], ['壽豐', 23.8697, 121.5108, 665], ['花蓮', 23.9927, 121.6015, 682], ['新城', 24.1277, 121.6408, 697], ['蘇澳', 24.5953, 121.8514, 762, 3], ['羅東', 24.6779, 121.7747, 772], ['宜蘭', 24.7547, 121.758, 779], ['礁溪', 24.827, 121.7752, 785], ['頭城', 24.8589, 121.8225, 791], ['福隆', 25.0159, 121.9447, 819], ['猴硐', 25.087, 121.8275, 835], ['平溪', 25.0257, 121.74, 838, 12], ['瑞芳', 25.1088, 121.806, 840], ['基隆', 25.1318, 121.7392, 851, 4]];
// 高鐵:從台北起的標準車廂全票和公里
const HSR = [['台北', 25.0478, 121.517, 0, 0], ['桃園', 25.013, 121.2149, 160, 36], ['新竹', 24.8081, 121.0403, 290, 66], ['苗栗', 24.6058, 120.8253, 430, 99], ['台中', 24.1121, 120.6159, 700, 160], ['彰化', 23.8744, 120.5747, 820, 188], ['雲林', 23.7361, 120.4166, 930, 213], ['嘉義', 23.4595, 120.3233, 1080, 246], ['台南', 22.9251, 120.2857, 1350, 308], ['左營', 22.6874, 120.3075, 1490, 339]];
const MRT = [['淡水', 25.1679, 121.4457], ['紅樹林', 25.154, 121.4589], ['北投', 25.132, 121.4986], ['劍潭', 25.0848, 121.5251], ['士林', 25.0933, 121.5262], ['台北車站', 25.0461, 121.5174], ['台北 101', 25.033, 121.5637], ['中正紀念堂', 25.0327, 121.5182], ['龍山寺', 25.0353, 121.4999], ['動物園', 24.998, 121.5795], ['大橋頭', 25.0633, 121.5126], ['新店', 24.9578, 121.5375], ['板橋', 25.0143, 121.4637]];
// 日本沒有鐵路到門口、最後要轉公車的景點
const JP_BUS = new Set('shirakawago kusatsu shiretoko toyama jigokudani zao takachiho kumano naruto tottori kochi fuji noboribetsu kushiro makinohara churaumi hiraizumi yoshinogari asahiyama iriomote yakushima amami sado'.split(' '));
const tfKm = (a, b) => { const r = Math.PI / 180, x = (b.lat - a.lat) * r, y = (b.lon - a.lon) * r, q = Math.sin(x / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(y / 2) ** 2; return 12742 * Math.asin(Math.sqrt(q)); };
const lerpT = (T, x) => { let i = 1; while (i < T.length - 1 && x > T[i][0]) i++; const [a, p] = T[i - 1], [b, q] = T[i]; return p + (q - p) * (x - a) / (b - a); };
// 這裡寫的是大人票價,兒童半價
const FB = { bus: [[0, 15], [8, 25], [15, 45], [45, 190], [60, 240], [100, 330], [400, 1100]], tra: [[0, 15], [28, 60], [97, 300], [165, 501], [194, 583], [346, 936], [372, 994], [440, 1130]], jr: [[0, 180], [40, 860], [80, 1690], [120, 2500]], shin: [[60, 4300], [100, 5600], [200, 9800], [300, 11800], [364, 14170], [400, 14720], [570, 18110], [1000, 25000]] };
const tfHalf = p => Math.round(p / 2);
const seg = (m, from, to, p, c, h, km) => ({ m, from, to, p: Math.round(p), c, h, km });
/** 走路不用錢(1.5 公里內) */
const tfWalk = (d, from, to, c) => seg('walk', from, to, 0, c, d / 4, d);
const busSeg = (a, b, from, to) => { const d = tfKm(a, b); return d <= 1.5 ? tfWalk(d, from, to, 'twd') : seg('bus', from, to, tfHalf(lerpT(FB.bus, d)), 'twd', .2 + d / 30, d); };
/** 同一塊陸地上的所有走法 */
function landWays(a, b, g) {
  const d = tfKm(a, b), jp = JP_G.has(g), from = a.n, to = b.n, W = [];
  for (const [A, B, pa, pb, fare] of TF_PIER) {      // 隔著水:走到碼頭、坐渡輪、再過去
    const x = a.id || (a.ids || [])[0], y = b.id || (b.ids || [])[0], way = A.includes(x) && B.includes(y) ? [pa, pb] : B.includes(x) && A.includes(y) ? [pb, pa] : null;
    if (way) return [[busSeg(a, way[0], from, way[0].n), seg('ferry', way[0].n, way[1].n, fare, 'twd', .2, tfKm(...way)), busSeg(way[1], b, way[1].n, to)]];
  }
  if (d <= 1.5) return [[tfWalk(d, from, to, jp ? 'jpy' : 'twd')]];
  const jbus = (x, y, km, p, h) => seg('bus', x, y, tfHalf(p), 'jpy', h, km);
  if (jp) {
    if ((g !== 'jp' && g !== 'hk') || d <= 8) return [[jbus(from, to, d, d < 8 ? 230 : 230 + (d - 8) * 32, .2 + d / 30)]];
    const st = JP_BUS.has(a.id) && d > 12, end = JP_BUS.has(b.id) && d > 12, s1 = st ? from + '附近的車站' : from, s2 = end ? to + '附近的車站' : to;
    const wrap = x => [...(st ? [jbus(from, s1, 7, 800, .7)] : []), x, ...(end ? [jbus(s2, to, 7, 800, .7)] : [])];
    if (d < 120) W.push(wrap(seg('jr', s1, s2, tfHalf(lerpT(FB.jr, d)), 'jpy', .3 + d / 55, d)));
    if (d >= 60) W.push(wrap(seg(g === 'hk' ? 'jr' : 'shin', s1, s2, tfHalf(lerpT(FB.shin, d)), 'jpy', .5 + d / (g === 'hk' ? 85 : 170), d)));
    return W;
  }
  if (d <= 90 || g !== 'tw') W.push([busSeg(a, b, from, to)]);
  if (g !== 'tw') return W;
  const near = (T, p) => T.map((x, i) => [i, tfKm(p, { lat: x[1], lon: x[2] })]).sort((x, y) => x[1] - y[1]), P = x => ({ lat: x[1], lon: x[2] });
  const via = (T, m, cost, hrs, kms, n, max) => { const I = near(T, a).slice(0, n).filter(x => x[1] <= max), J = near(T, b).slice(0, n).filter(x => x[1] <= max); I.forEach(([i]) => J.forEach(([j]) => { if (i === j) return; const A = T[i], B = T[j], x = A[0] + (m === 'mrt' ? '捷運站' : '站'), y = B[0] + (m === 'mrt' ? '捷運站' : '站'); W.push([busSeg(a, P(A), from, x), seg(m, x, y, cost(A, B), 'twd', hrs(A, B), kms(A, B)), busSeg(P(B), b, y, to)]); })); };
  const rk = (A, B) => { const x = Math.abs(A[3] - B[3]); return Math.min(x, 876 - x) + (A[4] || 0) + (B[4] || 0); };
  via(TRA, 'tra', (A, B) => tfHalf(lerpT(FB.tra, rk(A, B))), (A, B) => .3 + rk(A, B) / 80, rk, 2, 1e9);
  if (d > 30) via(HSR, 'hsr', (A, B) => tfHalf(Math.abs(A[3] - B[3])), (A, B) => .4 + Math.abs(A[4] - B[4]) / 190, (A, B) => Math.abs(A[4] - B[4]), 1, 1e9);
  // 捷運沒有全國通用的兒童價,用全票 🟡
  if (d < 45) via(MRT, 'mrt', (A, B) => Math.min(65, 20 + tfKm(P(A), P(B)) * 1.6), (A, B) => .1 + tfKm(P(A), P(B)) / 30, (A, B) => tfKm(P(A), P(B)), 2, 6);
  if (!W.length) W.push([busSeg(a, b, from, to)]);
  return W;
}
/** 走了 0 公尺的那一小段不算 */
const tfTrim = w => { const x = w.filter(s => s.km > .05); return x.length ? x : w.slice(0, 1); };
// 三種挑法:省錢、平衡、省時間(日圓先除以 5 才好比)
const TF_W = [(t, h) => t + h * 45, (t, h) => t + h * 150, (t, h) => h * 600 + t * .12];
const tfScore = (w, i) => w.reduce((n, s) => n + TF_W[i](s.c === 'jpy' ? s.p / 5 : s.p, s.h), 0);
// 港口、機場那一段三種挑法、每個出發地都會用到,走法只算一次
const TF_LAND = {}, tfId = x => x.id || x.k || x.g + x.n;
const tfLand = (a, b, g) => TF_LAND[tfId(a) + a.n + '>' + tfId(b) + b.n] = TF_LAND[tfId(a) + a.n + '>' + tfId(b) + b.n] || landWays(a, b, g).map(tfTrim);
const bestWay = (a, b, g, i) => tfLand(a, b, g).reduce((x, y) => tfScore(y, i) < tfScore(x, i) ? y : x);
const TF_PORT = {}, TF_FROM = {}, TF_C = {};
/** 從 a 出發,到同一塊和別塊陸地的每一個港口、機場最好的走法(同一個出發地只算一次) */
function tfPorts(a, ga, key, w) {
  const K = key + '|' + w; if (TF_FROM[K]) return TF_FROM[K];
  const N = [], E = (g, lat, lon, n) => { let i = N.findIndex(x => x.g === g && x.n === n); if (i < 0) { i = N.length; N.push({ g, lat, lon, n }); } return i; };
  const L = LINKS.flatMap(k => { const i = E(k[0], k[1], k[2], k[3]), j = E(k[4], k[5], k[6], k[7]), pre = k[8] === 'plane' || (k[8] === 'ferry' && k[4] !== 'my' && k[4] !== 'sk'), km = tfKm(N[i], N[j]);
    return [[i, j, k[3], k[7]], [j, i, k[7], k[3]]].map(([u, v, x, y]) => [u, v, Object.assign(seg(k[8], x, y, k[9], k[10], k[11], km), pre ? { pre: 1 } : {})]); });
  const D = N.map(() => 1e9), P = N.map(() => null), done = new Set();
  N.forEach((p, i) => { if (p.g === ga) { const s = bestWay(a, p, ga, w); D[i] = tfScore(s, w); P[i] = [-1, s]; } });
  for (;;) {
    let u = -1; N.forEach((_, i) => { if (!done.has(i) && D[i] < 1e9 && (u < 0 || D[i] < D[u])) u = i; }); if (u < 0) break; done.add(u);
    L.forEach(([i, j, s]) => { if (i === u && D[u] + tfScore([s], w) < D[j]) { D[j] = D[u] + tfScore([s], w); P[j] = [u, [s]]; } });
    N.forEach((p, j) => { if (j === u || p.g !== N[u].g || done.has(j)) return; const k = u + '>' + j + '|' + w, s = TF_PORT[k] = TF_PORT[k] || bestWay(N[u], p, p.g, w); if (D[u] + tfScore(s, w) < D[j]) { D[j] = D[u] + tfScore(s, w); P[j] = [u, s]; } });
  }
  return TF_FROM[K] = { N, D, P };
}
function tfCross(a, b, ga, gb, key, w) {
  const { N, D, P } = tfPorts(a, ga, key, w); let bi = -1, bc = 1e9, bw = null;
  N.forEach((p, i) => { if (p.g !== gb || D[i] >= 1e9) return; const s = bestWay(p, b, gb, w), c = D[i] + tfScore(s, w); if (c < bc) { bc = c; bi = i; bw = s; } });
  let segs = bw; for (let i = bi; i >= 0; i = P[i][0]) segs = P[i][1].concat(segs);
  return tfTrim(segs);
}
/** 一種走法:算出遊戲的錢、時間、主要坐什麼 */
function tfSum(segs) {
  const o = { seg: segs, twd: 0, jpy: 0, h: 0 }; segs.forEach(s => { o[s.c] += gm(s.p); o.h += s.h; });
  const R = segs.filter(s => s.m !== 'walk'), long = R.reduce((x, s) => !x || s.km > x.km ? s : x, null);
  o.m = R.some(s => s.m === 'plane') ? 'plane' : R.some(s => s.m === 'ferry') ? 'ferry' : long ? long.m : 'walk';
  return o;
}
const tfCost = o => o.twd + o.jpy / 5;
/** 便宜的在前;比較貴的一定要明顯比較快,差不多的只留一種,最多 3 種 */
function tfPick(list) {
  const L = list.map(tfSum).sort((x, y) => tfCost(x) - tfCost(y) || x.h - y.h), K = [L[0]];
  for (const o of L.slice(1)) {
    const p = K[K.length - 1]; if (p.h - o.h < Math.max(.3, p.h * .15)) continue;
    if (tfCost(o) - tfCost(p) <= 2) K[K.length - 1] = o; else K.push(o);
  }
  const R = K.length > 3 ? [K[0], K[K.length >> 1], K[K.length - 1]] : K;
  R.forEach((o, i) => { o.way = i === 0 ? 'save' : i === R.length - 1 ? 'fast' : 'mid'; });
  return R;
}
/** 自己那一區:走路、騎車,更遠或隔著水由家人接送;都不用錢 */
function tfOwn(a, b) {
  const d = tfKm(a, b), x = a.id || (a.ids || [])[0], y = b.id || (b.ids || [])[0], wet = gOf2(a) !== gOf2(b);
  return tfSum([!wet && d <= 1.5 ? tfWalk(d, a.n, b.n, 'twd') : !wet && d <= 5 && x !== y ? seg('bike', a.n, b.n, 0, 'twd', d / 11, d) : seg('fam', a.n, b.n, 0, 'twd', d / 30, d)]);
}
const gOf2 = x => x.g || gOf(x);
/** 從 a 到 b 的 1~3 種走法(a、b 是景點或 areas() 的一筆) */
function tripWays(a, b) {
  const own = (S.settings || {}).live || a.k || b.k || '', ak = a.id || a.k, bk = b.id || b.k, key = ak + '>' + bk + '>' + own;
  if (TF_C[key]) return TF_C[key];
  // 一律用同一個方向算,回程才會和去程一樣
  if ((!a.k && b.k) || (!a.k === !b.k && ak > bk)) return TF_C[key] = tripWays(b, a).map(o => Object.assign({}, o, { seg: o.seg.slice().reverse().map(s => Object.assign({}, s, { from: s.to, to: s.from })) }));
  const end = x => x.id ? x : Object.assign({}, x, { n: x.k === own ? '家' : x.n }), A = end(a), B = end(b), inOwn = x => (x.k || (AREA_OF[x.id] && x.cn + AREA_OF[x.id])) === own;
  if (inOwn(a) && inOwn(b)) { const o = tfOwn(A, B); o.way = 'save'; return TF_C[key] = [o]; }
  const ga = gOf2(a), gb = gOf2(b);
  return TF_C[key] = tfPick(ga === gb ? landWays(A, B, ga).map(tfTrim) : [0, 1, 2].map(w => tfCross(A, B, ga, gb, ak + '>' + own, w)));
}
/** 指定的那一種;沒有 fast 就給最快的,其他給最便宜的 */
function tripLeg(a, b, way = 'save') { const W = tripWays(a, b); return W.find(o => o.way === way) || W[way === 'fast' ? W.length - 1 : 0]; }

/* ---------- 門票:真實的 [大人, 兒童];沒寫的不收門票(老街、廟、海邊、村落、湖和山) ---------- */
const TICKET = {
  // 台灣(元),出處在 docs/trip-prices.md;沒有兒童價的兩個都寫全票
  fort: [80, 0], taipei101: [600, 540], npm: [150, 0], zoo: [100, 50], yehliu: [120, 60], lalashan: [200, 100], wuling: [160, 80], qingjing: [270, 130], xitou: [250, 130], alishan: [200, 100],
  anping: [70, 35], chikan: [70, 35], qigu: [50, 50], sicao: [200, 100], shoushan: [40, 20], eluanbi: [60, 0], nmmba: [450, 250], taipingshan: [150, 100], suao: [120, 60], hualienport: [900, 700],
  zhiben: [80, 50], chimei: [200, 150], heping: [120, 60], chaojing: [200, 100], ncfta: [150, 120],
  xitai: [30, 15],      // 🟡 查不到公開金額
  // 日本(円)
  hakodate: [1800, 900], kushiro: [480, 120], asahiyama: [1000, 0], aomori: [620, 260], zao: [1500, 0], akita: [200, 100], nikko: [1600, 550], ueno: [600, 0], kamakura: [300, 150], fuji: [3400, 1700], hakone: [3000, 1000], jigokudani: [800, 400], matsumoto: [1300, 400], kanazawa: [320, 100], nagoya: [1000, 0], arashiyama: [500, 300], nara: [800, 400], osaka: [1200, 0], kaiyukan: [2700, 1400],
  hiroshima: [300, 100], okayama: [500, 0], dogo: [700, 350], kochi: [1600, 600], kumamoto: [800, 300], churaumi: [2180, 710], shuri: [1000, 370], hiraizumi: [1000, 300], aizu: [520, 150], kairakuen: [320, 160], sado: [500, 200], toyama: [7380, 3690], fukui: [1000, 500], shirakawago: [400, 200], naruto: [1600, 800], takamatsu: [500, 170], yoshinogari: [460, 0], nagasaki: [1100, 550], beppu: [2400, 1200], kobe: [500, 500], yakushima: [500, 0]
};
const locCur = loc => isJapanLoc(loc) ? 'jpy' : 'twd';
/** 真實票價 { kid, adult, c, free }:free 是小朋友不用買 */
const ticketOf = loc => { const [adult, kid] = TICKET[loc.id] || [0, 0]; return { kid, adult, c: locCur(loc), free: !kid }; };
/** 要付的門票(遊戲的錢);自己那一區不收 */
const gatePrice = loc => { const a = areaOfLoc(loc); return a && a.k === (S.settings || {}).live ? 0 : gm(ticketOf(loc).kid); };

/* ---------- 住宿:一晚,兩隻鰻住一間 ---------- */
const STAY = { hotel: ['🏨', '旅館', 2984, 14463, '有大大的床和早餐。'], inn: ['🏡', '民宿', 2438, 11000, '老闆會跟你聊附近好玩的地方。'], cheap: ['⛺', '青年旅館', 1200, 8530, '和別的旅客一起住,最省錢。'] };
const stayPrice = (k, jp) => gm(STAY[k][jp ? 3 : 2]);

/* ---------- 跟團:一個人的真實團費(查不到兒童價);1、2、3 是台灣的天數,jp 是日本城市一日團的兒童價(円) ---------- */
const TOUR_FEE = { 1: 1200, 2: 4490, 3: 5690, jp: 6500 };

/* ---------- 停留時間(分鐘):照類型,沒列到的(老街、夜市、漁港、海邊、村落)2 小時 ---------- */
const TF_STAY = {
  // 廟、地標、車站、觀景點
  60: 'fort chiang longshan sapporo asakusa fushimi narita hccity baguashan beigang lantan xiluo longtan taimali sanxiantai qingshui qixingtan juguang penghubridge mazu dongyin eluanbi fanshed hakodate shimonoseki kamakura rainbow gaomei bali guningtou liushi',
  // 90:中型景點(觀景台約 1.5 小時)
  90: 'taipei101 otaru izumo naruto matsumoto shuri zhaishan xitai hiraizumi kairakuen guangfu dulan',
  // 博物館、水族館、動物園、農場、大型園區
  180: 'npm zoo nmmba chimei chaojing ncfta churaumi kaiyukan asahiyama ueno fukui yoshinogari qingjing wuling shoushan foguang sunmoonlake maokong nikko nara hiroshima kumamoto osaka aizu',
  // 高山、森林、國家公園、離島
  240: 'yangming lalashan shitoushan hehuan yushan xitou alishan taipingshan taroko kenting xiaoliuqiu guishan ludao lanyu penghu_qimei jibei wangan nangan hualienport shiretoko kushiro aomori zao fuji hakone kumano yakushima iriomote amami sado toyama takachiho'
};
const TF_MIN = Object.fromEntries(Object.entries(TF_STAY).flatMap(([m, v]) => v.split(' ').map(id => [id, +m])));
const stayMin = loc => TF_MIN[loc.id] || 120;

/* ---------- 美食:名字 → 真實價格。沒寫的照種類 ---------- */
const FOOD_P = {};
Object.entries({
  15: '茶葉蛋', 20: '紅豆餅 花生麻糬 繼光餅', 25: '紅豆冰棒 溫泉饅頭', 30: '青草茶 草仔粿 客家菜包', 35: '紫菜蛋花湯 海帶蛋花湯 海帶芽湯 海帶豆腐湯 蚵嗲', 40: '酸梅湯 金牛角 溫泉蛋 小米粥 濁水米飯糰 蔥花烙餅', 45: '太陽餅 山葵飯糰 鳳梨酥 大甲芋頭酥 碗粿 新竹貢丸湯 日出飯糰',
  50: '阿給 鐵蛋 魚丸湯 孔雀餅乾 蔥油餅 雞蛋糕 滷豆乾 野薑花粽 日月潭紅茶 羊奶布丁 高山冷泡茶 安平豆花 油飯 芭樂汁 三星蔥油餅 西瓜汁 嘉義涼麵 香蕉煎餅 烏龍茶凍 烤香蕉 洋蔥蛋餅 阿拜 橘子汁 新竹米粉湯 黑糖薑茶 地瓜小米粥 雞肉飯 肉圓 彰化肉圓', 55: '火雞肉飯',
  60: '小蛋糕 大餅包小餅 冰淇淋 年糕 紅白湯圓 芋圓 湯圓 燒仙草 貓咪點心 天婦羅 炒米粉 桂花糕 蜂蜜羊奶 桑椹汁 潤餅 重陽糕 番茄豆腐湯 擔仔麵 椰子冰 洋蔥圈 花枝丸 吉拿富 蓮霧汁 玉里麵 花枝燒 仙人掌冰 爌肉飯 蚵仔豆腐湯 珍珠奶茶 香蕉牛奶 芒果青 芒果布丁 美濃板條 香蕉蛋糕 羊奶小米粥 新埔粄條 文蛤蒸蛋 黑糖蒸糕', 65: '蚵仔麵線',
  70: '蝦捲 刈包 素水餃 釋迦冰 仙人掌果冰 廣東粥 金門廣東粥 荔枝冰沙 釋迦冰沙 醬油蛋炒飯 菱角排骨湯', 75: '扁食', 80: '麻辣臭豆腐 福隆便當 水蜜桃汁 蚵仔煎 竹筍湯 蜂蜜文旦 棺材板 箭筍湯 洋蔥排骨湯 薑絲文蛤湯 金針排骨湯', 90: '竹筒飯 蜜蘋果派 咖啡牛奶 鍋燒意麵 小魚乾蛋炒飯', 95: '大雞排',
  100: '魚酥 鮮魚湯 鐵路便當 冰糖枇杷 鳳眼糕 花生糖 番茄炒蛋 炸魷魚 溫泉空心菜 卜肉 生薑魚湯 池上便當 貢糖 金門貢糖 方塊酥 絲瓜文蛤湯', 120: '擂茶 客家擂茶 奮起湖便當 虱目魚粥 炒山蘇 羊羹 小卷米粉 魚麵 鮮蝦粥 砂鍋魚頭 鹽酥蚵 蝦仁炒飯 金針花炒蛋', 130: '黑糖糕',
  150: '烤魷魚 鐵觀音茶 海鮮粥 鴨肉飯 麻油雞 花蓮薯 石滬魚湯 淡菜湯 鹽烤虱目魚 蟹肉粥 新埔柿餅 小魚乾炒花生', 160: '麻婆豆腐', 180: '山野菜 茭白筍炒肉絲 芒果冰 乾煎魚', 200: '小籠包 牛肉麵 微辣牛肉麵 烤鮮蚵 烤魚 烤飛魚乾 石板烤肉', 220: '客家小炒 宮保雞丁', 250: '烤蝦 宜蘭鴨賞', 300: '東坡肉', 500: '麻辣鍋 活魚料理', 600: '羊肉爐', 800: '土雞鍋'
}).forEach(([p, v]) => v.split(' ').forEach(n => { FOOD_P[n] = +p; }));
const FOOD_J = {};      // 円
Object.entries({
  150: '黑玉子 味噌湯 草津溫泉饅頭 地獄蒸蔬菜 熊貓饅頭', 200: '烤地瓜 梅子飯糰 海苔飯糰 味噌烤飯糰 鮭魚紫蘇飯糰 笹糰子', 250: '醬油糰子 赤福餅 毛豆麻糬 毛豆泥麻糬 柏餅 裙帶菜湯 菱餅', 300: '蘋果汁 蜜柑汁 富良野哈密瓜汁 哈密瓜牛奶 草莓牛奶 芒果牛奶 蜂蜜蜜柑 柚子茶 五平餅 信州烤餅 稻荷壽司 草莓大福 紅芋塔 烤玉米 北海道烤玉米 冰涼白桃 水羊羹 地瓜羊羹 月見糰子 黑糖麻糬', 400: '北海道牛奶冰淇淋 海洋布丁 鳴門金時地瓜布丁 納豆飯 納豆壽司卷 酸橘素麵 朴葉味噌 茶碗蒸 豆皮湯 山形夏菜拌 菠菜芝麻拌 茼蒿豆腐拌 紅豆飯 茶泡飯 雜煮',
  500: '抹茶冰淇淋 吉備糰子 南部煎餅 落花生糖 千歲飴 地瓜乾 田樂茄子 牛丼 大阪狐狸烏龍麵 釜玉烏龍麵 伊勢烏龍麵 關東煮', 600: '人形燒 柿餅 野菜燉湯 馬鈴薯燉肉 日式炸雞 薩摩炸魚餅 山形芋煮 芋煮鍋 七味烏龍麵 栗子飯', 700: '章魚燒 咖哩飯 水澤烏龍麵 吉田烏龍麵 信州蕎麥麵 蘿蔔泥蕎麥麵 烤秋刀魚', 800: '豚骨拉麵 沖繩麵 島辣椒沖繩麵 出雲蕎麥麵 喜多方拉麵 旭川醬油拉麵 苦瓜炒豆腐', 950: '味噌拉麵 廣島燒 長崎什錦麵 河豚湯 奶油干貝',
  1200: '餺飥 魷魚飯 雞飯 札幌湯咖哩 醬汁豬排丼 味噌豬排 宮崎南蠻雞 白蝦天婦羅 長崎蛋糕 長崎卡斯提拉 湯豆腐 櫻花蝦飯 鱒魚壽司 螃蟹飯 骨付雞', 1300: '鯛魚飯 烤鮭魚 炙燒鰹魚 上野炸豬排', 1800: '呼子烤魷魚 散壽司', 2500: '海膽丼 精進料理 江戶前壽司', 3500: '碗子蕎麥麵 鰻魚飯', 5000: '神戶牛排 御節料理'
}).forEach(([p, v]) => v.split(' ').forEach(n => { FOOD_J[n] = +p; }));
const foodPrice = (r, loc) => { const n = RECIPES[r].n, jp = isJapanLoc(loc); return gm((jp ? FOOD_J : FOOD_P)[n] || (jp ? 700 : 80)); };

/* ---------- 飾品:51 種一般配件,照景點的環境分配,每一種都買得到 ---------- */
const WEAR_P = { 帽子: 300, 皇冠: 250, 廚師帽: 150, 魔法帽: 300, 草帽: 250, 棒球帽: 350, 貝雷帽: 350, 牛仔帽: 450, 安全帽: 400, 兔耳朵: 150, 貓耳朵: 150, 花冠: 200, 聖誕帽: 100, 海盜帽: 250, 頭巾: 150, 小鴨: 100, 愛心髮箍: 120, 蝴蝶髮夾: 100, 水手帽: 250, 墨鏡: 300, 圓框眼鏡: 300, 愛心眼鏡: 150, 星星眼鏡: 150, 泳鏡: 250, 小丑鼻: 50, 鬍子: 60, 海盜眼罩: 60, 口罩: 50, 蝴蝶結: 100, 圍巾: 350, 領結: 150, 珍珠項鍊: 500, 鈴鐺項圈: 150, 金牌: 150, 花環: 150, 紅領巾: 120, 粉紅圍巾: 350, 聖誕圍巾: 350, 愛心項鍊: 250, 背心: 400, 毛衣: 700, 披風: 400, 小翅膀: 250, 蝴蝶翅膀: 250, 游泳圈: 250, 圍裙: 250, 救生衣: 600, 背包: 700, 蓬蓬裙: 450, 腰帶: 300, T恤: 350 };
const WEAR_H = {
  sea: '草帽 泳鏡 游泳圈 水手帽 海盜帽 救生衣 墨鏡 海盜眼罩 珍珠項鍊 小鴨 T恤', mount: '背包 毛衣 圍巾 安全帽 頭巾 帽子 粉紅圍巾 金牌 背心 聖誕圍巾 聖誕帽', farm: '草帽 花冠 牛仔帽 圍裙 花環 蝴蝶翅膀 紅領巾', wet: '小鴨 背心 蝴蝶髮夾 帽子 口罩 小翅膀 墨鏡',
  urban: 'T恤 棒球帽 貝雷帽 圓框眼鏡 貓耳朵 兔耳朵 領結 蝴蝶結 廚師帽 愛心眼鏡 星星眼鏡 愛心髮箍 鬍子 小丑鼻 皇冠 魔法帽 鈴鐺項圈 愛心項鍊 披風 蓬蓬裙 腰帶'
};
let WEAR_C = null;
/** 這個景點賣的三樣飾品(固定的,下次來還是這三樣) */
function wearAt(loc) {
  if (!WEAR_C) { const n = {}; WEAR_C = {}; LOCS.forEach(l => { const hs = locHabs(l), a = []; for (let j = 0; a.length < 3 && j < 40; j++) { const h = hs[j % hs.length], P = WEAR_H[h].split(' '); n[h] = n[h] || 0; const x = P[n[h]++ % P.length]; if (OUTFIT[x] && !a.includes(x)) a.push(x); } WEAR_C[l.id] = a; }); }
  return WEAR_C[loc.id];
}
const wearPrice = (n, loc) => gm(WEAR_P[n] * (isJapanLoc(loc) ? 4 : 1));      // 日本的價錢用日圓寫,大約是台幣的四到五倍

/* ---------- 紀念品:有名的特產照真的做,其他是磁鐵;不做真實建築、文物的造型 ---------- */
const SOUV = Object.fromEntries(('yingge 陶杯 🍵 350|sanyi 小木雕 🪵 300|meinong 小紙傘 ☂ 500|pingxi 小天燈 🏮 100|houtong 貓咪吊飾 🐱 100|sanxia 藍染手帕 🧣 250|npm 古畫書籤 📜 200|taipei101 高空風景徽章 🏅 300|zoo 貓熊玩偶 🐼 400|longshan 香包 🎀 100|ncfta 布袋戲偶 🎭 350|lukang 彩繪燈籠 🏮 300|xinpu 柿染手帕 🧣 300|lanyu 拼板舟模型 🛶 400|ludao 小鹿吊飾 🦌 120|sandimen 琉璃珠項鍊 💎 250|wutai 小陶壺 🏺 400|shuitou 風獅爺擺飾 🦁 350|mazu 文石小擺飾 🪨 400|taroko 石頭擺飾 🪨 300|alishan 小火車模型 🚂 350|jiji 火車吊飾 🚂 120|fanshed 火車頭模型 🚂 350|hinoki 檜木片 🪵 150|anping 劍獅吊飾 🦁 150|lotus 小龍擺飾 🐲 200|sunmoonlake 紅茶罐 🍵 250|donding 茶葉罐 🍵 300|yushan 黑熊玩偶 🐻 400|chishang 小米袋 🌾 150|luye 熱氣球模型 🎈 200|hualienport 鯨魚玩偶 🐳 350|nmmba 小丑魚玩偶 🐠 350|xiaoliuqiu 海龜玩偶 🐢 300|wangan 海龜吊飾 🐢 120|chimei 音符鑰匙圈 🎵 300|hengchun 月琴模型 🎸 300|qishan 香蕉吊飾 🍌 100|gukeng 咖啡豆 ☕ 300|qingjing 綿羊玩偶 🐑 300|maolin 紫蝶胸針 🦋 200|qigu 彩色鹽罐 🧂 150|xiluo 醬油瓶 🫙 150|hccity 玻璃小魚 🐟 250|nanliao 風箏 🪁 250|wulai 織布小包 🎒 250|beipu 擂茶碗 🥣 300|daxi 小木盒 🪵 300|keelung 漁船模型 🚢 300|otaru 玻璃杯 🥛 1500|furano 薰衣草香包 🪻 600|shiretoko 棕熊木雕 🐻 2000|asahiyama 企鵝玩偶 🐧 1800|zao 狐狸玩偶 🦊 1800|akita 秋田犬玩偶 🐕 1800|nikko 三隻猴子木雕 🐒 1000|asakusa 小燈籠 🏮 800|ueno 貓熊玩偶 🐼 1800|hakone 木片拼花盒 🎁 2000|matsumoto 手鞠球 🧶 1200|kanazawa 金箔書籤 ✨ 600|fushimi 小鳥居 ⛩ 800|arashiyama 竹筷 🥢 600|nara 小鹿玩偶 🦌 1200|kaiyukan 鯨鯊玩偶 🦈 2200|churaumi 鯨鯊玩偶 🦈 2200|tottori 駱駝吊飾 🐪 600|hiroshima 木飯匙 🥄 500|fukuoka 博多人偶 🎎 2000|yakushima 杉木筷 🥢 1500|iriomote 山貓吊飾 🐱 600|shuri 風獅爺擺飾 🦁 1500|shimonoseki 河豚吊飾 🐡 600|hiraizumi 鐵風鈴 🎐 1800|aizu 紅牛擺飾 🐂 600|kawagoe 糖果罐 🍬 500|fukui 恐龍玩偶 🦖 1800|makinohara 茶葉罐 🍵 1000|yoshinogari 勾玉項鍊 💚 1000|beppu 竹籃 🧺 1500|takachiho 神樂面具 🎭 1200|osaka 章魚燒磁鐵 🐙 660|dogo 小毛巾 🧣 800|kochi 鰹魚吊飾 🐟 600|jigokudani 猴子玩偶 🐒 1500|okayama 桃子吊飾 🍑 600').split('|').map(x => { const [id, n, e, p] = x.split(' '); return [id, [n, e, +p]]; }));
/** 這個景點的紀念品:{ n 名字, e 圖示, p 遊戲的錢 } */
const souvAt = loc => { const s = SOUV[loc.id] || ['磁鐵', loc.e, isJapanLoc(loc) ? 660 : 100]; return { n: loc.n + s[0], e: s[1], p: gm(s[2]) }; };
