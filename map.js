'use strict';
/* ===== 選關地圖:像 Google 地圖,景點在真實位置上,可拖曳、縮放(離線可用)
   地圖資料 © OpenStreetMap contributors (ODbL),見 mapdata.js ===== */
const MAP_O = { lon: 121.435, lat: 25.170 }, MAP_Z0 = 14, MAP_W = 256 * Math.pow(2, MAP_Z0);
const MAP_B = { w: 121.395, e: 121.475, s: 25.135, n: 25.205 };   // 淡水一帶的細節資料範圍
const REG_B = { w: 121.28, e: 122.02, s: 24.67, n: 25.30 };       // 整個台北市+新北市的資料範圍
const JP_B = { w: 122.5, e: 146.5, s: 24.0, n: 46.0 };            // 全日本(北海道到沖繩)
const TW_B = { w: 118.0, e: 122.2, s: 21.8, n: 26.5 };            // 全台灣(含金門、馬祖、澎湖、蘭嶼)
const mercX = lon => (lon + 180) / 360;
const mercY = lat => { const s = Math.sin(lat * Math.PI / 180); return .5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI); };
const mapProj = (lon, lat) => [(mercX(lon) - mercX(MAP_O.lon)) * MAP_W, (mercY(lat) - mercY(MAP_O.lat)) * MAP_W];

