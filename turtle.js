'use strict';
/* ===== 海龜兩個遊戲(E-8):海龜吃什麼?(拖著海龜吃真正的食物、不要誤吃垃圾、記得換氣、掙脫漁網)+ 關燈救小海龜(關燈解謎,小海龜才不會爬錯方向)=====
   TU.CH / TU.LV:海龜吃什麼 3 章 × 4 關 = 12 關;LG.LV:關燈救小海龜 4 章 × 3 關 = 12 關。
   shortcut: 食物與垃圾都用 canvas 畫的向量圖(不用圖片檔),看起來像的地方是故意的;之後有美術圖再換掉 drawItem 就好。 */
const TU = {};
TU.CH = [
  { n: '革龜吃水母', e: '🪼', food: 'jelly', trash: 'bag', fn: '水母', tn: '塑膠袋', know: '革龜最愛吃水母。可是在海裡,飄著的塑膠袋看起來很像水母,海龜常常搞錯。看仔細:水母會一縮一縮地[˙ㄉㄜ]游,塑膠袋只是跟著水漂。' },
  { n: '綠蠵龜吃海草', e: '🌿', food: 'grass', trash: 'rope', fn: '海草', tn: '塑膠繩', know: '綠蠵龜長大以後,最愛吃海草和海藻。海裡的塑膠繩和海草一樣細細長長的,要看清楚,綠色柔軟的才是海草。' },
  { n: '玳瑁吃海綿', e: '🧽', food: 'sponge', trash: 'foam', fn: '海綿', tn: '保麗龍', know: '玳瑁的嘴巴尖尖的像鳥嘴,很會從珊瑚礁的縫裡找海綿吃。黃黃、有小洞的是海綿,白白的碎塊是保麗龍,不能吃。' }
];
TU.HARM = {
  bag: '塑膠袋吃進肚子裡,消化不掉,會塞住腸子,讓海龜吃不下真正的食物。',
  rope: '塑膠繩會纏在海龜的嘴巴和肚子裡,讓牠很不舒服。',
  foam: '保麗龍會碎成好多小碎片,海龜吃進去消化不掉,肚子會很痛。'
};
TU.NET = '漁網會纏住海龜,牠就沒辦法浮到水面換氣。很多海龜是被丟掉的漁網困住的。連續點一點,快幫牠掙脫!';
TU.AIR = '海龜用肺呼吸。雖然很會潛水,還是要浮到水面上換氣。氣快用完時,趕快游到最上面!';
// 關卡:goal 要吃幾個食物、trash 垃圾的機率、net 漁網幾張、air 氣從滿到空幾秒、sp 漂流速度倍數
TU.LV = [
  { ch: 0, t: '水母和塑膠袋', h: '拖著海龜去吃水母。像水母的塑膠袋不能吃!', goal: 6, trash: .2, net: 0, air: 34, sp: 1 },
  { ch: 0, t: '更多塑膠袋', h: '塑膠袋變多了,看仔細再吃。游到最上面可以換氣。', goal: 8, trash: .35, net: 0, air: 28, sp: 1 },
  { ch: 0, t: '漁網來了', h: '小心漂來的漁網!被纏住了,就連續點一點掙脫。', goal: 8, trash: .35, net: 2, air: 28, sp: 1 },
  { ch: 0, t: '革龜大挑戰', h: '塑膠袋、漁網都有,還要記得換氣。', goal: 10, trash: .4, net: 3, air: 24, sp: 1.15 },
  { ch: 1, t: '海草和塑膠繩', h: '綠蠵龜要吃海草。細細長長的塑膠繩不能吃!', goal: 7, trash: .3, net: 0, air: 30, sp: 1 },
  { ch: 1, t: '繩子變多了', h: '塑膠繩混在海草裡,看清楚顏色和形狀。', goal: 9, trash: .4, net: 0, air: 26, sp: 1.05 },
  { ch: 1, t: '漁網和海草', h: '漁網又漂來了,別讓牠纏住。', goal: 9, trash: .4, net: 3, air: 26, sp: 1.1 },
  { ch: 1, t: '綠蠵龜大挑戰', h: '繩子很多,還有漁網,氣用得[˙ㄉㄜ]很快。', goal: 11, trash: .45, net: 3, air: 22, sp: 1.2 },
  { ch: 2, t: '海綿和保麗龍', h: '玳瑁要吃海綿。白白的保麗龍不能吃!', goal: 8, trash: .35, net: 0, air: 28, sp: 1.1 },
  { ch: 2, t: '保麗龍碎塊', h: '保麗龍碎塊漂得很快,要看仔細。', goal: 10, trash: .45, net: 0, air: 24, sp: 1.25 },
  { ch: 2, t: '漁網來了', h: '漂得快的漁網,要提早閃開。', goal: 10, trash: .45, net: 3, air: 24, sp: 1.3 },
  { ch: 2, t: '玳瑁大挑戰', h: '保麗龍和漁網都變多了,氣用得[˙ㄉㄜ]很快,你是海龜的好幫手!', goal: 12, trash: .5, net: 4, air: 20, sp: 1.4 }
].map((L, i, A) => Object.assign(L, { i, n: A.filter(x => x.ch === L.ch).indexOf(L) + 1 }));
STAR_RULES.stars = ['吃夠食物過關', '沒有誤吃垃圾', '換氣條從來沒有見底'];
MGL.stars = TU.LV;

