#!/usr/bin/env node
// 美術工具：著色線圖清理、全彩版合成、交件檢查。純 Node，不用安裝任何套件（計畫書第 77 項）。
// 規格與流程見 docs/art-pipeline.md(畫什麼看 art-spec.md)。
//   node tools/art_pair.mjs line    <原始線稿.png> <輸出線稿.png>
//   node tools/art_pair.mjs compose <線稿.png> <上色圖.png> <輸出全彩版.png> [--ink #5b3a24]
//   node tools/art_pair.mjs check   [清單.csv] [--root <repo 根目錄>] [--ink #5b3a24]
//   node tools/art_pair.mjs selftest
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const INK = '#5b3a24';     // 全彩版線條顏色（深棕）；改這裡，compose 和 check 一起改
const CLOSE_R = 2;         // 補縫半徑：寬度約 2×CLOSE_R 像素以內的斷線缺口會被補起來
// 尺寸決定類別：正方形＝動植物（含要小心的生物，背景透明），3:2＝明信片（滿版）
const SPEC = {
  square: { w: 1024, h: 1024, regs: [1, Infinity], transparent: true, name: '動植物' },
  wide: { w: 1536, h: 1024, regs: [25, 60], transparent: false, name: '明信片' },
};
const DIRS = { friend: 'friends', pest: 'pests', postcard: 'postcards' };
const kindSpec = k => (k === 'postcard' ? SPEC.wide : SPEC.square);
const specOf = (w, h) => (w === 1024 && h === 1024 ? SPEC.square : w === 1536 && h === 1024 ? SPEC.wide : null);

/* ---------- PNG 讀寫（只支援 8 位元、非交錯；Codex 與一般繪圖軟體存出來的都是） ---------- */
function readPng(file) {
  const buf = fs.readFileSync(file);
  if (buf.length < 8 || buf.readUInt32BE(0) !== 0x89504e47) throw new Error(`${file} 不是 PNG 檔`);
  let pos = 8, w, h, depth, ct, inter, pal = null, trns = null;
  const idat = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos), type = buf.toString('latin1', pos + 4, pos + 8), d = buf.subarray(pos + 8, pos + 8 + len);
    if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); depth = d[8]; ct = d[9]; inter = d[12]; }
    else if (type === 'PLTE') pal = d;
    else if (type === 'tRNS') trns = d;
    else if (type === 'IDAT') idat.push(d);
    else if (type === 'IEND') break;
    pos += 12 + len;
  }
  if (depth !== 8 || inter) throw new Error(`${file}：只支援 8 位元、非交錯 PNG（這張是 ${depth} 位元${inter ? '、交錯' : ''}），請另存成一般 PNG`);
  const ch = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[ct];
  if (!ch) throw new Error(`${file}：不支援的 PNG 顏色類型 ${ct}`);
  const raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * ch, px = Buffer.alloc(h * stride);
  for (let y = 0, p = 0; y < h; y++) {
    const f = raw[p++], row = y * stride, up = row - stride;
    for (let x = 0; x < stride; x++, p++) {
      const a = x >= ch ? px[row + x - ch] : 0, b = y ? px[up + x] : 0, c = x >= ch && y ? px[up + x - ch] : 0;
      let v = raw[p];
      if (f === 1) v += a;
      else if (f === 2) v += b;
      else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      px[row + x] = v & 255;
    }
  }
  const rgba = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    let r, g, b, al = 255;
    if (ct === 0) { r = g = b = px[i]; if (trns && trns.length >= 2 && px[i] === trns.readUInt16BE(0)) al = 0; }
    else if (ct === 2) { r = px[i * 3]; g = px[i * 3 + 1]; b = px[i * 3 + 2]; }
    else if (ct === 3) { const k = px[i]; r = pal[k * 3]; g = pal[k * 3 + 1]; b = pal[k * 3 + 2]; if (trns && k < trns.length) al = trns[k]; }
    else if (ct === 4) { r = g = b = px[i * 2]; al = px[i * 2 + 1]; }
    else { r = px[i * 4]; g = px[i * 4 + 1]; b = px[i * 4 + 2]; al = px[i * 4 + 3]; }
    rgba[i * 4] = r; rgba[i * 4 + 1] = g; rgba[i * 4 + 2] = b; rgba[i * 4 + 3] = al;
  }
  return { w, h, rgba, hasAlpha: ct === 4 || ct === 6 || !!trns };
}

