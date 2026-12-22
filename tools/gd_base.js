// 預設值比對:每關每組奇效組合跑 GD.sim,輸出結果指紋。改 guard.js 前後各跑一次,node tools/gd_base.js > x.json 再 diff。
// 不驗平衡,只看「結果有沒有變」。guard_data.js 若存在也一起載入(可用 --nodata 略過)。
const vm = require('vm'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const ctx = vm.createContext({ Math, console });
vm.runInContext(rd('pests.js').match(/const PESTS = \[[\s\S]*?\n\];/)[0], ctx, { filename: 'pests.js' });
const files = ['guard.js', 'guard_trait.js', 'guard_tech.js', 'guard_fx.js', 'guard_content.js', 'guard_auto.js', 'guard_lv.js'];
if (!process.argv.includes('--nodata') && fs.existsSync(path.join(root, 'guard_data.js'))) files.push('guard_data.js');
for (const f of files) vm.runInContext(rd(f), ctx, { filename: f });
vm.runInContext('this.GD = GD; this.PESTS = PESTS;', ctx);
const GD = ctx.GD, out = [];
[['LV', GD.LV], ['LVH', GD.LVH]].forEach(([nm, arr]) => (arr || []).forEach((L, i) => {
  const combos = L.combo && L.combo.length ? L.combo : [['water']];
  combos.forEach((c, j) => {
    const towers = Array.isArray(c) ? c : (c.towers || c.t || ['water']);
    const r = GD.sim(L, { towers, heroes: ['eelA', 'eelB'], pests: ctx.PESTS, mod: GD.SCHOOLS[GD.TOWERS[towers[0]].sc].mod });
    out.push([nm, i, j, towers.join('+'), r.won, r.hearts, r.J && r.J.n, r.W.reactN, Math.round(r.W.accel), r.W.maxTowers, r.W.t.toFixed(2)].join(' '));
  });
}));
console.log(out.join('\n'));
