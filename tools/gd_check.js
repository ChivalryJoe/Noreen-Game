// 守護家園 關卡自動驗證。用法:
//   node tools/gd_check.js          全部關卡
//   node tools/gd_check.js 2 -v     只看第 2 關,多印每一種起手塔的結果
//   node tools/gd_check.js 6 -s     另外列出 48 種最後的特化(12 種塔 × 4)單獨帶過不過得了(只供參考)
//   node tools/gd_check.js -q       只跑不蓋塔和起手塔兩項(比較快)
//   node tools/gd_check.js 0        只跑冒險短關
// 每一關要(任何一項不符就算有問題):
//   1. 不蓋塔、不帶英雄一定輸。
//   2. 自動建塔的玩家(GD.bot)只帶兩隻 1 級的鰻,用每一種起手塔各跑一次(套用那種塔的流派特色):第 1 關至少 8 種過得了,
//      大挑戰至少 2 種,其他關至少 4 種。(不要求每種都過:過不了換塔就好。)塔位夠 2 個的關卡,另外要有兩種塔的組合過得了。
//   3. 第 3 顆星的每個條件(star3)都找得到一種過關又做到它的玩法,而且帶的塔不超過那一關的塔位。
//      塔位 = 1 + 前面過了幾關 ÷ 3(照順序玩的話:第 1~3 關 1 個、第 4~6 關 2 個)。
//   4. 同樣的玩法跑兩次,結果完全一樣。
// 英雄另外驗(不分關):5 位英雄的魔法、大絕招都放得出來、有效果;天賦、覺醒全部點滿數值正常;經驗和等級對得上。
// 防治派另外驗(不分關):只帶稻草人和發電機,每一種第 9 級都演化得到;沒電選不了要電的;每座塔最多放 2 個籠子或網子;
//   籠子關住害蟲、時間到算捕捉;籠子被打壞,關著的同伴被救出來;網子擋路;政策用完次數就不能再發布;檢疫站讓剛進來的害蟲停下來。
// 科技樹另外驗(不分關):6 枝 × 5 層 × 2 個、全部 240 顆星;每個效果都有地方用;全部點亮時心、護盾、價錢、塔、英雄、政策、籠子的加成真的有加上去,而且還是過得了。
// 冒險短關另外驗:三種害蟲組合 × 兩張地圖,不蓋塔一定輸、至少 8 種起手塔過得了、第 3 顆星的條件都拿得到。
// 全部關卡另外檢查:注音(關卡文字、塔、反應、害蟲名,以及 guard_ui.js 字串裡的每個字都要有注音)。
const vm = require('vm'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const ctx = vm.createContext({ Math, console });
vm.runInContext(rd('pests.js').match(/const PESTS = \[[\s\S]*?\n\];/)[0], ctx, { filename: 'pests.js' });      // pests.js 其他部分要用到網頁,只取害蟲資料
for (const f of ['guard.js', 'guard_lv.js']) vm.runInContext(rd(f), ctx, { filename: f });
vm.runInContext('this.GD = GD; this.PESTS = PESTS;', ctx);
const GD = ctx.GD, args = process.argv.slice(2), verbose = args.includes('-v'), quick = args.includes('-q'), specs = args.includes('-s');
const pick = new Set(args.filter(a => /^\d+$/.test(a)).map(Number));
const EELS = ['eelA', 'eelB'], K = GD.TOWER_KEYS.filter(k => !GD.TOWERS[k].pol);      // 政策建築不攻擊,不算起手塔
const SPOTS = [[160, 200], [180, 330], [360, 300], [390, 500], [600, 290], [710, 290], [650, 90], [880, 260], [900, 470]], at = (W, i, k) => GD.build(W, ...SPOTS[i], k);      // 單元測試蓋塔的固定位置(田園地圖路旁)
const run = (L, towers, o = {}) => GD.sim(L, Object.assign({ towers, heroes: EELS, pests: ctx.PESTS, mod: towers.length ? GD.SCHOOLS[GD.TOWERS[towers[0]].sc].mod : {} }, o));      // 第一種塔是起手塔:套用它那一派的特色
const tag = r => (r.won ? '過 ' + '⭐'.repeat(1 + r.J.n) : '輸') + ' ❤' + r.hearts + ' 反應' + r.W.reactN + ' 塔' + r.W.maxTowers + ' 加速' + Math.round(r.W.accel);

function zhuyinMissing() {
  const z = vm.createContext({ Math, console }); vm.runInContext(rd('zhuyin.js') + `
const Zmap = {};
(function () { let cur = null; for (const ch of ZSTR) { const c = ch.codePointAt(0); if ((c >= 0x3100 && c <= 0x312f) || 'ˊˇˋ˙'.includes(ch)) { if (cur) Zmap[cur] += ch; } else { cur = ch; Zmap[cur] = ''; } } })();
this.Zmap = Zmap;`, z, { filename: 'zhuyin.js' });      // 和 game.js 開頭的 ZSTR 解析一樣
  for (const f of ['zhuyin2.js', 'zhuyin3.js', 'zhuyin4.js']) vm.runInContext(rd(f), z, { filename: f });
  const txt = [['guard.js', 'guard_ui.js'].map(f => fs.existsSync(path.join(root, f)) ? rd(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '') : '').join('\n')];
  GD.LV.concat([GD.advLevel([ctx.PESTS.find(p => p.td)])]).forEach(L => { txt.push(L.t, L.key, L.hint); L.star3.forEach(c => txt.push(GD.star3txt(c))); });
  txt.push(rd('guard_lv.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, ''));
  ctx.PESTS.filter(p => p.td).forEach(p => txt.push(p.n));
  const miss = new Map(); txt.join('\n').replace(/[㐀-鿿]/g, c => { if (!z.Zmap[c]) miss.set(c, (miss.get(c) || 0) + 1); return c; });
  return [...miss.keys()];
}

let bad = 0; const t0 = Date.now();
GD.LV.forEach((L, k) => {
  const n = k + 1, slots = 1 + Math.floor(k / 3); if (pick.size && !pick.has(n)) return;
  const flags = [], wins = [];
  // 1. 什麼都不做
  const idle = run(L, [], { heroes: [] }); if (idle.won) flags.push('不蓋塔也過了');
  // 2. 每一種起手塔
  const solo = K.map(t => { const r = run(L, [t]); if (r.won) wins.push([[t], r]); if (verbose) console.log('   ', GD.TOWERS[t].n.padEnd(4, ' '), tag(r)); return r.won; });
  const nSolo = solo.filter(Boolean).length, need = n === 1 ? 8 : L.big ? 2 : 4;      // 大挑戰本來就要組合不同的塔
  if (nSolo < need) flags.push(`只有 ${nSolo} 種起手塔過得了(要 ${need} 種)`);
  // 兩種塔的組合(順序輪流蓋)
  if (specs) K.filter(t => GD.SPEC[t].a1).forEach(t => console.log('    ' + GD.TOWERS[t].n + ' ' + ['a1', 'a2', 'b1', 'b2'].map(sp => { const r = run(L, [t], { spec: sp }); return GD.SPEC[t][sp].n + (r.won ? '過' + '⭐'.repeat(1 + r.J.n) : '輸'); }).join('  ')));
  if (quick) { console.log(`第 ${n} 關(塔位 ${slots})起手塔過 ${nSolo}/${K.length}` + (idle.won ? ' ✗ 不蓋塔也過了' : '')); return; }
  const pairs = []; if (slots >= 2) K.forEach((a, i) => K.forEach((b, j) => { if (i !== j) pairs.push([a, b]); }));      // 順序有差:第一種是起手塔(決定流派)
  const pw = pairs.map(p => { const r = run(L, p); if (r.won) wins.push([p, r]); return r.won; }).filter(Boolean).length;
  if (slots >= 2 && !pw) flags.push('兩種塔的組合都過不了');
  // 3. 第 3 顆星的條件:另外試不帶英雄、1.75 倍速、少蓋幾座(塔的種類不超過塔位)
  const extra = [];
  K.map(t => [t]).concat(pairs).forEach(p => { [{ heroes: [] }, { spd: 1.75 }, { spd: 1.5 }, { maxT: 3 }, { maxT: 2 }].forEach(o => { const r = run(L, p, o); if (r.won) extra.push([p, r, o]); }); });
  const all = wins.map(([p, r]) => [p, r, {}]).concat(extra);
  let triples = null;      // 兩種塔找不到,才試三種塔的組合(比較慢;塔位要夠 3 個)
  const tri = () => triples || (triples = slots < 3 ? [] : K.flatMap((a, i) => K.slice(i + 1).flatMap((b, j) => K.slice(i + j + 2).map(c => [a, b, c]))).map(p => [p, run(L, p), {}]).filter(([, r]) => r.won));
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
  console.log(`${flags.length ? '✗' : '✓'} 第 ${n} 關(塔位 ${slots})${L.t.slice(0, 14)}…  起手塔過 ${nSolo}/${K.length}` + (pairs.length ? `、兩塔組合過 ${pw}/${pairs.length}` : '') + `、三星玩法 ${best3} 種` + (flags.length ? '\n    ' + flags.join('\n    ') : ''));
  if (flags.length) bad++;
});
// 英雄
if (!pick.size) {
  const flags = [], L = GD.LV[0], ids = Object.keys(GD.HEROES);
  if (GD.heroLv(0) !== 1 || GD.heroLv(GD.HXP[9]) !== 10 || GD.heroLv(GD.HXP[2] - 1) !== 2) flags.push('經驗和等級對不上');
  [[0, 0, 0, 0], [1, 1, 1, 1]].forEach(tk => ids.forEach(id => {
    const rec = { xp: GD.HXP[9], tal: tk.slice(0, 3), awake: tk[3] }, D = GD.heroStat(id, rec);
    if (![D.hp, D.dmg, D.rng, D.rate, D.mcd, D.big, D.ultK].every(v => Number.isFinite(v) && v > 0)) flags.push(GD.HEROES[id].n + ' 天賦點滿後數值不對');
    if (GD.heroDue(id, rec)) flags.push(GD.HEROES[id].n + ' 天賦都選了還說沒選');
  }));
  if (GD.heroDue('eelA', { xp: GD.HXP[2] }) !== 'tal' || GD.heroDue('eelA', { xp: GD.HXP[9], tal: [0, 0, 0] }) !== 'awake') flags.push('沒有提醒該選天賦、覺醒');
  ['bare', 'max'].forEach(mode => {
    const rec = mode === 'max' ? Object.fromEntries(ids.map(id => [id, { xp: GD.HXP[9], tal: [1, 0, 1], awake: 1 }])) : {};
    const W = GD.init(L, { heroes: ids, heroRec: rec, pests: ctx.PESTS }); W.hearts = 4;
    for (let i = 0; i < 4; i++) { GD.spawn(W, i % 2 ? 'armyworm' : 'giantsnail', 0); const p = W.pests[W.pests.length - 1]; p.d = 300 + i * 25; [p.x, p.y] = GD.at(W.routes[0], p.d); }
    W.heroes.forEach(h => { const p = W.pests[0]; h.x = h.rx = p.x + 20; h.y = h.ry = p.y; });
    const hp0 = W.pests.map(p => p.hp).reduce((a, b) => a + b);
    W.heroes.forEach(h => { if (!GD.magic(W, h, W.pests[0].x, W.pests[0].y)) flags.push(h.D.n + ' 放不出魔法'); if (GD.magic(W, h, 0, 0)) flags.push(h.D.n + ' 魔法沒有冷卻'); });
    if (W.hearts !== 4.2) flags.push('醫療魔法沒有讓家回 0.2 顆心(' + W.hearts + ')');
    if (GD.ult(W, W.heroes[0], 0, 0)) flags.push('能量不夠也放得出大絕招');
    W.heroes.forEach(h => { h.en = 100; if (!GD.ult(W, h, W.pests[0].x, W.pests[0].y)) flags.push(h.D.n + ' 放不出大絕招'); });
    const walls = W.objs.filter(o => o.wall).length; if (walls !== 3) flags.push('整片花園沒有冒出 3 隻花園鰻(' + walls + ')');
    for (let i = 0; i < 60 * 10; i++) GD.step(W);
    if (W.objs.some(o => o.wall)) flags.push('整片花園 8 秒後沒有縮回去');
    if (W.heroes.some(h => !Number.isFinite(h.hp)) || W.pests.some(p => !Number.isFinite(p.hp))) flags.push('放完魔法、大絕招後數值壞掉(' + mode + ')');
    if (W.pests.length === 4 && W.pests.map(p => p.hp).reduce((a, b) => a + b) >= hp0) flags.push('魔法、大絕招都沒有打到害蟲');
  });
  { const W = GD.init(L, { heroes: ['eelA'], care: { eelA: 1 }, pests: ctx.PESTS }), W2 = GD.init(L, { heroes: ['eelA'], pests: ctx.PESTS }), W3 = GD.init(L, { heroes: ['eelA'], pests: ctx.PESTS, mod: GD.SCHOOLS.magic.mod });
    [W, W2, W3].forEach(w => { GD.spawn(w, 'armyworm', 0); w.pests[0].hp = 0; GD.step(w); });
    if (!(W.heroes[0].en > W2.heroes[0].en && W3.heroes[0].en > W2.heroes[0].en)) flags.push('照顧加成或奇幻派沒有讓大絕招充得快'); }
  { const W = GD.init(L, { heroes: ['eelB', 'eelA'], pests: ctx.PESTS }), [b, a] = W.heroes; a.x = b.x + 180; a.y = b.y; a.hp = 10; GD.magic(W, b, b.x, b.y);
    if (!(a.hp > 10)) flags.push('醫療魔法沒有補到 180 像素外的英雄'); }
  { const W = GD.init(L, { pests: ctx.PESTS, mod: GD.SCHOOLS.phys.mod }), g0 = W.gold; GD.spawn(W, 'armyworm', 0); const p = W.pests[0]; GD.hit(W, p, 0, 'water', null); GD.hit(W, p, 0, 'cold', null);
    if (W.gold !== g0 + 15) flags.push('理化派第一次發生反應沒有多給 🏅15'); }
  console.log(`${flags.length ? '✗' : '✓'} 英雄:${ids.length} 位的魔法、大絕招、天賦、覺醒` + (flags.length ? '\n    ' + flags.join('\n    ') : ''));
  if (flags.length) bad++;
}
// 重力塔:會飛的被拉到地上、小黑洞往中間拉、傳送門把走最遠的傳回去
if (!pick.size) {
  const flags = [], L = GD.LV[0], mk = () => { const W = GD.init(L, { pests: ctx.PESTS, towers: ['grav'] }); W.gold = 1e6; return W; };
  const put = (W, d) => { GD.spawn(W, 'armyworm', 0); const p = W.pests[W.pests.length - 1]; p.d = d; [p.x, p.y] = GD.at(W.routes[0], d); return p; };
  { const W = mk(), p = put(W, 300); p.P = Object.assign({}, p.P, { td: Object.assign({}, p.P.td, { fly: 1 }) });      // 假的會飛害蟲
    if (!GD.fly(p)) flags.push('假的會飛害蟲不會飛');
    GD.hit(W, p, 0, 'grav', null); if (GD.fly(p)) flags.push('重力沒有把會飛的拉到地上'); }
  { const W = mk(), [x, y] = GD.at(W.routes[0], 400); W.zones.push({ k: 'hole', x, y, r: 50, t: 3, t0: 3 }); const p = put(W, 440);
    for (let i = 0; i < 30; i++) GD.step(W); if (!(p.d < 440)) flags.push('小黑洞沒有把害蟲往中間拉(' + Math.round(p.d) + ')'); }
  { const W = mk(), t = at(W, 2, 'grav'); GD.upgrade(W, t); GD.upgrade(W, t, 'b');
    const R = W.routes[0]; let d0 = 0; for (let d = 0; d < R.len; d += 5) { const [x, y] = GD.at(R, d); if (Math.hypot(x - t.x, y - t.y) < t.stat.rng - 10) d0 = d; }
    const p = put(W, d0); t.cd = 0; for (let i = 0; i < 5; i++) GD.step(W);
    if (t.p1 !== 'b' || !(p.d < d0 - 50)) flags.push('傳送門沒有把害蟲傳回後面(' + t.p1 + ' ' + d0 + ' → ' + Math.round(p.d) + ')'); }
  console.log(`${flags.length ? '✗' : '✓'} 重力塔:拉到地上、黑洞、傳送門` + (flags.length ? '\n    ' + flags.join('\n    ') : ''));
  if (flags.length) bad++;
}
// 防治派
if (!pick.size) {
  const flags = [], L = GD.LV[0], mk = () => { const W = GD.init(L, { pests: ctx.PESTS }); W.gold = 1e6; return W; };
  const spotNear = (W, x, y, r) => SPOTS.findIndex(([sx, sy]) => GD.canBuild(W, sx, sy) && Math.hypot(sx - x, sy - y) <= r);
  const grow = (W, t, path) => { for (let lv = t.lv; lv < 9; lv++) { const P = GD.picks(t); if (!GD.upgrade(W, t, P ? path[[2, 5, 8].indexOf(t.lv)] : undefined)) return false; } return true; };
  const forms = new Set();
  Object.entries(GD.EVO9).forEach(([p2, ends]) => ends.forEach(p3 => {
    const W = mk(), gen = at(W, 0, 'gen'), t = at(W, spotNear(W, gen.x, gen.y, gen.D.rng), 'scare');
    if (!t || !grow(W, t, [p2[0], p2, p3]) || t.p3 !== p3) flags.push('演化不到 ' + GD.SPEC.scare[p3].n + '(' + GD.SPEC.scare[p2].n + ' 那條)');
    else forms.add(p3);
    if (GD.SPEC.scare[p3].power) { const W2 = mk(), t2 = at(W2, 0, 'scare'); grow(W2, t2, [p2[0], p2, 'x']); if (GD.upgrade(W2, t2, p3)) flags.push('沒電也選得到 ' + GD.SPEC.scare[p3].n); }
  }));
  const nForms = 1 + 3 + 6 + forms.size;
  { // 籠子:最多 2 個、關住、送走、被打壞救出同伴
    const W = mk(), t = at(W, 0, 'scare'); GD.upgrade(W, t); GD.upgrade(W, t, 'c');
    const mine = () => W.objs.filter(o => o.tid === t.id);
    if (mine().length !== 2) flags.push('竹編籠一開始沒有自動放 2 個(' + mine().length + ')');
    const o = mine()[0], R = W.routes[o.ri]; GD.place(W, t, ...GD.at(R, Math.max(0, o.d - 30))); if (mine().length !== 2) flags.push('同一座塔放了超過 2 個');
    W.objs = W.objs.filter(q => q === o);      // 只留一個籠子,另一個不要把後面的害蟲先關起來
    t.pause = 1e9;      // 塔先不要打,只看籠子
    GD.spawn(W, 'giantsnail', o.ri); const a = W.pests[W.pests.length - 1]; a.d = o.d - 5; [a.x, a.y] = GD.at(R, a.d); GD.step(W);
    if (a.trap !== o) flags.push('籠子沒有關住走進來的害蟲');
    GD.spawn(W, 'armyworm', o.ri); const b = W.pests[W.pests.length - 1]; b.d = o.d - 28; [b.x, b.y] = GD.at(R, b.d); o.hp = 1;
    for (let i = 0; i < 600 && o.rest <= 0; i++) GD.step(W);
    if (o.rest <= 0) flags.push('害蟲沒有攻擊關著同伴的籠子'); else if (a.trap || a.gone) flags.push('籠子壞了,同伴沒有被救出來');
    if (!GD.repair(W, o) || o.hp !== o.max) flags.push('籠子修不好');
    const W2 = mk(), t2 = at(W2, 0, 'scare'); GD.upgrade(W2, t2); GD.upgrade(W2, t2, 'c'); t2.pause = 1e9; const o2 = W2.objs[0], R2 = W2.routes[o2.ri];
    GD.spawn(W2, 'armyworm', o2.ri); const c = W2.pests[0]; c.d = o2.d - 5; [c.x, c.y] = GD.at(R2, c.d); const g0 = W2.cap.insect;
    for (let i = 0; i < 60 * 8 && W2.pests.length; i++) GD.step(W2);
    if (W2.cap.insect !== g0 + 1) flags.push('關在籠子裡的害蟲時間到沒有被送走');
  }
  { // 網子擋路
    const W = mk(), t = at(W, 0, 'scare'); for (let i = 0; i < 5; i++) GD.upgrade(W, t, GD.picks(t) ? (t.lv === 2 ? 'r' : 'r2') : undefined);
    const o = W.objs.find(q => q.tid === t.id); t.pause = 1e9;
    if (!o || o.k !== 'net') flags.push('防蟲網沒有放到路上');
    else { GD.spawn(W, 'giantsnail', o.ri); const p = W.pests[0]; p.d = o.d - 80; for (let i = 0; i < 60 * 6; i++) GD.step(W); if (p.d > o.d) flags.push('網子沒有擋住害蟲'); }
  }
  { // 政策
    const W = mk(), gen = at(W, 0, 'gen'), q = at(W, 1, 'quar');
    if (!GD.act(W, gen) || GD.act(W, gen)) flags.push('發電機「全力供電」不是一關 1 次');
    if (!GD.act(W, q) || !GD.act(W, q) || GD.act(W, q)) flags.push('檢疫站不是一關 2 次');
    GD.spawn(W, 'armyworm', 0); if (W.pests[0].st.check !== 3) flags.push('檢疫站發布時,剛進來的害蟲沒有停下來');
  }
  console.log(`${flags.length ? '✗' : '✓'} 防治派:稻草人演化 ${nForms} 種樣子(第 9 級 ${forms.size} 種)` + (flags.length ? '\n    ' + flags.join('\n    ') : ''));
  if (flags.length) bad++;
}
// 科技樹
if (!pick.size) {
  const flags = [], ids = Object.keys(GD.TECH).flatMap(b => GD.TECH[b].t.flatMap((r, i) => r.map((_, k) => b + '.' + i + '.' + k)));
  if (ids.length !== 60 || ids.reduce((a, id) => a + GD.techCost(id), 0) !== 240) flags.push('科技樹不是 6 枝 × 5 層 × 2 個、共 240 顆星');
  const USED = /^((dmg|rng|rate|dur|cost)\.(phys|eco|magic|ctl|all)|rx|rxGold|gold|natural|ctrl|xp|ult|hhp|hdmg|hspd|hrest|hmcd|en0|gold0|gold0p|hearts|shield|sell|pol|objhp|capT)$/;      // GD.init、GD.tstat、GD.cost 認得的效果
  ids.forEach(id => { const N = GD.techNode(id); if (!N || !N.n || !N.d) flags.push(id + ' 少了名字或說明'); else Object.keys(N.fx).forEach(k => { if (!USED.test(k)) flags.push(id + ' 的效果 ' + k + ' 沒有地方用'); }); });
  if (GD.techCan([], 'phys.1.0') || !GD.techCan(['phys.0.1'], 'phys.1.0') || GD.techCan(['eco.0.0'], 'phys.1.0')) flags.push('上一層沒點亮也能點下一層');
  const tk = GD.techFx(ids), L = GD.LV[0], mk = t => { const W = GD.init(L, { pests: ctx.PESTS, heroes: EELS, tk: t }); return W; }, W0 = mk({}), W1 = mk(tk);
  if (W1.maxHearts !== W0.maxHearts + 1 || W1.shield !== W0.shield + 1 || W1.gold !== W0.gold + 50) flags.push('家的心、護盾、開場除害獎勵沒加上去');
  if (!(GD.cost(W1, 'water', 1) < GD.cost(W0, 'water', 1))) flags.push('蓋塔沒有變便宜');
  if (W1.heroes[0].en !== 30 || !(W1.heroes[0].D.hp > W0.heroes[0].D.hp) || !(W1.heroes[0].D.mcd < W0.heroes[0].D.mcd)) flags.push('英雄的開場能量、力氣、魔法冷卻沒加上去');
  if (!(W1.mod.rx > W0.mod.rx && W1.mod.natural > W0.mod.natural && W1.mod.gold > W0.mod.gold)) flags.push('反應、天敵、除害獎勵的加成沒加上去');
  W0.gold = W1.gold = 1e6;
  const a = at(W0, 0, 'water'), b = at(W1, 0, 'water');
  if (!(b.stat.dmg > a.stat.dmg && b.stat.rng > a.stat.rng && b.stat.rate < a.stat.rate && b.stat.dur > a.stat.dur)) flags.push('理化派的塔攻擊、範圍、速度、狀態時間沒加上去');
  if (!(GD.sellVal(W1, Object.assign({}, b, { paid: 100 })) > GD.sellVal(W0, Object.assign({}, a, { paid: 100 })))) flags.push('賣塔沒有多拿');      // 點了科技樹塔也變便宜,用同樣的價錢比
  if (at(W1, 1, 'gen').uses !== at(W0, 1, 'gen').uses + 1) flags.push('政策沒有多 1 次');
  const cage = W => { const t = at(W, 2, 'scare'); GD.upgrade(W, t); GD.upgrade(W, t, 'c'); return t.stat.place; }, c0 = cage(W0), c1 = cage(W1);
  if (!(c1[1] > c0[1] && c1[3] < c0[3])) flags.push('籠子的力氣、送走的時間沒加上去');
  const r0 = run(L, ['water']), r1 = run(L, ['water'], { tk });
  if (!r1.won || r1.hearts < r0.hearts || !Number.isFinite(r1.W.gold)) flags.push('全部點亮以後反而過不了');
  console.log(`${flags.length ? '✗' : '✓'} 科技樹:${ids.length} 個、全部 ${ids.reduce((x, id) => x + GD.techCost(id), 0)} 顆星` + (flags.length ? '\n    ' + flags.join('\n    ') : ''));
  if (flags.length) bad++;
}
// 冒險短關
if (!pick.size || pick.has(0)) {
  const flags = [], P = id => ctx.PESTS.find(p => p.id === id), res = [];
  [['giantsnail', 'armyworm'], ['giantsnail'], ['armyworm']].forEach(ids => [0, 1].forEach(k => {
    const L = GD.advLevel(ids.map(P), k), nm = ids.map(id => P(id).n).join('+') + '·' + GD.MAPS[L.map].n;
    if (run(L, [], { heroes: [] }).won) flags.push(nm + ':不蓋塔也過了');
    const all = []; K.forEach(t => [{}, { heroes: [] }, { spd: 1.75 }].forEach(o => { const r = run(L, [t], o); if (r.won) all.push([t, r, o]); }));
    const n = all.filter(([, , o]) => !o.heroes && !o.spd).length; res.push(n);
    if (n < 8) flags.push(nm + ':起手塔只有 ' + n + ' 種過得了');
    L.star3.forEach(c => { if (!all.some(([, r, o]) => GD.star3ok(r.W, c, o.heroes ? 0 : 2))) flags.push(nm + ':拿不到 ' + GD.star3txt(c)); });
    if (verbose) console.log('    ' + nm + ' 起手塔過 ' + n + '/' + K.length);
  }));
  console.log(`${flags.length ? '✗' : '✓'} 冒險短關:6 種組合,起手塔過 ${Math.min(...res)}~${Math.max(...res)}/${K.length}` + (flags.length ? '\n    ' + flags.join('\n    ') : ''));
  if (flags.length) bad++;
}
const zm = zhuyinMissing(); if (zm.length) { bad++; console.log('✗ 注音缺字(補進 zhuyin4.js):' + zm.join('')); }
console.log(`有問題 ${bad} 項;注音${zm.length ? '缺 ' + zm.length + ' 字 ✗' : ' ✓'};耗時 ${((Date.now() - t0) / 1000).toFixed(1)} 秒`);
process.exitCode = bad ? 1 : 0;