const CRC = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
function crc32(b) { let c = -1; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; }
function chunk(type, data) {
  const td = Buffer.concat([Buffer.from(type, 'latin1'), data]), len = Buffer.alloc(4), c = Buffer.alloc(4);
  len.writeUInt32BE(data.length); c.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, c]);
}
function writePng(file, w, h, rgba, ch) {      // ch：1 灰階、3 RGB、4 RGBA
  const ct = { 1: 0, 3: 2, 4: 6 }[ch], stride = w * ch, raw = Buffer.alloc(h * (stride + 1));
  for (let y = 0; y < h; y++) {
    const o = y * (stride + 1); raw[o] = 1;      // 每列用 Sub 濾波
    for (let x = 0; x < w; x++) for (let k = 0; k < ch; k++) {
      const s = (y * w + x) * 4 + k;
      raw[o + 1 + x * ch + k] = (rgba[s] - (x ? rgba[s - 4] : 0)) & 255;
    }
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = ct;
  fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
  fs.writeFileSync(file, Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]));
}

/* ---------- 黑白遮罩與區塊 ---------- */
// 黑線：不透明且偏暗（亮度 < 128）；透明處當白紙
function inkMask({ w, h, rgba }) {
  const m = new Uint8Array(w * h);
  for (let i = 0; i < m.length; i++) m[i] = rgba[i * 4 + 3] > 127 && rgba[i * 4] * 299 + rgba[i * 4 + 1] * 587 + rgba[i * 4 + 2] * 114 < 128000 ? 1 : 0;
  return m;
}
function dilate(m, w, h, r) {      // 正方形結構元素，橫向再縱向各掃一次
  const t = new Uint8Array(m.length), o = new Uint8Array(m.length);
  const pass = (src, dst, n, len, step, lineStep) => {
    for (let L = 0; L < n; L++) {
      const base = L * lineStep; let c = 0;
      for (let j = 0; j < Math.min(r, len); j++) c += src[base + j * step];
      for (let x = 0; x < len; x++) {
        if (x + r < len) c += src[base + (x + r) * step];
        dst[base + x * step] = c > 0 ? 1 : 0;
        if (x - r >= 0) c -= src[base + (x - r) * step];
      }
    }
  };
  pass(m, t, h, w, 1, w); pass(t, o, w, h, w, 1);
  return o;
}
const invert = m => m.map(v => 1 - v);
const closeGaps = (m, w, h, r) => invert(dilate(invert(dilate(m, w, h, r)), w, h, r));   // 先膨脹再侵蝕：補小縫、線不變粗

// 白色區塊（四連通）；border＝這一塊有沒有碰到圖邊
function regions(m, w, h) {
  const lab = new Int32Array(m.length).fill(-1), st = new Int32Array(m.length), areas = [], border = [];
  for (let s = 0; s < m.length; s++) {
    if (m[s] || lab[s] >= 0) continue;
    const id = areas.length; let n = 0, top = 0, edge = false;
    lab[s] = id; st[top++] = s;
    while (top) {
      const p = st[--top], x = p % w, y = (p - x) / w; n++;
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) edge = true;
      if (x > 0 && !m[p - 1] && lab[p - 1] < 0) { lab[p - 1] = id; st[top++] = p - 1; }
      if (x < w - 1 && !m[p + 1] && lab[p + 1] < 0) { lab[p + 1] = id; st[top++] = p + 1; }
      if (y > 0 && !m[p - w] && lab[p - w] < 0) { lab[p - w] = id; st[top++] = p - w; }
      if (y < h - 1 && !m[p + w] && lab[p + w] < 0) { lab[p + w] = id; st[top++] = p + w; }
    }
    areas.push(n); border.push(edge);
  }
  return { lab, areas, border };
}

