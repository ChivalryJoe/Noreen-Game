'use strict';
/* ===== 小遊戲頁的 5 個動腦小遊戲(適合 12 歲):記憶翻牌、滑塊拼圖、算出目標數、跟著唱(音樂記憶)、關燈 =====
   每一關的內容來自關卡表(levels.js 的 MGL);Ls = 這一場要玩的關卡,一個接一個玩。 */

// 共用外框:上方顯示這一關的新東西(好幾關時加上「第 N 輪」),build(box, 這一關的設定, 過關函式, 延遲函式) 畫出這一關,回傳 { hint, stop }
function g3(play, done, intro, build, Ls) {
  play.innerHTML = '<div class="say" id="g3t" style="left:20px;top:0;font-size:22px;padding:0 20px;z-index:3"></div><div id="g3b" style="position:absolute;left:0;top:70px;width:1024px;height:520px"></div>';
  const bar = play.querySelector('#g3t'), box = play.querySelector('#g3b'), N = Ls.length; let r = 0, cur = null, dead = false; const tm = [];
  const later = (f, ms) => { tm.push(vTimeout(() => { if (!dead) f(); }, ms)); };      // 遊戲時間:說明中(跟著唱的示範燈光和音符)會等說明念完
  const start = () => { if (cur && cur.stop) cur.stop(); box.innerHTML = ''; bar.innerHTML = (N > 1 ? zh('第' + (r + 1) + '輪') + ' / ' + N + ' ' : '') + zh(Ls[r].t ? '🆕 ' + Ls[r].t : ''); bar.style.display = bar.textContent ? '' : 'none'; cur = build(box, Ls[r], win, later); };
  const win = () => { SND.ok(); if (r + 1 >= N) { toast('過關了,好厲害!'); later(done, 600); } else { toast('過關!下一輪更難'); r++; later(start, 1200); } };
  start(); say(intro);
  window.__g3 = { get cur() { return cur; }, get r() { return r; }, win };      // 測試用
  return { stop() { dead = true; tm.forEach(vClear); if (cur && cur.stop) cur.stop(); }, hint() { if (cur && cur.hint) cur.hint(); } };
}
const g3css = (w, h, bg, fs = 40) => `display:flex;align-items:center;justify-content:center;width:${w}px;height:${h}px;box-sizing:border-box;border-radius:18px;border:4px solid #6b5a3a;background:${bg};font-size:${fs}px;font-weight:700;color:#4a3826;cursor:pointer;user-select:none;touch-action:manipulation`;

