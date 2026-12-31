'use strict';
/* 記下一支測試讀過哪些檔(連同它開的子程序)。由 tools/release_test.js 用 NODE_OPTIONS=--require 掛上,平常不用管。
   結束時把清單寫進 TEST_TRACK 資料夾,一個程序一個檔。 */
const fs = require('fs'), path = require('path'), out = process.env.TEST_TRACK, seen = new Set();
if (out) {
  const note = f => { if (typeof f === 'string' || f instanceof URL || Buffer.isBuffer(f)) try { seen.add(path.resolve(f instanceof URL ? require('url').fileURLToPath(f) : String(f))); } catch { } };
  const wrap = (o, names) => names.forEach(n => { const old = o[n]; if (old) o[n] = Object.assign(function (f, ...a) { note(f); return old.call(this, f, ...a); }, old); });
  wrap(fs, ['readFile', 'readFileSync', 'existsSync', 'statSync', 'stat', 'createReadStream', 'openSync', 'open', 'readdir', 'readdirSync', 'copyFileSync']);
  wrap(fs.promises, ['readFile', 'stat', 'open', 'readdir']);
  const write = fs.writeFileSync;
  process.on('exit', () => { Object.keys(require.cache).forEach(note); try { write(path.join(out, process.pid + '.json'), JSON.stringify([...seen])); } catch { } });
}
