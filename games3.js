'use strict';
/* ===== 小遊戲頁的 5 個動腦小遊戲(適合 12 歲):記憶翻牌、滑塊拼圖、算出目標數、跟著唱(音樂記憶)、關燈 =====
   每個遊戲 3 輪,一輪比一輪難;難度由設定(簡單/普通/困難)決定,用 LV(簡單, 普通, 困難) 取值。 */

// 共用外框:上方顯示「第 N 輪」,build(box, 第幾輪, 過關函式, 延遲函式) 畫出這一輪,回傳 { hint, stop }
function g3(play, done, intro, build, N = 3) {
  play.innerHTML = '<div class="say" id="g3t" style="left:20px;top:0;font-size:22px;padding:0 20px;z-index:3"></div><div id="g3b" style="position:absolute;left:0;top:70px;width:1024px;height:520px"></div>';
  const bar = play.querySelector('#g3t'), box = play.querySelector('#g3b'); let r = 0, cur = null, dead = false; const tm = [];
  const later = (f, ms) => { tm.push(setTimeout(() => { if (!dead) f(); }, ms)); };
  const start = () => { if (cur && cur.stop) cur.stop(); box.innerHTML = ''; bar.innerHTML = zh('第' + (r + 1) + '輪') + ' / ' + N; cur = build(box, r, win, later); };
  const win = () => { SND.ok(); if (r + 1 >= N) { toast('三輪都完成了,好厲害!'); later(done, 600); } else { toast('過關!下一輪更難'); r++; later(start, 1200); } };
  start(); say(intro);
  return { stop() { dead = true; tm.forEach(clearTimeout); if (cur && cur.stop) cur.stop(); }, hint() { if (cur && cur.hint) cur.hint(); } };
}
const g3css = (w, h, bg, fs = 40) => `display:flex;align-items:center;justify-content:center;width:${w}px;height:${h}px;box-sizing:border-box;border-radius:18px;border:4px solid #6b5a3a;background:${bg};font-size:${fs}px;font-weight:700;color:#4a3826;cursor:pointer;user-select:none;touch-action:manipulation`;

/* ---------- 1. 記憶翻牌:把動植物朋友的圖案和名字配成一對 ---------- */
GAMES.memory = (play, done) => g3(play, done, '把一樣的朋友配成一對:翻開圖案,再找到牠的名字!', (box, r, win, later) => {
  const np = LV([4, 6, 8], [6, 8, 10], [8, 10, 12])[r], pick = [], used = new Set();
  for (const f of shuffle(Object.keys(FRIENDS))) { const F = FRIENDS[f]; if (F.e && !used.has(F.e)) { used.add(F.e); pick.push(f); if (pick.length === np) break; } }
  const cards = shuffle(pick.flatMap(f => [{ f, t: 'e' }, { f, t: 'n' }])), cols = Math.ceil(Math.sqrt(cards.length * 1.7)), rows = Math.ceil(cards.length / cols);
  const w = Math.min(150, Math.floor(960 / cols) - 12), h = Math.min(140, Math.floor(470 / rows) - 12);
  box.innerHTML = `<div style="display:grid;grid-template-columns:repeat(${cols},${w}px);gap:12px;justify-content:center;margin-top:10px"></div>`;
  const grid = box.firstChild; let open = [], lock = false, got = 0; const els = [];
  const face = (c, up) => { const el = els[cards.indexOf(c)]; el.innerHTML = up ? (c.t === 'e' ? FRIENDS[c.f].e : zh(FRIENDS[c.f].n)) : '❓'; el.style.background = up ? '#fffdf6' : '#9ad0ff'; el.style.fontSize = up ? (c.t === 'e' ? '56px' : '26px') : '44px'; };
  cards.forEach(c => { const el = document.createElement('div'); el.style.cssText = g3css(w, h, '#9ad0ff', 44); els.push(el); grid.appendChild(el); face(c, false);
    el.onclick = () => {
      if (lock || c.up || c.ok) return; c.up = true; face(c, true); SND.pop(); open.push(c);
      if (open.length < 2) return;
      const [a, b] = open; open = [];
      if (a.f === b.f) { a.ok = b.ok = true; got++; SND.ok(); [a, b].forEach(x => { els[cards.indexOf(x)].style.background = '#d8f3dc'; }); if (got === np) later(win, 500); }
      else { lock = true; later(() => { a.up = b.up = false; face(a, false); face(b, false); lock = false; }, 900); }
    };
  });
  return { hint() { const c = cards.find(x => !x.ok); if (!c) return; cards.filter(x => x.f === c.f).forEach(x => { const el = els[cards.indexOf(x)]; el.style.boxShadow = '0 0 0 6px #ffd54f'; later(() => { el.style.boxShadow = ''; }, 1500); }); toast('發光的兩張是一對喔'); } };
});

