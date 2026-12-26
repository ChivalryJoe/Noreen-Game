'use strict';
/* ===== 旅行去!:一趟旅行 =====
   選住的地方、新手大禮包、預算、4 個信封、排行程、過夜、回家、錢不夠、跟家人和銀行借錢、旅行中的畫面。
   規格 docs/trip-spec.md;信封的錢真的離開錢包(docs/adr/0003-trip-envelopes.md)。價格和走法全部在 tripfare.js。
   前半是規則:只改 S、不碰畫面,金額都是遊戲的錢、整數。不變的規則:信封 + 錢包 + 存款的總和,只會因為花掉、退錢、賺到、借錢、還錢而改變。
   後半是畫面:tripHome 出發前、tripRoad 旅行中、livePick 選住的地方、purse 小錢包、trBuy 買東西。
   一天是早上 8 點(480 分)到晚上 8 點(1200 分);S.trip.min 是到現在這個地方的時間,離開時才加上停留時間(trNow)。 */
const TR_AM = 480, TR_PM = 1200, TR_FAM = { n: 3, max: 200, bed: 120 }, TR_WAIT = 7, TR_LIVE = [3, 7];
let TR_RIDE = null;      // 剛剛付的那一段 { m, from, to, twd, jpy, fam },只在記憶體,車窗景用

/* ---------- 地點、時間、走法 ---------- */
const trOwe = () => S.owe = S.owe || {};
const trSeen = k => { const T = S.tseen = S.tseen || {}, x = !!T[k]; T[k] = 1; return x; };
const trPt = at => !at || at === 'home' ? homeArea() : at.startsWith('stay:') ? locBy(at.slice(5)) || areaBy(at.slice(5)) : locBy(at);
/** 有沒有在旅行 */
const trOn = () => !!(S && S.trip);
/** 現在在哪個景點;在家、過夜的地方、沒在旅行是 null */
const trHere = () => (S.trip && locBy(S.trip.at)) || null;
const trName = at => !at || at === 'home' ? '家' : at.startsWith('stay:') ? trPt(at).n + '附近' : trPt(at).n;
/** 走法;同一個地方不用走 */
const trWay = (a, b, way) => (a.id || a.k) === (b.id || b.k) ? { way: 'save', seg: [], twd: 0, jpy: 0, h: 0, m: 'walk' } : tripLeg(a, b, way || 'save');
const trWays = (a, b) => (a.id || a.k) === (b.id || b.k) ? [] : tripWays(a, b);
const trMins = w => w.seg.reduce((t, s) => t + Math.round(s.h * 60), 0);
const trLong = w => trMins(w) > TR_PM - TR_AM;      // 一天到不了
const tr0 = () => ({ twd: 0, jpy: 0 });
const trSum = segs => segs.reduce((o, s) => { o[s.c] += gm(s.p); return o; }, tr0());
/** 坐一段車:超過一天的路,到晚上 8 點就在轉車的地方睡。回傳 { min 到的時間, day 每天坐幾分鐘, night: [{ n 哪裡, jp }] } */
function trTravel(min, w, a, b) {
  const long = trLong(w), ja = isJapanLoc(a), jb = isJapanLoc(b), fly = w.seg.map((s, i) => s.m === 'plane' && s.c === 'twd' ? i : -1).filter(i => i >= 0), x = ja === jb ? -1 : fly[jb ? fly.length - 1 : 0], day = [0], night = [];
  w.seg.forEach((s, i) => {
    const m = Math.round(s.h * 60);
    if (long && min + m > TR_PM && min > TR_AM) { night.push({ n: s.from, jp: x < 0 || i <= x ? ja : jb }); day.push(0); min = TR_AM; }
    min += m; day[day.length - 1] += m;
  });
  return { min, day, night, long };
}
/** 現在離開的話是幾點(到的時間 + 停留時間 + 再多玩一會) */
const trNow = () => { const t = S.trip, l = trHere(); return t.min + (l ? stayMin(l) + (t.more || 0) * 60 : 0); };
const trClock = m => { m = Math.round(m) % 1440; const h = Math.floor(m / 60), x = h < 5 ? '凌晨' : h < 11 ? '早上' : h < 13 ? '中午' : h < 18 ? '下午' : '晚上', k = h > 12 ? h - 12 : h; return x + k + '點' + (m % 60 ? m % 60 + '分' : ''); };
const trHM = m => { m = Math.max(1, Math.round(m)); const h = Math.floor(m / 60); return (h ? h + '小時' : '') + (m % 60 || !h ? m % 60 + '分' : ''); };

/* ---------- 可不可以去、可不可以借 ---------- */
const trOwn = loc => { const a = areaOfLoc(loc), h = homeArea(); return !!a && !!h && a.k === h.k; };
const famOwe = () => (S.fam || []).reduce((t, f) => t + f.n, 0);
const famCount = () => (S.fam || []).filter(f => f.n > 0).length;
/** 可不可以去這個景點 → { ok, why, k:'bank'|'fam' } */
function trCan(loc) {
  if (trOwn(loc)) return { ok: true };
  if (bankOwe() > 0) return { ok: false, k: 'bank', why: `先把銀行的錢還[ㄏㄨㄢˊ]完,才能去遠的地方。還差 ${bankOwe()} 元。` };
  if (isJapanLoc(loc) && (S.fam || []).some(f => f.k === 'abroad' && f.n > 0)) return { ok: false, k: 'fam', why: '上次從國外回家,是家人幫忙付的。先還[ㄏㄨㄢˊ]給家人,才能再出國。' };
  return { ok: true };
}
/** 還 n 元大約要過幾關(一關 20 元) */
const trLv = n => Math.max(1, Math.round(n / 20));
/** 跟銀行借 n 元以前先算清楚;home 是回家車票(不受 200 元、等 7 天、旅行中不能借的限制) → { ok, why, owe 總共要還, lv 大約幾關 } */
function loanCheck(n, home) {
  n = Math.floor(n); const no = why => ({ ok: false, why }), left = trOwe().wait ? dayNum(trOwe().wait) - dayNum(gDay()) : 0;
  if (!(n > 0)) return no('先選要借多少。');
  if ((S.settings || {}).noLoan) return no('家長關掉了借錢。');
  if (bankOwe() > 0) return no('先把上次借的錢還[ㄏㄨㄢˊ]完,才能再借。');
  if (!home && S.trip) return no('旅行回來再借。');
  if (!home && left > 0) return no(`上次超過時間才還[ㄏㄨㄢˊ]完,再等 ${left} 天才能借。`);
  if (!home && n > LOAN_MAX) return no(`最多只能借 ${LOAN_MAX} 元。`);
  return { ok: true, owe: loanOwe(n), lv: trLv(loanOwe(n)) };
}
// 到期還有欠的(B.debt),還清那天起要等 7 天才能再借:賺錢自動還、自己還都會經過這兩支
{ const f = g => function (...a) { const was = bank().debt > 0, r = g.apply(this, a); if (was && !(bank().debt > 0)) trOwe().wait = numDay(dayNum(gDay()) + TR_WAIT); return r; }; earn = f(earn); bankRepay = f(bankRepay); }
/** 家人肯不肯先付:k 'back' 台灣回家車票、'bed' 臨時住宿、'abroad' 出國回程 → { ok, free 不用還, why } */
function famAsk(k, n) {
  if ((S.settings || {}).noLoan) return k === 'bed' ? { ok: false, why: '家長關掉了借錢。' } : { ok: true, free: 1 };
  if (k === 'abroad') return { ok: true };
  if (k === 'bed') return famOwe() > 0 ? { ok: false, why: '上次的還沒還[ㄏㄨㄢˊ],這次要靠自己想辦法喔。' } : n > TR_FAM.bed ? { ok: false, why: `住宿最多先幫你付 ${TR_FAM.bed} 元。` } : { ok: true };
  return famCount() >= TR_FAM.n || famOwe() >= TR_FAM.max || famOwe() + n > TR_FAM.max ? { ok: false, why: '上次的還沒還[ㄏㄨㄢˊ],這次要靠自己想辦法喔。' } : { ok: true };
}
/** 家人先付:錢進錢包,記一筆(日圓用今天的匯率換成台幣記,之後不變) */
function famLend(k, twd, jpy = 0) {
  const n = twd + (jpy ? Math.ceil(jpy / fxRate()) : 0), A = famAsk(k, n); if (!(n > 0) || !A.ok) return false;
  const W = wallet(); W.twd += twd; W.jpy += jpy;
  if (!A.free) { (S.fam = S.fam || []).push({ n, amt: n, k, d: gDay() }); const old = S.fam.filter(f => !f.n); if (old.length > 30) S.fam.splice(S.fam.indexOf(old[0]), 1); pbook('跟家人借', twd, k === 'bed' ? '住宿' : '回家車票', jpy); }
  if (S.trip) (S.trip.help = S.trip.help || []).push({ k, n, free: A.free ? 1 : 0 });
  return true;
}
/** 還家人錢:從錢包還,先還最早的。回傳還了多少 */
function famPay(n) {
  const W = wallet(); n = Math.min(Math.floor(n) || 0, W.twd, famOwe()); if (!(n > 0)) return 0;
  let r = n; S.fam.forEach(f => { const p = Math.min(r, f.n); f.n -= p; r -= p; }); W.twd -= n; pbook('還家人錢', -n, famOwe() ? '還差 ' + famOwe() : '還清了'); save(); return n;
}

/* ---------- 預算表 ---------- */
/** 照行程走一遍,算出每一段的車錢、住宿、門票和時間。
 * p = { days, stops:[{ id, day, way, tr }], stays:[{ day, at:'here'|'home'|'stay:…', k, way }], back:{ way }, tour:{ g, days, fee, c } }(tr = 跟團的,不用錢)
 * st = 從哪裡開始 { at, min, day, pre 買過還沒用的票 };沒給就是早上從家出發
 * p.act = 1:p 裡的天數已經算進路上過夜(旅行中重算用)。day 是出發去那一站的那天。
 * → { legs, days 共幾天, last 哪天回家, bars 每天做什麼, late 太晚的那幾天, car 車錢(含 back), back 回家要留的, pre 先買的票, preT, bed, gate, fee, need 加總, refund 用不到的票, stops, stays, jp } */
function trQuote(p, st) {
  st = st || { at: 'home', min: TR_AM, day: 1, pre: [] };
  const q = { legs: [], days: 0, bars: [], late: [], car: tr0(), back: tr0(), preT: tr0(), bed: tr0(), gate: tr0(), fee: tr0(), refund: tr0(), pre: [], stops: [], stays: [], jp: false }, H = homeArea(), whole = !!(p.tour && !p.tour.day);
  const old = (st.pre || []).slice(), todo = p.stops.map(s => Object.assign({}, s)), beds = p.stays.map(s => Object.assign({}, s)); let at = st.at, cur = trPt(at), min = st.min, d = st.day, days = Math.max(p.days, d), bar;
  const open = () => q.bars.push(bar = { day: d, parts: [], end: min }), slow = () => { if (!q.late.includes(d)) q.late.push(d); };
  const ride = (kind, to, b, way, tr) => {
    const w = trWay(cur, b, way), home = kind === 'back', V = trTravel(home && trLong(w) ? TR_AM : min, w, cur, b), cost = tr0(), bed = tr0(), day = d;
    if (!tr) {
      w.seg.forEach(s => { const g = gm(s.p); if (!s.pre) { cost[s.c] += g; return; } const i = old.findIndex(x => x.a === s.from && x.b === s.to && x.m === s.m); if (i >= 0) old.splice(i, 1); else { q.pre.push({ a: s.from, b: s.to, m: s.m, p: g, c: s.c, used: 0 }); q.preT[s.c] += g; } });
      V.night.forEach(x => { bed[x.jp ? 'jpy' : 'twd'] += stayPrice('cheap', x.jp); });
    }
    for (const c of ['twd', 'jpy']) { q.car[c] += cost[c] + (home ? bed[c] : 0); if (home) q.back[c] += cost[c] + bed[c]; else q.bed[c] += bed[c]; }
    V.day.forEach((m, i) => { if (i) { bar.end = TR_PM; d++; open(); } if (m) bar.parts.push({ k: 'ride', m, n: w.m }); });
    if (!home && !p.act) { const x = V.night.length; days += x; todo.forEach(s => { s.day += x; }); beds.forEach(s => { if (s.day >= day) s.day += x; }); }      // 路上多住的晚上:後面的天數往後移(p.act = 天數已經算進去了)
    min = V.min; bar.end = min; if (V.long) bar.far = 1; const late = !V.long && min > TR_PM; if (late) slow();
    q.legs.push({ kind, a: at, b: to, from: trName(at), to: trName(to), w, all: trSum(w.seg), cost, bed, day, night: V.night, tr: tr ? 1 : 0, late }); at = to; cur = b;
  };
  for (open(); ; d++, min = TR_AM, open()) {
    while (todo.length && (todo[0].day <= d || d >= days)) {
      const s = todo.shift(), l = locBy(s.id), day = d; ride('go', s.id, l, s.way, s.tr); if (!s.tr) q.gate[locCur(l)] += gatePrice(l); q.jp = q.jp || isJapanLoc(l);
      const m = stayMin(l); min += m; bar.parts.push({ k: 'play', m, n: l.id }); bar.end = min; q.stops.push({ id: s.id, day, way: s.way || 'save', in: 0, tk: 0, tr: s.tr ? 1 : 0 });
    }
    if (bar.end > TR_PM && !bar.far) slow(); if (d >= days) break;      // 坐了一整天的車才到的那天,玩晚一點沒關係
    const s = beds.find(x => x.day === d) || { at: 'here', k: 'cheap' }, to = s.at === 'here' ? (locBy(at) ? 'stay:' + at : at) : s.at;
    if (trPt(to) !== cur) ride('stay', to, trPt(to), s.way, whole); else at = to;
    const jp = isJapanLoc(cur), n = to === 'home' || whole ? 0 : stayPrice(s.k, jp); q.bed[jp ? 'jpy' : 'twd'] += n; q.stays.push({ day: d, at: to, k: to === 'home' ? 'home' : s.k, way: s.way || 'save', paid: 0, n });
  }
  q.last = d; if (at !== 'home') ride('back', 'home', H, (p.back || {}).way, whole);
  if (p.tour && !p.tour.paid) q.fee[p.tour.c || 'twd'] += p.tour.fee;
  old.forEach(x => { q.refund[x.c] += x.p; }); q.old = old; q.days = d; q.need = tr0(); for (const c of ['twd', 'jpy']) q.need[c] = q.car[c] + q.preT[c] + q.bed[c] + q.gate[c] + q.fee[c];
  return q;
}
/** 帶 twd 元出門:先換要用的日圓,剩下的是零用錢(去日本就換成日圓) → { ok, lack, total 一定要的台幣, h 換幾個 100 円, fx, useJ 帶出門的日圓, own } */
function trSplit(twd, q) {
  const useJ = q.jp || q.need.jpy ? wallet().jpy : 0, h0 = Math.ceil(Math.max(0, q.need.jpy - useJ) / 100), c0 = h0 ? fxCostTWD(h0) : 0, total = q.need.twd + c0, rest = twd - total;
  if (rest < 0) return { ok: false, lack: -rest, total };
  let h = h0; if (q.jp) { h += Math.floor(rest * fxRate() / 100) + 1; while (h > h0 && fxCostTWD(h) - c0 > rest) h--; }
  const fx = h ? fxCostTWD(h) : 0; return { ok: true, total, h, fx, useJ, own: { twd: twd - q.need.twd - fx, jpy: useJ + h * 100 - q.need.jpy } };
}