// 線稿統計：可上色的大區塊數、太小的碎塊數、平均線寬、背景比例
function lineStats(m, w, h, sp) {
  const { lab, areas, border } = regions(m, w, h), minA = Math.round((0.04 * w) ** 2);
  let big = 0, small = 0, bg = 0;
  areas.forEach((a, i) => {
    if (sp.transparent && border[i]) { bg += a; return; }      // 動植物：碰到圖邊的白區是背景，不上色
    if (a >= minA) big++; else small++;
  });
  let ink = 0, edge = 0;
  for (let p = 0; p < m.length; p++) {
    if (!m[p]) continue; ink++;
    const x = p % w;
    if ((x > 0 && !m[p - 1]) || (x < w - 1 && !m[p + 1]) || (p >= w && !m[p - w]) || (p + w < m.length && !m[p + w])) edge++;
  }
  return { big, small, minA, lineW: edge ? (2 * ink) / edge : 0, bgShare: sp.transparent ? bg / (w * h) : null, lab, border };
}
const regText = (sp) => (sp.regs[1] === Infinity ? `至少 ${sp.regs[0]}` : `${sp.regs[0]}–${sp.regs[1]}`);
function lineProblems(st, w, sp) {
  const bad = [], warn = [];
  if (st.big < sp.regs[0] || st.big > sp.regs[1]) bad.push(`可上色區塊 ${st.big} 個，${sp.name}要 ${regText(sp)} 個（只算至少約 ${Math.round(0.04 * w)}×${Math.round(0.04 * w)} 像素的格子）`);
  const lo = 0.004 * w, hi = 0.012 * w;
  if (st.lineW < lo || st.lineW > hi) warn.push(`平均線寬約 ${st.lineW.toFixed(1)} 像素，建議 ${(0.006 * w).toFixed(0)}–${(0.008 * w).toFixed(0)}`);
  if (st.small > st.big) warn.push(`太小、手指點不到的碎塊有 ${st.small} 個，比可上色區塊還多，請合併`);
  if (st.bgShare !== null && st.bgShare > 0.85) bad.push(`背景佔了 ${(st.bgShare * 100).toFixed(0)}%：外框可能有大缺口，身體被當成背景了`);
  return { bad, warn };
}

/* ---------- 指令 ---------- */
function cmdLine(inp, out) {
  const img = readPng(inp), sp = specOf(img.w, img.h);
  if (!sp) throw new Error(`${inp} 是 ${img.w}×${img.h}；動植物要 1024×1024，明信片要 1536×1024`);
  const m0 = inkMask(img), before = lineStats(m0, img.w, img.h, sp).big;
  const m = closeGaps(m0, img.w, img.h, CLOSE_R);
  let added = 0; for (let i = 0; i < m.length; i++) if (m[i] && !m0[i]) added++;
  const st = lineStats(m, img.w, img.h, sp), o = Buffer.alloc(m.length * 4);
  for (let i = 0; i < m.length; i++) {
    if (sp.transparent && !m[i] && st.border[st.lab[i]]) continue;      // 動植物：外面的背景變透明（RGBA 全 0），主體裡的格子留白
    const v = m[i] ? 0 : 255; o[i * 4] = o[i * 4 + 1] = o[i * 4 + 2] = v; o[i * 4 + 3] = 255;
  }
  writePng(out, img.w, img.h, o, sp.transparent ? 4 : 1);
  console.log(`${out}：${sp.name}線稿，已轉成純黑白${sp.transparent ? '，背景透明' : ''}`);
  console.log(`  可上色區塊 ${st.big} 個（要 ${regText(sp)}），碎塊 ${st.small} 個，平均線寬約 ${st.lineW.toFixed(1)} 像素${st.bgShare !== null ? `，背景 ${(st.bgShare * 100).toFixed(0)}%` : ''}`);
  if (added) console.log(`  補了小縫（新增 ${added} 個黑點）${st.big !== before ? `，區塊從 ${before} 個變成 ${st.big} 個` : ''}；請看一下補的地方自然不自然`);
  const { bad, warn } = lineProblems(st, img.w, sp);
  warn.forEach(s => console.log('  ⚠ ' + s));
  bad.forEach(s => console.log('  ✗ ' + s));
  if (bad.length) { console.log('  已輸出，但不合格：請修改原始線稿後重跑。'); process.exitCode = 1; }
}

