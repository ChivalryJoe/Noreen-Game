'use strict';
/* ===== 守護家園 地圖和關卡(資料;node 也會讀,給 tools/gd_check.js 驗證) =====
   困難模式:GD.LVH(第 1~6 關用 GD.hard 從普通關放大,第 7~10 關另外設計;farm3 兩條路在家門前會合)。
   地圖:routes 路線(折線,最後一點是家門口)、home 家、rally 英雄一開始站的地方、pads 能蓋塔的虛線格子、deco 空地上的裝飾(畫面用)。
   關卡:waves 每一波 { g: [[害蟲, 隻數, 間隔秒, 延遲秒, 第幾條路線]], night 晚上, brk 新的攻勢(前面停下來問「要調整嗎?」;第一波一定是) };
   ch 第幾章(普通、困難都要寫;困難模式照章開,見 guard_ui.js 的 MG_GATE.guardH);gold 開場的除害獎勵;hpK 害蟲前進力的倍率;gap 同一波攻勢裡波和波之間幾秒;big 每章最後的大挑戰;key 失敗時給的關鍵提示;hint 按 💡 的提示;
   star3 第 3 顆星的條件(做到任何一個就有,見 GD.star3txt);combo 奇效組合 [{ t 帶哪些塔(第一種是起手塔), r 會發生的反應, h 英雄要站哪種塔旁邊 }](失敗畫面提醒;gd_check 驗證過得了、前進力 ×1.2 也過得了)。 */
