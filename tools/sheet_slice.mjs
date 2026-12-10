// 把 codex 生成的一整張圖示表切成單張透明背景的 PNG。
// 用法:node tools/sheet_slice.mjs <圖示表.png> <欄數> <列數> <輸出資料夾> <名稱1,名稱2,...>
// 做法:從四邊把奶油色背景填成透明,找出每個圖案(相連的區塊),依位置分到格子裡,
//      拿掉地上那塊扁扁的淡色影子,再裁到圖案本身大小。需要 Google Chrome。
// 之後:tools/.venv/bin/python tools/trace_icons.py <輸出資料夾> <svg資料夾>,再 node tools/svg_clean.mjs。
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const [SHEET, COLS, ROWS, OUT, NAMES] = process.argv.slice(2);
if (!NAMES) { console.error('用法:node tools/sheet_slice.mjs <圖示表.png> <欄數> <列數> <輸出資料夾> <名稱1,名稱2,...>'); process.exit(1); }
const names = NAMES.split(',');
mkdirSync(OUT, { recursive: true });
const PORT = 47342, prof = join(tmpdir(), 'slice-' + process.pid);
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ['--headless=new', `--remote-debugging-port=${PORT}`, '--user-data-dir=' + prof, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, id = 0; const pend = new Map();
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });

const SLICE = `async (b64, cols, rows) => {
  const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
  const W = img.width, H = img.height, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const cx = cv.getContext('2d'); cx.drawImage(img, 0, 0); const id = cx.getImageData(0, 0, W, H), d = id.data;
  const at = i => [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  // 背景色:四個角的平均
  const cs = [0, W - 1, (H - 1) * W, H * W - 1].map(at), BG = [0, 1, 2].map(k => cs.reduce((s, c) => s + c[k], 0) / 4);
  const bg = new Uint8Array(W * H), q = [];
  for (let x = 0; x < W; x++) q.push(x, (H - 1) * W + x); for (let y = 0; y < H; y++) q.push(y * W, y * W + W - 1);
  // 地上的淡色影子(暖米色、不是白色)也一起當背景;白色貼紙邊會擋住,不會吃進圖案
  const shadowish = p => dist(p, BG) < 80 && Math.min(...p) < 238 && p[0] - p[2] > 15;
  while (q.length) { const i = q.pop(); if (bg[i]) continue; const p = at(i); if (dist(p, BG) > 20 && !shadowish(p)) continue; bg[i] = 1; const x = i % W, y = (i / W) | 0;
    if (x > 0) q.push(i - 1); if (x < W - 1) q.push(i + 1); if (y > 0) q.push(i - W); if (y < H - 1) q.push(i + W); }
  // 找相連的區塊
  const lab = new Int32Array(W * H).fill(-1), comps = [];
  for (let s = 0; s < W * H; s++) { if (bg[s] || lab[s] >= 0) continue; const c = { x0: 1e9, y0: 1e9, x1: -1, y1: -1, n: 0, r: 0, g: 0, b: 0 }, st = [s]; lab[s] = comps.length;
    while (st.length) { const i = st.pop(), x = i % W, y = (i / W) | 0; c.n++; const p = at(i); c.r += p[0]; c.g += p[1]; c.b += p[2];
      if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x; if (y < c.y0) c.y0 = y; if (y > c.y1) c.y1 = y;
      for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, y > 0 ? i - W : -1, y < H - 1 ? i + W : -1]) if (j >= 0 && !bg[j] && lab[j] < 0) { lab[j] = comps.length; st.push(j); } }
    comps.push(c); }
  // 太小的雜點、地上的淡色扁影子 → 當背景
  const drop = new Set();
  comps.forEach((c, k) => { const w = c.x1 - c.x0 + 1, h = c.y1 - c.y0 + 1, m = [c.r / c.n, c.g / c.n, c.b / c.n];
    if (c.n < 40 || (h < w * .3 && dist(m, BG) < 75)) drop.add(k); });
  // 依中心點分到格子,每格取聯集範圍
  const cw = W / cols, ch = H / rows, cells = Array.from({ length: cols * rows }, () => null);
  comps.forEach((c, k) => { if (drop.has(k)) return; const mx = (c.x0 + c.x1) / 2, my = (c.y0 + c.y1) / 2;
    const ci = Math.min(cols - 1, Math.floor(mx / cw)) + Math.min(rows - 1, Math.floor(my / ch)) * cols;
    const b = cells[ci] || (cells[ci] = { x0: 1e9, y0: 1e9, x1: -1, y1: -1, ks: new Set() }); b.ks.add(k);
    b.x0 = Math.min(b.x0, c.x0); b.y0 = Math.min(b.y0, c.y0); b.x1 = Math.max(b.x1, c.x1); b.y1 = Math.max(b.y1, c.y1); });
  return cells.map(b => { if (!b) return null; const pad = 4, x0 = Math.max(0, b.x0 - pad), y0 = Math.max(0, b.y0 - pad), x1 = Math.min(W - 1, b.x1 + pad), y1 = Math.min(H - 1, b.y1 + pad);
    const w = x1 - x0 + 1, h = y1 - y0 + 1, o = document.createElement('canvas'); o.width = w; o.height = h; const oc = o.getContext('2d'), od = oc.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y0 + y) * W + x0 + x, j = (y * w + x) * 4; if (b.ks.has(lab[i])) { od.data[j] = d[i * 4]; od.data[j + 1] = d[i * 4 + 1]; od.data[j + 2] = d[i * 4 + 2]; od.data[j + 3] = 255; } }
    oc.putImageData(od, 0, 0); return o.toDataURL('image/png').split(',')[1]; });
}`;

try {
  for (let i = 0; i < 50 && !ws; i++) {
    try { const l = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); const p = l.find(x => x.type === 'page'); if (p) ws = new WebSocket(p.webSocketDebuggerUrl); } catch (e) { }
    if (!ws) await sleep(200);
  }
  await new Promise(r => ws.onopen = r);
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { const p = pend.get(d.id); pend.delete(d.id); d.error ? p.rej(new Error(JSON.stringify(d.error))) : p.res(d.result); } };
  const b64 = readFileSync(SHEET).toString('base64');
  const r = await send('Runtime.evaluate', { expression: `(${SLICE})(${JSON.stringify(b64)}, ${+COLS}, ${+ROWS})`, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400));
  const out = r.result.value; let n = 0;
  out.forEach((p, i) => { if (!names[i] || names[i] === '-') return; if (!p) { console.error('空的格子:', names[i]); return; } writeFileSync(join(OUT, names[i] + '.png'), Buffer.from(p, 'base64')); n++; });
  console.log(`${n} 張 → ${OUT}`);
} finally { chrome.kill(); await sleep(300); rmSync(prof, { recursive: true, force: true }); }
process.exit(0);
