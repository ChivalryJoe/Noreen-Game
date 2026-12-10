'use strict';
/* ===== 改版 A 階段:時間保護、共用等級與經驗、透明 3 顆星、錢包與銀行、自動備份檔 =====
   計畫書第 28–32、40、67、68、68a、68b 項。只放規則與資料;畫面在各自的函式裡。
   這個檔案在 savedb.js 之後、game.js 之前載入:最上層不能用到 game.js 的東西(只在函式裡用)。 */

/* ---------- 時間保護(68b):記住看過的最晚時間,時鐘往回調不會重置每日的事 ---------- */
const DAY_MS = 864e5;
const p2 = n => String(n).padStart(2, '0');
function gNow() {
  const n = Date.now(); if (!S) return n;
  S.clock = S.clock || { max: 0 };
  if (n > S.clock.max) S.clock.max = n;
  return Math.max(n, S.clock.max);
}
const gDay = (t = gNow()) => { const d = new Date(t); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
const dayNum = k => Math.round(Date.UTC(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10)) / DAY_MS);
const numDay = n => { const d = new Date(n * DAY_MS); return `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())}`; };

/* ---------- 共用等級與經驗(28–30) ---------- */
const XP_CAP = 60;                       // 每天最多(兩隻合計),午夜重置
const xpNeed = n => 10 * n;              // 第 n 級升到 n+1 級需要的經驗
const XP_SRC = { adv: '出門冒險過關', star: '小遊戲第一次拿到星星', dish: '第一次做出新料理', friend: '結交新朋友', care: '每日照顧', page: '今日一頁' };
const XP_VAL = { advFirst: 10, star: 3, dish: 5, friend: 5, feed: 3, sleep: 3, page: 2 };
const gLv = () => (S && S.lv) || 1;
function xpToday() {
  const k = gDay();
  if (!S.xpDay || S.xpDay.d !== k) S.xpDay = { d: k, n: 0, by: {} };
  return S.xpDay;
}
const xpLeft = () => Math.max(0, XP_CAP - xpToday().n);
// 加經驗:回傳 { got 實際加了幾點, ups [升到的等級], capped 今天滿了 }
function gainXP(n, src) {
  const T = xpToday(), got = Math.max(0, Math.min(n, XP_CAP - T.n)), ups = [];
  if (got > 0) {
    T.n += got; T.by[src] = (T.by[src] || 0) + got;
    S.xp = (S.xp || 0) + got; S.lv = S.lv || 1;
    while (S.xp >= xpNeed(S.lv)) { S.xp -= xpNeed(S.lv); S.lv++; ups.push(S.lv); }
  }
  return { got, ups, capped: T.n >= XP_CAP };
}
// 同一件事只給一次經驗;今天滿了沒拿到,不算用掉(明天再做還有)
function xpOnce(key, n, src) {
  S.xpOnce = S.xpOnce || {};
  if (S.xpOnce[key]) return { got: 0, ups: [], capped: false, dup: true };
  const r = gainXP(n, src); if (r.got > 0) S.xpOnce[key] = 1; return r;
}
const XP_TIRED = '好累喔…今天學了好多,我們休息一下,明天再一起長大吧';
// 升級:技能點數、闖關基礎數值、景點區域(依計畫第 30 項)
const LV_UNLOCK = [[3, '中部景點'], [5, '南部景點'], [7, '東部景點'], [9, '離島景點'], [12, '日本景點']];
function lvUnlockText(n) { const u = LV_UNLOCK.find(x => x[0] === n); return ['1 點技能點數', '闖關篇基礎數值提高'].concat(u ? ['新區域:' + u[1]] : []); }
// 每日照顧的經驗:當天第一次餵食、第一次哄睡
function careXP(kind) { return xpOnce('care:' + kind + ':' + gDay(), XP_VAL[kind] || 3, 'care'); }

