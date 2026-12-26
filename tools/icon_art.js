'use strict';
/* 遊戲圖示和網址預覽圖:用主畫面的海底背景、沙洞和兩隻鰻的圖拼出來。
   node tools/icon_art.js   → icon-512.png、icon-192.png、apple-touch-icon.png(180)、og.jpg(1200×630,貼網址時的預覽圖)
   直接借用遊戲的 eelSVG、burrowFit,鰻圖或背景換了,重跑一次就會跟著換。要有 playwright。 */
const http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const TY = { js: 'text/javascript', html: 'text/html', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', woff2: 'font/woff2', ttf: 'font/ttf' };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TY[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(r => srv.listen(0, r)); const br = await require('playwright').chromium.launch(), url = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  /** w、h 畫面大小;bg 背景圖的 [寬, 左, 上];L 每隻鰻 [哪一隻, 左, 上, 寬, 高, 沙洞縮放];title 要不要寫遊戲名稱 */
  const shot = async (out, w, h, k, bg, L, title) => {
    const cx = await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: k, serviceWorkers: 'block' }), pg = await cx.newPage(); await pg.goto(url, { waitUntil: 'load' });
    await pg.evaluate(async ([w, h, bg, L, title]) => {
      const c = document.createElement('div'); c.id = 'art'; c.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;overflow:hidden;z-index:99999;font-family:NoreenRound`;
      c.innerHTML = `<img src="img/backgrounds/home_day.jpg" style="position:absolute;width:${bg[0]}px;left:${bg[1]}px;top:${bg[2]}px">` + L.map(([e, x, y, ew, eh], i) => `<div class="eelw" id="ie${i}" style="left:${x}px;top:${y}px;width:${ew}px;height:${eh}px;overflow:hidden">${eelSVG(e, null, ew)}</div><div class="mound" id="im${i}"></div>`).join('')
        + (title ? `<div style="position:absolute;left:0;right:0;top:36px;text-align:center;font-size:104px;font-weight:700;color:#fff;-webkit-text-stroke:18px #2b6f8f;paint-order:stroke fill">花園鰻大冒險</div>` : '');
      document.body.appendChild(c); burrowFit(c, L.map((l, i) => ['#ie' + i, '#im' + i, l[5]])); await document.fonts.ready; await new Promise(r => setTimeout(r, 1500));
    }, [w, h, bg, L, title]);
    await pg.screenshot({ path: path.join(root, out), ...(out.endsWith('.jpg') ? { type: 'jpeg', quality: 86 } : {}) }); await cx.close(); console.log(out, fs.statSync(path.join(root, out)).size);
  };
  const icon = [[900, -200, -120], [['a', 66, 82, 200, 290, .4], ['b', 246, 82, 200, 290, .4]]];
  for (const [out, px] of [['icon-512.png', 512], ['icon-192.png', 192], ['apple-touch-icon.png', 180]]) await shot(out, 512, 512, px / 512, ...icon);
  await shot('og.jpg', 1200, 630, 1, [1200, 0, -200], [['a', 250, 170, 270, 350, .55], ['b', 660, 170, 270, 350, .55]], 1);
  await br.close(); srv.close();
})();