/** 地圖用格子畫(一格 GD.CELL = 40 像素,左上角是第 0 欄第 0 列):r 路線(每個轉彎在哪一格)、pads 虛線格子 [欄, 列, 寬, 高]、rally 英雄站的格子、deco 空地上的小東西 */
const gdMap = o => { const P = ([c, r]) => [(c + .5) * GD.CELL, (r + .5) * GD.CELL], R = o.r.map(p => p.map(P)), e = R[0][R[0].length - 1]; return { n: o.n, routes: R, home: [e[0] + 22, e[1]], rally: o.rally.map(P), pads: o.pads, deco: o.deco || ['🌼', '🌿', '🥬'], bg: o.bg || '#b6dc8f' }; };
GD.MAPS = {
  farm: gdMap({
    n: '田園', r: [[[-1, 2], [6, 2], [6, 10], [12, 10], [12, 4], [19, 4], [19, 9], [23, 9]]], rally: [[12, 7], [19, 7]],
    pads: [[2, 3, 4, 3], [2, 7, 4, 3], [7, 3, 3, 3], [7, 7, 5, 3], [7, 11, 4, 2], [13, 5, 6, 3], [13, 1, 5, 3], [20, 5, 3, 3], [16, 10, 5, 2]]
  }),
  farm2: gdMap({
    n: '田園(長長的路)', r: [[[-1, 11], [4, 11], [4, 3], [10, 3], [10, 11], [16, 11], [16, 4], [23, 4]]], rally: [[10, 7], [16, 8]],
    pads: [[0, 8, 4, 3], [0, 4, 4, 3], [5, 4, 5, 3], [5, 8, 5, 3], [5, 0, 5, 3], [11, 4, 5, 3], [11, 8, 5, 3], [17, 5, 4, 3], [17, 1, 4, 3], [17, 9, 3, 3]]
  }),
  farm3: gdMap({
    n: '田園(兩條路)', r: [[[-1, 1], [5, 1], [5, 4], [11, 4], [11, 1], [17, 1], [17, 6], [23, 6]], [[-1, 12], [5, 12], [5, 9], [11, 9], [11, 12], [17, 12], [17, 6], [23, 6]]], rally: [[11, 3], [11, 10]],
    pads: [[1, 2, 4, 3], [6, 1, 5, 3], [6, 5, 5, 4], [12, 2, 5, 3], [12, 5, 5, 4], [18, 3, 4, 3], [18, 7, 4, 3], [1, 9, 4, 3], [6, 10, 5, 3], [12, 9, 5, 3]]
  })
};
GD.LV = [
  {
    ch: 1, t: '害蟲沿著路走向小鰻的家。點虛線格子蓋塔,把牠們捉起來!', map: 'farm', gold: 220, hpK: .9,
    waves: [
      { g: [['giantsnail', 3, 3]] },
      { g: [['giantsnail', 4, 2.5]] },
      { g: [['armyworm', 6, 1.2]], night: 1, brk: 1 },
      { g: [['giantsnail', 5, 2]] },
      { g: [['armyworm', 8, 1], ['giantsnail', 2, 3, 4]], night: 1, brk: 1 }
    ],
    key: '把塔蓋在路轉彎的地方,一座塔就能照顧兩段路。害蟲沒人管會長大,所以每一段路都要有塔照顧到。',
    hint: '先在中間轉彎旁邊蓋兩座塔,再按「▶ 開始」。每一波攻勢打完會停下來問「要調整嗎?」,這時候用除害獎勵蓋塔、升級。小鰻站在路上可以擋住害蟲。',
    combo: [{ t: ['water'], r: 'conduct', h: { eelA: 'water' } }, { t: ['heat'] }],
    star3: [{ k: 'react', n: 5 }, { k: 'towers', max: 3 }, { k: 'accel', n: 60 }]
  },
  {
    ch: 1, t: '晚上會有很多斜紋夜盜蟲。燈光把牠吸過來,再電一下,就是「捕蚊燈」!', map: 'farm', gold: 220,
    waves: [
      { g: [['armyworm', 6, 1.2]], night: 1 },
      { g: [['armyworm', 8, 1]], night: 1 },
      { g: [['giantsnail', 3, 2.5]], brk: 1 },
      { g: [['armyworm', 10, .9]], night: 1 },
      { g: [['armyworm', 12, .8], ['giantsnail', 2, 3, 5]], night: 1, brk: 1 },
      { g: [['armyworm', 16, .7]], night: 1 }
    ],
    key: '帶燈光塔把斜紋夜盜蟲吸過來,再叫橘白條紋鰻站在燈光旁邊電牠,打牠兩倍力氣。',
    hint: '出發時帶燈光塔,蓋在轉彎旁邊;點橘白條紋鰻,再點燈光塔旁邊的路,叫牠站過去。夜盜蟲被光吸過來,一電就是兩倍力氣。生態派的天敵塔對夜盜蟲也很有效。',
    combo: [{ t: ['light'], r: 'zapper', h: { eelA: 'light' } }, { t: ['natural'] }],
    star3: [{ k: 'react1', r: 'zapper', n: 5 }, { k: 'towers', max: 4 }, { k: 'accel', n: 120 }]
  },
  {
    ch: 1, t: '非洲大蝸牛的殼很硬,只有熱不怕殼。濕濕的害蟲碰到冷,會結冰喔!', map: 'farm', gold: 240, hpK: .95,
    waves: [
      { g: [['giantsnail', 5, 2]] },
      { g: [['giantsnail', 7, 1.8]] },
      { g: [['armyworm', 12, .8]], night: 1, brk: 1 },
      { g: [['giantsnail', 9, 1.6]] },
      { g: [['giantsnail', 6, 2], ['armyworm', 10, .8, 3]], night: 1, brk: 1 },
      { g: [['giantsnail', 11, 1.4]] },
      { g: [['giantsnail', 8, 1.6], ['armyworm', 14, .7, 4]], night: 1, brk: 1 }
    ],
    key: '大蝸牛的殼擋得住大部分攻擊,但是擋不住熱:多蓋火焰塔。',
    hint: '大蝸牛走得很慢、殼很硬:出發時帶火焰塔,熱不怕殼。把塔蓋在路轉彎的地方,一座塔就能照顧兩段路。',
    combo: [{ t: ['heat'] }, { t: ['water'], r: 'conduct', h: { eelA: 'water' } }],
    star3: [{ k: 'nohero' }, { k: 'towers', max: 5 }, { k: 'accel', n: 180 }]
  },
  {
    ch: 1, t: '新的路線:路變長了,彎也變多。塔升到第 3 級,可以選一種「特化」!', map: 'farm2', gold: 260, hpK: 1.42,
    waves: [
      { g: [['armyworm', 10, 1]], night: 1 },
      { g: [['giantsnail', 6, 1.8]] },
      { g: [['armyworm', 14, .7]], night: 1, brk: 1 },
      { g: [['giantsnail', 10, 1.3]] },
      { g: [['giantsnail', 6, 1.6], ['armyworm', 12, .7, 3]], night: 1, brk: 1 },
      { g: [['giantsnail', 14, 1.1]] },
      { g: [['giantsnail', 12, 1.1], ['armyworm', 16, .6, 4]], night: 1, brk: 1 }
    ],
    key: '噴水塔加閃電塔:濕濕的害蟲會導電,一次電好幾隻。火焰塔加噴水塔也很好用,會冒出蒸氣霧。',
    hint: '在中間兩個轉彎各蓋一座塔,先升到第 3 級:噴水塔選「灑水器」、閃電塔選「連鎖閃電」,濕的害蟲一次電好幾隻。',
    combo: [{ t: ['water', 'elec'], r: 'conduct' }, { t: ['heat', 'water'], r: 'steam' }, { t: ['heat','oil'], r: 'burn' }],
    star3: [{ k: 'react', n: 20 }, { k: 'towers', max: 5 }, { k: 'accel', n: 200 }]
  },
  {
    ch: 1, t: '害蟲越來越多了!試試看不同的特化組合。', map: 'farm', gold: 270, hpK: 1.43,
    waves: [
      { g: [['armyworm', 14, .8]], night: 1 },
      { g: [['giantsnail', 8, 1.4]] },
      { g: [['armyworm', 20, .55]], night: 1, brk: 1 },
      { g: [['giantsnail', 14, 1]] },
      { g: [['giantsnail', 10, 1.2], ['armyworm', 16, .6, 2]], night: 1, brk: 1 },
      { g: [['giantsnail', 18, .9]] },
      { g: [['armyworm', 28, .45]], night: 1, brk: 1 },
      { g: [['giantsnail', 18, .9], ['armyworm', 20, .5, 3]], night: 1 }
    ],
    key: '火焰塔加風車塔:風把熱吹開,旁邊的害蟲一起熱起來,這就是熱風。',
    hint: '火焰塔加噴水塔會變成蒸氣霧,霧裡的害蟲走得很慢;再蓋一座風車塔把熱吹開,旁邊的害蟲一起熱起來。',
    combo: [{ t: ['heat', 'wind'], r: 'hotwind' }, { t: ['heat', 'water'], r: 'steam' }],
    star3: [{ k: 'react1', r: 'steam', n: 10 }, { k: 'react1', r: 'hotwind', n: 6 }, { k: 'accel', n: 260 }]
  },
  {
    ch: 1, t: '第一章大挑戰:斜紋夜盜蟲和非洲大蝸牛一起大進攻!', map: 'farm2', gold: 300, hpK: 1.25, big: 1,
    waves: [
      { g: [['armyworm', 14, .8]], night: 1 },
      { g: [['giantsnail', 10, 1.3]] },
      { g: [['armyworm', 24, .5]], night: 1, brk: 1 },
      { g: [['giantsnail', 16, .9]] },
      { g: [['giantsnail', 10, 1], ['armyworm', 20, .5, 2]], night: 1, brk: 1 },
      { g: [['giantsnail', 22, .8]] },
      { g: [['armyworm', 34, .4]], night: 1, brk: 1 },
      { g: [['giantsnail', 18, .8], ['armyworm', 24, .45, 3]], night: 1 },
      { g: [['giantsnail', 26, .7]], brk: 1 },
      { g: [['giantsnail', 22, .7], ['armyworm', 28, .4, 2]], night: 1 }
    ],
    key: '大挑戰要兩種塔一起用:火焰塔配風車塔(熱風),或火焰塔配噴水塔(蒸氣霧)。',
    hint: '大蝸牛和夜盜蟲一起來。火焰塔不怕殼,一定要帶;再配風車塔把熱吹開,或配噴水塔冒出蒸氣霧。小鰻站在家門前的最後一個轉彎幫忙擋。',
    combo: [{ t: ['heat', 'wind'], r: 'hotwind' }, { t: ['heat', 'water'], r: 'steam' }, { t: ['heat','oil'], r: 'burn' }],
    star3: [{ k: 'react', n: 40 }, { k: 'towers', max: 6 }, { k: 'full' }, { k: 'accel', n: 320 }]
  }
];

