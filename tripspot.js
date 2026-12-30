'use strict';
/* ===== 去旅行:景點招牌玩法 =====
   別的地方沒有的玩法,出現在「走走看看」(tripdir.js)。先做 5 個:猴硐、野柳、七股、武陵、奈良。
   SIG[景點] = { t 標題, e 圖示, d 一句話, f 玩完會認識的朋友, run(景點, 做完) }。沒有輸贏:選錯只是再試一次。
   知識依據(2026-12-25 查證,看的是搜尋摘要):
     猴硐 https://udn.com/news/story/7470/9337378(友善貓咪守則:不追趕、不餵食、不大聲)
     武陵 https://www.taiwannews.com.tw/zh/news/4295869 https://news.pts.org.tw/article/355140(水溫不超過 17 度、攔砂壩阻隔魚群,後來拆壩)
     七股 https://news.pts.org.tw/article/410509 https://today.line.me/tw/v3/article/6wje2w(白天休息、傍晚開始找東西吃)
     奈良 https://www.pref.nara.jp/secure/7789/鹿_啓発チラシ.pdf https://www.pref.nara.jp/secure/313966/chinese_tadasiisessikata.pdf(春天母鹿、秋天公鹿要離遠;垃圾會害死鹿)
     野柳的文字和環顧四周(pano.js)共用。 */
const SIG = {
  houtong: { t: '貓咪點名', e: '📋', d: '看花色,認出每一隻貓', run: sigCats },
  yehliu: { t: '奇岩想像', e: '🪨', d: '這塊石頭像什麼?你說了算', f: 'hermit', run: sigRocks },
  qigu: { t: '賞鳥望遠鏡', e: '🔭', d: '數數看有幾隻黑面琵鷺', f: 'spoonbill', run: sigScope },
  wuling: { t: '櫻花鉤吻鮭往上游', e: '🐟', d: '帶牠游到生蛋的地方', f: 'salmon', run: sigSalmon },
  nara: { t: '和[ㄏㄢˋ]鹿打招呼', e: '🦌', d: '學會看懂鹿在說什麼', f: 'jpDeer', run: sigDeer }
};
/** 做完招牌玩法:兩樣食材、第一次有經驗;再認識這裡的主角;已經認識,或是傳說的朋友還沒拿到 3 顆星,就拿明信片 */
function sigGift(loc, next) {
  const a = [pickLoot(loc, {}), pickLoot(loc, {})]; a.forEach(it => invAdd(it)); xpOnce('sig:' + loc.id, XP_VAL.advFirst, 'adv'); save(); SND.ok(); toast('拿到了:' + [...new Set(a)].join('、'), 2000);
  const f = SIG[loc.id].f, nw = f && !S.friends.includes(f), card = () => giveCard(loc, next);
  setTimeout(() => { if (nw && !dirShy(loc, f)) befriend(loc, f, () => { dirDid(loc, 'meet'); next(); }); else if (nw) dialog([narr(FRIENDS[f].n + '是傳說中的朋友。在這裡的小遊戲拿到 3 顆星,牠就可能來找你。')], card); else card(); }, 1300);
}

/* ---------- 猴硐:貓咪點名 ---------- */
const CAT_LOOK = {
  cat: '灰色的背,胸口和腳是白色', catOrange: '橘色的毛,一條一條的花紋', catCalico: '白色、橘色、黑色,三種顏色都有', catBlack: '從頭到腳都黑黑的', catWhite: '全身白白的',
  catTabby: '咖啡色的條紋,像小老虎', catTortie: '黑色和橘色混在一起,找不到白色', catCow: '黑色和白色一塊一塊,像乳牛'
};
function sigCats(loc, ok) {
  const D = dirScene(loc, SIG.houtong.t), P = [[20, 250], [180, 90], [270, 330], [400, 130], [500, 350], [620, 110], [720, 330], [800, 160]], ks = shuffle(Object.keys(CAT_LOOK).filter(k => loc.friends.includes(k))), todo = shuffle(ks.slice()).slice(0, 5), got = []; let cur;
  const bd = D.add('', 180, 8, 'clip'), ask = () => { cur = todo[got.length]; bd.innerHTML = zh('📋 ' + (got.length + 1) + ' / ' + todo.length + ' ' + CAT_LOOK[cur]); D.tell('找找看,哪一隻是:' + CAT_LOOK[cur] + '?'); };
  ks.forEach((k, i) => { const e = D.add(dirPic(k, 150), P[i][0], P[i][1], 'tap'); e.dataset.f = k; e.onclick = () => {
    if (D.done || got.includes(k)) return; if (k !== cur) { SND.soft(); return D.tell('喵?我是' + FRIENDS[k].n + ',' + CAT_LOOK[k] + '。'); }
    got.push(k); SND.ok(); e.classList.add('ok'); e.insertAdjacentHTML('beforeend', `<span class="nm">${zh(FRIENDS[k].n)}</span>`);
    if (got.length < todo.length) return D.at(ask, 700); D.done = 1; bd.innerHTML = zh('📋 全部到齊了!');
    D.at(() => dialog([narr('大家都到了!看貓的時候小聲說話,不要追,也不要餵。這裡有人會照顧牠們。')], () => { const nw = got.filter(f => !S.friends.includes(f)); nw.length ? newFriends(loc, nw, ok) : ok(); }), 900);
  }; }); ask();
}

