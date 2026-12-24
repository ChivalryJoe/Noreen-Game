'use strict';
/* ===== 雜貨舖升級:包裹櫃台;核心手勢是「摺紙」和「繞緞帶」 =====
   取代 town2.js 的 shopScreen();買東西、賣食材(shopBuy、shopSell)和商品資料沿用 town2.js。
   材料湊齊的訂單可以先包起來再交,多賺兩成;包不包都可以,不包一樣能直接交。
   每位居民有喜歡的紙和緞帶(WR_LIKE):說的話就是線索,選對了會特別道謝,選別的一樣多賺。
   存檔:S.shop 多 wd(哪天)、wn(那天包了幾份)、like{居民: 1 知道紙 + 2 知道緞帶};訂單多 wr{p 紙, r 緞帶}。
   包好的那一刻材料就放進包裹,所以包好的訂單隨時都能交,不會被別的地方用掉。中途關掉什麼都不會變。 */

/* ---------- 規則(不碰畫面) ---------- */
const WR_CAP = [0, 3, 5, 7], WR_BONUS = .2;      // 雜貨舖 1、2、3 級,每天可以包幾份;包好的訂單多賺幾成
const WR_PAPER = ['草地', '海浪', '蜂巢', '木紋', '星空', '斑點'], WR_RIB = [['紅色', '#e5534b'], ['橘色', '#f59a3c'], ['黃色', '#ffd54f'], ['綠色', '#5cae4a'], ['藍色', '#4f93d4']];
const WR_LIKE = {
  rabbit: { p: 0, r: 0, say: '看到青青的草地,我就覺得好安心。緞帶要像紅蘋果的顏色!' },
  otter: { p: 1, r: 4, say: '我每天都在水裡玩,最喜歡一波一波的浪。緞帶要像晴天的天空!' },
  blackBear: { p: 2, r: 1, say: '一想到蜂蜜,我的肚子就咕嚕咕嚕叫。緞帶要像橘子一樣!' },
  pangolin: { p: 3, r: 3, say: '我天天蓋房子,最喜歡木頭的紋路。緞帶要像樹葉的顏色!' },
  owl: { p: 4, r: 2, say: '我晚上才出門,最喜歡一閃一閃的夜空。緞帶要像月亮的顏色!' },
  leopardCat: { p: 5, r: 3, say: '選和我身上一樣的花紋吧!緞帶要像森林的顏色,躲在裡面最安心。' }
};
// 舊存檔、缺欄位都補齊;換日就重新算
function wrData() { const D = S.shop = S.shop || {}; D.own = D.own || {}; D.like = D.like || {}; if (D.wd !== gDay()) { D.wd = gDay(); D.wn = 0; } return D; }
const wrCap = T => WR_CAP[Math.min(3, tmLv(T, 'shop'))] || WR_CAP[1], wrLeft = T => Math.max(0, wrCap(T) - (wrData().wn || 0));
const wrCan = (T, o) => !!o && !o.wr && tmReady(o) && wrLeft(T) > 0;
/** 包起來:材料放進包裹、今天的份數加一。不能包就回傳 false,什麼都不變 */
function wrWrap(id, p, r) {
  const T = townData(), o = T.ord.find(x => x.id === id); if (!wrCan(T, o) || !WR_PAPER[p] || !WR_RIB[r]) return false;
  tmTake(o.need); o.wr = { p, r }; wrData().wn++; save(); return true;
}
/** 交出包好的訂單時,居民的反應:hit = 選對什麼(1 紙 + 2 緞帶),nw = 這次才知道的。會記進喜好本 */
function wrThanks(o) {
  const L = WR_LIKE[o.who]; if (!o.wr || !L) return null; const D = wrData(), was = D.like[o.who] || 0, hit = (o.wr.p === L.p ? 1 : 0) + (o.wr.r === L.r ? 2 : 0), nw = hit & ~was;
  if (nw) D.like[o.who] = was | hit;
  return { hit, nw, say: ['你幫我包得好漂亮,我捨不得拆開!', '這張紙的花紋,是我最喜歡的!', '這條緞帶的顏色,是我最喜歡的!', '哇!紙和緞帶都是我最喜歡的,你真的很懂我!'][hit] };
}

