// 兩個工作台與五種手術模型：操作到完成，並確認原有病例進度沒有被練習模式改寫。
module.exports = async (page, ok, H) => {
  const ev = H.ev, tap = H.tap, at = H.at;
  const count = s => page.locator(s).count();
  const labelOf = e => {
    const copy = e.cloneNode(true);
    copy.querySelectorAll('.zy .p').forEach(p=>p.remove());
    return copy.textContent.trim();
  };
  const press = async (parent, label) => {
    const buttons = await page.locator(parent+' button').all();
    for(const b of buttons) if(await b.evaluate(labelOf)===label) return b.click();
    throw Error('找不到按鈕 '+label);
  };
  const result = () => count('.cl-sim-result');
  const portraits = await ev(async () => {
    return Promise.all(NPC_IDS.map(async id => {
      const template = document.createElement('template');
      const markup = TownResidents.portrait(id);
      template.innerHTML = markup;
      const source = template.content.querySelector('image')?.getAttribute('href');
      if (!source) return markup === npc(id,{mood:'happy'}) ? '' : id;
      if (!source.startsWith('data:image/png;base64,')) return id;
      const img = new Image();
      img.src = source;
      try { await img.decode(); return ''; } catch { return id; }
    }));
  });
  ok(portraits.every(id=>!id),'十二位居民都使用原版頭像：'+portraits.filter(Boolean));

  await ev(() => TownFacilities.enter('cafe'));
  await H.look('咖啡店');
  await tap('.cs-open');
  ok(await count('.cs-ticket')===3,'開門後有三張客人點單');
  await tap('.cs-ticket',0);
  const counter=()=>ev(()=>[T.cafe.bean,T.cafe.milk,T.cafe.coins,T.cafe.served]);
  async function pullCoffee(milk = false) {
    for(let i=0;i<5;i++)await press('.cs-controls','轉動磨豆機');
    await press('.cs-controls','壓平咖啡粉');
    const hold=async () => {
      const p=await at('.cs-hold');
      await page.mouse.move(...p);await page.mouse.down();
      await page.waitForFunction(()=>document.querySelector('.cs-gauge progress').value>=53);
      await page.mouse.up();
    };
    await hold();if(milk)await hold();
  }
  await pullCoffee();
  await tap('.cs-deliver');
  ok(JSON.stringify(await counter())===JSON.stringify([3,3,17,1]),'濃縮咖啡交杯後扣材料並收款');
  await press('.cs-delivered','回到店裡');
  await tap('.cs-ticket',0);
  await pullCoffee(true);
  await H.look('咖啡拉花');
  const canvas=await page.locator('.cs-station canvas').boundingBox();
  const p=(x,y)=>[canvas.x+canvas.width*x/384,canvas.y+canvas.height*y/320];
  await page.mouse.move(...p(192,160));await page.mouse.down();await H.wait(690);await page.mouse.up();
  await tap('[data-pour=foam]');
  await H.drag([p(159,129),p(224,129),p(192,168)]);
  await tap('[data-pour=pull]');
  await H.drag([p(192,119),p(192,209)]);
  await tap('.cs-latte-check');
  await tap('.cs-deliver');
  ok(JSON.stringify(await counter())===JSON.stringify([2,2,25,2]),'愛心拉花送單後咖啡豆和牛奶各扣一份');
  await press('.cs-delivered','回到店裡');
  await press('.cs-buy','補咖啡豆・3 元');
  ok(JSON.stringify(await counter())===JSON.stringify([5,2,22,2]),'補貨更新收入和庫存');
  await press('.cs-buy','換細嘴奶壺・15 元');
  await press('.cs-bottom','成品相簿');
  ok(await count('.cs-gallery figure')===2,'成品相簿收錄兩杯交出去的飲品');
  await ev(()=>saveNow());
  await H.fresh();
  await ev(() => TownFacilities.enter('cafe'));
  ok(await ev(()=>T.cafe.pitcher && T.cafe.coins===7) && await count('.cs-ticket')===1,'重開後保留升級、餘額與剩餘點單');
  await tap('.cs-free');
  await H.look('咖啡廳');
  const [x,y] = await at('.tf-cafe-work canvas');
  await tap('.tf-serve');
  ok((await page.locator('.tf-cafe-note').evaluate(labelOf)).includes('杯裡還太少'),'空杯不能送出');
  await page.mouse.move(x,y);
  await page.mouse.down();
  await H.wait(650);
  await page.mouse.up();
  await tap('[data-tool=berry]');
  for(const dx of [-40,0,40]) await page.mouse.click(x+dx,y);
  await tap('.tf-serve');
  ok((await page.locator('.tf-serve').evaluate(labelOf)).includes('做下一杯'),'倒牛奶、放三顆莓果可送單');
  await tap('.tf-serve');
  ok(await page.locator('.tf-cafe-game select').inputValue()==='1','下一杯清空並換點單');
  await tap('.tf-cafe .wx');

  await ev(()=>TownFacilities.enter('shop'));
  await tap('[data-job=gas]');
  await tap('.mask .ch',1);
  ok(await count('[data-vehicle]')===9,'加油站可以挑九種車');
  await tap('[data-vehicle=excavator]');
  for(const [car,mode,spots] of [
    ['excavator','scrub',[[535,194],[93,224],[183,224],[274,224]]],
    ['bus','swipe',[[91,94],[207,94],[325,94],[433,94],[529,94]]],
    ['fireEngine','hold',[[60,171],[140,169],[223,169]]],
    ['mixer','circle',[[211,122]]],
    ['sweeper','pick',[[144,263],[210,260],[344,261],[408,260]]],
    ['rally','scrub',[[134,225],[488,225]]]
  ]) {
    if(car!=='excavator')await H.open('town',{job:'gas',car,washOnly:true});
    await page.locator('.wash-prep-pad').waitFor();
    const pad=await page.locator('.wash-prep-pad').boundingBox();
    for(const [index,[a,b]] of spots.entries()) {
      const x=pad.x+a,y=pad.y+b;
      if(mode==='pick') await page.mouse.click(x,y);
      else if(mode==='hold') {
        await page.mouse.move(x,y);await page.mouse.down();
        await page.locator('.wash-prep-pad i').nth(index).waitFor();
        await page.waitForFunction(i=>document.querySelectorAll('.wash-prep-pad i')[i]?.classList.contains('clean'),index,{timeout:5500});
        await page.mouse.up();
      } else if(mode==='swipe') await H.drag([[x-40,y],[x+40,y]]);
      else if(mode==='scrub') await H.drag([[x-25,y],[x+25,y],[x-25,y],[x+25,y]]);
      else await H.drag(Array.from({length:17},(_,i)=>[x+50*Math.cos(i/16*2*Math.PI),y+50*Math.sin(i/16*2*Math.PI)]),2);
    }
    ok(await count('.wash-prep-pad .clean')===spots.length,car+' 的各個指定位置都能清到');
    await tap('.jgo');
    ok(await count('.wash-gauges')===1,car+' 特殊部件清理後可洗車身');
  }

  await H.open('town',{job:'gas',car:'van',washOnly:true});
  await H.look('洗車');
  const stroke = [[280,360],[700,360],[280,400],[700,400],[280,460],[700,460]];
  const meter = k => page.locator(`.wash-gauges [data-layer=${k}]`).evaluate(e=>e.value);
  await tap('.gtl [data-k=foam]');
  await H.drag(stroke);
  ok(await meter('f')>40,'泡泡沿著手勢留在車上');
  await tap('.gtl [data-k=brush]');
  await H.drag(stroke);
  ok(await meter('d')>40,'刷過泡泡的地方變乾淨');
  await tap('.gtl [data-k=rinse]');
  await H.drag(stroke);
  ok(await meter('f')===0 && await meter('w')>40,'沖掉泡泡後車身有水');
  await tap('.gtl [data-k=wipe]');
  await H.drag(stroke);
  ok(await meter('w')===0,'擦乾後水滴量歸零');

  await H.open('clinic');
  await tap('.cl-book');
  await tap('.cl-surgery-entry button');
  const seen = await ev(() => JSON.stringify(T.clinic.seen));
  ok(await count('[data-sim]')===5,'練習室有五個病例');
  await H.look('手術練習室');
  const next = () => press('.cl-sim-result','換一個病例');
  await tap('[data-sim=ear]');
  for(let i=0;i<2;i++) await press('.cl-sim-board','向右轉');
  await press('.cl-sim-board','放入小管');
  ok(await result()===1,'轉到對的角度才能放入小管');
  await next();

  await tap('[data-sim=bone]');
  await H.drag([await at('.cl-bone-piece'),await at('.cl-bone-ghost')]);
  await press('.cl-sim-board','放上固定片');
  ok(await result()===1,'拖回骨頭模型並固定');
  await next();

  await tap('[data-sim=stone]');
  const b = await page.locator('.cl-sim-board').boundingBox();
  for(const [i, [u,v]] of [[.23,.31],[.56,.67],[.82,.28]].entries()) {
    const x=b.x+b.width*u,y=b.y+b.height*v;
    await page.mouse.click(x,y);
    await tap('.cl-sim-stone',i);
  }
  ok(await result()===1,'照出並點選三塊結石碎片');
  await next();

  await tap('[data-sim=eye]');
  for(const value of ['24','75','49']) {
    for(const input of await page.locator('.cl-eye-pair input').all()) await input.fill(value);
    await press('.cl-sim-board','確認視線');
  }
  ok(await result()===1,'雙眼跟著三個不同位置的星星');
  await next();

  await tap('[data-sim=hernia]');
  for(const i of [0,5,1,7,2,4,3,6]) await tap('.cl-sim-peg',i);
  await press('.cl-sim-board','完成修補');
  ok(await result()===1,'連好四對扣點');
  ok(await ev(() => JSON.stringify(T.clinic.seen))===seen,'練習沒有改掉診所進度');
};
