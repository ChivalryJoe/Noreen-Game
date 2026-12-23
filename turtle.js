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

/* ===== 關燈救小海龜 13~18 關:護龜路線 =====
   gr:每一列從左(卵窩)到右(大海)的燈。o 亮的、. 暗的(按了會換);R 紅光燈亮著、r 紅光燈沒亮(按了也會換,最後一定要亮);F 關不掉的大燈。
   nest 卵窩在哪幾列;pull = 亮的燈會吸引旁邊那一格的小海龜;cap 有幾個燈罩(只能裝在大燈上);min 由求解器算好(turtle_check.mjs 會重算核對)。 */
LG.PATH = [
  { t: '不用全部關掉!只要讓卵窩到海邊的路變暗', min: 3, gr: ['o.o.o', '..ooo', 'o.ooo', 'ooooo', 'oooo.'], nest: [0],
    h: '按一格,它和上下左右的燈會一起換亮暗。小海龜只走暗的格子:讓牠從卵窩走到右邊的海,就過關了!',
    out: '沒有燈光的沙灘上,海面會反射月光和星光,看起來比陸地亮,所以小海龜出生以後,會朝著亮亮的大海爬過去。' },
  { t: '紅光燈要留著:最後每一盞都要亮', min: 4, gr: ['ro.o', '..oo', 'oooR', 'ooRr'], nest: [1],
    h: '紅光燈要留給人看路,最後每一盞都要亮著。小海龜對紅光的反應很弱,紅光燈亮著的格子,牠也敢走。',
    out: '研究發現,小綠蠵龜對藍光的反應很強,對紅光的反應弱很多。所以海邊一定要點燈的地方,紅光燈比白光燈適合。' },
  { t: '小海龜會往最亮的方向爬:路的旁邊也不能太亮', min: 4, pull: 1, gr: ['o.o..', '...o.', 'oo.oo', 'oo...', 'o.oo.'], nest: [1],
    h: '小海龜會往最亮的方向爬。暗的格子旁邊,上下左右只要有白光,牠就會被吸引過去。要讓整條路都離白光遠一點!',
    out: '研究人員在蘭嶼的沙灘做過實驗:燈關掉的時候,小海龜全都朝大海爬;打開白光燈,大部分就爬向燈光了。黃光的影響比白光小。' },
  { t: '關不掉的大燈:幫它裝上燈罩', min: 5, pull: 1, cap: 1, gr: ['..o.o', '.o.F.', 'ooo.o', 'o...o', 'o.Fo.'], nest: [1],
    h: '港口的大燈關不掉,可是點一下可以裝燈罩。裝了燈罩,光只照自己那一格,不會吸引旁邊的小海龜。燈罩只有 1 個!',
    out: '蘭嶼的實驗也試過燈罩:在有月光的晚上,路燈裝了燈罩,就有更多小海龜找得到海。' },
  { t: '兩個卵窩:兩窩小海龜都要爬到海裡', min: 5, gr: ['oR..o', 'ooo.o', '.oooo', 'R..oo', 'oRo.o'], nest: [0, 4],
    h: '這次有兩個卵窩,兩邊的小海龜都要有路走到海。紅光燈一樣每一盞都要亮著。',
    out: '海洋保育署的海龜保育計畫寫到,澎湖、小琉球和蘭嶼都有光害的問題。改善路燈和住家的戶外燈,就能幫助海龜。' },
  { t: '護龜路線總挑戰:紅光燈、大燈、兩個卵窩一起來', min: 6, pull: 1, cap: 1, gr: ['..ooo', 'rFoo.', 'oRoRo', 'oooo.', '.oo..'], nest: [1, 3],
    h: '兩窩小海龜都要到海邊,紅光燈每一盞都要亮著,路旁不能有白光,大燈只有 1 個燈罩可以用。先想好路線再按!',
    out: '小琉球產卵沙灘附近,已經有 42 盞路燈換成對海龜友善的燈。你也是護龜路線的設計師了!' }
];
LG.RULES = ['讓小海龜都爬到海裡', '動作不超過最少次數的 1.5 倍', '用最少次數過關'];
LG.PATH.forEach((L, j) => Object.assign(L, { gp: 1, i: 12 + j, n: L.gr.length, rules: LG.RULES }));
LG.bits = (L, cs) => L.gr.join('').split('').reduce((m, c, i) => cs.includes(c) ? m | 1 << i : m, 0);
LG.start = L => ({ on: LG.bits(L, 'oRF'), cap: 0 });      // on 亮著的燈、cap 裝了燈罩的大燈(都是位元)
LG.cross = (L, i) => { const F = LG.bits(L, 'F'); return LG.eff({ n: L.n }, i).reduce((m, k) => m | 1 << k, 0) & ~F; };      // 按一格會換哪幾格;大燈換不了
// 小海龜敢走的格子:沒有白光;有 pull 時,旁邊也不能有白光(紅光和裝了燈罩的燈不會吸引牠)
LG.safe = (L, st) => {
  const n = L.n, all = 2 ** (n * n) - 1, white = st.on & ~LG.bits(L, 'Rr'); let bad = white;
  if (L.pull) for (let i = 0; i < n * n; i++) if (white & ~st.cap & 1 << i) bad |= LG.eff({ n }, i).reduce((m, k) => m | 1 << k, 0);
  return all & ~bad;
};
// 從第 r 列的卵窩出發,走得到哪些格子;prev 記來的路
LG.walk = (L, st, r) => {
  const n = L.n, ok = LG.safe(L, st), q = [], prev = {}; let sea = -1; if (ok & 1 << r * n) { q.push(r * n); prev[r * n] = -1; }
  for (let h = 0; h < q.length; h++) { const c = q[h]; if (c % n === n - 1) { sea = c; break; } LG.eff({ n }, c).slice(1).forEach(k => { if (!(k in prev) && ok & 1 << k) { prev[k] = c; q.push(k); } }); }
  const path = []; for (let c = sea; c >= 0; c = prev[c]) path.unshift(c);
  return { reach: q, path };      // path 空的 = 還到不了海
};
LG.win = (L, st) => { const R = LG.bits(L, 'Rr'); return (st.on & R) === R && L.nest.every(r => LG.walk(L, st, r).path.length); };
// 從 st 開始最少還要幾個動作:一次、兩次……試所有組合(按的順序不影響結果)。回傳 { w, act: ['p格子' 或 'c格子'], cnt 有幾組 }
LG.find = (L, st, max = 7) => {
  const N = L.n * L.n, F = LG.bits(L, 'F'), R = LG.bits(L, 'Rr'), X = [], caps = [[]];
  for (let i = 0; i < N; i++) if (!(F & 1 << i)) X.push([i, LG.cross(L, i)]);
  const free = (L.cap || 0) - LG.pop(st.cap); if (free > 0) for (let i = 0; i < N; i++) if (F & ~st.cap & 1 << i) caps.slice().forEach(c => c.length < free && caps.push([...c, i]));
  for (let w = 0; w <= max; w++) {
    let act = null, cnt = 0;
    for (const c of caps) { if (c.length > w) continue; const cap = c.reduce((m, i) => m | 1 << i, st.cap);
      const go = (k, left, on, a) => {
        if (!left) { if ((on & R) === R && LG.win(L, { on, cap })) { cnt++; act = act || [...c.map(i => 'c' + i), ...a.map(i => 'p' + i)]; } return; }
        for (let j = k; j <= X.length - left; j++) go(j + 1, left - 1, on ^ X[j][1], [...a, X[j][0]]);
      };
      go(0, w - c.length, st.on, []); }
    if (act) return { w, act, cnt };
  }
  return null;
};
LG.pop = m => { let c = 0; for (; m; m &= m - 1) c++; return c; };
MGL.lights.push(...LG.PATH); MG_NEW.lights = 13;
MG_CH.lights = [{ n: '關燈救小海龜', em: '💡', k: 12 }, { n: '護龜路線', em: '🌊', k: LG.PATH.length }];
// 圖示:w 路燈、r 紅光燈、f 大燈、c 裝了燈罩的大燈;on 亮著
LG.svg = (k, on) => {
  const c = k === 'r' ? (on ? '#ff5a4a' : '#8d8fa3') : on ? '#fff3a8' : '#5b6795', ray = on && k !== 'c' ? `<g stroke="${k === 'r' ? '#ff8d7d' : '#fff'}" stroke-width="4" stroke-linecap="round"><path d="M8 26H15M49 26H56M14 9L19 14M50 9L45 14"/></g>` : '';
  const pole = '<path d="M32 38V58M22 59H42" stroke="#c9cfe6" stroke-width="5" stroke-linecap="round"/>';
  const head = k === 'r' ? `<rect x="20" y="12" width="24" height="28" rx="9" fill="${c}" stroke="#ffd9d2" stroke-width="3"/><path d="M18 12H46" stroke="#ffd9d2" stroke-width="5" stroke-linecap="round"/>`
    : k === 'w' ? `<circle cx="32" cy="26" r="13" fill="${c}" stroke="#dfe4f5" stroke-width="3"/>`
      : `<circle cx="32" cy="27" r="17" fill="${c}" stroke="#7a5b12" stroke-width="3"/>` + (k === 'c' ? '<path d="M9 30Q10 5 32 5Q54 5 55 30Z" fill="#37474f" stroke="#eceff1" stroke-width="3" stroke-linejoin="round"/>' : '<path d="M32 17V37M22 27H42" stroke="#e0a100" stroke-width="4" stroke-linecap="round"/>');
  return `<svg viewBox="0 0 64 64" style="width:100%;height:100%;display:block">${pole}${ray}${head}</svg>`;
};
LG.trackSvg = '<svg viewBox="0 0 64 64" style="position:absolute;inset:0;width:100%;height:100%"><g stroke="#8ff0b0" stroke-width="5" stroke-linecap="round"><path d="M10 10L17 5M10 24L17 19M10 38L17 33M54 10L47 5M54 24L47 19M54 38L47 33"/></g></svg>';      // 小海龜爬過的痕跡:左右兩排鰭印
LG.play = (play, done, L) => {
  const n = L.n, cs = n > 4 ? 92 : 114, gap = 6, ox = 404, oy = 100, X = c => ox + c % n * (cs + gap), Y = c => oy + Math.floor(c / n) * (cs + gap), red = LG.bits(L, 'Rr'), big = LG.bits(L, 'F'), h = n * (cs + gap) - gap;
  let st = LG.start(L), hist = [], hl = -1, fin = false, stopped = false;
  const leg = [['w', 1, '#ffe27a', '白光:小海龜不敢走'], ['w', 0, '#232a4d', '暗的格子:可以走']];
  if (red) leg.push(['r', 1, '#5a1f2a', '紅光燈亮著:可以走'], ['r', 0, '#3a3d52', '紅光燈沒亮:要點亮']);
  if (L.pull) leg.push(['w', 0, '#8a6a2c', '離白光太近:會被吸引']);
  if (big) leg.push(['f', 1, '#fff6c8', '大燈:點一下裝燈罩']);
  play.innerHTML = `<div style="position:absolute;inset:0;background:linear-gradient(#10163a,#2a3a78);border-radius:18px"></div>
    <div id="lgh" style="position:absolute;left:10px;top:4px;width:1004px;height:88px;box-sizing:border-box;padding:0 18px;border-radius:20px;background:#fffbe8;color:var(--ink);font-size:19px;line-height:1.55;display:flex;align-items:center"><div>${zh(L.h)}</div></div>
    <div style="position:absolute;left:${ox - 78}px;top:${oy}px;width:${n * (cs + gap) + 78}px;height:${h}px;background:#b99f63;border-radius:14px 0 0 14px"></div>
    <div style="position:absolute;left:${ox + n * (cs + gap)}px;top:${oy}px;right:0;height:${h}px;background:linear-gradient(90deg,#1c5f93,#3f9bd6)"></div>
    <div id="lgmoon" style="position:absolute;right:30px;top:${oy + 14}px;font-size:76px;line-height:1.1;opacity:.35;transition:opacity 1.2s">🌕</div><div style="position:absolute;right:46px;top:${oy + h / 2}px;font-size:46px;line-height:1.1">🌊</div><div style="position:absolute;right:26px;top:${oy + h / 2 + 56}px;color:#fff;font-size:24px">${zh('大海')}</div>
    <div style="position:absolute;left:10px;top:${oy}px;width:304px;border-radius:16px;background:rgba(255,251,232,.95);padding:6px 10px;box-sizing:border-box;color:var(--ink)">
      ${leg.map(([k, on, bg, tx]) => `<div style="display:flex;align-items:center;gap:8px;margin:3px 0;font-size:19px;line-height:1.35"><span style="flex:none;width:42px;height:42px;border-radius:9px;background:${bg}">${LG.svg(k, on)}</span><span>${zh(tx)}</span></div>`).join('')}</div>
    <div id="lgn" style="position:absolute;left:246px;top:592px;width:566px;height:78px;box-sizing:border-box;border-radius:16px;background:rgba(255,251,232,.95);color:var(--ink);padding:0 14px;font-size:19px;line-height:1.7;display:flex;align-items:center;justify-content:center;text-align:center"></div><div id="lgbox"></div><div id="lgbar"></div>`;
  const box = play.querySelector('#lgbox'), bar = play.querySelector('#lgbar');
  const nests = L.nest.map(r => { const e = document.createElement('div'); e.style.cssText = `position:absolute;left:${ox - 70}px;top:${oy + r * (cs + gap) + cs / 2 - 30}px;font-size:46px;line-height:60px;width:60px;text-align:center;z-index:4;pointer-events:none;transition:left .24s linear,top .24s linear`; e.textContent = '🐢'; play.appendChild(e); return e; });
  function render() {
    const ok = LG.safe(L, st), W = L.nest.map(r => LG.walk(L, st, r)), reach = new Set(W.flatMap(w => w.reach)), lack = LG.pop(red & ~st.on);
    play.querySelector('#lgn').innerHTML = `<div>${zh('動作')} ${hist.length} ${zh('次')} · ${zh('最少')} ${L.min} ${zh('次')}` + (red || L.cap ? '<br>' : '') + [red && `${zh('紅光燈還差')} ${lack} ${zh('盞')}`, L.cap && `${zh('燈罩剩')} ${L.cap - LG.pop(st.cap)} ${zh('個')}`].filter(Boolean).join(' · ') + '</div>';
    box.innerHTML = '';
    for (let i = 0; i < n * n; i++) {
      const b = 1 << i, on = !!(st.on & b), k = big & b ? (st.cap & b ? 'c' : 'f') : red & b ? 'r' : 'w', el = document.createElement('div');
      const bg = k === 'f' ? '#fff6c8' : k === 'c' ? '#d8bd5c' : k === 'r' ? (on ? '#5a1f2a' : '#3a3d52') : on ? '#ffe27a' : '#232a4d', near = !(ok & b) && !(on && k !== 'r');
      el.style.cssText = `position:absolute;left:${X(i)}px;top:${Y(i)}px;width:${cs}px;height:${cs}px;border-radius:12px;box-sizing:border-box;padding:${cs * .2}px;cursor:pointer;touch-action:manipulation;user-select:none;background:${near ? (k === 'r' ? '#8a4a2c' : '#8a6a2c') : bg};border:4px solid ${reach.has(i) ? '#63e08c' : k === 'r' && !on ? '#ff8d7d' : 'rgba(255,255,255,.16)'}` + (on && k === 'w' || k === 'f' ? ';box-shadow:0 0 16px 3px rgba(255,235,120,.6)' : '') + (i === hl ? ';outline:6px solid #ff9800;z-index:3' : '');
      el.innerHTML = LG.svg(k, on) + (reach.has(i) ? LG.trackSvg : ''); el.dataset.c = i; el.onclick = () => act(i); box.appendChild(el);
    }
  }
  const move = i => { const b = 1 << i; if (big & b) st.cap ^= b; else st.on ^= LG.cross(L, i); };
  function act(i) {
    if (fin) return;
    if (big & 1 << i && !(st.cap & 1 << i) && LG.pop(st.cap) >= (L.cap || 0)) { toast('燈罩用完了。點一下裝好的那盞,可以把燈罩拿下來。', 3000); return; }
    move(i); hist.push(i); hl = -1; SND.pop(); render(); if (LG.win(L, st)) win();
  }
  function win() {
    fin = true; SND.ok(); play.querySelector('#lgmoon').style.opacity = 1; const k = hist.length, best = L.min, W = L.nest.map(r => LG.walk(L, st, r).path); let last = 0;
    W.forEach((p, j) => p.concat(-1).forEach((c, q) => { last = Math.max(last, q); vTimeout(() => { if (stopped) return; nests[j].style.left = (c < 0 ? ox + n * (cs + gap) + 30 : X(c) + cs / 2 - 30) + 'px'; if (c >= 0) nests[j].style.top = Y(c) + cs / 2 - 30 + 'px'; }, 200 + q * 260); }));
    const all = L.i === 12 ? '全部關掉最少要 ' + LG.solve({ n }, [...Array(n * n).keys()].map(i => LG.start(L).on >> i & 1)).w + ' 次,只讓一條路變暗,' + best + ' 次就夠了。' : '', t = '小海龜平安爬到海裡了!' + (k <= best ? '剛好是最少次數!' : '最少只要 ' + best + ' 次。') + all + L.out;
    say(t); vTimeout(() => !stopped && TU.card(play, t), 200 + last * 260 + 400);
    whenVoiceDone(() => vTimeout(() => !stopped && done({ sc: Math.min(1, best / k), ok: [k <= Math.floor(best * 1.5), k <= best], rules: L.rules }), last * 260 + 4600));
  }
  put(bar, btn('↶ 上一步', 10, 600, () => { if (fin) return; if (!hist.length) { toast('還沒有按任何一格'); return; } move(hist.pop()); hl = -1; render(); }, ''));
  put(bar, btn('↺ 重來', 830, 600, () => { if (fin) return; st = LG.start(L); hist = []; hl = -1; render(); }, ''));
  render(); say(L.t + '。' + L.h);
  window.__lg = { get st() { return st; }, get n() { return hist.length; }, get fin() { return fin; }, L, find: () => LG.find(L, st) };
  return {
    stop() { stopped = true; },
    hint() {
      if (fin) return; let r = LG.find(L, st, 5), k = r && +r.act[0].slice(1);
      if (!r) { const s = new Set(LG.find(L, LG.start(L)).act.map(x => +x.slice(1))); hist.forEach(i => s.has(i) ? s.delete(i) : s.add(i)); const A = [...s]; k = A.find(i => st.cap & 1 << i) ?? A[0]; }      // 走偏太遠:和一開始的參考解比,差哪一格就按哪一格(拿錯的燈罩先拿下來)
      hl = k; render(); const t = st.cap & 1 << k ? '把橘色框框那盞大燈的燈罩拿下來' : big & 1 << k ? '幫橘色框框的那盞大燈裝上燈罩' : '按橘色框框的那一格'; toast(t, 2600); say(t);
    }
  };
};
{ const old = GAMES.lights; GAMES.lights = (p, d, l, Ls) => Ls[0] && Ls[0].gp ? LG.play(p, d, Ls[0]) : old(p, d, l, Ls); }

