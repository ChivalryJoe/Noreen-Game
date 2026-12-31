'use strict';
/* ===== 旅行去!:日記、我的評分、旅行護照、存成圖片 =====
   規格 docs/trip-spec.md 第 6、7 節。
   S.trips = [{ id, d0, d1, days, route:[景點], met:[朋友], cards:[明信片代號], ate:[名字], buy:[名字], plant:[朋友], plan:{twd,jpy}, spent:{ 種類:[元,円] }, add:{ wallet|bank:[元,円] },
     fam:[{k,n,free}], bank, want:[{x,n,c,need}], fx 那天的匯率(有用日圓才記), tour:{g,n,gift,pal}|null, gp 導遊路過過, star:{ 景點:[星,[短評編號]] }, mood, fav, txt 整趟的感想, say:{ 景點:感想 }, stk }]
     舊的在前面;超過 40 趟,更早的只留 id、d0、d1、route 和她寫的感想(txt、say),感想永遠不刪。
   S.rate = { 景點:{ n 次數, sum 總分, tag:{ 短評編號:次數 } } },和日記分開記,日記刪短了評分還在。
   紀念章記在現有的 S.stamps;集滿一區的佈置是 S.home.gift['pp_區名']。 */
const DY_KEEP = 40, SAY_MAX = 100, TXT_MAX = 500, DY_TAG = ['風景漂亮', '好玩', '東西好吃', '學到新知識', '想再來', '有點遠', '有點貴'], DY_MOOD = [['😆', '超開心'], ['😊', '開心'], ['🙂', '很平靜'], ['🥱', '有點累'], ['😢', '有點難過']];
const DY_CAT = { car: '交通', bed: '住宿', gate: '門票', food: '美食', buy: '飾品和紀念品', plant: '種子和盆栽', tour: '團費', other: '其他' }, DY_LOG = { wear: 'buy', souv: 'buy', seed: 'plant', pot: 'plant' };
const DY_AID = { back: '回家的車錢', bed: '臨時住一晚', abroad: '從國外回家' };
/** 小朋友打的字放進畫面以前都要先過這裡 */
const dyEsc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const dyPage = id => (S.trips || []).find(p => p.id === id), dyFull = p => !!(p && p.star);
const dyDay = k => `${+k.slice(0, 4)}年${+k.slice(5, 7)}月${+k.slice(8, 10)}日`, dyNames = ids => ids.map(i => locBy(i)).filter(Boolean).map(l => l.n);
/** [元, 円] 或 { twd, jpy } 換成大約多少元;p 是那一頁(用那天的匯率) */
const dyTwd = (v, p) => { const [a, b] = Array.isArray(v) ? v : [(v || {}).twd || 0, (v || {}).jpy || 0]; return a + (b ? b / ((p && p.fx) || fxRate()) : 0); };
const dyFmt = v => trFmt(Array.isArray(v) ? { twd: v[0], jpy: v[1] } : v);
const dySpent = p => Object.values(p.spent).reduce((a, v) => [a[0] + v[0], a[1] + v[1]], [0, 0]);