/* ---------- 野柳:奇岩想像(圖從 360 全景裡裁出來) ---------- */
// 奇岩:[三個想像, 名字, 取景(左右角、上下角、全景放大到幾像素寬)];重算全景後要重看取景
const ROCK_ASK = {
  queen: [['戴著頭飾的女王', '一朵大香菇', '一支冰淇淋'], '女王頭', [24, -3, 3000]], candle: [['一支蠟燭', '一個杯子蛋糕', '一座小火山'], '燭台石', [24.5, -11, 4200]],
  ginger: [['一塊老薑', '一隻趴著的恐龍', '一塊餅乾'], '薑石', [109.7, -14, 3600]], tofu: [['切好的豆腐', '一排書包', '一塊一塊的巧克力'], '豆腐岩', [91, -8, 4200]]
};
function sigRocks(loc, ok) {
  const D = dirScene(loc, SIG.yehliu.t, 0), Q = shuffle(Object.keys(ROCK_ASK)).slice(0, 3), P = PANO.yehliu; let i = 0;
  const step = () => {
    const id = Q[i], h = P.hot.find(x => x.id === id), [yaw, pit, W] = ROCK_ASK[id][2], w = 460, hh = 250; D.box.querySelectorAll('.dit,.dopt,.btn').forEach(x => x.remove());
    D.add(`<div class="rock" style="width:${w}px;height:${hh}px;background-image:url(${P.pics(h.s)});background-size:${W}px ${W / 2}px;background-position:${Math.round(w / 2 - (yaw / 360 + .5) * W)}px ${Math.round(hh / 2 - (.5 - pit / 180) * W / 2)}px"></div>`, 250, 12); D.tell('第 ' + (i + 1) + ' 塊石頭。你覺得它像什麼?想什麼都可以。');
    dirOpts(D, shuffle(ROCK_ASK[id][0]).map((t, j) => [j, zh(t)]), (k, b) => {
      const t = b.textContent; b.parentNode.remove(); SND.ok(); const e = D.add(`<div class="rkd"><b>${zh('大家叫它「' + ROCK_ASK[id][1] + '」')}</b><br>${zh(h.d)}</div>`, 50, 272).firstChild; for (let s = 25; e.style.fontSize = s + 'px', s > 15 && e.scrollHeight > e.clientHeight; s--); D.tell('你的想像力真好!', 1); say('你的想像力真好!' + h.d, 'guide');
      D.box.appendChild(btn(i < Q.length - 1 ? '▶ 下一塊' : '✅ 看完了', 400, 490, () => { i++; if (i < Q.length) step(); else dialog([narr('石頭會慢慢變樣子。只用眼睛看、用腦袋想,它就能陪大家久一點。')], ok); }, 'go'));
    });
  }; step();
}

