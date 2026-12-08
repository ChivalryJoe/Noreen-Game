// 引擎自我檢查:用無頭 Chrome 開 tools/selftest.html,印出結果。node eel_adventure/tools/selftest.mjs [專案根目錄] [--save 檔名] [--compare 檔名]
// 回歸測試:改引擎前先 --save before.json,改完 --compare before.json,固定亂數的第 1 關軌跡要一模一樣。
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chrome, serve } from './lib.mjs';

const args = process.argv.slice(2), opt = n => { const i = args.indexOf(n); return i < 0 ? null : args.splice(i, 2)[1]; };
const save = opt('--save'), cmp = opt('--compare');
const ROOT = path.resolve(args[0] || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..'));
const exe = chrome(); if (!exe) { console.error('找不到 Chrome 或 Edge:請設定環境變數 CHROME_PATH'); process.exit(2); }
const srv = serve(ROOT); await new Promise(r => srv.listen(0, '127.0.0.1', r));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'eel-selftest-'));
const r = await new Promise(res => { let so = '', se = ''; const p = spawn(exe, ['--headless=new', '--disable-gpu', '--no-first-run', `--user-data-dir=${tmp}`, '--virtual-time-budget=120000', '--dump-dom', `http://127.0.0.1:${srv.address().port}/eel_adventure/tools/selftest.html`], { stdio: ['ignore', 'pipe', 'pipe'] }); p.stdout.on('data', d => so += d); p.stderr.on('data', d => se += d); const k = setTimeout(() => p.kill(), 180000); p.on('exit', () => { clearTimeout(k); res({ stdout: so, stderr: se }); }); });
srv.close(); try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { }
const m = /SELFTEST_JSON:([\s\S]*?):END/.exec(r.stdout || '');
if (!m) { console.error('沒有拿到結果(Chrome 沒跑完?)\n' + (r.stderr || '').slice(0, 500)); process.exit(2); }
const out = JSON.parse(m[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"'));
for (const c of out.checks) console.log(`${c.pass ? '✅' : '❌'} ${c.name}${c.info && !c.pass ? '  ← ' + c.info : ''}`);
const sp = Object.entries(out.specProblems);
console.log(sp.length ? `❌ ${sp.length} 份 spec 有問題:\n` + sp.map(([k, v]) => `   ${k}: ${v.join(';')}`).join('\n') : `✅ ${'全部 spec 通過 checkSpec'}`);
if (out.error) console.log('❌ 測試程式本身出錯:' + out.error);
console.log(`第 1 關固定軌跡:${out.trace.length} 個點,最後一點 ${out.trace[out.trace.length - 1]}`);
let ok = out.ok && !sp.length;
if (save) fs.writeFileSync(save, JSON.stringify(out.trace, null, 1));
if (cmp) { const a = JSON.parse(fs.readFileSync(cmp, 'utf8')), same = JSON.stringify(a) === JSON.stringify(out.trace); console.log(same ? '✅ 回歸:軌跡和之前完全一樣' : '❌ 回歸:軌跡變了(第一個不同的點:' + a.findIndex((x, i) => x !== out.trace[i]) + ')'); ok = ok && same; }
process.exit(ok ? 0 : 1);
