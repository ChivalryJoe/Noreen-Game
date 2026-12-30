'use strict';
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
// 來源與授權:[項目, 原文名稱・作者・授權(照原文,不加注音), 說明]
const CREDITS = [
  ['字型', 'NoreenRound ・ SIL Open Font License 1.1', '由 justfont 的 jf open 粉圓修改:只留遊戲用到的字,再補上缺的字'],
  ['補字用的字型', 'Chiron GoRound TC ・ The Chiron GoRound TC Project Authors ・ SIL Open Font License 1.1', '補了 3 個字'],
  ['物理引擎', 'planck.js ・ Erin Catto, Ali Shakiba ・ MIT License', ''],
  ['淡水地圖', '© OpenStreetMap contributors ・ ODbL', '經過簡化'],
  ['台灣縣市地圖', 'g0v/twgeojson ・ Chia-liang Kao ・ CC0 1.0', '經過簡化'],
  ['車票、門票、住宿的價錢', '各景點、鐵路、客運、航空公司的官方網站和政府公開資料', '2026 年 12 月查的,四捨五入成遊戲裡的錢。現實中的價錢會變,出門前請再查一次。遊戲用的是兒童票;滿 12 歲,有些地方要買學生票或全票。'],
  ['日本地圖', 'Global Map Japan ・ dataofjapan/land', '出處是日本國土地理院的「日本地球地圖」,經過轉換和簡化']      // 原名「地球地図日本」(字型沒有「図」「国」);要標出處,營利使用還要通知對方
];
function credits() {
  const rows = CREDITS.map(([n, src, d]) => `<div class="row" style="font-size:20px;line-height:1.9"><div><b>${zh(n)}</b><br>${src}${d ? '<br>' + zh(d) : ''}</div></div>`).join('');
  overlay('來源與授權', `<div style="font-size:20px;line-height:1.9">${zh('角色圖案是原創的可愛畫風,保留真實動植物的特徵。')}</div>` + rows);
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
  const txt = flavor(F.n, INTRO[f]);
  const o = overlay(F.n, `<div style="text-align:center">${face(f, 90)}</div><div class="ztext" style="font-size:26px;line-height:1.9">${zh(txt)}</div>${metRow(f)}`, stopVoice);
  o.style.zIndex = 40; stickerBtn(o, f);
  setTimeout(() => { if (o.isConnected && !o.classList.contains('out')) { const sp = () => say(txt, f); typeof RA !== 'undefined' ? RA.read(o.querySelector('.ztext'), sp, { who: f }) : sp(); } }, 900);   // 叫聲之後再念;已經關掉就不念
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
const ico = n => (typeof iconSVG === 'function' && iconSVG(n)) || (ICON[n] && emFor(ICON[n], n)) || '🍽️';
// 衣服的種類在 outfits.js(OUTFIT),共 51 件
// 升級學到的生活技能(2 級、3 級);魔法要用魔法碎片兌換
const SKILLS = ['點心達人', '牧場達人', '農場達人', '工廠達人'];   // 拍照達人已隱藏(資料保留,不再出現也不再有效果)
const SKILL_INFO = { 點心達人: '做料理時,一次多做出 1 份(每升一級,多一份)', 拍照達人: '過關時,多拍到魔法碎片(已隱藏)', 牧場達人: '牧場裡的動物長得更快(每升一級,等待時間少 15%)', 農場達人: '農場裡的植物長得更快(每升一級,等待時間少 15%)', 工廠達人: '工廠做東西更快(每升一級,等待時間少 15%)', 雷魔法: '畫線保護時,讓蜜蜂暈暈的停下來', 醫療魔法: '在家裡一按,所有狀態都變好' };
const MAGICS = [{ n: '雷魔法', cost: 5, e: '⚡' }, { n: '醫療魔法', cost: 5, e: '✨' }];
const MAGICS_ON = false;   // 雷魔法、醫療魔法暫時隱藏(程式保留,改成 true 就會回來)
const MAX_SK = 5;           // 生活技能最高等級
const skLv = (k, e = S.eels[S.active]) => (e.sklv || {})[k] || 0;
const skPts = e => Math.max(0, gLv() - 1 - ['a', 'b'].reduce((t, x) => t + SKILLS.reduce((a, k) => a + skLv(k, S.eels[x]), 0), 0));   // 等級共用:每升 1 級得到 1 點技能點數,兩隻共用點數、各自學技能
const hasSkill = (k, e = S.eels[S.active]) => (MAGICS.some(m => m.n === k) && !MAGICS_ON) ? false : e.skills.includes(k);
const ZAP = { until: 0, uses: 0 };   // 雷魔法:暫停車子與蜜蜂的時間、剩餘次數
const zapped = () => vnow() < ZAP.until;      // 遊戲時間(說明中不會用掉)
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
    id: 'bali', n: '八里渡船頭', e: '⛴️', lat: 25.15929, lon: 121.43589, blurb: '從八里搭渡輪,就可以過河去淡水。', games: ['ferry'], friends: [],
    loot: ['麵粉', '冰糖', '蔥', '雞蛋'], recipes: ['peacock', 'scallion'],
    pre: [['🐧', '船長[ㄓㄤˇ]', '歡迎來到八里渡船頭!我們要搭渡輪過河囉!', null]],
    post: [['🐧', '船長[ㄓㄤˇ]', '出發囉!', null]]
  }
];
const STATS = [['mood', '😊', '心情'], ['hunger', '🍙', '飽足'], ['thirst', '💧', '水分'], ['sleep', '😴', '精神'], ['energy', '💪', '體力'], ['clean', '🫧', '清潔']];
const NEEDS = { hunger: '我肚子餓了', thirst: '我口渴了', sleep: '我想睡覺了', energy: '我沒有力氣了', mood: '我有一點無聊', clean: '我身上髒髒的,想洗澡' };

/* ===== 存檔 ===== */
let S = null;
/** 庫存增減(食材、收成)。
 * @param {string} k 物品名稱
 * @param {number} [n] 正數加、負數扣;不檢查夠不夠,呼叫前自己確認 */
const invAdd = (k, n = 1) => { S.inv[k] = (S.inv[k] || 0) + n; };
const lvl = () => 1;   // 難度設定已刪除(改版 A):一律用「普通」的數值,關卡依個人進度出
const mkEel = n => ({ name: n, mood: 80, hunger: 80, thirst: 80, sleep: 80, energy: 80, clean: 80, love: 0, exp: 0, skills: [], sklv: {}, outfit: null });
const lv = () => gLv();   // 等級兩隻共用(growth.js)
const clamp = v => Math.max(0, Math.min(100, v));
const add = (e, k, v) => { e[k] = clamp(e[k] + v); };
// save()、loadSave() 在 savedb.js(存檔保護層)
function names() { try { return JSON.parse(localStorage.getItem('eel_names') || '[]'); } catch (e) { return []; } }

