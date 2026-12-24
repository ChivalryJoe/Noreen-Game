'use strict';
/* ===== 守護家園 圖片(畫面用;規則不讀這個檔) =====
   圖在 img/guard/<類別>/<代號>.webp,由 tools/guard_art.js 畫(和補給箱卡片同一種畫法)。用到才下載;還沒載好或載不到就用原本的 Emoji。
   - 畫布:gdArt('towers/heat') 拿圖(還沒好 = null),gdArtSpr() 拿縮好的小圖(每一種大小只縮一次)。
   - 網頁文字:gdTok('towers/heat', '🔥') 回傳一個看不見的記號字,可以放進按鈕、標題、zh() 的字串;gdWatch(畫面) 看到記號就換成圖。
   - 場景:gdScene(c, 地圖代號, 地圖, 重畫) 畫地面、路、塔位、家和裝飾。座標全部照 GD.MAPS,這裡只管怎麼畫。
   - 英雄:朋友用 gdArt('heroes/mochi');兩隻鰻用主畫面的鰻圖、衣服和沙洞疊起來,gdEelLoad() 載圖、gdEelSpr() 拿縮好的小圖。 */
/** Emoji → img/guard/icons/ 的圖。沒有列的照舊用 Emoji(⚠️ 裡面有驚嘆號,圖上不能有字,所以不畫) */
const GD_ICO = {
  '🧊': 'ice', '💧': 'drop', '❄️': 'snow', '🔥': 'flame', '⚡': 'bolt', '📌': 'pin', '🕸️': 'web', '🧪': 'flask', '✨': 'spark', '❓': 'lost', '🌑': 'dark', '🎵': 'note', '💤': 'sleep', '🛂': 'check', '💗': 'love', '💚': 'life', '💔': 'crack_heart', '😱': 'scared', '🪐': 'heavy', '🛢️': 'oil', '📡': 'dish', '🎯': 'target', '😵': 'dizzy', '💫': 'stars',
  '🌿': 'vine', '🎸': 'guitar', '🌀': 'swirl', '📜': 'scroll', '💥': 'burst', '🐦': 'nest', '🪤': 'trap', '💦': 'sweat', '🥱': 'sweat', '🌫️': 'steam', '♨️': 'hotwind', '🍃': 'blow', '🔦': 'zapper', '🫠': 'goo', '🌗': 'halfmoon', '🥜': 'crack', '🧈': 'wax', '💠': 'shard', '🟤': 'mud', '🍂': 'dryleaf', '🚿': 'shower', '⏚': 'earth', '🌼': 'flower', '⭐': 'star', '👑': 'crown', '💪': 'grow', '💨': 'puff',
  '🧺': 'cage', '🥅': 'net', '🫙': 'jar', '🔧': 'wrench', '🔌': 'plug', '🏅': 'medal', '🐞': 'ladybug', '👥': 'split', '🛡️': 'shield', '🌂': 'umbrella', '🛁': 'bath', '🎶': 'notes', '🔯': 'ring', '🧼': 'soap', '📣': 'horn',
  // 塔和塔的組合、元素:和塔是同一個東西就用塔的圖,其他用意思最接近的(寫 類別/代號)
  '🦇': 'towers/bat', '🧲': 'towers/magnet', '💡': 'towers/light', '🌵': 'towers/thorn', '🌬️': 'towers/wind', '🪨': 'towers/quake', '🎷': 'towers/blues', '🎤': 'towers/music', '📢': 'towers/sonar', '🧂': 'towers/dust', '🏥': 'towers/medic', '👒': 'towers/scare', '🔋': 'towers/gen', '🌪️': 'towers/firestorm', '⛈️': 'towers/thunderhead', '🏔️': 'towers/frostquake', '🌺': 'towers/venomvine', '🌘': 'towers/moonbat', '💐': 'towers/gardenheart', '🎪': 'towers/dreamstage', '🌠': 'towers/starforge', '🛰️': 'towers/railstorm', '🏜️': 'towers/sandchoir', '🛩️': 'towers/skyhospital', '🎭': 'towers/phantomtheater',
  '🏹': 'target', '🌋': 'zones/fire', '🔆': 'towers/light', '🌱': 'props/grass', '🌧️': 'shower', '🐋': 'f_puddle', '🟫': 'mud', '🦆': 'props/pond_duck', '🌨️': 'snow', '🔷': 'shard', '🔹': 'shard', '🚄': 'towers/magnet', '🌌': 'dark', '🥶': 'ice', '🐟': 'bolt', '🌩️': 'towers/thunderhead', '🫀': 'love', '☣️': 'flask', '⚫': 'f_oil', '🖤': 'f_oil', '🧴': 'oil', '⚙️': 'trap', '🌾': 'props/wheat', '⛏️': 'towers/quake', '⛰️': 'towers/frostquake', '🪱': 'props/stones', '☄️': 'star', '🟡': 'props/rock', '🦔': 'towers/thorn', '🕷️': 'web', '🏡': 'props/home',
  '🦉': 'dark', '☠️': 'flask', '🧱': 'mud', '🌕': 'halfmoon', '🌞': 'towers/light', '🌻': 'props/sunflower', '🎆': 'burst', '🌳': 'props/tree', '🏚️': 'nest', '🐝': 'props/flowers', '💉': 'towers/thorn', '🌹': 'props/flowers', '🥀': 'dryleaf', '🪝': 'towers/thorn', '🔁': 'swirl', '😴': 'sleep', '⚕️': 'towers/medic', '🌲': 'props/pine', '👻': 'scared', '🌒': 'dark', '💊': 'towers/herb', '🎼': 'notes', '🦗': 'notes', '🌃': 'dark', '😪': 'sleep', '💜': 'love', '🌙': 'sleep', '🌊': 'f_puddle', '🕳️': 'swirl', '🔊': 'horn', '🔈': 'horn', '🎃': 'towers/scare',
  '🧭': 'target', '🔭': 'target', '📱': 'towers/medic', '📐': 'target', '🏖️': 'towers/sandchoir', '🔩': 'wrench', '🤍': 'towers/dust', '🩻': 'towers/medic', '🎐': 'blow', '♻️': 'swirl', '🔕': 'horn', '⚗️': 'flask', '🌡️': 'hotwind', '⛲': 'towers/water', '🎹': 'notes', '💿': 'notes', '👶': 'sleep', '🦢': 'props/reed', '💃': 'notes', '🎉': 'stars'
};
const gdIcoP = em => (GD_ICO[em].includes('/') ? '' : 'icons/') + GD_ICO[em];
const GD_IMG = {}, GD_WAIT = new Set();      // GD_IMG:路徑 → 圖(0 = 下載中或載不到);GD_WAIT:有新的圖載好時要通知的函式
/** 拿圖;第一次問才開始下載,還沒好回傳 null */
function gdArt(p) {
  if (GD_IMG[p] === undefined) { GD_IMG[p] = 0; upg('guard/' + p + '.webp', im => { GD_IMG[p] = im; GD_WAIT.forEach(f => f(p)); }); }
  return GD_IMG[p] || null;
}
/** 縮好的小圖:長邊 px(畫面單位)× k(畫布倍率);flip 左右翻(害蟲往左走)。大圖每一格重縮會慢,所以每種大小只縮一次;滿了丟最舊的 */
const GD_ASPR = new Map(), GD_ASPR_MAX = 260;
function gdArtSpr(p, px, k, flip) {
  const im = gdArt(p); if (!im) return null;
  px = Math.ceil(px / 2) * 2; const key = p + '|' + px + '|' + k + (flip ? '|f' : ''), hit = GD_ASPR.get(key); if (hit) return hit;
  const r = px * k / Math.max(im.naturalWidth, im.naturalHeight), c = document.createElement('canvas'), s = c.getContext('2d'); if (!s) return null;
  c.width = Math.max(1, Math.round(im.naturalWidth * r)); c.height = Math.max(1, Math.round(im.naturalHeight * r)); s.imageSmoothingQuality = 'high';
  if (flip) { s.translate(c.width, 0); s.scale(-1, 1); } s.drawImage(im, 0, 0, c.width, c.height);
  if (GD_ASPR.size >= GD_ASPR_MAX) GD_ASPR.delete(GD_ASPR.keys().next().value);
  GD_ASPR.set(key, c); return c;
}