/* ---------- 出發、付錢 ---------- */
const trLog = (k, n, c, x, need) => { const o = { k, n, c, x: x || '', day: S.trip.day }; if (need != null) o.need = need; S.trip.log.push(o); };
const trPreBuy = P => P.forEach(x => { S.trip.pre.push(x); if (x.p) trLog('car', x.p, x.c, x.a + '→' + x.b); });
/** 出發:錢真的離開錢包,放進 4 個信封;飛機、離島的船、團費先付。plan 是 trQuote 的 p 加上 twd → { ok } 或 { ok:false, lack, why } */
function trStart(plan) {
  if (S.trip || !homeArea() || !plan.stops.length) return { ok: false };
  for (const s of plan.stops) { const c = trCan(locBy(s.id)); if (!c.ok) return c; }
  const W = wallet(), q = trQuote(plan), twd = Math.floor(plan.twd) || 0, s = trSplit(twd, q);
  if (!s.ok) return { ok: false, lack: s.lack }; if (W.twd < twd) return { ok: false, lack: twd - W.twd };
  if (s.h && !fxBuy(s.h)) return { ok: false, lack: s.fx }; W.twd -= twd - s.fx; W.jpy -= s.useJ + s.h * 100;
  const T = plan.tour;
  S.trip = { id: 'T' + gNow().toString(36) + Math.floor(Math.random() * 1296).toString(36), d0: gDay(), days: q.last, day: 1, min: TR_AM, rest: 0, at: 'home', stops: q.stops, stays: q.stays, more: 0, gp: 0,
    env: { car: q.car, bed: q.bed, gate: q.gate, own: s.own }, back: Object.assign({ way: (plan.back || {}).way || 'save', lock: trOwe().tie ? 1 : 0, n: q.days - q.last }, q.back), pre: [], plan: { twd, jpy: s.useJ }, add: [], log: [], help: [],
    tour: T ? { g: T.g, days: T.days || q.days, fee: T.fee, c: T.c || 'twd', paid: 1 } : null, snap: { f: S.friends.length, c: Object.keys(S.cards || {}) }, met: [], plant: [] };
  trPreBuy(q.pre); if (T) trLog('tour', T.fee, T.c || 'twd', T.g); save(); return { ok: true };
}
/** 從信封拿錢:先用那一格,再用零用錢;o.back 連回家的車錢也用。不夠就什麼都不動 */
function trTake(k, cost, o = {}) {
  const t = S.trip, E = t.env, B = t.back, box = k === 'car' || k === 'bed' || k === 'gate' ? k : 'own', P = [];
  for (const c of ['twd', 'jpy']) {
    let r = cost[c]; if (!(r > 0)) continue;
    const a = Math.min(r, Math.max(0, E[box][c] - (box === 'car' ? B[c] : 0))); r -= a; const b = box === 'own' ? 0 : Math.min(r, E.own[c]); r -= b;
    const d = o.back && !B.lock ? Math.min(r, B[c]) : 0; r -= d; if (r > 0) return { ok: false, lack: r, c };
    P.push([c, a, b, d]);
  }
  P.forEach(([c, a, b, d]) => { E[box][c] -= a; E.own[c] -= b; E.car[c] -= d; B[c] -= d; }); return { ok: true };
}
/** 跟團時,車、住宿、門票都包含在團費裡 */
const trFree = k => { const t = S.trip; return !!t && ['car', 'bed', 'gate'].includes(k) && !!t.tour && (!t.tour.day || t.stops.some(s => s.id === t.at && s.tr)); };
/** 付錢(所有扣錢都走這裡):旅行中從信封,沒在旅行從錢包 → { ok:true } 或 { ok:false, lack, c },不夠就什麼都沒扣 */
function trPay(k, n, c = 'twd', x = '', o = {}) {
  n = Math.max(0, Math.floor(n) || 0);
  if (!S.trip) { const W = wallet(); if (W[c] < n) return { ok: false, lack: n - W[c], c }; W[c] -= n; save(); return { ok: true }; }
  if (trFree(k)) n = 0; const r = trTake(k, Object.assign(tr0(), { [c]: n }), o); if (!r.ok) return r;
  trLog(k, n, c, x, o.need); save(); return { ok: true };
}
/** 零用錢信封剩多少(沒在旅行是錢包) */
/** 旅行中記下一件事(例如收到的植物卡),日記會寫;不重複 */
function trNote(k, v) { const t = S.trip; if (!t) return; const a = t[k] = t[k] || []; if (!a.includes(v)) a.push(v); save(); }
const trLeft = (c = 'twd') => S.trip ? S.trip.env.own[c] : wallet()[c];
/** 加進預算:src 'wallet' 從錢包、'bank' 從活期存款(提款機) */
function trAdd(n, src = 'wallet', c = 'twd') {
  n = Math.floor(n); if (!(n > 0)) return false; if (src === 'bank' && !bankWithdraw(n, c)) return false;
  if (!S.trip) { save(); return src === 'bank'; }
  const W = wallet(); if (W[c] < n) return false; W[c] -= n; S.trip.env.own[c] += n; S.trip.add.push({ src, n, c }); save(); return true;
}
/** 換 h 個 100 円:先用零用錢信封的台幣,不夠再用錢包;換到的放回零用錢信封 */
function trFx(h) {
  h = Math.floor(h); if (!(h > 0)) return false; if (!S.trip) { const r = fxBuy(h); save(); return r; }
  const W = wallet(), o = S.trip.env.own, cost = fxCostTWD(h), a = Math.min(o.twd, cost); if (W.twd < cost - a) return false;
  if (cost > a) S.trip.add.push({ src: 'wallet', n: cost - a, c: 'twd' }); o.twd -= a; W.twd += a; fxBuy(h); W.jpy -= h * 100; o.jpy += h * 100; save(); return true;
}

/* ---------- 走行程 ---------- */
const trRest = () => { const t = S.trip; return { act: 1, days: t.days, stops: t.stops.filter(s => !s.in), stays: t.stays.filter(s => !s.paid), back: { way: t.back.way }, tour: t.tour }; };
const trSt = () => { const t = S.trip; return { at: t.at, min: trNow(), day: t.day, pre: t.pre.filter(x => !x.used) }; };
/** 後面的行程重新算一次,把信封裡的錢照新的預算重分(總數不變):先留回家的,再車錢、住宿、門票,剩下的是零用錢 */
function trFit(q) {
  const t = S.trip, E = t.env; q = q || trQuote(trRest(), trSt()); t.back.n = q.days - q.last;
  for (const c of ['twd', 'jpy']) {
    let r = E.car[c] + E.bed[c] + E.gate[c] + E.own[c]; const g = n => { const x = Math.min(r, n); r -= x; return x; };
    t.back[c] = g(q.back[c]); E.car[c] = t.back[c] + g(q.car[c] - q.back[c]); E.bed[c] = g(q.bed[c]); E.gate[c] = g(q.gate[c]); E.own[c] = r;
  }
}
/** 換行程:p 只放還沒去的站 → { ok } 或 { ok:false, lack, c };多的票退回來,新的票當場買 */
function trReplan(p) {
  const t = S.trip; if (!t || t.end || (t.tour && !t.tour.day)) return { ok: false };
  for (const s of p.stops) { const c = trCan(locBy(s.id)); if (!c.ok) return c; }
  if (!p.tour && t.tour) p = Object.assign({}, p, { tour: t.tour });
  const q = trQuote(p, trSt()), E = t.env;
  for (const c of ['twd', 'jpy']) { const lack = q.need[c] - (E.car[c] + E.bed[c] + E.gate[c] + E.own[c] + q.refund[c]); if (lack > 0) return { ok: false, lack, c }; }
  q.old.forEach(x => { t.pre.splice(t.pre.indexOf(x), 1); E.own[x.c] += x.p; trLog('car', -x.p, x.c, x.a + '→' + x.b); });
  for (const c of ['twd', 'jpy']) { let r = q.preT[c]; for (const b of ['own', 'car', 'bed', 'gate']) { const x = Math.min(r, E[b][c]); E[b][c] -= x; r -= x; } }
  trPreBuy(q.pre); t.stops = t.stops.filter(s => s.in).concat(q.stops); t.stays = t.stays.filter(s => s.paid).concat(q.stays); t.days = q.last; t.back.way = (p.back || {}).way || 'save'; trFit(q); save(); return { ok: true };
}
/** 用掉先買好的票;沒買過的當場算錢 → 要付的 */
function trTicket(w, dry) {
  const cost = tr0(), left = S.trip.pre.filter(x => !x.used); w.seg.forEach(s => { const i = s.pre ? left.findIndex(x => x.a === s.from && x.b === s.to && x.m === s.m) : -1; if (i >= 0) { if (!dry) left[i].used = 1; left.splice(i, 1); } else cost[s.c] += gm(s.p); });
  return { cost, left };
}
const trWake = () => Object.values(S.eels).forEach(e => { e.energy = 100; });
/** 去第 i 站:付車錢、加時間。太晚就回傳 late(要在這裡住一晚),錢不夠回傳 lack */
function trGo(i) {
  const t = S.trip, s = t && t.stops[i]; if (!s || s.in || t.end) return { ok: false };
  const a = trPt(t.at), b = locBy(s.id), can = trCan(b), now = trNow(); if (!can.ok) return can;
  const w = trWay(a, b, s.way), V = trTravel(now, w, a, b); if (!s.tr && !V.long && V.min > TR_PM && now > TR_AM) return { ok: false, late: 1, min: V.min };
  const bak = JSON.stringify([t.env, t.back]), bed = tr0(), T = s.tr ? { cost: tr0() } : trTicket(w, 1); if (!s.tr) V.night.forEach(x => { bed[x.jp ? 'jpy' : 'twd'] += stayPrice('cheap', x.jp); });
  let r = trTake('car', T.cost); if (r.ok) r = trTake('bed', bed); if (!r.ok) { [t.env, t.back] = JSON.parse(bak); return r; }
  if (!s.tr) trTicket(w); for (const c of ['twd', 'jpy']) if (T.cost[c]) trLog('car', T.cost[c], c, trName(t.at) + '→' + b.n);
  const d = t.day - s.day; if (d > 0) { t.stops.forEach(x => { if (!x.in) x.day += d; }); t.stays.forEach(x => { if (!x.paid) x.day += d; }); t.days += d; } s.day = t.day;
  V.night.forEach(x => { t.stays.push({ day: t.day, at: 'road', x: x.n, k: 'cheap', way: 'save', paid: 1 }); if (!s.tr) trLog('bed', stayPrice('cheap', x.jp), x.jp ? 'jpy' : 'twd', x.n); t.day++; trWake(); });
  t.days = Math.max(t.days, t.day);
  const all = trSum(w.seg); TR_RIDE = { m: s.tr ? 'tour' : w.m, from: trName(t.at).replace(/附近$/, ''), to: b.n, twd: s.tr ? 0 : all.twd, jpy: s.tr ? 0 : all.jpy, fam: w.m === 'fam' };
  t.min = Math.min(V.min, s.tr ? TR_PM : 1440); t.at = s.id; s.in = 1; t.more = 0; trFit(); save(); return { ok: true };
}
/** 住一晚:o = { at 'here'|'home'|'stay:…', k, way };沒給就照原本排好的。付車錢和住宿,到隔天早上 8 點 */
function trNight(o) {
  const t = S.trip; if (!t || t.end) return { ok: false };
  const old = t.stays.find(x => x.day === t.day && !x.paid), P = Object.assign({ at: 'here', k: 'cheap', way: 'save' }, old, o || {}), a = trPt(t.at), to = P.at === 'here' ? (locBy(t.at) ? 'stay:' + t.at : t.at) : P.at, b = trPt(to);
  if (!b || (to !== 'home' && !trCan(b.id ? b : locBy(b.ids[0])).ok)) return { ok: false }; const w = trWay(a, b, P.way), free = !!(t.tour && !t.tour.day); if (trLong(w)) return { ok: false, far: 1 };
  const jp = isJapanLoc(b), c = jp ? 'jpy' : 'twd', n = to === 'home' || free ? 0 : stayPrice(P.k, jp), T = free ? { cost: tr0() } : trTicket(w, 1), bak = JSON.stringify([t.env, t.back]);
  let r = trTake('car', T.cost); if (r.ok) r = trTake('bed', Object.assign(tr0(), { [c]: n })); if (!r.ok) { [t.env, t.back] = JSON.parse(bak); return r; }
  if (!free) trTicket(w); for (const x of ['twd', 'jpy']) if (T.cost[x]) trLog('car', T.cost[x], x, trName(t.at) + '→' + trName(to)); if (to !== 'home') trLog('bed', n, c, trName(to));
  const e = old || {}; Object.assign(e, { day: t.day, at: to, k: to === 'home' ? 'home' : P.k, way: P.way, paid: 1, n }); if (!old) t.stays.push(e);
  if (t.day >= t.days) t.days = t.day + 1; t.stops.forEach(x => { if (!x.in && x.day <= t.day) x.day = t.day + 1; });
  t.day++; t.min = TR_AM; t.at = to; t.more = 0; trWake(); trFit(); save(); return { ok: true };
}
/** 再多玩一會:行程多 1 小時 */
function trMore() { if (!trHere() || S.trip.end) return false; S.trip.more = (S.trip.more || 0) + 1; save(); return true; }
/** 旅行中參加一日團(日本城市團):T = { g, ids, fee, c } → { ok } 或 lack */
function trTour(T) {
  const t = S.trip; if (!t || t.end || t.tour) return { ok: false };
  const stops = T.ids.map(id => ({ id, day: t.day, way: 'save', tr: 1 })), tour = { g: T.g, days: 1, day: t.day, fee: T.fee, c: T.c || 'jpy', paid: 1 }, bak = JSON.stringify(t);
  const r = trTake('tour', Object.assign(tr0(), { [tour.c]: T.fee })); if (!r.ok) return r;
  t.tour = tour; const p = trRest(); p.stops = stops.concat(p.stops.filter(s => !T.ids.includes(s.id))); const x = trReplan(p); if (!x.ok) { S.trip = JSON.parse(bak); return x; }
  trLog('tour', T.fee, tour.c, T.g); save(); return { ok: true };
}

