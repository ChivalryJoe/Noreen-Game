'use strict';
/* ===== 守護家園 核心(塔防):沒有畫面,node 也能跑(tools/gd_check.js 用它驗證每一關) =====
   - 害蟲沿著路線(折線)走向小鰻的家;碰到家門扣心,心歸零就輸。害蟲的「前進力」(hp)歸零就被捕捉,不是打死。
   - 塔蓋在路以外的地方(座數沒有上限,GD.canBuild),自動對範圍內的害蟲起作用;升到第 3 級選特化一、第 6 級選特化二(GD.SPEC)。
   - 防治派的稻草人可以演化到第 9 級(第 3 級三選一、第 9 級變成現代的防治工具);有的會在路上放籠子、網子(W.objs),有的「要電」。
   - 政策是建築(發電機、檢疫站):不攻擊,一關只能發布幾次(GD.act)。
   - 英雄站在路上,害蟲走到英雄旁邊會先停下來攻擊英雄。英雄有魔法(冷卻)和大絕招(捉到害蟲、發生反應會充能量),
     經驗跨關保留(存檔 S.gd.heroes),3、6、9 級選天賦,第 10 級覺醒(GD.TAL、GD.AWAKE)。
   - 四個流派(GD.SCHOOLS)的特色用 W.mod 表示:反應效果、除害獎勵、天敵倍率、控制時間、蓋塔價錢、英雄經驗、大絕招充能。
   - 狀態碰在一起會發生反應(GD.REACT),例如濕+冷=結冰、凍住+熱=融化。
   - 一關分幾波「攻勢」(波次資料 brk:1 = 新的攻勢):攻勢的害蟲都出完、場上清空就停下來(W.brk)問「要調整嗎?」,按了(GD.callWave)才開下一波攻勢。
   - 長大:害蟲沒被打到、沒有狀態、不在區域裡、沒被關或擋住,滿 GD.GROW.t 秒就開始長大(前進力、咬人的力氣一起變大)。
   - 固定步長 1/60 秒、亂數有種子:同樣的操作一定得到同樣的結果。座標用像素(地圖 1000×560)。
   害蟲的數值放在 pests.js 的 PESTS[].td(和出門冒險共用同一份害蟲資料);關卡和地圖在 guard_lv.js。 */
const GD = { W: 1000, H: 560, DT: 1 / 60, ENG: 30, HERO_SPD: 110, REST: 10, SELL: .6, MAXLV: 6 };
/** 長大:沒被影響滿 t 秒後,每秒 ×k,最多 max 倍 */
GD.GROW = { t: 5, k: 1.03, max: 2 };

/** 有種子的亂數(mulberry32),回傳 0~1 */
GD.rnd = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

/**
 * 塔的資料。cost、dmg 是第 1~3 級;第 4 級以上照第 3 級往上算(GD.lvCost、GD.lvDmg)。
 * @typedef {{n:string, em:string, sc:string, el:string, cost:number[], rng:number, rate:number, dmg:number[], aoe?:number, air?:boolean, push?:number, pulse?:number, vs?:object, max?:number, pol?:number, uses?:number, act?:string, ad?:string, d:string, k?:string}} TowerDef
 * el:打到害蟲時給的狀態;aoe:範圍半徑(沒有 = 單一目標);air:false = 打不到會飛的;push:把害蟲推回去幾像素;d:點塔時的說明
 * idle:不攻擊(只給加成、做自己的事);buff:給範圍裡的塔加成(GD.ON.tower 第一個函式);oil:油塔每次潑的油區 [半徑, 秒](規則在 guard_tech.js 的油塔段);pulse:一次對範圍裡全部的害蟲起作用;max:最高幾級(沒寫 = GD.MAXLV);pol:政策建築(uses 一關能發布幾次、act 發布鈕的字、ad 發布的效果);k:第一次蓋時知識卡的句子
 * @type {Object<string, TowerDef>}
 */
GD.TOWERS = {
  water: { n: '噴水塔', em: '💧', sc: 'phys', el: 'water', cost: [50, 60, 80], rng: 120, rate: 1, dmg: [6, 9, 13], d: '噴水讓害蟲變濕' },
  cold: { n: '冰凍塔', em: '❄️', sc: 'phys', el: 'cold', cost: [60, 70, 90], rng: 110, rate: 1.2, dmg: [6, 9, 13], d: '吹冷氣讓害蟲變慢;濕的害蟲會結冰' },
  heat: { n: '火焰塔', em: '🔥', sc: 'phys', el: 'heat', cost: [60, 70, 90], rng: 110, rate: 1.1, dmg: [8, 12, 17], d: '熱氣讓害蟲一直沒力氣' },
  elec: { n: '閃電塔', em: '⚡', sc: 'phys', el: 'elec', cost: [70, 80, 100], rng: 120, rate: 1.2, dmg: [10, 15, 21], d: '電一下讓害蟲麻一下;濕的會導電' },
  wind: { n: '風車塔', em: '🌬️', sc: 'phys', el: 'wind', cost: [50, 60, 80], rng: 100, rate: 1.6, dmg: [4, 6, 9], aoe: 40, push: 18, d: '把害蟲吹回去一點' },
  natural: { n: '天敵塔', em: '🐞', sc: 'eco', el: 'natural', cost: [60, 70, 90], rng: 100, rate: 1, dmg: [9, 13, 18], d: '請害蟲的天敵來幫忙,對怕牠的害蟲特別有效' },
  sticky: { n: '黏網塔', em: '🕸️', sc: 'eco', el: 'sticky', cost: [60, 70, 90], rng: 100, rate: 1.3, dmg: [2, 3, 9], aoe: 36, air: false, d: '黏住害蟲,讓牠走得很慢' },
  light: { n: '燈光塔', em: '💡', sc: 'eco', el: 'light', cost: [50, 60, 80], rng: 120, rate: 1.2, dmg: [5, 8, 11], d: '喜歡光的害蟲會被吸過來繞圈圈' },
  dark: { n: '暗影塔', em: '🌑', sc: 'magic', el: 'dark', cost: [60, 70, 90], rng: 100, rate: 1.5, dmg: [6, 9, 13], d: '害蟲在暗處迷路,往回走' },
  poison: { n: '毒霧塔', em: '🧪', sc: 'magic', el: 'poison', cost: [60, 70, 90], rng: 110, rate: 1.4, dmg: [1.5, 2, 3], aoe: 50, d: '毒霧讓害蟲慢慢沒力氣' },
  music: { n: '流行音樂塔', em: '🎤', sc: 'magic', el: 'music', cost: [60, 70, 90], rng: 110, rate: 4, dmg: [0, 0, 0], d: '範圍裡的害蟲停下來跳舞,沒有傷害;範圍裡的塔攻擊變快 20%' },
  sleep: { n: '睡眠塔', em: '💤', sc: 'magic', el: 'sleep', cost: [60, 70, 90], rng: 120, rate: 3, dmg: [0, 0, 0], d: '讓一隻害蟲睡著;被打到就醒' },
  grav: { n: '重力塔', em: '🪐', sc: 'magic', el: 'grav', cost: [60, 70, 90], rng: 110, rate: 1.5, dmg: [2, 3, 6], aoe: 40, zone: ['grav', 35, 3], d: '放出重力區,區裡的害蟲變重、走得慢;會飛的被拉到地上',
    k: '地球的重力把東西往下拉,所以東西會掉到地上。月球的重力大約只有地球的六分之一,在月球上量體重,只剩地球上的六分之一。' },
  // 防治派:人類為了除蟲、防蟲發明的工具和政策(守護家園知識句清單.md 查證過)
  scare: { n: '稻草人', em: '👒', sc: 'ctl', el: 'scare', cost: [55, 65, 80], rng: 100, rate: 1.5, dmg: [1.5, 2.5, 6], pulse: 1, vs: { fly: 1.5 }, max: 9, d: '範圍裡的害蟲嚇一跳、走得慢;會飛的最怕',
    k: '稻草人是很古老的發明。古時候的農夫把穿著舊衣服、戴著草帽的人偶插在田裡,讓鳥以為有人在,就不敢來偷吃穀子。日本的稻田到現在還看得到稻草人。' },
  // 新塔(guard-tech 11~14):不是起手塔、沒有隱藏獎勵;規則在 guard_tech.js
  oil: { n: '油塔', em: '🛢️', sc: 'phys', el: 'oil', cost: [50, 60, 80], rng: 110, rate: 1.5, dmg: [0, 0, 0], pulse: 1, air: false, oil: [45, 5],
    d: '往路上潑油:走過油區的害蟲變滑、走得快一點,身上沾油;沾油的害蟲碰到火會燒起來,被冷到油會變硬',
    k: '地上有油會變得很滑:油在鞋底和地面中間形成一層薄薄的膜,摩擦力變小,所以容易滑倒。' },
  habitat: { n: '天敵棲地', em: '🌼', sc: 'eco', el: 'natural', cost: [60, 70, 90], rng: 120, rate: 1, dmg: [0, 0, 0], idle: 1, buff: { am: .15, to: 'natural' },
    d: '種花、留草給天敵住:範圍裡的天敵塔打得快一點,打怕天敵的害蟲更痛;每 20 秒養出一隻小天敵(瓢蟲),沿著路巡邏咬一下',
    k: '在田邊種花、留一些草,讓天敵有東西吃、有地方住,牠們就比較會留下來幫忙吃害蟲。台灣也會把基徵草蛉這些天敵養很多,再放到田裡。' },
  // 音樂塔家族(guard-tech 13):和流行音樂塔(music)疊在一起有組合效果,規則在 guard_tech.js
  blues: { n: '藍調塔', em: '🎷', sc: 'magic', el: 'blues', cost: [60, 70, 90], rng: 110, rate: 1, dmg: [0, 0, 0], idle: 1,
    d: '慢慢的歌:範圍裡的害蟲走路變慢;範圍裡的塔給的狀態留得久 30%,英雄每秒回 2 力氣',
    k: '搖滾樂是從藍調、節奏藍調這些美國非裔音樂發展出來的,在 1950 年代開始流行。' },
  rock: { n: '搖滾塔', em: '🎸', sc: 'magic', el: 'rock', cost: [60, 70, 90], rng: 100, rate: 2, dmg: [3, 5, 8], pulse: 1,
    d: '大聲的歌:每 2 秒範圍裡的害蟲受一點傷、被震退;範圍裡的塔和英雄攻擊 +15%。會吵醒睡著的害蟲',
    k: '太大聲的音樂聽太久會傷害耳朵,而且傷了就好不回來。所以音量越大,能聽的時間就要越短。' },
  monitor: { n: '監測站', em: '📡', sc: 'ctl', el: 'monitor', cost: [50, 60, 80], rng: 130, rate: 1, dmg: [0, 0, 0], idle: 1,
    d: '不攻擊:範圍裡的害蟲會被標記 4 秒,所有塔打標記的害蟲多 20%',
    k: '防治害蟲的第一步是「監測」:定期到田裡看看有哪些害蟲、有多少隻,數量多到會造成損失才需要防治,這樣可以少用農藥。' },
  gen: { n: '發電機', em: '🔋', sc: 'ctl', pol: 1, max: 1, uses: 1, cost: [80], rng: 240, act: '全力供電', ad: '要電的塔 15 秒攻擊加倍', d: '範圍裡要電的塔有電可以用',
    k: '發電機把轉動的力量變成電:線圈在磁鐵旁邊轉動,就會產生電流。風力、水力、火力發電,都是想辦法讓發電機轉起來。' },
  quar: { n: '檢疫站', em: '🛂', sc: 'ctl', pol: 1, max: 1, uses: 2, cost: [70], rng: 0, act: '開始檢疫', ad: '20 秒內,剛進來的害蟲先停下來被檢查 3 秒', d: '發布「開始檢疫」,剛進來的害蟲先停下來',
    k: '檢疫是為了不讓外國的害蟲和疾病跟著行李進來。台灣的機場有米格魯檢疫犬,牠們鼻子很靈,聞到行李裡有水果或肉,就會坐下來提醒領犬員。' }
};
GD.TOWER_KEYS = Object.keys(GD.TOWERS);
GD.lvDmg = (D, L) => L <= 3 ? D.dmg[L - 1] : D.dmg[2] * (1 + .35 * (L - 3));
/** 一條等級陣列(pAtk/mAtk/tAtk 用)第 L 級的值:第 4 級以上照 lvDmg 的算法往上推 */
GD.lvArr = (A, L) => !A ? 0 : L <= 3 ? (A[L - 1] != null ? A[L - 1] : A[A.length - 1] || 0) : (A[2] != null ? A[2] : A[A.length - 1] || 0) * (1 + .35 * (L - 3));

/* ---------- 攻擊與防禦(物理、魔法、真實傷害) ----------
 * 攻擊方(塔、英雄、害蟲)有 pAtk、mAtk、tAtk 三種力氣(絕對值),總傷害 = 三者加總,實際扣血時各自處理:
 *   物理 × P_COUNTER[pType][目標 pArmor] × 防禦倍率(pDef) + 魔法 × M_COUNTER[mType][目標 mArmor] × 防禦倍率(mDef) + 真實(無視一切)。
 * 沒填 pAtk/mAtk/tAtk 時:奇幻派塔全算魔法、其他全算物理,兩張克制表預設全 1、防禦預設 0,所以結果和以前一樣。
 * 資料由 tools/guard_editor.html 編輯,寫進 guard_data.js。 */
GD.PTYPES = ['pierce', 'impact', 'slash', 'p_chaos'];     // 物理攻擊類型:穿刺、衝擊、切割、物理混沌(固定 ×1)
GD.PARMORS = ['soft', 'chitin', 'shell', 'flying'];       // 物理防禦屬性:柔軟、幾丁質、硬殼、飛翼
GD.MTYPES = ['sonic', 'elemental', 'mind', 'm_chaos'];    // 魔法攻擊類型:聲波、元素、幻惑、魔法混沌(固定 ×1)
GD.MARMORS = ['mortal', 'resonant', 'dull', 'insulated']; // 魔法防禦屬性:凡體、甲殼共振、感官鈍化、魔力絕緣
const gdTable = (rows, cols) => { const T = {}; rows.forEach(r => { T[r] = {}; cols.forEach(c => { T[r][c] = 1; }); }); return T; };
GD.P_COUNTER = gdTable(GD.PTYPES, GD.PARMORS);
GD.M_COUNTER = gdTable(GD.MTYPES, GD.MARMORS);
GD.DEF_K = .06;
/** 防禦倍率:防禦 ≥ 0 越高越少受傷;防禦 < 0 指數加重(沒有上限) */
GD.defMul = d => !d ? 1 : d > 0 ? 1 / (1 + GD.DEF_K * d) : Math.pow(1 + GD.DEF_K, -d);
/** 持續傷害(直接扣前進力、算真實傷害),每秒扣多少 */
GD.DOT = { heat: 3, weak: 2, weakShell: 1, flock: 8 };
/** 凍結階段與定身反擊:pre = 凍僵(不能動但能攻擊)秒數,0 = 沒有這一段(整段都是冰塊,和以前一樣);wetK = 濕+冷反應造成的凍結,凍僵段乘這個倍數(縮短);glued = 1 時網住的害蟲也能攻擊範圍內的目標 */
GD.FRZ = { pre: 0, wetK: .25, glued: 0 };
/** 塔被打壞時退回買價的幾成(和賣塔的 GD.SELL 分開調) */
GD.WRECK = .6;
/** 一方的三種力氣佔比 [物理, 魔法, 真實](A 是 { pAtk, mAtk, tAtk });都沒填 = 全物理 */
GD.shares = (A, magic) => {
  const p = A.pAtk || 0, m = A.mAtk || 0, t = A.tAtk || 0, n = p + m + t;
  return n > 0 ? [p / n, m / n, t / n] : magic ? [0, 1, 0] : [1, 0, 0];
};
GD.custom = A => !!(A && (A.pAtk || A.mAtk || A.tAtk));
/** 把傷害 dd 依攻擊方 A(pType、mType)和佔比 sh,對目標 T(pDef、mDef、pArmor、mArmor)算成實際扣的血 */
GD.hurt = (dd, sh, A, T) => {
  const pc = (GD.P_COUNTER[A.pType || 'impact'] || {})[T.pArmor || 'soft'], mc = (GD.M_COUNTER[A.mType || 'elemental'] || {})[T.mArmor || 'mortal'];
  return dd * (sh[0] * (pc == null ? 1 : pc) * GD.defMul(T.pDef) + sh[1] * (mc == null ? 1 : mc) * GD.defMul(T.mDef) + sh[2]);
};
/** 害蟲咬人的力氣(三種有填就加總,沒填 = atk) */
GD.patk = P => GD.custom(P) ? (P.pAtk || 0) + (P.mAtk || 0) + (P.tAtk || 0) : P.atk;
GD.lvCost = (D, L) => L <= D.cost.length ? D.cost[L - 1] : Math.round(D.cost[2] * [1.25, 1.5, 1.9, 2.3, 2.8, 3.4][L - 4]);
GD.maxLv = t => t.D.max || GD.MAXLV;

/**
 * 特化:升到第 3 級選 a 或 b(特化一),升到第 6 級選 a1/a2 或 b1/b2(特化二,跟著特化一分岔)。
 * 倍率:dm 傷害、rt 冷卻(小於 1 = 打得快)、rg 範圍、dur 狀態時間。覆蓋:aoe 範圍半徑(0 = 單一目標)、tg 一次打幾隻、chain 跳到旁邊幾隻、
 * pierce 穿過後面幾隻、push 推回去幾像素、zone [種類, 半徑, 秒] 在地上留下區域、aura 範圍裡別座塔的冷卻倍率、el2 再給一種狀態、air 打得到會飛的。
 * vs:對某種害蟲的傷害倍率(fly 會飛、shell 有殼、insect 昆蟲、plant 植物、frozen 凍住、wet 濕、sticky 黏住)。fx:特別效果(在 gdHit 和 GD.step 裡)。
 * @type {Object<string, Object<string, {n:string, d:string}>>}
 */
