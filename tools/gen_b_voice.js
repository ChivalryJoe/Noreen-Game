// 產生 B 階段語音逐字稿:node tools/gen_b_voice.js  →  ../B階段語音逐字稿.csv
const fs = require('fs');
const v = fs.readFileSync(__dirname + '/../voice.js', 'utf8').split('\n').filter(l => /^function (h32|vkey)\b/.test(l)).join('\n');
const r = fs.readFileSync(__dirname + '/../rooms.js', 'utf8'), a = r.indexOf('const LINES'), b = r.indexOf('const DECOR');
const { LINES, PRAISE, BED_GUIDE, CLEAN_GUIDE, TRASH } = new Function(v + r.slice(a, b) + ';return{LINES,PRAISE,BED_GUIDE,CLEAN_GUIDE,TRASH,vkey}')();
const vkey = new Function(v + ';return vkey')();
const rows = [], n = {};
const add = (who, folder, tag, text) => { const k = folder; n[k] = (n[k] || 0) + 1; rows.push([`voices/${folder}/${folder}_${tag}_${String(n[k]).padStart(3, '0')}.mp3`, who, tag, text, vkey(who, text)]); };
const W = { a: ['eelA', 'eelA'], b: ['eelB', 'eelB'] };
Object.keys(LINES).forEach(s => ['a', 'b'].forEach(k => LINES[s][k].forEach(t => add(W[k][0], W[k][1], s, t))));
add('guide', 'guide', 'praise_n', PRAISE.guide[0]); add('guide', 'guide', 'praise_good', PRAISE.guide[1]); add('guide', 'guide', 'praise_perfect', PRAISE.guide[2]);
['a', 'b'].forEach(k => PRAISE[k].forEach((p, i) => p.forEach(t => add(W[k][0], W[k][1], 'praise_' + ['n', 'good', 'perfect'][i], t))));
PRAISE.favA.forEach(t => add('eelA', 'eelA', 'fav_protein', t)); PRAISE.favB.forEach(t => add('eelB', 'eelB', 'fav_dessert', t));
BED_GUIDE.forEach(t => add('guide', 'guide', 'bedroom', t)); Object.values(CLEAN_GUIDE).forEach(t => add('guide', 'guide', 'clean', t)); TRASH.forEach(x => add('guide', 'guide', 'trash', x.k));
const csv = '\ufeffpath,speaker,situation,script,game_vkey\n' + rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n');
fs.writeFileSync(__dirname + '/../../B階段語音逐字稿.csv', csv); console.log(rows.length + ' 句');
