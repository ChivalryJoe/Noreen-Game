// 照分格剪 MP3,不重新壓縮:node tools/mp3_cut.js 來源.mp3 開始秒 結束秒 輸出.mp3
const fs = require('fs'), [src, a, z, out] = process.argv.slice(2), b = fs.readFileSync(src);
const BR = { 1: [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], 2: [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160] }, SR = [44100, 48000, 32000];
let i = b.toString('latin1', 0, 3) === 'ID3' ? 10 + (b[6] << 21 | b[7] << 14 | b[8] << 7 | b[9]) : 0, t = 0, keep = [];
while (i + 4 < b.length) {
  const v = b[i + 1] >> 3 & 3, br = b[i + 2] >> 4, sr = b[i + 2] >> 2 & 3;
  if (b[i] !== 255 || (b[i + 1] & 0xe6) !== 0xe2 || v === 1 || br === 0 || br === 15 || sr === 3) { i++; continue; }      // 只認 Layer III
  const one = v === 3, hz = SR[sr] / (one ? 1 : v === 2 ? 2 : 4), n = Math.floor((one ? 144000 : 72000) * BR[one ? 1 : 2][br] / hz) + (b[i + 2] >> 1 & 1);
  const tag = /Xing|Info|VBRI/.test(b.toString('latin1', i, i + 60));      // 開頭記錄總長度的格子,剪了就不對,丟掉
  if (!tag) { if (t >= +a && t < +z) keep.push(b.subarray(i, i + n)); t += (one ? 1152 : 576) / hz; }
  i += n;
}
if (!keep.length) throw new Error('沒有剪到東西,全長 ' + t.toFixed(1) + ' 秒');
fs.writeFileSync(out, Buffer.concat(keep)); console.log(out, (z - a).toFixed(1) + ' 秒', keep.reduce((s, x) => s + x.length, 0) + ' bytes');
