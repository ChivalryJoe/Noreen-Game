'use strict';
/* ===== 存檔保護層(階段 1,見 09-前端重構共識.md) =====
   主存檔:localStorage 'eel_<名字>'(ver 4 起只放輕量資料);明信片與貼紙的圖:IndexedDB 'art'(每人一筆);
   遷移前備份:IndexedDB 'backups'(每人最近 3 份)。原則:備份成功才遷移;讀不到的圖不覆蓋、不刪除。 */
const SAVE_VER = 4, KEEP_BACKUPS = 3, LS_LIMIT = 2.5e6;   // shortcut: iPad Safari localStorage 約 5 MB(UTF-16 ≈ 250 萬字),用字數估用量;換平台時改用實測值

// 全部欄位與預設值(只補 undefined,不動 null:農場/牧場/工廠是 null 代表「第一次進去要送禮」)
const SAVE_SCHEMA = () => ({
  style: 'plush', active: 'a', inv: {}, recipes: [], dishes: {}, outfits: [], stamps: [], friends: [], cards: {}, stickers: {},
  played: {}, settings: { mute: false }, prog: {}, shards: 0, resume: null, farm: null, ranch: null, factory: null, daily: null,
  recipeSrc: {}, festivals: {}, best: {}, comp: null, rare: {}, mastery: {}, mg: { tab: 'diff', next: {} }, bee: 0
});
const SAVE_MIGRATIONS = {
  2: d => { d.resume = d.resume || null; d.shards = d.shards || 0; },
  3: d => { d.farm = d.farm || null; d.daily = d.daily || null; },
  4: d => { if (!d.mg || typeof d.mg.next !== 'object') d.mg = { tab: 'diff', next: {} }; }   // 舊的 S.mg.next 是數字(單一序列),改成各遊戲各自的進度
};
function migrateSave(d) {      // 純函式:補欄位 + 依序升版(不碰圖片)
  d.ver = d.ver || 1;
  for (let v = d.ver + 1; v <= SAVE_VER; v++) { SAVE_MIGRATIONS[v](d); d.ver = v; }
  const def = SAVE_SCHEMA(); Object.keys(def).forEach(k => { if (d[k] === undefined) d[k] = def[k]; });
  return d;
}

/* ---------- 圖片拆開 / 合併 ---------- */
const ART_PH = '<rect width="600" height="400" fill="#eee"/><text x="300" y="215" font-size="40" text-anchor="middle" fill="#888">需要從備份還原</text>';
const ART = { fail: false, missing: new Set(), sig: '' };      // 只在記憶體,不存檔
function splitArt(d) {      // 回傳 [輕量主存檔物件, 圖片]
  const art = { cards: {}, stickers: {} }, light = Object.assign({}, d, { cards: {}, stickers: {} });
  Object.entries(d.cards || {}).forEach(([k, c]) => { const { svg, st, ...rest } = c; light.cards[k] = rest; if (!ART.missing.has('c:' + k)) art.cards[k] = { svg, st }; });
  Object.entries(d.stickers || {}).forEach(([k, c]) => { const { svg, ...rest } = c; light.stickers[k] = rest; if (!ART.missing.has('s:' + k)) art.stickers[k] = { svg }; });
  return [light, art];
}
function joinArt(d, art) {      // 清單有、圖沒有的:放佔位圖並記下來(不刪除清單)
  ART.missing.clear();
  Object.entries(d.cards || {}).forEach(([k, c]) => { const a = art && art.cards[k]; if (a && a.svg) Object.assign(c, a); else { ART.missing.add('c:' + k); c.svg = ART_PH; } });
  Object.entries(d.stickers || {}).forEach(([k, c]) => { const a = art && art.stickers[k]; if (a && a.svg) c.svg = a.svg; else { ART.missing.add('s:' + k); c.svg = '<text x="10" y="40" font-size="30">?</text>'; } });
}
const artSig = art => Object.entries(art.cards).map(([k, a]) => k + (a.svg || '').length + ':' + JSON.stringify(a.st || '').length).join() + '|' + Object.entries(art.stickers).map(([k, a]) => k + (a.svg || '').length).join();

