'use strict';
/* ===== 旅行去!:路上的車窗景 =====
   坐什麼車照剛剛買的票(trip.js 的 TR_RIDE);規格 docs/trip-spec.md 第 4 節。
   第一次去播完整版(約 6 秒,可以跳過),去過的約 2 秒,同一天再去不播。
   風景是 SVG 長條,用 CSS 往後退,不加圖檔;照景點的環境換海、田、山、城市,有早晨、黃昏、夜晚和四季。
   小朋友點票就剪票(或蓋章),不點也沒關係。路上的小事 RIDE_EV 大多時候沒有,最近用過的不連續。 */
const RIDE = {      // [圖示, 名稱, 剪票說的話, 票的名字, 窗戶]
  walk: ['🚶', '走路', '', '', 0], bike: ['🚲', '腳踏車', '', '', 0],
  bus: ['🚌', '公車', '嗶!上車了。', '公車票', 1], mrt: ['🚃', '捷運', '嗶!進站了。', '捷運票', 1], tram: ['🚃', '電車', '嗶!進站了。', '電車票', 1],
  tra: ['🚆', '台鐵', '喀嚓!剪好了。', '台鐵車票', 1], hsr: ['🚄', '高鐵', '嗶!進站了。', '高鐵車票', 1], jr: ['🚆', '火車', '嗶!進站了。', '火車票', 1], shin: ['🚄', '新幹線', '嗶!進站了。', '新幹線車票', 1],
  ferry: ['🚢', '船', '蓋好登船章了!', '船票', 2], plane: ['🛩️', '飛機', '蓋好登機章了!', '登機證', 3], tour: ['🚌', '遊覽車', '嗶!上車了。', '團員證', 1], fam: ['🚗', '家人的車', '', '', 1]
};
const RIDE_EV = {      // 路上的小事:[代號, 可以出現的車, 需要的環境, 說的話]
  sea: [['tra', 'hsr', 'jr', 'bus', 'shin', 'tour', 'fam'], 'sea', '快看窗外,看到海了!'], tunnel: [['tra', 'hsr', 'jr', 'shin'], 'mount', '進山洞了,外面變得好黑。'], bento: [['tra', 'jr', 'shin'], '', '有人推著小車賣便當,好香!'],
  farm: [['tra', 'hsr', 'jr', 'bus', 'shin', 'tour', 'fam'], 'farm', '一大片田,好整齊。'], bird: [['ferry', 'bike', 'walk'], '', '有一隻鳥跟著我們飛了一段。'], cloud: [['plane'], '', '我們飛到雲的上面了。'], wind: [['bike', 'ferry'], '', '風吹過來,好舒服。'], nap: [['tra', 'bus', 'jr', 'plane', 'ferry'], '', '搖啊搖,有一點想睡覺。']
};
/** 風景長條(寬 2048,左右接得起來) */
function rideStrip(kind, C) {
  const W = 2048, R = (() => { let s = kind.length * 97 + 13; return (a, b) => { s = (s * 16807) % 2147483647; return a + s / 2147483647 * (b - a); }; })();
  const wave = (y, a, n) => { let d = `M0 ${y}`; for (let i = 0; i < n; i++) { const w = W / n; d += ` q${w / 4} ${-a} ${w / 2} 0 t${w / 2} 0`; } return d + ` V420 H0 Z`; };
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(W / n * (i + .5) + R(-W / n * .25, W / n * .25), i)).join('');
  const tree = (x, y, s, c) => `<path d="M${x} ${y} v${-26 * s}" stroke="#8a6a4a" stroke-width="${7 * s}"/><circle cx="${x}" cy="${y - 48 * s}" r="${26 * s}" fill="${c}"/><circle cx="${x - 17 * s}" cy="${y - 34 * s}" r="${18 * s}" fill="${c}"/><circle cx="${x + 17 * s}" cy="${y - 34 * s}" r="${18 * s}" fill="${c}"/>`;
  const pine = (x, y, s, c) => `<path d="M${x} ${y - 92 * s} l${26 * s} ${44 * s} h${-12 * s} l${20 * s} ${40 * s} h${-68 * s} l${20 * s} ${-40 * s} h${-12 * s}Z" fill="${c}"/>`;
  const house = (x, y, w, h, c, r) => `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" fill="${c}"/>${r ? `<path d="M${x - 8} ${y - h} L${x + w / 2} ${y - h - 30} L${x + w + 8} ${y - h}Z" fill="${r}"/>` : ''}${Array.from({ length: Math.floor(h / 34) }, (_, j) => Array.from({ length: Math.floor(w / 26) }, (_, i) => `<rect x="${x + 9 + i * 26}" y="${y - h + 10 + j * 34}" width="12" height="15" rx="2" fill="${C.win}"/>`).join('')).join('')}`;
  let g = '';
  if (kind === 'far') g = `<path d="${wave(200, 120, 4)}" fill="${C.far}"/><path d="${wave(235, 80, 7)}" fill="${C.far2}"/>`;
  if (kind === 'cloud') g = many(9, x => { const y = R(40, 300), s = R(.7, 1.5); return `<g fill="#fff" opacity=".9"><ellipse cx="${x}" cy="${y}" rx="${76 * s}" ry="${24 * s}"/><circle cx="${x - 24 * s}" cy="${y - 16 * s}" r="${26 * s}"/><circle cx="${x + 20 * s}" cy="${y - 22 * s}" r="${32 * s}"/></g>`; });
  if (kind === 'sea') g = `<rect y="220" width="${W}" height="200" fill="${C.sea}"/>${many(26, x => `<path d="M${x} ${R(240, 330)} q16 -9 32 0" stroke="#fff" stroke-width="4" fill="none" opacity=".6" stroke-linecap="round"/>`)}${many(3, x => `<path d="M${x} 262 h70 l-14 22 h-42Z" fill="#c8704a"/><path d="M${x + 34} 258 v-56 l34 50Z" fill="#fff8e6"/>`)}`;
  if (kind === 'mount') g = `<path d="${wave(270, 90, 5)}" fill="${C.hill}"/>${many(24, x => pine(x, 330 + R(-14, 16), R(.8, 1.25), C.pine))}<rect y="322" width="${W}" height="98" fill="${C.grass}"/>`;
  if (kind === 'farm') g = `<rect y="262" width="${W}" height="158" fill="${C.grass}"/>${many(16, x => `<path d="M${x - 58} 400 L${x - 20} 272 h40 L${x + 58} 400Z" fill="${C.crop}"/><path d="M${x} 400 V272" stroke="${C.grass}" stroke-width="5"/>`)}${many(5, x => house(x, 274, 82, 40, '#f6ead0', '#c8704a'))}`;
  if (kind === 'urban') g = many(17, (x, i) => house(x - 44, 342, 82 + (i % 3) * 14, 90 + R(0, 150), ['#f0dcc0', '#e6cfc0', '#dfe3d6', '#d8dfe8'][i % 4], i % 4 === 0 ? '#c8704a' : '')) + `<rect y="340" width="${W}" height="80" fill="${C.road}"/>`;
  if (kind === 'wet') g = `<rect y="262" width="${W}" height="158" fill="${C.sea}"/>${many(30, x => `<path d="M${x} 330 q-5 -40 -15 -60 M${x} 330 q3 -45 11 -67" stroke="${C.pine}" stroke-width="6" fill="none" stroke-linecap="round"/>`)}<path d="${wave(340, 12, 9)}" fill="${C.grass}"/>`;
  if (kind === 'near') g = many(13, x => tree(x, 418, R(1.1, 1.7), C.tree));
  if (kind === 'pole') g = many(6, x => `<path d="M${x} 420 V60 M${x - 26} 84 h52" stroke="#7a6a5a" stroke-width="9" stroke-linecap="round"/>`) + `<path d="M0 92 H${W}" stroke="#7a6a5a" stroke-width="3"/>`;
  return `<svg viewBox="0 0 ${W} 420" width="${W}" height="420" preserveAspectRatio="none">${g}</svg>`;
}
/** 現在的天色和季節 */
function rideTone(jp) {
  const h = dirHour(), t = h >= 18 || h < 5 ? 'night' : h >= 16 ? 'dusk' : h < 8 ? 'dawn' : 'day', s = seasonNow().i, snow = jp && s === 3;
  const C = { far: '#b9cfe0', far2: '#a5c4c9', hill: snow ? '#e4edf2' : ['#9cc48a', '#7fb57a', '#c9a86a', '#a3b390'][s], pine: snow ? '#a9c2bd' : '#5f9a6c', grass: snow ? '#f2f6f8' : ['#b7d98f', '#a3cf7c', '#dcc77c', '#c6cf9a'][s], crop: snow ? '#e3ebef' : ['#8fc96a', '#7bbd5c', '#e6bf4f', '#a9b872'][s], tree: [jp ? '#f6bfd0' : '#93c977', '#6fb264', jp ? '#e08a4c' : '#a8bd62', snow ? '#e8eef2' : '#86ab74'][s], sea: '#7cc3dc', road: '#cfc6b8', win: t === 'night' ? '#ffe08a' : '#a9cfe0' };
  return { t, C, sky: { day: 'linear-gradient(#a8dcff,#eef9ff)', dawn: 'linear-gradient(#ffd9c0,#e8f4ff)', dusk: 'linear-gradient(#f7a072,#ffe0a8)', night: 'linear-gradient(#1d2a52,#4a5a8c)' }[t] };
}
const rideKinds = (loc, m) => m === 'plane' ? ['cloud'] : m === 'ferry' ? ['far', 'sea'] : ['far', { sea: 'sea', farm: 'farm', mount: 'mount', wet: 'wet', urban: 'urban' }[locHabs(loc)[0]] || 'urban', m === 'walk' || m === 'bike' ? 'near' : 'pole'];
function rideEvent(loc, m) {      // 約三成五有小事
  if (Math.random() > .35) return null; const L = S.dir && S.dir.re, a = Object.keys(RIDE_EV).filter(k => k !== L && RIDE_EV[k][0].includes(m) && (!RIDE_EV[k][1] || locHabs(loc).includes(RIDE_EV[k][1])));
  if (!a.length) return null; const k = rand(a); DIR().re = k; return [k, RIDE_EV[k][2]];
}
const RIDE_WALL = { bus: ['#f3e2b8', '#5fa86a'], mrt: ['#e6ecef', '#4f8fc0'], tram: ['#efe3cf', '#8a5a3a'], tra: ['#e9eef0', '#4a78a8'], hsr: ['#f4ece2', '#e0803a'], jr: ['#e8eee6', '#4a9a6a'], shin: ['#eef0f4', '#5a7ab8'], ferry: ['#e4eef2', '#3a7a9a'], plane: ['#eef2f5', '#7a9ac0'], tour: ['#f6e6d8', '#c8704a'], fam: ['#ead9c4', '#8a6a4a'] };
/** 車廂:一整面牆挖出窗戶,看得到後面的風景 */
function rideWall(m) {
  const w = RIDE_WALL[m]; if (!w) return '';
  const rr = (x, y, W, H, r) => `M${x + r} ${y}h${W - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${H - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(W - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(H - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
  const h = m === 'plane' ? [[70, 80, 210, 290, 100], [350, 80, 210, 290, 100], [630, 80, 210, 290, 100]] : m === 'ferry' ? [[60, 90, 280, 280, 140], [372, 90, 280, 280, 140], [684, 90, 280, 280, 140]] : m === 'bus' || m === 'tour' ? [[40, 70, 296, 340, 26], [364, 70, 296, 340, 26], [688, 70, 296, 340, 26]] : [[50, 60, 924, 350, 40]], d = h.map(a => rr(...a)).join('');
  return `<svg class="rdin" viewBox="0 0 1024 768"><path fill-rule="evenodd" d="M0 0H1024V768H0Z${d}" fill="${w[0]}"/><path d="${d}" fill="none" stroke="#fff" stroke-width="12"/><path d="${d}" fill="none" stroke="${w[1]}" stroke-width="4"/><rect y="470" width="1024" height="16" fill="${w[1]}"/><rect x="40" y="610" width="350" height="180" rx="44" fill="${w[1]}"/><rect x="40" y="610" width="350" height="26" rx="13" fill="#fff" opacity=".35"/></svg>`;
}
/** 播一段路:o = { m 坐什麼, from, to 站名, p 價錢文字, loc 風景照哪裡, short 短版, line 到了要說的話, btn 按鈕的字 } */
function rideShow(o, cb) {
  const m = RIDE[o.m] ? o.m : 'bus', R = RIDE[m], T = rideTone(isJapanLoc(o.loc)), ks = rideKinds(o.loc, m), ev = o.short ? null : rideEvent(o.loc, m), open = !R[4], spd = { hsr: .55, shin: .5, plane: 1.6, ferry: 1.5, bike: 1.3, walk: 2.4 }[m] || 1;
  const eel = k => `<div class="rdeel ${k}">${eelSVG(k, S.eels[k] && S.eels[k].outfit, 150)}${m === 'bike' ? '<span class="rdbk">🚲</span>' : ''}</div>`;
  const first = m === 'walk' ? '慢慢走過去。' : m === 'bike' ? `騎腳踏車去${o.to}。` : m === 'fam' ? `家人開車載我們去${o.to}。` : `坐${R[1]}去${o.to}。`;
  const sc = screen('rdscr m-' + m + (open ? ' open' : ''), `<div class="rdsky" style="background:${T.sky}">${T.t === 'night' ? '<i class="rdmoon"></i>' : ''}${ks.map((k, i) => `<div class="rdlay" style="--d:${(ks.length === 1 ? 26 : [60, 20, 7][i]) * spd}s">${rideStrip(k, T.C).repeat(2)}</div>`).join('')}<div class="rddk"></div></div>
    ${open ? `<div class="rdroad" style="background:${T.C.road}"></div>` : rideWall(m)}<div class="rdus">${eel('a')}${eel('b')}</div>
    <div class="rdr"><div class="say rdl" id="arl">${zh(o.short ? o.to + '到了!' : first)}</div>${R[3] ? `<button class="rdtk" id="rdtk"><small>${zh(R[3])}</small><span class="rdst"><b>${zh(o.from)}</b><i>${R[0]}</i><b>${zh(o.to)}</b></span><small>${zh(o.p || '')}</small></button>` : ''}</div>`);
  let done = 0; const ts = [], at = (f, ms) => ts.push(setTimeout(() => { if (sc.isConnected && !done) f(); }, ms));
  const txt = t => { const a = sc.querySelector('#arl'); a.innerHTML = zh(t); for (let s = 26; a.style.fontSize = s + 'px', s > 17 && a.scrollHeight > 190; s--); };
  const go = () => { if (done) return; done = 1; ts.forEach(clearTimeout); cb(); }; cleanup = () => { done = 1; ts.forEach(clearTimeout); };
  const tk = sc.querySelector('#rdtk'); if (tk) tk.onclick = () => { if (tk.classList.contains('ok')) return; tk.classList.add('ok'); SND.ok(); if (!sc.dataset.end) txt(R[2]); };
  tone(m === 'ferry' ? 180 : 300, .2, 'sine', .06);
  if (ev) at(() => { txt(ev[1]); sc.classList.add('ev-' + ev[0]); say(ev[1], 'guide'); }, 1500);
  at(() => { sc.dataset.end = 1; sc.classList.add('stop'); SND.ok(); txt(o.line); if (!o.short) say(o.line, 'guide'); }, o.short ? 1100 : 4200);
  at(go, o.short ? 2300 : 9000);
  put(sc, btn(o.btn || '▶ 下車', 440, 690, go, 'go')).style.zIndex = 8;
}
/** 抵達景點:第一次去播完整版,去過的播短版,同一天再去直接進景點頁 */
function arrival(loc, cb) {
  const A = S.arrive && S.arrive.d === gDay() ? S.arrive : (S.arrive = { d: gDay(), ids: [] }), T = typeof TR_RIDE === 'object' && TR_RIDE || { m: isIsland(loc) ? 'ferry' : 'bus', from: '家' };
  if (A.ids.includes(loc.id)) return cb();
  const been = S.stamps.includes(loc.id) || !!(S.did || {})[loc.id], jp = isJapanLoc(loc); A.ids.push(loc.id); save();
  const p = [T.twd && money(T.twd, 'twd'), T.jpy && money(T.jpy, 'jpy')].filter(Boolean).join('+');
  rideShow({ m: T.m, from: T.from || '家', to: loc.n, p, loc, short: been, line: `${loc.n}到了!${shortBlurb(loc)}` + (jp && !been ? '小禮儀:' + ETIQ[LOCS.indexOf(loc) % ETIQ.length] : ''), btn: T.m === 'walk' || T.m === 'bike' ? '▶ 進去看看' : '▶ 下車' }, cb);
}
/** 到了以後:蓋紀念章 → 買門票 → 導遊說一句。不買票就回行程 */
function tripIn(loc, cb) {
  stampGo(loc);
  gateBuy(loc, () => { const t = guideNote(loc) || guidePass(loc); t ? dialog([narr(t)], cb) : cb(); }, () => map());
}
/* 地圖按鈕:旅行中回到行程,沒在旅行就從家出發(trip.js)。單純看地圖用 mapPick() */
map = function () { advAt = advRet = ''; trOn() ? tripRoad() : tripHome(); };
