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
};
