'use strict';
// 守護家園 整章實戰驗證(自動蓋塔 GD.bot + 英雄自動戰鬥不開,比小朋友保守)。用法:
//   node tools/gd_campaign.js 1        第 1 章的普通 6 關 + 困難 6 關(一章大約 1 分鐘;各章可以同時跑)
//   node tools/gd_campaign.js n3 h5    只看普通第 3 關、困難第 5 關
//   node tools/gd_campaign.js seq      只打普通模式,從第 1 關打到最後一關:科技樹只用真的拿到的星星點、塔位照過關數,帶那一關的奇效組合
//   node tools/gd_campaign.js card     補給箱每次都選第一張:72 關的奇效組合照樣過得了(card 後面可以再加 1~6 只看那一章)
//   node tools/gd_campaign.js adv      出門冒險的短關:14 種害蟲都輪到(不蓋塔一定輸、起手塔至少一半過得了、第 3 顆星做得到)
//   加 -v 多印每一組塔的結果
// 每一關要(任何一項不符就 ✗):
//   1. 不蓋塔、不帶英雄一定輸。
//   2. 兩組奇效組合都過得了;害蟲前進力再 ×1.2 也過得了(有餘裕);塔的種類不超過那一關的塔位。
//   3. 不看攻略也過得了:普通關四個流派的常見塔至少 3 個流派過(第 1~3 關只有 1 個塔位:起手塔至少一半);困難關至少 1 個流派,有害蟲特性的關至少 2 個流派,而且被剋的那一派也要有一組奇效組合過得了(隊伍照攻略,只換成那一派的流派規則)。
//   4. 金幣順:每一波(從上次停下來到這次停下來)的除害獎勵,都至少夠再蓋或再升 1 座。
//   5. 第 3 顆星的每個條件都做得到;同樣的玩法跑兩次結果一樣。
// 科技樹的點數保守算:只有這一關之前的普通關、每關 2 顆星(困難關:到這一章為止的普通關),照便宜的先點。
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..'), rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx = vm.createContext({ Math, console });
vm.runInContext(rd('pests.js').match(/const PESTS = \[[\s\S]*?\r?\n\];/)[0], ctx);
['guard.js', 'guard_trait.js', 'guard_tech.js', 'guard_fx.js', 'guard_content.js', 'guard_auto.js', 'guard_lv.js', 'guard_data.js'].filter(f => fs.existsSync(path.join(ROOT, f))).forEach(f => vm.runInContext(rd(f), ctx, { filename: f }));
vm.runInContext('this.GD=GD;this.PESTS=PESTS', ctx);
const { GD, PESTS } = ctx, TEAMS = { phys: ['heat', 'elec', 'water', 'quake', 'wind', 'cold'], eco: ['natural', 'bat', 'thorn', 'light', 'habitat', 'herb'], magic: ['poison', 'dark', 'music', 'rock', 'grav', 'sleep'], ctl: ['sonar', 'magnet', 'dust', 'medic', 'vacuum', 'monitor'] };
const VS = { thick: 'eco', insul: 'phys', split: 'magic', clean: 'ctl' };      // 每種害蟲特性剋哪一派
const MAXT = [9, 11, 12, 13, 14, 15];      // 自動玩家最多蓋幾座(照章;有錢就升級,不是一直蓋第 1 級的)
const starts = Object.values(GD.SCHOOLS).flatMap(s => s.starts), nm = p => p.map(k => GD.TOWERS[k].n).join('+');
/** 用 pts 點科技樹:現在點得到的裡面先點最便宜的 */
const techPick = (pts, ch) => {
  const all = Object.keys(GD.TECH).flatMap((b, bi) => GD.TECH[b].t.flatMap((r, i) => r.map((_, k) => { const id = b + '.' + i + '.' + k; return { id, bi, c: GD.techCost(id) }; }))), ids = [];
  for (;;) { const ok = all.filter(n => !ids.includes(n.id) && n.c <= pts && GD.techCan(ids, n.id, ch)).sort((a, b) => a.c - b.c || a.bi - b.bi); if (!ok.length) return ids; ids.push(ok[0].id); pts -= ok[0].c; }
};
let rec = null; const brk0 = GD.botBrk, val = W => W.towers.reduce((a, t) => a + t.lv, 0);
GD.botBrk = (W, kinds, spec) => { const on = W.brk; brk0(W, kinds, spec); if (on && rec) { rec.push(val(W) - (W._v0 || 0)); W._v0 = val(W); } };      // 這一波蓋了、升了幾次
const run = (L, team, tk, o = {}) => { rec = []; const r = GD.sim(Object.assign({}, L, { hpK: L.hpK * (o.k || 1) }), Object.assign({ pests: PESTS, towers: team, heroes: ['eelA', 'eelB'], tk, maxT: MAXT[L.ch - 1], mod: GD.SCHOOLS[team.length ? GD.TOWERS[team[0]].sc : 'phys'].mod }, o)); r.rec = rec; rec = null; return r; };
const args = process.argv.slice(2), verbose = args.includes('-v'), t0 = Date.now(); let bad = 0;
/** 第 i 關(從 0 算)開打以前的塔位和科技樹 */
const before = (hard, i) => { const ch = (hard ? GD.LVH : GD.LV)[i].ch, done = hard ? GD.LV.filter(L => L.ch <= ch).length : i, inCh = hard ? GD.LVH.slice(0, i).filter(L => L.ch === ch).length : 0, tk = GD.techFx(techPick(2 * done, ch)); return { tk, slots: Math.min(GD.TOWER_KEYS.length, GD.slots(done + inCh, tk)) }; };
const level = (hard, i) => {
  const L = (hard ? GD.LVH : GD.LV)[i], { tk, slots } = before(hard, i), flags = [], combos = L.combo.map(c => c.t), all = [];
  const go = (p, o) => { const r = run(L, p, tk, o); if (r.won && !(o || {}).k) all.push([r, o || {}]); if (verbose) console.log('   ', nm(p), JSON.stringify(o || {}), r.won ? '過 心' + r.hearts : '輸(第 ' + (r.W.wave + 1) + ' 波)'); return r; };
  if (run(L, [], {}, { heroes: [] }).won) flags.push('不蓋塔也過了');
  if (combos.length < 2) flags.push('奇效組合不到兩組');
  const R = combos.map(p => { if (p.length > slots) flags.push(nm(p) + ' 超過塔位 ' + slots); const r = go(p); if (!r.won) flags.push('奇效組合過不了:' + nm(p)); else if (!go(p, { k: 1.2 }).won) flags.push('奇效組合沒有餘裕:' + nm(p)); return r; });
  const teams = slots === 1 ? starts.map(k => [k]) : Object.values(TEAMS).map(t => t.slice(0, Math.min(slots, 6))), ok = teams.filter(t => go(t).won).length, afx = L.waves.map(GD.waveAfx).find(Boolean), need = afx ? 2 : hard ? 1 : slots === 1 ? teams.length / 2 : 3;
  if (ok < need) flags.push(`常見的塔只有 ${ok}/${teams.length} 組過得了(要 ${need})`);
  if (afx && !combos.some(p => go(p, { mod: GD.SCHOOLS[VS[afx]].mod }).won)) flags.push('被' + GD.TRAIT[afx].n + '剋的' + GD.SCHOOLS[VS[afx]].n + '沒有一組奇效組合過得了');
  const r0 = R[0], stuck = r0.rec.filter(n => n < 1).length; if (stuck) flags.push('有 ' + stuck + ' 波的除害獎勵不夠再蓋或再升一座');
  L.star3.forEach(c => {
    const hit = () => all.some(([r, o]) => GD.star3ok(r.W, c, o.heroes ? 0 : 2)), O = { nohero: [{ heroes: [] }], accel: [{ spd: 1.5 }, { spd: 1.75 }], towers: [{ maxT: c.max }], full: [{ auto: true }], react: [], react1: [] }[c.k];
    for (const o of O) for (const p of combos) if (!hit()) go(p, o);
    if (!hit()) flags.push('第 3 顆星拿不到:' + GD.star3txt(c));
  });
  const again = run(L, combos[0], tk); if (again.won !== r0.won || again.hearts !== r0.hearts || again.W.t !== r0.W.t) flags.push('同樣的玩法結果不一樣');
  if (flags.length) bad++;
  console.log(`${flags.length ? '✗' : '✓'} ${hard ? '困難' : '普通'}第 ${i + 1} 關 ${GD.MAPS[L.map].n}${afx ? '(' + GD.TRAIT[afx].n + ')' : ''} ${L.waves.length} 波、塔位 ${slots}:奇效 ${R.filter(r => r.won).length}/${R.length}、常見 ${ok}/${teams.length};心 ${r0.hearts}、塔 ${r0.W.towers.length} 座最高 ${Math.max(0, ...r0.W.towers.map(t => t.lv))} 級、開場 ${L.gold}、剩 ${Math.round(r0.W.gold)}、${Math.round(r0.W.t)} 秒` + flags.map(f => '\n    ' + f).join(''));
};
if (args.includes('seq')) {
  let pts = 0, pass = 0; const out = [];
  GD.LV.forEach((L, i) => {
    const tk = GD.techFx(techPick(pts, L.ch)), slots = GD.slots(pass, tk); let r = null, n = 0;
    for (const c of L.combo) { n++; r = run(L, c.t, tk); if (r.won) break; }      // 輸了可以換另一組再試一次
    if (!r.won || L.combo.some(c => c.t.length > slots)) { bad++; console.log(`✗ 普通第 ${i + 1} 關過不了(${pts} 點)`); return; }
    const s = 1 + (r.hearts > r.W.maxHearts / 2) + (r.J.ok3 ? 1 : 0); pts += s; pass++; out.push(s + (n > 1 ? '*' : ''));
  });
  console.log(`${bad ? '✗' : '✓'} 只打普通模式:過 ${pass}/${GD.LV.length} 關,拿到 ${pts} 點(滿分 ${GD.LV.length * 3});每關星星 ${out.join(' ')}(* = 第 2 組才過)`);
} else if (args.includes('card')) {
  let n = 0, more = 0, less = 0; const only = args.filter(a => /^[1-6]$/.test(a)).map(Number);
  [false, true].forEach(hard => (hard ? GD.LVH : GD.LV).forEach((L, i) => {
    if (only.length && !only.includes(L.ch)) return; const { tk } = before(hard, i); n++;
    L.combo.forEach(c => { const a = run(L, c.t, tk), b = run(L, c.t, tk, { card: 'first' }); const lost = r => r.W.maxHearts - r.hearts; more += lost(b) > lost(a); less += lost(b) < lost(a); if (!b.won) { bad++; console.log(`✗ ${hard ? '困難' : '普通'}第 ${i + 1} 關 ${nm(c.t)}:選了 ${b.W.cards.map(id => GD.card(id).n).join('、')} 就過不了`); } });
  }));
  console.log(`${bad ? '✗' : '✓'} 補給箱每次選第一張:${n} 關;漏掉的心比不選多 ${more} 次、比不選少 ${less} 次(「分一顆心」自己付掉的不算)`);
} else if (args.includes('adv')) {
  const T = PESTS.filter(p => p.td), some = starts.filter((_, i) => i % 2 === 0);      // 起手塔抽一半
  T.forEach((p, i) => {
    const L = Object.assign({ ch: 1 }, GD.advLevel([p, T[(i + 1) % T.length]], i % 2 * 2)), flags = [], go = (k, o) => run(L, [k], {}, o);
    if (run(L, [], {}, { heroes: [] }).won) flags.push('不蓋塔也過了');
    const R = some.map(k => [k, go(k)]).filter(([, r]) => r.won), n = R.length; if (n < some.length / 2) flags.push('起手塔只有 ' + n + '/' + some.length + ' 種過得了');
    L.star3.forEach(c => { const O = { nohero: { heroes: [] }, accel: { spd: 1.75 }, towers: { maxT: c.max } }[c.k]; if (!R.some(([k, r]) => GD.star3ok((O ? r = go(k, O) : r).W, c, O && O.heroes ? 0 : 2) && r.won)) flags.push('第 3 顆星拿不到:' + GD.star3txt(c)); });
    if (flags.length) bad++; console.log(`${flags.length ? '✗' : '✓'} 冒險短關 ${p.n}+${T[(i + 1) % T.length].n}(${GD.MAPS[L.map].n}):起手塔 ${n}/${some.length}` + flags.map(f => '\n    ' + f).join(''));
  });
} else args.filter(a => /^[nh]?\d+$/.test(a)).forEach(a => {
  if (/^\d/.test(a)) [0, 1].forEach(h => (h ? GD.LVH : GD.LV).forEach((L, i) => { if (L.ch === +a) level(h, i); }));
  else level(a[0] === 'h' ? 1 : 0, +a.slice(1) - 1);
});
console.log(`有問題 ${bad} 關;${((Date.now() - t0) / 1000).toFixed(0)} 秒`); process.exitCode = bad ? 1 : 0;