/* ===== 海龜吃什麼 13~24 關:混合海域、海龜守護隊 =====
   規則都是不碰畫面的純函式(TU.mk 開局、TU.tick 走一小步、TU.call* 通報、TU.net* 解漁網),turtle_check.mjs 用自動玩家驗證。
   seq:[[海龜, 要吃幾個, { c 清理幾秒, r 休息幾秒 }], …] 吃飽(清理好、休息好)就換下一隻;f 每種食物同時有幾個;tr 會漂來的垃圾;air 氣從滿到空幾秒;br 第 3 顆星最多換氣幾次;mk 氣條上畫紅線;call 通報卡片;net 漁網 */
TU.WHO = {
  green: { n: '綠蠵龜', eat: ['grass'], why: '長大的綠蠵龜主要吃海草和海藻。' },
  hawk: { n: '玳瑁', eat: ['sponge'], why: '玳瑁最愛吃海綿,尖尖的嘴可以伸進礁石的縫裡。' },
  logger: { n: '赤蠵龜', eat: ['crab', 'shell'], why: '赤蠵龜的頭大、咬合力強,主要吃住在海底的螃蟹、海螺。' }
};
TU.FOOD = { grass: '海草', sponge: '海綿', crab: '螃蟹', shell: '海螺', rope: '塑膠繩', foam: '保麗龍' };
TU.SPOT = {      // 食物長在哪裡:海草在淺的地方,海綿在礁石上,螃蟹和海螺在深的海底
  grass: [[48, 262], [122, 262], [196, 262], [270, 262]], sponge: [[446, 446], [522, 386], [600, 440], [676, 372], [748, 440]],
  crab: [[484, 512], [640, 512], [812, 512], [962, 512]], shell: [[562, 512], [716, 512], [888, 512]]
};
TU.STN = [838, 316]; TU.CAVE = [952, 452];      // 清潔站、礁洞的位置
TU.TOP = 92; TU.V = 190;      // 高於這個 y 就在換氣;海龜每秒游幾點
TU.floor = x => x < 330 ? 300 : x > 430 ? 532 : 300 + (x - 330) * 2.32;
TU.SEA = [
  { t: '海草和海綿一起出現:你是哪一種海龜?', seq: [['green', 8]], f: { grass: 3, sponge: 3 }, air: 24,
    h: '你是綠蠵龜!拖著牠去找牠主要吃的食物,停在食物上一下子就會吃掉。別的食物留給別的海龜。氣快用完,就回水面換氣。',
    out: '全世界有 7 種海龜,台灣附近的海裡就有 5 種。每一種愛吃的東西不一樣:長大的綠蠵龜主要吃海草和海藻。' },
  { t: '吃飽一隻,換另一隻上場', seq: [['green', 5], ['hawk', 5]], f: { grass: 3, sponge: 3 }, air: 22,
    h: '先是綠蠵龜,牠吃飽以後換玳瑁。換了海龜,要找的食物也不一樣!',
    out: '玳瑁的嘴像老鷹一樣尖,最愛吃海綿。牠和綠蠵龜長得很像,可以看背甲:玳瑁背甲的邊緣大多有一個一個尖角。' },
  { t: '新朋友赤蠵龜:頭大大的,咬得動硬殼', seq: [['logger', 5], ['hawk', 4], ['green', 4]], f: { grass: 2, sponge: 2, crab: 2, shell: 2 }, air: 20,
    h: '三種海龜輪流上場。赤蠵龜吃海底的螃蟹和海螺,那裡最深,別忘了留一點氣游回水面。',
    out: '赤蠵龜的頭特別寬大,所以又叫「大頭龜」。牠的咬合力很強,可以直接把螃蟹和海螺咬碎。' },
  { t: '先換氣,還是先覓食?看氣條上的紅線', seq: [['green', 5], ['logger', 8]], f: { grass: 2, sponge: 2, crab: 2, shell: 2 }, air: 11, mk: 1, br: 4,
    h: '這次氣用得比較快。紅線是游回水面要用的氣:氣降到紅線以前,就要往上游。先吸滿氣再去深的地方,才不用一直來回。',
    out: '海龜找食物的時候,大多一次潛水 20 到 40 分鐘,再浮上來換氣。海草多半長在 10 公尺以內的淺水裡,陽光才照得到。' },
  { t: '假食物混進來了:塑膠繩和保麗龍', seq: [['green', 6], ['hawk', 6]], f: { grass: 2, sponge: 2 }, tr: ['rope', 'foam'], air: 14, mk: 1,
    h: '塑膠繩會漂到海草旁邊,保麗龍會漂到海綿旁邊。看仔細再停下來吃,垃圾漂過來就先讓開。',
    out: '塑膠碎片常常被海龜當成食物吃下肚。少用一次性塑膠、把垃圾帶走,就是在幫海龜。' },
  { t: '混合海域總挑戰:三種海龜、假食物、氣也用得快', seq: [['hawk', 5], ['green', 5], ['logger', 6]], f: { grass: 2, sponge: 2, crab: 1, shell: 2 }, tr: ['rope', 'foam'], air: 12, mk: 1, br: 6,
    h: '三種海龜輪流上場,記得每一種主要吃什麼。先想好一口氣要去哪裡,不要被假食物騙了!',
    out: '你已經分得清楚這三種海龜了!遊戲裡選的是牠們最主要的食物。在真正的海裡,綠蠵龜有時候也會吃海綿和水母,玳瑁也會吃海藻、螃蟹這類的東西。' },
  { t: '清潔站:停著不動,小魚就會來幫忙', seq: [['green', 6, { c: 13 }]], f: { grass: 2, sponge: 3 }, air: 15, mk: 1, br: 3,
    h: '綠蠵龜的背甲長了藻類。游到圓圈裡的清潔站,停著不動,小魚就會來吃掉藻類。氣不夠就先去換氣,回來再繼續。',
    out: '美國的研究人員看到,綠蠵龜會到清潔站擺好姿勢不動,讓刺尾鯛這類的魚吃掉牠身上的藻類。每次平均大約 10 分鐘,有時候浮上去換氣,再回來繼續。' },
  { t: '礁洞休息:休息的時候,氣用得很慢', seq: [['hawk', 6, { r: 12 }]], f: { sponge: 2, grass: 2, crab: 2 }, air: 12, mk: 1, br: 2,
    h: '玳瑁要吃飽,也要到礁洞裡休息。停在洞裡不動,氣用得很慢。想一想:先吃東西還是先休息,換氣的次數最少?',
    out: '珊瑚礁的洞和突出來的礁石,是玳瑁白天和晚上休息的地方。海龜找食物時大多潛水 20 到 40 分鐘,睡覺時可以好幾個小時才換一次氣。' },
  { t: '海龜的一天:吃飯、清理、休息,自己排順序', seq: [['green', 6, { c: 7, r: 8 }]], f: { grass: 2, sponge: 2 }, tr: ['rope', 'foam'], air: 12, mk: 1, br: 4,
    h: '綠蠵龜要吃飽、清理背甲、到礁洞休息,順序由你決定。每一口氣都先想好:這一趟可以做完哪幾件事?',
    out: '海龜要是一直用力掙脫、拚命游,氣會很快用完。所以看到海龜,要做到海洋保育署說的「5 不」:不觸碰、不打擾、不餵食、不追逐、不傷害,也不要擋住牠游的路。' },
  { t: '發現被漁網纏住的海龜:先通報 118', call: ['pull', 'push', 'crowd'], net: 0,
    h: '沙灘上有一隻海龜被廢漁網纏住了。照正確的順序,一步一步選出你該做的事。有些卡片是不能做的!',
    out: '2024 年,台灣有 12 隻海龜因為被廢棄漁網纏住而擱淺。看到受傷或擱淺的海龜,第一件事就是打 118,讓專業人員來幫忙。' },
  { t: '大漁網:不是每一條線都要剪', net: 1,
    h: '專業人員到了,請你幫忙看線:選要先剪的那一條。上面還壓著別條線的,不能先剪。只要海龜脫困就好,沒有擋到的線不用剪。',
    out: '專業人員剪漁網的時候會很小心,避免弄傷海龜。剪完還要檢查傷口、送去照顧,恢復健康以後才放回大海。' },
  { t: '海龜守護隊總挑戰:照顧兩隻海龜,再救出一隻', seq: [['green', 4, { c: 6 }], ['hawk', 5, { r: 6 }]], f: { grass: 2, sponge: 2, crab: 2 }, tr: ['rope', 'foam'], air: 13, mk: 1, br: 5, call: ['push', 'home', 'pull'], net: 2,
    h: '先照顧綠蠵龜和玳瑁,再到沙灘上救出被漁網纏住的海龜。每一步都先想清楚!',
    out: '海龜受傷,很多是因為人類的活動:誤捕、廢棄漁網,還有船的螺旋槳。所以只要人類願意改變,就能救很多海龜。你是正式的海龜守護隊員了!' }
];
{ const S1 = '海龜都吃飽了', E = '沒有吃錯,氣也沒有用完', B = n => `沒有吃錯、氣沒有用完,換氣不超過 ${n} 次`;
  TU.SEA.forEach((L, j) => Object.assign(L, { sea: 1, i: 12 + j, rules: !L.seq ? ['海龜脫困了', '選錯不超過 1 次', L.call ? '一次都沒有選錯' : '一次都沒有選錯,也沒有多剪']
    : L.net ? ['照顧好兩隻海龜,再救出一隻', '出錯不超過 1 次', `全部沒有出錯,氣沒有用完,換氣不超過 ${L.br} 次`]
      : [L.seq[0][2] ? '海龜吃飽,事情也都做完了' : S1, L.tr ? '沒有吃到垃圾' : '吃錯不超過 1 次', L.br ? B(L.br) : E] })); }

