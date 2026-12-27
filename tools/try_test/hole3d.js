/* 異洞雙鰻(第一人稱):座標轉換、3 間的參考解和錯解、洞裡的畫面、觸控。H3D=rule|play|ui 只跑一段;rule 不用畫面,開注音時不重跑 */
const G = require('../../try/hole3d.js'), { LV, R, add, dot, cross, len, mv } = G, near = (a, b, e = 1e-9) => a.every((v, i) => Math.abs(v - b[i]) < e), N6 = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];

function rule(ok) {
  // 6 種朝向 × 6 種朝向 × 有沒有大小環:來回穿會還原,速度、大小照 RULE
  for (const ring of ['', 'size']) for (const n1 of N6) for (const n2 of N6) {
    const u = n => n[1] ? [0, 0, -1] : [0, 1, 0], h1 = { c: 'b', w: R.wide(ring, 'b'), p: [3, 4, 5], n: n1, u: u(n1) }, h2 = { c: 'o', w: R.wide(ring, 'o'), p: [12, 6, 2], n: n2, u: u(n2) }, at = `${ring || '沒有環'} ${n1}→${n2}`, r = cross(h1.u, n1);
    const b = { p: add(add(add(h1.p, n1, -.1), h1.u, .3), r, -.2), v: add(n1.map(v => -v * 11), r, 2), k: 1 }, q = G.pass(h1, h2, ring, b); ok(Math.abs(len(q.v) - len(b.v)) < 1e-9, at + ' 速度大小不變'); ok(dot(q.v, n2) > 10.9, at + ' 往外飛'); ok(q.k === R.size(ring, 'b', 1), at + ' 大小'); ok(Math.abs(dot(add(q.p, h2.p, -1), n2) - .1 * h2.w / h1.w) < 1e-9, at + ' 從洞口外面出來');
    const z = G.pass(h2, h1, ring, { p: q.p, v: q.v.map(v => -v), k: q.k }); ok(near(z.p, b.p) && near(z.v, b.v.map(v => -v)) && z.k === 1, at + ' 倒著穿會還原:' + z.p);
    const m = G.turn(h1, h2); ok(Math.abs(dot(cross(m[0], m[1]), m[2]) - 1) < 1e-9, at + ' 是旋轉,不會左右顛倒'); const x = G.axisOf(m), y = G.axis(x.a, x.w); ok([0, 1, 2].every(i => near(y[i], m[i], 1e-6)), at + ' 轉軸換算');
  }
  for (const L of LV) {
    const n = `第 ${L.i + 1} 間`, a = G.run(L, L.sol); ok(a.won && !a.bad.length, `${n}參考解:${a.won} ${a.bad}`); ok(a.t < 30, `${n}想通後 30 秒內做得完:${a.t.toFixed(1)}`); console.log(`  ${n}參考解 ${a.t.toFixed(1)} 秒`); const pick = S => JSON.stringify([S.t, S.B.map(b => [b.p, b.v, b.k, b.yaw])]); ok(pick(a.S) === pick(G.run(L, L.sol).S), n + '同樣輸入,結果一樣');
    ok(Object.keys(L.bad).length >= 2, n + '至少兩個錯解'); for (const k in L.bad) ok(!G.run(L, L.bad[k], 4).won, `${n}錯解過了:${k}`); ok(!G.run(L, [], 10).won, n + '什麼都不做就過了'); ok(L.hint.length === 3 && L.demo < L.sol.length, n + '提示三段');
    // 亂走亂跳亂開洞:不會跑到牆裡、不會壞掉
    let s = 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, S = G.make(L); let I = {}, bad = ''; for (let t = 0; t < 120 * 60 && !bad; t++) { if (t % 40 === 0) { I = { x: rnd() * 2 - 1, y: rnd() * 2 - 1, j: rnd() < .3 ? 1 : 0 }; const q = rnd(); if (q < .3) S.tap('b'); else if (q < .6) S.tap('o'); else if (q < .66) S.swap(); else if (q < .75) S.take(); else if (q < .78) S.undo(); S.look(rnd() * 3 - 1.5, rnd() * 1.4 - .7); } S.step(I); for (const b of S.B) { if (!b.p.concat(b.v, b.yaw, b.pit).every(Number.isFinite)) bad = '不是數字'; else if (!b.held && b.p.some((v, i) => v < -1.3 || v > L.size[i] + 1.3)) bad = '跑出房間 ' + b.p; else if (!b.held && !b.out && S.solids().some(r => G.inR(b.p, r))) bad = '卡在牆裡 ' + b.p; } } ok(!bad, `${n}亂玩 60 秒:${bad}`);
  }
  // 從深洞掉下去,從牆上飛出來:掉多快就飛多快,0.32 秒後站直
  const S = G.make(LV[1]), p = G.play(S, LV[1].sol); while (p.i < 3) p.tick(); let v0; while (!S.passN) { v0 = len(S.get('a').v); p.tick(); } ok(Math.abs(len(S.get('a').v) - v0) < .4 && v0 > 18, `進去 ${v0.toFixed(1)},出來 ${len(S.get('a').v).toFixed(1)}`); ok(S.get('a').turn, '剛出來時是歪的'); for (let k = 0; k < 40; k++) S.step(); ok(!S.get('a').turn, '站直了');
  // 深洞底下出不來:站著、一直跳、亂走,都要很快送回上面(2026-12-27 孩子一直跳,計時一直歸零,關在白色的洞底)
  for (const [n, I] of [['站著', () => ({})], ['一直跳', t => ({ j: t % 20 < 10 ? 1 : 0 })], ['邊走邊跳', t => ({ x: Math.sin(t / 50), y: 1, j: t % 20 < 10 ? 1 : 0 })]]) { const Q = G.make(LV[1]), b = Q.get('a'); Q.step(); b.p = [4, .45, 6]; let t = 0; while (b.p[1] < 8 && t < 1200) Q.step(I(t++)); ok(t < 180, `深洞底下${n}:${(t / 120).toFixed(1)} 秒才回到上面`); }
  // 退一步
  const U = G.make(LV[0]); U.look(Math.PI, 0); ok(U.tap('b') === '' && U.holes.b, '開洞'); U.undo(); ok(!U.holes.b && !U.hist.length, '退一步'); U.look(Math.PI / 2, 0); ok(U.tap('b') === 'far', '不是白牆不能開');
}