/* ---------- 回家 ---------- */
/** 台幣、日圓互相換以後還差多少 */
function trCover(have, cost) {
  let lt = Math.max(0, cost.twd - have.twd), lj = Math.max(0, cost.jpy - have.jpy), buy = 0, sell = 0; const st = have.twd - cost.twd, sj = have.jpy - cost.jpy;
  if (lj && st > 0) { buy = Math.min(Math.ceil(lj / 100), Math.floor(st * fxRate() / 100) + 1); while (buy && fxCostTWD(buy) > st) buy--; lj = Math.max(0, lj - buy * 100); }
  if (lt && sj >= 100) { while ((sell + 1) * 100 <= sj && fxGetTWD(sell) < lt) sell++; lt = Math.max(0, lt - fxGetTWD(sell)); }
  return { twd: lt, jpy: lj, buy, sell };
}
/** 現在回家要多少錢 → { w 走法, cost, have 信封加錢包, credit 用不到的票, lack, n 差多少(台幣), abroad, end 幾點到家, late, next 下一步:'go'|'cheap'|'save'|'fam'|'loan' } */
function trHomeQuote() {
  const t = S.trip; if (!t) return null; const a = trPt(t.at), H = homeArea(), free = !!(t.tour && !t.tour.day), w = trWay(a, H, t.back.way), W = wallet(), E = t.env, abroad = isJapanLoc(a), now = trNow();
  const price = x => { const T = free ? { cost: tr0(), left: t.pre.filter(y => !y.used) } : trTicket(x, 1), have = tr0(), nights = trLong(x) ? trTravel(TR_AM, x, a, H).night : []; if (!free) nights.forEach(y => { T.cost[y.jp ? 'jpy' : 'twd'] += stayPrice('cheap', y.jp); });
    for (const c of ['twd', 'jpy']) have[c] = W[c] + E.car[c] + E.bed[c] + E.gate[c] + E.own[c] + T.left.filter(y => y.c === c).reduce((s, y) => s + y.p, 0); return { cost: T.cost, left: T.left, have, nights, lack: trCover(have, T.cost) }; };
  const P = price(w), tw = x => x.twd + (x.jpy ? Math.ceil(x.jpy / fxRate()) : 0), n = tw(P.lack); let next = 'go';
  if (n) {
    const c = trWay(a, H, 'save'), save = Math.min(bank().bal, P.lack.twd);
    next = abroad ? 'fam' : c !== w && tw(price(c).lack) < n ? 'cheap' : save > 0 ? 'save' : famAsk('back', n).ok || !loanCheck(n, 1).ok ? 'fam' : 'loan';
  }
  const end = now + trMins(w); return Object.assign(P, { w, n, abroad, end, late: !free && !trLong(w) && end > TR_PM && now > TR_AM && t.at !== 'home', next, free });
}
/** 回家的下一步(每一步都要小朋友按過才做):照 trHomeQuote().next 的順序 */
function trHomeStep(kind) {
  const t = S.trip, q = t && !t.end && trHomeQuote(); if (!q || kind !== q.next) return { ok: false };
  const W = wallet(), B = bank(), aid = (k, n) => { t.aid = 1; t.help.push({ k, n, free: 0 }); };
  if (kind === 'cheap') { t.back.way = 'save'; save(); return { ok: true }; }
  if (kind === 'save') { const n = Math.min(B.bal, q.lack.twd); bankWithdraw(n); t.add.push({ src: 'bank', n, c: 'twd' }); save(); return { ok: true, n }; }
  if (kind === 'fam') {
    const k = q.abroad ? 'abroad' : 'back'; if (famLend(k, q.lack.twd, q.lack.jpy)) { t.aid = 1; save(); return { ok: true, n: q.n }; }
    W.twd += q.lack.twd; W.jpy += q.lack.jpy; (S.fam = S.fam || []).push({ n: q.n, amt: q.n, k, d: gDay() }); aid(k, q.n); save(); return { ok: true, n: q.n };      // 家人和銀行都不能借(已經欠銀行):還是一定回得了家
  }
  if (kind === 'loan') { if (!bankBorrow(q.n, 1) || !bankWithdraw(q.n)) return { ok: false }; aid('bank', q.n); save(); return { ok: true, n: q.n }; }
  // go:信封全部放回錢包,用不到的票退錢,再付回家的車錢
  for (const b of Object.values(t.env)) for (const c of ['twd', 'jpy']) { W[c] += b[c]; b[c] = 0; } t.back.twd = t.back.jpy = 0;
  q.left.forEach(x => { W[x.c] += x.p; t.pre.splice(t.pre.indexOf(x), 1); if (x.p) trLog('car', -x.p, x.c, x.a + '→' + x.b); });
  if (q.lack.buy) fxBuy(q.lack.buy); if (q.lack.sell) fxSell(q.lack.sell);
  if (!q.free) trTicket(q.w); for (const c of ['twd', 'jpy']) if (q.cost[c]) { W[c] -= q.cost[c]; trLog('car', q.cost[c], c, trName(t.at) + '→家'); }
  if (t.tour) { const T = t.tour, S1 = t.stops.filter(s => s.tr), n = S1.every(s => s.in) ? 0 : S1.some(s => s.in) || (!T.day && t.day > 1) ? Math.max(0, Math.floor(T.fee * (T.days - (T.day ? 1 : t.day)) / T.days)) : T.fee; if (n) { W[T.c] += n; trLog('tour', -n, T.c, T.g); } }
  const all = trSum(q.w.seg), far = !q.free && (all.twd || all.jpy); if (t.aid) trOwe().tie = 1; else if (far) trOwe().tie = 0;      // 靠借錢才回到家:下一趟的回程錢鎖住;自己付錢回到家就解除(走路回家不算)
  TR_RIDE = { m: q.free ? 'tour' : q.w.m, from: trName(t.at).replace(/附近$/, ''), to: '家', twd: q.free ? 0 : all.twd, jpy: q.free ? 0 : all.jpy, fam: q.w.m === 'fam' };
  t.day += q.nights.length; t.end = 1; t.last = t.at; t.at = 'home'; save(); return { ok: true };
}
/** 結束這一趟(要先付過回家的車錢)→ 日記那一頁 */
function trClose() {
  const t = S.trip; if (!t || !t.end) return null; const pg = typeof diaryMake === 'function' ? diaryMake(t) : null; S.trip = null; save(); return pg || { id: t.id };
}

