'use strict';
/* ===== 農場的手勢和視窗:挖水圳、翻堆肥、蜜蜂傳花粉、插秧機、收割機;種子攤、四季和收成祭、圖鑑、農夫市集、蓋東西 =====
   接在 harbor.js 後面(手勢視窗 hbTask、HB_TASK 在那裡)。規則都在 farmdata.js,這裡只管畫面。
   A = farm.js 給的 { sc, key, render(), ups(升到的等級), isOn(), page(第幾頁), mode('comp' 或 'gh') }。中途關掉什麼都不會變。 */

/* ---------- 手勢 ---------- */
// 沿著一條路開車:手指在車子附近,往前拖車子就跟著走(往回拖不會倒退)。pts = 路上的點;step = 點一下走多少;draw(比例, x, y, 角度)
function fmPath(pts, draw) {
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), all = seg.reduce((a, b) => a + b, 0); let s = 0;
  const at = d => { let i = 0; while (i < seg.length - 1 && d > seg[i]) d -= seg[i++]; const q = Math.min(1, d / seg[i]), a = pts[i], b = pts[i + 1]; return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI]; };
  return {
    move(x, y) { const [cx, cy] = at(s), d0 = Math.hypot(cx - x, cy - y); if (d0 > 150) return 0; let best = s, bd = d0; for (let t = s + 6; t <= Math.min(all, s + 90); t += 6) { const p = at(t), d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; best = t; } } return best > all - 14 ? 1 : (best - s) / all; },
    set(q) { s = q * all; draw(q, ...at(s)); }
  };
}
const fmSV = (x, y, w, k) => { const h = String(ico(k)); return /^<svg/.test(h) ? h.replace(/^<svg class="ic"/, `<svg x="${x - w / 2}" y="${y - w / 2}" width="${w}" height="${w}"`) : `<text x="${x}" y="${y + w * .36}" font-size="${w}" text-anchor="middle">${h}</text>`; };
// 車子朝右畫,中心在 (0,0)
const FM_TRANS = `<rect x="-48" y="-22" width="34" height="44" rx="5" fill="#8fcf6a" ${HB_O}/><path d="M-42 -14 h22 M-42 -4 h22 M-42 6 h22 M-42 16 h22" stroke="#4d8a2e" stroke-width="4" stroke-linecap="round"/><rect x="-16" y="-17" width="56" height="34" rx="9" fill="#e5605a" ${HB_O}/><rect x="-6" y="-11" width="20" height="22" rx="5" fill="#fff6de" ${HB_O}/><circle cx="4" cy="0" r="8" fill="#e8b84a" ${HB_O}/><path d="M-8 -26 h18 M22 -24 h16 M-8 26 h18 M22 24 h16" stroke="#4a3826" stroke-width="9" stroke-linecap="round"/>`;
const FM_COMBINE = `<rect x="-52" y="-30" width="82" height="60" rx="10" fill="#f2b632" ${HB_O}/><rect x="-44" y="-22" width="34" height="44" rx="6" fill="#ffe9a8" ${HB_O}/><circle cx="8" cy="0" r="11" fill="#e8b84a" ${HB_O}/><path d="M-46 -38 h70 M-46 38 h70" stroke="#4a3826" stroke-width="11" stroke-linecap="round"/><path d="M30 -36 H52 V36 H30Z" fill="#d8dee6" ${HB_O}/><path d="M52 -34 l10 6 l-10 6 l10 6 l-10 6 l10 6 l-10 6 l10 6 l-10 6 l10 6 l-10 6" fill="none" stroke="#4a3826" stroke-width="3"/>`;
const fmMove = (g, x, y, a) => g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})`);
// 走過的地方改變樣子:items = [x, y] 和它在路上的比例
const fmNear = (pts, xy) => { const n = 240, L = []; let sv = null; const P = fmPath(pts, (q, x, y) => { sv = [q, x, y]; }); for (let i = 0; i <= n; i++) { P.set(i / n); L.push(sv); } return xy.map(([x, y]) => L.reduce((a, b) => Math.hypot(b[1] - x, b[2] - y) < Math.hypot(a[1] - x, a[2] - y) ? b : a)[0]); };
// 挖水圳:拿鋤頭從水塔往右挖,水就跟著流過來
HB_TASK.fmdig = () => {
  let sv; const Y = 190, P = fmPath([[120, Y], [250, Y + 26], [390, Y - 22], [520, Y + 18], [650, Y]], (q, x, y) => { sv.querySelectorAll('.fd-w').forEach(w => { w.style.strokeDashoffset = 100 - q * 100; }); fmMove(sv.querySelector('.fd-t'), x, y - 34, 0); });
  const d = `M60 ${Y} H120 Q190 ${Y} 250 ${Y + 26} T390 ${Y - 22} T520 ${Y + 18} T690 ${Y}`;
  return {
    svg: `<rect width="700" height="380" rx="24" fill="#a8d878"/><path d="M0 70 H700 M0 320 H700" stroke="#8cc864" stroke-width="26"/>${[160, 300, 440, 580].flatMap(x => [[x, 82], [x, 318]]).map(([x, y]) => `<path d="M${x} ${y} q-14 -4 -16 -22 q14 2 16 22 q2 -20 18 -22 q0 18 -18 22Z" fill="#5fa83e" ${HB_O}/>`).join('')}
      <path d="${d}" fill="none" stroke="#c9a878" stroke-width="50" stroke-dasharray="6 16" stroke-linecap="round"/><path class="fd-w" d="${d}" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" fill="none" stroke="#8a5a2a" stroke-width="58"/><path class="fd-w" d="${d}" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" fill="none" stroke="#6cc7ee" stroke-width="40"/>
      <path d="M22 230 L34 150 M86 230 L74 150" stroke="#8a5a2a" stroke-width="8" stroke-linecap="round"/><rect x="18" y="86" width="72" height="68" rx="10" fill="#8fb4d8" ${HB_O}/><path d="M12 88 L54 56 L96 88Z" fill="#d9663f" ${HB_O}/><g class="fd-t"><path d="M0 34 L34 -58" stroke="#4a3826" stroke-width="13" stroke-linecap="round"/><path d="M0 34 L34 -58" stroke="#c79a66" stroke-width="8" stroke-linecap="round"/><path d="M-22 24 L10 14 L16 34 L-12 50Z" fill="#b8c2cf" ${HB_O}/></g>`, step: .2,
    bind(s) { sv = s; P.set(0); }, move: P.move, set: P.set
  };
};
// 翻堆肥:叉子上下翻,菜葉慢慢變成深色的堆肥
HB_TASK.fmturn = ks => {
  let sv, y0 = 0; const bits = Array.from({ length: 18 }, (_, i) => [150 + (i * 73) % 400, 190 + (i * 47) % 130, i % ks.length]);
  return {
    svg: `<rect width="700" height="380" rx="24" fill="#c4e69a"/><path d="M90 110 H610 V350 H90Z" fill="#8a5a2a" ${HB_O}/><path class="ft-pile" d="M104 340 V210 Q230 120 350 150 T596 200 V340Z" fill="#a8b86a" ${HB_O}/>${bits.map(([x, y, k]) => `<g class="ft-b">${fmSV(x, y, 54, ks[k])}</g>`).join('')}<path d="M90 300 H610 M90 350 H610" stroke="#c79a66" stroke-width="16"/><path d="M96 96 V360 M604 96 V360" stroke="#a8743c" stroke-width="20" stroke-linecap="round"/><g class="ft-s" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="0"><path d="M240 100 q-12 -18 0 -34 t0 -34 M350 90 q-12 -18 0 -34 t0 -34 M460 100 q-12 -18 0 -34 t0 -34"/></g>
      <g class="ft-f"><path d="M0 0 V-190" stroke="#4a3826" stroke-width="14" stroke-linecap="round"/><path d="M0 0 V-190" stroke="#c79a66" stroke-width="9" stroke-linecap="round"/><path d="M-30 60 V10 H30 V60 M-10 10 V62 M10 10 V62" fill="none" stroke="#4a3826" stroke-width="8" stroke-linecap="round"/></g>`, step: .15,
    bind(s) { sv = s; fmMove(sv.querySelector('.ft-f'), 350, 200, 0); },
    down(x, y) { y0 = y; }, move(x, y, dx, dy) { fmMove(sv.querySelector('.ft-f'), Math.max(150, Math.min(550, x)), Math.max(130, Math.min(270, y)), 0); return Math.abs(dy) / 1300; },
    set(q) { const m = (a, b) => Math.round(a + (b - a) * q); sv.querySelector('.ft-pile').setAttribute('fill', `rgb(${m(168, 92)},${m(184, 62)},${m(106, 36)})`); sv.querySelectorAll('.ft-b').forEach((g, i) => { g.style.opacity = Math.max(0, 1 - Math.max(0, q * 1.5 - i / 36)); g.style.transform = `translateY(${Math.sin(q * 26 + i) * 9}px)`; }); sv.querySelector('.ft-s').style.opacity = q * .8; }
  };
};
// 蜜蜂傳花粉:帶著蜜蜂飛過每一朵花
HB_TASK.fmbee = k => {
  const F = [[110, 110], [240, 270], [350, 110], [470, 280], [590, 120], [610, 300]]; let sv, left = F.map((_, i) => i);
  const go = i => { left = left.filter(x => x !== i); const g = sv.querySelectorAll('.fb-f')[i]; g.classList.add('on'); };
  return {
    svg: `<rect width="700" height="380" rx="24" fill="#bfe8a0"/><path d="M0 330 Q170 290 350 326 T700 316 V380 H0Z" fill="#8cc864"/>${F.map(([x, y]) => `<g class="fb-f"><path d="M${x} ${y + 20} q6 30 -4 60" fill="none" stroke="#4d8a2e" stroke-width="7" stroke-linecap="round"/>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="${x}" cy="${y - 22}" rx="13" ry="20" transform="rotate(${a} ${x} ${y})" fill="#fff" ${HB_O}/>`).join('')}<circle cx="${x}" cy="${y}" r="13" fill="#ffd54f" ${HB_O}/><g class="fb-k">${fmSV(x, y, 64, k)}</g></g>`).join('')}
      <g class="fb-b">${farmG('g_bee', -42, -46, 84, 84, `<ellipse cx="-8" cy="-22" rx="13" ry="18" fill="#fff" fill-opacity=".85" transform="rotate(-24 -8 -22)" ${HB_O}/><ellipse cx="12" cy="-22" rx="13" ry="18" fill="#fff" fill-opacity=".85" transform="rotate(18 12 -22)" ${HB_O}/><ellipse rx="27" ry="19" fill="#ffcf3f" ${HB_O}/><path d="M-8 -17 V17 M6 -18 V18" stroke="#4a3826" stroke-width="7"/><circle cx="19" cy="-4" r="3.500" fill="#33241a"/><path d="M22 -16 q8 -10 14 -8" fill="none" stroke="#4a3826" stroke-width="3" stroke-linecap="round"/>`)}</g>`, step: 1 / 6,
    bind(s) { sv = s; fmMove(sv.querySelector('.fb-b'), 40, 200, 0); },
    move(x, y) { fmMove(sv.querySelector('.fb-b'), x, y, 0); const hit = left.filter(i => Math.hypot(F[i][0] - x, F[i][1] - y) < 50); hit.forEach(go); if (hit.length) SND.pop(); return hit.length / 6; },
    set(q) { while (left.length > 6 - Math.round(q * 6)) { const i = left[0]; go(i); fmMove(sv.querySelector('.fb-b'), F[i][0], F[i][1] - 30, 0); } }
  };
};
// 插秧機:上上下下來回開,後面種出一排一排的秧苗
HB_TASK.fmtrans = () => {
  const pts = [[110, 60], [110, 320], [230, 320], [230, 60], [350, 60], [350, 320], [470, 320], [470, 60], [590, 60], [590, 320]], xy = [110, 230, 350, 470, 590].flatMap(x => [70, 120, 170, 220, 270, 320].flatMap(y => [[x - 24, y], [x + 24, y]])), wh = fmNear(pts, xy.map(([x, y]) => [Math.round((x - 110) / 120) * 120 + 110, y])); let sv, el;
  const P = fmPath(pts, (q, x, y, a) => { fmMove(sv.querySelector('.fv'), x, y, a); el.forEach((g, i) => { g.style.opacity = q > wh[i] + .012 || q >= 1 ? 1 : 0; }); });
  return {
    svg: `<rect width="700" height="380" rx="24" fill="#8a6a40"/><rect x="16" y="16" width="668" height="348" rx="16" fill="#8fd0e4"/><path d="M50 40 h50 M300 34 h60 M560 44 h60 M180 200 h40 M410 190 h40 M60 346 h60 M520 350 h70" stroke="#dff5fb" stroke-width="6" stroke-linecap="round"/><polyline points="${pts.map(p => p.join()).join(' ')}" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="4 16" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>${xy.map(([x, y]) => `<path class="fv-s" d="M${x} ${y + 8} q-5 -14 -13 -20 M${x} ${y + 8} q0 -16 0 -28 M${x} ${y + 8} q5 -14 13 -20" fill="none" stroke="#4d9a2e" stroke-width="5" stroke-linecap="round" opacity="0"/>`).join('')}<g class="fv">${farmG('g_trans', -54, -36, 108, 72, FM_TRANS)}</g>`, step: .12,
    bind(s) { sv = s; el = [...s.querySelectorAll('.fv-s')]; P.set(0); }, move: P.move, set: P.set
  };
};
// 收割機:從外圈往裡面繞,走過的地方變成稻稈
HB_TASK.fmcomb = () => {
  const pts = [[70, 60], [630, 60], [630, 320], [70, 320], [70, 150], [530, 150], [530, 232], [180, 232]], xy = []; for (let y = 50; y < 350; y += 46) for (let x = 46; x < 680; x += 38) xy.push([x, y]); const wh = fmNear(pts, xy); let sv, el;
  const P = fmPath(pts, (q, x, y, a) => { fmMove(sv.querySelector('.fv'), x, y, a); el.forEach((g, i) => g.classList.toggle('cut', q >= 1 || q > wh[i])); });
  return {
    svg: `<rect width="700" height="380" rx="24" fill="#d9b06a"/>${xy.map(([x, y]) => `<g class="fc-s"><path class="fc-a" d="M${x} ${y + 18} V${y - 6} M${x - 8} ${y + 18} q-1 -14 -6 -22 M${x + 8} ${y + 18} q1 -14 6 -22" fill="none" stroke="#c99a2e" stroke-width="4" stroke-linecap="round"/><path class="fc-a" d="M${x} ${y - 6} v-8 M${x - 14} ${y - 4} l-3 -7 M${x + 14} ${y - 4} l3 -7" stroke="#f7d768" stroke-width="10" stroke-linecap="round"/><path class="fc-c" d="M${x - 8} ${y + 18} v-7 M${x} ${y + 18} v-7 M${x + 8} ${y + 18} v-7" stroke="#a87a3a" stroke-width="4" stroke-linecap="round"/></g>`).join('')}<polyline points="${pts.map(p => p.join()).join(' ')}" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="4 16" stroke-linecap="round" stroke-linejoin="round"/><g class="fv">${farmG('g_comb', -60, -50, 132, 100, FM_COMBINE)}</g>`, step: .12,
    bind(s) { sv = s; el = [...s.querySelectorAll('.fc-s')]; P.set(0); }, move: P.move, set: P.set
  };
};
// 開手勢視窗:做完才算數(done),然後說一句知識
function fmTask(A, kind, title, tip, arg, done) { hbTask({ kind, title, say: tip, arg }, () => { done(); setTimeout(() => { if (A.isOn()) A.render(); }, 1000); }); const v = stage.querySelector('.hb-ts'); if (v) v.insertAdjacentHTML('beforeend', farmG('g_wash', 0, 0, 700, 380, '')); say(tip, 'guide'); }
const fmSay = (A, t, know) => { toast(t, 2800); say(t + (know ? '。' + know : ''), A.key); };

