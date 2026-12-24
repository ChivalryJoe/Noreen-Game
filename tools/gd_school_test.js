// 守護家園 流派規則測試:預設值是中性的、每條規則真的有效、六維輪廓只有一個來源、座數和強度的關係;node tools/gd_school_test.js(約 20 秒;加 -q 不跑實戰)
// -r 只量理化派比其他三派強幾倍(5 關 × 4 派同時跑,約 3 分鐘);超過 RMAX 就 ✗
const vm = require('vm'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const ctx = vm.createContext({ Math, console }); vm.runInContext(rd('pests.js').match(/const PESTS = \[[\s\S]*?\r?\n\];/)[0], ctx);
for (const f of ['guard.js', 'guard_trait.js', 'guard_tech.js', 'guard_fx.js', 'guard_content.js', 'guard_bal.js', 'guard_auto.js', 'guard_lv.js', 'guard_data.js', 'tools/guard_view.js']) vm.runInContext(rd(f), ctx, { filename: f });
vm.runInContext('this.GD=GD;this.PESTS=PESTS;this.GV=GV', ctx); const { GD, PESTS, GV } = ctx; let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } }, near = (a, b) => Math.abs(a - b) < .01;
const L0 = GD.LV[5], mk = (mod, o = {}) => { const W = GD.init(L0, Object.assign({ pests: PESTS, mod }, o)); W.gold = 1e6; return W; }, M = s => GD.SCHOOLS[s].mod, SC = Object.keys(GD.SCHOOLS);
const fill = (W, k, n) => { for (let i = 0; i < n; i++) { const at = GD.autoSpot(W, k); if (!at || !GD.build(W, at.x, at.y, k, at.fp[2] !== GD.fpOf(GD.TOWERS[k])[0])) return i; } return n; };
const pest = W => { GD.spawn(W, 'armyworm', 0); const p = W.pests[W.pests.length - 1]; p.hp = p.max = 1e6; return p; };
const TE = { phys: ['heat', 'elec', 'water', 'quake', 'wind', 'cold'], eco: ['natural', 'bat', 'thorn', 'light', 'habitat', 'herb'], magic: ['poison', 'dark', 'music', 'rock', 'grav', 'sleep'], ctl: ['sonar', 'magnet', 'dust', 'medic', 'vacuum', 'monitor'] };
// -r:害蟲前進力乘幾倍還過得了(最多試到 20 倍,誤差約 2%),理化派 ÷ 其他三派的平均;關卡固定這 5 關,不要為了過關換掉
const RMAX = 2, RLV = ['n24', 'n30', 'h18', 'h24', 'h30'], ri = process.argv.indexOf('-r');
if (ri > 0 && process.argv[ri + 2]) {      // 子程式:量一關一派
  const [lv, s] = process.argv.slice(ri + 1), L = (lv[0] === 'h' ? GD.LVH : GD.LV)[lv.slice(1) - 1], win = k => GD.sim(Object.assign({}, L, { hpK: L.hpK * k }), { pests: PESTS, towers: TE[s], heroes: ['eelA', 'eelB'], maxT: 14, mod: M(s) }).won;
  let k = .3; while (k < 20 && win(k * 1.12)) k *= 1.12; for (let j = .056; j > .01; j /= 2) if (win(k * (1 + j))) k *= 1 + j; console.log(k); return;
}
if (ri > 0) {
  const jobs = RLV.flatMap(l => SC.map(s => [l, s])), R = {}, next = () => { const j = jobs.shift(); if (j) require('child_process').execFile(process.execPath, [__filename, '-r', ...j], (e, out) => { if (e) throw e; R[j] = +out; next(); if (Object.keys(R).length === RLV.length * SC.length) done(); }); };
  const done = () => { const rs = RLV.map(l => { const r = R[[l, 'phys']] * 3 / (R[[l, 'eco']] + R[[l, 'magic']] + R[[l, 'ctl']]); console.log(l, SC.map(s => GD.SCHOOLS[s].n + ' ' + R[[l, s]].toFixed(2)).join('、'), '→ 理化派 ' + r.toFixed(2) + ' 倍'); return r; }), a = rs.reduce((x, y) => x + y) / rs.length; console.log((a <= RMAX ? '✓' : '✗') + ' 平均 ' + a.toFixed(2) + ' 倍(上限 ' + RMAX + ')'); process.exitCode = a <= RMAX ? 0 : 1; };
  for (let i = 0; i < require('os').cpus().length; i++) next(); return;
}
{ // 預設值中性:沒有 mod、舊編輯器暫存的 mod(沒有新欄位)都和以前一樣
  const W = mk(undefined), p = pest(W), src = { k: 'water', stat: {}, D: {} }; ok(!GD.full(W, 'water') && GD.fieldMax(W) === 2, '預設有上限'); ok(GD.schoolHit(W, p, 'water', src) === 1 && GD.schoolHit(W, p, 'cold', src) === 1, '預設會改傷害');
  ok(GD.cost(W, 'water', 1) === GD.TOWERS.water.cost[0] && GD.cost(W, 'water', 2) === GD.TOWERS.water.cost[1], '預設會改價錢'); fill(W, 'water', 3); GD.step(W); ok(W.towers.every(t => t.dm === 1 && t.sk === 1), '預設會改塔的倍數'); ok(SC.every(s => Object.keys(M(s)).every(k => k in GD.MOD0)), 'mod 有不認得的欄位');
}
{ // 價錢:蓋和升級分開算
  const W = mk(M('eco')), c = GD.TOWERS.thorn.cost; ok(GD.cost(W, 'thorn', 1) === Math.round(c[0] * M('eco').build) && GD.cost(W, 'thorn', 2) === Math.round(c[1] * M('eco').up), '生態派的價錢');
}
{ // 座位:滿了不能蓋、錢不會少;政策建築不算;賣掉就空出來;合體空出一個
  for (const s of SC.filter(s => M(s).seats)) { const W = mk(M(s)), n = fill(W, 'light', 30); ok(n === M(s).seats && GD.full(W, 'light'), s + ' 蓋了 ' + n); const at = GD.autoSpot(W, 'light'), g = W.gold; ok(!GD.build(W, at.x, at.y, 'light') && W.gold === g, s + ' 滿了還能蓋'); ok(fill(W, 'gen', 1) === 1 && GD.seatsUsed(W) === n, '政策建築佔了座位'); GD.sell(W, W.towers[0]); ok(!GD.full(W, 'light') && fill(W, 'light', 1) === 1, '賣掉沒有空出來'); }
  const W = mk(M('magic'), { tk: { merge: 1 } }), key = Object.keys(GD.MERGE)[0], [[a, ia], [b, ib]] = GD.MERGE[key].from; W.tk[GD.MERGE[key].tech] = 1; fill(W, a, 1); fill(W, b, 1); const [x, y] = W.towers; [[x, ia, a], [y, ib, b]].forEach(([t, i, k]) => { t.lv = 6; t.specPath = (i || []).length ? GD.pathsTo(k, i[0])[0] : []; }); y.x = x.x + 60; y.y = x.y;
  const n = GD.seatsUsed(W), r = GD.merge(W, x, key); ok(r && GD.seatsUsed(W) === n - 1, '合體沒有空出座位 ' + (r ? '' : GD.merges(W, x).map(m => m.why)));
}
{ // 奇幻 focus:空位越多越強,滿了就沒有;英雄也吃得到。生態 herd:旁邊的塔、上限
  const m = M('magic'), W = mk(m, { heroes: ['eelA'] }); fill(W, 'dark', 1); GD.step(W); ok(near(W.towers[0].dm, m.base * (1 + m.focus * (m.seats - 1))) && near(W.towers[0].sk, 1 + m.focus * (m.seats - 1)), '空位加成 ' + W.towers[0].dm); ok(W.heroes[0].dm > 1.3, '英雄沒有空位加成'); fill(W, 'dark', 9); ok(GD.focusK(m, GD.seatsUsed(W)) === 1, '滿座還有加成');
  const e = M('eco'), V = mk(e); fill(V, 'thorn', 1); GD.step(V); GD.step(V); const one = V.towers[0].dm; fill(V, 'thorn', 11); GD.step(V); GD.step(V); const t = V.towers.slice().sort((a, b) => b.herdN - a.herdN)[0]; ok(near(one, e.base) && t.herdN > 2 && near(t.dm, e.base * GD.herdK(e, t.herdN)), '群落加成 ' + [one, t.herdN, t.dm]); ok(GD.herdK(e, 99) === GD.herdK(e, e.herd[1]), '群落沒有上限');
}
{ // 理化 swap:換元素才有、同一種沒有、太久沒有。防治 stack:狀態越多越痛、有上限;機關多一個
  const m = M('phys'), W = mk(m), p = pest(W), S = k => ({ k, stat: {}, D: {} }); ok(GD.schoolHit(W, p, 'water', S('water')) === 1 && near(GD.schoolHit(W, p, 'cold', S('cold')), 1 + m.swap) && GD.schoolHit(W, p, 'cold', S('cold')) === 1, '換元素'); W.t += GD.SWAP_T + 1; ok(GD.schoolHit(W, p, 'heat', S('heat')) === 1, '太久還算換元素');
  const c = M('ctl'), V = mk(c), q = pest(V), h = () => GD.schoolHit(V, q, null, S('dust')); ok(h() === 1, '沒有狀態也加'); q.st.wet = q.st.fear = 1; ok(near(h(), 1 + 2 * c.stack[0]), '兩種狀態 ' + h()); ['cold', 'weak', 'root', 'acid', 'shock'].forEach(k => { q.st[k] = 1; }); ok(near(h(), 1 + c.stack[1] * c.stack[0]), '狀態沒有上限'); ok(GD.fieldMax(V) === 3, '機關沒有多一個');
}
{ // 理化 over:8 座以內不扣,只算理化派的塔,每多一座少 5%,最多少 40%
  const m = M('phys'), W = mk(m), dm = () => { GD.step(W); return W.towers[0].dm / m.base; }; fill(W, 'cold', 8); ok(near(dm(), 1), '8 座就變弱 ' + dm()); fill(W, 'thorn', 3); ok(GD.physN(W) === 8 && near(dm(), 1), '別派的塔也算進去'); fill(W, 'cold', 2); ok(GD.physN(W) === 10 && near(dm(), .9), '10 座 ' + dm()); ok(GD.overK(m, 99) === 1 - m.over[2], '遞減沒有下限'); ok(GD.overK(M('eco'), 99) === 1, '別派也遞減');
}
{ // 六維輪廓:在刻度裡、四派分得開;圖和說明文字是同一份資料
  const b = GD.balance(), A = b.schools.map(s => s.ax), html = GV.schools(b); GD.AXES.forEach(a => A.forEach((x, i) => ok(x[a.k] >= 0 && x[a.k] <= a.max, SC[i] + ' ' + a.n + ' 超出刻度 ' + x[a.k])));
  const n = A.map(x => x.n).sort((x, y) => x - y); ok(n.every((v, i) => !i || v >= n[i - 1] * 1.4), '四派的塔數太接近 ' + n); ok(A.filter(x => x.n === n[3]).length === 1, '塔數不只一派最高');
  b.schools.forEach(s => ok(html.includes(GD.AXES.map(a => a.n + ' ' + a.f(s.ax[a.k])).join('、')), s.sc + ' 的說明文字和圖不一樣')); ok(!/對空|單體|群攻|治療/.test(html), '說明文字還有不在軸上的項目');
  console.log(b.schools.map(s => GD.SCHOOLS[s.sc].n + ':' + GD.AXES.map(a => a.n + ' ' + a.f(s.ax[a.k])).join('、')).join('\n'));
}
if (!process.argv.includes('-q')) { // 實戰:自動玩家打普通第 30 關(前進力 ×1.5)。生態派多蓋才過得了;奇幻、防治不會超過座位
  const go = (s, k, maxT) => GD.sim(Object.assign({}, GD.LV[29], { hpK: GD.LV[29].hpK * k }), { pests: PESTS, towers: TE[s], heroes: ['eelA', 'eelB'], maxT, mod: M(s) }), a = go('eco', 1.5, 6), b = go('eco', 1.5, 20), m = go('magic', 1), c = go('ctl', 1);
  ok(!a.won && b.won, '生態派:6 座 ' + a.won + '、20 座 ' + b.won); ok(m.won && m.W.maxTowers === M('magic').seats, '奇幻派 ' + m.won + ' ' + m.W.maxTowers); ok(c.won && c.W.maxTowers === M('ctl').seats, '防治派 ' + c.won + ' ' + c.W.maxTowers);
  console.log(`實戰:生態 6 座${a.won ? '過' : '輸'}、20 座${b.won ? '過' : '輸'};奇幻 ${m.W.maxTowers} 座、防治 ${c.W.maxTowers} 座都過`);
}
console.log(bad ? '有問題 ' + bad + ' 項' : 'ALL OK'); process.exitCode = bad ? 1 : 0;