GD.SPEC = {
  water: {
    a: { n: '高壓水柱', d: '水壓變大,打得又遠又用力', dm: 1.5, rg: 1.2 },
    a1: { n: '消防水砲', d: '像消防車的水砲,把害蟲沖回去', dm: 1.3, push: 24 },
    a2: { n: '水刀', d: '細細的高壓水柱,一次穿過好幾隻', pierce: 3 },
    b: { n: '灑水器', d: '像澆花的灑水器,一次弄濕一大片', dm: .8, aoe: 55 },
    b1: { n: '濕濕的霧', d: '噴出細細的水霧,霧裡的害蟲一直濕濕的(好結冰、好導電)', aoe: 60, zone: ['mist', 55, 3] },
    b2: { n: '大水球', d: '丟出大水球,砸中的地方全部濕透', aoe: 75, dm: 1.5, rt: 1.3 }
  },
  cold: {
    a: { n: '急速冷凍', d: '冷得更快,凍住的時間更久', dur: 1.5 },
    a1: { n: '冰柱', d: '射出冰柱,打凍住的害蟲特別痛', vs: { frozen: 2.5 } },
    a2: { n: '液態氮', d: '超低溫,乾乾的害蟲也會凍住一下', fx: 'flash' },
    b: { n: '冷氣團', d: '吹出一大團冷空氣,一次冷到好幾隻', aoe: 55 },
    b1: { n: '霜地', d: '地上結霜,走過的害蟲變慢', zone: ['frost', 60, 4] },
    b2: { n: '冰雹', d: '下冰雹,砸到的害蟲都冷吱吱', aoe: 70, dm: 1.6 }
  },
  heat: {
    a: { n: '火焰噴射', d: '近距離噴出一片火焰', aoe: 40, rg: .85, dm: 1.3 },
    a1: { n: '大火球', d: '丟出大火球,範圍更大', aoe: 65, dm: 1.2 },
    a2: { n: '藍色火焰', d: '溫度更高的火焰會變成藍色', dm: 1.6, dur: 1.5 },
    b: { n: '暖暖烤爐', d: '慢慢烤,害蟲熱很久', dur: 2, dm: .8 },
    b1: { n: '炭火', d: '炭火的熱會傳給旁邊的害蟲', fx: 'spread' },
    b2: { n: '熱石步道', d: '把路上的石頭烤熱,走過去就熱', zone: ['hot', 55, 4] }
  },
  elec: {
    a: { n: '連鎖閃電', d: '閃電會跳到旁邊的害蟲', chain: 2 },
    a1: { n: '雷暴', d: '閃電一次連跳 4 隻', chain: 4 },
    a2: { n: '特斯拉線圈', d: '電得更久,害蟲麻更久', dur: 3 },
    b: { n: '電網', d: '放出電網,範圍裡的害蟲一起麻', aoe: 45, dm: .8 },
    b1: { n: '高壓電網', d: '電壓更高,打得更痛', aoe: 55, dm: 1.5 },
    b2: { n: '電弧', d: '電弧打得遠,濕的害蟲加倍', rg: 1.3, vs: { wet: 2 } }
  },
  wind: {
    a: { n: '旋風', d: '旋風把害蟲吹得更遠', push: 26, dm: 1.2 },
    a1: { n: '龍捲風', d: '龍捲風捲走一大片', aoe: 60, push: 30 },
    a2: { n: '迴旋風', d: '風一直轉,害蟲轉昏頭往回走', fx: 'spin' },
    b: { n: '大風扇', d: '吹得更遠,會飛的害蟲最怕', rg: 1.3, vs: { fly: 2 } },
    b1: { n: '風力發電', d: '風車轉動發電,旁邊的塔打得更快', aura: .8 },
    b2: { n: '強風', d: '強風讓會飛的害蟲飛不過來', push: 24, vs: { fly: 3 } }
  },
  natural: {
    a: { n: '瓢蟲隊', d: '一次派兩隻瓢蟲出動', tg: 2 },
    a1: { n: '瓢蟲大軍', d: '瓢蟲大軍,一次對付 4 隻', tg: 4, dm: .9 },
    a2: { n: '草蛉', d: '草蛉的幼蟲很會吃小蟲', vs: { insect: 1.6 } },
    b: { n: '寄生蜂', d: '寄生蜂讓害蟲慢慢沒力氣', el2: 'weak' },
    b1: { n: '寄生蜂大隊', d: '更多寄生蜂,害蟲沒力氣更久', dur: 2, dm: 1.2 },
    b2: { n: '鳥類朋友', d: '請鳥來吃蟲,一次吃一片', aoe: 50, vs: { insect: 1.5 } }
  },
  sticky: {
    a: { n: '蜘蛛網', d: '大片蜘蛛網,黏得更久', dur: 2, dm: 1.3, aoe: 0 },
    a1: { n: '大蜘蛛', d: '蜘蛛出來把黏住的害蟲包起來', vs: { sticky: 2 }, dm: 1.4 },
    a2: { n: '黏蟲紙', d: '把害蟲整隻黏住,動不了一下', fx: 'stop' },
    b: { n: '黏液', d: '地上留一灘黏液', zone: ['glue', 50, 4] },
    b1: { n: '黏液池', d: '黏液池更大、更久', zone: ['glue', 70, 6] },
    b2: { n: '黏膠帶', d: '掛起來的黏膠帶,會飛的蟲也黏得住', air: true, vs: { fly: 2 } }
  },
  light: {
    a: { n: '探照燈', d: '光照得更遠', rg: 1.4 },
    a1: { n: '強光', d: '太亮了,害蟲看不清楚往回走', fx: 'blind' },
    a2: { n: '放大鏡聚光', d: '用放大鏡把陽光聚在一起,會變熱', el2: 'heat', dm: 1.3 },
    b: { n: '彩色燈', d: '一次吸引一大片', aoe: 50 },
    b1: { n: '黃色燈', d: '很多昆蟲喜歡黃色', vs: { insect: 1.5 }, dur: 1.5 },
    b2: { n: '紫外線燈', d: '很多昆蟲看得到紫外線,被吸得更久', dur: 2 }
  },
  dark: {
    a: { n: '黑霧', d: '一片黑霧,一次讓好幾隻迷路', aoe: 45 },
    a1: { n: '夜幕', d: '整片變暗,迷路更久', aoe: 60, dur: 1.5 },
    a2: { n: '影子嚇一跳', d: '影子突然出現,嚇得害蟲沒力氣', dm: 2 },
    b: { n: '遮陽網', d: '遮住陽光,壞植物長不好', vs: { plant: 2.5 }, dur: 1.5 },
    b1: { n: '黑布', d: '大片黑布蓋住雜草', vs: { plant: 3 }, aoe: 50 },
    b2: { n: '深夜', d: '迷路得更久', dur: 2 }
  },
  poison: {
    a: { n: '濃霧', d: '毒霧更大、更久', zone: ['poison', 65, 4], dm: 1.3 },
    a1: { n: '毒雲', d: '毒霧變成一大片雲', zone: ['poison', 80, 5] },
    a2: { n: '沾毒', d: '中毒的害蟲身上帶著毒霧走,旁邊的害蟲也被毒到', fx: 'carry' },
    b: { n: '毒刺', d: '射出毒刺只打一隻,不會傷到益蟲', aoe: 0, dm: 2.2, fx: 'safe' },
    b1: { n: '雙毒刺', d: '一次射兩根毒刺', tg: 2 },
    b2: { n: '除草毒刺', d: '專門對付會蔓延的壞植物', vs: { plant: 3 } }
  },
  music: {
    a: { n: '鼓號樂隊', d: '範圍裡的英雄攻擊也變快', fx: 'band' },
    a1: { n: '副歌', d: '每 10 秒唱到副歌:範圍裡的塔 2 秒內攻擊快一倍', fx: 'chorus', k: '副歌是一首歌裡會重複好幾次、最好記的那一段,很多歌的歌名就在副歌裡。' },
    a2: { n: '螢光棒應援', d: '範圍裡的英雄被咬,少掉的力氣少 30%', fx: 'glow', k: '螢光棒裡有一根小玻璃管,折一下玻璃管就破了,兩種液體混在一起發生化學反應,就會發光,不用電池。' },
    b: { n: '安可', d: '跳完再多跳一小段', fx: 'encore' },
    b1: { n: '圓舞曲', d: '害蟲轉圈圈,跳完往回走一小段', fx: 'waltz' },
    b2: { n: '大合唱', d: '範圍變大,把害蟲拉到中間', fx: 'choir', rg: 1.3 }
  },
  sleep: {
    a: { n: '催眠霧', d: '一次讓一片害蟲睡著,時間短一點', aoe: 50, dur: .6 },
    a1: { n: '夢遊亂撞', d: '睡著的害蟲一邊睡一邊亂撞,撞到旁邊的害蟲讓牠受傷', fx: 'bump' },
    a2: { n: '打呵欠', d: '旁邊的害蟲看了也想睡', fx: 'yawn' },
    b: { n: '嚇一跳', d: '被叫醒那一下,傷害加倍', fx: 'startle' },
    b1: { n: '深眠', d: '第一次睡的時間加倍', fx: 'deep' },
    b2: { n: '大驚嚇', d: '被叫醒時,旁邊的害蟲一起被推回去', fx: 'scare' }
  },
  grav: {      // 黑洞線(a):把害蟲拉到中間;傳送線(b):把走最遠的傳回後面(遊戲設定)
    a: { n: '小黑洞', d: '重力區把害蟲往中間拉', zone: ['hole', 50, 3] },
    a1: { n: '黑洞', d: '更大、拉得更用力,中間的害蟲慢慢沒力氣', zone: ['bhole', 70, 4],
      k: '黑洞的重力大到連光都跑不出來,所以看不見。科學家是看黑洞旁邊的星星和氣體怎麼動,才知道它在那裡。' },
    a2: { n: '重力壓縮', d: '被拉到中間的害蟲被壓住,停 1 秒', zone: ['crush', 55, 3] },
    b: { n: '傳送門', d: '每 4 秒把走最遠的一隻害蟲傳回後面', tp: [1, 80],
      k: '遊戲設定:傳送門是科幻故事裡的想像,真的傳送門還沒有人做得出來。' },
    b1: { n: '傳送通道', d: '一次傳兩隻,傳得更遠', tp: [2, 120] },
    b2: { n: '迷路通道', d: '傳過去的害蟲頭昏昏,往回走一下', tp: [1, 100], fx: 'maze' }
  },
  /* 稻草人演化:第 3 級三選一(火光線 f、驅避線 r、捕捉線 c),第 6 級各二選一,第 9 級變成現代工具(GD.EVO9;有的路線會合併)。
     place:在路上放東西 ['cage', 力氣, 一次關幾隻, 幾秒送走, 抓多遠] 或 ['net', 力氣, 'shock' 會電];power:要電(旁邊有閃電塔或發電機)。
     第 9 級的節點只算它自己(演化成新工具),不疊前面的特化。k:第一次演化成這種工具時知識卡的句子。 */
  oil: {
    a: { n: '好燒的油', d: '燃燒更痛、燒得更久', fx: 'hotoil' },
    a1: { n: '火線', d: '油區連成一條:點著一隻,這座油塔潑過油的害蟲全部一起燒', fx: 'fuse' },
    a2: { n: '慢燃', d: '燒得小一點但燒很久,燒完地上留一片熱地', fx: 'slowburn' },
    b: { n: '浮油', d: '油碰到水會浮起來散開:油區裡的害蟲被水打到,油區變大', fx: 'float', k: '油比水輕,所以油會浮在水面上;船漏油的時候,油會在海面上散成一大片。' },
    b1: { n: '油水分離', d: '沾油的害蟲被水打到,油散開變成一大片油區', fx: 'split' },
    b2: { n: '潤滑油', d: '範圍裡的塔攻擊變快 20%', buff: { am: .2 }, k: '機器裡的零件一直互相摩擦,會變熱、磨壞。加潤滑油可以在零件中間形成一層油膜,讓它們轉得更順,也比較不會壞。' }
  },
  habitat: {
    a: { n: '蜜源植物', d: '開花餵飽寄生蜂、草蛉的成蟲,範圍變大', rg: 1.3, k: '很多寄生蜂長大以後要吃花蜜才有力氣,所以在田邊種容易吸到花蜜的花,可以幫助寄生蜂。' },
    a1: { n: '多種花', d: '範圍裡的天敵塔攻擊再 +20%', buff: { am: .15, dm: .2, to: 'natural' } },
    a2: { n: '花蜜補給', d: '範圍裡的英雄每秒回 2 力氣', fx: 'nectar' },
    b: { n: '昆蟲旅館', d: '小天敵養得更快(每 14 秒一隻)', fx: 'hotel', k: '昆蟲旅館是用空心的竹子、蘆葦或鑽了洞的木頭做成的,給獨居的蜂住進去產卵。' },
    b1: { n: '寄生蜂卵片', d: '在旁邊的路上放卵片:走過的害蟲沒力氣', fx: 'egg', k: '台灣大約四十年前就開始用赤眼卵寄生蜂對付玉米螟:把裝著蜂卵的卵片釘在玉米葉背面,小蜂出來後去找害蟲的卵產卵,害蟲的卵就孵不出來。現在也會用無人機投放「蜂球」。' },
    b2: { n: '鳥巢箱', d: '每 15 秒鳥飛來啄一片昆蟲;範圍裡有「鳥類朋友」天敵塔,一次啄 2 下', fx: 'bird', k: '在果園掛巢箱,讓吃蟲的鳥來住。荷蘭的研究發現,有大山雀在果園裡養小鳥的地方,蘋果被毛毛蟲咬的情形少了一半。' }
  },
  blues: {
    a: { n: '慢板', d: '害蟲走得更慢(×0.45)', fx: 'adagio', k: '樂譜上常用義大利文寫速度:Adagio(慢板)是慢慢的,Allegro(快板)是快快的。' },
    a1: { n: '深情獨奏', d: '只對走最前面的一隻:慢到幾乎停住(×0.15),被打 ×1.3', fx: 'solo' },
    a2: { n: '越聽越憂鬱', d: '待越久越慢:每 2 秒多一層,最多 4 層', fx: 'blue' },
    b: { n: '休息時間', d: '範圍裡的英雄回力氣更快(每秒 4)', fx: 'rest' },
    b1: { n: '爵士即興', d: '每 6 秒挑一座範圍裡的塔,牠的下一下攻擊 ×3', fx: 'jazz', k: '爵士樂一百多年前在美國紐奧良出現,融合了藍調等音樂;樂手常常當場「即興」演奏,每次聽都不太一樣。' },
    b2: { n: '延長音', d: '範圍裡的塔給的狀態再 +50%', fx: 'hold' }
  },
  rock: {
    a: { n: '音箱加大', d: '範圍變大、震退更遠', rg: 1.25, fx: 'amp', k: '電吉他的琴身是實心的,不插電時聲音很小;拾音器把琴弦的振動變成電的訊號,送到音箱放大,才會很大聲。' },
    a1: { n: '重低音', d: '每 4 秒一次震波:範圍裡全部再受一次重一點的傷(不會麻)', fx: 'bass' },
    a2: { n: '吉他獨奏', d: '只打走最前面的一隻,攻擊 ×2.5', pulse: 0, dm: 2.5 },
    b: { n: '熱血', d: '範圍裡的塔攻擊力再 +25%', fx: 'fire' },
    b1: { n: '搖滾樂團', d: '範圍裡每多一座塔,加成再 +5%(最多 +25%)', fx: 'crew' },
    b2: { n: '耳塞', d: '不會吵醒睡著的害蟲(也不會打牠)', fx: 'plug' }
  },
  monitor: {
    a: { n: '看得更遠', d: '範圍變大', rg: 1.3 },
    a1: { n: '弱點分析', d: '標記的害蟲,本來就特別有效的打法再 ×1.2', fx: 'weakpt' },
    a2: { n: '熱點', d: '範圍裡標記到 3 隻以上時,範圍裡的稻草人攻擊 +30%', fx: 'hotspot' },
    b: { n: '標記更久', d: '標記 7 秒', fx: 'longmk' },
    b1: { n: '數蟲', d: '每標記 10 隻害蟲,下一座塔便宜 10%', fx: 'count', k: '田那麼大,不可能每一隻蟲都數。農夫會在田裡不同的地方挑幾棵作物來數,用來估計整片田大約有多少蟲,這叫做「抽樣」。' },
    b2: { n: '共享資料', d: '英雄打標記的害蟲也多 20%', fx: 'share' }
  },
  scare: {
    f: { n: '火把誘蟲', d: '晚上點火把,害蟲被火光吸過來,也被烤得很熱', pulse: 0, el: 'heat', el2: 'light', aoe: 35, dm: 1.8,
      k: '一千三百年前的唐朝鬧蝗災,宰相姚崇知道蝗蟲會往火光飛,就叫大家晚上在田邊生火,火旁邊挖坑,把飛來的蝗蟲燒掉、埋起來。' },
    r: { n: '驅避', d: '燒艾草冒出煙,煙裡的害蟲聞到會一陣一陣往後退', zone: ['smoke', 60, 3], dm: 1.2,
      k: '艾草有特別的香味,裡面的揮發油會讓蚊蟲不想靠近。所以端午節的時候,很多人家會在門口掛艾草和菖蒲。' },
    c: { n: '竹編籠', d: '在路上放竹籠,走進去的害蟲被關住,過幾秒就送走', place: ['cage', 30, 1, 6, 22],
      k: '用竹子編的籠子又輕又透氣,以前的人常用竹籠捉魚蝦、裝雞鴨。籠子捉到的動物還活著。' },
    f1: { n: '油燈水盆', d: '油燈下面放一盆水,被光吸過來的蟲掉進水裡', el: 'light', el2: 'water', aoe: 50, dm: 1.3, dur: 1.5, vs: { insect: 1.4 },
      k: '以前日本的稻田裡有「誘蛾燈」:晚上點燈,燈下放一盆加了油的水,被燈光吸引的蛾撞到燈掉進水裡,就飛不起來了。從一百多年前一直用到大約八十年前。' },
    f2: { n: '黃色黏板', d: '黃色的黏板,把喜歡黃色的小蟲黏住,會飛的也跑不掉', el: 'sticky', air: true, aoe: 40, dur: 1.5, vs: { insect: 1.6, fly: 1.5 },
      k: '蚜蟲、粉蝨這些小蟲喜歡黃色。農夫在田裡掛黃色黏板,小蟲飛過來就被黏住,可以少用一些農藥。' },
    r1: { n: '蚊香', d: '點蚊香,一大片的害蟲聞到會一陣一陣往後退', rg: 1.5, zone: ['smoke', 80, 4], vs: { fly: 2 },
      k: '漩渦形的蚊香是日本人上山英一郎做出來的。一開始的蚊香是直直一根,四十分鐘就燒完;他的太太看到蛇盤成一圈,想到把蚊香捲成漩渦,就能燒得更久。' },
    r2: { n: '防蟲網', d: '在路上放網子擋住害蟲;網子被咬壞了,可以花除害獎勵修', place: ['net', 120],
      k: '在菜園外面圍上細細的網子,蟲就飛不進去,這是不用農藥的防治方法。不過太小的蟲還是可能從網眼鑽進去,所以農夫還會搭配黃色黏板。' },
    c1: { n: '彈簧捕捉籠', d: '彈簧籠子關得很快,害蟲一下子就被送走', place: ['cage', 45, 1, 3, 22],
      k: '彈簧捕捉籠裡有一個機關:動物踩到踏板,彈簧就把門「啪」一聲關上。動物不會受傷,再交給專業的人處理。' },
    c2: { n: '誘餌籠', d: '籠子裡放誘餌,把附近的害蟲引進來,一次關兩隻', place: ['cage', 45, 2, 5, 45],
      k: '誘餌籠會在籠子最裡面放動物愛吃的食物。動物為了吃東西走進去,就會碰到機關被關住。' },
    lamp: { n: '誘蟲燈', d: '要電。燈光把蟲吸過來,再用電網電一下', power: 1, pulse: 0, el: 'elec', el2: 'light', aoe: 60, dm: 2.2,
      k: '現在的誘蟲燈用很多昆蟲看得到的紫外線把蟲引過來,再用電網或黏板抓住。農夫也會看燈下抓到哪些蟲,知道田裡現在有什麼害蟲。' },
    laser: { n: '驅鳥雷射', d: '要電。綠色雷射光掃過去,會飛的害蟲嚇得往回飛', power: 1, pulse: 0, el: 'light', fx: 'blind', rg: 1.8, vs: { fly: 3 }, dm: 2,
      k: '台灣的花蓮農業改良場做過綠光雷射驅鳥器:鳥看到掃過來的綠光會害怕飛走,而且不容易習慣。雷射會傷眼睛,所以光一定要往下照,不能照人。' },
    phero: { n: '費洛蒙誘捕器', d: '用昆蟲的氣味把昆蟲引過來,對昆蟲特別有效', pulse: 0, el: 'phero', aoe: 70, dm: 2, vs: { insect: 2 },
      k: '費洛蒙是昆蟲用來傳訊息的氣味。在誘捕器裡放雌蛾的性費洛蒙,雄蛾就會循著氣味飛進來被抓住,而且只抓那一種蟲,不會抓到益蟲。' },
    spray: { n: '防蚊液噴霧', d: '噴防蚊液,昆蟲聞到就往後退', push: 30, rg: 1.2, dm: 2.2, rt: .8, vs: { insect: 1.5 },
      k: '常見的防蚊液成分「敵避」,是美國陸軍在 1946 年開發的,1957 年才開放給一般人用。它不是毒死蚊子,而是讓蚊子聞不太到人身上的味道。' },
    drone: { n: '植保無人機', d: '要電。無人機從空中噴灑,一次照顧好幾隻,會飛的也打得到', power: 1, pulse: 0, el: 'water', el2: 'weak', air: true, rg: 2, tg: 3, dm: 1.8,
      k: '植保無人機從田的上空噴藥,和人背著噴藥桶比起來,省水又省一半的人力。操作的人要有民航局和農業部的兩張證照才能飛。' },
    house: { n: '溫室網室', d: '把網子換成整間網室,很耐咬,很難被打壞', place: ['net', 320], dm: 1.6,
      k: '網室是用細網子蓋成的房子,把作物整個罩在裡面。蟲進不去,颱風和大雨也比較打不壞作物,可以少噴很多農藥。' },
    fence: { n: '電圍籬', d: '要電。害蟲咬網子會被電一下', power: 1, place: ['net', 200, 'shock'], dm: 1.6,
      k: '電圍籬的電壓很高但電流很小,一碰就麻麻痛痛的,動物嚇一跳就不敢再來,但不會受傷。台灣的農夫用它保護農田,不讓山豬和獼猴進來吃作物。一定要用合格的機器,自己接家裡的電非常危險!' },
    smart: { n: '智慧誘捕器', d: '會拍照、自己數蟲的籠子,一次關三隻,送走得最快', place: ['cage', 80, 3, 2, 40], dm: 1.6,
      k: '台灣大學和防檢署做了智慧誘捕系統:誘捕器會定時拍照,把照片傳到雲端,電腦自動認出抓到幾隻果實蠅,提早通知農夫防治。' }
  }
};
/** 稻草人第 9 級:第 6 級的樣子 → 可以演化成哪兩種(有的路線會合併成同一種) */
GD.EVO9 = { f1: ['lamp', 'laser'], f2: ['phero', 'lamp'], r1: ['spray', 'drone'], r2: ['house', 'fence'], c1: ['smart', 'phero'], c2: ['smart', 'drone'] };
/** 特化節點目標等級（未填則依舊版命名推斷：1字=3級、2字=6級、其餘=9級） */
GD.specTierLv = (k, id) => {
  const N = (GD.SPEC[k] || {})[id];
  if (N && N.lv != null) return N.lv;
  if (/^[a-z]$/.test(id)) return 3;
  if (/^[a-z]\d+$/.test(id)) return 6;
  return 9;
};
/** 特化節點的前置來源節點陣列（支援多前置匯流；未填則相容舊版命名與 GD.EVO9） */
GD.specReqs = (k, id) => {
  const N = (GD.SPEC[k] || {})[id];
  if (N && Array.isArray(N.req)) return N.req;
  if (k === 'scare' && GD.EVO9) {
    const evo = Object.entries(GD.EVO9).filter(([, arr]) => arr.includes(id)).map(([p]) => p);
    if (evo.length) return evo;
  }
  const m = /^([a-z])\d+$/.exec(id);
  return m ? [m[1]] : [];
};
/** 塔現在的數值(蓋好、升級後重算一次,存在 t.stat) */
GD.tstat = (t, W) => {
  const D = t.D, sp = GD.SPEC[t.k] || {};
  const path = (t.specPath && t.specPath.length) ? t.specPath : (t.p3 ? [t.p3] : [t.p1, t.p2].filter(Boolean));
  const lastNode = path.length ? sp[path[path.length - 1]] : null;
  const nodes = (t.p3 || (lastNode && lastNode.replace)) ? [lastNode].filter(Boolean) : path.map(id => sp[id]).filter(Boolean);      // 第 9 級演化或 replace 節點:只算最後那一個節點
  const Q = { rng: D.rng * (1 + (Math.min(t.lv, 6) - 1) * .08), rate: D.rate || 1, dmg: D.dmg ? GD.lvDmg(D, t.lv) : 0, aoe: D.aoe || 0, el: D.el, air: D.air !== false, push: D.push || 0, pulse: D.pulse || 0, dur: 1, tg: 1, chain: 0, pierce: 0, zone: D.zone || null, tp: null, aura: 0, el2: null, place: null, power: 0, buff: D.buff || null, vs: Object.assign({}, D.vs), fx: new Set(), pType: D.pType, mType: D.mType, els: D.els, minRng: D.minRng || 0 };
  if (GD.custom(D)) { const a = [D.pAtk, D.mAtk, D.tAtk].map(A => GD.lvArr(A, t.lv)); Q.dmg = a[0] + a[1] + a[2]; Q.sh = GD.shares({ pAtk: a[0], mAtk: a[1], tAtk: a[2] }); } else Q.sh = GD.shares({}, D.sc === 'magic');
  nodes.forEach(N => {
    if (N.dm) Q.dmg *= N.dm; if (N.rt) Q.rate *= N.rt; if (N.rg) Q.rng *= N.rg; if (N.dur) Q.dur *= N.dur;
    ['aoe', 'tg', 'chain', 'pierce', 'push', 'zone', 'aura', 'el2', 'air', 'pulse', 'el', 'place', 'power', 'tp', 'buff'].forEach(k => { if (N[k] !== undefined) Q[k] = N[k]; });
    Object.entries(N.vs || {}).forEach(([k, v]) => { Q.vs[k] = (Q.vs[k] || 1) * v; });
    if (N.fx) Q.fx.add(N.fx);
  });
  const tk = W && W.tk;      // 科技樹(和出門冒險的夥伴):照塔的流派加成
  if (tk) {
    const f = k => 1 + (tk[k + '.' + D.sc] || 0) + (tk[k + '.all'] || 0);
    Q.dmg *= f('dmg'); Q.rng *= f('rng'); Q.rate /= f('rate'); Q.dur *= f('dur');
    if (Q.place) { Q.place = Q.place.slice(); Q.place[1] = Math.round(Q.place[1] * (1 + (tk.objhp || 0))); if (Q.place[0] === 'cage') Q.place[3] *= 1 - (tk.capT || 0); }
    ['tg', 'chain', 'pierce'].forEach(k => { Q[k] += tk[k + '.' + t.k] || 0; });      // 科技樹改攻擊方式:加在特化之後
    if (tk['aoe.' + t.k]) Q.aoe = Math.max(Q.aoe, tk['aoe.' + t.k]);
  }
  return Q;
};
GD.node = t => { const p = (t.specPath && t.specPath.length) ? t.specPath[t.specPath.length - 1] : (t.p3 || t.p2 || t.p1); return p ? GD.SPEC[t.k][p] : null; };
GD.tname = t => (GD.node(t) || t.D).n;
/** 下一次升級要不要選特化:支援傳統二選一與多前置匯流 DAG(req/lv) */
GD.picks = t => {
  if (t.lv >= GD.maxLv(t)) return null;
  const sp = GD.SPEC[t.k]; if (!sp) return null;
  const hasDag = Object.values(sp).some(N => N && (N.req !== undefined || N.lv !== undefined));
  if (!hasDag) {
    return t.lv === 2 ? (t.k === 'scare' ? ['f', 'r', 'c'] : ['a', 'b']) : t.lv === 5 ? [t.p1 + '1', t.p1 + '2'] : t.lv === 8 ? GD.EVO9[t.p2] || null : null;
  }
  const nextLv = t.lv + 1, path = (t.specPath && t.specPath.length) ? t.specPath : [t.p1, t.p2, t.p3].filter(Boolean);
  const cands = Object.keys(sp).filter(id => {
    const N = sp[id]; if (!N || GD.specTierLv(t.k, id) !== nextLv) return false;
    const reqs = GD.specReqs(t.k, id);
    if (!reqs.length) return path.length === 0 || nextLv === 3;
    return N.reqMode === 'all' ? reqs.every(r => path.includes(r)) : reqs.some(r => path.includes(r));
  });
  return cands.length ? cands : null;
};
/** 要電的塔有沒有電:旁邊 170 像素內有閃電塔,或在發電機的範圍裡 */
GD.powered = (W, t) => W.towers.some(o => o !== t && ((o.k === 'elec' && Math.hypot(o.x - t.x, o.y - t.y) <= 170) || (o.k === 'gen' && Math.hypot(o.x - t.x, o.y - t.y) <= o.D.rng)));
/** 這個特化現在能不能選(要電的要先有電) */
GD.canPick = (W, t, pk) => !GD.SPEC[t.k][pk].power || GD.powered(W, t);