/* ---------- 透明 3 顆星(31) ---------- */
// 步數謎題類:第 2、3 顆看步數;其他遊戲看失誤次數。用了提示最多 2 顆星。各遊戲的專屬條件在 E 階段加進 STAR_RULES。
const STEP_GAMES = new Set(['foodchain', 'sokoban', 'slide', 'lights', 'ferry', 'maze', 'colorzzle']);
const STAR_RULES = {};
function starRules(g) {
  if (STAR_RULES[g]) return STAR_RULES[g];
  return STEP_GAMES.has(g) ? ['過關', '步數不超過目標的 1.5 倍', '用目標步數過關'] : ['過關', '失誤不超過 2 次', '零失誤'];
}
// 小遊戲結果 → { s 星數, miss 失誤, hint 用了提示, ok [三個條件有沒有達成] }
function judgeStars(g, res) {
  const sc = scoreOf(res), raw = res && res.sc != null;
  const miss = Math.max(PERF.miss, raw ? Math.round((1 - sc) / .12) : 0);
  let ok2, ok3;
  if (res && res.ok) [ok2, ok3] = res.ok;                                  // 遊戲自己判斷(E 階段的新遊戲)
  else if (STEP_GAMES.has(g)) { ok2 = sc >= 1 / 1.5 - 1e-6; ok3 = sc >= .97; }
  else { ok2 = miss <= 2; ok3 = miss === 0; }
  const hint = PERF.hint > 0;
  let s = 1 + (ok2 ? 1 : 0) + (ok2 && ok3 ? 1 : 0);
  if (hint && s > 2) s = 2;
  return { s, sc, miss, hint, ok: [true, !!ok2, !!(ok2 && ok3)] };
}
const starTxt = s => '⭐'.repeat(s) + '☆'.repeat(3 - s);
const sbadge = b => { const s = typeof b === 'number' ? b : b && b.s; return s ? `<span style="font-size:22px;letter-spacing:1px;white-space:nowrap">${starTxt(s)}</span>` : ''; };
// 開始前的目標卡內容
function starGoalHtml(g) {
  return starRules(g).map((t, i) => `<div class="row" style="font-size:24px">${'⭐'.repeat(i + 1)} ${zh(t)}</div>`).join('') +
    `<div class="row" style="font-size:19px;background:#fff7d6">${zh('用了提示,這一關最多 2 顆星喔。')}</div>` +
    `<div class="row" style="font-size:19px;background:#e8f6ff">↺ ${zh(RESTART_TIP)}</div>`;
}
// 「重來」是整局重新挑戰:不扣星、不影響 3 顆星(只有同一局裡用提示、步數或失誤超過才會)
const RESTART_TIP = '重來不會扣星,一樣可以拿 3 顆星喔!';
function restartAsk(fn) {
  const o = overlay('要重來嗎?', `<div class="row" style="font-size:24px">${zh('這一關會從頭開始。')}</div><div class="row" style="font-size:24px;background:#e8f6ff">⭐ ${zh(RESTART_TIP)}</div>`, null, '先不要');
  o.querySelector('.pf').prepend(btn('↺ 重來', 0, 0, () => { o.remove(); fn(); }, 'go'));
  say(RESTART_TIP, 'guide');
}
// 沒拿滿 3 顆星:用一句短短的話說差在哪(結算卡用)
function starMissTxt(g, J) {
  if (J.s >= 3) return '';
  if (J.hint && J.ok[2]) return '用了提示,最多 2 顆星';
  const i = J.ok[1] ? 2 : 1;
  if (STAR_RULES[g]) return '差一點:' + starRules(g)[i];
  if (STEP_GAMES.has(g)) return i === 1 ? '步數超過目標的 1.5 倍了' : '再少幾步,就有 3 顆星!';
  return '失誤 ' + J.miss + ' 次,' + (i === 1 ? '不超過 2 次有 2 顆星' : '零失誤有 3 顆星');
}
// 結算逐項打勾
function starCheckHtml(g, J) {
  const R = starRules(g);
  return R.map((t, i) => `<div class="row" style="font-size:22px">${J.ok[i] && (i < 2 || !J.hint) ? '✅' : '⬜'} ${'⭐'.repeat(i + 1)} ${zh(t)}</div>`).join('') +
    (J.hint ? `<div class="row" style="font-size:19px;background:#fff7d6">${zh('這次用了提示,所以最多 2 顆星。')}</div>` : '') +
    (!STEP_GAMES.has(g) && !(J.ok[2]) ? `<div class="row" style="font-size:19px;background:#fff7d6">${zh('這次失誤 ' + J.miss + ' 次。')}</div>` : '');
}
// 記錄最高星數;回傳 { s, newStars [第一次拿到的第幾顆星], best 破紀錄, old }
function recordStars(store, key, J) {
  const old = store[key] || null, oldS = old ? old.s || 0 : 0;
  const best = !old || J.s > oldS || (J.s === oldS && J.sc > (old.sc || 0));
  if (best) store[key] = { s: Math.max(J.s, oldS), sc: Math.round(J.sc * 100) / 100 };
  const newStars = []; for (let i = oldS + 1; i <= J.s; i++) newStars.push(i);
  return { s: J.s, newStars, best, old };
}

