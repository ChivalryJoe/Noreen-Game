// 守護家園 內容單元測試:新塔、混傷、機制積木、3-5-5 進化(OR / AND、科技)、賦魔、合體、戰術領域、奇效組合、平衡;node tools/gd_content_test.js
const vm = require('vm'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const ctx = vm.createContext({ Math, console }); vm.runInContext(rd('pests.js').match(/const PESTS = \[[\s\S]*?\n\];/)[0], ctx);
for (const f of ['guard.js', 'guard_trait.js', 'guard_tech.js', 'guard_fx.js', 'guard_content.js', 'guard_bal.js', 'guard_auto.js', 'guard_lv.js', 'tools/gd_fix.js']) vm.runInContext(rd(f), ctx, { filename: f });
vm.runInContext('this.GD=GD;this.PESTS=PESTS', ctx); const FIX = vm.runInContext('FIX', ctx), GD = ctx.GD; let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } };
const KS = GD.TOWER_KEYS.filter(k => !GD.TOWERS[k].pol), E = Object.keys(GD.ELEM);
const mk = (tk = {}, heroes = []) => { const W = GD.init(FIX.LV[0], { pests: ctx.PESTS, heroes, tk }); W.gold = 1e7; W.brk = false; W.wave = FIX.LV[0].waves.length - 1; return W; };
const tow = (W, k, d = 300, path0 = [], lv = path0.length * 3 || 1) => { const t = GD.build(W, 160, 200, 'water') || GD.build(W, 160, 300, 'water') || GD.build(W, 240, 200, 'water'), [x, y] = GD.at(W.routes[0], d); Object.assign(t, { k, D: GD.TOWERS[k], lv, specPath: path0, x: x + 30, y, cd: 0 }); t.stat = GD.tstat(t, W); return t; };
const put = (W, d, td = {}, id = 'armyworm') => { GD.spawn(W, id, 0); const p = W.pests[W.pests.length - 1]; p.P = Object.assign({}, p.P, { td: Object.assign({}, p.P.td, { spd: 0, atk: 0 }, td) }); p.d = d; [p.x, p.y] = GD.at(W.routes[0], d); p.hp = p.max = td.hp || 1e6; return p; };
const run = (W, s) => { for (let i = 0; i < s * 60; i++) GD.step(W); };