/* ---------- 排行程 ---------- */
/** 把景點分到每一天:平均分,當天排不下就放隔天。D = { ids, days, way:{景點:走法}, stays:{第幾天:{at,k,way}}, back, twd, tour } → trQuote 的 plan */
function trMake(D, st) {
  st = st || { at: 'home', min: TR_AM, day: 1 }; const H = homeArea(), W = D.way || {}, T = D.tour, cap = Math.ceil(D.ids.length / Math.max(1, D.days - st.day + 1)); let d = st.day, n = 0, cur = trPt(st.at), min = st.min;
  const stops = D.ids.map(id => {
    const l = locBy(id), w = trWay(cur, l, W[id]), end = () => { const V = trTravel(min, w, cur, l), h = trWay(l, H, D.back); return V.long ? 0 : V.min + stayMin(l) + (d >= D.days && !trLong(h) ? trMins(h) : 0); };
    if (d < D.days && (n >= cap || end() > TR_PM) && min > TR_AM) { d++; n = 0; min = TR_AM; } n++; min = trTravel(min, w, cur, l).min + stayMin(l); cur = l;
    return { id, day: d, way: W[id] || 'save', tr: T && !T.day ? 1 : 0 };
  });
  const stays = []; for (let i = st.day; i < D.days; i++) stays.push(Object.assign({ day: i, at: 'here', k: 'cheap', way: 'save' }, (D.stays || {})[i]));
  return { days: D.days, stops, stays, back: { way: D.back || 'save' }, twd: D.twd, tour: T || null };
}
const trNeed = p => trSplit(p.twd || 0, trQuote(p)).total;
/* 每週推薦行程:每季 3 條,每週換一條。出處都是 docs/trip-sources.md 那個景點底下的來源 */
const TR_WEEK = [
  { s: 0, t: '看老鷹,逛老街', ids: ['baguashan', 'lukang'], d: 1, w: '3、4 月,灰面鵟鷹會飛過八卦山。', src: '彰化旅遊資訊網 鷹揚八卦' },
  { s: 0, t: '五月雪和客家山城', ids: ['shitoushan', 'nanzhuang', 'beipu'], d: 2, w: '4、5 月是油桐花的季節。', src: '參山國家風景區 獅山古道' },
  { s: 0, t: '晚上看螢火蟲', ids: ['neiwan', 'beipu'], d: 2, w: '4、5 月是內灣的螢火蟲季。', src: '觀光署 內灣線' },
  { s: 1, t: '熱氣球和稻田', ids: ['luye', 'chishang'], d: 2, w: '夏天,鹿野高台有熱氣球嘉年華。', src: '觀光署 鹿野高台' },
  { s: 1, t: '芒果的家鄉', ids: ['yujing', 'chimei', 'anping'], d: 2, w: '愛文芒果大約 6、7 月採收。', src: '農業知識入口網 臺南玉井芒果' },
  { s: 1, t: '金針花開了', ids: ['liushi', 'yuli'], d: 2, w: '8、9 月,山上開滿金針花。', src: '客家委員會 玉里鎮' },
  { s: 2, t: '到最南邊看老鷹', ids: ['hengchun', 'kenting', 'eluanbi'], d: 2, w: '10 月 10 日前後,灰面鵟鷹會飛過恆春半島。', src: '維基百科 墾丁國家公園' },
  { s: 2, t: '風和柿餅', ids: ['xinpu', 'hccity', 'nanliao'], d: 1, w: '秋天的九降風,會把柿子慢慢吹乾。', src: '農業部 柿紅映秋景' },
  { s: 2, t: '去看櫻花鉤吻鮭', ids: ['wuling', 'guguan'], d: 2, w: '10、11 月,櫻花鉤吻鮭會在溪裡生蛋。', src: '科技大觀園 拆除攔沙壩' },
  { s: 3, t: '紫斑蝶過冬的山谷', ids: ['maolin', 'meinong', 'qishan'], d: 2, w: '紫斑蝶冬天會到茂林的山谷過冬。', src: '茂林國家風景區 賞蝶攻略' },
  { s: 3, t: '黑面琵鷺來過冬', ids: ['qigu', 'sicao', 'anping'], d: 2, w: '黑面琵鷺 10 月飛來七股,春天才離開。', src: '七股區公所 風景名勝' },
  { s: 3, t: '冬天泡溫泉', ids: ['jiaoxi', 'ncfta', 'luodong'], d: 2, w: '礁溪的溫泉水放涼以後,冬天也能種空心菜。', src: '農業部 食農教育 溫泉空心菜' }
];
/** 這一週的推薦行程 */
const trWeek = (day = gDay()) => { const s = seasonNow(trMs(day)).i; return TR_WEEK.filter(x => x.s === s)[Math.floor((dayNum(day) + 3) / 7) % 3]; };
const trMs = d => new Date(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10), 12).getTime();
const TR_TH = { sea: ['🌊', '去海邊'], mount: ['⛰️', '去山裡'], urban: ['🏘️', '逛老街和城市'], farm: ['🌾', '看田和牧場'], wet: ['🦆', '去溪邊和濕地'] };
const TR_ISLE = ['屏東縣琉球鄉', '台東縣綠島鄉', '台東縣蘭嶼鄉', '澎湖縣七美鄉', '澎湖縣望安鄉', '連江縣東引鄉'];      // 出島要坐船坐飛機的住家:第一趟先在自己的島上玩
/** 幫我規劃:o = { twd 預算, days, jp } → 2~3 個不同的行程 [{ e, t, D, p, q, total }],一定不超過預算、不重複、排得完 */
function trPlans(o) {
  const H = homeArea(), days = o.days || 1, B = o.twd || 0, out = [], used = new Set(), been = l => S.stamps.includes(l.id), all = LOCS.filter(l => isJapanLoc(l) === !!o.jp && trCan(l).ok), own = LOCS.filter(trOwn);
  const sea = new Set(TR_WEEK.filter(x => x.s === seasonNow().i).flatMap(x => x.ids)), fest = festivalsToday().some(f => f.f.id === 'yuanxiao') ? 'pingxi' : '', day = dayNum(gDay()), rnd = l => { let h = Math.imul(LOCS.indexOf(l) + 7, 2654435761) ^ Math.imul(day, 40503); h ^= h >>> 13; return (h >>> 0) % 100 / 100; };
  const good = typeof rateOf === 'function' ? all.filter(l => (rateOf(l.id) || {}).avg >= 4) : [], R = o.jp ? 400 : days === 1 ? 25 : 60;
  const val = new Map(all.map(l => [l, (been(l) ? 0 : 3) + (sea.has(l.id) ? 1.5 : 0) + (l.id === fest ? 3 : 0) + (!been(l) && good.some(g => tfKm(g, l) < 30) ? 1 : 0) + rnd(l) * 2 - tfKm(H, l) / R]));
  const fit = ids => { const D = { ids, days, way: {}, stays: {}, back: 'save', twd: B }, p = trMake(D), q = trQuote(p); return !q.late.length && trSplit(B, q).ok ? { D, p, q, total: trSplit(B, q).total } : null; };
  const build = (a, th) => {
    let best = fit([a.id]); if (!best) return null; const ids = [a.id], want = Math.min(days * 2 + 1, 12);
    for (let last = a; ids.length < want;) {      // 一站一站往下加:近的、同一種風景的、沒去過的先
      const near = all.filter(l => !ids.includes(l.id) && !used.has(l.id)).map(l => [l, tfKm(last, l) + (locHabs(l).includes(th) ? 0 : 12) - val.get(l) * 3]).sort((x, y) => x[1] - y[1]).slice(0, 5);
      const nx = near.map(([l]) => [l, fit(ids.concat(l.id))]).find(x => x[1]); if (!nx) break; ids.push(nx[0].id); best = nx[1]; last = nx[0];
    }
    return best;
  };
  const top = Object.keys(TR_TH).map(th => [th, all.filter(l => locHabs(l)[0] === th).sort((x, y) => val.get(y) - val.get(x))]).filter(x => x[1].length).sort((x, y) => val.get(y[1][0]) - val.get(x[1][0]));
  for (const [th, L] of top) {
    if (out.length >= 3) break; let n = 0;
    for (const a of L) { if (used.has(a.id) || n++ > 8) continue; const r = build(a, th); if (r) { r.D.ids.forEach(i => used.add(i)); out.push(Object.assign(r, { e: TR_TH[th][0], t: TR_TH[th][1] })); break; } }
  }
  if (out.length < 2 && !o.jp && own.length) { const l = own.find(x => !used.has(x.id)); const r = l && fit([l.id]); if (r) out.push(Object.assign(r, { e: '🚶', t: '在家附近玩' })); }      // 0 元也有地方去
  return out;
}
/** 第一趟:隔壁區最近、錢夠的一站;住在 6 個離島就在自己的島上 */
function trFirst(twd) {
  const H = homeArea(), mk = l => { const D = { ids: [l.id], days: 1, way: {}, stays: {}, back: 'save', twd }, p = trMake(D), q = trQuote(p), s = trSplit(twd, q); return s.ok && !q.late.length ? { e: '🎒', t: '第一趟旅行', D, p, q, total: s.total } : null; };
  const L = LOCS.filter(l => !isJapanLoc(l) && trCan(l).ok).sort((a, b) => tfKm(H, a) - tfKm(H, b)); if (!TR_ISLE.includes(H.k)) for (const l of L.filter(l => !trOwn(l)).slice(0, 12)) { const r = mk(l); if (r && r.q.car.twd) return r; }
  return mk(L.find(trOwn));
}

/* ---------- 住的地方 ---------- */
const TR_PART = { 北部: '基隆市 台北市 新北市 桃園市 新竹市 新竹縣', 中部: '苗栗縣 台中市 彰化縣 南投縣 雲林縣', 南部: '嘉義市 嘉義縣 台南市 高雄市 屏東縣', 東部: '宜蘭縣 花蓮縣 台東縣', 離島: '澎湖縣 金門縣 連江縣' };
/** 現在可不可以換住的地方 → { ok, why } */
function liveCan() {
  const T = S.settings || {}; if (!homeArea()) return { ok: true }; if (S.trip) return { ok: false, why: '旅行還沒結束,回到家再改。' }; if (bankOwe() > 0) return { ok: false, why: '先把銀行的錢還[ㄏㄨㄢˊ]完,再改住的地方。' };
  const n = dayNum(gDay()); if (n - dayNum(T.live0 || gDay()) < TR_LIVE[0]) return { ok: true };
  const w = TR_LIVE[1] - (n - dayNum(T.liveDay || T.live0)); return w > 0 ? { ok: false, why: `再等 ${w} 天就能改。` } : { ok: true };
}
/** 記下住的地方 */
function liveSet(k) { const T = S.settings; if (!areaBy(k) || !liveCan().ok) return false; if (!homeArea()) T.live0 = gDay(); else if (T.live !== k) T.liveDay = gDay(); T.live = k; save(); return true; }
/** 新玩家:還沒去過任何地方 */
const trNew = () => !S.stamps.length && !S.friends.length && !Object.keys(S.played || {}).length && !Object.keys(S.prog || {}).length;
/** 新手大禮包,只領一次;舊玩家不送錢 → 新玩家 true */
function trKit() { if (S.kit) return false; const n = trNew(); S.kit = 1; if (n) { wallet().twd += 100; if (!S.outfits.includes('背包')) S.outfits.push('背包'); } if (typeof stampSync === 'function') stampSync(); save(); return n; }

/* ==================== 畫面 ==================== */
const trE = (k, t) => [k === 'a' ? '🟠' : '⚪', S.eels[k].name, t];
const trFmt = (o, long) => { const f = (n, c) => long ? gmTxt(n, c) : money(n, c), a = [o.twd && f(o.twd, 'twd'), o.jpy && f(o.jpy, 'jpy')].filter(Boolean); return a.join('加') || '不用錢'; };
/** 一頁:標題 + 自動排的內容區 */
function trPage(title, html, back, cls = '') {
  const sc = screen('bg-map tr', `<div class="title tr-tt">${zh(title)}</div><div class="tr-pg ${cls}">${html}</div>`);
  if (back) backBtn(sc, back); midTitle(sc.querySelector('.tr-tt')); return sc;
}
const trB = (label, fn, cls = '') => { const b = btn(label, 0, 0, fn, cls); b.classList.add('tr-b'); return b; };
function trCard(html, fn, on) { const b = document.createElement('button'); b.className = 'tcard' + (on ? ' on' : ''); b.innerHTML = html; b.onpointerdown = () => SND.pop(); b.onclick = fn; return b; }
/** 視窗:rows 是內容,bs = [[按鈕字, 做什麼, 樣式]];按了就先關掉,連按不會做兩次 */
function trAsk(title, html, bs, close = '取消', onClose) {
  const o = overlay(title, html, onClose, close), pf = o.querySelector('.pf'); o.classList.add('tr-ov'); if (bs.length) pf.lastChild.classList.remove('go');
  bs.slice().reverse().forEach(([t, f, c]) => pf.prepend(btn(t, 0, 0, () => { if (!o.isConnected) return; o.remove(); f(); }, c || ''))); return o;
}
const trRow = (t, bg) => `<div class="row tr-r"${bg ? ` style="background:${bg}"` : ''}>${zh(t)}</div>`;
const trKV = (a, b) => `<div class="row tr-r tr-kv"><span>${zh(a)}</span><b>${zh(b)}</b></div>`;
/** 第一次才出現的一行說明 */
const trTip = (k, t) => trSeen(k) ? '' : `<div class="tr-tip">💡 ${zh(t)}</div>`;

