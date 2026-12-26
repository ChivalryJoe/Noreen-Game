// 旅行去!的錢和流程(trip.js):守恆、102 個住家、過夜、回家、借錢、推薦行程、連按、重新整理、從主畫面走到第一站再回家。
//   node tools/trip_test/money.js [rule|ui]     約 1 分鐘;規則用真的 tripfare.js 的價格
const { run } = require('./lib'), only = process.argv[2];
/* 放進頁面的小工具:重開存檔、調日子、算總和 */
const KIT = () => {
  const D0 = Date.now.bind(Date); window.off = 0; Date.now = () => D0() + off * 864e5;
  // 主對話把 bankBorrow 的第 2 個參數(回家車票不受 200 元限制)接好以前,先用同樣意思的替代品
  window.stub = bankBorrow.length < 2; if (stub) { const old = bankBorrow; bankBorrow = (n, home) => { if (!home || n <= LOAN_MAX) return old(n); const B = bank(); if (B.loan || B.debt > 0) return false; B.loan = { amt: n, owe: loanOwe(n), due: numDay(dayNum(gDay()) + LOAN_DAYS) }; B.bal += n; pbook('借錢', n); return true; }; }
  window.fresh = (live = '台北市中正區', o = {}) => { S = migrateSave({ name: 'triptest', active: 'a', eels: { a: mkEel('橘橘'), b: mkEel('白白') }, ver: SAVE_VER, t: Date.now() }); S.settings = Object.assign(S.settings || {}, { mute: true, zy: ZY_ON, live, live0: gDay() }, o.set || {}); S.kit = 1; S.bkAsked = 1; S.daily = { date: gDay(), streak: 1 }; S.wallet = { twd: o.twd || 0, jpy: o.jpy || 0 }; bank().bal = o.bal || 0; acctOf('jpy').bal = o.jbal || 0; return S; };
  window.sum = () => { const o = {}; for (const c of ['twd', 'jpy']) o[c] = wallet()[c] + bankSaved(c) + (S.trip ? Object.values(S.trip.env).reduce((t, b) => t + b[c], 0) : 0); return o; };
  window.neg = () => { const t = S.trip, v = [wallet().twd, wallet().jpy, bank().bal, acctOf('jpy').bal, ...(t ? [...Object.values(t.env).flatMap(b => [b.twd, b.jpy]), t.back.twd, t.back.jpy, t.env.car.twd - t.back.twd, t.env.car.jpy - t.back.jpy] : [])]; return v.some(x => !(x >= 0) || x % 1); };
  window.logSum = c => (S.trip ? S.trip.log : []).filter(x => x.c === c).reduce((t, x) => t + x.n, 0);
  window.tR = (() => { let a = 20261226; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })(); window.tI = n => Math.floor(tR() * n); window.tP = L => L[tI(L.length)];
  window.D1 = (ids, days, twd, x) => Object.assign({ ids, days, way: {}, stays: {}, back: 'save', twd }, x);
  window.go1 = (live, ids, o = {}) => { fresh(live, { twd: o.twd || 9999, bal: o.bal, set: o.set }); const r = trStart(trMake(D1(ids, o.days || 1, o.take || 9999, o.x))); return r.ok; };
  window.drain = () => { for (const b of Object.values(S.trip.env)) b.twd = b.jpy = 0; S.trip.back.twd = S.trip.back.jpy = 0; S.trip.pre = []; wallet().twd = wallet().jpy = 0; };
  window.homeAll = () => { const seq = []; for (let i = 0; i < 9 && !S.trip.end; i++) { const k = trHomeQuote().next; seq.push(k); if (!trHomeStep(k).ok) { seq.push('卡住'); break; } } return seq.join('>'); };
};
const rules = async ({ open, ok }) => {
  const [pg, er] = await open(); await pg.evaluate(KIT); const T = async (m, f, a) => { let r; try { r = await pg.evaluate(f, a); } catch (e) { r = { bad: [String(e.message || e).slice(0, 500)] }; } const bad = r.bad.filter(Boolean); ok(!bad.length, m + (r.info ? ' ' + r.info : '') + (bad.length ? ` 錯 ${bad.length} 個:` + bad.slice(0, 4).join(' | ') : '')); };

  await T('隨機旅行:每一步總和都對、沒有負數、一定回得了家', () => {
    const bad = [], A = areas(), kinds = {}, t0 = performance.now(); let trips = 0, steps = 0, jp = 0, flow;
    const fl = o => { for (const c of ['twd', 'jpy']) flow[c] += o[c] || 0; };
    const w = [[() => fxBuy, f => { fxBuy = f; }, (r, h) => r && fl({ twd: -fxCostTWD(h), jpy: h * 100 })], [() => fxSell, f => { fxSell = f; }, (r, h) => r && fl({ twd: fxGetTWD(h), jpy: -h * 100 })], [() => bankBorrow, f => { bankBorrow = f; }, (r, n) => r && fl({ twd: n })]].map(([g, s, on]) => { const old = g(); s((...a) => { const r = old(...a); on(r, a[0]); return r; }); return () => s(old); });
    const Lt = LOCS.filter(l => !isJapanLoc(l)), Lj = LOCS.filter(isJapanLoc);
    for (let n = 0; n < 2500 && bad.length < 5; n++) {
      if (n % 5 === 0) off++;
      if (n % 20 === 0) fresh(A[(n / 20) % A.length].k, { twd: 200 + tI(3000), jpy: tI(3) ? 0 : tI(3000), bal: tI(2) ? 0 : tI(800), jbal: tI(3) ? 0 : tI(900), set: { noLoan: tI(4) === 0 } });
      else { wallet().twd += tI(600); if (tI(3) === 0) famPay(tI(200)); if (tI(3) === 0) bankRepay(); }
      const J = tI(6) === 0, near = J ? Lj : tI(2) ? Lt.slice().sort((a, b) => tfKm(homeArea(), a) - tfKm(homeArea(), b)).slice(0, 25) : Lt, ids = [...new Set(Array.from({ length: 1 + tI(4) }, () => tP(near).id))], days = 1 + tI(4), D = D1(ids, days, wallet().twd - tI(Math.min(200, wallet().twd + 1)), { back: tP(['save', 'mid', 'fast']) });
      ids.forEach(i => { if (tI(3) === 0) D.way[i] = tP(['mid', 'fast']); }); flow = { twd: 0, jpy: 0 }; let s0 = sum(), l0 = { twd: 0, jpy: 0 }, last = '';
      const chk = (what, ex = {}) => { steps++; const s = sum(); for (const c of ['twd', 'jpy']) { const l = logSum(c), want = s0[c] + flow[c] + (ex[c] || 0) - (l - l0[c]); if (s[c] !== want) bad.push(`${n} ${last}>${what} ${c} ${s[c]}≠${want}`); l0[c] = l; } if (neg()) bad.push(`${n} ${what} 負數 ` + JSON.stringify(S.trip && [S.trip.env, S.trip.back])); s0 = s; flow = { twd: 0, jpy: 0 }; last = what; kinds[what] = (kinds[what] || 0) + 1; };
      if (!trStart(trMake(D)).ok) { chk('沒出發'); continue; } trips++; if (J) jp++; chk('出發');
      for (let k = 0; k < 14 && !S.trip.end; k++) {
        const t = S.trip, i = t.stops.findIndex(x => !x.in), c = isJapanLoc(trPt(t.at)) ? 'jpy' : 'twd', b0 = JSON.stringify(t.back);
        switch (tI(11)) {
          case 0: case 1: case 2: if (i >= 0) { const r = trGo(i); chk('去下一站'); if (r.late) { trNight(); chk('太晚過夜'); } } break;
          case 3: { const r = trPay(tP(['food', 'buy', 'gift']), (c === 'jpy' ? 100 : 5) * (1 + tI(8)), c, 'x'); chk('買東西'); if (r.ok && JSON.stringify(t.back) !== b0) bad.push('買東西動到回家的車錢'); break; }
          case 4: { if (tI(2)) { trAdd(wallet()[c], 'wallet', c); chk('加預算'); } const bb = JSON.stringify(t.back), r = trPay('buy', tI(2) ? 1 + tI(60) : trLeft(c) + (t.back.lock ? 0 : t.back[c]), c, 'x', { back: 1, need: tI(2) }); chk('用車錢買'); if (t.back.lock && JSON.stringify(t.back) !== bb) bad.push('鎖住了還能用'); break; }
          case 5: trAdd(tI(100), tP(['wallet', 'bank']), tP(['twd', 'jpy'])); chk('加預算'); break;
          case 6: trFx(tI(4)); chk('換日圓'); break;
          case 7: S = JSON.parse(JSON.stringify(S)); chk('休息再打開'); break;
          case 8: { const p = trRest(); if (tI(2)) p.stops.pop(); else p.stops.push({ id: tP(near).id, day: t.day, way: 'save' }); p.stops = p.stops.filter((x, j, L) => L.findIndex(y => y.id === x.id) === j && !t.stops.some(y => y.in && y.id === x.id)); if (tI(3) === 0) p.back = { way: tP(['save', 'fast']) }; trReplan(p); chk('換行程'); break; }
          case 9: trMore(); trNight(tI(2) ? null : { at: tP(['here', 'home']), k: tP(['inn', 'cheap', 'hotel'].filter(x => STAY[x])), way: 'save' }); chk('過夜'); break;
          case 10: { const x = famAsk('bed', 30).ok && famLend('bed', 30); chk('家人付住宿', { twd: x ? 30 : 0 }); break; }
        }
        if (i < 0 && tI(2)) break;
      }
      if (tI(3) === 0) for (const c of ['twd', 'jpy']) { trAdd(wallet()[c], 'wallet', c); if (tI(2)) trAdd(acctOf(c).bal, 'bank', c); trPay('buy', trLeft(c) + (S.trip.back.lock ? 0 : S.trip.back[c]), c, 'x', { back: 1 }); chk('全花光'); }
      let seq = ''; for (let k = 0; k < 9 && !S.trip.end; k++) { const q = trHomeQuote(), r = trHomeStep(q.next); seq += q.next + ' '; if (!r.ok) { bad.push(`${n} 回不了家 ${seq}`); break; } chk('回家' + q.next, q.next === 'fam' ? q.lack : {}); if (q.next === 'fam' && q.abroad !== isJapanLoc(trPt(S.trip.at)) ) bad.push('出國判斷錯'); }
      if (S.settings.noLoan && (bankOwe() || famOwe())) bad.push('關掉借錢還有欠款 ' + seq); if (!S.trip.end) break; const pg = trClose(); if (!pg || S.trip) bad.push('沒有結束'); l0 = { twd: 0, jpy: 0 }; chk('到家');
    }
    w.forEach(f => f()); return { bad, info: `${trips} 趟(日本 ${jp})、${steps} 步、${Math.round((performance.now() - t0) / 1000)} 秒;` + Object.entries(kinds).map(([k, v]) => k + v).join(' ') };
  });

  await T('102 個住家:幫我規劃和第一趟,不超過預算、不重複、排得完、0 元也有地方去', () => {
    const bad = [], A = areas(); let n = 0, none = [];
    for (const a of A) for (const [twd, days] of [[0, 1], [100, 1], [600, 2], [1500, 3], [3000, 5]]) {
      fresh(a.k, { twd }); const L = trPlans({ twd, days }); if (!L.length) (days === 1 ? bad : none).push(`${a.k} ${days} 天沒有行程`);
      if (twd === 100) { const f = trFirst(twd); if (!f) bad.push(a.k + ' 沒有第一趟'); else L.unshift(f); }
      L.forEach((x, i) => { n++; if (x.total > twd) bad.push(`${a.k} 超過預算`); if (new Set(x.D.ids).size !== x.D.ids.length) bad.push(a.k + ' 重複'); if (x.q.late.length) bad.push(a.k + ' 排不完'); const s = trSplit(twd, x.q); if (s.total !== x.q.need.twd) bad.push(a.k + ' 總數不對'); if (i === 0) { const w = wallet().twd; if (!trStart(Object.assign(x.p, { twd })).ok) return bad.push(a.k + ' 不能出發'); const e = S.trip.env; if (e.car.twd !== x.q.car.twd || e.bed.twd !== x.q.bed.twd || e.gate.twd !== x.q.gate.twd || e.own.twd !== twd - x.total) bad.push(a.k + ' 信封和預算表不同'); S.trip = null; wallet().twd = w; } });
    }
    return { bad, info: `${n} 個行程` + (none.length ? `;多天排不出來 ${none.length}:${none.slice(0, 5).join('、')}` : '') };
  });

  await T('照行程走完:實際扣的錢等於預算表(102 個住家 × 1、2、3 天)', () => {
    const bad = []; let n = 0;
    for (const a of areas()) for (const days of [1, 2, 3]) {
      fresh(a.k, { twd: 2000 }); const x = trPlans({ twd: 2000, days })[0]; if (!x) continue; trStart(Object.assign(x.p, { twd: 2000 })); const need = x.q.need.twd; n++;
      for (let k = 0; k < 40 && S.trip.stops.some(s => !s.in); k++) { const i = S.trip.stops.findIndex(s => !s.in); if (S.trip.stops[i].day > S.trip.day) { if (!trNight().ok) { bad.push(a.k + ' 過夜失敗'); break; } continue; } const r = trGo(i), l = locBy(S.trip.at); if (!r.ok) { bad.push(`${a.k} ${days} 去不了 ${JSON.stringify(r)}`); break; } trPay('gate', gatePrice(l), locCur(l), l.id); }
      while (S.trip.day < S.trip.days && trNight().ok); if (homeAll() !== 'go') { bad.push(`${a.k} ${days} 回家要補錢`); continue; } if (2000 - wallet().twd !== need) bad.push(`${a.k} ${days} 天 花 ${2000 - wallet().twd}≠${need}`);
    }
    return { bad, info: n + ' 趟' };
  });

  await T('日本:換日圓、來回票先買、回程的錢留著、走完等於預算', () => {
    const bad = []; let n = 0;
    for (const live of ['台北市中正區', '高雄市前鎮區', '連江縣東引鄉', '台東縣蘭嶼鄉', '澎湖縣七美鄉'].map(k => areaBy(k) ? k : areas().find(a => a.k.startsWith(k.slice(0, 3))).k)) for (const l of LOCS.filter(isJapanLoc).filter((x, i) => i % 6 === 0)) {
      fresh(live, { twd: 9000 }); const p = trMake(D1([l.id], 3, 9000)), q = trQuote(p); if (!trStart(p).ok) { bad.push(live + l.n + ' 不能出發'); continue; } n++; if (!S.trip.pre.length || !q.preT.twd) bad.push('沒先買機票 ' + l.n); if (S.trip.back.twd + S.trip.back.jpy < 0) bad.push('x');
      for (let k = 0; k < 9 && S.trip.stops.some(s => !s.in); k++) { if (S.trip.stops[0].day > S.trip.day) trNight(); else if (!trGo(0).ok) { bad.push(live + l.n + ' 去不了'); break; } } trPay('gate', gatePrice(l), 'jpy', l.id); while (S.trip.day < S.trip.days && trNight().ok); const h = homeAll(); if (h !== 'go') bad.push(`${live} ${l.n} 回家 ${h}`);
      const sp = 0; trClose(); if (S.trip) bad.push('沒結束');
    }
    fresh('台北市中正區', { twd: 9000, jpy: 500 }); const x = trPlans({ twd: 9000, days: 5, jp: 1 }); if (x.length < 2) bad.push('日本行程不到 2 個'); return { bad, info: n + ' 趟' };
  });

  await T('回家的順序:剛好、便宜的車、存款、家人、家人拒絕改銀行、差超過 200 元、日本由家人付', () => {
    const bad = [], far = LOCS.filter(l => !isJapanLoc(l)).sort((a, b) => tfKm(areaBy('台北市中正區'), b) - tfKm(areaBy('台北市中正區'), a)), id = 'kenting', eq = (a, b, m) => { if (a !== b) bad.push(`${m}:${a}≠${b}`); };
    const at = (o = {}) => { go1('台北市中正區', [o.id || id], { days: 1, set: o.set, x: { way: {}, back: o.back || 'save' } }); trGo(0); drain(); }, cost = () => trHomeQuote().cost.twd;
    at(); wallet().twd = cost(); eq(homeAll(), 'go', '剛好'); eq(wallet().twd, 0, '剛好用完');
    at(); const c = cost(); bank().bal = c + 50; eq(homeAll(), 'save>go', '存款'); eq(bank().bal, 50, '只領差的'); eq(S.owe.tie || 0, 0, '用存款不算靠借錢');
    at(); eq(homeAll(), c > 200 ? 'loan>go' : 'fam>go', '沒錢'); at(); bank().bal = c - 30; eq(homeAll(), 'save>fam>go', '存款加家人'); eq(famOwe(), 30, '只借差的'); eq(S.owe.tie, 1, '回程錢下次鎖住');
    at(); S.fam = [1, 2, 3].map(() => ({ n: 10, amt: 10, k: 'back', d: gDay() })); eq(homeAll(), 'loan>go', '家人 3 次'); eq(S.bank.loan.amt, c, '銀行只借差的'); eq(famOwe(), 30, '家人沒再借');
    at(); S.fam = [{ n: 190, amt: 190, k: 'back', d: gDay() }]; bank().bal = c - 50; eq(homeAll(), 'save>loan>go', '合計超過 200'); at(); S.fam = [{ n: 0, amt: 190, k: 'back', d: gDay() }]; bank().bal = c - 50; eq(homeAll(), 'save>fam>go', '還清重新算');
    at({ back: 'fast' }); wallet().twd = c; eq(homeAll(), 'cheap>go', '先換便宜的車'); eq(wallet().twd, 0, '便宜的車');
    at(); bank().bal = 0; bank().debt = 77; eq(homeAll(), c > 200 ? 'fam>go' : 'fam>go', '已經欠銀行也回得了家');
    at(); if (trHomeStep('go').ok || trHomeStep('loan' === trHomeQuote().next ? 'fam' : 'loan').ok || trHomeStep().ok) bad.push('沒照順序也能做'); if (bankOwe() || famOwe()) bad.push('沒按確定就借錢');
    // 超過 200 元
    { fresh('連江縣東引鄉', { twd: 9999 }); trStart(trMake(D1(['kenting'], 1, 9999))); trGo(0); drain(); const n = trHomeQuote().n; if (n <= 200) bad.push('這條路不到 200 元 ' + n); eq(homeAll(), 'loan>go', '差 ' + n + ' 元'); eq(S.bank.loan.amt, n, '借的等於差的'); }
    // 日本
    { const jid = LOCS.find(isJapanLoc).id; at({ id: jid }); bank().bal = 500; const q = trHomeQuote(), n = Math.ceil(q.cost.jpy / fxRate()) + q.cost.twd; eq(homeAll(), 'fam>go', '日本'); eq(famOwe(), n, '出國記台幣'); eq(bankOwe(), 0, '日本不找銀行'); eq(bank().bal, 500, '日本不領存款'); trClose(); off += 5; eq(famOwe(), n, '匯率變了欠的不變'); if (trCan(locBy(jid)).ok) bad.push('沒還清還能出國'); if (!trCan(locBy('taroko')).ok) bad.push('台灣不能去'); wallet().twd = 999; famPay(999); eq(famOwe(), 0, '還清'); eq(wallet().twd, 999 - n, '只還欠的'); if (!trCan(locBy(jid)).ok) bad.push('還清還不能出國'); }
    // 關掉借錢
    for (const i of [id, LOCS.find(isJapanLoc).id]) { at({ id: i, set: { noLoan: true } }); eq(homeAll(), 'fam>go', '關掉借錢'); eq(famOwe() + bankOwe(), 0, '關掉借錢沒有欠款'); eq(S.owe.tie, 1, '關掉借錢也鎖回程'); if (S.trip.help.some(h => !h.free)) bad.push('沒記成不用還'); }
    return { bad, info: `(墾丁到台北 ${c} 元)` };
  });

  await T('4 個借錢防呆:先試算、7 天、回程錢鎖住、旅行中和已欠款不能借', () => {
    const bad = [], eq = (a, b, m) => { if (a !== b) bad.push(`${m}:${a}≠${b}`); };
    fresh(); let r = loanCheck(100); eq(r.owe, loanOwe(100), '總共要還'); eq(r.lv, Math.round(loanOwe(100) / 20), '大約幾關'); eq(loanCheck(LOAN_MAX + 1).ok, false, '超過 200'); eq(loanCheck(300, 1).ok, true, '回家車票不受限');
    bankBorrow(100); eq(loanCheck(50).ok, false, '已經有借'); bankWithdraw(100); wallet().twd = 0; off += LOAN_DAYS + 1; bankAccrue(); if (!(bank().debt > 0)) bad.push('到期沒有變欠款'); let k = 0; while (bank().debt > 0 && k++ < 50) earn(20); eq(loanCheck(50).why, '上次超過時間才還[ㄏㄨㄢˊ]完,再等 7 天才能借。', '還清後要等'); eq(loanCheck(300, 1).ok, true, '等的時候回家車票可以'); off += 6; eq(loanCheck(50).ok, false, '第 6 天'); off += 1; eq(loanCheck(50).ok, true, '第 7 天');
    fresh('台北市中正區', { twd: 500 }); bankBorrow(100); bankRepay(); eq(loanCheck(50).ok, true, '準時還不用等');
    fresh('台北市中正區', { twd: 3000 }); trOwe().tie = 1; trStart(trMake(D1(['taroko'], 1, 500))); eq(S.trip.back.lock, 1, '鎖住'); eq(trPay('buy', trLeft() + 1, 'twd', 'x', { back: 1, need: 1 }).ok, false, '鎖住不能用'); eq(loanCheck(50).why, '旅行回來再借。', '旅行中'); if (!bankDeposit(10) || !bankWithdraw(5) || !fxBuy(1) || !fxSell(1)) bad.push('旅行中存提換匯不行'); eq(loanCheck(300, 1).ok, true, '旅行中回家車票可以');
    trGo(0); homeAll(); trClose(); eq(S.owe.tie, 0, '自己回到家就解除'); trStart(trMake(D1(['taroko'], 1, 500))); eq(S.trip.back.lock, 0, '下一趟沒鎖'); const L = trLeft(), b = S.trip.back.twd; eq(trPay('buy', L + 5, 'twd', 'x', { back: 1, need: 0 }).ok, true, '用車錢買'); eq(S.trip.back.twd, b - 5, '回家的錢變少'); eq(S.trip.log.at(-1).need, 0, '記下是想要');
    fresh(); bank().debt = 50; const own = LOCS.filter(trOwn); if (!own.length || LOCS.some(l => trCan(l).ok !== trOwn(l))) bad.push('欠銀行時能去的地方不對'); const P = trPlans({ twd: 0, days: 1 }); if (!P.length || P.some(x => x.D.ids.some(i => !trOwn(locBy(i))))) bad.push('欠款時的行程不對'); wallet().twd = 50; bankRepay(); if (LOCS.some(l => !trCan(l).ok)) bad.push('還清還不能去'); return { bad };
  });

  await T('借了就不賺錢,一直試:欠款有上限、每一區都還能出門、賺了錢就還得完', () => {
    const bad = []; let max = 0, mf = 0, stuck = 0, n = 0;
    for (const a of areas().filter((x, i) => i % 6 === 0 || TR_ISLE.includes(x.k))) {
      fresh(a.k, { twd: 100 }); for (let d = 0; d < 40; d++) {
        off++; bankAccrue(); if (loanCheck(LOAN_MAX).ok && bankBorrow(LOAN_MAX)) bankWithdraw(LOAN_MAX); const W = wallet().twd, c = LOCS.filter(l => trCan(l).ok).map(l => { const p = trMake(D1([l.id], 1, W)), q = trQuote(p); return [p, q]; }).filter(([p, q]) => q.need.twd <= W && !q.jp).sort((x, y) => y[1].need.twd - x[1].need.twd)[0];
        if (!c) { stuck++; bad.push(a.k + ' 沒地方去'); break; } if (!trStart(c[0]).ok) { bad.push(a.k + ' 不能出發'); break; } n++; if (!trGo(0).ok) bad.push(a.k + ' 走不了'); for (const c2 of [1]) { trPay('buy', trLeft() + (S.trip.back.lock ? 0 : S.trip.back.twd), 'twd', '全花光', { back: 1, need: 0 }); trAdd(wallet().twd); trPay('buy', trLeft(), 'twd', '全花光'); }
        const h = homeAll(); if (!/go$/.test(h)) { bad.push(a.k + ' 回不了家 ' + h); break; } trClose(); max = Math.max(max, bankOwe()); mf = Math.max(mf, famOwe());
      }
      let k = 0; while ((bankOwe() || famOwe()) && k++ < 200) { earn(20); bankRepay(); famPay(9999); } if (bankOwe() || famOwe()) bad.push(a.k + ' 還不完'); if (LOCS.some(l => !trCan(l).ok)) bad.push(a.k + ' 還完還不能去'); n && (window.lv = Math.max(window.lv || 0, k));
    }
    if (max > 1200) bad.push('銀行欠款太多 ' + max); if (mf > 200) bad.push('家人超過 200:' + mf); return { bad, info: `${n} 趟,銀行最多欠 ${max}、家人最多 ${mf},最多 ${window.lv} 關還完` };
  });

  await T('臨時過夜:零用錢、錢包、存款、家人、家人拒絕;不動回家的車錢、不找銀行', () => {
    const bad = [], eq = (a, b, m) => { if (a !== b) bad.push(`${m}:${a}≠${b}`); }, n = stayPrice('cheap'), at = o => { go1('台北市中正區', ['taroko'], o); trGo(0); for (const b of ['bed', 'gate', 'own']) S.trip.env[b].twd = 0; wallet().twd = 0; };
    at(); const back = S.trip.back.twd; let r = trNight({ at: 'here', k: 'cheap' }); eq(r.lack, n, '差多少'); eq(S.trip.back.twd, back, '沒動車錢'); eq(S.trip.day, 1, '沒過夜'); S.trip.env.own.twd = n; eq(trNight({ at: 'here', k: 'cheap' }).ok, true, '零用錢付'); eq(S.trip.day, 2, '隔天'); eq(S.trip.min, 480, '早上 8 點'); eq(S.trip.back.twd, back, '車錢還在');
    at(); wallet().twd = n; eq(trAdd(n), true, '從錢包加'); eq(trNight({ at: 'here', k: 'cheap' }).ok, true, '錢包付'); at({ bal: 200 }); eq(trAdd(n, 'bank'), true, '提款'); eq(trNight({ at: 'here', k: 'cheap' }).ok, true, '存款付'); eq(bank().bal, 200 - n, '存款');
    at(); const g = n;      // 身上完全沒錢,整晚都由家人先付
    S.trip.env.own.twd = n - g; eq(famAsk('bed', g).ok, true, '家人肯'); famLend('bed', g); trAdd(g); eq(trNight({ at: 'here', k: 'cheap' }).ok, true, '家人付'); eq(famOwe(), g, '記帳'); eq(famAsk('bed', 10).ok, false, '沒還清不肯'); S.fam = []; eq(famAsk('bed', 120).ok, true, '120 可以'); eq(famAsk('bed', 121).ok, false, '最多 120'); eq(bankOwe(), 0, '沒有銀行');
    go1('台北市中正區', ['taroko']); trGo(0); if (S.trip.min + stayMin(locBy('taroko')) > 1200) bad.push('一開始就太晚'); go1('台北市中正區', ['jiufen', 'pingxi']); trGo(0); for (let i = 0; i < 12; i++) trMore(); eq(!!trGo(1).late, true, '再多玩一會會太晚'); go1('台北市中正區', ['jiufen']); trGo(0); off += 0; eq(trHomeQuote().late, false, '玩很久(沒按再多玩)不會觸發'); return { bad, info: `(平價 ${n} 元)` };
  });

  await T('時間不夠的三個辦法、比較貴的走法比較快、換車後時間和預算重算', () => {
    const bad = []; let n = 0, k = 0; fresh('台北市中正區', { twd: 9999 }); const Lt = LOCS.filter(l => !isJapanLoc(l));
    for (let i = 0; i < 1500; i++) { const a = tP(Lt), b = tP(Lt); if (a === b) continue; const W = trWays(a, b); for (let j = 1; j < W.length; j++) { k++; if (!(gm(W[j].twd) >= gm(W[j - 1].twd) && trMins(W[j]) < trMins(W[j - 1]))) bad.push(`${a.n}→${b.n} 比較貴卻沒有比較快`); } }
    const over = D => { const q = trQuote(trMake(D)); return q.bars.filter(b => !b.far).reduce((t, b) => t + Math.max(0, b.end - TR_PM), 0); };
    for (let i = 0; i < 400; i++) { const ids = [...new Set([tP(Lt).id, tP(Lt).id, tP(Lt).id])], D = D1(ids, 1, 9999), q = trQuote(trMake(D)); if (!q.late.length || q.legs.some(l => trLong(l.w))) continue; n++; const o = over(D); if (!(over(D1(ids, 2, 9999)) < o || over(D1(ids, 3, 9999)) < o)) bad.push('多住一晚沒用 ' + ids); if (!(over(D1(ids.slice(0, -1), 1, 9999)) < o) && ids.length > 1 && !(over(D1(ids.slice(1), 1, 9999)) < o)) bad.push('少一站沒用 ' + ids); const w = {}; ids.forEach(x => { w[x] = 'fast'; }); if (over(D1(ids, 1, 9999, { way: w, back: 'fast' })) > o) bad.push('快車反而慢 ' + ids); }
    return { bad, info: `${k} 組走法、${n} 個太滿的行程` };
  });

  await T('旅行中按「換行程」:沒改就完全一樣,改了不會多付;行程頁每一晚、每一天都有列', () => {
    const bad = [], Lt = LOCS.filter(l => !isJapanLoc(l)); let n = 0;
    for (let k = 0; k < 300; k++) {
      const ids = [...new Set([0, 1, 2, 3].map(() => tP(tI(3) ? Lt : Lt.slice(0, 30)).id))], D = D1(ids, 1 + tI(4), 3000); fresh(areas()[k % 102].k, { twd: 9999 }); if (k % 3 === 0) D.stays[1] = { at: 'home', k: 'cheap' };
      if (k % 3 === 0) { trPlan(D); const c = trCheck(D), L = document.querySelectorAll('.tr-ln.bed').length, G = document.querySelectorAll('.tr-dy').length; if (L !== c.q.stays.length || G !== new Set(c.q.bars.map(b => b.day)).size) bad.push('行程頁少列 ' + ids); }
      if (!trStart(trMake(D)).ok) continue; for (let j = tI(3); j >= 0; j--) { const i = S.trip.stops.findIndex(s => !s.in); if (i < 0) break; if (S.trip.stops[i].day > S.trip.day) trNight(); else trGo(i); }
      n++; const t = S.trip, q = trQuote(trRest(), trSt()), M = trMid(), c = trCheck(M), s = JSON.stringify(sum()); if (c.q.days !== q.days) bad.push('天數變了 ' + ids); if (!trReplan(c.p).ok) bad.push('不能換 ' + ids); if (JSON.stringify(sum()) !== s) bad.push('沒改也扣錢 ' + ids);
      if (M.ids.length) { M.ids.pop(); const x = trCheck(M), a = sum().twd, l = logSum('twd'); if (!trReplan(x.p).ok) bad.push('少一站不能換 ' + ids); if (sum().twd - a !== l - logSum('twd')) bad.push('退錢不對'); } if (neg()) bad.push('負數 ' + ids);
    }
    return { bad, info: n + ' 趟' };
  });

  await T('推薦行程 12 條:排得出來、價錢等於預算表、一週換一條、會再輪到', () => {
    const bad = [], price = []; for (const w of TR_WEEK) { fresh('台北市中正區', { twd: 9999 }); if (w.ids.some(i => !locBy(i))) { bad.push(w.t + ' 找不到景點'); continue; } const p = trMake(D1(w.ids, w.d, 9999)), q = trQuote(p), s = trSplit(9999, q); if (q.late.length) price.push(w.t + '(台北出發太趕)'); if (!trStart(p).ok) { bad.push(w.t + ' 不能出發'); continue; } const e = S.trip.env; if (9999 - e.own.twd !== s.total) bad.push(w.t + ' 價錢不同'); if (!w.src) bad.push('沒有出處'); }
    const seen = {}; let d = dayNum('2027-01-01'), last = null, run = 0, runs = []; for (let i = 0; i < 365; i++) { const x = trWeek(numDay(d + i)); if (!x) { bad.push('這天沒有推薦 ' + numDay(d + i)); break; } if (x === last) run++; else { runs.push(run); run = 1; last = x; seen[x.t] = (seen[x.t] || 0) + 1; } } if (Object.keys(seen).length !== 12) bad.push('一年只輪到 ' + Object.keys(seen).length + ' 條'); if (Object.values(seen).some(v => v < 2)) bad.push('有的只輪到一次'); if (Math.max(...runs) > 7) bad.push('超過一週沒換'); return { bad, info: price.join('、') };
  });

  await T('住家:新舊玩家大禮包、3 天內隨便改、之後隔 7 天、旅行中和欠銀行不能改', () => {
    const bad = [], eq = (a, b, m) => { if (a !== b) bad.push(`${m}:${a}≠${b}`); }, nw = () => { fresh(); delete S.settings.live; delete S.settings.live0; delete S.kit; };
    nw(); eq(liveSet('台北市中正區'), true, '第一次'); eq(trKit(), true, '新玩家'); eq(wallet().twd, 100, '100 元'); eq(S.outfits.includes('背包'), true, '背包'); eq(trKit(), false, '只領一次'); eq(wallet().twd, 100, '還是 100');
    nw(); S.stamps = ['taroko']; eq(trKit(), false, '舊玩家'); eq(wallet().twd, 0, '不送錢'); const K = areas().map(a => a.k); nw(); liveSet(K[0]); eq(liveSet(K[1]), true, '當天再改'); off += 2; eq(liveSet(K[2]), true, '第 2 天'); off += 1; eq(liveCan().ok, false, '3 天後'); eq(liveCan().why, '再等 6 天就能改。', '說還要幾天'); eq(liveSet(K[3]), false, '不能改'); off += 6; eq(liveSet(K[3]), true, '隔 7 天'); off += 1; eq(liveSet(K[4]), false, '又要等');
    nw(); liveSet(K[0]); wallet().twd = 500; bank().debt = 5; eq(liveCan().ok, false, '欠銀行'); bank().debt = 0; trStart(trMake(D1([LOCS.find(l => trCan(l).ok).id], 1, 500))); eq(liveCan().ok, false, '旅行中'); for (const p of Object.values(TR_PART)) for (const c of p.split(' ')) if (!areas().some(a => a.cn === c)) bad.push(c + ' 沒有可以選的地方'); eq(Object.values(TR_PART).join(' ').split(' ').length, new Set(areas().map(a => a.cn)).size, '縣市都在'); return { bad };
  });

  await T('跟團:團費一次付清,車票、住宿、門票不再付;日本一日團;退團只退沒走完的', () => {
    const bad = [], eq = (a, b, m) => { if (a !== b) bad.push(`${m}:${a}≠${b}`); }; fresh('台北市中正區', { twd: 1000 }); const tour = { g: 'x', days: 2, fee: 300, c: 'twd' }; eq(trStart(trMake(D1(['taroko', 'qixingtan'], 2, 500, { tour }))).ok, true, '出發'); eq(wallet().twd, 500, '錢包'); eq(trLeft(), 200, '零用錢'); eq(trGo(0).ok, true, '車'); trPay('gate', 50, 'twd', 'taroko'); trNight(); eq(trLeft(), 200, '都不用再付'); if (S.trip.stops[1] && !S.trip.stops[1].in) trGo(1); trPay('food', 20, 'twd', '麻糬'); eq(trLeft(), 180, '吃的自己付'); eq(homeAll(), 'go', '回家'); eq(wallet().twd, 680, '到家剩的'); trClose();
    fresh('台北市中正區', { twd: 1000 }); trStart(trMake(D1(['taroko', 'qixingtan'], 2, 500, { tour }))); trGo(0); homeAll(); eq(wallet().twd, 1000 - 300 + 150, '第 1 天退團');
    const J = LOCS.filter(isJapanLoc); fresh('台北市中正區', { twd: 9000 }); trStart(trMake(D1([J[0].id], 3, 9000))); while (S.trip.stops[0].day > S.trip.day && trNight().ok); trGo(0); trNight(); const near = J.slice(1).sort((a, b) => tfKm(J[0], a) - tfKm(J[0], b)).slice(0, 2).map(l => l.id), s0 = sum(), r = trTour({ g: 'y', ids: near, fee: 800, c: 'jpy' }); eq(r.ok, true, '一日團 ' + JSON.stringify(r)); eq(sum().jpy, s0.jpy - 800, '只扣團費'); const o0 = sum().jpy; trGo(S.trip.stops.findIndex(s => !s.in)); eq(sum().jpy, o0, '車票包含'); eq(neg(), false, '沒有負數'); const h = homeAll(); eq(/go$/.test(h), true, '回家 ' + h); return { bad };
  });

  await T('連按、重新整理:只扣一次;買東西不夠就不扣', () => {
    const bad = [], eq = (a, b, m) => { if (a !== b) bad.push(`${m}:${a}≠${b}`); }; fresh('台北市中正區', { twd: 1000 }); const p = trMake(D1(['jiufen', 'pingxi'], 1, 500)); eq(trStart(p).ok, true, '出發'); const w = wallet().twd; eq(trStart(p).ok, false, '再按一次出發'); eq(wallet().twd, w, '只扣一次'); trGo(0); const e = JSON.stringify(S.trip.env); eq(trGo(0).ok, false, '再按一次去'); eq(JSON.stringify(S.trip.env), e, '車錢只扣一次');
    S = migrateSave(JSON.parse(JSON.stringify(S))); eq(JSON.stringify(S.trip.env), e, '重新整理後一樣'); eq(S.trip.at, 'jiufen', '還在同一站'); let n = 0; const L = trLeft(); trBuy({ k: 'food', n: 10, c: 'twd', x: '芋圓' }, () => n++); trBuy({ k: 'food', n: 10, c: 'twd', x: '芋圓' }, () => n++); eq(n, 1, '連按兩次只算一次'); eq(trLeft(), L - 10, '只扣一次');
    eq(trPay('buy', 9999, 'twd', 'x').ok, false, '不夠'); eq(trLeft(), L - 10, '不夠就不扣'); trHomeStep('go'); const W = wallet().twd; eq(trHomeStep('go').ok, false, '回家連按'); S = migrateSave(JSON.parse(JSON.stringify(S))); eq(wallet().twd, W, '只付一次'); eq(!!S.trip.end, true, '重新整理後直接到家'); return { bad };
  });
  const st = await pg.evaluate(() => { fresh(); return stub; }); console.log(st ? '  (bankBorrow 還沒接第 2 個參數,用替代品測)' : '  (用真的 bankBorrow)'); ok(!er.length, '規則頁沒有錯誤 ' + er.slice(0, 3).join(' | '));
};
/* 版面檢查:不超出 1024×768、按鈕不互相蓋住、按鈕夠大、字沒有被切掉 */
const LAY = name => {
  const st = document.querySelector('#stage').getBoundingClientRect(), k = st.width / 1024, ov = [...document.querySelectorAll('.overlay:not(.out)')].pop(), root = ov || document.querySelector('#stage .scr'), bad = [];
  const R = e => { const r = e.getBoundingClientRect(); return { l: (r.left - st.left) / k, t: (r.top - st.top) / k, r: (r.right - st.left) / k, b: (r.bottom - st.top) / k }; }, tx = e => e.textContent.replace(/[ㄅ-ㄩˊˇˋ˙\s]/g, '').slice(0, 14);
  const box = e => { let r = R(e); for (let p = e.parentElement; p && p !== root.parentElement; p = p.parentElement) { const o = getComputedStyle(p); if (/auto|scroll|hidden/.test(o.overflowY)) { const q = R(p); r = { l: r.l, r: r.r, t: Math.max(r.t, q.t), b: Math.min(r.b, q.b), clip: r.b > q.b + 1 || r.t < q.t - 1 || r.clip }; } } return r; };
  const B = [...root.querySelectorAll('button,.title')].filter(e => e.offsetWidth && !e.closest('.pin') && getComputedStyle(e).visibility !== 'hidden').map(e => [e, box(e)]).filter(([, r]) => r.b - r.t > 2);
  B.forEach(([e, r]) => { if (r.l < -1 || r.r > 1025 || r.t < -1 || r.b > 769) bad.push('超出畫面:' + tx(e) + JSON.stringify(r).replace(/\.\d+/g, '')); if (e.tagName === 'BUTTON' && !r.clip && r.b - r.t < 43.5) bad.push('太矮:' + tx(e) + Math.round(r.b - r.t)); if (e.scrollWidth > e.clientWidth + 3 && getComputedStyle(e).display !== 'inline') bad.push('字被切掉:' + tx(e)); if (e.tagName === 'BUTTON' && !e.classList.contains('bk') && parseFloat(getComputedStyle(e).fontSize) < 17) bad.push('字太小:' + tx(e)); });
  for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const [a, x] = B[i], [b, y] = B[j]; if (a.contains(b) || b.contains(a)) continue; const w = Math.min(x.r, y.r) - Math.max(x.l, y.l), h = Math.min(x.b, y.b) - Math.max(x.t, y.t); if (w > 3 && h > 3) bad.push('蓋住:' + tx(a) + '×' + tx(b) + ' ' + Math.round(w) + 'x' + Math.round(h)); }
  const pg = !ov && root.querySelector('.tr-pg'); if (pg) { [...pg.children].forEach(e => { const r = R(e); if (r.b > 767 || r.t < 60 || r.l < 0 || r.r > 1024) bad.push('內容超出:' + e.className + JSON.stringify(r).replace(/\.\d+/g, '')); }); root.querySelectorAll('.tr-side,.tr-now,.tr-nx,.tr-two').forEach(e => { if (e.scrollHeight > e.clientHeight + 3) bad.push('裝不下:' + e.className + ' ' + e.scrollHeight + '>' + e.clientHeight); }); }
  const un = root.textContent.match(/undefined|NaN|\[object/); if (un) bad.push('文字有 ' + un[0]); return bad.map(x => name + ' ' + x);
};
const ui = async ({ open, ok, wait }) => {
  await Promise.all([false, true].map(async zy => {
    const [pg, er, cx] = await open({ zy }), bad = [], z = zy ? '(注音)' : '(沒注音)'; await pg.evaluate(KIT); await pg.addScriptTag({ content: 'window.LAY=' + LAY + ';window.TX=e=>e.textContent.replace(/[ㄅ-ㄩˊˇˋ˙\\s]/g,"");' });
    const lay = async n => { await pg.waitForTimeout(260); bad.push(...await pg.evaluate(n => LAY(n), n)); };
    /** 按一個字符合的按鈕;回傳有沒有按到 */
    const tap = async re => { const r = await pg.evaluate(re => { const ov = [...document.querySelectorAll('.overlay:not(.out)')].pop(), b = [...(ov || document.querySelector('#stage')).querySelectorAll('button')].find(b => b.offsetWidth && !b.disabled && new RegExp(re).test(TX(b))); if (!b) return TX(document.querySelector('#stage')).slice(0, 160); b.click(); return 1; }, re); if (r !== 1) bad.push('找不到按鈕 ' + re + ',畫面是 ' + r); await pg.waitForTimeout(230); return r === 1; };
    const dlg = async () => { let n = 0; for (; n < 30; n++) { const x = await pg.evaluate(() => { const o = [...document.querySelectorAll('.overlay:not(.out)')].pop(); if (!o || o.querySelector('.panel')) return 0; const b = o.querySelector('.btn'); (b || o).click(); return 1; }); if (!x) break; await pg.waitForTimeout(120); } return n; };
    // 新玩家:主畫面 → 選住家 → 大禮包 → 出發 → 第一站
    await pg.evaluate(() => { fresh(); delete S.settings.live; delete S.settings.live0; delete S.kit; home(true); }); let n = 0; const T = async re => { n++; await tap(re); }; await T('旅行去.$'); await lay('選哪一邊'); await T('^東部$'); await lay('選縣市'); await T('^花蓮縣$'); await lay('選景點'); await T('^靠近'); await lay('確認住家'); await T('^對.就住這裡'); await lay('大禮包'); await T('^謝謝'); await lay('出發頁(新玩家)'); await T('出發.$');
    const on = await pg.evaluate(() => ({ on: trOn(), at: S.trip && S.trip.at, w: wallet().twd, own: S.trip && trLeft(), kit: S.kit })); ok(on.on && on.at && on.at !== 'home', z + '新玩家從主畫面按 ' + n + ' 下就在第一站的路上 ' + JSON.stringify(on)); await lay('車窗景');
    // 到站以後按「返回」類的都會回到 map() → tripRoad
    await pg.evaluate(() => { document.querySelectorAll('.overlay').forEach(o => o.remove()); map(); }); await lay('旅行中(都玩過了)'); await tap('小錢包|👛|元$'); await lay('小錢包'); await tap('^關閉'); await pg.waitForTimeout(200); await tap('休息一下'); ok(await pg.evaluate(() => trOn() && S.trip.rest === 1 && !document.querySelector('.tr-road')), z + '休息一下回主畫面'); await tap('旅行去.$'); ok(await pg.evaluate(() => !!document.querySelector('.tr-road') && !S.trip.rest), z + '再按一次接著走');
    await tap('^(🏠)?回家$'); await lay('回家'); await pg.waitForTimeout(400); const got = await wait(pg, () => { const b = [...document.querySelectorAll('button')].find(b => /到家了/.test(TX(b)) && b.offsetWidth); if (b) b.click(); return !S.trip; }, null, 25000); ok(got, z + '回到家,旅行結束'); await lay('到家以後');
    // 各個畫面
    const see = async (name, f, a) => { await pg.evaluate(() => { document.querySelectorAll('.overlay').forEach(o => o.remove()); }); try { await pg.evaluate(f, a); } catch (e) { bad.push(name + ' ' + String(e.message).slice(0, 200)); } await dlg(); await lay(name); };
    await see('舊玩家出發頁', () => { fresh('台北市中正區', { twd: 2000, bal: 300 }); S.stamps = ['jiufen']; S.trips = [{ id: 'a' }]; S.resume = { loc: 'jiufen', g: Object.keys(GAMES)[0], lv: 1 }; tripHome(); }); await tap('^(👛)?帶'); await lay('帶多少錢'); await tap('^3天'); await tap('好了'); await lay('出發頁 3 天'); await tap('看行程'); await lay('行程和預算'); await tap('^換$'); await lay('今晚住哪裡'); await tap('看全部'); await lay('住的地方全部'); await pg.evaluate(() => document.querySelector('.tr-cards .tcard').click()); await lay('選住宿'); await pg.evaluate(() => document.querySelector('.tr-cards .tcard').click()); await lay('換住宿以後'); await tap('換地方'); await lay('地圖選站');
    await see('遠的行程', () => { fresh('台北市中正區', { twd: 2000 }); trPlan(D1(['taroko', 'kenting'], 3, 2000)); }); await tap('^換車'); await lay('換車'); await pg.evaluate(() => { window.w0 = TX(document.querySelector('.tr-side')); [...document.querySelectorAll('.overlay .tcard')].pop().click(); }); await lay('換車以後'); ok(await pg.evaluate(() => TX(document.querySelector('.tr-side')) !== w0), z + '換車以後預算重算'); await see('景點卡片', () => { trMap(D1(['jiufen'], 1, 800)); document.querySelector('.pin.lv2:not(.on),.pin.lv2').click(); }); await see('太滿的行程', () => { fresh('台北市中正區', { twd: 3000 }); trPlan(D1(['taroko', 'jiufen', 'alishan', 'kenting'], 1, 3000)); }); ok(await tap('怎麼辦'), z + '太滿時有「怎麼辦?」'); await lay('三個辦法'); await see('錢不夠的行程', () => { fresh('台北市中正區', { twd: 60 }); trPlan(D1(['taroko', 'jiufen', 'kenting'], 2, 60)); }); await see('7 天行程', () => { fresh('台北市中正區', { twd: 5000 }); trPlan(trPlans({ twd: 5000, days: 7 })[0].D); }); await see('日本行程', () => { fresh('台北市中正區', { twd: 9000 }); trPlan(trPlans({ twd: 9000, days: 5, jp: 1 })[0].D); });
    await see('本週推薦', () => { fresh('台北市中正區', { twd: 100 }); S.trips = [{}]; tripHome(); }); await tap('本週推薦'); await lay('本週推薦'); await see('跟團', () => { fresh('台北市中正區', { twd: 500 }); if (typeof tourList !== 'function') window.tourList = () => [{ g: 'n', n: '北海岸一日團', days: 1, ids: ['jiufen', 'yehliu', 'pingxi'], fee: 160, c: 'twd', d: '看海和老街' }, { g: 'h', n: '花蓮兩天一夜', days: 2, ids: ['taroko', 'qixingtan'], fee: 620, c: 'twd', d: '看峽谷和大海' }]; trTours({ twd: 500 }); }); await see('欠銀行', () => { fresh('台北市中正區', { twd: 0 }); bank().debt = 63; tripHome(); }); await tap('怎麼賺錢'); await lay('還錢小幫手');
    await see('還家人錢', () => { fresh('台北市中正區', { twd: 40 }); S.trips = [{}]; S.fam = [{ n: 63, amt: 63, k: 'back', d: gDay() }]; tripHome(); }); await tap('還40元'); ok(await pg.evaluate(() => famOwe() === 23 && wallet().twd === 0), z + '一天提醒一次還家人'); await see('借錢試算', () => { fresh(); S.tseen = { loan: 1 }; home(); loanShow(200, () => { window.need = 1; }); }); ok(!(await pg.evaluate(() => bankOwe())), z + '沒按就沒有借');
    // 旅行中
    const mid = o => { go1('台北市中正區', ['taroko', 'qixingtan'], Object.assign({ days: 2, take: 1000, twd: 1500, bal: 200 }, o)); S.tseen = { late: 1, env: 1, loan: 1 }; trGo(0); }; await pg.evaluate(f => { window.mid = eval('(' + f + ')'); }, mid.toString());
    await see('旅行中', () => { mid(); map(); }); await see('旅行中(下一站)', () => { go1('台北市中正區', [LOCS.find(l => l.n === '中正紀念堂').id, 'kenting'], { days: 1, take: 1000, twd: 1500 }); trGo(0); map(); }); await tap('^換車'); await lay('旅行中換車'); await tap('^返回'); await pg.waitForTimeout(200); await tap('換行程'); await lay('換行程頁'); await tap('就這樣走'); ok(await pg.evaluate(() => !!document.querySelector('.tr-road')), z + '換行程走得回來'); await see('今晚住哪裡', () => { mid(); tripNight(); }); await tap('就住這裡'); await pg.waitForTimeout(500);
    ok(await wait(pg, () => { const b = [...document.querySelectorAll('#stage button')].filter(b => b.offsetWidth && !b.disabled).pop(); if (S.trip.day === 2 && document.querySelector('.tr-road')) return true; if (b && !document.querySelector('.tr-road')) b.click(); return false; }, null, 9000), z + '過夜以後是第 2 天早上');
    await see('換住的地方', () => { mid(); tripNight(); }); await tap('換別的'); await lay('換住的地方頁'); await see('錢包也用完,住宿不夠', () => { mid(); S.trip.env.bed.twd = S.trip.env.own.twd = 50; wallet().twd = 0; bank().bal = 0; tripNight(); }); await tap('就住這裡'); await lay('家人先付'); const f0 = await pg.evaluate(() => S.trip.day); await tap('請家人先付'); ok(await wait(pg, () => S.trip.day === 2, null, 3000) && f0 === 1 && await pg.evaluate(() => famOwe() > 0 && !bankOwe()), z + '住宿請家人先付,按了才借');
    await see('天黑了', () => { mid(); for (let i = 0; i < 12; i++) trMore(); tripBack(); }); await see('買東西不夠', () => { mid(); S.trip.env.own.twd = 3; map(); trBuy({ k: 'food', n: 40, c: 'twd', x: '麻糬', label: '麻糬' }, () => { window.bought = 1; }); }); await tap('從錢包拿'); ok(await pg.evaluate(() => window.bought === 1 && trLeft() === 0), z + '從錢包補差額,買到了');
    await see('用回家的車錢買', () => { mid(); S.trip.env.own.twd = 3; wallet().twd = bank().bal = 0; map(); trBuy({ k: 'food', n: 8, c: 'twd', x: '麻糬2', label: '麻糬' }, () => { window.bought = 2; }); }); await tap('^想要'); ok(await pg.evaluate(() => window.bought === 2 && S.trip.log.at(-1).need === 0), z + '用車錢買,記下想要'); await see('提款機', () => { mid(); map(); purse(); }); await tap('提款機'); await lay('提款'); await see('換日圓', () => { mid(); map(); purse(); }); await tap('換日圓'); await lay('換日圓頁');
    for (const [nm, set] of [['存款', 'bank().bal=500'], ['家人', ''], ['銀行', "S.fam=[1,2,3].map(()=>({n:5,amt:5,k:'back',d:gDay()}))"], ['關掉借錢', 'S.settings.noLoan=true']]) { await see('回家缺錢:' + nm, s => { mid(); drain(); bank().bal = 0; eval(s); map(); tripBack(1); }, set); const w = []; for (let k = 0; k < 6; k++) { await dlg(); const r = await pg.evaluate(() => { const o = [...document.querySelectorAll('.overlay:not(.out)')].pop(), b = o && o.querySelector('.pf .btn.go'); if (S.trip && S.trip.end || !b) return ''; const t = TX(b); b.click(); return t; }); if (!r) break; w.push(r); await lay('回家缺錢:' + nm + k); } ok(await pg.evaluate(() => !S.trip || !!S.trip.end) && (nm !== '關掉借錢' || await pg.evaluate(() => !famOwe() && !bankOwe())), z + '回家缺錢(' + nm + '):' + w.join(' → ')); await pg.evaluate(() => { S.trip = null; }); }
    await see('日本旅行中', () => { fresh('台北市中正區', { twd: 9000 }); trStart(trPlans({ twd: 9000, days: 5, jp: 1 })[0].p); S.trip.env.own.jpy += 0; trGo(0); map(); }); await see('設定改住家', () => { fresh(); livePick(() => home(), { set: 1 }); });
    if (zy && !await pg.evaluate(() => { tripHome(); return document.querySelectorAll('#stage .zy').length > 20; })) bad.push('注音沒有打開'); ok(!bad.length, z + '每個畫面都沒有超出、蓋住、切字' + (bad.length ? ' ' + bad.length + ' 個:\n    ' + bad.slice(0, 40).join('\n    ') : '')); ok(!er.length, z + '沒有錯誤 ' + er.slice(0, 5).join(' | ')); await cx.close();
  }));
};
if (require.main === module) run('money', async t => { if (only !== 'ui') await rules(t); if (only !== 'rule') await ui(t); });
