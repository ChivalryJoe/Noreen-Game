'use strict';
/* ===== 選關地圖:像 Google 地圖,景點在真實位置上,可拖曳、縮放(離線可用)
   地圖資料 © OpenStreetMap contributors (ODbL),見 mapdata.js ===== */
const MAP_O = { lon: 121.435, lat: 25.170 }, MAP_Z0 = 14, MAP_W = 256 * Math.pow(2, MAP_Z0);
const MAP_B = { w: 121.395, e: 121.475, s: 25.135, n: 25.205 };   // 資料範圍
const mercX = lon => (lon + 180) / 360;
const mercY = lat => { const s = Math.sin(lat * Math.PI / 180); return .5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI); };
const mapProj = (lon, lat) => [(mercX(lon) - mercX(MAP_O.lon)) * MAP_W, (mercY(lat) - mercY(MAP_O.lat)) * MAP_W];

// 把海岸線接起來,裁到資料範圍內,補成「海」的多邊形(海在海岸線前進方向的右手邊)
function seaPolygons(coast, B) {
  const key = p => p[0] + ',' + p[1];
  let chains = coast.map(f => { const a = []; for (let i = 0; i < f.length; i += 2) a.push([f[i], f[i + 1]]); return a; });
  for (let merged = true; merged;) {
    merged = false;
    outer: for (let i = 0; i < chains.length; i++) for (let j = 0; j < chains.length; j++) {
      if (i === j) continue; const a = chains[i], b = chains[j];
      if (key(a[a.length - 1]) === key(b[0])) { chains[i] = a.concat(b.slice(1)); chains.splice(j, 1); merged = true; break outer; }
    }
  }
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
    subs.forEach(s => {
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
  const sea = seaPolygons(MAPDATA.coast, MAP_B).map(pts => `<path d="${Pp(pts)}" fill="#aadaff"/>`).join('');
  const water = MAPDATA.water.map(f => `<path d="${P(f, true)}" fill="#aadaff" stroke="#9bcff2" stroke-width="1"/>`).join('') +
    (MAPDATA.waterRel || []).map(r => {
      const rings = joinRings(r.o || []).concat(joinRings(r.i || []));
      const d = rings.map(pts => Pp(pts)).join('');
      return `<path d="${d}" fill="#aadaff" fill-rule="evenodd" stroke="#9bcff2" stroke-width="1"/>`;
    }).join('');
  const green = MAPDATA.green.map(f => `<path d="${P(f, true)}" fill="#c8e6b0"/>`).join('');
  const minor = MAPDATA.roadMinor.map(f => P(f)).join('');
  const major = MAPDATA.roadMajor.map(f => P(f)).join('');
  MAP_SVG = `<svg id="mapsvg" width="1024" height="768" style="position:absolute;left:0;top:0"><g id="mg">${sea}${water}${green}
    <path d="${minor}" fill="none" stroke="#d6d0c2" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${minor}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${major}" fill="none" stroke="#e5a53c" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${major}" fill="none" stroke="#ffe39a" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
  </g></svg>`;
  return MAP_SVG;
}

// 地圖上的文字標籤(位置為真實經緯度)
const MAP_LABELS = [
  { t: '淡水河', lon: 121.4268, lat: 25.1655, c: '#4f86b8', it: 1 },
  { t: '台灣海峽', lon: 121.4040, lat: 25.1950, c: '#4f86b8', it: 1 },
  { t: '淡水區', lon: 121.4520, lat: 25.1750, c: '#8a8578' },
  { t: '八里區', lon: 121.4080, lat: 25.1560, c: '#8a8578' }
];

function map() {
  buildMapSVG();
  const sc = screen('', `<div id="mapv" style="position:absolute;inset:0;background:#f2efe9;overflow:hidden;touch-action:none">${MAP_SVG}<div id="pins"></div></div>
    <div class="say" style="right:20px;top:14px;font-size:26px;padding:2px 22px;z-index:6">🗺️ ${zh('淡水河地圖')}</div>
    <div style="position:absolute;left:12px;bottom:6px;font-size:13px;color:#777;z-index:6;background:rgba(255,255,255,.7);padding:0 6px;border-radius:6px">© OpenStreetMap contributors</div>`);
  const mv = sc.querySelector('#mapv'), g = sc.querySelector('#mg'), pinsEl = sc.querySelector('#pins');
  // 釘子與標籤
  const items = [];
  LOCS.forEach((l, i) => {
    const [bx, by] = mapProj(l.lon, l.lat), done = S.stamps.includes(l.id);
    const el = document.createElement('div'); el.className = 'pin' + (done ? ' done' : '');
    el.innerHTML = `<div class="pinbody"><svg width="46" height="58" viewBox="0 0 46 58"><path d="M23 56 C23 56 4 34 4 22 A19 19 0 1 1 42 22 C42 34 23 56 23 56Z" fill="${done ? '#43a047' : '#ea4335'}" stroke="#fff" stroke-width="3"/><circle cx="23" cy="22" r="14" fill="#fff"/></svg><span>${l.e}</span>${done ? '<b class="ck">✓</b>' : ''}</div><div class="pinlabel">${zh(l.n)}</div>`;
    el.onclick = () => { if (moved < 8) select(i); };
    pinsEl.appendChild(el); items.push({ el, bx, by, i });
  });
  MAP_LABELS.forEach(l => {
    const [bx, by] = mapProj(l.lon, l.lat), el = document.createElement('div'); el.className = 'maplabel';
    el.style.color = l.c; if (l.it) el.style.fontStyle = 'italic'; el.innerHTML = zh(l.t); pinsEl.appendChild(el); items.push({ el, bx, by, label: 1 });
  });
  // 下一個建議去的地方:閃一閃
  const nextI = LOCS.findIndex(l => !S.stamps.includes(l.id));
  if (nextI >= 0) items.find(x => x.i === nextI).el.classList.add('pulse');

  let k = 1.4, tx = 512, ty = 384, moved = 0, selected = -1;
  const pb = items.filter(x => !x.label).map(x => [x.bx, x.by]);
  const minx = Math.min(...pb.map(p => p[0])), maxx = Math.max(...pb.map(p => p[0])), miny = Math.min(...pb.map(p => p[1])), maxy = Math.max(...pb.map(p => p[1]));
  k = Math.max(.8, Math.min(3, Math.min(700 / (maxx - minx + 1), 400 / (maxy - miny + 1))));
  tx = 512 - k * (minx + maxx) / 2; ty = 330 - k * (miny + maxy) / 2;
  const [LX0, LY1] = mapProj(MAP_B.w, MAP_B.s), [LX1, LY0] = mapProj(MAP_B.e, MAP_B.n);
  function clampView() {
    k = Math.max(.6, Math.min(9, k));
    const cx = (512 - tx) / k, cy = (384 - ty) / k;
    const ccx = Math.max(LX0, Math.min(LX1, cx)), ccy = Math.max(LY0, Math.min(LY1, cy));
    tx = 512 - ccx * k; ty = 384 - ccy * k;
  }
  function apply() {
    clampView();
    g.setAttribute('transform', `translate(${tx} ${ty}) scale(${k})`);
    items.forEach(it => { it.el.style.left = (tx + k * it.bx) + 'px'; it.el.style.top = (ty + k * it.by) + 'px'; });
  }
  function zoomAt(px, py, f) { const k2 = Math.max(.6, Math.min(9, k * f)); tx = px - (px - tx) * (k2 / k); ty = py - (py - ty) * (k2 / k); k = k2; apply(); }
  function animateTo(nx, ny, nk) {
    const sx = tx, sy = ty, sk = k, t0 = performance.now();
    const step = now => { const u = Math.min(1, (now - t0) / 400), e = 1 - Math.pow(1 - u, 3); k = sk + (nk - sk) * e; tx = sx + (nx - sx) * e; ty = sy + (ny - sy) * e; apply(); if (u < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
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
  mv.addEventListener('wheel', e => { e.preventDefault(); const [px, py] = toStage(e); zoomAt(px, py, Math.exp(-e.deltaY * .0015)); }, { passive: false });
  mv.addEventListener('click', e => { if (moved < 8 && !e.target.closest('.pin')) closeCard(); });
  cleanup = () => { removeEventListener('pointermove', onMove); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onUp); };

  // 按鈕
  put(sc, btn('🏠 回家', 840, 90, () => home(), 'go')).style.zIndex = 6;
  const zp = put(sc, btn('＋', 940, 560, () => zoomAt(512, 384, 1.5), '', 64)); zp.style.zIndex = 6; zp.style.padding = '0'; zp.style.fontSize = '36px';
  const zm = put(sc, btn('－', 940, 640, () => zoomAt(512, 384, 1 / 1.5), '', 64)); zm.style.zIndex = 6; zm.style.padding = '0'; zm.style.fontSize = '36px';

  // 點景點:放大到該處並顯示介紹卡
  let card = null;
  function closeCard() { if (card) { card.remove(); card = null; } selected = -1; items.forEach(x => x.el.classList.remove('sel')); }
  function select(i) {
    closeCard(); selected = i; const l = LOCS[i], it = items.find(x => x.i === i); it.el.classList.add('sel');
    SND.pop(); say(l.n + ',' + l.blurb, 'guide');
    animateTo(512 - Math.max(k, 2.2) * it.bx, 300 - Math.max(k, 2.2) * it.by, Math.max(k, 2.2));
    const done = S.stamps.includes(l.id), p = S.prog[l.id] || 0;
    card = document.createElement('div'); card.className = 'say mcard';
    card.style.cssText = 'left:132px;top:560px;width:760px;box-sizing:border-box;z-index:7;padding:8px 28px 14px';
    card.innerHTML = `<div style="font-size:36px"><b>${zh(l.n)}</b> ${done ? '✅' : ''}</div><div style="font-size:26px">${zh(l.blurb)}</div>`;
    const go = btn('▶ 出發', 0, 0, () => { runLevel(l); }, 'go'); go.style.position = 'absolute'; go.style.left = 'auto'; go.style.right = '24px'; go.style.top = '20px';
    card.appendChild(go); sc.appendChild(card);
  }
}