/* ---------- 選住的地方 ---------- */
function liveMap() {
  const X = x => ((x - 118) * 91.6).toFixed(1), Y = y => ((26.5 - y) * 100).toFixed(1), C = { 北部: '#8fcbe8', 中部: '#ffd98a', 南部: '#f7ad8f', 東部: '#a5d79a', 離島: '#d3b7e6' };
  return `<svg viewBox="0 0 390 475" class="tr-map">${TWDATA.map(c => { const n = c.n === '桃園縣' ? '桃園市' : c.n, p = Object.keys(TR_PART).find(k => TR_PART[k].includes(n)); return `<g data-p="${p}" fill="${C[p]}">${c.r.map(r => { let d = ''; for (let i = 0; i < r.length; i += 2) d += (i ? 'L' : 'M') + X(r[i]) + ' ' + Y(r[i + 1]); return `<path d="${d}Z" stroke="#fff" stroke-width="1.2"/>`; }).join('')}</g>`; }).join('')}</svg>`;
}
/** 現在不能改住家的原因;可以改就是空字串(設定畫面用) */
const liveWhy = () => liveCan().why || '';
/** 選住在哪裡:哪一邊 → 哪個縣市 → 靠近哪個景點 → 確認。o.set = 從設定改;選完呼叫 cb() */
function livePick(cb, o = {}) {
  const can = liveCan(); if (!can.ok) { trAsk('住的地方', trRow(can.why), [], '知道了', cb); return say(can.why, 'guide'); }
  const old = homeArea(); let part = old && Object.keys(TR_PART).find(k => TR_PART[k].includes(old.cn)), cn = old && old.cn, pg = 0;
  const ask = (t, s) => { say(t, 'guide'); return `<div class="tr-step">${zh(`第${s}步,共3步`)}</div>`; };
  const s1 = () => {
    const sc = trPage('你住在台灣的哪一邊?', ask('你住在台灣的哪一邊?', 1) + `<div class="tr-two">${liveMap()}<div class="tr-col"></div></div>`, o.set ? cb : null), col = sc.querySelector('.tr-col');
    const go = p => { part = p; s2(); }; Object.keys(TR_PART).forEach(p => { const b = trB(p, () => go(p), 'big' + (p === part ? ' go' : '')); b.dataset.k = p; col.appendChild(b); });
    col.appendChild(trCard(zh('我不住在台灣'), () => { const t = '那就選一個喜歡的地方,當你們在台灣的家!'; sc.querySelector('.tr-step').innerHTML = zh(t); say(t, 'guide'); }));
    sc.querySelectorAll('.tr-map [data-p]').forEach(g => { g.onclick = () => { SND.pop(); go(g.dataset.p); }; });
  };
  const s2 = () => {
    const sc = trPage('哪一個縣市?', ask('哪一個縣市?', 2) + '<div class="tr-grid"></div>', s1), g = sc.querySelector('.tr-grid');
    TR_PART[part].split(' ').forEach(c => { const b = trB(c, () => { cn = c; pg = 0; s3(); }, 'big' + (c === cn ? ' go' : '')); b.dataset.k = c; g.appendChild(b); });
  };
  const s3 = msg => {
    const A = areas().filter(a => a.cn === cn), N = 6, all = A.length + 1, n = Math.ceil(all / N), t = msg || '你家靠近哪裡?';
    const sc = trPage('你家靠近哪裡?', ask(t, 3) + (msg ? `<div class="tr-tip">${zh(msg)}</div>` : '') + '<div class="tr-cards c3"></div><div class="tr-foot2"></div>', s2), g = sc.querySelector('.tr-cards'), f = sc.querySelector('.tr-foot2');
    A.concat(null).slice(pg * N, pg * N + N).forEach(a => {
      if (!a) return g.appendChild(trCard(`<b>${zh('都不靠近')}</b>`, () => { pg = 0; s3('沒關係,選一個離你家最近的地方就好。'); }));
      const ls = a.ids.map(locBy), b = trCard(`<span class="tr-pic">${cardPic(ls[0], 84)}</span><b>${zh('靠近' + ls.slice(0, 2).map(l => l.n).join('、'))}</b><small>${zh(a.n)}</small>`, () => s4(a), old && a.k === old.k); b.dataset.k = a.k; g.appendChild(b);
    });
    if (pg) f.appendChild(trB('◀ 上一頁', () => { pg--; s3(); })); f.appendChild(trB('先幫我選', () => s4(A[0]))); if (pg < n - 1) f.appendChild(trB('下一頁 ▶', () => { pg++; s3(); }));
  };
  const s4 = a => {
    const t = `我們住在${a.k},對嗎?`, sc = trPage('我們的家', `<div class="tr-us"><i>${eelSVG('a', S.eels.a.outfit, 130)}</i><i>${eelSVG('b', S.eels.b.outfit, 130)}</i></div><div class="tr-big">${zh(t)}</div><div class="tr-foot2"></div>`, () => s3()), f = sc.querySelector('.tr-foot2'); say(t, 'eelA');
    f.appendChild(trB('再選一次', s1)); f.appendChild(trB('對,就住這裡!', () => { liveSet(a.k); if (!trKit()) return cb(); const m = '家人送我們新手大禮包!'; trAsk(m, trRow('💰 旅費 100 元') + trRow('📖 旅行護照') + trRow('🎒 背包'), [], '謝謝!', cb); SND.ok(); say(m, 'eelA'); }, 'big go'));
  };
  s1();
}

/* ---------- 還錢、借錢 ---------- */
/** 還錢小幫手:還差多少、大約幾關、3 個能直接過去賺錢的地方 */
function loanHelp() {
  const n = bankOwe() || famOwe(); trOwe().tip = gDay(); save();
  const t = n ? `還差 ${n} 元,大約再過 ${trLv(n)} 關。` : '這些地方都能賺錢。';
  trAsk('怎麼賺錢?', trRow(t, '#fff7d6'), [['🚶 家附近的景點', () => tripHome({ own: 1 }), 'go'], ['🏘️ 小鎮的訂單', () => town()], ['🎮 遊戲廳', () => miniGames()]], '關閉').querySelector('.pf').classList.add('tr-v'); say(t, 'guide');
}
/** 借錢以前先算清楚,再選「需要」或「想要」→ cb(1 需要 | 0 想要);不能借就說原因。銀行的一般借款也用這個 */
function loanShow(n, cb, home) {
  const r = loanCheck(n, home); if (!r.ok) { say(r.why, 'guide'); return trAsk('現在不能借', trRow(r.why), [], '知道了'); }
  const go = () => {
    trAsk('借錢以前先算算看', trKV('這次借', n + '元') + trKV('總共要還[ㄏㄨㄢˊ]', `${r.owe}元(利息${r.owe - n}元)`) + trKV('大約要過', r.lv + '關') + trRow(`${LOAN_DAYS} 天內要還[ㄏㄨㄢˊ]。還[ㄏㄨㄢˊ]清以前,只能去自己住的那一區。`, '#fff7d6') + trRow('這是需要,還是想要?'), [['需要', () => cb(1), 'go'], ['想要', () => cb(0)]], '先不借');
    say(`總共要還[ㄏㄨㄢˊ] ${r.owe} 元。這是需要,還是想要?`, 'guide');
  };
  if (trSeen('loan')) go(); else dialog([trE('a', '出門以前,要先留好回家的錢。花錢以前先想想:這個是需要,還是想要?'), trE('b', '借錢要找銀行[ㄏㄤˊ]這種合法的地方,先問清楚要還[ㄏㄨㄢˊ]多少、什麼時候還[ㄏㄨㄢˊ]。真實世界裡,小朋友不能自己跟銀行[ㄏㄤˊ]借錢,一定要先跟爸爸媽媽說。'), trE('a', '高利貸就是利息非常高的借錢,會越欠越多。有人說「很快就能借,不用問大人」,不要答應[ㄧㄥˋ],馬上告訴爸爸媽媽或老師。')], go);
}
/** 還家人錢 */
function famBack(next) {
  const n = Math.min(famOwe(), wallet().twd), t = `跟家人借的還有 ${famOwe()} 元。`; trOwe().tip = gDay(); save();
  if (!n) { trAsk('跟家人借的', trRow(t) + trRow('錢包現在沒有錢,賺到再還[ㄏㄨㄢˊ]就好。'), [], '知道了', next); return; }
  const pay = m => { famPay(m); SND.ok(); const x = famOwe() ? `謝謝你!還有 ${famOwe()} 元。` : '謝謝你,都還[ㄏㄨㄢˊ]清了!'; toast(x, 2200); say(x, 'guide'); next && next(); }, h = Math.ceil(n / 2);
  trAsk('跟家人借的', trRow(t) + trRow(`錢包有 ${wallet().twd} 元,可以先還[ㄏㄨㄢˊ] ${n} 元。`), [[`還[ㄏㄨㄢˊ] ${n} 元`, () => pay(n), 'go'], ...(h < n ? [[`還[ㄏㄨㄢˊ] ${h} 元`, () => pay(h)]] : [])], '下次再還[ㄏㄨㄢˊ]', next); say(t, 'guide');
}
/** 一天最多提醒一次還錢 */
function trRemind(next) {
  if (trOwe().tip === gDay()) return next(); if (famOwe() > 0 && wallet().twd > 0) return famBack(next); next();
}

/* ---------- 錢不夠、小錢包 ---------- */
let trHit = { k: '', t: 0 };
/** 買東西(畫面):o = { k, n, c, x, label };付成功才 cb(),取消就什麼都不做。0.7 秒內連按同一個不算 */
function trBuy(o, cb) {
  const key = [o.k, o.x, o.n].join('|'), now = performance.now(); if (trHit.k === key && now - trHit.t < 700) return;
  const r = trPay(o.k, o.n, o.c, o.x, o.o); if (r.ok) { trHit = { k: key, t: now }; return cb && cb(); }
  trShort(o, r, x => trBuy(Object.assign({}, o, { o: x }), cb));
}
/** 錢不夠的視窗:加進預算 → 提款機 → 家人(只有住宿);日圓可以當場換;買東西可以用回家的車錢 */
function trShort(o, r, again) {
  const { c, lack } = r, W = wallet(), A = acctOf(c), t = S.trip, bed = o.k === 'bed', bs = [], own = t ? t.env.own : W; let h = `還差 ${money(lack, c)}。`, more = '';
  if (t && W[c] > 0) { const n = Math.min(lack, W[c]); bs.push([`👛 從錢包拿 ${money(n, c)}`, () => { trAdd(n, 'wallet', c); again(); }, 'go']); }
  else if (A.bal > 0) { const n = Math.min(lack, A.bal); more += trRow('領錢以前想想看:這個是需要,還是想要?'); bs.push([`🏦 提款機領 ${money(n, c)}`, () => { trAdd(n, 'bank', c); again(); }, 'go']); }
  if (c === 'jpy') { const x = Math.ceil(lack / 100), k = fxCostTWD(x); if (own.twd + (t ? W.twd : 0) >= k) bs.push([`💱 用 ${k} 元換 ${x * 100} 円`, () => { trFx(x); again(); }, bs.length ? '' : 'go']); else if (!W.jpy && !A.bal && bank().bal > 0) bs.push([`🏦 提款機領 ${money(Math.min(bank().bal, k), 'twd')}`, () => { trAdd(Math.min(bank().bal, k - own.twd - (t ? W.twd : 0)), 'bank'); again(); }]); }
  if (bed && t && !bs.length) {
    const n = c === 'jpy' ? Math.ceil(lack / fxRate()) : lack, f = famAsk('bed', n); more += trRow('住一晚是「想要」,不是「需要」。可以換便宜的住宿,或是回家,下次再來。', '#fff7d6');
    if (f.ok) bs.push([`🏡 請家人先付 ${n} 元`, () => { const x = c === 'jpy' ? famLend('bed', 0, lack) : famLend('bed', lack); if (x) { trAdd(lack, 'wallet', c); again(); } }]); else more += trRow('家人說:「' + f.why + '」');
  }
  if (t && !bed && o.k !== 'car' && t.back[c] >= lack) {
    if (t.back.lock) more += trRow('這一趟的回家車錢先鎖起來了,不能拿來買東西。');
    else { more += trRow(`${t.back[c]} ${CUR[c].u}是回家的車錢。你要買的這個是需要,還是想要?`, '#ffe9d6'); bs.push(['需要,用車錢', () => again({ back: 1, need: 1 })], ['想要,用車錢', () => again({ back: 1, need: 0 })]); }
  }
  if (!bs.length && !bed) more += trRow('現在錢不夠,沒關係。過關就能賺錢。');
  trAsk('錢不夠', trRow((o.label ? o.label + ',' : '') + h, '#fff7d6') + more, bs, bed ? '先不要' : o.k === 'car' ? '先不去' : '不買了').querySelector('.pf').classList.add('tr-v'); say(h, 'guide');
}
/** 小錢包:4 個信封、錢包、跟家人借的 */
function purse() {
  const t = S.trip, W = wallet(), both = o => trFmt(o).replace('不用錢', '0 元'), E = t && t.env, row = (ic, n, o, x) => `<div class="row tr-r tr-kv"><span>${ic} ${zh(n)}${x ? `<small>${zh(x)}</small>` : ''}</span><b>${zh(both(o))}</b></div>`;
  const box = src => () => {
    const jp = t && isJapanLoc(trPt(t.at)), c = jp && (src === 'bank' ? acctOf('jpy').bal : W.jpy) > 0 ? 'jpy' : 'twd', have = src === 'bank' ? acctOf(c).bal : W[c], q = (c === 'jpy' ? [100, 500, 1000] : [10, 50, 100]).filter(n => n < have).concat(have || []);
    const fx = src === 'fx' ? [1, 5, 10].filter(h => fxCostTWD(h) <= (E ? E.own.twd : 0) + W.twd).map(h => [`${h * 100} 円,要 ${fxCostTWD(h)} 元`, () => { trFx(h); SND.ok(); purse(); }]) : null;
    const T = { wallet: '加進預算', bank: '提款機', fx: '換日圓' }[src], m = src === 'bank' ? '這是需要,還是想要?想好了再領。' : src === 'fx' ? '要換多少日圓?' : '要從錢包拿多少到零用錢?';
    trAsk(T, trRow(m) + (src === 'fx' ? '' : trKV(src === 'bank' ? '活期存款' : '錢包', money(have, c))), fx || q.map(n => [money(n, c), () => { trAdd(n, src, c); SND.ok(); purse(); }]), '返回', purse); say(m, 'guide');
  };
  const h = (t ? trTip('env', '出門的錢分成 4 個信封,買東西用零用錢。') + row('🚌', '車錢', E.car, t.back.twd || t.back.jpy ? `裡面有${trFmt(t.back)}是回家用的` : '') + row('🏨', '住宿', E.bed) + row('🎟️', '門票', E.gate) + row('👛', '零用錢', E.own) : '') + row('💰', '錢包', W);
  const f = famOwe(), o = trAsk('小錢包', h + (f ? trKV('跟家人借的', `還有 ${f} 元`) : ''), [...(t && (W.twd > 0 || W.jpy > 0) ? [['➕ 加進預算', box('wallet'), 'go']] : []), ...(bank().bal > 0 || acctOf('jpy').bal > 0 ? [['🏦 提款機', box('bank')]] : []), ...((E ? E.own.twd : 0) + W.twd >= fxCostTWD(1) ? [['💱 換日圓', box('fx')]] : []), ...(f ? [['還[ㄏㄨㄢˊ]錢', () => famBack(purse)]] : [])], '關閉');
  o.classList.add('tr-purse'); const again = () => { const b = document.querySelector('.tr-pb'); if (b) b.replaceWith(purseBtn()); }; again();
}
/** 小錢包按鈕(左上角);sc 沒給就只回傳按鈕 */
function purseBtn(sc) { const jp = S.trip && isJapanLoc(trPt(S.trip.at)), b = btn('👛 ' + money(trLeft(jp ? 'jpy' : 'twd'), jp ? 'jpy' : 'twd'), 14, 14, purse, 'bk tr-pb'); b.style.zIndex = 6; return sc ? put(sc, b) : b; }

