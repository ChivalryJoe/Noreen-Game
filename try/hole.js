'use strict';
/* 異洞雙鰻:機關工廠(側面)的畫面和操作。規則、物理在 hole_lv.js,房間在 hole_lv.js 和 hole_rooms.js,選單、故事、音樂、收藏冊在 hole_ui.js,背景的圖在 hole_art.js */
(() => {
  const { tone, noise, SND } = HUI.snd;      // 音效可以單獨關掉
  const VW = 1024, VH = 588, COL = { b: ['#2f8fe8', '#bfe2ff'], o: ['#f08a1d', '#ffe0b8'] }, INKC = '#4a3826', sv = (w, h, s, o = '') => `<svg viewBox="0 0 ${w} ${h}" fill="none" stroke="${INKC}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" ${o}>${s}</svg>`;
  const P = {
    l: sv(60, 60, '<path d="M38 10 L14 30 L38 50Z" fill="#8fcbe0"/>', 'class="ar"'), r: sv(60, 60, '<path d="M22 10 L46 30 L22 50Z" fill="#8fcbe0"/>', 'class="ar"'), j: sv(60, 60, '<path d="M30 6 L48 28 H37 V42 H23 V28 H12Z" fill="#a8dc9c"/><path d="M12 53 H48" stroke-width="5"/>'),
    t: sv(60, 60, '<rect x="16" y="26" width="28" height="26" rx="4" fill="#e8b878"/><path d="M16 26 L44 52 M44 26 L16 52" stroke-width="2"/><path d="M30 20 V5 M22 12 L30 4 L38 12" stroke-width="5"/>'), u: sv(60, 60, '<rect x="16" y="28" width="28" height="24" rx="4" fill="#e8b878"/><path d="M16 28 L44 52 M44 28 L16 52" stroke-width="2"/><path d="M30 4 V20 M22 13 L30 21 L38 13" stroke-width="5"/>'),
    s: sv(60, 60, '<path d="M8 48 H48 Q55 47 53 37 V24 M45 48 Q42 36 44 30" /><path d="M10 48 Q4 24 26 22 Q46 22 44 47Z" fill="#e8b878"/><path d="M27 44 Q15 42 18 33 Q23 26 31 31 Q35 37 28 38"/><path d="M50 24 L46 14 M54 24 L57 14"/>'),
    list: sv(32, 32, '<rect x="4" y="4" width="10" height="10" rx="2" fill="#ffe0a0"/><rect x="18" y="4" width="10" height="10" rx="2" fill="#ffe0a0"/><rect x="4" y="18" width="10" height="10" rx="2" fill="#ffe0a0"/><rect x="18" y="18" width="10" height="10" rx="2" fill="#ffe0a0"/>'), undo: sv(32, 32, '<path d="M12 6 L5 13 L12 20 M6 13 H19 Q27 13 27 20 Q27 26 19 26 H12" stroke-width="4"/>'), again: sv(32, 32, '<path d="M26 16 A10 10 0 1 1 22 8 M23 3 V10 H16" stroke-width="4"/>'), bulb: sv(32, 32, '<path d="M16 3 Q26 3 26 13 Q26 18 21 21 V25 H11 V21 Q6 18 6 13 Q6 3 16 3Z" fill="#ffe48a"/><path d="M12 29 H20"/>'),
    hole: c => sv(60, 60, `<ellipse cx="30" cy="30" rx="15" ry="24" fill="#2b2440" stroke="${COL[c][0]}" stroke-width="9"/>`)
  };
  // 環的圖:藍洞、橘洞和一大一小的鰻;重力環是倒掛的鰻,箭頭指回洞的那一面
  const RING = {
    '': sv(180, 80, `<ellipse cx="34" cy="40" rx="13" ry="30" fill="#2b2440" stroke="${COL.b[0]}" stroke-width="7"/><ellipse cx="146" cy="40" rx="13" ry="30" fill="#2b2440" stroke="${COL.o[0]}" stroke-width="7"/><path d="M62 40 H116 M106 30 L118 40 L106 50 M72 30 L60 40 L72 50" stroke-width="4"/>`),
    size: sv(180, 80, `<ellipse cx="26" cy="40" rx="12" ry="32" fill="#2b2440" stroke="${COL.b[0]}" stroke-width="7"/><ellipse cx="158" cy="40" rx="7" ry="16" fill="#2b2440" stroke="${COL.o[0]}" stroke-width="7"/>${HART.eel('a', 64, 68, 54)}<path d="M92 40 H114 M108 33 L116 40 L108 47 M98 33 L90 40 L98 47" stroke-width="4"/>${HART.eel('a', 130, 54, 27)}`),
    down: sv(180, 80, `<path d="M20 8 H160" stroke-width="7"/><ellipse cx="90" cy="10" rx="34" ry="7" fill="#2b2440" stroke="${COL.o[0]}" stroke-width="6"/>${HART.eel('a', 90, 17, 42, { r: 180 })}<path d="M134 62 V34 M126 43 L134 33 L142 43" stroke-width="4"/>`)
  };
  const cloud = (x, y, q, o = '') => `<path d="M${x - 16 * q} ${y + 8 * q} q${-10 * q} ${-1 * q} ${-7 * q} ${-10 * q} q${3 * q} ${-7 * q} ${11 * q} ${-5 * q} q${5 * q} ${-11 * q} ${16 * q} ${-4 * q} q${11 * q} ${-3 * q} ${11 * q} ${7 * q} q0 ${10 * q} ${-10 * q} ${12 * q}Z" fill="#fff" stroke="#e08a7a" ${o}/>`, wheel = (x, y, r) => `<g transform="translate(${x} ${y})">${[0, 1, 2, 3].map(i => `<path d="M0 0 Q${r * .2} ${-r * .9} ${r * .75} ${-r * .75} Q${r * .9} ${-r * .2} 0 0Z" transform="rotate(${i * 90})" fill="${i % 2 ? '#ffd24d' : '#7fd0c0'}"/>`).join('')}<circle r="${r * .16}" fill="#fff"/></g>`;
  Object.assign(RING, {
    jet: sv(180, 80, `<rect x="4" y="26" width="26" height="28" rx="5" fill="#d98a63"/><path d="M30 32 H40 V48 H30Z" fill="#c97a58"/>${cloud(66, 42, 1)}${cloud(104, 40, 1.15)}${wheel(152, 40, 30)}`),
    belt: sv(180, 80, `<rect x="6" y="46" width="168" height="24" rx="12" fill="#6d7788"/>${[0, 1, 2, 3, 4].map(i => `<circle cx="${22 + i * 34}" cy="58" r="7" fill="#d6dbe2"/>`).join('')}<rect x="30" y="12" width="32" height="32" rx="4" fill="#e2ab66"/><path d="M37 19 L55 37 M55 19 L37 37" stroke-width="2"/><path d="M84 28 H136 M124 17 L138 28 L124 39" stroke-width="5"/>`),
    ball: sv(180, 80, `<path d="M4 70 H176" stroke-width="5"/><circle cx="58" cy="42" r="26" fill="#8a93a3"/><path d="M40 34 Q46 22 60 22" stroke="#fff" stroke-width="5"/><path d="M98 34 H124 M98 50 H116" stroke-width="4"/>${HART.eel('a', 152, 68, 50)}`),
    weak: sv(180, 80, `<path d="M4 46 H34 V76 M176 46 H146 V76" stroke-width="5"/><path d="M34 46 H84 L90 54 L82 60 H34Z M146 46 H98 L104 54 L96 60 H146Z" fill="#d9a566"/><path d="M60 46 L66 53 L60 60 M122 46 L116 53 L122 60" stroke-width="2.4"/><rect x="72" y="8" width="36" height="36" rx="4" fill="#e2ab66"/><path d="M79 15 L101 37 M101 15 L79 37" stroke-width="2"/><path d="M90 64 V76 M84 70 L90 77 L96 70" stroke-width="3"/>`),
    goo: sv(180, 80, `<path d="M4 6 H176 V16 Q168 28 158 17 Q148 32 134 18 Q122 26 112 17 Q98 36 84 18 Q72 28 60 17 Q48 32 34 18 Q20 28 4 16Z" fill="#f6a8c6" stroke="#c9668f"/>${HART.eel('a', 84, 74, 54)}<path d="M112 52 H146 M138 43 L148 52 L138 61" stroke-width="4"/>`),
    hot: sv(180, 80, `<path d="M34 24 H172" stroke="#ff8a6b" stroke-width="16" opacity=".45"/><path d="M34 24 H172" stroke="#f0442e" stroke-width="8"/><path d="M34 24 H172" stroke="#fff1e6" stroke-width="2.6"/><rect x="6" y="8" width="30" height="32" rx="6" fill="#d6493b"/>${HART.eel('a', 84, 76, 40)}<path d="M112 58 H146 M138 50 L148 58 L138 66" stroke-width="4"/>`)
  });
  const TELL = {
    jet: ['噴氣口和風車', '噴氣口會噴出熱熱的蒸氣。\n鰻碰到，房間就重新開始；箱子碰到，會回到原來的地方。\n蒸氣也能穿過洞。吹到風車，門就會打開。\n蒸氣停了以後，風車還會再轉一下。', 'jet'],
    belt: ['傳送帶', '傳送帶會把上面的東西往箭頭的方向送。箱子、鐵球、鰻都一樣。\n順著走，會更快；逆著走，會變慢。\n有些傳送帶連著開關。踩住了，才會動，或是換方向。', 'belt'],
    ball: ['大鐵球', '大鐵球一直滾，碰到牆就往回滾。\n鰻碰到滾動的鐵球，房間就重新開始。停住的鐵球不會傷人。\n它和一隻鰻一樣重。滾到開關上，就會停下來壓住。\n鐵球也能穿過洞。', 'ball'],
    weak: ['會垮的木板', '東西太重，木板就會先裂開，再垮掉。裂開以後，跳開也來不及。\n看木板下面的重量條：滿了，就是太重。拿在手上的東西也算。\n垮掉的木板不會自己修好。掉進深坑，房間就重新開始。', 'weak'],
    goo: ['黏黏牆', '粉紅色的地方黏黏的，碰到就黏住，不會往下掉。\n黏在天花板上，可以慢慢往旁邊爬。\n想放手的時候，就按跳，或是往外走。\n黏住的時候，也可以慢慢看，慢慢開洞。', 'goo'],
    hot: ['熱光束', '紅色的光束很燙。\n鰻碰到，房間就重新開始；箱子碰到，會回到原來的地方，也擋不住它。\n熱光束和光一樣，能穿過洞，也能打開接收器。\n光束的上面和下面都可以走，只要不碰到。', 'hot'],
    base: ['兩隻鰻，一對洞', '點一下白色的牆，就能開洞。\n從藍色進去，會從橘色出來；反過來也可以。\n兩隻鰻共用同一對洞。只要有一隻看得到，就能開。\n點另一隻鰻，就換牠走。兩隻都到出口就過關。', ''],
    size: ['大小環', '藍色進、橘色出：變成一半大。\n橘色進、藍色出：變成兩倍大。\n長、寬、高都變一半，重量只剩八分之一。', 'size'],
    down: ['重力環', '從哪一面牆出來，那面牆就是你的「下面」。\n每樣東西都有自己的「下面」，再穿一次才會變。\n剛出來會站在洞口上，走開以後才能再進去。', 'down'],
    light: ['光', '光直直往前走，碰到箱子會停住。\n光也能穿過洞。\n照到接收器，門就會打開。', '']
  };
  const why = { small: '這面牆太窄，放不下這個洞。', see: '現在沒有鰻看得到那裡。', lap: '兩個洞不能疊在一起。' };
  let mine = null;      // 自己設計的房間(gearroom.js):{ L 房間, name, ch 用哪一章的顏色, back(), won() }
  const chap = () => mine ? mine.ch : HUI.chOf(GM, cur), needTell = i => mine ? 'base' : i === 11 ? 'light' : HOLE.LV[i].tell || HOLE.LV[i].ring || 'base';
  const bead = (k, c) => ({ k, c });
  const GM = {
    page: 'hole', t: '機關工廠', st: () => T.hole, LV: HOLE.LV, CH: HOLE.CH, zone: HART.ZONE, art: () => HART.factory(GM), pics: HART.pics,
    open: [['shore', '海邊有一座老工廠，很久沒有人來了。海草爬上窗戶，機器全都停了。'], ['glass', '橘白鰻和黑斑鰻走進去看看。忽然，一片玻璃落下來，把牠們隔開了！'], ['rings', '牆上有兩個發光的洞，一個藍色，一個橘色。從藍色走進去，竟然從橘色走出來！'], ['team', '「我們用這對洞，把工廠修好吧！」']],
    story: [[['lamps', '最後一扇門打開了。工廠的燈，一盞一盞亮了起來。'], ['tower', '大齒輪慢慢轉了一圈。樓上傳來「咚、咚、咚」的聲音。那裡有一口好高好高的井。']],
      [['steam', '煙囪又冒出白白的蒸氣了。牠們飛得好高，連屋頂都快摸到了！'], ['belt', '樓下「喀、喀、喀」，傳送帶動了起來。上面有幾個還沒送出去的箱子。']],
      [['ball', '箱子都送到了。大鐵球也找到一個舒服的位置，停下來休息。'], ['sizes', '牆邊有一排齒輪，有的好大，有的好小。最小的那個門，只有箱子的一半高。要怎麼進去呢？']],
      [['turn', '最小的齒輪放回去了。齒輪一個接一個，全部轉了起來！'], ['up', '忽然，橘白鰻的帽子往上飛，黏在天花板上。這一區的「下面」，好像不太一樣。']],
      [['hat', '最後一個開關也打開了。帽子慢慢飄下來，剛好落在橘白鰻的頭上。'], ['ray', '工廠最高的地方，亮起一道又細又亮的光。它想照到哪裡去呢？']],
      [['alive', '光照進最大的機器。齒輪、傳送帶、吊車，全部動了起來！'], ['guest', '燈塔亮了，煙囪也冒著白白的蒸氣。小鎮的居民都跑來看。老工廠開張了！'], ['blink', '大家回家以後，工廠安靜了下來。地下室的門縫裡，有光一閃一閃的。好像有誰在裡面……']]],
    gifts: [{ n: 2, t: '泡泡花紋的洞口', rim: 'bub' }, { n: 5, t: '海邊項鍊', wear: { id: 'hole-beads', type: 'beads', n: '海邊項鍊', c: ['#8fcbe0', '#ffffff', '#2f8fe8'], pat: 'plain', deco: [], beads: [bead('shell', '#ffd9c7'), bead('ball', '#8fcbe0'), bead('star', '#ffd24d'), bead('ball', '#8fcbe0'), bead('shell', '#ffd9c7')] } }, { n: 8, t: '星星花紋的洞口', rim: 'star' },
      { n: 13, t: '工廠圍巾', wear: { id: 'hole-scarf', type: 'scarf', n: '工廠圍巾', c: ['#2f8fe8', '#f08a1d', '#fff6dc'], pat: 'stripe', deco: [{ k: 'button', c: '#ffd24d' }], beads: [] } }, { n: 19, t: '幸運草花紋的洞口', rim: 'clover' }, { n: 26, t: '維修毛帽', wear: { id: 'hole-beanie', type: 'beanie', n: '維修毛帽', c: ['#f2b33d', '#4d7f9c', '#ffffff'], pat: 'plain', deco: [{ k: 'star', c: '#ffffff' }], beads: [] } }, { n: 34, t: '雪花花紋的洞口', rim: 'snow' }]
  };
  const img = {}; const pic = f => { if (!img[f]) { img[f] = new Image(); img[f].src = eelSrc(f); } return img[f]; };
  const PI = {}, petImg = k => PI[k] || (PI[k] = Object.assign(new Image(), { src: 'data:image/svg+xml;utf8,' + encodeURIComponent(HUI.pet(k).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="216" height="216" ')) }));
  let cur = null, lastZy = null, S, L, I, col, slow, acc, demo, busy, fx, C, U, OX, OY, back, time, stay, A, wind, step;

  function room(sc, i, X) {
    if (!X && (!T.hole.from || T.hole.from === 'hall')) sc.classList.add('hall-room');
    mine = X || null; cur = X ? null : i; L = X ? X.L : HOLE.LV[i]; stay = 0;
    sc.innerHTML = `<canvas class="ho-c"></canvas><div class="ho-top">${btn(X ? '回去' : '選房間', 'w', P.list)}${X ? '<button hidden></button>' : btn('提示', '', P.bulb)}${btn('退一步', 'w', P.undo)}${btn('重來', 'w', P.again)}</div>
      <div class="ho-b">${[['l', 10, '往左'], ['r', 106, '往右'], ['j', 202, '跳'], ['t', 298, '拿或放箱子'], ['w', 404, '換另一隻鰻'], ['s', 500, '慢動作'], ['b', 808, '開藍洞'], ['o', 914, '開橘洞']].map(([k, x, n]) => `<button class="ho-k" data-k="${k}" style="left:${x}px" aria-label="${n}">${k === 'b' || k === 'o' ? P.hole(k) : P[k] || ''}</button>`).join('')}<div class="ho-i"><span>${zh(X ? X.name : `${HUI.noOf(GM, i)}　${L.t}`)}</span>${needTell(i) !== 'base' ? `<button aria-label="說明">${RING[needTell(i)] ? RING[needTell(i)] : sv(100, 44, '<circle cx="18" cy="22" r="9" fill="#ffe48a"/><path d="M32 22 H88 M80 14 L89 22 L80 30" stroke="#eab13a" stroke-width="5"/>')}</button>` : ''}</div></div>`;
    fit($('.ho-c', sc)); restart(); paintBack(); HUI.music(chap(), C);
    const T4 = $$('.ho-top button', sc); tap(T4[0], () => { SND.pop(); if (X) X.back(); else go('hole', -1); }); tap(T4[1], () => { SND.pop(); hint(sc); }); tap(T4[2], () => { if (busy) return; stopDemo(); if (S.undo()) { SND.soft(); fx = []; } else SND.no(); }); tap(T4[3], () => { if (busy) return; SND.soft(); restart(); });
    $$('.ho-k', sc).forEach(b => { const k = b.dataset.k; if ('lrj'.includes(k)) drag(b, { down() { stopDemo(); I[k] = 1; if (k === 'j') I.q = 1; b.classList.add('on'); }, up() { I[k] = 0; b.classList.remove('on'); } }); else drag(b, { down() { press(k); } }); });
    const info = $('.ho-i button', sc); if (info) tap(info, () => { SND.pop(); tell(needTell(i)); });
    drag(C, { down(x, y) { touch((x - OX) / U, (y - 64 - OY) / U); } });
    loop(frame, C); keys(sc); const n = needTell(i); if (!T.hole.seen[n]) tell(n);
  }
  function fit(c) { C = c; U = Math.min((VW - 8) / L.map[0].length, VH / L.map.length); OX = (VW - U * L.map[0].length) / 2; OY = (VH - U * L.map.length) / 2; const q = Math.min(2.5, (window.devicePixelRatio || 1) * SC); C.width = VW * q; C.height = VH * q; C.q = q; }
  // 設計房間時用:把 L 畫成一張不會動的圖,回傳格子的位置
  function peek(c, l, ch) { mine = { ch }; cur = null; L = l; fit(c); S = HOLE.make(L); fx = []; time = 0; slow = false; A = {}; S.B.forEach(b => { A[b.id] = { sq: 0, st: 0, step: 0, tilt: 0 }; }); paintBack(); draw(); return { U, OX, OY: OY + 64 }; }
  function restart() { S = HOLE.make(L); I = {}; col = 'b'; slow = false; acc = 0; demo = null; busy = false; fx = []; time = 0; wind = 0; A = {}; S.B.forEach(b => { A[b.id] = { sq: 0, sv: 0, st: 0, step: 0, tilt: 0, gnd: true, vd: 0 }; }); HUI.quiet(); mark(); }
  const stopDemo = () => { demo = null; };
  function mark() { const sc = $('.pg-hole'); $$('.ho-k', sc).forEach(b => { const k = b.dataset.k; if (k === 'b' || k === 'o') b.classList.toggle('on', col === k); if (k === 's') b.classList.toggle('on', slow); if (k === 'w' && b.v !== S.cur) { b.v = S.cur; b.innerHTML = `<div style="width:50px;height:78px">${eelPic(S.cur === 'a' ? 'b' : 'a', { wear: {} })}</div>`; } }); }
  function press(k) {
    if (busy) return; stopDemo(); if (k === 'b' || k === 'o') { col = k; SND.pop(); } else if (k === 's') { slow = !slow; tone(slow ? 400 : 250, .25, 'sine', 0, .1, slow ? 200 : 500); } else if (k === 'w') S.swap(); else if (k === 't' && !S.take()) SND.no(); mark();
  }
  // 點畫面:另一隻鰻 → 換牠;白牆 → 開洞
  function touch(x, y) {
    if (busy) return; stopDemo(); const o = S.get(S.cur === 'a' ? 'b' : 'a'); if (Math.hypot(o.x - x, o.y - y) < Math.max(.7, S.size(o) / 2 + .15)) { S.swap(); return; }
    const c = col, w = S.tap(c, x, y); if (!w) { if (!S.holes[HOLE.RULE.other(c)]) { col = HOLE.RULE.other(c); mark(); } return; }
    fx.push({ k: 'x', x, y, t: .5 }); if (w === 'far') { tone(300, .08, 'triangle', 0, .06); return; } SND.no(); toast(why[w], 1800); if (w === 'see') { const h = S.aim(c, x, y).h; fx.push({ k: 'see', x: h.x + h.n[0] * .05, y: h.y + h.n[1] * .05, t: 1.6 }); }
  }
  function keys(sc) {      // 接鍵盤的人也能玩(方向鍵、空白鍵)
    const K = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'j', ' ': 'j' }, f = v => e => { if (!sc.isConnected) { removeEventListener('keydown', d); removeEventListener('keyup', u); return; } const k = K[e.key]; if (k) { I[k] = v; e.preventDefault(); } }, d = f(1), u = f(0); addEventListener('keydown', d); addEventListener('keyup', u);
  }
  function tell(k) { const [t, x, r] = TELL[k]; T.hole.seen[k] = 1; save(); const W = win({ t, w: 800, h: k === 'base' ? 590 : 540, html: `<div class="ho-n">${RING[r]}<div>${zh(x)}</div>${btn('知道了')}</div>` }); tap($('.bt', W.el), () => { SND.pop(); W.close(); }); }

  /* 提示分三段:看哪裡 → 想什麼 → 示範第一步 */
  function hint(sc, n = 0) {
    const old = $('.ho-h', sc); if (old) old.remove(); const last = n === 2, e = el(`<div class="ho-h"><div class="x">${zh(L.hint[n])}</div><div class="o">${btn(last ? '示範第一步' : '再多一點', last ? 'g' : '')}${btn('我再想想', 'w')}</div></div>`, sc); if (!n) fx.push({ k: 'at', t: 6 }); const B = $$('.bt', e);
    tap(B[0], () => { SND.pop(); if (!last) return hint(sc, n + 1); e.remove(); restart(); demo = HOLE.play(S, L.sol.slice(0, L.demo)); }); tap(B[1], () => { SND.pop(); e.remove(); });
  }

  async function done() {
    busy = true; I = {}; HUI.layer(5); SND.ok(); ['a', 'b'].forEach(k => { const b = S.get(k); puff(OX + b.x * U, 64 + OY + b.y * U, ICN.star); }); const c = C, i = cur; await wait(1100); if (c.isConnected) { if (mine) mine.won(restart); else HUI.won(GM, i, restart); }
  }

  /* ---------- 每一格畫面 ---------- */
  function frame(dt) {
    if ($('.mask')) dt = 0; time += dt; acc = Math.min(acc + dt * (slow && !demo ? .25 : 1), .1); while (acc >= HOLE.DT) { acc -= HOLE.DT; if (demo) { if (!demo.tick()) demo = null; } else { S.step({ l: I.l, r: I.r, j: I.j || I.q }); I.q = 0; } }      // I.q:點很快的跳也要算到
    for (const e of S.ev.splice(0)) {
      if (e[0] === 'pass') { noise(.12, 0, .05, 900); tone(e[2] ? (e[2] < 1 ? 700 : e[2] > 1 ? 260 : 420) : 520, .14, 'sine', 0, .09, e[2] ? (e[2] < 1 ? 1200 : 140) : 760); } else if (e[0] === 'hole') { tone(e[1] === 'b' ? 440 : 587, .18, 'triangle', 0, .12, e[1] === 'b' ? 880 : 1175); const h = S.holes[e[1]]; if (h) fx.push({ k: 'ring', x: h.x, y: h.y, c: e[1], t: .4 }); } else if (e[0] === 'jump') tone(330, .12, 'sine', 0, .06, 520); else if (e[0] === 'back') { SND.soft(); const b = S.get(e[1]); fx.push({ k: 'ring', x: b.x, y: b.y, c: 'b', t: .4 }); } else if (e[0] === 'trap') { SND.soft(); tone(300, .3, 'sine', 0, .1, 120); fx = [{ k: 'ring', x: S.get(e[1]).x, y: S.get(e[1]).y, c: 'o', t: .4 }]; mark(); toast('碰到了！房間重新開始。按「退一步」，可以回到剛才。', 3000); $('.ho-top .bt:nth-child(3)').classList.add('gl'); setTimeout(() => { const b = $('.ho-top .bt:nth-child(3)'); if (b) b.classList.remove('gl'); }, 5000); } else if (e[0] === 'goo') { noise(.1, 0, .07, 350); tone(260, .16, 'sine', 0, .09, 150); } else if (e[0] === 'crack') { noise(.2, 0, .09, 1800); tone(190, .14, 'square', 0, .03, 120); } else if (e[0] === 'break') { noise(.35, 0, .12, 500); tone(110, .3, 'triangle', 0, .16, 50); const r = S.weak[e[1]].r; for (let x = r[0] + .4; x < r[0] + r[2]; x += .8) fx.push({ k: 'bit', x, y: r[1] + .15, t: .7, dx: Math.random() - .5 }); } else if (e[0] === 'clunk') { tone(120, .22, 'triangle', 0, .16, 70); noise(.08, 0, .06, 500); } else if (e[0] === 'take' || e[0] === 'put') SND.pop(); else if (e[0] === 'swap') { SND.eel(); mark(); } else if (e[0] === 'no') { SND.no(); toast({ fit: '出口前面太窄，放不下。', min: '已經最小了，不能再縮小。', big: '太大了，塞不進去。' }[e[1]], 2200); } else if (e[0] === 'egg' || e[0] === 'feat') HUI.secret(GM, cur, e[0]); else if (e[0] === 'won') done();
    }
    S.jets.forEach((j, i) => { const was = S.hiss && S.hiss[i]; if (dt && j.on && (!was || (j.t = (S.hs || 0) - dt) < 0)) noise(was ? .5 : .35, 0, was ? .012 : .05, 2600); }); S.hiss = S.jets.map(j => j.on); S.hs = S.hs > 0 ? S.hs - dt : 1.1;      // 蒸氣的嘶嘶聲
    const on = Object.keys(S.on).join(); if (on !== S.was) { if ((S.was || '').length < on.length) SND.bell(); S.was = on; }
    HUI.layer(1 + (S.passN > 0) + (on || S.passN > 1 ? 1 : 0) + (S.at && (S.at.a || S.at.b) ? 1 : 0)); if ((stay += dt) > 300) { const h = $('.ho-top .bt:nth-child(2)'); if (h) h.classList.add('gl'); }      // 卡超過 5 分鐘,提示輕輕亮一下
    feel(dt); step = dt * (slow && !demo ? .25 : 1);
    fx = fx.filter(f => (f.t -= dt) > 0); const e = S.get(S.cur), v = !!e.dn[0], G = $('.ho-k[data-k="t"]'), have = !!e.hold; if (G && (G.have !== have || !G.svg)) { G.have = have; G.svg = 1; G.innerHTML = have ? P.u : P.t; } if (G) G.classList.toggle('off', !have && !S.grabbable()); $$('.ho-k[data-k="l"],.ho-k[data-k="r"]').forEach(b => b.classList.toggle('v', v));
    S.B.forEach(b => { if (b.kind !== 'eel') return; const d = b.dn, to = d[1] ? d[1] > 0 ? 0 : Math.PI : -d[0] * Math.PI / 2; let q = (to - b.ang) % (2 * Math.PI); if (q > Math.PI) q -= 2 * Math.PI; if (q < -Math.PI) q += 2 * Math.PI; if (!b.out) b.ang += q * Math.min(1, dt * 12); }); draw();
  }
  const rr = (g, x, y, w, h, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); };
  const at0 = (g, q) => g.setTransform(q * U, 0, 0, q * U, q * OX, q * OY);

  // 不會動的部分只畫一次
  function paintBack() { back = document.createElement('canvas'); back.width = C.width; back.height = C.height; const g = back.getContext('2d'), k = chap(); g.fillStyle = HART.THEME[k].dark; g.fillRect(0, 0, back.width, back.height); at0(g, C.q); back.deco = HART.room(g, S.P, L, k, cur + 1); }

  /* 鰻的動作:只是畫面,不影響物理。走路輕輕搖、跳起來拉長、落地壓扁、飛很快時往前傾;飛很快有風和線,落地有灰塵 */
  function feel(dt) {
    const on = HUI.set().fx; let top = 0; S.B.forEach(b => {
      const a = A[b.id], t = [b.dn[1], -b.dn[0]], vt = b.vx * t[0] + b.vy * t[1], vd = b.vx * b.dn[0] + b.vy * b.dn[1], sp = Math.hypot(b.vx, b.vy); if (b.held) return; if (b.gnd && !a.gnd && a.vd > 4) { a.sv -= Math.min(6, a.vd * .3) * (b.kind === 'eel' ? 1 : 0); if (a.vd > 7) { tone(b.kind === 'eel' ? 110 : 80, .16, 'sine', 0, Math.min(.2, a.vd / 90), 48); if (on) for (const q of [-1, 1]) fx.push({ k: 'dust', x: b.x + b.dn[0] * S.size(b) / 2, y: b.y + b.dn[1] * S.size(b) / 2, dx: t[0] * q, dy: t[1] * q, t: .45 }); } }
      a.gnd = b.gnd; a.vd = b.gnd ? 0 : vd; a.sv += (-a.sq * 260 - a.sv * 17) * dt; a.sq = Math.max(-.26, Math.min(.2, a.sq + a.sv * dt)); a.st += ((b.gnd ? 0 : Math.min(.16, Math.abs(vd) * .011)) - a.st) * Math.min(1, dt * 14); a.step = b.gnd && Math.abs(vt) > .4 ? a.step + Math.abs(vt) * dt * 2.1 : Math.round(a.step); a.tilt += ((b.gnd || sp < 7 ? 0 : Math.max(-1, Math.min(1, vt / 18)) * .85) * b.f - a.tilt) * Math.min(1, dt * 9);
      top = Math.max(top, sp); if (on && sp > 10 && dt) fx.push({ k: 'str', x: b.x - b.vx * .02 + (Math.random() - .5) * S.size(b) * .8 * Math.abs(b.vy) / sp, y: b.y - b.vy * .02 + (Math.random() - .5) * S.size(b) * .8 * Math.abs(b.vx) / sp, dx: b.vx / sp, dy: b.vy / sp, n: sp / 12, t: .22 });
    }); if (on && top > 9 && (wind -= dt) < 0) { wind = .11; noise(.24, 0, Math.min(.09, top / 300), 300 + top * 45); }
  }

  // 一隻鰻或一個箱子,碰撞方塊的中心在 (0,0)、寬 s。鰻站在方塊的底邊上,動畫圖集 6×4 格(129×234),HEAD 是每一格頭頂往旁邊偏多少
  const HEAD = [-1, -.3, .7, 1.5, 2.2, 2.8, 3.2, 3.4, 3.4, 3.1, 2.6, 1.9, 1.2, .4, -.6, -1.4, -2.1, -2.7, -3.1, -3.3, -3.2, -3, -2.5, -1.8], WR = {};
  const wearImg = (id, at) => { const w = (T.wear['eel' + id] || {})[at]; if (!w) return null; const k = id + at; if (!WR[k] || WR[k].w !== w) { const m = WR[k] = new Image(); m.w = w; m.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="320" viewBox="-60 -80 120 160"><g fill="none" stroke="${INKC}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${craftWear(w)}</g></svg>`); } return WR[k]; };
  function body(g, b, s, happy) {
    if (b.kind === 'box') { box(g, s); return; } if (b.kind === 'ball') { iron(g, s, b); return; }
    const a = A[b.id], H = s * 1.17, sy = 1 + a.st + a.sq, f = Math.floor(time * 9.6 + (b.id === 'b' ? 11 : 0)) % 24, w = Math.sin(a.step * Math.PI); g.save(); g.scale(b.f, 1); g.translate(0, s / 2); g.rotate(a.tilt + w * .06); g.translate(0, -Math.abs(w) * s * .035 - (happy ? Math.abs(Math.sin(time * 5)) * s * .08 : 0)); g.scale(1 / sy, sy);
    if (happy) { const im = pic(`eel_${b.id}_happy`), z = H / 466; if (im.complete && im.naturalWidth) g.drawImage(im, -191 * z, -526 * z, 432 * z, 576 * z); }
    else { const im = pic(`eel_${b.id}_sway`), z = H / 228; if (im.complete && im.naturalWidth) g.drawImage(im, f % 6 * 129, Math.floor(f / 6) * 234, 129, 234, -57.7 * z, -231 * z, 129 * z, 234 * z); g.scale(z, z); for (const [at, x, y, r, q] of [['neck', -14, -136, .14, .5], ['head', 9, -224, -.2, 1]]) { const m = wearImg(b.id, at); if (m && m.complete && m.naturalWidth) { g.save(); g.translate(x + HEAD[f] * q, y); g.rotate(r); g.drawImage(m, -71, -94.7, 142, 189.4); g.restore(); } } }
    g.restore(); if (b.hold) { const c = S.get(b.hold); g.save(); g.translate(0, -s * .66 - S.size(c) * .3 * s / S.size(b)); box(g, S.size(c) * .62 * s / S.size(b)); g.restore(); }
  }
  function box(g, s) { const r = s / 2; g.fillStyle = '#e2ab66'; g.strokeStyle = '#7a4d22'; g.lineWidth = .07; rr(g, -r + .03, -r + .03, s - .06, s - .06, s * .1); g.fill(); g.stroke(); g.lineWidth = .05; rr(g, -r * .68, -r * .68, r * 1.36, r * 1.36, s * .05); g.stroke(); g.beginPath(); g.moveTo(-r * .68, -r * .68); g.lineTo(r * .68, r * .68); g.moveTo(r * .68, -r * .68); g.lineTo(-r * .68, r * .68); g.stroke(); }
  function iron(g, s, b) { const r = s / 2, roll = !b.rest; g.fillStyle = '#8a93a3'; g.strokeStyle = roll ? '#b8483a' : INKC; g.lineWidth = .08; g.beginPath(); g.arc(0, 0, r - .03, 0, 7); g.fill(); g.stroke(); g.save(); g.rotate(b.x * 2 / s); g.fillStyle = '#5d6676'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(Math.cos(i * 2.1) * r * .55, Math.sin(i * 2.1) * r * .55, r * .13, 0, 7); g.fill(); } g.restore(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = .08; g.beginPath(); g.arc(0, 0, r * .68, 3.7, 4.7); g.stroke(); }      // 紅邊 = 正在滾,碰到會重來
  // 洞口前面那一半平面:穿到一半的東西,兩邊各露出一半
  const half = (g, h) => { g.beginPath(); const a = 40; if (h.n[0]) g.rect(h.n[0] > 0 ? h.x : h.x - a, h.y - a, a, a * 2); else g.rect(h.x - a, h.n[1] > 0 ? h.y : h.y - a, a * 2, a); g.clip(); };
  function drawBody(g, b) {
    if (b.held) return; const s = S.size(b), happy = b.kind === 'eel' && S.at && S.at[b.id], put = (x, y, a, f, k, h) => { g.save(); if (h) half(g, h); g.translate(x, y); g.rotate(a); body(g, f === b.f ? b : Object.assign({}, b, { f }), k, happy); g.restore(); }, open = S.holes.b && S.holes.o;
    const h = open && ['b', 'o'].map(c => S.holes[c]).find(h => !b.lid[h.c] && Math.abs((b.x - h.x) * h.n[0] + (b.y - h.y) * h.n[1]) < s / 2 && Math.abs(h.n[0] ? b.y - h.y : b.x - h.x) < h.w / 2); if (!h) return put(b.x, b.y, b.ang, b.f, s);
    const o = S.holes[HOLE.RULE.other(h.c)], q = HOLE.pass(h, o, L.ring, b), m = HOLE.turn(h.n, o.n), flip = m[0] * m[3] - m[1] * m[2] < 0; put(b.x, b.y, b.ang, b.f, s, h); put(q.x, q.y, flip ? (m[0] < 0 ? -b.ang : Math.PI - b.ang) : b.ang + Math.atan2(m[2], m[0]), flip ? -b.f : b.f, s * o.w / h.w, o);
  }
  function drawHole(g, h) {
    const both = S.holes.b && S.holes.o, w = h.w / 2, k = COL[h.c]; g.save(); g.translate(h.x, h.y); g.rotate(Math.atan2(h.n[1], h.n[0])); g.globalAlpha = both ? 1 : .75;      // 這時 +x 就是洞的朝向
    g.fillStyle = both ? '#2b2440' : k[1]; g.strokeStyle = k[0]; g.lineWidth = .16; g.beginPath(); g.ellipse(0, 0, .2, w - .06, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = k[1]; g.lineWidth = .05; g.beginPath(); g.ellipse(0, 0, .13, w - .14 - .05 * Math.sin(time * 5), 0, 0, 7); g.stroke();
    const rim = HUI.rim(); if (rim) for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + time * .25, x = .22 * Math.cos(a), y = (w - .04) * Math.sin(a), r = rim === 'bub' ? .07 + i % 3 * .025 : .13; g.fillStyle = HUI.RIMC[rim]; g.strokeStyle = k[0]; g.lineWidth = .03; g.beginPath(); for (let q = 0, n = rim === 'star' ? 10 : 24; q < n; q++) { const u = q / n * 2 * Math.PI, v = r * HUI.rimAt(rim, u); g[q ? 'lineTo' : 'moveTo'](x + v * Math.cos(u), y + v * Math.sin(u)); } g.closePath(); g.fill(); g.stroke(); }
    if (both && L.ring) { g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = .07; g.lineCap = 'round'; if (L.ring === 'down') { g.beginPath(); for (const y of [-.55, 0, .55]) { g.moveTo(.75, y); g.lineTo(.38, y); g.moveTo(.5, y - .1); g.lineTo(.36, y); g.lineTo(.5, y + .1); } g.strokeStyle = k[0]; g.stroke(); } else { g.strokeStyle = k[0]; g.beginPath(); for (const v of [-1, 1]) { const y = v * (w + .02); if (h.c === 'b') { g.moveTo(.3, y); g.lineTo(.55, y); g.lineTo(.55, y - v * .22); } else { g.moveTo(.28, y); g.lineTo(.48, y); g.lineTo(.48, y - v * .14); } } g.stroke(); } }
    g.restore();
  }
  function draw() {
    const g = C.getContext('2d'), q = C.q; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(back, 0, 0); at0(g, q); g.lineCap = 'round'; g.lineJoin = 'round';
    const M = S.P, wireC = { d: '#ffd24d', s: '#7fe0c0' }, mid = r => [r[0] + r[2] / 2, r[1] + r[3] / 2];
    back.deco.weeds.forEach(([x, y, h, p]) => { const q = Math.sin(time * 1.3 + p) * .1, w = () => { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - .14 + q * .4, y - h * .5, x + q, y - h); g.stroke(); }; g.strokeStyle = back.deco.line; g.lineWidth = .15; w(); g.strokeStyle = back.deco.moss; g.lineWidth = .09; w(); });
    // 開關、接收器連到門的線
    S.gates.forEach(G => { const B = (L.btn || []).find(b => b[0] === G.id), E = (L.eye || []).concat(L.fan || []).find(e => e[0] === G.id), a = B ? [B[1] + B[3] / 2, B[2] - B[4][1] * .55] : [E[1] - E[3][0] * .4, E[2] - E[3][1] * .4], z = mid(G.r), on = S.on[G.id]; if (G.dir === 'u') z[1] = G.r[1] - .35; g.strokeStyle = 'rgba(20,24,34,.55)'; g.lineWidth = .16; const p = () => { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(z[0], a[1]); g.lineTo(z[0], z[1]); g.stroke(); }; p(); g.strokeStyle = on ? wireC[G.id] : '#8d95a6'; g.lineWidth = .08; g.setLineDash(on ? [] : [.18, .16]); p(); g.setLineDash([]); g.fillStyle = on ? wireC[G.id] : '#8d95a6'; g.beginPath(); g.arc(z[0], z[1], .14, 0, 7); g.fill(); });
    M.exits.forEach(z => { const [a, b, c, d] = z.r, who = z.who ? [z.who] : ['a', 'b'], w = .62; who.forEach((k, i) => { const im = pic('eel_' + k), x = (a + c) / 2 + (i - (who.length - 1) / 2) * .95, y = Math.min(b + .62, d - 1.35 + .62), on = S.at && S.at[k]; g.globalAlpha = on ? 1 : .6; g.fillStyle = on ? '#fff3b8' : 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(x, y, w * .62, 0, 7); g.fill(); g.save(); g.clip(); const u = w / 150; if (im.complete && im.naturalWidth) g.drawImage(im, x - 121 * u, y - 96 * u, 233.3 * u, 311 * u); g.restore(); g.globalAlpha = 1; g.strokeStyle = '#4ea564'; g.lineWidth = .07; g.beginPath(); g.arc(x, y, w * .62, 0, 7); g.stroke(); }); });
    (L.btn || []).forEach(([id, x, y, w, n, need]) => { const on = S.on[id], v = Math.min(1, S.load[id] || 0), up = .13 * (1 - v * .75), s = n[1]; g.fillStyle = on ? '#6fd08a' : '#e8604f'; g.strokeStyle = INKC; g.lineWidth = .05; rr(g, x + .08, s < 0 ? y - up : y, w - .16, up, .05); g.fill(); g.stroke(); const by = s < 0 ? y + .16 : y - .5;      // 重量條:要裝滿才會開
      g.fillStyle = '#262b37'; rr(g, x + .05, by, w - .1, .34, .1); g.fill(); g.fillStyle = on ? '#6fd08a' : '#ffb84d'; if (v > 0) { rr(g, x + .1, by + .05, Math.max(.08, (w - .2) * v), .24, .07); g.fill(); } g.strokeStyle = '#8d95a6'; g.lineWidth = .04; rr(g, x + .05, by, w - .1, .34, .1); g.stroke(); });
    [...(L.beam || []).map(b => [...b, '#ffd24d']), ...(L.hot || []).map(b => [...b, '#d6493b'])].forEach(([x, y, d, c]) => { g.fillStyle = c; g.strokeStyle = INKC; g.lineWidth = .06; rr(g, x - (d[0] > 0 ? .7 : 0), y - .3, .7, .6, .12); g.fill(); g.stroke(); });
    (L.eye || []).forEach(([id, x, y, n]) => { const on = S.on[id]; g.fillStyle = on ? '#fff3a0' : '#7b8396'; g.strokeStyle = on ? '#eab13a' : INKC; g.lineWidth = .07; g.beginPath(); g.arc(x - n[0] * .08, y, .36, 0, 7); g.fill(); g.stroke(); g.fillStyle = on ? '#eab13a' : '#39404f'; g.beginPath(); g.arc(x - n[0] * .08, y, .15, 0, 7); g.fill(); });
    // 黏黏牆:粉紅色,下緣像果醬一樣垂下來
    (L.goo || []).forEach(([x, y, n, d]) => { g.save(); g.translate(x, y); g.rotate(d[0] ? Math.PI / 2 : 0); if (d[0] > 0 || d[1] < 0) g.scale(1, -1); g.beginPath(); g.moveTo(0, -.08); g.lineTo(n, -.08); g.lineTo(n, .08); for (let q = n; q > .01; q -= .5) { const u = Math.max(0, q - .5), k = .1 + .07 * Math.sin(q * 7 + time * 1.4); g.quadraticCurveTo((q + u) / 2, .12 + k, u, .08); } g.closePath(); g.fillStyle = '#f6a8c6'; g.strokeStyle = '#c9668f'; g.lineWidth = .05; g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = .05; g.setLineDash([.3, .5]); g.beginPath(); g.moveTo(.2, .02); g.lineTo(n - .2, .02); g.stroke(); g.restore(); });
    // 會垮的木板:越厚撐得越重;裂開時會抖,下面有重量條
    S.weak.forEach(w => { if (w.gone) return; const [x, y, n] = w.r, h = w.max <= 1 ? .14 : w.max <= 8 ? .22 : .32, k = w.t ? Math.sin(time * 70) * .03 : 0, m = Math.min(1.6, n - .16), v = Math.min(1, w.v); g.fillStyle = w.max <= 1 ? '#f0d9a8' : w.max <= 8 ? '#d9a566' : '#b97f45'; g.strokeStyle = INKC; g.lineWidth = .05; rr(g, x + .03, y + k, n - .06, h, .05); g.fill(); g.stroke(); g.lineWidth = w.t ? .06 : .03; g.beginPath(); for (let q = x + .5; q < x + n; q += 1) { g.moveTo(q, y + k); g.lineTo(q + .1, y + h * .5 + k); g.lineTo(q - (w.t ? .08 : 0), y + h + k); } g.stroke();
      const X = x + (n - m) / 2, Y = y + .46; g.fillStyle = '#262b37'; rr(g, X, Y, m, .28, .09); g.fill(); if (v > 0) { g.fillStyle = v >= 1 ? '#ff7a5c' : '#ffb84d'; rr(g, X + .05, Y + .05, Math.max(.07, (m - .1) * v), .18, .06); g.fill(); } g.strokeStyle = '#8d95a6'; g.lineWidth = .04; rr(g, X, Y, m, .28, .09); g.stroke(); });
    // 傳送帶:箭頭往哪邊跑,就往哪邊送;停著是灰的
    (L.belt || []).forEach((B, i) => { const [x, y, w] = B, v = S.beltV(B), a = A.belt = A.belt || {}, o = a[i] = ((a[i] || 0) + v * (step || 0)) % 1; g.save(); g.fillStyle = '#4c5566'; g.strokeStyle = INKC; g.lineWidth = .06; rr(g, x, y + .03, w, .42, .2); g.fill(); g.stroke(); g.clip(); g.strokeStyle = v ? '#ffd24d' : '#9aa3b2'; g.lineWidth = .09; const d = v < 0 ? -1 : 1; for (let q = x - 1 + o; q < x + w + 1; q += v ? 1 : .5) { g.beginPath(); if (v) { g.moveTo(q - d * .1, y + .12); g.lineTo(q + d * .1, y + .24); g.lineTo(q - d * .1, y + .36); } else { g.moveTo(q, y + .14); g.lineTo(q, y + .34); } g.stroke(); } g.restore(); });
    (L.fan || []).forEach(([id, x, y, n]) => { const v = (S.fan[id] || 0) / 360; A.fan = (A.fan || 0) + (v > 0 ? .06 + .24 * v : 0); g.save(); g.translate(x + n[0] * .1, y + n[1] * .42); g.strokeStyle = INKC; g.lineWidth = .05; for (let i = 0; i < 4; i++) { g.save(); g.rotate(A.fan + i * Math.PI / 2); g.fillStyle = i % 2 ? '#ffd24d' : '#7fd0c0'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(.1, -.42, .36, -.36); g.quadraticCurveTo(.44, -.1, 0, 0); g.fill(); g.stroke(); g.restore(); } g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, .09, 0, 7); g.fill(); g.stroke(); if (v > 0) { g.strokeStyle = '#6fd08a'; g.lineWidth = .1; g.beginPath(); g.arc(0, 0, .56, -Math.PI / 2, -Math.PI / 2 + v * 2 * Math.PI); g.stroke(); } g.restore(); });      // 綠圈 = 還會再轉多久
    S.gates.forEach(G => { if (G.open > .97) return; const r = S.gateR(G), w = r[2] - r[0], h = r[3] - r[1]; g.save(); g.fillStyle = '#c9a23c'; rr(g, r[0], r[1], w, h, .08); g.fill(); g.clip(); g.strokeStyle = '#5b4a2a'; g.lineWidth = .16; for (let i = -4; i < w + h + 1; i += .5) { g.beginPath(); g.moveTo(r[0] + i, r[1] - .1); g.lineTo(r[0] + i - h - .2, r[3] + .1); g.stroke(); } g.restore(); g.strokeStyle = INKC; g.lineWidth = .06; rr(g, r[0], r[1], w, h, .08); g.stroke(); });
    ['b', 'o'].forEach(c => S.holes[c] && drawHole(g, S.holes[c]));
    S.hots.forEach(b => b.forEach(([x, y, X, Y]) => { const k = .03 * Math.sin(time * 9); [['rgba(255,110,80,.4)', .42 + k], ['#f0442e', .2 + k], ['#fff1e6', .07]].forEach(([c, w]) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'butt'; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); }); }));
    S.beams.forEach(b => b.forEach(([x, y, X, Y]) => { [['rgba(255,214,70,.35)', .34], ['#ffe26a', .16], ['#fffbe0', .06]].forEach(([c, w]) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'butt'; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); }); })); g.lineCap = 'round';
    (L.jet || []).forEach(([x, y, d], i) => { const J = S.jets[i], t = [d[1], d[0]], shake = J.soon ? Math.sin(time * 50) * .03 : 0; if (J.on) { let off = 0; J.forEach(([a, b, X, Y]) => { const l = Math.hypot(X - a, Y - b), u = [(X - a) / l || 0, (Y - b) / l || 0]; g.strokeStyle = 'rgba(255,240,236,.8)'; g.lineCap = 'butt'; g.lineWidth = .5; g.beginPath(); g.moveTo(a, b); g.lineTo(X, Y); g.stroke(); g.lineCap = 'round'; for (let q = (time * 7 - off) % .62; q < l; q += .62) { if (q < 0) continue; const w = Math.sin(q * 9 + i) * .1, r = .23 + .05 * Math.sin(q * 5 + time * 8); g.fillStyle = '#fff'; g.strokeStyle = 'rgba(224,120,104,.75)'; g.lineWidth = .045; g.beginPath(); g.arc(a + u[0] * q - u[1] * w, b + u[1] * q + u[0] * w, r, 0, 7); g.fill(); g.stroke(); } off += l; }); }
      else if (J.soon) for (let q = 0; q < 3; q++) { g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(x + d[0] * (.15 + ((time * 2 + q / 3) % 1) * .6), y + d[1] * (.15 + ((time * 2 + q / 3) % 1) * .6), .12, 0, 7); g.fill(); }
      g.save(); g.translate(x + shake * t[0], y + shake * t[1]); g.rotate(Math.atan2(d[1], d[0])); g.fillStyle = '#d98a63'; g.strokeStyle = INKC; g.lineWidth = .06; rr(g, -.6, -.42, .5, .84, .1); g.fill(); g.stroke(); g.fillStyle = J.on || J.soon ? '#ff9a7a' : '#c97a58'; rr(g, -.14, -.3, .26, .6, .06); g.fill(); g.stroke(); g.restore(); });
    if (L.egg && !S.egg) { const [x, y, k] = L.egg, im = petImg(k), v = y + Math.sin(time * 1.6) * .06, r = .46; g.globalAlpha = T.hole.egg[cur] ? .4 : 1; g.fillStyle = 'rgba(214,240,255,.55)'; g.strokeStyle = '#7fb8d2'; g.lineWidth = .05; g.beginPath(); g.arc(x, v, r, 0, 7); g.fill(); g.stroke(); if (im.complete && im.naturalWidth) g.drawImage(im, x - .36, v - .36, .72, .72); g.strokeStyle = '#fff'; g.lineWidth = .06; g.beginPath(); g.arc(x, v, r * .76, 3.6, 4.4); g.stroke(); g.globalAlpha = 1; }
    S.B.filter(b => b.kind !== 'eel').forEach(b => drawBody(g, b)); const e = S.get(S.cur), o = S.get(S.cur === 'a' ? 'b' : 'a'); drawBody(g, o); drawBody(g, e);
    // 目前控制的鰻:光圈和箭頭
    { const s = S.size(e) / 2, u = [-e.dn[0], -e.dn[1]], hop = Math.sin(time * 6) * .07, a = s + .44 + hop + (e.hold ? S.size(S.get(e.hold)) * .55 : 0); g.save(); g.translate(e.x + u[0] * a, e.y + u[1] * a); g.rotate(Math.atan2(e.dn[1], e.dn[0]) - Math.PI / 2); g.fillStyle = '#ffd24d'; g.strokeStyle = INKC; g.lineWidth = .06; g.beginPath(); g.moveTo(-.24, -.2); g.lineTo(.24, -.2); g.lineTo(0, .14); g.closePath(); g.fill(); g.stroke(); g.restore(); }
    fx.forEach(f => {
      if (f.k === 'x') { g.strokeStyle = `rgba(214,73,59,${f.t * 2})`; g.lineWidth = .09; g.beginPath(); g.moveTo(f.x - .2, f.y - .2); g.lineTo(f.x + .2, f.y + .2); g.moveTo(f.x + .2, f.y - .2); g.lineTo(f.x - .2, f.y + .2); g.stroke(); }
      if (f.k === 'str') { g.strokeStyle = `rgba(255,255,255,${f.t * 3.6})`; g.lineWidth = .06; g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(f.x - f.dx * f.n, f.y - f.dy * f.n); g.stroke(); }
      if (f.k === 'dust') { const u = 1 - f.t / .45; g.fillStyle = `rgba(255,252,240,${.85 * (1 - u)})`; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(f.x + f.dx * (.2 + u * (.4 + i * .25)), f.y + f.dy * (.2 + u * (.4 + i * .25)) - u * .12 * i, .1 + u * .07, 0, 7); g.fill(); } }
      if (f.k === 'bit') { const u = .7 - f.t; g.save(); g.translate(f.x + f.dx * u * 2, f.y + u * u * 11); g.rotate(f.dx * u * 9); g.globalAlpha = Math.min(1, f.t * 3); g.fillStyle = '#d9a566'; g.strokeStyle = INKC; g.lineWidth = .04; rr(g, -.26, -.09, .52, .18, .04); g.fill(); g.stroke(); g.restore(); g.globalAlpha = 1; }
      if (f.k === 'ring') { g.strokeStyle = COL[f.c][0]; g.globalAlpha = f.t * 2.5; g.lineWidth = .1; g.beginPath(); g.arc(f.x, f.y, 1.9 - f.t * 3, 0, 7); g.stroke(); g.globalAlpha = 1; }
      if (f.k === 'see') { g.globalAlpha = Math.min(1, f.t); g.strokeStyle = '#d6493b'; g.lineWidth = .07; g.setLineDash([.2, .16]); S.B.filter(b => b.kind === 'eel').forEach(b => { g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(f.x, f.y); g.stroke(); }); g.setLineDash([]); g.globalAlpha = 1; }
      if (f.k === 'at') { const [x, y, r] = L.at; g.strokeStyle = '#ff5fa0'; g.lineWidth = .12; g.setLineDash([.3, .2]); g.beginPath(); g.arc(x, y, r + Math.sin(time * 5) * .08, 0, 7); g.stroke(); g.setLineDash([]); }
    });
    if (slow) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(90,110,220,.13)'; g.fillRect(0, 0, C.width, C.height); }
  }

  PAGE.hole = {
    t: '機關工廠', back: () => go(T.hole.from || 'hall'), init() { HUI.init('hole'); },
    open(sc, i) { sc.classList.add('gm'); if (i == null && cur != null && lastZy !== null && lastZy !== T.zy) i = cur; lastZy = T.zy; if (i >= 0) room(sc, i); else { cur = null; HUI.menu(sc, GM); } },      // 換注音時留在原來的房間
    room, peek, G: GM, see: () => ({ S, U, OX, OY: OY + 64, col, slow, demo: !!demo })      // 測試用:目前的狀態和格子位置
  };
})();