// ---- 向量圖:(x, y) 中心,s 大小,t 時間 ----
TU.draw = (g, k, x, y, s, t) => {
  g.save(); g.translate(x, y); g.lineJoin = g.lineCap = 'round';
  if (k === 'jelly') {      // 水母:圓圓的傘一縮一縮,長長的觸手飄動
    const p = 1 + .1 * Math.sin(t * 5); g.scale(1, p); g.fillStyle = 'rgba(255,170,200,.88)'; g.beginPath(); g.ellipse(0, -s * .1, s * .5, s * .38 * 1, 0, Math.PI, 0); g.fill();
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-s * .12, -s * .25, s * .13, s * .07, -.4, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,140,190,.9)'; g.lineWidth = s * .06;
    for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * s * .18, -s * .08); for (let j = 1; j <= 4; j++) g.lineTo(i * s * .18 + Math.sin(t * 4 + i + j) * s * .07, -s * .08 + j * s * .17); g.stroke(); }
  } else if (k === 'bag') {      // 塑膠袋:白白皺皺的,有兩個提把,不會一縮一縮
    g.rotate(Math.sin(t * 1.3) * .12); g.fillStyle = 'rgba(245,245,250,.92)'; g.strokeStyle = 'rgba(150,160,175,.95)'; g.lineWidth = s * .05;
    g.beginPath(); g.moveTo(-s * .38, -s * .28); g.lineTo(s * .38, -s * .3); g.lineTo(s * .44, s * .34); g.quadraticCurveTo(0, s * .46, -s * .44, s * .32); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.arc(-s * .2, -s * .3, s * .13, Math.PI, 0); g.arc(s * .2, -s * .32, s * .13, Math.PI, 0); g.stroke();
    g.lineWidth = s * .025; [[-.2, -.05, -.05, .25], [.1, -.15, .25, .2], [-.3, .1, -.2, .3]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a * s, b * s); g.lineTo(c * s, d * s); g.stroke(); });
  } else if (k === 'grass') {      // 海草:綠色柔軟的葉子在水裡搖
    g.strokeStyle = '#2e9e4f'; g.lineWidth = s * .13; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(i * s * .2, s * .45); g.quadraticCurveTo(i * s * .2 + Math.sin(t * 2 + i) * s * .25, 0, i * s * .25 + Math.sin(t * 2 + i + 1) * s * .2, -s * .45); g.stroke(); }
  } else if (k === 'rope') {      // 塑膠繩:顏色鮮豔、硬硬打結的線
    g.strokeStyle = '#e8613a'; g.lineWidth = s * .09; g.beginPath(); g.moveTo(-s * .45, s * .2); g.bezierCurveTo(-s * .2, -s * .5, s * .1, s * .5, s * .45, -s * .2); g.stroke();
    g.strokeStyle = '#3b82c4'; g.beginPath(); g.moveTo(-s * .4, -s * .25); g.bezierCurveTo(-s * .05, s * .4, s * .15, -s * .45, s * .4, s * .25); g.stroke(); g.fillStyle = '#e8613a'; g.beginPath(); g.arc(s * .02, 0, s * .1, 0, 7); g.fill();
  } else if (k === 'sponge') {      // 海綿:黃黃的,身上有一個一個小洞
    g.fillStyle = '#f5c542'; g.beginPath(); g.ellipse(0, 0, s * .45, s * .36, .2, 0, 7); g.fill(); g.fillStyle = '#c99a1c'; [[-.2, -.08, .07], [.1, -.15, .06], [.2, .1, .08], [-.05, .12, .06], [-.28, .12, .05]].forEach(([a, b, r]) => { g.beginPath(); g.arc(a * s, b * s, r * s, 0, 7); g.fill(); });
  } else if (k === 'foam') {      // 保麗龍:白白的小碎塊,表面有小顆粒
    g.rotate(t * .6); g.fillStyle = '#fafafa'; g.strokeStyle = '#c9ced6'; g.lineWidth = s * .04; g.beginPath(); g.moveTo(-s * .4, -s * .25); g.lineTo(s * .1, -s * .38); g.lineTo(s * .42, -s * .05); g.lineTo(s * .3, s * .32); g.lineTo(-s * .25, s * .36); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#d8dce2'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(((i * 37) % 60 - 30) * s / 100, ((i * 53) % 50 - 25) * s / 100, s * .028, 0, 7); g.fill(); }
  }
  g.restore();
};

