'use strict';
/* ===== 場景共用底座:四季、場景等級(10 級)、任務 =====
   農場第一個用,之後牧場、漁港等場景照樣接。天氣沿用 port.js 的 weatherNow(),這裡不另外算。
   一個場景要做的事:snReg('farm', { 名稱、10 級的說明、任務 }) → 玩的時候呼叫 snAdd() 記次數、snXp() 加經驗。
   存檔放在那個場景自己的資料裡:lv 等級、xp 這一級的經驗、task { c 總次數, done 做完的, k 哪一季, s 這一季的次數, sd 這一季做完的, day 上次玩是哪天 }。
   沒有失敗:任務沒有期限,換季只會換新的季節任務,不會扣東西。 */

/* ---------- 四季:跟著日期走 ---------- */
const SEASON = [
  { n: '春天', ic: '🌸', m: '3 月到 5 月', c: '#ffdbe6' }, { n: '夏天', ic: '🌻', m: '6 月到 8 月', c: '#d8f0a8' },
  { n: '秋天', ic: '🍁', m: '9 月到 11 月', c: '#ffdca8' }, { n: '冬天', ic: '❄️', m: '12 月到 2 月', c: '#dcecf8' }
];
/** 現在是哪一季:i = 0 春 1 夏 2 秋 3 冬;key 每一年每一季都不同(1、2 月算前一年的冬天);left = 這一季還有幾天 */
function seasonNow(t = gNow()) {
  const d = new Date(t), m = d.getMonth() + 1, y = d.getFullYear(), i = m === 12 || m < 3 ? 3 : Math.floor(m / 3) - 1, end = new Date(m === 12 ? y + 1 : y, [5, 8, 11, 2][i], 1);
  return Object.assign({ i, key: (m < 3 ? y - 1 : y) + '-' + (i + 1), left: dayNum(gDay(end.getTime())) - dayNum(gDay(t)) }, SEASON[i]);
}

/* ---------- 場景等級 ---------- */
const SN = {}, SN_MAX = 10, SN_NEED = [12, 25, 45, 70, 100, 130, 160, 200, 250];      // 第 n 級升下一級要的經驗
/** def = { n 場景名稱, data() 存檔(沒有就回傳 null), lv: 10 個 [圖, 開放什麼, 說明], tasks: [...], gift(lv) 升級送的東西,回傳要說的話 } */
function snReg(id, def) { SN[id] = def; }
// 補齊欄位;換季就把季節任務重新開始
function snInit(D) {
  if (!D.lv) { D.lv = 1; D.xp = 0; }
  const T = D.task = D.task || {}; T.c = T.c || {}; T.done = T.done || {}; const k = seasonNow().key;
  if (T.k !== k) { T.k = k; T.s = {}; T.sd = {}; }
  return D;
}
const snData = id => { const D = SN[id].data(); return D ? snInit(D) : null; };
const snOpen = (id, lv) => { const D = snData(id); return !!D && D.lv >= lv; };
/** 加經驗,回傳升到哪幾級(通常是空的) */
function snXp(id, n) { const D = snData(id), up = []; if (!D || D.lv >= SN_MAX) return up; D.xp += n; while (D.lv < SN_MAX && D.xp >= SN_NEED[D.lv - 1]) { D.xp -= SN_NEED[D.lv - 1]; up.push(++D.lv); } if (D.lv >= SN_MAX) D.xp = 0; return up; }

/* ---------- 任務:t 's' 一次、'm' 幾天、'l' 一季;c = 次數的名字,或 D => 數字;per = 1 每一季重來 ---------- */
const SN_KIND = { s: ['👣', '小任務'], m: ['📅', '這幾天'], l: ['🏆', '大目標'] };
/** 記一次做過的事(總數和這一季都記) */
function snAdd(id, c, n = 1) { const D = snData(id); if (!D) return; const T = D.task; T.c[c] = (T.c[c] || 0) + n; T.s[c] = (T.s[c] || 0) + n; }
/** 今天第一次玩:記一天 */
function snDay(id) { const D = snData(id); if (!D || D.task.day === gDay()) return; D.task.day = gDay(); snAdd(id, 'days'); }
const snGot = (D, t) => Math.min(t.g, typeof t.c === 'function' ? t.c(D) : ((t.per ? D.task.s : D.task.c)[t.c] || 0));
const snDone = (D, t) => !!(t.per ? D.task.sd : D.task.done)[t.id];
const snReady = (D, t) => t.lv <= D.lv && !snDone(D, t) && snGot(D, t) >= t.g;
/** 現在看得到的任務:每一種最多 n 個,做完的(可以領獎)排前面。一次只露出幾個,才不會太多 */
function snList(id, n = 2) {
  const D = snData(id), L = SN[id].tasks.filter(t => t.lv <= D.lv && !snDone(D, t));
  return Object.keys(SN_KIND).flatMap(k => L.filter(t => t.t === k).sort((a, b) => snReady(D, b) - snReady(D, a)).slice(0, n));
}
const snReadyN = id => { const D = snData(id); return SN[id].tasks.filter(t => snReady(D, t)).length; };
/** 領獎:只給一次。回傳 { t, net, up } 或 null */
function snClaim(id, tid) {
  const D = snData(id), t = SN[id].tasks.find(x => x.id === tid); if (!t || !snReady(D, t)) return null;
  (t.per ? D.task.sd : D.task.done)[tid] = 1; const net = t.coin ? earn(t.coin, 'twd', SN[id].n + '任務') : 0, up = snXp(id, t.xp); save(); return { t, net, up };
}