async function play(page, ok, H) {
  await H.ev(() => { T.hole3d.seen = { base: 1, size: 1 };
    // 畫一次,把整張畫面讀回來
    window.pxs = () => { const x = PAGE.hole3d.see(), g = x.V.gl, a = new Uint8Array(x.C.width * x.C.height * 4); x.V.draw(x.S, { time: 0 }); g.readPixels(0, 0, x.C.width, x.C.height, g.RGBA, g.UNSIGNED_BYTE, a); return a; };
    window.diff = (a, b, box) => { const x = PAGE.hole3d.see(), W = x.C.width, H = x.C.height, B = box || [0, 0, 1, 1]; let s = 0, n = 0; for (let j = Math.floor(B[1] * H); j < B[3] * H; j += 2) for (let i = Math.floor(B[0] * W); i < B[2] * W; i += 2) { const k = (j * W + i) * 4; s += Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]); n += 3; } return s / n; };
    window.room3 = async i => { go('hole3d', i); const x = PAGE.hole3d.see(); await wait(6000); x.stop(); x.size(.5); return x; }; });
  // 洞裡畫的真的是另一邊:把鏡頭直接搬到洞另一邊的位置再畫一次,洞的範圍裡應該一樣
  for (const [n, i, yaw, p] of [['第 1 間', 0, -1.45, [2.4, .45, 3]], ['第 7 間(大小環)', 2, 0, [5.2, .45, 4.5]]]) {
    const r = await H.ev(async ([i, yaw, p]) => { const x = await room3(i), S = x.S, q = HOLE3D.play(S, x.L.sol); while (q.i < 2) q.tick(); const a = S.get('a'), h = S.holes[i ? 'o' : 'b'], g = S.holes[i ? 'b' : 'o']; a.p = p.slice(); const e = S.eye().p, d = HOLE3D.add(h.p, e, -1); a.yaw = Math.atan2(d[0], -d[2]); a.pit = Math.atan2(d[1], Math.hypot(d[0], d[2])); const k = i ? .025 : .06, box = [.5 - k, .5 - k, .5 + k, .5 + k], one = pxs(), hs = S.holes; S.holes = { b: null, o: null }; const none = pxs(), m = HOLE3D.turn(h, g), f = HOLE3D.mv(m, HOLE3D.eye(a).m[2]).map(v => -v), t = HOLE3D.move(h, g, e); a.k = g.w / h.w; a.p = HOLE3D.add(t, [0, 1, 0], -HOLE3D.EYE * a.k); a.yaw = Math.atan2(f[0], -f[2]); a.pit = Math.asin(f[1]); S.holes = hs; const two = pxs(); return [diff(one, two, box), diff(one, none, box)]; }, [i, yaw, p]);
    ok(r[0] < 6 && r[1] > 12, `${n}洞裡是另一邊的畫面:和直接搬過去差 ${r[0].toFixed(1)},和沒開洞差 ${r[1].toFixed(1)}`); console.log(`  ${n}:和另一邊差 ${r[0].toFixed(1)},和沒開洞差 ${r[1].toFixed(1)}`);
  }
  // 穿洞前後:每 1/120 秒畫一格,差異和前後幾格差不多,也不會露出背景色
  for (const [n, i, steps, k] of [['走進牆上的洞', 0, 2, 'b'], ['往下掉、往前飛', 1, 3, 'b'], ['掉進橘洞變大', 2, 2, 'o']]) {
    const r = await H.ev(async ([i, st, c]) => { const x = await room3(i), S = x.S, q = HOLE3D.play(S, x.L.sol.slice(0, st).concat([['in', c]])), D = []; let last = null, g = 0; while (q.i < st) q.tick(); const h = S.holes[c]; while (!S.passN && g++ < 1200) { q.tick(); const d = HOLE3D.dist(S.get('a').p, h); if (d < .75 || S.passN) { const now = pxs(); if (last) D.push([diff(last, now), S.passN]); last = now; } } for (let z = 0; z < 10; z++) { S.step(); const now = pxs(); D.push([diff(last, now), 1]); last = now; }
      let bg = 0; for (let z = 0; z < last.length; z += 4) if (last[z] === 140 && last[z + 1] === 158 && last[z + 2] === 184) bg++; const at = D.findIndex(d => d[1]); return { at: D[at][0], pre: Math.max(...D.slice(Math.max(0, at - 6), at).map(d => d[0])), max: Math.max(...D.map(d => d[0])), around: D.map(d => +d[0].toFixed(1)), bg: bg / last.length * 4 }; }, [i, steps, k]);
    const o = r.around.slice().sort((a, b) => a - b), mid = o[o.length >> 1]; ok(r.at < Math.max(6, r.pre * 1.35), `${n}那一格差異 ${r.at.toFixed(1)}:${r.around}`); ok(r.max < 34, `${n}沒有閃:${r.around}`); ok(r.bg < .002, `${n}露出背景 ${r.bg}`); console.log(`  ${n}:穿過那一格 ${r.at.toFixed(1)},前面幾格 ${r.pre.toFixed(1)},中位數 ${mid},最大 ${r.max.toFixed(1)}`);
  }
  const deep = await H.ev(async () => { const x = await room3(0), q = HOLE3D.play(x.S, x.L.sol); while (q.i < 2) q.tick(); const a = pxs(); let lo = 0; for (let i = 0; i < a.length; i += 4) if (a[i] + a[i + 1] + a[i + 2] < 30) lo++; return [x.V.deep, lo / a.length * 4, x.V.calls]; }); ok(deep[0] >= 2, '洞裡還有洞:' + deep[0]); ok(deep[1] < .05, '沒有整片黑:' + deep[1]); console.log('  往裡面畫', deep[0], '層,', deep[2], '次 draw call');

  /* 真的用觸控走過第 1 間:右手拖著看、按鈕開洞、左手推著走 */
  const cdp = await H.cx.newCDPSession(page), down = {}, send = t => cdp.send('Input.dispatchTouchEvent', { type: t, touchPoints: Object.values(down) }), press = async (x, y) => { let id = 1; while (down[id]) id++; down[id] = { x, y, id }; await send('touchStart'); return id; }, moveTo = async (id, x, y) => { down[id].x = x; down[id].y = y; await send('touchMove'); }, lift = async id => { delete down[id]; await cdp.send('Input.dispatchTouchEvent', Object.keys(down).length ? { type: 'touchMove', touchPoints: Object.values(down) } : { type: 'touchEnd', touchPoints: [] }); };
  const st = () => H.ev(() => { const x = PAGE.hole3d.see(), S = x.S, b = S.get(S.cur); return { cur: S.cur, won: S.won, holes: S.holes, p: b.p, yaw: b.yaw, pit: b.pit, eye: S.eye().p, passN: S.passN, t: S.t, demo: !!x.demo, hist: S.hist.length, at: S.at }; }), key = async k => { const id = await press(...await H.at(`.h3-k[data-k="${k}"]`)); await H.wait(40); await lift(id); await H.wait(80); };
  const aim = async p => { for (let i = 0; i < 9; i++) { const s = await st(), d = p.map((v, i) => v - s.eye[i]); let y = (Math.atan2(d[0], -d[2]) - s.yaw) % (2 * Math.PI); if (y > Math.PI) y -= 2 * Math.PI; if (y < -Math.PI) y += 2 * Math.PI; const t = Math.atan2(d[1], Math.hypot(d[0], d[2])) - s.pit; if (Math.abs(y) + Math.abs(t) < .03) return true; const mx = Math.max(-230, Math.min(230, y / .0048)), my = Math.max(-150, Math.min(150, -t / .0042)), id = await press(660 - mx / 2, 330 - my / 2); await moveTo(id, 660, 330); await moveTo(id, 660 + mx / 2, 330 + my / 2); await lift(id); } return false; };
  const walk = async (f, ms = 25000) => { const id = await press(150, 600); await moveTo(id, 150, 520); let r = false; for (const e = Date.now() + ms; Date.now() < e;) { if (f(await st())) { r = true; break; } await H.wait(25); } await lift(id); await H.wait(150); return r; };
  await H.open('hole3d', 0); await H.wait(300); await H.shot('r1'); ok(await aim([16, 1, 3]), '右手拖著看四周'); await key('o'); let s = await st(); ok(s.holes.o && s.holes.o.p[0] === 16, '隔著玻璃開橘洞'); ok(await aim([0, 1, 3]), '轉身'); await H.shot('r1-white'); await key('b'); s = await st(); ok(s.holes.b && s.holes.b.p[0] === 0, '開藍洞'); await H.wait(300); await H.shot('r1-hole');
  ok(await walk(q => q.passN > 0), '左手推著走,穿過洞'); s = await st(); ok(s.p[0] > 12, '從另一邊出來:' + s.p); await H.shot('r1-out'); ok(await aim([11, .83, 5.4]) && await walk(q => q.at.a), '走到出口'); await key('w'); for (let i = 0; i < 20 && (await st()).cur !== 'b'; i++) await H.wait(100); ok((await st()).cur === 'b', '換黑斑鰻'); await H.wait(400);
  ok(await aim([16, .83, 3]) && await walk(q => q.passN > 1), '黑斑鰻也穿過洞'); ok(await aim([5, .83, 1.6]) && await walk(q => q.at.b || q.won), '黑斑鰻走到出口'); await page.waitForSelector('.win', { timeout: 15000 }); await H.wait(250); await H.look('過關'); await H.shot('win'); ok(await H.ev(() => T.hole3d.done[0] === 1), '記下過關'); await H.tap('.win .bt', 2); ok(await H.ev(() => PAGE.hole3d.see().L.i === 3), '下一間是第 4 間');
}

