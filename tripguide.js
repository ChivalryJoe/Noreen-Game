'use strict';
/* ===== 旅行去!:導遊團和過夜的晚上 =====
   規格 docs/trip-spec.md 第 3 節最後的「晚上」、第 5 節。
   ① 導遊團:8 位導遊,每位有幾條路線,tourList 挑離家最近、時間排得完的那一條。團費是 tripfare.js 的 TOUR_FEE。
   ② 導遊說的話取自 triptext.js 的知識和 history.js 的 HISTORY,都查證過(出處 docs/trip-sources.md),不在這裡另外寫知識。
   ③ 晚上:逛夜市、賞螢、看星星、找夜行動物,或直接睡。
   存檔 S.guide = { 導遊: 走完幾次 };小紀念是 S.home.gift['gu_導遊'],放進佈置由 tripdiary.js 做。 */

/* ---------- 導遊:t 團名,d 天數,s 介紹,hi 第一站的招呼,r 路線(夜市團每天最後一站是夜市) ---------- */
const GU = {
  mochi: { t: '老街團', d: 1, s: '麻糬是一隻麻雀,帶你逛老街,聽以前的故事。', hi: '啾啾!跟我一起逛老街吧。', r: ['sanxia yingge daxi', 'pingxi jiufen', 'neiwan beipu nanzhuang', 'lukang xiluo beigang', 'chikan anping', 'qishan meinong', 'ncfta luodong'] },
  dot: { t: '海邊團', d: 1, s: '點點是一隻三點蟹,背上有三個紅點,帶你去海邊和漁港。', hi: '喀喀喀!跟我去看海吧。', r: ['wharf bali', 'heping keelung fulong', 'nanliao coast17', 'gaomei wanggong', 'dongshi budai', 'cijin pier2', 'qixingtan qingshui', 'sanxiantai dulan'] },
  biscuit: { t: '博物館團', d: 1, s: '餅乾是六角恐龍,老家在墨西哥,不是台灣的野生動物。牠帶你去看博物館和水族館。', hi: '慢慢看,不用急。', r: ['npm yingge', 'chaojing npm', 'ncfta chaojing', 'fanshed chimei', 'chimei anping', 'nmmba hengchun'] },
  egret: { t: '濕地團', d: 2, s: '白鷺鷥帶你去濕地和水邊,看看誰住在那裡。', hi: '腳步放輕一點,小動物才不會嚇到。', r: ['mangrove bali coast17 gaomei', 'gaomei wanggong dongshi budai', 'budai dongshi qigu sicao', 'liyu guangfu chishang'] },
  gull: { t: '海岸團', d: 3, s: '海鷗帶你沿著海岸走,看不一樣的石頭和海。', hi: '嘎嘎!跟著海風出發。', r: ['yehliu heping chaojing fulong suao', 'qingshui qixingtan sanxiantai dulan taimali', 'cijin nmmba kenting eluanbi', 'mazu penghubridge xitai jibei'] },
  dogTaiwan: { t: '夜市團', d: 2, s: '台灣土狗帶你白天到處走走,晚上逛夜市。', hi: '汪!我聞到好吃的味道了。', r: ['longshan shilin heping keelung', 'opera fengchia hinoki chiayi', 'jiaoxi luodong chaojing keelung'] },
  bulbul: { t: '公園團', d: 1, s: '白頭翁帶你去公園、湖邊和山邊散步。', hi: '早安!我們去散步吧。', r: ['yangming beitou', 'longtan shimen', 'baguashan fanshed', 'lantan hinoki', 'lotus shoushan', 'heping yehliu', 'liyu qixingtan', 'chishang guangfu', 'jiaoxi ncfta'] },
  jpCrow: { t: '日本城市團', d: 1, s: '大嘴烏鴉很聰明,帶你認識日本的城市。', hi: '嘎!城市的路,我最熟了。', r: ['asakusa tsukiji ueno', 'osaka kaiyukan kobe', 'fushimi arashiyama nara', 'sapporo otaru', 'nagoya ise', 'fukuoka yoshinogari', 'hiroshima okayama', 'shuri churaumi', 'sendai hiraizumi'] }
};
Object.values(GU).forEach(G => { G.r = G.r.map(x => x.split(' ')); });
/* 導遊在這一站說的知識:triptext.js 的 TT_Q[景點] 第幾題的解說;'|' 前面是要先說的半句,不然聽不出在講什麼。沒列的用 HISTORY */
const GU_SAY = {
  sanxia: '三峽的藍染是這樣做的:|2', yingge: '陶器為什麼亮亮的?|0', daxi: 3, pingxi: '天燈為什麼會飛?|0', jiufen: 1, neiwan: 3, beipu: '北埔的東方美人茶為什麼那麼香?|2', nanzhuang: 3, lukang: 3, beigang: 4, chikan: 3, anping: 4, luodong: 1,
  wharf: '看,那是情人橋。|0', bali: 4, keelung: 1, fulong: 3, nanliao: 4, gaomei: 4, dongshi: 4, cijin: 1, pier2: 1, qixingtan: 2, qingshui: 1, sanxiantai: 1, npm: '翠玉白菜是這樣做的:|0', nmmba: 1, yangming: 3, beitou: 0, shimen: 1, baguashan: 3, lotus: 2, shoushan: 2, yehliu: 3,
  liyu: 0, chishang: 2, jiaoxi: 0, mangrove: 4, qigu: 5, sicao: 4, longshan: 2, shilin: 0, fengchia: 4, chiayi: 0, suao: 3, kenting: 5, eluanbi: 2, mazu: 4, penghubridge: 4, jibei: '吉貝的沙子是這樣來的:|0',
  asakusa: '大燈籠的|0', tsukiji: 1, osaka: 3, kobe: '神戶牛很有名。|5', fushimi: 1, arashiyama: 5, nara: 2, sapporo: 2, otaru: 3, nagoya: 1, fukuoka: 4, hiroshima: 4, okayama: '後樂園|2', churaumi: 1, sendai: 3
};
const guName = g => FRIENDS[g].n, guOf = id => Object.keys(GU).find(g => GU[g].r.some(r => r.includes(id)));
/** 在這個景點可以說的一件事;不在路線上的景點是 '' */
function guKnow(loc) {
  if (!guOf(loc.id)) return ''; const v = GU_SAY[loc.id]; if (v == null) return HISTORY[loc.id] || '';
  const a = String(v).split('|'), q = TT_Q[loc.id][+a.pop()]; return (a[0] || '') + q[6];
}