/* ---------- 錢(32) ---------- */
const CUR = { twd: { n: '新台幣', u: '元', coins: [1, 5, 10, 20, 50], bills: [100, 200, 500, 1000, 2000] }, jpy: { n: '日圓', u: '円', coins: [1, 5, 10, 50, 100, 500], bills: [1000, 2000, 5000, 10000] } };
const money = (n, c = 'twd') => Math.floor(n) + ' ' + CUR[c].u;
function wallet() { S.wallet = S.wallet || { twd: 0, jpy: 0 }; return S.wallet; }
// 賺錢:還欠銀行錢時,台幣先拿一半還(10 項:借錢要先想好怎麼還)
function earn(n, c = 'twd', why = '') {
  n = Math.floor(n); if (n <= 0) return 0;
  const W = wallet(), B = bank();
  if (c === 'twd' && B.debt > 0) {
    const pay = Math.min(B.debt, Math.ceil(n / 2)); B.debt -= pay; n -= pay;
    pbook('自動還借款', -pay, why ? '(' + why + ')' : '');
  }
  W[c] += n; return n;
}
function spend(n, c = 'twd') { const W = wallet(); n = Math.floor(n); if (n <= 0 || W[c] < n) return false; W[c] -= n; return true; }
const isJapanLoc = loc => !!loc && loc.country === 'jp';

/* ---------- 小鎮銀行(32) ---------- */
const BANK_RATE = .01, FIXED_DAYS = 7, FIXED_RATE = .10, INT_CAP = 20, LOAN_MAX = 200, LOAN_DAYS = 7, LOAN_RATE = .05;
function bank() {
  S.bank = S.bank || { bal: 0, frac: 0, fixed: [], loan: null, debt: 0, log: [], last: gDay(), goal: 0 };
  return S.bank;
}
function pbook(t, amt, note = '') {
  const B = bank(); B.log.unshift({ d: gDay(), t, amt, bal: B.bal, note });
  if (B.log.length > 80) B.log.length = 80;
}
// 依真實天數結算利息、定期到期、借款到期;回傳發生的事(給「好想你」清單)
function bankAccrue() {
  const B = bank(), today = gDay(), ev = [];
  const from = dayNum(B.last || today), to = dayNum(today);
  if (to > from) {
    let sum = 0;
    for (let d = from; d < to && d < from + 3650; d++) {
      B.frac += B.bal * BANK_RATE;
      const pay = Math.min(INT_CAP, Math.floor(B.frac)); B.frac = Math.min(B.frac - pay, 1); B.bal += pay; sum += pay;
    }
    if (sum > 0) { pbook('活期利息', sum, (to - from) + ' 天'); ev.push('銀行活期存款的利息 +' + money(sum)); }
    B.last = today;
  }
  B.fixed = B.fixed.filter(f => {
    if (dayNum(today) < dayNum(f.due)) return true;
    const it = Math.min(INT_CAP * FIXED_DAYS, Math.round(f.amt * FIXED_RATE));
    B.bal += f.amt + it; pbook('定期到期', f.amt + it, '本金 ' + f.amt + ' + 利息 ' + it); ev.push('定期存款到期了,本金加利息 ' + money(f.amt + it) + ' 放進活期');
    return false;
  });
  if (B.loan && dayNum(today) >= dayNum(B.loan.due)) {
    let owe = B.loan.owe; const W = wallet();
    const a = Math.min(owe, B.bal); B.bal -= a; owe -= a;
    const b = Math.min(owe, W.twd); W.twd -= b; owe -= b;
    pbook('借款到期扣款', -(a + b), owe > 0 ? '還差 ' + owe : '還清了');
    ev.push(owe > 0 ? '借款到期:先扣了 ' + money(a + b) + ',還欠 ' + money(owe) + ',之後賺的錢會先拿一半來還' : '借款到期,已經自動還清 ' + money(a + b));
    B.debt += owe; B.loan = null;
  }
  return ev;
}
function bankDeposit(n) { n = Math.floor(n); if (!(n > 0) || !spend(n)) return false; bank().bal += n; pbook('存入', n); return true; }
function bankWithdraw(n) { const B = bank(); n = Math.floor(n); if (!(n > 0) || B.bal < n) return false; B.bal -= n; wallet().twd += n; pbook('領出', -n); return true; }
function bankFixed(n) {
  const B = bank(); n = Math.floor(n); if (!(n > 0) || B.bal < n || B.loan || B.debt > 0) return false;
  B.bal -= n; B.fixed.push({ amt: n, start: gDay(), due: numDay(dayNum(gDay()) + FIXED_DAYS) }); pbook('轉定期', -n, FIXED_DAYS + ' 天後到期'); return true;
}
function bankBorrow(n) {
  const B = bank(); n = Math.floor(n); if (!(n > 0) || n > LOAN_MAX || B.loan || B.debt > 0) return false;
  B.loan = { amt: n, owe: Math.ceil(n * (1 + LOAN_RATE)), due: numDay(dayNum(gDay()) + LOAN_DAYS) };
  wallet().twd += n; pbook('借錢', n, LOAN_DAYS + ' 天內要還 ' + B.loan.owe); return true;
}
function bankRepay() {      // 用錢包的錢還(借款或續欠)
  const B = bank(), W = wallet(), owe = B.loan ? B.loan.owe : B.debt; if (!owe) return false;
  const pay = Math.min(owe, W.twd); if (!pay) return false;
  W.twd -= pay;
  if (B.loan) { B.loan.owe -= pay; if (!B.loan.owe) B.loan = null; } else B.debt -= pay;
  pbook('還錢', -pay, (B.loan ? B.loan.owe : B.debt) ? '還差 ' + (B.loan ? B.loan.owe : B.debt) : '還清了'); return true;
}
// 匯率:每天隨機在 1 台幣 = 4.5–5.5 円(依日期算,同一天各裝置都一樣;有漲有跌的走勢)
function fxRate(key = gDay()) {
  const n = dayNum(key); let h = n * 2654435761 >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13;
  const r = 5 + .32 * Math.sin(n / 6.3) + .12 * Math.sin(n / 2.1 + 1) + .06 * ((h % 1000) / 500 - 1);
  return Math.round(Math.max(4.5, Math.min(5.5, r)) * 100) / 100;
}
const fxWeek = () => { const t = dayNum(gDay()); return [6, 5, 4, 3, 2, 1, 0].map(i => ({ d: numDay(t - i), r: fxRate(numDay(t - i)) })); };
// 換日圓以 100 円為單位;換回台幣也以 100 円為單位,小數往下省,零頭円留在錢包
const fxCostTWD = h => Math.ceil(h * 100 / fxRate());
const fxGetTWD = h => Math.floor(h * 100 / fxRate());
function fxBuy(h) { h = Math.floor(h); const c = fxCostTWD(h); if (!(h > 0) || !spend(c)) return false; wallet().jpy += h * 100; pbook('換日圓', -c, h * 100 + ' 円(匯率 ' + fxRate() + ')'); return true; }
function fxSell(h) { h = Math.floor(h); const W = wallet(); if (!(h > 0) || W.jpy < h * 100) return false; W.jpy -= h * 100; const g = fxGetTWD(h); W.twd += g; pbook('日圓換回', g, h * 100 + ' 円(匯率 ' + fxRate() + ')'); return true; }