async function ui(page, ok, H) {
  await H.ev(() => { window.GLS = []; const f = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, o) { if (t === 'webgl' && window.NOGL) return null; const g = f.call(this, t, o); if (t === 'webgl' && g && !GLS.includes(g)) GLS.push(g); return g; }; });
  await H.ev(() => { T.hole3d.seen = {}; }); await H.open('hole3d'); await H.look('選房間'); await H.shot('menu'); ok(await page.locator('.h3-r').count() === 3, '3 間'); await H.tap('.h3-r', 0); await H.look('說明'); await H.wait(250); await H.shot('tell'); await H.tap('.mask .bt'); ok(!await page.locator('.mask').count(), '說明關掉');
  await H.ev(() => go('hole3d', 2)); await H.look('大小環說明'); await H.wait(250); await H.shot('tell-size'); await H.tap('.mask .bt');
  for (let i = 0; i < 3; i++) {
    await H.ev(i => go('hole3d', i), i); await H.wait(300); await H.look(`第 ${LV[i].i + 1} 間`); await H.shot('room' + LV[i].i); await H.tap('.h3-top .bt', 1);
    for (let k = 0; k < 3; k++) { await H.look(`第 ${LV[i].i + 1} 間提示 ${k + 1}`); const o = await H.ev(() => { const h = document.querySelector('.h3-h').getBoundingClientRect(), a = document.querySelector('.h3-i').getBoundingClientRect(); return [h.top >= a.bottom - 2, h.bottom < 540]; }); ok(o[0] && o[1], `提示蓋到別的東西 ${o}`); if (!k) await H.wait(500); await H.shot(`hint${LV[i].i + 1}-${k + 1}`); await H.tap('.h3-h .bt', 0); }
    ok(await H.ev(() => { const x = PAGE.hole3d.see(); return !!x.demo || !!x.S.holes.b || !!x.S.holes.o; }), '示範第一步'); let done = false; for (let k = 0; k < 150 && !done; k++) { await H.wait(100); done = await H.ev(() => { const x = PAGE.hole3d.see(); return !x.demo && !!(x.S.holes.b || x.S.holes.o); }); } ok(done, '示範會開好第一個洞再停');
    if (!i) { await H.tap('.h3-top .bt', 2); ok(await H.ev(() => !PAGE.hole3d.see().S.holes.b), '退一步'); }
  }
  await H.tap('.h3-top .bt', 3); ok(await H.ev(() => { const S = PAGE.hole3d.see().S; return !S.holes.b && !S.holes.o && !S.hist.length; }), '重來');
  // 電腦上的鍵盤、滑鼠
  await H.ev(() => go('hole3d', 0)); let a = await H.ev(() => PAGE.hole3d.see().S.get('a').p); await page.keyboard.down('w'); await H.wait(700); await page.keyboard.up('w'); let b = await H.ev(() => PAGE.hole3d.see().S.get('a').p); ok(b[0] > a[0] + .3, 'W 往前走'); await H.drag([[600, 300], [700, 300]]); ok(await H.ev(() => PAGE.hole3d.see().S.get('a').yaw) > 1.9, '滑鼠拖著看'); await page.keyboard.press('Tab'); await H.wait(500); ok(await H.ev(() => PAGE.hole3d.see().S.cur) === 'b', 'Tab 換鰻');
  // 換注音留在同一間
  await H.tap('.tb .zyb'); ok(await H.ev(() => PAGE.hole3d.see() && PAGE.hole3d.see().L.i === 0), '換注音,留在同一間'); await H.tap('.tb .zyb');
  // 進出 10 次:從頭到尾只用一個 WebGL 環境,動畫停掉
  await H.ev(() => { window.OLD = PAGE.hole3d.see(); }); for (let i = 0; i < 10; i++) { await H.ev(i => go('hole3d', i % 3), i); await H.wait(120); await H.ev(() => go('hall')); } const n = await H.ev(() => [GLS.length, new Set(GLS.filter(g => !g.isContextLost())).size, OLD.frames]); await H.wait(300); ok(n[1] === 1, `要過 ${n[0]} 次,應該是同一個環境,實際 ${n[1]} 個`); ok(await H.ev(() => OLD.frames) === n[2] && !await H.ev(() => PAGE.hole3d.see()), '離開後動畫停了');
  // 顯示卡中斷、沒有 WebGL
  await H.ev(() => go('hole3d', 1)); await H.ev(() => PAGE.hole3d.see().V.gl.getExtension('WEBGL_lose_context').loseContext()); await page.waitForSelector('.h3-bad'); await H.look('中斷'); await H.shot('lost'); await H.tap('.h3-bad .bt', 0); await H.wait(200); ok(await H.ev(() => PAGE.hole3d.see().frames > 0 && !document.querySelector('.h3-bad')), '再打開一次就好'); await H.ev(() => { NOGL = 1; go('hole3d', 0); }); ok(await page.locator('.h3-bad').count() === 1, '沒有 WebGL 有說明'); await H.look('沒有 WebGL'); await H.shot('nogl'); await H.tap('.h3-bad .bt', 0); ok(await H.ev(() => KIT.page) === 'hole', '改玩側面的版本'); await H.ev(() => { NOGL = 0; });
  // 準備到一半出錯(實機遇過全黑):要有「家」和「再打開一次」,再開就好
  await H.ev(() => { const P = WebGLRenderingContext.prototype, o = P.createProgram; P.createProgram = () => { P.createProgram = o; throw new Error('試'); }; go('hole3d', 1); }); ok(await H.ev(() => !!document.querySelector('.tbb.home') && !!document.querySelector('.h3-bad')), '準備失敗有說明、有家'); await H.tap('.h3-bad .bt', 0); await H.wait(300); ok(await H.ev(() => PAGE.hole3d.see().frames > 0 && PAGE.hole3d.see().L.i === 3), '再打開第 4 間就好');
  // 效能只記錄(電腦用軟體算圖)
  await H.ev(() => { go('hole3d', 0); const x = PAGE.hole3d.see(), p = HOLE3D.play(x.S, x.L.sol); while (p.i < 2) p.tick(); }); for (let i = 0; i < 120 && !await H.ev(() => PAGE.hole3d.see().mid); i++) await H.wait(100); console.log('  效能', await H.ev(() => { const x = PAGE.hole3d.see(); return `每格中位數 ${(x.mid || 0).toFixed(0)} 毫秒,解析度 ${x.q.toFixed(2)},${x.V.calls} 次 draw call`; })); await H.ev(() => go('hall'));
}
module.exports = async (page, ok, H) => { const w = process.env.H3D; if (!H.zy && (!w || w === 'rule')) rule(ok); if (!H.zy && (!w || w === 'play')) await play(page, ok, H); if (!w || w === 'ui') await ui(page, ok, H); };
