'use strict';
/* ===== 真的能玩的材料:史萊姆(黏彈性粒子)、人造雪(會脹大的顆粒) =====
   沒有目標、沒有攪拌條。倒進去的東西真的會流、會混、會脹,用手指抓、拉、捏、丟。
   規則(step)不碰畫面,測試直接呼叫;座標是舞台 0~1024、0~768,桌面在 FLOOR。 */
(() => {
  const L0 = 24, R0 = 1000, FLOOR = 590, TOP = 70, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  /** 鄰居格子:回傳 each(i, fn(j)),j 是 i 附近、編號比 i 大的 */
  function grid(P, h) {
    const m = new Map(), key = (x, y) => (x + 64) * 4096 + y + 64;
    for (let i = 0; i < P.length; i++) { const k = key(Math.floor(P[i].x / h), Math.floor(P[i].y / h)), a = m.get(k); a ? a.push(i) : m.set(k, [i]); }
    return (i, fn) => { const cx = Math.floor(P[i].x / h), cy = Math.floor(P[i].y / h); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const l = m.get(key(cx + a, cy + b)); if (l) for (const j of l) if (j > i) fn(j); } };
  }

  /* ================= 史萊姆 =================
     做法:Clavet 等人 2005 的黏彈性流體。每一顆粒子帶著自己的硼砂濃度 a 和顏色,揉一揉才會勻;
     a 決定粒子之間的彈簧:沒有 = 膠水在流;剛好 = 拉得長;太多 = 硬、一拉就斷。1 = 剛好 */
  const TRAY = { a: 262, b: 762, h: 62 };      // 淺盤:膠水不會流得到處都是,拿高一點就能搬出去
  const H = 27, MAXG = 620, T = { flow: .25, lim: 3, k: .14, pull: 1.2, stick: .985, thin: .15, rate: 10, thread: 5, hard: .5 };      // 手感
  const INK = [
    [.94, .22, .35], [1, .79, .12], [.18, .50, .91],
    [1, .45, .14], [.22, .68, .32], [.58, .32, .77], [.46, .30, .24], [1, 1, 1]
  ]; // 紅、黃、藍、橘、綠、紫、咖啡、白
  function tint(p) {
    let [r, y, b, white] = p.ink;
    const chroma = r + y + b, total = chroma + white;
    if (!total) return false;
    const brown = Math.min(r, y, b);
    r -= brown; y -= brown; b -= brown;
    const orange = Math.min(r, y), green = Math.min(y, b), purple = Math.min(r, b);
    const weights = [r - orange - purple, y - orange - green, b - green - purple, orange * 2, green * 2, purple * 2, brown * 3, white];
    const strength = Math.min(1, Math.sqrt(total));
    for (let i = 0; i < 3; i++) {
      const color = INK.reduce((sum, rgb, k) => sum + rgb[i] * weights[k], 0) / total;
      p.c[i] = p.base[i] + (color - p.base[i]) * strength;
    }
    return orange + green + purple + brown + Math.min(white, chroma) > total * .14 && total > .06;
  }

  class Slime {
    constructor() { this.P = []; this.S = new Map(); this.drops = []; this.F = new Map(); this.ev = []; this.t = 0; }
    add(x, y, c = [.96, .97, .93]) { if (this.P.length >= MAXG) return false; const j = () => Math.random() - .5; this.P.push({ x: x + j() * 14, y: y + j() * 10, vx: j(), vy: 2, c: c.slice(), base: c.slice(), ink: [0, 0, 0, 0], a: 0, deco: 0, n: 0 }); return true; }
    drop(k, x, y, c, pigment) { this.drops.push({ k, x: x + (Math.random() - .5) * 8, y, vy: 3, c, pigment }); }
    /** 手指 id 放在 (x,y):抓住附近的粒子 */
    down(id, x, y) { const g = []; this.P.forEach(p => { const d = Math.hypot(p.x - x, p.y - y); if (d < 50 && !p.g) { p.g = id; g.push({ p, dx: (p.x - x) * .8, dy: (p.y - y) * .8 }); } }); this.F.set(id, { x, y, x0: x, y0: y, vx: 0, vy: 0, g }); return g.length; }
    move(id, x, y) { const f = this.F.get(id); if (f) { f.x = x; f.y = y; } }
    up(id) { const f = this.F.get(id); if (f) { f.g.forEach(o => { o.p.g = 0; }); this.F.delete(id); } }
    get ratio() { return this.P.length ? this.P.reduce((s, p) => s + p.a, 0) / this.P.length : 0; }
    step() {
      const P = this.P, S = this.S; this.t++;
      for (const p of P) { p.vy += p.a > .3 && p.n < 11 && p.vy > 0 && this.F.size ? .32 * T.thin : .32;      // 拉成細絲的地方掉得慢,才不會自己流斷
         const v = p.a > .3 ? 11 : 16; p.vx = clamp(p.vx * .995, -v, v); p.vy = clamp(p.vy, -v * .7, 22); p.n = 0; }      // 甩太快也不會飛得到處都是
      const each = grid(P, H), pairs = [];
      for (let i = 0; i < P.length; i++) each(i, j => { const a = P[i], b = P[j], dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy; if (d2 >= H * H) return; const d = Math.sqrt(d2) || .01; pairs.push([a, b, i * 4096 + j, dx / d, dy / d, 1 - d / H]); a.n++; b.n++; });
      for (const [a, b, , nx, ny, q] of pairs) {
        // 黏:兩顆靠近的速度互相拉平;硼砂越多越黏
        const m = Math.min(1.6, (a.a + b.a) / 2), u = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny, rel = Math.abs(a.vx - b.vx) + Math.abs(a.vy - b.vy);
        if (u > 0) { const I = Math.min(u * .5, q * (.12 + m * .3) * u) * .5; a.vx -= I * nx; a.vy -= I * ny; b.vx += I * nx; b.vy += I * ny; }
        const s = q * (.035 + m * .13), sx = (b.vx - a.vx) * s, sy = (b.vy - a.vy) * s; a.vx += sx; a.vy += sy; b.vx -= sx; b.vy -= sy;
        // 混:揉得越用力混得越快
        const k = q * Math.min(.12, .0015 + rel * .012), d = (b.a - a.a) * Math.min(.2, k * 1.6);
        a.a += d; b.a -= d;
        if (!this.pigmented) continue;
        const mix = q * Math.min(.23, .0008 + rel * (a.g || b.g ? .023 : .005));
        for (let i = 0; i < a.ink.length; i++) {
          const share = (b.ink[i] - a.ink[i]) * mix;
          a.ink[i] += share; b.ink[i] -= share;
        }
      }
      for (const p of P) { p.ox = p.x; p.oy = p.y; p.x += p.vx; p.y += p.vy; }
      // 彈簧:慢慢拉,長度跟著變(流動);拉太快,來不及變就斷
      let cut = 0;
      for (const [a, b, key, , , q] of pairs) { if (q > .12 && (a.a + b.a) / 2 > .3 && !S.has(key)) S.set(key, { a, b, L: H * (1 - q) }); }
      for (const [key, s] of S) {
        const { a, b } = s, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, m = (a.a + b.a) / 2;
        const flow = m > 1.7 ? .008 : T.flow, lim = m > 1.7 ? 1.38 : T.lim;
        const jerk = d - (s.d || d) > T.rate && d > s.L * 1.25; s.d = d; if (jerk || d > s.L * lim + 4 || s.L > H * T.thread || m < .25) { if (jerk || d > s.L * lim + 4) cut++; S.delete(key); continue; }
        const y = .05 * s.L; if (d > s.L + y) s.L += flow * (d - s.L - y); else if (d < s.L - y) s.L -= flow * (s.L - y - d); s.L = Math.max(H * .32, s.L);
        // 越拉越緊,才會把旁邊的一起帶上來,不會只斷在一個地方
        const k = m > 1.7 ? .34 : T.k * Math.min(1, .4 + m * .6) * (1 + T.hard * clamp(s.L / H - .8, 0, 1.6)), D = k * (d - s.L) * .5 / d; a.x += dx * D; a.y += dy * D; b.x -= dx * D; b.y -= dy * D;
      }
      // 密度:太擠就推開,太鬆就拉回來(表面會縮成圓圓的)
      const near = pairs.map(e => { const a = e[0], b = e[1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, q = 1 - d / H; if (q <= 0) return null; a.r = (a.r || 0) + q * q; b.r = (b.r || 0) + q * q; a.s = (a.s || 0) + q * q * q; b.s = (b.s || 0) + q * q * q; return [a, b, dx / d, dy / d, q]; });
      for (const p of P) { p.pr = clamp(((p.r || 0) - 2.6) * .55, -T.pull, 6); p.pn = (p.s || 0) * 1.5; p.r = p.s = 0; }
      for (const e of near) { if (!e) continue; const [a, b, nx, ny, q] = e, D = ((a.pr + b.pr) * q + (a.pn + b.pn) * q * q) * .5; a.x -= nx * D * .5; a.y -= ny * D * .5; b.x += nx * D * .5; b.y += ny * D * .5; }
      let slide = 0;
      for (const f of this.F.values()) { slide += Math.hypot(f.x - (f.lx ?? f.x), f.y - (f.ly ?? f.y)); f.lx = f.x; f.ly = f.y; for (const o of f.g) { const p = o.p, k = .45; p.x += clamp((f.x + o.dx - p.x) * k, -26, 26); p.y += clamp((f.y + o.dy - p.y) * k, -26, 26); } if (!f.g.length) for (const p of P) { const dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy); if (d < 40) { p.x += dx / (d || 1) * (40 - d) * .3; p.y += dy / (d || 1) * (40 - d) * .3; } } }
      const up = [...this.F.values()].some(f => f.y < FLOOR - 150) ? TRAY.h : 150;      // 在盤子裡揉不會灑出去;拿高了才搬得出來
      for (const p of P) {
        if (p.oy > FLOOR - 8 && !p.g) p.y = Math.max(p.y, p.oy - (1 - T.stick) * 9);      // 貼著桌面的會黏住一下
        if (p.y > FLOOR - (p.ox >= TRAY.a && p.ox <= TRAY.b ? up : TRAY.h)) { if (p.ox >= TRAY.a && p.x < TRAY.a + 9) p.x = TRAY.a + 9; else if (p.ox < TRAY.a && p.x > TRAY.a - 9) p.x = TRAY.a - 9; if (p.ox <= TRAY.b && p.x > TRAY.b - 9) p.x = TRAY.b - 9; else if (p.ox > TRAY.b && p.x < TRAY.b + 9) p.x = TRAY.b + 9; }
        if (p.x < L0) p.x = L0; if (p.x > R0) p.x = R0; if (p.y < TOP) p.y = TOP; if (p.y > FLOOR - 5) { p.y = FLOOR - 5; const g = p.a > .3 ? .35 : .8; p.x = p.ox + (p.x - p.ox) * g; }
        p.vx = p.x - p.ox; p.vy = p.y - p.oy;
      }
      // 還在空中的硼砂水、顏料、亮粉
      this.drops = this.drops.filter(d => {
        d.vy += .4; d.y += d.vy; const hit = P.map(p => [Math.hypot(p.x - d.x, p.y - d.y), p]).filter(e => e[0] < 34).sort((a, b) => a[0] - b[0]);
        if (!hit.length) return d.y < FLOOR;
        if (d.k === 'act') { const n = P.filter(p => Math.hypot(p.x - d.x, p.y - d.y) < 60).map(p => [p.a, p]).sort((a, b) => a[0] - b[0]).slice(0, 12); n.forEach(e => { e[1].a = Math.min(4, e[1].a + 8 / n.length); }); }
        else if (d.k === 'ink') {
          this.pigmented = true;
          hit.slice(0, 12).forEach(([, p]) => { p.ink[d.pigment] += .48; });
        }
        else { const e = hit.find(e => !e[1].deco); if (e) { e[1].deco = d.k === 'glit' ? 1 : 2; e[1].dc = d.c; } }
        return false;
      });
      if (this.pigmented) {
        let mixed = 0;
        for (const p of P) if (tint(p)) mixed++;
        if (mixed >= 10 && slide > 5) this.ev.push('mix');
      }
      if (cut > 5) this.ev.push('snap'); if (slide > 5 && [...this.F.values()].some(f => f.g.length)) this.ev.push('squish');
      if (this.t % 6 === 0) this.measure();
    }
    /** 從手指量到還連著的最下面(12 像素 = 1 公分) */
    measure() {
      this.len = 0; const P = this.P, f = [...this.F.values()].filter(f => f.g.length); if (!f.length) return;
      const ix = new Map(P.map((p, i) => [p, i])), N = P.map(() => []), each = grid(P, H); for (let i = 0; i < P.length; i++) each(i, j => { if (Math.hypot(P[i].x - P[j].x, P[i].y - P[j].y) < H * .98) { N[i].push(j); N[j].push(i); } });
      for (const { a, b } of this.S.values()) { const i = ix.get(a), j = ix.get(b); N[i].push(j); N[j].push(i); }      // 拉成細絲的也算連著
      const seen = new Set(), q = [ix.get(f[0].g[0].p)]; seen.add(q[0]); while (q.length) for (const j of N[q.pop()]) if (!seen.has(j)) { seen.add(j); q.push(j); }
      if (f[1] && seen.has(ix.get(f[1].g[0].p))) this.len = Math.hypot(f[0].x - f[1].x, f[0].y - f[1].y) / 12;
      else { let low = 0; for (const i of seen) low = Math.max(low, P[i].y); this.len = Math.max(0, low - 35 - f[0].y) / 12; }
    }
  }

  /* ================= 人造雪 =================
     一顆粉吸飽水,體積變很多倍(半徑照體積的立方根長)。抓一把會變雪球,拿著滾過雪會越滾越大;
     輕輕放會黏在一起(疊雪人),用力丟會炸開;撒鹽,雪把水吐出來、縮回去 */
  const r0 = 2.6, r1 = 8.6, MAXN = 780, CUP = { x: 420, w: 176, y: 446 }, rOf = w => Math.cbrt(r0 ** 3 + w * (r1 ** 3 - r0 ** 3)), ballR = n => 5.6 * Math.sqrt(n) + 6;
  class Snow {
    constructor() { this.P = []; this.W = []; this.B = []; this.D = []; this.F = new Map(); this.ev = []; this.wet = 0; this.cup = true; this.t = 0; }
    count() { return this.P.length + this.B.reduce((s, b) => s + b.n, 0); }
    add(x, y, w = 0) { if (this.count() >= MAXN) return false; this.P.push({ x: x + (Math.random() - .5) * 16, y, ox: x, oy: y - 3, w, r: rOf(w), s: 0, z: Math.random() }); return true; }
    water(x, y) { this.W.push({ x: x + (Math.random() - .5) * 14, y, vy: 4, k: 'w' }); }
    salt(x, y) { this.W.push({ x: x + (Math.random() - .5) * 26, y, vy: 3, k: 's' }); }
    get vol() { return this.P.reduce((s, p) => s + p.r * p.r, 0) / 30; }
    ballAt(x, y, pad = 6) { return [...this.B].reverse().find(b => Math.hypot(b.x - x, b.y - y) < b.R + pad); }
    down(id, x, y) {
      let b = this.ballAt(x, y); if (b) { if (b.held) return ''; this.unweld(b); b.held = id; this.F.set(id, { x, y, b, dx: b.x - x, dy: b.y - y }); return 'ball'; }
      const g = this.P.filter(p => Math.hypot(p.x - x, p.y - y) < 54); if (!g.length) { this.F.set(id, { x, y }); return ''; }
      const ok = g.filter(p => p.w > .3 && !p.s); if (ok.length < 6) { g.forEach(p => { p.ox = p.x - (Math.random() - .5) * 8; p.oy = p.y + Math.random() * 6; }); this.F.set(id, { x, y }); return 'dry'; }
      b = { x, y, ox: x, oy: y, n: 0, R: 6, held: id, a: 0, deco: [], z: Math.random() }; this.B.push(b); this.F.set(id, { x, y, b, dx: 0, dy: 0 }); this.eat(b, ok); return 'scoop';
    }
    eat(b, l) { const s = new Set(l); b.n += l.length; b.R = ballR(b.n); this.P = this.P.filter(p => !s.has(p)); }
    move(id, x, y) { const f = this.F.get(id); if (f) { f.x = x; f.y = y; } }
    up(id) { const f = this.F.get(id); this.F.delete(id); if (f && f.b) f.b.held = 0; }
    unweld(b) { b.on = null; }
    burst(b, v = 6) { this.B = this.B.filter(o => o !== b); this.B.forEach(o => { if (o.on === b) o.on = null; }); b.deco.forEach(d => { this.D.push({ k: d.k, x: b.x + d.dx, y: b.y + (d.k === 'hat' ? -b.R : d.dy), vy: -4 }); }); for (let i = 0; i < b.n; i++) { const a = Math.random() * 7, d = Math.sqrt(Math.random()) * b.R, p = { x: b.x + Math.cos(a) * d, y: b.y + Math.sin(a) * d, w: 1, r: r1 * .8, s: 0, z: Math.random() }; p.ox = p.x - Math.cos(a) * v * Math.random() - (b.x - b.ox) * .3; p.oy = p.y - Math.sin(a) * v * Math.random() + v * .7; this.P.push(p); } this.ev.push('burst'); }
    hatAt(x, y) {
      let head = null, distance = Infinity;
      for (const b of this.B) {
        if (this.B.some(o => o.on === b && o.y < b.y)) continue;
        const dx = Math.abs(x - b.x), dy = y - (b.y - b.R);
        const d = Math.hypot(dx, dy);
        if (dx <= Math.max(40, b.R * .75) && dy >= -55 && dy <= Math.max(35, b.R) && d < distance) {
          head = b; distance = d;
        }
      }
      return head;
    }
    /** 裝飾:放在雪球上就黏住,不然掉到桌上 */
    deco(k, x, y) {
      const b = k === 'hat' ? this.hatAt(x, y) : this.ballAt(x, y, 26);
      if (b) {
        if (k === 'hat') b.deco = b.deco.filter(d => d.k !== 'hat');
        b.deco.push({ k, dx: k === 'hat' ? 0 : x - b.x, dy: k === 'hat' ? -b.R : y - b.y });
        this.ev.push('stick');
      } else this.D.push({ k, x, y, vy: 0 });
      return !!b;
    }
    walls(p, r) {
      if (this.cup) { const a = CUP.x - CUP.w / 2, b = CUP.x + CUP.w / 2, inn = p.ox > a && p.ox < b, low = p.y > CUP.y; if (low && inn) { if (p.x < a + r + 5) p.x = a + r + 5; if (p.x > b - r - 5) p.x = b - r - 5; if (p.y > FLOOR - 8 - r) p.y = FLOOR - 8 - r; } else if (low) { if (p.ox <= a && p.x > a - r - 3) p.x = a - r - 3; if (p.ox >= b && p.x < b + r + 3) p.x = b + r + 3; } }
      if (p.x < L0 - 10 + r) p.x = L0 - 10 + r; if (p.x > R0 + 10 - r) p.x = R0 + 10 - r; if (p.y > FLOOR - r) { p.y = FLOOR - r; p.x = p.ox + (p.x - p.ox) * .4; }
    }
    step() {
      const P = this.P, slush = this.wet > 110; this.t++; let grow = 0;
      for (const p of P) {
        const vx = clamp((p.x - p.ox) * .985, -16, 16), vy = clamp((p.y - p.oy) * .985, -16, 16), still = Math.hypot(vx, vy) < .22 && p.c;
        p.ox = p.x; p.oy = p.y; if (!still) { p.x += vx; p.y += vy; } p.y += .3; p.c = 0;
        const to = p.s ? r0 + .8 : rOf(p.w); if (Math.abs(to - p.r) > .02) { p.r += (to - p.r) * .09; if (to - p.r > .8) { grow++; if (Math.random() < .05) p.oy += 2.2; } }
      }
      for (let it = 0; it < 4; it++) {
        const each = grid(P, r1 * 2 + 1);
        for (let i = 0; i < P.length; i++) {
          each(i, j => { const a = P[i], b = P[j], dx = b.x - a.x, dy = b.y - a.y, R = (a.r + b.r) * .94, d2 = dx * dx + dy * dy; if (d2 >= R * R) return; const d = Math.sqrt(d2) || .01, o = (R - d) * .5, nx = dx / d, ny = dy / d, ma = b.r / (a.r + b.r), mb = 1 - ma; a.x -= nx * o * 2 * ma * .9; a.y -= ny * o * 2 * ma * .9; b.x += nx * o * 2 * mb * .9; b.y += ny * o * 2 * mb * .9; a.c = b.c = 1;
            const tx = -ny, ty = nx, rel = ((b.x - b.ox) - (a.x - a.ox)) * tx + ((b.y - b.oy) - (a.y - a.oy)) * ty, fr = clamp(rel, -o * 2 - .12, o * 2 + .12) * (slush ? .08 : .42); a.x += tx * fr * .5; a.y += ty * fr * .5; b.x -= tx * fr * .5; b.y -= ty * fr * .5; });
          const a = P[i]; for (const b of this.B) { const dx = a.x - b.x, dy = a.y - b.y, R = a.r + b.R - 3, d = Math.hypot(dx, dy) || .01; if (d < R) { a.x += dx / d * (R - d); a.y += dy / d * (R - d); a.c = 1; } } if (a.y > FLOOR - a.r - .5) a.c = 1; this.walls(a, a.r);
        }
      }
      // 雪球
      for (const b of this.B.slice()) {
        if (!this.B.includes(b)) continue;
        if (b.held) { const f = this.F.get(b.held); b.ox = b.x; b.oy = b.y; b.x += (f.x + f.dx - b.x) * .5; b.y += (f.y + f.dy - b.y) * .5; b.y = Math.min(b.y, FLOOR - b.R); b.x = clamp(b.x, L0 + b.R - 10, R0 - b.R + 10); const mv = Math.hypot(b.x - b.ox, b.y - b.oy); b.a += (b.x - b.ox) / b.R; if (mv > 1.2 && b.R < 96) { const l = this.P.filter(p => p.w > .3 && !p.s && Math.hypot(p.x - b.x, p.y - b.y) < b.R + p.r + 5).slice(0, 5); if (l.length) { this.eat(b, l); this.ev.push('roll'); } } if (slush && Math.random() < .012) { this.B = this.B.filter(o => o !== b); b.held = 0; this.F.forEach(f => { if (f.b === b) f.b = null; }); this.burst(b, 1); this.ev.push('mush'); } continue; }
        if (b.on) { if (b.on.floor) continue; if (this.B.includes(b.on)) { b.ox = b.x; b.oy = b.y; b.x = b.on.x + b.wx; b.y = b.on.y + b.wy; continue; } b.on = null; }
        const vx = clamp((b.x - b.ox) * .99, -24, 24), vy = clamp((b.y - b.oy) * .99 + .5, -24, 24); b.ox = b.x; b.oy = b.y; b.x += vx; b.y += vy; if (b.x < L0 + b.R - 10) b.x = L0 + b.R - 10; if (b.x > R0 - b.R + 10) b.x = R0 - b.R + 10;
        const sp = Math.hypot(vx, vy), o = this.B.find(o => o !== b && !(o.on === b) && Math.hypot(o.x - b.x, o.y - b.y) < o.R + b.R - 5), hit = o || b.y > FLOOR - b.R || (sp > 9 && (b.x <= L0 + b.R - 9 || b.x >= R0 - b.R + 9));
        if (!hit) continue; if (sp > 13) { this.burst(b, sp * .6); if (o && !o.held && sp > 18) this.burst(o, sp * .4); continue; }
        if (o) { const dx = b.x - o.x, dy = b.y - o.y, d = Math.hypot(dx, dy) || 1, R = (o.R + b.R) * .9; b.x = o.x + dx / d * R; b.y = o.y + dy / d * R; if (b.y < o.y) { b.on = o; b.wx = b.x - o.x; b.wy = b.y - o.y; this.ev.push('stick'); this.B.sort((p, q) => (p === o ? -1 : 0) - (q === o ? -1 : 0)); } else b.ox = b.x; }
        else { b.y = FLOOR - b.R + 3; b.on = { floor: 1 }; this.ev.push('land'); }
      }
      // 水和鹽
      this.W = this.W.filter(d => {
        d.vy += .4; d.y += d.vy;
        if (d.k === 's') { const b = this.ballAt(d.x, d.y, 0); if (b) { b.n -= 3; b.R = ballR(Math.max(1, b.n)); this.wet += .6; this.ev.push('melt'); if (b.n < 8) this.burst(b, 1); return false; } const l = this.P.filter(p => p.w > .1 && !p.s && Math.hypot(p.x - d.x, p.y - d.y) < 22).slice(0, 4); if (l.length) { l.forEach(p => { p.s = 1; this.wet += p.w * .22; }); this.ev.push('melt'); return false; } return d.y < FLOOR; }
        const l = this.P.filter(p => p.w < 1 && !p.s && Math.hypot(p.x - d.x, p.y - d.y) < 15 + p.r); if (l.length) { l.sort((a, b) => a.w - b.w).slice(0, 4).forEach(p => { p.w = Math.min(1, p.w + .3); }); return false; }
        if (d.y < FLOOR - 6) return true; const n = this.P.filter(p => p.w < 1 && !p.s).sort((a, b) => Math.abs(a.x - d.x) - Math.abs(b.x - d.x)).slice(0, 4).filter(p => Math.abs(p.x - d.x) < 150); if (n.length) n.forEach(p => { p.w = Math.min(1, p.w + .3); }); else this.wet += 1; return false;
      });
      this.wet = Math.min(this.wet, 320); for (const d of this.D) { d.vy += .5; d.y = Math.min(FLOOR - 12, d.y + d.vy); if (d.y >= FLOOR - 12) d.vy = 0; }
      if (grow > 8) this.ev.push('grow'); this.grow = grow;
    }
  }
  window.GOO = { Slime, Snow, FLOOR, L0, R0, H, CUP, TRAY };
})();
