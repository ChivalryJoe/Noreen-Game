'use strict';
/* ===== 停車場大逃脫(E-9):鰻一家出遊回程,停車場塞住了,要把車一台一台挪開,讓鰻家的車開出去 =====
   車只能沿著車頭的方向前進或後退(橫的車左右、直的車上下),一次滑幾格都算 1 步。每一步,「時間」也走一步:斑馬線的行人、平交道的火車、
   出口的紅綠燈、漁港的潮水,都是跟著步數變化的。每一關由程式用 BFS 算出最少步數,確保有解。
   shortcut: 狀態 = 每台車的位置 + 時間(步數除以週期的餘數),6×6、最多 12 台車、BFS 在瀏覽器裡也算得完;更大的停車場再改 A*。 */
const PK = {};
// 種類:[表情, 名稱, 長度, 顏色]
PK.KIND = {
  eel: ['🚗', '鰻家的車', 2, '#ff8a3d'], car: ['🚙', '轎車', 2, '#4fa3e0'], taxi: ['🚕', '計程車', 2, '#ffd23f'], moto: ['🛵', '機車', 1, '#7ac36a'],
  bus: ['🚌', '公車', 3, '#e05a5a'], tour: ['🚍', '遊覽車', 3, '#a06cd5'], kei: ['🚐', '黃牌小車', 2, '#ffe27a'], amb: ['🚑', '救護車', 2, '#ffffff'], fire: ['🚒', '消防車', 3, '#e53935'],
  raft: ['🛶', '竹筏', 2, '#c9a066'], fraft: ['🛟', '膠筏', 2, '#f28c6f'], boat: ['⛵', '漁船', 3, '#5fa8d3'], coast: ['🚤', '海巡艇', 3, '#ffffff']
};
PK.GATE = { zebra: ['🚶', '斑馬線(行人通過時,車子不能走)'], rail: ['🚂', '平交道(火車來時,車子不能走)'], tide: ['🌊', '淺灘(退潮時,船不能走)'] };
PK.cells = (L, v, pos) => { const x = pos % L.W, y = Math.floor(pos / L.W), n = PK.KIND[v.k][2], out = []; for (let i = 0; i < n; i++) out.push(v.o === 'h' ? [x + i, y] : [x, y + i]); return out; };
PK.period = L => { const g = (a, b) => b ? g(b, a % b) : a; let p = 1; [...(L.gates || []).map(x => x.pat.length), L.exitGate ? L.exitGate.pat.length : 1].forEach(n => { p = p * n / g(p, n); }); return p; };
PK.init = L => ({ pos: L.v.map(v => v.y * L.W + v.x), t: 0 });
PK.open = (g, t) => !!g.pat[t % g.pat.length];
PK.gateAt = (L, x, y) => (L.gates || []).find(g => g.cells.some(c => c[0] === x && c[1] === y));
// 這一步有哪些走法:[{ i 車編號, to 新位置(-1 = 開出去), n 滑幾格, dir }]
PK.moves = (L, st) => {
  const W = L.W, H = L.H, occ = new Map(), out = [], prio = L.v.some((v, i) => v.pr && st.pos[i] >= 0);
  L.v.forEach((v, i) => { if (st.pos[i] >= 0) PK.cells(L, v, st.pos[i]).forEach(([x, y]) => occ.set(x + ',' + y, i)); });
  const gateOk = (cells) => cells.every(([x, y]) => { const g = PK.gateAt(L, x, y); return !g || PK.open(g, st.t); });
  L.v.forEach((v, i) => {
    const p = st.pos[i]; if (p < 0) return;
    const own = PK.cells(L, v, p), n = own.length, [x0, y0] = own[0], dx = v.o === 'h' ? 1 : 0, dy = v.o === 'v' ? 1 : 0;
    for (const dir of [1, -1]) {
      if (v.ow && dir !== v.ow) continue;
      const swept = [];
      for (let k = 1; k <= Math.max(W, H) + 3; k++) {
        const head = dir > 0 ? [x0 + dx * (n - 1 + k), y0 + dy * (n - 1 + k)] : [x0 - dx * k, y0 - dy * k];
        const inside = head[0] >= 0 && head[1] >= 0 && head[0] < W && head[1] < H;
        if (!inside) {      // 出口:鰻家的車(往右)、優先的車(依 ex)
          const side = v.ex || (v.k === 'eel' ? 'r' : ''); const want = dir > 0 ? (v.o === 'h' ? 'r' : 'b') : (v.o === 'h' ? 'l' : 't');
          if (side && side === want && gateOk(swept) && (v.k !== 'eel' || (!prio && (!L.exitGate || PK.open(L.exitGate, st.t))))) out.push({ i, to: -1, n: k, dir, exit: 1 });
          break;
        }
        if (occ.has(head[0] + ',' + head[1]) && occ.get(head[0] + ',' + head[1]) !== i) break;
        swept.push(head);
        if (!gateOk(swept)) break;
        const nx = dir > 0 ? x0 + dx * k : x0 - dx * k, ny = dir > 0 ? y0 + dy * k : y0 - dy * k, nowOwn = [];
        for (let q = 0; q < n; q++) nowOwn.push([nx + dx * q, ny + dy * q]);
        if (nowOwn.some(([x, y]) => { const g = PK.gateAt(L, x, y); return g && !g.stop; })) continue;      // 不能停在斑馬線、平交道上
        out.push({ i, to: ny * W + nx, n: k, dir });
      }
    }
  });
  return out;
};
PK.apply = (L, st, m) => { const pos = st.pos.slice(); pos[m.i] = m.to; return { pos, t: st.t + 1 }; };
PK.done = (L, st) => L.v.every((v, i) => (v.k !== 'eel' && !v.pr) || st.pos[i] < 0);
PK.key = (L, st, P) => st.pos.join(',') + '|' + (st.t % P);
// 最少步數(BFS)。回傳 [moves];null = 真的走不通,undefined = 超過 limit 沒算完。from 可以是中途的狀態
PK.solve = (L, from, limit) => {
  const P = L.P || PK.period(L), s0 = from || PK.init(L); if (PK.done(L, s0)) return [];
  const prev = new Map([[PK.key(L, s0, P), null]]); let q = [s0], depth = 0, count = 0; const cap = limit || 400000;
  while (q.length && depth < 60) {
    const nx = []; depth++;
    for (const s of q) for (const m of PK.moves(L, s)) {
      const s2 = PK.apply(L, s, m), k = PK.key(L, s2, P); if (prev.has(k)) continue; prev.set(k, { s, m });
      if (PK.done(L, s2)) { const path = []; let kk = k; while (prev.get(kk)) { const e = prev.get(kk); path.push(e.m); kk = PK.key(L, e.s, P); } return path.reverse(); }
      nx.push(s2); if (++count > cap) return undefined;
    }
    q = nx;
  }
  return null;
};

