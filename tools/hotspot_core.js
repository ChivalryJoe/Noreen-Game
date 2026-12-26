'use strict';
/* 熱點標註的純函式(tools/hotspot.html 用,node 也能測)。
   座標是 0~1 的比例:x 對圖寬、y 對圖高;圓的半徑 r 對圖寬。
   { id, name, kind: 'clue'|'noise'|'part', note, type: 'rect' x y w h | 'circle' x y r | 'poly' pts:[[x,y]…] } */
const HS = (() => {
  const VERSION = 1, KINDS = { clue: '線索', noise: '干擾', part: '零件' }, VW = 1024, VH = 768, ZOOM = 3, MIN = 44;
  // 換成圖片像素的多邊形(圓切成 48 邊)
  function outline(s, W, H) {
    if (s.type === 'rect') return [[s.x, s.y], [s.x + s.w, s.y], [s.x + s.w, s.y + s.h], [s.x, s.y + s.h]].map(([x, y]) => [x * W, y * H]);
    if (s.type === 'circle') return Array.from({ length: 48 }, (_, i) => [s.x * W + s.r * W * Math.cos(i / 48 * 2 * Math.PI), s.y * H + s.r * W * Math.sin(i / 48 * 2 * Math.PI)]);
    return s.pts.map(([x, y]) => [x * W, y * H]);
  }
  function inPoly(x, y, P) {
    let c = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c;
    return c;
  }
  const hit = (s, x, y, W, H) => s.type === 'circle' ? Math.hypot((x - s.x) * W, (y - s.y) * H) <= s.r * W : inPoly(x * W, y * H, outline(s, W, H));
  // 點到哪一個:疊在一起時後畫的在上面
  const pick = (spots, x, y, W, H) => { for (let i = spots.length - 1; i >= 0; i--) if (hit(spots[i], x, y, W, H)) return i; return -1; };
  const side = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
  const cross = (a, b, c, d) => side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
  // 兩塊有沒有疊到(只是邊貼著不算)
  function overlap(a, b, W, H) {
    if (a.type === 'circle' && b.type === 'circle') return Math.hypot((a.x - b.x) * W, (a.y - b.y) * H) < (a.r + b.r) * W - 1e-6;
    const P = outline(a, W, H), Q = outline(b, W, H), mid = R => R.reduce((s, p) => [s[0] + p[0] / R.length, s[1] + p[1] / R.length], [0, 0]);
    if (P.some((p, i) => Q.some((q, j) => cross(p, P[(i + 1) % P.length], q, Q[(j + 1) % Q.length])))) return true;
    // 邊沒有交叉:看有沒有一塊包在另一塊裡(頂點往中心縮一點,貼邊的不算)
    const inside = (R, T) => { const m = mid(R); return R.concat([m]).some(([x, y]) => inPoly(x + (m[0] - x) * 1e-3, y + (m[1] - y) * 1e-3, T)); };
    return inside(P, Q) || inside(Q, P);
  }
  // 最窄的地方在遊戲畫面上幾 px(1024×768 放滿整張圖,再放大 3 倍)
  function touchSize(s, W, H) {
    const k = Math.min(VW / W, VH / H) * ZOOM;
    if (s.type === 'circle') return 2 * s.r * W * k;
    const P = outline(s, W, H); let best = Infinity;
    P.forEach((a, i) => { const b = P[(i + 1) % P.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!len) return; const d = P.map(p => ((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) / len); best = Math.min(best, Math.max(...d) - Math.min(...d)); });      // shortcut: 凹的多邊形只量整體寬度,細長的分支量不到
    return best === Infinity ? 0 : best * k;
  }
  const outside = (s, W, H) => outline(s, W, H).some(([x, y]) => x < -.5 || y < -.5 || x > W + .5 || y > H + .5);
  function check(spots, W, H) {
    const out = [], nm = (s, i) => s.id || `第 ${i + 1} 個`;
    spots.forEach((s, i) => {
      if (!s.id) out.push(`${nm(s, i)}:沒有 id`); else if (spots.findIndex(t => t.id === s.id) < i) out.push(`id 重複:${s.id}`);
      const px = touchSize(s, W, H); if (px < MIN - 1e-6) out.push(`${nm(s, i)}:太小,放大 3 倍也只有 ${Math.round(px)}px(要 ${MIN})`);
      if (outside(s, W, H)) out.push(`${nm(s, i)}:超出圖`);
      spots.slice(i + 1).forEach((t, j) => { if (overlap(s, t, W, H)) out.push(`區域重疊:${nm(s, i)} 和 ${nm(t, i + 1 + j)}`); });
    });
    return out;
  }
  const r4 = v => Math.round(v * 1e4) / 1e4;
  const pack = (image, spots) => JSON.stringify({ version: VERSION, image, spots }, (k, v) => typeof v === 'number' ? r4(v) : v, 1);
  // 讀匯入的檔:格式不對就丟錯誤
  function unpack(text) {
    const d = JSON.parse(text), num = Number.isFinite;
    if (!d || d.version !== VERSION) throw new Error('版本不對:要 version ' + VERSION);
    const im = d.image || {}; if (!num(im.w) || !num(im.h) || im.w <= 0 || im.h <= 0) throw new Error('image 要有 w、h');
    const ok = s => s && typeof s.id === 'string' && s.kind in KINDS && (s.type === 'rect' ? [s.x, s.y, s.w, s.h].every(num) : s.type === 'circle' ? [s.x, s.y, s.r].every(num) : s.type === 'poly' && Array.isArray(s.pts) && s.pts.length >= 3 && s.pts.every(p => Array.isArray(p) && num(p[0]) && num(p[1])));
    if (!Array.isArray(d.spots) || !d.spots.every(ok)) throw new Error('spots 裡有格式不對的項目');
    return d;
  }
  return { VERSION, KINDS, outline, hit, pick, overlap, touchSize, outside, check, pack, unpack };
})();
if (typeof module !== 'undefined') module.exports = HS;
