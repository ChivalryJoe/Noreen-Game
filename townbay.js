'use strict';
/* ===== 小鎮第 2 個街區:海灣新區(珊瑚遊戲場、朋友公寓、海洋健身房)、稱號、城市規劃總覽 =====
   接在 townmap.js 後面:新建築直接加進 TM_BLD(z:'bay'),存檔也用同一個 S.town.b,沒有欄位就是還沒蓋。
   地圖本體(佈告欄、訪客、建設、換日)都在 townmap.js 的 townMap(z),這裡只放海灣自己的資料、圖和互動。
   知識句的來源在「小鎮知識句清單.md」。規則測試在 tools/town_test.js。沒有失敗:條件不夠只說還差多少,不扣東西。 */

/* ---------- 街區和稱號 ---------- */
const TM_AREA = {      // soon = 還沒做,只在總覽上預告
  center: { n: '鎮中心', em: '🏘️', lv: 1, d: '農場、牧場、漁港,還有大家聚會的廣場。' },
  bay: { n: '海灣新區', em: '🌊', lv: 3, d: '珊瑚遊戲場、朋友公寓、海洋健身房。' },
  art: { n: '文化區', em: '📚', lv: 10, d: '海洋圖書館、音樂噴泉、自然博物館。', soon: 1 },
  park: { n: '自然公園區', em: '🌲', lv: 15, d: '賞鳥濕地、天文台、露營地。', soon: 1 }
};
const TM_TITLE = [[15, '海洋城市'], [10, '熱鬧大鎮'], [5, '小鎮'], [1, '小村落']], tmTitle = lv => TM_TITLE.find(t => lv >= t[0])[1];
const tmOpen = (T, a) => !TM_AREA[a].soon && T.lv >= TM_AREA[a].lv;
// 升到 lv 級時,街區這邊多了什麼 [圖示, 說明](升級視窗和「下一級有什麼」共用)
function tmAreaNews(lv) {
  const t = TM_TITLE.find(x => x[0] === lv), L = lv > 1 && t ? [['🏅', `小鎮的稱號變成「${t[1]}」`]] : [];
  Object.values(TM_AREA).forEach(A => { if (!A.soon && A.lv === lv && lv > 1) L.push(['🗺️', A.n + '開放了']); });
  Object.values(TM_BLD).forEach(B => { if (B.z && B.fac.lv === lv) L.push(['🏗️', TM_AREA[B.z].n + '有新的建築計畫:' + B.n]); });
  BAY_UP.forEach((u, i) => { if (u && u.lv === lv) L.push(['🔨', `海灣新區的建築可以升到 ${i + 1} 級`]); });
  return L;
}
function tmAreaRows(T) {
  return Object.keys(TM_AREA).map(a => {
    const A = TM_AREA[a], open = tmOpen(T, a), bs = Object.keys(TM_BLD).filter(b => (TM_BLD[b].z || 'center') === a), st = open ? `蓋好 ${bs.filter(b => tmLv(T, b)).length} / ${bs.length} 棟` : A.soon ? `規劃中,預計小鎮 ${A.lv} 級以後開放` : `小鎮 ${A.lv} 級開放`;
    return `<div class="row tbr"><span style="font-size:44px${open ? '' : ';filter:grayscale(1);opacity:.6'}">${A.em}</span><div class="tob"><div>${zh(A.n)}</div><small>${zh(A.d)}</small><br><small class="${open ? '' : 'twy'}">${open ? '✔' : '🔒'} ${zh(st)}</small></div>${open ? `<button class="btn" data-go="${a}">${zh('去看看')}</button>` : ''}</div>`;
  }).join('');
}
// 換街區;還沒開放就說明要幾級
function tmGo(a) {
  if (tmOpen(townData(), a)) return townMap(a === 'center' ? null : a);
  const t = `小鎮升到 ${TM_AREA[a].lv} 級,${TM_AREA[a].n}就會開放`; toast(t, 2600); say(t, 'guide');
}
// 地圖邊的箭頭(鎮中心在右上角的空位,海灣在左上角)和街區名牌
function tmGoHTML(X, T) {
  const to = X ? 'center' : 'bay', open = tmOpen(T, to);
  return `<div id="tgo" class="${X ? 'l' : 'r'}" role="button" tabindex="0"><b>${X ? '◀' : open ? '▶' : '🔒'}</b>${zh(TM_AREA[to].n)}</div>${X ? `<div id="tdn">${zh(TM_AREA.bay.n)}</div>` : ''}`;
}
// 舊地圖滑出去、新地圖滑進來;d = 1 往右走
function tmSlide(sc, old, d) {
  const m = sc.querySelector('#tmap'), o = { duration: 420, easing: 'ease-in-out' }; old.style.pointerEvents = 'none'; sc.appendChild(old);
  m.animate([{ transform: `translateX(${d * 1024}px)` }, { transform: 'none' }], o);
  old.animate([{ transform: 'none' }, { transform: `translateX(${-d * 1024}px)` }], o).onfinish = () => old.remove();
}