/* ==================== 規則 ==================== */
/** 旅行結束:把 S.trip 變成一頁日記,放進 S.trips 並回傳;一站都沒去就不寫(null) */
function diaryMake(t) {
  const old = dyPage(t.id); if (old) return old; const route = [...new Set(t.stops.filter(s => s.in).map(s => s.id))]; if (!route.length) return null;
  const log = t.log || [], names = ks => [...new Set(log.filter(x => ks.includes(x.k) && x.n >= 0 && x.x).map(x => x.x))], sum = (o, k, n, c) => { const v = o[k] = o[k] || [0, 0]; v[c === 'jpy' ? 1 : 0] += n; }, spent = {}, add = {}, snap = t.snap || { f: S.friends.length, c: Object.keys(S.cards) }, help = t.help || [], had = new Set(snap.c);
  log.forEach(x => sum(spent, DY_LOG[x.k] || x.k, x.n, x.c)); (t.add || []).forEach(x => sum(add, x.src, x.n, x.c));
  const p = { id: t.id, d0: t.d0, d1: gDay(), days: t.day, route, met: [...new Set([...S.friends.slice(snap.f), ...(t.met || [])])], cards: Object.keys(S.cards).filter(k => !had.has(k)), ate: names(['food']), buy: names(['wear', 'souv', 'seed', 'pot']), plant: [...new Set(t.plant || [])],
    plan: { twd: t.plan.twd || 0, jpy: t.plan.jpy || 0 }, spent, add, fam: help.filter(h => h.k !== 'bank').map(h => ({ k: h.k, n: h.n, free: h.free ? 1 : 0 })), bank: help.filter(h => h.k === 'bank').reduce((n, h) => n + h.n, 0),
    want: log.filter(x => x.need != null).map(x => ({ x: x.x, n: x.n, c: x.c, need: x.need })), tour: t.tour ? guDone(t) || { g: t.tour.g } : null, gp: t.gp ? 1 : 0, star: {}, mood: null, fav: null, txt: '', stk: [] };
  if ([p.plan.jpy, ...Object.values(spent).map(v => v[1])].some(Boolean)) p.fx = fxRate();
  const L = S.trips = S.trips || []; L.push(p); for (let i = 0; i < L.length - DY_KEEP; i++) if (dyFull(L[i])) { const { id, d0, d1, route, txt, say } = L[i]; L[i] = Object.assign({ id, d0, d1, route }, txt && { txt }, say && { say }); }
  save(); return p;
}
/** 感想:k 是景點 id,'' 是整趟的。讀 / 寫(超過字數的切掉,寫空的就是刪掉);沒有這一頁、沒去過就 false */
const dySay = (p, k) => (k ? (p.say || {})[k] : p.txt) || '', dyWrote = p => !!p.txt || Object.keys(p.say || {}).length > 0;
function dySaySet(id, k, t) {
  const p = dyPage(id); if (!p || (k && !p.route.includes(k))) return false; t = [...String(t)].slice(0, k ? SAY_MAX : TXT_MAX).join('').trim();
  if (!k) p.txt = t; else { const s = p.say = p.say || {}; if (t) s[k] = t; else delete s[k]; if (!Object.keys(s).length) delete p.say; } save(); return true;
}
/** 給這一站 n 顆星(0 = 清掉)和短評編號(最多 3 個);改分數會先扣掉舊的。日記太舊、沒去過就 false */
function rateSet(tid, id, n, tags) {
  const p = dyPage(tid); n = Math.round(n); if (!dyFull(p) || !p.route.includes(id) || !(n >= 0 && n <= 5)) return false;
  const R = S.rate = S.rate || {}, r = R[id] = R[id] || { n: 0, sum: 0, tag: {} }, old = p.star[id], g = [...new Set(tags || (old ? old[1] : []))].filter(i => DY_TAG[i]).slice(0, 3); r.tag = r.tag || {};
  if (old) { r.n--; r.sum -= old[0]; old[1].forEach(i => { if (!--r.tag[i]) delete r.tag[i]; }); }
  if (n) { r.n++; r.sum += n; g.forEach(i => { r.tag[i] = (r.tag[i] || 0) + 1; }); p.star[id] = [n, g]; } else delete p.star[id];
  if (!r.n) delete R[id]; save(); return true;
}
const dyAvg = (sum, n) => Math.round(sum / n * 10) / 10;
/** 我的評分 → { avg 平均(小數 1 位), n 次數 } 或 null */
function rateOf(id) { const r = (S.rate || {})[id]; return r && r.n > 0 ? { avg: dyAvg(r.sum, r.n), n: r.n } : null; }
/** 「我的評分 ★ 4.5(2 次)」,沒評過是 '' */
function rateTxt(id) { const r = rateOf(id); return r ? `我的評分 ★ ${r.avg.toFixed(1)}(${r.n} 次)` : ''; }
/** 整趟的平均;沒評是 0 */
const dyTrip = p => { const v = Object.values(p.star).map(x => x[0]); return v.length ? dyAvg(v.reduce((a, b) => a + b, 0), v.length) : 0; };
/** 最喜歡的一站:自己選的;沒選時,最高分只有一站就先幫忙選 */
function dyFav(p) { if (p.fav) return p.fav; const m = Math.max(0, ...Object.values(p.star).map(x => x[0])), t = Object.keys(p.star).filter(i => p.star[i][0] === m); return t.length === 1 ? t[0] : null; }

/** 這一趟第一次拿到的景點成就 → [景點 id]。只有 S.feat 記得日期;同一天兩趟都去過就算比較早的那趟 */
const dyFeats = p => p.route.filter(id => FEATS[id] && (S.trips || []).find(q => q.route.includes(id) && (S.feat || {})[id] >= q.d0 && S.feat[id] <= q.d1) === p);

