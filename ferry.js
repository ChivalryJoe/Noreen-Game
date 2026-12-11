'use strict';
/* ===== 動物過河(E-6):小鰻划船,一次載幾隻;小鰻不在的地方,不能把會吃對方的動物單獨放在一起 =====
   FERRY.EAT:誰吃誰(各配一句知識);FERRY.LV:12 關(4 章)。places = 2(左岸、右岸)或 3(左岸、河中小島、右岸)。
   船載重 cap:一般動物 1,水牛很重(2);小鰻自己不佔位子。就要被吃時只警告、不演出吃的畫面,船不開走(等於退回一步)。
   shortcut: 求解器是整個狀態空間的 BFS(最多 6 隻 × 3 地點,幾千個狀態),要加更多隻動物時改用 A* 或預先算好。 */
const FERRY = {};
FERRY.EAT = {
  '石虎>雞': { warn: '石虎想吃雞!', fact: '石虎是台灣唯一還活著的野生貓科動物,有時會跑進村子裡抓雞,所以農夫要把雞關好。' },
  '雞>蚯蚓': { warn: '雞想吃蚯蚓!', fact: '雞會用腳爬土,找蚯蚓和小蟲來吃。' },
  '石虎>兔子': { warn: '石虎想吃兔子!', fact: '石虎吃老鼠、鳥和小兔子這些小動物。' },
  '老鷹>蛇': { warn: '老鷹想抓蛇!', fact: '老鷹的視力很好,從天空就能看到地上的蛇,會一下子俯衝下來抓。' },
  '老鷹>青蛙': { warn: '老鷹想抓青蛙!', fact: '老鷹也會抓青蛙。青蛙一跳,老鷹就看到了。' },
  '老鷹>兔子': { warn: '老鷹想抓兔子!', fact: '大型的老鷹連兔子都抓得動,所以兔子要躲在草叢裡。' },
  '蛇>青蛙': { warn: '蛇想吃青蛙!', fact: '蛇很會吞,青蛙是很多蛇最愛的食物。' },
  '白鷺鷥>小魚': { warn: '白鷺鷥想吃小魚!', fact: '白鷺鷥站在淺水裡不動,看到小魚經過,就用長長的嘴巴一啄。' },
  '小魚>小蝦': { warn: '小魚想吃小蝦!', fact: '水裡的小魚,常常把更小的蝦和蟲當成點心。' },
  '鴨子>蚯蚓': { warn: '鴨子想吃蚯蚓!', fact: '鴨子會用扁扁的嘴巴,在泥巴裡找蚯蚓和小蟲吃。' },
  '鯊魚>小丑魚': { warn: '鯊魚想吃小丑魚!', fact: '小丑魚很小,所以平常躲在海葵的觸手之間,大魚比較不敢靠近。' }
};
FERRY.CH = [
  { n: '小溪', e: '🏞️', know: '大自然裡有「吃與被吃」的關係,一環扣著一環,這就是食物鏈。想一想,誰會被誰吃?' },
  { n: '大船出航', e: '⛵', know: '動物變多了。小船一次載不了所有的動物,要想清楚先載誰,才不會有動物被吃掉。' },
  { n: '水牛來了', e: '🐃', know: '水牛是很重的動物,一隻大約是五百公斤。牠一個人就要佔兩個位子。' },
  { n: '河中小島', e: '🏝️', know: '河中間有一座小島。動物可以先在島上休息,但是島上也要小心,不能把會吃對方的動物放在一起。' }
];
// 動物:[表情, 名稱, 重量]
const _fa = { 石虎: ['🐆', '石虎'], 雞: ['🐔', '雞'], 蚯蚓: ['🪱', '蚯蚓'], 兔子: ['🐇', '兔子'], 水牛: ['🐃', '水牛', 2], 蛇: ['🐍', '蛇'], 青蛙: ['🐸', '青蛙'], 老鷹: ['🦅', '老鷹'],
  白鷺鷥: ['🦢', '白鷺鷥'], 小魚: ['🐟', '小魚'], 小蝦: ['🦐', '小蝦'], 鴨子: ['🦆', '鴨子'], 鯊魚: ['🦈', '鯊魚'], 小丑魚: ['🐠', '小丑魚'], 海龜: ['🐢', '海龜'], 海豚: ['🐬', '海豚'] };
