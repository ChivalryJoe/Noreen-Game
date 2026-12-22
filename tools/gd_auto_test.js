// 英雄自動戰鬥(guard_auto.js)單元測試;node tools/gd_auto_test.js(加 -v 印每一關的比較)
const vm = require('vm'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const ctx = vm.createContext({ Math, console });
vm.runInContext(rd('pests.js').match(/const PESTS = \[[\s\S]*?\n\];/)[0], ctx);
for (const f of ['guard.js', 'guard_trait.js', 'guard_tech.js', 'guard_fx.js', 'guard_content.js', 'guard_auto.js', 'guard_lv.js', 'tools/gd_fix.js']) vm.runInContext(rd(f), ctx, { filename: f });
vm.runInContext('this.GD = GD; this.PESTS = PESTS;', ctx);
const FIX = vm.runInContext('FIX', ctx), GD = ctx.GD, A = GD.AUTO; let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const EELS = ['eelA', 'eelB'], ALL = Object.keys(GD.HEROES);
const mk = (heroes = EELS, o = {}) => { const W = GD.init(FIX.LV[0], Object.assign({ pests: ctx.PESTS, heroes }, o)); W.gold = 1e6; W.brk = false; W.wave = FIX.LV[0].waves.length - 1; W.auto = true; return W; };
const put = (W, id, d, o = {}) => { GD.spawn(W, id, 0); const p = W.pests[W.pests.length - 1]; p.d = d; [p.x, p.y] = GD.at(W.routes[0], d); Object.assign(p.st, o.st); if (o.hp) p.hp = p.max = o.hp; if (o.td) p.P = Object.assign({}, p.P, { td: Object.assign({}, p.P.td, o.td) }); return p; };
const at = (h, d, W) => { const [x, y] = GD.at(W.routes[0], d); Object.assign(h, { x, y, rx: x, ry: y }); };
const D = (h, p) => Math.hypot(h.rx - p.x, h.ry - p.y), run = (W, s) => { for (let i = 0; i < s * 60; i++) GD.step(W); };

{ // 沒有寫死:設定表以外的程式碼不能出現任何英雄、塔的代號;每種反應、每位英雄的招式都有設定
  const src = rd('guard_auto.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, ''), logic = src.slice(src.indexOf('\n{\n'));
  const st = mk(); put(st, 'armyworm', 0); ALL.concat(GD.TOWER_KEYS.filter(k => !(k in st.pests[0].st))).forEach(k => ok(!new RegExp("'" + k + "'|\\." + k + '\\b').test(logic.replace(/'tower'|'hero'|'home'/g, '')), '邏輯寫死了 ' + k));
  Object.keys(GD.REACT).forEach(r => ok(r in A.rx, '反應沒有好壞設定:' + r)); ALL.forEach(id => ok(A.skill[id] && A.skill[id].mag && A.skill[id].ult, '英雄沒有招式標籤:' + id));
}
{ // 相性是照真規則試打出來的
  const W = mk(ALL), t = (k, i) => GD.build(W, 60 + i * 60, 30, k), H = id => W.heroes.find(h => h.id === id), T = Object.fromEntries(['water', 'cold', 'heat', 'light', 'sleep', 'dark', 'natural'].map((k, i) => [k, t(k, i)]));
  const s = (id, k) => GD.autoSyn(W, H(id), T[k]);
  put(W, 'armyworm', 100);
  ok(s('eelA', 'water') > 0, '電+濕 導電'); ok(s('eelA', 'light') > 0, '電+光 捕蚊燈'); ok(s('biscuit', 'cold') > 0, '水+冷 結冰'); ok(s('eelB', 'heat') < 0, '黏+熱 膠變軟'); ok(s('dot', 'sleep') < 0, '打醒睡著的'); const I0 = GD.INTERACTIONS; GD.INTERACTIONS = {}; ok(Math.abs(s('dot', 'dark')) < .05, '沒有影響');
  GD.INTERACTIONS = { 'th:dark+dot': { bonus: 'dmg*0.5' }, 'th:natural+dot': { bonus: 'dmg*1.5' } }; ok(s('dot', 'dark') === -1 && s('dot', 'natural') === 1, '編輯器的塔×英雄互動'); GD.INTERACTIONS = I0;
}
{ // 克制、抗性:先打傷害倍率高的
  const W = mk(['dot']), h = W.heroes[0]; at(h, 700, W); const a = put(W, 'armyworm', 690, { td: { spd: 0, atk: 0 } }), b = put(W, 'armyworm', 710, { td: { spd: 0, atk: 0, pDef: 30 } });
  GD.auto(W); ok(h.tgt === a, '沒有選倍率高的目標'); b.P.td.pDef = -10; GD.auto(W); ok(h.tgt === b, '改了防禦沒有換目標');
  h.D.minRng = 40; GD.auto(W); const d = D(h, h.tgt || a); ok(Math.min(D(h, a), D(h, b)) >= 40 || d >= 40, '站進最小射程 ' + d); ok(Math.min(D(h, a), D(h, b)) <= h.D.rng, '站到打不到的地方');
}
{ // 撤退:力氣少的離開咬得到的地方;力氣夠的不跑
  const W = mk(['eelA']), h = W.heroes[0]; at(h, 700, W); const p = put(W, 'giantsnail', 690);
  h.hp = h.D.hp * .2; GD.auto(W); ok(D(h, p) > GD.ENG + 8, '沒力氣還不撤退 ' + D(h, p)); at(h, 700, W); h.hp = h.D.hp; GD.auto(W); ok(D(h, p) <= h.D.rng, '力氣夠卻跑掉 ' + D(h, p));
}
{ // 定身反擊:網住的害蟲會反擊時,遠程英雄站在咬不到的地方
  GD.FRZ.glued = 1; const W = mk(['eelB']), h = W.heroes[0]; at(h, 700, W); const p = put(W, 'giantsnail', 690, { st: { glued: 9 } });
  GD.auto(W); ok(D(h, p) >= GD.ENG + 8 && D(h, p) <= h.D.rng, '遠程英雄站在反擊範圍 ' + D(h, p)); GD.FRZ.glued = 0;
}
{ // 補血:快滿不放;一個很低、或兩個有點低才放;家的心也算
  const W = mk(), [a, b] = W.heroes; at(a, 700, W); at(b, 720, W); put(W, 'giantsnail', 100); const go = () => GD.autoSkill(W, b, 'mag');
  ok(!go(), '滿血也補'); a.hp = a.D.hp * .65; ok(!go(), '一個 65% 就補'); b.hp = b.D.hp * .65; ok(go(), '兩個 65% 沒補'); b.hp = b.D.hp; a.hp = a.D.hp * .4; ok(go(), '一個 40% 沒補');
  at(a, 0, W); ok(!go(), '補不到的也放'); W.hearts = 2; ok(go(), '家剩 2 顆心沒補'); b.mcd = 5; ok(!go(), '冷卻中也放');
}
{ // 補塔(現在還沒有這種招式,用假招式驗):hp 0 是無敵塔,不算;瞄準的範圍補血罩住兩座
  const W = mk(['eelB']), h = W.heroes[0]; at(h, 700, W); put(W, 'giantsnail', 100); const keep = A.skill.eelB, m = h.D.mag, r = GD.SKR.eelB.mag; GD.SKR.eelB.mag = 60; A.skill.eelB = { mag: { t: ['HEAL'], heal: ['tower'] } }; h.D.mag = Object.assign({}, m, { aim: 1 });
  const t = GD.build(W, 160, 200, 'water'), u = GD.build(W, 160, 300, 'cold'); const go = () => GD.autoSkill(W, h, 'mag');
  ok(t.paid !== undefined && !go(), '無敵塔也補'); t.hp = 60; t.hpM = 100; u.hp = 65; u.hpM = 100; const s = go(); ok(s && s.y === 250, '沒有瞄準兩座塔中間'); u.hp = 100; ok(!go(), '一座 60% 就補'); t.hp = 30; ok(go() && go().y === 200, '一座 30% 沒補');
  A.skill.eelB = keep; GD.SKR.eelB.mag = r;
}
{ // 範圍傷害、控場:數量夠或有高威脅才放
  const W = mk(['eelA']), h = W.heroes[0], go = () => GD.autoSkill(W, h, 'mag'); put(W, 'armyworm', 300); put(W, 'armyworm', 320); ok(!go(), '兩隻就放'); put(W, 'armyworm', 340); const s = go(); ok(s && s.tag === 'AOE_DMG', '三隻沒放');
  W.pests.length = 0; put(W, 'giantsnail', W.routes[0].len - 100); ok(go(), '快到家的沒放'); W.pests.length = 0; put(W, 'giantsnail', 300, { td: { spd: 90 } }); ok(go(), '高速的沒放');
}
{ // 單體爆發(假招式):只對傷害倍率大於 1 的菁英
  const W = mk(['dot']), h = W.heroes[0], keep = A.skill.dot; h.D.mag = Object.assign({}, h.D.mag, { aim: 1 }); A.skill.dot = { mag: { t: ['SINGLE_BURST'] } }; const go = () => GD.autoSkill(W, h, 'mag');
  const p = put(W, 'giantsnail', 300); ok(!go(), '小怪也爆發'); p.hp = p.max = 300; const s = go(); ok(s && s.x === p.x, '菁英沒爆發'); p.P = Object.assign({}, p.P, { td: Object.assign({}, p.P.td, { pDef: 20 }) }); ok(!go(), '倍率低也爆發'); A.skill.dot = keep;
}
{ // 保命:力氣低、旁邊有害蟲
  const W = mk(['biscuit']), h = W.heroes[0], go = () => GD.autoSkill(W, h, 'mag'); at(h, 700, W); const p = put(W, 'giantsnail', 690); h.hp = h.D.hp * .2; const s = go(); ok(s && s.tag === 'SURVIVAL', '保命沒放'); p.d = 0; [p.x, p.y] = [0, 0]; ok(go().tag === 'HEAL', '旁邊沒有害蟲也算保命');
}
{ // 隨時開關:關著完全不動;開了 1 秒內就動;關掉不再下指令;玩家指揮的幾秒內不搶
  const W = mk(); W.auto = false; put(W, 'giantsnail', 200, { hp: 1e5 }); const pos = () => W.heroes.map(h => h.rx + ',' + h.ry).join(' '), p0 = pos(); run(W, 2); ok(pos() === p0, '關著也會動');
  W.auto = true; run(W, 1); const p1 = pos(); ok(p1 !== p0, '開了沒有動'); W.auto = false; run(W, 3); ok(pos() === p1, '關掉還會動');
  const h = W.heroes[0]; GD.moveHero(W, h, 500, 500); h.hold = W.t + A.hold; W.auto = true; run(W, 1); ok(h.rx === 500 && h.ry === 500, '搶了玩家指揮的英雄');
  h.hp = 0; h.rest = 3; run(W, 4); ok(h.rest <= 0 && D(h, W.pests[0]) < 1e3, '休息回來沒有接手');
}
{ // 試打不會動到真的戰場:每格都試打,結果要和沒有試打一樣(英雄多、塔種類多、科技樹有反應類的)
  const go = probe => { const W = GD.init(FIX.LV[3], { pests: ctx.PESTS, heroes: ALL, towers: GD.TOWER_KEYS, tk: { rxExpand: 1, heroAura: .2 } }); W.gold = 900; let n = 0;
    for (let i = 0; i < 60 * 90 && !W.lost && !W.won; i++) { GD.bot(W, ['water', 'heat', 'cold', 'light', 'oil', 'music', 'rock', 'poison', 'natural', 'sleep']); GD.botBrk(W, []); GD.step(W);
      if (probe && i % 30 === 0) W.heroes.forEach(h => { W.pests.forEach(p => { GD.autoMul(W, h, p); n++; }); W.towers.forEach(t => GD.autoSyn(W, h, t)); GD.autoSkill(W, h, 'mag'); GD.autoSkill(W, h, 'ult'); }); }
    return [[W.t, W.gold, W.hearts, W.reactN, W.uid, W.logN, W.cap.insect, W.cap.other, W.towers.length, W.heroes.map(h => h.hp + '/' + h.en), W.pests.map(p => p.hp + '/' + p.d)].join('|'), n]; };
  const a = go(0), b = go(1); ok(b[1] > 50, '試打次數太少 ' + b[1]); ok(a[0] === b[0], '試打改到了真的戰場');
}
{ // 每位英雄的魔法、大絕招,該放的時候都放得出來(只看標籤擺出情況)
  ALL.forEach(id => ['mag', 'ult'].forEach(kind => {
    const W = mk([id, id === 'dot' ? 'eelA' : 'dot']), [h, q] = W.heroes, tags = A.skill[id][kind].t; W.heroes.forEach(x => at(x, 700, W)); for (let i = 0; i < 5; i++) put(W, 'armyworm', 680 + i * 10);
    if (kind === 'mag') h.en = 0; else { h.en = 100; h.mcd = 99; } if (!tags.some(t => t === 'AOE_DMG' || t === 'CC')) { h.hp = h.D.hp * .25; q.hp = q.D.hp * .4; }
    W.ev.length = 0; GD.auto(W, h); const e = W.ev.find(e => e.k === 'autoAim'); ok(e && e.id === id && W.ev.some(e => e.k === (kind === 'mag' ? 'magic' : 'ult')), id + ' 的 ' + kind + ' 沒放'); }));
}
{ // 真的打一關:站位在地圖裡;想一次的時間
  const W = GD.init(FIX.LV[1], { pests: ctx.PESTS, heroes: ALL, towers: ['natural'] }); W.auto = true; const used = {}; let ms = 0, n = 0; const all = []; const f = GD.auto; GD.auto = (w, h) => { const t = process.hrtime.bigint(); f(w, h); const d = Number(process.hrtime.bigint() - t) / 1e6; ms += d; n++; all.push(d); };
  for (let i = 0; i < 60 * 400 && !W.won && !W.lost; i++) { GD.bot(W, ['natural']); GD.botBrk(W, ['natural']); GD.step(W); W.ev.forEach(e => { if (e.k === 'autoAim') { used[e.id] = 1; ok(e.r > 0, '光圈沒有大小'); } }); W.ev.length = 0; ok(W.heroes.every(h => h.rx >= 10 && h.rx <= GD.W - 10 && h.ry >= 10 && h.ry <= GD.H - 10), '站到地圖外面'); if (bad > 9) break; }
  GD.auto = f; console.log('放過招式', Object.keys(used).join(','), '|一位英雄想一次平均', (ms / n).toFixed(2), 'ms、99% 在', all.sort((a, b) => a - b)[Math.floor(n * .99)].toFixed(1), 'ms 內、最久', all[n - 1].toFixed(1), 'ms|過關', W.won, W.hearts); ok(W.won, '自動戰鬥沒過第 2 關');
}
{ // 破防優先:會破防的英雄先打高防禦、還沒被破防的;破防以後就換回來
  const W = mk(['dot']), h = W.heroes[0]; at(h, 700, W); const a = put(W, 'armyworm', 690, { td: { spd: 0, atk: 0, pDef: 0, mDef: 0 } }), b = put(W, 'armyworm', 706, { td: { spd: 0, atk: 0, pDef: 2 } });
  const v = () => { GD.auto(W); return h.tgt; }; ok(v() === b, '沒有先破防高防禦的'); b.st.brkP = 5; b.st.brkPv = 1; b.P.td.pDef = 4; ok(v() === a, '已經破防了還一直優先');
}
{ // 戰術領域聯動:一樣的兩隻,先攔快走到領域的
  const W = mk(['eelA']), h = W.heroes[0]; at(h, 700, W); const a = put(W, 'armyworm', 720, { td: { spd: 0, atk: 0 } }), b = put(W, 'armyworm', 660, { td: { spd: 0, atk: 0 } }); GD.auto(W); ok(h.tgt === a, '沒有領域時先打前面的');
  W.gold = 1e6; const [fx, fy] = GD.at(W.routes[0], 660), f = GD.setField(W, 'puddle', fx, fy); ok(f, '領域放不下去'); GD.auto(W); ok(h.tgt === b, '沒有在領域攔截'); f.st = 'cd'; f.t = 9; GD.auto(W); ok(h.tgt === a, '領域在充能還去攔');
}
{ // 被推離道路的:威脅變低,先打還在路上的
  const W = mk(['eelA']), h = W.heroes[0]; at(h, 700, W); const a = put(W, 'armyworm', 710, { td: { spd: 0, atk: 0 } }), b = put(W, 'armyworm', 690, { td: { spd: 0, atk: 0 } }); GD.auto(W); ok(h.tgt === a, '基準不對'); a.off = [20, 0]; a.offT = 3; GD.auto(W); ok(h.tgt === b, '一直追被推走的');
}
{ // 真的補塔:白底黑斑鰻的醫療魔法、餅乾的大絕招;hp 0 的無敵塔不算;被毒霧暫停的塔要淨化
  const W = mk(['eelB']), h = W.heroes[0]; at(h, 700, W); put(W, 'giantsnail', 100); const t = GD.build(W, 160, 200, 'water'); t.x = h.x + 40; t.y = h.y;
  ok(!GD.autoSkill(W, h, 'mag'), '沒受傷的塔也補'); t.hp = 20; t.hpM = 100; ok((GD.autoSkill(W, h, 'mag') || {}).tag === 'HEAL', '受傷的塔沒補'); GD.auto(W); ok(t.hp > 20, '魔法沒有補到塔 ' + t.hp);
  h.mcd = 0; t.hp = 100; t.pause = 5; ok(GD.autoSkill(W, h, 'mag'), '累了的塔沒淨化'); GD.auto(W); ok(t.pause <= 0, '淨化沒有作用');
  const V = mk(['biscuit']), b = V.heroes[0]; at(b, 700, V); put(V, 'giantsnail', 100); const u = GD.build(V, 160, 200, 'water'); u.x = b.x + 30; u.y = b.y; u.hp = 20; u.hpM = 100; b.en = 100; ok((GD.autoSkill(V, b, 'ult') || {}).tag === 'HEAL', '餅乾沒有補塔'); GD.auto(V); ok(u.hp > 20, '水中守護沒有補到塔');
}
{ // 賦魔、合體塔:相性表讀得到合體塔;試打不會壞
  const W = mk(['eelA']), h = W.heroes[0]; W.gold = 1e6; const k = Object.keys(GD.MERGE)[0], t = GD.build(W, 160, 200, 'water'); Object.assign(t, { k, D: GD.MERGE[k].D, lv: 6, parts: [{ k: 'heat', specPath: ['1A', '2A'] }, { k: 'wind', specPath: ['1A', '2B'] }] }); t.stat = GD.tstat(t, W); put(W, 'armyworm', 100); const s = GD.autoSyn(W, h, t); ok(s >= -1 && s <= 1 && s !== 0, '合體塔的相性 ' + s);
}
{ // 新英雄:只加資料(GD.HEROES、GD.SKR、GD.AUTO.skill),不改程式就會走位、判斷招式;沒寫標籤的只走位、不放招式
  GD.HEROES.newbie = { n: '新英雄', hp: 90, rng: 130, minRng: 50, mv: 90, rate: 1, dmg: 8, el: 'cold', mag: { n: '新招', cd: 10, aim: 1, d: '' }, ult: { n: '大招', d: '' } }; GD.SKR.newbie = { mag: 60, ult: 60 };
  const W = mk(['newbie']), h = W.heroes[0], ps = [600, 620, 640].map(d => put(W, 'giantsnail', d)); at(h, 620, W); GD.auto(W); const near = Math.min(...ps.map(p => D(h, p)));
  ok(near >= 50 && ps.some(p => D(h, p) <= 130), '新英雄沒站在最小射程外、範圍內 ' + near); ok(!GD.autoSkill(W, h, 'mag'), '沒有標籤也放'); A.skill.newbie = { mag: { t: ['CC'] } }; ok(GD.autoSkill(W, h, 'mag'), '新英雄補了標籤沒放');
  A.hero.newbie = { aoe: { mag: 9, ult: 9 } }; ok(!GD.autoSkill(W, h, 'mag'), '個別英雄的設定沒有用'); delete A.hero.newbie; delete A.skill.newbie; delete GD.HEROES.newbie; delete GD.SKR.newbie;
}
{ // 後台模擬:GD.sim 加 auto;不能比站著不動差
  [[FIX.LV[0], '第 1 關', ['water'], 'conduct'], [FIX.LV[1], '第 2 關', ['light'], 'zapper'], [FIX.LV[2], '第 3 關', ['heat']], [FIX.H7, '困難第 7 關(兩條路)', ['heat', 'wind', 'water']]].forEach(([L, nm, towers, rx]) => {
    const o = { towers, heroes: EELS, pests: ctx.PESTS, mod: GD.SCHOOLS[GD.TOWERS[towers[0]].sc].mod }, a = GD.sim(L, o), b = GD.sim(L, Object.assign({ auto: 1 }, o)), f = r => [r.won, r.hearts, 'J' + r.J.n, JSON.stringify(r.W.react), r.W.t.toFixed(0) + '秒'].join(' ');
    if (process.argv.includes('-v')) console.log(nm, towers.join('+'), '站著', f(a), '|自動', f(b)); ok(b.won >= a.won && b.hearts >= a.hearts, nm + '自動比站著差'); if (rx) ok(b.W.react[rx] > 0, nm + '指定的連動沒有發生:' + rx);
  });
}
console.log(bad ? 'BAD ' + bad : 'ALL OK'); process.exit(bad ? 1 : 0);
