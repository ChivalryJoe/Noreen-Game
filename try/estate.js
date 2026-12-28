'use strict';
// 農牧園區：格子和產品用固定代號；顯示名稱可隨時改。
const Estate = (() => {
  const land=['菜園','果園','溫室','花園'], grass=['山坡','河邊','樹下'];
  const products={
    farm:[['玉米餅','corn'],['地瓜球','sweet'],['蘿蔔乾','radish'],['蘋果汁','apple'],['麵包','wheat'],['蔥花捲','scallion'],['番茄醬','tomato'],['南瓜派','pumpkin']],
    ranch:[['奶油','milk'],['優格','milk'],['起司','milk'],['牛奶糖','milk'],['羊奶布丁','goatmilk'],['羊奶皂','goatmilk'],['毛線','wool'],['玩偶','wool'],['圍巾','wool'],['毛毯','wool'],['雞蛋糕','egg'],['鹹鴨蛋','duckegg']]
  };
  const section=(k,id)=>k+'-'+id;
  const label=(k,id,n)=>Places.name(section(k,id),n);
  const block=()=>T.farm.area||0;
  const plotName=(i,n)=>label('farm','plot'+(9*block()+i),n);
  const dishName=id=>label('farm','dish'+id,PAGE.farm.rules.DISH[id].n);
  function areas(f=T.farm){
    const rows={...f.more,[f.area||0]:f.plots};
    return Object.entries(rows).map(([i,p])=>[+i,p]);
  }
  function switchArea(i) {
    const f=T.farm, d=block();
    if(!Number.isInteger(i)||i<0||i>=land.length||i===d)return false;
    f.more=f.more||{};
    if(!f.more[i]&&!cash(-30))return false;
    f.more[d]=f.plots; f.plots=f.more[i]||Array.from({length:9},()=>({crop:null,sc:null}));
    delete f.more[i];f.area=i;saveNow();return true;
  }
  function data(k) {
    const owner=T[k];
    if(!owner.estate)owner.estate={pipes:{},grass:[3,3,3],hay:0,stock:{},sold:0,income:0};
    return owner.estate;
  }
  function pipes(i) {
    const d=data('farm');return d.pipes[i]||(d.pipes[i]=[1,0,0,0,0,0,0,0,0]);
  }
  function connected(line) {
    const wet=new Set();if(line[0])wet.add(0);
    for(const p of wet)for(const j of PAGE.farm.rules.nearOf(p))if(line[j])wet.add(j);
    return wet;
  }
  function water(i) {
    const row=areas().find(([id])=>id===i);if(!row)return 0;
    let n=0;
    for(const j of connected(pipes(i))){
      const p=row[1][j];if(p.crop&&!p.water){p.water=1;n++;}
    }
    return n;
  }
  function swap(i,j) {
    if(![i,j].every(n=>Number.isInteger(n)&&n>=0&&n<9))return;
    const p=T.farm.plots,s=T.signs=T.signs||{},a=section('farm','plot'+(9*block()+i)),b=section('farm','plot'+(9*block()+j));
    [p[i],p[j]]=[p[j],p[i]];[s[a],s[b]]=[s[b],s[a]];
    saveNow();
  }
  function day(){
    if(T.farm?.estate)for(const [i] of areas())if(T.farm.estate.auto?.[i])water(i);
    if(T.ranch?.estate){
      const r=data('ranch'),winter=PAGE.home.rules.season()===3;
      r.grass=r.grass.map((n,i)=>r.used?.[i]===T.day-1?n:Math.min(3,n+(winter&&T.day%2?0:1)));
    }
  }
  function graze(i,cut){
    const r=data('ranch'), a=T.ranch.A.filter(q=>!q.gone&&!q.away);
    if(!r.grass[i]||(!cut&&(!a.length||r.walk===T.day)))return false;
    r.used=r.used||{};r.used[i]=T.day;r.grass[i]--;
    if(cut)r.hay++;else{
      r.walk=T.day;r.last=i;
      for(const q of a)PAGE.ranch.rules.love(q,'special','pasture');
    }
    saveNow();return true;
  }
  function make(k,j) {
    const d=data(k), p=products[k][j];
    if(!p||!take(p[1]))return false;
    d.stock[j]=(d.stock[j]||0)+1;saveNow();return true;
  }
  // 每天一筆指定商品的加價收購。買進的材料直接賣回去，不會無限生錢。
  const special=(k,j)=>T.day%products[k].length===j&&data(k).bonusDay!==T.day;
  const price=(k,j)=>special(k,j)?10:5;
  function collect(){
    const r=data('ranch');
    if(r.walk!==T.day||r.collected===T.day)return [];
    const goods={chicken:'egg',duck:'duckegg',dairy:'milk',goat:'goatmilk'};
    const got=T.ranch.A.filter(a=>!a.baby&&!a.gone&&!a.away&&!a.m&&goods[a.sp]).map(a=>goods[a.sp]);
    if(got.length){r.collected=T.day;got.forEach(id=>give(id));saveNow();}
    return got;
  }
  function sell(k,j) {
    const d=data(k);if(!products[k][j]||!(d.stock[j]>0))return false;
    const amount=price(k,j);if(special(k,j))d.bonusDay=T.day;d.stock[j]--;d.sold++;d.income+=amount;cash(amount);
    d.note={j,day:T.day,amount};saveNow();return true;
  }
  function uniform(k) {
    const id=section(k,'brand');
    return T.signs?.[id]?VILLAGE_ART.apron(Places.read(id,'品牌')):'';
  }
  function barn(a){
    const i={dairy:0,beef:0,sheep:1,goat:1,chicken:2,turkey:2,duck:3,pig:4}[a.sp];
    return label('ranch','barn'+i,['牛棚','羊圈','雞舍','鴨池','豬舍'][i]);
  }
  function open(k) {
    const farm=k==='farm', d=data(k), w=win({w:990,h:720,cls:'es-window'});
    let tab=0,mode='pipe',first=-1;
    const key=id=>section(k,id), nm=(id,n)=>label(k,id,n);
    const sign=(id,n)=>Places.sign(Places.read(key(id),n));
    const rename=(id,n)=>Places.edit(key(id),()=>{
      if(farm&&id.startsWith('dish')){
        for(const p of T.farm.photos)if('dish'+p.dish===id)p.n=dishName(p.dish);
        saveNow();
      }
      render();
      const e=$(farm?'.feel':'.eelp',stage);
      if(e&&id==='brand'){e.querySelector('.vl-apron')?.remove();el(uniform(k),e);}
    },n);
    function add(parent,t,fn,cls='w') {const b=el(btn(t,cls+' s'),parent);tap(b,fn);return b;}
    function board(body,id,n){
      const line=el('<div class="es-line"><b>'+zh(n)+'</b>'+sign(id,n)+'</div>',body);
      add(line,'設計招牌',()=>rename(id,n));
    }
    function render(){
      const scroll=$('.es-body',w.el)?.scrollTop||0;
      w.el.innerHTML='<div class="es-tabs"></div><div class="es-body scroll"></div>';
      const tabs=$('.es-tabs',w.el),body=$('.es-body',w.el);
      [farm?'農田':'放牧','名字','市集','商品','海報'].forEach((n,i)=>add(tabs,n,()=>{tab=i;body.scrollTop=0;render();},i===tab?'g':'w'));
      el('<b>'+ICN.coin+' '+T.money+'</b>',tabs);
      if(tab===0)farm?fields(body):pasture(body);
      if(tab===1){
        el('<div class="es-brand"><div>'+eelPic()+uniform(k)+'</div><p>'+zh('設計品牌後，花園鰻的工作服、商品和攤位都會用上你的圖案。')+'</p></div>',body);
        board(body,'brand','品牌');board(body,'stall','市集攤位');
        if(farm){
          land.forEach((n,i)=>board(body,'area'+i,n));
          T.farm.plots.forEach((p,i)=>board(body,'plot'+(9*block()+i),'第'+(i+1)+'塊田'));
          for(const [id,r] of Object.entries(PAGE.farm.rules.DISH))board(body,'dish'+id,r.n);
        }else{
          board(body,'show','動物表演團');
          grass.forEach((n,i)=>board(body,'grass'+i,n+'草地'));
          ['牛棚','羊圈','雞舍','鴨池','豬舍'].forEach((n,i)=>board(body,'barn'+i,n));
          for(const a of T.ranch.A.filter(a=>!a.gone)){
            const line=el('<div class="es-line"><span class="es-pic">'+animal(a)+'</span><b>'+zh(a.n||'小動物')+'</b></div>',body);
            add(line,'取名字',async()=>{a.n=await askName('要叫什麼名字？',a.n||'小花',['小花','布丁','奶油','豆花']);saveNow();render();});
          }
        }
        products[k].forEach(([n],i)=>board(body,'product'+i,n));
      }
      if(tab===2||tab===3)market(body);
      if(tab===4){
        const base=PAGE.home.rules.season(),act=(farm?['花園野餐','夏日果汁','秋天收成','冬天熱湯']:['春天散步','夏日水池','羊毛手作','冬日表演'])[base];
        const poster=el('<div class="es-poster">'+sign(farm?'stall':'show',farm?'市集攤位':'動物表演團')+'<h2>'+zh(Places.name('home')+'・'+act)+'</h2><div>'+VILLAGE_ART.house(k)+'</div><p>'+zh('來'+Places.name(k)+'一起玩吧！')+'</p></div>',body);
        add(poster,farm?'選一道菜':'上台表演',()=>{w.close();if(farm)$('.brd',stage).click();else go('ranch',{v:'stage'});},'g');
      }
      body.scrollTop=scroll;
    }
    function fields(body){
      const a=block(),f=T.farm,line=pipes(a),wet=connected(line);
      const list=el('<div class="es-tabs"></div>',body);
      land.forEach((n,i)=>{
        const locked=i!==a&&!f.more?.[i];
        add(list,nm('area'+i,n)+(locked?' 30':''),async()=>{
          if(i===a)return rename('area'+i,n);
          if(locked&&await talk({n:Places.name(k)},'要用 30 元開出 9 塊新田嗎？',['先不要','開墾'])!==1)return;
          if(!switchArea(i))return toast('錢還不夠，先到市集賣點東西吧！');
          w.close();go('farm');
        },i===a?'g':'w');
      });
      const row=el('<div class="es-layout"><div class="es-grid"></div><div class="es-side"></div></div>',body), grid=$('.es-grid',row),side=$('.es-side',row);
      f.plots.forEach((p,i)=>{
        const n=plotName(i,'田地 '+(i+1)),pic=p.crop&&ITEM[p.crop]?ITEM[p.crop].ic:VILLAGE_ART.icon(1);
        const b=el('<button class="es-cell '+(wet.has(i)?'wet':line[i]?'pipe':'')+(first===i?' selected':'')+'"><span>'+pic+'</span>'+zh(n)+(i===0?'<i>'+zh('水源')+'</i>':'')+'</button>',grid);
        tap(b,()=>{
          if(mode==='name')return rename('plot'+(9*a+i),'第'+(i+1)+'塊田');
          if(mode==='move'){if(first===-1)first=i;else{swap(first,i);first=-1;w.close();go('farm');Estate.open(k);return;}}
          else {line[i]=1-line[i];saveNow();}
          render();
        });
      });
      el('<p>'+zh(mode==='pipe'?'從左上角開始，點田地接水管。水只流到上下左右相連的藍色田地。':mode==='move'?'選兩塊田，交換作物和名字。水管留在原地。':'點一塊田，幫它取名字。')+'</p>',side);
      for(const [id,n] of [['pipe','接水管'],['move','交換位置'],['name','改名字']])add(side,n,()=>{mode=id;first=-1;render();},mode===id?'g':'w');
      add(side,'放水',()=>{const n=water(a);saveNow();w.close();go('farm');toast('新澆了 '+n+' 塊田。');},'g');
      if(!d.auto?.[a])add(side,'裝水塔 20',()=>{if(!cash(-20))return toast('錢還不夠。');d.auto=d.auto||{};d.auto[a]=true;saveNow();render();});
      else el('<p>'+zh('水塔每天自動澆水。')+'</p>',side);
    }
    function pasture(body){
      const live=T.ranch.A.filter(a=>!a.away&&!a.gone);
      el('<p>'+zh('每天帶大家散步一次，也能割草存起來。讓草地休息，草會慢慢長回來。乾草有 '+d.hay+' 捲。')+'</p>',body);
      grass.forEach((name,i)=>{
        const field=el('<div class="es-meadow" style="--grass:'+d.grass[i]*24+'%"><b>'+zh(nm('grass'+i,name+'草地'))+'</b><div>'+(d.last===i?live.slice(0,3).map(a=>animal(a)).join(''):VILLAGE_ART.icon(1))+'</div><b>'+zh('青草 '+d.grass[i]+'/3')+'</b></div>',body);
        for(const cut of [false,true])add(field,cut?'割草':'放牧',()=>{if(graze(i,cut)){SND.ok();render();}},cut?'w':'g').disabled=!d.grass[i]||(!cut&&(d.walk===T.day||!live.length));
      });
      const area=el('<div class="es-tabs"></div>',body);
      add(area,'送乾草',()=>{if(!d.hay)return;const p=areas().flatMap(([,row])=>row).find(p=>p.crop&&!p.comp);
        if(!p)return toast('田裡都有堆肥了。');p.comp=1;d.hay--;saveNow();render();toast('幫一塊田加了堆肥！');}).disabled=!d.hay;
      add(area,'收蛋和奶',()=>{
        const got=collect();render();
        if(!got.length)toast('養大母雞、母鴨、乳牛或山羊，就能收蛋或奶。');
        else toast(got.map(id=>ITEM[id].n).join('、')+'放進背包了！');
      },'g').disabled=d.walk!==T.day||d.collected===T.day;
      add(area,'進入欄舍',()=>{w.close();go('ranch',{v:'barn'});});
    }
    function market(body){
      const packaging=tab===3;
      el('<div class="es-market">'+(packaging?'':'<span class="es-badge">'+VILLAGE_ART.icon(Places.read(key('brand'),'品牌').mark)+'</span>')+sign(packaging?'brand':'stall',packaging?'品牌':'市集攤位')+'<b>'+zh(packaging?'選一份材料，做成自己的商品。':'賣了 '+d.sold+' 件，共收到 '+d.income+' 元。')+'</b></div>',body);
      const j=T.day%products[k].length;
      if(!packaging&&special(k,j))el('<p>'+zh('今日訂單：'+nm('product'+j,products[k][j][0])+'，第一份 10 元，其他每份 5 元。')+'</p>',body);
      if(!packaging&&d.note)el('<p>'+zh('第 '+d.note.day+' 天，'+nm('product'+d.note.j,products[k][d.note.j][0])+' 賣了 '+d.note.amount+' 元。')+'</p>',body);
      products[k].forEach(([n,raw],j)=>{
        const brand=Places.read(key('brand'),'品牌');
        const row=el('<div class="es-line"><div class="es-box" style="background:'+brand.bg+';border-color:'+brand.edge+'">'+VILLAGE_ART.icon(brand.mark)+ITEM[raw].ic+'</div><b>'+zh(nm('product'+j,n))+'</b><span>'+zh(packaging?ITEM[raw].n+' × '+has(raw):'存貨 '+(d.stock[j]||0))+'</span></div>',body);
        if(packaging){
          add(row,'做一份',()=>{if(make(k,j)){render();SND.ok();}},'g').disabled=!has(raw);
          add(row,'買材料 5',()=>{if(cash(-5)){give(raw);saveNow();render();}}).disabled=T.money<5;
        }else{
          add(row,'賣 '+price(k,j)+' 元',()=>{if(sell(k,j)){render();SND.ok();}},'g').disabled=!d.stock[j];
        }
        add(row,'改名字',()=>rename('product'+j,n));
      });
    }
    render();
  }
  return {open,barn,uniform,collect,areas,switchArea,day,connected,water,swap,plotName,dishName,label,graze,make,sell};
})();
