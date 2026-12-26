#!/usr/bin/env node
// 把交件的著色線圖(黑白 PNG 母檔,只在專案負責人本機)描成遊戲上色用的向量圖。純 Node,不用安裝套件。
//   node tools/line_art.mjs            全部重做:img/friends_line/<id>.png → img/lines/friends/<id>.svg,img/postcards_line/<id>.png → img/lines/postcards/<id>.svg
//   node tools/line_art.mjs barbet alishan   只做這幾張
//   node tools/line_art.mjs check      不用母檔:每一張全彩圖都有線圖、格子數合理(收到新圖、改了 img/lines 就跑)
// 做法:每個白色格子描成一塊(裡面有別的東西就留洞),往線條底下多伸 3 像素,填色才不會露白縫。最後一條 path 是線條。
// 明信片的格子另外記 data-c 全彩圖上的平均顏色、data-a 面積,找不同用來挑看得出差別的格子。
// 描完會畫回點陣和母檔比對,差太多就報錯。遊戲怎麼讀:minigames.js 的 lineArt()。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readPng, inkMask, dilate, regions } from './art_pair.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), INK = '#5b3a24', PAPER = '#fffdf6';
const KIND = { friends: { w: 360, h: 360, regs: [4, 100] }, postcards: { w: 600, h: 400, regs: [15, 450] } };      // 輸出的座標大小;格子數含小碎塊,只用來抓離譜的
const MIN = 90;      // 比這個小的格子(像素)手指點不到,不單獨成一格

