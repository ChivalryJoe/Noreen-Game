// 電腦端「進貨」:npm run ingest
//   1. git pull(成品倉庫 Noreen-Game 和上傳倉庫 Noreen-Game-inbox,只接受快轉)
//   2. 掃上傳倉庫的 inbox/<角色ID>/:圖片(<id>_<slot>.<時間>.<ext>)、資料修改檔(<id>_spec.<時間>.json)、驗收檔(<id>_accept.<時間>.json)
//   3. 用無頭 Chrome 去背、切格、對齊 92% 基準線、檢查碰邊 / 腳底 / 大小(演算法在 upload.js 的 U.v2)
//   4. 成品放進 assets/、原圖搬到上傳倉庫的 raw/、更新 spec.json 和 eel_adventure/progress.json、量容量
//   5. 先印報告,再問要不要寫入並 commit / push;回答不要 = 什麼都不改(下次重新處理)
// 電腦上自己放檔案進 inbox/<id>/ 也一樣處理(檔名沒有時間的 <id>_<slot>.png 會用檔案時間補上)。
// 用法:node eel_adventure/tools/ingest.mjs [--inbox 上傳倉庫資料夾] [--yes] [--dry] [--no-git] [--accept ID[:slot,slot]|all] [--compact [--compact-yes]]
// 不用裝套件:Node 18 以上 + Chrome 或 Edge(找不到時用環境變數 CHROME_PATH 指定)。Token 不會用到:git 用你自己的帳號。
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import vm from 'node:vm';
import readline from 'node:readline';
import { createRequire } from 'node:module';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chrome, serve } from './lib.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), EEL = path.resolve(HERE, '..'), ROOT = path.dirname(EEL);
const SL = createRequire(import.meta.url)('../slots.js');
const argv = process.argv.slice(2), flag = n => argv.includes(n), opt = n => { const i = argv.indexOf(n); return i < 0 ? null : argv[i + 1]; };
const REPO = path.resolve(opt('--inbox') || process.env.EEL_INBOX_REPO || path.join(ROOT, '..', 'Noreen-Game-inbox'));
const INBOX = path.join(REPO, 'inbox'), RAW = path.join(REPO, 'raw'), PROGRESS = path.join(EEL, 'progress.json');
const DRY = flag('--dry'), YES = flag('--yes'), NOGIT = flag('--no-git');
const LIMIT_MB = 500, MAX_IMG = 40 << 20, MAX_JSON = 64 << 10, COMPACT_GAP_DAYS = 14;
const out = [], say = (...a) => { const s = a.join(' '); out.push(s); console.log(s); };
const rd = f => JSON.parse(fs.readFileSync(f, 'utf8')), jstr = o => JSON.stringify(o, null, 2) + '\n';

if (flag('--help') || flag('-h')) { console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(0, 13).join('\n')); process.exit(0); }

/* ---------- 用同一份 core.js 檢查規格(不重寫一份) ---------- */
const sandbox = { window: {}, console }; vm.runInNewContext(fs.readFileSync(path.join(EEL, 'core.js'), 'utf8'), sandbox);
const EA = sandbox.window.EA, man = rd(path.join(EEL, 'manifest.json'));
const entries = [...man.heroes, ...man.minions, ...man.minibosses, ...man.bosses];
const specPath = id => path.join(EEL, SL.entry(man, id).spec), assetDir = id => path.dirname(specPath(id));
const git = (cwd, ...a) => execFileSync('git', ['-c', 'core.quotepath=off', ...a], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const errLine = e => String(e.stderr || e.message).split('\n').find(l => l.trim() && !/^warning:/i.test(l)) || '(沒有訊息)';
const isGit = d => fs.existsSync(path.join(d, '.git'));
const walkFiles = d => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.name.startsWith('.') ? [] : e.isDirectory() ? walkFiles(path.join(d, e.name)) : [path.join(d, e.name)]) : [];
const mb = n => +(n / 1048576).toFixed(1);

