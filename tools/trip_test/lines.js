// 新線圖上色:線圖和全彩圖成對、每一格都點得到、舊作品(珍藏版)一個字都沒變又能編輯、新的可以再拿一次、新玩家拿不到舊圖、找不同每一關都湊得出差異、離線不卡住
const fs = require('fs'), path = require('path'), { run } = require('./lib');
run('lines', async ({ open, ok, wait, root }) => {
  const [pg, er] = await open({ save: { friends: ['barbet'] } });
  const ids = await pg.evaluate(() => ({ friends: [...FRIEND_COLOR], postcards: [...CARD_IMG] }));
  const mis = Object.entries(ids).flatMap(([k, a]) => { const d = fs.readdirSync(path.join(root, 'img/lines', k)).map(f => f.slice(0, -4)); return [...a.filter(i => !d.includes(i)), ...d.filter(i => !a.includes(i))].map(i => k + '/' + i); });
  ok(!mis.length, `線圖和全彩圖成對:朋友 ${ids.friends.length}、明信片 ${ids.postcards.length} ${mis.slice(0, 5)}`);

  // 每一格都點得到、點了會上色(用真的畫面座標找最上面那一塊)
  const tap = await pg.evaluate(async ids => {
    const bad = []; let n = 0;
    for (const [kind, a] of Object.entries(ids)) for (const id of a) {
      const A = await lineArt(kind, id), sc = screen('bg-game', '<div id="play"></div>'); colorGame(sc.querySelector('#play'), () => { }, A.regs.map(d => ['', kind === 'friends' ? `<g transform="translate(120 20)">${d}</g>` : d]), lineTop(A), null, { la: 1, noStk: true });
      const sv = document.getElementById('sv'), hit = new Set(); n += A.regs.length;
      sv.querySelectorAll('.rg').forEach(g => { const b = g.getBoundingClientRect(); for (const k of [2, 5, 11, 23, 47]) for (let i = 1; i < k; i++) for (let j = 1; j < k; j++) { const e = document.elementFromPoint(b.left + b.width * i / k, b.top + b.height * j / k); if (e && g.contains(e)) return hit.add(g.dataset.i); } });
      const g0 = sv.querySelector('.rg'); g0.onpointerdown(); if (hit.size !== A.regs.length || g0.getAttribute('fill') === PAPER) bad.push(`${id} ${hit.size}/${A.regs.length}`);
    } return { bad, n };
  }, ids); ok(!tap.bad.length, `每一格都點得到(共 ${tap.n} 格) ${tap.bad.length} 張有問題 ${tap.bad.slice(0, 6)}`);

  // 找不同:有新圖的每個景點、每一關
  const df = await pg.evaluate(async ids => {
    const lv = MGL.diff.map((l, i) => [i, l]).filter(([, l]) => !l.ob), bad = []; let n = 0, max = 0;
    for (const [j, id] of ids.entries()) { const loc = LOCS.find(l => l.id === id); if (!loc) continue; for (const [i, l] of j % 6 ? [lv[j % lv.length]] : lv) {
      S.resume = null; const sc = screen('bg-game', '<div id="play"></div>'), g = GAMES.diff(sc.querySelector('#play'), () => { }, loc, [Object.assign({}, l, { m: 'a' })]); await new Promise(r => setTimeout(r, 25));
      const D = __diff.diffs, a = [...sc.querySelectorAll('svg')].slice(0, 2).map(s => [...s.querySelectorAll('.rg')].map(e => e.getAttribute('fill')).join()); n++;
      if (!__diff.la || !D || D.length < (l.n || 5) || (/[chb]/.test((l.k || 'chs')[0]) && a[0] === a[1])) bad.push(`${id}#${i + 1} ${D && D.length}/${l.n}`); max = Math.max(max, D ? D.length : 0); g.stop();
    } } return { bad, n, max };
  }, ids.postcards); ok(!df.bad.length, `找不同用新圖,差異都夠(${df.n} 次) ${df.bad.length} 次有問題 ${df.bad.slice(0, 5)}`);

  // 舊玩家:舊的景點明信片、自己設計的、朋友明信片、貼紙
  const L = 'dadaocheng', F = ids.friends.includes('barbet') ? 'barbet' : ids.friends[0];
  const old = '<g class="rg" data-i="0" fill="#e53935"><rect width="600" height="400"/></g><g id="ink"></g>';
  const seed = await pg.evaluate(([L, F, old]) => {
    S.friends = [F]; S.cards = { ['scene_' + L]: { t: '舊明信片', svg: old, st: { fills: { 0: '#e53935' }, strokes: [] } }, ['mine_' + L]: { t: '舊設計', svg: old, st: { fills: { 0: '#e53935' }, strokes: [] } }, ['card_' + F]: { t: '舊朋友明信片', svg: old, v: 2, st: { fills: { 0: '#e53935' }, strokes: [] } } };
    S.stickers = { [F]: { svg: old.replace('class="rg"', 'class="sg"'), bb: [0, 0, 600, 400] } }; save(); window.__old = JSON.stringify([S.cards, S.stickers]);
    const l = LOCS.find(l => l.id === L); return { todo: stkTodo(F), old: ['scene_' + L, 'mine_' + L, 'card_' + F].map(cardOld), nx: (nextCardLoc(l) || {}).id, all: cardKeys(l) };
  }, [L, F, old]); ok(seed.todo && seed.old.every(x => x) && seed.nx === L, '手上只有舊的:可以再拿一次新的 ' + JSON.stringify(seed));
  const same = () => pg.evaluate(() => { const [c, s] = JSON.parse(__old); return Object.keys(c).every(k => JSON.stringify(S.cards[k]) === JSON.stringify(c[k])) && Object.keys(s).every(k => JSON.stringify(S.stickers[k]) === JSON.stringify(s[k])); });
  let r = await pg.evaluate(L => { const l = LOCS.find(l => l.id === L); cardKeys(l).forEach(k => { S.cards[k] = S.cards[k] || { t: 'x', svg: '' }; }); const lit = cardsDone(l); cardKeys(l).filter(k => k !== 'scene_' + L).forEach(k => delete S.cards[k]); giveCard(l, () => { }); document.querySelectorAll('.overlay').forEach(o => o.remove()); return { lit, k: Object.keys(S.cards).filter(k => k.startsWith('scene_')), la: S.cards['scene_' + L + '~n'], nx: (nextCardLoc(l) || {}).id, loc: cardLoc('scene_' + L + '~n').id }; }, L);
  ok(r.lit && r.k.length === 2 && r.la.la === L && r.la.svg.includes('img/postcards/' + L) && r.nx !== L && r.loc === L && await same(), '再拿一次:新舊並存、舊的沒變、旅遊書的燈沒熄');

  // 畫圖的共用動作:等線圖、塗三格、存起來
  const paint = async (n = 3) => { if (!await wait(pg, () => document.getElementById('sv'))) return 'no sv'; return pg.evaluate(async n => { const g = [...document.querySelectorAll('#sv .rg')]; g.slice(0, n).forEach(x => x.onpointerdown()); const b = [...document.querySelectorAll('#play .btn')].find(b => /完成/.test(b.textContent.replace(/[ㄅ-ㄩˊˇˋ˙\s]/g, ''))); if (!b) return 'no btn'; b.click(); await new Promise(r => setTimeout(r, 150)); return g.length; }, n); };
  await pg.evaluate(L => designCard(LOCS.find(l => l.id === L), () => { }), L); let a = await paint();
  r = await pg.evaluate(L => { const c = S.cards['mine_' + L + '~n']; return c && { la: c.la, fills: Object.keys(c.st.fills).length, kb: Math.round(c.svg.length / 1024), rg: (c.svg.match(/class="rg"/g) || []).length }; }, L);
  ok(r && r.la === L && r.fills === 3 && r.rg === 3 && await same(), `自己設計用新線圖(${a} 格),存檔只留塗過的格子 ` + JSON.stringify(r));

  await pg.evaluate(F => { window.__done = 0; stickerColor(F, () => { __done = 1; }); }, F); a = await paint(); await wait(pg, () => window.__done);
  r = await pg.evaluate(F => { const s = S.stickers[F + '~n']; return s && { la: s.la, bb: s.bb, todo: stkTodo(F), of: stkOf(F) === s, kb: Math.round(s.svg.length / 1024), left: /id="|<defs|filter/.test(s.svg) }; }, F);
  ok(r && r.la && !r.todo && r.of && !r.left && r.bb[2] > 100 && r.bb[2] < 400 && await same(), `新貼紙(${a} 格) ` + JSON.stringify(r));
  await pg.evaluate(F => { window.__done = 0; postcard(F, () => { __done = 1; }); }, F); a = await paint(); await wait(pg, () => window.__done);
  r = await pg.evaluate(F => { const c = S.cards['card_' + F + '~n']; return c && { la: c.la, v: c.v, bg: CARD_IMG.has(c.la) }; }, F); ok(r && r.bg && r.v === 2 && await same(), `朋友明信片的背景用新線圖(${a} 格) ` + JSON.stringify(r));

  // 編輯:舊的用舊線圖、新的載回同一張線圖,都不會存到對方那裡
  for (const [k, nw] of [['mine_' + L, 0], ['mine_' + L + '~n', 1], ['card_' + F, 0], ['card_' + F + '~n', 1]]) {
    await pg.evaluate(k => { const { [k]: _, ...o } = S.cards; window.__rest = JSON.stringify(o); editCard(k); }, k); await wait(pg, () => document.getElementById('sv'));
    r = await pg.evaluate(async k => { const n = document.querySelectorAll('#sv .rg').length, f = [...document.querySelectorAll('#sv .rg')].filter(g => g.getAttribute('fill') !== PAPER).length, was = S.cards[k].la; [...document.querySelectorAll('#sv .rg')].pop().onpointerdown(); [...document.querySelectorAll('#play .btn')].find(b => /完成/.test(b.textContent.replace(/[ㄅ-ㄩˊˇˋ˙\s]/g, ''))).click(); await new Promise(r => setTimeout(r, 100)); const { [k]: c, ...o } = S.cards; return { n, f, la: c.la, was, rest: JSON.stringify(o) === __rest, fills: Object.keys(c.st.fills).length }; }, k);
    ok(r.rest && r.la === r.was && !!r.la === !!nw && r.f === (nw ? 3 : 1) && r.fills === r.f + 1, `繼續編輯 ${k} ` + JSON.stringify(r)); await pg.waitForTimeout(950);
  }
  // 重畫過線稿的景點:重畫以前的作品(沒記格子數)、用舊線稿畫的、用新線稿畫的,都要載回自己那一張
  r = await pg.evaluate(async () => {
    const out = [], keep = JSON.stringify(S.cards);
    for (const id of Object.keys(LINE_OLD)) {
      const O = await lineArt('postcards_old', id), N = await lineArt('postcards', id); if (O.regs.length !== LINE_OLD[id] || N.regs.length === O.regs.length) out.push(id + ' 格子數不對');
      for (const [n, want] of [[undefined, O], [O.regs.length, O], [N.regs.length, N]]) for (const key of ['mine_' + id, 'card_dot']) {
        S.cards[key] = { t: 'x', svg: '', v: 2, la: id, st: { n, fills: { 3: '#e53935' }, strokes: [] } }; editCard(key);
        for (let i = 0; i < 100 && !document.getElementById('sv'); i++) await new Promise(r => setTimeout(r, 20));
        const g = [...document.querySelectorAll('#sv .rg')], d = x => / d="([^"]+)"/.exec(x)[1];
        if (g.length !== want.regs.length || g[3].querySelector('path').getAttribute('d') !== d(want.regs[3]) || g[3].getAttribute('fill') !== '#e53935') out.push(`${key} ${n}→${g.length}`);
        [...document.querySelectorAll('button')].find(b => b.textContent.replace(/[^一-龥]/g, '').includes('完成')).click(); if (S.cards[key].st.n !== want.regs.length || S.cards[key].la !== id) out.push(`${key} 存回 ${S.cards[key].st.n}`); await new Promise(r => setTimeout(r, 950));
      }
    } S.cards = JSON.parse(keep); save(); return out;
  }); ok(!r.length, '重畫過的線稿:以前的作品用舊線稿、新作品用新線稿 ' + r);

  // 收藏頁:新舊都在,舊的標珍藏版;存檔、重開之後還在
  const cnt = () => pg.evaluate(() => { document.querySelectorAll('.overlay').forEach(o => o.remove()); collection(); const o = [...document.querySelectorAll('.overlay')].pop(), go = t => { o.querySelector(`.ctab[data-t="${t}"]`).click(); return o.querySelectorAll('.oldtag').length; }, t = go('明信片'), c = o.querySelectorAll('.pcard').length; return { c, t: t + go('貼紙') }; });
  r = await cnt(); ok(r.c === 6 && r.t === 4, '收藏:6 張明信片、4 個珍藏版 ' + JSON.stringify(r));
  r = await pg.evaluate(async () => { const [light] = splitArt(S), b = JSON.parse(JSON.stringify(light)); return { la: Object.values(b.cards).filter(c => c.la).length + Object.values(b.stickers).filter(c => c.la).length }; }); ok(r.la === 4, '存檔分開存以後,la 還在主存檔裡 ' + JSON.stringify(r));

  // 新玩家:有新圖的景點和朋友只拿得到新的,而且用原本的 key
  r = await pg.evaluate(async ([L, ids]) => {
    S.cards = {}; S.stickers = {}; const o = []; for (const l of LOCS.filter(l => CARD_IMG.has(l.id))) { let i = 0; while (nextCardLoc(l) && i++ < 5) { giveCard(l, () => { }); document.querySelectorAll('.overlay').forEach(x => x.remove()); } }
    const ks = Object.keys(S.cards); return { n: ks.length, tilde: ks.filter(k => k.endsWith('~n')), old: ks.filter(cardOld), key: stkKey(ids[0]) === ids[0], bg: ids.filter(f => FRIENDS[f] && !lineBg(f)).length };
  }, [L, ids.friends]); ok(r.n >= 61 && !r.tilde.length && !r.old.length && r.key, '新玩家拿不到舊圖 ' + JSON.stringify(r));

  // 沒有網路又沒存過:說一聲就接著走,不卡住
  const [p2, e2, c2] = await open({}); await c2.route('**/img/lines/**', q => q.abort());
  r = await p2.evaluate(async ([L, F]) => { const o = {}; for (const [k, f] of [['card', cb => scenePostcard(LOCS.find(l => l.id === L), cb)], ['stk', cb => stickerColor(F, cb)], ['fcard', cb => postcard(F, cb)]]) o[k] = await new Promise(r => { f(() => r(1)); setTimeout(() => r(0), 3000); });
    const sc = screen('bg-game', '<div id="play"></div>'), g = GAMES.diff(sc.querySelector('#play'), () => { }, LOCS.find(l => l.id === L), [Object.assign({}, MGL.diff[0], { m: 'a' })]); await new Promise(r => setTimeout(r, 300)); o.diff = !__diff.la && __diff.diffs.length; g.stop(); o.todo = stkTodo(F); return o; }, [L, F]);
  ok(r.card && r.stk && r.fcard && r.diff && r.todo && !e2.length, '離線:上色先跳過、找不同用舊的風景 ' + JSON.stringify(r) + e2.slice(0, 2));
  ok(!er.length, '沒有錯誤 ' + er.slice(0, 3));
});
