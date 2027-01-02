// 列出還沒有全彩圖的朋友和明信片,依優先順序排,產生下一批畫圖清單。
//   node tools/art_todo.mjs                      統計 + 前 20 個
//   node tools/art_todo.mjs --csv 11             寫 handoff_for_friend/items_batch11.csv(特徵和來源待查證;已存在就不覆蓋)
//   node tools/art_todo.mjs --csv 11 --out 資料夾  寫到別的地方(試跑用)
// 遊戲資料:用 playwright 開 index.html 讀全域變數。派工看 docs/art-pipeline.md。
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const HEAD = ['id', 'kind', '名稱', '學名或地點', '構圖', '辨識特徵（必畫）', '不要畫', '信心', '來源'];      // 和 items_pilot.csv 一樣
const BATCH = 20, TBD = '待查證';

export async function collect(page) {
  await page.goto(pathToFileURL(path.join(ROOT, 'index.html')).href);
  await page.waitForFunction(() => typeof CARD_IMG !== 'undefined' && typeof LOCS !== 'undefined' && typeof FEATS !== 'undefined' && typeof PH !== 'undefined');
  return page.evaluate(() => {
    const opt = (f, d) => { try { return f(); } catch (e) { return d; } };
    const named = new Set([...Object.keys(EATS), ...Object.values(EATS).flatMap(v => [...v]), ...ECODB.ANI.map(a => a.n)]);      // 小遊戲用名字認動物
    const inGame = (id, n) => [PH.AN[id] && '攝影師', opt(() => GD.HEROES[id].friend, false) && '守護家園', named.has(n) && '食物鏈/配對'].filter(Boolean);
    const locs = LOCS.map((l, i) => ({ id: l.id, n: l.n, i, friends: l.friends.length, games: opt(() => FEATS[l.id].g.length, 0), sig: opt(() => !!SIG[l.id] || !!PANO[l.id], false), where: (isJapanLoc(l) ? '日本' : '台灣') + (l.cn || l.city || '') }));
    return {
      friends: Object.entries(FRIENDS).map(([id, f]) => ({ id, n: f.n, done: FRIEND_COLOR.has(id), plant: !!f.plant, locs: LOCS.filter(l => l.friends.includes(id)).length, games: inGame(id, f.n) })),
      cards: locs.concat(Object.values(CARD_LOCS).map(c => { const base = locs.find(l => l.id === c.id.split('~')[0]); return Object.assign({}, base, { id: c.id, n: c.n, extra: true }); })).map(c => Object.assign(c, { done: CARD_IMG.has(c.id) }))
    };
  });
}
// 朋友:出現的景點數 + 每個用到牠的小遊戲 3 分。明信片:景點的朋友數 + 特色小遊戲數×2 + 招牌玩法/全景 5 分;同景點的第 2、3 張分數減半。
export function rank(data) {
  const friends = data.friends.filter(f => !f.done).map(f => ({ kind: 'friend', id: f.id, n: f.n, score: f.locs + 3 * f.games.length, why: `${f.locs} 個景點${f.games.length ? '、' + f.games.join('、') : ''}` }));
  const cards = data.cards.filter(c => !c.done).map(c => ({ kind: 'postcard', id: c.id, n: c.n, where: c.where, order: c.i, score: (c.friends + 2 * c.games + (c.sig ? 5 : 0)) / (c.extra ? 2 : 1), why: `${c.friends} 位朋友、${c.games} 個特色遊戲${c.sig ? '、招牌玩法' : ''}${c.extra ? '(第 2、3 張)' : ''}` }));
  const by = (a, b) => b.score - a.score || (a.order ?? 0) - (b.order ?? 0) || (a.id < b.id ? -1 : 1);
  return { friends: friends.sort(by), cards: cards.sort(by) };
}
// 一批 20 項:朋友和明信片 7:3(和第 1~10 批的 141:61 差不多),哪邊不夠就由另一邊補
export function batch(R, skip = new Set(), size = BATCH) {
  const f = R.friends.filter(x => !skip.has(x.id)), c = R.cards.filter(x => !skip.has(x.id));
  const nc = Math.min(c.length, Math.max(size - f.length, Math.round(size * .3))), nf = Math.min(f.length, size - nc);
  return f.slice(0, nf).concat(c.slice(0, nc));
}
export function csv(items) {
  const cell = v => /[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
  const row = it => [it.id, it.kind, it.n, it.kind === 'friend' ? it.n : `${it.where}・${it.n}`,
    it.kind === 'friend' ? '單一完整個體置中,佔畫面寬或高的 80–90%,四周留白' : '滿版風景;主要地標不要放在右上角郵票區', TBD, TBD, TBD, TBD];
  return '﻿' + [HEAD, ...items.map(row)].map(r => r.map(cell).join(',')).join('\n') + '\n';
}
// 已經發出去的清單裡的 id,下一批不要重複
export function listed(dir) {
  const out = new Set();
  for (const f of fs.existsSync(dir) ? fs.readdirSync(dir) : []) if (/^items_.*\.csv$/.test(f)) for (const line of fs.readFileSync(path.join(dir, f), 'utf8').replace(/^﻿/, '').split(/\r?\n/).slice(1)) if (line) out.add(line.split(',')[0]);
  return out;
}

async function main(argv) {
  const opt = k => { const i = argv.indexOf(k); return i < 0 ? null : argv[i + 1] ?? ''; };
  const no = opt('--csv'), out = path.resolve(opt('--out') || path.join(ROOT, 'handoff_for_friend'));
  if (no !== null && !/^[1-9]\d*$/.test(no)) throw new Error('--csv 後面要接批次號碼,例如 --csv 11');
  const { chromium } = createRequire(import.meta.url)('playwright'), b = await chromium.launch();
  let data; try { data = await collect(await b.newPage()); } finally { await b.close(); }
  const R = rank(data), skip = listed(path.join(ROOT, 'handoff_for_friend')), items = batch(R, skip);
  console.log(`還沒有全彩圖:朋友 ${R.friends.length}/${data.friends.length}、明信片 ${R.cards.length}/${data.cards.length};已列在清單裡的先跳過`);
  console.log(`下一批 ${items.length} 個:`);
  items.forEach((x, i) => console.log(`${String(i + 1).padStart(2)}. ${x.kind === 'friend' ? '朋友  ' : '明信片'} ${x.id.padEnd(22)} ${x.n}  ${x.score} 分(${x.why})`));
  if (no === null) return;
  const file = path.join(out, `items_batch${no.padStart(2, '0')}.csv`);
  fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(file, csv(items), { flag: 'wx' });      // wx:已經有就報錯,不蓋掉查證過的內容
  console.log('寫好了:' + file + '(辨識特徵和來源還要查證)');
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2)).catch(e => { console.error(e.message); process.exitCode = 1; });
