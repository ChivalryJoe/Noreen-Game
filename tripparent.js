'use strict';
/* ===== 旅行去!:家長密碼和家長頁 =====
   規格 docs/trip-spec.md 第 8 節,密碼照計畫的決定(取代算術題)。
   密碼記在這台 iPad 的 localStorage['noreen_parent'],不進存檔 S、不會跟著匯出,所以開新存檔也繞不過去:
     { salt, hash 打亂過的結果, bad 連錯幾次, until 等到什麼時候(毫秒), reset 按「忘記密碼」的日期, log 重設過的日期, ask 1 = 按過「之後再設」 }
   shortcut: 沒有伺服器,把 iPad 的日期往後調就不用等;付費功能不能只靠這組密碼,要用 Apple 的付款確認。 */
const PR_KEY = 'noreen_parent', PR_BAD = 5, PR_WAIT = 10 * 60000, PR_DAYS = 3;
const prGet = () => { try { return JSON.parse(localStorage.getItem(PR_KEY)) || {}; } catch (e) { return {}; } };
const prPut = r => { try { localStorage.setItem(PR_KEY, JSON.stringify(r)); return true; } catch (e) { return false; } };
const prHex = a => [...a].map(x => x.toString(16).padStart(2, '0')).join('');
const prDay = k => `${+k.slice(5, 7)}月${+k.slice(8, 10)}日`;
/** 打亂密碼;沒有 crypto.subtle(file://)時用簡單的算法,開頭加 f: 才分得出來 */
async function prHash(pin, salt, old = '') {
  const t = salt + ':' + pin;
  if (globalThis.crypto && crypto.subtle && !old.startsWith('f:')) return prHex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t))));
  let a = 0x811c9dc5, b = 0x1234567; for (let r = 0; r < 2000; r++) for (let i = 0; i < t.length; i++) { a = Math.imul(a ^ t.charCodeAt(i) ^ r, 16777619) >>> 0; b = Math.imul(b + a, 2654435761) >>> 0; }
  return 'f:' + a.toString(16) + b.toString(16);
}
const parentOn = () => !!prGet().hash;
/** 還要等幾分鐘才能再輸入(0 = 可以);把時鐘往回調,最多也只等 10 分鐘 */
function prLeft() { const r = prGet(); if (!r.until) return 0; const d = Math.min(r.until - Date.now(), PR_WAIT); if (r.until - Date.now() > PR_WAIT) { r.until = Date.now() + PR_WAIT; prPut(r); } return d > 0 ? Math.ceil(d / 60000) : 0; }
/** 設密碼(4~6 位數字)→ 成功 true;re = 忘記密碼後重設,記下日期 */
async function prSet(pin, re) {
  if (!/^\d{4,6}$/.test(pin)) return false; const old = prGet(), salt = prHex(crypto.getRandomValues(new Uint8Array(12)));
  return prPut({ salt, hash: await prHash(pin, salt), bad: 0, until: 0, reset: '', log: [...(old.log || []), ...(re ? [gDay()] : [])].slice(-5) });
}
/** 對密碼 → 'ok' | 'no' | 'wait';對了就清掉錯的次數,也取消還在等的「忘記密碼」 */
async function prTry(pin) {
  if (prLeft()) return 'wait'; const r = prGet(); if (!r.hash) return 'no';
  if (await prHash(pin, r.salt, r.hash) === r.hash) { const c = r.reset; Object.assign(r, { bad: 0, until: 0, reset: '' }); prPut(r); if (c) toast(`${prDay(c)}有人按過「忘記密碼」,現在取消了。`, 4500); return 'ok'; }
  r.bad = (r.bad || 0) + 1; if (r.bad >= PR_BAD) { r.bad = 0; r.until = Date.now() + PR_WAIT; } prPut(r); return r.until > Date.now() ? 'wait' : 'no';
}
/** 忘記密碼:還要等幾天(-1 = 沒按過、0 = 可以重設了) */
function prForgot() { const r = prGet(); if (!r.reset) return -1; if (r.reset > gDay()) { r.reset = gDay(); prPut(r); } return Math.max(0, PR_DAYS - (dayNum(gDay()) - dayNum(r.reset))); }