/* ---------- 種子攤 ---------- */
function fmSeedStall(A) {
  const o = overlay('🌱 種子攤', '<div id="fsd"></div>'), bx = o.querySelector('#fsd'), S1 = seasonNow();
  const draw = () => { bx.innerHTML = `<div class="sn-sum">${zh(`${S1.n}的種子,每天都不一樣。口袋裡有 ${wallet().twd} 元`)}</div>` + fmShop().map(({ k, left }) => { const Z = ZONES.find(z => z.id === zoneOf(k)); return `<div class="row"><span style="font-size:48px">${ico(k)}</span><div class="sn-tx">${zh(k)}<small>${Z.ic} ${zh('種[ㄓㄨㄥˋ]在' + Z.n)}${(S.seed || {})[k] ? ' ・ ' + zh('手上有 ' + S.seed[k] + ' 包') : ''}</small></div><button class="btn${left ? ' go' : ''}" data-k="${k}" ${left ? '' : 'disabled style="opacity:.5"'}>${left ? FM_COST.seed + ' ' + zh('元') : zh('賣完了')}</button></div>`; }).join(''); };
  bx.onclick = ev => { const b = ev.target.closest('[data-k]'); if (!b || b.disabled) return; if (!fmBuySeed(b.dataset.k)) { SND.soft(); toast('錢不夠,交訂單就能賺到'); return; } SND.ok(); toast('買了一包' + b.dataset.k + '的種子'); draw(); A.render(); };
  draw();
}

