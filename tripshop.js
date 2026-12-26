'use strict';
/* ===== 旅行去!:逛街 =====
   景點頁「🛍️ 逛街」:美食、飾品、紀念品、種子和小盆栽、植物卡;抵達時買門票;朋友請客;買過的紀念品和盆栽變成佈置。
   規格 docs/trip-spec.md 第 3 節。價錢都在 tripfare.js,付錢都走 trBuy()(trip.js):付成功才給東西。
   種子只賣當地真的有名的作物,名字和 farmdata.js 一樣;每天上限和小鎮的種子攤共用。野生和保護的植物不賣,只送植物卡。 */

/* ---------- 種子攤:景點 → 作物。沒有名產的地方就不寫。同一個鄉鎮市區的名產算在一起。
   2026-12-26 查的,大多看搜尋摘要;🟡 是只有間接的說明 ---------- */
const SH_SEED = {
  maokong: '茶葉 竹筍',        // 鐵觀音、綠竹筍合稱「文山雙寶」 https://ezgo.ardswc.gov.tw/zh-tw/event/1853/
  yangming: '橘子',            // 桶柑又叫草山柑,草山就是陽明山 https://kmweb.moa.gov.tw/subject/subject.php?id=6448
  sanxia: '茶葉 竹筍',         // 碧螺春、綠竹筍 https://www.ntpc.gov.tw/ch/home.jsp?id=28&dataserno=201906140021
  bali: '文旦 竹筍',           // 新北市的文旦七成在八里 https://www.agriculture.ntpc.gov.tw/information.php?p_id=43 https://www.agriculture.ntpc.gov.tw/information.php?p_id=41
  bitan: '茶葉',               // 新店是文山包種茶的產區 https://www.tbrs.gov.tw/ws.php?id=3781
  pingxi: '竹筍',              // 桂竹筍的產地有平溪、烏來 https://kmweb.moa.gov.tw/theme_data.php?theme=production_map&id=98
  wulai: '竹筍 柿子 香菇',     // 桂竹筍、甜柿、香菇(烏來區公所施政計畫) https://www.atayal.ntpc.gov.tw/infor_detail.php?p_id=&id=12
  jinshan: '地瓜 芋頭',        // 紅心甘藷、跳石芋頭 https://ezgo.ardswc.gov.tw/zh-tw/column/4245/ https://marketbuy.cto.moea.gov.tw/website/market_detailed/32
  shimen: '茶葉',              // 石門水庫在龍潭:龍泉茶 https://kmweb.moa.gov.tw/theme_data.php?theme=production_map&id=69
  longtan: '茶葉',             // 龍泉茶(同上;龍潭不產花生 https://www.longtan.tycg.gov.tw/cp.aspx?n=6987)
  daxi: '竹筍',                // 大溪綠竹筍 https://www.tycg.gov.tw/NewsPage_Content.aspx?n=10&s=318865
  lalashan: '水蜜桃',          // https://kmweb.moa.gov.tw/subject/subject.php?id=32402
  xinpu: '柿子 橘子',          // 柿餅、椪柑 https://ezgo.ardswc.gov.tw/zh-tw/spot/1126/
  beipu: '茶葉 柿子',          // 東方美人茶、石柿 https://www.tbrs.gov.tw/ws.php?id=3787 https://www.taiwan.net.tw/m1.aspx?sNo=0042291&uid=30
  neiwan: '橘子',              // 橫山大山背的柑橘、桶柑 https://agriculture.hsinchu.gov.tw/cp.aspx?n=406
  nanzhuang: '竹筍 香菇',      // 桂竹筍、香菇、鱒魚是南庄三大特產 https://www.moa.gov.tw/ws.php?id=4322
  shitoushan: '竹筍 香菇',     // 也在南庄(同上)
  sanyi: '香菇',               // 香菇主要產地有南庄、三義 https://www.mdais.gov.tw/ws.php?id=1425
  wuling: '蘋果 水蜜桃',       // 農場裡就有種 https://recreation.forest.gov.tw/Forest/RA?typ_id=0300001
  guguan: '柿子',              // 和平區甜柿 https://www.heping.taichung.gov.tw/983338/983342/983350/983375/1321135
  sunmoonlake: '茶葉 香菇',    // 日月潭紅茶、魚池香菇 https://ezgo.ardswc.gov.tw/zh-tw/spot/1153/
  jiji: '香蕉',                // 集集山蕉 https://www.moa.gov.tw/ws.php?id=17578
  qingjing: '茶葉 高麗菜 水蜜桃',      // https://www.renai.gov.tw/list/Agricultural
  hehuan: '高麗菜',            // 仁愛鄉的高冷蔬菜(同上)
  xitou: '竹筍 茶葉',          // 鹿谷的孟宗竹筍、凍頂烏龍茶 https://www.lugu.gov.tw/Activities?road=2&street=10
  donding: '茶葉 竹筍',        // https://kmweb.moa.gov.tw/subject/subject.php?id=43237(竹筍同上)
  yushan: '烏梅 番茄',         // 信義鄉的梅子(烏梅是青梅燻乾做的)、番茄 https://www.nantou.gov.tw/big5/resource1.php?mapclass=08&dptid=376480000&cid=911
  wanggong: '花生',            // https://www.taiwan.net.tw/m1.aspx?sNo=0001016&id=A12-00406
  xiluo: '稻米 西瓜',          // 西螺米 https://www.yunlin.gov.tw/News_Content.aspx?n=1244&s=208835 米和西瓜 https://serv.gcis.nat.gov.tw/mainstreetbranding/go/detail/47
  beigang: '花生',             // https://bgphc.yunlin.gov.tw/cp.aspx?n=3397
  gukeng: '咖啡豆',            // https://fae.moa.gov.tw/map/food_item.php?type=AS02&id=181&local_id=182
  alishan: '茶葉 山葵',        // https://fae.moa.gov.tw/theme_data.php?theme=news&sub_theme=hot_news&id=1639 https://kmweb.moa.gov.tw/theme_data.php?theme=production_map&id=129
  fenqihu: '山葵 茶葉',        // 竹崎 https://kmweb.moa.gov.tw/theme_data.php?theme=production_map&id=136(茶同上)
  budai: '苦瓜',               // https://fae.moa.gov.tw/theme_data.php?theme=field&id=251
  guanziling: '竹筍 橘子',     // 白河的竹筍、椪柑 https://agron.tainan.gov.tw/cp.aspx?n=34637
  qigu: '蜜瓜',                // 七股洋香瓜 https://cigu.tainan.gov.tw/News_Content.aspx?n=6319&s=69169
  yujing: '芒果 芭樂',         // https://www.yujing.gov.tw/cp.aspx?n=20717 芭樂 https://agron.tainan.gov.tw/cp.aspx?n=34637
  lotus: '菱角',               // 左營以前是全台最大的菱角產區 https://takao.kcg.gov.tw/article/1298
  foguang: '荔枝 鳳梨',        // 大樹玉荷包、鳳梨 https://ezgo.ardswc.gov.tw/zh-tw/leisure-area/65/
  meinong: '白蘿蔔 番茄 紅豆', // 白玉蘿蔔、橙蜜香番茄、紅豆 https://ezgo.ardswc.gov.tw/zh-tw/leisure-area/1544/
  qishan: '香蕉',              // https://kmweb.moa.gov.tw/theme_data.php?theme=news&sub_theme=agri_life&id=55264
  maolin: '小米 芒果',         // https://www.maolin-nsa.gov.tw/zh-tw/district/3/ 土芒果 https://agri.kcg.gov.tw/AgriculturaService/Agriculture/Produce.htm
  sandimen: '小米 咖啡豆 芒果',        // https://www.pthg.gov.tw/sandimen/cp.aspx?n=E2018C5392F991DF 芒果 https://www.pthg.gov.tw/Cus_FarmProducts_List.aspx?n=2FA5DF567166279B
  wutai: '小米',               // https://www.maolin-nsa.gov.tw/zh-tw/district/3/
  xiaoliuqiu: '芒果',          // https://www.pthg.gov.tw/liuchiu/cp.aspx?n=EE81F58B7E438AAE&s=1B6F0E580253F83C
  kenting: '洋蔥', eluanbi: '洋蔥', hengchun: '洋蔥', nmmba: '洋蔥',      // 恆春、車城 https://kmweb.moa.gov.tw/theme_data.php?theme=news&sub_theme=quality_farmer&id=51810
  jiaoxi: '空心菜 絲瓜 茭白筍',        // 溫泉蔬菜 https://fae.moa.gov.tw/map/food_item.php?type=AS02&id=80 https://jiaosi.e-land.gov.tw/cp.aspx?n=13697
  taipingshan: '高麗菜 茶葉',  // 大同鄉四季和南山的高麗菜、玉蘭茶 https://www.datong.e-land.gov.tw/cp.aspx?n=13924 https://ezgo.ardswc.gov.tw/zh-tw/leisure-area/4/
  taroko: '山蘇 地瓜', qingshui: '山蘇 地瓜',      // 秀林鄉 https://www.shlin.gov.tw/cp.aspx?n=40781
  liyu: '西瓜',                // 壽豐果艷西瓜 https://kmweb.moa.gov.tw/theme_data.php?theme=news&sub_theme=agri_life&id=55263
  guangfu: '糯米 竹筍',        // 太巴塱紅糯米、箭竹筍 https://www.guangfu.gov.tw/cp.aspx?n=1223
  yuli: '稻米 金針花',         // https://kmweb.moa.gov.tw/theme_data.php?theme=news&sub_theme=agri_life&id=56795 https://romantichakka.hakka.gov.tw/attraction/HakkaVillage?a=59&id=1193
  liushi: '金針花',            // https://fae.moa.gov.tw/map/food_item.php?type=AS02&id=145&local_id=175
  chishang: '稻米',            // https://ezgo.ardswc.gov.tw/zh-tw/leisure-area/76/
  luye: '茶葉 鳳梨',           // https://www.lyee.gov.tw/index.php/travel-information/local-products
  zhiben: '釋迦',              // 卑南鄉 https://www.beinan.gov.tw/portfolio-item/%E9%87%8B%E8%BF%A6/
  taimali: '釋迦 金針花 枇杷', // https://www.taimali.gov.tw/home/index.php/2020-04-06-12-23-35.html
  dulan: '文旦',               // 東河的柑橘 https://qrc.afa.gov.tw/blog/1504000005
  lanyu: '芋頭 地瓜 小米',     // https://www.lanyu.gov.tw/iframcontent_edit.php?menu=2240&typeid=2547
  mazu: '蜜瓜', penghubridge: '蜜瓜',      // 澎湖洋香瓜產在馬公的後窟潭、白沙的後寮和港子 https://www.penghu.gov.tw/farm/home.jsp?id=104&act=view&dataserno=201003080052
  xitai: '花生 絲瓜 蜜瓜',     // https://www.xiyu.gov.tw/ch/home.jsp?id=54
  penghu_qimei: '花生',        // https://kmweb.moa.gov.tw/subject/news.php?id=3464&news_id=22785
  wangan: '花生 地瓜',         // https://www.penghu.gov.tw/PoliceWangan/home.jsp?id=30
  guningtou: '花生 小麥',      // 金寧鄉 https://jinning.kinmen.gov.tw/cp.aspx?n=7BDBF97EC73FC256
  nangan: '地瓜', beigan: '地瓜'       // 🟡 地瓜餃是當地特產 https://www.beigan.gov.tw/Chhtml/content/2127
};
Object.keys(SH_SEED).forEach(k => { SH_SEED[k] = SH_SEED[k].split(' '); });

