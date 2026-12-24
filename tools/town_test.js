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
const last = files.indexOf('farmcare.js'); assert(files.indexOf('grocer.js') > files.indexOf('harbor.js') && last > files.indexOf('harbor.js'), 'grocer.js、farmplay.js、farmcare.js 要在 harbor.js 後面'); assert(files.indexOf('scenekit.js') < files.indexOf('farmdata.js') && files.indexOf('farmdata.js') < files.indexOf('farm.js'), 'scenekit.js、farmdata.js 要在 farm.js 前面');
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

// 16) 場景底座和農場:季節、等級、任務、地力、品質、機器、市集、收成祭
run(`
  const D8 = (y, m, d) => Date.UTC(y, m - 1, d, 4), sk = (y, m, d) => seasonNow(D8(y, m, d)); assert.equal([sk(2026, 3, 1), sk(2026, 6, 1), sk(2026, 9, 1), sk(2026, 12, 1), sk(2027, 1, 15), sk(2027, 2, 28)].map(q => q.i + ':' + q.key).join(), '0:2026-1,1:2026-2,2:2026-3,3:2026-4,3:2026-4,3:2026-4');
  assert.equal(sk(2027, 2, 28).left, 1); assert.equal(sk(2026, 12, 1).left, 90); let r = 0, sum = 0; const n0 = NOW; for (let h = 0; h < 24 * 365; h++) { NOW = D8(2026, 1, 1) + h * 36e5; r += !!weatherNow().rain; sum++; } NOW = n0; assert(r / sum > .1 && r / sum < .5, '下雨的時間 ' + r / sum);
  const q0 = SN.farm.tasks, ids = q0.map(t => t.id); assert(ids.length >= 30); assert.equal(new Set(ids).size, ids.length); assert.equal(SN.farm.lv.length, SN_MAX); ['s', 'm', 'l'].forEach(k => assert(q0.filter(t => t.t === k).length >= 8, k));
  Object.keys(FM_SE).concat(FM_BEAN, FM_BEE, FM_RICE, FM_GRAIN, Object.keys(FM_FACT)).forEach(k => assert.equal(KIND[k], 'plant', '不是作物:' + k)); [0, 1, 2, 3].forEach(s => { ['paddy', 'veg', 'orch', 'tea'].forEach(z => assert(fmPool(s).some(k => zoneOf(k) === z), s + z)); assert(fmPool(s).filter(k => FM_SE[k]).length >= 5, '這一季沒有當季作物'); });`);
vm.runInContext(`
const mkF = (lv, x) => { fresh({ wallet: { twd: 5000, jpy: 0 } }); T0 = S.town; S.farm = { plots: Array(8).fill(null), lv, xp: 0 }; Object.assign(S.farm, x); S.inv = {}; S.seed = {}; return fmData(); };
let T0; const fmPut = (i, k, w = 3) => { const D = fmData(); while (D.plots.length <= i) D.plots.push(null); D.plots[i] = { k, w, last: 0, t: 0 }; };`, C);
// 舊存檔:8 塊田和作物都在(舊的稻草人換成新的,不留),補上新欄位;沒進過農場的不會自己領走見面禮
run(`
  S = migrateSave({ name: '舊', active: 'a', eels: { a: mkEel('甲'), b: mkEel('乙') }, ver: 7, t: 0, inv: { 蔥: 3 }, farm: { plots: [{ k: '蔥', w: 2, last: 5 }, null, { k: '桃子', w: 3, last: 5 }], sc: { veg: 1 }, scN: 0, spSeen: 1 } }); const D = fmData();
  assert.equal(D.plots.length, 8); assert.equal(D.plots[0].w, 2); assert.equal(D.plots[2].k, '桃子'); assert.equal(D.sc, undefined); assert.equal(D.crow.z, 'paddy'); assert.equal(D.lv, 1); assert.equal(S.inv.蔥, 3); assert.equal(fmAll().length, 8); assert.equal(fmReap(2).n >= 3, true); assert.equal(S.ver, SAVE_VER);
  fresh({}); assert.equal(fmData(), null); assert.equal(S.farm, null); snAdd('farm', 'x'); assert.equal(snXp('farm', 5).length, 0);`);
