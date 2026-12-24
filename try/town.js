'use strict';
/* ===== 小鎮打工:街景、居民的一天、聊天、告示牌、求救、13 件工作、謝禮 =====
   圖在 art_town.js。加一件工作:JOB.<id> = { n, at 在哪裡, whos, asks 情境, sos 求救時的話, food, mat, money, know, ends, run(J) },再把 id 排進 ORDER。
   工作的規則:沒有失敗;結局由做法決定(ends 至少 3 種),做完三選一拿謝禮,回到街上。 */
(() => {
  const A = TOWNART, { R, C, E, P, G, NS, DO, JIC } = A;
  const NK = {      // 知識句:原句照抄,來源在 docs/小鎮知識句清單.md
    fire119: '先到安全的地方再打119，說清楚地址、發生什麼事。', smokeLow: '有煙就放低姿勢；門外都是濃煙就別出去，關門打119。', fireOil: '油鍋起火不能潑水！小朋友快離開，讓大人蓋鍋蓋、關火。', fireExit: '火災時不搭電梯，停電會被困住，要走安全梯。',
    gasStation: '到加油站要先熄火，不抽菸，也不用手機。', shopDate: '店員會把先到期的放前面先賣，還要常檢查有效日期。', coldFood: '冷藏食品要放在攝氏7度以下，才不容易壞。', liftHeavy: '搬重物時靠近身體、彎膝蓋，用腿的力氣站起來。',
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
  const HURT_T = { scrape: '我跌倒了，膝蓋磨破皮，好痛喔。', cold: '哈啾！我一直流鼻水，頭也重重的。', nosebleed: '我……我流鼻血了，怎麼辦？', bruise: '我撞到桌角，這裡青青紫紫的。', heat: '太陽好大，我頭好暈，站不穩。', splinter: '木頭的刺扎進我的手指了，不敢動。', bee: '有蜜蜂叮我一下！這裡腫起來了。', sprain: '我的腳扭到了，走路一跛一跛的。' };
  const outOf = d => NPC_IDS.filter((_, i) => (i + d) % 4 !== 0);      // 今天在街上的 9 位

  /* ---------- 居民:個性的話、今天的行程 ----------
     行程 = [他會怎麼說今天的事, '地點.動作 地點.動作 …'];地點看 SPOT,動作看 ACTS。走完就回家休息一下,再從頭走一次 */
  const SPOT = { house: [77, 452], gard: [160, 462], board: [252, 470], shopw: [440, 462], shop: [560, 452], cafew: [672, 462], cafe: [789, 452], b1: [884, 426, 1], b2: [946, 426, 1], b3: [1086, 426, 1], b4: [1148, 426, 1], fount: [1100, 500], fount2: [932, 506], tree: [1194, 470], clothw: [1262, 466], cloth: [1397, 452], workw: [1512, 464], work: [1601, 452], clinic: [1788, 460], gas: [2030, 474], eel1: [452, 556], eel2: [1330, 556], eel3: [1752, 556], cross: [752, 560] };
  const ACTS = { buy: { hide: 1, t: 5, ic: 'bag' }, eat: { hide: 1, t: 8, ic: 'cup' }, home: { hide: 1, t: 7 }, look: { t: 7, ic: 'eye', mood: 'wow' }, read: { t: 6, ic: 'read' }, sit: { t: 11, ic: 'sun', mood: 'happy' }, nap: { t: 16, ic: 'zz', mood: 'sleep' }, book: { t: 12, ic: 'read', arm: 'hold' }, coin: { t: 5, ic: 'coin', arm: 'wave', mood: 'happy' }, water: { t: 7, ic: 'water', arm: 'hold' }, sweep: { t: 9, ic: 'broom', arm: 'hold' }, eel: { t: 7, ic: 'eel', arm: 'wave', mood: 'happy' }, sing: { t: 9, ic: 'note', arm: 'up', mood: 'happy' }, help: { t: 7, ic: 'heart' }, wait: { t: 5, ic: 'cup' } };
  const FOLK = {
    rabbit: { p: ['我走路太快了，常常走過頭，還要倒退回來。', '你聽，我的耳朵聽得到麵包出爐的聲音，叮！', '今天我跟影子賽跑，又是平手。', '我數過了，從我家到噴水池要跳三十二下。', '我最怕等紅燈，可是我還是會乖乖等。'], d: [['我要去買牛奶，再到公園坐一下。最多坐一下下喔！', 'shop.buy b1.sit fount.coin clothw.look'], ['我先給門口的花澆水，再去看今天的告示。', 'gard.water board.read cafe.eat eel1.eel']] },
    otter: { p: ['噴水池的水要是再深一點，我就跳進去了。', '我口袋裡有一顆最喜歡的石頭，不借人喔。', '下雨天？下雨天是我的好日子！', '昨天我用肚子滑過整條走廊，刷新紀錄了。', '你知道嗎？襪子不用配成一對也可以穿。'], d: [['我要去跟花園鰻比誰先眨眼睛。', 'eel1.eel fount2.coin shop.buy b3.sit'], ['我去餐館吃點心，再幫跳跳看看加油站。', 'cafe.eat eel2.eel gas.help fount.coin']] },
    bear: { p: ['我不是胖，我是蓬鬆。', '我在巡邏。其實我是在找哪一家在烤餅乾。', '慢慢走，才看得到地上的小花。', '我的背很好靠，累了可以來靠一下。', '早餐吃兩次，才叫完整的早餐。'], d: [['我在巡邏，從加油站走到便利商店，一家一家看。', 'gas.help clinic.help cafe.eat b2.nap board.read'], ['今天休假，我要坐在長椅上什麼都不做。', 'b4.sit b4.nap cafe.eat shop.buy']] },
    pangolin: { p: ['人太多的時候，我會想捲起來一下下。', '你、你好。我剛剛練習了三次才來打招呼。', '果醬在鍋子裡的聲音很好聽，噗、噗、噗。', '我把悄悄話都寫在標籤的背面。', '如果我捲成一球，請不要滾我，謝謝。'], d: [['我去幫果醬挑新的布，然後趕快回加工坊。', 'cloth.buy workw.look work.buy tree.wait'], ['我想練習跟三個人打招呼。你是第一個。', 'eel3.eel tree.sit b1.book work.buy']] },
    owl: { p: ['昨天那本書太好看，我看到半夜，現在眼睛好酸。', '呼……啊，我沒有睡著，我在想事情。', '我把書分成兩種：看過的，和還沒看的。', '你剛剛說的話很有意思，我要寫下來。', '安靜的早上，連翻書都聽得到。'], d: [['我帶了一本書，要在公園看完它。如果沒睡著的話。', 'b3.book b3.nap shop.buy board.read'], ['我去買熱牛奶，喝完要回去補眠。', 'shop.buy b1.nap fount2.look clothw.look']] },
    cat: { p: ['……你今天的樣子，還不錯。', '我沒有在等你，我只是剛好站在這裡。', '衣服的顏色跟心情一樣，每天都可以換。', '太陽曬到的那一格地板，是我的。', '別跟別人說，我昨天對花園鰻笑了。'], d: [['櫥窗的玻璃有一點灰，我出來擦一擦。', 'clothw.sweep b4.nap cafe.eat cloth.home'], ['我去街上看看大家穿什麼，找靈感。', 'fount.look shopw.look tree.wait eel2.eel cloth.home']] },
    granny: { p: ['來來來，讓奶奶看看你，今天有沒有吃飽？', '我年輕的時候，一次可以提六顆高麗菜。', '種菜跟交朋友一樣，要慢慢來。', '我的眼鏡呢？喔，在我的臉上。', '走慢一點沒關係，路又不會跑掉。'], d: [['我買完菜，要在公園跟大家聊聊天。', 'shop.buy b2.sit fount2.coin cafe.eat'], ['我去看看路邊的花，順便幫它們澆水。', 'gard.water tree.water b3.sit workw.look']] },
    bun: { p: ['為什麼花園鰻不用穿鞋子？', '我今天自己扣好五顆釦子！有一顆扣錯了。', '我長大要當太空人，還要當賣冰的人。', '你看你看，我可以單腳站……哇，差一點點。', '噓，我在跟地上的螞蟻說早安。'], d: [['我要去跟每一隻花園鰻說早安！', 'eel1.eel eel2.eel fount.coin b2.sit'], ['媽媽說我可以自己去買一瓶牛奶，我好厲害！', 'shopw.look shop.buy fount2.coin clothw.look']] },
    pigchef: { p: ['湯要慢慢滾，話也要慢慢說。', '有人說我的圍裙很乾淨，那是因為我有八件。', '新菜單我想了三天，結果夢到答案了。', '聞到了嗎？那是洋蔥在唱歌。', '客人把盤子吃得亮亮的，我就很開心。'], d: [['食材用完了，我趕快出來買，鍋子有人看著。', 'shop.buy workw.look cafe.home cafew.sweep'], ['趁現在沒客人，我來曬曬太陽，想新菜單。', 'b1.sit b1.book gard.look cafe.home']] },
    squirrel: { p: ['這個先收起來，以後一定用得到。', '我把零用錢藏得太好，現在連我也找不到。', '便宜的東西多買一個，等於賺到一個，對吧？', '我的書包裡面還有書包。', '你掉了一顆釦子嗎？沒有？那這顆是我的了。'], d: [['我去看便利商店今天有沒有便宜的東西。', 'shopw.look shop.buy board.read b4.sit'], ['我在找我上星期藏的餅乾，好像在樹下。', 'tree.look gard.look fount.look b2.sit']] },
    frog: { p: ['啦啦啦！我在練唱，加油站回音最好聽。', '車子洗乾淨，連風都會變香。', '我跳得很高，可是我坐電扶梯。', '下雨了我就唱下雨的歌，放晴了我就唱放晴的歌。', '你的聲音很好聽，要不要一起唱？'], d: [['我去噴水池旁邊開演唱會，只唱一首。', 'fount.sing cafe.eat gas.sweep gas.wait'], ['我去買泡泡水，今天有好多車要洗。', 'shop.buy eel2.sing gas.sweep b3.sit']] },
    dog: { p: ['你來了你來了你來了！', '我記得你的味道，是好朋友的味道。', '我今天的尾巴有一點痠，因為遇到太多朋友。', '只要說「散步」，我就會醒過來。', '誰丟球都可以，我都撿！'], d: [['我去跟每個人說早安，再回去顧店。', 'house.help cafew.look b2.sit fount.look shop.home'], ['我把店門口掃一掃，再把架子排好。', 'shopw.sweep shop.home board.read eel1.eel']] }
  };
  const HI = ['嗨！', '早安！', '是你呀！', '你好呀！'], BYE = ['路上小心喔！', '下次再聊！', '你去忙吧，拜拜！', '晚點見！'];
  const WEARL = ['你看，我戴著你做的%！今天有三個人問我在哪裡買的。', '你做的%，我連睡覺都想戴著。', '風一吹，我的%就會動一動，好像在跟大家打招呼。', '我出門前照了鏡子，還是你做的%最好看。', '阿石看著我的%看了好久，他說「還不錯」。那是最高的稱讚！'];
  const SEEW = { window: ['服飾店的櫥窗是你排的吧？我每次走過去都會停下來。', '櫥窗裡的%，我昨天晚上還夢到它。'], home: ['蹦蹦的新家你看了嗎？牠說每天都照你擺的樣子住。', '我去蹦蹦家玩，差一點不想回來了。'], party: ['公園的彩旗還掛著，走過去就想起那天的蛋糕。', '生日會那天，大家笑到肚子痛，對不對？'], juice: ['加工坊架子上的那幾罐，一看就知道是你做的。', '我吐司上塗的就是你調的果醬，一下就吃完了。'], pet: ['那隻寵物的新造型好好看，我也想去剪一個。', '剛剛有一團毛走過去，頭髮比我還時髦。'], car: ['加油站有一台車，玻璃上有圖畫，是你畫的嗎？', '我看到那台車，就跟它揮揮手。'], plate: ['餐館貼了你擺的那盤菜的照片，我看得肚子好餓。', '老闆說，你擺的那盤他捨不得切。'] };
  const GOSSIP = ['聽說你幫了%的忙，鎮上的人都在說呢。', '%剛剛一直跟我說你的事，說得好開心。', '%說，下次換牠請你喝牛奶。'];

  /* ---------- 小工具 ---------- */
  const S = () => T.town, px = v => v.toFixed(1) + 'px', hash = (d, k) => ((d * 73 + k * 151 + 17) * 2654435761 >>> 0) % 9973;
  const tight = t => zh(t);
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
    const id = o.job, D = JOB[id], w = o.who || pick1(D.whos); cur = { job: id, who: w, from: o.from, quick: 1 };
    sc.className = `scr pg-town tj tj-${id}`; sc.innerHTML = `<div class="jb"></div><div class="jh"></div><button class="bt w s jbk"><span class="bi">${ICN.back}</span><span>${zh('回街上')}</span></button>`;
    const alive = v => new Promise(r => { if (sc.isConnected) r(v); });      // 換頁以後永遠不回來
    const J = {
      id, who: w, sc, b: $('.jb', sc), o, alive, wait: ms => wait(ms).then(alive), talk: (n, l, op) => talk(typeof n === 'string' ? who(n) : n, l, op).then(alive), choose: (t, i, oo) => choose(t, i, oo).then(alive),
      hint: t => { const h = $('.jh', sc); h.innerHTML = t ? zh(t) : ''; h.style.display = t ? '' : 'none'; }, fresh(html) { J.b.innerHTML = html; $$('.jgo', sc).forEach(e => e.remove()); return J.b; },
      done(t, fn, cls = 'g') { $$('.jgo', sc).forEach(e => e.remove()); const e = el(btn(t, cls + ' jgo', ICN.ok), sc); tap(e, () => { SND.pop(); fn(e); }); return e; }, undone: () => $$('.jgo', sc).forEach(e => e.remove()),
      finish: (end, note) => finish(J, end, note)
    };
    J.hint(''); tap($('.jbk', sc), () => { SND.pop(); cur = null; go('town', { x: 1 }); });
    (async () => { await alive(); D.run(J); })();
  }
  async function finish(J, end, note) {
    const D = JOB[J.id], s = S(); s.done[J.id] = (s.done[J.id] || 0) + 1; s.last = { j: J.id, e: end, d: T.day }; if (s.board && s.board.d === T.day) s.board.ok.push(J.id);
    if (J.who) { const r = s.rel[J.who] = s.rel[J.who] || []; r.unshift({ j: J.id, e: end, d: T.day }); r.length = Math.min(r.length, 5); }
    cur = null; save(); SND.ok(); J.undone();
    const know = (Array.isArray(note) ? note : D.know || []).map(k => `<div class="rk"><span class="bi">${ICN.book}</span><span>${zh(NK[k])}</span></div>`).join('');
    await new Promise(res => { const W = win({ x: false, w: 720, h: know ? 430 + (know.length > 330 ? 60 : 0) : 380, cls: 'rs', html: `<div class="rst">${zh(D.ends[end].t)}</div><div class="rsm"><div class="rsp">${J.who === 'eel' ? eelPic(T.eel, { mood: 'happy' }) : npc(J.who, { mood: 'happy', arm: 'up', wear: T.wear[J.who] })}</div><div class="rsx">${zh(D.ends[end].r)}</div></div>${know}<div class="row c rsb">${btn('選一份謝禮', '', ICN.gift)}</div>` }); if ((D.know || []).length) speak(NK[D.know[0]]); tap($('.rsb .bt', W.el), () => { SND.pop(); W.close(); res(); }); });
    await J.alive(); await reward(J.id); await J.alive(); go('town', { who: J.who, at: D.at });
  }
  /* 謝禮:三份先看得到內容,只能拿一份(關不掉,一定要選) */
  function gifts(id) {
    const D = JOB[id], bag = (L, n) => { const o = {}; shuf(L).slice(0, 2).forEach((i, k) => o[i] = k ? 1 : n); return Object.entries(o); };
    return [{ t: '食材包', it: bag(D.food, 2) }, { t: '布料和緞帶', it: bag(D.mat, 2) }, { t: '零用錢', cash: D.money + rnd(3) * 5 }];
  }
  async function reward(id) {
    const L = gifts(id), k = await choose('謝謝你！想帶走哪一份？', L.map(g => ({ t: g.t, sub: g.cash ? `${g.cash} 元` : g.it.map(([i, n]) => `${ITEM[i].n} ${n} 個`).join('\n'), pic: g.cash ? ICN.coin : `<div class="gp">${g.it.map(([i, n]) => itemPic(i, n)).join('')}</div>` })), { x: false, w: 760, h: 440 }), g = L[k];
    if (g.cash) { cash(g.cash); SND.coin(); fly(ICN.coin, 512, 400, [780, 32]); } else { g.it.forEach(([i, n]) => give(i, n)); g.it.forEach(([i], q) => fly(ITEM[i].ic, 460 + q * 90, 400, [860, 32])); SND.ok(); } await wait(750); return k;
  }

  /* ---------- 街景 ---------- */
  const SHOPS = {      // 點房子時的話;work = 有作品時打開來看
    house: { n: '蹦蹦的家', x: 105, y: 236, w: 190, z: [20, 120, 180, 320], who: 'rabbit', say: ['叩叩叩！蹦蹦不在家，門口的花開得很好。', '窗戶裡傳來跳來跳去的聲音。', '門上貼了一張紙：「我去跑步，馬上回來！」'] },
    shop: { n: '便利商店', x: 483, y: 178, w: 230, z: [350, 150, 262, 290], who: 'dog', say: ['歡迎光臨！今天的牛奶很新鮮喔。', '架子我早上排過了，不過歡迎你來幫忙！', '你聽到叮咚聲了嗎？那是門在跟你打招呼。'] },
    cafe: { n: '小餐館', x: 731, y: 226, w: 180, z: [622, 140, 226, 300], who: 'pigchef', say: ['今天的湯是番茄口味，要不要聞聞看？', '進來坐！靠窗的位子留給你。', '盤子怎麼擺，菜就會變成什麼樣子。'] },
    cloth: { n: '服飾店', x: 1309, y: 196, w: 180, z: [1184, 110, 250, 330], who: 'cat', say: ['……歡迎。慢慢看，不用急。', '這塊布摸起來像雲。你摸摸看。', '櫥窗是一家店的臉。'] },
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
    const ids = outOf(d), F = ids.map((id, i) => {
      const D = FOLK[id].d, r = D[hash(d, i) % D.length], st = r[1].split(' ').map(v => v.split('.')), w = NPC[id].kid ? 88 : 94, a = actor(L3, id, 0, 0, w); a.e.classList.add('fk'); a.e.dataset.n = id;
      const f = { id, a, say: r[0], st: 'act', steps: st, i: hash(d, i + 40) % st.length, y: 482 + (i * 37) % 66, cd: 2 + rnd(6), t: .2 + i * .5, sp: ({ rabbit: 78, dog: 74, bun: 66, granny: 34, bear: 38, owl: 40, pangolin: 44 })[id] || 52, seen: [] }; const at = SPOT[f.steps[(f.i + st.length - 1) % st.length][0]]; f.x = at[0] + rnd(60) - 30; a.at(f.x, f.y); return f;
    });
    const by = id => F.find(f => f.id === id), used = f => new Set(F.filter(g => g !== f && g.seat).map(g => g.seat));
    // 請她幫忙的人、求救的人、不舒服的人:三個不同的居民
    const askId = askOf(d), sosId = sosOf(d), pickW = (list, no) => list.map(by).find(f => f && !no.includes(f)) || F.find(f => !no.includes(f)), okd = id => s.board.ok.includes(id);
    const fs = okd(sosId) ? null : pickW(JOB[sosId].whos, []), fa = okd(askId) ? null : pickW(JOB[askId].whos, [fs]), fh = PAGE.clinic && PAGE.clinic.open && !s.hurt ? pickW(shuf(ids), [fs, fa]) : null;
    if (fa) { fa.ask = askId; } if (fs) { fs.sos = sosId; helpUp(fs); } if (fh) { fh.hurt = HURT[(d * 5) % HURT.length]; helpUp(fh); }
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
      if (b === 'board') return openBoard(); if (b === 'book') return openBook(); if (b === 'fount') { SND.water(); splash(); return; }
      if (b === 'eel') { e.classList.add('up'); SND.eel(); const q = boxOf(e); puff(q.x + 60, q.y + 20, ICN.heart, 4, 50); wait(2600).then(() => e.classList.remove('up')); return; }
      if (b === 'cloth' && W.window) return showWork('櫥窗', `<div class="wv">${winArt(W.window)}</div>`); if (b === 'work' && W.juice) return showWork('加工坊的架子', `<div class="wv2">${W.juice.map(j => `<div><div class="wj">${jarArt(j)}</div><b>${zh(j.n)}</b></div>`).join('')}</div>`); if (b === 'house' && W.home) return showWork('蹦蹦的新家', `<div class="wv">${homeArt(W.home)}</div>`);
      SND.pop(); const q = SHOPS[b]; talk(b === 'house' ? { n: q.n } : who(q.who), pick1(q.say));
    }
    function showWork(t, h) { SND.pop(); win({ t, w: 720, h: 640, html: h }); }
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
      let first = nap ? '呼……嗯？喔，是你呀，我剛剛夢到一塊好大的蛋糕。' : pick1(HI) + fresh(FOLK[f.id].p);
      if (f.ask) { const D = JOB[f.ask], k = await talk(W2, [pick1(HI) + pick1(D.asks)], ['好啊，我來幫忙！', '等一下再說']); if (k === 0) return go('town', { job: f.ask, who: D.whos.includes(f.id) ? f.id : D.whos[0], from: 'ask' }); await talk(W2, '沒關係，你有空再來找我。'); return back(); }
      const mem = memory(f), op = ['你今天要做什麼？', mem.length ? '最近好嗎？' : '跟我說一件好玩的事', '下次再聊']; let k = await talk(W2, first, op);
      for (let i = 0; i < 3 && k !== 2; i++) k = await talk(W2, k === 0 ? f.say : fresh(mem.length ? mem : FOLK[f.id].p), i === 2 ? null : [op[0], op[1], op[2]].filter((_, q) => q !== 0 || k !== 0)).then(r => i === 2 ? 2 : k === 0 ? r + 1 : r);
      if (sc.isConnected) { f.a.say(pick1(BYE), 1600); back(); }
    }
    async function sos(f) { SND.pop(); const D = JOB[f.sos], k = await talk(who(f.id, 'sad'), pick1(D.sos), ['我來幫你！', '等我一下']); if (k === 0) go('town', { job: f.sos, who: D.whos.includes(f.id) ? f.id : D.whos[0], from: 'sos' }); }
    async function hurt(f) { SND.pop(); const k = await talk(who(f.id, 'pain'), HURT_T[f.hurt], ['我陪你去診所', '等我一下']); if (k === 0) { s.hurt = 1; save(); go('clinic', { npc: f.id, id: f.hurt, back: 'town' }); } }
    // 寵物跟著主人走(剪好的造型)
    if (W.pet) { const o = by(W.pet.who) || F[0], pt = actor(L3, { pic: () => petArt(W.pet), r: 1, f: .95 }, o.x - 70, o.y + 6, 78); pt.e.style.pointerEvents = 'none'; loop(dt => { const hid = o.a.e.classList.contains('in'), tx = o.x - 72, v = 90 * dt, dx = tx - pt.x; pt.b.classList.toggle('wk', Math.abs(dx) > 6); if (Math.abs(dx) > 4) pt.at(pt.x + clamp(dx, -v, v), hid ? 480 : Math.min(560, o.y + 8)); }, sc); }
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
    const W = win({ t: '今天的告示', w: 900, h: 560, html: `<div class="nts">${L.map((id, i) => { const D = JOB[id], w = D.whos[hash(d, i) % D.whos.length], ok = s.board.ok.includes(id); return `<button class="nt n${i} ${ok ? 'ok' : ''}" data-j="${id}" data-w="${w}"><i class="pin"></i><div class="ntp">${JIC[id]}</div><b>${zh(D.n)}</b><div class="ntt">${zh(D.bill[hash(d, i + 7) % D.bill.length])}</div><div class="ntw"><span>${npc(w, { nobody: 1 })}</span>${zh(NPC[w].n)}</div>${ok ? `<div class="nok">${ICN.ok}</div>` : ''}</button>`; }).join('')}</div>` });
    $$('.nt', W.el).forEach(b => tap(b, () => { SND.pop(); if (b.classList.contains('ok')) { toast('這件事已經幫好了，謝謝你！'); return; } go('town', { job: b.dataset.j, who: b.dataset.w, from: 'board' }); }));
  }
  function openBook() { SND.pop(); const W = win({ t: '全部的工作', w: 960, h: 680, html: `<div class="bks">${ORDER.map(id => `<button class="bkj" data-j="${id}"><span>${JIC[id]}</span><b>${zh(JOB[id].n)}</b></button>`).join('')}</div>` }); $$('.bkj', W.el).forEach(b => tap(b, () => { SND.pop(); go('town', { job: b.dataset.j, from: 'book' }); })); }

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
    bill: ['我要搬新家了！沙發好大，門好小，誰來救救沙發？', '想把家裡換一個樣子，需要一個會想辦法的人。', '新床送到門口了，可是它不肯自己走進去。'], asks: ['我的新沙發卡在門口外面了！你可以幫我搬進去嗎？', '我想換一種擺法，睡起來才會做新的夢。你來幫我擺好不好？'], sos: ['哎呀！沙發轉來轉去都進不去，我快被它擠扁了！', '床在門外面，我在門裡面，今天晚上怎麼睡呀？'],
    ends: {
      hurdle: { t: '家裡的跳高比賽', r: '門口被擋住了，蹦蹦乾脆每次都跳過去。牠說這樣天天都能練習跳高！', m: '你幫我擺的家好好玩，我每天進門都要跳一次，現在跳得超高！' }, nest: { t: '暖呼呼的小窩', r: '家具通通靠在一起，朋友也擠成一團。蹦蹦說，冬天一定很溫暖。', m: '我的床、沙發和櫃子都擠在一起，伸手就拿得到餅乾，太棒了！' },
      view: { t: '窗邊的特等席', r: '蹦蹦坐在窗邊的沙發上看風景，花園鰻也從窗外跟牠打招呼。', m: '我每天早上都坐在窗邊的沙發上，跟花園鰻說早安。' }, dance: { t: '客廳變成舞池', r: '中間空出好大一塊地方，蹦蹦馬上把朋友找來一起跳舞！', m: '客廳好寬，昨天晚上我們又跳舞了，樓下的螞蟻都在鼓掌。' }
    },
    run(J) {
      const p = mvPlan(J.o.fx != null ? J.o.fx : rnd(2), J.o.fy != null ? J.o.fy : rnd(2), J.o.off != null ? J.o.off : rnd(3) * 30), yx = p.fx ? 906 : 118, up = p.fy;
      const sr = rnd(2), cr = rnd(2), Y = y => up ? 870 - y : y, xs = sr ? (cr ? [50, 330] : [46, 296]) : (cr ? [-60, 408] : [0, 390]), sm = sr === cr ? [[-46, 470], [46, 470]] : [[20, 390], [80, 390]];      // 一開始放在院子裡,方向隨機
      const L = [['bed', 0, 0, 200], ['sofa', sr, sr ? -62 : 0, sr ? 352 : 306], ['cab', cr, ...xs], ['lamp', 0, ...sm[0]], ['plant', 0, ...sm[1]]].map(([k, r, x, y]) => ({ k, r, x: yx + x, y: Y(y) }));
      J.fresh(`<div class="mvy" style="position:absolute;inset:0"><svg viewBox="0 0 1024 768" width="1024" height="768"><g fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${A.flowers(yx - 60, up ? 300 : 700, ['#ff9db8', '#ffd24d', '#fff'], 4)}${planArt(p)}${R(...p.d1, '#e9c79a', 0, 'stroke-dasharray="6 6" stroke-width="2"')}${R(...p.d2, '#e9c79a', 0, 'stroke-dasharray="6 6" stroke-width="2"')}</g></svg></div>`);
      const bun = actor(J.b, 'rabbit', mid(p.hall)[0], mid(p.hall)[1] + 40, 66, { mood: 'ok' }); let bump = 0, told = 0; J.hint('拖著搬進去；點一下，家具會轉方向');
      const all = () => L.every(i => { const b = frBox(i), r = p.room; return b[0] > r[0] - 4 && b[1] > r[1] - 4 && b[0] + b[2] < r[0] + r[2] + 4 && b[1] + b[3] < r[1] + r[3] + 4 && !hitR(b, p.hall, -6); });
      const free = (it, b = frBox(it)) => !p.walls.some(w => hitR(b, w)) && !L.some(q => q !== it && !hitR(frBox(q), p.yard, -4) && hitR(b, frBox(q), -3)) && b[0] > -40 && b[1] > 70 && b[0] + b[2] < 1064 && b[1] + b[3] < 790;
      const ouch = it => { const n = performance.now(); if (n - bump < 1100) return; bump = n; SND.no(); it.in.animate([{ transform: it.in.style.transform }, { transform: it.in.style.transform + ' scale(.94)' }, { transform: it.in.style.transform }], { duration: 220 }); bun.set({ mood: 'pain' }); bun.say(pick1(['哎呀！', '哇，撞到了！', '噢！換個方向？', '牆壁說會痛！', '等等等等！'])); wait(900).then(() => bun.e.isConnected && bun.set({ mood: 'ok' })); };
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
      J.fresh(`<div class="pkbg">${svg(1024, 704, P('M0 330 Q180 250 380 320 Q600 240 800 310 Q940 270 1024 300 V704 H0Z', '#bfe0ae', NS) + P('M0 560 H1024 V704 H0Z', '#c6c2ba', NS) + P('M0 560 H1024') + A.tree(60, 566, 1.3) + A.bush(960, 562, 1), 3)}</div><div class="pkrd">${svg(2200, 20, P('M0 10 H2200', 'none', 'stroke="#fffbe8" stroke-width="10" stroke-dasharray="80 60"'))}</div><div class="pkt" style="left:${X0 - 6}px;top:${Y0 - 316}px"><div class="pkt2">${truckArt()}</div></div><div class="pkl"></div>`);
      const T0 = $('.pkt', J.b), TB = $('.pkt2', J.b); J.hint('把箱子拖進車廂；點一下可以轉方向');
      const cells = (b, x = b.x, y = b.y) => rotC(BX[b.k].c, b.r).map(([a, c]) => [a + x, c + y]), occ = (b, x, y) => { const c = cells(b, x, y); return c.some(([a, r]) => a < 0 || a >= CW || r < 0) || M.some(o => o !== b && o.in && cells(o).some(([a, r]) => c.some(([p, q]) => p === a && q === r))); }, hOf = b => Math.max(...rotC(BX[b.k].c, b.r).map(v => v[1])) + 1, wOf = b => Math.max(...rotC(BX[b.k].c, b.r).map(v => v[0])) + 1;
      const slot = i => [[24, 118], [170, 118], [24, 270], [170, 270], [24, 422], [170, 422], [24, 574]][i];
      const put = (b, an) => { const h = hOf(b), w = wOf(b); b.e.classList.toggle('an', !!an); if (b.in) { b.e.style.transform = `translate(${X0 + b.x * CS}px,${Y0 - (b.y + h) * CS}px)`; } else { const [x, y] = slot(b.i), s = Math.min(.62, 138 / (Math.max(w, h) * CS)); b.e.style.transform = `translate(${x + (138 - w * CS * s) / 2}px,${y + (146 - h * CS * s) / 2}px) scale(${s})`; } };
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
        J.undone(); J.hint(''); J.b.classList.add('lock'); const r = packEnd(M), rd = $('.pkrd', J.b), bg = $('.pkbg', J.b); M.forEach(b => { b.e.classList.remove('an'); b.e.style.transform = `translate(${6 + b.x * CS}px,${316 - (b.y + hOf(b)) * CS}px)`; TB.appendChild(b.e); }); T0.animate([{ transform: 'none' }, { transform: 'translateX(-130px)' }], { duration: 900 / KIT.fast, fill: 'forwards', easing: 'ease-out' });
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
  const PROPS = {}; const winArt=()=>'',jarShelf=()=>'',jarArt=()=>'',partyLeft=()=>'',carArt=()=>'',petArt=()=>'';
  ORDER.forEach(i=>{ if(!JOB[i]) JOB[i]={n:'(未做)'+i,whos:['bear','otter'],bill:['測試'],asks:['測試'],sos:['救命'],ends:{}}; });

  /* ---------- 登記頁面 ---------- */
  const INIT = () => ({ done: {}, works: {}, rel: {}, seen: {}, said: [], board: null, last: null, hurt: 0 });
  PAGE.town = {
    t: '小鎮打工', init() { const d = INIT(); T.town = Object.assign(d, T.town || {}); for (const k in INIT()) if (T.town[k] === undefined) T.town[k] = INIT()[k]; },
    // arg:{ job, who, from } 直接開始一件工作;{ who }、{ at } 回到街上時看誰、看哪裡。沒有 arg 又有做到一半的工作(切換注音)→ 重新開始那一件
    open(sc, arg) { if (!arg && cur) arg = cur; if (arg && arg.job && JOB[arg.job]) return intro(sc, arg); openStreet(sc, arg || {}); },
    day() { cur = null; },
    rules: { ORDER, JOB, NK, board, askOf, sosOf, outOf, FOLK, SPOT, ACTS, WEARL, SEEW, GOSSIP, gifts, moveEnd, mvPlan, street: () => ST }
  };
  function intro(sc, a) { startJob(sc, a); }
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.tj .tb .home')) cur = null; }, true);      // 按「回小鎮入口」就是不做了
})();
