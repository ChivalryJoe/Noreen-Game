// 「旅行去!」測試共用的底座:開遊戲、放一份新存檔、收集錯誤。不截圖。要有 playwright。
//   const { run } = require('./lib'); run('money', async ({ open, ok, wait }) => { … });
// 樣式還沒合併時,.scratch/trip5/css/*.css 會一起載入。
const http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..', '..');
const TY = { js: 'text/javascript', html: 'text/html', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', woff2: 'font/woff2', ttf: 'font/ttf', mp3: 'audio/mpeg' };
/** 跑一組測試;name 組名,f 收到 { open, ok, wait, clear } */
exports.run = async (name, f) => {
  let pw; try { pw = require('playwright'); } catch (e) { console.log('沒有 playwright,這支測試跑不了'); process.exit(1); }
  const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TY[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
  await new Promise(r => srv.listen(0, r)); const base = 'http://127.0.0.1:' + srv.address().port, br = await pw.chromium.launch(require('../browser.js')), t0 = Date.now(); let bad = 0, n = 0;
  const ok = (c, m) => { n++; if (!c) bad++; console.log((c ? '✓ ' : '✗ ') + m); };
  const cssD = path.join(root, '.scratch', 'trip5', 'css'), css = fs.existsSync(cssD) ? fs.readdirSync(cssD).filter(x => x.endsWith('.css')).map(x => fs.readFileSync(path.join(cssD, x), 'utf8')).join('\n') : '';
  /** 開遊戲。o.zy 開注音;o.live 住的地方;o.twd 錢包;o.save 蓋在新存檔上的欄位。回傳 [頁面, 錯誤清單, 關掉用] */
  const open = async (o = {}) => {
    const cx = await br.newContext({ viewport: { width: 1024, height: 768 }, serviceWorkers: 'block' }), pg = await cx.newPage(), er = [];
    pg.on('pageerror', e => er.push('pageerror ' + e.message)); pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) er.push(m.text().slice(0, 200)); });
    await pg.goto(base + '/index.html', { waitUntil: 'load' }); await pg.waitForTimeout(200); if (css) await pg.addStyleTag({ content: css });
    await pg.evaluate(o => { S = migrateSave(Object.assign({ name: 'triptest', active: 'a', eels: { a: mkEel('橘橘'), b: mkEel('白白') }, ver: SAVE_VER, t: Date.now() }, o.save || {})); S.settings = Object.assign(S.settings || {}, { mute: true, zy: !!o.zy }, o.live ? { live: o.live, live0: gDay() } : {}); if (o.twd != null) wallet().twd = o.twd; setMute(true); ZY_ON = !!o.zy; }, o);
    return [pg, er, cx];
  };
  const wait = (pg, fn, a, ms = 9000) => pg.waitForFunction(fn, a, { timeout: ms }).then(() => true, () => false);
  /** 把對話框、視窗一直按到 stop 成立 */
  const clear = (pg, stop, ms = 12000) => pg.evaluate(async ([s, ms]) => { const f = eval('(' + s + ')'), t0 = Date.now(); while (Date.now() - t0 < ms) { if (f()) return true; const o = [...document.querySelectorAll('.overlay:not(.out)')].pop(); if (o) { const b = o.querySelector('.pf .btn.go') || o.querySelector('.pf .btn') || o.querySelector('.btn'); (b || o).click(); } await new Promise(r => setTimeout(r, 60)); } return false; }, [stop.toString(), ms]);
  try { await f({ open, ok, wait, clear, root }); } catch (e) { bad++; console.log('✗ 測試中斷 ' + (e.stack || e).toString().slice(0, 900)); }
  await br.close(); srv.close(); console.log(`${bad ? '✗' : '✓'} ${name}:${n - bad}/${n},${Math.round((Date.now() - t0) / 1000)} 秒`); process.exitCode = bad ? 1 : 0;
};
