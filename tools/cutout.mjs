// 通用去背指令列(演算法在 tools/cutout.js,和闖關篇上傳工具共用):
//   node tools/cutout.mjs <輸出資料夾> 圖.jpg=名稱 … [--soft 名1,名2] [--holes 名1,…] [--group 名1+名2] [--split 名1,…] [--max 640]
//   其他專案也能直接用完整路徑呼叫:node "D:/章魚/Claude/阿蟹遊戲專案/prototype/tools/cutout.mjs" …
//   --soft   半透明的東西(泡泡):物件裡面也依「跟白色差多少」變半透明
//   --holes  被圍住的一大塊純白一律挖掉(杯把手內側是淺色、不是深色描邊時用)
//   --group  同一組狀態圖(例如馬桶開蓋/關蓋)用同一個裁切框、同一個縮放,疊起來才對齊;可以給好幾次
//   --split  一張圖裡彼此分開的東西各存一張:名稱_1.png、名稱_2.png…(由上到下、由左到右)
//   --max    成品最長邊(預設 640;原圖比較小就不放大)
//   每次另存 _preview.png(成品排在棋盤格上),給人檢查白邊和破洞。不花任何額度:全部在本機的 Chrome 裡算。
//   node tools/cutout.mjs --selftest:用畫出來的測試圖檢查演算法。需要 Chrome 或 Edge(找不到時設環境變數 CHROME_PATH)。
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { chrome } from '../eel_adventure/tools/lib.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2), flag = k => { const i = argv.indexOf(k); return i < 0 ? null : argv.splice(i, 2)[1]; };
const SELFTEST = argv.includes('--selftest');
const soft = new Set((flag('--soft') || '').split(',').filter(Boolean)), split = new Set((flag('--split') || '').split(',').filter(Boolean)), holes = new Set((flag('--holes') || '').split(',').filter(Boolean));
const groups = []; for (let g; (g = flag('--group'));) groups.push(g.split('+'));
const MAX = +(flag('--max') || 640);
const [OUT, ...ins] = argv.filter(a => a !== '--selftest');
if (!SELFTEST && (!OUT || !ins.length)) { console.error('用法:node tools/cutout.mjs <輸出資料夾> 圖.jpg=名稱 … [--soft 名1,名2] [--holes 名1,…] [--group 名1+名2] [--split 名1,…] [--max 640]'); process.exit(1); }