/* ---------- 四季和收成祭 ---------- */
function fmSeason(A) {
  const Q = seasonNow(), W = weatherNow(), n = fmFestN(), dn = fmFestDone(), ok = !dn && n >= FM_FEST, L = fmPool().filter(k => FM_SE[k]);
  const o = overlay(`${Q.ic} ${Q.n}`, `<div class="row">${zh(`${Q.m}是${Q.n}。這一季還有 ${Q.left} 天。`)}</div><div class="row">${W.rain ? '🌧️ ' + zh('今天下雨,田會自動澆水。') : wxTxt(W).split(' ')[0] + ' ' + zh('今天沒有下雨,記得幫田澆水。')}</div>
    <div class="row fm-fs">${zh('🎪 收成祭')} ${dn ? zh('這一季辦過了,下一季再來!') : `<span class="sn-pg">${n}/${FM_FEST} ${snBar(n, FM_FEST)}</span><small>${zh('收成的田數夠了就能辦')}</small>`}</div><div class="fm-ses">${SEASON.map((s, i) => { const c = Object.keys(fmData().fest).filter(k => k.endsWith('-' + (i + 1))).length; return `<div class="${c ? 'on' : ''}" style="background:${s.c}"><span>${s.ic}</span><small>${zh(s.n)}</small><b>${c ? '🎀 ' + c : ''}</b></div>`; }).join('')}</div>
    <div>${zh(Q.n + '的當季作物')}</div><div class="fm-gd">${L.map(k => `<div><span>${ico(k)}</span><small>${zh(k)}</small></div>`).join('')}</div>`);
  if (ok) o.querySelector('.pf').prepend(btn('🎪 辦收成祭', 0, 0, () => { o.remove(); fmFestGo(A); }, 'ok'));
}
function fmFestGo(A) {
  const Q = seasonNow(), ks = fmPlants().filter(k => fmSpare(k) > 0), pick = [];
  const o = overlay(`🎪 ${Q.n}的收成祭`, `<div class="sn-sum">${zh('挑 1 到 3 種作物擺上桌,請大家一起吃。')}</div><div class="fm-tb"></div><div class="fm-gd pk">${ks.map(k => `<button data-k="${k}"><span>${ico(k)}</span><small>${zh(k)}</small></button>`).join('') || `<div class="row">${zh('先多收成一點,留一個當種子,其他的就能擺上桌。')}</div>`}</div>`, null, '再等一下');
  const tb = o.querySelector('.fm-tb'), draw = () => { tb.innerHTML = [0, 1, 2].map(i => `<div>${pick[i] ? ico(pick[i]) : ''}</div>`).join(''); o.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('on', pick.includes(b.dataset.k))); };
  o.querySelector('.pk').onclick = ev => { const b = ev.target.closest('[data-k]'); if (!b) return; SND.pop(); const i = pick.indexOf(b.dataset.k); if (i >= 0) pick.splice(i, 1); else if (pick.length < 3) pick.push(b.dataset.k); draw(); };
  o.querySelector('.pf').prepend(btn('🎉 開始', 0, 0, () => {
    const r = fmFest(pick); if (!r) { SND.soft(); toast('先挑一種作物擺上桌'); return; } o.remove(); A.render();
    for (let i = 0; i < 5; i++) setTimeout(() => { if (A.isOn()) { tone(330 + i * 90, .25, 'triangle', 0, .08); burst(200 + i * 160, 300 + i % 2 * 90, ['🎉', '🎊', '✨', '⭐']); } }, i * 220);
    const who = S.town ? tmResidents(S.town) : ['rabbit', 'otter', 'blackBear'], t = `大家吃了你種的${pick.join('、')},都說好好吃!${Q.n}的收成祭辦得真熱鬧。`;
    setTimeout(() => { if (!A.isOn()) return; overlay(`🎀 ${Q.n}的彩帶`, `<div style="text-align:center">${who.map(f => face(f, 72)).join(' ')}</div><div class="fm-tb">${pick.map(k => `<div>${ico(k)}</div>`).join('')}</div><div class="row">${zh(t)}</div><div class="row">${zh(`得到 ${r.net} 元和一條${Q.n}的彩帶!`)}</div>`, () => A.ups(r.up), '好開心'); say(t, 'guide'); }, 1300);
  }, 'ok')); draw(); say('挑幾種作物擺上桌,請大家一起吃', 'guide');
}

