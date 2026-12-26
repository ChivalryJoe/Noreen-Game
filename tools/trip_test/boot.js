// 開機、地圖、選站模式沒有錯誤
const { run } = require('./lib');
run('boot', async ({ open, ok }) => {
  const [pg, er] = await open({ zy: true });
  const r = await pg.evaluate(async () => {
    const w = ms => new Promise(r => setTimeout(r, ms)); home(true); await w(300); const h = !!document.querySelector('.btn');
    mapPick({ title: '選第一站', home: 'jiufen', lv: l => l.id === 'jiufen' ? 2 : 0, order: { jiufen: 1 }, note: () => '交通 5 元', act: l => l.id === 'jiufen' ? ['加進行程', () => { window.__p = l.id; }] : null, back: () => home() }); await w(500); document.querySelector(".pin.lv2").click(); await w(500);
    const g = [...document.querySelectorAll('.btn')].find(b => /加進行程/.test(b.textContent.replace(/[ㄅ-ㄩˊˇˋ˙\s]/g, ''))); if (g) g.click();
    return { h, n: document.querySelectorAll('.pin').length, l2: document.querySelectorAll('.pin.lv2').length, no: document.querySelectorAll('.pno').length, p: window.__p, km: typeof tfKm, tt: Object.keys(TT_LOC).length, trip: S.trip, v: S.ver };
  });
  ok(r.h && r.n > 0, '主畫面和地圖打得開 ' + JSON.stringify(r)); ok(r.l2 === 1 && r.no === 1 && r.p === 'jiufen', '選站模式:亮燈、順序、按鈕'); ok(r.tt === 138 && r.km === 'function', '新檔案有載入'); ok(!er.length, '沒有錯誤 ' + er.slice(0, 4).join(' | '));
  // 第一次打開這一版:先請大人設密碼,可以之後再設;第二次就不問
  const [p2, e2] = await open(), tap = t => p2.evaluate(t => { const T = e => e.textContent.replace(/[ㄅ-ㄩˊˇˋ˙\s]/g, ''), b = [...document.querySelectorAll('.btn')].filter(b => T(b).includes(t)).pop(); if (b) b.click(); return !!b; }, t), enter = async n => { await p2.evaluate(n => { start(); document.querySelector('#nm').value = n; }, n); await tap('開始'); await p2.waitForTimeout(500); return p2.evaluate(() => [...document.querySelectorAll('.overlay')].map(o => o.textContent.replace(/[ㄅ-ㄩˊˇˋ˙\s]/g, '')).join().slice(0, 60)); };
  const a = await enter('甲'), later = await tap('之後再設'); await p2.waitForTimeout(400); const pk = await p2.evaluate(() => !document.querySelector('.overlay') && !document.querySelector('#nm')), b = await enter('乙');
  ok(/請大人來設密碼/.test(a) && later && pk && !/密碼/.test(b), '第一次先請大人設密碼,按「之後再設」照樣能玩,第二次不問 ' + [a, later, pk, b]); ok(!e2.length, '開始畫面沒有錯誤 ' + e2.slice(0, 3));
});
