'use strict';
/* ===== 圖的種類(slot)定義的讀法:瀏覽器和 node 共用同一份 =====
   定義本身寫在 manifest.json 的 "slots"(每種圖幾列幾格、什麼底色、哪些角色必要)。
   網頁:EA.slots;node:createRequire(import.meta.url)('./slots.js')。
   以前動作清單、中文名、檔名規則散在 5 個檔案,現在只有 manifest + 這裡。 */
(function (root, make) {
  const o = make();
  if (typeof module === 'object' && module.exports) module.exports = o; else (root.EA = root.EA || {}).slots = o;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  const EXT = ['png', 'jpg', 'jpeg', 'webp'];
  const pad = n => String(n).padStart(2, '0');
  const S = {
    EXT,
    // 上傳檔名裡的時間:yyyyMMdd-HHmmss(本地時間)
    stamp: (d = new Date()) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`,
    // 角色 ID:怪獸和小兵是 Monster_關_編號 / Minion_關_編號;主角照 manifest(Hero_Xiaoju…)
    idOk: (man, id) => typeof id === 'string' && [...man.heroes, ...man.minions, ...man.minibosses, ...man.bosses].some(e => e.id === id),
    entry: (man, id) => [...man.heroes, ...man.minions, ...man.minibosses, ...man.bosses].find(e => e.id === id) || null,
    // <id>_<slot>.<yyyyMMdd-HHmmss>.<ext>;slot 一定要在 manifest.slots 裡。看不懂回傳 null
    parseName: (man, name) => {
      const m = /^([A-Za-z0-9_]+?)_([a-z_]+)\.(\d{8}-\d{6})\.(png|jpe?g|webp)$/.exec(String(name || ''));
      if (!m || !S.idOk(man, m[1]) || !Object.prototype.hasOwnProperty.call(man.slots, m[2])) return null;
      return { id: m[1], slot: m[2], stamp: m[3], ext: m[4].toLowerCase() === 'jpeg' ? 'jpg' : m[4].toLowerCase() };
    },
    fileName: (id, slot, stamp, ext) => `${id}_${slot}.${stamp}.${ext}`,
    // 這隻角色一定要有哪些圖(依 role;飛行怪獸不用 jump)
    required: (man, spec) => Object.entries(man.slots).filter(([, d]) => d.roles.includes(spec.role) && !((d.optional_ai || []).includes(spec.ai))).map(([k]) => k),
    // 處理後存進 assets 的檔名:slot 對應的動作(magic_cast → magic)或自己的名字
    assetFile: (man, id, slot) => `${id}_${man.slots[slot].action || slot}.png`,
    // 這個 slot 的列:[{name, frames}],來源圖每格是本體格的幾倍
    rows: (man, slot) => man.slots[slot].rows,
    maxFrames: (man, slot) => Math.max(...man.slots[slot].rows.map(r => r.frames))
  };
  return S;
});