// 把海岸線接起來,裁到資料範圍內,補成「海」的多邊形(海在海岸線前進方向的右手邊)
function seaPolygons(coast, B) {
  const key = p => p[0] + ',' + p[1];
  let chains = coast.map(f => { const a = []; for (let i = 0; i < f.length; i += 2) a.push([f[i], f[i + 1]]); return a; });
  for (let merged = true; merged;) {
    merged = false;
    outer: for (let i = 0; i < chains.length; i++) {
      if (key(chains[i][0]) === key(chains[i][chains[i].length - 1]) && chains[i].length > 3) continue;   // 已經封閉(島)
      for (let j = 0; j < chains.length; j++) {
        if (i === j) continue; const a = chains[i], b = chains[j];
        if (key(a[a.length - 1]) === key(b[0])) { chains[i] = a.concat(b.slice(1)); chains.splice(j, 1); merged = true; break outer; }
      }
    }
  }
  // 封閉的海岸線是島嶼(陸地被海包圍),不是海的邊界,另外收起來畫成陸地
  const islands = chains.filter(ch => ch.length > 3 && key(ch[0]) === key(ch[ch.length - 1]));
  chains = chains.filter(ch => !(ch.length > 3 && key(ch[0]) === key(ch[ch.length - 1])));
  const lb = (a, b) => {
    let t0 = 0, t1 = 1; const dx = b[0] - a[0], dy = b[1] - a[1];
    const p = [-dx, dx, -dy, dy], q = [a[0] - B.w, B.e - a[0], a[1] - B.s, B.n - a[1]];
    for (let i = 0; i < 4; i++) {
      if (p[i] === 0) { if (q[i] < 0) return null; } else {
        const r = q[i] / p[i];
        if (p[i] < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; }
      }
    }
    return [[a[0] + t0 * dx, a[1] + t0 * dy], [a[0] + t1 * dx, a[1] + t1 * dy]];
  };
  const W = B.e - B.w, H = B.n - B.s, PER = 2 * (W + H);
  const tOf = p => {
    const d = [Math.abs(p[1] - B.n), Math.abs(p[0] - B.e), Math.abs(p[1] - B.s), Math.abs(p[0] - B.w)], m = d.indexOf(Math.min(...d));
    return m === 0 ? p[0] - B.w : m === 1 ? W + (B.n - p[1]) : m === 2 ? W + H + (B.e - p[0]) : 2 * W + H + (p[1] - B.s);
  };
  const corners = [[0, [B.w, B.n]], [W, [B.e, B.n]], [W + H, [B.e, B.s]], [2 * W + H, [B.w, B.s]]];
  const area = pts => { let s = 0; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
  const out = [];
  chains.forEach(ch => {
    const subs = []; let cur = null;
    for (let i = 1; i < ch.length; i++) {
      const r = lb(ch[i - 1], ch[i]);
      if (!r) { if (cur && cur.length > 1) subs.push(cur); cur = null; continue; }
      if (!cur) cur = [r[0]]; else if (Math.hypot(cur[cur.length - 1][0] - r[0][0], cur[cur.length - 1][1] - r[0][1]) > 1e-9) { subs.push(cur); cur = [r[0]]; }
      cur.push(r[1]);
    }
    if (cur && cur.length > 1) subs.push(cur);
    const onB = p => Math.min(Math.abs(p[1] - B.n), Math.abs(p[0] - B.e), Math.abs(p[1] - B.s), Math.abs(p[0] - B.w)) < 1e-6;
    subs.forEach(s => {
      if (s.length < 8 || !onB(s[0]) || !onB(s[s.length - 1])) return;   // 太短、或沒有接到邊界的零碎線段不要
      const ts = tOf(s[0]), te = tOf(s[s.length - 1]);
      const cw = [], ccw = [];
      let tgt = ts; while (tgt <= te) tgt += PER;
      corners.forEach(([c, pt]) => { for (const cc of [c, c + PER]) if (cc > te && cc < tgt) cw.push([cc, pt]); });
      cw.sort((a, b) => a[0] - b[0]);
      let tgt2 = ts; while (tgt2 >= te) tgt2 -= PER;
      corners.forEach(([c, pt]) => { for (const cc of [c, c - PER]) if (cc < te && cc > tgt2) ccw.push([cc, pt]); });
      ccw.sort((a, b) => b[0] - a[0]);
      const A = s.concat(cw.map(x => x[1])), Bp = s.concat(ccw.map(x => x[1]));
      out.push(area(A) < 0 ? A : Bp);   // 順時針 = 海在右手邊
    });
  });
  out.islands = islands;
  return out;
}

// 把水域多邊形的片段(方向不一定一致)依端點接成一圈一圈的環
function joinRings(ways) {
  if (ways.length && typeof ways[0] === 'number') ways = [ways];
  const key = p => p[0] + ',' + p[1];
  let ch = ways.map(f => { const a = []; for (let i = 0; i < f.length; i += 2) a.push([f[i], f[i + 1]]); return a; });
  for (let merged = true; merged;) {
    merged = false;
    outer: for (let i = 0; i < ch.length; i++) {
      const a = ch[i]; if (key(a[0]) === key(a[a.length - 1]) && a.length > 3) continue;
      for (let j = 0; j < ch.length; j++) {
        if (i === j) continue; const b = ch[j], ae = key(a[a.length - 1]), as = key(a[0]);
        if (ae === key(b[0])) ch[i] = a.concat(b.slice(1));
        else if (ae === key(b[b.length - 1])) ch[i] = a.concat(b.slice(0, -1).reverse());
        else if (as === key(b[b.length - 1])) ch[i] = b.concat(a.slice(1));
        else if (as === key(b[0])) ch[i] = b.slice().reverse().concat(a.slice(1));
        else continue;
        ch.splice(j, 1); merged = true; break outer;
      }
    }
  }
  return ch;
}

let MAP_SVG = null;
function buildMapSVG() {
  if (MAP_SVG) return MAP_SVG;
  const P = (flat, close) => { let d = ''; for (let i = 0; i < flat.length; i += 2) { const [x, y] = mapProj(flat[i], flat[i + 1]); d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); } return d + (close ? 'Z' : ''); };
  const Pp = pts => pts.map((p, i) => { const [x, y] = mapProj(p[0], p[1]); return (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }).join('') + 'Z';
  // --- 大台北區域層(較粗略):海、水庫、國家公園、河流、高速公路、行政區界 ---
  const rSeaPolys = seaPolygons(REGDATA.coast, REG_B);
  const rSea = rSeaPolys.map(pts => `<path d="${Pp(pts)}" fill="#aadaff"/>`).join('') + rSeaPolys.islands.map(pts => `<path d="${Pp(pts)}" fill="#f2efe9"/>`).join('');
  const rLake = REGDATA.lakes.map(l => `<path d="${joinRings(l.o).map(Pp).join('')}" fill="#aadaff" fill-rule="evenodd"/>`).join('');
  const rPark = REGDATA.parks.map(p => `<path d="${joinRings(p.o).map(Pp).join('')}" fill="#cfe8bb" fill-rule="evenodd" opacity=".9"/>`).join('');
  const rvMaj = REGDATA.rivers.filter(r => r.p.length >= 120).map(r => P(r.p)).join('');
  const rvMin = REGDATA.rivers.filter(r => r.p.length >= 40 && r.p.length < 120).map(r => P(r.p)).join('');
  const rRoad = REGDATA.roads.map(f => P(f)).join('');
  const dBound = REGDATA.dist.map(d => d.w.map(f => P(f)).join('')).join('');
  const rnd = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';
  const twLand = TWDATA.map(c => c.r.map(r => `<path d="${P(r, true)}" fill="#f2efe9" stroke="#b79f7a" stroke-width="1.3" stroke-opacity=".7" stroke-linejoin="round"/>`).join('')).join('');
  const [tx0, ty0] = mapProj(REG_B.w, REG_B.n), [tx1, ty1] = mapProj(REG_B.e, REG_B.s);
  MAP_SVG = `<svg id="mapsvg" width="1024" height="768" style="position:absolute;left:0;top:0"><g id="mg">
    <g id="jp" style="display:none"></g><g id="twall"><g id="tw">${twLand}</g><rect x="${tx0}" y="${ty0}" width="${tx1 - tx0}" height="${ty1 - ty0}" fill="#f2efe9"/>
    <g id="reg">${rSea}${rLake}${rPark}
      <path class="fine" d="${rvMin}" ${rnd} stroke="#aadaff" stroke-width="1.4"/><path d="${rvMaj}" ${rnd} stroke="#aadaff" stroke-width="3.4"/>
      <path class="fine" d="${rRoad}" ${rnd} stroke="#e5a53c" stroke-width="5.5"/><path class="fine" d="${rRoad}" ${rnd} stroke="#ffe39a" stroke-width="3.5"/>
    </g>
    <g id="det" style="display:none"></g>
    <path class="fine" d="${dBound}" ${rnd} stroke="#b79f7a" stroke-width="1.3" stroke-dasharray="7 5" opacity=".75"/>
  </g></g></svg>`;
  return MAP_SVG;
}

// 淡水一帶的細節層、日本層:要用到才畫出來(開地圖、拖曳時不用背這幾十萬字元)
let MAP_DET = null, MAP_JP = null;
const mapPath = (flat, close) => { let d = ''; for (let i = 0; i < flat.length; i += 2) { const [x, y] = mapProj(flat[i], flat[i + 1]); d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); } return d + (close ? 'Z' : ''); };
function detSVG() {
  if (MAP_DET) return MAP_DET;
  const P = mapPath, Pp = pts => pts.map((p, i) => { const [x, y] = mapProj(p[0], p[1]); return (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); }).join('') + 'Z';
  const sea = seaPolygons(MAPDATA.coast, MAP_B).map(pts => `<path d="${Pp(pts)}" fill="#aadaff"/>`).join('');
  const water = MAPDATA.water.map(f => `<path d="${P(f, true)}" fill="#aadaff" stroke="#9bcff2" stroke-width="1"/>`).join('') +
    (MAPDATA.waterRel || []).map(r => `<path d="${[...joinRings(r.o || []), ...joinRings(r.i || [])].map(Pp).join('')}" fill="#aadaff" fill-rule="evenodd" stroke="#9bcff2" stroke-width="1"/>`).join('');
  const green = MAPDATA.green.map(f => `<path d="${P(f, true)}" fill="#c8e6b0"/>`).join('');
  const minor = MAPDATA.roadMinor.map(f => P(f)).join(''), major = MAPDATA.roadMajor.map(f => P(f)).join('');
  const [dx0, dy0] = mapProj(MAP_B.w, MAP_B.n), [dx1, dy1] = mapProj(MAP_B.e, MAP_B.s), rnd = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';
  return MAP_DET = `<rect x="${dx0}" y="${dy0}" width="${dx1 - dx0}" height="${dy1 - dy0}" fill="#f2efe9"/>${sea}${water}${green}
      <path class="fine" d="${minor}" ${rnd} stroke="#d6d0c2" stroke-width="6"/><path class="fine" d="${minor}" ${rnd} stroke="#fff" stroke-width="4"/>
      <path d="${major}" ${rnd} stroke="#e5a53c" stroke-width="9"/><path d="${major}" ${rnd} stroke="#ffe39a" stroke-width="6.5"/>`;
}
function jpSVG() {
  return MAP_JP || (MAP_JP = JPDATA.map(c => c.r.map(r => `<path d="${mapPath(r, true)}" fill="#f2efe9" stroke="#b79f7a" stroke-width="1.3" stroke-opacity=".7" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`).join('')).join(''));
}

