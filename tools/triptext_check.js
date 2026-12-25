'use strict';
/* 檢查「旅行去！」重寫的介紹和題目(triptext.js)、景點成就(docs/trip-feats.md)、出處(docs/trip-sources.md)。
   node tools/triptext_check.js                 全部檢查
   node tools/triptext_check.js --draft 檔案…    只檢查還沒合併的單一景點 JSON(.scratch/trip5/out/<id>.json) */
const fs = require('fs'), path = require('path'), vm = require('vm'), { createHash } = require('crypto');
const ROOT = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const BAN = ['遊戲設定', '景點設定', '歡迎來到', '除了欣賞', '不妨留意', '錯過', '此外', '下列哪', '相連', '導覽員', '景點介紹', '人文風貌', '交織', '魅力', '以上皆', '小朋友'];
const FULL = /[，？！：；（）]/;      // 用全形會和現有文字不一致,一律半形(。、「」照舊)
const SUFFIX = /(老街|夜市|溫泉|漁港|大橋|公園|農場|博物館|博物院|濕地|風景區|燈塔|古城|古堡|神社|大社|運河|城|與.*|的故鄉)$/;
/** 景點的短名稱,正確答案裡不能出現 */
const alias = n => { const a = [n]; let s = n; while (SUFFIX.test(s) && s.replace(SUFFIX, '').length >= 2) a.push(s = s.replace(SUFFIX, '')); return a; };
const len = s => Array.from(s.replace(/\[[^\]]*\]/g, '')).length;

