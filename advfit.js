'use strict';
/* ===== 旅行去!:動物和景點對得起來 =====
   標準是「當地常見」或「當地有名」。FIT_DEL 拿掉對不上的,FIT_ADD 加上常見或有名的;原始資料檔不動,每位朋友至少留一個景點。
   網址是查證時的依據(2026-12-25,看的是搜尋摘要,沒有逐頁打開)。沒有網址的是到處都常見的(麻雀、白頭翁、燕子、鴿子、白鷺鷥…)或同一筆資料的另一邊。
   只剩一個景點、又不住在那裡的,先留著,重逢時會說牠真正的家在哪裡(advmeet.js):短尾信天翁、角嘴海雀、御崎馬、北極燕鷗。
   品種貓狗(isPet,advmeet.js)要等小鎮佈告欄做好才會搬走,現在只排到最後面認識。
   要放在 xdata.js 後面、adv.js 前面:拿掉的朋友,那個景點問牠的題目也一起拿掉。 */
const FIT_DEL = {
  chiang: 'wisteria',      // 中正紀念堂:紫藤花 https://www.gvm.com.tw/article/99965
  beitou: 'calla',      // 北投溫泉:海芋 https://supertaste.tvbs.com.tw/pack/353746
  yangming: 'cowYellow',      // 陽明山擎天崗:黃牛 https://www.mirrormedia.mg/story/20180212inv005
  jiufen: 'heron',      // 九份老街:黑冠麻鷺 https://news.pts.org.tw/article/507373
  coast17: 'heron',      // 新竹十七公里海岸:黑冠麻鷺 https://news.pts.org.tw/article/507373
  heping: 'heron',      // 和平島公園:黑冠麻鷺 https://news.pts.org.tw/article/507373
  sanxia: 'bfPurpleEmperor',      // 三峽老街:大紫蛺蝶 https://conservation.forest.gov.tw/File.aspx?fno=84510
  lalashan: 'drongo',      // 拉拉山:大卷尾 https://www.birdingintaiwan.com/blackdrongo.htm
  alishan: 'salamander',      // 阿里山:台灣山椒魚 https://conservation.forest.gov.tw/File.aspx?fno=62601
  taipingshan: 'bulbul',      // 太平山:白頭翁 https://uptogo.com.tw/?p=1292680
  qixingtan: 'sunflower',      // 七星潭:向日葵 https://news.ltn.com.tw/news/Hualien/paper/1559006
  hualienport: 'blueWhale',      // 花蓮賞鯨:藍鯨 https://news.pts.org.tw/article/466023
  beigang: 'owlBarn shijimi',      // 北港朝天宮:草鴞、蜆 https://www.forest.gov.tw/0008059
  qigu: 'rabbit',      // 七股鹽山:台灣野兔
  guanziling: 'cowWagyu',      // 關子嶺:黑毛和牛 https://www.taiwan.net.tw/m1.aspx?sNo=0042273
  cijin: 'tuna',      // 旗津:黑鮪魚 https://www.cna.com.tw/news/ahel/202405180132.aspx
  kenting: 'whaleShark',      // 墾丁:鯨鯊 https://news.pts.org.tw/article/822908
  shoushan: 'africanElephant',      // 壽山動物園:非洲象
  ueno: 'panda',      // 上野動物園:大貓熊 https://www.sakigake.jp/news/article/20260127CO0069/
  beppu: 'jpSerow',      // 別府地獄溫泉:日本羚羊 https://www.pref.oita.jp/10550/reddata2011/pdf/rdb/04/hn021.pdf
  kanazawa: 'jpSquid',      // 金澤兼六園:螢火魷 https://www.kobe-np.co.jp/news/sougou/202001/sp/0013049129.shtml
  nagasaki: 'jpSquid jpSpiderCrab',      // 長崎出島:螢火魷、高腳蟹 https://www.kobe-np.co.jp/news/sougou/202001/sp/0013049129.shtml https://www.pref.shizuoka.jp/kensei/information/myshizuoka/1002255/1040934/1011258.html
  nagoya: 'jpBoar'      // 名古屋城:日本野豬 https://www.city.nagoya.jp/ryokuseidoboku/cmsfiles/contents/0000151/151179/R7_keikaku_inosisi.pdf
};
const FIT_ADD = {
  oldst: 'wisteria bulbul',      // 淡水老街:紫藤花、白頭翁 https://bunnyann.tw/bunnyann483/
  fort: 'mochi bulbul',      // 紅毛城:麻糬、白頭翁
  chiang: 'heron',      // 中正紀念堂:黑冠麻鷺 https://tdr.lib.ntu.edu.tw/jspui/bitstream/123456789/8461/1/U0001-0807202014520900.pdf
  maokong: 'jpTea',      // 貓空:茶樹 https://www.taiwan.net.tw/m1.aspx?id=2891&sNo=0001090
  dadaocheng: 'mochi',      // 大稻埕:麻糬
  yangming: 'cowWater',      // 陽明山擎天崗:水牛 https://www.mirrormedia.mg/story/20180212inv005
  jiufen: 'kite',      // 九份老街:黑鳶 https://udn.com/news/story/7470/9300388
  sanxia: 'mochi',      // 三峽老街:麻糬
  lalashan: 'bfPurpleEmperor cypress',      // 拉拉山:大紫蛺蝶、紅檜 https://conservation.forest.gov.tw/File.aspx?fno=84510 https://www.ctee.com.tw/news/20240913700019-430902
  shimen: 'kite',      // 石門水庫:黑鳶 https://conservation.forest.gov.tw/File.aspx?fno=89702
  jinshan: 'egret',      // 金山老街:白鷺鷥 https://macaulaylibrary.org/asset/646508357
  neiwan: 'firefly tung',      // 內灣老街:螢火蟲、油桐花 https://smiletaiwan.cw.com.tw/article/8158
  nanzhuang: 'tung firefly',      // 南庄老街:油桐花、螢火蟲 https://www.taiwan.net.tw/m1.aspx?sNo=0042291&uid=116 https://news.ltn.com.tw/news/life/breakingnews/3918526
  coast17: 'tide egret',      // 新竹十七公里海岸:招潮蟹、白鷺鷥 https://travel.yam.com/article/135916
  wuling: 'swinhoe macaque',      // 武陵農場:藍腹鷴、台灣獼猴 https://news.pts.org.tw/article/531117 https://news.pts.org.tw/article/513217
  hehuan: 'salamander',      // 合歡山:台灣山椒魚 https://conservation.forest.gov.tw/File.aspx?fno=91639
  yushan: 'mikado goat marten macaque azalea',      // 玉山:帝雉、台灣長鬃山羊、黃喉貂、台灣獼猴、玉山杜鵑 https://news.pts.org.tw/article/500709 https://kmweb.moa.gov.tw/redirect_files.php?id=170198 https://news.pts.org.tw/article/497589 https://news.pts.org.tw/article/473166 https://news.ltn.com.tw/news/life/breakingnews/3524078
  sunmoonlake: 'firefly egret',      // 日月潭:螢火蟲、白鷺鷥 https://www.cna.com.tw/news/ahel/202503260135.aspx https://news.ltn.com.tw/news/life/breakingnews/4581876
  donding: 'jpTea bamboo',      // 鹿谷凍頂茶園:茶樹、孟宗竹 https://smiletaiwan.cw.com.tw/article/869 https://smiletaiwan.cw.com.tw/article/8875
  wanggong: 'tide mud',      // 王功漁港:招潮蟹、彈塗魚 https://news.pts.org.tw/article/555018
  beigang: 'swallow pigeon mochi',      // 北港朝天宮:燕子、鴿子、麻糬
  xiluo: 'jpRice',      // 西螺大橋:稻子 https://www.yunlin.gov.tw/News_Content.aspx?n=1244&s=208835
  gukeng: 'tung firefly',      // 古坑華山咖啡:油桐花、螢火蟲 https://news.pts.org.tw/article/429491 https://news.ltn.com.tw/news/life/breakingnews/5397129
  taipingshan: 'cypress',      // 太平山:紅檜 https://www.moa.gov.tw/ws.php?id=2508168
  suao: 'tuna',      // 蘇澳冷泉:黑鮪魚 https://udn.com/news/story/7328/9435424
  qixingtan: 'sunfish',      // 七星潭:翻車魚 https://news.pts.org.tw/article/399003
  liyu: 'firefly shijimi',      // 鯉魚潭:螢火蟲、蜆 https://smiletaiwan.cw.com.tw/article/8099
  yuli: 'jpRice',      // 玉里:稻子 https://www.moa.gov.tw/ws.php?id=4221
  chishang: 'jpRice',      // 池上伯朗大道:稻子 https://www.moa.gov.tw/ws.php?id=4221
  hualienport: 'spinnerDolphin',      // 花蓮賞鯨:飛旋海豚 https://www.cna.com.tw/news/ahel/202608050192.aspx
  guangfu: 'lotus',      // 光復糖廠:蓮花 https://kmweb.moa.gov.tw/redirect_files.php?id=160517
  zhiben: 'macaque butterfly',      // 知本溫泉:台灣獼猴、蝴蝶 https://news.pts.org.tw/article/672988 https://news.pts.org.tw/article/419486
  dulan: 'macaque',      // 都蘭新東糖廠:台灣獼猴 https://www.eastcoast-nsa.gov.tw/zh-tw/travel/nature-trails/
  sanxiantai: 'marlin',      // 三仙台:旗魚 https://news.pts.org.tw/article/455021
  taimali: 'macaque',      // 太麻里日出:台灣獼猴 https://news.ltn.com.tw/news/Taitung/paper/1750701
  alishan: 'cherry jpSakura macaque',      // 阿里山:山櫻花、染井吉野櫻、台灣獼猴 https://www.forest.gov.tw/news/0077909 https://news.pts.org.tw/article/663558
  fenqihu: 'firefly bamboo',      // 奮起湖:螢火蟲、孟宗竹 https://www.ali-nsa.net/zh-tw/event/calendardetail/2643 https://recreation.forest.gov.tw/EN/Trail/RT?tr_id=099
  lantan: 'heron',      // 蘭潭風景區:黑冠麻鷺 https://www.cna.com.tw/news/aloc/202004260098.aspx
  budai: 'spoonbill oyster',      // 布袋港:黑面琵鷺、蚵仔 https://www.cna.com.tw/news/aloc/202611170181.aspx https://fae.moa.gov.tw/map/food_item.php?type=AS02&id=177&local_id=178
  dongshi: 'tide',      // 東石漁人碼頭:招潮蟹 https://www.tbocc.gov.tw/SightLib/Sight_Detail.aspx?id=7f7ffdb7-1dd5-e411-85dc-e4115b13f301&lang=tw
  guanziling: 'firefly bfPurpleCrow',      // 關子嶺:螢火蟲、端紫斑蝶 https://www.siraya-nsa.gov.tw/zh-tw/event/calendardetail/14360 https://www.taiwan.net.tw/m1.aspx?sNo=0042273
  qishan: 'owlBarn macaque',      // 旗山老街:草鴞、台灣獼猴 https://www.forest.gov.tw/0008059 https://news.ltn.com.tw/news/Kaohsiung/paper/1710891
  meinong: 'bfYellow',      // 美濃客家小鎮:黃蝶 https://takao.kcg.gov.tw/article/2869
  lotus: 'moorhen',      // 高雄蓮池潭:紅冠水雞 https://khh.travel/zh-tw/event/news/8283/
  cijin: 'conch',      // 旗津:海螺 https://khh.travel/zh-tw/attractions/detail/230/
  pier2: 'pigeon myna',      // 駁二藝術特區:鴿子、白尾八哥
  wutai: 'cloudLeopard',      // 霧台魯凱石板屋:台灣雲豹 https://www.cultural.pthg.gov.tw/Son/Landmark/page02_2.aspx?ID=7
  kenting: 'buzzard clown turtle',      // 墾丁:灰面鵟鷹、小丑魚、綠蠵龜 https://news.pts.org.tw/article/497429 https://oceantag.nmmba.gov.tw/search/?q=%E5%B0%8F%E4%B8%91%E9%AD%9A https://www.cna.com.tw/news/aloc/202506090131.aspx
  eluanbi: 'buzzard hermit',      // 鵝鑾鼻燈塔:灰面鵟鷹、寄居蟹 https://www.cw.com.tw/article/article.action?id=5043889 https://npgis.nps.gov.tw/public/Eco-Trip/index.aspx?s=310884
  nmmba: 'blueWhale moonJelly turtle',      // 海洋生物博物館:藍鯨、海月水母、綠蠵龜 https://news.pts.org.tw/article/671699 https://www.ctee.com.tw/news/20240925701428-431401 https://news.tvbs.com.tw/life/2519075
  zoo: 'africanElephant',      // 台北市立動物園:非洲象
  xiaoliuqiu: 'clown',      // 小琉球:小丑魚
  ludao: 'coconutCrab sikaDeer turtle clown',      // 綠島:椰子蟹、台灣梅花鹿、綠蠵龜、小丑魚 https://www.taiwannews.com.tw/zh/news/4964709 https://www.nps.gov.tw/filesys/dl/type3/99/1647_bd1d0d5bd57f9edf3e28d0f4363d43d9.pdf https://www.cna.com.tw/news/aloc/202504220191.aspx https://news.ltn.com.tw/news/lifeweekly/paper/1210983
  lanyu: 'coconutCrab turtle',      // 蘭嶼:椰子蟹、綠蠵龜 https://www.taiwan.nps.gov.tw/home/en-us/news/30383.html https://mpa.oca.gov.tw/Files/Knowledge/208e297625a842a584ed2f8b3606de72.pdf
  penghu_qimei: 'gaillardia cactus',      // 七美雙心石滬:天人菊、仙人掌 https://www.penghu.gov.tw/ch/home.jsp?id=10034 https://www.penghu-nsa.gov.tw/AboutUs/A03/A031.htm
  penghubridge: 'gull gaillardia cactus',      // 澎湖跨海大橋:海鷗、天人菊、仙人掌 https://news.ltn.com.tw/news/Penghu/breakingnews/4969914 https://www.penghu.gov.tw/ch/home.jsp?id=10034 https://www.cna.com.tw/news/ahel/202412140100.aspx
  xitai: 'gaillardia cactus',      // 西嶼西台古堡:天人菊、仙人掌 https://news.ltn.com.tw/news/life/breakingnews/3185887 https://www.penghu-nsa.gov.tw/AboutUs/A03/A031.htm
  guningtou: 'oyster cormorant',      // 古寧頭:蚵仔、鸕鷀 https://jinning.kinmen.gov.tw/cp.aspx?n=7BDBF97EC73FC256 https://www.cna.com.tw/news/aloc/201901120200.aspx
  shuitou: 'swallow mochi',      // 水頭聚落:燕子、麻糬 https://www.kmdn.gov.tw/1117/1271/1274/44172
  dongyin: 'gull',      // 東引燈塔:海鷗 https://www.matsu-nsa.gov.tw/Articles.aspx?a=476&l=1
  beigan: 'firefly',      // 芹壁村:螢火蟲 https://www.forest.gov.tw/0000014/0069433
  otaru: 'jpSeal',      // 小樽運河:斑海豹 https://www.hokkaido-np.co.jp/movies/detail/6320372325112/
  hakodate: 'jpMacaque',      // 函館夜景:日本獼猴 https://www.hokkaido-np.co.jp/movies/detail/6385785890112/
  noboribetsu: 'kingPenguin',      // 登別地獄谷:國王企鵝 https://www.gutabi.jp/spot/detail/6
  aizu: 'jpPersimmon jpSwan jpSakura',      // 會津鶴城:柿子樹、大天鵝、染井吉野櫻 https://shun-gate.com/en/roots/roots_124/ https://www.pref.fukushima.lg.jp/uploaded/attachment/616592.pdf https://hoshinoresorts.com/guide/area/hokkaidotohoku/fukushima/aizuwakamatsu/aizu-sakura/
  kawagoe: 'jpEel mochi',      // 川越小江戶:日本鰻、麻糬 https://macaro-ni.jp/115906 https://www.suntory.co.jp/eco/birds/encyclopedia/detail/1459.html
  narita: 'jpEel',      // 成田山新勝寺:日本鰻 https://www.mlit.go.jp/tagengo-db/H30-00444.html
  kamakura: 'kite',      // 鎌倉大佛:黑鳶 https://www.city.kamakura.kanagawa.jp/soudan/joho/documents/27-39.pdf
  kusatsu: 'capybara jpMoss',      // 草津溫泉湯畑:水豚、苔蘚 https://www.gltjp.com/ja/directory/item/18350/ https://www.env.go.jp/nature/ramsar/conv/ramsarleaflet/24_Yoshigadaira_Wetlands.pdf
  toyama: 'jpSquid jpYellowtail',      // 立山黑部雪之大谷:螢火魷、鰤魚 https://www.pref.toyama.jp/documents/39012/brand_vol25_okiduke.pdf https://www.maff.go.jp/j/nousin/kantai/giahs_3_himi.html
  fukui: 'jpSnowCrab',      // 福井恐龍博物館:松葉蟹 https://www.pref.fukui.lg.jp/doc/suisan/ryutsu/jizakana_d/fil/hyoushi-4p.pdf
  matsumoto: 'carp duck',      // 松本城:鯉魚、鴨子 https://www.mlit.go.jp/tagengo-db/common/001652086.docx
  shirakawago: 'jpBlackBear jpBeech',      // 白川鄉合掌村:日本黑熊、日本山毛櫸 https://tabi-mag.jp/shirakawagou-bear2025/ https://www.rinya.maff.go.jp/j/kokuyu_rinya/kokumin_mori/katuyo/reku/rekumori/hidahakusanshirakawago.html
  ise: 'carp chicken',      // 伊勢神宮:鯉魚、土雞 https://tabi-mag.jp/me0098/ https://www.mlit.go.jp/tagengo-db/R6-00137.html
  fushimi: 'swallow mochi jpHeron',      // 伏見稻荷大社:燕子、麻糬、蒼鷺 https://www.city.kyoto.lg.jp/fushimi/cmsfiles/contents/0000155/155217/fushimiyosihara.pdf https://www.suntory.co.jp/eco/birds/encyclopedia/detail/1459.html https://www.pref.kyoto.jp/shinhakken/2901.html
  arashiyama: 'jpMacaque',      // 嵐山竹林:日本獼猴 https://www.mlit.go.jp/tagengo-db/R2-01466.html
  nara: 'swallow',      // 奈良公園:燕子 https://www.city.nara.lg.jp/uploaded/attachment/183492.pdf
  kobe: 'jpBoar',      // 神戶港與北野異人館:日本野豬 https://www.city.kobe.lg.jp/a99375/shise/kekaku/kezaikankokyoku/yugaichoju/boar/joreihonbun.html
  tottori: 'jpSnowCrab',      // 鳥取砂丘:松葉蟹 https://www.pref.tottori.lg.jp/251719.htm
  hiroshima: 'jpMaple',      // 宮島嚴島神社:日本楓 https://tabi-mag.jp/hm0136/
  takamatsu: 'koi',      // 高松栗林公園:錦鯉 https://www.gltjp.com/ja/article/item/20428/
  nagasaki: 'mackerel jpSeaBream',      // 長崎出島:鯖魚、真鯛 https://www.pref.nagasaki.jp/uploads/2026/01/1768295130.pdf
  yoshinogari: 'mochi',      // 吉野里歷史公園:麻糬 https://www.suntory.co.jp/eco/birds/encyclopedia/detail/1459.html
  takachiho: 'jpSerow',      // 高千穗峽:日本羚羊 https://www.pref.oita.jp/uploaded/attachment/2139556.pdf
  yakushima: 'jpLoggerhead',      // 屋久島:赤蠵龜 https://www.env.go.jp/nature/ramsar/conv/ramsarleaflet/48_Yakushima_Nagata-hama.pdf
  amami: 'jpHumpback turtle',      // 奄美大島:座頭鯨、綠蠵龜 https://www.mlit.go.jp/tagengo-db/common/001652355.docx https://www.mlit.go.jp/tagengo-db/R4-00484.html
  iriomote: 'tide mud',      // 西表島:招潮蟹、彈塗魚 https://www.rinya.maff.go.jp/kyusyu/iriomote_fc/pdf/h2302karikyuramu.pdf https://www.mlit.go.jp/tagengo-db/R4-00492.html
  churaumi: 'turtle clown',      // 沖繩美麗海水族館:綠蠵龜、小丑魚 https://churaumi.okinawa/area/surrounding-area/sea-turtle-pool/ https://churaumi.okinawa/fishbook/00000095/
  asahiyama: 'hippo',      // 旭山動物園:河馬 https://www.city.asahikawa.hokkaido.jp/asahiyamazoo/facilityinformation/d055118.html
  kaiyukan: 'kingPenguin capybara'      // 大阪海遊館:國王企鵝、水豚 https://www.kaiyukan.com/press/261006_kingpenguin.pdf https://pop.kaiyukan.com/area/exhibition/028.html
};
{
  const out = {};
  LOCS.forEach(l => {
    const del = (FIT_DEL[l.id] || '').split(' ').filter(Boolean), add = (FIT_ADD[l.id] || '').split(' ').filter(Boolean);
    del.forEach(f => (out[f] = out[f] || []).push(l.id));
    l.friends = l.friends.filter(f => !del.includes(f)); add.forEach(f => { if (FRIENDS[f] && !l.friends.includes(f)) l.friends.push(f); });
    l.friends = l.friends.filter(f => !/^(cat|dog)/.test(f)).concat(l.friends.filter(f => /^(cat|dog)/.test(f)));
    if (!del.length) return;
    const nm = del.map(f => FRIENDS[f].n), bad = (q, o) => nm.some(n => q.includes('「' + n + '」') || q.startsWith(n) || q.includes('在' + l.n + '遇到的朋友') || (q.includes('與「' + l.n + '」相連') && o === n));
    const x = XLOC[l.id]; if (x) x.b = x.b.replace(/觀察([^。]*?)的好去處/, (a, t) => nm.some(n => t.includes(n)) ? '觀察' + l.friends.slice(0, 3).map(f => FRIENDS[f].n).join('、') + '的好去處' : a);      // 介紹文字裡寫到的也換掉
    if (XQ[l.id]) XQ[l.id] = XQ[l.id].filter(r => !bad(r[0], r[1])).map(r => l.id === 'jiufen' ? r.map(t => typeof t === 'string' ? t.replace('環境,黑冠麻鷺、貓', '環境,黑鳶、貓') : t) : r); l.quiz = l.quiz.filter(q => !bad(q.q, q.o[q.a]));
  });
  Object.keys(out).forEach(f => { if (out[f].some(id => FRIEND_BG[f] === 'loc_' + id)) FRIEND_BG[f] = 'loc_' + LOCS.find(l => l.friends.includes(f)).id; });      // 舊明信片的背景換成還住著牠的景點
  _ctry.f = null;      // 朋友屬於哪個國家,重算一次
}
/* 料理和景點對得起來(食譜的代號不變,以前學會的都還在):
   棺材板是台南小吃,搬到赤崁樓;蓮池潭以前就種菱角,改賣菱角排骨湯(農業部「左營菱角」https://fae.moa.gov.tw/redirect_files.php?id=24406 、微笑台灣 https://smiletaiwan.cw.com.tw/article/1217);
   長崎蛋糕和長崎卡斯提拉是同一種東西,只留長崎蛋糕。 */
{
  const L = id => LOCS.find(l => l.id === id), mv = (l, del, add) => { l.recipes = l.recipes.filter(r => r !== del); if (add && !l.recipes.includes(add)) l.recipes.push(add); };
  mv(L('lotus'), 'lotus_r', 'longtan_r'); L('lotus').loot.push('菱角', '豬肉'); mv(L('chikan'), '', 'lotus_r'); mv(L('nagasaki'), 'nagasaki_r3');
}
