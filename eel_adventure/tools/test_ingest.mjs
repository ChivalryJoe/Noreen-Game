// ingest 的自動測試:node eel_adventure/tools/test_ingest.mjs
// 在暫存資料夾複製一份 eel_adventure 和一個假的上傳倉庫,放進自己畫的測試圖(白底 / 黑底 / 多列 / 故意碰邊 / 壞檔),
// 跑 ingest 兩次,檢查:成品尺寸、腳底在 92%、檢查有抓到、原圖進 raw、第二次沒有任何變更、壞檔和路徑穿越被擋下。
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import zlib from 'node:zlib';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), SRC = path.resolve(HERE, '..');
let fail = 0; const ok = (name, pass, info = '') => { console.log(`${pass ? '✅' : '❌'} ${name}${pass ? '' : '  ← ' + info}`); if (!pass) fail++; };

/* ---------- 小畫布:畫圖、存 PNG / 讀 PNG ---------- */
const chunk = (type, data) => { const b = Buffer.alloc(12 + data.length); b.writeUInt32BE(data.length, 0); b.write(type, 4); data.copy(b, 8); b.writeUInt32BE(zlib.crc32(b.subarray(4, 8 + data.length)) >>> 0, 8 + data.length); return b; };
function encodePNG(W, H, px) { const raw = Buffer.alloc((W * 4 + 1) * H); for (let y = 0; y < H; y++) { raw[y * (W * 4 + 1)] = 0; px.copy(raw, y * (W * 4 + 1) + 1, y * W * 4, (y + 1) * W * 4); } const ih = Buffer.alloc(13); ih.writeUInt32BE(W, 0); ih.writeUInt32BE(H, 4); ih[8] = 8; ih[9] = 6; return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]); }
function decodePNG(buf) {
  let p = 8, W = 0, H = 0, ct = 6, idat = [];
  while (p < buf.length) { const n = buf.readUInt32BE(p), t = buf.toString('latin1', p + 4, p + 8); if (t === 'IHDR') { W = buf.readUInt32BE(p + 8); H = buf.readUInt32BE(p + 12); ct = buf[p + 17]; } if (t === 'IDAT') idat.push(buf.subarray(p + 8, p + 8 + n)); p += 12 + n; }
  const bpp = ct === 6 ? 4 : 3, raw = zlib.inflateSync(Buffer.concat(idat)), px = Buffer.alloc(W * H * 4), prev = Buffer.alloc(W * bpp), cur = Buffer.alloc(W * bpp);
  for (let y = 0; y < H; y++) {
    const ft = raw[y * (W * bpp + 1)], line = raw.subarray(y * (W * bpp + 1) + 1, (y + 1) * (W * bpp + 1));
    for (let x = 0; x < W * bpp; x++) { const a = x >= bpp ? cur[x - bpp] : 0, b = prev[x], c = x >= bpp ? prev[x - bpp] : 0; let v = line[x]; if (ft === 1) v += a; else if (ft === 2) v += b; else if (ft === 3) v += (a + b) >> 1; else if (ft === 4) { const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; } cur[x] = v & 255; }
    for (let x = 0; x < W; x++) { px[(y * W + x) * 4] = cur[x * bpp]; px[(y * W + x) * 4 + 1] = cur[x * bpp + 1]; px[(y * W + x) * 4 + 2] = cur[x * bpp + 2]; px[(y * W + x) * 4 + 3] = bpp === 4 ? cur[x * bpp + 3] : 255; }
    cur.copy(prev);
  }
  return { W, H, px };
}
class Cv {
  constructor(W, H, bg) { this.W = W; this.H = H; this.px = Buffer.alloc(W * H * 4); for (let i = 0; i < W * H; i++) { this.px[i * 4] = bg[0]; this.px[i * 4 + 1] = bg[1]; this.px[i * 4 + 2] = bg[2]; this.px[i * 4 + 3] = 255; } }
  ell(cx, cy, rx, ry, c) { for (let y = Math.max(0, Math.floor(cy - ry)); y <= Math.min(this.H - 1, Math.ceil(cy + ry)); y++) for (let x = Math.max(0, Math.floor(cx - rx)); x <= Math.min(this.W - 1, Math.ceil(cx + rx)); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) { const i = (y * this.W + x) * 4; this.px[i] = c[0]; this.px[i + 1] = c[1]; this.px[i + 2] = c[2]; } return this; }
  rect(x0, y0, x1, y1, c) { for (let y = Math.max(0, y0); y < Math.min(this.H, y1); y++) for (let x = Math.max(0, x0); x < Math.min(this.W, x1); x++) { const i = (y * this.W + x) * 4; this.px[i] = c[0]; this.px[i + 1] = c[1]; this.px[i + 2] = c[2]; } return this; }
  png() { return encodePNG(this.W, this.H, this.px); }
}
const BLUE = [40, 90, 220], INK = [30, 30, 50], W3 = [255, 255, 255], GOLD = [255, 210, 60], BLK = [0, 0, 0];
const monster = (cv, cx, footY, h = 160, w = 110, color = BLUE) => { cv.ell(cx, footY - h / 2, w / 2, h / 2, color); cv.ell(cx - 18, footY - h * .62, 14, 16, W3).ell(cx + 18, footY - h * .62, 14, 16, W3).ell(cx - 16, footY - h * .6, 6, 8, INK).ell(cx + 20, footY - h * .6, 6, 8, INK); };
const strip = (n, cw = 300, ch = 300, bob = k => (k % 2) * 4, color = BLUE) => { const cv = new Cv(cw * n, ch, W3); for (let k = 0; k < n; k++) monster(cv, cw * k + cw / 2, 250 - bob(k), 160, 110, color); return cv; };