// 在頁面裡跑的部分:讀圖 → Cutout.cut → 物件範圍;裁切縮放 → PNG;預覽
const PAGE = `
window.CO = {}; window.OUTS = [];
window.coLoad = async (name, b64, mime, soft, holes) => {
  const im = new Image(); im.src = 'data:' + mime + ';base64,' + b64; await im.decode();
  const W = im.naturalWidth, H = im.naturalHeight, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, W, H), mode = Cutout.cut(d, W, H, { soft, holes, tight: true }); g.putImageData(d, 0, 0);
  CO[name] = c; return { W, H, mode, pockets: d.pockets || 0, parts: Cutout.parts(d, W, H, 40) };
};
window.coOut = (name, label, x0, y0, w, h, s) => {
  const o = document.createElement('canvas'); o.width = Math.max(1, Math.round(w * s)); o.height = Math.max(1, Math.round(h * s));
  const g = o.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(CO[name], x0, y0, w, h, 0, 0, o.width, o.height);
  OUTS.push([label, o]); return o.toDataURL('image/png').split(',')[1];
};
window.coPreview = () => {
  const C = 220, cols = Math.min(5, OUTS.length), rows = Math.ceil(OUTS.length / cols), v = document.createElement('canvas'); v.width = cols * C; v.height = rows * (C + 24);
  const g = v.getContext('2d');
  for (let y = 0; y < v.height; y += 16) for (let x = 0; x < v.width; x += 16) { g.fillStyle = (x + y) / 16 % 2 ? '#cfcfcf' : '#8a8a8a'; g.fillRect(x, y, 16, 16); }
  OUTS.forEach(([label, o], k) => {
    const x = (k % cols) * C, y = Math.floor(k / cols) * (C + 24), s = Math.min((C - 10) / o.width, (C - 10) / o.height);
    g.drawImage(o, x + (C - o.width * s) / 2, y + (C - o.height * s) / 2, o.width * s, o.height * s);
    g.fillStyle = '#fff'; g.fillRect(x, y + C, C, 24); g.fillStyle = '#222'; g.font = '16px sans-serif'; g.fillText(label + ' ' + o.width + '×' + o.height, x + 6, y + C + 18);
  });
  return v.toDataURL('image/png').split(',')[1];
};
window.coSelftest = () => {      // 畫測試圖:有杯把手(圍住的白洞)的紅杯子、淡藍泡泡、兩顆分開的圓
  const mk = (W, H, f) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); f(g); return [g.getImageData(0, 0, W, H), W, H]; };
  const at = (d, W, x, y) => d.data[(y * W + x) * 4 + 3], R = {};
  const [a, aw, ah] = mk(300, 240, g => {
    g.lineWidth = 7; g.strokeStyle = '#3c281e'; g.beginPath(); g.arc(190, 120, 31, 0, 7); g.stroke();
    g.fillStyle = '#d23c32'; g.fillRect(60, 40, 100, 160); g.lineWidth = 4; g.strokeRect(60, 40, 100, 160);
  });
  R.mode = Cutout.cut(a, aw, ah); R.corner = at(a, aw, 2, 2); R.body = at(a, aw, 110, 120); R.hole = at(a, aw, 190, 120); R.pockets = a.pockets; R.partsA = Cutout.parts(a, aw, ah).length;
  const [b, bw, bh] = mk(200, 200, g => { g.fillStyle = '#ebf0fa'; g.beginPath(); g.arc(100, 100, 60, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = '#96aac8'; g.stroke(); });
  Cutout.cut(b, bw, bh, { soft: true }); R.bubbleRim = at(b, bw, 100, 40); R.bubbleIn = at(b, bw, 100, 100); R.bubbleCorner = at(b, bw, 3, 3);
  const [c, cw, ch] = mk(200, 100, g => { g.fillStyle = '#2a6'; g.beginPath(); g.arc(50, 50, 30, 0, 7); g.arc(150, 50, 30, 0, 7); g.fill(); });
  Cutout.cut(c, cw, ch); R.partsC = Cutout.parts(c, cw, ch).length;
  return R;
};`;

