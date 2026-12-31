// 五個設施入口、試玩回合、正式存檔與解鎖。
module.exports = async (page, ok, H) => {
  const { ev, tap } = H;
  const trial = async key => {
    await ev(key => TownFacilities.enter(key), key);
    await page.locator('.mask').waitFor();
  };
  await tap('.vl-menu');
  ok(await ev(() => ['shop', 'port', 'bank', 'factory', 'bay'].every(k => $('[data-place="' + k + '"]'))), '選地點有五個設施');
  await tap('.vl-drawer .shut');
  await H.enter('shop');
  ok(await page.locator('.tf-directory [data-job="florist"]').count() === 1, '商店街有花店');
  await tap('.tf-directory [data-job="supplies"]');
  const before = await ev(() => [T.money, has('wool')]);
  await tap('.tf-counter [data-item="wool"]');
  await tap('.tf-pay');
  ok(await ev(([money, wool]) => T.money === money - 5 && has('wool') === wool + 1, before), '試玩雜貨結帳使用既有錢包和背包');
  await tap('.wx');
  const text = async selector => (await page.locator(selector).textContent()).replace(/[^\p{Script=Han}]/gu, '');
  await trial('shop');
  await tap('[data-job="florist"]');
  const flowerOrder = await text('.tf-counter p');
  const color = ['粉紅', '黃色', '紫色', '白色'].findIndex(c => flowerOrder.includes(c));
  for (let i = 0; i < 3; i++) await tap('.tf-flower', color);
  if (flowerOrder.includes('盆栽')) await tap('.tf-pot');
  await tap('.tf-send');
  ok(await ev(() => T.town.works.florist.stems.length === 3), '花店可完成指定花色和形式的訂單');
  await tap('.wx');
  await trial('shop');
  await tap('[data-job="station"]');
  const request = await text('.tf-counter p');
  const load = await page.locator('.tf-load').allTextContents();
  await tap('.tf-load', load.findIndex(label => request.includes(label.replace(/[^\p{Script=Han}]/gu, ''))));
  const stops = ['星星鎮', '月亮灣', '彩虹村'];
  await tap('.tf-stop', stops.findIndex(stop => request.includes(stop)));
  ok((await text('.tf-counter p')).includes('感謝卡'), '車站可將指定貨物送到正確地點');
  await tap('.wx');
  await trial('factory');
  await tap('[data-job="quality"]');
  ok(await page.locator('.tf-label').count() === 3, '加工坊可進入果醬品檢');
  for (let i = 0; i < 3; i++) {
    const fruit = await ev(() => ['apple', 'berry', 'lemon'].findIndex(id => $('.tf-belt span svg')?.outerHTML === el(ITEM[id].ic).outerHTML));
    await tap('.tf-label', fruit);
  }
  ok((await text('.tf-counter p')).includes('可以出貨'), '檢查三瓶果醬後可以出貨');
  await tap('.wx');
  const trialSave = await ev(() => JSON.stringify(T));
  await trial('port');
  await tap('.coast .market');
  const kinds = {虱目魚:0, 鮭魚:0, 蝦:1, 小蝦:1, 蚵仔:2, 淡菜:2, 海帶:3, 紫菜:3};
  for (let i = 0; i < 8; i++) {
    const species = (await page.locator('[data-catch]').textContent()).replace(/[^\p{Script=Han}]/gu, '');
    await tap('.coast-basket', kinds[species]);
  }
  ok(await page.locator('.chill').isEnabled(), '分類八份漁獲後才可冷藏');
  await tap('.chill');
  ok(await page.locator('.chill').isDisabled(), '冷藏只送出一次');
  await tap('.wx');
  await trial('port');
  await tap('.coast .repair');
  for (let i = 0; i < 3; i++) {
    const shape = await page.locator('.coast-hull span').textContent();
    await tap('.coast-patches button', ['●','▲','■'].indexOf(shape));
  }
  ok(await page.locator('.coast-patches button:disabled').count() === 3, '三種船板可補好缺口');
  await tap('.wx');
  await trial('port');
  await tap('.coast .lighthouse');
  await tap('.beacon');
  ok(await page.locator('.coast-night.lit').count() === 1, '燈塔可切換照明');
  await tap('.wx');
  await trial('bank');
  for (let i = 0; i < 3; i++) await tap('.deposit');
  ok(await ev(() => $('progress').value === 30), '三次存入達成試玩目標');
  await tap('.withdraw');
  ok(await ev(() => $('progress').value === 20), '提款立即更新進度');
  await tap('.wx');
  await trial('bay');
  await tap('.farther');
  await tap('.farther');
  ok(await page.locator('.coast-seesaw > div').evaluate(el => el.style.transform === 'rotate(0deg)'), '蹺蹺板可以調到平衡');
  await tap('.wx');
  ok(await ev(s => JSON.stringify(T) === s, trialSave), '海邊練習活動不修改試玩存檔');

  await page.goto(H.url);
  await page.waitForFunction(() => typeof town === 'function');
  await ev(zy => {
    S = migrateSave({ name:'階段六', active:'a', eels:{ a:mkEel('甲'), b:mkEel('乙') }, ver:SAVE_VER, t:0 });
    ZY_ON = !!zy;
    S.inv = {蝦:3, 稻米:2};
    wallet().twd = 195;
    town();
  }, H.zy);
  async function visit(key, mode = 'official') {
    const townFrame = page.frameLocator('.town3d-frame');
    await townFrame.locator('.vl-name').waitFor();
    await townFrame.locator('.vl-menu').click();
    await townFrame.locator(`[data-place="${key}"]`).click();
    await townFrame.locator('.mw-fade').waitFor({ state: 'detached' });
    await page.frames().find(f => f.parentFrame() === page.mainFrame()).evaluate(k => Meadow.see().find(k), key);
    await townFrame.locator('.tf-' + mode).click();
    return townFrame;
  }
  await visit('bay');
  await page.locator('.toast').waitFor();
  ok(await page.locator('.town3d-frame').count() === 1 && await page.locator('#tmap').count() === 0, '一級仍不能開正式海灣');
  await ev(() => { townData().lv = 3; });
  await visit('bay');
  await page.locator('#tmap[data-z="bay"]').waitFor();
  ok(await ev(() => tmLv(townData(), 'apt') === 0), '開放海灣不會解鎖尚未建成的公寓');
  await ev(() => town());
  await visit('port');
  await page.locator('.hbs').waitFor();
  await page.locator('.hbs button').filter({ hasText: /漁.*市.*場/ }).click();
  ok(await page.locator('#ssl [data-s="稻米"]').count() === 0, '漁市場只收海產');
  await tap('#ssl [data-s="蝦"][data-n="2"]');
  ok(await ev(() => S.inv.蝦 === 1 && S.inv.稻米 === 2 && wallet().twd === 201), '沿用正式售價與保留一份');
  await ev(() => town());
  const bankTrial = await visit('bank', 'trial');
  await bankTrial.locator('.deposit').click();
  ok(await ev(() => wallet().twd === 201 && bankSaved() === 0), '嵌入頁的銀行練習不會搬動正式存款');
  await bankTrial.locator('.wx').click();
  await visit('bank');
  await page.locator('#bkv').waitFor();
  await page.locator('button').filter({hasText:/存.*錢.*目.*標/}).click();
  await page.locator('#goal').fill('30');
  await tap('.bankp [data-a="goal"]');
  ok(await ev(() => bank().goal === 30 && S.eels.a.name === '甲' && S.eels.b.name === '乙'), '既有目標欄位保存正式進度');
  await ev(() => town());
  await visit('shop');
  await page.locator('.wr-spot[data-s="buy"]').waitFor();
  await ev(() => town());
  await visit('factory');
  await page.locator('.fws .fw-belt').waitFor();
  ok(await page.locator('.town3d-frame').count() === 0, '可以進入正式加工坊');
  ok(await ev(() => {
    saveNow();
    const d = JSON.parse(localStorage.getItem('eel_階段六'));
    return d.bank.goal === 30 && d.inv.蝦 === 1 && d.inv.稻米 === 2 &&
      d.town.lv === 3 && d.eels.a.name === '甲' && d.eels.b.name === '乙';
  }), '銀行、背包、小鎮等級與雙鰻名字保留在同一份正式存檔');
};