/** 遮罩的所有邊界圈 [[x,y,x,y…]];外圈順時針(面積正),洞逆時針(面積負) */
function loops(m, w, h) {
  const at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && m[y * w + x], W = w + 1, next = new Map(), out = [];
  const add = (x0, y0, x1, y1) => { const k = y0 * W + x0, v = y1 * W + x1; next.has(k) ? next.get(k).push(v) : next.set(k, [v]); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (!m[y * w + x]) continue; if (!at(x, y - 1)) add(x, y, x + 1, y); if (!at(x + 1, y)) add(x + 1, y, x + 1, y + 1); if (!at(x, y + 1)) add(x + 1, y + 1, x, y + 1); if (!at(x - 1, y)) add(x, y + 1, x, y); }
  for (const [s, L] of next) while (L.length) {
    const p = []; let k = s, pk = -1;
    do {
      p.push(k % W, (k / W) | 0); const q = next.get(k); let i = 0;
      if (q.length > 1 && pk >= 0) { const dx = k % W - pk % W, dy = ((k / W) | 0) - ((pk / W) | 0); i = q.findIndex(v => v % W - k % W === -dy && ((v / W) | 0) - ((k / W) | 0) === dx); if (i < 0) i = 0; }      // 兩格斜斜碰到:一律右轉,才不會黏在一起
      pk = k; k = q.splice(i, 1)[0];
    } while (k !== s);
    out.push(p);
  }
  return out;
}
const area = p => { let s = 0; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) s += p[j] * p[i + 1] - p[i] * p[j + 1]; return s / 2; };
/** 改用每一小段的中點:階梯狀的邊緣變平滑,點也少很多 */
const mid = p => p.map((v, i) => (v + p[(i + 2) % p.length]) / 2);
/** 簡化(Douglas–Peucker):誤差不超過 e 像素 */
function rdp(p, e) {
  const n = p.length / 2; if (n < 5) return p; let far = 0, fd = 0; for (let i = 1; i < n; i++) { const d = (p[i * 2] - p[0]) ** 2 + (p[i * 2 + 1] - p[1]) ** 2; if (d > fd) { fd = d; far = i; } }
  const keep = new Uint8Array(n + 1), X = i => p[(i % n) * 2], Y = i => p[(i % n) * 2 + 1], st = [[0, far], [far, n]]; keep[0] = keep[far] = 1;
  while (st.length) { const [a, b] = st.pop(), ax = X(a), ay = Y(a), dx = X(b) - ax, dy = Y(b) - ay, L = Math.hypot(dx, dy) || 1; let md = 0, mi = -1; for (let i = a + 1; i < b; i++) { const d = Math.abs((X(i) - ax) * dy - (Y(i) - ay) * dx) / L; if (d > md) { md = d; mi = i; } } if (md > e) { keep[mi] = 1; st.push([a, mi], [mi, b]); } }
  const o = []; for (let i = 0; i < n; i++) if (keep[i]) o.push(X(i), Y(i)); return o;
}
/** 讀回寫好的 path(M 絕對、l 相對)→ 多邊形,座標除以 f 變回像素 */
const parse = (d, f) => d.split('Z').filter(Boolean).map(s => { const v = s.match(/-?(\d+\.?\d*|\.\d+)/g).map(Number), p = [v[0], v[1]]; for (let i = 2; i < v.length; i += 2) p.push(p[i - 2] + v[i], p[i - 1] + v[i + 1]); return p.map(x => x / f); });
/** 把多邊形(奇偶規則)畫回點陣,和 m 比:多的加少的佔 m 的比例 */
function miss(P, m, w, h) {
  const rows = Array.from({ length: h }, () => []);
  for (const p of P) for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) { const [x0, y0, x1, y1] = [p[j], p[j + 1], p[i], p[i + 1]]; if (y0 === y1) continue; const a = Math.max(0, Math.ceil(Math.min(y0, y1) - .5)), b = Math.min(h - 1, Math.ceil(Math.max(y0, y1) - .5) - 1); for (let y = a; y <= b; y++) rows[y].push(x0 + (y + .5 - y0) * (x1 - x0) / (y1 - y0)); }
  let bad = 0, all = 0; for (let y = 0; y < h; y++) { const r = rows[y].sort((a, b) => a - b); let i = 0; for (let x = 0; x < w; x++) { while (i < r.length && r[i] <= x + .5) i++; const v = m[y * w + x]; all += v; if ((i & 1) !== v) bad++; } } return bad / all;
}
function trace(kind, id) {
  const K = KIND[kind], { w, h, rgba } = readPng(path.join(ROOT, 'img', kind + '_line', id + '.png')), m = inkMask({ w, h, rgba }), { lab, areas, border } = regions(m, w, h), f = K.w / w;
  const box = areas.map(() => [w, h, 0, 0]); for (let p = 0; p < lab.length; p++) { const b = lab[p] >= 0 && box[lab[p]]; if (!b) continue; const x = p % w, y = (p - x) / w; if (x < b[0]) b[0] = x; if (x > b[2]) b[2] = x; if (y < b[1]) b[1] = y; if (y > b[3]) b[3] = y; }
  const d = (p, dx = 0, dy = 0) => { const r = v => Math.round(v * f * 10), n = (v, s) => (v < 0 || !s ? '' : ' ') + String(v / 10).replace(/^(-?)0\./, '$1.'); let a = r(p[0] + dx), b = r(p[1] + dy), s = 'M' + n(a) + n(b, 1), k = 0; for (let i = 2; i < p.length; i += 2) { const x = r(p[i] + dx), y = r(p[i + 1] + dy); if (x === a && y === b) continue; s += (k++ ? '' : 'l') + n(x - a, k > 1) + n(y - b, 1); a = x; b = y; } return s + 'Z'; }, R = [];
  areas.forEach((a, i) => {
    if (a < MIN || (kind === 'friends' && border[i])) return; { const [x0, y0, x1, y1] = box[i]; if (kind === 'postcards' && a < 900 && (x1 < 40 || x0 > w - 40) && (y1 < 40 || y0 > h - 40)) return; }      // 四個角的碎塊會被圓角外框蓋住,點不到      // 動植物外面的背景不上色
    const [x0, y0, x1, y1] = box[i], ox = Math.max(0, x0 - 4), oy = Math.max(0, y0 - 4), bw = Math.min(w, x1 + 5) - ox, bh = Math.min(h, y1 + 5) - oy; let q = new Uint8Array(bw * bh);
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) if (lab[(y + oy) * w + x + ox] === i) q[y * bw + x] = 1;
    q = dilate(q, bw, bh, 3); R.push([a, loops(q, bw, bh).filter(p => Math.abs(area(p)) > 60).map(p => d(rdp(mid(p), 1), ox, oy)).join(''), i]);
  });
  const L = loops(m, w, h).filter(p => Math.abs(area(p)) > 12).map(p => d(rdp(mid(p), .8))).join(''), bad = miss(parse(L, f), m, w, h); R.sort((a, b) => b[0] - a[0]);
  if (bad > .1) throw new Error(`${kind}/${id}:描出來的線和母檔差 ${(bad * 100).toFixed(1)}%`); if (R.length < K.regs[0] || R.length > K.regs[1]) throw new Error(`${kind}/${id}:格子 ${R.length} 個,不合理`);
  let col = null; const cf = path.join(ROOT, 'img', kind + '_color', id + '.png');
  if (kind === 'postcards') { const C = readPng(cf).rgba, s = areas.map(() => [0, 0, 0, 0]); for (let p = 0; p < lab.length; p++) if (lab[p] >= 0) { const q = s[lab[p]]; q[0] += C[p * 4]; q[1] += C[p * 4 + 1]; q[2] += C[p * 4 + 2]; q[3]++; } col = i => '#' + [0, 1, 2].map(j => Math.round(s[i][j] / s[i][3]).toString(16).padStart(2, '0')).join(''); }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${K.w} ${K.h}"><g fill="${PAPER}" fill-rule="evenodd">${R.map(r => `<path${col ? ` data-c="${col(r[2])}" data-a="${Math.round(r[0] * f * f)}"` : ''} d="${r[1]}"/>`).join('')}</g><path fill="${INK}" fill-rule="evenodd" d="${L}"/></svg>\n`;
  const out = path.join(ROOT, 'img/lines', kind); fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, id + '.svg'), svg); return [R.length, svg.length, bad];
}
const ls = (d, x) => fs.existsSync(path.join(ROOT, d)) ? fs.readdirSync(path.join(ROOT, d)).filter(f => f.endsWith(x)).map(f => f.slice(0, -x.length)) : [];
const args = process.argv.slice(2); let err = 0;
if (args[0] === 'check') {
  for (const kind of Object.keys(KIND)) { const L = new Set(ls('img/lines/' + kind, '.svg')), C = ls('img/' + kind, '.webp'); let n = 0; C.forEach(id => { if (!L.has(id)) { err++; return console.log(`✗ ${kind}/${id} 有全彩圖,沒有線圖`); } const c = (fs.readFileSync(path.join(ROOT, 'img/lines', kind, id + '.svg'), 'utf8').match(/<path /g) || []).length - 1; if (c < KIND[kind].regs[0] || c > KIND[kind].regs[1]) { err++; console.log(`✗ ${kind}/${id} 格子 ${c} 個`); } else n++; }); L.forEach(id => { if (!C.includes(id)) { err++; console.log(`✗ ${kind}/${id} 有線圖,沒有全彩圖`); } }); console.log(`${kind}:${n} 張線圖和全彩圖成對`); }
} else {
  const t = {}; for (const kind of Object.keys(KIND)) for (const id of ls('img/' + kind + '_line', '.png')) { if (args.length && !args.includes(id)) continue; try { const r = trace(kind, id), s = t[kind] = t[kind] || { n: 0, reg: [], kb: 0, max: 0, bad: 0 }; s.n++; s.reg.push(r[0]); s.kb += r[1] / 1024; s.max = Math.max(s.max, r[1] / 1024); s.bad = Math.max(s.bad, r[2]); } catch (e) { err++; console.log('✗ ' + e.message); } }
  for (const [k, s] of Object.entries(t)) console.log(`${k}:${s.n} 張,格子 ${Math.min(...s.reg)}~${Math.max(...s.reg)} 個,共 ${s.kb.toFixed(0)} KB、最大 ${s.max.toFixed(0)} KB,和母檔最多差 ${(s.bad * 100).toFixed(1)}%`);
}
process.exitCode = err ? 1 : 0;
