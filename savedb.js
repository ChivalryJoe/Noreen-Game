'use strict';
/* ===== 存檔保護層(階段 1,見 09-前端重構共識.md) =====
   主存檔:localStorage 'eel_<名字>'(ver 4 起只放輕量資料);明信片與貼紙的圖:IndexedDB 'art'(每人一筆);
   遷移前備份:IndexedDB 'backups'(每人最近 3 份)。原則:備份成功才遷移;讀不到的圖不覆蓋、不刪除。 */
const SAVE_VER = 7, ART_VER = 4, KEEP_BACKUPS = 3, LS_LIMIT = 2.5e6;   // ART_VER:從這一版起,明信片與貼紙的圖放在 IndexedDB。shortcut: iPad Safari localStorage 約 5 MB(UTF-16 ≈ 250 萬字),用字數估用量;換平台時改用實測值

// 全部欄位與預設值(只補 undefined,不動 null:農場/牧場/工廠是 null 代表「第一次進去要送禮」)
// 新增存檔欄位要同時登記在這裡和下面的 @typedef(t_golden.mjs 會檢查);null = 各模組第一次用到時才建立
/**
 * 存檔 S。「日期字串」是 gDay() 的 'YYYY-MM-DD',「時間」是毫秒。
 * @typedef {Object} SaveData
 * --- 建立存檔時給、不在 SAVE_SCHEMA 的 ---
 * @property {string} name                  存檔名字
 * @property {number} ver                   存檔版本(SAVE_VER)
 * @property {number} t                     上次存檔時間
 * @property {{a:Eel, b:Eel}} eels          兩隻鰻
 * --- 基本 ---
 * @property {'a'|'b'} active               目前照顧哪一隻
 * @property {string} style                 畫風('plush')
 * @property {{mute?:boolean, zy?:boolean, rh?:number}} settings   靜音、注音、節奏遊戲拍子校正(毫秒)
 * --- 背包與收藏 ---
 * @property {Object<string,number>} inv    食材 → 數量
 * @property {string[]} recipes             學會的料理 id
 * @property {Object<string,string>} recipeSrc  料理 id → 在哪裡學到的
 * @property {Object<string,number>} dishes 料理名 → 份數
 * @property {string[]} outfits             擁有的衣服
 * @property {string[]} stamps              紀念章(景點 id)
 * @property {string[]} friends             朋友 id
 * @property {Object<string,Object>} cards      明信片 id → 資料(圖 svg/st 存在 IndexedDB)
 * @property {Object<string,Object>} stickers   貼紙 id → 資料(圖 svg 存在 IndexedDB)
 * --- 進度 ---
 * @property {Object<string,string[]>} played   景點 id → 玩過的遊戲
 * @property {Object<string,number>} prog       景點 id → 完成幾種
 * @property {{loc:string, g:string, d:*}|null} resume   玩到一半的關卡
 * @property {Object} best                  景點 id → 遊戲 → {s 星數, sc 分數}
 * @property {Object<string,number>} mastery    技能熟練次數
 * @property {Object<string,number>} rare       稀有朋友 → 遇到的時間
 * @property {string|null} comp             同行夥伴('' = 不帶)
 * @property {{tab:string, next:Object, best:Object, seen?:Object, hint?:Object}} mg   小遊戲頁:上次頁籤、各遊戲下一關、每關最高紀錄、看過的說明
 * @property {number} bee                   舊虎頭蜂進度(ver 7 之前)
 * @property {number} shards                舊魔法碎片(ver 6 換成錢)
 * @property {Object} festivals             節慶 id → {dates, days}
 * --- 等級、錢、時間 ---
 * @property {number} lv
 * @property {number} xp
 * @property {{d:string, n:number, by:Object}|null} xpDay   今天拿到的經驗
 * @property {Object<string,1>} xpOnce      只給一次經驗的事
 * @property {{twd:number, jpy:number}} wallet
 * @property {Object|null} bank             {bal, frac, fixed[], loan, debt, log[], last, goal, j 日圓帳戶}
 * @property {{max:number}} clock           看過的最晚時間(防調時鐘)
 * @property {{date:string, streak:number}|null} daily   每日禮物
 * @property {number} bkAsked               問過備份資料夾了沒
 * @property {number} lastExport            家長上次手動匯出的時間
 * --- 房間與小鎮 ---
 * @property {Object} home                  {dirt, decor, trash, ate[], burrowTip}
 * @property {Object|null} farm             {plots[] 最多 24 塊, crow 稻草人 {z,h,c,t,d}, pond 水池 {w,d,f}, know 小本子, lv 等級, xp 經驗, task 任務(scenekit.js), soil 地力, tool 蓋好的東西, book 圖鑑, land 開墾, star 星星個數, shop 種子攤, mk 市集, fest 收成祭};欄位由 farmdata.js fmData() 補齊
 * @property {Object|null} ranch            舊版牧場(搬進 ranch2 後是 null)
 * @property {Object|null} factory          {slots[] {k, t, cut 搖手把縮短的毫秒}, mk 做過幾次, lab 標籤, bd 哪天領過第一箱的心情}
 * --- 各模組第一次用到才建立 ---
 * @property {Object|null} sleep            {bed 就寢幾點, night, on, couch, stars, t0, wake, last, morn, saved}
 * @property {{day:string, sleep:1}|null} buff   睡得好的當天加成
 * @property {Object<string,1>|null} pests  看過的「要小心的生物」
 * @property {Object|null} port             漁港 {slots[], seed, know, boat {back, night, trip 玩過出海, sq 多幾隻魷魚}, salt, nid, fresh}
 * @property {Object|null} ranch2           牧場 {animals[] (gz = 哪天去吃過草), eggs[], inc[], up, pd, know, nid, tip}
 * @property {number|null} wool             羊毛
 * @property {{pats:string[], made:Object, tip:number}|null} wooly   毛線工坊
 * @property {Object|null} shop             雜貨舖 {own 買過的東西, wd 哪天包過包裹, wn 那天包了幾份, like 居民 → 知道牠喜歡的紙(1)、緞帶(2)}
 * @property {Object<string,number>|null} seed    市場買的種子
 * @property {Object<string,1>|null} mkGot  拿過市場贈品的關卡
 * @property {Object<string,number[]>|null} dq    料理名 → 每份的好吃程度
 * @property {Object<string,1>|null} made   做過的料理名
 * @property {Object<string,1>|null} eraBadge   時光隧道徽章
 * @property {{rec:Object, deco:Array}|null} fest2   節慶任務紀錄
 * @property {1|null} compSet               選過要不要帶夥伴了
 * @property {Object|null} town             小鎮 {pts 發展點數, lv, wood 建材, b 房子等級/動工, own 裝飾庫存, deco[] 擺出來的, fr 居民友好, st 聽過幾個故事, day, done, ord[] 訂單 {id, who, need[], why, coin, pts, wood, wr 包好的紙和緞帶 {p, r}}, vis 訪客, wishes, bp[] 藍圖, met, sv, fest, sup, tea, gift, nid, intro, tot 總共交的訂單, home[] 公寓住客, bv 海灣今天的訪客 {d, f[]}, gymD、playD 今天領過健身房/遊戲場的獎勵, gymN 運動過幾次(輪流說知識句)}
 * @property {Array<HnDesign|null>|null} hnMy   虎頭蜂自訂關卡 16 格(HnDesign 在 hornet_edit.js)
 */
