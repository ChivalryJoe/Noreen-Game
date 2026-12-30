'use strict';
/* 自己設計房間(老工廠裡面):用機關工廠的零件排謎題,自己先過關才能存。
   房間是一份純資料 { n 名字, ring, map 20×11 的字, obj [{ k, x, y, v }] },以後要變成分享碼,直接轉成文字就好。
   build() 把它變成 hole_lv.js 的房間,規則、物理、畫面全部沿用;map 的字和 hole_lv.js 一樣。
   obj 只記哪一格、第幾種樣子(v),再點一次就換下一種;朝哪邊由旁邊的牆決定 */
const GearRoom = (() => {
  const W = 20, H = 11, SOLID = '#WG', DIR = [[[0, 1], [0, -1]], [[-1, 0], [1, 0]], [[1, 0], [-1, 0]], [[0, -1], [0, 1]]];      // [旁邊的牆在哪, 從牆指出來的方向]:地上、左、右、上
  const at = (D, x, y) => x < 0 || y < 0 || x >= W || y >= H ? '#' : D.map[y][x], solid = (D, x, y) => SOLID.includes(at(D, x, y)), find = (D, x, y) => D.obj.find(o => o.x === x && o.y === y);
  const put = (D, x, y, c) => { D.map[y] = D.map[y].slice(0, x) + c + D.map[y].slice(x + 1); };
  // 這個零件可以貼在哪幾面;[] = 這一格不能放
  const sides = (D, k, x, y) => solid(D, x, y) || at(D, x, y) === '^' ? [] : k === 'btn' ? (solid(D, x, y + 1) ? [[0, -1]] : D.ring === 'down' && solid(D, x, y - 1) ? [[0, 1]] : []) : k === 'belt' ? (solid(D, x, y + 1) ? [[0, -1]] : []) : k === 'gate' || k === 'weak' ? [[0, 0]] : DIR.filter(([q], i) => solid(D, x + q[0], y + q[1]) && !(k === 'goo' && !i)).map(d => d[1]);
  const KINDS = { btn: 4, gate: 2, belt: 2, weak: 2 }, many = (D, o) => KINDS[o.k] || sides(D, o.k, o.x, o.y).length * (o.k === 'eye' ? 2 : 1), id = n => n ? 's' : 'd';
  const on = (x, y, n) => [x + .5 - n[0] * .5, y + .5 - n[1] * .5];      // 貼著牆的那一點
  // 牆改了以後,站不住的零件拿掉
  const clean = D => { D.obj = D.obj.filter(o => sides(D, o.k, o.x, o.y).length); return D; };
  function build(D) {
    const L = { t: D.n || '', ring: D.ring, map: D.map.slice(), btn: [], gate: [], beam: [], hot: [], eye: [], jet: [], belt: [], weak: [], goo: [] }, O = D.obj.slice().sort((a, b) => a.y - b.y || a.x - b.x);
    for (const o of O) {
      const { k, x, y, v } = o, S = sides(D, k, x, y); if (!S.length) continue; const n = S[(k === 'eye' ? v % S.length : v) % S.length], p = on(x, y, n);
      if (k === 'btn') { const wide = !solid(D, x + 1, y) && solid(D, x + 1, y - n[1]) && !find(D, x + 1, y) ? 1.6 : .8; L.btn.push([id(v >> 1 & 1), x + (wide > 1 ? .2 : .1), p[1], wide, n, v & 1 ? 4 : 1]); }
      else if (k === 'gate') { if (solid(D, x - 1, y) && solid(D, x + 1, y) || !solid(D, x, y - 1) && solid(D, x - 1, y) && !solid(D, x, y + 1)) { let b = x; while (!solid(D, b + 1, y)) b++; L.gate.push([id(v), x, y + .3, b - x + 1, .4, 'l']); } else { let a = y, b = y; while (!solid(D, x, a - 1)) a--; while (!solid(D, x, b + 1) && at(D, x, b + 1) !== '^') b++; L.gate.push([id(v), x + .2, a, .6, b - a + 1, 'u']); } }
      else if (k === 'beam' || k === 'hot') L[k].push([...p, n]); else if (k === 'eye') L.eye.push([id(Math.floor(v / S.length) & 1), ...p, n]); else if (k === 'jet') L.jet.push([...p, n, 2, 2]);
      else if (k === 'belt') { const q = L.belt[L.belt.length - 1], s = v ? -4 : 4; if (q && q[1] === y + 1 && q[0] + q[2] === x && q[3] === s) q[2]++; else L.belt.push([x, y + 1, 1, s]); }
      else if (k === 'weak') { const q = L.weak[L.weak.length - 1], m = v ? 1 : 6; if (q && q[1] === y && q[0] + q[2] === x && q[3] === m) q[2]++; else L.weak.push([x, y, 1, m]); }
      else if (k === 'goo') L.goo.push([n[0] ? p[0] : x, n[0] ? y : p[1], 1, n]);
    }
    for (const k of ['btn', 'gate', 'beam', 'hot', 'eye', 'jet', 'belt', 'weak', 'goo']) if (!L[k].length) delete L[k]; return L;
  }
  // 還不能玩的原因;'' = 可以玩。shown = 只是要畫出來:沒有開關的門先不畫
  function why(D) {
    const L = build(D), M = D.map.join(''); if (!M.includes('x')) return '還沒有出口。先放一個出口，讓兩隻鰻有地方去。'; const src = new Set((L.btn || []).concat(L.eye || []).map(b => b[0])); if ((L.gate || []).some(g => !src.has(g[0]))) return '有一扇門打不開。放一個同顏色的開關或接收器。'; return '';
  }
  const shown = D => { const L = build(D), src = new Set((L.btn || []).concat(L.eye || []).map(b => b[0])); if (L.gate) L.gate = L.gate.filter(g => src.has(g[0])); return L; };
  const blank = () => ({ ring: '', map: ['#'.repeat(W), ...Array(8).fill('W' + '.'.repeat(W - 2) + 'W'), '#'.repeat(W), '#'.repeat(W)].map((r, y) => y === 8 ? 'W.a.b..............W' : r), obj: [] });
  const first = () => { const D = blank(); D.map[7] = 'W..............xxx.W'; D.map[8] = 'W.a.b..........xxx.W'; D.map[9] = '#######^^^^^^#######'; return D; };      // 第一次打開:一個最簡單的房間,可以直接玩,也可以拿來改

  /* 改一格:t = 工具(map 的字,或零件的代號)。回傳有沒有改 */
  const edge = (x, y) => !x || !y || x === W - 1 || y === H - 1;
  function edit(D, t, x, y, again) {
    if (x < 0 || y < 0 || x >= W || y >= H) return false; const c = at(D, x, y), o = find(D, x, y); if (edge(x, y)) { if (t === '.') t = '#'; if (!'#WG'.includes(t)) return false; }
    if (t.length > 1) { if (o && o.k === t) { if (!again) return false; o.v = (o.v + 1) % many(D, o); return true; } if ('ab'.includes(c) || !sides(D, t, x, y).length) return false; if (t !== 'gate' && t !== 'btn' && 'xc'.includes(c)) return false; D.obj = D.obj.filter(q => q !== o); D.obj.push({ k: t, x, y, v: 0 }); return true; }
    if (t === '.' && o) { D.obj = D.obj.filter(q => q !== o); return true; } if (c === t || 'ab'.includes(c)) return false;      // 鰻只能搬家,不能蓋掉
    if (t === 'a' || t === 'b') { if (SOLID.includes(c) || c === '^') return false; D.map = D.map.map(r => r.replace(t, '.')); } if (t === 'c' && (D.map.join('').match(/c/g) || []).length >= 6) return false; put(D, x, y, t); clean(D); return true;
  }
  return { W, H, build, shown, why, edit, blank, first, sides, find, at, clean, many };
})();
if (typeof module !== 'undefined') module.exports = GearRoom;

