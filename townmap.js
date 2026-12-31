'use strict';
/* ===== 小鎮骨架:小鎮地圖(鎮中心)、居民訂單、每日訪客心願、建設與佈置、隔天的變化、慶典 =====
   接在 wool.js、adv2.js 後面。循環:各場景收集食材 → 佈告欄交訂單 → 發展點數、建材、錢 → 升級建築、擺裝飾。
   town() 開 3D 小鎮，town(tab) 仍可直接開原有設施。
   規則(tmSupply、tmOrder、tmRoll…)不碰畫面,測試在 tools/town_test.js。沒有失敗:訂單可以免費換,沒做到的心願不扣東西。 */

/* ---------- 資料 ---------- */
const TM_DAILY = 8;      // 每天最多幾張訂單(車站蓋好再多 2 張):留一點給明天
const TM_MAXLV = 15, tmNeed = lv => 30 * Math.min(lv, 10);      // 第 lv 級升下一級要的發展點數
const TM_UP = [null, { twd: 60, wood: 4, lv: 2 }, { twd: 150, wood: 10, lv: 4 }];      // 建築 1→2、2→3 級:錢、建材、小鎮要幾級
// 房子:x、y 是地圖上的左上角(170×158)。fac = 要先拿到藍圖才能蓋的新設施。z = 別的街區(townbay.js 加進來的,不用藍圖,第一次蓋好當場開張)
const TM_BLD = {
  farm: { n: '農場', x: 10, y: 142, wall: '#ffe3a8', roof: '#d9663f', src: '農作物' },
  ranch: { n: '牧場', x: 190, y: 142, wall: '#e98a78', roof: '#8a4a3a', src: '蛋和奶' },
  factory: { n: '加工坊', x: 370, y: 142, wall: '#dfe6ee', roof: '#6f8aa8', src: '加工食品' },
  shop: { n: '雜貨舖', x: 550, y: 142, wall: '#fff0cf', roof: '#5aa86a', ud: '升級後每天可以多包 2 份包裹。', d: '每天可以包 7 份包裹。' },
  bank: { n: '銀行', x: 730, y: 142, wall: '#f4f0e6', roof: '#7a8fb8' },
  port: { n: '漁港', x: 6, y: 474, wall: '#e6f4fa', roof: '#3f86b8', src: '海產和鹽' },
  station: { n: '車站', x: 6, y: 310, wall: '#ffe9d0', roof: '#b8574a', fac: { twd: 40, wood: 3 }, d: '佈告欄多一格,每天可以多交 2 張訂單。' },
  florist: { n: '花店', x: 848, y: 310, wall: '#ffe4ee', roof: '#e07a9a', fac: { twd: 60, wood: 4 }, d: '每天送你一份免費的花圃或灌木叢。' },
  cafe: { n: '小餐館', x: 848, y: 474, wall: '#fff3dc', roof: '#c98a4a', fac: { twd: 80, wood: 6 }, d: '料理訂單多賺兩成,每天還能請居民喝一次茶。', src: '料理' }
};
const TM_OLD = ['farm', 'ranch', 'port', 'factory', 'shop', 'bank'];
const TM_BP = [[1, 'station'], [2, 'florist'], [4, 'cafe']];      // 完成第幾個訪客心願,拿到哪張藍圖
// 居民:lv = 小鎮幾級搬來;src = 會想要哪些東西;why = 想要的原因;st = [交幾張訂單後說, 故事]
const TM_RES = {
  rabbit: { n: '蹦蹦', sp: '台灣野兔', lv: 1, src: ['farm'], why: ['我想準備一桌好菜,請大家一起吃。', '新鮮的東西最棒了,我想多準備一些。', '我想把這些帶去給剛搬來的鄰居。'], st: [
    [2, ['我以前住在山坡的草叢裡,從來沒有鄰居。', '搬來小鎮以後,每天都有人跟我說早安,我好喜歡這裡!']],
    [5, ['你知道嗎?我們台灣野兔不太挖洞,白天就躲在草叢裡休息。', '所以小鎮的草地愈多,我就愈安心。']],
    [9, ['我的耳朵很大,遠遠的聲音都聽得到。', '昨天晚上,我聽見有人在練習唱歌。我不說是誰,不過牠唱得很好聽!']],
    [14, ['我決定了,我要在小鎮開一座小花園,讓每個人都能來坐坐。', '第一張椅子,就留給你。']]] },
  otter: { n: '滑滑', sp: '歐亞水獺', lv: 1, src: ['port'], why: ['今天想請朋友吃海鮮,幫我準備好嗎?', '我在練習煮湯,需要新鮮的材料。', '港口的味道最棒了,我想帶一些回家。'], st: [
    [2, ['嘩啦!我最喜歡從岸邊滑進水裡,所以大家叫我滑滑。', '小鎮有港口,我一看到就決定搬來了!']],
    [5, ['我潛水的時候,耳朵和鼻孔都會關起來,水就跑不進去。', '所以我潛水的時候沒有回答你,請不要介意喔!']],
    [9, ['我們水獺喜歡住在水很乾淨、又有很多食物的地方。', '所以我每天早上都會沿著岸邊撿垃圾。你要不要一起來?']],
    [14, ['我寫信給遠方的親戚,說這裡的水很乾淨,鄰居也很好。', '牠們回信說,真想來看看。這都是因為有你!']]] },
  blackBear: { n: '胖吉', sp: '台灣黑熊', lv: 1, src: ['ranch', 'made', 'dish'], why: ['我在研究新的點心,就差這些材料了。', '聞到香味,我就知道今天是做菜的好日子。', '我想辦一場小小的點心會。'], st: [
    [2, ['我胸口有一塊白白的 V 字,很像領巾吧?', '我的夢想是當點心師傅,所以搬來有農場的小鎮。']],
    [5, ['山上的青剛櫟結果的時候,我可以坐在樹上吃一整天。', '別看我胖胖的,我很會爬樹喔!']],
    [9, ['第一次烤蛋糕,我烤焦了三個。', '蹦蹦說焦的地方像巧克力,一口氣吃完了。有鄰居真好。']],
    [14, ['我終於做出自己滿意的蛋糕了!', '我把它取名叫做「小鎮蛋糕」,因為每一種材料,都是大家一起準備的。']]] },
  pangolin: { n: '捲捲', sp: '台灣穿山甲', lv: 2, src: ['farm', 'made'], why: ['蓋房子要有力氣,我想先準備一些吃的。', '我要請一起工作的朋友吃飯。', '工具箱旁邊放一點點心,工作會更順利。'], st: [
    [2, ['嚇一跳的時候,我會把身體捲成一顆球。', '你走過來要輕一點喔,不然我會滾走!']],
    [5, ['我的爪子很會挖土,所以小鎮的地基都是我幫忙挖的。', '你每次升級房子,我都會先去看看地面穩不穩。']],
    [9, ['我沒有牙齒,吃螞蟻和白蟻都是用長長的舌頭黏起來的。', '所以大家的木頭房子交給我,白蟻都不敢來!']],
    [14, ['以前遇到不認識的人,我都會捲起來。', '現在我在小鎮走路,已經很久沒有捲起來了。']]] },
  owl: { n: '咕咕', sp: '領角鴞', lv: 3, src: ['made', 'dish'], why: ['晚上看書會餓,我想準備一點宵夜。', '今晚是說故事時間,我想請聽故事的人吃東西。', '我在整理食譜,想親自嚐嚐看。'], st: [
    [2, ['呼,呼。晚安……啊,現在是白天嗎?', '我晚上才有精神,白天說話會有一點慢,請不要介意。']],
    [5, ['我頭上這兩撮不是耳朵,是羽毛,叫做角羽。', '真正的耳朵藏在臉旁邊的羽毛下面。']],
    [9, ['我飛的時候幾乎沒有聲音,因為羽毛的邊緣軟軟的。', '晚上如果覺得有風吹過,那可能是我在巡邏。']],
    [14, ['我把小鎮發生的事,一件一件寫進本子裡。', '第一頁寫的是:有一個人來了,然後小鎮的燈就亮了。']]] },
  leopardCat: { n: '阿石', sp: '石虎', lv: 4, src: ['port', 'ranch'], why: ['我走了很遠的路,想吃一頓好的。', '我想謝謝幫我帶路的朋友。', '冰箱空了,可以幫我補一些嗎?'], st: [
    [2, ['我不是家貓喔。你看,我的耳朵後面有白色的斑點,額頭上也有白色的直線。', '認得出來了嗎?我是石虎。']],
    [5, ['我以前住的地方,每天都要穿過一條大馬路,車子好快。', '小鎮的路大家都慢慢走,我很放心。']],
    [9, ['我喜歡住在有樹林、有草地、也有田的地方。', '所以看到你種樹,我就想,這裡一定很適合我。']],
    [14, ['我本來只打算住幾天。', '可是蹦蹦幫我留了椅子,胖吉幫我留了蛋糕……我想,這裡就是家了。']]] }
};
// 沒有朋友時的訪客(只是來玩,不會加進朋友名單)
const TM_GUEST = ['capybara', 'sikaDeer', 'macaque', 'redPanda', 'mandarin', 'cat'];
const TM_NOVISIT = new Set('pen cabbage turtle bambooViper cobra pitViper'.split(' '));      // 植物、海龜、毒蛇不當訪客;水裡的朋友(aq)也不會走路來
// 裝飾:p 價錢、wd 建材、lv 小鎮幾級可以買、w 在地圖上的寬
const TM_DECO = {
  flower: { n: '花圃', p: 10, lv: 1, w: 74 }, lamp: { n: '路燈', p: 15, lv: 1, w: 58 }, bench: { n: '長椅', p: 20, lv: 1, w: 84 },
  tree: { n: '果樹苗', p: 25, lv: 1, w: 92 }, hedge: { n: '灌木叢', p: 10, lv: 1, w: 78 }, mail: { n: '郵筒', p: 20, lv: 2, w: 54 },
  sign: { n: '路牌', p: 15, lv: 2, w: 60 }, fountain: { n: '噴水池', p: 80, wd: 3, lv: 3, w: 130 }, swing: { n: '鞦韆', p: 50, wd: 2, lv: 4, w: 100 },
  mill: { n: '風車', p: 70, wd: 3, lv: 5, w: 100 }, arch: { n: '花拱門', p: 90, wd: 3, lv: 6, w: 118 }, statue: { n: '花園鰻雕像', p: 120, wd: 5, lv: 7, w: 84 }
};
// 訪客送的限定紀念品:買不到,照順序送
const TM_SOUV = { s_mush: ['蘑菇小屋', '🍄'], s_kite: ['風箏', '🪁'], s_scope: ['望遠鏡', '🔭'], s_bike: ['腳踏車', '🚲'], s_tent: ['露營帳篷', '⛺'], s_duck: ['天鵝船', '🦢'], s_horse: ['旋轉木馬', '🎠'], s_wheel: ['摩天輪', '🎡'] };
Object.keys(TM_SOUV).forEach(k => { TM_DECO[k] = { n: TM_SOUV[k][0], em: TM_SOUV[k][1], lim: 1, w: 88 }; });
// 慶典:達成建設目標就舉辦,每種一次
const TM_FEST = [
  { id: 'lamp', n: '點燈晚會', how: '放 3 盞路燈', ok: T => tmCnt(T, 'lamp') >= 3, say: '路燈一盞一盞亮起來,晚上的小鎮變得好溫暖!' },
  { id: 'flower', n: '花季', how: '放 5 個花圃', ok: T => tmCnt(T, 'flower') >= 5, say: '小鎮開滿了花,蝴蝶和蜜蜂都飛來了!' },
  { id: 'home', n: '鄰居同樂會', how: '6 位居民都搬來', ok: T => tmResidents(T).length >= 6, say: '六位鄰居都到齊了,大家圍在一起吃點心、說故事!' },
  { id: 'open', n: '開張大慶典', how: '原本的 6 棟房子都升到 2 級', ok: T => TM_OLD.every(b => tmLv(T, b) >= 2), say: '每一棟房子都煥然一新,整條街都掛上彩帶!' },
  { id: 'new', n: '新街開幕', how: '車站、花店、小餐館都蓋好', ok: T => TM_BP.every(([, b]) => tmLv(T, b) >= 1), say: '新的街道開幕了,小鎮愈來愈熱鬧!' },
  { id: 'max', n: '煙火大會', how: '小鎮升到 10 級', ok: T => T.lv >= 10, say: '小鎮升到 10 級,變成熱鬧大鎮了!大家一起抬頭看煙火,謝謝你把這裡變得這麼美!' }
];
const TM_SUP = [['🎈', '是飄走的氣球!上面綁著一個小袋子'], ['🎁', '草叢裡有一個小禮物'], ['🐚', '是滑滑掉的貝殼!牠送你東西當謝禮'], ['🧺', '野餐籃裡留了一張「請自取」的卡片']];

