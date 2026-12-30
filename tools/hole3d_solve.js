/* 找第一人稱版的意外捷徑:node tools/hole3d_solve.js <編號,從 0 起> [秒]
   把房間切成一塊一塊走得到的地面(每 0.5 格一點),在每一點用真的 aim() 看能開哪些洞,再模擬走進洞、從洞出來落在哪裡,廣度優先找「最少開幾次洞能讓兩隻都到出口」。
   會跳(跳得到的地方也算)、會踩開關、會請夥伴幫忙;不搬箱子(有箱子的房間結果只供參考)。找不到只代表在這個粗略的模型裡沒有,不是證明 */
const H = require('../try/hole3d_rooms.js'), [n = 0, sec = 60] = process.argv.slice(2).map(Number), L = H.LV[n], { add } = H, T0 = Date.now(), Q = 2;
const K = p => p.map(v => Math.round(v * Q)).join(), memo = new Map(), walkM = new Map();
const base = () => { const S = H.make(L); return S; };
function put(S, id, p, yaw = 0) { const b = S.get(id); b.p = p.slice(); b.v = [0, 0, 0]; b.yaw = yaw; b.pit = 0; b.out = null; b.lid = {}; b.turn = null; b.gnd = true; b.stuck = 0; b.safe = null; }
// 站得住的點:每 0.5 格一個,身體放得下、腳下有東西;門開著就不擋路。走路、往下掉、跳(中心最遠 3.5 格、最高 1.44 格)都算走得到
const st0 = base(), hitB = (p, r, s = .44) => [0, 1, 2].every(i => p[i] - s < r[i + 3] && p[i] + s > r[i]), pit = p => (L.pit || []).some(r => H.inR(p, r)) || (L.trap && !Array.isArray(L.trap[0]) && H.inR(p, L.trap));
const boxes = on => st0.solids().concat(L.glass, (L.gate || []).filter(g => !on.includes(g.id)).map(g => g.r)), nodeM = new Map();
function nodes(on) {
  if (nodeM.has(on)) return nodeM.get(on); const B = boxes(on), M = new Map(), tops = [...new Set(B.map(r => r[4]))].filter(y => y < L.size[1]); for (let x = .5; x < L.size[0]; x += .5) for (let z = .5; z < L.size[2]; z += .5) for (const y of tops) { const p = [x, y + .45, z]; if (B.some(r => hitB(p, r)) || pit(p) || !B.some(r => Math.abs(r[4] - y) < .01 && x + .44 > r[0] && x - .44 < r[3] && z + .44 > r[2] && z - .44 < r[5])) continue; M.set(K(p), p); }
  const v = { B, M }; nodeM.set(on, v); return v;
}
function flood(p0, id, holes, on) {
  const { B, M } = nodes(on), all = [...M.values()], s0 = all.filter(p => Math.abs(p[1] - p0[1]) < .3).sort((a, b) => H.len(add(a, p0, -1)) - H.len(add(b, p0, -1)))[0]; if (!s0) return [p0]; const key = K(s0) + '/' + on; if (walkM.has(key)) return walkM.get(key); const seen = new Set([K(s0)]), q = [s0], out = [p0];
  const free = (a, b, y) => { const d = add(b, a, -1), n = Math.ceil(Math.hypot(d[0], d[2]) / .25); for (let i = 0; i <= n; i++) { const c = [a[0] + d[0] * i / n, y, a[2] + d[2] * i / n]; if (B.some(r => hitB(c, r, .4))) return false; } return true; };
  while (q.length) { const p = q.pop(); out.push(p); for (const t of all) { const k = K(t); if (seen.has(k)) continue; const d = Math.hypot(t[0] - p[0], t[2] - p[2]), dy = t[1] - p[1]; if (dy > 1.44 || d > 3.5 + Math.max(0, -dy) * .5) continue; if (d < .8 && dy <= .01 ? !free(p, t, p[1]) : ![.05, .7, 1.4].some(h => p[1] + h >= t[1] - .05 && free(p, t, p[1] + h))) continue; seen.add(k); q.push(t); } }
  walkM.set(key, out); return out;
}
const none = { b: null, o: null }, btnAt = P => (L.btn || []).filter(q => P.some(p => H.inR(p, [q.r[0] - .45, q.r[1], q.r[2] - .45, q.r[3] + .45, q.r[4] + .9, q.r[5] + .45]))).map(q => q.id);
// 一塊地上看得到哪些洞的位置(每個站的點、每面白牆每個中心都試)
const aimM = new Map();
function sights(A, on) {
  const key = K(A[0]) + A.length + on; if (aimM.has(key)) return aimM.get(key); const S = base(), out = new Map(); S.gates.forEach(g => { g.open = on.includes(g.id) ? 1 : 0; }); const C = L.white.flatMap(P => { const k = P.n.findIndex(v => v), [i, j] = [0, 1, 2].filter(v => v !== k), r = []; for (let x = P.r[i] + .25; x < P.r[i + 3]; x += .5) for (let y = P.r[j] + .25; y < P.r[j + 3]; y += .5) { const p = [0, 0, 0]; p[k] = P.r[k]; p[i] = x; p[j] = y; r.push(p); } return r; });
  for (const p of A) { if (p !== A[0] && (p[0] * 2 + p[2] * 2) % 2) continue; put(S, 'a', p); const e = add(p, [0, H.EYE, 0]); for (const c of C) { const d = add(c, e, -1); const b = S.get('a'); b.yaw = Math.atan2(d[0], -d[2]); b.pit = Math.atan2(d[1], Math.hypot(d[0], d[2])); const h = S.aim('b').h; if (h) out.set(h.p.join() + h.n, h); } }
  const v = [...out.values()]; aimM.set(key, v); return v;
}
const drop = (h, g) => { const S = base(); S.cur = 'a'; const b = S.get('a'); put(S, 'a', add(add(g.p, g.n, .55), [0, 0, 0])); b.v = g.n.map(v => v * 5); for (let k = 0; k < 600; k++) { S.step({}); if (S.ev.splice(0).some(e => e[0] === 'back')) return null; if (b.gnd && Math.abs(b.v[0]) + Math.abs(b.v[2]) < .1) return b.p.slice(); } return null; };
const area = (p, on = '') => flood(p, 'a', none, on), canIn = (A, h) => { const q = add(h.p, h.n, .5); return A.some(p => h.n[1] ? Math.hypot(p[0] - h.p[0], p[2] - h.p[2]) < 1.3 && Math.abs(p[1] - h.p[1]) < 1.2 : Math.hypot(p[0] - q[0], p[2] - q[2]) < .9 && p[1] - .45 >= h.p[1] - 1 - .1 && p[1] - .45 <= h.p[1] + .9); };
const S0 = base(), start = ['a', 'b'].map(k => { const p = S0.get(k).p.slice(); return p; }), win = (A, k) => L.exit.some(z => (!z.who || z.who === k) && A.some(p => H.inR(p, z.r)));
/* 狀態:兩隻各在哪一塊地、兩個洞在哪。能踩到的開關:那一塊地裡有開關,夥伴就能站上去 */
let Qs = [{ P: start, h: { ...none }, n: 0, path: [] }], seen = new Set(), best = null, cnt = 0;
const on = (P, who) => btnAt(area(P[1 - who])).join(), idOf = p => { const A = area(p); const v = A.map(K).sort(); return v.length + '/' + v[0] + '/' + v[v.length - 1]; };
while (Qs.length && !best && Date.now() - T0 < sec * 1000) {
  const s = Qs.shift(), key = [idOf(s.P[0]), idOf(s.P[1]), s.h.b && s.h.b.p + '' + s.h.b.n, s.h.o && s.h.o.p + '' + s.h.o.n].join('|'); if (seen.has(key)) continue; seen.add(key); cnt++;
  const A = [0, 1].map(k => area(s.P[k], on(s.P, k))); if (win(A[0], 'a') && win(A[1], 'b') || [0, 1].some(k => win(area(s.P[k]), 'ab'[k]) && win(A[1 - k], 'ab'[1 - k]))) { best = s; break; }
  for (const k of [0, 1]) { const own = new Set(area(s.P[k]).map(K)), late = A[k].filter(p => !own.has(K(p))); for (const p of late.filter((p, i) => i % 7 === 0 || i === late.length - 1)) {      // 夥伴踩著開關才過得去的地方
       const P = s.P.slice(); P[k] = p; const id = 'w' + idOf(p); if (!s[id]) { s[id] = 1; Qs.unshift({ P, h: s.h, n: s.n, path: s.path.concat('ab'[k] + ' 走過門') }); } }
    if (s.h.b && s.h.o) for (const [h, g] of [[s.h.b, s.h.o], [s.h.o, s.h.b]]) if (canIn(A[k], h)) { const q = drop(h, g); if (q) { const P = s.P.slice(); P[k] = q; Qs.unshift({ P, h: s.h, n: s.n, path: s.path.concat('ab'[k] + ' 穿到 ' + q.map(v => v.toFixed(0))) }); } }
    for (const h of sights(A[k], on(s.P, k))) for (const c of ['b', 'o']) { if (!s.h.b && !s.h.o && c === 'o') continue; const o = s.h[c === 'b' ? 'o' : 'b']; if (o && H.dot(o.n, h.n) > .5 && H.len(add(o.p, h.p, -1)) < 1.9) continue; Qs.push({ P: s.P, h: { ...s.h, [c]: { c, w: h.w, p: h.p, n: h.n, u: h.u } }, n: s.n + 1, path: s.path.concat(`${'ab'[k]} 開 ${c} ${h.p}`) }); } }
}
console.log(`[${n}] ${L.t}(參考解 ${L.sol.filter(q => q[0] === 'o').length} 個洞): ${best ? '最少 ' + best.n + ' 個洞\n  ' + best.path.join(' → ') : Qs.length ? '時間到,還沒搜完' : '搜完了,沒有解'} (${cnt} 個狀態,${((Date.now() - T0) / 1000).toFixed(1)} 秒)`);
