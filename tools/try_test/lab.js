// 鰻鰻實驗室:甲(自由實驗桌)、乙(動手做)、丙(機關挑戰)、規則。LAB=lab|make|gear|rule 只跑一段
module.exports = async (page, ok, H) => {
  const only = process.env.LAB, run = k => !only || only === k, st = () => H.ev(() => LABUI.v.st);
  const box = sel => page.locator(sel).first().boundingBox();
  const open = async (p, id) => { await H.open(p, id); await page.waitForTimeout(30); };
  const center = async sel => { const b = await box(sel); return [b.x + b.width / 2, b.y + b.height / 2]; };
  const ing = k => `.lb-ing[data-k="${k}"]`, mouth = (k, fx) => H.ev(([k, fx]) => LABUI.mouth(k, fx), [k, fx || 0]);
  // 抓起瓶子,從上面帶到杯口右上方(還沒倒),回傳杯口位置
  const lift = async (k, fx) => { await page.mouse.move(...await center(ing(k))); await page.mouse.down(); const m = await mouth(k, fx); await page.mouse.move(m.x + m.hw + 30, m.rim - 90, { steps: 4 }); return m; };
  const tip = async (m, deep = 1) => page.mouse.move(m.x + m.hw + 40 - (m.hw + 60) * deep, m.rim - 10 + 50 * deep, { steps: 4 });
  const putBack = async m => { await page.mouse.move(m.x + m.hw + 30, m.rim - 90, { steps: 4 }); await page.mouse.up(); await page.waitForTimeout(60); };
  // 抓瓶子倒到 target:離目標遠就傾斜倒,快到了放回去,改成一下一下點(每點一下固定加一小份)
  const pour = async (k, target) => {
    const g = await H.ev(k => { const g = LABUI.v.def.ings.find(g => g.k === k); return { q: g.int ? 1 : g.q, max: g.max, hold: !!g.hold }; }, k), now = async () => (await st())[k];
    if (target - await now() > 6 * g.q) {
      const goal = Math.min(target, g.max) - 5 * g.q, wait = () => page.waitForFunction(([k, t]) => LABUI.v.st[k] >= t, [k, goal], { polling: 'raf', timeout: 40000 });
      if (g.hold) { await page.mouse.move(...await center(ing(k))); await page.mouse.down(); await wait(); await page.mouse.up(); } else { const m = await lift(k); await tip(m); await wait(); await putBack(m); }
    }
    for (let i = 0; i < 400 && await now() < target - g.q / 2; i++) await H.tap(ing(k));
  };
  // 抓起小杯子倒進高杯子
  const pourCup = async k => { const n = (await st()).order.length, m = await lift(k); await tip(m); await page.waitForFunction(n => LABUI.v.st.order.length > n, n, { polling: 'raf', timeout: 8000 }); await putBack(m); };
  const slide = async (k, v) => { const c = await H.ev(k => LABUI.v.def.ctrls.find(c => c.k === k), k), b = await box(`.lb-sl[data-k="${k}"] .lb-tr`), y = b.y + b.height / 2; await H.drag([[b.x + b.width / 2, y], [b.x + b.width * (v - c.min) / (c.max - c.min), y]]); };
  const opt = (k, v) => H.tap(`[data-c="${k}=${v}"]`), act = k => H.tap(`[data-a="${k}"]`), again = () => H.tap('.lb-again');
  // 器材上的 SVG 座標 → 畫面座標
  const pt = async (x, y) => { const b = await box('.lb-cv'), [x0, y0, w, h] = await H.ev(() => LABUI.v.def.vb || [0, 0, 500, 560]), k = Math.min(b.width / w, b.height / h); return [b.x + (b.width - w * k) / 2 + (x - x0) * k, b.y + (b.height - h * k) / 2 + (y - y0) * k]; };
  const finger = async (list, steps = 1) => { const P = []; for (const p of list) P.push(await pt(...p)); await H.drag(P, steps); };
  const look = async () => { await page.waitForTimeout(250); return H.ev(() => ({ cv: document.querySelector('.lb-cv').innerHTML, info: document.querySelector('.lb-info').textContent })); };
  const stir = async () => {const L = []; for (let i = 0; i <= 90; i++) L.push([250 + 90 * Math.cos(i / 4), 420 + 80 * Math.sin(i / 4)]); await finger(L); };
  const fill = async o => { for (const [k, v] of Object.entries(o)) await pour(k, v); };

  if (run('rule')) {
    const R = await H.ev(() => { const L = LAB, s = g => L.soda(100, g); return { a: s(2), b: s(7), c: s(15), small: L.soda(400, 30, 500).over, bad: [], p: [L.pH(0, 0), L.pH(100, 0, 0), L.pH(0, 100, 100)] , ice: [L.ice(0).t, L.ice(60).t] }; });
    ok(Math.abs(R.a.gas - .6) < .05 && R.a.kind === 'low', '2 g 小蘇打約 0.6 L、還是酸的:' + R.a.gas);
    ok(Math.abs(R.b.gas - 2) < .1 && R.b.kind === 'ok', '7 g 剛好、約 2 L');
    ok(R.c.gas === R.b.gas && R.c.left > 7.5 && R.c.kind === 'high', '15 g 氣體一樣多,多的剩下');
    ok(R.small, '瓶子太小會滿出來');
    ok(Math.abs(R.p[0] - 7) < .1 && R.p[1] < 3 && R.p[2] > 7.8, 'pH:水 7、醋酸性、小蘇打水鹼性 ' + R.p);
    ok(R.ice[0] === 0 && R.ice[1] === -21.1, '冰加鹽最低 -21.1');
    const G = await H.ev(() => Object.entries(LAB.GEAR).flatMap(([g, ls]) => ls.map((l, i) => [g + (i + 1), LAB.check(g, i, l.ref).pass, LAB.check(g, i, l.bad).pass])));
    ok(G.length === 18, '18 小關'); ok(await H.ev(() => [0, 1, 2].every(k => [...Array(20).keys()].some(n => LAB.check('rocket', k, { w: .4, n: n + 1 }).pass))), '火箭照提示裝四成,三關都過得了'); G.forEach(([n, a, b]) => ok(a && !b, n + ' 參考解要過、錯解不過 ' + a + b));
  }

  if (run('lab')) {
    await open('lab'); ok(await page.locator('.lb-card').count() === 10, '10 個實驗'); ok(await H.ev(() => new Set([...document.querySelectorAll('.lb-pic')].map(s => s.innerHTML)).size) === 10, '每張卡片的圖不一樣'); await H.look('實驗目錄'); await H.shot('lab-menu');
    // 每個實驗:三種做法 → [kind, 做法]
    const E = {
      soda: ['low', 'ok', 'high'].map((k, i) => [k, async () => { await fill({ vin: 100, soda: [2, 7, 15][i] }); }]),
      cab: ['low', 'ok', 'high'].map((k, i) => [k, async () => { await fill([{ juice: 20, vin: 10 }, { juice: 20 }, { juice: 20, sw: 10 }][i]); }]),
      neu: ['low', 'ok', 'high'].map((k, i) => [k, async () => { await pour('sw', [4, 16, 40][i]); }]),
      layer: ['low', 'ok', 'high'].map((k, i) => [k, async () => { await fill([{ r: 20, y: 20 }, { r: 30, y: 8 }, { r: 8, y: 30 }][i]); await pourCup('pr'); await pourCup('py'); }]),
      xtal: ['low', 'ok', 'high'].map((k, i) => [k, async () => { await opt('kind', 'alum'); await slide('hot', 60); await pour('g', [5, 30, 75][i]); await act('cool'); }]),
      ice: ['low', 'ok', 'high'].map((k, i) => [k, async () => { await pour('salt', [6, 24, 45][i]); }]),
      yeast: ['low', 'ok', 'high'].map((k, i) => [k, async () => { await fill({ sugar: 10, y: 5 }); await slide('t', [10, 36, 65][i]); await act('wait'); }]),
      color: ['low', 'ok', 'high'].map((k, i) => [k, async () => { if (i === 0) await pour('r', 1); else if (i === 1) await fill({ r: 4, y: 4 }); else await fill({ r: 7, y: 6, b: 6 }); }]),
      scope: ['low', 'ok', 'high'].map((k, i) => [k, async () => { await pour('drops', [1, 3, 6][i]); await slide('focus', 62); }]),
      ink: ['low', 'ok', 'high'].map((k, i) => [k, async () => { await fill({ lemon: 10, w: 2 }); await finger([[120, 200], [200, 300], [300, 200]], 6); await pour('sec', [1, 5, 14][i]); }])
    };
    for (const [id, cases] of Object.entries(E)) {
      await H.ev(() => { T.lab = { note: {}, pts: {} }; }); await open('lab', id); const seen = [];
      for (const [kind, make] of cases) {
        await again(); await make(); const k = await H.ev(() => LABUI.v.def.read(LABUI.v.st).kind); ok(k === kind, `${id} 要做出 ${kind},得到 ${k} ${JSON.stringify(await st()).slice(0, 80)}`);
        seen.push(await look()); await H.look(id + '-' + kind); await H.shot(id + '-' + kind);
      }
      ok(new Set(seen.map(s => s.cv)).size === 3 && new Set(seen.map(s => s.info)).size === 3, id + ' 三種結果看起來要不一樣');
      const T1 = await H.ev(id => ({ n: Object.keys(T.lab.note).length, p: (T.lab.pts[id] || []).length }), id); ok(T1.n >= 3 && T1.p === 3, `${id} 記了筆記 ${T1.n}、圖上 ${T1.p} 點(做 3 次要 3 點)`);
      ok(await page.locator('.lb-pt').count() === 3, id + ' 圖上畫出 3 點');
      ok(await page.locator('.lb-safe').isVisible(), id + ' 看得到安全提醒');
      await H.tap('.lb-book'); ok(await page.locator('.lb-found:not(.no)').count() >= 3 && await page.locator('.lb-why').count() === 1, id + ' 筆記看得到原理'); await H.look(id + '-筆記'); await H.shot(id + '-note'); await H.tap('.wx');
      await again(); ok(await H.ev(() => { const d = LABUI.v.def, a = LABUI.v.st, b = d.init(); return JSON.stringify(a) === JSON.stringify(b); }), id + ' 倒掉重來');
    }
    // 倒的手感:點一下加一小份;抓起來越往杯子越斜、流越多,往回就停;放開回到桌上
    await open('lab', 'soda'); await H.tap(ing('vin')); const one = (await st()).vin; ok(one > 0 && one <= 3, '點一下只加一點:' + one);
    const amt = async () => (await st()).vin, rate = async () => { const a = await amt(); await page.waitForTimeout(500); return await amt() - a; };
    const held = () => H.ev(() => { const h = document.querySelector('.lb-held'); return h ? { t: +h.dataset.t, tf: h.getAttribute('transform') } : null; });
    const m = await lift('vin'); ok((await held()).t === 0 && await rate() === 0, '拿到杯口旁邊還不會倒');
    await tip(m, .3); const t1 = (await held()).t, r1 = await rate(); await H.shot('pour-little'); await tip(m, .9); const t2 = (await held()).t, r2 = await rate(); await H.shot('pour-half'); await H.look('倒到一半');
    ok(t1 > 0 && t2 > t1 && r2 > r1 * 1.5 && r1 > 0, `越往下越斜、流越多 ${t1} ${t2} ${r1.toFixed(1)} ${r2.toFixed(1)}`);
    const g = await H.ev(() => { const p = document.querySelector('.lb-stream').getAttribute('d').match(/-?[\d.]+/g).map(Number), mm = LABUI.mouth('vin'), h = document.querySelector('.lb-held').getAttribute('transform').match(/-?[\d.]+/g).map(Number); return { land: p.slice(-2), mm, cy: h[1] }; });
    ok(Math.abs(g.land[1] - g.mm.surf) < 40 && Math.abs(g.land[0] - g.mm.x) < g.mm.hw, '水柱落在液面上:' + JSON.stringify(g));
    ok(g.cy < m.rim - 10 + 50 * .9 - 50, '瓶子畫在手指上方');
    await page.mouse.move(m.x + m.hw + 70, m.rim - 40, { steps: 3 }); ok((await held()).t === 0 && await rate() === 0, '往回就停');
    await page.mouse.up(); await page.waitForTimeout(100); ok(!await held() && !await page.locator('.lb-ing.gone').count(), '放開瓶子回到桌上');
    // 從桌上直接橫過杯子(沒有從上面進來)不會倒
    const a0 = await amt(); await H.drag([await center(ing('vin')), [m.x, m.rim + 200], [m.x, m.rim + 60]], 4); ok(await amt() === a0, '沒從上面進來不會倒');
    // 泡沫湧出來、氣球一點一點鼓起來
    await again(); await pour('vin', 100); await opt('cap', 1500); await H.ev(() => { KIT.fast = 1; }); const gas0 = []; const mm = await lift('soda'); await tip(mm); await page.waitForTimeout(1300); await H.shot('foam-surge'); gas0.push(await H.ev(() => LABUI.v.show.gas)); await putBack(mm); await page.waitForTimeout(600); gas0.push(await H.ev(() => LABUI.v.show.gas)); ok(gas0[1] > gas0[0], '氣球一點一點鼓起來 ' + gas0); await H.ev(() => { KIT.fast = 20; }); await again(); await opt('cap', 500);
    await pour('vin', 200); await pour('soda', 14); ok((await look()).info.length > 0 && await H.ev(() => T.lab.note['soda:over'] === 1), '滿出來記進筆記');
    const n = await H.ev(() => Object.keys(T.lab.note).length); await H.tap('.lb-list'); await H.tap('.tb .home'); ok(await H.ev(() => KIT.page) === 'hall', '回到新作選單'); await open('lab', 'soda'); ok(await H.ev(() => Object.keys(T.lab.note).length) === n && (await st()).vin === 0, '離開再回來:筆記還在、桌面是新的');
    await H.ev(() => saveNow()); ok(await H.ev(() => JSON.parse(localStorage.getItem('try_save_v1')).lab.note['soda:over']) === 1, '筆記有存檔');
  }

  if (run('make')) {
    await H.ev(() => { T.make = { done: {} }; }); await open('make'); ok(await page.locator('.lb-card').count() === 4, '4 個成品'); await H.look('動手做目錄'); await H.shot('make-menu');
    const mixed = async o => { await fill(o); await stir(); ok((await st()).mix === 1, '攪勻了 ' + (await st()).mix); };
    const three = async (id, list, kindOf) => { const seen = []; for (const [kind, o, after] of list) { await again(); await mixed(o); if (after) await after(); const k = await H.ev(kindOf); ok(k === kind, `${id} 要做出 ${kind},得到 ${k} ${JSON.stringify(await st()).slice(0, 90)}`); seen.push(await look()); await H.look(id + '-' + kind); await H.shot(id + '-' + kind); } ok(new Set(seen.map(s => s.cv)).size === 3 && new Set(seen.map(s => s.info)).size === 3, id + ' 三種結果不一樣'); };
    const done = async id => ok(await H.ev(id => T.make.done[id] === 1, id), id + ' 成品做出來了');
    // 雪:太乾、太濕、剛好;太濕的補粉救回來
    await open('make', 'snow'); await three('snow', [['low', { p: 8, w: 100 }], ['high', { p: 4, w: 320 }], ['ok', { p: 8, w: 320 }]], () => { const s = LABUI.v.st; return LAB.snow(s.p, s.w).kind; }); await done('snow');
    await again(); await mixed({ p: 4, w: 320 }); await pour('p', 8); await stir(); ok(await H.ev(() => LABUI.v.def.made(LABUI.v.st)), '太濕補粉救得回來');
    await open('make', 'slime');
    const pull = () => finger([[250, 460], [250, 300], [250, 90]], 8), kindS = () => { const s = LABUI.v.st; return LAB.slime(s.glue, s.w, s.act, s.mix).kind; };
    await three('slime', [['low', { glue: 100, act: 2 }, pull], ['high', { glue: 100, act: 30 }, pull], ['ok', { glue: 100, act: 10 }, pull]], kindS); ok((await st()).best >= 30, '拉到 30 公分:' + (await st()).best); await done('slime');
    await again(); await mixed({ glue: 100, act: 10 }); await page.mouse.move(...await pt(250, 460)); await page.mouse.down(); await page.mouse.move(...await pt(250, 280), { steps: 6 }); await H.shot('slime-half'); await H.look('拉到一半'); await page.mouse.up(); ok((await look()).cv.includes('lbbc'), '碗裡的東西裁在碗裡');
    await again(); await mixed({ glue: 40, act: 12 }); await pull(); ok((await st()).test === 1 && (await st()).best < 30, '太硬一拉就斷'); await pour('glue', 120); await stir(); await pull(); ok((await st()).best >= 30, '太硬的加膠水救回來:' + (await st()).best);
    await again(); await mixed({ glue: 100, act: 2 }); await pull(); ok((await st()).best < 30, '太稀拉不到 30'); await pour('act', 10); await stir(); await pull(); ok((await st()).best >= 30, '太稀的加硼砂水救回來:' + (await st()).best);
    await open('make', 'oob');
    const fast = () => finger([[250, 200], [250, 470]], 1);
    const slow = async () => { await page.mouse.move(...await pt(250, 300)); await page.mouse.down(); for (let y = 320; y <= 480; y += 8) { await page.mouse.move(...await pt(250, y)); await page.waitForTimeout(40); } await page.mouse.up(); };
    const oobSeen = [];
    for (const [kind, o, hit] of [['low', { s: 100, w: 160 }, 'splash'], ['high', { s: 200, w: 90 }, 'crumb'], ['ok', { s: 150, w: 130 }, 'hard']]) { await again(); await mixed(o); await fast(); ok((await st()).hit === hit, `oob ${kind} 快打要 ${hit}:${(await st()).hit}`); oobSeen.push(await look()); await H.look('oob-' + kind); await H.shot('oob-' + kind); }
    ok(new Set(oobSeen.map(s => s.cv)).size === 3, 'oob 三種結果不一樣');
    ok(!(await H.ev(() => T.make.done.oob)), '只快打還不算完成'); await slow(); ok((await st()).hit === 'sink', '慢戳陷下去:' + (await st()).hit); await done('oob');
    await open('make', 'bub');
    const blow = async cm => { await page.mouse.move(...await pt(110, 150)); await page.mouse.down(); for (let x = 116; x <= 110 + cm * 9 + 3; x += 6) { await page.mouse.move(...await pt(x, 150)); await page.waitForTimeout(20); } await page.mouse.up(); };
    const kindB = () => { const s = LABUI.v.st; return LAB.bubble(s.w, s.soap, s.g).kind; };
    await three('bub', [['low', { w: 100, soap: 2 }, () => blow(8)], ['high', { w: 100, soap: 40 }, () => blow(14)], ['ok', { w: 100, soap: 11, g: 6 }, () => blow(22)]], kindB); await done('bub');
    await again(); await mixed({ w: 100, soap: 11, g: 6 }); await finger([[110, 150], [460, 150]], 1); ok((await st()).pop === 'fast', '拉太快會破');
    await H.tap('.lb-book'); await H.look('為什麼'); await H.tap('.wx');
    await again(); ok((await st()).w === 0, '重來'); await H.tap('.lb-list'); ok((await page.locator('.lb-card').first().textContent()).includes('✓'), '目錄看得到做出來過');
  }

  if (run('gear')) {
    await H.ev(() => { T.gear = { done: {} }; }); await open('gear'); ok(await page.locator('.lb-card').count() === 6, '6 個機關'); await H.look('機關目錄'); await H.shot('gear-menu');
    const lvl = async i => { await H.tap(`.lb-lv[data-lv="${i}"]`); };
    const pumps = async n => { await page.mouse.move(...await pt(409, 200)); await page.mouse.down(); for (let i = 0; i < n; i++) { await page.mouse.move(...await pt(409, 310), { steps: 3 }); await page.mouse.move(...await pt(409, 200), { steps: 3 }); } await page.mouse.up(); };
    const turns = async t => { await page.mouse.move(...await pt(340, 220)); await page.mouse.down(); const n = t / 10 * 16 + 3; for (let i = 1; i <= n; i++) await page.mouse.move(...await pt(250 + 90 * Math.cos(i * Math.PI / 8), 220 + 90 * Math.sin(i * Math.PI / 8))); await page.mouse.up(); };
    const SET = {
      rocket: async s => { await act('pour'); await pour('ml', Math.round(s.w * 60) * 10); await pumps(s.n); await act('go'); },
      circuit: async s => { await again(); await opt('par', s.par); if (s.R) await slide('R', s.R); for (let i = 0; i < 4; i++) for (let k = 0; k < (s.cells[i] === 1 ? 1 : s.cells[i] === -1 ? 2 : 0); k++) await finger([[81 + i * 110, 420]]); await act('go'); },
      magnet: async s => { await again(); await opt('n', s.n); await opt('core', s.core); await turns(s.t); await act('go'); },
      mirror: async s => { await again(); const m = await H.ev(() => LAB.GEAR.mirror[LABUI.v.lv].mirrors); for (let i = 0; i < m.length; i++) { const r = s.a[i] * Math.PI / 180, c = Math.cos(r), n = Math.sin(r), [x, y] = m[i]; await finger([[x + 40 * c, y + 40 * n], [x + 90 * c, y + 90 * n]], 3); } await act('go'); },
      prism: async s => { await again(); const a = await st(); await finger([[200, 420], [200 + (s.i - a.i) * 8, 420]], 6); const dx = s.d - a.d; await finger([[600, 600], [600 + dx, 600]], 6); await act('go'); },
      glass: async (s, l) => { await again(); const n = s.h.length; for (let i = 0; i < n; i++) { await finger([[480 - n * 110 + i * 220 + 110, 350]]); const h = async () => (await st()).h[i]; const d = s.h[i] - await h(), k = d > 0 ? 'add' : 'sub'; for (let j = 0; j < 300 && Math.abs(s.h[i] - await h()) > .003; j++) await H.tap(`.lb-ing[data-k="${k}"]`); } if (s.tune) for (const i of s.tune) await finger([[480 - n * 110 + i * 220 + 110, 350]]); await act('go'); }
    };
    await open('gear', 'rocket'); const bell = await H.ev(() => { const svg = document.querySelector('.lb-cv svg'), T = [...svg.querySelectorAll('text')].find(t => t.textContent === '5m'), y5 = +T.getAttribute('y') - 6, y10 = +[...svg.querySelectorAll('text')].find(t => t.textContent === '10m').getAttribute('y') - 6, b = +svg.querySelector('g[transform^="translate(180 "]').getAttribute('transform').match(/ ([\d.]+)/)[1]; return 5 + (y5 - b) / (y5 - y10) * 5; }); ok(Math.abs(bell - 6) < .1, '鈴畫在 6 公尺:' + bell);
    for (const [id, set] of Object.entries(SET)) {
      await open('gear', id);
      for (let i = 0; i < 3; i++) {
        await lvl(i); const l = await H.ev(([g, i]) => LAB.GEAR[g][i], [id, i]), passed = () => H.ev(([g, i]) => !!T.gear.done[g + i], [id, i]);
        await set(l.bad, l); ok(!(await passed()) && !(await H.ev(() => LABUI.v.st.res && LABUI.v.st.res.pass)), `${id}${i + 1} 直覺錯解不能過`);
        await set(l.ref, l); ok(await passed(), `${id}${i + 1} 參考解要過:${JSON.stringify(await st()).slice(0, 160)}`); await H.look(id + (i + 1)); await H.shot(id + (i + 1));
      }
      // 提示分三段,最後一段才擺好;重來;離開再回來
      await lvl(0); await again(); const init = JSON.stringify(await st()); await H.tap('.lb-hint'); await H.look(id + '-提示'); await H.tap('.wx'); ok(JSON.stringify(await st()) === init, id + ' 第一段提示不動手'); await H.tap('.lb-hint'); await H.tap('.wx'); await H.tap('.lb-hint'); ok(JSON.stringify(await st()) !== init || id === 'glass', id + ' 第三段才示範'); ok(!(await H.ev(() => LABUI.v.st.res)), id + ' 示範不替你按');
      await again(); ok(JSON.stringify(await st()) === init, id + ' 重來'); await H.tap('.lb-list'); await H.tap('.tb .home'); await open('gear', id); ok(await page.locator('.lb-lv.won').count() === 3, id + ' 回來還記得過關');
    }
  }
};