// 地圖上的文字標籤(位置為真實經緯度);det=1 的只在放大時出現
const MAP_LABELS = [
  { t: '淡水河', lon: 121.4268, lat: 25.1655, c: '#4f86b8', it: 1, det: 1 },
  { t: '台灣海峽', lon: 121.45, lat: 25.29, c: '#4f86b8', it: 1 },
  { t: '太平洋', lon: 121.95, lat: 25.26, c: '#4f86b8', it: 1 }
];

// 日本地圖上的文字(海、島、地方)
const JP_REGIONS = [{ t: '北海道', lon: 142.9, lat: 43.6 }, { t: '本州', lon: 138.3, lat: 37.6 }, { t: '四國', lon: 133.4, lat: 33.7 }, { t: '九州', lon: 131.0, lat: 32.8 }, { t: '沖繩', lon: 127.9, lat: 26.5 }];
const JP_LABELS = [
  { t: '太平洋', lon: 144.5, lat: 35.0, c: '#4f86b8', it: 1 }, { t: '日本海', lon: 134.5, lat: 40.5, c: '#4f86b8', it: 1 },
  { t: '東海', lon: 124.5, lat: 29.5, c: '#4f86b8', it: 1 }, { t: '鄂霍次克海', lon: 145.5, lat: 45.0, c: '#4f86b8', it: 1 }
];