/* ---------- 1. 記憶翻牌:圖配圖、圖配名字;偷看、幸運星卡、洗牌魔法 ---------- */
/* E-2 動物配對翻牌:新增 am 模式——動物配上牠的叫聲(snd)、愛吃的食物(food)、腳印(foot),mix 三種混在一起。配對成功說一句知識。 */
const MEM_ANI = [      // n 名字、e 圖示、snd 叫聲、food [圖示, 名字]、foot 腳印種類
  { n: '貓', e: '🐱', snd: '喵喵', food: ['🐟', '魚和肉'], foot: 'paw' }, { n: '狗', e: '🐶', snd: '汪汪' }, { n: '牛', e: '🐮', snd: '哞哞', food: ['🌿', '青草'], foot: 'hoof2' },
  { n: '羊', e: '🐑', snd: '咩咩' }, { n: '雞', e: '🐔', snd: '喔喔喔', food: ['🌾', '穀子'], foot: 'bird3' }, { n: '鴨', e: '🦆', snd: '呱呱', food: ['🐌', '田螺'], foot: 'web' },
  { n: '豬', e: '🐷', snd: '哼哼' }, { n: '麻雀', e: '🐦', snd: '啾啾' }, { n: '馬', e: '🐴', snd: '嘶嘶', foot: 'hoof1' }, { n: '老虎', e: '🐯', snd: '吼~' },
  { n: '鴿子', e: '🕊️', snd: '咕咕' }, { n: '海豚', e: '🐬', snd: '吱吱' }, { n: '大象', e: '🐘', foot: 'round' },
  { n: '猴子', e: '🐵', food: ['🍌', '香蕉'] }, { n: '貓熊', e: '🐼', food: ['🎋', '竹子'] }, { n: '無尾熊', e: '🐨', food: ['🌿', '尤加利葉'] },
  { n: '長頸鹿', e: '🦒', food: ['🍃', '樹葉'] }, { n: '松鼠', e: '🐿️', food: ['🌰', '堅果'] }, { n: '蜜蜂', e: '🐝', food: ['🌼', '花蜜'] }
];
const MEM_FOOT = { paw: '圓圓的肉墊加四個小趾頭,像一朵小梅花', hoof2: '兩瓣的蹄印', hoof1: '一個像 U 字的蹄印', bird3: '三根趾頭往前張開', web: '三根趾頭中間有蹼,像一把小扇子', round: '又大又圓的腳印' };
const memFoot = k => {      // 腳印小圖(SVG)
  const c = '#6b4a2e', d = {
    paw: '<ellipse cx="32" cy="42" rx="13" ry="10"/><ellipse cx="16" cy="26" rx="5" ry="7"/><ellipse cx="27" cy="16" rx="5" ry="7"/><ellipse cx="38" cy="16" rx="5" ry="7"/><ellipse cx="49" cy="26" rx="5" ry="7"/>',
    hoof2: '<path d="M14 14 Q22 8 27 16 L27 52 Q16 56 12 48Z"/><path d="M50 14 Q42 8 37 16 L37 52 Q48 56 52 48Z"/>',
    hoof1: '<path d="M14 54 Q8 18 32 10 Q56 18 50 54 L40 54 Q42 26 32 22 Q22 26 24 54Z"/>',
    bird3: '<path d="M32 54 L32 12 M32 40 L12 18 M32 40 L52 18" stroke="#6b4a2e" stroke-width="6" stroke-linecap="round" fill="none"/>',
    web: '<path d="M32 54 L10 22 Q32 6 54 22Z"/>',
    round: '<ellipse cx="32" cy="38" rx="20" ry="18"/><circle cx="14" cy="16" r="5"/><circle cx="26" cy="10" r="5"/><circle cx="38" cy="10" r="5"/><circle cx="50" cy="16" r="5"/>'
  }[k];
  return `<svg viewBox="0 0 64 64" width="64" height="64" fill="${c}">${d}</svg>`;
};
GAMES.memory = (play, done, loc, Ls) => g3(play, done, '翻開兩張牌,配成一對!', (box, sp, win, later) => {
  const np = sp.np || 6, pick = [], used = new Set();
  let cards;
  if (sp.am) {      // 動物配屬性:每隻動物一張動物牌、一張屬性牌(叫聲 / 食物 / 腳印)
    const modes = sp.am === 'mix' ? ['snd', 'food', 'foot'] : [sp.am], seenA = new Set();
    const as = shuffle(MEM_ANI.filter(a => modes.some(m => a[m]))).slice(0, np).map(a => { const m = rand(modes.filter(m => a[m])); return { a, m }; });
    cards = shuffle(as.flatMap(({ a, m }) => [{ f: a.n, t: 'e', A: a }, { f: a.n, t: 'a', A: a, m }]).concat(sp.star ? [{ f: '', t: 's' }] : []));
  } else {
  for (const f of shuffle(Object.keys(FRIENDS))) { const F = FRIENDS[f]; if (F.e && !used.has(F.e)) { used.add(F.e); pick.push(f); if (pick.length === np) break; } }
  cards = shuffle(pick.flatMap(f => [{ f, t: 'e' }, { f, t: sp.m === 'same' ? 'e' : 'n' }]).concat(sp.star ? [{ f: '', t: 's' }] : []));
  }
  const cols = Math.ceil(Math.sqrt(cards.length * 1.7)), rows = Math.ceil(cards.length / cols);
  const w = Math.min(150, Math.floor(960 / cols) - 12), h = Math.min(140, Math.floor(470 / rows) - 12);
  box.innerHTML = `<div style="display:grid;grid-template-columns:repeat(${cols},${w}px);gap:12px;justify-content:center;margin-top:10px"></div>`;
  const grid = box.firstChild; let open = [], lock = false, got = 0; const els = [];
  const face = (c, up) => {      // 名字包一層 div,字多時才會在卡片裡換行(不會擠出卡片外)
    const el = els[cards.indexOf(c)];
    if (c.A) {      // 動物配屬性的牌面
      const A = c.A; el.innerHTML = !up ? '❓' : c.t === 'e' ? `<div style="font-size:50px;line-height:1.1">${A.e}</div><div style="font-size:22px">${zh(A.n)}</div>` : c.m === 'snd' ? `<div style="font-size:34px;font-weight:700">${zh(A.snd)}</div>` : c.m === 'food' ? `<div style="font-size:46px;line-height:1.1">${A.food[0]}</div><div style="font-size:20px">${zh(A.food[1])}</div>` : memFoot(A.foot);
      el.style.background = c.ok ? '#d8f3dc' : up ? (c.t === 'a' ? '#fff0d0' : '#fffdf6') : '#9ad0ff'; el.style.fontSize = up ? '22px' : '44px'; el.style.flexDirection = 'column'; return;
    }
    const nm = c.f && FRIENDS[c.f].n;
    el.innerHTML = up ? (c.t === 's' ? '🌟' : c.t === 'e' ? FRIENDS[c.f].e : `<div style="text-align:center;line-height:1.45;padding:0 4px">${zh(nm)}</div>`) : '❓';
    el.style.background = c.ok ? (c.t === 's' ? '#fff3b0' : '#d8f3dc') : up ? '#fffdf6' : '#9ad0ff';
    el.style.fontSize = up ? (c.t === 'n' ? (w < 130 ? (nm.length > 3 ? '18px' : '20px') : nm.length > 4 ? '22px' : '26px') : '56px') : '44px';
  };
  const peekAll = ms => { lock = true; cards.forEach(c => { if (!c.ok && !c.up) face(c, true); }); later(() => { cards.forEach(c => { if (!c.ok && !c.up) face(c, false); }); lock = false; }, ms); };
  function magic() {      // 洗牌魔法:兩張還沒翻開的牌交換位置,發紫光讓你看到是哪兩張
    const k = shuffle(cards.map((c, i) => i).filter(i => !cards[i].ok && !cards[i].up && cards[i].t !== 's')).slice(0, 2); if (k.length < 2) return;
    [cards[k[0]], cards[k[1]]] = [cards[k[1]], cards[k[0]]]; k.forEach(i => { els[i].style.boxShadow = '0 0 0 7px #ab47bc'; later(() => { els[i].style.boxShadow = ''; }, 1400); });
    toast('🌀 洗牌魔法:發紫光的兩張換位置了');
  }
  function tap(k) {
    const c = cards[k]; if (lock || c.up || c.ok) return;
    if (c.t === 's') { c.ok = true; face(c, true); SND.ok(); toast('🌟 幸運星!所有牌亮一下'); peekAll(1600); return; }
    c.up = true; face(c, true); SND.pop(); open.push(c);
    if (open.length < 2) return;
    const [a, b] = open; open = [];
    if (a.f === b.f) { a.ok = b.ok = true; got++; SND.ok(); face(a, true); face(b, true);
      if (a.A) { const A = a.A, m = (a.m || b.m), tx = m === 'snd' ? A.n + '的叫聲是「' + A.snd + '」。' : m === 'food' ? A.n + '愛吃' + A.food[1] + '。' : A.n + '的腳印:' + MEM_FOOT[A.foot] + '。'; toast('🐾 ' + tx, 3600); say(tx, 'guide'); }
      if (got === np) later(win, 500); else if (sp.mix) later(magic, 500); }
    else { lock = true; later(() => { a.up = b.up = false; face(a, false); face(b, false); lock = false; }, 900); }
  }
  cards.forEach((c, k) => { const el = document.createElement('div'); el.style.cssText = g3css(w, h, '#9ad0ff', 44); els.push(el); grid.appendChild(el); face(c, false); el.onclick = () => tap(k); });
  if (sp.peek) peekAll(sp.peek * 1000);      // 偷看幾秒:上方的回合條已經寫了,不再跳提示框擋住標題
  return { cards, tap, hint() { const c = cards.find(x => !x.ok && x.t !== 's'); if (!c) return; cards.filter(x => x.f === c.f && x.t !== 's').forEach(x => { const el = els[cards.indexOf(x)]; el.style.boxShadow = '0 0 0 6px #ffd54f'; later(() => { el.style.boxShadow = ''; }, 1500); }); toast('發光的兩張是一對喔'); } };
}, Ls);

