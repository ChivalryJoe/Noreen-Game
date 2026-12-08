// 自動處理 eel_adventure/inbox/ 裡的怪獸、小兵、主角資料(圖 + JSON):用無頭 Chrome 開怪獸上傳工具(upload.html?auto=1),
// 照手動上傳的流程去背、切 6 格、對齊,存進 assets 對應的資料夾,更新 spec.json 和 manifest.json。
// 處理成功的檔案會從 inbox 刪掉;結果寫在 inbox/README.md 最下面。檔名規則也寫在那裡。
// GitHub 上:.github/workflows/eel-inbox.yml 在上傳後自動跑。電腦上:node eel_adventure/tools/inbox.mjs
// 不用裝套件:Node 18 以上 + Chrome 或 Edge(找不到時用環境變數 CHROME_PATH 指定)。
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const EEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), ROOT = path.dirname(EEL), INBOX = path.join(EEL, 'inbox'), README = path.join(INBOX, 'README.md');
const ZH = { portrait: '主圖', idle: '待機呼吸', walk: '走路移動', jump: '跳躍騰空', melee: '近戰物理攻擊', magic: '遠程魔法攻擊', ultimate: '專屬華麗大絕招', hurt: '受擊與擊敗反應' };
const KEYS = { portrait: /portrait|icon|主圖|正面|圖示|頭像/i, idle: /idle|待機|呼吸/i, walk: /walk|走路|移動/i, jump: /jump|跳躍|跳耀|騰空/i, melee: /melee|近戰|物理/i, magic: /magic|遠程|魔法/i, ultimate: /ultimate|絕招/i, hurt: /hurt|受擊|擊敗|受傷/i };
// ID 最後的 (?!…):Monster_1_2_2(複製出來的角色)不能當成 Monster_1_2
const IMG = /\.(jpe?g|png|webp)$/i, ID = /(monster|minion)_(\d+)_(\d+)(?!_?\d)/i, MARK = '<!-- 自動處理結果(下面這段每次處理完會換掉) -->';
let HEROES = [];      // 主角 ID 沒有關卡編號(Hero_Xiaoju、Hero_Slot_3…):照 manifest 認,長的先比
try { HEROES = JSON.parse(fs.readFileSync(path.join(EEL, 'manifest.json'), 'utf8')).heroes.map(e => e.id).sort((a, b) => b.length - a.length); } catch { }
const idAt = s => {      // 字串裡的角色 ID(大小寫不拘)+ 拿掉 ID 後剩下的字(用來找是哪個動作)
  s = String(s || ''); const m = ID.exec(s), low = s.toLowerCase();
  if (m) return { id: `${m[1][0].toUpperCase()}${m[1].slice(1).toLowerCase()}_${+m[2]}_${+m[3]}`, rest: s.replace(m[0], '') };
  const h = HEROES.find(x => low.includes(x.toLowerCase())), i = h ? low.indexOf(h.toLowerCase()) : -1;
  return h ? { id: h, rest: s.slice(0, i) + s.slice(i + h.length) } : { id: null, rest: s };
};
const idOf = s => idAt(s).id, slotsIn = s => Object.keys(KEYS).filter(k => KEYS[k].test(idAt(s).rest));
const git = (...a) => { try { return execFileSync('git', ['-c', 'core.quotepath=off', ...a], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return ''; } };
const walk = d => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.name.startsWith('.') ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]) : [];

function fromCommit(rel) {      // 檔名看不出來時:這張圖是自己一個 commit 上傳的,就看上傳時寫的說明(例如「Monster_1_1 待機」)
  const [sha, ...s] = git('log', '-1', '--diff-filter=A', '--format=%H%x09%s', '--', `eel_adventure/inbox/${rel}`).split('\t');
  if (!sha) return null;
  const added = git('show', '--name-only', '--diff-filter=A', '--format=', sha, '--', 'eel_adventure/inbox').split('\n').filter(x => IMG.test(x));
  return added.length === 1 ? { id: idOf(s.join('\t')), slots: slotsIn(s.join('\t')) } : null;
}

