/* 用真的物理找第一人稱版的意外捷徑:node tools/hole3d_try.js <編號,從 0 起> [秒] [種子]
   記住到過的每一種情況(兩隻在哪、洞在哪、箱子、開關),一直從「洞開得最少、最少試過」的情況再往下亂試一步。會用到蒸氣、光、水、木板、箱子。
   印出開最少洞的過關走法,和參考解比。找不到只代表沒試到,不是證明;方格約 4 格,很準的手法可能漏掉 */
const H = require('../try/hole3d_rooms.js'), [n = 0, sec = 50, seed = 1] = process.argv.slice(2).map(Number), L = H.LV[n], { add, len } = H, T0 = Date.now();
let s = seed * 7919 + 13; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)];
const S = H.make(L), whites = c => L.white.flatMap(P => { const w = H.R.wide(L.ring, c), k = P.n.findIndex(v => v), [i, j] = [0, 1, 2].filter(v => v !== k), o = []; for (let x = P.r[i] + w / 2; x <= P.r[i + 3] - w / 2 + .01; x++) for (let y = P.r[j] + w / 2; y <= P.r[j + 3] - w / 2 + .01; y++) { const p = [0, 0, 0]; p[k] = P.r[k]; p[i] = x; p[j] = y; o.push(p); } return o; }), W = { b: whites('b'), o: whites('o') };
const mid = r => [(r[0] + r[3]) / 2, (r[2] + r[5]) / 2], spots = L.exit.map(z => mid(z.r)).concat((L.btn || []).map(q => mid(q.r)), (L.gate || []).map(g => mid(g.r)), (L.weak || []).map(w => [w[0] + w[3] / 2, w[2] + w[4] / 2]));
const key = () => { const q = p => p.map((v, i) => Math.round(v / (i === 1 ? 1.5 : 4))).join(), h = c => S.holes[c] ? S.holes[c].p.join() : '-'; return S.B.map(b => q(b.p) + b.k + (b.hold || '')).join('|') + h('b') + h('o') + Object.keys(S.on) + S.weak.map(w => +w.gone) + S.pool.map(p => Math.round(p.y * 2)); };
const face = p => { const b = S.get(S.cur), d = add(p, S.eye().p, -1); b.yaw = Math.atan2(d[0], -d[2]); b.pit = Math.max(-1.5, Math.min(1.5, Math.atan2(d[1], Math.hypot(d[0], d[2])))); }, settle = () => { for (let k = 0; k < 360 && !S.won; k++) { S.step(); if (k > 20 && S.B.every(b => b.held || len(b.v) < .3 && !b.out)) break; } };
function act() {
  const r = rnd(), b = S.get(S.cur); if (r < .3) { const c = pick(['b', 'o']), L1 = W[c].slice(); for (let k = 0; k < 14; k++) { const p = pick(L1); face(p); const h = S.aim(c).h; if (h && len(add(h.p, p, -1)) < .1) return S.tap(c) ? null : ['o', c, p]; } return null; }
  if (r < .36) { if (!S.take()) return null; settle(); return ['t']; } let st;
  if (r < .72) { if (!S.open()) return null; const c = pick(['b', 'o']); st = ['in', c]; } else if (r < .94) { const box = S.B.filter(o => o.kind === 'box'), t = rnd() < .5 && spots.length ? pick(spots) : rnd() < .3 && box.length ? (o => [o.p[0] + rnd() * 2 - 1, o.p[2] + rnd() * 2 - 1])(pick(box)) : rnd() < .5 ? (p => [p[0], p[2]])(pick(W.b)) : [b.p[0] + rnd() * 8 - 4, b.p[2] + rnd() * 8 - 4]; st = ['go', +t[0].toFixed(1), +t[1].toFixed(1), rnd() < .25 ? 1 : 0]; } else { const a = rnd() * 6.283; st = ['d', +Math.cos(a).toFixed(2), +Math.sin(a).toFixed(2), +(rnd() * 1.4 + .2).toFixed(1), rnd() < .5 ? 1 : 0]; }
  const p = H.play(S, [st]); let k = 0; while (p.i < 1 && k++ < 420 && !S.won) p.tick(); settle(); return st;
}
// 先試哪一種:洞開得少、試得少、有鰻已經站在出口、開著的門多
const cost = q => q.v + q.n * 1.5 + q.path.length * .2 - q.at * 10 - q.on * 2, now = () => ({ at: (S.at.a ? 1 : 0) + (S.at.b ? 1 : 0), on: Object.keys(S.on).length });
const A = new Map(), root = { s: S.first, n: 0, v: 0, path: [], at: 0, on: 0 }; A.set(key(), root); let L1 = [root], best = null, it = 0; const goal = L.sol.filter(q => q[0] === 'o').length;
while (Date.now() - T0 < sec * 1000) {
  let c = null; for (let k = 0; k < 24; k++) { const q = pick(L1); if (!c || cost(q) < cost(c)) c = q; } c.v++; it++; S.load(c.s); S.ev.length = 0; S.hist.length = 0; const w = rnd() < .4; if (w) S.swap(); const st = act(); if (!st || S.ev.some(e => e[0] === 'trap')) continue; const m = c.n + (st[0] === 'o'), path = c.path.concat(w ? [['w']] : [], [st]);
  if (S.won) { if (!best || m < best.n || m === best.n && path.length < best.path.length) best = { n: m, path }; continue; } if (best && m >= best.n + 1) continue; const k = key(), old = A.get(k); if (old && old.n <= m) continue; const e = { s: S.snap(), n: m, v: 0, path, ...now() }; if (old) Object.assign(old, e); else { A.set(k, e); L1.push(e); }
}
console.log(`[${n}] ${L.t}(參考解 ${goal} 個洞): ${best ? `找到 ${best.n} 個洞${best.n < goal ? ' ←比參考解少!' : ''}: ${JSON.stringify(best.path)}` : '沒找到'} (${L1.length} 種情況,試了 ${it} 次)`);