/* ---------- 0. 準備 ---------- */
if (!fs.existsSync(REPO)) { console.error(`找不到上傳倉庫資料夾:${REPO}\n先 git clone 你的私有上傳倉庫放在那裡,或用 --inbox 指定資料夾(做法寫在 eel_adventure/README.md 的「手機上傳」)。`); process.exit(1); }
fs.mkdirSync(INBOX, { recursive: true });
if (!NOGIT) for (const [name, d] of [['成品倉庫', ROOT], ['上傳倉庫', REPO]]) {
  if (!isGit(d)) { say(`ℹ️ ${name}不是 git 資料夾,跳過 pull`); continue; }
  try { const r = git(d, 'pull', '--ff-only'); say(`⬇️ ${name} git pull:${r.split('\n').pop()}`); } catch (e) { console.error(`❌ ${name} git pull 失敗(只接受快轉):\n${String(e.stderr || e.message).trim()}\n先在 ${d} 解決,再跑一次。`); process.exit(1); }
}

/* ---------- 1. 掃 inbox,驗證每個檔案(上傳倉庫是不可信的:任何人拿到 Token 都能放東西進來) ---------- */
const skipped = [], pendingImgs = new Map(), specPatches = new Map(), accepts = new Map();      // id → …
const sniff = f => { const b = Buffer.alloc(12), fd = fs.openSync(f, 'r'); fs.readSync(fd, b, 0, 12, 0); fs.closeSync(fd); return b.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])) ? 'png' : b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff ? 'jpg' : b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP' ? 'webp' : null; };
const stampOf = f => SL.stamp(fs.statSync(f).mtime);      // 檔名沒寫時間時用檔案時間
for (const f of walkFiles(INBOX)) {
  const rel = path.relative(INBOX, f).split(path.sep).join('/'), parts = rel.split('/'), base = parts[parts.length - 1];
  if (/^readme(\.md)?$/i.test(base)) continue;
  const st = fs.lstatSync(f); if (!st.isFile()) { skipped.push([rel, '不是一般檔案(捷徑或資料夾)']); continue; }
  if (parts.length > 2) { skipped.push([rel, '放太深了:要是 inbox/<角色ID>/檔名']); continue; }
  const dirId = parts.length === 2 ? parts[0] : null;
  let m;
  if ((m = /^([A-Za-z0-9_]+?)_(spec|accept)(?:\.(\d{8}-\d{6}))?\.json$/.exec(base))) {
    const [, id, kind, stamp = stampOf(f)] = m;
    if (!SL.idOk(man, id)) { skipped.push([rel, `不認得的角色 ID:${id}`]); continue; }
    if (dirId && dirId !== id) { skipped.push([rel, `資料夾 ${dirId} 和檔名的角色 ${id} 不同`]); continue; }
    if (st.size > MAX_JSON) { skipped.push([rel, `資料檔太大(${st.size} 位元組,上限 ${MAX_JSON})`]); continue; }
    let j; try { j = JSON.parse(fs.readFileSync(f, 'utf8').replace(/^﻿/, '')); } catch { skipped.push([rel, 'JSON 格式錯誤']); continue; }
    if (!j || typeof j !== 'object' || Array.isArray(j)) { skipped.push([rel, 'JSON 要是一個 { … } 物件']); continue; }
    (kind === 'spec' ? specPatches : accepts).set(id, [...((kind === 'spec' ? specPatches : accepts).get(id) || []), { f, rel, stamp, j }]); continue;
  }
  const p = SL.parseName(man, base) || (() => { const m2 = /^([A-Za-z0-9_]+?)_([a-z_]+)\.(png|jpe?g|webp)$/i.exec(base); const q = m2 && SL.parseName(man, `${m2[1]}_${m2[2]}.${stampOf(f)}.${m2[3]}`); return q; })();
  if (!p) { skipped.push([rel, '檔名看不懂:要是 <角色ID>_<種類>.<yyyyMMdd-HHmmss>.<png|jpg|webp>,種類是 ' + Object.keys(man.slots).join(' / ')]); continue; }
  if (dirId && dirId !== p.id) { skipped.push([rel, `資料夾 ${dirId} 和檔名的角色 ${p.id} 不同`]); continue; }
  if (st.size > MAX_IMG) { skipped.push([rel, `檔案太大(${mb(st.size)} MB,上限 ${mb(MAX_IMG)} MB)`]); continue; }
  const kind = sniff(f);
  if (!kind || kind !== p.ext) { skipped.push([rel, kind ? `副檔名是 .${p.ext},內容其實是 ${kind}` : '內容不是 PNG、JPG 或 WebP 圖片']); continue; }
  const L = pendingImgs.get(p.id) || pendingImgs.set(p.id, new Map()).get(p.id); (L.get(p.slot) || L.set(p.slot, []).get(p.slot)).push({ f, rel, name: SL.fileName(p.id, p.slot, p.stamp, p.ext), stamp: p.stamp, renamedFrom: base !== SL.fileName(p.id, p.slot, p.stamp, p.ext) ? base : null });
}

