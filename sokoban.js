'use strict';
/* ===== 寄居蟹換新家(推箱子):小鰻幫寄居蟹搬家,把寄居蟹推到發光的新殼。只能推、不能拉;可以退一步、重來;沒有時間限制 =====
   E-1:新增「大小剛好」——小(a)、中(b)、大(c)寄居蟹只能住進同樣大小的殼(A、B、C);沒有大小的關卡,任何殼都可以。
   地圖字元:# 岩石  空白 沙地  . 發光位置(新殼)  $ 寄居蟹  * 寄居蟹在新殼上  @ 小鰻  + 小鰻在發光位置上
            a b c 小、中、大寄居蟹  A B C 小、中、大的殼(要大小一樣才算住進去)
            _ 冰(貝殼推上去會一直滑,直到撞到東西或滑出冰面)  > < ^ v 單向水流(只能順著箭頭方向進入)
            1 2 3 傳送漩渦(同一個數字的兩格互通;另一邊被擋住就不傳送)
   第 27 關起「換殼接力」:p q r 穿著太小的殼的小、中、大寄居蟹  O P Q R 迷你、小、中、大的空殼(放在地上,小鰻可以走過去)
            寄居蟹被推到大小剛好的空殼就搬進去,住好了就不再動;舊殼(小一號)留在牠原本站的那一格,變成下一隻的家。大小不合的空殼推不進去
   第 37 關起「潮汐」:地圖最後一行 ≈6 = 每走 6 步換一次漲潮、退潮,一開始是退潮(≈6! = 一開始是漲潮)
            ~ 低窪的沙地(漲潮時被水蓋住,寄居蟹推不動也推不進去)  = 礁石(退潮時露出來,走不過去;漲潮時小鰻可以從上面游過去) */
const SOKO_FACTS = ['寄居蟹自己不會長殼,牠住的是別的貝殼用過的空殼。', '寄居蟹長大了,就要找一個更大的殼來換。', '殼太小會擠到身體,殼太大又很重、走不動,所以要大小剛好。', '海邊的空貝殼可能是寄居蟹的家,不要把牠們帶回家喔。', '有時候好幾隻寄居蟹會排隊換殼,一隻換完,下一隻接著換。'];
let sokoN = 0;
const SZ = [.66, .42, .56, .72], SZN = ['', '小', '中', '大'];      // 寄居蟹和殼的大小(畫面縮放)與文字
const SKB = {
  D: { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] },
  ARROW: { '>': 'R', '<': 'L', '^': 'U', 'v': 'D' },
  parse(rows) {
    const td = /^≈(\d+)(!?)$/.exec(rows[rows.length - 1]); if (td) rows = rows.slice(0, -1);
    const sh = {}, relay = /[pqr]/.test(rows.join('')), h = rows.length, w = Math.max(...rows.map(r => r.length)), cell = [], goals = [], b = [], btype = [], gtype = {}; let p = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = rows[y][x] || ' ', i = y * w + x;
      cell.push('$@abcpqrOPQR'.includes(c) ? ' ' : '*+ABC'.includes(c) ? '.' : c);
      if ('.*+ABC'.includes(c)) { goals.push(i); gtype[i] = 'ABC'.indexOf(c) + 1; }      // 0 = 任何殼都可以
      if ('$*abc'.includes(c)) { b.push(i); btype.push('abc'.indexOf(c) + 1); }
      if ('pqr'.includes(c)) { b.push(i); btype.push('pqr'.indexOf(c) + 1); }
      if ('OPQR'.includes(c)) sh[i] = 'OPQR'.indexOf(c);
      if ('@+'.includes(c)) p = i;
    }
    const pair = {};
    for (let i = 0; i < cell.length; i++) if (/[1-9]/.test(cell[i])) { const j = cell.findIndex((c, k) => k !== i && c === cell[i]); pair[i] = j; }
    return { w, h, cell, goals, pair, btype, gtype, relay, K: td ? +td[1] : 0, hi0: td && td[2] ? 1 : 0, start: relay ? { p, b, sh, hm: b.map(() => 0), n: 0 } : { p, b } };      // b 照地圖順序排,第 k 隻寄居蟹一直是第 k 隻(大小跟著牠)
  },
  high: (L, n) => !!L.K && (Math.floor(n / L.K) + L.hi0) % 2 === 1,      // 現在是不是漲潮;n = 走了幾步(一個潮汐週期算一輪)
  // 換殼接力、潮汐的一步。狀態多了 sh 空殼 { 格子: 大小 }、hm 誰已經住好、n 潮汐走到第幾步;先照現在的水位走,走完水位才變
  relay(L, s, d) {
    const [dx, dy] = SKB.D[d], w = L.w, hi = SKB.high(L, s.n), wet = i => hi && (L.cell[i] === '~' || L.cell[i] === '=');
    const step = i => { const x = i % w + dx, y = Math.floor(i / w) + dy; return x < 0 || y < 0 || x >= w || y >= L.h ? -1 : y * w + x; };
    const n = step(s.p); if (n < 0 || L.cell[n] === '#') return { no: 'wall' }; if (L.cell[n] === '=' && !hi) return { no: 'reef' };
    const out = { p: n, b: s.b, sh: s.sh, hm: s.hm, n: L.K ? (s.n + 1) % (2 * L.K) : 0, path: null, via: -1 }, k = s.b.indexOf(n); if (k < 0) return out;
    if (s.hm[k]) return { no: 'home' }; if (wet(n)) return { no: 'wet' };
    const t = step(n); if (t < 0 || L.cell[t] === '#' || s.b.includes(t)) return { no: 'wall' };
    if (L.cell[t] === '=') return { no: 'rock' }; if (wet(t)) return { no: 'wet' };
    if (s.sh[t] != null) {      // 有空殼:大小剛好就搬家,舊殼留在原地
      if (s.sh[t] !== L.btype[k]) return { no: s.sh[t] < L.btype[k] ? 'small' : 'big' };
      out.sh = Object.assign({}, s.sh); delete out.sh[t]; out.sh[n] = L.btype[k] - 1; out.hm = s.hm.slice(); out.hm[k] = 1; out.swap = k;
    }
    out.b = s.b.slice(); out.b[k] = t; out.path = [n, t]; return out;
  },
  // 一步:回傳新狀態(含這一步讓貝殼移動的路徑,畫動畫用)或 null(走不動)
  move(L, s, d) {
    if (L.relay) { const t = SKB.relay(L, s, d); return t.no ? null : t; }
    const [dx, dy] = SKB.D[d], w = L.w, has = new Set(s.b);
    const step = i => { const x = i % w + dx, y = Math.floor(i / w) + dy; return x < 0 || y < 0 || x >= w || y >= L.h ? -1 : y * w + x; };
    const can = i => i >= 0 && L.cell[i] !== '#' && (!SKB.ARROW[L.cell[i]] || SKB.ARROW[L.cell[i]] === d);
    const warp = (i, busy) => { const j = L.pair[i]; return j != null && j >= 0 && !busy(j) ? j : i; };   // 進入漩渦:另一邊空著才傳送
    const n = step(s.p); if (!can(n)) return null;
    let b = s.b, path = null;
    if (has.has(n)) {      // 推貝殼
      let t = step(n); if (!can(t) || has.has(t)) return null;
      const busy = j => (has.has(j) && j !== n) || j === n;   // 小鰻推完會站在 n
      path = [n, t]; t = warp(t, busy); if (t !== path[1]) path.push(t);
      while (L.cell[t] === '_') {      // 冰:一直滑
        const u = step(t); if (!can(u) || busy(u)) break;
        t = warp(u, busy); path.push(u); if (t !== u) path.push(t);
      }
      b = s.b.map(x => x === n ? t : x);
    }
    const nb = new Set(b), p = warp(n, j => nb.has(j));
    return { p, b, path, via: p !== n ? n : -1 };
  },
  // 點遠處自動走:不推任何東西走到 to 的最短走法;null = 現在走不到。不會為了等潮水來回走(每一格只經過一次)
  walk(L, s, to) {
    const seen = new Set([s.p]), q = [[s, '']];
    for (const [a, w] of q) for (const d of 'URDL') { const t = SKB.move(L, a, d); if (!t || t.path) continue; if (t.p === to || t.via === to) return w + d; if (!seen.has(t.p)) { seen.add(t.p); q.push([t, w + d]); } }
    return null;
  },
  fit: (L, k, i) => L.goals.includes(i) && (L.gtype[i] || 0) === (L.btype[k] || 0),      // 第 k 隻寄居蟹放在 i 格,算不算住進大小剛好的殼
  won: (L, s) => s.hm ? s.hm.every(x => x) : s.b.every((i, k) => SKB.fit(L, k, i)),
  key: (s, L) => s.hm ? s.p + '|' + s.n + '|' + s.b.map((i, k) => i * 8 + L.btype[k] * 2 + s.hm[k]).sort().join() + '|' + Object.entries(s.sh).join() : s.p + '|' + (L ? s.b.map((i, k) => i + ':' + (L.btype[k] || 0)).sort().join(',') : s.b.join(',')),
  // 廣度優先搜尋最少步數;cap = 最多看幾個狀態。null = 真的推不出來了,undefined = 太多種走法、沒算完(兩種要分開說)
  solve(L, s0, cap = 3e5) {
    const prev = new Map([[SKB.key(s0, L), null]]), q = [s0], D = new Set(SKB.dead(L));
    for (let i = 0; i < q.length; i++) {
      const s = q[i]; if (SKB.won(L, s)) { const out = []; let k = SKB.key(s, L); while (prev.get(k)) { const [pk, d] = prev.get(k); out.push(d); k = pk; } return out.reverse().join(''); }
      if (q.length > cap) return undefined;
      for (const d of 'URDL') { const t = SKB.move(L, s, d); if (!t || t.b.some((x, k) => D.has(x) && !(t.hm && t.hm[k]))) continue;      // 推進死角一定過不了,不用再往下找
        const k = SKB.key(t, L); if (!prev.has(k)) { prev.set(k, [SKB.key(s, L), d]); q.push(t); } }
    }
    return null;
  },
  // 死角:不是發光位置、兩個相鄰方向都是岩石的普通格子(貝殼推進去就推不出來了)
  dead(L) {
    const out = [], w = L.w, wall = (x, y) => x < 0 || y < 0 || x >= w || y >= L.h || L.cell[y * w + x] === '#';
    L.cell.forEach((c, i) => { if (c !== ' ') return; const x = i % w, y = Math.floor(i / w); if ((wall(x - 1, y) || wall(x + 1, y)) && (wall(x, y - 1) || wall(x, y + 1))) out.push(i); });
    return out;
  }
};

