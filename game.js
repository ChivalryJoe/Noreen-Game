'use strict';
/* ===== 注音 ===== */
const Zmap = {};
(function () {
  let cur = null;
  for (const ch of ZSTR) {
    const c = ch.codePointAt(0);
    if ((c >= 0x3100 && c <= 0x312f) || 'ˊˇˋ˙'.includes(ch)) { if (cur) Zmap[cur] += ch; }
    else { cur = ch; Zmap[cur] = ''; }
  }
})();
// 字[注音] 可手動指定破音字;其餘依字典自動加注音
// 國語課本排法:注音直排在字的右邊,聲調符號在注音右側,輕聲點在注音上方
function zyHTML(c, z) {
  const neutral = z.startsWith('˙');
  let s = z.replace('˙', ''), tone = '';
  const m = s.match(/[ˊˇˋ]$/);
  if (m) { tone = m[0]; s = s.slice(0, -1); }
  return `<span class="zy"><span class="c">${c}</span><span class="p"><span class="col">${neutral ? '<span class="n">˙</span>' : ''}<span class="s">${s}</span></span>${tone ? `<span class="t">${tone}</span>` : ''}</span></span>`;
}
function zh(t) {
  return String(t).replace(/(.)\[([^\]]+)\]|(.)/gsu, (m, a, b, c) => {
    if (a) return zyHTML(a, b);
    const z = Zmap[c];
    return z ? zyHTML(c, z) : c;
  });
}
const plain = t => String(t).replace(/\[[^\]]+\]/g, '');

/* ===== 聲音 ===== */
let AC;
function tone(f, d, type = 'sine', at = 0, v = .12) {
  if (MUTE) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t = AC.currentTime + at, o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d);
  } catch (e) { }
}
const SND = {
  eel: () => { tone(300, .12, 'sine', 0); tone(450, .12, 'sine', .12); tone(380, .15, 'sine', .24); },
  crab: () => [0, .1, .2].forEach(a => tone(1200, .05, 'square', a, .06)),
  bird: () => [1500, 1900, 1600, 2100].forEach((f, i) => tone(f, .08, 'sine', i * .09)),
  fish: () => { tone(250, .1, 'triangle', 0); tone(200, .15, 'triangle', .1); },
  plant: () => { tone(520, .2, 'sine', 0); tone(660, .2, 'sine', .15); },
  newt: () => { tone(700, .08, 'triangle', 0); tone(900, .08, 'triangle', .1); tone(700, .12, 'triangle', .2); },
  ok: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .15, 'sine', i * .11)),
  soft: () => { tone(330, .2, 'sine'); tone(262, .25, 'sine', .15); },
  pop: () => tone(800, .07, 'sine'),
  bad: () => { tone(500, .15, 'triangle'); tone(420, .2, 'triangle', .12); }
};

/* ===== 資料 ===== */
const FRIENDS = {
  mochi: { n: '麻糬', e: '🐦', snd: 'bird', line: '啾啾!我是麻糬,我們做朋友吧!' },
  biscuit: { n: '餅乾', e: '🩷', snd: 'newt', line: '我是餅乾,請多多指教!' },
  dot: { n: '點點', e: '🦀', snd: 'crab', line: '我是點點,喀喀喀,你好!' },
  tide: { n: '招潮蟹', e: '🦀', snd: 'crab', line: '我是招潮蟹,我會揮大螯打招呼!' },
  pen: { n: '水筆仔', e: '🌱', snd: 'plant', line: '我是水筆仔,歡迎來紅樹林!' },
  mud: { n: '彈塗魚', e: '🐟', snd: 'fish', line: '我是彈塗魚,我會在泥巴上跳喔!' }
};
// 動植物的真實照片(img/ 資料夾);沒有照片的角色先用表情符號
const PHOTOS = {};   // 已不使用真實照片:所有動植物都改成可愛風格的畫(見 species.js)
// 圖片來源與授權(Wikimedia Commons)
const CREDITS = {};
function credits() {
  const rows = Object.keys(CREDITS).map(k => { const c = CREDITS[k]; return `<div class="row" style="font-size:20px;line-height:1.5"><span style="width:50px;height:50px;flex:none">${face(k, 50)}</span><div><b>${zh(c.n)}</b><br><span style="font-size:17px">${c.file}<br>作者:${c.by} ・ ${c.lic} ・ Wikimedia Commons</span></div></div>`; }).join('');
  overlay('圖片來源', rows + `<div style="font-size:17px;line-height:1.5;margin-top:8px">角色圖案是原創的可愛畫風,保留真實動植物的特徵。地圖資料 © OpenStreetMap contributors (ODbL)。</div>`);
}
// 點擊動植物:先叫聲,再念自我介紹(內容請對照景點導覽說明修改)
const INTRO = {
  mochi: '我是麻糬,是一隻麻雀。我的頭頂是咖啡色,臉頰有一塊黑色的點點,常常成群在屋簷和樹上跳來跳去喔!',
  biscuit: '我是餅乾,是一隻粉紅色的墨西哥鈍口螈,也叫六角恐龍。我的頭兩邊有像羽毛的外鰓,可以在水裡呼吸,我一輩子都住在水裡喔!',
  dot: '我是點點,是一隻三點蟹。我的背上有三個紅色的點點,最後一對腳像船槳,很會游泳喔!',
  tide: '我是招潮蟹。男生招潮蟹有一隻特別大的螯,會揮一揮來吸引女生。我們住在河口泥灘的小洞裡。',
  pen: '我是水筆仔,是紅樹林裡的樹。我的種子在樹上就先長[ㄓㄤˇ]成像筆的樣子,再掉進泥巴裡生根喔!',
  mud: '我是彈塗魚。我用胸鰭在泥灘上爬和跳,退潮的時候也能在水外面呼吸喔!'
};
function introduce(f) {
  const F = FRIENDS[f];
  if (SND[F.snd]) SND[F.snd]();
  const old = document.getElementById('intro'); if (old) old.remove();
  const b = document.createElement('div'); b.id = 'intro'; b.className = 'say';
  b.style.cssText = 'left:150px;top:20px;width:720px;z-index:40;font-size:28px';
  const txt = flavor(F.n, INTRO[f]);
  b.innerHTML = `<span style="font-size:50px;display:inline-block;vertical-align:middle">${face(f, 64)}</span> ${zh(txt)}`;
  stage.appendChild(b);
  setTimeout(() => say(txt, f), 900);
  setTimeout(() => b.remove(), 11000);
}
const RECIPES = {
  agei: { n: '阿給', need: { 豆皮: 1, 魚漿: 1 } },
  crisp: { n: '魚酥', need: { 小魚乾: 1, 麵粉: 1 } },
  egg: { n: '鐵蛋', need: { 雞蛋: 1, 醬油: 1 } },
  plum: { n: '酸梅湯', need: { 烏梅: 1, 冰糖: 1 } },
  bean: { n: '紅豆餅', need: { 紅豆: 1, 麵粉: 1 } },
  cake: { n: '小蛋糕', need: { 雞蛋: 1, 冰糖: 1 } },
  roll: { n: '蝦捲', need: { 蝦: 1, 海苔: 1 } },
  squid: { n: '烤魷魚', need: { 魷魚: 1, 醬油: 1 } },
  ball: { n: '魚丸湯', need: { 魚漿: 1, 蔥: 1 } },
  soup: { n: '鮮魚湯', need: { 小魚乾: 1, 蔥: 1 } },
  peacock: { n: '孔雀餅乾', need: { 麵粉: 1, 冰糖: 1 } },
  scallion: { n: '蔥油餅', need: { 麵粉: 1, 蔥: 1 } }
};
const BASICS = [{ n: '小蝦', hun: 15 }, { n: '小魚', hun: 20 }, { n: '海草', hun: 15 }];
// 食物/食材圖示:依名稱對應
const ICON = {
  小蝦: '🦐', 小魚: '🐟', 海草: '🌿',
  阿給: '🥟', 魚酥: '🍤', 鐵蛋: '🥚', 酸梅湯: '🥤', 紅豆餅: '🥮', 小蛋糕: '🧁', 蝦捲: '🍤', 烤魷魚: '🦑',
  魚丸湯: '🍲', 鮮魚湯: '🍜', 孔雀餅乾: '🍪', 蔥油餅: '🥞',
  豆皮: '🧇', 魚漿: '🐟', 小魚乾: '🐠', 麵粉: '🌾', 雞蛋: '🥚', 醬油: '🍶', 烏梅: '🍑', 冰糖: '🧊',
  紅豆: '🌰', 蝦: '🦐', 海苔: '🍙', 魷魚: '🦑', 蔥: '🌱'
};
const ico = n => ICON[n] || '🍽️';
const OUTFITS = ['帽子', '蝴蝶結', '圍巾', '墨鏡'];
// 升級學到的生活技能(2 級、3 級);魔法要用魔法碎片兌換
const STAMP_NEED = 3;   // 在同一個景點玩過 3 種不同的小遊戲,就得到紀念章
const SKILLS = ['點心達人', '拍照達人'];
const SKILL_INFO = { 點心達人: '做料理時,一次做出 2 份', 拍照達人: '過關時,多拍到 1 顆魔法碎片', 雷魔法: '畫線保護時,讓蜜蜂暈暈的停下來', 醫療魔法: '在家裡一按,所有狀態都變好' };
const MAGICS = [{ n: '雷魔法', cost: 5, e: '⚡' }, { n: '醫療魔法', cost: 5, e: '✨' }];
const hasSkill = (k, e = S.eels[S.active]) => e.skills.includes(k);
const ZAP = { until: 0, uses: 0 };   // 雷魔法:暫停車子與蜜蜂的時間、剩餘次數
const zapped = () => Date.now() < ZAP.until;
const LOCS = [
  {
    id: 'oldst', n: '淡水老街', e: '🏮', lat: 25.1706, lon: 121.4396, blurb: '淡水老街有好多好吃又好玩的小店。', games: ['diff'], friends: ['mochi'],
    loot: ['豆皮', '魚漿', '小魚乾', '麵粉', '雞蛋', '醬油', '烏梅', '冰糖'], recipes: ['agei', 'crisp', 'egg', 'plum'],
    pre: [['🐦', '麻糬', '歡迎來到淡水老街!', 'bird'], ['🥸', '壞壞', '嘿嘿!我要把可愛的小動物抓去賣錢!', null], ['🐦', '麻糬', '快來幫幫我們!', 'bird']],
    post: [['🥸', '壞壞', '哎呀!被發現了!今天先放過你們!', null]]
  },
  {
    id: 'fort', n: '紅毛城', e: '🏰', lat: 25.17539, lon: 121.43293, blurb: '紅毛城是一座很古老的紅色城堡。', games: ['quiz', 'lock'], friends: ['biscuit'],
    loot: ['紅豆', '麵粉', '雞蛋', '冰糖'], recipes: ['bean', 'cake'],
    pre: [['🩷', '餅乾', '這裡是紅毛城,是一座很古老的紅色城堡。', 'newt']],
    post: [['🩷', '餅乾', '你好聰明!', 'newt']]
  },
  {
    id: 'wharf', n: '漁人碼頭', e: '🌉', lat: 25.1820, lon: 121.41861, blurb: '漁人碼頭可以看夕陽,還有一座情人橋。', games: ['bridge'], friends: ['dot'],
    loot: ['蝦', '海苔', '魷魚', '醬油', '麵粉'], recipes: ['roll', 'squid'],
    pre: [['🦀', '點點', '歡迎來到漁人碼頭!這裡的夕陽最漂亮了。', 'crab']],
    post: [['🦀', '點點', '太棒了!', 'crab']]
  },
  {
    id: 'mangrove', n: '紅樹林', e: '🌳', lat: 25.15464, lon: 121.45545, blurb: '紅樹林是招潮蟹和彈塗魚的家。', games: ['quiz'], friends: ['tide', 'pen', 'mud'],
    loot: ['魚漿', '蔥', '小魚乾', '醬油'], recipes: ['ball', 'soup'],
    pre: [['🥸', '壞壞', '那隻招潮蟹看起來很值錢,我要抓住它!', null], ['🦀', '招潮蟹', '救命!請你幫幫我!', 'crab']],
    post: [['🥸', '壞壞', '可惡,又被擋住了!', null]]
  },
  {
    id: 'bali', n: '八里渡船頭', e: '⛴️', lat: 25.15929, lon: 121.43589, blurb: '從八里搭渡輪,就可以過河去淡水。', games: ['ferry', 'race'], friends: [],
    loot: ['麵粉', '冰糖', '蔥', '雞蛋'], recipes: ['peacock', 'scallion'],
    pre: [['🐧', '船長[ㄓㄤˇ]', '歡迎來到八里渡船頭!我們要搭渡輪過河囉!', null]],
    post: [['🐧', '船長[ㄓㄤˇ]', '出發囉!', null]]
  }
];
const STATS = [['mood', '😊', '心情'], ['hunger', '🍙', '飽足'], ['thirst', '💧', '水分'], ['sleep', '😴', '精神'], ['energy', '💪', '體力']];
const NEEDS = { hunger: '我肚子餓了', thirst: '我口渴了', sleep: '我想睡覺了', energy: '我沒有力氣了', mood: '我有一點無聊' };