/* ---------- 錢包與銀行畫面(A 階段先放在主畫面的錢包;C 階段搬進小鎮銀行) ---------- */
function walletMenu() {
  const W = wallet(), B = bank(), goal = B.goal || 0, have = B.bal + B.fixed.reduce((a, f) => a + f.amt, 0);
  const o = overlay('我的錢包', `
    <div class="row" style="font-size:26px">🇹🇼 ${zh('新台幣')} <b style="margin-left:auto">${money(W.twd)}</b></div>
    <div class="row" style="font-size:26px">🇯🇵 ${zh('日圓')} <b style="margin-left:auto">${money(W.jpy, 'jpy')}</b></div>
    <div class="row" style="font-size:22px">🏦 ${zh('銀行存款')} <b style="margin-left:auto">${money(have)}</b></div>
    ${goal ? `<div class="row" style="font-size:22px;background:#fff7d6">🐷 ${zh('存錢目標 ' + money(goal) + (have >= goal ? ',達成了!' : ',還差 ' + money(goal - have)))}</div>` : ''}
    ${B.loan ? `<div class="row" style="font-size:20px;background:#ffe0e0">${zh('借款 ' + money(B.loan.owe) + ',' + B.loan.due + ' 到期')}</div>` : ''}
    ${B.debt ? `<div class="row" style="font-size:20px;background:#ffe0e0">${zh('還欠銀行 ' + money(B.debt) + ',賺到的錢會先拿一半來還')}</div>` : ''}
    <div style="font-size:19px;margin-top:6px">${zh('日圓只能在日本景點的伴手禮店用;回台灣可以留著下次用,或到銀行換回台幣。')}</div>`, () => { if (typeof home === 'function') home(); }, '回主畫面');
  o.querySelector('.pf').prepend(btn('🏦 銀行', 0, 0, () => { o.remove(); bankMenu(); }, 'go'));
  say('這是我的錢包', 'guide');
}
function bankMenu(tab = 'acct') {
  bankAccrue(); save();
  const B = bank(), W = wallet(), r = fxRate(), wk = fxWeek();
  const tabs = [['acct', '🏦 存款'], ['fx', '💱 換匯'], ['loan', '🤝 借錢'], ['book', '📒 存摺']];
  const num = (id, max) => `<input id="${id}" class="ti" type="number" min="1" ${max != null ? 'max="' + max + '"' : ''} style="width:110px;margin:0 6px">`;
  // 一列:標籤 + 輸入 + 單位 + 按鈕;說明放下一行小字(加注音後才不會擠在一起)
  const line = (lb, id, unit, a, bt, note = '', dis = false) => `<div class="row" style="flex-wrap:wrap;height:auto;padding:4px 14px"><span style="min-width:96px">${zh(lb)}</span>${num(id)}<span>${zh(unit)}</span><button class="btn" data-a="${a}" style="margin-left:auto${dis ? ';opacity:.4' : ''}" ${dis ? 'disabled' : ''}>${zh(bt)}</button>${note ? `<small id="${id}n" style="flex-basis:100%;font-size:18px">${zh(note)}</small>` : ''}</div>`;
  let body = `<div style="margin-bottom:8px">${tabs.map(([k, t]) => `<button class="btn bt" data-t="${k}" style="position:static;padding:0 12px;margin-right:6px;font-size:21px;${k === tab ? 'background:#ffd54f' : 'opacity:.8'}">${zh(t)}</button>`).join('')}</div>`;
  body += `<div class="row" style="font-size:22px">${zh('錢包')} ${money(W.twd)}　${money(W.jpy, 'jpy')}　🏦 ${zh('活期')} ${money(B.bal)}</div>`;
  if (tab === 'acct') {
    body += line('存入', 'dp', '元', 'dp', '存') + line('領出', 'wd', '元', 'wd', '領') +
      line('轉定期', 'fx7', '元', 'fixed', '轉', '放 7 天,大約多 10% 利息' + (B.loan || B.debt ? '(還在借錢,不能存定期)' : ''), !!(B.loan || B.debt)) +
      B.fixed.map(f => `<div class="row" style="font-size:20px">📅 ${zh('定期 ' + money(f.amt) + ',' + f.due + ' 到期')}</div>`).join('') +
      line('🐷 存錢目標', 'goal', '元', 'goal', '設定', B.goal ? '現在的目標:' + money(B.goal) : '') + `
      <div style="font-size:19px;line-height:1.6">${zh('活期每天大約 1% 利息,隨時可以領;定期要放 7 天,利息比較多。每天的利息最多 20 元。真實銀行的利息比遊戲少很多喔!')}</div>`;
  } else if (tab === 'fx') {
    const mx = Math.max(...wk.map(x => x.r)), mn = Math.min(...wk.map(x => x.r));
    const pts = wk.map((x, i) => `${30 + i * 70},${110 - (x.r - 4.5) * 90}`).join(' ');
    body += `<div class="row" style="font-size:24px;background:#e8f6ff">${zh('今天的匯率:1 元台幣 = ' + r + ' 円')}</div>
      <svg viewBox="0 0 480 130" width="480" height="130" style="display:block;margin:4px auto;background:#fff;border-radius:12px">
        <polyline points="${pts}" fill="none" stroke="#1e88e5" stroke-width="4"/>${wk.map((x, i) => `<circle cx="${30 + i * 70}" cy="${110 - (x.r - 4.5) * 90}" r="6" fill="${i === 6 ? '#ff9800' : '#1e88e5'}"/><text x="${30 + i * 70}" y="126" font-size="13" text-anchor="middle">${x.d.slice(5)}</text>`).join('')}</svg>
      <div style="font-size:19px;text-align:center">${zh('近 7 天:最高 ' + mx + ',最低 ' + mn + '。數字越大,同樣的台幣換到越多日圓。')}</div>
      ${line('買日圓', 'buy', '個 100 円', 'buy', '換', '換 100 円需要 ' + fxCostTWD(1) + ' 元')}
      ${line('換回台幣', 'sell', '個 100 円', 'sell', '換', '100 円可以換回 ' + fxGetTWD(1) + ' 元')}
      <div style="font-size:19px">${zh('銀行通常不收硬幣,所以不滿 100 円的零錢會留在錢包。')}</div>`;
  } else if (tab === 'loan') {
    body += B.loan ? `<div class="row" style="font-size:22px">${zh('借款要還 ' + money(B.loan.owe) + ',' + B.loan.due + ' 到期,到期會自動從存款扣。')}</div><div class="row"><button class="btn" data-a="repay">${zh('現在用錢包還')}</button></div>`
      : B.debt ? `<div class="row" style="font-size:22px">${zh('還欠 ' + money(B.debt) + '。之後賺到的錢,會先拿一半來還。還清以前不能再借錢,也不能存定期。')}</div><div class="row"><button class="btn" data-a="repay">${zh('現在用錢包還')}</button></div>`
        : line('借多少', 'lo', '元', 'borrow', '借', '最多 200 元');
    body += `<div style="font-size:19px;line-height:1.6">${zh('借錢 7 天內要還,而且要多付大約 5% 的利息。借錢也有成本,要先想好怎麼還喔!')}</div>`;
  } else {
    const goal = B.goal || 0, have = B.bal + B.fixed.reduce((a, f) => a + f.amt, 0);
    if (goal) body += `<div class="row" style="background:#fff7d6">🐷 ${zh(have >= goal ? '存錢目標達成了!' : '離存錢目標還差 ' + money(goal - have))}</div>`;
    body += B.log.length ? B.log.slice(0, 40).map(x => `<div class="row" style="font-size:19px"><span style="width:110px">${x.d.slice(5)}</span><span style="flex:1">${zh(x.t)}${x.note ? ' <small>' + zh(x.note) + '</small>' : ''}</span><b style="color:${x.amt < 0 ? '#c0392b' : '#2e7d32'}">${x.amt > 0 ? '+' : ''}${x.amt}</b><span style="width:90px;text-align:right">${x.bal}</span></div>`).join('') : `<div>${zh('存摺還是空的,先存一點錢吧!')}</div>`;
  }
  const o = overlay('小鎮銀行', body, () => walletMenu(), '回錢包');
  o.querySelectorAll('.bt').forEach(b => b.onclick = () => { o.remove(); bankMenu(b.dataset.t); });
  const val = id => +(o.querySelector('#' + id) || {}).value || 0;
  const done = (ok, msg, bad) => { if (ok) { SND.ok(); toast(msg); save(); o.remove(); bankMenu(tab); } else { SND.bad(); toast(bad); } };
  const buyIn = o.querySelector('#buy'); if (buyIn) buyIn.oninput = () => { const h = Math.max(1, Math.floor(val('buy'))); o.querySelector('#buyn').innerHTML = zh('換 ' + h * 100 + ' 円需要 ' + fxCostTWD(h) + ' 元'); };
  const A = {
    dp: () => done(bankDeposit(val('dp')), '存好了!', '錢包的錢不夠'),
    wd: () => done(bankWithdraw(val('wd')), '領好了!', '存款不夠'),
    fixed: () => done(bankFixed(val('fx7')), '轉成定期了,7 天後到期', B.loan || B.debt ? '還在借錢,不能存定期' : '活期存款不夠'),
    goal: () => { B.goal = Math.max(0, Math.floor(val('goal'))); done(true, '存錢目標設好了'); },
    buy: () => { const h = Math.floor(val('buy')); say('需要還是想要?想好了再換喔', 'guide'); done(fxBuy(h), '換好了!得到 ' + h * 100 + ' 円', '台幣不夠'); },
    sell: () => done(fxSell(val('sell')), '換回台幣了', '日圓不夠'),
    borrow: () => done(bankBorrow(val('lo')), '借好了,記得 7 天內要還', '最多只能借 200 元'),
    repay: () => done(bankRepay(), '還錢了!', '錢包沒有錢')
  };
  o.querySelectorAll('[data-a]').forEach(b => b.onclick = () => A[b.dataset.a]());
}

