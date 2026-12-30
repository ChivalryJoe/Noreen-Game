'use strict';
/* 異洞雙鰻(側面)的求解器:用真的物理(try/hole_lv.js)搜尋「開洞次數最少」的解法,抓出沒想到的捷徑。
   用法:node tools/hole_solve.js <房間編號,從 0 起> [最多幾秒,預設 60] [最多開幾個洞] ;別的程式用 solve(L, { sec, holes })
   做法:一隻鰻怎麼走,只和牠自己的位置、洞、門、箱子、夥伴踩著的開關有關,所以每種情況只模擬一次(memo)。
   shortcut: 只試「走到底、走到地標、跳、穿洞、拿放箱子」,每個動作做完都等東西停下來;要在半空中開洞或抓時機的解法找不到。
   所以 full 只代表「用這些動作搜完了」;參考解由測試重播 */
const H = require('../try/hole_rooms.js');
const r2 = v => Math.round(v * 2);

function settle(S) { for (let i = 0, q = 0; i < 360 && !S.won && q < 8; i++) { S.step({}); q = S.B.every(b => b.held || Math.hypot(b.vx, b.vy) < .4) && S.gates.every(g => g.open === (S.on[g.id] ? 1 : 0)) ? q + 1 : 0; } }

function solve(L, o = {}) {
  const end = Date.now() + (o.sec || 60) * 1000, lim = o.holes || 9, S = H.make(L), P = S.P, sym = L.ring === ''; settle(S); S.hist = [];
  const hk = c => S.holes[c] ? [S.holes[c].x, S.holes[c].y, S.holes[c].n].join() : '-', holes = () => sym ? [hk('b'), hk('o')].sort().join('/') : hk('b') + '/' + hk('o');      // 沒有環的時候,兩個顏色對調是一樣的
  // 站在同一塊平地、看得到的牆也一樣,就當成同一個位置(反正走得過去);飛著的、倒著的照座標分
  const seg = (x0, y0, x1, y1, r) => { let a = 0, b = 1; for (const [p, d, lo, hi] of [[x0, x1 - x0, r[0], r[2]], [y0, y1 - y0, r[1], r[3]]]) { if (Math.abs(d) < 1e-9) { if (p <= lo + 1e-6 || p >= hi - 1e-6) return false; continue; } let s = (lo - p) / d, e = (hi - p) / d; if (s > e) [s, e] = [e, s]; a = Math.max(a, s); b = Math.min(b, e); if (a >= b - 1e-9) return false; } return true; };
  const place = b => {
    const s = S.size(b) / 2, y = Math.floor(b.y + s - .1), shut = S.gates.filter(g => g.open < .98).map(S.gateR); if (b.dn[1] !== 1 || !P.solid(Math.floor(b.x), y + 1) || S.B.some(c => c.kind === 'box')) return r2(b.x) + ',' + r2(b.y);
    const gap = x => ['b', 'o'].some(c => { const h = S.holes[c]; return h && h.n[1] < 0 && h.y === y + 1 && Math.abs(x + .5 - h.x) < h.w / 2; }), ok = x => !P.solid(x, y) && P.solid(x, y + 1) && !gap(x) && !shut.some(r => r[0] < x + 1 && r[2] > x && r[1] < y + 1 && r[3] > y); let l = Math.floor(b.x); if (!ok(l)) return r2(b.x) + ',' + r2(b.y); while (ok(l - 1)) l--;
    const B = P.opq.concat(shut); return [l, y, P.exits.findIndex(z => b.x > z.r[0] && b.x < z.r[2] && b.y > z.r[1] && b.y < z.r[3]), slots.map(q => q[0] === 'b' && !B.some(r => seg(b.x, b.y, q[1] + (q[3] || 0) * .02, q[2] + (q[4] || 0) * .02, r)) ? 1 : 0).join('')].join();
  };
  const eel = b => [place(b), press(b), b.k, b.dn, b.hold || ''].join(), boxes = () => S.B.filter(b => b.kind === 'box').map(b => [r2(b.x), r2(b.y), b.k, b.dn, b.held || ''].join()).join('|'), gates = () => S.weak.map(w => +w.gone).join('') + S.gates.map(g => Math.round(g.open)).join('');
  const press = b => (L.btn || []).filter(q => Math.abs(b.x - q[1] - q[3] / 2) < q[3] / 2 + S.size(b) / 2 && Math.abs(b.y - q[2]) < 1.2).map(q => q[0]).join();
  const rest = () => [holes(), boxes(), gates()].join('#'), key = () => [eel(S.get('a')), eel(S.get('b')), rest()].join('#');
  const slots = []; for (const r of P.runs) for (const c of ['b', 'o']) { const w = H.RULE.wide(L.ring, c); for (let i = r.a; i + w <= r.b; i++) slots.push([c, r.n[0] ? r.p : i + w / 2, r.n[0] ? i + w / 2 : r.p, r.n[0], r.n[1]]); }
  // 地標:開關、出口、箱子、地形邊緣
  const edge = new Set(), marks = new Set(); (L.btn || []).forEach(b => marks.add(b[1] + b[3] / 2)); P.exits.forEach(z => marks.add((z.r[0] + z.r[2]) / 2)); for (let y = 1; y < P.H; y++) for (let x = 1; x < P.W - 1; x++) if (P.solid(x, y) && !P.solid(x, y - 1)) { for (const [d, e] of [[-1, .3], [1, .7]]) if (!P.solid(x + d, y)) { marks.add(x + e); edge.add(x + e); } }
  P.runs.forEach(r => { if (!r.n[0]) marks.add((r.a + r.b) / 2); });
  const M = [...marks], box = P.start.some(b => b.kind === 'box'), hold = (id, I, until) => { const e = S.get(id); let still = 0; for (let i = 0; i < 420 && !S.won; i++) { const x = e.x, y = e.y; S.step(I(i, e)); if (until(e)) return true; still = Math.hypot(e.x - x, e.y - y) < .002 ? still + 1 : 0; if (still > 24) return false; } return false; };
  const ACT = [];
  for (const d of ['l', 'r']) for (const j of [0, 1]) ACT.push([(d === 'l' ? '往左' : '往右') + (j ? '跳' : '走') + '到底', id => { const n = S.passN; hold(id, i => ({ [d]: 1, j: j && i % 40 < 20 }), b => S.passN > n && !b.out); }]);
  for (const [m, j] of M.flatMap(m => edge.has(m) ? [[m, 1]] : [[m, 0], [m, 1]])) ACT.push([(j ? '跳到 ' : '走到 ') + m, id => { const e = S.get(id), ax = e.dn[1] ? 'x' : 'y', s = Math.sign(m - e[ax]); if (Math.abs(m - e[ax]) < .3 || Math.abs(m - e[ax]) > 14) return false; return hold(id, i => ({ [m > e[ax] ? 'r' : 'l']: 1, j: j && i % 40 < 20 }), b => (m - b[ax]) * s < .1) ? undefined : false; }]);
  if (box) ACT.push(['拿放', () => S.take() ? undefined : false]);
  const memo = new Map(), seen = new Map([[key(), 0]]); let layer = [{ s: S.snap(), path: [], n: 0 }], count = 0;
  const load = s => { S.load(s); S.hist = []; S.ev = []; };
  for (let n = 0; n <= lim && layer.length; n++) {
    const nx = []; for (let q = 0; q < layer.length; q++) {
      if (Date.now() > end) return { won: false, full: false, seen: count, holes: n }; const nd = layer[q]; count++; load(nd.s); const base = JSON.parse(nd.s), R0 = rest();
      const add = (name, snap, list, k) => { if (seen.has(k) && seen.get(k) <= (list === nx ? n + 1 : n)) return; seen.set(k, list === nx ? n + 1 : n); list.push({ s: snap, path: nd.path.concat([name]), n }); };
      for (const id of ['a', 'b']) {
        const me = base.B.find(b => b.id === id), ot = base.B.find(b => b.id !== id && b.kind === 'eel'), mk = [eel(me), id, press(ot), ot.hold || '', L.exit ? '' : P.exits.some(z => ot.x > z.r[0] && ot.x < z.r[2]) ? 'E' : '', R0].join('#');
        let res = memo.get(mk); if (!res) { memo.set(mk, res = []); for (const [name, f] of ACT) { load(nd.s); S.cur = id; if (f(id) === false) continue; settle(S); if (S.ev.some(e => e[0] === 'trap')) continue; if (S.won) return { won: true, holes: n, path: nd.path.concat([id + ' ' + name]), seen: count }; const d = JSON.parse(S.snap()), o2 = d.B.find(b => b.id === ot.id); if (Math.hypot(o2.x - ot.x, o2.y - ot.y) > .3) { add(id + ' ' + name, S.snap(), layer, key()); continue; } res.push([id + ' ' + name, d]); } }
        for (const [name, d] of res) { const B = d.B.map(b => b.id === ot.id ? Object.assign({}, ot, { hold: ot.hold }) : b), s = JSON.stringify(Object.assign({}, d, { B })); load(s); S.step({}); if (S.won) return { won: true, holes: n, path: nd.path.concat([name]), seen: count }; add(name, s, layer, key()); }
      }
      if (n < lim) for (const [c, x, y] of slots) { if (sym && !base.holes.b && !base.holes.o && c === 'o') continue; load(nd.s); if (S.tap(c, x, y) !== '') continue; settle(S); const name = `${c === 'b' ? '藍' : '橘'}(${x},${y})`; if (S.won) return { won: true, holes: n + 1, path: nd.path.concat([name]), seen: count }; add(name, S.snap(), nx, key()); }
    } layer = nx;
  } return { won: false, full: true, seen: count, holes: lim };
}
module.exports = { solve };
if (require.main === module) { const i = +process.argv[2], L = H.LV[i], t = Date.now(), r = solve(L, { sec: +process.argv[3] || 60, holes: +process.argv[4] || 9 }), ref = L.sol.filter(s => s[0] === 'o').length; console.log(`[${i}] ${L.t}(參考解 ${ref} 個洞):`, r.won ? `${r.holes < ref ? '!! 比參考解少,' : ''}最少 ${r.holes} 個洞:${r.path.join(' → ')}` : r.full ? `開 ${r.holes} 個洞以內搜完了,沒有解` : `時間到,只搜完 ${r.holes - 1} 個洞以內,未證明`, `(${r.seen} 個狀態,${((Date.now() - t) / 1000).toFixed(1)} 秒)`); }