const hexRgb = s => { const m = /^#?([0-9a-f]{6})$/i.exec(s || ''); if (!m) throw new Error(`顏色要寫成 #5b3a24 這種格式：${s}`); const n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255]; };

// 線稿疊在最上層：線稿的每個黑點都換成深棕色，所以兩版的線 100% 相同。各區塊裡的顏色照上色圖原樣保留，不會被壓成單色
function cmdCompose(lineF, paintF, out, ink = INK) {
  const L = readPng(lineF), P = readPng(paintF), sp = specOf(L.w, L.h);
  if (!sp) throw new Error(`${lineF} 是 ${L.w}×${L.h}；動植物要 1024×1024，明信片要 1536×1024`);
  if (P.w !== L.w || P.h !== L.h) throw new Error(`上色圖 ${P.w}×${P.h} 和線稿 ${L.w}×${L.h} 不一樣大；上色時要用線稿原尺寸輸出`);
  const m = inkMask(L), [ir, ig, ib] = hexRgb(ink), { lab, border } = regions(m, L.w, L.h), o = Buffer.alloc(L.w * L.h * 4);
  for (let i = 0; i < m.length; i++) {
    const q = i * 4;
    if (m[i]) { o[q] = ir; o[q + 1] = ig; o[q + 2] = ib; o[q + 3] = 255; continue; }
    if (sp.transparent && border[lab[i]]) continue;      // 動植物：外面的背景變透明（RGBA 全 0）
    const a = P.rgba[q + 3] / 255;      // 上色圖若有透明處，當成白紙
    for (let k = 0; k < 3; k++) o[q + k] = Math.round(P.rgba[q + k] * a + 255 * (1 - a));
    o[q + 3] = 255;
  }
  writePng(out, L.w, L.h, o, sp.transparent ? 4 : 3);
  console.log(`${out}：${sp.name}全彩版已合成（線條 ${ink}${sp.transparent ? '，背景透明' : ''}）`);
}

function parseCsv(text) {
  text = text.replace(/^﻿/, '');
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
    else f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  const [head, ...body] = rows.filter(r => r.some(x => x.trim()));
  return body.map(r => Object.fromEntries(head.map((k, i) => [k.trim(), (r[i] || '').trim()])));
}

function cmdCheck(list = 'handoff_for_friend/items_pilot.csv', root = ROOT, ink = INK) {
  if (!Object.values(DIRS).some(d => ['color', 'line'].some(v => fs.existsSync(path.join(root, 'img', `${d}_${v}`))))) { console.log('這台電腦沒有原始 PNG（母檔不在 git 裡），略過檢查：沒有檢查任何圖'); return 0; }
  const items = parseCsv(fs.readFileSync(path.resolve(root, list), 'utf8')), [ir, ig, ib] = hexRgb(ink);
  const listing = {}, ls = d => (listing[d] ??= fs.existsSync(path.join(root, 'img', d)) ? fs.readdirSync(path.join(root, 'img', d)) : []);
  let fails = 0;
  for (const it of items) {
    const kind = it.kind, sp = kindSpec(kind), dir = DIRS[kind], probs = [];
    if (!dir) { console.log(`✗ ${it.id}：清單的 kind 要是 friend、pest 或 postcard（現在是「${kind}」）`); fails++; continue; }
    const name = it.id + '.png', files = {};
    for (const v of ['color', 'line']) {
      const d = `${dir}_${v}`, got = ls(d);
      if (got.includes(name)) files[v] = path.join(root, 'img', d, name);
      else {
        const near = got.find(n => n.toLowerCase() === name.toLowerCase());
        probs.push(near ? `img/${d}/${near} 檔名大小寫不對，要是 ${name}（線上網站分大小寫）` : `缺 img/${d}/${name}`);
      }
    }
    let L, C;
    try { if (files.line) L = readPng(files.line); if (files.color) C = readPng(files.color); } catch (e) { probs.push(e.message); }
    for (const [v, img] of [['線稿', L], ['全彩版', C]]) if (img && (img.w !== sp.w || img.h !== sp.h)) probs.push(`${v}是 ${img.w}×${img.h}，要 ${sp.w}×${sp.h}`);
    if (L && L.w === sp.w && L.h === sp.h) {
      const m = inkMask(L), st = lineStats(m, L.w, L.h, sp);
      let gray = 0, holes = 0, opaqueBg = 0;
      for (let i = 0; i < L.w * L.h; i++) {
        const r = L.rgba[i * 4], g = L.rgba[i * 4 + 1], b = L.rgba[i * 4 + 2], a = L.rgba[i * 4 + 3], bg = sp.transparent && !m[i] && st.border[st.lab[i]];
        if (a === 0) { if (!bg) holes++; continue; }
        if (a !== 255 || !((r === 0 && g === 0 && b === 0) || (r === 255 && g === 255 && b === 255))) gray++;
        else if (bg) opaqueBg++;
      }
      if (gray) probs.push(`線稿有 ${gray} 個不是純黑或純白的點（灰階、彩色或半透明）；請用 line 指令重新輸出`);
      if (holes) probs.push(`線稿有 ${holes} 個透明點${sp.transparent ? '在主體裡面（格子要是白色）' : '（明信片線稿要不透明）'}；請用 line 指令重新輸出`);
      if (opaqueBg) probs.push('線稿的背景不是透明的；請用 line 指令重新輸出');
      lineProblems(st, L.w, sp).bad.forEach(s => probs.push('線稿' + s));
      if (lineStats(closeGaps(m, L.w, L.h, CLOSE_R), L.w, L.h, sp).big !== st.big) probs.push('線稿還有沒封閉的小縫；請用 line 指令重新輸出');
      if (C && C.w === L.w && C.h === L.h) {
        let off = 0;
        for (let i = 0; i < m.length; i++) if (m[i]) { const q = i * 4; if (Math.abs(C.rgba[q] - ir) > 8 || Math.abs(C.rgba[q + 1] - ig) > 8 || Math.abs(C.rgba[q + 2] - ib) > 8 || C.rgba[q + 3] < 250) off++; }
        if (off) probs.push(`全彩版有 ${off} 個線條點和線稿對不上；全彩版要用 compose 指令從這張線稿產生，之後不能再修改`);
        if (sp.transparent && (!C.hasAlpha || C.rgba[3] !== 0)) probs.push('全彩版的背景不是透明的；請用 compose 指令產生');
      }
    }
    if (probs.length) { fails++; console.log(`✗ ${it.id}（${it['名稱'] || ''}）`); probs.forEach(s => console.log('    ' + s)); }
    else console.log(`✓ ${it.id}（${it['名稱'] || ''}）`);
  }
  const want = new Set(items.map(it => it.id + '.png'));
  for (const d of Object.keys(listing)) for (const n of listing[d]) if (!want.has(n)) console.log(`⚠ img/${d}/${n} 不在這份清單裡`);
  console.log(fails ? `\n${fails} / ${items.length} 項不合格` : `\n${items.length} 項全部合格`);
  if (fails) process.exitCode = 1;
  return fails;
}

/* ---------- 自我測試：用畫出來的小圖確認每個指令都對 ---------- */
function selftest() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'art_pair_')), ok = (c, s) => { if (!c) throw new Error('自我測試失敗：' + s); console.log('  ok ' + s); };
  const quiet = fn => { const log = console.log; console.log = () => {}; try { return fn(); } finally { console.log = log; } };
  // 畫一張格子線稿：外框＋格線，線寬 8；gap>0 時在外框左邊挖一個缺口；邊緣加灰點模擬反鋸齒
  const grid = (w, h, x0, y0, x1, y1, cols, rows, gap) => {
    const o = Buffer.alloc(w * h * 4, 255), dot = (x, y, v) => { const q = (y * w + x) * 4; o[q] = o[q + 1] = o[q + 2] = v; };
    const vline = x => { for (let y = y0; y < y1; y++) for (let k = 0; k < 8; k++) dot(x + k, y, 0); };
    const hline = y => { for (let x = x0; x < x1; x++) for (let k = 0; k < 8; k++) dot(x, y + k, 0); };
    for (let i = 0; i <= cols; i++) vline(Math.min(x1 - 8, Math.round(x0 + (i * (x1 - x0)) / cols)));
    for (let j = 0; j <= rows; j++) hline(Math.min(y1 - 8, Math.round(y0 + (j * (y1 - y0)) / rows)));
    if (x0 > 0) for (let y = y0; y < y1; y++) dot(x0 - 1, y, 160);
    if (gap) for (let y = y0 + 60; y < y0 + 60 + gap; y++) for (let k = 0; k < 8; k++) dot(x0 + k, y, 255);
    return o;
  };
  const gradient = (w, h) => { const o = Buffer.alloc(w * h * 4); for (let i = 0; i < w * h; i++) { const x = i % w, y = (i / w) | 0; o[i * 4] = (x * 255) / w; o[i * 4 + 1] = (y * 255) / h; o[i * 4 + 2] = 180; o[i * 4 + 3] = 255; } return o; };
  const f = n => path.join(tmp, n);
  console.log('PNG 讀寫');
  writePng(f('g.png'), 3, 2, Buffer.from([1, 2, 3, 255, 40, 50, 60, 0, 250, 0, 7, 9, 0, 0, 0, 255, 255, 255, 255, 255, 9, 8, 7, 128]), 4);
  const g = readPng(f('g.png'));
  ok(g.w === 3 && g.h === 2 && g.rgba[4] === 40 && g.rgba[7] === 0 && g.rgba[23] === 128, 'RGBA 寫入再讀回一致');
  console.log('line：封閉線稿');
  writePng(f('raw.png'), 1024, 1024, grid(1024, 1024, 160, 160, 864, 864, 4, 4, 0), 3);
  quiet(() => cmdLine(f('raw.png'), f('line.png')));
  let L = readPng(f('line.png')), st = lineStats(inkMask(L), 1024, 1024, SPEC.square);
  ok(st.big === 16, `4×4 格子數出 16 個可上色區塊（實際 ${st.big}）`);
  ok(st.lineW > 6 && st.lineW < 11, `線寬量出約 8（實際 ${st.lineW.toFixed(1)}）`);
  let gray = 0; for (let i = 0; i < L.rgba.length; i += 4) if (L.rgba[i] !== 0 && L.rgba[i] !== 255) gray++;
  ok(gray === 0, '輸出只有純黑和純白');
  const cen = (250 * 1024 + 250) * 4;
  ok(L.rgba[3] === 0 && L.rgba[cen + 3] === 255 && L.rgba[cen] === 255, '動植物線稿：外面背景透明、主體裡的格子是白色');
  console.log('line：有 3 像素缺口');
  writePng(f('rawgap.png'), 1024, 1024, grid(1024, 1024, 160, 160, 864, 864, 4, 4, 3), 3);
  ok(lineStats(inkMask(readPng(f('rawgap.png'))), 1024, 1024, SPEC.square).big === 15, '缺口讓一格漏進背景（補縫前 15 格）');
  quiet(() => cmdLine(f('rawgap.png'), f('linegap.png')));
  ok(lineStats(inkMask(readPng(f('linegap.png'))), 1024, 1024, SPEC.square).big === 16, '補縫後回到 16 格');
  process.exitCode = 0;
  console.log('compose：動植物');
  writePng(f('paint.png'), 1024, 1024, gradient(1024, 1024), 3);
  quiet(() => cmdCompose(f('line.png'), f('paint.png'), f('color.png')));
  const C = readPng(f('color.png')), m = inkMask(L), [ir, ig, ib] = hexRgb(INK);
  let off = 0; for (let i = 0; i < m.length; i++) if (m[i] && (C.rgba[i * 4] !== ir || C.rgba[i * 4 + 1] !== ig || C.rgba[i * 4 + 2] !== ib)) off++;
  ok(off === 0, '線稿每個黑點在全彩版都是深棕（100% 對齊）');
  ok(C.rgba[3] === 0, '左上角背景透明');
  const mid = (300 * 1024 + 300) * 4, mid2 = (300 * 1024 + 330) * 4;
  ok(C.rgba[mid + 3] === 255 && C.rgba[mid] !== C.rgba[mid2], '區塊內保留上色圖的漸層，不是單色');
  console.log('compose：明信片');
  writePng(f('pline_raw.png'), 1536, 1024, grid(1536, 1024, 0, 0, 1536, 1024, 6, 5, 0), 3);
  quiet(() => cmdLine(f('pline_raw.png'), f('pline.png')));
  writePng(f('ppaint.png'), 1536, 1024, gradient(1536, 1024), 3);
  quiet(() => cmdCompose(f('pline.png'), f('ppaint.png'), f('pcolor.png')));
  const P = readPng(f('pcolor.png'));
  ok(!P.hasAlpha && !readPng(f('pline.png')).hasAlpha && lineStats(inkMask(readPng(f('pline.png'))), 1536, 1024, SPEC.wide).big === 30, '明信片不透明、6×5 格數出 30 區');
  const few = (big, sp) => lineProblems({ big, small: 0, lineW: 7, bgShare: null }, sp.w, sp).bad.length;
  ok(!few(1, SPEC.square) && !few(40, SPEC.square) && few(0, SPEC.square) === 1 && few(24, SPEC.wide) === 1 && few(61, SPEC.wide) === 1, '動植物至少 1 區、沒有上限；明信片仍是 25–60');
  console.log('check');
  const root = f('repo');
  ok(quiet(() => cmdCheck('l.csv', root)) === 0, '沒有任何母檔資料夾（乾淨的 clone）就略過，不報錯');
  for (const d of ['friends_color', 'friends_line']) fs.mkdirSync(path.join(root, 'img', d), { recursive: true });
  fs.copyFileSync(f('color.png'), path.join(root, 'img/friends_color/tst.png'));
  fs.copyFileSync(f('line.png'), path.join(root, 'img/friends_line/tst.png'));
  const csv = (id, kind = 'friend') => { fs.writeFileSync(path.join(root, 'l.csv'), `﻿id,kind,名稱\n${id},${kind},測試\n`); return quiet(() => cmdCheck('l.csv', root)); };
  ok(csv('tst') === 0, '成對、尺寸、黑白、對齊、透明都合格');
  ok(csv('TST') === 1, '檔名大小寫不對要抓到');
  ok(csv('nope') === 1, '缺檔要抓到');
  fs.copyFileSync(f('paint.png'), path.join(root, 'img/friends_color/tst.png'));
  ok(csv('tst') === 1, '全彩版不是 compose 產生的（線對不上）要抓到');
  fs.copyFileSync(f('color.png'), path.join(root, 'img/friends_color/tst.png'));
  fs.copyFileSync(f('raw.png'), path.join(root, 'img/friends_line/tst.png'));
  ok(csv('tst') === 1, '線稿有灰點要抓到');
  writePng(path.join(root, 'img/friends_line/tst.png'), 1024, 1024, L.rgba.map((v, i) => (i % 4 === 3 ? 255 : L.rgba[i - (i % 4) + 3] ? v : 255)), 4);
  ok(csv('tst') === 1, '動植物線稿背景沒去背要抓到');
  process.exitCode = 0;
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('自我測試全部通過');
}

/* ---------- 主程式 ---------- */
export { readPng, inkMask, dilate, regions };      // tools/line_art.mjs 用
const MAIN = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
const [cmd, ...args] = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : undefined; };
if (MAIN) try {
  const ink = opt('--ink'), root = opt('--root');
  if (cmd === 'line' && args.length === 2) cmdLine(...args);
  else if (cmd === 'compose' && args.length === 3) cmdCompose(...args, ink);
  else if (cmd === 'check') cmdCheck(args[0], root ? path.resolve(root) : ROOT, ink);
  else if (cmd === 'selftest') selftest();
  else { console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 7).map(s => s.replace(/^\/\/ ?/, '')).join('\n')); process.exitCode = 2; }
} catch (e) { console.error('錯誤：' + e.message); process.exitCode = 1; }
