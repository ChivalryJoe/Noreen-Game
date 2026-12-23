'use strict';
/* 通用去背(專案裡唯一的一份):闖關篇上傳工具(eel_adventure/tools/upload.js)和指令列(tools/cutout.mjs,在無頭 Chrome 裡跑)共用。
   Cutout.cut(imageData, W, H, opt)   從邊框往內把背景挖空,邊緣去白邊、挖掉被圍住的背景小洞;回傳 'alpha'(本來就透明)| 'white' | 'color'
     opt.soft:半透明的東西(泡泡):白底時物件裡面也依「跟白色差多少」變半透明
     opt.eyes:保護眼白(薄外框裡的圓形、黑眼珠裡的反光、牙齒不挖),另外多挖細長的小空隙(觸手之間)
     opt.holes:被圍住、夠大(全圖 0.2% 以上)、大半是純白的洞一律挖掉(把手內側不是深色描邊時用)
     opt.tight:白底的門檻收緊(亮度 232 以上才算背景),淺色物件的淡描邊才不會被當成背景漏進去;指令列預設開
   Cutout.parts(imageData, W, H, minArea)   彼此不相連的物件外框 [{x0,y0,x1,y1,n}](被別塊包住的小塊併進外面那塊) */
(function (G) {
  function cut(d, W, H, opt = {}) {      // 從邊框往內把「和背景同色」的地方挖空,邊緣那一圈再把混到的背景色變透明(不會有白邊)
    const p = d.data, n = W * H, border = [];
    for (let x = 0; x < W; x++) border.push(x, (H - 1) * W + x);
    for (let y = 1; y < H - 1; y++) border.push(y * W, y * W + W - 1);
    if (border.filter(i => p[i * 4 + 3] < 128).length > border.length / 2) return 'alpha';      // 本來就是透明背景
    const med = [0, 1, 2].map(ch => { const v = border.map(i => p[i * 4 + ch]).sort((a, b) => a - b); return v[v.length >> 1]; });
    const light = Math.min(...med) >= 175 && Math.max(...med) - Math.min(...med) <= 24;      // 白底或灰白格子底(假透明格子的灰常是 #ccc 或 #c0c0c0,JPEG 還會再暗一點)
    const LO = opt.tight ? 232 : 175, SPR = opt.tight ? 20 : 28;      // tight:純白底上的淺色物件(泡沫、白馬桶),淡色描邊才擋得住
    const isBg = i => {
      const r = p[i * 4], g = p[i * 4 + 1], b = p[i * 4 + 2];
      if (p[i * 4 + 3] < 128) return true;
      return light ? Math.min(r, g, b) >= LO && Math.max(r, g, b) - Math.min(r, g, b) <= SPR : (r - med[0]) ** 2 + (g - med[1]) ** 2 + (b - med[2]) ** 2 <= 2304;
    };
    const bg = new Uint8Array(n), st = new Int32Array(n); let sp = 0;
    for (const i of border) if (!bg[i] && isBg(i)) { bg[i] = 1; st[sp++] = i; }
    while (sp) {
      const i = st[--sp], x = i % W;
      if (x > 0 && !bg[i - 1] && isBg(i - 1)) { bg[i - 1] = 1; st[sp++] = i - 1; }
      if (x < W - 1 && !bg[i + 1] && isBg(i + 1)) { bg[i + 1] = 1; st[sp++] = i + 1; }
      if (i >= W && !bg[i - W] && isBg(i - W)) { bg[i - W] = 1; st[sp++] = i - W; }
      if (i < n - W && !bg[i + W] && isBg(i + W)) { bg[i + W] = 1; st[sp++] = i + W; }
    }
    const pure = light ? i => Math.min(p[i * 4], p[i * 4 + 1], p[i * 4 + 2]) >= 250 : i => (p[i * 4] - med[0]) ** 2 + (p[i * 4 + 1] - med[1]) ** 2 + (p[i * 4 + 2] - med[2]) ** 2 <= 100;
    d.pockets = pockets(p, W, H, bg, isBg, pure, opt.holes, opt.eyes);
    const B = light ? [255, 255, 255] : med;
    for (let i = 0; i < n; i++) {
      if (bg[i]) { p[i * 4 + 3] = 0; continue; }
      const x = i % W;
      if (!((x > 0 && bg[i - 1]) || (x < W - 1 && bg[i + 1]) || (i >= W && bg[i - W]) || (i < n - W && bg[i + W]))) continue;
      let a = 0;
      for (let ch = 0; ch < 3; ch++) { const c = p[i * 4 + ch], b = B[ch]; a = Math.max(a, c > b ? (c - b) / (255 - b || 1) : c < b ? (b - c) / (b || 1) : 0); }
      if (a <= 0.02) { p[i * 4 + 3] = 0; continue; }
      for (let ch = 0; ch < 3; ch++) p[i * 4 + ch] = Math.round((p[i * 4 + ch] - B[ch]) / a + B[ch]);
      p[i * 4 + 3] = Math.round(p[i * 4 + 3] * a);
    }
    if (opt.soft && light) soft(p, n);
    return light ? 'white' : 'color';
  }
  function pockets(p, W, H, bg, isBg, pure, holes, eyes) {      // 被手臂和身體圍住的背景(從邊框挖不到):跟背景同色、離外面很近、周圍是深色描邊的才挖掉;holes:夠大、大半是純白的一律挖
    const n = W * H, nb = (i, f) => { const x = i % W; if (x > 0) f(i - 1); if (x < W - 1) f(i + 1); if (i >= W) f(i - W); if (i < n - W) f(i + W); };
    let top = H, bot = -1;
    for (let i = 0; i < n; i++) if (!bg[i]) { const y = (i / W) | 0; if (y < top) top = y; bot = y; }
    const R = Math.min(250, Math.max(4, Math.round((bot - top) * .06)));      // 怪獸身高的 6%:眼睛反光離外面比較遠(約 8% 以上),不會被挖
    const dist = new Uint8Array(n); let fr = [];
    for (let i = 0; i < n; i++) if (!bg[i]) { let e = false; nb(i, j => { if (bg[j]) e = true; }); if (e) { dist[i] = 1; fr.push(i); } }
    for (let d = 2; d <= R && fr.length; d++) { const nx = []; for (const i of fr) nb(i, j => { if (!bg[j] && !dist[j]) { dist[j] = d; nx.push(j); } }); fr = nx; }
    const seen = new Uint8Array(n), mark = new Int32Array(n); let id = 0, cnt = 0;
    for (let i0 = 0; i0 < n; i0++) {
      if (bg[i0] || seen[i0] || !isBg(i0)) continue;
      const c = [i0]; seen[i0] = 1; let near = 0, np = 0;
      for (let k = 0; k < c.length; k++) { const i = c[k]; if (dist[i] && (!near || dist[i] < near)) near = dist[i]; if (pure(i)) np++; nb(i, j => { if (!bg[j] && !seen[j] && isBg(j)) { seen[j] = 1; c.push(j); } }); }
      if (holes && c.length >= n * .002 && np >= c.length * .5) { for (const i of c) bg[i] = 1; cnt++; continue; }      // 杯把手裡面那種一大塊純白;眼睛反光太小不會被挖
      let low = np < c.length * .25, round = false;
      if (eyes) {
        let x0 = W, x1 = 0, y0 = H, y1 = 0; for (const i of c) { const x = i % W, y = (i / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        const w = x1 - x0 + 1, h = y1 - y0 + 1, asp = Math.max(w / h, h / w), fill = c.length / (w * h);
        if (c.length < n * 4.5e-5 || (asp <= 1.5 && near <= 6 * Math.max(.5, Math.sqrt(n / 3.8e6)))) continue;      // 反光、牙齒;眼白的外框很薄,離外面很近
        round = asp <= 1.7 && fill >= .68;      // 臉上的大眼睛:實心的圓,下面看到周圍夠黑就不挖
        if (low && c.length < n * 3.2e-4 && fill < .65 && !(asp <= 1.25 && fill >= .42)) low = false, np = -1;      // 細長的小空隙:邊緣多、純白少,改看下面的深色描邊
      }
      if (c.length < 12 || !near || low) continue;      // 細長的口袋邊緣多,純白只佔 3~4 成;身體上的淺色亮面幾乎沒有純白
      id++; for (const i of c) mark[i] = -id;
      let ring = c, dark = 0, tot = 0;      // 往外 4 像素一圈:手臂和身體之間的口袋會碰到深色描邊(約 6 成),魔法光球的白心旁邊是亮的(0)
      for (let s = 0; s < 4; s++) { const nx = []; for (const i of ring) nb(i, j => { if (mark[j] === id || mark[j] === -id || bg[j]) return; mark[j] = id; nx.push(j); tot++; if (Math.max(p[j * 4], p[j * 4 + 1], p[j * 4 + 2]) < 170) dark++; }); ring = nx; }
      if (dark < tot * (np < 0 ? .345 : .3) || (round && dark >= tot * .56)) continue;
      for (const i of c) bg[i] = 1;
      cnt++;
    }
    return cnt;
  }
  // 白底上的半透明物件:越接近白越透明(描邊約深 110 以上就全不透明;最少留 12%,泡泡裡面才看得到一點霧白),顏色再把白色扣掉
  function soft(p, n) {
    for (let i = 0; i < n; i++) {
      const q = i * 4, a0 = p[q + 3]; if (!a0) continue;
      const a = Math.min(1, Math.max(.12, (255 - Math.min(p[q], p[q + 1], p[q + 2])) / 110));
      for (let ch = 0; ch < 3; ch++) p[q + ch] = Math.max(0, Math.min(255, Math.round((p[q + ch] - 255) / a + 255)));
      p[q + 3] = Math.round(a0 * a);
    }
  }
  function parts(d, W, H, minArea = 40) {      // 8 方向相連的不透明像素算一塊;太小的雜點不算
    const p = d.data, lab = new Int32Array(W * H), st = [], out = [];
    for (let s = 0; s < W * H; s++) {
      if (lab[s] || p[s * 4 + 3] <= 40) continue;
      const c = { x0: W, y0: H, x1: -1, y1: -1, n: 0 }; lab[s] = out.length + 1; st.push(s);
      while (st.length) {
        const i = st.pop(), x = i % W, y = (i / W) | 0; c.n++;
        if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x; if (y < c.y0) c.y0 = y; if (y > c.y1) c.y1 = y;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx, ny = y + dy, j = ny * W + nx;
          if (nx >= 0 && ny >= 0 && nx < W && ny < H && !lab[j] && p[j * 4 + 3] > 40) { lab[j] = out.length + 1; st.push(j); }
        }
      }
      out.push(c);
    }
    const big = out.filter(c => c.n >= minArea);
    const inside = (a, b) => a !== b && a.x0 >= b.x0 && a.x1 <= b.x1 && a.y0 >= b.y0 && a.y1 <= b.y1;      // 泡泡裡挖空後剩下的反光點,算外面那顆
    return big.filter(a => !big.some(b => inside(a, b))).map(({ x0, y0, x1, y1, n }) => ({ x0, y0, x1, y1, n }));
  }
  G.Cutout = { cut, parts };
})(globalThis);
