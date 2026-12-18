// 守護家園 關卡自動驗證。用法:
//   node tools/gd_check.js          全部關卡
//   node tools/gd_check.js 2 -v     只看第 2 關,多印每一種起手塔的結果
//   node tools/gd_check.js 6 -s     另外列出 48 種最後的特化(12 種塔 × 4)單獨帶過不過得了(只供參考)
//   node tools/gd_check.js -q       只跑不蓋塔和起手塔兩項(比較快)
// 每一關要(任何一項不符就算有問題):
//   1. 不蓋塔、不帶英雄一定輸。
//   2. 自動建塔的玩家(GD.bot)只帶兩隻鰻,用每一種起手塔各跑一次:第 1 關至少 8 種過得了,大挑戰至少 2 種,其他關至少 4 種。
//      (不要求每種都過:過不了換塔就好。)另外用兩種塔的組合跑一次,要有組合過得了。
//   3. 第 3 顆星的每個條件(star3)都找得到一種過關又做到它的玩法(兩種塔的組合找不到,再試三種塔)。
//   4. 同樣的玩法跑兩次,結果完全一樣。
// 全部關卡另外檢查:注音(關卡文字、塔、反應、害蟲名,以及 guard_ui.js 字串裡的每個字都要有注音)。
const vm = require('vm'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const ctx = vm.createContext({ Math, console });
vm.runInContext(rd('pests.js').match(/const PESTS = \[[\s\S]*?\n\];/)[0], ctx, { filename: 'pests.js' });      // pests.js 其他部分要用到網頁,只取害蟲資料
for (const f of ['guard.js', 'guard_lv.js']) vm.runInContext(rd(f), ctx, { filename: f });
vm.runInContext('this.GD = GD; this.PESTS = PESTS;', ctx);
const GD = ctx.GD, args = process.argv.slice(2), verbose = args.includes('-v'), quick = args.includes('-q'), specs = args.includes('-s');
const pick = new Set(args.filter(a => /^\d+$/.test(a)).map(Number));
const EELS = ['eelA', 'eelB'], K = GD.TOWER_KEYS;
const run = (L, towers, o = {}) => GD.sim(L, Object.assign({ towers, heroes: EELS, pests: ctx.PESTS }, o));
const tag = r => (r.won ? '過 ' + '⭐'.repeat(1 + r.J.n) : '輸') + ' ❤' + r.hearts + ' 反應' + r.W.reactN + ' 塔' + r.W.maxTowers + ' 加速' + Math.round(r.W.accel);

function zhuyinMissing() {
  const z = vm.createContext({ Math, console }); vm.runInContext(rd('zhuyin.js') + `
const Zmap = {};
(function () { let cur = null; for (const ch of ZSTR) { const c = ch.codePointAt(0); if ((c >= 0x3100 && c <= 0x312f) || 'ˊˇˋ˙'.includes(ch)) { if (cur) Zmap[cur] += ch; } else { cur = ch; Zmap[cur] = ''; } } })();
this.Zmap = Zmap;`, z, { filename: 'zhuyin.js' });      // 和 game.js 開頭的 ZSTR 解析一樣
  for (const f of ['zhuyin2.js', 'zhuyin3.js', 'zhuyin4.js']) vm.runInContext(rd(f), z, { filename: f });
  const txt = [['guard.js', 'guard_ui.js'].map(f => fs.existsSync(path.join(root, f)) ? rd(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '') : '').join('\n')];
  GD.LV.forEach(L => { txt.push(L.t, L.key, L.hint); L.star3.forEach(c => txt.push(GD.star3txt(c))); });
  ctx.PESTS.filter(p => p.td).forEach(p => txt.push(p.n));
  const miss = new Map(); txt.join('\n').replace(/[㐀-鿿]/g, c => { if (!z.Zmap[c]) miss.set(c, (miss.get(c) || 0) + 1); return c; });
  return [...miss.keys()];
}

let bad = 0; const t0 = Date.now();
GD.LV.forEach((L, k) => {
  const n = k + 1; if (pick.size && !pick.has(n)) return;
  const flags = [], wins = [];
  // 1. 什麼都不做
  const idle = run(L, [], { heroes: [] }); if (idle.won) flags.push('不蓋塔也過了');
  // 2. 每一種起手塔
  const solo = K.map(t => { const r = run(L, [t]); if (r.won) wins.push([[t], r]); if (verbose) console.log('   ', GD.TOWERS[t].n.padEnd(4, ' '), tag(r)); return r.won; });
  const nSolo = solo.filter(Boolean).length, need = n === 1 ? 8 : L.big ? 2 : 4;      // 大挑戰本來就要組合不同的塔
  if (nSolo < need) flags.push(`只有 ${nSolo} 種起手塔過得了(要 ${need} 種)`);
  // 兩種塔的組合(順序輪流蓋)
  if (specs) K.forEach(t => console.log('    ' + GD.TOWERS[t].n + ' ' + ['a1', 'a2', 'b1', 'b2'].map(sp => { const r = run(L, [t], { spec: sp }); return GD.SPEC[t][sp].n + (r.won ? '過' + '⭐'.repeat(1 + r.J.n) : '輸'); }).join('  ')));
  if (quick) { console.log(`第 ${n} 關 起手塔過 ${nSolo}/12` + (idle.won ? ' ✗ 不蓋塔也過了' : '')); return; }
  const pairs = []; K.forEach((a, i) => K.slice(i + 1).forEach(b => pairs.push([a, b])));
  const pw = pairs.map(p => { const r = run(L, p); if (r.won) wins.push([p, r]); return r.won; }).filter(Boolean).length;
  if (!pw) flags.push('兩種塔的組合都過不了');
  // 3. 第 3 顆星的條件:另外試不帶英雄、1.75 倍速
  const extra = [];
  pairs.forEach(p => { [{ heroes: [] }, { spd: 1.75 }, { spd: 1.5 }, { maxT: 3 }, { maxT: 2 }].forEach(o => { const r = run(L, p, o); if (r.won) extra.push([p, r, o]); }); });
  const all = wins.map(([p, r]) => [p, r, {}]).concat(extra);
  let triples = null;      // 兩種塔找不到,才試三種塔的組合(比較慢)
  const tri = () => triples || (triples = K.flatMap((a, i) => K.slice(i + 1).flatMap((b, j) => K.slice(i + j + 2).map(c => [a, b, c]))).map(p => [p, run(L, p), {}]).filter(([, r]) => r.won));
  L.star3.forEach(c => {
    const ok = ([p, r, o]) => GD.star3ok(r.W, c, o.heroes ? o.heroes.length : 2);
    const hit = all.find(ok) || tri().find(ok);
    if (!hit) flags.push('拿不到:' + GD.star3txt(c));
    else if (verbose) console.log('    ⭐3「' + GD.star3txt(c) + '」例:' + hit[0].map(t => GD.TOWERS[t].n).join('+') + (hit[2].heroes ? ' 不帶英雄' : '') + (hit[2].spd ? ' ' + hit[2].spd + '倍' : ''));
  });
  // 4. 同樣輸入同樣結果
  const a = run(L, ['water', 'cold']), b = run(L, ['water', 'cold']);
  if (a.won !== b.won || a.hearts !== b.hearts || a.W.t !== b.W.t || a.W.reactN !== b.W.reactN) flags.push('同樣的玩法結果不一樣');
  const best3 = all.filter(([, r]) => r.J.n === 2).length;
  console.log(`${flags.length ? '✗' : '✓'} 第 ${n} 關 ${L.t.slice(0, 16)}…  起手塔過 ${nSolo}/12、兩塔組合過 ${pw}/${pairs.length}、三星玩法 ${best3} 種` + (flags.length ? '\n    ' + flags.join('\n    ') : ''));
  if (flags.length) bad++;
});
const zm = zhuyinMissing(); if (zm.length) { bad++; console.log('✗ 注音缺字(補進 zhuyin4.js):' + zm.join('')); }
console.log(`有問題 ${bad} 項;注音${zm.length ? '缺 ' + zm.length + ' 字 ✗' : ' ✓'};耗時 ${((Date.now() - t0) / 1000).toFixed(1)} 秒`);
process.exitCode = bad ? 1 : 0;