/* ---------- 堆肥 ---------- */
function fmCompPanel(A) {
  const T = fmData().tool, wait = T.bin ? FM_COMP_MS - (fmNow() - T.bin) : 0, pick = [];
  if (T.bin && wait <= 0) return fmTask(A, 'fmturn', '🟤 翻堆肥', '拿著叉子上下翻,讓空氣跑進去', [['高麗菜', '地瓜', '蘋果']], () => { fmBinOut(); fmSay(A, '堆肥做好了,得到 3 份', FM_KNOW.comp); });
  const ks = fmPlants().filter(k => fmSpare(k) > 0), left = k => fmSpare(k) - pick.filter(x => x === k).length;
  const o = overlay('🟤 堆肥', `<div class="row">${zh(`手上有 ${T.comp || 0} 份堆肥。撒在田裡,地力就會加滿,作物的品質也會變好。`)}</div>` + (T.bin ? `<div class="row">⏳ ${zh('堆肥箱正在發酵,再等 ' + mmss(wait))}</div>` : `<div class="row">${zh('挑 3 個多的作物放進堆肥箱,等 10 分鐘就能翻一翻。')}</div><div class="fm-tb"></div><div class="fm-gd pk"></div>`));
  if (T.comp > 0) o.querySelector('.pf').prepend(btn('🟤 撒堆肥', 0, 0, () => { o.remove(); A.mode('comp'); say('點一塊田,把堆肥撒進去', 'guide'); }, 'ok'));
  if (T.bin) return;
  const gd = o.querySelector('.pk'), tb = o.querySelector('.fm-tb'), draw = () => { tb.innerHTML = [0, 1, 2].map(i => `<div>${pick[i] ? ico(pick[i]) : ''}</div>`).join(''); gd.innerHTML = ks.map(k => `<button data-k="${k}" ${left(k) > 0 ? '' : 'disabled'}><span>${ico(k)}</span><small>${zh(k)}</small><u>${left(k)}</u></button>`).join('') || `<div class="row">${zh('先多收成一點,留一個當種子,其他的就能做堆肥。')}</div>`; };
  gd.onclick = ev => { const b = ev.target.closest('[data-k]'); if (!b || b.disabled || pick.length >= 3) return; SND.pop(); pick.push(b.dataset.k); draw(); if (pick.length < FM_COMP_IN) return; setTimeout(() => { if (!o.isConnected || !fmBin(pick)) return; o.remove(); A.render(); SND.ok(); fmSay(A, '放進堆肥箱了!10 分鐘以後,再來翻一翻'); }, 350); };
  tb.onclick = () => { if (pick.length && pick.length < FM_COMP_IN) { SND.soft(); pick.pop(); draw(); } };
  draw();
}

