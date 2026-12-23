'use strict';
/* ===== 珊瑚礁泡泡魚(泡泡珊瑚射擊):彩色泡泡沿著軌道慢慢游向貝殼洞,每個泡泡裡游著一隻珊瑚礁魚(一種顏色一種魚),破掉時唸出魚的名字。小鰻射出泡泡,同色 3 顆以上連在一起就會破掉。
   點一下(或拖著瞄準再放開)就發射;點小鰻可以交換現在和下一顆的顏色。
   彩珠游進貝殼洞會打破一片珊瑚,珊瑚用完就重新開始這一關(沒有倒數計時)。
   特殊泡泡:💣 炸彈(連旁邊一起炸)、🌿 海草(彩珠變慢)、↩ 倒退(彩珠往回退);岩石隧道裡的彩珠看不到也打不到。 */
const BBL = { R: 19, D: 38, COL: ['#ef5350', '#ffca28', '#42a5f5', '#66bb6a', '#ab47bc'], CN: ['紅', '黃', '藍', '綠', '紫'], IC: { bomb: '💣', slow: '🌿', back: '↩️' } };
// 軌道:控制點用 Catmull-Rom 曲線連起來,每 2 像素取一點,記下累積長度
function bubPath(pts) {
  const out = [], P = [pts[0], ...pts, pts[pts.length - 1]];
  for (let i = 1; i < P.length - 2; i++) for (let t = 0; t < 1; t += .02) {
    const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]], t2 = t * t, t3 = t2 * t;
    out.push([0, 1].map(k => .5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)));
  }
  out.push(pts[pts.length - 1]);
  const pt = [out[0]], len = [0];
  for (let i = 1; i < out.length; i++) { const d = Math.hypot(out[i][0] - pt[pt.length - 1][0], out[i][1] - pt[pt.length - 1][1]); if (d >= 2) { pt.push(out[i]); len.push(len[len.length - 1] + d); } }
  return { pt, len, L: len[len.length - 1] };
}
function bubAt(P, s) {      // 軌道上距離起點 s 的位置
  if (s <= 0) return P.pt[0]; if (s >= P.L) return P.pt[P.pt.length - 1];
  let lo = 0, hi = P.len.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P.len[m] <= s) lo = m; else hi = m; }
  const f = (s - P.len[lo]) / (P.len[hi] - P.len[lo] || 1), a = P.pt[lo], b = P.pt[hi]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
}
const BUB_PATHS = {
  arc: { pts: [[-40, 70], [220, 66], [500, 74], [780, 86], [905, 210], [860, 390], [640, 478], [380, 486], [190, 420], [150, 320]], gun: [500, 270] },
  arc2: { pts: [[1000, 60], [700, 58], [380, 66], [120, 100], [62, 260], [120, 430], [380, 500], [680, 492], [880, 400], [880, 250], [740, 180], [560, 190]], gun: [470, 330] },
  ess: { pts: [[-40, 74], [300, 70], [760, 80], [895, 170], [770, 262], [480, 270], [190, 282], [70, 380], [200, 478], [520, 494], [800, 480]], gun: [470, 172] },
  spiral: { pts: [[1000, 530], [700, 540], [330, 536], [90, 450], [60, 250], [180, 90], [480, 52], [790, 96], [905, 270], [820, 430], [560, 470], [320, 420], [250, 280], [360, 175], [560, 170], [650, 260]], gun: [470, 320] },
  zig: { pts: [[-40, 60], [800, 60], [880, 72], [915, 115], [880, 158], [800, 170], [150, 170], [80, 188], [52, 250], [52, 320], [80, 375], [150, 390], [800, 390], [880, 402], [915, 445], [880, 488], [800, 500], [320, 500]], gun: [480, 280] }
};