/* ---------- 兩隻鰻:和主畫面一樣(game.js eelSVG 的鰻圖和衣服、rooms.js burrowFit 的沙洞) ---------- */
/** 主畫面的比例,單位是鰻的 200×360 外框:沙洞圖縮放 s、洞心 (x, y);l、t、w、h 是整張小圖的範圍 */
const GD_EELB = { s: .48, x: 84, y: 254.7, l: -94, t: -14, w: 366, h: 436 };
function gdEelLoad(k) {
  const o = { spr: {} }, fit = S.eels[k].outfit, pj = outfitList(fit).some(n => /睡衣$/.test(n)), cl = pj ? '' : outfitSVG(fit, EEL_FIT);      // 睡衣畫在鰻圖裡,不用再疊衣服
  upg('eels/eel_' + k + '_' + (pj ? 'pajama' : 'base') + '.png', im => { o.im = im; }); upg('home/sand_burrow.png', im => { o.sand = im; });
  if (!cl) o.cl = 0; else { const im = new Image(); im.onload = () => { o.cl = im; }; im.onerror = () => { o.cl = 0; }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -14 200 374" width="400" height="748">' + cl + '</svg>'); }
  return o;
}
/** 縮好的小圖:u = 一個單位幾像素,k = 畫布倍率。洞心在 (-l, y - t) × u;圖還沒好回傳 null */
function gdEelSpr(o, u, k) {
  if (!o.im || o.cl === undefined) return null; const key = u + '|' + k + (o.sand ? '|s' : ''); if (o.spr[key]) return o.spr[key];
  const B = GD_EELB, z = u * k, mk = () => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = Math.ceil(B.w * z); c.height = Math.ceil(B.h * z); g.imageSmoothingQuality = 'high'; g.setTransform(z, 0, 0, z, -B.l * z, -B.t * z); return [c, g]; };
  const H = BURROW, rx = H.rx * B.s, ry = H.ry * B.s, sand = g => g.drawImage(o.sand, B.x - H.hx * B.s, B.y - H.hy * B.s, 1024 * B.s, 1024 * B.s), [e, eg] = mk(), [c, g] = mk();
  eg.drawImage(o.im, ...EEL_BOX); if (o.cl) eg.drawImage(o.cl, 0, -14, 200, 374); if (!o.sand) return o.spr[key] = e;
  const f = eg.createLinearGradient(0, B.y - ry, 0, B.y + ry); f.addColorStop(0, '#000'); f.addColorStop(1, 'rgba(0,0,0,0)'); eg.globalCompositeOperation = 'destination-in'; eg.fillStyle = f; eg.fillRect(B.l, B.t, B.w, B.h);      // 往洞裡淡掉
  const [q, qg] = mk(); sand(qg); qg.globalCompositeOperation = 'destination-out'; qg.fillRect(B.l, B.t, B.w, B.y - B.t); qg.beginPath(); qg.ellipse(B.x, B.y, rx, ry, 0, 0, 7); qg.fill();      // 前層:洞口以下,挖掉洞口
  sand(g); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(e, 0, 0); g.drawImage(q, 0, 0); return o.spr[key] = c;
}

