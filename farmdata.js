'use strict';
/* ===== 農場的資料和規則(不碰畫面;測試在 tools/town_test.js)=====
   季節、田地、地力、品質、機器、農夫市集、收成祭。畫面在 farm.js,手勢和視窗在 farmplay.js,等級和任務用 scenekit.js。
   底線:收成永遠不少於 3 個;plots 的意思不變(w >= 3 = 可以收成);S.inv 只記數量,星星另外記在 S.farm.star。 */

/* ---------- 作物資料:當季(1 春 2 夏 3 秋 4 冬)。沒列到的四季都一樣快,不宣稱是哪一季。來源在 docs/小鎮知識句清單.md ---------- */
const FM_SE = {};
Object.entries({ 14: '草莓 枇杷 高麗菜 蓮霧 番茄 洋蔥 馬鈴薯', 1: '桑椹 烏梅', 12: '竹筍 鳳梨 水蜜桃', 2: '芒果 西瓜 荔枝 空心菜 絲瓜 茄子', 3: '文旦 柚子 柿子 茭白筍 栗子 蘋果', 234: '釋迦', 4: '橘子 蜜柑 白蘿蔔 菠菜 茼蒿 紅豆 小麥 蕎麥', 123: '苦瓜 花生', 23: '稻米 糯米 芭樂', 13: '小米' })
  .forEach(([s, l]) => l.split(' ').forEach(k => { FM_SE[k] = [...s].map(x => x - 1); }));
const FM_BEAN = '黃豆 紅豆 花生'.split(' ');      // 豆類:種了地力會變好
const FM_BEE = '草莓 番茄 南瓜 西瓜 蜜瓜 苦瓜 絲瓜 蘋果 芒果 荔枝'.split(' ');      // 蜜蜂會幫忙的作物
const FM_RICE = ['稻米', '糯米'], FM_GRAIN = '稻米 糯米 小麥 小米 蕎麥'.split(' ');      // 插秧機種的、收割機收的
const FM_NOSEED = new Set('青草 野菜 仙人掌 竹筒 粽葉 蒟蒻'.split(' '));      // 種子攤不賣
const FM_KNOW = {
  bean: '豆子的根上住著根瘤菌,能把空氣裡的氮,變成植物可以用的養分。', comp: '堆肥是微生物把菜葉、落葉慢慢分解做成的。常常翻動,空氣進得去,就分解得更快。',
  bee: '很多農作物要靠蜜蜂傳花粉。像南瓜和西瓜,沒有蜜蜂幫忙就很難結果。', canal: '台灣南部的嘉南大圳在一九三〇年完工,把水引到缺水的嘉南平原,變成了良田。',
  trans: '插秧機一邊往前走,一邊把秧苗一小叢一小叢種進水田,排得整整齊齊。', comb: '聯合收割機會先把稻子割下來,再把穀粒和稻稈分開。',
  gh: '溫室可以擋雨,冬天也比較不怕寒害,所以蔬菜的產量比較穩定。', rice: '台灣的水稻,很多地方一年可以收成兩次。'
};
const FM_FACT = { 黃豆: FM_KNOW.bean, 紅豆: '紅豆大約在十月種下,隔年一月左右就可以採收。', 花生: '花生也是豆類,根上有根瘤菌幫忙,需要的肥料比較少。', 稻米: FM_KNOW.rice, 南瓜: '南瓜很需要蜜蜂傳花粉,才會結果。', 茶葉: '三月中到五月初採的茶叫做春茶,十月底到十一月底採的叫做冬茶。', 蘋果: '很多蘋果樹要靠蜜蜂帶來別種蘋果的花粉,才會結果。', 小麥: '在台灣,小麥大約在十月底到十一月播種。', 小米: '在台東,小米大多在一、二月播種,八月也可以再種一次。' };
const fmFact = k => { if (FM_FACT[k]) return FM_FACT[k]; const v = typeof VG === 'object' && Object.keys(VG.IT).find(x => VG.IT[x][0] === k); return v && VG.FACT[v] && !/日本/.test(VG.FACT[v]) ? VG.FACT[v] : ''; };      // 蔬果攤小遊戲已經有的知識直接用
const fmSeTxt = k => FM_SE[k] ? FM_SE[k].map(i => SEASON[i].n).join('、') : '四季都能種[ㄓㄨㄥˋ]';
const fmPlants = () => Object.keys(KIND).filter(k => KIND[k] === 'plant');