/** 反應:n 名稱、em 圖示、d 遊戲裡的效果、k 第一次發生時知識卡的句子(守護家園知識句清單.md 查證過;遊戲設定的不算知識,k 寫「遊戲設定」) */
GD.REACT = {
  freeze: { n: '結冰', em: '🧊', d: '濕濕的害蟲碰到冷,結成冰,動不了;凍住的時候被打更痛', k: '水在攝氏 0 度會結成冰。很冷的地方,濕濕的東西會凍得硬邦邦。' },
  melt: { n: '融化', em: '💦', d: '熱把冰融化了,害蟲又能動了', k: '冰要吸收熱才會融化成水。熱碰到冰,先拿去融冰,所以就沒那麼燙了。' },
  conduct: { n: '導電', em: '⚡', d: '濕濕的身體會導電,電流傳到旁邊濕濕的害蟲', k: '很純的水幾乎不導電,但雨水和身上的水溶了鹽和礦物質,就會導電。所以手濕濕的時候不能碰插頭!' },
  steam: { n: '蒸氣霧', em: '🌫️', d: '水碰到熱變成水蒸氣,霧裡的害蟲走得很慢,旁邊的害蟲也被燙到', k: '水加熱會變成看不見的水蒸氣。我們看到的白霧,其實是水蒸氣遇冷又變回來的小水滴。' },
  hotwind: { n: '熱風', em: '♨️', d: '風把熱吹開,旁邊的害蟲也熱起來', k: '風會把熱帶到別的地方。吹風機就是用風把電熱絲的熱吹出來。' },
  scatter: { n: '吹散', em: '🍃', d: '風把霧吹散了,範圍變大,但很快就不見', k: '風會把霧和氣味吹散、變淡,所以颳風的時候,霧很快就不見了。' },
  zapper: { n: '捕蚊燈', em: '🔦', d: '被光吸過來的蟲,再電一下:這就是捕蚊燈', k: '捕蚊燈用紫外線把昆蟲吸過來,再用通電的鐵網電牠們。不過研究發現,被電到的大多不是蚊子:蚊子主要是聞著二氧化碳找人。' },
  glue: { n: '膠變軟', em: '🫠', d: '黏膠遇熱變軟,黏不住了', k: '很多黏膠遇熱會變軟。熱熔膠就是加熱融化,冷了才變硬黏住東西。' },
  tired: { n: '跳累了', em: '🥱', d: '跳完舞累了,一睡就睡更久', k: '遊戲設定:跳完舞的害蟲累了,睡得更久。' },
  cancel: { n: '抵消', em: '🌗', d: '光照進暗處,光和暗抵消了', k: '遊戲設定:燈光照亮了暗影,害蟲就不會迷路了。' },
  expand: { n: '熱脹冷縮', em: '🥜', d: '冷的害蟲被熱到、熱的害蟲被冷到,殼一脹一縮裂開,3 秒內被打 ×1.3(科技樹「熱脹冷縮」)', k: '大部分的東西熱了會變大一點、冷了會縮小一點,這叫做熱脹冷縮。所以以前的鐵軌接頭要留一點縫,夏天鐵軌變長才不會擠彎。' },
  burn: { n: '燃燒', em: '🔥', d: '沾油的害蟲碰到火燒起來:這一下很痛,還會燒一陣子,也燒到旁邊的害蟲', k: '東西要燒起來,需要三樣東西:可以燒的東西、空氣裡的氧氣、夠高的溫度。少了一樣,火就會熄滅。' },
  oilfire: { n: '油火噴濺', em: '💥', d: '燒著的油被水潑到,火沒有熄,熱油往旁邊噴:對害蟲沒用,還會燙到旁邊的英雄和天敵', k: '油鍋起火千萬不能潑水!水會沉到熱油下面,一下子變成水蒸氣,把著火的油噴得到處都是。要關火、用鍋蓋蓋上,並且大聲叫大人。' },
  solid: { n: '油凝固', em: '🧈', d: '沾油的害蟲被冷到,油變硬了:路上的油不再讓害蟲變快', k: '豬油在冷的地方會變成白白硬硬的固體,加熱又會變回透明的液體。' },
  harm: { n: '誤傷天敵', em: '⚠️', d: '毒霧也會傷害益蟲,天敵塔暫停了', k: '化學農藥用太多,會讓瓢蟲、寄生蜂這些吃害蟲的益蟲變少,害蟲也可能產生抗藥性,反而更難控制。' }
};

/**
 * 流派:整關都有效的特色。starts 起手塔(出發時至少要帶一種);heroes 最多帶幾位英雄;pol 不佔塔位、一定可以蓋的政策建築。
 * mod(合進 W.mod):rx 反應效果倍率、rxGold 每種反應第一次發生多給的除害獎勵、gold 捉到害蟲的獎勵倍率、natural 天敵打怕牠的害蟲的倍率、
 *   ctrl 控制時間倍率、cost 蓋塔價錢倍率、xp 英雄經驗倍率、ult 大絕招充能倍率
 * @type {Object<string, {n:string, sub:string, em:string, starts:string[], heroes:number, pol?:string[], mod:object, d:string}>}
 */
GD.SCHOOLS = {
  phys: { n: '理化派', sub: '反應實驗室', em: '🔬', starts: ['water', 'cold', 'heat', 'elec', 'wind'], heroes: 3, mod: { rx: 1.5, rxGold: 15 }, d: '反應的效果多一半;每一種反應第一次發生,多拿 🏅15。' },
  eco: { n: '生態派', sub: '自然平衡', em: '🌿', starts: ['natural', 'sticky', 'light'], heroes: 3, mod: { gold: 1.25, natural: 3 }, d: '捉到害蟲多拿四分之一的除害獎勵;天敵塔打怕牠的害蟲是 3 倍(別派 2 倍)。' },
  magic: { n: '奇幻派', sub: '英雄同行', em: '✨', starts: ['dark', 'poison', 'music', 'sleep', 'grav'], heroes: 5, mod: { ctrl: 1.3, cost: 1.15, xp: 1.5, ult: 1.3 }, d: '最多帶 5 位英雄,英雄經驗多一半、大絕招充得快;跳舞、睡著這些時間長一點;不過蓋塔貴一點。' },
  ctl: { n: '防治派', sub: '除蟲演化史', em: '👒', starts: ['scare'], heroes: 3, pol: ['gen', 'quar'], mod: {}, d: '稻草人可以一路演化到第 9 級,還能蓋發電機、檢疫站(不佔塔位);不過第 1、2 級比較弱。' }
};

/**
 * 英雄。mag 魔法(cd 冷卻秒數;aim = 要點地圖選地方)、ult 大絕招(能量 100 才能放)。fly 會飛:不擋路,害蟲不會停下來打牠。vs 對某種害蟲的倍率。
 * 朋友英雄(friend)要在出門冒險交到那位朋友才能帶。
 * @typedef {{n:string, hp:number, rng:number, rate:number, dmg:number, el:string|null, fly?:number, friend?:number, vs?:object, mag:{n:string, cd:number, d:string, aim?:number}, ult:{n:string, d:string, aim?:number}}} HeroDef
 * @type {Object<string, HeroDef>}
 */
GD.HEROES = {
  eelA: { n: '橘白條紋鰻', hp: 100, rng: 70, rate: .8, dmg: 10, el: 'elec',
    mag: { n: '雷魔法', cd: 20, aim: 1, d: '在點的地方落雷,附近的害蟲麻 2 秒' }, ult: { n: '整片花園', aim: 1, d: '路上冒出一整群花園鰻,擋住地面的害蟲 8 秒' } },
  eelB: { n: '白底黑斑鰻', hp: 120, rng: 80, rate: .9, dmg: 7, el: 'sticky',
    mag: { n: '醫療魔法', cd: 18, d: '附近一大圈(地圖上的藍色虛線圈)裡的英雄都回力氣,家也回 0.2 顆心' }, ult: { n: '沙洞避難', aim: 1, d: '英雄全部縮進沙裡,力氣回滿,再從點的地方冒出來' } },
  mochi: { n: '麻糬', friend: 1, fly: 1, hp: 70, rng: 90, rate: .6, dmg: 6, el: null, vs: { insect: 2 },
    mag: { n: '成群', cd: 22, d: '叫一群麻雀來,幾秒內一直啄附近的昆蟲' }, ult: { n: '沙浴', d: '在沙地上洗沙浴:英雄都回力氣,附近的害蟲被沙子嚇一跳' } },
  biscuit: { n: '餅乾', friend: 1, hp: 140, rng: 60, rate: 1, dmg: 8, el: 'water',
    mag: { n: '再生', cd: 20, d: '5 秒內慢慢把自己的力氣回滿' }, ult: { n: '水中守護', d: '旁邊的英雄 10 秒內一直回力氣' } },
  dot: { n: '點點', friend: 1, hp: 110, rng: 60, rate: .9, dmg: 9, el: null, vs: { shell: 2 },
    mag: { n: '揮螯威嚇', cd: 16, d: '揮大螯,把旁邊的害蟲都引過來打自己' }, ult: { n: '划槳衝刺', d: '用船槳一樣的腳往前衝,把附近的害蟲推回去' } }
};
/** 英雄等級:經驗到 GD.HXP[n] 就升到 n+1 級,最高 10 級 */
GD.HXP = [0, 60, 140, 240, 360, 500, 660, 840, 1040, 1260];
GD.heroLv = xp => { let l = 1; while (l < 10 && xp >= GD.HXP[l]) l++; return l; };
/**
 * 天賦:第 3、6、9 級各二選一(GD.TAL[英雄][第幾層][0|1]);第 10 級覺醒二選一(GD.AWAKE),給一個進化的大絕招和一個超強天賦。
 * 倍率:hp 力氣上限、dmg 攻擊、rng 範圍、rate 攻擊間隔(小於 1 = 快)、dur 狀態時間、spd 走路、heal 醫療量、big 魔法和大絕招的範圍或時間、
 * rest 休息時間、mcd 魔法冷卻、ult 大絕招充能;加:chain 攻擊跳到旁邊幾隻、reg 每秒回力氣;vs 對某種害蟲;fx 特別效果(GD.magic、GD.ult 裡)
 */
GD.TAL = {
  eelA: [[{ n: '鑽沙', d: '累了就鑽進沙裡,休息時間少一半', rest: .5 }, { n: '數學計算', d: '算準時機,魔法冷卻快四分之一', mcd: .75 }],
    [{ n: '洋流', d: '順著洋流游,走路快三成', spd: 1.3 }, { n: '電力加強', d: '小電擊的力氣多三成', dmg: 1.3 }],
    [{ n: '連續電擊', d: '電擊會跳到旁邊的一隻害蟲', chain: 1 }, { n: '充飽電', d: '大絕招充得快四分之一', ult: 1.25 }]],
  eelB: [[{ n: '觀察細節', d: '看得仔細,攻擊範圍大兩成', rng: 1.2 }, { n: '黏液沙牆', d: '黏液球讓害蟲黏得更久', dur: 1.5 }],
    [{ n: '拍照研究', d: '把害蟲拍下來研究,打牠多兩成力氣', dmg: 1.2 }, { n: '溫柔照顧', d: '醫療魔法多回一半力氣', heal: 1.5 }],
    [{ n: '快快長大', d: '力氣上限多三成', hp: 1.3 }, { n: '好朋友', d: '大絕招充得快四分之一', ult: 1.25 }]],
  mochi: [[{ n: '眼尖', d: '看得到更遠的蟲,範圍大四分之一', rng: 1.25 }, { n: '快速啄', d: '啄得更快', rate: .8 }],
    [{ n: '成群結隊', d: '成群的範圍和時間多六成', big: 1.6 }, { n: '輕巧', d: '休息時間少一半', rest: .5 }],
    [{ n: '抓蟲高手', d: '對昆蟲的力氣再多一半', vs: { insect: 1.5 } }, { n: '好朋友', d: '大絕招充得快四分之一', ult: 1.25 }]],
  biscuit: [[{ n: '外鰓呼吸', d: '用外鰓好好呼吸,每秒慢慢回力氣', reg: 2 }, { n: '厚厚的皮', d: '力氣上限多三成', hp: 1.3 }],
    [{ n: '吸得更大口', d: '吸食的力氣多三成', dmg: 1.3 }, { n: '再生加速', d: '再生的冷卻快四分之一', mcd: .75 }],
    [{ n: '水的守護', d: '水中守護的範圍大一半', big: 1.5 }, { n: '好朋友', d: '大絕招充得快四分之一', ult: 1.25 }]],
  dot: [[{ n: '硬殼', d: '力氣上限多三成', hp: 1.3 }, { n: '快腳', d: '橫著走得快三成', spd: 1.3 }],
    [{ n: '大螯', d: '夾得更用力,力氣多三成', dmg: 1.3 }, { n: '嚇阻', d: '揮螯威嚇的範圍大一半', big: 1.5 }],
    [{ n: '船槳腳', d: '划槳衝刺推得更遠', big: 1.4 }, { n: '好朋友', d: '大絕招充得快四分之一', ult: 1.25 }]]
};
GD.AWAKE = {
  eelA: [{ n: '雷鳴花園', d: '整片花園冒出來的花園鰻全部帶電,咬牠們的害蟲會被電;攻擊多三成', fx: 'shockWall', dmg: 1.3 },
    { n: '連鎖雷暴', d: '雷魔法打中以後再連跳 5 隻害蟲;魔法冷卻快三成', fx: 'storm', mcd: .7 }],
  eelB: [{ n: '沙洞醫院', d: '沙洞避難以後,家再回 1 顆心;力氣上限多三成', fx: 'hospital', hp: 1.3 },
    { n: '黏液城牆', d: '沙洞避難時在路上留一道黏液牆,害蟲走過去很慢;黏液球黏得更久', fx: 'slime', dur: 1.5 }],
  mochi: [{ n: '千鳥齊飛', d: '成群的範圍和時間變兩倍;看得更遠', big: 2, rng: 1.2 },
    { n: '啄木神技', d: '啄得又快又準,對昆蟲的力氣再加倍', rate: .7, vs: { insect: 2 } }],
  biscuit: [{ n: '再生大師', d: '再生的時候旁邊的英雄也一起回力氣;每秒多回 3 點力氣', fx: 'healAll', reg: 3 },
    { n: '深水守護', d: '水中守護的範圍和時間變兩倍;力氣上限多三成', big: 2, hp: 1.3 }],
  dot: [{ n: '鐵甲蟹', d: '殼變得超硬,力氣上限多一半,夾有殼的害蟲再加倍', hp: 1.5, vs: { shell: 2 } },
    { n: '大浪衝刺', d: '划槳衝刺推得更遠,撞到的害蟲還會麻一下;走路快三成', fx: 'wave', big: 1.5, spd: 1.3 }]
};
/** 這位英雄有沒有還沒選的天賦:'tal' 天賦、'awake' 覺醒、null 都選好了 */
GD.heroDue = (id, rec = {}) => { const lv = GD.heroLv(rec.xp || 0); return (rec.tal || []).length < [3, 6, 9].filter(l => lv >= l).length ? 'tal' : lv >= 10 && rec.awake == null ? 'awake' : null; };
/** 英雄這一關的數值(等級、天賦、覺醒都算進去);rec = 存檔裡的 { xp, tal:[0|1...], awake:0|1|null } */
GD.heroStat = (id, rec = {}) => {
  const B = GD.HEROES[id], lv = GD.heroLv(rec.xp || 0);
  const D = Object.assign({}, B, { lv, hp: B.hp * (1 + .08 * (lv - 1)), dmg: B.dmg * (1 + .1 * (lv - 1)), dur: 1, spd: 1, heal: 1, big: 1, restK: 1, mcd: B.mag.cd, ultK: 1, chain: 0, reg0: 0, vs: Object.assign({}, B.vs), fx: new Set() });
  if (GD.custom(B)) D.dmg = ((B.pAtk || 0) + (B.mAtk || 0) + (B.tAtk || 0)) * (1 + .1 * (lv - 1));      // 填了三種力氣:總傷害 = 加總(跟著等級長大),佔比照填的
  const got = (rec.tal || []).map((k, i) => GD.TAL[id][i] && GD.TAL[id][i][k]); if (rec.awake != null) got.push(GD.AWAKE[id][rec.awake]);
  got.filter(Boolean).forEach(T => {
    ['hp', 'dmg', 'rng', 'rate', 'dur', 'spd', 'heal', 'big'].forEach(k => { if (T[k]) D[k] *= T[k]; });
    if (T.rest) D.restK *= T.rest; if (T.mcd) D.mcd *= T.mcd; if (T.ult) D.ultK *= T.ult; if (T.chain) D.chain += T.chain; if (T.reg) D.reg0 += T.reg;
    Object.entries(T.vs || {}).forEach(([k, v]) => { D.vs[k] = (D.vs[k] || 1) * v; }); if (T.fx) D.fx.add(T.fx);
  });
  return D;
};