/* ---------- 圖:全部用程式畫 ---------- */
// 包裝紙的花紋:一格 40×40,重複鋪滿。id 在同一個畫面上不能重複
const WR_TILE = [
  '<path d="M0 0h40v40H0Z" fill="#cdeaa8"/><path d="M8 18 q0 -8 -4 -11 M8 18 q0 -9 4 -12 M28 37 q0 -8 -4 -11 M28 37 q0 -9 4 -12" fill="none" stroke="#5fa83e" stroke-width="3" stroke-linecap="round"/><circle cx="29" cy="10" r="3.5" fill="#fff"/><circle cx="10" cy="31" r="3.500" fill="#fff"/>',
  '<path d="M0 0h40v40H0Z" fill="#bfe6f5"/><path d="M0 12 q10 -11 20 0 t20 0 M0 32 q10 -11 20 0 t20 0" fill="none" stroke="#3f8fc4" stroke-width="4"/>',
  '<path d="M0 0h40v40H0Z" fill="#ffdf8a"/><path d="M20 3 L34 11 V28 L20 36 L6 28 V11Z M34 11 L40 8 M34 28 L40 31 M6 11 L0 8 M6 28 L0 31 M20 3 V0 M20 36 V40" fill="none" stroke="#d98f1e" stroke-width="3"/>',
  '<path d="M0 0h40v40H0Z" fill="#e6c497"/><path d="M0 8 H40 M0 32 H40 M0 17 Q12 17 14 20 T28 17 H40 M0 24 Q12 24 14 21 T28 24 H40" fill="none" stroke="#a8743c" stroke-width="2.5"/>',
  '<path d="M0 0h40v40H0Z" fill="#3d4f8c"/><path d="M12 4 L14.500 10 L21 10.500 L16 14.500 L17.500 21 L12 17.500 L6.500 21 L8 14.500 L3 10.500 L9.500 10Z" fill="#ffe27a"/><circle cx="31" cy="30" r="3" fill="#fff"/><circle cx="31" cy="7" r="2" fill="#fff"/><circle cx="10" cy="33" r="2" fill="#fff"/>',
  '<path d="M0 0h40v40H0Z" fill="#ecd09c"/><ellipse cx="11" cy="11" rx="7" ry="5" fill="#7a5230" transform="rotate(-18 11 11)"/><ellipse cx="31" cy="30" rx="7" ry="5" fill="#7a5230" transform="rotate(16 31 30)"/><ellipse cx="32" cy="8" rx="3.500" ry="3" fill="#7a5230"/><ellipse cx="9" cy="32" rx="3.500" ry="3" fill="#7a5230"/>'
];
const wrDef = (p, id) => `<defs><pattern id="wrp-${id}" width="40" height="40" patternUnits="userSpaceOnUse">${WR_TILE[p]}</pattern></defs>`;
const wrBow = c => `<path d="M0 0 Q-10 30 -30 42 L-14 46 Q4 26 4 0Z M0 0 Q10 30 30 42 L14 46 Q-4 26 -4 0Z" fill="${c}" ${HB_O}/><path d="M0 0 Q-24 -34 -48 -20 Q-56 0 -44 14 Q-22 16 0 0Z M0 0 Q24 -34 48 -20 Q56 0 44 14 Q22 16 0 0Z" fill="${c}" ${HB_O}/><path d="M-14 -5 Q-28 -10 -38 -5 M14 -5 Q28 -10 38 -5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/><circle r="10" fill="${c}" ${HB_O}/>`;
// 包好的包裹(還沒選緞帶時 r 給 null)
const wrBox = (p, r, id, w = 120) => { const c = r == null ? '' : WR_RIB[r][1]; return `<svg viewBox="-104 -104 208 208" width="${w}" height="${w}">${p == null ? '' : wrDef(p, id)}<rect x="-90" y="-90" width="180" height="180" rx="10" fill="${p == null ? '#fff8e8' : `url(#wrp-${id})`}" ${HB_O}${p == null ? ' stroke-dasharray="10 8"' : ''}/>${p == null ? '' : '<path d="M-90 -90 L90 90 M90 -90 L-90 90" stroke="#4a3826" stroke-width="2" opacity=".35"/>'}${c ? `<path d="M-90 0 H90 M0 -90 V90" stroke="#4a3826" stroke-width="22"/><path d="M-90 0 H90 M0 -90 V90" stroke="${c}" stroke-width="17"/>${wrBow(c)}` : ''}</svg>`; };
const wrIn = (k, x, y, w) => { const h = String(ico(k)); return /^<svg/.test(h) ? h.replace(/^<svg class="ic"/, `<svg x="${x - w / 2}" y="${y - w / 2}" width="${w}" height="${w}"`) : `<text x="${x}" y="${y + w * .36}" font-size="${w}" text-anchor="middle">${h}</text>`; };      // 食材的圖放進另一張 SVG 裡
const WR_BOOK = `<svg viewBox="0 0 100 92" width="100" height="92"><path d="M50 20 Q32 8 10 14 V76 Q32 70 50 82 Q68 70 90 76 V14 Q68 8 50 20Z" fill="#fffaf0" ${HB_O}/><path d="M50 20 V82" stroke="#4a3826" stroke-width="2.500"/><path d="M30 56 q-14 -11 -8 -19 q5 -4 8 2 q3 -6 8 -2 q6 8 -8 19Z" fill="#ff8aa8" ${HB_O}/><path d="M60 34 h20 M60 46 h20 M60 58 h14" stroke="#c89a5a" stroke-width="3.500" stroke-linecap="round"/></svg>`;
function wrScene(ph) {
  const N = ph === 'night', w = N ? ['#c9b08a', '#bfa57e', '#8f6a44'] : ['#fff1cf', '#ffe7b6', '#c79a66'], T = [];
  for (let x = 0; x < 1024; x += 64) T.push(`<rect x="${x}" width="32" height="470" fill="${w[1]}"/>`);
  const plank = (x, y, W) => `<path d="M${x} ${y} h${W} v13 h-${W}Z" fill="#c79a66" ${HB_O}/><path d="M${x + 18} ${y + 13} v14 M${x + W - 18} ${y + 13} v14" stroke="#4a3826" stroke-width="6" stroke-linecap="round"/>`;
  const jar = (x, y, c) => `<path d="M${x} ${y} v-34 q0 -7 7 -7 h20 q7 0 7 7 v34Z" fill="${c}" ${HB_O}/><rect x="${x + 3}" y="${y - 51}" width="28" height="11" rx="4" fill="#fff6de" ${HB_O}/>`, tx = (x, y, s, e) => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle">${e}</text>`;
  const roll = (x, i) => `<rect x="${x}" y="372" width="26" height="78" rx="8" fill="${['#cdeaa8', '#bfe6f5', '#ffdf8a', '#e6c497', '#3d4f8c', '#ecd09c'][i]}" ${HB_O}/><ellipse cx="${x + 13}" cy="374" rx="13" ry="5" fill="#fffaf0" ${HB_O}/>`;
  return `<svg viewBox="0 0 1024 768" width="1024" height="768"><rect width="1024" height="470" fill="${w[0]}"/>${T.join('')}
    ${plank(24, 236, 310)}${plank(24, 340, 310)}${jar(44, 234, '#ff9d7a')}${jar(90, 234, '#9ada6c')}${tx(168, 230, 50, '🧸')}${tx(232, 230, 50, '⚽')}${tx(296, 230, 50, '🧩')}${tx(66, 334, 50, '🧼')}${tx(128, 334, 50, '🪣')}${jar(166, 338, '#8fd0e4')}${tx(238, 334, 50, '🏺')}${tx(298, 334, 50, '💡')}
    <path d="M706 336 H996 L978 412 H724Z" fill="#d9a866" ${HB_O}/><path d="M712 360 H990 M718 386 H984" stroke="#8a6436" stroke-width="3"/>${tx(752, 336, 52, '🥬')}${tx(814, 330, 52, '🥕')}${tx(876, 334, 52, '🥚')}${tx(940, 330, 52, '🐟')}<path d="M716 246 H986" stroke="#4a3826" stroke-width="7" stroke-linecap="round"/><path d="M740 247 v24 M800 247 v18 M860 247 v26 M920 247 v18 M966 247 v24" stroke="#c89a5a" stroke-width="4"/>${tx(740, 296, 30, '🧄')}${tx(800, 290, 30, '🌽')}${tx(860, 298, 30, '🧅')}${tx(920, 290, 30, '🌶️')}
    ${[0, 1, 2, 3, 4, 5].map((i) => roll(346 + (i % 3) * 30 + (i > 2 ? 250 : 0), i)).join('')}
    <path d="M0 448 H1024 V486 H0Z" fill="#e0b67c" ${HB_O}/><path d="M0 486 H1024 V768 H0Z" fill="${w[2]}"/><path d="M0 580 H1024 M0 674 H1024" stroke="#8a5a2a" stroke-width="3" opacity=".5"/></svg>`;
}

/* ---------- 兩個手勢:加進照顧用的手勢視窗(harbor.js 的 hbTask) ---------- */
// 慢慢追上目標值再畫;視窗關掉就停。點一下、「幫我做」時也看得到動作
function wrEase(goal, draw) { let raf = 0; const at = goal().map(() => 0), step = () => { raf = 0; let more = 0; goal().forEach((g, i) => { const d = g - at[i]; at[i] = Math.abs(d) < .01 ? g : at[i] + d * .35; if (at[i] !== g) more = 1; }); if (draw(at) && more) raf = requestAnimationFrame(step); }; return () => { if (!raf) raf = requestAnimationFrame(step); }; }
// 摺紙:紙的四個角,一個一個往中間摺
HB_TASK.fold = (p, need) => {
  const C = [350, 190], E = [[[260, 100], [440, 100], [350, 10]], [[440, 100], [440, 280], [530, 190]], [[440, 280], [260, 280], [350, 370]], [[260, 280], [260, 100], [170, 190]]], f = [0, 0, 0, 0]; let sv, cur = -1, run;
  const sum = () => f.reduce((a, b) => a + b, 0);
  return {
    svg: `${wrDef(p, 'fold')}<rect width="700" height="380" rx="24" fill="#e0b67c"/><path d="M0 60 H700 M0 160 H700 M0 260 H700 M0 340 H700" stroke="#c79a66" stroke-width="3"/><path d="M260 100 H440 V280 H260Z" fill="#fffaf0"/>${need.slice(0, 2).map((q, i, L) => wrIn(q.k, 350 + (i - (L.length - 1) / 2) * 78, 190, L.length > 1 ? 76 : 108)).join('')}
      ${E.map(() => `<path class="wr-fl" ${HB_O}/>`).join('')}<path d="M260 100 H440 V280 H260Z" fill="none" stroke="#4a3826" stroke-width="2.500" stroke-dasharray="8 8" opacity=".5"/>
      <g class="wr-ar" fill="none" stroke="#e8960a" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">${[0, 90, 180, 270].map(a => `<path class="wr-a" transform="rotate(${a} 350 190)" d="M350 28 V66 m-13 -13 l13 14 l13 -14"/>`).join('')}</g>`, step: .25,
    bind(s) {
      sv = s; const fl = [...s.querySelectorAll('.wr-fl')], ar = [...s.querySelectorAll('.wr-ar path')];
      run = wrEase(() => f, at => { at.forEach((q, i) => { const [a, b, t] = E[i], x = t[0] + (C[0] - t[0]) * q, y = t[1] + (C[1] - t[1]) * q; fl[i].setAttribute('d', `M${a} L${b} L${x.toFixed(1)} ${y.toFixed(1)}Z`); fl[i].setAttribute('fill', q > .5 ? 'url(#wrp-fold)' : '#fffaf0'); ar[i].style.opacity = q ? 0 : 1; }); return sv.isConnected; }); run();
    },
    down(x, y) { const dx = x - C[0], dy = y - C[1]; cur = Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 1 : 3 : dy > 0 ? 2 : 0; if (f[cur] >= 1) cur = f.findIndex(q => q < 1); },
    move(x, y, dx, dy) { if (cur < 0) return 0; const t = E[cur][2], d = Math.min(1 - f[cur], Math.max(0, (dx * Math.sign(C[0] - t[0]) + dy * Math.sign(C[1] - t[1])) / 150)); f[cur] += d; if (d) run(); return d / 4; },
    up() { if (cur < 0 || f[cur] < .5) return 0; const d = 1 - f[cur]; f[cur] = 1; if (d) { SND.pop(); run(); } return d / 4; },      // 摺過一半,放手就會自己壓好
    set(q) { for (const i of [cur, 0, 1, 2, 3]) { const lack = q >= 1 ? 4 : q * 4 - sum(); if (i < 0 || lack <= .001) continue; f[i] = Math.min(1, f[i] + lack); } run(); }
  };
};
// 綁緞帶:捏著緞帶,繞包裹一圈。來回晃會互相抵消,不算
HB_TASK.tie = (p, r) => {
  const c = WR_RIB[r][1], R = 160; let sv, a0 = null, acc = 0, best = 0, dir = 1, goal = [0], run;
  return {
    svg: `<rect width="700" height="380" rx="24" fill="#e0b67c"/><path d="M0 60 H700 M0 160 H700 M0 260 H700 M0 340 H700" stroke="#c79a66" stroke-width="3"/><circle cx="350" cy="190" r="${R}" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="4 18" stroke-linecap="round" opacity=".8"/><g transform="translate(270 110)">${wrBox(p, null, 'tie', 160)}</g><g class="wr-tied" style="transform-origin:350px 190px"><svg x="270" y="110" width="160" height="160" viewBox="-104 -104 208 208"><path d="M-90 0 H90 M0 -90 V90" stroke="#4a3826" stroke-width="22"/><path d="M-90 0 H90 M0 -90 V90" stroke="${c}" stroke-width="17"/>${wrBow(c)}</svg></g>
      <path class="wr-rb" fill="none" stroke="#4a3826" stroke-width="22" stroke-linecap="round"/><path class="wr-rb" fill="none" stroke="${c}" stroke-width="16" stroke-linecap="round"/><g class="wr-sp"><circle r="30" fill="${c}" ${HB_O}/><circle r="13" fill="#fffaf0" ${HB_O}/></g>`, step: .26,
    bind(s) {
      sv = s; const rb = s.querySelectorAll('.wr-rb'), sp = s.querySelector('.wr-sp'), P = a => [350 + R * Math.sin(a), 190 - R * Math.cos(a)].map(n => n.toFixed(1));      // 從正上方開始
      run = wrEase(() => goal, ([q]) => { const a = dir * q * 2 * Math.PI, d = Array.from({ length: 41 }, (_, i) => (i ? 'L' : 'M') + P(a * i / 40)).join(' '), e = P(a); rb.forEach(x => x.setAttribute('d', d)); sp.setAttribute('transform', `translate(${e})`); s.classList.toggle('wr-done', q >= 1); return sv.isConnected; }); run();
    },
    down(x, y) { a0 = Math.atan2(y - 190, x - 350); },
    move(x, y) { const X = x - 350, Y = y - 190; if (Math.hypot(X, Y) < 40) { a0 = null; return 0; } const a = Math.atan2(Y, X); if (a0 == null) { a0 = a; return 0; } let d = a - a0; a0 = a; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; acc += d; if (Math.abs(acc) <= best) return 0; const g = Math.abs(acc) - best; best += g; dir = Math.sign(acc) || 1; return g / (1.9 * Math.PI); },
    set(q) { goal = [q]; run(); }
  };
};

/* ---------- 選紙和緞帶 → 摺紙 → 綁緞帶 ---------- */
function wrStart(o, done) {
  const L = WR_LIKE[o.who], R = TM_RES[o.who], kn = wrData().like[o.who] || 0; let p = kn & 1 ? L.p : null, r = kn & 2 ? L.r : null;
  const ov = overlay('🎁 幫' + R.n + '包裝', `<div class="wr-clue">${face(o.who, 74)}<div>${zh(L.say)}</div></div><div class="wr-pick"><div class="wr-pv"></div><div><div class="wr-ps"></div><div class="wr-rs"></div></div></div>`, null, '先不要'); ov.classList.add('hb-task');
  const go = btn('🎁 開始包', 0, 0, () => {
    if (p == null || r == null) { SND.soft(); toast('先選一張紙和一條緞帶'); return; }
    ov.remove(); const t1 = '把紙的四個角,一個一個往中間摺', t2 = '捏著緞帶,繞著包裹轉一圈,蝴蝶結就綁好了', on = () => stage.contains(sc); const sc = stage.firstChild;
    hbTask({ kind: 'fold', title: '📄 摺包裝紙', say: t1, arg: [p, o.need] }, () => setTimeout(() => { if (!on()) return; hbTask({ kind: 'tie', title: '🎀 綁緞帶', say: t2, arg: [p, r] }, () => done(p, r)); say(t2, 'guide'); }, 1050)); say(t1, 'guide');
  }, 'go');
  ov.querySelector('.pf').prepend(go);
  function draw() {
    ov.querySelector('.wr-pv').innerHTML = wrBox(p, r, 'pv', 210);
    ov.querySelector('.wr-ps').innerHTML = WR_PAPER.map((n, i) => `<button class="wr-p${i === p ? ' on' : ''}" data-p="${i}"><svg viewBox="0 0 120 56" width="120" height="56">${wrDef(i, 'k' + i)}<rect x="2" y="2" width="116" height="52" rx="9" fill="url(#wrp-k${i})" ${HB_O}/></svg><span>${zh(n)}${kn & 1 && i === L.p ? ' 💗' : ''}</span></button>`).join('');
    ov.querySelector('.wr-rs').innerHTML = WR_RIB.map(([n, c], i) => `<button class="wr-p${i === r ? ' on' : ''}" data-r="${i}"><svg viewBox="-56 -40 112 90" width="66" height="53">${wrBow(c)}</svg><span>${zh(n)}${kn & 2 && i === L.r ? ' 💗' : ''}</span></button>`).join('');
    go.classList.toggle('wr-off', p == null || r == null);
  }
  ov.querySelector('.wr-pick').onclick = ev => { const b = ev.target.closest('.wr-p'); if (!b) return; SND.pop(); if (b.dataset.p) p = +b.dataset.p; else r = +b.dataset.r; draw(); };
  draw(); say(L.say, o.who);
}
function wrBook() {
  const T = S.town || { lv: 1 }, D = wrData();      // 還沒進過小鎮:不能呼叫 townData(),那會把小鎮建起來
  overlay('📖 喜好小本子', `<div style="color:#8a6a2a">${zh('交出包裹以後,居民喜歡的紙和緞帶就會記在這裡。')}</div>` + tmResidents(T).map(w => { const k = D.like[w] || 0, L = WR_LIKE[w]; return `<div class="row">${face(w, 64)}<div style="flex:1;min-width:0">${zh(TM_RES[w].n)}<br><small>${zh('紙:' + (k & 1 ? WR_PAPER[L.p] : '還不知道') + ' 緞帶:' + (k & 2 ? WR_RIB[L.r][0] : '還不知道'))}</small></div>${wrBox(k & 1 ? L.p : null, k & 2 ? L.r : null, 'b' + w, 72)}</div>`; }).join(''));
}

/* ---------- 雜貨舖 ---------- */
const WR_HELP = '材料湊齊的訂單,可以先在櫃台包起來再交,會多賺兩成。聽聽居民說的話,猜猜牠喜歡哪種紙和緞帶。不想包也可以直接交。貨架買東西,菜籃賣食材。';
function shopMain() {
  const T = S.town || { ord: [], b: {} }, e = S.eels[S.active], key = S.active === 'a' ? 'eelA' : 'eelB'; wrData();
  const sc = screen('fms wrs', `<div class="fbg">${wrScene(todPhase())}</div><div class="say">${zh(WR_HELP)}</div><div class="eelw wiggle wr-eel">${eelSVG(S.active, e.outfit, 96)}</div>
    <div class="wr-sign"><b>🎁 ${zh('包裹櫃台')}</b><div class="wr-n"></div><div id="shw">${zh('口袋裡有')} ${money(wallet().twd, 'twd')}</div></div><button class="wr-spot" data-s="buy" style="left:14px;top:124px;width:330px;height:270px"><span>🛒 ${zh('買東西')}</span></button><button class="wr-spot" data-s="sell" style="left:694px;top:176px;width:316px;height:262px"><span>💰 ${zh('賣食材')}</span></button>
    <button class="wr-spot" data-s="book" style="left:562px;top:290px;width:120px;height:146px">${WR_BOOK}<span>${zh('喜好')}</span></button><div class="wr-cards"></div>`, 'backgrounds/home_day.jpg');
  saWatch(sc, 'shop');
  const old = sc.querySelector('.bgimg'); if (old) old.remove();      // 自己畫背景(和農場一樣)
  const box = sc.querySelector('.wr-cards'), paint = (el, h) => { if (el._h !== h) { el._h = h; el.innerHTML = h; } };
  function render() {
    const n = wrLeft(T); paint(sc.querySelector('.wr-n'), zh(n ? `今天還能包 ${n} 份` : '今天的紙用完了'));
    paint(box, T.ord.map(o => {
      const rdy = tmReady(o), b = o.wr ? ['ok', '📋 ' + zh('拿去交')] : rdy ? n ? ['wrap', '🎁 ' + zh('包起來')] : ['ok', '📋 ' + zh('直接交')] : ['go', zh('去準備')];
      return `<div class="wr-card${o.wr ? ' done' : rdy ? ' rdy' : ''}" data-o="${o.id}"><div class="wr-hd">${face(o.who, 58)}<b>${zh(TM_RES[o.who].n)}</b></div>${o.wr ? `<div class="wr-in">${wrBox(o.wr.p, o.wr.r, 'c' + o.id, 124)}</div>` : `<div class="wr-in">${o.need.map(q => { const h = tmHave(q); return `<div class="${h >= q.n ? 'ok' : ''}">${tmPic(q, 40)}<span>${zh(q.k)} ${Math.min(h, q.n)}/${q.n}</span></div>`; }).join('')}</div>`}<div class="wr-coin">${money(tmCoin(T, o))}${b[0] === 'wrap' ? ' ▶ 🎁 ' + money(tmCoin(T, Object.assign({}, o, { wr: 1 }))) : ''}</div><button class="btn${b[0] === 'wrap' || o.wr ? ' go' : ''}" data-a="${b[0]}">${b[1]}</button></div>`;
    }).join('') || `<div class="wr-none">${zh('現在沒有訂單。到小鎮走一走,看看佈告欄吧!')}</div>`);
  }
  box.onclick = ev => {
    const b = ev.target.closest('.wr-card'); if (!b) return; const o = T.ord.find(x => x.id === +b.dataset.o); if (!o) return; SND.pop();
    if (o.wr || (tmReady(o) && !wrLeft(T))) return farmToBoard();
    const q = o.need.find(x => tmHave(x) < x.n);
    if (q) { if (!ev.target.closest('[data-a]')) { toast('還差' + q.k + ',準備好就可以包了'); return; } const s = tmSrc(q.t, q.k); if (s !== 'cafe') return town(s); roomScreen('kitchen'); cookMenu(); return; }
    wrStart(o, (p, r) => { if (!wrWrap(o.id, p, r)) { SND.soft(); toast('材料不夠了,再準備一下'); return; } if (!sc.isConnected) return; render(); const t = `包好了!交給${TM_RES[o.who].n},可以多賺兩成`; toast(t, 2600); say(t, key); setTimeout(() => { if (sc.isConnected) burst(512, 560, ['🎀', '✨', '💗']); }, 1000); });
  };
  sc.querySelectorAll('.wr-spot').forEach(b => { b.onclick = () => { SND.pop(); ({ buy: () => shopBuy(), sell: () => shopSell(), book: wrBook })[b.dataset.s](); }; });
  backBtn(sc, () => town()); render();
  const iv = setInterval(render, 1000); cleanup = () => clearInterval(iv);      // 賣掉、買進東西以後,訂單的狀態會變
  say(T.ord.some(o => wrCan(T, o)) ? '有訂單可以包裝了!' : '歡迎光臨雜貨舖!', key);
}
TOWN_FN.shop = () => shopMain();
