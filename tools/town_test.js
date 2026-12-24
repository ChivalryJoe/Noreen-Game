'use strict';
// 小鎮骨架、海灣新區和雜貨舖包裹的規則測試(不開畫面):node tools/town_test.js
// 驗:訂單一定拿得到、連點不會重複給、沒有負數、換日與施工、心願和藍圖、舊存檔補欄位
const fs = require('fs'), vm = require('vm'), path = require('path'), assert = require('assert');
const P = path.join(__dirname, '..'), src = f => fs.readFileSync(path.join(P, f), 'utf8');
// 只載入需要的規則檔;畫面函式用最小的假東西頂著
const el = new Proxy(function () { }, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : k === Symbol.iterator ? function* () { } : el, set: () => true, apply: () => el, construct: () => el, has: () => true });
const ls = {}, C = { console, Math, Date, JSON, setTimeout: () => 0, clearTimeout() { }, setInterval: () => 0, clearInterval() { }, requestAnimationFrame() { }, addEventListener() { }, removeEventListener() { }, performance: { now: () => 0, getEntriesByType: () => [] },
  document: el, navigator: {}, location: { href: 'file:///x', search: '', hash: '', protocol: 'file:' }, localStorage: { getItem: k => ls[k] || null, setItem(k, v) { ls[k] = v; }, removeItem(k) { delete ls[k]; } }, Image: function () { }, fetch: () => Promise.reject(new Error('x')), speechSynthesis: { cancel() { }, getVoices: () => [], addEventListener() { } }, MutationObserver: function () { return { observe() { } }; }, matchMedia: () => ({ matches: false, addEventListener() { } }), getComputedStyle: () => ({}), URL, indexedDB: undefined, CanvasRenderingContext2D: class { fillText() { } } };
C.window = C; C.self = C; C.globalThis = C; vm.createContext(C);
const files = [...src('index.html').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]), upto = files.indexOf('townbay.js'); assert(upto > 0 && files[upto - 1] === 'townmap.js', 'index.html 沒有 townmap.js、townbay.js');
const last = files.indexOf('grocer.js'); assert(last > files.indexOf('harbor.js'), 'grocer.js 要在 harbor.js 後面');
files.slice(0, last + 1).forEach(f => { try { vm.runInContext(src(f), C, { filename: f }); } catch (e) { throw new Error(f + ':' + e.message); } });
vm.runInContext(`
let NOW = Date.UTC(2026, 11, 24, 4); gNow = () => NOW; save = () => {};
const fresh = x => { S = migrateSave(Object.assign({ name: '測', active: 'a', eels: { a: mkEel('甲'), b: mkEel('乙') }, ver: SAVE_VER, t: 0 }, x)); return townData(); };
const nextDay = () => { NOW += 864e5; };
`, C);
const run = s => vm.runInContext('(()=>{' + s + '})()', C);
C.assert = assert;

// 1) 三種存檔:全新、朋友和食材很多、只有水裡的朋友;每張訂單、每個心願都要拿得到
run(`
  const rich = () => ({ friends: Object.keys(FRIENDS), recipes: Object.keys(RECIPES), inv: Object.fromEntries(PLANTS.map(k => [k, 5])), dishes: {}, wallet: { twd: 500, jpy: 0 } });
  for (const [nm, mk] of [['新存檔', () => ({})], ['老玩家', rich], ['只有魚朋友', () => ({ friends: ['milkfish', 'blueWhale', 'pen'] })]]) for (let i = 0; i < 300; i++) {
    const T = fresh(mk()); T.lv = 1 + i % 10; tmRoll(T);
    assert.equal(T.ord.length, 3, nm + ' 訂單沒補滿'); assert.equal(new Set(T.ord.map(o => o.who)).size, 3);
    T.ord.forEach(o => { assert(o.need.length, nm + ' 空訂單'); o.need.forEach(q => { assert(q.n > 0); assert(tmSupply(q.t, q.k, q.n), nm + ' 拿不到:' + q.k); assert(!/肉/.test(q.k)); });
      const raw = o.need.reduce((a, q) => a + (sellPrice(q.k) || 0) * q.n, 0); assert(o.coin > raw, '訂單要比直接賣划算'); });
    const w = T.vis.w; assert(w.t === 'see' ? TM_DECO[w.k].lv <= T.lv && !TM_DECO[w.k].lim : tmSupply(w.t, w.k, w.n), nm + ' 心願拿不到');
    assert(FRIENDS[T.vis.f] && !FRIENDS[T.vis.f].plant && FRIEND_GROUP[T.vis.f] !== 'aq', '訪客不對:' + T.vis.f);
    if (w.t === 'item') assert(tmVeg(w.k) || w.k === '鹽');
  }`);