{ // 塔:四個流派一樣多;資料齊全、混傷加起來等於面板、元素和類型都有登記
  const n = {}; KS.forEach(k => { const D = GD.TOWERS[k]; n[D.sc] = (n[D.sc] || 0) + 1; ok(D.n && D.em && D.d && (D.k || !D.isNew), k + ' 少說明'); ok(D.n.length <= 5, k + ' 名字太長'); ok(D.tags && D.tags.every(e => E.includes(e)), k + ' 元素'); ok(GD.PTYPES.includes(D.pType) && GD.MTYPES.includes(D.mType), k + ' 傷害類型');
    if (D.dmg.some(d => d > 0)) D.dmg.forEach((d, i) => ok(Math.abs(D.pAtk[i] + D.mAtk[i] + D.tAtk[i] - d) < .03, k + ' 混傷加總')); });
  ok(Object.values(n).length === 4 && Object.values(n).every(v => v === 7), '流派塔數 ' + JSON.stringify(n));
  ok(KS.filter(k => GD.TOWERS[k].isNew).length === 9, '新塔數'); KS.forEach(k => { const W = mk(), t = GD.build(W, 160, 200, k); ok(t && t.stat, '蓋不出 ' + k); });
  const used = new Set(KS.flatMap(k => GD.TOWERS[k].tags)); ok(E.every(e => used.has(e) || KS.some(k => Object.values(GD.SPEC[k]).some(N => (N.tags || []).includes(e)))), '有元素沒有塔用');
}
{ // 進化樹:每座塔 3-5-5 + 融合;前置存在;不點科技也有一條路走到第 9 級;每條路升得上去
  KS.forEach(k => {
    const S = GD.SPEC[k], ids = Object.keys(S), c = x => ids.filter(i => i[0] === x).length; ok(c('1') === 3 && c('2') === 5 && c('3') === 5 && c('X') >= 1, k + ' 不是 3-5-5');
    ids.forEach(id => { const N = S[id]; ok(N.n && N.d, k + id + ' 少字'); ok(N.n.length <= 14, k + id + ' 名字太長 ' + N.n); ok(N.d.length <= 34, k + id + ' 說明太長 ' + N.d); ok((N.req || []).every(r => S[r]), k + id + ' 前置'); ok(!GD.unbound(N), k + id + ' 沒有機制:' + GD.unbound(N)); if (N.tech) ok(GD.techOf(N.tech), k + id + ' 科技不存在 ' + N.tech); if (N.sh) ok(Math.abs(N.sh.reduce((a, b) => a + b) - 1) < 1e-6, k + id + ' sh'); });
    ok(['3A', '3B', '3C', '3D'].every(i => !S[i].tech), k + ' 免科技路線');
    const W = mk(), t = tow(W, k), el = tow(W, 'elec', 300); el.x = t.x + 40; GD.upgrade(W, t); GD.upgrade(W, t, '1A'); GD.upgrade(W, t); GD.upgrade(W, t); GD.upgrade(W, t, '2A'); GD.upgrade(W, t); GD.upgrade(W, t); GD.upgrade(W, t, '3A'); ok(t.lv === 9 && t.specPath.join() === '1A,2A,3A', k + ' 升不到 9 級 ' + t.lv + t.specPath);
  });
}
{ // OR:有一個前置就行;沒有的不行;AND(融合):場上要同時有;科技:沒點要說是哪一個
  const W = mk(), a = tow(W, 'water', 300, ['1A'], 5), b = tow(W, 'water', 300, ['1C'], 5); ok(!GD.pickWhy(W, a, '2B') && GD.pickWhy(W, b, '2B'), '2B 是 1A 或 1B'); ok(GD.pickWhy(W, a, '2D') && !GD.pickWhy(W, b, '2D'), '2D 是 1B 或 1C'); ok(!GD.pickWhy(W, a, '2A') && GD.pickWhy(W, a, '2C'), '2A、2C 單一前置');
  const F = 'fuse.phys', V = mk(), x = tow(V, 'water', 300, ['1A', '2A'], 8); ok(/科技/.test(GD.pickWhy(V, x, 'X1')), '融合要科技:' + GD.pickWhy(V, x, 'X1')); V.tk[F] = 1; ok(GD.pickWhy(V, x, 'X1'), 'X1 只有 2A 就能選'); tow(V, 'water', 500, ['1B', '2D'], 6); ok(GD.pickWhy(V, x, 'X1'), 'X1 還缺 2E'); tow(V, 'water', 700, ['1C', '2E'], 6); ok(!GD.pickWhy(V, x, 'X1'), 'X1 湊齊了還不行:' + GD.pickWhy(V, x, 'X1'));
  const wx = Object.entries(GD.SPEC.water).find(([, N]) => N.fus && N.field.some(f => f[0] === 'cold')); ok(wx, '水冰跨塔融合'); const U = mk({ [F]: 1 }), w = tow(U, 'water', 300, ['1B', '2C'], 8); ok(GD.pickWhy(U, w, wx[0]), '沒有冰塔也行'); tow(U, 'cold', 500, ['1A', '2A'], 6); ok(!GD.pickWhy(U, w, wx[0]), '有冰塔 2A 還不行:' + GD.pickWhy(U, w, wx[0]));
  const y = tow(U, 'water', 300, ['1C', '2E'], 8); ok(/科技/.test(GD.pickWhy(U, y, '3E')), '3E 要科技'); U.tk['evo.phys'] = 1; ok(!GD.pickWhy(U, y, '3E'), '點了科技 3E 還不行'); const c0 = GD.cost(U, 'water', 9, 0, '3E'); U.tk['evoCost.phys'] = .15; ok(GD.cost(U, 'water', 9, 0, '3E') < c0, '奇觀便宜的科技');
}
{ // 每個節點、每種合體塔都真的打 8 秒:不會壞、有事情發生
  KS.forEach(k => Object.keys(GD.SPEC[k]).forEach(id => { const L = GD.specTierLv(k, id), P = GD.pathsTo(k, id)[0]; ok(P, k + id + ' 沒有路'); if (!P) return; const W = mk({}, ['eelA']); try { const t = tow(W, k, 300, P, L), h = W.heroes[0]; W.boostT = 1e9; h.x = h.rx = t.x; h.y = h.ry = t.y + 20; h.cd = 1e9; h.hp = 50; const u = tow(W, 'water', 330, [], 1); u.x += 25; const ps = [250, 285, 300, 315, 330].map((d, i) => put(W, d, i === 2 ? { spd: 40 } : {})), fl = put(W, 305, {}, 'melonfly'), s0 = JSON.stringify(ps.map(p => [p.hp, p.st])); run(W, 8);
    const moved = JSON.stringify(ps.map(p => [p.hp, p.st])) !== s0 || W.zones.length || W.objs.length || h.hp > 50 + 17 || fl.hp < fl.max; ok(moved, k + id + ' 什麼都沒發生'); ok(W.pests.every(p => isFinite(p.hp) && isFinite(p.x) && isFinite(p.d)), k + id + ' 數字壞掉'); } catch (e) { ok(0, k + id + ' 出錯 ' + e.stack.split('\n').slice(0, 3).join(' ')); } }));
}
{ // 混傷:賦魔把物理的一部分變成火;真實傷害不吃防禦
  const Q = GD.tstat({ D: GD.TOWERS.water, k: 'water', lv: 6, specPath: ['1A', '2A'] }, null); ok(Q.sh[0] > .5 && Q.sh[2] > 0 && Q.pType === 'slash', '水刀 物理 + 真實');
  const W = mk(), t = tow(W, 'thorn', 300), h = tow(W, 'heat', 300); h.x += 40; const p = put(W, 300); run(W, 1.2); ok(t.lk && t.lk.dm > 1.1 && t.ax && t.ax.sh[1] > .25 && t.ax.tags.includes('fire'), '火焰箭沒有賦魔'); ok(p.st.heat > 0 && W.links.length, '火焰箭沒有點燃'); h.x += 900; GD.step(W); ok(!t.ax, '離遠了還有賦魔');
}
{ // 塔 × 塔:每座塔至少 6 個伙伴;資料都看得懂;塔 × 英雄 全滿、每位英雄剛好一個壞的
  const I = GD.INTERACTIONS; KS.forEach(k => { const n = Object.keys(I).filter(q => q.startsWith('tt:') && q.slice(3).split('+').includes(k)).length; ok(n >= 6, k + ' 伙伴只有 ' + n); Object.keys(GD.HEROES).forEach(h => ok(I['th:' + k + '+' + h], '少 ' + k + '+' + h)); });
  Object.entries(I).forEach(([q, v]) => { const B = GD.parseBonus(v.bonus); ok(!B.bad.length, q + ' 看不懂 ' + B.bad); ok(B.dmg === .85 || (B.dmg >= 1.2 && B.dmg <= 1.35), q + ' 倍率 ' + B.dmg); ok(q[1] === 'h' || q === GD.ttKey(...q.slice(3).split('+')), q + ' 沒照順序'); ok(!v.to || KS.includes(v.to), q + ' to'); });
  Object.keys(GD.HEROES).forEach(h => ok(Object.entries(I).filter(([q, v]) => q.startsWith('th:') && q.endsWith('+' + h) && GD.parseBonus(v.bonus).dmg < 1).length === 1, h + ' 壞的互動不是 1 個'));
  const W = mk({}, ['dot']), h = W.heroes[0], t = tow(W, 'thorn', 300); h.x = h.rx = t.x; h.y = h.ry = t.y + 20; const p = put(W, 300); run(W, .5); ok(h.hk && h.ax && h.ax.tags.includes('plant'), '英雄沒有吃到互動'); ok(p.st.brkP > 0, '點點的破殼');
}
{ // 潮濕濺射、破甲:旁邊幾隻變濕;破甲以後受的物理傷害變多;多幾層科技
  const W = mk(), p = put(W, 300), q = put(W, 330), r = put(W, 360), z = put(W, 600), src = tow(W, 'water', 300); GD.FXB.wet.hit(W, p, 2, src, 1); ok(p.st.wet > 0 && q.st.wet > 0 && r.st.wet > 0 && !(z.st.wet > 0), '潮濕濺射');
  const hit = () => { const a = p.hp; GD.hit(W, p, 100, null, { D: { pAtk: 1, pType: 'impact', tags: [] } }); return a - p.hp; }; const a = hit(); GD.FXB.breakP.hit(W, p, 18, src, 1); const b = hit(); ok(b > a * 1.12 && b < a * 1.35, '破甲 ' + b / a);
  ['burn', 'acid'].forEach(s => { const o = put(W, 700); const f = () => { const x = o.hp; GD.hit(W, o, 100, null, { D: { pAtk: 1, pType: 'impact', tags: [] } }); return x - o.hp; }; const n0 = f(); o.st[s] = 3; ok(f() > n0 * 1.05, s + ' 沒有降物防'); });
  { const o = put(W, 700), f = () => { const x = o.hp; GD.hit(W, o, 100, null, { D: { mAtk: 1, mType: 'thermal', tags: [] } }); return x - o.hp; }, n0 = f(); o.st.shock = 3; const n1 = f(); ok(n1 > n0 * 1.05, '感電沒有降魔防'); W.tk.brk = .5; ok(f() > n1, '軟化研究'); }
}
{ // 沿路擊退:往起點、有冷卻、大隻推得少;推離道路:不能前進、會自己走回來、不會卡在外面
  const W = mk(), p = put(W, 400, { hp: 100 }), d0 = p.d; ok(Math.abs(GD.back(W, p, 40) - 40) < 1e-6 && p.d === d0 - 40, '擊退'); ok(GD.back(W, p, 40) === 0, '沒有冷卻'); const big = put(W, 400, { hp: 1e6 }); big.max = 1e4; W.t += 9; ok(GD.big(big) ? GD.back(W, big, 40) < 40 : true, '大隻沒有抗性');
  const o = put(W, 400, { spd: 30, hp: 100 }); W.t += 9; const n = GD.near(W.routes[0], o.x, o.y); const [ax, ay] = GD.at(W.routes[0], 395), [bx, by] = GD.at(W.routes[0], 405); ok(GD.shove(W, o, ay - by, bx - ax, 50), '推不動');      // 垂直道路的方向
   ok(o.off && GD.near(W.routes[0], o.x, o.y).dist > 10, '沒有離開路'); const d1 = o.d; ok(d1 <= 400, '推離還前進'); GD.step(W); ok(o.off && o.d <= d1 + 1e-9, '在路外還前進'); run(W, 8); ok(!o.off && GD.near(W.routes[0], o.x, o.y).dist < 1 && o.d > d1, '沒有走回路上 ' + n.dist);
  for (let i = 0; i < 300; i++) { const q = put(W, (i * 37) % (W.routes[0].len - 20), { spd: 30, hp: 100 }), h = W.hearts; GD.shove(W, q, Math.cos(i), Math.sin(i), 90, 1); ok(q.x >= 0 && q.x <= GD.W && q.y >= 0 && q.y <= GD.H + 1 || GD.near(W.routes[0], q.x, q.y).dist < 1, '推到地圖外 ' + q.x + ',' + q.y); for (let j = 0; j < 60 * 7 && q.off; j++) GD.step(W); ok(!q.off, '卡在場外'); q.gone = 1; W.hearts = h; W.lost = false; }
}
{ // 貫穿:沿著路往後;扇形:往後面張開
  const D = GD.TOWERS.water, W = mk(), t = tow(W, 'water', 400); t.stat.pierce = 2; t.stat.aoe = 0; t.stat.fan = 0; t.stat.chain = 0; t.stat.tg = 1; t.stat.hitFx = []; const f = put(W, 420), a = put(W, 390), b = put(W, 370), c = put(W, 350); GD.step(W); const l = [f, a, b, c].map(p => 1e6 - p.hp); ok(l[0] > l[1] && l[1] > l[2] && l[2] > 0 && l[3] === 0, '貫穿 ' + l); ok(W.ev.some(e => e.k === 'pierce'), '貫穿畫面');
}
{ // 元素:互相剋制加起來平衡;每種剛好剋 3 種、被 3 種剋;攻防表也平衡;倍率在範圍裡
  const B = GD.balance(); [['P', B.P], ['M', B.M], ['E', B.E]].forEach(([n, S]) => S.rows.concat(S.cols).forEach(([k, v]) => ok(Math.abs(v - 1) <= .06, n + ' ' + k + ' 不平衡 ' + v.toFixed(3))));
  E.forEach(a => { const w = E.filter(b => GD.ELEM_X[a][b] > 1).length, l = E.filter(b => GD.ELEM_X[b][a] > 1).length; ok(w === 3 && l === 3, a + ' 剋 ' + w + ' 被剋 ' + l); }); [GD.P_COUNTER, GD.M_COUNTER, GD.ELEM_X].forEach(T => Object.values(T).forEach(r => Object.values(r).forEach(v => ok(v === 1 || (v >= 1.2 && v <= 1.35) || (v >= .75 && v <= .85), '倍率 ' + v))));
  ok(B.paths.n === B.towers.reduce((a, t) => a + t.nodes.reduce((q, x) => q + GD.pathsTo(t.k, x.id).length, 0), 0) && B.paths.bad === 0 && B.paths.min >= .85 && B.paths.max <= 1.15, '單條路線 ' + JSON.stringify(B.paths)); ok(!B.bad.length, '性價比超出 ' + B.bad.map(b => b.k + b.id + ' ' + b.idx.toFixed(2)).join(' ')); B.towers.forEach(t => t.base.slice(0, 2).forEach(b => ok(b.idx > .85 && b.idx < 1.15, t.k + ' 第 ' + b.L + ' 級 ' + b.idx.toFixed(2)))); B.merges.forEach(m => ok(m.idx > .85 && m.idx < 1.15, m.key + ' 合體 ' + m.idx)); B.schools.forEach(s => ok(s.idx > .9 && s.idx < 1.1, s.sc + ' 流派平均')); const cp = B.heroes.map(h => h.cp); ok(Math.max(...cp) / Math.min(...cp) < 1.3, '英雄差太多 ' + cp);
}
{ // 元素核心:第 1、3、5 波攻勢打完各一次、最多 3 級、每級 +10%、兩種都有就能合體、只帶一種元素沒得選、點過工坊便宜兩成
  const L = GD.LVH[5], W = GD.init(L, { pests: ctx.PESTS, towers: ['heat', 'wind', 'gen'] }), at = []; W.gold = 1e6;
  L.waves.forEach((w, i) => { W.wave = i; const n = W.coreN || 0; GD.ON.brk.forEach(f => f(W)); if ((W.coreN || 0) > n) at.push(GD.atkNo(W)); }); ok('' + at === '1,3,5' && W.coreN === 3, '元素核心什麼時候給 ' + at);
  ok('' + GD.coreOpts(W).sort() === 'fire,wind' && !GD.pickCore(W, 'ice') && W.coreN === 3, '選了沒帶的元素'); W.coreN = 9; ok([1, 2, 3].every(() => GD.pickCore(W, 'fire')) && !GD.pickCore(W, 'fire') && W.coreN === 6, '超過 3 級'); ok(Math.abs(GD.coreK(W, GD.TOWERS.heat) - 1.3) < 1e-9 && GD.coreK(W, GD.TOWERS.wind) === 1, '加成 ' + GD.coreK(W, GD.TOWERS.heat));
  const V = GD.init(L, { pests: ctx.PESTS, towers: ['heat'] }); V.wave = 0; GD.ON.brk.forEach(f => f(V)); ok(!V.coreN, '只有一種元素還能選');
  const go = tk => { const X = mk(tk), a = tow(X, 'heat', 300, ['1A', '2A'], 6), b = tow(X, 'wind', 300, ['1A', '2B'], 6); b.x += 60; return [X, a]; }, [X, a] = go({}), why = () => GD.merges(X, a).find(m => m.key === 'firestorm').why; X.core = { fire: 1 }; ok(why(), '一種元素就能合體'); X.core.wind = 1; ok(!why() && GD.merge(X, a, 'firestorm'), '兩種元素還不能合體 ' + why());
  ok(Object.values(GD.MERGE).every(M => GD.mergeEls(M).length === 2), '合體配方不是兩種元素'); const fee = tk => GD.mergeFee(mk(tk), GD.MERGE.firestorm), id = Object.keys(GD.TECH).flatMap(b => GD.TECH[b].t.flatMap((r, i) => r.map((N, k) => [N, b + '.' + i + '.' + k]))).find(([N]) => N.n === '合體工坊')[1]; ok(fee(GD.techFx([id])) === Math.round(fee({}) * .8), '工坊沒有便宜兩成');
}
{ // 補給箱:20 張、有圖;打完一波給 3 張,選 1 張就收起來;選過的、現在用不到的不會來;同一關重來抽到的一樣;下一波才有的變化打完會還原
  const L = GD.LVH[5], go = (sc = 'phys', o = {}) => { const W = GD.init(L, Object.assign({ pests: ctx.PESTS, heroes: ['eelA', 'eelB'], tk: {}, mod: GD.SCHOOLS[sc].mod }, o)); W.gold = 1000; W.brk = false; W.wave = 0; return W; }, brk = W => { W.brk = true; GD.ON.brk.forEach(f => f(W)); }, take = (id, W = go()) => { brk(W); W.hand[0] = id; ok(GD.pickCard(W, id), id + ' 選不了'); return W; }, near = (a, b) => Math.abs(a - b) < 1e-6, D = GD.DRAFT;
  ok(D.length === 20 && new Set(D.map(c => c.id)).size === 20 && new Set(D.map(c => c.n)).size === 20 && D.every(c => /^[一-鿿]{4}$/.test(c.n) && c.y && c.d && c.em && GD.CARD_T[c.t] && fs.existsSync(path.join(__dirname, '../img/guard/cards', c.id + '.webp'))), '卡片資料或圖不齊');
  { const all = (seed, pick) => { const W = go('eco', { seed }), l = []; for (let i = 0; i < 5; i++) { W.wave = i; brk(W); l.push(W.hand.join()); ok(W.hand.length === 3 && new Set(W.hand).size === 3, '不是 3 張'); if (pick) { const id = W.hand[2]; ok(GD.pickCard(W, id) && !W.hand && !GD.pickCard(W, id), '選完沒收起來'); } } if (pick) ok(new Set(W.cards).size === 5, '重複拿到'); return l.join('|'); }; ok(all(7) === all(9), '重來抽到的不一樣'); all(7, 1);
    const W = go(), r = go(); brk(W); ok(W.rnd() === r.rnd(), '抽卡動到戰鬥的亂數'); ok(!GD.pickCard(W, D.find(c => !W.hand.includes(c.id)).id), '選了手上沒有的'); }
  { const seen = sc => { const s = new Set(); for (const X of [...GD.LV, ...GD.LVH]) { const W = GD.init(X, { pests: ctx.PESTS, mod: GD.SCHOOLS[sc].mod }); W.wave = 0; for (let i = 0; i < 4; i++) { brk(W); W.hand.forEach(id => s.add(id)); } } return s; }, own = { phys: 'mix', eco: 'carpet', magic: 'chair', ctl: 'notebook' }; for (const sc in own) { const s = seen(sc); Object.entries(own).forEach(([k, id]) => ok(s.has(id) === (k === sc), sc + ' 抽到 ' + id)); ok(!s.has('van') && !s.has('recycle') && !s.has('battery') && !s.has('snack') && !s.has('holiday'), '用不到的也抽到'); } }
  { const W = take('bench'), a = GD.build(W, 160, 200, 'heat'), b = GD.build(W, 180, 330, 'heat') || GD.build(W, ...(s => [s.x, s.y])(GD.spots(W, GD.TOWERS.heat)[0]), 'heat'); ok(a.lv === 2 && b.lv === 1, '工作台 ' + a.lv + b.lv); }
  { const W = go(), t = GD.build(W, ...(s => [s.x, s.y])(GD.spots(W, GD.TOWERS.heat)[0]), 'heat'), c0 = GD.cost(W, 'heat', 2); take('ticket', W); const c1 = GD.cost(W, 'heat', 2); ok(Math.abs(c1 - c0 / 2) <= 1, '升級券 ' + c0 + ' ' + c1); const g = W.gold; GD.upgrade(W, t); ok(g - W.gold === c1 && !W.ticket, '升級券沒用掉');
    ok(!GD.canMove(W), '沒有車也能搬'); take('van', W); const s = GD.spots(W, t.D).pop(), g2 = W.gold; ok(GD.move(W, t, s.x, s.y) && W.gold === g2 && !GD.canMove(W), '搬家車'); take('recycle', W); ok(GD.sellVal(W, t) === t.paid, '回收站'); GD.callWave(W); ok(GD.sellVal(W, t) < t.paid, '開打後還全額退'); }
  { const f = go(), t = GD.build(f, ...(s => [s.x, s.y])(GD.spots(f, GD.TOWERS.heat)[0]), 'heat'), a = Object.assign({}, t.stat), tk = f.tk; take('scope', f); ok(near(t.stat.rng, a.rng * 1.05) && f.tk !== tk && !tk['rng.all'], '望遠鏡'); take('slow', f); ok(near(t.stat.dmg, a.dmg * 1.2) && near(t.stat.rate, a.rate / .9), '慢工出細活'); take('near', f); ok(near(t.stat.dmg, a.dmg * 1.32) && near(t.stat.rng, a.rng * .95), '專心看近的'); }
  { const W = go(), h = W.heroes[0]; h.hp = 1; h.en = 90; W.heroes[1].rest = 9; take('snack', W); ok(h.hp === h.D.hp && h.en === 100 && W.heroes[1].rest === 0, '點心時間'); const m = GD.fieldMax(W); take('shovel', W); ok(GD.fieldMax(W) === m + 1 && GD.SCHOOLS.phys.mod.field !== W.mod.field, '多挖一格'); W.fields = [{ st: 'cd', t: 9 }]; take('battery', W); ok(W.fields[0].st === 'ready' && W.tk.fieldCd === .25, '機關充電'); W.fields = []; const g = W.gold, H = W.hearts; take('heart', W); ok(W.gold === g + 150 && W.hearts === H - 1 && W.maxHearts === H - 1, '分一顆心'); W.hearts = 2; ok(!GD.card('heart').can(W), '心太少還給'); }
  const nx = (id, f, sc) => { const W = go(sc), g = W.mod.gold, k = W.hpK; take(id, W); ok(W.mod.gold === g && W.hpK === k, id + ' 還沒開打就變了'); const n0 = L.waves[1].g.reduce((a, x) => a + x[1], 0); GD.callWave(W); f(W, g, k, n0); W.queue = []; W.pests = []; brk(W); ok(near(W.mod.gold, g) && near(W.hpK, k) && (W.rushK || 1) === 1 && W.heroes.every(h => h.rest === 0 && !h.off), id + ' 打完沒還原'); GD.callWave(W); ok(near(W.mod.gold, g) && !W.now, id + ' 又來一次'); };
  nx('loan', (W, g) => ok(near(W.mod.gold, g * .5) && W.gold === 1120, '先借後還')); nx('swarm', (W, g, k, n) => ok(near(W.mod.gold, g * 1.5) && W.queue.length >= n * 1.2 && W.queue.length <= n * 1.25 + 1 && W.queue.filter(q => q.boss).length === L.waves[1].g.reduce((a, x) => a + (x[5] ? x[1] : 0), 0), '害蟲大軍 ' + n + ' ' + W.queue.length));
  nx('strong', (W, g, k) => ok(near(W.hpK, k * 1.2) && near(W.mod.gold, g * 1.4), '吃飽的害蟲')); nx('rush', (W, g) => ok(W.rushK === 1.15 && near(W.mod.gold, g * 1.4), '趕路的害蟲')); nx('holiday', (W, g) => { ok(W.heroes.every(h => h.rest > 0) && near(W.mod.gold, g * 1.5), '英雄放假'); for (let i = 0; i < 200; i++) GD.step(W); ok(W.heroes.every(h => h.rest > 100), '放假跑回來'); });
  ok(near(take('mix').mod.swap, .3) && GD.SCHOOLS.phys.mod.swap === .2, '混合實驗'); ok(take('carpet', go('eco')).herdR === 160, '野花地毯'); { const W = take('chair', go('magic')), m = GD.SCHOOLS.magic.mod; ok(W.mod.seats === m.seats + 1 && near(W.mod.focus, m.focus - .02), '加一張椅子'); } ok(near(take('notebook', go('ctl')).mod.stack[0], .11) && GD.SCHOOLS.ctl.mod.stack[0] === .08, '觀察筆記');
}
{ // 合體:要科技、走過指定的節點、靠近;合體後少一座塔、價值相加、等級取高的、還能升級
  const k = 'firestorm', M = GD.MERGE[k], go = tk => { const W = mk(tk), a = tow(W, 'heat', 300, ['1A', '2A'], 6), b = tow(W, 'wind', 300, ['1A', '2B'], 7); b.x += 60; return [W, a, b]; };
  let [W, a, b] = go({}); ok(/科技/.test(GD.merges(W, a).find(m => m.key === k).why), '沒點科技也能合體'); [W, a, b] = go({ merge: 1 }); b.x += 400; ok(/靠近/.test(GD.merges(W, a).find(m => m.key === k).why), '太遠'); b.x -= 400; const paid = a.paid + b.paid, n0 = W.towers.length, n = GD.merge(W, a, k); ok(n && W.towers.length === n0 - 1 && n.lv === 7 && n.paid === paid + GD.mergeFee(W, M) && n.x === a.x, '合體結果');
  const p = put(W, 300); run(W, 3); ok(p.hp < p.max, '合體塔不會打'); const u = GD.upgrade(W, n); ok(n.lv === 8 && u !== false, '合體塔不能升級'); GD.upgrade(W, n); ok(n.lv === 9, '合體塔升不到 9 級 ' + n.lv); ok(GD.hasNode(W, ['heat', '2A']) && GD.hasNode(W, ['wind', '2B']), '合體塔不算原本的塔'); ok(GD.sell ? GD.sell(W, n) !== false : 1, '賣合體塔');
  Object.entries(GD.MERGE).forEach(([key, M]) => { ok(M.from.every(([t, ids]) => GD.SPEC[t] && ids.every(i => GD.SPEC[t][i])), key + ' 配方'); ok(GD.techOf(M.tech), key + ' 科技'); const V = mk({ [M.tech]: 1 }), [x, y] = M.from.map(([t, ids], i) => tow(V, t, 300, GD.pathsTo(t, ids[0])[0], 6)); y.x += 50; const m = GD.merge(V, y, key); ok(m, key + ' 合不起來'); if (!m) return; m.x = GD.at(V.routes[0], 300)[0] + 30; const ps = [280, 300, 320].map(d => put(V, d)); run(V, 7); ok(ps.some(p => p.hp < p.max), key + ' 沒有傷害'); });
}
{ // 戰術領域:有上限、要錢、不佔塔位、咬不壞、踩到發動 → 充能 → 又好了;元素會讓它變身;科技
  const W = mk(), at = d => GD.at(W.routes[0], d), f = GD.setField(W, 'oil', ...at(300)); ok(f && f.st === 'ready' && !W.towers.length && !W.objs.length, '放領域'); ok(!GD.setField(W, 'oil', ...at(320)), '太近也能放'); ok(GD.setField(W, 'puddle', ...at(500)) && !GD.setField(W, 'mud', ...at(700)), '上限 2 個'); ok(/科技/.test(GD.fieldWhy(mk(), 'cool')) && !GD.fieldWhy(mk({ fieldAdv: 1 }), 'cool') && GD.fieldMax(mk({ fieldN: 1 })) === 3, '領域科技');
  const p = put(W, 300); put(W, 900); GD.step(W); ok(f.st === 'on' && W.zones.some(z => z.k === 'oil'), '踩到沒有發動'); run(W, .2); GD.hit(W, p, 5, 'heat', null); ok(W.zones.some(z => z.k === 'fire') && W.log.some(l => l.n === '火海' || JSON.stringify(l).includes('火海')), '油面 + 火 沒有變火海'); p.gone = 1; run(W, f.F.dur + 1); ok(f.st === 'cd', '沒有進入充能 ' + f.st); run(W, f.F.cd + 1); ok(f.st === 'ready' && f.n === 1 && W.fields.includes(f), '沒有自動充好');
  [['puddle', 'elec', 'spark'], ['cool', 'cold', 'icespike'], ['vine', 'poison', 'swamp'], ['mud', 'heat', 'clay']].forEach(([k, el, to]) => { const V = mk({ fieldAdv: 1 }); GD.setField(V, k, ...at(300)); const q = put(V, 300); GD.step(V); GD.hit(V, q, 5, el, null); ok(V.zones.some(z => z.k === to), k + ' + ' + el + ' 沒有變 ' + to); });
  const V = mk({ fieldAdv: 1 }), s = GD.setField(V, 'spring', ...at(300)), q = put(V, 300); GD.step(V); ok(s.st === 'on' && q.off, '彈簧板沒有彈開'); const g = V.gold; ok(GD.delField(V, s) > 0 && V.gold > g && !V.fields.length, '收領域');
}
{ // 目標狀態連鎖:正向(碎冰、泥巴、燒藤)、負向(大浪沖熄火海、泥巴接地)
  const W = mk(), one = (st, el, src) => { const p = put(W, 300); Object.assign(p.st, st); W.react = {}; GD.hit(W, p, 10, el, src || null); p.gone = 1; return Object.keys(W.react); };
  ok(one({ frozen: 2 }, 'sonic').includes('shatter'), '碎冰'); ok(one({ wet: 2 }, 'earth').includes('mud'), '泥巴'); ok(one({ root: 2 }, 'heat').includes('scorch'), '燒藤'); ok(one({ weak: 2 }, 'holy').includes('purify'), '淨化'); ok(one({ slow: 2, slowV: .4, mudT: 3 }, 'elec').includes('ground'), '接地');
  W.zones.push({ k: 'fire', x: 100, y: 100, r: 40, t: 5 }); W.react = {}; GD.wash(W, 100, 100, 60); ok(W.react.douse && W.zones.every(z => z.k !== 'fire' || z.t <= 0), '沖熄火海'); Object.keys(GD.REACT).forEach(r => ok(r in GD.AUTO.rx, r + ' 沒有好壞設定'));
}
{ // 補塔:植物醫院叫醒累了的塔;草藥園補英雄
  const W = mk({}, ['eelA']), t = tow(W, 'medic', 300), far = put(W, 900), u = tow(W, 'water', 300); u.x += 50; u.pause = 20; u.hpM = 100; u.hp = 40; run(W, 5); ok(u.pause <= 0 && u.hp > 45, '植物醫院 ' + u.pause + ' ' + u.hp); const h = W.heroes[0]; tow(W, 'herb', 300); h.x = h.rx = t.x; h.y = h.ry = t.y; h.hp = 30; const p = h.hp; run(W, 2); ok(h.hp > p + 6, '草藥園 ' + h.hp);
}
{ // 關卡奇效組合:每關都有、塔存在、湊齊有加成
  Object.entries(GD.LVCOMBO).forEach(([q, a]) => { const L = (q[0] === 'n' ? GD.LV : GD.LVH)[+q.slice(1) - 1]; ok(L && GD.lvCombos(L).length >= a.length, q + ' 沒有這一關'); a.forEach(t => ok(t.every(k => KS.includes(k)), q + ' ' + t)); }); ok(Object.keys(GD.LVCOMBO).length === GD.LV.length + GD.LVH.length, '不是每關都有');
  const W = GD.init(GD.LV[0], { pests: ctx.PESTS }), c = GD.LVCOMBO.n1[0]; W.pad = null; W.gold = 1e7; const ts = c.map(k => tow(W, k, 300)); GD.step(W); ok(ts.every(t => t.dm >= 1.19) && W.log.some(l => JSON.stringify(l).includes('奇效組合')), '組合沒有加成');
}
{ // 科技:每個新節點的鍵都有塔、合體、領域在用;舊的欄位沒有跑位(新節點都在最後)
  const all = Object.values(GD.TECH).flatMap(b => b.t.flat()); ['phys', 'eco', 'magic', 'ctl'].forEach(s => ['evo.', 'fuse.', 'evoCost.', 'wonder.'].forEach(k => ok(all.some(N => N.fx && N.fx[k + s]), '少 ' + k + s))); ['merge', 'mergeCost', 'fieldN', 'fieldAdv', 'fieldCd', 'imb', 'thK', 'thR', 'brk'].forEach(k => ok(all.some(N => N.fx && N.fx[k]), '少科技 ' + k));
  const a = GD.tstat({ D: GD.TOWERS.water, k: 'water', lv: 9, specPath: ['1A', '2B', '3B'] }, mk()), b = GD.tstat({ D: GD.TOWERS.water, k: 'water', lv: 9, specPath: ['1A', '2B', '3B'] }, mk({ 'wonder.phys': .2 })); ok(b.fxv.surge > a.fxv.surge, '奇觀加成');
}
{ // 編輯器:關鍵字自動建議、沒綁機制的提醒
  const g = d => GD.fxGuess(d).map(x => x.k); ok(g('讓害蟲變濕').includes('wet') && g('在地上打滑減速').includes('slip') && g('在地上打滑減速').includes('slow') && g('軟化外殼降防').includes('breakP') && g('牽引聚怪').includes('gather'), '關鍵字');
  ok(GD.unbound({ d: '會跳舞', n: 'x' }) && !GD.unbound({ d: '會跳舞', fx: { wet: 2 } }) && /不認得/.test(GD.unbound({ d: 'a', fx: { nope: 1 } })), '沒綁機制');
}
{ // 編輯器加在英雄招式、合體大絕招、科技的積木,遊戲真的會做
  const W = mk({}, ['eelA', 'mochi']), h = W.heroes[0], m = W.heroes[1], old = GD.HEROES.mochi.mag.fx; GD.HEROES.mochi.mag.fx = { chill: 1, breakP: 20 }; const p = put(W, 300); m.x = p.x; m.y = p.y; m.mcd = 0; m.rest = 0; p.st.slow = 0; ok(GD.magic(W, m, p.x, p.y) && p.st.brkP > 0, '魔法的積木沒有作用'); GD.HEROES.mochi.mag.fx = old; if (old === undefined) delete GD.HEROES.mochi.mag.fx;
  const V = mk({ ultCombo: 5 }, ['eelA', 'mochi']), [a, b] = V.heroes, C = GD.HERO_COMBO['eelA+mochi'], q = put(V, 300); C.fx = { breakM: 20 }; [a, b].forEach(x => { x.x = q.x; x.y = q.y; x.rest = 0; x.en = 100; }); GD.ult(V, a, q.x, q.y); GD.ult(V, b, q.x, q.y); ok(q.st.brkM > 0, '合體大絕招的積木沒有作用'); delete C.fx;
  const T = mk({ 'fx.bat.toxic': 2 }), t = tow(T, 'bat', 300); ok(GD.tstat(t, T).fxv.toxic === 2 && !GD.tstat(tow(T, 'water', 500), T).fxv.toxic, '科技加積木'); ok(h, 'hero');
}
console.log(bad ? 'BAD ' + bad : 'ALL OK'); process.exit(bad ? 1 : 0);
