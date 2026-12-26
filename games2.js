'use strict';
/* ===== 小遊戲(主角都是小朋友現在扮演的鰻)=====
   畫線保護(500 關,物理)、迷宮(50 關)、接星星(自選時間);難度由設定裡的 S.settings.level(0 簡單、1 普通、2 困難)決定 */

const BONUS = { n: 0 };            // 接星星得到的額外食材份數(過關領獎時加上)
const pickN = (n, max, min = 1) => shuffle(Array.from({ length: max - min + 1 }, (_, i) => i + min)).slice(0, n).sort((a, b) => a - b);   // 從 min~max 隨機取 n 關,由易到難
const LV = (a, b, c) => [a, b, c][lvl()];   // 依難度設定取值:簡單、普通、困難

// 目前扮演的鰻(和大廳一樣的圖、含衣服)畫成一張小畫布,給 canvas 遊戲用。.ok = 可以畫了、.bad = 圖載不到(改畫 miniEel);網頁元素直接用 eelSVG
function eelImage(h = 80, k = S.active) {      // k:哪一隻鰻(守護家園的英雄兩隻都要畫)
  const c = document.createElement('canvas'), g = c.getContext('2d'), z = h * 3 / 360, fit = S.eels[k].outfit, co = outfitImg(fit), im = new Image();
  c.width = Math.round(200 * z); c.height = h * 3;
  const wait = p => new Promise((ok, no) => { p.onload = ok; p.onerror = no; }); im.src = 'img/eels/eel_' + k + '_' + (outfitList(fit).some(n => /睡衣$/.test(n)) ? 'pajama' : 'base') + '.png';
  Promise.all([wait(im), co && wait(co)]).then(() => { g.imageSmoothingQuality = 'high'; g.setTransform(z, 0, 0, z, 0, 35 * z); g.drawImage(im, ...EEL_BOX); if (co) g.drawImage(co, 0, -14, 200, 374); c.ok = 1; }).catch(() => { c.bad = 1; });      // 往下移 35:尾巴貼齊底邊,腳才踩在原本的位置
  return c;
}
// 把 eelImage 畫在 (x, y)(底部中心)、高 h;還在載入就先不畫
function drawEel(g, im, x, y, h) { if (im && im.ok) g.drawImage(im, x - h / 3.6, y - h, h / 1.8, h); else if (!im || im.bad) miniEel(g, x, y, h); }
// 鰻的圖片載不到時,改用 canvas 直接畫一隻縮小的鰻(底部中心 x,y;高 h),不要變成色塊
function miniEel(g, x, y, h, k = S.active) {
  const w = h / 1.8, orange = k === 'a', top = y - h;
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
    const eh = 64, near = W.bees.some(b => !b.dead && now && Math.hypot(b.x - L.ex, b.y - L.ey + 32) < 150 && (phase === 'run'));
    drawEel(g, eelIm, L.ex, L.ey, eh);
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

/* ===== 每個景點都可能玩到所有出門冒險的小遊戲 =====
   每次都隨機:優先抽還沒玩過的,都玩過了就從全部裡隨機。 */
const ALLG = ['diff', 'quiz', 'bridge', 'ferry'];      // 出門冒險的小遊戲(迷宮、接星星放在主畫面的「玩耍」)
LOCS.forEach(l => { const f = (l.games || []).find(x => ALLG.includes(x)) || 'diff'; l.games = [f, ...ALLG.filter(x => x !== f)]; });

// 口頭禪裡比較少見的字,補上注音
const ZEXTRA = { 啾: 'ㄐㄧㄡ', 嘰: 'ㄐㄧ', 喳: 'ㄔㄚ', 叩: 'ㄎㄡˋ', 咻: 'ㄒㄧㄡ', 嘎: 'ㄍㄚ', 咕: 'ㄍㄨ', 吱: 'ㄓ', 閃: 'ㄕㄢˇ', 哞: 'ㄇㄡ', 嗯: 'ㄣ', 嚼: 'ㄐㄧㄠˊ', 呼: 'ㄏㄨ', 呱: 'ㄍㄨㄚ', 喀: 'ㄎㄚ', 喵: 'ㄇㄧㄠ', 嘿: 'ㄏㄟ', 哈: 'ㄏㄚ', 哼: 'ㄏㄥ', 噗: 'ㄆㄨ', 嚕: 'ㄌㄨ', 嗖: 'ㄙㄡ', 噓: 'ㄒㄩ', 啦: '˙ㄌㄚ', 喔: 'ㄛ', 跳: 'ㄊㄧㄠˋ', 呦: 'ㄧㄡ', 囉: '˙ㄌㄨㄛ', 慢: 'ㄇㄢˋ', 來: 'ㄌㄞˊ', 那: 'ㄋㄚˋ', 個: '˙ㄍㄜ' };
Object.keys(ZEXTRA).forEach(c => { if (!Zmap[c]) Zmap[c] = ZEXTRA[c]; });