/* ---------- 準備暫存環境 ---------- */
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'eel-ingest-test-')), PROTO = path.join(TMP, 'prototype'), REPO = path.join(TMP, 'inbox-repo');
fs.cpSync(SRC, path.join(PROTO, 'eel_adventure'), { recursive: true, filter: s => !/[\\/](inbox|node_modules|\.git)([\\/]|$)|[\\/]Monster_1_2_\w+\.png$|progress\.json$/.test(s) });      // 專案裡已經進貨的圖不帶進測試
fs.mkdirSync(path.join(PROTO, 'tools'), { recursive: true }); fs.copyFileSync(path.join(SRC, '..', 'tools', 'cutout.js'), path.join(PROTO, 'tools', 'cutout.js'));      // 上傳工具的去背演算法在 prototype/tools/cutout.js
fs.mkdirSync(path.join(REPO, 'inbox'), { recursive: true });
const put = (id, name, buf) => { const d = path.join(REPO, 'inbox', id); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, name), buf); };
const T = n => `20261209-12000${n}`;
const MID = 'Monster_1_2';      // 小魔王(每格 320)
put(MID, `${MID}_idle.${T(1)}.png`, strip(6).png());
put(MID, `${MID}_walk.${T(1)}.png`, strip(6, 300, 300, k => Math.abs(Math.sin(k)) * 5).png());
put(MID, `${MID}_walk.${T(0)}.png`, strip(6).png());      // 同一種圖舊的一張:要被「取代」
{ const cv = new Cv(1800, 300, W3); for (let k = 0; k < 6; k++) k === 2 ? monster(cv, 750, 298, 296, 110) : monster(cv, 150 + 300 * k, 250); put(MID, `${MID}_melee.${T(1)}.png`, cv.png()); }      // 第 3 格的怪獸頂天立地,碰到上下緣
put(MID, `${MID}_magic_cast.${T(1)}.png`, new Cv(1800, 300, W3).png());      // 整張空白:要 ❌
{ const cv = new Cv(600, 800, W3); monster(cv, 300, 700, 420, 300); put(MID, `${MID}_portrait.${T(1)}.png`, cv.png()); }
{ const cv = new Cv(1800, 900, BLK); for (let k = 0; k < 4; k++) cv.ell(225 + 450 * k, 150, 40 + k * 5, 40 + k * 5, GOLD); for (let k = 0; k < 6; k++) cv.ell(150 + 300 * k, 450, 30 + k * 10, 30 + k * 10, GOLD); for (let k = 0; k < 4; k++) cv.ell(225 + 450 * k, 750, 50, 50, [255, 80, 80]); put(MID, `${MID}_fx.${T(1)}.png`, cv.png()); }
{ const cv = new Cv(1800, 600, W3); for (let k = 0; k < 3; k++) monster(cv, 300 + 600 * k, 250, 150); for (let k = 0; k < 6; k++) monster(cv, 150 + 300 * k, 560 - k * 8, 150 - k * 12, 130); put(MID, `${MID}_hurt.${T(1)}.png`, cv.png()); }
// 壞檔和惡意檔
put(MID, `${MID}_jump.${T(1)}.png`, Buffer.from('<html>我不是圖片</html>'));
put(MID, `${MID}_ultimate.${T(1)}.jpg`, strip(6).png());      // 副檔名 jpg,內容其實是 PNG
put('Hero_Xiaoju', `Monster_1_2_idle.${T(1)}.png`, strip(6).png());      // 資料夾和檔名的角色不同
put(MID, `${MID}_spec.${T(2)}.json`, Buffer.from(JSON.stringify({ name: '測試怪', hover_height: 80, json_file: '../../index.html', portrait: '../../x.png', stats: { hp: 99 } })));
put(MID, `Monster_9_9_idle.${T(1)}.png`, strip(6).png());      // 不存在的角色
put(MID, `${MID}_spec.${T(3)}.json`, Buffer.from(JSON.stringify({ hover_height: 9999 })));      // 超出上限:整份不套用
put('Monster_1_3', 'Monster_1_3_spec.json', Buffer.from(JSON.stringify({ ai: 'caster', ultimate_kind: 'cone', attacks: { ultimate: { range: 600, cone: [40, 260] } } })));      // 手機手打的檔名:沒有時間
{ const cv = new Cv(1800, 300, W3); for (let k = 0; k < 6; k++) cv.ell(150 + 300 * k, 150, 40 + k * 15, 30 + k * 8, BLUE); put('Monster_1_3', `Monster_1_3_ultimate_fx.${T(1)}.png`, cv.png()); }      // 白底特效