// 新存檔的農場訂單,進農場就做得到(小麥是加工坊送的,不能叫孩子去農場拿)
run(`const T = fresh({}); assert.equal(tmPool('farm').map(x => x[1]).join(), '蔥'); assert(tmPool('made').some(x => x[1] === '麵粉')); S.farm = { plots: [] }; assert.equal(tmPool('farm').length, 0);`);
// 2) 交訂單:東西夠才能交、只給一次、不會變負數;一天的張數有上限
run(`
  const T = fresh({}); tmRoll(T); let n = 0;
  assert.equal(tmDeliver(T.ord[0].id), null, '東西不夠不能交');
  while (T.ord.length && n < 50) { const o = T.ord[0]; o.need.forEach(q => { if (q.t === 'dish') S.dishes[q.k] = q.n; else S.inv[q.k] = (S.inv[q.k] || 0) + q.n; }); const w0 = wallet().twd, r = tmDeliver(o.id); assert(r); assert.equal(wallet().twd, w0 + r.coin); assert.equal(tmDeliver(o.id), null, '同一張給了兩次'); n++; }
  assert.equal(n, TM_DAILY); assert(Object.values(S.inv).every(v => v >= 0)); assert(T.lv >= 3, '第一天玩滿應該升到 3 級,現在 ' + T.lv);
  nextDay(); tmRoll(T); assert.equal(T.ord.length, 3); assert.equal(T.done, 0); assert.equal(tmRoll(T), null, '同一天不會再換訪客');`);
// 3) 動工:扣錢扣建材、隔天開張、施工中不能再動工;錢不夠不會扣
run(`
  const T = fresh({ wallet: { twd: 1000, jpy: 0 } }); tmRoll(T); T.lv = 2;
  assert(tmWhy(T, 'farm')); assert.equal(tmBuild('farm'), false); assert.equal(wallet().twd, 1000);
  T.wood = 10; assert(tmBuild('farm')); assert.equal(T.wood, 6); assert.equal(wallet().twd, 940); assert.equal(tmLv(T, 'farm'), 1); assert.equal(tmBuild('farm'), false);
  assert(/藍圖/.test(tmWhy(T, 'station'))); nextDay(); assert(tmRoll(T).some(x => /農場/.test(x[1]))); assert.equal(tmLv(T, 'farm'), 2);
  T.bp.push('station'); assert(tmBuild('station')); NOW += 5 * 864e5; tmRoll(T); assert.equal(tmLv(T, 'station'), 1); assert.equal(T.ord.length, 4);`);
// 4) 心願:第 1、2、4 個給藍圖,紀念品 8 種送完改送建材;訪客不會進朋友名單
run(`
  const T = fresh({}); for (let i = 1; i <= 10; i++) { tmRoll(T); const w = T.vis.w; if (w.t === 'see') T.deco.push({ id: w.k, x: 1, y: 1, d: 0 }); else if (w.t === 'dish') S.dishes[w.k] = 9; else S.inv[w.k] = 9; const r = tmGrant(); assert(r); assert.equal(tmGrant(), null); assert.equal(r.bp || '', { 1: 'station', 2: 'florist', 4: 'cafe' }[i] || ''); assert.equal(!!r.sv, i <= 8); nextDay(); }
  assert.equal(S.friends.length, 0); assert.equal(T.wishes, 10);`);
