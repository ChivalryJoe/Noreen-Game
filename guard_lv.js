'use strict';
/* ===== 守護家園 地圖和關卡(資料;node 也會讀,給 tools/gd_check.js 驗證) =====
   地圖:routes 路線(折線,最後一點是家門口)、spots 建塔點、home 家、rally 英雄一開始站的地方、fields 背景的菜園(畫面用)。
   關卡:waves 每一波 { g: [[害蟲, 隻數, 間隔秒, 延遲秒, 第幾條路線]], night 晚上 };gold 開場的除害獎勵;prep 第一波前不自己開始(按「開始」);
   gap 波和波之間幾秒;big 每章最後的大挑戰;key 失敗時給的關鍵提示;hint 按 💡 的提示;star3 第 3 顆星的條件(做到任何一個就有,見 GD.star3txt)。 */
GD.MAPS = {
  farm: {
    n: '田園',
    routes: [[[-30, 110], [260, 110], [260, 420], [520, 420], [520, 170], [790, 170], [790, 380], [930, 380]]],
    spots: [[160, 200], [180, 330], [360, 300], [390, 500], [600, 290], [710, 290], [650, 90], [880, 260], [900, 470]],
    home: [962, 380],
    rally: [[520, 300], [790, 280]],
    fields: [[20, 400, 190, 120], [300, 180, 180, 70], [570, 470, 180, 70], [830, 60, 150, 80], [310, 20, 160, 60]]
  },
  farm2: {
    n: '田園(長長的路)',
    routes: [[[-30, 480], [180, 480], [180, 130], [420, 130], [420, 450], [660, 450], [660, 200], [930, 200]]],
    spots: [[90, 390], [100, 210], [300, 300], [300, 50], [540, 300], [540, 525], [770, 300], [800, 110], [880, 290]],
    home: [962, 200],
    rally: [[420, 300], [660, 330]],
    fields: [[230, 180, 140, 80], [470, 170, 140, 70], [720, 470, 200, 70], [20, 20, 130, 90]]
  }
};
GD.LV = [
  {
    t: '害蟲沿著路走向小鰻的家。點路旁的圓圈蓋塔,把牠們捉起來!', map: 'farm', gold: 200,
    waves: [
      { g: [['giantsnail', 3, 3]] },
      { g: [['giantsnail', 5, 2.5]] },
      { g: [['armyworm', 6, 1.2]], night: 1 },
      { g: [['giantsnail', 6, 2]] },
      { g: [['armyworm', 8, 1], ['giantsnail', 2, 3, 4]], night: 1 }
    ],
    key: '把塔蓋在路轉彎的地方,一座塔就能照顧到兩段路。',
    hint: '先在中間轉彎旁邊蓋兩座塔,捉到害蟲有除害獎勵,再把塔升級。小鰻站在路上可以擋住害蟲。',
    star3: [{ k: 'react', n: 5 }, { k: 'towers', max: 3 }, { k: 'accel', n: 60 }]
  },
  {
    t: '晚上會有很多斜紋夜盜蟲。燈光把牠吸過來,再電一下,就是「捕蚊燈」!', map: 'farm', gold: 200,
    waves: [
      { g: [['giantsnail', 4, 2.5]] },
      { g: [['armyworm', 8, 1]], night: 1 },
      { g: [['giantsnail', 6, 2]] },
      { g: [['armyworm', 10, .9]], night: 1 },
      { g: [['giantsnail', 5, 2], ['armyworm', 6, 1, 5]], night: 1 },
      { g: [['armyworm', 18, .7], ['giantsnail', 4, 2, 6]], night: 1 }
    ],
    key: '帶燈光塔把斜紋夜盜蟲吸過來,再叫橘白條紋鰻站在燈光旁邊電牠,打牠兩倍力氣。',
    hint: '出發時帶燈光塔,蓋在轉彎旁邊;點橘白條紋鰻,再點燈光照得到的路,叫牠站過去。夜盜蟲被光吸住不動,一電就是兩倍力氣。生態派的天敵塔對夜盜蟲也很有效。',
    star3: [{ k: 'react1', r: 'zapper', n: 5 }, { k: 'towers', max: 4 }, { k: 'accel', n: 120 }]
  },
  {
    t: '非洲大蝸牛的殼很硬,只有熱不怕殼。濕濕的害蟲碰到冷,會結冰喔!', map: 'farm', gold: 220,
    waves: [
      { g: [['giantsnail', 6, 2]] },
      { g: [['giantsnail', 8, 1.8]] },
      { g: [['armyworm', 12, .8]], night: 1 },
      { g: [['giantsnail', 10, 1.6]] },
      { g: [['giantsnail', 6, 2], ['armyworm', 10, .8, 3]], night: 1 },
      { g: [['giantsnail', 12, 1.4]] },
      { g: [['giantsnail', 8, 1.6], ['armyworm', 14, .7, 4]], night: 1 }
    ],
    key: '大蝸牛的殼擋得住大部分攻擊,但是擋不住熱:多蓋火焰塔。',
    hint: '大蝸牛走得很慢、殼很硬:出發時帶火焰塔,熱不怕殼。把塔蓋在路轉彎的地方,一座塔就能照顧兩段路。',
    star3: [{ k: 'nohero' }, { k: 'towers', max: 5 }, { k: 'accel', n: 180 }]
  },
  {
    t: '新的路線:路變長了,彎也變多。塔升到第 3 級,可以選一種「特化」!', map: 'farm2', gold: 230,
    waves: [
      { g: [['giantsnail', 8, 1.6]] },
      { g: [['armyworm', 14, .7]], night: 1 },
      { g: [['giantsnail', 12, 1.3]] },
      { g: [['giantsnail', 6, 1.6], ['armyworm', 12, .7, 3]], night: 1 },
      { g: [['giantsnail', 16, 1.1]] },
      { g: [['armyworm', 24, .5]], night: 1 },
      { g: [['giantsnail', 14, 1.1], ['armyworm', 16, .6, 4]], night: 1 }
    ],
    key: '把錢先拿去升級一兩座塔,到第 3 級選特化,會比蓋很多座小塔強。',
    hint: '在中間兩個轉彎各蓋一座塔,先升到第 3 級:噴水塔選「灑水器」、閃電塔選「連鎖閃電」,濕的害蟲一次電好幾隻。',
    star3: [{ k: 'react', n: 20 }, { k: 'towers', max: 5 }, { k: 'accel', n: 200 }]
  },
  {
    t: '害蟲越來越多了!試試看不同的特化組合。', map: 'farm', gold: 250,
    waves: [
      { g: [['giantsnail', 12, 1.2]] },
      { g: [['armyworm', 20, .55]], night: 1 },
      { g: [['giantsnail', 16, 1]] },
      { g: [['giantsnail', 10, 1.2], ['armyworm', 16, .6, 2]], night: 1 },
      { g: [['giantsnail', 20, .9]] },
      { g: [['armyworm', 30, .45]], night: 1 },
      { g: [['giantsnail', 18, .9], ['armyworm', 20, .5, 3]], night: 1 },
      { g: [['giantsnail', 24, .8]] }
    ],
    key: '大蝸牛又多又硬:火焰塔升到第 3 級選「火焰噴射」,一次烤一片。',
    hint: '火焰塔加噴水塔會變成蒸氣霧,霧裡的害蟲走得很慢;再蓋一座風車塔把熱吹開,旁邊的害蟲一起熱起來。',
    star3: [{ k: 'react1', r: 'steam', n: 10 }, { k: 'react1', r: 'hotwind', n: 6 }, { k: 'accel', n: 260 }]
  },
  {
    t: '第一章大挑戰:斜紋夜盜蟲和非洲大蝸牛一起大進攻!', map: 'farm2', gold: 280, big: 1,
    waves: [
      { g: [['giantsnail', 14, 1.1]] },
      { g: [['armyworm', 24, .5]], night: 1 },
      { g: [['giantsnail', 18, .9]] },
      { g: [['giantsnail', 10, 1], ['armyworm', 20, .5, 2]], night: 1 },
      { g: [['giantsnail', 24, .8]] },
      { g: [['armyworm', 36, .4]], night: 1 },
      { g: [['giantsnail', 20, .8], ['armyworm', 24, .45, 3]], night: 1 },
      { g: [['giantsnail', 30, .7]] },
      { g: [['armyworm', 44, .35]], night: 1 },
      { g: [['giantsnail', 26, .7], ['armyworm', 30, .4, 2]], night: 1 }
    ],
    key: '晚上的夜盜蟲用燈光加閃電(捕蚊燈),白天的大蝸牛用火焰,兩種都要準備。',
    hint: '燈光塔選「彩色燈」一次吸一大片,旁邊放閃電塔;大蝸牛走的路上放火焰塔。小鰻站在家門前的最後一個轉彎幫忙擋。',
    star3: [{ k: 'react', n: 40 }, { k: 'towers', max: 6 }, { k: 'full' }, { k: 'accel', n: 320 }]
  }
];