if (typeof PAGE !== 'undefined') (() => {
  const G = GearRoom, INK = '#4a3826', ic = s => `<svg viewBox="0 0 60 60" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${s}</svg>`;
  const TOOL = [
    ['.', '清掉', '把這一格清乾淨。', ic('<path d="M14 40 L34 14 L50 26 L32 50 H22Z" fill="#ffb3c4"/><path d="M24 27 L41 39 M10 52 H52"/>')], ['#', '鐵牆', '鐵牆不能開洞。', ic('<rect x="8" y="8" width="44" height="44" rx="5" fill="#5f6b80"/>')], ['W', '白牆', '白牆才能開洞。最少要兩格寬。', ic('<rect x="8" y="8" width="44" height="44" rx="5" fill="#fff"/>')], ['G', '玻璃', '玻璃看得[˙ㄉㄜ]過去，走不過去。', ic('<rect x="8" y="8" width="44" height="44" rx="5" fill="#bfe8f7"/><path d="M18 36 L36 18 M26 42 L42 26" stroke="#fff"/>')], ['^', '深坑', '掉進去會回到原來的地方。', ic('<path d="M6 16 H18 V50 H42 V16 H54" fill="#8a83a6"/><path d="M30 14 V34 M22 28 L30 37 L38 28"/>')], ['x', '出口', '兩隻鰻都站在出口，就過關了。', ic('<circle cx="30" cy="30" r="21" fill="#fff3b8" stroke="#4ea564" stroke-width="6"/><path d="M20 31 L28 39 L42 22" stroke="#4ea564" stroke-width="6"/>')], ['a', '橘白鰻', '橘白鰻從這裡出發。', `<i>${eelPic('a', { wear: {} })}</i>`], ['b', '黑斑鰻', '黑斑鰻從這裡出發。', `<i>${eelPic('b', { wear: {} })}</i>`], ['c', '箱子', '箱子可以拿、可以推、可以壓開關。', ic('<rect x="10" y="10" width="40" height="40" rx="5" fill="#e2ab66"/><path d="M14 14 L46 46 M46 14 L14 46"/>')],
    ['btn', '開關', '放在地上。再點一次，可以換重的，也可以換顏色。', ic('<rect x="8" y="42" width="44" height="10" rx="3" fill="#8d95a6"/><rect x="14" y="30" width="32" height="12" rx="4" fill="#e8604f"/>')], ['gate', '門', '同顏色的開關或接收器會打開它。再點一次換顏色。', ic('<rect x="20" y="6" width="20" height="48" rx="4" fill="#e2b33c"/><path d="M20 22 L40 12 M20 36 L40 26 M20 50 L40 40" stroke-width="5"/>')], ['beam', '光', '貼在牆上。再點一次換方向。', ic('<rect x="4" y="20" width="18" height="20" rx="4" fill="#ffd24d"/><path d="M24 30 H56" stroke="#eab13a" stroke-width="6"/>')], ['eye', '接收器', '光照到就開門。再點一次換方向、換顏色。', ic('<circle cx="30" cy="30" r="20" fill="#fff3a0"/><circle cx="30" cy="30" r="8" fill="#eab13a"/>')], ['hot', '熱光束', '碰到就重新開始。貼在牆上，再點一次換方向。', ic('<rect x="4" y="20" width="18" height="20" rx="4" fill="#d6493b"/><path d="M24 30 H56" stroke="#f0442e" stroke-width="7"/>')], ['jet', '蒸氣', '噴兩秒、停兩秒，碰到就重新開始。再點一次換方向。', ic('<rect x="4" y="18" width="16" height="24" rx="4" fill="#d98a63"/><circle cx="30" cy="30" r="8" fill="#fff"/><circle cx="46" cy="28" r="10" fill="#fff"/>')], ['belt', '傳送帶', '放在地上。再點一次換方向。', ic('<rect x="4" y="22" width="52" height="18" rx="9" fill="#4c5566"/><path d="M16 26 L22 31 L16 36 M30 26 L36 31 L30 36" stroke="#ffd24d" stroke-width="4"/>')], ['weak', '薄木板', '太重就會垮掉。再點一次，會變得[˙ㄉㄜ]更薄。', ic('<rect x="4" y="22" width="52" height="13" rx="3" fill="#d9a566"/><path d="M24 22 L28 29 L22 35"/>')], ['goo', '黏黏牆', '貼在牆上或天花板，鰻碰到就黏住。', ic('<path d="M6 8 H54 V24 Q48 40 42 24 Q36 32 30 24 Q24 46 18 24 Q12 32 6 24Z" fill="#f6a8c6" stroke="#c9668f"/>')]
  ], RINGS = [['', '普通的洞'], ['size', '大小環'], ['down', '重力環']], CH = { '': 0, size: 3, down: 4 }, MAX = 12;
  let tool = '#', D = null, old = [], view = null, sc0 = null, last = '';
  const st = () => GearPlay.st(), keep = () => { st().draft = D; save(); }, copy = d => JSON.parse(JSON.stringify(d));

  function editor(sc) {
    sc0 = sc; sc.className = 'scr pg-gwroom pg-hole gm'; D = D || copy(st().draft || G.first());
    sc.innerHTML = `<canvas class="ho-c"></canvas><canvas class="gr-g"></canvas><div class="ho-top">${btn('復原', 'w')}${btn(RINGS.find(r => r[0] === D.ring)[1], 'w')}${btn('我的房間', 'w')}${btn('玩玩看', 'g')}</div>
      <div class="gr-b"><div class="t">${TOOL.map(([k, n, , p]) => `<button data-t="${k}" aria-label="${n}">${p}</button>`).join('')}</div><div class="i"></div></div>`;
    const B = $$('.ho-top .bt', sc), C = $('.gr-g', sc), pick = k => { tool = k; $$('.gr-b button', sc).forEach(b => b.classList.toggle('on', b.dataset.t === k)); const t = TOOL.find(t => t[0] === k); $('.gr-b .i', sc).innerHTML = `<b>${zh(t[1])}</b><span>${zh(t[2])}</span>`; };
    tap(B[0], () => { if (!old.length) { SND.no(); return; } SND.soft(); D = JSON.parse(old.pop()); keep(); if (B[1].dataset.r !== D.ring) return editor(sc); paint(); }); B[1].dataset.r = D.ring;
    tap(B[1], async () => { SND.pop(); const k = await choose('用哪一種洞？', RINGS.map(([, n], i) => ({ t: n, pic: PAGE.hole.G && HART.ring ? ringPic(i) : '', sub: ['走進去，從另一邊出來。', '藍進橘出變小，橘進藍出變大。', '從哪面牆出來，那面牆就是下面。'][i] })), { w: 800, h: 470 }); if (k < 0) return; mark(); D.ring = RINGS[k][0]; G.clean(D); keep(); editor(sc); });
    tap(B[2], () => { SND.pop(); list(); }); tap(B[3], () => { const w = G.why(D); if (w) { SND.no(); toast(w, 3200); return; } SND.ok(); play(sc, D, true); });
    $$('.gr-b button', sc).forEach(b => tap(b, () => { SND.pop(); pick(b.dataset.t); })); pick(tool);
    drag(C, { down(x, y) { mark(); last = ''; stroke(x, y, true); }, move(x, y) { stroke(x, y, false); }, up() { if (old[old.length - 1] === JSON.stringify(D)) old.pop(); else keep(); } }); paint(); topbar1(); HUI.quiet();
    if (!st().seen.room) { st().seen.room = 1; save(); talk({ n: '設計房間' }, ['先選下面的零件，再點格子放上去。牆可以按住拖，一次畫很多格。', '排好以後按「玩玩看」。自己先過關，才能存起來給別人玩。']); }
  }
  const ringPic = i => ic(`<ellipse cx="18" cy="30" rx="8" ry="${i === 1 ? 24 : 20}" fill="#bfe2ff" stroke="#2f8fe8" stroke-width="5"/><ellipse cx="43" cy="30" rx="${i === 1 ? 5 : 8}" ry="${i === 1 ? 12 : 20}" fill="#ffe0b8" stroke="#f08a1d" stroke-width="5"/>${i === 2 ? '<path d="M30 20 V40 M24 34 L30 41 L36 34"/>' : ''}`);
  const mark = () => { old.push(JSON.stringify(D)); if (old.length > 60) old.shift(); };
  function stroke(x, y, start) {
    const X = Math.floor((x - view.OX) / view.U), Y = Math.floor((y - view.OY) / view.U), k = X + ',' + Y; if (k === last) return; last = k; if (!start && 'abc'.includes(tool)) return; if (!start && tool.length > 1 && !['belt', 'weak', 'goo'].includes(tool)) return;
    if (G.edit(D, tool, X, Y, start)) { tone(420 + Y * 20, .06, 'triangle', 0, .07); paint(); } else if (start) { SND.no(); const s = G.at(D, X, Y); toast('ab'.includes(s) ? '鰻站在這裡。先幫牠換位子。' : tool.length > 1 && !G.sides(D, tool, X, Y).length ? '這裡放不住。旁邊要有牆，或腳下要有地板。' : '這裡不能放。', 1900); }
  }
  function paint() {
    const c = $('.ho-c', sc0), C = $('.gr-g', sc0); view = PAGE.hole.peek(c, G.shown(D), CH[D.ring]); C.width = c.width; C.height = c.height; const g = C.getContext('2d'), q = c.q; g.setTransform(q, 0, 0, q, 0, -64 * q); const { U, OX, OY } = view; g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 1; g.beginPath(); for (let x = 0; x <= G.W; x++) { g.moveTo(OX + x * U, OY); g.lineTo(OX + x * U, OY + G.H * U); } for (let y = 0; y <= G.H; y++) { g.moveTo(OX, OY + y * U); g.lineTo(OX + G.W * U, OY + y * U); } g.stroke();
    const L = G.build(D), src = new Set((L.btn || []).concat(L.eye || []).map(b => b[0])); (L.gate || []).filter(a => !src.has(a[0])).forEach(([k, x, y, w, h]) => { g.fillStyle = k === 'd' ? 'rgba(255,210,77,.55)' : 'rgba(127,224,192,.55)'; g.strokeStyle = INK; g.lineWidth = 3; g.setLineDash([8, 6]); g.fillRect(OX + x * U, OY + y * U, w * U, h * U); g.strokeRect(OX + x * U, OY + y * U, w * U, h * U); g.setLineDash([]); });      // 還沒有開關的門:虛線
  }

  // 玩:test = 從設計圖來,過關以後可以存
  function play(sc, d, test, name) {
    const L = G.build(d), t0 = JSON.stringify(d); sc.className = 'scr pg-gwroom pg-hole gm'; PAGE.hole.room(sc, null, { L, name: name || '玩玩看', ch: CH[d.ring], back: () => { editor(sc); if (!test) list(); }, won: again => {
      const w = win({ t: '過關了！', w: 640, h: 360, x: false, html: `<div class="gp-n"><div>${zh(test ? '你自己過關了，這個房間可以存起來。' : `「${name}」過關了！`)}</div><div class="row c">${test ? btn('存起來', 'g') : btn('回到我的房間', 'g')}${btn('再玩一次', 'w')}</div></div>` }), B = $$('.bt', w.el);
      tap(B[1], () => { SND.pop(); w.close(); again(); }); tap(B[0], async () => { SND.ok(); w.close(); const R = st().rooms; if (!test) { editor(sc); return list(); } if (R.length >= MAX) { editor(sc); toast(`已經存了 ${MAX} 間。先刪掉一間，再存新的。`, 3200); return; } const n = await askName('幫房間取個名字', '我的房間', ['祕密通道', '跳跳樂', '彎彎路', '泡泡屋', '大冒險']); R.push(Object.assign(JSON.parse(t0), { n })); save(); editor(sc); toast(`「${n}」存好了！`); SND.bell(); }); } });
    topbar1();
  }
  const topbar1 = () => { if (!$('.tb', sc0)) topbar(sc0, PAGE.gwroom.t); };
  function list() {
    const R = st().rooms, w = win({ t: '我的房間', w: 880, h: 620, html: `<div class="gr-l scroll">${R.length ? R.map(r => `<div><b>${zh(r.n)}</b>${btn('玩', 'g s')}${btn('拿來改', 'w s')}${btn('刪掉', 'w s')}</div>`).join('') : `<p class="c">${zh('還沒有存過房間。排好以後按「玩玩看」，自己過關就能存。')}</p>`}</div><div class="row c">${btn('全部清空，重新設計', 'w')}</div>` });
    $$('.gr-l>div', w.el).forEach((e, i) => { const B = $$('.bt', e); tap(B[0], () => { SND.ok(); w.close(); play(sc0, R[i], false, R[i].n); }); tap(B[1], () => { SND.pop(); w.close(); mark(); D = copy(R[i]); delete D.n; keep(); editor(sc0); }); tap(B[2], async () => { SND.pop(); if (await talk(null, `要刪掉「${R[i].n}」嗎？`, ['刪掉', '不要刪']) !== 0) return; R.splice(i, 1); save(); w.close(); list(); }); });
    tap($$('.row .bt', w.el).pop(), () => { SND.soft(); w.close(); mark(); D = G.blank(); keep(); editor(sc0); });
  }
  PAGE.gwroom = { t: '設計房間', back: 'gwin', open(sc) { D = null; old = []; editor(sc); $('.tb', sc).remove(); }, see: () => ({ D, view, tool, old }), play: d => play(sc0, d, true) };
})();