/* ---------- 排團 ---------- */
/** 這條路線 d 天走不走得完;要坐飛機、離島船的至少 3 天,團費才合理 */
function guFits(ids, d) {
  const q = trQuote(trMake({ ids, days: d, way: {}, stays: {}, back: 'save', twd: 0, tour: { g: '', days: d, fee: 1, c: 'twd' } }));
  return !q.late.length && q.last === d && q.days === d && !q.legs.some(l => l.night.length || (d < 3 && l.w.seg.some(s => s.pre)));
}
const guTour = (g, ids, d, c) => ({ g, n: guName(g) + GU[g].t, days: d, ids: ids.slice(), fee: gm(c === 'jpy' ? TOUR_FEE.jp : TOUR_FEE[d]), c, d: GU[g].s });
/** 可以跟的團 → [{ g 導遊, n 團名, days, ids, fee 遊戲的錢, c, d 介紹 }]
 * 台灣:7 位導遊各一團,從家出發。o.jp:人在日本時的城市一日團,從現在的地方出發、今天走得完、沒去過的至少 2 站 */
function tourList(o = {}) {
  if (o.jp) {
    const t = S.trip, here = o.here || (t && trPt(t.at)); if (!here || !isJapanLoc(here)) return [];
    const been = t ? t.stops.filter(s => s.in).map(s => s.id) : [], out = [];
    for (const r of GU.jpCrow.r) {
      const ids = r.filter(id => !been.includes(id)); let cur = here, min = t ? trNow() : TR_AM, bad = ids.length < 2; const km = bad ? 0 : tfKm(here, locBy(ids[0]));
      if (!bad) for (const id of ids) { const l = locBy(id), w = trWay(cur, l, 'save'); if (w.seg.some(s => s.pre) || trLong(w)) { bad = 1; break; } min += trMins(w) + stayMin(l); cur = l; }
      if (!bad && min <= TR_PM) out.push([km, ids]);
    }
    return out.sort((a, b) => a[0] - b[0]).slice(0, 2).map(x => guTour('jpCrow', x[1], 1, 'jpy'));
  }
  const H = homeArea(); if (!H) return [];
  return Object.keys(GU).filter(g => g !== 'jpCrow').map(g => {
    const R = GU[g].r.slice().sort((a, b) => tfKm(H, locBy(a[0])) - tfKm(H, locBy(b[0])));
    for (let d = GU[g].d; d <= 3; d++) { const ids = R.find(r => guFits(r, d)); if (ids) return guTour(g, ids, d, 'twd'); }
    return null;
  }).filter(Boolean);
}