/* ---------- 蜜蜂、插秧機、收割機 ---------- */
function fmBeeGo(A) {
  const L = fmAll().filter(fmFlower);
  if (!L.length) { const t = '現在沒有正在開花的瓜果。種南瓜、西瓜、番茄這些作物,澆兩次水就會開花'; toast(t, 3000); say(t, 'guide'); return; }
  fmTask(A, 'fmbee', '🐝 傳花粉', '帶著蜜蜂飛過每一朵花', [fmData().plots[L[0]].k], () => { const r = fmPollen(); if (!r) return; fmSay(A, `蜜蜂幫 ${r.n} 塊田傳好花粉了!收成會多 1 個` + (r.honey ? `,還得到 ${r.honey} 罐蜂蜜` : ''), FM_KNOW.bee); });
}
function fmTransGo(A) {
  const n = fmPaddy().length, ks = FM_RICE.filter(fmCan), no = !n ? '水田都種[ㄓㄨㄥˋ]滿了,收成以後再來插秧' : !ks.length ? '手上沒有稻米或糯米的種子,到種子攤看看,或按「旅行去!」找找看' : '';
  if (no) { SND.soft(); toast(no, 2800); say(no, 'guide'); return; }
  const go = k => fmTask(A, 'fmtrans', '🚜 插秧', '拖著插秧機,沿著白線來回走', [], () => { const r = fmTrans(k); fmSay(A, `插好 ${r} 塊水田的${k}了,也澆好水了`, FM_KNOW.trans); });
  if (ks.length === 1) return go(ks[0]);
  const o = overlay('🚜 要插哪一種秧?', ks.map(k => `<div class="row"><span style="font-size:48px">${ico(k)}</span>${zh(k)}<button class="btn go" data-k="${k}">${zh('就是它')}</button></div>`).join(''));
  o.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { o.remove(); go(b.dataset.k); }; });
}
function fmCombGo(A) {
  const L = fmGold(); if (!L.length) { const t = '還沒有成熟的稻子或麥子,變成金黃色再來收割'; SND.soft(); toast(t, 2800); say(t, 'guide'); return; }
  fmTask(A, 'fmcomb', '🌾 收割', '拖著收割機,沿著白線從外圈繞到中間', [], () => {
    const was = farmReady(), R = fmComb(); if (!R) return; const g = {}, up = R.flatMap(r => r.up); R.forEach(r => { g[r.k] = (g[r.k] || 0) + r.n; }); A.ups(up);
    fmSay(A, '收割好了!得到' + Object.entries(g).map(([k, n]) => ` ${n} 個${k}`).join('、') + ',稻稈變成 1 份堆肥' + orderMsg(was), up.length ? '' : FM_KNOW.comb);
  });
}

