'use strict';
/* ===== 調色花園(彩虹花園拼圖):點兩塊方塊交換顏色。同一種顏色全部連在一起就會開花;
   混色要同時碰到調出它的兩種顏色才會開花:紅+黃=橘、藍+黃=綠、紅+藍=紫(二次色,碰到兩種原色);
   E-1 新增三次色(色相環上原色和相鄰二次色的中間色),一共 12 色、12 種植物:橘紅=紅+橘、黃橘=黃+橘、黃綠=黃+綠、藍綠=藍+綠、藍紫=藍+紫、紅紫=紅+紫。全部開花就過關,沒有時間限制 =====
   關卡格式:g = 完成時的樣子(R 紅 Y 黃 B 藍 O 橘 G 綠 P 紫;小寫 = 鎖住不能動;. = 沒有方塊)
            p = 傳送花圃 [[x1, y1, x2, y2], …](兩格算是相鄰);k = 打亂幾次 */
const CZ = {
  COL: { R: '#ef5350', Y: '#ffd54f', B: '#42a5f5', O: '#ff9800', G: '#66bb6a', P: '#ab47bc', Q: '#f4693f', A: '#ffb300', L: '#c0ca33', T: '#26a69a', V: '#7e57c2', M: '#d81b60' },
  NAME: { R: '紅', Y: '黃', B: '藍', O: '橘', G: '綠', P: '紫', Q: '橘紅', A: '黃橘', L: '黃綠', T: '藍綠', V: '藍紫', M: '紅紫' },
  MIX: { O: 'RY', G: 'BY', P: 'RB', Q: 'RO', A: 'YO', L: 'YG', T: 'BG', V: 'BP', M: 'RP' },
  PLANT: {      // 12 色 12 植物:[名字, 圖示, 知識句]
    R: ['玫瑰', '🌹', '玫瑰有紅、粉、白、黃好多種顏色,莖上有刺可以保護自己。'],
    Q: ['鳳凰木', '🌺', '鳳凰木夏天會開滿橘紅色的花,很多學校在畢業的季節都能看到。'],
    O: ['金針花', '🏵️', '金針花是橘黃色的花,花還沒開的花苞可以曬乾做成金針菜。'],
    A: ['向日葵', '🌻', '向日葵的花盤很大,年輕的向日葵會跟著太陽轉動。'],
    Y: ['油菜花', '🌼', '油菜花田會開出一大片黃色的花,油菜的種子可以榨油。'],
    L: ['茶樹嫩芽', '🍃', '茶樹最嫩的新芽是淡黃綠色的,採茶最喜歡採一個芽加兩片嫩葉。'],
    G: ['竹子', '🎋', '竹子長得很快,有些竹子一天可以長高好幾十公分。'],
    T: ['尤加利', '🌿', '尤加利的葉子是藍綠色的,聞起來涼涼香香,無尾熊很愛吃。'],
    B: ['繡球花', '💠', '繡球花的顏色和土壤有關,土壤偏酸時,常常會開出藍色的花。'],
    V: ['鳶尾花', '⚜️', '鳶尾花的花瓣有藍紫色,日本很多庭園和濕地都有種。'],
    P: ['薰衣草', '🪻', '薰衣草開紫色的小花,聞起來香香的,可以讓人放鬆。'],
    M: ['九重葛', '🌸', '九重葛紅紫色的「花瓣」其實是葉子變成的,真正的花很小,藏在中間。']
  },
  parse(sp) {
    const h = sp.g.length, w = sp.g[0].length, tgt = [], lock = [];
    sp.g.forEach(r => [...r].forEach(c => { tgt.push(c === '.' ? null : c.toUpperCase()); lock.push(c !== '.' && c === c.toLowerCase()); }));
    const nb = tgt.map((_, i) => { const x = i % w, y = Math.floor(i / w); return [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [x + dx, y + dy]).filter(([X, Y]) => X >= 0 && Y >= 0 && X < w && Y < h).map(([X, Y]) => Y * w + X); });
    (sp.p || []).forEach(([a, b, c, d]) => { const i = b * w + a, j = d * w + c; nb[i].push(j); nb[j].push(i); });
    return { w, h, tgt, lock, nb, portal: (sp.p || []).flatMap(([a, b, c, d]) => [b * w + a, d * w + c]) };
  },
  // 每一格開花了沒:這個顏色全部連成一塊;混色還要碰到調出它的兩種顏色
  bloom(L, cur) {
    const out = cur.map(() => false), done = {};
    for (const c of Object.keys(CZ.COL)) {
      const cells = cur.map((x, i) => x === c ? i : -1).filter(i => i >= 0); if (!cells.length) continue;
      const seen = new Set([cells[0]]), q = [cells[0]];
      for (let k = 0; k < q.length; k++) L.nb[q[k]].forEach(j => { if (cur[j] === c && !seen.has(j)) { seen.add(j); q.push(j); } });
      let ok = seen.size === cells.length;
      if (ok && CZ.MIX[c]) ok = [...CZ.MIX[c]].every(pc => cells.some(i => L.nb[i].some(j => cur[j] === pc)));
      if (ok) cells.forEach(i => { out[i] = true; });
      done[c] = ok;
    }
    return out;
  },
  allBloom: (L, cur) => CZ.bloom(L, cur).every((b, i) => b || cur[i] == null),
  // 交換次數的標準(和設計好的完成圖比):先把「兩塊互換就都對」的配對換掉,其他每次至少放對一塊
  par(L, cur) {
    const A = cur.slice(); let sw = 0; const bad = () => A.map((c, i) => i).filter(i => A[i] && !L.lock[i] && A[i] !== L.tgt[i]);
    for (const i of bad()) { if (A[i] === L.tgt[i]) continue; const j = bad().find(j => A[j] === L.tgt[i] && A[i] === L.tgt[j]); if (j != null) { [A[i], A[j]] = [A[j], A[i]]; sw++; } }
    for (const i of bad()) { if (A[i] === L.tgt[i]) continue; const j = bad().find(j => j !== i && A[j] === L.tgt[i]); [A[i], A[j]] = [A[j], A[i]]; sw++; }
    return sw;
  },
  scramble(L, k, seed) {
    const R = mulb(seed), cur = L.tgt.slice(), free = cur.map((c, i) => i).filter(i => cur[i] && !L.lock[i]);
    for (let t = 0; t < 400; t++) {
      for (let s = 0; s < k; s++) { const i = free[Math.floor(R() * free.length)], j = free[Math.floor(R() * free.length)]; if (cur[i] !== cur[j]) [cur[i], cur[j]] = [cur[j], cur[i]]; }
      if (!CZ.allBloom(L, cur) && CZ.par(L, cur) >= Math.min(k, 2)) return cur;
    }
    return cur;
  }
};
// 開花的圖(SVG,隨格子大小縮放):照 PLANT 的植物畫,花 = [瓣數, 花瓣寬, 花瓣長, 花心],葉子和薰衣草 = 莖加上一片一片 [x, y, 寬, 長, 轉幾度]
const CZ_PETAL = { R: [5, 6.5, 9, 6], Q: [5, 5, 9.5, 4], O: [6, 4.5, 10, 4], A: [14, 2.6, 6, 8.5], Y: [4, 6.5, 8.5, 5], B: [4, 8, 8, 3], V: [3, 6.5, 10.5, 4], M: [3, 9, 9.5, 3] };
const CZ_STEM = {
  L: [[20, 13, 3.2, 10, 0], [12, 20, 4.6, 10, -45], [28, 20, 4.6, 10, 45]],      // 茶:一個芽加兩片嫩葉
  G: [[20, 12, 2.6, 10, 0], [12, 18, 2.6, 10, -45], [28, 18, 2.6, 10, 45], [12, 29, 2.4, 9, -70], [28, 29, 2.4, 9, 70]],
  T: [[20, 7, 4, 5, 0], [12, 14, 5.5, 5.5, 0], [28, 14, 5.5, 5.5, 0], [12, 27, 5.5, 5.5, 0], [28, 27, 5.5, 5.5, 0]],
  P: [[20, 6, 3, 4, 0], [15.5, 12, 3.4, 4, -30], [24.5, 12, 3.4, 4, 30], [15, 19, 3.6, 4, -30], [25, 19, 3.6, 4, 30], [16, 26, 3.4, 4, -30], [24, 26, 3.4, 4, 30]]
};
const czFlower = (c, s) => `<svg viewBox="0 0 40 40" width="${s}" height="${s}">` + (CZ_STEM[c]
  ? `<path d="M20 38 V8" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><g fill="#fff" opacity=".92">${CZ_STEM[c].map(([x, y, rx, ry, r]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${x} ${y})"/>`).join('')}</g>`
  : (([n, rx, ry, r]) => `<g fill="#fff" opacity=".92">${Array.from({ length: n }, (_, i) => `<ellipse cx="20" cy="${ry + 1}" rx="${rx}" ry="${ry}" transform="rotate(${i * 360 / n} 20 20)"/>`).join('')}</g><circle cx="20" cy="20" r="${r}" fill="#fff3a0" stroke="#e0a800" stroke-width="1.5"/>`)(CZ_PETAL[c])) + '</svg>';

MGL.colorzzle = [
  { t: '同色的方塊全部連在一起,就會開花', k: 2, s: 0,
    g: ['RRYY', 'RRYY', 'RRYY'] },
  { t: '三種原色:紅、黃、藍都要各自連成一片', k: 3, s: 1,
    g: ['RRYY', 'RRYY', 'BBYY', 'BBBB'] },
  { t: '彎彎曲曲的花圃:顏色可以轉彎連起來', k: 4, s: 2,
    g: ['RRRBB', 'RYYBB', 'RYYYB', 'RRYBB'] },
  { t: '🟠橘色(金針花):橘是紅加黃!橘色要同時碰到紅色和黃色', k: 3, s: 3,
    g: ['RROYY', 'RROYY', 'RROYY'] },
  { t: '🟢綠色(竹子):綠是藍加黃!綠色要同時碰到藍色和黃色', k: 4, s: 4,
    g: ['BBGYY', 'BBGYY', 'BGGYY'] },
  { t: '🟣紫色(薰衣草):紫是紅加藍!紫色要同時碰到紅色和藍色', k: 4, s: 5,
    g: ['RRPBB', 'RPPPB', 'RRPBB'] },
  { t: '三種混色一起種[ㄓㄨㄥˋ]:橘、綠、紫都要碰到兩種原色', k: 6, s: 6,
    g: ['RRRPB', 'RRPPB', 'OOPBB', 'YOGBB', 'YYGGB'] },
  { t: '🔒鎖住的方塊:不能移動,要繞著它排', k: 5, s: 7,
    g: ['RRrOY', 'RROOY', 'BBGYY', 'bBGYY'] },
  { t: '更多鎖住的方塊:先看鎖在哪裡再動手', k: 7, s: 8,
    g: ['yYYGBB', 'yYGGbB', 'OOOBBB', 'RrOPPB', 'RRRRPB'] },
  { t: '🌀傳送花圃:兩個同色圈圈的格子算是連在一起', k: 4, s: 9, p: [[1,1,3,2]],
    g: ['RR.YY', 'RR.YY', 'BB.RR', 'BB.RR'] },
  { t: '傳送花圃加混色:混色也能透過傳送碰到原色', k: 6, s: 10, p: [[2,1,4,0],[2,3,5,3]],
    g: ['YYO.OR', 'YOO.RR', 'GG..PP', 'BBB.PB'] },
  { t: '大花園:六種顏色一起排', k: 9, s: 11,
    g: ['RRRPBB', 'RRPPBB', 'ROOPGB', 'YYOGGB', 'YYYGBB', 'YYYGBB'] },
  { t: '大花園加鎖:鎖住的方塊變多了', k: 10, s: 12,
    g: ['rRRPBB', 'RRPPBb', 'ROOPGB', 'YYOGGB', 'YyYGBB', 'YYYGbB'] },
  { t: '大花園加傳送:有兩組傳送花圃', k: 10, s: 13, p: [[2,1,4,1],[2,4,4,4]],
    g: ['RRR.BBB', 'RPP.PBB', 'OOP.GGB', 'YOO.GYY', 'YYY.YYY'] },
  { t: '超大彩虹花園:方塊最多的一關', k: 12, s: 14,
    g: ['RRRRPBBB', 'RROPPPBB', 'YOOOPGBB', 'YYOGGGBB', 'YYYYGBBB', 'YYYYGGBB'] },
  { t: '終極花園:鎖、傳送、六種顏色全部一起', k: 16, s: 15, p: [[3,1,5,1],[3,3,5,3],[2,4,5,4]],
    g: ['rRRP.BBB', 'RROP.PBb', 'YOOO.GBB', 'YyOG.GGB', 'YYYG.YYB'] },
  /* ---- E-1:三次色(色相環上原色和二次色的中間色),12 色 12 植物 ---- */
  { t: '🌺橘紅色(鳳凰木):橘紅是紅加橘!要碰到紅色和橘色', k: 4, s: 16,
    g: ['RROYY', 'RQOYY', 'RQOYY'] },
  { t: '🌻黃橘色(向日葵):黃橘是黃加橘!要碰到黃色和橘色', k: 4, s: 17,
    g: ['RROYY', 'RROAY', 'RROAY'] },
  { t: '🍃黃綠色(茶樹嫩芽):黃綠是黃加綠!要碰到黃色和綠色', k: 4, s: 18,
    g: ['BBGYY', 'BBGLY', 'BBGLY'] },
  { t: '🌿藍綠色(尤加利):藍綠是藍加綠!要碰到藍色和綠色', k: 4, s: 19,
    g: ['BBGYY', 'BTGYY', 'BTGYY'] },
  { t: '⚜️藍紫色(鳶尾花):藍紫是藍加紫!要碰到藍色和紫色', k: 4, s: 20,
    g: ['RRPBB', 'RRPVB', 'RRPVB'] },
  { t: '🌸紅紫色(九重葛):紅紫是紅加紫!要碰到紅色和紫色', k: 4, s: 21,
    g: ['RMPBB', 'RRPBB', 'RRPBB'] },
  { t: '色相環花園:12 種顏色、12 種植物全部開花', k: 10, s: 22,
    g: ['RRQQAAYY', 'MRROOYYL', 'MPPBBGGL', 'MPVVTTGL'] },
  { t: '色相環花園加鎖:鎖住的方塊不能動', k: 12, s: 23,
    g: ['rRQQAAYy', 'MRROOYYL', 'MPPBBGGL', 'MPVVTTGl'] }
];

GAMES.colorzzle = (play, done, loc, Ls) => {
  const RS = loadResume(); let si = RS ? RS.si : 0; const scs = RS ? RS.scs || [] : [];
  let L, cur, hist = [], sel = -1, swaps = 0, par = 1, cs, ox, oy, dead = false, hl = [], seen = {};      // seen:這一關已經介紹過的植物
  play.innerHTML = `<div class="say" id="czt" style="left:20px;top:0;font-size:22px;padding:0 20px;z-index:3"></div><div id="czb" style="position:absolute;left:0;top:60px;width:770px;height:600px"></div><div id="czc" style="position:absolute;left:790px;top:80px;width:210px"></div>`;
  const bar = play.querySelector('#czt'), board = play.querySelector('#czb'), side = play.querySelector('#czc');
  const info = () => { bar.innerHTML = (Ls.length > 1 ? zh('第' + (si + 1) + '回合') + ' / ' + Ls.length + '　' : '') + zh('交換') + ' ' + swaps + ' ' + zh('次') + '　' + zh('目標') + ' ≤ ' + par; };
  function load() {
    const sp = Ls[si]; L = CZ.parse(sp); cur = CZ.scramble(L, sp.k || 3, 97 + (sp.s || 0) * 13 + (sp.k || 3) * 7 + L.w * 31); par = Math.max(1, CZ.par(L, cur)); hist = []; sel = -1; swaps = 0; hl = []; seen = {};
    cs = Math.min(100, Math.floor(740 / L.w), Math.floor(560 / L.h)); ox = (770 - L.w * cs) / 2; oy = (600 - L.h * cs) / 2;
    render(); info();
    if (buff('tip', 0)) setTimeout(() => !dead && hint(true), 800);
  }
  function render() {
    const bl = CZ.bloom(L, cur), mark = buff('mark', 0), bc = {};
    cur.forEach((c, i) => { if (c) bc[c] = bc[c] !== false && bl[i]; });
    const fresh = Object.keys(bc).filter(c => bc[c] && !seen[c]); fresh.forEach(c => { seen[c] = 1; });
    if (fresh.length && swaps > 0) { const P = CZ.PLANT[fresh[0]]; vTimeout(() => { toast(P[1] + ' ' + P[0] + ('LGT'.includes(fresh[0]) ? '長好了!' : '開花了!')); say(P[2], 'guide'); }, 80); }      // 新開花的顏色:說出植物的名字和一句知識
    const PC = ['#9c6bff', '#19b3c9', '#ff9f43'];      // 每一組傳送花圃一個顏色和號碼
    board.innerHTML = L.portal.map((i, k) => `<div style="position:absolute;left:${ox + (i % L.w) * cs - 4}px;top:${oy + Math.floor(i / L.w) * cs - 4}px;width:${cs + 8}px;height:${cs + 8}px;border-radius:${cs * .3}px;background:${PC[k >> 1]};opacity:.95"><span style="position:absolute;right:-6px;top:-10px;width:26px;height:26px;border-radius:50%;background:#fff;border:3px solid ${PC[k >> 1]};font-size:17px;font-weight:700;line-height:26px;text-align:center;color:${PC[k >> 1]};z-index:2">${(k >> 1) + 1}</span></div>`).join('') +
      cur.map((c, i) => {
        if (!c) return ''; const x = ox + (i % L.w) * cs, y = oy + Math.floor(i / L.w) * cs, on = sel === i, hi = hl.includes(i);
        return `<div data-i="${i}" style="position:absolute;left:${x + 4}px;top:${y + 4}px;width:${cs - 8}px;height:${cs - 8}px;box-sizing:border-box;border-radius:${cs * .22}px;background:${CZ.COL[c]};border:${on ? 5 : 3}px solid ${on ? '#fff' : 'rgba(80,50,20,.35)'};box-shadow:${on ? '0 0 0 4px #ff9800,' : hi ? '0 0 0 6px #ffd54f,' : ''}inset 0 -${cs * .08}px 0 rgba(0,0,0,.15);display:flex;align-items:center;justify-content:center;cursor:${L.lock[i] ? 'default' : 'pointer'};transition:transform .15s;${on ? 'transform:scale(1.08);' : ''}touch-action:manipulation">` +
          (bl[i] ? czFlower(c, cs * .7) : `<span style="width:${cs * .16}px;height:${cs * .16}px;border-radius:50%;background:rgba(255,255,255,.75)"></span>`) +
          (L.lock[i] ? `<span style="position:absolute;right:2px;bottom:0;font-size:${cs * .26}px">🔒</span>` : '') +
          (mark && c === L.tgt[i] && !L.lock[i] ? `<span style="position:absolute;left:3px;top:0;font-size:${cs * .24}px;color:#fff;font-weight:700;text-shadow:0 1px 2px #333">✓</span>` : '') + '</div>';
      }).join('');
    board.querySelectorAll('[data-i]').forEach(e => e.onclick = () => tap(+e.dataset.i));
    const cols = [...new Set(cur.filter(Boolean))];
    const leg = '<div class="say" style="position:static;font-size:18px;white-space:normal;padding:6px 10px;line-height:1.5">' + cols.map(c => `<span style="display:inline-block;width:18px;height:18px;border-radius:5px;background:${CZ.COL[c]};vertical-align:middle"></span> ${zh(CZ.NAME[c])}${zh(CZ.PLANT[c][0])}${bc[c] ? ' ✅' : ''}`).join('<br>') + '</div>';      // 色卡:這一關有哪些顏色、對應哪一種植物
    side.innerHTML = leg;
    if (buff('count', 0)) {      // 高空視野:每種顏色還差幾塊
      side.innerHTML = leg + `<div class="say" style="position:static;font-size:20px;white-space:normal;padding:8px 12px">${zh('還沒開花')}<br>` + cols.map(c => `<span style="display:inline-block;width:22px;height:22px;border-radius:6px;background:${CZ.COL[c]};vertical-align:middle"></span> ${zh(CZ.NAME[c])} ${cur.filter((x, i) => x === c && !bl[i]).length}`).join('<br>') + '</div>';
    }
  }
  function tap(i) {
    if (dead || L.lock[i]) { if (L.lock[i]) { SND.soft(); toast('🔒 這一塊鎖住了,不能移動'); } return; }
    if (sel < 0) { sel = i; SND.pop(); render(); return; }
    if (sel === i) { sel = -1; render(); return; }
    if (cur[sel] === cur[i]) { sel = i; SND.pop(); render(); return; }      // 同色不用換,改選這一塊
    hist.push({ cur: cur.slice(), swaps });
    [cur[sel], cur[i]] = [cur[i], cur[sel]]; swaps++; sel = -1; hl = []; SND.pop(); render(); info();
    if (CZ.allBloom(L, cur)) win();
  }
  function win() {
    dead = true; SND.ok(); toast('🌸 整座花園都開花了!', 1800);
    const sc = Math.min(1, par / Math.max(1, swaps));      // 用提示最多 2 顆星,由 judgeStars 處理
    scs.push(sc); si++;
    setTimeout(() => { if (si >= Ls.length) done({ sc: scs.reduce((a, b) => a + b, 0) / scs.length }); else { saveResume({ si, scs }); dead = false; load(); } }, 1500);
  }
  function hint(free) {
    if (dead) { PERF.hint--; return; }      // 已經過關,不算用了提示
    // 找一組交換:把一塊放到完成圖的位置(最好兩塊都放對)
    const bad = cur.map((c, i) => i).filter(i => cur[i] && !L.lock[i] && cur[i] !== L.tgt[i]);
    let pair = null;
    for (const i of bad) { const j = bad.find(j => cur[j] === L.tgt[i] && cur[i] === L.tgt[j]); if (j != null) { pair = [i, j]; break; } }
    if (!pair && bad.length) { const i = bad[0], j = bad.find(j => cur[j] === L.tgt[i]); if (j != null) pair = [i, j]; }
    if (!pair) return;
    hl = pair; sel = -1; render(); toast('試試看交換發光的兩塊'); if (free) compFire();
    vTimeout(() => { if (hl === pair) { hl = []; render(); } }, 2600);      // 遊戲時間:說明念完後還亮著
  }
  const undo = () => { if (dead || !hist.length) return; const h = hist.pop(); cur = h.cur; swaps = h.swaps; sel = -1; hl = []; SND.pop(); render(); info(); };
  const restart = () => { if (dead) return; load(); };
  [['↶ 上一步', 500, undo], ['↺ 重來', 575, () => { if (!dead && swaps) restartAsk(restart); }]].forEach(([l, y, f]) => { const b = put(play, btn(l, 790, y, f, '', 210)); b.style.fontSize = '24px'; b.style.padding = '0 10px'; });
  load(); say('點兩塊方塊交換位置。同一種顏色全部連在一起就會開花,混色要碰到調出它的兩種顏色才會開花!');
  window.__cz = { get L() { return L; }, get cur() { return cur; }, tap, get swaps() { return swaps; }, get par() { return par; } };
  return { stop() { dead = true; }, hint: () => hint(false) };
};
