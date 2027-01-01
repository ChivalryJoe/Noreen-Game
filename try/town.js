'use strict';
/* ===== 小鎮打工:街景、居民的一天、聊天、告示牌、求救、13 件工作、謝禮 =====
   圖在 art_town.js。加一件工作:JOB.<id> = { n, at 在哪裡, whos, asks 情境, sos 求救時的話, food, mat, money, know, ends, run(J) },再把 id 排進 ORDER。
   工作的規則:沒有失敗;結局由做法決定(ends 至少 3 種),做完三選一拿謝禮,回到街上。 */
(() => {
  const A = TOWNART, { R, C, E, P, G, NS, DO, JIC } = A;
  const NK = {      // 知識句:原句照抄,來源在 docs/小鎮知識句清單.md
    fire119: '先到安全的地方再打119，說清楚地址、發生什麼事。', smokeLow: '有煙就放低姿勢；門外都是濃煙就別出去，關門打119。', fireOil: '油鍋起火不能潑水！小朋友快離開，讓大人蓋鍋蓋、關火。', fireExit: '火災時不搭電梯，停電會被困住，要走安全梯。',
    gasStation: '到加油站要先熄火，不抽菸[ㄧㄢ]，也不用手機。', shopDate: '店員會把先到期的放前面先賣，還要檢查有效日期。', coldFood: '冷藏食品要放在攝氏7度以下，才不容易壞。', liftHeavy: '搬重物時靠近身體、彎膝[ㄒㄧ]蓋，用腿的力氣站起來。',
    lostKid: '走失了先站在原地等爸媽，再找店員或警察幫忙。', packHeavy: '裝箱時重的放下面，輕的放上面。', juice: '水果加糖煮成果醬，糖會抓住水分，可以放比較久。'
  };
  const ORDER = ['move', 'plate', 'gas', 'party', 'store', 'lost', 'craft', 'pack', 'granny', 'window', 'juice', 'groom', 'fire'];
  const JOB = {};

  /* ---------- 每天的規則(純函式,測試會查) ---------- */
  const od = (d, k) => ORDER[(3 * (d - 1) + k) % ORDER.length];
  const board = d => [od(d, 0), od(d, 1), od(d, 2)];      // 告示牌:每天往後推 3 張,所以不會和前一天重複
  const askOf = d => od(d, 7);      // 聊天時請她幫忙的那一件
  const sosOf = d => { for (let k = 8; k < 13; k++) if (JOB[od(d, k)].sos) return od(d, k); for (let k = 3; k < 7; k++) if (JOB[od(d, k)].sos) return od(d, k); };      // 求救:不和告示、聊天重複
  const HURT = ['scrape', 'cold', 'nosebleed', 'bruise', 'heat', 'splinter', 'bee', 'sprain'];
  const HURT_T = { scrape: '我跌倒了，膝[ㄒㄧ]蓋磨破皮，好痛喔。', cold: '哈啾！我一直流鼻水，頭也重重的。', nosebleed: '我……我流鼻血了，怎麼辦？', bruise: '我撞到桌角，這裡青青紫紫的。', heat: '太陽好大，我頭好暈，站不穩。', splinter: '木頭的小刺卡在我的手指裡，我不敢動。', bee: '有蜜蜂叮我一下！這裡腫起來了。', sprain: '我的腳扭到了，只能慢慢走。' };
  const outOf = d => NPC_IDS.filter((_, i) => (i + d) % 4 !== 0);      // 今天在街上的 9 位

  /* ---------- 居民:個性的話、今天的行程 ----------
     行程 = [他會怎麼說今天的事, '地點.動作 地點.動作 …'];地點看 SPOT,動作看 ACTS。走完就回家休息一下,再從頭走一次 */
  const SPOT = { house: [77, 452], gard: [160, 462], board: [252, 470], shopw: [440, 462], shop: [560, 452], cafew: [672, 462], cafe: [789, 452], b1: [884, 426, 1], b2: [946, 426, 1], b3: [1086, 426, 1], b4: [1148, 426, 1], fount: [1100, 500], fount2: [932, 506], tree: [1194, 470], clothw: [1262, 466], cloth: [1397, 452], workw: [1512, 464], work: [1601, 452], clinic: [1788, 460], gas: [2030, 474], eel1: [452, 556], eel2: [1330, 556], eel3: [1752, 556], cross: [752, 560] };
  const ACTS = { buy: { hide: 1, t: 5, ic: 'bag' }, eat: { hide: 1, t: 8, ic: 'cup' }, home: { hide: 1, t: 7 }, look: { t: 7, ic: 'eye', mood: 'wow' }, read: { t: 6, ic: 'read' }, sit: { t: 11, ic: 'sun', mood: 'happy' }, nap: { t: 16, ic: 'zz', mood: 'sleep' }, book: { t: 12, ic: 'read', arm: 'hold' }, coin: { t: 5, ic: 'coin', arm: 'wave', mood: 'happy' }, water: { t: 7, ic: 'water', arm: 'hold' }, sweep: { t: 9, ic: 'broom', arm: 'hold' }, eel: { t: 7, ic: 'eel', arm: 'wave', mood: 'happy' }, sing: { t: 9, ic: 'note', arm: 'up', mood: 'happy' }, help: { t: 7, ic: 'heart' }, wait: { t: 5, ic: 'cup' } };
  const FOLK = {
    rabbit: { p: ['我走路太快了，常常走過頭，還要倒退回來。', '你聽，我的耳朵聽得到麵包出爐的聲音，叮！', '今天我跟影子賽跑，又是平手。', '我數過了，從我家到噴水池要跳三十二下。', '我最怕等紅燈，可是我還是會乖乖等。'], d: [['我要去買牛奶，再到公園坐一下。最多坐一下下喔！', 'shop.buy b1.sit fount.coin clothw.look'], ['我先給門口的花澆水，再去看今天的告示。', 'gard.water board.read cafe.eat eel1.eel']] },
    otter: { p: ['噴水池的水要是再深一點，我就跳進去了。', '我口袋裡有一顆最喜歡的石頭，不借人喔。', '下雨天？下雨天是我的好日子！', '昨天我用肚子滑過整條走廊，刷新紀錄了。', '你知道嗎？手套不用配成一對也可以戴。'], d: [['我要去跟花園鰻比誰先笑出來。', 'eel1.eel fount2.coin shop.buy b3.sit'], ['我去餐館吃點心，再幫跳跳看看加油站。', 'cafe.eat eel2.eel gas.help fount.coin']] },
    bear: { p: ['我不是胖，我是蓬鬆。', '我在巡邏。其實我是在找哪一家在烤餅乾。', '慢慢走，才看得到地上的小花。', '我的背很好靠，累了可以來靠一下。', '早餐吃兩次，才叫完整的早餐。'], d: [['我在巡邏，從加油站走到便利商店，一家一家看。', 'gas.help clinic.help cafe.eat b2.nap board.read'], ['今天休假，我要坐在長椅上什麼都不做。', 'b4.sit b4.nap cafe.eat shop.buy']] },
    pangolin: { p: ['人太多的時候，我會想捲起來一下下。', '你、你好。我剛剛練習了三次才來打招呼。', '果醬在鍋子裡的聲音很好聽，噗、噗、噗。', '我把悄悄話都寫在標籤的背面。', '如果我捲成一球，請不要滾我，謝謝。'], d: [['我去幫果醬挑新的布，然後趕快回加工坊。', 'cloth.buy workw.look work.buy tree.wait'], ['我想練習跟三個人打招呼。你是第一個。', 'eel3.eel tree.sit b1.book work.buy']] },
    owl: { p: ['昨天那本書太好看，我看到半夜，現在眼睛好酸。', '呼……啊，我沒有睡著，我在想事情。', '我把書分成兩種：看過的，和還沒看的。', '你剛剛說的話很有意思，我要寫下來。', '安靜的早上，連翻書都聽得到。'], d: [['我帶了一本書，要在公園看完它。如果沒睡著的話。', 'b3.book b3.nap shop.buy board.read'], ['我去買熱牛奶，喝完要回去補眠。', 'shop.buy b1.nap fount2.look clothw.look']] },
    cat: { p: ['……你今天的樣子，還不錯。', '我沒有在等你，我只是剛好站在這裡。', '衣服的顏色跟心情一樣，每天都可以換。', '太陽曬到的那一格地板，是我的。', '別跟別人說，我昨天對花園鰻笑了。'], d: [['櫥[ㄔㄨˊ]窗的玻璃有一點灰，我出來擦一擦。', 'clothw.sweep b4.nap cafe.eat cloth.home'], ['我去街上看看大家穿什麼，找靈感。', 'fount.look shopw.look tree.wait eel2.eel cloth.home']] },
    granny: { p: ['來來來，讓奶奶看看你，今天有沒有吃飽？', '我年輕的時候，一次可以提六顆高麗菜。', '種菜跟交朋友一樣，要慢慢來。', '我的眼鏡呢？喔，在我的臉上。', '走慢一點沒關係，路又不會跑掉。'], d: [['我買完菜，要在公園跟大家聊聊天。', 'shop.buy b2.sit fount2.coin cafe.eat'], ['我去看看路邊的花，順便幫它們澆水。', 'gard.water tree.water b3.sit workw.look']] },
    bun: { p: ['為什麼花園鰻不用穿鞋子？', '我今天自己扣好五顆扣子！有一顆扣錯了。', '我長大要當太空人，還要當賣冰的人。', '你看你看，我可以單腳站……哇，差一點點。', '噓，我在跟地上的螞蟻說早安。'], d: [['我要去跟每一隻花園鰻說早安！', 'eel1.eel eel2.eel fount.coin b2.sit'], ['媽媽說我可以自己去買一瓶牛奶，我好厲害！', 'shopw.look shop.buy fount2.coin clothw.look']] },
    pigchef: { p: ['湯要慢慢滾，話也要慢慢說。', '有人說我的圍裙很乾淨，那是因為我有八件。', '新菜單我想了三天，結果夢到答案了。', '聞到了嗎？那是洋蔥在唱歌。', '客人把盤子吃得亮亮的，我就很開心。'], d: [['食材用完了，我趕快出來買，鍋子有人看著。', 'shop.buy workw.look cafe.home cafew.sweep'], ['趁現在沒客人，我來曬曬太陽，想新菜單。', 'b1.sit b1.book gard.look cafe.home']] },
    squirrel: { p: ['這個先收起來，以後一定用得到。', '我把零用錢藏得太好，現在連我也找不到。', '便宜的東西多買一個，等於賺到一個，對吧？', '我的書包裡面還有書包。', '你掉了一顆扣子嗎？沒有？那這顆是我的了。'], d: [['我去看便利商店今天有沒有便宜的東西。', 'shopw.look shop.buy board.read b4.sit'], ['我在找我上星期藏的餅乾，好像在樹下。', 'tree.look gard.look fount.look b2.sit']] },
    frog: { p: ['啦啦啦！我在練唱，加油站回音最好聽。', '車子洗乾淨，連風都會變香。', '我跳得很高，可是我坐電梯。', '下雨了我就唱下雨的歌，放晴了我就唱放晴的歌。', '你的聲音很好聽，要不要一起唱？'], d: [['我去噴水池旁邊開演唱會，只唱一首。', 'fount.sing cafe.eat gas.sweep gas.wait'], ['我去買泡泡水，今天有好多車要洗。', 'shop.buy eel2.sing gas.sweep b3.sit']] },
    dog: { p: ['你來了你來了你來了！', '我記得你的味道，是好朋友的味道。', '我今天的尾巴有一點痠，因為遇到太多朋友。', '只要說「散步」，我就會醒過來。', '誰丟球都可以，我都撿！'], d: [['我去跟每個人說早安，再回去顧店。', 'house.help cafew.look b2.sit fount.look shop.home'], ['我把店門口掃一掃，再把架子排好。', 'shopw.sweep shop.home board.read eel1.eel']] }
  };
  const HI = ['嗨！', '早安！', '是你呀！', '你好呀！'], BYE = ['路上小心喔！', '下次再聊！', '你去忙吧，拜拜！', '晚點見！'];
  const WEARL = ['你看，我戴著你做的%！今天有三個人問我在哪裡買的。', '你做的%，我連睡覺都想戴著。', '風一吹，我的%就會動一動，好像在跟大家打招呼。', '我出門前照了鏡子，還是你做的%最好看。', '阿石看著我的%看了好久，他說「還不錯」。那是最高的稱讚！'];
  const SEEW = { window: ['服飾店的櫥[ㄔㄨˊ]窗是你排的吧？我每次走過去都會停下來。', '櫥[ㄔㄨˊ]窗裡的%，我昨天晚上還夢到它。'], home: ['蹦蹦的新家你看了嗎？牠說每天都照你擺的樣子住。', '我去蹦蹦家玩，差一點不想回來了。'], party: ['公園的彩旗還掛著，走過去就想起那天的蛋糕。', '生日會那天，大家笑到肚子痛，對不對？'], juice: ['加工坊架子上的那幾罐，一看就知道是你做的。', '我吐司上塗的就是你調的果醬，一下就吃完了。'], pet: ['那隻寵物的新造型好好看，我也想去剪一個。', '剛剛有一團毛走過去，頭髮比我還好看。'], car: ['加油站有一台車，玻璃上有圖畫，是你畫的嗎？', '我看到那台車，就跟它揮揮手。'], plate: ['餐館貼了你擺的那盤菜的照片，我看得肚子好餓。', '老闆說，你擺的那盤他捨不得切。'] };
  const GOSSIP = ['聽說你幫了%的忙，鎮上的人都在說呢。', '%剛剛一直跟我說你的事，說得好開心。', '%說，下次換牠請你喝牛奶。'];

  /* ---------- 小工具 ---------- */
  const S = () => T.town, px = v => v.toFixed(1) + 'px', hash = (d, k) => ((d * 73 + k * 151 + 17) * 2654435761 >>> 0) % 9973;
  const tw = o => win({ ...o, cls: 'tnw ' + (o.cls || '') });      // 小鎮的視窗都加 tnw,樣式才套得到
  // 頭上的泡泡:(x,y) 是尖端的位置;字太靠邊會自己往內縮
  function bub(p, x, y, html, ms = 2400, cls = '') {
    const e = el(`<div class="sb ${cls}" style="left:${x}px;top:${y}px"><div>${html}</div></div>`, p), w = e.offsetWidth, W = p.offsetWidth || 1024, sh = clamp(x, w / 2 + 10, W - w / 2 - 10) - x; if (sh) { e.firstChild.style.transform = `translateX(${sh}px)`; }
    setTimeout(() => e.remove(), Math.max(260, ms / (KIT.fast > 1 ? 4 : 1))); return e;
  }
  /* 場景裡的角色。id = 居民、'eel'、或 { pic:o=>svg, r 高寬比, f 腳的位置比例 };(x,y) 是腳 */
  function actor(p, id, x, y, w = 120, o = {}) {
    const k = typeof id === 'object' ? id : id === 'eel' ? { pic: o => eelPic(T.eel, o), r: 1.8, f: .97 } : { pic: o => npc(id, o), r: 1.375, f: .963 }, h = w * k.r;
    const e = el(`<div class="ac" style="width:${px(w)};height:${px(h)};margin:${px(-h * k.f)} 0 0 ${px(-w / 2)}"><div class="ab"></div></div>`, p), b = e.firstChild;
    const M = {
      e, b, id, x, y, w, h, o: Object.assign(typeof id === 'string' && id !== 'eel' ? { wear: T.wear[id] } : {}, o),
      set(n) { Object.assign(M.o, n); b.innerHTML = k.pic(M.o); return M; },
      at(X, Y = M.y, z) { M.x = X; M.y = Y; e.style.transform = `translate(${px(X)},${px(Y)})`; e.style.zIndex = z || Math.round(Y); return M; },
      go(X, Y = M.y, ms = 900) { const f = e.style.transform; b.classList.add('wk'); M.at(X, Y); return new Promise(r => { e.animate([{ transform: f }, { transform: e.style.transform }], { duration: ms / KIT.fast }).onfinish = () => { b.classList.remove('wk'); r(); }; }); },
      say(t, ms = 2400) { return bub(p, M.x, M.y - h * k.f + (id === 'eel' ? 20 : -2), t.startsWith('<') ? `<span class="sbi">${t}</span>` : zh(t), ms); },
      an(kf, ms, n = 1) { return new Promise(r => { b.animate(kf, { duration: ms / KIT.fast, iterations: n, easing: 'ease-in-out' }).onfinish = r; }); },
      hop: (n = 2) => M.an([{ transform: 'none' }, { transform: 'translateY(-26px)' }, { transform: 'none' }], 380, n), spin: (n = 1) => M.an([{ transform: 'none' }, { transform: 'scaleX(-1)' }, { transform: 'none' }], 500, n), shake: (n = 3) => M.an([{ transform: 'none' }, { transform: 'translateX(-7px) rotate(-3deg)' }, { transform: 'translateX(7px) rotate(3deg)' }, { transform: 'none' }], 240, n), dance: (n = 3) => M.an([{ transform: 'none' }, { transform: 'rotate(-9deg) translateY(-12px)' }, { transform: 'none' }, { transform: 'rotate(9deg) translateY(-12px)' }, { transform: 'none' }], 640, n)
    };
    M.set({}).at(x, y); return M;
  }
  const animPic = (sp, o = {}, a = {}) => ({ pic: () => animal({ sp, ...a }, o), r: .8125, f: .95 });
  // 移動一個東西:it 有 x、y;e 的定位點是左上角 0,0
  const place = (e, it, ex = '') => { e.style.transform = `translate(${px(it.x)},${px(it.y)})${ex}`; };
  const hand = (p, x, y, cls = '') => el(`<div class="hand ${cls}" style="left:${x}px;top:${y}px">${svg(48, 56, P('M16 30 V8 Q16 3 20.5 3 Q25 3 25 8 V22 Q30 19 33 23 Q38 21 40 26 Q45 25 45 31 Q46 46 38 53 H20 Q12 46 5 35 Q4 29 10 29 Z', '#fffdf4'), 3)}</div>`, p);

  /* ---------- 工作的外框 ----------
     J:{ id, who 委託的居民, sc, b 畫面, o 選項, wait, talk, hint, done(字,fn), finish(結局) }。離開畫面以後,等著的步驟就停在那裡,不會再往下跑 */
  let cur = null, view = 0;
  function startJob(sc, o) {
    const id = o.job, D = JOB[id], w = o.who || pick1(D.whos); cur = { ...o, who: w, quick: 1 };
    sc.className = `scr pg-town tj tj-${id}`; sc.innerHTML = `<div class="jb"></div><div class="jh"></div><button class="bt w s jbk"><span class="bi">${ICN.back}</span><span>${zh('回街上')}</span></button>`;
    const alive = v => new Promise(r => { if (sc.isConnected) r(v); });      // 換頁以後永遠不回來
    const J = {
      id, who: w, sc, b: $('.jb', sc), o, alive, wait: ms => wait(ms).then(alive), talk: (n, l, op) => talk(typeof n === 'string' ? who(n) : n, l, op).then(alive), choose: (t, i, oo) => choose(t, i, oo).then(alive),
      hint: t => { const h = $('.jh', sc); h.innerHTML = t ? zh(t) : ''; h.style.display = t ? '' : 'none'; }, fresh(html) { J.b.innerHTML = html; $$('.jgo', sc).forEach(e => e.remove()); return J.b; },
      done(t, fn, cls = 'g') { $$('.jgo', sc).forEach(e => e.remove()); const e = el(btn(t, cls + ' jgo', ICN.ok), sc); tap(e, () => { SND.pop(); fn(e); }); return e; }, undone: () => $$('.jgo', sc).forEach(e => e.remove()),
      finish: (end, note) => finish(J, end, note)
    };
    if (o.publicEvent) $('.jbk span:last-child',sc).innerHTML=zh('回小鎮');
    J.hint(''); tap($('.jbk', sc), () => { SND.pop(); cur = null; if (o.publicEvent) go('home'); else go('town', { x: 1 }); });
    (async () => { await alive(); const h = $('.tb .tbt', sc); if (h) h.innerHTML = zh(D.n); D.run(J); })();
  }
  async function finish(J, end, note) {
    const D = JOB[J.id], s = S(); s.done[J.id] = (s.done[J.id] || 0) + 1; s.last = { j: J.id, e: end, d: T.day }; if (s.board && s.board.d === T.day) s.board.ok.push(J.id);
    if (J.who) { const r = s.rel[J.who] = s.rel[J.who] || []; r.unshift({ j: J.id, e: end, d: T.day }); r.length = Math.min(r.length, 5); }
    if (J.o.publicEvent) {TownPublic.finishEvent(J.id,end);saveNow();} else save();
    cur = null; SND.ok(); J.undone();
    const kn = Array.isArray(note) ? note : D.know || [], know = kn.map(k => `<div class="rk"><span class="bi">${ICN.book}</span><span>${zh(NK[k])}</span></div>`).join('');
    await new Promise(res => { const W = tw({ x: false, w: 720, h: 370 + kn.length * 88, cls: 'rs', html: `<div class="rst">${zh(D.ends[end].t)}</div><div class="rsm"><div class="rsp">${J.who === 'eel' ? eelPic(T.eel, { mood: 'happy' }) : npc(J.who, { mood: 'happy', arm: 'up', wear: T.wear[J.who] })}</div><div class="rsx">${zh(D.ends[end].r)}</div></div>${know}<div class="row c rsb">${btn('選一份謝禮', '', ICN.gift)}</div>` }); if (kn.length) speak(NK[kn[0]]); tap($('.rsb .bt', W.el), () => { SND.pop(); W.close(); res(); }); });
    await J.alive(); await reward(J.id); await J.alive();
    if (J.o.publicEvent) go('home'); else go('town', { who: J.who, at: D.at });
  }
  /* 謝禮:三份先看得到內容,只能拿一份(關不掉,一定要選) */
  function gifts(id) {
    const D = JOB[id], bag = (L, n) => { const o = {}; shuf(L).slice(0, 2).forEach((i, k) => o[i] = k ? 1 : n); return Object.entries(o); };
    return [{ t: '食材包', it: bag(D.food, 2) }, { t: '布料和緞帶', it: bag(D.mat, 2) }, { t: '零用錢', cash: D.money + rnd(3) * 5 }];
  }
  async function reward(id) {
    const L = gifts(id), k = await choose('謝謝你！想帶走哪一份？', L.map(g => ({ t: g.t, sub: g.cash ? `${g.cash} 元` : g.it.map(([i, n]) => `${ITEM[i].n} ${n} 個`).join('\n'), pic: g.cash ? ICN.coin : `<div style="display:flex;gap:4px;justify-content:center">${g.it.map(([i, n]) => itemPic(i, n)).join('')}</div>` })), { x: false, w: 760, h: 440 }), g = L[k];
    if (g.cash) { cash(g.cash); SND.coin(); fly(ICN.coin, 512, 400, [780, 32]); } else { g.it.forEach(([i, n]) => give(i, n)); g.it.forEach(([i], q) => fly(ITEM[i].ic, 460 + q * 90, 400, [860, 32])); SND.ok(); } await wait(750); return k;
  }

  /* ---------- 街景 ---------- */
  const SHOPS = {      // 點房子時的話;work = 有作品時打開來看
    house: { n: '蹦蹦的家', x: 105, y: 236, w: 190, z: [20, 120, 180, 320], who: 'rabbit', say: ['叩叩叩！蹦蹦不在家，門口的花開得很好。', '窗戶裡傳來跳來跳去的聲音。', '門上貼了一張紙：「我去跑步，馬上回來！」'] },
    shop: { n: '便利商店', x: 483, y: 178, w: 230, z: [350, 150, 262, 290], who: 'dog', say: ['歡迎光臨！今天的牛奶很新鮮喔。', '架子我早上排過了，不過歡迎你來幫忙！', '你聽到叮咚聲了嗎？那是門在跟你打招呼。'] },
    cafe: { n: '小餐館', x: 731, y: 226, w: 180, z: [622, 140, 226, 300], who: 'pigchef', say: ['今天的湯是番茄口味，要不要聞聞看？', '進來坐！靠窗的位子留給你。', '盤子怎麼擺，菜就會變成什麼樣子。'] },
    cloth: { n: '服飾店', x: 1309, y: 196, w: 180, z: [1184, 110, 250, 330], who: 'cat', say: ['……歡迎。慢慢看，不用急。', '這塊布摸起來像雲。你摸摸看。', '櫥[ㄔㄨˊ]窗是一家店的臉。'] },
    work: { n: '加工坊', x: 1543, y: 232, w: 170, z: [1446, 140, 194, 300], who: 'pangolin', say: ['你、你聞到了嗎？莓果在鍋子裡冒泡泡。', '空的瓶子我都洗好了，在等新的口味。', '小心燙。啊，我不是說你，我是說鍋子。'] },
    clinic: { n: '診所', x: 1749, y: 186, w: 150, z: [1656, 170, 184, 270], who: 'owl', say: ['診所今天有開。身體不舒服，要告訴大人喔。', '門口的花是病好了的居民種的。'] },
    gas: { n: '加油站', x: 2002, y: 246, w: 190, z: [1852, 210, 290, 230], who: 'frog', say: ['要加油、要洗車，都找我！', '啦啦啦！你聽，這裡唱歌有回音喔。', '洗車的泡泡，我最喜歡大顆的。'] }
  };
  const DAYEV = ['duck', 'balloon', 'petal', 'bow', 'kite', 'bubble'];      // 每天街上會多一點不一樣的東西
  let ST = null;
  function openStreet(sc, arg = {}) {
    cur = null; const s = S(), d = T.day; if (!s.board || s.board.d !== d) { s.board = { d, ok: [] }; s.hurt = 0; }
    const W = s.works, sign = k => { const q = SHOPS[k]; return `<div class="tsg s-${k}" style="left:${q.x}px;top:${q.y}px">${zh(q.n)}</div>`; };
    sc.classList.add('tst'); sc.innerHTML = `<div class="tw"><div class="tl l1">${A.far()}</div><div class="tl l2">${A.hills()}</div><div class="tl l3"><div class="tly">${A.front()}</div>
      ${Object.entries(SHOPS).map(([k, q]) => `<div class="hz" data-b="${k}" style="left:${q.z[0]}px;top:${q.z[1]}px;width:${q.z[2]}px;height:${q.z[3]}px"></div>`).join('')}${Object.keys(SHOPS).map(sign).join('')}
      <div class="tbw" style="left:1200px;top:242px;width:150px;height:142px">${W.window ? winArt(W.window) : winArt({ bg: 'plain', props: [], man: { x: 320, c: 0 }, light: 0 })}</div>
      ${W.juice ? `<div class="tbw" style="left:1468px;top:280px;width:88px;height:98px">${jarShelf(W.juice)}</div>` : ''}${W.plate ? `<div class="tbw" style="left:652px;top:300px;width:76px;height:76px">${W.plate.svg}</div>` : ''}${W.party ? `<div class="tbw" style="left:850px;top:268px;width:330px;height:190px">${partyLeft(W.party)}</div>` : ''}${W.car ? `<div class="tbw" style="left:1874px;top:356px;width:200px;height:118px">${carArt(W.car)}</div>` : ''}${W.home ? `<div class="tbw" style="left:122px;top:318px;width:70px;height:62px">${homeSign(W.home)}</div>` : ''}
      <div class="hz" data-b="fount" style="left:950px;top:380px;width:130px;height:140px;z-index:515">${A.fountain()}</div><div class="hz bd" data-b="board" style="left:222px;top:282px;width:130px;height:190px">${A.boardArt()}</div><div class="hz bk" data-b="book" style="left:356px;top:394px;width:64px;height:84px">${A.bookArt()}</div><div class="tsg s-book" style="left:388px;top:352px">${zh('工作')}</div>
      ${[452, 1330, 1752].map((x, i) => `<div class="hz eh" data-b="eel" data-i="${i}" style="left:${x - 60}px;top:560px;width:120px;height:144px"><div class="ehc"><div class="ehe">${eelPic(i === 1 ? (T.eel === 'a' ? 'b' : 'a') : T.eel)}</div></div><div class="ehh">${A.hole()}</div></div>`).join('')}
    </div></div><button class="tar l" aria-label="往左">${ICN.back}</button><button class="tar r" aria-label="往右">${ICN.back}</button><div class="tsos l"></div><div class="tsos r"></div>`;
    const L3 = $('.l3', sc), L1 = $('.l1', sc), L2 = $('.l2', sc), MAX = A.TW - 1024; let vx = 0, aim = null, dragging = 0, clock = 0;
    const cam = v => { view = clamp(v, 0, MAX); L1.style.transform = `translateX(${-view * .3}px)`; L2.style.transform = `translateX(${-view * .55}px)`; L3.style.transform = `translateX(${-view}px)`; const q = $$('.tar', sc); q[0].style.opacity = view < 8 ? .25 : 1; q[1].style.opacity = view > MAX - 8 ? .25 : 1; };
    /* 居民:照行程走。st = walk 走、act 做事、meet 遇到朋友聊天、stop 等玩家 */
    const pending = PAGE.clinic?.townEvent?.(), ids = outOf(d);
    // 轉介途中換日，原來的居民仍會回來，完成時也能找到本人。
    for (const id of [pending?.npc, arg.clinicWho, W.pet?.sp === 'sheep' && W.pet.who]) if (FOLK[id] && !ids.includes(id)) ids.push(id);
    const F = ids.map((id, i) => {
      const D = FOLK[id].d, r = D[hash(d, i) % D.length], st = r[1].split(' ').map(v => v.split('.')), w = NPC[id].kid ? 88 : 94, a = actor(L3, id, 0, 0, w); a.e.classList.add('fk'); a.e.dataset.n = id;
      const f = { id, a, say: r[0], st: 'act', steps: st, i: hash(d, i + 40) % st.length, y: 482 + (i * 37) % 66, cd: 2 + rnd(6), t: .2 + i * .5, sp: ({ rabbit: 78, dog: 74, bun: 66, granny: 34, bear: 38, owl: 40, pangolin: 44 })[id] || 52, seen: [] }; const at = SPOT[f.steps[(f.i + st.length - 1) % st.length][0]]; f.x = at[0] + rnd(60) - 30; a.at(f.x, f.y); return f;
    });
    const by = id => F.find(f => f.id === id), used = f => new Set(F.filter(g => g !== f && g.seat).map(g => g.seat));
    // 請她幫忙的人、求救的人、不舒服的人:三個不同的居民
    const askId = askOf(d), sosId = sosOf(d), pickW = (list, no) => list.map(by).find(f => f && !no.includes(f)) || F.find(f => !no.includes(f)), okd = id => s.board.ok.includes(id);
    const reserved = [by(pending?.npc), by(arg.clinicWho)];
    const fs = okd(sosId) ? null : pickW(JOB[sosId].whos, reserved), fa = okd(askId) ? null : pickW(JOB[askId].whos, [...reserved, fs]);
    const illness = pending?.id || HURT[(d * 5) % HURT.length], eligible = PAGE.clinic?.rules?.whoFor(illness) || ids;
    const fh = pending ? by(pending.npc) : PAGE.clinic?.open && !s.hurt ? shuf(F).find(f => eligible.includes(f.id) && ![fs, fa, ...reserved].includes(f)) : null;
    if (fa) { fa.ask = askId; } if (fs) { fs.sos = sosId; helpUp(fs); } if (fh) { fh.hurt = illness; helpUp(fh); }
    function helpUp(f) { f.st = 'help'; f.x = f === fs ? (JOB[f.sos].sx || 1430) : 1700; f.a.at(f.x, 520); f.y = 520; f.a.set({ mood: f.hurt ? 'pain' : 'sad', arm: f.hurt ? 'belly' : 'up' }); el(`<div class="hlp">${ICN.help}</div>`, f.a.e); f.a.e.classList.add('need'); }
    const icon = (f, k, ms) => f.a.say(DO[k] || k, ms);
    function arrive(f) {      // 到了:照動作做
      const [pl, ac] = f.steps[f.i], X = ACTS[ac], q = SPOT[pl]; f.st = 'act'; f.ac = ac; f.t = X.t * (.8 + Math.random() * .5); f.seat = q[2] ? pl : 0; f.a.b.classList.remove('wk');
      if (q[2]) f.a.at(f.x, 424, 444); if (X.hide) { f.a.e.classList.add('in'); return; }
      f.a.set({ mood: X.mood || 'ok', arm: X.arm || 'down' }); let k = X.ic; if (pl === 'clothw' && W.window && W.window.props.length) k = PROPS[pick1(W.window.props).k].ic; icon(f, k, 2600);
      if (ac === 'coin') splash(); if (ac === 'eel') { const h = $$('.eh', sc)[+pl.slice(-1) - 1]; h.classList.add('up'); }
    }
    function leave(f) { f.a.e.classList.remove('in'); f.a.set({ mood: 'ok', arm: 'down' }); if (f.seat) f.a.at(f.x, f.y); if (f.ac === 'buy') { f.a.set({ arm: 'hold', ov: `<g transform="translate(58 140) scale(.7)">${DO.bag}</g>` }); } else if (f.ac) f.a.set({ ov: '' }); if (f.ac === 'eel') $$('.eh', sc).forEach(h => h.classList.remove('up')); f.seat = 0; f.i = (f.i + 1) % f.steps.length; f.st = 'walk'; f.a.b.classList.add('wk'); }
    const splash = () => { const q = $('[data-b=fount]', sc), b = boxOf(q); if (b.x > -60 && b.x < 1000) puff(b.x + 65, b.y + 40, ICN.drop, 5, 46); };
    const topics = ['fish', 'note', 'sun', 'cup', 'heart', 'leaf', 'eel', 'bag', 'hat'];
    function meet(f, g) {      // 兩個人遇到:停下來聊一下;戴著她做的飾品,對方會注意到
      [[f, g], [g, f]].forEach(([a, b], n) => { a.st = 'meet'; a.t = 4.2; a.cd = 14 + rnd(12); a.a.b.classList.remove('wk'); const wr = Object.values(T.wear[b.id] || {})[0]; setTimeout(() => { if (sc.isConnected && a.st === 'meet') { a.a.set({ mood: wr ? 'wow' : 'happy', arm: n ? 'down' : 'wave' }); a.a.say(wr ? craftIcon(wr) : DO[pick1(topics)], 1700); } }, n * 1500); });
    }
    loop(dt => {
      clock += dt; if (aim !== null) { const dv = aim - view; cam(view + dv * Math.min(1, dt * 5)); if (Math.abs(dv) < 2) aim = null; } else if (!dragging && Math.abs(vx) > 6) { cam(view + vx * dt); vx *= Math.pow(.04, dt); }
      for (const f of F) {
        if (f.st === 'help' || f.st === 'stop') continue; f.cd -= dt; f.t -= dt;
        if (f.st === 'act' || f.st === 'meet') { if (f.t <= 0) { if (f.st === 'meet') { f.st = 'walk'; f.a.set({ mood: 'ok', arm: 'down' }); f.a.b.classList.add('wk'); } else leave(f); } continue; }
        const st = f.steps[f.i]; let q = SPOT[st[0]]; if (q[2] && used(f).has(st[0])) { const free = ['b1', 'b2', 'b3', 'b4'].find(b => !used(f).has(b)); if (free) { st[0] = free; q = SPOT[free]; } } const near = Math.abs(q[0] - f.x) < 60, ty = near ? (q[2] ? 470 : q[1]) : f.y, dx = q[0] - f.x, dy = ty - f.a.y, v = f.sp * dt;
        if (Math.abs(dx) < 3 && Math.abs(dy) < 4) { arrive(f); continue; }
        f.x += clamp(dx, -v, v); f.a.at(f.x, f.a.y + clamp(dy, -v, v));
        if (f.cd <= 0 && !near) { const g = F.find(g => g !== f && g.cd <= 0 && (g.st === 'walk') && Math.abs(g.x - f.x) < 92 && Math.abs(g.x - f.x) > 52); if (g) meet(f, g); }
      }
      if (clock > 1) { clock = 0; const need = F.filter(f => f.st === 'help'), l = need.find(f => f.x < view + 20), r = need.find(f => f.x > view + 1004); [[0, l], [1, r]].forEach(([k, f]) => { const e = $$('.tsos', sc)[k]; if (!!f !== e.classList.contains('on')) { e.classList.toggle('on', !!f); e.innerHTML = f ? `<div>${npc(f.id, { mood: 'sad', nobody: 1 })}</div><span>${ICN.help}</span>` : ''; e.dataset.x = f ? f.x : 0; } }); if (need.length && Math.random() < .12) tone(740, .14, 'sine', 0, .035, 880); }
    }, sc);
    dayEvent(L3, sc, DAYEV[(d * 5 + 1) % DAYEV.length]);
    /* 手指:拖 = 看街景,點 = 找人或看房子。先記住按下去時碰到誰,他走開了也算點到 */
    let hit = null, lt = 0;
    drag($('.tw', sc), { down(x, y, ev) { hit = ev.target.closest('.fk,[data-b]'); vx = 0; aim = null; dragging = 1; lt = performance.now(); }, move(x, y, dx) { cam(view - dx); const n = performance.now(), dt = Math.max(8, n - lt); lt = n; vx = vx * .6 - dx / dt * 400; }, up(x, y, mv) { dragging = 0; if (mv < 14) { vx = 0; onTap(hit); } } });
    $$('.tar', sc).forEach((b, i) => tap(b, () => { SND.pop(); vx = 0; aim = clamp(view + (i ? 620 : -620), 0, MAX); })); $$('.tsos', sc).forEach(b => tap(b, () => { SND.pop(); vx = 0; aim = clamp(+b.dataset.x - 512, 0, MAX); }));
    function onTap(e) {
      if (!e) return; if (e.classList.contains('fk')) return chat(by(e.dataset.n)); const b = e.dataset.b;
      if (b === 'petVet') return petVisit();
      if (b === 'clinic' && PAGE.clinic3d) { SND.pop(); return go('clinic3d', { back: 'town' }); }
      if (b === 'board') return openBoard(); if (b === 'book') return openBook(); if (b === 'fount') { SND.water(); splash(); return; }
      if (b === 'eel') { e.classList.add('up'); SND.eel(); const q = boxOf(e); puff(q.x + 60, q.y + 20, ICN.heart, 4, 50); wait(2600).then(() => e.classList.remove('up')); return; }
      if (b === 'cloth' && W.window) return showWork('櫥[ㄔㄨˊ]窗', `<div class="wv">${winArt(W.window)}</div>`); if (b === 'work' && W.juice) return showWork('加工坊的架子', `<div class="wv2">${W.juice.map(j => `<div><div class="wj">${jarArt(j)}</div><b>${zh(j.n)}</b></div>`).join('')}</div>`); if (b === 'house' && W.home) return showWork('蹦蹦的新家', `<div class="wv">${homeArt(W.home)}</div>`);
      SND.pop(); const q = SHOPS[b]; talk(b === 'house' ? { n: q.n } : who(q.who), pick1(q.say));
    }
    function showWork(t, h) { SND.pop(); tw({ t, w: 720, h: 640, html: h }); }
    /* 聊天:一句招呼、一句今天的事,之後可以繼續問。說過的句子會先跳過 */
    const fresh = L => { const q = L.filter(t => !s.said.includes(t)), t = pick1(q.length ? q : L); s.said.push(t); if (s.said.length > 90) s.said.splice(0, 30); return t; };
    const memory = f => {      // 和她有關的話:幫過的事、飾品、佈置;沒有就回傳空的
      const L = [], r = (s.rel[f.id] || [])[0], wr = Object.values(T.wear[f.id] || {}); if (r) L.push(JOB[r.j].ends[r.e].m); if (wr.length) L.push(...WEARL.map(t => t.replace('%', wr[0].n || CRAFT_N[wr[0].type])));
      Object.entries(SEEW).forEach(([k, a]) => { if (!W[k] || k === 'home' && f.id === 'rabbit') return; a.forEach(t => { if (t.includes('%')) { if (W.window.props.length) L.push(t.replace('%', PROPS[W.window.props[0].k].n)); } else L.push(t); }); });
      const o = Object.entries(s.rel).filter(([k, v]) => k !== f.id && v.length && NPC[k]); if (o.length) { const n = NPC[pick1(o)[0]].n; GOSSIP.forEach(t => L.push(t.replace('%', n))); } return L;
    };
    async function chat(f) {
      if (!f) return; const old = f.st; if (f.hurt) return hurt(f); if (f.sos) return sos(f);
      f.st = 'stop'; f.a.b.classList.remove('wk'); f.a.set({ mood: 'happy', arm: 'wave' }); SND.pop(); f.a.hop(1); const W2 = who(f.id, 'happy'), nap = old === 'act' && f.ac === 'nap', back = () => { if (sc.isConnected) { f.st = old === 'act' ? 'act' : 'walk'; f.a.set({ mood: 'ok', arm: 'down' }); if (f.st === 'walk') f.a.b.classList.add('wk'); else { const X = ACTS[f.ac] || {}; f.a.set({ mood: X.mood || 'ok', arm: X.arm || 'down' }); f.t = Math.max(f.t, 2); } } };
      let first = nap ? '呼……嗯？喔，是你呀，我剛剛夢到一塊好大的蛋糕。' : (T.signs?.home && f.id===outOf(T.day)[0] ? '歡迎來到'+Places.name('home')+'！' : pick1(HI)) + fresh(FOLK[f.id].p);
      if (f.ask) { const D = JOB[f.ask], k = await talk(W2, [pick1(HI) + pick1(D.asks)], ['好啊，我來幫忙！', '等一下再說']); if (k === 0) return go('town', { job: f.ask, who: D.whos.includes(f.id) ? f.id : D.whos[0], from: 'ask' }); await talk(W2, '沒關係，你有空再來找我。'); return back(); }
      const mem = memory(f), op = ['你今天要做什麼？', mem.length ? '最近好嗎？' : '跟我說一件好玩的事', '下次再聊']; let k = await talk(W2, first, op);
      for (let i = 0; i < 3 && k !== 2; i++) k = await talk(W2, k === 0 ? f.say : fresh(mem.length ? mem : FOLK[f.id].p), i === 2 ? null : [op[0], op[1], op[2]].filter((_, q) => q !== 0 || k !== 0)).then(r => i === 2 ? 2 : k === 0 ? r + 1 : r);
      if (sc.isConnected) { f.a.say(pick1(BYE), 1600); back(); }
    }
    async function sos(f) { SND.pop(); const D = JOB[f.sos], k = await talk(who(f.id, 'sad'), pick1(D.sos), ['我來幫你！', '等我一下']); if (k === 0) go('town', { job: f.sos, who: D.whos.includes(f.id) ? f.id : D.whos[0], from: 'sos' }); }
    async function hurt(f) { SND.pop(); const k = await talk(who(f.id, 'pain'), HURT_T[f.hurt] || CLN.BY[f.hurt].say[0], ['我陪你去'+Places.name('clinic'), '等我一下']); if (k === 0) go(PAGE.clinic3d && PAGE.clinic.arrive ? 'clinic3d' : 'clinic', { npc: f.id, id: f.hurt, back: 'town' }); }
    async function petVisit() {
      SND.pop();
      const k = await talk(who(W.pet.who), '可以陪我帶小羊去看獸醫嗎？', ['一起去看獸醫', '等我一下']);
      if (k === 0) go('clinic3d', { vet: 'pet', back: 'town' });
    }
    // 寵物跟著主人走(剪好的造型)
    if (W.pet) {
      const o = by(W.pet.who) || F[0], pt = actor(L3, { pic: () => petArt(W.pet), r: 1, f: .95 }, o.x - 70, o.y + 6, 78);
      // 美容店的寵物裡只有羊有對應的獸醫案例。
      if (PAGE.clinic3d && W.pet.sp === 'sheep' && W.pet.vetDay !== d && o.id === W.pet.who) {
        pt.e.dataset.b = 'petVet'; pt.e.style.pointerEvents = 'auto'; el(`<div class="hlp">${ICN.help}</div>`, pt.e);
      } else pt.e.style.pointerEvents = 'none';
      loop(dt => { const hid = o.a.e.classList.contains('in'), tx = o.x - 72, v = 90 * dt, dx = tx - pt.x; pt.b.classList.toggle('wk', Math.abs(dx) > 6); if (Math.abs(dx) > 4) pt.at(pt.x + clamp(dx, -v, v), hid ? 480 : Math.min(560, o.y + 8)); }, sc);
    }
    F.forEach(f => { const h = f.i; if (f.st !== 'help' && Math.random() < .55) { arriveNow(f, h); } }); function arriveNow(f) { const q = SPOT[f.steps[f.i][0]]; if (ACTS[f.steps[f.i][1]].hide || q[2] && used(f).has(f.steps[f.i][0])) { f.st = 'walk'; f.a.b.classList.add('wk'); return; } f.x = q[0]; f.a.at(f.x, q[1]); arrive(f); } F.forEach(f => { if (f.st === 'act' && !f.ac) { f.st = 'walk'; f.a.b.classList.add('wk'); } });
    const focus = arg.who && by(arg.who); if (focus) { view = focus.x - 512; focus.st = 'act'; focus.ac = 'help'; focus.t = 4; focus.a.at(focus.x, focus.y).set({ mood: 'happy', arm: 'up' }); focus.a.hop(3); icon(focus, 'heart', 2400); } else if (arg.at) view = SPOT[arg.at][0] - 512; cam(view);
    if (!s.seen.town) { s.seen.town = 1; save(); el(`<div class="tg1">${hand(sc, 0, 0).outerHTML}</div>`, sc); $$('.scr>.hand').forEach(e => e.remove()); toast('左右拖著看街景，點點看居民、告示牌和房子！', 4200); wait(4200).then(() => { const g = $('.tg1', sc); g && g.remove(); }); }
    ST = { F, by, cam, chat, s, fa, fs, fh, MAX };
  }
  function dayEvent(p, sc, k) {
    if (k === 'duck') { [0, 1, 2, 3].forEach(i => { const a = actor(p, animPic('duck', {}, i ? { baby: 1 } : { skin: 1 }), 0, 566, i ? 44 : 74); a.e.style.pointerEvents = 'none'; let x = -80 - i * 58; a.b.classList.add('wk'); loop(dt => { x += 34 * dt; if (x > A.TW + 80) x = -300; a.at(x, 566); }, sc); }); return; }
    const sky = { balloon: [svg(120, 170, P('M60 6 Q112 8 110 58 Q104 96 72 118 H48 Q16 96 10 58 Q8 8 60 6Z', '#f7b8b0') + P('M60 6 Q30 40 48 118 M60 6 Q90 40 72 118', 'none') + P('M50 118 L52 138 M70 118 L68 138') + R(48, 138, 24, 20, '#d9a566', 4)), 118, 26, 9], kite: [svg(90, 150, P('M44 4 L82 44 L44 92 L8 44Z', '#8fc6e8') + P('M44 4 V92 M8 44 H82') + P('M44 92 Q28 112 44 126 Q58 138 42 150', 'none', 'stroke="#e5706a"')), 76, 60, 16] }[k];
    if (sky) { const e = el(`<div class="dev" style="width:${sky[1]}px;left:0;top:${sky[2]}px;z-index:0">${sky[0]}</div>`, p); let x = 300 + rnd(900), t = 0; loop(dt => { t += dt; x += sky[3] * dt; if (x > A.TW) x = -120; e.style.transform = `translate(${x}px,${Math.sin(t * .8) * 14}px)`; }, sc); }
    else if (k === 'bow') el(`<div class="dev" style="left:500px;top:20px;width:1100px;z-index:0;opacity:.55">${svg(1100, 420, ['#f7a8a0', '#ffd08a', '#fff0a0', '#a8dca0', '#a0cdf0', '#c8b0e8'].map((c, i) => P(`M${30 + i * 16} 420 A${520 - i * 16} ${400 - i * 16} 0 0 1 ${1070 - i * 16} 420`, 'none', `stroke="${c}" stroke-width="17"`)).join(''))}</div>`, p);
    else { const n = 9, L = Array.from({ length: n }, () => ({ e: el(`<div class="dev" style="width:${k === 'petal' ? 22 : 34}px;left:0;top:0;z-index:600">${k === 'petal' ? svg(24, 24, P('M12 2 Q22 10 12 22 Q2 10 12 2Z', '#ffc0d4'), 1.6) : svg(34, 34, C(17, 17, 15, '#e6f6fd', 'opacity=".75"') + P('M9 14 q2 -6 8 -7', 'none', 'stroke="#fff"'), 1.6)}</div>`, p), x: rnd(A.TW), y: rnd(600), s: 18 + rnd(24), q: Math.random() * 6 })); loop(dt => L.forEach(o => { o.q += dt; o.y += (k === 'petal' ? 1 : -1) * o.s * dt; o.x += Math.sin(o.q) * 20 * dt; if (o.y > 640) o.y = -20; if (o.y < -30) o.y = 560; o.e.style.transform = `translate(${o.x}px,${o.y}px) rotate(${k === 'petal' ? o.q * 60 : 0}deg)`; }), sc); }
  }

  /* ---------- 告示牌、小本子 ---------- */
  function openBoard() {
    SND.pop(); const s = S(), d = T.day, L = board(d);
    const W = tw({ t: Places.name('town')+'的告示', w: 900, h: 560, html: `<div class="nts">${L.map((id, i) => { const D = JOB[id], w = D.whos[hash(d, i) % D.whos.length], ok = s.board.ok.includes(id); return `<button class="nt n${i} ${ok ? 'ok' : ''}" data-j="${id}" data-w="${w}"><i class="pin"></i><div class="ntp">${JIC[id]}</div><b>${zh(D.n)}</b><div class="ntt">${zh(D.bill[hash(d, i + 7) % D.bill.length])}</div><div class="ntw"><span>${npc(w, { nobody: 1 })}</span>${zh(NPC[w].n)}</div>${ok ? `<div class="nok">${ICN.ok}</div>` : ''}</button>`; }).join('')}</div>` });
    $$('.nt', W.el).forEach(b => tap(b, () => { SND.pop(); if (b.classList.contains('ok')) { toast('這件事已經幫好了，謝謝你！'); return; } go('town', { job: b.dataset.j, who: b.dataset.w, from: 'board' }); }));
  }
  function openBook() { SND.pop(); const W = tw({ t: '全部的工作', w: 960, h: 680, html: `<div class="bks">${ORDER.map(id => `<button class="bkj" data-j="${id}"><span>${JIC[id]}</span><b>${zh(JOB[id].n)}</b></button>`).join('')}</div>` }); $$('.bkj', W.el).forEach(b => tap(b, () => { SND.pop(); go('town', { job: b.dataset.j, from: 'book' }); })); }

  /* ========== 1 兔子搬家:俯視圖。沙發、床、櫃子要轉方向才過得了兩道門;擺在哪裡,蹦蹦就照那樣住 ========== */
  const FUR = {      // 俯視的家具:w×h 是還沒轉的大小
    bed: { n: '床', w: 168, h: 114, s: R(2, 2, 164, 110, '#d9a566', 12) + R(10, 8, 150, 98, '#fffaf0', 10) + R(16, 16, 34, 38, '#fff', 8, 'stroke-width="2"') + R(16, 60, 34, 38, '#fff', 8, 'stroke-width="2"') + P('M62 8 H150 Q160 8 160 18 V96 Q160 106 150 106 H62Z', '#a8d8c0') + P('M62 8 V106 M84 8 V106', 'none', 'stroke="#fff" stroke-width="7"') + C(122, 57, 12, '#ffd966', 'stroke-width="2"') },
    sofa: { n: '沙發', w: 166, h: 74, s: R(2, 2, 162, 70, '#f29a94', 16) + R(22, 24, 60, 42, '#f7b8b0', 8, 'stroke-width="2"') + R(84, 24, 60, 42, '#f7b8b0', 8, 'stroke-width="2"') + P('M22 22 H144', 'none', 'stroke-width="2"') + G(40, 44, .5, P('M0 -16 L16 0 L0 16 L-16 0Z', '#ffd966')) },
    cab: { n: '櫃子', w: 126, h: 62, s: R(2, 2, 122, 58, '#c48a55', 6) + R(9, 9, 108, 38, '#d9a566', 4, 'stroke-width="2"') + P('M63 9 V47', 'none', 'stroke-width="2"') + C(54, 53, 3, '#ffe48a', 'stroke-width="1.5"') + C(72, 53, 3, '#ffe48a', 'stroke-width="1.5"') + G(34, 27, 1, C(0, 0, 9, '#a8dc9c', 'stroke-width="2"')) },
    lamp: { n: '檯燈', w: 50, h: 50, s: C(25, 25, 22, '#ffe48a') + C(25, 25, 12, '#fffbe0', 'stroke-width="2"') },
    plant: { n: '盆栽', w: 54, h: 54, s: [0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="27" cy="13" rx="8" ry="13" fill="#8fce7c" transform="rotate(${a} 27 27)" stroke-width="2.4"/>`).join('') + C(27, 27, 7, '#c48a55', 'stroke-width="2"') }
  };
  function mvPlan(fx, fy, off = 0) {      // 房子的牆 [x,y,w,h];fx、fy = 左右、上下翻面,off = 裡面那道門往旁邊移
    const m = ([x, y, w, h]) => [fx ? 1024 - x - w : x, fy ? 870 - y - h : y, w, h];
    return { walls: [[236, 118, 768, 14], [236, 738, 768, 14], [990, 118, 14, 634], [236, 118, 14, 442], [236, 690, 14, 62], [250, 440, 50 + off, 14], [430 + off, 440, 104 - off, 14], [520, 440, 14, 298]].map(m), d1: m([236, 560, 14, 130]), d2: m([300 + off, 440, 130, 14]), hall: m([250, 454, 270, 284]), room: m([250, 132, 740, 606]), yard: m([0, 118, 236, 634]), wins: [[620, 112, 150, 20], [986, 420, 20, 140]].map(m), fx, fy, off };
  }
  const hitR = (a, b, p = 0) => a[0] < b[0] + b[2] + p && a[0] + a[2] > b[0] - p && a[1] < b[1] + b[3] + p && a[1] + a[3] > b[1] - p, frBox = it => { const f = FUR[it.k], q = it.r % 2, w = q ? f.h : f.w, h = q ? f.w : f.h; return [it.x - w / 2, it.y - h / 2, w, h]; }, mid = r => [r[0] + r[2] / 2, r[1] + r[3] / 2], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  function moveEnd(L, plan) {      // 看她怎麼擺:擋住門 → 擠成一團 → 沙發靠窗 → 中間空空的可以跳舞
    const at = k => { const i = L.find(q => q.k === k); return [i.x, i.y]; }, big = ['bed', 'sofa', 'cab'].map(at);
    if (L.some(i => hitR(frBox(i), plan.d2, 34))) return 'hurdle'; if (dist(big[0], big[1]) < 215 && dist(big[1], big[2]) < 215 || dist(big[0], big[1]) + dist(big[0], big[2]) + dist(big[1], big[2]) < 620) return 'nest';
    if (plan.wins.some(w => dist(mid(w), big[1]) < 165)) return 'view'; return 'dance';
  }
  const planArt = (p, floor = 1) => `${floor ? R(...p.room, '#f3dcb4', 0, NS) + P(Array.from({ length: 9 }, (_, i) => `M${p.room[0]} ${p.room[1] + 60 * (i + 1)} h${p.room[2]}`).join(' '), 'none', 'stroke="#e2c594" stroke-width="2"') + R(...p.hall, '#d8e6ea', 0, NS) : ''}${p.walls.map(w => R(...w, '#a98468', 3)).join('')}${p.wins.map(w => R(...w, '#cdeaf5', 4)).join('')}`;
  const homeArt = h => { const p = mvPlan(h.fx, h.fy, h.off); return `<svg viewBox="${p.fx ? 14 : 230} 110 780 650" width="100%" height="100%"><g fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${planArt(p)}${h.L.map(i => { const f = FUR[i.k]; return `<g transform="translate(${i.x} ${i.y}) rotate(${i.r * 90}) translate(${-f.w / 2} ${-f.h / 2})">${f.s}</g>`; }).join('')}</g><svg x="${h.L[0].x - 45}" y="${h.L[0].y - 100}" width="90" height="124" viewBox="0 0 160 220">${npc('rabbit', { mood: 'happy', wear: T.wear.rabbit })}</svg></svg>`; };
  const homeSign = h => svg(70, 62, R(4, 14, 62, 40, '#fffdf4', 8) + P('M20 14 L35 3 L50 14', 'none') + `<svg x="17" y="16" width="36" height="36" viewBox="0 0 64 64">${{ hurdle: ICN.star, nest: ICN.heart, view: DO.eye, dance: DO.note }[h.e]}</svg>`, 2.6);
  JOB.move = {
    n: '兔子搬家', at: 'house', sx: 260, whos: ['rabbit'], money: 30, know: ['liftHeavy'], food: ['radish', 'apple', 'wheat', 'corn'], mat: ['cloth', 'wool', 'button', 'ribbon'],
    bill: ['我要搬新家了！沙發好大，門好小，誰來救救沙發？', '想把家裡換一個樣子，需要一個會想辦法的人。', '新床送到門口了，可是它不願意自己走進去。'], asks: ['我的新沙發卡在門口外面了！你可以幫我搬進去嗎？', '我想換一種擺法，睡起來才會做新的夢。你來幫我擺好不好？'], sos: ['哎呀！沙發轉來轉去都進不去，我快被它擠扁了！', '床在門外面，我在門裡面，今天晚上怎麼睡呀？'],
    ends: {
      hurdle: { t: '家裡的跳高比賽', r: '門口被擋住了，蹦蹦乾脆每次都跳過去。牠說這樣天天都能練習跳高！', m: '你幫我擺的家好好玩，我每天進門都要跳一次，現在跳得超高！' }, nest: { t: '暖呼呼的小窩', r: '家具通通靠在一起，朋友也擠成一團。蹦蹦說，冬天一定很溫暖。', m: '我的床、沙發和櫃子都擠在一起，伸手就拿得到餅乾，太棒了！' },
      view: { t: '窗邊的特等座位', r: '蹦蹦坐在窗邊的沙發上看風景，花園鰻也從窗外跟牠打招呼。', m: '我每天早上都坐在窗邊的沙發上，跟花園鰻說早安。' }, dance: { t: '客廳變成舞池', r: '中間空出好大一塊地方，蹦蹦馬上把朋友找來一起跳舞！', m: '客廳好寬，昨天晚上我們又跳舞了，樓下的螞蟻都在鼓掌。' }
    },
    run(J) {
      const p = mvPlan(J.o.fx != null ? J.o.fx : rnd(2), J.o.fy != null ? J.o.fy : rnd(2), J.o.off != null ? J.o.off : rnd(3) * 30), yx = p.fx ? 906 : 118, up = p.fy;
      const sr = rnd(2), cr = rnd(2), Y = y => up ? 870 - y : y, xs = sr ? (cr ? [50, 330] : [46, 296]) : (cr ? [-60, 408] : [0, 390]), sm = sr === cr ? [[-46, 470], [46, 470]] : [[20, 390], [80, 390]];      // 一開始放在院子裡,方向隨機
      const L = [['bed', 0, 0, 200], ['sofa', sr, sr ? -62 : 0, sr ? 352 : 306], ['cab', cr, ...xs], ['lamp', 0, ...sm[0]], ['plant', 0, ...sm[1]]].map(([k, r, x, y]) => ({ k, r, x: yx + x, y: Y(y) }));
      J.fresh(`<div class="mvy" style="position:absolute;inset:0"><svg viewBox="0 0 1024 768" width="1024" height="768"><g fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${A.flowers(yx - 60, up ? 300 : 700, ['#ff9db8', '#ffd24d', '#fff'], 4)}${planArt(p)}${R(...p.d1, '#e9c79a', 0, 'stroke-dasharray="6 6" stroke-width="2"')}${R(...p.d2, '#e9c79a', 0, 'stroke-dasharray="6 6" stroke-width="2"')}</g></svg></div>`);
      const bun = actor(J.b, 'rabbit', mid(p.hall)[0], mid(p.hall)[1] + 40, 66, { mood: 'ok' }); let bump = 0, told = 0; J.hint('拖著搬進去；點一下，家具會轉方向');
      const all = () => L.every(i => { const b = frBox(i), r = p.room; return b[0] > r[0] - 4 && b[1] > r[1] - 4 && b[0] + b[2] < r[0] + r[2] + 4 && b[1] + b[3] < r[1] + r[3] + 4 && !hitR(b, p.hall, -6); });
      const free = (it, b = frBox(it)) => !p.walls.some(w => hitR(b, w)) && !L.some(q => q !== it && !hitR(frBox(q), p.yard, -4) && hitR(b, frBox(q), -3)) && b[0] > -40 && b[1] > 70 && b[0] + b[2] < 1064 && b[1] + b[3] < 790;
      const ouch = it => { const n = performance.now(); if (n - bump < 1100) return; bump = n; SND.no(); it.in.animate([{ transform: it.in.style.transform }, { transform: it.in.style.transform + ' scale(.94)' }, { transform: it.in.style.transform }], { duration: 220 }); bun.set({ mood: 'pain' }); bun.say(pick1(['哎呀！', '哇，撞到了！', '哇！換個方向？', '牆壁說會痛！', '等等等等！'])); wait(900).then(() => bun.e.isConnected && bun.set({ mood: 'ok' })); };
      const draw = it => { place(it.e, it); it.in.style.transform = `rotate(${it.r * 90}deg)`; };
      L.forEach(it => {
        const f = FUR[it.k]; it.e = el(`<div class="fur" data-k="${it.k}"><div style="left:${-f.w / 2}px;top:${-f.h / 2}px;width:${f.w}px;height:${f.h}px">${svg(f.w, f.h, f.s, 3)}</div></div>`, J.b); it.in = it.e.firstChild; draw(it); let ox, oy;
        drag(it.in, {
          down(x, y) { ox = it.x - x; oy = it.y - y; it.e.classList.add('up'); SND.pop(); if (!told) { told = 1; toast(NK.liftHeavy, 4200, ICN.book); } },
          move(x, y) {      // 一小步一小步走,撞到牆就停在牆邊,還可以貼著牆滑
            const tx = x + ox, ty = y + oy, n = Math.ceil(Math.max(Math.abs(tx - it.x), Math.abs(ty - it.y)) / 5); let bx = 0, by = 0;
            for (let i = 0; i < n; i++) { const sx = (tx - it.x) / (n - i), sy = (ty - it.y) / (n - i), px0 = it.x, py0 = it.y; it.x += sx; if (!free(it)) { it.x = px0; bx = 1; } it.y += sy; if (!free(it)) { it.y = py0; by = 1; } }
            if (bx && Math.abs(tx - it.x) > 26 || by && Math.abs(ty - it.y) > 26) ouch(it); draw(it); const b = frBox(it); bun.at(clamp(it.x + (p.fx ? 1 : -1) * (b[2] / 2 + 20), 40, 984), it.y + 40);
          },
          up(x, y, mv) {
            it.e.classList.remove('up'); if (mv < 12) { const o = { ...it }; it.r = (it.r + 1) % 4; let ok = 0; for (const [dx, dy] of [[0, 0], [30, 0], [-30, 0], [0, 30], [0, -30], [55, 0], [-55, 0], [0, 55], [0, -55]]) { it.x = o.x + dx; it.y = o.y + dy; if (free(it)) { ok = 1; break; } } if (!ok) { it.x = o.x; it.y = o.y; it.r = o.r; ouch(it); } else SND.pull(); draw(it); }
            if (all() && !J.sc.querySelector('.jgo')) { J.hint('想怎麼擺都可以，擺好再按按鈕'); J.done('擺好了，請蹦蹦進來住', () => live()); } else if (!all()) { J.undone(); }
          }
        });
      });
      async function live() {
        J.undone(); J.hint(''); J.b.classList.add('lock'); const e = moveEnd(L, p), g = k => L.find(i => i.k === k), near = (a, b, n) => dist([g(a).x, g(a).y], [g(b).x, g(b).y]) < n; S().works.home = { fx: p.fx, fy: p.fy, off: p.off, e, L: L.map(({ k, r, x, y }) => ({ k, r, x, y })) };
        bun.set({ mood: 'happy' }).at(mid(p.d1)[0], mid(p.d1)[1] + 40); await bun.go(mid(p.hall)[0], mid(p.hall)[1] + 40, 800); await bun.go(mid(p.d2)[0], mid(p.d2)[1] + 30, 700);
        if (e === 'hurdle') { bun.say('咦？門口有東西耶。', 1500); await J.wait(1300); }
        const go = (k, dy = 26) => bun.go(g(k).x, g(k).y + dy, 900);
        await go('bed'); bun.set({ mood: 'sleep' }); bun.say(near('bed', 'lamp', 170) ? '睡前可以開燈看書！' : p.wins.some(w => dist(mid(w), [g('bed').x, g('bed').y]) < 190) ? '早上太陽會叫我起床。' : '床好軟，呼……', 1700); await J.wait(1600); bun.set({ mood: 'happy' });
        await go('sofa'); await bun.hop(2); bun.say(near('sofa', 'cab', 170) ? '坐著就拿得到餅乾！' : near('sofa', 'plant', 140) ? '旁邊有小樹陪我。' : '沙發彈彈的！', 1700); await J.wait(1500);
        const c = mid(p.room), fr = outOf(T.day).filter(i => i !== 'rabbit').slice(0, 3), Q = [], join = async (tx, ty) => { for (let i = 0; i < 3; i++) { const a = actor(J.b, fr[i], mid(p.d2)[0], mid(p.d2)[1] + 20, 62, { mood: 'happy' }); Q.push(a); a.go(tx[i], ty[i], 900); await J.wait(260); } await J.wait(900); };
        if (e === 'hurdle') { const d = mid(p.d2); await bun.go(d[0], d[1] + (p.fy ? -50 : 70), 700); for (let i = 0; i < 3; i++) { const y = bun.y, t = d[1] * 2 + 20 - y, m = (y + t) / 2; SND.pull(); bun.go(d[0], t, 460); await bun.an([{ transform: 'none' }, { transform: 'scale(1.45)' }, { transform: 'none' }], 460); bun.say(['嘿咻！', '再一次！', '新紀錄！'][i], 900); await J.wait(420); } await bun.spin(2); }
        else if (e === 'nest') { const q = [g('sofa').x, g('sofa').y]; await join([q[0] - 46, q[0] + 46, q[0]], [q[1] + 20, q[1] + 24, q[1] + 54]); await bun.go(q[0], q[1] + 6, 400); [bun, ...Q].forEach(a => a.set({ mood: 'sleep' })); bun.say('擠擠的，好溫暖喔。', 2200); SND.soft(); puff(q[0], q[1] - 40, ICN.heart, 8, 90); await J.wait(2100); }
        else if (e === 'view') { const w = p.wins.slice().sort((a, b) => dist(mid(a), [g('sofa').x, g('sofa').y]) - dist(mid(b), [g('sofa').x, g('sofa').y]))[0], m = mid(w), hz = w[2] > w[3], E2 = el(`<div class="peek" style="left:${m[0] - 32 + (hz ? 0 : p.fx ? -10 : 10)}px;top:${m[1] - (hz ? (p.fy ? 30 : 60) : 66)}px;width:64px;height:115px">${eelPic(T.eel, { mood: 'happy' })}</div>`, J.b); await go('sofa', 20); SND.eel(); E2.classList.add('on'); bun.set({ arm: 'wave' }); bun.say('早安，花園鰻！', 2200); puff(m[0], m[1], ICN.note, 6, 80); await J.wait(2300); }
        else { await bun.go(c[0], c[1], 700); await join([c[0] - 110, c[0] + 110, c[0] + 10], [c[1] + 40, c[1] + 40, c[1] + 100]); [392, 494, 587, 523, 659, 784].forEach((f, i) => tone(f, .2, 'triangle', i * .22, .1)); Q.forEach(a => a.dance(4)); puff(c[0], c[1] - 80, ICN.note, 8, 150); await bun.dance(4); }
        J.finish(e);
      }
    }
  };

  /* ========== 2 貨車裝箱:形狀不同的箱子疊進車廂,會往下掉。開車時看疊法:壓到軟的、頭重腳輕、球沒有卡好,都會發生好笑的事 ========== */
  const BX = {      // c 占的格子 [x,y](y 往上)、w 重量:h 重、f 怕壓、s 軟、b 會彈、n 普通
    books: { n: '一箱書', w: 'h', c: [[0, 0], [1, 0], [0, 1], [1, 1]], f: '#c48a55', i: R(-24, -4, 48, 13, '#f29a94', 2) + R(-20, -18, 42, 13, '#8fc6e8', 2) + R(-24, 10, 46, 13, '#a8dc9c', 2) }, stone: { n: '石頭擺飾', w: 'h', c: [[0, 0], [1, 0]], f: '#b9c6cc', i: P('M-26 14 Q-30 -10 -8 -16 Q18 -22 26 0 Q28 14 14 16 H-18Z', '#8f9aa4') }, iron: { n: '啞鈴', w: 'h', c: [[0, 0], [1, 0], [2, 0]], f: '#a8b0c8', i: P('M-26 0 H26', 'none', 'stroke-width="9"') + R(-40, -18, 14, 36, '#6a7080', 4) + R(26, -18, 14, 36, '#6a7080', 4) },
    piano: { n: '小鋼琴', w: 'h', c: [[0, 0], [1, 0], [2, 0], [0, 1]], f: '#8f78b4', i: R(-30, -2, 60, 18, '#fff', 2) + P('M-18 -2 V16 M-6 -2 V16 M6 -2 V16 M18 -2 V16', 'none', 'stroke-width="2"') + P('M-12 -2 v9 M0 -2 v9 M12 -2 v9', 'none', 'stroke-width="6"') },
    cake: { n: '蛋糕', w: 'f', c: [[0, 0], [1, 0]], f: '#ffe0ea', i: P('M-28 16 V-2 H28 V16Z', '#fff3dc') + P('M-28 -2 q7 9 14 0 q7 9 14 0 q7 9 14 0 q7 9 14 0 V-8 H-28Z', '#f29ab8', 'stroke-width="2"') + C(0, -15, 6, '#e5594f') }, glass: { n: '玻璃杯', w: 'f', c: [[0, 0]], f: '#e0f2f8', i: P('M-13 -18 H13 L8 4 Q0 10 -8 4Z M0 7 V18 M-10 19 H10', '#cdeaf5') }, vase: { n: '花瓶', w: 'f', c: [[0, 0], [0, 1]], f: '#fff0c8', i: P('M-8 -8 H8 Q6 0 14 10 Q18 28 0 30 Q-18 28 -14 10 Q-6 0 -8 -8Z', '#8fc6e8') + P('M0 -8 V-26', 'none', 'stroke="#4d8a2e"') + C(0, -30, 9, '#ff9db8') },
    pillow: { n: '枕頭', w: 's', c: [[0, 0], [1, 0]], f: '#fffaf0', i: P('M-32 -14 Q0 -22 32 -14 Q26 0 32 14 Q0 22 -32 14 Q-26 0 -32 -14Z', '#cfe3f7') + P('M-14 -4 q6 6 12 0 M4 -4 q6 6 12 0', 'none') }, teddy: { n: '大布偶', w: 's', c: [[0, 0], [0, 1]], f: '#ffe4c0', i: C(-11, -24, 7, '#c98f5c') + C(11, -24, 7, '#c98f5c') + C(0, -13, 16, '#d9a570') + E(0, 16, 17, 17, '#d9a570') + C(-5, -15, 2, INK) + C(5, -15, 2, INK) + E(0, -8, 5, 3.5, '#fff3dc', 'stroke-width="2"') },
    rug: { n: '捲起來的地毯', w: 'n', c: [[0, 0], [1, 0], [2, 0]], f: '#a8dc9c', i: R(-60, -14, 110, 28, '#f29a94', 12) + E(54, 0, 9, 14, '#fff3dc') + E(54, 0, 4, 7, '#f29a94', 'stroke-width="2"') }, coat: { n: '一箱衣服', w: 'n', c: [[0, 0], [1, 0], [1, 1]], f: '#f7c9a8', i: P('M-8 -14 L-22 -6 L-16 4 L-10 1 V18 H10 V1 L16 4 L22 -6 L8 -14 Q0 -6 -8 -14Z', '#8fc6e8') },
    ball: { n: '彈力球', w: 'b', c: [[0, 0]], f: '#fff6d8', i: C(0, 0, 21, '#e5706a') + P('M-20 -5 Q0 6 20 -5 M-5 -20 Q6 0 -5 20', 'none', 'stroke="#fff" stroke-width="4"') }
  };
  const BXW = { h: '很重', f: '怕壓', s: '軟軟的', b: '會彈跳', n: '普通重' }, CW = 7, CH = 4, CS = 74;
  const rotC = (c, r) => { let q = c.map(v => v.slice()); for (let i = 0; i < r % 4; i++) q = q.map(([x, y]) => [y, -x]); const mx = Math.min(...q.map(v => v[0])), my = Math.min(...q.map(v => v[1])); return q.map(([x, y]) => [x - mx, y - my]); };
  const boxArt = (k, r) => {      // 箱子:把格子連成一整塊,圖案不跟著轉,才看得懂是什麼
    const D = BX[k], c = rotC(D.c, r), w = Math.max(...c.map(v => v[0])) + 1, h = Math.max(...c.map(v => v[1])) + 1, H = new Set(c.map(v => v.join())), s = c.map(([x, y]) => { const X = x * CS, Y = (h - 1 - y) * CS, n = (a, b) => H.has([x + a, y + b].join()); return `<rect x="${X + (n(-1, 0) ? -1 : 3)}" y="${Y + (n(0, 1) ? -1 : 3)}" width="${CS - (n(-1, 0) ? -1 : 3) - (n(1, 0) ? -1 : 3)}" height="${CS - (n(0, 1) ? -1 : 3) - (n(0, -1) ? -1 : 3)}" fill="${D.f}" stroke="none"/>${n(-1, 0) ? '' : P(`M${X + 3} ${Y + (n(0, 1) ? 0 : 3)} V${Y + CS - (n(0, -1) ? 0 : 3)}`)}${n(1, 0) ? '' : P(`M${X + CS - 3} ${Y + (n(0, 1) ? 0 : 3)} V${Y + CS - (n(0, -1) ? 0 : 3)}`)}${n(0, 1) ? '' : P(`M${X + (n(-1, 0) ? 0 : 3)} ${Y + 3} H${X + CS - (n(1, 0) ? 0 : 3)}`)}${n(0, -1) ? '' : P(`M${X + (n(-1, 0) ? 0 : 3)} ${Y + CS - 3} H${X + CS - (n(1, 0) ? 0 : 3)}`)}`; }).join('');
    // 圖案放在最靠中間的那一格附近;直的長箱子把圖案轉 90 度
    const tall = h > w && ['iron', 'rug', 'cake', 'pillow'].includes(k), wide = w > h && ['vase', 'teddy'].includes(k), cx = c.reduce((a, v) => a + v[0], 0) / c.length, cy = c.reduce((a, v) => a + v[1], 0) / c.length, full = c.length === w * h, m = full ? [w * CS / 2, h * CS / 2] : (([x, y]) => [x * CS + CS / 2, (h - 1 - y) * CS + CS / 2])(c.slice().sort((a, b) => Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(b[0] - cx, b[1] - cy))[0]);
    return svg(w * CS, h * CS, s + G(m[0], m[1], k === 'piano' && !full ? .8 : 1, D.i, tall ? 90 : wide ? 90 : 0) + (D.w === 'f' ? G(w * CS - 17, 17, .5, P('M-10 -14 H10 L6 2 Q0 7 -6 2Z M0 5 V13 M-7 14 H7', '#fff')) : ''), 3);
  };
  // L = [{ k, r, x, y }];x、y 是左下角在哪一格。回傳結局和原因
  function packEnd(L) {
    const M = {}; L.forEach((b, i) => rotC(BX[b.k].c, b.r).forEach(([x, y]) => { M[(b.x + x) + ',' + (b.y + y)] = i; })); const over = i => new Set(rotC(BX[L[i].k].c, L[i].r).map(([x, y]) => M[(L[i].x + x) + ',' + (L[i].y + y + 1)]).filter(j => j != null && j !== i));
    const sq = L.map((b, i) => 'fs'.includes(BX[b.k].w) && [...over(i)].some(j => BX[L[j].k].w === 'h') ? i : -1).filter(i => i >= 0), hv = L.flatMap(b => BX[b.k].w === 'h' ? rotC(BX[b.k].c, b.r).map(v => b.y + v[1]) : []), av = hv.reduce((a, b) => a + b, 0) / (hv.length || 1);
    const bi = L.findIndex(b => b.k === 'ball'), b = L[bi], side = d => { const x = b.x + d; return x < 0 || x >= CW || M[x + ',' + b.y] != null; }, snug = !b || over(bi).size > 0 || side(-1) && side(1);
    return { e: sq.length ? 'squish' : av >= 1.6 ? 'sway' : !snug ? 'bounce' : 'steady', sq, bi };
  }
  const truckArt = () => svg(700, 420, P(`M0 14 H524 V330 H0Z`, '#ffe9b0') + R(6, 20, 518, 300, '#fff8e2', 0, 'stroke-width="2"') + `<g stroke="#ead9a8" stroke-width="2">${Array.from({ length: CW - 1 }, (_, i) => P(`M${6 + (i + 1) * CS} 24 V316`)).join('')}${Array.from({ length: CH - 1 }, (_, i) => P(`M6 ${20 + (i + 1) * CS + 2} H524`)).join('')}</g>` + P('M530 120 H610 L664 206 V330 H530Z', '#f29a94') + P('M548 138 H602 L640 204 H548Z', '#cdeaf5') + P('M0 330 H690 V352 H0Z', '#8a7a68') + R(660, 250, 14, 22, '#ffe48a', 4) + [110, 420, 600].map(x => C(x, 356, 38, '#5e5850') + C(x, 356, 17, '#d8d2c4')).join('') + P('M556 230 h20', 'none', 'stroke-width="5"'), 3.2);
  JOB.pack = {
    n: '貨車裝箱', at: 'gas', sx: 1980, whos: ['otter', 'squirrel', 'dog', 'owl'], money: 30, know: ['packHeavy'], food: ['egg', 'flour', 'lemon', 'pumpkin'], mat: ['cloth', 'button', 'shell', 'cone'],
    bill: ['要寄好多東西給朋友，誰會把箱子疊得漂亮？', '貨車來了，可是箱子有長的、短的、轉彎的，好難放！', '徵求疊箱子高手。裡面有蛋糕，請小心。'], asks: ['我要把這些東西送去給朋友，可是一直塞不進車子。你來幫我疊好不好？', '貨車等一下要出發，箱子還在地上排隊呢！'], sos: ['箱子倒了一地，我不知道誰該放在下面！', '哇，球又滾出來了！它是第三次逃走。'],
    ends: {
      steady: { t: '穩穩送到', r: '一路上叮叮咚咚，箱子一個也沒動。收到的朋友高興得抱住貨車！', m: '你疊的箱子好穩，朋友說連花瓶裡的花都沒有歪。' }, squish: { t: '新發明的扁扁點心', r: '軟軟的東西被壓扁了。大家看了看，決定叫它「扁扁特製版」，還搶著要。', m: '上次那個壓扁的箱子，朋友說很好笑，還拍照掛在牆上。' },
      sway: { t: '會跳舞的貨車', r: '重的東西在上面，車子一路搖來搖去。路邊的人跟著一起搖，變成了遊行！', m: '那天的貨車搖來搖去，大家都說是遊行，問我下次什麼時候辦。' }, bounce: { t: '球的大冒險', r: '球跳出車子，滾過半個小鎮，最後自己滾到朋友家門口，還比貨車早到。', m: '你記得那顆球嗎？它現在是朋友家的守門員。' }
    },
    run(J) {
      const X0 = 332, Y0 = 566, two = (a, n) => shuf(a).slice(0, n), hv = pick1([['books', 'stone'], ['iron', 'stone'], ['piano', 'stone'], ['books', 'iron']]), L = [...hv, ...two(['cake', 'glass', 'vase'], 2), pick1(['pillow', 'teddy']), pick1(['rug', 'coat']), 'ball'].map(k => ({ k, r: 0, in: 0 })), M = J.o.set ? J.o.set.map(k => ({ k, r: 0, in: 0 })) : shuf(L);
      J.fresh(`<div class="pkbg">${svg(1024, 704, P('M0 330 Q180 250 380 320 Q600 240 800 310 Q940 270 1024 300 V704 H0Z', '#bfe0ae', NS) + P('M0 560 H1024 V704 H0Z', '#c6c2ba', NS) + P('M0 560 H1024') + A.tree(990, 566, 1.1) + A.bush(330, 562, .9), 3)}</div><div class="pksh">${svg(312, 640, R(4, 4, 304, 630, '#e6c493', 14) + R(16, 16, 280, 606, '#fff3d6', 8, 'stroke-width="2"') + [164, 316, 468].map(y => R(8, y, 296, 12, '#d9a566', 3)).join(''))}</div><div class="pkrd">${svg(2200, 20, P('M0 10 H2200', 'none', 'stroke="#fffbe8" stroke-width="10" stroke-dasharray="80 60"'))}</div><div class="pkt" style="left:${X0 - 6}px;top:${Y0 - 316}px"><div class="pkt2">${truckArt()}</div></div><div class="pkl"></div>`);
      const T0 = $('.pkt', J.b), TB = $('.pkt2', J.b); J.hint('把箱子拖進車廂；點一下可以轉方向');
      const cells = (b, x = b.x, y = b.y) => rotC(BX[b.k].c, b.r).map(([a, c]) => [a + x, c + y]), occ = (b, x, y) => { const c = cells(b, x, y); return c.some(([a, r]) => a < 0 || a >= CW || r < 0) || M.some(o => o !== b && o.in && cells(o).some(([a, r]) => c.some(([p, q]) => p === a && q === r))); }, hOf = b => Math.max(...rotC(BX[b.k].c, b.r).map(v => v[1])) + 1, wOf = b => Math.max(...rotC(BX[b.k].c, b.r).map(v => v[0])) + 1;
      const slot = i => [[26, 124], [168, 124], [26, 276], [168, 276], [26, 428], [168, 428], [97, 582]][i];
      const put = (b, an) => { const h = hOf(b), w = wOf(b); b.e.classList.toggle('an', !!an); if (b.in) { b.e.style.transform = `translate(${X0 + b.x * CS}px,${Y0 - (b.y + h) * CS}px)`; } else { const [x, y] = slot(b.i), s = Math.min(.86, 134 / (Math.max(w, h) * CS)); b.e.style.transform = `translate(${x + (138 - w * CS * s) / 2}px,${y + (142 - h * CS * s)}px) scale(${s})`; } };
      const fall = () => { for (let t = 0, ch = 1; ch && t < 40; t++) { ch = 0; M.filter(b => b.in).sort((a, b) => a.y - b.y).forEach(b => { while (!occ(b, b.x, b.y - 1)) { b.y--; ch = 1; } }); } M.forEach(b => b.in && put(b, 1)); };
      const draw = b => { const w = wOf(b) * CS, h = hOf(b) * CS; b.e.style.width = w + 'px'; b.e.style.height = h + 'px'; b.e.innerHTML = `<div class="bxi">${boxArt(b.k, b.r)}</div>`; };
      const ready = () => { if (M.every(b => b.in)) { J.hint('都裝好了！想換位置還可以再搬'); J.done('出發', drive); } else J.undone(); };
      M.forEach((b, i) => {
        b.i = i; b.e = el(`<div class="bx" data-k="${b.k}"></div>`, J.b); draw(b); put(b); let ox, oy, was;
        drag(b.e, {
          down(x, y) { was = b.in; b.e.classList.remove('an'); b.e.classList.add('up'); const w = wOf(b) * CS, h = hOf(b) * CS, q = boxOf(b.e); ox = (x - q.x) / q.w * w; oy = (y - q.y) / q.h * h; SND.pop(); J.hint(`${BX[b.k].n}：${BXW[BX[b.k].w]}`); },
          move(x, y, dx, dy) { b.in = 0; b.e.style.transform = `translate(${x - ox}px,${y - oy}px)`; },
          up(x, y, mv) {
            b.e.classList.remove('up');
            if (mv < 12) { const r0 = b.r; b.r = (b.r + 1) % 4; b.in = was; if (was) { let ok = 0; for (const dx of [0, -1, 1, -2]) for (const dy of [0, 1, 2]) if (!ok && !occ(b, b.x + dx, b.y + dy) && b.y + dy + hOf(b) <= CH) { b.x += dx; b.y += dy; ok = 1; } if (!ok) { b.r = r0; SND.no(); } } draw(b); put(b); SND.pull(); fall(); return ready(); }
            const h = hOf(b), w = wOf(b), cx = clamp(Math.round((x - ox - X0) / CS), 0, CW - w), ry = Math.round((Y0 - (y - oy)) / CS) - h, q = x - ox + w * CS / 2;
            if (q > X0 - 20 && q < X0 + CW * CS + 40) { let r = clamp(ry, 0, CH - h); while (r + h <= CH && occ(b, cx, r)) r++; if (r + h <= CH) { b.in = 1; b.x = cx; b.y = r; while (!occ(b, b.x, b.y - 1)) b.y--; put(b, 1); noise(.12, .12, BX[b.k].w === 'h' ? .2 : .07, BX[b.k].w === 'h' ? 180 : 700); if (BX[b.k].w === 'h') wait(160).then(() => TB.animate([{ transform: 'none' }, { transform: 'translateY(7px)' }, { transform: 'none' }], 200)); fall(); return ready(); } toast('這裡放不下，換個地方試試看！'); }
            b.in = 0; put(b, 1); fall(); ready();
          }
        });
      });
      async function drive() {
        $('.pksh', J.b).animate([{ transform: 'none' }, { transform: 'translateX(-340px)' }], { duration: 700 / KIT.fast, fill: 'forwards' }); J.undone(); J.hint(''); J.b.classList.add('lock'); const r = packEnd(M), rd = $('.pkrd', J.b), bg = $('.pkbg', J.b); M.forEach(b => { b.e.classList.remove('an'); b.e.style.transform = `translate(${6 + b.x * CS}px,${316 - (b.y + hOf(b)) * CS}px)`; TB.appendChild(b.e); }); T0.animate([{ transform: 'none' }, { transform: 'translateX(-130px)' }], { duration: 900 / KIT.fast, fill: 'forwards', easing: 'ease-out' });
        rd.animate([{ transform: 'none' }, { transform: 'translateX(-1120px)' }], { duration: 2600 / KIT.fast, iterations: 3 }); bg.animate([{ transform: 'none' }, { transform: 'translateX(-60px)' }], { duration: 7800 / KIT.fast }); noise(1.4, 0, .06, 140); tone(90, 1.2, 'sawtooth', 0, .04);
        const bumpy = n => TB.animate([{ transform: 'none' }, { transform: 'translateY(-10px) rotate(-.8deg)' }, { transform: 'translateY(3px)' }, { transform: 'none' }], { duration: 420 / KIT.fast, iterations: n }), I = b => $('.bxi', b.e); bumpy(2); M.forEach(b => I(b).animate([{ transform: 'none' }, { transform: 'translateY(-7px)' }, { transform: 'none' }], { duration: 300 / KIT.fast, iterations: 3 })); await J.wait(1100);
        const F = shuf(outOf(T.day)).filter(i => i !== J.who), say = (t, x = 400, y = 230, ms = 1800) => bub(J.b, x, y, zh(t), ms);
        if (r.e === 'squish') { for (const i of r.sq) { const b = M[i]; I(b).style.transformOrigin = '50% 100%'; I(b).animate([{ transform: 'none' }, { transform: 'scale(1.12,.42)' }], { duration: 300, fill: 'forwards' }); const q = boxOf(b.e); say(BX[b.k].w === 's' ? '噗——' : '啪嘰！', q.x + q.w / 2, q.y, 1500); tone(300, .3, 'triangle', 0, .16, 90); puff(q.x + q.w / 2, q.y + 20, ICN.spark, 5, 60); await J.wait(1200); } }
        else if (r.e === 'sway') { TB.style.transformOrigin = '50% 90%'; TB.animate([{ transform: 'rotate(-5deg)' }, { transform: 'rotate(5deg)' }, { transform: 'rotate(-5deg)' }], { duration: 900 / KIT.fast, iterations: 5, easing: 'ease-in-out' }); for (let i = 0; i < 3; i++) { const a = actor(J.b, F[i], 1090, 700, 104, { mood: 'happy', arm: 'up' }); a.go(760 - i * 250 + 60, 716, 1200).then(() => a.dance(5)); } [330, 392, 440, 392, 330, 392, 440, 523].forEach((f, i) => tone(f, .2, 'square', .4 + i * .24, .04)); say('搖過來，搖過去！', 420, 200, 2600); await J.wait(3600); }
        else if (r.e === 'bounce') { const b = M[r.bi], q = boxOf(b.e); b.e.style.visibility = 'hidden'; const e = el(`<div class="fly" style="left:${q.x}px;top:${q.y}px;width:74px;height:74px">${svg(74, 74, G(37, 37, 1.3, BX.ball.i), 3)}</div>`, J.b), D = [660 - q.y, 0]; e.animate([{ transform: 'none' }, { transform: 'translate(-60px,-150px) rotate(-90deg)' }, { transform: `translate(-140px,${D[0] - 30}px) rotate(-180deg)` }, { transform: `translate(-60px,${D[0] - 220}px)` }, { transform: `translate(60px,${D[0] - 30}px) rotate(90deg)` }, { transform: `translate(260px,${D[0] - 160}px) rotate(200deg)` }, { transform: `translate(${1100 - q.x}px,${D[0] - 30}px) rotate(500deg)` }], { duration: 2800 / KIT.fast, fill: 'forwards' }); [0, .7, 1.4, 2.1].forEach(t => tone(420, .16, 'triangle', t, .14, 760)); say('球跳車了！', q.x, q.y - 10, 1500); const a = actor(J.b, F[0] === 'dog' ? 'dog' : F[0], -80, 716, 104, { mood: 'wow', arm: 'up' }); await J.wait(700); a.go(1100, 716, 2200); await J.wait(2400); }
        else { say('穩得像在睡覺一樣！', 400, 220, 1800); M.forEach(b => b.k === 'teddy' && puff(300, 400, ICN.heart)); await J.wait(1700); }
        const f = actor(J.b, F[4] || F[0], 1090, 706, 128, { mood: 'happy', arm: 'up' }); await f.go(880, 706, 900); f.say({ steady: '箱子都好好的，你太厲害了！', squish: '哈哈哈，它變得好扁！我喜歡。', sway: '我也要跟車子一起跳舞！', bounce: '你們看，球比你們還早到！' }[r.e], 2400); if (r.e === 'bounce') { const e = el(`<div class="fly" style="left:850px;top:500px;width:60px;height:60px">${svg(74, 74, G(37, 37, 1.3, BX.ball.i), 3)}</div>`, J.b); e.animate([{ transform: 'none' }, { transform: 'translateY(-70px)' }, { transform: 'none' }], { duration: 600, iterations: 4, easing: 'ease-in-out' }); } await f.hop(3); await J.wait(1100); J.finish(r.e);
      }
    }
  };

  /* ========== 3 設計飾品:聽心情和場合,到手作桌做一個;做好馬上戴著走一段路給大家看 ========== */
  const WISH = [      // k:想要的感覺。做成別的感覺也很好,只是演出不同
    { t: '我今天要上台唱歌，想要閃亮亮的，讓最後一排也看得到我！', k: 'shine' }, { t: '我等一下要去看星星，想要安靜一點的顏色，像晚上一樣。', k: 'calm' }, { t: '風吹得我脖子涼涼的，有沒有暖暖的東西可以戴？', k: 'warm' }, { t: '我要跟好久不見的朋友見面，想讓他一眼就認出我。', k: 'shine' },
    { t: '我今天有一點難過，想戴一個看了會笑的東西。', k: 'shine' }, { t: '我要去野餐，想看起來像一朵花。', k: 'flower' }, { t: '我要拍照，照片會放在牆上很久很久。', k: 'calm' }, { t: '我要去種菜，想戴著春天出門。', k: 'flower' }
  ];
  const feelOf = i => { const D = (i.deco || []).length, B = i.beads || [], cool = c => { const n = parseInt((c || '#fff').slice(1), 16); return (n & 255) > (n >> 16 & 255) + 8; }; return { flower: i.type === 'crown' || (i.deco || []).some(d => 'flower leaf'.includes(d.k)), shine: D >= 2 || B.length >= 5 || ['star', 'dot', 'tie'].includes(i.pat) || i.type === 'party' || i.type === 'bell', calm: D < 2 && (!i.pat || ['plain', 'stripe'].includes(i.pat)) && cool((i.c || [])[0]), warm: ['scarf', 'beanie', 'bandana'].includes(i.type) }; };
  const craftEnd = (i, k) => feelOf(i)[k] ? 'match' : (i.deco || []).length + (i.beads || []).length >= 3 || feelOf(i).shine ? 'crowd' : 'own';
  // 手作桌還沒載入時用的簡單版:種類、兩個顏色、花紋、小裝飾
  function miniCraft(o) {
    const CL = ['#f29a94', '#ffd24d', '#a8dc9c', '#8fc6e8', '#c8a8e8', '#fffaf0', '#6f86b8', '#f7b8d0'], i = { id: uid(), type: o.type || 'scarf', n: '', c: ['#f29a94', '#fffaf0', '#ffd24d'], pat: 'stripe', deco: [], beads: ['#f29a94', '#ffd24d', '#8fc6e8', '#ffd24d', '#f29a94'].map(c => ({ k: 'ball', c })) }; let made = 0;
    const W = tw({ t: '手作桌', w: 900, h: 640, onClose: () => { if (!made) o.done(null); } }), b = W.el, draw = () => {
      b.innerHTML = `<div class="mcv">${npc(o.who, { wear: { [CRAFT_AT[i.type]]: i }, mood: 'happy' })}</div><div class="mcr"><div class="mcl">${['scarf', 'bandana', 'beads', 'crown', 'bow', 'beanie'].map(t => `<button data-t="${t}" class="${t === i.type ? 'on' : ''}">${craftIcon({ ...i, type: t })}</button>`).join('')}</div><div class="mcl">${CL.map(c => `<button class="cl" data-c="${c}" style="background:${c}"></button>`).join('')}</div><div class="mcl">${['plain', 'stripe', 'dot', 'check', 'star'].map(p => `<button data-p="${p}" class="${p === i.pat ? 'on' : ''}">${craftIcon({ ...i, type: 'bandana', pat: p, deco: [] })}</button>`).join('')}</div><div class="mcl">${['flower', 'star', 'heart', 'leaf'].map(k => `<button data-d="${k}">${svg(40, 40, decoPic(k, '#ff9db8', 20, 20, 1.6))}</button>`).join('')}<button data-d="">${ICN.x}</button></div></div><div class="mcg">${btn('做好了', 'g', ICN.ok)}</div>`;
      $$('[data-t]', b).forEach(e => tap(e, () => { i.type = e.dataset.t; SND.pop(); draw(); })); $$('[data-c]', b).forEach(e => tap(e, () => { i.c = [e.dataset.c, i.c[0], i.c[1]]; i.beads.forEach((q, n) => { if (n % 2) q.c = e.dataset.c; }); SND.pop(); draw(); })); $$('[data-p]', b).forEach(e => tap(e, () => { i.pat = e.dataset.p; SND.pop(); draw(); })); $$('[data-d]', b).forEach(e => tap(e, () => { if (e.dataset.d) { i.deco.push({ k: e.dataset.d, c: pick1(CL.slice(0, 5)) }); if (i.deco.length > 5) i.deco.shift(); } else i.deco = []; SND.pop(); draw(); }));
      tap($('.mcg .bt', b), () => { made = 1; i.n = CRAFT_N[i.type]; T.craft.push(i); save(); W.close(); o.done(i); });
    }; draw();
  }
  const openCraft = o => typeof CRAFT !== 'undefined' && CRAFT.open ? CRAFT.open(o) : miniCraft(o);
  const crowdOf = (J, n, no = []) => shuf(outOf(T.day)).filter(i => i !== J.who && !no.includes(i)).slice(0, n);
  const roomBg = (wall, floor, s = '') => `<div class="rbg">${svg(1024, 704, R(0, 0, 1024, 470, wall, 0, NS) + s + R(0, 470, 1024, 234, floor, 0, NS) + P('M0 470 H1024') + P(Array.from({ length: 9 }, (_, i) => `M${i * 130 - 10} 704 L${i * 118 + 40} 470`).join(' '), 'none', 'stroke="#00000018" stroke-width="2"'), 3)}</div>`;
  JOB.craft = {
    n: '設計飾品', at: 'cloth', whos: ['cat', 'otter', 'owl', 'granny', 'pangolin', 'squirrel', 'bear', 'dog', 'frog', 'bun'], money: 25, know: [], food: ['apple', 'berry', 'tomato', 'egg'], mat: ['ribbon', 'bead', 'button', 'flower', 'feather', 'shell'],
    bill: ['我想戴一個全世界只有一個的東西。', '今天是特別的日子，可是我的打扮很不特別。', '徵求設計師！心情會告訴你該做什麼。'], asks: ['你做的東西都好好看，可以幫我做一個嗎？', '我照鏡子照了好久，總覺得少了一樣東西。你幫我想想看！'],
    ends: {
      match: { t: '就是這個感覺！', r: '和心裡想的一模一樣。牠戴著走過整條街，每一步都像在跳舞。', m: '你做的東西，就像會讀我的心一樣。我要戴很久很久。' }, crowd: { t: '全街的人都來看', r: '實在太顯眼了，大家圍成一圈，問你能不能也幫他們做一個。', m: '那天大家圍著我看，我的臉都紅了，可是好開心！' }, own: { t: '意外的新造型', r: '和原本想的不一樣，可是牠越看越喜歡，還自己想出了新的站法。', m: '本來沒想過要這樣戴，現在不戴反而不習慣了。' }
    },
    async run(J) {
      const w = J.o.wish != null ? WISH[J.o.wish] : pick1(WISH);
      J.fresh(roomBg('#f1e4f7', '#d9c3e6', G(120, 60, 1, R(0, 0, 210, 330, '#fff', 105) + P('M40 220 L120 90 M70 270 L170 110', 'none', 'stroke="#d8eef5" stroke-width="12"') + P('M0 330 h210', 'none', 'stroke-width="8"')) + G(690, 90, 1, P('M0 10 H250 M20 10 V0 M230 10 V0', 'none', 'stroke-width="6"') + ['#f29a94', '#8fc6e8', '#ffd966', '#a8dc9c'].map((c, i) => P(`M${20 + i * 56} 20 L${8 + i * 56} 40 V${130 + i % 2 * 30} H${56 + i * 56} V40 L${44 + i * 56} 20 Q${32 + i * 56} 34 ${20 + i * 56} 20Z`, c)).join('')) + R(420, 380, 220, 90, '#c5aed6', 8) + R(410, 366, 240, 20, '#e3d3ee', 6)));
      const a = actor(J.b, J.who, 512, 660, 190, { mood: 'ok', arm: 'cheek' }); await J.wait(200); await J.talk(J.who, w.t);
      const done = i => { if (!i) return ask(); if (!CRAFT_AT[i.type]) { toast('這是卡片，不能戴。再挑一個可以戴的吧！'); return ask(); } wearOn(J.who, i); show(i); };
      const ask = () => { J.hint('做一個新的，或從做好的東西裡挑一個'); $$('.crb', J.b).forEach(e => e.remove()); const c = T.craft.filter(i => CRAFT_AT[i.type]), r = el(`<div class="crb">${btn('去手作桌做一個', '', JIC.craft)}${c.length ? btn('從做好的裡面挑', 'w', ICN.bag) : ''}</div>`, J.b), B = $$('.bt', r); tap(B[0], () => { SND.pop(); openCraft({ who: J.who, done: i => J.sc.isConnected && done(i) }); }); if (B[1]) tap(B[1], async () => { const L = c.slice(-8), k = await J.choose('挑一個做好的東西', L.map(i => ({ t: i.n || CRAFT_N[i.type], pic: craftIcon(i) }))); if (k >= 0) done(L[k]); }); };
      const show = async i => {
        const e = craftEnd(i, w.k), F = crowdOf(J, 4); J.hint(''); $$('.crb', J.b).forEach(q => q.remove()); a.set({ mood: 'wow', arm: 'up', wear: T.wear[J.who] }); SND.ok(); puff(512, 440, ICN.spark, 8, 130); a.say(e === 'own' ? '哇……我沒想過可以這樣！' : '哇！', 1500); await a.hop(2); await J.wait(600);
        J.fresh(`<div class="cwk">${A.doc(1024, 704, R(0, 0, 1024, 704, '#cfeaf5', 0, NS) + A.cloud(120, 110, 1.2) + A.cloud(700, 80, 1) + P('M0 400 Q250 330 520 380 T1024 360 V704 H0Z', '#bfe0ae', NS) + A.tree(90, 470, 1.4) + A.tree(940, 470, 1.3, '#a8d678') + A.bush(420, 470, 1.2) + A.bush(640, 470, .9) + R(0, 470, 1024, 234, '#f3e4c0', 0, NS) + P('M0 470 H1024') + P('M-20 640 L160 520 H870 L1044 640Z', '#f7c3cf') + P('M20 640 L190 528 H840 L1000 640', 'none', 'stroke="#fff" stroke-dasharray="14 12"'))}</div>`);
        const m = actor(J.b, J.who, 90, 670, 170, { mood: 'happy', arm: 'wave', wear: T.wear[J.who] }), Q = F.map((id, k) => actor(J.b, id, 200 + k * 205, 520, 104, { mood: 'ok' })); await m.go(400, 670, 1500);
        Q.forEach(q => q.set({ mood: 'wow' })); if (e === 'match') { [523, 659, 784, 659, 880].forEach((f, k) => tone(f, .18, 'triangle', k * .16, .1)); m.say({ shine: '我會發光了！', calm: '像晚上的天空一樣。', warm: '好溫暖喔！', flower: '我開花了！' }[w.k], 1700); await m.spin(2); await m.go(720, 670, 1200); m.set({ arm: 'up' }); puff(720, 480, { flower: ITEM.flower.ic, warm: ICN.heart, calm: ICN.star, shine: ICN.spark }[w.k], 9, 160); Q.forEach(q => { q.set({ mood: 'happy', arm: 'up' }); q.hop(3); }); await m.dance(2); }
        else if (e === 'crowd') { await m.go(520, 670, 600); await Promise.all(Q.map((q, k) => q.go(270 + k * 165, [600, 560, 560, 600][k], 700))); Q[0].say('好亮！', 1500); await J.wait(500); Q[3].say('我也要一個！', 1700); m.set({ arm: 'cheek' }); await J.wait(700); Q[1].say(`<span class="sbi">${craftIcon(i)}</span>`, 1600); await Promise.all(Q.map(q => q.hop(3))); await J.wait(700); }
        else { m.say('這樣站好像不錯……', 1500); await J.wait(900); for (const [ar, md] of [['cheek', 'ok'], ['up', 'wow'], ['hold', 'happy'], ['wave', 'happy']]) { m.set({ arm: ar, mood: md }); SND.pop(); el('<div class="flash"></div>', J.b); await J.wait(520); } Q.forEach(q => q.set({ mood: 'happy', arm: 'cheek' })); Q[2].say('學起來！', 1500); await J.wait(1300); }
        await J.wait(500); J.finish(e);
      }; ask();
    }
  };

  /* ========== 4 餐盤擺盤:擺成什麼樣子,客人就有什麼反應。照片會貼在小餐館的窗戶上 ========== */
  function plateTags(L) {      // L = [{ id, x, y, s }],x、y 是 0~1
    const n = L.length, up = L.filter(i => i.y < .47), dn = L.filter(i => i.y > .56 && Math.abs(i.x - .5) < .2), pair = up.some((a, k) => up.some((b, j) => j > k && Math.abs(a.y - b.y) < .13 && Math.abs(a.x + b.x - 1) < .24 && Math.abs(a.x - b.x) > .16)), tidy = n > 3 && L.every(a => Math.abs(a.x - .5) < .09 || L.some(b => b !== a && Math.abs(a.x + b.x - 1) < .14 && Math.abs(a.y - b.y) < .14));
    return { face: pair && dn.length > 0 && n < 9, lots: n >= 9, few: n <= 3, tidy, colors: new Set(L.map(i => i.id)).size };
  }
  const plateSvg = L => `<svg viewBox="0 0 400 300" width="100%" height="100%"><g fill="none" stroke="${INK}" stroke-width="4">${E(200, 150, 190, 138, '#fffdf6')}${E(200, 150, 150, 106, '#fbf3e0', 'stroke-width="2"')}</g>${L.map(i => `<svg x="${i.x * 400 - 34 * i.s}" y="${i.y * 300 - 34 * i.s}" width="${68 * i.s}" height="${68 * i.s}" viewBox="0 0 48 48">${ITEM[i.id] ? ITEM[i.id].ic : ''}</svg>`).join('')}</svg>`;
  function miniPlate(o) {      // 農場的擺盤還沒載入時用
    let made = 0; const W = tw({ t: '把菜擺上盤子', w: 960, h: 660, onClose: () => { if (!made) o.done(null); } }), b = W.el, L = []; b.innerHTML = `<div class="mpp">${plateSvg([])}</div><div class="mpt">${o.items.map(i => `<div class="mpi" data-i="${i}">${ITEM[i].ic}</div>`).join('')}</div><div class="mcg">${btn('上菜', 'g', ICN.ok)}</div>`;
    const bx = () => boxOf($('.mpp', b)), wire = (e, it) => { let sz = 78 * it.s; const pos = (x, y) => { const q = boxOf(b); e.style.left = x - q.x - sz / 2 + 'px'; e.style.top = y - q.y - sz / 2 + 'px'; }; e._p = pos; drag(e, { down() { e.style.zIndex = 50; SND.pop(); }, move: pos, up(x, y, mv) { e.style.zIndex = ''; const q = bx(); if (mv < 10) { it.s = it.s > 1.3 ? .7 : it.s + .3; sz = 78 * it.s; e.style.width = e.style.height = sz + 'px'; } const u = (x - q.x) / q.w, v = (y - q.y) / q.h; if (Math.hypot((u - .5) / .5, (v - .5) / .5) > 1) { e.remove(); const k = L.indexOf(it); if (k >= 0) L.splice(k, 1); return; } it.x = u; it.y = v; pos(x, y); if (!L.includes(it)) L.push(it); } }); };
    $$('.mpi', b).forEach(s => drag(s, { down(x, y) { const it = { id: s.dataset.i, x: 0, y: 0, s: 1, r: 0 }, e = el(`<div class="mpf">${ITEM[it.id].ic}</div>`, b); s._e = e; s._it = it; wire(e, it); e._p(x, y); SND.pop(); }, move(x, y) { s._e._p(x, y); }, up(x, y) { const q = bx(), it = s._it, u = (x - q.x) / q.w, v = (y - q.y) / q.h; if (Math.hypot((u - .5) / .5, (v - .5) / .5) > 1) return s._e.remove(); it.x = u; it.y = v; L.push(it); SND.ok && tone(500 + L.length * 40, .08); } }));
    tap($('.mcg .bt', b), () => { if (!L.length) { toast('盤子還是空的，放一點菜吧！'); return; } made = 1; W.close(); o.done({ items: L, svg: plateSvg(L), tags: plateTags(L) }); });
  }
  const plateEnd = t => t.face ? 'face' : t.lots ? 'tower' : t.few ? 'tiny' : t.tidy ? 'tidy' : 'party';
  JOB.plate = {
    n: '餐盤擺盤', at: 'cafe', whos: ['bear', 'cat', 'owl', 'bun', 'otter', 'rabbit', 'frog', 'granny'], money: 25, know: [], food: ['tomato', 'egg', 'mush', 'scallion', 'corn', 'milk'], mat: ['cloth', 'flower', 'button', 'shell'],
    bill: ['小餐館今天很忙，找人幫忙把菜擺得漂漂亮亮！', '有一位客人說：「我要吃會說話的菜。」誰會做？', '盤子洗好了，菜也煮好了，只差一個會擺的人。'], asks: ['我肚子好餓，可是我想吃好看的。你可以幫我擺盤嗎？', '老闆說今天可以請朋友擺盤，我想請你！'],
    ends: {
      face: { t: '盤子對我笑', r: '客人和盤子裡的臉互相看了好久，兩個人的表情一模一樣！', m: '上次那盤菜會笑，我吃之前還跟它說了謝謝。' }, tower: { t: '高高的美食山', r: '好多好多菜！客人決定先繞著它走一圈，再從山頂開始吃。', m: '你擺的那盤菜好大一座，我吃了三次才爬到山腳。' }, tiny: { t: '小小的大餐', r: '盤子裡只有一點點，客人拿出放大鏡，一口吃了十分鐘。', m: '那盤小小的菜，我每一口都記得味道。' },
      tidy: { t: '左右一樣的魔術', r: '兩邊擺得一模一樣，客人從左邊吃一口，就一定要從右邊也吃一口。', m: '左邊一口，右邊一口，那天我吃得好公平。' }, party: { t: '顏色大遊行', r: '五顏六色的菜好像在盤子裡跳舞，客人忍不住也跟著跳了起來。', m: '那盤菜好多顏色，我現在看到彩虹就會肚子餓。' }
    },
    async run(J) {
      J.fresh(roomBg('#ffe9d2', '#d9a97c', R(90, 80, 240, 210, '#cdeaf5', 12) + P('M210 80 V290 M90 185 H330', 'none', 'stroke-width="5"') + P('M80 70 H340 Q330 150 280 74 M80 70 Q90 150 140 74', '#f7b8b0') + R(690, 100, 220, 14, '#c98f72', 4) + [710, 770, 830].map((x, i) => R(x, 58 + i * 6, 36, 42 - i * 6, ['#f29a94', '#8fc6e8', '#ffd966'][i], 5)).join('') + P('M512 0 V60 M470 90 Q470 56 512 56 Q554 56 554 90Z', '#ffd966')));
      const a = actor(J.b, J.who, 512, 560, 190, { mood: 'ok' }); el(`<div class="tbl">${svg(760, 230, E(380, 62, 370, 58, '#fffdf6') + P('M10 62 V120 Q30 150 60 122 Q90 156 130 130 Q170 162 220 136 Q270 166 320 138 Q380 168 440 138 Q490 166 540 136 Q590 162 630 130 Q670 156 700 122 Q730 150 750 120 V62 Q740 118 380 120 Q20 118 10 62Z', '#f7b8b0'), 3)}</div><div class="tpl"></div>`, J.b); el('<div class="tpl"></div>', J.b);
      const want = pick1(['我今天想吃好笑的東西！', '我肚子好餓，餓到可以吃下一座山。', '我想慢慢吃，把每一口都記住。', '我心情灰灰的，想看好多顏色。', '我喜歡整整齊齊的東西。', '你想怎麼擺都好，我相信你！']); await J.wait(200); await J.talk(J.who, want);
      const items = shuf(['tomato', 'egg', 'corn', 'mush', 'scallion', 'sweet', 'radish', 'lemon', 'berry', 'pumpkin']).slice(0, 7), ask = () => { $$('.crb', J.b).forEach(e => e.remove()); const r = el(`<div class="crb">${btn('開始擺盤', '', JIC.plate)}</div>`, J.b); tap(r, () => { SND.pop(); (window.PLATE && PLATE.open ? PLATE : { open: miniPlate }).open({ who: J.who, items, t: '把菜擺上盤子', done: q => { if (!J.sc.isConnected) return; if (!q) return ask(); r.remove(); serve(q); } }); }); };
      const serve = async q => {
        const t = q.tags || plateTags(q.items), e = plateEnd(t), pl = $('.tpl', J.b); S().works.plate = { svg: q.svg || plateSvg(q.items) }; pl.innerHTML = S().works.plate.svg; pl.classList.add('on'); SND.bell(); a.set({ mood: 'wow', arm: 'up' }); await J.wait(900); if (t.flag) { a.say('上面還有一面小旗子！', 1300); await J.wait(1200); }
        const sh = pl.animate.bind(pl); if (e === 'face') { a.set({ mood: 'happy', arm: 'cheek' }); a.say('它在對我笑！', 1700); sh([{ transform: 'none' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(7deg)' }, { transform: 'none' }], { duration: 700, iterations: 4 }); await a.dance(4); a.say('嗨，你好，我要開動囉。', 1700); await J.wait(1500); }
        else if (e === 'tower') { a.say('好、好高的山！', 1500); await J.wait(1000); await a.go(180, 580, 900); a.set({ mood: 'wow' }); a.e.style.zIndex = 900; await a.go(850, 720, 1300); a.e.style.zIndex = 560; await a.go(512, 560, 800); a.set({ mood: 'happy', arm: 'up' }); a.say('我準備好了，從山頂開始！', 1700); await a.hop(3); await J.wait(700); }
        else if (e === 'tiny') { a.set({ mood: 'ok', arm: 'hold' }); const g = el(`<div class="mag">${svg(160, 200, C(70, 70, 60, '#d9f1fa', 'fill-opacity=".45"') + P('M112 114 L150 186', 'none', 'stroke-width="18"') + P('M113 116 L149 184', 'none', 'stroke="#c48a55" stroke-width="11"'), 5)}</div>`, J.b); a.say('我看到了，它在這裡！', 1700); await J.wait(1900); g.remove(); a.set({ mood: 'sleep' }); a.say('嗯……好好吃……', 1800); await J.wait(1700); }
        else if (e === 'tidy') { for (let i = 0; i < 4; i++) { await a.go(i % 2 ? 610 : 414, 560, 420); a.say(i % 2 ? '右邊一口！' : '左邊一口！', 700); SND.pop(); await J.wait(380); } await a.go(512, 560, 400); a.set({ mood: 'happy', arm: 'up' }); await a.spin(2); }
        else { a.set({ mood: 'happy', arm: 'up' }); const F = crowdOf(J, 2), Q = F.map((f, i) => actor(J.b, f, i ? 1090 : -70, 660, 150, { mood: 'happy', arm: 'up' })); a.say('盤子裡在開派對！', 1700); [523, 659, 587, 698, 659, 784].forEach((f, i) => tone(f, .17, 'triangle', i * .17, .1)); await Promise.all(Q.map((q2, i) => q2.go(i ? 890 : 130, 660, 700))); Q.forEach(q2 => q2.dance(3)); puff(512, 400, ICN.note, 8, 220); await a.dance(3); }
        if (t.sauce) { a.say('醬汁畫得好漂亮，我連盤子都要舔乾淨！', 1800); await J.wait(1500); } J.finish(e);
      }; ask();
    }
  };

  /* ========== 5 排櫥窗:背景、模特兒、道具、燈光自由擺;路過的人各自停在喜歡的東西前面,作品留在街上 ========== */
  const PROPS = {      // 圖以 (0,0) 為底部中間、大約 90 高;th 主題;ic 是頭上泡泡用的小圖
    ball: { n: '彈力球', th: 'party', s: C(0, -32, 31, '#e5706a') + P('M-30 -38 Q0 -20 30 -38 M-8 -62 Q8 -32 -8 -2', 'none', 'stroke="#fff" stroke-width="5"') }, teddy: { n: '布偶熊', th: 'forest', s: C(-22, -82, 10, '#c98f5c') + C(22, -82, 10, '#c98f5c') + E(0, -26, 28, 27, '#d9a570') + C(0, -64, 25, '#d9a570') + C(-9, -68, 3, INK) + C(9, -68, 3, INK) + E(0, -57, 8, 6, '#fff3dc', 'stroke-width="2"') + E(0, -24, 14, 14, '#fff3dc', 'stroke-width="2"') },
    fish: { n: '布做的魚', th: 'sea', s: P('M-42 -40 Q-14 -74 22 -44 L44 -64 V-16 L22 -36 Q-14 -6 -42 -40Z', '#8fc6e8') + C(-22, -44, 4, INK) + P('M-4 -56 q10 16 0 32', 'none') }, shell: { n: '大貝殼', th: 'sea', s: P('M0 0 L-38 -42 Q-32 -76 0 -76 Q32 -76 38 -42Z M0 0 L-20 -70 M0 0 V-76 M0 0 L20 -70', '#fbd3c0') }, boat: { n: '小帆船', th: 'sea', s: P('M-42 -22 H42 L28 0 H-28Z', '#c98f72') + P('M0 -22 V-94', 'none', 'stroke-width="5"') + P('M5 -90 L38 -32 H5Z', '#fff') + P('M-5 -78 L-30 -32 H-5Z', '#f29a94') },
    flower: { n: '一瓶花', th: 'forest', s: P('M-14 -38 H14 Q10 -30 20 -16 Q22 0 0 0 Q-22 0 -20 -16 Q-10 -30 -14 -38Z', '#8fc6e8') + P('M-4 -38 L-18 -64 M0 -38 V-74 M4 -38 L20 -62', 'none', 'stroke="#4d8a2e" stroke-width="4"') + C(-20, -70, 12, '#ff9db8') + C(1, -84, 12, '#ffd24d') + C(23, -70, 12, '#fff') + C(-20, -70, 4, '#fff3c4', NS) + C(1, -84, 4, '#fff3c4', NS) + C(23, -70, 4, '#ffd24d', NS) }, mush: { n: '大香菇', th: 'forest', s: P('M-13 -36 H13 L18 0 H-18Z', '#fff3dc') + P('M-40 -34 Q-36 -82 0 -82 Q36 -82 40 -34 Q0 -22 -40 -34Z', '#e5706a') + C(-16, -54, 6, '#fff', NS) + C(12, -62, 7, '#fff', NS) + C(20, -42, 5, '#fff', NS) },
    star: { n: '星星燈', th: 'night', s: G(0, -44, 5, P('M0 -8 L2.4 -2.6 L8 -2 L3.8 2 L5 8 L0 5 L-5 8 L-3.8 2 L-8 -2 L-2.4 -2.6Z', '#ffe48a', 'stroke-width=".65"')) }, moon: { n: '月亮枕頭', th: 'night', s: P('M12 -86 A44 44 0 1 0 38 -20 A36 36 0 0 1 12 -86Z', '#ffe48a') + P('M-14 -42 q5 5 10 0', 'none') }, book: { n: '一疊書', th: 'night', s: R(-36, -18, 72, 18, '#f29a94', 4) + R(-30, -36, 64, 18, '#a8dc9c', 4) + R(-34, -54, 62, 18, '#8fc6e8', 4) + P('M-20 -54 L0 -72 L22 -54', '#fff') },
    gift: { n: '禮物盒', th: 'party', s: R(-32, -50, 64, 50, '#a8dc9c', 4) + R(-37, -60, 74, 16, '#c4eab8', 4) + P('M0 -60 V0', 'none', 'stroke="#fff" stroke-width="10"') + P('M0 -60 Q-34 -92 -22 -66 Q-14 -58 0 -60 Q34 -92 22 -66 Q14 -58 0 -60Z', '#ffe48a') }, cake: { n: '蛋糕', th: 'party', s: P('M-38 0 V-30 H38 V0Z', '#fff3dc') + P('M-28 -30 V-54 H28 V-30Z', '#ffe0ea') + P('M-38 -30 q9 12 19 0 q9 12 19 0 q9 12 19 0 q9 12 19 0', '#f29ab8') + P('M0 -54 V-70', 'none', 'stroke="#8fc6e8" stroke-width="5"') + P('M0 -72 q-6 -7 0 -14 q6 7 0 14Z', '#ffd24d') + E(0, 0, 46, 5, '#fff', 'stroke-width="2"') }, umb: { n: '雨傘', th: 'party', s: P('M0 -50 V-8 Q0 2 9 0', 'none', 'stroke-width="5"') + P('M-44 -48 Q-36 -92 0 -94 Q36 -92 44 -48 Q34 -56 22 -48 Q12 -56 0 -48 Q-12 -56 -22 -48 Q-34 -56 -44 -48Z', '#c8a8e8') }
  };
  for (const k in PROPS) PROPS[k].ic = svg(100, 100, G(50, 96, .98, PROPS[k].s), 3.4);
  const LIKE = { dog: 'ball', cat: 'fish', granny: 'flower', bun: 'teddy', owl: 'book', squirrel: 'gift', bear: 'cake', otter: 'shell', frog: 'umb', rabbit: 'star', pangolin: 'moon', pigchef: 'mush' };
  const WBG = {
    plain: { n: '素色', s: R(0, 0, 640, 560, '#fbeedd', 0, NS) + Array.from({ length: 9 }, (_, i) => R(i * 80, 0, 36, 450, '#f5dfc6', 0, NS)).join('') + R(0, 450, 640, 110, '#d9b48a', 0, NS) }, sea: { n: '海邊', s: R(0, 0, 640, 560, '#bfe8f2', 0, NS) + C(530, 90, 44, '#ffe48a', NS) + R(0, 230, 640, 230, '#7cc8dc', 0, NS) + P('M0 262 q40 -16 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 M0 330 q40 -16 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0', 'none', 'stroke="#fff" stroke-width="6"') + P('M0 420 Q320 372 640 430 V560 H0Z', '#f3dfae', NS) },
    forest: { n: '森林', s: R(0, 0, 640, 560, '#dcf0cf', 0, NS) + `<g opacity=".85">${A.tree(90, 460, 1.9, '#a3d694')}${A.tree(330, 450, 1.6, '#b8dc94')}${A.tree(560, 460, 2, '#8fce7c')}</g>` + P('M0 440 Q320 410 640 446 V560 H0Z', '#9bcf80', NS) }, night: { n: '星空', s: R(0, 0, 640, 560, '#4a5688', 0, NS) + P('M0 0 H640 V200 Q320 320 0 180Z', '#3d4878', NS) + [[60, 70], [170, 140], [270, 50], [380, 120], [470, 60], [580, 150], [110, 240], [520, 260], [330, 230]].map(([x, y], i) => G(x, y, i % 3 ? 1.1 : 2, P('M0 -8 L2.4 -2.6 L8 -2 L3.8 2 L5 8 L0 5 L-5 8 L-3.8 2 L-8 -2 L-2.4 -2.6Z', '#ffe48a', NS))).join('') + P('M0 450 Q200 410 420 446 T640 440 V560 H0Z', '#6a76a8', NS) },
    party: { n: '派對', s: R(0, 0, 640, 560, '#ffe3ec', 0, NS) + P('M0 40 Q160 130 320 50 Q480 130 640 40', 'none', 'stroke-width="3"') + [40, 110, 180, 250, 390, 460, 530, 600].map((x, i) => P(`M${x - 18} ${74 + (i % 4 === 1 || i % 4 === 2 ? 16 : -8)} h36 l-18 40Z`, ['#ffd24d', '#8fc6e8', '#a8dc9c', '#f29a94'][i % 4], 'stroke-width="2.5"')).join('') + [[70, 220], [170, 320], [300, 200], [430, 300], [560, 220]].map(([x, y], i) => C(x, y, 9, ['#8fc6e8', '#ffd24d', '#a8dc9c'][i % 3], NS)).join('') + R(0, 450, 640, 110, '#f3b8c8', 0, NS) }
  };
  const MANC = ['#f29a94', '#8fc6e8', '#ffd966', '#a8dc9c', '#c8a8e8', '#fffaf0'], LITE = [['不開燈', null], ['暖暖的光', '#ffd24d'], ['粉紅色的光', '#ff9dc0'], ['月光', '#9fc0ff'], ['綠色的光', '#a8e8a0']];
  const manArt = m => `<g transform="translate(${m.x} 510)">${P('M0 0 V-96 M-34 4 H34', 'none', 'stroke-width="7"')}${P(m.d ? 'M-32 -256 Q0 -274 32 -256 L42 -214 L26 -208 L28 -178 L64 -84 Q0 -66 -64 -84 L-28 -178 L-26 -208 L-42 -214Z' : 'M-34 -256 Q0 -274 34 -256 L56 -186 L36 -178 L32 -196 V-96 Q0 -88 -32 -96 V-196 L-36 -178 L-56 -186Z', MANC[m.c])}${P('M-10 -262 V-284 H10 V-262 Q0 -254 -10 -262Z', '#f3dcc0')}${E(0, -312, 27, 32, '#f3dcc0')}${m.w && CRAFT_AT[m.w.type] ? (CRAFT_AT[m.w.type] === 'neck' ? G(0, -264, .95, craftWear(m.w)) : G(0, -334, .95, craftWear(m.w))) : ''}</g>`;
  const winArt = w => { const id = aid(), L = LITE[w.light || 0][1], lx = w.lx || 320; return `<svg viewBox="0 0 640 560" width="100%" height="100%" preserveAspectRatio="xMidYMax slice"><g fill="none" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">${WBG[w.bg].s}${[...w.props.map(p => [p.y, `<g transform="translate(${p.x} ${p.y}) scale(${p.s})">${PROPS[p.k].s}</g>`]), [510, manArt(w.man)]].sort((a, b) => a[0] - b[0]).map(v => v[1]).join('')}${L ? `<radialGradient id="${id}" cx=".5" cy="0" r="1"><stop offset="0" stop-color="${L}" stop-opacity=".75"/><stop offset="1" stop-color="${L}" stop-opacity=".05"/></radialGradient><path d="M${lx - 26} 0 H${lx + 26} L${lx + 190} 560 H${lx - 190}Z" fill="url(#${id})" stroke="none"/><path d="M${lx - 26} 0 L${lx - 18} 26 H${lx + 18} L${lx + 26} 0Z" fill="${L}"/>` : ''}</g></svg>`; };
  const winEnd = w => { const n = w.props.length; return n >= 3 && w.props.every(p => PROPS[p.k].th === w.bg) ? 'theme' : n >= 6 ? 'crowd' : n <= 2 && w.light ? 'quiet' : 'love'; };
  JOB.window = {
    n: '排櫥[ㄔㄨˊ]窗', at: 'cloth', whos: ['cat'], money: 35, know: [], food: ['berry', 'lemon', 'milk', 'apple'], mat: ['cloth', 'ribbon', 'feather', 'button', 'bead'],
    bill: ['櫥[ㄔㄨˊ]窗空空的，路過的人都沒有停下來。來幫它說個故事吧。', '換季了。背景、燈光、道具，全部交給你決定。', '徵求：會讓人「哇」一聲的櫥[ㄔㄨˊ]窗。'], asks: ['……櫥[ㄔㄨˊ]窗，你來排。我相信你的眼光。', '我看了三個小時，還是不知道要放什麼。你幫我看看？'],
    ends: {
      theme: { t: '走進另一個世界', r: '整個櫥[ㄔㄨˊ]窗像真的一樣，路過的人都以為自己到了那個地方。', m: '你排的櫥[ㄔㄨˊ]窗像另一個世界。……我每天都會多看兩眼。' }, crowd: { t: '擠滿人的櫥[ㄔㄨˊ]窗', r: '東西好豐富，每個人都找得到想看的，玻璃上印滿了鼻子的印子。', m: '櫥[ㄔㄨˊ]窗的玻璃，我一天要擦六次鼻子印。都是你的關係。……謝謝。' },
      quiet: { t: '安靜的一道光', r: '只有一點點東西，加上一道光。路過的人都放輕腳步，看了很久很久。', m: '那道光很好看。晚上關店以後，我會自己坐著看。' }, love: { t: '每個人都有最愛', r: '大家停下來，各自指著喜歡的東西，聊得不想走。', m: '大家為了櫥[ㄔㄨˊ]窗裡哪一個最可愛，討論了一整個下午。' }
    },
    run(J) {
      const s = S().works.window, w = { bg: 'plain', props: [], man: { x: 320, c: rnd(6), d: rnd(2) }, light: 0, lx: 320 }; let tab = 0;
      J.fresh(`<div class="wnf"><div class="wna"></div></div><div class="wnt">${['背景', '模特兒', '道具', '燈光'].map((t, i) => `<button data-t="${i}">${zh(t)}</button>`).join('')}</div><div class="wnp"></div>`);
      const F = $('.wnf', J.b), art = $('.wna', J.b), bx = () => boxOf(F), draw = () => { art.innerHTML = winArt({ ...w, props: [], man: { ...w.man, x: w.man.x } }); };      // 道具另外疊成可以拖的元素
      const rel = (x, y) => { const q = bx(); return [(x - q.x) / q.w * 640, (y - q.y) / q.h * 560]; }, pose = p => { p.e.style.transform = `translate(${p.x}px,${p.y}px) scale(${p.s})`; p.e.style.zIndex = Math.round(p.y) >= 510 ? 6 : 4; };
      const wire = p => { let ox = 0, oy = 0; p.H = { down(x, y) { const [u, v] = rel(x, y); ox = p.x - u; oy = p.y - v; p.e.classList.add('up'); SND.pop(); }, move(x, y) { const [u, v] = rel(x, y); p.x = u + ox; p.y = v + oy; pose(p); }, up(x, y, mv) { p.e.classList.remove('up'); if (mv < 10) { p.s = p.s > 1.7 ? .8 : p.s + .45; SND.pull(); pose(p); return; } if (p.x < -10 || p.x > 650 || p.y < 30 || p.y > 600) { p.e.remove(); w.props.splice(w.props.indexOf(p), 1); SND.soft(); return; } p.y = clamp(p.y, 70, 552); p.x = clamp(p.x, 30, 610); pose(p); SND.pop(); } }; drag(p.e.firstChild, p.H); };
      const add = (k, x, y) => { const [u, v] = rel(x, y), p = { k, x: u, y: v + 45, s: 1.25 }; p.e = el(`<div class="wpr" data-k="${k}"><div>${PROPS[k].ic}</div></div>`, F); wire(p); pose(p); return p; };
      const H = ['選一個背景', '拖動模特兒換位置，再選顏色和衣服', '把道具拖進櫥[ㄔㄨˊ]窗；點一下會變大或變小，拖出去就收起來', '選一種光，再拖動上面的燈'], pan = () => {
        $$('.wnt button', J.b).forEach((b, i) => b.classList.toggle('on', i === tab)); const p = $('.wnp', J.b); p.classList.toggle('w4', tab === 2); J.hint(H[tab]);
        if (tab === 0) { p.innerHTML = Object.entries(WBG).map(([k, b]) => `<button class="wb1 ${w.bg === k ? 'on' : ''}" data-k="${k}"><svg viewBox="0 0 640 560"><g fill="none" stroke="${INK}">${b.s}</g></svg><span>${zh(b.n)}</span></button>`).join(''); $$('.wb1', p).forEach(b => tap(b, () => { w.bg = b.dataset.k; SND.pop(); draw(); pan(); })); }
        else if (tab === 1) { const C2 = T.craft.filter(i => CRAFT_AT[i.type]).slice(-5); p.innerHTML = `${MANC.map((c, i) => `<button class="wb2 ${w.man.c === i ? 'on' : ''}" data-c="${i}" style="background:${c}"></button>`).join('')}<button class="wb3 dr">${svg(60, 60, P('M18 8 Q30 2 42 8 L46 26 L40 28 L54 54 Q30 62 6 54 L20 28 L14 26Z', MANC[w.man.c]))}</button><button class="wb3 sh">${svg(60, 60, P('M16 10 Q30 2 44 10 L56 28 L46 32 V54 H14 V32 L4 28Z', MANC[w.man.c]))}</button>${C2.map((c, i) => `<button class="wb3 cr" data-i="${i}">${craftIcon(c)}</button>`).join('')}`; $$('.wb2', p).forEach(b => tap(b, () => { w.man.c = +b.dataset.c; SND.pop(); draw(); pan(); })); tap($('.dr', p), () => { w.man.d = 1; SND.pop(); draw(); }); tap($('.sh', p), () => { w.man.d = 0; SND.pop(); draw(); }); $$('.cr', p).forEach(b => tap(b, () => { const c = C2[+b.dataset.i]; w.man.w = w.man.w === c ? null : c; SND.pop(); draw(); })); }
        else if (tab === 2) { p.innerHTML = Object.entries(PROPS).map(([k, o]) => `<div class="wb3 pr" data-k="${k}">${o.ic}</div>`).join(''); $$('.pr', p).forEach(b => { let it; drag(b, { down(x, y) { if (w.props.length >= 12) { toast('櫥[ㄔㄨˊ]窗滿滿的了，先收起一個吧！'); return false; } it = add(b.dataset.k, x, y); w.props.push(it); it.H.down(x, y); }, move: (x, y) => it.H.move(x, y), up: (x, y, mv) => { it.H.up(x, y, 99); if (mv < 10 && w.props.includes(it)) { } } }); }); }
        else { p.innerHTML = LITE.map(([n, c], i) => `<button class="wb1 lt ${w.light === i ? 'on' : ''}" data-i="${i}"><i style="background:${c || '#e8e2d4'}"></i><span>${zh(n)}</span></button>`).join(''); $$('.lt', p).forEach(b => tap(b, () => { w.light = +b.dataset.i; SND.pop(); draw(); pan(); })); }
      };
      $$('.wnt button', J.b).forEach(b => tap(b, () => { tab = +b.dataset.t; SND.pop(); pan(); }));
      let md = ''; drag(art, { down(x, y) { const [u, v] = rel(x, y); md = tab === 3 && w.light ? 'l' : Math.abs(u - w.man.x) < 80 && v > 150 ? 'm' : v < 80 && w.light ? 'l' : ''; return !!md; }, move(x, y) { const u = rel(x, y)[0]; if (md === 'm') w.man.x = clamp(u, 60, 580); else w.lx = clamp(u, 40, 600); draw(); } });
      draw(); pan(); J.done('開燈，請大家來看', () => show());
      async function show() {
        const e = winEnd(w), sv = { bg: w.bg, man: w.man, light: w.light, lx: w.lx, props: w.props.map(({ k, x, y, s }) => ({ k, x, y, s })) }; S().works.window = sv; save(); J.undone(); J.hint('');
        J.fresh(`<div class="rbg">${svg(1024, 704, R(0, 0, 1024, 500, '#ead7f2', 0, NS) + R(180, 24, 664, 470, '#8f78b4', 10) + A.awn(170, 10, 684, 40, '#f29ab8', '#fff6fa', 13) + R(0, 500, 1024, 204, '#f3e4c0', 0, NS) + P('M0 500 H1024') + R(890, 150, 110, 350, '#8f78b4', 12) + A.glass(908, 180, 74, 150), 3)}</div><div class="wnb">${winArt(sv)}</div>`); SND.bell();
        const ids = shuf(outOf(T.day)).filter(i => i !== 'cat'); ids.sort((a, b) => sv.props.some(p => p.k === LIKE[b]) - sv.props.some(p => p.k === LIKE[a])); const n = e === 'crowd' ? 6 : e === 'quiet' ? 1 : 3, Q = [];
        for (let i = 0; i < n; i++) { const id = ids[i % ids.length], tx = n === 1 ? 512 : 150 + i * (724 / (n - 1)), a = actor(J.b, id, i % 2 ? 1090 : -70, 700 - (i % 2) * 24, n > 3 ? 118 : 146, { mood: 'ok' }); Q.push(a); a.go(tx, 700 - (i % 2) * 24, 1000).then(async () => { const li = sv.props.find(p => p.k === LIKE[id]) || pick1(sv.props); a.set({ mood: 'wow', arm: 'up' }); a.say(li ? PROPS[li.k].ic : DO.eye, 1900); a.hop(2); }); await J.wait(e === 'crowd' ? 300 : 700); }
        await J.wait(1500); if (e === 'theme') { const [t, ic] = { sea: ['我聽到海浪的聲音了！', ICN.drop], forest: ['好像有小鳥在叫。', ICN.leaf], night: ['噓……星星在睡覺。', ICN.star], party: ['生日快樂！咦，是誰的生日？', ICN.gift] }[sv.bg]; Q[1].say(t, 2200); for (let i = 0; i < 3; i++) puff(300 + i * 210, 330, ic, 7, 150); sv.bg === 'sea' ? noise(1.6, 0, .07, 600) : SND.heart(); await J.wait(600); await Promise.all(Q.map(q => q.dance(2))); }
        else if (e === 'crowd') { Q[2].say('借過借過，我也要看！', 1800); await Promise.all(Q.map((q, i) => q.go(512 + (q.x - 512) * .6, q.y, 600))); await Promise.all(Q.map(q => q.shake(3))); } else if (e === 'quiet') { Q[0].set({ mood: 'happy', arm: 'hold' }); Q[0].say('……好漂亮。', 2400); [392, 494, 587, 784].forEach((f, i) => tone(f, .7, 'sine', i * .4, .07)); await J.wait(2600); } else { Q[0].say('我要那個！', 1500); await J.wait(800); Q[2].say('不對不對，是這個最好看！', 1700); await J.wait(700); await Promise.all(Q.map(q => q.hop(3))); }
        const c = actor(J.b, 'cat', 1100, 690, 150, { mood: 'ok', wear: T.wear.cat }); await c.go(930, 690, 700); c.set({ mood: 'happy' }); c.say('……很好。', 1500); await J.wait(1500); J.finish(e);
      }
    }
  };

  /* ========== 6 寵物造型:每一撮毛都有方向、長度。吹風機往哪邊吹,毛就往哪邊倒;剪到哪裡短到哪裡;緞帶綁在哪撮就翹哪撮 ========== */
  const PET = {
    dog: { n: '小狗', c: '#f3d8ae', d: '#d9ae78', skin: '#fff3dc', ear: P('M128 122 Q86 120 96 188 Q124 200 138 154Z M272 122 Q314 120 304 188 Q276 200 262 154Z', '#d9a268') }, cat: { n: '小貓', c: '#e8e4ea', d: '#bdb6c4', skin: '#fbf9fc', ear: P('M134 118 L126 58 L178 92Z M266 118 L274 58 L222 92Z', '#d3ccd8') + P('M143 104 L138 76 L162 92Z M257 104 L262 76 L238 92Z', '#f2b0a8', NS) },
    sheep: { n: '小羊', c: '#fffaf0', d: '#dccfb4', skin: '#8a6a58', ear: P('M132 142 Q88 130 90 160 Q112 178 138 162Z M268 142 Q312 130 310 160 Q288 178 262 162Z', '#8a6a58') }, bunny: { n: '長毛兔', c: '#fbd9cf', d: '#e6ab9e', skin: '#fff3ee', ear: P('M160 104 Q134 10 162 6 Q190 16 188 98Z M240 104 Q266 10 238 6 Q210 16 212 98Z', '#fbd9cf') + P('M168 86 Q152 28 164 24 Q180 34 180 84Z M232 86 Q248 28 236 24 Q220 34 220 84Z', '#f2b0a8', NS) }
  };
  const PTUFT = (() => { const L = []; for (let i = 0; i < 11; i++) { const t = -Math.PI * (.06 + .88 * i / 10); L.push([200 + 66 * Math.cos(t), 150 + 56 * Math.sin(t), t, 0]); } [[-1, 164], [-1, 192], [1, 164], [1, 192]].forEach(([s, y]) => L.push([200 + s * 68, y, s > 0 ? .25 : Math.PI - .25, 0])); for (let i = 0; i < 12; i++) { const t = -.5 + (Math.PI + 1) * i / 11; L.push([200 + 92 * Math.cos(t), 288 + 66 * Math.sin(t), t, 0]); } [[-46, 252], [0, 244], [46, 252], [-26, 284], [26, 284]].forEach(([x, y]) => L.push([200 + x, y, Math.PI / 2 + x * -.006, 1])); return L.map(([x, y, a, f]) => ({ x, y, a0: a, f })); })();
  const tuD = (l, w) => { const L = 22 + 44 * l, W = 14 + 9 * w; return `M-4 ${-W * .7} C${L * .3} ${-W * 1.35} ${L * 1.04} ${-W * 1.05} ${L} 0 C${L * 1.04} ${W * 1.05} ${L * .3} ${W * 1.35} -4 ${W * .7} Q-9 0 -4 ${-W * .7}Z`; };
  const bowS = c => G(0, 0, 1, P('M0 0 Q-24 -20 -25 -2 Q-24 16 0 0 Q24 -20 25 -2 Q24 16 0 0Z', c, 'stroke-width="2.6"') + C(0, 0, 5, '#fff3c4', 'stroke-width="2.4"')), tuftS = (t, p) => `<g transform="translate(${t.x.toFixed(1)} ${t.y.toFixed(1)}) rotate(${(t.a * 57.3).toFixed(1)})"><path d="${tuD(t.l, t.b ? .25 : t.w)}" fill="${t.wet ? p.d : p.c}"/></g>`;
  const petBase = (sp, md) => { const p = PET[sp], dk = sp === 'sheep' ? '#fff' : INK, e = md === 'happy' ? `<path d="M164 158 q9 -11 18 0 M218 158 q9 -11 18 0" stroke="${dk}" stroke-width="5"/>` : `<circle cx="173" cy="156" r="8.5" fill="${dk}" stroke="none"/><circle cx="227" cy="156" r="8.5" fill="${dk}" stroke="none"/><circle cx="176" cy="153" r="2.8" fill="${sp === 'sheep' ? INK : '#fff'}" stroke="none"/><circle cx="230" cy="153" r="2.8" fill="${sp === 'sheep' ? INK : '#fff'}" stroke="none"/>`; return { back: E(200, 378, 110, 12, '#33401a', 'opacity=".14" stroke="none"') + E(152, 364, 27, 15, p.skin) + E(248, 364, 27, 15, p.skin), body: E(200, 292, 92, 70, p.c), head: p.ear + E(200, 162, 66, 58, p.skin), face: e + E(200, 180, 9, 6.5, sp === 'sheep' ? '#f2b0a8' : '#6a4a40', 'stroke-width="2.4"') + P('M200 187 V194 M184 194 Q192 204 200 194 Q208 204 216 194', 'none', `stroke="${dk}" stroke-width="3.4"`) + E(150, 184, 11, 7, '#f58f86', 'opacity=".55" stroke="none"') + E(250, 184, 11, 7, '#f58f86', 'opacity=".55" stroke="none"') }; };
  const bowAt = t => `<g transform="translate(${(t.x + Math.cos(t.a) * 15).toFixed(1)} ${(t.y + Math.sin(t.a) * 15).toFixed(1)}) scale(.8)">${bowS(t.b)}</g>`;
  function petArt(q) { const p = PET[q.sp], b = petBase(q.sp, 'happy'), L = q.L.map((v, i) => ({ ...PTUFT[i], a: v[0], l: v[1], w: v[2], b: v[3] })), t = f => L.filter(v => v.f === f).map(v => tuftS(v, p)).join(''); return `<svg viewBox="0 0 400 400" width="100%" height="100%" style="overflow:visible"><g fill="none" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round">${b.back}${t(0)}${b.body}${b.head}${t(1)}${b.face}${L.filter(v => v.b).map(bowAt).join('')}</g></svg>`; }
  function petEnd(L) {      // 還濕濕的 → 自己甩乾;綁很多 → 花束;剪很短 → 清爽;都往同一邊 → 風一樣;其他 → 蓬蓬
    const n = L.length, wet = L.filter(t => t.wet).length, avg = L.reduce((a, t) => a + t.l, 0) / n, o = L.filter(t => !t.f), R0 = Math.hypot(o.reduce((a, t) => a + Math.cos(t.a), 0), o.reduce((a, t) => a + Math.sin(t.a), 0)) / o.length;
    return wet > n * .5 ? 'wild' : L.filter(t => t.b).length >= 3 ? 'bouquet' : avg < .55 ? 'short' : R0 > .58 ? 'wind' : 'puff';
  }
  JOB.groom = {
    n: '寵物造型', at: 'cloth', sx: 1420, whos: ['bun', 'dog', 'granny', 'rabbit', 'squirrel', 'frog'], money: 30, know: [], food: ['egg', 'milk', 'corn', 'sweet'], mat: ['wool', 'ribbon', 'bead', 'button'],
    bill: ['我的寵物在泥巴裡滾了一圈，誰來幫牠變漂亮？', '毛長得太快，牠看不到路了！需要造型師。', '想看吹風機往上吹會變成什麼樣子，徵求實驗高手。'], asks: ['我的寵物想換一個新髮型，你敢不敢試試看？', '牠今天照鏡子的時候看起來有點難過，你幫幫牠好不好？'], sos: ['牠全身都是泥巴，還一直想抱我！救命呀！', '牠頭上卡了好多葉子，變成一棵小樹了！'],
    ends: {
      wild: { t: '甩一甩的爆炸頭', r: '毛還濕濕的，牠自己用力一甩，毛往四面八方炸開，成了今年最流行的髮型。', m: '你幫牠弄的爆炸頭，今天早上起床居然還在。' }, bouquet: { t: '會走路的花束', r: '到處都是蝴蝶結，牠走起路來一搖一搖，好像一把會走路的花。', m: '蝴蝶結牠都捨不得拿下來，睡覺也戴著。' }, short: { t: '清爽的閃電', r: '毛剪短了，身體好輕！牠一口氣跑了三圈，快到看不清楚。', m: '剪短以後牠跑得好快，我都追不上了。' },
      wind: { t: '好像一直在吹風', r: '毛全部往同一邊倒，站著不動，看起來也像在賽跑。', m: '大家都問牠是不是剛坐完快車，其實牠只是頂著你吹的髮型。' }, puff: { t: '蓬蓬的一朵雲', r: '毛吹得圓圓鬆鬆的，風一來就好像要飄走了，大家排隊想抱牠。', m: '抱著牠睡覺，就像睡在雲裡面。' }
    },
    run(J) {
      const sp = J.o.sp || pick1(Object.keys(PET)), p = PET[sp], K = 540, OX = 242, OY = 96, u = (x, y) => [(x - OX) / K * 400, (y - OY) / K * 400], L = PTUFT.map(t => ({ ...t, a: t.a0 + (Math.random() - .5) * 1.9, l: .8 + Math.random() * .2, w: .3, wet: 0, b: 0 })), bs = petBase(sp), Dt = [];
      const mud = shuf([[150, 250], [246, 262], [190, 320], [262, 320], [138, 312], [226, 112], [150, 130]]).slice(0, 5).map(([x, y], i) => ({ x, y, leaf: i > 2 })), foam = [];
      J.fresh(`${roomBg('#d8eef0', '#b9d8dc', Array.from({ length: 5 }, (_, r) => P(`M0 ${r * 94 + 60} H1024`, 'none', 'stroke="#fff" stroke-width="3"')).join('') + Array.from({ length: 9 }, (_, r) => P(`M${r * 128 + 40} 0 V470`, 'none', 'stroke="#fff" stroke-width="3"')).join('') + R(700, 60, 230, 190, '#f4fbff', 24) + P('M740 200 L830 90 M770 220 L880 90', 'none', 'stroke="#cfe6f0" stroke-width="12"'))}<div class="gtb">${svg(600, 90, E(300, 40, 290, 36, '#f7cfc8') + P('M10 40 V56 Q20 88 300 90 Q580 88 590 56 V40', '#e0a8a0'), 3)}</div><svg class="gpt" viewBox="0 0 400 400" style="left:${OX}px;top:${OY}px;width:${K}px;height:${K}px"><g fill="none" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">${bs.back}<g class="t0"></g>${bs.body}${bs.head}<g class="t1"></g>${bs.face}<g class="gm"></g><g class="gb"></g><g class="gf"></g></g></svg><div class="gpad"></div>
        <div class="gtl">${[['soap', '泡泡', svg(60, 60, C(22, 36, 15, '#e6f6fd') + C(40, 26, 12, '#fff') + C(42, 44, 9, '#e6f6fd'), 3)], ['rinse', '沖水', svg(60, 60, P('M10 14 H30 Q44 14 44 26', 'none', 'stroke-width="6"') + P('M32 26 H56 L52 34 H36Z', '#8fc6e8') + P('M38 40 v10 M45 42 v12 M52 40 v10', 'none', 'stroke="#5fb0dc" stroke-width="4"'), 3)], ['blow', '吹風', svg(60, 60, P('M8 16 H40 L52 10 V38 L40 32 H8 Q2 24 8 16Z', '#f29ab8') + P('M14 32 L18 54 H28 L26 32', '#f7bcd0') + P('M56 18 q4 6 0 12', 'none'), 3)], ['cut', '剪刀', svg(60, 60, P('M20 38 L48 8 M40 38 L12 8', 'none', 'stroke-width="6" stroke="#9aa6ae"') + C(16, 45, 8, '#ffd966') + C(44, 45, 8, '#ffd966'), 3)], ['tie', '緞帶', svg(60, 60, G(30, 30, 1.05, bowS('#f29ab8')), 3)]].map(([k, t, i]) => `<button data-k="${k}"><span>${i}</span><b>${zh(t)}</b></button>`).join('')}</div>`);
      const g = $$('.gpt .t0,.gpt .t1', J.b), NSs = 'http://www.w3.org/2000/svg', gm = $('.gm', J.b), gf = $('.gf', J.b), gb = $('.gb', J.b), mk = (h, par) => { const n = document.createElementNS(NSs, 'g'); n.innerHTML = h; par.appendChild(n); return n; };
      L.forEach(t => { t.n = mk('<path/>', g[t.f]); t.pt = t.n.firstChild; }); const dr = t => { t.n.setAttribute('transform', `translate(${t.x} ${t.y}) rotate(${(t.a * 57.3).toFixed(1)})`); t.pt.setAttribute('d', tuD(t.l, t.b ? .25 : t.wet ? .12 : t.w)); t.pt.setAttribute('fill', t.wet ? p.d : p.c); }, bows = () => { gb.innerHTML = L.filter(t => t.b).map(bowAt).join(''); }; L.forEach(dr);
      mud.forEach(m => { m.n = mk(`<g transform="translate(${m.x} ${m.y})">${m.leaf ? P('M-14 8 Q-10 -14 14 -10 Q12 14 -14 8Z M-14 8 L6 -4', '#9ccf6c', 'stroke-width="2.6"') : P('M-20 4 Q-22 -12 -6 -12 Q4 -20 14 -8 Q26 0 14 10 Q-4 18 -20 4Z', '#a87a50', 'stroke-width="2.6"')}</g>`, gm); });
      const a = actor(J.b, J.who, 118, 712, 150, { mood: 'ok' }); let tool = 'soap', cnt = {}, sn = 0; const HN = { soap: '用手指搓一搓，搓出泡泡', rinse: '把泡泡和泥巴沖掉', blow: '往哪邊吹，毛就往哪邊倒', cut: '剪到哪裡，毛就短到哪裡', tie: '點一撮毛，綁上緞帶' };
      const pick = k => { tool = k; $$('.gtl button', J.b).forEach(b => b.classList.toggle('on', b.dataset.k === k)); J.hint(HN[k]); }; $$('.gtl button', J.b).forEach(b => tap(b, () => { SND.pop(); pick(b.dataset.k); })); pick('soap');
      const near = (x, y, r) => L.filter(t => { const m = 12 + 20 * t.l; return Math.min(Math.hypot(t.x - x, t.y - y), Math.hypot(t.x + Math.cos(t.a) * m * 1.4 - x, t.y + Math.sin(t.a) * m * 1.4 - y)) < r; }), happy = (t, ms = 1200) => { if (performance.now() - sn < 2600) return; sn = performance.now(); a.set({ mood: 'happy' }); a.say(t, ms); };
      const cur2 = el(`<div class="gcu"></div>`, J.b);
      const work = (x, y, dx, dy) => {
        const [X, Y] = u(x, y), ds = Math.hypot(dx, dy); cur2.style.transform = `translate(${x}px,${y}px)`;
        if (tool === 'soap') { if (Math.hypot(X - 200, Y - 230) < 175 && foam.length < 30 && !foam.some(f => Math.hypot(f.x - X, f.y - Y) < 25)) { const r = 15 + rnd(12), f = { x: X, y: Y, n: mk(C(X.toFixed(0), Y.toFixed(0), r, '#f4fbff', 'stroke="#a8cfe0" stroke-width="2.4"') + C((X - r * .35).toFixed(0), (Y - r * .35).toFixed(0), 3, '#fff', NS), gf) }; foam.push(f); if (foam.length % 3 === 0) SND.rub(); if (foam.length === 14) happy('好像一團鮮奶油！'); } }
        else if (tool === 'rinse') { let hit = 0; foam.slice().forEach(f => { if (Math.hypot(f.x - X, f.y - Y) < 46) { f.n.remove(); foam.splice(foam.indexOf(f), 1); hit = 1; } }); mud.slice().forEach(m => { if (Math.hypot(m.x - X, m.y - Y) < 34) { m.n.remove(); mud.splice(mud.indexOf(m), 1); hit = 1; } }); near(X, Y, 62).forEach(t => { const d = Math.PI / 2; t.wet = 1; let q = d - t.a; q = Math.atan2(Math.sin(q), Math.cos(q)); t.a += q * .35; dr(t); }); if (hit || Math.random() < .1) SND.water(); if (Math.random() < .3) { const e = el(`<div class="gdr" style="left:${x + rnd(50) - 25}px;top:${y + 10}px">${ICN.drop}</div>`, J.b); e.onanimationend = () => e.remove(); } if (!mud.length && !cnt.cl) { cnt.cl = 1; happy('乾乾淨淨了！'); } }
        else if (tool === 'blow') { if (ds < .5) return; const th = Math.atan2(dy, dx); near(X, Y, 78).forEach(t => { if (t.b) return; const q = Math.atan2(Math.sin(th - t.a), Math.cos(th - t.a)); t.a += q * Math.min(.5, ds * .03); t.dry = (t.dry || 0) + ds; if (t.wet && t.dry > 50) t.wet = 0; if (!t.wet) t.w = Math.min(1, t.w + ds * .006); dr(t); }); if (Math.random() < .2) noise(.16, 0, .035, 900); cnt.b = (cnt.b || 0) + ds; if (cnt.b > 1500) { cnt.b = -4000; happy('頭髮在飛了！'); } }
        else if (tool === 'cut') { near(X, Y, 24).forEach(t => { if (t.l < .16 || t.ct && performance.now() - t.ct < 260) return; t.ct = performance.now(); t.l = Math.max(.12, t.l - .28); if (t.b) { t.b = 0; bows(); } dr(t); SND.snip(); const e = el(`<div class="gdr" style="left:${x - 10}px;top:${y - 6}px;width:24px;height:24px">${svg(24, 24, P('M3 12 Q12 2 21 12 Q12 20 3 12Z', p.c), 2)}</div>`, J.b); e.onanimationend = () => e.remove(); }); }
      };
      drag($('.gpad', J.b), {
        down(x, y) { cur2.innerHTML = $(`.gtl [data-k=${tool}] span`, J.b).innerHTML; cur2.classList.add('on'); if (tool === 'tie') { const [X, Y] = u(x, y), t = near(X, Y, 40).sort((m, n) => Math.hypot(m.x - X, m.y - Y) - Math.hypot(n.x - X, n.y - Y))[0]; cur2.classList.remove('on'); if (t) { if (t.b) { t.b = 0; SND.soft(); } else if (L.filter(q => q.b).length < 9) { t.b = pick1(['#f29ab8', '#8fc6e8', '#ffd24d', '#a8dc9c', '#c8a8e8']); t.wet = 0; t.a = t.f ? t.a : t.a0; t.l = Math.max(t.l, .5); SND.heart(); } dr(t); bows(); } } else work(x, y, 0, 0); }, move: (x, y, dx, dy) => { if (tool !== 'tie') work(x, y, dx, dy); }, up() { cur2.classList.remove('on'); if (!J.sc.querySelector('.jgo')) J.done('完成造型', () => fin()); }
      });
      async function fin() {
        const e = petEnd(L); J.undone(); J.hint(''); J.b.classList.add('lock'); if (e === 'wild') { L.forEach(t => { t.wet = 0; t.b = t.b || 0; t.w = .1; t.a = t.a0 + (Math.random() - .5) * .9; t.l = Math.min(1, t.l + .25); }); }
        const q = { sp, who: J.who, L: L.map(t => [+t.a.toFixed(2), +t.l.toFixed(2), +t.w.toFixed(2), t.b]) }; const G0 = $('.gpt', J.b);
        if (e === 'wild') { a.say('牠要甩水了，快躲開！', 1400); a.set({ mood: 'wow', arm: 'up' }); await J.wait(700); for (let i = 0; i < 3; i++) { puff(512, 360, ICN.drop, 8, 260); SND.water(); G0.animate([{ transform: 'rotate(-6deg)' }, { transform: 'rotate(6deg)' }, { transform: 'none' }], { duration: 260 / KIT.fast, iterations: 2 }); await J.wait(420); } }
        S().works.pet = q; $$('.gtl,.gtb', J.b).forEach(n => n.remove()); G0.remove(); const m = actor(J.b, { pic: () => petArt(q), r: 1, f: .95 }, 512, 690, 440); m.set({}); SND.ok(); await m.hop(2); await J.wait(200);
        const F = crowdOf(J, 2), Q = F.map((f, i) => actor(J.b, f, i ? 1090 : 1200, 712, 130, { mood: 'ok' })); a.set({ mood: 'happy', arm: 'up' });
        if (e === 'short') { a.say('哇，好快！', 1400); for (let i = 0; i < 3; i++) { await m.go(1300, 690, 380); m.at(-300, 690); await m.go(1300, 690, 420); m.at(-300, 690); } await m.go(512, 690, 400); m.an([{ transform: 'none' }, { transform: 'skewX(-12deg)' }, { transform: 'none' }], 300); }
        else { Q.forEach((n, i) => n.go(850 + i * 90, 712, 700)); await J.wait(750); Q.forEach(n => n.set({ mood: 'wow' })); if (e === 'wind') { noise(1.6, 0, .06, 700); a.say('咻——站著也好快！', 1700); Q.forEach(n => n.an([{ transform: 'none' }, { transform: 'rotate(12deg)' }, { transform: 'none' }], 1300)); await m.an([{ transform: 'none' }, { transform: 'skewX(-9deg) translateX(-24px)' }, { transform: 'none' }], 700, 2); } else if (e === 'puff') { Q[0].say('可以抱一下嗎？', 1600); await Q[0].go(640, 712, 700); m.an([{ transform: 'none' }, { transform: 'translateY(-60px)' }, { transform: 'none' }], 1700); Q[0].set({ mood: 'happy', arm: 'hold' }); puff(512, 420, ICN.heart, 8, 180); await J.wait(1700); } else if (e === 'bouquet') { Q[0].say('是花！會走路的花！', 1700); await m.dance(3); puff(512, 400, ITEM.flower.ic, 9, 200); } else { Q[0].say('我也想要那種頭！', 1700); await m.shake(3); Q.forEach(n => n.hop(3)); await J.wait(900); } }
        await J.wait(700); J.finish(e);
      }
    }
  };

  /* ========== 7 生日會:壽星在後面散步,背對的時候趕快佈置;轉過來時手指要放開。被看到也沒關係,壽星會假裝沒看見 ========== */
  const BAL = ['#f29a94', '#8fc6e8', '#ffd24d', '#a8dc9c', '#c8a8e8'];
  const PDEC = {      // 佈置的東西:w 寬 h 高,(0,0) 在左上
    balloon: { n: '氣球', w: 74, h: 128, s: c => P('M37 84 Q30 106 40 126', 'none', 'stroke-width="2.4"') + P('M37 82 Q4 62 6 34 Q10 4 37 4 Q64 4 68 34 Q70 62 37 82Z M31 88 L37 81 L43 88Z', c) + P('M20 26 q3 -10 12 -12', 'none', 'stroke="#fff" stroke-width="5"') }, flag: { n: '彩旗', w: 230, h: 76, s: () => P('M4 10 Q115 56 226 10', 'none') + BAL.map((c, i) => { const x = 14 + i * 42, y = 17 + [0, 11, 16, 13, 4][i]; return P(`M${x} ${y} h36 l-18 38Z`, c, 'stroke-width="2.6"'); }).join('') }, cake: { n: '蛋糕', w: 124, h: 128, s: () => E(62, 116, 58, 10, '#fff') + R(14, 74, 96, 42, '#fff3dc', 6) + R(28, 42, 68, 34, '#ffe0ea', 6) + P('M14 82 q12 14 24 0 q12 14 24 0 q12 14 24 0 q12 14 24 0 V74 H14Z', '#f29ab8') + P('M62 42 V22', 'none', 'stroke="#8fc6e8" stroke-width="6"') + P('M62 20 q-8 -8 0 -17 q8 9 0 17Z', '#ffd24d') + [30, 62, 94].map(x => C(x, 100, 5, '#e5594f', 'stroke-width="2"')).join('') },
    gift: { n: '禮物', w: 90, h: 92, s: () => svg(90, 92, '').slice(0, 0) + G(45, 90, .98, PROPS.gift.s) }, lamp: { n: '小燈串', w: 220, h: 62, s: () => P('M4 8 Q110 46 216 8', 'none') + [20, 56, 92, 128, 164, 200].map((x, i) => E(x, 24 + [2, 12, 18, 18, 12, 2][i], 9, 12, ['#ffe48a', '#ffb8a8', '#b8e0ff'][i % 3], 'stroke-width="2.4"')).join('') }, rib: { n: '彩帶', w: 84, h: 134, s: c => P('M20 4 Q50 22 22 44 Q-4 66 24 88 Q48 108 22 130 M58 4 Q30 26 58 48 Q84 72 56 92 Q34 110 60 130', 'none', `stroke-width="13"`) + P('M20 4 Q50 22 22 44 Q-4 66 24 88 Q48 108 22 130', 'none', `stroke="${c}" stroke-width="7"`) + P('M58 4 Q30 26 58 48 Q84 72 56 92 Q34 110 60 130', 'none', 'stroke="#ffd24d" stroke-width="7"') }, snack: { n: '點心盤', w: 124, h: 82, s: () => E(62, 66, 58, 13, '#fff') + C(36, 50, 15, '#d9a566') + C(66, 46, 17, '#f3cc58') + C(92, 52, 14, '#d9a566') + [[32, 46], [40, 53], [64, 40], [71, 49], [90, 48]].map(([x, y]) => C(x, y, 2.6, '#6a4426', NS)).join('') }
  };
  const partyLeft = p => svg(330, 190, P('M22 46 Q165 100 308 40', 'none') + Array.from({ length: 8 }, (_, i) => { const x = 34 + i * 34, t = (x + 13 - 22) / 286, y = 46 + 104 * t * (1 - t) - 6 * t; return P(`M${x} ${y.toFixed(0)} h26 l-13 26Z`, BAL[i % 5], 'stroke-width="2.4"'); }).join('') + p.L.filter(d => d.k === 'balloon').slice(0, 5).map((d, i) => G([4, 292, 40, 262, 150][i], [44, 40, 74, 78, 4][i], .52, PDEC.balloon.s(d.c))).join(''), 3);
  const partyEnd = (L, seen) => seen >= 2 ? 'pretend' : L.filter(d => d.k === 'balloon').length >= 4 ? 'float' : L.filter(d => 'cake snack'.includes(d.k)).length >= 3 ? 'cake' : 'surprise';
  const backOf = id => `<path d="M80 26 Q132 26 131 74 Q128 118 80 118 Q32 118 29 74 Q28 26 80 26Z" fill="${NPC[id].fur}"/>`;
  JOB.party = {
    n: '偷偷辦生日會', at: 'tree', whos: ['squirrel', 'otter', 'dog', 'frog', 'rabbit'], money: 30, know: [], food: ['egg', 'flour', 'milk', 'berry'], mat: ['ribbon', 'bead', 'cloth', 'flower'],
    bill: ['噓！有人今天生日，他還不知道我們知道。', '找會躲起來的人，幫忙佈置一個祕密的派對。', '氣球、蛋糕、彩旗都有了，只差趁壽星不注意擺好。'], asks: ['小聲一點！今天有人生日，你要不要一起偷偷佈置？', '壽星正在公園散步，我們快點趁他沒看過來的時候擺！'],
    ends: {
      surprise: { t: '完美的驚喜', r: '燈一亮，壽星嚇了好大一跳，跳得比樹還高，然後笑到停不下來。', m: '那天燈一亮，我真的嚇了一大跳！那是我最棒的生日。' }, float: { t: '飛起來的壽星', r: '氣球太多了！壽星抓住繩子，就這樣慢慢飄了起來，在天上許願。', m: '你還記得我飄起來的那天嗎？從上面看，小鎮好小好可愛。' },
      cake: { t: '滿臉都是奶油', r: '蛋糕和點心多到擺不下，壽星吹蠟燭吹得太用力，臉上全都是奶油。', m: '我的耳朵後面，昨天還找到一點點奶油。蛋糕真好吃！' }, pretend: { t: '世界第一的演技', r: '壽星早就看到了，還是大喊「哇，我完全不知道耶！」，連帽子都自己先準備好了。', m: '其實……我那天早就看到了。你沒發現吧？我演得很好吧？' }
    },
    async run(J) {
      const star = J.o.star || pick1(outOf(T.day).filter(i => i !== J.who && !['owl', 'frog'].includes(i))), L = []; let ph = 'back', t = 4.5, x = 700, dir = -1, held = null, seen = 0, saw = 0, run = 1;
      J.fresh(`<div class="rbg">${svg(1024, 704, R(0, 0, 1024, 704, '#cfeaf5', 0, NS) + A.cloud(200, 90, 1) + A.cloud(720, 70, 1.2) + P('M0 230 Q250 150 520 210 T1024 190 V704 H0Z', '#c4e4bc', NS) + P('M0 262 H1024 V318 H0Z', '#f0dfb4') + P('M0 318 H1024 V704 H0Z', '#aedb94', NS) + A.tree(66, 470, 1.8) + A.tree(964, 470, 1.8, '#a8d678') + P('M130 280 Q512 350 900 280', 'none', 'stroke="#a5733f" stroke-width="4"') + `<g>${E(512, 520, 210, 34, '#fffdf6')}${P('M302 520 V560 Q340 590 380 562 Q420 592 470 566 Q520 594 570 566 Q620 592 660 562 Q700 588 722 558 V520 Q700 556 512 556 Q320 556 302 520Z', '#f7b8d0')}</g>`, 3)}</div><div class="pdz"></div><div class="pbd"><div>${svg(860, 330, P('M60 300 V340 M800 300 V340', 'none', 'stroke-width="12"') + R(4, 10, 852, 296, '#b8e0a0', 10) + P('M4 200 Q220 150 430 196 T856 180 V296 Q856 306 846 306 H14 Q4 306 4 296Z', '#93cb7c', 'stroke-width="2"') + `<g stroke-width="5">${P('M120 230 V130 M560 240 V120', 'none', 'stroke="#8a5a34" stroke-width="16"')}${C(120, 100, 52, '#7fbf6a')}${C(560, 90, 58, '#7fbf6a')}${C(760, 70, 28, '#ffe48a')}</g>` + P('M280 250 q10 -34 16 0 q10 -34 18 0 M660 270 q10 -34 16 0 q10 -34 18 0', 'none', 'stroke="#5f9f55" stroke-width="5"') + P('M396 96 q14 -14 26 0 q14 -14 26 0', 'none', 'stroke-width="4"'), 3.4)}</div></div><div class="pty">${Object.entries(PDEC).map(([k, d]) => `<div class="pti" data-k="${k}">${svg(d.w, d.h, d.s(BAL[rnd(5)]), 3.2)}</div>`).join('')}</div>`);
      const st = actor(J.b, star, x, 376, 100, { ov: backOf(star) }); st.e.style.zIndex = 2; const hp = [J.who, crowdOf(J, 1, [star])[0]].map((id, i) => actor(J.b, id, i ? 966 : 58, 632, 112, { mood: 'happy' })), bd = $('.pbd', J.b), dz = $('.pdz', J.b); hp.forEach(h => { h.e.style.zIndex = 8; });
      J.hint('壽星背對你的時候，把東西拖上去擺'); await J.wait(200); hp[0].say('壽星轉過來時，快把手放開！', 3200);
      const place2 = d => { d.e.style.transform = `translate(${d.x}px,${d.y}px)`; }, wire = d => { let ox, oy; d.H = { down(X, Y) { ox = d.x - X; oy = d.y - Y; held = d; d.e.classList.add('up'); J.sc.appendChild(d.e); SND.pop(); }, move(X, Y) { d.x = X + ox; d.y = Y + oy; place2(d); }, up() { held = null; d.e.classList.remove('up'); if (d.y > 616) { d.e.remove(); L.splice(L.indexOf(d), 1); SND.soft(); return; } dz.appendChild(d.e); tone(560 + L.length * 30, .09); if (L.length >= 4 && !J.sc.querySelector('.jgo')) J.done('關燈，準備！', () => light()); } }; drag(d.e, d.H); };
      $$('.pti', J.b).forEach(b => { let d; drag(b, { down(X, Y) { if (L.length >= 16) { toast('已經擺得滿滿的了！'); return false; } const k = b.dataset.k, D = PDEC[k], c = BAL[(L.length * 2 + rnd(2)) % 5]; d = { k, c, x: X - D.w / 2, y: Y - D.h / 2 }; d.e = el(`<div class="pdc" data-k="${k}" style="width:${D.w}px;height:${D.h}px">${svg(D.w, D.h, D.s(c), 3)}</div>`, J.sc); wire(d); L.push(d); place2(d); d.H.down(X, Y); }, move: (X, Y) => d.H.move(X, Y), up: () => d.H.up() }); });
      // 壽星:背對慢慢走 → 停下來「嗯?」 → 轉過來看一下 → 又轉回去
      loop(dt => {
        if (!run) return; const f = KIT.fast > 1 ? 3 : 1; t -= dt * f; if (ph === 'back') { x += dir * 46 * dt * f; if (x < 170) dir = 1; if (x > 850) dir = -1; st.at(x, 376, 2); if (!st.wk) { st.wk = 1; st.b.classList.add('wk'); } if (t <= 0) { ph = 'warn'; t = 1; st.b.classList.remove('wk'); st.wk = 0; st.say(pick1(['嗯？', '咦？', '什麼聲音？']), 1000); tone(520, .2, 'triangle', 0, .1, 640); hp.forEach(h => h.set({ mood: 'wow', arm: 'up' })); } }
        else if (ph === 'warn') { if (t <= 0) { ph = 'look'; t = 2.1; saw = 0; st.set({ ov: '', mood: 'ok' }); bd.classList.add('on'); hp.forEach(h => h.set({ mood: 'sleep', arm: 'down', ov: `<g transform="translate(80 40) scale(.9)">${A.bush(0, 14, 1.2)}</g>` })); noise(.15, 0, .1, 700); if (!held) wait(400).then(() => st.e.isConnected && ph === 'look' && st.say(pick1(['那裡的樹，長得好方喔。', '奇怪，草地上怎麼有一幅畫？', '應該是我聽錯了。', '今天的風好會笑。', '那棵樹剛剛是不是打了噴嚏？']), 1600)); } }
        else { if (held && !saw) { saw = 1; seen++; st.set({ mood: 'sleep', arm: 'cheek' }); st.say(pick1(['我、我什麼都沒看到喔。', '啊，我的眼睛剛好進了沙子。', '天空好藍，我只看天空。', '我沒有看到氣球。我是說……什麼？']), 2000); hp[1].say(pick1(['這是……會飛的水果！', '這個是郵差掉的！', '我們在曬衣服！']), 1700); SND.eel(); t = 2.6; } if (t <= 0) { ph = 'back'; t = 4 + Math.random() * 3; st.set({ ov: backOf(star), mood: 'ok', arm: 'down' }); bd.classList.remove('on'); hp.forEach(h => h.set({ mood: 'happy', arm: 'down', ov: '' })); } }
      }, J.b);
      async function light() {
        run = 0; const e = partyEnd(L, seen); J.undone(); J.hint(''); bd.classList.remove('on'); $('.pty', J.b).remove(); J.b.classList.add('lk2'); hp.forEach(h => h.set({ mood: 'happy', arm: 'down', ov: '' })); st.set({ ov: '', mood: 'ok', arm: 'down' }); const dk = el('<div class="pdk"></div>', J.b); SND.soft(); st.e.style.zIndex = 12; await st.go(512, 640, 1100); st.set({ mood: 'wow' }); st.say('咦？怎麼黑黑的？', 1800); await J.wait(700);
        const sw = el(`<button class="psw" aria-label="開燈">${svg(120, 260, P('M60 0 V170', 'none', 'stroke-width="6"') + C(60, 196, 26, '#ffe48a') + P('M48 196 H72 M60 184 V208', 'none', 'stroke-width="4"'), 4)}</button>`, J.sc), hn = hand(J.sc, 820, 300); hn.style.zIndex = 320; J.hint('拉一下，把燈打開！'); await new Promise(r => tap(sw, r)); sw.remove(); hn.remove(); J.hint(''); dk.remove(); SND.ok(); puff(512, 330, ICN.spark, 9, 260);
        hp.forEach(h => { h.set({ arm: 'up' }); h.say('生日快樂！', 1500); }); J.who = star; S().works.party = { who: star, L: L.map(d => ({ k: d.k, c: d.c })) }; [523, 523, 587, 523, 698, 659].forEach((f, i) => tone(f, .24, 'triangle', .2 + i * .26, .1));
        if (e === 'surprise') { st.set({ mood: 'wow', arm: 'up' }); await st.an([{ transform: 'none' }, { transform: 'translateY(-300px) rotate(14deg)' }, { transform: 'none' }], 1100); st.say('哇啊啊！嚇我一大跳！', 1700); await st.shake(3); st.set({ mood: 'happy' }); await st.hop(3); } else if (e === 'float') { st.set({ mood: 'wow', arm: 'up', ov: `<g transform="translate(80 -130) scale(1.1)">${[-60, -20, 20, 58].map((q, i) => G(q - 36, -i % 2 * 24, 1, PDEC.balloon.s(BAL[i]))).join('')}</g>` }); st.say('等、等一下，我的腳呢？', 1700); await J.wait(900); await st.go(512, 330, 1800); st.set({ mood: 'happy' }); st.say('好高喔！我要許願了！', 1600); await J.wait(1500); await st.go(512, 640, 1300); } else if (e === 'cake') { st.set({ mood: 'happy', arm: 'hold' }); st.say('呼——！', 900); noise(.6, 0, .14, 900); await J.wait(700); st.set({ mood: 'wow', arm: 'up', ov: '<g stroke-width="2.4"><path d="M44 62 Q50 50 62 58 Q70 48 78 58 Q90 50 94 62 Q88 72 74 68 Q56 74 44 62Z M60 92 Q80 84 104 92 Q110 106 90 104 Q70 112 60 92Z M66 22 Q80 6 96 22 Q90 32 78 30 Q70 32 66 22Z" fill="#fffdf6"/></g>' }); await st.shake(3); st.say('是草莓口味的！', 1600); hp.forEach(h => h.hop(3)); await J.wait(1400); } else { st.set({ mood: 'happy', arm: 'cheek' }); st.say('哇——我完全、完全不知道耶！', 2000); await st.spin(2); await J.wait(500); wearOn(star, { id: uid(), type: 'party', n: '派對帽', c: ['#8fc6e8', '#ffd24d', '#fff'], pat: 'dot' }); st.set({ wear: T.wear[star], arm: 'up' }); st.say('剛好，我自己有帶帽子。', 1800); hp[0].say('……你早就知道了吧？', 2000); await J.wait(1900); }
        await Promise.all([st, ...hp].map(h => h.dance(2))); await J.wait(300); J.finish(e);
      }
    }
  };

  /* ========== 8 幫山羊奶奶提菜:手指放在車子前面就往前推,放越遠推越快。急停、急推、下坡太快,菜會滾出來;三條路遇到的人和事都不同 ========== */
  const ROADS = {
    hill: { n: '小山坡', d: '高高低低，看得很遠', len: 2900, h: x => (x > 600 && x < 1200 ? 150 * (1 - Math.cos((x - 600) / 600 * Math.PI)) / 2 : x >= 1200 && x <= 1500 ? 150 : x > 1500 && x < 2050 ? 150 * (1 + Math.cos((x - 1500) / 550 * Math.PI)) / 2 : 0), light: [2450], meet: ['rabbit', 1350], c: ['#c4e4bc', '#a5d68c'] },
    park: { n: '公園小路', d: '有大樹，聽說有貓', len: 2700, h: x => [1550, 1720, 1890].reduce((a, c) => a + 22 * Math.exp(-(((x - c) / 42) ** 2)), 0), light: [2250], cat: 1000, meet: ['owl', 1450], c: ['#d5ecb8', '#9fd083'] },
    shop: { n: '熱鬧大街', d: '有兩個紅綠燈', len: 2800, h: x => (x > 1500 && x < 1950 ? 34 * (1 - Math.cos((x - 1500) / 225 * Math.PI)) / 2 : 0), light: [950, 2350], meet: ['otter', 1720], c: ['#e8dcc0', '#d8ccb0'] }
  };
  const grannyEnd = (q) => q.cat ? 'cat' : q.left >= 3 ? 'parade' : q.drop === 0 ? 'smooth' : 'extra';
  JOB.granny = {
    n: '幫奶奶提菜', at: 'shop', sx: 640, whos: ['granny'], money: 25, know: [], food: ['tomato', 'corn', 'sweet', 'radish', 'cabbage', 'pumpkin'], mat: ['cloth', 'button', 'wool', 'flower'],
    bill: ['菜買得太多，奶奶的手提不動了。誰有力氣？', '奶奶的推車很有個性，要慢慢推才聽話。', '從市場到奶奶家有三條路，你想走哪一條？'], asks: ['孩子呀，奶奶買了好多菜，陪我推回家好不好？', '這台推車跑得比奶奶還快，你幫我管管它。'], sos: ['哎呀，推車太重了，奶奶推不動。', '南瓜又滾出來了，奶奶追不上它呀。'],
    ends: {
      smooth: { t: '一顆也沒有掉', r: '菜到家的時候還整整齊齊，奶奶馬上做了一大盆沙拉請你吃。', m: '你推車推得真穩，番茄一點點傷都沒有。奶奶好放心。' }, parade: { t: '送菜的隊伍', r: '滾走的菜被鄰居一個一個撿到，大家排隊送回來，最後一起吃火鍋！', m: '那天菜滾了滿街，結果大家都來奶奶家吃火鍋，真熱鬧。' },
      cat: { t: '多了一位乘客', r: '貓咪坐在菜上面，一路坐到奶奶家，現在牠睡在奶奶的腳邊。', m: '那隻貓咪呀，現在每天坐在我的推車上，叫我帶牠去散步。' }, extra: { t: '怎麼多了一顆？', r: '奶奶數了三次，菜不但沒有少，還多出一顆。到底是誰的呢？', m: '多出來的那顆菜，奶奶煮成湯，分給大家喝了。' }
    },
    async run(J) {
      let rk = J.o.road; J.fresh(`<div class="rbg">${svg(1024, 704, R(0, 0, 1024, 704, '#cfeaf5', 0, NS) + A.cloud(160, 90, 1.1) + A.cloud(760, 60, 1) + P('M0 330 Q250 230 520 300 T1024 270 V704 H0Z', '#c4e4bc', NS) + R(0, 480, 1024, 224, '#f3e4c0', 0, NS) + P('M0 480 H1024') + A.bush(60, 480, 1.1) + A.bush(940, 480, 1), 3)}</div>`);
      const g0 = actor(J.b, 'granny', 160, 720, 160, { arm: 'hold' }); if (!rk) {
        await J.talk('granny', pick1(['謝謝你來幫忙。你說，我們今天走哪一條路回家好呢？', '奶奶每天都換一條路走，這樣才不會無聊。你來選！'])); J.hint('選一條路'); rk = await new Promise(res => { const w = el(`<div class="rds">${Object.entries(ROADS).map(([k, r], i) => `<button data-k="${k}"><div class="rdp">${svg(200, 130, [P('M6 120 Q60 116 90 60 Q104 34 124 60 Q150 116 194 120Z', '#a5d68c') + P('M30 118 Q80 104 106 58', 'none', 'stroke="#f0dfb4" stroke-width="12"'), A.tree(50, 122, .55) + A.tree(150, 122, .6, '#a8d678') + G(100, 116, .8, P('M-24 0 Q-26 -22 0 -22 Q26 -22 26 0Z', '#f0b070') + C(-18, -20, 11, '#f0b070') + P('M-26 -28 L-24 -38 L-16 -30 M-12 -30 L-8 -38 L-6 -26', '#f0b070')), R(14, 34, 66, 86, '#f7c9b8') + R(120, 24, 66, 96, '#cfdff3') + P('M100 120 V56', 'none', 'stroke-width="6"') + R(88, 16, 24, 46, '#6a6a6a', 6) + C(100, 28, 7, '#e5594f', NS) + C(100, 49, 7, '#7fd08a', NS)][i], 3)}</div><b>${zh(r.n)}</b><span>${zh(r.d)}</span></button>`).join('')}</div>`, J.b); $$('button', w).forEach(b => tap(b, () => { SND.pop(); res(b.dataset.k); })); }); await J.alive();
      }
      const Q = ROADS[rk], GY = 560, W = Q.len + 700, hy = x => GY - Q.h(x), slope = x => (Q.h(x + 6) - Q.h(x - 6)) / 12;
      let path = `M-300 ${GY}`; for (let x = -300; x <= W; x += 20) path += ` L${x} ${hy(x).toFixed(1)}`; const deco = Array.from({ length: Math.floor(W / 230) }, (_, i) => { const x = i * 230 + 60, y = hy(x) - 4, near = Q.light.some(l => Math.abs(l + 130 - x) < 190) || x > Q.len - 60; if (near) return ''; return rk === 'shop' ? `<g transform="translate(${x} ${y})">${R(-90, -230 - i % 3 * 26, 180, 230 + i % 3 * 26, ['#f7c9b8', '#cfdff3', '#f6dfa4', '#cbe8d8'][i % 4], 4)}${A.awn(-94, -150, 188, 24, ['#e5706a', '#7cc4a0', '#a890c8'][i % 3], '#fffdf4', 7)}${A.glass(-74, -112, 82, 82)}${R(28, -118, 48, 118, '#c98f72', 6)}</g>` : i % 3 === 1 ? A.bush(x, y, 1, Q.c[1]) : A.tree(x, y, 1 + (i % 3) * .25, i % 2 ? '#a8d678' : '#8fce7c'); }).join('');
      const zebra = Q.light.map(l => { const y = GY; return `<path d="M${l + 40} ${y} H${l + 260} V704 H${l + 40}Z" fill="#b9b8b4" stroke="none"/>${[0, 1, 2, 3].map(i => R(l + 56 + i * 52, y + 14, 30, 70, '#fffdf6', 3, NS)).join('')}`; }).join('');
      J.fresh(`<div class="gsk">${A.doc(1024, 704, R(0, 0, 1024, 704, '#cfeaf5', 0, NS) + A.cloud(160, 90, 1.1) + A.cloud(700, 60, 1))}</div><div class="gwd">${A.doc(W, 704, P(`M-300 380 Q200 250 700 340 T1700 320 T2700 330 T${W} 320 V704 H-300Z`, Q.c[0], NS) + deco + P(path + ` V704 H-300Z`, rk === 'shop' ? '#f3e4c0' : '#a5d68c', NS) + P(path, 'none') + P(path, 'none', `stroke="${rk === 'shop' ? '#e0cda4' : '#f0dfb4'}" stroke-width="20" transform="translate(0 13)"`) + zebra + `<g transform="translate(${Q.len + 330} ${GY})">${P('M-150 0 V-190 L0 -300 L150 -190 V0Z', '#ffe9c4') + P('M-180 -180 L0 -318 L180 -180', 'none', 'stroke="#c89ab8" stroke-width="22"') + P('M-180 -180 L0 -318 L180 -180', 'none', 'stroke-width="3"')}${R(-110, -130, 74, 130, '#c89ab8', 10)}${A.glass(20, -130, 80, 70)}${A.flowers(10, 0, ['#ff9db8', '#ffd24d'], 6)}</g>`)}</div><div class="gpd"></div>`);
      const wd = $('.gwd', J.b), pd = $('.gpd', J.b), VG = ['tomato', 'pumpkin', 'radish', 'corn', 'cabbage', 'lemon', 'sweet'], q = { x: 160, v: 0, drop: 0, left: 0, cat: 0 };
      Q.light.forEach(l => { l = el(`<div class="glt" data-x="${l}" style="left:${l - 6}px;top:${GY - 214}px">${svg(60, 216, P('M30 214 V96', 'none', 'stroke-width="9"') + R(6, 4, 48, 94, '#6a6a6a', 12), 3)}<i class="r"></i><i class="g"></i></div>`, wd); });
      const LT = $$('.glt', wd).map((e, i) => ({ e, x: +e.dataset.x, on: 0, t: 0, cars: [] })), gn = actor(wd, 'granny', 40, GY + 6, 116, { arm: 'hold' }), cart = el(`<div class="gct"><div class="gcv"></div><div class="gcb">${svg(190, 130, P('M6 10 H26 L44 88 H164', 'none', 'stroke-width="6"') + P('M30 34 H184 L166 88 H44Z', '#ffd966', 'fill-opacity=".5"') + P('M64 36 L70 86 M100 36 V86 M136 36 L132 86 M36 60 H174', 'none', 'stroke-width="2.4"') + C(64, 108, 15, '#6a6a6a') + C(146, 108, 15, '#6a6a6a') + C(64, 108, 5, '#d8d2c4') + C(146, 108, 5, '#d8d2c4'), 3.4)}</div></div>`, wd), cv = $('.gcv', cart);
      const V = VG.map((k, i) => ({ k, o: -44 + (i % 4) * 30 + (i > 3 ? 15 : 0), y: i > 3 ? 1 : 0, v: 0, st: 0, e: el(`<div class="gvg" data-k="${k}">${ITEM[k].ic}</div>`, cv) })); let tx = null, over = 0, said = 0, ps = 0;
      const say = (t, m = 1700) => { if (performance.now() - said > 1500) { said = performance.now(); gn.say(t, m); } };
      const mt = actor(wd, Q.meet[0], Q.meet[1] + 60, hy(Q.meet[1] + 60) + 4, 104, { mood: 'ok' }); mt.met = 0; mt.e.style.zIndex = 1; gn.e.style.zIndex = 3;
      const ct = Q.cat ? { x: Q.cat, on: 1, n: 0, t: 0, e: el(`<div class="gca" style="left:${Q.cat - 60}px;top:${GY - 62}px">${svg(120, 76, P('M20 66 Q2 40 26 30 Q60 14 98 36 Q116 52 100 68Z', '#f0b070') + C(28, 34, 22, '#f0b070') + P('M12 20 L10 0 L26 12 M32 12 L46 0 L46 22', '#f0b070') + P('M98 62 Q122 60 114 40', 'none', 'stroke-width="9"') + P('M18 34 q4 4 8 0 M32 34 q4 4 8 0 M27 41 v4', 'none') + P('M56 26 q4 8 0 14 M72 24 q4 8 0 14 M86 30 q4 8 0 12', 'none', 'stroke="#c47a3c" stroke-width="4"'), 3)}</div>`, wd) } : null;
      const catUp = ride => { ct.on = 0; if (ride) { q.cat = 1; ct.e.remove(); el(`<div class="gcr">${ct.e.innerHTML}</div>`, cv); say('喵！牠說牠也要回家。'); puffW(ct.x, GY - 80, ICN.heart); } else { ct.e.animate([{ transform: 'none' }, { transform: 'translate(180px,70px)', opacity: 0 }], { duration: 1500, fill: 'forwards' }); say('貓咪睡醒，自己走開了。'); } }, puffW = (x, y, i) => puff(x - cam, y, i, 6, 60);
      let cam = 0; J.hint('手指按在車子前面，就會往前推'); const hn = hand(J.sc, 640, 560);
      drag(pd, { down(x, y) { hn.remove(); const wx = x + cam; ps = 0; if (ct && ct.on && Math.abs(wx - ct.x) < 90 && Math.abs(y - GY - 34) < 70) { ps = 1; if (Math.abs(q.x - ct.x) < 330) { ct.n++; tone(150, .3, 'sawtooth', 0, .04, 170); puffW(ct.x - 20, GY, ICN.heart); ct.e.animate([{ transform: 'none' }, { transform: 'scale(1.06,.94)' }, { transform: 'none' }], 260); if (ct.n >= 3) catUp(1); else say(['摸摸牠，牠在呼嚕呢。', '牠好像很喜歡你。'][ct.n - 1]); } return; } const f = V.find(v => v.st === 2 && Math.hypot(v.wx - wx, hy(v.wx) + 48 - y) < 58); if (f) { ps = 1; back(f); return; } tx = x; }, move(x) { if (!ps) tx = x; }, up() { tx = null; } });
      const back = v => { v.st = 0; v.o = clamp(v.o, -50, 50); v.v = 0; v.e.classList.remove('gd'); cv.appendChild(v.e); SND.pop(); say('謝謝你，撿得好快！'); }, out = v => { v.st = 1; v.wx = q.x + v.o; v.wv = q.v * .4 + (v.o > 0 ? 90 : -90); v.py = 90; v.vy = 230; q.drop++; v.e.classList.add('gd'); wd.appendChild(v.e); tone(640, .16, 'triangle', 0, .13, 320); say(pick1([`哎呀，${ITEM[v.k].n}跳車了！`, '慢一點慢一點，菜會頭暈！', '點一下，就能把它撿回來！'])); };
      loop(dt => {
        if (over) return; const f = 1, sx = q.x - cam; let tg = 0; if (tx !== null) { const d = tx - sx; tg = Math.abs(d) < 30 ? 0 : clamp((d - Math.sign(d) * 30) / 230, -1, 1) * 300; }
        const sl = slope(q.x), a = (tg - q.v) * (tx === null ? 2.2 : 3.4) - sl * 520; let nv = q.v + a * dt; if (tx === null && Math.abs(sl) < .02 && Math.abs(nv) < 6) nv = 0; let acc = (nv - q.v) / Math.max(dt, .001); q.v = clamp(nv, -200, 430); let nx = q.x + q.v * dt;
        for (const L of LT) {      // 紅綠燈:紅燈時奶奶會拉住車子;走在斑馬線上的時候燈會等人
          L.t += dt; const cr = q.x > L.x - 30 && q.x < L.x + 300, near = Math.abs(q.x - L.x) < 520; if (L.t > (L.on ? 6 : 4) && !cr) { L.on = 1 - L.on; L.t = 0; L.e.classList.toggle('go', !!L.on); if (near) L.on ? SND.bell() : SND.soft(); if (L.on && near && q.x < L.x) say('綠燈了，左右看一看，走吧！'); }
          if (!L.on && q.x <= L.x - 60 && nx > L.x - 60) { nx = L.x - 60; if (q.v > 40) acc = -q.v * 9; q.v = 0; say('紅燈，我們等一下。'); }
          if (!L.on && near && Math.random() < dt * .9 && L.cars.length < 2 && L.t < 3) { const c = el(`<div class="gcar" style="left:${L.x + 80 + rnd(40)}px">${svg(110, 90, P('M10 78 V36 Q12 10 55 10 Q98 10 100 36 V78Z', pick1(BAL)) + P('M22 40 Q24 20 55 20 Q86 20 88 40Z', '#cdeaf5') + C(26, 60, 8, '#ffe48a') + C(84, 60, 8, '#ffe48a') + R(14, 74, 20, 14, '#5e5850', 4) + R(76, 74, 20, 14, '#5e5850', 4), 3)}</div>`, wd); L.cars.push(c); c.animate([{ transform: 'translateY(420px) scale(.8)' }, { transform: 'translateY(560px) scale(1.35)' }, { transform: 'translateY(860px) scale(1.7)' }], { duration: 1500 }).onfinish = () => { c.remove(); L.cars.splice(L.cars.indexOf(c), 1); }; noise(.4, 0, .04, 300); }
        }
        if (ct && ct.on) { if (nx > ct.x - 170) { nx = ct.x - 170; if (q.v > 40) acc = -q.v * 9; q.v = 0; ct.t += dt; if (ct.t < .1) say('有貓咪在睡覺。摸摸牠，還是等牠一下？', 2600); if (ct.t > 9) catUp(0); } }
        q.x = Math.max(120, nx); const y = hy(q.x), an = -Math.atan(sl); cart.style.transform = `translate(${q.x}px,${y}px) rotate(${an}rad)`;
        V.forEach(v => { if (v.st === 0) { v.v += (-acc * .55 + sl * -260 - v.v * 3.4) * dt; v.o += v.v * dt; const m = 56 - v.y * 6; if (Math.abs(v.o) > m) { const hard = Math.abs(v.v); v.o = Math.sign(v.o) * m; if (hard > (v.y ? 105 : 150)) { out(v); return; } if (hard > 50) tone(200 + rnd(80), .05, 'triangle', 0, .05); v.v *= -.35; } v.e.style.transform = `translate(${v.o}px,${-v.y * 26 - Math.min(9, Math.abs(v.v) * .06)}px) rotate(${v.o * 3}deg)`; }
          else if (v.st > 0 && v.st < 3) { if (v.st === 1) { v.vy -= 700 * dt; v.py += v.vy * dt; if (v.py <= 0) { v.py = 0; v.vy = v.vy < -120 ? -v.vy * .4 : 0; if (!v.vy) v.st = 2; } } v.wv += -slope(v.wx) * 420 * dt - v.wv * 1.6 * dt; v.wx += v.wv * dt; v.e.style.transform = `translate(${v.wx}px,${hy(v.wx) - v.py}px) rotate(${v.wx * 2}deg)`; if (v.wx < cam - 90) { v.st = 3; q.left++; } } });
        for (const r of [0, 1]) { const W2 = V.filter(v => v.st === 0 && v.y === r).sort((a, b) => a.o - b.o); for (let i = 1; i < W2.length; i++) if (W2[i].o - W2[i - 1].o < 27) { const m = (W2[i].o + W2[i - 1].o) / 2, k = (W2[i].v + W2[i - 1].v) / 2; W2[i].o = m + 13.5; W2[i - 1].o = m - 13.5; W2[i].v += (k - W2[i].v) * .3; W2[i - 1].v += (k - W2[i - 1].v) * .3; } }      // 菜會互相推擠
        const gx = q.x - 122; if (Math.abs(q.v) > 12) { if (!gn.wk) { gn.wk = 1; gn.b.classList.add('wk'); } } else if (gn.wk) { gn.wk = 0; gn.b.classList.remove('wk'); } gn.at(gx, hy(gx) + 6, 3);
        if (!mt.met && q.x > Q.meet[1] - 60) { mt.met = 1; mt.set({ mood: 'happy', arm: 'wave' }); mt.hop(2); mt.say({ rabbit: '上面的風好涼！下坡要慢慢來喔。', owl: '早安。小心，前面有樹根。', otter: '哇，好多菜！晚上可以去吃飯嗎？' }[Q.meet[0]], 2600); }
        cam += (clamp(q.x - 360 + q.v * .3, 0, W - 1024) - cam) * Math.min(1, dt * 4); wd.style.transform = `translateX(${-cam}px)`; if (q.x > Q.len) { over = 1; fin(); }
      }, J.b);
      async function fin() {
        V.forEach(v => { if (v.st === 1 || v.st === 2) { v.st = 3; q.left++; } }); const e = grannyEnd(q), bx = Q.len + 60; J.hint(''); gn.b.classList.remove('wk'); await gn.go(bx - 60, GY + 40, 500); cam = W - 1024; wd.animate([{ transform: wd.style.transform }, { transform: `translateX(${-cam}px)` }], { duration: 600 / KIT.fast }); wd.style.transform = `translateX(${-cam}px)`; gn.set({ mood: 'happy', arm: 'up' }); gn.say('到家了！謝謝你陪奶奶走這一段。', 1800); await J.wait(1600);
        const cx = cam + 512, table = (s) => el(`<div class="gtt" style="left:${cx - 130}px;top:${GY - 20}px">${s}</div>`, wd), hold = k => `<svg x="50" y="118" width="60" height="60" viewBox="0 0 48 48">${ITEM[k].ic}</svg>`;
        if (e === 'smooth') { table(svg(260, 170, P('M30 60 V168 M230 60 V168', 'none', 'stroke-width="9"') + R(6, 52, 248, 20, '#d9a566', 8) + P('M70 50 Q78 14 130 14 Q182 14 190 50Z', '#fff') + E(130, 16, 58, 14, '#a8dc9c') + C(110, 10, 11, '#ef6a50') + C(140, 6, 11, '#ef6a50') + C(158, 14, 8, '#ffd24d'), 3)); SND.ok(); gn.say('一點傷都沒有，做沙拉剛剛好！', 2000); await gn.hop(2); puff(512, 480, ICN.spark, 8, 140); await J.wait(1500); }
        else if (e === 'parade') { const F = crowdOf(J, Math.min(5, q.left + 1)), gone = V.filter(v => v.st === 3), P2 = F.map((f, i) => actor(wd, f, cam - 80 - i * 110, GY + 90, 116, { mood: 'happy', arm: 'up', ov: hold((gone[i % gone.length]).k) })); P2.forEach((a, i) => a.go(cam + 640 - i * 125, GY + 90, 1700)); await J.wait(1800); P2[0].say('這是你們掉的菜嗎？', 1600); await J.wait(1300); table(svg(260, 170, R(16, 60, 228, 90, '#8a7a68', 20) + E(130, 60, 114, 26, '#f3b05c') + C(90, 58, 12, '#ef6a50') + C(130, 64, 12, '#a8dc9c') + C(170, 56, 12, '#ffd24d') + P('M90 30 q-8 -12 0 -22 M130 26 q-8 -12 0 -22 M170 30 q-8 -12 0 -22', 'none', 'stroke="#fff" stroke-width="6"'), 3)).style.zIndex = 900; gn.say('來來來，全部留下來吃火鍋！', 2000); await Promise.all(P2.map(a => a.hop(3))); await J.wait(1200); }
        else if (e === 'cat') { cart.style.zIndex = 5; gn.say('哎呀，這位小客人要住下來嗎？', 1900); const r = $('.gcr', cv); r && r.animate([{ transform: 'none' }, { transform: 'translateY(-16px)' }, { transform: 'none' }], { duration: 600, iterations: 3 }); tone(480, .4, 'triangle', .2, .1, 700); await J.wait(1700); puff(512, 470, ICN.heart, 9, 150); fly(DO.fish, 400, 420, [clamp(q.x - cam, 60, 960), 480]); await J.wait(1500); }
        else { gn.set({ mood: 'ok', arm: 'cheek' }); for (const t of ['一、二、三……', '咦，再數一次……', '怎麼多了一顆？']) { gn.say(t, 1100); await J.wait(1000); } const o = actor(wd, Q.meet[0], cam + 1100, GY + 60, 120, { mood: 'wow' }); await o.go(cam + 700, GY + 60, 900); o.say(pick1(['啊，那顆是我的！我剛剛也在推車……', '不要看我，我只是剛好路過。', '它一定是自己想來的。']), 2000); await J.wait(1700); gn.set({ mood: 'happy', arm: 'up' }); }
        await J.wait(500); J.finish(e);
      }
    }
  };

  /* ========== 9 小兔找家:豆豆記得三個線索(門的顏色、旁邊有什麼、聞到什麼)。看得到的先比對,味道要走到門口才聞得到 ========== */
  const HDOOR = { red: ['紅色', '#e5706a'], blue: ['藍色', '#7ab4de'], yellow: ['黃色', '#ffd24d'], green: ['綠色', '#86c98a'], purple: ['紫色', '#b79ad8'] };
  const HSIDE = { tree: ['一棵大樹', A.tree(0, 0, .95)], mail: ['一個信箱', P('M0 0 V-70', 'none', 'stroke-width="9"') + P('M-28 -70 V-98 Q-28 -118 -8 -118 H22 Q34 -118 34 -100 V-70Z', '#8fc6e8') + P('M34 -100 h12 v-14', 'none', 'stroke="#e5594f" stroke-width="6"')], pots: ['三盆花', [-34, 0, 34].map((x, i) => P(`M${x - 13} -26 H${x + 13} L${x + 9} 0 H${x - 9}Z`, '#d6865c') + P(`M${x} -26 V-46`, 'none', 'stroke="#4d8a2e" stroke-width="4"') + C(x, -52, 11, ['#ff9db8', '#ffd24d', '#c8a8e8'][i]) + C(x, -52, 4, '#fff', NS)).join('')], bike: ['一台腳踏車', C(-30, -24, 22, 'none', 'stroke-width="5"') + C(34, -24, 22, 'none', 'stroke-width="5"') + P('M-30 -24 L-8 -58 L24 -58 L34 -24 L2 -24 L-8 -58 M24 -58 L20 -74 H34 M-14 -64 H0', 'none', 'stroke="#e5706a" stroke-width="6"')], pond: ['一個小水池', E(0, -6, 58, 17, '#cfd8dc') + E(0, -9, 46, 11, '#9fdcf0', 'stroke-width="2"') + P('M-10 -12 q8 -12 18 0', '#8cc06a')] };
  const HSMELL = { bread: ['麵包香', A.ic(P('M8 40 Q4 18 32 16 Q60 18 56 40 Q56 50 32 50 Q8 50 8 40Z', '#f3b05c') + P('M20 26 l6 10 M32 23 l5 11 M44 26 l4 9', 'none', 'stroke="#c47a3c"'))], soap: ['肥皂香', A.ic(R(12, 28, 40, 24, '#c8e6f6', 10) + C(22, 18, 8, '#fff') + C(40, 14, 6, '#fff') + C(48, 24, 4, '#fff'))], soup: ['熱湯的香味', A.ic(P('M8 30 H56 Q54 56 32 56 Q10 56 8 30Z', '#f29a94') + P('M22 22 q-6 -7 0 -14 M34 22 q-6 -7 0 -14 M44 22 q-6 -7 0 -14', 'none'))], flower: ['花香', ITEM.flower.ic] };
  function lostHouses() {      // 一定只有一間三個線索都對;有三間只差一樣,所以要看仔細
    const rk = o => pick1(Object.keys(o)), no = (o, v) => pick1(Object.keys(o).filter(k => k !== v)), t = { d: rk(HDOOR), s: rk(HSIDE), m: rk(HSMELL), ok: 1 }, L = [t, { ...t, d: no(HDOOR, t.d), ok: 0 }, { ...t, s: no(HSIDE, t.s), ok: 0 }, { ...t, m: no(HSMELL, t.m), ok: 0 }]; while (L.length < 7) L.push({ d: no(HDOOR, t.d), s: no(HSIDE, t.s), m: rk(HSMELL), ok: 0 }); return shuf(L);
  }
  const lostEnd = q => q.wrong >= 2 ? 'parade' : q.song ? 'song' : q.wrong === 0 ? 'hero' : 'treat';
  JOB.lost = {
    n: '小兔找家', at: 'eel1', sx: 480, whos: ['bun'], money: 25, know: ['lostKid'], food: ['radish', 'milk', 'berry', 'wheat'], mat: ['button', 'ribbon', 'shell', 'bead'],
    bill: ['豆豆又忘記回家的路了，誰的眼睛最會找東西？', '有一隻小兔子說：「我家的門很漂亮。」只有這樣，怎麼找？', '胖吉巡邏時遇到迷路的小兔，需要一位小幫手。'], asks: ['我……我本來在追蝴蝶，然後就不知道這裡是哪裡了。', '你可以陪我回家嗎？我記得一點點樣子。'], sos: ['嗚嗚，媽媽呢？我站在這裡沒有亂跑喔。', '每一間房子都長得好像，我不知道哪一間是我家。'],
    ends: {
      hero: { t: '眼睛最亮的小幫手', r: '第一次就找對了！兔媽媽緊緊抱住豆豆，豆豆說你的眼睛會發光。', m: '你好厲害喔，一次就找到我家！我長大也要當會找東西的人。' }, song: { t: '一路唱回家', r: '你們邊走邊唱，兔媽媽遠遠就聽到歌聲，跑出來一起唱最後一句。', m: '那首歌我現在每天都唱，媽媽說她會背了。' },
      parade: { t: '全部的鄰居都來了', r: '問過的鄰居通通跟來幫忙，兔媽媽打開門，看到好長好長的隊伍！', m: '那天好多人陪我回家，我認識了一整排的鄰居！' }, treat: { t: '香噴噴的謝禮', r: '雖然敲錯一次門，還是找到了。兔媽媽請你們坐下來，吃剛做好的點心。', m: '敲錯門的那一家，後來請我去他家玩耶！' }
    },
    async run(J) {
      const L = J.o.houses || lostHouses(), t = L.find(h => h.ok), W = L.length * 410 + 40, q = { wrong: 0, song: 0 }; let cam = 0, at = -1, busy = 1; const DD = shuf(outOf(T.day).filter(i => !['bun', 'bear'].includes(i))), join = [];
      const roof = ['#d77f68', '#8fc6a0', '#a890c8', '#d9954c', '#7fb2cf'], wall = ['#ffe9c4', '#f6fbf4', '#ffe0d2', '#e8f0fa', '#f6ecd0'], hx = i => i * 410 + 150;
      const hs = (h, i) => { const x = hx(i), a = (i * 3 + 1) % 5, b = (i * 2) % 5; return `${R(x - 122, 438, 336, 34, '#b8dc9c', 17, 'stroke="#8fbf78"')}<g transform="translate(${x} 440)">${P('M-86 0 V-190 H86 V0Z', wall[b])}${i % 2 ? P('M-108 -184 L-70 -264 H70 L108 -184Z', roof[a]) : P('M-110 -178 L0 -286 L110 -178Z', roof[a])}${i % 2 ? '' : C(0, -214, 17, '#ffeeb8')}${R(-72, -158, 56, 54, '#cdeaf5', 8) + P('M-44 -158 V-104 M-72 -131 H-16', 'none', 'stroke-width="2.4"')}${P('M6 0 V-112 Q6 -134 40 -134 Q74 -134 74 -112 V0Z', HDOOR[h.d][1])}${C(62, -60, 5, '#ffe48a', 'stroke-width="2"')}</g><g transform="translate(${x + 146} 456) scale(${h.s === 'tree' ? 1.05 : 1.12})">${HSIDE[h.s][1]}</g>`; };
      J.fresh(`<div class="gsk">${A.doc(1024, 704, R(0, 0, 1024, 704, '#cfeaf5', 0, NS) + A.cloud(140, 110, 1) + A.cloud(700, 90, 1.2) + P('M0 330 Q250 230 520 300 T1024 270 V704 H0Z', '#c4e4bc', NS))}</div><div class="gwd lsw">${A.doc(W, 704, P(`M0 436 H${W} V704 H0Z`, '#f3e4c0', NS) + P(`M0 438 H${W}`) + P(`M0 590 H${W} V704 H0Z`, '#a5d68c', NS) + P(`M0 590 H${W}`, 'none', 'stroke="#7cb668"') + L.map((h, i) => A.bush(hx(i) - 120, 440, .7, '#a3d694')).join('') + L.map(hs).join(''))}${L.map((h, i) => `<div class="lsh" data-i="${i}" style="left:${hx(i) - 110}px"></div>`).join('')}</div><div class="lsc"></div>`);
      const wd = $('.gwd', J.b); wd.style.width = W + 'px'; const mv = c => { cam = clamp(c, 0, W - 1024); wd.style.transform = `translateX(${-cam}px)`; }; const bear = actor(wd, 'bear', 120, 636, 150, { mood: 'ok', wear: T.wear.bear && T.wear.bear.neck ? { neck: T.wear.bear.neck } : {}, ov: '<path d="M42 30 Q80 6 118 30 L122 44 Q80 30 38 44Z" fill="#5f86b8"/><circle cx="80" cy="26" r="7" fill="#ffe48a"/>' }), bun = actor(wd, 'bun', 230, 640, 140, { mood: 'sad' });
      const card = n => { $('.lsc', J.b).innerHTML = `<b>${zh('豆豆記得')}</b>${[`<svg viewBox="0 0 60 60"><g stroke="${INK}" stroke-width="3">${P('M14 56 V18 Q14 6 30 6 Q46 6 46 18 V56Z', HDOOR[t.d][1])}${C(38, 34, 3, '#ffe48a')}</g></svg>`, `<svg viewBox="-80 -${t.s === 'tree' ? 190 : 124} 160 ${t.s === 'tree' ? 194 : 130}"><g fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${HSIDE[t.s][1]}</g></svg>`, HSMELL[t.m][1]].map((s, i) => `<i class="${i < n ? 'on' : ''}">${i < n ? s : '<u>？</u>'}</i>`).join('')}`; }; card(0);
      await J.wait(200); await J.talk('bear', ['我巡邏的時候遇到豆豆。牠站在原地等，做得很好！', NK.lostKid]);
      const k = await J.talk('bun', '嗚……我想回家……', ['蹲[ㄉㄨㄣ]下來，慢慢聽牠說', '牽著牠的手', '唱歌給牠聽']); if (k === 2) { q.song = 1; [523, 587, 659, 523, 659, 698, 784].forEach((f, i) => tone(f, .22, 'triangle', i * .2, .1)); puff(230, 520, ICN.note, 6, 90); } else SND.heart(); bun.set({ mood: 'happy', arm: 'wave' }); await J.wait(700);
      await J.talk('bun', [`我家的門是${HDOOR[t.d][0]}的！`, `旁邊有${HSIDE[t.s][0]}，我常常在那裡玩。`]); card(2); await J.talk('bun', `還有還有，站在門口會聞到${HSMELL[t.m][0]}。`); card(3); J.hint('左右拖著找，點房子就會走過去'); busy = 0;
      let hit = null; drag(wd, { down(x, y, ev) { hit = ev.target.closest('.lsh'); }, move(x, y, dx) { mv(cam - dx); }, up(x, y, m) { if (m < 14 && hit && !busy) visit(+hit.dataset.i); } });
      async function visit(i) {
        busy = 1; $$('.lsb', J.b).forEach(e => e.remove()); at = i; const h = L[i], x = hx(i), far = Math.abs(bun.x - x), c0 = cam; const c1 = clamp(x - 512, 0, W - 1024); wd.animate([{ transform: `translateX(${-c0}px)` }, { transform: `translateX(${-c1}px)` }], { duration: Math.max(400, far * 1.6) / KIT.fast }); mv(c1); if (q.song) [523, 587, 659].forEach((f, n) => tone(f, .16, 'triangle', n * .2, .05)); bun.set({ arm: 'wave' }); join.forEach((a, n) => a.go(x - 260 - n * 74, 650, Math.max(400, far * 1.7))); bear.go(Math.max(84, x - 130), 636, Math.max(400, far * 1.6)); await bun.go(x + 6, 640, Math.max(400, far * 1.6)); bun.set({ arm: 'cheek', mood: 'ok' }); bun.say('聞聞看……', 900); await J.wait(800);
        const s = el(`<div class="lss" style="left:${x + 40}px"><span>${HSMELL[h.m][1]}</span><b>${zh('有' + HSMELL[h.m][0])}</b></div>`, wd); await J.wait(500); const b = el(`<div class="lsb">${btn('按門鈴', 'g', DO.note)}${btn('再找找看', 'w')}</div>`, J.b), B = $$('.bt', b); busy = 0;
        tap(B[0], () => { SND.bell(); b.remove(); s.remove(); h.ok ? home(i) : wrong(i); }); tap(B[1], () => { SND.pop(); b.remove(); s.remove(); }); wait(5200).then(() => s.remove());
      }
      async function wrong(i) {
        busy = 1; q.wrong++; const id = DD[(q.wrong - 1) % DD.length], a = actor(wd, id, hx(i) + 40, 470, 116, { mood: 'ok', arm: 'wave' }); a.e.style.zIndex = 2; await a.go(hx(i) + 90, 560, 500); const no = L[i].d !== t.d ? `豆豆的家，門不是這個顏色。我這扇門是${HDOOR[L[i].d][0]}的！` : L[i].s !== t.s ? `你看，我家旁邊是${HSIDE[L[i].s][0]}，不太一樣吧？` : `我家只有${HSMELL[L[i].m][0]}，沒有${HSMELL[t.m][0]}耶。`;
        await J.talk(id, [pick1(['咦，你們找誰呀？', '來了來了！啊，不是送信的。', '哇，今天有客人！']), no + (q.wrong >= 2 ? '我也來幫你們找！' : '')]); if (q.wrong >= 2) { if (!join.length && q.wrong === 2) { const f = actor(wd, DD[0], hx(i) - 200, 650, 116, { mood: 'happy', arm: 'up' }); join.push(f); } a.set({ mood: 'happy', arm: 'up' }); join.push(a); a.go(hx(i) - 260 - join.length * 60, 650, 600); } else { await a.go(hx(i) + 40, 470, 400); a.e.remove(); } bun.set({ mood: 'ok', arm: 'down' }); L[i].no = 1; $$('.lsh', wd)[i].classList.add('no'); busy = 0;
      }
      async function home(i) {
        busy = 1; J.hint(''); const x = hx(i), e = lostEnd(q), m = actor(wd, { pic: o => npc('bun', { ...o, cl: '#f29ab8', ov: '<path d="M62 134 H100 V188 Q80 194 60 188Z" fill="#fff" stroke-width="2.4"/>' }), r: 1.375, f: .963 }, x + 40, 470, 190, { mood: 'wow', arm: 'up' }); if (q.song && e === 'song') { m.say('是豆豆的歌！', 1400); } m.e.style.zIndex = 2; await m.go(x + 110, 640, 700); bun.set({ mood: 'happy', arm: 'up' }); bun.say('媽媽！', 1300); m.set({ mood: 'happy' }); await bun.go(x + 62, 640, 300); puff(x + 90 - cam, 560, ICN.heart, 10, 130); SND.heart(); await J.wait(1200);
        if (e === 'hero') { bear.say('報告！任務完成！', 1600); bear.set({ mood: 'happy', arm: 'cheek' }); await bun.spin(2); bun.say('你的眼睛會發光！', 1700); await J.wait(1500); } else if (e === 'song') { [523, 587, 659, 523, 659, 698, 784, 784, 698, 659, 587, 523].forEach((f, n) => tone(f, .2, 'triangle', n * .2, .1)); for (let n = 0; n < 3; n++) puff(x + 40 - cam, 480, ICN.note, 6, 160); await Promise.all([m, bun, bear].map(a => a.dance(4))); } else if (e === 'parade') { join.push(...[2, 3, 4].map((n, z) => actor(wd, DD[n], cam - 100 - z * 80, 650, 116, { mood: 'happy', arm: 'up' }))); join.forEach((a, n) => a.go(Math.max(cam + 50, x - 230 - n * 66), 650 + (n % 2) * 26, 900)); await J.wait(900); m.say('哇，怎麼有這麼多人！', 1700); await Promise.all(join.map(a => a.hop(3))); bun.say('他們都是我的新朋友！', 1700); await J.wait(1500); } else { m.say('走累了吧？來吃點心！', 1700); await J.wait(700); [bun, bear].forEach((a, n) => { a.set({ arm: 'hold', ov: `<svg x="50" y="116" width="60" height="60" viewBox="0 0 64 64">${HSMELL.bread[1]}</svg>` }); }); SND.pop(); await J.wait(600); bear.say('嗯！好香！', 1500); await Promise.all([bun.hop(3), bear.hop(3)]); await J.wait(800); }
        J.finish(e);
      }
    }
  };

  /* ========== 10 小餐館冒煙:先離開 → 蹲低走 → 到安全的地方打 119 說清楚 → 消防員處理。流程照知識句,不自己滅火、不潑水;沒有人受傷 ========== */
  const HELM = '<path d="M34 34 Q36 -6 80 -8 Q124 -6 126 34Z" fill="#e5594f"/><path d="M22 34 Q80 14 138 34 L136 44 Q80 26 24 44Z" fill="#ef6a50"/><path d="M80 -8 V18" stroke="#ffd966" stroke-width="6"/><circle cx="80" cy="22" r="9" fill="#ffd966"/>';
  const smokeP = (x, y, s, o = .8) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}">${P('M-60 20 Q-92 14 -80 -12 Q-86 -44 -48 -42 Q-30 -70 4 -52 Q42 -66 52 -34 Q88 -28 76 2 Q74 24 44 20Z', '#c9c6c2', 'stroke="#a5a19b"')}</g>`;
  const fireEnd = q => q.kind === 'smoke' && !q.rush ? 'window' : q.cough === 0 ? 'low' : q.miss === 0 ? 'clear' : 'soup';
  JOB.fire = {
    n: '小餐館冒煙', at: 'cafe', sx: 770, whos: ['pigchef'], money: 35, know: [], food: ['tomato', 'mush', 'egg', 'scallion', 'pumpkin'], mat: ['cloth', 'button', 'ribbon', 'wool'],
    bill: ['今天要做防災演練，煙是假的，步驟是真的。誰來帶隊？', '小餐館的防災演練，還差一位帶大家離開的小隊長。'], asks: ['我們要練習著火的時候怎麼辦，你來當小隊長好嗎？', '今天是防災演練的日子，煙是用機器做的。一起來練習！'], sos: ['廚房冒煙了！大家快來，我們要一起離開。', '鍋子冒出好多煙！接下來該怎麼做才安全？'],
    ends: {
      low: { t: '低姿勢火車', r: '一聲咳嗽也沒有！消防員跟在你後面，大家排成一列，蹲[ㄉㄨㄣ]低繞了廣場一圈。', m: '你教我們的低姿勢，我每天擦地板的時候都在練習。' }, clear: { t: '說得清清楚楚', r: '地點、狀況都說得很清楚，消防車一下就找到了。隊長請你戴上他的帽子！', m: '那天你電話說得真清楚，消防員到現在還在稱讚你。' },
      window: { t: '雲梯上的風景', r: '門關得好好的，大家在窗邊揮手。消防員用雲梯接大家下來，還看到了整個小鎮。', m: '我第一次坐雲梯！從上面看，我的餐館好小一間。' }, soup: { t: '謝謝大家的一鍋湯', r: '大家都平安。阿福老闆煮了一大鍋湯，請消防員和鄰居一起喝。', m: '那天大家都平平安安的，那鍋湯是我煮過最好喝的。' }
    },
    async run(J) {
      const kind = J.o.kind || pick1(['door', 'stair', 'smoke']), drill = J.o.from === 'board' || J.o.from === 'ask', q = { kind, cough: 0, miss: 0, rush: 0 }, no = 2 + rnd(8), F = crowdOf(J, 2), addr = `花園路${'一二三四五六七八九'[no - 1]}號`, up = kind !== 'door', used = ['smokeLow', 'fire119'];
      const fman = (id, x, y, w) => actor(J.b, id, x, y, w, { cl: '#e58a3c', ov: HELM, mood: 'ok', wear: {} }), TRK = () => svg(420, 220, R(6, 60, 280, 116, '#e5594f', 10) + P('M286 60 H356 Q376 62 388 104 L404 124 V176 H286Z', '#ef6a50') + P('M302 76 H350 Q362 78 370 112 H302Z', '#cdeaf5') + R(20, 38, 240, 20, '#e4eaec', 4) + P('M40 38 V58 M80 38 V58 M120 38 V58 M160 38 V58 M200 38 V58 M240 38 V58', 'none', 'stroke-width="2.4"') + R(300, 40, 40, 18, '#8fc6e8', 6) + R(26, 84, 60, 60, '#f7c9b8', 4) + R(100, 84, 60, 60, '#f7c9b8', 4) + R(6, 150, 280, 12, '#fff', 0, 'stroke-width="2"') + [76, 226, 346].map(x => C(x, 182, 28, '#5e5850') + C(x, 182, 12, '#d8d2c4')).join(''), 3.4);
      /* 一、冒煙了:看到什麼都可以點,點錯了大家會說為什麼不行 */
      J.fresh(`${roomBg('#ffe9d2', '#d9a97c', R(60, 60, 330, 26, '#c98f72', 6) + P('M60 420 H400 V470 H60Z', '#b9c6cc') + R(50, 396, 360, 28, '#e4eaec', 6) + E(230, 392, 70, 12, '#5e5850') + P('M160 344 H300 V380 Q296 394 280 394 H180 Q164 394 160 380Z', '#8f9aa4') + P('M300 354 H380', 'none', 'stroke-width="13"') + P('M196 344 q-10 -22 8 -38 q2 16 14 14 q-2 -20 14 -34 q16 22 8 34 q12 -2 12 -14 q14 20 2 38Z', '#ffb04d') + R(800, 120, 150, 350, '#a9714a', 10) + A.glass(824, 150, 100, 110) + R(800, 78, 150, 34, '#7fd08a', 8))}<div class="fsm">${svg(1024, 704, [[230, 250, 1.1], [330, 180, 1.4], [180, 140, 1.5], [440, 110, 1.6], [600, 90, 1.5], [760, 70, 1.2]].map(a => smokeP(...a)).join(''), 3)}</div><div class="fex">${zh('出口')}</div>
        <button class="fb f1" data-k="pot"></button><button class="fb f2" data-k="water">${svg(110, 120, P('M14 34 H96 L84 112 H26Z', '#8fc6e8') + E(55, 34, 41, 10, '#cdeaf5') + P('M14 34 Q55 -24 96 34', 'none', 'stroke-width="5"'), 3.4)}</button><button class="fb f3" data-k="phone">${ICN.phone}</button><button class="fb f4" data-k="exit"></button>`);
      const chef = actor(J.b, 'pigchef', 470, 690, 150, { mood: 'wow', arm: 'up' }), P2 = F.map((f, i) => actor(J.b, f, 600 + i * 120, 694, 132, { mood: 'wow' })); SND.siren(); await J.wait(300);
      await J.talk('pigchef', drill ? '開始演練！現在廚房冒煙了，我們要先做什麼呢？' : '油鍋冒煙了！大家別緊張，我們要先做什麼呢？'); J.hint('點一個：現在要先做什麼？'); hand(J.b, 860, 380);
      await new Promise(res => { let b = 0; $$('.fb', J.b).forEach(e => tap(e, async () => { if (b) return; b = 1; const k = e.dataset.k; SND.pop(); if (k === 'exit') { res(); return; } if (k === 'phone') await J.talk(F[0], ['等一下，這裡有煙，不能在這裡慢慢講電話。', NK.fire119]); else { if (!used.includes('fireOil')) used.push('fireOil'); await J.talk('pigchef', [k === 'water' ? '不可以！千萬不要潑水。' : '別靠近鍋子，那是大人的事。', NK.fireOil]); } b = 0; })); }); await J.alive();
      chef.say('對，我們先離開！', 1300); [chef, ...P2].forEach((a, i) => a.go(860 + i * 20, 690, 700)); await J.wait(1000);
      /* 二、蹲低走:手指高低 = 大家的高低,煙在上面;左右 = 往前走 */
      const exX = 930; J.fresh(`<div class="rbg">${svg(1024, 704, R(0, 0, 1024, 560, '#f3dcc0', 0, NS) + R(0, 560, 1024, 144, '#c9a27c', 0, NS) + P('M0 560 H1024') + [140, 420, 640].map(x => R(x, 270, 110, 84, '#fff8dc', 6) + P(`M${x + 20} 332 l24 -30 l20 18 l16 -12 l14 24Z`, '#a8dc9c', 'stroke-width="2"')).join('') + (kind === 'stair' ? R(700, 220, 118, 340, '#c5ced2', 6) + P('M759 220 V560', 'none') + C(838, 400, 8, '#ffd24d') : '') + R(858, 200, 150, 360, kind === 'stair' ? '#7fd08a' : '#a9714a', 8) + (kind === 'stair' ? P('M868 540 H896 V500 H924 V460 H952 V420 H996', 'none', 'stroke="#fff" stroke-width="12"') : C(880, 392, 7, '#ffe48a')) + (kind === 'smoke' ? smokeP(930, 560, .8) + smokeP(890, 552, .5) : ''), 3)}</div><div class="fup">${svg(1024, 380, Array.from({ length: 11 }, (_, i) => smokeP(i * 105, 190 + (i % 3) * 30, 1.7, .72)).join('') + R(-20, -40, 1064, 210, '#c9c6c2', 0, 'stroke="none" opacity=".8"'), 3)}</div><div class="fln"></div>${kind === 'stair' ? `<div class="fgn" style="left:759px;top:372px">${zh('電梯')}</div><div class="fgn" style="left:933px;top:372px">${zh('安全梯')}</div>` : `<div class="fgn" style="left:933px;top:372px">${zh('出口')}</div>`}<div class="gpd"></div>`);
      const G3 = [chef.id, ...F].map((id, i) => ({ a: actor(J.b, id, 210 - i * 88, 690, 140, { mood: 'ok' }), x: 210 - i * 88, c: 0 })); let tx = null, ty = 420, over = 0, bad = 0, cg = 0; J.hint('手指壓低，帶大家蹲[ㄉㄨㄣ]低往前走'); const hn = hand(J.sc, 300, 600);
      await new Promise(res => {
        drag($('.gpd', J.b), { down(x, y) { tx = x; ty = y; hn.remove(); }, move(x, y) { tx = x; ty = y; }, up() { tx = null; } });
        loop(dt => {
          if (over) return; const k = KIT.fast > 1 ? 4 : 1; dt *= k; const c = tx === null ? .55 : clamp((ty - 440) / 170, 0, 1); let mvg = 0;
          G3.forEach((g, i) => { g.c += (c - g.c) * Math.min(1, dt * (7 - i * 1.5)); const t = i ? G3[i - 1].x - 92 : tx === null ? g.x : clamp(tx, 100, kind === 'stair' ? 640 : 780), v = clamp(t - g.x, -150 * dt, 150 * dt); if (Math.abs(v) > .3) mvg = 1; g.x += v; g.a.at(g.x, 690); g.a.b.style.transform = `scale(${1 + g.c * .12},${1 - g.c * .42}) rotate(${Math.abs(v) > .3 ? Math.sin(g.x / 11) * 3 : 0}deg)`; });
          bad = tx !== null && c < .5 ? bad + dt : Math.max(0, bad - dt); cg -= dt; if (bad > .75 && cg <= 0) { cg = 2.4; bad = 0; q.cough++; const g = pick1(G3); g.a.set({ mood: 'pain' }); g.a.say(pick1(['咳咳！上面都是煙。', '咳，低一點比較舒服。', '咳咳！我們再蹲[ㄉㄨㄣ]低一點。']), 1500); tone(260, .1, 'sawtooth', 0, .07, 180); tone(240, .12, 'sawtooth', .16, .07, 170); wait(1300).then(() => g.a.e.isConnected && g.a.set({ mood: 'ok' })); }
          if (mvg && Math.random() < dt * 3) noise(.06, 0, .03, 500); if (G3[0].x > (kind === 'stair' ? 620 : 765)) { over = 1; res(); }
        }, J.b);
      }); await J.alive(); J.hint(''); G3.forEach(g => { g.a.b.style.transform = 'scale(1.1,.62)'; }); if (q.cough === 0) G3[0].a.say('大家都蹲[ㄉㄨㄣ]得好低，做得好！', 1300); await J.wait(700);
      if (kind === 'stair') { J.hint('要從哪裡下樓？點一個'); await new Promise(res => { const L = el('<div><button class="fbx" style="left:690px;top:280px;width:140px;height:350px" data-k="lift"></button><button class="fbx" style="left:850px;top:260px;width:166px;height:370px" data-k="stair"></button></div>', J.b); let b = 0; $$('button', L).forEach(e => tap(e, async () => { if (b) return; b = 1; SND.pop(); if (e.dataset.k === 'stair') return res(); used.push('fireExit'); await J.talk('pigchef', ['電梯現在不能坐！', NK.fireExit]); b = 0; })); }); await J.alive(); if (!used.includes('fireExit')) { used.push('fireExit'); await J.talk('pigchef', NK.fireExit); } }
      if (kind === 'smoke') {
        const k = await J.talk('pigchef', '門縫下面冒出好多煙，外面全是濃煙！怎麼辦呢？', ['關好門，留在房間裡打 119', '打開門衝出去']); if (k === 1) { q.rush = 1; await J.talk(F[0], ['不行不行，外面的煙太濃了！', NK.smokeLow]); }
        J.fresh(`<div class="rbg">${svg(1024, 704, R(0, 0, 1024, 500, '#e2ecd8', 0, NS) + R(0, 500, 1024, 204, '#c9a27c', 0, NS) + P('M0 500 H1024') + R(110, 120, 210, 380, '#5e5850', 4) + smokeP(210, 300, 1.2, .9) + smokeP(230, 420, 1.1, .9) + smokeP(190, 180, 1, .9) + R(560, 110, 330, 240, '#cdeaf5', 10) + P('M725 110 V350', 'none', 'stroke-width="6"') + P('M560 330 Q700 280 890 330 V350 H560Z', '#a5d68c', 'stroke-width="2"'), 3)}</div><div class="fdr">${svg(210, 380, R(0, 0, 210, 380, '#a9714a', 4) + R(24, 26, 162, 140, '#c48a55', 6) + R(24, 200, 162, 150, '#c48a55', 6) + C(24, 190, 9, '#ffe48a'), 3.4)}</div>`);
        const R2 = [chef.id, ...F].map((id, i) => actor(J.b, id, 560 + i * 140, 690, 150, { mood: 'ok' })); J.hint('把門推過去關緊'); const D = $('.fdr', J.b), hn2 = hand(J.sc, 420, 420); let dx = 250; const pd = () => { D.style.transform = `translateX(${dx}px)`; }; pd(); await new Promise(res => drag(D, { down() { hn2.remove(); }, move(x, y, mx) { dx = clamp(dx + mx, 0, 260); pd(); }, up() { if (dx < 40) { dx = 0; pd(); SND.pull(); res(); } } })); await J.alive(); D.style.pointerEvents = 'none'; J.hint(''); R2[0].say('門關好了，煙進不來了。', 1500); await J.wait(1400); await call(R2, 1); await rescueWin(R2);
      } else {
        J.fresh(street()); const R2 = [chef.id, ...F].map((id, i) => actor(J.b, id, 60 - i * 60, 690, 140, { mood: 'happy' })); R2.forEach((a, i) => a.go(560 + i * 130, 690, 1000)); await J.wait(1100); R2[0].say('到安全的地方了！現在打 119。', 1600); await J.wait(1500); await call(R2, 0); await truck(R2);
      }
      function street() { return `<div class="rbg">${svg(1024, 704, R(0, 0, 1024, 704, '#cfeaf5', 0, NS) + A.cloud(560, 90, 1) + P('M300 330 Q560 240 800 300 T1100 280 V704 H300Z', '#c4e4bc', NS) + A.tree(960, 470, 1.5) + A.bush(700, 470, 1.1) + G(70, -40, 1.16, P('M4 440 V184 H216 V440Z', '#ffdcc0') + (up ? P('M4 190 V60 H216 V190Z', '#ffe9d2') + A.glass(114, 84, 84, 74) + A.glass(20, 84, 74, 74) + P('M-8 60 L18 12 H202 L228 60Z', '#d77f68') + P('M4 184 H216') : P('M-8 184 L18 136 H202 L228 184Z', '#d77f68')) + A.awn(2, 262, 216, 24, '#e5706a', '#fff6e6', 9) + A.glass(20, 296, 92, 88) + R(136, 296, 62, 144, '#a9714a', 10)) + R(0, 470, 1024, 234, '#f3e4c0', 0, NS) + P('M0 470 H1024'), 3)}</div><div class="fst">${svg(400, 300, smokeP(110, 200, .8) + smokeP(160, 130, 1) + smokeP(110, 60, 1.2), 3)}</div><div class="fgn" style="left:198px;top:250px">${zh('小餐館')}</div><div class="fad">${zh(addr)}</div>`; }
      /* 三、打 119:一格一格把話拼起來。說了別的,接電話的人會再問一次 */
      async function call(R2, inside) {
        J.hint(''); const slots = ['', '', ''], ppl = 3, W = el(`<div class="f19"><div class="f19t"><span>${ICN.phone}</span><b>${drill ? '119' : '119'}</b><p></p></div><div class="f19s"><i></i><i></i><i></i></div><div class="f19c"></div></div>`, J.b), dis = t => { $('.f19t p', W).innerHTML = zh(t); speak(t); }, slot = () => $$('.f19s i', W).forEach((e, i) => { e.innerHTML = slots[i] ? zh(slots[i]) : `<u>${zh(['在哪裡', '發生什麼事', '有沒有人受傷'][i])}</u>`; e.classList.toggle('on', !!slots[i]); }); slot(); if (inside) el(`<div class="fgn fsi">${zh('小餐館，' + addr)}</div>`, J.b); tone(480, .3, 'sine', 0, .06); tone(480, .3, 'sine', .5, .06);
        const fa = `花園路${'一二三四五六七八九'[no % 9]}號`, Q = [
          { a: '消防局，您好！請問在什麼地方？', c: [[`${addr}，小餐館`, 1], [`${fa}，小餐館`, '等一下，你看看牌子上的地址，再說一次好嗎？'], ['在一個有很多好吃的地方', '聽起來很好吃！可是我要知道路名和幾號，才找得到你。']] },
          { a: '好，我記下來了。發生什麼事呢？', c: [[inside ? '廚房冒煙，門外都是濃煙' : '廚房的鍋子冒煙了', 1], ['我今天穿了新鞋子', '新鞋子一定很可愛！那現在發生什麼事呢？'], ['快點來就對了！', '我們已經準備出發了。告訴我發生什麼事，我們才知道要帶什麼。']] },
          { a: inside ? '你們做得很好。裡面有幾個人？有人受傷嗎？' : '大家都離開了嗎？有人受傷嗎？', c: [[`${inside ? '我們都在房間裡' : '大家都出來了'}，沒有人受傷`, 2], ['我不知道耶', '沒關係，慢慢來。你點點看身邊的人，數一數。']] }
        ];
        for (let i = 0; i < 3; i++) { dis(Q[i].a); await new Promise(res => { const B = $('.f19c', W); B.innerHTML = ''; shuf(Q[i].c).forEach(([t, r]) => tap(el(btn(t, 'w'), B), async () => { SND.pop(); if (r === 2 && !q.cnt) { dis('先數一數身邊的人，再告訴我。'); await count(); r = 1; } if (r === 1 || r === 2) { slots[i] = t; slot(); SND.heart(); B.innerHTML = ''; await J.wait(450); res(); } else { if (i < 2) q.miss++; dis(r); if (i === 2 && !q.cnt) await count(); } })); }); }
        async function count() { W.classList.add('lo'); J.hint('點每一個人，數一數'); let n = 0; await new Promise(res => R2.forEach(a => { a.e.style.pointerEvents = 'auto'; a.e.classList.add('cn'); const f = () => { if (a.ct) return; a.ct = 1; n++; a.e.classList.remove('cn'); a.set({ arm: 'up', mood: 'happy' }); a.say(['一！', '二！', '三！'][n - 1], 1000); tone(440 + n * 110, .15); a.hop(1); if (n === ppl) res(); }; tap(a.e, f); })); q.cnt = 1; await J.wait(800); W.classList.remove('lo'); J.hint(''); dis('大家都在，太好了！'); await J.wait(700); }
        dis(inside ? '說得很清楚！門關好，在窗邊等，我們馬上到。' : '說得很清楚！請在安全的地方等，我們馬上到。'); await J.wait(1700); W.remove(); $$('.fsi', J.b).forEach(e => e.remove()); SND.siren();
      }
      async function truck(R2) {
        const t = el(`<div class="ftk">${TRK()}</div>`, J.b); t.animate([{ transform: 'translateX(700px) scaleX(-1)' }, { transform: 'translateX(0) scaleX(-1)' }], { duration: 1300 / KIT.fast, easing: 'ease-out' }); await J.wait(1300); const no2 = shuf(outOf(T.day).filter(i => !F.includes(i) && !['pigchef', 'granny', 'bun'].includes(i))).slice(0, 2), M = no2.map((id, i) => fman(id, 800, 690, 150)); M.forEach((m, i) => m.go(330 + i * 110, 660, 900)); R2.forEach((a, i) => a.go(620 + i * 120, 700, 700)); await J.wait(1000); await J.talk({ n: '消防員', pic: npc(no2[0], { ov: HELM, cl: '#e58a3c' }) }, ['我們來了！請告訴我，煙是從哪裡冒出來的？']); J.hint('點一下冒煙的地方'); await new Promise(r => tap(el('<button class="fbx" style="left:80px;top:130px;width:250px;height:360px"></button>', J.b), r)); await J.alive(); J.hint(''); SND.pop(); M[0].say('收到，交給我們！', 1200); await J.wait(900);
        await Promise.all(M.map((m, i) => m.go(256 + i * 14, 545, 700))); M.forEach(m => { m.e.style.opacity = 0; }); noise(1.2, 0, .06, 1400); const s = $('.fst', J.b); await s.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1500 / KIT.fast, fill: 'forwards' }).finished; await J.alive(); M.forEach((m, i) => { m.e.style.opacity = 1; m.set({ mood: 'happy', arm: 'up' }); m.go(330 + i * 120, 690, 700); }); M[0].say('處理好了，大家都很安全！', 1700); await J.wait(1600); await act2(R2, M);
      }
      async function act2(R2, M) {
        const e = fireEnd(q), all = [...R2, ...M]; if (e === 'low') { M[0].say('你們低姿勢做得真好，我們也要跟！', 1700); await J.wait(1400); all.forEach(a => { a.e.animate([{}, {}], 1); a.b.style.transform = 'scale(1.1,.62)'; }); SND.bell(); for (const X of [[-200, 1100], [1200, -900]]) { all.forEach((a, i) => { a.at(X[0] > 0 ? X[0] + i * 100 : X[0] - i * 100, X[0] > 0 ? 700 : 660); }); [0, 1, 2, 3, 4, 5].forEach(k => tone(k % 2 ? 392 : 523, .12, 'triangle', k * .25, .08)); await Promise.all(all.map(a => a.go(X[1] + (a.x - X[0]), a.y, 2300))); } all.forEach((a, i) => { a.b.style.transform = ''; a.at(250 + i * 140, 690).set({ mood: 'happy', arm: 'up' }); }); await Promise.all(all.map(a => a.hop(2))); }
        else if (e === 'clear') { M[0].say('電話裡說得好清楚，一下就找到了！', 1900); await J.wait(1700); M[0].set({ ov: '' }); const c = R2[0]; fly(svg(160, 60, G(0, 14, 1, HELM), 3), M[0].x, 440, [c.x, 470], 700, 90); await J.wait(750); c.set({ ov: HELM, mood: 'wow', arm: 'up' }); c.say('這頂帽子要送給報案的小隊長！', 2000); M.forEach(m => m.set({ arm: 'cheek' })); SND.ok(); await c.spin(1); puff(c.x, 480, ICN.star, 9, 160); await J.wait(1500); } else await soup(R2, M); await J.wait(400); J.finish(e, used.slice(0, 3));
      }
      async function soup(R2, M) { const p = el(`<div class="fsp">${svg(220, 160, R(20, 50, 180, 90, '#8a7a68', 18) + E(110, 50, 92, 22, '#f3b05c') + C(80, 48, 9, '#ef6a50') + C(120, 54, 9, '#a8dc9c') + C(144, 46, 9, '#ffd24d') + P('M70 22 q-8 -10 0 -20 M110 18 q-8 -10 0 -20 M150 22 q-8 -10 0 -20', 'none', 'stroke="#fff" stroke-width="6"'), 3.2)}</div>`, J.b); R2[0].set({ mood: 'happy', arm: 'up' }); R2[0].say('謝謝大家！來喝熱湯！', 1900); SND.ok(); const cup = `<svg x="52" y="122" width="56" height="56" viewBox="0 0 64 64">${DO.cup}</svg>`; await J.wait(900); [...R2.slice(1), ...M].forEach(a => a.set({ arm: 'hold', mood: 'happy', ov: (M.includes(a) ? HELM : '') + cup })); await Promise.all([...R2, ...M].map(a => a.hop(3))); await J.wait(900); p; }
      async function rescueWin(R2) {
        J.fresh(`${street().replace('class="fst"', 'class="fst fs2"')}`); const t = el(`<div class="ftk">${TRK()}</div>`, J.b); t.style.transform = 'scaleX(-1)'; const ld = el(`<div class="fld">${svg(400, 60, P('M0 6 H400 M0 54 H400', 'none', 'stroke-width="9"') + Array.from({ length: 10 }, (_, i) => P(`M${i * 40 + 20} 6 V54`, 'none', 'stroke-width="6"')).join(''), 3)}</div>`, J.b), m = fman(shuf(outOf(T.day).filter(i => !F.includes(i) && !['pigchef', 'granny', 'bun', 'frog'].includes(i)))[0], 640, 560, 104); ld.animate([{ transform: 'rotate(31deg) scaleX(.1)' }, { transform: 'rotate(31deg) scaleX(1)' }], { duration: 1200 / KIT.fast, fill: 'forwards' }); await J.wait(700); await m.go(360, 300, 1300); m.set({ arm: 'wave', mood: 'happy' }); m.say('我來了，一個一個慢慢來！', 1700); await J.wait(1300);
        const L = R2.map((a, i) => actor(J.b, a.id, 262, 268, 88, { mood: 'happy', arm: 'up' })); for (const [i, a] of L.entries()) { a.say(['哇，看得到噴水池！', '風好涼喔！', '我看到我家的屋頂了！'][i], 1300); await a.go(620, 480, 1000); await a.go(560 + i * 120, 690, 500); } await m.go(480, 690, 900); $('.fst', J.b).animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900 / KIT.fast, fill: 'forwards' }); const e = fireEnd(q); if (e === 'window') { m.say('你們關好門、在窗邊等，做得太好了！', 2000); await Promise.all([m, ...L].map(a => a.hop(3))); await J.wait(1400); J.finish(e, used.slice(0, 3)); } else await act2(L, [m]);
      }
    }
  };

  /* ========== 11 便利商店補貨:每一排有「前、後」兩格,客人只拿前面的;冷藏的要進冰箱;中間的桌子可以隨便堆成塔 ========== */
  const GOODS = {
    milk: { n: '牛奶', cold: 1, ic: ITEM.milk.ic }, yog: { n: '優格', cold: 1, ic: svg(48, 48, P('M10 16 H38 L34 44 H14Z', '#fff') + E(24, 16, 16, 5, '#f7b8d0') + P('M12 26 H36 L35 36 H13Z', '#f7b8d0', 'stroke-width="2"')) }, box: { n: '便當', cold: 1, ic: svg(48, 48, R(4, 16, 40, 24, '#5e5850', 5) + R(8, 20, 16, 16, '#fffdf6', 3, 'stroke-width="1.6"') + R(26, 20, 14, 7, '#ef6a50', 2, 'stroke-width="1.6"') + R(26, 29, 14, 7, '#8cc864', 2, 'stroke-width="1.6"') + C(16, 28, 2.4, '#e5594f', NS)) }, tofu: { n: '豆花', cold: 1, ic: svg(48, 48, P('M6 20 H42 L36 42 H12Z', '#fff6d8') + P('M8 20 Q24 6 40 20Z', '#fffdf6') + C(18, 17, 2.6, '#a5673c', NS) + C(26, 14, 2.6, '#a5673c', NS) + C(32, 18, 2.6, '#a5673c', NS)) },
    cookie: { n: '餅乾', ic: svg(48, 48, R(8, 6, 32, 38, '#ffd966', 4) + C(24, 26, 10, '#d9a566') + C(21, 23, 1.8, INK) + C(27, 28, 1.8, INK) + P('M8 13 H40', 'none', 'stroke-width="2"')) }, noodle: { n: '泡麵', ic: svg(48, 48, P('M8 14 H40 L35 44 H13Z', '#ef6a50') + E(24, 14, 16, 5, '#fff3dc') + P('M12 26 q4 5 8 0 t8 0 t8 0', 'none', 'stroke="#ffe48a" stroke-width="3"')) }, can: { n: '罐頭', ic: svg(48, 48, P('M10 11 V38 Q24 46 38 38 V11', '#a8dc9c') + E(24, 11, 14, 5, '#e4eaec') + R(12, 20, 24, 13, '#fffdf4', 0, 'stroke-width="2"') + C(24, 26, 4, '#ffd24d', 'stroke-width="1.6"')) }, candy: { n: '糖果', ic: svg(48, 48, P('M13 18 L4 12 V32 L13 28 M35 18 L44 12 V32 L35 28', '#f29ab8') + C(24, 23, 13, '#f7bcd0') + P('M17 15 Q26 23 18 33 M25 11 Q34 22 26 35', 'none', 'stroke="#fff" stroke-width="3"')) }
  };
  const SDEC = { star: ['推薦星星', svg(60, 60, G(30, 32, 3.3, P('M0 -8 L2.4 -2.6 L8 -2 L3.8 2 L5 8 L0 5 L-5 8 L-3.8 2 L-8 -2 L-2.4 -2.6Z', '#ffd24d', 'stroke-width=".9"')), 3)], flag: ['小旗子', svg(60, 60, P('M14 56 V6', 'none', 'stroke-width="5"') + P('M16 8 Q32 2 52 12 Q36 22 52 32 Q32 38 16 30Z', '#f29a94'), 3)], bear: ['布偶', PROPS.teddy.ic], flower: ['小花', ITEM.flower.ic] };
  const storeEnd = q => q.warm > 0 ? 'warm' : q.tower >= 3 ? 'tower' : q.inv > 0 ? 'sale' : 'neat';
  function storeCheck(L) {      // L = [{ k, d 到期日, z:'f 冰箱|s 架子|t 桌子', lane, pos:0 前 1 後 }]
    let inv = 0; const by = {}; L.forEach(i => { if (i.z !== 't') (by[i.z + i.lane] = by[i.z + i.lane] || [])[i.pos] = i; }); Object.values(by).forEach(([a, b]) => { if (a && b && a.k === b.k && a.d > b.d) inv++; });
    return { warm: L.filter(i => GOODS[i.k].cold && i.z !== 'f').length, tower: L.filter(i => i.z === 't').length, inv };
  }
  JOB.store = {
    n: '便利商店補貨', at: 'shop', sx: 560, whos: ['dog'], money: 30, know: ['shopDate', 'coldFood'], food: ['milk', 'egg', 'corn', 'flour'], mat: ['cloth', 'ribbon', 'button', 'bead'],
    bill: ['新的貨送來了，架子空空的。你來決定要怎麼擺！', '徵求會看日期的小店員，一下下就好。', '今天的主題由你決定：整齊、好笑，還是高高的塔？'], asks: ['貨好多喔，我的手只有兩隻。你可以幫我補貨嗎？', '我想讓客人一進門就說「哇」，可是我只會排成一排。'], sos: ['箱子全部送來了，把我圍起來了！我出不去！', '等一下就要開門，架子上什麼都沒有！'],
    ends: {
      neat: { t: '客人一秒就找到', r: '日期、冰箱通通排對了，客人伸手就拿到要的東西，旺旺高興得搖尾巴。', m: '你排的架子我捨不得動，我都從旁邊拿東西。' }, tower: { t: '全鎮最高的塔', r: '大家圍著塔拍照，每拿走一個，全場就一起說「小心——」！', m: '那座塔！大家都在問，下次什麼時候再堆一個。' },
      sale: { t: '便宜大搶購', r: '有些先到期的放在後面，還沒賣掉。旺旺貼上半價貼紙，栗栗帶著三個袋子衝進來！', m: '那天的半價活動好熱鬧，栗栗到現在還在謝謝你。' }, warm: { t: '溫溫的驚喜', r: '客人摸了摸，發現是溫的，趕快告訴店員。還好沒有人吃，旺旺把它收起來，換上冰的。', m: '現在冰冰的東西我都會先摸一摸，再放進冰箱。' }
    },
    async run(J) {
      const m = 3 + rnd(7), d0 = 6 + rnd(12), ks = J.o.goods || [...shuf(['milk', 'yog', 'box', 'tofu']).slice(0, 2), ...shuf(['cookie', 'noodle', 'can', 'candy']).slice(0, 2)], L = shuf(ks.flatMap(k => { const a = d0 + 1 + rnd(2), b = a + 4 + rnd(5); return [{ k, d: a }, { k, d: b }]; })), dt = i => `${m}/${i}`;
      const LX = { f: 44, s: 664 }, SL = []; ['f', 's'].forEach(z => { for (let n = 0; n < 4; n++) { const x = LX[z] + (n % 2) * 164, y = 178 + (n >> 1) * 190; SL.push({ z, lane: n, pos: 1, x: x + 78, y, s: .8 }, { z, lane: n, pos: 0, x, y: y + 42, s: 1 }); } });
      J.fresh(`${roomBg('#eef6ee', '#dcd2c0', '')}<div class="stb">${svg(1024, 500, R(24, 14, 350, 466, '#dfeef5', 14) + R(38, 28, 322, 436, '#f4fbff', 8, 'stroke-width="2"') + R(38, 216, 322, 14, '#a8c8d8', 2) + R(38, 408, 322, 14, '#a8c8d8', 2) + R(24, 440, 350, 40, '#8fc6e8', 8) + R(648, 14, 350, 466, '#e6c493', 14) + R(662, 28, 322, 436, '#fff3d6', 8, 'stroke-width="2"') + R(662, 216, 322, 14, '#c98f52', 2) + R(662, 408, 322, 14, '#c98f52', 2) + E(512, 420, 112, 26, '#f7b8b0') + P('M400 420 V436 Q420 466 512 466 Q604 466 624 436 V420', '#e58f86') + P('M512 466 V482', 'none', 'stroke-width="16"'), 3)}</div><div class="sbd" style="left:199px;top:562px">${zh('冰箱')}</div><div class="sbd" style="left:823px;top:562px">${zh('架子')}</div><div class="scal"><b>${zh('今天')}</b><i>${dt(d0)}</i></div>
        ${SL.map(s => `<div class="ssl q${s.pos}" style="left:${s.x}px;top:${s.y}px;width:${84 * s.s}px;height:${92 * s.s}px">${s.pos ? '' : `<u>${zh('前')}</u>`}</div>`).join('')}<div class="scr2"></div>`);
      J.hint('把貨擺上去，客人會先拿前面的'); const dog = actor(J.b, 'dog', 512, 330, 128, { mood: 'happy' }); dog.e.style.zIndex = 1; dog.say(pick1(['看一看上面的日期喔！', '冰冰的東西喜歡住冰箱。', '桌子可以堆高高！']), 2600);
      const tN = () => L.filter(i => i.z === 't').length, ready = () => { if (L.every(i => i.z)) J.done('開門營業', () => open2()); else J.undone(); };
      const aside = () => { const n = tN() > 1; if (n !== !!dog.as) { dog.as = n; dog.go(n ? 418 : 512, 330, 300); } }, pose = (it, an) => { it.e.classList.toggle('an', !!an); it.e.style.transform = `translate(${it.x}px,${it.y}px) scale(${it.s})`; it.e.style.zIndex = it.z ? it.z === 't' ? 50 + it.h : it.pos ? 10 : 20 : 60; };
      L.forEach((it, i) => {
        it.i = i; it.home = [36 + i * 92, 632]; it.x = it.home[0]; it.y = it.home[1]; it.s = 1; it.e = el(`<div class="sgd" data-k="${it.k}" data-i="${i}"><div>${GOODS[it.k].ic}</div><b>${dt(it.d)}</b></div>`, J.b); pose(it); let ox, oy;
        drag(it.e, {
          down(x, y) { ox = it.x - x; oy = it.y - y; it.z = null; it.e.classList.remove('an'); it.e.style.zIndex = 300; SND.pop(); J.hint(`${GOODS[it.k].n}，${dt(it.d)} 到期${GOODS[it.k].cold ? '，要冷藏' : ''}`); }, move(x, y) { it.x = x + ox; it.y = y + oy; it.e.style.transform = `translate(${it.x}px,${it.y}px) scale(1.1)`; },
          up() {
            const cx = it.x + 42, cy = it.y + 46; if (cx > 396 && cx < 628 && cy < 600) { const n = tN(); if (n < 5) { it.z = 't'; it.h = n; it.s = .95; it.x = clamp(cx, 440, 584) - 42; it.y = 408 - n * 74; if (n) { const b = L.find(q => q.z === 't' && q !== it && q.h === n - 1); it.x = clamp(it.x, b.x - 26, b.x + 26); } pose(it, 1); noise(.08, .08, .1, 500); restack(); return ready(); } }
            let s = null, bd = 90; SL.forEach(q => { const D = Math.hypot(q.x + 42 * q.s - cx, q.y + 46 * q.s - cy); if (D < bd) { bd = D; s = q; } }); if (s) { const o = L.find(q => q !== it && q.z === s.z && q.lane === s.lane && q.pos === s.pos); if (o) { o.z = null; const f = SL.find(q => q.z === s.z && q.lane === s.lane && q.pos !== s.pos && !L.some(p => p !== it && p !== o && p.z === q.z && p.lane === q.lane && p.pos === q.pos)); if (f) { Object.assign(o, { z: f.z, lane: f.lane, pos: f.pos, x: f.x, y: f.y, s: f.s }); } else { o.x = o.home[0]; o.y = o.home[1]; o.s = 1; } pose(o, 1); } Object.assign(it, { z: s.z, lane: s.lane, pos: s.pos, x: s.x, y: s.y, s: s.s }); tone(620, .06); if (s.z === 'f') tone(1240, .1, 'sine', .05, .04); }      // 格子裡有東西就把它推到另一格
            else { it.x = it.home[0]; it.y = it.home[1]; it.s = 1; } pose(it, 1); restack(); ready();
          }
        });
      });
      function restack() { aside(); L.filter(i => i.z === 't').sort((a, b) => a.h - b.h).forEach((i, n) => { if (i.h !== n) { i.h = n; i.y = 408 - n * 74; pose(i, 1); } }); }
      Object.entries(SDEC).forEach(([k, d], i) => { const h = [788 + (i % 2) * 74 - 10, 616 + (i >> 1) * 70]; let used = 0; const mk = () => { const e = el(`<div class="sdc" data-k="${k}">${d[1]}</div>`, J.b), p = { x: h[0], y: h[1], n: 0 }; place(e, p); let ox, oy; drag(e, { down(x, y) { ox = p.x - x; oy = p.y - y; e.style.zIndex = 310; SND.pop(); }, move(x, y) { p.x = x + ox; p.y = y + oy; place(e, p); }, up() { e.style.zIndex = 280; if (p.y > 590) { p.x = h[0]; p.y = h[1]; place(e, p); if (p.n) { e.remove(); used--; } } else { if (!p.n) { p.n = 1; if (++used < 3) mk(); } e.classList.add('dn'); SND.heart(); } } }); }; mk(); });
      async function open2() {
        J.undone(); J.hint(''); const q = storeCheck(L), e = storeEnd(q), dn = $$('.sdc.dn', J.b).length; $$('.sdc:not(.dn),.ssl', J.b).forEach(n => n.remove()); J.b.classList.add('lock'); SND.bell(); dog.say('歡迎光臨！', 1300); dog.set({ arm: 'wave' }); const F = crowdOf(J, 4, ['squirrel']); await J.wait(700);
        const buy = async (id, it, y = 706) => { const X = it.x + 42, a = actor(J.b, id, X < 512 ? -70 : 1090, y, 128, { mood: 'ok' }); a.e.style.zIndex = 400; await a.go(X, y, 800); a.set({ arm: 'up' }); await J.wait(250); it.e.classList.add('an'); it.x = X - 42; it.y = y - 235; pose(it, 1); it.e.style.zIndex = 420; it.z = 'x'; SND.pop(); await J.wait(450); return a; }, bye = (a, it) => { a.set({ mood: 'happy' }); it.e.remove(); a.go(a.x < 512 ? -90 : 1110, a.y, 800); };
        const front = z => L.find(i => i.z === z && i.pos === 0) || L.find(i => i.z === z), T1 = L.filter(i => i.z === 't').sort((a, b) => b.h - a.h);
        if (dn >= 2) { const a = actor(J.b, F[3], 1090, 706, 128, { mood: 'wow' }); await a.go(700, 706, 700); a.say('佈置得好可愛！', 1400); await a.hop(2); a.go(1110, 706, 900); }
        if (e === 'warm') { const it = L.find(i => GOODS[i.k].cold && i.z !== 'f'), a = await buy(F[0], it); a.set({ mood: 'wow' }); a.say('咦，溫溫的耶！', 1500); await J.wait(1300); dog.say('謝謝你告訴我！這個不能吃了，我換冰的給你。', 2200); it.e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' }); await J.wait(1300); a.set({ mood: 'happy' }); const n = el(`<div class="sgd an" style="z-index:430"><div>${GOODS[it.k].ic}</div></div>`, J.b); n.style.transform = `translate(${a.x - 42}px,470px)`; puff(a.x, 500, ICN.spark, 6, 70); a.say('冰冰的，最棒了！', 1500); await a.hop(2); await J.wait(700); }
        else if (e === 'tower') { const Q = F.slice(0, 3).map((f, i) => actor(J.b, f, i < 1 ? -70 : 1090, 712, 128, { mood: 'wow' })); Q.forEach((a, i) => { a.e.style.zIndex = 400; a.go([250, 740, 880][i], 712, 800); }); await J.wait(900); el('<div class="flash"></div>', J.b); Q[0].say('好高！我要拍照！', 1500); await J.wait(1100); Q[1].go(600, 712, 500); await J.wait(500); Q[1].say('小心……小心……', 1300); T1.forEach((i, n) => i.e.animate([{ rotate: '0deg' }, { rotate: `${n % 2 ? 6 : -6}deg` }, { rotate: '0deg' }], { duration: 500, iterations: 3 })); tone(300, .8, 'sine', 0, .06, 500); await J.wait(1200); const it = T1[0]; it.x = 558; it.y = 470; pose(it, 1); it.e.style.zIndex = 420; SND.ok(); Q.forEach(a => { a.set({ mood: 'happy', arm: 'up' }); a.hop(3); }); Q[2].say('成功了！', 1300); await J.wait(1300); }
        else if (e === 'sale') { const ps = SL.filter(s => s.pos === 1).map(s => [L.find(i => i.z === s.z && i.lane === s.lane && i.pos === 1), L.find(i => i.z === s.z && i.lane === s.lane && i.pos === 0)]).filter(([b, f]) => b && f && b.k === f.k && b.d < f.d), a = await buy(F[0], ps[0][1]); bye(a, ps[0][1]); await J.wait(500); dog.say('咦，後面這個先到期。貼上半價貼紙！', 1900); ps.forEach(([b]) => { b.s = 1.05; pose(b, 1); el(`<em>${zh('半價')}</em>`, b.e); }); SND.coin(); await J.wait(1500); const s = actor(J.b, 'squirrel', 1090, 706, 140, { mood: 'wow', arm: 'up' }); s.e.style.zIndex = 440; await s.go(ps[0][0].x + 60, 706, 450); s.say('半價！全部給我！', 1700); await s.hop(3); ps.forEach(([b]) => fly(GOODS[b.k].ic, b.x + 40, b.y + 40, [s.x, 600])); ps.forEach(([b]) => b.e.remove()); s.set({ mood: 'happy', arm: 'hold' }); await J.wait(1000); }
        else { for (const [i, z] of ['f', 's', 'f'].entries()) { const it = front(z); if (!it) continue; const a = await buy(F[i], it); a.say(['日期剛剛好！', '一伸手就拿到了！', '冰冰涼涼，真舒服！'][i], 1300); await a.hop(1); await J.wait(300); bye(a, it); } dog.set({ mood: 'happy', arm: 'up' }); dog.say('你是最棒的小店員！', 1700); await dog.dance(2); }
        await J.wait(500); J.finish(e);
      }
    }
  };

  /* ========== 12 加油站:熄火、收手機 → 選對油槍 → 按住加油、想停就放手 → 洗車。灰塵、泡泡、水都是真的畫布:手指擦到哪裡,哪裡才乾淨 ========== */
  const OILS = [['92', '92 無鉛', '#7ab4de'], ['95', '95 無鉛', '#ffd24d'], ['98', '98 無鉛', '#e5706a'], ['ds', '柴油', '#6fae64']];
  const CARS = {      // 620×300;body 是車身的外形,灰塵和泡泡只會在這個範圍裡
    small: { n: '小汽車', oil: ['92', '95', '98'], body: 'M20 214 Q14 150 70 140 L132 128 Q170 46 226 42 H384 Q432 46 476 126 L560 142 Q606 152 604 214 Q604 238 580 238 H42 Q20 238 20 214Z', win: 'M160 128 Q188 68 232 66 H290 V128Z M308 66 H378 Q412 70 440 128 H308Z', tank: [518, 168] },
    van: { n: '麵包車', oil: ['95', 'ds'], body: 'M18 214 V70 Q20 30 62 28 H452 Q486 30 510 70 L548 138 L590 150 Q606 158 604 214 Q604 238 580 238 H42 Q18 238 18 214Z', win: 'M54 62 H190 V130 H54Z M208 62 H344 V130 H208Z M362 62 H444 Q466 64 480 90 L500 130 H362Z', tank: [80, 176] },
    truck: { n: '小貨卡', oil: ['ds'], body: 'M16 214 V126 H290 V62 Q292 38 318 36 H438 Q468 38 488 72 L520 134 L586 148 Q606 156 604 214 Q604 238 580 238 H40 Q16 238 16 214Z', win: 'M314 66 H436 Q454 68 466 90 L486 132 H314Z', tank: [250, 178] },
    excavator: {
      n: '挖土機', oil: ['ds'], color: '#e8af55', wheels: [],
      body: 'M43 198V132Q45 101 84 100H124V40Q124 25 148 25H244L269 90L327 91L397 42Q422 24 443 49L523 152L540 151L589 194L578 226H503L484 201L510 178L421 82L348 136L312 197Z',
      win: 'M150 44H229L247 94H150Z', tank: [81,146],
      trim: P('M267 105L416 57L512 171 M504 208H576 M525 220v14 M550 220v14 M573 217v14','none','stroke="#836749" stroke-width="7"'),
      gear: R(43,190,288,75,'#535753',38) + R(55,204,263,47,'#797972',24) + [80,122,166,209,252,294].map(x=>C(x,228,15,'#b7a997')).join(''),
      prep: ['刮泥板','先把挖斗和履帶上的厚泥刮掉。','scrub',[[535,194],[93,224],[183,224],[274,224]]]
    },
    bus: {
      n: '公車', oil: ['ds'], color:'#74bcae', wheels:[[114,231,36],[512,231,36]],
      body:'M16 222V74Q16 42 50 40H553Q596 46 600 96V224Q599 240 576 240H46Q16 240 16 222Z',
      win:'M40 62H141V126H40Z M157 62H259V126H157Z M275 62H377V126H275Z M393 62H472V126H393Z M488 62H548Q573 67 574 96V126H488Z', tank:[76,183],
      trim:P('M401 135V222M465 135V222M23 153H595','none','stroke="#d3efdc" stroke-width="8"'),
      prep:['玻璃刮刀','從玻璃一端直直刮到另一端。','swipe',[[91,94],[207,94],[325,94],[433,94],[529,94]]]
    },
    fireEngine: {
      n:'消防車',oil:['ds'],color:'#df795f',wheels:[[115,233,38],[321,233,38],[505,233,38]],
      body:'M17 216V84H365V55Q365 37 386 37H491L560 119L599 130V219Q600 238 574 238H39Q17 238 17 216Z',
      win:'M404 60H481L526 119H404Z',tank:[355,179],
      trim:R(44,108,191,63,'#e9e5d8',8)+P('M47 123H232M47 142H232M47 159H232 M31 77H351M38 48H350 M54 48v29M102 48v29M150 48v29M198 48v29M246 48v29M294 48v29M342 48v29','none','stroke="#a4b0ad" stroke-width="6"')+R(424,26,50,12,'#82cada',5),
      prep:['細水柱','按住每個角落，把灰沖出器材箱。','hold',[[60,171],[140,169],[223,169]]]
    },
    mixer: {
      n:'水泥車',oil:['ds'],color:'#e6b95b',wheels:[[110,234,38],[226,234,38],[506,234,38]],
      body:'M12 216V164H45L79 113L115 85L245 52Q301 48 337 87L369 125V66Q370 48 394 46H490L536 117L603 145V216Q603 240 575 240H37Q12 240 12 216Z',
      win:'M397 68H482L515 118H397Z',tank:[350,181],
      trim:E(213,117,113,59,'#f5d995','transform="rotate(-15 213 117)"')+P('M128 139L270 83M160 159L305 107','none','stroke="#c8774c" stroke-width="12"'),
      prep:['圓刷','沿著攪拌桶畫圈，刷掉黏住的灰。','circle',[[211,122]]]
    },
    sweeper: {
      n:'掃街車',oil:['ds'],color:'#8aaac9',wheels:[[104,221,34],[507,221,34]],
      body:'M16 206V96Q16 60 61 59H340L363 103V63Q363 39 390 39H494L551 119L597 149V218Q597 236 566 236H50Q16 236 16 206Z',
      win:'M389 60H476L524 118H389Z',tank:[284,174],
      trim:R(61,79,238,91,'#c2d5e3',14)+P('M80 149H280 M184 202V262 M381 203V262','none','stroke="#5c7186" stroke-width="8"'),
      gear:E(183,264,55,19,'#ab8b62')+E(380,264,55,19,'#ab8b62')+P('M144 259l-10 15m33-19-5 19m47-19 6 19m127-15-10 15m33-19-5 19m47-19 6 19','none','stroke="#735d47"'),
      prep:['小夾子','點一下，把纏在掃盤上的葉子夾起來。','pick',[[144,263],[210,260],[344,261],[408,260]]]
    },
    rally: {
      n:'越野車',oil:['95','ds'],color:'#a7b779',wheels:[[134,225,57],[488,225,57]],
      body:'M22 183L42 131L137 121L168 57H371L433 115L567 129L601 178V212H25Z',
      win:'M174 75H268V122H154Z M283 75H360L408 122H283Z',tank:[584,164],
      trim:P('M174 48H385M201 48V57M351 48V57M41 163H583','none','stroke="#f4deac" stroke-width="9"'),
      prep:['硬毛刷','來回刷兩個輪胎，把卡住的泥帶下來。','scrub',[[134,225],[488,225]]]
    }
  };
  const carGear = c => (c.gear || '') + (c.wheels || [[138,240,44],[480,240,44]]).map(([x,y,r])=>C(x,y,r,'#5e5850')+C(x,y,r*.46,'#d8d2c4')).join('');
  const carBase = (c, col) => P(c.body, col) + P(c.win, '#cdeaf5') + (c.trim || P('M30 196 H596', 'none', 'stroke="#fff" stroke-width="5" opacity=".6"') + R(584,166,20,22,'#ffe48a',6) + R(18,168,14,24,'#e5706a',4) + P('M300 156 h26','none','stroke-width="6"')) + C(c.tank[0],c.tank[1],13,'#fffdf4') + carGear(c);
  const carArt = w => { const id = aid(), c = CARS[w.k]; return `<svg viewBox="0 0 620 300" width="100%" height="100%"><g fill="none" stroke="${INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">${carBase(c, w.col)}${w.dirt ? `<clipPath id="${id}"><path d="${c.body}"/></clipPath><g clip-path="url(#${id})"><rect width="620" height="240" fill="#a58a5e" opacity=".5" stroke="none"/>${w.st.map(s => `<path d="M${s.map(p => p.join(' ')).join(' L')}" stroke="#fffdf0" stroke-width="13"/>`).join('')}</g>` : G(520, 60, 1.6, ICN.spark.replace(/<svg[^>]*>|<\/svg>/g, ''))}</g></svg>`; };
  const gasEnd = q => q.foam > .22 ? 'foam' : q.dirt > .3 && q.ink > 260 ? 'art' : q.water > .3 || q.dirt > .3 ? 'drip' : 'shine';
  const carChoices = () => Object.entries(CARS).map(([id,c]) => ({
    id, t:c.n, pic:svg(620,300,carBase(c,c.color || '#8fc6e8'),4)
  }));
  function prepareVehicle(J,c,col,bg) {
    const [tool,hint,mode,marks] = c.prep;
    const radius = mode === 'swipe' ? 46 : mode === 'circle' ? 69 : 36;
    const goal = {pick:1,hold:1,swipe:60,scrub:87,circle:5.2}[mode];
    const spots = marks.map(([x,y])=>({x,y,progress:0}));
    J.fresh(`${bg}<div class="wash-prep"><div class="wash-prep-art">${svg(620,300,carBase(c,col),4)}</div>
      <div class="wash-prep-pad" aria-label="${tool}">${spots.map(({x,y})=>`<i style="left:${x}px;top:${y}px;width:${radius*2}px;height:${radius*2}px"></i>`).join('')}</div>
      <div class="wash-prep-tool"><span>${zh(c.n+'・'+tool)}</span><progress max="${spots.length}" value="0" aria-label="清理進度"></progress></div></div>`);
    J.hint(hint);
    const pad = $('.wash-prep-pad',J.b), points = $$('i',pad), bar = $('.wash-prep progress',J.b);
    let pointer = null, current = null, previousAngle = null;
    return new Promise(resolve => {
      let complete = false;
      function advance(spot,amount) {
        if (!spot || complete || spot.progress >= goal) return;
        spot.progress = Math.min(goal,spot.progress+amount);
        const i = spots.indexOf(spot);
        points[i].style.setProperty('--left',1-spot.progress/goal);
        if (spot.progress !== goal) return;
        points[i].classList.add('clean');
        SND.pop();
        const count = spots.filter(s=>s.progress===goal).length;
        bar.value = count;
        if (count === spots.length) {
          complete = true; SND.ok();
          J.hint('清好了，接下來洗車身。');
          J.done('洗車身',() => { J.undone(); resolve(); });
        }
      }
      function hit(x,y) {
        return spots.find(s => s.progress<goal && (mode==='swipe'
          ? Math.abs(s.x-x)<51 && Math.abs(s.y-y)<30 : Math.hypot(s.x-x,s.y-y)<radius));
      }
      const locate = (x,y) => {
        const b = boxOf(pad);
        return {x:x-b.x,y:y-b.y};
      };
      drag(pad,{
        down(x,y) {
          if (complete) return false;
          pointer = locate(x,y);
          current = hit(pointer.x,pointer.y);
          if (mode === 'pick') advance(current,1);
        },
        move(x,y,dx,dy) {
          if (!pointer || complete) return;
          pointer = locate(x,y);
          current = hit(pointer.x,pointer.y);
          if (mode === 'swipe' && Math.abs(dx) > Math.abs(dy)*1.5) advance(current,Math.abs(dx));
          if (mode === 'scrub') advance(current,Math.min(24,Math.hypot(dx,dy)));
          if (mode === 'circle') {
            const s = spots[0], ox = pointer.x-s.x, oy=pointer.y-s.y, r=Math.hypot(ox,oy);
            const angle = Math.atan2(oy,ox);
            if (r > 27 && r < radius+18 && previousAngle !== null) {
              const diff = angle-previousAngle;
              advance(s,Math.min(.25,Math.abs(Math.atan2(Math.sin(diff),Math.cos(diff)))));
            }
            previousAngle = r > 27 && r < radius+18 ? angle : null;
          }
        },
        up() { pointer = current = previousAngle = null; }
      });
      if (mode === 'hold') {
        let last=performance.now();
        loop(()=>{
          const now=performance.now(), dt=(now-last)/1000;
          last=now;
          if(pointer && current)advance(current,dt);
        },pad);
      }
    });
  }
  JOB.gas = {
    n: '加油和洗車', at: 'gas', sx: 1960, whos: ['frog'], money: 35, know: ['gasStation'], food: ['corn', 'sweet', 'lemon', 'apple'], mat: ['button', 'cloth', 'stone', 'ribbon'].filter(i => ITEM[i].k === 'mat'),
    bill: ['車子排隊了！加油、洗車，一個人忙不過來。', '有一台車髒到看不出顏色，誰來猜猜它是什麼色？', '泡泡很多，刷子很多，就是人手不夠。'], asks: ['下一台車好髒，上面都可以畫畫了。你要不要來試試？', '我負責唱歌，你負責加油，我們一起開店！'], sos: ['一口氣來了好多車，我連唱歌的時間都沒有了！', '這台車的灰塵好厚，我擦到手都痠了。'],
    ends: {
      shine: { t: '亮得像鏡子', r: '車子亮晶晶，路過的人都停下來，對著車門整理頭髮。', m: '你洗的那台車，亮到我可以看見自己唱歌的樣子。' }, art: { t: '會跑的圖畫', r: '車主好喜歡你畫在灰塵上的圖，決定先不洗了，開著它去繞小鎮一圈！', m: '那台畫畫車，現在每天都有人跟它打招呼。' },
      foam: { t: '泡泡遊行', r: '車子還包著泡泡就出發了，一路上飛出好多泡泡，小朋友都跟在後面追。', m: '那天的泡泡飄到我的床上，我睡覺時還戳破了三顆。' }, drip: { t: '會下雨的車', r: '車子一路滴著水，小鴨子排成一排，跟在後面踩水。', m: '那群小鴨子，現在一看到車子就排隊。' }
    },
    async run(J) {
      const ck = Object.hasOwn(CARS,J.o.car) ? J.o.car : pick1(Object.keys(CARS)), c = CARS[ck], oil = J.o.oil || pick1(c.oil), col = c.color || pick1(['#f29a94', '#8fc6e8', '#a8dc9c', '#ffd966', '#c8a8e8']), own = crowdOf(J, 1, ['frog'])[0], CX = 236, CY = 330, KK = 1;
      const bg = `<div class="rbg">${svg(1024, 704, R(0, 0, 1024, 704, '#cfeaf5', 0, NS) + A.cloud(90, 110, 1) + P('M0 330 Q250 230 520 300 T1024 270 V704 H0Z', '#c4e4bc', NS) + R(24, 60, 14, 420, '#c5ced2') + R(986, 60, 14, 420, '#c5ced2') + P('M-10 0 H1034 V74 H-10Z', '#fffdf4') + R(-10, 38, 1044, 24, '#8fd0a0', 0, 'stroke-width="2"') + R(0, 470, 1024, 234, '#d8d4cc', 0, NS) + P('M0 470 H1024'), 3)}</div>`;
      if (J.o.washOnly) return wash();
      J.fresh(`${bg}<div class="gcr2" style="left:${CX}px;top:${CY}px">${svg(620, 300, carBase(c, col), 3.6)}</div><div class="gky"><b>${zh('引擎')}</b><div class="gkd">${svg(150, 150, C(75, 75, 68, '#e4eaec') + C(75, 75, 40, '#b9c6cc'), 3.4)}<div class="gkk">${svg(60, 130, C(30, 24, 20, '#ffd24d') + C(30, 18, 6, '#fffdf4') + R(22, 42, 16, 74, '#c5ced2', 4), 3.4)}</div></div><span class="gk1">${zh('開')}</span><span class="gk2">${zh('關')}</span></div>`);
      const car = $('.gcr2', J.b), a = actor(J.b, own, 140, 700, 150, { mood: 'ok', arm: 'cheek' }), fr = actor(J.b, 'frog', 900, 712, 130, { mood: 'happy' }), ph = el(`<button class="gph" aria-label="手機">${svg(60, 90, R(6, 4, 48, 82, '#6a7080', 9) + R(12, 14, 36, 56, '#cdeaf5', 3, 'stroke-width="2"') + C(30, 78, 4, '#fff', NS), 3.4)}</button>`, J.b);
      const shake = car.animate([{ transform: 'none' }, { transform: 'translateY(-3px)' }, { transform: 'none' }], { duration: 170, iterations: Infinity }); J.hint('把鑰匙轉到「關」，再請車主收起手機'); a.say('你好？我在加油站喔……', 2600); let off = 0, away = 0, ang = -70; const kk = $('.gkk', J.b), hn = hand(J.b, 850, 250);
      await new Promise(res => {
        const chk = () => { if (off && away) res(); }, set = () => { kk.style.transform = `rotate(${ang}deg)`; }; set();
        drag($('.gkd', J.b), { down() { hn.remove(); return !off; }, move(x, y, dx, dy) { if (off) return; const q = boxOf($('.gkd', J.b)), ox = x - q.x - q.w / 2, oy = y - q.y - q.h / 2, r = Math.max(20, Math.hypot(ox, oy)); ang = clamp(ang + (ox * dy - oy * dx) / r / r * 57.3, -80, 80); set(); if (ang > 60) { off = 1; ang = 80; set(); shake.cancel(); tone(150, .5, 'sawtooth', 0, .06, 50); fr.say('熄火了，好安靜！', 1300); chk(); } } });
        tap(ph, () => { away = 1; SND.pop(); ph.remove(); a.set({ arm: 'down', mood: 'happy' }); a.say('好，等一下再打！', 1300); chk(); });
      }); await J.alive(); J.hint(''); toast(NK.gasStation, 3400, ICN.book); await J.wait(1100);
      /* 選油槍:車主說哪一種,油槍上有顏色也有字 */
      $('.gky', J.b).remove(); const want = 14 + rnd(4) * 4, ol = OILS.find(o => o[0] === oil); await J.talk(own, [`我的車要加${ol[1].replace(' ', '')}，大約加 ${want} 公升就好，謝謝！`]);
      const noz = c2 => svg(90, 120, P('M14 14 H52 Q60 14 60 24 V54 H26 V112 H8 V24 Q8 14 14 14Z', c2) + P('M60 26 H80 L88 40', 'none', 'stroke-width="9"') + P('M26 60 H46 V84 H26', 'none', 'stroke-width="5"'), 3.6), rk = el(`<div class="gnz">${OILS.map(o => `<div class="gn1" data-o="${o[0]}"><div class="gn2">${noz(o[2])}</div><b style="background:${o[2]}">${zh(o[1])}</b></div>`).join('')}</div>`, J.b), tk = el(`<div class="gtk" style="left:${CX + c.tank[0] - 34}px;top:${CY + c.tank[1] - 34}px"></div>`, J.b); J.hint(`把油槍拖到油箱口：${ol[1]}`);
      const got = await new Promise(res => $$('.gn2', rk).forEach(n => { const p = { x: 0, y: 0 }, o = n.parentElement.dataset.o; drag(n, { down() { SND.pop(); n.style.zIndex = 9; }, move(x, y, dx, dy) { p.x += dx; p.y += dy; place(n, p); }, up(x, y) { const okp = inBox(x - 0, y - 0, tk, 60) || inBox(x + 30, y - 40, tk, 50); if (okp && o === oil) return res(n); p.x = p.y = 0; place(n, p); if (okp) { SND.no(); const m = OILS.find(q => q[0] === o); fr.say(`等一下！這支是${m[1].replace(' ', '')}，要找${ol[1].replace(' ', '')}。`, 2600); } } }); })); await J.alive(); got.remove(); SND.ok(); rk.remove(); tk.remove();
      el(`<div class="gin" style="left:${CX + c.tank[0] - 84}px;top:${CY + c.tank[1] - 36}px">${noz(ol[2])}</div>`, J.b); const mt = el(`<div class="gmt"><div class="gmb"><i></i></div><p><b>0</b>${zh('公升')}</p></div>`, J.b), bt = el(`<button class="bt ghd"><span>${zh('按住加油')}</span></button>`, J.b); let L = 0, on = 0, full = 40, tk2 = 0; J.hint(`按住開始加油，加到你想要的量就放手（車主想要 ${want} 公升）`);
      const st = loop(dt => { if (!on) return; const k = KIT.fast > 1 ? 4 : 1; L = Math.min(full, L + 9 * dt * k); $('b', mt).textContent = L.toFixed(0); $('i', mt).style.transform = `scaleY(${L / full})`; tk2 += dt; if (tk2 > .16) { tk2 = 0; tone(180 + L * 7, .1, 'sine', 0, .05); } if (L >= full) { on = 0; SND.dig(); fr.say('喀！油箱滿了，它自己停下來了。', 1800); } }, J.b);
      await new Promise(res => drag(bt, { down() { if (L >= full) return; on = 1; bt.classList.add('hl'); J.undone(); }, up() { on = 0; bt.classList.remove('hl'); if (L > 1) J.done('加好了', () => res()); } })); st(); J.undone(); J.hint(''); $('.gin', J.b).remove(); mt.remove(); bt.remove(); const df = Math.round(L) - want; a.set({ mood: 'happy', arm: 'up' }); a.say(Math.abs(df) <= 1 ? '哇，剛剛好！你好會抓時間！' : df > 0 ? '多加一點，可以開去更遠的地方！' : '這樣就夠我開回家了，謝謝！', 1700); await a.hop(2); await J.wait(1000);
      a.e.remove(); fr.e.remove(); car.remove(); await wash();
      async function wash() {
        if (c.prep) await prepareVehicle(J,c,col,bg);
        await J.alive();
        const X0 = 202, Y0 = 268; J.fresh(`${bg}<div class="wcr" style="left:${X0}px;top:${Y0}px"><div>${svg(620, 300, carBase(c, col), 3.6)}</div><canvas class="cd" width="620" height="300"></canvas><canvas class="cf" width="620" height="300"></canvas><canvas class="cw" width="620" height="300"></canvas><div>${svg(620, 300, P(c.body) + P(c.win) + carGear(c), 3.6)}</div></div><div class="gpd" style="z-index:5"></div>
          <div class="gtl">${[['ink', '畫畫', svg(60, 60, P('M22 56 V26 Q22 20 28 20 Q34 20 34 26 V38 Q48 38 48 48 V56Z', '#fff3dc') + P('M10 14 q8 -12 14 0 t14 0 t12 0', 'none', 'stroke="#a58a5e" stroke-width="5"'), 3)], ['foam', '泡泡', svg(60, 60, C(22, 36, 15, '#fff') + C(40, 26, 12, '#e6f6fd') + C(42, 44, 9, '#fff'), 3)], ['brush', '刷子', svg(60, 60, R(10, 12, 40, 16, '#ffd966', 6) + P('M14 28 V44 M22 28 V48 M30 28 V44 M38 28 V48 M46 28 V44', 'none', 'stroke-width="5" stroke="#6fa8c8"'), 3)], ['rinse', '沖水', svg(60, 60, P('M10 14 H30 Q44 14 44 26', 'none', 'stroke-width="6"') + P('M32 26 H56 L52 34 H36Z', '#8fc6e8') + P('M38 40 v10 M45 42 v12 M52 40 v10', 'none', 'stroke="#5fb0dc" stroke-width="4"'), 3)], ['wipe', '擦乾', svg(60, 60, P('M8 18 Q30 6 52 18 V44 Q30 32 8 44Z', '#f7b8d0') + P('M8 28 Q30 16 52 28', 'none', 'stroke="#fff"'), 3)]].map(([k, t, i]) => `<button data-k="${k}"><span>${i}</span><b>${zh(t)}</b></button>`).join('')}</div>`);
        const body = new Path2D(c.body), cv = ['.cd', '.cf', '.cw'].map(s => $(s, J.b)), [D, F, W] = cv.map(e => e.getContext('2d')); [D, F, W].forEach(g => { g.save(); g.clip(body); }); D.fillStyle = 'rgba(150,122,80,.8)'; D.fillRect(0, 0, 620, 300); for (let i = 0; i < 260; i++) { D.fillStyle = `rgba(${120 + rnd(50)},${95 + rnd(40)},60,.22)`; D.beginPath(); D.arc(rnd(620), rnd(240), 3 + rnd(13), 0, 7); D.fill(); }
        const GR = []; for (let y = 10; y < 240; y += 20) for (let x = 10; x < 620; x += 20) if (D.isPointInPath(body, x, y)) GR.push({ x, y, d: 1, f: 0, w: 0 }); const cells = (x, y, r, fn) => GR.forEach(g => { if (Math.hypot(g.x - x, g.y - y) < r) fn(g); }), fr2 = k => GR.filter(g => g[k] > .5).length / GR.length;
        const gauges = el(`<div class="wash-gauges">${[['d','乾淨'], ['f','泡泡'], ['w','水滴']].map(([k,n]) => `<label><span>${zh(n)}</span><progress max="100" value="0" data-layer="${k}"></progress></label>`).join('')}</div>`, J.b);
        const meters = $$('progress',gauges);
        const update = () => {
          for (const bar of meters) {
            const key = bar.dataset.layer, fill = fr2(key);
            bar.value = Math.round(100 * (key === 'd' ? 1 - fill : fill));
          }
        };
        update();
        const spray = el('<canvas class="wash-spray" width="740" height="360"></canvas>', J.b);
        const fx = spray.getContext('2d'), drops = [];
        let hadDrops = false;
        const emit = (x,y,bubble) => {
          if (drops.length >= 180) return;
          drops.push({x:x+54,y:y+25,vx:rnd(180)-90,vy:bubble ? -30-rnd(85) : 30+rnd(150),
            time: .33 + rnd(60)/100, r:3+rnd(bubble ? 11 : 5), bubble});
        };
        const stopSpray = loop(dt => {
          if (!drops.length && !hadDrops) return;
          fx.clearRect(0,0,740,360);
          for (let i=drops.length-1;i>=0;i--) {
            const p=drops[i];
            p.time-=dt;
            if (p.time<=0) { drops.splice(i,1); continue; }
            p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+= (p.bubble ? -35 : 240)*dt;
            fx.globalAlpha=Math.min(1,p.time*3);
            fx.fillStyle=p.bubble ? '#e0f5ff' : '#64b6dd';
            fx.strokeStyle=p.bubble ? '#87a9c1' : '#bae8fa';
            fx.beginPath(); fx.ellipse(p.x,p.y,p.r,p.r*(p.bubble ? 1 : 1.6),0,0,Math.PI*2); fx.fill(); fx.stroke();
            if (p.bubble) { fx.fillStyle='#fff'; fx.fillRect(p.x-p.r*.4,p.y-p.r*.45,3,2); }
          }
          fx.globalAlpha=1;
          hadDrops = drops.length > 0;
        },spray);
        const er = (g, x, y, r, al = 1) => { g.save(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = al; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore(); }, a2 = actor(J.b, own, 92, 640, 130, { mood: 'ok' }), a3 = actor(J.b, 'frog', 940, 640, 118, { mood: 'happy' }); a2.e.style.zIndex = a3.e.style.zIndex = 3;
        let tool = 'ink', ink = 0, S1 = [], s = null, pts = 0, touched = false, active = false;
        const toolButtons = $$('.gtl button', J.b);
        const HN = { ink: '灰塵好厚，用手指在上面畫畫吧！', foam: '擠上泡泡', brush: '泡泡擦過的地方，刷一刷就乾淨了', rinse: '把泡泡沖掉', wipe: '把水擦乾' };
        function pick(k) {
          if (active) return;
          tool = k;
          for (const b of toolButtons) {
            const selected = b.dataset.k === k;
            b.classList.toggle('on', selected);
            b.setAttribute('aria-pressed', String(selected));
          }
          J.hint(HN[k]);
        }
        for (const b of toolButtons) tap(b, () => { SND.pop(); pick(b.dataset.k); });
        pick('ink');
        const cu = el('<div class="gcu"></div>', J.b);
        const dot = (x, y, d) => {
          const onCar = D.isPointInPath(body,x,y);
          if (!onCar && tool === 'ink') return;
          if (onCar) touched = true;
          if (onCar && (tool === 'foam' || tool === 'rinse') && Math.random() < .68) emit(x,y,tool === 'foam');
          if (tool === 'ink') { er(D, x, y, 9); cells(x,y,10,g=>{ g.d=0; }); ink += d; const l = s[s.length - 1]; if ((!l || Math.hypot(l[0] - x, l[1] - y) > 9) && pts < 380) { s.push([Math.round(x), Math.round(y)]); pts++; } if (Math.random() < .12) tone(900 + rnd(400), .05, 'sine', 0, .03); }
          else if (tool === 'foam') { for (let i = 0; i < 2; i++) { const px2 = x + rnd(44) - 22, py = y + rnd(44) - 22, r = 9 + rnd(14); F.beginPath(); F.arc(px2, py, r, 0, 7); F.fillStyle = 'rgba(255,255,255,.95)'; F.fill(); F.strokeStyle = 'rgba(150,200,222,.9)'; F.lineWidth = 2; F.stroke(); } cells(x, y, 30, g => { g.f = 1; }); if (Math.random() < .15) SND.rub(); }
          else if (tool === 'brush') { let wet = 0; cells(x, y, 34, g => { if (g.f) { wet = 1; g.d = 0; } else g.d = Math.max(.55, g.d - .02); }); GR.forEach(g => { if (g.f && Math.hypot(g.x - x, g.y - y) < 34) er(D, g.x, g.y, 17); }); if (wet && Math.random() < .5) { F.beginPath(); F.arc(x + rnd(50) - 25, y + rnd(50) - 25, 5 + rnd(6), 0, 7); F.fillStyle = 'rgba(255,255,255,.95)'; F.fill(); F.strokeStyle = 'rgba(150,200,222,.9)'; F.stroke(); } if (!wet && Math.random() < .03) a3.say('先擠泡泡，比較好刷！', 1200); if (Math.random() < .2) SND.rub(); }
          else if (tool === 'rinse') { er(F, x, y, 46); cells(x, y, 46, g => { g.f = 0; g.w = 1; }); for (let i = 0; i < 2; i++) { const px2 = x + rnd(70) - 35, py = y + rnd(60) - 30; W.beginPath(); W.ellipse(px2, py, 4, 6, 0, 0, 7); W.fillStyle = 'rgba(143,208,240,.85)'; W.fill(); W.strokeStyle = 'rgba(80,150,190,.8)'; W.lineWidth = 1.4; W.stroke(); } if (Math.random() < .12) SND.water(); }
          else { er(W, x, y, 46); cells(x, y, 46, g => { if (g.w && !g.d && Math.random() < .05) puff(x + X0, y + Y0, ICN.spark, 1, 30); g.w = 0; }); if (Math.random() < .1) tone(1300 + rnd(500), .08, 'sine', 0, .03); }
        };
        drag($('.gpd', J.b), { down(x, y) { active = true; cu.innerHTML = $(`.gtl [data-k=${tool}] span`, J.b).innerHTML; cu.classList.add('on'); cu.style.transform = `translate(${x}px,${y}px)`; if (tool === 'ink') { s = []; S1.push(s); } dot(x - X0, y - Y0, 0); update(); }, move(x, y, dx, dy) { cu.style.transform = `translate(${x}px,${y}px)`; const d = Math.hypot(dx, dy), n = Math.max(1, Math.ceil(d / 12)); for (let i = 1; i <= n; i++) dot(x - X0 - dx * (1 - i / n), y - Y0 - dy * (1 - i / n), d / n); update(); }, up() { active = false; cu.classList.remove('on'); if (touched && !J.sc.querySelector('.jgo')) J.done('請車主開車', () => fin()); } });
        async function fin() {
          stopSpray(); spray.remove(); gauges.remove(); $('.gpd', J.b).remove();
          const q = { dirt: fr2('d'), foam: fr2('f'), water: fr2('w'), ink }, e = gasEnd(q); J.undone(); J.hint(''); $('.gtl', J.b).remove(); S().works.car = { k: ck, col, dirt: e === 'art' ? 1 : 0, st: e === 'art' ? S1.filter(v => v.length > 1) : [] }; const wc = $('.wcr', J.b), go2 = (kf, ms) => new Promise(r => { wc.animate(kf, { duration: ms / KIT.fast, fill: 'forwards', easing: 'ease-in' }).onfinish = r; }); a2.set({ mood: 'wow', arm: 'up' }); a2.say({ shine: '這是我的車嗎？好亮！', art: '等等！不要洗掉，我好喜歡這個！', foam: '哇，它穿著泡泡外套！', drip: '涼涼的，剛洗好澡！' }[e], 1900); await a2.hop(2); await J.wait(900);
          const F2 = crowdOf(J, 3, [own, 'frog']); if (e === 'shine') { const Q = F2.map((f, i) => actor(J.b, f, i % 2 ? 1090 : -70, 700, 130, { mood: 'ok' })); Q.forEach((n, i) => { n.e.style.zIndex = 900; n.go(340 + i * 170, 716, 900); }); await J.wait(1000); Q.forEach(n => n.set({ arm: 'cheek', mood: 'happy' })); for (let i = 0; i < 4; i++) puff(280 + i * 150, 300, ICN.spark, 3, 60); Q[1].say('我的頭髮有沒有翹起來？', 1700); await J.wait(1700); Q.forEach(n => n.go(n.x < 512 ? -90 : 1110, 716, 700)); await go2([{ transform: 'none' }, { transform: 'translateX(1100px)' }], 1100); }
          else if (e === 'art') { await go2([{ transform: 'none' }, { transform: 'translateX(1100px)' }], 1100); const Q = F2.map((f, i) => actor(J.b, f, 260 + i * 240, 700, 130, { mood: 'wow' })); wc.style.top = '270px'; [523, 659, 784].forEach((f, i) => tone(f, .15, 'triangle', i * .14)); const g = go2([{ transform: 'translateX(-1000px) scale(.8)' }, { transform: 'translateX(1100px) scale(.8)' }], 2800); await J.wait(900); Q.forEach((n, i) => { n.set({ mood: 'happy', arm: 'wave' }); n.hop(3); i === 1 && n.say('是會跑的圖畫！', 1500); }); await g; }
          else if (e === 'foam') { const bb = (x, y) => { const z = 26 + rnd(40), n = el(`<div class="fly" style="left:${x}px;top:${y}px;width:${z}px;height:${z}px">${svg(34, 34, C(17, 17, 15, '#e6f6fd', 'opacity=".8"') + P('M9 14 q2 -6 8 -7', 'none', 'stroke="#fff"'), 1.6)}</div>`, J.b); n.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${rnd(120) - 90}px,${-200 - rnd(180)}px)`, opacity: 0 }], { duration: 2200 }).onfinish = () => n.remove(); }; const g = go2([{ transform: 'none' }, { transform: 'translateX(1200px)' }], 2600), Q = F2.map((f, i) => actor(J.b, f, -80 - i * 100, 700, 124, { mood: 'happy', arm: 'up' })); Q.forEach((n, i) => { n.go(1150 - i * 100, 700, 3400); }); for (let i = 0; i < 16; i++) { bb(260 + i * 44, 300 + rnd(140)); if (i % 4 === 0) SND.pop(); await J.wait(150); } await g; }
          else { const g = go2([{ transform: 'none' }, { transform: 'translateX(1200px)' }], 2600), D2 = [0, 1, 2, 3].map(i => actor(J.b, animPic('duck', {}, i ? { baby: 1 } : { skin: 1 }), -80 - i * 90, 700, i ? 76 : 120)); D2.forEach((n, i) => n.go(1150 - i * 90, 700, 3800)); CRY.duck(1); CRY.duck(1.3, .7); for (let i = 0; i < 9; i++) { puff(280 + i * 80, 560, ICN.drop, 2, 30); await J.wait(220); } await g; a3.say('呱呱呱！我也會唱！', 1500); await J.wait(1000); }
          await J.wait(400); J.finish(e);
        }
      }
    }
  };

  /* ========== 13 加工坊的果醬:丟水果、加糖、用手指攪拌(顏色真的會混在一起)→ 裝瓶、貼標籤、畫線、蓋布 → 大家來試吃 ========== */
  const fic = s => svg(60, 60, s, 3);
  const FRUIT = {      // c 煮出來的顏色,a 酸,b 甜
    apple: { n: '蘋果', c: [246, 212, 130], a: 1, b: 2, ic: ITEM.apple.ic }, lemon: { n: '檸檬', c: [255, 232, 90], a: 5, b: 0, ic: ITEM.lemon.ic }, berry: { n: '野莓', c: [216, 60, 104], a: 3, b: 1, ic: ITEM.berry.ic },
    grape: { n: '葡萄', c: [128, 84, 176], a: 1, b: 2, ic: fic(P('M30 14 V5', 'none') + [[18, 20], [30, 18], [42, 20], [24, 31], [36, 31], [30, 43]].map(q => C(q[0], q[1], 8, '#9a6ac8')).join('') + P('M30 10 q8 -8 16 -2 q-6 8 -16 2Z', '#8cc864')) }, mango: { n: '芒果', c: [255, 176, 52], a: 0, b: 3, ic: fic(P('M12 40 Q6 18 30 12 Q54 10 52 30 Q48 52 28 52 Q16 52 12 40Z', '#ffc24d') + P('M44 18 Q52 26 46 38', 'none', 'stroke="#ef7a5a" stroke-width="5"') + P('M30 12 V5', 'none')) },
    kiwi: { n: '奇異果', c: [146, 196, 76], a: 3, b: 1, ic: fic(E(30, 31, 24, 21, '#a5804e') + E(30, 31, 18, 15, '#9ed05a') + E(30, 31, 6, 5, '#fdfbe0', NS) + [[20, 31], [40, 31], [30, 22], [30, 40], [23, 25], [37, 25], [23, 37], [37, 37]].map(q => C(q[0], q[1], 1.7, INK, NS)).join('')) }, peach: { n: '桃子', c: [255, 176, 164], a: 0, b: 3, ic: fic(P('M30 16 Q10 6 8 30 Q10 50 30 54 Q50 50 52 30 Q50 6 30 16Z', '#ffc0b0') + P('M30 16 Q22 30 30 44', 'none') + P('M32 13 q8 -10 18 -4 q-8 10 -18 4Z', '#8cc864')) }, blue: { n: '藍莓', c: [84, 108, 190], a: 2, b: 1, ic: fic([[20, 34], [40, 34], [30, 18]].map(q => C(q[0], q[1], 13, '#7088d0') + P(`M${q[0] - 4} ${q[1] - 6} l4 4 l4 -4`, 'none', 'stroke-width="2.4"')).join('')) }
  };
  const juiceEnd = q => { const r = q.a / Math.max(1, q.a + q.b); return q.kinds >= 4 ? 'magic' : r > .55 ? 'sour' : r < .24 ? 'sweet' : 'just'; };
  const rgb = c => `rgb(${c.map(v => Math.round(v)).join(',')})`, mixC = L => { if (!L.length) return [250, 244, 230]; const v = [0, 1, 2].map(i => L.reduce((s, k) => s + FRUIT[k].c[i], 0) / L.length), g = (v[0] + v[1] + v[2]) / 3, n = new Set(L).size > 2 ? 1.7 : 1.15; return v.map(q => clamp(g + (q - g) * n + 10, 30, 255)); };      // 混很多種也不要變成灰灰的
  const JSH = { round: 'M44 62 H156 Q190 84 188 146 Q186 226 100 228 Q14 226 12 146 Q10 84 44 62Z', tall: 'M52 62 H148 Q160 74 160 96 V210 Q160 228 142 228 H58 Q40 228 40 210 V96 Q40 74 52 62Z', box: 'M44 62 H156 L180 88 V212 Q180 228 164 228 H36 Q20 228 20 212 V88Z', heart: 'M50 62 Q100 76 150 62 Q198 72 190 128 Q178 186 100 230 Q22 186 10 128 Q2 72 50 62Z' };
  const JLID = [['#f29a94', 'chk'], ['#8fc6e8', 'dot'], ['#ffd966', 'str'], ['#a8dc9c', 'dot'], ['#c8a8e8', 'chk']], JPEN = ['#d9483b', '#3f7fb0', '#4d8a2e'];
  const JST = { star: P('M0 -14 L4 -4.6 L14 -3.6 L6.6 3.6 L8.8 14 L0 8.8 L-8.8 14 L-6.6 3.6 L-14 -3.6 L-4 -4.6Z', '#ffd24d'), heart: P('M0 12 Q-16 1 -13 -8 Q-7 -15 0 -6 Q7 -15 13 -8 Q16 1 0 12Z', '#ff9db8'), smile: C(0, 0, 13, '#ffe48a') + C(-4.5, -3, 1.8, INK, NS) + C(4.5, -3, 1.8, INK, NS) + P('M-6 3 Q0 9 6 3', 'none'), leaf: P('M-12 10 Q-14 -12 12 -12 Q12 12 -12 10Z M-12 10 L4 -4', '#a8dc9c'), eel: P('M-6 14 V-4 Q-6 -14 2 -14 Q10 -14 10 -5 Q10 2 3 2 V14Z', '#fff1c4') + C(4, -7, 1.8, INK, NS) + P('M-6 4 H3 M-6 9 H3', 'none', 'stroke="#f0a24d"'), flower: [0, 72, 144, 216, 288].map(a => `<circle cx="0" cy="-8" r="6" fill="#c8a8e8" transform="rotate(${a})"/>`).join('') + C(0, 0, 4.5, '#ffd24d') };
  function jarSvg(j) {      // 200×250;h = 裡面裝多滿(預設滿)
    const id = aid(), c = rgb(j.c), [lc, lp] = JLID[j.lid], pt = lp === 'dot' ? [[60, 26], [84, 18], [108, 27], [134, 19], [72, 42], [98, 40], [124, 42], [146, 40]].map(q => C(q[0], q[1], 4, '#fff', NS)).join('') : lp === 'str' ? P('M60 14 V54 M80 12 V54 M100 12 V54 M120 12 V54 M140 14 V54', 'none', 'stroke="#fff" stroke-width="7" opacity=".8"') : P('M40 26 H160 M36 42 H164 M64 10 V56 M88 10 V56 M112 10 V56 M136 10 V56', 'none', 'stroke="#fff" stroke-width="5" opacity=".75"');
    return `<clipPath id="${id}"><path d="${JSH[j.sh]}"/></clipPath>${P(JSH[j.sh], '#f4fbff')}<g clip-path="url(#${id})">${R(0, 84, 200, 160, c, 0, NS)}${j.mb ? j.mb.map((k, i) => P(`M-10 ${104 + i * 34} Q50 ${70 + i * 34} 100 ${104 + i * 34} T210 ${100 + i * 34}`, 'none', `stroke="${rgb(k)}" stroke-width="15" opacity=".85"`)).join('') : ''}${P('M0 84 H200', 'none', 'stroke-width="2.4"')}</g>${P(JSH[j.sh])}${P('M34 100 Q28 130 34 160', 'none', 'stroke="#fff" stroke-width="7" opacity=".8"')}${R(48, 112, 104, 78, '#fffdf4', 9)}${j.ln.map(l => `<path d="M${l.p.map(p => p.join(' ')).join(' L')}" stroke="${JPEN[l.c]}" stroke-width="4.5"/>`).join('')}${R(46, 48, 108, 18, '#d9a566', 6)}${P('M46 12 Q100 2 154 12 Q168 30 176 54 Q164 64 152 55 Q140 66 126 56 Q112 67 100 57 Q88 67 74 56 Q60 66 48 55 Q36 64 24 54 Q32 30 46 12Z', lc)}<g>${pt}</g>${P('M42 50 Q100 60 158 50', 'none', 'stroke="#a5673c" stroke-width="4"')}${j.st.map(s => G(s.x, s.y, 1.15, JST[s.k])).join('')}`;
  }
  const jarArt = j => svg(200, 250, jarSvg(j), 4), jarShelf = L => svg(200, 224, R(4, 4, 192, 216, '#f6e3bd', 8) + R(4, 100, 192, 10, '#c98f52', 0) + R(4, 210, 192, 10, '#c98f52', 0) + L.slice(-4).map((j, i) => `<g transform="translate(${18 + (i % 2) * 90} ${i < 2 ? 12 : 122}) scale(.36)" stroke-width="7">${jarSvg(j)}</g>`).join(''), 4);
  JOB.juice = {
    n: '果醬工坊', at: 'work', sx: 1500, whos: ['pangolin'], money: 30, know: ['juice'], food: ['apple', 'lemon', 'berry', 'pumpkin'], mat: ['cloth', 'ribbon', 'bead', 'flower'],
    bill: ['架子上缺一瓶新口味。什麼水果配什麼水果，由你決定！', '徵求口味設計師，瓶子和標籤也可以自己畫。', '水果太多了，快來把它們變成果醬！'], asks: ['我想做一種沒有人吃過的果醬，可是我想不出來。', '你畫的標籤一定很漂亮，來幫我設計一瓶好不好？'], sos: ['水果通通熟了，今天不煮就來不及了！', '客人說想吃新口味，我的腦袋一片空白！'],
    ends: {
      sour: { t: '酸到跳起來', r: '每個人吃一口就跳一下，明明酸得臉都皺了，卻一直說：「再一口！」', m: '你那瓶酸酸的果醬，我早上吃一口，一整天都醒著！' }, sweet: { t: '甜到飄起來', r: '大家吃完都軟綿綿的，臉頰紅紅，輕飄飄地轉圈圈。', m: '那瓶果醬好甜，我吃完連作夢都在微笑。' },
      magic: { t: '每一口都不一樣', r: '第一口像早餐，第二口像煙火！大家的衣服好像也跟著變顏色了。', m: '到底放了幾種水果？我每次吃都猜到不一樣的答案。' }, just: { t: '排隊排到轉角', r: '酸酸甜甜剛剛好！消息傳得好快，隊伍一下就排到街角了。', m: '大家每天都來問，那瓶酸酸甜甜的果醬還有沒有。' }
    },
    async run(J) {
      const PX = 512, PY = 392, IN = [], ch = []; let sug = 0, mix = 0, busy = 0;
      J.fresh(`${roomBg('#fdf0dc', '#d8b890', '')}<div class="rbg">${svg(1024, 704, R(20, 118, 200, 14, '#c98f52', 4) + R(804, 118, 200, 14, '#c98f52', 4) + [...(S().works.juice || []), ...[['berry', 'tall', 0], ['mango', 'round', 1], ['kiwi', 'box', 2], ['grape', 'heart', 4]].map(([k, sh, lid]) => ({ c: FRUIT[k].c, sh, lid, st: [], ln: [] }))].slice(0, 4).map((j, i) => `<g transform="translate(${[28, 122, 812, 906][i]} 10) scale(.44)" stroke-width="6.4">${jarSvg(j)}</g>`).join('') + R(262, 410, 500, 60, '#c5ced2', 10) + P('M322 336 H702 V400 Q700 452 630 452 H394 Q324 452 322 400Z', '#e58f86') + P('M322 356 h-34 M702 356 h34', 'none', 'stroke-width="13"') + E(512, 332, 190, 62, '#f7d0c8'), 3.6)}</div>
        <div class="jpt">${svg(360, 112, `<g class="jsf"></g>`, 3)}</div><div class="jsm"></div><div class="jpd"></div><div class="jsp">${svg(70, 230, R(28, 6, 14, 150, '#c98f52', 7) + P('M14 150 H56 V196 Q56 218 35 218 Q14 218 14 196Z', '#d9a566'), 3.6)}</div><div class="jfr"></div>`);
      Object.keys(FRUIT).forEach((k, i) => { el(`<div class="jf" data-k="${k}" style="left:${28 + i * 98}px;top:614px"><span>${FRUIT[k].ic}</span><b>${zh(FRUIT[k].n)}</b></div>`, J.b); }); el(`<div class="jf sg" data-k="sugar" style="left:${28 + 8 * 98 + 14}px;top:614px"><span>${fic(P('M10 22 H50 L46 54 H14Z', '#e6f3fa') + P('M12 30 H48 L46 54 H14Z', '#fff', 'stroke-width="2"') + R(8, 12, 44, 11, '#8fc6e8', 4))}</span><b>${zh('糖')}</b></div>`, J.b);
      const pg = actor(J.b, 'pangolin', 120, 590, 150, { mood: 'happy' }), sf = $('.jsf', J.b), sp = $('.jsp', J.b);
      const cur2 = () => mixC(IN), draw = () => { const c = cur2(); sf.innerHTML = E(180, 56, 172, 50, IN.length ? rgb(c) : '#fdf3e4', 'stroke-width="2.6"') + ch.map(h => { const s = clamp(1.15 - h.m * 1.05, .1, 1), cc = FRUIT[h.k].c.map((v, i) => v + (c[i] - v) * clamp(h.m - .3, 0, .7)); return `<ellipse cx="${180 + Math.cos(h.a) * h.r * 145}" cy="${56 + Math.sin(h.a) * h.r * 36}" rx="${34 * s + 6}" ry="${15 * s + 3}" fill="${rgb(cc)}" stroke="${s > .3 ? INK : 'none'}" stroke-width="2.4"/>`; }).join('') + (sug ? Array.from({ length: Math.min(12, sug * 3) }, (_, i) => (mix < .6 ? C(180 + Math.cos(i * 2.4) * (30 + i * 9), 56 + Math.sin(i * 2.4) * 30, 3, '#fff', NS) : '')).join('') : ''); }; draw();
      const sm = $('.jsm', J.b); for (let i = 0; i < 3; i++) el(`<i style="left:${i * 90}px;animation-delay:${i * .7}s">${svg(40, 60, P('M20 56 q-14 -14 0 -28 q14 -12 0 -24', 'none', 'stroke="#fff" stroke-width="7"'), 3)}</i>`, sm);
      J.hint('把水果丟進鍋子裡，可以混好幾種'); let hn = hand(J.b, 480, 640);
      const ready = () => { if (IN.length && mix > .25 && !J.sc.querySelector('.jgo')) J.done('裝進瓶子', () => bottle()); };
      $$('.jf', J.b).forEach(b => { let g, k = b.dataset.k; drag(b, { down(x, y) { if (busy) return false; if (k !== 'sugar' && IN.length >= 7) { pg.say('鍋子滿滿的了，來攪拌吧！', 1500); return false; } hn && hn.remove(); hn = null; SND.pop(); g = el(`<div class="jfg">${$('span', b).innerHTML}</div>`, J.sc); g.style.transform = `translate(${x - 42}px,${y - 50}px)`; }, move(x, y) { g.style.transform = `translate(${x - 42}px,${y - 50}px)`; }, up(x, y) {
        const inp = Math.abs(x - PX) < 230 && y > 230 && y < 520; g.remove(); if (!inp) return; noise(.12, 0, .1, 500); puff(clamp(x, 380, 640), PY - 10, ICN.drop, 3, 40);
        if (k === 'sugar') { if (sug >= 6) return pg.say('哇，糖已經好多了！', 1300); sug++; mix = Math.max(0, mix - .12); if (sug === 1) pg.say('加糖會更甜，也可以放比較久。', 1900); } else { const f = FRUIT[k]; IN.push(k); mix = Math.max(0, mix * .6); ch.push({ k, a: Math.random() * 6.3, r: .25 + Math.random() * .6, m: 0 }); if (IN.length === 1) { J.hint('用手指在鍋子裡繞圈圈，攪拌看看'); } else if (Math.random() < .5) pg.say(f.a >= 5 ? '嘶，光聞就好酸！' : f.b >= 3 ? '這個好甜，好香！' : pick1(['這個配法好特別！', '顏色變了耶！', '咕嚕咕嚕，好期待。']), 1300); }
        draw(); ready(); } }); });
      let la = null, sn = 0; drag($('.jpd', J.b), { down(x, y) { la = Math.atan2((y - PY) * 3, x - PX); mv(x, y); }, move(x, y) { const a = Math.atan2((y - PY) * 3, x - PX); let d = a - la; if (d > Math.PI) d -= 6.283; if (d < -Math.PI) d += 6.283; la = a; mv(x, y); if (!IN.length) return; const s = Math.min(.5, Math.abs(d)); mix = Math.min(1, mix + s * .028); ch.forEach(h => { h.a += d * (.9 - h.r * .4); h.m = Math.min(1, h.m + s * .032); }); if ((sn += s) > 1.6) { sn = 0; noise(.14, 0, .06, 380); } draw(); ready(); }, up() { sp.style.transform = 'translate(600px,170px) rotate(24deg)'; } });
      const mv = (x, y) => { const q = clamp(x, 370, 654), w = clamp(y, 366, 424); sp.style.transform = `translate(${q - 35}px,${w - 200}px) rotate(${(q - PX) * .06}deg)`; };
      const ts = el(`<button class="bt w jts"><span>${zh('嚐一口')}</span></button>`, J.b); tap(ts, async () => { if (busy) return; if (!IN.length) return pg.say('裡面還沒有東西喔。', 1300); busy = 1; const e = juiceEnd(sums()), r = sums(); SND.rub(); pg.set({ arm: 'cheek', mood: 'ok' }); await J.wait(500); const so = r.a / Math.max(1, r.a + r.b); pg.set({ mood: so > .55 ? 'pain' : 'happy', arm: 'up' }); pg.say(so > .55 ? '嗚哇，好酸！要加糖嗎？還是就要這麼酸？' : so < .24 ? '好甜好甜！想要酸一點，可以加檸檬。' : e === 'magic' ? '咦？每一口都不一樣！' : '酸酸甜甜，剛剛好！', 2300); so > .55 ? await pg.shake() : await pg.hop(2); await J.wait(900); pg.set({ mood: 'happy', arm: 'down' }); busy = 0; });
      const sums = () => ({ kinds: new Set(IN).size, a: IN.reduce((s, k) => s + FRUIT[k].a, 0), b: IN.reduce((s, k) => s + FRUIT[k].b, 0) + sug * 1.6 });
      async function bottle() {
        J.undone(); J.sc.classList.add('tjb2'); const q = sums(), e = juiceEnd(q), top = [...new Set(IN)], j = { n: '', c: cur2(), mb: mix < .5 && top.length > 1 ? top.slice(0, 3).map(k => FRUIT[k].c) : null, sh: 'round', lid: rnd(5), st: [], ln: [] }; SND.water();
        J.fresh(`${roomBg('#fdf0dc', '#d8b890', '')}<div class="jbg"></div><div class="jpl" style="left:24px">${Object.keys(JSH).map(k => `<button data-s="${k}">${svg(200, 250, P(JSH[k], rgb(j.c)) + R(46, 46, 108, 18, '#d9a566', 6), 9)}</button>`).join('')}<hr>${JLID.map((l, i) => `<button class="ld" data-l="${i}" style="background:${l[0]}"></button>`).join('')}</div><div class="jpl r" style="right:24px">${Object.keys(JST).map(k => `<button data-t="${k}">${svg(40, 40, G(20, 20, 1.15, JST[k]), 2.4)}</button>`).join('')}<hr>${JPEN.map((c, i) => `<button class="ld pn" data-p="${i}" style="background:${c}"></button>`).join('')}</div>`);
        const bg = $('.jbg', J.b), S2 = 2.16, re = () => { bg.innerHTML = jarArt(j); $$('.jpl button', J.b).forEach(b => b.classList.toggle('on', b.dataset.s === j.sh || b.dataset.l === '' + j.lid || b.dataset.p === '' + pen)); }; let pen = 0; re(); const loc = (x, y) => { const b = boxOf(bg); return [Math.round((x - b.x) / b.w * 200), Math.round((y - b.y) / b.h * 250)]; };
        $$('[data-s]', J.b).forEach(b => tap(b, () => { j.sh = b.dataset.s; SND.pop(); re(); })); $$('[data-l]', J.b).forEach(b => tap(b, () => { j.lid = +b.dataset.l; SND.rub(); re(); })); $$('[data-p]', J.b).forEach(b => tap(b, () => { pen = +b.dataset.p; SND.pop(); re(); }));
        $$('[data-t]', J.b).forEach(b => { let g; const mvg = (x, y) => { g.style.transform = `translate(${x - 44}px,${y - 60}px)`; }; drag(b, { down(x, y) { if (j.st.length >= 10) { toast('貼得好豐富，已經貼滿了！'); return false; } SND.pop(); g = el(`<div class="jfg">${b.innerHTML}</div>`, J.sc); mvg(x, y); }, move: mvg, up(x, y) { g.remove(); const [a, c] = loc(x, y - 18); if (a > 0 && a < 200 && c > 0 && c < 245) { j.st.push({ k: b.dataset.t, x: a, y: c }); tone(700, .08); re(); } } }); });
        let l = null, n = 0, pk = null; drag(bg, { down(x, y) { const [a, c] = loc(x, y); pk = j.st.findLast ? j.st.findLast(s => Math.hypot(s.x - a, s.y - c) < 17) : null; if (!pk) { l = { c: pen, p: [] }; if (a > 48 && a < 152 && c > 112 && c < 190) l.p.push([a, c]); } }, move(x, y) { const [a, c] = loc(x, y); if (pk) { pk.x = clamp(a, 6, 194); pk.y = clamp(c, 8, 240); return re(); } if (n > 220) return; const p = [clamp(a, 50, 150), clamp(c, 114, 188)], q2 = l.p[l.p.length - 1]; if (!l.p.length && (a < 48 || a > 152 || c < 112 || c > 190)) return; if (!q2 || Math.hypot(q2[0] - p[0], q2[1] - p[1]) > 3) { l.p.push(p); n++; if (l.p.length === 2) j.ln.push(l); re(); } }, up() { pk = l = null; } });
        J.hint('選瓶子和蓋子布，貼上貼紙，用手指在標籤上畫畫'); J.done('取名字', async () => {
          J.undone(); const f1 = FRUIT[IN[0]].n, f2 = top[1] ? FRUIT[top[1]].n : '', nm = shuf([(f1 + f2).length > 4 ? `${f1}果醬` : `${f1}${f2}果醬`, { sour: '醒來果醬', sweet: '雲朵果醬', magic: '煙火果醬', just: '微笑果醬' }[e], j.mb ? '彩虹條紋果醬' : '花園鰻果醬', '星期天果醬', '祕密果醬']); j.n = await askName('幫這瓶果醬取名字', nm[0], nm) || nm[0]; await J.alive(); j.e = e; const W = S().works; W.juice = [...(W.juice || []), j].slice(-4); save(); taste(j, e);
        });
      }
      async function taste(j, e) {
        J.hint(''); J.fresh(`${roomBg('#fdf0dc', '#d8b890', '')}<div class="rbg">${svg(1024, 704, P('M250 470 H774 V520 H250Z', '#d9a566') + P('M290 520 V600 M734 520 V600', 'none', 'stroke-width="14"') + E(512, 470, 262, 26, '#fff6e6'), 3.6)}</div><div class="jtb">${jarArt(j)}</div><div class="jnm">${zh(j.n)}</div>`); const F = crowdOf(J, e === 'just' ? 6 : 3, ['pangolin']), pn = actor(J.b, 'pangolin', 880, 560, 140, { mood: 'happy', arm: 'up' }), Q = F.slice(0, 3).map((f, i) => actor(J.b, f, -80 - i * 90, 712, 140, { mood: 'ok' })), br = `<svg x="48" y="118" width="60" height="60" viewBox="0 0 64 64">${R(12, 16, 40, 36, '#f3d28c', 8, `stroke="${INK}" stroke-width="3"`)}${R(17, 21, 30, 26, rgb(j.c), 6)}</svg>`; pn.say('新口味完成了！大家來吃吃看！', 1800);
        await Promise.all(Q.map((a, i) => a.go(250 + i * 200, 712, 1000))); Q.forEach(a => a.set({ arm: 'hold', ov: br })); SND.pop(); await J.wait(700); SND.rub(); Q.forEach(a => a.set({ arm: 'cheek', ov: '' })); await J.wait(700);
        if (e === 'sour') { for (const [i, a] of Q.entries()) { a.set({ mood: 'pain', arm: 'up' }); a.say(['酸！', '酸酸！', '酸酸酸！'][i], 1000); tone(500 + i * 200, .2, 'triangle', 0, .1, 1100 + i * 200); a.hop(2); await J.wait(420); } await Promise.all(Q.map(a => a.shake())); await J.wait(500); Q.forEach(a => a.set({ mood: 'happy', arm: 'up' })); Q[1].say('再一口！', 1400); SND.ok(); await Promise.all(Q.map(a => a.hop(2))); }
        else if (e === 'sweet') { Q.forEach((a, i) => { a.set({ mood: 'happy', arm: 'cheek' }); a.b.animate([{ transform: 'none' }, { transform: 'translateY(-90px) rotate(-7deg)' }, { transform: 'translateY(-70px) rotate(7deg)' }, { transform: 'none' }], { duration: 3000 + i * 200, easing: 'ease-in-out' }); puff(a.x, 520, ICN.heart, 5, 90); }); [523, 659, 784, 1046, 784, 659].forEach((f, i) => tone(f, .4, 'sine', i * .35, .07)); Q[0].say('輕飄飄的……', 1500); await J.wait(1300); Q[2].say('我好像變成棉花糖了。', 1600); await J.wait(1800); }
        else if (e === 'magic') { const cs = ['#f29a94', '#8fc6e8', '#ffd966', '#a8dc9c', '#c8a8e8']; Q[0].say('像早餐！', 900); Q[1].say('不對，像煙火！', 1300); for (let i = 0; i < 6; i++) { Q.forEach((a, n) => { a.set({ cl: cs[(i + n) % 5], mood: i % 2 ? 'wow' : 'happy', arm: i % 2 ? 'up' : 'wave' }); }); tone(523 * Math.pow(1.122, i * 2), .16, 'triangle'); puff(250 + (i % 3) * 200, 520, ICN.star, 4, 110); await J.wait(380); } Q[2].say('我的衣服也在變顏色！', 1600); await Promise.all(Q.map(a => a.spin(1))); await J.wait(700); }
        else { Q.forEach(a => a.set({ mood: 'wow', arm: 'up' })); Q[1].say('我要跟大家說！', 1300); SND.bell(); await J.wait(1000); const M = F.slice(3).map((f, i) => actor(J.b, f, -80 - i * 90, 712, 120, { mood: 'happy', arm: 'wave' })); Q.forEach((a, i) => { a.set({ mood: 'happy' }); a.go(560 + i * 130, 712, 700); }); M.forEach((a, i) => a.go(430 - i * 120, 712, 1100)); await J.wait(1200); M[0].say('還有沒有？還有沒有？', 1500); await Promise.all([...Q, ...M].map((a, i) => J.wait(i * 90).then(() => a.hop(2)))); await J.wait(700); }
        await J.wait(500); J.finish(e);
      }
    }
  };

  /* ---------- 登記頁面 ---------- */
  const INIT = () => ({ done: {}, works: {}, rel: {}, seen: {}, said: [], board: null, last: null, hurt: 0 });
  PAGE.town = {
    t: '小鎮萬事屋', init() { const d = INIT(); T.town = Object.assign(d, T.town || {}); for (const k in INIT()) if (T.town[k] === undefined) T.town[k] = INIT()[k]; },
    // arg:{ job, who, from } 直接開始一件工作;{ who }、{ at } 回到街上時看誰、看哪裡。沒有 arg 又有做到一半的工作(切換注音)→ 重新開始那一件
    open(sc, arg) { if (!arg && cur) arg = cur; if (arg && arg.job && JOB[arg.job]) return intro(sc, arg); openStreet(sc, arg || {}); },
    day() { cur = null; },
    vetPet() {
      const pet = S().works.pet;
      if (pet?.sp !== 'sheep' || !FOLK[pet.who] || pet.vetDay === T.day) return null;
      return { owner: pet.who, name: NPC[pet.who].n + '的小羊', sp: pet.sp };
    },
    returnClinic(id, ok, pet) {
      if (ok && pet) S().works.pet.vetDay = T.day;
      if (ok && !pet && S().board?.d === T.day) S().hurt = 1;
      go('town', { clinicWho: id, who: ok ? id : null, at: 'clinic' });
    },
    rules: { ORDER, JOB, NK, board, askOf, sosOf, outOf, FOLK, SPOT, ACTS, WEARL, SEEW, GOSSIP, gifts, moveEnd, mvPlan, packEnd, craftEnd, plateTags, plateEnd, winEnd, petEnd, partyEnd, grannyEnd, lostHouses, lostEnd, fireEnd, storeCheck, storeEnd, gasEnd, carChoices, juiceEnd, street: () => ST }
  };
  function intro(sc, a) { startJob(sc, a); }
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.tj .tb .home')) cur = null; }, true);      // 按「回小鎮入口」就是不做了
})();