/* ---------- 等級:開放什麼 ---------- */
const FM = { season: 2, land2: 3, soil: 4, star: 5, water: 6, bee: 7, trans: 8, comb: 9, land3: 9, gh: 10 };      // 幾級開放
const FM_COST = { land2: 30, land3: 60, tower: 120, canal: 30, bee: 80, trans: 150, comb: 180, gh: 100, seed: 5 }, FM_GH_MAX = 4, FM_COMP_IN = 3, FM_COMP_MS = 10 * 60 * 1000;
snReg('farm', {
  n: '農場', data: () => S.farm, gift: fmGift,
  lv: [
    ['🌱', '種田', '點空地種東西,澆三次水,長大就收成。'], ['🌸', '四季和稻草人', '當季的作物長得快,不是當季的會慢一點。下雨天會自動澆水。麻雀也來了,可以請稻草人幫忙。'],
    ['🚩', '開墾新的田', '右上角可以換到第二頁,點插著旗子的地就能開墾。'], ['🟤', '地力和堆肥', '同一塊田一直種一樣的,地力會變少。換豆類、讓田休息或加堆肥,地力就會回來。'],
    ['⭐', '品質和農夫市集', '當季、地力好、有加堆肥、有蜜蜂幫忙,星星就會變多。拿到農夫市集賣,價錢更好。'], ['💧', '水塔和水圳', '蓋好水塔,再挖水圳,點一塊田就能澆一整排。'],
    ['🐝', '蜂箱', '瓜果開花的時候,帶蜜蜂去傳花粉,收成會多一個,還能存蜂蜜。'], ['🚜', '插秧機', '開著插秧機來回走,一次種好所有的水田。'],
    ['🌾', '收割機和第三頁田', '開著收割機繞圈圈,一次收好所有的稻子和麥子。第三頁的田也能開墾了。'], ['🏡', '溫室', '溫室裡的作物,每一季都長得一樣快。不過雨淋不進去,要自己澆水。']
  ],
  tasks: [
    { id: 's1', t: 's', lv: 1, n: '種下第一種作物', c: 'plant', g: 1, xp: 3 }, { id: 's2', t: 's', lv: 1, n: '澆水 3 次', c: 'water', g: 3, xp: 3 }, { id: 's3', t: 's', lv: 1, n: '收成第一塊田', c: 'reap', g: 1, xp: 4, coin: 10 },
    { id: 's4', t: 's', lv: 2, n: '收成 4 塊田', c: 'reap', g: 4, xp: 8, coin: 10 }, { id: 's5', t: 's', lv: 2, n: '到種子攤買一包種子', c: 'seed', g: 1, xp: 6 }, { id: 's6', t: 's', lv: 2, n: '放稻草人,或趕走一次麻雀', c: 'scare', g: 1, xp: 6 },
    { id: 's7', t: 's', lv: 3, n: '開墾一塊新的田', c: 'land', g: 1, xp: 10, coin: 15 }, { id: 's8', t: 's', lv: 4, n: '做一次堆肥', c: 'comp', g: 1, xp: 12, coin: 15 }, { id: 's9', t: 's', lv: 4, n: '收成 2 塊豆類的田', c: 'bean', g: 2, xp: 12, coin: 15 },
    { id: 's10', t: 's', lv: 5, n: '在農夫市集招待 3 位客人', c: 'mk', g: 3, xp: 14, coin: 20 }, { id: 's11', t: 's', lv: 6, n: '蓋水塔,挖好一排水圳', c: 'canal', g: 1, xp: 16, coin: 20 }, { id: 's12', t: 's', lv: 7, n: '帶蜜蜂傳一次花粉', c: 'bee', g: 1, xp: 16, coin: 20 },
    { id: 's13', t: 's', lv: 8, n: '開插秧機插秧一次', c: 'trans', g: 1, xp: 18, coin: 25 }, { id: 's14', t: 's', lv: 9, n: '開收割機收割一次', c: 'comb', g: 1, xp: 18, coin: 25 }, { id: 's15', t: 's', lv: 10, n: '蓋第一間溫室', c: D => Object.keys(D.tool.gh || {}).length, g: 1, xp: 0, coin: 40 },
    { id: 'm1', t: 'm', lv: 2, n: '在 2 個不同的日子來農場', c: 'days', g: 2, xp: 12, coin: 15 }, { id: 'm2', t: 'm', lv: 2, n: '收成 4 種作物', c: fmKinds, g: 4, xp: 15, coin: 20 }, { id: 'm3', t: 'm', lv: 2, n: '收成 6 塊當季的田', c: 'in', g: 6, xp: 15, coin: 20 },
    { id: 'm4', t: 'm', lv: 3, n: '收成小鎮需要的作物 5 次', c: 'need', g: 5, xp: 20, coin: 20 }, { id: 'm5', t: 'm', lv: 3, n: '開墾 4 塊田', c: 'land', g: 4, xp: 25, coin: 30 }, { id: 'm6', t: 'm', lv: 4, n: '用 6 份堆肥', c: 'compuse', g: 6, xp: 25, coin: 25 },
    { id: 'm7', t: 'm', lv: 5, n: '收成 8 塊兩顆星以上的田', c: 's2', g: 8, xp: 30, coin: 30 }, { id: 'm8', t: 'm', lv: 5, n: '讓 6 位市集客人買到想要的', c: 'mkhit', g: 6, xp: 30, coin: 30 }, { id: 'm9', t: 'm', lv: 6, n: '用水圳澆水 8 次', c: 'row', g: 8, xp: 30, coin: 30 },
    { id: 'm10', t: 'm', lv: 7, n: '帶蜜蜂傳 5 次花粉', c: 'bee', g: 5, xp: 35, coin: 35 }, { id: 'm11', t: 'm', lv: 8, n: '收成 10 塊稻田', c: 'rice', g: 10, xp: 35, coin: 35 }, { id: 'm12', t: 'm', lv: 3, n: '在 5 個不同的日子來農場', c: 'days', g: 5, xp: 25, coin: 30 },
    { id: 'l1', t: 'l', per: 1, lv: 2, n: '這一季收成 30 塊田', c: 'reap', g: 30, xp: 40, coin: 50 }, { id: 'l2', t: 'l', per: 1, lv: 2, n: '辦這一季的收成祭', c: 'fest', g: 1, xp: 30, coin: 30 }, { id: 'l3', t: 'l', per: 1, lv: 5, n: '這一季收成 10 塊三顆星的田', c: 's3', g: 10, xp: 50, coin: 60 },
    { id: 'l4', t: 'l', lv: 3, n: '收成 12 種作物', c: fmKinds, g: 12, xp: 50, coin: 50 }, { id: 'l5', t: 'l', lv: 5, n: '收成 25 種作物', c: fmKinds, g: 25, xp: 80, coin: 80 }, { id: 'l6', t: 'l', lv: 4, n: '一共收成 150 塊田', c: 'reap', g: 150, xp: 80, coin: 80 },
    { id: 'l7', t: 'l', lv: 9, n: '24 塊田全部開墾', c: 'land', g: 16, xp: 60, coin: 80 }, { id: 'l8', t: 'l', lv: 2, n: '四季的收成祭都辦過', c: D => new Set(Object.keys(D.fest || {}).map(k => k.slice(-1))).size, g: 4, xp: 100, coin: 120 }, { id: 'l9', t: 'l', lv: 4, n: '在 30 個不同的日子來農場', c: 'days', g: 30, xp: 80, coin: 100 },
    { id: 'l10', t: 'l', lv: 10, n: '收成 12 塊溫室的田', c: 'ghreap', g: 12, xp: 0, coin: 80 }
  ]
});
function fmKinds(D) { return Object.keys(D.book || {}).length; }

