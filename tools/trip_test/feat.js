// 景點成就(tripfeat.js):189 個景點的資料、文字照 docs/trip-feats.md、用 ftSolve() 全部做完、點擊玩、版面、小遊戲
const { run } = require('./lib'), fs = require('fs'), path = require('path');
run('feat', async ({ open, ok, root }) => {
  const rows = fs.readFileSync(path.join(root, 'docs', 'trip-feats.md'), 'utf8').split(/\r?\n/).filter(l => /^\|[^|]+\| `\w+` \|/.test(l)).map(l => l.split('|').slice(1, -1).map(s => s.trim().replace(/`/g, '')));
  const [pg, er] = await open({ zy: true });
  // 新檔案還沒接進 index.html 時,測試自己載入
  if (await pg.evaluate(() => typeof FEAT_D === 'undefined')) await pg.addScriptTag({ url: '/tripfeat_data.js' });
  const data = await pg.evaluate(() => ({ n: Object.keys(FEATS).length, locs: LOCS.filter(l => !FEATS[l.id]).map(l => l.id), nl: LOCS.length, f: Object.entries(FEATS).map(([id, F]) => [id, F.t, F.c, F.m, F.w, F.g.join('、')]), noD: Object.entries(FEATS).filter(([, F]) => F.m !== '招' && !Object.keys(F.d).length).map(x => x[0]), extra: Object.keys(FEAT_D).filter(k => !FEATS[k]), sig: Object.entries(FEATS).filter(([, F]) => F.m === '招').map(x => x[0]).sort().join(), outfit: Object.values(FEATS).flatMap(F => F.w ? F.w.split('、') : []).filter(n => !OUTFIT[n]), bad: Object.values(FEATS).flatMap(F => F.g.filter(k => !GAMES[k] || !ADV_GAMES.some(a => a[0] === k))) }));
  ok(rows.length === 189 && data.n === 189 && data.nl === 189 && !data.locs.length && !data.noD.length && !data.extra.length, '189 個景點都有資料 ' + JSON.stringify([data.n, data.locs, data.noD, data.extra]));
  const diff = rows.filter((r, i) => r.slice(1).join('|') !== (data.f[i] || []).join('|')); ok(!diff.length, '文字和 trip-feats.md 一字不差 ' + diff.slice(0, 3).map(r => r[1]));
  ok(data.sig === 'houtong,nara,qigu,wuling,yehliu', '招牌玩法 5 個'); ok(!data.outfit.length, '衣服名字都存在 ' + data.outfit); ok(!data.bad.length, '小遊戲代號都有 ' + data.bad);

  const g = await pg.evaluate(() => {
    const o = [], day = gNow, seen = new Set(); let n = 0;
    LOCS.forEach(l => { const a = locGames(l), F = FEATS[l.id]; if (a[0] !== 'quiz' || new Set(a).size !== a.length || a.some(k => !GAMES[k])) o.push(l.id); if (F.g.length ? a.join() !== ['quiz', ...F.g].join() : a.length !== 3) o.push(l.id + ' ' + a); if (a.join() !== locGames(l).join()) o.push(l.id + ' 不固定'); });
    const l = LOCS.find(x => !FEATS[x.id].g.length); for (let i = 1; i < 15; i++) { gNow = () => new Date(2027, 0, i, 12).getTime(); seen.add(locGames(l).join()); } gNow = day;
    return { o, n: seen.size };
  });
  ok(!g.o.length && g.n > 3, 'locGames 固定、合法、隔天會換 ' + JSON.stringify(g));

  // 中途離開不算完成
  const leave = await pg.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); S.feat = null; let done = 0; featGo(LOCS.find(l => l.id === 'oldst'), () => done++); await w(100); ftSolve(); document.querySelector('.btn.bk').click(); await w(300); return { done, has: featHas('oldst'), cond: 1 }; });
  ok(!leave.done && !leave.has, '中途離開不算完成');

  // 189 個都用 ftSolve() 做完(計時加快);順便量版面(注音打開)
  await pg.evaluate(() => { FT_RATE = 60; const raf = window.requestAnimationFrame.bind(window); let t = 0; window.__fast = () => { window.requestAnimationFrame = f => setTimeout(() => f(t = Math.max(performance.now(), t + 50)), 2); }; window.__slow = () => { window.requestAnimationFrame = raf; }; });
  const solveOne = id => pg.evaluate(async id => {
    const w = ms => new Promise(r => setTimeout(r, ms)); document.querySelectorAll('.overlay,.toast').forEach(e => e.remove()); S.feat = {}; S.did = {}; let done = 0, lay = [], wrong = 0;
    const L = LOCS.find(l => l.id === id); if (FEATS[id].m === '招') __fast(); else __slow(); featGo(L, () => done++);
    const check = () => {
      const s = document.getElementById('stage').getBoundingClientRect(), box = document.querySelector('.ft'); if (!box) return;
      const bs = [...box.querySelectorAll('button')].filter(b => b.offsetParent && getComputedStyle(b).visibility !== 'hidden').map(b => b.getBoundingClientRect()), B = box.getBoundingClientRect();
      if (bs.some(r => r.left < B.left - 2 || r.right > B.right + 2 || r.top < B.top - 2 || r.bottom > B.bottom + 2)) lay.push('超出');
      if (bs.some((a, i) => bs.some((b, j) => j > i && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 4 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 4))) lay.push('重疊');
    };
    await w(60); let last = '', t0 = Date.now(), steps = 0;
    while (!done && Date.now() - t0 < 12000) {
      const html = (document.querySelector('.ft-in') || {}).childElementCount + '/' + document.querySelectorAll('.ft button').length; if (html !== last) { last = html; check(); }
      const r = ftSolve(); steps++; await w(r === 'wait' ? 8 : 4);
    }
    __slow(); return { id, done, has: featHas(id), lay: [...new Set(lay)].join(), steps };
  }, id);
  const res = [], t0 = Date.now(); for (const r of rows) { res.push(await solveOne(r[1])); if (Date.now() - t0 > 90000) break; }
  const no = res.filter(r => r.done !== 1 || !r.has), lay = res.filter(r => r.lay);
  ok(res.length === 189 && !no.length, `189 個都做得完(${res.length})` + JSON.stringify(no.slice(0, 8))); ok(!lay.length, '版面沒有超出、沒有互相蓋住 ' + lay.slice(0, 10).map(r => r.id + r.lay));

  // 每種玩法用滑鼠真的點完一個;中間故意點錯、按提示
  await pg.evaluate(() => { FT_RATE = 8; });
  for (const [m, id] of [['找', 'keelung'], ['等', 'kochi'], ['走', 'lotus'], ['分', 'zoo'], ['拼', 'chiang'], ['做', 'shilin'], ['排', 'beipu'], ['數', 'sanxiantai'], ['聽', 'chimei'], ['招', 'yehliu']]) {
    await pg.evaluate(id => { document.querySelectorAll('.overlay,.toast').forEach(e => e.remove()); S.feat = {}; window.__done = 0; featGo(LOCS.find(l => l.id === id), () => window.__done++); }, id);
    if (m !== '招') { await pg.waitForTimeout(150); const h = await pg.evaluate(() => { ftNow.hb.click(); ftNow.hb.click(); return !!document.querySelector('.ft-hint'); }); if (!h && m !== '等') ok(false, `「${m}」按兩次提示沒有亮起來`); }
    for (let i = 0; i < 300; i++) {
      if (await pg.evaluate(() => window.__done)) break;
      const h = await pg.evaluateHandle(() => { document.querySelectorAll('[data-t]').forEach(e => delete e.dataset.t); const o = [...document.querySelectorAll('.overlay:not(.out)')].pop(); const G = ftNow; const e = o ? o.querySelector('.pf .btn.go') || o.querySelector('.pf .btn') || o : G && (G.sig ? ftSigStep(G) : G.next()); if (e) e.dataset.t = 1; return e || null; });
      const el = h.asElement(); if (el) await el.click({ timeout: 2000, force: true }).catch(() => { }); await pg.waitForTimeout(60);
    }
    const r = await pg.evaluate(id => ({ d: window.__done, has: featHas(id) }), id); ok(r.d === 1 && r.has, `「${m}」用點的玩完(${id})`);
  }

  // 拖曳也能放;衣服只送一次;舊存檔做過招牌玩法自動有;收藏頁
  const r = await pg.evaluate(() => {
    S.feat = {}; S.did = { qigu: ['sig'] }; S.outfits = S.outfits.filter(n => !/圍裙|防曬/.test(n));
    const a = featGive('shilin'), b = featGive('shilin'), n = S.outfits.filter(x => x === '夜市圍裙').length, h = featPage('');
    return { a, b, n, old: featHas('qigu') && !featHas('nara'), page: (h.match(/data-feat=/g) || []).length, cond: h.includes('data-feat="nara"'), tab: COLL_EXTRA['景點成就'] === featPage };
  });
  ok(r.a && !r.b && r.n === 1 && r.old && r.page === 189 && r.tab, '送衣服一次、舊招牌玩法算數、收藏頁 189 個 ' + JSON.stringify(r));
  await pg.evaluate(() => { document.querySelectorAll('.overlay').forEach(e => e.remove()); FT_RATE = 1; featGo(LOCS.find(l => l.id === 'chiang'), () => { }); }); await pg.waitForTimeout(150);
  const from = await pg.locator('.ft-tray .ft-b').filter({ hasText: /寶/ }).first().boundingBox(), to = await pg.locator('.ft-slot').first().boundingBox();
  await pg.mouse.move(from.x + 20, from.y + 20); await pg.mouse.down(); await pg.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 5 }); await pg.mouse.up();
  ok(await pg.evaluate(() => document.querySelectorAll('.ft-slot').length === 4), '拼圖可以用拖的');
  ok(!er.length, '沒有錯誤 ' + er.slice(0, 4).join(' | '));
});
