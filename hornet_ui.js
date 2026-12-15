'use strict';
/* ===== 虎頭蜂來了!畫面與操作(核心在 hornet.js,關卡在 hornet_lv.js)=====
   用手指畫線保護小鰻 → 按「放虎頭蜂」→ 達成目標就過關(撐到時間結束 / 用石頭壓扁幾隻 / 全部抓進誘捕瓶)。
   全物理:畫的線都受重力,會掉、會倒、會被蜂推、會被風吹,要靠形狀卡在牆和地面之間才撐得住;蜂會啃線;石頭、竹籃、紙箱也會動。線碰到小鰻就輸;滾石的石架是斜坡,石頭一開始就滾。輸了會說出原因(HN.cause)。 */
MGL.bridge = HN.LV.map((l, k) => ({ hn: k, t: HN.CH[l.ch].n + '·' + l.t + '。' + l.hint }));
STAR_RULES.bridge = sp => ['保護小鰻,過關', '第一次放虎頭蜂就過關', '創意星:' + ((sp && HN.LV[sp.hn] ? HN.LV[sp.hn] : HN.LV[0]).cs.t)];
const HN_TELL = {
  hole: '虎頭蜂會咬碎木頭纖維來做蜂窩,所以牆也被咬破了!',
  alarm: '蜂窩被打擾了!蜂窩會放出警戒費洛蒙,叫同伴一起飛出來攻擊。不要去碰蜂窩!',
  smoke: '虎頭蜂怕煙,碰到煙就會飛走。煙會往上飄,碰到線會順著線滑。不過煙飄進蜂窩,蜂窩會緊張。',
  bait: '虎頭蜂聞到糖水,就飛進誘捕瓶裡出不來了。果農就是這樣保護果園的。',
  push: '真實的虎頭蜂推不動箱子,但是一大群一起攻擊,非常可怕。',
  wind: '風很大的時候,小昆蟲飛不穩,會被吹回去。',
  nodraw: '紅色 ✕ 的地方不能畫:紅色虛線圈裡、地形裡面、太靠近別條線。線會沿著邊緣走,手指不要放開就好。',
  dry: '墨水用完了!可以按「↶ 上一步」收回一條線再畫。',
  fall: '畫的線有重量,會掉下來、會倒、蜂也推得動!讓線卡在牆和地面之間,才撐得住。'
};
// 這一關的目標(開場說一次,畫面上一直顯示)
const hnGoal = L => L.goal === 'squash' ? '目標:讓石頭壓扁 ' + L.need + ' 隻虎頭蜂' : L.goal === 'trap' ? '目標:把虎頭蜂全部抓進瓶子' : '目標:保護小鰻,撐到時間結束';
// 輸了告訴孩子為什麼(原因由 HN.cause 判斷)
const hnWhy = (W, L) => {
  const k = W.kills + W.squash, left = W.wasps.length - W.trapped + W.hives.reduce((a, h) => a + h.q.length, 0);
  return ({
    rock: '哎呀,石頭砸到小鰻了!',
    miss: L.goal === 'squash' ? '時間到了,石頭只壓扁 ' + k + ' 隻,還差 ' + (L.need - k) + ' 隻!讓石頭滾到虎頭蜂飛過的地方。' : '還有 ' + left + ' 隻虎頭蜂沒被抓到!想想看,怎麼讓牠們都飛去瓶子。',
    touch: '線碰到小鰻了!線不可以壓到小鰻,也不能被蜂推到小鰻身上。',
    push: '線被虎頭蜂推開了!讓線卡在牆和地面之間,蜂就推不動。',
    wind: '線被風吹走了!讓線卡在牆和地面之間,風就吹不走。',
    hole: '線被咬破了!虎頭蜂太多、啃太久,想辦法讓牠們少一點。',
    fall: '線掉下去了!線有重量,要放在地面上、或卡在兩邊的牆之間。',
    gap: '虎頭蜂從縫縫鑽進去了!看看牠是從哪裡飛進去的。'
  })[HN.cause(W)] || '哎呀,被虎頭蜂叮到了!';
};
GAMES.bridge = (play, done, loc, Ls) => {
  const hn = Math.max(0, Math.min(HN.LV.length - 1, (Ls[0] && Ls[0].hn) || 0)), L = HN.LV[hn], CH = HN.CH[L.ch];
  let drawn = [], cur = null, ink = L.ink, W = null, phase = 'draw', stopped = false, raf, acc = 0, last = 0, fails = 0, sad = 0, ghost = 0; const told = new Set();
  const eelIm = eelImage(64), BW = HN.W, BH = HN.H, cv0 = '<canvas id="cv" width="' + BW + '" height="' + BH + '" style="position:absolute;left:0;top:40px;touch-action:none"></canvas>';
  play.innerHTML = cv0 + `<div class="say" id="inkbar" style="left:20px;top:0;font-size:22px;padding:0 20px;z-index:3"></div>`;
  const cv = document.getElementById('cv'), g = hidpi(cv, BW, BH), pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * BW / r.width, (e.clientY - r.top) * BH / r.height]; };
  const tell = k => { if (told.has(k)) return; told.add(k); toast(HN_TELL[k], 4200); say(HN_TELL[k]); };
  HN.onSound(k => { if (k === 'hole') { SND.soft(); tell('hole'); } });
  function showInk() { const n = Math.max(0, Math.round(ink / L.ink * 12)); document.getElementById('inkbar').innerHTML = zh(CH.e + ' ' + CH.n + ' · ' + (L.i + 1) + '/' + HN.LV.filter(x => x.ch === L.ch).length) + '  ' + zh('墨水') + ' ' + '▮'.repeat(n) + '<span style="opacity:.25">' + '▮'.repeat(12 - n) + '</span>'; }
  function build() { W = HN.world(L, drawn); W.lines = drawn; }
  function reset(keep) { phase = 'draw'; if (!keep) { drawn = []; gs = []; ink = L.ink; } build(); showInk(); }
  // 畫線:只認第一根手指(手掌、第二根手指碰到不會打斷);手指移動很快時沿路每 SPACING 補點,和 HN.clean 的規則一樣
  // 經過不能畫的地方,線沿著邊緣滑過去(不會斷),手指位置閃紅色 ✕;墨水用完畫到剛好用完的地方為止。一次手勢畫出的幾段線,復原時一起收回
  let pid = null, rp = null, lr = null, g0 = 0, gs = [], bad = null, dry = false;
  cv.onpointerdown = e => {
    if (phase !== 'draw' || pid !== null) return;
    pid = e.pointerId; try { cv.setPointerCapture(pid); } catch (x) { }
    ghost = 0; cur = []; g0 = drawn.length; rp = null; dry = false; feed(pos(e));      // 開始畫線,提示虛線就收起來
  };
  function feed(p) {      // 原始手指位置 → 沿路每 SPACING 取樣
    lr = p; if (!rp) { rp = p; take(p); return; }
    const S = HN.SPACING, d = Math.hypot(p[0] - rp[0], p[1] - rp[1]), n = Math.floor(d / S); if (!n) return;
    const ux = (p[0] - rp[0]) / d, uy = (p[1] - rp[1]) / d;
    for (let k = 1; k <= n; k++) take([rp[0] + ux * S * k, rp[1] + uy * S * k]);
    rp = [rp[0] + ux * S * n, rp[1] + uy * S * n];
  }
  function take(p0) {      // 手指位置 → 線往那裡走;路上碰到不能畫的地方,就沿著邊緣滑過去,手指沒放開線就不會斷
    if (dry) return;
    const p = HN.snap(L, p0[0], p0[1]), ok = !HN.cut(L, drawn, p[0], p[1]);
    if (!ok) { bad = { x: p0[0], y: p0[1], t: vnow() }; tell('nodraw'); }
    let q = cur[cur.length - 1];
    if (!q) { if (ok) put1(p); return; }      // 從不能畫的地方開始按:等手指移到可以畫的地方才開始
    for (let it = 0; it < 120 && !dry; it++) {
      if (ok && Math.hypot(p[0] - q[0], p[1] - q[1]) <= HN.SPACING * 1.5) { put1(p); return; }
      const c = HN.edge(L, drawn, q, p); if (!c) return; put1(c); q = c;
    }
  }
  function put1(p) {
    const q = cur[cur.length - 1];
    if (q) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < 1) return;
      if (ink < d) { const f = ink / d; if (f > .2) cur.push([q[0] + (p[0] - q[0]) * f, q[1] + (p[1] - q[1]) * f]); ink = 0; dry = true; tell('dry'); showInk(); return; }
      ink -= d; }
    cur.push(p); showInk();
  }
  cv.onpointermove = e => {
    if (e.pointerId !== pid || !cur || phase !== 'draw') return;
    const es = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (es.length ? es : [e]).forEach(ev => feed(pos(ev)));
  };
  function endStroke() {
    if (cur) { if (lr && rp && Math.hypot(lr[0] - rp[0], lr[1] - rp[1]) > 1) take(lr);      // 補上手指最後的位置
      if (cur.length > 1) drawn.push(cur); else if (cur.length === 1 && drawn.length === g0) drawn.push([cur[0], [cur[0][0] + 1, cur[0][1]]]); }      // 只點一下也算一個小點
    cur = null; pid = null; rp = lr = null;
    if (drawn.length > g0) { gs.push(drawn.length - g0); build(); }
  }
  cv.onpointerup = cv.onpointercancel = e => { if (e.pointerId === pid) endStroke(); };
  function start() {
    if (phase !== 'draw') return; if (cur) endStroke();
    const cl = HN.clean(L, drawn); drawn = cl.lines; if (gs.reduce((a, n) => a + n, 0) !== drawn.length) gs = drawn.map(() => 1); ink = Math.max(0, L.ink - cl.ink); phase = 'run'; build(); acc = 0; last = vnow(); SND.bird(); if (W.strokes.length) tell('fall'); else say('虎頭蜂來了!'); showInk();
  }
  function lose() {
    phase = 'draw'; sad = vnow() + 1500; SND.soft(); fails++; perfMiss();
    const t = hnWhy(W, L); toast(t, 3600); say(t); const keep = true; reset(keep);
    if (fails >= 3 && !told.has('help')) { told.add('help'); toast('按右上角的 💡 提示,看看一種畫法!', 3200); }
  }
  function win() {
    phase = 'won'; SND.ok();
    const used = W.ink, st = { t: W.t, near: !!W.near, ink: used, strokes: drawn.length, kills: W.kills, squash: W.squash, alarms: W.alarms, holes: W.holes, trapped: W.trapped, total: W.wasps.length }, creative = !!L.cs.f(st, L), first = PERF.miss === 0;      // 第 2 顆星:這一局沒輸過(PERF.miss 會算進再生護盾)
    const ok = L.goal === 'squash' ? '壓扁 ' + L.need + ' 隻了!' : L.goal === 'trap' ? '全部抓到了!' : '撐住了!', msg = ok + (creative ? '過關,還拿到了創意星!' : '過關!還有別的過法喔,看看創意星的挑戰');
    toast(msg, 2600); say(msg);
    setTimeout(() => !stopped && done({ ok: [first, creative], rules: STAR_RULES.bridge(Ls[0]), st }), 1600);
  }
  function drawWasp(x, y, t, dead) {
    g.save(); g.translate(x, y); const f = Math.sin(t / 30) * .5 + .5;
    g.fillStyle = 'rgba(220,235,255,.75)'; g.strokeStyle = '#8aa'; g.lineWidth = 1; [-1, 1].forEach(s => { g.beginPath(); g.ellipse(-2 + s * 4, -9, 5 + f * 2, 10, s * (.5 + f * .4), 0, 7); g.fill(); g.stroke(); });
    g.fillStyle = '#f2a31b'; g.beginPath(); g.ellipse(0, 0, 14, 9, 0, 0, 7); g.fill(); g.fillStyle = '#2b1c10'; [-4, 3].forEach(o => { g.fillRect(o, -8, 3, 16); });
    g.fillStyle = '#e8630a'; g.beginPath(); g.arc(-13, 0, 6, 0, 7); g.fill(); g.fillStyle = '#2b1c10'; g.beginPath(); g.arc(-15, -2, 1.8, 0, 7); g.fill();
    g.strokeStyle = '#2b1c10'; g.lineWidth = 2; g.beginPath(); g.moveTo(14, 0); g.lineTo(21, 2); g.stroke(); g.restore();
  }
  const emo = { basket: '🧺', box: '📦', branch: '🪵' };
  function render(now) {
    const bg = CH.bg; g.clearRect(0, 0, BW, BH); const sky = g.createLinearGradient(0, 0, 0, BH); sky.addColorStop(0, bg[0]); sky.addColorStop(1, bg[1]); g.fillStyle = sky; g.fillRect(0, 0, BW, BH);
    (L.winds || []).forEach(z => {      // 風區:淡藍色,葉子順著風向飄
      g.fillStyle = 'rgba(120,190,255,.20)'; g.fillRect(z.x, z.y, z.w, z.h); g.font = '24px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const m = Math.hypot(z.vx, z.vy) || 1, ux = z.vx / m, uy = z.vy / m;
      for (let i = 0; i < 6; i++) { const f = ((now / 1100 + i / 6) % 1), x = z.x + (((i * 53 + f * z.w * ux * 1.2) % z.w) + z.w) % z.w, y = z.y + (((i * 71 + f * z.h * uy * 1.2 + i * 17) % z.h) + z.h) % z.h; g.fillText(i % 2 ? '🍃' : '💨', x, y); }
    });
    L.solids.forEach(s => { g.fillStyle = '#b58a5a'; g.fillRect(s[0], s[1], s[2], s[3]); g.fillStyle = '#8fd070'; g.fillRect(s[0], s[1], s[2], Math.min(10, s[3])); g.strokeStyle = '#7a5a34'; g.lineWidth = 2; g.strokeRect(s[0], s[1], s[2], s[3]); });
    (L.polys || []).forEach(P => {      // 斜坡:咖啡色,朝上的邊鋪一層草
      g.fillStyle = '#b58a5a'; g.strokeStyle = '#7a5a34'; g.lineWidth = 2; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); g.stroke();
      const cy = P.reduce((a, p) => a + p[1], 0) / P.length; g.strokeStyle = '#8fd070'; g.lineWidth = 8; g.lineCap = 'round';
      P.forEach((a, i) => { const b = P[(i + 1) % P.length]; if ((a[1] + b[1]) / 2 < cy && Math.abs(b[0] - a[0]) > 4) { g.beginPath(); g.moveTo(a[0], a[1] + 4); g.lineTo(b[0], b[1] + 4); g.stroke(); } }); g.lineCap = 'butt';
    });
    if (phase === 'draw') { g.fillStyle = 'rgba(230,60,60,.10)'; g.strokeStyle = 'rgba(230,60,60,.45)'; g.lineWidth = 2; g.setLineDash([8, 6]); HN.zones(L).forEach(z => { g.beginPath(); g.arc(z[0], z[1], z[2], 0, 7); g.fill(); g.stroke(); }); g.setLineDash([]); }
    W.smokers.forEach(m => { g.fillStyle = '#6d6d78'; g.fillRect(m.x - 16, m.y - 14, 32, 28); g.strokeStyle = '#3d3d46'; g.lineWidth = 3; g.strokeRect(m.x - 16, m.y - 14, 32, 28); g.font = '22px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('💨', m.x + Math.sign(m.dx || 0) * 24, m.y + Math.sign(m.dy || 0) * 24); });
    W.baits.forEach(b => { g.font = '40px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🍯', b.x, b.y); g.font = '18px sans-serif'; g.fillStyle = '#5a3a12'; g.fillText(b.n + '/' + b.cap, b.x, b.y + 30); });
    W.hives.forEach(h => { g.fillStyle = '#e2a73c'; g.beginPath(); g.ellipse(h.x, h.y, 34, 30, 0, 0, 7); g.fill(); g.strokeStyle = '#a8741f'; g.lineWidth = 4; [-12, 0, 12].forEach(o => { g.beginPath(); g.ellipse(h.x, h.y + o, 32 - Math.abs(o), 6, 0, 0, 7); g.stroke(); }); g.fillStyle = '#5a3a12'; g.beginPath(); g.arc(h.x, h.y + 14, 8, 0, 7); g.fill();
      if (h.cool > 0) { g.strokeStyle = 'rgba(220,40,40,' + Math.min(1, h.cool / 3) + ')'; g.lineWidth = 4; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(h.x, h.y, 40 + ((now / 20 + k * 22) % 66), 0, 7); g.stroke(); } } });
    W.objs.forEach(o => { g.save(); g.translate(o.x, o.y); g.rotate(o.a); g.fillStyle = o.k === 'basket' ? '#d9a86a' : o.k === 'box' ? '#c8a06a' : '#8a5a2b'; g.fillRect(-o.w / 2, -o.h / 2, o.w, o.h); g.strokeStyle = '#6b4a22'; g.lineWidth = 3; g.strokeRect(-o.w / 2, -o.h / 2, o.w, o.h); g.font = Math.min(o.w, o.h) * .8 + 'px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(emo[o.k] || '📦', 0, 2); g.restore(); });
    W.smoke.forEach(c => { const gr = g.createRadialGradient(c.x, c.y, 2, c.x, c.y, c.r); const a = Math.max(0, .5 * (1 - c.age / c.life)); gr.addColorStop(0, 'rgba(120,120,130,' + a + ')'); gr.addColorStop(1, 'rgba(120,120,130,0)'); g.fillStyle = gr; g.beginPath(); g.arc(c.x, c.y, c.r, 0, 7); g.fill(); });
    W.rocks.forEach(r => { if (r.dead) return; g.save(); g.translate(r.x, r.y); g.rotate(r.a); const gr = g.createRadialGradient(-r.r / 3, -r.r / 3, 2, 0, 0, r.r); gr.addColorStop(0, '#b9b9c2'); gr.addColorStop(1, '#6f6f7a'); g.fillStyle = gr; g.strokeStyle = '#4b4b55'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r.r, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.arc(r.r * .3, r.r * .2, r.r * .22, 0, 7); g.fill(); g.restore(); });
    // 牆:被啃過的地方顏色變深,破洞就斷開
    g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = HN.LW * 2;
    W.strokes.forEach(st => { const P = HN.strokePts(st); st.sg.forEach((q, i) => { if (!q.alive) return; const d = 1 - Math.max(0, q.hp) / (L.hp || 6); g.strokeStyle = d > .02 ? `rgb(${Math.round(123 - d * 50)},${Math.round(74 - d * 30)},${Math.round(31 - d * 10)})` : '#7b4a1f'; g.beginPath(); g.moveTo(P[i][0], P[i][1]); g.lineTo(P[i + 1][0], P[i + 1][1]); g.stroke(); }); });
    if (bad && now - bad.t < 450) { const a = 1 - (now - bad.t) / 450, r = 11; g.strokeStyle = 'rgba(220,40,40,' + a + ')'; g.lineWidth = 5; g.beginPath(); g.moveTo(bad.x - r, bad.y - r); g.lineTo(bad.x + r, bad.y + r); g.moveTo(bad.x + r, bad.y - r); g.lineTo(bad.x - r, bad.y + r); g.stroke(); g.lineWidth = HN.LW * 2; }      // 不能畫的地方閃紅色 ✕
    if (cur && cur.length) { g.strokeStyle = '#7b4a1f'; g.beginPath(); g.moveTo(cur[0][0], cur[0][1]); cur.slice(1).forEach(p => g.lineTo(p[0], p[1])); g.stroke(); }
    if (ghost && L.ref) (L.refC = L.refC || HN.clean(L, L.ref).lines).forEach(pl => {      // 提示:金色虛線(深色描邊,哪一章的背景都看得到),起點一個圓點;畫的是真正畫得出來的樣子
      g.setLineDash([12, 9]); [['rgba(90,55,0,.45)', 11], ['rgba(255,210,0,.9)', 7]].forEach(([c, w]) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(pl[0][0], pl[0][1]); pl.slice(1).forEach(p => g.lineTo(p[0], p[1])); g.stroke(); });
      g.setLineDash([]); g.fillStyle = 'rgba(255,210,0,.95)'; g.strokeStyle = 'rgba(90,55,0,.8)'; g.lineWidth = 3; g.beginPath(); g.arc(pl[0][0], pl[0][1], 9, 0, 7); g.fill(); g.stroke(); });
    const ew = 36, eh = 64, near = W.wasps.some(b => b.alive && Math.hypot(b.x - L.ex, b.y - L.ey + 32) < 150);
    if (imgReady(eelIm)) g.drawImage(eelIm, L.ex - ew / 2, L.ey - eh, ew, eh); else miniEel(g, L.ex, L.ey, eh);
    g.font = '22px serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; if (now < sad) g.fillText('😢', L.ex, L.ey - eh - 6); else if (near && phase === 'run') g.fillText('😨', L.ex, L.ey - eh - 6);
    W.wasps.forEach(b => { if (b.alive) drawWasp(b.x, b.y + (phase === 'draw' ? Math.sin(now / 200 + b.ph) * 3 : 0), now); });
    if (phase === 'draw') W.hives.forEach(h => { g.font = '20px serif'; g.textAlign = 'center'; g.fillStyle = '#5a3a12'; g.fillText(h.n ? '× ' + h.n : '💤', h.x, h.y - 40); });
    g.font = '30px serif'; g.textBaseline = 'middle'; W.puffs.forEach(p => { const a = (W.t - p[2]) / 600; if (a < 1) { g.globalAlpha = 1 - a; g.fillText('💥', p[0], p[1] - a * 20); g.globalAlpha = 1; } });
    g.font = '20px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#5a3a12';      // 目標與進度(時間條下面)
    const prog = L.goal === 'squash' ? '  💥 ' + (W.kills + W.squash) + '/' + L.need : L.goal === 'trap' ? '  🍯 ' + W.trapped + '/' + Math.max(W.wasps.length + W.hives.reduce((a, h) => a + h.q.length, 0), 1) : '';
    const gt = hnGoal(L).replace('目標:', '🎯 ') + (phase === 'run' ? prog : ''), gw = g.measureText(gt).width + 28;
    if (L.goal) { g.fillStyle = 'rgba(255,255,255,.82)'; g.beginPath(); g.roundRect ? g.roundRect(512 - gw / 2, 35, gw, 27, 13) : g.rect(512 - gw / 2, 35, gw, 27); g.fill(); g.fillStyle = '#5a3a12'; g.fillText(gt, 512, 49); }      // 只有特別目標(壓扁幾隻 / 全部抓到)的關才顯示
    if (phase === 'run') { const f = Math.min(1, W.t / (L.T * 1000)); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(312, 14, 400, 18); g.fillStyle = '#43a047'; g.fillRect(312, 14, 400 * f, 18); g.strokeStyle = '#6b5a3a'; g.lineWidth = 3; g.strokeRect(312, 14, 400, 18); }
  }
  const loop = now => {
    if (phase === 'run') {
      acc += Math.min(50, now - last); last = now; W.stun = typeof zapped === 'function' && zapped() ? 1 : 0;
      while (acc >= 1000 / 60 && phase === 'run') {
        acc -= 1000 / 60; const nh = W.holes, nk = W.alarms, mv = W.objs.reduce((a, o) => a + o.moved, 0); HN.step(W);
        if (W.alarms > nk) tell('alarm'); if (W.smoke.length) tell('smoke'); if (W.trapped) tell('bait'); if (W.objs.reduce((a, o) => a + o.moved, 0) > mv + 6) tell('push');
        if (!told.has('wind') && (L.winds || []).length && W.wasps.some(w => w.alive && L.winds.some(z => w.x > z.x && w.x < z.x + z.w && w.y > z.y && w.y < z.y + z.h))) tell('wind');
        if (W.lost) { lose(); break; } else if (W.won) { win(); break; }
      }
    }
    render(now); if (!stopped) raf = vRAF(loop);
  };
  put(play, btn('🐝 放虎頭蜂', 420, 600, start, 'go'));
  put(play, btn('↺ 重試', 780, 600, () => { if (phase === 'won') return; if (cur) { cur = null; pid = null; rp = lr = null; } ghost = 0; reset(false); say('重新來一次,把線畫好再放虎頭蜂。'); }, ''));      // 任何時候都能按:蜂收回去、畫的線全部清掉,回到還沒開始的樣子
  put(play, btn('↶ 上一步', 190, 600, () => { if (phase === 'draw' && drawn.length && !cur) { const n = gs.pop() || 1; drawn.splice(-n).forEach(pl => { ink = Math.min(L.ink, ink + hnLen(pl)); }); build(); showInk(); } }, ''));
  reset(false); raf = vRAF(loop);
  const intro = L.i === 0 ? CH.know : '';
  say(CH.n + ',' + L.t + '。' + (L.goal ? hnGoal(L) + '。' : '') + L.hint + (intro ? intro : ''));
  window.__hn = { L, get W() { return W; }, get phase() { return phase; }, get drawn() { return drawn; }, get fails() { return fails; }, get ghost() { return ghost; }, start, addLine: pl => { drawn.push(pl); gs.push(1); build(); }, reset };
  return {
    stop() { stopped = true; vCAF(raf); },
    hint() { ghost = 1; say(L.hint); toast(L.hint, 3500); }      // 虛線一直顯示,到開始畫線或按重試才收起來
  };
};