// ---- 為什麼不能走(教學用的說明)----
PK.CH = [
  { n: '轎車與計程車', e: '🚕', know: '計程車載客人去想去的地方,車頂有亮亮的燈。停車場裡的車子只能沿著車頭的方向往前或往後開,想一想誰擋住了誰。' },
  { n: '機車和大車', e: '🚌', know: '機車很小,只佔一格。公車和遊覽車很長,要佔三格。大車轉彎的時候,後輪會比前輪更靠內側,這叫「內輪差」,所以走在大車旁邊很危險。' },
  { n: '斑馬線', e: '🚶', know: '行人走在斑馬線上的時候,車子一定要停下來,禮讓行人先走。每走一步,行人也會走一步,看看什麼時候路是空的。' },
  { n: '救護車來了', e: '🚑', know: '救護車和消防車鳴笛的時候,其他的車子都要把路讓出來,因為他們是去救人的。要等救護車先走,鰻家的車才可以走。' },
  { n: '單行道', e: '➡️', know: '單行道的路,車子只能朝一個方向開。看到有箭頭的車,它只能照著箭頭的方向走,不能倒退。' },
  { n: '出口紅綠燈', e: '🚦', know: '出口有紅綠燈,是為了讓大家輪流通過。紅燈要停下來等,綠燈才可以走。每走一步,燈號也會換一次。' },
  { n: '台灣和日本', e: '🇯🇵', know: '台灣的車子靠右邊行駛,日本的車子靠左邊行駛。所以出口外面的車流不一樣,同一個停車場,在兩個國家的走法也不一樣。' },
  { n: '日本的平交道', e: '🚂', know: '日本有黃色車牌的小車,叫輕型車,車子小,很適合窄窄的街道。遇到平交道,一定要先停下來、看一看、聽一聽,確定沒有火車才可以過。' },
  { n: '漁港大逃脫', e: '⚓', know: '漁港裡有竹筏、膠筏和漁船。海巡艇負責巡邏和救人,所以要先讓它走。退潮的時候,淺灘的水很淺,船會擱淺,不能開過去。' }
];
PK.WHY = {
  zebra: '要禮讓行人!行人正在過馬路,車子不能開過去,也不能停在斑馬線上。',
  rail: '平交道的火車來了!要停下來、看一看、聽一聽,等火車過去才能過。',
  zebraStop: '斑馬線要留給行人走,車子不能停在斑馬線上。',
  railStop: '平交道上不能停車,要一次開過去。',
  tide: '現在退潮了,淺灘的水太淺,船會擱淺,不能開過去。',
  prio: '鳴笛的救援車(救護車、消防車、海巡艇)要先走!先讓它們出去。',
  light: '出口是紅燈,要停下來等綠燈。'
};
PK.SIDE = { TW: ['🇹🇼', '台灣靠右行駛'], JP: ['🇯🇵', '日本靠左行駛'] };
// 這一步移動經過、停下來的格子(算「為什麼不能走」用)
PK.swept = (L, st, m) => {
  const v = L.v[m.i], own = PK.cells(L, v, st.pos[m.i]), n = own.length, [x0, y0] = own[0], dx = v.o === 'h' ? 1 : 0, dy = v.o === 'v' ? 1 : 0, out = [];
  for (let k = 1; k <= m.n; k++) out.push(m.dir > 0 ? [x0 + dx * (n - 1 + k), y0 + dy * (n - 1 + k)] : [x0 - dx * k, y0 - dy * k]);
  return out;
};
// 沒有被時間限制擋住、本來可以走的路,現在被擋住了 → { m, why }
PK.blockedMoves = (L, st, i) => {
  const free = Object.assign({}, L, { gates: [], exitGate: null, v: L.v.map(v => Object.assign({}, v, { pr: 0 })) }), ok = PK.moves(L, st).filter(m => m.i === i), out = [];
  PK.moves(free, st).filter(m => m.i === i).forEach(m => {
    if (ok.some(o => o.to === m.to && o.dir === m.dir)) return;
    let why = '';
    const sw = PK.swept(L, st, m).filter(([x, y]) => x >= 0 && y >= 0 && x < L.W && y < L.H); for (const [x, y] of sw) { const g = PK.gateAt(L, x, y); if (g && !PK.open(g, st.t)) { why = g.k; break; } }
    if (!why && m.exit && L.v[i].k === 'eel') why = L.v.some((v, j) => v.pr && st.pos[j] >= 0) ? 'prio' : (L.exitGate && !PK.open(L.exitGate, st.t) ? 'light' : '');
    if (!why && m.to >= 0) { const g = PK.cells(L, L.v[i], m.to).map(([x, y]) => PK.gateAt(L, x, y)).find(q => q && !q.stop); if (g) why = g.k + 'Stop'; }      // 沒有行人、火車,但是停在上面也不行
    if (why) out.push({ m, why });
  });
  return out;
};
STAR_RULES.parking = ['過關', '步數不超過最少步數的 1.5 倍', '用最少步數,而且沒有違規(沒有點到 🚫)'];