TU.mk = (L, rnd = Math.random) => {
  const st = { L, rnd, t: 0, q: 0, x: 512, y: 82, tx: 512, ty: 82, air: 100, it: [], back: [], got: 0, c: 0, r: 0, still: 0, bite: null, deep: 0, tired: 0, slow: 0, nextTr: 2.5, wrong: 0, trash: 0, empty: 0, br: 0, win: 0, ev: [] };
  if (L.seq) for (const k in L.f) for (let i = 0; i < L.f[k]; i++) TU.grow(st, k);
  return st;
};
TU.now = st => { const s = st.L.seq[Math.min(st.q, st.L.seq.length - 1)], o = s[2] || {}; return { who: s[0], n: s[1], c: o.c || 0, r: o.r || 0 }; };
TU.grow = (st, k) => { const free = TU.SPOT[k].filter(p => (st.L.seq.every(s => !(s[2] || {}).r) || p[0] < 860) && !st.it.some(i => !i.v && Math.hypot(i.x - p[0], i.y - p[1]) < 30) && Math.hypot(st.x - p[0], st.y - p[1]) > 70), p = free[Math.floor(st.rnd() * free.length)]; if (p) st.it.push({ k, x: p[0], y: p[1], ph: st.rnd() * 6 }); else st.back.push({ k, t: st.t + .5 }); };
TU.at = (st, p) => Math.hypot(st.x - p[0], st.y - p[1]) < 46;
TU.need = st => Math.max(0, st.y - TU.TOP) / TU.V * 100 / st.L.air;      // 從這裡直直游回水面,要用掉多少氣
TU.tick = (st, dt) => {
  const L = st.L, N = TU.now(st); if (st.win) return; st.t += dt;
  // 游動:氣用完了會自己慢慢浮上去換氣(沒有失敗懲罰)
  const gx = st.tired ? st.x : st.tx, gy = st.tired ? 80 : Math.max(80, Math.min(TU.floor(st.x) - 24, st.ty)), dx = gx - st.x, dy = gy - st.y, d = Math.hypot(dx, dy), v = TU.V * (st.tired ? .6 : st.t < st.slow ? .5 : 1), m = Math.min(d, v * dt);
  if (d > .5) { st.x += dx / d * m; st.y = Math.min(TU.floor(st.x + dx / d * m) - 24, st.y + dy / d * m); }
  st.still = d < 6 ? st.still + dt : 0;
  const stn = N.c && st.c < N.c && st.still > .5 && TU.at(st, TU.STN), rest = N.r && st.r < N.r && st.still > .5 && TU.at(st, TU.CAVE);
  if (st.y < TU.TOP) { if (st.deep) { st.br++; st.deep = 0; } st.air = Math.min(100, st.air + 60 * dt); if (st.tired && st.air > 60) st.tired = 0; }
  else { st.air = Math.max(0, st.air - 100 / L.air * dt * (rest ? .25 : 1)); if (st.y > 140) st.deep = 1; if (st.air <= 0 && !st.tired) { st.tired = 1; st.empty++; st.ev.push(['empty']); } }
  if (stn) { if (!st.c) st.ev.push(['fish']); st.c = Math.min(N.c, st.c + dt); if (st.c >= N.c) st.ev.push(['clean']); }
  if (rest) { if (!st.r) st.ev.push(['nap']); st.r = Math.min(N.r, st.r + dt); if (st.r >= N.r) st.ev.push(['rested']); }
  // 垃圾沿著食物的高度慢慢漂過去
  if (L.tr && st.t > st.nextTr) { const k = L.tr[Math.floor(st.rnd() * L.tr.length)], l = k === 'rope', r = st.rnd(); st.it.push(l ? { k, x: -40, y: 215 + r * 40, v: 34, end: 400, ph: r * 6 } : { k, x: 800, y: 345 + r * 80, v: -34, end: 380, ph: r * 6 }); st.nextTr = st.t + 4 + st.rnd() * 3; }
  st.it.forEach(i => { if (i.v) i.x += i.v * dt; }); st.it = st.it.filter(i => !i.v || (i.v > 0 ? i.x < i.end : i.x > i.end));
  st.back = st.back.filter(b => { if (b.t > st.t) return true; TU.grow(st, b.k); return false; });
  // 停在食物上 0.7 秒才算吃:只是游過去不會誤吃。咬住一個就吃完它,不會中途跳到漂過來的垃圾
  const near = i => Math.hypot(i.x - st.x, i.y - st.y) < 42 && Math.hypot(i.x - st.tx, i.y - st.ty) < 60;
  if (st.tired || st.got >= N.n) { st.bite = null; return TU.next(st, N); }
  if (!st.bite || !st.it.includes(st.bite.i) || !near(st.bite.i)) { const c = st.it.filter(i => near(i) && !i.no).sort((a, b) => Math.hypot(a.x - st.tx, a.y - st.ty) - Math.hypot(b.x - st.tx, b.y - st.ty))[0]; st.bite = c ? { i: c, t: 0 } : null; }
  st.it.forEach(i => { if (i.no && Math.hypot(i.x - st.x, i.y - st.y) > 70) i.no = 0; });
  if (st.bite && (st.bite.t += dt) >= .7) {
    const i = st.bite.i; st.bite = null;
    if (N.who && TU.WHO[N.who].eat.includes(i.k)) { st.got++; st.it.splice(st.it.indexOf(i), 1); st.back.push({ k: i.k, t: st.t + 2 }); st.ev.push(['eat', i.x, i.y]); }
    else if (i.v) { st.trash++; st.slow = st.t + 3; st.it.splice(st.it.indexOf(i), 1); st.ev.push(['trash', i.x, i.y, i.k]); }
    else { st.wrong++; i.no = 1; st.ev.push(['wrong', i.x, i.y, i.k]); }      // no:離開以前不會又咬一次
  }
  TU.next(st, N);
};
TU.next = (st, N) => {
  if (st.got < N.n || st.c < N.c || st.r < N.r) return;
  if (st.q + 1 >= st.L.seq.length) { st.win = 1; st.ev.push(['win']); return; }
  st.q++; Object.assign(st, { got: 0, c: 0, r: 0, still: 0, bite: null, deep: 0, tired: 0, slow: 0, air: 100, x: 512, y: 82, tx: 512, ty: 82 }); st.ev.push(['next', TU.now(st).who]);
};
// 手指:游動中的那根手指一直有控制權;一開始就壓著不動的(手掌)會讓給真的在拖的手指。p = { 編號: { x0, y0, mv 移動過 } }
TU.grab = (c, id, type, x, y) => {
  if (type === 'down') { c.p[id] = { x0: x, y0: y, mv: 0 }; if (c.id == null || !c.p[c.id] || !c.p[c.id].mv) c.id = id; }
  else if (type === 'move') { const q = c.p[id]; if (!q) return false; if (Math.hypot(x - q.x0, y - q.y0) > 14) { if (!q.mv && c.id !== id && !(c.p[c.id] && c.p[c.id].mv)) c.id = id; q.mv = 1; } }
  else { delete c.p[id]; if (c.id === id) c.id = null; return false; }
  return c.id === id;
};