/* ---------- 小盆栽:農場只有田和果園,所以花買回家擺。[朋友 id, 在哪裡賣, 擺在家裡點它說的話] ---------- */
const SH_POT_G = 10, SH_POT = {      // 一盆真實大約 100 元,一般行情
  海芋: ['calla', 'yangming', '海芋白白的那一片不是花瓣,叫做佛焰苞。中間黃黃的,才是好多小花。'],      // 竹子湖海芋季 https://ezgo.ardswc.gov.tw/zh-tw/leisure-area/2270/
  八仙花: ['hydrangea', 'yangming', '八仙花又叫繡球花。看起來像花瓣的,其實是它的萼片。'],      // 竹子湖繡球花季 https://ezgo.ardswc.gov.tw/zh-tw/event/3905/
  桂花: ['osmanthus', 'nanzhuang', '桂花小小的,卻很香,可以做成桂花蜜和桂花糕。'],      // 桂花巷 https://www.trimt-nsa.gov.tw/zh-tw/attraction/56/
  蝴蝶蘭: ['orchid', 'guanziling', '蝴蝶蘭的花像一隻隻蝴蝶。它住在樹上,用根抓住樹幹。'],      // 白河旁邊的後壁有蘭花園區 https://media.taiwan.net.tw/zh-tw/portal/travel/details/attraction_395000000a_000505
  波斯菊: ['cosmos', 'luye', '波斯菊的老家在墨西哥。農夫在休耕的田裡種[ㄓㄨㄥˋ]它,再翻進土裡當肥料。'],      // 鹿野二層坪花海 https://ezgo.ardswc.gov.tw/zh-tw/event/2386/
  向日葵: ['sunflower', 'yuli chishang', '向日葵的大花盤,是由很多很多朵小花組成的。'],      // 玉里 https://ezgo.coa.gov.tw/zh-TW/Front/News/Detail/1466 池上四季花海 https://efarmer.taitung.gov.tw/zh-TW/Tourism/LeisureShop/28/
  天人菊: ['gaillardia', 'jibei penghubridge', '天人菊是澎湖縣的縣花,不怕強風和太陽。'],      // https://www.penghu.gov.tw/ch/home.jsp?id=10176
  仙人掌: ['cactus', 'mazu penghubridge', '仙人掌的刺是葉子變成的,這樣水分比較不會跑掉。']      // https://www.penghu-nsa.gov.tw/AboutUs/A03/A031.htm
};
const shPots = loc => Object.keys(SH_POT).filter(n => SH_POT[n][1].split(' ').includes(loc.id));
const SH_WILD = new Set('cedar cypress azalea pen lily maple golden cherry ginger reed tung jpYakusugi jpBeech jpMoss jpFujiSakura jpSusuki'.split(' '));      // 野生和保護的植物:不賣,只送植物卡
const shWild = loc => loc.friends.filter(f => FRIENDS[f] && SH_WILD.has(f));
const SH_FARMER = { jpTea: '茶葉', jpRice: '稻米', jpPersimmon: '柿子', bamboo: '竹筍', palm: '椰子' };      // 作物朋友 → 種子

