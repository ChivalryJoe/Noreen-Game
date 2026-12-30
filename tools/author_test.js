/* 做內容用的三個工具的測試:node tools/author_test.js(有 playwright 就連畫面一起測;一次只開一個瀏覽器) */
const fs = require('fs'), path = require('path'), assert = require('assert'), { pathToFileURL } = require('url');
const HOLE = require('../try/hole_rooms.js'), HED = require('./hole_editor.js'), HS = require('./hotspot_core.js'); HOLE.LV.forEach(L => { delete L.feat; delete L.featSol; });      // 編輯器不處理成就
let n = 0, bad = 0;
const ok = (c, m) => { n++; if (!c) { bad++; console.log('  ✗ ' + m); } };
const same = (a, b) => { try { assert.deepStrictEqual(a, b); return true; } catch (e) { return false; } };
const has = (R, s, re) => R.some(r => r.s === s && re.test(r.m));

function hole() {
  // 匯出 → 讀回來 = 原本;現有 12 間沒有「壞關」,參考解過得了
  HOLE.LV.forEach((L, i) => {
    const at = `第 ${i + 1} 間`, text = HED.fmtLevel(L);
    ok(same(HED.parseLit(text), L), at + ' 匯出再匯入要一樣');
    const v = HED.validate(L); ok(!v.fail.length && !v.warn.length, at + ' 結構:' + v.fail.concat(v.warn));
    const r = HOLE.run(L, L.sol); ok(r.won && r.t <= 30, at + ' 參考解'); ok(!HED.idle(L), at + ' 什麼都不做');
    // 錄解:包住一局照著玩,寫出的步驟重播要停在一模一樣的地方
    const S = HOLE.make(L), rec = HED.record(S), p = HOLE.play(S, L.sol); let g = 0; while (p.tick() && !S.won && g++ < 20000); for (let k = 0; k < 180 && !S.won; k++) S.step({});
    const q = HOLE.run(L, rec.steps()), pos = x => x.B.map(b => [b.x, b.y, b.k]);
    ok(q.won === S.won && !q.bad.length && same(pos(q.S), pos(S)), at + ' 錄的解重播一樣');
  });
  ok(same(HED.parseLit("{ a: .5, 中文: ['x\\'y', -2,], 'b c': null, }, "), { a: .5, 中文: ["x'y", -2], 'b c': null }), '讀寫法');
  for (const t of ['alert(1)', '{ a: process.exit() }', '{ __proto__: 1 }', '[1, 2', '{a:1} x']) ok((() => { try { HED.parseLit(t); return false; } catch (e) { return true; } })(), '要拒絕:' + t);

  // 原地跳、走路、拿放、退一步:錄下來重播一樣
  {
    const L = HOLE.LV[2], S = HOLE.make(L), rec = HED.record(S), go = (I, k) => { for (let i = 0; i < k; i++) S.step(I); };
    go({}, 30); go({ j: true }, 50); go({}, 90); go({ l: 1 }, 40); go({ l: 1, j: true }, 10); go({ l: 1 }, 90); go({}, 900); S.tap('o', 1, 8); go({ r: 1 }, 30); S.swap(); go({ l: 1 }, 30);
    const q = HOLE.run(L, rec.steps(), 0), d = Math.max(...q.S.B.map((b, i) => Math.hypot(b.x - S.B[i].x, b.y - S.B[i].y)));
    ok(d < .05 && q.S.cur === S.cur && same(q.S.holes, S.holes) && !q.bad.length, '原地跳和長時間不動:' + d);
    const len = rec.log.length; S.tap('b', 10, 4); go({}, 5); ok(S.undo() && rec.log.length === len, '退一步,紀錄也退回去');
  }

  // 每一條檢查規則
  const one = HOLE.LV[0], mod = f => { const c = HED.copy(one); f(c); return c; }, set = (c, x, y, ch) => { c.map[y] = c.map[y].slice(0, x) + ch + c.map[y].slice(x + 1); };
  const fails = (f, re) => ok(HED.validate(mod(f)).fail.some(m => re.test(m)), '壞關要擋:' + re), warns = (f, re) => ok(HED.validate(mod(f)).warn.some(m => re.test(m)), '要提醒:' + re);
  fails(c => { c.map[1] += '#'; }, /一樣長/); fails(c => set(c, 3, 7, '.'), /兩隻鰻/); fails(c => { c.map = c.map.map(r => r.replace(/[12]/g, '.')); }, /出口/); fails(c => set(c, 2, 2, '?'), /不認得/);
  fails(c => { c.ring = 'fast'; }, /環/); fails(c => { c.gate = [['d', 3, 3, .6, 2, 'u']]; }, /沒有同代號/); fails(c => { c.btn = [['d', 1, 2]]; }, /btn 的格式/);
  warns(c => set(c, 2, 3, 'W'), /白牆後面太薄/); warns(c => { c.t = ''; }, /名字/); warns(c => { c.hint = ['a']; }, /提示/); warns(c => { delete c.at; }, /at/); warns(c => { c.sol = []; }, /參考解/); warns(c => { c.demo = c.sol.length; }, /demo/); warns(c => { c.bad = {}; }, /錯解/);
  ok(has(HED.check(mod(c => { c.map = c.map.map(r => r.replace(/x|1|2/g, '.')); set(c, 2, 7, 'x'); set(c, 13, 7, 'x'); })), 'fail', /什麼都不做/), '什麼都不做就過');
  ok(has(HED.check(mod(c => { c.sol = [['s', 1]]; })), 'fail', /參考解過不了/), '參考解過不了');
  ok(has(HED.check(mod(c => { c.sol = Array(5).fill(['s', 6]).concat(c.sol); })), 'warn', /超過 30 秒/), '超過 30 秒');
  ok(has(HED.check(mod(c => { c.bad.其實過得了 = c.sol; })), 'fail', /其實過得了.*竟然過關/), '錯解過關');
  ok(has(HED.check(mod(c => set(c, 4, 1, 'c'))), 'warn', /箱子\(4,1\).*沒用到/), '沒用到的箱子要警告');
  ok(has(HED.check(mod(c => { c.ring = 'size'; c.sol = [['s', 1]]; })), 'fail', /參考解/), '環改了過不了');
  { const R = HED.check(HOLE.LV[2]); ok(has(R, 'ok', /箱子.*有用到/) && has(R, 'ok', /開關「d」有用到/) && !R.some(r => r.s === 'fail'), '第 3 間:箱子、開關有用到'); }
  ok(HED.removals(HOLE.LV[10]).some(x => x.block && x.level.map.join('').split('^').length < HOLE.LV[10].map.join('').split('^').length), '深坑可以整塊拿掉');
  ok(HED.randomWin(one, 1, 'screen', 10) === HED.randomWin(one, 1, 'screen', 10) && typeof HED.randomWin(HOLE.LV[6], 2, 'wall', 10) === 'boolean', '亂玩:同一個種子結果一樣');
}