// E-2:每種顏色一種礁魚。第 7 關起換第二組魚。k = 身上的記號
const FISH = [
  [{ n: '小丑魚', k: 'band', f: '小丑魚住在海葵的觸手中間,海葵有毒,小丑魚身上有一層黏液保護牠。' }, { n: '蝴蝶魚', k: 'eye', f: '蝴蝶魚的身體扁扁的,有些種類眼睛旁邊有一條黑線,尾巴旁邊還有假眼睛。' }, { n: '藍倒吊', k: 'knife', f: '藍倒吊的尾巴旁邊有像小刀一樣的尖刺,所以又叫刺尾鯛,遇到危險可以保護自己。' }, { n: '鸚哥魚', k: 'beak', f: '鸚哥魚的嘴像鸚鵡的嘴,會啃珊瑚礁上的藻類,還會排出細細的白沙。' }, { n: '花鮨', k: 'fork', f: '花鮨成群游在珊瑚礁上方,吃水裡飄過來的小小浮游生物。' }],
  [{ n: '金鱗魚', k: 'bigeye', f: '金鱗魚眼睛大大的、身體紅紅的,白天躲在洞裡,晚上才出來吃東西。' }, { n: '黃倒吊', k: 'knife', f: '黃倒吊全身黃黃的,喜歡啃食珊瑚礁岩石上的藻類。' }, { n: '藍魔鬼', k: 'dot', f: '藍魔鬼是很小的魚,很會保護自己的小地盤,連比牠大的魚靠近也會趕走。' }, { n: '綠光鰓雀鯛', k: 'fork', f: '綠光鰓雀鯛成群躲在樹枝狀的珊瑚旁邊,有危險就鑽進珊瑚裡。' }, { n: '花鮨', k: 'fork', f: '花鮨成群游在珊瑚礁上方,吃水裡飄過來的小小浮游生物。' }]
];
MGL.bubble = [
  { t: '珊瑚礁泡泡魚:3 種顏色、3 種魚,同色 3 顆連在一起就會破掉', path: 'arc', n: 22, nc: 3, v: 20 },
  { t: '軌道變長了:從右邊游進來,繞一大圈', path: 'arc2', n: 28, nc: 3, v: 22 },
  { t: '第 4 種顏色:綠色泡泡也加入了', path: 'arc', n: 30, nc: 4, v: 22 },
  { t: 'S 形彎道:軌道會左右轉彎', path: 'ess', n: 34, nc: 4, v: 22 },
  { t: '💣 炸彈泡泡:消掉它,旁邊的泡泡會一起炸開', path: 'arc2', n: 34, nc: 4, v: 23, sp: ['bomb'] },
  { t: '🌿 海草泡泡:消掉它,彩珠會變慢一陣子', path: 'ess', n: 36, nc: 4, v: 25, sp: ['slow'] },
  { t: '↩️ 倒退泡泡:消掉它,彩珠會往回退', path: 'arc', n: 38, nc: 4, v: 26, sp: ['back'] },
  { t: '🪨 岩石隧道:彩珠躲進隧道就看不到、也打不到', path: 'arc2', n: 38, nc: 4, v: 24, tun: [[.42, .58]] },
  { t: '🌀 螺旋彎道:軌道繞成一圈一圈', path: 'spiral', n: 40, nc: 4, v: 24, sp: ['bomb', 'slow'] },
  { t: '第 5 種顏色:紫色泡泡出現了', path: 'ess', n: 40, nc: 5, v: 22, sp: ['back'] },
  { t: '之字形軌道加兩個隧道', path: 'zig', n: 42, nc: 4, v: 24, tun: [[.22, .3], [.62, .7]], sp: ['bomb'] },
  { t: '組合挑戰:螺旋、隧道、三種特殊泡泡', path: 'spiral', n: 44, nc: 5, v: 24, tun: [[.3, .4]], sp: ['bomb', 'slow', 'back'] },
  { t: '終極挑戰:之字形、五種顏色、全部機關', path: 'zig', n: 50, nc: 5, v: 26, tun: [[.18, .26], [.5, .58], [.8, .86]], sp: ['bomb', 'slow', 'back'] }
];