/* ---------- 規則 ---------- */
/** 這個景點種子攤賣的作物,0~3 種;日本沒有 */
const seedAt = loc => isJapanLoc(loc) ? [] : SH_SEED[loc.id] || [];
/** 今天請過客的朋友和景點(真實日期) */
const shToday = () => S.treat && S.treat.d === gDay() ? S.treat : (S.treat = { d: gDay(), f: [], l: [] });
/** 今天每種種子買了幾包,和小鎮共用;還沒去過農場就先記在 S.treat.s,有農場以後併過去 */
function shSeeds() {
  const T = shToday(), D = S.farm && fmData(); if (!D) return T.s = T.s || {};
  if (!D.shop || D.shop.d !== gDay()) D.shop = { d: gDay(), b: {} };
  if (T.s) { Object.keys(T.s).forEach(k => { D.shop.b[k] = (D.shop.b[k] || 0) + T.s[k]; }); delete T.s; }
  return D.shop.b;
}
{ const f = fmShop; fmShop = function () { shSeeds(); return f(); }; }
const shSeedLeft = k => Math.max(0, fmBuyable - (shSeeds()[k] || 0));
/** 第一次認識作物朋友,農夫另外送 1 包種子(不算在每天的上限裡)→ 要說的話,沒有送是 '' */
function seedFriend(f, loc) { const k = SH_FARMER[f]; if (!k || isJapanLoc(loc)) return ''; fmSeed(k, 1); save(); return `農夫送你 1 包${k}的種子,可以種[ㄓㄨㄥˋ]在小鎮的農場!`; }
/** 兩隻鰻一起吃:變飽,得到食譜 → { got 新食譜, first 第一次吃 } */
function shAte(r, loc) {
  const got = !S.recipes.includes(r), T = S.tseen = S.tseen || {}, first = !T['ate:' + r]; T['ate:' + r] = 1;
  if (got) { S.recipes.push(r); (S.recipeSrc = S.recipeSrc || {})[r] = loc.n; }
  Object.values(S.eels).forEach(e => { add(e, 'hunger', 40); add(e, 'mood', 10); }); save(); return { got, first };
}
const shGive = n => { const G = homeData(); G.gift = G.gift || {}; G.gift[n] = (G.gift[n] || 0) + 1; save(); };
const shGift = n => ((S.home || {}).gift || {})[n] || 0;
/** 買過的紀念品和盆栽 → DECOR 的格式 */
function giftDecor() {
  const G = (S.home || {}).gift || {}, out = [];
  LOCS.forEach(l => { const s = souvAt(l); if (G[s.n]) out.push({ id: 'gf_' + s.n, ic: s.e, n: s.n, w: 'in', k: `這是在${l.n}買的紀念品,看到它就想起那一趟旅行。` }); });
  Object.keys(SH_POT).forEach(n => { if (G[n + '盆栽']) out.push({ id: 'gf_' + n + '盆栽', ic: FRIENDS[SH_POT[n][0]].e, n: n + '盆栽', w: 'in', k: SH_POT[n][2] }); });
  return out;
}
{ const f = placeDecor; placeDecor = function (...a) { giftDecor().forEach(d => { if (!DECOR.some(x => x.id === d.id)) DECOR.push(d); }); return f.apply(this, a); }; }
/** 只會執行一次的函式:視窗的關閉鈕連按兩下會呼叫兩次 */
const shOnce = f => { let d = 0; return () => { if (!d++) f && f(); }; };

