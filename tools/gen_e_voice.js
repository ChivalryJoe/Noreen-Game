// 產生 E 階段語音逐字稿:node tools/gen_e_voice.js  →  ../語音稿/E階段語音逐字稿.csv
// 輸入 tools/e_lines.json([[情境, 句子], …]):每批 E 階段新增的固定旁白;只寫到上層資料夾(不進 git)
const fs = require('fs');
const v = fs.readFileSync(__dirname + '/../voice.js', 'utf8').split('\n').filter(l => /^function (h32|vkey)\b/.test(l)).join('\n');
const vkey = new Function(v + ';return vkey')();
const L = JSON.parse(fs.readFileSync(__dirname + '/e_lines.json', 'utf8')), n = {}, rows = [];
L.forEach(([tag, text]) => { n[tag] = (n[tag] || 0) + 1; rows.push([`voices/guide/guide_${tag}_${String(n[tag]).padStart(3, '0')}.mp3`, 'guide', tag, text, vkey('guide', text)]); });
const csv = '\ufeffpath,speaker,situation,script,game_vkey\n' + rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n');
fs.writeFileSync(__dirname + '/../../語音稿/E階段語音逐字稿.csv', csv); console.log(rows.length + ' 句');
