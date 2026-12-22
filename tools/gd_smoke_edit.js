// 編輯器、試看板的無頭瀏覽器冒煙測試(gd_smoke.js 會呼叫;不截圖)
/** 編輯器:每個分頁、每種抽屜都開得起來;積木、建議、AI 標記、匯出、匯入真的有效 */
exports.editor = async (open, ok) => {
  const [pg, er] = await open('/tools/guard_editor.html', { width: 1440, height: 900 }); pg.on('dialog', d => d.accept('x1'));
  const r = await pg.evaluate(async () => {
    const bad = [], $ = q => document.querySelector(q), chk = (c, m) => { if (!c) bad.push(m); }, body = () => $('#drawerBody').innerHTML, clean = n => { const D = $('#drawerBody'); if (D.scrollWidth > D.clientWidth + 2) bad.push(n + ' 抽屜太寬 ' + D.scrollWidth + '>' + D.clientWidth); if (/undefined|\[object Object\]|NaN/.test(body())) bad.push(n + ' 有怪字:' + /.{30}(undefined|\[object Object\]|NaN).{20}/.exec(body().replace(/\s+/g, ' '))); };
    for (const t of 'ABCDEF') { switchTab(t); await new Promise(r => setTimeout(r, 30)); chk($('#mainArea').children.length, t + ' 空的'); const h = $('#mainArea').innerHTML; if (/undefined|\[object Object\]|NaN/.test(h)) bad.push(t + ' 有怪字 ' + /.{40}(undefined|\[object Object\]|NaN).{20}/.exec(h.replace(/\s+/g, ' '))); }
    chk(document.querySelectorAll('#balBoard .gv-card').length > 15, '儀表板'); chk($('#lightBar').children.length > 1, '燈號');
    // 每種抽屜
    switchTab('A'); let nodes = 0; for (const k of Object.keys(DATA.TOWERS)) { selectTower(k); clean('塔 ' + k); const ids = Object.keys(DATA.SPEC[k] || {}); if (ids.length) { chk(document.querySelectorAll('.node-card').length === ids.length + 1, k + ' 卡片數'); drawDagLines(k, DATA.SPEC[k]); chk(document.querySelectorAll('#dagSvg path').length >= ids.length, k + ' 連線 ' + document.querySelectorAll('#dagSvg path').length); chk(document.querySelectorAll('#dagSvg path[stroke-dasharray]').length === ids.filter(i => DATA.SPEC[k][i].fus).reduce((a, i) => a + Math.max(getSpecReqs(k, i).length || DATA.SPEC[k][i].field.filter(f => f[0] === k).length, 0), 0), k + ' 紅虛線'); const id = ids[nodes % ids.length]; editSpecNode(id); clean('節點 ' + k + id); chk($('.fxbox .fx-add'), k + id + ' 沒有積木按鈕'); nodes++; } }
    switchTab('B'); for (const b of Object.keys(DATA.TECH)) { STATE.techBranch = b; DATA.TECH[b].t.forEach((row, i) => { editTechNode(b, i, 0); clean('科技 ' + b + i); }); } for (const c of ['sc', 'tw', 'fx', 'rule']) { UI.tcat = c; STATE.redraw(); chk($('.tk-add select'), '科技分類 ' + c); }
    switchTab('C'); for (const h of Object.keys(DATA.HEROES)) { editHero(h); clean('英雄 ' + h); chk(document.querySelectorAll('.fxbox').length >= 9, h + ' 積木區'); } editTrait(Object.keys(DATA.TRAIT_META)[0]); clean('特性');
    switchTab('D'); for (const m of ['tt', 'th', 'hcombo', 'hide', 'lvcombo', 'merge', 'field']) { STATE.matrixMode = m; render(); chk($('#mainArea').textContent.length > 300, 'D ' + m); } editMatrixTT('heat', 'thorn'); clean('塔×塔'); editMatrixTT('water', 'water'); chk($('#mxNew'), '空的互動格'); editMatrixTH('water', 'eelA'); clean('塔×英雄'); for (const k in DATA.MERGE) { UI.editMerge(k); clean('合體 ' + k); } for (const k in DATA.FIELD) { UI.editField(k); clean('陷阱 ' + k); } editHide('water'); clean('隱藏'); editHeroCombo(Object.keys(DATA.HERO_COMBO)[0]); clean('合體技');
    switchTab('E'); for (const p of Object.keys(DATA.PESTD).filter(p => DATA.PESTD[p].hp)) { editPest(p); clean('害蟲 ' + p); } editPest('fireant'); clean('還沒出場的害蟲');
    const t0 = performance.now(); render(); const ms = performance.now() - t0; return { bad, ms, nodes };
  });
  ok(!r.bad.length, '編輯器:六個分頁、' + r.nodes + ' 種塔和節點、所有抽屜 ' + r.bad.slice(0, 6).join('|')); ok(r.ms < 1500, '編輯器:重算一次 ' + r.ms.toFixed(0) + ' 毫秒');
  // 真的操作:打描述 → 建議 → 套用 → 紀錄 → 遊戲用得到
  await pg.evaluate(() => { switchTab('A'); selectTower('cold'); editSpecNode('1A'); });
  await pg.locator('#drawerBody textarea[data-d="SPEC.cold.1A"]').fill('讓害蟲變濕,打滑減速,軟化外殼降防,還會牽引聚怪');
  const g = await pg.evaluate(() => [...document.querySelectorAll('.fx-guess .fx-one')].map(b => b.dataset.k)); ok(['wet', 'slip', 'gather'].every(k => g.includes(k)) && g.some(k => ['breakP', 'burnP', 'acidP'].includes(k)), '編輯器:邊打字邊跳建議 ' + g);
  await pg.locator('.fx-guess .fx-all').click(); const a = await pg.evaluate(() => { const N = DATA.SPEC.cold['1A'], Q = GD.tstat({ k: 'cold', D: GD.TOWERS.cold, lv: 3, specPath: ['1A'] }, null); return { fx: Object.keys(N.fx || {}), tags: N.tags, d: N.d, run: Q.hitFx.length, uns: GV.why('spec', N) }; });
  ok(g.every(k => a.fx.includes(k)) && a.tags.includes('water') && /聚怪/.test(a.d) && a.run >= 3 && !a.uns, '編輯器:一鍵套用寫進 fx、標籤,引擎認得 ' + JSON.stringify(a));
  const u = await pg.evaluate(() => { mutate(() => { DATA.SPEC.cold.zz = { n: '測試', d: '把害蟲變成石頭', lv: 3, req: [] }; }); editSpecNode('zz'); return [document.querySelector('.fxbox').textContent.includes('描述尚未綁定實際機制'), !!document.querySelector('[data-node="zz"] .gv-warn')]; }); ok(u.every(Boolean), '編輯器:沒綁機制會警告 ' + u);
  await pg.locator('.ai-btn').first().click(); await pg.locator('.ai-box textarea').first().fill('碰到就變石頭 3 秒'); await pg.locator('.ai-box textarea').first().dispatchEvent('change');
  const mg = await pg.evaluate(() => { const d = clone(BASELINE); d._v = 2; Object.entries(GD_OLD2).forEach(([k, S]) => Object.entries(S).forEach(([id, F]) => Object.entries(F).forEach(([f, v]) => { if (v === null) delete d.SPEC[k][id][f]; else d.SPEC[k][id][f] = v; }))); d.SPEC.water['1A'].cm = 1.11; d.SPEC.cold['1A'].n = '改名'; const n = migrateDraft(d, BASELINE), keep = d.SPEC.water['1A'].cm === 1.11 && d.SPEC.cold['1A'].n === '改名' && d._v === 3; d.SPEC.water['1A'].cm = BASELINE.SPEC.water['1A'].cm; d.SPEC.cold['1A'].n = BASELINE.SPEC.cold['1A'].n; const eq = (a, b) => a && typeof a === 'object' ? Object.keys(Object.assign({}, a, b)).every(k => eq(a[k], b && b[k])) : a === b; return { n, keep, same: eq(d.SPEC, BASELINE.SPEC) }; });
  ok(mg.n > 90 && mg.keep && mg.same, '舊暫存換成新平衡、自己改的留著 ' + JSON.stringify(mg));
  const ai = await pg.evaluate(() => { const js = buildJsModuleString(), G = { TRAIT: {}, HERO_COMBO: {}, HIDE: {} }; new Function('GD', js)(G); const saved = JSON.parse(localStorage.getItem(OVERRIDE_KEY)); return { p: G._pendingAiSpecs, badge: !!document.querySelector('[data-node="zz"] .gv-ai'), ls: saved._pendingAiSpecs.length, v: saved._v === GD.DATA_V, js, bar: document.querySelector('#lightBar').textContent }; });
  ok(ai.p.length === 1 && ai.p[0].id === 'SPEC.cold.zz' && ai.p[0].note === '碰到就變石頭 3 秒' && ai.p[0].d === '把害蟲變成石頭' && ai.badge && ai.ls === 1 && ai.v, '編輯器:待 AI 設計 → _pendingAiSpecs、紫色徽章');
  // 復原、匯入
  const im = await pg.evaluate(js => { while (UNDO_STACK.length) undo(); const back = !DATA.SPEC.cold.zz && !DATA.SPEC.cold['1A'].d.includes('聚怪'); openImportModal(); document.getElementById('importTextArea').value = js; parseImportPreview(); const t = document.getElementById('importDiffBox').textContent; applyImportedData(); return { back, t: t.slice(0, 200), in: !!DATA.SPEC.cold.zz, ai: GV.pending(DATA).length, c: DATA.COMBAT.ELEM_X && !!DATA.COMBAT.P_COUNTER.pierce }; }, ai.js);
  ok(im.back && im.in && im.ai === 1 && im.c && !/失敗/.test(im.t), '編輯器:復原、匯入 ' + JSON.stringify(im));
  // 改數值 → 儀表板馬上變
  const b = await pg.evaluate(() => { mutate(() => { DATA.SPEC.water['1A'].dm = 5; }); switchTab('F'); return [UI.bal.bad.some(x => x.k === 'water' && x.id === '1A'), document.querySelector('#lightBar').textContent.includes('超出')]; }); ok(b.every(Boolean), '編輯器:數值改太強,儀表板馬上亮紅燈');
  const s = await pg.evaluate(() => { document.getElementById('searchInput').value = '聲波'; document.getElementById('searchInput').dispatchEvent(new Event('input')); switchTab('A'); const n = document.querySelectorAll('.tower-item').length; STATE.search = ''; UI.filt.sc = 'ctl'; render(); const m = document.querySelectorAll('.tower-item').length; UI.filt.sc = ''; UI.filt.st = 'ai'; render(); const q = document.querySelectorAll('.tower-item').length; UI.filt.st = ''; render(); return [n, m, q]; }); ok(s[0] > 0 && s[0] < 30 && s[1] >= 7 && s[1] < 12 && s[2] === 1, '編輯器:搜尋和篩選 ' + s);
  ok(!er.length, '編輯器:沒有 console error ' + er.slice(0, 4).join('|')); await pg.close();
};
/** 試看板:每個頁籤都畫得出來、手機寬度不會整頁左右跑、沒有任何會存檔的東西 */
exports.board = async (open, ok) => {
  for (const [n, vp] of [['電腦', { width: 1280, height: 800 }], ['手機', { width: 390, height: 800 }]]) {
    const [pg, er] = await open('/tools/guard_dashboard.html', vp);
    const r = await pg.evaluate(async () => {
      const bad = [], before = JSON.stringify(localStorage); const go = (t, a) => { show(t, a); const h = document.querySelector('#main').innerHTML; if (/undefined|\[object Object\]|NaN/.test(h)) bad.push(t + (a || '') + ' 怪字 ' + /.{40}(undefined|\[object Object\]|NaN).{20}/.exec(h.replace(/\s+/g, ' '))); if (document.querySelector('#main').textContent.length < 200 || /畫不出來/.test(h)) bad.push(t + (a || '') + ' 空的'); if (document.documentElement.scrollWidth > innerWidth + 1) bad.push(t + (a || '') + ' 整頁太寬 ' + document.documentElement.scrollWidth); };
      for (const [t] of TABS) go(t); for (const k of GD.TOWER_KEYS.filter(k => !GD.TOWERS[k].pol)) { go('tree', k); if (document.querySelectorAll('.gv-tree svg.ln path').length < 13) bad.push(k + ' 連線'); } for (const m of ['tt', 'th', 'hc', 'hide', 'lv', 'rx']) go('inter', m); show('sum');
      return { bad, ver: document.querySelector('#ver').textContent, inp: document.querySelectorAll('input,textarea,select').length, same: before === JSON.stringify(localStorage) };
    });
    ok(!r.bad.length, '試看板(' + n + '):九個頁籤、28 棵樹 ' + r.bad.slice(0, 5).join('|')); ok(/eel-v\d+/.test(r.ver), '試看板(' + n + '):' + r.ver); ok(!r.inp && r.same, '試看板(' + n + '):唯讀'); ok(!er.length, '試看板(' + n + '):沒有 console error ' + er.slice(0, 4).join('|')); await pg.close();
  }
};
