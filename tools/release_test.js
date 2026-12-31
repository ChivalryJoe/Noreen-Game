'use strict';
/* 上線前的測試:全部都要過,但同樣的內容過了就不重跑。要有 playwright。
     node tools/release_test.js             跑全部(長的拆段、同時跑、失敗的最後單獨重跑一次)
     node tools/release_test.js --list      只看這次要跑哪些、哪些已經過了
     node tools/release_test.js town hole   只跑名稱開頭符合的
     --lanes N 同時幾支(預設 5;剩下的記憶體不夠會自己等)、--fresh 不看紀錄,全部重跑
   測試從 modules.json 和 try_test.js 的頁面清單來,新加的測試會自動算進來。
   「過了」的意思:那支測試上次讀過的每一個檔,現在內容都一樣。紀錄放主資料夾的 .scratch/release-test.json,每個 worktree 共用。 */
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

/** 一支頁面測試可以拆成哪幾段:讀測試檔裡的 run('段名'),新加的段會自動算進來。whole:段和段有關聯,不能拆 */
function parts(page, src, zy) {
  const range = (n, step, from = 1) => Array.from({ length: Math.ceil((n - from + 1) / step) }, (_, i) => `${from + i * step}-${Math.min(n, from + i * step + step - 1)}`);
  if (page === 'hole') return ['HOLE', zy ? ['ui'] : ['rule', 'ui', ...range(require(path.join(ROOT, 'try/hole_rooms.js')).LV.length, 8)]];
  if (page === 'hole3d') { const n = require(path.join(ROOT, 'try/hole3d_rooms.js')).LV.length - 1; return ['H3D', [...(zy ? [] : ['rule', 'play']), 'ui', ...range(n, 12, 3)]]; }
  if (!['town', 'clinic', 'ranch', 'lab', 'goo', 'gearplay'].includes(page)) return [null, ['']];
  const seg = [...new Set([...src.matchAll(/\b(?:run|skip|on)\('([\w-]+)'\)/g)].map(m => m[1]))];
  return [src.match(/process\.env\.(\w+)/)[1], seg];
}
/** 全部的測試:[{ name, args, env, cache }] */
function jobs() {
  const L = [], add = (name, args, env = {}, cache = true) => L.push({ name, args, env, cache });
  const T = new Set(Object.values(JSON.parse(rd('modules.json'))).flatMap(m => m.tests || []));
  for (const t of T) {
    if (/^tools\/adv_test\.js trip ./.test(t) || t === 'tools/try_test.js' || t === 'tools/hn_check.js') continue;      // 前者包含在 trip 裡,後兩者下面拆開
    if (t === 'tools/adv_test.js trip') { fs.readdirSync(path.join(ROOT, 'tools/trip_test')).filter(f => f !== 'lib.js').forEach(f => add('trip-' + f.slice(0, -3), ['tools/trip_test/' + f])); continue; }
    add(t.replace(/^tools\/|\.js/g, '').replace(/ +/g, '-'), t.split(' '), {}, !/file:\/\/|pathToFileURL/.test(rd(t.split(' ')[0])));      // 瀏覽器直接開檔案的,記不到讀了什麼,每次都跑
  }
  add('mod-check', ['tools/mod.js', 'check'], {}, false);
  const lv = 84; for (let i = 1; i <= lv; i += 14) add('hn-' + i, ['tools/hn_check.js', `${i}-${i + 13 >= lv ? 999 : i + 13}`]);      // 最後一段到底,多加的關也會跑到
  const src = rd('tools/try_test.js'), list = n => [...src.match(new RegExp(`\\b${n} = \\[([^\\]]*)\\]`, 'i'))[1].matchAll(/'([\w-]+)'/g)].map(m => m[1]), lone = list('LONE');
  for (const p of list('all')) for (const zy of lone.includes(p) ? [0] : [0, 1]) { const [env, seg] = parts(p, rd(`tools/try_test/${p}.js`), zy); for (const s of seg) add([p, s].filter(Boolean).join('-') + (zy ? '-注音' : ''), ['tools/try_test.js', p], { ZY: String(zy), ...(env && { [env]: s }) }); }
  return L;
}

const memo = new Map(), START = Date.now();
/** 檔案內容(換行不算)或資料夾清單的指紋;沒有這個檔也是一種結果 */
function sum(f) {
  if (memo.has(f)) return memo.get(f); let h = 'none'; const p = path.join(ROOT, f), sha = b => crypto.createHash('sha1').update(b).digest('base64').slice(0, 16);
  try { h = fs.statSync(p).isDirectory() ? sha(fs.readdirSync(p).filter(x => !/^(\.git|\.scratch|node_modules)$/.test(x)).join('\n')) : sha(/\.(js|mjs|json|css|html|md|txt|svg)$/.test(f) ? rd(f).replace(/\r\n/g, '\n') : fs.readFileSync(p)); } catch { }
  memo.set(f, h); return h;
}
const same = r => Object.entries(r).every(([f, h]) => sum(f) === h);
/** 測試留下的讀檔紀錄 → { 檔: 指紋 }。測試途中有檔案被改過就回 null,不知道測到的是哪一版,不能記成過了 */
function inputs(dir) {
  const o = {}; for (const j of fs.readdirSync(dir)) for (const f of JSON.parse(fs.readFileSync(path.join(dir, j), 'utf8'))) { const r = path.relative(ROOT, f).replace(/\\/g, '/'); if (!/^\.\.|^[a-z]:|(^|\/)(\.git|\.scratch|node_modules)(\/|$)/i.test(r)) o[r || '.'] = sum(r); }
  const late = f => { try { const s = fs.statSync(path.join(ROOT, f)); return !s.isDirectory() && s.mtimeMs > START; } catch { return false; } };
  return Object.keys(o).some(late) ? null : o;
}