/* ---------- 存檔 ---------- */
/** 農場的存檔,補齊舊存檔沒有的欄位。沒進過農場回傳 null(不會自己建立:null 代表還沒領見面禮) */
function fmData() {
  const D = S.farm; if (!D) return null; snInit(D);
  if (!D.plots) D.plots = []; while (D.plots.length < 8) D.plots.push(null);
  ['soil', 'tool', 'book', 'land', 'star', 'fest', 'sc'].forEach(f => { D[f] = D[f] || {}; }); if (D.scN == null) D.scN = 1;
  return D;
}
const fmOn = f => { const D = fmData(); return !!D && D.lv >= FM[f]; };
const fmNow = () => Date.now(), fmDay0 = () => new Date(fmNow()).setHours(0, 0, 0, 0);
const fmPages = () => fmOn('land3') ? 3 : fmOn('land2') ? 2 : 1;
const fmOpen = i => i < 8 || !!fmData().land[i];
const fmAll = () => Array.from({ length: 24 }, (_, i) => i).filter(fmOpen);      // 開墾好的田
const fmGH = i => !!(fmData().tool.gh || {})[i];
/** 手上能拿去賣、做堆肥、擺上桌的數量:永遠留一個當種子,小鎮的訂單才一定種得出來 */
const fmSpare = k => Math.max(0, (S.inv[k] || 0) - 1);

