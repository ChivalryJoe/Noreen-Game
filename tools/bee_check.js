// 用法:node tools/bee_check.js(跑全部 500 關並寫出 beelv.js)或 node tools/bee_check.js 起 迄(只檢查)
// 每一關要:參考解「小屋」能撐過去,而且什麼都不畫會輸。找到的種子寫進 beelv.js,遊戲就不必在玩家面前模擬。
const vm = require('vm'), fs = require('fs');
const ctx = vm.createContext({ Math, console });
vm.runInContext(fs.readFileSync(__dirname + '/../bee.js', 'utf8') + ';this.bridgeLevel=bridgeLevel;', ctx);
const a = +process.argv[2] || 1, z = +process.argv[3] || 500, bad = [], seeds = [], t0 = Date.now();
for (let n = a; n <= z; n++) { const L = ctx.bridgeLevel(n); if (!L.verified) bad.push(n); seeds.push(L.t || 0); }
if (a === 1 && z === 500) fs.writeFileSync(__dirname + '/../beelv.js', '/* 畫線保護 500 關的驗證種子(由 tools/bee_check.js 產生) */\nconst BLV = ' + JSON.stringify(seeds) + ';\n');
console.log(`關卡 ${a}~${z}:未驗證 ${bad.length} 關 ${bad.slice(0, 40)};平均嘗試 ${(seeds.reduce((s, x) => s + x, 0) / seeds.length).toFixed(2)};耗時 ${Date.now() - t0}ms`);
process.exit(bad.length ? 1 : 0);
