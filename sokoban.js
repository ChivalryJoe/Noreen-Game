'use strict';
/* ===== 寄居蟹換新家(推箱子):小鰻幫寄居蟹搬家,把寄居蟹推到發光的新殼。只能推、不能拉;可以退一步、重來;沒有時間限制 =====
   E-1:新增「大小剛好」——小(a)、中(b)、大(c)寄居蟹只能住進同樣大小的殼(A、B、C);沒有大小的關卡,任何殼都可以。
   地圖字元:# 岩石  空白 沙地  . 發光位置(新殼)  $ 寄居蟹  * 寄居蟹在新殼上  @ 小鰻  + 小鰻在發光位置上
            a b c 小、中、大寄居蟹  A B C 小、中、大的殼(要大小一樣才算住進去)
            _ 冰(貝殼推上去會一直滑,直到撞到東西或滑出冰面)  > < ^ v 單向水流(只能順著箭頭方向進入)
            1 2 3 傳送漩渦(同一個數字的兩格互通;另一邊被擋住就不傳送) */
const SOKO_FACTS = ['寄居蟹自己不會長殼,牠住的是別的貝殼用過的空殼。', '寄居蟹長大了,就要找一個更大的殼來換。', '殼太小會擠到身體,殼太大又很重、走不動,所以要大小剛好。', '海邊的空貝殼可能是寄居蟹的家,不要把牠們帶回家喔。', '有時候好幾隻寄居蟹會排隊換殼,一隻換完,下一隻接著換。'];
let sokoN = 0;
const SZ = [.66, .42, .56, .72], SZN = ['', '小', '中', '大'];      // 寄居蟹和殼的大小(畫面縮放)與文字
const SKB = {
  D: { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] },
  ARROW: { '>': 'R', '<': 'L', '^': 'U', 'v': 'D' },
  parse(rows) {
    const h = rows.length, w = Math.max(...rows.map(r => r.length)), cell = [], goals = [], b = [], btype = [], gtype = {}; let p = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = rows[y][x] || ' ', i = y * w + x;
      cell.push('$@abc'.includes(c) ? ' ' : '*+ABC'.includes(c) ? '.' : c);
      if ('.*+ABC'.includes(c)) { goals.push(i); gtype[i] = 'ABC'.indexOf(c) + 1; }      // 0 = 任何殼都可以
      if ('$*abc'.includes(c)) { b.push(i); btype.push('abc'.indexOf(c) + 1); }
      if ('@+'.includes(c)) p = i;
    }
    const pair = {};
    for (let i = 0; i < cell.length; i++) if (/[1-9]/.test(cell[i])) { const j = cell.findIndex((c, k) => k !== i && c === cell[i]); pair[i] = j; }
    return { w, h, cell, goals, pair, btype, gtype, start: { p, b } };      // b 照地圖順序排,第 k 隻寄居蟹一直是第 k 隻(大小跟著牠)
  },
  // 一步:回傳新狀態(含這一步讓貝殼移動的路徑,畫動畫用)或 null(走不動)
  move(L, s, d) {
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
  fit: (L, k, i) => L.goals.includes(i) && (L.gtype[i] || 0) === (L.btype[k] || 0),      // 第 k 隻寄居蟹放在 i 格,算不算住進大小剛好的殼
  won: (L, s) => s.b.every((i, k) => SKB.fit(L, k, i)),
  key: (s, L) => s.p + '|' + (L ? s.b.map((i, k) => i + ':' + (L.btype[k] || 0)).sort().join(',') : s.b.join(',')),
  // 廣度優先搜尋最少步數;cap = 最多看幾個狀態。null = 真的推不出來了,undefined = 太多種走法、沒算完(兩種要分開說)
  solve(L, s0, cap = 3e5) {
    const prev = new Map([[SKB.key(s0, L), null]]), q = [s0], D = new Set(SKB.dead(L));
    for (let i = 0; i < q.length; i++) {
      const s = q[i]; if (SKB.won(L, s)) { const out = []; let k = SKB.key(s, L); while (prev.get(k)) { const [pk, d] = prev.get(k); out.push(d); k = pk; } return out.reverse().join(''); }
      if (q.length > cap) return undefined;
      for (const d of 'URDL') { const t = SKB.move(L, s, d); if (!t || t.b.some(x => D.has(x))) continue;      // 推進死角一定過不了,不用再往下找
        const k = SKB.key(t, L); if (!prev.has(k)) { prev.set(k, [SKB.key(s, L), d]); q.push({ p: t.p, b: t.b }); } }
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

GAMES.sokoban = (play, done, loc, Ls) => {
  const RS = loadResume(); let si = RS ? RS.si : 0; const scs = RS ? RS.scs || [] : [];
  let L, s, hist, dead = false, cs, ox, oy, els, tipAt = -1;
  // 走偏標準解才要現場算:Worker 裡算到 30 萬個盤面;退回主執行緒只算 6 萬,不會卡太久。30 萬在 iPad 上可能要好幾秒,所以等 10 秒
  const SW = solverWorker('SKB', SKB, [], { wait: 10000, fallback: (L, s) => SKB.solve(L, s, 6e4) });
  let asking = false, slow = 0;      // asking:按了提示還在算,先不能推;退一步、重來、離開會立刻取消
  const cancelAsk = () => { SW.cancel(); if (asking) PERF.hint--; asking = false; clearTimeout(slow); };
  play.innerHTML = `<div class="say" id="skt" style="left:20px;top:0;font-size:22px;padding:0 20px;z-index:3"></div><div id="skb" style="position:absolute;left:0;top:60px;width:740px;height:560px;touch-action:none"></div>`;
  const bar = play.querySelector('#skt'), board = play.querySelector('#skb');
  const xy = i => [ox + (i % L.w) * cs, oy + Math.floor(i / L.w) * cs];
  const info = () => { bar.innerHTML = (Ls.length > 1 ? zh('第' + (si + 1) + '回合') + ' / ' + Ls.length + '　' : '') + zh('步數') + ' ' + hist.length + '　' + zh('目標') + ' ≤ ' + Math.round(Ls[si].par * buff('par', 1)); };
  function load() {
    cancelAsk(); const sp = Ls[si]; L = SKB.parse(sp.m); s = L.start; hist = []; mv.length = 0; tipAt = -1;
    cs = Math.min(70, Math.floor(700 / L.w), Math.floor(540 / L.h)); ox = (740 - L.w * cs) / 2; oy = (560 - L.h * cs) / 2;
    const deadSet = buff('dead', 0) ? new Set(SKB.dead(L)) : new Set(), col = ['', '#7e57c2', '#00897b', '#ef6c00'];
    let h = '';
    L.cell.forEach((c, i) => {
      if (c === '#' ) { const [x, y] = xy(i); h += `<div style="position:absolute;left:${x}px;top:${y}px;width:${cs}px;height:${cs}px;background:#a1887f;border-radius:${cs * .22}px;box-shadow:inset 0 -${cs * .12}px 0 #7b5e57,inset 0 ${cs * .06}px 0 #bcaaa4"></div>`; return; }
      const [x, y] = xy(i), ice = c === '_', ar = SKB.ARROW[c], wp = /[1-9]/.test(c);
      h += `<div style="position:absolute;left:${x}px;top:${y}px;width:${cs}px;height:${cs}px;box-sizing:border-box;border:1px solid rgba(160,130,80,.25);background:${ice ? 'linear-gradient(135deg,#e3f6ff,#b9e6fb)' : ar ? '#a5dcf5' : (Math.floor(i / L.w) + i % L.w) % 2 ? '#f7e8c4' : '#fbefd2'};display:flex;align-items:center;justify-content:center;font-size:${cs * .5}px;color:#4a90b8">` +
        (ice ? '<span style="opacity:.55">❄</span>' : ar ? `<span style="display:inline-block;transform:rotate(${{ R: 0, D: 90, L: 180, U: 270 }[ar]}deg);font-weight:700">➜</span>` : wp ? `<span style="width:${cs * .8}px;height:${cs * .8}px;border-radius:50%;border:4px solid ${col[c] || '#7e57c2'};display:flex;align-items:center;justify-content:center">🌀</span>` : '') +
        (L.goals.includes(i) ? `<span style="position:absolute;width:${cs * .7}px;height:${cs * .7}px;border-radius:50%;background:radial-gradient(#fff6b0,#ffd54f 55%,rgba(255,213,79,0) 72%);box-shadow:0 0 ${cs * .25}px #ffd54f"></span>` + (L.gtype[i] ? `<span style="position:absolute;font-size:${cs * SZ[L.gtype[i]] * .8}px;line-height:1">🐚</span><span style="position:absolute;right:2px;bottom:0;font-size:${cs * .24}px;font-weight:700;color:#8a5a2a">${SZN[L.gtype[i]]}</span>` : '') : '') +
        (deadSet.has(i) ? `<span style="position:absolute;color:#e57373;font-size:${cs * .35}px;opacity:.7">✕</span>` : '') + '</div>';
    });
    board.innerHTML = h;
    els = { p: document.createElement('div'), b: L.start.b.map(() => document.createElement('div')) };
    const ew = Math.round(cs * .5);
    els.p.style.cssText = `position:absolute;width:${cs}px;height:${cs}px;display:flex;align-items:center;justify-content:center;transition:left .12s,top .12s;z-index:3;pointer-events:none`;
    els.p.innerHTML = `<div style="width:${ew}px;height:${Math.round(ew * 1.8)}px;overflow:hidden;transform:scale(${Math.min(1, cs * .95 / (ew * 1.8))})">${eelSVG(S.active, S.eels[S.active].outfit, ew)}</div>`;
    els.b.forEach(e => { e.style.cssText = `position:absolute;width:${cs}px;height:${cs}px;display:flex;align-items:center;justify-content:center;font-size:${cs * .66}px;transition:left .12s,top .12s,filter .2s;z-index:2;pointer-events:none`; e.innerHTML = '🦀'; const t = L.btype[els.b.indexOf(e)]; if (t) { e.style.fontSize = cs * SZ[t] + 'px'; e.insertAdjacentHTML('beforeend', `<span style="position:absolute;right:2px;bottom:0;font-size:${cs * .24}px;font-weight:700;color:#fff;text-shadow:0 1px 2px #333">${SZN[t]}</span>`); } });
    board.append(els.p, ...els.b); draw(); info();
    if (buff('tip', 0)) setTimeout(() => !dead && hint(true), 700);
  }
  function draw(anim) {
    const put1 = (e, i, ms) => { const [x, y] = xy(i); e.style.transitionDuration = ms + 's'; e.style.left = x + 'px'; e.style.top = y + 'px'; };
    put1(els.p, s.p, anim ? .12 : 0);
    s.b.forEach((i, k) => { put1(els.b[k], i, anim ? .12 * Math.max(1, anim) : 0); const g = SKB.fit(L, k, i); els.b[k].style.filter = g ? 'drop-shadow(0 0 8px #ffd54f) brightness(1.08)' : ''; });
  }
  function go(d) {
    if (dead || asking) return; const t = SKB.move(L, s, d);
    if (!t) { SND.soft(); return; }
    hist.push(s); const moved = t.path ? t.path.length - 1 : 0; s = { p: t.p, b: t.b };
    SND.pop(); draw(moved || 1); info();
    if (SKB.won(L, s)) win();
  }
  function win() {
    dead = true; SND.ok();
    const par = Ls[si].par * buff('par', 1), sc = Math.min(1, par / Math.max(1, hist.length));   // 重來不扣分(重來 = 整局重新挑戰);用提示最多 2 顆星,由 judgeStars 處理
    scs.push(sc); si++;
    const F = SOKO_FACTS[sokoN++ % SOKO_FACTS.length]; toast('寄居蟹都住進新殼了!', 1600); say(F, 'guide'); setTimeout(() => toast('🐚 ' + F, 4200), 1700);      // 每過一回合說一個寄居蟹小知識
    setTimeout(() => { if (si >= Ls.length) done({ sc: scs.reduce((a, b) => a + b, 0) / scs.length }); else { saveResume({ si, scs }); dead = false; load(); } }, 2600);
  }
  function hint(free) {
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
  const undo = () => { cancelAsk(); if (dead || !hist.length) return; s = hist.pop(); mv.pop(); SND.pop(); syncEls(); info(); };
  const restart = () => { cancelAsk(); if (dead) return; s = L.start; hist = []; mv.length = 0; syncEls(); info(); };
  function syncEls() { draw(0); }
  // 方向鍵、滑動、畫面上的十字鍵
  const kd = e => { const d = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R', w: 'U', s: 'D', a: 'L', d: 'R' }[e.key]; if (d) { e.preventDefault(); go2(d); } };
  window.addEventListener('keydown', kd);
  let sw = null;
  board.onpointerdown = e => { sw = [e.clientX, e.clientY]; };
  board.onpointerup = e => {
    if (!sw) return;
    const sc = window.SC || 1, dx = (e.clientX - sw[0]) / sc, dy = (e.clientY - sw[1]) / sc; sw = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) >= 24) { go2(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); return; }
    const r = board.getBoundingClientRect(), gx = Math.floor(((e.clientX - r.left) / sc - ox) / cs), gy = Math.floor(((e.clientY - r.top) / sc - oy) / cs);
    const px = s.p % L.w, py = Math.floor(s.p / L.w);
    if (gx === px && gy === py - 1) go2('U');
    else if (gx === px && gy === py + 1) go2('D');
    else if (gy === py && gx === px - 1) go2('L');
    else if (gy === py && gx === px + 1) go2('R');
  };
  const pad = {}, P = { U: ['⬆️', 845, 250], L: ['⬅️', 770, 325], R: ['➡️', 920, 325], D: ['⬇️', 845, 400] };
  Object.keys(P).forEach(d => { const b = put(play, btn(P[d][0], P[d][1], P[d][2], () => go2(d), '', 76)); b.style.height = '72px'; b.style.padding = '0'; b.style.fontSize = '34px'; b.onclick = () => go2(d); pad[d] = b; });
  [['↶ 退一步', 500, undo], ['↺ 重來', 575, () => { cancelAsk(); if (!dead && hist.length) restartAsk(restart); }]].forEach(([l, y, f]) => { const b = put(play, btn(l, 760, y, f, '', 244)); b.style.fontSize = '26px'; b.style.padding = '0 10px'; });
  load(); say('幫寄居蟹搬家!把牠推到發光的新殼,殼的大小要剛好喔。只能推、不能拉。可以用十字鍵、方向鍵,或在海底滑一下');
  window.__soko = { get L() { return L; }, get s() { return s; }, go: go2, undo, restart, get moves() { return hist.length; } };
  return { stop() { dead = true; clearTimeout(slow); asking = false; SW.stop(); window.removeEventListener('keydown', kd); }, hint: () => hint(false) };
};