/* ---------- 季節和長大 ---------- */
const fmIn = (k, s = seasonNow().i) => !FM_SE[k] || FM_SE[k].includes(s);
const fmSlow = (i, k) => fmOn('season') && !fmGH(i) && !fmIn(k);
/** 這塊田兩次澆水之間要等多久。剛開始的第一次收成很快,先學會怎麼玩;不是當季的慢一半 */
function fmIvl(i, k) { const D = fmData(), C = GROW.farm; return D.lv === 1 && !(D.task.c.reap > 0) ? 15000 : C.base * waitMul(C.skill) * (fmSlow(i, k) ? 1.5 : 1); }
const fmRipe = p => !!p && p.w >= 3, fmDry = i => { const p = fmData().plots[i]; return !!p && p.w < 3 && fmNow() - p.last >= fmIvl(i, p.k); };
/** 下雨天:口渴的田自動澆水,離開的時候也算(只算今天)。溫室淋不到雨。回傳澆了幾塊 */
function fmRain() {
  const D = fmData(); if (!fmOn('season') || !weatherNow().rain) return 0; let n = 0; const t0 = fmDay0(), now = fmNow();
  fmAll().forEach(i => { const p = D.plots[i]; if (!p || fmGH(i)) return; const v = fmIvl(i, p.k); let t = Math.max(p.last + v, t0, p.t || 0), hit = 0; while (p.w < 3 && t <= now) { p.w++; p.last = t; t += v; hit = 1; } n += hit; });
  return n;
}
function fmWater(i) { const p = fmData().plots[i]; p.w++; p.last = fmNow(); snAdd('farm', 'water'); }
/** 點一塊口渴的田:那一排有水圳就整排一起澆,回傳澆了哪幾塊 */
function fmWaterRow(i) {
  const D = fmData(), r = i >> 2, L = (D.tool.canal || {})[r] ? [0, 1, 2, 3].map(c => r * 4 + c).filter(j => fmOpen(j) && fmDry(j)) : fmDry(i) ? [i] : [];
  L.forEach(fmWater); if (L.length > 1) snAdd('farm', 'row'); return L;
}