/* ---------- 網頁文字裡的圖 ---------- */
const GD_TOK = [], GD_TOKN = {}, GD_TOKRE = /[\uE000-\uEFFF]/;      // 記號字用 Unicode 的私人使用區,不會和真的字撞到
const gdTok = (p, em) => { const key = p + '|' + em; if (GD_TOKN[key] === undefined) { GD_TOKN[key] = GD_TOK.length; GD_TOK.push({ p, em }); gdArt(p); } return String.fromCharCode(0xE000 + GD_TOKN[key]); };
const gdTowerP = k => 'towers/' + k;
const gdTT = k => gdTok(gdTowerP(k), GD.TOWERS[k].em);      // 塔
const gdTD = D => { const k = gdKeyOf(D); return k ? gdTok(gdTowerP(k), D.em) : D.em; };      // 塔或合體塔的資料 → 記號
const gdTP = P => gdTok('pests/' + P.id, P.em);      // 害蟲
const gdTF = (k, F) => gdTok('icons/f_' + k, F.em);      // 戰術領域
const gdTI = em => (GD_ICO[em] ? gdTok(gdIcoP(em), em) : em || '');      // 圖示;沒有畫的照舊用 Emoji
const GD_KEYS = new Map();
const gdKeyOf = D => { if (!GD_KEYS.size) { Object.entries(GD.MERGE).forEach(([k, M]) => GD_KEYS.set(M.D, k)); Object.entries(GD.TOWERS).forEach(([k, T]) => GD_KEYS.set(T, k)); } return GD_KEYS.get(D); };
const gdFill = (el, o) => { const im = GD_IMG[o.p]; if (im) { const c = im.cloneNode(); c.alt = o.em; c.draggable = false; c.style.cssText = 'max-width:100%;max-height:100%;display:block'; el.className = 'gdi on'; el.replaceChildren(c); } else el.textContent = o.em; };
/** 把 el 裡面的記號字換成圖(圖還沒好先放 Emoji,好了再換) */
function gdDress(el) {
  if (!GD_TOKRE.test(el.textContent)) return;
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), L = []; while (w.nextNode()) if (GD_TOKRE.test(w.currentNode.data)) L.push(w.currentNode);
  L.forEach(n => n.replaceWith(...n.data.split(/([\uE000-\uEFFF])/).filter(Boolean).map(t => { const o = t.length === 1 && GD_TOK[t.charCodeAt(0) - 0xE000]; if (!o) return t; const s = document.createElement('span'); s.className = 'gdi'; s.dataset.p = o.p; s._o = o; gdArt(o.p); gdFill(s, o); return s; })));
}
/** 看著一個畫面:有新的記號字就換成圖;回傳停止的函式 */
function gdWatch(root) {
  const mo = new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) gdDress(n); else if (n.nodeType === 3 && n.parentElement && GD_TOKRE.test(n.data)) gdDress(n.parentElement); })));
  const up = p => root.querySelectorAll('.gdi:not(.on)').forEach(s => { if (s.dataset.p === p) gdFill(s, s._o); });
  gdDress(root); mo.observe(root, { childList: true, subtree: true }); GD_WAIT.add(up); return () => { mo.disconnect(); GD_WAIT.delete(up); };
}