// 5) 果樹:種下第 2 天結果,一天摘一次;慶典條件都做得到
run(`
  const T = fresh({}); tmRoll(T); const t = { id: 'tree', x: 1, y: 1, d: tmToday() }; T.deco.push(t); assert(!tmFruit(t)); nextDay(); assert(!tmFruit(t)); nextDay(); assert(tmFruit(t)); t.p = gDay(); assert(!tmFruit(t)); nextDay(); assert(tmFruit(t));
  T.lv = 10; TM_OLD.forEach(b => T.b[b].lv = 2); TM_BP.forEach(x => T.b[x[1]] = { lv: 1 }); for (let i = 0; i < 5; i++) T.deco.push({ id: 'lamp' }, { id: 'flower' }); assert(TM_FEST.every(f => f.ok(T)));
  assert(Object.values(TM_RES).every(r => r.lv <= 10 && r.st.length === 4)); assert.equal(tmBuy('statue'), false, '沒錢不能買');`);
// 6) 舊存檔:town 補成 null,其他場景的見面禮不會被地圖用掉
run(`
  const d = { name: '舊', active: 'a', eels: { a: mkEel('甲'), b: mkEel('乙') }, ver: 7, t: 0, inv: { 蔥: 3 }, farm: { plots: [{ k: '蔥', w: 3, last: 0 }] } }; S = migrateSave(d); assert.equal(S.town, null); tmRoll(townData()); assert.equal(S.inv.蔥, 3); assert.equal(S.farm.plots[0].w, 3); assert.equal(S.factory, null); assert.equal(S.ranch2, null);`);
// 9) 農場(farm.js):小鎮需要的作物(含加工品、料理缺的原料)、不會自己把小鎮建起來、每種作物都有田和圖
run(`S = migrateSave({ name: '測', active: 'a', eels: { a: mkEel('甲'), b: mkEel('乙') }, ver: SAVE_VER, t: 0 }); assert.equal(Object.keys(farmNeeds()).length, 0); assert.equal(farmReady().length, 0); assert.equal(S.town, null);
  const T = townData(), need = (...q) => { T.ord = [{ id: 1, who: 'rabbit', need: q }]; return JSON.stringify(farmNeeds()); }, it = (k, n) => ({ t: 'item', k, n });
  assert.equal(need(it('蔥', 2)), '{"蔥":2}'); assert.equal(need(it('虱目魚', 2)), '{}'); assert.equal(need(it('麵條', 2)), '{"小麥":2}'); S.inv.麵條 = 2; assert.equal(need(it('麵條', 2)), '{}'); S.inv.麵粉 = 1; assert.equal(need(it('麵條', 3)), '{}');
  S.inv = {}; const r = Object.keys(RECIPES).find(x => Object.keys(RECIPES[x].need).some(k => KIND[k] === 'plant')), k = Object.keys(RECIPES[r].need).find(k => KIND[k] === 'plant'); assert(JSON.parse(need({ t: 'dish', k: RECIPES[r].n, n: 1 }))[k] >= RECIPES[r].need[k]);
  T.ord = []; T.vis = { f: 'cat', w: it('蔥', 1), ok: 0 }; assert.equal(farmNeeds().蔥, 1); T.vis.ok = 1; assert.equal(Object.keys(farmNeeds()).length, 0);
  T.ord = [{ id: 1, who: 'rabbit', need: [it('蔥', 2)] }]; assert.equal(farmReady().length, 0); S.inv.蔥 = 2; assert.equal(farmReady().length, 1);
  Object.keys(KIND).filter(k => KIND[k] === 'plant').forEach(k => { assert(ZONES.some(z => z.id === zoneOf(k)), k); const s = farmShape(k); assert(s === 'self' || FARM_DRAW[s], k + s); for (let w = 0; w < 4; w++) assert(/<svg|fic/.test(farmPlants(k, w)), k + w); });
  assert(ZONES.every(z => FARM_GROUND[z.id])); assert.equal(zoneOf('菱角'), 'paddy'); assert.equal(zoneOf('酸橘'), 'orch');`);