/* ---------- 地力:0~4,一開始 3 ---------- */
/** 這塊田的地力;空著的田每過一天加 1 */
function fmSoil(i) {
  const D = fmData(), s = D.soil[i] || { f: 3 }, rest = !D.plots[i] && s.d != null ? Math.max(0, dayNum(gDay()) - s.d) : 0;
  return { f: Math.min(4, s.f + rest), k: s.k, c: s.c };
}
/** 加堆肥:地力加滿,這一次收成的品質也會變好 */
function fmCompost(i) {
  const D = fmData(), T = D.tool; if (!fmOn('soil') || !(T.comp > 0) || !fmOpen(i) || fmSoil(i).c) return false;
  const s = fmSoil(i); D.soil[i] = Object.assign({}, D.soil[i], { f: 4, c: 1, k: s.k }); T.comp--; snAdd('farm', 'compuse'); save(); return true;
}
/** 放進堆肥箱:3 份多的作物。回傳成功沒有 */
function fmBin(ks) {
  const T = fmData().tool, need = {}; ks.forEach(k => { need[k] = (need[k] || 0) + 1; });
  if (T.bin || ks.length !== FM_COMP_IN || !Object.keys(need).every(k => KIND[k] === 'plant' && fmSpare(k) >= need[k])) return false;
  ks.forEach(k => fmTake(k, 1)); T.bin = fmNow(); save(); return true;
}
const fmBinReady = () => { const T = fmData().tool; return !!T.bin && fmNow() - T.bin >= FM_COMP_MS; };
function fmBinOut() { const T = fmData().tool; if (!fmBinReady()) return 0; T.bin = 0; T.comp = (T.comp || 0) + 3; snAdd('farm', 'comp'); save(); return 3; }

/* ---------- 種和收 ---------- */
const fmCan = k => (S.inv[k] || 0) > 0 || ((S.seed || {})[k] || 0) > 0;
function fmPlant(i, k) {
  const D = fmData(); if (!fmOpen(i) || D.plots[i] || !fmCan(k) || zoneOf(k) !== ZONES[i % 4].id) return false;
  if (S.seed && S.seed[k] > 0) S.seed[k]--; else invAdd(k, -1);
  if (fmOn('soil')) { const s = fmSoil(i); D.soil[i] = { f: s.f, k: s.k, c: s.c }; }
  while (D.plots.length <= i) D.plots.push(null);
  D.plots[i] = { k, w: 0, last: fmNow() - 1e9, t: fmNow() }; snAdd('farm', 'plant'); return true;      // 種下去就可以澆第一次水
}
/** 這塊田現在收成會有幾顆星:當季(或溫室)、地力 3 以上、加過堆肥、蜜蜂幫過忙,有兩樣就 2 顆,三樣就 3 顆 */
function fmStars(i) {
  const p = fmData().plots[i], s = fmSoil(i); if (!p || !fmOn('star')) return 1;
  return Math.max(1, Math.min(3, (fmGH(i) || fmIn(p.k) ? 1 : 0) + (s.f >= 3 ? 1 : 0) + (s.c ? 1 : 0) + (p.bee ? 1 : 0)));
}
/** 收成一塊田:{ k, n 幾個, star, soil 地力變化, up 升級, nw 第一次收成這種 }。最少 3 個 */
function fmReap(i) {
  const D = fmData(), p = D.plots[i]; if (!fmRipe(p)) return null;
  const k = p.k, s = fmSoil(i), star = fmStars(i), soilOn = fmOn('soil'), sea = fmIn(k), gh = fmGH(i), need = (farmNeeds()[k] || 0) > (S.inv[k] || 0);
  let n = 3 + (soilOn && s.f >= 4 ? 1 : soilOn && s.f <= 1 ? 0 : Math.random() < .25 ? 1 : 0) + (p.bee ? 1 : 0), d = 0;
  if (soilOn) { d = FM_BEAN.includes(k) ? 1 : s.k === k ? -1 : 0; const f = Math.max(0, Math.min(4, s.f + d)); d = f - s.f; D.soil[i] = { f, k, d: dayNum(gDay()) }; }
  invAdd(k, n); D.plots[i] = null; if (star > 1) { const L = D.star[k] = fmStock(k).slice(1); L[star - 2] += n; }
  const B = D.book[k] = D.book[k] || { n: 0, s: 0 }, nw = !B.n; B.n++; B.s = Math.max(B.s, star);
  ['reap', fmOn('season') && sea && 'in', FM_BEAN.includes(k) && 'bean', star > 1 && 's2', star > 2 && 's3', need && 'need', FM_RICE.includes(k) && 'rice', gh && 'ghreap'].filter(Boolean).forEach(c => snAdd('farm', c));
  return { k, n, star, soil: d, nw, up: snXp('farm', 4 + (fmOn('season') && sea ? 2 : 0) + (star - 1) * 2 + (nw ? 3 : 0)) };
}