/* ---------- 2. 滑塊拼圖:把數字從小到大排好,空格留在右下角 ---------- */
GAMES.slide = (play, done) => g3(play, done, '滑動方塊,把數字從小到大排好,空格要留在右下角!', (box, r, win, later) => {
  const n = LV([3, 3, 3], [3, 3, 4], [3, 4, 4])[r], N2 = n * n, t = [...Array(N2).keys()].map(i => (i + 1) % N2); let z = N2 - 1, mv = 0, last = -1;
  const nb = i => [i % n ? i - 1 : -1, i % n < n - 1 ? i + 1 : -1, i >= n ? i - n : -1, i < N2 - n ? i + n : -1].filter(x => x >= 0);
  const solved = () => t.every((v, i) => v === (i + 1) % N2);
  do { for (let k = 0, m = n * n * 14; k < m; k++) { const c = nb(z).filter(x => x !== last), j = rand(c); t[z] = t[j]; t[j] = 0; last = z; z = j; } } while (solved());
  const s = Math.floor(420 / n) - 8;
  function render() {
    box.innerHTML = `<div style="text-align:center;font-size:22px;margin:4px 0">${zh('步數')} ${mv}</div><div style="display:grid;grid-template-columns:repeat(${n},${s}px);gap:8px;justify-content:center"></div>`;
    t.forEach((v, i) => { const el = document.createElement('div'); el.style.cssText = v ? g3css(s, s, `hsl(${v * 37 % 360},70%,80%)`, Math.round(s / 2.2)) : `width:${s}px;height:${s}px`; el.textContent = v || ''; if (v) el.onclick = () => move(i); box.lastChild.appendChild(el); });
  }
  function move(i) { if (!nb(z).includes(i)) return; t[z] = t[i]; t[i] = 0; z = i; mv++; SND.pop(); render(); if (solved()) later(win, 400); }
  render();
  return { hint() { say('先把最上面一排排好,再排下一排,最後兩排一起處理'); toast('先排好最上面一排'); } };
});