const run = (...extra) => spawnSync(process.execPath, [path.join(PROTO, 'eel_adventure/tools/ingest.mjs'), '--inbox', REPO, '--no-git', '--yes', ...extra], { encoding: 'utf8', timeout: 600000 });
let r = run(); const o1 = r.stdout + r.stderr; console.log(o1.split('\n').map(x => '    ' + x).join('\n'));
const A = path.join(PROTO, 'eel_adventure/assets/monsters', MID), prog = () => JSON.parse(fs.readFileSync(path.join(PROTO, 'eel_adventure/progress.json'), 'utf8'));
const specNow = () => JSON.parse(fs.readFileSync(path.join(A, 'spec.json'), 'utf8'));
const dimOf = f => { const b = fs.readFileSync(f); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const P = prog().characters[MID].slots;

ok('idle:狀態 ✅', P.idle.state === 'ok', JSON.stringify(P.idle));
ok('idle:成品 1920×320(6 格 × 320)', JSON.stringify(dimOf(path.join(A, `${MID}_idle.png`))) === '[1920,320]', dimOf(path.join(A, `${MID}_idle.png`)));
{ const { W, H, px } = decodePNG(fs.readFileSync(path.join(A, `${MID}_idle.png`)));
  const foot = k => { let low = -1; for (let y = 0; y < H; y++) for (let x = k * 320; x < k * 320 + 320; x++) if (px[(y * W + x) * 4 + 3] > 40) low = y; return low; };
  const f = [0, 1, 2, 3, 4, 5].map(foot), want = .92 * 320;
  ok('idle:腳底在格高 92%(±3 像素)', f.every(v => Math.abs(v - want) <= 3), f.join(','));
  const top = (() => { let t = H; for (let y = 0; y < H; y++) for (let x = 0; x < 320; x++) if (px[(y * W + x) * 4 + 3] > 40) { t = Math.min(t, y); } return t; })();
  ok('idle:怪獸身高約格高的 86%', Math.abs((foot(0) - top) / 320 - .86) < .04, ((foot(0) - top) / 320).toFixed(3));
  ok('idle:內容沒碰格子邊緣', top >= 2 && f.every(v => v < 319));
}
ok('spec:idle 有 baseline 0.92、direction left_to_right', specNow().animations.idle.baseline === .92 && specNow().animations.idle.direction === 'left_to_right');
ok('spec:body_frac 已記下', specNow().animations.body_frac > .3 && specNow().animations.body_frac < .8, specNow().animations.body_frac);
ok('walk:只用最新的一張,舊的被取代', P.walk.state === 'ok' && (P.walk.superseded || []).length === 1, JSON.stringify(P.walk));
ok('melee:內容碰到格子邊緣 → ⚠️', P.melee.state === 'warn' && P.melee.checks.some(c => /碰到格子邊緣/.test(c.msg)), JSON.stringify(P.melee));
ok('melee:⚠️ 仍然歸檔(成品存在)', fs.existsSync(path.join(A, `${MID}_melee.png`)));
ok('magic_cast:整張空白 → ❌ 不歸檔', P.magic_cast.state === 'error' && !fs.existsSync(path.join(A, `${MID}_magic.png`)), JSON.stringify(P.magic_cast));
ok('portrait:256×256', JSON.stringify(dimOf(path.join(A, `${MID}_portrait.png`))) === '[256,256]' && P.portrait.state === 'ok', JSON.stringify(P.portrait));
ok('fx:黑底 3 列 → 1920×960', JSON.stringify(dimOf(path.join(A, `${MID}_fx.png`))) === '[1920,960]' && P.fx.state !== 'error', JSON.stringify(P.fx) + dimOf(path.join(A, `${MID}_fx.png`)));
{ const { W, H, px } = decodePNG(fs.readFileSync(path.join(A, `${MID}_fx.png`))); let bg = 0; for (let i = 0; i < W * H; i += 97) if (px[i * 4 + 3] === 0) bg++; ok('fx:黑底變透明', bg > (W * H / 97) * .7, bg); }
ok('hurt:2 列 → 1920×640,spec 有 rows: 2', JSON.stringify(dimOf(path.join(A, `${MID}_hurt.png`))) === '[1920,640]' && specNow().animations.hurt.rows === 2, dimOf(path.join(A, `${MID}_hurt.png`)));
ok('jump:不是圖片 → ❓ 留在 inbox', /jump/.test(o1) && fs.existsSync(path.join(REPO, 'inbox', MID, `${MID}_jump.${T(1)}.png`)));
ok('ultimate:副檔名和內容不同 → ❓ 留在 inbox', fs.existsSync(path.join(REPO, 'inbox', MID, `${MID}_ultimate.${T(1)}.jpg`)));
ok('資料夾和檔名角色不同 → 擋下', fs.existsSync(path.join(REPO, 'inbox', 'Hero_Xiaoju', `Monster_1_2_idle.${T(1)}.png`)));
ok('不存在的角色 → 擋下', fs.existsSync(path.join(REPO, 'inbox', MID, `Monster_9_9_idle.${T(1)}.png`)));
ok('資料修改檔:合法欄位套用(name、hover_height 80、hp 99)', specNow().name === '測試怪' && specNow().hover_height === 80 && specNow().stats.hp === 99, JSON.stringify([specNow().name, specNow().hover_height]));
ok('資料修改檔:hover_height 9999 → 整份不套用、檔案留在 inbox', specNow().hover_height === 80 && fs.existsSync(path.join(REPO, 'inbox', MID, `${MID}_spec.${T(3)}.json`)));
ok('資料修改檔:json_file / portrait 路徑穿越不寫進 spec', specNow().json_file === `assets/monsters/${MID}/spec.json` && !/\.\./.test(JSON.stringify(specNow())) && specNow().name === '測試怪');
{ const s3 = JSON.parse(fs.readFileSync(path.join(PROTO, 'eel_adventure/assets/monsters/Monster_1_3/spec.json'), 'utf8')); ok('資料修改檔(沒有時間):ai、ultimate_kind、cone 套用', s3.ai === 'caster' && s3.ultimate_kind === 'cone' && s3.attacks.ultimate.cone[1] === 260, JSON.stringify([s3.ai, s3.ultimate_kind, s3.attacks])); }
{ const { W, H, px } = decodePNG(fs.readFileSync(path.join(PROTO, 'eel_adventure/assets/monsters/Monster_1_3/Monster_1_3_ultimate_fx.png'))); let clear = 0, blue = 0; for (let i = 0; i < W * H; i++) { if (px[i * 4 + 3] === 0) clear++; else if (px[i * 4 + 2] > 180 && px[i * 4] < 90) blue++; } ok('白底特效:自動白底去背、顏色保留', clear > W * H * .6 && blue > W * H * .02 && px[3] === 0, [clear / (W * H), blue / (W * H)]); }
ok('原圖進 raw/', fs.existsSync(path.join(REPO, 'raw', MID, `${MID}_idle.${T(1)}.png`)) && fs.existsSync(path.join(REPO, 'raw', MID, `${MID}_walk.${T(0)}.png`)) && fs.existsSync(path.join(REPO, 'raw', MID, `${MID}_magic_cast.${T(1)}.png`)));
ok('progress.json:容量欄位', prog().storage.raw_mb >= 0 && prog().storage.limit_mb === 500 && prog().storage.measured);
ok('progress.json:Monster_1_1 舊圖算已處理(legacy)', prog().characters.Monster_1_1.slots.idle.state === 'ok' && prog().characters.Monster_1_1.slots.portrait.state === 'ok');

// 第二次:壞檔還在,所以不是空的,但已處理的不能再變
const before = fs.readFileSync(path.join(PROTO, 'eel_adventure/progress.json'), 'utf8'), specBefore = fs.readFileSync(path.join(A, 'spec.json'), 'utf8'), idleBefore = fs.readFileSync(path.join(A, `${MID}_idle.png`));
r = run(); const o2 = r.stdout + r.stderr;
const strip2 = s => JSON.stringify(JSON.parse(s), (k, v) => k === 'generated' || k === 'measured' ? undefined : v);
ok('第二次:成品、spec 完全沒變', fs.readFileSync(path.join(A, 'spec.json'), 'utf8') === specBefore && Buffer.compare(fs.readFileSync(path.join(A, `${MID}_idle.png`)), idleBefore) === 0);
ok('第二次:progress 沒有實質變更', strip2(fs.readFileSync(path.join(PROTO, 'eel_adventure/progress.json'), 'utf8')) === strip2(before));
ok('第二次:報告「沒有任何變更」', /沒有任何變更/.test(o2) || !/處理 Monster/.test(o2), o2.slice(-300));

// 驗收:先驗收主圖
fs.writeFileSync(path.join(REPO, 'inbox', MID, `${MID}_accept.${T(5)}.json`), JSON.stringify({ accept: ['idle', 'portrait'] }));
r = run(); const P2 = prog().characters[MID].slots;
ok('驗收:主圖和待機一起驗收(主圖先)', P2.portrait.state === 'accepted' && P2.idle.state === 'accepted', P2.portrait.state + '/' + P2.idle.state);
fs.writeFileSync(path.join(REPO, 'inbox', MID, `${MID}_accept.${T(6)}.json`), JSON.stringify({ accept: ['walk'] }));
r = run(); ok('驗收:報告有 🏁', /🏁/.test(r.stdout) || prog().characters[MID].slots.walk.state === 'accepted');
// 重新上傳 idle:要重新驗收
put(MID, `${MID}_idle.${T(8)}.png`, strip(6, 300, 300, k => k % 3).png());
r = run(); ok('重傳:新的圖狀態回到 ✅,要重新驗收', prog().characters[MID].slots.idle.state === 'ok' && prog().characters[MID].slots.idle.accepted === false, prog().characters[MID].slots.idle.state);
// --dry 不改任何檔案
put(MID, `${MID}_walk.${T(9)}.png`, strip(6, 300, 300, k => k % 2).png()); const progDry = fs.readFileSync(path.join(PROTO, 'eel_adventure/progress.json'), 'utf8');
r = run('--dry'); ok('--dry:什麼都沒改', fs.readFileSync(path.join(PROTO, 'eel_adventure/progress.json'), 'utf8') === progDry && fs.existsSync(path.join(REPO, 'inbox', MID, `${MID}_walk.${T(9)}.png`)));
// 主色比對
put(MID, `${MID}_walk.${T(9)}.png`, strip(6, 300, 300, k => k % 2, [220, 40, 40]).png());      // 紅色:和藍色主圖差很多
r = run(); ok('主色比對:顏色和主圖差很多 → ⚠️', prog().characters[MID].slots.walk.checks.some(c => /主色調/.test(c.msg)), JSON.stringify(prog().characters[MID].slots.walk.checks));

fs.rmSync(TMP, { recursive: true, force: true });
console.log(fail ? `\n❌ ${fail} 項失敗` : '\n✅ ingest 測試全部通過');
process.exit(fail ? 1 : 0);