/* ---------- 2. 讀現況 ---------- */
let prog = fs.existsSync(PROGRESS) ? rd(PROGRESS) : { version: 1, characters: {}, storage: {} };
prog.characters = prog.characters || {}; prog.storage = prog.storage || {};
const oldProg = JSON.stringify(prog);
const specs = {}, specTouched = new Set(), writes = [], moves = [], removes = [], notes = [], pre = new Set();
for (const e of entries) specs[e.id] = rd(path.join(EEL, e.spec));
const ch = id => prog.characters[id] = prog.characters[id] || { slots: {} };
const sl = (id, k) => ch(id).slots[k] = ch(id).slots[k] || {};
const clone = o => JSON.parse(JSON.stringify(o));

/* ---------- 3. 資料修改檔:只收白名單欄位,合併後用 checkSpec 驗收 ---------- */
const TXT = ['name', 'name_en', 'magic_element', 'melee_name', 'melee_desc', 'magic_name', 'magic_desc', 'ultimate_name', 'ultimate_desc'];
const NUM = { hp: [1, 9999], atk: [0, 99], speed: [.1, 30], mp: [0, 999], jump: [1, 30] };
function applyPatch(spec, j, why, rej) {      // 回傳新的 spec(沒改到原本的);不認得的欄位略過記在 why;認得的欄位但值不合規記在 rej(整份不套用)
  const s = clone(spec);
  for (const [k, v] of Object.entries(j)) {
    if (TXT.includes(k)) { if (typeof v === 'string' && v.length <= 300) s[k] = v; else rej.push(`${k} 要是 300 字以內的文字`); }
    else if (k === 'ai' || k === 'ultimate_kind') s[k] = v;      // 值交給 checkSpec
    else if (k === 'hover_height') { if (s.role !== 'hero' && typeof v === 'number' && v >= 0 && v <= EA.HOVER_MAX) s.hover_height = v; else rej.push(`hover_height 要是 0~${EA.HOVER_MAX} 的數字(主角不能用)`); }
    else if (k === 'stats' && v && typeof v === 'object') for (const [a, n] of Object.entries(v)) { if (NUM[a] && typeof n === 'number' && n >= NUM[a][0] && n <= NUM[a][1]) s.stats[a] = n; else rej.push(`stats.${a} 不合規格`); }
    else if (k === 'attacks' && v && typeof v === 'object' && !Array.isArray(v)) s.attacks = v;      // 內容交給 checkSpec
    else if (k === 'box' && Array.isArray(v) && v.length === 2 && v.every(n => typeof n === 'number' && n > 0 && n <= 600)) s.box = v;
    else if (k === 'draw_h' && typeof v === 'number' && v >= 20 && v <= 800) s.draw_h = v;
    else if (['box', 'draw_h'].includes(k)) rej.push(`${k} 不合規格`);
    else if (k === 'animations' && v && typeof v === 'object') {
      for (const [a, x] of Object.entries(v)) {
        if (!EA.ACTIONS.includes(a) || !x || typeof x !== 'object' || !s.animations[a]) { why.push(`animations.${a} 不認得`); continue; }
        for (const [f, y] of Object.entries(x)) { if (['fps', 'frame_ms', 'hit_frames', 'key_timings'].includes(f)) s.animations[a][f] = y; else why.push(`animations.${a}.${f} 不能用資料修改檔改`); }      // file、frame_w、baseline 這些由 ingest 自己管
      }
    } else why.push(`欄位 ${k} 不能用資料修改檔改(已略過)`);      // json_file、portrait、id、role… 一律不收,也就沒有路徑穿越的路
  }
  return s;
}
for (const [id, L] of specPatches) {
  let s = specs[id]; const why = [];
  for (const P of L.sort((a, b) => a.stamp < b.stamp ? -1 : 1)) {
    const w = [], rj = [], ns = applyPatch(s, P.j, w, rj);
    if (rj.length) { notes.push(`❌ ${id} 的資料修改檔 ${P.rel} 有不合規格的值,整份不套用:${rj.join('、')}`); skipped.push([P.rel, '資料不合規格:' + rj[0]]); continue; }
    const bad = EA.checkSpec(Object.assign(clone(ns), { _path: SL.entry(man, id).spec }), { man });
    if (bad.length) { notes.push(`❌ ${id} 的資料修改檔 ${P.rel} 不合規格,整份不套用:${bad.join(';')}`); skipped.push([P.rel, '資料不合規格:' + bad[0]]); continue; }
    s = ns; why.push(...w); removes.push(P.f); notes.push(`✅ ${id} 套用資料修改檔 ${P.rel}${w.length ? '(略過:' + w.join('、') + ')' : ''}`);
  }
  if (JSON.stringify(s) !== JSON.stringify(specs[id])) { specs[id] = s; specTouched.add(id); }
}