// ---- 通報卡片:pre = 要先做完哪幾步(沒有先後關係的,誰先都可以) ----
TU.CARD = {
  far: { n: '站遠一點,不碰也不拉牠', pre: [] },
  call: { n: '打 118,通知海巡人員', pre: [] },
  tell: { n: '說清楚地點、時間和狀況', pre: ['call'], no: '要先打 118,才能把狀況說給海巡人員聽。' },
  wait: { n: '保持安靜,請大家不要圍觀', pre: [] },
  cut: { n: '專業人員到了,小心剪開漁網', pre: ['far', 'call', 'tell', 'wait'], no: '還不能剪!先通報、說清楚狀況,讓海龜安靜的等,專業人員才會來。' },
  care: { n: '送去檢查傷口、好好照顧', pre: ['cut'], no: '漁網還纏著,要先由專業人員剪開,才能送去照顧。' },
  pull: { n: '自己用力把漁網拉掉', bad: '不能自己硬拉!漁網纏得很緊,一拉就可能讓海龜再受一次傷。要等專業人員來處理。' },
  push: { n: '趕快把牠推回海裡', bad: '不能推回海裡!牠可能沒有力氣浮上來換氣。2024 年就有 4 隻擱淺的鯨豚和海龜,因為被推回海裡而嗆水,沒有活下來。' },
  crowd: { n: '叫大家圍過來拍照', bad: '大聲說話、圍著看都會驚擾海龜。請大家保持距離,專業人員才方便救牠。' },
  home: { n: '先帶回家養幾天', bad: '海龜是保育類動物,受傷要由專業人員檢查和照顧,不能自己帶回家。' }
};
TU.STEPS = ['far', 'call', 'tell', 'wait', 'cut', 'care'];
TU.pick = (done, k) => { const c = TU.CARD[k]; return c.bad ? c.bad : c.pre.every(p => done.includes(p)) ? '' : c.no; };      // 可以選回傳空字串,不能選回傳原因

