// 遊戲廳新作:入口進得去,五個原型都打得開,上一頁會回到選單
module.exports = async (page, ok, H) => {
  await H.open('home'); await H.look('入口'); await H.shot('home'); await H.tap('.hm-w'); const n = await page.locator('.ha-b').count(); ok(n === 5, '五個原型:' + n); await H.look('新作選單'); await H.shot('hall');
  for (let i = 0; i < n; i++) { await H.tap('.ha-b', i); const p = await H.ev(() => KIT.page); ok(p === await H.ev(i => HALL[i][0], i), '打開 ' + p); await H.tap('.tb .home'); ok(await H.ev(() => KIT.page) === 'hall', p + ' 回到選單'); }
};