/* 關卡:每一關都有一個新的東西或新的組合;par = 最少步數(由解題程式算出) */
MGL.sokoban = [
  { t: '推推看:走到寄居蟹後面,把寄居蟹推到發光的地方', par: 3, sol: 'RRR',
    m: ['#######', '#@ $ .#', '#######'] },
  { t: '兩個寄居蟹:兩個發光的地方都要放寄居蟹', par: 14, sol: 'ULLDULLDDRULUR',
    m: ['########', '#  .   #', '# $$ @ #', '#  .   #', '########'] },
  { t: '轉個彎:先推到轉角,再繞到另一邊推', par: 12, sol: 'DRRRDRUURULL',
    m: ['########', '#  .   #', '#@###  #', '#  $  ##', '##    ##', '########'] },
  { t: '兩個寄居蟹加轉角:先想好哪一顆先推', par: 24, sol: 'DRRUUULDRDDLLURRDRUDRURD',
    m: ['#########', '###   # #', '# #$ .  #', '# @     #', '#  $    #', '###### .#', '#########'] },
  { t: '🧊冰塊:寄居蟹推上冰會一直滑,滑出冰面才停', par: 2, sol: 'RR',
    m: ['##########', '#@ $____.#', '##########'] },
  { t: '冰上轉彎:滑過去以後,再從旁邊推', par: 11, sol: 'ULURRRRRURD',
    m: ['#########', '# # _   #', '# $ _   #', '#   _ #.#', '# @ _ ###', '#########'] },
  { t: '兩條冰道:讓寄居蟹滑到對的地方', par: 18, sol: 'RRRRURUURULLDDDRDL',
    m: ['#########', '#  ._   #', '##  #   #', '#  _# $ #', '#  _#$ ##', '#@.__   #', '#########'] },
  { t: '🌊單向水流:只能順著箭頭的方向游進去', par: 18, sol: 'UUULLDLLDRRRRRDRUU',
    m: ['#########', '#     #.#', '#   # # #', '# $>    #', '##>> @  #', '#########'] },
  { t: '水流加兩個寄居蟹:走錯了就繞路回來', par: 22, sol: 'DRRRURUULDLLLRRRDRDLLL',
    m: ['#########', '#<  #   #', '#^## <  #', '#.  $  ##', '# @##$  #', '# .   v #', '#########'] },
  { t: '🌀傳送漩渦:進去就會從另一個漩渦出來', par: 17, sol: 'RRRRRRRDDLLLLRLLL',
    m: ['##########', '#@ $ 1   #', '######## #', '#.  1    #', '##########'] },
  { t: '漩渦練習:寄居蟹也能傳送喔', par: 16, sol: 'LLLLLUUURDDRLLDR',
    m: ['#########', '# 1     #', '##  #   #', '##  ### #', '##$1    #', '#   .  @#', '#########'] },
  { t: '漩渦加兩個寄居蟹', par: 27, sol: 'URRRDDRRDRUUULURRRDRRDDLDRR',
    m: ['##########', '# #     .#', '#1 #    1#', '##$ # @# #', '#  $    ##', '#   . # ##', '##########'] },
  { t: '三個寄居蟹:一次只能推一隻,先想好順序', par: 21, sol: 'LLLLUUULRRDDLDRULLLUU',
    m: ['#########', '#.   #  #', '# $     #', '# #  ## #', '#   $## #', '##.  .$@#', '#########'] },
  { t: '冰塊加水流:兩種機關一起出現', par: 31, sol: 'LURRURDDLDRRRUURRDLDLUULULDDLDR',
    m: ['##########', '##>      #', '# $  $   #', '# @  # < #', '#    __. #', '#  #>##.##', '##########'] },
  { t: '冰塊加漩渦:滑進漩渦會怎樣?', par: 25, sol: 'RDRRDDDLLURUUURULLLLRDDRR',
    m: ['##########', '# #   #  #', '#._ @ $  #', '# ##     #', '#  #   . #', '#   #1   #', '##   1$ ##', '##########'] },
  { t: '全部機關:冰塊、水流、漩渦', par: 37, sol: 'LLLULLURRRDLLLDDDDLLURDDRRRUULURRURDD',
    m: ['##########', '### $  1 #', '#    ^1  #', '##.#$   @#', '# $__  # #', '#      #.#', '###    .<#', '##########'] },
  { t: '大挑戰:機關和寄居蟹都變多了', par: 40, sol: 'LLUULDURUURRRURULLUULLDRDRRRRUUUDRRDRUUU',
    m: ['##########', '#<  #v##.#', '#  .#.   #', '##1   #  #', '#  # $_  #', '#$ $  _  #', '#1  @ _ ##', '##########'] },
  { t: '終極挑戰:三個寄居蟹加全部機關', par: 45, sol: 'URURULLULDDDLLUDDLLUDUURURDDDURRUUDDRRLDDRRUU',
    m: ['##########', '#> ##.  ##', '#   _ $< #', '# $$# # .#', '# # _    #', '#1    @# #', '## . 1   #', '##########'] },
  { t: '🦀大小剛好:小、中、大的寄居蟹,要住進一樣大小的殼', par: 19, sol: 'LUURDURRDLLLRRDLDLU',
    m: ['#######', '#     #', '#ABba #', '## @  #', '##  # #', '#######'] },
  { t: '兩隻寄居蟹:想一想誰住哪個殼', par: 19, sol: 'DLLLLUURURDDURRDDLL',
    m: ['########', '#    # #', '#  a   #', '#  # #@#', '#BbA   #', '########'] },
  { t: '殼在遠遠的地方:先推哪一隻?', par: 21, sol: 'DDRUUULURRDRDLULDDLDR',
    m: ['#######', '#   A #', '#  b ##', '#@    #', '# a####', '#  B ##', '#######'] },
  { t: '三隻寄居蟹:小、中、大都要找到自己的殼', par: 25, sol: 'DRUUDLLUURRRRDLULDDRDLULD',
    m: ['########', '#     B#', '# #bc  #', '# @    #', '#  a   #', '# C A###', '########'] },
  { t: '三隻加轉角:小心別把路擋住了', par: 26, sol: 'UUURRRDLDURRDDLLLLUURRRURD',
    m: ['########', '# ###  #', '#      #', '##  ba #', '## #cAB#', '#C@    #', '########'] },
  { t: '🧊冰塊加大小:滑過去的寄居蟹也要住對殼', par: 33, sol: 'DRRULDLUULUULLDDRDRUUURDRDLRDLLUL',
    m: ['########', '#      #', '# #   ##', '#Ac___##', '# Bb@a #', '## # C #', '########'] },
  { t: '大房間三隻寄居蟹:慢慢想', par: 34, sol: 'RUUURRUULDDDDUUULLLDLDRRRDRUUURULL',
    m: ['#########', '#  #A   #', '# B   c #', '##  #   #', '## a    #', '#  ##b  #', '# # @ C #', '#########'] },
  { t: '寄居蟹大搬家:最後的挑戰', par: 39, sol: 'UUDDLLLUURRRRLLUURDLDRURDLDDLLULURRRDRU',
    m: ['#########', '#    #  #', '# #  B  #', '#  ca C #', '# b#  A##', '#   @# ##', '#########'] }
];
// 新章:換殼入門(27~30)、換殼接力(31~36)、潮汐(37~42)。know = 過關時說的知識(查證紀錄在 .scratch/games-upgrade/sokoban.md)
MG_NEW.sokoban = 27;
MG_CH.sokoban = [{ n: '寄居蟹搬家', em: '🦀', k: 18 }, { n: '大小剛好', em: '📏', k: 8 }, { n: '換殼入門', em: '🐚', k: 4 }, { n: '換殼接力', em: '🔁', k: 6 }, { n: '潮汐來了', em: '🌊', k: 6 }];
MGL.sokoban.push(...[
  { t: '換殼入門:把寄居蟹推向一樣大的空殼,牠就會搬進去,舊殼留在原地', par: 10, sol: 'RDRDRUURUL',
    m: ['#######', '# #R  #', '#@ #  #', '#  r ##', '# #   #', '#######'],
    know: '寄居蟹的肚子比較軟,要藏進螺殼裡保護。身體長大以後,原來的殼變擠了,就要換一個更大的殼。' },
  { t: '舊殼給下一隻:大寄居蟹搬走以後,留下的中殼剛好給中寄居蟹住', par: 13, sol: 'URRRLLDDRDRUU',
    m: ['#######', '#  r R#', '#@ #  #', '#   q##', '# #   #', '#   # #', '#######'],
    know: '一隻寄居蟹搬進新殼,留下的舊殼可以讓別隻寄居蟹住進去。科學家把這種一個接一個的搬家叫做「空[ㄎㄨㄥˋ]缺鏈」。' },
  { t: '舊殼留在哪裡:從不同方向推進新殼,舊殼留下的位置就不一樣', par: 17, sol: 'LDLURULLRRDRRULLL',
    m: ['########', '#R   q #', '# # r@ #', '#      #', '#   ####', '########'],
    know: '寄居蟹換殼以前會先檢查:用眼睛看、摸摸殼的表面、推推看動不動、看看開口能不能進去,還會把殼翻過來。' },
  { t: '大小不合的空殼:寄居蟹推不進去,會擋路;小鰻可以直接走過去', par: 22, sol: 'UURRRDLDLURULRRDRRULLL',
    m: ['########', '#Rq    #', '#  r   #', '#@  #  #', '# #   P#', '# #  O #', '########'],
    know: '科學家在加勒比海的小島上放了新的空殼。寄居蟹發現殼太大時,不一定會走掉,有的會在旁邊等 15 分鐘到 8 小時。' },
  { t: '三隻接力:大的先搬,再換中的,最後換小的。先想好每個舊殼會留在哪裡', par: 24, sol: 'DDDLDRUURRDLULDRRDRRULLL',
    m: ['########', '##@ ####', '##r#####', '#    # #', '#  q p #', '#  R   #', '########'],
    know: '科學家在加勒比海的小島上看到,好幾隻寄居蟹會從大到小排成一排。最大的一搬進空殼,後面的就一隻接一隻,住進前面那隻剛空[ㄎㄨㄥˋ]出來的殼。' },
  { t: '兩個大殼:大寄居蟹只需要一個。選哪一個,後面兩隻才接得[˙ㄉㄜ]下去?', par: 27, sol: 'UULURDDRRULDLULULDLDDRULURR',
    m: ['########', '#  #   #', '##   R##', '#  p q #', '#  #r  #', '#  #@# #', '########'],
    know: '在加勒比海的小島上,寄居蟹排隊等換殼,可能要等好幾個小時;可是一開始換,幾秒鐘就全部換完了。' },
  { t: '兩隻中寄居蟹:一個中殼已經空著,另一個要等大寄居蟹搬走才有', par: 28, sol: 'RRURRLLDDRRUDLLURULUULLDRURD',
    m: ['########', '#   # ##', '# q # ##', '###Qr R#', '#@p  q #', '# #    #', '########'],
    know: '美國的科學家在海邊放空殼做實驗,每放一個空殼,平均有兩到三隻寄居蟹能換到新家。' },
  { t: '兩條隊伍:兩大兩中一起搬家,小心別互相擋路', par: 33, sol: 'UUURRDDUULLDRLDDLLURLURURRRDLLULD',
    m: ['########', '###    #', '## q qr#', '#  rR# #', '#   @ R#', '## # # #', '########'],
    know: '空[ㄎㄨㄥˋ]缺鏈不一定要排隊。美國的科學家發現,有時候一隻寄居蟹換完殼就走了,過一陣子,別隻才發現牠留下的舊殼,再搬進去。' },
  { t: '窄窄的搬家路:地方很小,要先讓開路,再一隻一隻搬', par: 33, sol: 'LDLLDDRRUULLDRURDULLUURRDDUULDLDR',
    m: ['########', '#   ####', '#  p@###', '#  q####', '# r ####', '#  R####', '########'],
    know: '台東小野柳辦過「給寄居蟹一個家」活動,請大家把合適的空螺殼放到寄居蟹活動的地方,讓長大的寄居蟹換新家。' },
  { t: '接力總挑戰:五隻寄居蟹,一開始只有兩個空殼', par: 34, sol: 'LULULLDDDRRUDLLURDLLLURLURURRDLULD',
    m: ['#########', '##    ###', '# p pR ##', '# qQq r@#', '#     ###', '#### ####', '#########'],
    know: '2024 年,研究人員在太平島記錄了將近六百隻皺紋陸寄居蟹,大約八成背[ㄅㄟ]的是蠑螺殼。海邊的空螺殼是牠們的家,不要撿走喔。' },
  { t: '潮汐來了:每走 6 步就換一次漲潮、退潮。低窪的沙地淹水時,不能推寄居蟹過去', par: 13, sol: 'UULULDURDUDLD',
    m: ['#######', '#  #  #', '#r    #', '#~#~~~#', '#R @ ##', '#######', '≈6'],
    know: '潮間帶在陸地和海的交界,漲潮時被海水淹沒,退潮時露出水面。' },
  { t: '趁退潮搬家:退潮只有 6 步,先算好什麼時候推過低窪的沙地', par: 18, sol: 'UURDLDRUULLURURDDD',
    m: ['########', '# #  ~~#', '# #  ~~#', '#    ~~#', '#  #q~~#', '#  #@rR#', '########', '≈6'],
    know: '潮汐是海面很規律的升降。主要的原因,是月球和太陽對地球的引力。' },
  { t: '礁石:退潮時露出來,小鰻過不去;漲潮時,小鰻可以從上面游過去', par: 24, sol: 'RRRRLLDLLDDRDRULLUURDLDR',
    m: ['########', '#@     #', '#======#', '# qR   #', '# r #  #', '#   #  #', '########', '≈6'],
    know: '住在潮間帶比較高的地方,退潮時會露出水面。有些動物會把自己緊緊關在殼裡,保持濕潤。' },
  { t: '一開始就是漲潮,而且每走 4 步就換一次,要算得[˙ㄉㄜ]更準', par: 24, sol: 'URUUDDLLRDLLURRRUULDRDLL',
    m: ['########', '#     ##', '# #    #', '#  R#  #', '#~~~rq~#', '#~~~~@~#', '########', '≈4!'],
    know: '滿月和新月的時候,太陽、月球和地球排成一直線,海水漲退的高度差比較大,叫做大潮。' },
  { t: '低窪沙地加礁石:寄居蟹要等退潮,小鰻過礁石要等漲潮', par: 25, sol: 'RUUDLLUURDLDLDLURURRRDLLL',
    m: ['########', '#      #', '#======#', '#R~~q~~#', '#   r  #', '#  #@  #', '########', '≈6'],
    know: '陸寄居蟹平常住在海岸附近的樹林裡,要繁殖的時候才會回到海裡。' },
  { t: '總綜合:三隻接力,加上低窪沙地和礁石。先想順序,再算潮水', par: 29, sol: 'RUURRDLUULLLDRRRDULDUURRDRDLL',
    m: ['########', '#      #', '#======#', '#~p~~~~#', '# # q  #', '##@rR  #', '########', '≈6'],
    know: '陸寄居蟹住在陸地上,還是離不開海水:牠們會用海水弄濕鰓和殼的裡面,小時候也在水裡生活。' }
].map(L => Object.assign(L, { rules: ['大家都住進新殼', '步數不超過目標的 1.5 倍', '用目標步數過關'] })));

