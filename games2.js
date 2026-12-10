'use strict';
/* ===== 小遊戲(主角都是小朋友現在扮演的鰻)=====
   畫線保護(500 關,物理)、迷宮(50 關)、接星星(自選時間);難度由設定裡的 S.settings.level(0 簡單、1 普通、2 困難)決定 */

const BONUS = { n: 0 };            // 接星星得到的額外食材份數(過關領獎時加上)
const pickN = (n, max, min = 1) => shuffle(Array.from({ length: max - min + 1 }, (_, i) => i + min)).slice(0, n).sort((a, b) => a - b);   // 從 min~max 隨機取 n 關,由易到難
const LV = (a, b, c) => [a, b, c][lvl()];   // 依難度設定取值:簡單、普通、困難

// 目前扮演的鰻(含衣服),縮小成圖片,畫在 canvas 上
function eelImage(h = 80) {
  const e = S.eels[S.active], w = Math.round(h / 1.8);
  const svg = eelSVG(S.active, e.outfit, w).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace('<g class="ol">', '<g fill="none" stroke="none">');   // 圖片裡讀不到網頁樣式,外框要直接寫成不填色
  const im = new Image(w, Math.round(w * 1.8)); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  return im;
}
const imgReady = im => im && im.complete && im.naturalWidth > 0;
// 鰻的圖片還沒載入、或這台裝置畫不出來時,改用 canvas 直接畫一隻縮小的鰻(底部中心 x,y;高 h),不要變成色塊
function miniEel(g, x, y, h) {
  const w = h / 1.8, orange = S.active === 'a', top = y - h;
  g.save(); g.lineWidth = Math.max(2, h / 28); g.strokeStyle = '#d9cdb8';
  g.beginPath(); g.moveTo(x - w * .4, y); g.lineTo(x - w * .4, top + w * .5); g.arc(x, top + w * .5, w * .4, Math.PI, 0); g.lineTo(x + w * .4, y); g.closePath();
  g.fillStyle = '#fffdf6'; g.fill(); g.save(); g.clip();
  if (orange) { g.fillStyle = '#ffa23a'; g.fillRect(x - w, top, w * 2, h * .3); [.5, .64, .82].forEach(f => g.fillRect(x - w, top + h * f, w * 2, h * .08)); }
  else { g.fillStyle = '#4a3826'; [[.12, .25, .1], [.45, .62, .08], [.6, .4, .09], [.8, .55, .1]].forEach(([fy, fx, fr]) => { g.beginPath(); g.arc(x - w * .4 + w * .8 * fx, top + h * fy, h * fr * .6, 0, 7); g.fill(); }); }
  g.restore(); g.stroke();
  const ex = x + w * .12, ey = top + w * .55;
  g.fillStyle = orange ? '#fff' : '#ffd400'; g.beginPath(); g.arc(ex, ey, w * .17, 0, 7); g.fill();
  g.fillStyle = '#4a3826'; g.beginPath(); g.arc(ex, ey, w * .11, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + w * .04, ey - w * .04, w * .04, 0, 7); g.fill();
  g.strokeStyle = '#4a3826'; g.lineWidth = Math.max(1.5, h / 40); g.beginPath(); g.arc(x + w * .1, top + w * .85, w * .12, .2, Math.PI - .2); g.stroke();
  g.restore();
}