/* ---------- 星星:S.farm.star[k] = [兩顆星的個數, 三顆星的個數],其他都是一顆 ---------- */
/** [一顆星, 兩顆星, 三顆星] 各有幾個。別的場景用掉的,先算一顆星的 */
function fmStock(k) {
  const all = S.inv[k] || 0, s = (fmData().star[k] || [0, 0]), c = Math.min(s[1], all), b = Math.min(s[0], all - c); return [all - b - c, b, c];
}
/** 拿走 n 個某一種星星的作物(預設先拿星星少的) */
function fmTake(k, n, star) {
  const L = fmStock(k); for (let s = star ? star - 1 : 0; n > 0 && s < 3; s++) { const q = Math.min(L[s], n); L[s] -= q; n -= q; invAdd(k, -q); if (star) break; }
  if (L[1] || L[2]) fmData().star[k] = [L[1], L[2]]; else delete fmData().star[k]; if (!S.inv[k]) delete S.inv[k];
}

/* ---------- 種子攤和升級禮物 ---------- */
const fmHash = (a, b) => { let h = Math.imul(a * 31 + b + 7, 2654435761) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; return (h ^ h >>> 13) >>> 0; };
const fmPool = (s = seasonNow().i) => fmPlants().filter(k => !FM_NOSEED.has(k) && fmIn(k, s));
const fmBuyable = 2;      // 每種種子一天幾包
/** 今天的種子攤:3 種當季的種子,每天不一樣,四種田輪流 */
function fmShop() {
  const D = fmData(), d = gDay(), n = dayNum(d); if (!D.shop || D.shop.d !== d) D.shop = { d, b: {} };
  const P = fmPool(), out = [], zs = ['veg', ['orch', 'paddy', 'tea'][n % 3], 'veg', 'orch'];
  zs.forEach((z, j) => { const L = P.filter(k => zoneOf(k) === z && !out.includes(k)); if (L.length && out.length < 3) out.push(L[fmHash(n, j) % L.length]); });
  return out.map(k => ({ k, left: fmBuyable - (D.shop.b[k] || 0) }));
}
function fmBuySeed(k) { const it = fmShop().find(x => x.k === k); if (!it || it.left <= 0 || !spend(FM_COST.seed)) return false; const D = fmData(); D.shop.b[k] = (D.shop.b[k] || 0) + 1; fmSeed(k, 1); snAdd('farm', 'seed'); save(); return true; }
function fmSeed(k, n) { S.seed = S.seed || {}; S.seed[k] = (S.seed[k] || 0) + n; }
/** 升級禮物:新玩法馬上用得到的種子 */
function fmGift(lv) {
  const D = fmData(), fresh = fmPool().filter(k => FM_SE[k] && !D.book[k] && ['veg', 'orch'].includes(zoneOf(k))), a = fresh.length ? fresh : fmPool();
  const L = { 4: ['黃豆', '花生'], 6: ['玉米', '地瓜'], 7: ['南瓜', '番茄'], 8: ['稻米', '糯米'], 9: ['小麥', '稻米'] }[lv] || [a[fmHash(lv, 1) % a.length], a[fmHash(lv, 2) % a.length]];
  new Set(L).forEach(k => fmSeed(k, 2)); save(); return '送你' + [...new Set(L)].map(k => k + '的種子').join('和') + ',各 2 包';
}