// 等級和任務:每個計數都真的會動、只能領一次、換季只重來季節任務;1 級只看得到 3 個小任務
run(`
  const D = mkF(1); assert.equal(snList('farm', 9).length, 3); assert.equal(snClaim('farm', 's1'), null); S.inv.蔥 = 5; const z = ZONES.findIndex(q => q.id === zoneOf('蔥')); assert(!fmPlant((z + 1) % 4, '蔥'), '要種對田'); assert(fmPlant(z, '蔥')); assert(!fmPlant(z, '蔥')); assert.equal(S.inv.蔥, 4);
  const c = snClaim('farm', 's1'); assert(c); assert.equal(D.xp, 3); assert.equal(snClaim('farm', 's1'), null, '獎勵領了兩次'); assert.equal(snXp('farm', 9999).length, 9); assert.equal(D.lv, 10); assert.equal(D.xp, 0); assert.equal(snXp('farm', 50).length, 0);
  D.task.s.reap = 30; D.task.c.reap = 30; assert(snClaim('farm', 'l1')); assert.equal(snClaim('farm', 'l1'), null); const k0 = D.task.k; const old = NOW; NOW += 100 * 864e5; assert.notEqual(fmData().task.k, k0); assert.equal(D.task.c.reap, 30); assert.equal(D.task.s.reap, undefined); assert(D.task.done.s1); D.task.s.reap = 30; assert(snClaim('farm', 'l1'), '新的一季可以再做一次'); NOW = old;
  assert.equal(SN_NEED.length, SN_MAX - 1); for (let lv = 2; lv <= 10; lv++) { mkF(lv); const n = Object.values(S.seed).reduce((a, b) => a + b, 0); assert(/送你/.test(fmGift(lv))); assert(Object.values(S.seed).reduce((a, b) => a + b, 0) >= n + 2); }`);
// 每一級都有事做:開放中的任務給的經驗,加上收成的經驗,不會卡住(收成一定有經驗)
run(`mkF(1); fmPut(0, '稻米'); const r = fmReap(0); assert(r.nw); assert(S.farm.xp >= 7); assert.equal(fmReap(0), null, '收了兩次');`);
// 收成最少 3 個:所有等級、地力、季節、作物;豆類讓地力變多,一直種一樣會變少,但不會低於 0
run(`
  for (const lv of [1, 4, 10]) for (const f of [0, 1, 3, 4]) for (const k of fmPlants()) { const D = mkF(lv, { soil: { 0: { f, k } } }), i = ZONES.findIndex(z => z.id === zoneOf(k)); D.soil[i] = { f, k }; fmPut(i, k); const r = fmReap(i); assert(r.n >= 3 && r.n <= 6, k + r.n); assert.equal(S.inv[k], r.n); const s = fmSoil(i); assert(s.f >= 0 && s.f <= 4); if (lv >= 4) assert.equal(s.f, FM_BEAN.includes(k) ? Math.min(4, f + 1) : Math.max(0, f - 1)); else assert.equal(s.f, f); }
  const D = mkF(4, { soil: { 1: { f: 1, k: '蔥', d: dayNum(gDay()) } } }); assert.equal(fmSoil(1).f, 1); nextDay(); assert.equal(fmSoil(1).f, 2, '休息一天加 1'); assert(!fmCompost(1)); D.tool.comp = 1; assert(fmCompost(1)); assert.equal(fmSoil(1).f, 4); assert.equal(D.tool.comp, 0); D.tool.comp = 1; assert(!fmCompost(1), '同一塊田不能加兩次');`);
// 堆肥箱:要 3 個多的作物,留一個當種子;時間到才能拿
run(`
  const D = mkF(4), n0 = fmNow; S.inv = { 蔥: 3, 稻米: 2 }; assert(!fmBin(['蔥', '蔥', '蔥'])); assert(!fmBin(['蔥', '蔥'])); assert(fmBin(['蔥', '蔥', '稻米'])); assert.equal(S.inv.蔥 + S.inv.稻米, 2); assert(!fmBin(['蔥', '蔥', '稻米'])); assert.equal(fmBinOut(), 0); D.tool.bin -= FM_COMP_MS; assert.equal(fmBinOut(), 3); assert.equal(fmBinOut(), 0); assert.equal(D.tool.comp, 3);`);
// 星星:個數加起來永遠等於 S.inv;別的地方用掉也不會變負數
run(`
  const D = mkF(5); D.soil[1] = { f: 4, c: 1 }; fmPut(1, '蔥'); const st = fmStars(1), r = fmReap(1); assert.equal(st, 3); assert.equal(r.star, 3); assert.equal(fmStock('蔥').join(), '0,0,' + r.n); S.inv.蔥 += 2; assert.equal(fmStock('蔥')[0], 2); fmTake('蔥', 2); assert.equal(fmStock('蔥').join(), '0,0,' + r.n); S.inv.蔥 = 1; assert.equal(fmStock('蔥').join(), '0,0,1'); fmTake('蔥', 1); assert.equal(S.inv.蔥, undefined); assert.equal(D.star.蔥, undefined); mkF(4); fmPut(1, '蔥'); assert.equal(fmReap(1).star, 1, '5 級才有星星');`);
