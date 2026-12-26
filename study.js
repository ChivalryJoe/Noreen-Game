'use strict';
/* ===== 書房(我的家的房間,代號還是 coll,以前叫收藏室)=====
   書櫃 6 本書、書桌上的日記和護照、牆上的足跡地圖、3 個相框。家具圖 img/home/study_*.webp 由 tools/study_art.js 畫;圖載不到就用文字卡片。
   相框存在 S.home.wall = [代號或 null ×3]:'c:明信片代號' 或 'd:佈置代號'(紀念品)。rooms.js 的 roomScreen('coll') 會呼叫 studyRoom。 */
const ST = { case: [12, 92, 360, 584], wall: [690, 84, 334, 548], desk: [362, 438, 340, 232] };      // 左、上、寬、高:和 tools/study_art.js 的畫布一樣大
const ST_BOOK = [['旅遊書', 'travel', () => travelBook()], ['動植物圖鑑', 'animals', () => collection()], ['要小心的生物', 'danger', () => pestBook()], ['料理書', 'cooking', () => collection()], ['節慶書', 'festival', () => festBook()], ['我的作品集', 'works', () => collection()]];
const ST_WALL = [[700, 318], [862, 330], [781, 456]];      // 3 個相框的左上角(150×124)
const stBack = () => roomScreen('coll');
const stImg = (k, [x, y, w, h]) => `<img src="img/home/study_${k}.webp" alt="" draggable="false" decoding="sync" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" onerror="this.closest('.st').classList.add('no');this.remove()">`;

/* ---------- 足跡地圖 ---------- */
let ST_LAND = null;
/** 台灣 [0]、日本 [1] 的陸地和範圍:{ d 路徑, x, y, w, h } */
const stLand = () => ST_LAND = ST_LAND || [TWDATA, JPDATA].map((D, j) => {
  const p = LOCS.filter(l => isJapanLoc(l) == j).map(l => mapProj(l.lon, l.lat)), xs = p.map(a => a[0]), ys = p.map(a => a[1]), x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y, m = Math.max(w, h) * .06;
  return { d: D.flatMap(c => c.r).map(r => mapPath(r, true)).join(''), x: x - m, y: y - m, w: w + m * 2, h: h + m * 2 };
});
/** 把一個國家放進 (x,y,w,h):回傳 { g 陸地和點點的 svg, at(景點) 畫面座標 } */
function stMap(j, x, y, w, h, r, on) {
  const L = stLand()[j], f = Math.min(w / L.w, h / L.h), tx = x + (w - L.w * f) / 2 - L.x * f, ty = y + (h - L.h * f) / 2 - L.y * f, at = l => { const p = mapProj(l.lon, l.lat); return [p[0] * f + tx, p[1] * f + ty]; };
  const ls = LOCS.filter(l => isJapanLoc(l) == j).sort((a, b) => S.stamps.includes(a.id) - S.stamps.includes(b.id));
  return { at, ls, g: `<g transform="translate(${tx} ${ty}) scale(${f})"><path d="${L.d}" fill="#fbf0d2" stroke="#b08d5a" stroke-width="1.2" vector-effect="non-scaling-stroke"/></g>` + ls.map(l => { const p = at(l), y = S.stamps.includes(l.id); return `<circle data-l="${l.id}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${y ? r : r * .6}" fill="${y ? '#f0803c' : '#c9bfa6'}" stroke="${y ? '#fff' : 'none'}" stroke-width="${r * .3}"${l.id === on ? ' class="on"' : ''}/>`; }).join('') };
}
/** 放大的足跡地圖:點點亮起來 = 去過;點一下看是哪裡 */
function footMap(j = 0, on = '', z = 1) {
  const W = 620, H = 650, M = stMap(j, 14, 14, W - 28, H - 28, 9 / Math.sqrt(z), on), l = on && locBy(on), got = M.ls.filter(l => S.stamps.includes(l.id)).length, c = l ? M.at(l) : [W / 2, H / 2], vw = W / z, vh = H / z, cl = (v, a, b) => Math.max(a, Math.min(b, v)), vb = [cl(c[0] - vw / 2, 0, W - vw), cl(c[1] - vh / 2, 0, H - vh), vw, vh];
  const been = l && S.stamps.includes(l.id), dy = been && (S.trips || []).filter(p => p.route.includes(on)).pop();
  const sc = trPage('🗺️ 足跡地圖', `<div class="dy-two st-map"><svg data-sa="0" viewBox="${vb.map(v => v.toFixed(1)).join(' ')}" width="${W}" height="${H}">${`<rect width="${W}" height="${H}" fill="#cfe6e4"/>`}${M.g}</svg><div class="dy-r scroll"><div class="dy-tags">${['台灣', '日本'].map((t, i) => `<button class="dy-tag${i === j ? ' on' : ''}" data-j="${i}">${zh(t)}</button>`).join('')}<button class="dy-tag" data-z="1">🔍 ${zh(z > 1 ? '縮小' : '放大')}</button></div><div class="dy-top"><span>${zh('去過')} <b>${got}</b> / ${M.ls.length} ${zh('個景點')}</span></div>${l ? `<div class="st-loc">${cardPic(l, 170)}<b>${zh(l.n)}</b><small>${zh(been ? '去過了!' : '還沒去過,下次出門去看看吧!')}</small></div>` : `<div class="row tr-r">${zh('亮起來的點,就是你們去過的地方。點一下,看看是哪裡!')}</div>`}</div></div>`, stBack);
  if (dy) sc.querySelector('.st-loc').append(trB('📖 看那天的日記', () => diaryShow(dy.id, { back: () => footMap(j, on, z) })));
  sc.querySelector('.dy-r').addEventListener('click', e => { const b = e.target.closest('.dy-tag'); if (!b) return; SND.pop(); b.dataset.z ? footMap(j, on, z > 1 ? 1 : 3) : footMap(+b.dataset.j); });
  const sv = sc.querySelector('.st-map>svg'); sv.onclick = e => {
    const p = svgPoint(sv, e, vb[2], vb[3]), q = [p[0] + vb[0], p[1] + vb[1]]; let best = 40 / z, hit = ''; M.ls.forEach(l => { const a = M.at(l), d = Math.hypot(a[0] - q[0], a[1] - q[1]); if (d < best) { best = d; hit = l.id; } });
    if (!hit) return; SND.pop(); footMap(j, hit, z); say(locBy(hit).n, 'guide');
  };
}