/* ---------- 建築 ---------- */
const BAY_UP = [null, { twd: 200, wood: 12, lv: 7 }, { twd: 300, wood: 18, lv: 11 }];      // 1→2、2→3 級,三棟一樣
const BAY_ROOMS = [0, 4, 6, 8];
const bayBell = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-18" y="-3" width="36" height="6" fill="#8a93a8" ${TM_O}/><rect x="-25" y="-12" width="9" height="24" rx="3" fill="#5b6a7a" ${TM_O}/><rect x="16" y="-12" width="9" height="24" rx="3" fill="#5b6a7a" ${TM_O}/></g>`;
const bayCoral = (x, y, c, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0 V-22 M0 -8 q-12-2-12-16 M0 -12 q12-2 12-14 M-12 -18 l-6-5 M12 -20 l6-6" fill="none" stroke="#4a3826" stroke-width="10" stroke-linecap="round"/><path transform="translate(${x} ${y}) scale(${s})" d="M0 0 V-22 M0 -8 q-12-2-12-16 M0 -12 q12-2 12-14 M-12 -18 l-6-5 M12 -20 l6-6" fill="none" stroke="${c}" stroke-width="5.5" stroke-linecap="round"/>`;
const baySvg = s => `<svg viewBox="-4 -14 178 150" width="178" height="150">${s}</svg>`;
function baySvgPlay(l) {
  return baySvg(`<ellipse cx="85" cy="114" rx="84" ry="19" fill="#f6dfaa" ${TM_O}/>
    <path d="M30 116 V44 M48 116 V44 M30 100 H48 M30 84 H48 M30 68 H48" fill="none" stroke="#c79a66" stroke-width="5" stroke-linecap="round"/>
    <path d="M22 46 L39 22 L56 46Z" fill="#ff8aa8" ${TM_O}/><path d="M48 60 Q66 62 76 88 T104 114 L88 118 Q70 112 62 92 T48 74Z" fill="#7fd0f0" ${TM_O}/>
    ${l > 1 ? `<path d="M104 104 L114 50 L122 104 M146 104 L154 50 L164 104 M112 52 H156" fill="none" stroke="#c79a66" stroke-width="5" stroke-linecap="round"/><g class="bswing"><path d="M127 53 V88 M141 53 V88" stroke="#4a3826" stroke-width="2"/><rect x="122" y="86" width="24" height="7" rx="3" fill="#e5605a" ${TM_O}/></g>` : bayCoral(140, 110, '#ff9d5c', 1.4)}
    ${l > 2 ? `<path d="M78 126 L85 112 L92 126Z" fill="#8fcf6a" ${TM_O}/><path d="M52 120 L118 106" stroke="#4a3826" stroke-width="10" stroke-linecap="round"/><path d="M52 120 L118 106" stroke="#ffd54f" stroke-width="5" stroke-linecap="round"/>` : ''}
    ${bayCoral(8, 122, '#ff8aa8')}${bayCoral(162, 128, '#c58af0', .8)}`);
}
function baySvgApt(l) {      // 樓層跟著等級長高:2、3、4 層,每層 2 間 = 4、6、8 間房
  const n = l + 1, H = 27, top = 124 - n * H;
  return baySvg(`<rect x="38" y="${top}" width="94" height="${n * H}" rx="3" fill="#ffe9c8" ${TM_O}/>
    ${Array.from({ length: n }, (_, i) => { const y = 124 - (i + 1) * H; return `${i ? `<path d="M38 ${y + H} H132" stroke="#4a3826" stroke-width="2"/>` : ''}${tmWin(46, y + 6)}${tmWin(109, y + 6)}${i ? `<rect x="78" y="${y + 6}" width="14" height="17" rx="3" fill="${['#ff8aa8', '#8ad0f0', '#ffd54f'][i % 3]}" ${TM_O}/>` : ''}`; }).join('')}
    <path d="M30 ${top + 3} L46 ${top - 15} H124 L140 ${top + 3}Z" fill="#e8806a" ${TM_O}/>
    <path d="M75 124 V108 a10 10 0 0 1 20 0 V124Z" fill="#a8743c" ${TM_O}/><circle cx="91" cy="115" r="1.8" fill="#ffd54f"/>
    <rect x="12" y="98" width="17" height="13" rx="3" fill="#e5605a" ${TM_O}/><path d="M20 111 V125" stroke="#8a5a2a" stroke-width="4"/>${[142, 153, 164].map((x, i) => tmFl(x, 124, ['#ffd54f', '#ff8aa8', '#c58af0'][i])).join('')}
    ${l > 2 ? `<path d="M85 ${top - 15} V${top - 24}" ${TM_O}/><path class="tflag" d="M85 ${top - 24} L100 ${top - 19} L85 ${top - 14}Z" fill="#ffd54f" ${TM_O}/>` : ''}`);
}
Object.assign(TM_BLD, {
  play: { n: '珊瑚遊戲場', z: 'bay', x: 40, y: 432, svg: baySvgPlay, fac: { twd: 60, wood: 4, lv: 3, tot: 6 }, up: BAY_UP, d: '居民和住客會來這裡玩溜滑梯、鞦韆和蹺蹺板。', ud: '升級後會多一種遊樂設施。' },
  apt: { n: '朋友公寓', z: 'bay', x: 122, y: 142, svg: baySvgApt, fac: { twd: 100, wood: 6, lv: 4, wish: 2 }, up: BAY_UP, d: '完成心願的朋友可以搬來住,每位住客每天讓小鎮發展加 1。', ud: '升級後會多蓋一層樓,多兩間房間。' },
  gym: { n: '海洋健身房', z: 'bay', x: 420, y: 142, wall: '#d8f0f0', roof: '#3fa6a0', fac: { twd: 150, wood: 8, lv: 5, tot: 15 }, up: BAY_UP, d: '小鰻可以在這裡舉啞鈴、跑步和做伸展操。', ud: '升級後會多一種運動。' }
});
TM_X.gym = l => `${bayBell(85, l >= 2 ? 44 : 60, .8)}${tmT(22, 122, 26, '🏀')}${l > 1 ? tmT(152, 122, 28, '🚲') : ''}${l > 2 ? tmT(16, 90, 24, '🏆') : ''}`;
// 新建築的每一個條件 [說明, 達成了沒, 還差多少]
function bayConds(T, b) {
  const c = TM_BLD[b].fac, W = wallet().twd;
  return [[`小鎮 ${c.lv} 級`, T.lv >= c.lv, `還差 ${c.lv - T.lv} 級`],
    ...(c.tot ? [[`總共交 ${c.tot} 張訂單`, T.tot >= c.tot, `還差 ${c.tot - T.tot} 張`]] : []),
    ...(c.wish ? [[`完成 ${c.wish} 個訪客心願`, T.wishes >= c.wish, `還差 ${c.wish - T.wishes} 個`]] : []),
    [`${c.twd} 元`, W >= c.twd, `還差 ${c.twd - W} 元`], [`${c.wood} 份建材`, T.wood >= c.wood, `還差 ${c.wood - T.wood} 份`]];
}
const bayMark = (T, b) => !!tmLv(T, b) && (b === 'gym' ? T.gymD !== gDay() : b === 'play' ? T.playD !== gDay() : T.home.length < BAY_ROOMS[tmLv(T, b)] && bayMayLive(T).length > 0);
// 能邀請來住的:完成過心願、又是認識的朋友(沒有朋友時的臨時訪客不算)
const bayMayLive = T => uniqFriends().filter(f => T.met[f] && !T.home.includes(f));
function bayMove(f, inn) {
  const T = townData(); if (inn ? T.home.length >= BAY_ROOMS[tmLv(T, 'apt')] || !bayMayLive(T).includes(f) : !T.home.includes(f)) return false;
  if (inn) T.home.push(f); else T.home.splice(T.home.indexOf(f), 1); save(); return true;
}
// 每天第一次的獎勵:先記下今天領過,再給。回傳實際拿到的錢;今天領過了就回傳 null
function bayDaily(key, twd) {
  const T = townData(), e = S.eels[S.active]; if (T[key] === gDay()) return null; T[key] = gDay();
  add(e, 'mood', 10); if (key === 'gymD') add(e, 'energy', 10);
  const net = twd ? earn(twd, 'twd', '珊瑚遊戲場') : 0; if (tmPts(T, 5)) tmLvPend = 1; save(); return { net };
}

/* ---------- 來海灣的朋友 ---------- */
// 住在水裡的朋友要待在對的地方:淡水的在池塘,海裡的在海灣;會上岸的走路來;固定不動的和深海的不來
const BAY_FRESH = new Set('salmon treeFrog treeFrog2 salamander tilapia carp koi fighter chub fieldsnail shijimi jpGiantSalamander jpNewt jpTreeFrog jpStoneTurtle jpEel jpMasu jpBiwaCatfish jpMedaka jpGoldfish jpAyu arapaima'.split(' '));
const BAY_SHORE = new Set('coconutCrab polarBear arcticTern kingPenguin'.split(' '));
const BAY_NO = new Set('staghornCoral brainCoral anemone barnacle oyster mussel giantclam dumbo isopod vampireSquid anglerfish pelicanEel giantSquid jpSpiderCrab bambooViper cobra pitViper'.split(' '));
const bayWhere = f => BAY_FRESH.has(f) ? 'pond' : f === 'turtle' || (FRIEND_GROUP[f] === 'aq' && !BAY_SHORE.has(f)) ? 'sea' : 'land';
// 今天來散步的 2 位:盡量一位在水裡、一位在岸上;同一天不變,搬進公寓的就不算訪客
function bayVisit(T) {
  const d = gDay(), ok = f => FRIENDS[f] && !FRIENDS[f].plant && !BAY_NO.has(f) && !TM_RES[f] && !T.home.includes(f) && !(T.vis && T.vis.f === f);
  if (!T.bv || T.bv.d !== d) { const L = shuffle(uniqFriends().filter(ok)), a = L.find(f => bayWhere(f) !== 'land') || L[0], b = L.find(f => f !== a && bayWhere(f) === 'land') || L.find(f => f !== a); T.bv = { d, f: [a, b].filter(Boolean) }; save(); }
  return T.bv.f.filter(ok);
}
const BAY_ZONE = { land: [410, 378, 500, 66], sea: [420, 552, 270, 60], pond: [832, 560, 70, 26], play: [300, 470, 70, 130] };      // 走動範圍 [x, y, 寬, 高]
const BAY = {
  free: `<div class="tlot big empty" data-b="free" role="button" tabindex="0" style="left:716px;top:142px">${tmLot(0, 0)}<div class="tnm">${zh('空地')}</div></div>`,
  ground(ph) {
    const N = ph === 'night', sky = { morning: ['#ffe3c8', '#bfe8f5'], day: ['#8fd3f5', '#dff4fb'], dusk: ['#f7a87a', '#ffd9a8'], night: ['#1f2f5f', '#4a6a9a'] }[ph], g = N ? ['#4f7f5a', '#a89878', '#8f8166', '#2f5f8a', '#24507a', '#5a86a8'] : ['#a8d878', '#f6e3b4', '#ecd29a', '#7fcdea', '#5fb6dc', '#d8f3fb'];
    return `<svg class="tbg" viewBox="0 0 1024 768" width="1024" height="768"><defs><linearGradient id="tskyb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>
      <rect width="1024" height="768" fill="url(#tskyb)"/>${N ? [[90, 100], [330, 70], [560, 110], [760, 84], [930, 120]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#fff"/>`).join('') : ''}
      <path d="M0 236 Q240 196 512 226 T1024 212 V768 H0Z" fill="${g[0]}"/><path d="M0 330 Q260 306 512 322 T1024 316 V768 H0Z" fill="${g[1]}"/>
      <path d="M0 404 Q260 388 512 406 T1024 400" fill="none" stroke="${g[2]}" stroke-width="30" stroke-linecap="round"/><path d="M242 360 V398 M540 360 V400 M834 360 V398 M200 420 Q230 440 210 470" fill="none" stroke="${g[2]}" stroke-width="26" stroke-linecap="round"/>
      <path d="M396 768 Q376 640 420 570 Q470 512 580 516 Q720 516 756 590 Q786 660 768 768Z" fill="${g[3]}" stroke="${g[5]}" stroke-width="10"/><path d="M420 768 Q420 690 470 650 Q590 610 700 660 Q744 690 740 768Z" fill="${g[4]}"/>
      <g fill="none" stroke="${g[5]}" stroke-width="4" stroke-linecap="round"><path d="M470 560 q12-8 24 0 t24 0 M610 548 q12-8 24 0 t24 0 M520 640 q12-8 24 0 t24 0 M650 636 q12-8 24 0 t24 0"/></g>
      <ellipse cx="900" cy="614" rx="112" ry="62" fill="${g[3]}" stroke="${N ? '#6f8a5a' : '#8cc864'}" stroke-width="12"/><path d="M866 640 q10-7 20 0 t20 0 M916 590 q10-7 20 0 t20 0" fill="none" stroke="${g[5]}" stroke-width="4" stroke-linecap="round"/>
      <path d="M994 640 V588 M1004 646 V598 M806 646 V600" stroke="#4d8a2e" stroke-width="5" stroke-linecap="round"/><path d="M994 596 V580 M1004 606 V590 M806 608 V592" stroke="#8a5a2a" stroke-width="9" stroke-linecap="round"/></svg>`;
  },
  // 住客最多走出來 4 位、今天的 2 位訪客;遊戲場蓋好後,再加 2 位居民在旁邊玩
  people(box, T) {
    const v = bayVisit(T), pl = tmLv(T, 'play') ? tmResidents(T) : [];
    box._h = (box._h || shuffle(T.home)).filter(f => T.home.includes(f)); T.home.forEach(f => { if (!box._h.includes(f)) box._h.push(f); }); box._p = box._p || shuffle(pl).slice(0, 2); if (!box._p.length && pl.length) box._p = shuffle(pl).slice(0, 2);
    const L = [...box._h.slice(0, 4).map(f => [f, bayWhere(f)]), ...v.map(f => [f, bayWhere(f), 1]), ...box._p.map(f => [f, 'play'])];
    [...box.children].forEach(c => { if (!L.some(x => x[0] === c.dataset.r)) c.remove(); });
    L.forEach(([f, z, vis]) => {
      if (box.querySelector(`[data-r="${f}"]`)) return; const el = document.createElement('div'); el.className = 'trs' + (vis ? ' vis' : '') + (z === 'sea' || z === 'pond' ? ' swim' : ''); el.dataset.r = f; el.dataset.w = z; el.setAttribute('role', 'button'); el.tabIndex = 0;
      el.setAttribute('aria-label', (TM_RES[f] || FRIENDS[f]).n); el.innerHTML = face(f, 66); BAY.step(el); box.appendChild(el); tmFoot(el);
    });
  },
  step(el) { const [x, y, w, h] = BAY_ZONE[el.dataset.w], box = document.getElementById('tres'), [l, t] = tmRoom(() => [x + Math.random() * w, y + Math.random() * h], [...(box ? box.children : [])].filter(c => c !== el).map(c => [parseFloat(c.style.left), parseFloat(c.style.top)])); el.style.left = l + 'px'; el.style.top = t + 'px'; el.style.zIndex = Math.round(t + 66); },
  tap(T, f) {
    const R = TM_RES[f]; if (R) return dialog([[face(f, 130), R.n, '遊戲場好好玩!你也一起來吧!']]);
    const F = FRIENDS[f], hi = T.home.includes(f) ? '我住在朋友公寓,每天都可以看海,好開心!' : bayWhere(f) === 'sea' ? '我從海裡游過來看你!' : bayWhere(f) === 'pond' ? '我住在淡水裡,所以在池塘這邊等你!' : '海灣的風好舒服,我來這裡散步。';
    dialog([[face(f, 130), F.n, F.line], [face(f, 130), F.n, hi]]);
  }
};
const BAY_GO = { gym: () => bayGym(), play: () => bayPark(), apt: () => bayHome() };

/* ---------- 朋友公寓 ---------- */
function bayHome() {
  const o = overlay('🏠 朋友公寓', '<div id="bhm"></div>', () => { if (document.getElementById('tmap')) townMap('bay'); }), bx = o.querySelector('#bhm');
  const draw = () => {
    const T = townData(), n = BAY_ROOMS[tmLv(T, 'apt')], may = bayMayLive(T), up = (T.b.apt || {}).up;
    bx.innerHTML = `<div class="tcnt">${zh(`住了 ${T.home.length} / ${n} 間。每位住客每天讓小鎮發展加 1。`)}</div>${up ? `<div class="row">🚧 ${zh('正在加蓋新的樓層,明天就會完成!')}</div>` : ''}
      <div class="brm">${Array.from({ length: n }, (_, i) => { const f = T.home[i]; return f ? `<div class="brc">${face(f, 74)}<div>${zh(FRIENDS[f].n)}</div><button class="btn" data-out="${f}">${zh('去旅行')}</button></div>` : `<div class="brc none"><span>🛏️</span><div>${zh('空房間')}</div></div>`; }).join('')}</div>
      <div class="tcnt" style="margin-top:12px">${zh('可以邀請的朋友')}</div>${may.length ? `<div class="brm">${may.map(f => `<div class="brc">${face(f, 74)}<div>${zh(FRIENDS[f].n)}</div><button class="btn go" data-in="${f}">${zh('邀請')}</button></div>`).join('')}</div>` : `<div class="row">${zh('你認識的朋友來小鎮玩的時候,幫牠完成心願,就能邀請牠來住。')}</div>`}`;
  };
  bx.onclick = ev => {
    const b = ev.target.closest('[data-in],[data-out]'); if (!b) return; const f = b.dataset.in || b.dataset.out, inn = !!b.dataset.in;
    if (!bayMove(f, inn)) { SND.soft(); toast('房間住滿了,先請一位住客去旅行吧', 2600); return; }
    if (inn) SND.ok(); else SND.pop(); const t = FRIENDS[f].n + (inn ? '搬進公寓了!歡迎新鄰居!' : '出門去旅行了,隨時可以再邀請牠回來。'); toast(t, 2600); say(t, 'guide'); draw();
  };
  draw();
}

/* ---------- 海洋健身房:三種運動,每種約 20 秒,不會失敗 ---------- */
const BAY_GYM = {
  lift: { n: '舉啞鈴', em: '🏋️', lv: 1, how: '點按鈕,小鰻就會把啞鈴頂起來。頂 10 次就完成!', f: [
    '練肌力不一定要舉重。仰臥起坐、引體向上、玩攀爬架,也能讓肌肉變強壯。', '剛開始做肌力訓練,要先用輕的重量,把動作做正確,再慢慢增加。', '小朋友做肌力訓練時,要有受過訓練的大人在旁邊教。給大人用的健身器材,對小朋友的身體來說常常太大,不合身就不要用。'] },
  run: { n: '跑步機', em: '🏃', lv: 2, how: '左邊、右邊輪流點,小鰻就會扭得更快!', f: [
    '跑步、游泳、騎腳踏車都是有氧運動,會讓心臟更強壯。', '兒童和青少年每天至少要有 60 分鐘中等強度以上的運動,可以分成好幾次,加起來就算。', '快跑和跳躍可以刺激骨骼生長。跳繩、打籃球都是很好的運動。'] },
  stretch: { n: '伸展操', em: '🧘', lv: 3, how: '按住按鈕,跟小鰻一起慢慢伸展。左邊 10 秒,右邊 10 秒。放開也沒關係,再按住就會繼續。', f: [
    '運動前先暖身 5 到 10 分鐘,讓身體準備好。', '伸展的時候要慢慢來,每個動作停 10 到 30 秒,不要一直彈動。如果會痛,就停下來。', '伸展可以讓身體更柔軟,關節更容易活動。伸展時記得慢慢呼吸,不要憋氣。'] }
};
const BAY_GYM_BG = `<svg class="tbg" viewBox="0 0 1024 768" width="1024" height="768"><rect width="1024" height="768" fill="#dff3f3"/><rect y="520" width="1024" height="248" fill="#e8c795"/><path d="M0 520 H1024 M0 600 H1024 M0 690 H1024 M160 520 L90 768 M420 520 L400 768 M640 520 L660 768 M880 520 L950 768" stroke="#d3ab74" stroke-width="4"/>
  <rect x="70" y="150" width="250" height="180" rx="20" fill="#8fd3f5" ${TM_O}/><path d="M72 270 q20-14 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V312 q0 16-18 16 H90 q-18 0-18-16Z" fill="#4aa0c8"/>${tmT(150, 300, 34, '🐠')}${tmT(250, 250, 28, '🐟')}
  <rect x="704" y="150" width="250" height="180" rx="20" fill="#8fd3f5" ${TM_O}/><path d="M706 270 q20-14 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 V312 q0 16-18 16 H724 q-18 0-18-16Z" fill="#4aa0c8"/>${tmT(790, 306, 34, '🐢')}
  <path d="M80 470 H300 M80 420 H300 M92 400 V520 M288 400 V520" stroke="#8a5a2a" stroke-width="9" stroke-linecap="round"/>${[[130, 408], [190, 408], [250, 408], [130, 458], [190, 458], [250, 458]].map(([x, y]) => bayBell(x, y, .85)).join('')}
  <circle cx="780" cy="480" r="46" fill="#ff9d5c" ${TM_O}/><path d="M742 456 Q780 476 818 456 M738 492 Q780 512 822 492" fill="none" stroke="#fff" stroke-width="4"/><circle cx="880" cy="496" r="32" fill="#8fcf6a" ${TM_O}/></svg>`;
const BAY_FRONT = {      // 蓋在小鰻身體下面的東西(小鰻沒有腳,從沙盆裡探出來)
  tub: `<svg viewBox="0 0 320 130" width="320" height="130"><ellipse cx="160" cy="112" rx="150" ry="16" fill="rgba(90,70,30,.2)"/><path d="M44 34 H276 L254 112 H66Z" fill="#5fb6dc" ${TM_O}/><path d="M36 34 Q160 -6 284 34 Q160 62 36 34Z" fill="#f6dfaa" ${TM_O}/><path d="M56 66 q13-9 26 0 t26 0 t26 0 t26 0 t26 0 t26 0 t26 0 t20 0" fill="none" stroke="#fff" stroke-width="5"/></svg>`,
  run: `<svg viewBox="0 0 320 130" width="320" height="130"><path d="M300 40 V-150 H262" fill="none" stroke="#5b6a7a" stroke-width="12" stroke-linecap="round"/><rect x="226" y="-176" width="52" height="38" rx="8" fill="#33241a" ${TM_O}/><path d="M236 -156 h10 l5 -10 l7 18 l5 -8 h8" fill="none" stroke="#8fcf6a" stroke-width="3"/><rect x="10" y="22" width="300" height="52" rx="24" fill="#4a5664" ${TM_O}/><path class="gbelt" d="M34 48 H290" stroke="#aeb9c6" stroke-width="22" stroke-dasharray="8 26"/><rect x="26" y="74" width="24" height="26" rx="5" fill="#5b6a7a" ${TM_O}/><rect x="270" y="74" width="24" height="26" rx="5" fill="#5b6a7a" ${TM_O}/></svg>`
};
function bayGym() {
  const T = townData(), lv = tmLv(T, 'gym'), e = S.eels[S.active], key = S.active === 'a' ? 'eelA' : 'eelB';
  const sc = screen('tms', `<div class="bscn">${BAY_GYM_BG}<div id="geel"><div>${eelSVG(S.active, e.outfit, 200)}</div><svg id="gbell" viewBox="-60 -30 120 60" width="180" height="90">${bayBell(0, 0, 2)}</svg></div><div id="gfr">${BAY_FRONT.tub}</div></div><div class="title" style="top:14px;font-size:30px">${zh('海洋健身房')}</div><div id="gmsg" class="say"></div><div id="gbar"><i></i></div><div id="gctl"></div>`, 'backgrounds/home_day.jpg');
  saWatch(sc, 'town');
  const old = sc.querySelector('.bgimg'); if (old) old.remove();
  const $ = id => sc.querySelector('#' + id), eel = $('geel'), ctl = $('gctl'), msg = t => { $('gmsg').innerHTML = zh(t); };
  let k = null, p = 0, cool = 0, v = 0, side = '', hold = 0, tick = 0;
  const pose = s => { eel.style.transform = s; }, up = () => { hold = 0; };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  const stop = () => { clearInterval(tick); tick = 0; hold = 0; };
  cleanup = () => { stop(); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
  function menu() {
    stop(); k = null; pose(''); $('gbar').style.visibility = 'hidden'; $('gbell').style.display = 'none'; $('gfr').innerHTML = BAY_FRONT.tub;
    msg(T.gymD === gDay() ? '今天的獎勵領過了,還是可以繼續運動喔!' : '今天要做哪一種運動呢?'); ctl.innerHTML = '';
    Object.keys(BAY_GYM).forEach(g => { const G = BAY_GYM[g], b = btn(G.em + ' ' + G.n, 0, 0, () => go(g), G.lv <= lv ? 'go' : ''); if (G.lv > lv) { b.innerHTML = '🔒 ' + zh(G.n) + `<small>${zh(`健身房 ${G.lv} 級`)}</small>`; b.classList.add('lock'); b.onclick = () => { const t = `健身房升到 ${G.lv} 級,就能做${G.n}`; toast(t); say(t, 'guide'); }; } b.dataset.g = g; ctl.appendChild(b); });
  }
  const press = (t, fn, cls = 'go') => { const b = document.createElement('button'); b.className = 'btn big ' + cls; b.innerHTML = zh(t); b.onpointerdown = ev => { ev.preventDefault(); fn(); }; b.onkeydown = ev => { if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); fn(); } }; b.onkeyup = up; ctl.appendChild(b); return b; };
  function go(g) {
    const G = BAY_GYM[g]; k = g; p = cool = v = hold = 0; side = ''; ctl.innerHTML = ''; msg(G.how); say(G.how, 'guide'); $('gbar').style.visibility = ''; $('gbar').firstChild.style.width = '0';
    $('gbell').style.display = g === 'lift' ? '' : 'none'; $('gfr').innerHTML = BAY_FRONT[g === 'run' ? 'run' : 'tub'];
    if (g === 'lift') press('頂起來!', () => { if (cool > 0 || p >= 1) return; cool = 1.8; p = Math.min(1, p + .1); SND.pop(); pose('scaleY(.84)'); setTimeout(() => { if (k === 'lift') pose('translateY(-6px) scaleY(1.1)'); }, 420); setTimeout(() => { if (k === 'lift') pose(''); }, 1250); });
    if (g === 'run') ['左', '右'].forEach(s => press(s, () => { if (side === s) return; side = s; v = Math.min(1, v + .3); SND.pop(); pose(`rotate(${s === '左' ? -7 : 7}deg)`); }));
    if (g === 'stretch') press('按住伸展', () => { hold = 1; });
    clearInterval(tick); tick = setInterval(step, 100);
  }
  function step() {      // 每 0.1 秒一次,用固定時間差:切到別的 App 再回來也不會跳
    if (k === 'lift') cool -= .1;
    if (k === 'run') { v = Math.max(0, v - .05); p += .1 / 20 * (.35 + .65 * v); const b = sc.querySelector('.gbelt'); if (b) b.style.strokeDashoffset = p * 5200; }
    if (k === 'stretch') { if (hold) p += .1 / 20; const L = p < .5, left = Math.ceil((L ? .5 - p : 1 - p) * 20 - .001); pose(hold ? `rotate(${L ? -20 : 20}deg) scaleY(1.05)` : `rotate(${L ? -4 : 4}deg)`); const t = (L ? '左邊' : '右邊') + `伸展,還有 ${left} 秒` + (hold ? ',慢慢呼吸' : ''); if ($('gmsg')._t !== t && (hold || p > 0)) { $('gmsg')._t = t; msg(t); } }
    $('gbar').firstChild.style.width = Math.min(100, p * 100) + '%';
    if (p >= .999 && cool <= 0) end();
  }
  function end() {
    const G = BAY_GYM[k], r = bayDaily('gymD', 0), n = T.gymN = (T.gymN || 0) + 1, f = G.f[n % G.f.length]; stop(); k = null; pose(''); save(); SND.ok(); eelMood(eel, 'happy', 2500); burst(512, 260);
    ctl.innerHTML = ''; overlay(G.em + ' 運動完成!', `${r ? `<div class="row">${zh(`${e.name}的體力加 10、心情加 10,小鎮發展加 5!`)}</div>` : `<div class="row">${zh(e.name + '流了一點汗,覺得好舒服!')}</div>`}<div class="row">💡 ${zh(f)}</div>`, menu, '好'); say(f, key);
  }
  backBtn(sc, () => townMap('bay')); menu();
}

/* ---------- 珊瑚遊戲場:點器材,大家輪流玩 ---------- */
const BAY_TOY = {
  slide: { n: '溜滑梯', lv: 1, x: 36, svg: `<path d="M44 320 V96 M92 320 V96 M44 280 H92 M44 236 H92 M44 192 H92 M44 148 H92" fill="none" stroke="#c79a66" stroke-width="10" stroke-linecap="round"/><path d="M24 100 L68 44 L112 100Z" fill="#ff8aa8" ${TM_O}/><path d="M92 128 Q150 136 180 220 T290 300 L286 326 H252 Q178 316 152 246 T92 168Z" fill="#7fd0f0" ${TM_O}/>` },
  swing: { n: '鞦韆', lv: 2, x: 362, svg: '<path d="M30 326 L66 40 L100 326 M200 326 L234 40 L270 326 M62 44 H238" fill="none" stroke="#c79a66" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>' },
  saw: { n: '蹺蹺板', lv: 3, x: 688, svg: `<path d="M118 326 L150 262 L182 326Z" fill="#8fcf6a" ${TM_O}/>` }
};
const BAY_PARK_BG = `<svg class="tbg" viewBox="0 0 1024 768" width="1024" height="768"><rect width="1024" height="768" fill="#a8e0f2"/><circle cx="880" cy="150" r="46" fill="#ffe27a"/><path d="M0 330 q32-18 64 0 t64 0 t64 0 t64 0 t64 0 t64 0 t64 0 t64 0 t64 0 t64 0 t64 0 t64 0 t64 0 t64 0 t64 0 t64 0 V768 H0Z" fill="#5fb6dc"/><path d="M0 470 Q260 420 512 452 T1024 440 V768 H0Z" fill="#f6e3b4"/><path d="M0 610 Q300 580 560 606 T1024 596 V768 H0Z" fill="#ecd29a"/>
  ${[[30, 560, '#ff8aa8', 2], [345, 520, '#c58af0', 1.6], [676, 530, '#ff9d5c', 1.7], [998, 570, '#ff8aa8', 1.8]].map(a => bayCoral(...a)).join('')}</svg>`;
function bayPark() {
  const T = townData(), lv = tmLv(T, 'play'), e = S.eels[S.active];
  const sc = screen('tms', `<div class="bscn">${BAY_PARK_BG}${Object.keys(BAY_TOY).map(k => { const B = BAY_TOY[k], ok = B.lv <= lv; return `<div class="btoy${ok ? '' : ' lock'}" data-k="${k}" role="button" tabindex="0" style="left:${B.x}px"><svg viewBox="0 0 300 340" width="300" height="340">${B.svg}</svg>${k === 'swing' ? '<div class="mv sw"><svg viewBox="0 0 90 210" width="90" height="210"><path d="M12 0 V196 M78 0 V196" stroke="#4a3826" stroke-width="4"/><rect x="2" y="192" width="86" height="14" rx="6" fill="#e5605a" stroke="#4a3826" stroke-width="3"/></svg><span class="rd"></span></div>' : k === 'saw' ? '<div class="mv sa"><i></i><span class="rd l"></span><span class="rd r"></span></div>' : '<div class="mv sl"><span class="rd"></span></div>'}<div class="tnm">${ok ? '' : '🔒 '}${zh(ok ? B.n : `${B.n}:遊戲場 ${B.lv} 級`)}</div></div>`; }).join('')}</div><div class="title" style="top:14px;font-size:30px">${zh('珊瑚遊戲場')}</div><div class="say" id="gmsg">${zh(T.playD === gDay() ? '今天的獎勵領過了,還是可以繼續玩喔!' : '點遊樂設施,大家輪流玩!')}</div>`, 'backgrounds/home_day.jpg');
  saWatch(sc, 'town');
  const old = sc.querySelector('.bgimg'); if (old) old.remove();
  // 排隊的人:小鰻先玩,再來是居民、住客和今天上岸散步的朋友
  const Q = ['eel', ...shuffle([...tmResidents(T), ...T.home, ...bayVisit(T)].filter(f => bayWhere(f) === 'land'))];
  const seat = s => { const f = Q.shift(); Q.push(f); s.dataset.f = f; s.innerHTML = f === 'eel' ? `<span class="eeld">${eelSVG(S.active, e.outfit, 78)}</span>` : face(f, 74); };
  const seats = t => { const r = [...t.querySelectorAll('.rd')], out = r.map(s => s.dataset.f); r.forEach(seat); return out; };
  sc.querySelectorAll('.btoy:not(.lock)').forEach(seats);
  const MV = { slide: [[{ transform: 'translate(0,0)' }, { transform: 'translate(36px,12px)', offset: .2 }, { transform: 'translate(96px,92px)', offset: .55 }, { transform: 'translate(192px,168px)' }], 1700], swing: [[0, 26, -26, 22, -18, 0].map(a => ({ transform: `rotate(${a}deg)` })), 3400], saw: [[-9, 9, -9, 9, -9].map(a => ({ transform: `rotate(${a}deg)` })), 3000] };
  sc.querySelectorAll('.btoy').forEach(t => t.onclick = () => {
    const k = t.dataset.k, B = BAY_TOY[k]; if (t.classList.contains('lock')) { const m = `遊戲場升到 ${B.lv} 級,就會有${B.n}`; toast(m); say(m, 'guide'); return; }
    if (t._on) return; t._on = 1; SND.pop(); for (let i = 0; i < 4; i++) tone(380 + i * 90, .12, 'triangle', i * .12, .06);
    t.querySelector('.mv').animate(MV[k][0], { duration: MV[k][1], easing: 'ease-in-out' });
    setTimeout(() => {
      if (!sc.isConnected) return; t._on = 0; burst(B.x + 150, 380, ['💗', '⭐', '✨']); seats(t); const r = bayDaily('playD', 10); if (!r) return;
      SND.ok(); const m = `${e.name}的心情加 10,小鎮發展加 5,得到 ${r.net} 元!` + (r.net < 10 ? '(先還銀行)' : ''); sc.querySelector('#gmsg').innerHTML = zh('大家玩得好開心!'); toast(m, 3000); say(m, 'guide');
    }, MV[k][1]);
  });
  backBtn(sc, () => townMap('bay'));
}
