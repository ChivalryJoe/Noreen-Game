// 編輯器往返測試:用編輯器自己的 captureBaseline／buildJsModuleString 產生 guard_data.js,載入遊戲後確認值真的進去。node tools/gd_roundtrip_test.js
const vm = require('vm'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const load = extra => {
  const ctx = vm.createContext({ Math, console });
  vm.runInContext(rd('pests.js').match(/const PESTS = \[[\s\S]*?\n\];/)[0], ctx);
  for (const f of ['guard.js', 'guard_trait.js', 'guard_tech.js', 'guard_fx.js', 'guard_content.js', 'guard_lv.js', 'tools/guard_view.js']) vm.runInContext(rd(f), ctx, { filename: f });
  if (extra) vm.runInContext(extra, ctx, { filename: 'guard_data.js' });
  vm.runInContext('this.GD = GD; this.PESTS = PESTS; this.GV = GV;', ctx); return ctx;
};
const html = rd('tools/guard_editor.html');
const a = html.indexOf('const DEFAULT_HIDE'), b = html.indexOf('const BASELINE = captureBaseline();');
const c = html.indexOf('function buildJsModuleString()'), d = html.indexOf('async function copyJsModule');
const base = load();
const ed = vm.createContext({ GD: base.GD, GV: base.GV, PESTS: base.PESTS, console });
vm.runInContext(html.slice(a, b) + '\n' + html.slice(c, d) + '\nthis.DATA = captureBaseline(); this.build = buildJsModuleString;', ed);
let bad = 0; const ok = (x, m) => { if (!x) { bad++; console.log('FAIL', m); } };
const DATA = ed.DATA;
DATA.TOWERS.water.minRng = 77; DATA.TOWERS.water.footprint = [2, 2]; DATA.MERGE.firestorm.D.footprint = [2, 1]; delete DATA.TOWERS.light.footprint; DATA.TOWERS.water.pAtk = [1, 2, 3]; DATA.PESTD.armyworm.pDef = 9; DATA.COMBAT.DEF_K = 0.1; DATA.COMBAT.P_COUNTER.pierce.shell = 0.25; DATA.COMBAT.FRZ.pre = 1.5; DATA.COMBAT.DOT.heat = 7;
// 新的表:進化積木、合體、陷阱、關卡組合、元素、破防、互動、合體技、待 AI 設計
DATA.SPEC.water['1A'].fx = { wet: 3, back: 40, imbue: 'ice' }; DATA.SPEC.water['1A'].needsAiDesign = true; DATA.SPEC.water['1A'].aiNote = '備註"引號"'; DATA.SPEC.water['3E'].tech = 'fuse.eco'; DATA.SPEC.water['2B'].reqMode = 'all';
DATA.MERGE.firestorm.fee = 222; DATA.MERGE.firestorm.D.needsAiDesign = true; DATA.FIELD.oil.cd = 3; DATA.FIELD.oil.fx = { shove: 20 }; DATA.LVCOMBO.n1[0].push('bat'); DATA.COMBAT.ELEM_X.water.fire = 1.31; DATA.COMBAT.BREAK.acid.p = 6;
DATA.INTERACTIONS['tt:heat+thorn'].bonus = 'dmg*1.3; el:heat; fx:acidP=22'; DATA.HERO_COMBO['eelA+eelB'].d = '改過'; DATA.HERO_COMBO['eelA+eelB'].fx = { wet: 1 }; DATA.HEROES.eelA.mag.fx = { chill: 1 }; DATA.TAL.eelA[0][0].fx = { wet: 1 }; DATA.TECH.phys.t[0][0].fx['fx.phys.wet'] = 1; DATA.TECH.phys.t[0][0].needsAiDesign = true; DATA.HIDE.water.q = '新謎語';
const js = ed.build(); new Function(js);      // 語法檢查
const g = load(js);
ok(g.GD.cells(g.GD.TOWERS.water) === 4 && g.GD.cells(g.GD.MERGE.firestorm.D) === 2 && g.GD.cells(g.GD.TOWERS.light) === 1, 'footprint');
{ const m = vm.createContext({}); vm.runInContext(rd('tools/guard_migrate.js') + '\nthis.mig = migrateDraft;', m); const old = { _v: 3, TOWERS: { quake: { n: '舊' } }, MERGE: { starforge: { D: {} } }, SPEC: {} }; m.mig(old, base.GD); ok(old.TOWERS.quake.footprint.join() === '2,2' && old.MERGE.starforge.D.footprint, 'old draft gets footprint');
  const o2 = { _v: 3, SPEC: {}, LVCOMBO: { n1: [['water', 'heat']], h7: [['bat', 'dark']] }, LV: [1], PESTD: { mikania: { pDef: 1 }, armyworm: { hp: 99 } } }, B2 = { LVCOMBO: { n1: [], n36: [] }, LV: [1, 2], PESTD: { mikania: { hp: 110 }, armyworm: { hp: 26 } }, TOWERS: {}, MERGE: {} }; m.mig(o2, B2); ok(o2.LVCOMBO.n36 && !o2.LVCOMBO.h7 && o2.LV.length === 2 && o2.PESTD.mikania.hp === 110 && o2.PESTD.armyworm.hp === 99, 'old draft cannot bring old levels back'); }
ok(g.GD.TOWERS.water.minRng === 77 && g.GD.TOWERS.water.pAtk[2] === 3, 'tower fields');
ok(g.PESTS.find(p => p.id === 'armyworm').td.pDef === 9, 'pest td');
ok(g.GD.DEF_K === 0.1 && g.GD.P_COUNTER.pierce.shell === 0.25 && g.GD.FRZ.pre === 1.5 && g.GD.DOT.heat === 7, 'globals');
{
  const G = g.GD, t = { k: 'water', D: G.TOWERS.water, lv: 3, specPath: ['1A'] }, Q = G.tstat(t, null), P = G._pendingAiSpecs;
  ok(Q.fxv.wet === 3 && Q.fxv.back === 40 && Q.fxv.imbue === 'ice' && Q.hitFx.length >= 2, 'spec fx blocks run');
  ok(G.SPEC.water['3E'].tech === 'fuse.eco' && G.SPEC.water['2B'].reqMode === 'all', 'spec tech/reqMode');
  ok(G.MERGE.firestorm.fee === 222 && G.FIELD.oil.cd === 3 && G.FIELD.oil.fx.shove === 20 && G.LVCOMBO.n1[0].includes('bat') && G.lvCombos(G.LV[0]).some(c => c.t.includes('bat')), 'merge/field/lvcombo');
  ok(G.elemMul(['water'], ['fire']) === 1.31 && G.breakOf({ acid: 1 })[0] === 6, 'element table and break');
  ok(G.parseBonus(G.INTERACTIONS['tt:heat+thorn'].bonus).fx.acidP === 22, 'interaction bonus');
  ok(G.HERO_COMBO['eelA+eelB'].d === '改過' && typeof G.HERO_COMBO['eelA+eelB'].fn === 'function' && G.HERO_COMBO['eelA+eelB'].fx.wet === 1, 'hero combo keeps its program');
  ok(G.heroStat && G.HEROES.eelA.mag.fx.chill === 1 && G.HIDE.water.q === '新謎語', 'hero skill fx, hide');
  ok(P.length === 3 && P.map(x => x.id).join() === 'SPEC.water.1A,TECH.phys.t.0.0,MERGE.firestorm.D' && P[0].note === '備註"引號"' && P.every(x => x.tab && x.n && x.d), '_pendingAiSpecs ' + JSON.stringify(P));
  ok(g.PESTS.filter(p => p.td).length === 14 && g.PESTS.find(p => p.id === 'mikania').td.hp === 110, 'every pest keeps its battle data');
  const W = G.init(G.LV[0], { heroes: [], tk: G.techFx(['phys.0.0']) }), w = G.tstat({ k: 'cold', D: G.TOWERS.cold, lv: 1 }, W); ok(w.fxv.wet === 1 && !G.tstat({ k: 'bat', D: G.TOWERS.bat, lv: 1 }, W).fxv.wet, 'tech adds a block to one school');
  ok(vm.runInContext('GV.unbound().length', g) === 0, 'everything still bound ' + vm.runInContext('JSON.stringify(GV.unbound())', g));
}
{ const afx = G => JSON.stringify(G.LVH.map(L => L.waves.map(G.waveAfx))); ok(/thick/.test(afx(base.GD)) && afx(g.GD) === afx(base.GD) && typeof g.GD.TRAIT.thick.spawn === 'function' && JSON.stringify(ed.DATA.LV) === JSON.stringify(base.GD.LV), 'wave traits survive the export'); }
ok(Object.keys(g.GD.TOWERS).length === Object.keys(base.GD.TOWERS).length && g.GD.REACT.freeze && g.GD.HEROES.eelA, 'nothing lost');
// 沒改任何東西的匯出:載入後遊戲照常跑得動
const clean = load(vm.runInContext('(function(){ const DATA = captureBaseline(); return buildJsModuleString.call(null); })()', ed) || '');
ok(typeof clean.GD.sim === 'function', 'clean load');
ok(base.GD.TOWER_KEYS.every(k => JSON.stringify(g.GD.TOWERS[k].cost) === JSON.stringify(base.GD.TOWERS[k].cost)), 'costs kept');
console.log(bad ? 'BAD ' + bad : 'ALL OK');
process.exit(bad ? 1 : 0);