/* ---------- IndexedDB ---------- */
let _db;
function idb() {
  return _db || (_db = new Promise((ok, no) => {
    const r = indexedDB.open('eel', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('art'); r.result.createObjectStore('backups'); };
    r.onsuccess = () => ok(r.result); r.onerror = () => { _db = null; no(r.error); };
  }));
}
function idbDo(store, mode, fn) {
  return idb().then(db => new Promise((ok, no) => { const t = db.transaction(store, mode), s = t.objectStore(store), r = fn(s); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error); }));
}
const artGet = name => idbDo('art', 'readonly', s => s.get(name));
const artPut = (name, art) => idbDo('art', 'readwrite', s => s.put(art, name));
function backupPut(name, ver, main, art) {      // 存一份,只留最近 KEEP_BACKUPS 份
  const key = name + '@v' + ver + '@' + Date.now();
  return idbDo('backups', 'readwrite', s => s.put({ name, ver, t: Date.now(), main, art: art || null }, key))
    .then(() => backupList(name)).then(l => Promise.all(l.slice(KEEP_BACKUPS).map(b => idbDo('backups', 'readwrite', s => s.delete(b.key))))).then(() => key);
}
function backupList(name) {      // 新到舊
  return idb().then(db => new Promise((ok, no) => {
    const out = [], c = db.transaction('backups').objectStore('backups').openCursor();
    c.onsuccess = () => { const x = c.result; if (!x) return ok(out.sort((a, b) => b.t - a.t)); if (x.value.name === name) out.push(Object.assign({ key: x.key }, x.value)); x.continue(); };
    c.onerror = () => no(c.error);
  }));
}

/* ---------- 讀檔 ---------- */
// 回傳 null = 沒有這個存檔(新玩家);{ corrupt: true } = 有存檔但讀不出來(絕不可當成新玩家覆蓋)
async function loadSave(name) {
  const raw = localStorage.getItem('eel_' + name); if (!raw) return null;
  let d; try { d = JSON.parse(raw); if (!d || !d.eels) throw 0; } catch (e) { return { corrupt: true }; }      // 原檔留在原地不動;覆蓋時 writeSave 會先備份
  legacyFix(d);
  if ((d.ver || 1) < SAVE_VER) {
    const oldArt = await artGet(name).catch(() => null);
    try { await backupPut(name, d.ver || 1, raw, oldArt); }
    catch (e) { console.warn('備份失敗,這次不遷移', e); ART.missing.clear(); ART.fail = true; return fillOnly(d); }      // 備份失敗:照舊格式玩
    migrateSave(d);
    const [, art] = splitArt(d);
    try { await artPut(name, art); } catch (e) { d.ver = 3; ART.fail = true; return d; }      // 圖寫不進去:維持舊格式(圖仍在主存檔裡)
    ART.fail = false; ART.missing.clear(); ART.sig = artSig(art);
    S_write(d);
    return d;
  }
  migrateSave(d);
  let art; try { art = await artGet(name); ART.fail = false; } catch (e) { art = null; ART.fail = true; }      // 讀圖失敗:這次不寫圖,避免蓋掉
  joinArt(d, art); ART.sig = artSig(splitArt(d)[1]);
  if (ART.missing.size) setTimeout(() => saveWarn('有 ' + ART.missing.size + ' 張明信片或貼紙的圖讀不到。請家長到「設定 → 存檔保險箱」從備份還原。'), 800);
  return d;
}
function fillOnly(d) { const v = d.ver || 1; const def = SAVE_SCHEMA(); Object.keys(def).forEach(k => { if (d[k] === undefined) d[k] = def[k]; }); d.ver = Math.min(v, 3); return d; }
function legacyFix(d) {      // 原本 loadSave 裡的舊存檔改名相容
  d.friends = [...new Set((d.friends || []).map(f => f === 'majji' ? 'mochi' : f === 'cow' ? 'cowYellow' : f))];
  d.cards = d.cards || {}; d.recipeSrc = d.recipeSrc || {}; d.settings = d.settings || { mute: false };
  if (d.cards.cow && !d.cards.cowYellow) { d.cards.cowYellow = d.cards.cow; delete d.cards.cow; }
  Object.values(d.eels).forEach(e => { e.skills = e.skills || []; e.sklv = e.sklv || {}; if (typeof SKILLS !== 'undefined') SKILLS.forEach(k => { if (e.skills.includes(k) && !e.sklv[k]) e.sklv[k] = 1; }); });
  Object.values(d.cards).forEach(c => { if (c.svg) c.svg = c.svg.split('🦎').join('🩷'); });   // 舊明信片郵票上的綠蜥蜴 → 粉紅
}