/** 地圖畫面。o 沒給就是一般看地圖;旅行去!(trip.js)用來選站:
 * @param {{lv?:(loc)=>0|1|2, order?:Object<string,number>, note?:(loc)=>string, act?:(loc)=>[string,Function]|null, back?:Function, title?:string, foot?:HTMLElement, home?:string}} [o]
 * lv 0 錢不夠(變淡)、1 剛剛好、2 還有錢買東西(發亮);order 景點 → 第幾站;note 介紹卡多一行;act 介紹卡的主要按鈕;foot 放在最下面的一條;home 一開始要看哪一個景點 */
function map(o) {
  buildMapSVG();
  const sc = screen('', `<div id="mapv" style="position:absolute;inset:0;background:#aadaff;overflow:hidden;touch-action:none">${MAP_SVG}<div id="pins"></div></div>
    <div class="say" style="right:20px;top:14px;font-size:26px;padding:2px 22px;z-index:6">${iconLabel('🗺️ ' + (o && o.title || (MAPC === 'jp' ? '日本地圖' : '台灣地圖')))}</div>
    <div style="position:absolute;left:12px;bottom:6px;font-size:13px;color:#777;z-index:6;background:rgba(255,255,255,.7);padding:0 6px;border-radius:6px">© OpenStreetMap contributors</div>`);
  const mv = sc.querySelector('#mapv'), g = sc.querySelector('#mg'), pinsEl = sc.querySelector('#pins');
  const JP = MAPC === 'jp'; mv.dataset.c = MAPC;
  // 釘子:找出下一個該去的景點(離最近一次通關的地方最近的未通關景點;一個都還沒通關就從第一個開始)
  const mine = LOCS.map((l, i) => [l, i]).filter(([l]) => l.country === MAPC);
  const lastId = [...S.stamps].reverse().find(id => mine.some(([l]) => l.id === id)), lastL = lastId && LOCS.find(l => l.id === lastId);
  const undone = mine.filter(([l]) => !S.stamps.includes(l.id));
  const nextI = undone.length ? (lastL ? undone.reduce((b, c) => Math.hypot(c[0].lon - lastL.lon, c[0].lat - lastL.lat) < Math.hypot(b[0].lon - lastL.lon, b[0].lat - lastL.lat) ? c : b) : undone[0])[1] : -1;
  const PTR = '<i class="ring"></i><i class="arrow">👇</i>';
  const items = [];
  mine.forEach(([l, i]) => {
    const [bx, by] = mapProj(l.lon, l.lat), done = S.stamps.includes(l.id);
    const el = document.createElement('div'); el.className = 'pin' + (done ? ' done' : '') + (i === nextI ? ' pulse' : '');
    el.innerHTML = `<div class="pinbody"><svg width="46" height="58" viewBox="0 0 46 58"><path d="M23 56 C23 56 4 34 4 22 A19 19 0 1 1 42 22 C42 34 23 56 23 56Z" fill="${done ? '#43a047' : '#ea4335'}" stroke="#fff" stroke-width="3"/><circle cx="23" cy="22" r="14" fill="#fff"/></svg><span>${locIcon(l, 30)}</span>${done ? '<b class="ck">✓</b>' : ''}</div><div class="pinlabel">${zh(l.n)}</div>${i === nextI && !o ? PTR : ''}`;
    if (o) { el.classList.remove('pulse'); if (o.lv) el.classList.add('lv' + o.lv(l)); if (o.order && o.order[l.id]) el.querySelector('.pinbody').insertAdjacentHTML('beforeend', `<b class="pno">${o.order[l.id]}</b>`); }
    el.onclick = () => { if (moved < 8) select(i); };
    pinsEl.appendChild(el); items.push({ el, bx, by, i });
  });
  // 文字標籤:hw/hh 是文字大約佔的半寬半高,用來避開釘子
  const addLabel = (t, lon, lat, cls, fs, st) => {
    const [bx, by] = mapProj(lon, lat), el = document.createElement('div'); el.className = 'maplabel ' + cls;
    Object.assign(el.style, st || {}); if (fs) el.style.fontSize = fs + 'px'; el.innerHTML = zh(t); pinsEl.appendChild(el);
    const f = fs || (cls.includes('ctyl') ? 20 : cls.includes('distl') ? 17 : 22);
    items.push({ el, bx, by, label: 1, hw: t.length * (f + 4) * .8, hh: f * 1.1 });
  };
  (JP ? JP_LABELS : MAP_LABELS).forEach(l => addLabel(l.t, l.lon, l.lat, l.det ? 'detl' : '', 0, { color: l.c, fontStyle: l.it ? 'italic' : '' }));
  (JP ? JPDATA : TWDATA).forEach(c => addLabel(c.n, c.c[0], c.c[1], JP ? 'distl' : 'ctyl', 0, { color: '#7a6a4a' }));
  if (JP) JP_REGIONS.forEach(r => addLabel(r.t, r.lon, r.lat, 'ctyl', 26, { color: '#6a5a3a', fontWeight: '700' }));
  if (!JP) REGDATA.dist.forEach(d => addLabel(d.n, d.c[0], d.c[1], 'distl', 0, { color: d.t === 1 ? '#7a6a4a' : '#9a8f78', fontWeight: d.t === 1 ? '700' : '500' }));

  sc.querySelector('#jp').style.display = JP ? '' : 'none'; sc.querySelector('#twall').style.display = JP ? 'none' : '';
  if (JP) sc.querySelector('#jp').innerHTML = jpSVG();
  const KMIN = JP ? .0012 : .008, CR = 56;   // CR:兩個釘子在螢幕上近於這個距離(px)就合併成一個圓點
  let k = 1.4, tx = 512, ty = 384, moved = 0, selected = -1, lastK = 0, detOn = 0, busyT = 0;
  const pins = items.filter(x => !x.label), pinOf = i => pins.find(p => p.i === i);
  const BB = JP ? JP_B : TW_B, [LX0, LY1] = mapProj(BB.w, BB.s), [LX1, LY0] = mapProj(BB.e, BB.n);
  const det = sc.querySelector('#det');
  // 要放大到多少,這個釘子才會自己一個(不跟別人合併)
  const aloneK = i => { const me = pinOf(i); let d = 1e9; pins.forEach(p => { if (p !== me) d = Math.min(d, Math.hypot(p.bx - me.bx, p.by - me.by)); }); return Math.min(9, CR * 1.1 / Math.max(d, 1e-6)); };
  function clampView() {
    k = Math.max(KMIN, Math.min(9, k));
    const cx = (512 - tx) / k, cy = (384 - ty) / k;
    const ccx = Math.max(LX0, Math.min(LX1, cx)), ccy = Math.max(LY0, Math.min(LY1, cy));
    tx = 512 - ccx * k; ty = 384 - ccy * k;
  }
  // 縮放程度改變時,重排釘子、合併相近的釘子、讓文字避開釘子(拖曳平移時不用做)
  let clusters = new Map();   // 圓點沿用(成員一樣就不重建),位置只用 transform 移動,不觸發版面重算
  const put2 = (el, x, y, c) => { el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)` + (c ? ' translate(-50%,-50%)' : ''); };
  function relayout() {
    items.forEach(it => put2(it.el, k * it.bx, k * it.by, it.label));
    const gr = [];
    pins.forEach(p => {
      const x = k * p.bx, y = k * p.by, h = gr.find(q => Math.hypot(q.sx / q.m.length - x, q.sy / q.m.length - y) < CR);
      if (h) { h.m.push(p); h.sx += x; h.sy += y; } else gr.push({ m: [p], sx: x, sy: y });
    });
    const boxes = [], keep = new Map();
    gr.forEach(q => {
      const n = q.m.length, x = q.sx / n, y = q.sy / n, hide = n > 1;
      q.m.forEach(p => { if (p.hid !== hide) { p.hid = hide; p.el.style.display = hide ? 'none' : ''; } });
      if (!hide) { boxes.push([x - 24, y - 68, x + 38, y]); return; }
      const key = q.m.map(p => p.i).join(','); let c = clusters.get(key);
      if (!c) {
        const nx = !o && q.m.some(p => p.i === nextI), alld = q.m.every(p => S.stamps.includes(LOCS[p.i].id));
        const el = document.createElement('div'); el.className = 'pin cluster' + (alld ? ' done' : '') + (nx ? ' pulse' : '');
        el.innerHTML = `<div class="cdot">${n}</div>${nx ? PTR : ''}`; el.onclick = () => { if (moved < 8) expand(q); };
        pinsEl.appendChild(el); c = { el };
      }
      c.q = q; put2(c.el, x, y); keep.set(key, c); boxes.push([x - 26, y - 26, x + 26, y + 26]);
    });
    clusters.forEach((c, key) => { if (!keep.has(key)) c.el.remove(); }); clusters = keep;
    const shown = [];   // 文字也要避開已經顯示的其他文字(同一層的字才會同時出現)
    items.forEach(it => {
      if (!it.label) return; const x = k * it.bx, y = k * it.by, lay = it.el.className.includes('distl') ? 'd' : it.el.className.includes('ctyl') ? 'c' : 'w';
      const hide = boxes.some(b => x + it.hw > b[0] - 4 && x - it.hw < b[2] + 4 && y + it.hh > b[1] - 4 && y - it.hh < b[3] + 4) ||
        shown.some(s => s.lay === lay && x + it.hw > s.x - s.hw && x - it.hw < s.x + s.hw && y + it.hh > s.y - s.hh && y - it.hh < s.y + s.hh);
      if (!hide) shown.push({ x, y, hw: it.hw, hh: it.hh, lay });
      if (it.lh !== hide) { it.lh = hide; it.el.classList.toggle('lhide', hide); }
    });
  }
  function apply() {
    clampView();
    g.setAttribute('transform', `translate(${tx} ${ty}) scale(${k})`);
    pinsEl.style.transform = `translate(${tx}px,${ty}px)`;
    if (k !== lastK) { lastK = k; relayout(); }
    const wantDet = !JP && k > .5; if (wantDet && !detOn) { det.innerHTML = detSVG(); detOn = 1; }
    det.style.display = wantDet ? '' : 'none';                                   // 淡水一帶的細節,放大才出現(第一次要用才畫)
    const z = JP ? (k < .005 ? 'country' : k < .04 ? 'far' : 'mid') : (k < .05 ? 'country' : k < .22 ? 'far' : k < .7 ? 'mid' : 'near');   // 依縮放程度決定顯示哪一層文字
    if (mv.dataset.z !== z) mv.dataset.z = z;
    mv.classList.add('busy'); clearTimeout(busyT); busyT = setTimeout(() => mv.classList.remove('busy'), 200);   // 拖曳、縮放當中先不畫細小的道路,停下來才補上
  }
  function zoomAt(px, py, f) { const k2 = Math.max(KMIN, Math.min(9, k * f)); tx = px - (px - tx) * (k2 / k); ty = py - (py - ty) * (k2 / k); k = k2; apply(); }
  function animateTo(nx, ny, nk) {
    const sx = tx, sy = ty, sk = k, t0 = performance.now();
    const step = now => { const u = Math.min(1, (now - t0) / 400), e = 1 - Math.pow(1 - u, 3); k = sk + (nk - sk) * e; tx = sx + (nx - sx) * e; ty = sy + (ny - sy) * e; apply(); if (u < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  // 點圓點:放大到那一區,放大到剛好把它們拆開
  function expand(q) {
    let D = 1; q.m.forEach(a => q.m.forEach(b => { D = Math.max(D, k * Math.hypot(a.bx - b.bx, a.by - b.by)); }));
    const nk = Math.min(9, k * Math.min(10, Math.max(1.6, 300 / D))), mx = q.m.reduce((s, p) => s + p.bx, 0) / q.m.length, my = q.m.reduce((s, p) => s + p.by, 0) / q.m.length;
    SND.pop(); animateTo(512 - nk * mx, 384 - nk * my, nk);
  }
  // 一開始的視角:孩子下一個該去的景點(都去過了就是最近去的那一個)附近,而且那個釘子要看得到、不被合併
  const focus = o && o.home && pinOf(LOCS.findIndex(l => l.id === o.home)) ? LOCS.findIndex(l => l.id === o.home) : nextI >= 0 ? nextI : LOCS.findIndex(l => l.id === lastId);
  if (focus >= 0 && pinOf(focus)) {
    const f = pinOf(focus); k = Math.max(KMIN, Math.min(7, Math.max(JP ? .03 : .25, aloneK(focus))));
    tx = 512 - k * f.bx; ty = 400 - k * f.by;
  } else {   // 一個景點也沒有:整個國家都看得到
    const minx = Math.min(...pins.map(p => p.bx)), maxx = Math.max(...pins.map(p => p.bx)), miny = Math.min(...pins.map(p => p.by)), maxy = Math.max(...pins.map(p => p.by));
    k = Math.max(KMIN, Math.min(3, Math.min(780 / (maxx - minx + 1), 520 / (maxy - miny + 1)))); tx = 512 - k * (minx + maxx) / 2; ty = 350 - k * (miny + maxy) / 2;
  }
  apply();

  // 拖曳與雙指縮放
  const ptrs = new Map(), toStage = e => { const r = stage.getBoundingClientRect(); return [(e.clientX - r.left) / SC, (e.clientY - r.top) / SC]; };
  mv.addEventListener('pointerdown', e => { ptrs.set(e.pointerId, toStage(e)); moved = 0; });
  const onMove = e => {
    if (!ptrs.has(e.pointerId)) return; const p = toStage(e), q = ptrs.get(e.pointerId);
    if (ptrs.size === 1) { tx += p[0] - q[0]; ty += p[1] - q[1]; moved += Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]); ptrs.set(e.pointerId, p); apply(); }
    else if (ptrs.size === 2) {
      const other = [...ptrs.entries()].find(([id]) => id !== e.pointerId)[1];
      const d0 = Math.hypot(q[0] - other[0], q[1] - other[1]) || 1, d1 = Math.hypot(p[0] - other[0], p[1] - other[1]) || 1;
      moved += 20; ptrs.set(e.pointerId, p); zoomAt((p[0] + other[0]) / 2, (p[1] + other[1]) / 2, d1 / d0);
    }
  };
  const onUp = e => { ptrs.delete(e.pointerId); };
  addEventListener('pointermove', onMove); addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp);
  mv.addEventListener('touchmove', e => e.preventDefault(), { passive: false });   // iPad:雙指時不要變成整頁縮放或捲動
  mv.addEventListener('wheel', e => { e.preventDefault(); const [px, py] = toStage(e); zoomAt(px, py, Math.exp(-e.deltaY * .0015)); }, { passive: false });
  mv.addEventListener('click', e => { if (moved < 8 && !e.target.closest('.pin')) closeCard(); });
  cleanup = () => { removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onUp); clearTimeout(busyT); };

  // 按鈕
  if (o && o.back) put(sc, btn('↩ 返回', 840, 90, o.back, 'go')).style.zIndex = 6; else put(sc, btn('🏠 回家', 840, 90, () => home(), 'go')).style.zIndex = 6;
  if (!o) put(sc, btn('🧑‍🤝‍🧑 朋友', 840, 166, friendList, 'ok')).style.zIndex = 6;
  if (o && o.foot) { o.foot.classList.add('mfoot'); sc.appendChild(o.foot); }
  put(sc, btn(JP ? '🏝️ 台灣' : '🗾 日本', 840, 242, () => { MAPC = JP ? 'tw' : 'jp'; SND.pop(); o ? mapPick(o) : map(); }, '')).style.zIndex = 6;
  const zp = put(sc, btn('＋', 940, 560, () => zoomAt(512, 384, 1.5), '', 64)); zp.style.zIndex = 6; zp.style.padding = '0'; zp.style.fontSize = '36px';
  const zm = put(sc, btn('－', 940, 640, () => zoomAt(512, 384, 1 / 1.5), '', 64)); zm.style.zIndex = 6; zm.style.padding = '0'; zm.style.fontSize = '36px';

  // 介紹卡只放一句重點(完整介紹很長,按「完整介紹」才看);第一句是「歡迎來到…」的開頭,所以取第二句
  const blurbShort = l => { const p = (l.blurb || '').split('。').filter(Boolean), t = (p.length > 1 ? p[1] : p[0] || '') + '。'; return t.length > 56 ? t.slice(0, 54) + '…' : t; };
  // 點景點:放大到該處並顯示介紹卡
  let card = null;
  function closeCard() { if (card) { card.remove(); card = null; } selected = -1; items.forEach(x => x.el.classList.remove('sel')); }
  function select(i) {
    closeCard(); selected = i; const l = LOCS[i], it = pinOf(i); it.el.classList.add('sel');
    SND.pop(); say(l.n + ',' + l.blurb, 'guide');
    const nk = Math.max(k, 1.2, aloneK(i));
    animateTo(512 - nk * it.bx, 300 - nk * it.by, nk);
    const done = S.stamps.includes(l.id);
    card = document.createElement('div'); card.className = 'say mcard';
    // 左右分欄:左邊只放文字、右邊只放按鈕,不會互相壓到;卡片從下往上長
    card.style.cssText = 'left:132px;top:auto;bottom:14px;width:760px;box-sizing:border-box;z-index:7;padding:10px 18px 14px 28px;display:flex;align-items:center;gap:16px';
    card.innerHTML = `<div style="flex:1;min-width:0"><div style="font-size:34px"><b>${zh(l.n)}</b> ${done ? '✅' : ''}</div><div style="font-size:${o && o.note ? 20 : 24}px">${zh(blurbShort(l))}</div>${o && o.note ? `<div class="mnote">${zh(o.note(l))}</div>` : ''}${rateTxt(l.id) ? `<div class="mnote">${zh(rateTxt(l.id))}</div>` : ''}</div><div class="mcb" style="flex:none;display:flex;flex-direction:column;gap:14px"></div>`;
    const A = o ? o.act && o.act(l) : ['▶ 出發', () => runLevel(l)], go = A ? btn(A[0], 0, 0, () => A[1](l), 'go') : null;
    const more = btn('📖 完整介紹', 0, 0, () => { overlay(l.n, `<div style="font-size:26px;line-height:1.8">${zh(l.blurb)}</div>`, () => { }, '關閉'); say(l.blurb, 'guide'); }, ''); more.style.fontSize = '20px';
    [go, more].filter(Boolean).forEach(b => { b.style.position = 'static'; card.querySelector('.mcb').appendChild(b); }); sc.appendChild(card);
  }
}
const mapPick = map;      // 選站用:map 之後會被別的檔換掉(adv2.js、trip.js),這個一直是原本的地圖畫面