/* ---------- 無頭 Chrome(DevTools 協定) ---------- */
const exe = chrome(); if (!exe) { console.error('找不到 Chrome 或 Edge:請設定環境變數 CHROME_PATH'); process.exit(1); }
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'cutout-'));
const proc = spawn(exe, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0', '--user-data-dir=' + prof, 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, seq = 0; const pend = new Map();
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++seq; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const run = async expr => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 500)); return r.result.value; };
const fail = [];
try {
  let port; for (let i = 0; i < 100 && !port; i++) { try { port = +fs.readFileSync(path.join(prof, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch { await sleep(100); } }
  for (let i = 0; i < 50 && !ws; i++) { try { const p = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(x => x.type === 'page'); if (p) ws = new WebSocket(p.webSocketDebuggerUrl); } catch { } if (!ws) await sleep(100); }
  if (!ws) throw new Error('連不上無頭 Chrome');
  await new Promise(r => ws.onopen = r);
  ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { const p = pend.get(d.id); pend.delete(d.id); d.error ? p.rej(new Error(JSON.stringify(d.error))) : p.res(d.result); } };
  await run(fs.readFileSync(path.join(HERE, 'cutout.js'), 'utf8') + ';' + PAGE + ';1');

  if (SELFTEST) {
    const R = await run('coSelftest()'), ok = (n, c) => { console.log((c ? '✅ ' : '❌ ') + n); if (!c) fail.push(n); };
    ok('白底判斷', R.mode === 'white'); ok('四角透明', R.corner === 0 && R.bubbleCorner === 0); ok('物件中心不透明', R.body === 255);
    ok('杯把手圍住的白洞挖空', R.hole === 0 && R.pockets >= 1); ok('杯子連把手算一塊', R.partsA === 1); ok('兩顆分開的圓算兩塊', R.partsC === 2);
    ok('泡泡描邊幾乎不透明', R.bubbleRim > 200); ok('泡泡裡面半透明', R.bubbleIn > 20 && R.bubbleIn < 120);
    console.log(fail.length ? `❌ ${fail.length} 項失敗` : '✅ cutout 自我測試全部通過', JSON.stringify(R));
  } else {
    fs.mkdirSync(OUT, { recursive: true });
    const info = {};
    for (const a of ins) {      // 圖.jpg=名稱(沒寫名稱就用檔名)
      const eq = a.lastIndexOf('='), f = eq > 1 ? a.slice(0, eq) : a, name = eq > 1 ? a.slice(eq + 1) : path.parse(f).name;
      const mime = /\.png$/i.test(f) ? 'image/png' : /\.webp$/i.test(f) ? 'image/webp' : 'image/jpeg';
      info[name] = await run(`coLoad(${JSON.stringify(name)}, ${JSON.stringify(fs.readFileSync(f).toString('base64'))}, '${mime}', ${soft.has(name)}, ${holes.has(name)})`);
      const I = info[name]; if (!I.parts.length) fail.push(name + ':去背後什麼都沒留下');
      console.log(`${name}:${I.W}×${I.H}、${I.mode === 'alpha' ? '本來就透明' : I.mode === 'white' ? '白底' : '單色底'}、${I.parts.length} 塊${I.pockets ? `、挖掉 ${I.pockets} 個圍住的洞` : ''}`);
    }
    const P = 4, box = ps => ps.reduce((b, p) => ({ x0: Math.min(b.x0, p.x0), y0: Math.min(b.y0, p.y0), x1: Math.max(b.x1, p.x1), y1: Math.max(b.y1, p.y1) }), { x0: 1e9, y0: 1e9, x1: -1, y1: -1 });
    const out = async (name, label, b, W, H) => {
      const x0 = Math.max(0, b.x0 - P), y0 = Math.max(0, b.y0 - P), w = Math.min(W - 1, b.x1 + P) - x0 + 1, h = Math.min(H - 1, b.y1 + P) - y0 + 1, s = Math.min(1, MAX / Math.max(w, h));
      const png = Buffer.from(await run(`coOut(${JSON.stringify(name)}, ${JSON.stringify(label)}, ${x0}, ${y0}, ${w}, ${h}, ${s})`), 'base64');
      fs.writeFileSync(path.join(OUT, label + '.png'), png); console.log(`→ ${label}.png ${Math.round(w * s)}×${Math.round(h * s)}(${Math.round(png.length / 1024)} KB)`);
    };
    for (const [name, I] of Object.entries(info)) {
      if (!I.parts.length) continue;
      if (split.has(name)) {      // 太小的碎點不單獨存
        const top = Math.max(...I.parts.map(p => p.n)), ps = I.parts.filter(p => p.n >= Math.max(200, top * .005)).sort((a, b) => a.y0 - b.y0 || a.x0 - b.x0);
        for (let k = 0; k < ps.length; k++) await out(name, `${name}_${k + 1}`, ps[k], I.W, I.H);
        continue;
      }
      const g = groups.find(g => g.includes(name)) || [name];
      if (g.some(n => info[n] && (info[n].W !== I.W || info[n].H !== I.H))) fail.push(`${g.join('+')}:同一組的原圖大小不一樣,疊起來不會對齊`);
      await out(name, name, box(g.filter(n => info[n]).flatMap(n => info[n].parts)), I.W, I.H);
    }
    fs.writeFileSync(path.join(OUT, '_preview.png'), Buffer.from(await run('coPreview()'), 'base64'));
    console.log(`預覽:${path.join(OUT, '_preview.png')}`);
    if (fail.length) console.error('⚠️ ' + fail.join('\n⚠️ '));
  }
} catch (e) { console.error('❌ ' + e.message); fail.push(e.message); }
finally { ws && ws.close(); proc.kill(); await sleep(300); fs.rmSync(prof, { recursive: true, force: true }); }
process.exit(fail.length ? 1 : 0);