/* ---------- 科技樹 ---------- */
/**
 * 6 枝 × 8 層(.scratch/guard-tech/spec.md §2):第 4 層 ★中、第 8 層 ★★大二選一,其他層兩個都能點;每個的成本照層(GD.TECH_COST);
 * 要先點亮上一層的任何一個;隨時可以免費重置。點數是遊戲廳守護家園的星星(困難一顆算兩顆)。
 * 代號 '枝.層.第幾個'(層從 0 數,例 'phys.3.0' 是理化 ★中的第一個);fx 加總後交給 GD.init 的 tk:
 *   dmg/rng/rate/dur/cost.<流派或 all> 塔的攻擊、範圍、攻擊速度、狀態時間、價錢;rx rxGold gold natural ctrl xp ult 加到流派特色(mod);
 *   hhp hdmg hspd hrest hmcd en0 英雄;gold0 gold0p 開場除害獎勵;hearts 心;shield 護盾;sell 賣塔;pol 政策次數;objhp capT 籠子、網子
 *   (hspd gold0p hearts 和出門冒險的夥伴共用,不改名);spec §5 的新鍵還沒做好的列在 GD.TECH_TODO,畫面標「(之後開放)」
 * @typedef {{n:string, d:string, fx:Object<string,number>, kind:'num'|'mech'|'mid'|'big', ch?:number, k?:string}} TechNode
 *   kind 數值/小機制/★中/★★大;ch 第幾章開了才出現(那一層多一個選項);k 中、大點亮時跳的卡(「遊戲設定:」開頭的是遊戲設定卡)
 * @type {Object<string, {n:string, em:string, t:TechNode[][]}>}
 */
GD.TECH = {
  phys: { n: '理化派', em: '🔬', t: [
    [{ n: '加壓幫浦', d: '理化派的塔攻擊 +10%', fx: { 'dmg.phys': .1 }, kind: 'num' },
     { n: '水花四濺', d: '噴水塔打到後，水花濺到旁邊 2 隻害蟲，讓牠們也變濕', fx: { 'splash.water': 2 }, kind: 'mech' }],
    [{ n: '精準測量', d: '理化派的塔範圍 +10%', fx: { 'rng.phys': .1 }, kind: 'num' },
     { n: '熱脹冷縮', d: '新反應：冷的害蟲被熱到、熱的害蟲被冷到，殼一脹一縮裂開，3 秒內被打 ×1.3', fx: { rxExpand: 1 }, kind: 'mech' }],
    [{ n: '快速冷卻', d: '理化派的塔攻擊變快 10%', fx: { 'rate.phys': .1 }, kind: 'num' },
     { n: '碎冰', d: '凍住的害蟲被捉到，碎冰飛出去，讓旁邊的害蟲變冷', fx: { capIce: 1 }, kind: 'mech' }],
    [{ n: '加倍實驗', d: '點一座理化塔按「🧪 加倍實驗」：5 秒內那座塔攻擊快一倍（冷卻 30 秒）', fx: { 'skill.phys': 1 }, kind: 'mid', k: '科學家常常把同一個實驗重複做很多次，每次結果都差不多，才比較相信這個結果是對的。' },
     { n: '連鎖反應', d: '理化塔引起的結冰、導電、蒸氣霧，旁邊一隻也一起發生', fx: { rxChain: 1 }, kind: 'mid', k: '連鎖反應就像排好的骨牌：推倒第一張，它撞倒下一張，後面就一張接一張倒下去。' }],
    [{ n: '狀態延長', d: '理化派的塔讓害蟲濕、冷、熱的時間 +20%', fx: { 'dur.phys': .2 }, kind: 'num' },
     { n: '跳躍電流', d: '閃電塔不用特化也會跳到旁邊 1 隻；選了連鎖閃電、雷暴再多跳 1 隻', fx: { 'chain.elec': 1 }, kind: 'mech' }],
    [{ n: '反應研究', d: '反應的效果 +20%', fx: { rx: .2 }, kind: 'num' },
     { n: '水窪', d: '濕的害蟲被捉到，地上留一灘水窪 4 秒，走過的害蟲變濕', fx: { capPuddle: 4 }, kind: 'mech' }],
    [{ n: '大型實驗室', d: '理化派的塔攻擊再 +15%', fx: { 'dmg.phys': .15 }, kind: 'num' },
     { n: '寒流', d: '冰凍塔的冷氣穿過去，再冷到後面 2 隻', fx: { 'pierce.cold': 2 }, kind: 'mech' }],
    [{ n: '元素共鳴', d: '身上有兩種理化塔給的狀態，每 2 秒自己反應一次', fx: { resonance: 2 }, kind: 'big', k: '把兩支頻率一樣的音叉放在一起，敲響其中一支，另一支沒被敲也會跟著響，這叫做共鳴。' },
     { n: '三態變化', d: '結冰、融化、蒸氣霧每發生一次，理化塔攻擊 +2%，這一關一直累積（最多 +40%）', fx: { tri: .02 }, kind: 'big', k: '水有三種樣子：固態的冰、液態的水、氣態的水蒸氣。冰吸熱會融化成水，水吸熱會變成水蒸氣。' }]
  ] },
  eco: { n: '生態派', em: '🌿', t: [
    [{ n: '認識天敵', d: '生態派的塔攻擊 +10%', fx: { 'dmg.eco': .1 }, kind: 'num' },
     { n: '天敵地盤', d: '天敵塔旁邊 70 像素是牠的地盤：地盤裡的害蟲被生態派的塔打 +15%', fx: { ecoTerr: .15 }, kind: 'mech' }],
    [{ n: '觀察棲地', d: '生態派的塔範圍 +10%', fx: { 'rng.eco': .1 }, kind: 'num' },
     { n: '雙光源', d: '燈光塔一次多吸引 1 隻', fx: { 'tg.light': 1 }, kind: 'mech' }],
    [{ n: '生態廊道', d: '生態派的塔攻擊變快 10%', fx: { 'rate.eco': .1 }, kind: 'num' },
     { n: '誘引', d: '被燈光吸過來繞圈圈的害蟲，被天敵塔、黏網塔打 +20%', fx: { lureDmg: .2 }, kind: 'mech' }],
    [{ n: '呼叫天敵', d: '點一座天敵塔按「🐞 呼叫天敵」：瓢蟲把範圍裡的害蟲都咬一次（冷卻 30 秒）', fx: { 'skill.eco': 1 }, kind: 'mid', k: '肉食性的瓢蟲很會吃蚜蟲，一隻一天可以吃掉很多隻。' },
     { n: '食物網', d: '天敵塔捉到害蟲，放出一隻小天敵去咬下一隻', fx: { foodWeb: 1 }, kind: 'mid', k: '自然界裡「誰吃誰」連在一起，像一張網，叫做食物網。大部分的動物不只吃一種東西，所以會連成很多條線。' }],
    [{ n: '黏網加寬', d: '生態派的塔黏住、吸住害蟲的時間 +20%', fx: { 'dur.eco': .2 }, kind: 'num' },
     { n: '認得獵物', d: '天敵塔先打怕牠的害蟲（範圍裡有的話）', fx: { huntWeak: 1 }, kind: 'mech' }],
    [{ n: '益蟲幫手', d: '天敵塔打怕牠的害蟲，倍數再多 0.5', fx: { natural: .5 }, kind: 'num' },
     { n: '對付大隻', d: '生態派的塔打長大的害蟲 ×1.5', fx: { 'vsGrow.eco': .5 }, kind: 'mech' }],
    [{ n: '森林守護', d: '生態派的塔攻擊再 +15%', fx: { 'dmg.eco': .15 }, kind: 'num' },
     { n: '天敵繁殖', d: '天敵塔每捉到 5 隻，範圍 +5%（這一關一直累積，最多 +25%）', fx: { ecoGrow: .05 }, kind: 'mech' }],
    [{ n: '生物多樣性', d: '場上每多一種塔，生態塔攻擊 +8%（最多 +50%）', fx: { diversity: .08 }, kind: 'big', k: '田裡和田邊的植物種類多一點，吃害蟲的天敵通常也會變多，害蟲比較不容易一下子大量增加；不過不是每一次都有效。' },
     { n: '自然平衡', d: '天敵塔對每種害蟲都有效（不怕的 ×1.5）；毒霧不讓天敵塔暫停', fx: { balance: 1 }, kind: 'big', k: '在加拿大的森林裡，雪鞋兔變多，吃牠們的猞猁也跟著變多；兔子變少，猞猁也跟著變少，大約十年循環一次。' }]
  ] },
  magic: { n: '奇幻派', em: '✨', t: [
    [{ n: '月光', d: '奇幻派的塔範圍 +10%', fx: { 'rng.magic': .1 }, kind: 'num' },
     { n: '雙重魔法', d: '同一隻害蟲 2 秒內被兩種不同的奇幻塔打到，冒星星，前進力少 5%', fx: { cross: .05 }, kind: 'mech' }],
    [{ n: '魔法書', d: '奇幻派的塔攻擊 +10%', fx: { 'dmg.magic': .1 }, kind: 'num' },
     { n: '頭昏昏', d: '跳舞、睡著結束後 2 秒，害蟲頭昏昏，被打 ×1.25', fx: { dizzy: .25 }, kind: 'mech' }],
    [{ n: '快速咒語', d: '奇幻派的塔攻擊變快 10%', fx: { 'rate.magic': .1 }, kind: 'num' },
     { n: '迷霧陷阱', d: '在暗處迷路的害蟲被毒霧打到 ×1.5', fx: { lostPoison: .5 }, kind: 'mech' }],
    [{ n: '全場催眠', d: '點睡眠塔或流行音樂塔按「💫 全場催眠」：範圍裡全部睡著／跳舞 2 秒（冷卻 35 秒）', fx: { 'skill.magic': 1 }, kind: 'mid', k: '6 到 12 歲的小朋友，每天大約需要睡 9 到 12 個小時，身體和頭腦才會健康。' },
     { n: '魔法陣', d: '3 座奇幻塔圍成三角形，陣裡的害蟲一種控制結束，馬上接下一種（跳舞 → 迷路 → 睡著），每種最多一次', fx: { circle: 1 }, kind: 'mid', k: '三角形的三邊長度固定，形狀就不會被推歪，所以很多鐵橋和屋頂的骨架都用三角形組成。' }],
    [{ n: '安眠曲', d: '害蟲跳舞、睡著、迷路、麻住的時間 +15%', fx: { ctrl: .15 }, kind: 'num' },
     { n: '月夜', d: '晚上那幾波，奇幻派的塔範圍 +15%', fx: { 'night.magic': .15 }, kind: 'mech' }],
    [{ n: '魔法折扣', d: '奇幻派的塔蓋和升級便宜 8%', fx: { 'cost.magic': .08 }, kind: 'num' },
     { n: '回音', d: '奇幻派的塔每打 4 下，多一下不用等', fx: { 'echo.magic': 4 }, kind: 'mech' }],
    [{ n: '深沉夢境', d: '害蟲跳舞、睡著、迷路、麻住的時間再 +15%', fx: { ctrl: .15 }, kind: 'num' },
     { n: '呼應', d: '英雄放魔法時，旁邊 150 像素內的奇幻塔馬上再打一次', fx: { heroEcho: 1 }, kind: 'mech' }],
    [{ n: '新把戲', d: '奇幻塔的控制不會越用越短（現在同一隻睡、跳舞越多次時間越短）', fx: { fresh: 1 }, kind: 'big', k: '動物對一直重複、又沒有危險的刺激，會慢慢不理它，這叫做「習慣化」。例如鳥聽久了飛機的聲音，就不再被嚇飛。' },
     { n: '分身術', d: '每座奇幻塔每 30 秒在旁邊變出分身，一起攻擊 8 秒（遊戲設定）', fx: { clone: 30 }, kind: 'big', k: '遊戲設定：分身術是想像的魔法。真實世界裡，把兩面鏡子面對面放，光在中間來回反射，會看到一層又一層、越來越暗的影像。' }]
  ] },
  ctl: { n: '防治派', em: '👒', t: [
    [{ n: '稻草人戴帽子', d: '防治派的塔範圍 +10%', fx: { 'rng.ctl': .1 }, kind: 'num' },
     { n: '竹竿', d: '稻草人用竹竿戳靠近的害蟲（80 像素內），每 2 秒戳一下', fx: { poke: 2 }, kind: 'mech' }],
    [{ n: '結實的竹子', d: '籠子、網子的力氣 +20%', fx: { objhp: .2 }, kind: 'num' },
     { n: '竹刺', d: '咬網子、籠子的害蟲被刺到：咬的力氣一半彈回去（長大的彈兩倍）', fx: { thorn: .5 }, kind: 'mech' }],
    [{ n: '改良工具', d: '防治派的塔攻擊 +10%', fx: { 'dmg.ctl': .1 }, kind: 'num' },
     { n: '自動捕捉籠', d: '每 20 秒，稻草人自己在範圍裡的路上放一個小籠子（力氣 20、關 1 隻）', fx: { autoCage: 20 }, kind: 'mech' }],
    [{ n: '稻草人大喊', d: '點稻草人按「📣 大喊」：範圍裡的害蟲往回跑一段（冷卻 25 秒）', fx: { 'skill.ctl': 1 }, kind: 'mid', k: '農夫用鞭炮聲、音樂把鳥嚇走，可是鳥很聰明，同一種聲音聽久了就習慣了，所以驅鳥的方法常常要換，或是不定時才響。' },
     { n: '政策宣導', d: '每種政策多發布 1 次；發布時全場害蟲停 1 秒', fx: { pol: 1, polStun: 1 }, kind: 'mid', k: '防治害蟲要大家一起做：害蟲會在相鄰的田之間飛來飛去，只有一塊田防治，害蟲很快又從旁邊飛回來。所以有些地方會約好在同一段時間一起防治。' }],
    [{ n: '定時巡田', d: '防治派的塔攻擊變快 10%', fx: { 'rate.ctl': .1 }, kind: 'num' },
     { n: '腳受傷', d: '從籠子、網子逃出去的害蟲腳受傷，之後每秒少 2% 前進力', fx: { escHurt: .02 }, kind: 'mech' }],
    [{ n: '快速關門', d: '籠子把害蟲送走的時間少 20%', fx: { capT: .2 }, kind: 'num' },
     { n: '自己補網', d: '被咬壞的網子、籠子每秒自己修回 2% 力氣', fx: { repair: .02 }, kind: 'mech' }],
    [{ n: '加固', d: '籠子、網子的力氣再 +30%', fx: { objhp: .3 }, kind: 'num' },
     { n: '城牆', d: '被網子擋住的害蟲，被所有塔打 +20%', fx: { wallDmg: .2 }, kind: 'mech' }],
    [{ n: '綜合防治', d: '稻草人範圍裡、被 3 種塔打過、力氣剩三成以下的害蟲，直接捉走', fx: { ipm: .3 }, kind: 'big', k: '綜合防治不是把害蟲全部殺光，而是先看看田裡的害蟲有多少，再把天敵、陷阱、網子這些方法一起用，讓害蟲少到不會造成大損失；真的需要時才用農藥。' },
     { n: '智慧農業', d: '發電機「全力供電」每 40 秒自己充好一次', fx: { smartGen: 40 }, kind: 'big', k: '智慧農業用感測器和電腦幫忙：田裡的小氣象站會記錄溫度、濕度、雨量，傳到雲端，讓農夫用手機就知道田裡的情況。' }]
  ] },
  hero: { n: '英雄', em: '🦸', t: [
    [{ n: '晨間運動', d: '英雄的力氣上限 +10%', fx: { hhp: .1 }, kind: 'num' },
     { n: '連續技', d: '英雄每第 3 下普通攻擊 ×2', fx: { combo: 3 }, kind: 'mech' }],
    [{ n: '練習攻擊', d: '英雄攻擊 +10%', fx: { hdmg: .1 }, kind: 'num' },
     { n: '快步走', d: '英雄被叫去新的地方時，走路快 50%', fx: { hdash: .5 }, kind: 'mech' },
     { n: '游泳課', d: '兩隻鰻可以站在淡水水路上（遊戲設定）', fx: { swim: 1 }, kind: 'mech', ch: 2 }],
    [{ n: '好好休息', d: '英雄回家休息的時間少 20%', fx: { hrest: .2 }, kind: 'num' },
     { n: '合作魔法', d: '兩位英雄 3 秒內接連放魔法，第二個魔法效果 ×1.5', fx: { coopMag: .5 }, kind: 'mech' }],
    [{ n: '魔法連發', d: '魔法可以存 2 次', fx: { mag2: 1 }, kind: 'mid', k: '遊戲設定：魔法連發是遊戲裡的能力，可以先存好兩次魔法。' },
     { n: '接力', d: '一位英雄累倒，其他英雄的大絕招 +30 能量', fx: { relay: 30 }, kind: 'mid', k: '遊戲設定：一位英雄累倒了，其他英雄會幫忙撐住，大絕招充得更快。' }],
    [{ n: '冥想', d: '魔法的冷卻時間少 15%', fx: { hmcd: .15 }, kind: 'num' },
     { n: '經驗分享', d: '沒帶出門的英雄也拿到一半經驗', fx: { xpShare: .5 }, kind: 'mech' }],
    [{ n: '一起讀書', d: '英雄經驗 +20%', fx: { xp: .2 }, kind: 'num' },
     { n: '加油打氣', d: '英雄旁邊 80 像素內的塔攻擊 +10%', fx: { heroAura: .1 }, kind: 'mech' }],
    [{ n: '默契', d: '大絕招充能 +15%', fx: { ult: .15 }, kind: 'num' },
     { n: '大絕招連發', d: '放完大絕招，馬上有 25 能量', fx: { ultKeep: 25 }, kind: 'mech' }],
    [{ n: '合體大絕招', d: '兩位英雄 5 秒內接連放大絕招，多一個合體效果（每種兩人組合各一個）', fx: { ultCombo: 5 }, kind: 'big', k: '遊戲設定：兩位英雄接連放大絕招，會多一個合體效果。' },
     { n: '不倒的英雄', d: '每位英雄每關第一次累倒時，原地站起來、回一半力氣', fx: { revive: .5 }, kind: 'big', k: '每隻花園鰻都有自己的沙洞，遇到危險會很快縮回洞裡；危險過去，又會慢慢探出頭來。' }]
  ] },
  home: { n: '家園', em: '🏡', t: [
    [{ n: '存錢筒', d: '開場的除害獎勵 +20', fx: { gold0: 20 }, kind: 'num' },
     { n: '搬家', d: '點塔按「🚚 搬家」把塔搬到另一塊空地：每波攻勢第一次免費，之後花蓋塔價錢的 10%', fx: { move: .1 }, kind: 'mech' }],
    [{ n: '二手市集', d: '賣掉塔拿回七成（本來六成）', fx: { sell: .1 }, kind: 'num' },
     { n: '觀察紀錄', d: '每種害蟲第一次捉到、每捉滿 10 隻，每種反應第一次發生、每發生滿 10 次，都多拿 🏅10（一關一直累積）', fx: { record: 10 }, kind: 'mech' }],
    [{ n: '勤勞', d: '捉到害蟲的除害獎勵 +10%', fx: { gold: .1 }, kind: 'num' },
     { n: '升級優惠', d: '升到要選特化的那一級（第 3、6、9 級）便宜 30%', fx: { upDisc: .3 }, kind: 'mech' }],
    [{ n: '存款利息', d: '每波攻勢結束，手上的除害獎勵多 10%（一次最多 +30）', fx: { interest: .1 }, kind: 'mid', k: '把錢存在銀行，過一段時間銀行會多給一點錢，這多出來的錢叫做「利息」。' },
     { n: '家的護盾', d: '每波攻勢第一隻碰到家的害蟲不扣心', fx: { waveShield: 1 }, kind: 'mid', k: '遊戲設定：每波攻勢第一隻碰到家的害蟲，會被家的護盾擋下來。' }],
    [{ n: '一起買', d: '所有塔蓋和升級便宜 5%', fx: { 'cost.all': .05 }, kind: 'num' },
     { n: '整理家園', d: '每波攻勢打完，家回 0.2 顆心（不超過上限）', fx: { homeRegen: .2 }, kind: 'mech' }],
    [{ n: '大存錢筒', d: '開場的除害獎勵再 +30', fx: { gold0: 30 }, kind: 'num' },
     { n: '大隻獎金', d: '捉到長大的害蟲，除害獎勵多一半', fx: { growGold: .5 }, kind: 'mech' }],
    [{ n: '堅固的家', d: '家多 1 顆心', fx: { hearts: 1 }, kind: 'num' },
     { n: '開工優惠', d: '每波攻勢開始後蓋的第一座塔便宜 30%', fx: { firstBuild: .3 }, kind: 'mech' }],
    [{ n: '全家出動', d: '心剩 2 顆以下，全部的塔攻擊 +30%、攻擊變快 20%', fx: { rally: 2 }, kind: 'big', k: '遊戲設定：家快守不住的時候，全部的塔一起拚命。' },
     { n: '好鄰居', d: '多 1 個塔位', fx: { slot: 1 }, kind: 'big', k: '遊戲設定：鄰居借你一塊地，可以多帶一種塔。' }]
  ] }
};
GD.TECH_COST = [8, 12, 16, 30, 24, 28, 32, 66];      // 每層一個的成本:走到 ★中 66、走到 ★★大 216;6 章做完 468 點最多 2 個大,或 1 個大 3 個中
GD.TECH_V = 2;      // 科技樹版本:存檔的 techV 不一樣就把星星全部退回(guard_ui.js gdSave)
GD.TECH_TODO = new Set(['splash.water', 'rxExpand', 'capIce', 'skill.phys', 'rxChain', 'chain.elec', 'capPuddle', 'pierce.cold', 'resonance', 'tri', 'ecoTerr', 'tg.light', 'lureDmg', 'skill.eco', 'foodWeb', 'huntWeak', 'vsGrow.eco', 'ecoGrow', 'diversity', 'balance', 'cross', 'dizzy', 'lostPoison', 'skill.magic', 'circle', 'night.magic', 'echo.magic', 'heroEcho', 'fresh', 'clone', 'poke', 'thorn', 'autoCage', 'skill.ctl', 'polStun', 'escHurt', 'repair', 'wallDmg', 'ipm', 'smartGen', 'combo', 'hdash', 'swim', 'coopMag', 'mag2', 'relay', 'xpShare', 'heroAura', 'ultKeep', 'ultCombo', 'revive', 'move', 'record', 'upDisc', 'interest', 'waveShield', 'homeRegen', 'growGold', 'firstBuild', 'rally', 'slot']);      // 還沒做好的效果(guard-tech 03~09、18 做完一個拿掉一個)
GD.techNode = id => { const [b, i, k] = String(id).split('.'); return ((GD.TECH[b] || {}).t || [])[+i] ? GD.TECH[b].t[+i][+k] || null : null; };
GD.techCost = id => GD.TECH_COST[+String(id).split('.')[1]];
GD.techBig = N => N.kind === 'mid' || N.kind === 'big';
/** 能不能點亮:ch 是現在開到第幾章(ch 節點那章開了才出現);中、大同一層已經點了另一個就不行(畫面用「換」);上一層要點亮任何一個 */
GD.techCan = (ids, id, ch = 99) => {
  const N = GD.techNode(id); if (!N || (N.ch || 1) > ch) return false;
  const [b, i] = id.split('.');
  if (GD.techBig(N) && ids.some(x => x !== id && x.startsWith(b + '.' + i + '.'))) return false;
  return +i === 0 || ids.some(x => x.startsWith(b + '.' + (i - 1) + '.'));
};
GD.techFx = (ids = []) => { const o = {}; ids.forEach(id => { const N = GD.techNode(id); if (N) Object.entries(N.fx).forEach(([k, v]) => { o[k] = (o[k] || 0) + v; }); }); return o; };