/* ===== 畫線保護:500 個關卡(核心在 bee.js)。放出蜜蜂後,畫的線會受重力掉下來,蜜蜂、石頭、荊棘、風、地形都會互動 ===== */
GAMES.bridge = (play, done, loc, Ls) => {
  const RS = loadResume(), fixed = Ls.map(s => s.n).filter(Boolean);      // 小遊戲頁:玩關卡表指定的那一關(levels.js);出門冒險:沿用 S.bee 一路往上
  const STEP = 5, nx = () => (S.bee || 0) ? S.bee + STEP : 1;      // 關卡沒有上限:每過一關,下一關的編號 +5(地形、蜜蜂、機關都明顯變多變強)
  const lvls = RS ? RS.lv : fixed.length ? fixed : [nx(), nx() + STEP, nx() + 2 * STEP];
  let si = RS ? RS.si : 0, L = bridgeLevel(lvls[si]), drawn = [], cur = null, ink = 0, W, phase = 'draw', sad = 0, stopped = false, raf, fails = 0, acc = 0, last = 0, t0 = 0;
  const eelIm = eelImage(64), inkFor = L => Math.round(L.hut * Math.max(1.2, ((L.dn || L.n) <= BN ? 3.2 - 1.4 * L.n / BN : Math.max(1.25, 1.8 - (L.dn - BN) * .0008)) + LV(.6, 0, -.4))), kSp = () => LV(.88, 1, 1.12);
  play.innerHTML = `<canvas id="cv" width="${BW}" height="${BH}" style="position:absolute;left:0;top:40px;touch-action:none"></canvas>
    <div class="say" id="inkbar" style="left:20px;top:0;font-size:22px;padding:0 20px;z-index:3"></div>`;
  const cv = document.getElementById('cv'), g = hidpi(cv, BW, BH);
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * BW / r.width, (e.clientY - r.top) * BH / r.height]; };
  const world = () => bWorld(L, drawn, kSp(), 0);
  function showInk() { const n = Math.max(0, Math.round(ink / inkFor(L) * 12)); document.getElementById('inkbar').innerHTML = (fixed.length ? (lvls.length > 1 ? zh('第' + (si + 1) + '輪') + ' / ' + lvls.length : '') : zh('第' + (Math.floor(((L.dn || L.n) - 1) / STEP) + 1) + '關')) + ' ' + zh('墨水') + ' ' + '▮'.repeat(n) + '▯'.repeat(12 - n); }
  function reset(keepLines) { phase = 'draw'; if (!keepLines) { drawn = []; ink = inkFor(L); } W = world(); showInk(); }
  cv.onpointerdown = e => { if (phase !== 'draw') return; try { cv.setPointerCapture(e.pointerId); } catch (x) { } cur = [pos(e)]; };
  cv.onpointermove = e => {
    if (!cur) return; const p = pos(e), q = cur[cur.length - 1], d = Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (d < 8 || ink < d) return; ink -= d; cur.push(p); showInk();
  };
  cv.onpointerup = cv.onpointercancel = () => { if (cur && cur.length > 1) { drawn.push(cur); W.bodies.push(bStroke(cur)); } cur = null; };
  function start() { if (phase !== 'draw') return; if (cur) { if (cur.length > 1) { drawn.push(cur); } cur = null; } phase = 'run'; W = world(); acc = 0; last = vnow(); SND.bird(); say('蜜蜂來了!'); }
  function lose(now) {
    phase = 'draw'; sad = now + 1400; SND.soft(); fails++; perfMiss();
    if (fails >= 10) {      // 同一關失敗 10 次:換一個隨機、不會更難的關卡
      const cands = [1, 2, 3].map(k => lvls[si] - k * STEP).filter(x => x >= 1 && !lvls.includes(x));
      const nl = cands.length ? rand(cands) : Math.max(1, lvls[si] - 1); lvls[si] = nl; L = bridgeLevel(nl); fails = 0; saveResume({ lv: lvls, si });
      toast('這一關有一點難,幫你換一關試試看!', 2600); say('這一關有一點難,幫你換一關試試看'); reset(false); return;
    }
    toast(W.lostBy === 'rock' ? '哎呀,石頭砸到小鰻了!改一改再試試' : '哎呀,被叮到了!改一改再試試'); say(W.lostBy === 'rock' ? '哎呀,石頭砸到小鰻了,改一改再試試' : '哎呀,被叮到了,改一改再試試'); W = world();
  }
  function win() {
    phase = 'won'; SND.ok(); if (!fixed.length) { S.bee = Math.max(S.bee || 0, L.dn || L.n); save(); } si++;
    if (si >= lvls.length) { toast(lvls.length > 1 ? '三關全部通過!蜜蜂都回家了' : '撐住了!蜜蜂都回家了'); done(); }
    else { saveResume({ lv: lvls, si }); fails = 0; toast(W.kills ? '過關!還擊退了 ' + W.kills + ' 隻蜜蜂,下一關更難' : '撐住了!蜜蜂回家了,下一關更難'); setTimeout(() => { if (!stopped) { L = bridgeLevel(lvls[si]); reset(false); } }, 1500); }
  }
  function render(now) {
    g.clearRect(0, 0, BW, BH);
    const sky = g.createLinearGradient(0, 0, 0, BH); sky.addColorStop(0, '#9edcff'); sky.addColorStop(1, '#e9f9ff'); g.fillStyle = sky; g.fillRect(0, 0, BW, BH);
    L.winds.forEach(z => {      // 風區:淡藍色方塊,上面的小箭頭順著風向飄
      g.fillStyle = 'rgba(120,190,255,.18)'; g.fillRect(z[0], z[1], z[2], z[3]); g.strokeStyle = 'rgba(70,140,220,.5)'; g.lineWidth = 3; g.lineCap = 'round';
      const m = Math.hypot(z[4], z[5]) || 1, ux = z[4] / m, uy = z[5] / m;
      for (let i = 0; i < 6; i++) { const f = ((now / 900 + i / 6) % 1), x = z[0] + ((i * 53 + f * z[2] * ux * 1) % z[2] + z[2]) % z[2], y = z[1] + ((i * 71 + f * z[3] * uy) % z[3] + z[3]) % z[3]; g.beginPath(); g.moveTo(x - ux * 14, y - uy * 14); g.lineTo(x + ux * 14, y + uy * 14); g.stroke(); }
    });
    L.solids.forEach(s => { g.fillStyle = '#b58a5a'; g.fillRect(s[0], s[1], s[2], s[3]); g.fillStyle = '#8fd070'; g.fillRect(s[0], s[1], s[2], Math.min(10, s[3])); g.strokeStyle = '#7a5a34'; g.lineWidth = 2; g.strokeRect(s[0], s[1], s[2], s[3]); });
    L.thorns.forEach(s => {      // 荊棘:深綠色底配尖刺
      g.fillStyle = '#2f7a3a'; g.fillRect(s[0], s[1], s[2], s[3]); g.fillStyle = '#c0392b'; const down = s[1] === 0;
      for (let x = s[0]; x < s[0] + s[2] - 6; x += 12) { g.beginPath(); if (down) { g.moveTo(x, s[1] + s[3]); g.lineTo(x + 12, s[1] + s[3]); g.lineTo(x + 6, s[1] + s[3] + 14); } else { g.moveTo(x, s[1]); g.lineTo(x + 12, s[1]); g.lineTo(x + 6, s[1] - 14); } g.fill(); }
    });
    L.hives.forEach(h => { g.fillStyle = '#e2a73c'; g.beginPath(); g.ellipse(h[0], h[1], 34, 30, 0, 0, 7); g.fill(); g.strokeStyle = '#a8741f'; g.lineWidth = 4; [-12, 0, 12].forEach(o => { g.beginPath(); g.ellipse(h[0], h[1] + o, 32 - Math.abs(o), 6, 0, 0, 7); g.stroke(); }); g.fillStyle = '#5a3a12'; g.beginPath(); g.arc(h[0], h[1] + 8, 7, 0, 7); g.fill(); });
    // 石頭
    W.bodies.forEach(b => { if (b.k !== 'r') return; g.save(); g.translate(b.x, b.y); g.rotate(b.a); const gr = g.createRadialGradient(-b.r / 3, -b.r / 3, 2, 0, 0, b.r); gr.addColorStop(0, '#b9b9c2'); gr.addColorStop(1, '#6f6f7a'); g.fillStyle = gr; g.strokeStyle = '#4b4b55'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, b.r, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-b.r * .5, -b.r * .1); g.lineTo(0, b.r * .1); g.lineTo(b.r * .3, -b.r * .4); g.stroke(); g.restore(); });
    // 線:放蜜蜂後會受重力掉下來,畫的是剛體目前的位置
    g.strokeStyle = '#7b4a1f'; g.lineWidth = LW * 2; g.lineCap = 'round'; g.lineJoin = 'round';
    [...W.bodies.filter(b => b.k === 's').map(b => b.wp), ...(cur ? [cur] : [])].forEach(pl => { g.beginPath(); g.moveTo(pl[0][0], pl[0][1]); pl.slice(1).forEach(p => g.lineTo(p[0], p[1])); g.stroke(); });
    // 被保護的小鰻(縮小的、現在扮演的鰻)
    const ew = 36, eh = 64, near = W.bees.some(b => !b.dead && now && Math.hypot(b.x - L.ex, b.y - L.ey + 32) < 150 && (phase === 'run'));
    if (imgReady(eelIm)) g.drawImage(eelIm, L.ex - ew / 2, L.ey - eh, ew, eh); else miniEel(g, L.ex, L.ey, eh);
    g.font = '22px serif'; g.textAlign = 'center'; if (now < sad) g.fillText('😢', L.ex, L.ey - eh - 6); else if (near) g.fillText('😨', L.ex, L.ey - eh - 6);
    g.font = '26px serif'; g.textBaseline = 'middle';
    W.bees.forEach(b => {
      if (b.dead || (phase === 'run' && W.t < b.rel)) return;
      const wob = phase === 'draw' ? Math.sin(now / 200 + b.ph) * 4 : 0;
      if (b.hornet) { g.font = '34px serif'; g.fillText('🐝', b.x + wob, b.y); g.strokeStyle = '#d32f2f'; g.lineWidth = 3; g.beginPath(); g.arc(b.x + wob, b.y, 17, 0, 7); g.stroke(); g.font = '26px serif'; }
      else g.fillText('🐝', b.x + wob, b.y + (phase === 'draw' ? Math.cos(now / 240 + b.ph) * 3 : 0));
      if (b.dz) g.fillText('💫', b.x, b.y - 18);
    });
    W.puffs.forEach(p => { const a = (W.t - p[2]) / 600; if (a < 1) { g.globalAlpha = 1 - a; g.fillText('💥', p[0], p[1] - a * 20); g.globalAlpha = 1; } });
    if (phase === 'run') { const f = Math.min(1, W.t / (L.time * 1000)); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(312, 14, 400, 18); g.fillStyle = '#43a047'; g.fillRect(312, 14, 400 * f, 18); g.strokeStyle = '#6b5a3a'; g.lineWidth = 3; g.strokeRect(312, 14, 400, 18); if (W.kills) { g.fillStyle = '#6b5a3a'; g.textAlign = 'left'; g.fillText('💥×' + W.kills, 730, 24); g.textAlign = 'center'; } }
  }
  const loop = now => {
    if (phase === 'run') {
      acc += Math.min(50, now - last); last = now; W.dizzy = zapped() ? 1 : 0;
      while (acc >= 1000 / 60 && phase === 'run') { acc -= 1000 / 60; bStep(W); if (W.lost) { lose(now); } else if (W.won) win(); }
    }
    render(now); if (!stopped) raf = vRAF(loop);
  };
  put(play, btn('🐝 放蜜蜂', 540, 600, start, 'go'));
  put(play, btn('↺ 重畫', 790, 600, () => { if (phase === 'draw') reset(false); }, ''));
  reset(false); raf = vRAF(loop);
  if (L.n < 40) toast('放出蜜蜂以後,畫的線會受重力掉下來喔!', 4200);
  say('小蜜蜂想找蜂蜜!用手指畫線,保護小鰻。放出蜜蜂以後,線會掉下來,蜜蜂、石頭和荊棘都會互動。撐到時間結束就過關');
  window.__bridge = { lvls, get L() { return L; }, get W() { return W; }, get fails() { return fails; }, get si() { return si; }, get phase() { return phase; }, start, get drawn() { return drawn; }, addLine: pl => { drawn.push(pl); W.bodies.push(bStroke(pl)); } };
  return {
    stop() { stopped = true; vCAF(raf); },
    hint() { say('畫一個像小屋的形狀,蓋住小鰻,蜜蜂就叮不到了'); toast('畫一個像小屋的形狀蓋住小鰻'); }
  };
};

