'use strict';
/* ===== 生活系統:現實日期時間、每日禮物、玩耍互動、開心農場 ===== */

/* ---------- 現實日期與時間 ---------- */
const WEEK = ['日', '一', '二', '三', '四', '五', '六'];
const pad2 = n => String(n).padStart(2, '0');
const dateKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
function periodName(h) { return h < 5 ? '深夜' : h < 9 ? '早上' : h < 12 ? '上午' : h < 13 ? '中午' : h < 18 ? '下午' : '晚上'; }
function clockHTML() {
  const d = new Date(), h12 = d.getHours() % 12 || 12;
  return `${d.getFullYear()}/${pad2(d.getMonth() + 1)}/${pad2(d.getDate())} 🕒 ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;      // 主畫面極簡:只有日期和圖示時鐘,不寫星期
}
const HOLIDAYS = [[2, 14, '情人節快樂!'], [10, 31, '萬聖節快樂!'], [12, 25, '聖誕節快樂!'], [12, 31, '跨年快樂!']];
function specialToday() {
  const d = new Date(), m = d.getMonth() + 1, day = d.getDate(), out = [];
  if (S && S.settings && S.settings.bm === m && S.settings.bd === day) out.push({ t: S.name + ',生日快樂!', birthday: true });
  HOLIDAYS.forEach(([hm, hd, t]) => { if (hm === m && hd === day) out.push({ t }); });
  if (typeof festivalsToday === 'function') festivalsToday(d).forEach(x => out.push({ t: festText(x.f, x.day).greet, fest: x }));   // 放假的節慶(見 festival.js)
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
/** 每日禮物結算:連續天數、食材、衣服、節慶收藏、零用錢。
 * @returns {?{sp: object[], fes: object[], streak: number, extra: string, got: string[]}} 今天領過了回傳 null */
function dailySettle() {
  const key = gDay(); if (S.daily && S.daily.date === key) return null;      // 用時間保護後的日期(時鐘往回調不會再拿一次)
  const y = numDay(dayNum(key) - 1);
  const streak = S.daily && S.daily.date === y ? S.daily.streak + 1 : 1;
  S.daily = { date: key, streak };
  const pool = allLoot(), lack = pool.filter(k => !(S.inv[k] > 0)), got = [];
  for (let i = 0; i < 2; i++) { const it = rand(lack.length ? lack : pool); invAdd(it); got.push(ico(it) + it); }
  const sp = specialToday(); let extra = '';
  const fes = sp.filter(x => x.fest).map(x => x.fest); fes.forEach(x => festRecord(x.f, x.day));   // 放假的節慶:記進收藏
  const ou = OUTFIT_NAMES.filter(x => !S.outfits.includes(x));
  if (ou.length && (fes.length || Math.random() < .35)) { const x = rand(ou); S.outfits.push(x); got.push('👕新衣服:' + x); }
  if (streak % 7 === 0) { earn(20, 'twd', '連續來玩'); got.push('💰零用錢 20 元'); extra = '連續來玩 ' + streak + ' 天,好棒!'; }
  if (sp.length) { earn(10, 'twd', '特別的日子'); got.push('💰零用錢 10 元'); }
  save();
  return { sp, fes, streak, extra, got };
}
function dailyCheck() {
  const gift = dailySettle(); if (!gift) return;
  const { sp, fes, streak, extra, got } = gift;
  const d = new Date();
  const body = `<div class="row" style="background:#fff7d6">${zh('今天是' + (d.getMonth() + 1) + '月' + d.getDate() + '日 星期' + WEEK[d.getDay()])}</div>` +
    sp.filter(x => !x.fest).map(x => `<div class="row" style="background:#ffe0ec">🎉 ${zh(x.t)}</div>`).join('') +
    `<div class="row">${zh('連續來玩第 ' + streak + ' 天')} ${extra ? '⭐ ' + zh(extra) : ''}</div>` + got.map(g => `<div class="row">${zh(g)}</div>`).join('');
  const showGift = () => {
    overlay('今天的禮物', body, null, '收下禮物');
    SND.ok(); say(sp.length && !fes.length ? sp[0].t : '早安,這是今天的禮物!', S.active === 'a' ? 'eelA' : 'eelB');
  };
  if (fes.length) showFestivalChain(fes, showGift); else showGift();   // 節慶當天,先看節慶的介紹,再收禮物
}

/* ---------- 玩耍:摸摸鰻、丟球、丟玩具 ---------- */
function playTime() {
  const e = S.eels[S.active], key = S.active === 'a' ? 'eelA' : 'eelB';
  if (e.energy < 8) { SND.bad(); toast('體力不夠,先休息一下吧'); return; }
  const GROUND = 640, TOYS = [{ e: '🏀', b: .8 }, { e: '⚽', b: .85 }, { e: '🧸', b: .25 }];
  const sc = screen('bg-home', `<div class="say" style="left:230px;top:14px;width:560px;text-align:center;font-size:28px">${zh('摸摸我,或把玩具丟給我!')}</div>
    <div id="pe" style="position:absolute;left:380px;top:110px;width:250px;height:420px">
      <div class="mound" style="left:-50px;top:270px"><svg width="350" height="150" viewBox="0 0 350 150"><ellipse cx="175" cy="118" rx="168" ry="44" fill="rgba(90,70,30,.15)"/><ellipse cx="175" cy="108" rx="160" ry="48" fill="#f6dfaa" stroke="#4a3826" stroke-width="3"/><ellipse cx="175" cy="96" rx="120" ry="30" fill="#fbe9bd"/></svg></div>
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
    const h = document.createElement('div'); h.className = 'heart'; h.innerHTML = fxHTML(rand(['💗', '💖', '💕', '✨']));
    h.style.left = (x - 17) + 'px'; h.style.top = (y - 30) + 'px'; sc.appendChild(h); setTimeout(() => h.remove(), 1200);
  }
  pel.onpointerdown = ev => { try { pel.setPointerCapture(ev.pointerId); } catch (x) { } petting = true; lastP = toStage(ev); SND.pop(); };
  pel.onpointermove = ev => {
    if (!petting) return; const p = toStage(ev), d = Math.hypot(p[0] - lastP[0], p[1] - lastP[1]); lastP = p; acc += d;
    if (acc >= 90) {
      acc = 0; hearts++; heart(p[0], p[1]); add(e, 'mood', 1.2);
      svg.style.animation = 'none'; void svg.getBoundingClientRect(); svg.style.animation = 'happy .45s ease-out'; eelMood(pel, 'happy', 1800);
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
    svg.style.animation = 'none'; void svg.getBoundingClientRect(); svg.style.animation = 'happy .45s ease-out'; eelMood(pel, 'happy', 1800); jumpT = 14;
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

/* ---------- 玩耍選單:摸摸與丟球、迷宮、接星星 ---------- */
function playMenu() {
  const sc = screen('bg-home', `<div class="title" style="top:16px">${zh('玩耍')}</div>`);
  const e = S.eels[S.active];
  [['🤗', '摸摸與丟球', '摸摸鰻、丟球給牠接', playTime], ['🐾', GAME_NAMES.maze, '帶動物走回自己的家', () => playMini('maze')], ['🐢', GAME_NAMES.stars, '幫海龜找食物,吃越多,得到的食材越多', () => playMini('stars')], ['🧠', '知識問答', '考考去過的景點', quizPick]]
    .forEach(([em, n, d, fn], i) => {
      const c = document.createElement('div'); c.className = 'card';
      c.style.cssText = `left:${20 + i * 250}px;top:170px;width:234px;height:340px`;
      c.innerHTML = `<div class="em" style="margin-top:40px">${em}</div><div style="margin-top:16px;font-size:30px;font-weight:700">${zh(n)}</div><div style="margin:12px 8px 0;font-size:20px;line-height:1.7">${zh(d)}</div>`;
      c.onclick = () => { SND.pop(); say(n, 'guide'); fn(); }; sc.appendChild(c);
    });
  put(sc, btn('🏠 回主畫面', 390, 600, () => home(), 'go'));
  say('今天想玩什麼?', 'guide');
}
// 玩耍裡的小遊戲:玩完會讓鰻心情變好,還會得到一點食材
function playMini(g, loc) {
  const T = { maze: GAME_NAMES.maze, stars: GAME_NAMES.stars, quiz: '知識問答' };
  RES.loc = null; RES.g = null; ZAP.until = 0; BONUS.n = 0; ADV.mg = true; ADV.g = g; perfStart();   // 玩耍也不帶夥伴
  const sc = screen('bg-game', `<div class="title" style="top:16px;white-space:nowrap;font-size:30px">${zh('玩耍·' + T[g] + (loc ? '·' + loc.n : ''))}</div><div id="play"></div>`);
  put(sc, btn('🏠', 14, 14, () => playMenu(), '', 70));
  let H; const hb = put(sc, btn('💡 提示', 0, 12, () => { if (H && H.hint && !FRZ.on) explainRun(() => H.hint()); }, 'go')); hb.style.left = 'auto'; hb.style.right = '14px';
  midTitle(sc.querySelector('.title'));   // 正中央,左右讓出 🏠 和 💡
  explainRun(() => { H = GAMES[g](sc.querySelector('#play'), () => { SND.ok(); setTimeout(() => miniReward(g), 900); }, loc || null, advSpecs(g, 1).map(s => Object.assign({}, s, { T: 0 }))); });   // 玩耍的接星星:時間自己選;開場說明念完才開始
  cleanup = () => H && H.stop && H.stop();
}
function miniReward(g) {
  const e = S.eels[S.active], pool = allLoot(), lack = pool.filter(k => !(S.inv[k] > 0)), n = g === 'stars' ? Math.max(1, BONUS.n) : 1, got = [];
  BONUS.n = 0;
  for (let i = 0; i < n; i++) { const it = rand(lack.length ? lack : pool); invAdd(it); got.push(ico(it) + it); }
  add(e, 'mood', 15); add(e, 'energy', -5); e.love += 1; save();
  overlay('玩得好開心!', `<div class="row">${zh(e.name + '的心情變好了')} 😊</div>` + got.map(x => `<div class="row">${zh(x)}</div>`).join(''), () => playMenu(), '再玩一次');
  SND.ok(); say('玩得好開心!', S.active === 'a' ? 'eelA' : 'eelB');
}


/* ---------- 小遊戲頁:每種小遊戲一個頁籤;第一次從第 1 關開始,過關自動跳下一關,離開後回來接著玩,可以點數字回頭重玩 ---------- */
const MG_TABS = [];      // 遊戲廳的頁籤,內容由 emini.js 依 GAME_NAMES 填入(新遊戲在各自的檔案加進來)
const MG_N = 30, mgLoc = (g, n) => LOCS[(n - 1 + Math.max(0, GAME_ORDER.indexOf(g)) * 9) % LOCS.length];      // 每一關的景點照 GAME_ORDER 的位置算,頁籤增減時背景不會換
const mgTab = g => MG_TABS.find(t => t[0] === g) || [g, GAME_EMOJI[g] || '🎮', GAME_NAMES[g] || g];      // 不在頁籤裡的遊戲(守護家園·困難)用 emini.js 的名字、圖示
const mgState = () => { if (!S.mg || typeof S.mg.next !== 'object') S.mg = { tab: MG_TABS[0][0], next: {} }; S.mg.best = S.mg.best || {}; if (!MG_TABS.some(t => t[0] === S.mg.tab)) S.mg.tab = MG_TABS[0][0]; return S.mg; };      // 上次停在已經拿掉的頁籤,就回到第一個還在的
const mgN = g => MGL[g] ? MGL[g].length : MG_N;      // 每個小遊戲的關卡數(levels.js)
const mgSpec = (g, n) => (MGL[g] || [])[n - 1] || {};
const mgNext = g => Math.min(mgN(g) + 1, mgState().next[g] || 1);   // 舊存檔的進度超過關卡數 = 全部破關(存檔裡的數字不改)
const mgGate = (g, n) => MG_GATE[g] ? MG_GATE[g](n) : true;      // true 或鎖住的原因
const mgNewOpen = (g, n) => MG_NEW[g] && n >= MG_NEW[g] && (n === MG_NEW[g] || !!mgBest(g, n - 1));      // 試玩新章:第一關直接開,後面照順序
// 關卡表的每一頁 [{ a 第一關, b 最後一關, c 章 }]
const mgPages = g => { const N = mgN(g), P = []; for (let a = 1, i = 0; a <= N; i++) { const c = (MG_CH[g] || [])[i], b = Math.min(N, a + (c ? c.k || MG_CHN : MG_PAGE) - 1); P.push({ a, b, c }); a = b + 1; } return P; };
const mgBest = (g, n) => (mgState().best[g] || {})[n] || null;
// 遊戲圖示:img/games 有 B 風格圖的用圖;還沒有圖的新遊戲用 GAME_EMOJI(emini.js)
const GAME_SVG = new Set('all,bridge,bubble,calc,colorzzle,cooking,diff,ferry,foodchain,lights,maze,memory,parking,photo,quiz,run,simon,slide,sokoban,stars,veg'.split(','));
const gameIcon = (k, h) => GAME_SVG.has(k) ? `<img src="img/games/${k}.svg" alt="" draggable="false" style="height:${h}px;vertical-align:middle">` : `<span style="font-size:${Math.round(h * .8)}px;line-height:${h}px;vertical-align:middle">${mgTab(k)[1]}</span>`;
function miniGames() { mgHall(); }
// 遊戲廳:一欄、每頁 4 個遊戲(一列一個,圖示 + 名字 + 進度),下面「上一頁/下一頁」;點一列進到那個遊戲的關卡表;上次玩的那一列發亮,一進來就翻到那一頁
const HALL_PER = 4;
function mgHall(page) {
  const st = mgState(), pages = Math.ceil(MG_TABS.length / HALL_PER);
  const pg = Math.max(0, Math.min(pages - 1, page != null ? page : st.hp != null ? st.hp : Math.floor(Math.max(0, MG_TABS.findIndex(t => t[0] === st.tab)) / HALL_PER))); st.hp = pg;
  const sc = screen('bg-home', `<div class="title" style="top:14px">${zh('遊戲廳')}</div><div id="mgh" style="position:absolute;left:102px;top:116px;width:820px;display:flex;flex-direction:column;gap:10px"></div>`);
  MG_TABS.slice(pg * HALL_PER, (pg + 1) * HALL_PER).forEach(([k, em, nm]) => {
    const N = mgN(k), done = Math.min(N, (st.next[k] || 1) - 1), last = k === st.tab, all = done >= N;
    const c = document.createElement('div'); c.className = 'mgrow' + (last ? ' last' : '');
    c.setAttribute('role', 'button'); c.tabIndex = 0;
    c.innerHTML = `<span class="mgi">${GAME_SVG.has(k) ? `<img src="img/games/${k}.svg" alt="" draggable="false">` : `<span style="font-size:56px;line-height:72px">${em}</span>`}</span><div class="mgn">${zh(nm)}</div>` +
      `<div class="mgs">${all ? '✓ ' + zh('全部通過') : done + ' / ' + N + ' ' + zh('關')}</div><div class="mgp"><i style="width:${Math.round(done / N * 100)}%"></i></div>`;
    c.onclick = () => { SND.pop(); say(nm, 'guide'); mgList(k); };
    c.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.click(); } };
    sc.querySelector('#mgh').appendChild(c);
  });
  backBtn(sc, () => home());
  if (pg > 0) put(sc, btn('◀ 上一頁', 102, 636, () => mgHall(pg - 1), ''));
  put(sc, Object.assign(document.createElement('div'), { className: 'say', innerHTML: pg + 1 + ' / ' + pages, style: 'left:462px;top:640px;font-size:24px;padding:0 20px' }));
  if (pg < pages - 1) put(sc, btn('下一頁 ▶', 0, 636, () => mgHall(pg + 1), 'go')).style.cssText += ';left:auto;right:102px';
  say('想玩哪一個小遊戲?', 'guide');
}
const mgJoin = g => { const st = mgState(); while (MG_NEW[g] && st.next[g] >= MG_NEW[g] && mgBest(g, st.next[g])) st.next[g]++; };      // 前面補完了:新章已經過的關接上進度
/** 小遊戲頁的過關結算:評級 → 最高紀錄 → 食材、經驗、零用錢。
 * @returns {{J: object, R: object, its: string[], x: {got: number, ups: number[]}, cash: number}} */
