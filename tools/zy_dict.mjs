// 查注音:先看教育部辭典,再看另外 3 份公開資料。只用 Node 18 以上,不用裝套件;第一次下載約 21 MB,之後離線可用。
//   node tools/zy_dict.mjs 𫙮 都市 …     字或詞的讀音,和遊戲現在標的注音
//   node tools/zy_dict.mjs --missing     遊戲文字裡還沒有注音的字,附建議讀音
//   node tools/zy_dict.mjs --new …       重新下載資料
// 規則:以教育部《重編國語辭典修訂本》的主要讀音為準;「又音」、「語音」而台灣常用的(柏 ㄅㄞˇ),遊戲維持原樣。
// 資料只存在本機 .scratch/zy/,不放進倉庫:萌典 moedict-data(教育部辭典,2015 年版)、小麥注音、新酷音、mozillazg/pinyin-data(漢語拼音,含大陸讀音,只當參考)。
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import zlib from 'node:zlib';
import { createHash } from 'node:crypto'; import { fileURLToPath } from 'node:url'; import { viaProxy } from './web.mjs';

const ME = fileURLToPath(import.meta.url), ROOT = path.join(path.dirname(ME), '..'), DIR = path.join(ROOT, '.scratch', 'zy'), IDX = path.join(DIR, 'index.json');
const TGZ = 'https://registry.npmjs.org/moedict-data/-/moedict-data-1.0.0.tgz', SHA = 'bd7df24c0076a6f6acc498c11abf4576641ad27b4d0a12cc018adf70b87dc1c1', RAW = 'https://raw.githubusercontent.com/';
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const arg = process.argv.slice(2), fresh = arg.includes('--new'), words = arg.filter(x => !x.startsWith('--'));
if (!words.length && !arg.includes('--missing')) { console.log('用法:node tools/zy_dict.mjs 字或詞 …|--missing'); process.exit(1); }