/** 困難第 1~6 關:用普通關放大。k 前進力倍率(再乘上普通關的 hpK)、n 每群隻數倍率(間隔跟著縮短)、gold 開場獎勵;最後多一波攻勢(把普通關最後一波攻勢再放大一次) */
GD.hard = (L, o) => {
  const sc = (w, n) => Object.assign({}, w, { g: w.g.map(([id, c, gap, d, r]) => [id, Math.ceil(c * n), Math.round(gap / n * 100) / 100, d || 0, r || 0]) });
  const A = GD.atk(L), last = L.waves.slice(A[A.length - 1]).map((w, i) => Object.assign(sc(w, o.n * 1.2), i ? {} : { brk: 1 }));
  return Object.assign({}, L, { hard: 1, hpK: (L.hpK || 1) * o.k, gold: o.gold, waves: L.waves.map(w => sc(w, o.n)).concat(last) }, o.x);
};
GD.LVH = ((S, A) => [      // S 大蝸牛、A 夜盜蟲(只在這裡面用;S 在網頁裡是存檔,不能用全域的)
  GD.hard(GD.LV[0], { k: 1.9, n: 1.4, gold: 300, x: { t: '困難第 1 關:害蟲更多、更有力氣,還多一波攻勢!', combo: [{ t: ['heat', 'wind'], r: 'hotwind' }, { t: ['water', 'elec', 'heat'], r: 'conduct' }, { t: ['heat','wind','rock'], r: 'hotwind' }],
    key: '害蟲更多、更有力氣:兩三種塔一起用。火焰塔加風車塔會變成熱風;噴水塔加閃電塔,濕的害蟲會導電。',
    hint: '出發時帶火焰塔和風車塔,蓋在路轉彎的地方。風把熱吹開,旁邊的害蟲一起熱起來。攻勢打完記得用除害獎勵升級。', star3: [{ k: 'react', n: 20 }, { k: 'react1', r: 'hotwind', n: 30 }, { k: 'accel', n: 120 }] } }),
  GD.hard(GD.LV[1], { k: 2.4, n: 1.4, gold: 300, x: { t: '困難第 2 關:夜盜蟲成群結隊來了!', combo: [{ t: ['natural', 'heat', 'wind'], r: 'hotwind' }, { t: ['heat', 'wind'], r: 'hotwind' }, { t: ['heat','oil'], r: 'burn' }],
    key: '夜盜蟲又多又有力氣:天敵塔專吃夜盜蟲,再配火焰塔加風車塔(熱風),一次燙好幾隻。',
    hint: '出發時帶天敵塔、火焰塔、風車塔。天敵塔沿著路蓋,火焰塔和風車塔蓋在一起,熱風會把旁邊的害蟲一起燙到。',
    star3: [{ k: 'react1', r: 'hotwind', n: 20 }, { k: 'towers', max: 6 }, { k: 'accel', n: 160 }] } }),
  GD.hard(GD.LV[2], { k: 1.5, n: 1.4, gold: 320, x: { t: '困難第 3 關:大蝸牛的殼更硬了,熱和反應一起上!', combo: [{ t: ['heat', 'wind'], r: 'hotwind' }, { t: ['heat','wind','oil'], r: 'hotwind' }],
    key: '大蝸牛的殼擋得住大部分攻擊,但是擋不住熱:多蓋火焰塔,再配風車塔把熱吹開(熱風)。', star3: [{ k: 'nohero' }, { k: 'react1', r: 'hotwind', n: 30 }, { k: 'accel', n: 220 }] } }),
  GD.hard(GD.LV[3], { k: 1.5, n: 1.3, gold: 340, x: { t: '困難第 4 關:長長的路,害蟲多了好幾倍!', combo: [{ t: ['heat', 'wind', 'water'], r: 'hotwind' }, { t: ['heat', 'water', 'elec', 'wind'], r: 'steam' }, { t: ['heat','wind','water','monitor'], r: 'hotwind' }],
    key: '火焰塔、風車塔、噴水塔一起用:熱風燙一片,蒸氣霧讓害蟲走得慢。再加閃電塔,濕的害蟲會導電。',
    hint: '火焰塔和風車塔蓋在一起(熱風),旁邊再蓋噴水塔冒蒸氣霧。塔升到第 3 級可以選特化。', star3: [{ k: 'react', n: 60 }, { k: 'towers', max: 8 }, { k: 'accel', n: 260 }] } }),
  GD.hard(GD.LV[4], { k: 1.5, n: 1.3, gold: 360, x: { t: '困難第 5 關:各種反應一起用!', combo: [{ t: ['heat', 'wind'], r: 'hotwind' }, { t: ['heat', 'wind', 'water'], r: 'hotwind' }, { t: ['heat','wind','oil','monitor'], r: 'hotwind' }], star3: [{ k: 'react1', r: 'steam', n: 30 }, { k: 'react1', r: 'hotwind', n: 20 }, { k: 'accel', n: 300 }] } }),
  GD.hard(GD.LV[5], { k: 1.5, n: 1.3, gold: 380, x: { t: '困難第 6 關:第一章大挑戰,困難版!', big: 1, combo: [{ t: ['heat', 'wind', 'water'], r: 'hotwind' }, { t: ['heat', 'water', 'elec', 'wind'], r: 'steam' }, { t: ['natural','heat','wind','habitat'], r: 'hotwind' }],
    key: '困難的大挑戰要三、四種塔一起用:火焰塔、風車塔、噴水塔,再加閃電塔。', star3: [{ k: 'react', n: 100 }, { k: 'towers', max: 9 }, { k: 'full' }, { k: 'accel', n: 360 }] } }),
  {
    ch: 1, t: '困難第 7 關「兩條路」:害蟲從上下兩條路一起來,在家門前會合。英雄要分兩邊顧!', map: 'farm3', gold: 360, hpK: 1.1, hard: 1,
    waves: [
      { g: [[S, 4, 2, 0, 0], [A, 6, 1.1, 0, 1]], night: 1 },
      { g: [[A, 8, .9, 0, 0], [S, 5, 1.8, 0, 1]], night: 1 },
      { g: [[S, 8, 1.4, 0, 0], [S, 8, 1.4, 0, 1]], brk: 1 },
      { g: [[A, 14, .6, 0, 0], [A, 14, .6, 2, 1]], night: 1 },
      { g: [[S, 10, 1.2, 0, 0], [A, 16, .55, 0, 1]], night: 1, brk: 1 },
      { g: [[A, 16, .55, 0, 0], [S, 10, 1.2, 0, 1]], night: 1 },
      { g: [[S, 14, 1, 0, 0], [S, 14, 1, 0, 1], [A, 20, .5, 4, 0], [A, 20, .5, 4, 1]], night: 1, brk: 1 }
    ],
    key: '兩條路都要有塔。家門前會合的那一段最重要:在那裡蓋最強的塔,兩邊的害蟲都會經過。',
    hint: '上下兩條路各蓋幾座塔,家門前會合的地方再蓋一排。兩隻英雄一隻顧上面、一隻顧下面。',
    combo: [{ t: ['heat', 'wind'], r: 'hotwind' }, { t: ['heat', 'wind', 'water'], r: 'hotwind' }, { t: ['heat', 'water'], r: 'steam' }, { t: ['heat','wind','rock'], r: 'hotwind' }], star3: [{ k: 'react', n: 60 }, { k: 'towers', max: 9 }, { k: 'accel', n: 260 }]
  },
  {
    ch: 1, t: '困難第 8 關「一整晚」:整關都是晚上,斜紋夜盜蟲大軍來了!', map: 'farm2', gold: 380, hpK: 3.2, hard: 1,
    waves: [
      { g: [[A, 16, .7]], night: 1 },
      { g: [[A, 20, .6]], night: 1 },
      { g: [[A, 28, .45]], night: 1, brk: 1 },
      { g: [[A, 30, .4]], night: 1 },
      { g: [[A, 36, .35]], night: 1, brk: 1 },
      { g: [[A, 40, .3]], night: 1 },
      { g: [[A, 48, .28]], night: 1, brk: 1 },
      { g: [[A, 56, .25]], night: 1 }
    ],
    key: '夜盜蟲一大群一大群來:天敵塔專吃夜盜蟲,一定要帶;再配風車塔,或火焰塔加風車塔(熱風)。',
    hint: '出發時帶天敵塔和風車塔。天敵塔沿著路蓋一排,轉彎的地方蓋風車塔;再加火焰塔,熱風一次燙好幾隻。',
    combo: [{ t: ['natural', 'wind'] }, { t: ['natural', 'heat', 'wind'], r: 'hotwind' }, { t: ['heat','wind','blues'], r: 'hotwind' }], star3: [{ k: 'react', n: 40 }, { k: 'towers', max: 9 }, { k: 'accel', n: 260 }]
  },
  {
    ch: 1, t: '困難第 9 關「硬殼大軍」:非洲大蝸牛從上面那條路一直來,夜盜蟲從下面偷偷溜過來!', map: 'farm3', gold: 400, hpK: 1.2, hard: 1,
    waves: [
      { g: [[S, 8, 1.6, 0, 0]] },
      { g: [[S, 10, 1.4, 0, 0], [A, 8, .9, 6, 1]], night: 1 },
      { g: [[S, 14, 1.2, 0, 0]], brk: 1 },
      { g: [[S, 14, 1.1, 0, 0], [A, 14, .6, 5, 1]], night: 1 },
      { g: [[S, 18, 1, 0, 0]], brk: 1 },
      { g: [[S, 18, .9, 0, 0], [A, 20, .5, 4, 1]], night: 1 },
      { g: [[S, 24, .8, 0, 0], [S, 8, 1.2, 6, 1], [A, 16, .5, 8, 1]], night: 1, brk: 1 }
    ],
    key: '上面那條路都是大蝸牛:火焰塔不怕殼,要多蓋在上面。下面也要留幾座塔,擋住偷偷溜過來的夜盜蟲。',
    hint: '上面那條路多蓋火焰塔,再配噴水塔冒蒸氣霧,讓大蝸牛走得更慢;下面的路蓋幾座擋夜盜蟲的塔,英雄也派一隻去顧。',
    combo: [{ t: ['heat', 'wind'], r: 'hotwind' }, { t: ['heat', 'water'], r: 'steam' }, { t: ['heat', 'wind', 'water'], r: 'hotwind' }, { t: ['heat','wind','oil'], r: 'hotwind' }], star3: [{ k: 'nohero' }, { k: 'towers', max: 9 }, { k: 'accel', n: 280 }]
  },
  {
    ch: 1, t: '困難第 10 關:大挑戰!兩條路、五波攻勢,所有害蟲一起來!', map: 'farm3', gold: 420, hpK: 1.1, hard: 1, big: 1,
    waves: [
      { g: [[A, 12, .8, 0, 0], [S, 6, 1.6, 0, 1]], night: 1 },
      { g: [[S, 8, 1.4, 0, 0], [A, 12, .8, 0, 1]], night: 1 },
      { g: [[A, 18, .55, 0, 0], [A, 18, .55, 0, 1]], night: 1, brk: 1 },
      { g: [[S, 12, 1.1, 0, 0], [S, 12, 1.1, 0, 1]] },
      { g: [[S, 14, 1, 0, 0], [A, 22, .5, 2, 1]], night: 1, brk: 1 },
      { g: [[A, 22, .5, 0, 0], [S, 14, 1, 2, 1]], night: 1 },
      { g: [[A, 30, .4, 0, 0], [A, 30, .4, 0, 1]], night: 1, brk: 1 },
      { g: [[S, 18, .9, 0, 0], [S, 18, .9, 0, 1]] },
      { g: [[S, 16, .9, 0, 0], [S, 16, .9, 0, 1], [A, 24, .45, 3, 0], [A, 24, .45, 3, 1]], night: 1, brk: 1 }
    ],
    key: '大挑戰要好幾種塔一起用:火焰塔加風車塔(熱風)對付大蝸牛和夜盜蟲,再加噴水塔冒蒸氣霧;家門前會合的地方蓋最強的塔。',
    hint: '兩條路都要顧。先在家門前會合的地方蓋火焰塔和風車塔(熱風),再沿著兩條路蓋噴水塔和火焰塔。兩隻英雄一上一下。',
    combo: [{ t: ['heat', 'wind'], r: 'hotwind' }, { t: ['heat', 'wind', 'water'], r: 'hotwind' }, { t: ['heat','wind','oil'], r: 'hotwind' }], star3: [{ k: 'react', n: 150 }, { k: 'towers', max: 10 }, { k: 'full' }, { k: 'accel', n: 400 }]
  }
])('giantsnail', 'armyworm');

