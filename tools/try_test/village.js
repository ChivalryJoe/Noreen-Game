// 小鎮名稱、搬家、地圖和農牧園區
module.exports = async (page,ok,H)=>{
  const E=H.ev, tap=H.tap;
  await H.open('home');
  await E(()=>{
    T.village.sites.town=[31,23,0];
    T.signs={...T.signs,town:{name:'我的花園'}};
    T.town.done.move=2;
    saveNow();
  });
  ok(await E(()=>[...document.querySelectorAll('.vl-site')].map(b=>b.dataset.p).sort().join(',')==='clinic,farm,ranch'),'小鎮地圖只顯示農場、牧場和診所');
  ok(await E(()=>{
    const sites=Meadow.locations(T.village).filter(s=>!s.public&&!s.resident&&!s.service);
    return sites.map(s=>s.k).sort().join(',')==='bank,bay,clinic,craft,eelhome,factory,farm,port,ranch,shop'
      && sites.every(s=>Number.isFinite(s.x+s.z+s.yaw));
  }),'散步地圖保留原有入口和雙鰻的家');
  ok(await E(()=>{
    const r=Meadow.route([0,0],[1,1],(x,z)=>x>=0&&z>=0&&x<=1&&z<=1&&x!==.5&&z!==.5);
    return !r.path.length&&r.len>1;
  }),'小鰻不能斜穿封閉的水岸');
  if(await E(()=>!!$('.meadow'))){
    const stops=await E(()=>KIT.stops.length);
    ok(await page.locator('.vl-dock .dayt').isVisible(),'散步時可以過一天');
    await tap('.more');await tap('.less');await tap('.fit');await tap('.fit');
    await tap('.vl-build');
    ok(await E(()=>!$('.meadow')&&!$('.mw-clock')),'整地時收起散步畫面');
    await tap('.vl-build');
    ok(await E(()=>['.meadow','.mw-clock','.vl-menu'].every(q=>document.querySelectorAll(q).length===1)),'回到散步畫面只留一份操作按鈕');
    ok(await E(()=>KIT.stops.length)===stops,'整地後移除舊場景回呼');
  }
  ok(await E(()=>{
    const {initial,allowed,change}=PAGE.home.rules,m=initial();
    return m.cells.length===TOWN_N**2&&Object.keys(m.sites).sort().join(',')==='clinic,farm,ranch'
      && Object.entries(m.sites).every(([id,[x,y]])=>allowed(m,x,y,id)&&!change(m,x,y,'water'))
      && !change(m,0,0,'farm')&&!change(m,25,17,'farm');
  }),'初始地形和建築保護');
  ok(await E(()=>{
    const {initial,allowed,change}=PAGE.home.rules,m=initial(),[x,y]=[31,23];
    m.sites.town=[x,y,0];
    for(let i=x-1;i<=x+1;i++)for(let j=y-1;j<=y+1;j++)m.cells[j*TOWN_N+i]=[0,''];
    return !change(m,x,y,'town')&&allowed(m,x,y,'ranch')
      && change(m,x,y,'water')&&m.sites.town[0]===x&&m.sites.town[1]===y;
  }),'舊的幫忙建築位置可以搬入其他建築或整地');
  ok(await E(()=>['ranch','farm','clinic'].every(k=>PAGE.home.rules.walk(T.village,k).length>1)),'居民沿著連通的道路散步');
  await tap('.vl-name');await H.look('招牌編輯');
  await page.locator('.vl-edit input').fill('海風森林花園小鎮一二三四五六');
  await tap('[data-key="mat"][data-value="3"]');await tap('.apply');
  ok(await E(()=>Places.name('home')==='海風森林花園小鎮一二三四'&&T.signs.home.mat===3),'十二字上限與材質');
  await H.look('最長名稱');await tap('.vl-build');await tap('.vl-find');await H.look('目錄');
  ok(await E(()=>{
    const rows=[...document.querySelectorAll('.vl-row')];
    return rows.length===4&&['home','ranch','farm','clinic'].every((k,i)=>
      rows[i].querySelector('b').textContent.replace(/[^\p{Script=Han}]/gu,'')===Places.defs[k][0]
      && !!$('.move',rows[i])===(k!=='home')&& !!$('.visit',rows[i])===(k!=='home'));
  }),'目錄只列出小鎮招牌、牧場、農場和診所');
  for(let i=1;i<=3;i++){
    await tap('.vl-row .edit',i);
    await tap('[data-key="shape"][data-value="'+(i+1)+'"]');
    await page.locator('.vl-edit input').fill('我的花園');
    await tap('.apply');
  }
  await tap('.vl-row .edit',1);await tap('.dice');await tap('.cancel');await tap('.wx');
  ok(await E(()=>['ranch','farm','clinic'].every(k=>Places.name(k)==='我的花園')),'重名和取消');
  await tap('.vl-find');await tap('.move',0);
  const dest=await E(()=>{for(let y=19;y<=27;y++)for(let x=19;x<=27;x++)if(PAGE.home.rules.allowed(T.village,x,y,'ranch'))return [x,y];});
  ok(!!dest,'可找到另一個牧場位置');
  if(dest){
    const [x,y]=dest;
    await page.mouse.click(512+(y-x)*22*1.55,336+((x+y-34)*13-Math.max(0,await E(([x,y])=>T.village.cells[y*TOWN_N+x][0],dest))*14)*1.55);
    await tap('.confirm');
    ok(await E(([x,y])=>T.village.sites.ranch[0]===x&&T.village.sites.ranch[1]===y&&T.signs.ranch.name==='我的花園',dest),'真實按鈕搬遷後保留招牌');
    await tap('.undo');ok(await E(()=>T.village.sites.ranch[0]===17),'復原搬遷');
  }
  await tap('.tools-deco');await H.look('工具');await tap('.pick-road');
  await H.drag([[512-22*5*1.55,336+13*5*1.55],[512-22*6*1.55,336+13*6*1.55]]);
  const cells=()=>E(()=>JSON.stringify(T.village.cells));
  const after=await cells();await tap('.undo');ok(await cells()!==after,'復原道路');await tap('.redo');ok(await cells()===after,'重做道路');
  await tap('.tools-deco');await tap('.pick-label');await page.mouse.click(512-22*5*1.55,336+13*5*1.55);
  await page.locator('.vl-edit input').fill('草莓路');await tap('.apply');
  ok(await E(()=>!!$('.vl-marker')&&T.signs['road-634']?.name==='草莓路'),'路牌');
  await tap('.fit');
  await page.reload();await page.waitForSelector('.vl-name');
  await E(z=>{T.zy=z;ZY_ON=!!z;KIT.fast=20;go('home');},H.zy);
  ok(await E(()=>!!$('.vl-marker'))&&await E(()=>Places.name('farm')==='我的花園'),'重新載入');
  for(const k of ['farm','ranch']){
    await H.enter(k);await H.talk();
    ok(await E(k=>KIT.page===k&&$('.tbt').title==='我的花園',k),'正確進入'+k);
    await tap('.vl-estate');
    for(let j=0;j<5;j++){await tap('.es-window .es-tabs:first-child .bt',j);await H.look(k+'版面'+j);}
    await tap('.es-tabs .bt',1);await tap('.es-line .bt',0);await page.locator('.vl-edit input').fill('海風森林花園小鎮一二三四');await tap('.apply');
    ok(await E(k=>!!$('.vl-apron', $('.pg-'+k))&&T.signs[k+'-brand'].name.length===12,k),'品牌工作服');
    await H.look(k+'品牌');await tap('.wx');await H.open('home');
  }
  await E(()=>{
    for(const k of ['home','ranch','farm','clinic','farm-dishcornsoup','farm-area0','farm-product0','ranch-barn1','farm-plot0'])T.signs[k]={name:'花園鰻在美麗的小鎮裡散步'};
    go('home');
  });
  await H.look('長地名');await tap('.vl-menu');await H.look('長地名抽屜');await tap('.vl-drawer .shut');await tap('.vl-build');await tap('.vl-find');await H.look('長地名目錄');await tap('.wx');
  await H.open('farm');await H.look('長名稱農場');await tap('.vl-estate');await H.look('長名稱田地');
  await tap('.es-tabs .bt',3);await H.look('長名稱商品');await tap('.wx');
  await tap('.brd');await H.look('長名稱料理');await tap('.wx');
  await tap('.mail');await H.look('長名稱信箱');await tap('.wx');
  await H.open('ranch',{v:'barn'});await H.look('長名稱欄舍');
  ok(await E(()=>{
    const f=T.farm;
    f.plots[0].water=0;
    const n=Estate.water(0);
    return n===1&&Estate.water(0)===0&&Estate.connected([1,0,0,0,1,1,0,1,0]).size===1;
  }),'灌溉不穿過斜角，重複開閘不重複得分');
  ok(await E(()=>{
    const f=T.farm;T.money=120;const old=f.plots[0].seed;
    T.signs['farm-plot0']={name:'小田'};Estate.swap(0,1);
    for(let i=1;i<4;i++)Estate.switchArea(i);
    Estate.switchArea(0);return f.plots[1].seed===old&&Estate.plotName(1,'田')==='小田'&&T.money===30&&Estate.areas().length===4;
  }),'搬田保留名字、擴建只付一次');
  ok(await E(()=>Estate.graze(0,false)&&!Estate.graze(1,false)&&Estate.graze(1,true)),'放牧與收草');
  ok(await E(()=>{T.ranch.A.push(PAGE.ranch.rules.mk('chicken',{m:0,baby:0}));const eggs=has('egg');Estate.collect();return has('egg')>eggs&&!Estate.collect().length;}),'散步後的蛋奶只收一次');
  ok(await E(()=>{const n=T.money;give('wool');return Estate.make('ranch',6)&&Estate.sell('ranch',6)&&!Estate.sell('ranch',6)&&T.money>n;}),'商品只賣一次');
  ok(await E(()=>{const n=T.money;give('sweet',2);for(let i=0;i<2;i++){Estate.make('farm',1);Estate.sell('farm',1);}return T.money===n+15;}),'每天只給一次加價');
  ok(await E(()=>{for(let i=0;i<112;i++){T.day++;Object.values(PAGE).forEach(p=>p.day&&p.day());}return PAGE.home.rules.season()===0&&Estate.areas().every(([,p])=>p.length===9)&&T.ranch.estate.grass.every(n=>n===3); }),'經過四季');
  await E(()=>history.replaceState(null,'','#town'));
  await page.reload();
  ok(await E(()=>KIT.page==='town'&&!!$('.tst')&& $('.tbt').title==='我的花園'
    && T.village.sites.town.join(',')==='31,23,0'&&T.town.done.move===2),'從 #town 開啟幫忙並保留舊位置、招牌名稱和完成紀錄');
  ok(await E(()=>{const d=T.day;delete T.village;delete T.signs;saveNow();loadT();return T.day===d&&T.village.cells.length===TOWN_N**2&&Places.name('town')==='一起來幫忙';}),'舊存檔補預設值');
};