/* ---------- 規則(不碰畫面) ---------- */
const tmToday = () => dayNum(gDay());
const tmLv = (T, b) => (T.b[b] || { lv: 0 }).lv;
const tmCnt = (T, id) => T.deco.filter(d => d.id === id).length;
const tmResidents = T => Object.keys(TM_RES).filter(r => TM_RES[r].lv <= T.lv);
const tmCap = T => TM_DAILY + (tmLv(T, 'station') ? 2 : 0), tmSlots = T => tmLv(T, 'station') ? 4 : 3;
function townData() {
  if (!S.town) {
    S.town = { pts: 0, lv: 1, wood: 0, b: {}, own: { flower: 1, lamp: 1, tree: 1 }, deco: [], fr: {}, st: {}, day: '', done: 0, ord: [], vis: null, wishes: 0, bp: [], met: {}, sv: 0, fest: {}, sup: null, tea: '', gift: '', nid: 1, intro: 0, tot: 0, home: [], bv: null, gymD: '', playD: '' };
    TM_OLD.forEach(b => { S.town.b[b] = { lv: 1 }; });
  }
  // eel-v212 以前的小鎮:沒有記過總共交幾張訂單,用居民友好度估算
  if (S.town.tot === undefined) Object.assign(S.town, { tot: Object.values(S.town.fr).reduce((a, n) => a + n, 0), home: [], bv: null, gymD: '', playD: '' });
  return S.town;
}
// 一種東西屬於哪個場景(訂單的加成、「去哪裡拿」都看它)
const tmSrc = (t, k) => t === 'dish' ? 'cafe' : FACTORY[k] ? 'factory' : KIND[k] === 'plant' ? 'farm' : KIND[k] === 'sea' ? 'port' : 'ranch';
const tmHave = q => q.t === 'dish' ? S.dishes[q.k] || 0 : q.t === 'see' ? tmCnt(S.town, q.k) : S.inv[q.k] || 0;
// 農場種得出來:手上有、有種子、正在種,或還沒領的見面禮(蔥)。加工坊送的小麥要先去加工坊拿,不算農場的
const tmGrow = k => (S.inv[k] || 0) > 0 || ((S.seed || {})[k] || 0) > 0 || !!(S.farm && S.farm.plots.some(p => p && p.k === k)) || (k === '蔥' && !S.farm);
// 一直都拿得到的東西(不看手上有幾個):港口的、種得出來的、牧場有在產的。S.farm 等是 null 時還沒領見面禮,見面禮也算
function tmRenew(k) {
  if (['虱目魚', '蚵仔', '蝦', '海帶', '魷魚', '鹽'].includes(k)) return true;
  if (KIND[k] === 'plant') return tmGrow(k) || (k === '小麥' && !S.factory);
  const an = S.ranch2 ? S.ranch2.animals : null, hen = sp => an && an.some(a => a.sp === sp && a.sx === 'f' && isMature(a));
  if (k === '雞蛋') return !an || hen('chicken');
  if (k === '鴨蛋') return !!hen('duck');
  return !!an && an.some(a => SPS[a.sp].milk === k && a.milk);
}
// n 個 k 拿不拿得到(加工食品和料理一路往回看原料)
function tmSupply(t, k, n) {
  if (t === 'dish') { if ((S.dishes[k] || 0) >= n) return true; const r = S.recipes.find(x => RECIPES[x] && RECIPES[x].n === k); return !!r && Object.entries(RECIPES[r].need).every(([x, q]) => tmSupply('item', x, q * n)); }
  const h = S.inv[k] || 0; if (h >= n || tmRenew(k)) return true;
  return !!FACTORY[k] && Object.entries(FACTORY[k].need).every(([x, q]) => tmSupply('item', x, q * Math.ceil((n - h) / FACTORY_YIELD)));
}
const tmVeg = k => KIND[k] === 'plant' || !!(FACTORY[k] && Object.keys(FACTORY[k].need).every(tmVeg));
const tmDishes = veg => S.recipes.filter(r => RECIPES[r] && Object.keys(RECIPES[r].need).every(x => veg ? tmVeg(x) : !/肉/.test(x))).map(r => RECIPES[r].n);      // 不拿肉類料理當訂單:客人都是動物
// 某個來源現在能點的東西 [種類, 名稱, 幾個]
function tmPool(src, veg) {
  const L = { farm: () => PLANTS.filter(tmGrow).map(k => ['item', k, rnd(2, 3)]), port: () => ['虱目魚', '蚵仔', '蝦', '海帶', '魷魚', '鹽'].map(k => ['item', k, k === '鹽' || k === '魷魚' ? 2 : rnd(2, 3)]),
    ranch: () => ['雞蛋', '鴨蛋', '牛奶', '羊奶'].map(k => ['item', k, 1]), made: () => Object.keys(FACTORY).filter(k => !veg || tmVeg(k)).map(k => ['item', k, rnd(1, 2)]), dish: () => tmDishes(veg).map(k => ['dish', k, 1]) }[src]();
  return L.filter(([t, k, n]) => tmSupply(t, k, n));
}
const tmPrice = (t, k) => t === 'dish' ? 12 : sellPrice(k) || 3;
// 訂單:比直接賣掉多賺一倍以上,所以做訂單永遠比較划算
function tmOrder(T, who) {
  const R = TM_RES[who], pools = shuffle(R.src).map(s => tmPool(s)).filter(p => p.length), need = [];
  const pick = p => { const q = rand(p.filter(x => !need.some(y => y.k === x[1]))); if (q) need.push({ t: q[0], k: q[1], n: q[2] }); };
  pick(pools[0] || tmPool('port'));
  if (T.lv >= 2 && Math.random() < .4) pick(rand(pools.length ? pools : [tmPool('port')]) || []);
  const val = need.reduce((a, q) => a + tmPrice(q.t, q.k) * q.n, 0), hard = need.some(q => q.t === 'dish' || FACTORY[q.k]);
  return { id: T.nid++, who, need, why: rnd(0, R.why.length - 1), coin: Math.round(val * 2.5) + 5, pts: 8 + need.length * 3 + (hard ? 4 : 0), wood: hard ? 2 : 1 };
}
// 補滿佈告欄:今天的額度(已交+還掛著)用完就不再補;同一位居民不重複掛
function tmFill(T) {
  while (T.ord.length < tmSlots(T) && T.done + T.ord.length < tmCap(T)) {
    const free = tmResidents(T).filter(r => !T.ord.some(o => o.who === r)); if (!free.length) break;
    T.ord.push(tmOrder(T, rand(free)));
  }
}
// 房子等級的加成:每升 1 級,那個場景的東西多一成;小餐館讓料理多兩成
function tmCoin(T, o) {
  const b = Math.max(...o.need.map(q => { const s = tmSrc(q.t, q.k); return s === 'cafe' ? (tmLv(T, 'cafe') ? .1 + .1 * tmLv(T, 'cafe') : 0) : .1 * (tmLv(T, s) - 1); }));
  return Math.round(o.coin * (1 + b + (o.wr ? WR_BONUS : 0)));      // wr = 在雜貨舖包好了(grocer.js)
}
const tmReady = o => !!o.wr || o.need.every(q => tmHave(q) >= q.n);
function tmTake(need) {
  need.forEach(q => {
    if (q.t === 'dish') for (let i = 0; i < q.n; i++) { dishEat(q.k); S.dishes[q.k]--; }
    else if (q.t === 'item') { invAdd(q.k, -q.n); if (!S.inv[q.k]) delete S.inv[q.k]; }
  });
}
function tmPts(T, n) { let up = 0; if (T.lv < TM_MAXLV) T.pts += n; while (T.lv < TM_MAXLV && T.pts >= tmNeed(T.lv)) { T.pts -= tmNeed(T.lv); T.lv++; T.wood += 3; up++; } if (T.lv >= TM_MAXLV) T.pts = 0; return up; }
// 交訂單:先把訂單拿掉再給獎勵,連點兩下也不會拿兩次
function tmDeliver(id) {
  const T = townData(), i = T.ord.findIndex(o => o.id === id), o = T.ord[i]; if (!o || !tmReady(o)) return null;
  T.ord.splice(i, 1); if (!o.wr) tmTake(o.need); T.done++; T.tot++;      // 包好的訂單,材料已經放進包裹了
  const coin = tmCoin(T, o), net = earn(coin, 'twd', '小鎮訂單'); T.wood += o.wood; T.fr[o.who] = (T.fr[o.who] || 0) + 1;
  const up = tmPts(T, o.pts); const th = wrThanks(o); tmFill(T); save(); return { o, coin, net, up, th };
}
function tmVisitors() {
  const f = uniqFriends().filter(x => !TM_RES[x] && !FRIENDS[x].plant && FRIEND_GROUP[x] !== 'aq' && !TM_NOVISIT.has(x) && !(S.town && S.town.home.includes(x)));      // 住在公寓的不用再當訪客
  return f.length ? f : TM_GUEST.filter(x => FRIENDS[x]);
}
function tmWish(T) {
  const see = Object.keys(TM_DECO).filter(d => !TM_DECO[d].lim && TM_DECO[d].lv <= T.lv && !tmCnt(T, d)).map(k => ({ t: 'see', k, n: 1 }));
  const easy = see.filter(q => TM_DECO[q.k].p <= 20);      // 第一個心願:便宜的裝飾,新存檔交一張訂單就買得起
  if (!T.wishes && easy.length) return rand(easy);
  if (see.length && Math.random() < .35) return rand(see);
  const item = p => p.map(([t, k, n]) => ({ t, k, n })), ps = [item(tmPool('dish', 1)), item(tmPool('made', 1)), item(tmPool('farm', 1))].filter(p => p.length);      // 訪客什麼動物都有:只要植物做的東西,就不會點到自己的同類
  return ps.length ? rand(rand(ps)) : see.length ? rand(see) : { t: 'item', k: '鹽', n: 2 };
}
const TM_SUPXY = [[250, 330], [620, 330], [210, 610], [760, 620], [440, 640], [330, 560]];
// 換日:新訪客、蓋好的房子開張、今天的訂單額度和小驚喜。回傳小鎮日報的消息;沒玩的日子不會少東西
function tmRoll(T) {
  const d = gDay(), n = dayNum(d); if (T.day === d) return null;
  const news = [], last = T.vis && T.vis.f, c = tmVisitors(), fresh = c.filter(f => !T.met[f] && f !== last), any = c.filter(f => f !== last);
  Object.keys(T.b).forEach(b => { const B = T.b[b]; if (B.up && B.up <= n) { B.lv++; delete B.up; news.push(['🎊', B.lv === 1 ? TM_BLD[b].n + '蓋好了,今天開張!' : TM_BLD[b].n + '升級完成,今天重新開張!']); } });
  const grown = T.deco.filter(x => x.id === 'tree' && n - x.d === 2).length; if (grown) news.push(['🍎', '你種的果樹結果了,快去摘!']);
  else if (T.deco.some(x => x.id === 'tree' && n - x.d === 1)) news.push(['🌱', '果樹苗長高了,明天可能就會結果!']);
  if (T.home.length && T.lv < TM_MAXLV) { if (tmPts(T, T.home.length)) tmLvPend = 1; news.push(['🏠', `公寓的 ${T.home.length} 位住客讓小鎮更熱鬧,發展點數加 ${T.home.length}。`]); }
  const f = rand(fresh.length ? fresh : any.length ? any : c);
  T.vis = { f, w: tmWish(T), ok: 0 }; T.day = d; T.done = 0; T.sup = { i: rnd(0, TM_SUP.length - 1), p: rnd(0, TM_SUPXY.length - 1), got: 0 };
  tmFill(T); news.push(['🚉', FRIENDS[f].n + '來小鎮玩,牠有一個小小的心願。']); save(); return news;
}
function tmVisLoc(f) { const l = LOCS.find(x => (x.friends || []).includes(f)); return l ? l.n : ''; }
// 完成訪客心願:紀念品照順序送,送完改送建材;到了指定次數再給藍圖
function tmGrant() {
  const T = townData(), V = T.vis; if (!V || V.ok || tmHave(V.w) < V.w.n) return null;
  V.ok = 1; tmTake([V.w]); T.wishes++; T.met[V.f] = gDay();
  const sv = Object.keys(TM_SOUV)[T.sv], bp = (TM_BP.find(x => x[0] === T.wishes) || [])[1];
  if (sv) { T.sv++; T.own[sv] = (T.own[sv] || 0) + 1; } T.wood += sv ? 2 : 5; if (bp && !T.bp.includes(bp)) T.bp.push(bp);
  const net = earn(30, 'twd', '訪客的謝禮'), up = tmPts(T, 25); save(); return { sv, bp, net, up };
}
let tmLvPend = 0;      // 不在地圖上時升級了(換日、健身房、遊戲場):回到地圖再說
const tmCost = (T, b) => tmLv(T, b) ? (TM_BLD[b].up || TM_UP)[tmLv(T, b)] : TM_BLD[b].fac;
// 能不能動工:'' = 可以,不然是原因
function tmWhy(T, b) {
  const c = tmCost(T, b); if (T.b[b] && T.b[b].up) return '正在施工,明天就會開張'; if (!c) return '已經是最高級了';
  if (!tmLv(T, b) && !TM_BLD[b].z && !T.bp.includes(b)) return '完成訪客的心願,就會拿到藍圖';
  if (c.lv > T.lv) return '小鎮 ' + c.lv + ' 級才能動工';
  if (c.tot > T.tot) return `再交 ${c.tot - T.tot} 張訂單才能動工`; if (c.wish > T.wishes) return `再完成 ${c.wish - T.wishes} 個訪客心願才能動工`;
  if (T.wood < c.wood) return '建材不夠,交訂單就能拿到'; if (wallet().twd < c.twd) return '錢不夠,交訂單就能賺到'; return '';
}
function tmBuild(b) { const T = townData(), c = tmCost(T, b); if (tmWhy(T, b) || !spend(c.twd)) return false; T.wood -= c.wood; const B = T.b[b] = T.b[b] || { lv: 0 }; if (TM_BLD[b].z && !B.lv) B.lv = 1; else B.up = tmToday() + 1; save(); return true; }
function tmBuy(id) {
  const T = townData(), D = TM_DECO[id]; if (D.lim || D.lv > T.lv || T.wood < (D.wd || 0) || !spend(D.p)) return false;
  T.wood -= D.wd || 0; T.own[id] = (T.own[id] || 0) + 1; save(); return true;
}
const tmTree = d => Math.max(0, Math.min(2, tmToday() - d.d)), tmFruit = d => d.id === 'tree' && tmTree(d) >= 2 && d.p !== gDay();