// goal = 第 3 顆星的射擊次數(用模擬玩家每關試玩算出來的:認真瞄準大約一半的機會做得到);第 7 關起用第二組魚
const BUB_GOAL = [16, 25, 34, 42, 32, 43, 66, 42, 48, 66, 50, 52, 68];
MGL.bubble.forEach((s, i) => { s.goal = BUB_GOAL[i]; if (i >= 6) s.fs = 1; });
STAR_RULES.bubble = ['全部的泡泡都破掉', '射擊次數不超過目標的 1.5 倍', '射擊次數不超過目標,而且珊瑚都沒有破'];
GAMES.bubble = (play, done, loc, Ls) => {
  const RS = loadResume(); let si = RS ? RS.si : 0; const scs = RS ? RS.scs || [] : [], oks = RS && RS.oks || [true, true];      // oks:每一回合都有達成第 2、3 顆星的條件嗎
  const W = 960, H = 560, R = BBL.R, D = BBL.D, eelIm = eelImage(90);
  play.innerHTML = `<canvas id="cv" style="position:absolute;left:32px;top:56px;touch-action:none;border-radius:24px;border:6px solid #5a4a3a"></canvas><div class="say" id="bbt" style="left:20px;top:0;font-size:22px;padding:0 20px;z-index:3"></div>`;
  const cv = play.querySelector('#cv'), g = hidpi(cv, W, H), bar = play.querySelector('#bbt');
  const learned = {};      // 這一場已經介紹過哪些魚(第一次破掉才說完整知識)
  let sp, P, gun, balls, shots, shot, cur, nxt, aim = -Math.PI / 2, corals, lost, popped, raf, last, stop = false, paused = false, fx, eff, hintAt = 0, hintBall = null, over = false, spawnLeft, intro;
  const tunAt = s => (sp.tun || []).some(([a, b]) => s >= a * P.L && s <= b * P.L);
  const colorsLeft = () => [...new Set(balls.map(b => b.c))];
  const pickColor = () => { const cs = colorsLeft(); return cs.length ? rand(cs) : 0; };
  const info = () => { bar.innerHTML = (Ls.length > 1 ? zh('第' + (si + 1) + '回合') + ' / ' + Ls.length + '　' : '') + '🪸'.repeat(Math.max(0, corals)) + '　' + zh('剩下') + ' ' + (balls.length + spawnLeft) + ' ' + zh('顆') + '　' + zh('射了') + ' ' + shots + '　' + zh('目標') + ' ≤ ' + sp.goal; };
  function load() {
    sp = Ls[si]; const pd = BUB_PATHS[sp.path] || BUB_PATHS.arc; P = bubPath(pd.pts); gun = pd.gun;
    corals = 3 + buff('hp', 0); lost = 0; shots = 0; popped = 0; over = false; fx = []; eff = { slow: 0, back: 0, push: 0 }; hintBall = null;
    reset(); cur = pickColor(); nxt = pickColor(); info();
  }
  function reset() {      // 彩珠全部從起點後面排隊,一開始快速游進來
    const R0 = mulb(sp.n * 7 + (sp.nc || 3) * 131 + (sp.path || '').length), sps = sp.sp || [];
    balls = []; let prev = -1, run = 0;
    for (let i = 0; i < sp.n; i++) {      // 同色最多連 2 顆,一開始不會自己破掉
      let c; do { c = Math.floor(R0() * (sp.nc || 3)); } while (c === prev && run >= 2);
      run = c === prev ? run + 1 : 1; prev = c;
      balls.push({ c, s: -i * D, k: sps.length && i > 3 && R0() < .12 ? sps[Math.floor(R0() * sps.length)] : null });
    }
    spawnLeft = 0; shot = null; intro = true;
  }
  const front = () => balls.length ? balls[0].s : 0;
  const touching = (i, j) => Math.abs(balls[i].s - balls[j].s) <= D + .5;
  function step(dt) {
    if (!balls.length) return;
    const now = vnow(), slow = now < eff.slow ? .4 : 1;
    if (eff.push > 0) { const d = Math.min(eff.push, 600 * dt); eff.push -= d; balls.forEach(b => { b.s -= d; }); }
    else if (now < eff.back) { balls.forEach(b => { b.s -= 70 * dt; }); }
    else {
      const v = intro ? 170 : sp.v * buff('slow', 1) * slow;
      if (intro && front() > P.L * .28) intro = false;
      const n = balls.length; balls[n - 1].s += v * dt;
      for (let i = n - 2; i >= 0; i--) if (balls[i].s < balls[i + 1].s + D) balls[i].s = balls[i + 1].s + D;
    }
    // 缺口兩邊同色:前面那段會被吸回來,碰到就再檢查一次(連鎖)
    for (let i = 0; i < balls.length - 1; i++) {
      const gap = balls[i].s - balls[i + 1].s;
      if (gap > D + .5 && balls[i].c === balls[i + 1].c) {
        let a = i; while (a > 0 && touching(a - 1, a)) a--;
        const mv = Math.min(gap - D, 260 * dt); for (let j = a; j <= i; j++) balls[j].s -= mv;
        if (balls[i].s - balls[i + 1].s <= D + .5) { balls[i].s = balls[i + 1].s + D; checkPop(i + 1, true); return; }
      }
    }
    if (front() >= P.L && !(eff.push > 0)) reach();
  }
  function reach() {      // 彩珠游進貝殼洞
    SND.bad(); const real = perfMiss(); if (real) { corals--; lost++; }
    if (corals <= 0) { toast('珊瑚都被打破了,沒關係,這一關重新開始!', 2600); say('沒關係,重新開始這一關'); load(); return; }      // 整回合重新挑戰,射擊次數也歸零
    balls.shift(); toast(real ? '彩珠游進貝殼洞,打破一片珊瑚!' : '夥伴擋住了這一次!', 2000); eff.push = P.L * .25; info(); if (!balls.length) setTimeout(win, 500);
  }
  function checkPop(m, combo) {
    if (m < 0 || m >= balls.length) return;
    const c = balls[m].c; let a = m, b = m;
    while (a > 0 && balls[a - 1].c === c && touching(a - 1, a)) a--;
    while (b < balls.length - 1 && balls[b + 1].c === c && touching(b, b + 1)) b++;
    if (b - a + 1 < 3) return;
    let from = a, to = b;
    if (balls.slice(a, b + 1).some(x => x.k === 'bomb')) { from = Math.max(0, a - 2); to = Math.min(balls.length - 1, b + 2); }
    const gone = balls.splice(from, to - from + 1); popped += gone.length;
    gone.forEach(x => { const [px, py] = bubAt(P, x.s); fx.push({ x: px, y: py, c: x.c, t: 0 }); });
    if (gone.some(x => x.k === 'slow')) { eff.slow = vnow() + 5000; toast('🌿 海草纏住彩珠,變慢了!'); }
    if (gone.some(x => x.k === 'back')) { eff.back = vnow() + 2600; toast('↩️ 彩珠往回退了!'); }
    if (gone.some(x => x.k === 'bomb')) { SND.bad(); toast('💣 轟!'); }
    const fc = gone.find(x => !x.k) || gone[0], F = FISH[sp.fs ? 1 : 0][fc.c];      // 破掉的泡泡:唸出魚的名字,第一次再說一句知識
    if (F) { const key = (sp.fs ? 1 : 0) + ':' + fc.c; if (!learned[key]) { learned[key] = 1; toast('🐠 ' + F.n + ':' + F.f, 4200); say(F.n + '!' + F.f, 'guide'); } else say(F.n + '!', 'guide'); }
    SND.ok(); if (combo) toast('連鎖!', 900);
    if (!balls.length) setTimeout(win, 500);
    if (!colorsLeft().includes(cur)) cur = pickColor();
    if (!colorsLeft().includes(nxt)) nxt = pickColor();
    info();
  }
  function insertAt(k, x, y, c) {      // 打中第 k 顆:插在它前面或後面(看打中的點比較靠近哪一邊)
    const sF = balls[k].s + D / 2, sB = balls[k].s - D / 2, pF = bubAt(P, sF), pB = bubAt(P, sB);
    let at = Math.hypot(x - pF[0], y - pF[1]) < Math.hypot(x - pB[0], y - pB[1]) ? k : k + 1;
    if (buff('snap', 0) && balls[k].c !== c) {      // 順流衝刺:旁邊一顆同色,就順著水流插到它旁邊
      if (k > 0 && balls[k - 1].c === c) at = k; else if (k + 1 < balls.length && balls[k + 1].c === c) at = k + 1;
    }
    const s = at === k ? balls[k].s + D : balls[k].s;
    balls.splice(at, 0, { c, s, k: null });
    for (let i = at - 1; i >= 0; i--) if (balls[i].s < balls[i + 1].s + D) balls[i].s = balls[i + 1].s + D;
    if (at + 1 < balls.length && balls[at].s - balls[at + 1].s < D) { for (let i = at; i >= 0; i--) balls[i].s += D - (balls[at].s - balls[at + 1].s); }
    checkPop(at, false);
  }
  function fire() {
    if (shot || over || !balls.length) return; shots++;
    shot = { x: gun[0], y: gun[1], vx: Math.cos(aim) * 760 * buff('shot', 1), vy: Math.sin(aim) * 760 * buff('shot', 1), c: cur };
    cur = nxt; nxt = pickColor(); SND.pop(); info();
  }
  function moveShot(dt) {
    if (!shot) return;
    for (let k = 0; k < 4; k++) {
      shot.x += shot.vx * dt / 4; shot.y += shot.vy * dt / 4;
      if (shot.x < -30 || shot.y < -30 || shot.x > W + 30 || shot.y > H + 30) { shot = null; return; }
      for (let i = 0; i < balls.length; i++) {
        const b = balls[i]; if (b.s < 0 || b.s > P.L || tunAt(b.s)) continue;
        const [bx, by] = bubAt(P, b.s); if (Math.hypot(bx - shot.x, by - shot.y) < D - 4) { const c = shot.c, hx = shot.x, hy = shot.y; shot = null; insertAt(i, hx, hy, c); return; }
      }
    }
  }
  function win() {
    if (over) return; over = true; SND.ok(); toast('全部的泡泡都破掉了!', 1800);
    oks[0] = oks[0] && shots <= sp.goal * 1.5; oks[1] = oks[1] && shots <= sp.goal && !lost;
    scs.push(Math.max(0, Math.min(1, sp.goal / Math.max(1, shots)) - lost * .12)); si++;
    setTimeout(() => { if (stop) return; if (si >= Ls.length) done({ sc: scs.reduce((a, b) => a + b, 0) / scs.length, ok: oks, rules: STAR_RULES.bubble }); else { saveResume({ si, scs, oks }); load(); } }, 1400);
  }
  // 瞄準:按住拖曳改方向,放開發射;點小鰻交換顏色
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  let down = null;
  cv.onpointerdown = e => { if (paused) return; try { cv.setPointerCapture(e.pointerId); } catch (x) { } const [x, y] = pos(e); if (Math.hypot(x - gun[0], y - gun[1]) < 52) { [cur, nxt] = [nxt, cur]; SND.pop(); down = null; return; } down = [x, y]; aim = Math.atan2(y - gun[1], x - gun[0]); };
  cv.onpointermove = e => { if (!down || paused) return; const [x, y] = pos(e); aim = Math.atan2(y - gun[1], x - gun[0]); };
  cv.onpointercancel = () => { down = null; };      // 系統手勢打斷觸控:不發射
  cv.onpointerup = e => { if (!down) return; down = null; if (!paused) fire(); };
  function aimLine() {      // 虛線:平常短短的;高空視野看得到整條,直到打中泡泡
    const full = buff('aim', 0), len = full ? 1200 : 150; let x = gun[0], y = gun[1], ex = x, ey = y;
    for (let d = 0; d < len; d += 6) {
      ex = gun[0] + Math.cos(aim) * d; ey = gun[1] + Math.sin(aim) * d; if (ex < 0 || ey < 0 || ex > W || ey > H) break;
      if (full && balls.some(b => b.s >= 0 && b.s <= P.L && !tunAt(b.s) && (([bx, by]) => Math.hypot(bx - ex, by - ey) < D - 4)(bubAt(P, b.s)))) break;
    }
    g.save(); g.setLineDash([6, 9]); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke(); g.restore();
  }
  function fishArt(x, y, r, c) {      // 簡單的小魚:白色身體、尾巴、眼睛,加上各種魚的記號
    const s = r * .62, F = FISH[sp.fs ? 1 : 0][c]; g.save(); g.translate(x, y);
    g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(-s * .1, 0, s * .8, s * (F.k === 'eye' ? .62 : .48), 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(s * .55, 0); g.lineTo(s * 1.05, -s * (F.k === 'fork' ? .55 : .42)); if (F.k === 'fork') g.lineTo(s * .82, 0); g.lineTo(s * 1.05, s * (F.k === 'fork' ? .55 : .42)); g.closePath(); g.fill();
    g.fillStyle = BBL.COL[c]; g.strokeStyle = BBL.COL[c]; g.lineWidth = Math.max(1, s * .14);
    if (F.k === 'band') { g.fillRect(-s * .35, -s * .46, s * .16, s * .92); g.fillRect(s * .1, -s * .4, s * .16, s * .8); }
    else if (F.k === 'eye') { g.fillRect(-s * .62, -s * .6, s * .13, s * 1.2); }
    else if (F.k === 'knife') { g.beginPath(); g.arc(s * .4, 0, s * .1, 0, 7); g.fill(); g.fillRect(-s * .1, -s * .1, s * .5, s * .2); }
    else if (F.k === 'beak') { g.beginPath(); g.moveTo(-s * .8, 0); g.lineTo(-s * 1.05, s * .12); g.lineTo(-s * .8, s * .25); g.fill(); }
    else if (F.k === 'dot') { g.beginPath(); g.arc(s * .05, -s * .1, s * .14, 0, 7); g.fill(); }
    else if (F.k === 'fork') { g.beginPath(); g.moveTo(-s * .4, -s * .05); g.lineTo(s * .4, -s * .05); g.stroke(); }
    g.fillStyle = '#333'; g.beginPath(); g.arc(-s * (F.k === 'bigeye' ? .5 : .52), -s * .08, s * (F.k === 'bigeye' ? .17 : .1), 0, 7); g.fill(); g.restore();
  }
  function ball(x, y, c, k, a = 1, r = R) {
    g.globalAlpha = a; const gr = g.createRadialGradient(x - r * .35, y - r * .4, r * .15, x, y, r);
    gr.addColorStop(0, '#fff'); gr.addColorStop(.25, BBL.COL[c]); gr.addColorStop(1, BBL.COL[c]); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    g.strokeStyle = 'rgba(60,40,20,.35)'; g.lineWidth = 2; g.stroke();
    if (!k && FISH[sp && sp.fs ? 1 : 0][c]) fishArt(x, y, r, c);      // 泡泡裡的礁魚(特殊泡泡留原本的圖示)
    if (k) { g.font = Math.round(r * 1.05) + 'px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(BBL.IC[k], x, y + 1); }
    g.globalAlpha = 1;
  }
  function draw(now) {
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#8fd8f5'); bg.addColorStop(1, '#2f8fc4'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc((i * 137 + now * .01) % W, H - ((i * 89 + now * .03) % H), 3 + i % 4, 0, 7); g.fill(); }
    // 軌道:沙色的溝
    g.lineCap = 'round'; g.lineJoin = 'round';
    [[D + 10, 'rgba(120,90,50,.35)'], [D + 2, '#f3e2b3']].forEach(([w, c]) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); P.pt.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); });
    // 貝殼洞
    const [hx, hy] = P.pt[P.pt.length - 1]; g.fillStyle = '#3b2a4a'; g.beginPath(); g.arc(hx, hy, 30, 0, 7); g.fill(); g.font = '44px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🐚', hx, hy - 2);
    // 彩珠
    const see = buff('see', 0);
    balls.forEach(b => { if (b.s < 0 || b.s > P.L) return; const [x, y] = bubAt(P, b.s), hid = tunAt(b.s); if (hid && !see) return; ball(x, y, b.c, b.k, hid ? .35 : 1); });
    if (hintBall && now < hintAt) { const [x, y] = bubAt(P, hintBall.s); g.strokeStyle = '#fff176'; g.lineWidth = 5; g.beginPath(); g.arc(x, y, R + 8 + Math.sin(now / 120) * 3, 0, 7); g.stroke(); }
    // 隧道(畫在彩珠上面,蓋住)
    g.globalAlpha = see ? .55 : 1; (sp.tun || []).forEach(([a, b]) => { g.strokeStyle = '#8d7b6a'; g.lineWidth = D + 22; g.beginPath(); for (let s = a * P.L; s <= b * P.L; s += 6) { const [x, y] = bubAt(P, s); s === a * P.L ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 6; g.stroke(); }); g.globalAlpha = 1;
    // 破掉的泡泡
    fx.forEach(f => { g.globalAlpha = Math.max(0, 1 - f.t * 2); g.strokeStyle = BBL.COL[f.c]; g.lineWidth = 4; g.beginPath(); g.arc(f.x, f.y, R + f.t * 40, 0, 7); g.stroke(); g.globalAlpha = 1; });
    // 小鰻(發射台)與現在、下一顆
    aimLine();
    const eh = 96, ew = eh / 1.8; if (imgReady(eelIm)) g.drawImage(eelIm, gun[0] - ew / 2, gun[1] - eh / 2 - 6, ew, eh); else miniEel(g, gun[0], gun[1] + eh / 2 - 6, eh);
    ball(gun[0] + Math.cos(aim) * 58, gun[1] + Math.sin(aim) * 58, cur, null);
    ball(gun[0] + 44, gun[1] + 44, nxt, null, 1, 12);
    g.font = 'bold 16px sans-serif'; g.fillStyle = 'rgba(255,255,255,.9)'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('⇄', gun[0] + 60, gun[1] + 44);
    if (shot) ball(shot.x, shot.y, shot.c, null);
    if (paused) { g.fillStyle = 'rgba(30,40,60,.45)'; g.fillRect(0, 0, W, H); g.fillStyle = '#fffbe8'; g.beginPath(); g.roundRect ? g.roundRect(W / 2 - 90, H / 2 - 28, 180, 56, 28) : g.rect(W / 2 - 90, H / 2 - 28, 180, 56); g.fill(); g.fillStyle = '#4a3826'; g.font = 'bold 26px sans-serif'; g.textAlign = 'center'; g.fillText('⏸ 已暫停', W / 2, H / 2 + 2); }
  }
  function loop(now) {
    if (stop) return; const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!over && !paused) { step(dt); moveShot(dt); }
    fx.forEach(f => { f.t += dt; }); fx = fx.filter(f => f.t < .5);
    draw(now); raf = vRAF(loop);
  }
  const pb = put(play, btn('⏸ 暫停', 830, 0, () => { paused = !paused; pb.innerHTML = zh(paused ? '▶ 繼續' : '⏸ 暫停'); SND.pop(); }, '')); pb.style.fontSize = '20px'; pb.style.padding = '2px 14px'; pb.style.zIndex = 4;
  load(); last = vnow(); raf = vRAF(loop);
  say('泡泡裡游著礁魚!拖著瞄準,放開射出泡泡,同色三顆連在一起就會破掉,還會唸出魚的名字');
  window.__bubble = { get balls() { return balls; }, get P() { return P; }, get gun() { return gun; }, get cur() { return cur; }, set cur(c) { cur = c; }, set aim(a) { aim = a; }, fire, get shots() { return shots; }, clear() { balls.length = 0; setTimeout(win, 50); }, reach, get corals() { return corals; } };
  return {
    stop() { stop = true; vCAF(raf); },
    hint() {
      if (over) { PERF.hint--; return; }      // 已經過關,不算用了提示
      // 找一個跟手上同色、已經有兩顆連在一起、看得到的位置
      for (let i = 0; i < balls.length - 1; i++) { const b = balls[i]; if (b.c === cur && balls[i + 1].c === cur && touching(i, i + 1) && b.s > 0 && b.s < P.L && !tunAt(b.s)) { hintBall = b; hintAt = vnow() + 2200; toast('瞄準發光的那裡'); return; } }
      const k = balls.findIndex(b => b.c === nxt && b.s > 0 && b.s < P.L && !tunAt(b.s));
      toast(k >= 0 ? '點小鰻換成下一顆的顏色試試看' : '找跟手上泡泡同色的地方射過去'); say('找同色的地方射過去');
    }
  };
};