/* ---------- 視窗:等級、任務、升級(每個場景共用) ---------- */
const snBar = (a, b) => `<span class="sn-bar"><i style="width:${Math.round(Math.min(1, a / b) * 100)}%"></i></span>`;
function snLvPanel(id) {
  const D = snData(id), M = D.lv >= SN_MAX;
  overlay(`${SN[id].n} ${D.lv} 級`, `<div class="row sn-lv">${M ? zh('已經是最高級了,好厲害!') : zh(`再 ${SN_NEED[D.lv - 1] - D.xp} 點經驗就升級`) + snBar(D.xp, SN_NEED[D.lv - 1])}</div>` + SN[id].lv.map(([ic, n, d], i) => {
    const on = i < D.lv; if (i > D.lv) return '';      // 只看得到下一級,後面的先不說
    return `<div class="row sn-lr${on ? '' : ' off'}"><b class="sn-no">${i + 1}</b><span class="sn-ic">${ic}</span><div class="sn-tx">${zh(n)}<small>${zh(on ? d : '下一級開放')}</small></div></div>`;
  }).reverse().join(''));
}
/** 任務視窗;after(up) = 領獎之後(up 是升到的等級) */
function snTaskPanel(id, after) {
  const o = overlay('🎯 任務', '<div id="sntk"></div>'), bx = o.querySelector('#sntk'), D0 = () => snData(id);
  const draw = () => {
    const D = snData(id), L = snList(id), all = SN[id].tasks.length, dn = Object.keys(D.task.done).length + Object.keys(D.task.sd).length;
    bx.innerHTML = `<div class="sn-sum">${zh(`做完 ${dn} 個,一共 ${all} 個。慢慢做,沒有期限。`)}</div>` + (L.map(t => { const g = snGot(D, t), ok = g >= t.g; return `<div class="row sn-tk${ok ? ' ok' : ''}"><span class="sn-ic">${SN_KIND[t.t][0]}</span><div class="sn-tx">${zh(t.n)}<small>${zh(t.per ? '這一季' : SN_KIND[t.t][1])}${t.xp && D.lv < SN_MAX ? ` ・ ${zh('經驗')} +${t.xp}` : ''}${t.coin ? ' ・ ' + t.coin + ' ' + zh('元') : ''}</small></div>${ok ? `<button class="btn go" data-t="${t.id}">${zh('領獎')}</button>` : `<div class="sn-pg">${g}/${t.g}${snBar(g, t.g)}</div>`}</div>`; }).join('') || `<div class="row">${zh('現在的任務都做完了!升級或換季的時候,會有新的任務。')}</div>`);
  };
  bx.onclick = ev => { const b = ev.target.closest('[data-t]'); if (!b) return; const r = snClaim(id, b.dataset.t); if (!r) return; SND.ok(); toast('任務完成!' + [r.net ? `得到 ${r.net} 元` : '', r.t.xp && (D0().lv < SN_MAX || r.up.length) ? `經驗加 ${r.t.xp}` : ''].filter(Boolean).join(','), 2200); if (r.up.length) o.remove(); else draw(); after(r.up); };
  draw();
}
/** 升級視窗:說新開放的玩法。一次升好幾級就一個一個說 */
function snLvShow(id, ups, done) {
  if (!ups.length) { if (done) done(); return; }
  const lv = ups[0], [ic, n, d] = SN[id].lv[lv - 1], g = SN[id].gift ? SN[id].gift(lv) : ''; SND.ok();
  overlay(`${SN[id].n}升到 ${lv} 級!`, `<div class="sn-big">${ic}</div><div class="row">${zh('新玩法:' + n)}</div><div class="row">${zh(d)}</div>${g ? `<div class="row">${zh('🎁 ' + g)}</div>` : ''}`, () => snLvShow(id, ups.slice(1), done), '太棒了');
  say(`${SN[id].n}升到${lv}級了!${d}`, 'guide');
}