/* ---------- 出發前 ---------- */
let trH = null;      // 出發前選好的 { twd, days, i 第幾張, key }
const trDays = n => n === 1 ? '當[ㄉㄤˋ]天來回' : `${n}天${n - 1}夜`;
/** 「旅行去!」:旅行中就接著走,不然選一個行程出發。o.own 只看家附近 */
function tripHome(o = {}) {
  if (S.trip) { return tripRoad(); }
  if (!homeArea()) return trNew() ? livePick(() => tripHome()) : dialog([trE('a', '「旅行去!」不一樣了!現在要先買票,再從家裡出發。'), trE('b', '以前拿到的東西全部都在。先告訴我,我們住在哪裡?')], () => livePick(() => tripHome()));
  trKit(); trRemind(() => trChoose(o));
}
function trChoose(o = {}) {
  const W = wallet().twd, debt = bankOwe(), key = [gDay(), W, S.settings.live, debt, S.stamps.length].join();
  if (!trH || trH.key !== key) trH = { key, twd: W <= 200 ? W : Math.max(200, Math.ceil(W / 20) * 10), days: 1, i: 0, L: null };
  const H = trH, first = trNew() && !(S.trips || []).length;
  if (!H.L) { H.L = trPlans({ twd: H.twd, days: debt ? 1 : H.days }); if (first && H.days === 1) { const f = trFirst(H.twd); if (f) H.L = [f].concat(H.L.filter(x => !x.D.ids.includes(f.D.ids[0]))).slice(0, 3); } }
  if (o.own || debt) { const l = LOCS.filter(trOwn), ok = H.L.every(x => x.D.ids.every(id => trOwn(locBy(id)))); if (!ok) H.L = trPlans({ twd: H.twd, days: 1 }).filter(x => x.D.ids.every(id => trOwn(locBy(id)))); if (!H.L.length) { const D = { ids: [l[0].id], days: 1, way: {}, stays: {}, back: 'save', twd: H.twd }, p = trMake(D), q = trQuote(p); H.L = [{ e: '🚶', t: '在家附近玩', D, p, q, total: 0 }]; } H.i = 0; }
  const L = H.L, rs = S.resume && locBy(S.resume.loc), sc = trPage('🧳 旅行去!', `<div class="tr-top"></div>${debt ? `<div class="tr-tip">${zh(`先把銀行的錢還[ㄏㄨㄢˊ]完,才能去遠的地方。還差 ${debt} 元,大約再過 ${trLv(debt)} 關。`)}</div>` : first ? `<div class="tr-tip">${zh('選一個地方,買票,出發!')}</div>` : ''}<div class="tr-cards c3"></div><div class="tr-foot2 tr-alt"></div><div class="tr-foot2 tr-main"></div>`, () => home());
  const top = sc.querySelector('.tr-top'), cs = sc.querySelector('.tr-cards'), alt = sc.querySelector('.tr-alt'), mn = sc.querySelector('.tr-main');
  top.appendChild(trB(`👛 帶 ${H.twd} 元,${trDays(H.days)}`, () => trBudget(H.twd, H.days, (n, d) => { H.twd = n; H.days = d; H.L = null; H.i = 0; trChoose(); })));
  if (rs && GAMES[S.resume.g]) top.appendChild(trB(`▶ 接著玩${rs.n}`, () => runLevel(rs), 'ok'));
  const draw = () => {
    cs.innerHTML = ''; L.forEach((x, i) => cs.appendChild(trCard(`<span class="tr-pic">${cardPic(locBy(x.D.ids[0]), 100)}</span><b>${x.e} ${zh(x.t)}</b><span>${zh(x.D.ids.slice(0, 3).map(id => locBy(id).n).join('、') + (x.D.ids.length > 3 ? `…共${x.D.ids.length}站` : ''))}</span><em>${zh(x.total ? `大約 ${x.total} 元` : '不用錢')}</em>${x.src ? `<small>${zh(x.w)}</small>` : ''}`, () => { H.i = i; draw(); }, i === H.i)));
    if (!L.length) cs.innerHTML = `<div class="tr-tip">${zh('這些錢和天數,還排不出行程。換一個天數,或多帶一點錢看看。')}</div>`;
    go.disabled = see.disabled = !L.length;
  };
  const go = trB('▶ 出發!', () => { const x = L[H.i]; if (x) trLeave(Object.assign({}, x.D, { twd: Math.max(H.twd, x.total) })); }, 'big go'), see = trB('📋 看行程', () => trPlan(Object.assign({}, L[H.i].D)));
  mn.append(see, go);
  if (debt) alt.append(trB('🏦 去還錢', () => { home(); bankMenu('loan'); }), trB('💰 怎麼賺錢', loanHelp));
  else {
    alt.append(trB('🗺️ 自己排', () => trMap({ ids: [], days: H.days, way: {}, stays: {}, back: 'save', twd: H.twd })));
    if (typeof tourList === 'function') alt.append(trB('🧭 跟團', () => trTours(H)));
    alt.append(trB('📕 旅行護照', () => passport(() => trChoose())));
    alt.append(trB('📅 本週推薦', () => { const w = trWeek(), D = { ids: w.ids.slice(), days: w.d, way: {}, stays: {}, back: 'save', twd: 0 }, p = trMake(D), q = trQuote(p), n = trSplit(0, q).total; D.twd = Math.min(wallet().twd, Math.max(n, H.twd)); trWeekShow(w, D, n); }));
  }
  draw(); purseBtn(sc); say(debt ? '先把銀行的錢還[ㄏㄨㄢˊ]完,才能去遠的地方。' : '想去哪裡玩?', 'guide');
}
function trWeekShow(w, D, n) {
  const have = wallet().twd; trAsk('📅 ' + w.t, trRow(w.ids.map(id => locBy(id).n).join('、') + ',' + trDays(w.d)) + trRow(w.w) + trKV('大約要', n + '元') + (n > have ? trRow(`還差 ${n - have} 元,大約再過 ${trLv(n - have)} 關。沒跟到也沒關係,以後會再輪到。`) : '') + `<small class="tr-src">${zh('資料:' + w.src)}</small>`, [[n > have ? '看行程' : '就去這裡', () => trPlan(D), 'go']], '返回'); say(w.t + '。' + w.w, 'guide');
}
/** 選預算和天數 */
function trBudget(twd, days, cb, min = 0) {
  const W = wallet().twd; let n = Math.min(W, Math.max(min, twd)), d = days;
  const o = trAsk('帶多少錢?去幾天?', `<div class="tr-money"><b id="trn"></b><input type="range" id="trs" min="${min}" max="${W}" step="1" value="${n}" aria-label="${plain('帶多少錢')}"></div>${trRow(`錢包裡有 ${W} 元。沒花完的會放回錢包。`)}<div class="tr-days"></div>`, [['✔ 好了', () => cb(n, d), 'go']]);
  const N = o.querySelector('#trn'), R = o.querySelector('#trs'), D = o.querySelector('.tr-days'), dr = () => { N.innerHTML = zh(n + '元'); D.innerHTML = ''; [1, 2, 3, 5, 7].forEach(x => D.appendChild(trB(x === 1 ? '當[ㄉㄤˋ]天來回' : x + '天', () => { d = x; dr(); }, x === d ? 'go' : ''))); };
  R.oninput = () => { n = Math.max(min, +R.value >= W - 4 ? W : Math.round(+R.value / 5) * 5); N.innerHTML = zh(n + '元'); }; dr();
}
/** 出發:錢放進信封,去第一站 */
function trLeave(D) {
  const r = trStart(trMake(D)); if (!r.ok) { const t = r.why || (r.lack ? `還差 ${r.lack} 元,大約再過 ${trLv(r.lack)} 關。` : ''); if (!t) return; toast(t, 2600); return say(t, 'guide'); }
  trH = null; SND.ok(); trStep(0);
}
/** 跟團 */
function trTours(H) {
  const L = tourList({ home: homeArea(), here: trHere() }).filter(T => T.c !== 'jpy' && T.ids.every(id => trCan(locBy(id)).ok)), W = wallet().twd;
  const sc = trPage('🧭 跟團', `<div class="tr-tip">${zh('團費已經有車票、住宿和門票。吃的和紀念品要自己買。')}</div><div class="tr-cards c3 scroll"></div>`, () => trChoose()), g = sc.querySelector('.tr-cards');
  L.forEach(T => g.appendChild(trCard(`<b>${zh(T.n)}</b><span>${zh(T.ids.map(id => locBy(id).n).join('、'))}</span><small>${zh(T.d || '')}</small><em>${zh(trDays(T.days) + ',' + gmTxt(T.fee))}</em>${T.fee > W ? `<small>${zh(`還差 ${T.fee - W} 元`)}</small>` : ''}`, () => {
    if (T.fee > W) { const t = `還差 ${T.fee - W} 元,大約再過 ${trLv(T.fee - W)} 關。`; toast(t, 2400); return say(t, 'guide'); }
    trBudget(Math.max(T.fee, H.twd), T.days, n => trLeave({ ids: T.ids.slice(), days: T.days, way: {}, stays: {}, back: 'save', twd: n, tour: { g: T.g, days: T.days, fee: T.fee, c: 'twd' } }), T.fee);
  }))); say('想跟哪一團?', 'guide');
}