/**
 * 出門冒險的景點短關(大約 2~3 分鐘,4 波、2 波攻勢):ps 這個景點會出現、而且守護家園做好了的害蟲(要有 td),k 景點編號(兩種害蟲時輪流用兩張地圖)。
 * 走得慢的害蟲隻數少、間隔長;怕光的(夜行)那波是晚上。第 3 顆星的條件和遊戲廳一樣要點「⭐ 說明」才看得到。
 */
GD.advLevel = (ps, k = 0) => {
  const a = ps[0], b = ps[1] || ps[0], slow = p => p.td.spd < 35;
  const w = (p, n, d) => [p.id, slow(p) ? Math.ceil(n * .6) : n, slow(p) ? 2.2 : 1.1, d || 0];
  const wave = (...g) => ({ g, night: g.some(x => ps.find(p => p.id === x[0]).td.traits.includes('night')) ? 1 : undefined });
  return {
    t: '景點的害蟲要來了!守住小鰻的家。', map: ps.length > 1 && k % 2 ? 'farm2' : 'farm', gold: 300, hpK: .75, adv: 1,
    waves: [wave(w(a, 6)), wave(w(b, 8)), Object.assign(wave(w(a, 10)), { brk: 1 }), wave(w(a, 7), w(b, 7, 3))],
    key: '把塔蓋在路轉彎的地方,一座塔就能照顧到兩段路;捉到害蟲有除害獎勵,拿去升級。',
    hint: '先在中間轉彎旁邊蓋塔,再按「▶ 開始」。小鰻站在路上可以擋住害蟲。',
    star3: [{ k: 'react', n: 3 }, { k: 'nohero' }, { k: 'accel', n: 80 }]
  };
};
