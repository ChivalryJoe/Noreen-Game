/* 小鎮打工:告示、聊天、求救的規則;街道、告示牌、小本子;13 件工作都用手指做到最後(每件至少一種結局,判斷式另外查全部的結局) */
const ID = ['move', 'pack', 'craft', 'plate', 'window', 'groom', 'party', 'granny', 'lost', 'fire', 'store', 'gas', 'juice'];
const ONLY = (process.env.TOWN || '').split(',').filter(Boolean), on = k => !ONLY.length || ONLY.includes(k);      // 只跑一部分:TOWN=fire,juice node tools/try_test.js town
module.exports = async (page, ok, H) => {
  const m = page.mouse, ev = H.ev, T = f => ev(f), look = async n => { await H.wait(230); await H.look(n); await H.shot(n.replace(/[^\w\u4e00-\u9fff-]/g, '')); };
  const until = async (f, a, ms = 20000) => page.waitForFunction(f, a, { timeout: ms, polling: 40 }).then(() => true).catch(() => false), has = (s, ms) => until(s => !!document.querySelector(s), s, ms), txt = s => ev(s => { const e = document.querySelector(s); return e ? e.textContent : ''; }, s);
  const box = s => ev(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }, s), mid = async s => { const b = await box(s); return [b[0] + b[2] / 2, b[1] + b[3] / 2]; }, tapAt = p => H.drag([p, p], 1);
  const start = async (job, o = {}) => { await H.open('town', { job, from: 'book', ...o }); await H.wait(120); };
  // 做完:結果卡 → 三選一 → 回到街上。回傳結局
  let first = 1; const end = async (job, want) => {
    const y = await has('.rs .rsb', 25000); ok(y, `${job}:有做到最後${want ? `(${want})` : ''}`); if (!y) { await H.shot('stuck-' + job); return ''; } const L = await ev(() => T.town.last); ok(L.j === job && await ev(j => T.town.done[j] > 0, job), `${job}:記下剛做完的事`); const e = L.e; if (want) ok(want.split('|').includes(e), `${job}:結局應該是 ${want},結果 ${e}`); await look(`${job}-結果-${e}`);
    await H.tap('.rs .rsb .bt'); await H.wait(150); const n = await page.locator('.mask .ch').count(); ok(n === 3, `${job}:謝禮有三份 ${n}`); if (first) await look('謝禮'); const k = first++ % 3, b0 = await ev(() => [T.money, JSON.stringify(T.bag)]); await H.tap('.mask .ch', k); await H.wait(160); const b1 = await ev(() => [T.money, JSON.stringify(T.bag)]); ok((b1[0] !== b0[0]) !== (b1[1] !== b0[1]), `${job}:只拿到一份謝禮`); ok(await has('.tst .tw,.scr .tw', 3000), `${job}:做完回到街上`); return e;
  };

  const rub = async (pts, st = 10) => { await m.move(...pts[0]); await m.down(); for (const p of pts.slice(1)) await m.move(...p, { steps: st }); await m.up(); }, zig = (x0, y0, x1, y1, n) => Array.from({ length: n * 2 }, (_, i) => [((i + 1) >> 1) % 2 ? x1 : x0, y0 + (y1 - y0) * (i >> 1) / (n - 1)]);

  const see = async s => { for (let i = 0; i < 12; i++) { const b = await box(s), x = b[0] + b[2] / 2; if (x > 150 && x < 870) return [x, b[1] + b[3] / 2]; await H.drag([[512, 690], [512 + Math.max(-400, Math.min(400, 512 - x)), 690]]); await H.wait(350); } return mid(s); };

  /* ---------- 規則 ---------- */
  const R = await ev(() => {
    const r = PAGE.town.rules, o = {}, b = d => r.board(d); o.three = true; o.rep = true; const seen = new Set(); for (let d = 1; d < 80; d++) { const a = b(d), p = b(d + 1); if (new Set(a).size !== 3) o.three = false; if (a.some(x => p.includes(x))) o.rep = false; a.forEach(x => seen.add(x)); if (JSON.stringify(a) !== JSON.stringify(b(d))) o.three = false; const s = r.sosOf(d), q = r.askOf(d); if (!s || a.includes(s) || a.includes(q) || s === q) o.trig = d; }
    o.all = seen.size; o.jobs = r.ORDER.slice(); o.bad = r.ORDER.filter(i => { const j = r.JOB[i], E = Object.values(j.ends); return !j.run || E.length < 3 || E.some(e => !e.t || !e.r || !e.m) || !j.bill.length || !j.asks.length || !j.whos.every(w => NPC[w]) || j.food.some(f => !ITEM[f] || ITEM[f].k !== 'food') || j.mat.some(f => !ITEM[f] || ITEM[f].k !== 'mat'); });
    const L = new Set(); Object.values(r.FOLK).forEach(f => f.p.forEach(t => L.add(t))); Object.values(r.JOB).forEach(j => { j.asks.forEach(t => L.add(t)); (j.sos || []).forEach(t => L.add(t)); Object.values(j.ends).forEach(e => L.add(e.m)); }); [r.WEARL, r.GOSSIP, ...Object.values(r.SEEW)].flat().forEach(t => L.add(t)); o.lines = L.size; o.pers = Object.keys(r.FOLK).length; o.dup = [...L].length;
    o.gift = r.ORDER.every(i => { const g = r.gifts(i); return g.length === 3 && g[0].it.length === 2 && g[1].it.length === 2 && g[2].cash > 0; }); o.NK = r.NK; o.out = [1, 2, 3, 4, 5].map(d => r.outOf(d).length); return o;
  });
  ok(R.three, '告示每天 3 張、不重複、同一天看都一樣'); ok(R.rep, '告示不和前一天重複'); ok(!R.trig, '求救、聊天和告示是不同的事 ' + R.trig); ok(R.all === 13, '13 件工作都會出現在告示牌 ' + R.all); ok(R.jobs.length === 13 && ID.every(i => R.jobs.includes(i)), '小本子有 13 件'); ok(!R.bad.length, '每件工作的資料都齊(3 種以上結局):' + R.bad); ok(R.lines >= 60, '對話超過 60 句 ' + R.lines); ok(R.gift, '謝禮三份'); ok(R.out.every(n => n >= 8 && n <= 9), '街上有 8～9 位居民 ' + R.out);
  const Z = await ev(() => {      // 結局的判斷式:每一種都到得了
    const r = PAGE.town.rules, o = {}, P = r.mvPlan(0, 0, 0), mv = (b, s, c, l = [600, 200]) => r.moveEnd([['bed', 1, ...b], ['sofa', 1, ...s], ['cab', 1, ...c], ['lamp', 0, ...l], ['plant', 0, 900, 700]].map(([k, r, x, y]) => ({ k, r, x, y })), P);
    o.move = [mv([330, 230], [760, 640], [940, 200]), mv([330, 230], [930, 500], [600, 640]), mv([600, 250], [730, 260], [840, 260]), mv([330, 230], [760, 640], [940, 200], [365, 400])]; const b = (k, x, y, q = 0) => ({ k, r: q, x, y });
    o.pack = [r.packEnd([b('stone', 0, 0), b('ball', 2, 0), b('glass', 3, 0)]), r.packEnd([b('cake', 0, 0), b('stone', 0, 1)]), r.packEnd([b('rug', 0, 0), b('coat', 0, 1), b('stone', 0, 3), b('books', 3, 2)]), r.packEnd([b('stone', 0, 0), b('ball', 4, 0)])].map(q => q.e);
    o.plate = [{ face: 1 }, { lots: 1 }, { few: 1 }, { tidy: 1 }, {}].map(r.plateEnd); o.lost = [{ wrong: 2 }, { wrong: 0, song: 1 }, { wrong: 0 }, { wrong: 1 }].map(r.lostEnd); o.fire = [{ kind: 'smoke' }, { cough: 0 }, { cough: 1, miss: 0 }, { cough: 1, miss: 1 }].map(r.fireEnd); o.party = [r.partyEnd([], 2), r.partyEnd(Array(4).fill({ k: 'balloon' }), 0), r.partyEnd(Array(3).fill({ k: 'cake' }), 0), r.partyEnd([], 0)];
    o.granny = [{ cat: 1 }, { left: 3 }, { left: 0, drop: 0 }, { left: 1, drop: 2 }].map(r.grannyEnd); o.gas = [{ foam: .5 }, { foam: 0, dirt: .9, ink: 900 }, { foam: 0, dirt: 0, water: .6 }, { foam: 0, dirt: 0, water: 0 }].map(r.gasEnd); o.juice = [{ kinds: 5, a: 1, b: 1 }, { kinds: 1, a: 9, b: 1 }, { kinds: 1, a: 0, b: 9 }, { kinds: 2, a: 4, b: 6 }].map(r.juiceEnd); o.store = [{ warm: 1 }, { warm: 0, tower: 3 }, { warm: 0, tower: 0, inv: 1 }, { warm: 0, tower: 0, inv: 0 }].map(r.storeEnd);
    o.window = [r.winEnd({ props: [], light: 1, bg: 'plain' }), r.winEnd({ props: Array(6).fill({ k: 'teddy' }), light: 0, bg: 'plain' }), r.winEnd({ props: [{ k: 'teddy' }], light: 0, bg: 'plain' })]; o.lh = 0; for (let i = 0; i < 200; i++) { const L = r.lostHouses(), t = L.find(h => h.ok); if (L.filter(h => h.d === t.d && h.s === t.s && h.m === t.m).length !== 1) o.lh++; } o.keys = Object.fromEntries(r.ORDER.map(i => [i, Object.keys(r.JOB[i].ends)])); return o;
  });
  const okE = (j, n) => { const s = new Set(Z[j]); ok([...s].every(e => Z.keys[j].includes(e)) && s.size >= n, `${j}:${n} 種結局都到得了 ${Z[j]}`); }; [['move', 4], ['pack', 4], ['plate', 5], ['lost', 4], ['fire', 4], ['party', 4], ['granny', 4], ['gas', 4], ['juice', 4], ['store', 4], ['window', 3]].forEach(a => okE(...a)); ok(!Z.lh, '找家:一定只有一間三個線索都對');
  const I = await ev(() => { const old = T.town; T.town = { done: { move: 2 } }; PAGE.town.init(); const a = T.town.done.move === 2 && !!T.town.works && !!T.town.rel && Array.isArray(T.town.said); T.town = undefined; PAGE.town.init(); const b = !!T.town.done; T.town = old; return a && b; }); ok(I, '舊存檔會補上缺的欄位');

  /* ---------- 街道 ---------- */
  if (on('street')) {
  await ev(() => { T.town.seen.town = 1; T.wear.bear = { neck: { id: 'x1', type: 'scarf', n: '晚安圍巾', c: ['#f29a94', '#fffaf0', '#ffd24d'], pat: 'stripe', deco: [] } }; }); await H.open('town'); await H.wait(500); await look('街道左');
  ok(await page.locator('.fk').count() >= 8, '街上有居民'); const v0 = await ev(() => PAGE.town.rules.street().F.map(f => f.x)); await H.wait(1500); const v1 = await ev(() => PAGE.town.rules.street().F.map(f => f.x)); ok(v1.some((x, i) => Math.abs(x - v0[i]) > 8), '居民會自己走動');
  const px = () => ev(() => document.querySelector('[data-b=board]').getBoundingClientRect().x); const a0 = await px(); await H.drag([[800, 660], [300, 660]]); await H.wait(300); ok(await px() < a0 - 200, '街景可以拖'); await look('街道中'); await H.drag([[900, 660], [100, 660]]); await H.drag([[900, 660], [100, 660]]); await H.wait(500); await look('街道右');
  
  await tapAt(await see('[data-b=board]')); ok(await page.locator('.nt').count() === 3, '告示牌有 3 張'); await look('告示牌'); await ev(() => document.querySelector('.mask .wx,.mask .x') && document.querySelector('.mask .wx,.mask .x').click()); await H.wait(150); await H.open('town'); await H.wait(200);
  await tapAt(await see('[data-b=book]')); ok(await page.locator('.bkj').count() === 13, '小本子有 13 件'); await look('小本子'); await H.tap('.bkj', 0); await H.wait(200); ok(await has('.jb', 2000), '從小本子開始工作'); await H.tap('.jbk'); await H.wait(250); ok(await page.locator('.fk').count() >= 8, '可以回街上');
  // 聊天(戴著她做的飾品、她幫過忙,都會提到)
  await ev(() => { const s = PAGE.town.rules.street(), f = s.F.find(f => f !== s.fa && f !== s.fs && f !== s.fh); s.cam(f.x - 512); s.chat(f); }); await H.wait(150); ok(await has('.tk', 2000), '點居民可以聊天'); await look('聊天'); await H.talk([0, 1, 1]); await H.wait(150);
  const say = await ev(async () => { const s = PAGE.town.rules.street(), o = { ask: !!s.fa, sos: !!s.fs, hurt: !!s.fh }; o.icon = document.querySelectorAll('.need .hlp').length; return o; }); ok(say.ask && say.sos, '有人會請她幫忙、有人在求救'); ok(say.icon >= 1, '求救的人頭上有圖示');
  await ev(() => { const s = PAGE.town.rules.street(); s.cam(s.fs.x - 512); s.chat(s.fs); }); await H.wait(150); await look('求救'); await H.talk([0], 3); ok(await has('.jb', 3000), '答應求救就開始工作'); await H.talk([], 2); await H.open('town', { x: 1 }); await H.wait(200);
  const cl = await ev(async () => { const p = PAGE.clinic; PAGE.clinic = undefined; go('town', { x: 1 }); await new Promise(r => setTimeout(r, 150)); const no = !PAGE.town.rules.street().fh; let got = null; PAGE.clinic = { t: '診所', open(sc, a) { got = a; } }; T.town.hurt = 0; go('town', { x: 1 }); await new Promise(r => setTimeout(r, 150)); const s = PAGE.town.rules.street(), h = s.fh; if (h) s.chat(h); await new Promise(r => setTimeout(r, 200)); const b = document.querySelectorAll('.tk .tko .bt')[0]; if (b) b.click(); else { document.querySelector('.tk') && document.querySelector('.tk').click(); await new Promise(r => setTimeout(r, 200)); const c = document.querySelectorAll('.tk .tko .bt')[0]; c && c.click(); } await new Promise(r => setTimeout(r, 300)); PAGE.clinic = p; return { no, got, h: h && [h.id, h.hurt] }; });
  ok(cl.no, '沒有診所時不出現受傷的居民'); ok(cl.got && cl.got.back === 'town' && cl.got.npc === cl.h[0] && cl.got.id === cl.h[1], '受傷的居民會帶去診所 ' + JSON.stringify(cl)); await ev(() => { T.town.hurt = 1; });
  }

  /* ---------- 1 搬家 ---------- */
  if (on('move')) {
  await start('move', { fx: 0, fy: 0, off: 0, who: 'rabbit' }); await look('搬家'); const fur = k => mid(`.fur[data-k=${k}]>div`), rot = k => ev(k => +(/rotate\((\d+)/.exec(document.querySelector(`.fur[data-k=${k}]>div`).style.transform) || [0, 0])[1] / 90, k);
  const mvIn = async (k, big, to) => { if (big && await rot(k) % 2) await tapAt(await fur(k)); let p = await fur(k); await H.drag([p, [118, p[1]], [118, 625], [385, 625], [385, 600]], 14); if (big) { await tapAt(await fur(k)); p = await fur(k); } else p = await fur(k); await H.drag([p, [365, 600], [365, 330], ...to], 14); };
  await mvIn('sofa', 1, [[760, 330], [760, 640]]); await mvIn('cab', 1, [[930, 330], [930, 210]]); await mvIn('lamp', 0, [[600, 330], [600, 190]]); await mvIn('plant', 0, [[600, 330], [650, 700]]); await mvIn('bed', 1, [[330, 230]]); await look('搬家好了'); ok(await has('.jgo', 1500), '家具都搬進去了'); if (await has('.jgo', 100)) { await H.tap('.jgo'); await end('move', 'dance'); ok(await ev(() => !!T.town.works.home && !!document.querySelector('.tbw')), '新家看得到'); }
  }

  /* ---------- 2 裝箱 ---------- */
  if (on('pack')) {
  const pack = async (set, want) => {
    await start('pack', { set, who: 'otter' }); if (!set || set.length > 3) await look('裝箱'); const N = await page.locator('.bx').count();
    const od = await ev(() => [...document.querySelectorAll('.bx')].map((e, i) => [i, parseFloat(e.style.width) * parseFloat(e.style.height)]).sort((a, b) => b[1] - a[1]).map(q => q[0])); for (const [n, i] of od.entries()) for (let c = set ? n * 3 : 0; c < 7; c++) { const b = await ev(i => { const e = document.querySelectorAll('.bx')[i], r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, parseFloat(e.style.width), parseFloat(e.style.height)]; }, i); await H.drag([[b[0], b[1]], [332 + c * 74 + b[2] / 2, 566 - 4 * 74 + b[3] / 2]], 6); await H.wait(320); if (await ev(i => new DOMMatrix(document.querySelectorAll('.bx')[i].style.transform).e > 320, i)) break; }
    if (!set) await look('裝好了'); ok(await has('.jgo', 1500), '箱子都放得進去'); if (!await has('.jgo', 50)) return; await H.tap('.jgo'); await end('pack', want);
  };
  await pack(null); await pack(['stone', 'ball'], 'bounce');
  }

  /* ---------- 3 飾品、4 擺盤:手作棚、農場的視窗各自有測試,這裡查有沒有接好 ---------- */
  if (on('craft')) {
  await start('craft', { who: 'cat', wish: 0 }); await H.talk(); await look('設計飾品'); const cr = await ev(async () => { const C = CRAFT.open; let a = null; CRAFT.open = o => { a = Object.keys(o); setTimeout(() => o.done(null), 20); }; document.querySelector('.crb .bt').click(); await new Promise(r => setTimeout(r, 200)); const again = !!document.querySelector('.crb .bt'); CRAFT.open = o => { const i = { id: 'zz', type: 'crown', n: '星星頭冠', c: ['#ffd24d', '#fffaf0', '#f29a94'], pat: 'star', deco: [{ k: 'star', c: '#ffd24d' }, { k: 'star', c: '#ffd24d' }, { k: 'heart', c: '#f29a94' }] }; T.craft.push(i); setTimeout(() => o.done(i), 20); }; document.querySelector('.crb .bt').click(); await new Promise(r => setTimeout(r, 60)); CRAFT.open = C; return { a, again }; }); ok(cr.a.includes('done') && cr.a.includes('who') && cr.again, '手作桌打開、關掉都接得好'); await end('craft'); ok(await ev(() => Object.values(T.wear.cat || {}).some(i => i.id === 'zz')), '做好的真的戴在身上');
  await start('craft', { who: 'dog' }); await H.talk(); await H.tap('.crb .bt', 0); await H.wait(250); ok(await page.locator('.mask').count() > 0, '真的會打開手作桌'); await H.open('town', { x: 1 });
  await start('plate', { who: 'bear' }); await H.talk(); await look('擺盤'); await H.tap('.crb .bt', 0); await H.wait(300); ok(await page.locator('.mask,.fsub').count() > 0, '真的會打開擺盤'); await ev(() => document.querySelectorAll('.fsub').forEach(e => e.remove())); await H.open('town', { x: 1 });
  await start('plate', { who: 'bear' }); await H.talk(); await ev(() => { window.__P = window.PLATE; window.PLATE = undefined; }); await H.tap('.crb .bt', 0); await H.wait(200); const mp = await box('.mpp'), put = async (i, u, v) => { const e = await ev(i => { const r = document.querySelectorAll('.mpi')[i].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, i); await H.drag([e, [mp[0] + mp[2] * u, mp[1] + mp[3] * v]]); }; await put(0, .36, .35); await put(0, .64, .35); await put(1, .5, .7); await look('擺盤中'); await H.tap('.mcg .bt'); await ev(() => { window.PLATE = window.__P; }); await end('plate', 'face');
  }

  /* ---------- 5 櫥窗 ---------- */
  if (on('window')) {
  await start('window', { who: 'cat' }); await look('櫥窗背景'); const th = await ev(() => { document.querySelectorAll('.wb1')[1].click(); return document.querySelector('.wb1.on').dataset.k; }); await H.tap('.wnt button', 1); await look('櫥窗模特兒'); await H.tap('.wb2', 2); await H.tap('.wnt button', 2); await look('櫥窗道具'); const F = await box('.wnf');
  for (let i = 0; i < 6; i++) { const p = await ev(i => { const r = document.querySelectorAll('.wnp .pr')[i].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, i); await H.drag([p, [F[0] + F[2] * (.12 + i * .15), F[1] + F[3] * .75]]); } ok(await page.locator('.wpr').count() === 6, '道具拖得進櫥窗'); await H.tap('.wnt button', 3); await H.tap('.lt', 1); await look('櫥窗燈光'); await H.tap('.jgo'); await end('window', 'crowd|theme'); ok(th && await ev(() => T.town.works.window.props.length === 6), '櫥窗會留著');
  }

  /* ---------- 6 寵物 ---------- */
  if (on('groom')) {
  await start('groom', { who: 'granny', sp: 'dog' }); await look('寵物'); await rub(zig(340, 150, 690, 560, 6)); await look('寵物泡泡'); await H.tap('.gtl [data-k=rinse]'); await rub(zig(300, 130, 730, 600, 8)); await H.tap('.gtl [data-k=blow]'); for (let k = 0; k < 3; k++) for (let y = 130; y < 600; y += 60) await rub([[280, y], [760, y]], 12); await look('寵物吹風'); ok(await has('.jgo', 1500), '寵物可以完成'); await H.tap('.jgo'); await end('groom'); ok(await ev(() => !!T.town.works.pet), '寵物會跟著主人');
  await start('groom', { who: 'dog' }); await H.tap('.gtl [data-k=tie]'); for (const [x, y] of [[512, 130], [400, 180], [620, 180], [360, 300], [660, 300], [370, 430], [650, 430], [420, 540], [600, 540]]) await tapAt([x, y]); await look('寵物綁緞帶'); if (await has('.jgo', 800)) { await H.tap('.jgo'); await end('groom', 'bouquet|puff|wind|short|wild'); } else ok(false, '綁緞帶以後可以完成');
  }

  /* ---------- 7 生日會 ---------- */
  if (on('party')) {
  await start('party', { who: 'squirrel', star: 'otter' }); await look('生日會'); for (let i = 0; i < 6; i++) { const p = await ev(i => { const L = document.querySelectorAll('.pti'), r = L[i % L.length].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, i % 4 === 3 ? 0 : i); await H.drag([p, [230 + i * 110, 230 + (i % 2) * 90]], 4); } await look('生日會擺好'); ok(await has('.jgo', 1500), '擺 4 個以上就可以開始'); await H.tap('.jgo'); ok(await has('.psw', 5000), '有燈的拉繩'); await H.shot('生日會關燈'); await H.tap('.psw'); await end('party'); ok(await ev(() => !!T.town.works.party), '公園的彩旗會留著');
  await start('party', { who: 'dog', star: 'bear' }); { const p = await mid('.pti'); await m.move(...p); await m.down(); await m.move(500, 260, { steps: 4 }); await until(() => false, 0, 5200); await m.up(); for (let i = 0; i < 4; i++) { const q = await mid('.pti'); await H.drag([q, [260 + i * 120, 300]], 4); } if (await has('.jgo', 1500)) { await H.tap('.jgo'); await has('.psw', 5000); await H.tap('.psw'); await end('party', 'pretend|float'); } }
  }

  /* ---------- 8 陪奶奶 ---------- */
  if (on('granny')) {
  await start('granny', { who: 'granny' }); await H.talk(); await look('奶奶選路'); await H.tap('.rds button', 0); await H.wait(200); await look('奶奶上坡'); await m.move(760, 560); await m.down(); const g1 = await has('.rs .rsb', 45000); await m.up(); ok(g1, '山坡走得到家'); await end('granny');
  await start('granny', { who: 'granny', road: 'park' }); await m.move(640, 560); await m.down(); const near = await until(() => { const e = document.querySelector('.gca'); return e && e.getBoundingClientRect().x < 640; }, 0, 30000); await m.up(); ok(near, '公園有貓咪'); await H.wait(300); await look('奶奶貓咪'); for (let i = 0; i < 3; i++) { if (await has('.gca', 50)) await tapAt(await mid('.gca')); await H.wait(120); } ok(await has('.gcr', 1500), '貓咪坐上車'); await m.move(700, 560); await m.down(); await has('.rs .rsb', 45000); await m.up(); await end('granny', 'cat');
  await start('granny', { who: 'granny', road: 'shop' }); await m.move(620, 560); await m.down(); await H.wait(2500); await H.shot('奶奶紅綠燈'); await has('.rs .rsb', 60000); await m.up(); await end('granny');
  }

  /* ---------- 9 找家 ---------- */
  if (on('lost')) {
  const HS = [{ d: 'red', s: 'tree', m: 'bread', ok: 1 }, { d: 'red', s: 'pots', m: 'bread' }, { d: 'blue', s: 'tree', m: 'bread' }, { d: 'green', s: 'pond', m: 'soap' }], lost = async (L, talk, taps, want) => { await start('lost', { who: 'bun', houses: L }); await H.wait(100); await H.talk([talk]); await H.wait(150); await H.talk([]); if (want === 'hero') await look('找家'); for (const i of taps) { const p = await see2(i); await tapAt(p); ok(await has('.lsb', 6000), '走到門口聞得到味道'); if (want === 'hero') await look('找家門口'); await H.tap('.lsb .bt', 0); await H.wait(400); await H.talk(); await H.wait(300); } await end('lost', want); };
  const see2 = async i => { for (let k = 0; k < 8; k++) { const b = await ev(i => { const r = document.querySelectorAll('.lsh')[i].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, i); if (b[0] > 60 && b[0] < 960) return b; await H.drag([[512, 700], [512 + Math.max(-400, Math.min(400, 512 - b[0])), 700]]); } return [512, 300]; };
  await lost(HS, 0, [0], 'hero'); await lost(HS, 2, [0], 'song'); await lost(HS, 1, [1, 2, 0], 'parade'); await lost(HS, 0, [3, 0], 'treat');
  }

  /* ---------- 10 冒煙 ---------- */
  if (on('fire')) {
  const fire = async (kind, low, wrong, want) => {
    await start('fire', { who: 'pigchef', kind }); await H.wait(100); await H.talk(); if (want === 'low') { await look('冒煙'); await tapAt(await mid('.f2')); await H.wait(150); ok((await txt('.tk')).length > 4, '潑水會被攔下來'); const k = await ev(() => PAGE.town.rules.NK.fireOil); let seen = 0; for (let i = 0; i < 6 && !seen; i++) { seen = await ev(k => { const e = document.querySelector('.tk'); if (!e) return 0; const c = e.cloneNode(true); c.querySelectorAll('rt,.p,.z,i').forEach(n => n.remove()); return c.textContent.includes(k.slice(0, 6)) || ZY_ON ? 1 : 0; }, k); await ev(() => { const t = document.querySelector('.tk'); t && t.click(); }); await H.wait(80); } ok(seen, '說明油鍋起火的知識句'); await H.talk(); await tapAt(await mid('.f3')); await H.wait(150); await H.talk(); }
    await tapAt(await mid('.f4')); ok(await has('.gpd', 5000), '帶大家離開'); await H.wait(150); await m.move(900, 560); if (!low) { await m.move(880, 330); await m.down(); await H.wait(1600); await look('煙裡站太高'); await m.move(900, 640, { steps: 4 }); } else { await m.move(900, 640); await m.down(); await H.wait(700); await look('蹲低走'); } await until(() => !document.querySelector('.gpd') || document.querySelector('.fbx,.tk'), 0, 15000); await m.up(); await H.wait(150);
    if (kind === 'stair') { await look('電梯和安全梯'); await H.tap('.fbx', 0); await H.wait(200); await H.talk(); await H.tap('.fbx', 1); await H.wait(200); await H.talk(); } if (kind === 'smoke') { await H.talk([0]); ok(await has('.fdr', 4000), '門外都是煙,留在房間裡'); await look('關門'); const d = await mid('.fdr'); await H.drag([d, [d[0] - 300, d[1]]]); }
    ok(await has('.f19c .bt', 8000), '打 119'); await look('打119' + kind); for (let i = 0; i < 3; i++) { await has('.f19c .bt', 4000); const ad = await txt(kind === 'smoke' ? '.fsi' : '.fad'); const key = await ev(([i, w, ad]) => { const B = [...document.querySelectorAll('.f19c .bt')], raw = e => { const c = e.cloneNode(true); c.querySelectorAll('rt').forEach(n => n.remove()); return c.textContent.replace(/[ˊˇˋ˙\u3105-\u3129]/g, ''); }; const good = B.find(e => /花園路/.test(raw(e)) && i === 0 && ad.replace(/[ˊˇˋ˙\u3105-\u3129]/g, '').includes(raw(e).split('，')[0]) || i === 1 && /冒煙/.test(raw(e)) || i === 2 && /沒有人受傷/.test(raw(e))), bad = B.find(e => e !== good); if (w && i === 0) { bad.click(); return 'w'; } good && good.click(); return good ? 'g' : raw(B[0]); }, [i, wrong, ad]); if (key === 'w') { wrong = 0; await H.wait(150); i--; continue; } ok(key === 'g', `119 第 ${i + 1} 句有正確的選項 ${key}`); if (i === 2) { await has('.cn', 2000); await look('數人數'); for (let k = 0; k < 3; k++) { if (await page.locator('.cn').count()) { const p = await mid('.cn'); await tapAt(p); await H.wait(120); } } } await H.wait(200); }
    if (kind !== 'smoke') { await has('.ftk', 8000); await until(() => document.querySelector('.tk'), 0, 6000); await H.talk(); if (await has('.fbx', 5000)) { await look('消防車'); await H.tap('.fbx'); } } else { await has('.fld', 8000); await H.shot('雲梯'); } await end('fire', want);
  };
  await fire('door', 1, 0, 'low'); await fire('stair', 0, 0, 'clear'); await fire('door', 0, 1, 'soup'); await fire('smoke', 1, 0, 'window');
  }

  /* ---------- 11 補貨 ---------- */
  if (on('store')) {
  const store = async (map, want) => { await start('store', { who: 'dog', goods: ['milk', 'box', 'cookie', 'candy'] }); if (want === 'neat') await look('補貨'); const L = await ev(() => [...document.querySelectorAll('.sgd')].map(e => ({ i: +e.dataset.i, k: e.dataset.k, d: +e.querySelector('b').textContent.split('/')[1] })).sort((a, b) => a.k < b.k ? -1 : a.k > b.k ? 1 : a.d - b.d)); for (const [n, g] of L.entries()) { const p = map(g, n % 2), s = await mid(`.sgd[data-i="${g.i}"]`); await H.drag([s, p]); await H.wait(260); } if (want === 'neat') { const s = await mid('.sdc'); await H.drag([s, [512, 300]]); } await look('補貨' + want); ok(await has('.jgo', 1500), '貨都擺好了'); await H.tap('.jgo'); await end('store', want); };
  const X = { box: [86, 370], milk: [250, 370], cookie: [706, 370], candy: [870, 370] }, sl = (k, back, dx = 0) => back ? [X[k][0] + 68 + dx, 215 + 6] : [X[k][0] + dx, 266]; const fb = (g, b) => [sl(g.k, b)[0], b ? 215 : 266];
  await store((g, n) => fb(g, n), 'neat'); await store((g, n) => fb(g, 1 - n), 'sale'); await store((g, n) => 'milkbox'.includes(g.k) ? fb(g, n) : [512, 380], 'tower'); await store((g, n) => { const f = { box: 'cookie', milk: 'candy', cookie: 'box', candy: 'milk' }[g.k]; return fb({ k: f }, n); }, 'warm');
  }

  /* ---------- 12 加油、洗車 ---------- */
  {
  const gas = async (wash, want) => {
    await start('gas', { who: 'frog', car: 'small', oil: '95' }); if (want === 'shine') await look('加油站'); await H.tap('.gph'); await H.drag([[800, 280], [790, 240], [800, 200], [845, 170], [890, 200], [910, 240], [900, 280], [860, 312]], 6); await has('.tk', 4000); await H.talk(); ok(await has('.gnz', 3000), '熄火、收手機以後可以選油槍'); if (want === 'shine') { await look('選油槍'); const w = await mid('.gn1[data-o=ds] .gn2'), t0 = await mid('.gtk'); await H.drag([w, t0]); await H.wait(150); ok(await page.locator('.gnz').count() === 1, '拿錯油槍不會加油'); } await H.drag([await mid('.gn1[data-o="95"] .gn2'), await mid('.gtk')]); ok(await has('.ghd', 3000), '選對油槍'); const b = await mid('.ghd'); await m.move(...b); await m.down(); await H.wait(600); await m.up(); await H.wait(100); ok(+await txt('.gmt b') > 1, '按住就會加油'); if (want === 'shine') await look('加油'); await H.tap('.jgo'); ok(await has('.wcr', 8000), '接著洗車'); await H.wait(150);
    const c = await box('.wcr'), z = (n = 9) => zig(c[0] + 6, c[1] + 40, c[0] + c[2] - 6, c[1] + 236, n), top = zig(c[0] + 150, c[1] + 46, c[0] + 470, c[1] + 120, 4), tl = k => H.tap(`.gtl [data-k=${k}]`), all = async k => { await tl(k); await rub(z(), 40); await rub(top, 30); }; await wash(c, all, tl); if (want === 'shine') await look('洗車亮晶晶'); else await H.shot('洗車' + want); await H.tap('.jgo'); await end('gas', want); ok(await ev(() => !!T.town.works.car), '車子停在加油站');
  };
  if (on('gas')) { await gas(async (c, all, tl) => { await rub([[c[0] + 200, c[1] + 180], [c[0] + 300, c[1] + 100], [c[0] + 400, c[1] + 180]]); await look('灰塵畫畫'); await all('foam'); await look('洗車泡泡'); await all('brush'); await all('brush'); await all('rinse'); await look('洗車沖水'); await all('wipe'); }, 'shine'); await gas(async c => { await rub(zig(c[0] + 170, c[1] + 70, c[0] + 440, c[1] + 210, 4)); }, 'art'); }
  if (on('gas2')) { await gas(async (c, all) => { await all('foam'); }, 'foam'); await gas(async (c, all) => { await all('foam'); await all('brush'); await all('brush'); await all('rinse'); }, 'drip'); }      // 洗車要擦很久,分成兩段
  }

  /* ---------- 13 果醬 ---------- */
  if (on('juice')) {
  const jam = async (L, turns, want) => {
    await start('juice', { who: 'pangolin' }); if (want === 'just') await look('果醬'); for (const k of L) await H.drag([await mid(`.jf[data-k=${k}]`), [512, 390]], 4); const C = Array.from({ length: turns * 12 }, (_, i) => [512 + Math.cos(i * .52) * 130, 392 + Math.sin(i * .52) * 40]); await rub(C, 2); if (want === 'just') { await look('果醬攪拌'); await H.tap('.jts'); await H.wait(300); } ok(await has('.jgo', 1500), '攪拌以後可以裝瓶'); await H.wait(200); await H.tap('.jgo'); await H.wait(150);
    await H.tap('.jpl [data-s]', 3); await H.tap('.jpl [data-l]', 2); const j = await box('.jbg'); await H.drag([await mid('[data-t=star]'), [j[0] + 90, j[1] + 420]]); await H.tap('.jpl [data-p]', 1); await H.drag([[j[0] + 140, j[1] + 300], [j[0] + 200, j[1] + 350], [j[0] + 280, j[1] + 280]]); await look('果醬瓶子'); await H.tap('.jgo'); await H.wait(200); if (want === 'just') await look('果醬名字'); await H.tap('.mask .row .bt'); await end('juice', want); const w = await ev(() => { const L = T.town.works.juice; return L[L.length - 1]; }); ok(w.sh === 'heart' && w.st.length === 1 && w.ln.length === 1 && w.n, '瓶子、貼紙、畫的線都留著 ' + JSON.stringify([w.sh, w.st.length, w.ln.length, w.n]));
  };
  await jam(['apple', 'berry', 'sugar'], 3, 'just'); await jam(['lemon', 'lemon'], 3, 'sour'); await jam(['mango', 'peach', 'sugar'], 2, 'sweet'); await jam(['apple', 'kiwi', 'blue', 'grape', 'mango'], 3, 'magic');
  }

  /* ---------- 做完以後的街道:成果都在 ---------- */
  if (on('done')) {
  if (ONLY.length) await ev(o => { Object.assign(T.town, o); }, require('./town_done.json'));      // 拆開跑時前面的工作沒做,用各段真的做完的存檔(合成一份)
  const D = await ev(() => T.town.done); ok(ID.every(i => D[i] > 0), '13 件都做過 ' + ID.filter(i => !D[i])); await H.open('town'); await H.wait(400); await look('成果街道左'); await H.drag([[900, 660], [350, 660]]); await H.wait(400); await look('成果街道中'); await H.drag([[900, 660], [100, 660]]); await H.drag([[900, 660], [100, 660]]); await H.wait(500); await look('成果街道右'); await tapAt(await see('[data-b=work]')); await H.wait(150); await look('加工坊的架子');
  const sz = await ev(() => JSON.stringify(T.town).length); ok(sz < 60000, '存檔不會太大 ' + sz);
  await H.open('town'); await ev(() => { T.day++; Object.values(PAGE).forEach(p => p.day && p.day()); go('town'); }); await H.wait(200); ok(await ev(() => PAGE.town.rules.street().s.board === null || PAGE.town.rules.street().s.board.d === T.day && !PAGE.town.rules.street().s.board.ok.length), '換日以後告示換新的');
  }
};