/* ---------- 蓋東西 ---------- */
function fmShed(A) {
  const o = overlay('🔨 蓋東西', '<div id="fsh"></div>'), bx = o.querySelector('#fsh');
  const I = [['lady', '🐞', '瓢蟲的家', '種花留給瓢蟲住。菜園的害蟲會變少。'], ['tower', '🗼', '水塔', '有了水塔,就能挖水圳。'], ['drip', '🚿', '滴灌管', '缺水的時候,每塊田都少用一點水池的水。'], ['bee', '🐝', '蜂箱', '瓜果開花的時候,蜜蜂會幫忙。'], ['trans', '🚜', '插秧機', '一次種[ㄓㄨㄥˋ]好所有的水田。'], ['comb', saIc('harvester', '🌾'), '收割機', '一次收好所有的稻子和麥子。']];
  const draw = () => {
    const D = fmData(), T = D.tool, cn = Object.keys(T.canal || {}).length, gh = Object.keys(T.gh || {}).length, rows = Array.from({ length: fmPages() * 2 }, (_, r) => r).filter(r => !(T.canal || {})[r] && [0, 1, 2, 3].some(c => fmOpen(r * 4 + c)));
    const row = (id, ic, n, d, right) => `<div class="row"><span class="sn-ic">${ic}</span><div class="sn-tx">${zh(n)}<small>${zh(d)}</small></div>${right || `<button class="btn go" data-b="${id}">${FM_COST[id]} ${zh('元')}</button>`}</div>`, have = `<span class="sn-pg">✔ ${zh('有了')}</span>`;
    bx.innerHTML = `<div class="sn-sum">${zh(`口袋裡有 ${wallet().twd} 元。想一想,先蓋哪一個?`)}</div>` + I.filter(x => fmOn(FM_LVOF[x[0]])).map(x => row(...x, T[x[0]] ? have : '')).join('') + (T.tower ? row('canal', '💧', '水圳', rows.length ? `第 ${(rows[0] >> 1) + 1} 頁${rows[0] % 2 ? '下面' : '上面'}那一排,以後一次澆一整排。` : `挖好 ${cn} 排了。`, rows.length ? '' : have) : '')
      + (fmOn('gh') ? row('gh', '🏡', '溫室', `蓋在菜園或果園,每一季都長得一樣快。已經蓋了 ${gh} 間,最多 ${FM_GH_MAX} 間。`, gh >= FM_GH_MAX ? have : '') : '');
    bx.dataset.r = rows.length ? rows[0] : -1;
  };
  bx.onclick = ev => {
    const b = ev.target.closest('[data-b]'); if (!b) return; const t = b.dataset.b; SND.pop();
    if (wallet().twd < FM_COST[t]) { SND.soft(); toast('錢不夠,交訂單或到市集就能賺到'); return; }
    if (t === 'gh') { o.remove(); A.mode('gh'); say(FM_KNOW.gh + '點一塊菜園或果園,在上面蓋溫室', 'guide'); return; }
    if (t === 'canal') { const r = +bx.dataset.r; o.remove(); A.page(r >> 1); fmTask(A, 'fmdig', '💧 挖水圳', '從水塔往右挖,水就會流過來', [], () => { if (fmCanal(r)) fmSay(A, '水圳挖好了!點一塊田,就能澆一整排', FM_KNOW.canal); }); return; }
    if (!fmBuild(t)) return; SND.ok(); const n = I.find(x => x[0] === t)[2]; draw(); A.render(); toast(n + '蓋好了!'); say(n + (t === 'tower' ? '蓋好了,現在可以挖水圳' : t === 'lady' ? '蓋好了。' + FM_CARE.aphid[2] : t === 'drip' ? '裝好了。' + FM_DRIP_KNOW : '準備好了,按下面的小牌子就能用'), 'guide');
  };
  draw();
}