/* ---------- 護照 ---------- */
const PP_TW = '基隆市 台北市 新北市 桃園市 新竹市 新竹縣 苗栗縣 台中市 彰化縣 南投縣 雲林縣 嘉義市 嘉義縣 台南市 高雄市 屏東縣 宜蘭縣 花蓮縣 台東縣 澎湖縣 金門縣 連江縣'.split(' ');
const PP_JP = { 北海道: '北海道', 東北地方: '青森縣 岩手縣 宮城縣 秋田縣 山形縣 福島縣', 關東地方: '茨城縣 栃木縣 群馬縣 埼玉縣 千葉縣 東京都 神奈川縣', 中部地方: '新潟縣 富山縣 石川縣 福井縣 山梨縣 長野縣 岐阜縣 靜岡縣 愛知縣', 近畿地方: '三重縣 滋賀縣 京都府 大阪府 兵庫縣 奈良縣 和歌山縣', 中國地方: '鳥取縣 島根縣 岡山縣 廣島縣 山口縣', 四國地方: '德島縣 香川縣 愛媛縣 高知縣', 九州地方: '福岡縣 佐賀縣 長崎縣 熊本縣 大分縣 宮崎縣 鹿兒島縣', 沖繩: '沖繩縣' };
let PP_L = null;
/** 護照的每一區 → [{ n 區名, jp, ls:[景點] }] */
const ppAreas = () => PP_L = PP_L || [...PP_TW.map(n => ({ n, jp: 0, ls: LOCS.filter(l => !isJapanLoc(l) && l.cn === n) })), ...Object.keys(PP_JP).map(n => ({ n, jp: 1, ls: LOCS.filter(l => isJapanLoc(l) && PP_JP[n].split(' ').includes(l.cn)) }))];
const ppGot = A => A.ls.filter(l => S.stamps.includes(l.id)).length;
/** 蓋章,集滿一區送一個佈置(只送一次)→ { add 新蓋的景點, gift 剛集滿的區 } */
function ppStamp(ids) {
  const add = [...new Set(ids)].filter(id => locBy(id) && !S.stamps.includes(id)), H = homeData(), G = H.gift = H.gift || {}; S.stamps.push(...add);
  const gift = ppAreas().filter(A => A.ls.length && !G['pp_' + A.n] && ppGot(A) === A.ls.length); gift.forEach(A => { G['pp_' + A.n] = 1; });
  if (add.length || gift.length) save(); return { add, gift: gift.map(A => A.n) };
}
/** 抵達就蓋章 → 第一次來才 true */
function stampGo(loc) { const r = ppStamp([loc.id]); if (!r.add.length) return false; setTimeout(() => ppPop(loc, r.gift[0]), 80); return true; }
/** 舊存檔去過的景點補蓋章(可以重複呼叫)→ 補了幾個 */
function stampSync() {
  const has = o => Object.keys(o || {}).filter(k => Array.isArray(o[k]) ? o[k].length : o[k] > 0); return ppStamp([...has(S.did), ...has(S.played), ...has(S.prog)]).add.length;
}
/** 蓋章的小動畫:不擋點擊,自己消失 */
function ppPop(loc, area) {
  const e = document.createElement('div'); e.className = 'dy-pop'; e.innerHTML = `<div class="dy-seal">${locIcon(loc, 96)}</div><b>${zh('蓋章!' + loc.n)}</b>${area ? `<span>${zh(`集滿${area}了!得到「${area}紀念擺飾」`)}</span>` : ''}`; stage.appendChild(e); SND.ok(); setTimeout(() => e.remove(), area ? 4200 : 2200);
}
/** 集滿一區、跟完團得到的東西 → DECOR 的格式 */
function dyDecor() {
  const G = (S.home || {}).gift || {};
  return [...ppAreas().filter(A => G['pp_' + A.n]).map(A => ({ id: 'pp_' + A.n, ic: A.ls[0].e, n: A.n + '紀念擺飾', w: 'in', k: `集滿${A.n}的 ${A.ls.length} 個紀念章得到的。` })), ...Object.keys(GU).filter(g => G['gu_' + g]).map(g => ({ id: 'gu_' + g, ic: '🚩', n: guName(g) + '的導遊旗', w: 'in', k: `跟著${guName(g)}走完一趟${GU[g].t},得到的小旗子。` }))];
}
{ const f = placeDecor; placeDecor = function (...a) { dyDecor().forEach(d => { if (!DECOR.some(x => x.id === d.id)) DECOR.push(d); }); return f.apply(this, a); }; }

/* ==================== 路線小地圖 ==================== */
/** 只畫去過的站,從第一站開始;家在哪裡不畫。→ { f 縮放, x, y 位移, land:[路徑], pt:[[x,y]], at:[釘子挪開以後的位置] } */
function dyGeo(route, w, h, pad = 46) {
  const q = route.map(id => locBy(id)).map(l => mapProj(l.lon, l.lat)), u = mapProj(1, 0)[0] - mapProj(0, 0)[0], xs = q.map(a => a[0]), ys = q.map(a => a[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const f = Math.min((w - pad * 2) / Math.max(x1 - x0, u * .35), (h - pad * 2) / Math.max(y1 - y0, u * .35)), x = w / 2 - (x0 + x1) / 2 * f, y = h / 2 - (y0 + y1) / 2 * f, see = [-x / f, -y / f, (w - x) / f, (h - y) / f];
  const land = [...TWDATA, ...JPDATA].flatMap(c => c.r).filter(r => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < r.length; i += 2) { const [X, Y] = mapProj(r[i], r[i + 1]); a = Math.min(a, X); b = Math.min(b, Y); c = Math.max(c, X); d = Math.max(d, Y); } return a < see[2] && c > see[0] && b < see[3] && d > see[1]; }).map(r => mapPath(r, true));
  const pt = q.map(a => [a[0] * f + x, a[1] * f + y]), at = pt.map(a => a.slice()), D = 36;
  for (let k = 0; k < 60; k++) for (let i = 0; i < at.length; i++) for (let j = 0; j < i; j++) { let dx = at[i][0] - at[j][0], dy = at[i][1] - at[j][1], d = Math.hypot(dx, dy); if (d >= D) continue; if (d < .01) { dx = Math.cos(i); dy = Math.sin(i); d = 1; } const m = (D - Math.min(d, D)) / 2 + .2; dx *= m / d; dy *= m / d; at[i][0] += dx; at[i][1] += dy; at[j][0] -= dx; at[j][1] -= dy; }
  at.forEach(a => { a[0] = Math.max(20, Math.min(w - 20, a[0])); a[1] = Math.max(20, Math.min(h - 20, a[1])); });
  return { f, x, y, land, pt, at };
}
function dyMap(route, w, h) {
  const G = dyGeo(route, w, h);
  return `<svg class="dy-map" data-sa="0" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#cfe9fb"/><g transform="translate(${G.x} ${G.y}) scale(${G.f})">${G.land.map(d => `<path d="${d}" fill="#fbf3d8" stroke="#cdb98a" stroke-width="1.5" vector-effect="non-scaling-stroke"/>`).join('')}</g><polyline points="${G.pt.map(a => a.map(v => v.toFixed(1)).join()).join(' ')}" fill="none" stroke="#ff8a3d" stroke-width="4" stroke-dasharray="9 7" stroke-linecap="round"/>${G.at.map((a, i) => `<g><line x1="${G.pt[i][0]}" y1="${G.pt[i][1]}" x2="${a[0]}" y2="${a[1]}" stroke="#a2582c" stroke-width="2"/><circle cx="${a[0]}" cy="${a[1]}" r="16" fill="#ff8a3d" stroke="#fff" stroke-width="3"/><text x="${a[0]}" y="${a[1] + 7}" font-size="19" font-weight="700" text-anchor="middle" fill="#fff">${i + 1}</text></g>`).join('')}</svg>`;
}

