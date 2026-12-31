const choices = ['.tp-step','.tp-sort'];

module.exports = async (page, ok, H) => {
  const close = () => H.tap('.tp-panel .wx');
  const open = id => H.ev(id => TownPublic.open(id,{hour:()=>12,find(){},decorate(){}}),id);
  await H.ev(() => { go('home'); });
  const initial = await H.ev(() => ({
    scene:!!document.querySelector('.meadow'),
    sites:Meadow.locations(T.village).filter(p=>p.public).map(p=>p.k),
    count:Object.keys(TownPublic.sites).length, version:T.v
  }));
  ok(initial.scene, '3D 小鎮可渲染');
  ok(initial.sites.length===initial.count&&initial.count===12,'預設地圖有 12 處公共設施');
  ok(initial.version===1,'試玩存檔版號相容');

  for (const [id,steps] of Object.entries({
    school:[1,2,0],bus:[1,2,0],tower:[2,1,0],library:[1,0],firehouse:[1,0],
    station:[1,0],recycle:[1,0],energy:[1,0]
  })) {
    await open(id);
    if(id==='library')await H.tap('.tp-panel .wb > .bt');
    if(id==='school')await H.tap('.tp-card');
    const selector = await page.locator(choices[0]).count() ? choices[0] : choices[1];
    for(const step of steps)await H.tap(selector,step);
    ok(await H.ev(id=>T.publicTown.played[id]===T.day,id),'完成公共活動 '+id);
    await close();
  }
  await open('post');
  await H.tap('.tp-mail');
  await page.locator('.tp-panel textarea').fill('今天一起去散步');
  await H.tap('.tp-panel .tp-grid .bt');
  for(const step of [1,2,0])await H.tap('.tp-step',step);
  ok(await H.ev(()=>T.publicTown.letters[0]?.text==='今天一起去散步'),'信件確實存入已寄出的信');
  await close();
  await open('library');
  await H.tap('.tp-loan',0);
  ok(await H.ev(()=>T.publicTown.loan===0),'圖書館借書保存到存檔');
  await H.tap('.tp-panel .wb > .bt',2);
  ok(await H.ev(()=>T.publicTown.loan===undefined),'還書後可再次借書');
  await close();

  await open('park');
  await H.tap('.tp-panel .wb > .bt',1);
  await H.tap('.tp-panel .tp-grid .bt');
  await H.tap('.tp-panel .wb > .bt');
  ok(await H.ev(()=>T.publicTown.picnic.length===1&&T.publicTown.played.park===T.day),'野餐選項及完成紀錄');
  await close();

  await H.ev(()=>give('corn'));
  const before = await H.ev(()=>({money:T.money,corn:has('corn')}));
  await open('market');
  await H.tap('.tp-sale[data-item=corn]');
  ok(await H.ev(({money,corn})=>T.money===money+3&&has('corn')===corn-1,before),'販售只扣一次物品並入帳');
  await close();
  const project = await H.ev(()=>{
    const prior=T.publicTown.supplies;
    const start=TownPublic.build('park'), wait=TownPublic.level('park'), second=TownPublic.build('park');
    T.day++;
    return {start,wait,second,after:TownPublic.level('park'),cost:prior-T.publicTown.supplies};
  });
  ok(project.start&&!project.wait&&!project.second&&project.after===1&&project.cost===1,'建設隔天開張、不能重複扣建材');
  const events = await H.ev(()=>{
    const day=T.day, clinic=T.clinic, seen=new Set();
    T.clinic=structuredClone(clinic);
    for(let i=0;i<13;i++){
      T.day=day+i;
      PAGE.clinic.day();
      TownPublic.events(12).forEach(e=>seen.add(e.id));
    }
    T.day=day; T.clinic=clinic;
    const [event]=TownPublic.events(12), supply=T.publicTown.supplies;
    TownPublic.finishEvent(event.id,Object.keys(PAGE.town.rules.JOB[event.id].ends)[0]);
    TownPublic.finishEvent(event.id,Object.keys(PAGE.town.rules.JOB[event.id].ends)[0]);
    saveNow();
    return {total:seen.size,confirmed:TownPublic.events(12)[0].done,
      once:T.publicTown.supplies===supply+1,shift:TownPublic.events(12)[0].shift!==TownPublic.events(21)[0].shift};
  });
  ok(events.total===13&&events.confirmed&&events.once&&events.shift,'13 件工作都輪得到，時段換位置，完成獎勵只發一次');
  await H.fresh();
  ok(await H.ev(()=>T.publicTown.letters.length===1&&TownPublic.level('park')===1),'重開保存信件與公共建設');
  await H.enter('park');
  await page.locator('.tp-panel').waitFor({state:'visible',timeout:30000});
  ok(await page.locator('.tp-panel .wb .bt').count()>=2,'用選地點到公園門口，再點進去');
  await close();
  await H.ev(()=>{Meadow.see().find('park');});
  await page.locator('.tp-panel').waitFor();
  await H.tap('.tp-panel .wb .bt');
  ok(await page.locator('.tp-row').count()===5,'留言板顯示五件當日工作');
  await H.tap('.tp-find-resident');
  await page.locator('.tk').waitFor({state:'visible',timeout:30000});
  await H.talk([0]);
  ok(await H.ev(()=>KIT.page==='town'&&!!document.querySelector('.tj')),'走到居民位置後接受既有工作');
  await H.tap('.jbk');
  ok(await page.locator('.meadow').count()===1,'取消工作可回到 3D 小鎮');
  const result=await H.ev(()=>{
    const event=TownPublic.events(12).find(e=>!e.done), job=PAGE.town.rules.JOB[event.id];
    const run=job.run, ending=Object.keys(job.ends)[0], prior=T.publicTown.supplies;
    // 直接做到原工作的結算，驗證結局、謝禮與跨場景返回。
    job.run=J=>{job.run=run;J.finish(ending);};
    go('town',{job:event.id,who:event.who,from:'ask',publicEvent:true});
    return {id:event.id,ending,prior};
  });
  await H.tap('.rs .rsb .bt');
  await H.tap('.mask .ch',2);
  await page.locator('.meadow').waitFor({timeout:10000});
  ok(await H.ev(({id,ending,prior})=>T.town.last.j===id&&T.town.last.e===ending&&
    T.publicTown.events[id]===T.day&&T.publicTown.supplies===prior+1,result),'結局、原謝禮、建材及返回 3D 小鎮都能接上');
};
