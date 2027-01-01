/* 小鎮試玩頁測試(要有 playwright)。用法:node tools/try_test.js [頁 ...] [--shot 資料夾] [--fixture]
   每一頁的測試在 tools/try_test/<頁>.js:module.exports = async (page, ok, H) => {}。
   ok(條件, 說明);H 是下面的小工具。測試時 KIT.fast = 20(等待時間縮短)。
   --fixture 由 Playwright 讀取檔案來回應請求，供本機 HTTP 受限時使用；需要 service worker 的 entry 測試仍須正常 HTTP。
   慢的可以拆開同時跑:ZY=0 或 ZY=1 只跑關/開注音;RANCH=、TOWN=、CLINIC= 只跑某幾段(段名看各檔開頭)。 */
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), MT = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.json': 'application/json', '.txt': 'text/plain' };
const A = process.argv.slice(2), fi = A.indexOf('--fixture'), fixture = fi >= 0;
if (fixture) A.splice(fi, 1);
const si = A.indexOf('--shot'), shot = si >= 0 ? A.splice(si, 2)[1] : null, all = ['safe', 'entry', 'font', 'base', 'village', 'places', 'bigtown', 'terrain', 'houses', 'stage3', 'stage6', 'public', 'stage-integration', 'ranch', 'farm', 'craft', 'workshop', 'pack', 'town', 'town-upgrade', 'clinic', 'clinic3d', 'link', 'hall', 'gearworks', 'gearplay', 'lab', 'goo', 'hole', 'hole3d'], want = A.length ? A : all;
const OVER = {}, LONE = ['safe', 'entry', 'font', 'pack'];      // OVER:測試時臨時換掉某個檔案的內容;LONE:不用開注音再跑一次的
async function asset(pathname) {
  // 入口測試會開純文字頁讀取儲存空間，Chrome 在沒有 HTML 圖示設定時會請求預設圖示。
  if (pathname === '/favicon.ico') pathname = '/icon-192.png';
  const f = path.join(root, decodeURIComponent(pathname));
  const relative = path.relative(root, f);
  if (relative.startsWith('..') || path.isAbsolute(relative)) return { status: 403 };
  const file = pathname.endsWith('/') ? path.join(f, 'index.html') : f;
  try {
    const body = OVER[path.relative(root, file).replace(/\\/g, '/')] ?? await fs.promises.readFile(file);
    return { status: 200, contentType: MT[path.extname(file)] || 'application/octet-stream', body };
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'EISDIR') return { status: 404 };
    throw error;
  }
}
const serve = () => new Promise(res => {
  const s = http.createServer(async (q, r) => {
    const { status, contentType, body } = await asset(q.url.split('?')[0]);
    r.writeHead(status, { 'content-type': contentType || 'text/plain' });
    r.end(body);
  }).listen(0, () => res(s));
});
(async () => {
  const s = fixture ? null : await serve(), url = `http://localhost:${fixture ? 8123 : s.address().port}/`, b = await chromium.launch(require('./browser.js')); let bad = 0, n = 0;
  for (const name of want) {
    if (fixture && name === 'entry') { console.log('- entry:測試 service worker 需要 HTTP'); continue; }
    const file = path.join(__dirname, 'try_test', name + '.js'); if (!fs.existsSync(file)) { console.log(`- ${name}:還沒有測試檔`); continue; }
    for (const zy of LONE.includes(name) ? [0] : process.env.ZY ? [+process.env.ZY] : [0, 1]) {      // 關、開注音各跑一次
      const cx = await b.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true, serviceWorkers: fixture ? 'block' : 'allow' });
      if (fixture) await cx.route('**/*', route => {
        const requestURL = route.request().url();
        return requestURL.startsWith(url) ? asset(new URL(requestURL).pathname).then(a => route.fulfill(a)) : route.abort();
      });
      const page = await cx.newPage(), errs = []; let cnt = 0;
      page.on('console', m => { if (m.type() === 'error') errs.push(m.text() + ' ' + (m.location().url || '')); }); page.on('pageerror', e => errs.push(e.stack.slice(0, 500)));
      const ok = (c, msg) => { n++; cnt++; if (!c) { bad++; console.log(`  ✗ ${name}${zy ? '(注音)' : ''}:${msg}`); } };
      const H = {
        url, zy, cx, over: OVER, ev: (f, a) => page.evaluate(f, a), wait: ms => page.waitForTimeout(ms),
        open: async (p, arg) => { await page.evaluate(([p, a]) => { go(p, a); }, [p, arg]); await page.waitForTimeout(120); },
        fresh: async () => { await page.goto(url + 'try/'); await page.waitForFunction(() => typeof PAGE !== 'undefined' && document.querySelector('.scr')); await page.evaluate(z => { KIT.fast = 20; T.zy = z; ZY_ON = !!z; T.mute = 1; setMute(true); }, zy); },
        at: async sel => { const r = await page.locator(sel).first().boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; },
        tap: async (sel, nth = 0) => { const L = page.locator(sel).nth(nth); await L.waitFor({ state: 'visible', timeout: 4000 }); await L.click({ timeout: 4000, force: true }); await page.waitForTimeout(80); },
        // 3D 小鎮:place 用「選地點」到門口;enter 再點房子進去(find 就是點那棟房子)
        place: async k => { await H.tap('.vl-menu'); await H.tap(`[data-place="${k}"]`); await page.waitForFunction(() => !document.querySelector('.mw-fade,.vl-drawer'), null, { timeout: 8000 }); },
        enter: async k => { await H.place(k); await page.evaluate(k => { Meadow.see().find(k === 'craft' ? 'workshop' : k); }, k); await page.waitForFunction(() => KIT.page !== 'home' || document.querySelector('.mask,.tk'), null, { timeout: 15000 }); await page.waitForTimeout(80); },
        // 手指拖一條線:pts = [[x,y],…]
        drag: async (pts, steps = 8) => { await page.mouse.move(...pts[0]); await page.mouse.down(); for (const p of pts.slice(1)) await page.mouse.move(...p, { steps }); await page.mouse.up(); await page.waitForTimeout(60); },
        // 把對話看完;opts 給每次要按第幾個選項(用完就按第 0 個)。沒有對話就馬上回來
        talk: async (opts = [], max = 40) => { opts = opts.slice(); for (let i = 0; i < max; i++) { const st = await page.evaluate(() => { const m = [...document.querySelectorAll('.tk')].pop(); return !m ? 0 : m.querySelectorAll('.tko .bt').length || -1; }); if (!st) { await page.waitForTimeout(120); if (!await page.evaluate(() => !!document.querySelector('.tk'))) return; continue; } if (st < 0) await page.evaluate(() => [...document.querySelectorAll('.tk')].pop().click()); else { const k = opts.length ? opts.shift() : 0; await page.evaluate(k => { const m = [...document.querySelectorAll('.tk')].pop(), B = m.querySelectorAll('.tko .bt'); B[Math.min(k, B.length - 1)].click(); }, k); } await page.waitForTimeout(60); } },
        shot: async f => { if (shot) await page.screenshot({ path: path.join(shot, `${name}-${f}${zy ? '-zy' : ''}.png`) }); },
        // 版面:字超出舞台、按鈕太小、按鈕的字超出按鈕、捲不到的內容。現在畫面上看得到的都查
        look: async where => { const L = await page.evaluate(() => { const out = [], S = stage.getBoundingClientRect(), vis = e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && +c.opacity > .05; };
          const inScroll = e => { for (let p = e.parentElement; p && p !== stage; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowY + getComputedStyle(p).overflowX)) return true; return false; };
          const top = [...stage.querySelectorAll('.mask')].pop() || stage;
          top.querySelectorAll('button').forEach(e => { if (!vis(e)) return; const r = e.getBoundingClientRect(), t = e.textContent.trim().slice(0, 14) || e.className; if (Math.min(r.width, r.height) < 44) out.push(`按鈕太小 ${Math.round(r.width)}×${Math.round(r.height)}:${t}`); if (!inScroll(e) && !e.closest('.editing .vl-sites') && (r.left < S.left - 2 || r.right > S.right + 2 || r.top < S.top - 2 || r.bottom > S.bottom + 2)) out.push('按鈕超出畫面:' + t); if (e.scrollWidth > e.clientWidth + 3 || e.scrollHeight > e.clientHeight + 6) { if (!e.querySelector('svg') || e.textContent.trim()) if (getComputedStyle(e).overflow !== 'hidden') out.push(`按鈕的字超出按鈕:${t} ${e.scrollWidth}>${e.clientWidth} ${e.scrollHeight}>${e.clientHeight}`); } });
          top.querySelectorAll('.wb,.tkb,.toast,.panel').forEach(e => { if (!vis(e) || /auto|scroll/.test(getComputedStyle(e).overflowY)) return; if (e.scrollHeight > e.clientHeight + 8 || e.scrollWidth > e.clientWidth + 8) out.push(`內容超出框:${e.className} ${e.scrollWidth}×${e.scrollHeight} > ${e.clientWidth}×${e.clientHeight}:${e.textContent.trim().slice(0, 20)}`); const r = e.getBoundingClientRect(); if (r.top < S.top - 60 || r.bottom > S.bottom + 2) out.push('框超出畫面:' + e.className); });
          const w = document.createTreeWalker(top, NodeFilter.SHOW_TEXT); let t; while (t = w.nextNode()) { const v = t.textContent.trim(); if (!v || t.parentElement.closest('.p,svg,.ver,.fly')) continue; const f = parseFloat(getComputedStyle(t.parentElement).fontSize); if (f < 18 && vis(t.parentElement)) out.push(`字太小 ${f}px:${v.slice(0, 12)}`); }
          return [...new Set(out)].slice(0, 12); }); ok(!L.length, `${where}:${L.join('、')}`); }
      };
      try { if (!LONE.includes(name)) await H.fresh(); await require(file)(page, ok, H); } catch (e) { bad++; console.log(`  ✗ ${name}${zy ? '(注音)' : ''}:測試中斷 ${e.stack.slice(0, 600)}`); await H.shot('crash'); }
      if (zy) { const m = await page.evaluate(() => [...KIT.noZy].join('')).catch(() => ''); ok(!m, '這些字沒有注音:' + m); }
      ok(!errs.length, 'console error:' + errs.slice(0, 3).join(' | ')); console.log(`${name}${zy ? '(注音)' : ''}:${cnt} 項`); await cx.close();
    }
  }
  await b.close(); s?.close(); console.log(bad ? `✗ ${bad} 項沒過(共 ${n})` : `✓ 全部通過(${n} 項)`); process.exit(bad ? 1 : 0);
})();