/* ---------- 畫面:數字鍵 ---------- */
/** 數字鍵視窗。f(數字, 視窗) 按「好了」時呼叫;P.msg(字) 換說明、P.clear() 清掉、P.close() 關掉 */
function prPad(title, msg, f, close = '取消', onClose) {
  const o = overlay(title, `<div class="pr-msg"></div><div class="pr-dots"></div><div class="pr-keys"></div>`, onClose, close); o.classList.add('pr-ov'); o.querySelector('.pf').lastChild.classList.remove('go');
  const m = o.querySelector('.pr-msg'), d = o.querySelector('.pr-dots'), k = o.querySelector('.pr-keys'); let v = '', busy = 0;
  const draw = () => { d.innerHTML = Array.from({ length: Math.max(4, v.length) }, (_, i) => `<i class="${i < v.length ? 'on' : ''}"></i>`).join(''); };
  const P = { o, msg: t => { m.innerHTML = zh(t); }, clear: () => { v = ''; draw(); }, close: () => o.remove() };
  // 不用 btn():它會把按鈕上的字念出來,密碼就被聽到了
  const key = (t, fn, c = '') => { const b = document.createElement('button'); b.className = 'btn pr-k ' + c; b.innerHTML = zh(t); b.onpointerdown = () => SND.pop(); b.onclick = fn; k.appendChild(b); };
  for (const n of '123456789') key(n, () => { if (v.length < 6) { v += n; draw(); } });
  key('刪掉', () => { v = v.slice(0, -1); draw(); }); key('0', () => { if (v.length < 6) { v += '0'; draw(); } });
  key('好了', async () => { if (busy) return; if (v.length < 4) return P.msg('密碼是 4~6 位數字。'); busy = 1; try { await f(v, P); } finally { busy = 0; } }, 'go');
  P.msg(msg); draw(); return P;
}
/** 設新密碼:輸入兩次,一樣才算 */
function parentSet(cb, re, onClose) {
  let one = ''; const T0 = '請大人想一組 4~6 位數字的密碼。';
  return prPad('🔒 設定家長密碼', T0, async (v, P) => {
    if (!one) { one = v; P.clear(); return P.msg('再輸入一次,確認沒有按錯。'); }
    if (one !== v) { one = ''; P.clear(); SND.soft(); return P.msg('兩次不一樣。請從第一次重新輸入。'); }
    if (!await prSet(v, re)) { one = ''; P.clear(); return P.msg('這台裝置現在不能存密碼,請之後再試。'); }
    SND.ok(); P.close(); toast('密碼設好了!'); cb && cb();
  }, '取消', onClose);
}
/** 第一次打開這一版:請大人設密碼;設過、按過「之後再設」就直接 cb() */
function parentAsk(cb) {
  let z = 0; const end = () => { if (!z++ && cb) cb(); }, r = prGet(); if (r.hash || r.ask) return end();
  const later = () => { const x = prGet(); x.ask = 1; prPut(x); end(); };
  trAsk('👪 請大人來設密碼', trRow('大人要看的頁面,會用這組密碼打開。把圖片存到相簿,也要先輸入密碼。') + trRow('平常玩遊戲都不用密碼。之後可以在「設定」的「家長頁」裡設。'), [['🔒 設定密碼', () => parentSet(end, 0, end), 'go']], '之後再設', later);
}
/** 家長確認:密碼對了才 cb();還沒設就先請大人設 */
function parentGate(cb) {
  if (!parentOn()) return void trAsk('👪 請大人先設密碼', trRow('這裡是大人用的。還沒有設定密碼,請大人先來設。'), [['🔒 設定密碼', () => parentSet(cb), 'go']]);
  const fd = prForgot(); let P; const wait = () => `錯了 5 次,要等 ${prLeft()} 分鐘才能再試。`;
  const forgot = () => {
    const d = prForgot(); if (d === 0) { P.close(); return parentSet(cb, 1); }
    if (d > 0) return P.msg(`已經按過「忘記密碼」,再等 ${d} 天就能重[ㄔㄨㄥˊ]設。`);
    trAsk('忘記密碼', trRow('按下去以後,要等 3 天才能重新設定密碼。想起來的話,隨時可以用原本的密碼進去。'), [['開始等 3 天', () => { const r = prGet(); r.reset = gDay(); prPut(r); P.msg('3 天後再來,就能設新的密碼。'); }]]);
  };
  P = prPad('🔒 請大人輸入密碼', prLeft() ? wait() : fd === 0 ? '可以設新的密碼了,請按「設新密碼」。' : fd > 0 ? `再等 ${fd} 天就能重[ㄔㄨㄥˊ]設。想起來了,也可以直接輸入。` : '這裡是大人用的。', async (v, p) => {
    const r = await prTry(v); if (r === 'ok') { SND.ok(); p.close(); return cb(); }
    SND.soft(); p.clear(); p.msg(r === 'wait' ? wait() : '密碼不對,再試一次。');
  });
  P.o.querySelector('.pf').prepend(btn(fd === 0 ? '設新密碼' : '忘記密碼', 0, 0, forgot));
}

