'use strict';
/* 異洞雙鰻兩款共用的外殼:章節選單、故事、收藏冊、獎勵、音樂、設定、過關視窗。
   一款遊戲登記一個 G = { page 頁名, t 標題, st() 存檔, LV 房間, CH 章節, art(選到第幾章) 選單上的大圖, zone 每一章在大圖上的位置 [x,y,w,h], open 開場故事, story 每章結尾故事, pics 故事的圖, gifts 獎勵 }
   存檔(兩款各一份):{ done:{編號:1}, egg:{編號:1}, feat:{編號:1}, seen:{}, told:{ open:1, 章:1 }, gift:{ 第幾個:1 } };設定 T.holeSet 兩款共用 */
const HUI = (() => {
  const INKC = '#4a3826', set = () => T.holeSet = Object.assign({ music: 1, sfx: 1, fx: 1, turn: 1, arrow: 1, rim: '' }, T.holeSet), loud = () => set().sfx;
  // 音效和音樂分開關,所以異洞的音效都從這裡走
  const snd = { tone: (...a) => { if (loud()) tone(...a); }, noise: (...a) => { if (loud()) noise(...a); }, SND: Object.fromEntries(Object.entries(SND).map(([k, f]) => [k, (...a) => { if (loud()) f(...a); }])) };
  const s0 = (w, h, s, o = '') => `<svg viewBox="0 0 ${w} ${h}" fill="none" stroke="${INKC}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" ${o}>${s}</svg>`;

  /* ===== 1. 躲在工廠裡的小動物(彩蛋) ===== */
  const zz = '<path d="M50 8 h9 l-9 10 h9 M62 1 h6 l-6 7 h6" stroke-width="2.6" stroke="#6b7fae"/>', nap = (x, y) => `<path d="M${x - 9} ${y} q3 4 6 0 M${x + 3} ${y} q3 4 6 0" stroke-width="2.6"/>`;
  const PET = {
    hermit: ['寄居蟹', '牠說：「殼裡面好暖和，再睡五分鐘。」', `<path d="M14 54 q-10 0 -8 -10 M22 57 q-3 8 -10 6 M52 57 q5 6 11 3" stroke="#c8553a" stroke-width="5"/><path d="M20 56 Q6 22 40 14 Q66 12 62 40 Q60 58 40 58Z" fill="#f2cf9a"/><path d="M28 50 Q22 28 42 24 Q56 24 52 40 Q48 50 40 44 Q38 36 46 36" stroke-width="2.4"/><ellipse cx="22" cy="50" rx="13" ry="10" fill="#f08a62"/>${nap(22, 49)}`],
    star: ['海星', '牠說：「我不是偷懶，我是在曬太陽。」', `<path d="M36 6 L45 26 L67 28 L50 43 L56 65 L36 53 L16 65 L22 43 L5 28 L27 26Z" fill="#ffb05c" stroke-width="3.4"/><g fill="#ffe3b0" stroke="none"><circle cx="36" cy="16" r="2.6"/><circle cx="57" cy="32" r="2.6"/><circle cx="15" cy="32" r="2.6"/><circle cx="50" cy="58" r="2.6"/><circle cx="22" cy="58" r="2.6"/></g>${nap(36, 37)}<path d="M32 44 q4 4 8 0" stroke-width="2.4"/>`],
    seahorse: ['海馬', '牠說：「抓緊水管，就不會被風吹走。」', `<path d="M46 14 Q34 4 26 14 Q22 22 12 22 L12 28 Q24 32 28 28 Q24 38 34 46 Q42 54 34 62 Q26 66 24 58" stroke="#e4a93a" stroke-width="13"/><path d="M46 14 Q34 4 26 14 Q22 22 12 25 M28 28 Q24 38 34 46 Q42 54 34 62 Q26 66 24 58" stroke="#ffd76a" stroke-width="7"/><path d="M42 26 q12 4 6 16" fill="#ffe9a8" stroke-width="2.4"/><path d="M28 17 q3 4 6 0" stroke-width="2.6"/>`],
    snail: ['玉黍螺', '牠說：「慢慢爬，總會爬到的。」', `<path d="M8 58 Q8 46 20 48 L58 50 Q68 52 64 58Z" fill="#cfe3a4"/><path d="M12 48 L6 34 M20 47 L18 32" /><circle cx="6" cy="33" r="3" fill="#fff"/><circle cx="18" cy="31" r="3" fill="#fff"/><circle cx="42" cy="34" r="20" fill="#b9d4ea"/><path d="M42 34 q6 -2 4 -8 q-6 -8 -13 0 q-5 11 6 15 q14 2 17 -9" stroke-width="2.6"/>`],
    jelly: ['水母', '牠說：「我只是剛好飄到這裡。」', `<path d="M18 38 q-6 12 2 26 M30 40 q-5 12 1 26 M42 40 q6 12 0 26 M54 38 q6 12 -1 26" stroke="#c48ad8" stroke-width="4"/><path d="M10 38 Q8 8 36 8 Q64 8 62 38 Q54 44 49 38 Q42 45 36 38 Q30 45 23 38 Q17 44 10 38Z" fill="#edc8f6"/>${nap(36, 27)}`]
  };
  const pet = k => s0(72, 72, PET[k][2] + zz), medal = s0(72, 72, '<path d="M22 6 L32 30 M50 6 L40 30" stroke="#e4694f" stroke-width="10"/><circle cx="36" cy="46" r="21" fill="#ffd966"/><path d="M36 33 L40 42 L50 43 L42 49 L45 59 L36 53 L27 59 L30 49 L22 43 L32 42Z" fill="#fff6d0" stroke-width="2.4"/>');
  const IC = {
    book: s0(32, 32, '<path d="M16 7 Q10 3 3 5 V26 Q10 24 16 28 Q22 24 29 26 V5 Q22 3 16 7Z M16 7 V28" fill="#ffe0a0"/>'), gear: s0(32, 32, '<path d="M16 3 V8 M16 24 V29 M3 16 H8 M24 16 H29 M7 7 L10 10 M22 22 L25 25 M25 7 L22 10 M10 22 L7 25" stroke-width="4.5"/><circle cx="16" cy="16" r="8" fill="#cfe3ee"/><circle cx="16" cy="16" r="3" fill="#fff"/>'),
    film: s0(32, 32, '<rect x="3" y="7" width="26" height="19" rx="3" fill="#dcd3f3"/><path d="M13 12 L21 16.5 L13 21Z" fill="#fff"/>'), lamp: on => s0(40, 40, `${on ? '<circle cx="20" cy="17" r="17" fill="#fff0a8" stroke="none"/>' : ''}<path d="M20 5 Q31 5 31 16 Q31 22 26 25 V30 H14 V25 Q9 22 9 16 Q9 5 20 5Z" fill="${on ? '#ffd23f' : '#dfe3e6'}"/><path d="M15 34 H25"/>`),
    say: s0(32, 32, '<path d="M4 12 H10 L18 5 V27 L10 20 H4Z" fill="#ffe0a0"/><path d="M22 11 q5 5 0 10 M26 7 q8 9 0 18"/>')
  };

  /* ===== 2. 音樂:用程式彈,一章一段。樂器有 5 層,解開越多步,聽到的樂器越多 =====
     root 最低的音(頻率);ch 四個和弦(半音);tune 旋律(第幾個和弦音,-1 休息),16 個一輪;bpm 速度 */
  const SONG = [
    { bpm: 84, root: 130.8, ch: [[0, 4, 7, 11], [9, 12, 16, 19], [5, 9, 12, 16], [7, 11, 14, 17]], tune: [4, -1, 6, 5, -1, 4, -1, 2, 4, -1, 5, -1, 6, 7, -1, -1] },
    { bpm: 96, root: 146.8, ch: [[0, 7, 12, 16], [5, 9, 12, 19], [9, 12, 16, 21], [7, 11, 14, 19]], tune: [7, 6, 5, 4, -1, 4, 5, -1, 6, -1, 7, 6, 4, -1, -1, 2] },
    { bpm: 104, root: 116.5, ch: [[0, 4, 7, 10], [5, 9, 12, 15], [0, 4, 7, 10], [7, 10, 14, 17]], tune: [2, -1, 4, 2, -1, 5, 4, -1, 2, -1, 4, 6, -1, 5, 4, -1] },
    { bpm: 88, root: 155.6, ch: [[0, 4, 7, 14], [2, 5, 9, 12], [9, 12, 16, 19], [7, 11, 14, 17]], tune: [6, -1, -1, 5, 6, -1, 4, -1, 7, -1, 6, -1, 5, -1, 4, -1] },
    { bpm: 76, root: 138.6, ch: [[0, 3, 7, 10], [8, 12, 15, 19], [3, 7, 10, 14], [10, 14, 17, 20]], tune: [4, -1, 7, -1, 6, -1, -1, 5, 4, -1, 5, -1, 2, -1, -1, -1] },
    { bpm: 108, root: 130.8, ch: [[0, 4, 7, 12], [7, 11, 14, 19], [9, 12, 16, 21], [5, 9, 12, 17]], tune: [4, 5, 6, -1, 7, -1, 6, 5, 6, -1, 4, -1, 5, 6, 7, -1] }
  ];
  let mu = null; const st2 = n => 2 ** (n / 12);
  function note(f, at, d, v, type, bus) { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.0001, at); g.gain.linearRampToValueAtTime(v, at + Math.min(.08, d * .2)); g.gain.exponentialRampToValueAtTime(.0001, at + d); o.connect(g); g.connect(bus); o.start(at); o.stop(at + d + .02); }
  function music(k, owner) {      // 開始彈第 k 段;owner 不見就停
    stopMusic(); if (k == null) return; const s = SONG[k % SONG.length], M = mu = { layer: 1, i: 0, at: 0, bus: null, id: 0 }, q = 60 / s.bpm / 2;
    M.id = setInterval(() => {
      if (owner && !owner.isConnected) { stopMusic(); return; } if (!set().music || MUTE || document.hidden || !AC || AC.state !== 'running') { if (M.bus) M.bus.gain.setTargetAtTime(0, AC.currentTime, .1); M.at = 0; return; }      // 還沒摸過畫面,瀏覽器不給出聲音
      if (!M.bus) { M.bus = AC.createGain(); M.bus.connect(AC.destination); } M.bus.gain.setTargetAtTime(.5, AC.currentTime, .4); if (M.at < AC.currentTime) M.at = AC.currentTime + .1;
      while (M.at < AC.currentTime + .7) {
        const n = M.i % 64, c = s.ch[n >> 4], b = n % 16, at = M.at, f = j => s.root * st2(c[j % 4] + 12 * (j >> 2)), L = M.layer; if (!b) c.slice(0, 3).forEach(x => note(s.root * st2(x), at, q * 15, .05, 'sine', M.bus)); if (L > 1 && b % 8 === 0) note(s.root * st2(c[0]) / 2, at, q * 6, .13, 'triangle', M.bus);
        if (L > 2 && b % 2 === 0) note(f([0, 2, 1, 3, 2, 1, 3, 2][b / 2]) * 2, at, q * 1.8, .045, 'triangle', M.bus); const t = s.tune[(b + (n >> 5) * 4) % 16]; if (L > 3 && t >= 0) { note(f(t) * 2, at, q * 3, .06, 'sine', M.bus); note(f(t) * 4, at, q * 1.4, .014, 'sine', M.bus); } if (L > 4 && b % 4 === 2) note(5200, at, .05, .012, 'square', M.bus);
        M.i++; M.at += q;
      }
    }, 200);
  }
  const layer = n => { if (mu) mu.layer = Math.max(mu.layer, n); }, quiet = () => { if (mu) mu.layer = 1; };
  function stopMusic() { if (!mu) return; clearInterval(mu.id); if (mu.bus) { const b = mu.bus; b.gain.setTargetAtTime(0, AC.currentTime, .15); setTimeout(() => b.disconnect(), 900); } mu = null; }

  /* ===== 3. 進度 ===== */
  const chOf = (G, i) => G.CH.findIndex(c => c.rooms.includes(i) || c.secret === i), left = (G, c) => G.CH[c].rooms.filter(i => !G.st().done[i]).length, chDone = (G, c) => !left(G, c), noOf = (G, i) => { const c = chOf(G, i), k = G.CH[c].rooms.indexOf(i); return k < 0 ? '密室' : `${c + 1}-${k + 1}`; };
  const allDone = G => G.CH.every((c, k) => !c.wip && chDone(G, k));      // 一般房間全部過關(祕密、密室不算)
  const next = G => { for (const c of G.CH) for (const i of c.rooms) if (!G.st().done[i]) return i; return null; };
  const want = (G, i) => (G.LV[i].egg ? 1 : 0) + (G.LV[i].feat ? 1 : 0), got = (G, i) => (G.LV[i].egg && G.st().egg[i] ? 1 : 0) + (G.LV[i].feat && G.st().feat[i] ? 1 : 0), found = G => G.LV.reduce((s, L, i) => s + got(G, i), 0);
  const init = key => { const o = T[key] = T[key] || {}; for (const k of ['done', 'seen', 'egg', 'feat', 'told', 'gift', 'part']) if (!o[k]) o[k] = {}; };      // 只補欄位,不換物件:別的地方可能正拿著它

  /* ===== 4. 選單 ===== */
  let tab = {};
  function menu(sc, G, c) {
    const st = G.st(), nx = next(G); if (c == null) c = tab[G.page] != null ? tab[G.page] : nx == null ? 0 : chOf(G, nx); tab[G.page] = c; const C = G.CH[c], L = C.rooms.concat(C.secret != null ? [C.secret] : []), n = L.length;
    sc.innerHTML = `<div class="hu-m"><div class="hu-pic">${G.art(c)}${G.zone.map((z, k) => `<button class="hu-z ${k === c ? 'on' : ''}" data-c="${k}" aria-label="第 ${k + 1} 章" style="left:${z[0]}px;top:${z[1]}px;width:${z[2]}px;height:${z[3]}px"><i>${k + 1}</i></button>`).join('')}</div>
      <div class="hu-h"><b>${zh(`第 ${c + 1} 章　${C.t}`)}</b><span class="hu-s">${btn('收藏冊', 'w s', IC.book)}${btn('看故事', 'w s', IC.film)}${btn('設定', 'w s', IC.gear)}</span></div>
      <div class="hu-g ${n > 8 ? 'n5' : ''}">${L.map(i => { const R = G.LV[i], key = i === C.secret, lock = key && !chDone(G, c), ok = st.done[i], w = want(G, i), g = got(G, i); return `<div class="hu-c ${ok ? 'ok' : ''} ${key ? 'key' : ''} ${lock ? 'lock' : ''} ${i === nx ? 'nx' : ''}"><button class="ho-r" data-i="${i}"><b>${key ? zh('密室') : noOf(G, i)}</b><span class="n">${lock ? zh('這一章全部過關，門就會打開。') : zh(R.t)}</span></button><span class="lp">${IC.lamp(ok)}</span>${R.part && !lock ? `<span class="pt ${st.part[i] ? 'got' : ''}">${IC.gear}</span>` : ''}${w && !lock ? `<button class="sc ${g === w ? 'got' : ok ? 'q' : ''}" data-i="${i}" aria-label="祕密">${g === w ? (R.egg ? pet(kindOf(R)) : medal) : '<em>？</em>'}</button>` : ''}</div>`; }).join('') || `<p class="hu-e">${zh('這裡還沒開放。等前面的燈都亮起來，再來看看。')}</p>`}</div></div>`;
    $$('.hu-z', sc).forEach(b => tap(b, () => { snd.SND.pop(); menu(sc, G, +b.dataset.c); })); const top = $$('.hu-s .bt', sc); tap(top[0], () => { snd.SND.pop(); album(G); }); tap(top[1], () => { snd.SND.pop(); replay(G, c); }); tap(top[2], () => { snd.SND.pop(); options(G); });
    $$('.ho-r', sc).forEach(b => tap(b, () => { const i = +b.dataset.i; if (i === C.secret && !chDone(G, c)) { snd.SND.no(); toast(`這一章還有 ${left(G, c)} 間沒過關。`); return; } snd.SND.ok(); go(G.page, i); }));
    $$('.sc', sc).forEach(b => tap(b, () => riddle(G, +b.dataset.i))); music(c, sc);
    if (!st.told.open) { st.told.open = 1; save(); story(G, G.open); }
  }
  function riddle(G, i) {      // 點祕密:還沒過關、已經過關(給謎語)、找到了
    const L = G.LV[i], st = G.st(); if (!st.done[i]) { snd.SND.no(); toast('先走出這個房間，就會知道這裡藏了什麼線索。'); return; } snd.SND.pop(); if (got(G, i) === want(G, i)) { if (L.egg) toast(`${PET[kindOf(L)][0]}：${PET[kindOf(L)][1].slice(3)}`, 4200, pet(kindOf(L))); else toast(`成就：${L.feat.n}`, 3000, medal); return; } toast(L.say, 5000, IC.lamp(1));
  }

  /* 設定:開和關 */
  function options(G) {
    const O = [['music', '音樂', ['關', '開']], ['sfx', '音效', ['關', '開']], ['fx', '風、灰塵這些特效', ['關', '開']]].concat(G.page === 'hole3d' ? [['turn', '轉頭的速度', ['慢', '普通', '快']], ['arrow', '指出夥伴和出口的箭頭', ['關', '開']]] : []);
    const W = win({ t: '設定', w: 760, h: 170 + O.length * 84, html: `<div class="hu-o">${O.map(([k, t, v]) => `<div><span>${zh(t)}</span><span class="v" data-k="${k}">${v.map((x, n) => `<button data-n="${n}">${zh(x)}</button>`).join('')}</span></div>`).join('')}</div>` });
    const show = () => $$('.v', W.el).forEach(v => $$('button', v).forEach(b => b.classList.toggle('on', set()[v.dataset.k] === +b.dataset.n))); show(); $$('.v button', W.el).forEach(b => tap(b, () => { set()[b.parentElement.dataset.k] = +b.dataset.n; save(); snd.SND.pop(); show(); }));
  }

  /* ===== 5. 故事:一頁一張圖、幾句話,可以跳過,可以唸給我聽 ===== */
  function story(G, pages, then) {
    if (!pages || !pages.length) { then && then(); return; } let i = 0; const m = el(`<div class="mask hu-st"><div class="hu-b"><div class="p"></div><div class="t"></div><div class="o">${btn('唸給我聽', 'w s', IC.say)}${btn('跳過', 'w s')}<span class="d"></span>${btn('下一頁', 'g')}</div></div></div>`, stage), B = $$('.bt', m);
    const show = () => { const [p, t] = pages[i]; $('.p', m).innerHTML = G.pics[p](); $('.t', m).innerHTML = zh(t); $('.d', m).textContent = `${i + 1} / ${pages.length}`; $('span:last-child', B[2]).innerHTML = zh(i + 1 < pages.length ? '下一頁' : '出發'); }, end = () => { stopVoice(); m.remove(); then && then(); };
    tap(B[0], () => speak(pages[i][1])); tap(B[1], () => { snd.SND.pop(); end(); }); tap(B[2], () => { snd.SND.pop(); stopVoice(); if (++i < pages.length) show(); else end(); }); show();
  }
  function replay(G, c) { const p = G.open.concat(...G.CH.map((_, k) => k <= c && G.st().told[k] && G.story[k] || [])); story(G, p); }

  /* ===== 6. 收藏冊和獎勵 ===== */
  const RIM = { '': '原本的', bub: '泡泡', star: '星星', flower: '小花', gear: '齒輪', clover: '幸運草', snow: '雪花', sun: '太陽', urchin: '海膽' };
  // 洞口花紋的形狀:角度 a 那個方向的半徑(1 = 全長)。兩款都用這個畫
  const rimAt = (k, a) => k === 'star' ? [1, .45][Math.round(a / (Math.PI / 5)) % 2] : k === 'flower' ? .55 + .45 * Math.abs(Math.cos(a * 2.5)) : k === 'gear' ? Math.cos(a * 8) > 0 ? 1 : .72 : k === 'clover' ? .4 + .6 * Math.abs(Math.sin(a * 2)) : k === 'snow' ? .35 + .65 * Math.abs(Math.cos(a * 3)) ** 3 : k === 'sun' ? .6 + .4 * Math.abs(Math.cos(a * 4)) : k === 'urchin' ? .4 + .6 * Math.abs(Math.cos(a * 5)) ** 2 : 1, RIMC = { bub: '#eefaff', star: '#ffe27a', flower: '#ffc4d6', gear: '#f2cf86', clover: '#a8e0a0', snow: '#f4fbff', sun: '#ffc36b', urchin: '#c9b2f0' }, rimPath = (k, x, y, r) => 'M' + Array.from({ length: k === 'star' ? 10 : 40 }, (_, i, n = k === 'star' ? 10 : 40) => { const a = i / n * 2 * Math.PI, q = r * rimAt(k, a); return `${(x + q * Math.sin(a)).toFixed(1)} ${(y - q * Math.cos(a)).toFixed(1)}`; }).join('L') + 'Z';
  function album(G) {
    const st = G.st(), n = found(G), rows = G.CH.map((C, c) => { const L = C.rooms.concat(C.secret != null ? [C.secret] : []).flatMap(i => [G.LV[i].egg && ['e', i], G.LV[i].feat && ['f', i]].filter(Boolean)); const pt = C.rooms.filter(i => G.LV[i].part); return L.length ? `<div class="hu-al"><b>${zh(`第 ${c + 1} 章`)}</b>${pt.length ? `<div class="${pt.every(i => st.part[i]) ? '' : 'no'}">${IC.gear}<span>${zh(`零件 ${pt.filter(i => st.part[i]).length} / ${pt.length}`)}</span></div>` : ''}${L.map(([k, i]) => { const ok = (k === 'e' ? st.egg : st.feat)[i], R = G.LV[i]; return `<div class="${ok ? '' : 'no'}">${ok ? (k === 'e' ? pet(kindOf(R)) : medal) : '<em>？</em>'}<span>${ok ? zh(k === 'e' ? PET[kindOf(R)][0] : R.feat.n) : noOf(G, i)}</span></div>`; }).join('')}</div>` : ''; }).join('');
    const W = win({ t: '收藏冊', w: 940, h: 690, html: `<div class="scroll hu-ab">${rows}<div class="hu-al g"><b>${zh('獎勵')}</b>${G.gifts.map((g, k) => `<button data-k="${k}" class="${st.gift[k] ? '' : 'no'}">${st.gift[k] ? giftPic(g) : `<em>${g.n}</em>`}<span>${zh(st.gift[k] ? g.t : `找到 ${g.n} 個`)}</span></button>`).join('')}</div></div>` });
    $$('.g button', W.el).forEach(b => tap(b, () => { const g = G.gifts[+b.dataset.k]; if (!st.gift[b.dataset.k]) { snd.SND.no(); toast(`找到 ${g.n} 個祕密就會打開。現在有 ${n} 個。`); return; } snd.SND.pop(); useGift(g); }));
  }
  const kindOf = L => L.egg[L.egg.length - 1];      // 側面版 [x, y, 種類],第一人稱版 [x, y, z, 種類]
  const rimPic = k => s0(72, 72, `<ellipse cx="36" cy="36" rx="21" ry="30" fill="#2b2440" stroke="#2f8fe8" stroke-width="9"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4; return `<path d="${rimPath(k, 36 + 22 * Math.cos(a), 36 + 31 * Math.sin(a), k === 'bub' ? 4 + i % 2 * 2 : 7)}" fill="${RIMC[k]}" stroke-width="1.4"/>`; }).join('')}`), giftPic = g => g.rim ? rimPic(g.rim) : craftIcon(g.wear);
  async function useGift(g) {
    if (g.rim) { const on = set().rim === g.rim; set().rim = on ? '' : g.rim; save(); toast(on ? '洞口換回原本的樣子。' : `洞口換成${RIM[g.rim]}花紋了。`, 2400, rimPic(g.rim)); return; }
    const k = await choose('要給誰戴？', ['a', 'b'].map(e => ({ pic: eelPic(e), t: EEL_N[e] }))); if (k < 0) return; const id = 'eel' + 'ab'[k], at = CRAFT_AT[g.wear.type], now = T.wear[id] && T.wear[id][at]; if (now && now.id === g.wear.id) { delete T.wear[id][at]; save(); toast('拿下來了。'); } else { wearOn(id, g.wear); snd.SND.ok(); toast(`${EEL_N['ab'[k]]}戴上${g.wear.n}了。`); }
  }
  // 記下祕密;有新獎勵就一起給。回傳這次打開的獎勵
  function secret(G, i, k) {
    const st = G.st(), L = G.LV[i]; if (st[k][i]) return; st[k][i] = 1; const n = found(G); snd.SND.bell(); snd.SND.ok(); if (k === 'egg') toast(`找到${PET[kindOf(L)][0]}了！`, 3200, pet(kindOf(L))); else toast(`成就：${L.feat.n}`, 3200, medal);
    G.gifts.forEach((g, j) => { if (n >= g.n && !st.gift[j]) { st.gift[j] = 1; (st.box = st.box || []).push(j); if (g.wear && !T.craft.some(c => c.id === g.wear.id)) T.craft.push(g.wear); } }); save();
  }

  // 工廠零件(第一人稱版):每章 3 個,找到就留著
  function part(G, i) { const st = G.st(); if (st.part[i]) return; st.part[i] = 1; save(); snd.SND.bell(); const C = G.CH[chOf(G, i)], L = C.rooms.filter(j => G.LV[j].part), n = L.filter(j => st.part[j]).length; toast(`找到工廠零件了！這一章有 ${L.length} 個，找到 ${n} 個。`, 3400, IC.gear); }

  /* ===== 7. 過關 ===== */
  function won(G, i, again) {
    const st = G.st(), c = chOf(G, i), was = chDone(G, c); st.done[i] = 1; save(); const full = chDone(G, c), L = G.LV[i], fin = full && !G.CH[c].wip && !st.told[c], R = G.CH[c].rooms, k = R.indexOf(i), nx = fin ? null : full && !was ? null : k >= 0 && k + 1 < R.length ? R[k + 1] : next(G), miss = got(G, i) < want(G, i), box = (st.box || []).splice(0);
    const W = win({ t: k < 0 ? '密室打開了！' : '兩隻都出來了！', w: 760, h: 520, x: false, html: `<div class="hu-w"><div class="e"><div>${eelPic('a', { mood: 'happy' })}</div><i>${IC.lamp(1)}</i><div>${eelPic('b', { mood: 'happy' })}</div></div><p class="s">${!want(G, i) ? '' : miss ? `<span class="q">？</span><span>${zh(L.say)}</span>` : `<span class="q">${L.egg ? pet(kindOf(L)) : medal}</span><span>${zh('這一間的祕密也找到了！')}</span>`}</p><div class="row c">${btn('選房間', 'w')}${btn('再玩一次', 'w')}${fin ? btn('看看工廠', 'g') : nx != null ? btn('下一間', 'g') : ''}</div></div>` }), B = $$('.bt', W.el);
    const menuGo = () => { tab[G.page] = c; go(G.page, -1); }, give = () => { if (box.length) gift(G, box); }; tap(B[0], () => { menuGo(); give(); }); tap(B[1], () => { st.box = box; W.close(); again(); });      // 獎勵還沒看,留到下次過關
    if (fin) tap(B[2], () => { st.told[c] = 1; save(); menuGo(); snd.SND.ok(); const z = $(`.hu-z[data-c="${c}"]`); if (z) z.classList.add('up'); setTimeout(() => { if (KIT.page === G.page) story(G, G.story[c], () => { const n2 = next(G); if (n2 != null) { tab[G.page] = chOf(G, n2); go(G.page, -1); } give(); }); }, 1600 / KIT.fast); }); else if (B[2]) tap(B[2], () => { snd.SND.ok(); if (box.length) gift(G, box, () => go(G.page, nx)); else go(G.page, nx); });
  }
  function gift(G, L, then) { const g = G.gifts[L[0]], W = win({ t: '拿到獎勵了！', w: 600, h: 430, x: false, html: `<div class="hu-gi"><div>${giftPic(g)}</div><p>${zh(g.t)}</p><div class="row c">${btn('現在就用')}${btn('先收起來', 'w')}</div></div>` }), B = $$('.bt', W.el), end = () => { W.close(); if (L.length > 1) gift(G, L.slice(1), then); else then && then(); }; tap(B[0], async () => { await useGift(g); end(); }); tap(B[1], () => { snd.SND.pop(); end(); }); }

  return { set, snd, PET, pet, medal, IC, s0, INKC, music, layer, quiet, stopMusic, chOf, chDone, left, allDone, next, noOf, found, want, got, init, menu, story, options, album, secret, won, rim: () => set().rim, rimAt, RIMC, part };
})();