/* ---------- 買東西 ---------- */
/** 付成功才 give();連按由 trBuy 擋 */
const shBuy = (o, give) => trBuy(o, shOnce(() => { SND.ok(); give(); }));
const shNames = L => L.length > 1 ? L.slice(0, -1).join('、') + '和' + L[L.length - 1] : L[0];
/** 吃東西的畫面;who 是請客的朋友 */
function shEat(r, loc, cb, who) {
  const R = RECIPES[r], a = shAte(r, loc), L = [(who ? who + '請客!' : '') + S.eels.a.name + '和' + S.eels.b.name + '一起吃' + R.n + ',吃得飽飽的!'];
  if (a.first) L.push(`${R.n}要用${shNames(Object.keys(R.need))}來做。`);
  if (a.got) L.push('得到食譜了!回家可以自己做做看。');
  SND.ok(); overlay('🍽️ ' + R.n, `<div class="sh-eat">${eelSVG('a', S.eels.a.outfit, 90)}<span>${ico(R.n)}</span>${eelSVG('b', S.eels.b.outfit, 90)}</div>${L.map(t => `<div class="row">${zh(t)}</div>`).join('')}`, shOnce(cb), '好吃!');
  say(L.join(''), 'guide');
}

/* ---------- 逛街頁籤 ---------- */
const SH_VB = { 頭: '24 -10 150 130', 臉: '52 70 120 100', 脖子: '30 120 140 110', 身體: '10 150 180 200' };      // 和 outfits.js 的 OUTFIT_VB 一樣(那一份在別人的函式裡面,拿不到)
let shTab = 'food';
const shRow = (pic, name, small, b, extra = '') => `<div class="sh-it"><div class="sh-pic">${pic}</div><div class="sh-tx"><b>${zh(name)}</b>${small.filter(Boolean).map(t => `<small>${zh(t)}</small>`).join('')}</div>${b || ''}${extra}</div>`;
const shBtn = (k, v, t, off) => `<button class="btn${off ? '' : ' go'}" data-${k}="${v}"${off ? ' disabled' : ''}>${zh(t)}</button>`;
/** 景點頁「🛍️ 逛街」的內容,放進 el */
function shopTab(loc, el) {
  const c = locCur(loc), jp = isJapanLoc(loc), V = {
    food: () => loc.recipes.filter(r => RECIPES[r]).map(r => {      // 食材清單:紅字是還缺的
      const R = RECIPES[r], need = Object.keys(R.need).map(k => { const lack = (S.inv[k] || 0) < R.need[k]; return `<span class="${lack ? 'no' : ''}">${ico(k)}${zh(`${k} ${S.inv[k] || 0}/${R.need[k]}${lack && (loc.loot || []).includes(k) ? '(這裡有)' : ''}`)}</span>`; }).join('');
      return shRow(ico(R.n), R.n + (madeDish(r) ? ' ✅' : ''), [gmTxt(foodPrice(r, loc), c), S.recipes.includes(r) ? '食譜拿到了' : '吃過就有食譜'], shBtn('r', r, '買來吃'), `<div class="sh-need"><small>${zh('自己做需要:')}</small>${need}</div>`);
    }).join('') || `<div class="sh-note">${zh('這裡還沒有在地料理')}</div>`,
    wear: () => wearAt(loc).map(n => { const own = S.outfits.includes(n); return shRow(`<svg viewBox="${SH_VB[OUTFIT[n][0]]}">${OUTFIT[n][1]}</svg>`, n, [gmTxt(wearPrice(n, loc), c), OUTFIT[n][0] === '身體' ? '穿在身上' : '戴在' + OUTFIT[n][0]], shBtn('w', n, own ? '已經有了' : '買', own)); }).join(''),
    souv: () => { const s = souvAt(loc), h = shGift(s.n); return shRow(s.e, s.n, [gmTxt(s.p, c), h ? `已經買了 ${h} 個` : ''], shBtn('s', 1, '買')) + `<div class="sh-note">${zh('買了以後,在「我的家」的佈置裡就能擺出來。')}</div>`; },
    seed: () => {
      const sd = seedAt(loc), pt = jp ? [] : shPots(loc), wd = shWild(loc);
      return (jp ? `<div class="sh-note">${zh('這裡不賣種子和盆栽。從日本帶植物和種子回台灣,要有日本開的植物檢疫證明書,還要申報。想種[ㄓㄨㄥˋ]的話,到小鎮找找看!')}</div>` : '') +
        sd.map(k => { const n = shSeedLeft(k), h = (S.seed || {})[k]; return shRow(ico(k), k + '的種子', [gmTxt(FM_COST.seed), `種[ㄓㄨㄥˋ]在農場的${ZONES.find(z => z.id === zoneOf(k)).n}`, (h ? `手上有 ${h} 包,` : '') + (n ? `今天還能買 ${n} 包` : '今天買完了,明天再來')], shBtn('k', k, '買', !n)); }).join('') +
        pt.map(n => { const h = shGift(n + '盆栽'); return shRow(face(SH_POT[n][0], 52), n + '盆栽', [gmTxt(SH_POT_G), h ? `已經買了 ${h} 盆` : '擺在家裡看花'], shBtn('p', n, '買')); }).join('') +
        wd.map(f => { const got = trOn() && (S.trip.plant || []).includes(f); return shRow(face(f, 52), FRIENDS[f].n, ['讓它留在原來的家,不帶走。' + (trOn() ? '送你一張植物卡,會收進日記。' : '')], trOn() ? shBtn('c', f, got ? '收好了' : '收下卡片', got) : ''); }).join('') ||
        `<div class="sh-note">${zh('這裡沒有種子攤。有些地方有名的作物,才會在當地賣種子。')}</div>`;
    }
  };
  const draw = () => {
    if (!el.isConnected) return; const y = el.scrollTop;
    el.innerHTML = `<div class="sh-tabs">${[['food', '🍱 美食'], ['wear', '👕 飾品'], ['souv', '🎁 紀念品'], ['seed', '🌱 種[ㄓㄨㄥˇ]子']].map(([k, t]) => `<button class="btn${k === shTab ? ' on' : ''}" data-t="${k}">${zh(t)}</button>`).join('')}</div>${V[shTab]()}`; el.scrollTop = y;
  };
  el.onclick = ev => {
    const b = ev.target.closest('button'); if (!b || b.disabled || !el.contains(b)) return; const d = b.dataset;
    if (d.t) { SND.pop(); shTab = d.t; draw(); el.scrollTop = 0; }
    else if (d.r) { const n = RECIPES[d.r].n; shBuy({ k: 'food', n: foodPrice(d.r, loc), c, x: n, label: n }, () => { shEat(d.r, loc); draw(); }); }
    else if (d.w) { if (S.outfits.includes(d.w)) return; shBuy({ k: 'wear', n: wearPrice(d.w, loc), c, x: d.w, label: d.w }, () => { if (!S.outfits.includes(d.w)) S.outfits.push(d.w); save(); toast(`買到${d.w}了!到「換裝」穿穿看`, 2600); draw(); }); }
    else if (d.s) { const s = souvAt(loc); shBuy({ k: 'souv', n: s.p, c, x: s.n, label: s.n }, () => { shGive(s.n); toast(`買到${s.n}了!`); draw(); }); }
    else if (d.k) { if (!shSeedLeft(d.k)) return draw(); shBuy({ k: 'seed', n: FM_COST.seed, c, x: d.k, label: d.k + '的種子' }, () => { const B = shSeeds(); B[d.k] = (B[d.k] || 0) + 1; fmSeed(d.k, 1); snAdd('farm', 'seed'); save(); toast(`買了一包${d.k}的種子`); draw(); }); }
    else if (d.p) { const n = d.p + '盆栽'; shBuy({ k: 'pot', n: SH_POT_G, c, x: n, label: n }, () => { shGive(n); toast(`買到${n}了!擺在家裡吧`, 2400); draw(); }); }
    else if (d.c) { trNote('plant', d.c); SND.ok(); toast(`收到${FRIENDS[d.c].n}的植物卡!`); draw(); }
  };
  draw();
}

