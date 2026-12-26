// 史萊姆、人造雪(goo.js 的規則、goo_ui.js 的手勢)。GOO=rule|slime|snow 只跑一段
module.exports = async (page, ok, H) => {
  const only = process.env.GOO, run = k => !only || only === k, got = () => H.ev(() => Object.keys(T.make.goo).join());
  if (run('rule')) {
    await H.open('make');
    const r = await H.ev(() => {
      const { TRAY, FLOOR, CUP } = GOO, out = {};
      const slime = (a, n = 240) => { const s = new GOO.Slime(); for (let i = 0; i < n; i++) s.add(TRAY.a + 20 + Math.random() * (TRAY.b - TRAY.a - 40), FLOOR - 80 + Math.random() * 70); s.P.forEach(p => { p.a = a; }); for (let i = 0; i < 60; i++) s.step(); s.down(1, 512, 560); for (let i = 0; i < 160; i++) { s.move(1, 512 + Math.sin(i / 5) * 160, 545 + Math.cos(i / 3) * 32); s.step(); } s.up(1); for (let i = 0; i < 40; i++) s.step(); return s; };
      const pull = (a, v) => { const L = []; for (let k = 0; k < 3; k++) { const s = slime(a), I = s.P.filter(p => p.y > FLOOR - 90), x = I.reduce((t, p) => t + p.x, 0) / I.length; let c = s.P.reduce((b, p) => Math.hypot(p.x - x, p.y - 565) < Math.hypot(b.x - x, b.y - 565) ? p : b), y = 565, b = 0; s.down(1, c.x, y); for (let i = 0; i < 260 && y > 130; i++) { y -= v; s.move(1, c.x, y); s.step(); b = Math.max(b, s.len || 0); } L.push(Math.round(b)); } return L.sort((p, q) => p - q)[1]; };
      out.slow = pull(1, 3); out.fast = pull(1, 30); out.hard = pull(3, 3); out.glue = pull(0, 3);
      const s = slime(1); out.fly = s.P.filter(p => p.x < TRAY.a || p.x > TRAY.b).length; out.bad = s.P.some(p => !isFinite(p.x + p.y));
      s.P.forEach(p => { p.c = p.x < 512 ? [1, .2, .3] : [.2, .5, 1]; }); const sp = () => { const c = s.P.map(p => p.c[0]), m = c.reduce((a, b) => a + b, 0) / c.length; return Math.sqrt(c.reduce((a, b) => a + (b - m) ** 2, 0) / c.length); }; out.mix = [sp()]; for (let i = 0; i < 90; i++) s.step(); out.mix.push(sp()); s.down(1, 512, 560); for (let i = 0; i < 500; i++) { s.move(1, 512 + Math.sin(i / 9) * 210, 545 + Math.cos(i / 5) * 32); s.step(); if (i % 60 === 59) { s.up(1); s.down(1, 512 + Math.sin(i / 9) * 210, 560); } } out.mix.push(sp());
      let t = performance.now(); for (let i = 0; i < 200; i++) s.step(); out.ms = (performance.now() - t) / 200;
      const w = new GOO.Snow(); for (let i = 0; i < 230; i++) w.add(CUP.x + Math.random() * 120 - 60, FLOOR - 14 - Math.random() * 70); for (let i = 0; i < 60; i++) w.step(); const top = () => Math.min(...w.P.map(p => p.y)); out.snow = [w.vol]; for (let i = 0; i < 300; i++) { if (i < 200) w.water(CUP.x, 300); w.step(); } out.snow.push(w.vol); out.over = w.P.filter(p => Math.abs(p.x - CUP.x) > CUP.w / 2).length; t = performance.now(); for (let i = 0; i < 100; i++) w.step(); out.ms2 = (performance.now() - t) / 100;
      for (let i = 0; i < 500; i++) { if (i % 2) w.salt(CUP.x + Math.sin(i) * 80, 250); w.step(); } out.snow.push(w.vol); return out;
    }); console.log(JSON.stringify(r));
    ok(r.slow >= 20, '慢慢拉,拉得長:' + r.slow); ok(r.fast < r.slow / 2, '快快扯,一下就斷:' + r.fast); ok(r.hard < r.slow * .75, '硼砂太多,變硬拉不長:' + r.hard); ok(r.glue < r.slow, '沒有硼砂,抓不起來:' + r.glue);
    ok(r.fly < 12 && !r.bad, '在盤子裡揉不會灑出去:' + r.fly); ok(r.mix[1] > r.mix[0] * .7 && r.mix[2] < r.mix[1] * .8, '放著不會混勻,揉了才會:' + r.mix.map(v => v.toFixed(2)));
    ok(r.snow[1] > r.snow[0] * 4 && r.over > 20, '加水脹大、湧出杯子:' + r.snow.map(v => v | 0) + ',' + r.over); ok(r.snow[2] < r.snow[1] * .8, '撒鹽縮回去'); ok(r.ms < 6 && r.ms2 < 6, `每步夠快 ${r.ms.toFixed(1)} ${r.ms2.toFixed(1)}`);
  }
  const it = async k => { const b = await page.locator(`.gu-it[data-k="${k}"]`).boundingBox(); return [b.x + b.width / 2, b.y + 40]; }, sim = f => H.ev(f), wait = ms => page.waitForTimeout(ms);
  const names = async n => ok(await sim(() => [...document.querySelectorAll('.gu-it')].every(b => { const r = b.getBoundingClientRect(), t = b.querySelector('b').getBoundingClientRect(), z = [...b.querySelectorAll('b *')].map(e => e.getBoundingClientRect()); return t.width > 30 && t.height < 70 && z.every(q => q.left > r.left - 2 && q.right < r.right + 2 && q.top > t.top - 4 && q.bottom < t.bottom + 4); })), n + ' 架上的名字在框裡');
  const carry = async (k, x, y) => { await page.mouse.move(...await it(k)); await page.mouse.down(); await page.mouse.move(x, y, { steps: 5 }); };
  if (run('slime')) {
    await H.open('make'); await H.tap('.lb-card[data-id="slime"]'); await H.look('史萊姆'); await names('史萊姆'); ok(await sim(() => GOOUI.u.sim.P.length === 240 && GOOUI.u.view.cv.width > 100), '打開就有一灘膠水');
    await H.tap('.gu-it[data-k="act"]'); ok(await sim(() => GOOUI.u.sim.drops.length > 0 || GOOUI.u.sim.ratio > 0), '點一下加一點'); await wait(1200);
    await carry('act', 512, 440); await page.waitForFunction(() => GOOUI.u.sim.ratio > .8, null, { timeout: 30000 }); await page.mouse.move(512, 700); await wait(100); const a = await sim(() => GOOUI.u.held.t); await wait(200); ok(await sim(() => GOOUI.u.held.t) === a, '拿開就停'); await page.mouse.up(); ok(!await sim(() => GOOUI.u.held), '放開回到架上'); ok((await got()).includes('slimenet'), '記下「接成網子」');
    await sim(() => { const s = GOOUI.u.sim; window._n = 0; s.down(1, 400, 560); s.down(2, 620, 560); window._n = [...s.F.values()].map(f => f.g.length); s.up(1); s.up(2); }); ok(await sim(() => _n.every(n => n > 0)), '兩根手指各抓各的 ' + await sim(() => _n.join()));
    await page.mouse.move(512, 560); await page.mouse.down(); for (let y = 560; y > 250; y -= 10) { await page.mouse.move(512, y); await wait(30); } ok(await sim(() => [...GOOUI.u.sim.F.values()][0].g.length > 0), '抓著往上拉'); await H.look('拉長'); await H.shot('slime'); await page.mouse.up(); ok(await sim(() => GOOUI.u.sim.F.size === 0), '放開就不抓');
    await H.tap('.lb-book'); ok(await page.locator('.lb-found').count() === 5, '5 個發現'); await H.look('史萊姆發現'); await H.tap('.wx');
    await H.tap('.lb-again'); ok(await sim(() => GOOUI.u.sim.ratio === 0), '重新來'); await H.tap('.lb-list'); ok((await page.locator('.lb-card[data-id="slime"]').textContent()).includes('✓'), '目錄打勾'); ok(await sim(() => GOOUI.u === null), '離開就停'); await H.open('make', 'slime'); ok(await sim(() => document.querySelectorAll('.gu-c').length === 1 && !GOOUI.u.view.cv.getContext('webgl').isContextLost()), '再打開畫得出來');
  }
  if (run('snow')) {
    await H.open('make', 'snow'); await H.look('人造雪'); await names('人造雪'); const v0 = await sim(() => GOOUI.u.sim.vol); await carry('w', 420, 330); await page.waitForFunction(v => GOOUI.u.sim.vol > v * 4, v0, { timeout: 30000 }); await H.shot('snow'); await page.mouse.up(); ok((await got()).includes('snowgrow'), '記下「會吸水脹大」');
    await H.tap('.gu-cup'); ok(await sim(() => !GOOUI.u.sim.cup), '拿走杯子'); await wait(500);
    const [x, y] = await sim(() => { const p = GOOUI.u.sim.P.reduce((a, b) => b.y < a.y ? b : a); return [p.x, p.y + 25]; }); await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(700, 480, { steps: 15 }); await wait(200); ok(await sim(() => GOOUI.u.sim.B.length > 0), '抓一把變雪球'); await page.mouse.up(); await wait(700);
    const b = await sim(() => { const b = GOOUI.u.sim.B[0]; return b && [b.x, b.y]; }); if (b) { await carry('eye', b[0], b[1] + 40); await page.mouse.up(); await wait(100); ok(await sim(() => GOOUI.u.sim.B.some(b => b.deco.length)), '眼睛黏在雪球上'); } else ok(false, '雪球放下後還在');
    const v1 = await sim(() => GOOUI.u.sim.vol); await carry('s', 420, 400); await page.waitForFunction(v => GOOUI.u.sim.vol < v * .9, v1, { timeout: 30000 }); await page.mouse.up(); await H.look('撒鹽'); await H.tap('.lb-book'); ok(await page.locator('.lb-found').count() === 6, '6 個發現'); await H.look('雪的發現'); await H.tap('.wx');
  }
};