// 10) 海灣新區:條件逐條列出、不夠不扣、當場落成、連點不會扣兩次、升級隔天開張
run(`
  const T = fresh({ wallet: { twd: 59, jpy: 0 } }); T.lv = 2; tmRoll(T); const st = () => JSON.stringify([wallet().twd, T.wood, T.b]);
  assert(!tmOpen(T, 'bay')); assert(!tmOpen(Object.assign({}, T, { lv: 15 }), 'art')); const s0 = st(); ['play', 'apt', 'gym'].forEach(b => { assert(tmWhy(T, b)); assert.equal(tmBuild(b), false); }); assert.equal(st(), s0, '條件不夠卻扣了東西');
  T.lv = 3; T.tot = 5; T.wood = 3; assert.deepEqual(JSON.parse(JSON.stringify(bayConds(T, 'play').map(x => x[1]))), [true, false, false, false]); assert.equal(bayConds(T, 'play')[1][2], '還差 1 張'); assert.equal(bayConds(T, 'play')[2][2], '還差 1 元');
  T.tot = 6; T.wood = 4; assert.equal(tmBuild('play'), false, '59 元不能蓋'); wallet().twd = 100; assert(tmBuild('play')); assert.equal(tmLv(T, 'play'), 1, '要當場落成'); assert.equal(wallet().twd, 40); assert.equal(T.wood, 0); assert.equal(tmBuild('play'), false, '連點又蓋一次'); assert.equal(wallet().twd, 40);
  Object.assign(T, { lv: 5, tot: 15, wishes: 2, wood: 99 }); wallet().twd = 999; T.wishes = 1; assert(/心願/.test(tmWhy(T, 'apt'))); T.wishes = 2; assert(tmBuild('apt') && tmBuild('gym')); assert(tmWhy(T, 'gym').includes('7 級')); T.lv = 7; assert(tmBuild('gym')); assert.equal(tmLv(T, 'gym'), 1); nextDay(); assert(tmRoll(T).some(x => /健身房/.test(x[1]))); assert.equal(tmLv(T, 'gym'), 2);
  assert(/11 級/.test(tmWhy(T, 'gym'))); T.lv = 11; assert(tmBuild('gym')); nextDay(); tmRoll(T); assert.equal(tmLv(T, 'gym'), 3); assert(/最高級/.test(tmWhy(T, 'gym')));
  Object.keys(TM_BLD).forEach(b => [1, 2, 3].forEach(l => assert(/<svg/.test(tmHouse(b, l)) && !/undefined|NaN/.test(tmHouse(b, l)), b + l)));`);
// 11) 15 級上限:11 級以後每級 300 點,滿級不再加;每一級的說明都有內容
run(`const T = fresh({}); T.lv = 10; assert.equal(tmPts(T, 299), 0); assert.equal(tmPts(T, 1), 1); assert.equal(T.lv, 11); assert.equal(tmPts(T, 99999), 4); assert.equal(T.lv, 15); assert.equal(T.pts, 0); assert.equal(tmTitle(1) + tmTitle(5) + tmTitle(14) + tmTitle(15), '小村落小鎮熱鬧大鎮海洋城市'); assert.equal(tmAreaNews(3).length, 2); assert(tmAreaNews(7).length && tmAreaNews(11).length && tmAreaNews(15).length);`);
// 12) 舊存檔(v212 的小鎮):補欄位、訂單數用友好度估算、新建築是還沒蓋
run(`S = migrateSave({ name: '舊', active: 'a', eels: { a: mkEel('甲'), b: mkEel('乙') }, ver: 7, t: 0, town: { pts: 0, lv: 10, wood: 5, b: { farm: { lv: 3 } }, own: {}, deco: [], fr: { rabbit: 9, otter: 4 }, st: {}, day: '', done: 0, ord: [], vis: null, wishes: 3, bp: [], met: { cat: 'x' }, sv: 3, fest: { max: 'x' }, sup: null, tea: '', gift: '', nid: 9, intro: 1 } });
  const T = townData(); assert.equal(T.tot, 13); assert.equal(T.home.length, 0); assert.equal(tmLv(T, 'gym'), 0); tmRoll(T); assert.equal(T.lv, 10); assert(T.ord.length); townData(); assert.equal(T.tot, 13);`);