/* ---------- 3. 算出目標數:用 + − × ÷ 把所有數字算成目標數 ---------- */
const CALC_OP = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => b && a % b === 0 ? a / b : NaN };
const calcOk = v => Number.isInteger(v) && v >= 0;
function calcSolve(a) {      // 找出下一步:回傳 [i, j, 運算] 或 null
  if (a.length === 1) return null;
  const solves = (x, tgt) => x.length === 1 ? x[0] === tgt : x.some((_, i) => x.some((_, j) => i !== j && Object.keys(CALC_OP).some(o => { const v = CALC_OP[o](x[i], x[j]); return calcOk(v) && solves(x.filter((_, k) => k !== i && k !== j).concat(v), tgt); })));
  return solves;
}
GAMES.calc = (play, done) => g3(play, done, '用加、減、乘、除,把所有的數字算成目標數!每個數字都要用到一次', (box, r, win, later) => {
  const n = LV([3, 3, 4], [3, 4, 4], [4, 4, 5])[r], ops = ['+', '−', '×'].concat(LV(r >= 2 ? ['÷'] : [], r >= 1 ? ['÷'] : [], ['÷']));
  let nums, target;
  for (;;) {      // 隨機湊一個一定有解的題目
    nums = Array.from({ length: n }, () => rnd(1, r === 2 ? 12 : 9)); let x = nums.slice(), ok = true;
    while (x.length > 1 && ok) { const i = rnd(0, x.length - 1); let j = rnd(0, x.length - 1); if (i === j) continue; const o = rand(ops), v = CALC_OP[o](x[i], x[j]); if (!calcOk(v)) { ok = false; break; } x = x.filter((_, k) => k !== i && k !== j).concat(v); }
    if (ok && x[0] >= 2 && x[0] <= 99 && !nums.includes(x[0])) { target = x[0]; break; }
  }
  let tiles = nums.slice(), sel = -1, op = null; const hist = [];
  function render() {
    box.innerHTML = `<div style="text-align:center;font-size:40px;font-weight:700;margin:6px 0 18px">${zh('目標')} <span id="tg" style="color:#d84315;font-size:64px">${target}</span></div><div id="tl" style="display:flex;gap:18px;justify-content:center;margin-bottom:26px"></div><div id="ol" style="display:flex;gap:18px;justify-content:center;margin-bottom:26px"></div><div id="bl" style="display:flex;gap:18px;justify-content:center"></div>`;
    tiles.forEach((v, i) => { const el = document.createElement('div'); el.style.cssText = g3css(110, 110, sel === i ? '#ffe27a' : '#e8f4ff', 52); el.textContent = v; el.onclick = () => tap(i); box.querySelector('#tl').appendChild(el); });
    ops.forEach(o => { const el = document.createElement('div'); el.style.cssText = g3css(90, 90, op === o ? '#ffe27a' : '#fff0d0', 52); el.textContent = o; el.onclick = () => { if (sel < 0) { toast('先點一個數字'); return; } op = o; render(); }; box.querySelector('#ol').appendChild(el); });
    [['↶ 上一步', () => { if (hist.length) { tiles = hist.pop(); sel = -1; op = null; render(); } }], ['↺ 重來', () => { tiles = nums.slice(); hist.length = 0; sel = -1; op = null; render(); }]].forEach(([l, f]) => { const el = document.createElement('div'); el.style.cssText = g3css(170, 64, '#fff', 26); el.innerHTML = zh(l); el.onclick = f; box.querySelector('#bl').appendChild(el); });
  }
  function tap(i) {
    if (sel < 0 || sel === i) { sel = sel === i ? -1 : i; op = null; render(); return; }
    if (!op) { sel = i; render(); return; }      // 還沒選運算,就改選這個數字
    const v = CALC_OP[op](tiles[sel], tiles[i]);
    if (!calcOk(v)) { SND.soft(); toast('這樣算不行:不能出現負數或小數喔'); sel = -1; op = null; render(); return; }
    hist.push(tiles); tiles = tiles.filter((_, k) => k !== sel && k !== i).concat(v); sel = -1; op = null; SND.pop(); render();
    if (tiles.length === 1) { if (tiles[0] === target) later(win, 400); else { SND.soft(); toast('算出來是 ' + tiles[0] + ',不是 ' + target + ',按「↶ 上一步」再試試'); } }
  }
  render();
  return { hint() {
    const solves = calcSolve(tiles); if (!solves) return;
    for (let i = 0; i < tiles.length; i++) for (let j = 0; j < tiles.length; j++) if (i !== j) for (const o of Object.keys(CALC_OP)) { const v = CALC_OP[o](tiles[i], tiles[j]); if (calcOk(v) && solves(tiles.filter((_, k) => k !== i && k !== j).concat(v), target)) { toast(`試試看:${tiles[i]} ${o} ${tiles[j]}`, 3000); say(`試試看,${tiles[i]}${{ '+': '加', '−': '減', '×': '乘', '÷': '除以' }[o]}${tiles[j]}`); return; } }
    toast('這一步之後算不出來了,按「↶ 上一步」或「↺ 重來」');
  } };
});