/* ---------- 路線 ---------- */
/** 折線 → { p 點, c 累積長度, len 總長 } */
GD.route = pts => { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { p: pts, c, len: c[c.length - 1] }; };
GD.at = (R, d) => {      // 路線上走了 d 像素的位置
  d = Math.max(0, Math.min(R.len, d)); let i = 1; while (i < R.c.length - 1 && R.c[i] < d) i++;
  const a = R.p[i - 1], b = R.p[i], f = (d - R.c[i - 1]) / ((R.c[i] - R.c[i - 1]) || 1); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
};
GD.near = (R, x, y) => {      // 離 (x,y) 最近的路線點:{ d 走了多遠, x, y, dist }
  let best = null;
  for (let i = 1; i < R.p.length; i++) {
    const [ax, ay] = R.p[i - 1], [bx, by] = R.p[i], vx = bx - ax, vy = by - ay, L2 = vx * vx + vy * vy || 1, f = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / L2));
    const px = ax + vx * f, py = ay + vy * f, dist = Math.hypot(x - px, y - py);
    if (!best || dist < best.dist) best = { d: R.c[i - 1] + Math.sqrt(L2) * f, x: px, y: py, dist };
  }
  return best;
};

/* ---------- 開局 ---------- */
/**
 * @param {object} L 關卡(guard_lv.js)
 * @param {{towers?:string[], heroes?:string[], heroRec?:object, care?:object, seed?:number, shield?:number, pests?:object[], mod?:object, hpK?:number}} o
 *   towers 這關能蓋的塔;heroes 帶的英雄;heroRec 英雄的存檔紀錄(等級、天賦);care 照顧得好的英雄(大絕招充能 ×1.2);
 *   shield 再生護盾次數;pests 害蟲資料(預設全域 PESTS);mod 流派特色;tk 科技樹和夥伴的加成(GD.techFx 加總的結果);
 *   hpK 前進力再乘幾倍(gd_check 驗奇效組合有沒有餘裕;關卡自己的倍率在 L.hpK)
 */
GD.init = (L, o = {}) => {
  const M = GD.MAPS[L.map], pests = o.pests || (typeof PESTS !== 'undefined' ? PESTS : []), tk = o.tk || {}, v = k => tk[k] || 0;
  const mod = Object.assign({ rx: 1, rxGold: 0, gold: 1, natural: 2, ctrl: 1, cost: 1, xp: 1, ult: 1 }, o.mod);
  mod.rx *= 1 + v('rx'); mod.rxGold += v('rxGold'); mod.gold *= 1 + v('gold'); mod.natural += v('natural'); mod.ctrl *= 1 + v('ctrl'); mod.xp *= 1 + v('xp'); mod.ult *= 1 + v('ult');
  const hearts = (L.hearts || 5) + v('hearts');
  const W = {
    L, M, routes: M.routes.map(GD.route), t: 0, rnd: GD.rnd(o.seed || 7), gold: Math.round((L.gold || 120) * (1 + v('gold0p'))) + v('gold0'), hearts, maxHearts: hearts,
    shield: (o.shield || 0) + v('shield'), allow: o.towers || GD.TOWER_KEYS, mod, tk,
    PD: Object.fromEntries(pests.filter(p => p.td).map(p => [p.id, p])),
    towers: [], pests: [], heroes: [], zones: [], objs: [], ev: [], boostT: -1, quarT: -1,
    wave: -1, waveT: 0, brk: true, hpK: (L.hpK || 1) * (o.hpK || 1), grew: 0, queue: [], cap: { insect: 0, other: 0 }, capBy: {}, react: {}, reactN: 0,
    spd: 1, accel: 0, slowed: false, built: 0, maxTowers: 0, won: false, lost: false, uid: 0, log: [], logN: 0
  };
  (o.heroes || []).forEach((id, i) => {
    if (!GD.HEROES[id]) return;
    const D = GD.heroStat(id, (o.heroRec || {})[id]); D.hp *= 1 + v('hhp'); D.dmg *= 1 + v('hdmg'); D.spd *= 1 + v('hspd'); D.restK *= 1 - v('hrest'); D.mcd *= 1 - v('hmcd'); D.mN = 1 + v('mag2');      // mN:魔法能存幾次
    const R = W.routes[0], rp = M.rally && M.rally[i] ? M.rally[i] : GD.at(R, R.len * (.35 + i * .12));
    W.heroes.push({ id, D, x: rp[0], y: rp[1], rx: rp[0], ry: rp[1], hp: D.hp, rest: 0, cd: 0, am: 1, reg: 0, stat: { vs: D.vs, fx: D.fx, dur: D.dur },
      en: Math.min(100, v('en0')), mcd: 0, inv: 0, regT: 0, guardT: 0, care: !!(o.care && o.care[id]) });
  });
  return W;
};
/** 蓋(lv 1)或升到第 lv 級的價錢;raw = 不算升級優惠、開工優惠(畫面用來標 🏷️、搬家用來算價錢) */
GD.cost = (W, k, lv, raw) => {
  const T = GD.TOWERS[k], tk = W.tk || {}; let c = GD.lvCost(T, lv) * W.mod.cost * (1 - (tk['cost.' + T.sc] || 0) - (tk['cost.all'] || 0));
  if (!raw && lv > 1 && lv % 3 === 0) c *= 1 - (tk.upDisc || 0);      // 升級優惠:升到選特化的那一級
  if (!raw && lv === 1 && W.fb) c *= 1 - (tk.firstBuild || 0);      // 開工優惠:這波攻勢開始後的第一座塔(W.fb 由 guard_tech.js 設)
  if (!raw && lv === 1 && W.mkDisc) c *= .9;      // 監測站「數蟲」
  return Math.round(c);
};
/** 塔位:守護家園(普通、困難)每過 3 關多 1 個,科技樹「好鄰居」再多 slot 個 */
GD.slots = (pass, tk) => 1 + Math.floor(pass / 3) + ((tk || {}).slot || 0);
GD.waves = L => L.waves.length;

/* ---------- 玩家操作 ---------- */
/** 這裡能不能蓋塔:路以外的地方都可以(在地圖裡、不壓到路、不疊到別的塔、不蓋在家上),座數沒有上限 */
GD.canBuild = (W, x, y) => x >= 30 && x <= GD.W - 30 && y >= 30 && y <= GD.H - 30 && W.routes.every(R => GD.near(R, x, y).dist >= 52) &&
  W.towers.every(t => Math.hypot(t.x - x, t.y - y) >= 56) && Math.hypot(W.M.home[0] - x, W.M.home[1] - y) >= 70;
GD.build = (W, x, y, k) => {
  if (!W.allow.includes(k) || !GD.canBuild(W, x, y)) return null;
  const c = GD.cost(W, k, 1); if (W.gold < c) return null;
  W.gold -= c; const D = GD.TOWERS[k], t = { id: ++W.uid, k, D, hp: D.hp || 0, hpM: D.hp || 0, lv: 1, p1: null, p2: null, p3: null, specPath: [], x, y, cd: 0, paid: c, pause: 0, am: 1, uses: D.uses ? D.uses + ((W.tk || {}).pol || 0) : 0 };
  t.stat = GD.tstat(t, W); W.towers.push(t); W.built++; W.maxTowers = Math.max(W.maxTowers, W.towers.length); W.fb = 0; W.mkDisc = 0; return t;
};
/** 升一級;升到第 3、6、9 級(或自訂特化等級)要給 pick(GD.picks 裡的一個;要電的特化要先有電) */
GD.upgrade = (W, t, pick) => {
  if (t.lv >= GD.maxLv(t)) return false;
  const P = GD.picks(t); if (P && (!P.includes(pick) || !GD.canPick(W, t, pick))) return false;
  const c = GD.cost(W, t.k, t.lv + 1); if (W.gold < c) return false;
  W.gold -= c; t.paid += c; t.lv++;
  if (P) {
    t.specPath = t.specPath || []; t.specPath.push(pick);
    if (t.lv === 3 || !t.p1) t.p1 = pick; else if (t.lv === 6 || !t.p2) t.p2 = pick; else t.p3 = pick;
  }
  t.stat = GD.tstat(t, W); gdObjSync(W, t); return true;
};
GD.sellVal = (W, t) => Math.floor(t.paid * (GD.SELL + ((W.tk || {}).sell || 0)));
/** 搬家(科技樹 move):每波攻勢第一次免費(W.mvN 是這波搬了幾次,guard_tech.js 歸零),之後花蓋塔價錢的 move 倍 */
GD.moveCost = (W, t) => W.mvN ? Math.max(1, Math.round(GD.cost(W, t.k, 1, 1) * (W.tk.move || 0))) : 0;
/** 把塔 t 搬到 (x, y):那裡要能蓋塔(不算自己);籠子、網子收回再照新位置自動放 */
GD.move = (W, t, x, y) => {
  const i = W.towers.indexOf(t); if (!W.tk.move || i < 0) return false;
  W.towers.splice(i, 1); const ok = GD.canBuild(W, x, y); W.towers.splice(i, 0, t);
  const c = GD.moveCost(W, t); if (!ok || W.gold < c) return false;
  W.gold -= c; W.mvN = (W.mvN || 0) + 1; t.x = x; t.y = y;
  W.objs.filter(o => o.tid === t.id).forEach(o => gdObjDel(W, o)); gdObjSync(W, t); W.ev.push({ k: 'move', id: t.id, c }); return true;
};
/** 塔被害蟲打壞:消失,退回 GD.WRECK 成買價(位置馬上可以重蓋) */
GD.wreck = (W, t) => { const i = W.towers.indexOf(t); if (i < 0) return 0; W.towers.splice(i, 1); t.dead = 1; W.objs.filter(o => o.tid === t.id).forEach(o => gdObjDel(W, o)); const g = Math.floor(t.paid * GD.WRECK); W.gold += g; W.ev.push({ k: 'wreck', id: t.id, x: t.x, y: t.y }); return g; };
GD.sell = (W, t) => { const i = W.towers.indexOf(t); if (i < 0) return 0; W.towers.splice(i, 1); W.objs.filter(o => o.tid === t.id).forEach(o => gdObjDel(W, o)); const g = GD.sellVal(W, t); W.gold += g; return g; };
/**
 * 點選技能(guard-tech 03):GD.SKILL[流派] = { n 名稱, em 圖示, d 說明, cd 冷卻秒數, can?(W, t) 這座塔能不能用, fn(W, t) 放出來 };
 * 點了科技樹的 skill.<流派> 才有;每座塔各自冷卻(t.skT:下次能用的時間)。04~07 各加一個。
 * @type {Object<string, {n:string, em:string, d:string, cd:number, can?:Function, fn:Function}>}
 */
GD.SKILL = {};
/** 這座塔能放的點選技能(沒有 = null) */
GD.skillOf = (W, t) => { const K = GD.SKILL[t.D.sc]; return K && W.tk['skill.' + t.D.sc] && (!K.can || K.can(W, t)) ? K : null; };
/** 發布政策(一關能用的次數有限);不是政策建築就放點選技能 */
GD.act = (W, t) => {
  if (!t.D.pol) { const K = GD.skillOf(W, t); if (!K || W.t < (t.skT || 0)) return false; t.skT = W.t + K.cd; K.fn(W, t); W.ev.push({ k: 'skill', s: t.D.sc, tid: t.id, x: t.x, y: t.y, r: t.stat.rng }); return true; }
  if (t.uses <= 0) return false; t.uses--;
  if (t.k === 'gen') W.boostT = W.t + 15; else if (t.k === 'quar') W.quarT = W.t + 20;
  gdOn('policy', W, t);
  W.ev.push({ k: 'policy', p: t.k, x: t.x, y: t.y }); return true;
};

