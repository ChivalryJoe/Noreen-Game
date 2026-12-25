'use strict';
/* 草稿:還沒接進遊戲,也沒測試。樣式(.rdscr 等)還沒寫進 style.css。規格 docs/trip-spec.md 第 4 節。 */
/* ===== 旅行去!:路上的車窗景 =====
   換掉 adv2.js 的 arrival():坐什麼車照買的票(trip.js 的 S.trip;不在旅行中就照家到景點的走法)。
   第一次去播完整版(約 6 秒,可以跳過),去過的約 2 秒,同一天再去不播。
   風景是 SVG 長條,用 CSS 往後退,不加圖檔;照景點的環境換海、田、山、城市,有早晨、黃昏、夜晚和四季。
   小朋友點票就剪票(或蓋章),不點也沒關係。路上的小事 RIDE_EV 大多時候沒有,最近用過的不連續。 */
const RIDE = {      // [圖示, 名稱, 剪票說的話, 票的名字, 窗戶]
  walk: ['🚶', '走路', '', '', 0], bike: ['🚲', '腳踏車', '', '', 0],
  bus: ['🚌', '公車', '嗶!上車了。', '公車票', 1], mrt: ['🚃', '捷運', '嗶!進站了。', '捷運票', 1], tram: ['🚃', '電車', '嗶!進站了。', '電車票', 1],
  tra: ['🚆', '台鐵', '喀嚓!剪好了。', '台鐵車票', 1], hsr: ['🚄', '高鐵', '嗶!進站了。', '高鐵車票', 1], jr: ['🚆', '火車', '嗶!進站了。', '火車票', 1], shin: ['🚄', '新幹線', '嗶!進站了。', '新幹線車票', 1],
  ferry: ['🚢', '船', '蓋好登船章了!', '船票', 2], plane: ['🛩️', '飛機', '蓋好登機章了!', '登機證', 3], tour: ['🚌', '遊覽車', '嗶!上車了。', '團員證', 1]
};
const RIDE_EV = {      // 路上的小事:[代號, 可以出現的車, 需要的環境, 說的話]
  sea: [['tra', 'hsr', 'jr', 'bus', 'shin', 'tour'], 'sea', '快看窗外,看到海了!'], tunnel: [['tra', 'hsr', 'jr', 'shin'], 'mount', '進山洞了,外面變得好黑。'], bento: [['tra', 'jr', 'shin'], '', '有人推著小車賣便當,好香!'],
  farm: [['tra', 'hsr', 'jr', 'bus', 'shin', 'tour'], 'farm', '一大片田,好整齊。'], bird: [['ferry', 'bike', 'walk'], '', '有一隻鳥跟著我們飛了一段。'], cloud: [['plane'], '', '我們飛到雲的上面了。'], wind: [['bike', 'ferry'], '', '風吹過來,好舒服。'], nap: [['tra', 'bus', 'jr', 'plane', 'ferry'], '', '搖啊搖,有一點想睡覺。']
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
/** 播一段路:o = { m 坐什麼, from, to 名字, p 價錢文字, loc 風景照哪裡, short, line 到了要說的話, btn 按鈕的字 } */
function rideShow(o, cb) {
  const R = RIDE[o.m] || RIDE.bus, T = rideTone(isJapanLoc(o.loc)), ks = rideKinds(o.loc, o.m), ev = o.short ? null : rideEvent(o.loc, o.m), open = !R[4], spd = { hsr: .55, shin: .5, plane: 1.6, ferry: 1.5, bike: 1.3, walk: 2.4 }[o.m] || 1;
  const eel = (k, w) => `<div class="rdeel">${eelSVG(k, S.eels[k] && S.eels[k].outfit, w)}</div>`;
  const sc = screen('rdscr', `<div class="rdsky ${T.t}" style="background:${T.sky}">${T.t === 'night' ? '<i class="rdmoon"></i>' : ''}${ks.map((k, i) => `<div class="rdlay" style="--d:${(ks.length === 1 ? 26 : [60, 20, 7][i]) * spd}s">${rideStrip(k, T.C)}${rideStrip(k, T.C)}</div>`).join('')}<div class="rddk"></div></div>
    <div class="rdin w${R[4]} v-${o.m}">${R[4] === 3 ? '<b></b><b></b><b></b>' : ''}</div>
    <div class="rdus${open ? ' out' : ''}"><div class="rdbob">${eel('a', open ? 150 : 170)}${o.m === 'bike' ? '<span class="rdbk">🚲</span>' : ''}</div><div class="rdbob b">${eel('b', open ? 150 : 170)}${o.m === 'bike' ? '<span class="rdbk">🚲</span>' : ''}</div></div>
    ${R[3] ? `<div class="rdtk" id="rdtk" role="button"><small>${zh(R[3])}</small><b>${zh(o.from)}</b><span>${R[0]}</span><b>${zh(o.to)}</b><small>${zh(o.p || '')}</small><i class="hole"></i></div>` : ''}
    <div class="say rdl" id="arl">${zh(o.short ? o.to + '到了!' : R[1] === '走路' ? '慢慢走過去。' : `坐${R[1]}去${o.to}。`.replace('坐腳踏車', '騎腳踏車'))}</div>`);
  let done = 0; const ts = [], at = (f, ms) => ts.push(setTimeout(() => { if (sc.isConnected && !done) f(); }, ms)), txt = t => { const a = sc.querySelector('#arl'); a.innerHTML = zh(t); for (let s = 27; a.style.fontSize = s + 'px', s > 17 && a.scrollHeight > 128; s--); };
  const go = () => { if (done) return; done = 1; ts.forEach(clearTimeout); cb(); }; cleanup = () => { done = 1; ts.forEach(clearTimeout); };
  const tk = sc.querySelector('#rdtk'); if (tk) tk.onclick = () => { if (tk.classList.contains('ok')) return; tk.classList.add('ok'); SND.ok(); if (!sc.dataset.end) txt(R[2]); };
  tone(o.m === 'ferry' ? 180 : 300, .2, 'sine', .06);
  if (ev) at(() => { txt(ev[1]); sc.classList.add('ev-' + ev[0]); say(ev[1], 'guide'); }, 1500);
  const end = o.short ? 1100 : 4200;
  at(() => { sc.dataset.end = 1; sc.classList.add('stop'); SND.ok(); txt(o.line); if (!o.short) say(o.line, 'guide'); }, end);
  at(go, o.short ? 2300 : 9000);
  put(sc, btn(o.btn || '▶ 下車', 440, 696, go, 'go')).style.zIndex = 8;
}
arrival = function (loc, cb) {      // 同一天再來同一個景點:不重播,直接進景點頁
  const A = S.arrive && S.arrive.d === gDay() ? S.arrive : (S.arrive = { d: gDay(), ids: [] }), T = typeof tripLegTo === 'function' ? tripLegTo(loc) : null;
  if (A.ids.includes(loc.id)) return cb();
  A.ids.push(loc.id); const been = (S.did || {})[loc.id] || S.stamps.includes(loc.id) || (S.rode || {})[loc.id]; (S.rode = S.rode || {})[loc.id] = 1; save();
  rideShow({ m: T ? T.m : isIsland(loc) ? 'ferry' : 'bus', from: T ? T.from : '家', to: loc.n, p: T ? T.p : '', loc, short: !!been, line: `${loc.n}到了!` + shortBlurb(loc) + (isJapanLoc(loc) && !been ? '小禮儀:' + ETIQ[LOCS.indexOf(loc) % ETIQ.length] : ''), btn: T && (T.m === 'walk' || T.m === 'bike') ? '▶ 進去看看' : '▶ 下車' }, cb);
};