/* ---------- 圖(SVG;之後有正式的圖再換) ---------- */
const TM_O = 'stroke="#4a3826" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const tmWin = (x, y, w = 15) => `<rect class="tw" x="${x}" y="${y}" width="${w}" height="${w}" rx="3" ${TM_O}/><path d="M${x + w / 2} ${y} v${w} M${x} ${y + w / 2} h${w}" stroke="#4a3826" stroke-width="1.6"/>`;
const tmFl = (x, y, c) => `<path d="M${x} ${y} v-8" stroke="#4d8a2e" stroke-width="2.5"/><circle cx="${x}" cy="${y - 11}" r="4.5" fill="${c}" stroke="#4a3826" stroke-width="1.5"/><circle cx="${x}" cy="${y - 11}" r="1.6" fill="#ffd54f"/>`;
const tmT = (x, y, s, t) => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle">${t}</text>`;
const TM_X = {      // 每種房子自己的樣子(畫在房子前面);l = 等級
  farm: l => `<path d="M4 124 q10-14 20 0 q10-14 20 0" fill="#8a5a2a" ${TM_O}/>${tmT(11, 114, 18, '🥬')}${tmT(36, 114, 18, '🥕')}${l > 1 ? tmT(152, 122, 26, '🌾') : ''}${l > 2 ? tmT(16, 88, 24, '🌻') : ''}`,
  ranch: l => `<path d="M2 108 H46 M2 118 H46 M8 100 V126 M24 100 V126 M40 100 V126" fill="none" stroke="#c79a66" stroke-width="5" stroke-linecap="round"/>${tmT(24, 104, 26, '🐔')}${l > 1 ? tmT(150, 122, 32, '🐄') : ''}${l > 2 ? tmT(8, 74, 20, '🐑') : ''}`,
  factory: l => `<rect x="112" y="4" width="13" height="34" fill="#b86a5a" ${TM_O}/><circle class="tsmoke" cx="119" cy="-2" r="7" fill="#fff" opacity=".85"/>${tmT(28, 122, 30, '⚙️')}${l > 1 ? tmT(152, 122, 28, '📦') : ''}`,
  shop: l => `<path d="M38 74 H132 L138 90 H32Z" fill="#fff" ${TM_O}/><path d="M50 74 L46 90 H60 L62 74Z M76 74 L74 90 H90 L89 74Z M104 74 L106 90 H120 L117 74Z" fill="#e5605a"/>${tmT(24, 122, 28, '🧺')}${l > 1 ? tmT(152, 122, 28, '🧸') : ''}`,
  bank: l => `<path d="M46 122 V74 M62 122 V74 M108 122 V74 M124 122 V74" stroke="#fff" stroke-width="8"/><path d="M46 122 V74 M62 122 V74 M108 122 V74 M124 122 V74" stroke="#8a93a8" stroke-width="2"/>${tmT(85, 62, 22, '🪙')}${l > 1 ? tmT(152, 122, 28, '🐷') : ''}`,
  port: l => `<path d="M0 126 q12-8 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t26 0 V136 H0Z" fill="#5fb6dc"/>${tmT(24, 122, 32, '⛵')}<path d="M144 122 L148 72 H160 L164 122Z" fill="#fff" ${TM_O}/><path d="M146 98 H162 L163 110 H145Z" fill="#e5605a"/><rect class="tw" x="147" y="60" width="14" height="12" ${TM_O}/>${l > 1 ? tmT(60, 124, 20, '🦀') : ''}`,
  station: l => `<circle cx="85" cy="58" r="10" fill="#fff" ${TM_O}/><path d="M85 58 V51 M85 58 H90" stroke="#4a3826" stroke-width="2"/><path d="M0 125 H170" stroke="#8a6a4a" stroke-width="5"/>${tmT(28, 122, 36, '🚂')}${tmT(146, 122, 28, '🧳')}`,
  florist: l => `${[14, 26, 38].map((x, i) => tmFl(x, 122, ['#ff8aa8', '#ffd54f', '#c58af0'][i])).join('')}${[136, 148, 160].map((x, i) => tmFl(x, 122, ['#ff9d5c', '#ff8aa8', '#fff'][i])).join('')}${tmT(85, 64, 22, '💐')}`,
  cafe: l => `${tmT(85, 64, 22, '☕')}<ellipse cx="24" cy="108" rx="18" ry="5" fill="#fff" ${TM_O}/><path d="M24 112 V124" ${TM_O}/>${tmT(24, 106, 18, '🍰')}${tmT(150, 122, 26, '🪑')}`
};
function tmHouse(b, lv) {
  if (TM_BLD[b].svg) return TM_BLD[b].svg(lv);
  const B = TM_BLD[b], t = lv >= 2 ? 48 : 70, a = lv >= 2 ? 36 : 44, z = 170 - a, p = lv >= 2 ? 10 : 34;
  return `<svg viewBox="-4 -14 178 150" width="178" height="150">
    ${lv >= 3 ? `<rect x="126" y="44" width="26" height="80" fill="${B.wall}" ${TM_O}/><path d="M120 46 L139 14 L158 46Z" fill="${B.roof}" ${TM_O}/><path d="M139 14 V-6" ${TM_O}/><path class="tflag" d="M139 -6 L156 0 L139 6Z" fill="#ffd54f" ${TM_O}/>${tmWin(132, 56, 14)}` : ''}
    <rect x="${a}" y="${t}" width="${z - a}" height="${124 - t}" rx="4" fill="${B.wall}" ${TM_O}/>
    <path d="M${a - 9} ${t + 4} L85 ${p} L${z + 9} ${t + 4}Z" fill="${B.roof}" ${TM_O}/>
    ${lv >= 2 ? tmWin(a + 8, 58) + tmWin(z - 23, 58) : ''}${tmWin(a + 7, 96)}${tmWin(z - 22, 96)}
    <path d="M75 124 V100 a10 10 0 0 1 20 0 V124Z" fill="#a8743c" ${TM_O}/><circle cx="91" cy="112" r="1.8" fill="#ffd54f"/>
    ${lv >= 3 ? `<path d="M${a - 6} ${t + 8} Q85 ${t + 24} ${z + 6} ${t + 8}" fill="none" stroke="#4a3826" stroke-width="1.6"/>${[0, 1, 2, 3, 4].map(i => `<circle class="tbulb" cx="${a + 8 + i * (z - a - 16) / 4}" cy="${t + 13 + [0, 3, 4, 3, 0][i]}" r="3.6" fill="${['#ff8aa8', '#ffd54f', '#8ad0f0'][i % 3]}"/>`).join('')}` : ''}
    ${TM_X[b](lv)}</svg>`;
}
const tmLot = (bp, up) => `<svg viewBox="-4 -14 178 150" width="178" height="150"><ellipse cx="85" cy="112" rx="70" ry="18" fill="#c9a878" ${TM_O}/>${up
  ? `<path d="M44 118 V40 M126 118 V40 M44 48 H126 M44 80 H126 M44 80 L126 48" fill="none" stroke="#c79a66" stroke-width="6" stroke-linecap="round"/>${tmT(85, 114, 40, '🚧')}${tmT(60, 72, 24, '🔨')}`
  : `<path d="M85 116 V78" stroke="#8a5a2a" stroke-width="6"/><rect x="52" y="44" width="66" height="38" rx="6" fill="#fff3d0" ${TM_O}/>${tmT(85, 73, 26, bp ? '📐' : '❔')}`}</svg>`;