GAMES.stars = (play, done, loc, Ls) => {
  const L = Ls[0] && Ls[0].goal ? Ls[0] : TU.LV[0], CH = TU.CH[L.ch], W = 1024, H = 540;
  let stopped = false, raf, over = false, ex = 512, ey = 200, tx = 512, ty = 200, pid = null, items = [], nets = [], fx = [], eaten = 0, trashEaten = 0, airEmpty = false, air = 100, slowUntil = 0, tangled = null, told = new Set();
  const t0 = vnow(); let last = t0, nextSpawn = t0 + 700, nextNet = t0 + 4000, netsLeft = L.net, hintAt = 0;
  play.innerHTML = `<canvas id="cv" width="${W}" height="${H}" style="position:absolute;left:0;top:40px;touch-action:none"></canvas><div class="say" id="tsc" style="left:20px;top:0;font-size:22px;padding:0 20px;z-index:3"></div>`;
  const cv = document.getElementById('cv'), g = hidpi(cv, W, H), pos = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height]; };
  cv.onpointerdown = e => {
    if (pid === null || pid === e.pointerId || e.isPrimary) { pid = e.pointerId; try { cv.setPointerCapture(pid); } catch (x) { } [tx, ty] = pos(e); }      // 只有第一根手指能帶海龜走;isPrimary:漏接放開事件時還能重新接手
    if (tangled) { tangled.tap++; SND.pop(); if (tangled.tap >= tangled.need) { tangled.net.gone = 1; tangled = null; toast('掙脫了!快去換氣', 2000); } }
  };
  cv.onpointermove = e => { if (e.pointerId === pid) [tx, ty] = pos(e); };
  cv.onpointerup = cv.onpointercancel = e => { if (e.pointerId === pid) pid = null; };
  const tell = (k, txt) => { if (told.has(k)) return; told.add(k); toast(txt, 5200); say(txt); };
  const hud = () => { document.getElementById('tsc').innerHTML = CH.e + ' ' + zh(CH.n) + '  ' + zh('吃到') + ' ' + eaten + ' / ' + L.goal + '  ·  ' + zh('換氣') + ' ' + '▮'.repeat(Math.max(0, Math.ceil(air / 10))) + '<span style="opacity:.25">' + '▮'.repeat(10 - Math.max(0, Math.ceil(air / 10))) + '</span>'; };
  const spawn = now => {
    const food = items.filter(i => !i.bad).length < 2 || Math.random() >= L.trash, fromL = Math.random() < .5, v = (50 + Math.random() * 60) * L.sp;
    items.push({ x: fromL ? -40 : W + 40, y: 130 + Math.random() * 360, vx: fromL ? v : -v, bad: !food, ph: Math.random() * 6, k: food ? CH.food : CH.trash });
    nextSpawn = now + (950 - Math.min(400, eaten * 20)) / L.sp * (.7 + Math.random() * .6);
  };
  function loop(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; const el = (now - t0) / 1000;
    if (!over) {
      // 氣:越過水面就換氣;沒氣了頭暈、游得慢
      if (ey < 95) { if (air < 100) { air = Math.min(100, air + 70 * dt); if (air < 40) tell('air', TU.AIR); } } else air = Math.max(0, air - 100 / L.air * dt);
      if (air <= 0 && !airEmpty) { airEmpty = true; perfMiss(); SND.soft(); tell('air', TU.AIR); }
      const sp = 300 * (air <= 0 ? .35 : 1) * (now < slowUntil ? .5 : 1);
      if (!tangled) { const dx = tx - ex, dy = Math.max(70, Math.min(H - 40, ty)) - ey, d = Math.hypot(dx, dy), m = Math.min(d, sp * dt); if (d > 1) { ex += dx / d * m; ey += dy / d * m; } }
      if (now >= nextSpawn) spawn(now);
      if (netsLeft > 0 && now >= nextNet) { netsLeft--; const fromL = Math.random() < .5; nets.push({ x: fromL ? -90 : W + 90, y: 200 + Math.random() * 250, vx: (fromL ? 1 : -1) * 70 * L.sp, r: 70 }); nextNet = now + 6500 / L.sp; }
      items.forEach(i => { i.x += i.vx * dt; i.y += Math.sin(el * 1.6 + i.ph) * 18 * dt; }); nets.forEach(n => { n.x += n.vx * dt; });
      items = items.filter(i => {
        if (Math.hypot(i.x - ex, i.y - ey) < 52) {
          if (i.bad) { trashEaten++; perfMiss(); slowUntil = now + 4000; SND.soft(); fx.push({ x: i.x, y: i.y, t: 0, txt: '😖' }); tell('h' + i.k, TU.HARM[i.k]); }
          else { eaten++; SND.pop(); fx.push({ x: i.x, y: i.y, t: 0, txt: '+1' }); if (eaten >= L.goal && !over) win(); }
          return false;
        }
        return i.x > -80 && i.x < W + 80;
      });
      nets.forEach(n => { if (!tangled && !n.gone && Math.hypot(n.x - ex, n.y - ey) < n.r + 20) { tangled = { net: n, tap: 0, need: 8 }; SND.soft(); tell('net', TU.NET); } });
      nets = nets.filter(n => !n.gone && n.x > -160 && n.x < W + 160);
      fx.forEach(f => { f.t += dt; f.y -= 40 * dt; }); fx = fx.filter(f => f.t < .8); hud();
    }
    // ---- 畫面 ----
    g.clearRect(0, 0, W, H); const sk = g.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, '#7fd6f2'); sk.addColorStop(1, '#14507f'); g.fillStyle = sk; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(0, 62, W, 5); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(0, 0, W, 62);
    g.fillStyle = '#c7b377'; g.fillRect(0, H - 24, W, 24);
    g.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 10; i++) { const bx = (i * 131 + el * 14) % W, by = 120 + (i * 79) % 340; g.beginPath(); g.arc(bx, by, 4 + i % 3, 0, 7); g.fill(); }
    nets.forEach(n => { g.strokeStyle = 'rgba(230,230,230,.9)'; g.lineWidth = 3; g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.arc(n.x, n.y, n.r, 0, 7); g.fill(); g.stroke(); for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(n.x + i * n.r / 3, n.y - n.r); g.lineTo(n.x + i * n.r / 3, n.y + n.r); g.moveTo(n.x - n.r, n.y + i * n.r / 3); g.lineTo(n.x + n.r, n.y + i * n.r / 3); g.stroke(); } });
    items.forEach(i => TU.draw(g, i.k, i.x, i.y, 64, el + i.ph));
    // 海龜(用鰻的圖當小駕駛,海龜用表情圖示)
    g.font = '80px serif'; g.fillStyle = '#000'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.save(); g.translate(ex, ey); if (tx < ex - 5) g.scale(-1, 1); if (air <= 0) g.rotate(Math.sin(el * 8) * .2); g.fillText('🐢', 0, 0); g.restore();
    if (tangled) { g.strokeStyle = 'rgba(240,240,240,.95)'; g.lineWidth = 3; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(ex - 50, ey + i * 20); g.lineTo(ex + 50, ey + i * 20 + 8); g.moveTo(ex + i * 20, ey - 50); g.lineTo(ex + i * 20 + 8, ey + 50); g.stroke(); } g.font = 'bold 30px sans-serif'; g.fillStyle = '#fff'; g.fillText('連續點!' + tangled.tap + '/' + tangled.need, ex, ey - 70); }
    // 圖例:好吃的、不能吃的
    g.fillStyle = 'rgba(255,255,255,.82)'; g.fillRect(W - 270, 6, 262, 50); g.font = '20px sans-serif'; g.fillStyle = '#245'; g.textAlign = 'left'; TU.draw(g, CH.food, W - 244, 31, 38, el); g.fillText('✔ ' + CH.fn, W - 218, 33); TU.draw(g, CH.trash, W - 122, 31, 38, 0); g.fillText('✘ ' + CH.tn, W - 98, 33); g.textAlign = 'center';
    g.font = '28px sans-serif'; g.fillStyle = '#fff'; fx.forEach(f => g.fillText(f.txt, f.x, f.y));
    if (ey < 95 && air < 100) { g.font = '22px sans-serif'; g.fillStyle = '#fff'; g.fillText('呼~換氣中', ex, ey - 50); }
    if (hintAt > now) { const f = items.filter(i => !i.bad).sort((a, b) => Math.hypot(a.x - ex, a.y - ey) - Math.hypot(b.x - ex, b.y - ey))[0]; if (f) { g.strokeStyle = '#ffeb3b'; g.lineWidth = 6; g.beginPath(); g.arc(f.x, f.y, 44 + 4 * Math.sin(el * 8), 0, 7); g.stroke(); } }
    if (!stopped && !over) raf = vRAF(loop);
  }
  function win() {
    over = true; SND.ok(); BONUS.n = Math.min(8, Math.floor(eaten / 3) + (trashEaten ? 0 : 1));
    const t = (trashEaten ? '吃飽了!不過有誤吃垃圾,下次要看仔細。' : '吃飽了,而且都是真正的食物!') + (airEmpty ? '' : '換氣也都剛剛好。'); toast(t, 4200); say(t);
    whenVoiceDone(() => vTimeout(() => !stopped && done({ sc: Math.max(.3, 1 - trashEaten * .15), ok: [trashEaten === 0, !airEmpty], rules: STAR_RULES.stars }), 600));
  }
  raf = vRAF(loop); say(CH.n + '。' + L.t + '。' + L.h + (L.n === 1 ? CH.know : '')); if (L.n === 1) toast(CH.know, 6000);
  window.__tt = { get eaten() { return eaten; }, get items() { return items; }, get nets() { return nets; }, get air() { return air; }, get trash() { return trashEaten; }, get airEmpty() { return airEmpty; }, get tangled() { return tangled; }, L, aim: (x, y) => { tx = x; ty = y; }, get pos() { return [ex, ey]; }, tapTangle: () => cv.onpointerdown({ pointerId: 1, clientX: 0, clientY: 0 }) };
  return {
    stop() { stopped = true; vCAF(raf); },
    hint() { hintAt = vnow() + 2500; const t = '游去吃有黃色圈圈的' + CH.fn + '。氣少了,就游到最上面換氣'; toast(t, 3200); say(t); }
  };
};

