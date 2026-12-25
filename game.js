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
// 國語課本排法:注音直排在字的右邊,聲調標在最後一個符號的右上方,輕聲點在注音最上面
function zyHTML(c, z) {
  const neutral = z.startsWith('˙');
  let s = z.replace('˙', ''), tone = '';
  const m = s.match(/[ˊˇˋ]$/);
  if (m) { tone = m[0]; s = s.slice(0, -1); }
  const sy = [...s];
  const col = sy.map((ch, i) => `<span class="b${sy.length === 1 ? ' one' : ''}"><span class="sy">${ch}</span>${i === sy.length - 1 && tone ? `<span class="tn">${tone}</span>` : ''}</span>`).join('');
  return `<span class="zy"><span class="c">${c}</span><span class="p${tone ? ' hasT' : ''}">${neutral ? '<span class="nd">˙</span>' : ''}${col}</span></span>`;
}
let ZY_ON = false;   // 預設不顯示注音;設定裡的「注音」可以打開(存在 S.settings.zy)
// 標點:緊鄰中文的半形標點換成全形(資料裡都是半形,顯示時才換)
const FWP = { '!': '！', ',': '，', '?': '？', ';': '；', ':': '：', '(': '（', ')': '）' };
const fwPunct = t => String(t).replace(/([\u3400-\u9fff\]」）])([!,?;:)])|([!,?;:(])(?=[\u3400-\u9fff「])/g, (m, a, p, q) => a ? a + FWP[p] : FWP[q]);
const ZCLOSE = '，。！？；：、」）』…';
function zh(t) {
  t = fwPunct(t);
  if (!ZY_ON) return plain(t);
  const ov = typeof zctx === 'function' ? zctx(t) : {}; // 上下文讀音(zhuyin3.js)
  let i = 0; const out = [];
  t.replace(/(.)\[([^\]]+)\]|(.)/gsu, (m, a, b, c) => {
    const k = i++;
    if (a) { out.push(zyHTML(a, b)); return ''; }
    // 句尾標點和前一個字綁在一起,才不會掉到下一行開頭
    if (ZCLOSE.includes(c) && out.length) { out[out.length - 1] = `<span class="pnow">${out[out.length - 1]}${c}</span>`; return ''; }
    const z = ov[k] || Zmap[c];
    out.push(z ? zyHTML(c, z) : c); return '';
  });
  return out.join('');
}
const plain = t => fwPunct(t).replace(/\[[^\]]+\]/g, '');

/* ===== 聲音 ===== */
let AC, TONE_OUT;
// 音量平衡:音效是很快變小的短音,實際聽起來比配音(響度約 0.12)小約 11 dB;全部音效放大 2 倍,再過壓縮器避免破音
const TONE_GAIN = 2;
function tone(f, d, type = 'sine', at = 0, v = .12) {
  if (MUTE) return;
  try {
    if (!AC) {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      const m = AC.createGain(), c = AC.createDynamicsCompressor(); m.gain.value = TONE_GAIN; c.threshold.value = -10; c.ratio.value = 8;
      m.connect(c); c.connect(AC.destination); TONE_OUT = m;
    }
    const t = AC.currentTime + at, o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(g); g.connect(TONE_OUT); o.start(t); o.stop(t + d);
  } catch (e) { }
}
// 切到別的 App 或螢幕關掉再回來,iOS 會把聲音停在 suspended / interrupted:回來時叫醒,叫不醒就等下一次碰螢幕(觸控要到 pointerup 才算使用者操作)
const wakeAC = () => { if (AC && AC.state !== 'running' && !document.hidden) AC.resume().catch(() => { }); };
document.addEventListener('visibilitychange', wakeAC);
['pageshow', 'pointerdown', 'pointerup'].forEach(k => addEventListener(k, wakeAC, true));

/* ===== 小遊戲「說明中」:開場說明、按提示時,遊戲時間停住,等說明語音念完再 0.5 秒才開始 =====
   遊戲裡的計時都用 vnow()(說明中不會走)、vRAF(說明中畫面停在最後一格)、vTimeout(說明中不會到時間)。
   說明中會蓋一層透明的擋板在 #play 上,點不到遊戲;鍵盤也擋掉。字幕條上有「跳過」。 */
