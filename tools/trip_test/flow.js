// 走完一趟:新玩家開機 → 選住家 → 買票 → 抵達 → 景點頁 → 過關 → 回家 → 日記;照真的按鈕按,順便數到第一站要按幾下
const { run } = require('./lib');
run('flow', async ({ open, ok, wait }) => {
  const one = async zy => {
    const N = zy ? '注音' : '一般', [pg, er, cx] = await open({ zy }); let n = 0;
    await pg.evaluate(() => {
      const T = e => (e.textContent || '').replace(/[ㄅ-ㄩˊˇˋ˙\s]/g, ''); window.__T = T;
      /* 最上面那一層裡,字對得上的按鈕 */
      window.__b = re => { const o = [...document.querySelectorAll('.overlay')].pop(), r = o || document; return [...r.querySelectorAll('button,.btn,.tcard')].filter(b => b.offsetWidth && !b.disabled && new RegExp(re).test(T(b)))[0]; };
      window.__fit = () => { const B = stage.getBoundingClientRect(); return [...document.querySelectorAll('.btn,.tcard,.tr-tt')].filter(b => { const r = b.getBoundingClientRect(); return r.width && (r.right > B.right + 1 || r.bottom > B.bottom + 1 || r.left < B.left - 1 || r.top < B.top - 1) && !b.closest('.pb,.scroll,[style*=overflow]'); }).map(b => T(b).slice(0, 12)); };
      const g = GAMES.quiz; Object.keys(GAMES).forEach(k => { GAMES[k] = (b, done) => { setTimeout(() => done({ stars: 3 }), 30); return { stop() { } }; }; }); S.compSet = 1; S.comp = ''; dirOpenPick = () => 'free';
      stickerColor = (f, cb) => cb(); postcard = (f, cb) => cb(); scenePostcard = (l, cb) => cb(); home(true);
    });
    const tap = async (re, ms = 6000) => { const y = await wait(pg, r => !!__b(r), re, ms); if (!y) { const s = await pg.evaluate(() => __T(document.querySelector('.overlay:last-of-type') || stage).slice(0, 160)); throw new Error(`${N}:找不到「${re}」,畫面是 ${s}`); } n++; await pg.evaluate(r => __b(r).click(), re); await pg.waitForTimeout(120); };
    /** 對話框一直點,直到 stop 成立;每點一下算一下 */
    const talk = async (stop, ms = 25000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await pg.evaluate(stop)) return true; const c = await pg.evaluate(() => { const o = [...document.querySelectorAll('.overlay')].pop(); if (!o) { const b = [...stage.querySelectorAll('.btn')].find(b => /領取獎勵|下車|進去看看|到家了/.test(__T(b))); if (b) { b.click(); return 1; } return 0; } const b = o.querySelector('.pf .btn.go') || o.querySelector('.pf .btn') || o.querySelector('.btn'); (b || o).click(); return 1; }); n += c; await pg.waitForTimeout(100); } return false; };
    const bad = []; const fit = async w => (await pg.evaluate(() => __fit())).forEach(x => bad.push(w + ':' + x));
    await tap('旅行去'); await fit('哪一邊'); await tap('^北部$'); await fit('縣市'); await tap('^新北市$'); await fit('靠近'); await tap('先幫我選'); await fit('確認'); await tap('就住這裡'); await tap('謝謝');
    let r = await pg.evaluate(() => ({ live: S.settings.live, twd: wallet().twd, kit: S.kit, bag: S.outfits.includes('背包') })); ok(/新北市/.test(r.live) && r.twd >= 100 && r.kit === 1 && r.bag, `${N}:選好住家,領到大禮包 ${JSON.stringify(r)}`);
    const before = r.twd; await fit('選行程'); await tap('▶?出發'); await talk(() => !!S.trip); const D = await pg.evaluate(() => ({ e: S.trip && S.trip.env, w: wallet().twd, s: S.trip && S.trip.stops.map(s => s.id) })); ok(!!D.e, `${N}:出發了,去 ${D.s}`);
    ok(await talk(() => !!document.querySelector('#tabs') && !!document.querySelector('#cmp') && !document.querySelector('.overlay')), `${N}:到第一站的景點頁,從主畫面開始一共按 ${n} 下`); await fit('景點頁');
    r = await pg.evaluate(() => ({ st: S.stamps.join(), here: S.trip.at, tk: S.trip.stops[0].tk, sum: Object.values(S.trip.env).reduce((t, b) => t + b.twd, 0) + wallet().twd + S.trip.log.filter(x => x.c === 'twd').reduce((t, x) => t + x.n, 0) })); ok(r.st.includes(r.here) && r.sum === before, `${N}:蓋了紀念章,錢一元都沒有不見(${before})`);
    // 過一關 → 回景點頁 → 地圖按鈕回到行程 → 回家
    await pg.evaluate(() => advGo(trHere(), 'quiz')); ok(await talk(() => !!document.querySelector('#cmp') && !document.querySelector('.overlay') && !!(S.played || {})[S.trip.at]), N + ':過關後回到景點頁');
    await pg.evaluate(() => map()); ok(await wait(pg, () => !!document.querySelector('.tr-road')), N + ':地圖按鈕回到行程'); await fit('行程');
    for (let i = 0; i < 4 && await pg.evaluate(() => S.trip && S.trip.stops.some(s => !s.in)); i++) { await pg.evaluate(() => tripRoad()); await tap('▶出發'); if (!await talk(() => !!document.querySelector('#cmp') && !document.querySelector('.overlay'))) break; }
    await pg.evaluate(() => tripRoad()); await tap('^回家$'); ok(await talk(() => !S.trip && !!S.trips && S.trips.length === 1), N + ':回到家,旅行收進日記'); await pg.waitForTimeout(600); await fit('日記');
    r = await pg.evaluate(() => ({ t: S.trips[0], txt: __T(stage).length })); ok(r.t && r.t.route.length >= 1 && r.txt > 20, `${N}:日記有內容 ${JSON.stringify(r.t).slice(0, 220)}`);
    await pg.evaluate(() => { document.querySelectorAll('.overlay').forEach(o => o.remove()); home(); }); ok(await wait(pg, () => !!__b('旅行去')), N + ':回到主畫面'); ok(!bad.length, N + ':整條路按鈕都沒有超出畫面 ' + bad.join('、')); ok(!er.length, N + ':沒有錯誤 ' + er.slice(0, 4).join(' | ')); await cx.close();
  };
  await Promise.all([one(false), one(true)]);
});