// 新章的圖:殼用顏色、大小、文字三種方式分大小(0 迷你 1 小 2 中 3 大)。空殼看得到黑黑的洞口;有人住的殼會有眼睛、螯和腳
const SKR = {
  N: ['迷你', '小', '中', '大'], C: [['#e4e0d8', '#aaa294'], ['#f8b4cb', '#d9698f'], ['#8fd8a8', '#3f9c63'], ['#bda8ea', '#7a5cc0']], K: [.56, .72, .88, 1.04],
  shell: t => `<g stroke="#4a3826" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"><path d="M26 150 Q16 80 88 68 Q158 64 164 128 Q166 176 108 182 Q56 184 26 150Z" fill="${SKR.C[t][0]}"/><path d="M64 132 Q70 100 100 104 Q124 110 118 134 Q100 148 82 140" fill="none" stroke="${SKR.C[t][1]}" stroke-width="11"/></g>`,
  svg: (t, cs, h, up = 0) => `<svg viewBox="8 40 196 164" style="position:absolute;left:${cs * (1 - SKR.K[t]) / 2}px;top:${cs * (.8 - SKR.K[t] * .8) - up}px;width:${cs * SKR.K[t]}px;height:${cs * SKR.K[t] * .84}px;overflow:visible">${h}</svg>`,
  tag: (txt, cs, bg, fg) => `<span style="position:absolute;left:0;right:0;bottom:1px;text-align:center;line-height:1"><b style="display:inline-block;font-size:${Math.round(cs * .25)}px;line-height:1.2;padding:0 5px;border-radius:9px;background:${bg};color:${fg}">${txt}</b></span>`,
  empty: (t, cs) => SKR.svg(t, cs, SKR.shell(t) + '<ellipse cx="146" cy="148" rx="27" ry="29" fill="#3a2a20" stroke="#4a3826" stroke-width="6"/>') + SKR.tag(SKR.N[t], cs, '#fffbe8', '#5a4026'),
  // home:住好了 = 殼合身、打勾;還沒 = 身體擠在小一號的殼外面
  crab: (t, cs, home) => SKR.svg(t, cs, '<g stroke="#4a3826" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M112 172 L100 198 M136 178 L130 202 M160 174 L168 200" fill="none" stroke-width="8"/>' +
    `<g transform="${home ? '' : 'translate(14 58) scale(.66)'}">${SKR.shell(home ? t : t - 1)}</g><ellipse cx="142" cy="154" rx="44" ry="29" fill="#ff8a5c"/><path d="M144 130 V106 M168 134 V108" fill="none"/><ellipse cx="190" cy="134" rx="17" ry="14" fill="#ff8a5c"/><circle cx="144" cy="102" r="9" fill="#fff"/><circle cx="168" cy="104" r="9" fill="#fff"/><path d="M145 102 h.1 M169 104 h.1" stroke-width="9"/><path d="${home ? 'M140 160 Q150 170 160 160' : 'M142 166 Q150 158 158 166'}" fill="none" stroke-width="5"/></g>`, 4) +
    SKR.tag(home ? '✓' : SKR.N[t], cs, home ? '#2e7d32' : '#a33d14', '#fff'),
  CSS: `<style id="sokocss">.skw,.skz{position:absolute;box-sizing:border-box;border-radius:6px}.skz{background:#dcc48c;border:2px dashed #b3935a}
    .skr{position:absolute}.skw{background:linear-gradient(#7cc9ee,#4aa5d8);opacity:0;transition:opacity .3s;border:1px solid #3b93c6}.hi .skw{opacity:.88}.soon .skz{border:3px solid #1e88e5;animation:sksoon .7s ease-in-out infinite alternate}@keyframes sksoon{to{background:#b9d8dc}}
    #skp{position:absolute;left:762px;top:60px;width:240px;height:182px;box-sizing:border-box;padding:8px 6px;border-radius:20px;background:rgba(255,251,232,.94);border:3px solid #d9c38c;text-align:center;font-size:20px;line-height:1.7;color:#3b3226}#skp.up{background:#dff3ff;border-color:#4aa5d8}
    #skp i{display:inline-block;width:20px;height:20px;margin:0 3px;border-radius:50%;border:2px solid #2f7fae;box-sizing:border-box}#skp i.on{background:#2f9bd6}</style>`,
  WHY: { wet: '低窪的沙地被水蓋住了,等退潮再推寄居蟹', rock: '寄居蟹過不去礁石,換一條路推', reef: '礁石露出水面,小鰻過不去,等漲潮再從上面游過去', home: '牠已經住進新殼了,不用再推' }
};