/* ===== 接星星:自己選時間,接到愈多星星,過關得到的食材愈多 ===== */
GAMES.stars = (play, done, loc, Ls) => {
  let stopped = false, raf, started = false;
  const W = 1024, H = 540, eelIm = eelImage(110), sp = Ls[0] || {}, gP = sp.g != null ? sp.g : .12, spP = sp.sp || 0, meP = sp.me || 0;
  const choose = () => {      // 玩耍:自己選時間;小遊戲頁:每一關的時間是固定的(關卡表的 T)
    play.innerHTML = `<div class="say" style="left:162px;top:60px;width:700px;text-align:center;font-size:36px;box-sizing:border-box">${zh('想接多久的星星?')}</div>
      <div class="say" style="left:162px;top:175px;width:700px;text-align:center;font-size:26px;box-sizing:border-box">${zh('接到愈多星星,得到的食材愈多喔!')}</div>`;
    [30, 45, 60, 90].forEach((s, i) => put(play, btn(s + ' ' + '秒', 100 + i * 220, 300, () => begin(s), 'go big', 190)));
    say('想接多久的星星?接到愈多星星,得到的食材愈多喔');
  };
  function begin(T) {
    started = true;
    play.innerHTML = `<canvas id="cv" width="${W}" height="${H}" style="position:absolute;left:0;top:40px;touch-action:none"></canvas><div class="say" id="sc" style="left:20px;top:0;font-size:24px;padding:0 20px;z-index:3"></div>`;
    const cv = document.getElementById('cv'), g = hidpi(cv, W, H);
    const pos = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height]; };
    let ex = 512, ey = 430, tx = 512, ty = 430, down = false, stars = [], fx = [], caught = 0, t0 = vnow(), last = t0, nextSpawn = t0 + 600, over = false, spawned = 0;   // 計分:接到的 / 掉下來的總值(接到八成就是滿分)
    const clouds = sp.cl ? [{ x: 220, y: 150, w: 280, v: 26 }, { x: 760, y: 250, w: 320, v: -20 }] : [];
    cv.onpointerdown = e => { try { cv.setPointerCapture(e.pointerId); } catch (x) { } down = true;[tx, ty] = pos(e); };
    cv.onpointermove = e => { if (down) [tx, ty] = pos(e); };
    cv.onpointerup = cv.onpointercancel = () => { down = false; };
    const show = () => { document.getElementById('sc').innerHTML = '⭐ ' + caught + '  ' + zh('剩下') + ' ' + Math.max(0, Math.ceil(T - (vnow() - t0) / 1000)) + ' ' + zh('秒'); };
    const spike = (x, y, rot) => { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = '#6a1b9a'; g.beginPath(); for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10, rr = i % 2 ? 14 : 27; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-4, -4, 3, 0, 7); g.arc(5, -4, 3, 0, 7); g.fill(); g.restore(); };
    const cloud = c => { g.fillStyle = 'rgba(255,255,255,.97)'; [[0, 0, .5], [-.3, .15, .32], [.3, .12, .36], [.05, .25, .4]].forEach(([dx, dy, k]) => { g.beginPath(); g.ellipse(c.x + dx * c.w, c.y + dy * c.w * .5, c.w * k, c.w * k * .45, 0, 0, 7); g.fill(); }); };
    function loop(now) {
      const dt = Math.min(.05, (now - last) / 1000); last = now; const prog = Math.min(1, (now - t0) / (T * 1000)), wind = sp.wd ? Math.sin((now - t0) / 2600) * 140 : 0;
      if (!over) {
        ex += (tx - ex) * Math.min(1, dt * 12); ey += (Math.max(250, Math.min(H - 20, ty)) - ey) * Math.min(1, dt * 12); ex = Math.max(30, Math.min(W - 30, ex));
        if (now >= nextSpawn) {
          const k = Math.random(), v = LV(.8, 1.1, 1.4) * (150 + 170 * prog) * (.85 + Math.random() * .3);
          if (k < meP) { const L = Math.random() < .5; spawned += 5; stars.push({ x: L ? -20 : W + 20, y: rnd(-10, 90), vx: (L ? 1 : -1) * rnd(260, 330), v: rnd(170, 220), met: 1, rot: 0 }); }      // 流星:斜斜的飛過來
          else if (k < meP + spP) stars.push({ x: rnd(40, W - 40), y: -30, v: v * .9, spike: 1, rot: Math.random() * 6 });      // 刺球:不要接
          else { const gold = k < meP + spP + gP; spawned += gold ? 3 : 1; stars.push({ x: rnd(40, W - 40), y: -30, v, gold, rot: Math.random() * 6 }); }
          nextSpawn = now + (900 - 520 * prog) * (.7 + Math.random() * .6) / LV(.9, 1.1, 1.4);
        }
        stars.forEach(s => { s.y += s.v * dt; s.x += ((s.vx || 0) + (s.met ? 0 : wind)) * dt; if (!s.met) s.x = Math.max(24, Math.min(W - 24, s.x)); s.rot += dt * 3; });
        clouds.forEach(c => { c.x += c.v * dt; if (c.x > W + c.w) c.x = -c.w; if (c.x < -c.w) c.x = W + c.w; });
        stars = stars.filter(s => {
          if (Math.hypot(s.x - ex, s.y - (ey - 55)) < 52) {
            if (s.spike) { if (perfMiss()) { caught = Math.max(0, caught - 2); fx.push({ x: s.x, y: s.y, t: 0, txt: '-2' }); } SND.soft(); toast('哎呀,是刺球!'); }
            else { const v = s.met ? 5 : s.gold ? 3 : 1; caught += v; fx.push({ x: s.x, y: s.y, t: 0, txt: '+' + v }); SND.pop(); }
            return false;
          }
          return s.y < H + 40 && s.x > -60 && s.x < W + 60;
        });
        fx.forEach(f => { f.t += dt; f.y -= 40 * dt; }); fx = fx.filter(f => f.t < .7);
        if (now - t0 >= T * 1000) {
          over = true; const bonus = Math.min(8, Math.floor(caught / 6)); BONUS.n = bonus; SND.ok();
          toast('時間到!接到 ' + caught + ' 顆星星' + (bonus ? ',多得到 ' + bonus + ' 份食材!' : '!'), 2400); say('時間到!接到' + caught + '顆星星' + (bonus ? ',多得到' + bonus + '份食材' : ''));
          done({ sc: Math.min(1, caught / Math.max(1, spawned * .8)) });
        }
        show();
      }
      g.clearRect(0, 0, W, H); const sk = g.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, '#1f2a5c'); sk.addColorStop(1, '#7b8fd8'); g.fillStyle = sk; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 24; i++) g.fillRect((i * 97) % W, (i * 53) % 230, 3, 3);
      g.fillStyle = '#4f7a52'; g.fillRect(0, H - 22, W, 22);
      g.font = '44px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      stars.forEach(s => { if (s.spike) return spike(s.x, s.y, s.rot); g.save(); g.translate(s.x, s.y); g.rotate(s.met ? Math.atan2(s.v, s.vx) - Math.PI * .75 : Math.sin(s.rot) * .3); g.font = (s.met ? 54 : s.gold ? 56 : 44) + 'px serif'; g.fillText(s.met ? '☄️' : s.gold ? '🌟' : '⭐', 0, 0); g.restore(); });
      clouds.forEach(cloud);
      if (sp.wd) { g.font = '30px serif'; g.fillStyle = '#fff'; g.fillText(Math.abs(wind) < 25 ? '🌬️' : wind > 0 ? '🌬️ ➡️' : '⬅️ 🌬️', W - 90, 30); }
      const eh = 110, ew = eh / 1.8; if (imgReady(eelIm)) g.drawImage(eelIm, ex - ew / 2, ey - eh, ew, eh); else miniEel(g, ex, ey, eh);
      g.font = '28px sans-serif'; g.fillStyle = '#fff'; fx.forEach(f => g.fillText(f.txt, f.x, f.y));
      if (!stopped) raf = vRAF(loop);
    }
    raf = vRAF(loop);
    window.__stars = { get caught() { return caught; }, T, add(n) { caught += n; }, end() { t0 = vnow() - T * 1000 - 10; }, get stars() { return stars; } };
    say(spP ? '拖著小鰻接住星星,要閃開紫色的刺球!' : '用手指拖著小鰻左右移動,接住掉下來的星星!金色的星星算三顆');
  }
  if (sp.T) begin(sp.T); else choose();
  return { stop() { stopped = true; vCAF(raf); }, hint() { say(started ? '拖著小鰻,接住掉下來的星星' : '選一個你想挑戰的時間'); } };
};