const _fl = (ch, p, cap, names, eat, t, h) => ({ ch, p, cap, an: names.map(n => _fa[n]), eat, t, h });
FERRY.LV = [
  _fl(0, 2, 1, ['白鷺鷥', '小魚', '鴨子'], ['白鷺鷥>小魚'], '小船一次只能載一隻', '小鰻要把所有的動物載到對岸。小鰻不在的時候,白鷺鷥會吃小魚。'),
  _fl(0, 2, 1, ['老鷹', '蛇', '青蛙'], ['老鷹>蛇', '老鷹>青蛙'], '老鷹最愛抓蛇和青蛙', '老鷹會抓蛇,也會抓青蛙。蛇和青蛙放在一起倒是沒事。'),
  _fl(0, 2, 1, ['石虎', '雞', '蚯蚓'], ['石虎>雞', '雞>蚯蚓'], '一環扣一環', '石虎吃雞,雞吃蚯蚓。想想看,誰要先過河?'),
  _fl(1, 2, 1, ['鯊魚', '小丑魚', '海龜', '海豚'], ['鯊魚>小丑魚'], '渡海:四隻動物', '這次是搭船渡海。鯊魚和小丑魚不能單獨在一起。'),
  _fl(1, 2, 1, ['白鷺鷥', '小魚', '小蝦', '鴨子'], ['白鷺鷥>小魚', '小魚>小蝦'], '白鷺鷥、小魚、小蝦', '白鷺鷥吃小魚,小魚吃小蝦,鴨子是好朋友。'),
  _fl(1, 2, 2, ['石虎', '雞', '兔子', '蚯蚓', '鴨子'], ['石虎>雞', '石虎>兔子', '雞>蚯蚓', '鴨子>蚯蚓'], '大船可以載兩隻', '船變大了,可以一次載兩隻,動物也變多了。'),
  _fl(2, 2, 2, ['老鷹', '蛇', '青蛙', '水牛'], ['老鷹>蛇', '蛇>青蛙'], '水牛很重!', '水牛很重,要佔兩個位子。船載了水牛,就不能再載別的了。'),
  _fl(2, 2, 2, ['石虎', '雞', '老鷹', '兔子', '鴨子', '水牛'], ['石虎>雞', '老鷹>兔子'], '六隻動物', '兩對天敵,還有一隻水牛。想想看,先載誰最好?'),
  _fl(2, 2, 2, ['雞', '蚯蚓', '老鷹', '蛇', '兔子', '水牛'], ['雞>蚯蚓', '老鷹>蛇', '老鷹>兔子'], '老鷹、蛇和兔子', '老鷹會抓蛇,也會抓兔子;雞會吃蚯蚓。'),
  _fl(3, 3, 2, ['石虎', '雞', '蚯蚓'], ['石虎>雞', '雞>蚯蚓'], '河中間有一座小島', '小島可以讓動物先休息。船要先到島,再到對岸。'),
  _fl(3, 3, 3, ['老鷹', '兔子', '雞', '蚯蚓', '水牛'], ['老鷹>兔子', '雞>蚯蚓'], '大船加小島', '船載重 3:水牛一隻佔 2 個位子。'),
  _fl(3, 3, 2, ['石虎', '雞', '兔子', '蚯蚓', '水牛'], ['石虎>雞', '石虎>兔子', '雞>蚯蚓'], '小島大挑戰', '石虎又吃雞又吃兔子,雞又吃蚯蚓,還有一隻水牛。')
].map((L, i, A) => Object.assign(L, { i, n: A.filter(x => x.ch === L.ch).indexOf(L) + 1 }));