// ---- 漁網:每條線 [x1, y1, x2, y2, 有沒有纏到海龜];排在後面的壓在上面 ----
TU.NETS = [
  [[809,500,974,44,0],[357,500,549,40,1],[171,40,974,426,1],[50,275,289,40,0],[259,500,50,178,0],[105,500,974,156,1]],
  [[211,500,50,188,0],[974,258,505,40,0],[867,40,262,500,1],[183,40,689,500,1],[759,40,50,481,1],[354,500,50,74,0],[439,40,50,343,0],[303,40,963,500,1],[859,500,974,54,0]],
  [[489,500,672,40,1],[584,500,344,40,1],[729,40,130,500,1],[811,500,974,199,0],[820,40,946,500,0],[50,271,355,500,0],[50,483,188,40,0],[530,40,50,177,0]]
];
TU.crossAt = (a, b) => { const d = (a[2] - a[0]) * (b[3] - b[1]) - (a[3] - a[1]) * (b[2] - b[0]); if (!d) return null; const t = ((b[0] - a[0]) * (b[3] - b[1]) - (b[1] - a[1]) * (b[2] - b[0])) / d, u = ((b[0] - a[0]) * (a[3] - a[1]) - (b[1] - a[1]) * (a[2] - a[0])) / d; return t > 0 && t < 1 && u > 0 && u < 1 ? [a[0] + t * (a[2] - a[0]), a[1] + t * (a[3] - a[1])] : null; };
TU.over = (net, left, i) => left.filter(j => j > i && TU.crossAt(net[i], net[j]));      // 還壓在第 i 條上面的線
TU.must = net => { const s = new Set(), go = i => { if (s.has(i)) return; s.add(i); TU.over(net, net.map((_, j) => j), i).forEach(go); }; net.forEach((l, i) => l[4] && go(i)); return s; };      // 一定要剪的:纏到海龜的,和壓在它們上面的
TU.stars = (L, R) => {      // R:wrong、trash、empty、br、err 選錯或剪錯、extra 多剪
  const all = R.wrong + R.trash + R.err;
  return [L.net != null ? all + R.extra <= 1 : L.tr ? !R.trash : R.wrong <= 1, !all && !R.empty && !R.extra && (!L.br || R.br <= L.br)];
};
MGL.stars.push(...TU.SEA); MG_NEW.stars = 13;
MG_CH.stars = [{ n: '三種海龜', em: '🐢', k: 12 }, { n: '混合海域', em: '🪸', k: 6 }, { n: '海龜守護隊', em: '🛟', k: 6 }];