/* ---------- 整理 inbox:每隻怪獸一份工作 ---------- */
const jobs = new Map(), skipped = [];
const jobOf = id => jobs.get(id) || jobs.set(id, { id, files: {}, json: null, used: [] }).get(id);
for (const f of walk(INBOX)) {
  const rel = path.relative(INBOX, f).split(path.sep).join('/');
  if (rel === 'README.md') continue;
  if (/\.json$/i.test(rel)) {
    const t = fs.readFileSync(f, 'utf8'), m = /["“”]id["“”]\s*[:：]\s*["“”]\s*([A-Za-z]+_[A-Za-z0-9_]+)/i.exec(t), a = idOf(rel), b = m && idOf(m[1]);
    if (a && b && a !== b) { skipped.push([rel, `檔名寫 ${a},JSON 裡的 id 是 ${b}`]); continue; }
    if (!(a || b)) { skipped.push([rel, 'JSON 裡沒有 "id"(例如 "Monster_1_2"),檔名也看不出來']); continue; }
    const J = jobOf(b || a);
    if (J.json != null) J.err = `有 2 個 JSON(${J.jsonRel}、${rel}),刪掉一個`;
    J.json = t; J.jsonRel = rel; J.used.push(f); continue;
  }
  if (!IMG.test(rel)) { skipped.push([rel, '不是圖片(jpg、png、webp)也不是 JSON']); continue; }
  let id = idOf(rel), ks = slotsIn(rel);
  if (!id || !ks.length) { const c = fromCommit(rel); if (c) { id = id || c.id; if (!ks.length) ks = c.slots; } }
  if (!id) { skipped.push([rel, '看不出是哪一隻:檔名(或上傳時的說明)要有角色 ID,例如 Monster_1_2、Minion_1_1、Hero_Xiaoju']); continue; }
  if (ks.length !== 1) { skipped.push([rel, ks.length ? `檔名同時有 ${ks.map(k => ZH[k]).join('、')},不知道是哪一張` : '看不出是哪個動作:檔名(或上傳時的說明)要有「主圖、待機、走路、跳躍、近戰、魔法、絕招、受擊」其中一個']); continue; }
  const J = jobOf(id), k = ks[0];
  if (J.files[k]) J.err = `${ZH[k]}有 2 張(${J.files[k].rel}、${rel}),刪掉一張`;
  J.files[k] = { path: f, rel, name: path.basename(f) }; J.used.push(f);
}

/* ---------- 本機伺服器:給上傳工具讀檔、存檔(規則和 serve.ps1 一樣),再加上這次的工作 ---------- */
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
let cur = null, finish = null;
const srv = http.createServer((q, s) => {
  const end = (code, body = '', type) => { s.writeHead(code, Object.assign({ 'Cache-Control': 'no-store' }, type ? { 'Content-Type': type } : {})); s.end(body); };
  let u; try { u = decodeURIComponent(new URL(q.url, 'http://x').pathname); } catch { return end(400); }
  if (u === '/__job' && cur) return end(200, JSON.stringify({ id: cur.id, json: cur.json, files: Object.fromEntries(Object.entries(cur.files).map(([k, f]) => [k, { url: '/__in/' + k, name: f.name }])) }), 'application/json');
  if (u.startsWith('/__in/') && cur && cur.files[u.slice(6)]) return end(200, fs.readFileSync(cur.files[u.slice(6)].path), 'application/octet-stream');
  if (u === '/__done' && q.method === 'POST') { let b = ''; q.setEncoding('utf8'); q.on('data', c => { b += c; }); q.on('end', () => { end(204); let r; try { r = JSON.parse(b); } catch { r = { ok: false, msg: ['回報看不懂'] }; } if (finish) finish(r); }); return; }
  const f = path.resolve(ROOT, '.' + u), safe = f.startsWith(ROOT + path.sep) && !/(^|[\\/])\./.test(path.relative(ROOT, f));      // 不出專案資料夾、不給 .git 這種點開頭的
  if (q.method === 'PUT') {
    const ext = path.extname(f).toLowerCase();
    if (!(safe && ((ext === '.json' && f.startsWith(EEL + path.sep)) || (ext === '.png' && f.startsWith(path.join(EEL, 'assets') + path.sep))))) return end(403);
    const parts = []; let n = 0;
    q.on('data', c => { n += c.length; if (n <= 16 << 20) parts.push(c); });
    q.on('end', () => {
      if (n > 16 << 20) return end(413);
      let b = Buffer.concat(parts);
      try {
        if (ext === '.json') { const t = b.toString('utf8').replace(/^﻿/, ''), o = JSON.parse(t); if (!o || typeof o !== 'object' || Array.isArray(o)) throw new Error('not an object'); b = Buffer.from(t, 'utf8'); }
        else if (b.length < 8 || !b.subarray(0, 8).equals(PNG)) throw new Error('not a PNG');
        fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f + '.tmp', b); fs.renameSync(f + '.tmp', f);      // 先寫暫存檔再換上
        end(204);
      } catch { fs.rmSync(f + '.tmp', { force: true }); end(400); }
    });
    return;
  }
  if (safe && fs.existsSync(f) && fs.statSync(f).isFile()) { s.writeHead(200, { 'Content-Type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store', 'X-EEL-Save': '1' }); return s.end(fs.readFileSync(f)); }
  end(404);
});