/* ---------- 開墾、蓋東西 ---------- */
const fmLandCost = i => i < 16 ? FM_COST.land2 : FM_COST.land3;
function fmLand(i) { const D = fmData(); if (i < 8 || i >= fmPages() * 8 || fmOpen(i) || !spend(fmLandCost(i))) return false; D.land[i] = 1; while (D.plots.length <= i) D.plots.push(null); snAdd('farm', 'land'); save(); return true; }
/** 蓋東西:tower 水塔、bee 蜂箱、trans 插秧機、comb 收割機(各一個) */
const FM_LVOF = { tower: 'water', bee: 'bee', trans: 'trans', comb: 'comb' };
function fmBuild(t) { const T = fmData().tool; if (!FM_LVOF[t] || T[t] || !fmOn(FM_LVOF[t]) || !spend(FM_COST[t])) return false; T[t] = 1; save(); return true; }
function fmCanal(r) { const T = fmData().tool; T.canal = T.canal || {}; if (!T.tower || T.canal[r] || r < 0 || r >= fmPages() * 2 || ![0, 1, 2, 3].some(c => fmOpen(r * 4 + c)) || !spend(FM_COST.canal)) return false; T.canal[r] = 1; snAdd('farm', 'canal'); save(); return true; }
function fmGreen(i) { const T = fmData().tool; T.gh = T.gh || {}; if (!fmOn('gh') || !fmOpen(i) || T.gh[i] || !['veg', 'orch'].includes(ZONES[i % 4].id) || Object.keys(T.gh).length >= FM_GH_MAX || !spend(FM_COST.gh)) return false; T.gh[i] = 1; save(); return true; }

/* ---------- 蜜蜂、插秧機、收割機 ---------- */
const fmFlower = i => { const p = fmData().plots[i]; return !!p && fmOn('bee') && p.w === 2 && !p.bee && FM_BEE.includes(p.k); };
/** 蜜蜂幫所有正在開花的田傳花粉;每 3 塊田存滿一罐蜂蜜。回傳 { n 幾塊, honey 幾罐 } */
function fmPollen() {
  const D = fmData(), L = D.tool.bee ? fmAll().filter(fmFlower) : []; if (!L.length) return null;
  L.forEach(i => { D.plots[i].bee = 1; }); D.tool.hon = (D.tool.hon || 0) + L.length; const honey = Math.floor(D.tool.hon / 3); D.tool.hon %= 3; if (honey) invAdd('蜂蜜', honey); snAdd('farm', 'bee'); save(); return { n: L.length, honey };
}
const fmPaddy = () => fmAll().filter(i => ZONES[i % 4].id === 'paddy' && !fmData().plots[i]);
/** 插秧機:把空的水田都種好,而且澆好第一次水。種子不夠就種到用完 */
function fmTrans(k) { if (!fmData().tool.trans || !FM_RICE.includes(k)) return 0; let n = 0; fmPaddy().forEach(i => { if (fmPlant(i, k)) { fmWater(i); n++; } }); if (n) { snAdd('farm', 'trans'); save(); } return n; }
const fmGold = () => fmAll().filter(i => { const p = fmData().plots[i]; return fmRipe(p) && FM_GRAIN.includes(p.k); });
/** 收割機:把成熟的稻子、麥子都收好,留下的稻稈再變成 1 份堆肥 */
function fmComb() { const D = fmData(), L = D.tool.comb ? fmGold() : []; if (!L.length) return null; const R = L.map(fmReap); D.tool.comp = (D.tool.comp || 0) + 1; snAdd('farm', 'comb'); save(); return R; }