// 農夫市集:一天 5 位;每一種都留一個;小鎮的訂單還是拿得到
run(`
  const D = mkF(5); fmPlants().forEach(k => { S.inv[k] = 4; }); for (let d = 0; d < 40; d++) { let n = 0, c; while ((c = fmCust())) { assert(FRIENDS[c.who], c.who); const g = fmGoods(), hit = g.filter(x => c.ok(x[0], x[1])); const x = hit[0] || g[0]; if (!x) { fmSkip(); n++; continue; } const w = wallet().twd, r = fmSell(x[0], x[1]); assert(r && r.coin > 0); assert.equal(wallet().twd, w + r.net); n++; } assert.equal(n, FM_CUST); assert.equal(fmSell('蔥', 1), null); nextDay(); }
  while (fmGoods().length) { if (!fmCust()) nextDay(); fmSell(fmGoods()[0][0], fmGoods()[0][1]); } fmPlants().forEach(k => assert(S.inv[k] >= 1, '賣光了 ' + k)); assert(!fmBin(['蔥', '稻米', '桃子'])); T0.lv = 10; tmRoll(T0); T0.ord.forEach(o => o.need.forEach(q => assert(tmSupply(q.t, q.k, q.n), q.k)));`);
// 開墾、水圳、溫室、機器:等級不到或錢不夠都不會扣;只收一次錢
run(`
  let D = mkF(2); assert(!fmLand(8)); assert(!fmBuild('tower')); assert(!fmGreen(1)); assert.equal(wallet().twd, 5000); D = mkF(3); assert(fmLand(8)); assert(!fmLand(8)); assert(!fmLand(16)); assert.equal(wallet().twd, 5000 - FM_COST.land2); S.wallet.twd = 3; assert(!fmLand(9)); assert.equal(S.wallet.twd, 3);
  D = mkF(10); for (let i = 8; i < 24; i++) assert(fmLand(i)); assert.equal(fmAll().length, 24); assert(!fmLand(24)); assert.equal(D.plots.length, 24); assert(!fmCanal(0), '要先有水塔'); ['tower', 'bee', 'trans', 'comb'].forEach(t => { assert(fmBuild(t)); assert(!fmBuild(t)); }); for (let r = 0; r < 6; r++) { assert(fmCanal(r)); assert(!fmCanal(r)); } assert(!fmCanal(6));
  assert(!fmGreen(0), '水田不能蓋'); [1, 2, 5, 6].forEach(i => assert(fmGreen(i))); assert(!fmGreen(9), '最多 4 間');
  [0, 1, 2, 3].forEach(i => fmPut(i, ['稻米', '蔥', '桃子', '茶葉'][i], 0)); assert.equal(fmWaterRow(0).length, 4); assert.equal(fmWaterRow(0).length, 0); assert(D.plots.slice(0, 4).every(p => p.w === 1)); fmPut(4, '稻米', 0); D.tool.canal = {}; fmPut(5, '蔥', 0); assert.equal(fmWaterRow(4).join(), '4');
  S.inv = { 稻米: 4 }; D.plots.fill(null); assert.equal(fmPaddy().length, 6); assert.equal(fmTrans('蔥'), 0); assert.equal(fmTrans('稻米'), 4, '種子不夠就種到用完'); assert.equal(S.inv.稻米, 0); assert(D.plots[0].w === 1 && D.plots[12].w === 1 && !D.plots[16]); assert.equal(fmComb(), null); fmAll().forEach(i => { if (D.plots[i]) D.plots[i].w = 3; }); fmPut(1, '蔥'); const c0 = D.tool.comp || 0, R = fmComb(); assert.equal(R.length, 4); assert.equal(D.tool.comp, c0 + 1); assert(D.plots[1], '不是稻子的不會收'); assert.equal(fmComb(), null);
  fmPut(1, '南瓜', 2); fmPut(5, '番茄', 1); fmPut(6, '蘋果', 2); const b = fmPollen(); assert.equal(b.n, 2); assert.equal(fmPollen(), null); D.plots[1].w = 3; D.soil[1] = { f: 1 }; const r = fmReap(1); assert.equal(r.n, 4, '蜜蜂多 1 個'); fmPut(9, '西瓜', 2); assert.equal(fmPollen().honey, 1); assert.equal(S.inv.蜂蜜, 1);`);
