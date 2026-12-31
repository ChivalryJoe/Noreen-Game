// 大地圖:3D 地形和格子對得上、舊存檔搬家什麼都不少、每個地方都走得到、公車坐到最近的站再走到門口
module.exports = async (page, ok, H) => {
  await H.open('home');
  ok(await H.ev(() => { const m = PAGE.home.rules.initial(), bad = []; m.cells = m.cells.map((c, i) => [0, i % 7 ? 'sea' : 'bridge']);
    // 只有木橋能走:走得過的格子要剛好是木橋那幾格(以前 3D 的地形左右對調)
    const { ok: pass } = { ok: (a, b) => Meadow.walkable(m, 2 * b, 2 * a) }; m.cells.forEach((c, i) => { const a = i % TOWN_N, b = Math.floor(i / TOWN_N); if (c[1] === 'sea') c[0] = -1; if (pass(a, b) !== (c[1] === 'bridge')) bad.push(i); }); return !bad.length; }), '3D 能走的地方和格子一致');
  // 舊存檔:原始、整過地又搬過家、有路牌、有傳送洞
  const moved = await H.ev(() => { const keep = JSON.stringify({ v: T.village, s: T.signs, g: T.gw, b: T.village24 }), out = {}, R = PAGE.home.rules, same = (old, now, skip = () => false) => old.cells.every((c, i) => skip(i) || (c[0] === now.cells[(i % 24 + 12) + (Math.floor(i / 24) + 12) * TOWN_N][0] && c[1] === now.cells[(i % 24 + 12) + (Math.floor(i / 24) + 12) * TOWN_N][1]));
    const run = (old, extra = {}) => { delete T.village24; Object.assign(T, { signs: {}, gw: {} }, extra); T.village = JSON.parse(JSON.stringify(old)); PAGE.home.init(); return T.village; };
    const plain = R.initial24(true), roads = R.initial24(), a = run(plain); out.原始 = a.cells.length === TOWN_N ** 2 && same(roads, a) && ['farm', 'ranch', 'clinic'].every(k => a.sites[k][0] === plain.sites[k][0] + 12 && a.sites[k][1] === plain.sites[k][1] + 12);
    const mine = R.initial24(); mine.cells[0] = [2, 'tree']; mine.cells[23] = [0, 'flower']; mine.cells[255] = [0, 'road', 'road-255']; mine.cells[256] = [0, 'stone', 'stone-256']; mine.sites.ranch = [8, 8, 1]; mine.sites.town = [19, 11, 0];
    const b = run(mine, { signs: { farm: { name: '我的田' }, 'road-255': { name: '草莓路' }, 'stone-256': { name: '石頭路' } }, gw: { holes: { b: [30, 18], o: [20, 18] }, toys: [1] } }), id = (15 + 12) + (10 + 12) * TOWN_N;
    out.整過地 = same(mine, b); out.搬過家 = b.sites.ranch.join() === '20,20,1' && b.sites.town.join() === '31,23,0'; out.路牌 = b.cells[id][2] === 'road-' + id && T.signs['road-' + id].name === '草莓路' && T.signs['stone-' + (id + 1)].name === '石頭路' && !T.signs['road-255'] && T.signs.farm.name === '我的田'; out.傳送洞 = T.gw.holes.b.join() === '54,42' && T.gw.holes.o.join() === '44,42' && T.gw.toys.length === 1;
    out.留底 = JSON.stringify(T.village24.village) === JSON.stringify(mine) && T.village24.signs['road-255'].name === '草莓路'; const once = JSON.stringify([T.village, T.signs, T.gw]); PAGE.home.init(); out.只搬一次 = JSON.stringify([T.village, T.signs, T.gw]) === once; const nav = Meadow.navigation(T.village); out.搬完有路 = Meadow.destinations(T.village, nav).length >= 30;
    const k = JSON.parse(keep); T.village = k.v; T.signs = k.s; T.gw = k.g; if (k.b) T.village24 = k.b; else delete T.village24; return out; });
  for (const k in moved) ok(moved[k], '舊存檔搬家:' + k);
  const town = await H.ev(() => { const m = PAGE.home.rules.initial(), nav = Meadow.navigation(m), stops = Meadow.destinations(m, nav), miss = nav.sites.filter(s => !stops.some(d => d.key === s.k)).map(s => s.k), want = ['eelhome', 'craft', 'shop', 'bank', 'port', 'factory', 'bay', 'cafe', 'museum', ...Object.keys(TownPublic.sites), ...TownResidents.ids.map(TownResidents.homeKey), ...['forest', 'shops', 'coast', 'park', 'homes'].map(k => 'bus-' + k)].filter(k => !nav.sites.some(s => s.k === k)), reach = Meadow.flood([54, 42], nav.pass);
    return { n: stops.length, miss, want, cut: stops.filter(d => !reach(...d.point)).map(d => d.key), works: !!Gearworks.spot(m, nav, [54, 42], Meadow.route) }; });
  ok(!town.miss.length && !town.want.length && !town.cut.length && town.works, '每個地方都蓋得出來、走得到:' + JSON.stringify(town));
  // 公車
  const far = () => H.ev(() => { const { leader, targets } = Meadow.see(), at = k => { const e = targets.find(t => t.k === k).entry; return Math.hypot(leader.x - e[0], leader.z - e[1]); }; return { door: at('cafe'), stop: at('bus-shops'), page: KIT.page, win: !!$('.mask') }; });
  // 過場加速後只有 0.08 秒,按完才等會錯過:先開始等再按,而且照真的速度演
  const ride = async k => { await H.ev(() => { KIT.fast = 1; }); const seen = page.locator('.mw-ride').waitFor(); await H.tap(`[data-place=${k}]`); await seen; };
  await H.enter('bus'); await H.tap('.tp-ride'); await H.look('公車選地點');
  ok(!await page.locator('[data-place=gearworks]').count(), '還沒發現的工廠不在公車清單'); await ride('cafe'); await H.look('公車過場'); await H.ev(() => { KIT.fast = 20; }); await page.waitForFunction(() => !$('.mw-fade'));
  await page.waitForFunction(() => { const { leader, targets } = Meadow.see(), e = targets.find(t => t.k === 'cafe').entry; return Math.hypot(leader.x - e[0], leader.z - e[1]) < .8; }, null, { timeout: 20000 }); const door = await far();
  ok(door.page === 'home' && !door.win, '走到咖啡店門口,沒有自己進門');
  // 途中拖曳就換孩子走
  await H.place('post'); await H.ev(() => { Meadow.see().find('bus-shops'); }); await page.locator('[data-place=post]').waitFor({ timeout: 20000 }); await ride('ranch'); await H.ev(() => { KIT.fast = 20; }); await page.waitForFunction(() => !$('.mw-fade')); await H.drag([[400, 420], [430, 420]]); await H.wait(300);
  const p1 = await H.ev(() => [Meadow.see().leader.x, Meadow.see().leader.z]); await H.wait(900); const p2 = await H.ev(() => [Meadow.see().leader.x, Meadow.see().leader.z]); ok(Math.hypot(p1[0] - p2[0], p1[1] - p2[1]) < .2, '拖曳後不再自動走');
  // 地面一塊一塊畫,最後要全部畫好;全景的地名不互相蓋住
  await page.waitForFunction(() => !Meadow.see().w.paint(0, 0, -99) && new Set(Meadow.see().w.land.map(l => l.material.map.uuid)).size === 9, null, { timeout: 20000 }); ok(true, '九塊地都畫好了');
  await H.tap('.fit'); await H.wait(400); await H.look('全景'); const pins = await page.locator('.mw-pin:visible').evaluateAll(b => b.map(x => [x.dataset.stop, x.getBoundingClientRect()]));
  const hit = pins.flatMap(([a, p], i) => pins.slice(i + 1).filter(([, q]) => Math.min(p.right, q.right) - Math.max(p.left, q.left) > 1 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 1).map(([b]) => a + '×' + b));
  ok(!hit.length && ['center', 'forest', 'shops', 'coast', 'park', 'homes'].every(k => pins.some(p => p[0] === k)), '全景看得到六區、地名不重疊:' + pins.length + ' ' + hit);
};
