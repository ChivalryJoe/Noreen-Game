'use strict';
/* ===== 虎頭蜂來了!畫面與操作(核心在 hornet.js,關卡在 hornet_lv.js)=====
   用手指畫線保護小鰻 → 按「放虎頭蜂」→ 達成目標就過關(撐到時間結束 / 用石頭壓扁幾隻 / 全部抓進誘捕瓶)。
   全物理:畫的線都受重力,會掉、會倒、會被蜂推、會被風吹,要靠形狀卡在牆和地面之間才撐得住;蜂會啃線;石頭、竹籃、紙箱也會動。線碰到小鰻就輸;滾石的石架是斜坡,石頭一開始就滾。輸了會說出原因(HN.cause)。 */
MGL.bridge = HN.LV.map((l, k) => ({ hn: k, t: HN.CH[l.ch].n + '·' + l.t + '。' + l.intro }));      // 目標卡只說這一關的新東西(開場說明),畫法要按 💡 才說
STAR_RULES.bridge = sp => ['保護小鰻,過關', '第一次放虎頭蜂就過關', '創意星:' + ((sp && sp.my) || (sp && HN.LV[sp.hn]) || HN.LV[0]).cs.t];      // sp.my = 自訂關卡(hornet_edit.js)
// 進階篇(第 49 關以後)的鎖:基礎篇 48 關都過關,而且基礎篇的星星合計 HN.GATE(100)顆以上。回傳 true 或還差什麼
HN.BASE = 48; HN.GATE = 100;
MG_GATE.bridge = n => {
  if (n <= HN.BASE) return true;
  let st = 0; for (let i = 1; i <= HN.BASE; i++) st += mgStars('bridge', i);
  const lv = Math.max(0, HN.BASE - (mgNext('bridge') - 1)), sv = Math.max(0, HN.GATE - st);
  return !lv && !sv ? true : '基礎篇 ' + HN.BASE + ' 關全部過關、集滿 ' + HN.GATE + ' 顆星,就會打開進階篇。現在還差 ' + [lv && lv + ' 關', sv && sv + ' 顆星'].filter(Boolean).join('、') + '!';
};
const HN_TELL = {
  hole: '虎頭蜂會咬碎木頭纖維來做蜂窩,所以畫的線也被咬破了!',
  alarm: '蜂窩被打擾了!蜂窩會放出警戒費洛蒙,叫同伴一起飛出來攻擊。不要去碰蜂窩!',
  smoke: '遊戲裡的虎頭蜂碰到煙就會飛走。煙會往上飄,碰到線會順著線滑。不過煙飄進蜂窩,蜂窩會緊張。真的看到虎頭蜂,不要用煙去薰牠喔。',
  bait: '虎頭蜂聞到糖水,就飛進誘捕瓶裡出不來了。果農就是這樣保護果園的。',
  push: '真實的虎頭蜂推不動箱子,但是一大群一起攻擊,非常危險。',
  wind: '風很大的時候,小昆蟲飛不穩,會被吹回去。',
  nodraw: '紅色 ✕ 的地方不能畫:紅色虛線圈裡、地形裡面、太靠近別條線。線會沿著邊緣走,手指不要放開就好。',
  dry: '墨水用完了!可以按「↶ 上一步」收回一條線再畫。',
  fall: '畫的線有重量,會掉下來、會倒、蜂也推得動!讓線卡在牆和地面之間,才撐得住。',
  hang: '線碰到吊著的石頭,石頭就盪過去了!盪得快的石頭會壓到虎頭蜂。',
  bounce: '彈簧菇很有彈性,東西掉在菇傘上,會被彈得高高的!',
  branch: '線碰到枯樹枝,樹枝就掉下來了。樹枝很重,砸到虎頭蜂也會壓扁牠。',
  quake: '虎頭蜂對震動很敏感!東西重重掉在蜂窩附近,蜂窩就會發出警戒。',
  pop: '黑色氣球被咬破了!虎頭蜂會攻擊黑色的東西,所以到野外要穿淺色的衣服和帽子。',
  wet: '下雨了!被雨打濕的虎頭蜂掉到地上,要等晒乾才能再飛。遇到虎頭蜂不要拿水去噴牠喔。',
  heat: '東方蜂一起圍住虎頭蜂,振動翅膀的肌肉發熱,做成大約 46 度的熱球!',
  hawk: '東方蜂鷹飛去挖蜂窩了!牠最愛吃蜂窩裡的幼蟲和蛹,臉上有像鱗片一樣的硬羽毛。',
  pit: '豬籠草會分泌花蜜吸引昆蟲,裡面很滑,昆蟲滑進去就很難爬出來。',
  web: '人面蜘蛛的網又大又黏,虎頭蜂撞上去就被黏住了。',
  eat: '虎頭蜂也會吃熟透的水果,像龍眼和荔枝,用來補充體力。'
};
// 第一次發生就說明一次(進階篇的機關)
const HN_TRIG = [['hang', W => W.rocks.some(r => r.hang && !r.held)], ['bounce', W => W.bn > 0], ['branch', W => W.objs.some(o => o.hold && !o.held)], ['quake', W => W.quake > 0],
  ['pop', W => W.pop > 0], ['wet', W => W.wet > 0], ['heat', W => W.hboxes && W.hboxes.some(b => b.n > 0)], ['hawk', W => W.hawk && W.hawk.fly], ['pit', W => W.pits && W.pits.some(q => q.in.length)], ['web', W => W.webN > 0], ['eat', W => W.eatN > 0]];