/* ---------- 排行程 ---------- */
const trD0 = D => D.mid ? trSt() : null;
const trSum4 = () => { const E = S.trip.env, o = tr0(); Object.values(E).forEach(b => { o.twd += b.twd; o.jpy += b.jpy; }); return o; };
/** 預算表上的第幾天 → 還沒加上路上過夜以前的第幾天(D.stays 用這個) */
const trKey = (q, day) => day - q.legs.reduce((n, x) => n + (x.kind !== 'back' && x.day < day ? x.night.length : 0), 0);
const trSame = D => JSON.stringify([D.ids, D.days, D.way, D.stays, D.back]);
/** 旅行中換行程的起點:把現在還沒走的行程變成 D;沒改以前(D.k0)就照原本的 */
function trMid() {
  const t = S.trip, r = trRest(), q = trQuote(r, trSt()), at = d => (r.stops.filter(x => x.day <= d).pop() || {}).id || t.at;
  const D = { mid: 1, ids: r.stops.map(x => x.id), days: trKey(q, t.days), way: Object.fromEntries(r.stops.map(x => [x.id, x.way])), stays: Object.fromEntries(r.stays.map(x => [trKey(q, x.day), { at: x.at === 'stay:' + at(x.day) ? 'here' : x.at, k: x.k === 'home' ? 'cheap' : x.k, way: x.way }])), back: t.back.way };
  D.k0 = trSame(D); return D;
}
/** 這個行程錢夠不夠 → { p, q, ok, lack(台幣), rest 剩下的零用錢 } */
function trCheck(D) {
  const st = trD0(D), p = D.mid && D.k0 === trSame(D) ? trRest() : trMake(D, st); if (D.mid) p.tour = S.trip.tour; const q = trQuote(p, st || undefined);
  if (!D.mid) { const s = trSplit(D.twd, q); return { p, q, ok: s.ok, lack: s.lack || 0, total: s.total, rest: s.ok ? s.own : tr0() }; }
  const h = trSum4(); h.twd += q.refund.twd; h.jpy += q.refund.jpy; const L = trCover(h, q.need); return { p, q, ok: q.need.twd <= h.twd && q.need.jpy <= h.jpy, lack: L.twd + Math.ceil(L.jpy / fxRate()), total: q.need.twd, rest: { twd: Math.max(0, h.twd - q.need.twd), jpy: Math.max(0, h.jpy - q.need.jpy) } };
}
/** 在地圖上一站一站點 */
function trMap(D) {
  const n = D.ids.length, now = n ? trCheck(D) : null, last = n ? D.ids[n - 1] : D.mid && locBy(S.trip.at) ? S.trip.at : (homeArea().ids[0]), M = new Map(), look = l => { if (!M.has(l)) M.set(l, trCheck(Object.assign({}, D, { ids: D.ids.concat(l.id) }))); return M.get(l); };
  MAPC = isJapanLoc(locBy(last)) ? 'jp' : 'tw'; const f = document.createElement('div'); f.className = 'tr-mf'; f.innerHTML = `<div>${zh(n ? D.ids.map((id, i) => `${i + 1} ${locBy(id).n}`).join(' → ') : '點地圖上的地方,加進行程。')}${now ? `<b>${zh(now.ok ? `大約 ${now.total} 元` : `還差 ${now.lack} 元`)}</b>` : ''}</div>`;
  const redo = ids => { D.ids = ids; trMap(D); }; if (n || D.mid) f.appendChild(trB('✔ 排好了', () => trPlan(D), 'go'));
  mapPick({ title: '選要去的地方', home: last, foot: f, back: () => D.mid ? trPlan(D) : trChoose(), order: Object.fromEntries(D.ids.map((id, i) => [id, i + 1])),
    lv: l => { if (D.ids.includes(l.id)) return 2; if (!trCan(l).ok) return 0; const r = look(l); return !r.ok ? 0 : r.rest.twd + r.rest.jpy / 5 >= 20 ? 2 : 1; },
    note: l => { const c = trCan(l); if (!c.ok) return c.why; if (D.ids.includes(l.id)) return '已經在行程裡了。'; const r = look(l), g = r.q.legs.filter(x => x.b === l.id)[0]; return `車票 ${trFmt(g.all)},門票 ${trFmt({ [locCur(l)]: gatePrice(l) })}。` + (r.ok ? r.q.late.length ? '時間有點趕。' : '' : `還差 ${r.lack} 元,大約再過 ${trLv(r.lack)} 關。`); },
    act: l => {
      if (D.ids.includes(l.id)) return ['✖ 不去了', () => redo(D.ids.filter(x => x !== l.id))]; const c = trCan(l); if (!c.ok) return c.k === 'fam' ? ['還[ㄏㄨㄢˊ]錢', () => famBack(() => trMap(D))] : null;
      const r = look(l), a = D.mid ? 0 : wallet().twd - D.twd; if (r.ok || D.mid) return ['➕ 加進行程', () => redo(D.ids.concat(l.id))]; if (r.lack <= a) return [`➕ 多帶 ${r.lack} 元`, () => { D.twd += r.lack; redo(D.ids.concat(l.id)); }]; return ['💰 怎麼賺錢', loanHelp];
    } });
  const b = stage.querySelector('.mfoot'); if (b) b.classList.add('tr-mft');
}
const trBar = b => { const end = b.end - TR_AM, late = end > 720 && !b.far; return `<div class="tr-bar${late ? ' late' : ''}"><i>${b.parts.map(p => `<u class="${p.k}" style="flex:${p.m}"></u>`).join('')}<u style="flex:${Math.max(0, 720 - b.parts.reduce((t, p) => t + p.m, 0))}"></u></i><small>${zh(late ? '今天時間不夠了' : end >= 720 ? '時間剛剛好' : '還剩' + trHM(720 - end))}</small></div>`; };
const trLegTx = x => { const s = [...new Set(x.w.seg.filter(s => s.m !== 'walk' || x.w.seg.length === 1).map(s => RIDE[s.m][1]))]; return x.tr ? '坐遊覽車' : s.join('、') || '走路'; };
/** 行程和預算表;D.mid = 旅行中換行程 */
function trPlan(D) {
  const r = trCheck(D), q = r.q, W = wallet().twd; if (!D.mid && !r.ok && D.twd + r.lack <= W) { D.twd += r.lack; return trPlan(D); }
  const redo = f => () => { f(); trPlan(D); }, sc = trPage(D.mid ? '換行程' : '行程和預算', `<div class="tr-two w"><div class="tr-list scroll"></div><div class="tr-side"></div></div>`, () => D.mid ? tripRoad() : trChoose()), li = sc.querySelector('.tr-list'), sd = sc.querySelector('.tr-side');
  const line = (h, bs, c = '') => { const e = document.createElement('div'); e.className = 'tr-ln ' + c; e.innerHTML = `<div>${h}</div>`; bs.forEach(b => e.appendChild(b)); li.appendChild(e); }; let day = 0;
  const head = d => { while (day < d) { day++; const bs = q.bars.filter(b => b.day === day); if (bs.length) { const e = document.createElement('div'); e.className = 'tr-dy'; e.innerHTML = `<b>${zh(`第${day}天`)}</b>` + bs.map(trBar).join(''); if (q.late.includes(day)) e.appendChild(trB('怎麼辦?', () => trLate(D, day), 'go')); li.appendChild(e); } } };
  day = q.bars[0].day - 1;
  const beds = d => { while (q.stays.length > bi && q.stays[bi].day < d) { head(q.stays[bi].day); trBedLine(q.stays[bi++]); } }; let bi = 0;
  q.legs.forEach(x => {
    beds(x.day); head(x.day); const a = trPt(x.a), b = trPt(x.b), ws = x.tr ? [] : trWays(a, b), set = w => { if (x.kind === 'go') D.way[x.b] = w; else if (x.kind === 'back') D.back = w; else (D.stays[trKey(q, x.day)] = Object.assign({ at: x.b, k: 'cheap' }, D.stays[trKey(q, x.day)])).way = w; };
    line(`${RIDE[x.tr ? 'tour' : x.w.m][0]} ${zh(x.kind === 'back' ? '回家' : '去' + x.to)}<small>${zh(`${trLegTx(x)},${trHM(trMins(x.w))},${x.tr ? '團費裡有' : trFmt(x.all)}`)}${x.night.length ? '<br>' + zh(`路上在${x.night.map(n => n.n).join('、')}住一晚`) : ''}</small>`, ws.length > 1 ? [trB('換車', () => trWayPick(x, ws, w => { set(w); trPlan(D); }, w => { const o = JSON.stringify(D); set(w); const c = trCheck(D); Object.assign(D, { stays: {}, way: {} }, JSON.parse(o)); const e = c.q.bars.find(z => z.day === x.day); return e ? TR_PM - e.end : 0; }))] : [], 'ride');
    if (x.kind === 'go') { const l = locBy(x.b), g = x.tr ? 0 : gatePrice(l); line(`<span class="tr-pin">${D.ids.indexOf(x.b) + 1}</span>${zh(l.n)}<small>${zh(`玩${trHM(stayMin(l))}${g ? ',門票 ' + money(g, locCur(l)) : ''}`)}</small>`, D.ids.length > 1 || D.mid ? [trB('✖', redo(() => { D.ids = D.ids.filter(z => z !== x.b); }))] : []); }
  }); beds(q.days + 1); head(q.days);
  function trBedLine(s) { line(`🌙 ${zh(trName(s.at))}<small>${zh(s.k === 'home' ? '回家睡,不用錢' : s.n ? `${STAY[s.k][1]},${money(s.n, isJapanLoc(trPt(s.at)) ? 'jpy' : 'twd')}` : '團費裡有')}</small>`, s.n || s.k === 'home' ? [trB('換', () => { const nx = q.stops.find(z => z.day > s.day); trStayPick(s, nx ? locBy(nx.id) : homeArea(), v => { D.stays[trKey(q, s.day)] = v; trPlan(D); }, () => trPlan(D)); })] : [], 'bed'); }
  const kv = (ic, n, o, s) => `<div class="tr-kv"><span>${ic} ${zh(n)}${s ? `<small>${zh(s)}</small>` : ''}</span><b>${zh(trFmt(o).replace('不用錢', '0 元'))}</b></div>`, car = { twd: q.car.twd + q.preT.twd, jpy: q.car.jpy + q.preT.jpy };
  sd.innerHTML = trTip('plan', '出發時,錢會分成 4 個信封。') + kv('🚌', '車錢', car, q.back.twd || q.back.jpy ? `回家要${trFmt(q.back)}` : '') + kv('🏨', '住宿', q.bed) + kv('🎟️', '門票', q.gate) + kv('👛', '零用錢', r.rest) + (r.ok ? '' : `<div class="tr-tip">${zh(`還差 ${r.lack} 元。` + (D.mid ? '' : '可以換便宜的車、換住宿,或少去一站。'))}</div>`);
  if (!D.mid) sd.appendChild(trB(`💰 帶 ${D.twd} 元,${trDays(D.days)}`, () => trBudget(D.twd, D.days, (n, d) => { D.twd = n; D.days = d; trPlan(D); })));
  sd.appendChild(trB('🗺️ 換地方', () => trMap(D)));
  const go = trB(D.mid ? '✔ 就這樣走' : '▶ 出發!', () => { if (!D.mid) return q.late.length ? trLate(D, q.late[0], () => trLeave(D)) : trLeave(D); const f = () => { const x = trReplan(trCheck(D).p); if (x.ok) { SND.ok(); return tripRoad(); } if (x.lack) trShort({ k: 'car', label: '換行程' }, x, f); else if (x.why) toast(x.why, 2600); }; f(); }, 'big go'); go.disabled = !D.mid && !r.ok; sd.appendChild(go);
}
/** 時間不夠的三個辦法:只列真的有用的 */
function trLate(D, day, skip) {
  const over = c => c.q.bars.filter(b => !b.far).reduce((t, b) => t + Math.max(0, b.end - TR_PM), 0), now = trCheck(D), base = over(now), bs = [], tryD = (t, f) => { const N = JSON.parse(JSON.stringify(D)); f(N); const c = trCheck(N); if (over(c) < base) bs.push([t + (c.ok || D.mid ? '' : `(還差 ${c.lack} 元)`), () => { if (!D.mid && !c.ok && N.twd + c.lack <= wallet().twd) N.twd += c.lack; Object.assign(D, N); trPlan(D); }, over(c) ? '' : 'go']); };
  tryD('🚄 換快一點的車', N => { now.q.legs.filter(x => x.day === day && !x.tr).forEach(x => { if (x.kind === 'go') N.way[x.b] = 'fast'; else if (x.kind === 'back') N.back = 'fast'; else { const k = trKey(now.q, x.day); N.stays[k] = Object.assign({ at: x.b, k: 'cheap' }, N.stays[k], { way: 'fast' }); } }); });
  const S1 = now.q.stops.filter(s => s.day === day).pop(); if (S1 && D.ids.length > 1) tryD(`✖ 不去${locBy(S1.id).n}`, N => { N.ids = N.ids.filter(i => i !== S1.id); });
  tryD('🌙 多住一晚', N => { N.days++; });
  if (skip) bs.push(['就這樣出發', skip]); trAsk(`第${day}天時間不夠了`, trRow('早上 8 點出門,晚上 8 點以前要到家或住的地方。'), bs, '返回').querySelector('.pf').classList.add('tr-v'); say('今天時間不夠了,怎麼辦?', 'guide'); return bs;
}
/** 選怎麼去:每張寫坐什麼、多少錢、要多久、那天還剩多少時間 */
function trWayPick(x, ws, cb, left) {
  const o = trAsk(`怎麼去${x.kind === 'back' ? '家' : x.to}?`.replace('怎麼去家', '怎麼回家'), '<div class="tr-cards c1"></div>', [], '返回'), g = o.querySelector('.tr-cards');
  ws.forEach((w, i) => { const n = left ? left(w.way) : null; g.appendChild(trCard(`<b>${i === 0 ? '🐢 ' + zh('省錢') : i === ws.length - 1 ? '🐇 ' + zh('快快到') : '🙂 ' + zh('剛剛好')}:${zh(trLegTx({ w }))}</b><span>${zh(trFmt(trSum(w.seg), 1))}</span><small>${zh(`要${trHM(trMins(w))}` + (n == null ? '' : n < 0 ? ',那天時間不夠' : `,那天還剩${trHM(n)}`))}</small>`, () => { o.remove(); cb(w.way); }, w.way === x.w.way)); }); say('想坐什麼去?', 'guide');
}
/** 今晚住哪裡:先選地方(3 個順路的,再看全部),再選住宿。s = 現在的 { at, k };next = 隔天要去的地方 */
function trStayPick(s, next, cb, back) {
  const at = S.trip ? trPt(S.trip.at) : trPt(s.at), from = S.trip && trHere() ? S.trip.at : s.at.replace('stay:', ''), cur = locBy(from) || at, jp = isJapanLoc(cur), H = homeArea();
  const O = [['stay:' + (cur.id || cur.k), '離現在的地方最近']], add = (k, w) => { if (O.length < 3 && !O.some(x => x[0] === k || trPt(x[0]) === trPt(k))) O.push([k, w]); }, all = (jp ? LOCS.filter(isJapanLoc) : areas().filter(a => trCan(locBy(a.ids[0])).ok && !trLong(trWay(cur, a)))).slice().sort((a, b) => tfKm(cur, a) - tfKm(cur, b)), key = a => 'stay:' + (a.id || a.k);
  const w = jp ? null : trWay(cur, H); if (w && trMins(w) <= 120) add('home', '回家睡,不用住宿費'); if (next && next !== H && isJapanLoc(next) === jp && !trLong(trWay(cur, next)) && tfKm(cur, next) > 15) add(key(jp ? next : areaOfLoc(next) || next), '離下一站近'); all.filter(a => tfKm(cur, a) > 3).forEach(a => add(key(a), '也在附近'));
  const place = list => {
    const sc = trPage('🌙 今晚住哪裡?', `<div class="tr-cards c3${list.length > 3 ? ' scroll' : ''}"></div><div class="tr-foot2"></div>`, list.length > 3 ? () => place(O) : back), g = sc.querySelector('.tr-cards');
    list.forEach(([k, why]) => { const b = trPt(k), v = trWay(cur, b), l = b.id ? b : locBy((b.ids || [])[0]); g.appendChild(trCard(`<span class="tr-pic">${cardPic(l, 84)}</span><b>${zh(trName(k))}</b><small>${zh(why ? why : '')}</small><em>${zh(v.seg.length ? `車錢 ${trFmt(trSum(v.seg))},${trHM(trMins(v))}` : '不用坐車')}</em>`, () => k === 'home' ? cb({ at: k, k: 'home', way: 'save' }) : bed(k), k === s.at)); });
    if (list.length <= 3) sc.querySelector('.tr-foot2').appendChild(trB('看全部', () => place(all.map(a => [key(a), a.k && a.k !== a.n ? a.cn : a.cn])))); say('今晚住哪裡?', 'guide');
  };
  const bed = k => {
    const b = trPt(k), j = isJapanLoc(b), sc = trPage(`🌙 住${trName(k)}`, '<div class="tr-cards c3"></div>', () => place(O)), g = sc.querySelector('.tr-cards');
    Object.keys(STAY).reverse().forEach(x => g.appendChild(trCard(`<b>${STAY[x][0]} ${zh(STAY[x][1])}</b><span>${zh(STAY[x][4])}</span><em>${zh(gmTxt(stayPrice(x, j), j ? 'jpy' : 'twd'))}</em>`, () => cb({ at: k, k: x, way: 'save' }), x === s.k))); say('想住哪一種?', 'guide');
  };
  place(O);
}