/* ===== 關燈救小海龜 =====
   LG.LV:n 邊長、k 用幾次打亂、lamps 哪幾格是路燈(關掉的路燈換成紅光燈)、links 連動窗戶 [[a,b]];格子編號 = 列 × n + 欄
   每一關的起始燈光,是「從全部關好的樣子,隨機按 k 下」做出來的,一定有解;最少次數用 GF(2) 高斯消去法算。 */
const LG = {};
LG.CH = [
  { n: '小海灘的夜晚', e: '🏖️', know: '小海龜孵出來以後,會朝最亮的地方爬,那是月光照著的大海。可是房子的燈光太亮,牠們就會爬錯方向。把窗戶的燈關掉,小海龜才找得到海。' },
  { n: '路燈變紅光', e: '🏮', know: '海邊的路燈也會讓小海龜迷路。有些保護區把路燈換成紅色的燈,小海龜比較不會被紅光影響,人也還是看得清楚路。' },
  { n: '連動的窗戶', e: '🔗', know: '有些房子的燈用同一個開關,按一個,另一個也會跟著亮或暗。找出它們的關係,想一想要按哪裡。' },
  { n: '望安保護區', e: '🐢', know: '澎湖的望安島,是台灣綠蠵龜很重要的產卵地,那裡設有保護區。晚上把不需要的燈關掉,不但保護小海龜,也能節省電。' }
];
LG.LV = [
  { ch: 0, t: '按一格,它和旁邊的燈一起換', h: '按一格,它和上下左右的燈會一起換亮暗。把所有的燈都關掉!', n: 3, k: 2, seed: 11 },
  { ch: 0, t: '再多一點燈', h: '3×3 的燈,想想看要按哪幾個。', n: 3, k: 3, seed: 12 },
  { ch: 0, t: '4×4 的海灘小鎮', h: '格子變大了,可以從左上角開始一排一排想。', n: 4, k: 4, seed: 13 },
  { ch: 1, t: '路燈換成紅光燈', h: '路燈不是關掉,而是換成紅光燈。白色的路燈要換掉,紅色的就可以了。', n: 3, k: 2, seed: 21, lamps: [0, 1, 2] },
  { ch: 1, t: '兩排路燈', h: '上面兩排是路燈,下面是窗戶。', n: 4, k: 4, seed: 22, lamps: [0, 1, 2, 3, 4, 5, 6, 7] },
  { ch: 1, t: '路燈和窗戶', h: '5×5 的小鎮,最上面一排是路燈。', n: 5, k: 4, seed: 23, lamps: [0, 1, 2, 3, 4] },
  { ch: 2, t: '兩扇連動的窗戶', h: '有🔗記號的窗戶是連動的:按其中一扇,另一扇也會換。', n: 3, k: 3, seed: 31, links: [[0, 8]] },
  { ch: 2, t: '兩組連動', h: '兩組連動的窗戶,按的時候想一想它們的關係。', n: 4, k: 4, seed: 32, links: [[0, 15], [3, 12]] },
  { ch: 2, t: '連動加路燈', h: '路燈、窗戶、連動的窗戶,全部一起來。', n: 4, k: 5, seed: 33, lamps: [0, 1, 2, 3], links: [[4, 11]] },
  { ch: 3, t: '保護區的海灘', h: '5×5 的燈,每一盞都要關掉或換成紅光燈。', n: 5, k: 5, seed: 41, lamps: [0, 1, 2, 3, 4] },
  { ch: 3, t: '連動的保護區', h: '5×5,還有連動的窗戶。', n: 5, k: 6, seed: 42, lamps: [0, 4], links: [[6, 18], [8, 16]] },
  { ch: 3, t: '守護小海龜大挑戰', h: '最後一關:路燈、窗戶、連動,通通要處理好,小海龜才找得到海。', n: 5, k: 7, seed: 43, lamps: [0, 1, 2, 3, 4, 20, 21, 22, 23, 24], links: [[6, 18], [8, 16], [12, 10]] }
];
LG.eff = (L, i) => {      // 按第 i 格,會換哪幾格
  const n = L.n, x = i % n, y = Math.floor(i / n), out = [i];
  [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const X = x + dx, Y = y + dy; if (X >= 0 && X < n && Y >= 0 && Y < n) out.push(Y * n + X); });
  (L.links || []).forEach(([a, b]) => { if (a === i) out.push(b); else if (b === i) out.push(a); });
  return out;
};
// 解 M·x = s(GF(2))取按的次數最少的一組;沒有解回傳 null
LG.solve = (L, s) => {
  const N = L.n * L.n, rows = Array.from({ length: N }, () => Array(N + 1).fill(0));
  for (let c = 0; c < N; c++) LG.eff(L, c).forEach(r => { rows[r][c] ^= 1; }); for (let r = 0; r < N; r++) rows[r][N] = s[r] ? 1 : 0;
  const piv = []; let r = 0;
  for (let c = 0; c < N && r < N; c++) {
    let p = -1; for (let k = r; k < N; k++) if (rows[k][c]) { p = k; break; } if (p < 0) continue;
    [rows[r], rows[p]] = [rows[p], rows[r]]; for (let k = 0; k < N; k++) if (k !== r && rows[k][c]) for (let j = c; j <= N; j++) rows[k][j] ^= rows[r][j]; piv.push(c); r++;
  }
  for (let k = r; k < N; k++) if (rows[k][N]) return null;
  const free = []; for (let c = 0; c < N; c++) if (!piv.includes(c)) free.push(c);
  let best = null;
  for (let m = 0; m < (1 << free.length); m++) {
    const x = Array(N).fill(0); free.forEach((c, j) => { x[c] = m >> j & 1; });
    piv.forEach((c, k) => { let v = rows[k][N]; free.forEach(f => { if (rows[k][f] && x[f]) v ^= 1; }); x[c] = v; });
    const w = x.reduce((a, b) => a + b, 0); if (!best || w < best.w) best = { w, x };
  }
  return best;
};
LG.LV.forEach((L, i, A) => {
  const N = L.n * L.n; let a = L.seed * 2654435761 >>> 0; const rnd = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const s = Array(N).fill(0), cand = [...Array(N).keys()]; for (let j = N - 1; j > 0; j--) { const q = Math.floor(rnd() * (j + 1)); [cand[j], cand[q]] = [cand[q], cand[j]]; }
  cand.slice(0, L.k).forEach(c => LG.eff(L, c).forEach(r => { s[r] ^= 1; }));
  Object.assign(L, { i, s0: s, W: N, min: LG.solve(L, s).w, num: A.filter(x => x.ch === L.ch).indexOf(L) + 1 });
});
STAR_RULES.lights = ['過關', '按的次數不超過最少次數的 1.5 倍', '用最少次數過關'];
MGL.lights = LG.LV;
LG.KNOW = {
  bright: '小海龜孵出來以後,會朝最亮的地方爬。太亮的房子燈光會讓牠們爬錯方向。',
  free: '燈都處理好了!月亮出來了,小海龜朝著海邊爬過去,平安回到大海裡。'
};