/* ---------- 存檔 ---------- */
let _saveT = null, _warned = 0;
function save() { if (!S) return; clearTimeout(_saveT); _saveT = setTimeout(saveNow, 300); }      // 300 ms 內多次只寫一次
function saveNow() {
  clearTimeout(_saveT); _saveT = null; if (!S) return;
  S.t = Date.now(); S_write(S);
}
function S_write(d) {
  let light = d, art = null;
  if (d.ver >= SAVE_VER) [light, art] = splitArt(d);
  try {
    localStorage.setItem('eel_' + d.name, JSON.stringify(light));
    const n = JSON.parse(localStorage.getItem('eel_names') || '[]');
    if (!n.includes(d.name)) { n.push(d.name); localStorage.setItem('eel_names', JSON.stringify(n)); }
  } catch (e) { saveWarn('存檔失敗了(裝置空間可能滿了)!請家長到「設定 → 存檔保險箱」匯出存檔。'); return; }
  if (art && !ART.fail) { const sg = artSig(art); if (sg !== ART.sig) artPut(d.name, art).then(() => { ART.sig = sg; }).catch(() => saveWarn('明信片的圖存不進去!請家長到「設定 → 存檔保險箱」匯出存檔。')); }
  if (lsUsed() > LS_LIMIT * .8) saveWarn('存檔空間快滿了,請家長到「設定 → 存檔保險箱」匯出存檔,並刪掉不用的存檔。');
}
function lsUsed() { let n = 0; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); n += k.length + (localStorage.getItem(k) || '').length; } return n; }
function saveWarn(msg) {
  if (Date.now() - _warned < 60000) return; _warned = Date.now();      // 一分鐘內只提醒一次
  console.warn(msg); if (typeof toast === 'function') toast('⚠️ ' + msg, 6000);
}
addEventListener('pagehide', () => { if (_saveT) saveNow(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && _saveT) saveNow(); });

/* ---------- 匯出 / 匯入 / 還原 ---------- */
async function exportData(name) {      // 主存檔字串 + 圖片,一起打包
  if (S && S.name === name) saveNow();
  const main = localStorage.getItem('eel_' + name); if (!main) throw new Error('沒有這個存檔');
  const art = await artGet(name).catch(() => null);
  return { app: 'garden-eel-save', fmt: 1, name, ver: JSON.parse(main).ver || 1, savedAt: Date.now(), main, art: art || null };
}
function checkImport(o) {      // 匯入前檢查:不合格就丟錯,不寫入任何東西
  if (!o || o.app !== 'garden-eel-save' || typeof o.main !== 'string' || typeof o.name !== 'string' || !o.name.trim()) throw new Error('這不是花園鰻的存檔檔案');
  const d = JSON.parse(o.main);
  if (!d || !d.eels || !d.eels.a || !d.eels.b || !(d.ver >= 1 && d.ver <= SAVE_VER)) throw new Error('存檔內容不完整或版本不對');
  if (o.art !== null && o.art !== undefined && (typeof o.art !== 'object' || typeof o.art.cards !== 'object' || typeof o.art.stickers !== 'object')) throw new Error('明信片資料壞掉了');
  return d;
}
const saveSummary = d => ({ lv: Math.max(...Object.values(d.eels).map(e => 1 + Math.floor((e.exp || 0) / 2))), stamps: (d.stamps || []).length, friends: (d.friends || []).length, cards: Object.keys(d.cards || {}).length, t: d.t || 0 });
async function writeSave(name, main, art) {      // 覆蓋前先備份目前的;寫完由 loadSave 依版本遷移
  const cur = localStorage.getItem('eel_' + name);
  if (cur) { let v = 'bad'; try { v = JSON.parse(cur).ver || 1; } catch (e) { } await backupPut(name, v, cur, await artGet(name).catch(() => null)); }
  const d = JSON.parse(main); d.name = name;
  if (d.ver >= SAVE_VER) await artPut(name, art || { cards: {}, stickers: {} });      // ver 4 的圖只在 art 裡;沒有就存空的(清單在,會顯示需還原)
  localStorage.setItem('eel_' + name, JSON.stringify(d));
  const n = JSON.parse(localStorage.getItem('eel_names') || '[]'); if (!n.includes(name)) { n.push(name); localStorage.setItem('eel_names', JSON.stringify(n)); }
}