function mgSettle(g, n, res) {
  const st = mgState(), nx0 = st.next[g] || 1;
  if (!(MG_NEW[g] && n >= MG_NEW[g] && n > nx0)) st.next[g] = Math.max(nx0, n + 1);      // 先玩試玩新章:前面沒玩過的關不能算成過關
  // 共用結算外框(小遊戲頁):評級 → 最高紀錄 → 獎勵;沒有夥伴技能、沒有稀有事件
  const J = Object.assign(judgeStars(g, res), { g }), R = recordStars(st.best[g] = st.best[g] || {}, n, J);
  const e = S.eels[S.active], pool = allLoot(), lack = pool.filter(k => !(S.inv[k] > 0)), its = [];
  for (let i = 0; i < J.s; i++) { const it = rand(lack.length ? lack : pool); its.push(it); invAdd(it); }      // 星越多食材越多
  // 第一次拿到的每一顆星:經驗 + 零用錢(小遊戲頁的關卡用台幣)
  const k = R.newStars.length, x = k ? gainXP(k * XP_VAL.star, 'star') : { got: 0, ups: [] }, cash = k ? earn(k * 5, 'twd', '小遊戲星星') : 0;
  mgJoin(g);
  add(e, 'mood', 5); save();
  return { J, R, its, x, cash };
}
function mgPlay(g, n) {
  const loc = mgLoc(g, n), T = mgTab(g), st = mgState(); if (MG_TABS.includes(T)) st.tab = g; BONUS.n = 0; ADV.mg = true;   // 小遊戲頁不帶同行夥伴
  playGame(loc, g, res => {
    clearResume();
    const { J, R, its, x, cash } = mgSettle(g, n, res);
    mgCard(g, n, J, R, its, x, cash);      // 獎勵上面已經入帳,直接出唯一一張結算卡
    SND.ok(); setTimeout(() => SND.ok(), 400);
  }, { key: 'mg' + g + n, title: `${T[2]}·第${n}關`, back: () => home(), extra: ['📋 關卡', () => mgList(g)], L: [mgSpec(g, n)] });
}
// 過關結算卡(唯一一張,一頁看完不捲動):上 本次星等 + 最高紀錄 / 中 本關獲得獎勵(沒滿 3 顆星多一行差在哪)/ 下 再玩一次・回到關卡列表・下一關
function mgCard(g, n, J, R, its, x, cash) {
  const last = n >= mgN(g), best = Math.max(J.s, R.old ? R.old.s || 0 : 0), miss = starMissTxt(g, J), up = x.ups[x.ups.length - 1];
  const big = [1, 2, 3].map(i => `<span class="${i <= J.s ? 'son' : 'soff'}" style="animation-delay:${.15 + i * .2}s">⭐</span>`).join('');
  const got = its.map(it => `<span>${ico(it)} ${zh(it)}</span>`).join('') + (cash ? `<span>💰 ${zh(money(cash))}</span>` : '') + (x.got ? `<span>✨ ${zh('經驗 +' + x.got)}</span>` : '');
  const note = (t, bg) => `<div class="row" style="font-size:20px;background:${bg};justify-content:center">${zh(t)}</div>`;
  const o = overlay('第 ' + n + ' 關過關!🎉', `
    <div class="mgtop"><div class="mgbig">${big}</div><div class="mgbest">${zh('最高紀錄')}<br><span style="font-size:26px">${starTxt(best)}</span>${R.best && R.old ? '<br>' + zh('🎉 新紀錄!') : ''}</div></div>
    ${miss ? note('💡 ' + miss, '#fff7d6') : ''}
    <div class="row mgrw"><b>${zh('本關獲得獎勵')}</b><div class="mgis">${got}</div></div>
    ${up ? note('🎊 升到 ' + up + ' 級了!' + (lvUnlockText(up)[2] || '得到 1 點技能點數'), '#fff0b3') : R.newStars.length && !x.got && xpLeft() === 0 ? note('🌙 今天的經驗滿了,明天再來長大吧', '#fff7d6') : ''}
    ${last ? note('🏆 全部關卡都通過了!', '#fff0b3') : ''}`,
    () => mgList(g), '📋 回到關卡列表');
  o.classList.add('mgc');
  const cf = document.createElement('div'); cf.style.cssText = 'position:absolute;inset:0;overflow:hidden;pointer-events:none'; o.prepend(cf); confetti(cf, 40);
  const pf = o.querySelector('.pf'), go = (f) => () => { o.remove(); f(); };
  pf.prepend(btn('🔄 再玩一次', 0, 0, go(() => mgPlay(g, n)), ''));
  if (!last && mgGate(g, n + 1) === true) pf.append(btn('▶ 下一關', 0, 0, go(() => mgPlay(g, n + 1)), 'go'));
  // 三個按鈕排同一排:加了注音放不下就把字縮小,不折行、不切字
  requestAnimationFrame(() => {
    const pb = o.querySelector('.pb'); if (pb.scrollHeight > pb.clientHeight + 2) o.classList.add('tight');      // 內容太多:縮小一號,絕不捲動
    for (let f = 23; f > 15 && pf.scrollWidth > pf.clientWidth; f--) pf.querySelectorAll('.btn').forEach(b => { b.style.fontSize = f - 1 + 'px'; b.style.padding = '4px 10px'; }); });
  say(last ? '全部通過了!' : '第' + n + '關過關,拿到' + J.s + '顆星');
}
// 關卡選擇:上面是小遊戲頁籤;中間一張資料夾大卡片,每頁 20 關(4 排 × 5 欄),頁籤上排寫關卡範圍、下排寫這一頁的星星收集;一進來就翻到目前進度那一頁
const MG_PAGE = 20;
const mgStars = (g, n) => { const b = mgBest(g, n); return b ? (typeof b === 'number' ? b : b.s || 0) : 0; };
function mgList(g, page) {
  const st = mgState(), T = mgTab(g); if (MG_TABS.includes(T)) st.tab = g; const N = mgN(g), CH = MG_CH[g], PG = mgPages(g), any = MG_FREE.has(g);
  const todo = any ? Array.from({ length: N }, (_, i) => i + 1).find(n => mgGate(g, n) === true && !mgStars(g, n)) || N + 1 : 0, nx = any ? todo : mgNext(g), cur = Math.min(nx, N);      // any:下一關 = 開著、還沒過的第一關
  const pages = PG.length, pg = Math.min(pages - 1, page != null ? page : any && nx > N ? 0 : PG.findIndex(p => cur <= p.b));
  const sc = screen('bg-home', `<div class="title" style="top:96px;left:20px;right:20px;white-space:nowrap;font-size:34px">${gameIcon(g, 40)} ${zh(T[2])} · ${zh(CH ? '第 ' + (pg + 1) + ' 章 ' + CH[pg].n : N + ' 關')}</div><div id="mgt" style="position:absolute;left:20px;top:10px;width:770px;display:grid;grid-template-columns:repeat(10,1fr);gap:6px"></div>
    <div class="mgf"><div class="mgft"></div><div class="mgfb"><div id="mgl"></div></div></div>`);
  fitTitle(sc.querySelector('.title'));
  const ft = sc.querySelector('.mgft');
  for (let p = 0; p < pages; p++) {      // 資料夾頁籤:1~20 / ⭐ 6/60(有分章的寫第幾章,章名在標題)
    const { a, b } = PG[p]; let got = 0;
    for (let n = a; n <= b; n++) got += mgStars(g, n);
    const t = document.createElement('div'); t.className = 'mgtab' + (p === pg ? ' on' : '');
    t.innerHTML = `${CH ? CH[p].em + ' ' + (p + 1) : a + '~' + b}<small>⭐ ${got}/${(b - a + 1) * 3}</small>`;
    t.onclick = () => { if (p === pg) return; SND.pop(); mgList(g, p); };
    ft.appendChild(t);
  }
  MG_TABS.forEach(([k, em, nm]) => {      // 頁籤只放圖示(10 欄 × 2 排),選中的那一個發亮;下方標題寫名字
    const t = document.createElement('div'), done = Math.min(mgN(k), (st.next[k] || 1) - 1);
    t.style.cssText = `height:38px;border-radius:12px;text-align:center;font-size:24px;line-height:38px;cursor:pointer;border:3px solid ${k === g ? '#ff9800' : '#bbb'};background:${k === g ? '#ffe27a' : '#f4f0e4'}`;
    t.innerHTML = gameIcon(k, 28) + (done ? `<span style="font-size:13px;color:#2e7d32"> ${done}</span>` : ''); t.title = nm;
    t.onclick = () => { SND.pop(); say(nm, 'guide'); mgList(k); }; sc.querySelector('#mgt').appendChild(t);
  });
  const box = sc.querySelector('#mgl');
  const big = CH && PG[pg].b - PG[pg].a < 6;
  if (big) box.style.cssText = 'grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(2,204px)';      // 一章 6 關:3 欄 × 2 排
  for (let n = PG[pg].a; n <= PG[pg].b; n++) {
    const c = document.createElement('div'), gm = mgGate(g, n), ok = !!mgBest(g, n) || (!any && n < nx), now = n === cur && nx <= N && gm === true, lock = (!any && n > nx && !mgNewOpen(g, n)) || gm !== true;
    c.className = 'mgcell' + (now ? ' now' : ok ? ' ok' : '') + (lock ? ' lock' : '');
    if (big) c.style.paddingTop = '52px';
    const s = ok && mgStars(g, n);      // 過關的格子顯示最高星數(舊存檔沒有星數就打勾)
    c.innerHTML = `<div style="font-size:40px;line-height:1.1">${n}</div><div style="font-size:${now ? 34 : 22}px">${s ? sbadge(s) : ok ? '✓' : lock ? uiImg('lock', 'bi') : gameIcon(g, 34)}</div>`;
    if (!lock) c.onclick = () => { SND.pop(); mgPlay(g, n); };
    else if (gm !== true) c.onclick = () => { SND.pop(); toast(gm, 4200); say(gm); };      // 被關卡鎖住:說還差什麼
    box.appendChild(c);
  }
  backBtn(sc, () => (GAME_OUT[g] || mgHall)());
  if (MG_EXTRA[g]) MG_EXTRA[g](sc);
  say(T[2] + ',點數字就能玩那一關,黃色是下一關', 'guide');
}