/* ==================== 畫面 ==================== */
const dyStars = n => `<span class="dy-ss">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span>`, dySec = (t, h) => h ? `<h3 class="dy-h">${zh(t)}</h3>${h}` : '', dyPics = L => L.length ? `<div class="dy-pics">${L.join('')}</div>` : '';
const dyPic = (pic, n) => `<span class="dy-pic">${pic}<small>${zh(n)}</small></span>`, dyF = ids => dyPics(ids.filter(f => FRIENDS[f]).map(f => dyPic(face(f, 58), FRIENDS[f].n)));
/** 打開一頁日記;o.fresh 剛回家:先評分、選心情;o.back 按返回要做什麼 */
function diaryShow(id, o = {}) {
  const p = dyPage(id), back = o.back || (() => home()); if (!p) return back(); if (o.fresh && dyFull(p)) return dyRate(id, () => diaryShow(id, { back }));
  const again = () => diaryShow(id, { back }), avg = dyFull(p) && dyTrip(p), date = p.d0 === p.d1 ? dyDay(p.d0) : dyDay(p.d0) + '到' + dyDay(p.d1).replace(p.d0.slice(0, 4) === p.d1.slice(0, 4) ? /^\d+年/ : '', '');
  const sc = trPage('📖 ' + date, `<div class="dy-two"><div class="dy-l">${dyMap(p.route, 430, 400)}<div class="dy-way scroll">${zh('家')} ${p.route.map((r, i) => `→ <b class="tr-pin">${i + 1}</b>${zh(locBy(r).n)}`).join(' ')} → ${zh('家')}</div></div><div class="dy-r scroll">${dyFull(p) ? dyBody(p, avg) : `<div class="row tr-r">${zh('這是比較早的旅行,只留下日期、路線和感想。')}</div>` + dyWords(p)}</div></div><div class="tr-foot2"></div>`, back);
  const wr = dyWrote(p); sc.querySelector('.tr-foot2').append(trB(!dyFull(p) ? (wr ? '✏️ 改感想' : '✏️ 寫感想') : avg || wr ? '✏️ 改評分和感想' : '⭐ 來評分和寫感想', () => dyRate(id, again), avg || wr ? '' : 'go'));
  if (dyFull(p)) sc.querySelector('.tr-foot2').append(trB('🖼️ 存成圖片', () => diaryImg(id)));
}
/** 她寫的感想:不標注音,照她打的顯示 */
const dyWord = t => t ? `<div class="dy-say">${dyEsc(t)}</div>` : '';
const dyWords = p => (p.txt ? dySec('整趟的感想', dyWord(p.txt)) : '') + p.route.filter(r => (p.star || {})[r] || dySay(p, r)).map(r => { const s = (p.star || {})[r]; return `<div class="row dy-rw"><span>${zh(locBy(r).n)}</span>${s ? `${dyStars(s[0])}<small>${zh(s[1].map(i => DY_TAG[i]).join('、'))}</small>` : ''}${dyWord(dySay(p, r))}</div>`; }).join('');
function dyBody(p, avg) {
  const fav = dyFav(p), mood = DY_MOOD[p.mood], tot = dySpent(p), max = Math.max(1, ...Object.values(p.spent).map(v => dyTwd(v, p))), T = p.tour, row = t => `<div class="row tr-r">${zh(t)}</div>`;
  const cats = Object.keys(DY_CAT).filter(k => p.spent[k] && (p.spent[k][0] || p.spent[k][1])), top = cats.slice().sort((a, b) => dyTwd(p.spent[b], p) - dyTwd(p.spent[a], p))[0];
  return `${avg || mood || fav ? `<div class="dy-top">${avg ? `<span>${zh('我的評分')} <b>★ ${avg.toFixed(1)}</b></span>` : ''}${mood ? `<span>${mood[0]} ${zh(mood[1])}</span>` : ''}${fav ? `<span>❤️ ${zh('最喜歡' + locBy(fav).n)}</span>` : ''}</div>` : ''}
    ${dyWords(p)}
    ${T ? row(`跟著${guName(T.g)}去玩。` + (T.n ? `這是第 ${T.n} 次走完${guName(T.g)}的團。` : '') + (T.gift ? `得到「${guName(T.g)}的導遊旗」,可以放在家裡。` : '') + (T.pal ? `你們變成朋友了!` : '')) : ''}
    ${dySec('拿到的景點成就', dyFeats(p).map(id => row(`🏆 ${FEATS[id].t}(${locBy(id).n})`)).join(''))}${dySec('遇到的朋友', dyF(p.met))}${dySec('明信片', dyPics(p.cards.filter(k => S.cards[k] && S.cards[k].svg).slice(0, 12).map(k => dyPic(`<svg viewBox="0 0 600 400" width="150" height="100" class="frame" data-sa="0">${S.cards[k].svg}</svg>`, S.cards[k].t))))}
    ${dySec('植物卡', dyF(p.plant))}${dySec('吃了什麼', dyPics(p.ate.map(n => dyPic(`<i class="dy-ic">${ico(n)}</i>`, n))))}${dySec('買了什麼', p.buy.length ? row(p.buy.join('、')) : '')}
    ${dySec('預算和花費', `<div class="row tr-r tr-kv"><span>${zh('原本的預算')}</span><b>${zh(dyFmt(p.plan))}</b></div><div class="row tr-r tr-kv"><span>${zh('實際花了')}</span><b>${zh(dyFmt(tot))}</b></div>` + (cats.length ? `<div class="dy-bars">${cats.map(k => `<div><span>${zh(DY_CAT[k])}</span><u><i style="width:${Math.max(3, dyTwd(p.spent[k], p) / max * 100)}%"></i></u><b>${zh(dyFmt(p.spent[k]))}</b></div>`).join('')}</div>` + row(`${DY_CAT[top]}花最多。`) : ''))}
    ${p.add.wallet ? row(`路上從錢包多加了 ${dyFmt(p.add.wallet)}。`) : ''}${p.add.bank ? row(`路上從提款機領了 ${dyFmt(p.add.bank)}。`) : ''}
    ${p.fam.map(f => row(`${DY_AID[f.k] || '旅費'}是家人先付的,${f.n} 元${f.free ? ',不用還[ㄏㄨㄢˊ]' : ''}。`)).join('')}${p.bank ? row(`回家的車錢是跟銀行借的,${p.bank} 元。`) : ''}
    ${p.want.map(w => row(`用回家的車錢付了${w.x ? '「' + w.x + '」' : ''}${money(w.n, w.c)},我選的是「${w.need ? '需要' : '想要'}」。`)).join('')}`;
}
/** 評分、心情、最喜歡的一站、感想:點了就記,都可以不選、不寫;太舊的日記只能寫感想。top 是回來時捲到哪裡 */
function dyRate(id, next, top) {
  const p = dyPage(id), full = dyFull(p), wrote = k => { const t = dySay(p, k); return `${dyWord(t)}<button class="dy-tag" data-w="${k}">✏️ ${zh(t ? '改感想' : '寫感想')}</button>`; }, sc = trPage(full ? '⭐ 這趟好玩嗎?' : '✏️ 寫感想', `<div class="dy-rate scroll"></div><div class="tr-foot2"></div>`, null), box = sc.querySelector('.dy-rate');
  const draw = () => {
    const y = box.scrollTop, fav = full && dyFav(p), avg = full && dyTrip(p);
    box.innerHTML = p.route.map(r => { const s = (p.star || {})[r] || [0, []], l = locBy(r); return `<div class="dy-card" data-r="${r}"><div class="dy-ln">${locIcon(l, 56)}<b>${zh(l.n)}</b>${full ? `<span class="dy-5">${[1, 2, 3, 4, 5].map(n => `<button class="dy-st${n <= s[0] ? ' on' : ''}" data-n="${n}" aria-label="${n} 顆星">★</button>`).join('')}</span>` : ''}</div>${s[0] ? `<div class="dy-tags">${DY_TAG.map((t, i) => `<button class="dy-tag${s[1].includes(i) ? ' on' : ''}" data-t="${i}">${zh(t)}</button>`).join('')}</div>` : ''}${wrote(r)}</div>`; }).join('')
      + (!full ? '' : `<div class="dy-card"><div class="dy-ln"><b>${zh('整趟的心情')}</b></div><div class="dy-tags">${DY_MOOD.map((m, i) => `<button class="dy-tag${p.mood === i ? ' on' : ''}" data-m="${i}">${m[0]} ${zh(m[1])}</button>`).join('')}</div></div>`)
      + (full && p.route.length > 1 ? `<div class="dy-card"><div class="dy-ln"><b>${zh('最喜歡哪一站?')}</b></div><div class="dy-tags">${p.route.map(r => `<button class="dy-tag${fav === r ? ' on' : ''}" data-f="${r}">${zh(locBy(r).n)}</button>`).join('')}</div></div>` : '') + `<div class="dy-card"><div class="dy-ln"><b>📝 ${zh('整趟的感想')}</b></div>${wrote('')}</div>` + (avg ? `<div class="dy-top"><span>${zh('我的評分')} <b>★ ${avg.toFixed(1)}</b></span></div>` : '');
    box.scrollTop = y;
  };
  box.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; SND.pop(); const c = b.closest('.dy-card').dataset.r, D = b.dataset; if (D.w != null) return dyWrite(id, D.w, () => dyRate(id, next, box.scrollTop)); const s = p.star[c];
    if (D.n) rateSet(id, c, s && s[0] === +D.n ? 0 : +D.n); else if (D.t) { const t = +D.t, g = s[1].includes(t) ? s[1].filter(x => x !== t) : [...s[1], t]; if (g.length > 3) return toast('短評最多選 3 個。'); rateSet(id, c, s[0], g); }
    else if (D.m) p.mood = p.mood === +D.m ? null : +D.m; else p.fav = p.fav === D.f ? null : D.f; save(); draw();
  };
  sc.querySelector('.tr-foot2').append(...(full ? [trB('之後再說', next)] : []), trB('好了', next, 'go big')); draw(); if (top == null) say(full ? '這趟好玩嗎?點星星來評分,也可以寫下感想。' : '想寫什麼都可以。', 'guide'); else box.scrollTop = top;
}
/** 打字寫感想:整頁大字(iPad 鍵盤彈出來時舞台會縮小),邊打邊存 */
function dyWrite(id, k, back) {
  const p = dyPage(id), max = k ? SAY_MAX : TXT_MAX, sc = trPage('✏️ ' + (k ? locBy(k).n : '整趟') + '的感想', `<textarea class="dy-ta" lang="zh-Hant" placeholder="最開心的事、最好吃的東西、看到了什麼……想到什麼就寫什麼。"></textarea><div class="tr-foot2"><span class="dy-n"></span></div>`, back), ta = sc.querySelector('textarea'), n = sc.querySelector('.dy-n');
  if (!k) ta.classList.add('sm'); ta.value = dySay(p, k); const cnt = () => { const c = [...ta.value].length; n.textContent = c + ' / ' + max; n.classList.toggle('full', c >= max); };
  const put = e => { if (!(e && e.isComposing) && [...ta.value].length > max) { ta.value = [...ta.value].slice(0, max).join(''); SND.soft(); } cnt(); dySaySet(id, k, ta.value); };      // 注音還在組字的時候不能動輸入框
  ta.oninput = put; ta.addEventListener('compositionend', () => put()); cnt(); sc.querySelector('.tr-foot2').append(trB('好了', () => { ta.blur(); back(); }, 'go big')); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
}
/** 旅行日記的目錄;tab 1 = 我的評分 */
function diaryBook(tab) {
  tab = tab === 1 ? 1 : 0; const back = () => roomScreen('coll'), L = (S.trips || []).slice().reverse(), sc = trPage('📖 旅行日記', '<div class="tr-top"></div><div class="dy-list scroll"></div>', back), top = sc.querySelector('.tr-top'), box = sc.querySelector('.dy-list');
  top.append(trB('📖 日記', () => diaryBook(0), tab ? '' : 'go'), trB('⭐ 我的評分', () => diaryBook(1), tab ? 'go' : ''), trB('📕 旅行護照', () => passport(() => diaryBook(tab))));
  if (!tab) { L.forEach(p => { const a = dyFull(p) && dyTrip(p), m = dyFull(p) && DY_MOOD[p.mood]; box.append(trCard(`<b>${zh(dyDay(p.d0))}</b> ${m ? m[0] : ''} ${a ? `<em class="dy-a">${zh('我的評分')} ★ ${a.toFixed(1)}</em>` : ''}<br>${zh(dyNames(p.route).join(' → '))}`, () => diaryShow(p.id, { back: () => diaryBook(0) }))); }); if (!L.length) box.innerHTML = `<div class="tr-big">${zh('還沒有日記。去旅行,回家就會寫好一頁!')}</div>`; return; }
  const R = LOCS.map(l => [l, rateOf(l.id)]).filter(x => x[1]).sort((a, b) => b[1].avg - a[1].avg || b[1].n - a[1].n), cnt = [5, 4, 3, 2, 1].map(s => [s, R.filter(x => Math.round(x[1].avg) === s).length]), max = Math.max(1, ...cnt.map(c => c[1]));
  box.innerHTML = R.length ? `<div class="dy-bars dy-hist">${cnt.map(([s, n]) => `<div><span>${s} ${zh('星')}</span><u><i style="width:${n / max * 100}%"></i></u><b>${zh(n + ' 個景點')}</b></div>`).join('')}</div>` + R.map(([l, r]) => `<div class="row dy-rw" data-l="${l.id}">${locIcon(l, 48)}<span>${zh(l.n)}</span>${dyStars(Math.round(r.avg))}<small>${zh(rateTxt(l.id))}</small></div>`).join('') : `<div class="tr-big">${zh('還沒有評分。打開一頁日記,就能評分!')}</div>`;
}
/** 旅行護照:左邊選區,右邊一個景點一格 */
function passport(back = () => home(), at) {
  const A = ppAreas(), last = [...S.stamps].reverse().map(id => A.findIndex(x => x.ls.some(l => l.id === id))).find(i => i >= 0); if (at == null) at = last || 0; const X = A[at], n = ppGot(X);
  const sc = trPage('📕 旅行護照', `<div class="dy-two dy-pp"><div class="dy-nav scroll"></div><div class="dy-r scroll"><div class="dy-top"><span><b>${zh(X.n)}</b> ${n} / ${X.ls.length}</span><span>${zh(n === X.ls.length ? `集滿了!「${X.n}紀念擺飾」可以放在家裡。` : '集滿這一區,送一個放在家裡的擺飾。')}</span></div><div class="dy-cells">${X.ls.map(l => { const y = S.stamps.includes(l.id); return `<div class="dy-cell${y ? ' on' : ''}" data-l="${l.id}"><div class="dy-seal">${y ? locIcon(l, 84) : ''}</div><small>${zh(l.n)}</small></div>`; }).join('')}</div></div></div>`, back), nav = sc.querySelector('.dy-nav');
  nav.innerHTML = `<div class="dy-c">${[['台灣', 0], ['日本', 1]].map(([t, j]) => `<button class="dy-tag${X.jp === j ? ' on' : ''}" data-j="${j}">${zh(t)}</button>`).join('')}</div>` + A.map((a, i) => a.jp === X.jp ? `<button class="dy-tag${i === at ? ' on' : ''}" data-i="${i}">${zh(a.n)} ${ppGot(a)}/${a.ls.length}</button>` : '').join('');
  nav.onclick = e => { const b = e.target.closest('button'); if (!b) return; SND.pop(); passport(back, b.dataset.j != null ? A.findIndex(a => a.jp === +b.dataset.j) : +b.dataset.i); };
  const on = nav.querySelector('[data-i].on'); if (on) nav.scrollTop = Math.max(0, on.offsetTop - 200);
}