/* ---------- 4. 圖片:每種圖只用最新的一張,舊的算「被取代」;交給無頭 Chrome 處理 ---------- */
const jobs = [], superseded = [];
for (const [id, M] of pendingImgs) {
  const slots = [];
  for (const [slot, L] of M) { L.sort((a, b) => a.stamp < b.stamp ? -1 : a.stamp > b.stamp ? 1 : 0); const last = L.pop(); superseded.push(...L.map(x => ({ id, slot, ...x }))); slots.push({ slot, ...last }); }
  const A = specs[id].animations; jobs.push({ id, slots, frame_w: A.frame_w, frame_h: A.frame_h, body_frac: A.body_frac || null, body_ref: A.body_ref || null });
}
const exe = jobs.length && chrome();
if (jobs.length && !exe) { console.error('找不到 Chrome 或 Edge:請設定環境變數 CHROME_PATH'); process.exit(1); }
let cur = null, finish = null;
const srv = serve(ROOT, (q, s, u, end) => {
  if (u === '/__job' && cur) { end(200, JSON.stringify({ id: cur.id, frame_w: cur.frame_w, frame_h: cur.frame_h, body_frac: cur.body_frac, body_ref: cur.body_ref, slots: cur.slots.map(x => ({ slot: x.slot, url: '/__in/' + x.slot })) }), 'application/json'); return true; }
  if (u.startsWith('/__in/') && cur) { const x = cur.slots.find(y => y.slot === u.slice(6)); if (!x) { end(404); return true; } end(200, fs.readFileSync(x.f), 'application/octet-stream'); return true; }
  if (u === '/__done' && q.method === 'POST') { let b = ''; q.setEncoding('utf8'); q.on('data', c => { b += c; }); q.on('end', () => { end(204); let r; try { r = JSON.parse(b); } catch { r = { ok: false, msg: ['回報看不懂'] }; } if (finish) finish(r); }); return true; }
  if (q.method !== 'GET') { end(405); return true; }      // 這個伺服器只讀,存檔都由 node 自己做
  return false;
});
function runChrome(J, port) {
  return new Promise(res => {
    cur = J; const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'eel-ingest-'));
    const p = spawn(exe, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', `--user-data-dir=${tmp}`, ...(process.platform === 'linux' ? ['--no-sandbox', '--disable-dev-shm-usage'] : []), `http://127.0.0.1:${port}/eel_adventure/tools/upload.html?auto=2`], { stdio: 'ignore' });
    const done = r => { clearTimeout(t); finish = null; cur = null; p.kill(); setTimeout(() => { try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { } res(r); }, 800); };
    const t = setTimeout(() => done({ ok: false, msg: ['處理太久(超過 5 分鐘),停掉了'] }), 300000);
    finish = done; p.on('exit', c => { if (finish === done) done({ ok: false, msg: [`Chrome 停掉了(${c})`] }); });
  });
}
const results = new Map();      // id → 回報
if (jobs.length) { await new Promise(r => srv.listen(0, '127.0.0.1', r)); for (const J of jobs) { say(`🖼️ 處理 ${J.id}(${J.slots.map(x => x.slot).join('、')})…`); results.set(J.id, await runChrome(J, srv.address().port)); } srv.close(); }

