// 虎頭蜂關卡總覽:每關畫出地形、蜂窩、小鰻、提示虛線(金)和創意解(藍),下面寫開場說明、提示、創意星。
// 用法:node tools/hn_sheet.js [輸出.html] [關卡 1-48]  → 再用 headless Chrome 截圖逐關人工核對方位。
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), root = path.join(__dirname, '..');
const ctx = vm.createContext({ Math, console });
for (const f of ['vendor/planck.min.js', 'hornet.js', 'hornet_ex.js', 'hornet_lv.js']) if (fs.existsSync(path.join(root, f))) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
const HN = vm.runInContext('HN', ctx);
const out = process.argv[2] || path.join(require('os').tmpdir(), 'hn_sheet.html');
const pick = process.argv[3] ? (([a, b]) => k => k >= a && k <= (b || a))(process.argv[3].split('-').map(Number)) : () => true;
const esc = s => String(s || '').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
const pl = (lines, col, dash) => (lines || []).map(l => `<polyline points="${l.map(p => p.join(',')).join(' ')}" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round" ${dash ? 'stroke-dasharray="14 10"' : ''}/>`).join('');
const cards = HN.LV.map((L, k) => {
  if (!pick(k + 1)) return '';
  const r = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  const svg = [
    r(0, 0, 1024, 540, HN.CH[L.ch].bg[0]),
    ...(L.winds || []).map(z => r(z.x, z.y, z.w, z.h, 'rgba(120,180,255,.35)')),
    ...L.solids.map(s => r(s[0], s[1], s[2], s[3], '#7a5a3a')),
    ...(L.polys || []).map(p => `<polygon points="${p.map(q => q.join(',')).join(' ')}" fill="#7a5a3a"/>`),
    ...(L.objs || []).map(o => r(o.x - o.w / 2, o.y - o.h / 2, o.w, o.h, o.k === 'box' ? '#c99a5b' : '#e0c27a')),
    ...(L.rocks || []).map(o => `<circle cx="${o.x}" cy="${o.y}" r="${o.r}" fill="#888"/>`),
    ...(L.baits || []).map(o => `<text x="${o.x}" y="${o.y}" font-size="40" text-anchor="middle">🫙</text>`),
    ...(L.smokers || []).map(o => `<text x="${o.x}" y="${o.y}" font-size="40" text-anchor="middle">💨</text>`),
    ...L.hives.map(h => `<text x="${h.x}" y="${h.y + 14}" font-size="44" text-anchor="middle">🐝</text><text x="${h.x + 26}" y="${h.y - 14}" font-size="24">${h.n}</text>`),
    `<text x="${L.ex}" y="${L.ey - 6}" font-size="56" text-anchor="middle">🐍</text>`,
    pl(L.cref && HN.clean(L, L.cref).lines, '#2a7fff', 0), pl(HN.clean(L, L.ref).lines, '#ffb000', 1)
  ].join('');
  return `<div class="c"><svg viewBox="0 0 1024 540">${svg}</svg><b>${k + 1}. ${esc(HN.CH[L.ch].n)}·${esc(L.t)}</b>
<p>開場:${esc(L.intro)}</p><p>💡:${esc(L.hint)}</p><p>⭐:${esc(L.cs && L.cs.t)}。${esc(L.idea)}</p></div>`;
}).join('');
fs.writeFileSync(out, `<!DOCTYPE html><meta charset="utf-8"><style>body{margin:0;font:14px sans-serif;display:grid;grid-template-columns:repeat(3,1fr);gap:6px;padding:6px}
.c{border:1px solid #ccc;padding:4px}svg{width:100%;display:block}p{margin:2px 0}</style>${cards}`);
console.log('寫好', out);