/* ===== 存檔 ===== */
let S = null;
const mkEel = n => ({ name: n, mood: 80, hunger: 80, thirst: 80, sleep: 80, energy: 80, love: 0, exp: 0, skills: [], outfit: null });
const lv = e => 1 + Math.floor(e.exp / 2);
const clamp = v => Math.max(0, Math.min(100, v));
const add = (e, k, v) => { e[k] = clamp(e[k] + v); };
const rand = a => a[Math.floor(Math.random() * a.length)];
function save() {
  try {
    S.t = Date.now();
    localStorage.setItem('eel_' + S.name, JSON.stringify(S));
    const n = JSON.parse(localStorage.getItem('eel_names') || '[]');
    if (!n.includes(S.name)) { n.push(S.name); localStorage.setItem('eel_names', JSON.stringify(n)); }
  } catch (e) { }
}
function loadSave(name) {
  try {
    const s = localStorage.getItem('eel_' + name); if (!s) return null;
    const d = JSON.parse(s);
    d.friends = (d.friends || []).map(f => f === 'majji' ? 'mochi' : f === 'cow' ? 'cowYellow' : f); // 舊存檔改名相容(舊的「牛」改成黃牛)
    d.friends = [...new Set(d.friends)];
    d.recipeSrc = d.recipeSrc || {};
    d.cards = d.cards || {};
    if (d.cards.cow && !d.cards.cowYellow) { d.cards.cowYellow = d.cards.cow; delete d.cards.cow; }
    d.settings = d.settings || { mute: false };
    // 存檔版本與遷移:之後新增欄位時,在這裡依版本補上預設值
    d.ver = d.ver || 1;
    if (d.ver < 2) { d.resume = d.resume || null; d.shards = d.shards || 0; d.ver = 2; }
    if (d.ver < 3) { d.farm = d.farm || null; d.daily = d.daily || null; d.ver = 3; }
    d.played = d.played || {}; d.prog = d.prog || {}; d.inv = d.inv || {}; d.dishes = d.dishes || {}; d.recipes = d.recipes || []; d.outfits = d.outfits || []; d.stamps = d.stamps || [];
    Object.values(d.eels).forEach(e => { e.skills = e.skills || []; });
    Object.values(d.cards).forEach(c => { if (c.svg) c.svg = c.svg.split('🦎').join('🩷'); });   // 舊明信片郵票上的綠蜥蜴 → 粉紅
    return d;
  } catch (e) { return null; }
}
function names() { try { return JSON.parse(localStorage.getItem('eel_names') || '[]'); } catch (e) { return []; } }

