'use strict';
/* 異洞雙鰻(側面):規則、12 間房間、物理。不碰畫面,node 也讀得到;畫面在 hole.js。
   座標單位是「格」,y 往下;方向都是長度 1 的陣列。hole_lv.js 要比 hole.js 先載入,物理用全域 planck。 */
const HOLE = (() => {
  /* ===== 1. 世界規則:和視角無關的純函式,3D 版也用這一份 =====
     顏色 'b' 藍、'o' 橘。環 ring:'' 沒有、'size' 大小環、'down' 重力環。
     k = 大小(1 原本、.5 縮小、2 變大);n = 洞的朝向(從牆指向空的地方);dn = 自己的「下面」。向量 2D、3D 都可以 */
  const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), flip = a => a.map(v => v ? -v : 0);
  const RULE = {
    EEL: .9, BOX: .9, G: 25, WALK: 5, JUMP: 8.5, VMAX: 24, KMIN: .5, KMAX: 2, KG: { eel: 4, box: 1, ball: 4 },
    other: c => c === 'b' ? 'o' : 'b',
    wide: (ring, c) => ring === 'size' && c === 'o' ? 1 : 2,      // 洞有幾格寬;大小環的橘洞只有一半
    size: (ring, from, k) => ring === 'size' ? (from === 'b' ? k / 2 : k * 2) : k,      // 從 from 色的洞進去,出來多大
    sizeOk: (ring, from, k) => { const q = RULE.size(ring, from, k); return q >= RULE.KMIN && q <= RULE.KMAX; },      // 已經最小(最大)就穿不過去
    down: (ring, nOut, dn) => ring === 'down' ? flip(nOut) : dn,      // 重力環:從哪面牆出來,那面牆就是下面
    speed: (v, nOut, dn) => Math.max(v, dot(nOut, dn) < -.5 ? 7 : dot(nOut, dn) > .5 ? 0 : 3),      // 進去多快出來就多快;只有太慢時輕輕推一下,才不會卡在洞口
    film: ring => ring === 'down',      // 重力環的洞有一層膜:剛出來的站在上面,走開以後才能再進去
    kg: (kind, k) => RULE.KG[kind] * k ** 3,      // 長寬高都一半,重量剩 1/8
    pressed: (need, list) => list.reduce((s, b) => s + RULE.kg(b.kind, b.k), 0) >= need - 1e-9,
    won: at => at.a && at.b      // 兩隻鰻都站在自己的出口
  };
  // 側面 2D:從朝向 n1 的洞進去、朝向 n2 的洞出來,向量怎麼轉。兩面都是牆(或都是地板、天花板)時保持上下(左右)不顛倒
  function turn(n1, n2) {
    if (n1[0] && n2[0]) return [-n1[0] * n2[0], 0, 0, 1]; if (n1[1] && n2[1]) return [1, 0, 0, -n1[1] * n2[1]];
    const s = -n1[0] * n2[1] + n1[1] * n2[0]; return [0, -s, s, 0];
  }
  const mul = (m, x, y) => [m[0] * x + m[1] * y, m[2] * x + m[3] * y];
  /* 東西穿過洞:h = { c 顏色, x, y 洞口中心, n 朝向 },b = { x, y, vx, vy, k, dn }。回傳新的一份;倒著穿會變回原樣 */
  function pass(h1, h2, ring, b) {
    const m = turn(h1.n, h2.n), rx = b.x - h1.x, ry = b.y - h1.y, d = rx * h1.n[0] + ry * h1.n[1], q = RULE.wide(ring, h2.c) / RULE.wide(ring, h1.c);
    const [lx, ly] = mul(m, rx - d * h1.n[0], ry - d * h1.n[1]); let [vx, vy] = mul(m, b.vx, b.vy); const k = RULE.size(ring, h1.c, b.k), dn = RULE.down(ring, h2.n, b.dn);
    const vn = vx * h2.n[0] + vy * h2.n[1], up = RULE.speed(vn, h2.n, dn) - vn; vx += up * h2.n[0]; vy += up * h2.n[1];
    return { x: h2.x + lx * q - d * h2.n[0], y: h2.y + ly * q - d * h2.n[1], vx, vy, k, dn };
  }

  /* ===== 2. 房間 =====
     map:# 深色鐵牆(不能開洞)、W 白牆(能開洞)、G 玻璃(看得過去、走不過去)、^ 深坑、a b 兩隻鰻、c 箱子、x 出口(1 只給橘白鰻、2 只給黑斑鰻)
     btn:[代號, x, y, 寬, 朝向, 要多重];gate:[代號, x, y, 寬, 高, 往哪邊收];beam:[x, y, 方向];eye(光的接收器):[代號, x, y, 朝向];ex:多的半格牆 [x, y, 寬, 高]。門的代號和開關一樣就連在一起
     hint:[看哪裡, 想什麼, 第一步];at:看哪裡要圈起來的地方 [x, y, 半徑];demo:參考解的前幾步拿來示範
     sol 參考解、bad 直覺錯解,寫法看 play()
     jet 噴氣口:[x, y, 方向, 噴幾秒, 停幾秒, 從第幾秒開始](不寫秒數就一直噴);fan 風車:[代號, x, y, 朝向],蒸氣吹到會轉,停了再轉 3 秒,轉著門就開。tell 第一次進來要看的說明(hole.js 的 TELL)
     belt 傳送帶:[x, y(帶子的面), 寬, 速度(正的往右), 代號, 關著時的速度],沒有代號就一直動;ball 滾球:[x, 底部 y, 速度](沒有速度就停著),重 4
     weak 會垮的木板:[x, y(木板的面), 寬, 多重會垮],一裂開,.35 秒後一定垮(跳開也沒用),不會自己修好;垮掉以後鰻掉進深坑,整間重來
     goo 黏黏牆:[x, y, 多長, 朝向],牆或天花板,碰到就黏住;往外走、按跳就放手,黏在天花板上可以慢慢往旁邊爬
     hot 熱光束:[x, y, 方向],像光一樣會穿洞、照接收器,可是箱子擋不住;鰻碰到整間重來,箱子碰到回原位
     祕密(不影響過關):egg 彩蛋 [x, y, 哪一種小動物],碰到就拿到;feat 成就 { n 名字, ok(S, m) 每一步問一次做到了沒,m 是可以記東西的地方(退一步會還原) }
     say 第一次過關後給的謎語;eggSol、featSol 拿到祕密的步驟(測試用) */
  const LV = [
    { t: '交換位子', ring: '', map: ['################', '#......GG......#', '#......GG......#', '#......GG......#', 'W......GG......W', 'W......GG......W', 'W....22GG11....W', 'W..a.22GG11.b..W', '################'],
      hint: ['看看每個出口上面，畫的是哪一隻鰻。', '玻璃擋得[˙ㄉㄜ]住鰻，擋不住洞。兩個洞，可以在不同的房間。', '先在這一邊的白牆開一個洞。'], at: [10, 7, 1.6], demo: 1,
      sol: [['o', 'b', 1, 7], ['o', 'o', 15, 7], ['p', 'l'], ['x', 10], ['w'], ['p', 'r'], ['x', 6]],
      bad: { 兩個洞都開在自己這邊: [['o', 'b', 1, 7.5], ['o', 'o', 1, 5], ['p', 'l'], ['x', 6], ['w'], ['x', 10]], 直接走過去: [['d', 'r', 3], ['j', 'r', 2], ['w'], ['d', 'l', 3]] } },
    { t: '別走開', ring: '', map: ['######################', '#....................#', 'W....................#', 'W.b..................#', '#GGGGG##GGGGG##GGGGGG#', '#.....##.....##......#', '#.....##.....##......#', '#.....##.....##......#', 'W.....##.....W#.xxx..W', 'W..a..##.....W#.xxx..W', '######################'],
      btn: [['s', 9, 10, 1.6, [0, -1], 4]], gate: [['s', 15, 5, 6, .4, 'l']],
      hint: ['最右邊的房間蓋住了。要怎麼打開？', '你剛剛出來的那個洞，也可以再走進去。只要搬另一個洞。', '先在橘白鰻旁邊的白牆開一個洞。'], at: [18, 5.2, 2], demo: 1,
      sol: [['o', 'b', 1, 9], ['w'], ['x', 10], ['o', 'o', 13, 9], ['w'], ['p', 'l'], ['x', 9.8], ['w'], ['x', 17], ['o', 'b', 21, 9], ['w'], ['p', 'r'], ['x', 17.5], ['w'], ['x', 3], ['o', 'o', 1, 3], ['p', 'l'], ['x', 17.5]],
      bad: { 踩一下就走: [['o', 'b', 1, 9], ['w'], ['x', 10], ['o', 'o', 13, 9], ['w'], ['p', 'l'], ['x', 9.8], ['x', 12], ['w'], ['x', 17], ['s', .5], ['o', 'b', 21, 9], ['w'], ['p', 'r'], ['x', 17.5]], 搬錯洞: [['o', 'b', 1, 9], ['w'], ['x', 10], ['o', 'o', 13, 9], ['w'], ['p', 'l'], ['x', 9.8], ['w'], ['x', 17], ['o', 'o', 21, 9], ['w'], ['d', 'r', 2]] } },
    { t: '高台上的箱子', ring: '', map: ['####################', '#.......####G......#', '#.......####G......W', '#........c..G..b...W', '#.......#WW#########', 'W.......############', 'W.......############', 'W..................#', 'W..a..........xxx..#', '####################'],
      btn: [['d', 5, 9, 1.6, [0, -1], 1]], gate: [['d', 11, 7, .6, 2, 'u']],
      hint: ['箱子腳下的地板，是什麼顏色？', '不用上去拿。能不能讓箱子自己下來？', '黑斑鰻看得到箱子腳下，先在那裡開洞。'], at: [10, 4, 1.4], demo: 1,
      sol: [['o', 'o', 1, 8], ['o', 'b', 10, 4], ['s', 1.5], ['x', 4.2], ['near'], ['t'], ['x', 4.4], ['f', 'r'], ['put', 5.8], ['s', .3], ['o', 'b', 19, 3], ['w'], ['p', 'r'], ['xj', 8.5], ['x', 15.5], ['w'], ['xj', 8.5], ['x', 15]],
      bad: { 自己踩著開關: [['x', 5.8], ['o', 'b', 19, 3], ['o', 'o', 1, 8], ['w'], ['p', 'r'], ['x', 15.5], ['w'], ['x', 15]], 用洞爬上去: [['o', 'b', 1, 8], ['o', 'o', 1, 6], ['p', 'l'], ['j', 'r', 2], ['x', 6], ['j', 'r', 2]] } },
    { t: '飛過去', ring: '', map: ['########WWW#############', 'W......................#', 'W......................#', 'W......................#', 'W......................#', 'W.ab..#................#', '#WWW..#................#', '####..#................#', '####..#...........xxx..#', '####..#...........xxx..#', '####..#........#########', '####..#........#########', '####..#^^^^^^^^#########', '####WW#^^^^^^^^#########'],
      hint: ['旁邊那個很深的洞，底下是白色的。', '掉得越久，速度越快。穿過洞以後，速度還在，只是換了方向。', '先在深洞的底下開一個洞。'], at: [5, 12.5, 1.5], demo: 3,
      sol: [['w'], ['x', 4.2], ['o', 'b', 5, 13], ['o', 'o', 1, 2], ['x', 5], ['land'], ['x', 19.5], ['w'], ['x', 5], ['land'], ['x', 19.5]],
      bad: { 用力跳: [['w'], ['j', 'r', 2.5], ['j', 'r', 2.5]], 洞開得太低: [['w'], ['x', 4.2], ['o', 'b', 5, 13], ['o', 'o', 1, 5], ['x', 5], ['land'], ['d', 'r', 1]] } },
    { t: '越掉越快', ring: '', map: ['##WWWWWWWW##############', 'W......................#', 'W......................#', 'W......................#', 'W......................#', 'W......................#', '#......................#', '#ab....................#', '#WWWWW#............xxx.#', '#######............xxx.#', '#######..........#######', '#######..........#######', '#######^^^^^^^^^^#######', '#######^^^^^^^^^^#######'],
      hint: ['天花板和地板都有白色，剛好上下對著。', '掉一次不夠快。怎麼樣才能一直掉？', '先在地板的白色開一個洞。'], at: [5, 4.5, 3.8], demo: 1,
      sol: [['o', 'b', 5, 8], ['o', 'o', 5, 1], ['x', 5], ['s', 2], ['fall'], ['o', 'o', 1, 3], ['land'], ['x', 20.5], ['o', 'o', 5, 1], ['w'], ['x', 5], ['s', 2], ['fall'], ['o', 'o', 1, 3], ['land'], ['x', 20.5]],
      bad: { 直接從牆上出來: [['o', 'b', 5, 8], ['o', 'o', 1, 3], ['x', 5], ['land'], ['j', 'r', 2]], 只掉一次: [['o', 'b', 5, 8], ['o', 'o', 5, 1], ['w'], ['x', 5], ['fall'], ['o', 'o', 1, 3], ['land'], ['s', 1]] } },
    { t: '飛到一半', ring: '', map: ['################', 'W..............#', 'W..............#', 'W..............#', 'W..............#', 'W.....##.......#', '#ab...##.......#', '####..##.......#', '####..##.......W', '####..##.......W', '####..##.......W', '####..##xx.....W', '####..##xx.....#', '####WW####^^^^^#'],
      hint: ['右邊有一面白牆，可是現在沒有人看得到它。', '什麼時候才看得到？那時候再開洞，也來得及。', '先讓鰻從左邊的牆飛出去。'], at: [15, 10, 2.2], demo: 4,
      sol: [['w'], ['x', 4.2], ['o', 'b', 5, 13], ['o', 'o', 1, 2], ['x', 5], ['far', 9], ['o', 'o', 15, 10], ['rest'], ['x', 9], ['w'], ['x', 5], ['rest'], ['x', 9]],
      bad: { 飛過去撞牆: [['w'], ['x', 4.2], ['o', 'b', 5, 13], ['o', 'o', 1, 2], ['x', 5], ['s', 3], ['x', 5], ['s', 3]], 站在地上開洞: [['w'], ['x', 4.2], ['o', 'b', 5, 13], ['o', 'o', 15, 10], ['j', 'r', .3], ['o', 'o', 15, 10], ['x', 5], ['s', 2]] } },
    { t: '箱子不夠重', ring: 'size', map: ['#######WWWWWWWW###', '#####............#', '#####............#', '#####............#', '#####............#', '#####............#', '#####............#', '#................#', '#xx..ab.c........#', '#######WWWWW######'],
      btn: [['d', 13.05, 9, 1.9, [0, -1], 4]], gate: [['d', 4, 7, .6, 2, 'u']],
      hint: ['箱子放上去，開關只動了一點點。', '藍進橘出會縮小。那倒過來走呢？', '先在地板開橘色的洞。'], at: [14, 9, 1.4], demo: 1,
      sol: [['o', 'o', 10.5, 9], ['o', 'b', 14, 1], ['push', 'r'], ['s', 1.5], ['x', 1.8], ['w'], ['x', 2.2]],
      bad: { 直接放箱子: [['near'], ['t'], ['x', 12.5], ['f', 'r'], ['put', 14], ['s', .5], ['x', 1.8], ['w'], ['x', 2.2]], 先開藍再開橘: [['o', 'b', 11, 9], ['o', 'o', 13.5, 1], ['push', 'r'], ['s', 1.5], ['x', 1.8], ['w'], ['x', 2.2]], 自己踩: [['w'], ['xj', 14], ['w'], ['x', 1.8]] } },
    { t: '小通道', ring: 'size', map: ['#####################', '####......###.......#', '####......###.......#', '####......###.......#', '####......###.......#', '####......###.......#', '####......###.......#', '#.........###.......#', '#22.ab............11#', '######WWW####.....11#', '##############WWWW###'],
      ex: [[10, 8, 3, .5]], btn: [['d', 18, 10, 1.9, [0, -1], 4]], gate: [['d', 3.4, 7, .6, 2, 'u']],
      hint: ['橘白鰻的出口，就在那個很重的開關上。', '縮小才過得[˙ㄉㄜ]去，可是太輕。一定要在這一邊變回來嗎？', '先在地板開一個藍洞、一個橘洞，讓橘白鰻縮小。'], at: [19, 9.6, 1.4], demo: 2,
      sol: [['o', 'b', 7, 9], ['o', 'o', 8.5, 9], ['p', 'r'], ['d', 'r', .5], ['x', 13.6], ['s', .4], ['o', 'o', 14.5, 10], ['o', 'b', 17, 10], ['p', 'r'], ['d', 'r', .4], ['x', 19], ['w'], ['x', 1.8]],
      bad: { 小小的去踩: [['o', 'b', 7, 9], ['o', 'o', 8.5, 9], ['p', 'r'], ['d', 'r', .5], ['x', 13.6], ['x', 19], ['w'], ['x', 1.8]], 直接鑽: [['d', 'r', 3], ['w'], ['x', 1.8]], 兩隻都縮小: [['o', 'b', 7, 9], ['o', 'o', 8.5, 9], ['p', 'r'], ['d', 'r', .5], ['x', 19], ['w'], ['p', 'r'], ['d', 'r', .5], ['x', 19]] } },
    { t: '填滿的坑', ring: 'size', map: ['######################', '######################', '#.....################', '#.....################', '#.....################', 'W.....#WW#..###......#', 'W.c.ab..........xxx..#', '##########..##########', '##########..W#########', '##########..W#########', '######################'],
      ex: [[10, 5, 2, .9]],
      hint: ['坑太深，跳不上來。小箱子墊著也不夠高。', '大箱子走不過這條路。那就不要在這裡變大。', '走到坑邊，看看坑裡的牆。'], at: [12, 9, 1.4], demo: 2,
      sol: [['x', 9.7], ['o', 'b', 12, 9], ['o', 'o', 1, 6.5], ['push', 'l'], ['s', 1], ['xj', 17], ['w'], ['xj', 17.5]],
      bad: { 直接推下去: [['near'], ['t'], ['x', 9.4], ['f', 'r'], ['put', 11], ['s', .5], ['xj', 17], ['w'], ['xj', 17.5]], 在走道變大: [['x', 7], ['o', 'b', 8, 6], ['o', 'o', 1, 6.5], ['d', 'l', 2.5], ['s', 1], ['xj', 17], ['w'], ['xj', 17.5]], 顏色相反: [['x', 9.7], ['o', 'o', 12, 9], ['o', 'b', 1, 6], ['push', 'l'], ['s', 1], ['xj', 17], ['w'], ['xj', 17.5]] } },
    { t: '往上掉', ring: 'down', map: ['####################', '####################', '#############..#####', '###WWWWWWW###..#####', '#...............####', 'W...............####', 'W...............####', 'W...............####', '#..................#', '#..ab.c..........xx#', '#######WWWWWW#######'],
      btn: [['d', 13.05, 2, 1.9, [0, 1], 1]], gate: [['d', 16, 8, .6, 2, 'u']],
      hint: ['開關在天花板的凹洞裡。', '從天花板出來的東西，會往哪裡掉？箱子也一樣。', '先在地板和天花板各開一個洞。'], at: [14, 2.6, 1.4], demo: 2,
      sol: [['o', 'b', 9, 10], ['o', 'o', 5, 4], ['x', 5.4], ['t'], ['p', 'r'], ['s', .6], ['x', 12.4], ['f', 'r'], ['put', 14], ['s', .6], ['p', 'l'], ['s', .4], ['x', 18.3], ['w'], ['xj', 18]],
      bad: { 自己上去踩: [['o', 'b', 9, 10], ['o', 'o', 5, 4], ['p', 'r'], ['s', .6], ['x', 14], ['s', .5], ['w'], ['xj', 18.2], ['w'], ['j', 'l', 2], ['x', 18]], 在下面跳: [['x', 5.4], ['t'], ['x', 14], ['j', 'r', .5], ['t'], ['s', .5], ['x', 18]], 只送箱子: [['o', 'b', 9, 10], ['o', 'o', 5, 4], ['x', 5], ['d', 'r', 1], ['s', 1], ['x', 18], ['w'], ['x', 18]] } },
    { t: '倒著散步', ring: 'down', map: ['##WWWWWW##########WWWW##', '#......................#', '#......................#', '#......................#', '#..........##..........#', '#..........##..........#', '#..........##..........#', '#..........##..........#', '#..........##......xxx.#', '#...ab.....##......xxx.#', '###WWWWW^^^##^^^^#WWWWW#', '########^^^##^^^^#######'],
      btn: [['d', 1.2, 10, 1.6, [0, -1], 4]], gate: [['d', 11.3, 1, .6, 3, 'u']],
      hint: ['地上都是坑，天花板是平的。', '一隻走上面，另一隻在下面可以幫什麼忙？', '先在地板和天花板各開一個洞。'], at: [11.6, 2.5, 1.7], demo: 2,
      sol: [['o', 'b', 7, 10], ['o', 'o', 4, 1], ['w'], ['x', 2], ['w'], ['p', 'r'], ['s', .6], ['x', 17], ['o', 'b', 19, 10], ['o', 'o', 20, 1], ['p', 'r'], ['s', .5], ['x', 20.5], ['o', 'o', 7, 10], ['w'], ['p', 'r'], ['x', 20.5]],
      bad: { 從坑上跳過去: [['j', 'r', 3], ['w'], ['j', 'r', 3]], 兩隻都走上面: [['o', 'b', 7, 10], ['o', 'o', 4, 1], ['p', 'r'], ['s', .6], ['x', 10], ['w'], ['p', 'r'], ['s', .6], ['x', 20], ['w'], ['x', 20]] } },
    { t: '一洞三用', ring: '', map: ['########################', '#.........#####........#', '#.........#####........#', '#.........#####........#', '#.........#####........#', '#.........#####........#', 'W.........#####........W', 'W.............#........W', '#.a..c.....xxx#......b.#', '#######WW#########WW####', '########################'],
      btn: [['s', 15.3, 9, 1.6, [0, -1], 1]], gate: [['s', 17, 6, .4, 1, 'u'], ['d', 10, 7, .6, 2, 'u']], beam: [[15, 6.5, [1, 0]]], eye: [['d', 10, 6.5, [-1, 0]]],
      hint: ['光被一片板子擋住了。光最後要照到哪裡？', '洞只有一對，最後一定要留給光。光走的洞，鰻也能走嗎？', '先把箱子送到黑斑鰻那邊。'], at: [17.2, 6.5, 1.3], demo: 2,
      sol: [['o', 'o', 23, 7], ['o', 'b', 8, 9], ['push', 'r'], ['s', 1.5], ['w'], ['near'], ['t'], ['x', 17.4], ['f', 'l'], ['put', 16.1], ['s', .4], ['o', 'b', 1, 7], ['x', 21.6], ['hop', 'r'], ['s', .5], ['x', 12], ['w'], ['x', 12.5]],
      bad: { 自己踩著開關: [['o', 'o', 23, 7], ['o', 'b', 1, 7], ['w'], ['x', 16.1], ['s', .4], ['w'], ['xj', 12.5]], 走最近的洞回來: [['o', 'o', 19, 9], ['o', 'b', 8, 9], ['push', 'r'], ['s', 1], ['w'], ['near'], ['t'], ['x', 17.4], ['f', 'l'], ['put', 16.1], ['s', .4], ['p', 'r'], ['s', .5], ['w'], ['o', 'b', 1, 7], ['o', 'o', 23, 7], ['x', 12], ['w'], ['x', 12]] } }
  ];

  /* ===== 3. 物理(planck,固定步長 1/120 秒;同樣的輸入,結果一樣) =====
     東西都是正方形、不會歪。開了洞就真的在牆上挖一格深的凹洞,中心過了洞口就換到另一邊,所以不會卡、不會穿牆 */
  const DT = 1 / 120, SLAB = .3, CAT = { ter: 1, eel: 2, box: 4, ball: 4, b: 8, o: 16 };
  const hit = (a, b, e = 0) => a[0] < b[2] - e && b[0] < a[2] - e && a[1] < b[3] - e && b[1] < a[3] - e;      // 長方形都是 [左, 上, 右, 下]
  const box4 = r => [r[0], r[1], r[0] + r[2], r[1] + r[3]];
  // 把一格一格的牆合併成大長方形
  function merge(W, H, on) {
    const u = {}, out = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (!on(x, y) || u[x + ',' + y]) continue; let w = 1, h = 1; const free = (i, j) => on(i, j) && !u[i + ',' + j]; while (x + w < W && free(x + w, y)) w++;
      for (; y + h < H; h++) { let ok = true; for (let i = 0; i < w; i++) if (!free(x + i, y + h)) { ok = false; break; } if (!ok) break; }
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) u[(x + i) + ',' + (y + j)] = 1; out.push([x, y, x + w, y + h]);
    } return out;
  }
  function parse(L) {
    const M = L.map, W = M[0].length, H = M.length, at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? '#' : M[y][x], solid = (x, y) => '#WG'.includes(at(x, y));
    const P = { W, H, at, solid, runs: [], start: [], exits: [], pits: [], opq: merge(W, H, (x, y) => '#W'.includes(at(x, y))).concat((L.ex || []).map(box4)), glass: merge(W, H, (x, y) => at(x, y) === 'G') }, z = {};
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = at(x, y); if ('abc'.includes(c)) P.start.push({ id: c === 'c' ? 'c' + P.start.filter(b => b.kind === 'box').length : c, kind: c === 'c' ? 'box' : 'eel', x: x + .5, y: y + 1 - .455 }); if (c === '^') P.pits.push([x, y]); if ('x12'.includes(c)) { const r = z[c] = z[c] || [x, y, x + 1, y + 1]; r[0] = Math.min(r[0], x); r[2] = Math.max(r[2], x + 1); r[3] = Math.max(r[3], y + 1); } }
    P.exits = Object.entries(z).map(([c, r]) => ({ who: c === 'x' ? '' : c === '1' ? 'a' : 'b', r })); P.start.sort((a, b) => a.id < b.id ? -1 : 1);
    // 能開洞的牆面:一段一段連起來。p = 牆面的位置,a~b = 沿著牆的範圍
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(n => { const V = !!n[0]; for (let i = 0; i < (V ? W : H); i++) for (let j = 0, s = -1; j <= (V ? H : W); j++) { const ok = j < (V ? H : W) && at(V ? i : j, V ? j : i) === 'W' && !solid((V ? i : j) + n[0], (V ? j : i) + n[1]); if (ok && s < 0) s = j; if (!ok && s >= 0) { P.runs.push({ n, p: i + (n[0] + n[1] > 0 ? 1 : 0), a: s, b: j }); s = -1; } } });
    return P;
  }
  // 線段有沒有被長方形擋住;回傳碰到的比例 0~1,沒碰到回傳 2
  function seg(x0, y0, x1, y1, r) {
    let a = 0, b = 1; for (const [p, d, lo, hi] of [[x0, x1 - x0, r[0], r[2]], [y0, y1 - y0, r[1], r[3]]]) { if (Math.abs(d) < 1e-9) { if (p <= lo + 1e-6 || p >= hi - 1e-6) return 2; continue; } let s = (lo - p) / d, e = (hi - p) / d; if (s > e) [s, e] = [e, s]; a = Math.max(a, s); b = Math.min(b, e); if (a >= b - 1e-9) return 2; } return a;
  }
  const sizeOf = b => (b.kind === 'eel' ? RULE.EEL : RULE.BOX) * b.k, rect = (b, g = 0) => { const s = sizeOf(b) / 2 + g; return [b.x - s, b.y - s, b.x + s, b.y + s]; };
  const clampN = (v, a, b) => Math.max(a, Math.min(b, v)), right = dn => [dn[1], dn[0] ? -dn[0] : 0];      // right:以「下面」為準的右手邊

  function make(L) {
    const P = parse(L), ring = L.ring, PL = typeof planck !== 'undefined' ? planck : require('../vendor/planck.min.js'), S = { L, P, t: 0, cur: 'a', holes: { b: null, o: null }, B: [], gates: [], on: {}, load: {}, beams: [], hots: [], jets: [], fan: {}, weak: [], ev: [], hist: [], won: false, egg: false, feat: false, m: {}, passN: 0, jb: 0, jl: false, keep: null, said: -999 };
    let pw, ter, hard;
    const V = (x, y) => new PL.Vec2(x, y), R = (r, o) => Object.assign({ shape: new PL.Box((r[2] - r[0]) / 2, (r[3] - r[1]) / 2, V((r[0] + r[2]) / 2, (r[1] + r[3]) / 2), 0), friction: 1 }, o);
    const get = id => S.B.find(b => b.id === id), open = () => S.holes.b && S.holes.o, tun = h => { const w = h.w / 2; return h.n[0] ? [h.n[0] > 0 ? h.x - 1 : h.x, h.y - w, h.n[0] > 0 ? h.x : h.x + 1, h.y + w] : [h.x - w, h.n[1] > 0 ? h.y - 1 : h.y, h.x + w, h.n[1] > 0 ? h.y : h.y + 1]; };
    const gateR = g => { const q = 1 - g.open, [x, y, w, h] = g.r; return g.dir === 'u' ? [x, y, x + w, y + h * q] : g.dir === 'd' ? [x, y + h * (1 - q), x + w, y + h] : g.dir === 'l' ? [x, y, x + w * q, y + h] : [x + w * (1 - q), y, x + w, y + h]; };
    const slab = w => [w.r[0], w.r[1], w.r[0] + w.r[2], w.r[1] + SLAB], shut = () => S.gates.filter(g => g.open < .98).map(gateR).concat(S.weak.filter(w => !w.gone).map(slab)), dist = (b, h) => (b.x - h.x) * h.n[0] + (b.y - h.y) * h.n[1], side = (b, h) => h.n[0] ? b.y - h.y : b.x - h.x;

    function mask(b) { let m = 1 | CAT.box; if (b.kind !== 'eel') m |= CAT.eel; for (const c of ['b', 'o']) if (b.lid[c]) m |= CAT[c]; return m; }
    function fix(b) {      // 重做這個東西的碰撞形狀(大小變了,或哪個洞擋住它變了)
      let f; while (f = b.pb.getFixtureList()) b.pb.destroyFixture(f); const s = sizeOf(b) / 2, c = s * .1, p = [[-s + c, -s], [s - c, -s], [s, -s + c], [s, s - c], [s - c, s], [-s + c, s], [-s, s - c], [-s, -s + c]];
      b.pb.createFixture({ shape: new PL.Polygon(p.map(q => V(q[0], q[1]))), density: RULE.kg(b.kind, b.k) * (b.sink ? 60 : b.kind === 'box' && b.rest ? 400 : 1) / (4 * s * s), friction: b.kind !== 'box' || b.sink ? 0 : b.grip ? 400 : b.k > 1 ? 9 : .4, filterCategoryBits: CAT[b.kind], filterMaskBits: mask(b) });
    }
    function mkBody(b) { b.pb = pw.createBody({ type: 'dynamic', position: V(b.x, b.y), fixedRotation: true, allowSleep: false }); fix(b); b.pb.setLinearVelocity(V(b.vx, b.vy)); if (b.held) b.pb.setActive(false); }
    function wall() {      // 牆:開著的洞挖掉一格深;蓋子只擋「不能穿過去」的東西
      if (ter) pw.destroyBody(ter); ter = pw.createBody(); const T = open() ? ['b', 'o'].map(c => tun(S.holes[c])) : [];
      hard = merge(P.W, P.H, (x, y) => P.solid(x, y) && !T.some(t => x + .5 > t[0] && x + .5 < t[2] && y + .5 > t[1] && y + .5 < t[3])).concat((L.ex || []).map(box4)); hard.push([-4, -4, P.W + 4, 0], [-4, P.H, P.W + 4, P.H + 4], [-4, 0, 0, P.H], [P.W, 0, P.W + 4, P.H]);
      hard.forEach(r => ter.createFixture(R(r, { filterCategoryBits: 1 }))); if (open()) ['b', 'o'].forEach((c, i) => { const h = S.holes[c], t = T[i].slice(); if (h.n[0] > 0) t[0] = h.x - .3; if (h.n[0] < 0) t[2] = h.x + .3; if (h.n[1] > 0) t[1] = h.y - .3; if (h.n[1] < 0) t[3] = h.y + .3; h.lid = t; ter.createFixture(R(t, { filterCategoryBits: CAT[c] })); });
    }
    function gateFix(g) { if (g.pb) pw.destroyBody(g.pb); g.pb = null; if (g.open < .98) { g.pb = pw.createBody(); g.pb.createFixture(R(gateR(g), { filterCategoryBits: 1 })); } }
    function weakFix(w) { if (w.pb) pw.destroyBody(w.pb); w.pb = null; if (!w.gone) { w.pb = pw.createBody(); w.pb.createFixture(R(slab(w), { filterCategoryBits: 1 })); } }
    // 木板上有多重:踩在上面的、疊在上面的、拿在手上的都算
    function strain() { S.weak.forEach(w => { if (w.gone) return; const r = slab(w), z = [r[0], r[1] - .1, r[2], r[1] + .05], L1 = S.B.filter(b => !b.held && b.dn[1] === 1 && b.vy < 1 && hit(rect(b), z)), up = S.B.filter(b => !b.held && !L1.includes(b) && L1.some(c => c.kind !== 'eel' && hit(rect(b, .05), rect(c)) && c.y - b.y > .3)), all = L1.concat(up); all.slice().forEach(b => { if (b.hold) all.push(get(b.hold)); }); w.v = all.reduce((s, b) => s + RULE.kg(b.kind, b.k), 0) / w.max; if (w.v < 1 - 1e-9 && !w.t) return; if (!w.t) S.ev.push(['crack']); if (++w.t > 42) { w.gone = true; weakFix(w); S.ev.push(['break', S.weak.indexOf(w)]); } }); }
    function world() { pw = new PL.World({ gravity: V(0, 0) }); ter = null; S.gates.forEach(g => { g.pb = null; gateFix(g); }); S.weak.forEach(w => { w.pb = null; weakFix(w); }); wall(); S.B.forEach(mkBody); }

    /* 存一份、放回去(退一步用) */
    const KEEP = ['id', 'kind', 'x', 'y', 'vx', 'vy', 'k', 'dn', 'f', 'ang', 'out', 'film', 'lid', 'hold', 'held', 'safe', 'home', 'gnd', 'grip', 'sink', 'rest', 'goo', 'off'], snap = () => JSON.stringify({ t: S.t, m: S.m, fan: S.fan, cur: S.cur, holes: S.holes, B: S.B.map(b => Object.fromEntries(KEEP.map(k => [k, b[k]]))), open: S.gates.map(g => g.open), weak: S.weak.map(w => [w.t, w.gone]) });
    function load(s) { const d = JSON.parse(s); S.t = d.t; S.m = d.m; S.fan = d.fan || {}; S.cur = d.cur; S.holes = d.holes; S.B = d.B; S.gates.forEach((g, i) => { g.open = d.open[i]; }); S.weak.forEach((w, i) => { [w.t, w.gone] = d.weak[i]; }); S.won = false; S.jb = 0; S.keep = null; S.said = -999; world(); sense(); }
    const mark = () => { S.hist.push(snap()); if (S.hist.length > 80) S.hist.shift(); };
    S.undo = () => { if (!S.hist.length) return false; load(S.hist.pop()); return true; };
    S.snap = snap; S.load = load;

    /* 開洞:點 (x, y) 附近的白牆。至少有一隻鰻看得到才行。回傳 '' 成功,或原因:far 點的地方沒有白牆、small 牆太窄、see 沒有人看得到、lap 兩個洞疊在一起 */
    const sees = (x, y) => S.B.some(b => b.kind === 'eel' && !P.opq.concat(shut()).some(r => seg(b.x, b.y, x, y, r) <= 1));
    S.aim = (c, x, y) => {
      const w = RULE.wide(ring, c), o = S.holes[RULE.other(c)]; let why = 'far', best = null;
      const L2 = P.runs.map(r => { const v = r.n[0] ? y : x, q = r.n[0] ? x : y, l = clampN(v, r.a, r.b); return { r, v, d: Math.hypot(v - l, q - r.p) }; }).filter(e => e.d < 1.3).sort((a, b) => a.d - b.d);
      for (const { r, v } of L2) {
        if (r.b - r.a < w) { if (why === 'far') why = 'small'; continue; }
        const C = []; for (let i = r.a; i + w <= r.b; i++) C.push(i + w / 2); C.sort((a, b) => Math.abs(a - v) - Math.abs(b - v)); let lap = false;
        for (const m of C) { if (Math.abs(m - v) > w) break; const h = { c, w, n: r.n, x: r.n[0] ? r.p : m, y: r.n[0] ? m : r.p }; if (o && hit(tun(h), tun(o), .01)) { lap = true; continue; }
          if ([0, -w / 2 + .1, w / 2 - .1].some(e => sees(h.x + r.n[0] * .02 + (r.n[0] ? 0 : e), h.y + r.n[1] * .02 + (r.n[0] ? e : 0)))) return { h }; why = 'see'; best = best || h; break; }
        if (lap && !best) why = 'lap';
      } return { why, h: best };
    };
    S.tap = (c, x, y) => {
      const A = S.aim(c, x, y); if (A.why) return A.why; const h = A.h, old = S.holes[c]; if (old && old.x === h.x && old.y === h.y && old.n[0] === h.n[0] && old.n[1] === h.n[1]) return ''; mark();
      if (open()) S.B.forEach(b => { if (b.held) return; const s = sizeOf(b) / 2, d = dist(b, old); if (Math.abs(side(b, old)) < old.w / 2 && d < s && d > -s) { b.x += old.n[0] * (s + .006 - d); b.y += old.n[1] * (s + .006 - d); const v = b.vx * old.n[0] + b.vy * old.n[1]; if (v < 0) { b.vx -= v * old.n[0]; b.vy -= v * old.n[1]; } b.pb.setPosition(V(b.x, b.y)); b.pb.setLinearVelocity(V(b.vx, b.vy)); } });      // 洞關掉時,卡在洞口的先推出來
      S.holes[c] = h; S.B.forEach(b => { if (b.out === c) b.out = null; if (b.film === c) b.film = null; }); wall(); S.ev.push(['hole', c]); return '';
    };
    S.swap = () => { mark(); S.cur = RULE.other(S.cur) === 'b' && S.cur !== 'b' ? 'b' : 'a'; S.ev.push(['swap']); };

    /* 拿、放箱子:只拿得動和自己一樣大或更小的,放在前面 */
    S.grabbable = () => { const e = get(S.cur), r = rect(e, .55); return e.hold ? null : S.B.filter(b => b.kind === 'box' && !b.held && b.k <= e.k && hit(r, rect(b))).sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y))[0]; };
    S.take = () => {
      const e = get(S.cur); if (!e.hold) { const c = S.grabbable(); if (!c) return false; c.held = e.id; e.hold = c.id; c.film = c.out = null; c.pb.setActive(false); S.ev.push(['take']); return true; }
      if (!e.gnd) return false; const c = get(e.hold), t = right(e.dn), se = sizeOf(e) / 2, sc = sizeOf(c) / 2, solid = hard.concat(shut());
      for (const f of [e.f, -e.f]) { const p = { x: e.x + t[0] * f * (se + sc + .04) + e.dn[0] * (se - sc - .01), y: e.y + t[1] * f * (se + sc + .04) + e.dn[1] * (se - sc - .01), kind: 'box', k: c.k }; if (open() && ['b', 'o'].some(q => dist(p, S.holes[q]) < .02 && dist(p, S.holes[q]) > -1 && Math.abs(side(p, S.holes[q])) < 1)) continue; if (solid.some(r => hit(rect(p), r, .015)) || S.B.some(b => b.kind === 'box' && b !== c && !b.held && hit(rect(p), rect(b), .015))) continue; Object.assign(c, { x: p.x, y: p.y, vx: 0, vy: 0, dn: e.dn, held: null, out: null, film: null, lid: { b: false, o: false } }); e.hold = null; fix(c); c.pb.setPosition(V(c.x, c.y)); c.pb.setLinearVelocity(V(0, 0)); c.pb.setActive(true); S.ev.push(['put']); return true; } return false;
    };

    /* 開關、光、門 */
    function sense() {
      const on = {}; (L.btn || []).forEach(q => { const [id, x, y, w, n, need] = q, z = n[1] ? [x, Math.min(y, y + n[1] * .12), x + w, Math.max(y, y + n[1] * .12)] : [Math.min(y, 0), 0, 0, 0], ok = b => !b.held && dot(b.dn, n) < -.5, L1 = S.B.filter(b => ok(b) && hit(rect(b), z)), up = S.B.filter(b => ok(b) && !L1.includes(b) && L1.some(c => hit(rect(b, .05), rect(c)) && (b.x - c.x) * n[0] + (b.y - c.y) * n[1] > .3)), all = L1.concat(up); all.slice().forEach(b => { if (b.hold) all.push(get(b.hold)); }); S.load[id] = all.reduce((s, b) => s + RULE.kg(b.kind, b.k), 0) / need; if (RULE.pressed(need, all)) on[id] = true; });
      const wallB = P.opq.concat(shut()), boxB = S.B.filter(b => b.kind === 'box' && !b.held).map(b => rect(b));
      S.beams = (L.beam || []).map(([x, y, d]) => trace(x, y, d, wallB.concat(boxB), L.eye, id => { on[id] = true; }));
      S.hots = (L.hot || []).map(([x, y, d]) => trace(x, y, d, wallB, L.eye, id => { on[id] = true; }));
      S.jets = (L.jet || []).map(([x, y, d, ...c]) => { const p = trace(x, y, d, wallB.concat(P.glass), blow(c) && L.fan, id => { S.fan[id] = 360; }); p.on = blow(c); p.soon = !p.on && blow(c, .7); return p; }); for (const id in S.fan) if (S.fan[id] > 0) on[id] = true;
      S.on = on;
    }
    const blow = ([on, off, ph = 0], ahead = 0) => !off || (S.t * DT + ph + ahead) % (on + off) < on;      // 蒸氣噴 on 秒、停 off 秒;沒寫就一直噴
    function trace(x, y, d, block, eyes, lit) { const pts = []; d = d.slice(); block = block.concat([[-4, -4, P.W + 4, 0], [-4, P.H, P.W + 4, P.H + 4], [-4, 0, 0, P.H], [P.W, 0, P.W + 4, P.H]]);      // 光和蒸氣:直直走,碰到洞就從另一邊出來
        for (let i = 0; i < 8; i++) {
          let q = 1; const far = 60, x1 = x + d[0] * far, y1 = y + d[1] * far; block.forEach(r => { q = Math.min(q, seg(x + d[0] * .01, y + d[1] * .01, x1, y1, r)); }); const ex = x + d[0] * far * q, ey = y + d[1] * far * q; pts.push([x, y, ex, ey]);
          (eyes || []).forEach(([id, a, b, n]) => { if (dot(n, d) < -.5 && Math.hypot(a - ex, b - ey) < .5) lit(id); });
          const h = open() && ['b', 'o'].map(c => S.holes[c]).find(h => dot(h.n, d) < -.5 && Math.abs((ex - h.x) * h.n[0] + (ey - h.y) * h.n[1]) < .05 && Math.abs(h.n[0] ? ey - h.y : ex - h.x) < h.w / 2 - .02); if (!h) break; const g = S.holes[RULE.other(h.c)], m = turn(h.n, g.n), l = mul(m, h.n[0] ? 0 : ex - h.x, h.n[0] ? ey - h.y : 0); x = g.x + l[0] * g.w / h.w; y = g.y + l[1] * g.w / h.w; d = g.n.slice();
        } return pts; }
    function moveGates() { S.gates.forEach(g => { const to = S.on[g.id] ? 1 : 0; if (g.open === to) return; const was = g.open; g.open = clampN(g.open + (to ? 4 : -4) * DT, 0, 1); if (!to && S.B.some(b => !b.held && (b.kind === 'eel' ? hit(rect(b), box4(g.r), .02) : hit(rect(b), gateR(g), .02)))) { g.open = was; S.B.forEach(b => { if (b.kind === 'eel' && g.dir === 'u' && hit(rect(b), box4(g.r), .02)) b.shove = b.x < g.r[0] + g.r[2] / 2 ? -7 : 7; }); return; } gateFix(g); }); }      // 門關到一半碰到箱子就停住;鰻會被輕輕推到旁邊,不能幫忙擋門

    /* 這個東西能不能進這個洞,不能就回傳原因:大小到底了、剛從這裡出來(重力環的膜)、出口前面放不下,都不行。穿不過去時洞口像牆一樣硬 */
    function lidOf(b, h) {
      if (b.film === h.c) return 'film'; const g = S.holes[RULE.other(h.c)], c = b.hold && get(b.hold); if (!RULE.sizeOk(ring, h.c, b.k) || c && !RULE.sizeOk(ring, h.c, c.k)) return b.k > 1 ? 'big' : 'min';
      const e = Math.max(0, h.w / 2 - sizeOf(b) / 2), u = clampN(side(b, h), -e, e), q = pass(h, g, ring, { x: h.x + (h.n[0] ? 0 : u), y: h.y + (h.n[0] ? u : 0), vx: 0, vy: 0, k: b.k, dn: b.dn }), s = sizeOf({ kind: b.kind, k: q.k }) / 2, r = [q.x + g.n[0] * (s + .02) - s, q.y + g.n[1] * (s + .02) - s, q.x + g.n[0] * (s + .02) + s, q.y + g.n[1] * (s + .02) + s];
      if (hard.concat(shut(), S.B.filter(o => o !== b && o.kind === 'box' && o.k > 1 && !o.held).map(o => rect(o))).some(o => hit(r, o, .03))) return 'fit'; return false;
    }
    const foot = b => { const s = sizeOf(b) / 2, d = b.dn; return d[1] ? [b.x - s + .03, b.y + d[1] * s - .05, b.x + s - .03, b.y + d[1] * s + .05] : [b.x + d[0] * s - .05, b.y - s + .03, b.x + d[0] * s + .05, b.y + s - .03]; };
    const onWall = b => { const r = foot(b); return hard.concat(shut()).some(q => hit(r, q)); }, onBox = b => { const r = foot(b); return S.B.some(c => c !== b && c.kind !== 'eel' && !c.held && hit(r, rect(c))); }, onLid = b => { const r = foot(b); return open() && ['b', 'o'].some(c => b.lid[c] && hit(r, S.holes[c].lid)); };

    /* 走一步。I = { l, r, j }:目前控制的鰻往左、往右(牆上的鰻是往上、往下)、跳 */
    S.step = (I = {}) => {
      S.t++; for (const k in S.fan) if (S.fan[k] > 0) S.fan[k]--; sense(); moveGates(); strain(); if (I.j && !S.jl) S.jb = 15; S.jl = !!I.j; if (S.jb) S.jb--; const raw = (I.r ? 1 : 0) - (I.l ? 1 : 0); if (S.keep && S.keep.raw !== raw) S.keep = null; S.raw = raw;
      for (const b of S.B) {
        if (b.held) continue; const s = sizeOf(b), t = right(b.dn), eel = b.kind === 'eel', me = b.id === S.cur, sr = b.dn[1] ? [1, 0] : [0, 1], dir = eel && me ? S.keep ? S.keep.dir : raw * dot(sr, t) : 0;
        let vt = b.vx * t[0] + b.vy * t[1], vd = b.vx * b.dn[0] + b.vy * b.dn[1]; const float = b.out && RULE.film(ring), oh = b.out && S.holes[b.out];
        if (open()) { const was = b.lid; b.lid = { b: was.b, o: was.o }; for (const c of ['b', 'o']) { const h = S.holes[c], d = dist(b, h); if (Math.abs(side(b, h)) > h.w / 2 + s || d > s / 2 + 1.3 || d < -1.2) b.lid[c] = false; else if (d >= s / 2 - .03) b.lid[c] = lidOf(b, h); if (b.lid[c] && b.lid[c] !== 'film' && d < s / 2 + .06 && Math.abs(side(b, h)) < h.w / 2 && S.t - S.said > 300) { S.said = S.t; S.ev.push(['no', b.lid[c]]); } } if (b.lid.b !== was.b || b.lid.o !== was.o) b.pb.getFixtureList().setFilterData({ groupIndex: 0, categoryBits: CAT[b.kind], maskBits: mask(b) }); }
        const sink = !eel && !!open() && ['b', 'o'].some(c => { const h = S.holes[c], d = dist(b, h); return !b.lid[c] && dot(h.n, b.dn) < -.5 && h.w - s < .4 && h.w > s && Math.abs(side(b, h)) < .3 && d > 0 && d < s / 2 + .1; }); if (sink !== !!b.sink) { b.sink = sink; fix(b); }      // 剛好一樣寬的洞:箱子推到上面就會掉進去
        const lid = onLid(b); b.gnd = vd > -1 && (onWall(b) || onBox(b) || lid); const drive = b.gnd ? beltAt(b) : 0; if (!eel && drive) vt += clampN(drive - vt, -30 * DT, 30 * DT); if (b.kind === 'ball') vt = roll(b, vt, drive); if (b.gnd) b.cg = 6; else if (b.cg) b.cg--;
        if (b.kind === 'box') { const g = (L.btn || []).some(q => q[4][1] === -b.dn[1] && Math.abs(b.y + b.dn[1] * s / 2 - q[2]) < .05 && b.x > q[1] && b.x < q[1] + q[3]); if (g !== !!b.grip) { b.grip = g; fix(b); } }      // 開關有凹槽,箱子放上去就推不走
        if (b.kind === 'box' && b.dn[0]) { if (b.out) vt = 0; const q = b.gnd && !b.out; if (q !== !!b.rest) { b.rest = q; fix(b); } } else if (b.kind === 'box' && b.rest) { b.rest = false; fix(b); }      // 從牆上出來的箱子直直出來,停在洞口,站在上面也不會往下滑
        if (L.goo && cling(b, dir, t, me)) continue;
        if (eel) {
          if (dir) b.f = dir; const w = RULE.WALK * (b.k < 1 ? .75 : 1);
          if (b.gnd) vt += clampN(dir * w + drive - vt, -60 * DT, 60 * DT); else if (dir && vt * dir < w) vt += dir * Math.min(w - vt * dir, (Math.abs(vt) > 6 ? 4 : 30) * DT); else if (!dir && Math.abs(vt) <= w + .1) vt -= Math.sign(vt) * Math.min(Math.abs(vt), 6 * DT);      // 飛得很快時拐不了彎
          if (me && S.jb && b.cg && !float) { vd = -RULE.JUMP * (b.k < 1 ? .72 : 1); S.jb = 0; b.cg = 0; b.gnd = false; S.ev.push(['jump']); }
        }
        if (b.shove) { vt = b.shove * t[0]; b.shove = 0; } if (!float) vd += RULE.G * DT; b.vx = vt * t[0] + vd * b.dn[0]; b.vy = vt * t[1] + vd * b.dn[1];
        if (oh) { const v = b.vx * oh.n[0] + b.vy * oh.n[1], min = float ? 4 : dot(oh.n, b.dn) ? -99 : 3, back = dir && dir * dot(t, oh.n) < 0; if (v < min && !back) { b.vx += (min - v) * oh.n[0]; b.vy += (min - v) * oh.n[1]; } }
        else if (open()) for (const c of ['b', 'o']) {      // 對準洞口:掉下去、飛過去時稍微修正,才不會撞到洞邊
          const h = S.holes[c], d = dist(b, h), u = side(b, h), v = -(b.vx * h.n[0] + b.vy * h.n[1]), slack = h.w / 2 - s / 2; if (b.lid[c] || slack < 0 || d < 0) continue; const set = q => { if (h.n[0]) b.vy = q; else b.vx = q; }, lat = h.n[0] ? b.vy : b.vx, down = dot(h.n, b.dn) < -.5;
          if (down && b.gnd && slack < .2 && d < s / 2 + .1 && Math.abs(u) < .4) set(-u * 20); else if (down && !dir && v > 1 && d < 7 && Math.abs(u) < h.w / 2 + .3 && Math.abs(lat) < 6) set(clampN(-u * 6, -4, 4)); else if (v > 8 && d < 1.6 + s / 2 && Math.abs(u) > slack - .05 && Math.abs(u) < slack + .45) { const q = -Math.sign(u) * Math.min(.06, Math.abs(u) - slack + .06); if (h.n[0]) b.y += q; else b.x += q; b.pb.setPosition(V(b.x, b.y)); }
        }
        if (b.kind === 'ball') b.was = b.vx * t[0] + b.vy * t[1]; const sp = Math.hypot(b.vx, b.vy); if (sp > RULE.VMAX) { b.vx *= RULE.VMAX / sp; b.vy *= RULE.VMAX / sp; } b.pb.setLinearVelocity(V(b.vx, b.vy));
      }
      pw.step(DT, 8, 4);
      for (const b of S.B) {
        if (b.held) continue; const p = b.pb.getPosition(), v = b.pb.getLinearVelocity(); if (b.rest) b.pb.setPosition(b.dn[0] ? V(p.x, b.y) : V(b.x, p.y)); if (!b.rest || b.dn[0]) b.x = p.x; if (!b.rest || !b.dn[0]) b.y = p.y; b.vx = v.x; b.vy = v.y; if (b.kind === 'ball' && Math.abs(b.was) > 1 && b.vx * b.was < .2 * b.was * b.was && !(b.dn[0])) { b.vx = -b.was; b.pb.setLinearVelocity(V(b.vx, b.vy)); } if (open()) through(b); const cx = Math.floor(b.x), cy = Math.floor(b.y);
        if (P.at(cx, cy) === '^' && b.kind === 'eel' && S.weak.some(w => w.gone)) { again(b); return; }
        if (P.at(cx, cy) === '^' || b.x < -1 || b.y < -1 || b.x > P.W + 1 || b.y > P.H + 1) back(b); else if (b.kind === 'eel' && b.gnd && !b.out && onWall(b) && !onLid(b) && !S.B.some(c => c.kind === 'box' && hit(rect(b, .1), rect(c)))) b.safe = { x: b.x, y: b.y, k: b.k, dn: b.dn };
      }
      S.B.forEach(e => { if (!e.hold) return; const c = get(e.hold), u = sizeOf(e) / 2 + sizeOf(c) * .28; c.x = e.x - e.dn[0] * u; c.y = e.y - e.dn[1] * u; c.dn = e.dn; });
      const at = {}; S.B.forEach(b => { if (b.kind === 'eel') at[b.id] = b.gnd && P.exits.some(z => (!z.who || z.who === b.id) && b.x > z.r[0] && b.x < z.r[2] && b.y > z.r[1] && b.y < z.r[3]); }); S.at = at; if (!S.won && RULE.won(at)) { S.won = true; S.ev.push(['won']); }
      if (risky && danger()) return;
      if (L.egg && !S.egg && S.B.some(b => b.kind === 'eel' && Math.hypot(b.x - L.egg[0], b.y - L.egg[1]) < sizeOf(b) / 2 + .3)) { S.egg = true; S.ev.push(['egg']); }
      if (L.feat && !S.feat && L.feat.ok && L.feat.ok(S, S.m)) { S.feat = true; S.ev.push(['feat']); }
    };
    /* 陷阱:鰻碰到,整間重來(退一步會回到碰到之前最後站穩的時候);箱子碰到,回原位。zones = 現在會傷人的長方形,all = 連停著的時候也算 */
    // 黏黏牆:碰到就黏住、不會往下掉;回傳 true = 現在黏著。off = 剛放手,暫時不黏
    const gooOf = b => (L.goo || []).find(([x, y, n, d]) => dot(d, b.dn) > -.5 && hit(rect(b, .05), d[0] ? [x - .06, y, x + .06, y + n] : [x, y - .06, x + n, y + .06]) && (b.x - x) * d[0] + (b.y - y) * d[1] > 0);
    function cling(b, dir, t, me) {
      if (b.off) b.off--; const q = !b.off && !b.out && gooOf(b); if (!q) { b.goo = false; return false; } if (!b.goo) S.ev.push(['goo', b.id]); b.goo = true; const away = dir * dot(t, q[3]) > .5, hop = me && S.jb; if (b.kind === 'eel' && (away || hop)) { b.goo = false; b.off = 24; S.jb = 0; return false; }
      const v = b.kind === 'eel' && !dot(t, q[3]) ? dir * 2.4 : 0; if (dir) b.f = dir; b.gnd = false; b.vx = v * t[0]; b.vy = v * t[1]; b.pb.setLinearVelocity(V(b.vx, b.vy)); return true;
    }
    /* 傳送帶:腳下的帶子往哪邊、多快。滾球:一直滾,碰到牆就往回滾;滾到開關的凹槽、或落地時沒有往旁邊的速度就停住,停住的球推不動,不會傷人 */
    function beltV(q) { return q[4] && !S.on[q[4]] ? q[5] || 0 : q[3]; }
    function beltAt(b) { if (b.dn[1] !== 1) return 0; const y = b.y + sizeOf(b) / 2, q = (L.belt || []).find(q => Math.abs(y - q[1]) < .08 && b.x > q[0] && b.x < q[0] + q[2]); return q ? beltV(q) : 0; }
    function roll(b, vt, drive) {
      const hole = open() && ['b', 'o'].some(c => { const h = S.holes[c]; return !b.lid[c] && dot(h.n, b.dn) < -.5 && Math.abs(side(b, h)) < h.w / 2 && Math.abs(dist(b, h)) < 1; }); if (!b.gnd || drive || hole) { b.rest = false; return vt; }
      const q = (L.btn || []).some(q => q[4][1] === -b.dn[1] && Math.abs(b.y + b.dn[1] * sizeOf(b) / 2 - q[2]) < .08 && Math.abs(b.x - q[1] - q[3] / 2) < .22); if (b.rest || q || Math.abs(vt) < .5) { if (!b.rest) S.ev.push(['clunk']); b.rest = true; return 0; } return vt;
    }
    const rolling = b => b.kind === 'ball' && !b.rest && Math.hypot(b.vx, b.vy) > 1.5, risky = !!(L.jet || L.ball || L.weak || L.hot), wideR = ([x, y, X, Y], g) => [Math.min(x, X) - (x === X ? g : 0), Math.min(y, Y) - (y === Y ? g : 0), Math.max(x, X) + (x === X ? g : 0), Math.max(y, Y) + (y === Y ? g : 0)];
    const wide = (j, g) => j.map(q => wideR(q.map((v, i) => Math.abs(v - q[(i + 2) % 4]) < 1e-6 ? q[i % 2] : v), g)), hotR = () => S.hots.flatMap(j => wide(j, .1));
    const zones = all => S.jets.filter(j => all || j.on).flatMap(j => wide(j, .28)).concat(S.B.filter(rolling).map(b => rect(b, all ? .8 : .1)));
    function danger() {
      const Z = zones().concat(hotR()), H = hotR(); for (const b of S.B) { if (b.held || b.kind === 'ball' || !Z.some(r => hit(rect(b, -.06), r))) continue; if (b.kind === 'box') { back(b); continue; } again(b); return true; }
      if (S.t % 12 === 0 && !S.weak.some(w => w.t && !w.gone) && S.B.every(b => b.kind !== 'eel' || b.gnd && !b.out && b.safe && !zones(1).some(r => hit(rect(b, .5), r)) && !H.some(r => hit(rect(b, .15), r)))) S.good = snap(); return false;
    }
    function again(b) { const s = S.good, h = S.hist; load(S.first); S.hist = s ? h.concat(s) : h; S.good = null; S.ev = [['trap', b.id]]; }
    function through(b) {
      if (b.out) { const h = S.holes[b.out]; if (dist(b, h) >= sizeOf(b) / 2 + .01 || Math.abs(side(b, h)) > h.w / 2) { if (RULE.film(ring)) b.film = b.out; b.out = null; } }
      if (b.film) { const h = S.holes[b.film]; if (Math.abs(side(b, h)) >= h.w / 2 + sizeOf(b) / 2 - .05) b.film = null; }
      for (const c of ['b', 'o']) {
        const h = S.holes[c], d = dist(b, h), e = h.w / 2; if (b.lid[c] || d >= 0 || d < -1.2 || Math.abs(side(b, h)) > e) continue; if (!RULE.sizeOk(ring, c, b.k) || b.hold && !RULE.sizeOk(ring, c, get(b.hold).k)) { const s = sizeOf(b) / 2 - d; b.x += h.n[0] * s; b.y += h.n[1] * s; b.vx = b.vy = 0; b.pb.setPosition(V(b.x, b.y)); b.pb.setLinearVelocity(V(0, 0)); continue; }      // 洞剛好開在大東西的肚子裡、掉到一半才拿起小箱子:推出來
        const g = S.holes[RULE.other(c)], q = pass(h, g, ring, b), m = turn(h.n, g.n), big = q.k !== b.k;
        const det = m[0] * m[3] - m[1] * m[2]; if (det < 0) { b.ang = m[0] < 0 ? -b.ang : Math.PI - b.ang; b.f = -b.f; } else b.ang += Math.atan2(m[2], m[0]);
        Object.assign(b, q, { out: g.c, film: null, lid: { b: false, o: false } }); if (b.hold) { const k = get(b.hold); k.k = RULE.size(ring, c, k.k); fix(k); }
        fix(b); b.pb.setPosition(V(b.x, b.y)); b.pb.setLinearVelocity(V(b.vx, b.vy)); S.passN++; S.ev.push(['pass', b.id, big ? q.k : 0]);
        if (b.id === S.cur && S.raw) { const w = dot(g.n, right(b.dn)); S.keep = w ? { raw: S.raw, dir: Math.sign(w) } : null; }      // 手還按著:照出來的方向繼續走,放開再按才照平常的左右
        const vn = b.vx * g.n[0] + b.vy * g.n[1]; S.B.forEach(o => { if (o === b || o.held || o.kind !== 'box' || !hit(rect(o), rect(b, .1))) return; const w = o.vx * g.n[0] + o.vy * g.n[1]; if (w < vn) { o.vx += (vn - w) * g.n[0]; o.vy += (vn - w) * g.n[1]; o.pb.setLinearVelocity(V(o.vx, o.vy)); } }); break;      // 出口前面有箱子就推開
      }
    }
    function back(b) { const ok = b.kind === 'eel' && b.safe && onWall(Object.assign({}, b, b.safe)); Object.assign(b, ok ? b.safe : b.home, { vx: 0, vy: 0, out: null, film: null, lid: { b: false, o: false } }); if (b.kind === 'ball') { b.vx = b.home.v; b.rest = !b.vx; } fix(b); b.pb.setPosition(V(b.x, b.y)); b.pb.setLinearVelocity(V(b.vx, 0)); S.ev.push(['back', b.id]); }

    S.weak = (L.weak || []).map(([x, y, w, max]) => ({ r: [x, y, w], max, t: 0, v: 0, gone: false }));
    S.gates = (L.gate || []).map(([id, x, y, w, h, dir]) => ({ id, r: [x, y, w, h], dir, open: 0 }));
    S.B = P.start.concat((L.ball || []).map(([x, y, v = 0], i) => ({ id: 'k' + i, kind: 'ball', x, y: y - .455, vx: v, rest: !v }))).map(b => Object.assign({ vx: 0, vy: 0, k: 1, dn: [0, 1], f: b.id === 'b' && L.map[0].length / 2 < b.x ? -1 : 1, ang: 0, out: null, film: null, lid: { b: false, o: false }, hold: null, held: null, gnd: false, home: { x: b.x, y: b.y, k: 1, dn: [0, 1], v: b.vx || 0 } }, b));
    S.get = get; S.sees = sees; S.rect = rect; S.size = sizeOf; S.gateR = gateR; S.beltV = beltV; world(); sense(); S.first = snap(); return S;
  }

  /* ===== 4. 照著步驟自己玩(測試重播、提示示範用) =====
     o 顏色 x y 開洞;w 換另一隻;x 位置 走到那裡(xj 邊跳邊走);p 方向 走到穿過洞;push 方向 把箱子推進洞;d 方向 秒 一直走;j 方向 秒 邊跳邊走;t 拿或放;f 方向 轉身;put 位置 走到能把箱子放在那裡再放
     s 秒 等;near 走到箱子旁邊;hop 方向 跳進高一格的洞;fall 掉到地板洞上方;land 飛完落地;rest 停下來;far 位置 飛過那裡;calm 等蒸氣剛停 */
  function play(S, steps) {
    let i = 0, n = 0, q = null, seen = 0; const bad = [], e = () => S.get(S.cur), key = d => d === 'l' ? { l: 1 } : { r: 1 }, ax = () => e().dn[1] ? e().x : e().y;
    const go = (x, j, tol = .12) => { const d = x - ax(); if (Math.abs(d) < tol) return null; return Object.assign(d < 0 ? { l: 1 } : { r: 1 }, j ? { j: n % 40 < 20 } : {}); };
    return { bad, get i() { return i; }, tick() {      // 回傳 false = 做完了
      if (i >= steps.length) { S.step({}); return false; } const [c, a, b, d] = steps[i], sec = n / 120; let I = {}, end = false;
      if (!n) { q = S.passN; seen = 0; }
      if (c === 'o') { const w = S.tap(a, b, d); if (w) bad.push(i + ':' + w); end = true; } else if (c === 'w') { S.swap(); end = true; } else if (c === 't') { if (!S.take()) bad.push(i + ':take'); end = true; } else if (c === 's') end = sec >= a; else if (c === 'd') { I = key(a); end = sec >= b; } else if (c === 'j') { I = Object.assign(key(a), { j: n % 40 < 20 }); end = sec >= b; } else if (c === 'f') { I = key(a); end = n >= 2; }
      else if (c === 'x' || c === 'xj') { const g = go(a, c === 'xj'); if (g) I = g; else end = true; } else if (c === 'push') { I = key(a); end = S.passN > q; } else if (c === 'p') { I = key(a); end = S.passN > q && !e().out; } else if (c === 'hop') { I = Object.assign(key(a), { j: n % 80 < 20 }); end = S.passN > q && !e().out; }
      else if (c === 'near') { const k = S.B.find(o => o.kind === 'box'), g = go(k.x, false, .95); if (S.grabbable()) end = true; else I = g || {}; } else if (c === 'put') { const g = go(a - e().f * .94, false, .15); if (g && n < 200) I = {}; if (n > 5) { if (!S.take()) bad.push(i + ':put'); end = true; } }
      else if (c === 'fall') end = e().vy > 6 && e().y > 5; else if (c === 'land') { if (Math.abs(e().vx) > 10) seen = 1; end = seen && e().gnd && Math.abs(e().vx) < .5; } else if (c === 'rest') { if (Math.hypot(e().vx, e().vy) > 10) seen = 1; end = seen && e().gnd; } else if (c === 'far') end = e().x > a; else if (c === 'calm') { if (S.jets.some(j => j.on)) seen = 1; end = seen && !S.jets.some(j => j.on); }
      S.step(I); n++; if (end || sec > 7) { if (!end) bad.push(i + ':time'); i++; n = 0; } return true;
    } };
  }
  function run(L, steps, after = 1.5) { const S = make(L), p = play(S, steps); let g = 0; while (p.tick() && !S.won && g++ < 20000); for (let k = 0; k < after * 120 && !S.won; k++) S.step({}); return { won: S.won, t: S.t / 120, bad: p.bad, S }; }
  return { RULE, turn, pass, LV, parse, make, play, run, DT };
})();
if (typeof module !== 'undefined') module.exports = HOLE;