const TM_SVG = {
  flower: () => `<path d="M8 92 q32 12 64 0 l-4-14 H12Z" fill="#a8743c" ${TM_O}/>${[18, 30, 42, 54, 64].map((x, i) => tmFl(x, 80 - (i % 2) * 6, ['#ff8aa8', '#ffd54f', '#fff', '#c58af0', '#ff9d5c'][i])).join('')}`,
  lamp: () => `<circle class="tglow" cx="40" cy="22" r="22" fill="#ffe27a" opacity="0"/><path d="M40 94 V34" stroke="#5b6a7a" stroke-width="6" stroke-linecap="round"/><path d="M28 95 H52" stroke="#5b6a7a" stroke-width="7" stroke-linecap="round"/><path class="tw" d="M29 14 H51 L47 34 H33Z" ${TM_O}/><path d="M25 14 L40 3 L55 14Z" fill="#5b6a7a" ${TM_O}/>`,
  bench: () => `<path d="M12 94 V74 M68 94 V74" stroke="#5b6a7a" stroke-width="6" stroke-linecap="round"/><rect x="6" y="66" width="68" height="10" rx="4" fill="#d99a5a" ${TM_O}/><rect x="8" y="46" width="64" height="12" rx="4" fill="#e8b070" ${TM_O}/>`,
  hedge: () => `<path d="M8 94 q-8-16 6-24 q2-18 20-14 q14-10 24 4 q18 2 14 20 q6 8-2 14Z" fill="#6fb04a" ${TM_O}/><path d="M24 74 q5-5 10 0 M46 70 q5-5 10 0 M36 86 q5-5 10 0" fill="none" stroke="#4d8a2e" stroke-width="2.5"/>`,
  mail: () => `<rect x="24" y="24" width="32" height="70" rx="9" fill="#e5605a" ${TM_O}/><rect x="30" y="38" width="20" height="5" rx="2" fill="#4a3826"/><rect x="30" y="52" width="20" height="14" rx="2" fill="#fff" ${TM_O}/>`,
  sign: () => `<path d="M40 95 V20" stroke="#8a5a2a" stroke-width="7" stroke-linecap="round"/><path d="M16 26 H60 L70 35 L60 44 H16Z" fill="#ffe3a8" ${TM_O}/><path d="M64 52 H22 L12 61 L22 70 H64Z" fill="#c4e8b0" ${TM_O}/>`,
  fountain: () => `<ellipse cx="40" cy="82" rx="38" ry="14" fill="#d8dee6" ${TM_O}/><ellipse cx="40" cy="79" rx="31" ry="9" fill="#7fd0f0"/><path d="M36 78 V48 H44 V78Z" fill="#d8dee6" ${TM_O}/><ellipse cx="40" cy="48" rx="17" ry="5" fill="#eef3f8" ${TM_O}/><g class="tfall" fill="none" stroke="#9adcf5" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="7 6"><path d="M40 44 Q40 22 26 34 Q18 44 18 76"/><path d="M40 44 Q40 22 54 34 Q62 44 62 76"/><path d="M40 44 V20"/></g>`,
  swing: () => `<path d="M12 95 L24 14 L34 95 M46 95 L56 14 L68 95 M22 16 H58" fill="none" stroke="#c79a66" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><g class="tswing"><path d="M34 17 V68 M46 17 V68" stroke="#4a3826" stroke-width="2"/><rect x="29" y="66" width="22" height="7" rx="3" fill="#e5605a" ${TM_O}/></g>`,
  mill: () => `<path d="M26 95 L32 38 H48 L54 95Z" fill="#fff0cf" ${TM_O}/><path d="M29 40 L40 24 L51 40Z" fill="#d9663f" ${TM_O}/><path d="M35 95 V80 a5 5 0 0 1 10 0 V95Z" fill="#a8743c" ${TM_O}/><g class="tmill">${[0, 90, 180, 270].map(a => `<path transform="rotate(${a} 40 42)" d="M40 42 L36 12 H46Z" fill="#fff" ${TM_O}/>`).join('')}</g><circle cx="40" cy="42" r="4" fill="#ffd54f" ${TM_O}/>`,
  arch: () => `<path d="M14 95 V46 a26 30 0 0 1 52 0 V95" fill="none" stroke="#6fb04a" stroke-width="11" stroke-linecap="round"/>${[[14, 86], [13, 66], [15, 44], [25, 24], [40, 16], [55, 24], [65, 44], [67, 66], [66, 86]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="6" fill="${['#ff8aa8', '#fff', '#ffd54f'][i % 3]}" stroke="#4a3826" stroke-width="1.5"/>`).join('')}`,
  statue: () => `<rect x="16" y="78" width="48" height="17" rx="4" fill="#d8dee6" ${TM_O}/><path d="M32 78 V34 a14 14 0 0 1 28 0 q0 6-8 6 q-4 0-4 6 V78Z" fill="#ff9d3c" ${TM_O}/><path d="M32 46 H48 M32 58 H48 M32 70 H48" stroke="#fff" stroke-width="6"/><circle cx="50" cy="30" r="3" fill="#33241a"/>`,
  tree: d => { const s = d ? tmTree(d) : 0; return s === 0 ? `<path d="M40 94 V66" stroke="#8a5a2a" stroke-width="4" stroke-linecap="round"/><path d="M40 72 q-16-2-16-14 q14 0 16 14 q2-16 18-16 q0 14-18 16" fill="#8fcf6a" ${TM_O}/>`
    : `<path d="M34 95 L37 56 H45 L48 95Z" fill="#a8743c" ${TM_O}/><circle cx="41" cy="${s < 2 ? 50 : 40}" r="${s < 2 ? 21 : 33}" fill="#6fb04a" ${TM_O}/>${s === 2 && (!d || tmFruit(d)) ? [[26, 34], [44, 24], [58, 42], [38, 52]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.5" fill="#e5473f" ${TM_O}/>`).join('') : ''}`; }
};
const tmDecoSVG = (id, d, w = TM_DECO[id].w) => `<svg viewBox="0 0 80 100" width="${w}" height="${w * 1.25}">${TM_SVG[id] ? TM_SVG[id](d) : `<ellipse cx="40" cy="90" rx="34" ry="8" fill="#c79a66" ${TM_O}/><text x="40" y="80" font-size="58" text-anchor="middle">${TM_DECO[id].em}</text>`}</svg>`;
function tmGround(ph) {
  const N = ph === 'night', sky = { morning: ['#ffe3c8', '#bfe8f5'], day: ['#8fd3f5', '#dff4fb'], dusk: ['#f7a87a', '#ffd9a8'], night: ['#1f2f5f', '#4a6a9a'] }[ph], g = N ? ['#4f7f5a', '#3f6b4c', '#6a7f70', '#a89878'] : ['#a8d878', '#8cc864', '#c4e69a', '#f0dcb0'];
  return `<svg class="tbg" viewBox="0 0 1024 768" width="1024" height="768"><defs><linearGradient id="tsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>
    <rect width="1024" height="768" fill="url(#tsky)"/>${N ? [[60, 90], [230, 118], [420, 96], [610, 120], [850, 126], [960, 150], [520, 108]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#fff"/>`).join('') : ''}
    <path d="M0 210 Q160 120 330 200 T680 190 T1024 200 V768 H0Z" fill="${g[2]}"/><path d="M0 262 Q260 226 512 250 T1024 246 V768 H0Z" fill="${g[0]}"/>
    <path d="M0 560 Q90 548 150 600 Q196 650 170 768 H0Z" fill="${N ? '#2f5f8a' : '#7fcdea'}"/><path d="M0 560 Q90 548 150 600 Q196 650 170 768" fill="none" stroke="${g[3]}" stroke-width="14"/>
    <g fill="none" stroke="${g[3]}" stroke-width="30" stroke-linecap="round"><path d="M95 296 Q200 330 330 400 M275 296 Q330 340 390 380 M455 296 L470 370 M635 296 Q610 340 590 380 M815 296 Q740 340 680 400 M150 440 Q200 460 230 470 M150 590 Q210 580 280 550 M870 440 L790 470 M870 600 Q800 590 740 550"/></g>
    <ellipse cx="512" cy="482" rx="312" ry="138" fill="${g[3]}"/><ellipse cx="512" cy="482" rx="268" ry="112" fill="none" stroke="${N ? '#938568' : '#e0c690'}" stroke-width="5" stroke-dasharray="26 16"/><ellipse cx="512" cy="482" rx="190" ry="76" fill="none" stroke="${N ? '#938568' : '#e0c690'}" stroke-width="5" stroke-dasharray="20 14"/></svg>`;
}

/* ---------- 地圖畫面 ---------- */
const tmWords = q => q.t === 'see' ? '看看' + TM_DECO[q.k].n : q.k + (q.n > 1 ? ' ' + q.n + ' 個' : '');
const tmPic = (q, px) => `<span class="tpic" style="font-size:${px}px">${q.t === 'see' ? tmDecoSVG(q.k, null, px) : ico(q.k)}</span>`;
let TMQ = [];      // 排隊要說的事(升級、故事、慶典):一件說完再說下一件
function tmPump() { if (!document.getElementById('tmap')) { TMQ = []; return; } const f = TMQ.shift(); if (f) f(tmPump); }
function tmFestCheck(T) { const F = TM_FEST.find(f => !T.fest[f.id] && f.ok(T)); if (!F) return; T.fest[F.id] = gDay(); T.wood += 5; F.net = earn(50, 'twd', F.n); save(); TMQ.push(next => tmFestShow(F, next)); }
function tmAfter(up, who) {      // 交完訂單、完成心願之後:升級、居民故事、慶典
  const T = townData(); if (up) TMQ.push(next => tmLvShow(T.lv, next));
  if (who) { const R = TM_RES[who], i = T.st[who] || 0, s = R.st[i]; if (s && (T.fr[who] || 0) >= s[0]) { T.st[who] = i + 1; save(); TMQ.push(next => tmStory(who, i, next)); } }
  tmFestCheck(T);
}
// 朋友站的位置:試 12 個地方,選離大家最遠的,才不會擠成一團。L = 其他人的 [x, y];上下看起來比較近,所以加倍算
function tmRoom(mk, L) { let b = null, m = -1; for (let i = 0; i < 12; i++) { const p = mk(), d = Math.min(1e6, ...L.map(q => (q[0] - p[0]) ** 2 + ((q[1] - p[1]) * 1.6) ** 2)); if (d > m) { m = d; b = p; } } return b; }
// 腳貼地:圖檔下面有留白(矮矮的動物留得多),量一次最低的地方,往下移到影子上。游泳的不用
const TM_FOOT = {};
function tmFoot(el) {
  const im = el.querySelector('.fface>img'); if (!im || el.classList.contains('swim')) return;
  const go = () => { let f = TM_FOOT[im.src]; if (f == null) { f = 0; try { const c = document.createElement('canvas'), g = c.getContext('2d'), n = 48; c.width = c.height = n; g.drawImage(im, 0, 0, n, n); const d = g.getImageData(0, 0, n, n).data; let y = n - 1; while (y > n / 2 && !d.subarray(y * n * 4, (y + 1) * n * 4).some((v, i) => i % 4 === 3 && v > 60)) y--; f = Math.round((n - 1 - y) / n * 100); } catch (e) { } TM_FOOT[im.src] = f; } if (f) im.style.transform = `translateY(${f}%)`; };
  if (im.complete && im.naturalWidth) go(); else im.addEventListener('load', go, { once: true });
}
function tmStory(who, i, next) { const R = TM_RES[who]; dialog(R.st[i][1].map(t => [face(who, 130), R.n, t]), next); }
function tmLvShow(lv, next) {
  const mv = Object.values(TM_RES).filter(r => r.lv === lv), dc = Object.values(TM_DECO).filter(d => !d.lim && d.lv === lv), up = TM_UP.findIndex(u => u && u.lv === lv);
  const L = [...mv.map(r => '🏡 ' + r.sp + r.n + '搬來小鎮了!'), ...dc.map(d => '🌷 可以買新的裝飾:' + d.n), ...(up > 0 ? ['🔨 房子可以升到 ' + (up + 1) + ' 級了'] : []), ...tmAreaNews(lv).map(([e, t]) => e + ' ' + t), '🪵 得到 3 份建材'];
  SND.ok(); overlay('小鎮升到 ' + lv + ' 級!', `<div style="text-align:center;font-size:70px">🎉</div>` + L.map(t => `<div class="row">${zh(t)}</div>`).join(''), next, '太棒了');
  say('小鎮升到' + lv + '級了!', 'guide');
}
function tmFestShow(F, next) {
  const m = document.getElementById('tmap'); if (m) m.classList.add('fest'); tmFireworks(true);
  setTimeout(() => { overlay('🎆 ' + F.n, `<div style="text-align:center">${tmResidents(townData()).map(r => face(r, 70)).join(' ')}</div><div class="row">${zh(F.say)}</div><div class="row">${zh(`得到 ${F.net} 元和 5 份建材!今天整天,小鎮都會掛著彩帶。`)}</div>`, next, '好開心'); say(F.say, 'guide'); }, 1500);
}
// big = 慶典:壓軸煙火加遠遠的煙火,說話時變小聲,最後是遠處的掌聲;不給 = 落成,只放一小段
function tmFireworks(big) {
  const alt = () => { for (let i = 0; i < 7; i++) tone(300 + i * 90, .25, 'triangle', i * .22, .08); };
  if (big) { sfx('fireworks', [[0, .9], [1.5, .9], [2.3, .4], [4.8, .4], [6.5, 3], [10, 3], [11.4, 0]], alt); sfx('fireworks-far', [[0, .35], [1.5, .35], [2.3, .15], [5.8, 0]]); }
  else sfx('fireworks', [[0, .8], [1.8, .8], [2.8, 0]], alt);
  for (let i = 0; i < 7; i++) setTimeout(() => { if (!document.getElementById('tmap')) return; burst(180 + Math.random() * 660, 200 + Math.random() * 160, ['🎉', '✨', '⭐', '🎊']); }, i * 220);
}
const TM_HELP = '到各個房子收集材料,交給佈告欄上的居民,就會得到錢、建材和小鎮發展點數。用它們升級房子、擺放裝飾,小鎮會一天比一天熱鬧。訂單不喜歡可以免費換,沒做完也沒關係。';

// z = 街區:不給就是鎮中心,'bay' 是海灣新區(townbay.js)。opt = { built: 剛蓋好的房子, edit: 直接開佈置 }
function townMap(z, opt = {}) {
  const X = z === 'bay' ? BAY : null, old0 = document.getElementById('tmap');
  const T = townData(), news = tmRoll(T), ph = todPhase(), fest = Object.values(T.fest).includes(gDay()); TMQ = [];
  tmFill(T);
  const sc = screen('tms', `<div id="tmap" class="${ph === 'night' || ph === 'dusk' ? 'lit' : ''}${fest ? ' fest' : ''}">${X ? X.ground(ph) : tmGround(ph)}<div class="tflags">${'<i></i>'.repeat(16)}</div>
    <div id="tlots"></div><div id="tdeco"></div><div id="tres"></div><div id="tsup"></div></div><div id="thud" role="button" tabindex="0"></div>${tmGoHTML(X, T)}`, 'backgrounds/home_day.jpg');
  saWatch(sc, 'town');
  const old = sc.querySelector('.bgimg'); if (old) old.remove();      // 地圖自己畫背景;傳照片只是不讓 screen() 多畫一次場景
  if (old0 && old0.dataset.z !== (z || 'center')) tmSlide(sc, old0, X ? 1 : -1);
  sc.querySelector('#tmap').dataset.z = z || 'center'; sc.querySelector('#tgo').onclick = () => { SND.pop(); tmGo(X ? 'center' : 'bay'); };
  const $ = id => sc.querySelector('#' + id), refresh = () => { hud(); lots(); deco(); people(); bar(); };
  function hud() {
    $('thud').innerHTML = `<div class="tl">${zh(tmTitle(T.lv))} Lv ${T.lv}</div><div class="tbarw"><i style="width:${T.lv >= TM_MAXLV ? 100 : Math.round(T.pts / tmNeed(T.lv) * 100)}%"></i><b>${T.lv >= TM_MAXLV ? zh('最高級') : T.pts + ' / ' + tmNeed(T.lv)}</b></div><div>🪵 ${T.wood}</div><div>${money(wallet().twd)}</div>`;
  }
  $('thud').onclick = () => { SND.pop(); tmGoals(); };
  let busy = opt.built;      // 正在播施工動畫的房子(資料已經存好,中途離開也不會不見)
  function mark(b) {      // 房子上的小提醒:只看資料,不能呼叫各場景的初始化(null 代表還沒領見面禮)
    if (TM_BLD[b].z) return b !== busy && bayMark(T, b) ? '<span class="tmk">✨</span>' : '';
    const n = Date.now(), F = S.farm, P = S.port, C = S.factory, R = S.ranch2;
    const ok = b === 'farm' ? F && F.plots.some(p => p && p.w >= 3) : b === 'port' ? P && P.slots.some(p => p && p.w >= 3) : b === 'factory' ? C && C.slots.some(p => p && FACTORY[p.k] && n - p.t >= FACTORY[p.k].sec * 1000 * waitMul('工廠達人')) : b === 'ranch' ? R && Object.keys(PENS).some(paCount) : b === 'florist' ? tmLv(T, b) && T.gift !== gDay() : b === 'cafe' ? tmLv(T, b) && T.tea !== gDay() : 0;
    return ok ? '<span class="tmk">✨</span>' : '';
  }
  function lots() {
    $('tlots').innerHTML = Object.keys(TM_BLD).filter(b => TM_BLD[b].z === (X ? z : undefined)).map(b => {
      const B = TM_BLD[b], lv = b === busy ? 0 : tmLv(T, b), up = b === busy || (T.b[b] || {}).up;
      return `<div class="tlot${X ? ' big' : ''}${lv ? '' : ' empty'}${b === busy ? ' busy' : ''}" data-b="${b}" role="button" tabindex="0" style="left:${B.x}px;top:${B.y}px">${lv ? tmHouse(b, lv) : tmLot(T.bp.includes(b), up)}${lv && up ? '<span class="twk">🚧</span>' : ''}<span class="tmks">${mark(b)}</span><div class="tnm">${zh(B.n)}${lv > 1 ? '<small>' + '★'.repeat(lv - 1) + '</small>' : ''}</div></div>`;
    }).join('') + (X ? X.free : '');
  }
  $('tlots').onclick = ev => { const el = ev.target.closest('.tlot'); if (!el) return; SND.pop(); const b = el.dataset.b; if (b === busy) return;
    if (b === 'free') { toast('這塊地先留著,以後會有新的建築', 2600); say('這塊地先留著,以後會有新的建築', 'guide'); return; }
    if (TM_OLD.includes(b)) return town(b);
    if (!tmLv(T, b)) return tmBuildAsk(b, refresh);
    facility(b); };
  function facility(b) {
    if (TM_BLD[b].z) return BAY_GO[b]();
    if (b === 'station') { const V = T.vis, w = TM_BP.find(x => x[0] > T.wishes); overlay('🚉 車站', `<div class="row">${face(V.f, 60)}${zh('今天的訪客:' + FRIENDS[V.f].n)}</div><div class="row">${zh(`已經完成 ${T.wishes} 個心願,認識 ${Object.keys(T.met).length} 位訪客。`)}</div>${w ? `<div class="row">${zh(`再完成 ${w[0] - T.wishes} 個心願,會拿到新的藍圖。`)}</div>` : ''}`); return; }
    if (b === 'florist') {
      if (T.gift === gDay()) { toast('今天的花已經領過了,明天再來'); return; }
      const k = rand(['flower', 'hedge']); T.gift = gDay(); T.own[k] = (T.own[k] || 0) + 1; save(); SND.ok(); lots(); toast('花店送你一份' + TM_DECO[k].n + '!'); say('花店送你一份' + TM_DECO[k].n + ',按佈置就能擺出來', 'guide'); return;
    }
    if (T.tea === gDay()) { toast('今天已經一起喝過茶了,明天再來'); return; }
    T.tea = gDay(); const rs = tmResidents(T); rs.forEach(r => { T.fr[r] = (T.fr[r] || 0) + 1; }); save(); SND.ok(); lots();
    rs.forEach(r => tmAfter(0, r)); TMQ.unshift(next => { overlay('☕ 小餐館', `<div style="text-align:center">${rs.map(r => face(r, 70)).join(' ')}</div><div class="row">${zh('你請大家喝了熱熱的茶。居民和你更要好了!')}</div>`, next, '乾杯'); say('你請大家喝了熱熱的茶。居民和你更要好了!', 'guide'); }); tmPump();
  }
  /* 裝飾:平常只有結果的果樹可以點;佈置模式在 edit() */
  const at = (d, W = TM_DECO[d.id].w) => `left:${d.x - W / 2}px;top:${d.y - W * 1.25}px;z-index:${Math.round(d.y)}`;
  function deco() { if (X) return; $('tdeco').innerHTML = T.deco.map((d, i) => `<div class="tdc${tmFruit(d) ? ' fruit' : ''}" data-i="${i}" ${tmFruit(d) ? 'role="button" tabindex="0"' : ''} style="${at(d)}">${tmDecoSVG(d.id, d)}</div>`).join(''); }
  $('tdeco').onclick = ev => {
    const el = ev.target.closest('.tdc.fruit'); if (!el || ED) return; const d = T.deco[+el.dataset.i]; if (!d || !tmFruit(d)) return;
    d.p = gDay(); invAdd('蘋果', 2); save(); SND.ok(); toast('摘到 2 個蘋果!明天還會再長'); deco();
  };
  /* 居民和訪客:在鎮中心慢慢走;有訂單的頭上有泡泡 */
  const pos = {}, step = id => { pos[id] = tmRoom(() => [230 + Math.random() * 520, 400 + Math.random() * 190], Object.keys(pos).filter(k => k !== id).map(k => pos[k])); };
  function people() {
    if (X) return X.people($('tres'), T);
    const box = $('tres'), ids = [...tmResidents(T), 'vis'];
    [...box.children].forEach(c => { if (!ids.includes(c.dataset.r) || (c.dataset.r === 'vis' && c.dataset.f !== T.vis.f)) c.remove(); });
    ids.forEach(r => {
      let el = box.querySelector(`[data-r="${r}"]`); const vis = r === 'vis', o = !vis && T.ord.find(x => x.who === r), q = vis ? !T.vis.ok && T.vis.w : o && o.need[0], rdy = vis ? q && tmHave(q) >= q.n : o && tmReady(o);
      if (!el) { step(r); el = document.createElement('div'); el.className = 'trs' + (vis ? ' vis' : ''); el.dataset.r = r; el.dataset.f = vis ? T.vis.f : r; el.setAttribute('role', 'button'); el.tabIndex = 0; el.innerHTML = `<div class="tbb"></div>${face(vis ? T.vis.f : r, 66)}`; el.style.cssText = `left:${pos[r][0]}px;top:${pos[r][1]}px;z-index:${Math.round(pos[r][1] + 66)}`; box.appendChild(el); tmFoot(el); }
      const h = q ? (o && o.wr ? '<span class="tpic" style="font-size:34px">🎁</span>' : tmPic(q, 34)) + (rdy ? '<b>✔</b>' : '') : '', bb = el.firstChild; if (bb._h !== h) { bb._h = h; bb.innerHTML = h; bb.style.display = h ? '' : 'none'; bb.classList.toggle('ok', !!rdy); }
    });
  }
  $('tres').onclick = ev => { const el = ev.target.closest('.trs'); if (!el || ED) return; SND.pop(); const r = el.dataset.r; if (X) return X.tap(T, r); if (r === 'vis') return visit(); const o = T.ord.find(x => x.who === r); if (o) return board(o.id);
    const R = TM_RES[r], n = R.st[T.st[r] || 0], t = n ? `嗨!再幫我完成 ${Math.max(1, n[0] - (T.fr[r] || 0))} 張訂單,我就告訴你一件事。` : '能住在這個小鎮,我真的好開心!'; dialog([[face(r, 130), R.n, t]]); };
  const walk = setInterval(() => { if (ED || document.hidden) return; $('tres').querySelectorAll('.trs').forEach(el => { if (Math.random() < .5) return; if (X) return X.step(el); const r = el.dataset.r; step(r); el.style.left = pos[r][0] + 'px'; el.style.top = pos[r][1] + 'px'; el.style.zIndex = Math.round(pos[r][1] + 66); });
    $('tlots').querySelectorAll('.tlot:not([data-b="free"])').forEach(el => { const s = el.querySelector('.tmks'), h = mark(el.dataset.b); if (s.innerHTML !== h) s.innerHTML = h; }); }, 4500);
  /* 今天的小驚喜 */
  function sup() {
    if (X) return; const P = T.sup, [em, tx] = TM_SUP[P.i], [x, y] = TM_SUPXY[P.p]; if (P.got) return; $('tsup').innerHTML = `<div class="tsp" role="button" tabindex="0" aria-label="小驚喜" style="left:${x}px;top:${y}px">${em}</div>`;
    $('tsup').firstChild.onclick = () => { if (P.got || ED) return; P.got = 1; const w = Math.random() < .5; if (w) T.wood++; else earn(10, 'twd', '小驚喜'); save(); SND.ok(); $('tsup').innerHTML = ''; const t = tx + ',得到' + (w ? ' 1 份建材!' : ' 10 元!'); toast(t, 2600); say(t, 'guide'); hud(); };
  }
  /* 佈告欄:orders 交給居民,或免費換一張 */
  const needRow = q => `<span class="tnd${tmHave(q) >= q.n ? ' ok' : ''}">${tmPic(q, 34)}${zh(q.k)} ${Math.min(tmHave(q), q.n)}/${q.n}</span>`;
  const goto = q => { const s = tmSrc(q.t, q.k); if (s !== 'cafe') return town(s); roomScreen('kitchen'); cookMenu(); };      // 料理在家裡的廚房做
  function board(focus) {
    const o = overlay('📋 佈告欄', '<div id="tbd"></div>'), bx = o.querySelector('#tbd');
    const draw = () => {
      const L = focus ? T.ord.filter(x => x.id === focus) : T.ord;
      bx.innerHTML = `<div class="tcnt">${zh(`今天完成 ${T.done} / ${tmCap(T)} 張`)}</div>` + (L.map(x => { const R = TM_RES[x.who], miss = !x.wr && x.need.find(q => tmHave(q) < q.n);
        return `<div class="row tord" data-o="${x.id}">${face(x.who, 70)}<div class="tob"><div>${zh(R.n + ':' + R.why[x.why])}</div><div class="tnds">${x.wr ? wrBox(x.wr.p, x.wr.r, 'bd' + x.id, 60) + `<span class="tnd ok">${zh('包好了')}</span>` : x.need.map(needRow).join('')}</div><div class="trw">${money(tmCoin(T, x))} ・ 🪵 ${x.wood} ・ ${zh('發展')} +${x.pts}</div></div><div class="toa">${miss ? `<button class="btn" data-a="go">${zh('去準備')}</button><button class="btn" data-a="sw">${zh('換一張')}</button>` : `<button class="btn go" data-a="ok">${zh('交給牠')}</button>${wrCan(T, x) ? `<button class="btn" data-a="wr">🎁 ${zh('先包裝')}</button>` : ''}`}</div></div>`; }).join('') || `<div class="row">${zh('今天的訂單都完成了!謝謝你,明天會有新的訂單。')}</div>`);
    };
    bx.onclick = ev => {
      const b = ev.target.closest('[data-a]'); if (!b) return; const id = +b.closest('.tord').dataset.o, i = T.ord.findIndex(x => x.id === id), x = T.ord[i]; if (!x) return; SND.pop();
      if (b.dataset.a === 'go') { o.remove(); return goto(x.need.find(q => tmHave(q) < q.n)); }
      if (b.dataset.a === 'wr') { o.remove(); return town('shop'); }
      if (b.dataset.a === 'sw') { if (x.wr) return; const nw = tmOrder(T, x.who); T.ord[i] = nw; if (focus) focus = nw.id; save(); draw(); people(); return; }
      const r = tmDeliver(id); if (!r) return; o.remove(); cheer(x.who);
      toast(`${TM_RES[x.who].n}好開心!得到 ${r.coin} 元、${r.o.wood} 份建材` + (r.net < r.coin ? '(先還銀行)' : ''), 2600); say(r.th ? r.th.say : '謝謝你!我好開心!', 'guide'); refresh(); if (r.th && r.th.nw) TMQ.push(next => dialog([[face(x.who, 130), TM_RES[x.who].n, r.th.say + '我們把它記在喜好小本子裡吧!']], next)); tmAfter(r.up, x.who); setTimeout(() => { refresh(); tmPump(); }, 1500);
    };
    draw();
  }
  function cheer(r) { SND.ok(); const el = $('tres').querySelector(`[data-r="${r}"]`); if (el) burst(el.offsetLeft + 33, el.offsetTop, ['💗', '⭐', '✨', '🎉']); }
  /* 訪客 */
  function visit() {
    const V = T.vis, F = FRIENDS[V.f], at = tmVisLoc(V.f), ask = V.w.t === 'see' ? `我聽說這裡很漂亮,好想看看${TM_DECO[V.w.k].n}。` : `我想帶${tmWords(V.w)}回去,和家人一起分享。`;
    if (V.ok) return dialog([[face(V.f, 130), F.n, '謝謝你實現我的心願!我會跟大家說,這裡是最溫暖的小鎮。']]);
    const hi = (at ? `你好!我從${at}來這裡玩。` : '你好!我來小鎮玩。') + ask, bp = (TM_BP.find(x => x[0] === T.wishes + 1) || [])[1], can = tmHave(V.w) >= V.w.n;
    const o = overlay('💌 ' + F.n + '的心願', `<div style="text-align:center">${face(V.f, 110)}</div><div class="row">${zh(hi)}</div><div class="row">${V.w.t === 'see' ? tmPic(V.w, 40) + zh(can ? '小鎮裡已經有了!' : '買一個擺在小鎮裡') : needRow(V.w)}</div><div class="row">${zh('完成後會送你:' + (T.sv < Object.keys(TM_SOUV).length ? '限定紀念品' : '5 份建材') + (bp ? '、新建築的藍圖' : ''))}</div><div style="color:#8a6a2a;font-size:20px">${zh('做不到也沒關係,牠一樣玩得很開心。')}</div>`);
    say(hi, V.f);
    o.querySelector('.pf').prepend(can ? btn('💗 完成心願', 0, 0, () => {
      const r = tmGrant(); if (!r) return; o.remove(); cheer('vis'); refresh();
      const L = [r.sv ? `${tmDecoSVG(r.sv, null, 64)}${zh('限定紀念品:' + TM_DECO[r.sv].n)}` : zh('🪵 5 份建材'), zh(`${r.net} 元`), ...(r.bp ? [zh('📐 ' + TM_BLD[r.bp].n + '的藍圖!' + TM_BLD[r.bp].d)] : []), ...(tmLv(T, 'apt') && bayMayLive(T).includes(T.vis.f) ? [zh('🏠 可以邀請牠住進朋友公寓了!')] : [])];
      TMQ.push(next => overlay('心願完成!', L.map(x => `<div class="row">${x}</div>`).join(''), next, '謝謝你')); tmAfter(r.up); setTimeout(() => { refresh(); tmPump(); }, 700);
    }, 'go') : btn(V.w.t === 'see' ? '🌷 去佈置' : '🧺 去準備', 0, 0, () => { o.remove(); V.w.t === 'see' ? goEdit() : goto(V.w); }, 'ok'));
  }
  /* 建設 */
  function build() {
    const o = overlay('🔨 建設', `<div class="tcnt">🪵 ${T.wood} ・ ${money(wallet().twd)}</div>` + Object.keys(TM_BLD).map(b => {
      const B = TM_BLD[b], lv = tmLv(T, b), c = tmCost(T, b), y = tmWhy(T, b);
      return `<div class="row tbr"><div class="tpv">${lv ? tmHouse(b, lv) : tmLot(T.bp.includes(b), (T.b[b] || {}).up)}</div><div class="tob"><div>${zh(B.n)} ${lv ? 'Lv ' + lv : ''}</div><small>${zh(lv && B.ud ? (lv < 3 ? B.ud : B.d) : lv && !B.src ? '升級後房子會變大、變漂亮。' : lv ? '每升 1 級,訂單裡的' + B.src + '多賺一成。' : B.d)}</small>${y ? `<br><small class="twy">${zh(y)}</small>` : ''}</div>${c && !(T.b[b] || {}).up ? `<button class="btn${y ? '' : ' go'}" data-b="${b}" ${y ? 'disabled' : ''}>${c.twd} ${zh('元')}<br>🪵 ${c.wood}</button>` : ''}</div>`;
    }).join(''));
    o.querySelectorAll('[data-b]').forEach(x => x.onclick = () => { o.remove(); tmBuildAsk(x.dataset.b, refresh); });
  }
  /* 佈置模式:下面的抽屜拖出來或點一下就放;地上的拖著走,拖回抽屜就收起來 */
  let ED = null, sel = null; const goEdit = () => X ? townMap(null, { edit: 1 }) : edit();      // 裝飾都擺在鎮中心
  function edit() {
    ED = 1; sel = null; let pg = 0; const PER = 6, m = $('tmap'); m.classList.add('edit'); sc.classList.add('editing'); $('tbar').style.display = 'none';
    const dr = sc.appendChild(Object.assign(document.createElement('div'), { id: 'tdr' })), top = sc.appendChild(Object.assign(document.createElement('div'), { id: 'tedt' }));
    const ids = () => Object.keys(TM_DECO).filter(k => (T.own[k] || 0) > 0 || (!TM_DECO[k].lim && TM_DECO[k].lv <= T.lv)).sort((a, b) => ((T.own[b] || 0) > 0) - ((T.own[a] || 0) > 0));
    const clampXY = (x, y) => [Math.min(Math.max(x, 60), 964), Math.min(Math.max(y, 340), 628)];
    const back = d => { const i = T.deco.indexOf(d); if (i < 0) return; T.deco.splice(i, 1); T.own[d.id] = (T.own[d.id] || 0) + 1; if (sel === d) sel = null; save(); SND.pop(); draw(); };
    const place = (id, x, y) => { if (!(T.own[id] > 0)) return; [x, y] = clampXY(x, y); T.own[id]--; const d = { id, x: Math.round(x), y: Math.round(y) }; if (id === 'tree') d.d = tmToday(); T.deco.push(d); sel = d; save(); SND.ok(); draw(); };
    function draw() {
      deco(); hud(); const L = ids(), P = Math.max(1, Math.ceil(L.length / PER)); pg = Math.min(pg, P - 1);
      $('tdeco').querySelectorAll('.tdc').forEach(el => { el.classList.toggle('sel', T.deco[+el.dataset.i] === sel); });
      top.innerHTML = sel ? zh(TM_DECO[sel.id].n) : zh('點一下或拖出來放');
      bk.style.visibility = sel ? '' : 'hidden';
      dr.innerHTML = `<button class="btn" data-pg="-1" style="${pg ? '' : 'visibility:hidden'}">◀</button>` + L.slice(pg * PER, pg * PER + PER).map(k => { const D = TM_DECO[k], n = T.own[k] || 0; return `<div class="tdi" data-k="${k}" role="button" tabindex="0">${tmDecoSVG(k, null, 50)}<div>${zh(D.n)}</div><small>${n ? 'x' + n : D.p + ' ' + zh('元') + (D.wd ? ' 🪵' + D.wd : '')}</small></div>`; }).join('') + `<button class="btn" data-pg="1" style="${pg < P - 1 ? '' : 'visibility:hidden'}">▶</button>`;
    }
    const ask = k => { const D = TM_DECO[k], c = overlay('買' + D.n + '?', `<div style="text-align:center">${tmDecoSVG(k, null, 110)}</div><div class="row">${zh(`${D.p} 元${D.wd ? '和 ' + D.wd + ' 份建材' : ''}。口袋裡有 ${wallet().twd} 元,建材 ${T.wood} 份。`)}</div>`, null, '先不要');
      c.querySelector('.pf').prepend(btn('買', 0, 0, () => { if (!tmBuy(k)) { SND.soft(); toast('錢或建材不夠,交訂單就能得到'); return; } c.remove(); place(k, 512, 520); }, 'ok')); };
    dr.onclick = ev => { const p = ev.target.closest('[data-pg]'); if (p) { SND.pop(); pg += +p.dataset.pg; draw(); } };
    dr.onpointerdown = ev => {
      const el = ev.target.closest('.tdi'); if (!el) return; const k = el.dataset.k, x0 = ev.clientX, y0 = ev.clientY; SND.pop();
      dragGhost(ev, T.own[k] > 0 ? tmDecoSVG(k) : '', (t, e2) => {
        if (e2.type === 'pointercancel' || !dr.isConnected) return; const tap = Math.hypot(e2.clientX - x0, e2.clientY - y0) < 12;
        if (!(T.own[k] > 0)) { if (tap) ask(k); return; }
        if (tap) return place(k, 420 + Math.random() * 180, 470 + Math.random() * 90);
        const r = stage.getBoundingClientRect(), z = r.width / 1024, y = (e2.clientY - r.top) / z; if (y < 636) place(k, (e2.clientX - r.left) / z, y + TM_DECO[k].w * .6);
      });
    };
    $('tdeco').onpointerdown = ev => {
      const el = ev.target.closest('.tdc'); if (!el || !ED) return; ev.preventDefault(); const d = T.deco[+el.dataset.i], pid = ev.pointerId, x0 = ev.clientX, y0 = ev.clientY, ox = d.x, oy = d.y, z = stage.getBoundingClientRect().width / 1024; let out = 0;
      sel = d; $('tdeco').querySelectorAll('.tdc').forEach(e => e.classList.toggle('sel', e === el)); top.innerHTML = zh(TM_DECO[d.id].n); bk.style.visibility = '';
      const mv = e => { if (e.pointerId !== pid) return; e.preventDefault(); out = (e.clientY - stage.getBoundingClientRect().top) / z > 640; [d.x, d.y] = clampXY(ox + (e.clientX - x0) / z, oy + (e.clientY - y0) / z).map(Math.round); el.style.cssText = at(d) + (out ? ';opacity:.4' : ''); };
      const end = e => { if (e.pointerId !== pid) return; removeEventListener('pointermove', mv); removeEventListener('pointerup', end); removeEventListener('pointercancel', end); if (out && e.type === 'pointerup') back(d); else { save(); if (ED) draw(); } };
      addEventListener('pointermove', mv, { passive: false }); addEventListener('pointerup', end); addEventListener('pointercancel', end);
    };
    const bk = put(sc, btn('🧺 收起來', 860, 78, () => sel && back(sel), ''));
    const ok = put(sc, btn('✔ 完成', 880, 14, () => { ED = null; m.classList.remove('edit'); sc.classList.remove('editing'); [dr, top, ok, bk].forEach(x => x.remove()); $('tdeco').onpointerdown = null; $('tbar').style.display = ''; refresh(); tmFestCheck(T); tmPump(); }, 'ok'));
    draw();
  }
  function bar() {
    const n = T.ord.filter(tmReady).length + (T.vis.ok ? 0 : tmHave(T.vis.w) >= T.vis.w.n ? 1 : 0), b = $('tbar'); if (!b) return; let d = b.querySelector('.tbg1'); if (!d) return; d.textContent = n; d.style.display = n ? '' : 'none';
  }
  const tb = put(sc, Object.assign(document.createElement('div'), { className: 'homebtns', id: 'tbar', style: 'top:694px' }));
  [['📋 佈告欄', () => board(), 'go'], ['💌 訪客', visit, ''], ['🔨 建設', build, ''], ['🌷 佈置', goEdit, ''], ['📖 小鎮日記', () => tmDiary(), '']].forEach(([l, f, c], i) => { const b = btn(l, 0, 0, f, c); b.style.position = i ? 'static' : 'relative'; if (!i) { b.style.left = b.style.top = 'auto'; b.insertAdjacentHTML('beforeend', '<span class="tbg1"></span>'); } tb.appendChild(b); });
  backBtn(sc, () => home());
  if (X) put(sc, btn('回到 3D 小鎮', 12, 84, () => town(), 'bk'));
  const ib = put(sc, btn('❓ 說明', 0, 64, () => { const x = sc.appendChild(Object.assign(document.createElement('div'), { style: 'position:absolute;inset:0;z-index:20', onclick: () => x.remove() })); x.appendChild(Object.assign(document.createElement('div'), { className: 'say tinfo', innerHTML: zh(TM_HELP) })); }, 'bk')); ib.style.left = 'auto'; ib.style.right = '14px';
  cleanup = () => { clearInterval(walk); TMQ = []; sfxStop(); }; ['fireworks', 'fireworks-far'].forEach(sfxLoad);
  refresh(); sup();
  if (busy) {      // 當場落成:2 秒施工,再放煙火
    for (let i = 0; i < 5; i++) setTimeout(() => { if (sc.isConnected) tone(i % 2 ? 420 : 300, .08, 'square', 0, .05); }, 150 + i * 360);
    setTimeout(() => { if (!sc.isConnected) return; const b = busy, t = TM_BLD[b].n + '落成了!點一下就能進去。'; busy = null; refresh(); $('tlots').querySelector(`[data-b="${b}"]`).classList.add('born'); SND.ok(); tmFireworks(); toast(t, 2600); say(t, 'guide'); }, 2000);
  }
  if (!T.intro) { T.intro = 1; save(); TMQ.push(next => dialog([[face('rabbit', 130), '蹦蹦', '你來了!歡迎來到我們的小鎮。現在鎮中心還空空的,有一點安靜。'], [face('otter', 130), '滑滑', '看到我們頭上的泡泡嗎?那是我們想要的東西。去各個房子準備,再交給我們就可以了!'], [face('blackBear', 130), '胖吉', '交了訂單會有錢和建材,可以蓋房子、擺裝飾。先送你一個花圃、一盞路燈和一棵果樹苗,按「佈置」就能擺出來!']], next)); }
  if (news && news.length) TMQ.push(next => { overlay('📰 小鎮日報', news.map(([e, t]) => `<div class="row"><span style="font-size:36px">${e}</span>${zh(t)}</div>`).join(''), next, '出發'); say(news.map(x => x[1]).join(''), 'guide'); if (news.some(x => x[0] === '🎊')) tmFireworks(); });
  if (tmLvPend) { tmLvPend = 0; TMQ.push(next => tmLvShow(T.lv, next)); }
  tmFestCheck(T); setTimeout(tmPump, busy ? 4200 : 400); if (opt.edit) edit();
}
// 動工前確認:說清楚要多少錢、明天才開張(別的街區的新建築:列出每個條件,蓋好當場落成)
function tmBuildAsk(b, done) {
  const T = townData(), B = TM_BLD[b], lv = tmLv(T, b), c = tmCost(T, b), y = tmWhy(T, b), now = B.z && !lv;
  const o = overlay((lv ? '升級' : '蓋') + B.n, `<div style="text-align:center">${tmHouse(b, lv + 1 > 3 ? 3 : lv + 1)}</div>${B.d && !lv ? `<div class="row">${zh(B.d)}</div>` : ''}${now ? bayConds(T, b).map(([t, ok, left]) => `<div class="row">${ok ? '✔' : '⬜'} ${zh(t + (ok ? '' : ',' + left))}</div>`).join('') + (y ? '' : `<div class="row">${zh('條件都達成了,現在就能蓋!')}</div>`) : `<div class="row">${zh(y || `要 ${c.twd} 元和 ${c.wood} 份建材。今天動工,明天開張!`)}</div>`}`, null, y ? '關閉' : '先不要');
  if (y) { say(y, 'guide'); return; }
  o.querySelector('.pf').prepend(btn('🔨 動工', 0, 0, () => { if (!tmBuild(b)) { SND.soft(); return; } o.remove(); SND.ok(); if (now) return townMap(B.z, { built: b }); toast(B.n + '開始施工了,明天就會開張!', 2600); say(B.n + '開始施工了,明天就會開張!', 'guide'); done && done(); }, 'go'));
}
// 點左上角的小鎮等級:下一級有什麼、慶典怎麼辦
function tmGoals() {
  const T = townData(), nx = T.lv + 1, L = T.lv >= TM_MAXLV ? ['小鎮已經是最高級了!'] : [...Object.values(TM_RES).filter(r => r.lv === nx).map(r => r.sp + r.n + '會搬來'), ...Object.values(TM_DECO).filter(d => !d.lim && d.lv === nx).map(d => '可以買' + d.n), ...TM_UP.map((u, i) => u && u.lv === nx ? '房子可以升到 ' + (i + 1) + ' 級' : '').filter(Boolean), ...tmAreaNews(nx).map(x => x[1]), '得到 3 份建材'];
  const o = overlay('🏘️ ' + tmTitle(T.lv) + ' ' + T.lv + ' 級', `${T.lv < TM_MAXLV ? `<div class="row" style="display:block">${zh(`再 ${tmNeed(T.lv) - T.pts} 點發展點數,就會升到 ${nx} 級:` + L.join('、') + '。')}</div>` : `<div class="row">${zh(L[0])}</div>`}<div style="margin-top:8px">${zh('城市規劃')}</div>${tmAreaRows(T)}<div style="margin-top:8px">${zh('小鎮慶典')}</div>` + TM_FEST.map(f => `<div class="row">${T.fest[f.id] ? '🎆' : '⬜'} ${zh(f.n + ':' + f.how)}</div>`).join(''));
  o.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { SND.pop(); o.remove(); tmGo(b.dataset.go); });
}
function tmDiary() {
  const T = townData(), met = Object.keys(T.met);
  const o = overlay('📖 小鎮日記', Object.keys(TM_RES).map(r => { const R = TM_RES[r], here = R.lv <= T.lv, k = T.st[r] || 0, nx = R.st[k];
    return `<div class="row tbr"><span style="${here ? '' : 'filter:grayscale(1);opacity:.45'}">${face(r, 66)}</span><div class="tob"><div>${zh(R.sp + R.n)}</div><small>${zh(!here ? '小鎮 ' + R.lv + ' 級搬來' : nx ? `再 ${Math.max(0, nx[0] - (T.fr[r] || 0))} 張訂單,聽下一個故事` : '故事都聽完了')}</small><div class="tstb">${R.st.map((_, i) => i < k ? `<button class="btn" data-r="${r}" data-i="${i}">📖 ${i + 1}</button>` : '<span>🔒</span>').join('')}</div></div></div>`; }).join('')
    + `<div class="row">${zh(`來過的訪客:${met.length} 位`)}</div><div class="tmet">${met.map(f => FRIENDS[f] ? `<div>${face(f, 56)}<br>${zh(FRIENDS[f].n)}</div>` : '').join('')}</div>`);
  o.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { SND.pop(); tmStory(b.dataset.r, +b.dataset.i); });
}
/* 沒給頁籤 = 開小鎮地圖;給頁籤 = 原本的場景(上方頁籤、說明鈕照舊) */
const _townTab = town;
town = function (tab, animalRoom = false) {
  if (tab) return _townTab(tab);
  const sc = screen('town3d', '<div class="town3d-cover"><div class="town3d-status" role="status"></div></div>');
  const cover = sc.querySelector('.town3d-cover'), status = cover.firstElementChild;
  const retry = put(cover, btn('再試一次', 0, 0, load));
  let frame, deadline, paint;
  // 只收目前小鎮的入口代號。等級、換日和訂單一律由正式遊戲決定。
  function visit(e) {
    if (!frame?.isConnected || location.origin === 'null' || e.origin !== location.origin ||
        e.source !== frame.contentWindow || e.data?.type !== 'town.visit') return;
    const key = e.data.key;
    if (key === 'home') return animalRoom ? myHome() : myHome(null, true);
    if (key === 'bay') return tmGo('bay');
    if (!['shop', 'port', 'bank', 'factory'].includes(key)) return;
    if (key !== 'bank') {
      const T = townData();
      tmRoll(T);
      tmFill(T);
    }
    town(key);
  }
  if (!animalRoom) put(sc, btn('原有設施', 14, 8, () => townMap(), 'bk'));
  const back = backBtn(sc, () => animalRoom ? myHome() : home());
  back.style.top = '8px';
  function failed() {
    clearTimeout(deadline);
    frame.remove();
    frame = null;
    status.innerHTML = zh('小鎮載入失敗。');
    retry.hidden = false;
  }
  function load() {
    retry.hidden = true;
    status.innerHTML = zh('小鎮載入中，請等一下。');
    // 先讓遮罩呈現一幀，再開始載入 3D 資源。
    paint = requestAnimationFrame(() => {
      paint = requestAnimationFrame(() => {
        frame = document.createElement('iframe');
        frame.className = 'town3d-frame';
        frame.title = '3D 小鎮';
        frame.style.visibility = 'hidden';
        frame.townGame = {
          setLabPlaying(playing) { back.hidden = playing; },
          get active() { return S.active === 'b' ? 'b' : 'a'; },
          set active(key) {
            if (!frame?.isConnected || !['a', 'b'].includes(key) || S.active === key) return;
            S.active = key;
            saveNow();
          }
        };
        frame.src = animalRoom ? 'try/#town3d-animals' : 'try/#town3d';
        sc.prepend(frame);
        deadline = setTimeout(failed, 20000);
      });
    });
  }
  function receive(e) {
    if (!frame || e.source !== frame.contentWindow || e.origin !== location.origin) return;
    if (e.data === 'town3d:failed') failed();
    if (e.data === 'town3d:ready') {
      clearTimeout(deadline);
      removeEventListener('message', receive);
      frame.style.visibility = '';
      cover.remove();
    }
  }
  addEventListener('message', receive);
  addEventListener('message', visit);
  cleanup = () => {
    cancelAnimationFrame(paint);
    clearTimeout(deadline);
    removeEventListener('message', receive);
    removeEventListener('message', visit);
  };
  load();
};