// ---- 畫圖:從上面看的海龜,頭朝右;三種海龜的背甲、頭、嘴都不一樣 ----
TU.LOOK = { green: { a: '#8c9a52', b: '#59682f', skin: '#6f7a4c', edge: '#e6e2b4', head: .15 }, hawk: { a: '#d79a3f', b: '#5e3418', skin: '#6a4a2c', edge: '#f0dca6', head: .125 }, logger: { a: '#b4603a', b: '#76361c', skin: '#d8964a', edge: '#f7dfa8', head: .22 } };
TU.turtle = (g, who, x, y, s, ang, t, o = {}) => {
  const K = TU.LOOK[who], w = Math.sin(t * (o.still ? 1 : 5)) * (o.still ? .06 : .3); g.save(); g.translate(x, y); g.rotate(ang); g.scale(s, s); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = K.edge; g.lineWidth = .025; g.fillStyle = K.skin;
  [-1, 1].forEach(d => {      // 前鰭長、後鰭短
    g.save(); g.translate(.2, d * .2); g.rotate(d * w); g.beginPath(); g.moveTo(.08, 0); g.quadraticCurveTo(.1, d * .3, -.16, d * .42); g.quadraticCurveTo(-.1, d * .16, -.08, 0); g.closePath(); g.fill(); g.stroke(); g.restore();
    g.save(); g.translate(-.28, d * .17); g.rotate(-d * w * .6); g.beginPath(); g.ellipse(-.06, d * .06, .12, .055, -d * .6, 0, 7); g.fill(); g.stroke(); g.restore();
  });
  const h = K.head; g.beginPath(); g.ellipse(.36 + h * .55, 0, h * 1.05, h * .82, 0, 0, 7); g.fill(); g.stroke();
  if (who === 'hawk') { g.fillStyle = '#e9c46a'; g.beginPath(); g.moveTo(.36 + h * 1.35, -.06); g.lineTo(.36 + h * 2.25, 0); g.lineTo(.36 + h * 1.35, .06); g.closePath(); g.fill(); }      // 鷹嘴
  g.fillStyle = '#1d1d1d'; [-1, 1].forEach(d => { g.beginPath(); g.arc(.36 + h * .85, d * h * .55, .026, 0, 7); g.fill(); });
  g.beginPath();      // 背甲:玳瑁後緣是鋸齒,其他兩種平滑
  if (who === 'hawk') { const P = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, back = Math.cos(a) < .35, r = back && i % 2 ? 1.1 : 1; P.push([Math.cos(a) * .42 * r, Math.sin(a) * .3 * r]); } P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); } else { g.moveTo(.42, 0); g.bezierCurveTo(.4, .36, -.2, .4, -.44, 0); g.bezierCurveTo(-.2, -.4, .4, -.36, .42, 0); }
  g.closePath(); g.fillStyle = K.a; g.fill(); g.strokeStyle = K.b; g.lineWidth = .03; g.stroke(); g.lineWidth = .017;
  for (let i = 0; i < 5; i++) { const c = .28 - i * .14; g.beginPath(); g.moveTo(c + .06, 0); g.lineTo(c + .02, .09); g.lineTo(c - .05, .09); g.lineTo(c - .08, 0); g.lineTo(c - .05, -.09); g.lineTo(c + .02, -.09); g.closePath(); g.stroke(); if (i < 4) [-1, 1].forEach(d => { g.beginPath(); g.moveTo(c - .05, d * .09); g.lineTo(c - .08, d * .27); g.stroke(); }); }
  if (who === 'green') { g.lineWidth = .01; for (let i = 0; i < 4; i++) [-1, 1].forEach(d => { for (let j = -1; j <= 1; j++) { g.beginPath(); g.moveTo(.18 - i * .14, d * .11); g.lineTo(.18 - i * .14 + j * .045, d * .21); g.stroke(); } }); }      // 放射狀花紋
  if (who === 'hawk') { g.fillStyle = 'rgba(94,52,24,.75)'; for (let i = 0; i < 8; i++) { g.beginPath(); g.ellipse(.24 - (i >> 1) * .15, (i % 2 ? 1 : -1) * .17, .045, .02, i, 0, 7); g.fill(); } }
  if (o.algae > 0) { g.fillStyle = '#2f8f3c'; for (let i = 0; i < Math.ceil(o.algae * 12); i++) { const a = i * 2.4, r = .06 + (i % 4) * .065; g.beginPath(); g.ellipse(Math.cos(a) * r * 1.3, Math.sin(a) * r, .045, .03, a, 0, 7); g.fill(); } }
  g.restore();
};
TU.item = (g, k, x, y, s, t) => {
  if (k !== 'crab' && k !== 'shell') return TU.draw(g, k, x, y, s, t); g.save(); g.translate(x, y); g.lineJoin = g.lineCap = 'round';
  if (k === 'crab') {
    const m = Math.sin(t * 4) * s * .03; g.strokeStyle = '#a8321c'; g.lineWidth = s * .06; [-1, 1].forEach(d => { for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(d * s * .22, s * .06 + i * s * .05); g.lineTo(d * s * .42, i * s * .07 + (i % 2 ? m : -m)); g.lineTo(d * s * .48, s * .2 + i * s * .06); g.stroke(); } g.beginPath(); g.moveTo(d * s * .2, -s * .06); g.lineTo(d * s * .34, -s * .22); g.stroke(); g.fillStyle = '#e2583a'; g.beginPath(); g.ellipse(d * s * .35, -s * .32 + m, s * .13, s * .1, d * .5, 0, 7); g.fill(); g.stroke(); });
    g.beginPath(); g.ellipse(0, s * .04, s * .28, s * .19, 0, 0, 7); g.fillStyle = '#e2583a'; g.fill(); g.stroke(); [-1, 1].forEach(d => { g.fillStyle = '#fff'; g.beginPath(); g.arc(d * s * .09, -s * .18, s * .06, 0, 7); g.fill(); g.fillStyle = '#222'; g.beginPath(); g.arc(d * s * .09, -s * .18, s * .03, 0, 7); g.fill(); });
  } else {      // 海螺:一圈一圈的螺旋,前面有開口
    g.fillStyle = '#f0c9a0'; g.strokeStyle = '#8a5a34'; g.lineWidth = s * .045; g.beginPath(); g.moveTo(-s * .46, -s * .14); g.quadraticCurveTo(-s * .05, -s * .42, s * .3, -s * .24); g.quadraticCurveTo(s * .5, 0, s * .34, s * .26); g.quadraticCurveTo(-s * .02, s * .32, -s * .46, -s * .14); g.closePath(); g.fill(); g.stroke();
    [[-.26, -.24, -.2, .06], [-.08, -.31, 0, .2]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a * s, b * s); g.quadraticCurveTo((a + .14) * s, 0, c * s, d * s); g.stroke(); }); g.fillStyle = '#d98a6a'; g.beginPath(); g.ellipse(s * .27, s * .03, s * .1, s * .19, -.2, 0, 7); g.fill(); g.stroke();
  }
  g.restore();
};
TU.fishy = (g, x, y, s, a) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#f3e27a'; g.strokeStyle = '#5b5b3a'; g.lineWidth = s * .06; g.beginPath(); g.ellipse(0, 0, s * .5, s * .32, 0, 0, 7); g.moveTo(-s * .45, 0); g.lineTo(-s * .8, -s * .25); g.lineTo(-s * .8, s * .25); g.closePath(); g.fill(); g.stroke(); for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(i * s * .2, -s * .26); g.lineTo(i * s * .2, s * .26); g.stroke(); } g.fillStyle = '#222'; g.beginPath(); g.arc(s * .34, -s * .06, s * .05, 0, 7); g.fill(); g.restore(); };
TU.scene = (g, L, t) => {      // 海面、淺灘、礁石、清潔站、礁洞
  const W = 1024, H = 560, sk = g.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, '#8fdcf3'); sk.addColorStop(1, '#174f80'); g.fillStyle = sk; g.fillRect(0, 0, W, H); g.fillStyle = '#d9f3fb'; g.fillRect(0, 0, W, 60);
  g.fillStyle = 'rgba(255,255,255,.75)'; for (let x = 0; x < W; x += 64) { g.beginPath(); g.ellipse(x + 32 + Math.sin(t + x) * 6, 62, 30, 5, 0, 0, 7); g.fill(); } g.fillStyle = 'rgba(255,255,255,.2)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc((i * 131 + t * 12) % W, 130 + (i * 79) % 340, 4 + i % 3, 0, 7); g.fill(); }
  g.fillStyle = '#e3cf94'; g.beginPath(); g.moveTo(0, 300); g.lineTo(330, 300); g.quadraticCurveTo(370, 330, 430, 532); g.lineTo(W, 532); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill();
  const rock = (x, y, w, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - w, 536); g.quadraticCurveTo(x - w * .8, y, x, y); g.quadraticCurveTo(x + w * .8, y, x + w, 536); g.closePath(); g.fill(); };
  if (L.f.sponge) TU.SPOT.sponge.forEach(([x, y], i) => rock(x, y + 18, 40, i % 2 ? '#7d6a86' : '#8d7893'));
  const h = L.seq.map(s => s[2] || {}); if (h.some(o => o.c)) { const [x, y] = TU.STN; rock(x, y + 30, 66, '#c9788c'); g.strokeStyle = '#e7a5b4'; g.lineWidth = 4; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x, y + 100 + i * 22, 20 + i * 7, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); } }
  if (h.some(o => o.r)) { const [x, y] = TU.CAVE; g.fillStyle = '#6d5a76'; g.beginPath(); g.moveTo(x - 84, 540); g.quadraticCurveTo(x - 78, y - 84, x + 10, y - 76); g.lineTo(W, y - 66); g.lineTo(W, 540); g.closePath(); g.fill(); g.fillStyle = '#2d2740'; g.beginPath(); g.ellipse(x, y + 8, 58, 52, 0, 0, 7); g.fill(); }
};