/* ---------- 英雄的魔法、大絕招 ---------- */
const gdEn = (W, h, n) => { h.en = Math.min(100, h.en + n * h.D.ultK * W.mod.ult * (h.care ? 1.2 : 1) * (h.uk || 1)); };      // 大絕招能量(照顧得好的小鰻充得快)
const gdSnap = (W, x, y) => W.routes.map((R, ri) => Object.assign(GD.near(R, x, y), { ri })).sort((a, b) => a.dist - b.dist)[0];      // 離 (x,y) 最近的路
/** 魔法、大絕招的範圍(像素,還要乘天賦的 big):要瞄準的是落點周圍,其他是英雄身邊;0 = 沒有範圍。畫面畫範圍圈也用這張表 */
GD.SKR = { eelA: { mag: 70, ult: 55 }, eelB: { mag: 200, ult: 30 }, mochi: { mag: 90, ult: 120 }, biscuit: { mag: 120, ult: 150 }, dot: { mag: 100, ult: 150 } };
GD.skillR = (h, kind) => (h.id === 'biscuit' && kind === 'mag' && !h.D.fx.has('healAll') ? 0 : GD.SKR[h.id][kind] * (h.id === 'eelA' && kind === 'ult' ? 1 : h.D.big));      // 餅乾的再生只補自己;整片花園的寬度不跟著變
/** 魔法:能存幾次(D.mN,魔法連發是 2)、現在有幾次可以放、下一次還要等幾秒(h.mcd 是還欠的冷卻秒數,一次 D.mcd) */
GD.magN = h => h.D.mN || 1;
GD.magLeft = h => h.D.mcd ? Math.max(0, GD.magN(h) - Math.ceil(Math.max(0, h.mcd) / h.D.mcd - 1e-9)) : GD.magN(h);
GD.magReady = h => h.rest <= 0 && GD.magLeft(h) > 0;
GD.magWait = h => h.mcd > 0 && h.D.mcd ? h.mcd - h.D.mcd * (Math.ceil(h.mcd / h.D.mcd - 1e-9) - 1) : 0;
/** 放魔法(冷卻好了才行);eelA 的雷魔法落在 (x,y),其他的放在英雄身邊;h.mk 是這一次的效果倍數(合作魔法) */
GD.magic = (W, h, x, y) => {
  if (!GD.magReady(h)) return false;
  const D = h.D, K = D.big, R = GD.skillR(h, 'mag'), near = r => W.pests.filter(p => !p.gone && p.hp > 0 && Math.hypot(p.x - h.x, p.y - h.y) <= r);
  h.mcd = Math.max(0, h.mcd) + D.mcd; const mk = h.mk || 1;
  if (h.id === 'eelA') {
    const ps = W.pests.filter(p => !p.gone && p.hp > 0 && Math.hypot(p.x - x, p.y - y) <= R);
    ps.forEach(p => { gdHit(W, p, D.dmg * 1.2 * mk, 'elec', h, D.mag.els); p.st.stun = Math.max(p.st.stun, 2 * W.mod.ctrl * mk); });
    if (D.fx.has('storm') && ps[0]) { let at = ps[0]; const hit = new Set(ps); for (let i = 0; i < 5; i++) { const q = gdNear(W, at, 120, q => !hit.has(q))[0]; if (!q) break; hit.add(q); W.ev.push({ k: 'zap', x: at.x, y: at.y, x2: q.x, y2: q.y }); gdHit(W, q, D.dmg, 'elec', h); q.st.stun = Math.max(q.st.stun, 1); at = q; } }
  } else if (h.id === 'eelB') {      // 醫療魔法:範圍裡的英雄回力氣(畫面冒綠色 +數字)
    const hs = []; W.heroes.forEach(q => { if (q.rest <= 0 && Math.hypot(q.x - h.x, q.y - h.y) <= R) { const n = Math.min(q.D.hp - q.hp, 40 * D.heal * mk); q.hp += n; hs.push({ id: q.id, n: Math.round(n) }); } });
    W.hearts = Math.min(W.maxHearts, Math.round((W.hearts + .2) * 10) / 10);      // 家回 0.2 顆心:放 5 次補滿 1 顆
    W.ev.push({ k: 'heal', x: h.x, y: h.y, r: R, hs });
  } else if (h.id === 'mochi') gdZone(W, 'flock', h.x, h.y, R, 5 * K * mk);
  else if (h.id === 'biscuit') { h.regT = 5; if (D.fx.has('healAll')) W.heroes.forEach(q => { if (q !== h && q.rest <= 0 && Math.hypot(q.x - h.x, q.y - h.y) <= R) q.regT = 5; }); }
  else if (h.id === 'dot') near(R).forEach(p => {      // 揮螯威嚇:把旁邊路上的害蟲拉過來打自己
    if (p.trap || gdFly(p)) return; const n = GD.near(W.routes[p.ri], h.x, h.y); if (n.dist > 45) return;
    p.d = n.d; [p.x, p.y] = GD.at(W.routes[p.ri], p.d); p.eng = h;
  });
  gdOn('magic', W, h, x, y);
  W.ev.push({ k: 'magic', id: h.id, x: h.id === 'eelA' ? x : h.x, y: h.id === 'eelA' ? y : h.y, r: R }); return true;
};
/** 放大絕招(能量滿 100 才行);eelA、eelB 要點地圖選地方 */
GD.ult = (W, h, x, y) => {
  if (h.rest > 0 || h.en < 100) return false;
  const D = h.D, K = D.big, R = GD.skillR(h, 'ult'); h.en = 0;
  if (h.id === 'eelA') {      // 整片花園:路上冒出一排花園鰻擋路(和網子一樣會被咬,8 秒後縮回沙裡)
    const n = gdSnap(W, x, y), R = W.routes[n.ri];
    [-36, 0, 36].forEach(off => { const d = Math.max(0, Math.min(R.len, n.d + off)), [px, py] = GD.at(R, d); W.objs.push({ id: ++W.uid, tid: -1, k: 'net', ri: n.ri, d, x: px, y: py, hp: 60 * K, max: 60 * K, rest: 0, held: [], ttl: 8, wall: 1, shock: D.fx.has('shockWall') }); });
  } else if (h.id === 'eelB') {      // 沙洞避難:全部縮進沙裡,力氣回滿、短暫不會被打,從點的地方冒出來
    const n = gdSnap(W, x, y), [tx, ty] = n.dist < 70 ? [n.x, n.y] : [x, y];
    W.heroes.forEach((q, i) => { q.rest = 0; q.hp = q.D.hp; q.inv = 4; q.x = q.rx = tx + (i % 3 - 1) * 22; q.y = q.ry = ty + Math.floor(i / 3) * 22; });
    W.pests.forEach(p => { if (p.eng && p.eng.D) p.eng = null; });
    if (D.fx.has('hospital')) W.hearts = Math.min(W.maxHearts, Math.round((W.hearts + 1) * 10) / 10);
    if (D.fx.has('slime')) gdZone(W, 'glue', n.x, n.y, 70, 8);
  } else if (h.id === 'mochi') {
    W.heroes.forEach(q => { if (q.rest <= 0) q.hp = Math.min(q.D.hp, q.hp + 40); });
    W.pests.forEach(p => { if (!p.gone && Math.hypot(p.x - h.x, p.y - h.y) <= R) p.st.fear = Math.max(p.st.fear, 3); });
  } else if (h.id === 'biscuit') W.heroes.forEach(q => { if (Math.hypot(q.x - h.x, q.y - h.y) <= R) q.guardT = 10 * (K > 1.9 ? 2 : 1); });
  else if (h.id === 'dot') W.pests.forEach(p => {
    if (p.gone || p.trap || gdFly(p) || Math.hypot(p.x - h.x, p.y - h.y) > R) return;
    p.d = Math.max(0, p.d - 60 * K); [p.x, p.y] = GD.at(W.routes[p.ri], p.d); if (p.eng === h) p.eng = null;
    gdHit(W, p, D.dmg * 1.5, null, h, D.mag.els); if (D.fx.has('wave')) p.st.stun = Math.max(p.st.stun, 1);
  });
  gdOn('ult', W, h, x, y);
  W.ev.push({ k: 'ult', id: h.id, x: h.x, y: h.y, r: R }); return true;
};

/* ---------- 路上的籠子、網子 ---------- */
/**
 * @typedef {{id:number, tid:number, k:'cage'|'net', ri:number, d:number, x:number, y:number, hp:number, max:number, rest:number, held:object[], cap?:number, capT?:number, cr?:number, shock?:boolean}} PathObj
 * tid 哪座塔放的;ri、d 在哪條路線走了多遠;rest > 0 = 壞了(要修);held 籠子裡關著的害蟲;cap 一次關幾隻、capT 幾秒送走、cr 抓多遠;shock 會電
 */
function gdObjStat(o, t) {      // 照塔現在的數值更新(升級後力氣變大,多出來的力氣直接補上)
  const P = t.stat.place, old = o.max || 0; o.k = P[0]; o.max = P[1]; o.hp = o.rest > 0 ? 0 : Math.min(o.max, (o.hp === undefined ? o.max : o.hp) + Math.max(0, o.max - old));
  if (o.k === 'cage') { o.cap = P[2]; o.capT = P[3]; o.cr = P[4]; } o.shock = P[2] === 'shock';
}
function gdObjDel(W, o) { o.held.forEach(p => { p.trap = null; }); o.held = []; W.objs = W.objs.filter(q => q !== o); W.pests.forEach(p => { if (p.eng === o) p.eng = null; }); }
function gdObjSync(W, t) {      // 升級後:不能放了就收回;能放的第一次自動放 2 個(之後玩家可以搬)
  const mine = W.objs.filter(o => o.tid === t.id), P = t.stat.place;
  if (!P || (mine[0] && mine[0].k !== P[0])) mine.forEach(o => gdObjDel(W, o));
  if (!P) return;
  W.objs.filter(o => o.tid === t.id).forEach(o => gdObjStat(o, t));
  if (W.objs.some(o => o.tid === t.id)) return;
  const n = W.routes.map((R, ri) => Object.assign(GD.near(R, t.x, t.y), { ri })).sort((a, b) => a.dist - b.dist)[0], R = W.routes[n.ri];
  let k = 0; for (const off of [0, -55, 55, -110, 110]) { if (k >= 2) break; const [x, y] = GD.at(R, n.d + off); if (GD.place(W, t, x, y)) k++; }
}
/** 把籠子或網子放在 (x,y) 旁邊的路上(要在塔的範圍裡);每座塔最多 2 個,再放就把舊的(沒關著害蟲的)搬過來 */
GD.place = (W, t, x, y) => {
  if (!t.stat.place) return null;
  let best = null; W.routes.forEach((R, ri) => { const n = GD.near(R, x, y); if (n.dist < 40 && Math.hypot(n.x - t.x, n.y - t.y) <= t.stat.rng && (!best || n.dist < best.dist)) best = Object.assign(n, { ri }); });
  if (!best) return null;
  const mine = W.objs.filter(o => o.tid === t.id);
  if (mine.length >= 2) { const o = mine.find(q => !q.held.length); if (!o) return null; Object.assign(o, { ri: best.ri, d: best.d, x: best.x, y: best.y }); W.pests.forEach(p => { if (p.eng === o) p.eng = null; }); return o; }
  const o = { id: ++W.uid, tid: t.id, ri: best.ri, d: best.d, x: best.x, y: best.y, held: [], rest: 0 }; gdObjStat(o, t); W.objs.push(o); return o;
};
GD.repairCost = o => Math.round(o.max * .3);
GD.repair = (W, o) => { const c = GD.repairCost(o); if (o.hp >= o.max || W.gold < c) return false; W.gold -= c; o.hp = o.max; o.rest = 0; return true; };
function gdBreak(W, o) {      // 籠子、網子被打壞:關著的害蟲被救出來
  o.hp = 0; o.rest = 1; const n = o.held.length, run = o.held.concat(W.pests.filter(p => p.eng === o && !o.held.includes(p))); o.held.forEach(p => { p.trap = null; }); o.held = [];
  W.ev.push({ k: 'broken', x: o.x, y: o.y, ok: o.k, n });
  run.forEach(p => gdOn('esc', W, p, o));      // 關著的和正在咬的都跑掉了
}
GD.moveHero = (W, h, x, y) => { h.rx = Math.max(10, Math.min(GD.W - 10, x)); h.ry = Math.max(10, Math.min(GD.H - 10, y)); };
GD.setSpeed = (W, s) => { W.spd = s; if (s < 1) W.slowed = true; };
/** 「要調整嗎?」停下來的時候,開下一波攻勢(第一波攻勢就是「▶ 開始」);沒停下來就不動 */
GD.callWave = W => { if (!W.brk || W.wave >= W.L.waves.length - 1) return false; W.brk = false; gdWave(W); return true; };
/** 每一波攻勢從第幾波開始(第一波一定是) */
GD.atk = L => L.waves.map((w, i) => i === 0 || w.brk ? i : -1).filter(i => i >= 0);
/** 現在是第幾波攻勢(1 起算;還沒開始 = 0) */
GD.atkNo = W => W.wave < 0 ? 0 : GD.atk(W.L).filter(i => i <= W.wave).length;

/* ---------- 狀態與反應 ---------- */
const GD_TICK = ['wet', 'cold', 'frozen', 'heat', 'stun', 'sticky', 'glued', 'weak', 'lure', 'lost', 'shade', 'dance', 'sleep', 'fear', 'bait', 'check', 'heavy'];
const gdSt0 = () => ({ wet: 0, cold: 0, frozen: 0, heat: 0, stun: 0, sticky: 0, glued: 0, weak: 0, lure: 0, lost: 0, shade: 0, dance: 0, sleep: 0, fear: 0, bait: 0, check: 0, heavy: 0, danceN: 0, sleepN: 0, danced: -9, pushed: -9, flashT: -9, tpT: -9, crushT: -9, mfx: null, sfx: null });
function gdReact(W, r, x, y, p, src) {      // p 發生在哪隻害蟲身上、src 誰引起的(塔、英雄或 null;接點 GD.ON.rx 用)
  if (!W.react[r] && W.mod.rxGold) { W.gold += W.mod.rxGold; W.ev.push({ k: 'rxGold', r, n: W.mod.rxGold, x, y }); }      // 理化派:每種反應第一次發生多給
  W.react[r] = (W.react[r] || 0) + 1; W.reactN++; W.ev.push({ k: 'react', r, x, y }); W.heroes.forEach(h => gdEn(W, h, 3));
  gdOn('rx', W, r, p, src);
}
/** 現在會不會飛:會飛的害蟲變重(重力塔)就被拉到地上,地面的塔、籠子、英雄都碰得到 */
const gdFly = p => !!p.P.td.fly && !(p.st.heavy > 0);
GD.fly = gdFly;
/**
 * 共用接點(guard-tech 03):科技樹、新塔的效果往這裡加函式,遊戲在固定的時間點依序呼叫;沒有人加就什麼都不做。
 *   hit(W, t, p)        塔打到主要目標 p 之後(範圍全打的塔每隻都算;連鎖、穿透、爆炸波及的不算)
 *   cap(W, p)           害蟲 p 被捉到、算獎勵之前(身上的狀態還在)
 *   esc(W, p, o)        籠子、網子 o 被咬壞:關著的和正在咬它的害蟲 p 跑掉
 *   bite(W, p, o, dmg)  害蟲 p 咬了籠子、網子 o 一口(dmg 是這一口的力氣),還沒判斷壞了沒
 *   rx(W, r, p, src)    發生反應 r(在害蟲 p 身上,src 引起的;p、src 可能是 null)
 *   tower(W, t)         每格、每座會攻擊的塔:先把 t.dm(攻擊倍數)、t.rk(範圍倍數)、t.sk(給的狀態時間倍數)設回 1 再呼叫;t.am(攻擊間隔倍數)已經算好光環
 *   fired(W, t)         塔打了一次、t.cd 設好之後(要多打一下就把 t.cd 改小)
 *   aim(W, t, cand)     塔選目標前:回傳篩過的候選(回傳空的或不回傳 = 不篩)
 *   magic(W, h, x, y)   英雄 h 放了魔法(x、y 是點的地方)
 *   policy(W, t)        發布了政策 t(t.uses 已經扣掉)
 *   step(W, dt)         每格,捕捉之前(要直接捉走就把 p.hp 設成 0)
 *   hero(W, h)          每格、每位沒在休息的英雄:先把 h.dm(普通攻擊倍數)、h.vk(走路倍數)設回 1 再呼叫;h.am(攻擊間隔倍數)、h.uk(大絕招充能倍數)、h.bk(被咬少掉力氣的倍數)是 1,h.reg(每秒回力氣)是 0
 *   ult(W, h, x, y)     英雄 h 放了大絕招(h.en 已經歸零)
 *   tired(W, h)         英雄 h 累倒了(h.rest 已經設好;要它站起來就把 h.rest 設回 0)
 *   atk(W, n)           第 n 波攻勢開始(n 從 1 算,和畫面上的「第 n 波攻勢」一樣)
 *   brk(W)              一波攻勢打完、停下來問「要調整嗎?」(最後一波打完是過關,不呼叫)
 *   leak(W, p)          害蟲 p 碰到家門、扣心之前:有人回傳 true 就擋下來不扣心
 * @type {{hit:Function[], cap:Function[], esc:Function[], bite:Function[], rx:Function[], tower:Function[], fired:Function[], aim:Function[], magic:Function[], policy:Function[], step:Function[], hero:Function[], ult:Function[], tired:Function[], atk:Function[], brk:Function[], leak:Function[]}}
 */
GD.ON = { hit: [], cap: [], esc: [], bite: [], rx: [], tower: [], fired: [], aim: [], magic: [], policy: [], step: [], hero: [], ult: [], tired: [], atk: [], brk: [], leak: [] };
/** 科技樹給每隻害蟲的特性:{ 效果鍵: GD.TRAIT 的名字 },點了那個鍵,出場時就把特性放進 p.tr(guard_tech.js 填) */
GD.TECH_TR = {};
const gdOn = (k, ...a) => { for (const f of GD.ON[k]) f(...a); };
/**
 * 新塔共用(guard-tech 10)
 * 地上區域的新種類:W.zones 裡的 k 是這張表的鍵就照表作用(舊的霧、毒霧、霜、黏液、熱石、麻雀、重力照舊寫在 GD.step)。
 *   n 名稱;c 畫面顏色;air 飛的也算(預設不算,區域在地上);tick?(W, p, z, dt) 害蟲在區域裡每格;spd?(W, p, z) 在區域裡走路的倍數
 * @type {Object<string, {n:string, c:string, air?:boolean, tick?:Function, spd?:Function}>}
 */
GD.ZONE = {
  // 噴水塔「濕濕的霧」:一直濕(不變慢)
  mist: { n: '水霧', c: 'rgba(120,200,255,.28)', air: true, tick: (W, p) => { p.st.wet = Math.max(p.st.wet, 1); } },
  // 稻草人「驅避」:每 2.5 秒往後退 1 秒(走路的一半);退的比走的少,不會永遠走不到。兩片煙疊在一起只算一次(負負得正)
  smoke: { n: '驅避煙', c: 'rgba(150,160,110,.32)', air: true, spd: (W, p) => { if (p.repS === W.t) return 1; p.repS = W.t; if (!(W.t - p.repT < 2.5)) p.repT = W.t; return W.t - p.repT < 1 ? -.5 : 1; } }
};
const gdZoneOn = (Z, p) => Z.air || !gdFly(p);
/** 塔「累了停一下」:停 sec 秒不攻擊(和天敵塔被農藥暫停一樣用 t.pause),畫面冒 💦 */
GD.tire = (W, t, sec) => { t.pause = Math.max(t.pause, sec); t.tiredT = W.t + sec; W.ev.push({ k: 'tire', id: t.id, x: t.x, y: t.y }); };
/**
 * 塔對塔的範圍加成:塔的 stat.buff = { am?: 攻擊變快(.2 = 快 20%), dm?: 攻擊 +, sk?: 給的狀態留得久 +, to?: 只給這種塔(代號) }。
 * 範圍裡別的塔吃加成;同一種來源塔(代號一樣)有 n 座,效果 × GD.buffK(n)(每多一座 +50%,最多 2 倍),不同種相乘;暫停、累了的不給。
 */
GD.buffK = n => Math.min(2, 1 + .5 * (n - 1));
GD.ON.tower.push((W, t) => {
  if (W._bfT !== W.t) { W._bfT = W.t; W._bf = W.towers.filter(a => a.stat.buff && a.pause <= 0); }
  if (!W._bf.length) return;
  const by = {}; W._bf.forEach(a => { if (a !== t && (!a.stat.buff.to || a.stat.buff.to === t.k) && Math.hypot(a.x - t.x, a.y - t.y) <= a.stat.rng) (by[a.k] = by[a.k] || []).push(a.stat.buff); });
  Object.values(by).forEach(g => {
    const m = GD.buffK(g.length), v = k => Math.max(...g.map(B => B[k] || 0)) * m;      // 同一種:取最強的那座
    t.am /= 1 + v('am'); t.dm *= 1 + v('dm'); t.sk *= 1 + v('sk');
  });
});
/**
 * 發事件;帶 log:{n 名稱, em 圖示, what 發生了什麼, why 為什麼} 的同時記進特殊事件燈 W.log(spec §11;只在這一關,不存檔)。
 * 同一波攻勢、同一個名稱只記一筆,後面的把次數 c 加一;W.logN 每記一次加一(畫面用來亮紅點)。
 * 寫在發事件的地方、不在 GD.step 最後掃:畫面每格會清掉 W.ev,玩家按鈕放的事件會漏記。
 */
function gdEv(W, e) {
  W.ev.push(e); const g = e.log; if (!g) return e;
  const a = Math.max(1, GD.atkNo(W)), x = W.log.find(q => q.a === a && q.n === g.n);
  if (x) x.c++; else W.log.push(Object.assign({ a, c: 1 }, g));
  W.logN++; return e;
}
GD.ev = gdEv;
/** @type {Object<string, GdTrait>} 害蟲特性表(guard_trait.js 填);出場時把 td.traits 裡有定義的放進 p.tr */
GD.TRAIT = {};
/** 害蟲身上有沒有哪個特性對 k(bite、seen)說「不」 */
const gdNo = (W, p, k, o) => p.tr.some(T => T[k] && T[k](W, p, o) === false);
/** 重力區:pull 每秒往中間拉幾像素;weak 中間三分之一沒力氣;crush 中間的停 1 秒(同一隻 3 秒一次) */
const GD_GRAV = { grav: {}, hole: { pull: 40 }, bhole: { pull: 60, weak: 1 }, crush: { pull: 40, crush: 1 } };
const gdIn = (W, p, k) => W.zones.find(z => (!k || z.k === k) && Math.hypot(p.x - z.x, p.y - z.y) < z.r);
function gdZone(W, k, x, y, r, t) { const z = W.zones.find(q => q.k === k && Math.hypot(q.x - x, q.y - y) < 20); if (z) { z.t = Math.max(z.t, t); z.r = Math.max(z.r, r); return z; } const n = { k, x, y, r, t, t0: t }; W.zones.push(n); return n; }
const gdNear = (W, p, r, f) => W.pests.filter(q => q !== p && !q.gone && q.hp > 0 && Math.hypot(q.x - p.x, q.y - p.y) < r && (!f || f(q)));
function gdPush(W, p, n) { if (!gdFly(p) && W.t - p.st.pushed > 2) { p.d = Math.max(0, p.d - n); p.st.pushed = W.t; } }      // 2 秒內只推一次,疊很多座也不會永遠走不到