/* ---------- 導遊說的話 ---------- */
/** 跟團時,每一站說一句那裡的事;沒跟團、不是團裡的站是 '' */
function guideNote(loc) {
  const t = S.trip, T = t && t.tour, L = T ? t.stops.filter(s => s.tr) : [], i = L.findIndex(s => s.id === loc.id), k = i < 0 ? '' : guKnow(loc);
  return k && `${guName(T.g)}說:「${i ? '' : GU[T.g].hi}${k}」`;
}
/** 沒跟團時,導遊偶爾帶團路過說一句:最多一趟一次,不連續兩趟 */
function guidePass(loc) {
  const t = S.trip, old = (S.trips || [])[(S.trips || []).length - 1]; if (!t || t.tour || t.gp || (old && old.gp)) return '';
  const k = guKnow(loc); if (!k || Math.random() >= .35) return '';
  t.gp = 1; save(); return `${guName(guOf(loc.id))}帶著旅行團走過去,跟大家說:「${k}」`;
}
/** 旅行結束時算一次(diaryMake 呼叫):整團走完就記一次、送小紀念,第 3 次變成朋友 → { g, n 第幾次, gift, pal } 或 null */
function guDone(t) {
  const T = t.tour, L = T ? t.stops.filter(s => s.tr) : []; if (!L.length || !L.every(s => s.in)) return null;
  const g = T.g, G = S.guide = S.guide || {}, n = G[g] = (G[g] || 0) + 1, H = homeData(), gift = !(H.gift = H.gift || {})['gu_' + g], pal = n >= 3 && !S.friends.includes(g);
  H.gift['gu_' + g] = 1; if (pal) { S.friends.push(g); xpOnce('friend:' + g, XP_VAL.friend, 'friend'); }
  return { g, n, gift: gift ? 1 : 0, pal: pal ? 1 : 0 };
}

/* ==================== 晚上 ==================== */
const GU_NM = 'shilin keelung fengchia chiayi luodong fukuoka'.split(' ');      // 真的有夜市(福岡是屋台)
/* 賞螢:景點 → 月份(真實日期)。內灣、鯉魚潭看 docs/trip-sources.md,關子嶺、奮起湖(冬天的螢火蟲)看 advfit.js、advmeet.js;
   日月潭 https://www.cna.com.tw/news/ahel/202503260135.aspx 古坑 https://news.ltn.com.tw/news/local/paper/1278664 南庄 https://news.ltn.com.tw/news/life/breakingnews/3918526(使用者 2026-12-26 確認 4~5 月) */
