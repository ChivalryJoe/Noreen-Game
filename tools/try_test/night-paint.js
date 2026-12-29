module.exports = async (page, ok, H) => {
  await H.ev(() => {
    window.paintResult = null;
    WorkshopFinish.open({
      svg: '<svg viewBox="0 0 200 200"><circle cx="62" cy="100" r="40" fill="#ffeeee"/><circle cx="146" cy="100" r="38" fill="#eeffee"/></svg>',
      onDone: result => { paintResult = result; }
    });
  });
  await H.tap('.wf-palette + button');
  const current = await page.locator('.wf-current').evaluate(e => getComputedStyle(e).backgroundColor);
  const b = await page.locator('.wf-plane').boundingBox();
  await H.drag([[b.x + 10, b.y + 14], [b.x + b.width * .43, b.y + 18]]);
  const slide = await page.locator('.wf-light').boundingBox();
  await H.drag([[slide.x + 20, slide.y + 20], [slide.x + 20, slide.y + slide.height * .45]]);
  ok(await page.locator('.wf-current').evaluate(e => getComputedStyle(e).backgroundColor) === current &&
    await page.locator('.wf-new').evaluate(e => getComputedStyle(e).backgroundColor) !== current, '拖曳更新新色並保留目前色樣');
  await H.tap('.wf-picker .wf-done');
  await H.tap('.wf-modes [data-mode=fill]');
  const left = page.locator('[data-paint-region="0"]');
  const right = page.locator('[data-paint-region="1"]');
  const leftPoint = await H.at('[data-paint-region="0"]');
  await page.mouse.click(...leftPoint);
  ok(await left.getAttribute('fill') !== '#ffeeee' && await right.getAttribute('fill') === '#eeffee', '點一區只改一區');
  await H.tap('.wf-undo');
  ok(await left.getAttribute('fill') === '#ffeeee', '可復原單區填色');
  await H.drag([leftPoint, await H.at('[data-paint-region="1"]')]);
  await H.tap('.wf-dialog .wf-done');
  ok(await H.ev(() => Object.keys(paintResult.regions).length === 2 && paintResult.fill === null), '滑過兩個獨立區域並個別存檔');
  ok(await H.ev(() => WorkshopFinish.decorate('<svg viewBox="0 0 200 200"><circle r="10"/></svg>', { fill:'#123456' }).includes('fill="#123456"')), '舊作品的全圖底色仍可顯示');
};