// 不是當季的慢一半,溫室不受影響;下雨自動澆水,剛種下的不會一下子長大;種子攤一天各 2 包
run(`
  const D = mkF(2), se = seasonNow().i, slow = fmPlants().find(k => zoneOf(k) === 'veg' && !fmIn(k)), good = fmPlants().find(k => zoneOf(k) === 'veg' && FM_SE[k] && fmIn(k)); assert(slow && good); assert.equal(fmIvl(1, slow), fmIvl(1, good) * 1.5); D.tool.gh = { 1: 1 }; assert.equal(fmIvl(1, slow), fmIvl(1, good)); D.tool.gh = {};
  const w0 = weatherNow; weatherNow = () => ({ rain: true }); D.plots[1] = { k: good, w: 0, last: fmNow() - 1e9, t: fmNow() }; assert.equal(fmRain(), 1); assert.equal(D.plots[1].w, 1); assert.equal(fmRain(), 0); D.plots[2] = { k: '桃子', w: 0, last: fmDay0() - 9e8, t: 0 }; D.tool.gh = { 1: 1 }; D.plots[1].last = 0; assert.equal(fmRain(), fmNow() >= fmDay0() ? 1 : 0); assert.equal(D.plots[1].w, 1, '溫室淋不到雨'); weatherNow = () => ({ rain: false }); D.plots[3] = { k: '茶葉', w: 0, last: 0, t: 0 }; assert.equal(fmRain(), 0); weatherNow = w0;
  for (let i = 0; i < 60; i++) { const L = fmShop(); assert.equal(L.length, 3); assert.equal(new Set(L.map(x => x.k)).size, 3); L.forEach(x => { assert(fmIn(x.k)); assert(!FM_NOSEED.has(x.k)); }); if (!i) { const k = L[0].k; assert(fmBuySeed(k)); assert(fmBuySeed(k)); assert(!fmBuySeed(k)); assert(!fmBuySeed('沒有')); assert.equal(S.seed[k], 2); assert(fmCan(k)); } nextDay(); }`);
// 收成祭:收成 12 塊才能辦,一季一次
run(`const D = mkF(2); S.inv = { 蔥: 3, 稻米: 1 }; assert.equal(fmFest(['蔥']), null); D.task.s.reap = 12; assert.equal(fmFest([]), null); assert.equal(fmFest(['稻米']), null, '最後一個要留著'); const r = fmFest(['蔥']); assert(r.net > 0); assert.equal(S.inv.蔥, 2); assert.equal(fmFest(['蔥']), null); assert.equal(Object.keys(D.fest).join(), seasonNow().key); NOW += 95 * 864e5; assert(!fmFestDone()); assert.equal(fmFestN(), 0);`);

// 17) 護田:稻草人 3 天看膩、害蟲只會變慢、缺水要省水、小本子 10 頁都學得到(知識句有字)
run(`
  let D = mkF(2); assert(fmFresh()); assert(!fmDress(Object.assign({}, D.crow)), '沒換不算'); nextDay(); nextDay(); nextDay(); assert(!fmFresh()); assert(fmDress({ z: 'tea', h: 1, c: 0, t: 0 })); assert.equal(fmCrowLeft(), 3); assert(fmGuard(3) && !fmGuard(0)); assert.equal(D.task.c.scare, 1); assert(!SHOP.some(i => i.id === 'scarecrow'));
  assert.equal(Object.keys(FM_CARE).length, 10); Object.values(FM_CARE).forEach(x => assert(x.length === 4 && x.every(Boolean))); assert(fmLearn('crow')); assert(!fmLearn('crow')); assert.equal(Object.keys(D.know).length, 1); FM_TOUGH.forEach(k => assert.equal(KIND[k], 'plant')); Object.values(FM_PEST).forEach(x => assert(FM_CARE[x[2]]));
  fmPut(1, '蔥', 0); fmWater(1); assert(!D.plots[1].bug, '3 級以前沒有害蟲'); D = mkF(3); fmPut(1, '蔥', 0); const v0 = fmIvl(1, '蔥'); fmWater(1); assert.equal(D.plots[1].bug, 1, '第一次一定遇得到'); assert(fmIvl(1, '蔥') >= v0); assert.equal(fmIvl(1, '蔥'), GROW.farm.base * waitMul(GROW.farm.skill) * 1.5); assert(fmPestOff(1)); assert.equal(fmPestOff(1), null, '不能處理兩次'); assert.equal(fmIvl(1, '蔥'), v0); assert.equal(D.task.c.pest, 1);
  fmPut(1, '蔥', 3); D.plots[1].bug = 1; assert.equal(fmReap(1).n, 3, '有害蟲還是有 3 個');
  D = mkF(5); D.task.c.pest = 1; D.soil[1] = { f: 3, k: '蔥' }; fmPut(1, '蔥', 0); assert.equal(fmBugP(1), .5); D.soil[1].k = '地瓜'; assert.equal(fmBugP(1), .25); D.tool.lady = 1; assert.equal(fmBugP(1), .125); D.tool.gh = { 1: 1 }; assert.equal(fmBugP(1), 0); [0, 2, 3].forEach(i => { fmPut(i, '稻米', 1); D.plots[i].bug = 1; }); D.tool.gh = {}; assert.equal(fmBugP(1), 0, '最多 3 塊');
  fmPut(3, '茶葉', 3); D.soil[3] = { f: 1 }; const s0 = fmStars(3); D.plots[3].bug = 1; fmPestOff(3, true); assert.equal(D.plots[3].bug, 2); D.soil[3] = { f: 3 }; assert(fmStars(3) >= s0 && fmStars(3) >= 2);`);
