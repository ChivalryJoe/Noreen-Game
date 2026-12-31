// 選地點抽屜和門牌:每一個地方都到得了門口、不會自己進門;門牌走近才出現、不互相蓋住
module.exports = async (page, ok, H) => {
  const plates = () => H.ev(() => { const { leader, plates } = Meadow.see(), on = plates.filter(p => !p.node.hidden).map(p => ({ k: p.node.dataset.destination, d: Math.hypot(p.x - leader.x, p.z - leader.z), r: p.node.getBoundingClientRect().toJSON() })), hit = [];
    on.forEach((a, i) => on.slice(i + 1).forEach(b => { if (Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 1 && Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > 1) hit.push(a.k + '×' + b.k); }));
    document.querySelectorAll('.vl-hud>*,.vl-dock .bt,.mw-clock,.vl-zoom .bt').forEach(e => { const q = e.getBoundingClientRect(); if (q.width) on.forEach(a => { if (Math.min(a.r.right, q.right) - Math.max(a.r.left, q.left) > 1 && Math.min(a.r.bottom, q.bottom) - Math.max(a.r.top, q.top) > 1) hit.push(a.k + '×' + e.className); }); });
    return { n: on.length, far: on.filter(p => p.d > 10).map(p => p.k), hit }; });
  const hud = await H.ev(() => { const L = [...document.querySelectorAll('.vl-hud>*,.vl-dock .bt,.mw-clock,.vl-zoom .bt')].map(e => [e.className, e.getBoundingClientRect()]).filter(x => x[1].width), out = []; L.forEach(([a, p], i) => L.slice(i + 1).forEach(([b, q]) => { if (Math.min(p.right, q.right) - Math.max(p.left, q.left) > 1 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 1) out.push(a + '×' + b); })); return out; });
  ok(!hud.length, '畫面上的按鈕不重疊:' + hud); await H.look('小鎮');
  await H.tap('.vl-menu'); await H.look('抽屜'); const all = await page.locator('[data-place]').evaluateAll(b => b.map(x => x.dataset.place)); await H.tap('.vl-drawer .shut'); ok(!await page.locator('.vl-drawer').count(), '按叉叉收起'); ok(all.length === 25 && !all.includes('gearworks'), '25 個地方,沒有還沒發現的工廠:' + all);
  let seen = 0; const bad = [];
  for (const k of all) {
    await H.place(k); await H.wait(120);
    const r = await H.ev(k => { const { leader, targets } = Meadow.see(), t = targets.find(q => q.k === (k === 'craft' ? 'workshop' : k)); return { page: KIT.page, win: !!$('.mask'), d: t ? Math.hypot(leader.x - t.entry[0], leader.z - t.entry[1]) : 0 }; }, k);
    if (r.page !== 'home' || r.win || r.d > 1.6) bad.push(k + JSON.stringify(r)); const p = await plates(); seen += p.n; if (p.far.length || p.hit.length) bad.push(k + ' 門牌 ' + JSON.stringify(p));
  }
  ok(!bad.length, '每個地方都站在門口、門牌不重疊:' + bad.join(' ')); ok(seen > all.length, '走近看得到門牌:' + seen);
  await H.enter('school'); await H.look('學校'); await H.tap('.tp-card'); ok(await page.locator('.tp-step').count() === 3, '學校原本的觀察卡還在'); await H.tap('.wx');
  await H.ev(() => { Meadow.see().find('school'); }); await page.locator('.tp-lab').waitFor(); await H.tap('.tp-lab'); ok(await H.ev(() => KIT.page) === 'hall', '實驗教室進遊戲廳'); await H.tap('.tb .home'); ok(await H.ev(() => KIT.page) === 'home', '回到小鎮');
};
