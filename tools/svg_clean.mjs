// 把 vtracer 轉出的 SVG 整理成遊戲用的圖示:
// 拿掉碰到邊緣的奶油色背景、把 viewBox 裁到圖案本身、去掉固定寬高。
// 用法:node tools/svg_clean.mjs <輸入資料夾> <輸出資料夾> [--keep]
// --keep:不拿掉奶油色形狀。原圖已經是透明背景(例如 cutout.mjs --split 切出來的角色)時要加,
//        不然白色、奶油色的毛(薩摩耶、比熊)和白色貼紙邊會被當成背景拿掉。
// 需要 Google Chrome(用無頭模式算每個形狀的範圍)。
import { spawn } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const [IN, OUT] = process.argv.slice(2).filter(a => !a.startsWith('--')); const KEEP = process.argv.includes('--keep');
if (!IN || !OUT) { console.error('用法:node tools/svg_clean.mjs <輸入資料夾> <輸出資料夾>'); process.exit(1); }
mkdirSync(OUT, { recursive: true });
const PORT = 47341, prof = join(tmpdir(), 'svgclean-' + process.pid);
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ['--headless=new', `--remote-debugging-port=${PORT}`, '--user-data-dir=' + prof, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0; const pend = new Map();
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });

// 在頁面裡執行:回傳整理後的 SVG 文字
const CLEAN = `(src, keep) => {
  const BG = [252, 241, 224];   // 生成圖的奶油色背景 #fbf3e4 附近
  const hex = h => { h = (h || '').replace('#', ''); return h.length === 6 ? [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)) : null; };
  const near = (a, b, d) => a && Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < d;
  const host = document.createElement('div'); host.innerHTML = src.replace(/<\\?xml[^>]*>|<!--[^]*?-->/g, ''); document.body.appendChild(host);
  const svg = host.querySelector('svg'); const W = +svg.getAttribute('width'), H = +svg.getAttribute('height');
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
  if (!keep) for (const p of [...svg.querySelectorAll('path')]) {
    const b = p.getBBox(), edge = b.x < 2 || b.y < 2 || b.x + b.width > W - 2 || b.y + b.height > H - 2;
    if (edge && near(hex(p.getAttribute('fill')), BG, 26)) p.remove();
  }
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const p of svg.querySelectorAll('path')) { const b = p.getBBox(); if (b.width * b.height < 4) continue; x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height); }
  const pad = 2; svg.setAttribute('viewBox', [x0 - pad, y0 - pad, x1 - x0 + pad * 2, y1 - y0 + pad * 2].map(v => Math.round(v)).join(' '));
  svg.removeAttribute('width'); svg.removeAttribute('height'); svg.removeAttribute('version');
  const out = svg.outerHTML; host.remove(); return out;
}`;

try {
  for (let i = 0; i < 50 && !ws; i++) {
    try { const l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); const p = l.find(x => x.type === 'page'); if (p) { ws = new WebSocket(p.webSocketDebuggerUrl); } } catch (e) { }
    if (!ws) await sleep(200);
  }
  await new Promise(r => ws.onopen = r);
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { const p = pend.get(d.id); pend.delete(d.id); d.error ? p.rej(new Error(JSON.stringify(d.error))) : p.res(d.result); } };
  let n = 0, kb = 0;
  for (const f of readdirSync(IN).filter(f => f.endsWith('.svg'))) {
    const src = readFileSync(join(IN, f), 'utf8');
    const r = await send('Runtime.evaluate', { expression: `(${CLEAN})(${JSON.stringify(src)}, ${KEEP})`, returnByValue: true });
    if (r.exceptionDetails) { console.error(f, r.exceptionDetails.text); continue; }
    const out = r.result.value.replace(/ xmlns="[^"]*"/, '').replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    writeFileSync(join(OUT, f), out); n++; kb += out.length / 1024;
  }
  console.log(`${n} 個 SVG → ${OUT}(共 ${Math.round(kb)} KB)`);
} finally { chrome.kill(); await sleep(300); rmSync(prof, { recursive: true, force: true }); }
process.exit(0);