GAMES.parking = (play, done, loc, Ls) => {
  const RS = loadResume(); let si = RS ? Math.min(RS.si || 0, Ls.length - 1) : 0, stopped = false, steps = RS ? RS.steps || 0 : 0, minSum = RS ? RS.minSum || 0 : 0, viol = RS ? RS.viol || 0 : 0, busy = false, fin = false;
  let L, CH, st, hist = [], sel = -1, cs, ox, oy, vEls = [], markers = [], steps0 = 0, viol0 = 0, gEls = [];
  const SW = solverWorker('PK', PK, ['LV']); let asking = false;      // asking:提示還在算,車子先不能動;上一步、重來、離開會立刻取消
  const cancelAsk = () => { SW.cancel(); if (asking) PERF.hint--; asking = false; };
  if (!document.getElementById('pkcss')) document.head.insertAdjacentHTML('beforeend', `<style id="pkcss">
    .pkv{position:absolute;box-sizing:border-box;border:3px solid rgba(0,0,0,.35);border-radius:14px;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:left .3s ease,top .3s ease,opacity .5s;z-index:5;user-select:none;touch-action:manipulation;overflow:hidden}
    .pkv.sel{outline:5px solid #ffb300;z-index:6}.pkv.hint{animation:pkh .7s ease-in-out 4}@keyframes pkh{50%{transform:scale(1.08)}}
    .pkm{position:absolute;width:44px;height:44px;border-radius:50%;background:rgba(255,179,0,.92);border:3px solid #fff;display:flex;align-items:center;justify-content:center;font-size:22px;z-index:8;cursor:pointer;animation:pkp 1s ease-in-out infinite}
    .pkm.no{background:rgba(229,57,53,.85)}.pkm.hint{background:#43a047}@keyframes pkp{50%{transform:scale(1.15)}}
    .pkg{position:absolute;box-sizing:border-box;z-index:3;display:flex;align-items:center;justify-content:center}</style>`);
  function stage() {
    cancelAsk(); L = Ls[si] || PK.LV[0]; CH = PK.CH[L.ch]; st = PK.init(L); hist = []; sel = -1; busy = false; fin = false; steps0 = steps; viol0 = viol; L.P = L.P || PK.period(L);
    cs = Math.min(74, Math.floor(450 / L.H), Math.floor(540 / L.W)); ox = 56; oy = 132;
    play.innerHTML = `<div class="say" style="left:62px;top:0;width:900px;text-align:center;font-size:24px;box-sizing:border-box;padding:0 20px">${Ls.length > 1 ? zh('第' + (si + 1) + '輪') + ' ' : ''}${CH.e} ${zh(CH.n + ':' + L.t)}</div><div id="pkh" class="say" style="left:62px;top:60px;width:900px;text-align:center;font-size:24px;box-sizing:border-box;padding:0 20px"></div>
      <div id="pkside" class="say" style="left:640px;top:150px;width:360px;font-size:22px;box-sizing:border-box;padding:12px 18px;line-height:1.7"></div><div id="pkbd"></div><div id="pkbar"></div>`;
    const bd = document.getElementById('pkbd');
    bd.innerHTML = `<div style="position:absolute;left:${ox - 10}px;top:${oy - 10}px;width:${L.W * cs + 20}px;height:${L.H * cs + 20}px;background:#6d6f78;border-radius:22px;border:5px solid #44464e"></div>`;
    for (let y = 0; y < L.H; y++) for (let x = 0; x < L.W; x++) bd.insertAdjacentHTML('beforeend', `<div style="position:absolute;left:${ox + x * cs}px;top:${oy + y * cs}px;width:${cs}px;height:${cs}px;box-sizing:border-box;border:1px dashed rgba(255,255,255,.3);background:#8e909a"></div>`);
    // 出口:鰻家的車(右邊)、優先的車(依 ex)
    const tv = L.v.find(v => v.k === 'eel'); bd.insertAdjacentHTML('beforeend', `<div style="position:absolute;left:${ox + L.W * cs + 4}px;top:${oy + tv.y * cs}px;width:${Math.max(cs, 96)}px;height:${cs}px;box-sizing:border-box;border:4px dashed #4caf50;border-radius:16px;background:rgba(111,207,122,.38);display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1;font-size:34px;z-index:2">${L.exitGate ? '🚦' : '🏠'}<span style="font-size:18px;white-space:nowrap;color:#2e7d32;font-weight:700">${zh('出口')}</span></div>`);   // 出口區:鰻家的車要開進去的地方,要看得出是一個「區域」
    L.v.forEach(v => { if (!v.pr) return; const x = ox + v.x * cs, y = oy + v.y * cs; const [px, py] = v.ex === 't' ? [x, oy - 44] : v.ex === 'b' ? [x, oy + L.H * cs + 6] : v.ex === 'l' ? [ox - 50, y] : [ox + L.W * cs + 8, y]; bd.insertAdjacentHTML('beforeend', `<div style="position:absolute;left:${px}px;top:${py}px;font-size:30px;z-index:2">🚨${v.ex === 't' ? '⬆️' : v.ex === 'b' ? '⬇️' : v.ex === 'l' ? '⬅️' : '➡️'}</div>`); });
    gEls = (L.gates || []).map(g => g.cells.map(([x, y]) => { const e = document.createElement('div'); e.className = 'pkg'; e.style.cssText = `left:${ox + x * cs}px;top:${oy + y * cs}px;width:${cs}px;height:${cs}px;font-size:${cs * .5}px`; bd.appendChild(e); return e; }));
    const carArt = (k, o, w, h, col) => {
      if (/^(raft|fraft|boat|coast)$/.test(k)) return `<span>${PK.KIND[k][0]}</span>`;
      const bw = w - 6, bh = h - 6, hz = o === 'h', r = Math.min(16, Math.min(bw, bh) * .3);
      const roof = hz ? `<rect x="${bw * .26}" y="${bh * .16}" width="${bw * .42}" height="${bh * .68}" rx="${r * .6}" fill="rgba(255,255,255,.45)" stroke="#4a3826" stroke-width="2.5"/>` : `<rect x="${bw * .16}" y="${bh * .26}" width="${bw * .68}" height="${bh * .42}" rx="${r * .6}" fill="rgba(255,255,255,.45)" stroke="#4a3826" stroke-width="2.5"/>`;
      const glass = hz ? `<rect x="${bw * .58}" y="${bh * .2}" width="${bw * .14}" height="${bh * .6}" rx="4" fill="#d9f2ff" stroke="#4a3826" stroke-width="2"/>` : `<rect x="${bw * .2}" y="${bh * .58}" width="${bw * .6}" height="${bh * .14}" rx="4" fill="#d9f2ff" stroke="#4a3826" stroke-width="2"/>`;
      const badge = k === 'taxi' ? (hz ? `<rect x="${bw * .42}" y="${bh * .36}" width="10" height="${bh * .28}" rx="3" fill="#fff" stroke="#4a3826" stroke-width="2"/>` : `<rect x="${bw * .36}" y="${bh * .42}" width="${bw * .28}" height="10" rx="3" fill="#fff" stroke="#4a3826" stroke-width="2"/>`) : k === 'amb' ? `<text x="${bw * .45}" y="${bh * .55}" text-anchor="middle" font-size="${Math.min(bw, bh) * .35}" fill="#e53935" font-weight="900">✚</text>` : k === 'fire' ? `<text x="${bw * .45}" y="${bh * .55}" text-anchor="middle" font-size="${Math.min(bw, bh) * .35}">🚨</text>` : '';
      return `<svg width="${bw}" height="${bh}" viewBox="0 0 ${bw} ${bh}" style="display:block"><rect x="2" y="2" width="${bw - 4}" height="${bh - 4}" rx="${r}" fill="${col}" stroke="#4a3826" stroke-width="3"/>${roof}${glass}${badge}</svg>`;
    };
    vEls = L.v.map((v, i) => {
      const e = document.createElement('div'), K = PK.KIND[v.k], n = K[2], w = v.o === 'h' ? n * cs : cs, h = v.o === 'v' ? n * cs : cs;
      e.className = 'pkv'; e.style.cssText = `width:${w - 6}px;height:${h - 6}px;background:${/^(raft|fraft|boat|coast)$/.test(v.k) ? K[3] : 'transparent'};border:${/^(raft|fraft|boat|coast)$/.test(v.k) ? '3px solid rgba(60,40,20,.45)' : 'none'};font-size:${cs * .62}px;margin:3px`;
      e.innerHTML = carArt(v.k, v.o, w, h, K[3]) + (v.k === 'eel' ? `<div style="position:absolute;height:${cs * .75}px;${v.o === 'h' ? 'right' : 'bottom'}:2px">${eelSVG(S.active, S.eels[S.active].outfit, cs * .75 / 1.8)}</div>` : '') +
        (v.ow ? `<span style="position:absolute;left:3px;top:0;font-size:${cs * .3}px">${v.o === 'h' ? (v.ow > 0 ? '➡️' : '⬅️') : (v.ow > 0 ? '⬇️' : '⬆️')}</span>` : '') + (v.pr ? `<span style="position:absolute;right:3px;top:0;font-size:${cs * .3}px">🚨</span>` : '');
      e.onclick = () => pickVehicle(i); bd.appendChild(e); return e;
    });
    const bar = document.getElementById('pkbar');
    put(bar, btn('↶ 上一步', 62, 620, undo, '')); put(bar, btn('↺ 重來', 330, 620, restart, ''));
    say(CH.n + '。' + L.t + '。' + L.h + (L.n === 1 ? CH.know : ''));
    render(true);
  }
  function render(snap) {
    L.v.forEach((v, i) => { const e = vEls[i], p = st.pos[i]; if (p < 0) { e.style.opacity = 0; e.style.pointerEvents = 'none'; return; } e.style.opacity = 1; e.style.pointerEvents = ''; const x = p % L.W, y = Math.floor(p / L.W); if (snap) e.style.transition = 'none'; e.style.left = ox + x * cs + 'px'; e.style.top = oy + y * cs + 'px'; e.classList.toggle('sel', i === sel); e.classList.remove('hint'); if (snap) { void e.offsetWidth; e.style.transition = ''; } });
    (L.gates || []).forEach((g, gi) => { const op = PK.open(g, st.t), bg = g.k === 'zebra' ? 'repeating-linear-gradient(0deg,#fff 0 8px,transparent 8px 16px)' : g.k === 'rail' ? 'repeating-linear-gradient(45deg,#ffd600 0 8px,#222 8px 16px)' : 'linear-gradient(#7ec8ee,#4fa8d8)';
      gEls[gi].forEach(e => { e.style.background = g.k === 'tide' ? (op ? '#4fa8d8' : '#e5d29a') : bg; e.style.opacity = op ? .5 : .95; e.textContent = op ? '' : PK.GATE[g.k][0]; if (g.k === 'tide' && op) e.textContent = '🌊'; }); });
    markers.forEach(m => m.remove()); markers = []; if (sel >= 0 && !busy && !fin) showMarkers();
    const side = L.side ? `<div>${PK.SIDE[L.side][0]} ${zh(PK.SIDE[L.side][1])}</div>` : '';
    const dots = (g, t) => [0, 1, 2, 3].map(k => PK.open(g, t + k) ? '🟢' : '🔴').join('');
    document.getElementById('pkside').innerHTML = side + (L.gates || []).map(g => `<div>${PK.GATE[g.k][0]} ${zh(PK.GATE[g.k][1].split('(')[0])}:${PK.open(g, st.t) ? '🟢 ' + zh('現在可以走') : '🔴 ' + zh('現在不能走')}<br><span style="font-size:18px">${zh('接下來')} ${dots(g, st.t)}</span></div>`).join('') +
      (L.exitGate ? `<div>🚦 ${zh('出口紅綠燈')}:${PK.open(L.exitGate, st.t) ? '🟢 ' + zh('綠燈') : '🔴 ' + zh('紅燈')}<br><span style="font-size:18px">${zh('接下來')} ${dots(L.exitGate, st.t)}</span></div>` : '') +
      (L.v.some(v => v.pr) ? `<div>🚨 ${zh('要先讓鳴笛的車走')}</div>` : '') + `<div style="font-size:18px">${zh('點一台車,再點亮亮的圓圈')}</div>`;
    document.getElementById('pkh').innerHTML = `🚗 ${zh('第 ' + (steps - steps0) + ' 步')}  ·  ${zh('最少 ' + L.min + ' 步')}`;
  }
  function pickVehicle(i) { if (busy || fin || asking) return; sel = sel === i ? -1 : i; SND.pop(); render(); }
  function showMarkers() {
    const bd = document.getElementById('pkbd'), mv = PK.moves(L, st).filter(m => m.i === sel), bl = PK.blockedMoves(L, st, sel), v = L.v[sel], n = PK.KIND[v.k][2], p = st.pos[sel], x0 = p % L.W, y0 = Math.floor(p / L.W);
    const spot = m => { // 圓圈放在車頭會到的那一格(開出去的放在棋盤外)
      const dx = v.o === 'h' ? 1 : 0, dy = v.o === 'v' ? 1 : 0, k = m.n; const hx = m.dir > 0 ? x0 + dx * (n - 1 + k) : x0 - dx * k, hy = m.dir > 0 ? y0 + dy * (n - 1 + k) : y0 - dy * k;
      const lx = m.exit ? hx : (m.dir > 0 ? hx : hx), ly = m.exit ? hy : hy; return [ox + lx * cs + (cs - 44) / 2, oy + ly * cs + (cs - 44) / 2]; };
    const mk = (m, no, why) => { const e = document.createElement('div'); e.className = 'pkm' + (no ? ' no' : ''); const [x, y] = spot(m); e.style.left = x + 'px'; e.style.top = y + 'px'; e.textContent = no ? '🚫' : m.exit ? '🏁' : (v.o === 'h' ? (m.dir > 0 ? '▶' : '◀') : (m.dir > 0 ? '▼' : '▲')); e.onclick = ev => { ev.stopPropagation(); no ? violate(why) : go(m); }; bd.appendChild(e); markers.push(e); };
    mv.forEach(m => mk(m, 0)); bl.forEach(b => mk(b.m, 1, b.why));
  }
  function violate(why) { viol++; perfMiss(); SND.soft(); const t = PK.WHY[why] || '現在不能走。'; toast(t, 4200); say(t); }
  function go(m) {
    if (busy || fin || asking) return; busy = true; hist.push({ st, steps }); st = PK.apply(L, st, m); steps++; sel = -1; SND.pop(); render();
    vTimeout(() => {
      if (stopped) return; busy = false; render();
      if (PK.done(L, st)) { win(); return; }
      const at = st;      // 不擋操作:回覆時盤面還是這一個,才說走不通
      SW.ask(L, at, 80000).then(p => { if (p !== null || stopped || fin || st !== at) return; const t = '這樣走不通了,按「上一步」或「重來」,換個方法試試'; toast(t, 3600); say(t); });
    }, 380);
  }
  function undo() { if (busy || fin) return; cancelAsk(); const h = hist.pop(); if (!h) { toast('還沒有走任何一步'); return; } st = h.st; steps = h.steps; sel = -1; SND.pop(); render(); }
  function restart() { if (busy || fin) return; cancelAsk(); steps = steps0; viol = viol0; hist = []; st = PK.init(L); sel = -1; SND.pop(); render(true); }
  function showHint(p) {
    if (p === undefined) { PERF.hint--; const t = '這裡的走法太多,我也還沒想出來。按「上一步」再試試看'; toast(t, 3200); say(t); return; }
    if (!p) { const t = '這樣走不通了,按「上一步」或「重來」試試'; toast(t, 3200); say(t); return; }
    const m = p[0], v = L.v[m.i], K = PK.KIND[v.k]; sel = m.i; render(); vEls[m.i].classList.add('hint');
    const t = m.exit ? '讓' + K[1] + '開出去!' : '把' + K[1] + (v.o === 'h' ? (m.dir > 0 ? '往右' : '往左') : (m.dir > 0 ? '往下' : '往上')) + '開 ' + m.n + ' 格'; toast(t, 3600); say(t);
  }
  function win() {
    fin = true; SND.ok(); const used = steps - steps0; minSum += L.min; render();
    const msg = '鰻家的車平安開出去了!' + (used === L.min ? '剛好是最少步數!' : '最少只要 ' + L.min + ' 步。'); toast(msg, 4800); say(msg.replace('最少只要 ' + L.min + ' 步。', '還可以再少幾步喔。'));
    const last = si + 1 >= Ls.length;
    whenVoiceDone(() => vTimeout(() => {
      if (stopped) return;
      if (!last) { si++; saveResume({ si, steps, minSum, viol }); toast('太棒了!下一輪'); vTimeout(() => !stopped && stage(), 900); return; }
      done({ sc: Math.min(1, minSum / Math.max(1, steps)), ok: [steps <= Math.floor(minSum * 1.5 + 1e-6), steps === minSum && viol === 0], rules: STAR_RULES.parking });
    }, 700));
  }
  stage();
  window.__pk = { get L() { return L; }, get st() { return st; }, get steps() { return steps - steps0; }, get fin() { return fin; }, get viol() { return viol; }, pick: pickVehicle, go, undo, solve: () => PK.solve(L, st, 80000), get sel() { return sel; }, markers: () => markers.length };
  return {
    stop() { stopped = true; asking = false; SW.stop(); },
    hint() {
      if (fin || busy || asking) { PERF.hint--; return; }      // 沒有給提示,就不算用了提示
      asking = true; const at = st;
      SW.ask(L, at, 80000).then(p => {
        asking = false;
        if (stopped || fin || st !== at || document.querySelector('#stage .overlay')) return;      // 正在看關卡說明就不插話
        explainRun(() => showHint(p));      // 等答案的時候「說明中」可能已經解除,重新鎖住到念完
      });
    }
  };
};