/* ---------- 相框 ---------- */
const stWall = () => { const H = homeData(); return H.wall = [0, 1, 2].map(i => (H.wall || [])[i] || null); };
/** 可以掛的紀念品:景點紀念品、集滿一區、導遊旗、節慶、毛線作品 */
const stSouv = () => { placeDecor(document.createElement('div'), '-'); return DECOR.filter(d => /^(sv|gf|pp|gu|fd|wl)_/.test(d.id)); };
/** 掛的東西 → { n 名字, k 介紹, h 圖 };東西不在了是 null */
function stHang(v, px) {
  if (!v) return null; const id = v.slice(2);
  if (v[0] === 'c') { const c = (S.cards || {})[id]; return c ? { n: c.t, k: c.t, h: `<svg viewBox="0 0 600 400" width="${px}" height="${px / 1.5}" data-sa="0">${c.svg}</svg>` } : null; }
  const d = stSouv().find(d => d.id === id); return d ? { n: d.n, k: d.k, h: `<i style="font-size:${px * .42}px;line-height:${px / 1.5}px">${d.ic}</i>` } : null;
}
/** 幫第 i 個相框選一樣東西 */
function stPick(i, tab = 0) {
  const L = tab ? stSouv().map(d => 'd:' + d.id) : Object.keys(S.cards || {}).reverse().map(k => 'c:' + k), o = overlay('要掛什麼呢?', `<div class="dy-tags">${['明信片', '紀念品'].map((t, j) => `<button class="dy-tag${j === tab ? ' on' : ''}" data-t="${j}">${zh(t)}</button>`).join('')}</div>` + (L.length ? `<div class="st-pick">${L.map(v => { const x = stHang(v, 180); return x ? `<div data-v="${dyEsc(v)}">${x.h}<small>${zh(x.n)}</small></div>` : ''; }).join('')}</div>` : `<div class="tr-big">${zh(tab ? '還沒有紀念品。旅行的時候可以買,蓋滿一區的紀念章也會送!' : '還沒有明信片。去旅行就會拿到!')}</div>`), null, '關閉');
  o.querySelectorAll('.dy-tag').forEach(b => b.onclick = () => { SND.pop(); o.remove(); stPick(i, +b.dataset.t); });
  o.querySelectorAll('[data-v]').forEach(e => e.onclick = () => { stWall()[i] = e.dataset.v; save(); SND.ok(); o.remove(); stBack(); });
}
/** 點掛好的相框:放大看,可以換掉、拿下來 */
function stView(i) {
  const x = stHang(stWall()[i], 540), o = overlay(x.n, `<div class="st-view">${x.h}</div>`, stopVoice, '關閉'), pf = o.querySelector('.pf'); say(x.k, 'guide');
  pf.prepend(btn('🔄 換一個', 0, 0, () => { o.remove(); stPick(i, stWall()[i][0] === 'd' ? 1 : 0); }, 'ok'), btn('拿下來', 0, 0, () => { stWall()[i] = null; save(); SND.pop(); o.remove(); stBack(); }, ''));
}

