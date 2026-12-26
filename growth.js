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
  if (n > S.clock.max || S.clock.max > n + 2 * DAY_MS) S.clock.max = n;      // 超前 2 天以上:是時鐘調錯又調回來,拉回現在,每日功能才不會卡住
  return S.clock.max;
}
const gDay = (t = gNow()) => { const d = new Date(t); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
const dayNum = k => Math.round(Date.UTC(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10)) / DAY_MS);
const numDay = n => { const d = new Date(n * DAY_MS); return `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())}`; };

/* ---------- 共用等級與經驗(28–30) ---------- */
const XP_CAP = 60;                       // 每天最多(兩隻合計),午夜重置
const xpNeed = n => 10 * n;              // 第 n 級升到 n+1 級需要的經驗
const XP_SRC = { adv: '旅行過關', star: '小遊戲第一次拿到星星', dish: '第一次做出新料理', friend: '結交新朋友', care: '每日照顧', page: '今日一頁' };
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
const STEP_GAMES = new Set(['foodchain', 'sokoban', 'lights', 'ferry', 'maze', 'colorzzle']);
const STAR_RULES = {};
const MG_GATE = {};
const MG_FREE = new Set();      // 只照 MG_GATE 開、不用照順序一關一關過的遊戲(守護家園·困難:先玩哪一章都可以)
const MG_CH = {};      // 關卡表照章翻頁:MG_CH[遊戲] = [{ n 章名, em 圖示 }](每章 MG_CHN 關,k = 這一章自己的關數);沒寫就每頁 20 關
const MG_CHN = 6;
const MG_NEW = {};     // 試玩新章:MG_NEW[遊戲] = 新章第一關的關號。新章不用先過完前面的關,章裡照順序開;出門冒險先不出新章的關
const MG_EXTRA = {};      // 小遊戲關卡表多放的按鈕:MG_EXTRA[遊戲](畫面)(虎頭蜂的「🛠 自訂關卡」在 hornet_edit.js)      // 關卡鎖:MG_GATE[g](n) 回傳 true = 可以玩,字串 = 鎖住的原因(例如虎頭蜂進階篇)
function starRules(g, sp) {
  if (sp && sp.rules) return sp.rules;      // 這一關自己的星星條件(新章節玩法不同時用)
  if (STAR_RULES[g]) return typeof STAR_RULES[g] === 'function' ? STAR_RULES[g](sp) : STAR_RULES[g];      // 函式 = 條件依關卡不同(虎頭蜂的創意星)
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
  const k3 = !!ok3 && (!!ok2 || !!(res && res.solo));      // solo:第 3 顆星自己算,不必先拿到第 2 顆(虎頭蜂的創意星)
  let s = 1 + (ok2 ? 1 : 0) + (k3 ? 1 : 0);
  if (hint && s > 2) s = 2;
  return { s, sc, miss, hint, ok: [true, !!ok2, k3], rules: res && res.rules };
}
const starTxt = s => '⭐'.repeat(s) + '☆'.repeat(3 - s);
const sbadge = b => { const s = typeof b === 'number' ? b : b && b.s; return s ? `<span style="font-size:22px;letter-spacing:1px;white-space:nowrap">${starTxt(s)}</span>` : ''; };
// 開始前的目標卡內容
function starGoalHtml(g, sp) {
  return starRules(g, sp).map((t, i) => `<div class="row" style="font-size:24px"><span style="white-space:nowrap">${'⭐'.repeat(i + 1)}</span><span>${zh(t)}</span></div>`).join('') +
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
  if (STAR_RULES[g] || J.rules) return '差一點:' + (J.rules || starRules(g))[i];
  if (STEP_GAMES.has(g)) return i === 1 ? '步數超過目標的 1.5 倍了' : '再少幾步,就有 3 顆星!';
  return '失誤 ' + J.miss + ' 次,' + (i === 1 ? '不超過 2 次有 2 顆星' : '零失誤有 3 顆星');
}
// 結算逐項打勾
function starCheckHtml(g, J) {
  const R = J.rules || starRules(g);
  return R.map((t, i) => `<div class="row" style="font-size:22px">${J.ok[i] && (i < 2 || !J.hint || !J.ok[1]) ? '✅' : '⬜'} ${'⭐'.repeat(i + 1)} ${zh(t)}</div>`).join('') +
    (J.hint ? `<div class="row" style="font-size:19px;background:#fff7d6">${zh('這次用了提示,所以最多 2 顆星。')}</div>` : '') +
    (!STEP_GAMES.has(g) && !STAR_RULES[g] && !J.rules && !(J.ok[2]) ? `<div class="row" style="font-size:19px;background:#fff7d6">${zh('這次失誤 ' + J.miss + ' 次。')}</div>` : '');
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
// 日圓帳戶和台幣一樣有活期(bal)、零頭利息(frac)、定期(fixed);台幣帳戶就是 bank() 本身
const JPY_CAP = 5;      // 日圓每天利息上限 = 台幣上限 × 5(1 元大約 5 円)
const acctOf = (c = 'twd') => { const B = bank(); return c === 'jpy' ? (B.j = B.j || { bal: 0, frac: 0, fixed: [] }) : B; };
const intCap = c => c === 'jpy' ? INT_CAP * JPY_CAP : INT_CAP;
// 存摺一筆(c:哪種錢):記下做完這件事後的 台幣錢包(w)/台幣存款(s)/欠款(o)/日圓錢包(j)/日圓存款(js),jm 是換匯時日圓變多少
function pbook(t, amt, note = '', jm = 0, c = 'twd') {
  const B = bank(), W = wallet();
  B.log.unshift({ d: gDay(), t, amt, bal: B.bal, note, w: W.twd, s: bankSaved(), o: bankOwe(), j: W.jpy, js: bankSaved('jpy'), jm, c });
  if (B.log.length > 80) B.log.length = 80;
}
// 依真實天數結算利息、定期到期、借款到期;回傳發生的事(給「好想你」清單)
function bankAccrue() {
  const B = bank(), today = gDay(), ev = [];
  const from = dayNum(B.last || today), to = dayNum(today);
  for (const c of ['twd', 'jpy']) {
    const A = acctOf(c), cap = intCap(c), jp = c === 'jpy' ? '日圓' : '';
    if (to > from) {
      let sum = 0;
      for (let d = from; d < to && d < from + 3650; d++) {
        // 借錢不能賺利息:到期前和欠款時都不算;過了到期日才結算的,台幣先扣掉要還的錢
        const held = B.debt > 0 || (B.loan && d < dayNum(B.loan.due)) ? 0 : B.loan && c === 'twd' ? Math.max(0, A.bal - B.loan.owe) : A.bal;
        A.frac += held * BANK_RATE;
        const pay = Math.min(cap, Math.floor(A.frac)); A.frac = Math.min(A.frac - pay, 1); A.bal += pay; sum += pay;
      }
      if (sum > 0) { pbook('活期利息', sum, (to - from) + ' 天', 0, c); ev.push('銀行' + jp + '活期存款的利息 +' + money(sum, c)); }
    }
    A.fixed = A.fixed.filter(f => {
      const latest = numDay(to + FIXED_DAYS); if (f.due > latest) f.due = latest;      // 時鐘調快時存的定期
      if (dayNum(today) < dayNum(f.due)) return true;
      const it = Math.min(cap * FIXED_DAYS, Math.round(f.amt * FIXED_RATE));
      A.bal += f.amt + it; pbook('定期到期', f.amt + it, '本金 ' + f.amt + ' + 利息 ' + it, 0, c); ev.push(jp + '定期存款到期了,本金加利息 ' + money(f.amt + it, c) + ' 放進活期');
      return false;
    });
  }
  B.last = today;      // 時鐘調快時結算過的,也拉回今天
  if (B.loan && B.loan.due > numDay(to + LOAN_DAYS)) B.loan.due = numDay(to + LOAN_DAYS);
  if (B.loan && dayNum(today) >= dayNum(B.loan.due)) {
    let owe = B.loan.owe; const W = wallet();
    const a = Math.min(owe, B.bal); B.bal -= a; owe -= a;
    const b = Math.min(owe, W.twd); W.twd -= b; owe -= b;
    ev.push(owe > 0 ? '借款到期:先扣了 ' + money(a + b) + ',還欠 ' + money(owe) + ',之後賺的錢會先拿一半來還' : '借款到期,已經自動還清 ' + money(a + b));
    B.debt += owe; B.loan = null;
    pbook('借款到期扣款', -(a + b), owe > 0 ? '還差 ' + owe : '還清了');      // 欠款改完再記,存摺的欠款欄才對
  }
  return ev;
}
function bankDeposit(n, c = 'twd') { n = Math.floor(n); if (!(n > 0) || !spend(n, c)) return false; acctOf(c).bal += n; pbook('存入', n, '', 0, c); return true; }
function bankWithdraw(n, c = 'twd') { const A = acctOf(c); n = Math.floor(n); if (!(n > 0) || A.bal < n) return false; A.bal -= n; wallet()[c] += n; pbook('領出', -n, '', 0, c); return true; }
function bankFixed(n, c = 'twd') {      // 還在借錢時,台幣和日圓都不能存定期
  const B = bank(), A = acctOf(c); n = Math.floor(n); if (!(n > 0) || A.bal < n || B.loan || B.debt > 0) return false;
  A.bal -= n; A.fixed.push({ amt: n, start: gDay(), due: numDay(dayNum(gDay()) + FIXED_DAYS) }); pbook('轉定期', -n, FIXED_DAYS + ' 天後到期', 0, c); return true;
}
function bankBorrow(n, home) {      // home:旅行回家的車票,可以超過平常的上限;能不能借的規則在 trip.js loanCheck
  const B = bank(); n = Math.floor(n); if (!loanCheck(n, home).ok) return false;
  B.loan = { amt: n, owe: loanOwe(n), due: numDay(dayNum(gDay()) + LOAN_DAYS) };
  B.bal += n; pbook('借錢', n, LOAN_DAYS + '天內要還 ' + B.loan.owe); return true;      // 借到的錢直接存進活期,存摺餘額才對得起來
}
const loanOwe = n => Math.ceil(n * (1 + LOAN_RATE));      // 借 n 元,總共要還多少(含利息)
const bankOwe = () => { const B = bank(); return B.loan ? B.loan.owe : B.debt || 0; };      // 現在還要還多少
const bankSaved = (c = 'twd') => { const A = acctOf(c); return A.bal + A.fixed.reduce((a, f) => a + f.amt, 0); };      // 銀行存款(活期+定期)
const dueLeft = due => dayNum(due) - dayNum(gDay());
function bankRepay(src = 'wallet') {      // 還借款或續欠:用錢包('wallet')或活期存款('bal')的錢,能還多少就還多少
  const B = bank(), W = wallet(), owe = bankOwe(); if (!owe) return false;
  const pay = Math.min(owe, src === 'bal' ? B.bal : W.twd); if (!pay) return false;
  if (src === 'bal') B.bal -= pay; else W.twd -= pay;
  if (B.loan) { B.loan.owe -= pay; if (!B.loan.owe) B.loan = null; } else B.debt -= pay;
  pbook(src === 'bal' ? '用存款還錢' : '還錢', -pay, bankOwe() ? '還差 ' + bankOwe() : '還清了'); return true;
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
function fxBuy(h) { h = Math.floor(h); const c = fxCostTWD(h); if (!(h > 0) || !spend(c)) return false; wallet().jpy += h * 100; pbook('換日圓', -c, h * 100 + ' 円(匯率 ' + fxRate() + ')', h * 100); return true; }
function fxSell(h) { h = Math.floor(h); const W = wallet(); if (!(h > 0) || W.jpy < h * 100) return false; W.jpy -= h * 100; const g = fxGetTWD(h); W.twd += g; pbook('日圓換回', g, h * 100 + ' 円(匯率 ' + fxRate() + ')', -h * 100); return true; }

/* ---------- 錢包與銀行畫面(A 階段先放在主畫面的錢包;C 階段搬進小鎮銀行) ---------- */
function walletMenu() {
  const W = wallet(), B = bank(), goal = B.goal || 0, have = B.bal + B.fixed.reduce((a, f) => a + f.amt, 0);
  const o = overlay('我的錢包', `
    <div class="row" style="font-size:26px">🇹🇼 ${zh('新台幣')} <b style="margin-left:auto">${money(W.twd)}</b></div>
    <div class="row" style="font-size:26px">🇯🇵 ${zh('日圓')} <b style="margin-left:auto">${money(W.jpy, 'jpy')}</b></div>
    <div class="row" style="font-size:22px">🏦 ${zh('銀行存款')} <b style="margin-left:auto">${money(have)}${bankSaved('jpy') ? '・' + money(bankSaved('jpy'), 'jpy') : ''}</b></div>
    ${goal ? `<div class="row" style="font-size:22px;background:#fff7d6">🐷 ${zh('存錢目標 ' + money(goal) + (have >= goal ? ',達成了!' : ',還差 ' + money(goal - have)))}</div>` : ''}
    ${B.loan || B.debt ? `<div class="row" id="wloan" style="font-size:20px;background:#ffe0e0;cursor:pointer;line-height:1.7"><div style="flex:1;min-width:0">${B.loan
      ? zh('還要還 ' + money(B.loan.owe) + '(' + (dueLeft(B.loan.due) > 0 ? '還剩 ' + dueLeft(B.loan.due) + ' 天,' + B.loan.due.slice(5).replace('-', '/') + ' 到期' : '今天到期') + ')') + '<br>' + zh('💡 時間到如果還沒還,會自動從「銀行存款」扣錢喔!')
      : zh('還欠銀行 ' + money(B.debt)) + '<br>' + zh('💡 之後賺到的錢,會先拿一半來還喔!')}</div><b style="flex:none;color:#c0392b;white-space:nowrap">${zh('去還錢')} ＞</b></div>` : ''}
    ${famOwe() > 0 ? `<div class="row" id="wfam" style="font-size:20px;background:#fff0e0;cursor:pointer"><div style="flex:1;min-width:0">👪 ${zh('跟家人借的:還有 ' + money(famOwe()))}</div><b style="flex:none;color:#c0392b;white-space:nowrap">${zh('還錢')} ＞</b></div>` : ''}
    <div style="font-size:19px;margin-top:6px">${zh('日圓在日本旅行的時候用;回台灣可以留著下次用,或到銀行換回台幣。')}</div>`, () => { if (typeof home === 'function') home(); }, '回主畫面');
  o.querySelector('.pf').prepend(btn('🏦 銀行', 0, 0, () => { o.remove(); bankMenu(); }, 'go'));
  const wl = o.querySelector('#wloan'); if (wl) wl.onclick = () => { SND.pop(); o.remove(); bankMenu('loan'); };      // 點整條就到銀行的借錢(還款)頁
  const wf = o.querySelector('#wfam'); if (wf) wf.onclick = () => { SND.pop(); o.remove(); famBack(() => walletMenu()); };
  say('這是我的錢包', 'guide');
}
let FX_FLIP = false;      // 匯率顯示方式:false = 1 台幣 = ? 円;true = 1 円 = ? 台幣(按 ⇄ 切換)
function bankMenu(tab = 'acct', cur = 'twd') {      // cur:存提款頁與存摺頁看台幣('twd')或日圓('jpy')
  bankAccrue(); save();
  const B = bank(), W = wallet(), r = fxRate(), wk = fxWeek(), jp = cur === 'jpy', u = jp ? '円' : '元';
  const tabs = [['acct', '🏦 存提款'], ['fx', '💱 換匯'], ['loan', '🤝 借錢'], ['book', '📒 金流']].filter(t => t[0] !== 'loan' || !S.settings.noLoan || bankOwe());      // 家長關掉借錢:藏起來,已經欠的照樣能還
  if (!tabs.some(t => t[0] === tab)) tab = 'acct';
  const rateTxt = () => zh(FX_FLIP ? '1 円 = ' + (1 / r).toFixed(2) + ' 台幣' : '1 台幣 = ' + r + ' 円');
  const rateRow = (lb, fs = 22) => `<div class="row bkrate" style="font-size:${fs}px">${zh(lb)}<span class="rtxt">${rateTxt()}</span><button class="qb rflip">${zh('⇄ 切換')}</button></div>`;
  // 匯率走勢圖:跟著 ⇄ 切換,畫「1 台幣 = ? 円」或倒數「1 円 = ? 台幣」
  const fxChart = () => {
    const val = x => FX_FLIP ? 1 / x.r : x.r, lo = FX_FLIP ? 1 / 5.5 : 4.5, hi = FX_FLIP ? 1 / 4.5 : 5.5, dg = FX_FLIP ? 3 : 2;
    const vs = wk.map(val), mx = Math.max(...vs), mn = Math.min(...vs), sp = mx - mn || 1;
    const y = i => (24 + (mx - vs[i]) / sp * 44).toFixed(1);      // 走勢撐滿 24~68,上面留位置標數字
    const lab = new Set([vs.indexOf(mx), vs.indexOf(mn), 6]);      // 最高、最低、今天標出數字
    const X = i => 90 + i * 61;      // 左邊留給 Y 軸刻度
    const ticks = [[mx, 24], [(mx + mn) / 2, 46], [mn, 68]];      // Y 軸:最高、中間、最低
    return `<svg viewBox="0 0 480 96" width="400" height="80" style="display:block;margin:0 auto;background:#fff;border-radius:12px">
        ${ticks.map(([v, ty]) => `<line x1="62" x2="472" y1="${ty}" y2="${ty}" stroke="#e3e8ee" stroke-width="1.5"/><text x="56" y="${ty + 5}" font-size="13" text-anchor="end" fill="#78909c">${v.toFixed(dg)}</text>`).join('')}
        <line x1="62" x2="62" y1="14" y2="76" stroke="#cfd8dc" stroke-width="1.5"/>
        <polyline points="${wk.map((x, i) => `${X(i)},${y(i)}`).join(' ')}" fill="none" stroke="#1e88e5" stroke-width="4"/>${wk.map((x, i) => `<circle cx="${X(i)}" cy="${y(i)}" r="6" fill="${i === 6 ? '#ff9800' : '#1e88e5'}"/>` +
        (lab.has(i) ? `<text x="${X(i)}" y="${y(i) - 10}" font-size="15" font-weight="700" fill="${i === 6 ? '#e65100' : '#1565c0'}" text-anchor="middle">${vs[i].toFixed(dg)}</text>` : '') +
        `<text x="${X(i)}" y="91" font-size="12" text-anchor="middle" fill="#777">${x.d.slice(5)}</text>`).join('')}</svg>
      <div style="font-size:18px;text-align:center;white-space:nowrap">${zh(FX_FLIP ? '💡 數字越小,買日圓越划算(花越少台幣)' : '💡 數字越大,台幣越值錢(換越多日圓)')}</div>`;
  };
  // 換台幣試算:n 円可以換回多少元(銀行不收硬幣,不滿 100 円留在錢包)
  const sellTip = n => !n ? '100 円可以換回 ' + fxGetTWD(1) + ' 元(零錢留在錢包)' : n % 100 ? '要以 100 円為單位喔(100、200、300…)' : '換 ' + n + ' 円可以拿回 ' + fxGetTWD(n / 100) + ' 元';
  const curRow = (a, b) => `<div class="row bkcur">${[['twd', a], ['jpy', b]].map(([k, t]) => `<button class="btn${k === cur ? ' on' : ''}" data-cur="${k}">${zh(t)}</button>`).join('')}</div>`;
  // 金額輸入:iPad 叫出純數字鍵盤;旁邊 +1 +5 +10 清除 快速按鈕
  const num = id => `<input id="${id}" class="ti" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" style="width:96px;margin:0 4px">`;
  const quick = (id, steps = [1, 5, 10]) => `<span class="qk">${steps.map(v => `<button class="qb" data-q="${id}" data-v="${v}">+${v}</button>`).join('')}<button class="qb" data-q="${id}" data-v="0">${zh('清除')}</button></span>`;
  // 一列:標籤 + 輸入 + 單位 + 快速按鈕 + 動作按鈕;說明放下一行小字(加注音後才不會擠在一起)
  const line = (lb, id, unit, a, bt, note = '', dis = false, steps) => `<div class="row bkl"><span style="min-width:${lb.length > 3 ? 'auto' : '84px'}">${zh(lb)}</span>${num(id)}<span>${zh(unit)}</span>${quick(id, steps)}<button class="btn" data-a="${a}" style="margin-left:auto${dis ? ';opacity:.4' : ''}" ${dis ? 'disabled' : ''}>${zh(bt)}</button>${note ? `<small id="${id}n" style="flex-basis:100%;font-size:18px${note.startsWith('⚠️') ? ';color:#bf360c;font-weight:700' : ''}">${zh(note)}</small>` : ''}</div>`;
  const note = (t, bg = '#fff7d6', fs = 20) => `<div class="row" style="font-size:${fs}px;background:${bg}">${zh(t)}</div>`;
  const owe = bankOwe();
  let body = `<div style="margin-bottom:4px">${tabs.map(([k, t]) => `<button class="btn bt" data-t="${k}" style="position:static;padding:0 8px;margin-right:4px;font-size:21px;${k === tab ? 'background:#ffd54f' : 'opacity:.8'}">${zh(t)}</button>`).join('')}</div>`;
  // 上方金額:分兩行,第一行錢包、第二行銀行(欠錢用紅字)
  // 上方資產:雙幣別對齊小表格(存款含活期+定期);欠錢寫在借錢頁的卡片和存提款頁的提醒裡
  if (tab !== 'book') body += `<div class="row bkt"><span></span><b>${zh('💵 台幣')}</b><b>${zh('💴 日圓')}</b>` +
    `<span>${zh('👛 隨身錢包')}</span><span>${money(W.twd)}</span><span>${money(W.jpy, 'jpy')}</span>` +
    `<span>${zh('🏦 銀行存款')}</span><span>${money(bankSaved())}</span><span>${money(bankSaved('jpy'), 'jpy')}</span></div>`;
  if (tab === 'acct') {
    const st = jp ? [100, 500, 1000] : [10, 50], A = acctOf(cur);
    body += curRow('💵 台幣', '💴 日圓') +
      line('存入', 'dp', u, 'dp', '存', '', false, st) + line('領出', 'wd', u, 'wd', '領', '目前可領活期:' + money(A.bal, cur), false, st) +
      line('轉定期', 'fx7', u, 'fixed', '轉', owe ? '⚠️ 目前欠款:-' + owe + ' 元,需先還清才能存定期' : '', !!owe, st) +      // 欠款提醒寫在轉定期卡片裡
      A.fixed.map(f => `<div class="row" style="font-size:20px">📅 ${zh('定期 ' + money(f.amt, cur) + ',' + f.due + ' 到期')}</div>`).join('') + `
      <div style="font-size:16.5px;line-height:1.6;white-space:nowrap">${zh('💡 活期:隨時可領(日息約 1%)')}<br>${zh('💡 定期:放滿 7 天(到期多 10%,每日利息上限 ' + money(intCap(cur), cur) + ')')}</div>`;
  } else if (tab === 'fx') {
    body += rateRow('今天的匯率:', 22) + `<div id="fxchart">${fxChart()}</div>
      ${line('買日圓', 'buy', '円', 'buy', '換', '換 100 円需要 ' + fxCostTWD(1) + ' 元(要以 100 円為單位)', false, [100, 500, 1000])}
      ${line('換台幣', 'sell', '円', 'sell', '換', sellTip(0), false, [100, 500, 1000])}`;
  } else if (tab === 'loan') {
    // 還款按鈕:錢包或活期存款沒有錢的那個反灰
    const pay = (src, t, have) => `<button class="btn${have ? ' go' : ''}" data-a="${src}" style="margin:0;font-size:23px;padding:0 18px${have ? '' : ';opacity:.4'}" ${have ? '' : 'disabled'}>${zh(t)}</button>`;
    const payRow = `<div class="row" style="justify-content:center;gap:16px;flex-wrap:wrap">${pay('repay', '👛 用錢包還', W.twd > 0)}${pay('repayb', '🏦 用存款還', B.bal > 0)}</div>`;
    if (B.loan) {
      const L = B.loan, all = loanOwe(L.amt), d = dueLeft(L.due);
      body += `<div class="row" style="font-size:22px;background:#fff;flex-wrap:wrap;gap:0 8px"><b class="owe">${zh(`目前欠款:-${L.owe} 元`)}</b><span style="white-space:nowrap;font-size:21px">${zh(`借 ${L.amt} 元 + 利息 ${all - L.amt} 元 = 總共要還 ${all} 元${L.owe < all ? `(已經還了 ${all - L.owe} 元)` : ''}`)}</span></div>` +
        note('⏰ ' + (d > 0 ? `還剩 ${d} 天到期(${L.due.slice(5)})` : `今天到期(${L.due.slice(5)})`), '#fff', 22) +
        note('💡 時間到如果還沒還,會自動從「活期存款」扣錢喔!') + payRow;
    } else if (B.debt) {
      body += `<div class="row" style="font-size:22px;background:#fff"><b class="owe">${zh(`目前欠款:-${B.debt} 元`)}</b></div>` + note('💡 之後賺到的錢,會先拿一半來還。還清以前不能再借錢,也不能存定期。') + payRow;
    } else {
      body += line('借多少', 'lo', '元', 'borrow', '借', '最多 ' + LOAN_MAX + ' 元') +
        `<div class="row" id="lcalc" style="font-size:22px;background:#e8f6ff"></div>` +
        `<div style="font-size:20px;line-height:1.7">${zh('借錢 7 天內要還,而且要多付一點「利息」,先想好怎麼還再借喔!還清以前,只能去自己住的那一區。')}</div>`;
    }
    body += `<div class="row" style="display:block;font-size:20px;background:#fff7d6">${zh('💡 借的錢還沒還清以前,活期存款不會有利息。')}</div>`;
  } else {
    const sav = bankSaved(), tot = W.twd + sav - owe, jsav = bankSaved('jpy'), jtot = W.jpy + jsav;
    body += curRow('💵 台幣金流', '💴 日圓金流');
    // 資產總覽:台幣看 錢包/存款/欠款/總資產;日圓分三層:錢包與存款 / 匯率(可切換) / 總資產與約當台幣
    body += jp
      ? `<div class="row bkov bkj"><div class="bk2"><span>${zh('隨身錢包:' + money(W.jpy, 'jpy'))}</span><span>${zh('銀行存款:' + money(jsav, 'jpy'))}</span></div>` +
        `<div class="bkrate">${zh('目前匯率:')}<span class="rtxt">${rateTxt()}</span><button class="qb rflip">${zh('⇄ 切換')}</button></div>` +
        `<div><b>${zh('總資產:' + money(jtot, 'jpy'))}</b> <small>${zh('(約當台幣 ' + Math.round(jtot / r) + ' 元)')}</small></div></div>`
      : `<div class="row bkov"><div>${zh('隨身錢包:' + money(W.twd) + ' | 銀行存款:' + money(sav))}<br>${zh('銀行欠款:')}<span class="${owe ? 'owe' : ''}">${zh((owe ? '-' : '') + money(owe))}</span>${zh(' | 總資產:' + money(tot))}<br><small>${zh('總資產 = 錢包 + 存款 + 欠款(負數)')}</small></div></div>`;
    if (!jp) {
      const goal = B.goal || 0;
      // 存錢目標和進度放在同一張卡片
      body += line('🎯 存錢目標:', 'goal', '元', 'goal', '設定', goal ? '目標進度:已存 ' + Math.min(sav, goal) + ' / ' + goal + ' 元' + (sav >= goal ? ' 🎉 達成了!' : '') : '', false, [10, 50]);
    }
    // 明細:項目只放 2 字分類 ▾,點一下展開完整說明
    const CAT = { 跟家人借: '借款', 還家人錢: '還款', 存入: '存款', 領出: '提款', 借錢: '借款', 還錢: '還款', 用存款還錢: '還款', 借款到期扣款: '還款', 自動還借款: '還款', 換日圓: '換匯', 日圓換回: '換匯', 活期利息: '利息', 定期到期: '利息', 轉定期: '定期' };
    const left = n => n === '還清了' ? '已經還清了' : (n || '').replace(/還差 (\d+)/, '還差 $1 元');
    const yen = x => x.jm || +((x.note || '').match(/(\d+) 円/) || [0, 0])[1] * (x.t === '換日圓' ? 1 : -1);
    const rate = x => ((x.note || '').match(/匯率 ([\d.]+)/) || [0, '?'])[1];
    const U = x => x.c === 'jpy' ? '円' : '元';
    const DETAIL = {
      跟家人借: x => `家人先幫忙付 ${x.amt} 元${x.jm ? '和 ' + x.jm + ' 円' : ''}(${x.note}),放進錢包;沒有利息,但是要還`, 還家人錢: x => `還家人 ${-x.amt} 元,${left(x.note)}`,
      借錢: x => { const ow = +((x.note || '').match(/要還 (\d+)/) || [0, x.amt])[1], it = ow - x.amt; return `借 ${x.amt} 元已存入銀行(銀行 +${x.amt}),加上利息 ${it} 元,目前欠款共 -${ow} 元(總資產 -${it},7天內需還清)`; },
      存入: x => `把錢包的 ${x.amt} ${U(x)}存進銀行`, 領出: x => `從銀行領 ${-x.amt} ${U(x)}放進錢包`,
      轉定期: x => `把活期的 ${-x.amt} ${U(x)}轉成定期:活期轉定期,總存款不變;7 天後連利息一起回到活期`,
      活期利息: x => `銀行給的活期利息 ${x.amt} ${U(x)}(${x.note})`, 定期到期: x => `定期存款到期,${x.note.replace(/(\d+)$/, '$1 ' + U(x))},回到活期存款`,
      還錢: x => `用錢包還銀行 ${-x.amt} 元,${left(x.note)}`, 用存款還錢: x => `用銀行存款還 ${-x.amt} 元,${left(x.note)}`,
      借款到期扣款: x => `借款到期,銀行自動扣 ${-x.amt} 元,${left(x.note)}`, 自動還借款: x => `賺到的錢先拿 ${-x.amt} 元還欠款${x.note}`,
      換日圓: x => `用台幣 ${-x.amt} 元買進 ${yen(x)} 円,匯率 ${rate(x)}`, 日圓換回: x => `賣出 ${-yen(x)} 円換回台幣 ${x.amt} 元,匯率 ${rate(x)}`
    };
    const sg = n => n == null ? '—' : `<b style="color:${n < 0 ? '#c0392b' : n > 0 ? '#2e7d32' : 'inherit'}">${n > 0 ? '+' : ''}${n}</b>`;
    const v = n => n == null ? '—' : n;
    // 台幣 7 欄、日圓 6 欄;錢包和存款分開,存款或轉定期時看得出錢搬到哪裡(總資產不變)
    const rows = jp ? B.log.filter(x => x.c === 'jpy' || CAT[x.t] === '換匯') : B.log.filter(x => x.c !== 'jpy');
    const head = jp ? ['日期', '項目', '本次', '錢包', '存款', '總資產'] : ['日期', '項目', '本次', '錢包', '存款', '欠款', '總資產'];
    const g = jp ? 'g6' : 'g7';
    body += rows.length ? `<div class="row bkh ${g}">${head.map(h => `<span>${zh(h)}</span>`).join('')}</div>` +
      rows.slice(0, 40).map((x, i) => {
        const c = CAT[x.t] || '其他', has = x.w != null, jhas = x.js != null;
        const now = x.t === '轉定期' ? 0 : x.c === 'jpy' || !jp ? x.amt : yen(x);
        const cells = jp ? [sg(now), v(x.j), jhas ? x.js : '—', jhas ? x.j + x.js : '—']
          : [sg(now), has ? x.w : '—', has ? x.s : '—', has ? (x.o ? `<span style="color:#c62828">-${x.o}</span>` : 0) : '—', has ? x.w + x.s - x.o : '—'];
        return `<div class="row bkr ${g}" data-i="${i}"><span>${x.d.slice(5)}</span><span><span class="cat c-${c}">${zh(c)} ▾</span></span>${cells.map(t => `<span>${t}</span>`).join('')}</div>` +
          `<div class="bkd" id="bkd${i}">${zh(DETAIL[x.t] && x.note != null ? DETAIL[x.t](x) : x.t + ' ' + (x.note || ''))}</div>`;
      }).join('') + (rows.some(x => jp ? x.js == null : x.w == null) ? `<div style="font-size:16px;color:#998">${zh('「—」是舊紀錄,當時還沒有記下這些數字')}</div>` : '')
      : `<div>${zh(jp ? '日圓金流還沒有紀錄,先去換一點日圓吧!' : '金流還沒有紀錄,先存一點錢吧!')}</div>`;
  }
  const o = overlay('小鎮銀行', body, () => walletMenu(), '回錢包'); o.classList.add('bankp');
  o.querySelectorAll('.bt').forEach(b => b.onclick = () => { o.remove(); bankMenu(b.dataset.t); });
  o.querySelectorAll('[data-cur]').forEach(b => b.onclick = () => { SND.pop(); o.remove(); bankMenu(tab, b.dataset.cur); });
  o.querySelectorAll('.rflip').forEach(b => b.onclick = () => { SND.pop(); FX_FLIP = !FX_FLIP; o.querySelectorAll('.rtxt').forEach(s => s.innerHTML = rateTxt()); const ch = o.querySelector('#fxchart'); if (ch) ch.innerHTML = fxChart(); });
  o.querySelectorAll('.bkr').forEach(r => r.onclick = () => { SND.pop(); const d = o.querySelector('#bkd' + r.dataset.i); r.classList.toggle('open', d.classList.toggle('on')); });      // 點一列展開/收起細節
  const val = id => +(o.querySelector('#' + id) || {}).value || 0;
  o.querySelectorAll('input[inputmode=numeric]').forEach(i => i.addEventListener('input', () => { const v = i.value.replace(/\D/g, '').slice(0, 6); if (v !== i.value) i.value = v; }));      // 只留數字
  o.querySelectorAll('.qb[data-q]').forEach(b => b.onclick = () => {      // +1 +5 +10 清除
    const i = o.querySelector('#' + b.dataset.q), v = +b.dataset.v; SND.pop();
    i.value = v ? String(Math.min(999999, (+i.value || 0) + v)) : ''; i.dispatchEvent(new Event('input'));
  });
  const lc = o.querySelector('#lcalc'), loIn = o.querySelector('#lo');      // 借錢試算:借 n 元 ➔ 7 天內要還多少
  if (lc) { const calc = () => { const n = Math.floor(val('lo')); lc.innerHTML = zh(!n ? '輸入要借多少,這裡會幫你算要還多少' : n > LOAN_MAX ? '最多只能借 ' + LOAN_MAX + ' 元喔' : `借 ${n} 元 ➔ ${LOAN_DAYS} 天內要還 ${loanOwe(n)} 元(含利息 ${loanOwe(n) - n} 元)`); }; loIn.addEventListener('input', calc); calc(); }
  const done = (ok, msg, bad) => { if (ok) { SND.ok(); toast(msg); save(); o.remove(); bankMenu(tab, cur); } else { SND.bad(); toast(bad); } };
  // 換匯輸入的是円,要以 100 円為單位
  const hund = id => { const n = Math.floor(val(id)); return n > 0 && n % 100 === 0 ? n / 100 : 0; };
  const buyIn = o.querySelector('#buy'); if (buyIn) buyIn.addEventListener('input', () => { const n = Math.floor(val('buy')), h = hund('buy'); o.querySelector('#buyn').innerHTML = zh(!n ? '換 100 円需要 ' + fxCostTWD(1) + ' 元(要以 100 円為單位)' : h ? '換 ' + n + ' 円需要 ' + fxCostTWD(h) + ' 元' : '要以 100 円為單位喔(100、200、300…)'); });
  const sellIn = o.querySelector('#sell'); if (sellIn) sellIn.addEventListener('input', () => { o.querySelector('#selln').innerHTML = zh(sellTip(Math.floor(val('sell')))); });
  const A = {
    dp: () => done(bankDeposit(val('dp'), cur), '存好了!', '錢包的錢不夠'),
    wd: () => done(bankWithdraw(val('wd'), cur), '領好了!', '存款不夠'),
    fixed: () => done(bankFixed(val('fx7'), cur), '轉成定期了,7 天後到期', B.loan || B.debt ? '還在借錢,不能存定期' : '活期存款不夠'),
    goal: () => { B.goal = Math.max(0, Math.floor(val('goal'))); done(true, '存錢目標設好了'); },
    buy: () => { const h = hund('buy'); if (!h) { SND.bad(); return toast('要以 100 円為單位喔'); } say('需要還是想要?想好了再換喔', 'guide'); done(fxBuy(h), '換好了!得到 ' + h * 100 + ' 円', '台幣不夠'); },
    sell: () => { const h = hund('sell'); if (!h) { SND.bad(); return toast('要以 100 円為單位喔'); } done(fxSell(h), '換回台幣了', '日圓不夠'); },
    borrow: () => { const n = Math.floor(val('lo')); loanShow(n, need => { const ok = bankBorrow(n); if (ok) bank().loan.need = need; done(ok, '借好了,錢已經存進銀行,記得 7 天內要還', '現在不能借'); }); },
    repay: () => done(bankRepay('wallet'), bankOwe() ? '還了一部分,還要還 ' + money(bankOwe()) : '還錢了!', '錢包沒有錢'),
    repayb: () => done(bankRepay('bal'), bankOwe() ? '還了一部分,還要還 ' + money(bankOwe()) : '還錢了!', '活期存款沒有錢')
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
/** 回到遊戲時的結算。離開多久(現實時間):壞的最多算 3 天、狀態最低 30;銀行照真實天數結算。
 * @returns {?{days: number, ev: string[]}} 離開不到 24 小時回傳 null */
function awaySettle() {
  const now = gNow(), hrs = Math.max(0, (now - (S.t || now)) / 36e5), ev = bankAccrue();
  awayDecay(hrs); S.t = now; save();
  if (hrs < 24) return null;
  if (['a', 'b'].some(k => ['hunger', 'thirst', 'clean'].some(x => S.eels[k][x] < 40))) ev.push('兩隻鰻肚子有點餓、身上有點髒,快來照顧牠們吧!');
  return { days: Math.floor(hrs / 24), ev };
}
function awayShow(days, ev, cb) {
  const e = S.eels[S.active], key = S.active === 'a' ? 'eelA' : 'eelB';
  const msg = '好想你!你 ' + days + ' 天沒來了。';
  const o = overlay('好想你!', `<div style="text-align:center">${eelSVG(S.active, e.outfit, 90)}</div><div class="row" style="font-size:26px">${zh(msg)}</div>` + ev.map(x => `<div class="row">${zh(x)}</div>`).join(''), cb, '我回來了');
  say(msg, key); return o;
}

/* ---------- 自動備份檔(67):電腦 Chrome/Edge 存到家長選的資料夾;iPad 用匯出 ---------- */
const BK = { h: null, ok: false, last: 0, base: 0, asked: false, iv: null, busy: false };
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
const bkSum = o => { try { const d = JSON.parse(o.main); return { lv: d.lv || saveSummary(d).lv, t: d.t || o.savedAt || 0 }; } catch (e) { return { lv: 0, t: 0 }; } };
// 寫備份檔;資料夾裡那份比較新或等級比較高(別台裝置存的)時,先問要用哪一份
async function bkWrite(force) {
  if (!BK.h || !BK.ok || !S || BK.busy) return; BK.busy = true;
  try {
    const name = bkFile(), cur = await readJSONFile(BK.h, name), data = await exportData(S.name), text = JSON.stringify(data);
    if (cur) {
      let o = null; try { o = JSON.parse(cur.text); } catch (e) { }
      const mine = { lv: S.lv || 1 }, theirs = o ? bkSum(o) : null;      // 時間比的是「上次這台玩到哪」(BK.base),不是現在:一開遊戲就會存檔
      const foreign = o && o.savedAt && o.savedAt !== BK.last;      // 不是這台這次寫的
      if (!force && theirs && foreign && (theirs.t > BK.base || theirs.lv > mine.lv)) { BK.busy = false; return bkConflict(o, data); }
      await bkRotate(BK.h, name, cur.text);
    }
    await writeFile(BK.h, name, text); BK.last = data.savedAt; BK.base = JSON.parse(data.main).t || 0;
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
  ov.querySelector('#bkt').onclick = async () => { ov.remove(); saveNow(); try { await writeSave(S.name, theirs.main, theirs.art, theirs.adv); } catch (e) { return vaultFail(e); } BK.last = theirs.savedAt; vaultDone(S.name, '改用資料夾裡的存檔了,這台原本的已經備份'); };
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