/** 對害蟲 p 造成 dmg 點傷害並給狀態 el(反應在這裡發生)。src:塔(有 src.stat 數值)、英雄或 null */
/** 打一下:攻擊方有好幾個元素(els)時,傷害平均分給每個元素,各自觸發狀態;els 參數可以直接指定(英雄魔法、大絕招用) */
function gdHit(W, p, dmg, el, src, els) {
  const E = els || (src && ((src.stat && src.stat.el === el && src.stat.els) || (src.D && src.D.el === el && src.D.els)));
  if (E && E.length > 1) E.forEach(e => gdHit1(W, p, dmg / E.length, e, src)); else gdHit1(W, p, dmg, el, src);
}
function gdHit1(W, p, dmg, el, src) {
  if (p.gone) return;
  p.hitT = W.t;      // 被影響了:不會長大
  const s = p.st, rx = W.mod.rx, P = p.P.td, ctrl = W.mod.ctrl, plant = !!P.plant, Q = src && src.stat, fx = Q ? Q.fx : null, du = Q ? Q.dur * (src.sk || 1) : 1;
  const was = { frozen: s.frozen > 0, wet: s.wet > 0, sticky: s.sticky > 0 };
  let m = 1;
  switch (el) {
    case 'water':
      if (s.heat > 0 && !s.frozen) { s.heat = 0; gdZone(W, 'fog', p.x, p.y, 60, 4 * rx); gdReact(W, 'steam', p.x, p.y, p, src); }
      else s.wet = Math.max(s.wet, 4 * du); break;
    case 'cold':
      if (s.wet > 0) { s.wet = 0; s.frozen = 2.5 * rx * du; s.frzPre = GD.FRZ.pre * GD.FRZ.wetK; s.cold = 0; gdReact(W, 'freeze', p.x, p.y, p, src); }
      else if (!s.frozen) { s.cold = Math.max(s.cold, 2 * du); if (fx && fx.has('flash') && W.t - s.flashT > 2.5) { s.frozen = .8; s.frzPre = GD.FRZ.pre; s.flashT = W.t; } }
      break;
    case 'heat':
      if (s.frozen > 0) { s.frozen = 0; s.wet = 3; m = .5; gdReact(W, 'melt', p.x, p.y, p, src); break; }      // 熱拿去融冰,傷害變小;冰化成水,變回濕
      if (s.wet > 0) { s.wet = 0; gdZone(W, 'fog', p.x, p.y, 60, 4 * rx); gdNear(W, p, 60).forEach(q => { q.st.heat = Math.max(q.st.heat, 2 * rx); }); gdReact(W, 'steam', p.x, p.y, p, src); }
      if (s.sticky > 0) { s.sticky = 0; s.glued = 0; gdReact(W, 'glue', p.x, p.y, p, src); }
      s.heat = Math.max(s.heat, 3 * du);
      if (fx && fx.has('spread')) gdNear(W, p, 50).forEach(q => { q.st.heat = Math.max(q.st.heat, 2); });
      break;
    case 'elec':
      if (s.lure > 0) { m = 2 * rx; gdReact(W, 'zapper', p.x, p.y, p, src); }
      if (s.wet > 0) {
        const qs = gdNear(W, p, 120, q => q.st.wet > 0).slice(0, 5);
        qs.forEach(q => { q.hp -= dmg * rx; q.st.stun = Math.max(q.st.stun, .3); W.ev.push({ k: 'zap', x: p.x, y: p.y, x2: q.x, y2: q.y }); });
        if (qs.length) gdReact(W, 'conduct', p.x, p.y, p, src);
      }
      s.stun = Math.max(s.stun, .3 * du); break;
    case 'wind':
      if (s.heat > 0) { const qs = gdNear(W, p, 70); qs.forEach(q => { q.st.heat = 3; }); if (qs.length) gdReact(W, 'hotwind', p.x, p.y, p, src); }
      { const z = W.zones.find(q => !q.blown && !GD_GRAV[q.k] && Math.hypot(p.x - q.x, p.y - q.y) < q.r); if (z) { z.blown = 1; z.r *= 1.5; z.t *= .6; gdReact(W, 'scatter', z.x, z.y, p, src); } }
      if (fx && fx.has('spin')) s.lost = Math.max(s.lost, 1);
      break;
    case 'sticky':
      if (gdFly(p) && !(Q && Q.air)) break;
      if (s.heat > 0) { gdReact(W, 'glue', p.x, p.y, p, src); break; }      // 膠遇熱變軟,黏不住
      if (fx && fx.has('stop') && !was.sticky) s.glued = 1;
      s.sticky = Math.max(s.sticky, 3 * du); break;
    case 'light':
      if (s.lost > 0) { s.lost = 0; gdReact(W, 'cancel', p.x, p.y, p, src); break; }
      if ((P.traits || []).includes('photo')) { s.lure = Math.max(s.lure, 1.2 * du); s.lureD = src && src.x != null && src.stat ? GD.near(W.routes[p.ri], src.x, src.y).d : null; }      // 被燈光吸過來:往塔旁邊的路上走(沒有塔的燈光:原地停住)
      else if (fx && fx.has('blind')) s.lost = Math.max(s.lost, .8 * ctrl);
      break;
    case 'dark':
      if (s.lure > 0) { s.lure = 0; gdReact(W, 'cancel', p.x, p.y, p, src); break; }
      if (plant) s.shade = Math.max(s.shade, 3 * du); else s.lost = Math.max(s.lost, 1.2 * ctrl * du); break;
    case 'poison':
      s.weak = Math.max(s.weak, 4 * du); gdZone(W, 'poison', p.x, p.y, 50, 3);
      if (fx && fx.has('carry')) p.toxT = 4;      // 沾毒:帶著毒霧走
      if (!(fx && fx.has('safe')) && !W.tk.balance) W.towers.forEach(t => { if (t.k === 'natural' && t.pause <= 0 && Math.hypot(t.x - p.x, t.y - p.y) < 100) { t.pause = 3; gdReact(W, 'harm', t.x, t.y, p, src); } });      // 農藥也會傷害益蟲
      break;
    case 'weak': s.weak = Math.max(s.weak, 4 * du); break;
    case 'grav': s.heavy = Math.max(s.heavy, 2 * du); break;      // 變重:走得慢,會飛的掉到地上
    case 'scare': if (!plant) s.fear = Math.max(s.fear, 1.5 * ctrl * du); break;      // 嚇一跳:走得慢,會飛的更慢
    case 'phero': if (P.cls === 'insect') s.bait = Math.max(s.bait, 1.2 * du); break;      // 費洛蒙只對昆蟲有用
    case 'natural':
      if ((P.weak || []).includes('natural')) m = W.mod.natural; break;
    case 'music':
      if (plant || s.frozen > 0 || s.sleep > 0) break;
      s.dance = Math.max(s.dance, (1.5 * ctrl * Math.pow(.5, s.danceN) + (fx && fx.has('encore') ? .8 : 0)) * (src && src.lv ? 1 + (src.lv - 1) * .2 : 1));
      s.danceN++; s.danced = W.t; if (fx && fx.has('waltz')) s.mfx = { waltz: 1 }; break;
    case 'sleep':
      if (plant) break;
      {
        let d = 4 * ctrl * du * Math.max(.125, Math.pow(.6, s.sleepN)) * (src && src.lv ? 1 + (src.lv - 1) * .25 : 1);
        if (fx && fx.has('deep') && s.sleepN === 0) d *= 2;
        if (s.dance > 0 || W.t - s.danced < 2) { d *= 1.5; gdReact(W, 'tired', p.x, p.y, p, src); }
        s.sleep = Math.max(.5, d); s.sleepN++;
        if (fx) s.sfx = { startle: fx.has('startle'), scare: fx.has('scare'), bump: fx.has('bump') };
        if (fx && fx.has('yawn')) gdNear(W, p, 60, q => q.st.sleep <= 0 && !q.P.td.plant).forEach(q => { q.st.sleep = 1; });
      }
      break;
  }
  if (Q && Q.el2) gdHit(W, p, 0, Q.el2, null);
  if (Q && Q.push) gdPush(W, p, Q.push);
  if (Q) { const V = Q.vs, tr = P.traits || []; if (V.fly && P.fly) m *= V.fly; if (V.shell && tr.includes('shell')) m *= V.shell; if (V.insect && P.cls === 'insect') m *= V.insect; if (V.plant && plant) m *= V.plant; if (V.frozen && was.frozen) m *= V.frozen; if (V.wet && was.wet) m *= V.wet; if (V.sticky && was.sticky) m *= V.sticky; }
  if (s.shade > 0) m *= 2;
  if ((P.traits || []).includes('shell') && el !== 'heat') m *= .7;
  if (was.frozen && el !== 'heat') m *= 1 + rx;      // 凍住的時候被打更痛
  for (const T of p.tr) if (T.hit) m = T.hit(W, p, el, m, src);
  let dd = dmg * m;
  if (dd > 0) {      // 元素抗性(預設 1)、物理／魔法／真實拆開算(沒有攻擊方 = 真實傷害)
    if (el && P.res && P.res[el] != null) dd *= P.res[el];
    const A = src && (src.stat && src.stat.sh ? src.stat : src.D);
    if (A) dd = GD.hurt(dd, A.sh || GD.shares(A), A, P);
  }
  if (dd > 0 && s.sleep > 0 && el !== 'sleep') {      // 睡著被打到就醒
    if (s.sfx && s.sfx.startle) dd *= 2;
    if (s.sfx && s.sfx.scare) gdNear(W, p, 70).forEach(q => gdPush(W, q, 30));
    s.sleep = 0; s.sfx = null;
  }
  if (dd > 0) p.hp -= dd;
}
GD.hit = gdHit;
// 打到後分裂(splash.<塔>):旁邊幾隻給一樣的狀態,不扣力氣
GD.ON.hit.push((W, t, p) => {
  const n = W.tk['splash.' + t.k]; if (!n || !t.stat.el) return;
  gdNear(W, p, 70, q => gdOk(t.stat, q, W, t)).slice(0, n).forEach(q => { gdHit(W, q, 0, t.stat.el, null); W.ev.push({ k: 'splash', x: p.x, y: p.y, x2: q.x, y2: q.y, el: t.stat.el }); });
});
// 電圍籬、雷鳴花園(帶電的花園鰻):咬下去會被電
GD.ON.bite.push((W, p, o) => { const t = W.towers.find(q => q.id === o.tid); if (o.shock && (o.wall || (t && GD.powered(W, t)))) gdHit(W, p, 6, 'elec', null); });