/* ---------- 5. 套用結果(都先放在記憶體,使用者同意才寫) ---------- */
const hueGap = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
const levelOf = cs => cs.some(c => c.level === 'error') ? 'error' : cs.some(c => c.level === 'warn') ? 'warn' : 'ok';
const stampNow = new Date().toISOString();
for (const J of jobs) {
  const R = results.get(J.id), e = SL.entry(man, J.id);
  if (!R || !R.ok) { for (const x of J.slots) { Object.assign(sl(J.id, x.slot), { state: 'error', stamp: x.stamp, original: x.name, checks: [{ level: 'error', msg: (R && R.msg || ['沒有回報']).join(' / ') }], accepted: false }); moves.push({ id: J.id, f: x.f, name: x.name }); } continue; }
  let s = clone(specs[J.id]);
  const byId = Object.fromEntries(R.results.map(r => [r.slot, r])), portraitHue = (byId.portrait && byId.portrait.hue != null) ? byId.portrait.hue : (ch(J.id).slots.portrait || {}).hue;
  for (const x of J.slots) {
    const r = byId[x.slot] || { checks: [{ level: 'error', msg: '沒有處理結果' }], png: null }, checks = r.checks.slice(), def = man.slots[x.slot];
    if (x.slot !== 'portrait' && def.bg === 'white' && portraitHue != null && r.hue != null && hueGap(portraitHue, r.hue) > 50) checks.push({ level: 'warn', msg: `主色調和主圖差很多(色相差 ${Math.round(hueGap(portraitHue, r.hue))}°),確認是不是同一隻` });
    if (x.renamedFrom) checks.push({ level: 'warn', msg: `檔名沒有時間,用檔案時間 ${x.stamp} 補上(原名 ${x.renamedFrom})` });
    const level = levelOf(checks), rec = sl(J.id, x.slot);
    Object.assign(rec, { state: level === 'error' ? 'error' : level === 'warn' ? 'warn' : 'ok', stamp: x.stamp, original: x.name, checks, accepted: false, processed: stampNow });
    if (r.hue != null) rec.hue = r.hue; else delete rec.hue;
    moves.push({ id: J.id, f: x.f, name: x.name, error: level === 'error' });
    if (level === 'error' || !r.png) continue;
    const file = SL.assetFile(man, J.id, x.slot), A = s.animations; rec.out = file; rec.size = r.out || [256, 256];
    writes.push({ f: path.join(assetDir(J.id), file), bytes: Buffer.from(r.png, 'base64'), id: J.id });
    if (x.slot === 'portrait') s.portrait = file;
    else if (def.action) {
      const a = A[def.action] = A[def.action] || { frames: 6 }; Object.assign(a, { file, direction: 'left_to_right', baseline: 0.92 });
      if (r.out && (r.out[0] !== A.frame_w || r.out[1] !== A.frame_h)) Object.assign(a, { frame_w: r.out[0], frame_h: r.out[1] }); else { delete a.frame_w; delete a.frame_h; }
      if (def.action === 'hurt') a.rows = 2;
      if (x.slot === 'idle' && r.bodyFrac) { A.body_frac = r.bodyFrac; A.body_ref = r.ref; }      // body_ref:待機第 1 格的 [寬高比, 身高比例],其他動作圖靠它對齊大小
    } else s[x.slot] = { file, frame_w: r.out[0], frame_h: r.out[1], rows: def.rows.map(q => q.name), frames: def.rows.map(q => q.frames) };      // fx / ultimate_fx:先記下來,引擎還沒用
  }
  const bad = EA.checkSpec(Object.assign(clone(s), { _path: e.spec }), { man });
  if (bad.length) { notes.push(`❌ ${J.id} 處理後的 spec 不合規格,這隻全部不寫:${bad.join(';')}`); for (const x of J.slots) { const rec = sl(J.id, x.slot); rec.state = 'error'; rec.checks = (rec.checks || []).concat([{ level: 'error', msg: 'spec 不合規格:' + bad[0] }]); delete rec.out; } for (let i = writes.length - 1; i >= 0; i--) if (writes[i].id === J.id) writes.splice(i, 1); continue; }
  if (JSON.stringify(s) !== JSON.stringify(specs[J.id])) { specs[J.id] = s; specTouched.add(J.id); }
}
for (const x of superseded) { const rec = sl(x.id, x.slot); rec.superseded = [...new Set([...(rec.superseded || []), x.name])]; moves.push({ id: x.id, f: x.f, name: x.name }); }

