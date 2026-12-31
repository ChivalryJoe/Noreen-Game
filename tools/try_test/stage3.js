// 九格田及牧場在立體小鎮操作，並讀回 v1 存檔。
module.exports = async (page, ok, H) => {
  const { ev, tap } = H;
  const old = await ev(() => JSON.stringify({
      v: 1, day: 11, zy: T.zy, mute: 1, money: 72, eel: 'b',
      bag: { s_corn: 2, radish: 4, corn: 3 },
      farm: {
        plots: [
          { crop: 'radish', d: 1, seed: 406, water: 1, weed: 1, comp: 1, troub: 1 },
          { crop: 'tomato', d: 0, seed: 217, tr: 'bug' },
          { crop: 'corn', d: 1, seed: 134, gene: 'w', mix: { 5: 'p' } }
        ],
        shelf: [{ crop: 'pumpkin', shape: 'round' }],
        more: { 1: [{ crop: 'apple', d: 1, seed: 103 }] },
        wish: 'applepie'
      },
      ranch: {
        A: PAGE.ranch.rules.SPS.map((sp, i) => ({
          id: 'old_' + sp, sp, n: ['小雲', '豆花', '海星', '阿福', '泡芙', '小雨', '花生', '多多'][i],
          per: ['clingy', 'shy', 'greedy', 'play', 'sleepy', 'clean'][i % 6],
          hp: i < 2 ? 20 : 2, live: i === 0 ? 1 : 0, skin: 1
        })).concat([{ id: 'away_duck', sp: 'duck', n: '芋圓', away: { to: 'sea', back: 19 } }]),
        fr: { 'old_duck|old_sheep': { n: 4, d: 10 } }
      },
      town: { done: { move: 2 } }
    }));
  // 先離開遊戲頁再換存檔：小鎮還在畫的時候換，會讀到還沒補齊的舊資料
  await page.goto(H.url + 'try/kit.js');
  await ev(s => localStorage.setItem('try_save_v1', s), old);
  await page.goto(H.url + 'try/');
  await page.locator('canvas.meadow').waitFor();
  ok(await ev(() => T.day === 11 && T.money === 72 && T.farm.wish === 'applepie' &&
    T.farm.shelf[0].crop === 'pumpkin' && T.farm.more[1][0].crop === 'apple' &&
    T.farm.plots[2].gene === 'w' && T.farm.plots[2].mix[5] === 'p' &&
    T.ranch.A[0].n === '小雲' && T.ranch.fr['old_duck|old_sheep'].n === 4 &&
    T.ranch.A.at(-1).away.to === 'sea' && T.town.done.move === 2), 'v1 作物、個性、同住、友情、旅行及既有進度');

  const action = key => tap('.mw-actions [data-action="' + key + '"]');
  const destination = async (area, key, value) => {
    await H.place(area);
    await ev(([key, value]) => {
      const { targets, approach, animalEntry } = Meadow.see();
      const item = targets.find(q => q.k === key && (key === 'plot' ? q.index === value : q.animal.record.id === value));
      approach(item, item.animal ? animalEntry(item.animal) : item.entry);
    }, [key, value]);
    await page.locator('.mw-actions[data-' + key + '="' + value + '"]').waitFor({ timeout: 40000 });
  };
  ok(await ev(() => Meadow.see().targets.filter(q => q.k === 'plot').length) === 9, '現有地形有九格可選');
  await destination('farm', 'plot', 4);
  await action('seed'); await tap('.sd[data-c="corn"]'); await tap('.ch', 1);
  ok(await ev(() => T.farm.plots[4].crop === 'corn' && T.farm.plots[4].gene === 'p' && has('s_corn') === 1), '選種與彩色玉米共用存檔');
  await action('water');
  while (await page.locator('.mw-actions [data-action="weed"]').count()) await action('weed');
  await action('comp'); await tap('.cmi', 0); await tap('.cmi', 1); await tap('.cmk .bt');
  ok(await ev(() => {
    const p = T.farm.plots[4];
    return p.water && p.weed && p.comp && p.heaps.length === 1 && PAGE.farm.rules.stageOf(p) === 2;
  }), '澆水、拔草、堆肥及成長狀態共用');
  await destination('farm', 'plot', 1);
  await action('detail');
  ok(await page.locator('.fsub.care .bug').count() === 3, '舊存檔未存小蟲明細時可照顧');
  await ev(() => { KIT.fast = 20; });
  await tap('.fsub.care .trb button');
  await page.waitForFunction(() => T.farm.plots[1].tr === null);
  await tap('.fsub.care .bk');
  ok(await page.locator('canvas.meadow').isVisible(), '處理狀況後回到同一片立體田');
  await destination('farm', 'plot', 0);
  const expected = await ev(() => PAGE.farm.rules.unitsOf(T.farm.plots[0]).filter(u => !PAGE.farm.rules.isOdd(u)).length);
  await action('harvest');
  await page.locator('.fsub.res').waitFor({ timeout: 15000 });
  await tap('.fsub.res .bk');
  ok(await ev(n => !T.farm.plots[0].crop && has('radish') === 4 + n && has('s_radish') === 1, expected), '成熟田只收一次且保留原收益和種子');
  ok(await page.locator('.mw-actions[data-plot="0"] [data-action="seed"]').isVisible(), '收完後原田可再播種');
  await tap('.dayt');
  await page.waitForFunction(() => T.day === 12 && !$('.night'));
  ok(await ev(() => T.farm.plots[4].d === 1 && T.farm.plots[2].d === 2 &&
    PAGE.farm.rules.ripe(T.farm.plots[2])), '既有換日推進九格田，成熟按原規則');

  ok(await ev(() => Meadow.see().targets.filter(q => q.k === 'animal').length) === 7, '住牧場的七隻動物進入場景，住家裡和去旅行的不在');
  await destination('ranch', 'animal', 'old_duck');
  if (H.zy) {
    ok(await ev(() => {
      const title = $('.mw-actions .mw-action-title');
      const chars = $$('.zy > .c', title), columns = $$('.zy > .p', title);
      const type = e => {
        const s = getComputedStyle(e);
        return [s.fontFamily, s.fontSize, s.fontWeight].join('|');
      };
      const long = columns.filter(p => p.classList.contains('p-long'));
      const short = columns.find(p => !p.classList.contains('p-long'));
      return title.children.length === 2 && chars.length > 2 && new Set(chars.map(type)).size === 1 &&
        long.length >= 2 && short && long.every(p => parseFloat(getComputedStyle(p).fontSize) < parseFloat(getComputedStyle(short).fontSize)) &&
        columns.every(p => $$('.sy,.tn,.nd', p).every(s => type(s) === type(p)));
    }), '牧場名稱和個性用相同字體，三符號注音的每個字形及聲調採用縮小字級');
  }
  await action('rename'); await page.locator('.nm input').fill('水花'); await tap('.mask .row .bt');
  await action('pet'); await action('pet'); await action('brush'); await action('play');
  await action('invite'); await H.talk([0]);
  ok(await ev(() => {
    const a = T.ranch.A.find(a => a.id === 'old_duck');
    return a.n === '水花' && a.per === 'shy' && a.live && a.hp === 23 && a.did.pet === T.day;
  }), '自訂改名、摸摸、梳毛、玩耍及同日親密度上限');
  await H.enter('eelhome');
  ok(await page.locator('.eel-guest').count() === 2 &&
    (await page.locator('.eel-pet b').allTextContents()).some(t => t.replace(/[ㄅ-ㄩˊˇˋ˙]/g, '') === '水花'),
  '鰻的家顯示已入住的新舊動物');
  await page.reload();
  await page.locator('.eel-guest').first().waitFor();
  ok(await ev(() => T.ranch.A.find(a => a.id === 'old_duck').n === '水花' &&
    T.farm.plots[4].gene === 'p' && T.farm.plots[4].comp && T.farm.plots[1].troub &&
    T.ranch.A[0].id === 'old_sheep' && T.ranch.A.at(-1).away.back === 19 && T.town.done.move === 2),
  '重新載入保留農牧進度與既有英文代號');
  await H.open('ranch', { v: 'barn' });
  ok(await page.locator('.r-card .r-rename').count() === 9, '牧場名單每隻都有取名字按鈕');
  await tap('.r-card .r-rename', 8);
  await page.locator('.nm input').fill('小浪');
  await tap('.mask .row .bt');
  ok(await ev(() => T.ranch.A.at(-1).n === '小浪' && T.ranch.A.at(-1).away.to === 'sea'),
    '旅行中的動物也可以改名，旅行進度仍在');
};