function hotspot() {
  const W = 2000, H = 1500, R = (id, x, y, w, h) => ({ id, name: '', kind: 'clue', note: '', type: 'rect', x, y, w, h }), Ci = (id, x, y, r) => ({ id, name: '', kind: 'part', note: '', type: 'circle', x, y, r }), Po = (id, pts) => ({ id, name: '', kind: 'noise', note: '', type: 'poly', pts });
  const a = R('a', .1, .1, .1, .1), c = Ci('c', .5, .5, .05), t = Po('t', [[.7, .1], [.9, .1], [.7, .4]]);
  ok(HS.hit(a, .15, .15, W, H) && !HS.hit(a, .25, .15, W, H), '點矩形'); ok(HS.hit(c, .5, .56, W, H) && !HS.hit(c, .5, .58, W, H), '點圓(半徑對圖寬)'); ok(HS.hit(t, .75, .15, W, H) && !HS.hit(t, .88, .35, W, H), '點多邊形');
  ok(HS.pick([a, R('b', .15, .15, .1, .1)], .17, .17, W, H) === 1 && HS.pick([a], .9, .9, W, H) === -1, '疊在一起點到上面的');
  ok(!HS.check([a, c, t], W, H).length, '好的標註沒有問題:' + HS.check([a, c, t], W, H));
  const says = (spots, re) => ok(HS.check(spots, W, H).some(m => re.test(m)), '要抓到 ' + re + ':' + HS.check(spots, W, H));
  says([a, R('a', .3, .3, .1, .1)], /id 重複/); says([R('', .3, .3, .1, .1)], /沒有 id/);
  says([a, R('b', .15, .15, .1, .1)], /重疊/); says([a, R('b', .12, .12, .02, .03)], /重疊/); says([a, R('b', .1, .1, .1, .1)], /重疊/); says([c, Ci('d', .54, .5, .02)], /重疊/); says([t, Ci('d', .75, .2, .02)], /重疊/); says([R('p', .1, .4, .3, .05), R('q', .2, .3, .05, .3)], /重疊/);
  ok(!HS.overlap(a, R('b', .2, .1, .1, .1), W, H), '邊貼著不算重疊');
  // 2000×1500 的圖:畫面上 1 個圖片像素 = 0.512×3 px,44px ≈ 28.65 圖片像素
  ok(Math.abs(HS.touchSize(R('s', 0, 0, .05, .02), W, H) - 30 * .512 * 3) < .01, '大小算法');
  says([R('s', .3, .3, .2, .01)], /太小/); says([Ci('s', .3, .3, .006)], /太小/); says([Po('s', [[.1, .5], [.5, .9], [.505, .9], [.105, .5]])], /太小/);
  says([R('o', .95, .5, .1, .1)], /超出圖/); says([Ci('o', .5, .02, .05)], /超出圖/); says([Po('o', [[-.1, .5], [.2, .5], [.1, .7]])], /超出圖/);
  const text = HS.pack({ name: 'x.png', w: W, h: H }, [a, c, t]), d = HS.unpack(text);
  ok(d.version === 1 && same(d.spots, [a, c, t]) && HS.pack(d.image, d.spots) === text, '匯出再匯入一致');
  for (const x of ['{}', '{"version":2,"image":{"w":1,"h":1},"spots":[]}', '{"version":1,"image":{"w":1,"h":1},"spots":[{"id":"a","kind":"clue","type":"rect"}]}']) ok((() => { try { HS.unpack(x); return false; } catch (e) { return true; } })(), '壞檔要擋:' + x);
}