/* ---------- 七股:賞鳥望遠鏡 ---------- */
function sigScope(loc, ok) {
  const D = dirScene(loc, SIG.qigu.t, 0), W = 2200, n = rnd(4, 6), birds = shuffle([...Array(n).fill('spoonbill'), ...Array(rnd(4, 5)).fill('egret')]); let x = -300, y = -40, d = null, mv = 0; const hit = new Set();
  const w = D.add('<div class="mud"></div>', 0, 0, 'far'), pos = () => { w.style.transform = `translate(${x}px,${y}px)`; }; w.style.width = W + 'px'; pos(); D.add('', 0, 0, 'lens').style.pointerEvents = 'none'; const ct = D.add('', 20, 16, 'clip');
  const draw = () => { ct.innerHTML = zh('🔭 找到 ' + hit.size + ' 隻'); }; draw(); D.tell('拖一拖,移動望遠鏡。找嘴巴像湯匙、臉黑黑的黑面琵鷺,看到就點一下。');
  birds.forEach((k, i) => { const e = document.createElement('div'); e.className = 'dit tap'; e.dataset.f = k; e.style.left = 330 + i * (W - 760) / birds.length + rnd(0, 40) + 'px'; e.style.top = rnd(210, 330) + 'px'; e.innerHTML = dirPic(k, 130); w.appendChild(e); e.onclick = () => { if (mv > 14 || D.done) return; if (k !== 'spoonbill') { SND.soft(); return D.tell('這是白鷺鷥,嘴巴尖尖的,像一支筷子。'); } if (!hit.has(i)) { hit.add(i); SND.ok(); e.classList.add('ok'); e.insertAdjacentHTML('beforeend', '<span class="nm">✔</span>'); draw(); } }; });
  D.box.onpointerdown = e => { d = [e.clientX, e.clientY, x, y]; mv = 0; }; D.box.onpointermove = e => { if (!d) return; const k = D.box.getBoundingClientRect().width / 960; mv = Math.max(mv, Math.hypot(e.clientX - d[0], e.clientY - d[1])); x = Math.max(960 - W, Math.min(0, d[2] + (e.clientX - d[0]) / k)); y = Math.max(-120, Math.min(60, d[3] + (e.clientY - d[1]) / k)); pos(); }; D.box.onpointerup = D.box.onpointercancel = D.box.onpointerleave = () => { d = null; };
  D.box.appendChild(btn('✅ 數好了', 720, 486, () => { if (D.done) return; if (hit.size < n) { SND.soft(); return D.tell('好像還有喔!左邊和右邊都再看一次。'); } D.done = 1; SND.ok(); dialog([narr('答對了,有 ' + n + ' 隻!黑面琵鷺白天常常站著休息,傍晚才開始找東西吃。'), narr('用望遠鏡看,就不用走太近,牠們才能安心休息。')], ok); }, 'go'));
}