/* ---------- 作物圖鑑 ---------- */
function fmBook() {
  const D = fmData(), L = fmPlants().sort((a, b) => !!D.book[b] - !!D.book[a]), n = fmKinds(D), RB = Object.keys(D.fest).length;
  const o = overlay('📖 作物圖鑑', `<div class="sn-sum">${zh(`收成過 ${n} 種,一共 ${L.length} 種。收成祭的彩帶有 ${RB} 條。`)}</div><div class="fm-gd bk">${L.map(k => { const B = D.book[k]; return `<button data-k="${k}" class="${B ? '' : 'no'}"><span>${ico(k)}</span><small>${B ? zh(k) : '?'}</small>${B && fmOn('star') ? `<em>${'★'.repeat(B.s)}</em>` : ''}</button>`; }).join('')}</div>`);
  o.querySelector('.bk').onclick = ev => {
    const b = ev.target.closest('[data-k]'); if (!b) return; SND.pop(); const k = b.dataset.k, B = D.book[k], Z = ZONES.find(z => z.id === zoneOf(k)), f = fmFact(k);
    if (!B) { const t = `還沒收成過。它種[ㄓㄨㄥˋ]在${Z.n},${FM_SE[k] ? fmSeTxt(k) + '長得最好' : fmSeTxt(k)}`; toast(t, 2600); say(t, 'guide'); return; }
    overlay(k, `<div class="sn-big">${ico(k)}</div><div class="row">${Z.ic} ${zh(`種[ㄓㄨㄥˋ]在${Z.n}。${FM_SE[k] ? '當季:' : ''}${fmSeTxt(k)}`)}</div><div class="row">🧺 ${zh(`收成過 ${B.n} 塊田`)}${fmOn('star') ? ' ' + '★'.repeat(B.s) : ''}</div>${FM_BEAN.includes(k) ? `<div class="row">🟤 ${zh('豆類,會讓地力變好')}</div>` : ''}${FM_BEE.includes(k) ? `<div class="row">🐝 ${zh('開花的時候,蜜蜂可以幫忙')}</div>` : ''}${f ? `<div class="row">💡 ${zh(f)}</div>` : ''}`); if (f) say(f, 'guide');
  };
}
COLL_EXTRA['作物'] = (q, has) => { const D = S.farm && S.farm.book || {}; return Object.keys(D).filter(k => KIND[k] === 'plant' && has(k)).map(k => { const f = fmFact(k); return `<div class="row" style="display:block"><span style="font-size:34px">${ico(k)}</span> ${zh(k)} ${'★'.repeat(D[k].s)} <small>${zh(`收成過 ${D[k].n} 塊田`)}</small>${f ? `<div>${zh(f)}</div>` : ''}</div>`; }).join(''); };

