module.exports = async (page, ok, H) => {
  const routes = await H.ev(() => {
    const m = T.village, { ok: pass, sites } = Meadow.navigation(m);
    const port = sites.find(s => s.k === 'port'), home = sites.find(s => s.k === 'eelhome');
    const connected = point => Meadow.route([30, 18], point, pass).len < .3;
    const coastWalk = m.cells.flatMap(([_, k], i) => {
      const p = [2 * Math.floor(i / TOWN_N), 2 * (i % TOWN_N)];
      return port && ['stone', 'bridge'].includes(k) && Math.hypot(p[0] - port.x, p[1] - port.z) < 8 ? [p] : [];
    });
    return { home: !!home && connected(home.entry), port: !!port && connected(port.entry),
      coast: coastWalk.filter(connected).length, blocked: coastWalk.filter(p => !connected(p)) };
  });
  ok(routes.home && routes.port && routes.coast > 0, '住宅與漁港入口連到步道 ' + JSON.stringify(routes));
  await H.ev(() => { T.ranch.A[0].live = 1; });
  await H.enter('eelhome');
  ok(await page.locator('.eel-guest').count() === 1, '動物休息區列出帶回家的動物');
  await H.tap('.tb .home');
  await H.talk([0]);
  ok(await H.ev(() => T.ranch.walkHome && PAGE.ranch.meadow.followers().length === 1 &&
    !PAGE.ranch.meadow.animals().some(a => a.live)), '同一隻動物只在同行隊伍出現');
  await H.enter('eelhome');
  await H.tap('.tb .home');
  await H.talk([2]);
  ok(await H.ev(() => !T.ranch.A[0].live && !PAGE.ranch.meadow.followers().length), '可請動物回牧場');

  await page.goto(H.url);
  await page.waitForFunction(() => typeof home === 'function' && document.querySelector('#stage'));
  await H.ev(() => {
    S = migrateSave({ name: '小鰻', active: 'b', eels: { a: mkEel('甲'), b: mkEel('乙') }, ver: SAVE_VER });
    town();
  });
  const town = page.frameLocator('.town3d-frame');
  await town.locator('.roaming[data-active-eel="b"]').waitFor();
  await town.locator('.vl-eel').click();
  ok(await H.ev(() => S.active === 'a'), '正式主角選擇由小鎮寫回首頁');
  await town.locator('.vl-menu').click();
  await town.locator('[data-place="eelhome"]').click();
  await town.locator('.mw-fade').waitFor({ state: 'detached' });
  await page.frames().find(f => f.parentFrame() === page.mainFrame()).evaluate(() => Meadow.see().find('eelhome'));
  await page.locator('.bg-home .card').first().waitFor();
  ok(await H.ev(() => {
    const rooms = document.querySelectorAll('.bg-home .card');
    return rooms.length === Object.keys(ROOMS).length &&
      document.querySelector('.bg-home .say')?.textContent.includes('雙');
  }), '小鎮入口接到正式我的家');
};