/* ---------- 房間 ---------- */
/** bare:佈置模式用,只有房間、不能點 */
function studyRoom(bare) {
  dirtTick(); const e = S.eels[S.active], [cx, cy] = ST.case, [wx, wy] = ST.wall, [dx, dy] = ST.desk, bk = (n, k, x, y, w, h, lb, a) => `<button class="st-b" data-a="${a}" aria-label="${n}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${k}<span class="st-lb" style="${lb}"><span>${zh(n)}</span></span></button>`;
  const cov = (k, x, y, w, h, r = 0) => `<img src="img/home/study_${k}.webp" alt="" draggable="false" decoding="sync" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;transform:rotate(${r}deg)" onerror="this.remove()">`;
  const T = stMap(0, 4, 6, 100, 158, 3.6), J = stMap(1, 104, 4, 174, 162, 3.6), wall = stWall();
  const sc = screen('bg-home', ringsHTML(e) + `<div class="say" style="left:0;right:0;margin:0 auto;width:fit-content;top:14px;font-size:26px;padding:0 20px">${ROOMS.coll.ic} ${zh(ROOMS.coll.n)}</div>
    <div class="st${bare ? ' bare' : ''}"><div class="eelw wiggle" id="me" style="left:396px;top:176px;width:250px;height:410px;overflow:hidden">${eelSVG(S.active, e.outfit, 250)}</div>${stImg('case', ST.case)}${stImg('wall', ST.wall)}${stImg('desk', ST.desk)}
    ${ST_BOOK.map(([n, k], i) => bk(n, cov(k, 36, 4, 85, 112), cx + 22 + i % 2 * 158, cy + 30 + (i >> 1) * 179, 158, 179, 'left:8px;top:117px;width:142px;height:62px', 'b' + i)).join('')}
    ${bk('日記', cov('diary', 0, 0, 152, 82), dx + 18, dy + 5, 152, 122, 'left:18px;top:89px;width:120px;height:26px', 'd')}${bk('護照', cov('passport', 58, 0, 60, 80, 5), dx + 180, dy + 5, 140, 122, 'left:9px;top:89px;width:114px;height:26px', 'p')}
    ${bk('足跡地圖', `<svg data-sa="0" viewBox="0 0 282 170" style="left:12px;top:12px;width:282px;height:170px">${T.g}${J.g}<path d="M106 16V154" stroke="#8fb0ac" stroke-width="1.5" stroke-dasharray="5 5"/></svg>`, wx + 22, wy + 24, 306, 206, 'left:78px;top:181px;width:152px;height:22px', 'm')}
    ${ST_WALL.map(([x, y], i) => { const v = stHang(wall[i], 134); return `<button class="st-b st-f" data-a="f${i}" aria-label="${v ? dyEsc(v.n) : '空相框'}" style="left:${x}px;top:${y}px;width:150px;height:124px"><span class="st-in">${v ? v.h : ''}</span>${cov('frame', 0, 0, 150, 124)}</button>`; }).join('')}</div>`, ROOMS.coll.bg);
  sc.querySelectorAll('.radar').forEach(r => { r.style.top = '12px'; });      // 書櫃的頂端在這裡,狀態圖往上移
  upgRings(sc); placeDecor(sc, 'coll', false);
  sc.querySelectorAll('.st-lb').forEach(l => { const t = l.firstChild; for (let s = 22; l.style.fontSize = s + 'px', s > 12 && (t.offsetWidth > l.clientWidth || t.offsetHeight > l.clientHeight); s--); }); if (bare) return sc;
  sc.querySelector('.st').onclick = ev => {
    const b = ev.target.closest('.st-b'); if (!b) return; SND.pop(); const a = b.dataset.a, i = +a[1];
    a === 'd' ? diaryBook(0) : a === 'p' ? passport(stBack) : a === 'm' ? footMap(S.stamps.length && isJapanLoc(locBy(S.stamps[S.stamps.length - 1]) || {}) ? 1 : 0) : a[0] === 'b' ? ST_BOOK[i][2]() : stHang(stWall()[i], 9) ? stView(i) : stPick(i);
  };
  backBtn(sc, () => myHome()); const bar = put(sc, Object.assign(document.createElement('div'), { className: 'homebtns', style: 'top:690px' }));
  [['📄 今日一頁', () => todayPage(), 'ok'], ['🎨 佈置', () => decorMode('coll'), '']].forEach(([t, f, c]) => { const b = btn(t, 0, 0, f, c); b.style.position = 'static'; bar.appendChild(b); });
  return sc;
}
