// 補字型:NoreenRound.woff2 缺的字,從 Google Fonts 的 Huninn 抓來,改名後存成 fonts/NoreenRoundExtra.ttf(style.css 用 unicode-range 接上)。不用裝套件。
// 用法:node tools/font_extra.mjs 蟳眶    ← 要寫「全部」要補的字,每次整個檔重做;style.css 的 unicode-range 要跟著改(跑完會印出來)
import fs from 'fs'; import assert from 'assert';
const chars = process.argv[2]; assert(chars, '要給字');
const css = await (await fetch('https://fonts.googleapis.com/css2?family=Huninn&text=' + encodeURIComponent(chars))).text();
const b = Buffer.from(await (await fetch(/url\((.+?)\)/.exec(css)[1])).arrayBuffer());
assert.equal(b.readUInt32BE(0), 0x00010000, '拿到的不是 TTF');
const T = {}; for (let i = 0; i < b.readUInt16BE(4); i++) { const p = 12 + i * 16; T[b.toString('latin1', p, p + 4)] = Buffer.from(b.subarray(b.readUInt32BE(p + 8), b.readUInt32BE(p + 8) + b.readUInt32BE(p + 12))); }
assert(T.maxp.readUInt16BE(4) > [...chars].length, 'Huninn 沒有其中某個字');
// 改過的字型不能用保留名稱(OFL 第 3 條);版權和授權(ID 0、14)照原文留著
const n = T.name, so = n.readUInt16BE(4), rec = [], str = []; let off = 0;
for (let i = 0; i < n.readUInt16BE(2); i++) { const h = Buffer.from(n.subarray(6 + i * 12, 18 + i * 12)), id = h.readUInt16BE(6);
  const s = [1, 3, 4, 6, 16, 18, 21, 25].includes(id) ? Buffer.from('NoreenRoundExtra', 'utf16le').swap16() : n.subarray(so + h.readUInt16BE(10), so + h.readUInt16BE(10) + h.readUInt16BE(8));
  h.writeUInt16BE(s.length, 8); h.writeUInt16BE(off, 10); off += s.length; rec.push(h); str.push(s); }
const nh = Buffer.alloc(6); nh.writeUInt16BE(rec.length, 2); nh.writeUInt16BE(6 + rec.length * 12, 4); T.name = Buffer.concat([nh, ...rec, ...str]);
// 上下高度改成和 NoreenRound 一樣(0.85/0.15 em),混排時行高才不會變
const em = T.head.readUInt16BE(18), up = Math.round(em * .85), dn = Math.round(em * .15);
T.hhea.writeInt16BE(up, 4); T.hhea.writeInt16BE(-dn, 6); T['OS/2'].writeInt16BE(up, 68); T['OS/2'].writeInt16BE(-dn, 70); T['OS/2'].writeUInt16BE(up, 74); T['OS/2'].writeUInt16BE(dn, 76);
const sum = x => { let s = 0; const y = Buffer.concat([x, Buffer.alloc((4 - x.length % 4) % 4)]); for (let i = 0; i < y.length; i += 4) s = (s + y.readUInt32BE(i)) >>> 0; return s; };
T.head.writeUInt32BE(0, 8); const tags = Object.keys(T).sort(), dir = Buffer.from(b.subarray(0, 12 + tags.length * 16)), body = []; let at = dir.length;
tags.forEach((t, i) => { const p = 12 + i * 16; dir.write(t, p, 'latin1'); dir.writeUInt32BE(sum(T[t]), p + 4); dir.writeUInt32BE(at, p + 8); dir.writeUInt32BE(T[t].length, p + 12); const pad = Buffer.alloc((4 - T[t].length % 4) % 4); body.push(T[t], pad); at += T[t].length + pad.length; });
const out = Buffer.concat([dir, ...body]); out.writeUInt32BE((0xB1B0AFBA - sum(out)) >>> 0, dir.readUInt32BE(12 + tags.indexOf('head') * 16 + 8) + 8);
assert(!out.toString('latin1').replace(/\0/g, '').match(/Huninn-Regular|Huninn Regular/), '名稱沒改乾淨');
fs.writeFileSync(new URL('../fonts/NoreenRoundExtra.ttf', import.meta.url), out);
console.log(out.length, 'bytes;unicode-range:' + [...chars].map(c => 'U+' + c.codePointAt(0).toString(16).toUpperCase()).join(','));