// 很長的對白(例如擴寫後的自我介紹、導覽詞)自動切成好幾頁,點一下翻下一頁
const DLG_MAX = 52;   // 一頁最多幾個字:3、4 年級讀起來不吃力,字也不用縮小
function splitDlg(l) {
  const t = l[2]; if (!t || t.length <= DLG_MAX) return [l];
  const full = flavor(l[1], t);   // 先加口頭禪再切頁:整句的配音檔才對得上(伴讀會只播這一頁的那一段)
  const group = parts => { const out = []; let cur = ''; parts.forEach(p => { if (cur && (cur + p).length > DLG_MAX) { out.push(cur); cur = p; } else cur += p; }); if (cur) out.push(cur); return out; };
  const pages = group(full.match(/[^。!?;]+[。!?;]?/g) || [full]).flatMap(x => x.length > DLG_MAX ? group(x.match(/[^,]+,?/g) || [x]) : [x]);
  let at = 0;
  return pages.map((x, i) => { const o = full.indexOf(x, at); if (o >= 0) at = o + x.length; return [l[0], l[1], x, i ? null : l[3], 1, full, o]; });
}
// 有選項時,最後一頁只能按按鈕作答,背景點擊不代選。
function dialog(lines0, cb, choices) {
  const lines = lines0.flatMap(splitDlg); let i = 0;
  const o = document.createElement('div'); o.className = 'overlay'; stage.appendChild(o);
  const next = () => {
    if (i >= lines.length) { o.remove(); cb && cb(); return; }
    const [em, who, text0, snd, cut, full, off] = lines[i++], text = cut ? text0 : flavor(who, text0);   // 動植物角色加上自己的口頭禪(切頁的長句在切頁前就加好了)
    const fid = FRIEND_BY_NAME[cleanSpeech(who)];
    // 自己的鰻說話時畫縮小的鰻(🟠/⚪ 表情符號在 iPad 上只是一個圓圈)
    const ek = em === '🟠' ? 'a' : em === '⚪' ? 'b' : !fid && S && S.eels ? Object.keys(S.eels).find(k => S.eels[k].name === cleanSpeech(who)) : null;
    o.innerHTML = `<div class="portrait${ek && S && S.eels[ek] ? ' eelp' : ''}"${fid ? ' data-sa="0"' : ''}>${ek && S && S.eels[ek] ? `<div style="margin-top:12px">${eelSVG(ek, S.eels[ek].outfit, 100)}</div>` : fid ? face(fid, 130) : em}</div>
      <div class="dlg" ${text.length > 40 ? 'style="font-size:27px"' : ''}><span class="tag">${zh(who)}</span>${zh(text)}<span class="nx">▼</span></div>`;
    if (choices && i === lines.length) {
      o.onclick = null; o.querySelector('.nx').remove();
      const bar = document.createElement('div'); bar.className = 'pf';
      choices.forEach(([label, value], j) => bar.appendChild(btn(label, 230 + j * 310, 674, () => {
        if (!o.isConnected) return;
        o.remove(); stopVoice(); cb(value);
      }, j ? '' : 'go', 290)));
      o.appendChild(bar);
    }
    if (snd && SND[snd]) SND[snd]();
    // 只念這個角色說的話,用這個角色自己的口氣;念到哪個字,哪個字就亮起來(read.js)
    const vk = voiceKeyFor(who), sp = () => say(text, vk);
    if (typeof RA !== 'undefined') { RA.read(o.querySelector('.dlg'), sp, { who: vk, full: cut && off >= 0 ? full : null, off, page: text }); raHintOnce(); } else sp();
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
// 害羞:縮進沙洞一半、停一下、再探出頭,冒出愛心(只動鰻的圖,外框的裁切讓牠看起來像鑽進沙裡)
function shy(w, after) {
  if (!w || w._shy) return; w._shy = 1;
  const sv = w.querySelector('svg.eel') || w.firstElementChild, d = w.offsetHeight * (w.offsetHeight < 200 ? .38 : .52);   // 頭大約沉到沙丘邊緣、露出一半
  SND.shy();
  const an = sv.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${d}px)`, offset: .25, easing: 'ease-out' }, { transform: `translateY(${d}px)`, offset: .6 }, { transform: 'translateY(-8px)', offset: .8, easing: 'ease-out' }, { transform: 'translateY(0)' }], { duration: 1500 });
  setTimeout(() => { const r = w.getBoundingClientRect(), s = stage.getBoundingClientRect(); burst((r.left + r.width / 2 - s.left) / SC, (r.top - s.top) / SC + 40, ['💗', '💖', '💕', '💗', '✨']); }, 950);
  an.onfinish = () => { w._shy = 0; after && after(); };
}
// 沙洞縮回 / 冒出動畫(切換主畫面雙鰻時使用)
function burrowIn(w, ms = 320) {
  if (!w) return Promise.resolve();
  w._shy = 1;
  const sv = w.querySelector('svg.eel') || w.firstElementChild;
  if (!sv || !sv.animate) return Promise.resolve();
  const an = sv.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(105%)' }], { duration: ms, easing: 'ease-in', fill: 'forwards' });
  const fin = an.finished ? an.finished.catch(() => {}) : new Promise(r => { an.onfinish = r; });
  return Promise.race([fin, new Promise(r => setTimeout(r, ms + 80))]);
}
function burrowOut(w, delay = 0, ms = 460) {
  if (!w) return;
  const sv = w.querySelector('svg.eel') || w.firstElementChild;
  if (!sv || !sv.animate) return;
  sv.style.transform = 'translateY(105%)';
  const an = sv.animate([{ transform: 'translateY(105%)' }, { transform: 'translateY(-10px)', offset: .72, easing: 'ease-out' }, { transform: 'translateY(0)' }], { duration: ms, delay, fill: 'forwards' });
  an.onfinish = () => { sv.style.transform = ''; };
}
/* ===== 鰻的圖 ===== */
// B 扁平貼紙風(docs/ui-proposal/art-style-B.md):平塗、統一的深咖啡外框、外圍一圈白色貼紙邊。
// 座標維持 200×360(頭的中心約 100,112、眼睛 122,106),outfits.js 的 51 件換裝照舊能穿。
function eelSVG(kind, outfit, w = 200) {
  const id = 'k' + Math.random().toString(36).slice(2, 8);
  const orange = kind === 'a';
  const OR = '#ffa23a', BODY = '#fffdf6', INK = '#4a3826';
  const shape = '<rect x="60" y="90" width="80" height="262" rx="40"/><ellipse cx="100" cy="112" rx="54" ry="48"/>';
  const defs = `<clipPath id="${id}">${shape}</clipPath>`;
  const bands = [[176, 22], [226, 24], [280, 26]].map(([y, h]) => `<rect x="40" y="${y}" width="130" height="${h}" fill="${BODY}"/>`).join('');
  const spots = `<ellipse cx="76" cy="112" rx="20" ry="23" fill="${INK}"/><circle cx="88" cy="200" r="8" fill="${INK}"/><ellipse cx="82" cy="268" rx="12" ry="10" fill="${INK}"/><circle cx="114" cy="236" r="6" fill="${INK}"/><circle cx="76" cy="160" r="6" fill="${INK}"/><circle cx="118" cy="172" r="6" fill="${INK}"/><circle cx="104" cy="300" r="6" fill="${INK}"/>`;
  const art = `<g clip-path="url(#${id})"><rect width="200" height="360" fill="${orange ? OR : BODY}"/>${orange ? bands : spots}</g>`;
  const eye = orange ? `<circle cx="122" cy="106" r="18" fill="#fff" stroke="${INK}" stroke-width="3.5"/>` : `<circle cx="122" cy="106" r="19" fill="#ffd400" stroke="${INK}" stroke-width="3.5"/>`;
  const face = `<g class="eyeg" style="animation-delay:-${(Math.random() * 4.5).toFixed(1)}s">${eye}<circle cx="124" cy="107" r="10.5" fill="${INK}"/><circle cx="128" cy="102" r="4" fill="#fff"/><circle cx="120" cy="112" r="2" fill="#fff"/></g>
    <ellipse cx="140" cy="131" rx="10" ry="6.5" fill="#ff9db1"/><path d="M110 138 Q126 150 146 138" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  // 由外到內:白色貼紙邊 → 深色外框 → 身體
  const stk = `<g class="stk">${shape}</g>`, ol = `<g class="ol">${shape}</g>`;
  // 新鰻圖(img/eels):穿睡衣用 _pajama(圖裡已有睡帽/眼罩,不疊衣服),其他用 _base 再把衣服移到新圖的位置。圖載入失敗(.noimg)就退回程式畫的貼紙鰻
  const of = typeof outfitSVG === 'function', pj = of && outfitList(outfit).some(n => /睡衣$/.test(n));
  const ofs = !of ? '' : pj ? `<g class="pjo">${outfitSVG(outfit)}</g>` : outfitSVG(outfit, EEL_FIT);
  return `<svg class="eel eimg" viewBox="0 0 200 360" width="${w}" height="${w * 1.8}"><defs>${defs}</defs><g class="eold">${stk}${ol}${art}${face}</g>` +
    `<image class="enew" href="img/eels/eel_${orange ? 'a' : 'b'}_${pj ? 'pajama' : 'base'}.png" x="${EEL_BOX[0]}" y="${EEL_BOX[1]}" width="${EEL_BOX[2]}" height="${EEL_BOX[3]}" onerror="this.parentNode.classList.add('noimg')"/>${ofs}</svg>`;
}
// 圖 864×1152 縮成 0.27 倍、左上放在 (-17,19),整隻(含睡帽、Z 字、哈欠的氣)剛好在 200 寬內;舊衣服座標(頭心 100,112、眼 122,106、脖子 100,160、身體 100,240)搬到新圖的頭、眼、脖子、身體
const EEL_BOX = [-17, 19, 233.3, 311];   // 一般鰻圖在 200×360 框裡的 x、y、寬、高
// 這 5 張的鰻畫得小一成、偏下偏左;放大移位後身體和一般圖對齊,衣服才不會跑掉
const EEL_STK = ['eel_a_base_yawn', 'eel_a_base_happy', 'eel_a_base_eat', 'eel_b_base_happy', 'eel_b_base_eat'], EEL_BOX_STK = [-23.35, 2.4, 257.8, 343.7];
const EEL_HOLE_X = 84;   // 新鰻圖在沙洞洞口那個高度(框內 y≈240)的身體中心 x;rooms.js burrowFit 用來對準洞心
const EEL_FIT = {
  頭: 'translate(108 58) rotate(-12) scale(1.03) translate(-100 -80)',
  臉: 'translate(109 86) rotate(-5) scale(1.07) translate(-122 -106)',
  脖子: 'translate(72 154) rotate(8) scale(1.1) translate(-100 -160)',
  身體: 'translate(76 211) rotate(-8) scale(1.1) translate(-100 -240)'
};
// 換鰻的表情圖:mood 'yawn' 打哈欠、'sleeping' 睡著、'happy' 開心、'eat' 吃東西、null 換回原圖(檔名 eel_a_pajama_yawn.png 這樣接在原圖後面)。
// 圖先載好才換,還沒有那張圖(例如沒穿睡衣的哈欠)就維持原圖;ms 後自動換回;ok 在換好時呼叫
function eelMood(box, mood, ms, ok) {
  const im = box && box.querySelector('image.enew'); if (!im) return;
  clearTimeout(box._mt); const tk = box._mk = (box._mk || 0) + 1;
  const to = im.getAttribute('href').replace(/(_yawn|_sleeping|_happy|_eat)?\.png$/, mood ? '_' + mood + '.png' : '.png');
  upg(to.slice(4), () => { if (tk !== box._mk || !im.isConnected) return; im.setAttribute('href', to); const b = EEL_STK.some(n => to.endsWith('/' + n + '.png')) ? EEL_BOX_STK : EEL_BOX; ['x', 'y', 'width', 'height'].forEach((a, i) => im.setAttribute(a, b[i])); if (ok) ok(); if (ms) box._mt = setTimeout(() => eelMood(box, null), ms); });
}

/* ===== 開始畫面 ===== */
function start() {
  S = null;
  const list = names();
  const sc = screen('bg-start', `
    <div class="title" style="top:50px;font-size:62px">${zh('花園鰻大冒險')}</div>
    <div class="eelw wiggle" id="sa1" style="left:30px;top:190px;width:200px;height:280px;overflow:hidden">${eelSVG('a', null, 200)}</div><div class="mound" id="sm1" style="left:40px;top:430px"></div>
    <div class="eelw wiggle" id="sa2" style="left:780px;top:190px;width:200px;height:280px;overflow:hidden;animation-delay:-1.3s">${eelSVG('b', null, 200)}</div><div class="mound" id="sm2" style="left:790px;top:430px"></div>
    <div class="say" style="left:290px;top:210px;width:450px;text-align:center;background:rgba(255,251,232,.88)">${zh('請輸入你的名字')}<br>
      <input id="nm" style="font-size:36px;width:380px;text-align:center;border:3px solid #7fd0f0;border-radius:16px;padding:6px" maxlength="8" autocomplete="off"></div>`, homeBg());      // 背景和沙洞跟主畫面一樣
  burrowFit(sc, [['#sa1', '#sm1', .4], ['#sa2', '#sm2', .4]]);
  sc.querySelectorAll('.wiggle').forEach(w => { w.onclick = () => shy(w); });
  put(sc, btn('開始', 400, 400, () => {
    const name = document.getElementById('nm').value.trim();
    if (!name) { SND.bad(); toast('請先輸入名字'); return; }
    loadSave(name).then(old => {
      if (old && old.corrupt) { SND.bad(); const ov = overlay('存檔讀不出來', `<div class="row">${zh('「' + name + '」的存檔讀不出來,沒有被刪掉。家長可以按住下面的按鈕 2 秒,從備份還原。')}</div><div style="text-align:center">${vaultBtn('vr', '♻️ 從備份還原')}</div>`); longPress(ov.querySelector('#vr'), () => vaultRestore(name)); return; }
      parentAsk(() => { if (old) { S = old; BK.base = old.t || 0; home(true); } else pick(name); });      // 家長密碼只在第一次問(tripparent.js)
    });
  }, 'big go'));
  if (list.length) {
    put(sc, Object.assign(document.createElement('div'), { className: 'say', innerHTML: zh('我是:') + list.map(n => `<button class="btn" style="position:static;margin:4px">${n}</button>`).join('') }));
    const box = sc.lastChild; box.style.cssText += ';left:200px;top:540px;width:620px;text-align:center;background:rgba(255,251,232,.88)';
    box.querySelectorAll('button').forEach((b, i) => b.onclick = () => { document.getElementById('nm').value = list[i]; SND.pop(); });
  }
}
function pick(name) {
  const sc = screen('bg-start', `<div class="title" style="top:50px">${zh('選一隻鰻來冒險')}</div>`, homeBg());
  [['a', '橘橘', 180], ['b', '小斑', 600]].forEach(([k, n, x]) => {
    const c = document.createElement('div'); c.className = 'card'; c.style.cssText = `left:${x}px;top:170px;width:240px;height:500px`;
    c.innerHTML = `<div class="wiggle" style="margin-top:20px">${eelSVG(k, null, 170)}</div><div style="white-space:nowrap;font-size:22px;letter-spacing:0">${zh(k === 'a' ? '橘白條紋鰻' : '白底黑斑鰻')}</div>`;
    c.onclick = async () => {
      const nm = (typeof askText === 'function' ? await askText('幫牠取個名字吧!', n) : prompt('幫牠取個名字吧!', n)) || n;   // 遊戲裡的輸入框(kidui.js),有注音
      const other = k === 'a' ? '白白' : '橘橘';
      S = migrateSave({ name, active: k, eels: { a: mkEel(k === 'a' ? nm : other), b: mkEel(k === 'b' ? nm : other) }, ver: SAVE_VER, t: Date.now() });
      SND.eel(); save(); livePick(() => home(true), { first: 1 });      // 先選住在哪裡(trip.js)
    };
    sc.appendChild(c);
  });
}

/* ===== 家 ===== */
let calledAt = 0;
function home(fresh, swap) {
  setMute(S.settings && S.settings.mute); ZY_ON = !!(S.settings && S.settings.zy === true);   // 沒設定過就是關
  let away = null;
  if (fresh) { away = awaySettle(); bkInit(); }
  const e = S.eels[S.active], ok = S.active === 'a' ? 'b' : 'a', o = S.eels[ok];
  const bars = ringsHTML(e);
  const sc = screen('bg-home', `
    <div style="position:absolute;left:14px;top:14px;display:flex;flex-direction:column;align-items:flex-start;gap:6px;z-index:2">
    <div class="say" id="clk" style="position:static;font-size:19px;padding:0 14px;line-height:1.7"></div>
    </div>
    ${bars}
    <div class="eelw wiggle" id="me" style="left:380px;top:110px;width:250px;height:350px;overflow:hidden">${eelSVG(S.active, e.outfit, 250)}</div>
    <div class="mound" id="mdm" style="left:330px;top:380px"><svg width="350" height="150" viewBox="0 0 350 150"><ellipse cx="175" cy="118" rx="168" ry="44" fill="rgba(90,70,30,.15)"/><ellipse cx="175" cy="108" rx="160" ry="48" fill="#f6dfaa" stroke="#4a3826" stroke-width="3"/><ellipse cx="175" cy="96" rx="120" ry="30" fill="#fbe9bd"/><circle cx="60" cy="116" r="6" fill="#ecd196"/><circle cx="290" cy="120" r="5" fill="#ecd196"/><circle cx="240" cy="132" r="4" fill="#ecd196"/></svg></div>
    <div class="eelw small wiggle" id="ot" style="animation-delay:-1.3s;left:760px;top:290px;width:120px;height:160px;overflow:hidden">${eelSVG(ok, o.outfit, 120)}</div>
    <div class="mound" id="mdo" style="left:735px;top:385px"><svg width="170" height="90" viewBox="0 0 170 90"><ellipse cx="85" cy="62" rx="82" ry="22" fill="rgba(90,70,30,.15)"/><ellipse cx="85" cy="56" rx="78" ry="26" fill="#f6dfaa" stroke="#4a3826" stroke-width="3"/><ellipse cx="85" cy="48" rx="56" ry="15" fill="#fbe9bd"/></svg></div>
    <div class="say" style="left:690px;top:460px;width:260px;box-sizing:border-box;text-align:center;font-size:22px;padding:0 10px;white-space:nowrap">${zh(o.name)}</div>
    <div class="say" id="lvb" style="left:0;right:14px;width:fit-content;margin:0 auto;top:536px;font-size:24px;padding:0 16px;white-space:nowrap;cursor:pointer">LV.${lv(e)} ${zh(e.name)}</div>`, homeBg());
  const eelKey = S.active === 'a' ? 'eelA' : 'eelB';
  upgradeHome(sc);
  if (fresh || swap) {
    burrowOut(document.getElementById('me'), 0, 480);
    burrowOut(document.getElementById('ot'), 90, 420);
  }
  if (swap && (!S.home || !S.home.burrowTip)) {
    S.home = S.home || {}; S.home.burrowTip = 1; save();
    say('花園鰻遇到動靜會縮進沙洞裡，等安全了再探出頭來喔！', 'guide');
  }
  document.getElementById('me').onclick = () => { shy(document.getElementById('me')); say(e.name, eelKey); if (!(S.sleep && S.sleep.on)) eelMood(document.getElementById('me'), 'happy', 2200); };
  document.getElementById('lvb').onclick = () => { SND.pop(); eelInfo(); };      // 點 LV 看經驗與等級獎勵
  document.getElementById('ot').onclick = () => {
    const me = document.getElementById('me'), ot = document.getElementById('ot');
    if (!ot || ot._shy || (me && me._shy)) return;
    SND.shy();
    Promise.all([burrowIn(me, 320), burrowIn(ot, 320)]).then(() => { S.active = ok; save(); home(false, true); });
  };
  const sb = put(sc, btn('⚙️ 設定', 0, 12, settings, '')); sb.style.left = 'auto'; sb.style.right = '14px';   // 貼齊右邊,圖示變寬也不會超出畫面
  if (exportDue()) sb.insertAdjacentHTML('beforeend', '<span class="rdot" title="提醒家長匯出存檔"></span>');   // 很久沒匯出存檔:溫和的提示點
  const bs = [
    ['🏡 我的家', () => myHome(null, false), ''], ['🏘️ 小鎮', () => homeAnimalOuting(() => town()), ''], ['🎮 遊戲廳', miniGames, ''],
    ['🧳 旅行去!', () => homeAnimalOuting(() => map()), 'go']
  ];
  const bar = put(sc, Object.assign(document.createElement('div'), { className: 'homebtns', style: 'top:650px' }));   // 主畫面:讓出沙坑下「LV 名字」的位置
  bs.forEach(([l, f, c]) => { const b = btn(l, 0, 0, f, c); b.style.position = 'static'; bar.appendChild(b); });
  if (hasSkill('醫療魔法', e)) put(sc, btn('✨ 醫療魔法', 20, 530, () => { STATS.forEach(([k]) => add(e, k, 30)); SND.ok(); toast('傷腦筋都好了!'); save(); home(); }, 'ok'));
  // 鰻主動說出需求
  const low = STATS.map(([k]) => k).filter(k => e[k] < 35).sort((a, b) => e[a] - e[b])[0];
  const t = setTimeout(() => {
    if (document.querySelector('#stage .overlay')) return;
    const m = low ? NEEDS[low] : greeting(e);
    const b = document.createElement('div'); b.className = 'say'; b.style.cssText = 'left:640px;top:140px;width:370px;box-sizing:border-box;font-size:24px;line-height:1.7;z-index:3'; b.innerHTML = zh(m);
    b.style.cursor = 'pointer'; b.onclick = () => low && myHome(NEED_ROOM[low]); sc.appendChild(b); SND.eel(); say(m, eelKey);
  }, 600);
  const tick = () => { const c = document.getElementById('clk'); if (c) c.innerHTML = clockHTML(); sc.refreshFestival?.(); };
  tick(); const iv = setInterval(tick, 20000);
  cleanup = () => { clearTimeout(t); clearInterval(iv); };
  if (fresh) setTimeout(() => { if (!document.getElementById('clk')) return; const go = () => { dailyCheck(); setTimeout(bkFirstAsk, 400); }; if (away) awayShow(away.days, away.ev, go); else go(); }, 900);
}
// 鰻資訊面板(15):經驗來源、今日剩餘經驗、下一級解鎖什麼、技能;數字給家長看
function eelInfo() {
  const T = xpToday(), need = xpNeed(gLv());
  const src = Object.keys(XP_SRC).map(k => `<div class="row" style="font-size:20px">${zh(XP_SRC[k])}<span style="margin-left:auto">${zh('今天 +' + (T.by[k] || 0))}</span></div>`).join('');
  overlay('成長紀錄', `<div class="row" style="font-size:24px;background:#fff7d6">${zh('等級 ' + gLv() + ',經驗 ' + (S.xp || 0) + ' / ' + need + '(再 ' + (need - (S.xp || 0)) + ' 點升級)')}</div>
    <div class="row" style="font-size:22px">☀️ ${zh('今天的成長能量:還剩 ' + xpLeft() + ' / ' + XP_CAP)}</div>
    <div class="row" style="font-size:20px;background:#e8f6ff">${zh('升到 ' + (gLv() + 1) + ' 級會得到:' + lvUnlockText(gLv() + 1).join('、'))}</div>${src}
    <div style="font-size:18px;line-height:1.6">${zh('經驗來源:旅行過關(最多)、小遊戲第一次拿到某顆星、第一次做出一道料理、結交新朋友、每天第一次餵食與哄睡、今日一頁。同一關重複玩不會再給經驗;每天最多 60 點,用完了照樣可以玩。')}</div>`);
}
// 餵食:可以一直點,吃飽了會說「我吃飽了」;按「回主畫面」才離開
function feedMenu() {
  const e = S.eels[S.active], eelKey = S.active === 'a' ? 'eelA' : 'eelB';
  const o = overlay('餵食', '', () => home(), '回主畫面');
  const pb = o.querySelector('.pb');
  function render() {
    const keep = pb.scrollTop;
    let h = `<div class="row" style="background:#fff7d6"><span style="width:44px;height:44px;border-radius:50%;background:#fff;overflow:hidden;flex:none"><span style="display:block;margin:4px 0 0 9px">${eelSVG(S.active, e.outfit, 26)}</span></span>${zh(e.name)}
      <div class="bar ${e.hunger < 35 ? 'low' : ''}" style="position:static;width:300px;margin-left:auto">${zh('飽足')} ${Math.round(e.hunger)}%<i><b style="width:${e.hunger}%"></b></i></div></div>`;
    h += `<div class="row" style="background:#e8f6ff"><span style="font-size:40px">💧</span>${zh('水')}
      <div class="bar ${e.thirst < 35 ? 'low' : ''}" style="position:static;width:260px;margin-left:12px">${zh('水分')} ${Math.round(e.thirst)}%<i><b style="width:${e.thirst}%"></b></i></div><button class="btn" data-w="1">${zh('喝')}</button></div>`;
    h += BASICS.map((b, i) => `<div class="row"><span style="font-size:40px">${ico(b.n)}</span>${zh(b.n)}<button class="btn" data-b="${i}">${zh('吃')}</button></div>`).join('');
    h += Object.keys(S.dishes).filter(k => S.dishes[k] > 0).map(k => `<div class="row"><span style="font-size:40px">${ico(k)}</span>${zh(k)} x${S.dishes[k]}<button class="btn" data-d="${k}">${zh('吃')}</button></div>`).join('');
    pb.innerHTML = h;
    pb.scrollTop = keep;
    pb.querySelectorAll('[data-w]').forEach(b => b.onclick = () => {
      if (e.thirst >= 98) { SND.soft(); toast('我不渴了!'); say('我不渴了,謝謝你!', eelKey); return; }
      add(e, 'thirst', 45); add(e, 'mood', 5); SND.ok(); save(); const w = rand(['咕嚕咕嚕,好好喝!', '水好好喝!']); toast(w, 1100); say(w, eelKey); render();
    });
    pb.querySelectorAll('[data-b]').forEach(b => b.onclick = () => eat(() => add(e, 'hunger', BASICS[b.dataset.b].hun)));
    pb.querySelectorAll('[data-d]').forEach(b => b.onclick = () => eat(() => { S.dishes[b.dataset.d]--; add(e, 'hunger', 40); add(e, 'mood', 20); e.love += 2; }));
  }
  function eat(apply) {
    if (e.hunger >= 98) { SND.soft(); toast('我吃飽了!'); say('我吃飽了,謝謝你!', eelKey); return; }
    apply(); add(e, 'mood', 3); careXP('feed'); SND.ok(); save();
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
    <div class="row">🟠 ${zh('橘白條紋鰻')}<input id="na" class="ti" value="${String(S.eels.a.name).replace(/&/g, '&amp;').replace(/"/g, '&quot;')}" maxlength="6"></div>
    <div class="row">⚪ ${zh('白底黑斑鰻')}<input id="nb" class="ti" value="${String(S.eels.b.name).replace(/&/g, '&amp;').replace(/"/g, '&quot;')}" maxlength="6"></div>
    <div class="row">🎂 ${zh('生日')}<input id="bm" class="ti" style="width:90px;margin:0 6px" type="number" min="1" max="12" placeholder="月" value="${S.settings.bm || ''}">${zh('月')}<input id="bd" class="ti" style="width:90px;margin:0 6px" type="number" min="1" max="31" placeholder="日" value="${S.settings.bd || ''}">${zh('日')}</div>
    <div class="row">🏠 ${zh('住的地方')}<span id="lvn" style="flex:1;margin-left:10px">${zh((S.settings.live || '還沒選').replace('桃園縣', '桃園市'))}</span><button class="btn" id="lvb">${zh('改')}</button></div>
    <div class="row">👪 ${zh('家長頁')}<button class="btn" id="pab">${zh('打開')}</button></div>
    <div class="row">🔤 ${zh('注音')}<button class="btn" id="zt">${zh(ZY_ON ? '開' : '關')}</button></div>
    <div class="row"><span id="mi" style="font-size:36px">${MUTE ? '🔇' : '🔊'}</span>${zh('聲音')}<button class="btn" id="mt">${zh(MUTE ? '關' : '開')}</button></div>
    <div style="font-size:20px;line-height:2;margin-top:8px">
      ${zh('女聲')} <select id="vf" class="ti" style="width:300px;margin:0">${opt(S.settings.voiceF)}</select> <button class="btn" id="tf" style="position:static;padding:0 14px;font-size:20px">${zh('試聽')}</button><br>
      ${zh('男聲')} <select id="vm" class="ti" style="width:300px;margin:0">${opt(S.settings.voiceM)}</select> <button class="btn" id="tm" style="position:static;padding:0 14px;font-size:20px">${zh('試聽')}</button><br>
      <button class="btn" id="dl" style="position:static;padding:0 14px;font-size:20px">⬇️ ${zh('下載全部配音')}</button> <span id="dlp"></span><br>
      <small style="line-height:1.5;display:block;margin-top:6px">${zh('沒有配音的句子會用裝置的聲音唸。請家長到 iPad「設定 → 輔助使用 → 語音內容 → 聲音 → 中文」,下載「增強」版的聲音,再回來這裡選擇。')}</small></div>${bkHtml()}${vaultHtml()}`;
  const o = overlay('設定', body, () => {
    const a = o.querySelector('#na').value.trim(), b = o.querySelector('#nb').value.trim();
    if (a) S.eels.a.name = a.slice(0, 6); if (b) S.eels.b.name = b.slice(0, 6);
    const bm = +o.querySelector('#bm').value, bd = +o.querySelector('#bd').value; S.settings.bm = bm >= 1 && bm <= 12 ? bm : 0; S.settings.bd = bd >= 1 && bd <= 31 ? bd : 0;
    save(); home();
  });
  vaultWire(o); bkWire(o);
  o.querySelector('#lvb').onclick = () => { const w = liveWhy(); if (w) { SND.soft(); return toast(w, 3600); } o.remove(); livePick(() => home()); };      // 還不能改就說原因(trip.js)
  o.querySelector('#pab').onclick = () => parentGate(() => parentPage());
  o.querySelector('#mt').onclick = () => {
    S.settings.mute = !S.settings.mute; setMute(S.settings.mute); save();
    o.querySelector('#mi').textContent = MUTE ? '🔇' : '🔊'; o.querySelector('#mt').innerHTML = zh(MUTE ? '關' : '開');
    if (!MUTE) { SND.ok(); say('聲音打開了', 'guide'); }
  };
  o.querySelector('#zt').onclick = () => { S.settings.zy = !ZY_ON; ZY_ON = S.settings.zy; save(); o.querySelector('#zt').innerHTML = zh(ZY_ON ? '開' : '關'); };
  o.querySelector('#vf').onchange = e => { S.settings.voiceF = e.target.value || null; save(); };
  o.querySelector('#vm').onchange = e => { S.settings.voiceM = e.target.value || null; save(); };
  o.querySelector('#dl').onclick = () => {
    const p = o.querySelector('#dlp'); p.textContent = '下載中…';
    downloadVoices((n, t) => { p.textContent = n + ' / ' + t; }).then(() => { p.textContent = '好了!'; }).catch(() => { p.textContent = '需要連上網路'; });
  };
  o.querySelector('#tf').onclick = () => say('哈囉,我是你的小夥伴,今天一起去冒險吧!', 'guide');
  o.querySelector('#tm').onclick = () => say('哈囉,這是男生的聲音,你喜歡嗎?', 'bad');
}
// 過關慶祝:彩帶、獎盃、三顆星,還有誇獎的話
function celebrate(cb, J) {      // J:judgeStars 的結果(星數與逐項打勾);沒有就顯示三顆星
  const e = S.eels[S.active], eelKey = S.active === 'a' ? 'eelA' : 'eelB';
  const praise = rand(['你好棒喔!', '太厲害了!', '你是最棒的小冒險家!', '哇,好聰明!', '做得太好了!', '我們成功了,好開心!', '好厲害,你真是小天才!']);
  const sc = screen('bg-map', `<div id="conf" style="position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:5"></div>
    <div class="title" style="top:40px;font-size:80px">${zh('過關了!')}</div>
    <div class="pop" style="position:absolute;left:0;right:0;top:166px;text-align:center;font-size:72px">${fxHTML('🏆')}</div>
    <div class="pop2" style="position:absolute;left:0;right:0;top:240px;text-align:center;font-size:56px">${fxStars(J ? starTxt(J.s) : '⭐⭐⭐')}</div>
    <div class="eelw jump" style="left:405px;top:320px;width:230px;height:260px;overflow:hidden">${eelSVG(S.active, e.outfit, 230)}</div>
    <div class="mound" style="left:350px;top:490px"><svg width="340" height="110" viewBox="0 0 350 150"><ellipse cx="175" cy="108" rx="160" ry="48" fill="#f6dfaa" stroke="#4a3826" stroke-width="3"/><ellipse cx="175" cy="96" rx="120" ry="30" fill="#fbe9bd"/></svg></div>
    <div class="say" style="left:112px;top:600px;width:800px;box-sizing:border-box;text-align:center;font-size:36px">${zh(S.name + ',' + praise)}</div>`);
  confetti(sc.querySelector('#conf')); eelMood(sc.querySelector('.eelw.jump'), 'happy');
  SND.ok(); setTimeout(() => SND.ok(), 500);
  setTimeout(() => say(praise, eelKey), 700);
  put(sc, btn('🎁 領取獎勵', 380, 676, cb, 'go'));
  if (J && J.g) put(sc, btn('⭐ 星星怎麼拿', 40, 676, () => overlay('這次的星星', starCheckHtml(J.g, J)), ''));
}
const recipeSrc = r => (S.recipeSrc || {})[r] || (LOCS.find(l => l.recipes.includes(r)) || {}).n || '升級獎勵';
let cookFilter = 'all';     // all 全部 / can 只看能做的 / hide 隱藏能做的
let cookQ = '';              // 搜尋:料理名稱或食材名稱
function cookMenu() {
  const canMake = R => Object.keys(R.need).every(k => (S.inv[k] || 0) >= R.need[k]);
  const o = overlay('料理', `<div class="row" style="padding:2px 10px;margin:4px 0"><span style="font-size:30px">🔍</span><input id="rq" value="${cookQ}" placeholder="搜尋料理或食材…" style="font-size:24px;flex:1;min-width:0;border:3px solid #c9b48a;border-radius:14px;padding:2px 10px;font-family:inherit"></div><div id="cbar" style="margin-bottom:6px"></div><div id="rbar" style="margin-bottom:8px"></div><div id="rrows"></div>`);
  const F = [['all', '全部'], ['can', '只看能做的'], ['hide', '隱藏能做的']];
  function draw() {
    const q = cookQ.trim();
    const list = S.recipes.filter(r => (CTRY === 'all' || recipeCtry(r) === 'all' || recipeCtry(r) === CTRY) && (cookFilter === 'all' || (cookFilter === 'can') === canMake(RECIPES[r])) && (!q || RECIPES[r].n.includes(q) || Object.keys(RECIPES[r].need).some(k => k.includes(q))));
    o.querySelector('#rrows').innerHTML = list.map(r => {
      const R = RECIPES[r], can = canMake(R);
      return `<div class="row"><span style="font-size:40px">${ico(R.n)}</span><div style="flex:1;min-width:0">${zh(R.n)} <small style="color:#8a6a2a">${zh('來源:' + recipeSrc(r) + (typeof COMMON_FOOD !== 'undefined' && COMMON_FOOD.includes(R.n) ? '(常見美食)' : ''))}</small><br><small>${Object.keys(R.need).map(k => { const lack = (S.inv[k] || 0) < R.need[k]; return `<span style="${lack ? 'color:#c0392b' : ''}">${ico(k)}${zh(k)}${S.inv[k] || 0}/${R.need[k]}${lack && typeof KIND !== 'undefined' && KIND[k] === 'made' ? '🏭' : ''}</span>`; }).join(' ')}</small></div><button class="btn" data-r="${r}" ${can ? '' : 'disabled style="opacity:.4"'}>${zh('做')}</button></div>`;
    }).join('') || `<div>${zh(S.recipes.length ? '這裡沒有食譜喔,換個篩選或搜尋看看!' : '還沒有食譜。按「旅行去!」,到景點買美食就會得到!')}</div>`;
    { const cb = o.querySelector('#cbar'); cb.innerHTML = ctryBar(); bindCtryBar(cb, draw); }
    o.querySelector('#rbar').innerHTML = F.map(([k, t]) => `<button class="btn" data-f="${k}" style="position:static;padding:0 12px;margin-right:8px;font-size:20px;${cookFilter === k ? 'background:#ffd54f' : 'opacity:.8'}">${zh(t)}</button>`).join('') + (typeof KIND !== 'undefined' ? `<small style="margin-left:6px">🏭 ${zh('= 要到工廠做')}</small>` : '');
    o.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { cookFilter = b.dataset.f; draw(); });
    o.querySelectorAll('[data-r]').forEach(b => b.onclick = () => {
      const R = RECIPES[b.dataset.r]; if (!canMake(R)) return;
      Object.keys(R.need).forEach(k => invAdd(k, -R.need[k]));
      const n = 1 + skLv('點心達人');
      S.dishes[R.n] = (S.dishes[R.n] || 0) + n; const cx = xpOnce('dish:' + b.dataset.r, XP_VAL.dish, 'dish'); save(); o.remove();
      if (cx.got) setTimeout(() => toast('第一次做出' + R.n + '!經驗 +' + cx.got, 2200), 2500);
      cookAnim(R, n, () => { toast(R.n + '做好了!' + moreDish(n)); cookMenu(); });
    });
  }
  o.querySelector('.pf').prepend(btn('🍳 ' + GAME_NAMES.cooking, 0, 0, () => { o.remove(); mgList('cooking'); }, ''));
  const inp = o.querySelector('#rq'); inp.oninput = () => { cookQ = inp.value; draw(); };
  draw();
}
const moreDish = n => n > 1 ? '點心達人多做了' + '〇一二三四五六'[n - 1] + '份!' : '';
// 技能:鰻升級得到技能點數,用點數升級點心達人、拍照達人(魔法暫時隱藏,MAGICS_ON)
function magicMenu() {
  if (MAGICS_ON) return magicMenuOld();
  const e = S.eels[S.active];
  const pts = skPts(e);
  const rows = SKILLS.map(k => {
    const L = skLv(k, e), full = L >= MAX_SK;
    return `<div class="row"><span style="font-size:40px">${{ 點心達人: '🍰', 牧場達人: '🐄', 農場達人: '🌱', 工廠達人: '🏭' }[k]}</span><div style="flex:1">${zh(k)} <span style="color:#e08a00">${'★'.repeat(L)}${'☆'.repeat(MAX_SK - L)}</span><br><small>${zh(SKILL_INFO[k])}</small></div>` +
      (full ? `<span>${zh('滿級了')}</span>` : `<button class="btn" data-k="${k}" ${pts > 0 ? '' : 'disabled style="opacity:.4"'}>${zh(L ? '升級' : '學會')}</button>`) + '</div>';
  }).join('');
  const o = overlay('技能', `<div class="row" style="background:#fff7d6">${zh(e.name)} ${zh('等級')} ${lv(e)}　⭐ ${zh('技能點數')} ${pts}</div>${rows}<div style="font-size:20px;margin-top:8px">${zh('鰻每升一級,就得到一點技能點數!按「旅行去!」,過關就能讓鰻升級。')}</div>`);
  o.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
    const k = b.dataset.k; if (skPts(e) <= 0 || skLv(k, e) >= MAX_SK) return;
    e.sklv[k] = skLv(k, e) + 1; if (!e.skills.includes(k)) e.skills.push(k);
    SND.ok(); save(); o.remove(); toast(e.name + '的' + k + '升到' + e.sklv[k] + '級了!'); say(k + '升級了!'); magicMenu();
  });
}
function magicMenuOld() {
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

/* ===== 地圖與關卡 ===== */
// 選關地圖在 map.js(像 Google 地圖,依真實位置)
function runLevel(loc) {
  S.played = S.played || {};
  const rs = S.resume && S.resume.loc === loc.id && GAMES[S.resume.g] ? S.resume : null;   // 已經刪掉的遊戲(密碼鎖)留下的進度直接忽略   // 上次玩到一半的關卡
  if (rs) { toast('接著上次玩到的地方繼續!'); runGame(loc, rs.g); }
  else dialog(locPre(loc), () => advMenu(loc));      // 先聽導覽,再從選單自由挑選小遊戲(adv.js)
}
function runGame(loc, g) {
  ADV.mg = false;
  const pl = S.played[loc.id] = S.played[loc.id] || [], first = !pl.length && !(S.prog[loc.id] > 0);
  playGame(loc, g, res => {
    clearResume();
    if (!pl.includes(g)) { pl.push(g); S.played[loc.id] = pl; }
    S.prog[loc.id] = Math.max(S.prog[loc.id] || 0, pl.length);
    const ex = advBonus(loc, g, res);
    advSync(g);      // 冒險打過的關同步算進遊戲廳進度(40)
    celebrate(() => dialog(loc.post, () => reward(loc, first, ex)), ex.J);
  });
}
// 中途存檔:小遊戲每過一個回合就記下進度,離開再回來可以接著玩
const RES = { loc: null, g: null };
function saveResume(d) { if (!RES.loc) return; S.resume = { loc: RES.loc, g: RES.g, d, k: ADV.mg ? 0 : ADV_PICK[RES.g] }; save(); }
function loadResume() { return S.resume && S.resume.loc === RES.loc && S.resume.g === RES.g ? S.resume.d : null; }
function clearResume() { if (S.resume) { S.resume = null; save(); } }
function playGame(loc, g, done, opt = {}) {   // opt:{key 存檔用的代號, title 標題, back 左上角🏠要去哪, extra 額外按鈕}
  const T = GAME_NAMES;      // 名稱統一放在 emini.js
  ADV.g = g; perfStart();   // ADV.g:buff() 依「現在玩的遊戲」查技能效果表
  RES.loc = opt.key || loc.id; RES.g = g;
  ZAP.until = 0; ZAP.uses = 3;
  const ttl = opt.title || loc.n + '·' + (T[g] || '');   // 標題在正中央(左右讓出 🏠📋 與 📖💡),字多就縮小
  const sc = screen('bg-game', `<div class="title" style="top:16px;white-space:nowrap;font-size:30px">${zh(ttl)}</div><div id="play"></div>`);
  put(sc, btn('🏠', 14, 14, opt.back || (() => map()), '', 70));
  const t = sc.querySelector('.title');
  if (opt.extra) put(sc, btn(opt.extra[0], 100, 12, opt.extra[1], ''));
  const play = sc.querySelector('#play'); compBud(sc, g);   // 同行夥伴(只在出門冒險)
  let H;
  // 右上角一排(靠右):📖 關卡說明(小遊戲頁才有)+ 💡 提示。💡 的圖示晚載入、注音切換讓它變寬時,📖 由版面自動往左讓,不用量寬度
  const tbar = put(sc, Object.assign(document.createElement('div'), { className: 'tbar' }));
  put(tbar, btn('💡 提示', 0, 0, () => { if (H && H.hint && !FRZ.on) { PERF.hint++; explainRun(() => H.hint()); } }, 'go'));
  if (g === 'bridge' && hasSkill('雷魔法')) {
    const z = put(sc, btn('⚡ 雷魔法 x3', 590, 84, () => {
      if (ZAP.uses <= 0) { toast('雷魔法用完了'); return; }
      ZAP.uses--; ZAP.until = vnow() + 4000; SND.ok(); toast('劈哩啪啦!蜜蜂暈暈的停下來了'); z.innerHTML = iconLabel('⚡ 雷魔法 x' + ZAP.uses);
    }, 'ok'));
  }
  // 關卡設定:小遊戲頁傳入那一關(opt.L);出門冒險依難度設定挑連續幾關當回合(levels.js)
  const L = opt.L || advSpecs(g), MS = opt.L && mgState(), first = !MS || !(MS.seen = MS.seen || {})[g];   // 小遊戲頁:通則(目標卡+開場說明)每個遊戲只在第一次進來時出現
  const init = () => (H = GAMES[g](play, res => { SND.ok(); setTimeout(() => done(res), 900); }, loc, L));
  const go = () => { if (!sc.isConnected) return; if (first) explainRun(init); else { MG_QUIET = true; try { init(); } finally { MG_QUIET = false; } } };   // 之後的關卡直接開始、不念開場說明
  // 開始前的目標卡:這一關的新東西(小遊戲頁)+ 三顆星的條件(透明 3 顆星);按「開始」才開始,有時間性的遊戲才不會偷跑
  const nw = (opt.L || L[0].rules) && L[0].t ? `<div class="row" style="font-size:26px;background:#fff7d6"><div style="flex:1;min-width:0">🆕 ${zh(L[0].t)}</div></div>` : '';
  if (first) { if (MS) { MS.seen[g] = 1; save(); } overlay(ttl, nw + starGoalHtml(g, L[0]), go, '▶ 開始!'); if (nw) say(L[0].t); } else go();
  if (opt.L) {      // 角落「關卡說明」:隨時看這一關的新東西和星星條件;有新東西還沒看過就亮紅點閃爍,看過一次就消失
    const hk = g + ':' + (opt.key || ''), seenH = () => (MS.hint = MS.hint || {})[hk], lb = btn('📖', 0, 0, () => {   // 小圓鈕放在 💡 左邊,標題才能置中
      if (FRZ.on) return;
      lb.classList.remove('newhint'); if (nw && !seenH()) { MS.hint[hk] = 1; save(); }
      explainBegin(); overlay(ttl, nw + starGoalHtml(g, L[0]), () => explainEnd(), '知道了');      // 看說明時遊戲暫停
    }, '', 70);
    tbar.prepend(lb); lb.setAttribute('aria-label', '關卡說明'); if (nw && !seenH()) lb.classList.add('newhint');
  }
  midTitle(t); if (typeof ResizeObserver === 'function') new ResizeObserver(() => midTitle(t)).observe(tbar);      // 右上角變寬:標題重新讓位
  const stop0 = () => H && H.stop && H.stop();
  cleanup = stop0;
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
/** 過關結算:只改存檔(食材、錢、經驗、鰻),不畫畫面。食譜和配件改成在景點買(tripshop.js),紀念章是抵達就蓋(tripdiary.js)。
 * @returns {{got: object[], notes: object[]}} got:拿到的東西;notes:要特別標出來的訊息(升級) */
function rewardSettle(loc, first, ex) {
  const got = [], taken = {};
  const stars = ex.J ? ex.J.s : 1;
  if (ex.J) got.push({ text: starTxt(stars) + ' ' + stars + ' 顆星' });
  const nLoot = 1 + stars + (BONUS.n || 0); BONUS.n = 0;      // 星越多食材越多
  for (let i = 0; i < nLoot; i++) { const it = pickLoot(loc, taken); taken[it] = (taken[it] || 0) + 1; invAdd(it); got.push({ text: it, food: it }); }
  (ex.items || []).forEach(it => { invAdd(it); got.push({ text: it, food: it, bonus: true }); });
  if (first && typeof COLD !== 'undefined' && COLD.has(loc.id)) { const wp = grantPattern(); if (wp) got.push({ text: '編織圖樣:' + wp.n, icon: wp.ic }); }   // 寒冷地區第一次過關:給一張毛線編織圖樣
  // 錢:台灣景點給台幣、日本景點給日圓;第一次拿到的星星另外加
  const jp = isJapanLoc(loc), cur = jp ? 'jpy' : 'twd', pay = (jp ? 100 : 20) + (ex.newStars || 0) * (jp ? 50 : 10);
  const net = earn(pay, cur, '過關獎勵'); got.push({ icon: '💰', text: money(pay, cur) + (net < pay ? '(先還銀行 ' + (pay - net) + ' 元)' : '') });
  // 經驗:第一次通過這個景點的這個遊戲,加上第一次拿到的每一顆星;重複玩不給
  const x1 = ex.firstClear ? xpOnce('adv:' + loc.id + ':' + ex.g, XP_VAL.advFirst + (ex.more ? 2 : 0), 'adv') : { got: 0, ups: [] };
  const x2 = ex.newStars ? gainXP(ex.newStars * XP_VAL.star, 'star') : { got: 0, ups: [] };
  const xp = x1.got + x2.got, ups = [];
  if (xp) got.push({ icon: '✨', text: '經驗 +' + xp }); else if (xpLeft() === 0) ups.push({ text: XP_TIRED });
  Object.values(S.eels).forEach(e => {
    if (ex.love) e.love += ex.love;
    STATS.forEach(([k]) => { if (k !== 'mood') add(e, k, -(5 + Math.floor(Math.random() * 8))); });
    add(e, 'mood', 12);
  });
  x1.ups.concat(x2.ups).forEach(n => {
    ups.push({ text: '升到' + n + '級了!得到:' + lvUnlockText(n).join('、') });
    const nr = Object.keys(RECIPES).filter(r => !S.recipes.includes(r)); if (nr.length) { const r = rand(nr); S.recipes.push(r); (S.recipeSrc = S.recipeSrc || {})[r] = '升級獎勵'; ups.push({ text: '學會做' + RECIPES[r].n + '!', food: RECIPES[r].n }); }
  });
  save();
  return { got, notes: ups };
}
function reward(loc, first, ex = {}) {
  const { got, notes } = rewardSettle(loc, first, ex);
  function row({ text, food, icon, bonus }, note) {
    const pic = food ? ico(food) : icon;
    const art = pic ? `<span class="reward-icon" style="font-size:40px;line-height:1">${pic}</span>` : '';
    return `<div class="row"${note ? ' style="background:#fff0b3"' : ''}${food && !note ? ' data-loot' : ''}>${art}<span>${zh(text)}</span>${bonus ? '🌟' : ''}</div>`;
  }
  overlay('過關了!🎉', got.map(g => row(g, false)).join('') + notes.map(g => row(g, true)).join(''), () => meet(loc));
  SND.ok(); say('過關了!' + got.map(g => g.text).join(','));
}
function meet(loc) {
  if (ADV.rare) { const rf = ADV.rare; ADV.rare = null; rareShow(rf, quick => { metAt(rf, loc); save(); if (quick) home(); else meet(loc); }); return; }
  const nf = loc.friends.filter(f => !S.friends.includes(f));
  if (!nf.length) {
    // 沒有新朋友時:有時候先遇到老朋友(advmeet.js);還有沒拿到的明信片就送一張(tripdir.js)
    reunionOr(loc, () => {
      nextCardLoc(loc) ? giveCard(loc, () => home()) : home();
    });
    return;
  }
  befriend(loc, meetPick(loc, nf), here => here && home());   // 一次通關只認識一位新朋友
}
/** 認識一位新朋友:自我介紹 → 上色變貼紙 → 明信片。過關(meet)和旅行導演(tripdir.js)共用 */
function befriend(loc, f, next) {
  const F = FRIENDS[f];
  const finish = (quick = false) => {
    if (!S.friends.includes(f)) { S.friends.push(f); xpOnce('friend:' + f, XP_VAL.friend, 'friend'); } Object.values(S.eels).forEach(e => e.love += 3); metAt(f, loc); save();
    const sd = seedFriend(f, loc); if (quick) { next(true); if (sd) toast(sd, 3200); return; }
    toast('和' + F.n + '成為朋友了!' + sd, sd ? 3200 : undefined); const sc = stage.firstChild; setTimeout(() => next(sc.isConnected), sd ? 2600 : 1200);      // 這段時間自己先離開了就傳 false
  };
  meetIntro(f, quick => quick ? finish(true) : stickerColor(f, () => {
    if (S.laterCards?.[loc.id] || hasDrawnAt(loc)) return finish();
    (S.laterCards ||= {})[loc.id] = f;
    drawAt(loc, () => finish());
  }));
}

/* ===== 小遊戲 ===== */
const GAMES = {};

// 開始畫面 start() 在 rooms.js 最後面呼叫:要用那裡的背景和沙洞