/* ---------- 農夫市集 ---------- */
function fmMarket(A) {
  const o = overlay('⛺ 農夫市集', '<div id="fmk"></div>'), bx = o.querySelector('#fmk'), N = farmNeeds(); let up = [], cur = -1;
  const draw = () => {
    const c = fmCust(), G = fmGoods();
    if (!c) { bx.innerHTML = `<div class="sn-big">🎪</div><div class="row">${zh('今天的客人都回家了,謝謝你!明天早上再來擺攤吧。')}</div>`; return; }
    bx.innerHTML = `<div class="fm-cu">${face(c.who, 96)}<div class="fm-bb">${zh(c.say)}</div><div class="fm-no">${c.j + 1}/${FM_CUST}</div></div><div class="sn-sum">${zh('點一種作物賣給牠,一次最多 2 個。剛好是牠想要的,價錢多一半!')}</div><div class="fm-gd mk">${G.map(([k, s, n]) => `<button data-k="${k}" data-s="${s}"><span>${ico(k)}</span><small>${zh(k)}</small><u>${n}</u><em>${'★'.repeat(s)}</em><i>${fmPrice(k, s, false)} ${zh('元')}</i>${N[k] ? '<b>📋</b>' : ''}</button>`).join('') || `<div class="row">${zh('沒有多的作物可以賣。每一種都要留一個當種子,先去收成吧!')}</div>`}</div>${G.some(x => N[x[0]]) ? `<div class="sn-sum">📋 ${zh('是小鎮訂單需要的,想一想要不要留著。')}</div>` : ''}`;
    if (c.j !== cur) { cur = c.j; say(c.say, c.who); }
  };
  const skip = btn('下一位', 0, 0, () => { fmSkip(); draw(); if (!fmCust()) skip.remove(); }, 'ok'); if (fmCust()) o.querySelector('.pf').prepend(skip);
  o.querySelector('.pf').lastChild.addEventListener('click', () => { A.render(); A.ups(up); });
  bx.onclick = ev => {
    const b = ev.target.closest('[data-s]'); if (!b) return; const r = fmSell(b.dataset.k, +b.dataset.s); if (!r) return; SND.ok(); up.push(...r.up);
    toast((r.hit ? '就是這個!' : '謝謝你!') + `賣了 ${r.n} 個${b.dataset.k},得到 ${r.coin} 元` + (r.net < r.coin ? '(先還銀行)' : ''), 2400); draw(); if (!fmCust()) skip.remove(); A.render();
  };
  draw();
}
