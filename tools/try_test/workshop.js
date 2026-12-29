// 手作棚入口、八張工作臺、材料、舊作品和世界擺設。
module.exports = async (page, ok, H) => {
  const E = H.ev, tap = H.tap;
  await H.open('home');
  await tap('.mw-craft');
  await page.waitForSelector('.pg-workshop');
  ok(await E(() => KIT.page === 'workshop'), '由 3D 小鎮進手作棚');

  await H.open('farm');
  await tap('.pg-farm .crf');
  await page.waitForSelector('.pg-workshop');
  ok(await E(() => KIT.page === 'workshop'), '由農場進手作棚');
  await tap('.ws-farm');
  ok(await page.locator('.pg-farm').isVisible(), '手作棚可回農場');
  await tap('.pg-farm .crf');

  const benches = {
    dye: ['bandana', 'gradient', 'print'],
    knit: ['scarf', 'beanie', 'rug', 'doll'],
    press: ['card', 'crown', 'bookmark', 'pendant'],
    beads: ['beads', 'bracelet', 'chime'],
    wood: ['birdhouse', 'windmill', 'sign', 'stool'],
    clay: ['pinch', 'vase', 'bowl', 'pot'],
    paper: ['fold', 'cut', 'lantern', 'popup'],
    nature: ['cone', 'shell', 'frame']
  };
  const openBench = async key => {
    await tap('.ws-benches');
    await tap(`.ws-bench[data-b=${key}]`);
  };
  const board = page.locator('.ws-board');
  const guide = () => board.evaluate(node => node.dataset);
  async function gesture(mode = 'guided') {
    const { x0, y0, x1, y1, ms, route, hold } = await guide();
    const box = await board.boundingBox();
    const start = [box.x + box.width * x0 / 200, box.y + box.height * y0 / 200];
    const target = mode === 'reverse' ? [2 * x0 - x1, 2 * y0 - y1] : [x1, y1];
    const end = [box.x + box.width * target[0] / 200, box.y + box.height * target[1] / 200];
    await page.mouse.move(...start);
    await page.mouse.down();
    if (mode === 'hold-flick') await H.wait(+ms + 250);
    const path = JSON.parse(route);
    if(mode === 'guided' && path.length > 2){
      for(const [x,y] of path.slice(1))await page.mouse.move(
        box.x + box.width*x/200,box.y + box.height*y/200,{steps:4}
      );
    }else{
      for (let step = 1; step <= 6; step++) {
        if (+ms && mode === 'guided') await H.wait(+ms / 6 + 35);
        await page.mouse.move(start[0] + (end[0] - start[0]) * step / 6, start[1] + (end[1] - start[1]) * step / 6);
      }
    }
    if (+hold && mode === 'guided') await H.wait(+hold + 50);
    await page.mouse.up();
  }
  for (const [key, kinds] of Object.entries(benches)) {
    await openBench(key);
    const projects = await page.locator('.ws-project').evaluateAll(nodes => nodes.map(node => node.dataset.kind));
    ok(kinds.every(kind => projects.includes(kind)), `工作臺 ${key} 的作品`);
  }
  const legacy = new Set(['bandana', 'scarf', 'beanie', 'card', 'crown', 'beads']);
  const finish = page.locator('.ws-finish');
  for (const [key, kinds] of Object.entries(benches)) {
    for (const kind of kinds.filter(kind => !legacy.has(kind))) {
      for (const style of H.zy ? [0] : [0, 1, 2]) {
        await openBench(key);
        await tap(`.ws-project[data-kind=${kind}]`);
        await tap(`.ws-variant[data-style="${style}"]`);
        if (kind === 'vase' && style === 0) {
          const wheelAngle = () => page.locator('.ws-wheel').evaluate(n => n.getCTM().a);
          const before = await wheelAngle();
          await H.wait(150);
          ok(Math.abs(await wheelAngle() - before) > .005, '陶藝轉輪在手指離開時仍轉動');
        }
        let count = 0;
        while (await finish.isDisabled() && count++ < 8) {
          const next = await guide();
          if (kind === 'vase' && style === 0 && +next.ms) {
            for (const mode of ['flick', 'hold-flick']) {
              await gesture(mode);
              ok(JSON.stringify(await guide()) === JSON.stringify(next), `拉坯拒絕 ${mode}`);
            }
          }
          if (kind === 'fold' && style === 0 && count === 2) {
            await gesture('reverse');
            ok(JSON.stringify(await guide()) === JSON.stringify(next), '逆著對摺方向不會進到下一步');
          }
          if (kind === 'rug' && style === 0 && count === 1) {
            await gesture('straight');
            ok(JSON.stringify(await guide()) === JSON.stringify(next), '織布要穿過織線的各個落點');
          }
          if (kind === 'print' && style === 0 && +next.hold && count === 2) {
            await gesture('quick');
            ok(JSON.stringify(await guide()) === JSON.stringify(next), '拓印到位後需要按住');
          }
          await gesture();
        }
        ok(await finish.isEnabled(), `${kind} 第 ${style + 1} 種樣式的完整手勢`);
        if (style === 0 && kind !== 'windmill' && await finish.isEnabled()) {
          await tap('.ws-finish');
          await tap('.win .row .bt');
          const item = await E(() => T.workshop.works.at(-1));
          ok(item?.kind === kind && item.style === style && item.steps.length >= 3, `${kind} 能保存作品`);
        } else {
          await tap('.ws-back');
          await H.talk([2]);
        }
      }
    }
  }
  await E(() => {
    give('shell', 2);
    delete T.workshop;
    const scarf = { id: 'legacy-scarf', n: '小圍巾', type: 'scarf', c: ['#e2839c', '#ffffff'], rows: '0011' };
    T.craft.push(scarf);
    wearOn('eela', scarf);
    saveNow();
  });
  await page.reload();
  await page.waitForSelector('.pg-workshop');
  ok(await E(() => !!T.workshop && T.craft.some(i => i.id === 'legacy-scarf') && T.wear.eela.neck.id === 'legacy-scarf'), '從 #workshop 讀取舊存檔時保留原本的作品和穿戴');
  await openBench('wood');
  await tap('.ws-project[data-kind=windmill]');
  await gesture();
  await tap('.ws-back');
  await H.talk([1]);
  await page.reload();
  await page.waitForSelector('.pg-workshop');
  await openBench('wood');
  await tap('.ws-project[data-kind=windmill]');
  ok((await guide()).y0 === '84', '保留草稿後重新開啟可接著裝風車葉片');
  await tap('.ws-back');
  await H.talk([2]);
  ok(await E(() => !T.workshop.drafts.windmill), '放棄草稿只清除該作品草稿');
  await tap('.ws-storage');
  ok(await page.locator('.ws-materials .bgi').filter({ hasText: /貝.*殼/ }).isVisible(), '材料收納顯示背包的貝殼');

  await openBench('wood');
  await tap('.ws-project[data-kind=windmill]');
  await tap('.ws-extra');
  await page.locator('.ch').filter({ hasText: /貝.*殼/ }).click();
  const first = await guide();
  await board.click();
  ok((await guide()).x0 === first.x0 && (await guide()).y1 === first.y1, '隨意點一下不會略過成形手勢');
  await gesture();
  await gesture();
  await tap('.ws-undo');
  ok(await page.locator('.ws-finish').isDisabled() && await E(() => has('shell') === 2), '復原一步，材料等完成後才使用');
  await gesture();
  await tap('.ws-color', 5);
  await gesture();
  await tap('.ws-decorate');
  const paint = page.locator('.wf-board');
  const picker = page.locator('.wf-picker');
  const custom = page.locator('.wf-palette + button');
  const fields = picker.locator('.wf-fields input');
  const brush = picker.locator('.wf-hex input');
  ok(await page.locator('.wf-palette button').count() >= 48, '有完整色票可選');
  ok(await page.locator('.wf-palette button').evaluateAll(buttons => buttons.every(b => {
    const box = b.getBoundingClientRect(), dialog = b.closest('.wf-dialog').getBoundingClientRect();
    return Math.min(box.width, box.height) >= 50 && box.top >= Math.max(dialog.top, 0) && box.bottom <= Math.min(dialog.bottom, innerHeight);
  })), '所有色票同時顯示，且都有至少 50 像素的觸控空間');
  await custom.click();
  await brush.fill('#123456');
  ok(await fields.nth(0).inputValue() === '18' && await fields.nth(2).inputValue() === '86', '自選色會同步 RGB');
  for (const [i, value] of ['128', '64', '32'].entries()) await fields.nth(i).fill(value);
  ok(await brush.inputValue() === '#804020', '調整 RGB 可混成指定色');
  await picker.locator('.wf-done').click();
  await page.locator('[data-mode=fill]').click();
  await paint.locator('[data-paint-region]').first().click({ force:true });
  await custom.click();
  await picker.locator('[data-mode=hsl]').click();
  for (const [i, value] of ['180', '100', '50'].entries()) await fields.nth(i).fill(value);
  ok(await brush.inputValue() === '#00ffff', '調整色相、飽和度和亮度可混成指定色');
  await picker.locator('[data-mode=rgb]').click();
  ok(await fields.nth(0).inputValue() === '0' && await fields.nth(1).inputValue() === '255' && await fields.nth(2).inputValue() === '255', '切回 RGB 保持同一個顏色');
  await picker.locator('.wf-done').click();
  await page.locator('[data-mode=pen]').click();
  async function paintPoints(points) {
    const canvas = await paint.boundingBox();
    return points.map(([x, y]) => [canvas.x + canvas.width * x, canvas.y + canvas.height * y]);
  }
  const paintClick = async (x, y) => page.mouse.click(...(await paintPoints([[x, y]]))[0]);
  await page.locator('.wf-width').selectOption('.012');
  await H.drag(await paintPoints([[.45, .30], [.48, .33], [.52, .30]]));
  await page.locator('.wf-width').selectOption('.09');
  await H.drag(await paintPoints([[.42, .60], [.51, .62], [.58, .60]]));
  const strokes = () => paint.locator('polyline[stroke="#00ffff"]').count();
  ok(await strokes() === 2, '能留下細筆和粗筆的軌跡');
  await page.locator('[data-mode=erase]').click();
  await H.drag(await paintPoints([[.45, .30], [.48, .33], [.52, .30]]));
  ok(await strokes() === 1, '橡皮擦刪除選中的線');
  await page.locator('.wf-undo').click();
  ok(await strokes() === 2, '復原恢復擦掉的線');
  await page.locator('.wf-redo').click();
  ok(await strokes() === 1, '重做恢復擦除');
  await page.locator('.wf-undo').click();
  const stamps = page.locator('.wf-stamps button');
  ok(await stamps.count() === 10, '十款貼飾皆可選');
  for (let i = 0; i < 10; i++) {
    await stamps.nth(i).click();
    await paintClick(.38 + i * .026, .49);
  }
  await page.locator('[data-mode=move]').click();
  await H.drag(await paintPoints([[.38, .49], [.38, .43]]));
  await page.locator('.wf-done').click();
  await tap('.ws-finish');
  await page.locator('.nm input').fill('小風車');
  await tap('.win .row .bt');
  await tap('.ws-place[data-slot=field]');
  const mill = await E(() => T.workshop.works.find(i => i.kind === 'windmill'));
  ok(mill?.n === '小風車' && mill.steps.length === 3 && mill.steps.every(step => step.from.length === 2) && new Set(mill.steps.map(step => step.c)).size > 1, '風車作品保存名字、手勢和選色');
  const marks=mill?.finish?.marks||[];
  ok(Object.values(mill?.finish?.regions || {}).includes('#804020'), '風車保存單區填色');
  ok(marks.some(mark => mark.t === 'pen' && mark.w === .012 && mark.p.length > 2) &&
    marks.some(mark => mark.t === 'pen' && mark.w === .09), '風車保存兩種粗細的筆畫');
  ok(new Set(marks.filter(mark => mark.t === 'stamp').map(mark => mark.s)).size === 10 &&
    marks.some(mark => mark.t === 'stamp' && mark.s === 0 && mark.y < .47), '風車保存十款圖案和移動後的位置');
  ok(mill?.extra === 'shell' && await E(() => has('shell') === 1), '選入的貝殼只在完成作品時用掉一個');
  ok(await E(id => T.workshop.placed.field === id && Workshop.placement('field')?.kind === 'windmill', mill?.id), '田地放入完成的風車');
  await H.open('farm');
  ok(await page.locator('.ws-mill[aria-label="小風車"] > svg').isVisible(), '農場畫面顯示玩家的風車');
  await tap('.pg-farm .crf');

  await tap('.ws-cabinet');
  await tap('.ws-work[data-id=legacy-scarf]');
  await tap('.ws-place[data-slot=sheep]');
  ok(await E(() => Workshop.placement('sheep')?.color === '#e2839c' && T.workshop.placed.sheep === 'legacy-scarf'), '舊圍巾可以戴到散步的小羊身上');
  await tap('.ws-place[data-slot=display]');
  await tap('.ws-gallery');
  ok(await page.locator('.ws-slot[data-slot=display]').filter({ hasText: /小.*圍.*巾/ }).isVisible() && await E(() => Workshop.placement('display')?.name === '小圍巾'), '展示區連到收藏櫃裡的同一件作品');

  const day = await E(() => T.day);
  await E(() => nextDay());
  await page.reload();
  await page.waitForSelector('.pg-workshop');
  ok(await E(day => T.day === day + 1 && Workshop.placement('field')?.name === '小風車' && Workshop.placement('sheep')?.name === '小圍巾', day), '隔天重開後仍保留世界擺設');

  await tap('.ws-cabinet');
  await tap(`.ws-work[data-id="${mill?.id}"]`);
  ok(await E(id => JSON.stringify(T.workshop.works.find(i => i.id === id)?.finish), mill?.id) === JSON.stringify(mill?.finish), '重新載入後裝飾資料一致');
  await tap('.ws-place[data-slot=display]');
  ok(await E(() => Workshop.placement('display')?.svg.includes('stroke="#00ffff"')), '展示圖保留玩家畫下的筆跡');
  await tap('.ws-gift');
  await tap('.ch');
  await H.talk([1]);
  ok(await E(() => !T.workshop.gifts.length && Workshop.placement('field')?.name === '小風車'), '取消送禮時作品仍留在田地');
  await tap('.ws-gift');
  await tap('.ch');
  await H.talk();
  ok(await E(id => T.workshop.gifts.some(g => g.id === id && g.to === NPC_IDS[0] && g.day === T.day) && !T.workshop.works.some(i => i.id === id) && !Workshop.placement('field'), mill?.id), '送出的風車離開收藏櫃及田地，保留收禮人和日期');
  ok(await page.locator('.ws-record').filter({ hasText: /小.*風.*車/ }).isVisible(), '送禮紀錄顯示作品名稱');

  await page.goto(H.url + 'try/#craft');
  await page.reload();
  await page.waitForSelector('.pg-craft');
  ok(await E(() => KIT.page === 'craft' && typeof CRAFT.open === 'function'), '舊 #craft 和手作桌入口仍可用');

  await page.addInitScript(() => {
    const context = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...options) {
      return type === 'webgl2' ? null : context.call(this, type, ...options);
    };
  });
  await page.goto(H.url + 'try/?fallback');
  await page.waitForSelector('.vl-find');
  ok(await page.locator('canvas.meadow').count() === 0, '沒有 WebGL 時顯示平面地圖');
  await tap('.vl-find');
  await tap('.vl-workshop');
  ok(await page.locator('.pg-workshop').isVisible(), '平面地圖的目錄仍能開啟手作棚');
};
