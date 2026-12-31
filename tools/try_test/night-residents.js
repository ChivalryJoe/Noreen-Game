module.exports = async (page, ok, H) => {
  const missing=[];
  page.on('response', r=>{if(r.status()===404)missing.push(r.url());});
  const coverage=await H.ev(()=>{
    const {sites,ok:pass}=Meadow.navigation(T.village);
    const homes=sites.filter(s=>s.resident);
    const services=sites.filter(s=>s.service);
    const routes=[...homes,...services].filter(s=>Meadow.route([54,42],s.entry,pass).len>.3).map(s=>s.k);
    const date=new Date(2026,11,30);
    const schedule=[2,6,9,14,17,21].every(hour=>[false,true].every(wet=>{
      const places=TownResidents.at(hour,date,wet);
      const clinic=PAGE.clinic.residents();
      const events=TownPublic.events(hour,date,wet,clinic);
      return places.size===TownResidents.ids.length && [...clinic].every(id=>places.get(id)?.site==='clinic') &&
        new Set(events.map(event=>event.who)).size===events.length && events.every(event=>{
          const position=places.get(event.who);
          return !clinic.has(event.who) && !position.inside && position.site===event.site && position.event.id===event.id;
        });
    }));
    return { homes:homes.length, services:services.length, routes, schedule };
  });
  ok(coverage.homes===12 && coverage.services===2 && !coverage.routes.length, '12 間小屋和兩處新設施可達 '+JSON.stringify(coverage));
  ok(coverage.schedule,'不同時段每位居民都只分配一個地點');
  ok(await H.ev(()=>{
    const day=T.day, clinic=T.clinic, seen=new Set();
    try {
      T.clinic=structuredClone(clinic);
      for(let i=0;i<PAGE.town.rules.ORDER.length;i++){
        T.day=day+i;
        PAGE.clinic.day();
        TownPublic.events(12).forEach(event=>seen.add(event.id));
      }
      return seen.size===PAGE.town.rules.ORDER.length;
    } finally {
      T.day=day;
      T.clinic=clinic;
      saveNow();
    }
  }), '依正常換日清空診所隊列後，13 件舊工作都會出現在告示牌');
  ok(await H.ev(()=>TownResidents.ids.filter(id=>/<image/.test(TownResidents.portrait(id))).length)===12,'12 位居民都有模型立繪');
  await H.place('homes');
  ok(await H.ev(()=>{const {leader,plates}=Meadow.see();return plates.some(p=>p.reach===8.5&&!p.node.hidden&&Math.hypot(p.x-leader.x,p.z-leader.z)<9);}),'選住宅區會到居民小屋附近');
  await H.ev(()=>{TownResidents.sayHello(TownResidents.ids[0]);});
  await H.look('居民聊天選單');
  await H.tap('.tko .bt');
  ok(await page.locator('.tk').count()===1,'能和居民閒聊');
  await H.talk();
  await H.ev(()=>{
    delete T.residentHomes;
    T.publicTown.letters=[{to:'rabbit',item:'shell'},{to:'unknown',item:'shell'},{to:'rabbit',item:'unknown'}];
    saveNow();
  });
  await H.fresh();
  ok(await H.ev(()=>T.residentHomes.rabbit.items.shell===1 && Object.keys(T.residentHomes).join()==='rabbit'), '舊信件只遷移有效的收禮人和物品');
  await H.ev(()=>{
    give('shell');
    TownPublic.open('post');
  });
  await H.tap('.tp-mail');
  await page.locator('.tp-panel textarea').fill('送你一個貝殼');
  await page.locator('.tp-panel select').selectOption('shell');
  await H.tap('[data-recipient="rabbit"]');
  for(const step of [1,2,0])await H.tap('.tp-step',step);
  ok(await H.ev(()=>T.residentHomes.rabbit.items.shell===2 && !has('shell') && T.publicTown.letters[0].to==='rabbit'), '郵局完成送禮才扣背包並更新小屋');
  await H.tap('.wx');
  await H.ev(()=>{
    T.workshop.gifts.push({to:'rabbit',n:'小木椅',item:{kind:'stool',style:0,n:'小木椅',steps:[{x:60,y:170,c:'#a57a61'},{x:148,y:109,c:'#a57a61'},{x:100,y:44,c:'#a57a61'}]}});
    saveNow();
    TownResidents.openHome('rabbit');
  });
  ok(await page.locator('.rh-object').count()===5,'家具、郵寄物品和室內物件一起陳設');
  await H.tap('.rh-tidy');
  const order=await H.ev(()=>[T.day%3,(T.day+1)%3,(T.day+2)%3]);
  const names=['書本','花盆','貝殼'];
  for(const i of order)await page.locator('.rh-sort').filter({hasText:new RegExp(names[i].split('').join('.*'))}).click();
  ok(await H.ev(()=>T.residentHomes.rabbit.placed.length===3),'整理小屋進度存檔');
  await page.reload();
  await page.waitForFunction(()=>typeof T!=='undefined' && T?.residentHomes?.rabbit);
  await H.ev(()=>TownResidents.openHome('rabbit'));
  ok(await page.locator('.rh-object').count()===5 &&
    await H.ev(()=>T.residentHomes.rabbit.items.shell===2),'重開後保留手作與來信的陳設，舊信件只遷移一次');
  await H.tap('.wx');
  const ids=await H.ev(()=>TownResidents.ids);
  // 固定本次驗收的當班居民，逐棟走到門口並測試屋內互動。
  await H.ev(()=>{
    const schedule=TownResidents.at(21);
    for(const id of TownResidents.ids) schedule.set(id,{site:TownResidents.homeKey(id),inside:true});
    schedule.set('pigchef',{site:'cafe',inside:true});
    schedule.set('bear',{site:'museum',inside:true});
  });
  await H.ev(()=>{
    T.bag={shell:1};
    TownResidents.openHome('rabbit');
  });
  const gift=async confirm=>{
    await H.tap('.rh-host');
    await H.tap('.tko .bt',1);
    await H.tap('.ch');
    await H.tap('.tko .bt',confirm?0:1);
  };
  await gift(false);
  ok(await H.ev(()=>has('shell')===1 && T.residentHomes.rabbit.items.shell===2),'取消當面送禮不扣物品');
  await gift(true);
  await H.talk();
  ok(await H.ev(()=>!has('shell') && T.residentHomes.rabbit.items.shell===3 &&
    [...document.querySelectorAll('.rh-object')].some(b=>b.textContent.includes('× 3'))),'無任務送禮扣一件並立即更新架子');
  await H.tap('.rh-host');
  await H.tap('.tko .bt',1);
  ok(await page.locator('.tk').count()===1 && !await page.locator('.ch').count(),'空背包仍可回應');
  await H.talk();
  await H.tap('.wx');
  await H.place('homes');
  for(const id of ids){
    const sign=page.locator('[data-destination="resident-'+id+'"]');
    await sign.evaluate(button=>button.click());
    await page.locator('.rh-room').waitFor({timeout:30000});
    await H.tap('.rh-object');
    ok(await page.locator('.toast').count()>0,id+' 小屋物件有點擊回饋');
    await H.tap('.rh-tidy');
    ok(await page.locator('.rh-task').count()===1,id+' 小屋可以整理');
    const host=page.locator('.rh-host[data-resident="'+id+'"]');
    if(id!=='pigchef'&&id!=='bear'){
      await host.click();
      ok(await page.locator('.tk').count()===1,id+' 小屋主人可以對話');
      await H.talk();
    }else ok(await host.count()===0,id+' 在設施上班時小屋沒有重複出現');
    await H.tap('.wx');
  }
  for(const [site,items] of [['cafe',['milk','berry','apple']],['museum',['shell','wool','flower']]]){
    await H.enter(site);
    await page.locator('.tf-table').waitFor({timeout:30000});
    await H.tap('.rh-greet');
    ok(await page.locator('.tk').count()===1,site+' 可和當班居民對話');
    await H.talk();
    await H.tap('[data-table-item]:not([data-table-item="'+items[0]+'"])');
    ok(await page.locator('[data-table-item="'+items[0]+'"]').count()===1,site+' 選錯能立即再試');
    for(const item of items)await H.tap('[data-table-item="'+item+'"]');
    ok(await page.locator('.tf-table button').count()===1,site+' 活動可完成並再玩一次');
    await H.tap('.wx');
  }
  ok(missing.length===0, '操作期間資源無 404 '+missing.join(' '));
};
