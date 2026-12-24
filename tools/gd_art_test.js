// 守護家園的圖有沒有缺:每座塔、合體塔、害蟲、朋友英雄、戰術領域、地上區域、圖示、每張地圖的裝飾都要有 img/guard/ 的圖,也沒有多出來的;node tools/gd_art_test.js
const vm = require('vm'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(root, f), 'utf8'), ctx = vm.createContext({ Math, console });
vm.runInContext(rd('pests.js').match(/const PESTS = \[[\s\S]*?\n\];/)[0], ctx);
for (const f of ['guard.js', 'guard_trait.js', 'guard_tech.js', 'guard_fx.js', 'guard_content.js', 'guard_auto.js', 'guard_lv.js', 'guard_art.js']) vm.runInContext(rd(f), ctx, { filename: f });
vm.runInContext(rd('guard_ui.js').match(/^const GD_ZONE = .*$/m)[0], ctx);
const { need, also, maps } = vm.runInContext(`({ need: {
  towers: Object.keys(GD.TOWERS).concat(Object.keys(GD.MERGE)), pests: PESTS.filter(p => p.td).map(p => p.id), heroes: Object.keys(GD.HEROES).filter(k => GD.HEROES[k].friend), zones: [...new Set(Object.keys(GD_ZONE).concat(Object.keys(GD.ZONE)))],
  icons: [...new Set(Object.values(GD_ICO).filter(v => !v.includes('/')))].concat(Object.keys(GD.FIELD).map(k => 'f_' + k)), props: [...new Set(Object.values(GD_SCN).flat(2))].concat('home', 'farmer', 'gate'), grounds: ['th0', 'th1', 'th2', 'th3', 'th4', 'th5', 'r_dirt', 'r_stone', 'r_water']
}, also: Object.values(GD_ICO).filter(v => v.includes('/')), maps: Object.keys(GD.MAPS).filter(k => !GD_SCN[k] || GD_TH_OF[k] === undefined) })`, ctx), bad = maps.map(k => '地圖 ' + k + ' 沒有設定裝飾'); let n = 0, kb = 0;
also.forEach(p => { const [c, id] = p.split('/'); if (!need[c].includes(id)) bad.push('GD_ICO 對到沒有的圖 ' + p); });
for (const [c, ids] of Object.entries(need)) {
  const dir = path.join(root, 'img/guard', c), has = fs.existsSync(dir) ? fs.readdirSync(dir) : []; ids.forEach(id => { if (!has.includes(id + '.webp')) bad.push('缺圖 ' + c + '/' + id); }); has.forEach(f => { n++; kb += fs.statSync(path.join(dir, f)).size / 1024; if (!ids.includes(f.replace('.webp', ''))) bad.push('沒有用到 ' + c + '/' + f); });
}
console.log(bad.length ? '✗ ' + bad.join('\n  ') : '✓ 圖都齊了:' + n + ' 張,共 ' + Math.round(kb) + ' KB'); process.exit(bad.length ? 1 : 0);
