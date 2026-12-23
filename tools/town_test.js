'use strict';
// 小鎮骨架的規則測試(不開畫面):node tools/town_test.js
// 驗:訂單一定拿得到、連點不會重複給、沒有負數、換日與施工、心願和藍圖、舊存檔補欄位
const fs = require('fs'), vm = require('vm'), path = require('path'), assert = require('assert');
const P = path.join(__dirname, '..'), src = f => fs.readFileSync(path.join(P, f), 'utf8');
// 只載入需要的規則檔;畫面函式用最小的假東西頂著
const el = new Proxy(function () { }, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : k === Symbol.iterator ? function* () { } : el, set: () => true, apply: () => el, construct: () => el, has: () => true });
const ls = {}, C = { console, Math, Date, JSON, setTimeout: () => 0, clearTimeout() { }, setInterval: () => 0, clearInterval() { }, requestAnimationFrame() { }, addEventListener() { }, removeEventListener() { }, performance: { now: () => 0, getEntriesByType: () => [] },
  document: el, navigator: {}, location: { href: 'file:///x', search: '', hash: '', protocol: 'file:' }, localStorage: { getItem: k => ls[k] || null, setItem(k, v) { ls[k] = v; }, removeItem(k) { delete ls[k]; } }, Image: function () { }, fetch: () => Promise.reject(new Error('x')), speechSynthesis: { cancel() { }, getVoices: () => [], addEventListener() { } }, MutationObserver: function () { return { observe() { } }; }, matchMedia: () => ({ matches: false, addEventListener() { } }), getComputedStyle: () => ({}), URL, indexedDB: undefined, CanvasRenderingContext2D: class { fillText() { } } };
C.window = C; C.self = C; C.globalThis = C; vm.createContext(C);
const files = [...src('index.html').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]), upto = files.indexOf('townmap.js'); assert(upto > 0, 'index.html 沒有 townmap.js');
files.slice(0, upto + 1).forEach(f => { try { vm.runInContext(src(f), C, { filename: f }); } catch (e) { throw new Error(f + ':' + e.message); } });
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

console.log('小鎮規則測試 ✓');