/* ==================== 存成圖片 ==================== */
/** 要放進圖片的感想 → 一行一行 [字, 是不是標題]:照寬度折行,不截字;換行很多次的改成空格,圖才不會太長 */
function dyLines(g, p) {
  const out = []; [['整趟的感想', p.txt], ...p.route.map(r => [locBy(r).n, dySay(p, r)])].filter(x => x[1]).forEach(([h, t]) => {
    out.push([h, 1]); if (t.split('\n').length > 12) t = t.replace(/\n+/g, ' '); g.font = '400 32px NoreenRound, sans-serif';
    t.split('\n').forEach(r => { let l = ''; for (const c of r) { if (g.measureText(l + c).width > 900) { out.push([l, 0]); l = ''; } l += c; } if (l) out.push([l, 0]); });
  }); return out;
}
/** 把一頁畫成圖:只有日期、路線、評分、朋友和吃的;沒有名字、沒有住的地方、沒有錢。words 是感想(dyLines),接在最下面 */
function dyDraw(g, p, pics, words = []) {
  const W = 1080, H = 1440, B = H + dyTall(words), F = (s, b) => { g.font = `${b ? 700 : 400} ${s}px NoreenRound, sans-serif`; }, T = (t, x, y, s, c = '#5b3a1e', al = 'left', b) => { F(s, b); g.fillStyle = c; g.textAlign = al; g.fillText(t, x, y); };
  const box = (x, y, w, h, c) => { g.fillStyle = c; g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, 28) : g.rect(x, y, w, h); g.fill(); };
  const star = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; g.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } g.closePath(); g.fill(); };
  const wrap = (t, x, y, w, s, max, c) => { F(s); let l = '', n = 0; for (const ch of t) { if (g.measureText(l + ch).width > w) { if (++n >= max) { T(l.slice(0, -1) + '…', x, y, s, c); return y + s * 1.5; } T(l, x, y, s, c); y += s * 1.5; l = ''; } l += ch; } if (l) T(l, x, y, s, c); return y + s * 1.5; };
  g.fillStyle = '#fff6dc'; g.fillRect(0, 0, W, B); T('旅行日記', W / 2, 84, 60, '#c2571a', 'center', 1); T(p.d0 === p.d1 ? dyDay(p.d0) : dyDay(p.d0) + ' ~ ' + dyDay(p.d1), W / 2, 136, 32, '#8a6a2a', 'center');
  const mw = 960, mh = 480, G = dyGeo(p.route, mw, mh, 60); g.save(); g.translate(60, 164); g.beginPath(); g.rect(0, 0, mw, mh); g.clip(); g.fillStyle = '#cfe9fb'; g.fillRect(0, 0, mw, mh);
  g.save(); g.translate(G.x, G.y); g.scale(G.f, G.f); g.lineWidth = 2 / G.f; g.strokeStyle = '#cdb98a'; g.fillStyle = '#fbf3d8'; G.land.forEach(d => { const q = new Path2D(d); g.fill(q); g.stroke(q); }); g.restore();
  g.strokeStyle = '#ff8a3d'; g.lineWidth = 6; g.setLineDash([14, 10]); g.beginPath(); G.pt.forEach(a => g.lineTo(a[0], a[1])); g.stroke(); g.setLineDash([]);
  G.at.forEach((a, i) => { g.strokeStyle = '#a2582c'; g.lineWidth = 2; g.beginPath(); g.moveTo(...G.pt[i]); g.lineTo(...a); g.stroke(); g.fillStyle = '#ff8a3d'; g.beginPath(); g.arc(a[0], a[1], 20, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke(); T(String(i + 1), a[0], a[1] + 8, 24, '#fff', 'center', 1); }); g.restore();
  let y = wrap('家 → ' + dyNames(p.route).join(' → ') + ' → 家', 60, 696, 960, 32, 3);
  const R = p.route.filter(r => p.star[r]).slice(0, 6); R.forEach((r, i) => { const x = 60 + i % 2 * 490, Y = y + 8 + (i >> 1) * 62; box(x, Y - 38, 470, 54, '#fff'); T(locBy(r).n.slice(0, 7), x + 20, Y, 28); for (let k = 0; k < 5; k++) star(x + 280 + k * 36, Y - 10, 16, k < p.star[r][0] ? '#ffb400' : '#e6dcc4'); }); y += Math.ceil(R.length / 2) * 62 + 14;
  const a = dyTrip(p), m = DY_MOOD[p.mood], fv = dyFav(p), L = [a ? `我的評分 ${a.toFixed(1)}` : '', m ? `心情:${m[1]}` : '', fv ? `最喜歡:${locBy(fv).n}` : ''].filter(Boolean); if (L.length) y = wrap(L.join('   '), 60, y + 10, 960, 32, 1, '#c2571a');
  const met = p.met.filter(f => FRIENDS[f]).map(f => FRIENDS[f].n); if (met.length) y = wrap('遇到了:' + met.join('、'), 60, y + 6, 960, 30, 2); if (p.ate.length) y = wrap('吃了:' + p.ate.join('、'), 60, y + 6, 960, 30, 2);
  const h = Math.min(260, H - 60 - y); if (h > 90) pics.forEach((im, i) => { const w = Math.min(h * 1.5, 310), z = w / 1.5; g.drawImage(im, W / 2 - (pics.length * (w + 15) - 15) / 2 + i * (w + 15), y, w, z); });
  if (p.route.some(r => isJapanLoc(locBy(r)))) T('地圖出處:日本國土地理院「日本地球地圖」,經過簡化', W / 2, B - 22, 20, '#a08a5a', 'center');
  if (words.length) { box(50, H - 40, 980, B - H - 10, '#fff'); let Y = H - 40; words.forEach(([t, h]) => { Y += h ? 64 : 48; T(t, 90, Y, h ? 30 : 32, h ? '#c2571a' : '#5b3a1e', 'left', h); }); }
}
const dyTall = w => w.length ? w.reduce((n, x) => n + (x[1] ? 64 : 48), 0) + 50 : 0;      // 感想要多高
/** 畫好 → PNG;景點的圖先下載成自己的資料再畫,畫布才存得出來,載不到就不放 */
async function dyBlob(p, say) {
  const c = document.createElement('canvas'); c.width = 1080; try { await document.fonts.load('32px NoreenRound', '旅行日記' + (say ? p.txt + Object.values(p.say || {}).join('') : '')); } catch (e) { }
  const pics = (await Promise.all(p.route.filter(r => CARD_IMG.has(r)).slice(0, 3).map(r => fetch(`img/postcards/${r}.webp`).then(x => x.ok ? x.blob() : Promise.reject()).then(b => createImageBitmap(b)).catch(() => null)))).filter(Boolean);
  const g = c.getContext('2d'), words = say ? dyLines(g, p) : []; c.height = 1440 + dyTall(words); dyDraw(g, p, pics, words); return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(Error('no blob')), 'image/png'));
}
/** 存成圖片:先過家長確認;感想要不要放,每次存的時候自己選(預設不放);iPad 用分享選單「儲存影像」,不能分享就下載 */
function diaryImg(id) {
  const p = dyPage(id); if (!dyFull(p)) return;
  const show = async say => {
    let b; try { b = await dyBlob(p, say); } catch (e) { return toast('圖片沒有做好,請再試一次。'); }
    const fn = `trip-${p.d0}.png`, url = URL.createObjectURL(b), file = new File([b], fn, { type: 'image/png' }); let can = false; try { can = !!(navigator.share && navigator.canShare && navigator.canShare({ files: [file] })); } catch (e) { }
    const o = overlay('🖼️ 存成圖片', `<div class="dy-prev"><img src="${url}" alt=""><div>${dyWrote(p) ? `<button class="dy-tag${say ? ' on' : ''}" id="dysw">${say ? '✔' : '+'} ${zh('放進我的感想')}</button>` : ''}${trRow(say ? '請大人先看一看,感想裡有沒有寫到名字或住的地方。' : '圖上沒有名字,也沒有住的地方。')}${trRow(can ? '按「分享」,再選「儲存影像」,就會存到相簿。' : '按「下載圖片」,圖片會存在下載項目裡。')}<div class="dy-act">${can ? `<button class="btn go" id="dysh">📤 ${zh('分享')}</button>` : ''}<a class="btn${can ? '' : ' go'}" id="dydl" href="${url}" download="${fn}">💾 ${zh('下載圖片')}</a></div></div></div>`, () => setTimeout(() => URL.revokeObjectURL(url), 60000));
    const w = o.querySelector('#dysw'); if (w) w.onclick = () => { SND.pop(); o.remove(); URL.revokeObjectURL(url); show(!say); };
    const s = o.querySelector('#dysh'); if (s) s.onclick = () => { navigator.share({ files: [file] }).catch(e => { if (!e || e.name !== 'AbortError') toast('分享沒有成功,請按「下載圖片」。', 4000); }); };      // 點下去就要直接呼叫,前面不能等
  };
  parentGate(() => show(false));
}