/* ---------- 6. 驗收:先驗收主圖,其他圖才能驗收 ---------- */
function accept(id, which, from) {
  const C = ch(id).slots, want = which && which.length ? which : Object.keys(C).filter(k => ['ok', 'warn'].includes(C[k].state));
  for (const k of [...want].sort((a, b) => (a === 'portrait' ? -1 : 0) - (b === 'portrait' ? -1 : 0))) {
    const r = C[k]; if (!r || !['ok', 'warn'].includes(r.state)) { notes.push(`⚠️ ${id} ${k}:現在是「${r ? r.state : '沒有圖'}」,不能驗收(${from})`); continue; }
    if (k !== 'portrait' && SL.required(man, specs[id]).includes('portrait') && !(C.portrait && C.portrait.accepted)) { notes.push(`⚠️ ${id} ${k}:主圖還沒驗收,先驗收主圖(${from})`); continue; }
    if (!r.accepted) { r.accepted = true; r.acceptedAt = stampNow; notes.push(`🏁 ${id} ${k} 驗收完成(${from})`); }
  }
}
for (const [id, L] of accepts) for (const P of L.sort((a, b) => a.stamp < b.stamp ? -1 : 1)) {
  const w = Array.isArray(P.j.accept) ? P.j.accept.filter(k => typeof k === 'string' && Object.prototype.hasOwnProperty.call(man.slots, k)) : null;
  if (!w) { skipped.push([P.rel, '驗收檔要是 {"accept":["idle","walk"]}']); continue; }
  accept(id, w, P.rel); removes.push(P.f);
}
if (opt('--accept')) {
  const [who, ks] = opt('--accept').split(':'), ids = who === 'all' ? entries.map(e => e.id) : [who];
  for (const id of ids) { if (!SL.idOk(man, id)) { console.error('不認得的角色 ID:' + id); process.exit(1); } accept(id, ks ? ks.split(',') : null, '--accept'); }
}

/* ---------- 7. 重算進度:每隻角色每個必要 slot 的狀態 ---------- */
const stageSum = {};
for (const e of entries) {
  const spec = specs[e.id], req = SL.required(man, spec), C = ch(e.id), S = C.slots; Object.assign(C, { role: spec.role, stage: spec.stage, required: req });
  for (const k of Object.keys(man.slots)) {
    const r = S[k] || (S[k] = {}), A = spec.animations, has = k === 'portrait' ? spec.portrait : man.slots[k].action ? (A[man.slots[k].action] || {}).file : (spec[k] || {}).file;
    const exists = has && fs.existsSync(path.join(assetDir(e.id), has));
    if (!r.state) r.state = exists ? 'ok' : 'missing', r.legacy = exists ? true : undefined;      // 以前用舊流程上傳過的圖:算「已處理」,但沒有檢查紀錄
    else if (!exists && ['ok', 'warn'].includes(r.state) && !specTouched.has(e.id) && !writes.some(w => w.id === e.id)) r.state = 'missing';
    if (r.accepted && ['ok', 'warn'].includes(r.state)) r.state = 'accepted';
    if (r.state === 'accepted' && !r.accepted) r.state = 'ok';
    if (r.state === 'missing') for (const f of ['stamp', 'original', 'out', 'checks', 'hue', 'processed']) delete r[f];
    if (r.legacy === undefined) delete r.legacy;
  }
  const needed = req.map(k => S[k].state), Sg = stageSum[spec.stage] = stageSum[spec.stage] || { required: 0, accepted: 0, done: 0, error: 0 };
  Sg.required += req.length; Sg.accepted += needed.filter(x => x === 'accepted').length; Sg.done += needed.filter(x => ['ok', 'warn', 'accepted'].includes(x)).length; Sg.error += needed.filter(x => x === 'error').length;
}
prog.stages = stageSum;