/**
 * @typedef {Object} Eel
 * @property {string} name
 * @property {number} mood @property {number} hunger @property {number} thirst @property {number} sleep @property {number} energy @property {number} clean   狀態 0~100
 * @property {number} love
 * @property {number} exp                    舊版經驗(ver 6 起改用共用的 lv/xp)
 * @property {string[]} skills
 * @property {Object<string,number>} sklv    技能 → 等級
 * @property {string|string[]|null} outfit
 */
const SAVE_SCHEMA = () => ({
  style: 'plush', active: 'a', inv: {}, recipes: [], dishes: {}, outfits: [], stamps: [], friends: [], cards: {}, stickers: {},
  played: {}, settings: { mute: false }, prog: {}, shards: 0, resume: null, farm: null, ranch: null, factory: null, daily: null,
  recipeSrc: {}, festivals: {}, best: {}, comp: null, rare: {}, mastery: {}, mg: { tab: 'diff', next: {}, best: {} }, bee: 0, lastExport: 0,
  lv: 1, xp: 0, xpDay: null, xpOnce: {}, wallet: { twd: 0, jpy: 0 }, bank: null, clock: { max: 0 }, bkAsked: 0, home: {},   // ver 6:共用等級與經驗、錢包、銀行、時間保護(growth.js)
  sleep: null, buff: null, pests: null, port: null, ranch2: null, wool: null, wooly: null, shop: null, seed: null, mkGot: null, dq: null, made: null, eraBadge: null, fest2: null, compSet: null, hnMy: null, gd: null, town: null,
  trip: null, trips: null, rate: null, fam: null, owe: null, feat: null, tick: null, guide: null, treat: null, tseen: null, kit: null      // 旅行去!(規格 docs/trip-spec.md)
});
const SAVE_MIGRATIONS = {
  2: d => { d.resume = d.resume || null; d.shards = d.shards || 0; },
  3: d => { d.farm = d.farm || null; d.daily = d.daily || null; },
  4: d => { if (!d.mg || typeof d.mg.next !== 'object') d.mg = { tab: 'diff', next: {} }; },   // 舊的 S.mg.next 是數字(單一序列),改成各遊戲各自的進度
  5: d => { if (!d.mg || typeof d.mg.next !== 'object') d.mg = { tab: 'diff', next: {} }; d.mg.best = d.mg.best || {}; d.lastExport = d.lastExport || 0; },   // 小遊戲每關最高評級、上次匯出時間
  6: d => {      // 改版 A 階段:等級共用(取兩隻較高者)、評級 → 星星(S→3、A→2、B/C→1)、魔法碎片 1 個 → 10 元、第 6 項狀態「清潔」、刪除難度設定
    const old = e => 1 + Math.floor(((e && e.exp) || 0) / 2);
    d.lv = Math.max(1, ...Object.values(d.eels || {}).map(old)); d.xp = 0;
    Object.values(d.eels || {}).forEach(e => { if (e.clean == null) e.clean = 80; });
    const conv = b => b && typeof b === 'object' && 'g' in b ? { s: b.g === 'S' ? 3 : b.g === 'A' ? 2 : 1, sc: b.sc || 0 } : b;
    const fix = m => m && typeof m === 'object' && Object.values(m).forEach(x => x && typeof x === 'object' && Object.keys(x).forEach(k => { x[k] = conv(x[k]); }));
    fix(d.best); if (d.mg) fix(d.mg.best);
    d.wallet = d.wallet || { twd: (d.shards || 0) * 10, jpy: 0 }; d.shards = 0;
    if (d.settings) delete d.settings.level;
  },
  7: d => {      // E 階段:舊「畫線保護」(最多 500 關,每過一關 +5)換成「虎頭蜂來了」6 章 × 8 關。每過約 5 次算過一章(最多先送 3 章,後面的新元素要自己玩),舊的星星紀錄不能對應,清掉重算
    const mg = d.mg = d.mg || { tab: 'diff', next: {}, best: {} }; mg.next = mg.next || {}; mg.best = mg.best || {};
    const cleared = Math.max((mg.next.bridge || 1) - 1, d.bee ? Math.floor((d.bee - 1) / 5) + 1 : 0), ch = Math.min(3, Math.floor(cleared / 5));
    if (cleared > 0) mg.next.bridge = 1 + ch * 8; delete mg.best.bridge;
  }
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
    const r = indexedDB.open('eel', 2);
    r.onupgradeneeded = () => { const db = r.result; ['art', 'backups', 'meta'].forEach(n => { if (!db.objectStoreNames.contains(n)) db.createObjectStore(n); }); };   // meta:備份資料夾等設定(ver 2)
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
  let skip = false;      // 備份失敗:這次不升版,照原本的版本玩
  if ((d.ver || 1) < SAVE_VER) {
    const oldArt = await artGet(name).catch(() => null);
    try { await backupPut(name, d.ver || 1, raw, oldArt); }
    catch (e) { console.warn('備份失敗,這次不遷移', e); if ((d.ver || 1) < ART_VER) { ART.missing.clear(); ART.fail = true; return fillOnly(d); } skip = true; }
    if (!skip && (d.ver || 1) < ART_VER) {      // 圖還在主存檔裡:搬進 IndexedDB
      migrateSave(d);
      const [, art] = splitArt(d);
      try { await artPut(name, art); } catch (e) { d.ver = 3; ART.fail = true; return d; }      // 圖寫不進去:維持舊格式(圖仍在主存檔裡)
      ART.fail = false; ART.missing.clear(); ART.sig = artSig(art);
      S_write(d);
      return d;
    }
    // 圖已經在 IndexedDB(ver 4 起):只升級主存檔的欄位,圖完全不動(主存檔裡沒有圖,不能拿來重寫 IndexedDB)
    if (!skip) { migrateSave(d); try { localStorage.setItem('eel_' + name, JSON.stringify(d)); } catch (e) { } }
  }
  if (skip) fillOnly(d); else migrateSave(d);
  let art; try { art = await artGet(name); ART.fail = false; } catch (e) { art = null; ART.fail = true; }      // 讀圖失敗:這次不寫圖,避免蓋掉
  joinArt(d, art); ART.sig = artSig(splitArt(d)[1]);
  if (ART.missing.size) setTimeout(() => saveWarn('有 ' + ART.missing.size + ' 張明信片或貼紙的圖讀不到。請家長到「設定 → 存檔保險箱」從備份還原。'), 800);
  return d;
}
function fillOnly(d) { const v = d.ver || 1; const def = SAVE_SCHEMA(); Object.keys(def).forEach(k => { if (d[k] === undefined) d[k] = def[k]; }); d.ver = v; return d; }      // 只補欄位、不升版(版本維持原本的)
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
  if (d.ver >= ART_VER) [light, art] = splitArt(d);
  try {
    localStorage.setItem('eel_' + d.name, JSON.stringify(light));
    const n = JSON.parse(localStorage.getItem('eel_names') || '[]');
    if (!n.includes(d.name)) { n.push(d.name); localStorage.setItem('eel_names', JSON.stringify(n)); }
  } catch (e) { saveWarn('存檔失敗了(裝置空間可能滿了)!請家長到「設定 → 存檔保險箱」匯出存檔。'); return; }
  if (art) { const sg = artSig(art); if (sg !== ART.sig) (ART.fail ? artMerge(d.name, art) : artPut(d.name, art)).then(() => { ART.sig = sg; }).catch(() => saveWarn('明信片的圖存不進去!請家長到「設定 → 存檔保險箱」匯出存檔。')); }
  if (lsUsed() > LS_LIMIT * .8) saveWarn('存檔空間快滿了,請家長到「設定 → 存檔保險箱」匯出存檔,並刪掉不用的存檔。');
}
// 開機時讀不到圖:手上的 art 缺舊圖,不能整筆蓋掉,要先讀到舊的再合併寫回(這次遊玩一直用合併)
const artMerge = (name, art) => artGet(name).then(old => artPut(name, { cards: Object.assign({}, old && old.cards, art.cards), stickers: Object.assign({}, old && old.stickers, art.stickers) }));
function lsUsed() { let n = 0; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); n += k.length + (localStorage.getItem(k) || '').length; } return n; }
function saveWarn(msg) {
  if (Date.now() - _warned < 60000) return; _warned = Date.now();      // 一分鐘內只提醒一次
  console.warn(msg); if (typeof toast === 'function') toast('⚠️ ' + msg, 6000);
}
addEventListener('pagehide', () => { if (_saveT) saveNow(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && _saveT) saveNow(); });
// 請瀏覽器不要自動清掉存檔(iPad Safari 太久沒開會清);沒有這個功能或被拒絕都照常玩
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persisted().then(p => p || navigator.storage.persist()).catch(() => { }); } catch (e) { }