function chrome() {
  const W = ['PROGRAMFILES', 'PROGRAMFILES(X86)', 'LOCALAPPDATA'].flatMap(v => process.env[v] ? [path.join(process.env[v], 'Google', 'Chrome', 'Application', 'chrome.exe'), path.join(process.env[v], 'Microsoft', 'Edge', 'Application', 'msedge.exe')] : []);
  return [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ...W].find(p => p && fs.existsSync(p));
}
function run(J, port, exe) {      // 開一個無頭 Chrome 處理一隻怪獸,等上傳工具回報(最多 2 分鐘)
  return new Promise(res => {
    cur = J;
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'eel-inbox-'));
    const p = spawn(exe, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', `--user-data-dir=${tmp}`,
      ...(process.platform === 'linux' ? ['--no-sandbox', '--disable-dev-shm-usage'] : []), `http://127.0.0.1:${port}/eel_adventure/tools/upload.html?auto=1`], { stdio: 'ignore' });
    const done = r => { clearTimeout(t); finish = null; cur = null; p.kill(); setTimeout(() => { try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { } res(r); }, 800); };
    const t = setTimeout(() => done({ ok: false, msg: ['處理太久(超過 2 分鐘),停掉了'] }), 120000);
    finish = done;
    p.on('exit', c => { if (finish === done) done({ ok: false, msg: [`Chrome 停掉了(${c})`] }); });
  });
}

/* ---------- 開始 ---------- */
const list = [...jobs.values()];
if (!list.length && !skipped.length) { console.log('inbox 沒有要處理的檔案'); process.exit(0); }
const exe = list.length && chrome();
if (list.length && !exe) { console.error('找不到 Chrome 或 Edge:請設定環境變數 CHROME_PATH'); process.exit(1); }
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const report = [];
for (const J of list) {
  const r = J.err ? { ok: false, msg: [J.err] } : await run(J, srv.address().port, exe);
  if (r.ok) for (const f of J.used) fs.rmSync(f, { force: true });
  report.push(Object.assign({ id: J.id, slots: Object.keys(J.files), json: J.json != null, rels: J.used.map(f => path.relative(INBOX, f).split(path.sep).join('/')) }, r));
  console.log(`${r.ok ? '✅' : '❌'} ${J.id} ${r.ok ? r.name : (r.msg || []).join(' / ')}`);
}
srv.close();
const dirs = d => fs.readdirSync(d, { withFileTypes: true }).filter(e => e.isDirectory() && !e.name.startsWith('.')).map(e => path.join(d, e.name));
const prune = d => { for (const x of dirs(d)) { prune(x); if (!fs.readdirSync(x).length) fs.rmdirSync(x); } };
if (fs.existsSync(INBOX)) prune(INBOX);

/* ---------- 結果:寫在 inbox/README.md 最下面(手機打開這個資料夾就看得到),也印出來 ---------- */
const when = new Date().toLocaleString('zh-TW', { timeZone: 'Asia/Taipei', hour12: false });
const md = [`## 上次自動處理:${when}(台灣時間)`, ''];
for (const r of report) {
  const what = [...(r.json ? ['JSON'] : []), ...r.slots.map(k => ZH[k])].join('、');
  if (r.ok) {
    md.push(`- ✅ **${r.id} ${r.name}**:${r.isNew ? '新建' : '覆蓋'}(${what})`);
    for (const t of [...(r.pics || []), ...(r.warn || [])]) md.push(`  - ${t}`);
  } else {
    md.push(`- ❌ **${r.id}**:沒有存(${what});檔案留在 inbox:${r.rels.map(x => '`' + x + '`').join('、')}`);
    for (const t of (r.msg && r.msg.length ? r.msg : ['沒有可以存的內容'])) md.push(`  - ${t}`);
  }
}
for (const [rel, why] of skipped) md.push(`- ❓ \`${rel}\`:${why}(檔案留在 inbox)`);
const text = md.join('\n') + '\n';
const old = fs.existsSync(README) ? fs.readFileSync(README, 'utf8') : '# 📥 怪獸圖上傳信箱\n';
fs.writeFileSync(README, (old.includes(MARK) ? old.slice(0, old.indexOf(MARK)) : old.replace(/\s*$/, '\n\n')) + MARK + '\n' + text);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, text);
console.log('\n' + text);
process.exit(report.every(r => r.ok) && !skipped.length ? 0 : 1);