/**
 * 出門冒險的景點短關(大約 2~3 分鐘,4 波):ps 這個景點會出現、而且守護家園做好了的害蟲(要有 td),k 景點編號(兩種害蟲時輪流用兩張地圖)。
 * 走得慢的害蟲隻數少、間隔長;怕光的(夜行)那波是晚上。第 3 顆星的條件和遊戲廳一樣要點「⭐ 說明」才看得到。
 */
GD.advLevel = (ps, k = 0) => {
  const a = ps[0], b = ps[1] || ps[0], slow = p => p.td.spd < 35;
  const w = (p, n, d) => [p.id, slow(p) ? Math.ceil(n * .6) : n, slow(p) ? 2.2 : 1.1, d || 0];
  const wave = (...g) => ({ g, night: g.some(x => ps.find(p => p.id === x[0]).td.traits.includes('night')) ? 1 : undefined });
  return {
    t: '景點的害蟲要來了!守住小鰻的家。', map: ps.length > 1 && k % 2 ? 'farm2' : 'farm', gold: 240, adv: 1,
    waves: [wave(w(a, 6)), wave(w(b, 8)), wave(w(a, 10)), wave(w(a, 7), w(b, 7, 3))],
    key: '把塔蓋在路轉彎的地方,一座塔就能照顧到兩段路;捉到害蟲有除害獎勵,拿去升級。',
    hint: '先在中間轉彎旁邊蓋塔,再按「▶ 開始」。小鰻站在路上可以擋住害蟲。',
    star3: [{ k: 'react', n: 3 }, { k: 'nohero' }, { k: 'accel', n: 80 }]
  };
};