/* ---------- 存檔保險箱(設定最下方;家長長按 2 秒才動作) ---------- */
function longPress(el, fn) {
  let t = null; const stop = () => { clearTimeout(t); t = null; el.style.boxShadow = ''; };
  el.onpointerdown = e => { e.preventDefault(); stop(); el.style.boxShadow = 'inset 0 0 0 6px #ffb02e'; t = setTimeout(() => { stop(); fn(); }, 2000); };
  el.onpointerup = el.onpointerleave = el.onpointercancel = stop;
  el.onclick = e => e.preventDefault();
}
const vaultBtn = (id, label) => `<button class="btn" id="${id}" style="position:static;margin:4px 6px;padding:0 14px;font-size:20px;touch-action:none">${zh(label)}</button>`;
function vaultHtml() {
  return `<div class="row" style="flex-wrap:wrap;background:#fff3e0;margin-top:14px"><b>🔒 ${zh('存檔保險箱')}</b><small style="flex-basis:100%">${zh('家長請按住按鈕 2 秒。匯出的檔案可以存到「檔案」App,換 iPad 時再匯入。')}</small>
    ${vaultBtn('vx', '⬇️ 匯出存檔')}${vaultBtn('vi', '⬆️ 匯入存檔')}${vaultBtn('vr', '♻️ 從備份還原')}<input type="file" id="vf2" accept=".json,application/json" style="display:none"></div>`;
}
function vaultWire(o) {
  longPress(o.querySelector('#vx'), () => vaultExport(S.name));
  const f = o.querySelector('#vf2');
  longPress(o.querySelector('#vi'), () => f.click());
  f.onchange = () => { const file = f.files[0]; f.value = ''; if (file) file.text().then(vaultImport).catch(e => toast('匯入失敗:' + (e.message || e), 4000)); };
  longPress(o.querySelector('#vr'), () => vaultRestore(S.name));
}
async function vaultExport(name) {
  try {
    const data = await exportData(name), d = new Date(), fn = `花園鰻存檔_${name}_${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}.json`;
    const file = new File([JSON.stringify(data)], fn, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: fn }); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = fn; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    toast('存檔匯出好了!', 3000);
  } catch (e) { if (e && e.name !== 'AbortError') toast('匯出失敗:' + (e.message || e), 4000); }
}
const sumRow = (label, d) => { const m = saveSummary(d); return `<div class="row" style="flex-wrap:wrap;gap:6px 16px"><b>${zh(label)}</b><span>${zh('等級')} ${m.lv}</span><span>${zh('紀念章')} ${m.stamps}</span><span>${zh('朋友')} ${m.friends}</span><span>${zh('明信片')} ${m.cards}</span><span>${m.t ? new Date(m.t).toLocaleString() : ''}</span></div>`; };
async function vaultImport(text) {
  const o = JSON.parse(text), d = checkImport(o), name = o.name.trim();
  if (S) saveNow();
  const cur = localStorage.getItem('eel_' + name);
  if (!cur) { await writeSave(name, o.main, o.art); return vaultDone(name, '匯入好了!'); }
  let curD = null; try { curD = JSON.parse(cur); } catch (e) { }
  const ov = overlay('匯入存檔', `<div class="row">${zh('這台 iPad 已經有「' + name + '」的存檔。要怎麼做?')}</div>${curD ? sumRow('目前的', curD) : ''}${sumRow('要匯入的', d)}
    <div style="text-align:center;margin-top:10px">${vaultBtn('io', '覆蓋(目前的會先備份)')}${vaultBtn('in', '另存新名字')}</div>`);
  ov.querySelector('#io').onclick = async () => { ov.remove(); await writeSave(name, o.main, o.art); vaultDone(name, '覆蓋好了,原本的已備份'); };
  ov.querySelector('#in').onclick = async () => {
    const nn = (prompt('新的名字', name + '2') || '').trim().slice(0, 8);
    if (!nn) return; if (localStorage.getItem('eel_' + nn)) { toast('這個名字已經有存檔了,換一個'); return; }
    ov.remove(); await writeSave(nn, o.main, o.art); vaultDone(nn, '另存成「' + nn + '」了');
  };
}
async function vaultRestore(name) {
  const list = (await backupList(name).catch(() => [])).filter(b => b.ver !== 'bad');
  if (!list.length) { toast('「' + name + '」還沒有備份'); return; }
  const rows = list.map((b, i) => { let d = null; try { d = JSON.parse(b.main); } catch (e) { } return d ? `<div data-i="${i}" style="cursor:pointer">${sumRow(new Date(b.t).toLocaleString() + ' 的備份(第 ' + b.ver + ' 版)', d)}</div>` : ''; }).join('');
  const ov = overlay('從備份還原', `<div class="row">${zh('點一份備份還原。目前的存檔會先備份起來。')}</div>${rows}`);
  ov.querySelectorAll('[data-i]').forEach(r => r.onclick = async () => {
    const b = list[+r.dataset.i]; if (!confirm('確定要還原到 ' + new Date(b.t).toLocaleString() + ' 的備份嗎?')) return;
    if (S && S.name === name) saveNow();
    ov.remove(); await writeSave(name, b.main, b.art); vaultDone(name, '還原好了!');
  });
}
async function vaultDone(name, msg) {
  toast(msg, 3000);
  if (S && S.name === name) { const d = await loadSave(name); if (d && !d.corrupt) { S = d; home(); } }
}