/* ---------- 匯出 / 匯入 / 還原 ---------- */
async function exportData(name) {      // 主存檔字串 + 圖片,一起打包
  if (S && S.name === name) saveNow();
  const main = localStorage.getItem('eel_' + name); if (!main) throw new Error('沒有這個存檔');
  const art = await artGet(name);      // 讀不到就讓匯出失敗,不能做出沒有圖的備份檔
  let adv = null; try { adv = localStorage.getItem('eeladv.save.v1'); } catch (e) { }      // 闖關篇的存檔一起打包(70)
  return { app: 'garden-eel-save', fmt: 1, name, ver: JSON.parse(main).ver || 1, savedAt: Date.now(), main, art: art || null, adv };
}
function checkImport(o) {      // 匯入前檢查:不合格就丟錯,不寫入任何東西
  if (!o || o.app !== 'garden-eel-save' || typeof o.main !== 'string' || typeof o.name !== 'string' || !o.name.trim()) throw new Error('這不是花園鰻的存檔檔案');
  const d = JSON.parse(o.main);
  if (!d || !d.eels || !d.eels.a || !d.eels.b || !(d.ver >= 1 && d.ver <= SAVE_VER)) throw new Error('存檔內容不完整或版本不對');
  if (o.art !== null && o.art !== undefined && (typeof o.art !== 'object' || typeof o.art.cards !== 'object' || typeof o.art.stickers !== 'object')) throw new Error('明信片資料壞掉了');
  return d;
}
const saveSummary = d => ({ lv: d.lv || Math.max(...Object.values(d.eels).map(e => 1 + Math.floor((e.exp || 0) / 2))), stamps: (d.stamps || []).length, friends: (d.friends || []).length, cards: Object.keys(d.cards || {}).length, t: d.t || 0 });
async function writeSave(name, main, art, adv) {      // 覆蓋前先備份目前的;寫完由 loadSave 依版本遷移
  const cur = localStorage.getItem('eel_' + name);
  if (cur) { let v = 'bad'; try { v = JSON.parse(cur).ver || 1; } catch (e) { } await backupPut(name, v, cur, await artGet(name)); }      // 現有的圖讀不到就不覆蓋
  const d = JSON.parse(main); d.name = name;
  if (d.ver >= ART_VER && art) await artPut(name, art);      // ver 4 起的圖只在 art 裡;備份沒帶圖就保留現有的,不清掉
  localStorage.setItem('eel_' + name, JSON.stringify(d));
  const n = JSON.parse(localStorage.getItem('eel_names') || '[]'); if (!n.includes(name)) { n.push(name); localStorage.setItem('eel_names', JSON.stringify(n)); }
  if (typeof adv === 'string' && adv) {      // 闖關篇存檔:原本的先留一份再覆蓋
    try { const prev = localStorage.getItem('eeladv.save.v1'); if (prev && prev !== adv) localStorage.setItem('eeladv.save.v1.pre_import', prev); JSON.parse(adv); localStorage.setItem('eeladv.save.v1', adv); } catch (e) { console.warn('闖關篇存檔沒有還原', e); }
  }
}

