// 產生 C 階段語音逐字稿:node tools/gen_c_voice.js  →  ../語音稿/C階段語音逐字稿.csv
// 輸入 tools/c_lines.json([[情境, 句子], …]):在遊戲裡(headless Chrome)把牧場、漁港、雜貨舖、毛線工坊、抵達、害蟲等固定旁白句子倒出來的
const fs = require('fs');
const v = fs.readFileSync(__dirname + '/../voice.js', 'utf8').split('\n').filter(l => /^function (h32|vkey)\b/.test(l)).join('\n');
const vkey = new Function(v + ';return vkey')();
const L = JSON.parse(fs.readFileSync(__dirname + '/c_lines.json', 'utf8')), n = {}, rows = [];
L.forEach(([tag, text]) => { n[tag] = (n[tag] || 0) + 1; rows.push([`voices/guide/guide_${tag}_${String(n[tag]).padStart(3, '0')}.mp3`, 'guide', tag, text, vkey('guide', text)]); });
const csv = '\ufeffpath,speaker,situation,script,game_vkey\n' + rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n');
fs.writeFileSync(__dirname + '/../../語音稿/C階段語音逐字稿.csv', csv); fs.writeFileSync(__dirname + '/../C階段語音逐字稿.csv', csv); console.log(rows.length + ' 句');
