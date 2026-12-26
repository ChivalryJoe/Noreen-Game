// 產生 B 階段語音逐字稿:node tools/gen_b_voice.js  →  ../語音稿/B階段語音逐字稿.csv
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
// ---- B-3:睡眠、時光隧道、旅遊書小故事(全部是旁白)。夢見今天的回顧句是現場組合的,沒有固定句,維持裝置朗讀 ----
const sl = fs.readFileSync(__dirname + '/../sleep.js', 'utf8'), bk = fs.readFileSync(__dirname + '/../books.js', 'utf8'), hs = fs.readFileSync(__dirname + '/../history.js', 'utf8');
const { SLP_TXT, MORN } = new Function(sl.slice(sl.indexOf('const SLP_TXT'), sl.indexOf('/* ---------- 時間')) + ';return{SLP_TXT,MORN}')();
const { ERAS } = new Function(bk.slice(bk.indexOf('const ERAS'), bk.indexOf('const eraLocs')) + ';return{ERAS}')();
const { HISTORY } = new Function(hs.slice(0, hs.indexOf('// 這些是自然景觀')) + ';return{HISTORY}')();
Object.values(SLP_TXT.wrong).forEach(t => add('guide', 'guide', 'sleep_wrongtemp', t)); Object.values(SLP_TXT.hint).forEach(t => add('guide', 'guide', 'sleep_temphint', t));
SLP_TXT.morn.forEach(t => add('guide', 'guide', 'sleep_morning', t)); add('guide', 'guide', 'sleep_nap', SLP_TXT.nap);
MORN.couch.forEach(t => add('guide', 'guide', 'sleep_couch', t)); add('guide', 'guide', 'sleep_block', MORN.block[1]);
ERAS.forEach(E => add('guide', 'guide', 'era', E.n + '。' + E.t));
Object.keys(HISTORY).forEach(id => add('guide', 'guide', 'history', HISTORY[id]));
const csv = '\ufeffpath,speaker,situation,script,game_vkey\n' + rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n');
fs.writeFileSync(__dirname + '/../../語音稿/B階段語音逐字稿.csv', csv); fs.writeFileSync(__dirname + '/../B階段語音逐字稿.csv', csv); console.log(rows.length + ' 句');
