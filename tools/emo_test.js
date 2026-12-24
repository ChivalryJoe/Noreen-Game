// Emoji 換圖的檢查:node tools/emo_test.js [-v]
//   遊戲檔裡的 Emoji 都有圖(文字符號、國旗這類不換的寫在 KEEP)、emolist.js 指到的圖都在、沒有多出來的圖、名字對到的圖都在、資料裡沒有不小心寫進記號字。-v 列出不換的有哪些
const fs = require('fs'), path = require('path'), vm = require('vm'), root = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(root, f), 'utf8'), bad = [];
const KEEP = new Set([...'▶◀⏸⏩⏪⏹↩↪✔✖➕➖➗⬜⬛▫▪◻◼©®™ℹ↗↖↘↙♂♀☮〰🔤🔙🆗⏯⏭↔↕㊗㊙']);      // 純文字符號:跟著字一起讀,換圖反而看不懂;國旗不畫
const ctx = {}; vm.createContext(ctx); vm.runInContext(rd('emolist.js') + ';this.EMO = EMO; this.NAME = EMO_NAME;', ctx); const { EMO, NAME } = ctx;
const RE = /(?:\p{Regional_Indicator}{2}|\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})*(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})*|\u200D[♀♂]\uFE0F?)*)/gu;
const files = [...rd('index.html').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(f => !/vendor|emolist|zhuyin/.test(f)), miss = {}, keep = {};
for (const f of files) rd(f).split('\n').forEach((l, i) => {
  if (/[\uE800-\uEFFF]/.test(l) && !['emoart.js', 'voice.js'].includes(f)) bad.push(`${f}:${i + 1} 有記號字`);
  for (const m of l.replace(/^\s*(\/\/|\/?\*).*$|\s\/\/ .*$/, '').matchAll(RE)) { const e = m[0].replace(/\uFE0F/g, ''); if (EMO[e]) continue; const o = KEEP.has(e) || /\p{Regional_Indicator}|🎌/u.test(e) ? keep : miss; (o[e] = o[e] || []).push(f + ':' + (i + 1)); }
});
Object.entries(miss).forEach(([e, w]) => bad.push(`${e} 沒有圖(${w.length} 處,例如 ${w[0]})`));
const has = p => fs.existsSync(path.join(root, 'img', p)), used = new Set();
for (const [e, k] of [...Object.entries(EMO), ...Object.entries(NAME)]) { const p = k.includes('/') ? k : 'emo/' + k; if (!has(p + '.webp') && !(p.startsWith('friends/') && has(p + '.svg'))) bad.push(`${e} 的圖不存在:${p}`); used.add(p); }
fs.readdirSync(path.join(root, 'img/emo')).forEach(f => { if (!used.has('emo/' + f.slice(0, -5))) bad.push('沒有用到的圖:img/emo/' + f); });
if (process.argv.includes('-v')) console.log('不換的:' + Object.entries(keep).map(([e, w]) => e + '×' + w.length).join(' '));
console.log(bad.length ? '✗ Emoji 換圖\n  ' + bad.join('\n  ') : `✓ Emoji 換圖:${Object.keys(EMO).length} 種 Emoji、${Object.keys(NAME).length} 個名字都有圖,沒有漏換`); process.exit(bad.length ? 1 : 0);
