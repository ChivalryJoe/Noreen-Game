// 守護家園 平衡檢查:每個流派、每座塔、每個進化、合體的性價比(1 = 剛好,超出 ±15% 會列出來);node tools/gd_bal.js [塔的代號]
const vm = require('vm'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const c = vm.createContext({ Math, console }); vm.runInContext(rd('pests.js').match(/const PESTS = \[[\s\S]*?\n\];/)[0], c);
for (const f of ['guard.js', 'guard_trait.js', 'guard_tech.js', 'guard_fx.js', 'guard_content.js', 'guard_bal.js', 'guard_lv.js', 'guard_data.js']) vm.runInContext(rd(f), c, { filename: f });
const GD = vm.runInContext('GD', c), B = GD.balance(), n = x => x.toFixed(2), only = process.argv[2];
if (only && !GD.TOWERS[only]) { console.log('沒有這座塔:' + only); process.exit(1); }
if (!only) { B.schools.forEach(s => console.log(`${GD.SCHOOLS[s.sc].n} 塔的種類 ${s.n}、平均性價比 ${n(s.idx)};${GD.AXES.map(a => a.n + ' ' + a.f(s.ax[a.k])).join('、')}`)); B.heroes.forEach(h => console.log(`${GD.HEROES[h.id].n} 戰力 ${h.cp}、互動 ${h.n}`)); B.merges.forEach(m => console.log(`合體 ${GD.MERGE[m.key].D.n} ${n(m.idx)}、共花 ${m.cum}`)); }
B.towers.filter(t => !only || t.k === only).forEach(t => { console.log(`${GD.TOWERS[t.k].n}(${t.k})第 1 級 ${n(t.base[0].idx)}:` + t.nodes.map(x => `${x.id} ${n(x.min)}~${n(x.max)}`).join('、')); if (only) t.nodes.forEach(x => console.log(`  ${x.id} ${GD.SPEC[t.k][x.id].n} 這一級 ${x.cost}、共 ${x.cum}、各條路 ${x.paths.map(r => r.p.join('>') + ' ' + n(r.i)).join('、')}、建議 dm ${x.sug.join('~')}`)); });
console.log(B.bad.length ? '超出 ±15%:' + B.bad.map(b => `${b.k} ${b.id} ${n(b.idx)}(建議 dm ${b.sug.join('~')})`).join('、') : `${B.paths.n} 條路線全部在 ±15% 內(${n(B.paths.min)}~${n(B.paths.max)})`); process.exit(B.bad.length ? 1 : 0);
