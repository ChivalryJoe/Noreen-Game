// 同一個存檔經過整合後的地圖、時間預覽及正式舊設施入口。
module.exports = async (page, ok, H) => {
  const E = H.ev;
  await page.locator('canvas.meadow').waitFor();
  const coverage = await E(() => {
    const sites = Meadow.locations(T.village);
    const nav = Meadow.navigation(T.village);
    const stops = Meadow.destinations(T.village, nav);
    return {
      publicSites: sites.filter(site => site.public).length,
      commerce: sites.filter(site => site.small).length,
      routes: stops.every(({ point }) => Meadow.route(stops[0].point, point, nav.ok).len <= .3),
      fields: !!PAGE.farm.meadow && !!PAGE.ranch.meadow,
    };
  });
  ok(coverage.publicSites === 17 && coverage.commerce === 5 && coverage.routes && coverage.fields, JSON.stringify(coverage));
  ok(await E(() => {
    const live = T.village;
    try {
      const legacy = PAGE.home.rules.initial();
      legacy.cells[634] = [0, 'road', 'road-634'];
      legacy.sites.town = [31, 23, 0];
      const before = JSON.stringify(legacy);
      T.village = legacy;
      PAGE.home.init();
      return JSON.stringify(T.village) === before;
    } finally {
      T.village = live;
    }
  }), '整地、路牌與萬事屋舊座標保留');
  const day = await E(() => T.day);
  await H.tap('.mw-clock');
  await H.look('時間和天氣');
  await H.tap('.mw-weather:first-child button', 1);
  for (const [i, kind] of ['clear', 'cloud', 'mist', 'rain', 'heavy', 'typhoon', 'snow', 'auto'].entries()) {
    await H.tap('.mw-clock');
    await H.tap('.mw-weather:last-child button', (i + 1) % 8);
    ok(await E(kind => {
      const actual = $('.mw-clock').dataset.weather;
      return JSON.parse(localStorage.getItem(SAVE_KEY)).weather === kind &&
        (kind === 'auto' ? ['mist', 'rain'].includes(actual) : actual === kind) &&
        $('.mw-rain').dataset.weather === actual &&
        $('.mw-rain').hidden === !['rain','heavy','typhoon'].includes(actual) && $('.mw-snow').hidden === (actual !== 'snow');
    }, kind), '清晨切換並記住天氣 ' + kind);
    if (kind === 'typhoon') {
      ok(await E(() => !$('.tp-resident') && !TownPublic.events(6).length &&
        Meadow.see().residents.some(p => p.returning && p.path.length && p.zone === TownResidents.homeKey(p.id))),
      '颱風暫停戶外事件，居民沿路跑回自己的家');
      const start = await E(() => {
        const canvas = $('canvas.meadow'), {leader} = Meadow.see();
        for (const [type,clientY] of [['pointerdown',380],['pointermove',450]]) {
          canvas.dispatchEvent(new PointerEvent(type,{pointerId:55,pointerType:'mouse',clientX:512,clientY}));
        }
        return [leader.x,leader.z];
      });
      await page.waitForFunction(([x,z]) => {
        const {leader} = Meadow.see();
        return Math.hypot(leader.x-x,leader.z-z) > .1;
      }, start);
      const stopped = await E(() => {
        $('canvas.meadow').dispatchEvent(new PointerEvent('pointerup',{pointerId:55,clientX:512,clientY:450}));
        const {leader} = Meadow.see();
        return [leader.x,leader.z,leader.yaw];
      });
      ok(stopped[2] < -.13, '往下拖曳時被陣風吹向左側');
      await page.waitForFunction(() => Meadow.see().residents.every(p => !p.point && !p.a.visible), null, {timeout:60000});
      ok(await E(([x,z]) => {
        const {leader,ok} = Meadow.see();
        return leader.x===x && leader.z===z && ok(x,z);
      }, stopped), '放手後站穩，居民全部進屋');
    }
  }
  await H.tap('.mw-clock');
  await page.locator('.mask').getByRole('button').filter({ hasText: /黃.*昏/ }).click();
  await H.tap('.mw-clock');
  await page.locator('.mask').getByRole('button').filter({ hasText: /下.*雨/ }).click();
  ok(await E(day => T.day === day && !$('.mw-rain').hidden && !!$('.tp-resident'), day), '預覽時段與天氣同時保留居民事件及遊戲日期');
  await E(() => {
    const plot = T.farm.plots[0];
    Object.assign(plot,{crop:'corn',water:0});
    TownPublic.open('tower');
  });
  for(const step of [2,1,0])await H.tap('.tp-step',step);
  ok(await E(() => T.farm.plots[0].water === 1), '水塔完成接管後，沿用農場水路澆灌相通的田格');
  await H.tap('.wx');
  await H.enter('craft');
  ok(await E(() => KIT.page === 'workshop'), '手作棚可從同一張 3D 地圖進入');
  await H.open('home');
  await H.enter('clinic');
  ok(await E(() => KIT.page === 'clinic3d'), '同一張地圖的診所開啟診所室內');
  await H.open('home');
  await H.look('整合地圖工具列');

  await page.goto(H.url);
  const save = await E(() => {
    S = migrateSave({ name:'整合驗證', active:'a', eels:{ a:mkEel('甲'), b:mkEel('乙') }, ver:6, t:0 });
    wallet().twd = 195;
    saveNow();
    town();
    return localStorage.getItem('eel_整合驗證');
  });
  const frame = page.frameLocator('.town3d-frame');
  const handle = await frame.locator('canvas.meadow').elementHandle();
  const inside = await (await handle.ownerFrame()).evaluate(() => {
    localStorage.setItem('eel_整合驗證','{}');
    return localStorage.getItem('eel_整合驗證');
  });
  ok(JSON.parse(save).ver === 7 && inside === null && await E(() => localStorage.getItem('eel_整合驗證')) === save,
    '正式 v6 存檔可進入合併版，試玩仍無法讀寫正式存檔');
  await page.locator('.town3d > .btn').filter({ hasText: /原.*有.*設.*施/ }).click();
  await page.locator('#tmap').waitFor();
  ok(await E(() => wallet().twd === 195 && S.eels.a.name === '甲'), '舊地圖保留錢包與雙鰻進度');
};
