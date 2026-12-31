// 入口:?try 會轉到試玩頁而且不執行遊戲程式;正式遊戲、?debug 照常;裝了 service worker 以後改版,重新整理看得到新版
module.exports = async (page, ok, H) => {
  await page.goto(H.url + '?try'); await page.waitForURL(/\/try\//); await page.waitForSelector('.hm-b'); ok(true, '轉到試玩頁');
  ok(await page.evaluate(() => typeof S === 'undefined'), '試玩頁沒有載入正式遊戲');
  const keys = async () => { await page.goto(H.url + 'fonts/OFL.txt'); return page.evaluate(() => Object.keys(localStorage).filter(k => !k.startsWith('try_'))); };
  ok(!(await keys()).length, '經過 ?try 沒有寫進正式遊戲的 key'); ok((await page.evaluate(() => indexedDB.databases().then(d => d.length))) === 0, '經過 ?try 沒有建立正式資料庫');
  await page.goto(H.url + '?tryit=1'); await page.waitForTimeout(400); ok(!/\/try\//.test(page.url()), '別的參數不會轉');
  await page.goto(H.url + '?debug=1'); await page.waitForFunction(() => typeof FRIENDS !== 'undefined' && document.querySelector('#stage').children.length); ok(await page.evaluate(() => !/\/try\//.test(location.href)), '?debug 照常打開正式遊戲');
  await page.evaluate(() => navigator.serviceWorker.ready); await page.waitForFunction(() => navigator.serviceWorker.controller || (location.reload(), false), null, { timeout: 60000 }).catch(() => { });
  await page.goto(H.url + 'try/'); await page.waitForSelector('.hm-b'); const v = await page.evaluate(() => TRY_VER); ok(await page.evaluate(() => !!navigator.serviceWorker.controller), 'service worker 有管到試玩頁(才測得到舊版問題)');
  const fs = require('fs'), path = require('path'); H.over['try/kit.js'] = Buffer.from(fs.readFileSync(path.join(__dirname, '../../try/kit.js'), 'utf8').replace(`'${v}'`, "'try-new'"));
  await page.reload(); await page.waitForSelector('.hm-b'); ok(await page.evaluate(() => TRY_VER) === 'try-new', '改版以後重新整理就看到新版'); delete H.over['try/kit.js'];
  await page.goto(H.url);
  await page.evaluate(() => {
    S = migrateSave({ name: '小鰻', active: 'a', eels: { a: mkEel('甲'), b: mkEel('乙') }, ver: SAVE_VER, t: 0 });
    wallet().twd = 195;
    home();
    saveNow();
  });
  await page.locator('.homebtns button').filter({ hasText: /小.*鎮/ }).click();
  const town = page.frameLocator('.town3d-frame');
  await town.locator('canvas.meadow').waitFor();
  ok(await page.locator('#tmap').count() === 0, '正式遊戲的小鎮入口預設開 3D 頁');
  const townFrame = page.frames().find(f => f.parentFrame() === page.mainFrame() && new URL(f.url()).pathname.endsWith('/try/'));
  ok(await townFrame.evaluate(() => meadowBytes instanceof Uint8Array && typeof MEADOW_GLB === 'undefined'), '小鎮直接使用壓縮模型，不重複下載原始腳本');
  ok(await town.locator('.vl-site').first().isHidden() && await town.locator('.vl-public').isHidden(), '散步時收起快捷鍵');
  await town.locator('.vl-menu').tap();
  ok(await town.locator('.vl-options button').count() === 13, '地點選單包含原本的快捷鍵');
  await town.locator('.vl-places .wx').tap();
  const label = await town.locator('.tp-target:visible,.mw-facility:visible').first().boundingBox();
  const session = await page.context().newCDPSession(page);
  const x = label.x + label.width / 2, y = label.y + label.height / 2;
  await session.send('Input.dispatchTouchEvent', {type:'touchStart', touchPoints:[{x,y}]});
  await session.send('Input.dispatchTouchEvent', {type:'touchMove', touchPoints:[{x:x+65,y}]});
  ok(await town.locator('.mw-stick').isVisible(), '從地標拖曳也能操控小鰻');
  await session.send('Input.dispatchTouchEvent', {type:'touchCancel', touchPoints:[]});
  ok(await town.locator('.mw-stick').isHidden(), '手勢中斷後放開搖桿');
  await session.detach();
  const protectedSave = await townFrame.evaluate(() => {
    const original = localStorage.getItem('eel_小鰻');
    localStorage.setItem('eel_小鰻', '{}');
    return original === null && localStorage.getItem('eel_小鰻') === null;
  });
  ok(protectedSave && await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem('eel_小鰻'));
    return saved?.name === '小鰻' && saved.wallet.twd === 195 && saved.eels.a.name === '甲';
  }), '正式存檔和試玩存檔隔離');
  await page.locator('.town3d > .btn').filter({ hasText: /原.*有.*設.*施/ }).click();
  ok(await page.locator('#tmap').isVisible(), '原有設施可開啟舊地圖');
  const welcome = page.locator('.overlay:not(.out) .dlg');
  await welcome.waitFor();
  const townPrompt = page.locator('.overlay:not(.out) :is(.dlg,.pf .btn.go)');
  for (let i = 0; i < 12 && await townPrompt.count(); i++) await townPrompt.last().click();
  await page.locator('.tms > .go.bk').click();
  await page.locator('.homebtns button').filter({ hasText: /小.*鎮/ }).click();
  await town.locator('.vl-name').waitFor();
  await page.locator('.town3d > .go.bk').click();
  ok(await page.locator('.homebtns').isVisible() && await page.locator('.town3d-frame').count() === 0, '退出 3D 小鎮可返回原玩家的首頁');
};