async function main() {
  const A = process.argv.slice(2), li = A.indexOf('--lanes'), lanes = li >= 0 ? +A.splice(li, 2)[1] : 5, flag = f => A.includes(f), want = A.filter(a => !a.startsWith('--'));
  const common = path.resolve(ROOT, cp.execFileSync('git', ['rev-parse', '--git-common-dir'], { cwd: ROOT, encoding: 'utf8' }).trim()), store = path.join(path.dirname(common), '.scratch', 'release-test.json');
  const load = () => { try { return JSON.parse(fs.readFileSync(store, 'utf8')); } catch { return {}; } }, env0 = process.version + ' ' + require('playwright/package.json').version, key = j => j.name + ' ' + env0;
  // 存檔前重讀一次:兩個視窗可能同時在跑
  const save = (j, rec, sec) => { const D = load(), o = D[key(j)] || { ok: [] }; o.sec = sec; if (rec) o.ok = [rec, ...o.ok.filter(r => JSON.stringify(r) !== JSON.stringify(rec))].slice(0, 4); D[key(j)] = o; fs.mkdirSync(path.dirname(store), { recursive: true }); const t = store + '.' + process.pid; fs.writeFileSync(t, JSON.stringify(D)); fs.renameSync(t, store); };
  const DB = load(), all = jobs().filter(j => !want.length || want.some(w => j.name.startsWith(w))), passed = j => j.cache && !flag('--fresh') && (DB[key(j)]?.ok || []).some(same), sec = j => DB[key(j)]?.sec ?? 60;
  const todo = all.filter(j => !passed(j)).sort((a, b) => sec(b) - sec(a));
  console.log(`共 ${all.length} 項,${all.length - todo.length} 項的內容沒變、已經過了;要跑 ${todo.length} 項,約 ${Math.ceil(Math.max(todo.reduce((t, j) => t + sec(j), 0) / lanes, ...todo.map(sec), 0) / 60)} 分鐘`);
  if (flag('--list')) { todo.forEach(j => console.log(`  ${j.name}(約 ${Math.round(sec(j))} 秒)`)); return 0; }
  const logs = path.join(ROOT, '.scratch', 'release-test'); fs.mkdirSync(logs, { recursive: true });
  const run = j => new Promise(done => {
    const t0 = Date.now(), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'track-')), log = path.join(logs, j.name + '.txt'), fd = fs.openSync(log, 'w');
    const p = cp.spawn(process.execPath, j.args, { cwd: ROOT, stdio: ['ignore', fd, fd], env: { ...process.env, ...j.env, TEST_TRACK: dir, NODE_OPTIONS: `--require "${path.join(__dirname, 'test_track.js').replace(/\\/g, '/')}"` } });
    const kill = setTimeout(() => { fs.writeSync(fd, '\n✗ 超過 10 分鐘,停掉\n'); if (process.platform === 'win32') cp.spawnSync('taskkill', ['/pid', String(p.pid), '/t', '/f']); else p.kill('SIGKILL'); }, 600000);
    p.on('close', code => { clearTimeout(kill); fs.closeSync(fd); const s = (Date.now() - t0) / 1000; if (!code) save(j, j.cache ? inputs(dir) : null, s); fs.rmSync(dir, { recursive: true, force: true }); done({ j, code, s, log }); });
  });
  const bad = [], q = todo.slice(), T0 = Date.now(), min = () => ((Date.now() - T0) / 60000).toFixed(1); let on = 0, n = 0, low = Infinity;
  await Promise.all(Array.from({ length: Math.min(lanes, q.length) }, async () => {
    while (q.length) {
      low = Math.min(low, os.freemem()); if (on && os.freemem() < 1.2e9) { await new Promise(r => setTimeout(r, 1000)); continue; }      // 記憶體不夠時瀏覽器會當掉、誤報
      const j = q.shift(); on++; const r = await run(j); on--; n++; if (r.code) bad.push(r); console.log(`[${n}/${todo.length} ${min()} 分] ${r.code ? '✗(等一下單獨重跑)' : '✓'} ${j.name} ${Math.round(r.s)} 秒`);
    }
  }));
  let fail = 0; for (const b of bad) { const first = fs.readFileSync(b.log, 'utf8').split('\n').filter(l => /✗|Error/.test(l)).slice(0, 3).join('\n    '), r = await run(b.j); if (r.code) fail++; console.log(r.code ? `✗ ${b.j.name} 單獨重跑也沒過,看 ${r.log}\n    ${first}` : `△ ${b.j.name} 單獨重跑就過(第一次:${first.slice(0, 300)})`); }
  console.log(`${fail ? `✗ ${fail} 項沒過,不能上線` : '✓ 全部通過,可以上線'}。用了 ${min()} 分鐘;剩餘記憶體最低 ${(low / 1e9).toFixed(1)} GB`); return fail ? 1 : 0;
}
module.exports = { jobs, parts };
if (require.main === module) main().then(c => process.exit(c), e => { console.error(e); process.exit(1); });