TU.card = (play, t, bar) => { const o = document.createElement('div'); o.id = 'tupan'; o.style.cssText = 'position:absolute;box-sizing:border-box;border-radius:18px;background:#fffbe8;color:var(--ink);left:122px;top:96px;width:780px;padding:18px 30px;z-index:9;border:4px solid var(--edge);text-align:center;font-size:24px;line-height:1.7'; o.innerHTML = `<div>${zh(t)}</div>` + (bar ? '<div style="margin-top:10px"></div>' : ''); play.appendChild(o); return o; };
TU.play = (play, done, L) => {
  const R = { wrong: 0, trash: 0, empty: 0, br: 0, err: 0, extra: 0 }, dbg = window.__turtle = { L, R, phase: '' }; let stopped = false, raf, hint = () => { }, quit = () => { };
  const $ = id => play.querySelector('#' + id), BOX = 'position:absolute;box-sizing:border-box;border-radius:18px;background:#fffbe8;color:var(--ink);';
  // 大卡片:開始前的說明、換場、過關的知識;卡片開著時海裡的時間不走
  const panel = (t, label, fn) => { const o = TU.card(play, t, label); if (label) { const b = btn(label, 0, 0, () => { o.remove(); fn(); }, 'go'); b.style.position = 'static'; o.lastChild.appendChild(b); } return o; };
  const finish = () => {
    if (stopped) return; quit(); dbg.phase = 'end'; hint = () => { }; SND.ok(); const ok = TU.stars(L, R), all = R.wrong + R.trash + R.err + R.extra, got = L.seq ? L.seq.reduce((a, s) => a + s[1], 0) : 9; BONUS.n = Math.min(8, Math.floor(got / 3) + (R.trash ? 0 : 1));
    const t = (L.net == null && !L.call ? '海龜都照顧好了!' : L.net == null ? '通報完成!海龜由專業人員接手照顧。' : '海龜脫困了!') + L.out; panel(t); say(t); whenVoiceDone(() => vTimeout(() => !stopped && done({ sc: Math.max(.3, 1 - all * .1), ok, rules: L.rules }), 3600));
  };

  const sea = after => {
    const st = dbg.st = TU.mk(L), C = { p: {}, id: null }, W = 1024, H = 560, fx = []; let last = 0, hold = true, ang = 0, msgT = 0, hudS = '', hintAt = 0, face1 = ''; dbg.phase = 'sea';
    play.innerHTML = `<canvas id="cv" style="position:absolute;left:0;top:0;touch-action:none;border-radius:16px"></canvas><div id="tum" style="${BOX}left:12px;top:4px;width:1000px;padding:2px 16px;font-size:20px;line-height:1.5;text-align:center;pointer-events:none;z-index:4;display:none"></div>
      <div style="${BOX}left:8px;top:566px;width:500px;height:106px;padding:4px 10px;display:flex;align-items:center;gap:10px"><canvas id="tuf" style="flex:none"></canvas><div id="tuh" style="font-size:20px;line-height:1.6"></div></div>
      <div style="${BOX}left:514px;top:566px;width:290px;height:106px;padding:6px 14px;font-size:20px"><div id="tub" style="white-space:nowrap"></div><div style="position:relative;height:30px;margin-top:8px;border-radius:10px;background:#cfd8dc;overflow:hidden"><div id="tua" style="position:absolute;left:0;top:0;bottom:0;width:100%"></div><div id="tur" style="position:absolute;top:0;bottom:0;width:5px;background:#d32f2f;display:${L.mk ? 'block' : 'none'}"></div></div></div>`;
    const cv = $('cv'), g = hidpi(cv, W, H), pg = hidpi($('tuf'), 104, 88), pos = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height]; };
    const aim = type => e => { const [x, y] = pos(e); if (type === 'down') try { cv.setPointerCapture(e.pointerId); } catch (x) { } if (TU.grab(C, e.pointerId, type, x, y)) { st.tx = Math.max(24, Math.min(W - 24, x)); st.ty = y; } };
    cv.onpointerdown = aim('down'); cv.onpointermove = aim('move'); cv.onpointerup = cv.onpointercancel = aim('up');
    const msg = (t, ms = 4500, talk) => { const m = $('tum'); m.innerHTML = zh(t); m.style.display = ''; msgT = vnow() + ms; if (talk) say(t); }, rule = () => { hold = true; panel(L.h, '知道了', () => { hold = false; last = 0; }); };
    put(play, btn('📖 規則', 820, 590, () => { if (!$('tupan')) rule(); }, ''));
    const hud = () => {
      const N = TU.now(st), a = st.air < TU.need(st) + 8 || st.tired, s = [st.q, st.got, Math.floor(st.c / (N.c || 1) * 10), Math.floor(st.r / (N.r || 1) * 10), st.br].join(); $('tua').style.width = st.air + '%'; $('tua').style.background = a ? '#ef6c4d' : '#39a9db'; $('tur').style.left = `calc(${Math.min(98, TU.need(st))}% - 2px)`;
      if (s === hudS) return; hudS = s; $('tuh').innerHTML = `<b>${zh('你是' + TU.WHO[N.who].n)}</b><br>${zh('吃到')} ${st.got}/${N.n}` + (N.c ? `&nbsp; ${zh('清理')} ${Math.floor(st.c / N.c * 10)}0%`.replace(' 00%', ' 0%') : '') + (N.r ? `&nbsp; ${zh('休息')} ${Math.floor(st.r / N.r * 10)}0%`.replace(' 00%', ' 0%') : '');
      $('tub').innerHTML = zh('氣') + `&nbsp;&nbsp;${zh('換氣')} ${st.br}${L.br ? ' / ' + L.br : ''} ${zh('次')}`; if (face1 !== N.who) { face1 = N.who; pg.clearRect(0, 0, 104, 88); TU.turtle(pg, N.who, 42, 44, 84, 0, .4, {}); }
    };
    const EV = {
      eat: e => { SND.pop(); fx.push([e[1], e[2], '+1', st.t]); }, wrong: e => { perfMiss(); SND.soft(); const N = TU.now(st); msg(`這是${TU.FOOD[e[3]]},留給別的海龜吧!${TU.WHO[N.who].why}`, 5000, 1); },
      trash: e => { perfMiss(); SND.soft(); fx.push([e[1], e[2], '😖', st.t]); msg('這是' + TU.FOOD[e[3]] + '!' + TU.HARM[e[3]], 6000, 1); }, empty: () => { perfMiss(); SND.soft(); msg('氣用完了!海龜慢慢浮上去換氣。下次早一點往上游。', 5000, 1); },
      fish: () => msg('小魚來了!停著不要動,讓牠們慢慢清理。', 4000, 1), clean: () => { SND.ok(); msg('背甲清理乾淨了!', 2500); }, nap: () => msg('在礁洞裡休息,氣用得很慢。', 3000, 1), rested: () => { SND.ok(); msg('休息夠了!', 2500); },
      next: e => { SND.ok(); msg(`換${TU.WHO[e[1]].n}上場!想一想,牠主要吃什麼?`, 5000, 1); }, win: () => { Object.assign(R, { wrong: st.wrong, trash: st.trash, empty: st.empty, br: st.br }); quit(); after(); }
    };
    const goal = () => { const N = TU.now(st); if (st.air < TU.need(st) + 18) return [st.x, 80, '氣不多了,先往上游,回到水面換氣']; if (st.got < N.n) { const f = st.it.filter(i => TU.WHO[N.who].eat.includes(i.k)).sort((a, b) => Math.hypot(a.x - st.x, a.y - st.y) - Math.hypot(b.x - st.x, b.y - st.y))[0]; return f ? [f.x, f.y, TU.WHO[N.who].why + '去找黃色圈圈的地方'] : null; } return st.c < N.c ? [...TU.STN, '到黃色圈圈的清潔站,停著不動'] : [...TU.CAVE, '到黃色圈圈的礁洞,停著不動']; };
    hint = () => { const p = goal(); if (!p || st.win) return; hintAt = vnow() + 3500; msg(p[2], 3500, 1); };
    const loop = now => {
      if (stopped || st.win) return; const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now; const N = TU.now(st), ox = st.x, oy = st.y;
      if (!hold) { TU.tick(st, dt); for (const e of st.ev.splice(0)) EV[e[0]](e); if (st.win) return; }
      if (now > msgT) $('tum').style.display = 'none';
      if (Math.hypot(st.x - ox, st.y - oy) > .3) { const a = Math.atan2(st.y - oy, st.x - ox); ang += Math.atan2(Math.sin(a - ang), Math.cos(a - ang)) * Math.min(1, dt * 8); }
      const t = st.t; TU.scene(g, L, t);
      const ring = (p, r, col) => { g.strokeStyle = col; g.lineWidth = 4; g.setLineDash([10, 8]); g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.stroke(); g.setLineDash([]); };
      if (N.c && st.c < N.c) ring(TU.STN, 58, '#fff'); if (N.r && st.r < N.r) ring(TU.CAVE, 58, '#fff');
      st.it.forEach(i => TU.item(g, i.k, i.x, i.y, 62, t + i.ph));
      TU.turtle(g, N.who, st.x, st.y, 104, ang + (st.tired ? Math.sin(t * 6) * .15 : 0), t, { still: st.still > .3, algae: N.c ? 1 - st.c / N.c : 0 });
      if (N.c) { const on = st.c < N.c && st.still > .5 && TU.at(st, TU.STN); for (let i = 0; i < 5; i++) { const a = i * 1.257 + t * .5, r = on ? 46 + Math.sin(t * 3 + i) * 8 : 88 + i * 4; TU.fishy(g, TU.STN[0] + Math.cos(a) * r, TU.STN[1] + Math.sin(a) * r * .8 - (on ? 0 : 16), 26, on ? a + Math.PI : a + Math.PI / 2); } }
      if (st.bite) { g.strokeStyle = '#ffeb3b'; g.lineWidth = 7; g.beginPath(); g.arc(st.bite.i.x, st.bite.i.y, 40, -1.57, -1.57 + st.bite.t / .7 * 6.28); g.stroke(); }
      if (hintAt > now) { const p = goal(); if (p) { g.strokeStyle = '#ffeb3b'; g.lineWidth = 7; g.beginPath(); g.arc(p[0], p[1], 48 + 4 * Math.sin(now / 90), 0, 7); g.stroke(); } }
      g.font = 'bold 30px sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'center'; fx.forEach(f => { if (t - f[3] < .9) g.fillText(f[2], f[0], f[1] - (t - f[3]) * 50); }); if (st.y < TU.TOP && st.air < 99) { g.strokeStyle = '#fff'; g.lineWidth = 3; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(st.x + 46 + i * 14, 58 - i * 12 - (t * 30) % 10, 5 + i * 2, 0, 7); g.stroke(); } }
      hud(); raf = vRAF(loop);
    };
    quit = () => vCAF(raf); raf = vRAF(loop); panel(L.h, '▶ 開始', () => { hold = false; last = 0; });
  };

  // 沙灘上的海龜和漁網;線一律照順序畫,後面的壓在前面的上面
  const COL = ['#e53935', '#1e88e5', '#43a047', '#fb8c00', '#8e24aa', '#00acc1', '#6d4c41', '#d81b60', '#546e7a'];
  const beach = (g, W, H) => { g.fillStyle = '#ecd9a3'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(160,130,70,.28)'; for (let i = 0; i < 90; i++) { g.beginPath(); g.arc((i * 197) % W, (i * 131) % H, 2 + i % 3, 0, 7); g.fill(); } };
  const cord = (g, l, col, hot) => { g.lineCap = 'round'; const p = (c, w, d) => { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(d || []); g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); g.stroke(); }; p(hot ? '#ffeb3b' : '#fff8e1', 21); p('#2b2b2b', 15); p(col, 10); p('rgba(255,255,255,.45)', 3, [9, 10]); g.setLineDash([]); };

  const call = after => {
    dbg.phase = 'call'; const C = shuffle([...TU.STEPS, ...L.call]), did = dbg.did = [];
    play.innerHTML = `<div id="tut" style="${BOX}left:10px;top:2px;width:1004px;height:92px;padding:0 18px;font-size:20px;line-height:1.5;display:flex;align-items:center"><div></div></div><canvas id="cv" style="position:absolute;left:10px;top:102px;border-radius:18px"></canvas><div id="tuh" style="${BOX}left:10px;top:470px;width:330px;height:136px;padding:8px 16px;font-size:22px;line-height:1.7;display:flex;align-items:center"></div><div id="tuc"></div>`;
    const g = hidpi($('cv'), 330, 358), tell = (t, talk) => { $('tut').firstChild.innerHTML = zh(t); if (talk) say(t); }; let hl = '';
    beach(g, 330, 358); TU.turtle(g, 'green', 165, 180, 250, -.5, 0, { still: 1 }); [[20, 60, 300, 210], [40, 300, 290, 90], [120, 30, 190, 330], [30, 190, 310, 290]].forEach((l, i) => cord(g, l, COL[i + 3]));
    const draw = () => {
      $('tuh').innerHTML = `<div>${zh('做好了')} ${did.length} / ${TU.STEPS.length} ${zh('步')}<br>${zh('選錯')} ${R.err} ${zh('次')}</div>`; $('tuc').innerHTML = '';
      C.forEach((k, i) => { const n = did.indexOf(k), e = document.createElement('div'); e.dataset.k = k; e.style.cssText = BOX + `left:${350 + i % 2 * 336}px;top:${102 + (i >> 1) * 102}px;width:328px;height:94px;padding:4px 12px;font-size:20px;line-height:1.45;display:flex;align-items:center;gap:8px;cursor:pointer;touch-action:manipulation;user-select:none;border:4px solid ${k === hl ? '#ff9800' : n < 0 ? 'var(--edge)' : '#43a047'};` + (n < 0 ? '' : 'background:#dff3df;'); e.innerHTML = (n < 0 ? '' : `<b style="flex:none;width:34px;height:34px;border-radius:50%;background:#43a047;color:#fff;display:flex;align-items:center;justify-content:center">${n + 1}</b>`) + `<span>${zh(TU.CARD[k].n)}</span>`; e.onclick = () => tap(k); $('tuc').appendChild(e); });
    };
    const tap = k => { if (did.includes(k) || did.length === 6) return; hl = ''; const no = TU.pick(did, k); if (no) { R.err++; perfMiss(); SND.soft(); tell(no, 1); draw(); return; } did.push(k); SND.pop(); draw(); tell(did.length === 6 ? '每一步都做對了!' : '做得好!接下來要做什麼?'); if (did.length === 6) vTimeout(() => !stopped && after(), 1400); };
    hint = () => { hl = TU.STEPS.find(k => !did.includes(k)) || ''; if (hl) { draw(); const t = '下一步可以選橘色框框的卡片'; tell(t); say(t); } };
    draw(); tell(L.seq ? '沙灘上有一隻海龜被廢漁網纏住了!照正確的順序,一步一步選出你該做的事。' : L.h);
  };

  const net = after => {
    dbg.phase = 'net'; const A = TU.NETS[L.net], must = TU.must(A); let left = dbg.left = A.map((_, i) => i), hot = -1, bad = null, hl = -1, over = false, back = 0, cuts = 0; const RULE = '選要先剪的線。上面還壓著別條線的,不能先剪。海龜脫困就好,沒有擋到的線不用剪。';
    const lab = A.map((_, i) => i).sort((a, b) => Math.atan2(A[a][1] - 270, A[a][0] - 512) - Math.atan2(A[b][1] - 270, A[b][0] - 512)), no = i => lab.indexOf(i);      // 號碼照位置排,不會洩漏哪一條壓在上面
    play.innerHTML = `<div id="tut" style="${BOX}left:10px;top:2px;width:790px;height:92px;padding:0 16px;font-size:19px;line-height:1.5;display:flex;align-items:center"><div></div></div><div id="tuh" style="${BOX}left:808px;top:2px;width:206px;height:92px;padding:0 14px;font-size:19px;line-height:1.7;display:flex;align-items:center"></div><canvas id="cv" style="position:absolute;left:0;top:100px;border-radius:16px"></canvas><div id="tuc"></div>`;
    const g = hidpi($('cv'), 1024, 560), tell = (t, talk) => { $('tut').firstChild.innerHTML = zh(t); if (talk) say(t); if (t !== RULE) { const k = ++back; vTimeout(() => { if (!stopped && k === back && !over && dbg.phase === 'net') { tell(RULE); hot = -1; bad = null; draw(); } }, 6000); } };
    const draw = () => {
      beach(g, 1024, 560); TU.turtle(g, 'green', 512, 270, 330, -.12, 0, { still: 1 }); left.forEach(i => cord(g, A[i], COL[no(i)], i === hot)); if (bad) { g.strokeStyle = '#d50000'; g.lineWidth = 6; g.beginPath(); g.arc(bad[0], bad[1], 26, 0, 7); g.stroke(); }
      $('tuh').innerHTML = `<div>${zh('纏著牠')} ${left.filter(i => A[i][4]).length} ${zh('條')}<br>${zh('剪了')} ${cuts} ${zh('條')}</div>`; $('tuc').innerHTML = '';
      left.forEach(i => { const [x, y] = A[i], e = document.createElement('div'); e.dataset.i = i; e.style.cssText = `position:absolute;left:${x - 29}px;top:${y + 71}px;width:58px;height:58px;box-sizing:border-box;border-radius:50%;border:4px solid ${i === hl ? '#ff9800' : '#fff'};background:${COL[no(i)]};color:#fff;font-size:26px;font-weight:700;display:flex;align-items:center;justify-content:center;cursor:pointer;touch-action:manipulation;user-select:none;box-shadow:0 0 0 ${i === hl ? 6 : 2}px ${i === hl ? '#ff9800' : '#2b2b2b'}`; e.textContent = no(i) + 1; e.onclick = () => cut(i); $('tuc').appendChild(e); });
    };
    const cut = i => {
      if (over) return; hl = -1; hot = -1; bad = null; const o = TU.over(A, left, i);
      if (o.length) { R.err++; perfMiss(); SND.soft(); hot = o[0]; bad = TU.crossAt(A[i], A[o[0]]); draw(); tell(`${no(i) + 1} 號線上面還壓著 ${no(o[0]) + 1} 號線。先剪下面的線,可能會越拉越緊。看紅色圈圈!`, 1); return; }
      left = dbg.left = left.filter(j => j !== i); cuts++; SND.pop(); if (!must.has(i)) { R.extra++; tell(`${no(i) + 1} 號線沒有纏到海龜,也沒有壓住要剪的線,可以先不剪。`, 1); }
      if (!left.some(j => A[j][4])) { over = true; tell('海龜脫困了!'); vTimeout(() => !stopped && after(), 1600); } draw();
    };
    hint = () => { if (over) return; hl = left.find(i => must.has(i) && !TU.over(A, left, i).length); draw(); const t = `可以先剪 ${no(hl) + 1} 號線,它上面沒有別的線`; tell(t); say(t); };
    dbg.cutInfo = () => ({ must, free: left.filter(i => must.has(i) && !TU.over(A, left, i).length) }); draw(); tell(RULE); if (L.call) say(RULE);
  };

  const Q = [L.seq && sea, L.call && call, L.net != null && net].filter(Boolean), step = () => { if (stopped) return; hint = () => { }; const f = Q.shift(); if (!f) return finish(); f(step); };
  step(); say(L.t + '。' + L.h);
  return { stop() { stopped = true; quit(); }, hint: () => hint() };
};
{ const old = GAMES.stars; GAMES.stars = (p, d, l, Ls) => Ls[0] && Ls[0].sea ? TU.play(p, d, Ls[0]) : old(p, d, l, Ls); }