// 13) 公寓:只有完成過心願的朋友能住、不超過房間數、每天每位加 1 點只加一次、住客不再當訪客
run(`
  const L = ['cat', 'duck', 'gull', 'bat', 'swallow', 'milkfish'], T = fresh({ friends: L }); T.b.apt = { lv: 1 }; assert.equal(bayMayLive(T).length, 0); L.slice(0, 5).concat('capybara').forEach(f => { T.met[f] = 'x'; }); assert.equal(bayMayLive(T).join(), L.slice(0, 5).join(), '不認識的臨時訪客不能住');
  assert.equal(bayMove('capybara', true), false); L.slice(0, 4).forEach(f => assert(bayMove(f, true))); assert.equal(bayMove('cat', true), false); assert.equal(bayMove('swallow', true), false, '只有 4 間'); T.lv = 5; tmRoll(T); assert.equal(T.pts, 4); assert.equal(tmRoll(T), null); assert.equal(T.pts, 4); assert.equal(T.vis.f, 'swallow');
  assert(bayMove('cat', false)); assert.equal(bayMove('cat', false), false); assert(bayMayLive(T).includes('cat')); T.lv = 1; T.pts = 29; tmLvPend = 0; nextDay(); tmRoll(T); assert.equal(T.lv, 2); assert.equal(tmLvPend, 1);`);
// 14) 每日獎勵只給一次;海灣訪客最多 2 位、在對的地方、每位都有自我介紹
run(`
  const T = fresh({ friends: Object.keys(FRIENDS), wallet: { twd: 0, jpy: 0 } }), e = S.eels.a; e.mood = e.energy = 50; assert(bayDaily('gymD', 0)); assert.equal(e.mood + e.energy, 120); assert.equal(T.pts, 5); assert.equal(bayDaily('gymD', 0), null); assert.equal(e.energy, 60); assert.equal(bayDaily('playD', 10).net, 10); assert.equal(bayDaily('playD', 10), null); assert.equal(wallet().twd, 10); assert.equal(e.energy, 60); nextDay(); assert(bayDaily('gymD', 0));
  tmRoll(T); for (let i = 0; i < 200; i++) { const v = bayVisit(T); assert.equal(v.length, 2); assert.equal(bayVisit(T).join(), v.join()); assert(v.some(f => bayWhere(f) !== 'land') && v.some(f => bayWhere(f) === 'land')); v.forEach(f => assert(!BAY_NO.has(f) && !FRIENDS[f].plant && !TM_RES[f])); nextDay(); tmRoll(T); }
  Object.keys(FRIENDS).forEach(f => assert(typeof FRIENDS[f].line === 'string' && FRIENDS[f].line, f + ' 沒有自我介紹')); [...BAY_FRESH, ...BAY_SHORE, ...BAY_NO].forEach(f => assert(FRIENDS[f], '沒有這個朋友:' + f)); assert.equal(bayWhere('koi') + bayWhere('clown') + bayWhere('polarBear') + bayWhere('turtle'), 'pondsealandsea'); assert.equal(bayVisit(fresh({})).length, 0);`);
