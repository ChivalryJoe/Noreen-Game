'use strict';
/* ===== 生活系統:現實日期時間、每日禮物、玩耍互動、開心農場 ===== */

/* ---------- 現實日期與時間 ---------- */
const WEEK = ['日', '一', '二', '三', '四', '五', '六'];
const pad2 = n => String(n).padStart(2, '0');
const dateKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
function periodName(h) { return h < 5 ? '深夜' : h < 9 ? '早上' : h < 12 ? '上午' : h < 13 ? '中午' : h < 18 ? '下午' : '晚上'; }
function clockHTML() {
  const d = new Date(), h12 = d.getHours() % 12 || 12;
  return `🕒 ${d.getFullYear()}/${pad2(d.getMonth() + 1)}/${pad2(d.getDate())} ${zh('週' + WEEK[d.getDay()])} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}
const HOLIDAYS = [[1, 1, '新年快樂!'], [2, 14, '情人節快樂!'], [4, 4, '兒童節快樂!'], [10, 10, '國慶日快樂!'], [10, 31, '萬聖節快樂!'], [12, 25, '聖誕節快樂!'], [12, 31, '跨年快樂!']];
function specialToday() {
  const d = new Date(), m = d.getMonth() + 1, day = d.getDate(), out = [];
  if (S && S.settings && S.settings.bm === m && S.settings.bd === day) out.push({ t: S.name + ',生日快樂!', birthday: true });
  HOLIDAYS.forEach(([hm, hd, t]) => { if (hm === m && hd === day) out.push({ t }); });
  return out;
}
// 鰻看到現實時間說的話
function greeting(e) {
  const sp = specialToday(); if (sp.length) return sp[0].t;
  const h = new Date().getHours();
  if (h >= 5 && h < 11) return '早安!今天要去哪裡玩?';
  if (h >= 11 && h < 14) return '午安!我們一起吃午餐吧!';
  if (h >= 14 && h < 17) return '下午好!要不要出去走走?';
  if (h >= 17 && h < 19) return '傍晚了,夕陽好漂亮喔!';
  return e.sleep < 60 ? '好晚了,我們早點睡覺吧!' : '晚安!明天再一起玩吧!';
}

/* ---------- 每日禮物(每天第一次進遊戲) ---------- */
const allLoot = () => [...new Set(LOCS.flatMap(l => l.loot))];
function dailyCheck() {
  const key = dateKey(); if (S.daily && S.daily.date === key) return;
  const y = dateKey(new Date(Date.now() - 864e5));
  const streak = S.daily && S.daily.date === y ? S.daily.streak + 1 : 1;
  S.daily = { date: key, streak };
  const pool = allLoot(), lack = pool.filter(k => !(S.inv[k] > 0)), got = [];
  for (let i = 0; i < 2; i++) { const it = rand(lack.length ? lack : pool); S.inv[it] = (S.inv[it] || 0) + 1; got.push(ico(it) + it); }
  const sp = specialToday(); let extra = '';
  if (streak % 7 === 0) { S.shards++; got.push('💎魔法碎片'); extra = '連續來玩 ' + streak + ' 天,好棒!'; }
  if (sp.length) { S.shards++; got.push('💎魔法碎片'); }
  save();
  const d = new Date();
  const body = `<div class="row" style="background:#fff7d6">${zh('今天是' + (d.getMonth() + 1) + '月' + d.getDate() + '日 星期' + WEEK[d.getDay()])}</div>` +
    sp.map(x => `<div class="row" style="background:#ffe0ec">🎉 ${zh(x.t)}</div>`).join('') +
    `<div class="row">${zh('連續來玩第 ' + streak + ' 天')} ${extra ? '⭐ ' + zh(extra) : ''}</div>` + got.map(g => `<div class="row">${zh(g)}</div>`).join('');
  overlay('今天的禮物', body, null, '收下禮物');
  SND.ok(); say(sp.length ? sp[0].t : '早安,這是今天的禮物!', S.active === 'a' ? 'eelA' : 'eelB');
}

/* ---------- 玩耍:摸摸鰻、丟球、丟玩具 ---------- */
function playTime() {
  const e = S.eels[S.active], key = S.active === 'a' ? 'eelA' : 'eelB';
  if (e.energy < 8) { SND.bad(); toast('體力不夠,先休息一下吧'); return; }
  const GROUND = 640, TOYS = [{ e: '🏀', b: .8 }, { e: '⚽', b: .85 }, { e: '🧸', b: .25 }];
  const sc = screen('bg-home', `<div class="say" style="left:230px;top:14px;width:560px;text-align:center;font-size:28px">${zh('摸摸我,或把玩具丟給我!')}</div>
    <div id="pe" style="position:absolute;left:380px;top:110px;width:250px;height:420px">
      <div class="mound" style="left:-50px;top:270px"><svg width="350" height="150" viewBox="0 0 350 150"><ellipse cx="175" cy="118" rx="168" ry="44" fill="rgba(90,70,30,.15)"/><ellipse cx="175" cy="108" rx="160" ry="48" fill="#f6dfaa"/><ellipse cx="175" cy="96" rx="120" ry="30" fill="#fbe9bd"/></svg></div>
      <div class="eelw wiggle" id="pel" style="left:0;top:0;width:250px;height:350px;overflow:hidden;touch-action:none">${eelSVG(S.active, e.outfit, 250)}</div>
    </div>
    <div class="toy" id="toy" style="left:800px;top:${GROUND - 56}px">${TOYS[0].e}</div>`);
  const pe = sc.querySelector('#pe'), pel = sc.querySelector('#pel'), toyEl = sc.querySelector('#toy'), svg = pel.querySelector('svg');
  let toyI = 0, peX = 380, stopped = false, raf, acc = 0, hearts = 0, loveGain = 0, catches = 0, lastSay = 0, petting = false, lastP = null, jumpT = 0;
  const T = { x: 820, y: GROUND, vx: 0, vy: 0, held: false, live: false };   // y = 玩具底部
  const toStage = ev => { const r = stage.getBoundingClientRect(); return [(ev.clientX - r.left) / SC, (ev.clientY - r.top) / SC]; };
  const eelCx = () => peX + 125;

  // 摸摸鰻:手指在鰻身上滑動,會冒出愛心,鰻會撒嬌
  const cheers = ['好舒服喔~', '嘻嘻,好癢!', '再摸摸我!', '我最喜歡你了!', '咕嚕咕嚕~', '好開心喔!'];
  function heart(x, y) {
    const h = document.createElement('div'); h.className = 'heart'; h.textContent = rand(['💗', '💖', '💕', '✨']);
    h.style.left = (x - 17) + 'px'; h.style.top = (y - 30) + 'px'; sc.appendChild(h); setTimeout(() => h.remove(), 1200);
  }
  pel.onpointerdown = ev => { try { pel.setPointerCapture(ev.pointerId); } catch (x) { } petting = true; lastP = toStage(ev); SND.pop(); };
  pel.onpointermove = ev => {
    if (!petting) return; const p = toStage(ev), d = Math.hypot(p[0] - lastP[0], p[1] - lastP[1]); lastP = p; acc += d;
    if (acc >= 90) {
      acc = 0; hearts++; heart(p[0], p[1]); add(e, 'mood', 1.2);
      svg.style.animation = 'none'; void svg.getBoundingClientRect(); svg.style.animation = 'happy .45s ease-out';
      if (hearts % 6 === 0 && loveGain < 10) { e.love++; loveGain++; }
      const now = Date.now();
      if (hearts % 3 === 1 && now - lastSay > 2600) { lastSay = now; SND.eel(); say(rand(cheers), key); }
    }
  };
  pel.onpointerup = pel.onpointercancel = () => { petting = false; };

  // 玩具:用手指抓起來,丟出去,鰻會追著玩具跑,接到了就開心
  function setToy() { toyEl.textContent = TOYS[toyI].e; }
  function place() { toyEl.style.left = (T.x - 28) + 'px'; toyEl.style.top = (T.y - 56) + 'px'; }
  let hist = [];
  toyEl.onpointerdown = ev => { try { toyEl.setPointerCapture(ev.pointerId); } catch (x) { } T.held = true; T.live = false; hist = []; };
  toyEl.onpointermove = ev => {
    if (!T.held) return; const p = toStage(ev); T.x = Math.max(28, Math.min(996, p[0])); T.y = Math.max(60, Math.min(GROUND, p[1] + 28));
    hist.push([performance.now(), T.x, T.y]); if (hist.length > 5) hist.shift(); place();
  };
  toyEl.onpointerup = toyEl.onpointercancel = () => {
    if (!T.held) return; T.held = false;
    if (hist.length >= 2) { const a = hist[0], b = hist[hist.length - 1], dt = Math.max(16, b[0] - a[0]); T.vx = Math.max(-26, Math.min(26, (b[1] - a[1]) / dt * 16)); T.vy = Math.max(-26, Math.min(26, (b[2] - a[2]) / dt * 16)); }
    T.live = true; SND.pop();
  };
  function catchToy() {
    T.live = false; catches++; SND.ok(); add(e, 'mood', 4); add(e, 'energy', -2); add(e, 'hunger', -1); if (catches % 3 === 0 && loveGain < 10) { e.love++; loveGain++; }
    const w = rand(['接到了!好好玩!', '再丟一次!', '嘿嘿,我接到了!', '好好玩喔!']); toast(w, 1000); say(w, key);
    svg.style.animation = 'none'; void svg.getBoundingClientRect(); svg.style.animation = 'happy .45s ease-out'; jumpT = 14;
    heart(eelCx(), 150);
    T.x = Math.max(60, Math.min(960, eelCx() + (eelCx() > 512 ? -140 : 140))); T.y = GROUND; T.vx = T.vy = 0; place();
    if (e.energy < 8) { setTimeout(() => say('我有點累了,休息一下好嗎?', key), 1200); }
  }
  function loop() {
    if (stopped) return;
    if (!T.held) {
      T.vy += .6; T.x += T.vx; T.y += T.vy;
      if (T.y >= GROUND) { if (T.vy > 6) SND.pop(); T.y = GROUND; T.vy = Math.abs(T.vy) > 2.5 ? -T.vy * TOYS[toyI].b : 0; T.vx *= .93; if (Math.abs(T.vx) < .2) T.vx = 0; }
      if (T.x < 28) { T.x = 28; T.vx = Math.abs(T.vx) * .7; } if (T.x > 996) { T.x = 996; T.vx = -Math.abs(T.vx) * .7; }
      place();
    }
    // 鰻追玩具,沒事就慢慢走回中間
    const goal = T.live && !T.held ? T.x - 125 : T.held ? Math.max(-40, Math.min(780, T.x - 125)) * .5 + 190 : 380;
    const dx = goal - peX; if (Math.abs(dx) > 3) peX += Math.sign(dx) * Math.min(Math.abs(dx), T.live ? 7 : 3);
    peX = Math.max(-40, Math.min(780, peX)); pe.style.left = peX + 'px';
    pe.style.top = (110 - (jumpT > 0 ? Math.sin(jumpT / 14 * Math.PI) * 40 : 0)) + 'px'; if (jumpT > 0) jumpT--;
    if (T.live && !T.held && Math.abs(T.x - eelCx()) < 85 && T.y > 130 && T.y < 700) catchToy();
    raf = requestAnimationFrame(loop);
  }
  setToy(); place(); loop();
  [['🏀', 0], ['⚽', 1], ['🧸', 2]].forEach(([em, i], k) => put(sc, btn(em, 40 + k * 90, 690, () => { toyI = i; setToy(); T.x = 820; T.y = GROUND; T.vx = T.vy = 0; T.live = false; place(); }, '', 70)));
  put(sc, btn('🏠 回主畫面', 790, 690, () => { save(); home(); }, 'go'));
  say('摸摸我,或把玩具丟給我!', key);
  cleanup = () => { stopped = true; cancelAnimationFrame(raf); save(); };
}

/* ---------- 玩耍選單:摸摸與丟球、迷宮、接星星、馬戲團 ---------- */
function playMenu() {
  const sc = screen('bg-home', `<div class="title" style="top:16px">${zh('玩耍')}</div>`);
  const e = S.eels[S.active];
  [['🤗', '摸摸與丟球', '摸摸鰻、丟球給牠接', playTime], ['🌀', '迷宮', '拖著小鰻走到星星', () => playMini('maze')], ['⭐', '接星星', '接越多,得到的食材越多', () => playMini('stars')], ['🎪', '馬戲團', '騎獅子、走鋼索、跳大球', () => playMini('circus')], ['🧠', '知識問答', '考考去過的景點', quizPick]]
    .forEach(([em, n, d, fn], i) => {
      const c = document.createElement('div'); c.className = 'card';
      c.style.cssText = `left:${20 + i * 196}px;top:170px;width:184px;height:340px`;
      c.innerHTML = `<div class="em" style="margin-top:40px">${em}</div><div style="margin-top:16px;font-size:30px;font-weight:700">${zh(n)}</div><div style="margin:12px 8px 0;font-size:20px;line-height:1.7">${zh(d)}</div>`;
      c.onclick = () => { SND.pop(); say(n, 'guide'); fn(); }; sc.appendChild(c);
    });
  put(sc, btn('🏠 回主畫面', 390, 600, () => home(), 'go'));
  say('今天想玩什麼?', 'guide');
}
// 玩耍裡的小遊戲:玩完會讓鰻心情變好,還會得到一點食材
function playMini(g, loc) {
  const T = { maze: '迷宮', stars: '接星星', circus: '馬戲團', quiz: '知識問答' };
  RES.loc = null; RES.g = null; ZAP.until = 0; BONUS.n = 0;
  const sc = screen('bg-game', `<div class="title" style="top:16px;font-size:30px">${zh('玩耍·' + T[g] + (loc ? '·' + loc.n : ''))}</div><div id="play"></div>`);
  put(sc, btn('🏠', 14, 14, () => playMenu(), '', 70));
  let H; put(sc, btn('💡 提示', 780, 12, () => H && H.hint && H.hint(), 'go'));
  H = GAMES[g](sc.querySelector('#play'), () => { SND.ok(); setTimeout(() => miniReward(g), 900); }, loc || null);
  cleanup = () => H && H.stop && H.stop();
}
function miniReward(g) {
  const e = S.eels[S.active], pool = allLoot(), lack = pool.filter(k => !(S.inv[k] > 0)), n = g === 'stars' ? Math.max(1, BONUS.n) : 1, got = [];
  BONUS.n = 0;
  for (let i = 0; i < n; i++) { const it = rand(lack.length ? lack : pool); S.inv[it] = (S.inv[it] || 0) + 1; got.push(ico(it) + it); }
  add(e, 'mood', 15); add(e, 'energy', -5); e.love += 1; save();
  overlay('玩得好開心!', `<div class="row">${zh(e.name + '的心情變好了')} 😊</div>` + got.map(x => `<div class="row">${zh(x)}</div>`).join(''), () => playMenu(), '再玩一次');
  SND.ok(); say('玩得好開心!', S.active === 'a' ? 'eelA' : 'eelB');
}

/* ---------- 開心農場:把食材種下、定時澆水、收成更多 ---------- */
const FARM_INTERVAL = 3 * 60 * 1000;     // 每隔 3 分鐘(現實時間)要澆一次水
const FARM_STAGES = 3;                   // 澆 3 次水就長大
function farmInit() {
  if (S.farm) return false;
  S.farm = { plots: Array(6).fill(null) };
  S.inv['蔥'] = (S.inv['蔥'] || 0) + 2; save(); return true;   // 第一次來,送兩個可以種的食材
}
const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + pad2(s % 60); };
function farm() {
  const first = farmInit(), e = S.eels[S.active], key = S.active === 'a' ? 'eelA' : 'eelB';
  const sc = screen('bg-map', `<div class="title" style="top:14px;font-size:50px">${zh('開心農場')}</div>
    <div class="say" style="left:20px;top:92px;font-size:22px;padding:0 16px;width:830px;box-sizing:border-box">${zh('點空地種食材,每隔一段時間澆水,長大就能收成更多!')}</div>
    <div id="plots"></div>
    <div class="eelw wiggle" style="left:870px;top:260px;width:110px;height:160px;overflow:hidden">${eelSVG(S.active, e.outfit, 110)}</div>`);
  const box = sc.querySelector('#plots'), now = () => Date.now();
  const PX = [70, 320, 570], PY = [185, 415];
  function view(p, i) {
    const x = PX[i % 3], y = PY[Math.floor(i / 3)];
    let top = '🪴', label = zh('種東西'), sub = '', glow = '';
    if (p) {
      const wait = FARM_INTERVAL - (now() - p.last), thirsty = p.w < FARM_STAGES && wait <= 0;
      if (p.w >= FARM_STAGES) { top = ico(p.k); label = zh(p.k); sub = '🎉 ' + zh('點我收成'); glow = 'box-shadow:0 0 0 6px #ffe27a,0 0 24px #ffd54f;'; }
      else { top = ['🌰', '🌱', '🌿'][p.w]; label = zh(p.k); sub = thirsty ? '💧 ' + zh('點我澆水') : '⏳ ' + mmss(wait); }
      if (thirsty) glow = 'box-shadow:0 0 0 6px #7fd0f0;';
    }
    return `<div class="plot" data-i="${i}" style="position:absolute;left:${x}px;top:${y}px;width:220px;height:210px;cursor:pointer;text-align:center">
      <div style="position:absolute;left:0;top:70px;width:220px;height:130px;border-radius:50%;background:#a8743c;border:6px solid #8a5a2a;box-sizing:border-box;${glow}"></div>
      <div style="position:absolute;left:0;top:20px;width:220px;font-size:76px;line-height:1.2">${top}</div>
      <div style="position:absolute;left:0;top:146px;width:220px;font-size:22px;color:#fff;text-shadow:0 2px 0 #5a3a18">${label}</div>
      <div style="position:absolute;left:0;top:176px;width:220px;font-size:20px;color:#fff;text-shadow:0 2px 0 #5a3a18">${sub}</div></div>`;
  }
  function render() { box.innerHTML = S.farm.plots.map(view).join(''); }
  function seedPicker(i) {
    const items = Object.keys(S.inv).filter(k => S.inv[k] > 0);
    const o = overlay('種什麼?', items.length ? items.map(k => `<div class="row"><span style="font-size:40px">${ico(k)}</span>${zh(k)} x${S.inv[k]}<button class="btn" data-k="${k}">${zh('種')}</button></div>`).join('') : `<div>${zh('還沒有食材,出門冒險就會得到!')}</div>`);
    o.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      const k = b.dataset.k; if (!(S.inv[k] > 0) || S.farm.plots[i]) return;
      S.inv[k]--; S.farm.plots[i] = { k, w: 0, last: now() - FARM_INTERVAL, t: now() }; save(); SND.pop(); o.remove(); render();
      toast('種下' + k + '了!先澆水吧'); say('種下' + k + '了,先澆水吧');
    });
  }
  box.onclick = ev => {
    const el = ev.target.closest('.plot'); if (!el) return; const i = +el.dataset.i, p = S.farm.plots[i];
    if (!p) { seedPicker(i); return; }
    if (p.w >= FARM_STAGES) {
      const n = 3 + (Math.random() < .25 ? 1 : 0);
      S.inv[p.k] = (S.inv[p.k] || 0) + n; S.farm.plots[i] = null; add(e, 'mood', 3); save(); SND.ok(); render();
      toast(`收成了!得到 ${n} 個${p.k}`, 2200); say(`收成了,得到${n}個${p.k}`, key); return;
    }
    const wait = FARM_INTERVAL - (now() - p.last);
    if (wait > 0) { SND.soft(); toast('還不渴,' + mmss(wait) + ' 後再來澆水'); return; }
    p.w++; p.last = now(); save(); SND.pop(); tone(900, .1, 'sine', .08); render();
    if (p.w >= FARM_STAGES) { SND.ok(); toast(p.k + '長大了,可以收成!', 2000); say(p.k + '長大了,可以收成了', key); } else { toast('咕嚕咕嚕~澆好水了'); say('澆好水了,要慢慢長大喔', key); }
  };
  put(sc, btn('🏠 回家', 840, 12, () => home(), 'go'));
  render();
  const iv = setInterval(render, 1000);
  cleanup = () => clearInterval(iv);
  say(first ? '歡迎來到開心農場!送你兩個蔥,種下去試試看吧' : '歡迎來到開心農場!', key);
}