GAMES.sokoban = (play, done, loc, Ls) => {
  const RS = loadResume(); const RK = RS && RS.si < Ls.length; let si = RK ? RS.si : 0; const scs = RK ? RS.scs || [] : [];      // 上次的回合數比這次多:從頭開始
  let L, s, hist, dead = false, cs, ox, oy, els, tipAt = -1;
  // 走偏標準解才要現場算:Worker 裡算到 30 萬個盤面;退回主執行緒只算 6 萬,不會卡太久。30 萬在 iPad 上可能要好幾秒,所以等 10 秒
  const SW = solverWorker('SKB', SKB, [], { wait: 10000, fallback: (L, s) => SKB.solve(L, s, 6e4) });
  let gone = false, wt = null, drawn = '';      // gone:離開了;wt:自動走路的下一步;drawn:畫面上的殼是哪個狀態
  let asking = false, slow = 0;      // asking:按了提示還在算,先不能推;退一步、重來、離開會立刻取消
  const cancelAsk = () => { SW.cancel(); if (asking) PERF.hint--; asking = false; clearTimeout(slow); };
  play.innerHTML = `<div class="say" id="skt" style="left:20px;top:0;font-size:22px;padding:0 20px;z-index:3;background:rgba(255,251,232,.94)"></div><div id="skb" style="position:absolute;left:0;top:60px;width:740px;height:560px;touch-action:none"></div>`;
  const bar = play.querySelector('#skt'), board = play.querySelector('#skb');
  const xy = i => [ox + (i % L.w) * cs, oy + Math.floor(i / L.w) * cs];
  const goal = () => Math.round(Ls[si].par * buff('par', 1));
  const info = () => { if (L.K) tide(); bar.innerHTML = (Ls.length > 1 ? zh('第' + (si + 1) + '回合') + ' / ' + Ls.length + '　' : '') + zh('步數') + ' ' + hist.length + '　' + zh('目標') + ' ≤ ' + goal(); };
  // 右上角的潮汐表:現在的水位、幾個圓點 = 再走幾步就換
  function tide() {
    const hi = SKB.high(L, s.n), left = L.K - s.n % L.K, el = play.querySelector('#skp');
    board.classList.toggle('hi', hi); board.classList.toggle('soon', !hi && left <= 2); el.classList.toggle('up', hi);
    el.innerHTML = `<div style="font-size:25px;font-weight:700">${hi ? '🌊 ' + zh('漲潮中') : '🏖️ ' + zh('退潮中')}</div><div style="height:30px;line-height:30px">${Array.from({ length: L.K }, (_, i) => `<i class="${i < left ? 'on' : ''}"></i>`).join('')}</div><div>${zh('再走 ' + left + ' 步')}<br>${zh(hi ? '就退潮' : '就漲潮')}</div>`;
  }
  // 地上的空殼、寄居蟹身上的殼:有人搬家(或退一步)才重畫
  function shells() {
    const k = JSON.stringify([s.sh, s.hm]); if (k === drawn) return; drawn = k;
    board.querySelectorAll('.sksh').forEach(e => e.remove());
    for (const i in s.sh) { const [x, y] = xy(+i); board.insertAdjacentHTML('beforeend', `<div class="sksh" style="position:absolute;left:${x}px;top:${y}px;width:${cs}px;height:${cs}px;z-index:1;pointer-events:none">${SKR.empty(s.sh[i], cs)}</div>`); }
    els.b.forEach((e, k) => { e.innerHTML = SKR.crab(L.btype[k], cs, s.hm[k]); });
  }
  function load() {
    cancelAsk(); stopWalk(); drawn = ''; const sp = Ls[si]; L = SKB.parse(sp.m); s = L.start; hist = []; mv.length = 0; tipAt = -1;
    cs = Math.min(70, Math.floor(700 / L.w), Math.floor(540 / L.h)); ox = (740 - L.w * cs) / 2; oy = (560 - L.h * cs) / 2;
    const deadSet = buff('dead', 0) ? new Set(SKB.dead(L).filter(i => !(s.sh && s.sh[i] != null))) : new Set(), col = ['', '#7e57c2', '#00897b', '#ef6c00'];
    let h = '';
    L.cell.forEach((c, i) => {
      if (c === '#' ) { const [x, y] = xy(i); h += `<div style="position:absolute;left:${x}px;top:${y}px;width:${cs}px;height:${cs}px;background:#a1887f;border-radius:${cs * .22}px;box-shadow:inset 0 -${cs * .12}px 0 #7b5e57,inset 0 ${cs * .06}px 0 #bcaaa4"></div>`; return; }
      const [x, y] = xy(i), ice = c === '_', ar = SKB.ARROW[c], wp = /[1-9]/.test(c);
      h += `<div style="position:absolute;left:${x}px;top:${y}px;width:${cs}px;height:${cs}px;box-sizing:border-box;border:1px solid rgba(160,130,80,.25);background:${c === '=' ? '#cfe6ea' : ice ? 'linear-gradient(135deg,#e3f6ff,#b9e6fb)' : ar ? '#a5dcf5' : (Math.floor(i / L.w) + i % L.w) % 2 ? '#f7e8c4' : '#fbefd2'};display:flex;align-items:center;justify-content:center;font-size:${cs * .5}px;color:#4a90b8">` +
        (c === '~' ? '<span class="skz" style="inset:2px"></span><span class="skw" style="inset:0"></span>' : c === '=' ? `<svg class="skr" viewBox="0 0 70 70" style="inset:0;width:100%;height:100%"><path d="M4 62 L8 34 L20 18 L34 26 L46 10 L60 26 L66 62Z" fill="#6f7f86" stroke="#3f4c52" stroke-width="3" stroke-linejoin="round"/><path d="M20 18 L26 40 L18 60 M46 10 L44 36 L54 58" fill="none" stroke="#56646a" stroke-width="3"/><g fill="#eef2ee" stroke="#3f4c52" stroke-width="1.5"><circle cx="34" cy="50" r="4"/><circle cx="56" cy="42" r="3.5"/><circle cx="13" cy="46" r="3.5"/></g></svg><span class="skw" style="inset:0"></span>` : '') +
        (ice ? '<span style="opacity:.55">❄</span>' : ar ? `<span style="display:inline-block;transform:rotate(${{ R: 0, D: 90, L: 180, U: 270 }[ar]}deg);font-weight:700">➜</span>` : wp ? `<span style="width:${cs * .8}px;height:${cs * .8}px;border-radius:50%;border:4px solid ${col[c] || '#7e57c2'};display:flex;align-items:center;justify-content:center">🌀</span>` : '') +
        (L.goals.includes(i) ? `<span style="position:absolute;width:${cs * .7}px;height:${cs * .7}px;border-radius:50%;background:radial-gradient(#fff6b0,#ffd54f 55%,rgba(255,213,79,0) 72%);box-shadow:0 0 ${cs * .25}px #ffd54f"></span>` + (L.gtype[i] ? `<span style="position:absolute;font-size:${cs * SZ[L.gtype[i]] * .8}px;line-height:1">🐚</span><span style="position:absolute;right:2px;bottom:0;font-size:${cs * .24}px;font-weight:700;color:#8a5a2a">${SZN[L.gtype[i]]}</span>` : '') : '') +
        (deadSet.has(i) ? `<span style="position:absolute;color:#e57373;font-size:${cs * .35}px;opacity:.7">✕</span>` : '') + '</div>';
    });
    board.innerHTML = h;
    els = { p: document.createElement('div'), b: L.start.b.map(() => document.createElement('div')) };
    const ew = Math.round(cs * .5);
    els.p.style.cssText = `position:absolute;width:${cs}px;height:${cs}px;display:flex;align-items:center;justify-content:center;transition:left .12s,top .12s;z-index:3;pointer-events:none`;
    els.p.innerHTML = `<div style="width:${ew}px;height:${Math.round(ew * 1.8)}px;overflow:hidden;transform:scale(${Math.min(1, cs * .95 / (ew * 1.8))})">${eelSVG(S.active, S.eels[S.active].outfit, ew)}</div>`;
    if (L.relay) els.b.forEach(e => { e.style.cssText = `position:absolute;width:${cs}px;height:${cs}px;transition:left .12s,top .12s,filter .2s;z-index:2;pointer-events:none`; });
    else els.b.forEach(e => { e.style.cssText = `position:absolute;width:${cs}px;height:${cs}px;display:flex;align-items:center;justify-content:center;font-size:${cs * .66}px;transition:left .12s,top .12s,filter .2s;z-index:2;pointer-events:none`; e.innerHTML = '🦀'; const t = L.btype[els.b.indexOf(e)]; if (t) { e.style.fontSize = cs * SZ[t] + 'px'; e.insertAdjacentHTML('beforeend', `<span style="position:absolute;right:2px;bottom:0;font-size:${cs * .24}px;font-weight:700;color:#fff;text-shadow:0 1px 2px #333">${SZN[t]}</span>`); } });
    play.querySelector('#skp')?.remove(); board.classList.remove('hi', 'soon');
    if (L.relay) {
      if (!document.getElementById('sokocss')) document.head.insertAdjacentHTML('beforeend', SKR.CSS);
      play.insertAdjacentHTML('beforeend', `<div id="skp">${L.K ? '' : `<div style="display:flex;align-items:center;justify-content:center;gap:8px;height:66px"><div style="position:relative;width:62px;height:62px">${SKR.crab(2, 62, 0)}</div><b>➜</b><div style="position:relative;width:62px;height:62px">${SKR.empty(2, 62)}</div></div><div>${zh('大小要一樣')}<br>${zh('舊殼留下來')}</div>`}</div>`);
    }
    board.append(els.p, ...els.b); draw(); info();
    if (buff('tip', 0)) setTimeout(() => !dead && hint(true), 700);
  }
  function draw(anim) {
    const put1 = (e, i, ms) => { const [x, y] = xy(i); e.style.transitionDuration = ms + 's'; e.style.left = x + 'px'; e.style.top = y + 'px'; };
    put1(els.p, s.p, anim ? .12 : 0); if (L.relay) shells();
    s.b.forEach((i, k) => { put1(els.b[k], i, anim ? .12 * Math.max(1, anim) : 0); const g = L.relay ? s.hm[k] : SKB.fit(L, k, i); els.b[k].style.filter = g ? 'drop-shadow(0 0 8px #ffd54f) brightness(1.08)' : ''; });
  }
  function go(d) {
    if (dead || asking) return; const t = SKB.move(L, s, d);
    if (!t) { SND.soft(); if (L.relay) why(d); return; }
    hist.push(s); const moved = t.path ? t.path.length - 1 : 0; s = t;
    SND.pop(); draw(moved || 1); info();
    if (t.swap != null && !SKB.won(L, s)) toast(L.btype[t.swap] > 1 && L.btype.some((x, k) => !s.hm[k] && x === L.btype[t.swap] - 1) ? '搬進新殼了!留下的' + SKR.N[L.btype[t.swap] - 1] + '殼可以給下一隻住' : '搬進新殼了!', 2200);
    if (SKB.won(L, s)) win();
  }
  function why(d) {      // 新章:推不動時說原因(撞到岩石一看就知道,不用說)
    const r = SKB.relay(L, s, d).no, k = s.b.indexOf(s.p + SKB.D[d][0] + SKB.D[d][1] * L.w);
    const t = r === 'small' || r === 'big' ? '這個空殼太' + (r === 'small' ? '小' : '大') + ',這隻寄居蟹要住' + SKR.N[L.btype[k]] + '殼' : SKR.WHY[r]; if (t) toast(t, 2600);
  }
  function win() {
    dead = true; stopWalk(); SND.ok(); const know = Ls[si].know, n = hist.length;
    if (know) {      // 新章(一次一關):念完知識再結算;沒開語音也留時間看
      const t0 = vnow(), T = goal(); toast('大家都住進新殼了! ' + know, 9000); say('大家都住進新殼了!' + know, 'guide');
      whenVoiceDone(() => vTimeout(() => { if (!gone) done({ sc: Math.min(1, T / n), ok: [n <= T * 1.5, n <= T], rules: Ls[si].rules }); }, Math.max(600, 8000 - (vnow() - t0))));
      return;
    }
    const par = Ls[si].par * buff('par', 1), sc = Math.min(1, par / Math.max(1, hist.length));   // 重來不扣分(重來 = 整局重新挑戰);用提示最多 2 顆星,由 judgeStars 處理
    scs.push(sc); si++;
    const F = SOKO_FACTS[sokoN++ % SOKO_FACTS.length]; toast('寄居蟹都住進新殼了!', 1600); say(F, 'guide'); setTimeout(() => toast('🐚 ' + F, 4200), 1700);      // 每過一回合說一個寄居蟹小知識
    setTimeout(() => { if (gone) return; if (si >= Ls.length) done({ sc: scs.reduce((a, b) => a + b, 0) / scs.length }); else { saveResume({ si, scs }); dead = false; load(); } }, 2600);
  }
  function hint(free) {
    if (!free) stopWalk();
    if (dead || asking) { if (!free) PERF.hint--; return; }      // 沒有給提示,就不算用了提示
    const sp = Ls[si];      // 照著標準解走的時候直接給下一步;走了別的路就現場算(算不出來就請小朋友退一步)
    if (sp.sol && sp.sol.startsWith(movesSoFar()) && sp.sol[hist.length]) return showHint(sp.sol[hist.length], free);
    const at = s;      // 自動提示(free)不鎖操作:小朋友一動,答案就作廢
    if (!free) { asking = true; slow = setTimeout(() => toast('讓我想一想…'), 600); }
    SW.ask(L, at, 3e5).then(sol => {
      if (!free) { asking = false; clearTimeout(slow); }
      if (dead || s !== at || document.querySelector('#stage .overlay')) return;      // 正在看說明就不插話
      const show = () => showHint(sol === undefined ? sol : sol && sol[0], free);
      if (free) show(); else explainRun(show);      // 等答案的時候「說明中」可能已經解除,重新鎖住到念完
    });
  }
  function showHint(d, free) {
    if (d === undefined) { if (!free) PERF.hint--; const t = '這裡的走法太多,我也還沒想出來。退一步再按提示,或自己再試試看'; toast(t, 3200); say(t); return; }
    if (!d) { toast('這樣好像推不出來了,按「↶ 退一步」或「↺ 重來」'); say('好像推不出來了,退一步或重來試試'); return; }
    const b = pad[d]; b.style.boxShadow = '0 0 0 6px #ffd54f'; vTimeout(() => { b.style.boxShadow = ''; }, 1600);      // 遊戲時間:說明念完後還亮著
    toast('試試看往' + { U: '上', D: '下', L: '左', R: '右' }[d] + '走'); if (free) compFire();
  }
  const mv = []; const movesSoFar = () => mv.join('');
  const go2 = d => { const n = hist.length; go(d); if (hist.length > n) mv.push(d); };
  const stopWalk = () => { vClear(wt); wt = null; };
  const tap = d => { stopWalk(); go2(d); };      // 自己按的方向:自動走路立刻停
  function walkTo(to) {      // 點遠處:照最短路一步一步走,每一步都照平常算;不會推到寄居蟹
    stopWalk(); if (dead || asking || to === s.p || L.cell[to] === '#') return;
    const w = SKB.walk(L, s, to); if (!w) { SND.soft(); if (!s.b.includes(to)) toast(L.K ? '現在走不到那裡,看看潮水和寄居蟹有沒有擋路' : '走不到那裡,路被擋住了'); return; }
    let i = 0; const step = () => { const n = hist.length; go2(w[i++]); wt = i < w.length && hist.length > n ? vTimeout(step, 140) : null; }; step();
  }
  const undo = () => { cancelAsk(); stopWalk(); if (dead || !hist.length) return; s = hist.pop(); mv.pop(); SND.pop(); syncEls(); info(); };
  const restart = () => { cancelAsk(); stopWalk(); if (dead) return; s = L.start; hist = []; mv.length = 0; syncEls(); info(); };
  function syncEls() { draw(0); }
  // 方向鍵、滑動、畫面上的十字鍵
  const kd = e => { const d = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R', w: 'U', s: 'D', a: 'L', d: 'R' }[e.key]; if (d) { e.preventDefault(); tap(d); } };
  window.addEventListener('keydown', kd);
  let sw = null;
  board.onpointerdown = e => { if (sw) return; sw = [e.clientX, e.clientY, e.pointerId]; try { board.setPointerCapture(e.pointerId); } catch (x) { } };      // 記住是哪一根手指,手掌靠上來不會搶走
  board.onpointercancel = e => { if (sw && sw[2] === e.pointerId) sw = null; };
  board.onpointerup = e => {
    if (!sw || sw[2] !== e.pointerId) return;
    const sc = window.SC || 1, dx = (e.clientX - sw[0]) / sc, dy = (e.clientY - sw[1]) / sc; sw = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) >= 24) { tap(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); return; }
    const r = board.getBoundingClientRect(), gx = Math.floor(((e.clientX - r.left) / sc - ox) / cs), gy = Math.floor(((e.clientY - r.top) / sc - oy) / cs);
    const px = s.p % L.w, py = Math.floor(s.p / L.w);
    if (gx === px && gy === py - 1) tap('U');
    else if (gx === px && gy === py + 1) tap('D');
    else if (gy === py && gx === px - 1) tap('L');
    else if (gy === py && gx === px + 1) tap('R');
    else if (gx >= 0 && gy >= 0 && gx < L.w && gy < L.h) walkTo(gy * L.w + gx);
  };
  const pad = {}, P = { U: ['⬆️', 845, 250], L: ['⬅️', 770, 325], R: ['➡️', 920, 325], D: ['⬇️', 845, 400] };
  Object.keys(P).forEach(d => { const b = put(play, btn(P[d][0], P[d][1], P[d][2], () => tap(d), '', 76)); b.style.height = '72px'; b.style.padding = '0'; b.style.fontSize = '34px'; b.onclick = () => tap(d); pad[d] = b; });
  [['↶ 退一步', 500, undo], ['↺ 重來', 575, () => { cancelAsk(); if (!dead && hist.length) restartAsk(restart); }]].forEach(([l, y, f]) => { const b = put(play, btn(l, 760, y, f, '', 244)); b.style.fontSize = '26px'; b.style.padding = '0 10px'; });
  load(); say(L.relay ? '幫寄居蟹換新家!牠身上寫著要住多大的殼,把牠推到一樣大的空殼,牠就會搬進去,舊殼留在原地。' + (L.K ? '右上角看得到再走幾步就漲潮或退潮。' : '') + '點遠一點的沙地,小鰻會自己走過去。' : '幫寄居蟹搬家!把牠推到發光的新殼,殼的大小要剛好喔。只能推、不能拉。可以用十字鍵、方向鍵,或在海底滑一下');
  window.__soko = { get L() { return L; }, get s() { return s; }, go: go2, walkTo, get cs() { return cs; }, xy, undo, restart, get moves() { return hist.length; } };
  return { stop() { dead = gone = true; stopWalk(); clearTimeout(slow); asking = false; SW.stop(); window.removeEventListener('keydown', kd); }, hint: () => hint(false) };
};