function names() {
  const m = {}; for (const x of rd('docs/trip-feats.md').matchAll(/^\| ([^|]+) \| `([^`]+)` \|/gm)) m[x[2]] = x[1].trim(); return m;
}
/** 一個景點的介紹和 6 題;回傳錯誤清單 */
function checkText(name, b, qs) {
  const e = [], bad = (s, w) => { for (const x of BAN) if (s.includes(x)) e.push(`${w} 有「${x}」`); if (FULL.test(s)) e.push(`${w} 用了全形標點:${s.match(FULL)[0]}`); if (/\d/.test(s.split(name).join(''))) e.push(`${w} 有阿拉伯數字,改成國字`); };
  if (typeof b !== 'string') return ['沒有介紹'];
  bad(b, '介紹'); const s = b.split(/(?<=[。!?])/).filter(Boolean);
  if (s.length < 2 || s.length > 3) e.push(`介紹有 ${s.length} 句,要 2～3 句`);
  if (len(b) < 35 || len(b) > 120) e.push(`介紹 ${len(b)} 字,要 35～120`);
  if (s[1] && len(s[1]) < 12) e.push('介紹第二句太短(抵達時會念這一句)');
  if (!Array.isArray(qs) || qs.length !== 6) return [...e, '題目不是 6 題'];
  let longest = 0;
  qs.forEach((q, i) => {
    const w = `第 ${i + 1} 題`; if (!Array.isArray(q) || q.length !== 7 || q.some(x => typeof x !== 'string' || !x.trim())) return e.push(w + ' 要有 7 個欄位');
    q.forEach(x => bad(x, w)); const o = q.slice(1, 5);
    if (!/[?]$/.test(q[0])) e.push(w + ' 問法要用 ? 結尾');
    if (new Set(o).size < 4) e.push(w + ' 選項重複');
    for (const a of alias(name)) if (o[0].includes(a)) e.push(`${w} 正確答案有景點名「${a}」`);
    const L = o.map(len), mx = Math.max(...L.slice(1)), mn = Math.min(...L.slice(1)); if (L[0] > mx) longest++;
    if (L[0] > mx + 3 && L[0] > mx * 1.3) e.push(`${w} 正確答案太長(${L})`); if (L[0] < mn - 3 && L[0] < mn * .7) e.push(`${w} 正確答案太短(${L})`);
    if (len(q[6]) < 12 || len(q[6]) > 100) e.push(`${w} 知識 ${len(q[6])} 字,要 12～100`);
  });
  if (longest > 3) e.push(`6 題裡有 ${longest} 題正確答案最長,最多 3 題`);
  if (new Set(qs.map(q => q[0])).size < 6) e.push('問法重複');
  return e;
}
const site = u => { const h = new URL(u).hostname.replace(/^www\./, ''); return /wikipedia\.org$|wikimedia\.org$|wiktionary\.org$/.test(h) ? 'wiki' : h; };
/** 查網頁的工具真的打開過的網址(轉址前、後都算) */
let seenPages; const seenFinal = new Set(), opened = () => {
  if (seenPages) return seenPages; const dir = path.join(ROOT, '.scratch/web/cache'), key = u => createHash('sha1').update(u).digest('hex'), files = new Set(fs.readdirSync(dir));
  for (const f of files) try { seenFinal.add(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).final); } catch { /* 正在寫入的檔案先跳過 */ }
  return seenPages = { has: u => files.has(key(u) + '.json') || files.has(key('js ' + u) + '.json') || seenFinal.has(u) || seenFinal.has(encodeURI(u)) };
};
/** 還沒合併的 JSON:多檢查來源有沒有真的打開讀過(查網頁的工具會留暫存) */
function checkDraft(d, nm) {
  const e = []; if (!nm[d.id]) return ['不認得的 id ' + d.id];
  if (!d.featOnly) e.push(...checkText(nm[d.id], d.b, d.q));
  const f = d.feat || {}; if (typeof f.same !== 'boolean') e.push('feat.same 要寫 true 或 false');
  if (f.same === false && (!f.cond || !f.why)) e.push('feat 有改就要寫 cond 和 why');
  if (!Array.isArray(f.data) || !f.data.length) e.push('feat.data 沒有內容');
  const S = d.src || [], on = new Set(S.flatMap(s => s.for || []));
  for (const k of d.featOnly ? ['feat'] : ['b', 'q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'feat']) if (!on.has(k)) e.push('src 沒有涵蓋 ' + k);
  for (const s of S) {
    if (!s.f || !['🟢', '🟡'].includes(s.lv) || !Array.isArray(s.u) || !s.u.length) { e.push('src 格式不對:' + JSON.stringify(s).slice(0, 60)); continue; }
    if (s.lv === '🟢' && new Set(s.u.map(x => site(x[1]))).size < 2) e.push(`🟢 要 2 個不同機構(維基算 1 個):${s.f.slice(0, 20)}`);
    for (const [, u] of s.u) if (!opened().has(u.replace(/#.*$/, ''))) e.push('沒有打開過這一頁:' + u);
  }
  return e;
}
module.exports = { checkText, checkDraft, names, alias };
if (require.main !== module) return;

let bad = 0; const nm = names(), say = (w, e) => { if (e.length) { bad += e.length; console.log(`✗ ${w}\n   ` + e.join('\n   ')); } };
if (process.argv[2] === '--draft') {
  const fs2 = process.argv.slice(3);
  for (const f of fs2) { let d; try { d = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (x) { say(f, ['JSON 讀不進來:' + x.message]); continue; } if (path.basename(f) !== d.id + '.json') say(f, ['檔名和 id 不同']); say(d.id, checkDraft(d, nm)); }
  console.log(bad ? `有 ${bad} 個問題` : `✓ ${fs2.length} 個景點通過`); process.exit(bad ? 1 : 0);
}
const c = vm.createContext({}); vm.runInContext(rd('xdata.js') + '\n' + rd('triptext.js') + '\n' + rd('emini.js').match(/const GAME_NAMES = \{[\s\S]*?\n\};/)[0] + '\n' + rd('adv.js').match(/const ADV_GAMES = \[[\s\S]*?\n\];/)[0] + '\nthis.o={XLOC,XQ,TT_LOC,TT_Q,XQ_OLD,GAME_NAMES,ADV_GAMES}', c);
const { XLOC, XQ, TT_LOC, TT_Q, XQ_OLD, GAME_NAMES, ADV_GAMES } = c.o, want = Object.keys(XLOC), seen = new Map(), form = new Map();
for (const id of want) {
  if (!TT_LOC[id]) { say(id, ['還沒有重寫']); continue; }
  say(id, checkText(nm[id], TT_LOC[id], TT_Q[id]));
  const old = XQ[id].filter(q => XQ_OLD.some(r => r.test(q[0]))).length; if (old !== 6) say(id, [`舊題對到 ${old} 題,應該 6 題`]);
  for (const q of TT_Q[id] || []) { if (seen.has(q[0])) say(id, [`和 ${seen.get(q[0])} 問法一樣:${q[0]}`]); seen.set(q[0], id); let k = q[0]; for (const a of alias(nm[id])) k = k.split(a).join('○'); form.set(k, (form.get(k) || 0) + 1); }
}
for (const [k, n] of form) if (n > 3) say('問法', [`「${k}」用了 ${n} 次`]);
const games = new Set(ADV_GAMES.map(a => a[0]).filter(k => GAME_NAMES[k])), src = rd('docs/trip-sources.md');
for (const l of rd('docs/trip-feats.md').split(/\r?\n/)) {
  const x = l.match(/^\| [^|]+ \| `([^`]+)` \| ([^|]+) \| ([^|]+) \| [^|]+ \|[^|]*\|([^|]*)\|$/); if (!x) continue;
  if (!x[2].trim() || !x[3].trim()) say(x[1], ['沒有稱號或特殊條件']);
  for (const g of x[4].matchAll(/`([^`]+)`/g)) if (!games.has(g[1]) || g[1] === 'quiz') say(x[1], ['配的小遊戲代號不對:' + g[1]]);
  if (!src.includes('（`' + x[1] + '`）')) say(x[1], ['來源表沒有這一個']);
}
if (Object.keys(nm).length !== 189) say('trip-feats.md', [`有 ${Object.keys(nm).length} 個景點,應該 189`]);
console.log(bad ? `有 ${bad} 個問題` : `✓ ${want.length} 個景點的介紹和 ${want.length * 6} 題、189 個景點成就都通過`); process.exit(bad ? 1 : 0);
