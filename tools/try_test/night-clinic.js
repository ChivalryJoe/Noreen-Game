module.exports = async (page, ok, H) => {
  await H.open('clinic3d');
  ok(await page.locator('.pg-clinic3d canvas').count() === 0 &&
    await page.locator('[data-clinic-room]').count() === 8, '診間由八個可點選的平面入口組成');
  await H.tap('[data-clinic-room=education]');
  await H.tap('[data-clinic-action=education]');
  ok(await page.locator('.cl-bi').count() > 0, '衛教區銜接病例本');

  await H.ev(() => {
    go('clinic');
    void CLN.act(document.querySelector('.pg-clinic'), {t:'用放大鏡看清楚。', run(A) {
      const picture = '<svg viewBox="0 0 140 140"><circle cx="70" cy="70" r="10" fill="#bd7674"/></svg>';
      A.pic(picture,360,280,140,140);
      CLN.lens(A, {x:360,y:280,w:140,hh:140,h:picture}, {x:600,y:330,z:1.8});
    } });
  });
  const glass = page.locator('.cl-magnifier .cl-lens');
  const stage = await page.locator('#stage').boundingBox();
  const center = await H.at('.cl-magnifier .cl-lens');
  await H.drag([center, [stage.x+stage.width*430/1024, stage.y+stage.height*350/768]]);
  const check = await glass.evaluate(e => {
    const lens = e.getBoundingClientRect(), wound = e.querySelector('circle').getBoundingClientRect();
    const original = e.closest('.cl-in').querySelector('.cl-p:not(.cl-tool) circle').getBoundingClientRect();
    return { ratio: wound.width/original.width, offset: Math.hypot(lens.x+lens.width/2-wound.x-wound.width/2,lens.y+lens.height/2-wound.y-wound.height/2) };
  });
  ok(Math.abs(check.ratio-1.8)<.07 && check.offset<5, '傷口在 1.8 倍鏡片內正確對準位置');
  await H.drag([await H.at('.cl-magnifier .cl-lens'), [stage.x+stage.width-1, stage.y+stage.height-1]]);
  const boundary = await glass.boundingBox();
  ok(!!boundary && boundary.x+boundary.width <= stage.x+stage.width+1 &&
    boundary.y+boundary.height <= stage.y+stage.height+1, '拖到畫面邊緣時鏡片仍完整可見');
  ok(await H.ev(() => {
    const c=CLINIC_CASES.find(c=>c.id==='tetanus');
    return c.tips[1][0].includes('流動清水') && /小傷口.*門診.*抽搐.*119/.test(c.warn);
  }), '小傷口評估疫苗與急症撥打 119 分開說明');
};