const GU_GLOW = { neiwan: [4, 5], liyu: [4, 5], guanziling: [4, 5], gukeng: [4, 5], sunmoonlake: [4, 5], nanzhuang: [4, 5], fenqihu: [11, 12] };
/* 四季的星星:照順序連起來。p 是位置,x 是最後再補的線 https://starwalk.space/zh-Hant/news/constellations-northern-hemisphere */
const GU_STAR = [
  { n: '北斗七星', p: [[200, 200], [310, 150], [410, 170], [530, 190], [560, 290], [690, 260], [700, 150]], x: [[6, 3]], k: '北斗七星像一支大湯匙。把湯匙前面兩顆星連起來,再往前延長五倍,就會找到北極星。' },
  { n: '夏季大三角', p: [[610, 90], [350, 117], [592, 455]], x: [[2, 0]], k: '這三顆星是織女星、天津四和[ㄏㄢˋ]牛郎星。連起來就是夏季大三角。' },
  { n: '秋季四邊形', p: [[330, 130], [630, 120], [640, 400], [340, 410]], x: [[3, 0]], k: '秋天的晚上,四顆星連成一個大四方形。找到它,就能找到飛馬座。' },
  { n: '獵戶座', p: [[380, 110], [565, 130], [545, 255], [475, 280], [405, 305], [410, 460], [600, 440]], x: [[4, 0], [6, 2]], k: '獵戶座像一位獵人。中間排成一直線的三顆星,是他的腰帶。' }
];
/** 今晚可以做的事 → [{ k:'market'|'glow'|'star'|'night', l 景點, f 朋友 }];p 是過夜的地方 */
function nightList(p) {
  const near = km => LOCS.filter(l => gOf2(l) === gOf2(p) && tfKm(p, l) <= km).sort((a, b) => tfKm(p, a) - tfKm(p, b)), mo = +gDay().slice(5, 7), o = [];
  const nm = near(8).find(l => GU_NM.includes(l.id)), gl = near(12).find(l => (GU_GLOW[l.id] || []).includes(mo)), an = near(25).flatMap(l => l.friends.filter(f => MEET_NIGHT.has(f)).map(f => ({ l, f }))), nw = an.find(x => !S.friends.includes(x.f) && !dirShy(x.l, x.f)) || an.find(x => S.friends.includes(x.f));
  if (nm) o.push({ k: 'market', l: nm }); if (gl) o.push({ k: 'glow', l: gl, f: 'firefly' }); o.push({ k: 'star', l: p.id ? p : locBy(p.ids[0]) }); if (nw) o.push({ k: 'night', l: nw.l, f: nw.f });
  return o;
}
/** 過夜的晚上:選一件事或直接睡。做完或跳過都只呼叫一次 cb() */
function nightDo(cb) {
  let z = 0; const end = () => { if (!z++) cb(); }; if (!S.trip) return end();
  const L = nightList(trPt(S.trip.at)), T = { market: ['🏮', x => '逛' + x.l.n, '看看攤子上有什麼好吃的'], glow: ['✨', () => '看螢火蟲', '關掉手電筒,安靜等'], star: ['🔭', () => '看星星', '把星星連起來'], night: ['🔦', () => '找夜行動物', '用手電筒找找看'] };
  const menu = () => {
    const sc = trPage('🌙 晚上想做什麼?', '<div class="tr-cards gu-c"></div><div class="tr-foot2"></div>', null), g = sc.querySelector('.tr-cards');
    L.forEach(x => { const [e, n, s] = T[x.k], b = trCard(`<span class="tr-pic">${e}</span><b>${zh(n(x))}</b><small>${zh(s)}</small>`, () => run(x)); b.dataset.k = x.k; g.appendChild(b); });
    sc.querySelector('.tr-foot2').appendChild(trB('😴 直接睡覺', end, 'big go')); say('晚上想做什麼?', 'guide');
  };
  const run = x => {
    if (x.k === 'market') return guMarket(x.l, menu, end); if (x.k === 'star') guSky(x.l, end);
    else MEET_ACT[x.k === 'glow' ? 'quiet' : 'night'](x.l, x.f, () => { if (!S.friends.includes(x.f) && !dirShy(x.l, x.f)) return befriend(x.l, x.f, end); if (S.friends.includes(x.f)) metAt(x.f, x.l); save(); end(); });
    stage.querySelector('.bk').onclick = menu;      // 現有的活動畫面按返回會去景點頁,在這裡要回到選單
  };
  menu();
}
/** 逛夜市:買小吃,吃過就有食譜;也可以只看看 */
function guMarket(loc, back, end) {
  const c = locCur(loc), sc = trPage('🏮 ' + loc.n, `<div class="tr-tip">${zh(HISTORY[loc.id] || '')}</div><div class="tr-cards gu-c"></div><div class="tr-foot2"></div>`, back), g = sc.querySelector('.tr-cards');
  loc.recipes.filter(r => RECIPES[r]).forEach(r => { const n = RECIPES[r].n, p = foodPrice(r, loc), b = trCard(`<span class="tr-pic">${ico(n)}</span><b>${zh(n)}</b><em>${zh(gmTxt(p, c))}</em>`, () => shBuy({ k: 'food', n: p, c, x: n, label: n }, () => shEat(r, loc))); b.dataset.r = r; g.appendChild(b); });
  sc.querySelector('.tr-foot2').appendChild(trB('😴 逛好了,去睡覺', end, 'big go')); say('想吃什麼?只看看也可以。', 'guide');
}
/** 看星星:照順序點,把這一季的星星連起來 */
function guSky(loc, end) {
  const A = GU_STAR[seasonNow().i], D = dirScene(loc, '🔭 找到' + A.n, 0, 1), at = i => A.p[i]; let i = 0;
  let h = ''; for (let j = 0; j < 70; j++) h += `<circle cx="${j * 137 % 950 + 5}" cy="${j * j * 53 % 540 + 10}" r="${1 + j % 3 * .6}" fill="#fff" opacity="${.35 + j % 4 * .12}"/>`;
  const sv = D.add(`<svg width="960" height="560" viewBox="0 0 960 560">${h}<g stroke="#ffe9a0" stroke-width="4" stroke-linecap="round"></g></svg>`, 0, 0), ln = sv.querySelector('g'); sv.style.pointerEvents = 'none';
  const line = (a, b) => { ln.innerHTML += `<line x1="${at(a)[0]}" y1="${at(a)[1]}" x2="${at(b)[0]}" y2="${at(b)[1]}"/>`; };
  D.tell('從一閃一閃的那顆星開始,照順序點,把星星連起來。');
  const E = A.p.map(([x, y], j) => { const e = D.add('<b>★</b>', x - 32, y - 32, 'tap gu-st'); e.dataset.i = j; e.onclick = () => {
    if (i >= A.p.length) return; if (j !== i) { if (j > i) { SND.soft(); D.tell('先點一閃一閃的那顆星。'); } return; }
    SND.pop(); e.className = 'dit tap gu-st on'; if (i) line(i - 1, i); i++; if (E[i]) return E[i].classList.add('nx');
    A.x.forEach(([a, b]) => line(a, b)); SND.ok(); D.tell(A.k); dirOpts(D, [['ok', zh('晚安,去睡覺')]], end);
  }; return e; }); E[0].classList.add('nx');
}