let MG_QUIET = false;
const FRZ = { on: false, t: 0, off: 0, gen: 0, seen: new WeakSet(), el: null };
const vnow = () => performance.now() - FRZ.off - (FRZ.on ? performance.now() - FRZ.t : 0);
const vRafMap = new Map(); let vRafN = 0;
function vRAF(cb) {      // 說明中:每個畫面迴圈只再畫一格(畫面不會空白),然後停住
  const id = ++vRafN;
  const w = () => vRafMap.set(id, requestAnimationFrame(() => {
    if (FRZ.on && FRZ.seen.has(cb)) return w();
    if (FRZ.on) FRZ.seen.add(cb);
    vRafMap.delete(id); cb(vnow());
  }));
  w(); return id;
}
function vCAF(id) { cancelAnimationFrame(vRafMap.get(id)); vRafMap.delete(id); }
function vTimeout(fn, ms) {      // 用遊戲時間算的 setTimeout;回傳的東西給 vClear
  const end = vnow() + ms, h = { id: 0 };
  const tick = () => { const left = end - vnow(); if (left > 1) h.id = setTimeout(tick, Math.max(30, left)); else fn(); };
  h.id = setTimeout(tick, Math.max(0, ms)); return h;
}
const vClear = h => h && clearTimeout(h.id);
const EXPLAIN_BUF = 500;
function explainBegin() {
  FRZ.gen++; clearTimeout(FRZ.tm); clearTimeout(FRZ.safe);
  if (FRZ.on) return;
  FRZ.on = true; FRZ.t = performance.now(); FRZ.seen = new WeakSet();
  const play = document.getElementById('play'); if (!play) return;
  const el = FRZ.el = document.createElement('div'); el.className = 'expl';
  el.innerHTML = `<div class="explcap"><span class="explt"></span><button class="btn explsk">${zh('⏭ 跳過')}</button></div>`;
  el.querySelector('.explsk').onclick = e => { e.stopPropagation(); explainSkip(); };
  play.after(el);      // 放在 #play 旁邊、蓋住同一塊:遊戲開始時會重畫 #play 的內容
}
function explainCaption(text) { if (FRZ.on && FRZ.el) { FRZ.el.classList.add('has'); FRZ.el.querySelector('.explt').innerHTML = zh(text); FRZ.est = 2500 + cleanSpeech(text).length * 380; } }
function explainEnd() {
  if (!FRZ.on) return;
  FRZ.gen++; clearTimeout(FRZ.tm); clearTimeout(FRZ.safe);
  FRZ.off += performance.now() - FRZ.t; FRZ.on = false;
  if (FRZ.el) { FRZ.el.remove(); FRZ.el = null; }
}
// 等語音念完(字幕一開始就整句顯示),再等 0.5 秒才解除;語音事件沒來(有些裝置會這樣)就依字數估時間
function explainWait() {
  if (!FRZ.on) return;
  const g = FRZ.gen;
  if (MUTE) { FRZ.tm = setTimeout(() => { if (g === FRZ.gen) explainEnd(); }, (FRZ.est ? FRZ.est - 1500 : 0) + EXPLAIN_BUF); return; }      // 關聲音:留時間看字幕
  FRZ.safe = setTimeout(() => { if (g === FRZ.gen) explainEnd(); }, (FRZ.est || 0) + EXPLAIN_BUF + 1000);
  whenVoiceDone(() => { if (g === FRZ.gen) FRZ.tm = setTimeout(() => { if (g === FRZ.gen) explainEnd(); }, EXPLAIN_BUF); });
}
function explainSkip() { stopVoice(); explainEnd(); }
// 開場、按提示都用這個:先鎖住,fn 裡念說明,念完 + 0.5 秒再開始
function explainRun(fn) { FRZ.est = 0; explainBegin(); try { return fn(); } finally { explainWait(); } }
addEventListener('keydown', e => { if (FRZ.on && !/INPUT|TEXTAREA/.test(e.target.tagName)) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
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
  shy: () => { tone(900, .06, 'sine', 0); tone(1250, .08, 'sine', .07); tone(1000, .09, 'sine', .15); tone(1500, .12, 'sine', .62); tone(1800, .1, 'sine', .72); },   // 縮進去「咻」,探出頭「噗啾」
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
// 來源與授權:[項目, 原文名稱・作者・授權(照原文,不加注音), 說明]
const CREDITS = [
  ['字型', 'NoreenRound ・ SIL Open Font License 1.1', '由 justfont 的 jf open 粉圓修改:只留遊戲用到的字,再補上缺的字'],
  ['補字用的字型', 'Chiron GoRound TC ・ The Chiron GoRound TC Project Authors ・ SIL Open Font License 1.1', '補了 3 個字'],
  ['物理引擎', 'planck.js ・ Erin Catto, Ali Shakiba ・ MIT License', ''],
  ['淡水地圖', '© OpenStreetMap contributors ・ ODbL', '經過簡化'],
  ['台灣縣市地圖', 'g0v/twgeojson ・ Chia-liang Kao ・ CC0 1.0', '經過簡化'],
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
const STAMP_NEED = 3;   // 在同一個景點做過 3 件不同的事(每種小遊戲算一件;認識朋友、拿明信片、招牌玩法也各算一件,記在 S.did),就得到紀念章
const didN = id => ((S.played || {})[id] || []).length + ((S.did || {})[id] || []).length;
/** 做滿 3 件就蓋紀念章;回傳要顯示的話(沒有就是空字串)。不存檔,由呼叫的人存 */
function stampTry(loc) { if (didN(loc.id) < STAMP_NEED || S.stamps.includes(loc.id)) return ''; S.stamps.push(loc.id); return '🏅得到' + loc.n + '紀念章!'; }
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
const rand = a => a[Math.floor(Math.random() * a.length)];
// save()、loadSave() 在 savedb.js(存檔保護層)
function names() { try { return JSON.parse(localStorage.getItem('eel_names') || '[]'); } catch (e) { return []; } }

/* ===== 畫面工具 ===== */
const stage = document.getElementById('stage'), vp = document.getElementById('vp');
// 視口:只用一個來源量「現在看得到的範圍」(visualViewport;沒有才用 documentElement),#vp 直接設成這個範圍
// (#vp 是 position:fixed,和 visualViewport 的 offset 一樣以版面視窗為基準)。網址列伸縮、轉向、被放大、鍵盤彈出,#vp 都剛好等於看得到的地方;
// 1024×768 舞台扣掉安全區後等比例縮放、置中放在 #vp 裡,四邊一定在框內;#vp 會裁掉多出來的部分,頁面不會比螢幕大(iPad 就不會自動縮小或捲走)
let vpKey = '';
function fit() {
  const v = window.visualViewport, de = document.documentElement;
  const W = v ? v.width : de.clientWidth, H = v ? v.height : de.clientHeight, X = v ? v.offsetLeft : 0, Y = v ? v.offsetTop : 0;
  const cs = getComputedStyle(document.getElementById('sa')), n = p => parseFloat(cs[p]) || 0;   // iPad 圓角、Home 橫條的安全區
  const l = n('paddingLeft'), t = n('paddingTop'), aw = W - l - n('paddingRight'), ah = H - t - n('paddingBottom');
  const key = [W, H, X, Y, l, t, aw, ah].join();
  if (key !== vpKey && W > 0 && H > 0) {
    vpKey = key;
    vp.style.cssText = `left:${X}px;top:${Y}px;width:${W}px;height:${H}px`;
    const s = Math.max(.05, Math.min(aw / 1024, ah / 768));
    stage.style.transform = `translate(${l + (aw - 1024 * s) / 2}px,${t + (ah - 768 * s) / 2}px) scale(${s})`;
    window.SC = s;
  }
  if (/[?&#]debug\b/.test(location.href)) vvDebug(v);
}
// 除錯:網址加 ?debug(或 #debug):舞台四邊畫紅框、四角色塊(iPad 上四個角都看得到 = 沒被切掉),上方中間顯示視窗數字與注音量測
function vvDebug(v) {
  let f = document.getElementById('vvframe'), d = document.getElementById('vvdbg');
  if (!f) {
    f = vp.appendChild(Object.assign(document.createElement('div'), { id: 'vvframe' }));
    f.style.cssText = 'position:absolute;left:0;top:0;width:1024px;height:768px;transform-origin:0 0;box-sizing:border-box;border:6px solid rgba(229,57,53,.9);pointer-events:none;z-index:99998';
    f.innerHTML = [['left:0;top:0', '#e53935'], ['right:0;top:0', '#1e88e5'], ['left:0;bottom:0', '#43a047'], ['right:0;bottom:0', '#fdd835']].map(([p, c]) => `<i style="position:absolute;${p};width:30px;height:30px;background:${c};opacity:.85"></i>`).join('');
    d = vp.appendChild(Object.assign(document.createElement('div'), { id: 'vvdbg' }));
    d.style.cssText = 'position:absolute;left:50%;top:40px;transform:translateX(-50%);z-index:99999;background:rgba(0,0,0,.78);color:#fff;font:13px/1.45 monospace;padding:4px 8px;pointer-events:none;white-space:pre;border-radius:6px';
    d.innerHTML = '<div></div><span id="vvzy" style="display:inline-block;font:20px/1.25 NoreenRound,sans-serif;background:#fff;color:#000;padding:2px 6px;border-radius:4px;white-space:nowrap">' + zyHTML('鰻', 'ㄇㄢˊ') + zyHTML('險', 'ㄒㄧㄢˇ') + zyHTML('的', '˙ㄉㄜ') + '</span><div></div>';
  }
  f.style.transform = stage.style.transform;
  const r = x => Math.round(x * 10) / 10, sr = stage.getBoundingClientRect(), z = document.getElementById('vvzy');
  // 注音量測:符號字級應該是 10px(20px 的 .33 倍比 10 小,取 10);符號、聲調、字的方框互相不能重疊
  const sy = z.querySelector('.sy'), boxes = [...z.querySelectorAll('.c,.sy,.tn,.nd')].map(e => e.getBoundingClientRect());
  let ov = 0; boxes.forEach((a, i) => boxes.slice(i + 1).forEach(b => { if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > .5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > .5) ov++; }));
  d.firstChild.textContent = `vv ${v ? `${r(v.width)}×${r(v.height)} offset ${r(v.offsetLeft)},${r(v.offsetTop)} scale ${r(v.scale)}` : '—'}\n` +
    `inner ${innerWidth}×${innerHeight} client ${document.documentElement.clientWidth}×${document.documentElement.clientHeight} scroll ${r(scrollX)},${r(scrollY)}\n` +
    `vp ${vp.style.width} ${vp.style.height} SC ${window.SC.toFixed(3)} stage ${r(sr.left)},${r(sr.top)}→${r(sr.right)},${r(sr.bottom)}\n` +
    `求解器:${typeof solverState === 'function' ? solverState() : '—'}`;
  d.lastChild.textContent = `注音字級 ${getComputedStyle(sy).fontSize}(應 10px) 重疊 ${ov}(應 0) textAdjust ${getComputedStyle(document.documentElement).webkitTextSizeAdjust || '—'}`;
}
// 視窗變化:合併到下一格量一次(數字沒變就什麼都不做)
let fitRaf = 0;
const refit = () => { cancelAnimationFrame(fitRaf); fitRaf = requestAnimationFrame(fit); };
['resize', 'pageshow', 'load', 'hashchange'].forEach(e => addEventListener(e, refit));
document.addEventListener('visibilitychange', refit);
if (window.visualViewport) { visualViewport.addEventListener('resize', refit); visualViewport.addEventListener('scroll', refit); }
// 轉向後 WebKit 的數字常常晚幾格才更新:接下來 1 秒每一格都量
addEventListener('orientationchange', () => { const t0 = performance.now(), tick = () => { fit(); if (performance.now() - t0 < 1000) requestAnimationFrame(tick); }; tick(); });
setInterval(fit, 1000);   // 安全網:沒有事件通知的變化也接得到;數字沒變就直接跳過
fit();
// 觸控捲動備援:整頁 touch-action:none,iPad 上捲動框有時滑不動;手指拖動時自己捲(原生捲動接手會送 pointercancel,就不再插手)
// shortcut: 沒有慣性滑動,覺得不順再加
{
  let d = null, swallow = 0;
  const scroller = t => { for (let e = t; e && e !== stage; e = e.parentElement) if (/auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 2) return e; return null; };
  stage.addEventListener('pointerdown', ev => { d = null; if (ev.pointerType !== 'touch' || ev.target.closest('.drag,input,textarea,select,canvas,#mapv')) return; const e = scroller(ev.target); if (e) d = { e, id: ev.pointerId, y: ev.clientY, top: e.scrollTop, on: 0 }; });
  stage.addEventListener('pointermove', ev => { if (!d || ev.pointerId !== d.id) return; const dy = (ev.clientY - d.y) / (window.SC || 1); if (Math.abs(dy) > 10) d.on = 1; if (d.on) d.e.scrollTop = d.top - dy; });
  const end = () => { if (d && d.on) swallow = Date.now() + 300; d = null; };      // 拖完放開不要當成點擊(不然會選到手指停的那一格)
  stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
  stage.addEventListener('click', ev => { if (Date.now() < swallow) { ev.stopPropagation(); ev.preventDefault(); } }, true);
}
document.addEventListener('gesturestart', e => e.preventDefault());   // iPad 雙指捏合不要放大整個頁面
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
  // B 扁平貼紙風:平塗 + 一致的深褐色外框(#4a3826);雲、樹、花用「先畫粗框、再蓋上顏色」只描外輪廓
  const O = '#4a3826', W = 3.5;
  const sil = (shapes, fill, sc = 1, w = W) => `<g fill="${O}" stroke="${O}" stroke-width="${(2 * w / sc).toFixed(2)}" stroke-linejoin="round">${shapes}</g><g fill="${fill}">${shapes}</g>`;
  const line = (d, fill) => `<path d="${d}" fill="${fill}" stroke="${O}" stroke-width="${W}" stroke-linejoin="round"/>`;
  const cloud = (x, y, sc, i) => `<g class="cloud c${i}"><g transform="translate(${x} ${y}) scale(${sc})">${sil('<ellipse cx="0" cy="22" rx="74" ry="26"/><circle cx="-34" cy="6" r="26"/><circle cx="12" cy="-8" r="36"/><circle cx="52" cy="12" r="24"/>', '#fff', sc)}<ellipse cx="-6" cy="-22" rx="14" ry="7" fill="#eaf6ff"/></g></g>`;
  const tree = (x, y, sc) => `<g transform="translate(${x} ${y}) scale(${sc})"><rect x="-10" y="0" width="20" height="62" rx="8" fill="#c79a66" stroke="${O}" stroke-width="${(W / sc).toFixed(2)}"/>${sil('<circle cx="0" cy="-10" r="52"/><circle cx="-24" cy="6" r="34"/><circle cx="26" cy="8" r="36"/>', '#74cc6e', sc)}<circle cx="-16" cy="-28" r="20" fill="#9be08a"/><circle cx="18" cy="-36" r="9" fill="#9be08a"/></g>`;
  const flowers = [[70, 660, '#fff'], [190, 712, '#ffb3c7'], [330, 645, '#ffe27a'], [470, 724, '#fff'], [620, 660, '#ffb3c7'], [760, 708, '#ffe27a'], [880, 652, '#fff'], [960, 716, '#ffb3c7'], [540, 694, '#ffe27a'], [120, 604, '#ffe27a'], [900, 612, '#fff']]
    .map(([x, y, c]) => `<g transform="translate(${x} ${y})">${sil('<circle cx="0" cy="-6" r="6"/><circle cx="6" cy="0" r="6"/><circle cx="0" cy="6" r="6"/><circle cx="-6" cy="0" r="6"/>', c, 1, 2)}<circle r="4" fill="#ffb02e" stroke="${O}" stroke-width="1.5"/></g>`).join('');
  const SK = { morning: ['#ffc9a8', '#fff1d6'], day: ['#8fd8ff', '#e9f9ff'], dusk: ['#ff9e7a', '#ffe3b8'], night: ['#1f2a5c', '#4b5c9c'] }[T];
  const twinkle = (x, y, r) => `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z" fill="#fff6c2"/>`;
  const orb = T === 'night'
    ? `<circle cx="944" cy="156" r="58" fill="#fff8d6" opacity=".18"/><path d="M936.5 120.2 A40 40 0 1 0 977.3 174.5 A34 34 0 1 1 936.5 120.2Z" fill="#fff3b8" stroke="${O}" stroke-width="${W}" stroke-linejoin="round"/>` + [[120, 70, 8], [300, 130, 5], [520, 50, 7], [700, 110, 5], [820, 40, 6], [60, 190, 5], [420, 200, 6], [620, 190, 4]].map(([x, y, r]) => twinkle(x, y, r)).join('')
    : T === 'day' ? `<circle cx="960" cy="200" r="64" fill="#fff6c2" opacity=".7"/><circle cx="960" cy="200" r="40" fill="#ffe27a" stroke="${O}" stroke-width="${W}"/><ellipse cx="946" cy="186" rx="10" ry="7" fill="#fff6c2"/>`
    : `<circle cx="900" cy="330" r="70" fill="#fff0c0" opacity=".6"/><circle cx="900" cy="330" r="44" fill="${T === 'dusk' ? '#ff8a5c' : '#ffd27a'}" stroke="${O}" stroke-width="${W}"/>`;
  const sky = `<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SK[0]}"/><stop offset="1" stop-color="${SK[1]}"/></linearGradient></defs><rect width="1024" height="768" fill="url(#sk)"/>${orb}`;
  const clouds = cloud(140, 100, 1, 0) + cloud(600, 70, .8, 1) + cloud(820, 200, .6, 2);
  const hills = line('M-10 400 Q160 320 330 385 T660 370 T1034 385 V780 H-10Z', '#cdeeb0') + line('M-10 450 Q220 380 440 440 T820 425 T1034 450 V780 H-10Z', '#b4e394');
  let body;
  if (k === 'home' || k === 'start') {
    const waves = [[120, 500], [380, 540], [640, 505], [860, 545]].map(([x, y]) => `<path class="wave" d="M${x} ${y} q20 -12 40 0 t40 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>`).join('');
    const bubs = [[170, 560, 0], [330, 590, 1.4], [520, 548, 2.6], [700, 575, .8], [880, 555, 3.4]].map(([x, y, d]) => `<circle cx="${x}" cy="${y}" r="${6 + d % 3 * 2}" style="animation-delay:${d}s"/>`).join('');
    body = hills + line('M-10 470 Q256 450 512 468 T1034 462 V620 H-10Z', '#7fd3e6') + waves + `<g class="bub">${bubs}</g>`
      + line('M-10 590 Q256 555 512 582 T1034 572 V780 H-10Z', '#9dd97c') + line('M-10 640 Q300 612 600 636 T1034 628 V780 H-10Z', '#8fd070') + flowers + tree(90, 400, .9) + tree(950, 395, .8);
  } else if (k === 'meadow') {
    body = hills + line('M-10 330 Q300 290 620 322 T1034 310 V780 H-10Z', '#a6dd84') + line('M-10 560 Q300 520 620 552 T1034 540 V780 H-10Z', '#98d578') + flowers + tree(70, 300, .8) + tree(960, 290, .7);
  } else {
    body = line('M-10 560 Q200 500 420 548 T820 530 T1034 556 V780 H-10Z', '#cdeeb0') + line('M-10 640 Q300 590 640 630 T1034 620 V780 H-10Z', '#b4e394');
  }
  const tint = T === 'night' ? '<rect width="1024" height="768" fill="#1a2250" opacity=".30"/>' : T === 'dusk' ? '<rect width="1024" height="768" fill="#ff8a5c" opacity=".10"/>' : '';
  return `<svg class="scene" viewBox="0 0 1024 768">${sky}${T === 'night' ? '' : clouds}${body}${tint}</svg>`;
}
// 標題一行放不下就縮字,最小 20px;縮到最小還放不下就換成兩行(元素要 white-space:nowrap)
// iPad Retina:canvas 的解析度 = 邏輯大小 × 裝置像素比 × 舞台縮放(最多 3 倍),畫圖時照舊用 W×H 的座標
// iPad WebKit:fillStyle 是漸層時,表情符號會被塗成漸層剪影(和背景同色、看不見);畫字前先換成純色
{ const ft = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (...a) { const s = this.fillStyle; if (typeof s === 'string') return ft.apply(this, a); this.fillStyle = '#000'; try { return ft.apply(this, a); } finally { this.fillStyle = s; } }; }
function hidpi(cv, W, H) {
  const k = Math.min(3, Math.max(1, (window.devicePixelRatio || 1) * (window.SC || 1)));
  cv.width = Math.round(W * k); cv.height = Math.round(H * k); cv.style.width = W + 'px'; cv.style.height = H + 'px';
  const g = cv.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); return g;
}
function fitTitle(el, min = 20) {
  requestAnimationFrame(() => {
    let f = parseFloat(getComputedStyle(el).fontSize); while (f > min && el.scrollWidth > el.clientWidth) el.style.fontSize = (f -= 2) + 'px';
    if (el.scrollWidth > el.clientWidth) { el.style.whiteSpace = 'normal'; el.style.lineHeight = '1.35'; }
  });
  return el;
}
// 標題放在畫面正中央:左右各讓出頂端按鈕(和同行夥伴)佔掉比較寬的那一邊,放不下就縮字
function midTitle(t) {
  requestAnimationFrame(() => {
    let m = 0; t.parentElement.querySelectorAll(':scope>.btn,:scope>.compbud,:scope>.tbar').forEach(b => { if (b.offsetTop > 40 || !b.offsetWidth) return; const l = b.offsetLeft; m = Math.max(m, l < 512 ? l + b.offsetWidth : 1024 - l); });
    t.style.maxWidth = 1024 - 2 * (m + 8) + 'px'; fitTitle(t);
  });
  return t;
}
// bg:照片背景(img/ 底下的路徑)。有照片就不先畫程式畫的場景,直接放照片,換畫面時才不會先閃出舊背景;照片載不到再換回程式畫的
function screen(cls, html, bg) {
  if (cleanup) { try { cleanup(); } catch (e) { } cleanup = null; }
  explainEnd();      // 說明到一半離開:解除鎖定
  stage.className = 'plush';
  stage.innerHTML = `<div class="scr ${cls}">${bg ? `<img class="bgimg" src="img/${bg}" alt="" draggable="false" decoding="sync" onerror="bgFail(this)">` : sceneSVG(cls)}${html}</div>`;
  return stage.firstChild;
}
function bgFail(im) { const s = im.parentNode; if (s) im.outerHTML = sceneSVG(s.className); }
// 按鈕開頭的表情符號換成 B 風格圖示(img/ui/*.svg);沒有對應圖示的照舊顯示表情符號
const UI_ICON = { '🍙': 'rice', '😴': 'moon', '🎈': 'ball', '🍳': 'pan', '👕': 'shirt', '⭐': 'star', '🏡': 'home', '🏘': 'town', '🫧': 'bubble', '📖': 'book', '🎮': 'games', '🧭': 'compass', '⚙': 'gear', '✨': 'magic', '🏠': 'home', '💡': 'hint', '🔒': 'lock', '🗺': 'map', '❤': 'heart', '🔊': 'sound', '🎁': 'chest', '💪': 'energy', '😊': 'heart',
  '💧': 'water', '▶': 'play', '🔁': 'retry', '🔄': 'retry', '↺': 'retry', '✏': 'edit', '✅': 'done', '⏩': 'skip', '❓': 'help', '🔓': 'unlock', '🗑': 'trash',
  '⬇': 'save', '⬆': 'load', '📋': 'list', '🌏': 'globe', '🏝': 'taiwan', '🗾': 'japan', '🏷': 'tag', '↩': 'back',
  '🧑‍🤝‍🧑': 'friends', '⚡': 'bolt', '🐝': 'bee', '♻': 'restore', '🌱': 'farm', '🐄': 'ranch', '🏭': 'factory' };
const uiImg = (k, cls = 'bi') => `<img class="${cls}" src="img/ui/${k}.svg" alt="" draggable="false">`;
function iconLabel(label) {
  const solo = UI_ICON[String(label).replace(/\uFE0F/g, '').trim()];
  if (solo) return uiImg(solo, 'bi solo');   // 只有圖示、沒有字的按鈕(像小遊戲左上角的 🏠)
  const m = /^(\S+)\s+([^]+)$/u.exec(String(label)), k = m && UI_ICON[m[1].replace(/\uFE0F/g, '')];
  return k ? uiImg(k) + zh(m[2]) : zh(label);
}
function btn(label, x, y, fn, cls = '', w) {
  const b = document.createElement('button');
  b.className = 'btn ' + cls; b.innerHTML = iconLabel(label);
  b.style.left = x + 'px'; b.style.top = y + 'px'; if (w) b.style.width = w + 'px';
  // 只念文字:表情符號、箭頭不念(由 say 內部清掉)
  b.onpointerdown = () => SND.pop();   // 一按下去就有聲音,手感比較紮實
  b.onclick = e => { if (/[一-鿿A-Za-z0-9]/.test(cleanSpeech(label))) say(label); fn(e); };
  return b;
}
function put(parent, el) {
  parent.appendChild(el);
  // 加了注音後按鈕會變寬,右邊超出舞台時往左推回來,不被切掉
  if (el.classList && el.classList.contains('btn')) requestAnimationFrame(() => {
    const r = el.offsetLeft + el.offsetWidth;
    if (el.isConnected && r > 1016 && el.offsetWidth) el.style.left = Math.max(0, 1016 - el.offsetWidth) + 'px';
  });
  return el;
}
// 回上一頁:每一頁都叫「返回」、放右上角(和設定鈕一樣貼齊右邊,注音變寬也不超出)
function backBtn(sc, fn) { const b = put(sc, btn('↩ 返回', 0, 14, fn, 'go bk')); b.style.left = 'auto'; b.style.right = '14px'; b.style.zIndex = 6; return b; }
function overlay(title, bodyHtml, onClose, closeLabel = '關閉') {
  stage.querySelectorAll('.toast').forEach(t => t.remove());
  const o = document.createElement('div'); o.className = 'overlay';
  // 三區骨架:標題 / .pb 唯一會捲動的內容區 / .pf 底部按鈕列(其他按鈕用 o.querySelector('.pf').prepend 放進去)
  o.innerHTML = `<div class="panel"><h2>${zh(title)}</h2><div class="pb">${bodyHtml}</div><div class="mhw"><div class="mh">${zh('往下還有')} ▼</div></div><div class="pf"></div></div>`;
  stage.appendChild(o); o.classList.add('fresh'); setTimeout(() => o.classList.remove('fresh'), 400);
  const c = btn(closeLabel, 0, 0, () => { o.classList.add('out'); setTimeout(() => o.remove(), 160); onClose && onClose(); }, 'go');
  o.querySelector('.pf').appendChild(c);
  const pn = o.querySelector('.panel'), pb = o.querySelector('.pb'), h2 = pn.querySelector('h2');
  rowText(pb); new MutationObserver(() => rowText(pb)).observe(pb, { childList: true, subtree: true });   // 之後才放進來的白底長條也要處理
  moreHint(pn, pb);
  requestAnimationFrame(() => { for (let f = 36; f > 20 && h2.scrollWidth > pb.clientWidth; f -= 2) h2.style.fontSize = f - 2 + 'px'; });   // 標題太長就縮字,最小 20px
  return o;
}
// 白底長條 .row 是 flex:直接放在裡面的注音字,每個字各自變成一格,不會換行,字多就被右邊切掉。
// 把連續的字(文字、注音字、沒有自己樣式的 span/b/small)包成一段 .rt,裡面才能正常換行;有自己樣式的元素(按鈕、輸入框、靠右的數字)不動
const RT_TAG = /^(EM-I|SPAN|B|SMALL|I|EM|STRONG|BR)$/;
function rowText(root) {
  root.querySelectorAll('.row').forEach(r => {
    if (r.matches('.bkh,.bkr,.bkt')) return;      // 銀行的表格列是分欄的,不能合併
    let run = [];
    const flush = () => {
      if (run.some(n => n.nodeType === 1 || n.textContent.trim())) { const w = document.createElement('span'); w.className = 'rt'; r.insertBefore(w, run[0]); run.forEach(n => w.appendChild(n)); }
      run = [];
    };
    [...r.childNodes].forEach(n => (n.nodeType === 3 || (n.nodeType === 1 && RT_TAG.test(n.tagName) && (n.matches('.zy,.pnow,em-i') || (!n.className && !n.getAttribute('style'))))) ? run.push(n) : flush());
    flush();
  });
}
// 捲動框下面還有內容時,wrap 加上 .more,顯示「往下還有 ▼」(wrap 裡 pb 的後面要放 .mhw>.mh)
function moreHint(wrap, pb) {
  const more = () => wrap.classList.toggle('more', pb.scrollHeight - pb.scrollTop - pb.clientHeight > 6);
  pb.addEventListener('scroll', more); new MutationObserver(() => requestAnimationFrame(more)).observe(pb, { childList: true, subtree: true });
  requestAnimationFrame(more);
}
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
function dialog(lines0, cb) {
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
/* 點擊回饋:果凍擠壓回彈 + 浮動小粒子(composite:add 會疊在原本的位置變形上,不會把東西移位) */
const FX_SEL = '.card,.toy,.chip,.portrait,.pin:not(.cluster),[data-fx]';
let fxT = 0;
// 特效用的小貼紙(B 風格,img/ui/*.svg);沒有對應圖的(例如 +1)照舊顯示文字
const FX_ICON = { '💗': 'pinkheart', '💖': 'pinkheart', '💕': 'pinkheart', '⭐': 'star', '🫧': 'bubble', '✨': 'sparkle', '🌸': 'blossom', '🎉': 'popper', '🎊': 'popper', '🏆': 'trophy' };
const fxHTML = ch => FX_ICON[ch] ? uiImg(FX_ICON[ch], 'fxi') : ch;
const fxStars = s => [...String(s)].map(c => c === '☆' ? uiImg('star', 'fxi dim') : fxHTML(c)).join('');   // ⭐⭐☆ → 兩顆亮的、一顆灰的
function burst(x, y, set = ['💗', '⭐', '🫧', '✨', '+1']) {
  for (let i = 0; i < 4; i++) {
    const f = document.createElement('div'); f.className = 'fx'; f.innerHTML = fxHTML(set[Math.floor(Math.random() * set.length)]);
    f.style.left = x - 14 + 'px'; f.style.top = y - 14 + 'px'; stage.appendChild(f);
    const dx = (i - 1.5) * 26 + (Math.random() * 14 - 7), dy = -(60 + Math.random() * 40);
    const an = f.animate([{ transform: 'translate(0,0) scale(.6)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(1.2)`, opacity: 0 }], { duration: 800 + Math.random() * 300, easing: 'ease-out' });
    an.onfinish = () => f.remove();
  }
}
stage.addEventListener('pointerdown', e => {
  const t = e.target.closest && e.target.closest(FX_SEL); if (!t) return;
  try { t.animate([{ transform: 'scale(1,1)' }, { transform: 'scale(1.16,.84)', offset: .25 }, { transform: 'scale(.92,1.1)', offset: .55 }, { transform: 'scale(1.03,.98)', offset: .8 }, { transform: 'scale(1,1)' }], { duration: 420, easing: 'ease-out', composite: 'add' }); } catch (x) { }
  const now = performance.now(); if (now - fxT < 150) return; fxT = now;
  const r = stage.getBoundingClientRect(); burst((e.clientX - r.left) / SC, (e.clientY - r.top) / SC);
});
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
function toast(msg, ms = 1800) {
  const t = document.createElement('div'); t.className = 'say toast';
  t.style.cssText = 'left:200px;top:92px;width:620px;z-index:30;text-align:center;pointer-events:none';      // 提示框不擋手指與標題列(畫圖時手指經過也不會被打斷)
  t.innerHTML = zh(msg); stage.appendChild(t); setTimeout(() => t.remove(), ms);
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
    <div style="position:absolute;left:90px;top:190px;width:150px;height:215px;overflow:hidden" class="wiggle">${eelSVG('a', null, 150)}</div>
    <div class="mound" style="left:75px;top:350px"><svg width="180" height="90" viewBox="0 0 180 90"><ellipse cx="90" cy="62" rx="86" ry="22" fill="rgba(90,70,30,.15)"/><ellipse cx="90" cy="56" rx="82" ry="26" fill="#f6dfaa" stroke="#4a3826" stroke-width="3"/><ellipse cx="90" cy="48" rx="58" ry="15" fill="#fbe9bd"/></svg></div>
    <div style="position:absolute;left:780px;top:190px;width:150px;height:215px;overflow:hidden" class="wiggle">${eelSVG('b', null, 150)}</div>
    <div class="mound" style="left:765px;top:350px"><svg width="180" height="90" viewBox="0 0 180 90"><ellipse cx="90" cy="62" rx="86" ry="22" fill="rgba(90,70,30,.15)"/><ellipse cx="90" cy="56" rx="82" ry="26" fill="#f6dfaa" stroke="#4a3826" stroke-width="3"/><ellipse cx="90" cy="48" rx="58" ry="15" fill="#fbe9bd"/></svg></div>
    <div class="say" style="left:290px;top:210px;width:450px;text-align:center">${zh('請輸入你的名字')}<br>
      <input id="nm" style="font-size:36px;width:380px;text-align:center;border:3px solid #7fd0f0;border-radius:16px;padding:6px" maxlength="8" autocomplete="off"></div>`);
  sc.querySelectorAll('.wiggle').forEach(w => { w.onclick = () => shy(w); });
  put(sc, btn('開始', 400, 400, () => {
    const name = document.getElementById('nm').value.trim();
    if (!name) { SND.bad(); toast('請先輸入名字'); return; }
    loadSave(name).then(old => {
      if (old && old.corrupt) { SND.bad(); const ov = overlay('存檔讀不出來', `<div class="row">${zh('「' + name + '」的存檔讀不出來,沒有被刪掉。家長可以按住下面的按鈕 2 秒,從備份還原。')}</div><div style="text-align:center">${vaultBtn('vr', '♻️ 從備份還原')}</div>`); longPress(ov.querySelector('#vr'), () => vaultRestore(name)); return; }
      if (old) { S = old; BK.base = old.t || 0; home(true); } else pick(name);
    });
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
    c.innerHTML = `<div class="wiggle" style="margin-top:20px">${eelSVG(k, null, 170)}</div><div style="white-space:nowrap;font-size:22px;letter-spacing:0">${zh(k === 'a' ? '橘白條紋鰻' : '白底黑斑鰻')}</div>`;
    c.onclick = async () => {
      const nm = (typeof askText === 'function' ? await askText('幫牠取個名字吧!', n) : prompt('幫牠取個名字吧!', n)) || n;   // 遊戲裡的輸入框(kidui.js),有注音
      const other = k === 'a' ? '白白' : '橘橘';
      S = migrateSave({ name, active: k, eels: { a: mkEel(k === 'a' ? nm : other), b: mkEel(k === 'b' ? nm : other) }, ver: SAVE_VER, t: Date.now() });
      SND.eel(); save(); home(true);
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
    ['🏡 我的家', () => myHome(), ''], ['🏘️ 小鎮', () => town(), ''], ['🎮 遊戲廳', miniGames, ''],
    ['🧳 去旅行', map, 'go']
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
  const tick = () => { const c = document.getElementById('clk'); if (c) c.innerHTML = clockHTML(); };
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
// 彩帶:conf 是蓋滿畫面、不擋點擊的容器
function confetti(conf, n = 60) {
  const EM = ['✨', '⭐', '💖', '🌸', '✨', '🌸'];   // B 風格小貼紙(fxHTML)
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span'); s.className = 'cf'; s.innerHTML = fxHTML(rand(EM));
    s.style.cssText = `left:${Math.random() * 100}%;font-size:${24 + Math.random() * 30}px;animation-duration:${2.5 + Math.random() * 3}s;animation-delay:${Math.random() * 2.5}s`;
    conf.appendChild(s);
  }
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
    }).join('') || `<div>${zh(S.recipes.length ? '這裡沒有食譜喔,換個篩選或搜尋看看!' : '還沒有食譜,去旅行就會得到!')}</div>`;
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
  const o = overlay('技能', `<div class="row" style="background:#fff7d6">${zh(e.name)} ${zh('等級')} ${lv(e)}　⭐ ${zh('技能點數')} ${pts}</div>${rows}<div style="font-size:20px;margin-top:8px">${zh('鰻每升一級,就得到一點技能點數!去旅行過關,就能讓鰻升級。')}</div>`);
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
const GAME_LINE = {
  diff: '這一關是生態觀察家:找不同、找出不屬於這裡的東西、比一比長得很像的動物!', quiz: '這一關是知識問答:我出五個問題考考你!',
  bridge: '這一關是虎頭蜂來了:用手指畫線保護小鰻,不要被虎頭蜂叮到!', ferry: '這一關是動物過河:小鰻划船,把動物都載到對岸,不要讓會吃對方的動物單獨在一起!',
  maze: '這一關是動物回家:先選對家,再一步一步帶動物走回去!', stars: '這一關是海龜吃什麼:幫海龜找到真正的食物,不要誤吃垃圾,還要記得換氣!'
};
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
/** 過關結算:只改存檔(食材、配件、食譜、錢、經驗、鰻、紀念章),不畫畫面。
 * @returns {{got: string[], notes: string[]}} got:拿到的東西;notes:要特別標出來的訊息(紀念章、升級) */
function rewardSettle(loc, first, ex) {
  const got = [], taken = {};
  const stars = ex.J ? ex.J.s : 1;
  if (ex.J) got.push(starTxt(stars) + ' ' + stars + ' 顆星');
  const nLoot = 1 + stars + (BONUS.n || 0); BONUS.n = 0;      // 星越多食材越多
  for (let i = 0; i < nLoot; i++) { const it = pickLoot(loc, taken); taken[it] = (taken[it] || 0) + 1; invAdd(it); got.push('🥕' + it); }
  (ex.items || []).forEach(it => { invAdd(it); got.push('🌟' + it); });
  if (ex.outfit) { const o2 = OUTFIT_NAMES.filter(x => !S.outfits.includes(x)); if (o2.length) { const x = rand(o2); S.outfits.push(x); got.push('👕限定配件:' + x); } }
  const un = loc.recipes.filter(r => !S.recipes.includes(r));
  if (un.length && (first || Math.random() < .5)) { S.recipes.push(un[0]); (S.recipeSrc = S.recipeSrc || {})[un[0]] = loc.n; got.push('📜食譜:' + RECIPES[un[0]].n); }
  if (first && typeof COLD !== 'undefined' && COLD.has(loc.id)) { const wp = grantPattern(); if (wp) got.push('🧶編織圖樣:' + wp.n); }   // 寒冷地區第一次過關:給一張毛線編織圖樣
  const ou = OUTFIT_NAMES.filter(x => !S.outfits.includes(x));
  if (ou.length && Math.random() < .65) { const x = rand(ou); S.outfits.push(x); got.push('👕' + x); }
  // 錢:台灣景點給台幣、日本景點給日圓;第一次拿到的星星另外加
  const jp = isJapanLoc(loc), cur = jp ? 'jpy' : 'twd', pay = (jp ? 100 : 20) + (ex.newStars || 0) * (jp ? 50 : 10);
  const net = earn(pay, cur, '過關獎勵'); got.push('💰' + money(pay, cur) + (net < pay ? '(先還銀行 ' + (pay - net) + ' 元)' : ''));
  // 經驗:第一次通過這個景點的這個遊戲,加上第一次拿到的每一顆星;重複玩不給
  const x1 = ex.firstClear ? xpOnce('adv:' + loc.id + ':' + ex.g, XP_VAL.advFirst + (ex.more ? 2 : 0), 'adv') : { got: 0, ups: [] };
  const x2 = ex.newStars ? gainXP(ex.newStars * XP_VAL.star, 'star') : { got: 0, ups: [] };
  const xp = x1.got + x2.got, ups = [];
  if (xp) got.push('✨經驗 +' + xp); else if (xpLeft() === 0) ups.push(XP_TIRED);
  Object.values(S.eels).forEach(e => {
    if (ex.love) e.love += ex.love;
    STATS.forEach(([k]) => { if (k !== 'mood') add(e, k, -(5 + Math.floor(Math.random() * 8))); });
    add(e, 'mood', 12);
  });
  x1.ups.concat(x2.ups).forEach(n => {
    ups.push('升到' + n + '級了!得到:' + lvUnlockText(n).join('、'));
    const nr = Object.keys(RECIPES).filter(r => !S.recipes.includes(r)); if (nr.length) { const r = rand(nr); S.recipes.push(r); (S.recipeSrc = S.recipeSrc || {})[r] = '升級獎勵'; ups.push('學會做' + RECIPES[r].n + '!'); }
  });
  const stampMsg = stampTry(loc);
  save();
  return { got, notes: [stampMsg, ...ups].filter(Boolean) };
}
function reward(loc, first, ex = {}) {
  const { got, notes } = rewardSettle(loc, first, ex);
  overlay('過關了!🎉', got.map(g => `<div class="row">${zh(g)}</div>`).join('') + notes.map(g => `<div class="row" style="background:#fff0b3">${zh(g)}</div>`).join(''), () => meet(loc));
  SND.ok(); say('過關了!' + got.join(','));
}
function meet(loc) {
  if (ADV.rare) { const rf = ADV.rare; ADV.rare = null; rareShow(rf, () => { metAt(rf, loc); save(); meet(loc); }); return; }
  const nf = loc.friends.filter(f => !S.friends.includes(f));
  if (!nf.length) {
    // 沒有新朋友時:有時候先遇到老朋友(advmeet.js);還有沒拿到的明信片就送一張(tripdir.js)
    reunionOr(loc, () => {
      nextCardLoc(loc) ? giveCard(loc, () => home()) : home();
    });
    return;
  }
  befriend(loc, meetPick(loc, nf), () => home());   // 一次通關只認識一位新朋友
}
/** 認識一位新朋友:自我介紹 → 上色變貼紙 → 明信片。過關(meet)和旅行導演(tripdir.js)共用 */
function befriend(loc, f, next) {
  const F = FRIENDS[f];
  if (BG_ART['loc_' + loc.id]) FRIEND_BG[f] = 'loc_' + loc.id;   // 明信片用「在這個景點遇到」的風景(同一位朋友可以出現在好幾個景點)
  dialog([[F.e, F.n, F.line, F.snd], [F.e, F.n, INTRO[f], null]], () => stickerColor(f, () => postcard(f, () => {
    if (!S.friends.includes(f)) { S.friends.push(f); xpOnce('friend:' + f, XP_VAL.friend, 'friend'); } Object.values(S.eels).forEach(e => e.love += 3); metAt(f, loc); save();
    toast('和' + F.n + '成為朋友了!'); setTimeout(next, 1200);
  })));
}

/* ===== 小遊戲 ===== */
const GAMES = {};


start();