// 15) 雜貨舖包裹:份數上限、材料當場放進包裹、多賺兩成、連點不重複、換日重算、舊存檔補欄位、喜好一次記住一次
run(`
  assert.equal(Object.keys(WR_LIKE).sort().join(), Object.keys(TM_RES).sort().join()); assert(Object.values(WR_LIKE).every(l => WR_PAPER[l.p] && WR_RIB[l.r] && WR_TILE[l.p]));
  const T = fresh({ shop: { own: { sh_bear: 1 } } }); tmRoll(T); const mk = (id, who, n) => ({ id, who, need: [{ t: 'item', k: '蔥', n }], why: 0, coin: 20, pts: 11, wood: 1 });
  T.ord = [mk(101, 'rabbit', 2), mk(102, 'otter', 2), mk(103, 'blackBear', 1), mk(104, 'owl', 1)]; S.inv = { 蔥: 1 };
  assert.equal(wrWrap(101, 0, 0), false, '材料不夠不能包'); assert.equal(S.inv.蔥, 1); S.inv.蔥 = 2; assert.equal(wrWrap(101, 9, 0), false); assert.equal(wrWrap(101, 0, 9), false); assert(wrWrap(101, 0, 1)); assert.equal(S.inv.蔥, undefined, '材料要放進包裹'); assert.equal(wrWrap(101, 0, 0), false, '包了兩次'); assert.equal(S.shop.wn, 1); assert.equal(S.shop.own.sh_bear, 1);
  assert(tmReady(T.ord[0])); assert(!tmReady(T.ord[1]), '同一份材料不能用兩次'); assert.equal(JSON.stringify(farmNeeds(k => k === '蔥')), '{"蔥":' + (4 + (T.vis.w.k === '蔥' ? T.vis.w.n : 0)) + '}');
  const w0 = wallet().twd, r = tmDeliver(101); assert.equal(r.coin, 24); assert.equal(wallet().twd, w0 + 24); assert.equal(r.th.hit, 1); assert.equal(r.th.nw, 1); assert.equal(S.shop.like.rabbit, 1); assert.equal(tmDeliver(101), null); assert(!S.inv.蔥);
  S.inv.蔥 = 9; assert(wrWrap(102, 0, 0)); assert(wrWrap(103, 2, 1)); assert.equal(wrLeft(T), 0); assert.equal(wrWrap(104, 4, 2), false, '1 級一天只能包 3 份'); T.b.shop.lv = 2; assert.equal(wrLeft(T), 2); T.b.shop.lv = 3; assert.equal(wrLeft(T), 4); T.b.shop.lv = 1;
  const p = tmDeliver(104); assert.equal(p.coin, 20); assert.equal(p.th, null, '沒包的訂單照舊'); assert.equal(tmDeliver(102).th.hit, 0); assert.equal(S.shop.like.otter, undefined); const q = tmDeliver(103); assert.equal(q.th.nw, 3);
  T.ord = [mk(105, 'blackBear', 1), mk(106, 'rabbit', 1)]; nextDay(); assert.equal(wrLeft(T), 3); assert(wrWrap(105, 2, 1)); assert(wrWrap(106, 1, 0)); nextDay(); tmRoll(T); assert(T.ord.some(o => o.id === 105 && o.wr), '包好的隔天還在'); assert.equal(tmDeliver(105).th.nw, 0); assert.equal(tmDeliver(106).th.nw, 2); assert.equal(S.shop.like.rabbit, 3);
  const o = fresh({}); assert.equal(S.shop, null); assert.equal(wrLeft(o), 3); assert.equal(JSON.stringify(S.shop.own), '{}');
  // 小鰻做的料理也能包
  S.dishes = { 烤魷魚: 1 }; o.ord = [{ id: 9, who: 'owl', need: [{ t: 'dish', k: '烤魷魚', n: 1 }], why: 0, coin: 30, pts: 9, wood: 2 }]; assert(wrWrap(9, 4, 2)); assert.equal(S.dishes.烤魷魚, 0); assert.equal(tmDeliver(9).th.hit, 3);`);

console.log('小鎮規則測試 ✓');
