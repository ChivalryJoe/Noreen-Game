// 只重算 beelv.js 裡沒驗證過的關卡(種子 -1),找到就補進去。用法:node tools/bee_fix.js 關卡號 ...
const vm = require('vm'), fs = require('fs'), f = __dirname + '/../beelv.js';
const ctx = vm.createContext({ Math, console });
vm.runInContext(fs.readFileSync(__dirname + '/../bee.js', 'utf8') + ';this.bridgeLevel=bridgeLevel;', ctx);
const seeds = JSON.parse(fs.readFileSync(f, 'utf8').match(/BLV = (\[.*\]);/)[1]);
for (const n of process.argv.slice(2).map(Number)) { const L = ctx.bridgeLevel(n); console.log(n, L.verified ? '成功 t=' + L.t : '仍未驗證'); if (L.verified) seeds[n - 1] = L.t; }
fs.writeFileSync(f, '/* 畫線保護 500 關的驗證種子(由 tools/bee_check.js 產生) */\nconst BLV = ' + JSON.stringify(seeds) + ';\n');
