// 入口、背包、注音、過一天、換頁
module.exports = async (page, ok, H) => {
  await H.open('home'); await H.look('入口'); await H.shot('home');
  ok(await H.ev(() => document.querySelectorAll('.vl-site').length) === 3, '地圖上有三個建築入口');
  for (const p of ['ranch', 'farm', 'town', 'clinic']) { if (!await H.ev(p => !!PAGE[p], p)) { ok(false, '沒有這一頁:' + p); continue; } await H.open(p); await H.talk(); ok(await H.ev(() => !!document.querySelector('.tb .home')), p + ' 有回小鎮的按鈕'); }
  const d = await H.ev(() => T.day); await H.open('home'); await H.ev(() => nextDay()); await H.wait(900); ok(await H.ev(() => T.day) === d + 1, '過一天,天數加一');
  await H.ev(() => { give('corn', 3); give('wool', 2); T.craft.push({ id: 'x', type: 'scarf', n: '圍巾', c: ['#f29a94', '#fff'], pat: 'stripe' }); openBag(); }); await H.wait(200); await H.look('背包');
  ok(await H.ev(() => { take('corn', 3); return !has('corn') && take('corn', 1) === false; }), '東西不夠就拿不走');
  const miss = await H.ev(() => { ZY_ON = true; Object.values(ITEM).forEach(i => zh(i.n)); Object.values(NPC).forEach(i => zh(i.n + i.sp)); return [...KIT.noZy].join(''); }); await H.ev(z => { ZY_ON = !!z; }, H.zy); ok(!miss, '沒有注音:' + miss);
};