/* ===== 每個景點都可能玩到所有出門冒險的小遊戲 =====
   每次都隨機:優先抽還沒玩過的,都玩過了就從全部裡隨機。 */
const ALLG = ['diff', 'quiz', 'bridge', 'ferry'];      // 出門冒險的小遊戲(迷宮、接星星放在主畫面的「玩耍」)
LOCS.forEach(l => { const f = (l.games || []).find(x => ALLG.includes(x)) || 'diff'; l.games = [f, ...ALLG.filter(x => x !== f)]; });

// 口頭禪裡比較少見的字,補上注音
const ZEXTRA = { 啾: 'ㄐㄧㄡ', 嘰: 'ㄐㄧ', 喳: 'ㄔㄚ', 叩: 'ㄎㄡˋ', 咻: 'ㄒㄧㄡ', 嘎: 'ㄍㄚ', 咕: 'ㄍㄨ', 吱: 'ㄓ', 閃: 'ㄕㄢˇ', 哞: 'ㄇㄡ', 嗯: 'ㄣ', 嚼: 'ㄐㄧㄠˊ', 呼: 'ㄏㄨ', 呱: 'ㄍㄨㄚ', 喀: 'ㄎㄚ', 喵: 'ㄇㄧㄠ', 嘿: 'ㄏㄟ', 哈: 'ㄏㄚ', 哼: 'ㄏㄥ', 噗: 'ㄆㄨ', 嚕: 'ㄌㄨ', 嗖: 'ㄙㄡ', 噓: 'ㄒㄩ', 啦: '˙ㄌㄚ', 喔: 'ㄛ', 跳: 'ㄊㄧㄠˋ', 呦: 'ㄧㄡ', 囉: '˙ㄌㄨㄛ', 慢: 'ㄇㄢˋ', 來: 'ㄌㄞˊ', 那: 'ㄋㄚˋ', 個: '˙ㄍㄜ' };
Object.keys(ZEXTRA).forEach(c => { if (!Zmap[c]) Zmap[c] = ZEXTRA[c]; });