/* ---------- 2. 滑塊拼圖:數字、顏色(同一排同一色)、風景圖 ---------- */
function sceneURL(loc) {      // 景點的彩色風景圖(和找不同同一張),做成圖片給拼圖用
  const art = (SCENES[(loc && loc.scene) || 'oldst'] || SCENES.oldst)();
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" preserveAspectRatio="none" style="background:#fffdf6">${art.regs.map((r, i) => `<g fill="${regColor(r[0], i)}" stroke="#5a4a3a" stroke-opacity=".75" stroke-width="1.4" stroke-linejoin="round">${r[1]}</g>`).join('')}<g fill="none" stroke="#5a4a3a" stroke-opacity=".8" stroke-width="1.6">${art.extra || ''}</g></svg>`);
}
const SLIDE_COL = ['#ef5350', '#ffd54f', '#66bb6a', '#42a5f5', '#ab47bc'];
GAMES.slide = (play, done, loc, Ls) => g3(play, done, '滑動方塊,排回原來的樣子,空格要留在右下角!拼完風景圖,會介紹這個景點喔', (box, sp, win, later) => {
  const c = sp.c || 3, rw = sp.r || 3, N2 = c * rw, m = sp.m || 'num', t = [...Array(N2).keys()].map(i => (i + 1) % N2); let z = N2 - 1, mv = 0, last = -1;
  const nb = i => [i % c ? i - 1 : -1, i % c < c - 1 ? i + 1 : -1, i >= c ? i - c : -1, i < N2 - c ? i + c : -1].filter(x => x >= 0);
  const row = v => Math.floor((v - 1) / c);
  const solved = () => m === 'col' ? t[N2 - 1] === 0 && t.every((v, i) => !v || row(v) === Math.floor(i / c)) : t.every((v, i) => v === (i + 1) % N2);
  do { for (let k = 0, n = sp.k || N2 * 14; k < n; k++) { const cs = nb(z).filter(x => x !== last), j = rand(cs); t[z] = t[j]; t[j] = 0; last = z; z = j; } } while (solved());
  const s = Math.min(Math.floor(440 / rw), Math.floor(860 / c)) - 8, pic = m === 'pic' ? sceneURL(loc) : '';
  const look = v => m === 'col' ? `background:${SLIDE_COL[row(v)]}` : m === 'pic' ? `background:url("${pic}") ${-((v - 1) % c) * s}px ${-row(v) * s}px / ${c * s}px ${rw * s}px;border-width:2px` : `background:hsl(${v * 37 % 360},70%,80%)`;
  function render() {
    box.innerHTML = `<div style="text-align:center;font-size:22px;margin:4px 0">${zh('步數')} ${mv}</div><div style="display:flex;justify-content:center;gap:24px;align-items:flex-start"><div id="sg" style="display:grid;grid-template-columns:repeat(${c},${s}px);gap:${m === 'pic' ? 2 : 8}px"></div>${m === 'pic' ? `<div style="text-align:center;font-size:20px">${zh('完成圖')}<div style="width:${Math.round(c * s / 3)}px;height:${Math.round(rw * s / 3)}px;border:3px solid #6b5a3a;border-radius:8px;background:url(&quot;${pic}&quot;) 0 0 / 100% 100%"></div></div>` : ''}</div>`;
    t.forEach((v, i) => { const el = document.createElement('div'); el.style.cssText = v ? g3css(s, s, '#fff', Math.round(s / 2.2)) + ';position:relative;' + look(v) : `width:${s}px;height:${s}px`;
      el.innerHTML = !v || m === 'col' ? '' : m === 'pic' ? (sp.num ? `<span style="position:absolute;left:4px;top:0;font-size:18px;background:rgba(255,255,255,.8);border-radius:8px;padding:0 4px">${v}</span>` : '') : v;
      if (v) el.onclick = () => move(i); box.querySelector('#sg').appendChild(el); });
  }
  function move(i) {
    if (!nb(z).includes(i)) return; t[z] = t[i]; t[i] = 0; z = i; mv++; SND.pop(); render();
    if (!solved()) return;
    if (m === 'pic' && loc) { const tx = loc.n + ':' + shortBlurb(loc); toast('🗺️ ' + tx, 5200); say('拼好了!這是' + tx, 'guide'); later(win, 4200); }      // E-2:明信片拼完,旁白介紹這個景點
    else later(win, 400);
  }
  render();
  return { t, solved, hint() { say('先把最上面一排排好,再排下一排,最後兩排一起處理'); toast(m === 'col' ? '先把最上面一排換成同一種顏色' : '先排好最上面一排'); } };
}, Ls);

