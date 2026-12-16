'use strict';
/* ===== 虎頭蜂來了!進階篇的機關(第 49 關以後)=====
   hornet.js 在 4 個地方呼叫 HN.EX:建立世界(world)、蜂的迴圈之前(pre)、每隻蜂挑目標(wasp)、物理步之後(post)。
   關卡裡沒有這些機關時,每個掛鉤都什麼都不做,前 48 關的結果完全不變(tools/hn_check.js 比對快照)。
   - 不會動的機關(彈簧菇、蹺蹺板的支架……)加進 HN.sol:畫線、蜂的距離場、煙都把它們當地形。
   - 「碰到就掉」的機關(吊著的石頭、卡在樹上的樹枝):一開始固定不動,畫的線碰到才放開。孩子只要畫線就能觸發。
   - 全部用關卡的固定亂數(W.R),同樣的畫法結果一定一樣,hn_check 才驗得了。 */
HN.QR = 170;        // 震動:蜂窩感應圈的半徑(像素)
HN.BOUNCE = 640;    // 彈簧菇把東西彈起來的速度(像素/秒)
HN.TOUCH = HN.LW + 6;      // 線離「碰到就掉」的機關多近算碰到(畫在禁畫區邊上就算)
HN.DET = 100;       // 淺色防風布蓋住小鰻時,蜂要飛到這麼近才發現小鰻
HN.WET = 3;         // 被陣雨打濕的蜂,幾秒後晒乾再飛
HN.BALL = 1.5;      // 東方蜂用熱球包住虎頭蜂幾秒
HN.HAWK = 260;      // 東方蜂鷹飛的速度(像素/秒)
HN.SCENT = 180;     // 豬籠草花蜜的味道飄多遠
HN.ESC = .25;       // 豬籠草裡有 2 隻以上時,每秒有幾成機率逃出 1 隻
HN.WEB = 4;         // 一張蜘蛛網最多黏幾隻
HN.EAT = 3;         // 蜂停下來吃熟果幾秒(每隻只吃一次)
HN.FRUIT = 170;     // 熟果的味道飄多遠
HN.SHAKE = 1.2;
HN.HBR = 140;       // 東方蜂蜂箱:飛到這麼近的虎頭蜂才會被吸引過去
HN.VMAX = 600;      // 蜂被撞飛時的速度上限(像素/秒;一步 10 像素,比線和蜂的厚度小)     // 枯樹枝被線碰到,搖幾秒才掉下來

/* ---------- 固定的機關 → 地形 ---------- */
const hnExSol = L => L._xs || (L._xs = [
  ...(L.shrooms || []).flatMap(m => [[m.x - m.w / 2, m.y, m.w, 22], ...(m.y + 22 < 450 ? [[m.x - 9, m.y + 22, 18, 450 - m.y - 22]] : [])]),      // 彈簧菇:傘(頂端 y)+ 柄
  ...(L.saws || []).map(s => [s.x - 5, s.y + 18, 10, Math.max(4, 450 - s.y - 18)]),      // 蹺蹺板的支架(支點在 s.x, s.y)
  ...(L.hboxes || []).map(b => [b.x - 28, b.y - 46, 56, 46]),      // 東方蜂蜂箱(底部在 b.y)
  ...(L.hawk ? L.hawk.trees.map(([x, y]) => [x - 12, y, 24, 450 - y]) : []),      // 蜂鷹停的樹(樹幹;樹冠只是畫面)
  ...(L.pits || []).map(q => [q.x - 22, q.y - 80, 44, 80])      // 豬籠草的籠子(底部在 q.y,籠口在上面)
]);
const hnSol0 = HN.sol; HN.sol = L => { const x = hnExSol(L); return x.length ? hnSol0(L).concat(x) : hnSol0(L); };
// 禁畫區:吊著的石頭周圍(和滾石一樣 r+10)
const hnHang0 = h => { const a = (h.a || 0) * Math.PI / 180; return [h.x + Math.sin(a) * h.len, h.y + Math.cos(a) * h.len]; };
const hnExZones = L => L._xz || (L._xz = [...(L.hangs || []).map(h => [...hnHang0(h), h.r + 10]), ...(L.fruits || []).map(f => [f.x, f.y, f.r + 8]), ...(L.balloons || []).map(b => [b.x, b.y, 34])]);
const hnZones0 = HN.zones; HN.zones = L => { const x = hnExZones(L); return x.length ? hnZones0(L).concat(x) : hnZones0(L); };
// 不能畫在會動的機關上面:蹺蹺板的板子
const hnCut0 = HN.cut; HN.cut = (L, prev, x, y) => hnCut0(L, prev, x, y) || [...(L.saws || []).map(s => ({ x: s.x, y: s.y, w: s.w, h: 14, a: s.a || 0 })), ...(L.tarps || []).map(t => ({ x: t.x, y: t.y, w: t.w, h: 8, a: 0 }))].some(o => hnInBox(o, x, y, 8));      // 不能畫在蹺蹺板、防風布上面

