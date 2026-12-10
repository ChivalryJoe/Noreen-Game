'use strict';
/* ===== 虎頭蜂來了!畫面與操作(核心在 hornet.js,關卡在 hornet_lv.js)=====
   用手指畫線保護小鰻 → 按「放虎頭蜂」→ 撐到時間結束就過關。畫的線是固定的牆;蜂會啃牆、推竹籃和紙箱;石頭會滾;風會把蜂吹回去。 */
MGL.bridge = HN.LV.map((l, k) => ({ hn: k, t: HN.CH[l.ch].n + '·' + l.t + '。' + l.hint }));
STAR_RULES.bridge = sp => ['過關', '墨水用不到一半', '創意星:' + ((sp && HN.LV[sp.hn] ? HN.LV[sp.hn] : HN.LV[0]).cs.t)];
const HN_TELL = {
  hole: '虎頭蜂會咬碎木頭纖維來做蜂窩,所以牆也被咬破了!',
  alarm: '蜂窩被打擾了!蜂窩會放出警戒費洛蒙,叫同伴一起飛出來攻擊。不要去碰蜂窩!',
  smoke: '虎頭蜂怕煙,碰到煙就會飛走。不過煙飄進蜂窩,蜂窩會緊張。',
  bait: '虎頭蜂聞到糖水,就飛進誘捕瓶裡出不來了。果農就是這樣保護果園的。',
  push: '真實的虎頭蜂推不動箱子,但是一大群一起攻擊,非常可怕。',
  wind: '風很大的時候,小昆蟲飛不穩,會被吹回去。'
};
GAMES.bridge = (play, done, loc, Ls) => {
  const hn = Math.max(0, Math.min(HN.LV.length - 1, (Ls[0] && Ls[0].hn) || 0)), L = HN.LV[hn], CH = HN.CH[L.ch];
  let drawn = [], cur = null, ink = L.ink, W = null, phase = 'draw', stopped = false, raf, acc = 0, last = 0, fails = 0, sad = 0, ghost = 0; const told = new Set();
  const eelIm = eelImage(64), BW = HN.W, BH = HN.H, cv0 = '<canvas id="cv" width="' + BW + '" height="' + BH + '" style="position:absolute;left:0;top:40px;touch-action:none"></canvas>';
  play.innerHTML = cv0 + `<div class="say" id="inkbar" style="left:20px;top:0;font-size:22px;padding:0 20px;z-index:3"></div>`;
  const cv = document.getElementById('cv'), g = hidpi(cv, BW, BH), pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * BW / r.width, (e.clientY - r.top) * BH / r.height]; };
  const tell = k => { if (told.has(k)) return; told.add(k); toast(HN_TELL[k], 4200); say(HN_TELL[k]); };
  HN.onSound(k => { if (k === 'hole') { SND.soft(); tell('hole'); } });
  function showInk() { const n = Math.max(0, Math.round(ink / L.ink * 12)); document.getElementById('inkbar').innerHTML = zh(CH.e + ' ' + CH.n + ' · ' + (L.i + 1) + '/8') + '  ' + zh('墨水') + ' ' + '▮'.repeat(n) + '<span style="opacity:.25">' + '▮'.repeat(12 - n) + '</span>'; }
  function build() { W = HN.world(L, drawn); W.lines = drawn; }
  function reset(keep) { phase = 'draw'; if (!keep) { drawn = []; ink = L.ink; } build(); showInk(); }
  cv.onpointerdown = e => { if (phase !== 'draw') return; try { cv.setPointerCapture(e.pointerId); } catch (x) { } cur = []; addPt(pos(e)); };
  function addPt(p) {      // 禁畫區(小鰻、蜂窩、石頭周圍)不能畫;墨水用完就畫不出來
    if (HN.inZone(L, p[0], p[1])) { cur.cut = true; return; }
    const q = cur[cur.length - 1];
    if (q && !cur.cut) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < HN.SPACING) return; if (ink < d) return; ink -= d; }
    else if (q && cur.cut) { cur = flush(); cur.cut = false; }
    cur.push(p); showInk();
  }
  function flush() { if (cur && cur.length > 1) { drawn.push(cur); build(); } const n = []; n.cut = false; return n; }
  cv.onpointermove = e => { if (cur && phase === 'draw') addPt(pos(e)); };
  cv.onpointerup = cv.onpointercancel = () => { if (cur) { if (cur.length > 1) { drawn.push(cur); build(); } else if (cur.length === 1) { drawn.push([cur[0], [cur[0][0] + 1, cur[0][1]]]); build(); } } cur = null; };
  function start() {
    if (phase !== 'draw') return; if (cur) { if (cur.length > 1) drawn.push(cur); cur = null; }
    const cl = HN.clean(L, drawn); drawn = cl.lines; ink = Math.max(0, L.ink - cl.ink); phase = 'run'; build(); acc = 0; last = vnow(); SND.bird(); say('虎頭蜂來了!'); showInk();
  }
  function lose() {
    phase = 'draw'; sad = vnow() + 1500; SND.soft(); fails++; perfMiss(); const rock = W.lost === 'rock';
    const t = rock ? '哎呀,石頭砸到小鰻了!改一改再試試' : '哎呀,被虎頭蜂叮到了!改一改再試試'; toast(t); say(t); const keep = true; reset(keep);
    if (fails >= 3 && !told.has('help')) { told.add('help'); toast('按右上角的 💡 提示,看看一種畫法!', 3200); }
  }
  function win() {
    phase = 'won'; SND.ok();
    const used = W.ink, st = { ink: used, strokes: drawn.length, kills: W.kills, alarms: W.alarms, holes: W.holes, trapped: W.trapped, total: W.wasps.length }, creative = !!L.cs.f(st, L), thrift = used <= L.ink * .5 + 1e-6;
    const msg = creative ? '過關!還拿到了創意星!' : '撐住了!虎頭蜂都走了。還有別的過法喔,看看創意星的挑戰';
    toast(msg, 2600); say(msg);
    setTimeout(() => !stopped && done({ ok: [thrift, creative], rules: STAR_RULES.bridge(Ls[0]), st }), 1600);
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
    if (phase === 'draw') { g.fillStyle = 'rgba(230,60,60,.10)'; g.strokeStyle = 'rgba(230,60,60,.45)'; g.lineWidth = 2; g.setLineDash([8, 6]); HN.zones(L).forEach(z => { g.beginPath(); g.arc(z[0], z[1], z[2], 0, 7); g.fill(); g.stroke(); }); g.setLineDash([]); }
    W.smokers.forEach(m => { g.fillStyle = '#6d6d78'; g.fillRect(m.x - 16, m.y - 14, 32, 28); g.strokeStyle = '#3d3d46'; g.lineWidth = 3; g.strokeRect(m.x - 16, m.y - 14, 32, 28); g.font = '22px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('💨', m.x + Math.sign(m.dx || 0) * 24, m.y + Math.sign(m.dy || 0) * 24); });
    W.baits.forEach(b => { g.font = '40px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🍯', b.x, b.y); g.font = '18px sans-serif'; g.fillStyle = '#5a3a12'; g.fillText(b.n + '/' + b.cap, b.x, b.y + 30); });
    W.hives.forEach(h => { g.fillStyle = '#e2a73c'; g.beginPath(); g.ellipse(h.x, h.y, 34, 30, 0, 0, 7); g.fill(); g.strokeStyle = '#a8741f'; g.lineWidth = 4; [-12, 0, 12].forEach(o => { g.beginPath(); g.ellipse(h.x, h.y + o, 32 - Math.abs(o), 6, 0, 0, 7); g.stroke(); }); g.fillStyle = '#5a3a12'; g.beginPath(); g.arc(h.x, h.y + 14, 8, 0, 7); g.fill();
      if (h.cool > 0) { g.strokeStyle = 'rgba(220,40,40,' + Math.min(1, h.cool / 3) + ')'; g.lineWidth = 4; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(h.x, h.y, 40 + ((now / 20 + k * 22) % 66), 0, 7); g.stroke(); } } });
    W.objs.forEach(o => { g.fillStyle = o.k === 'basket' ? '#d9a86a' : o.k === 'box' ? '#c8a06a' : '#8a5a2b'; g.fillRect(o.x, o.y, o.w, o.h); g.strokeStyle = '#6b4a22'; g.lineWidth = 3; g.strokeRect(o.x, o.y, o.w, o.h); g.font = Math.min(o.w, o.h) * .8 + 'px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(emo[o.k] || '📦', o.x + o.w / 2, o.y + o.h / 2 + 2); });
    W.smoke.forEach(c => { const gr = g.createRadialGradient(c.x, c.y, 2, c.x, c.y, c.r); const a = Math.max(0, .5 * (1 - c.age / c.life)); gr.addColorStop(0, 'rgba(120,120,130,' + a + ')'); gr.addColorStop(1, 'rgba(120,120,130,0)'); g.fillStyle = gr; g.beginPath(); g.arc(c.x, c.y, c.r, 0, 7); g.fill(); });
    W.rocks.forEach(r => { if (r.dead) return; g.save(); g.translate(r.x, r.y); g.rotate(r.a); const gr = g.createRadialGradient(-r.r / 3, -r.r / 3, 2, 0, 0, r.r); gr.addColorStop(0, '#b9b9c2'); gr.addColorStop(1, '#6f6f7a'); g.fillStyle = gr; g.strokeStyle = '#4b4b55'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r.r, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.arc(r.r * .3, r.r * .2, r.r * .22, 0, 7); g.fill(); g.restore(); });
    // 牆:被啃過的地方顏色變深,破洞就斷開
    g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = HN.LW * 2;
    W.strokeIdx.forEach(st => { for (let i = 0; i + 1 < st.length; i++) { const a = st[i], b = st[i + 1]; if (!a.alive || !b.alive) continue; const d = 1 - Math.min(a.hp, b.hp) / (L.hp || 6); g.strokeStyle = d > .02 ? `rgb(${Math.round(123 - d * 50)},${Math.round(74 - d * 30)},${Math.round(31 - d * 10)})` : '#7b4a1f'; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); } });
    if (cur && cur.length) { g.strokeStyle = '#7b4a1f'; g.beginPath(); g.moveTo(cur[0][0], cur[0][1]); cur.slice(1).forEach(p => g.lineTo(p[0], p[1])); g.stroke(); }
    if (ghost > now && L.ref) { g.strokeStyle = 'rgba(255,152,0,.85)'; g.lineWidth = 7; g.setLineDash([10, 8]); L.ref.forEach(pl => { g.beginPath(); g.moveTo(pl[0][0], pl[0][1]); pl.slice(1).forEach(p => g.lineTo(p[0], p[1])); g.stroke(); }); g.setLineDash([]); }
    const ew = 36, eh = 64, near = W.wasps.some(b => b.alive && Math.hypot(b.x - L.ex, b.y - L.ey + 32) < 150);
    if (imgReady(eelIm)) g.drawImage(eelIm, L.ex - ew / 2, L.ey - eh, ew, eh); else miniEel(g, L.ex, L.ey, eh);
    g.font = '22px serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; if (now < sad) g.fillText('😢', L.ex, L.ey - eh - 6); else if (near && phase === 'run') g.fillText('😨', L.ex, L.ey - eh - 6);
    W.wasps.forEach(b => { if (b.alive) drawWasp(b.x, b.y + (phase === 'draw' ? Math.sin(now / 200 + b.ph) * 3 : 0), now); });
    if (phase === 'draw') W.hives.forEach(h => { g.font = '20px serif'; g.textAlign = 'center'; g.fillStyle = '#5a3a12'; g.fillText('× ' + h.n, h.x, h.y - 40); });
    g.font = '30px serif'; g.textBaseline = 'middle'; W.puffs.forEach(p => { const a = (W.t - p[2]) / 600; if (a < 1) { g.globalAlpha = 1 - a; g.fillText('💥', p[0], p[1] - a * 20); g.globalAlpha = 1; } });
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
  put(play, btn('↺ 重畫', 780, 600, () => { if (phase === 'draw') reset(false); }, ''));
  put(play, btn('↶ 復原', 190, 600, () => { if (phase === 'draw' && drawn.length) { const pl = drawn.pop(); ink = Math.min(L.ink, ink + hnLen(pl)); build(); showInk(); } }, ''));
  reset(false); raf = vRAF(loop);
  const intro = L.i === 0 ? CH.know : '';
  say(CH.n + ',' + L.t + '。' + L.hint + (intro ? intro : ''));
  window.__hn = { L, get W() { return W; }, get phase() { return phase; }, get drawn() { return drawn; }, get fails() { return fails; }, start, addLine: pl => { drawn.push(pl); build(); }, reset };
  return {
    stop() { stopped = true; vCAF(raf); },
    hint() { ghost = vnow() + 3500; say(L.hint); toast(L.hint, 3500); }
  };
};