run(`
  const w0 = weatherNow; weatherNow = () => ({ rain: false }); let D = mkF(5); assert(!fmArid(), '6 級才有旱災'); D = mkF(6); D.task.c.pest = 1; assert(fmArid()); assert.equal(fmPond().w, 60); assert.equal(D.tool.straw, 6);
  fmPut(1, '蔥', 0); assert.equal(fmUse(1), 3); assert(fmMulch(1)); assert(!fmMulch(1)); assert.equal(D.tool.straw, 5); assert.equal(fmUse(1), 2); D.tool.drip = 1; assert.equal(fmUse(1), 1); fmPut(5, '地瓜', 0); D.plots[5].mu = 1; assert.equal(fmUse(5), 1); fmPut(0, '稻米', 0); assert(!fmMulch(0), '水田不用鋪'); assert(!fmMulch(2), '空地不能鋪');
  fmWater(1); assert.equal(D.pond.w, 59); D.pond.w = 0; fmWater(5); assert.equal(D.plots[5].thin, 1); assert.equal(D.plots[5].w, 1, '沒有水還是澆得到'); assert.equal(D.pond.w, 0); assert(fmFix()); assert(!fmFix(), '一天只能修一次'); assert.equal(D.pond.w, 30); fmWater(5); assert(!D.plots[5].thin); nextDay(); assert.equal(fmPond().w, 59); assert(fmCanFix());
  weatherNow = () => ({ rain: true }); assert(!fmArid()); assert.equal(fmPond().w, 60); assert(!fmFix()); fmWater(1); assert.equal(D.pond.w, 60, '不缺水就不用水池'); fmPut(0, '稻米', 3); const st = D.tool.straw; fmReap(0); assert.equal(D.tool.straw, st + 2); weatherNow = w0;
  let a = 0, dryM = 0, wetM = 0; const n0 = NOW; mkF(6); for (let d = 0; d < 365; d++) { NOW = Date.UTC(2026, 0, 1, 4) + d * 864e5; const m = new Date(NOW).getMonth() + 1, x = fmArid(); a += x; if (m > 10 || m < 5) dryM += x; else wetM += x; } NOW = n0; console.log('缺水的日子一年 ' + a + ' 天(11~4 月 ' + dryM + '、5~10 月 ' + wetM + ')'); assert(a > 40 && a < 220 && dryM > wetM);`);

// 牧場動物的路徑數字個數要對:多或少一個,瀏覽器畫到那裡就停(公牛的肚子曾經因此不見)
run(`
  const N = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 }, bad = [];
  const chk = (h, nm) => [...h.matchAll(/ d="([^"]*)"/g)].forEach(([, d]) => { for (const [, c, a] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) { const n = (a.match(/-?[0-9]*[.]?[0-9]+/g) || []).length, k = N[c.toUpperCase()]; if (k == null || (k ? !n || n % k : n)) bad.push(nm + ' ' + c + a); } });
  Object.keys(SPS).forEach(sp => [{}, { m: 1 }, { f: 1 }, { baby: 1 }, { m: 1, shorn: 1 }].forEach(o => chk(paDraw(sp, o), sp + JSON.stringify(o))));
  Object.keys(PENS).forEach(p => chk(paBarn(p, 'day'), p)); assert.equal(bad.join('; '), '', '路徑寫錯');`);

console.log('小鎮規則測試 ✓');
