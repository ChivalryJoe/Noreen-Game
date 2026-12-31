// 「旅行去!」日記、評分、護照、存成圖片、導遊團、晚上、家長密碼。不截圖。用法:node tools/trip_test/diary.js
const { run } = require('./lib');
run('diary', async ({ open, ok, wait }) => {
  const [pg, er] = await open({ live: '新北市淡水區', twd: 5000 });
  const test = async (m, fn, a) => { const r = await pg.evaluate(fn, a); ok(r === true, r === true ? m : m + ' → ' + JSON.stringify(r).slice(0, 500)); };
  await pg.evaluate(() => {
    // 假的旅行:走過 ids,花費和借錢照 o
    window.mk = (ids, o = {}) => Object.assign({ id: 'T' + (window.mkN = (window.mkN || 0) + 1), d0: gDay(), days: 1, day: 1, min: 480, rest: 0, at: 'home', stops: ids.map((id, i) => ({ id, day: 1, way: 'save', in: 1 })), stays: [], env: {}, back: { twd: 0, jpy: 0 }, pre: [], plan: { twd: 200, jpy: 0 }, add: [], log: [], help: [], tour: null, snap: { f: S.friends.length, c: Object.keys(S.cards) }, met: [], plant: [], gp: 0, end: 1 }, o);
    window.now0 = Date.now; window.setD = d => { const k = d && Date.parse(d + 'T12:00:00') - now0(); Date.now = d ? () => now0() + k : now0; S.clock = { max: 0 }; };      // 改今天的日期;不給就變回來
    window.wipe = () => { S.trip = S.trips = S.rate = S.guide = null; S.stamps = []; S.did = {}; S.played = {}; S.prog = {}; S.home.gift = {}; S.friends = []; };
    window.key = async p => { const o = [...document.querySelectorAll('.pr-ov')].pop(); for (const c of [...p, '好了']) [...o.querySelectorAll('.pr-k')].find(b => { const x = b.cloneNode(true); x.querySelectorAll('.p,.b,.sy,.tn,rt').forEach(e => e.remove()); return x.textContent.replace(/[ㄅ-ㄩˊˇˋ˙]/g, '') === c; }).click(); await new Promise(r => setTimeout(r, 60)); };
    window.txt = () => stage.textContent.replace(/[ㄅ-ㄩˊˇˋ˙\s]/g, '');
    window.pick = t => { const b = [...document.querySelectorAll('.overlay .btn, .scr .btn, .btn')].reverse().find(b => b.textContent.replace(/[ㄅ-ㄩˊˇˋ˙\s]/g, '').includes(t)); if (!b) throw Error('沒有按鈕 ' + t); b.click(); };
  });

  /* ---------- 日記 ---------- */
  await test('日記:路線、朋友、明信片、吃的、買的、植物卡、花費、多領、借錢、需要想要都有', () => {
    wipe(); const t = mk(['sanxia', 'daxi']); t.stops.push({ id: 'yingge', day: 1, way: 'save' }); S.friends.push('mochi'); saveCard('mine_sanxia', '三峽的明信片', '<rect/>', null); t.met = ['mochi', 'dot']; t.plant = ['bulbul'];
    t.log = [{ k: 'car', n: 9, c: 'twd' }, { k: 'car', n: -2, c: 'twd' }, { k: 'gate', n: 0, c: 'twd', x: '三峽' }, { k: 'food', n: 5, c: 'twd', x: '金牛角' }, { k: 'wear', n: 20, c: 'twd', x: '背包' }, { k: 'souv', n: 15, c: 'twd', x: '藍染手帕', need: 0 }, { k: 'pot', n: 30, c: 'jpy', x: '盆栽' }];
    t.add = [{ src: 'wallet', n: 10, c: 'twd' }, { src: 'bank', n: 20, c: 'twd' }, { src: 'wallet', n: 5, c: 'twd' }]; t.help = [{ k: 'bed', n: 50, free: 0 }, { k: 'bank', n: 30, free: 0 }];
    const p = diaryMake(t), J = JSON.stringify, bad = [J(p.route) === '["sanxia","daxi"]', J(p.met) === '["mochi","dot"]', J(p.cards) === '["mine_sanxia"]', J(p.ate) === '["金牛角"]', J(p.buy) === '["背包","藍染手帕","盆栽"]', J(p.plant) === '["bulbul"]', J(p.spent.car) === '[7,0]', J(p.spent.buy) === '[35,0]', J(p.spent.plant) === '[0,30]', J(p.add) === '{"wallet":[15,0],"bank":[20,0]}', p.fam[0].k === 'bed' && p.bank === 30, p.want.length === 1 && p.want[0].need === 0, p.fx > 0, diaryMake(t) === p && S.trips.length === 1, diaryMake(mk([])) === null].map((v, i) => v ? 0 : i + 1).filter(Boolean); delete S.cards.mine_sanxia; return bad.length ? bad : true;
  });
  await test('日記:景點成就只寫在第一次拿到的那趟;同一天兩趟、跨日、沒有日期的舊存檔都對', () => {
    wipe(); S.feat = { sanxia: '2026-03-05', npm: '2026-03-06', daxi: '2026-04-01' }; S.trips = [];
    const tr = (id, d0, d1, route) => { const p = diaryMake(mk(route)); Object.assign(p, { id, d0, d1 }); return p; };
    const a = tr('F1', '2026-03-05', '2026-03-05', ['npm', 'daxi']), b = tr('F2', '2026-03-05', '2026-03-06', ['sanxia', 'npm']), c = tr('F3', '2026-03-05', '2026-03-06', ['sanxia', 'yingge']), J = JSON.stringify;
    const r = [dyFeats(a), dyFeats(b), dyFeats(c)]; if (J(r) !== '[[],["sanxia","npm"],[]]') return r;
    diaryShow('F2'); if (!txt().includes('拿到的景點成就') || !txt().includes(FEATS.sanxia.t)) return 'F2 沒寫'; diaryShow('F3'); if (txt().includes('拿到的景點成就')) return 'F3 多寫了';
    S.feat = null; return !dyFeats(b).length;
  });
  await test('評分:平均、次數、改分數不重複算、短評最多 3 個、清掉、亂填不收', () => {
    wipe(); const a = diaryMake(mk(['sanxia', 'daxi'])).id, b = diaryMake(mk(['sanxia'])).id; if (rateOf('sanxia') || rateTxt('sanxia')) return 1;
    rateSet(a, 'sanxia', 5, [0, 1, 2, 3]); rateSet(b, 'sanxia', 4, [0]); if (rateTxt('sanxia') !== '我的評分 ★ 4.5(2 次)' || S.rate.sanxia.tag[0] !== 2 || S.rate.sanxia.tag[3]) return S.rate;
    rateSet(a, 'sanxia', 2, [1]); rateSet(a, 'sanxia', 2, [1]); const r = S.rate.sanxia; if (r.n !== 2 || r.sum !== 6 || r.tag[0] !== 1 || r.tag[1] !== 1 || r.tag[2]) return r;
    if (rateSet(a, 'npm', 5) || rateSet(a, 'sanxia', 9) || rateSet('x', 'sanxia', 3)) return 2; rateSet(a, 'sanxia', 0); if (rateOf('sanxia').n !== 1 || dyPage(a).star.sanxia) return 3; rateSet(b, 'sanxia', 0); return !S.rate.sanxia || 4;
  });
  await test('評分:亂按 3000 次,總分永遠等於日記加起來', () => {
    wipe(); const ids = LOCS.slice(0, 6).map(l => l.id), T = [1, 2, 3, 4].map(() => diaryMake(mk(ids)).id); for (let i = 0; i < 3000; i++) rateSet(rand(T), rand(ids), Math.floor(Math.random() * 6), [0, 1, 2, 3, 4, 5, 6].filter(() => Math.random() < .3));
    return ids.every(id => { const v = S.trips.map(p => p.star[id]).filter(Boolean), r = S.rate[id] || { n: 0, sum: 0, tag: {} }; return r.n === v.length && r.sum === v.reduce((n, x) => n + x[0], 0) && Object.values(r.tag).reduce((a, b) => a + b, 0) === v.reduce((n, x) => n + x[1].length, 0); });
  });
  await test('最喜歡的一站:最高分只有一站就先選好,可以改;整趟平均', () => { wipe(); const p = diaryMake(mk(['sanxia', 'daxi', 'yingge'])); rateSet(p.id, 'sanxia', 5); rateSet(p.id, 'daxi', 4); rateSet(p.id, 'yingge', 4); if (dyFav(p) !== 'sanxia' || dyTrip(p) !== 4.3) return [dyFav(p), dyTrip(p)]; rateSet(p.id, 'daxi', 5); if (dyFav(p)) return 2; p.fav = 'yingge'; return dyFav(p) === 'yingge'; });
  const size = await pg.evaluate(() => { wipe(); for (let i = 0; i < 45; i++) { const t = mk(['sanxia', 'daxi', 'yingge', 'npm', 'yangming', 'beitou']); t.met = S.friends.slice(0, 4); t.log = 'car bed gate food souv'.split(' ').flatMap(k => [1, 2, 3].map(n => ({ k, n: 12, c: 'twd', x: '名產' + n }))); const p = diaryMake(t); p.route.forEach((r, j) => rateSet(p.id, r, j % 5 + 1, [0, 1, 2])); } const L = S.trips.map(p => JSON.stringify(p).length); return { one: L[44], old: L[0], all: L.reduce((a, b) => a + b, 0), n: S.trips.length, full: S.trips.filter(dyFull).length, r: rateOf('sanxia'), no: rateSet(S.trips[0].id, 'sanxia', 5), keys: Object.keys(S.trips[0]).join() }; });
  console.log(`  一頁日記 ${size.one} 位元組,只剩路線的 ${size.old};45 趟共 ${(size.all / 1024).toFixed(1)} KB`);
  ok(size.n === 45 && size.full === 40 && size.keys === 'id,d0,d1,route' && size.r.n === 45 && !size.no, '日記完整留 40 趟,更早的只剩日期和路線,評分還在');

  /* ---------- 護照 ---------- */
  await test('護照:每個景點剛好一格,台灣 22 區、日本 9 區', () => { const A = ppAreas(), all = A.flatMap(a => a.ls.map(l => l.id)); return A.filter(a => !a.jp).length === 22 && A.length === 31 && A.every(a => a.ls.length) && all.length === LOCS.length && new Set(all).size === LOCS.length; });
  await test('抵達就蓋章、不重複;集滿一區只送一次,不送錢;進得了佈置', () => {
    wipe(); const w = JSON.stringify(S.wallet), A = ppAreas().find(a => a.n === '基隆市'); if (!stampGo(A.ls[0]) || stampGo(A.ls[0]) || S.stamps.length !== 1 || S.home.gift.pp_基隆市) return 1;
    A.ls.forEach(stampGo); if (S.home.gift.pp_基隆市 !== 1) return 2; A.ls.forEach(stampGo); stampSync(); return S.home.gift.pp_基隆市 === 1 && Object.keys(S.home.gift).length === 1 && JSON.stringify(S.wallet) === w && dyDecor().length === 1 && dyDecor()[0].id === 'pp_基隆市';
  });
  await test('舊存檔:去過的都有章、沒去過的沒有、可以重複呼叫', () => { wipe(); S.stamps = ['oldst']; S.did = { fort: ['x'], wharf: [], 沒有這裡: ['x'] }; S.played = { bali: ['quiz'], npm: [] }; S.prog = { beitou: 2, zoo: 0 }; const n = stampSync(); return n === 3 && !stampSync() && S.stamps.slice().sort().join() === 'bali,beitou,fort,oldst' || S.stamps; });
  await pg.evaluate(() => { document.querySelectorAll('.dy-pop').forEach(e => e.remove()); wipe(); home(); stampGo(locBy('sanxia')); });
  ok(await wait(pg, () => { const e = document.querySelector('.dy-pop'); return e && getComputedStyle(e).pointerEvents === 'none'; }) && await wait(pg, () => !document.querySelector('.dy-pop')), '蓋章動畫不擋點擊,會自己消失');

  /* ---------- 導遊團 ---------- */
  await test('導遊:路線的站都在、每一站都有話說、離島和沒去的團不會亂講', () => { const bad = Object.keys(GU).flatMap(g => [FRIENDS[g] ? '' : g, ...GU[g].r.flat().map(id => locBy(id) && guKnow(locBy(id)) && !/undefined/.test(guKnow(locBy(id))) ? '' : g + id)]).filter(Boolean); return !bad.length || bad; });
  const tours = await pg.evaluate(() => { wipe(); const none = {}, bad = []; let n = 0; for (const a of areas()) { S.settings.live = a.k; const L = tourList({ home: a }); n += L.length; if (L.length < 7) none[a.k] = 7 - L.length; for (const T of L) { const q = trQuote(trMake({ ids: T.ids, days: T.days, way: {}, stays: {}, back: 'save', twd: 0, tour: { g: T.g, days: T.days, fee: T.fee, c: T.c } })); if (q.late.length || q.last !== T.days || T.fee !== gm(TOUR_FEE[T.days]) || T.ids.length < 2 || new Set(T.ids).size !== T.ids.length) bad.push(a.k + T.n); } } S.settings.live = '新北市淡水區'; return { none, bad, n }; });
  console.log('  團比較少的地方:' + JSON.stringify(tours.none)); ok(!tours.bad.length && Object.keys(tours.none).length <= 3, `台灣的團:102 個住處共 ${tours.n} 團,每一團都走得完、團費對 ${tours.bad.slice(0, 5)}`);
  await test('日本一日團:人在日本才有,650 円,早上走得完,去過的不排', () => { const f = (id, min, been = []) => { S.trip = mk(been); S.trip.end = 0; S.trip.at = 'stay:' + id; S.trip.min = min; const L = tourList({ jp: true }); S.trip = null; return L; }, a = f('asakusa', 480), n = 'asakusa osaka fushimi sapporo nagoya fukuoka hiroshima shuri'.split(' ').filter(i => f(i, 480).length); S.trip = null; return tourList({ jp: true, here: locBy('npm') }).length === 0 && a[0].fee === 650 && a[0].c === 'jpy' && a[0].days === 1 && n.length === 8 && !f('asakusa', 1100).length && !f('asakusa', 480, ['ueno', 'tsukiji']).some(T => T.ids.includes('ueno')) || n; });
  await test('跟團:每一站一句、第一站打招呼;跟 3 次變朋友,小紀念只送一次;沒走完不算', () => {
    wipe(); const ids = ['sanxia', 'yingge', 'daxi'], go = (all = 1) => { const t = mk(ids, { tour: { g: 'mochi', days: 1, fee: 120, c: 'twd' } }); t.stops.forEach(s => s.tr = 1); if (!all) delete t.stops[2].in; S.trip = t; const n = ids.map(i => guideNote(locBy(i))), x = guideNote(locBy('npm')), y = guidePass(locBy('npm')); S.trip = null; return [n, x, y, diaryMake(t)]; };
    const a = go(); if (!a[0].every(t => t.startsWith('麻糬說:「')) || !a[0][0].includes('啾啾') || a[0][1].includes('啾啾') || a[1] || a[2] || a[3].tour.gift !== 1 || S.friends.includes('mochi')) return a; if (go(0)[3].tour.n || S.guide.mochi !== 1) return 2;
    const b = go(), c = go(); return b[3].tour.gift === 0 && c[3].tour.pal === 1 && S.friends.filter(f => f === 'mochi').length === 1 && go()[3].tour.pal === 0 && S.guide.mochi === 4 && S.home.gift.gu_mochi === 1;
  });
  await test('真的跟每一種團走完一趟:出發 → 每一站 → 過夜 → 回家 → 日記', () => {
    const bad = []; for (const T of tourList()) {
      wipe(); S.fam = null; wallet().twd = 3000; const r = trStart(trMake({ ids: T.ids, days: T.days, way: {}, stays: {}, back: 'save', twd: T.fee + 100, tour: { g: T.g, days: T.days, fee: T.fee, c: 'twd' } })); if (!r.ok) { bad.push([T.n, r]); continue; }
      for (let k = 0; k < 20; k++) { const i = S.trip.stops.findIndex(x => !x.in); if (i < 0) break; if (S.trip.stops[i].day > S.trip.day) { const n = trNight(); if (!n.ok) { bad.push([T.n, 'night', n]); break; } continue; } const g = trGo(i); if (!g.ok) { bad.push([T.n, S.trip.stops[i].id, g]); break; } if (!guideNote(trHere())) bad.push([T.n, '沒有話說']); stampGo(trHere()); }
      for (let k = 0; k < 6 && !S.trip.end; k++) trHomeStep(trHomeQuote().next); const p = trClose(); if (S.trip || !p.route || p.route.length !== T.ids.length || !p.tour || p.tour.n !== 1 || S.stamps.length !== T.ids.length || p.spent.tour[0] !== T.fee || wallet().twd !== 3000 - T.fee || p.days !== T.days) bad.push([T.n, p, wallet().twd]);
    } wallet().twd = 5000; return !bad.length || bad;
  });
  await test('導遊路過:一趟最多一次、不連續兩趟、沒在旅行沒有', () => {
    wipe(); const L = locBy('sanxia'); for (let i = 0; i < 50; i++) if (guidePass(L)) return 1; let hit = 0, last = 0; for (let k = 0; k < 200; k++) { S.trip = mk(['sanxia'], { end: 0 }); let n = 0; for (let i = 0; i < 12; i++) if (guidePass(L)) n++; if (n > 1 || (n && last)) return [k, n, last]; hit += n; last = n; const t = S.trip; S.trip = null; diaryMake(t); } S.trip = mk([], { end: 0 }); const far = guidePass(locBy('foguang')); S.trip = null; return hit > 40 && hit <= 100 && !far || hit;
  });

  /* ---------- 晚上 ---------- */
  await test('晚上的選項:夜市要在附近,螢火蟲看月份,每個地方都能看星星', () => {
    wipe(); const K = (id, m) => { setD(`2027-${m}-10`); return nightList(locBy(id)).map(x => x.k); };
    try { return K('shilin', '01').includes('market') && !K('yushan', '01').includes('market') && K('neiwan', '04').includes('glow') && !K('neiwan', '08').includes('glow') && K('fenqihu', '12').includes('glow') && !K('mazu', '04').includes('glow') && LOCS.every(l => nightList(l).some(x => x.k === 'star')) && areas().every(a => nightList(a).length) && LOCS.some(l => nightList(l).some(x => x.k === 'night')); } finally { setD(); }
  });
  const night = async (id, k, m, act) => {
    await pg.evaluate(([id, m]) => { wipe(); wallet().twd = 500; S.trip = mk(['sanxia'], { end: 0 }); S.trip.at = 'stay:' + id; S.trip.env = { car: { twd: 0, jpy: 0 }, bed: { twd: 0, jpy: 0 }, gate: { twd: 0, jpy: 0 }, own: { twd: 200, jpy: 0 } }; if (m) setD(`2027-${m}-10`); window.nd = 0; nightDo(() => { nd++; }); }, [id, m]);
    const there = await pg.evaluate(k => { const b = k ? document.querySelector(`.gu-c [data-k="${k}"]`) : 1; if (k && b) b.click(); else if (!k) { const g = document.querySelector('.tr-foot2 .btn'); g.click(); g.click(); } return !!b; }, k);
    if (act) await act(); await pg.evaluate(() => setD()); const fin = there && await wait(pg, () => nd === 1, null, 15000); await pg.waitForTimeout(120); const n = await pg.evaluate(() => { const x = nd; S.trip = null; document.querySelectorAll('.overlay').forEach(e => e.remove()); return x; }); ok(fin && n === 1, `晚上:${k || '直接睡(連按兩下)'} 做完只繼續一次`);
  };
  await pg.evaluate(() => { window.bf0 = befriend; befriend = (l, f, n) => { window.bf = l.id + f; n(); }; });      // 認識新朋友的畫面是舊的,別的測試有驗
  await night('sanxia', '');
  await night('shilin', 'market', 0, async () => { await pg.evaluate(() => document.querySelector('.gu-c [data-r]').click()); await wait(pg, () => document.querySelector('.sh-eat')); await pg.evaluate(() => { document.querySelector('.overlay .btn').click(); pick('去睡覺'); }); });
  await night('sanxia', 'star', 0, () => pg.evaluate(async () => { document.querySelectorAll('.gu-st')[2].click(); if (document.querySelectorAll('.gu-st.on').length) throw Error('跳著點也算'); document.querySelectorAll('.gu-st').forEach(e => e.click()); await new Promise(r => setTimeout(r, 100)); document.querySelector('.dopt .btn').click(); }));
  await night('neiwan', 'glow', '04'); ok(await pg.evaluate(() => bf === 'neiwanfirefly'), '賞螢:沒認識的螢火蟲會去認識');
  await night(await pg.evaluate(() => { wipe(); return LOCS.find(l => l.country === 'tw' && nightList(l).some(x => x.k === 'night')).id; }), 'night', 0, () => pg.evaluate(() => { bf = ''; S.friends = Object.keys(FRIENDS); document.querySelector('.dbx [data-d=hit]').click(); }));
  ok(await pg.evaluate(() => { const r = bf === ''; befriend = bf0; return r; }), '夜行動物:認識的朋友打完招呼就好');
  await pg.evaluate(() => { wipe(); S.trip = mk(['sanxia'], { end: 0 }); S.trip.at = 'stay:neiwan'; setD('2027-04-10'); window.nd = 0; nightDo(() => nd++); document.querySelector('[data-k=glow]').click(); stage.querySelector('.bk').click(); setD(); });
  ok(await pg.evaluate(() => !!document.querySelector('.gu-c') && nd === 0), '晚上的活動按返回,會回到選單'); await pg.evaluate(() => { S.trip = null; });

  /* ---------- 家長密碼 ---------- */
  await pg.evaluate(() => { localStorage.removeItem('noreen_parent'); home(); window.got = 0; parentAsk(() => got++); });
  ok(await pg.evaluate(() => { pick('之後再設'); return got === 1; }), '第一次請大人設,可以之後再設'); ok(await pg.evaluate(() => { parentAsk(() => got++); return got === 2 && !document.querySelector('.overlay:not(.out)'); }), '說過之後再設,就不再問');
  await test('還沒設:家長確認進不去,會請大人先設', () => { got = 0; parentGate(() => got++); const t = txt(); return got === 0 && t.includes('請大人先設密碼'); });
  await test('設密碼:太短不行、兩次不一樣要重來、一樣才成功', async () => { pick('設定密碼'); await key('12'); if (parentOn()) return 1; await key('34'); await key('9999'); if (parentOn()) return 2; await key('1234'); await key('1234'); await new Promise(r => setTimeout(r, 150)); return parentOn() && got === 1; });
  await test('只存打亂過的結果,不在存檔裡,匯出也沒有', async () => { const r = localStorage.getItem('noreen_parent'); await saveNow(); const x = JSON.stringify(await exportData(S.name)), h = JSON.parse(r).hash; return !r.includes('1234') && !JSON.stringify(S).includes(h) && !x.includes(h) && !x.includes('noreen_parent'); });
  await test('對的進得去、錯的進不去;開新存檔一樣要密碼', async () => { const old = S; S = migrateSave({ name: 'new', active: 'a', eels: { a: mkEel('甲'), b: mkEel('乙') }, ver: SAVE_VER, t: Date.now() }); got = 0; parentGate(() => got++); await key('4321'); if (got) return 1; await key('1234'); await new Promise(r => setTimeout(r, 100)); S = old; return got === 1 && !document.querySelector('.pr-ov'); });
  await test('連錯 5 次等 10 分鐘:對的也要等,時間到才行;時鐘往回調也只等 10 分鐘', async () => { got = 0; for (let i = 0; i < 4; i++) if (await prTry('0000') !== 'no') return i; if (await prTry('0000') !== 'wait' || prLeft() !== 10 || await prTry('1234') !== 'wait') return 5; const r = prGet(); r.until += 9e9; prPut(r); if (prLeft() !== 10) return 6; const n = Date.now; Date.now = () => n() + 601000; try { return await prTry('1234') === 'ok' && !prGet().bad; } finally { Date.now = n; } });
  await test('忘記密碼:等 3 天(真實日期)才能重設,重設的日期看得到;中間想起來就取消', async () => {
    const D = setD; try {
      D('2027-03-01'); parentGate(() => got++); pick('忘記密碼'); pick('開始等'); if (prForgot() !== 3) return 1; D('2027-03-03'); if (prForgot() !== 1) return 2; if (await prTry('1234') !== 'ok' || prForgot() !== -1) return 3; document.querySelectorAll('.overlay').forEach(e => e.remove());
      D('2027-03-01'); parentGate(() => got++); pick('忘記密碼'); pick('開始等'); document.querySelectorAll('.overlay').forEach(e => e.remove()); D('2027-03-04'); got = 0; parentGate(() => got++); pick('設新密碼'); await key('567890'); await key('567890'); await new Promise(r => setTimeout(r, 150)); if (got !== 1 || await prTry('1234') !== 'no' || await prTry('567890') !== 'ok') return 4; parentPage(); return txt().includes('3月4日重設過') || txt().slice(0, 200);
    } finally { setD(); document.querySelectorAll('.overlay').forEach(e => e.remove()); }
  });
  await test('沒有 crypto.subtle 也能用', async () => { const old = localStorage.getItem('noreen_parent'), d = Object.getOwnPropertyDescriptor(Crypto.prototype, 'subtle'); Object.defineProperty(Crypto.prototype, 'subtle', { configurable: true, get: () => undefined }); try { await prSet('2468'); if (!prGet().hash.startsWith('f:')) return 1; if (await prTry('2468') !== 'ok' || await prTry('2469') !== 'no') return 2; } finally { Object.defineProperty(Crypto.prototype, 'subtle', d); } const r = await prTry('2468'); localStorage.setItem('noreen_parent', old); return r === 'ok'; });
  await test('家長頁:數字對、有「只存在這台 iPad 裡」、借錢開關有用', () => { wipe(); S.fam = null; const t = mk(['sanxia']); t.log = [{ k: 'food', n: 230, c: 'twd', x: '金牛角' }]; diaryMake(t); stampGo(locBy('sanxia')); famLend('back', 100); famPay(40); parentPage(); const x = txt(), was = !!S.settings.noLoan; document.querySelector('#prl').click(); const on = S.settings.noLoan && !loanCheck(50).ok; document.querySelector('#prl').click(); document.querySelectorAll('.overlay').forEach(e => e.remove()); S.fam = null; return !was && on && !S.settings.noLoan && ['只存在這台iPad裡', '去過1個景點', '多花30元', '借了100元', '還了40元', '現在還欠60元'].every(t => x.includes(t)) || x; });

  /* ---------- 存成圖片 ---------- */
  await pg.evaluate(async () => { wipe(); S.name = '存檔小名'; S.eels.a.name = '橘橘橘'; S.eels.b.name = '白白白'; await prSet('1234'); const t = mk(['sanxia', 'daxi', 'taroko', 'npm']); t.met = ['mochi']; t.log = [{ k: 'food', n: 5, c: 'twd', x: '金牛角' }]; const p = diaryMake(t); p.mood = 1; p.route.forEach((r, i) => rateSet(p.id, r, i + 2)); window.drawn = []; const f = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (t, ...a) { drawn.push(t); return f.call(this, t, ...a); }; window.pid = p.id; diaryImg(p.id); });
  ok(await pg.evaluate(() => !!document.querySelector('.pr-ov') && !drawn.length), '存圖片要先輸入家長密碼'); await pg.evaluate(() => key('0000')); ok(await pg.evaluate(() => !drawn.length && !document.querySelector('.dy-prev')), '密碼錯就沒有圖'); await pg.evaluate(() => key('1234'));
  ok(await wait(pg, () => { const i = document.querySelector('.dy-prev img'); return i && i.naturalWidth === 1080 && i.naturalHeight === 1440; }), '圖片畫得出來(有明信片,畫布沒有弄髒),可以下載');
  ok(await pg.evaluate(() => !document.querySelector('#dysw')), '沒寫感想就沒有「放進我的感想」');
  await test('圖上沒有名字、沒有住的區、沒有錢,起點終點只寫「家」', () => { const t = drawn.join('|'), bad = ['存檔小名', '橘橘橘', '白白白', '淡水', '新北', '元', '借'].filter(x => t.includes(x)); return drawn.length > 5 && !bad.length && drawn.some(x => x.startsWith('家 → 三峽')) || [bad, t]; });
  await pg.evaluate(() => { document.querySelectorAll('.overlay').forEach(e => e.remove()); navigator.canShare = () => true; navigator.share = o => { window.shared = o.files[0].type; return Promise.resolve(); }; diaryImg(pid); return key('1234'); });
  ok(await wait(pg, () => document.querySelector('#dysh')) && await pg.evaluate(() => { document.querySelector('#dysh').click(); return shared === 'image/png'; }), '能分享時,按「分享」直接交出 PNG');

  /* ---------- 畫面:開注音,不超出、不互相蓋住 ---------- */
  const [p2, er2, cx2] = await open({ live: '新北市淡水區', twd: 5000, zy: true });
  const fit = async (name, fn) => {
    await p2.evaluate(fn); await p2.waitForTimeout(450);
    const r = await p2.evaluate(() => {
      const top = [...document.querySelectorAll('.overlay:not(.out)')].pop() || stage, bad = [], S0 = stage.getBoundingClientRect(), B = [...(top.querySelector('#cbody') || top).querySelectorAll('button,.btn')].filter(b => b.offsetParent && getComputedStyle(b).visibility !== 'hidden'), vis = b => { const r = b.getBoundingClientRect(); for (let e = b.parentElement; e && e !== stage; e = e.parentElement) { const c = getComputedStyle(e); if (/auto|scroll|hidden/.test(c.overflowY)) { const q = e.getBoundingClientRect(); if (r.top < q.top - 1 || r.bottom > q.bottom + 1) return null; } } return r; };
      const R = B.map(b => [b, vis(b)]).filter(x => x[1]), nm = b => b.textContent.replace(/[ㄅ-ㄩˊˇˋ˙\s]/g, '').slice(0, 10); R.forEach(([b, r]) => { if (r.left < S0.left - 1 || r.right > S0.right + 1 || r.top < S0.top - 1 || r.bottom > S0.bottom + 1) bad.push('超出 ' + nm(b)); if (r.height < 43.5 || r.width < 43.5) bad.push(`太小 ${nm(b)} ${r.width | 0}x${r.height | 0}`); if (b.scrollWidth > b.clientWidth + 3) bad.push('字超出 ' + nm(b)); });
      R.forEach(([a, x], i) => R.slice(i + 1).forEach(([b, y]) => { if (a.contains(b) || b.contains(a)) return; const w = Math.min(x.right, y.right) - Math.max(x.left, y.left), h = Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top); if (w > 3 && h > 3) bad.push(`蓋住 ${nm(a)}/${nm(b)}`); }));
      top.querySelectorAll('.tr-pg,.dy-r,.dy-l,.dy-list,.dy-rate,.dy-nav,.pb,.tr-cards,.dy-way').forEach(e => { if (e.scrollWidth > e.clientWidth + 3) bad.push('橫向超出 ' + e.className); const r = e.getBoundingClientRect(); if (r.bottom > S0.bottom + 1) bad.push('下面超出 ' + e.className); }); const pg = top.querySelector('.tr-pg'); if (pg && pg.scrollHeight > pg.clientHeight + 3) bad.push('頁面太高 ' + pg.scrollHeight + '/' + pg.clientHeight);
      top.querySelectorAll('small,b,span,button,.row').forEach(e => { if (e.offsetParent && !e.closest('.zy') && e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 17 && !e.children.length) bad.push('字太小 ' + e.textContent.slice(0, 8) + getComputedStyle(e).fontSize); }); return [...new Set(bad)];
    }); ok(!r.length, '版面(注音開):' + name + (r.length ? ' ' + JSON.stringify(r.slice(0, 8)) : ''));
  };
  await p2.evaluate(() => {
    localStorage.removeItem('noreen_parent'); S.friends = ['mochi', 'dot', 'egret']; S.stamps = LOCS.slice(0, 60).map(l => l.id); S.trips = []; const t = { id: 'A', d0: '2026-12-24', day: 3, stops: ['sanxia', 'daxi', 'taroko', 'npm', 'yangming', 'beitou', 'sunmoonlake', 'alishan'].map(id => ({ id, in: 1 })), plan: { twd: 500, jpy: 0 }, snap: { f: 0, c: [] }, plant: ['egret'], add: [{ src: 'wallet', n: 20, c: 'twd' }], help: [{ k: 'back', n: 60, free: 0 }], tour: null, log: 'car bed gate food souv wear pot tour'.split(' ').map((k, i) => ({ k, n: 30 + i * 9, c: 'twd', x: k === 'food' ? Object.values(RECIPES)[3].n : '紀念品' + i, need: i === 4 ? 0 : undefined })) };
    const p = diaryMake(t); p.route.forEach((r, i) => rateSet('A', r, i % 5 + 1, [0, 3, 6])); p.mood = 0; p.fav = 'taroko'; S.trip = Object.assign({}, t, { id: 'B', at: 'stay:shilin', end: 0 });
  });
  await fit('評分', () => diaryShow('A', { fresh: 1 })); await fit('日記一頁', () => diaryShow('A')); await fit('日記目錄', () => diaryBook(0)); await fit('我的評分', () => diaryBook(1)); await fit('護照(新北市)', () => passport(undefined, 2)); await fit('護照(日本中部)', () => passport(undefined, ppAreas().findIndex(a => a.n === '中部地方')));
  await fit('書房', () => roomScreen('coll')); await fit('晚上', () => { stage.querySelectorAll('.overlay').forEach(e => e.remove()); nightDo(() => 0); }); await fit('夜市', () => guMarket(locBy('shilin'), () => 0, () => 0)); await fit('看星星', () => guSky(locBy('sanxia'), () => 0));
  await fit('請大人設密碼', () => { home(); parentAsk(() => 0); }); await fit('設密碼', () => parentSet()); await fit('輸入密碼', async () => { await prSet('1234'); parentGate(() => 0); }); await fit('家長頁', () => { stage.querySelectorAll('.overlay').forEach(e => e.remove()); parentPage(); });
  await fit('存成圖片', async () => { stage.querySelectorAll('.overlay').forEach(e => e.remove()); diaryImg('A'); const o = document.querySelector('.pr-ov'); [0, 1, 2, 3].forEach(i => o.querySelectorAll('.pr-k')[i].click()); o.querySelectorAll('.pr-k')[11].click(); await new Promise(r => setTimeout(r, 900)); });
  /* ---------- 感想:每站 100 字、整趟 500 字,可填可不填 ---------- */
  const W = `<b>"粗"</b> & '引號' 🌄\n第二行`;
  ok(await p2.evaluate(async W => {
    const q = s => document.querySelector(s), ty = t => { const a = q('.dy-ta'); a.value = t; a.dispatchEvent(new Event('input')); }, d0 = JSON.stringify(dyPage('A')), o = []; diaryShow('A', { fresh: 1 }); q('.tr-foot2 .go').click(); if (JSON.stringify(dyPage('A')) !== d0 || q('.dy-say')) o.push('不寫也能完成');
    dyRate('A', () => diaryShow('A')); q('[data-w=sanxia]').click(); if (document.activeElement !== q('.dy-ta')) o.push('沒有直接能打字'); ty('好'.repeat(130)); if (q('.dy-ta').value.length !== 100 || dyPage('A').say.sanxia.length !== 100 || !/100 \/ 100/.test(q('.dy-n').textContent)) o.push('100 字'); ty(W); q('.bk').click();      /* 按返回也要記得 */
    q('[data-w=""]').click(); ty('長'.repeat(600)); if (dyPage('A').txt.length !== 500) o.push('500 字'); ty(W); q('.tr-foot2 .go').click(); q('.tr-foot2 .go').click(); const s = [...document.querySelectorAll('.dy-say')]; if (s.length !== 2 || q('.dy-say b')) o.push('顯示 ' + s.length); await new Promise(r => setTimeout(r, 600));
    if (!s.every(e => e.textContent.includes('<b>"粗"</b> & \'引號\'') && e.textContent.includes('\n第二行'))) o.push(s[0] && s[0].textContent); if (dyPage('A').txt !== W || dyPage('A').say.sanxia !== W) o.push('存的字被改了'); if (s.some(e => e.querySelector('.zy'))) o.push('標了注音');
    const ta = (dyWrite('A', 'sanxia', () => 0), q('.dy-ta')); ta.value = '好'.repeat(104); ta.dispatchEvent(new InputEvent('input', { isComposing: true })); if (ta.value.length !== 104) o.push('組字中被切掉'); ta.dispatchEvent(new CompositionEvent('compositionend')); if (ta.value.length !== 100) o.push('組字完沒切');
    if (dySaySet('A', 'jiufen', 'x') || dySaySet('nope', '', 'x')) o.push('沒去過的也能寫'); dySaySet('A', 'sanxia', '  '); if (dyPage('A').say) o.push('清空'); dySaySet('A', 'sanxia', W); return o.length ? (console.log('感想 ' + o.join('|')), o.join('|')) : true;
  }, W) === true, '感想:可以不寫、能補寫能改能清空、100 字和 500 字、特殊字元照樣顯示、不標注音');
  await fit('寫感想', () => dyWrite('A', 'sanxia', () => 0)); await fit('有感想的評分', () => dyRate('A', () => 0)); await fit('有感想的日記', () => diaryShow('A'));
  ok(await p2.evaluate(W => { const L0 = S.trips; S.trips = L0.map(p => JSON.parse(JSON.stringify(p))); for (let i = 0; i < 41; i++) { const t = { id: 'K' + i, d0: '2026-12-01', day: 1, plan: {}, stops: [{ id: 'npm', in: 1 }] }; diaryMake(t); } const p = dyPage('A'), q = s => document.querySelector(s); diaryShow('A'); const a = !dyFull(p) && p.txt === W && p.say.sanxia === W && document.querySelectorAll('.dy-say').length === 2; q('.tr-foot2 .btn').click(); const b = !q('.dy-st') && !q('[data-m]'); q('[data-w=""]').click(); const x = q('.dy-ta'); x.value = '以後再改'; x.dispatchEvent(new Event('input')); const c = p.txt === '以後再改'; S.trips = L0; return a && b && c; }, W), '第 41 趟以後:舊日記的感想還在、能看能改');
  ok(await p2.evaluate(async W => { const p = dyPage('A'), sz = async s => { const b = await createImageBitmap(await dyBlob(p, s)); return [b.width, b.height]; }, a = await sz(false), t0 = p.txt; const f = CanvasRenderingContext2D.prototype.fillText, d = []; CanvasRenderingContext2D.prototype.fillText = function (t, ...r) { d.push(t); return f.call(this, t, ...r); }; p.txt = '字'.repeat(499) + '尾'; const b = await sz(true), n = d.filter(t => /^字+尾?$/.test(t)).join('').length; d.length = 0; await sz(false); const none = !d.some(t => /字字/.test(t)); p.txt = 'a\n'.repeat(250); const c = await sz(true); p.txt = t0; CanvasRenderingContext2D.prototype.fillText = f; return a[1] === 1440 && b[1] > 2000 && n === 500 && none && c[1] < 4000 || (console.log(JSON.stringify([a, b, c, n, none])), 0); }, W), '存成圖片:預設沒有感想;放進去時圖會變長、一個字都不少');
  /* 真的點一遍:評分 → 之後再說 → 補評分 → 收藏頁 */
  ok(await p2.evaluate(() => { home(); rateSet('A', 'sanxia', 0); diaryShow('A', { fresh: 1 }); const q = s => document.querySelector(s); q('[data-r=sanxia] [data-n="4"]').click(); q('[data-r=sanxia] [data-t="1"]').click(); q('[data-m="2"]').click(); q('[data-f=npm]').click(); q('.tr-foot2 .btn').click(); const p = dyPage('A'); return JSON.stringify(p.star.sanxia) === '[4,[1]]' && p.mood === 2 && p.fav === 'npm' && !!q('.dy-map') && rateOf('sanxia').n === 1; }), '點星星、短評、心情、最喜歡的一站,離開後都記得');
  ok(await p2.evaluate(() => { const w = S.trips[0]; S.trips.unshift({ id: 'old', d0: '2026-01-01', d1: '2026-01-02', route: ['npm'] }); diaryShow('old', { fresh: 1 }); const a = !!document.querySelector('.dy-map') && !document.querySelector('.dy-st'); roomScreen('coll'); document.querySelector('.st-b[data-a=d]').click(); [...document.querySelectorAll('.dy-list .tcard')].pop().click(); const b = !!document.querySelector('.dy-map'), k = () => stage.querySelector('.bk').click(); k(); const c = !!document.querySelector('.dy-list'); k(); return a && b && c && !!document.querySelector('.st') && !COLL_EXTRA['旅行日記']; }), '只剩路線的舊日記打得開;從書房的書桌點進去、一路返回到書房');
  ok(!er.length && !er2.length, '沒有錯誤訊息 ' + [...er, ...er2].slice(0, 4).join(' | ')); await cx2.close();
});