/* ---------- 小工具 ---------- */
// 線上離 (x, y) 最近的距離
const hnStDist = (st, x, y) => { const P = HN.strokePts(st); let d = 1e9; for (let i = 0; i + 1 < P.length; i++) if (st.sg[i].alive) d = Math.min(d, HN.segPt(x, y, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1])[0]); return d; };
const hnTouch = (W, f) => W.strokes.some(st => f(st));
// 轉過的長方形(中心 o.x, o.y,角度 o.a)的四個角
const hnCorners = o => { const c = Math.cos(o.a), s = Math.sin(o.a); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [o.x + c * u * o.w / 2 - s * v * o.h / 2, o.y + s * u * o.w / 2 + c * v * o.h / 2]); };
const hnInBox = (o, x, y, m) => { const c = Math.cos(-o.a), s = Math.sin(-o.a), dx = x - o.x, dy = y - o.y; return Math.abs(c * dx - s * dy) < o.w / 2 + m && Math.abs(s * dx + c * dy) < o.h / 2 + m; };
const hnKill = (W, w, k) => { w.alive = false; W[k] = (W[k] || 0) + 1; W.puffs.push([w.x, w.y, W.t]); };
const hnRelease = o => { o.held = 0; o.b.setType('dynamic'); o.b.setAwake(true); };
// 正在碰地形、而且沒有壓在畫的線上:落在線上的東西不算「重重落地」
const hnOnTer = b => { let ter = 0; for (let e = b.getContactList(); e; e = e.next) { if (!e.contact.isTouching()) continue; const ts = [e.contact.getFixtureA(), e.contact.getFixtureB()].map(f => (f.getUserData() || {}).t); if (ts.includes('seg')) return false; if (ts.includes('ter')) ter = 1; } return !!ter; };      // 同時壓在線上 = 線當軟墊
const hnStop = w => { w.b.setLinearVelocity({ x: 0, y: 0 }); };
// 往某個點飛:看得到就直直飛,看不到就照那個點的距離場繞路
const hnGo = (W, w, x, y, d) => { if (HN.los(W, w.x, w.y, x, y) || !d) return [x - w.x, y - w.y]; const n = hnNext(d, w.x, w.y); return [n[0] - w.x, n[1] - w.y]; };
const hnReach = (d, x, y) => { const [c, r] = hnCell(x, y); return d ? d[r * HN.cols + c] : 9999; };
const hnRain = (W, z) => { const t = W.t / 1000 - (z.t0 || 0), p = z.on + z.off; return t >= 0 && t % p < z.on; };
// 誘餌的目標點要在空中(貼著地形的格子在距離場裡走不到):蜂箱門口旁邊、豬籠草籠口上方
const hnBoxIn = b => [b.x + b.side * 56, b.y - 40];
const hnHid = (W, e) => W.objs.some(o => o.k === 'tarp' && Math.abs(o.a) < .6 && Math.abs(o.x - e.x) < o.w / 2 - 8 && o.y > e.y - 64 - 80 && o.y < e.y - 62);      // 防風布蓋在小鰻頭上

