// node tools/hn_play_test.js — 觸控、計分、結算與畫面回歸
const { run } = require('./trip_test/lib');
run('hornet', async ({ open, ok, wait }) => {
  const [pg, errors, ctx] = await open({ zy: true });
  pg.on('console', m => { if (m.type() === 'error' && /Failed to load resource/.test(m.text())) errors.push(m.text()); });
  const touch = await ctx.newCDPSession(pg);
  await touch.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  const layout = async selector => {
    await pg.waitForTimeout(450);
    const bad = await pg.evaluate(sel => {
      const boxes = [...document.querySelectorAll(sel)].map(el => el.getBoundingClientRect()).filter(r => r.width);
      if (boxes.length < 3) return [boxes.length];
      return boxes.filter((b,i) => b.x < -1 || b.y < -1 || b.right > innerWidth+1 || b.bottom > innerHeight+1 ||
        boxes.slice(i+1).some(r => Math.min(b.right,r.right)-Math.max(b.left,r.left)>1 &&
          Math.min(b.bottom,r.bottom)-Math.max(b.top,r.top)>1)).map(r => r.toJSON());
    }, selector);
    ok(!bad.length, selector+' 按鈕無重疊、出界 '+JSON.stringify(bad));
  };
  await pg.evaluate(() => { mgState().seen = { bridge: 1 }; mgList('bridge'); });
  await pg.locator('#mgl .mgcell').first().click();
  await pg.waitForSelector('#play canvas');
  const controls = '#stage .scr button';
  await layout(controls);
  await pg.setViewportSize({ width: 768, height: 1024 });
  await layout(controls);
  await pg.setViewportSize({ width: 1180, height: 820 });
  await layout(controls);
  const cv = await pg.locator('#play canvas').boundingBox();
  const send = (type, x, y) => touch.send('Input.dispatchTouchEvent', { type,
    touchPoints: x == null ? [] : [{ x:cv.x+x*cv.width/1024, y:cv.y+y*cv.height/540 }] });
  const press = async i => {
    const r = await pg.locator('#play button').nth(i).boundingBox();
    await touch.send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[{ x:r.x+r.width/2, y:r.y+r.height/2 }] });
    await send('touchEnd');
    await pg.waitForTimeout(150);
  };
  await send('touchStart',300,300); await send('touchCancel');
  ok(await pg.evaluate(() => __hn.W.ink === 1), '短點耗墨');
  await press(2);
  ok(await pg.evaluate(() => !__hn.drawn.length), '取消觸控後可復原');
  await press(0);
  ok(await wait(pg, () => __hn.fails === 1), '空白放蜂受擊後恢復畫線');
  await send('touchStart',440,440);
  for (let i=1;i<=15;i++) await send('touchMove',440+50*i/15,440-13*i);
  await send('touchEnd');
  ok(await pg.evaluate(() => __hn.W.ink > 190 && __hn.drawn.length === 1), '縮放後觸控畫牆');
  await press(0);
  ok(await pg.evaluate(() => __hn.phase === 'run'), '畫完立即放蜂');
  ok(await wait(pg, () => document.querySelector('.mgc'), null, 30000), '進入過關結算');
  for (const [width,height] of [[1180,820],[1024,768],[768,1024]]) {
    await pg.setViewportSize({ width,height }); await layout('.mgc button');
  }
  ok(await pg.evaluate(() => mgStars('bridge',1) === 1 && mgNext('bridge') === 2 && document.querySelectorAll('.mgc').length === 1), '失誤後無首次星、只結算一次');
  await pg.locator('.mgc .pf button').first().click();
  await pg.waitForSelector('#play canvas');
  ok(await pg.evaluate(() => {
    const cv = document.querySelector('#play canvas'), rect = cv.getBoundingClientRect();
    const fire = (type, id, x) => cv.dispatchEvent(new PointerEvent(type, { pointerId:id, pointerType:'touch',
      clientX:rect.x+x*rect.width/HN.W, clientY:rect.y+250*rect.height/HN.H }));
    fire('pointerdown',1,280); fire('pointerdown',2,380);
    fire('pointerup',2,420); fire('pointerup',1,330);
    return __hn.drawn.length === 1 && Math.abs(__hn.W.ink-50)<1;
  }), '重玩後只接受首指並補上抬手終點');
  ok(await pg.evaluate(() => {
    const L = HN.LV[0], tr = HN.tracer(L,[],0);
    tr.feed([320,250]);
    const W = HN.world({ ...L, T:1, hives:[] },[]);
    for (let i=0;i<59;i++) HN.step(W);
    if (W.won || tr.end().length || !HN.cut(L,[],320,HN.H+100)) return false;
    HN.step(W); HN.step(W);
    return W.won && !W.lost && W.tick===60;
  }), '墨水耗盡不能再點、界外禁畫、時間到只結算一次');
  ok(await pg.evaluate(async () => {
    const image = new Image(); image.src = 'img/games/bridge.svg';
    await image.decode();
    return image.naturalWidth > 0 && image.naturalHeight > 0;
  }), '大廳圖示可解碼');
  ok(await pg.evaluate(() => {
    const g = document.createElement('canvas').getContext('2d');
    g.canvas.width = HN.W; g.canvas.height = HN.H;
    for (const L of HN.LV) {
      const W = HN.world(L,[]); HN.step(W);
      hnRender(g,W,L,1000,{ phase:'run',eelIm:eelImage(64) });
    }
    return true;
  }), '全關卡繪製');
  // 第一次放蜂立即重試，第二次照參考解過關。只快轉物理，星數仍由實際結算判定。
  await pg.evaluate(() => {
    const buttons = document.querySelectorAll('#play button');
    buttons[0].click(); buttons[1].click();
    __hn.L.ref.forEach(__hn.addLine); buttons[0].click();
    const W = __hn.W;
    for (let i=0;i<800 && !W.lost && !W.won;i++) HN.step(W);
  });
  ok(await wait(pg, () => document.querySelector('.mgc')) &&
    await pg.evaluate(() => document.querySelectorAll('.mgc .son').length === 1 && mgStars('bridge',1) === 1),
    '放蜂後中途重試不會多拿首次星');
  ok(!errors.length,'Console 與執行錯誤 '+JSON.stringify(errors));
});