/* ---------- 家長頁 ---------- */
/** 小報告的數字(金額都是遊戲的錢,日圓換成台幣) */
function parentData() {
  const T = (S.trips || []).filter(p => p.spent), log = bank().log, sum = (...k) => Math.abs(log.filter(x => k.includes(x.t)).reduce((n, x) => n + x.amt, 0)), F = S.fam || [];
  return {
    locs: LOCS.filter(l => S.stamps.includes(l.id)).map(l => l.n), pals: [...new Set(S.friends)].filter(f => FRIENDS[f]).map(f => FRIENDS[f].n), n: (S.trips || []).length,
    trips: T.slice(-5).reverse().map(p => ({ d: p.d0, r: p.route.map(id => locBy(id).n), plan: Math.round(dyTwd(p.plan, p)), spent: Math.round(dyTwd(dySpent(p), p)) })),
    fam: F.reduce((n, f) => n + f.amt, 0), famLeft: famOwe(), bank: sum('借錢'), bankPaid: sum('還錢', '用存款還錢', '借款到期扣款', '自動還借款'), bankLeft: bankOwe()
  };
}
/** 家長頁(先過 parentGate 才呼叫) */
function parentPage() {
  const D = parentData(), list = (a, u) => a.length ? a.slice(-24).join('、') + (a.length > 24 ? `,還有 ${a.length - 24} ${u}。` : '。') : '還沒有。', sec = t => `<h3 class="pr-h">${zh(t)}</h3>`, log = prGet().log || [];
  const o = overlay('👪 家長頁', `${log.length ? trRow(`🔑 密碼在 ${log.map(prDay).join('、')} 重[ㄔㄨㄥˊ]設過。`, '#fff0e0') : ''}
    ${trRow('這些紀錄只存在這台 iPad 裡,不會傳到網路。換 iPad 時,用設定裡的「存檔保險箱」搬。', '#e8f6ff')}
    ${sec(`🗺️ 去過 ${D.locs.length} 個景點`)}${trRow(list(D.locs, '個'))}${sec(`😊 認識 ${D.pals.length} 位朋友`)}${trRow(list(D.pals, '位'))}
    ${sec(`💰 旅行 ${D.n} 趟:預算和實際花費`)}${D.trips.map(t => `<div class="row tr-r tr-kv"><span>${zh(prDay(t.d) + ' ' + t.r.join('、'))}<small>${zh(`預算 ${t.plan} 元,花了 ${t.spent} 元`)}</small></span><b>${zh(t.spent > t.plan ? `多花 ${t.spent - t.plan} 元` : t.spent < t.plan ? `剩下 ${t.plan - t.spent} 元` : '剛剛好')}</b></div>`).join('') || trRow('還沒有旅行過。')}
    ${sec('🏦 借錢和還錢')}${trKV('跟家人借', `借了 ${D.fam} 元,還了 ${D.fam - D.famLeft} 元`)}${trKV('跟小鎮銀行借', `借了 ${D.bank} 元,還了 ${D.bankPaid} 元`)}${trKV('現在還欠', `${D.famLeft + D.bankLeft} 元`)}
    <div class="row tr-r tr-kv"><span>${zh('可以借錢')}<small>${zh('關掉以後,不能跟家人或銀行借。回家的車錢不夠時,由家人付,不用還[ㄏㄨㄢˊ]。')}</small></span><button class="btn tr-b" id="prl"></button></div>
    <div class="row tr-r tr-kv"><span>${zh('家長密碼')}</span><button class="btn tr-b" id="prc">${zh('改密碼')}</button></div>`);
  o.classList.add('pr-page'); o.querySelector('.panel').classList.add('wide');
  const lb = o.querySelector('#prl'), draw = () => { lb.innerHTML = zh(S.settings.noLoan ? '關' : '開'); }; draw();
  lb.onclick = () => { SND.pop(); S.settings.noLoan = !S.settings.noLoan; save(); draw(); }; o.querySelector('#prc').onclick = () => { SND.pop(); parentSet(); };
}