/* ---------- 武陵:櫻花鉤吻鮭往上游 ---------- */
const SALMON_GATE = [
  { a: ['🧱', '高高的水壩'], b: ['🌊', '拆開的水壩'], ok: 'b', y: '水壩太高,魚跳不過去。人們把壩拆開,鮭魚就能往上游走。' },
  { a: ['☀️', '晒得[˙ㄉㄜ]熱熱的水'], b: ['🌳', '樹蔭下的水'], ok: 'b', y: '櫻花鉤吻鮭怕熱,水溫不能超過 17 度。溪邊的樹會幫水遮太陽。' },
  { a: ['🟤', '混濁的水'], b: ['💧', '清清的水'], ok: 'b', y: '秋天,魚媽媽在清清的水裡找小石頭,把蛋藏在石頭中間。' }
];
function sigSalmon(loc, ok) {
  const D = dirScene(loc, SIG.wuling.t, 0), fish = D.add(`<div style="transform:rotate(62deg)">${dirPic('salmon', 130)}</div>`, 415, 410, 'fish'); let x = 480, tx = 480, g = 0, bug = 0, t = 0, nx = 500, gt = 4500, hurt = 0; const it = []; D.box.classList.add('river');
  const sc = D.add('', 20, 16, 'clip'), draw = () => { sc.innerHTML = zh('🪲 ' + bug + ' ・ 往上游 ' + g + ' / 3'); }; draw(); fish.style.zIndex = 4; D.tell('手指左右移動,帶牠往上游。吃水裡的小蟲,繞過石頭。');
  const mv = e => { const r = D.box.getBoundingClientRect(); tx = Math.max(70, Math.min(890, (e.clientX - r.left) / (r.width / 960))); }; D.box.onpointermove = mv; D.box.onpointerdown = mv;
  const gate = () => { const G = SALMON_GATE[g], sw = Math.random() < .5, L = sw ? 'b' : 'a', R = sw ? 'a' : 'b', e = D.add([L, R].map(k => `<div data-s="${k}"><span>${G[k][0]}</span>${zh(G[k][1])}</div>`).join(''), 0, -130, 'gate'); it.push({ e, y: -130, k: 'gate', L, R, G }); D.tell('前面有兩條路:' + G[L][1] + ',還是' + G[R][1] + '?', 1); say('左邊是' + G[L][1] + ',右邊是' + G[R][1] + '。', 'guide'); };
  D.loop(dt => {
    if (D.done || stage.querySelector('.overlay')) return !D.done; t += dt; x += (tx - x) * Math.min(1, dt / 130); fish.style.left = x - 65 + 'px'; if (hurt > 0) hurt -= dt;
    if (t > gt && !it.some(o => o.k === 'gate')) { gate(); gt = Infinity; }
    if (t > nx && !it.some(o => o.k === 'gate' && o.y < 160)) { nx = t + 620; const rk = Math.random() < .45, px = rnd(60, 820); it.push({ e: D.add(rk ? '🪨' : '🪲', px, -80, rk ? 'rck' : 'bug'), y: -80, k: rk ? 'r' : 'b', x: px + (rk ? 40 : 24) }); }
    for (let i = it.length - 1; i >= 0; i--) {
      const o = it[i]; o.y += dt * (o.k === 'gate' ? .13 : .2); o.e.style.top = o.y + 'px';
      if (o.k === 'gate') { if (o.y > 330) { const s = x < 480 ? o.L : o.R, good = s === o.G.ok; o.e.remove(); it.splice(i, 1); gt = t + 3800; if (good) { g++; SND.ok(); } else SND.soft(); draw(); D.tell((good ? '選對了!' : '這邊過不去,水流把牠帶回來了。') + o.G.y); if (g >= 3) { D.done = 1; it.forEach(q => q.e.remove()); D.at(() => dialog([narr('游到了!這裡的水又冷又乾淨,魚媽媽可以安心生蛋。'), narr('櫻花鉤吻鮭不去大海,一輩子都住在山上的溪裡。有乾淨的溪,才有牠們。')], ok), 3200); return false; } } continue; }
      if (Math.abs(o.x - x) < 62 && o.y > 390 && o.y < 500) { if (o.k === 'b') { bug++; SND.pop(); draw(); o.e.remove(); it.splice(i, 1); continue; } if (hurt <= 0) { hurt = 900; SND.soft(); fish.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(18deg)' }, { transform: 'rotate(-18deg)' }, { transform: 'rotate(0)' }], 420); tx = x + (x < o.x ? -130 : 130); tx = Math.max(70, Math.min(890, tx)); } }
      if (o.y > 620) { o.e.remove(); it.splice(i, 1); }
    }
  });
}

/* ---------- 奈良:和鹿打招呼 ---------- */
const DEER_BAG = [['🛍️', '塑膠袋', 1], ['🗺️', '紙地圖', 1], ['🍞', '麵包', 1], ['📄', '傳單', 1], ['📷', '相機', 0], ['🧢', '帽子', 0]];
const DEER_ASK = [
  ['鹿對著你一直點頭,想要東西。你手上什麼都沒有。怎麼做比較好?', '兩手張開給牠看,再慢慢走開', '把手藏在背後,跟牠玩', '張開手,牠就知道你沒有東西了。逗牠、藏東西,牠會焦急生氣,可能會咬人、撞人。'],
  ['五月,草地上有一隻剛出生的小鹿,旁邊沒有大鹿。怎麼做比較好?', '離遠一點看,不要碰牠', '抱起來找媽媽', '鹿媽媽通常就在附近。摸牠會讓牠沾上人的味道,可能引來天敵。'],
  ['秋天,一隻公鹿大聲叫,還用角頂樹。怎麼做比較好?', '慢慢退開,離遠一點', '走過去拍照', '秋天是公鹿找伴的季節,脾氣比較大,離遠一點比較安全。'],
  ['鹿躺在草地上,嘴巴一直動,可是沒有在吃草。牠在做什麼?', '把吃下去的草再嚼一次', '在練習說話', '這叫做反芻。鹿先把草吞下去,休息的時候再吐回嘴裡慢慢嚼。這時候不要吵牠。']
];
function sigDeer(loc, ok) {
  const D = dirScene(loc, SIG.nara.t, 0); D.box.classList.add('lawn');
  const clr = () => D.box.querySelectorAll('.dit,.dopt,.dq,.btn').forEach(x => x.remove());
  const bag = () => { let n = 0; D.tell('見鹿以前,先把牠會誤吃的東西收進背包。點一點要收起來的。'); D.add('🎒', 420, 380, 'bigbag'); DEER_BAG.forEach(([e, t, y], i) => { const b = D.add(`<span>${e}</span><small>${zh(t)}</small>`, 60 + (i % 3) * 300, 40 + Math.floor(i / 3) * 170, 'tap thing'); b.dataset.y = y; b.onclick = () => { if (b.dataset.z) return; if (!y) { SND.soft(); return D.tell(t + '拿著沒關係,鹿不會吃。'); } b.dataset.z = 1; SND.pop(); b.style.transition = 'all .5s'; b.style.left = '430px'; b.style.top = '390px'; b.style.opacity = 0; b.style.pointerEvents = 'none'; if (++n === 4) { SND.ok(); D.tell('收好了!鹿吃到塑膠袋和垃圾,會生病。'); D.at(walk, 2600); } }; }); };
  const tree = () => [[-20, 60, '🌳'], [170, 90, '🌳'], [800, 50, '🌳']].forEach(([x, y, e]) => D.add(e, x, y, 'dec'));
  const walk = () => {      // 按住往前走;鹿抬頭看你,就停下來
    clr(); tree(); let d = 0, on = 0, st = 0, hold = 0; const al = .55 + Math.random() * .15, deer = D.add(dirPic('jpDeer', 260), 620, 150, 'deer'), tip = D.add(zh('🌿 在吃草'), 640, 90, 'clip'), me = D.add(eelSVG('a', S.eels.a.outfit, 100), 40, 260, 'me');
    D.tell('按住按鈕慢慢往前走。鹿抬頭看你的時候,就放開手停下來。'); const b = btn('👣 慢慢走', 380, 480, () => { }, 'go'); D.box.appendChild(b); b.style.touchAction = 'none'; const up = () => { on = 0; }; b.addEventListener('pointerdown', e => { on = 1; try { b.setPointerCapture(e.pointerId); } catch (z) { } }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(k => b.addEventListener(k, up));
    D.loop(dt => {
      if (st === 2) return false; if (on && st < 2) d += dt / 6500; me.style.left = 40 + d * 560 + 'px'; const a = d >= al; b.dataset.a = a ? 1 : '';
      if (a && !st) { st = 1; tip.innerHTML = zh('👀 抬頭看你了'); deer.classList.add('up'); SND.pop(); D.tell('牠抬頭看你了!', 1); }
      if (st === 1) { if (!on) { hold += dt; if (hold > 900) { st = 2; SND.ok(); tip.innerHTML = zh('😊 又放鬆了'); deer.classList.remove('up'); D.tell('停得[˙ㄉㄜ]剛剛好!這個距離,牠覺得很安心。'); D.at(ask, 3000); return false; } } else { hold = 0; if (d > al + .2) { st = 0; d = .2; on = 0; tip.innerHTML = zh('💨 走遠了一點'); deer.classList.remove('up'); SND.soft(); D.tell('太近了,牠走開了。沒關係,再慢慢來一次。'); D.at(() => { if (!st) tip.innerHTML = zh('🌿 在吃草'); }, 1500); } } }
    });
  };
  const ask = () => { const Q = shuffle(DEER_ASK.slice()).slice(0, 2); let i = 0; const one = () => { clr(); if (i >= Q.length) { D.done = 1; return dialog([narr('你看懂鹿的意思了!離牠遠一點、動作慢一點,就是最好的打招呼。')], ok); } const [q, a, w, y] = Q[i++]; D.add(dirPic('jpDeer', 190), 385, 10); const b = document.createElement('div'); b.className = 'dq low'; b.innerHTML = `<div class="dqt">${zh(q)}</div>`; D.box.appendChild(b); D.tell('想一想,怎麼做比較好?', 1); say(q, 'guide'); const os = dirOpts(D, shuffle([['ok', zh(a)], ['no', zh(w)]]), (k, x) => { if (k === 'no') { SND.soft(); x.disabled = true; return D.tell('這樣鹿會不舒服喔。' + y); } SND.ok(); os.remove(); D.tell('對了!' + y); D.box.appendChild(btn(i < Q.length ? '▶ 下一個' : '✅ 學會了', 400, 480, one, 'go')); }); os.classList.add('two'); }; one(); };
  bag();
}
