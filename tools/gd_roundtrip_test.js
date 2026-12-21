// 編輯器往返測試:用編輯器自己的 captureBaseline／buildJsModuleString 產生 guard_data.js,載入遊戲後確認值真的進去。node tools/gd_roundtrip_test.js
const vm = require('vm'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const load = extra => {
  const ctx = vm.createContext({ Math, console });
  vm.runInContext(rd('pests.js').match(/const PESTS = \[[\s\S]*?\n\];/)[0], ctx);
  for (const f of ['guard.js', 'guard_trait.js', 'guard_tech.js', 'guard_lv.js']) vm.runInContext(rd(f), ctx, { filename: f });
  if (extra) vm.runInContext(extra, ctx, { filename: 'guard_data.js' });
  vm.runInContext('this.GD = GD; this.PESTS = PESTS;', ctx); return ctx;
};
const html = rd('tools/guard_editor.html');
const a = html.indexOf('const DEFAULT_HIDE'), b = html.indexOf('const BASELINE = captureBaseline();');
const c = html.indexOf('function buildJsModuleString()'), d = html.indexOf('async function copyJsModule');
const base = load();
const ed = vm.createContext({ GD: base.GD, PESTS: base.PESTS, console });
vm.runInContext(html.slice(a, b) + '\n' + html.slice(c, d) + '\nthis.DATA = captureBaseline(); this.build = buildJsModuleString;', ed);
let bad = 0; const ok = (x, m) => { if (!x) { bad++; console.log('FAIL', m); } };
const DATA = ed.DATA;
DATA.TOWERS.water.minRng = 77; DATA.TOWERS.water.pAtk = [1, 2, 3]; DATA.PESTD.armyworm.pDef = 9; DATA.COMBAT.DEF_K = 0.1; DATA.COMBAT.P_COUNTER.pierce.shell = 0.25; DATA.COMBAT.FRZ.pre = 1.5; DATA.COMBAT.DOT.heat = 7;
const js = ed.build(); new Function(js);      // 語法檢查
const g = load(js);
ok(g.GD.TOWERS.water.minRng === 77 && g.GD.TOWERS.water.pAtk[2] === 3, 'tower fields');
ok(g.PESTS.find(p => p.id === 'armyworm').td.pDef === 9, 'pest td');
ok(g.GD.DEF_K === 0.1 && g.GD.P_COUNTER.pierce.shell === 0.25 && g.GD.FRZ.pre === 1.5 && g.GD.DOT.heat === 7, 'globals');
ok(Object.keys(g.GD.TOWERS).length === Object.keys(base.GD.TOWERS).length && g.GD.REACT.freeze && g.GD.HEROES.eelA, 'nothing lost');
// 沒改任何東西的匯出:載入後遊戲照常跑得動
const clean = load(vm.runInContext('(function(){ const DATA = captureBaseline(); return buildJsModuleString.call(null); })()', ed) || '');
ok(typeof clean.GD.sim === 'function', 'clean load');
console.log(bad ? 'BAD ' + bad : 'ALL OK');
process.exit(bad ? 1 : 0);
