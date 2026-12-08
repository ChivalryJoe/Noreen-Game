// 儀表板冒煙測試:用無頭 Chrome 開 tools/readiness.html(本機網址、假的 progress.json),看三個分頁有沒有畫出來、主控台有沒有錯誤。
// node eel_adventure/tools/test_dash.mjs
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chrome, serve } from './lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const exe = chrome(); if (!exe) { console.log('⏭️ 找不到 Chrome / Edge,略過儀表板測試'); process.exit(0); }
const prog = { version: 1, generated: '20261209-120000', stages: { 1: { required: 40, accepted: 1, done: 3, error: 1 } },
  storage: { limit_mb: 500, raw_mb: 520, repo_mb: 12, repo_source: '測試', measured: '20261209-120000' },
  characters: { Monster_1_1: { role: 'boss', stage: 1, required: ['portrait', 'idle', 'walk'], slots: {
    portrait: { state: 'accepted', accepted: true, legacy: true }, idle: { state: 'warn', original: 'x.png', processed: '20261209-120000', checks: [{ level: 'warn', msg: '測試警告:腳底差 5px' }] }, walk: { state: 'error', checks: [{ level: 'error', msg: '測試錯誤' }] }, melee: { state: 'missing' } } } } };
// 虛擬時間不會等 CacheStorage 回應(掃描會停在音效那一步):測試時關掉 window.caches
const html = fs.readFileSync(path.join(ROOT, 'eel_adventure/tools/readiness.html'), 'utf8').replace('<head>', `<head><script>Object.defineProperty(window,'caches',{value:undefined})</script>`);
// 貼上 Gemini JSON:假裝有 Token、攔下上傳,貼三份(id 不對、值不合規、正確)看結果
const paste = `<script>(async () => {
  while (!window.__ready) await new Promise(r => setTimeout(r, 200));
  const sent = [], msg = []; EA.gh.token = () => 'x'; EA.gh.patch = async (m, id, o) => { sent.push([id, o]); return 'ok.json'; };
  for (const t of ['{"id":"Monster_9_9","name":"a"}', '{"hover_height":999}', '好的:\\n\u0060\u0060\u0060json\\n{"name":"測試怪","box_x":1,"animations":{"idle":{"key_timings":"呼吸"}}}\\n\u0060\u0060\u0060']) {
    document.querySelector('#gjText').value = t; document.querySelector('[data-do="paste"]').click(); await new Promise(r => setTimeout(r, 300)); msg.push(document.querySelector('#gjMsg').textContent.slice(0, 1));
  }
  document.body.dataset.paste = msg.join('') + '|' + sent.length + '|' + (sent[0] ? Object.keys(sent[0][1]).join(',') : '');
})();</script>`;
const FAKE = { '/eel_adventure/progress.json': [JSON.stringify(prog), 'application/json'], '/eel_adventure/tools/readiness.html': [html.replace('</body>', () => paste + '</body>'), 'text/html; charset=utf-8'] };
const srv = serve(ROOT, (q, s, u, end) => FAKE[u] ? (end(200, ...FAKE[u]), true) : false);
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'eel-dash-'));
const r = await new Promise(res => { let so = '', se = ''; const p = spawn(exe, ['--headless=new', '--disable-gpu', '--no-first-run', `--user-data-dir=${tmp}`, '--virtual-time-budget=120000', '--enable-logging=stderr', '--v=0', '--dump-dom', `http://127.0.0.1:${srv.address().port}/eel_adventure/tools/readiness.html`]);
  p.stdout.on('data', d => so += d); p.stderr.on('data', d => se += d); p.on('close', () => res({ so, se })); setTimeout(() => p.kill(), 60000); });
srv.close(); try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { }
if (process.env.DASH_DEBUG) fs.writeFileSync(process.env.DASH_DEBUG, r.so + '\n=====\n' + r.se);      // 除錯用:把網頁和 Chrome 的訊息存起來
const dom = r.so, errs = (r.se.match(/CONSOLE[^\n]*(Uncaught|Error)[^\n]*/g) || []);
let bad = 0; const ok = (n, c) => { console.log(`${c ? '✅' : '❌'} ${n}`); if (!c) bad++; };
ok('閘門頁畫出來(有完成度)', /必要項目完成度/.test(dom));
ok('閘門:飛行怪獸的跳躍圖不列必要(224 - 7 = 217 張)', /必要 \d+ \/ 217 張/.test(dom));
ok('編輯器畫出來(有角色清單)', /id="edList"/.test(dom) && /Monster_1_1/.test(dom));
ok('編輯器有 hover_height 欄位(非主角)', /data-f="hover_height"/.test(dom));
ok('貼上 Gemini JSON:錯的擋下、對的只送認得的欄位', /data-paste="❌❌✅\|1\|name,animations"/.test(dom));
ok('進度頁:容量紅燈(raw 520 MB)', /capbar/.test(dom) && /520 MB/.test(dom));
ok('進度頁:每關進度', /第 1 關/.test(dom) && /1 \/ 40/.test(dom));
ok('進度頁:每種圖的狀態晶片', /data-pgsel="Monster_1_1:idle"/.test(dom) && /data-pgsel="Monster_1_1:walk"/.test(dom));
ok('進度頁:沒有 Token → 驗收按鈕停用', /data-pg="accdel"[^>]* disabled/.test(dom));
ok('主控台沒有未捕捉的錯誤', !errs.length); if (errs.length) console.log(errs.slice(0, 5).join('\n'));
process.exit(bad ? 1 : 0);