/* ---------- 每一步 ---------- */
function gdSpawn(W, id, ri) {
  const P = W.PD[id]; if (!P) return;
  const R = W.routes[ri || 0], [x, y] = GD.at(R, 0);
  const hp = P.td.hp * W.hpK, p = { uid: ++W.uid, id, P, ri: ri || 0, d: 0, x, y, hp, max: hp, st: gdSt0(), eng: null, acd: 0, trap: null, trapT: 0, hitT: -9, calm: 0, grow: 1,
    tr: (P.td.traits || []).map(k => GD.TRAIT[k]).concat(Object.keys(GD.TECH_TR).filter(k => W.tk[k]).map(k => GD.TRAIT[GD.TECH_TR[k]])).filter(Boolean) };
  if (W.t < W.quarT) p.st.check = 3;      // 檢疫站發布中:剛進來的先停下來被檢查
  W.pests.push(p);
  for (const T of p.tr) if (T.spawn) T.spawn(W, p);
  W.ev.push({ k: 'spawn', id });
}
GD.spawn = gdSpawn;      // 驗證用
function gdWave(W) {
  W.wave++; const wv = W.L.waves[W.wave]; W.night = !!wv.night;
  wv.g.forEach(([id, n, gap = 1.2, delay = 0, ri = 0]) => { for (let i = 0; i < n; i++) W.queue.push({ at: W.t + delay + i * gap, id, ri }); });
  W.queue.sort((a, b) => a.at - b.at); W.waveT = W.L.gap || 10; W.ev.push({ k: 'wave', i: W.wave });
  if (W.wave === 0 || wv.brk) gdOn('atk', W, GD.atkNo(W));
}
const gdOk = (Q, p, W, t) => !p.gone && p.hp > 0 && (Q.air || !gdFly(p)) && !gdNo(W, p, 'seen', t);
/** 塔打一次(t.stat 是數值) */
function gdFire(W, t) {
  const Q = t.stat, rg = Q.rng * (t.rk || 1), ok = p => { if (!gdOk(Q, p, W, t)) return false; const d = Math.hypot(p.x - t.x, p.y - t.y); return d <= rg && d >= (Q.minRng || 0); };
  if (Q.power && !GD.powered(W, t)) return false;      // 要電的塔沒電就不動
  const dmg = Q.dmg * (t.dm || 1) * (Q.power && W.t < W.boostT ? 2 : 1);      // t.dm 接點 tower 給的;發電機「全力供電」
  if (t.k === 'music' || Q.pulse) {      // 音樂塔、稻草人:範圍裡的全部一起
    const ps = W.pests.filter(ok); if (!ps.length) return false;
    ps.forEach(p => {
      gdHit(W, p, dmg, Q.el, t); gdOn('hit', W, t, p);
      if (Q.fx.has('choir')) { const c = GD.near(W.routes[p.ri], t.x, t.y).d; if (p.d > c) p.d = Math.max(c, p.d - 25); }      // 大合唱:走過頭的拉回中間
    });
    if (Q.zone) { const n = W.routes.map(R => GD.near(R, t.x, t.y)).sort((a, b) => a.dist - b.dist)[0]; gdZone(W, Q.zone[0], n.x, n.y, Q.zone[1], Q.zone[2]); }      // 艾草煙燻、蚊香:煙在路上
    W.ev.push({ k: 'pulse', x: t.x, y: t.y, r: rg, el: Q.el }); return true;
  }
  let cand = W.pests.filter(ok); if (!cand.length) return false;
  for (const f of GD.ON.aim) { const c = f(W, t, cand); if (c && c.length) cand = c; }
  if (t.k === 'sleep' && cand.some(p => p.st.sleep <= 0)) cand = cand.filter(p => p.st.sleep <= 0);      // 睡眠塔先找醒著的
  const tgs = cand.sort((a, b) => b.d - a.d).slice(0, Q.tg);      // 走最遠的那幾隻
  tgs.forEach(tg => {
    W.ev.push({ k: 'shot', tid: t.id, x: t.x, y: t.y, x2: tg.x, y2: tg.y, el: Q.el });
    if (Q.aoe) W.pests.filter(p => gdOk(Q, p, W, t) &&Math.hypot(p.x - tg.x, p.y - tg.y) <= Q.aoe).forEach(p => gdHit(W, p, dmg, Q.el, t));
    else gdHit(W, tg, dmg, Q.el, t);
    gdOn('hit', W, t, tg);
    if (Q.chain) { let at = tg; const hit = new Set([tg]); for (let i = 0; i < Q.chain; i++) { const q = gdNear(W, at, 90, q => !hit.has(q) && gdOk(Q, q, W, t))[0]; if (!q) break; hit.add(q); W.ev.push({ k: 'zap', x: at.x, y: at.y, x2: q.x, y2: q.y }); gdHit(W, q, dmg * .7, Q.el, t); at = q; } }
    if (Q.pierce) W.pests.filter(p => p !== tg && p.ri === tg.ri && gdOk(Q, p, W, t) &&p.d < tg.d && p.d > tg.d - 90).slice(0, Q.pierce).forEach(p => gdHit(W, p, dmg * .7, Q.el, t));
    if (Q.zone) gdZone(W, Q.zone[0], tg.x, tg.y, Q.zone[1], Q.zone[2]);
  });
  if (Q.tp && W.t - (t.tpT || -9) >= 4) {      // 傳送門:每 4 秒把走最遠的傳回後面(同一隻 5 秒內不再傳)
    const [n, back] = Q.tp, ps = cand.filter(p => !p.trap && W.t - p.st.tpT > 5).slice(0, n);
    ps.forEach(p => { const x0 = p.x, y0 = p.y; p.d = Math.max(0, p.d - back); [p.x, p.y] = GD.at(W.routes[p.ri], p.d); p.st.tpT = W.t; p.eng = null; if (Q.fx.has('maze')) p.st.lost = Math.max(p.st.lost, 1.2); W.ev.push({ k: 'tele', x: x0, y: y0, x2: p.x, y2: p.y }); });
    if (ps.length) t.tpT = W.t;
  }
  return true;
}
GD.step = W => {
  if (W.won || W.lost) return;
  const dt = GD.DT; W.t += dt; if (W.ev.length > 500) W.ev.splice(0, W.ev.length - 500);      // 畫面每格會把事件拿走;node 驗證時不拿,避免越堆越多
  if (W.spd > 1 && !W.brk) W.accel += dt * (W.spd - 1) / .25;      // 「要調整嗎?」停著的時候不算加速秒數
  // 波次:這一波都出來了,倒數到 0 就放下一波;下一波是新的攻勢,就等場上清空後停下來問「要調整嗎?」
  if (!W.brk && !W.queue.length && W.wave < W.L.waves.length - 1) {
    if (W.L.waves[W.wave + 1].brk) { if (!W.pests.length) { W.brk = true; gdOn('brk', W); } }
    else { W.waveT -= dt; if (W.waveT <= 0) gdWave(W); }
  }
  while (W.queue.length && W.queue[0].at <= W.t) { const q = W.queue.shift(); gdSpawn(W, q.id, q.ri); }
  // 區域(霧、毒霧、霜、黏液、熱石)
  W.zones.forEach(z => { z.t -= dt; }); W.zones = W.zones.filter(z => z.t > 0);
  // 光環:發電的風車讓範圍裡的塔打得快(音樂塔家族的加成在 guard_tech.js 的 tower、hero 接點)
  const auras = W.towers.filter(a => a.pause <= 0 && a.stat.aura);
  W.towers.forEach(t => { t.am = 1; auras.forEach(a => { if (a !== t && Math.hypot(a.x - t.x, a.y - t.y) <= a.stat.rng) t.am = Math.min(t.am, a.stat.aura); }); });
  W.heroes.forEach(h => { h.am = 1; h.reg = 0; h.uk = 1; h.bk = 1; });
  // 英雄:走向集合點;沒力氣就回家休息
  const home = W.M.home;
  W.heroes.forEach(h => {
    if (h.mcd > 0) h.mcd -= dt; if (h.inv > 0) h.inv -= dt;
    if (h.rest > 0) { h.rest -= dt; h.x = home[0]; h.y = home[1]; if (h.rest <= 0) h.hp = h.D.hp; return; }
    h.dm = 1; h.vk = 1; gdOn('hero', W, h);
    if (h.regT > 0) { h.regT -= dt; h.hp = Math.min(h.D.hp, h.hp + h.D.hp / 5 * dt); }      // 再生:5 秒回滿
    if (h.guardT > 0) { h.guardT -= dt; h.hp = Math.min(h.D.hp, h.hp + 8 * dt); }      // 水中守護
    const dx = h.rx - h.x, dy = h.ry - h.y, d = Math.hypot(dx, dy), v = (h.D.mv || GD.HERO_SPD) * h.D.spd * h.vk * dt;
    if (d > 1) { h.x += dx / d * Math.min(v, d); h.y += dy / d * Math.min(v, d); }
  });
  W.objs.forEach(o => { if (o.ttl != null) o.ttl -= dt; }); W.objs.filter(o => o.ttl != null && o.ttl <= 0).forEach(o => gdObjDel(W, o));      // 整片花園:時間到縮回沙裡
  // 籠子:路上走進來的地面害蟲被關住(還有空位的話)
  W.objs.forEach(o => {
    if (o.k !== 'cage' || o.rest > 0) return;
    for (const p of W.pests) {
      if (o.held.length >= o.cap) break;
      if (!p.gone && p.hp > 0 && !p.trap && !gdFly(p) && p.ri === o.ri && Math.abs(p.d - o.d) < o.cr) { p.trap = o; p.trapT = o.capT; p.eng = null; o.held.push(p); W.ev.push({ k: 'trap', x: o.x, y: o.y }); }
    }
  });
  // 害蟲
  W.pests.forEach(p => {
    const s = p.st, P = p.P.td, danced = s.dance > 0;
    for (const k of GD_TICK) if (s[k] > 0) s[k] = Math.max(0, s[k] - dt);
    if (s.frzPre > 0) s.frzPre = Math.max(0, s.frzPre - dt);
    if (danced && s.dance <= 0 && s.mfx) { if (s.mfx.waltz) s.lost = Math.max(s.lost, 1); s.mfx = null; }      // 跳完舞:圓舞曲往回走
    if (s.heat > 0) p.hp -= GD.DOT.heat * dt;
    if (s.weak > 0) p.hp -= ((P.traits || []).includes('shell') ? GD.DOT.weakShell : GD.DOT.weak) * dt;      // 沒力氣:慢慢扣;有殼的縮進殼裡,扣得比較慢
    let inZ = false;
    W.zones.forEach(z => {
      const zd = Math.hypot(p.x - z.x, p.y - z.y); if (zd >= z.r) return;
      inZ = true; const G = GD_GRAV[z.k];
      if (G) {
        s.heavy = Math.max(s.heavy, .5);
        if (G.pull && !p.trap) { const cd = z.cd = z.cd || {}, c = cd[p.ri] != null ? cd[p.ri] : (cd[p.ri] = GD.near(W.routes[p.ri], z.x, z.y).d), dd = c - p.d; p.d += Math.sign(dd) * Math.min(Math.abs(dd), G.pull * dt); [p.x, p.y] = GD.at(W.routes[p.ri], p.d); }
        if (G.weak && zd < z.r / 3) s.weak = Math.max(s.weak, .5);
        if (G.crush && zd < 18 && W.t - s.crushT > 3) { s.stun = Math.max(s.stun, 1); s.crushT = W.t; }
        return;
      }
      if (z.k === 'poison') s.weak = Math.max(s.weak, .5); else if (z.k === 'frost' && !s.frozen) s.cold = Math.max(s.cold, .5);
      else if (z.k === 'glue' && !gdFly(p)) s.sticky = Math.max(s.sticky, .5); else if (z.k === 'hot') s.heat = Math.max(s.heat, .5);
      else if (z.k === 'flock' && P.cls === 'insect') p.hp -= GD.DOT.flock * dt;      // 麻雀成群啄昆蟲
      else { const Z = GD.ZONE[z.k]; if (Z && Z.tick && gdZoneOn(Z, p)) Z.tick(W, p, z, dt); }      // 新的區域種類照表
    });
    if (p.hp <= 0) return;
    for (const T of p.tr) if (T.tick) T.tick(W, p, dt);
    // 長大:沒被打到、沒有狀態、不在區域裡、沒被關或擋住,滿 GD.GROW.t 秒就開始長大(被影響就停,不縮回去)
    if (inZ || p.trap || p.eng || W.t - p.hitT < .1 || GD_TICK.some(k => s[k] > 0)) p.calm = 0;
    else if ((p.calm += dt) > GD.GROW.t && p.grow < GD.GROW.max) {
      const g = Math.min(GD.GROW.max, p.grow * Math.pow(GD.GROW.k, dt)), f = g / p.grow; p.grow = g; p.hp *= f; p.max *= f;
      if (!W.grew) { W.grew = 1; W.ev.push({ k: 'grow', id: p.id, x: p.x, y: p.y }); }
    }
    if (p.trap) {      // 關在籠子裡:時間到就被送走(算捕捉)
      p.trapT -= dt; if (p.trapT <= 0) { p.hp = 0; p.trap.held = p.trap.held.filter(q => q !== p); p.trap = null; }
      return;
    }
    if (s.sleep > 0 && s.sfx && s.sfx.bump && !(W.t < p.bumpT)) {      // 夢遊亂撞:每秒撞一次旁邊的
      p.bumpT = W.t + 1; const q = gdNear(W, p, 40)[0]; if (q) { gdHit(W, q, 6, 'bump', null); W.ev.push({ k: 'bump', x: q.x, y: q.y }); }
    }
    if (p.toxT > 0) { p.toxT -= dt; gdNear(W, p, 40).forEach(q => { q.st.weak = Math.max(q.st.weak, 1); }); }      // 沾毒
    const held = s.frozen > 0 || s.stun > 0 || s.dance > 0 || s.sleep > 0 || s.glued > 0 || s.check > 0;
    const rg = P.rng || GD.ENG, mute = s.stun > 0 || s.sleep > 0 || s.dance > 0 || s.check > 0 || (s.frozen > 0 && !(s.frzPre > 0));      // 昏、睡、跳舞、被檢查、完全冰封:不能攻擊
    const fight = held && !mute && ((s.frozen > 0 && s.frzPre > 0) || (s.glued > 0 && GD.FRZ.glued > 0));      // 只是不能動(凍僵、網住):還是會打旁邊的
    // 先攻擊旁邊的英雄、擋路的網子、關著同伴的籠子(被擋住就不走)
    if (p.eng && (p.eng.rest > 0 || p.eng.inv > 0 || Math.hypot(p.eng.x - p.x, p.eng.y - p.y) > rg + 8 || p.eng.dead || (p.eng.k === 'cage' && !p.eng.held.length))) p.eng = null;
    if (!p.eng && !held) p.eng = W.heroes.find(h => h.rest <= 0 && h.inv <= 0 && !h.D.fly && Math.hypot(h.x - p.x, h.y - p.y) < rg && !gdNo(W, p, 'bite', h)) ||
      W.objs.find(o => o.rest <= 0 && (o.k === 'net' || o.held.length) && Math.hypot(o.x - p.x, o.y - p.y) < rg && !gdNo(W, p, 'bite', o)) || null;
    else if (!p.eng && fight) {      // 腳動不了但還能打:找範圍內最近的英雄、網子、籠子、有血量的塔
      let best = null, bd = 1e9; const tryO = (o, ok) => { const d = Math.hypot(o.x - p.x, o.y - p.y); if (ok && d < rg && d < bd && !gdNo(W, p, 'bite', o)) { best = o; bd = d; } };
      W.heroes.forEach(h => tryO(h, h.rest <= 0 && h.inv <= 0 && !h.D.fly)); W.objs.forEach(o => tryO(o, o.rest <= 0 && (o.k === 'net' || o.held.length))); W.towers.forEach(t => tryO(t, t.hp > 0));
      p.eng = best;
    }
    if (p.eng) {
      if (!held || fight) {
        p.acd -= dt;
        if (p.acd <= 0) {
          const e = p.eng, bd = GD.patk(P) * p.grow * (s.weak > 0 ? .5 : 1); p.acd = 1; e.hp -= (e.D && !e.tid ? GD.hurt(bd, GD.shares(P), P, e.D) : bd) * (e.bk || 1);
          if (e.paid !== undefined) { if (e.hp <= 0) { GD.wreck(W, e); p.eng = null; } } else
          if (e.tid) { gdOn('bite', W, p, e, bd); if (e.hp <= 0) { gdBreak(W, e); p.eng = null; } }      // 咬籠子、網子:反傷(電圍籬…)在 GD.ON.bite
          else if (e.hp <= 0) { e.rest = GD.REST * e.D.restK; e.hp = 0; W.ev.push({ k: 'tired', id: e.id }); gdOn('tired', W, e); }
        }
      }
      return;
    }
    if (held) return;
    let v = P.spd * W.spd;
    if (s.lure > 0) v = s.lureD != null ? Math.max(-40, Math.min(40, (s.lureD - p.d) / dt)) : 0; else if (s.lost > 0) v = -.6 * P.spd;
    else if (s.bait > 0) v = 0;
    else { if (s.cold > 0) v *= .6; if (s.sticky > 0) v *= .65; if (gdIn(W, p, 'fog')) v *= .5; if (s.fear > 0) v *= P.fly ? .5 : .8; if (s.heavy > 0) v *= .65; for (const T of p.tr) if (T.spd) v *= T.spd(W, p);
      for (const z of W.zones) { const Z = GD.ZONE[z.k]; if (Z && Z.spd && gdZoneOn(Z, p) && Math.hypot(p.x - z.x, p.y - z.y) < z.r) v *= Z.spd(W, p, z); } }
    p.d = Math.max(0, p.d + v * dt);
    const R = W.routes[p.ri];
    if (p.d >= R.len) {      // 碰到家門
      p.gone = 1;
      if (GD.ON.leak.some(f => f(W, p))) W.ev.push({ k: 'leak', id: p.id, blocked: 2 });      // 科技樹擋下來(家的護盾)
      else if (W.shield > 0) { W.shield--; W.ev.push({ k: 'leak', id: p.id, blocked: 1 }); }
      else { W.hearts = Math.round((W.hearts - (P.home || 1)) * 10) / 10; W.ev.push({ k: 'leak', id: p.id }); if (W.hearts <= 0) { W.hearts = 0; W.lost = true; W.ev.push({ k: 'lost' }); } }
      return;
    }
    [p.x, p.y] = GD.at(R, p.d);
  });
  // 塔
  W.towers.forEach(t => {
    if (t.hpM > 0 && t.hp < t.hpM) t.hp = Math.min(t.hpM, t.hp + (t.D.hpRegen || 0) * dt);      // 塔血量慢慢回
    if (t.D.pol) return;      // 政策建築不攻擊
    t.dm = 1; t.rk = 1; t.sk = 1; gdOn('tower', W, t);
    if (t.pause > 0) { t.pause -= dt; return; }
    t.cd -= dt; if (t.cd > 0) return;
    if (gdFire(W, t)) { t.cd = t.stat.rate * t.am; gdOn('fired', W, t); }
  });
  // 英雄攻擊
  W.heroes.forEach(h => {
    if (h.rest > 0) return;
    if (!W.pests.some(p => p.eng === h)) h.hp = Math.min(h.D.hp, h.hp + 2 * dt);      // 沒被攻擊時慢慢回力氣
    if (h.reg || h.D.reg0) h.hp = Math.min(h.D.hp, h.hp + (h.reg + h.D.reg0) * dt);
    h.cd -= dt; if (h.cd > 0) return;
    const tg = W.pests.filter(p => !p.gone && p.hp > 0 && Math.hypot(p.x - h.x, p.y - h.y) <= h.D.rng && Math.hypot(p.x - h.x, p.y - h.y) >= (h.D.minRng || 0) && !gdNo(W, p, 'seen', h)).sort((a, b) => (W.auto ? (b === h.tgt) - (a === h.tgt) : 0) || (b.eng === h) - (a.eng === h) || b.d - a.d)[0];      // h.tgt:自動戰鬥選的目標(guard_auto.js)
    if (!tg) return; h.cd = h.D.rate * h.am; W.ev.push({ k: 'shot', hid: h.id, x: h.x, y: h.y, x2: tg.x, y2: tg.y, el: h.D.el }); gdHit(W, tg, h.D.dmg * (h.dm || 1), h.D.el, h); h.atkN = (h.atkN || 0) + 1;
    if (h.D.chain) gdNear(W, tg, 80).slice(0, h.D.chain).forEach(q => { W.ev.push({ k: 'zap', x: tg.x, y: tg.y, x2: q.x, y2: q.y }); gdHit(W, q, h.D.dmg * .7, h.D.el, h); });      // 連續電擊
  });
  gdOn('step', W, dt);
  // 捕捉
  W.pests.forEach(p => {
    if (p.gone || p.hp > 0) return; p.gone = 1; gdOn('cap', W, p);
    if (p.trap) { p.trap.held = p.trap.held.filter(q => q !== p); p.trap = null; }      // 關在籠子裡時先被塔捉到
    const P = p.P.td; W.cap[P.cls === 'insect' ? 'insect' : 'other']++; W.capBy[p.id] = (W.capBy[p.id] || 0) + 1; W.gold += Math.round(P.reward * W.mod.gold);
    W.ev.push({ k: 'cap', id: p.id, cls: P.cls, x: p.x, y: p.y }); W.heroes.forEach(h => gdEn(W, h, 6));
  });
  W.pests = W.pests.filter(p => !p.gone);
  if (!W.lost && W.wave >= W.L.waves.length - 1 && !W.queue.length && !W.pests.length) { W.won = true; W.ev.push({ k: 'won' }); }
};

/* ---------- 星星 ---------- */
/** 第 3 顆星的條件:k react 觸發反應 n 次/react1 某種反應 r 觸發 n 次/nohero 不帶英雄/accel 加速秒數 n/towers 同時最多 max 座塔/full 心都沒掉 */
GD.star3txt = c => ({ react: () => '觸發反應 ' + c.n + ' 次', react1: () => '觸發「' + GD.REACT[c.r].n + '」' + c.n + ' 次', nohero: () => '不帶英雄過關', accel: () => '把害蟲調快,累積 ' + c.n + ' 加速秒數', towers: () => '同時最多只有 ' + c.max + ' 座塔', full: () => '一顆心都沒掉' })[c.k]();
GD.star3ok = (W, c, heroes) => ({ react: () => W.reactN >= c.n, react1: () => (W.react[c.r] || 0) >= c.n, nohero: () => !heroes, accel: () => W.accel >= c.n, towers: () => W.maxTowers <= c.max, full: () => W.hearts >= W.maxHearts })[c.k]();
/** 結算:分開算的三顆星 → { n 做到幾項, ok2 心超過一半, ok3 做到任一條件, hit3 做到的條件 } */
GD.judge = (W, heroes) => {
  const ok2 = W.hearts > W.maxHearts / 2, hit3 = (W.L.star3 || []).find(c => GD.star3ok(W, c, heroes)) || null, ok3 = !!hit3;
  const n = W.slowed ? 0 : (ok2 ? 1 : 0) + (ok3 ? 1 : 0);
  return { n, ok2: !W.slowed && ok2, ok3: !W.slowed && ok3, hit3 };
};

/* ---------- 自動建塔的玩家(驗證用,冒煙測試也用) ---------- */
/** 每個點能蓋到多少路線(每 10 像素取一點,算在 r 範圍內的點數) */
GD.coverage = (W, pts, r = 115) => pts.map(([x, y]) => W.routes.reduce((a, R) => { let n = 0; for (let d = 0; d < R.len; d += 10) { const [px, py] = GD.at(R, d); if (Math.hypot(px - x, py - y) <= r) n++; } return a + n; }, 0));
/** 每 0.5 秒想一次(now = 不等,馬上想):有空的好位置就照順序輪流蓋 kinds 裡的塔,不然升級最便宜的那座。spec:特化走哪條(例如 'a1');沒給就照塔的編號輪流。
 *  好位置:每 40 像素一格、能蓋的點,照能蓋到多少路線排序,只用覆蓋至少最好那點四成的。回傳有沒有蓋或升級 */
GD.bot = (W, kinds, spec, now) => {
  if (!W._bot) {
    const pts = []; for (let y = 40; y <= GD.H - 40; y += 40) for (let x = 40; x <= GD.W - 40; x += 40) if (GD.canBuild(W, x, y)) pts.push([x, y]);
    const cov = GD.coverage(W, pts), top = Math.max(1, ...cov);
    W._bot = { order: cov.map((c, i) => [c, pts[i]]).filter(a => a[0] >= top * .4).sort((a, b) => b[0] - a[0]).map(a => a[1]), next: 0, k: 0 };
  }
  const B = W._bot; if (!now && W.t < B.next) return false; B.next = W.t + .5;
  if (!kinds.length) return false;
  const free = W.towers.length < (W._maxT || 99) ? B.order.find(([x, y]) => GD.canBuild(W, x, y)) : null;
  if (free != null) for (let i = 0; i < kinds.length; i++) {      // 照順序輪流;輪到的太貴就先蓋買得起的那種
    const k = kinds[(B.k + i) % kinds.length]; if (W.gold < GD.cost(W, k, 1)) continue;
    if (GD.build(W, free[0], free[1], k)) { B.k += i + 1; return true; } return false;
  }
  const can = t => { const P = GD.picks(t); return t.lv < GD.maxLv(t) && (!P || P.some(x => GD.canPick(W, t, x))); };
  const up = W.towers.filter(can).sort((a, b) => GD.cost(W, a.k, a.lv + 1) - GD.cost(W, b.k, b.lv + 1))[0];
  if (!up || (free != null && W.towers.length < 3)) return false;
  const P = GD.picks(up), sp = spec || (up.id % 2 ? 'a' : 'b') + (up.id % 4 < 2 ? '1' : '2');
  let pk = null;
  if (P) { const okP = P.filter(x => GD.canPick(W, up, x)), want = up.lv === 2 ? sp[0] : up.lv === 5 ? up.p1 + sp[1] : sp; pk = okP.includes(want) ? want : okP[up.id % okP.length]; }      // 稻草人沒有 a/b:照塔的編號輪流
  return GD.upgrade(W, up, pk);
};
/** 「要調整嗎?」停下來的時候:自動玩家把錢用完(蓋、升級),再開下一波攻勢 */
GD.botBrk = (W, kinds, spec) => { if (!W.brk) return; if (kinds.length) while (GD.bot(W, kinds, spec, 1)); GD.callWave(W); };
/** 叫英雄站到某種塔旁邊的路上(第一座蓋好時走過去一次);at = { 英雄: 塔 },例 { eelA: 'light' }:橘白條紋鰻站在燈光塔旁邊電被吸過來的蟲 */
GD.heroAt = (W, at) => Object.entries(at).forEach(([id, k]) => {
  const h = W.heroes.find(q => q.id === id), t = h && !h._at && W.towers.find(q => q.k === k); if (!t) return;
  const n = W.routes.map(R => GD.near(R, t.x, t.y)).sort((a, b) => a.dist - b.dist)[0]; GD.moveHero(W, h, n.x, n.y); h._at = 1;
});
/** 跑完一整關(驗證用):回傳 { won, hearts, J, W }。heroAt:英雄站哪種塔旁邊(奇效組合要英雄幫忙時);auto:英雄自動戰鬥(要載入 guard_auto.js) */
GD.sim = (L, o = {}) => {
  const W = GD.init(L, o), kinds = o.idle ? [] : o.towers || [], heroes = (o.heroes || []).length; if (o.spd) GD.setSpeed(W, o.spd); W._maxT = o.maxT; W.auto = !!o.auto;
  for (let i = 0; i < 60 * 60 * 15 && !W.won && !W.lost; i++) { if (kinds.length) GD.bot(W, kinds, o.spec); GD.botBrk(W, kinds, o.spec); if (o.heroAt) GD.heroAt(W, o.heroAt); GD.step(W); }
  return { won: W.won, hearts: W.hearts, J: GD.judge(W, heroes), W };
};
/** 僅在網址帶有 ?debug 且 localStorage 有 GD_EDITOR_OVERRIDE 時套用編輯器即時預覽資料（不影響正式版與存檔） */
GD.applyEditorOverride = () => {
  if (typeof window === 'undefined' || typeof location === 'undefined' || !/[?&]debug(=|&|$)/.test(location.search)) return false;
  try {
    const raw = window.localStorage && window.localStorage.getItem('GD_EDITOR_OVERRIDE');
    if (!raw) return false;
    const D = JSON.parse(raw);
    if (D.TOWERS) { GD.TOWERS = D.TOWERS; GD.TOWER_KEYS = Object.keys(GD.TOWERS); }
    if (D.SPEC) GD.SPEC = D.SPEC;
    if (D.EVO9) GD.EVO9 = D.EVO9;
    if (D.TECH) GD.TECH = D.TECH;
    if (Array.isArray(D.TECH_COST)) GD.TECH_COST = D.TECH_COST;
    if (D.HEROES) GD.HEROES = D.HEROES;
    if (D.TAL) GD.TAL = D.TAL;
    if (D.AWAKE) GD.AWAKE = D.AWAKE;
    if (D.SKR) GD.SKR = D.SKR;
    if (D.REACT) GD.REACT = D.REACT;
    if (D.INTERACTIONS) GD.INTERACTIONS = D.INTERACTIONS;
    if (D.TRAIT) Object.entries(D.TRAIT).forEach(([k, v]) => { GD.TRAIT[k] = Object.assign(GD.TRAIT[k] || {}, v); });
    if (D.HIDE && GD.HIDE) Object.assign(GD.HIDE, D.HIDE);
    if (D.HERO_COMBO && GD.HERO_COMBO) Object.entries(D.HERO_COMBO).forEach(([k, v]) => { GD.HERO_COMBO[k] = Object.assign(GD.HERO_COMBO[k] || { fn: () => {} }, v); });
    if (D.COMBAT) Object.assign(GD, D.COMBAT);
    if (D.PESTD && typeof PESTS !== 'undefined') PESTS.forEach(p => { if (D.PESTD[p.id]) p.td = D.PESTD[p.id]; });
    if (Array.isArray(D.LV)) GD.LV = D.LV;
    if (Array.isArray(D.LVH)) GD.LVH = D.LVH;
    console.info('[GD] 已套用編輯器即時預覽覆蓋 (GD_EDITOR_OVERRIDE)');
    return true;
  } catch (e) { console.warn('[GD] 套用編輯器覆蓋失敗:', e); return false; }
};