/* ---------- 3. 算出目標數:用 + − × ÷ 把所有數字算成目標數 ---------- */
const CALC_OP = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => b && a % b === 0 ? a / b : NaN };
const calcOk = v => Number.isInteger(v) && v >= 0;
GAMES.calc = (play, done, loc, Ls) => g3(play, done, '用加、減、乘、除,把所有的數字算成目標數!每個數字都要用到一次', (box, sp, win, later) => {
  const n = sp.n || 3, ops = [...(sp.ops || '+−×')], mx = sp.mx || 9, tmin = sp.tmin || 2;
  let nums, target;
  for (;;) {      // 隨機湊一個一定有解的題目(必須用到這一關的新運算)
    nums = Array.from({ length: n }, () => rnd(1, mx)); let x = nums.slice(), ok = true; const usedOp = new Set();
    while (x.length > 1 && ok) { const i = rnd(0, x.length - 1); let j = rnd(0, x.length - 1); if (i === j) continue; const o = rand(ops), v = CALC_OP[o](x[i], x[j]); if (!calcOk(v)) { ok = false; break; } usedOp.add(o); x = x.filter((_, k) => k !== i && k !== j).concat(v); }
    if (ok && x[0] >= tmin && x[0] <= 99 && !nums.includes(x[0]) && (!sp.must || usedOp.has(sp.must))) { target = x[0]; break; }
  }
  const solves = (x, tgt) => x.length === 1 ? x[0] === tgt : x.some((_, i) => x.some((_, j) => i !== j && ops.some(o => { const v = CALC_OP[o](x[i], x[j]); return calcOk(v) && solves(x.filter((_, k) => k !== i && k !== j).concat(v), tgt); })));
  let tiles = nums.slice(), sel = -1, op = null; const hist = [];
  function render() {
    box.innerHTML = `<div style="text-align:center;font-size:40px;font-weight:700;margin:6px 0 18px">${zh('目標')} <span id="tg" style="color:#d84315;font-size:64px">${target}</span></div><div id="tl" style="display:flex;gap:18px;justify-content:center;margin-bottom:26px"></div><div id="ol" style="display:flex;gap:18px;justify-content:center;margin-bottom:26px"></div><div id="bl" style="display:flex;gap:18px;justify-content:center"></div>`;
    tiles.forEach((v, i) => { const el = document.createElement('div'); el.style.cssText = g3css(110, 110, sel === i ? '#ffe27a' : '#e8f4ff', 52); el.textContent = v; el.onclick = () => tap(i); box.querySelector('#tl').appendChild(el); });
    ops.forEach(o => { const el = document.createElement('div'); el.style.cssText = g3css(90, 90, op === o ? '#ffe27a' : '#fff0d0', 52); el.textContent = o; el.onclick = () => { if (sel < 0) { toast('先點一個數字'); return; } op = o; render(); }; box.querySelector('#ol').appendChild(el); });
    [['↶ 上一步', () => { if (hist.length) { tiles = hist.pop(); sel = -1; op = null; render(); } }], ['↺ 重來', () => { if (hist.length) restartAsk(() => { tiles = nums.slice(); hist.length = 0; sel = -1; op = null; render(); }); }]].forEach(([l, f]) => { const el = document.createElement('div'); el.style.cssText = g3css(170, 64, '#fff', 26); el.innerHTML = zh(l); el.onclick = f; box.querySelector('#bl').appendChild(el); });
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
  return { nums, target, ops, hint() {
    for (let i = 0; i < tiles.length; i++) for (let j = 0; j < tiles.length; j++) if (i !== j) for (const o of ops) { const v = CALC_OP[o](tiles[i], tiles[j]); if (calcOk(v) && solves(tiles.filter((_, k) => k !== i && k !== j).concat(v), target)) { toast(`試試看:${tiles[i]} ${o} ${tiles[j]}`, 3000); say(`試試看,${tiles[i]}${{ '+': '加', '−': '減', '×': '乘', '÷': '除以' }[o]}${tiles[j]}`); return; } }
    toast('這一步之後算不出來了,按「↶ 上一步」或「↺ 重來」');
  } };
}, Ls);

/* ---------- 4. 跟著唱:記住燈光和聲音的順序;接龍、倒著按、只有聲音、只有燈、六個鍵 ---------- */
GAMES.simon = (play, done, loc, Ls) => g3(play, done, '看清楚燈光、聽清楚聲音,再照著按一遍!', (box, sp, win, later) => {
  const len = sp.len || 4, P = sp.p || 4, gap = sp.gap || 650;
  const F = P > 4 ? [262, 294, 330, 392, 440, 523] : [262, 330, 392, 523], C = P > 4 ? ['#ef5350', '#ff9800', '#ffd54f', '#66bb6a', '#42a5f5', '#ab47bc'] : ['#ef5350', '#ffd54f', '#66bb6a', '#42a5f5'];
  const seq = Array.from({ length: len }, () => rnd(0, P - 1)); let at = 0, busy = true, cnt = sp.ch ? 1 : len;   // 接龍:從 1 個開始,每次多 1 個
  const cw = P > 4 ? 240 : 260, chh = P > 4 ? 150 : 170;
  box.innerHTML = `<div id="st" style="text-align:center;font-size:30px;margin:6px 0 14px;height:40px"></div><div style="display:grid;grid-template-columns:repeat(${P > 4 ? 3 : 2},${cw}px);gap:20px;justify-content:center"></div>`;
  const st = box.querySelector('#st'), pads = C.map((c, i) => { const el = document.createElement('div'); el.style.cssText = g3css(cw, chh, c, 40) + ';opacity:.55;transition:opacity .1s'; el.onpointerdown = () => press(i); box.lastChild.appendChild(el); return el; });
  const flash = (i, lit = true, snd = true) => { if (lit) { pads[i].style.opacity = 1; later(() => { pads[i].style.opacity = .55; }, 280); } if (snd) tone(F[i], .42, 'triangle', 0, .25); };      // 題目音符:和說明語音差不多大聲
  const want = () => { const s = seq.slice(0, cnt); return sp.rev ? s.reverse() : s; };
  const turn = () => zh(sp.rev ? '換你了!倒著按' : '換你了!') + ' (' + at + '/' + cnt + ')';
  function play1(show) {      // show:提示時一定亮燈也有聲音
    busy = true; at = 0; st.innerHTML = zh(sp.m === 'snd' && !show ? '仔細聽…' : '看仔細…');
    seq.slice(0, cnt).forEach((p, k) => later(() => flash(p, show || sp.m !== 'snd', show || sp.m !== 'lit'), 700 + k * gap));
    later(() => { busy = false; st.innerHTML = turn(); }, 700 + cnt * gap);
  }
  function press(i) {
    if (busy) return; flash(i);
    if (i !== want()[at]) { busy = true; SND.soft(); st.innerHTML = zh('不對喔,再看一次'); later(() => play1(), 1200); return; }
    at++; st.innerHTML = turn();
    if (at === cnt) { busy = true; if (cnt < len) { cnt++; st.innerHTML = zh('答對了!再多一個'); later(() => play1(), 900); } else later(win, 500); }
  }
  play1();
  return { pads, want, get busy() { return busy; }, get cnt() { return cnt; }, hint() { if (!busy) { toast(sp.m === 'snd' ? '這次亮燈給你看' : '再播一次給你看'); play1(true); } } };
}, Ls);

/* ---------- 5. 關燈:十字燈、叉叉燈、石頭、繞一圈、三段燈 ---------- */
GAMES.lights = (play, done, loc, Ls) => g3(play, done, '按一格,它和旁邊的燈會一起換亮暗。想辦法把所有的燈都關掉!', (box, sp, win, later) => {
  const n = sp.n || 3, N2 = n * n, st = sp.st || 2, on = Array(N2).fill(0), need = Array(N2).fill(0), rock = new Set(); let mv = 0, hl = -1;
  const D = sp.x ? [[0, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]] : [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
  const press = i => {      // 按一下:旁邊的燈都往下一段(亮暗)走;need = 還要再按幾下才能回到原樣
    const x = i % n, y = Math.floor(i / n); need[i] = (need[i] + st - 1) % st;
    D.forEach(([dx, dy]) => { let X = x + dx, Y = y + dy; if (sp.w) { X = (X + n) % n; Y = (Y + n) % n; } const j = Y * n + X; if (X >= 0 && X < n && Y >= 0 && Y < n && !rock.has(j)) on[j] = (on[j] + 1) % st; });
  };
  do { on.fill(0); need.fill(0); rock.clear(); while (rock.size < (sp.rk || 0)) rock.add(rnd(0, N2 - 1)); shuffle([...Array(N2).keys()].filter(i => !rock.has(i))).slice(0, sp.k || n).forEach(press); } while (!on.some(Boolean));
  const s = Math.min(100, Math.floor(420 / n) - 8), LOOK = st === 3 ? [['#78849a', ''], ['#fff3b0', '🔅'], ['#ffd54f', '💡']] : [['#78849a', ''], ['#ffd54f', '💡']];
  function render() {
    box.innerHTML = `<div style="text-align:center;font-size:22px;margin:4px 0">${zh('步數')} ${mv}</div><div style="display:grid;grid-template-columns:repeat(${n},${s}px);gap:8px;justify-content:center;${sp.w ? 'outline:6px dashed #42a5f5;outline-offset:8px;width:max-content;margin:14px auto 0' : ''}"></div>`;
    on.forEach((v, i) => { const el = document.createElement('div'), rk = rock.has(i);
      el.style.cssText = g3css(s, s, rk ? '#5d5d5d' : LOOK[v][0], 40) + (i === hl ? ';box-shadow:0 0 0 6px #43a047' : '') + (rk ? ';cursor:default' : ''); el.textContent = rk ? '🪨' : LOOK[v][1];
      if (!rk) el.onclick = () => { press(i); mv++; hl = -1; SND.pop(); render(); if (!on.some(Boolean)) later(win, 400); };
      box.lastChild.appendChild(el); });
  }
  render();
  return { need, rock, hint() { const i = need.findIndex(Boolean); if (i < 0) return; hl = i; render(); toast('按綠框的那一格'); } };
}, Ls);