// 求解:狀態 = 船在哪個地點 + 每隻動物的地點。from = { b, pos };回傳最少趟數的路徑 [{ ld:[動物編號], dst }],沒有解回傳 null
FERRY.safe = (L, pos, eel) => {
  for (let p = 0; p < L.p; p++) { if (p === eel) continue; for (const [a, b] of L.eatIx) if (pos[a] === p && pos[b] === p) return [a, b]; }
  return null;
};
FERRY.solve = (L, from) => {
  const n = L.an.length, P = L.p, w = L.an.map(a => a[2] || 1), goal = P - 1, key = (b, pos) => b + ':' + pos.join('');
  const st = from || { b: 0, pos: Array(n).fill(0) };
  if (st.pos.every(p => p === goal)) return [];
  const seen = new Map([[key(st.b, st.pos), null]]); let q = [{ b: st.b, pos: st.pos }];
  while (q.length) {
    const nx = [];
    for (const s of q) {
      const here = []; for (let i = 0; i < n; i++) if (s.pos[i] === s.b) here.push(i);
      for (let m = 0; m < (1 << here.length); m++) {
        const ld = here.filter((_, j) => m >> j & 1); if (ld.reduce((a, i) => a + w[i], 0) > L.cap) continue;
        for (const dst of [s.b - 1, s.b + 1]) {
          if (dst < 0 || dst >= P) continue;
          const mid = s.pos.slice(); ld.forEach(i => mid[i] = -1); if (FERRY.safe(L, mid, dst)) continue;
          const pos = s.pos.slice(); ld.forEach(i => { pos[i] = dst; }); const k = key(dst, pos); if (seen.has(k)) continue;
          seen.set(k, { from: key(s.b, s.pos), ld, dst });
          if (pos.every(p => p === goal)) { const path = []; let kk = k; while (seen.get(kk)) { const e = seen.get(kk); path.push({ ld: e.ld, dst: e.dst }); kk = e.from; } return path.reverse(); }
          nx.push({ b: dst, pos });
        }
      }
    }
    q = nx;
  }
  return null;
};
FERRY.LV.forEach(L => { L.eatIx = L.eat.map(e => e.split('>').map(nm => L.an.findIndex(a => a[1] === nm))); L.min = FERRY.solve(L).length; });
MGL.ferry = FERRY.LV;
STAR_RULES.ferry = ['過關', '趟數不超過最少趟數的 1.5 倍', '用最少趟數過關'];

