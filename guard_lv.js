'use strict';
/* ===== 守護家園 地圖和關卡(資料;node 也會讀,給 tools/gd_check.js 驗證) =====
   地圖:routes 路線(折線,最後一點是家門口)、home 家、rally 英雄一開始站的地方、fields 背景的菜園(畫面用)。
   關卡:waves 每一波 { g: [[害蟲, 隻數, 間隔秒, 延遲秒, 第幾條路線]], night 晚上, brk 新的攻勢(前面停下來問「要調整嗎?」;第一波一定是) };
   gold 開場的除害獎勵;hpK 害蟲前進力的倍率;gap 同一波攻勢裡波和波之間幾秒;big 每章最後的大挑戰;key 失敗時給的關鍵提示;hint 按 💡 的提示;
   star3 第 3 顆星的條件(做到任何一個就有,見 GD.star3txt);combo 奇效組合 [{ t 帶哪些塔(第一種是起手塔), r 會發生的反應, h 英雄要站哪種塔旁邊 }](失敗畫面提醒;gd_check 驗證過得了、前進力 ×1.2 也過得了)。 */
GD.MAPS = {
  farm: {
    n: '田園',
    routes: [[[-30, 110], [260, 110], [260, 420], [520, 420], [520, 170], [790, 170], [790, 380], [930, 380]]],
    home: [962, 380],
    rally: [[520, 300], [790, 280]],
    fields: [[20, 400, 190, 120], [300, 180, 180, 70], [570, 470, 180, 70], [830, 60, 150, 80], [310, 20, 160, 60]]
  },
  farm2: {
    n: '田園(長長的路)',
    routes: [[[-30, 480], [180, 480], [180, 130], [420, 130], [420, 450], [660, 450], [660, 200], [930, 200]]],
    home: [962, 200],
    rally: [[420, 300], [660, 330]],
    fields: [[230, 180, 140, 80], [470, 170, 140, 70], [720, 470, 200, 70], [20, 20, 130, 90]]
  }
};
GD.LV = [
  {
    t: '害蟲沿著路走向小鰻的家。點路旁邊的草地蓋塔,把牠們捉起來!', map: 'farm', gold: 220, hpK: .9,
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
    t: '晚上會有很多斜紋夜盜蟲。燈光把牠吸過來,再電一下,就是「捕蚊燈」!', map: 'farm', gold: 220,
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
    t: '非洲大蝸牛的殼很硬,只有熱不怕殼。濕濕的害蟲碰到冷,會結冰喔!', map: 'farm', gold: 240, hpK: .95,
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
    t: '新的路線:路變長了,彎也變多。塔升到第 3 級,可以選一種「特化」!', map: 'farm2', gold: 260, hpK: 1.42,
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
    combo: [{ t: ['water', 'elec'], r: 'conduct' }, { t: ['heat', 'water'], r: 'steam' }],
    star3: [{ k: 'react', n: 20 }, { k: 'towers', max: 5 }, { k: 'accel', n: 200 }]
  },
  {
    t: '害蟲越來越多了!試試看不同的特化組合。', map: 'farm', gold: 270, hpK: 1.43,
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
    t: '第一章大挑戰:斜紋夜盜蟲和非洲大蝸牛一起大進攻!', map: 'farm2', gold: 300, hpK: 1.25, big: 1,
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
    combo: [{ t: ['heat', 'wind'], r: 'hotwind' }, { t: ['heat', 'water'], r: 'steam' }],
    star3: [{ k: 'react', n: 40 }, { k: 'towers', max: 6 }, { k: 'full' }, { k: 'accel', n: 320 }]
  }
];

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