HN.EX = {
  world(W) {
    const L = W.L, P = HN.PX, pw = W.pw;
    Object.assign(W, { hangKill: 0, bounceKill: 0, branchKill: 0, quake: 0, qfx: [], pop: 0, wet: 0, heat: 0, hawkKill: 0, dig: 0, homeN: 0, webN: 0, eatN: 0, xd: {},
      balloons: [], hboxes: (L.hboxes || []).map(b => Object.assign({ n: 0, cap: 4, side: -1 }, b)), pits: (L.pits || []).map(q => ({ x: q.x, y: q.y, my: q.y - 110, in: [] })),
      webs: (L.webs || []).map(z => Object.assign({ ws: [], n: 0, broken: 0 }, z)), fruits: [], hawk: L.hawk ? { at: L.hawk.at || 0, hive: L.hawk.hive || 0, fly: 0, x: L.hawk.trees[L.hawk.at || 0][0], y: L.hawk.trees[L.hawk.at || 0][1] - 30 } : null });
    // 蹺蹺板:板子繞著支點轉(可以轉的角度有上限,像真的蹺蹺板碰到地面)
    (L.saws || []).forEach(s => {
      const a = s.a || 0, b = pw.createBody({ type: 'dynamic', position: hnV(s.x, s.y), angle: a, angularDamping: .2 }), o = { k: 'saw', b, x: s.x, y: s.y, w: s.w, h: 14, a, moved: 0, x0: s.x };
      b.createFixture(Object.assign({ shape: new planck.Box(s.w / 2 / P, 7 / P) }, hnFx('OBJ', { t: 'obj', o }, { density: s.den || .3, friction: .7, restitution: .05 })));
      const pin = pw.createBody({ position: hnV(s.x, s.y) }), lim = s.lim || .45;
      pw.createJoint(new planck.RevoluteJoint({ enableLimit: true, lowerAngle: -lim, upperAngle: lim }, pin, b, hnV(s.x, s.y)));
      W.objs.push(o);
    });
    // 吊著的石頭:繩子掛在天花板,一開始被拉到旁邊固定住;畫的線碰到石頭或繩子就放開,盪過去
    (L.hangs || []).forEach(h => {
      const [rx, ry] = hnHang0(h), b = pw.createBody({ type: 'static', position: hnV(rx, ry), angularDamping: .05, gravityScale: HN.RG }), r = { b, r: h.r, dead: 0, x: rx, y: ry, a: 0, sp: 0, hang: h, held: 1 };
      b.createFixture(Object.assign({ shape: new planck.Circle(h.r / P) }, hnFx('ROCK', { t: 'rock', r }, { density: HN.RD, friction: .6, restitution: HN.RR })));
      pw.createJoint(new planck.DistanceJoint({ frequencyHz: 0, dampingRatio: 0 }, pw.createBody({ position: hnV(h.x, h.y) }), b, hnV(h.x, h.y), hnV(rx, ry)));
      W.rocks.push(r);
    });
    // 黑色氣球:綁在地上,往上飄;蜂會先去咬它,咬破就沒用了
    (L.balloons || []).forEach(q => {
      const b = pw.createBody({ type: 'dynamic', position: hnV(q.x, q.y), gravityScale: -.4, linearDamping: 1.5, angularDamping: 1 }), bl = { b, x: q.x, y: q.y, r: 24, hp: q.hp || 2, ax: q.x, ay: q.ay || 450 };
      b.createFixture(Object.assign({ shape: new planck.Circle(24 / P) }, hnFx('OBJ', { t: 'bal', bl }, { density: .2, friction: .3, restitution: .3 })));
      pw.createJoint(new planck.RopeJoint({ maxLength: (bl.ay - q.y) / P }, pw.createBody({ position: hnV(bl.ax, bl.ay) }), b, hnV(bl.ax, bl.ay), hnV(q.x, q.y)));
      W.balloons.push(bl);
    });
    // 淺色防風布:很輕的白布板(放在 objs 裡,蜂推得動、會擋路)
    (L.tarps || []).forEach(t => {
      const b = pw.createBody({ type: 'dynamic', position: hnV(t.x, t.y), angularDamping: .3 }), o = { k: 'tarp', b, x: t.x, y: t.y, w: t.w, h: 8, a: 0, moved: 0, x0: t.x, hold: t.hold };
      b.createFixture(Object.assign({ shape: new planck.Box(t.w / 2 / P, 4 / P) }, hnFx('OBJ', { t: 'obj', o }, { density: .25, friction: .9, restitution: .02 })));
      W.objs.push(o);
    });
    // 熟果:掛在樹上,畫的線碰到就掉下來、會滾;停下來以後,附近的蜂會停下來吃
    (L.fruits || []).forEach(q => {
      const b = pw.createBody({ type: 'static', position: hnV(q.x, q.y), angularDamping: .4 }), f = { b, x: q.x, y: q.y, r: q.r || 16, a: 0, held: 1, still: 0, ok: 0, sp: 0, fx: q.x, fy: q.y };
      b.createFixture(Object.assign({ shape: new planck.Circle(f.r / P) }, hnFx('OBJ', { t: 'fruit', f }, { density: 1, friction: .6, restitution: .3 })));
      W.fruits.push(f);
    });
    // 卡在樹上的樹枝、晾著的防風布(hold: 1):固定不動,畫的線碰到,搖一搖才掉下來
    W.objs.forEach(o => { if (o.hold) { o.held = 1; o.b.setType('static'); } });
  },
  pre(W) {
    const L = W.L, dt = HN.DT, F = W.F;
    if (W.fT === W.tick) {      // 距離場剛重算:誘餌(氣球、蜂箱、豬籠草、熟果、回家的蜂窩)也重算
      const blk = j => F.sol[j] || F.obj[j] || F.wal[j], bf = (x, y) => HN.bfs(hnCell(x, y), blk);
      W.xd = { bal: W.balloons.map(b => b.pop ? null : bf(b.x, b.y)), box: W.hboxes.map(b => bf(...hnBoxIn(b))), pit: W.pits.map(q => bf(q.x, q.my)), fruit: W.fruits.map(f => f.ok ? bf(f.x, f.y) : null), home: W.dig ? bf(W.hives[W.hawk.hive].x, W.hives[W.hawk.hive].y) : null };
    }
    if (L.tarps) { W.hidE = HN.eels(L).map(e => hnHid(W, e)); W.hid = W.hidE.every(Boolean); }      // 每隻花園鰻都被蓋住,蜂才會找不到
    // 東方蜂鷹:飛向蜂窩,路上碰到的蜂都被趕走;挖到蜂窩以後,蜂窩不再放蜂,外面的蜂飛回去保護蜂窩
    const k = W.hawk;
    if (k && k.fly && !W.dig) {
      const h = W.hives[k.hive], d = Math.hypot(h.x - k.x, h.y - k.y), s = HN.HAWK * dt;
      if (d <= s + 4) { k.x = h.x; k.y = h.y - 20; W.dig = 1; } else { k.x += (h.x - k.x) / d * s; k.y += (h.y - k.y) / d * s; }
      W.wasps.forEach(w => { if (w.alive && w.inPit == null && Math.hypot(w.x - k.x, w.y - k.y) < 34) hnKill(W, w, 'hawkKill'); });
    }
    if (W.dig) { const h = W.hives[k.hive]; h.q = h.q.map(t => t + dt * 1000); }
  },
  wasp(W, w) {
    const L = W.L, dt = HN.DT;
    if (w.inPit != null) return true;      // 在豬籠草裡面
    if (w.ball > 0) { w.ball -= dt; hnStop(w); if (w.ball <= 0) hnKill(W, w, 'heat'); return true; }      // 被熱球包住,1.5 秒後就不動了
    if (w.web != null) { hnStop(w); return true; }      // 黏在蜘蛛網上
    if (w.wet > 0) { w.wet -= dt; if (w.wet <= 0) w.b.setGravityScale(0); return true; }      // 濕答答,掉在地上晒乾
    if (w.eat > 0) { w.eat -= dt; hnStop(w); if (w.eat <= 0) w.ate = 1; return true; }      // 停下來吃熟果
    if (w.nop > 0) w.nop -= dt;
    // 陣雨:雨區裡的蜂被打濕,掉下去
    for (const z of L.rains || []) if (hnRain(W, z) && w.x > z.x && w.x < z.x + z.w && w.y > 90) { w.wet = HN.WET; w.b.setGravityScale(1); if (!w.wt) { w.wt = 1; W.wet++; } return true; }
    // 蜘蛛網:撞上就黏住,一張網最多 4 隻,網破了就全部飛走
    for (const z of W.webs) if (!z.broken && z.n < HN.WEB && w.x > z.x && w.x < z.x + z.w && w.y > z.y && w.y < z.y + z.h) { w.web = z; z.ws.push(w); z.n++; if (!w.wst) { w.wst = 1; W.webN++; } hnStop(w); return true; }
    const X = W.xd, [ecx, ecy] = HN.eelT(W, w.x, w.y);
    // 蜂鷹挖到蜂窩:那個蜂窩的蜂飛回去
    if (W.dig && w.hi === W.hawk.hive) { const h = W.hives[w.hi]; if (Math.hypot(w.x - h.x, w.y - h.y) < 30) { w.alive = false; W.homeN++; return true; } return hnGo(W, w, h.x, h.y, X.home); }
    // 豬籠草:聞得到(180 像素內)、飛得到,就飛去籠口,碰到就滑進去
    let best = null; const pick = (x, y, d, f) => { const v = hnReach(d, w.x, w.y); if (v < 9999 && (!best || v < best.v)) best = { x, y, d, v, f }; };
    if (!(w.nop > 0)) W.pits.forEach((q, i) => { if (Math.hypot(w.x - q.x, w.y - q.my) < HN.SCENT) pick(q.x, q.my, X.pit && X.pit[i], () => { w.inPit = i; q.in.push(w); w.x = q.x; w.y = q.y - 40; w.b.setPosition(hnV(w.x, w.y)); w.b.setLinearVelocity({ x: 0, y: 0 }); w.b.setActive(false); }); });
    if (!best && !w.ate) W.fruits.forEach((f, i) => { if (f.ok && Math.hypot(w.x - f.x, w.y - f.y) < HN.FRUIT) pick(f.x, f.y - f.r, X.fruit && X.fruit[i], () => { w.eat = HN.EAT; if (!w.et) { w.et = 1; W.eatN++; } }); });
    if (!best) { const dE = hnReach(W.F.d2, w.x, w.y);      // 比的是「不管畫的線」到小鰻的距離:把小鰻包起來不會讓蜂箱變得比較近
      W.hboxes.forEach((b, i) => { const [ex, ey] = hnBoxIn(b), v = hnReach(X.box && X.box[i], w.x, w.y); if (b.n < b.cap && v < dE && Math.hypot(w.x - ex, w.y - ey) < HN.HBR) pick(ex, ey, X.box && X.box[i], () => { b.n++; w.ball = HN.BALL; }); }); }
    if (!best) W.balloons.forEach((b, i) => { if (!b.pop) pick(b.x, b.y, X.bal && X.bal[i], null); });
    if (best) { if (best.f && Math.hypot(w.x - best.x, w.y - best.y) < 26) { best.f(); hnStop(w); return true; } return hnGo(W, w, best.x, best.y, best.d); }
    // 防風布蓋住小鰻:沒飛到很近就看不到小鰻,繞著自己的蜂窩巡邏
    if (W.hid && Math.hypot(w.x - ecx, w.y - ecy) > HN.DET) { const h = W.hives[w.hi], a = W.t / 1000 * 1.4 + w.ph; return hnGo(W, w, h.x + Math.cos(a) * 90, h.y + Math.sin(a) * 60, null); }
  },
  post(W) {
    const L = W.L, P = HN.PX, dt = HN.DT, vm = HN.VMAX / P;
    // 被蹺蹺板、石頭撞飛的蜂:速度有上限,一步不會飛過一條線的厚度(不會穿牆)
    W.wasps.forEach(w => { if (!w.alive || !w.b) return; const v = w.b.getLinearVelocity(), m = Math.hypot(v.x, v.y); if (m > vm) w.b.setLinearVelocity({ x: v.x * vm / m, y: v.y * vm / m }); });
    // 氣球被蜂咬:碰著它的蜂越多,破得越快
    W.balloons.forEach(b => { if (b.pop) return; const p = b.b.getPosition(); b.x = p.x * P; b.y = p.y * P;
      W.wasps.forEach(w => { if (w.alive && Math.hypot(w.x - b.x, w.y - b.y) < b.r + HN.WR + 5) b.hp -= dt; });
      if (b.hp <= 0) { b.pop = 1; W.pop++; W.pw.destroyBody(b.b); W.puffs.push([b.x, b.y, W.t]); W.dirty = true; } });
    // 熟果:掉下來、停穩了才有香味
    W.fruits.forEach(f => { if (f.held) { if (hnTouch(W, st => hnStDist(st, f.x, f.y) < f.r + HN.TOUCH)) hnRelease(f); return; }
      const p = f.b.getPosition(); f.x = p.x * P; f.y = p.y * P; f.a = f.b.getAngle(); f.still = hnSpeed(f.b) < 12 ? f.still + dt : 0; if (!f.ok && f.still > .4) { f.ok = 1; W.dirty = true; } });
    // 蜂鷹:線碰到牠停的那棵樹,牠就飛去挖蜂窩
    const k = W.hawk; if (k && !k.fly) { const [tx, ty] = L.hawk.trees[k.at]; if (hnTouch(W, st => HN.strokePts(st).some(p => Math.hypot(p[0] - tx, p[1] - ty + 10) < 46 || HN.circleRect(p[0], p[1], [tx - 12, ty, 24, 450 - ty])[0] < HN.TOUCH))) k.fly = 1; }
    // 豬籠草:裡面有 2 隻以上就會擠,偶爾逃出 1 隻(籠口上面有線擋住就逃不掉)
    W.pits.forEach(q => { q.in = q.in.filter(w => w.alive); if (q.in.length < 2 || W.R() >= HN.ESC * dt) return;
      if (W.strokes.some(st => hnStDist(st, q.x, q.y - 100) < 30)) return;      // 籠口上方有線擋住
      const w = q.in.shift(); w.inPit = null; w.nop = 2.5; w.x = q.x; w.y = q.my; w.b.setActive(true); w.b.setPosition(hnV(w.x, w.y)); w.b.setLinearVelocity({ x: 0, y: -300 / P }); W.pitEsc = (W.pitEsc || 0) + 1; });
    // 蜘蛛網:又重又快的線、石頭砸到就破,黏住的蜂全部飛走
    W.webs.forEach(z => { if (z.broken) return; const inZ = (x, y, m) => x > z.x - m && x < z.x + z.w + m && y > z.y - m && y < z.y + z.h + m;
      if (W.strokes.some(st => st.sp > 170 && HN.strokePts(st).some(p => inZ(p[0], p[1], HN.LW))) || W.rocks.some(r => !r.dead && !r.held && r.sp > 70 && inZ(r.x, r.y, r.r))) { z.broken = 1; z.ws.forEach(w => { w.web = null; }); z.ws = []; } });
    // 碰到就掉
    W.rocks.forEach(r => { if (r.held && hnTouch(W, st => hnStDist(st, r.x, r.y) < r.r + HN.TOUCH || HN.strokePts(st).some(p => HN.segPt(p[0], p[1], r.hang.x, r.hang.y, r.x, r.y)[0] < HN.TOUCH))) hnRelease(r); });
    W.objs.forEach(o => { if (!o.held) return; if (o.shk == null) { if (hnTouch(W, st => HN.strokePts(st).some(p => hnInBox(o, p[0], p[1], HN.TOUCH)))) o.shk = W.t; } else if (W.t - o.shk >= HN.SHAKE * 1000) hnRelease(o); });      // 樹枝碰到先搖一搖
    // 彈簧菇:東西落在菇傘上就被彈起來(0.3 秒內不重複彈)
    (L.shrooms || []).forEach(m => {
      const x0 = m.x - m.w / 2 - 4, x1 = m.x + m.w / 2 + 4, on = (x, y, r) => x > x0 && x < x1 && y + r > m.y - 6 && y + r < m.y + 4;
      const kick = (o, b) => { if (W.t - (o.bt || -1e9) < 300) return; const v = b.getLinearVelocity(); if (v.y < -100 / P) return; b.setLinearVelocity({ x: v.x, y: -HN.BOUNCE / P }); o.bt = W.t; o.bm = 1; W.bn = (W.bn || 0) + 1; };
      W.strokes.forEach(st => { if (HN.strokePts(st).some(p => on(p[0], p[1], HN.LW))) kick(st, st.b); });
      W.rocks.forEach(r => { if (!r.dead && !r.held && on(r.x, r.y, r.r)) kick(r, r.b); });
      W.objs.forEach(o => { if (!o.held && hnCorners(o).some(p => on(p[0], p[1], 0))) kick(o, o.b); });
    });
    // 樹枝掉得快會壓到蜂;砸到小鰻就輸
    W.objs.forEach(o => {
      if (o.k !== 'branch' || o.held || o.sp < 70) return;
      W.wasps.forEach(w => { if (w.alive && hnInBox(o, w.x, w.y, HN.WR + 6)) { w.kb = o; hnKill(W, w, 'branchKill'); } });
      if (o.sp > 45 && hnCorners(o).concat([[o.x, o.y]]).some(p => HN.eelRects(L).some(E => HN.circleRect(p[0], p[1], E)[0] < 4))) W.lost = W.lost || 'branch';
    });
    // 壓死蜂的是誰:吊著的石頭、彈簧菇彈起來的東西(2 秒內)
    W.wasps.forEach(w => { if (w.alive || !w.kb || w.kd) return; w.kd = 1; if (w.kb.hang) W.hangKill++; if (w.kb.bm && W.t - w.kb.bt < 2000) W.bounceKill++; });
    // 震動:又重又快的東西(石頭、樹枝、紙箱)重重落地,落在蜂窩的感應圈裡,蜂窩就發出警戒
    if (L.quake) {
      const hit = (o, v0, b, r) => { if (v0 < 150 || hnSpeed(b) > v0 * .5 || W.t - (o.qt || -1e9) < 500 || !hnOnTer(b)) return; o.qt = W.t; W.qfx.push([o.x, o.y, W.t]);
        W.hives.forEach(h => { if (Math.hypot(h.x - o.x, h.y - o.y) < HN.QR && HN.alarm(W, h)) W.quake++; }); };
      W.rocks.forEach(r => { if (!r.dead && !r.held) hit(r, r.sp, r.b, r.r); });
      W.objs.forEach(o => { if (!o.held && o.k !== 'saw') hit(o, o.sp, o.b, Math.max(o.w, o.h) / 2); });
    }
  }
};
const hnStats0 = HN.stats;
HN.stats = (W, cl) => Object.assign(hnStats0(W, cl), { hangKill: W.hangKill || 0, bounceKill: W.bounceKill || 0, branchKill: W.branchKill || 0, quake: W.quake || 0,
  balloons: (W.balloons || []).length, pop: W.pop || 0, wet: W.wet || 0, heat: W.heat || 0, hawkKill: W.hawkKill || 0, dig: W.dig || 0, homeN: W.homeN || 0,
  pitN: (W.pits || []).reduce((a, q) => a + q.in.filter(w => w.alive).length, 0), webN: W.webN || 0, webBroken: (W.webs || []).filter(z => z.broken).length, eatN: W.eatN || 0 });      // 豬籠草算「結束時還在籠子裡」的