/* ---------- 場景 ---------- */
const GD_TH_OF = { farm: 0, farm2: 0, farm3: 0, pond: 1, pond2: 1, pond3: 1, forest: 2, forest2: 2, forest3: 2, orchard: 3, orchard2: 3, orchard3: 3, street: 4, street2: 4, coast: 4, lake: 5, castle: 5, japan3: 5 };
/** 每張地圖擺什麼:[大的(2×2 格以上的空地), 小的(1 格)];重複寫 = 比較常出現 */
const GD_SCN = {
  farm: [['hay', 'crate', 'sunflower'], ['cabbage', 'cabbage', 'flowers', 'grass', 'wheat']], farm2: [['fence', 'hay', 'tree'], ['wheat', 'wheat', 'cabbage', 'flowers', 'grass']], farm3: [['crate', 'fence', 'sunflower'], ['flowers', 'cabbage', 'grass', 'sunflower']],
  pond: [['pond_duck', 'reed', 'lotus'], ['rice', 'rice', 'grass', 'lotus']], pond2: [['stones', 'reed', 'tree'], ['stones', 'grass', 'reed', 'flowers']], pond3: [['lotus', 'pond_duck', 'reed'], ['reed', 'reed', 'lotus', 'grass']],
  forest: [['pine', 'tree', 'log'], ['mushroom', 'grass', 'pine', 'stones']], forest2: [['pine', 'pine', 'rock'], ['pine', 'grass', 'rock', 'bush']], forest3: [['tree', 'rock', 'log'], ['bush', 'mushroom', 'flowers', 'stones']],
  orchard: [['peach', 'basket', 'peach'], ['flowers', 'grass', 'peach', 'bush']], orchard2: [['orange', 'orange', 'ladder'], ['orange', 'basket', 'grass', 'flowers']], orchard3: [['peach', 'orange', 'crate'], ['peach', 'orange', 'flowers', 'grass']],
  street: [['shop', 'house2', 'tree'], ['lamp', 'bush', 'flowers']], street2: [['house2', 'shop', 'lamp'], ['lamp', 'bush', 'stones', 'grass']], coast: [['palm', 'umbrella', 'lighthouse', 'boat'], ['shell', 'crab_sand', 'palm', 'stones']],
  lake: [['sakura', 'boat', 'bamboo'], ['rice', 'flowers', 'sakura', 'stones']], castle: [['castle', 'machiya', 'sakura'], ['lantern', 'bamboo', 'sakura', 'stones']], japan3: [['torii', 'machiya', 'sakura'], ['lantern', 'sakura', 'bamboo', 'grass']]
};
/** 畫整張背景(只在開場和有新的圖載好時畫)。c 畫布、key 地圖代號、M 地圖;圖還沒好的東西先用 Emoji */
function gdScene(c, key, M) {
  const E = GD.CELL, BW = GD.W, BH = GD.H, th = GD_TH_OF[key] || 0, R = GD.rnd(3 + Object.keys(GD.MAPS).indexOf(key) * 7), RT = M.routes.map(GD.route), pad = GD.padMap(M), INK = '#6a3a1e';
  const line = pts => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); };
  const box = (x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  /** 一個東西:底在 (x, y),長邊 sz;em 是備援 */
  const put = (p, em, x, y, sz, a = 1) => { const im = gdArt('props/' + p); c.globalAlpha = a; if (im) { const r = sz / Math.max(im.naturalWidth, im.naturalHeight), w = im.naturalWidth * r, h = im.naturalHeight * r; c.fillStyle = 'rgba(90,60,30,.16)'; c.beginPath(); c.ellipse(x, y - 1, w * .44, Math.max(3, sz * .07), 0, 0, 7); c.fill(); c.drawImage(im, x - w / 2, y - h, w, h); } else { c.font = sz * .8 + 'px sans-serif'; c.fillStyle = '#000'; c.fillText(em, x, y - sz * .45); } c.globalAlpha = 1; };
  c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.imageSmoothingQuality = 'high'; c.lineJoin = c.lineCap = 'round';
  c.fillStyle = M.bg; c.fillRect(0, 0, BW, BH); const g = gdArt('grounds/th' + th); if (g) c.drawImage(g, 0, 0, BW, BH);
  // 能蓋塔的虛線區塊:淺色底、細虛線分格、粗虛線外框
  M.pads.forEach(([q, r, w, h]) => {
    const x = q * E, y = r * E; c.fillStyle = 'rgba(255,246,216,.74)'; box(x + 1, y + 1, w * E - 2, h * E - 2, 10); c.fill(); c.strokeStyle = 'rgba(138,90,52,.42)'; c.lineWidth = 1.6; c.setLineDash([5, 6]);
    for (let i = 1; i < w; i++) { line([[x + i * E, y + 4], [x + i * E, y + h * E - 4]]); c.stroke(); } for (let i = 1; i < h; i++) { line([[x + 4, y + i * E], [x + w * E - 4, y + i * E]]); c.stroke(); }
    c.strokeStyle = '#9a6a3c'; c.lineWidth = 3; c.setLineDash([10, 7]); box(x + 1.5, y + 1.5, w * E - 3, h * E - 3, 10); c.stroke(); c.setLineDash([]);
  });
  // 路:先畫全部的外線再畫裡面,兩條路交會的地方才不會有線
  const kind = i => ((M.water || [])[i] ? ['r_water', '#a8dcf4', '#5a93b8'] : M.stone ? ['r_stone', '#d3cab8', '#7d6a58'] : ['r_dirt', '#ecd2a0', '#96653a']), order = M.routes.map((p, i) => [p, kind(i)]);
  order.forEach(([p, k]) => { c.strokeStyle = 'rgba(90,60,30,.15)'; c.lineWidth = 46; line(p.map(([x, y]) => [x, y + 2])); c.stroke(); c.strokeStyle = k[2]; c.lineWidth = 40; line(p); c.stroke(); });
  order.forEach(([p, k]) => { const im = gdArt('grounds/' + k[0]); c.strokeStyle = im ? c.createPattern(im, 'repeat') : k[1]; c.lineWidth = 34; line(p); c.stroke(); });
  // 裝飾:不碰塔位、路、家。先放大的,剩下的空格放小的;由上往下畫,前面的蓋住後面的
  const far = (x, y, d) => RT.every(r => GD.near(r, x, y).dist > d) && Math.hypot(x - M.home[0], y - M.home[1]) > 84, used = pad.map(v => !!v), [big, small] = GD_SCN[key] || GD_SCN.farm, out = [], at = (q, r) => q >= 0 && r >= 0 && q < GD.COLS && r < GD.ROWS && !used[r * GD.COLS + q]; let nb = Math.floor(R() * big.length);
  const last = {}; for (let r = 0; r < GD.ROWS - 1; r++) for (let q = 0; q < GD.COLS - 1; q++) {
    const x = (q + 1) * E, y = (r + 1) * E; if (![[0, 0], [1, 0], [0, 1], [1, 1]].every(([a, b]) => at(q + a, r + b)) || !far(x, y, 62) || R() < .55) continue;
    let id = big[nb++ % big.length]; if (R() < .4) id = big[Math.floor(R() * big.length)]; if (/castle|lighthouse|torii/.test(id) && last[id]) continue; last[id] = 1; [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([a, b]) => { used[(r + b) * GD.COLS + q + a] = true; }); out.push([id, x + R() * 10 - 5, y + 32, 64]);
  }
  for (let i = 0; i < used.length; i++) { const q = i % GD.COLS, r = Math.floor(i / GD.COLS), x = (q + .5) * E, y = (r + .5) * E; if (!used[i] && R() < .34 && far(x, y, 46)) out.push([small[Math.floor(R() * small.length)], x + R() * 8 - 4, y + 16, 29 + R() * 5]); }
  out.sort((a, b) => a[2] - b[2]).forEach(([id, x, y, s]) => put(id, M.deco[(id.length + Math.round(x)) % M.deco.length], x, y, s, .82));      // 淡一點,才不會搶過塔和害蟲
  M.routes.forEach(p => put('gate', '🌿', Math.max(24, Math.min(BW - 24, p[0][0])), Math.max(20, Math.min(BH - 4, p[0][1] + 34)), 46));      // 害蟲進來的地方
  const [hx, hy] = M.home; put('home', '🏡', Math.max(50, Math.min(BW - 48, hx - 8)), hy + 24, 92); put('farmer', '🧑‍🌾', hx - 4, hy + 74, 50);
  // 四周淡淡的暗角,把視線收在中間
  const v = c.createRadialGradient(BW / 2, BH / 2, BH * .55, BW / 2, BH / 2, BW * .62); v.addColorStop(0, 'rgba(106,58,30,0)'); v.addColorStop(1, 'rgba(106,58,30,.1)'); c.fillStyle = v; c.fillRect(0, 0, BW, BH); c.restore();
}