/* ---------- 久未上線(68a) ---------- */
// 好的照真實天數算(利息、到期);壞的最多只算 3 天:鰻的狀態因為離開而下降時,最低只到 30
const AWAY_BAD_H = 72;
function awayDecay(hrs) {
  const h = Math.min(AWAY_BAD_H, Math.max(0, hrs));
  ['a', 'b'].forEach(k => { const e = S.eels[k]; ['hunger', 'thirst', 'sleep', 'energy', 'clean'].forEach(s => { if (e[s] == null) return; const floor = Math.min(e[s], 30); e[s] = Math.max(floor, e[s] - Math.round(h * 6)); }); });
}
function awayShow(days, ev, cb) {
  const e = S.eels[S.active], key = S.active === 'a' ? 'eelA' : 'eelB';
  const msg = '好想你!你 ' + days + ' 天沒來了。';
  const o = overlay('好想你!', `<div style="text-align:center">${eelSVG(S.active, e.outfit, 90)}</div><div class="row" style="font-size:26px">${zh(msg)}</div>` + ev.map(x => `<div class="row">${zh(x)}</div>`).join(''), cb, '我回來了');
  say(msg, key); return o;
}

/* ---------- 自動備份檔(67):電腦 Chrome/Edge 存到家長選的資料夾;iPad 用匯出 ---------- */
const BK = { h: null, ok: false, last: 0, asked: false, iv: null, busy: false };
const BK_DIR_TIP = '請在 D 槽或雲端硬碟新建專屬資料夾,不要直接選桌面或下載資料夾(會被瀏覽器擋下)';
const bkSupported = () => typeof window.showDirectoryPicker === 'function';
const bkFile = () => 'noreen-autosave-' + S.name + '.json';
const metaGet = k => idbDo('meta', 'readonly', s => s.get(k));
const metaPut = (k, v) => idbDo('meta', 'readwrite', s => s.put(v, k));
async function bkInit() {
  if (!bkSupported() || !S) return;
  try { BK.h = await metaGet('bkdir'); } catch (e) { BK.h = null; }
  BK.ok = false;
  if (BK.h) {
    let p = 'prompt'; try { p = await BK.h.queryPermission({ mode: 'readwrite' }); } catch (e) { }
    if (p === 'granted') BK.ok = true;
    else stage.addEventListener('pointerdown', async function once() {      // 重新開遊戲:第一次點畫面時請瀏覽器重新允許
      stage.removeEventListener('pointerdown', once, true);
      try { BK.ok = (await BK.h.requestPermission({ mode: 'readwrite' })) === 'granted'; } catch (e) { }
      if (BK.ok) bkWrite();
    }, true);
  }
  clearInterval(BK.iv); BK.iv = setInterval(() => bkWrite(), 5 * 60e3);
}
async function readJSONFile(dir, name) {
  try { const fh = await dir.getFileHandle(name); const f = await fh.getFile(); return { text: await f.text(), t: f.lastModified }; } catch (e) { return null; }
}
async function writeFile(dir, name, text) { const fh = await dir.getFileHandle(name, { create: true }); const w = await fh.createWritable(); await w.write(text); await w.close(); }
// 覆蓋前把舊檔改名保留(最多 3 份):.bak1 最新
async function bkRotate(dir, name, cur) {
  const base = name.replace(/\.json$/, '');
  const b1 = await readJSONFile(dir, base + '.bak1.json'), b2 = await readJSONFile(dir, base + '.bak2.json');
  if (b2) await writeFile(dir, base + '.bak3.json', b2.text);
  if (b1) await writeFile(dir, base + '.bak2.json', b1.text);
  await writeFile(dir, base + '.bak1.json', cur);
}
const bkSum = o => { try { const d = JSON.parse(o.main); return { lv: d.lv || saveSummary(d).lv, t: o.savedAt || d.t || 0 }; } catch (e) { return { lv: 0, t: 0 }; } };
// 寫備份檔;資料夾裡那份比較新或等級比較高(別台裝置存的)時,先問要用哪一份
async function bkWrite(force) {
  if (!BK.h || !BK.ok || !S || BK.busy) return; BK.busy = true;
  try {
    const name = bkFile(), cur = await readJSONFile(BK.h, name), data = await exportData(S.name), text = JSON.stringify(data);
    if (cur) {
      let o = null; try { o = JSON.parse(cur.text); } catch (e) { }
      const mine = { lv: S.lv || 1, t: S.t || 0 }, theirs = o ? bkSum(o) : null;
      const foreign = o && o.savedAt && o.savedAt !== BK.last;      // 不是這台這次寫的
      if (!force && theirs && foreign && (theirs.t > mine.t || theirs.lv > mine.lv)) { BK.busy = false; return bkConflict(o, data); }
      await bkRotate(BK.h, name, cur.text);
    }
    await writeFile(BK.h, name, text); BK.last = data.savedAt;
  } catch (e) { console.warn('備份檔寫不進去', e); }
  BK.busy = false;
}
function bkConflict(theirs, mine) {
  if (document.querySelector('.bkc')) return;
  const td = JSON.parse(theirs.main), md = JSON.parse(mine.main);
  const ov = overlay('用哪一份存檔?', `<div class="row">${zh('備份資料夾裡已經有一份比較新(或等級比較高)的存檔,可能是別台裝置存的。要用哪一份?')}</div>${sumRow('資料夾裡的', Object.assign(td, { lv: td.lv }))}${sumRow('這台的', md)}
    <div style="text-align:center;margin-top:10px">${vaultBtn('bkm', '用這台的(資料夾那份會改名保留)')}${vaultBtn('bkt', '用資料夾裡的')}</div>`, null, '先不要');
  ov.classList.add('bkc');
  ov.querySelector('#bkm').onclick = () => { ov.remove(); bkWrite(true); };
  ov.querySelector('#bkt').onclick = async () => { ov.remove(); saveNow(); await writeSave(S.name, theirs.main, theirs.art, theirs.adv); BK.last = theirs.savedAt; vaultDone(S.name, '改用資料夾裡的存檔了,這台原本的已經備份'); };
}
async function bkPick() {
  if (!bkSupported()) return;
  try {
    const h = await window.showDirectoryPicker({ id: 'noreen-backup', mode: 'readwrite' });
    BK.h = h; BK.ok = true; BK.last = 0; await metaPut('bkdir', h); S.bkAsked = 1; save();
    toast('備份資料夾設好了:' + h.name, 3000); await bkWrite();
  } catch (e) { if (e && e.name !== 'AbortError') toast('沒有選好資料夾:' + (e.message || e), 3000); }
}
function bkHtml() {
  if (!bkSupported()) return `<div class="row" style="flex-wrap:wrap;background:#e8f6ff;margin-top:10px"><b>💾 ${zh('自動備份')}</b><small style="flex-basis:100%;line-height:1.6">${zh('iPad:請用下面的「匯出存檔」存到「檔案」App 或 iCloud 雲碟。超過 3 天沒匯出,設定按鈕會出現提醒點。')}</small></div>`;
  return `<div class="row" style="flex-wrap:wrap;background:#e8f6ff;margin-top:10px"><b>💾 ${zh('自動備份檔')}</b>
    <small style="flex-basis:100%;line-height:1.6">${zh(BK.h ? '目前的備份資料夾:「' + BK.h.name + '」' + (BK.ok ? ',每 5 分鐘和關閉時自動存。' : '(還沒允許,點一下畫面就會問)') : '還沒選備份資料夾。選好後,每 5 分鐘和關閉時自動存一份備份檔。')}</small>
    ${BK.h ? '' : `<small style="flex-basis:100%;line-height:1.6">${zh(BK_DIR_TIP)}</small>`}
    <small style="flex-basis:100%;line-height:1.6">${zh('換資料夾時,如果裡面已經有存檔:比較新的會先問你要用哪一份;覆蓋前舊檔都會改名保留 3 份。')}</small>
    <button class="btn" id="bkp" style="position:static;margin:4px 6px;padding:0 14px;font-size:20px">${zh(BK.h ? '📁 更換資料夾' : '📁 選擇備份資料夾')}</button></div>`;
}
function bkWire(o) { const b = o.querySelector('#bkp'); if (b) b.onclick = async () => { await bkPick(); const r = o.querySelector('#bkp'); if (r) r.closest('.row').outerHTML = bkHtml(); bkWire(o); }; }
// 電腦第一次:問家長要不要選備份資料夾(可以略過,設定裡隨時能選)
function bkFirstAsk() {
  if (!bkSupported() || BK.h || S.bkAsked) return;
  S.bkAsked = 1; save();
  const ov = overlay('自動備份', `<div class="row" style="color:#4a3826">${zh('家長您好:要不要選一個資料夾,讓遊戲每 5 分鐘自動存一份備份檔?清除瀏覽資料時,進度才不會不見。')}</div><div class="row" style="color:#4a3826;background:#fff7d6;font-size:22px">📁 ${zh(BK_DIR_TIP)}</div>`, null, '以後再說');
  ov.querySelector('.pf').prepend(btn('📁 選擇資料夾', 0, 0, () => { ov.remove(); bkPick(); }, 'go'));
}
addEventListener('pagehide', () => { if (BK.ok && S) bkWrite(); });