GAMES.lights = (play, done, loc, Ls) => {
  const L = Ls[0] && Ls[0].n && Ls[0].s0 ? Ls[0] : LG.LV[0], CH = LG.CH[L.ch], n = L.n, lamps = new Set(L.lamps || []), cs = Math.min(92, Math.floor(430 / n) - 8);
  let s = L.s0.slice(), presses = 0, hist = [], hl = -1, fin = false, stopped = false;
  const ox = 330, oy = 130, pairColor = ['#e91e63', '#3f51b5', '#009688'];
  const linkOf = i => (L.links || []).findIndex(([a, b]) => a === i || b === i);
  play.innerHTML = `<div class="say" style="left:62px;top:0;width:900px;text-align:center;font-size:24px;box-sizing:border-box;padding:0 20px">${CH.e} ${zh(CH.n + ':' + L.t)}</div><div id="lgh" class="say" style="left:62px;top:60px;width:900px;text-align:center;font-size:24px;box-sizing:border-box;padding:0 20px"></div>
    <div id="lgsky" style="position:absolute;left:0;top:112px;width:1024px;height:480px;background:linear-gradient(#10163a,#2a3a78);z-index:0"></div><div style="position:absolute;left:0;top:480px;width:260px;height:112px;background:#e7d49a;z-index:1"></div><div style="position:absolute;left:800px;top:112px;width:224px;height:480px;background:linear-gradient(90deg,#1c5f93,#2d86c4);z-index:1"></div>
    <div id="lgmoon" style="position:absolute;left:880px;top:130px;font-size:80px;z-index:2;opacity:0;transition:opacity 1.2s">🌕</div><div id="lgt" style="position:absolute;left:70px;top:496px;font-size:64px;z-index:5;transition:left 2.6s linear,top 2.6s linear">🐢</div><div id="lgbox" style="position:absolute;left:0;top:0;z-index:3"></div><div id="lgbar" style="z-index:6"></div>`;
  const box = play.querySelector('#lgbox'), bar = play.querySelector('#lgbar');
  function render() {
    box.innerHTML = ''; document.getElementById('lgh').innerHTML = `${zh('按了')} ${presses} ${zh('次')}  ·  ${zh('最少')} ${L.min} ${zh('次')}`;
    s.forEach((v, i) => {
      const el = document.createElement('div'), lamp = lamps.has(i), x = i % n, y = Math.floor(i / n), lk = linkOf(i);
      el.style.cssText = `position:absolute;left:${ox + x * (cs + 8)}px;top:${oy + 40 + y * (cs + 8)}px;width:${cs}px;height:${cs}px;border-radius:${lamp ? 50 : 14}%;box-sizing:border-box;border:4px solid ${lk >= 0 ? pairColor[lk % 3] : '#5a6a98'};display:flex;align-items:center;justify-content:center;font-size:${cs * .5}px;cursor:pointer;touch-action:manipulation;user-select:none;` +
        (v ? `background:${lamp ? '#fff7b0' : '#ffd54f'};box-shadow:0 0 22px 6px rgba(255,235,120,.75)` : `background:${lamp ? '#6a1d1d' : '#232a4d'}`) + (i === hl ? ';outline:6px solid #43a047' : '');
      el.textContent = lamp ? (v ? '💡' : '🏮') : '🪟'; if (!lamp && !v) el.style.opacity = '.7';
      if (lk >= 0) el.insertAdjacentHTML('beforeend', `<span style="position:absolute;right:-2px;top:-6px;font-size:${cs * .28}px">🔗</span>`);
      el.onclick = () => press(i); box.appendChild(el);
    });
  }
  function press(i, undo) {
    if (fin) return; if (!undo) hist.push(i); LG.eff(L, i).forEach(r => { s[r] ^= 1; }); presses += undo ? -1 : 1; hl = -1; SND.pop(); render();
    if (!s.some(Boolean)) win();
  }
  function win() {
    fin = true; SND.ok(); document.getElementById('lgmoon').style.opacity = 1; const sky = document.getElementById('lgsky'); sky.style.transition = 'background 1.2s'; sky.style.background = 'linear-gradient(#27407f,#5a77c4)';
    const t = document.getElementById('lgt'); setTimeout(() => { t.style.left = '840px'; t.style.top = '400px'; }, 100);
    const best = L.min, txt = LG.KNOW.free + (presses === best ? '剛好是最少次數!' : '最少只要 ' + best + ' 次。'); toast(txt, 5200); say(LG.KNOW.free + (presses === best ? '剛好是最少次數!' : '還可以再少幾次喔。'));
    whenVoiceDone(() => vTimeout(() => !stopped && done({ sc: Math.min(1, best / Math.max(1, presses)), ok: [presses <= Math.floor(best * 1.5 + 1e-6), presses === best], rules: STAR_RULES.lights }), 1800));
  }
  put(bar, btn('↶ 上一步', 62, 620, () => { if (fin) return; const i = hist.pop(); if (i == null) { toast('還沒有按任何一格'); return; } press(i, 1); }, ''));
  put(bar, btn('↺ 重來', 790, 620, () => { if (fin) return; s = L.s0.slice(); presses = 0; hist = []; hl = -1; render(); }, ''));
  render(); say(CH.n + '。' + L.t + '。' + L.h + (L.num === 1 ? CH.know : '')); if (L.num === 1) toast(CH.know, 6000)
  window.__lg = { get s() { return s; }, get presses() { return presses; }, get fin() { return fin; }, L, press, solve: () => LG.solve(L, s) };
  return {
    stop() { stopped = true; },
    hint() { if (fin) return; const r = LG.solve(L, s); if (!r) { toast('按「重來」再試一次'); return; } hl = r.x.findIndex(Boolean); render(); const t = '按綠色框框的那一格'; toast(t, 2600); say(t); }
  };
};