/* ---------- 8. 容量:raw/ 和上傳倉庫實際大小 ---------- */
const dirSize = d => walkFiles(d).reduce((a, f) => a + fs.statSync(f).size, 0);
function repoSizeMb() {      // GitHub 回報的大小(KB,慢幾小時才更新)比較準;沒有 gh 就量本機 .git
  try { const url = git(REPO, 'remote', 'get-url', 'origin'), m = /github\.com[:/]([^/]+)\/([^/.]+)(\.git)?$/.exec(url); if (m && !NOGIT) { const kb = +execFileSync('gh', ['api', `repos/${m[1]}/${m[2]}`, '--jq', '.size'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); if (kb >= 0) return { mb: mb(kb * 1024), source: 'GitHub(gh api,會慢幾小時更新)' }; } } catch { }
  return { mb: mb(dirSize(path.join(REPO, '.git'))), source: '本機 .git 資料夾' };
}
const rawBefore = dirSize(RAW), rawAfter = rawBefore + moves.reduce((a, m) => a + fs.statSync(m.f).size, 0), rs = repoSizeMb();
const lastCompact = prog.storage.last_compact;
prog.storage = { limit_mb: LIMIT_MB, raw_mb: mb(rawAfter), repo_mb: rs.mb, repo_source: rs.source, measured: stampNow, ...(lastCompact ? { last_compact: lastCompact } : {}) };
const over = { raw: prog.storage.raw_mb >= LIMIT_MB, repo: prog.storage.repo_mb >= LIMIT_MB };

/* ---------- 9. 報告 ---------- */
const ICON = { ok: '✅', warn: '⚠️', error: '❌', accepted: '🏁', waiting: '📥', missing: '⬜' };
say('\n════════ 進貨報告 ════════');
for (const J of jobs) { say(`\n【${J.id}】${SL.entry(man, J.id).name}`); for (const x of J.slots) { const r = ch(J.id).slots[x.slot]; say(`  ${ICON[r.state]} ${x.slot}(${x.name})${r.out ? ' → ' + r.out : ''}`); for (const c of r.checks || []) say(`      ${c.level === 'error' ? '❌' : '⚠️'} ${c.msg}`); } }
for (const x of superseded) say(`  ♻️ ${x.id} ${x.slot}:${x.name} 被更新的圖取代(原圖仍存進 raw/)`);
for (const n of notes) say('  ' + n);
for (const [rel, why] of skipped) say(`  ❓ ${rel}:${why}(檔案留在 inbox,不處理)`);
say(`\n📊 進度:${Object.entries(stageSum).map(([k, v]) => `第 ${k} 關 ${v.accepted}/${v.required} 驗收・${v.done} 已處理${v.error ? '・' + v.error + ' ❌' : ''}`).join(';')}`);
say(`💾 容量:raw/ ${prog.storage.raw_mb} MB・上傳倉庫 ${prog.storage.repo_mb} MB(${rs.source})`);
if (over.raw) say(`🔴 raw/ 超過 ${LIMIT_MB} MB:到儀表板按「清理已驗收原圖」,或在這裡跑 --accept 之後刪掉已驗收的原圖。`);
if (over.repo) say(`🔴 上傳倉庫超過 ${LIMIT_MB} MB:刪檔不會讓倉庫變小,要壓縮歷史(inbox 清空後這支程式會問你)。`);
const stable = o => { const c = clone(o); delete c.generated; if (c.storage) delete c.storage.measured; return JSON.stringify(c); };
prog.version = 1; prog.generated = stampNow;
const progChanged = stable(prog) !== stable(JSON.parse(oldProg));
const changes = writes.length + specTouched.size + moves.length + removes.length + (progChanged ? 1 : 0);
if (!changes && !flag('--compact')) { say('\n沒有任何變更(已經是最新)。'); process.exit(0); }

/* ---------- 10. 問 → 寫入 → commit / push ---------- */
const ask = q => new Promise(res => { if (!process.stdin.isTTY) return res(''); const rl = readline.createInterface({ input: process.stdin, output: process.stdout }); rl.question(q, a => { rl.close(); res(a.trim().toLowerCase()); }); });
let ans = DRY ? 'n' : YES ? 'y' : await ask('\n要寫入並 commit + push 嗎?  y = 全做 / l = 只寫入不 commit / n = 什麼都不改(下次重新處理)  [y/l/N] ');
if (DRY) say('\n(--dry:只看報告,沒有改任何檔案)');
if (!['y', 'l'].includes(ans)) { say(DRY ? '' : '已取消:什麼都沒改,inbox 裡的檔案還在,下次會重新處理。'); process.exit(0); }
const atomic = (f, b) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f + '.tmp', b); fs.renameSync(f + '.tmp', f); };
for (const w of writes) atomic(w.f, w.bytes);
for (const id of specTouched) atomic(specPath(id), jstr(specs[id]));
for (const m of moves) { const dst = path.join(RAW, m.id, m.name); fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.copyFileSync(m.f, dst); fs.rmSync(m.f, { force: true }); }
for (const f of removes) fs.rmSync(f, { force: true });
for (const d of fs.existsSync(INBOX) ? fs.readdirSync(INBOX, { withFileTypes: true }).filter(x => x.isDirectory()) : []) { const p = path.join(INBOX, d.name); if (!fs.readdirSync(p).length) fs.rmdirSync(p); }
atomic(PROGRESS, jstr(prog));
say(`\n💾 已寫入:${writes.length} 張成品、${specTouched.size} 份 spec、${moves.length} 張原圖搬進 raw/、progress.json`);