/* ---------- 門票 ---------- */
/** 抵達時買門票:買了、不用買都是 cb(),不買是 no(),兩個只會呼叫一個、只呼叫一次 */
function gateBuy(loc, cb, no) {
  const t = ticketOf(loc), n = gatePrice(loc), st = trOn() && S.trip.stops.find(s => s.id === loc.id), a = areaOfLoc(loc), own = a && a.k === (S.settings || {}).live, u = CUR[t.c].u;
  if (!trOn() || own || (st && st.tk) || S.trip.tour && trFree('gate')) return cb();
  if (!n) { cb(); if (t.adult) { const m = `你不用買票。現實中大人要 ${t.adult} ${u}`; toast(m, 3000); say(m, 'guide'); } return; }      // 先換畫面再提示,不然會被清掉
  let end = 0; const fin = f => { if (!end++) f && f(); }, m = `你的門票 ${money(n, t.c)}(現實中要 ${t.kid} ${u})。現實中大人要 ${t.adult} ${u}`;
  const o = overlay('🎫 ' + loc.n, `<div class="sh-gate">${cardPic(loc, 150)}</div><div class="row">${zh(m)}</div>`, () => fin(no), '先不進去');
  o.querySelector('.pf').prepend(btn('🎫 買門票', 0, 0, () => {
    if (end) return;
    shBuy({ k: 'gate', n, c: t.c, x: loc.id, label: loc.n + '的門票' }, () => { if (end) return; (S.tick = S.tick || {})[loc.id] = gDay(); if (st) st.tk = 1; save(); o.remove(); fin(cb); });
  }, 'go'));
  say(m, 'guide');
}

/* ---------- 朋友請客 ---------- */
const SH_TREAT = .3;
/** 遇到老朋友以後,約三成請吃當地美食;同一位朋友、同一個景點一天一次。沒請就直接 cb() */
function treatTry(f, loc, cb) {
  if (!trOn() || !FRIENDS[f]) return cb();
  const T = shToday(); if (T.f.includes(f) || T.l.includes(loc.id) || Math.random() >= SH_TREAT) return cb();
  T.f.push(f); T.l.push(loc.id); const F = FRIENDS[f], L = loc.recipes.filter(r => RECIPES[r] && !S.recipes.includes(r));
  if (!L.length) { const it = pickLoot(loc, {}); invAdd(it); save(); return dialog([[F.e, F.n, '這裡的美食你都會做了,這個送你!', null]], () => { SND.ok(); toast(F.n + '送你:' + it, 2200); cb(); }); }
  const r = rand(L); trPay('food', 0, locCur(loc), RECIPES[r].n);      // 0 元也記一筆,日記才寫得出吃了什麼
  dialog([[F.e, F.n, '這個很好吃,我請你!', null]], () => shEat(r, loc, cb, F.n));
}