// 進階篇的機關怎麼畫(圖檔還沒做,先用 canvas 和 emoji):lay 0 = 地形類(畫在蜂和物件後面),lay 1 = 最上面
function hnDrawEx(g, W, L, now, lay) {
  const txt = (t, x, y, s) => { g.font = s + 'px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y); };
  const box = (x, y, w, h, f, s) => { g.fillStyle = f; g.fillRect(x, y, w, h); g.strokeStyle = s; g.lineWidth = 3; g.strokeRect(x, y, w, h); };
  const line = (x0, y0, x1, y1, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  if (!lay) {
    if (L.quake) W.hives.forEach(h => { g.strokeStyle = 'rgba(150,80,30,.28)'; g.lineWidth = 3; for (let k = 0; k < 2; k++) { g.setLineDash([10, 10]); g.beginPath(); g.arc(h.x, h.y, HN.QR - k * 14 + Math.sin(now / 400 + k) * 3, 0, 7); g.stroke(); } g.setLineDash([]); });      // 震動感應圈:淡淡的波紋
    (L.hawk ? L.hawk.trees : []).forEach(([x, y]) => { box(x - 12, y, 24, 450 - y, '#8a5a2b', '#5e3c1a'); g.fillStyle = '#5fae4e'; g.beginPath(); g.arc(x, y - 10, 46, 0, 7); g.fill(); g.strokeStyle = '#3f7d33'; g.lineWidth = 3; g.stroke(); });
    (L.saws || []).forEach(s => { g.fillStyle = '#9b9ba5'; g.strokeStyle = '#5c5c66'; g.lineWidth = 3; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x - 22, 450); g.lineTo(s.x + 22, 450); g.closePath(); g.fill(); g.stroke(); });
    (L.shrooms || []).forEach(m => { box(m.x - 9, m.y + 20, 18, 450 - m.y - 20, '#f3e6c8', '#b9a47a'); g.fillStyle = '#e8453c'; g.strokeStyle = '#9c2a22'; g.lineWidth = 3; g.beginPath(); g.ellipse(m.x, m.y + 22, m.w / 2, 22, 0, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; [-.28, 0, .28].forEach((f, i) => { g.beginPath(); g.arc(m.x + f * m.w, m.y + 10 + (i % 2) * 5, 5, 0, 7); g.fill(); }); });
    (W.hboxes || []).forEach(b => { box(b.x - 28, b.y - 46, 56, 46, '#e9c46a', '#9a7428'); g.fillStyle = '#5a3a12'; g.beginPath(); g.arc(b.x + b.side * 20, b.y - 14, 6, 0, 7); g.fill(); txt('🐝', b.x - b.side * 6, b.y - 26, 22); g.fillStyle = '#5a3a12'; g.font = '16px sans-serif'; g.fillText(b.n + '/' + b.cap, b.x, b.y - 58); });
    (W.webs || []).forEach(z => { const cx = z.x + z.w / 2, cy = z.y + z.h / 2, R = Math.min(z.w, z.h) / 2; g.strokeStyle = z.broken ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.85)'; g.lineWidth = 1.5;
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, f = z.broken && k % 2 ? .4 : 1; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * z.w / 2 * f, cy + Math.sin(a) * z.h / 2 * f); g.stroke(); }
      if (!z.broken) for (let q = 1; q <= 3; q++) { g.beginPath(); for (let k = 0; k <= 8; k++) { const a = k * Math.PI / 4, x = cx + Math.cos(a) * z.w / 2 * q / 3.4, y = cy + Math.sin(a) * z.h / 2 * q / 3.4; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
      txt('🕷️', cx, cy, Math.min(30, R)); });
    (L.rains || []).forEach(z => { if (hnRain(W, z)) { g.strokeStyle = 'rgba(70,130,220,.55)'; g.lineWidth = 2; for (let i = 0; i < z.w / 18; i++) { const x = z.x + 9 + i * 18, y = 120 + ((now / 2.2 + i * 47) % 330); g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y + 14); g.stroke(); } } });
    W.rocks.forEach(r => { if (r.hang && !r.dead) { line(r.hang.x, r.hang.y, r.x, r.y, '#6b4a22', 3); g.fillStyle = '#6b4a22'; g.beginPath(); g.arc(r.hang.x, r.hang.y, 6, 0, 7); g.fill(); } });      // 吊石頭的繩子
    (W.balloons || []).forEach(b => { if (!b.pop) line(b.ax, b.ay, b.x, b.y + b.r, '#555', 2); });
    W.objs.forEach(o => { if (o.k === 'tarp' && o.held) [-1, 1].forEach(s => line(o.x + s * (o.w / 2 - 6), o.y, o.x + s * (o.w / 2 - 6), 90, '#9a8a6a', 2)); });      // 晾著的防風布:兩條繩子綁在上面
    return;
  }
  (W.balloons || []).forEach(b => { if (b.pop) return; g.fillStyle = '#222'; g.beginPath(); g.ellipse(b.x, b.y, b.r, b.r * 1.15, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(b.x - 8, b.y - 10, 6, 0, 7); g.fill(); });
  (W.fruits || []).forEach(f => { if (f.held) line(f.x, f.y - f.r, f.x, f.y - f.r - 10, '#5e3c1a', 3); g.save(); g.translate(f.x, f.y); g.rotate(f.a); txt('🍎', 0, 2, f.r * 2.2); g.restore(); });
  (W.pits || []).forEach(q => { const gr = g.createLinearGradient(q.x - 22, 0, q.x + 22, 0); gr.addColorStop(0, '#5b8f2e'); gr.addColorStop(.5, '#9ccc65'); gr.addColorStop(1, '#5b8f2e'); g.fillStyle = gr; g.fillRect(q.x - 22, q.y - 80, 44, 80); g.strokeStyle = '#33691e'; g.lineWidth = 3; g.strokeRect(q.x - 22, q.y - 80, 44, 80);
    g.fillStyle = '#7b1f3a'; g.beginPath(); g.ellipse(q.x, q.y - 80, 22, 7, 0, 0, 7); g.fill(); g.stroke(); const n = q.in.filter(w => w.alive).length; if (n) { g.fillStyle = '#fff'; g.font = 'bold 18px sans-serif'; g.textAlign = 'center'; g.fillText('🐝×' + n, q.x, q.y - 40); } });
  (L.rains || []).forEach(z => { g.globalAlpha = hnRain(W, z) ? 1 : .55; for (let x = z.x + 30; x < z.x + z.w; x += 60) txt('☁️', x, 108, 44); g.globalAlpha = 1; });
  W.wasps.forEach(w => { if (!w.alive) return; if (w.wet > 0) txt('💧', w.x + 10, w.y - 16, 16); if (w.ball > 0) { g.fillStyle = 'rgba(255,170,0,.55)'; g.beginPath(); g.arc(w.x, w.y, 22, 0, 7); g.fill(); } if (w.eat > 0) txt('😋', w.x, w.y - 18, 16); });
  if (W.hawk) txt('🦅', W.hawk.x, W.hawk.y, 40);
  (W.qfx || []).forEach(([x, y, t]) => { const a = (W.t - t) / 900; if (a < 1) { g.strokeStyle = 'rgba(150,80,30,' + (1 - a) + ')'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y + 10, 20 + a * 90, 6 + a * 20, 0, 0, 7); g.stroke(); } });      // 落地的震波
}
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
    gap: '虎頭蜂從縫縫鑽進去了!看看牠是從哪裡飛進去的。',
    branch: '哎呀,樹枝砸到小鰻了!'
  })[HN.cause(W)] || '哎呀,被虎頭蜂叮到了!';
};
function hnWasp(g, x, y, t) {
  g.save(); g.translate(x, y); const f = Math.sin(t / 30) * .5 + .5;
  g.fillStyle = 'rgba(220,235,255,.75)'; g.strokeStyle = '#8aa'; g.lineWidth = 1; [-1, 1].forEach(s => { g.beginPath(); g.ellipse(-2 + s * 4, -9, 5 + f * 2, 10, s * (.5 + f * .4), 0, 7); g.fill(); g.stroke(); });
  g.fillStyle = '#f2a31b'; g.beginPath(); g.ellipse(0, 0, 14, 9, 0, 0, 7); g.fill(); g.fillStyle = '#2b1c10'; [-4, 3].forEach(o => { g.fillRect(o, -8, 3, 16); });
  g.fillStyle = '#e8630a'; g.beginPath(); g.arc(-13, 0, 6, 0, 7); g.fill(); g.fillStyle = '#2b1c10'; g.beginPath(); g.arc(-15, -2, 1.8, 0, 7); g.fill();
  g.strokeStyle = '#2b1c10'; g.lineWidth = 2; g.beginPath(); g.moveTo(14, 0); g.lineTo(21, 2); g.stroke(); g.restore();
}
// 畫一格畫面(遊戲和自訂關卡的編輯畫面共用)。o = { phase, bad 閃紅叉, cur 正在畫的線, ghost 提示虛線, sad 難過到幾點, eelIm }
function hnRender(g, W, L, now, o) {
  const { phase, bad, cur, ghost, sad, eelIm } = o, CH = HN.CH[L.ch], BW = HN.W, BH = HN.H;
  const emo = { basket: '🧺', box: '📦', branch: '🪵', saw: '', tarp: '' }, ocol = { basket: '#d9a86a', box: '#c8a06a', saw: '#f08a3c', tarp: '#f4f4ee' };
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
  hnDrawEx(g, W, L, now, 0);
  W.objs.forEach(o => { g.save(); g.translate(o.x + (o.held && o.shk != null ? Math.sin(now / 30) * 3 : 0), o.y); g.rotate(o.a); g.fillStyle = ocol[o.k] || '#8a5a2b'; g.fillRect(-o.w / 2, -o.h / 2, o.w, o.h); g.strokeStyle = '#6b4a22'; g.lineWidth = 3; g.strokeRect(-o.w / 2, -o.h / 2, o.w, o.h); g.font = Math.min(o.w, o.h) * .8 + 'px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.k in emo ? emo[o.k] : '📦', 0, 2); g.restore(); });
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
  const ew = 36, eh = 64; HN.eels(L).forEach(e => { const near = W.wasps.some(b => b.alive && Math.hypot(b.x - e.x, b.y - e.y + 32) < 150);
    if (imgReady(eelIm)) g.drawImage(eelIm, e.x - ew / 2, e.y - eh, ew, eh); else miniEel(g, e.x, e.y, eh);
    g.font = '22px serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; if (now < sad) g.fillText('😢', e.x, e.y - eh - 6); else if (near && phase === 'run') g.fillText('😨', e.x, e.y - eh - 6); });
  W.wasps.forEach(b => { if (b.alive) hnWasp(g, b.x, b.y + (phase === 'draw' ? Math.sin(now / 200 + b.ph) * 3 : 0), now); });
  hnDrawEx(g, W, L, now, 1);
  if (phase === 'draw') W.hives.forEach(h => { g.font = '20px serif'; g.textAlign = 'center'; g.fillStyle = '#5a3a12'; g.fillText(h.n ? '× ' + h.n : '💤', h.x, h.y - 40); });
  g.font = '30px serif'; g.textBaseline = 'middle'; W.puffs.forEach(p => { const a = (W.t - p[2]) / 600; if (a < 1) { g.globalAlpha = 1 - a; g.fillText('💥', p[0], p[1] - a * 20); g.globalAlpha = 1; } });
  g.font = '20px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#5a3a12';      // 目標與進度(時間條下面)
  const prog = L.goal === 'squash' ? '  💥 ' + (W.kills + W.squash) + '/' + L.need : L.goal === 'trap' ? '  🍯 ' + W.trapped + '/' + Math.max(W.wasps.length + W.hives.reduce((a, h) => a + h.q.length, 0), 1) : '';
  const gt = hnGoal(L).replace('目標:', '🎯 ') + (phase === 'run' ? prog : ''), gw = g.measureText(gt).width + 28;
  if (L.goal) { g.fillStyle = 'rgba(255,255,255,.82)'; g.beginPath(); g.roundRect ? g.roundRect(512 - gw / 2, 35, gw, 27, 13) : g.rect(512 - gw / 2, 35, gw, 27); g.fill(); g.fillStyle = '#5a3a12'; g.fillText(gt, 512, 49); }      // 只有特別目標(壓扁幾隻 / 全部抓到)的關才顯示
  if (phase === 'draw' && !W.strokes.length && !cur) { const cue = '✏️ 在畫面上畫線保護小鰻，再按「放虎頭蜂」！', cw = g.measureText(cue).width + 28, cy = L.goal ? 70 : 35; g.fillStyle = 'rgba(255,251,232,.92)'; g.beginPath(); g.roundRect ? g.roundRect(512 - cw / 2, cy, cw, 30, 15) : g.rect(512 - cw / 2, cy, cw, 30); g.fill(); g.strokeStyle = 'rgba(241,225,176,.9)'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#5a3a12'; g.fillText(cue, 512, cy + 16); }
  if (phase === 'run') { const f = Math.min(1, W.t / (L.T * 1000)); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(312, 14, 400, 18); g.fillStyle = '#43a047'; g.fillRect(312, 14, 400 * f, 18); g.strokeStyle = '#6b5a3a'; g.lineWidth = 3; g.strokeRect(312, 14, 400, 18); }
}
GAMES.bridge = (play, done, loc, Ls) => {
  const hn = Math.max(0, Math.min(HN.LV.length - 1, (Ls[0] && Ls[0].hn) || 0)), L = (Ls[0] && Ls[0].my) || HN.LV[hn], CH = HN.CH[L.ch];      // Ls[0].my:孩子自己設計的關卡
  let drawn = [], cur = null, ink = L.ink, W = null, phase = 'draw', stopped = false, raf, acc = 0, last = 0, fails = 0, sad = 0, ghost = 0; const told = new Set();
  const eelIm = eelImage(64), BW = HN.W, BH = HN.H, cv0 = '<canvas id="cv" width="' + BW + '" height="' + BH + '" style="position:absolute;left:0;top:40px;touch-action:none"></canvas>';
  play.innerHTML = cv0 + `<div class="say" id="inkbar" style="left:20px;top:0;font-size:22px;padding:0 20px;z-index:3"></div>`;
  const cv = document.getElementById('cv'), g = hidpi(cv, BW, BH), pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * BW / r.width, (e.clientY - r.top) * BH / r.height]; };
  const tell = k => { if (told.has(k)) return; told.add(k); toast(HN_TELL[k], 4200); say(HN_TELL[k]); };
  HN.onSound(k => { if (k === 'hole') { SND.soft(); tell('hole'); } });
  function showInk() { const n = Math.max(0, Math.round(ink / L.ink * 12)); document.getElementById('inkbar').innerHTML = zh(L.my ? '🛠 ' + L.t : CH.e + ' ' + CH.n + ' · ' + (L.i + 1) + '/' + HN.LV.filter(x => x.ch === L.ch).length) + '  ' + zh('墨水') + ' ' + '▮'.repeat(n) + '<span style="opacity:.25">' + '▮'.repeat(12 - n) + '</span>'; }
  function build() { W = HN.world(L, drawn); W.lines = drawn; }
  function reset(keep) { phase = 'draw'; if (!keep) { drawn = []; gs = []; ink = L.ink; } build(); showInk(); }
  // 畫線:只認第一根手指(手掌、第二根手指碰到不會打斷)。取樣、沿邊緣滑、墨水用完的規則在 HN.tracer(hornet.js,hn_check 也用同一個)
  // 經過不能畫的地方,手指位置閃紅色 ✕。一次手勢畫出的幾段線,復原時一起收回
  let pid = null, tr = null, g0 = 0, gs = [], bad = null;
  cv.onpointerdown = e => {
    if (phase !== 'draw' || pid !== null) return;
    pid = e.pointerId; try { cv.setPointerCapture(pid); } catch (x) { }
    ghost = 0; g0 = drawn.length; tr = HN.tracer(L, drawn, ink); cur = tr.cur; feed(pos(e));      // 開始畫線,提示虛線就收起來
  };
  function feed(p) { tr.feed(p); after(); }
  function after() {      // tracer 剛剛碰到不能畫的地方 / 剛好用完墨水:閃 ✕、說明一次
    ink = tr.ink;
    if (tr.bad) { bad = { x: tr.bad[0], y: tr.bad[1], t: vnow() }; tr.bad = null; tell('nodraw'); }
    if (tr.dryNow) { tr.dryNow = false; tell('dry'); }
    showInk();
  }
  cv.onpointermove = e => {
    if (e.pointerId !== pid || !cur || phase !== 'draw') return;
    const es = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (es.length ? es : [e]).forEach(ev => feed(pos(ev)));
  };
  function endStroke() {
    if (cur) { tr.end(); after();
      if (cur.length > 1) drawn.push(cur); else if (cur.length === 1 && drawn.length === g0) drawn.push([cur[0], [cur[0][0] + 1, cur[0][1]]]); }      // 只點一下也算一個小點
    cur = null; pid = null; tr = null;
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
    const st = HN.stats(W, { ink: W.ink, lines: drawn }), creative = !!L.cs.f(st, L), first = PERF.miss === 0;      // 第 2 顆星:這一局沒輸過(PERF.miss 會算進再生護盾)
    const ok = L.goal === 'squash' ? '壓扁 ' + L.need + ' 隻了!' : L.goal === 'trap' ? '全部抓到了!' : '撐住了!', msg = ok + (creative && !(first && PERF.hint) ? '過關,還拿到了創意星!' : '過關!還有別的過法喔,看看創意星的挑戰');
    toast(msg, 2600); say(msg);
    setTimeout(() => !stopped && done({ ok: [first, creative], solo: 1, rules: STAR_RULES.bridge(Ls[0]), st }), 1600);
  }
  function render(now) { hnRender(g, W, L, now, { phase, bad, cur, ghost, sad, eelIm }); }
  const loop = now => {
    if (phase === 'run') {
      acc += Math.min(50, now - last); last = now; W.stun = typeof zapped === 'function' && zapped() ? 1 : 0;
      while (acc >= 1000 / 60 && phase === 'run') {
        acc -= 1000 / 60; const nh = W.holes, nk = W.alarms, mv = W.objs.reduce((a, o) => a + o.moved, 0); HN.step(W);
        if (W.alarms > nk) tell('alarm'); if (W.smoke.length) tell('smoke'); if (W.trapped) tell('bait'); if (W.objs.reduce((a, o) => a + o.moved, 0) > mv + 6) tell('push'); HN_TRIG.forEach(([k, f]) => { if (!told.has(k) && f(W)) tell(k); });
        if (!told.has('wind') && (L.winds || []).length && W.wasps.some(w => w.alive && L.winds.some(z => w.x > z.x && w.x < z.x + z.w && w.y > z.y && w.y < z.y + z.h))) tell('wind');
        if (W.lost) { lose(); break; } else if (W.won) { win(); break; }
      }
    }
    render(now); if (!stopped) raf = vRAF(loop);
  };
  put(play, btn('🐝 放虎頭蜂', 420, 600, start, 'go'));
  put(play, btn('↺ 重試', 780, 600, () => { if (phase === 'won') return; if (cur) { cur = null; pid = null; tr = null; } ghost = 0; reset(false); say('重新來一次,把線畫好再放虎頭蜂。'); }, ''));      // 任何時候都能按:蜂收回去、畫的線全部清掉,回到還沒開始的樣子
  put(play, btn('↶ 上一步', 190, 600, () => { if (phase === 'draw' && drawn.length && !cur) { const n = gs.pop() || 1; drawn.splice(-n).forEach(pl => { ink = Math.min(L.ink, ink + hnLen(pl)); }); build(); showInk(); } }, ''));
  reset(false); raf = vRAF(loop);
  const know = L.i === 0 ? CH.know : '';      // 每章第一關多說一段知識
  if (!L.my) say(CH.n + ',' + L.t + '。' + (L.goal ? hnGoal(L) + '。' : '') + L.intro + know);
  let hc = 0;      // 💡 按第幾次:單數次 = 提示虛線和畫法,雙數次 = 創意星的方向(只有文字)
  window.__hn = { L, get W() { return W; }, get phase() { return phase; }, get drawn() { return drawn; }, get fails() { return fails; }, get ghost() { return ghost; }, start, addLine: pl => { drawn.push(pl); gs.push(1); build(); }, reset };
  return {
    stop() { stopped = true; vCAF(raf); },
    hint() {      // 虛線一直顯示,到開始畫線或按重試才收起來;自訂關卡不出聲,只打開說明框
      if (L.my) return HN.myHelp(L);
      const t = ++hc % 2 ? (ghost = 1, L.hint) : '創意星:' + L.cs.t + '。' + L.idea; say(t); toast(t, 4200);
    }
  };
};
