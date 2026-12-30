// 存檔保護:先放正式遊戲的假存檔,四頁都打開、過幾天、重新開始,最後要一個字都沒變
module.exports = async (page, ok, H) => {
  const blank = H.url + 'fonts/OFL.txt', put = { eel_測試: '{"a":1}', eel_names: '["測試"]', 'eeladv.save.v1': '{"lv":3}', raHint: '1', 'eel.upload.code': 'abc' };
  await page.goto(blank);
  await page.evaluate(async put => { for (const k in put) localStorage.setItem(k, put[k]); sessionStorage.setItem('eel_s', '1'); await new Promise((res, rej) => { const r = indexedDB.open('eel', 2); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => { const t = r.result.transaction('kv', 'readwrite'); t.objectStore('kv').put({ hello: '世界' }, 'save'); t.oncomplete = () => { r.result.close(); res(); }; }; r.onerror = rej; }); const c = await caches.open('eel-test'); await c.put('/x', new Response('keep')); }, put);
  await page.goto(H.url + 'try/'); await page.waitForSelector('.scr'); await page.evaluate(() => { KIT.fast = 20; });
  const inside = await page.evaluate(() => { const o = {}; o.read = localStorage.getItem('eel_names'); localStorage.setItem('eel_names', '壞掉'); localStorage.removeItem('eel_測試'); localStorage.clear(); try { localStorage.eel_names = '壞掉'; } catch (e) { } try { delete localStorage.eel_names; } catch (e) { } o.len = Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)).filter(k => !k.startsWith('try_')).length; o.idb = typeof indexedDB; o.ca = typeof caches; o.ses = sessionStorage.getItem('eel_s'); return o; });
  ok(inside.read === null && inside.ses === null && inside.len === 0, '試玩頁讀不到正式存檔'); ok(inside.idb === 'undefined' && inside.ca === 'undefined', 'IndexedDB 和快取都關掉');
  for (const p of ['ranch', 'farm', 'workshop', 'town', 'clinic', 'lab', 'make', 'gear', 'hole', 'hole3d']) { await page.evaluate(p => go(p), p); await page.waitForTimeout(150); }
  await page.evaluate(() => { nextDay(); }); await page.waitForTimeout(500); await page.evaluate(() => { saveNow(); });
  ok(await page.evaluate(() => !!localStorage.getItem('try_save_v1')), '試玩進度有存'); await page.reload(); await page.waitForSelector('.scr'); ok(await page.evaluate(() => T.day) === 2, '重新整理後進度還在');
  await page.evaluate(() => resetAll()); ok(await page.evaluate(() => T.day) === 1, '重新開始會回到第 1 天');
  await page.goto(blank);
  const after = await page.evaluate(async () => ({ ls: Object.fromEntries(Object.keys(localStorage).filter(k => !k.startsWith('try_')).map(k => [k, localStorage.getItem(k)])), s: sessionStorage.getItem('eel_s'), db: await new Promise(res => { const r = indexedDB.open('eel'); r.onsuccess = () => { const g = r.result.transaction('kv').objectStore('kv').get('save'); g.onsuccess = () => res([r.result.version, g.result]); }; }), dbs: (await indexedDB.databases()).length, c: await (await (await caches.open('eel-test')).match('/x')).text() }));
  ok(JSON.stringify(after.ls, Object.keys(put).sort()) === JSON.stringify(put, Object.keys(put).sort()) && Object.keys(after.ls).length === Object.keys(put).length, '正式存檔一個字都沒變'); ok(after.s === '1' && after.c === 'keep' && after.dbs === 1 && after.db[0] === 2 && after.db[1].hello === '世界', '資料庫、快取都沒變');
  ok((await page.evaluate(() => navigator.serviceWorker.getRegistrations().then(r => r.length))) === 0, '沒有裝 service worker');
};