/* ---------- 4. 跟著唱:記住燈光和聲音的順序,再照著按一遍 ---------- */
GAMES.simon = (play, done) => g3(play, done, '看清楚燈光和聲音的順序,再照著按一遍!', (box, r, win, later) => {
  const len = LV([3, 4, 5], [4, 6, 8], [6, 8, 10])[r], gap = LV(750, 600, 450), F = [262, 330, 392, 523], C = ['#ef5350', '#ffd54f', '#66bb6a', '#42a5f5'];
  const seq = Array.from({ length: len }, () => rnd(0, 3)); let at = 0, busy = true;
  box.innerHTML = `<div id="st" style="text-align:center;font-size:30px;margin:6px 0 14px;height:40px"></div><div style="display:grid;grid-template-columns:repeat(2,260px);gap:20px;justify-content:center"></div>`;
  const st = box.querySelector('#st'), pads = C.map((c, i) => { const el = document.createElement('div'); el.style.cssText = g3css(260, 170, c, 40) + ';opacity:.55;transition:opacity .1s'; el.onpointerdown = () => press(i); box.lastChild.appendChild(el); return el; });
  const flash = i => { pads[i].style.opacity = 1; tone(F[i], .3, 'triangle', 0, .18); later(() => { pads[i].style.opacity = .55; }, 280); };
  function play1() { busy = true; at = 0; st.innerHTML = zh('看仔細…'); seq.forEach((p, k) => later(() => flash(p), 700 + k * gap)); later(() => { busy = false; st.innerHTML = zh('換你了!') + ' (' + 0 + '/' + len + ')'; }, 700 + len * gap); }
  function press(i) {
    if (busy) return; flash(i);
    if (i !== seq[at]) { busy = true; SND.soft(); st.innerHTML = zh('不對喔,再看一次'); later(play1, 1200); return; }
    at++; st.innerHTML = zh('換你了!') + ' (' + at + '/' + len + ')';
    if (at === len) { busy = true; later(win, 500); }
  }
  play1();
  return { hint() { if (!busy) { toast('再播一次給你看'); play1(); } } };
});

/* ---------- 5. 關燈:按一格,它和上下左右四格會一起亮或暗,把所有燈都關掉 ---------- */
GAMES.lights = (play, done) => g3(play, done, '按一格,它和上下左右的燈會一起換亮暗。想辦法把所有的燈都關掉!', (box, r, win, later) => {
  const n = LV([3, 3, 4], [3, 4, 5], [4, 5, 5])[r], on = Array(n * n).fill(0), sol = Array(n * n).fill(0); let mv = 0;
  const toggle = (a, i) => { const x = i % n, y = Math.floor(i / n); [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const X = x + dx, Y = y + dy; if (X >= 0 && X < n && Y >= 0 && Y < n) a[Y * n + X] ^= 1; }); };
  do { on.fill(0); sol.fill(0); for (let k = 0, m = n + rnd(1, 3); k < m; k++) { const i = rnd(0, n * n - 1); toggle(on, i); sol[i] ^= 1; } } while (!on.some(Boolean));
  const s = Math.min(100, Math.floor(420 / n) - 8); let hl = -1;
  function render() {
    box.innerHTML = `<div style="text-align:center;font-size:22px;margin:4px 0">${zh('步數')} ${mv}</div><div style="display:grid;grid-template-columns:repeat(${n},${s}px);gap:8px;justify-content:center"></div>`;
    on.forEach((v, i) => { const el = document.createElement('div'); el.style.cssText = g3css(s, s, v ? '#ffd54f' : '#78849a', 40) + (i === hl ? ';box-shadow:0 0 0 6px #43a047' : ''); el.textContent = v ? '💡' : ''; el.onclick = () => { toggle(on, i); sol[i] ^= 1; mv++; hl = -1; SND.pop(); render(); if (!on.some(Boolean)) later(win, 400); }; box.lastChild.appendChild(el); });
  }
  render();
  return { hint() { const i = sol.findIndex(Boolean); if (i < 0) return; hl = i; render(); toast('按綠框的那一格'); } };
});