/* ---------- 存檔保險箱(設定最下方;家長長按 2 秒才動作) ---------- */
function longPress(el, fn) {
  let t = null; const stop = () => { clearTimeout(t); t = null; el.style.boxShadow = ''; };
  el.onpointerdown = e => { e.preventDefault(); stop(); el.style.boxShadow = 'inset 0 0 0 6px #ffb02e'; t = setTimeout(() => { stop(); fn(); }, 2000); };
  el.onpointerup = el.onpointerleave = el.onpointercancel = stop;
  el.onclick = e => e.preventDefault();
}
const vaultBtn = (id, label) => `<button class="btn" id="${id}" style="position:static;margin:4px 6px;padding:0 14px;font-size:20px;touch-action:none">${iconLabel(label)}</button>`;
// 備份提醒:從來沒匯出過,或超過 3 天沒匯出,主畫面「⚙️ 設定」角落會出現提示點
const exportDue = () => !!S && (!S.lastExport || Date.now() - S.lastExport > 3 * 864e5);
function markExported(name) { if (S && S.name === name) { S.lastExport = Date.now(); save(); } }
function vaultHtml() {
  const days = S && S.lastExport ? Math.floor((Date.now() - S.lastExport) / 864e5) : -1;
  const note = !exportDue() ? `✅ ${zh('上次匯出:' + (days ? days + ' 天前' : '今天'))}`
    : `⚠️ ${zh((days < 0 ? '還沒有匯出過存檔。' : '已經 ' + days + ' 天沒有匯出了。') + '清除瀏覽資料(Cookie)時,遊戲進度可能會不見。請家長現在匯出,存到「檔案」App。')}`;
  return `<div class="row" style="flex-wrap:wrap;background:#fff3e0;margin-top:14px"><b>🔒 ${zh('存檔保險箱')}</b><small style="flex-basis:100%">${zh('家長請按住按鈕 2 秒。匯出的檔案可以存到「檔案」App,換 iPad 時再匯入。')}</small>
    <div id="vnote" style="flex-basis:100%;font-size:20px;line-height:1.6;${exportDue() ? 'color:#c0501f' : 'color:#2e7d32'}">${note}</div>
    ${vaultBtn('vx', '⬇️ 匯出存檔')}${vaultBtn('vi', '⬆️ 匯入存檔')}${vaultBtn('vr', '♻️ 從備份還原')}</div>`;
}
function vaultWire(o) {
  longPress(o.querySelector('#vx'), () => vaultExport(S.name));
  longPress(o.querySelector('#vi'), vaultPick);
  longPress(o.querySelector('#vr'), () => vaultRestore(S.name));
}
// iPad(Safari、Chrome)只允許在「點下去的當下」下載、分享或打開選檔視窗;
// 長按要等 2 秒、打包要讀 IndexedDB,都會讓這個授權過期(NotAllowedError)。
// 所以長按完先打包好,再跳出視窗讓家長直接點一下按鈕。
async function vaultExport(name) {
  let data; try { data = await exportData(name); } catch (e) { toast('匯出失敗:' + (e.message || e), 4000); return; }
  const d = new Date(), fn = `noreen-backup-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}.json`;
  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' }), url = URL.createObjectURL(blob);
  const file = new File([blob], fn, { type: 'application/json' });      // 先做好,點擊時才不用等
  let canShare = false; try { canShare = !!(navigator.share && navigator.canShare && navigator.canShare({ files: [file] })); } catch (e) { }
  const ov = overlay('匯出存檔', `<div class="row"><div>${zh('「' + name + '」的備份檔準備好了(包含明信片和貼紙)。點下面的按鈕存起來,建議存到「檔案」App。')}</div></div>
    <div style="text-align:center;margin-top:18px"><a id="vdl" class="btn go" href="${url}" download="${fn}" style="position:static;display:inline-block;text-decoration:none;font-size:28px;padding:10px 30px">💾 ${zh('點這裡下載備份檔')}</a></div>
    ${canShare ? `<div style="text-align:center;margin-top:18px"><button id="vsh" class="btn" style="position:static;font-size:22px">📤 ${zh('用分享存到「檔案」或 AirDrop')}</button><div style="font-size:18px;margin-top:8px">${zh('如果按下載沒有反應,改按這個')}</div></div>` : ''}`,
    () => setTimeout(() => URL.revokeObjectURL(url), 60000));
  const a = ov.querySelector('#vdl');
  a.addEventListener('click', () => { markExported(name); setTimeout(() => toast('如果跳出下載提示,請選「下載」。檔案會存在「檔案」App 的「下載項目」', 5000), 300); });
  const sh = ov.querySelector('#vsh');
  if (sh) sh.onclick = () => {      // 點擊當下直接呼叫 share,前面不能有任何等待
    navigator.share({ files: [file], title: fn }).then(() => { markExported(name); toast('分享好了!', 3000); })
      .catch(e => { if (e && e.name === 'AbortError') return; toast('分享沒有成功,改用下載。如果沒有開始下載,請按「💾 點這裡下載備份檔」', 5000); a.click(); });   // NotAllowedError 等:自動改用下載,不直接失敗
  };
}
// 匯入:長按完跳出視窗,選檔按鈕是 <label> 包著 <input type=file>,點下去就是瀏覽器原生的選檔,不經過計時器
// 不設 accept:iPad 有時認不得 .json,會把備份檔變灰色不能選;內容由 checkImport 檢查,不合格就拒絕
function vaultPick() {
  const ov = overlay('匯入存檔', `<div class="row"><div>${zh('點下面的按鈕,選擇之前匯出的備份檔(noreen-backup-日期.json)。')}</div></div>
    <div style="text-align:center;margin-top:18px"><label class="btn go" style="position:static;display:inline-block;font-size:28px;padding:10px 30px;cursor:pointer">📂 ${zh('點這裡選擇備份檔')}<input type="file" id="vf3" style="position:absolute;left:0;top:0;width:1px;height:1px;opacity:0;overflow:hidden"></label></div>`);
  const f = ov.querySelector('#vf3');
  f.onchange = () => { const file = f.files[0]; f.value = ''; if (!file) return; ov.remove(); file.text().then(vaultImport).catch(e => toast('匯入失敗:' + (e.message || e), 4000)); };
}
const sumRow = (label, d) => { const m = saveSummary(d); return `<div class="row" style="flex-wrap:wrap;gap:6px 16px"><b>${zh(label)}</b><span>${zh('等級')} ${m.lv}</span><span>${zh('紀念章')} ${m.stamps}</span><span>${zh('朋友')} ${m.friends}</span><span>${zh('明信片')} ${m.cards}</span><span>${m.t ? new Date(m.t).toLocaleString() : ''}</span></div>`; };
async function vaultImport(text) {
  const o = JSON.parse(text), d = checkImport(o), name = o.name.trim();
  if (S) saveNow();
  const cur = localStorage.getItem('eel_' + name);
  if (!cur) { await writeSave(name, o.main, o.art, o.adv); return vaultDone(name, '匯入好了!'); }
  let curD = null; try { curD = JSON.parse(cur); } catch (e) { }
  const ov = overlay('匯入存檔', `<div class="row">${zh('這台 iPad 已經有「' + name + '」的存檔。要怎麼做?')}</div>${curD ? sumRow('目前的', curD) : ''}${sumRow('要匯入的', d)}
    <div style="text-align:center;margin-top:10px">${vaultBtn('io', '覆蓋(目前的會先備份)')}${vaultBtn('in', '另存新名字')}</div>`);
  ov.querySelector('#io').onclick = async () => { ov.remove(); try { await writeSave(name, o.main, o.art, o.adv); } catch (e) { return vaultFail(e); } vaultDone(name, '覆蓋好了,原本的已備份'); };
  ov.querySelector('#in').onclick = async () => {
    const nn = ((typeof askText === 'function' ? await askText('新的名字', name + '2') : prompt('新的名字', name + '2')) || '').trim().slice(0, 8);
    if (!nn) return; if (localStorage.getItem('eel_' + nn)) { toast('這個名字已經有存檔了,換一個'); return; }
    ov.remove(); try { await writeSave(nn, o.main, o.art, o.adv); } catch (e) { return vaultFail(e); } vaultDone(nn, '另存成「' + nn + '」了');
  };
}
const vaultFail = e => toast('沒有完成:' + (e && e.message || e), 5000);
async function vaultRestore(name) {
  const list = (await backupList(name).catch(() => [])).filter(b => b.ver !== 'bad');
  if (!list.length) { toast('「' + name + '」還沒有備份'); return; }
  const rows = list.map((b, i) => { let d = null; try { d = JSON.parse(b.main); } catch (e) { } return d ? `<div data-i="${i}" style="cursor:pointer">${sumRow(new Date(b.t).toLocaleString() + ' 的備份(第 ' + b.ver + ' 版)', d)}</div>` : ''; }).join('');
  const ov = overlay('從備份還原', `<div class="row">${zh('點一份備份還原。目前的存檔會先備份起來。')}</div>${rows}`);
  ov.querySelectorAll('[data-i]').forEach(r => r.onclick = async () => {
    const b = list[+r.dataset.i]; if (!confirm('確定要還原到 ' + new Date(b.t).toLocaleString() + ' 的備份嗎?')) return;
    if (S && S.name === name) saveNow();
    ov.remove(); try { await writeSave(name, b.main, b.art); } catch (e) { return vaultFail(e); } vaultDone(name, '還原好了!');
  });
}
async function vaultDone(name, msg) {
  toast(msg, 3000);
  if (S && S.name === name) { const d = await loadSave(name); if (d && !d.corrupt) { S = d; home(); } }
}