/** tgz 裡的一個檔 */
function untar(buf, name) {
  const b = zlib.gunzipSync(buf);
  for (let p = 0; p + 512 <= b.length;) { const n = b.toString('utf8', p, p + 100).replace(/\0.*$/s, ''), z = parseInt(b.toString('latin1', p + 124, p + 136).replace(/[^0-7]/g, ''), 8) || 0; if (n === name) return b.subarray(p + 512, p + 512 + z); if (!n) break; p += 512 + Math.ceil(z / 512) * 512; }
  throw Error('壓縮檔裡沒有 ' + name);
}
const get = async u => { const r = await fetch(u, { headers: { 'user-agent': 'page-reader/1.0' }, signal: AbortSignal.timeout(180000) }); if (!r.ok) throw Error(`${r.status} ${u}`); return Buffer.from(await r.arrayBuffer()); };
const norm = s => s.replace(/（[^）]*）|\([^)]*\)/g, ' ').replace(/[一丨]/g, 'ㄧ').replace(/[\s　]+/g, ' ').trim();
async function build() {
  console.log('第一次使用,下載注音資料(約 23 MB)…');
  const [tgz, bp, ch, py] = await Promise.all([TGZ, RAW + 'openvanilla/McBopomofo/master/Source/Data/BPMFBase.txt', RAW + 'chewing/libchewing-data/main/dict/chewing/word.csv', RAW + 'mozillazg/pinyin-data/master/pinyin.txt'].map(get));
  if (createHash('sha256').update(tgz).digest('hex') !== SHA) throw Error('辭典檔和預期的不一樣,不使用');
  const X = { moe: {}, bp: {}, ch: {}, py: {} }, add = (o, k, v) => { if (!k || !v) return; o[k] = o[k] || []; if (!o[k].includes(v)) o[k].push(v); };
  for (const e of JSON.parse(untar(tgz, 'package/dict-revised.json').toString('utf8'))) for (const h of e.heteronyms || []) add(X.moe, e.title, norm(h.bopomofo || ''));
  bp.toString('utf8').split('\n').forEach(l => { const [k, z] = l.split(/\s+/); if (k && k[0] !== '#') add(X.bp, k, norm(z || '')); });
  ch.toString('utf8').split('\n').forEach(l => { const [k, , z] = l.split(','); if (k && k[0] !== '#') add(X.ch, k, norm(z || '')); });
  py.toString('utf8').split('\n').forEach(l => { const m = l.match(/^U\+([0-9A-F]+):\s*([^#]+?)\s*#/); if (m) add(X.py, String.fromCodePoint(parseInt(m[1], 16)), m[2]); });
  if (Object.keys(X.moe).length < 1e5) throw Error('辭典內容不完整');
  fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(IDX + '.tmp', JSON.stringify(X)); fs.renameSync(IDX + '.tmp', IDX); return X;
}
/** 遊戲的注音表:順序和 index.html 一樣 */
function game() {
  const z = vm.createContext({ Math, console });
  vm.runInContext(rd('zhuyin.js') + `;const Zmap={};{let cur=null;for(const ch of ZSTR){const c=ch.codePointAt(0);if((c>=0x3100&&c<=0x312f)||'ˊˇˋ˙'.includes(ch)){if(cur)Zmap[cur]+=ch;}else{cur=ch;Zmap[cur]='';}}}this.Zmap=Zmap;`, z);      // 和 game.js 開頭一樣
  for (const f of ['zhuyin2.js', 'zhuyin3.js', 'zhuyin4.js']) vm.runInContext(rd(f), z);
  return { Zmap: z.Zmap, read: w => vm.runInContext(`(w=>{const o=zctx(w);return Array.from(w).map((c,i)=>o[i]||Zmap[c]||'?').join(' ')})`, z)(w) };
}
const HAN = /\p{Script=Han}/u;

viaProxy(ME);
let X; try { X = !fresh && fs.existsSync(IDX) ? JSON.parse(fs.readFileSync(IDX, 'utf8')) : await build(); } catch (e) { console.log('✗ 注音資料下載或讀取失敗:' + e.message); process.exit(1); }
const G = game(), of = (o, k) => (Object.hasOwn(o, k) ? o[k] : []).join('/');
const line = c => [['教育部', of(X.moe, c)], ['小麥', of(X.bp, c)], ['新酷音', of(X.ch, c)], ['拼音', of(X.py, c)]].filter(x => x[1]).map(x => x.join(' ')).join('|') || '四份資料都沒有,要找地方政府、維基百科或請使用者確認';
for (const w of words) {
  console.log(`${w}  遊戲:${G.read(w)}`);
  const m = of(X.moe, w); if ([...w].length === 1) console.log('  ' + line(w)); else { if (m) console.log('  教育部 ' + m); else { console.log('  辭典沒有這個詞,逐字:'); for (const c of w) if (HAN.test(c)) console.log(`  ${c} ${line(c)}`); } }
}
if (arg.includes('--missing')) {
  // 㐀 只出現在「所有中文字」的範圍寫法裡,不是給玩家看的字
  const js = [...rd('index.html').matchAll(/<script[^>]*src="([^"?]+\.js)/g)].map(m => m[1]).filter(f => !/^vendor|^zhuyin|artindex|emolist|sceneart_map/.test(f)), miss = new Map();
  for (const f of js) for (const c of rd(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[\s;,{}()\]])\/\/.*$/gm, '$1')) if (HAN.test(c) && c !== '㐀' && !G.Zmap[c]) miss.set(c, (miss.get(c) || new Set()).add(f));
  console.log(miss.size ? `缺 ${miss.size} 個字的注音:` : `✓ ${js.length} 支遊戲檔的字都有注音`);
  for (const [c, f] of miss) console.log(`${c} ${line(c)}  (${[...f].slice(0, 3).join('、')})`);
  process.exitCode = miss.size ? 1 : 0;
}
