// 遊戲廳新作:入口進得去,每一款都打得開,上一頁會回到選單
module.exports = async (page, ok, H) => {
  await H.ev(() => { HUI.init('hole'); HUI.init('hole3d'); T.hole.open = 2; T.hole.told.open = T.hole3d.told.open = 1; T.hole3d.open = 1; }); await H.open('home'); await H.look('入口'); await H.shot('home'); await H.enter('school'); await H.look('學校'); await H.tap('.tp-lab'); const n = await page.locator('.ha-b').count(); ok(n === 5, '五款:' + n); await H.look('新作選單'); await H.shot('hall');
  for (let i = 0; i < n; i++) {
    await H.tap('.ha-b', i);
    const p = await H.ev(() => KIT.page);
    ok(p === await H.ev(i => HALL[i][0], i), '打開 ' + p);
    const tabletop = i < 3;
    if (tabletop) await H.tap('.lb-card', 0);
    else await H.open(p, 0);
    const catalog = tabletop ? '.lb-list' : '.hall-room :is(.ho-top,.h3-top) > button:first-child';
    ok(!await page.locator('.tb .home').isVisible() && await page.locator(catalog).isVisible(), p + ' 遊玩時從左側回目錄');
    if (tabletop) await H.tap(catalog);
    else await H.open(p, -1);
    await H.tap('.tb .home');
    ok(await H.ev(() => KIT.page) === 'hall', p + ' 回到選單');
  }
};