async function todo() {
  const T = await import(pathToFileURL(path.join(__dirname, 'art_todo.mjs')).href);
  const data = { friends: [{ id: 'f1', n: '甲', done: false, locs: 1, games: [] }, { id: 'f2', n: '乙', done: false, locs: 2, games: ['攝影師'] }, { id: 'f3', n: '丙', done: true, locs: 9, games: [] }], cards: [{ id: 'p', n: '某地,有逗號', where: '台灣', i: 0, friends: 3, games: 1, sig: false, done: false }, { id: 'p~1', n: '第二張', where: '台灣', i: 0, friends: 3, games: 1, sig: false, extra: true, done: false }] };
  const R = T.rank(data); ok(same(R.friends.map(x => x.id), ['f2', 'f1']) && same(R.cards.map(x => [x.id, x.score]), [['p', 5], ['p~1', 2.5]]), '排序');
  ok(same(T.batch(R, new Set(['f2'])).map(x => x.id), ['f1', 'p', 'p~1']), '清單裡有的跳過');
  const many = k => Array.from({ length: 30 }, (_, i) => ({ id: k + i })); ok(T.batch({ friends: many('f'), cards: many('c') }).filter(x => x.id[0] === 'c').length === 6, '一批 14 朋友 6 明信片');
  const s = T.csv(T.batch(R)), lines = s.trim().split('\n'), pilot = fs.readFileSync(path.join(__dirname, '../handoff_for_friend/items_pilot.csv'), 'utf8').split(/\r?\n/)[0].replace(/^\uFEFF/, '');
  ok(lines[0].replace(/^\uFEFF/, '') === pilot && lines.length === 5 && s.includes('"台灣・某地,有逗號"') && (lines[1].match(/待查證/g) || []).length === 4, 'CSV 欄位照 pilot');
  return T;
}