/* ---------- 旅行中 ---------- */
/** 旅行中的畫面:現在在哪、幾點、下一步。代替地圖 */
function tripRoad() {
  const t = S.trip; if (!t) return tripHome(); if (t.end) return trEnd(); if (t.rest) { t.rest = 0; save(); }
  const here = trHere(), now = trNow(), i = t.stops.findIndex(s => !s.in), s = t.stops[i], a = trPt(t.at), l = s && locBy(s.id), w = l && trWay(a, l, s.way), dark = w && !s.tr && !trLong(w) && now + trMins(w) > TR_PM && now > TR_AM, night = s ? s.day > t.day || dark : t.day < t.days, n = t.days + (t.back.n || 0);
  const sc = trPage(n > 1 ? `第${t.day}天,共${n}天` : '旅行中', '<div class="tr-road"><div class="tr-now"></div><div class="tr-nx"></div></div><div class="tr-foot2 tr-alt"></div>', () => home()), A = sc.querySelector('.tr-now'), N = sc.querySelector('.tr-nx'), al = sc.querySelector('.tr-alt');
  const rest = TR_PM - now; A.innerHTML = `<small>${zh('現在在')}</small><b>${zh(trName(t.at))}</b><span class="tr-pic">${here ? cardPic(here, 150) : t.at === 'home' ? '🏠' : '🌙'}</span><span>${zh(trClock(t.min))}</span><small>${zh(here ? `玩到${trClock(now)}` : rest >= 720 ? '早安!新的一天開始了。' : '')}</small>`;
  if (here) { const r = document.createElement('div'); r.className = 'tr-foot2'; r.append(trB('▶ 回到這裡玩', () => runLevel(here), 'ok')); if (rest >= 60 && !t.tour) r.append(trB('⏳ 再多玩一會', () => { trMore(); toast('行程多 1 小時。', 1500); runLevel(here); })); A.appendChild(r); }
  const box = (sm, big, pic, tx, b) => { N.innerHTML = `<small>${zh(sm)}</small><b>${zh(big)}</b><span class="tr-pic">${pic}</span><span>${zh(tx)}</span>`; N.appendChild(b); };
  if (night) box(dark ? '天快黑了' : '今天玩完了', '今晚住哪裡?', '🌙', dark ? `${l.n}明天再去。` : '休息一下,明天再玩。', trB('🌙 住一晚', () => tripNight(), 'big go'));
  else if (s) {
    const ws = s.tr ? [] : trWays(a, l), T = s.tr ? tr0() : trTicket(w, 1).cost, had = !s.tr && w.seg.some(x => x.pre); box('下一站', l.n, cardPic(l, 150), `${trLegTx({ w, tr: s.tr })},${trHM(trMins(w))},${s.tr ? '團費裡有' : trFmt(T) + (had && !(T.twd || T.jpy) ? '(票買好了)' : '')}`, trB('▶ 出發', () => trStep(i), 'big go'));
    if (ws.length > 1) { const b = trB('換車', () => trWayPick({ kind: 'go', to: l.n, w }, ws, v => { const p = trRest(); p.stops[0] = Object.assign({}, s, { way: v }); const f = () => { const r = trReplan(p); if (r.ok) tripRoad(); else if (r.lack) trShort({ k: 'car', label: '換車' }, r, f); }; f(); }, v => TR_PM - now - trMins(ws.find(x => x.way === v)))); N.appendChild(b); }
  } else box('都玩過了', '回家吧!', '🏠', t.back.twd || t.back.jpy ? `回家的車錢 ${trFmt(t.back)},已經留好了。` : '家人在等我們。', trB('🏠 回家', () => tripBack(), 'big go'));
  if (!(t.tour && !t.tour.day)) al.append(trB('🗺️ 換行程', () => trPlan(trMid())));
  if (isJapanLoc(a) && !t.tour && typeof tourList === 'function') { const L = tourList({ home: homeArea(), here: a, jp: true }).filter(T => T.c === 'jpy'); if (L.length) al.append(trB('🧭 一日團', () => trDayTour(L))); }
  al.append(trB('🛋️ 休息一下', () => { t.rest = 1; save(); const m = '先休息一下。下次按「旅行去!」,就從這裡接著走。'; home(); toast(m, 2800); say(m, 'guide'); })); if (night || s) al.append(trB('🏠 回家', () => tripBack()));
  purseBtn(sc); say(night ? '今晚住哪裡?' : s ? `下一站,${l.n}!` : '都玩過了,回家吧!', 'guide');
}
/** 去第 i 站;錢不夠或太晚就先處理 */
function trStep(i) {
  const s = S.trip.stops[i], l = s && locBy(s.id), r = trGo(i); if (r.ok) return runLevel(l); if (r.late) return tripNight();
  if (r.lack) { if (!stage.querySelector('.tr-road')) tripRoad(); return trShort({ k: 'car', label: `去${l.n}的車錢` }, r, () => trStep(i)); } if (r.why) { tripRoad(); toast(r.why, 2600); say(r.why, 'guide'); }
}
function trDayTour(L) {
  const o = trAsk('🧭 一日團', trRow('團費已經有車票和門票。') + '<div class="tr-cards c1"></div>', [], '返回'); L.forEach(T => o.querySelector('.tr-cards').appendChild(trCard(`<b>${zh(T.n)}</b><span>${zh(T.ids.map(id => locBy(id).n).join('、'))}</span><em>${zh(gmTxt(T.fee, 'jpy'))}</em>`, () => { o.remove(); const f = () => { const r = trTour(T); if (r.ok) { SND.ok(); tripRoad(); } else if (r.lack) trShort({ k: 'tour', label: '團費' }, r, f); }; f(); })));
}
/** 過夜:照排好的住,也可以換 */
function tripNight(P) {
  const t = S.trip, d = t.stays.find(x => x.day === t.day && !x.paid), here = locBy(t.at) ? 'stay:' + t.at : t.at === 'home' ? 'home' : t.at; P = P || (d ? { at: d.at, k: d.k, way: d.way } : { at: here, k: here === 'home' ? 'home' : 'cheap', way: 'save' }); if (t.tour && !t.tour.day) P = { at: here, k: 'cheap', way: 'save' };
  const b = trPt(P.at), free = !!(t.tour && !t.tour.day), jp = isJapanLoc(b), n = P.at === 'home' || free ? 0 : stayPrice(P.k, jp), w = trWay(trPt(t.at), b, P.way), nx = t.stops.find(s => !s.in), sum = { twd: 0, jpy: 0 }; sum[jp ? 'jpy' : 'twd'] += n;
  const go = () => { const r = trNight(P); if (!r.ok) { if (r.lack) trShort({ k: 'bed', label: P.at === 'home' ? '回家的車錢' : '住一晚' }, r, go); return; } SND.ok(); const z = !free && !trLeft('twd') && !trLeft('jpy'), nd = () => { tripRoad(); if (z) toast('零用錢是 0 元了,要買東西先加進預算。', 2800); }; typeof nightDo === 'function' ? nightDo(nd) : nd(); };
  if (!stage.querySelector('.tr-road')) tripRoad();
  trAsk('🌙 今晚住哪裡?', trKV(trName(P.at), P.at === 'home' ? '回家睡' : STAY[P.k][0] + ' ' + STAY[P.k][1]) + trRow(free ? '團費裡有住宿。' : n ? gmTxt(n, jp ? 'jpy' : 'twd') : '不用住宿費') + (!free && w.seg.length ? trRow(`坐車過去 ${trFmt(trSum(w.seg))},${trHM(trMins(w))}`) : ''), [['🌙 就住這裡', go, 'go'], ...(free ? [] : [['換別的', () => trStayPick(P, nx ? locBy(nx.id) : homeArea(), v => { tripRoad(); tripNight(v); }, () => { tripRoad(); tripNight(P); })]])], '返回'); say('今晚住哪裡?', 'guide');
}
/** 回家:太晚先問要不要住一晚;錢不夠照順序一步一步來,每一步都要按過 */
function tripBack(sure) {
  const t = S.trip; if (!t) return home(); const q = trHomeQuote(), left = t.stops.some(s => !s.in);
  if (q.late && !sure) {
    const n = stayPrice('cheap', q.abroad), c = q.abroad ? 'jpy' : 'twd', lack = Math.max(0, n - t.env.bed[c] - t.env.own[c]);
    const f = () => trAsk('天黑了', trKV('坐車回家', trClock(q.end) + '到家') + trKV('住一晚', `大約 ${money(n, c)}`) + (lack ? trKV('住宿還差', money(lack, c)) : '') + trKV('活期存款', money(acctOf(c).bal, c)), [['🏠 坐車回家', () => tripBack(1), 'go'], ['🌙 住一晚', () => tripNight()]], '返回');
    return trSeen('late') ? f() : dialog([trE('a', '天黑了!現在坐車,回到家會很晚。'), trE('b', '要回家,還是住一晚,明天再繼續玩?')], f);
  }
  const go = () => { const last = trHere() || locBy(((t.stops.filter(s => s.in).pop() || t.stops[0]) || {}).id), r = trHomeStep('go'); if (!r.ok) return; const R = TR_RIDE; typeof rideShow === 'function' && t.last !== 'home' && last ? rideShow({ m: R.m, from: R.from, to: '家', p: R.twd || R.jpy ? trFmt(R) : '', loc: last, short: !!(S.trips || []).length, line: '到家了!', btn: '▶ 到家了' }, trEnd) : trEnd(); };
  if (q.next === 'go') { if (!left || sure) return go(); return trAsk('要回家了嗎?', trKV('回家的車錢', trFmt(q.cost)) + trRow('還沒用到的錢和票,都會放回錢包。真實世界可能會扣一點錢。'), [['🏠 回家', go, 'go']], '再玩一下'); }
  const nx = () => tripBack(1), step = () => { if (trHomeStep(q.next).ok) { SND.ok(); nx(); } }, top = trKV('回家要', trFmt(q.cost)) + trKV('還差', q.n + '元'), T = '回家的錢不夠'; say(`回家的錢還差 ${q.n} 元。`, 'guide');
  if (q.next === 'cheap') { const c = trWay(trPt(t.at), homeArea(), 'save'); return trAsk(T, top + trRow(`改坐${trLegTx({ w: c })},只要 ${trFmt(trTicket(c, 1).cost)},會慢一點。`), [['🐢 改坐便宜的車', step, 'go']], '返回'); }
  if (q.next === 'save') return trAsk(T, top + trRow(`存款有 ${bank().bal} 元。`), [[`🏦 領 ${Math.min(bank().bal, q.lack.twd)} 元`, step, 'go']], '返回');
  if (q.next === 'fam') { const f = famAsk(q.abroad ? 'abroad' : 'back', q.n); return trAsk(T, top + trRow(f.free ? '家人會先幫忙付,不用還[ㄏㄨㄢˊ]。' : `家人先幫忙付 ${q.n} 元。這是跟家人借的,要還[ㄏㄨㄢˊ],沒有利息。`) + trRow('下次先把回家的錢留好喔。'), [['🏡 請家人幫忙', step, 'go']], '返回'); }
  const why = famAsk('back', q.n).why; dialog([['🏡', '家人', why, null]], () => loanShow(q.n, step, 1));
}
/** 到家:剩下的錢已經放回錢包,寫日記 */
function trEnd() {
  const aid = S.trip && S.trip.aid, pg = trClose(); if (!pg) return S.trip ? tripRoad() : home(); trH = null;
  const show = () => typeof diaryShow === 'function' && (S.trips || []).some(x => x.id === pg.id) ? diaryShow(pg.id, { fresh: 1 }) : home(); if (typeof diaryShow !== 'function') home(); aid && famOwe() ? trRemind(show) : show();
}
