// 小鎮診所的平面導覽、看診入口及無 WebGL 時的操作。
module.exports = async (page, ok, H) => {
  const { ev, open, tap } = H;
  const room = id => `[data-clinic-room="${id}"]`;
  const action = id => `[data-clinic-action="${id}"]`;
  const rooms = ['reception', 'waiting', 'consult', 'exam', 'imaging', 'treatment', 'education', 'vet'];

  await H.enter('clinic');
  ok(await ev(() => KIT.page === 'clinic3d'), '小鎮地圖帶到診所室內');
  ok(await page.locator('.pg-clinic3d canvas').count() === 0, '室內導覽使用平面選單');
  ok(await page.locator('[data-clinic-room]').count() === rooms.length, '八個室內空間皆可選擇');

  for (const id of rooms) {
    await tap(room(id));
    ok(await page.locator(room(id)).getAttribute('aria-pressed') === 'true'
      && await page.locator(action(id)).isVisible(), `可選取室內空間 ${id}`);
  }
  await H.look('獸醫診間');

  await tap(room('consult'));
  await tap(action('consult'));
  ok(await page.locator('.cl-bi').count() > 0, '問診室開啟原有病例本');
  await tap('.wx');
  await tap('.tb .home');
  ok(await ev(() => KIT.page === 'clinic3d')
    && await page.locator(room('consult')).getAttribute('aria-pressed') === 'true', '回到原先的室內空間');
  ok(await page.locator('.pg-clinic3d canvas').count() === 0, '往返後維持平面導覽');

  await tap('.tb .home');
  await tap('.vl-build');
  await tap('.vl-find');
  await page.locator('.vl-row').filter({ hasText: /診.*所/ }).locator('.visit').click();
  ok(await ev(() => KIT.page === 'clinic3d'), '小鎮找地方可進診所室內');

  await open('town', { at: 'clinic' });
  await tap('.tw [data-b="clinic"]');
  ok(await ev(() => KIT.page === 'clinic3d'), '從舊版街景的診所進入室內');
  await tap('.tb .home');
  ok(await ev(() => KIT.page === 'town'), '離開診所會回街景');
  await open('clinic3d');

  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return /webgl/.test(type) ? null : getContext.call(this, type, ...args);
    };
  });
  await page.reload();
  await page.locator(room('waiting')).waitFor();
  ok(await page.locator('.cl3-list').isVisible(), '無 WebGL 時顯示診所導覽');
  await tap(room('waiting'));
  await tap(action('waiting'));
  ok(await page.locator('.cl-wait').count() === 4, '無 WebGL 時仍可進原有候診區');

  await open('clinic3d', { id: 'scrape', npc: 'squirrel', back: 'town' });
  await tap(action('reception'));
  ok(await ev(() => CLN.state()?.id === 'scrape' && CLN.state()?.npc === 'squirrel'), '接待保留街上轉介的居民和病例');
};