/* ===== 畫面工具 ===== */
const stage = document.getElementById('stage');
function fit() {
  const s = Math.min(innerWidth / 1024, innerHeight / 768);
  stage.style.transform = `translate(${(innerWidth - 1024 * s) / 2}px,${(innerHeight - 768 * s) / 2}px) scale(${s})`;
  window.SC = s;
}
addEventListener('resize', fit); fit();
let cleanup = null;
// 柔和粉彩的風景背景(天空、雲、草丘、河流、花、樹)
// 現實時間:早上、白天、傍晚、晚上,天空會跟著變
function todPhase(d = new Date()) {
  const h = d.getHours();
  return h >= 5 && h < 8 ? 'morning' : h >= 8 && h < 17 ? 'day' : h >= 17 && h < 19 ? 'dusk' : 'night';
}
function sceneSVG(cls) {
  const T = todPhase();
  const k = cls.includes('home') ? 'home' : cls.includes('start') ? 'start' : cls.includes('map') ? 'meadow' : 'sky';
  const cloud = (x, y, s, i) => `<g class="cloud c${i}"><g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".95"><ellipse cx="0" cy="22" rx="74" ry="26"/><circle cx="-34" cy="6" r="26"/><circle cx="12" cy="-8" r="36"/><circle cx="52" cy="12" r="24"/></g></g>`;
  const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-9" y="0" width="18" height="60" rx="8" fill="#c79a66"/><circle cx="0" cy="-10" r="52" fill="#74cc6e"/><circle cx="-24" cy="6" r="34" fill="#74cc6e"/><circle cx="26" cy="8" r="36" fill="#74cc6e"/><circle cx="-14" cy="-26" r="22" fill="#9be08a" opacity=".7"/></g>`;
  const flowers = [[70, 660, '#fff'], [190, 712, '#ffb3c7'], [330, 645, '#ffe27a'], [470, 724, '#fff'], [620, 660, '#ffb3c7'], [760, 708, '#ffe27a'], [880, 652, '#fff'], [960, 716, '#ffb3c7'], [540, 694, '#ffe27a'], [120, 604, '#ffe27a'], [900, 612, '#fff']]
    .map(([x, y, c]) => `<g transform="translate(${x} ${y})"><circle cx="0" cy="-6" r="6" fill="${c}"/><circle cx="6" cy="0" r="6" fill="${c}"/><circle cx="0" cy="6" r="6" fill="${c}"/><circle cx="-6" cy="0" r="6" fill="${c}"/><circle r="4" fill="#ffb02e"/></g>`).join('');
  const SK = { morning: ['#ffc9a8', '#fff1d6'], day: ['#8fd8ff', '#e9f9ff'], dusk: ['#ff9e7a', '#ffe3b8'], night: ['#1f2a5c', '#4b5c9c'] }[T];
  const orb = T === 'night'
    ? '<circle cx="940" cy="160" r="40" fill="#fff8d6" opacity=".95"/><circle cx="956" cy="148" r="34" fill="' + SK[0] + '"/>' + [[120, 70], [300, 130], [520, 50], [700, 110], [820, 40], [60, 190], [420, 200], [620, 190]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff" opacity=".9"/>`).join('')
    : T === 'day' ? '<circle cx="960" cy="200" r="64" fill="#fff6c2" opacity=".7"/><circle cx="960" cy="200" r="40" fill="#ffe27a"/>'
    : `<circle cx="900" cy="330" r="70" fill="#fff0c0" opacity=".6"/><circle cx="900" cy="330" r="44" fill="${T === 'dusk' ? '#ff8a5c' : '#ffd27a'}"/>`;
  const sky = `<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SK[0]}"/><stop offset="1" stop-color="${SK[1]}"/></linearGradient><linearGradient id="wt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fe0ee"/><stop offset="1" stop-color="#5cc3df"/></linearGradient></defs><rect width="1024" height="768" fill="url(#sk)"/>${orb}`;
  const clouds = cloud(140, 100, 1, 0) + cloud(600, 70, .8, 1) + cloud(820, 200, .6, 2);
  const hills = '<path d="M0 400 Q160 320 330 385 T660 370 T1024 385 V768 H0Z" fill="#cdeeb0"/><path d="M0 450 Q220 380 440 440 T820 425 T1024 450 V768 H0Z" fill="#b4e394"/>';
  let body;
  if (k === 'home' || k === 'start') {
    const waves = [[120, 500], [380, 540], [640, 505], [860, 545]].map(([x, y]) => `<path class="wave" d="M${x} ${y} q20 -12 40 0 t40 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>`).join('');
    body = hills + `<path d="M0 470 Q256 450 512 468 T1024 462 V620 H0Z" fill="url(#wt)"/>${waves}<path d="M0 590 Q256 555 512 582 T1024 572 V768 H0Z" fill="#9dd97c"/><path d="M0 640 Q300 612 600 636 T1024 628 V768 H0Z" fill="#8fd070"/>` + flowers + tree(90, 400, .9) + tree(950, 395, .8);
  } else if (k === 'meadow') {
    body = hills + '<path d="M0 330 Q300 290 620 322 T1024 310 V768 H0Z" fill="#a6dd84"/><path d="M0 560 Q300 520 620 552 T1024 540 V768 H0Z" fill="#98d578"/>' + flowers + tree(70, 300, .8) + tree(960, 290, .7);
  } else {
    body = '<path d="M0 560 Q200 500 420 548 T820 530 T1024 556 V768 H0Z" fill="#cdeeb0"/><path d="M0 640 Q300 590 640 630 T1024 620 V768 H0Z" fill="#b4e394"/>';
  }
  const tint = T === 'night' ? '<rect width="1024" height="768" fill="#1a2250" opacity=".30"/>' : T === 'dusk' ? '<rect width="1024" height="768" fill="#ff8a5c" opacity=".10"/>' : '';
  return `<svg class="scene" viewBox="0 0 1024 768">${sky}${T === 'night' ? '' : clouds}${body}${tint}</svg>`;
}
function screen(cls, html) {
  if (cleanup) { try { cleanup(); } catch (e) { } cleanup = null; }
  stage.className = 'plush';
  stage.innerHTML = `<div class="scr ${cls}">${sceneSVG(cls)}${html}</div>`;
  return stage.firstChild;
}
function btn(label, x, y, fn, cls = '', w) {
  const b = document.createElement('button');
  b.className = 'btn ' + cls; b.innerHTML = zh(label);
  b.style.left = x + 'px'; b.style.top = y + 'px'; if (w) b.style.width = w + 'px';
  // 只念文字:表情符號、箭頭不念(由 say 內部清掉)
  b.onclick = e => { SND.pop(); if (/[一-鿿A-Za-z0-9]/.test(cleanSpeech(label))) say(label); fn(e); };
  return b;
}
function put(parent, el) { parent.appendChild(el); return el; }
function overlay(title, bodyHtml, onClose, closeLabel = '關閉') {
  const o = document.createElement('div'); o.className = 'overlay';
  o.innerHTML = `<div class="panel"><h2>${zh(title)}</h2><div class="pb">${bodyHtml}</div></div>`;
  stage.appendChild(o);
  const c = btn(closeLabel, 680, 640, () => { o.remove(); onClose && onClose(); }, 'go');
  o.appendChild(c);
  return o;
}
function dialog(lines, cb) {
  let i = 0;
  const o = document.createElement('div'); o.className = 'overlay'; stage.appendChild(o);
  const next = () => {
    if (i >= lines.length) { o.remove(); cb && cb(); return; }
    const [em, who, text0, snd] = lines[i++], text = flavor(who, text0);   // 動植物角色加上自己的口頭禪
    const fid = FRIEND_BY_NAME[cleanSpeech(who)];
    o.innerHTML = `<div class="portrait">${fid ? face(fid, 130) : em}</div>
      <div class="dlg"><span class="tag">${zh(who)}</span>${zh(text)}<span class="nx">▼</span></div>`;
    if (snd && SND[snd]) SND[snd]();
    say(text, voiceKeyFor(who));   // 只念這個角色說的話,用這個角色自己的口氣
  };
  o.onclick = next; next();
}
// 粉紅蠑螈小圖(照片載入失敗或郵票上用,取代綠色蜥蜴符號)
const AXO_G = '<path d="M14 70 Q2 60 6 78 Q22 86 34 76Z" fill="#f7b6c8"/><ellipse cx="48" cy="68" rx="34" ry="17" fill="#fbd0dc"/><ellipse cx="34" cy="84" rx="7" ry="5" fill="#f7b6c8"/><ellipse cx="62" cy="85" rx="7" ry="5" fill="#f7b6c8"/><g stroke="#ff6f91" stroke-width="5" stroke-linecap="round"><path d="M48 36 L34 24 M46 46 L28 42 M48 56 L32 62"/></g><circle cx="64" cy="50" r="22" fill="#fde3ea"/><circle cx="72" cy="45" r="3.2" fill="#3a2a2a"/><circle cx="73" cy="44" r="1" fill="#fff"/><path d="M62 58 Q70 66 80 56" stroke="#3a2a2a" stroke-width="2.5" fill="none" stroke-linecap="round"/><ellipse cx="76" cy="54" rx="4.5" ry="3" fill="#ff9db1" opacity=".7"/>';
function ICONFB(id, px) {
  if (id === 'biscuit') return `<svg viewBox="0 0 100 100" width="${px}" height="${px}" style="vertical-align:middle">${AXO_G}</svg>`;
  return FRIENDS[id] ? FRIENDS[id].e : '';
}
// 動植物的圖:有真實照片(img/編號.jpg)就用照片,沒有就用表情符號
function face(id, px) {
  const F = FRIENDS[id]; if (!F) return '';
  const POS = { mochi: '60% 22%', biscuit: '66% 55%', dot: '45% 50%', tide: '46% 62%', pen: '40% 62%', mud: '84% 36%' };   // 讓動物的頭在圓圈中央
  if (typeof PHOTOS !== 'undefined' && PHOTOS[id]) return `<img src="img/${PHOTOS[id]}" alt="${F.n}" style="width:${px}px;height:${px}px;object-fit:cover;object-position:${POS[id] || '50% 50%'};border-radius:50%;vertical-align:middle" onerror="this.outerHTML=ICONFB('${id}',${px})">`;
  return ICONFB(id, px);
}
function toast(msg, ms = 1800) {
  const t = document.createElement('div'); t.className = 'say';
  t.style.cssText = 'left:200px;top:30px;width:620px;z-index:30;text-align:center';
  t.innerHTML = zh(msg); stage.appendChild(t); setTimeout(() => t.remove(), ms);
}

/* ===== 鰻的圖 ===== */
function eelSVG(kind, outfit, w = 200) {
  const id = 'k' + Math.random().toString(36).slice(2, 8);
  const orange = kind === 'a';
  const defs = `<clipPath id="${id}"><rect x="60" y="90" width="80" height="262" rx="40"/><ellipse cx="100" cy="112" rx="54" ry="48"/></clipPath>
    <linearGradient id="${id}g" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#7a5a2a" stop-opacity=".3"/></linearGradient>
    <pattern id="${id}p" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1.2" cy="1.2" r=".9" fill="#a88a5a"/></pattern>`;
  const OR = '#ffa23a', BODY = '#fffdf6', INK = '#4a3826';
  const bands = [[178, 22], [222, 30], [276, 34]].map(([y, h]) => `<rect x="40" y="${y}" width="130" height="${h}" fill="${OR}"/>`).join('');
  const spots = `<ellipse cx="80" cy="112" rx="15" ry="19" fill="${INK}"/><circle cx="88" cy="200" r="8" fill="${INK}"/><ellipse cx="82" cy="270" rx="17" ry="13" fill="${INK}"/><circle cx="112" cy="235" r="5" fill="${INK}"/><circle cx="76" cy="160" r="5" fill="${INK}"/><circle cx="116" cy="170" r="6" fill="${INK}"/>`;
  const art = `<g clip-path="url(#${id})"><rect width="200" height="360" fill="${BODY}"/>${orange ? `<rect x="40" y="40" width="130" height="118" fill="${OR}"/>${bands}` : spots}
    <rect class="shade" width="200" height="360" fill="url(#${id}g)"/><rect class="tex" width="200" height="360" fill="url(#${id}p)" opacity=".05"/>
    <ellipse class="shade" cx="78" cy="215" rx="9" ry="84" fill="#fff" opacity=".4"/><ellipse class="shade" cx="84" cy="92" rx="22" ry="11" fill="#fff" opacity=".5"/></g>`;
  const eye = orange ? '<circle cx="122" cy="106" r="17" fill="#fff" stroke="#d8cfc0" stroke-width="2"/>' : '<circle cx="122" cy="106" r="18" fill="#ffd400"/>';
  const face = eye + `<circle cx="122" cy="106" r="11" fill="${INK}"/><circle cx="127" cy="101" r="4.5" fill="#fff"/><circle cx="117" cy="112" r="2.2" fill="#fff"/>
    <ellipse cx="138" cy="130" rx="10" ry="6.5" fill="#ff9db1" opacity=".65"/><path d="M110 138 Q126 150 146 138" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  const OF = {
    帽子: '<path d="M58 84 Q100 6 146 84 Z" fill="#e53935"/><circle cx="102" cy="26" r="9" fill="#fff"/>',
    蝴蝶結: '<path d="M100 160 L66 142 L66 178 Z M100 160 L134 142 L134 178 Z" fill="#ff7eb6"/><circle cx="100" cy="160" r="8" fill="#e91e8c"/>',
    圍巾: '<rect x="54" y="150" width="92" height="22" rx="11" fill="#43a047"/><rect x="108" y="160" width="18" height="46" rx="8" fill="#2e7d32"/>',
    墨鏡: '<rect x="100" y="94" width="48" height="24" rx="10" fill="#111" opacity=".92"/>'
  };
  const ol = '<g class="ol"><rect x="60" y="90" width="80" height="262" rx="40"/><ellipse cx="100" cy="112" rx="54" ry="48"/></g>';
  return `<svg class="eel" viewBox="0 0 200 360" width="${w}" height="${w * 1.8}"><defs>${defs}</defs>${art}${ol}${face}${outfit ? OF[outfit] || '' : ''}</svg>`;
}

/* ===== 開始畫面 ===== */
function start() {
  S = null;
  const list = names();
  const sc = screen('bg-start', `
    <div class="title" style="top:50px;font-size:62px">${zh('花園鰻大冒險')}</div>
    <div style="position:absolute;left:90px;top:190px;width:150px;height:215px;overflow:hidden" class="wiggle">${eelSVG('a', null, 150)}</div>
    <div class="mound" style="left:75px;top:350px"><svg width="180" height="90" viewBox="0 0 180 90"><ellipse cx="90" cy="62" rx="86" ry="22" fill="rgba(90,70,30,.15)"/><ellipse cx="90" cy="56" rx="82" ry="26" fill="#f6dfaa"/><ellipse cx="90" cy="48" rx="58" ry="15" fill="#fbe9bd"/></svg></div>
    <div style="position:absolute;left:780px;top:190px;width:150px;height:215px;overflow:hidden" class="wiggle">${eelSVG('b', null, 150)}</div>
    <div class="mound" style="left:765px;top:350px"><svg width="180" height="90" viewBox="0 0 180 90"><ellipse cx="90" cy="62" rx="86" ry="22" fill="rgba(90,70,30,.15)"/><ellipse cx="90" cy="56" rx="82" ry="26" fill="#f6dfaa"/><ellipse cx="90" cy="48" rx="58" ry="15" fill="#fbe9bd"/></svg></div>
    <div class="say" style="left:290px;top:210px;width:450px;text-align:center">${zh('請輸入你的名字')}<br>
      <input id="nm" style="font-size:36px;width:380px;text-align:center;border:3px solid #7fd0f0;border-radius:16px;padding:6px" maxlength="8" autocomplete="off"></div>`);
  put(sc, btn('開始', 400, 400, () => {
    const name = document.getElementById('nm').value.trim();
    if (!name) { SND.bad(); toast('請先輸入名字'); return; }
    const old = loadSave(name);
    if (old) { S = old; home(true); } else pick(name);
  }, 'big go'));
  if (list.length) {
    put(sc, Object.assign(document.createElement('div'), { className: 'say', innerHTML: zh('我是:') + list.map(n => `<button class="btn" style="position:static;margin:4px">${n}</button>`).join('') }));
    const box = sc.lastChild; box.style.cssText += ';left:200px;top:540px;width:620px;text-align:center';
    box.querySelectorAll('button').forEach((b, i) => b.onclick = () => { document.getElementById('nm').value = list[i]; SND.pop(); });
  }
}
function pick(name) {
  const sc = screen('bg-start', `<div class="title" style="top:50px">${zh('選一隻鰻來冒險')}</div>`);
  [['a', '橘橘', 180], ['b', '小斑', 600]].forEach(([k, n, x]) => {
    const c = document.createElement('div'); c.className = 'card'; c.style.cssText = `left:${x}px;top:170px;width:240px;height:500px`;
    c.innerHTML = `<div class="wiggle" style="margin-top:20px">${eelSVG(k, null, 170)}</div><div>${zh(k === 'a' ? '橘白條紋鰻' : '白底黑斑鰻')}</div>`;
    c.onclick = () => {
      const nm = prompt('幫牠取個名字吧!', n) || n;
      const other = k === 'a' ? '白白' : '橘橘';
      S = { name, style: 'plush', active: k, eels: { a: mkEel(k === 'a' ? nm : other), b: mkEel(k === 'b' ? nm : other) }, inv: {}, recipes: [], dishes: {}, outfits: [], stamps: [], friends: [], cards: {}, played: {}, settings: { mute: false }, prog: {}, shards: 0, ver: 3, resume: null, farm: null, daily: null, t: Date.now() };
      SND.eel(); save(); home(true);
    };
    sc.appendChild(c);
  });
}

/* ===== 家 ===== */
let calledAt = 0;
function home(fresh) {
  setMute(S.settings && S.settings.mute);
  if (fresh) {
    const hrs = Math.min(5, (Date.now() - (S.t || Date.now())) / 36e5);   // 離開多久(現實時間),最多算 5 小時
    ['a', 'b'].forEach(k => ['hunger', 'thirst', 'sleep', 'energy'].forEach(s => add(S.eels[k], s, -Math.round(hrs * 6))));
  }
  const e = S.eels[S.active], ok = S.active === 'a' ? 'b' : 'a', o = S.eels[ok];
  const bars = STATS.map(([k, ic, lb], i) => `<div class="bar ${e[k] < 35 ? 'low' : ''}" style="left:20px;top:${112 + i * 62}px">${ic} ${zh(lb)}<i><b style="width:${e[k]}%"></b></i></div>`).join('');
  const sc = screen('bg-home', `
    <div class="say" style="left:376px;top:14px;max-width:465px;box-sizing:border-box;white-space:nowrap;font-size:22px;padding:2px 18px"><span id="en">${zh(e.name)}</span> ${zh('等級')}${lv(e)} ⭐ ❤️${e.love}</div>
    <div class="say" id="clk" style="left:14px;top:14px;font-size:21px;padding:0 14px;line-height:1.7;z-index:2"></div>
    ${bars}
    <div class="eelw wiggle" id="me" style="left:380px;top:110px;width:250px;height:350px;overflow:hidden">${eelSVG(S.active, e.outfit, 250)}</div>
    <div class="mound" style="left:330px;top:380px"><svg width="350" height="150" viewBox="0 0 350 150"><ellipse cx="175" cy="118" rx="168" ry="44" fill="rgba(90,70,30,.15)"/><ellipse cx="175" cy="108" rx="160" ry="48" fill="#f6dfaa"/><ellipse cx="175" cy="96" rx="120" ry="30" fill="#fbe9bd"/><circle cx="60" cy="116" r="6" fill="#ecd196"/><circle cx="290" cy="120" r="5" fill="#ecd196"/><circle cx="240" cy="132" r="4" fill="#ecd196"/></svg></div>
    <div class="eelw small" id="ot" style="left:760px;top:290px;width:120px;height:160px;overflow:hidden">${eelSVG(ok, o.outfit, 120)}</div>
    <div class="mound" style="left:735px;top:385px"><svg width="170" height="90" viewBox="0 0 170 90"><ellipse cx="85" cy="62" rx="82" ry="22" fill="rgba(90,70,30,.15)"/><ellipse cx="85" cy="56" rx="78" ry="26" fill="#f6dfaa"/><ellipse cx="85" cy="48" rx="56" ry="15" fill="#fbe9bd"/></svg></div>
    <div class="say" style="left:690px;top:470px;width:260px;box-sizing:border-box;text-align:center;font-size:22px;padding:0 10px;white-space:nowrap">${zh(o.name)}</div>
    <div class="say" style="left:700px;top:526px;width:310px;box-sizing:border-box;text-align:center;font-size:19px;padding:0 10px;background:#ffe9a0;white-space:nowrap">${zh('點我,換我來玩')}</div>`);
  const eelKey = S.active === 'a' ? 'eelA' : 'eelB';
  document.getElementById('me').onclick = () => { SND.eel(); say(e.name, eelKey); };
  document.getElementById('ot').onclick = () => { S.active = ok; save(); SND.eel(); home(); };
  put(sc, btn('⚙️ 設定', 850, 12, settings, ''));
  const bs = [
    ['🍙 餵食', feedMenu, ''],
    ['😴 睡覺', sleepRoom, ''],
    ['🎈 玩耍', playMenu, ''],
    ['🍳 料理', cookMenu, ''], ['👕 換裝', outfitMenu, ''], ['💎 魔法', magicMenu, ''], ['🌱 農場', farm, ''], ['📖 收藏', collection, ''],
    ['🧭 出門冒險', map, 'go']
  ];
  const bar = put(sc, Object.assign(document.createElement('div'), { className: 'homebtns' }));
  bs.forEach(([l, f, c]) => { const b = btn(l, 0, 0, f, c); b.style.position = 'static'; bar.appendChild(b); });
  if (e.skills.includes('醫療魔法')) put(sc, btn('✨ 醫療魔法', 20, 530, () => { STATS.forEach(([k]) => add(e, k, 30)); SND.ok(); toast('傷腦筋都好了!'); save(); home(); }, 'ok'));
  // 鰻主動說出需求
  const low = STATS.map(([k]) => k).filter(k => e[k] < 35).sort((a, b) => e[a] - e[b])[0];
  const t = setTimeout(() => {
    const m = low ? NEEDS[low] : greeting(e);
    const b = document.createElement('div'); b.className = 'say'; b.style.cssText = 'left:650px;top:84px;width:360px;box-sizing:border-box;font-size:24px;line-height:1.7;z-index:3'; b.innerHTML = zh(m);
    sc.appendChild(b); SND.eel(); say(m, eelKey);
  }, 600);
  const tick = () => { const c = document.getElementById('clk'); if (c) c.innerHTML = clockHTML(); };
  tick(); const iv = setInterval(tick, 20000);
  cleanup = () => { clearTimeout(t); clearInterval(iv); };
  if (fresh) setTimeout(() => { if (document.getElementById('clk')) dailyCheck(); }, 900);
}
// 餵食:可以一直點,吃飽了會說「我吃飽了」;按「回主畫面」才離開
function feedMenu() {
  const e = S.eels[S.active], eelKey = S.active === 'a' ? 'eelA' : 'eelB';
  const o = overlay('餵食', '', () => home(), '回主畫面');
  const pb = o.querySelector('.pb');
  function render() {
    const keep = o.querySelector('.panel').scrollTop;
    let h = `<div class="row" style="background:#fff7d6"><span style="font-size:36px">${S.active === 'a' ? '🟠' : '⚪'}</span>${zh(e.name)}
      <div class="bar ${e.hunger < 35 ? 'low' : ''}" style="position:static;width:300px;margin-left:auto">${zh('飽足')} ${Math.round(e.hunger)}%<i><b style="width:${e.hunger}%"></b></i></div></div>`;
    h += `<div class="row" style="background:#e8f6ff"><span style="font-size:40px">💧</span>${zh('水')}
      <div class="bar ${e.thirst < 35 ? 'low' : ''}" style="position:static;width:260px;margin-left:12px">${zh('水分')} ${Math.round(e.thirst)}%<i><b style="width:${e.thirst}%"></b></i></div><button class="btn" data-w="1">${zh('喝')}</button></div>`;
    h += BASICS.map((b, i) => `<div class="row"><span style="font-size:40px">${ico(b.n)}</span>${zh(b.n)}<button class="btn" data-b="${i}">${zh('吃')}</button></div>`).join('');
    h += Object.keys(S.dishes).filter(k => S.dishes[k] > 0).map(k => `<div class="row"><span style="font-size:40px">${ico(k)}</span>${zh(k)} x${S.dishes[k]}<button class="btn" data-d="${k}">${zh('吃')}</button></div>`).join('');
    pb.innerHTML = h;
    o.querySelector('.panel').scrollTop = keep;
    pb.querySelectorAll('[data-w]').forEach(b => b.onclick = () => {
      if (e.thirst >= 98) { SND.soft(); toast('我不渴了!'); say('我不渴了,謝謝你!', eelKey); return; }
      add(e, 'thirst', 45); add(e, 'mood', 5); SND.ok(); save(); const w = rand(['咕嚕咕嚕,好好喝!', '水好好喝!']); toast(w, 1100); say(w, eelKey); render();
    });
    pb.querySelectorAll('[data-b]').forEach(b => b.onclick = () => eat(() => add(e, 'hunger', BASICS[b.dataset.b].hun)));
    pb.querySelectorAll('[data-d]').forEach(b => b.onclick = () => eat(() => { S.dishes[b.dataset.d]--; add(e, 'hunger', 40); add(e, 'mood', 20); e.love += 2; }));
  }
  function eat(apply) {
    if (e.hunger >= 98) { SND.soft(); toast('我吃飽了!'); say('我吃飽了,謝謝你!', eelKey); return; }
    apply(); add(e, 'mood', 3); SND.ok(); save();
    const word = rand(['好好吃!', '好好吃喔!', '真好吃!', '謝謝你!']); toast(word, 1100); say(word, eelKey);
    render();
  }
  render();
}
// 設定:改鰻的名字、開關聲音、選擇比較自然的聲音
function settings() {
  refreshVoices();
  const opt = sel => '<option value="">自動(推薦)</option>' + VOICES.map(v => `<option value="${v.name}" ${v.name === sel ? 'selected' : ''}>${v.name} (${v.lang})</option>`).join('');
  const body = `
    <div class="row">🟠 ${zh('橘白條紋鰻')}<input id="na" class="ti" value="${S.eels.a.name}" maxlength="6"></div>
    <div class="row">⚪ ${zh('白底黑斑鰻')}<input id="nb" class="ti" value="${S.eels.b.name}" maxlength="6"></div>
    <div class="row">🎂 ${zh('生日')}<input id="bm" class="ti" style="width:90px;margin:0 6px" type="number" min="1" max="12" placeholder="月" value="${S.settings.bm || ''}">${zh('月')}<input id="bd" class="ti" style="width:90px;margin:0 6px" type="number" min="1" max="31" placeholder="日" value="${S.settings.bd || ''}">${zh('日')}</div>
    <div class="row"><span id="mi" style="font-size:36px">${MUTE ? '🔇' : '🔊'}</span>${zh('聲音')}<button class="btn" id="mt">${zh(MUTE ? '關' : '開')}</button></div>
    <div style="font-size:20px;line-height:2;margin-top:8px">
      ${zh('女聲')} <select id="vf" class="ti" style="width:380px;margin:0">${opt(S.settings.voiceF)}</select> <button class="btn" id="tf" style="position:static;padding:0 14px;font-size:20px">${zh('試聽')}</button><br>
      ${zh('男聲')} <select id="vm" class="ti" style="width:380px;margin:0">${opt(S.settings.voiceM)}</select> <button class="btn" id="tm" style="position:static;padding:0 14px;font-size:20px">${zh('試聽')}</button><br>
      <button class="btn" id="dl" style="position:static;padding:0 14px;font-size:20px">⬇️ ${zh('下載全部配音(沒有網路也能聽)')}</button> <span id="dlp"></span><br>
      <small style="line-height:1.5;display:block;margin-top:6px">${zh('沒有配音的句子會用裝置的聲音唸。請家長到 iPad「設定 → 輔助使用 → 語音內容 → 聲音 → 中文」,下載「增強」版的聲音,再回來這裡選擇。')}</small></div>`;
  const o = overlay('設定', body, () => {
    const a = o.querySelector('#na').value.trim(), b = o.querySelector('#nb').value.trim();
    if (a) S.eels.a.name = a.slice(0, 6); if (b) S.eels.b.name = b.slice(0, 6);
    const bm = +o.querySelector('#bm').value, bd = +o.querySelector('#bd').value; S.settings.bm = bm >= 1 && bm <= 12 ? bm : 0; S.settings.bd = bd >= 1 && bd <= 31 ? bd : 0;
    save(); home();
  });
  o.querySelector('#mt').onclick = () => {
    S.settings.mute = !S.settings.mute; setMute(S.settings.mute); save();
    o.querySelector('#mi').textContent = MUTE ? '🔇' : '🔊'; o.querySelector('#mt').innerHTML = zh(MUTE ? '關' : '開');
    if (!MUTE) { SND.ok(); say('聲音打開了', 'guide'); }
  };
  o.querySelector('#vf').onchange = e => { S.settings.voiceF = e.target.value || null; save(); };
  o.querySelector('#vm').onchange = e => { S.settings.voiceM = e.target.value || null; save(); };
  o.querySelector('#dl').onclick = () => {
    const p = o.querySelector('#dlp'); p.textContent = '下載中…';
    downloadVoices((n, t) => { p.textContent = n + ' / ' + t; }).then(() => { p.textContent = '好了!'; }).catch(() => { p.textContent = '需要連上網路'; });
  };
  o.querySelector('#tf').onclick = () => say('哈囉,我是你的小夥伴,今天一起去冒險吧!', 'guide');
  o.querySelector('#tm').onclick = () => say('哈囉,我是壞壞,嘿嘿嘿!', 'bad');
}
// 過關慶祝:彩帶、獎盃、三顆星,還有誇獎的話
function celebrate(cb) {
  const e = S.eels[S.active], eelKey = S.active === 'a' ? 'eelA' : 'eelB';
  const praise = rand(['你好棒喔!', '太厲害了!', '你是最棒的小冒險家!', '哇,好聰明!', '做得太好了!', '我們成功了,好開心!', '好厲害,你真是小天才!']);
  const sc = screen('bg-map', `<div id="conf" style="position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:5"></div>
    <div class="title" style="top:40px;font-size:80px">${zh('過關了!')}</div>
    <div class="pop" style="position:absolute;left:0;right:0;top:150px;text-align:center;font-size:70px">🏆</div>
    <div class="pop2" style="position:absolute;left:0;right:0;top:240px;text-align:center;font-size:56px;letter-spacing:12px">⭐⭐⭐</div>
    <div class="eelw jump" style="left:405px;top:320px;width:230px;height:260px;overflow:hidden">${eelSVG(S.active, e.outfit, 230)}</div>
    <div class="mound" style="left:350px;top:490px"><svg width="340" height="110" viewBox="0 0 350 150"><ellipse cx="175" cy="108" rx="160" ry="48" fill="#f6dfaa"/><ellipse cx="175" cy="96" rx="120" ry="30" fill="#fbe9bd"/></svg></div>
    <div class="say" style="left:112px;top:600px;width:800px;box-sizing:border-box;text-align:center;font-size:36px">${zh(S.name + ',' + praise)}</div>`);
  const conf = sc.querySelector('#conf'), EM = ['🎉', '✨', '⭐', '🎊', '💖', '🌸'];
  for (let i = 0; i < 60; i++) {
    const s = document.createElement('span'); s.className = 'cf'; s.textContent = rand(EM);
    s.style.cssText = `left:${Math.random() * 100}%;font-size:${24 + Math.random() * 30}px;animation-duration:${2.5 + Math.random() * 3}s;animation-delay:${Math.random() * 2.5}s`;
    conf.appendChild(s);
  }
  SND.ok(); setTimeout(() => SND.ok(), 500);
  setTimeout(() => say(praise, eelKey), 700);
  put(sc, btn('🎁 領取獎勵', 380, 676, cb, 'go'));
}
const recipeSrc = r => (S.recipeSrc || {})[r] || (LOCS.find(l => l.recipes.includes(r)) || {}).n || '升級獎勵';
let cookFilter = 'all';     // all 全部 / can 只看能做的 / hide 隱藏能做的
function cookMenu() {
  const canMake = R => Object.keys(R.need).every(k => (S.inv[k] || 0) >= R.need[k]);
  const list = S.recipes.filter(r => cookFilter === 'all' || (cookFilter === 'can') === canMake(RECIPES[r]));
  const rows = list.map(r => {
    const R = RECIPES[r], can = canMake(R);
    return `<div class="row"><span style="font-size:40px">${ico(R.n)}</span>${zh(R.n)} <small style="color:#8a6a2a">${zh('來源:' + recipeSrc(r))}</small> <small>${Object.keys(R.need).map(k => ico(k) + zh(k) + (S.inv[k] || 0) + '/' + R.need[k]).join(' ')}</small><button class="btn" data-r="${r}" ${can ? '' : 'disabled style="opacity:.4"'}>${zh('做')}</button></div>`;
  }).join('') || `<div>${zh(S.recipes.length ? '這裡沒有食譜喔,換個篩選看看!' : '還沒有食譜,出門冒險就會得到!')}</div>`;
  const F = [['all', '全部'], ['can', '只看能做的'], ['hide', '隱藏能做的']];
  const bar = `<div style="margin-bottom:8px">${F.map(([k, t]) => `<button class="btn" data-f="${k}" style="position:static;padding:0 12px;margin-right:8px;font-size:20px;${cookFilter === k ? 'background:#ffd54f' : 'opacity:.8'}">${zh(t)}</button>`).join('')}</div>`;
  const o = overlay('料理', bar + rows);
  o.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { cookFilter = b.dataset.f; o.remove(); cookMenu(); });
  o.querySelectorAll('[data-r]').forEach(b => b.onclick = () => {
    const R = RECIPES[b.dataset.r]; if (!canMake(R)) return;
    Object.keys(R.need).forEach(k => S.inv[k] -= R.need[k]);
    const n = hasSkill('點心達人') ? 2 : 1;
    S.dishes[R.n] = (S.dishes[R.n] || 0) + n; save(); o.remove();
    cookAnim(R, n, () => { toast(R.n + '做好了!' + (n > 1 ? '點心達人多做了一份!' : '')); cookMenu(); });
  });
}
// 煮菜動畫:食材一個一個丟進鍋子,冒煙、攪一攪,最後端出料理
function cookAnim(R, n, cb) {
  const ing = Object.keys(R.need).map(k => ico(k)).join('');
  const v = document.createElement('div'); v.className = 'overlay'; v.style.zIndex = 60; v.style.background = 'rgba(255,243,214,.97)';
  v.innerHTML = `<style>
    @keyframes ckDrop{0%{transform:translateY(-220px) scale(.6);opacity:0}60%{opacity:1}100%{transform:translateY(60px) scale(1);opacity:0}}
    @keyframes ckStir{0%,100%{transform:rotate(-14deg)}50%{transform:rotate(14deg)}}
    @keyframes ckSteam{0%{transform:translateY(0) scale(.6);opacity:0}30%{opacity:.9}100%{transform:translateY(-130px) scale(1.4);opacity:0}}
    @keyframes ckHop{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}
    @keyframes ckOut{0%{transform:scale(0) rotate(-30deg);opacity:0}70%{transform:scale(1.35) rotate(8deg);opacity:1}100%{transform:scale(1) rotate(0);opacity:1}}
    .ck{position:absolute;text-align:center}
  </style>
  <div class="title" style="top:50px;font-size:60px">${zh('煮菜中…')}</div>
  <div class="ck" style="left:362px;top:300px;width:300px;font-size:150px;animation:ckHop .5s infinite">🍲</div>
  <div class="ck" style="left:360px;top:200px;width:300px;font-size:60px;letter-spacing:14px;animation:ckDrop 1.1s ease-in 2 both">${ing}</div>
  <div class="ck" style="left:560px;top:230px;font-size:80px;transform-origin:50% 100%;animation:ckStir .6s infinite">🥄</div>
  ${[0, 1, 2].map(i => `<div class="ck" style="left:${400 + i * 90}px;top:290px;font-size:46px;animation:ckSteam 1.2s ${i * .35}s infinite">☁️</div>`).join('')}
  <div class="ck" id="ckr" style="left:312px;top:300px;width:400px;font-size:150px;opacity:0">${ico(R.n)}</div>
  <div class="say" id="ckt" style="left:112px;top:620px;width:800px;box-sizing:border-box;text-align:center;font-size:36px;opacity:0">${zh(R.n + '做好了!')}${n > 1 ? '<br>' + zh('點心達人多做了一份!') : ''}</div>`;
  stage.appendChild(v);
  try { SND.pop && SND.pop(); } catch (e) {}
  const t1 = setTimeout(() => { v.querySelectorAll('.ck').forEach(x => { if (x.id !== 'ckr') x.style.display = 'none'; }); v.querySelector('.title').innerHTML = zh('好香喔!'); const r = v.querySelector('#ckr'); r.style.opacity = 1; r.style.animation = 'ckOut .6s both'; v.querySelector('#ckt').style.opacity = 1; SND.ok(); say(R.n + '做好了!'); }, 2300);
  const t2 = setTimeout(end, 4200);
  function end() { clearTimeout(t1); clearTimeout(t2); if (!v.parentNode) return; v.remove(); cb(); }
  v.onclick = end;
}
// 魔法:用魔法碎片兌換,每隻鰻各自學
function magicMenu() {
  const e = S.eels[S.active];
  const rows = MAGICS.map(m => {
    const has = e.skills.includes(m.n), can = S.shards >= m.cost;
    return `<div class="row"><span style="font-size:40px">${m.e}</span>${zh(m.n)} <small>${zh(SKILL_INFO[m.n])}</small>` +
      (has ? `<span style="margin-left:auto">${zh('已學會')}</span>` : `<button class="btn" data-m="${m.n}" ${can ? '' : 'disabled style="opacity:.4"'}>💎${m.cost} ${zh('學')}</button>`) + '</div>';
  }).join('');
  const sk = e.skills.filter(k => !MAGICS.some(m => m.n === k)).map(k => `<div class="row">⭐ ${zh(k)} <small>${zh(SKILL_INFO[k] || '')}</small></div>`).join('');
  const o = overlay('魔法', `<div class="row" style="background:#fff7d6">${zh(e.name)}  💎 x${S.shards}</div>${rows}${sk}<div style="font-size:20px;margin-top:8px">${zh('過關會得到魔法碎片,集滿就能學新魔法!')}</div>`);
  o.querySelectorAll('[data-m]').forEach(b => b.onclick = () => {
    const m = MAGICS.find(x => x.n === b.dataset.m); if (S.shards < m.cost || e.skills.includes(m.n)) return;
    S.shards -= m.cost; e.skills.push(m.n); SND.ok(); save(); o.remove(); toast(e.name + '學會了' + m.n + '!'); say(e.name + '學會了' + m.n); magicMenu();
  });
}
function outfitMenu() {
  const e = S.eels[S.active];
  const h = `<div class="row">${zh('不穿')}<button class="btn" data-o="">${zh('選')}</button></div>` + (S.outfits.length ? S.outfits.map(x => `<div class="row">${zh(x)}<button class="btn" data-o="${x}">${zh('穿')}</button></div>`).join('') : `<div>${zh('冒險過關就會得到衣服!')}</div>`);
  const o = overlay('換裝', h);
  o.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { e.outfit = b.dataset.o || null; save(); o.remove(); home(); });
}
function collection() {
  const st = LOCS.map(l => `<span style="font-size:46px;opacity:${S.stamps.includes(l.id) ? 1 : .2}">${l.e}</span>`).join('');
  const fr = `<div class="row" style="padding:2px 10px"><span style="font-size:30px">🔍</span><input id="fq" style="font-size:24px;flex:1;border:3px solid #c9b48a;border-radius:14px;padding:2px 10px;font-family:inherit"></div><div id="fg" style="margin-top:6px">${friendGrid('')}</div>`;
  const inv = Object.keys(S.inv).filter(k => S.inv[k] > 0).map(k => `<span style="display:inline-block;margin-right:10px">${ico(k)}${zh(k)}x${S.inv[k]}</span>`).join('') || zh('空空的');
  const sk = Object.keys(S.eels).map(k => zh(S.eels[k].name) + ':' + (S.eels[k].skills.map(zh).join('、') || zh('尚未學會')) ).join('<br>');
  const cards = Object.keys(S.cards || {});
  const pc = cards.length ? cards.map(k => `<div class="pcard" data-k="${k}" style="display:inline-block;margin:6px 10px 6px 0;cursor:pointer;text-align:center"><svg viewBox="0 0 600 400" width="200" height="133" class="frame">${S.cards[k].svg}</svg><div>${zh(S.cards[k].t)}</div></div>`).join('') : zh('完成明信片上色,就會收藏在這裡!');
  const ov = overlay('收藏', `<div>${zh('紀念章')}<br>${st}</div><div style="margin-top:12px">${zh('朋友')}(${zh('點一下聽自我介紹')})<br>${fr}</div><div style="margin-top:12px">${zh('明信片')}(${zh('點一下放大')})<br>${pc}</div><div style="margin-top:12px">${zh('食材')}:${inv}</div><div style="margin-top:12px">${zh('技能')}<br>${sk}</div><div style="margin-top:12px">${zh('魔法碎片')}:💎x${S.shards}</div>`);
  const fgd = () => { const g = ov.querySelector('#fg'); g.innerHTML = friendGrid(ov.querySelector('#fq').value.trim()); g.querySelectorAll('.fr').forEach(el => el.onclick = () => introduce(el.dataset.f)); };
  ov.querySelector('#fq').oninput = fgd; fgd();
  const cr = btn('圖片來源', 60, 640, credits, ''); cr.style.fontSize = '20px'; ov.appendChild(cr);
  ov.querySelectorAll('.pcard').forEach(el => el.onclick = () => {
    const c = S.cards[el.dataset.k], v = document.createElement('div'); v.className = 'overlay'; v.style.zIndex = 50;
    v.innerHTML = `<svg viewBox="0 0 600 400" width="900" height="600" class="frame" style="position:absolute;left:62px;top:70px">${c.svg}</svg><div class="say" style="left:62px;top:8px;font-size:30px;padding:0 24px">${zh(c.t)}</div>`;
    v.appendChild(btn('關閉', 800, 690, () => v.remove(), 'go'));
    const key = el.dataset.k;
    if (key.startsWith('card_') || key.startsWith('scene_')) v.appendChild(btn('✏️ 繼續編輯', 520, 690, () => editCard(key), 'ok'));
    stage.appendChild(v);
  });
}

/* ===== 地圖與關卡 ===== */
// 選關地圖在 map.js(像 Google 地圖,依真實位置)
const GAME_LINE = {
  diff: '這一關是找不同:左右兩張圖,找出不一樣的地方!', quiz: '這一關是知識問答:我出五個問題考考你!', lock: '這一關是密碼鎖:找線索,算出密碼,打開鎖!',
  bridge: '這一關是畫線保護:用手指畫線,保護小鰻不被蜜蜂叮到!', ferry: '這一關是載客:每艘船都要剛好坐滿才出發!', race: '這一關是划船競速:要比對手先到終點!',
  maze: '這一關是迷宮:拖著小鰻,走到星星那裡!', stars: '這一關是接星星:接到愈多星星,得到的食材愈多!', circus: '這一關是馬戲團:跳過火盆、穿過火圈!'
};
function runLevel(loc) {
  S.played = S.played || {};
  const pl = S.played[loc.id] || [], first = !pl.length && !(S.prog[loc.id] > 0);
  const rs = S.resume && S.resume.loc === loc.id ? S.resume : null;   // 上次玩到一半的關卡
  // 每個景點都可能玩到所有小遊戲:第一次來玩這個景點的特色小遊戲,之後優先玩還沒玩過的,都玩過就隨機
  const fresh = loc.games.filter(x => !pl.includes(x));
  const g = rs ? rs.g : first ? loc.games[0] : rand(fresh.length ? fresh : loc.games);
  const go = () => playGame(loc, g, () => {
    clearResume();
    if (!pl.includes(g)) { pl.push(g); S.played[loc.id] = pl; }
    S.prog[loc.id] = Math.max(S.prog[loc.id] || 0, pl.length);
    celebrate(() => dialog(loc.post, () => reward(loc, first)));
  });
  if (rs) { toast('接著上次玩到的地方繼續!'); go(); } else dialog(locPre(loc).concat([['🧭', '小嚮導', GAME_LINE[g], null]]), go);
}
// 中途存檔:小遊戲每過一個回合就記下進度,離開再回來可以接著玩
const RES = { loc: null, g: null };
function saveResume(d) { if (!RES.loc) return; S.resume = { loc: RES.loc, g: RES.g, d }; save(); }
function loadResume() { return S.resume && S.resume.loc === RES.loc && S.resume.g === RES.g ? S.resume.d : null; }
function clearResume() { if (S.resume) { S.resume = null; save(); } }
function playGame(loc, g, done) {
  const T = { diff: '找不同', quiz: '知識問答', lock: '密碼鎖', bridge: '畫線保護', ferry: '載客', race: '划船競速', maze: '迷宮', stars: '接星星', circus: '馬戲團' };
  RES.loc = loc.id; RES.g = g;
  ZAP.until = 0; ZAP.uses = 3;
  const sc = screen('bg-game', `<div class="title" style="top:16px;font-size:30px">${zh(loc.n + '·' + T[g])}</div><div id="play"></div>`);
  put(sc, btn('🏠', 14, 14, () => map(), '', 70));
  const play = sc.querySelector('#play');
  let H;
  put(sc, btn('💡 提示', 780, 12, () => H && H.hint && H.hint(), 'go'));
  if (g === 'bridge' && hasSkill('雷魔法')) {
    const z = put(sc, btn('⚡ 雷魔法 x3', 560, 12, () => {
      if (ZAP.uses <= 0) { toast('雷魔法用完了'); return; }
      ZAP.uses--; ZAP.until = Date.now() + 4000; SND.ok(); toast('劈哩啪啦!蜜蜂暈暈的停下來了'); z.innerHTML = zh('⚡ 雷魔法 x' + ZAP.uses);
    }, 'ok'));
  }
  H = GAMES[g](play, () => { SND.ok(); setTimeout(done, 900); }, loc);
  cleanup = () => H && H.stop && H.stop();
}
// 過關掉落:優先給「還缺的食材」,讓料理不會卡關
function pickLoot(loc, taken) {
  const need = {};
  Object.keys(RECIPES).forEach(r => Object.keys(RECIPES[r].need).forEach(k => { need[k] = Math.max(need[k] || 0, RECIPES[r].need[k]); }));
  const own = k => (S.inv[k] || 0) + (taken[k] || 0);
  const lack = loc.loot.filter(k => own(k) < (need[k] || 1));
  const wanted = lack.filter(k => loc.recipes.some(r => RECIPES[r].need[k]));
  return rand(wanted.length ? wanted : lack.length ? lack : loc.loot);
}
function reward(loc, first) {
  const got = [], taken = {};
  const nLoot = 2 + (BONUS.n || 0); BONUS.n = 0;
  for (let i = 0; i < nLoot; i++) { const it = pickLoot(loc, taken); taken[it] = (taken[it] || 0) + 1; S.inv[it] = (S.inv[it] || 0) + 1; got.push('🥕' + it); }
  const un = loc.recipes.filter(r => !S.recipes.includes(r));
  if (un.length && (first || Math.random() < .5)) { S.recipes.push(un[0]); (S.recipeSrc = S.recipeSrc || {})[un[0]] = loc.n; got.push('📜食譜:' + RECIPES[un[0]].n); }
  const ou = OUTFITS.filter(x => !S.outfits.includes(x));
  if (ou.length && Math.random() < .4) { const x = rand(ou); S.outfits.push(x); got.push('👕' + x); }
  S.shards++; got.push('💎魔法碎片');
  if (hasSkill('拍照達人')) { S.shards++; got.push('📸拍照達人:多拍到 1 顆魔法碎片'); }
  const ups = [];
  Object.values(S.eels).forEach(e => {
    const before = lv(e); e.exp++;
    STATS.forEach(([k]) => { if (k !== 'mood') add(e, k, -(5 + Math.floor(Math.random() * 8))); });
    add(e, 'mood', 12);
    if (lv(e) > before) {
      ups.push(e.name + '升到' + lv(e) + '級了!');
      const sk = SKILLS[lv(e) - 2]; if (sk && !e.skills.includes(sk)) { e.skills.push(sk); ups.push(e.name + '學會了' + sk + '!'); }
      const nr = Object.keys(RECIPES).filter(r => !S.recipes.includes(r)); if (nr.length) { const r = rand(nr); S.recipes.push(r); (S.recipeSrc = S.recipeSrc || {})[r] = '升級獎勵'; ups.push(e.name + '學會做' + RECIPES[r].n + '!'); }
    }
  });
  let stampMsg = '';
  if ((S.played[loc.id] || []).length >= STAMP_NEED && !S.stamps.includes(loc.id)) { S.stamps.push(loc.id); stampMsg = '🏅得到' + loc.n + '紀念章!'; }
  save();
  const o = overlay('過關了!🎉', got.map(g => `<div class="row">${zh(g)}</div>`).join('') + [stampMsg, ...ups].filter(Boolean).map(g => `<div class="row" style="background:#fff0b3">${zh(g)}</div>`).join(''), () => meet(loc));
  SND.ok(); say('過關了!' + got.join(','));
}
function meet(loc) {
  const nf = loc.friends.filter(f => !S.friends.includes(f));
  if (!nf.length) {
    // 沒有新朋友時,第一次來這個景點會送一張景點明信片讓小朋友上色
    if (loc.scene && !(S.cards || {})['scene_' + loc.id]) dialog([['🧭', '小嚮導', '我們來幫' + loc.n + '畫一張明信片吧!', null]], () => scenePostcard(loc, () => home()));
    else home();
    return;
  }
  const f = nf[0], F = FRIENDS[f];
  if (BG_ART['loc_' + loc.id]) FRIEND_BG[f] = 'loc_' + loc.id;   // 明信片用「在這個景點遇到」的風景(同一位朋友可以出現在好幾個景點)
  dialog([[F.e, F.n, F.line, F.snd], [F.e, F.n, INTRO[f], null]], () => postcard(f, () => {
    if (!S.friends.includes(f)) S.friends.push(f); Object.values(S.eels).forEach(e => e.love += 3); save();
    toast('和' + F.n + '成為朋友了!'); setTimeout(() => home(), 1200);   // 一次通關只認識一位新朋友
  }));
}

/* ===== 小遊戲 ===== */
const GAMES = {};


start();
