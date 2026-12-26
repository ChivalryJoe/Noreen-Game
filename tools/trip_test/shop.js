// 逛街、門票、請客、種子、紀念品(tripshop.js):node tools/trip_test/shop.js
const { run } = require('./lib');
run('shop', async ({ open, ok, wait, clear }) => {
  const none = (a, m) => ok(!a.length, m + (a.length ? `(${a.length}):` + a.slice(0, 8).join(' | ') : ''));
  const [pg, er] = await open({ zy: false, live: '新北市淡水區', twd: 500 });
  // trip.js 還沒做好的先放假的
  const fake = await pg.evaluate(() => {
    const L = []; if (typeof trBuy !== 'function') { L.push('trBuy'); let t0 = 0; window.trBuy = (o, cb) => { if (Date.now() - t0 < 700) return; if (trPay(o.k, o.n, o.c, o.x).ok) { t0 = Date.now(); cb(); } }; }
    if (typeof trNote !== 'function') { L.push('trNote'); window.trNote = (k, id) => { const t = S.trip; t[k] = t[k] || []; if (!t[k].includes(id)) t[k].push(id); }; }
    window.mkTrip = (ids, own = 9e6) => { const z = () => ({ twd: own, jpy: own }); S.trip = { id: 1, d0: gDay(), days: 2, day: 1, min: 480, at: ids[0], stops: ids.map(id => ({ id, day: 1, way: 'save', in: 1 })), stays: [], env: { car: { twd: 0, jpy: 0 }, bed: { twd: 0, jpy: 0 }, gate: { twd: 0, jpy: 0 }, own: z() }, back: { twd: 0, jpy: 0 }, pre: [], plan: z(), add: [], log: [], met: [], plant: [], tour: null }; };
    window.box = () => { const e = document.createElement('div'); e.style.cssText = 'width:480px;height:500px;overflow-y:auto;overflow-x:hidden;position:absolute;left:490px;top:120px'; stage.appendChild(e); return e; };
    window.cool = () => { if (typeof trHit !== 'undefined') trHit = {}; }; window.cash = c => S.trip ? Object.values(S.trip.env).reduce((t, e) => t + e[c], 0) : wallet()[c];
    window.L_ = id => LOCS.find(l => l.id === id); window.clr = () => stage.querySelectorAll('.overlay,.toast').forEach(o => o.remove());
    return L;
  });
  console.log(fake.length ? '  (先用假的:' + fake.join('、') + ')' : '  (用真的 trBuy、trNote)');

  // 1. 舊存檔(沒有新欄位):沒在旅行、沒有農場也打得開
  const old = await pg.evaluate(() => { ['trip', 'trips', 'treat', 'tick', 'tseen', 'seed', 'recipeSrc'].forEach(k => delete S[k]); S.farm = null; S.home = {}; const e = box(); LOCS.forEach(l => ['food', 'wear', 'souv', 'seed'].forEach(t => { shTab = t; shopTab(l, e); })); let n = 0; gateBuy(L_('yehliu'), () => n++, () => n += 10); e.remove(); return { n, d: giftDecor().length, dec: (myHome('living' in ROOMS ? 'living' : Object.keys(ROOMS)[0]), 1) }; });
  ok(old.n === 1 && old.d === 0, '舊存檔沒有新欄位也能逛,沒在旅行不收門票'); 

  // 2. 189 個景點都打得開;每一道料理、每一件配件都買得到
  const all = await pg.evaluate(() => {
    home(true); mkTrip(['jiufen']); S.recipes = []; S.outfits = []; S.home.gift = {}; const e = box(), bad = [], price = [], souv = new Set(), ate = new Set(), need = [];
    const hit = b => { cool(); b.click(); clr(); };
    LOCS.forEach(l => {
      const c = locCur(l);
      ['food', 'wear', 'souv', 'seed'].forEach(t => {
        shTab = t; shopTab(l, e); if (e.querySelector('[data-t].on').dataset.t !== t) bad.push(l.id + ' ' + t); if (/undefined|NaN|\[ㄓ/.test(e.textContent)) bad.push(l.id + ' ' + t + ' 字');
        const K = { food: 'r', wear: 'w', souv: 's' }[t]; if (!K) return;
        const B = [...e.querySelectorAll(`[data-${K}]`)]; if (!B.length) bad.push(l.id + ' 沒有' + t);
        B.map(b => b.dataset[K]).forEach(v => {
          const b = e.querySelector(`[data-${K}="${v}"]`), p = t === 'food' ? foodPrice(v, l) : t === 'wear' ? wearPrice(v, l) : souvAt(l).p, own = t === 'wear' && S.outfits.includes(v), m0 = cash(c), txt = b.closest('.sh-it').textContent;
          if (!(p > 0) || !txt.includes(plain(gmTxt(p, c)))) price.push(l.id + ' ' + v); if (own !== b.disabled) bad.push(l.id + ' 已經有了 ' + v);
          if (t === 'food') { ate.add(v); if (!Object.keys(RECIPES[v].need).every(k => txt.includes(k))) need.push(v); }
          hit(b); if (m0 - cash(c) !== (own ? 0 : p)) bad.push(`${l.id} ${v} 扣 ${m0 - cash(c)} 應該 ${p}`);
          if (t === 'food' && !S.recipes.includes(v) || t === 'wear' && !S.outfits.includes(v) || t === 'souv' && !shGift(souvAt(l).n)) bad.push(l.id + ' 沒拿到 ' + v);
          if (t === 'souv') souv.add(souvAt(l).n);
        });
      });
    });
    const lr = new Set(LOCS.flatMap(l => l.recipes)), D = giftDecor(); e.remove();
    return { bad, price, need, ate: ate.size, lr: lr.size, wear: OUTFIT_NAMES.filter(n => !S.outfits.includes(n)), nw: OUTFIT_NAMES.length, souv: souv.size, dec: D.length, src: S.recipes.every(r => S.recipeSrc[r]), hun: S.eels.a.hunger === 100 && S.eels.b.hunger === 100, log: S.trip.log.filter(x => x.k === 'food').length, n: LOCS.length };
  });
  none(all.bad, `${all.n} 個景點的逛街頁都打得開,每一樣都買得到,扣的錢對`); none(all.price, '每一樣都有價錢,寫法是「遊戲的錢(現實中大約要…)」'); none(all.need, '食材清單還在');
  ok(all.ate === all.lr && all.lr === 309, `${all.ate} 道料理都買得到`); ok(!all.wear.length && all.nw === 51, `${all.nw} 件一般配件都買得到 ` + all.wear); ok(all.souv === 189 && all.dec === 189, `每個景點 1 種紀念品(${all.souv}),都變成佈置(${all.dec})`);
  ok(all.src && all.hun && all.log >= 309, '吃了會飽、記來源、每一筆都有記帳');

  // 3. 付成功才給、連按只扣一次、已經有的不能再買
  const buy = await pg.evaluate(() => {
    mkTrip(['yingge']); S.recipes = []; S.outfits = []; S.home.gift = {}; S.tseen = {}; const e = box(), l = L_('yingge'), o = {}, _b = trBuy, r = l.recipes[0];
    trBuy = () => { }; ['food', 'wear', 'souv'].forEach(t => { shTab = t; shopTab(l, e); cool(); e.querySelector('.sh-it>.btn').click(); }); o.no = !S.recipes.length && !S.outfits.length && !shGift(souvAt(l).n);
    trBuy = (a, cb) => _b(a, () => { cb(); cb(); }); shTab = 'souv'; shopTab(l, e); cool(); const m0 = cash('twd'), b = e.querySelector('[data-s]'); b.click(); b.click(); e.querySelector('[data-s]').click(); o.one = shGift(souvAt(l).n) === 1 && m0 - cash('twd') === souvAt(l).p; trBuy = _b;
    cool(); e.querySelector('[data-s]').click(); o.two = shGift(souvAt(l).n) === 2;
    clr(); shTab = 'food'; shopTab(l, e); cool(); e.querySelector('[data-r]').click(); o.t1 = stage.querySelector('.overlay').textContent; clr(); cool(); e.querySelector('[data-r]').click(); o.t2 = stage.querySelector('.overlay').textContent; clr(); o.src = recipeSrc(r); o.ln = l.n;
    e.remove(); return o;
  });
  ok(buy.no, '沒付錢就不給'); ok(buy.one, '連按、付款通知兩次,都只扣一次、只給一個'); ok(buy.two, '紀念品可以買很多個'); ok(/來做/.test(buy.t1) && /得到食譜/.test(buy.t1) && !/來做|得到食譜/.test(buy.t2) && buy.src === buy.ln, '第一次吃有一句介紹和食譜,第二次沒有;來源是景點');

  // 4. 種子、盆栽、植物卡
  const seed = await pg.evaluate(() => {
    const o = { bad: [], jp: [], wild: [] }, P = fmPlants(), ids = LOCS.map(l => l.id);
    Object.keys(SH_SEED).forEach(id => { if (!ids.includes(id)) o.bad.push('沒有景點 ' + id); if (SH_SEED[id].length > 3) o.bad.push(id + ' 太多'); SH_SEED[id].forEach(k => { if (!P.includes(k) || FM_NOSEED.has(k) || !ZONES.some(z => z.id === zoneOf(k))) o.bad.push(id + ' ' + k); }); });
    Object.keys(SH_POT).forEach(n => { const [f, at] = SH_POT[n]; if (!FRIENDS[f] || FRIENDS[f].n !== n) o.bad.push('盆栽 ' + n); at.split(' ').forEach(id => { if (!ids.includes(id) || isJapanLoc(L_(id))) o.bad.push('盆栽 ' + n + ' ' + id); }); }); o.pots = Object.keys(SH_POT).length;
    SH_WILD.forEach(f => { if (!FRIENDS[f]) o.bad.push('植物 ' + f); });
    mkTrip(['lalashan']); const e = box(); shTab = 'seed'; LOCS.forEach(l => { shopTab(l, e); if (isJapanLoc(l) && (e.querySelector('[data-k],[data-p]') || seedAt(l).length || !/檢疫證明/.test(e.textContent))) o.jp.push(l.id); l.friends.filter(f => SH_WILD.has(f)).forEach(f => { if (!e.querySelector(`[data-c="${f}"]`)) o.wild.push(l.id + ' ' + f); }); });
    // 種得起來:真的種下去、澆水、收成
    S.farm = { plots: Array(8).fill(null) }; fmData(); o.zones = [...new Set(Object.values(SH_SEED).flat())].filter(k => !P.includes(k) || !ico(k) || !fmSeTxt(k)).length;
    // 每天 2 包,和小鎮共用
    const g = fmShop(), k = g[0].k, town = () => fmShop().find(x => x.k === k).left, l = L_('lalashan'); wallet().twd = 500; o.t0 = town(); const keep = SH_SEED.lalashan; SH_SEED.lalashan = [k]; S.seed = {}; shopTab(l, e);
    const click = () => { cool(); const b = e.querySelector('[data-k]'); b.click(); }; const m0 = cash('twd'); fmBuySeed(k); shopTab(l, e); click(); o.share = town() === 0 && shSeedLeft(k) === 0 && S.seed[k] === 2; o.paid = m0 - cash('twd'); click(); e.querySelector('[data-k]').disabled = false; click(); o.max = S.seed[k] === 2 && !fmBuySeed(k);
    S.farm.shop.d = '2000-1-1'; o.next = shSeedLeft(k) === 2;
    // 還沒去過農場:先在旅行買 2 包,當天到小鎮就不能再買
    S.farm = null; S.treat = null; S.seed = {}; shopTab(l, e); click(); click(); click(); o.nofarm = S.seed[k] === 2 && !S.farm; S.farm = { plots: Array(8).fill(null) }; o.merge = town() === 0 && town() === 0; SH_SEED.lalashan = keep;
    // 盆栽
    const y = L_('yangming'); shopTab(y, e); cool(); e.querySelector('[data-p="海芋"]').click(); o.pot = shGift('海芋盆栽') === 1 && giftDecor().some(d => d.n === '海芋盆栽') && S.trip.log.some(x => x.k === 'pot' && x.n === SH_POT_G);
    // 植物卡一趟一次
    shopTab(l, e); const c = e.querySelector('[data-c="cypress"]'); c.click(); c.click(); const c2 = e.querySelector('[data-c="cypress"]'); o.card = c2.disabled && S.trip.plant.filter(x => x === 'cypress').length === 1;
    S.seed = {}; o.fr = [seedFriend('jpTea', L_('maokong')), seedFriend('jpTea', L_('makinohara')), seedFriend('cypress', l)]; o.frN = S.seed['茶葉']; o.empty = LOCS.filter(x => !isJapanLoc(x) && !seedAt(x).length).length;
    o.fu = souvAt(L_('furano')).n; e.remove(); clr(); return o;
  });
  none(seed.bad, '種子攤的作物農場都有,一個景點最多 3 種,盆栽和植物的代號都對'); ok(seed.pots === 8 && !seed.zones, '盆栽 8 種'); none(seed.jp, '日本沒有種子和盆栽,有說明'); none(seed.wild, '野生和保護的植物只送卡片');
  ok(seed.share && seed.paid === 5, '和小鎮共用一天 2 包的上限'); ok(seed.max, '買完就不能再買'); ok(seed.next, '隔天又能買'); ok(seed.nofarm && seed.merge, '還沒去過農場也算在同一個上限');
  ok(seed.pot, '盆栽買得到、變成佈置'); ok(seed.card, '植物卡一趟一次'); ok(/茶葉/.test(seed.fr[0]) && !seed.fr[1] && !seed.fr[2] && seed.frN === 1, '農夫送 1 包種子(日本和野生植物沒有)'); ok(/香包/.test(seed.fu), '富良野賣薰衣草香包'); console.log(`    沒有種子攤的台灣景點:${seed.empty} 個`);

  // 5. 門票
  const gate = await pg.evaluate(() => {
    const o = {}, R = () => { const r = { y: 0, n: 0 }; r.go = l => gateBuy(l, () => r.y++, () => r.n++); return r; }, ov = () => [...stage.querySelectorAll('.overlay:not(.out)')], B = t => [...ov().pop().querySelectorAll('.pf .btn')].find(b => b.textContent.includes(t));
    const l = L_('yehliu'); mkTrip(['yehliu', 'npm', 'fort', 'longshan']); clr(); S.tick = null; let r = R(); r.go(l); o.txt = ov()[0].querySelector('.row').textContent; const m0 = cash('twd'), b = B('買門票'); cool(); b.click(); b.click(); cool(); b.click();
    o.buy = r.y === 1 && !r.n && !ov().length && m0 - cash('twd') === gatePrice(l) && S.tick.yehliu === gDay() && S.trip.stops[0].tk === 1 && S.trip.log.filter(x => x.k === 'gate').length === 1; r.go(l); o.again = r.y === 2 && !ov().length;
    mkTrip(['yehliu']); r = R(); r.go(l); const m1 = cash('twd'), x = B('先不進去'); x.click(); x.click(); cool(); o.no = r.n === 1 && !r.y && cash('twd') === m1 && !S.trip.stops[0].tk; clr();
    const _b = trBuy; trBuy = () => { }; r = R(); r.go(l); cool(); B('買門票').click(); o.fail = !r.y && !r.n && ov().length === 1; B('先不進去').click(); o.fail = o.fail && r.n === 1 && !r.y; trBuy = _b; clr();
    r = R(); r.go(L_('npm')); o.npm = r.y === 1 && !ov().length && stage.querySelector('.toast').textContent; clr(); r = R(); r.go(L_('longshan')); o.free = r.y === 1 && !ov().length && !stage.querySelector('.toast');
    S.settings.live = '新北市萬里區'; r = R(); r.go(l); o.own = r.y === 1 && !ov().length; S.settings.live = '新北市淡水區';
    S.trip.tour = { g: 'x', days: 1, fee: 1 }; r = R(); r.go(l); o.tour = r.y === 1 && !ov().length; S.trip.tour = null;
    mkTrip(['churaumi']); r = R(); r.go(L_('churaumi')); o.jp = ov()[0].querySelector('.row').textContent; clr();
    mkTrip(['x']); o.all = LOCS.filter(q => { clr(); S.trip.stops = [{ id: q.id }]; const r = R(); r.go(q); const n = ov().length, t = ticketOf(q); return gatePrice(q) ? !(n === 1 && !r.y && !r.n) : !(n === 0 && r.y === 1); }).map(q => q.id); clr(); return o;
  });
  ok(gate.txt === '你的門票 6 元（現實中要 60 元）。現實中大人要 120 元', '門票文字:' + gate.txt); ok(gate.buy, '買了:只扣一次、蓋門票章、記帳、cb 一次'); ok(gate.again, '同一趟再進去不用買'); ok(gate.no, '不買:no 一次、沒扣錢'); ok(gate.fail, '付款取消:還在買票的畫面');
  ok(gate.npm === '你不用買票。現實中大人要 150 元', '小朋友免費:' + gate.npm); ok(gate.free && gate.own && gate.tour, '完全免費、自己那一區、跟團直接進去'); ok(/71 円（現實中要 710 円）/.test(gate.jp), '日本用円:' + gate.jp); none(gate.all, '189 個景點的門票都對');

  // 6. 請客
  const treat = await pg.evaluate(async () => {
    const o = {}, _r = Math.random, w = ms => new Promise(r => setTimeout(r, ms)), l1 = L_('jiufen'), l2 = L_('yingge'), T = async (f, l, rnd) => { let n = 0; Math.random = () => rnd; const k0 = S.recipes.length; treatTry(f, l, () => n++); Math.random = _r; for (let i = 0; i < 40 && !n; i++) { const v = [...stage.querySelectorAll('.overlay:not(.out)')].pop(); if (v) (v.querySelector('.pf .btn') || v).click(); await w(20); } clr(); return [n, S.recipes.length - k0]; };
    const [a, b, c] = Object.keys(FRIENDS); clr(); mkTrip(['jiufen', 'yingge']); S.recipes = []; S.treat = null; const m0 = cash('twd');
    o.miss = await T(a, l1, .9); o.first = await T(a, l1, .1); o.src = S.recipeSrc[S.recipes[0]] === l1.n; o.paid = m0 - cash('twd'); o.log = S.trip.log.some(x => x.k === 'food' && x.n === 0); o.samePlace = await T(b, l1, .1); o.sameFriend = await T(a, l2, .1); o.other = await T(b, l2, .1);
    S.treat.d = '2000-1-1'; o.next = await T(a, l1, .1); S.recipes = Object.keys(RECIPES); S.treat = null; const inv = () => Object.values(S.inv).reduce((x, y) => x + y, 0), i0 = inv(); o.gift = await T(c, l1, .1); o.inv = inv() - i0;
    S.trip = null; S.treat = null; S.recipes = []; o.off = await T(a, l1, .1);
    mkTrip(['jiufen']); let hit = 0; const _d = dialog; dialog = () => { hit++; }; for (let i = 0; i < 4000; i++) { S.treat = null; treatTry(a, l1, () => { }); } dialog = _d; o.p = hit / 4000; return o;
  });
  const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  ok(eq(treat.miss, [1, 0]) && eq(treat.first, [1, 1]) && treat.src && !treat.paid && treat.log, '請客:得到食譜、不用錢、日記有記'); ok(eq(treat.samePlace, [1, 0]) && eq(treat.sameFriend, [1, 0]) && eq(treat.other, [1, 1]) && eq(treat.next, [1, 1]), '同一位朋友、同一個景點一天一次;換朋友又換景點可以再被請;隔天重新算');
  ok(eq(treat.gift, [1, 0]) && treat.inv === 1, '都吃過了送食材'); ok(eq(treat.off, [1, 0]), '沒在旅行不請客'); ok(Math.abs(treat.p - .3) < .04, `機率約三成(${treat.p})`);

  // 7. 紀念品和盆栽放得進家裡,放好了還在
  const dec = await pg.evaluate(() => { const n = souvAt(L_('yingge')).n; S.home.gift = { [n]: 2, 海芋盆栽: 1 }; const rm = Object.keys(ROOMS).find(r => r !== 'sea'); decorMode(rm); let hit = 0; for (let p = 0; p < 60; p++) { const L = [...stage.querySelectorAll('#dcdr [data-d]')]; L.filter(d => ['gf_' + n, 'gf_海芋盆栽'].includes(d.dataset.d)).forEach(d => { d.click(); hit++; }); const nx = stage.querySelector('#dcdr [data-pg="1"]'); if (hit >= 2 || !nx || nx.style.visibility === 'hidden') break; nx.click(); } roomScreen(rm); return { hit, dc: stage.querySelectorAll('.dc').length, sv: S.home.decor[rm].map(d => d.id) }; });
  ok(dec.hit === 2 && dec.dc === 2, '紀念品和盆栽放得進家裡 ' + dec.sv); ok(!er.length, '沒有錯誤 ' + er.slice(0, 4).join(' | '));

  // 8. 開注音:真的景點頁,189 個景點 × 4 頁
  await pg.evaluate(() => { ZY_ON = true; S.settings.zy = true; S.recipes = []; S.outfits = OUTFIT_NAMES.slice(0, 25); });
  const lay = await pg.evaluate(async () => {
    await document.fonts.ready; mkTrip(['yangming']); const bad = [], small = [], R = e => e.getBoundingClientRect();
    const chk = (t, root) => {
      const bs = [...root.querySelectorAll('button')].map(b => [b, R(b)]); bs.forEach(([b, r], i) => { if (r.height < 44 * SC) small.push(t + ' ' + b.textContent.slice(0, 8)); if (b.scrollWidth > b.clientWidth + 2 || b.scrollHeight > b.clientHeight + 3) bad.push(t + ' 按鈕字切掉 ' + b.textContent.slice(0, 12)); bs.slice(i + 1).forEach(([, q]) => { if (r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 1 && q.top < r.bottom - 1) bad.push(t + ' 按鈕重疊'); }); });
      root.querySelectorAll('.sh-tx b,.sh-tx small,.sh-need>span,.sh-note').forEach(x => { if (x.scrollWidth > x.clientWidth + 2 && getComputedStyle(x).display !== 'inline') bad.push(t + ' 字超出 ' + x.textContent.slice(0, 12)); if (parseFloat(getComputedStyle(x).fontSize) < 17) small.push(t + ' 字太小'); const it = x.closest('.sh-it'); if (it && R(x).right > R(it).right + 1) bad.push(t + ' 超出卡片 ' + x.textContent.slice(0, 12)); it && it.querySelectorAll(':scope>.btn').forEach(b => { const a = R(x), q = R(b); if (a.left < q.right - 1 && q.left < a.right - 1 && a.top < q.bottom - 1 && q.top < a.bottom - 1) bad.push(t + ' 字和按鈕重疊'); }); });
    };
    for (const l of LOCS) { const k = LOCS.indexOf(l) % 10 === 0 || l.id === 'yangming'; if (k) advMenu(l); let e; if (k) { [...stage.querySelectorAll('[data-t="food"]')][0].click(); e = stage.querySelector('#tc'); if (!e.querySelector('.sh-tabs')) bad.push(l.id + ' 景點頁沒有逛街'); } else { e = window.__e && __e.isConnected ? __e : (window.__e = box()); }
      for (const t of ['food', 'wear', 'souv', 'seed']) { shTab = t; shopTab(l, e); if (e.scrollWidth > e.clientWidth) bad.push(l.id + ' ' + t + ' 左右超出'); if (R(e).right > innerWidth || R(e).bottom > innerHeight) bad.push(l.id + ' 超出畫面'); chk(l.id + ' ' + t, e); } }
    // 視窗:買票、吃東西
    const pn = t => { const p = [...stage.querySelectorAll('.overlay')].pop().querySelector('.panel'), r = R(p); if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight || p.scrollWidth > p.clientWidth + 2) bad.push(t + ' 視窗超出'); chk(t, p); clr(); };
    clr(); LOCS.filter(l => gatePrice(l)).forEach(l => { S.trip.stops = [{ id: l.id }]; gateBuy(l, () => { }, () => { }); pn('門票 ' + l.id); }); [...new Set(LOCS.flatMap(l => l.recipes))].filter((r, i) => i % 12 === 0).forEach(r => { S.recipes = []; S.tseen = {}; shEat(r, LOCS[0]); pn('吃 ' + r); });
    return { bad: [...new Set(bad)], small: [...new Set(small)] };
  });
  none(lay.bad, '開注音:不超出、不互相蓋住、字沒切掉'); none(lay.small, '按鈕至少 44px、字至少 17px'); ok(!er.length, '開注音沒有錯誤 ' + er.slice(0, 4).join(' | '));

  // 9. 注音:新文字沒有缺字
  const miss = await pg.evaluate(() => {
    const T = [...Object.keys(SH_POT), ...Object.values(SH_POT).map(x => x[2]), ...['yangming', 'lalashan', 'asakusa', 'kenting', 'zoo'].flatMap(id => ['food', 'wear', 'souv', 'seed'].map(t => { shTab = t; const e = box(); ZY_ON = false; shopTab(L_(id), e); const x = e.textContent; e.remove(); return x; })), '請客 一起吃得飽飽的 要用來做 得到食譜了 回家可以自己做做看 好吃 買門票 先不進去 你不用買票 現實中大人要 這裡的美食你都會做了 這個送你 這個很好吃我請你 農夫送你包的種子 可以種在小鎮的農場 收到植物卡 買到了 換裝穿穿看 擺在家裡吧'].join('');
    ZY_ON = true; return [...new Set(T.replace(/\[[^\]]*\]/g, '').match(/[一-鿿]/g))].filter(c => !Zmap[c]);
  });
  none(miss, '注音沒有缺字');
});