/* ---------- 農夫市集:每天 5 位客人,每位想要的不一樣。賣什麼都可以,剛好是想要的就多賺一半 ---------- */
const FM_CUST = 5, FM_WANT = [
  ['我想買水果,回家當點心。', k => zoneOf(k) === 'orch'], ['我想買菜園裡的東西,晚上要煮湯。', k => zoneOf(k) === 'veg'], ['我想買當季的,最新鮮!', k => !!FM_SE[k] && fmIn(k)],
  ['我要送人,想買兩顆星以上的。', (k, s) => s >= 2], ['我要參加比賽,想買三顆星的。', (k, s) => s >= 3], ['我想買豆子或米,回家慢慢煮。', k => FM_BEAN.includes(k) || FM_GRAIN.includes(k)]
];
const fmGuests = () => [...Object.keys(TM_RES), ...TM_GUEST].filter(f => FRIENDS[f]);
/** 現在第幾位客人:{ j, who, say, ok(k, 星) };今天都招待完就是 null */
function fmCust() {
  const D = fmData(), d = gDay(), n = dayNum(d); if (!D.mk || D.mk.d !== d) D.mk = { d, j: 0 }; const j = D.mk.j; if (j >= FM_CUST) return null;
  const G = fmGuests(), w = FM_WANT[(fmHash(n, 50) + j) % FM_WANT.length]; return { j, who: G[(fmHash(n, 9) + j * 5) % G.length], say: w[0], ok: w[1] };
}
const fmPrice = (k, star, hit) => Math.round(sellPrice(k) * [0, 1.5, 2.5, 4][star] * (hit ? 1.5 : 1));
/** 可以擺攤的作物:[作物, 星, 幾個](留一個當種子) */
const fmGoods = () => fmPlants().flatMap(k => { let sp = fmSpare(k); const L = fmStock(k); return [3, 2, 1].map(s => { const n = Math.min(sp, L[s - 1]); sp -= n; return [k, s, n]; }); }).filter(x => x[2] > 0).sort((a, b) => b[1] - a[1]);
/** 賣給現在的客人,最多 2 個 */
function fmSell(k, star) {
  const c = fmCust(), g = fmGoods().find(x => x[0] === k && x[1] === star); if (!c || !g || !fmOn('star')) return null;
  const n = Math.min(2, g[2]), hit = !!c.ok(k, star), coin = fmPrice(k, star, hit) * n; fmTake(k, n, star); fmData().mk.j++; const net = earn(coin, 'twd', '農夫市集'); snAdd('farm', 'mk'); if (hit) snAdd('farm', 'mkhit'); const up = snXp('farm', hit ? 4 : 2); save(); return { n, hit, coin, net, up };
}
function fmSkip() { if (fmCust()) { fmData().mk.j++; save(); } }

/* ---------- 收成祭:每一季一場 ---------- */
const FM_FEST = 12;      // 這一季收成幾塊田就能辦
const fmFestN = () => Math.min(FM_FEST, fmData().task.s.reap || 0), fmFestDone = () => !!fmData().fest[seasonNow().key];
/** 把 1~3 種作物擺上桌(各用 1 個)。每一季一次 */
function fmFest(ks) {
  const D = fmData(), L = [...new Set(ks)]; if (!fmOn('season') || fmFestDone() || fmFestN() < FM_FEST || !L.length || L.length > 3 || !L.every(k => KIND[k] === 'plant' && fmSpare(k) > 0)) return null;
  L.forEach(k => fmTake(k, 1)); D.fest[seasonNow().key] = 1; const net = earn(40 + 10 * L.length, 'twd', '收成祭'); snAdd('farm', 'fest'); const up = snXp('farm', 20); save(); return { net, up };
}
