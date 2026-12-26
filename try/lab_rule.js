'use strict';
/* ===== 鰻鰻實驗室的規則:全是純函式,不碰畫面;node 也讀得到 =====
   份量都連續計算。kind:'low' 太少、'ok' 剛好、'high' 太多。簡化的地方寫在各函式上面。 */
(() => {
  const lim = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- 甲:自由實驗桌 ---------- */
  // 5% 醋:100 mL 約 5 g 醋酸(60.05 g/mol)。小蘇打 84.01 g/mol,1:1 反應;25°C 氣體 24.5 L/mol。
  // 簡化:氣體全部跑出來;多的小蘇打畫成沉在底下(實際上有一部分會溶在水裡);泡沫體積抓氣體的 30%。
  function soda(vin, g, cap = 500) {
    const acid = vin * .05 / 60.05, base = g / 84.01, mol = Math.min(acid, base), need = acid * 84.01, gas = mol * 24.5, foam = gas * 300;
    return { gas, need, left: Math.max(0, g - need), foam, over: vin + foam > cap, kind: !vin || g < need * .9 ? 'low' : g <= need * 1.1 ? 'ok' : 'high' };
  }
  // 電荷平衡解 pH。醋酸 Ka 1.8e-5、碳酸 pKa 6.35 / 10.33。
  // 簡化:有攪拌,反應出來的 CO2 只留 0.003 M 在水裡,其他跑掉。
  function pH(vin, sw, water = 100) {      // vin:5% 醋 mL;sw:每 100 mL 有 5 g 小蘇打的水 mL
    const V = (vin + sw + water) / 1000 || 1e-3, ac = vin * .05 / 60.05 / V, na = sw * .05 / 84.01 / V, ct = Math.min(na, Math.max(0, na - ac) + .003);
    let lo = 0, hi = 14;
    for (let i = 0; i < 40; i++) {
      const p = (lo + hi) / 2, h = 10 ** -p, K1 = 10 ** -6.35, K2 = 10 ** -10.33, d = h * h + K1 * h + K1 * K2;
      const q = na + h - 1e-14 / h - ac * 1.8e-5 / (1.8e-5 + h) - ct * (K1 * h + 2 * K1 * K2) / d;
      if (q > 0) lo = p; else hi = p;
    }
    return lo;
  }
  // 紫高麗菜汁的顏色(花青素):酸性偏紅、中性紫、鹼性藍到綠
  const CAB = [[2, 0xd9304f], [4, 0xd4509a], [6, 0x8e55b5], [7, 0x7458b8], [8, 0x4c6cc4], [9.5, 0x3d96b0], [11, 0x4caf6a]];
  const mix = (a, b, t) => [16, 8, 0].reduce((s, k) => s | Math.round(((a >> k) & 255) * (1 - t) + ((b >> k) & 255) * t) << k, 0);
  const hex = n => '#' + n.toString(16).padStart(6, '0');
  function cabColor(p, juice, water) {
    let i = 1; while (i < CAB.length - 1 && p > CAB[i][0]) i++;
    const c = mix(CAB[i - 1][1], CAB[i][1], lim((p - CAB[i - 1][0]) / (CAB[i][0] - CAB[i - 1][0]), 0, 1)), a = lim(juice / (juice + water + 1e-9) * 5, 0, 1);      // 菜汁越少顏色越淡
    return { c: hex(mix(0xeef7ff, c, a)), a };
  }
  function indicator(juice, vin, sw, water = 100) {
    const p = pH(vin, sw, water + juice), col = cabColor(p, juice, water + vin + sw);
    return { pH: p, color: col.c, deep: col.a, faint: col.a < .3, kind: p < 5.5 ? 'low' : p <= 7.6 ? 'ok' : 'high' };
  }
  // 中和:杯子裡是醋加紫高麗菜汁,倒小蘇打水。low = 還是酸的,ok = 中間(紫色),high = 變鹼了
  const neutral = (vin, sw) => indicator(20, vin, sw, 70);

  // 糖水密度(蔗糖的近似式),g = 100 mL 水裡加的糖
  const rho = g => { const b = g / (100 + g) * 100; return 1 + .00386 * b + .0000148 * b * b; };
  // cups:照倒進去的順序 [{c, g}]。比下面那層輕超過 0.01 g/mL 才分得出層。
  // 簡化:差太小就暈在一起;上面比下面重就沉下去,也混在一起
  function layers(cups) {
    const L = [], ev = [];
    for (const u of cups) {
      const r = rho(u.g), top = L[L.length - 1];
      if (!top || r < top.rho - .01) { L.push({ cs: [u.c], rho: r, n: 1 }); if (top) ev.push('ok'); continue; }
      ev.push(r > top.rho + .01 ? 'high' : 'low'); top.cs.push(u.c); top.rho = (top.rho * top.n + r) / (top.n + 1); top.n++;
      while (L.length > 1 && L[L.length - 1].rho > L[L.length - 2].rho - .01) { const a = L.pop(), b = L[L.length - 1]; b.rho = (b.rho * b.n + a.rho * a.n) / (a.n + b.n); b.n += a.n; b.cs.push(...a.cs); }
    }
    return { layers: L, events: ev, kind: ev.includes('high') ? 'high' : ev.includes('low') ? 'low' : 'ok' };
  }

  // 溶解度:鹽幾乎不隨溫度變(0°C 35.7、100°C 39);明礬熱水能溶很多。
  // 明礬各資料的數值(含水、無水)對不起來,這裡只是遊戲用的大約值,畫面不寫晶體公克數
  const SOL = { salt: [[0, 35.7], [20, 35.9], [60, 37.1], [90, 38.5], [100, 39]], alum: [[0, 5.7], [20, 11.4], [30, 16.6], [40, 23.8], [60, 57.4], [80, 120], [100, 200]] };
  function sol(k, t) { const a = SOL[k]; let i = 1; while (i < a.length - 1 && t > a[i][0]) i++; const [x0, y0] = a[i - 1], [x1, y1] = a[i]; return y0 + (y1 - y0) * lim((t - x0) / (x1 - x0), 0, 1); }
  // 100 g 水:加 g 公克、加熱到 hot°C,放涼到 20°C,再放 days 天(每天少 10 g 水)
  function crystal(k, g, hot, days = 0) {
    const inHot = Math.min(g, sol(k, hot)), undis = g - inHot, water = Math.max(20, 100 - days * 10), grow = Math.max(0, inHot - sol(k, 20) * water / 100);
    return { undis, grow, water, kind: undis > 1 ? 'high' : grow < 1 ? 'low' : 'ok' };
  }

  // 冰加鹽:鹽水最低到 -21.1°C(鹽占重量 23.3%)。簡化:融出來的水固定當 100 g,溫度和鹽量當成直線
  function ice(g) { const sat = 100 * .233 / .767, used = Math.min(g, sat), t = -21.1 * used / sat + 0; return { t, pile: Math.max(0, g - sat), juice: lim((-t - 3) / 9, 0, 1), kind: t > -8 ? 'low' : g <= sat + 2 ? 'ok' : 'high' }; }

  // 酵母:約 35~38°C 最有精神,越冷越慢,50°C 以上被燙壞。1 g 糖最多約 0.27 L 氣;30 分鐘的量是遊戲用的估計
  const yeastPower = t => t < 0 ? 0 : t <= 37 ? 2 ** ((t - 37) / 10) : t < 52 ? (52 - t) / 15 : 0;
  function yeast(t, sugar, y) { const gas = Math.min(sugar * .27, y * .35 * yeastPower(t)); return { gas, dead: t >= 52, kind: t >= 52 && y ? 'high' : gas < .35 ? 'low' : 'ok' }; }

  // 顏料混色(減色):每 100 mL 水幾滴。三種顏料各吸收不同的色光,吸越多越暗(比爾定律)
  const DYE = { r: [.02, .26, .14], y: [0, .03, .30], b: [.30, .10, .02] };
  function color(r, y, b, water = 100) {
    const c = { r: r * 100 / water, y: y * 100 / water, b: b * 100 / water }, total = c.r + c.y + c.b;
    const rgb = [0, 1, 2].map(i => Math.round(250 * Math.exp(-(c.r * DYE.r[i] + c.y * DYE.y[i] + c.b * DYE.b[i]) * .9)));
    const has = k => c[k] > total * .18; let name = '清水';
    if (total) name = has('r') && has('y') && has('b') ? '咖啡色' : has('r') && has('y') ? '橘色' : has('y') && has('b') ? '綠色' : has('r') && has('b') ? '紫色' : has('r') ? '紅色' : has('y') ? '黃色' : '藍色';
    return { rgb: `rgb(${rgb})`, total, name: total > 14 ? '黑黑的' : name, kind: total < 1.5 ? 'low' : total <= 14 ? 'ok' : 'high' };
  }

  // 顯微鏡:水太少會乾掉看不清,太多蓋玻片浮起來、生物游出焦點。focus 0~100
  function scope(drops, focus, src) {
    const kind = drops < 2 ? 'low' : drops <= 3 ? 'ok' : 'high', f0 = 62, blur = Math.abs(focus - f0) / 5 + (kind === 'high' ? 3 + (drops - 3) : 0) + (kind === 'low' ? 4 : 0);
    const L = { tap: ['bubble'], pond: ['para', 'eugl', 'alga', 'rotifer'], hay: ['para', 'germ'] }[src] || [];
    return { kind, blur, see: kind === 'ok' && blur < 1.6 ? L : [] };
  }

  // 隱形墨水:濃度(檸檬汁比例 0~1)× 熱的秒數 = 變色程度
  function ink(lemon, water, sec) { const c = lemon + water ? lemon / (lemon + water) : 0, d = c * sec; return { c, d, kind: d < 1.5 ? 'low' : d <= 7 ? 'ok' : 'high' }; }

  /* ---------- 乙:動手做(比例各家配方不同,這裡取大約值) ---------- */
  // 人造雪:吸水粉 g、水 mL,大約 1 g 配 25~55 mL 最蓬鬆;雪的體積 ≈ 吸到的水 + 空隙
  function snow(p, w) {
    const r = p ? w / p : w ? 999 : 0, kind = r < 25 ? 'low' : r <= 55 ? 'ok' : 'high';
    const vol = kind === 'low' ? w * 1.7 + p * 3 : kind === 'ok' ? w * 1.7 : p * 55 * 1.7 * Math.max(.2, 1 - (r - 55) / 80);
    return { r, vol, kind, done: kind === 'ok' && vol >= 250 };
  }
  // 史萊姆:4% PVA 水 100 mL 配 4% 硼砂水約 10 mL,2~20 mL 軟硬有差(拉多長是遊戲用的)。mixed = 攪拌程度 0~1
  function slime(glue, water, act, mixed) {
    const a = glue ? act / glue : 0, w = glue ? water / glue : 9, kind = !glue || a < .05 || w > 1.3 ? 'low' : a <= .16 ? 'ok' : 'high';
    const stretch = kind === 'ok' ? (glue + water) * .42 * (1 - Math.abs(a - .1) * 4) * (.75 + .5 * Math.min(w, 1)) : kind === 'high' ? Math.max(3, 14 - (a - .16) * 60) : 4;
    const len = Math.round(stretch * lim(mixed, .15, 1));
    return { a, w, kind, len, done: len >= 30 };
  }
  // 玉米粉流體:粉 g / 水 g。約 1~1.4 時,快打變硬、慢戳陷下去
  function oobleck(starch, water) { const r = water ? starch / water : starch ? 9 : 0, kind = r < .95 ? 'low' : r <= 1.45 ? 'ok' : 'high'; return { r, kind, done: kind === 'ok' && starch >= 100 }; }
  const poke = (o, speed) => o.kind === 'low' ? 'splash' : o.kind === 'high' ? 'crumb' : speed > 600 ? 'hard' : 'sink';      // speed:像素/秒
  // 泡泡水:水 mL、洗碗精 mL、甘油 mL。甜蜜點大約 洗碗精 10%、甘油 3%;回傳最大直徑 cm
  function bubble(water, soap, gly) {
    const s = water ? soap / water : soap ? 9 : 0, g = water ? gly / water : 0, kind = s < .04 ? 'low' : s <= .25 ? 'ok' : 'high';
    const big = kind === 'ok' ? (26 - Math.abs(s - .11) * 70) * (g <= .06 ? .65 + g / .06 * .35 : Math.max(.45, 1 - (g - .06) * 3)) : kind === 'low' ? 4 : 9;
    return { s, g, kind, max: Math.round(big), done: big >= 20 && water >= 50 };
  }

  /* ---------- 丙:機關挑戰 ---------- */
  // 水火箭:0.6 L 瓶子,打一下氣約多 0.2 大氣壓;水噴完後用速度算高度,空氣阻力粗略打 7 折
  function rocket(w, n) {
    const V = 6e-4, A = 8e-5, pa = 1e5, p0 = pa + n * 2e4, air0 = V * (1 - w); let air = air0, water = w * V * 1000, v = 0, h = 0, dt = .001;
    for (let i = 0; i < 3000 && water > 0 && air > 0; i++) {
      const P = p0 * (air0 / air) ** 1.4; if (P <= pa) break; const ve = Math.sqrt(2 * (P - pa) / 1000), F = 1000 * A * ve * ve;
      v += (F / (.1 + water) - 9.8) * dt; if (v < 0 && h <= 0) v = 0; h += v * dt; water -= 1000 * A * ve * dt; air += A * ve * dt;
    }
    return { h: h + (v > 0 ? v * v / 19.6 * .7 : 0) };
  }
  // 電路:每顆電池 1.5 V(裝反是 -1.5),燈泡 10 Ω、標示 3 V,R = 可變電阻
  function circuit(cells, bulbs, par, R = 0) {
    const V = 1.5 * cells.reduce((a, b) => a + b, 0), Rb = par ? 10 / bulbs : 10 * bulbs, I = V / (Rb + R), v = Math.abs(I) * (par ? Rb : 10);
    return { V, I: Math.abs(I), v, look: v < .4 ? 'off' : v < 2.6 ? 'dim' : v <= 3.4 ? 'ok' : 'burn' };
  }
  // 電磁鐵:電流 = 電壓 / 電阻(線繞越多電阻越大);吸力看「圈數 × 電流」。鐵釘當鐵芯才強。簡化成線性
  function magnet(turns, n, core) { const I = 1.5 * n / (.5 + .02 * turns); return { I, clips: Math.floor(turns * I * (core === 'iron' ? 1 : .03) / 6) }; }
  // 鏡子:反射角 = 入射角。lv = { src:[x,y,dx,dy], mirrors:[[x,y]], walls:[[x1,y1,x2,y2]], targets:[[x,y]] };ang = 每面鏡子的角度(度)
  function cross(x, y, dx, dy, [x1, y1, x2, y2]) { const ex = x2 - x1, ey = y2 - y1, d = dx * ey - dy * ex; if (Math.abs(d) < 1e-9) return null; const t = ((x1 - x) * ey - (y1 - y) * ex) / d, u = ((x1 - x) * dy - (y1 - y) * dx) / d; return t > .01 && u >= 0 && u <= 1 ? t : null; }
  const seg = ([x, y], a, half = 55) => { const r = a * Math.PI / 180, c = Math.cos(r) * half, s = Math.sin(r) * half; return [x - c, y - s, x + c, y + s]; };
  function trace(lv, ang) {
    let [x, y, dx, dy] = lv.src, last = -1; const pts = [[x, y]], hit = new Set();
    for (let n = 0; n < 8; n++) {
      let best = 1500, what = null;
      for (const [sx, sy, px, py] of [[1, 0, 0, 0], [1, 0, 0, 768], [0, 1, 0, 0], [0, 1, 1024, 0]]) { const t = cross(x, y, dx, dy, [px, py, px + sx * 1024, py + sy * 768]); if (t !== null && t < best) best = t; }
      (lv.walls || []).forEach(w => { const t = cross(x, y, dx, dy, w); if (t !== null && t < best) { best = t; what = null; } });
      lv.mirrors.forEach((m, i) => { if (i === last) return; const s = seg(m, ang[i]), t = cross(x, y, dx, dy, s); if (t !== null && t < best) { best = t; what = [i, s]; } });
      lv.targets.forEach(([tx, ty], i) => { const k = lim((tx - x) * dx + (ty - y) * dy, 0, best); if (Math.hypot(x + dx * k - tx, y + dy * k - ty) < 26) hit.add(i); });
      x += dx * best; y += dy * best; pts.push([x, y]); if (!what) break;
      last = what[0]; const [x1, y1, x2, y2] = what[1], L = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / L, ny = (x2 - x1) / L, k = 2 * (dx * nx + dy * ny); dx -= k * nx; dy -= k * ny;
    }
    return { pts, hit: [...hit] };
  }
  // 稜鏡:兩次折射(司乃耳定律),頂角 60°。折射率差故意放大,色散才看得清楚。y = 光在牆上偏離中線多少像素
  const HUE = [['紅', 1.58, '#e8433c'], ['橙', 1.6, '#f4902c'], ['黃', 1.62, '#f7d51d'], ['綠', 1.64, '#3fae55'], ['藍', 1.66, '#3b7ddd'], ['紫', 1.68, '#8a4fc4']];
  function deviate(i, n) { const D = Math.PI / 180, r1 = Math.asin(Math.sin(i * D) / n), s = n * Math.sin(60 * D - r1); return s >= 1 ? null : i + Math.asin(s) / D - 60; }
  function prism(i, d, slot, width) {
    const ys = HUE.map(([, n]) => { const a = deviate(i, n); return a === null ? null : d * Math.tan((a - 48.2) * Math.PI / 180); });
    return { ys, lit: ys.map((y, k) => y !== null && Math.abs(y - slot) <= width / 2 ? k : -1).filter(k => k >= 0) };
  }
  // 敲水杯:水越多,音越低(f = 空杯頻率 / √(1 + 3h⁴),h = 水的高度比例;係數是遊戲用的)
  const freq = h => 1175 / Math.sqrt(1 + 3 * h ** 4);
  const NOTE = { Do: 700, Re: 786, Mi: 882, Sol: 1049 };
  const cents = (h, name) => 1200 * Math.log2(freq(h) / NOTE[name]);

  // 每個機關 3 小關。ref 一定過、bad 是直覺但不行的解
  const GEAR = {
    rocket: [
      { bell: 6, tol: 2, max: 20, ref: { w: .33, n: 8 }, bad: { w: .33, n: 20 } },
      { bell: 9.5, tol: 1.5, max: 20, ref: { w: .35, n: 11 }, bad: { w: .9, n: 11 } },
      { bell: 11, tol: 1.2, max: 12, ref: { w: .33, n: 12 }, bad: { w: .7, n: 12 } }],
    circuit: [
      { bulbs: 1, ref: { cells: [1, 1, 0, 0], par: false, R: 0 }, bad: { cells: [1, 1, 1, 1], par: false, R: 0 } },
      { bulbs: 2, maxCells: 2, ref: { cells: [1, 1, 0, 0], par: true, R: 0 }, bad: { cells: [1, 1, 0, 0], par: false, R: 0 } },
      { bulbs: 2, maxI: .35, ref: { cells: [1, 1, 1, 1], par: false, R: 0 }, bad: { cells: [1, 1, 0, 0], par: true, R: 0 } }],
    magnet: [
      { min: 10, max: 999, ref: { t: 40, n: 2, core: 'iron' }, bad: { t: 40, n: 4, core: 'none' } },
      { min: 5, max: 7, ref: { t: 20, n: 1, core: 'iron' }, bad: { t: 100, n: 4, core: 'iron' } },
      { min: 16, max: 999, maxI: 1.05, ref: { t: 140, n: 2, core: 'iron' }, bad: { t: 20, n: 4, core: 'iron' } }],
    mirror: [
      { src: [80, 560, 1, 0], mirrors: [[520, 560]], walls: [], targets: [[520, 220]], start: [0], ref: { a: [135] }, bad: { a: [90] } },
      { src: [80, 600, 1, 0], mirrors: [[360, 600], [360, 240]], walls: [[560, 300, 560, 690]], targets: [[780, 240]], start: [0, 90], ref: { a: [135, 135] }, bad: { a: [90, 0] } },
      { src: [140, 660, 0, -1], mirrors: [[140, 230], [640, 230], [640, 560]], walls: [[400, 300, 400, 690]], targets: [[390, 230], [880, 560]], start: [0, 90, 0], ref: { a: [135, 45, 45] }, bad: { a: [135, 0, 90] } }],
    prism: [
      { color: 0, slot: 0, width: 26, ref: { i: 46, d: 450 }, bad: { i: 55, d: 150 } },
      { color: 3, slot: 60, width: 18, ref: { i: 0, d: 0 }, bad: { i: 55, d: 150 } },
      { color: 5, slot: 130, width: 18, ref: { i: 0, d: 0 }, bad: { i: 75, d: 150 } }],
    glass: [
      { notes: ['Mi'], ref: { h: [0] }, bad: { h: [.3] } },
      { notes: ['Do', 'Mi', 'Sol'], ref: { h: [0, 0, 0] }, bad: { h: [.2, .5, .8] } },
      { notes: ['Do', 'Re', 'Mi'], tune: [2, 1, 0, 1, 2, 2, 2], ref: { h: [0, 0, 0] }, bad: { h: [0, 0, 0], tune: [0, 1, 2, 1, 0, 0, 0] } }]
  };
  // 解反函數:敲出 name 這個音要多少水
  const waterFor = name => (((1175 / NOTE[name]) ** 2 - 1) / 3) ** .25;
  GEAR.glass.forEach(l => { l.ref.h = l.notes.map(waterFor); if (l.tune) l.ref.tune = l.tune; });
  GEAR.glass[2].bad.h = GEAR.glass[2].ref.h;
  // 稜鏡的參考解:掃描找出只照到目標色的那一組,挑離邊界最遠的
  GEAR.prism.forEach(l => {
    let best = null, bs = -1;
    for (let i = 36; i <= 75; i++) for (let d = 150; d <= 560; d += 5) {
      const p = prism(i, d, l.slot, l.width); if (p.ys.includes(null) || p.lit.length !== 1 || p.lit[0] !== l.color) continue;
      const m = l.width / 2 - Math.abs(p.ys[l.color] - l.slot); if (m > bs) { bs = m; best = { i, d }; }
    }
    if (best) l.ref = best;
  });
  function check(game, k, s) {
    const l = GEAR[game][k];
    if (game === 'rocket') { const h = rocket(s.w, Math.min(s.n, l.max)).h; return { h, pass: h >= l.bell && h <= l.bell + l.tol, hit: h < l.bell ? 'short' : h > l.bell + l.tol ? 'hard' : 'ding' }; }
    if (game === 'circuit') { const c = circuit(s.cells, l.bulbs, s.par, s.R), used = s.cells.filter(x => x).length; return Object.assign(c, { used, pass: c.look === 'ok' && !(l.maxCells && used > l.maxCells) && !(l.maxI && c.I > l.maxI) }); }
    if (game === 'magnet') { const m = magnet(s.t, s.n, s.core), hot = !!(l.maxI && m.I > l.maxI); return Object.assign(m, { hot, pass: !hot && m.clips >= l.min && m.clips <= l.max }); }
    if (game === 'mirror') { const r = trace(l, s.a); return Object.assign(r, { pass: r.hit.length === l.targets.length }); }
    if (game === 'prism') { const p = prism(s.i, s.d, l.slot, l.width); return Object.assign(p, { pass: p.lit.length === 1 && p.lit[0] === l.color }); }
    const off = l.notes.map((n, i) => cents(s.h[i], n)), tuned = off.every(c => Math.abs(c) <= 30);
    return { off, tuned, pass: tuned && (!l.tune || (s.tune || []).join() === l.tune.join()) };
  }

  const LAB = { soda, pH, indicator, neutral, rho, layers, sol, crystal, ice, yeastPower, yeast, color, scope, ink, snow, slime, oobleck, poke, bubble, rocket, circuit, magnet, trace, seg, deviate, prism, HUE, freq, NOTE, cents, waterFor, GEAR, check };
  if (typeof module !== 'undefined') module.exports = LAB; else window.LAB = LAB;
})();
