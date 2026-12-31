'use strict';
// 試玩小鎮。畫面位置由格子投影，搬家只改建築座標。
(() => {
  // 舊存檔的 town 招牌與座標留著，地圖和搬家只認現有建築。
  const N=24, keys=Places.ids.slice(1).filter(k=>k!=='town'), idx=(a,b)=>a+b*N;
  const tools={label:'立路牌',pan:'看地圖',up:'升高',down:'降低',flat:'平地',water:'挖水池',road:'泥土路',stone:'石板路',wood:'木棧道',bridge:'小橋',tree:'樹木',flower:'花圃',fence:'圍欄',lamp:'路燈',seat:'長椅',clear:'收起'};
  const season=()=>Math.floor((T.day-1)/28)%4;
  const clone=v=>JSON.parse(JSON.stringify(v));
  function initial(legacy=false){
    const sites={ranch:[5,13,0],farm:[11,19,0],clinic:[13,5,0]}, cells=[];
    for(let b=0;b<N;b++) for(let a=0;a<N;a++){
      const n=a+b,d=a-b,sea=n>37+Math.sin(d/2)*1.6,river=Math.abs(d-Math.round(1.7*Math.sin(n/4)))<=1;
      const rd=(Math.abs(n-24)<=1&&Math.abs(d)<=9)||(Math.abs(Math.abs(d)-8)<=1&&n>=18&&n<=31);
      const h=sea||river?-1:n<9?2:n<14?1:0;
      const k=sea?'sea':rd?(river?'bridge':'road'):river?'':((a*71+b*17)%11<(n<14?6:1)?'tree':(a*37+b*19)%13===1?'flower':'');
      cells.push([h,k]);
    }
    for(const [x,y] of [...Object.values(sites),[19,11]])for(let i=x-1;i<=x+1;i++)for(let j=y-1;j<=y+1;j++)cells[idx(i,j)]=[0,''];
    const map={sites,cells};
    if(!legacy)extendRoads(map);
    return map;
  }
  function extendRoads(map){
    const streets=[
      ['wood',[9,17],[3,17],[3,6]],
      ['road',[7,15],[7,12]],
      ['road',[10,17],[13,17],[13,21],[12,21]],
      ['stone',[13,17],[20,17],[20,12],[19,12],[19,8],[15,8]],
      ['stone',[15,8],[15,5],[18,5],[18,4]]
    ];
    for(const [type,...points] of streets)for(let i=1;i<points.length;i++){
      const [x,y]=points[i-1], [u,v]=points[i], length=Math.abs(u-x)+Math.abs(v-y);
      for(let step=0;step<=length;step++){
        const a=x+Math.sign(u-x)*step,b=y+Math.sign(v-y)*step;
        const entry=map.cells[idx(a,b)];
        if(entry[1]==='sea'||keys.some(k=>Math.abs(map.sites[k][0]-a)<=1&&Math.abs(map.sites[k][1]-b)<=1))continue;
        entry[1]=entry[0]<0?'bridge':type;
      }
    }
  }
  function init(){
    if(!T.village){T.village=initial();return;}
    const old=initial(true), {cells,sites}=T.village;
    // 只有原始地圖可以直接加路，已搬家、整地或設路牌的地圖照原存檔載入。
    if(cells.length===old.cells.length&&cells.every(([h,k,sign],i)=>!sign&&h===old.cells[i][0]&&k===old.cells[i][1])
      &&keys.every(k=>sites[k]?.join()===old.sites[k].join()))extendRoads(T.village);
  }
  function allowed(map,x,y,moving){
    if(x<1||x>=N-1||y<1||y>=N-1)return false;
    if(keys.some(k=>k!==moving&&Math.abs(map.sites[k][0]-x)<3&&Math.abs(map.sites[k][1]-y)<3))return false;
    const h=map.cells[idx(x,y)][0];
    for(let i=x-1;i<=x+1;i++)for(let j=y-1;j<=y+1;j++){
      const [z,t]=map.cells[idx(i,j)];if(z<0||h!==z||t)return false;
    }
    return true;
  }
  function change(map,x,y,tool){
    if(x<0||y<0||x>=N||y>=N)return false;
    if(keys.includes(tool)){
      if(!allowed(map,x,y,tool))return false;
      map.sites[tool]=[x,y,map.sites[tool][2]];return true;
    }
    if(keys.some(k=>Math.abs(map.sites[k][0]-x)<=1&&Math.abs(map.sites[k][1]-y)<=1))return false;
    const cell=map.cells[idx(x,y)], [h,k]=cell;
    if(k==='sea'||tool==='label')return false;
    if(['up','down','flat','water'].includes(tool)){
      if(k)return false;
      cell[0]=tool==='flat'?0:tool==='water'?-1:clamp(h+(tool==='up'?1:-1),-1,2);
    }else if(tool==='clear')cell[1]='';
    else if(!tools[tool]||tool==='pan'||(tool==='bridge')!==(h<0))return false;
    else cell[1]=tool;
    if(cell[1]!==k&&cell.length>2)cell.length=2;
    return cell[0]!==h||cell[1]!==k;
  }
  function directory(open,select) {
    const w=win({t:'小鎮的好朋友',w:910,h:592,cls:'vl-directory'});
    const row=(k)=>{
      const p=el('<div class="vl-row">'+VILLAGE_ART.icon(Places.ids.indexOf(k))+'<b>'+zh(Places.defs[k][0])+'</b><div>'+Places.sign(Places.read(k))+'</div>'+btn('改招牌','w edit')+(k==='home'?'':btn('搬家','w move')+btn('進去','g visit'))+'</div>',w.el);
      tap($('.edit',p),()=>Places.edit(k,()=>{w.close();open();directory(open,select);}));
      if(k!=='home'){
        tap($('.move',p),()=>{w.close();select(k);});
        tap($('.visit',p),()=>{w.close();Places.visit(k);});
      }
    };
    row('home');
    keys.forEach(row);
    if(typeof TownFacilities!=='undefined'){
      const destinations=el('<div class="vl-destinations"></div>',w.el);
      for(const k of ['shop','port','bank','factory','bay']){
        const b=el(btn(TownFacilities.name(k),'w'),destinations);
        tap(b,()=>{w.close();TownFacilities.enter(k);});
      }
    }
    const footer=el('<div class="row c">'+btn('手作棚','g vl-workshop')+btn('花園鰻：'+EEL_N[T.eel],'w eelt')+btn(T.zy?'注音：開':'注音：關','w zyt')+btn('重新開始','w rst')+'</div>',w.el);
    tap($('.vl-workshop',footer),()=>{w.close();go('workshop',{from:'home'});});
    tap($('.eelt',footer),()=>{T.eel=T.eel==='a'?'b':'a';saveNow();w.close();go('home');});
    tap($('.zyt',footer),()=>{T.zy=T.zy?0:1;ZY_ON=!!T.zy;w.close();go('home');});
    tap($('.rst',footer),async()=>{if(await talk({n:Places.name('home')},'要清掉所有試玩進度嗎？農場和牧場也會重新開始。',['先不要','重新開始'])===1)resetAll();});
  }
  // 從街道圖找兩個端點，沿最短路徑散步。沒有連通的街道就留在門口。
  function walk(map,start){
    const roads=['road','stone','wood','bridge'];
    const [x,y]=map.sites[start], road=i=>roads.includes(map.cells[i]?.[1]);
    const first=map.cells.findIndex((_,i)=>road(i)&&Math.max(Math.abs(i%N-x),Math.abs(Math.floor(i/N)-y))===2);
    if(first===-1)return [];
    const prev=new Map([[first,null]]), q=[first];
    for(const i of q){
      for(const j of [i-N,i+N,i%N?i-1:-1,i%N<N-1?i+1:-1]){
        if(road(j)&&!prev.has(j)){prev.set(j,i);q.push(j);}
      }
    }
    const route=[];
    for(let i=q[q.length-1];i!=null;i=prev.get(i))route.push([i%N,Math.floor(i/N)]);
    return route.concat(route.slice(1,-1).reverse());
  }
  function open(sc){
    sc.innerHTML='<canvas width="2048" height="1536" class="vl-land"></canvas><div class="vl-sites"></div><div class="vl-hud"><button class="vl-name" aria-label="設計小鎮招牌"></button>'+btn('找地方','w vl-find')+btn('公共設施','w vl-public')+btn('告示牌','w vl-events')+btn('蓋小鎮','g vl-build')+btn('遊戲廳','w hm-w')+btn('雙鰻的家','w rhome')+btn('居民小屋','w vl-houses')+'<button class="bt w vl-eel" type="button"></button></div><div class="vl-zoom">'+btn('＋','w more')+btn('－','w less')+btn('全景','w fit')+'</div><div class="vl-dock"></div>';
    const $v=q=>$(q,sc), canvas=$v('canvas'), dock=$v('.vl-dock');
    const undo=[],redo=[],sites={},landmarks=new Map();
    let meadow=null;
    function explore(on){
      if(!on&&meadow){meadow.dispose();meadow=null;}
      if(on&&!meadow&&typeof Meadow!=='undefined'){
        meadow=Meadow.attach(sc,map,season(),landmarks,select);
        if(!meadow)Meadow.lifeAt(new Date());
      }
      sc.classList.toggle('roaming',!!meadow);
    }
    function marker(id) {
      const k=map.cells[id][1];
      if(!['road','stone','wood','bridge','flower','tree','seat'].includes(k))return null;
      return [k+'-'+id, k==='bridge'?'小橋':['flower','tree','seat'].includes(k)?'公園':'街道'];
    }
    function editMarker(p) {
      const id=idx(...p), m=marker(id);if(!m)return toast('點一條路、小橋或種好花草的地方。');
      const historyBefore=clone(map);
      Places.edit(m[0],()=>{map.cells[id][2]=m[0];commit(historyBefore);select('');},m[1]);
    }
    function showMarkers(){
      const active=new Set();
      map.cells.forEach((cell,id)=>{
        if(!cell[2]||!T.signs?.[cell[2]]||tool)return;
        const m=marker(id);if(!m||m[0]!==cell[2])return;
        active.add(id);
        let b=landmarks.get(id);
        if(!b){
          b=el('<button class="vl-marker"></button>',sc);
          landmarks.set(id,b);
          tap(b,()=>Places.edit(m[0],()=>{b.remove();landmarks.delete(id);paint();},m[1]));
          b.innerHTML=Places.sign(Places.read(...m));
        }
        const [x,y]=pos(id%N,Math.floor(id/N));b.style.left=x+'px';b.style.top=y+'px';
      });
      for(const [id,b] of landmarks)if(!active.has(id)){landmarks.delete(id);b.remove();}
    }
    let map=T.village, z=1, cx=512,cy=382, tool='',pending=null,history=null,last=null;
    const pos=(x,y)=>[cx+(x-y)*22*z,cy+((x+y-22)*13-Math.max(0,map.cells[idx(x,y)][0])*8)*z];
    function find(x,y) {
      for(let j=N-1;j>=0;j--)for(let i=N-1;i>=0;i--){
        const [a,b]=pos(i,j);
        if(Math.abs(a-x)/22+Math.abs(b-y)/13<=z)return [i,j];
      }
    }
    const walkers=['ranch','clinic','farm'].map((k,i)=>({
      k, t:i, node:el('<div class="vl-walk">'+npc(['rabbit','otter','bear'][i],{mood:'happy'})+'</div>',$v('.vl-sites'))
    }));
    function paths(){
      for(const a of walkers){a.path=walk(map,a.k);a.t=0;}
    }
    paths();
    loop(dt=>{
      if(meadow)return;
      for(const a of walkers){
        const m=a.path.length;
        a.node.hidden=!!tool||m<2;
        if(a.node.hidden)continue;
        a.t=(a.t+dt*1.15)%m;
        const i=Math.floor(a.t),f=a.t-i,[x,y]=pos(...a.path[i]),[u,v]=pos(...a.path[(i+1)%m]);
        a.node.style.transform='translate('+(x+(u-x)*f-19)+'px,'+(y+(v-y)*f-51-Math.sin(f*Math.PI)*4)+'px) scale('+(u<x?-1:1)+',1)';
        a.node.style.zIndex=Math.max(0,Math.round(y)+1);
      }
    },sc);
    // 散步時看不到 2D 地圖，等進入編輯或 WebGL 無法啟用再畫。
    function paintLand(valid){
      const c=canvas.getContext('2d');
      c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,1024,768);
      for(let j=0;j<N;j++)for(let i=0;i<N;i++){
        const [x,y]=pos(i,j);if(x<-100||x>1124||y<-80||y>950)continue;
        const region=pending&&Math.abs(i-pending[0])<2&&Math.abs(j-pending[1])<2;
        c.setTransform(z*2,0,0,z*2,2*x,2*y);
        const [height,kind]=map.cells[idx(i,j)];
        VILLAGE_ART.tile(c,0,0,height,kind,!!tool,region?(valid?'#7cf5ab':'#ff866c'):null,season());
      }
    }
    function paint(){
      const moving=keys.includes(tool), valid=pending&&allowed(map,...pending,tool);
      if(!meadow)paintLand(valid);
      for(const k of keys){
        const [x,y]=pos(...map.sites[k]),b=sites[k];
        b.style.left=x+'px';b.style.top=y+'px';b.style.zIndex=Math.max(0,Math.round(y));b.style.opacity=tool?(tool===k ? .28 : .6):1;
        b.style.pointerEvents=tool?'none':'auto';
        b.style.setProperty('--size',Math.min(1.4,z));
      }
      showMarkers();
      const ghost=$v('.vl-ghost');if(ghost)ghost.remove();
      if(moving&&pending){
        const [x,y]=pos(...pending);
        el('<div class="vl-ghost" style="left:'+x+'px;top:'+y+'px">'+VILLAGE_ART.house(tool,map.sites[tool][2])+'</div>',sc);
        $v('.confirm').disabled=!valid;
      }
    }
    function labels(){
      $v('.vl-name').innerHTML=Places.sign(Places.read('home'));
      for(const k of keys){
        const b=sites[k];b.innerHTML=VILLAGE_ART.house(k,map.sites[k][2])+Places.sign(Places.read(k));
        if(k==='farm'){
          const beds=el('<div class="vl-beds"></div>',b);
          T.farm.plots.forEach(p=>el('<i>'+(ITEM[p.crop]?(PAGE.farm.rules.ripe(p)?ITEM[p.crop].ic:VILLAGE_ART.icon(1)):'')+'</i>',beds));
        }
        if(k==='ranch'){
          const animals=T.ranch.A.filter(a=>!a.away&&!a.gone).slice(0,2);
          animals.forEach((a,j)=>el('<div class="vl-pet pet'+j+'">'+animal(a)+'</div>',b));
        }
        b.setAttribute('aria-label',Places.defs[k][0]+' '+Places.name(k));
      }
      paint();controls();
    }
    function commit(old){
      undo.push(old);if(undo.length>30)undo.shift();redo.length=0;T.village=map;paths();saveNow();paint();
    }
    function restore(from,to){
      if(!from.length)return;to.push(clone(map));map=T.village=from.pop();paths();pending=null;saveNow();labels();
    }
    function action(label,key,fn,style='w'){
      const b=el(btn(label,style+' '+key),dock);tap(b,fn);return b;
    }
    function select(k){tool=k;pending=null;explore(!tool);if(tool&&z===1){z=1.55;cy=336;}controls();paint();}
    function controls(){
      dock.innerHTML='';
      if(!tool){
        action(['春天','夏天','秋天','冬天'][season()]+' · 第 '+T.day+' 天　過一天','dayt',nextDay);
        action(T.signs?.home?'設計招牌':'幫小鎮取名字','signs',()=>T.signs?.home?directory(labels,select):Places.edit('home',labels),'g');
        return;
      }
      if(keys.includes(tool)){
        el('<b>'+zh('點一片平坦的空地')+'</b>',dock);
        action('轉向','flip',()=>{const old=clone(map);map.sites[tool][2]^=1;commit(old);labels();});
        action('搬到這裡','confirm',()=>{const old=clone(map);if(pending&&change(map,...pending,tool)){commit(old);select('pan');}},'g').disabled=!pending;
      }else{
        action(tools[tool]+' ▾','tools',()=>{
          const w=win({t:'選一種工具，沿著地圖畫',w:820,h:550});
          const g=el('<div class="vl-tools"></div>',w.el);
          for(const [key,t] of Object.entries(tools))tap(el(btn(t,'w pick-'+key),g),()=>{w.close();select(key);});
          tap(el(btn('搬家','g'),g),()=>{w.close();directory(labels,select);});
        },'g');
        action('復原','undo',()=>restore(undo,redo));action('重做','redo',()=>restore(redo,undo));
        action('移動畫面','pan',()=>select('pan'));
      }
      action('完成','finish',()=>select(''));
    }
    for(const k of keys){
      const b=sites[k]=el('<button class="hm-b vl-site" data-p="'+k+'"></button>',$v('.vl-sites'));
      tap(b,()=>{if(!tool){SND.ok();Places.visit(k);}});
    }
    const zoom=q=>{z=clamp(q,1,3);if(z===1){cx=512;cy=382;}paint();};
    tap($v('.more'),()=>meadow?meadow.zoom(.8):zoom(z+.5));tap($v('.less'),()=>meadow?meadow.zoom(1.25):zoom(z-.5));tap($v('.fit'),()=>meadow?meadow.zoom(0):zoom(1));
    tap($v('.vl-name'),()=>Places.edit('home',labels));
    tap($v('.vl-find'),()=>directory(labels,select));tap($v('.hm-w'),()=>go('hall'));
    tap($v('.rhome'),()=>openEelHome());
    tap($v('.vl-houses'),()=>{
      const w=win({t:'居民小屋',w:840,h:570});
      const contact=el(btn('找居民聊天或送禮','g rh-contact',ICN.gift),w.el);
      tap(contact,async()=>{
        const {ids,name,portrait}=TownResidents;
        const i=await choose('想找誰？',ids.map(id=>({pic:'<span class="rh-choice">'+portrait(id)+'</span>',t:name(id)})));
        if(i>=0)TownResidents.sayHello(ids[i]);
      });
      const list=el('<div class="rh-directory"></div>',w.el);
      for(const id of TownResidents.ids) {
        const key=TownResidents.homeKey(id);
        const b=el(btn(TownResidents.title(key),'w',TownResidents.portrait(id)),list);
        b.dataset.house=id;
        tap(b,()=>{w.close();if(meadow)meadow.find(key);else TownResidents.openHome(id);});
      }
    });
    const eelSwitch = $v('.vl-eel');
    function showEel() {
      eelSwitch.innerHTML = zh(T.eel === 'b' ? '白色鰻' : '橘色鰻');
      eelSwitch.setAttribute('aria-label', T.eel === 'b' ? '白色鰻，換橘色鰻' : '橘色鰻，換白色鰻');
    }
    tap(eelSwitch,()=>{
      T.eel = T.eel === 'a' ? 'b' : 'a';
      saveNow();
      meadow?.swap();
      showEel();
    });
    showEel();
    // 正式小鎮和手機試玩頁共用同一組按鈕，關閉選單時放回原位。
    if(document.documentElement.classList.contains('town-embedded')||matchMedia('(max-width: 900px) and (pointer: coarse)').matches){
      sc.classList.add('vl-compact');
      const trigger=el(btn('選地點','g vl-menu'),$v('.vl-hud'));
      tap(trigger,()=>{
        const slots=[];
        const menu=win({t:'選地點',w:880,h:620,cls:'vl-places',onClose(){
          for(const [slot,button] of slots)slot.replaceWith(button);
        }});
        const grid=el('<div class="vl-options"></div>',menu.el);
        const choices=sc.querySelectorAll('.vl-site,.mw-craft,.mw-shortcuts button,.vl-hud .bt:not(.vl-eel,.vl-menu)');
        for(const button of choices){
          const slot=document.createComment('');
          slots.push([slot,button]);
          button.replaceWith(slot);
          grid.append(button);
        }
        grid.addEventListener('click',e=>{if(e.target.closest('button'))menu.close();},true);
      });
    }
    const hour=()=>meadow?.hour()??new Date().getHours();
    const wet=()=>meadow?.wet()??Meadow.lifeAt(new Date(),null,null).wet;
    const findPublic=target=>{
      if(meadow)return meadow.find(target);
      if(typeof target!=='string')return TownPublic.meet(target);
      if(TownFacilities.name(target))return TownFacilities.enter(target);
      TownPublic.open(target,{find:findPublic,hour,wet,decorate:select});
    };
    tap($v('.vl-public'),()=>TownPublic.directory(findPublic));
    tap($v('.vl-events'),()=>TownPublic.board(findPublic,hour(),wet()));
    tap($v('.vl-build'),()=>select(tool?'':'pan'));
    function stroke(x,y){
      const p=find(x,y);if(!p)return;
      if(tool==='label')return;
      if(keys.includes(tool)){pending=p;paint();return;}
      const n=last?Math.max(1,Math.abs(last[0]-p[0]),Math.abs(last[1]-p[1])):1;
      for(let i=1;i<=n;i++){
        const [a,b]=last?p.map((v,j)=>Math.round(last[j]+(v-last[j])*i/n)):p;
        const id=idx(a,b);if(history.seen.has(id))continue;
        history.seen.add(id);if(change(map,a,b,tool))history.changed=true;
      }
      last=p;paint();
    }
    drag(canvas,{
      down(x,y){last=null;history={old:clone(map),seen:new Set()};if(tool&&tool!=='pan')stroke(x,y);},
      move(x,y,dx,dy){if(!tool||tool==='pan'){cx=clamp(cx+dx,512-480*z,512+480*z);cy=clamp(cy+dy,382-300*z,382+300*z);paint();}else stroke(x,y);},
      up(x,y,mv,e){
        if(e.type==='pointercancel'){map=T.village=history.old;pending=null;controls();paint();}
        else if(tool==='label'&&mv<10&&find(x,y))editMarker(find(x,y));
        else if(history.changed)commit(history.old);
        else if(tool&&tool!=='pan'&&!pending&&mv<10)toast('這裡不能放，試試看別的地方。');
        history=null;
      }
    });
    explore(true);labels();
  }
  PAGE.home={day:Estate.day,t:'小鎮試玩',init(){init();TownPublic.init();TownResidents.init();},open,rules:{keys,initial,allowed,change,season,walk}};
})();