async function ui(T) {
  let chromium; try { ({ chromium } = require('playwright')); } catch (e) { console.log('(沒有 playwright,畫面沒測)'); return; }
  const b = await chromium.launch(), url = f => pathToFileURL(path.join(__dirname, f)).href;
  try {
    const cx = await b.newContext({ viewport: { width: 1366, height: 860 } }), errs = [], open = async f => { const p = await cx.newPage(); p.on('console', m => { if (m.type() === 'error') errs.push(f + ':' + m.text()); }); p.on('pageerror', e => errs.push(f + ':' + e.message)); p.on('dialog', d => d.accept()); await p.goto(url(f)); return p; };
    // 關卡編輯器
    const p = await open('hole_editor.html'), lv = () => p.evaluate(() => JSON.parse(localStorage.getItem('hole_editor_v1'))), cell = async (x, y) => { const [r, u] = await p.evaluate(() => [document.querySelector('#c').getBoundingClientRect().toJSON(), U]); await p.mouse.click(r.x + (x + .5) * u, r.y + (y + .5) * u); };
    const before = await lv(); await cell(5, 4); ok((await lv()).map[4][5] === 'W', '畫一格白牆'); await p.click('#undo'); ok(same(await lv(), before), '復原'); await p.click('#redo'); ok((await lv()).map[4][5] === 'W', '重做');
    await p.click('[data-k="btn"]'); await cell(3, 8); ok(same((await lv()).btn, [['d', 3, 9, 1.6, [0, -1], 1]]), '放開關'); await p.click('[data-k="."]'); await cell(3, 8); ok(!(await lv()).btn, '橡皮擦');
    await p.selectOption('#tpl', '0'); ok(same(await lv(), HOLE.LV[0]), '載入第 1 間'); ok(same(HED.parseLit(await p.inputValue('#exp')), HOLE.LV[0]), '匯出框');
    await p.fill('#exp', HED.fmtLevel(HOLE.LV[2])); await p.click('#imp'); ok(same(await lv(), HOLE.LV[2]), '匯入'); await p.click('#undo');
    await p.fill('#n', '2'); await p.click('#check'); await p.waitForFunction(() => /亂玩 2\/2/.test(document.querySelector('#out').textContent), null, { timeout: 20000 }); ok(/參考解過得了/.test(await p.textContent('#out')), '檢查按鈕');
    // 試玩:用滑鼠開一個洞,再照參考解玩完,應該存成參考解
    await p.evaluate(() => { L.sol = []; refresh(); }); await p.click('#try');
    const frame = async () => { const f = await (await p.waitForSelector('#frameBox iframe')).contentFrame(); await f.waitForFunction(() => typeof PAGE !== 'undefined' && PAGE.hole.see().S && document.querySelector('.ho-c')); return f; };
    let f = await frame(); ok(await f.evaluate(() => PAGE.hole.see().S.L.t === '交換位子'), '試玩的是編輯中的關卡');
    const xy = await f.evaluate(() => { const q = PAGE.hole.see(), r = stage.getBoundingClientRect(); return [r.x + (q.OX + .6 * q.U) * SC, r.y + (q.OY + 7 * q.U) * SC]; }), box = await (await p.$('#frameBox iframe')).boundingBox(), k = box.width / 1024;
    await p.mouse.click(box.x + xy[0] * k, box.y + xy[1] * k); ok(await f.evaluate(() => !!PAGE.hole.see().S.holes.b), '在試玩裡點白牆開洞');
    await p.click('#close'); await p.click('#try'); f = await frame();
    await f.evaluate(() => { const S = PAGE.hole.see().S, q = HOLE.play(S, [['o', 'b', 1, 7], ['o', 'o', 15, 7], ['p', 'l'], ['x', 10], ['w'], ['p', 'r'], ['x', 6]]); while (q.tick() && !S.won); for (let i = 0; i < 180 && !S.won; i++) S.step({}); });
    await p.waitForFunction(() => /參考解|對不上/.test(document.querySelector('#msg').textContent) && !/過關時/.test(document.querySelector('#msg').textContent), null, { timeout: 5000 });
    const got = await lv(); ok(got.sol.length > 3 && HOLE.run(got, got.sol).won, '過關自動存成參考解:' + await p.textContent('#msg'));
    await p.click('#close'); await p.click('#replay'); f = await frame(); ok(await f.evaluate(() => PAGE.hole.see().demo), '重播中'); await f.waitForFunction(() => PAGE.hole.see().S.won, null, { timeout: 30000 }).then(() => ok(true), () => ok(false, '重播要過關')); await p.click('#close');
    ok(await p.evaluate(() => localStorage.getItem('try_save_v1')) === null, '試玩不寫任何遊戲存檔'); await p.close();
    // 熱點標註
    const h = await open('hotspot.html'), spots = () => h.evaluate(() => JSON.parse(localStorage.getItem('hotspot_v1') || '{"spots":[]}').spots);
    await h.setInputFiles('#file', path.join(__dirname, '../icon-192.png')); await h.waitForFunction(() => /192×192/.test(document.querySelector('#msg').textContent));
    const at = (x, y) => h.evaluate(([x, y]) => { const r = C.getBoundingClientRect(), [a, b] = toScreen(x, y); return [r.x + a, r.y + b]; }, [x, y]), drag = async (a, b) => { await h.mouse.move(...await at(...a)); await h.mouse.down(); await h.mouse.move(...await at(...b), { steps: 4 }); await h.mouse.up(); };
    await h.click('[data-t="rect"]'); await drag([.1, .1], [.4, .4]); ok((await spots()).length === 1, '畫矩形'); await h.click('#undo'); ok((await spots()).length === 0, '畫了再復原'); await h.click('#redo');
    await h.click('[data-t="circle"]'); await drag([.7, .7], [.8, .7]); await h.click('[data-t="poly"]'); for (const v of [[.5, .1], [.9, .1], [.9, .4], [.5, .1]]) await h.mouse.click(...await at(...v)); ok(same((await spots()).map(s => s.type), ['rect', 'circle', 'poly']), '圓和多邊形');
    await h.click('[data-t="move"]'); await drag([.25, .25], [.3, .25]); ok(Math.abs((await spots())[0].x - .15) < .02, '移動'); await drag([.45, .4], [.5, .45]); ok(Math.abs((await spots())[0].w - .35) < .02, '改頂點');
    await h.click('#del'); ok((await spots()).length === 2, '刪除'); await h.click('#undo');
    const [dl] = await Promise.all([h.waitForEvent('download'), h.click('#save')]), file = await dl.path(); ok(HS.unpack(fs.readFileSync(file, 'utf8')).spots.length === 3, '匯出');
    await h.click('#clear'); await h.setInputFiles('#load', { name: 'a.json', mimeType: 'application/json', buffer: fs.readFileSync(file) }); await h.waitForTimeout(100); ok((await spots()).length === 3, '匯入');
    await h.click('#pv'); await h.mouse.click(...await at(.7, .7)); ok(/點中/.test(await h.textContent('#msg')), '預覽點中會亮'); ok(!await h.isVisible('#list'), '預覽只看圖');
    ok(await h.evaluate(() => !/data:image/.test(localStorage.getItem('hotspot_v1'))), '不存圖'); await h.close();
    ok(!errs.length, 'console error:' + errs.slice(0, 3).join(' | '));
    // 美術清單:真的遊戲資料
    const data = await T.collect(await cx.newPage()), R = T.rank(data);
    ok(data.friends.length > 300 && data.cards.length > 200 && R.friends.length && R.cards.length && T.batch(R).length === 20, `朋友 ${data.friends.length}、明信片 ${data.cards.length}`);
  } finally { await b.close(); }
}

(async () => {
  const t = Date.now(); hole(); hotspot(); const T = await todo(); await ui(T);
  console.log(`${bad ? `✗ ${bad} 項沒過` : '✓ 全部通過'}(共 ${n} 項,${((Date.now() - t) / 1000).toFixed(1)} 秒)`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