GAMES.ferry = (play, done, loc, Ls) => {
  const RS = loadResume(); let si = RS ? Math.min(RS.si || 0, Ls.length - 1) : 0, stopped = false, trips = RS ? RS.trips || 0 : 0, minSum = RS ? RS.minSum || 0 : 0, fin = false, busy = false;
  const im = eelImage(64), eelSrc = im.src, told = new Set();
  if (!document.getElementById('ferrycss')) document.head.insertAdjacentHTML('beforeend', `<style id="ferrycss">
    .fa{position:absolute;width:82px;height:96px;text-align:center;font-size:50px;line-height:58px;cursor:pointer;transition:left .75s ease,top .75s ease;user-select:none;touch-action:manipulation;z-index:5}
    .fa small{display:block;font-size:20px;line-height:22px;font-weight:700;color:#3b3226;background:rgba(255,251,232,.85);border-radius:10px;padding:0 2px}
    .fa.heavy{font-size:62px}.fa.pulse{animation:fpulse .6s ease-in-out 4}.fa.no{animation:fno .5s}
    @keyframes fpulse{50%{transform:scale(1.25)}}@keyframes fno{20%,60%{transform:translateX(-10px) rotate(-8deg)}40%,80%{transform:translateX(10px) rotate(8deg)}}
    #fboat{position:absolute;width:290px;height:70px;background:#c8793c;border:6px solid #8d4b1f;border-radius:20px 20px 110px 110px/20px 20px 70px 70px;transition:left .8s ease,top .8s ease;box-sizing:border-box;z-index:3}
    #fhud{position:absolute;left:62px;top:60px;width:900px;text-align:center;font-size:26px;z-index:6}</style>`);
  let L, S2, pos, b, hist, parts = [], ctl;
  function stage() {
    S2 = Ls[si] || FERRY.LV[0]; L = S2; pos = Array(L.an.length).fill(0); b = 0; hist = []; fin = false; busy = false; parts = [];
    const P = L.p, ch = FERRY.CH[L.ch];
    play.innerHTML = `<div class="say" style="left:62px;top:0;width:900px;text-align:center;font-size:24px;box-sizing:border-box;padding:0 20px">${Ls.length > 1 ? zh('第' + (si + 1) + '輪') + ' ' : ''}${ch.e} ${zh(ch.n + ':' + L.t)}</div><div id="fhud" class="say" style="padding:0 20px;font-size:24px"></div>
      <div style="position:absolute;left:0;top:130px;width:270px;height:470px;background:linear-gradient(#a8dc8a,#7cc26e);border-right:8px solid #6aa85e;border-radius:0 40px 40px 0"></div>
      <div style="position:absolute;left:754px;top:130px;width:270px;height:470px;background:linear-gradient(#a8dc8a,#7cc26e);border-left:8px solid #6aa85e;border-radius:40px 0 0 40px"></div>
      <div style="position:absolute;left:278px;top:130px;width:468px;height:470px;background:linear-gradient(#8fd4f2,#4fa8d8);opacity:.9"></div>
      ${P === 3 ? '<div style="position:absolute;left:385px;top:205px;width:250px;height:225px;border-radius:50%;background:radial-gradient(#e9d79a,#c9b06a);border:6px solid #b19a52"></div>' : ''}
      <div id="fctl"></div><div id="fboat"><img src="${eelSrc}" style="position:absolute;left:14px;top:-52px;height:64px"></div>`;
    ctl = play.querySelector('#fctl');
    parts = L.an.map((a, i) => {
      const el = document.createElement('div'); el.className = 'fa' + (a[2] > 1 ? ' heavy' : ''); el.innerHTML = `${a[0]}<small>${zh(a[1])}</small>`; el.onclick = () => tap(i); play.appendChild(el); return el;
    });
    say(ch.n + '。' + L.t + '。' + L.h + (L.n === 1 ? ch.know : '')); layout(true);
    if (L.n === 1) toast(ch.know, 5000);
  }
  const dockX = p => L.p === 2 ? (p === 0 ? 280 : 454) : [280, 367, 454][p], dockY = p => L.p === 3 && p === 1 ? 470 : 488;
  const slot = (p, k) => {      // 地點 p 的第 k 個站位(左右岸 3 欄 × 2 列;小島 3 欄 × 2 列)
    const col = k % 3, row = Math.floor(k / 3);
    if (p === 0) return [14 + col * 84, 190 + row * 130];
    if (p === L.p - 1) return [770 + col * 84, 190 + row * 130];
    return [398 + col * 76, 222 + row * 96];      // 小島
  };
  function layout(snap) {
    const boat = play.querySelector('#fboat'), bx = dockX(b), by = dockY(b), riders = [];
    boat.style.left = bx + 'px'; boat.style.top = by + 'px';
    const cnt = Array(L.p).fill(0);
    pos.forEach((p, i) => {
      const el = parts[i]; if (!el) return;
      if (p === -1) { riders.push(i); return; }
      const [x, y] = slot(p, cnt[p]++); if (snap) el.style.transition = 'none'; el.style.left = x + 'px'; el.style.top = y + 'px';
    });
    let off = 70; riders.forEach(i => { const el = parts[i]; if (snap) el.style.transition = 'none'; el.style.left = bx + off + 'px'; el.style.top = (by - 70) + 'px'; off += (L.an[i][2] || 1) * 66; el.style.zIndex = 7; });
    parts.forEach((el, i) => { if (pos[i] !== -1) el.style.zIndex = 5; });
    if (snap) { void play.offsetWidth; parts.forEach(el => el.style.transition = ''); }
    const load = riders.reduce((a, i) => a + (L.an[i][2] || 1), 0);
    document.getElementById('fhud').innerHTML = `🛶 ${zh('第 ' + trips + ' 趟')}  ·  ${zh('最少 ' + L.min + ' 趟')}  ·  ${zh('載重 ' + load + ' / ' + L.cap)}`;
    // 出發按鈕:依船在哪個地點,顯示可以去的方向
    ctl.innerHTML = '';
    if (!fin) {
      const dirs = [b - 1, b + 1].filter(d => d >= 0 && d < L.p);
      dirs.forEach(d => { const x = dirs.length === 1 ? 395 : d > b ? 535 : 255; const bt = btn(d > b ? '往右划 ▶' : '◀ 往左划', x, by + 84, () => depart(d), 'go'); bt.id = 'fgo' + (d > b ? 'R' : 'L'); put(ctl, bt); });
      ctl.appendChild(btn('↶ 上一步', 62, 620, undo, '')); ctl.appendChild(btn('↺ 重來', 790, 620, () => { trips = Math.max(0, trips - hist.length); stage(); }, ''));
    }
  }
  function tap(i) {
    if (fin || busy) return; const el = parts[i], a = L.an[i], w = a[2] || 1;
    if (pos[i] === -1) { pos[i] = b; SND.pop(); layout(); return; }
    if (pos[i] !== b) { SND.soft(); toast('小鰻在這一邊,只能載這一邊的動物喔'); return; }
    const load = pos.reduce((s, p, k) => s + (p === -1 ? (L.an[k][2] || 1) : 0), 0);
    if (load + w > L.cap) { el.classList.remove('no'); void el.offsetWidth; el.classList.add('no'); SND.soft(); const t = w > 1 ? a[1] + '很重,要佔 2 個位子,船載不動' : '船載滿了,先把船上的動物請下來'; toast(t, 2600); say(t); return; }
    pos[i] = -1; SND.pop(); layout();
  }
  function depart(d) {
    if (fin || busy || Math.abs(d - b) !== 1 || d < 0 || d >= L.p) return; const ld = pos.map((p, i) => p === -1 ? i : -1).filter(i => i >= 0);
    const mid = pos.slice(); const bad = FERRY.safe(L, mid, d);
    if (bad) {      // 小鰻一離開,這個地點就有動物會被吃:只警告,船不開走(等於退回一步)
      perfMiss(); SND.soft(); [parts[bad[0]], parts[bad[1]]].forEach(el => { el.classList.remove('no'); void el.offsetWidth; el.classList.add('no'); });
      const key = bad.map(k => L.an[k][1]).join('>'), E = FERRY.EAT[key]; const t = (E ? E.warn : '有動物會被吃!') + '小鰻要是走開,牠們就不能單獨在一起。'; toast(t, 3200); say(t); return;
    }
    busy = true; trips++; hist.push({ pos: pos.slice(), b }); b = d; layout();
    vTimeout(() => {
      if (stopped) return; pos = pos.map(p => p === -1 ? d : p); busy = false; SND.pop(); layout();
      if (pos.every(p => p === L.p - 1)) win(); else if (!FERRY.solve(L, { b, pos })) { const t = '這樣走不通了,按「上一步」或「重來」,換個方法試試'; toast(t, 3600); say(t); }
    }, 900);
  }
  function undo() {
    if (fin || busy) return; const h = hist.pop(); if (!h) { toast('還沒有走任何一步'); return; }
    pos = h.pos.map(p => p === -1 ? h.b : p); b = h.b; trips--; SND.pop(); layout();
  }
  function win() {
    fin = true; SND.ok(); minSum += L.min; const ps = L.eat.filter(e => FERRY.EAT[e]), f = ps.length ? FERRY.EAT[ps[(L.i + trips) % ps.length]].fact : '';
    layout();
    const last = si + 1 >= Ls.length, msg = '全部平安過河了!用了 ' + (trips) + ' 趟' + (trips === L.min ? ',剛好是最少趟數!' : ',最少只要 ' + L.min + ' 趟。');
    toast(msg + (f ? ' ' + f : ''), 5200); say((trips === L.min ? '全部平安過河了!剛好是最少趟數!' : '全部平安過河了!還可以再少幾趟喔。') + f);
    whenVoiceDone(() => vTimeout(() => {
      if (stopped) return;
      if (!last) { si++; saveResume({ si, trips, minSum }); toast('太棒了!下一輪'); vTimeout(() => !stopped && stage(), 1000); return; }
      done({ sc: Math.min(1, minSum / Math.max(1, trips)), ok: [trips <= Math.floor(minSum * 1.5 + 1e-6), trips === minSum], rules: STAR_RULES.ferry });
    }, 600));
  }
  stage();
  window.__ferry = { get L() { return L; }, get pos() { return pos; }, get b() { return b; }, get trips() { return trips; }, get fin() { return fin; }, tap, depart, undo, solve: () => FERRY.solve(L, { b, pos: pos.map(p => p === -1 ? b : p) }) };
  return {
    stop() { stopped = true; },
    hint() {
      if (fin || busy) return; const back = pos.map(p => p === -1 ? b : p), path = FERRY.solve(L, { b, pos: back });
      if (!path) { const t = '這樣走不通了,按「上一步」或「重來」試試'; toast(t, 3200); say(t); return; }
      pos = back; layout(); const m = path[0]; m.ld.forEach(i => parts[i].classList.add('pulse'));
      const who = m.ld.map(i => L.an[i][1]).join('和'), dir = m.dst > b ? '往右' : '往左', t = m.ld.length ? '先把' + who + '載上船,' + dir + '划!' : '這一趟小鰻自己' + dir + '划,不載動物。';
      toast(t, 3600); say(t);
    }
  };
};