if (ans === 'y' && !NOGIT) {
  const ids = [...new Set([...jobs.map(j => j.id), ...specTouched])].join('、') || '進度';
  for (const [name, d, paths, msg] of [['成品倉庫', ROOT, ['eel_adventure/assets', 'eel_adventure/progress.json'], `ingest:${ids}`], ['上傳倉庫', REPO, ['inbox', 'raw'], `ingest:${ids}(原圖進 raw)`]]) {
    if (!isGit(d)) continue;
    try {
      const own = d === REPO;      // 上傳倉庫整個都歸 ingest 管;成品倉庫只動冒險的 assets 和 progress.json(你其他沒 commit 的檔案不碰)
      git(d, 'add', '-A', ...(own ? [] : ['--', ...paths]));
      if (!git(d, 'status', '--porcelain', ...(own ? [] : ['--', ...paths]))) { say(`  ${name}:沒有要 commit 的`); continue; }
      git(d, 'commit', '-m', msg, ...(own ? [] : ['--', ...paths])); say(`  ✅ ${name} commit:${msg}`);
      try { git(d, 'push'); say(`  ✅ ${name} push 完成`); } catch (e) { say(`  ❌ ${name} push 失敗(commit 還在本機,可以自己 git push):${errLine(e)}`); }
    } catch (e) { say(`  ❌ ${name} commit 失敗:${errLine(e)}`); }
  }
}

/* ---------- 11. 壓縮歷史:上傳倉庫 ≥ 500 MB、inbox 空了、上次壓縮超過 14 天才問 ---------- */
export function compactHistory(dir) {      // 孤兒 commit 取代整個歷史,--force-with-lease 推上去,再 gc。要先確認沒有人正在上傳
  const br = git(dir, 'rev-parse', '--abbrev-ref', 'HEAD');
  if (git(dir, 'status', '--porcelain')) throw new Error('工作資料夾有沒 commit 的變更,先處理');
  git(dir, 'fetch', 'origin'); if (git(dir, 'rev-parse', 'HEAD') !== git(dir, 'rev-parse', `origin/${br}`)) throw new Error('本機和 GitHub 不一樣(有人剛上傳?),先 git pull');
  git(dir, 'checkout', '--orphan', '_squash'); git(dir, 'add', '-A'); git(dir, 'commit', '-m', `壓縮歷史(${new Date().toISOString().slice(0, 10)})`, '--allow-empty');
  git(dir, 'branch', '-D', br); git(dir, 'branch', '-m', br); git(dir, 'push', '--force-with-lease', 'origin', br);
  git(dir, 'reflog', 'expire', '--expire=now', '--all'); git(dir, 'gc', '--prune=now', '--aggressive');
}
const inboxEmpty = !walkFiles(INBOX).length, days = prog.storage.last_compact ? (Date.now() - Date.parse(prog.storage.last_compact)) / 864e5 : Infinity;
if (isGit(REPO) && !NOGIT && (flag('--compact') || (over.repo && inboxEmpty && days >= COMPACT_GAP_DAYS))) {
  const a = flag('--compact-yes') ? 'yes' : YES && !flag('--compact') ? 'n' : await ask(`\n上傳倉庫現在 ${prog.storage.repo_mb} MB(超過 ${LIMIT_MB} MB)。要壓縮歷史來釋放空間嗎?\n這會用「只有一個 commit」取代整個歷史,GitHub 要幾小時到幾天才會真的回收空間。確定請輸入 yes:`);
  if (a === 'yes') { try { compactHistory(REPO); prog.storage.last_compact = new Date().toISOString(); atomic(PROGRESS, jstr(prog)); say('✅ 歷史壓縮完成。數字要等 GitHub 回收空間才會降,14 天內不會再問。'); } catch (e) { say('❌ 壓縮沒成功:' + errLine(e)); } } else say('沒有壓縮。');
}
else if (over.repo && !inboxEmpty) say('ℹ️ 上傳倉庫太大,但 inbox 還有檔案;等 inbox 清空再問壓縮歷史。');
else if (over.repo && days < COMPACT_GAP_DAYS) say(`ℹ️ 上次壓縮是 ${Math.floor(days)} 天前,GitHub 還在回收空間,先不重問。`);
