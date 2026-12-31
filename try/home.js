'use strict';
// 試玩小鎮。畫面位置由格子投影，搬家只改建築座標。
(() => {
  // 舊存檔的 town 招牌與座標留著，地圖和搬家只認現有建築。
  // 地圖是 N×N 格。2026-12-31 以前是 24 格：舊地圖原樣放在右下角（靠海），新土地長在另外兩邊。
  const N=TOWN_N, OLD=24, GROW=N-OLD, keys=Places.ids.slice(1).filter(k=>k!=='town'), idx=(a,b)=>a+b*N;
  const tools={label:'立路牌',pan:'看地圖',hill:'丘陵',mountain:'山',basin:'盆地',flat:'平地',water:'挖水池',road:'泥土路',stone:'石板路',wood:'木棧道',bridge:'小橋',tree:'樹木',flower:'花圃',fence:'圍欄',lamp:'路燈',seat:'長椅',clear:'收起'};
  const menus={
    land:['地形',[['地形',['hill','mountain','basin','flat','water']]]],
    deco:['路和裝飾',[['路',['road','stone','wood','bridge','label']],['花草和裝飾',['tree','flower','fence','lamp','seat']],['整理',['clear']]]]
  };
  // 孩子自己蓋的房子，記在 T.village.houses['house-1']：type 造型、roof 顏色、who 住戶、back 住戶原本小屋的位置。
  // 房子的位置和其他建築一樣記在 put。雙鰻的家換過樣子才有 houses.eelhome。加新造型只要在 types 加一行：model 是 tools/town_houses.py 做的網格，roof 是一開始的顏色。
  const MOST=12, types={
    cottage:{name:'貓耳小屋',model:'house_cottage',roof:7},
    roofgarden:{name:'露台花園屋',model:'house_roofgarden',roof:7},
    burrow:{name:'山坡屋',model:'house_burrow',roof:3},
    cupcake:{name:'杯子蛋糕屋',model:'house_cupcake',roof:1},
    shell:{name:'貝殼屋',model:'house_shell',roof:1}
  };
  const roofs=[['桃色',0xffb9a8],['粉紅色',0xffc4dc],['黃色',0xffe08a],['綠色',0xb9e09a],['藍色',0x9fd4ef],['紫色',0xcdb8f0],['米色',0xfff1d6],['湖水綠',0x6cc7cf]];
  const typeOf=house=>types[house?.type]||types.cottage;
  const style=house=>({model:typeOf(house).model,color:(roofs[house.roof]||roofs[0])[1]});
  const homes=map=>Object.keys(map.houses||{}).filter(k=>k!=='eelhome');
  const homeOf=(map,who)=>homes(map).find(k=>map.houses[k].who===who);
  const defaultName=(k,map=T.village)=>k==='eelhome'?'雙鰻的家':typeOf(map.houses?.[k]).name+' '+k.slice(6);
  const houseName=k=>Places.name(k,defaultName(k));
  // 一次蓋一整座：離中心 d 格的地方要多高。null 是不動。丘陵和山從原本的地面往上長（最多從 2 級算起），盆地是一圈山圍著平地（0 級以下就是水）。
  const shapes={
    hill:{r:1,at:d=>d?1:2},
    mountain:{r:2,at:d=>Math.round(4-d*1.3)||null},
    basin:{r:3,at:d=>d<1.5?0:d<2.9?2:d<3.7?1:null}
  };
  const RISE=14;      // 編輯地圖上，高一級往上幾點
  const paths=['road','stone','wood'], season=()=>Math.floor((T.day-1)/28)%4;
  const clone=v=>JSON.parse(JSON.stringify(v));
  const river=(a,b)=>Math.abs(a-b-Math.round(1.7*Math.sin((a+b)/4)))<=1;
  function initial24(legacy=false){
    const sites={ranch:[5,13,0],farm:[11,19,0],clinic:[13,5,0]}, cells=[];
    for(let b=0;b<OLD;b++) for(let a=0;a<OLD;a++){
      const n=a+b,d=a-b,sea=n>37+Math.sin(d/2)*1.6,wet=river(a,b);
      const rd=(Math.abs(n-24)<=1&&Math.abs(d)<=9)||(Math.abs(Math.abs(d)-8)<=1&&n>=18&&n<=31);
      const h=sea||wet?-1:n<9?2:n<14?1:0;
      const k=sea?'sea':rd?(wet?'bridge':'road'):wet?'':((a*71+b*17)%11<(n<14?6:1)?'tree':(a*37+b*19)%13===1?'flower':'');
      cells.push([h,k]);
    }
    for(const [x,y] of [...Object.values(sites),[19,11]])for(let i=x-1;i<=x+1;i++)for(let j=y-1;j<=y+1;j++)cells[i+j*OLD]=[0,''];
    const map={sites,cells};
    if(!legacy)pave(map,OLD,streets24);
    return map;
  }
  const streets24=[
    ['wood',[9,17],[3,17],[3,6]],
    ['road',[7,15],[7,12]],
    ['road',[10,17],[13,17],[13,21],[12,21]],
    ['stone',[13,17],[20,17],[20,12],[19,12],[19,8],[15,8]],
    ['stone',[15,8],[15,5],[18,5],[18,4]]
  ];
  // 新土地的路：上面一條通商店街和公園，左邊一條通森林和住宅區，再各接回舊鎮。
  const streets=[
    ['stone',[14,29],[5,29],[5,3]],
    ['wood',[14,18],[5,18]],
    ['road',[6,3],[31,3]],
    ['road',[27,4],[27,16]]
  ];
  // mine：這一格可不可以動。舊存檔裡孩子排過的格子都不動。
  function pave(map,M,streets,mine=()=>true){
    for(const [type,...points] of streets)for(let i=1;i<points.length;i++){
      const [x,y]=points[i-1], [u,v]=points[i], length=Math.abs(u-x)+Math.abs(v-y);
      for(let step=0;step<=length;step++){
        const a=x+Math.sign(u-x)*step,b=y+Math.sign(v-y)*step;
        const entry=map.cells[a+b*M];
        if(!mine(a,b)||entry[1]==='sea'||keys.some(k=>Math.abs(map.sites[k][0]-a)<=1&&Math.abs(map.sites[k][1]-b)<=1))continue;
        entry[1]=entry[0]<0?'bridge':type;
      }
    }
  }
  function enlarge(old,fresh=false){
    const cells=[], sites={}, mine=(a,b)=>fresh||a<GROW||b<GROW;
    for(let b=0;b<N;b++)for(let a=0;a<N;a++){
      const u=a-GROW,v=b-GROW;
      if(u>=0&&v>=0){cells.push([...old.cells[u+v*OLD]]);continue;}
      // 從舊地圖的邊緣慢慢降成平地，河往上游延伸。
      const edge=clamp(old.cells[Math.max(u,0)+Math.max(v,0)*OLD][0],0,2), far=Math.max(-u,-v), wet=river(u,v);
      // 森林多種樹；街道和住宅區留空，房子才放得下、看得到。
      const forest=Math.hypot(a-13,b-5)<6, street=a<10&&b>10||b<13&&a>20, seed=(a*71+b*17)%11;
      cells.push([wet?-1:far<3?edge:far<5?Math.min(edge,1):0, wet||street?'':seed<(forest?4:1)?'tree':(a*37+b*19)%13===1?'flower':'']);
    }
    for(const k in old.sites)sites[k]=[old.sites[k][0]+GROW,old.sites[k][1]+GROW,...old.sites[k].slice(2)];
    const map={...old,sites,cells};
    pave(map,N,streets,mine);
    return map;
  }
  const initial=()=>enlarge(initial24(),true);
  // 舊存檔搬到大地圖：路牌的編號、招牌、傳送洞跟著平移。搬之前的樣子留在 T.village24。
  function moveIn(){
    const old=T.village, signs=T.signs||{}, moved={}, spot=/^(road|stone|wood|bridge|flower|tree|seat)-(\d+)$/;
    const rename=k=>k.replace(spot,(_,kind,i)=>kind+'-'+idx(i%OLD+GROW,Math.floor(i/OLD)+GROW));
    T.village24=clone({village:old,signs:T.signs,holes:T.gw?.holes});
    T.village=enlarge(old);
    for(const cell of T.village.cells)if(cell[2])cell[2]=rename(cell[2]);
    for(const k in signs)moved[rename(k)]=signs[k];
    if(T.signs)T.signs=moved;
    if(T.gw?.holes)for(const c in T.gw.holes)T.gw.holes[c]=T.gw.holes[c].map(v=>v+GROW*2);
  }
  function init(){
    if(!T.village){T.village=initial();return;}
    if(T.village.cells.length!==OLD*OLD)return;
    const old=initial24(true), {cells,sites}=T.village;
    // 只有原始地圖可以直接加路，已搬家、整地或設路牌的地圖照原存檔載入。
    if(cells.every(([h,k,sign],i)=>!sign&&h===old.cells[i][0]&&k===old.cells[i][1])
      &&keys.every(k=>sites[k]?.join()===old.sites[k].join()))pave(T.village,OLD,streets24);
    moveIn();
  }
  // 地圖上每一棟的位置：牧場、農場、診所在 sites，其他的記在 put（第一次整地時由 pin 寫入）。
  const built=map=>[...keys.map(k=>[k,...map.sites[k]]),...Object.entries(map.put||{}).map(([k,p])=>[k,...p])];
  const under=(map,x,y)=>built(map).some(([,a,b])=>Math.abs(a-x)<=1&&Math.abs(b-y)<=1);
  const pin=map=>{map.put||=Meadow.places(map);};
  const outside=(x,y)=>x<0||y<0||x>=N||y>=N;
  const isSite=(map,k)=>keys.includes(k)||!!map.put?.[k];
  const spotOf=(map,k)=>keys.includes(k)?map.sites[k]:map.put?.[k];
  // tidy：孩子自己放房子時，腳下的樹和花會收起來、地會弄平。自動找位置時不行。
  function blockedSite(map,x,y,moving,tidy=true){
    const now=spotOf(map,moving);
    if(tidy&&now?.[0]===x&&now[1]===y)return '';      // 只是轉個方向
    if(x<1||x>=N-1||y<1||y>=N-1)return '太靠近地圖邊邊了。';
    if(built(map).some(([k,a,b])=>k!==moving&&Math.abs(a-x)<3&&Math.abs(b-y)<3))return '離別的房子太近了。';
    const h=map.cells[idx(x,y)][0], near=[];
    for(let i=x-1;i<=x+1;i++)for(let j=y-1;j<=y+1;j++)near.push(map.cells[idx(i,j)]);
    if(near.some(([z])=>z<0))return '房子不能蓋在水上。';
    if(tidy)return near.some(([,t])=>paths.includes(t))?'這裡有路，先用「收起」清掉。':near.some(([,t])=>t&&t!=='tree'&&t!=='flower')?'這裡放了裝飾，先用「收起」清掉。':'';
    return near.some(([z])=>z!==h)?'這裡高高低低，先用「平地」弄平。':
      near.some(([,t])=>t)?'這裡有樹或路，先用「收起」清掉。':'';
  }
  const allowed=(map,x,y,moving)=>!blockedSite(map,x,y,moving,false);
  // 蓋一座山會動到哪些格子。樹和路跟著升高；水、海和房子腳下不動。
  function stamp(map,x,y,tool){
    const {r,at}=shapes[tool], cells=new Map(), area=[];
    let edge=false, homes=0, wet=0;
    for(let i=x-r;i<=x+r;i++)for(let j=y-r;j<=y+r;j++){
      const rise=at(Math.hypot(i-x,j-y));
      if(rise===null)continue;
      if(outside(i,j)){edge=true;continue;}
      const id=idx(i,j), h=map.cells[id][0];
      const want=tool==='basin'?rise:Math.min(h,2)+rise;
      area.push(id);
      if(h<0)wet++;
      else if(under(map,i,j))homes++;
      else if(want?h<want:h>0)cells.set(id,want);
    }
    const no=outside(x,y)||edge?'太靠近地圖邊邊了。':map.cells[idx(x,y)][1]==='sea'?'這裡是海。':cells.size?'':
      homes?'這裡都是房子，沒有空位了。':wet?'這裡都是水。':'這裡已經蓋好了。';
    return {cells,area,no};
  }
  // 這一格為什麼不能用這個工具。可以用就是空字串。
  function why(map,x,y,tool){
    if(isSite(map,tool))return blockedSite(map,x,y,tool);
    if(shapes[tool])return stamp(map,x,y,tool).no;
    if(outside(x,y))return '這裡是地圖外面。';
    const [h,k]=map.cells[idx(x,y)];
    if(k==='sea')return '這裡是海。';
    if(under(map,x,y))return '房子旁邊要留空位。';
    if(tool==='bridge')return h<0?'':'小橋要架在水上。';
    if(tool==='water')return k&&k!=='bridge'&&!paths.includes(k)?'這裡種了東西，先用「收起」清掉。':'';
    if(h<0&&!['flat','clear',...paths].includes(tool))return '這裡是水，先用「平地」填起來。';
    return '';
  }
  // turn 只有搬房子時用，不給就維持原來的方向。
  function change(map,x,y,tool,turn){
    if(!tools[tool]&&!isSite(map,tool)||['label','pan'].includes(tool)||why(map,x,y,tool))return false;
    if(isSite(map,tool)){
      const [a,b,was]=spotOf(map,tool), h=map.cells[idx(x,y)][0];
      if(a!==x||b!==y)for(let i=x-1;i<=x+1;i++)for(let j=y-1;j<=y+1;j++)map.cells[idx(i,j)]=[h,''];
      (keys.includes(tool)?map.sites:map.put)[tool]=[x,y,turn??was];
      return true;
    }
    if(shapes[tool]){for(const [id,h] of stamp(map,x,y,tool).cells)map.cells[id][0]=h;return true;}
    const cell=map.cells[idx(x,y)], [h,k]=cell;
    // 路碰到水就變成小橋，水填平了小橋就變回路。
    if(tool==='flat'){cell[0]=0;if(k==='bridge')cell[1]='road';}
    else if(tool==='water'){cell[0]=-1;if(k)cell[1]='bridge';}
    else if(tool==='clear')cell[1]='';
    else cell[1]=h<0?'bridge':tool;
    if(cell[1]!==k&&cell.length>2)cell.length=2;
    return cell[0]!==h||cell[1]!==k;
  }
  // 走不到的建築。放房子、轉方向以後不可以變多。
  function lost(map){
    const nav=Meadow.navigation(map), found=new Set(Meadow.destinations(map,nav).map(d=>d.key));
    return nav.sites.filter(s=>!found.has(s.k)).map(s=>s.id??s.k);
  }
  // 試著改一份：做得到、每一棟也都還走得到，才回傳新的地圖。
  function attempt(map,edit){
    const next=clone(map);
    if(edit(next)===false)return null;
    const before=lost(map);
    return lost(next).every(k=>before.includes(k))?next:null;
  }
  // 居民搬回自己的小屋：原本的位置還空著就放回去，不然找附近的空地。
  function goHome(map,{who,back}){
    if(!who)return true;
    const key='resident-'+who, [x,y]=back||[-9,-9];
    const free=!outside(x,y)&&map.cells[idx(x,y)][0]>=0&&!map.cells[idx(x,y)][1]&&
      built(map).every(([,a,b])=>Math.abs(a-x)>1||Math.abs(b-y)>1);
    const spot=free?back:Meadow.places(map)[key];
    if(!spot)return false;
    map.put[key]=spot;
    return true;
  }
  // 蓋一棟新的。house 是 {type, roof}。
  function build(map,k,x,y,turn,house){
    if(homes(map).length>=MOST)return false;
    (map.houses||={})[k]=house;map.put[k]=[-9,-9,turn];
    return change(map,x,y,k);
  }
  // 請一位居民住進來；who 是 null 就是空著。
  function moveInto(map,k,who){
    const house=map.houses[k], old={...house}, from=who&&homeOf(map,who);
    if(from===k)return false;
    delete house.who;delete house.back;
    if(who){
      const key='resident-'+who;
      house.back=from?map.houses[from].back:map.put[key];house.who=who;
      if(from){delete map.houses[from].who;delete map.houses[from].back;}
      delete map.put[key];
    }
    return goHome(map,old);
  }
  function collect(map,k){
    const house=map.houses[k];
    delete map.houses[k];delete map.put[k];
    return goHome(map,house);
  }
  // 名字用過的編號不再用，收起來的房子按「復原」時名字才會在。
  const nextId=map=>'house-'+(1+Math.max(0,...[...homes(map),...Object.keys(T.signs||{})].map(k=>+k.match(/^house-(\d+)$/)?.[1]||0)));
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
  // 地點抽屜：只列建築。選了就到門口，再自己點房子進去。
  const PIN='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 30Q5 18 5 12a11 11 0 0 1 22 0Q27 18 16 30Z" fill="#ff8f78" stroke="#62462d" stroke-width="2.4" stroke-linejoin="round"/><circle cx="16" cy="12" r="4.4" fill="#fffdf2" stroke="#62462d" stroke-width="2.4"/></svg>';
  const places=()=>[
    ['我的地方',['eelhome',...keys,'craft','homes']],
    ['我蓋的房子',homes(T.village).map(k=>T.village.houses[k].who?'resident-'+T.village.houses[k].who:k)],
    ['商店和海邊',['shop','factory','bank','cafe','museum','port','bay','gearworks']],
    ['公共設施',Object.keys(TownPublic.sites)]
  ].map(([t,ids])=>[t,ids.filter(k=>Meadow.siteName(k))]).filter(([,ids])=>ids.length);
  function drawer(sc,trigger,pick,title='選地點'){
    const box=el('<div class="vl-drawer"><aside aria-label="'+title+'"><button class="bt w shut" type="button" aria-label="收起">'+ICN.x+'</button>'+(title==='選地點'?'':'<h2>'+zh(title)+'</h2>')+places().map(([t,ids])=>'<h3>'+zh(t)+'</h3>'+
      ids.map(k=>'<button class="bt w" type="button" data-place="'+k+'">'+zh(Meadow.siteName(k))+'</button>').join('')).join('')+'</aside></div>',sc);
    trigger.setAttribute('aria-expanded','true');SND.pop();
    box.addEventListener('click',e=>{
      const k=e.target.closest('[data-place]')?.dataset.place;
      if(!k&&e.target!==box&&!e.target.closest('.shut'))return;
      box.remove();trigger.setAttribute('aria-expanded','false');
      if(k)pick(k);
    });
  }
  function open(sc){
    sc.innerHTML='<canvas width="2048" height="1536" class="vl-land"></canvas><div class="vl-sites"></div><div class="vl-hud"><button class="vl-name" aria-label="設計小鎮招牌"></button>'+btn('找地方','w vl-find')+btn('蓋小鎮','g vl-build')+'<button class="bt w vl-eel" type="button"></button><button class="bt g vl-menu" type="button" aria-label="選地點" aria-expanded="false">'+PIN+'</button></div><div class="vl-zoom">'+btn('＋','w more')+btn('－','w less')+btn('全景','w fit')+'</div><div class="vl-hint" role="status" hidden></div><div class="vl-dock"></div>';
    const $v=q=>$(q,sc), canvas=$v('canvas'), dock=$v('.vl-dock'), hint=$v('.vl-hint');
    const undo=[],redo=[],sites={},landmarks=new Map();
    let meadow=null;
    function explore(on){
      if(!on&&meadow){meadow.dispose();meadow=null;}
      if(on&&!meadow&&typeof Meadow!=='undefined'){
        meadow=Meadow.attach(sc,map,season(),landmarks,k=>k.startsWith('house-')?card(k):select(k),
          ride=>drawer(sc,$v('.vl-menu'),ride,'要坐公車去哪裡？'));
        if(!meadow)Meadow.lifeAt(new Date());
      }
      sc.classList.toggle('roaming',!!meadow);sc.classList.toggle('editing',!on);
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
    const FIT=OLD/N;      // 全景的縮放：整張地圖剛好放得下
    let map=T.village, z=FIT, cx=512,cy=382, tool='',pending=null,history=null,last=null;
    let facing=0, fresh=null;      // 正在放的房子朝哪邊；fresh 是還沒蓋下去的新房子 {type, roof}
    const placing=()=>!!fresh||isSite(map,tool);
    const reason=(x,y)=>fresh?blockedSite(map,x,y,tool):why(map,x,y,tool);
    // 左右和 3D 小鎮一致：橫向是 y，縱向是 x。
    const pos=(x,y,h=map.cells[idx(x,y)][0])=>[cx+(y-x)*22*z,cy+((x+y-N+2)*13-Math.max(0,h)*RISE)*z];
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
      const plan=shapes[tool]&&pending?stamp(map,...pending,tool):null, area=new Set(plan?.area);
      const brush=tools[tool]&&!shapes[tool]&&!['pan','label'].includes(tool);
      const c=canvas.getContext('2d');
      c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,1024,768);
      for(let j=0;j<N;j++)for(let i=0;i<N;i++){
        const id=idx(i,j), kind=map.cells[id][1], height=plan&&!plan.no&&plan.cells.has(id)?plan.cells.get(id):map.cells[id][0];
        const [x,y]=pos(i,j,height);if(x<-100||x>1124||y<-80||y>950)continue;
        const region=!plan&&pending&&Math.abs(i-pending[0])<2&&Math.abs(j-pending[1])<2;
        const no=brush?!!why(map,i,j,tool):plan?area.has(id)&&!!plan.no:region&&!valid;
        const yes=plan?!plan.no&&plan.cells.has(id):region&&valid;
        c.setTransform(z*2,0,0,z*2,2*x,2*y);
        VILLAGE_ART.tile(c,0,0,height,kind,!!tool,yes?'#7cf5ab':no&&!brush?'#ff866c':null,season(),RISE);
        if(no)VILLAGE_ART.cross(c);
      }
    }
    function paint(){
      const moving=placing(), valid=pending&&!reason(...pending);
      if(!meadow)paintLand(valid);
      for(const k of keys){
        const [x,y]=pos(...map.sites[k]),b=sites[k];
        b.style.left=x+'px';b.style.top=y+'px';b.style.zIndex=Math.max(0,Math.round(y));b.style.opacity=tool?(tool===k ? .28 : .6):1;
        b.style.pointerEvents=tool?'none':'auto';
        b.style.setProperty('--size',Math.min(1.4,z));
      }
      paintBuildings();
      showMarkers();
      hint.hidden=!tool||tool==='pan';
      if(!hint.hidden){
        const no=pending&&reason(...pending);
        hint.classList.toggle('no',!!no);
        hint.innerHTML=zh(no||(shapes[tool]?'按住地圖拖動，綠色的地方放開就蓋好。':moving?'點一塊空地，樹和花會自動收起來。':
          tool==='label'?'點一條路、小橋或種好花草的地方。':'沿著地圖畫，打叉的格子不能用。'));
      }
      const ghost=$v('.vl-ghost');if(ghost)ghost.remove();
      if(moving&&pending){
        const [x,y]=pos(...pending);
        el('<div class="vl-ghost" style="left:'+x+'px;top:'+y+'px"></div>',sc).append(portrait());
        $v('.confirm').disabled=!valid;
      }
    }
    // 正在放的那一棟，照現在的方向畫。
    function portrait(){
      if(keys.includes(tool))return el(VILLAGE_ART.house(tool,facing));
      const {pic,span}=Meadow.picture(tool,facing,fresh||map.houses?.[tool]);
      const box=el('<div class="vl-other" style="--span:'+span*15.56*z+'px"></div>');
      box.append(pic||el('<b>'+zh(fresh?typeOf(fresh).name:Meadow.siteName(tool))+'</b>'));
      return box;
    }
    // 商店、學校、小屋也畫出來，孩子才知道哪裡有房子。圖直接用 3D 模型拍的。
    const others=new Map();
    let drawn='';
    function paintBuildings(){
      if(!tool)return;
      const looks=JSON.stringify([Object.entries(map.put).map(([k,p])=>[k,p[2]]),map.houses,T.signs]);
      if(looks!==drawn){others.forEach(({b})=>b.remove());others.clear();drawn=looks;}
      if(!others.size)for(const {k,pic,span} of Meadow.pictures(map)){
        const b=el('<div class="vl-other"><b>'+zh(Meadow.siteName(map.houses?.[k]?.who?'resident-'+map.houses[k].who:k))+'</b></div>',$v('.vl-sites'));
        if(pic)b.prepend(pic);
        others.set(k,{b,span});
      }
      for(const [k,{b,span}] of others){
        const [x,y]=pos(...map.put[k]);
        b.style.left=x+'px';b.style.top=y+'px';b.style.zIndex=Math.max(0,Math.round(y));
        b.style.setProperty('--span',span*15.56*z+'px');
        b.classList.toggle('named',z>1);b.style.opacity=k===tool?.28:1;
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
    function select(k,house=null){
      tool=k;fresh=house;facing=spotOf(map,k)?.[2]??0;pending=spotOf(map,k)?.slice(0,2)??null;
      if(tool)pin(map);
      explore(!tool);
      if(tool&&z===FIT){z=1.55;cy=336;}
      if(pending){      // 要搬的房子不在畫面裡，就把畫面移過去
        const [x,y]=pos(...pending);
        if(x<140||x>884||y<170||y>610){cx+=512-x;cy+=380-y;}
      }
      controls();paint();
    }
    // 把改好的地圖換上去。做不到就說明，什麼都不改。
    function apply(edit,no='這樣有的房子會走不到，換個地方或轉個方向試試。'){
      pin(map);
      const next=attempt(map,edit);
      if(!next){SND.soft();toast(no);return false;}
      const old=clone(map);Object.assign(map,next);
      commit(old);SND.ok();
      if(meadow){explore(false);explore(true);labels();}
      return true;
    }
    // 換樣子：挑造型和顏色。done 拿到 {type, roof}。
    function styler(k,done,now={type:Object.keys(types)[0],roof:Object.values(types)[0].roof}){
      const pick={type:types[now.type]?now.type:Object.keys(types)[0],roof:roofs[now.roof]?now.roof:0};
      let mine=!!k;      // 還沒挑過顏色時，每種造型用自己一開始的顏色
      const w=win({t:k?'換個樣子':'蓋新房子',w:900,h:640,cls:'vl-styler'});
      function draw(){
        w.el.innerHTML='<h3>'+zh('造型')+'</h3><div class="vl-types"></div><h3>'+zh('顏色')+'</h3><div class="vl-roofs"></div><div class="row c">'+btn(k?'換好了':'放到地圖上','g done')+'</div>';
        for(const type in types){
          const b=el('<button class="vl-type" type="button" aria-pressed="'+(type===pick.type)+'"><b>'+zh(types[type].name)+'</b></button>',$('.vl-types',w.el));
          const {pic}=Meadow.picture('house-0',0,{type,roof:mine?pick.roof:types[type].roof});
          if(pic)b.prepend(pic);
          tap(b,()=>{pick.type=type;if(!mine)pick.roof=types[type].roof;draw();});
        }
        roofs.forEach(([name,color],i)=>{
          const b=el('<button class="vl-roof" type="button" aria-label="'+name+'" aria-pressed="'+(i===pick.roof)+'"></button>',$('.vl-roofs',w.el));
          b.style.background='#'+color.toString(16).padStart(6,'0');
          tap(b,()=>{pick.roof=i;mine=true;draw();});
        });
        tap($('.done',w.el),()=>{w.close();done(pick);});
      }
      draw();
    }
    function newHouse(){
      if(homes(map).length>=MOST)return toast('已經蓋滿 '+MOST+' 棟了，收起一棟就能再蓋。');
      styler(null,house=>select(nextId(map),house));
    }
    async function lodger(k){
      const now=map.houses[k].who, ids=TownResidents.ids.filter(id=>id!==now);
      const list=ids.map(id=>{const at=homeOf(map,id);return {pic:TownResidents.portrait(id),t:TownResidents.name(id),sub:at?'住在'+houseName(at):''};});
      if(now)list.unshift({pic:ICN.back||'',t:'先空[ㄎㄨㄥˋ]著',sub:TownResidents.name(now)+'搬回小屋'});
      const i=await choose('誰要住進來？',list,{w:940,h:660});
      if(i<0)return;
      const who=now?ids[i-1]??null:ids[i];
      if(apply(next=>moveInto(next,k,who),'附近沒有空地可以放原本的小屋。'))toast(who?TownResidents.name(who)+'搬進來了！':TownResidents.name(now)+'搬回小屋了。');
    }
    // 一棟建築可以做的事。
    function card(k){
      const mine=k.startsWith('house-'), house=map.houses?.[k], name=mine||k==='eelhome'?houseName(k):Meadow.siteName(k);
      const w=win({t:name,w:640,h:mine?470:380,cls:'vl-card'});
      const add=(label,key,fn,color='w')=>tap(el(btn(label,color+' '+key),w.el),()=>{w.close();fn();});
      if(mine)el('<p>'+zh(house.who?TownResidents.name(house.who)+'住在這裡。':'現在空空的，請一位朋友來住吧！')+'</p>',w.el);
      if(mine)add(house.who?'換住戶':'請朋友來住','lodger',()=>lodger(k),'g');
      add('搬家','move',()=>select(k));
      if(mine||k==='eelhome'){
        add('換個樣子','restyle',()=>styler(k,pick=>apply(next=>{(next.houses||={})[k]={...next.houses[k],...pick};}),house));
        add('取名字','rename',()=>Places.edit(k,()=>{if(meadow){explore(false);explore(true);}labels();},defaultName(k)));
      }
      if(mine)add('收起房子','collect',async()=>{
        if(await talk(null,'要把「'+name+'」收起來嗎？'+(house.who?TownResidents.name(house.who)+'會搬回自己的小屋。':''),['收起來','先不要'])===0)
          apply(next=>collect(next,k),'附近沒有空地可以放原本的小屋。');
      });
    }
    function houseMenu(){
      const w=win({t:'房子',w:900,h:640,cls:'vl-houses'});
      const group=(title,ids,fn)=>{
        if(!ids.length)return;
        el('<h3>'+zh(title)+'</h3>',w.el);
        const g=el('<div class="vl-tools"></div>',w.el);
        for(const k of ids){
          const who=map.houses?.[k]?.who;
          const b=el(btn(k.startsWith('house-')?houseName(k):Meadow.siteName(k),'w'),g);
          b.dataset.site=k;if(who)b.setAttribute('aria-label',houseName(k)+'，'+TownResidents.name(who)+'住在這裡');
          tap(b,()=>{w.close();fn(k);});
        }
      };
      const row=el('<div class="row c">'+btn('蓋新房子','g new')+'<span>'+zh('蓋了 '+homes(map).length+' 棟，最多 '+MOST+' 棟')+'</span></div>',w.el);
      tap($('.new',row),()=>{w.close();newHouse();});
      group('我的房子',['eelhome',...homes(map)].filter(k=>map.put[k]),card);
      group('搬別的建築',[...keys,...Object.keys(map.put).filter(k=>k!=='eelhome'&&!k.startsWith('house-'))],select);
    }
    function controls(){
      dock.innerHTML='';
      if(!tool){
        action(['春天','夏天','秋天','冬天'][season()]+' · 第 '+T.day+' 天　過一天','dayt',nextDay);
        action(T.signs?.home?'設計招牌':'幫小鎮取名字','signs',()=>T.signs?.home?directory(labels,select):Places.edit('home',labels),'g');
        return;
      }
      if(placing()){
        action('轉向','flip',()=>{facing=keys.includes(tool)?facing^1:(facing+1)%4;paint();});
        action(fresh?'蓋在這裡':'搬到這裡','confirm',()=>{
          if(!pending||reason(...pending))return;
          const [x,y]=pending, house=fresh, k=tool;
          if(!apply(next=>house?build(next,k,x,y,facing,house):change(next,x,y,k,facing)))return;
          select('pan');
          if(house){toast('蓋好了！');card(k);}
        },'g').disabled=!pending||!!reason(...pending);
        action('先不要','cancel',()=>select('pan'));
        return;
      }
      action('房子','tools-house',houseMenu,'g');
      for(const [key,[title,groups]] of Object.entries(menus)){
        const mine=groups.some(([,list])=>list.includes(tool));
        const b=action((mine?tools[tool]:title)+' ▾','tools-'+key,()=>{
          const w=win({t:title,w:900,h:key==='land'?330:600});
          const g=el('<div class="vl-tools"></div>',w.el);
          for(const [name,list] of groups){
            if(groups.length>1)el('<h3>'+zh(name)+'</h3>',g);
            for(const k of list)tap(el(btn(tools[k],'w pick-'+k),g),()=>{w.close();select(k);});
          }
        },mine?'y':'w');
        b.setAttribute('aria-pressed',mine);
      }
      action('復原','undo',()=>restore(undo,redo));action('重做','redo',()=>restore(redo,undo));
      if(tool!=='pan')action('移動畫面','pan',()=>select('pan'));
      action('完成','finish',()=>select(''));
    }
    for(const k of keys){
      const b=sites[k]=el('<button class="hm-b vl-site" data-p="'+k+'"></button>',$v('.vl-sites'));
      tap(b,()=>{if(!tool){SND.ok();Places.visit(k);}});
    }
    const zoom=q=>{z=clamp(q,FIT,3);if(z===FIT){cx=512;cy=382;}paint();};
    tap($v('.more'),()=>meadow?meadow.zoom(.8):zoom(z+.5));tap($v('.less'),()=>meadow?meadow.zoom(1.25):zoom(z-.5));tap($v('.fit'),()=>meadow?meadow.zoom(0):zoom(FIT));
    tap($v('.vl-name'),()=>Places.edit('home',labels));
    tap($v('.vl-find'),()=>directory(labels,select));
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
    const hour=()=>meadow?.hour()??new Date().getHours();
    const wet=()=>meadow?.wet()??Meadow.lifeAt(new Date(),null,null).wet;
    const findPublic=target=>{
      if(meadow)return meadow.find(target);
      if(typeof target!=='string')return TownPublic.meet(target);
      if(TownFacilities.name(target))return TownFacilities.enter(target);
      TownPublic.open(target,{find:findPublic,hour,wet,decorate:select});
    };
    // 沒有 3D 畫面時沒有門口可以站，直接進去。
    const enter=k=>keys.includes(k)?Places.visit(k):k==='craft'?go('workshop',{from:'home'}):k==='eelhome'?openEelHome():
      k==='gearworks'?Gearworks.visit(k):k==='homes'?directory(labels,select):k.startsWith('house-')?card(k):findPublic(k);
    tap($v('.vl-menu'),()=>drawer(sc,$v('.vl-menu'),k=>meadow?meadow.arrive(k):enter(k)));
    tap($v('.vl-build'),()=>select(tool?'':'pan'));
    function stroke(x,y){
      const p=find(x,y);if(!p)return;
      if(tool==='label')return;
      if(placing()||shapes[tool]){pending=p;paint();return;}
      const n=last?Math.max(1,Math.abs(last[0]-p[0]),Math.abs(last[1]-p[1])):1;
      for(let i=1;i<=n;i++){
        const [a,b]=last?p.map((v,j)=>Math.round(last[j]+(v-last[j])*i/n)):p;
        const id=idx(a,b);if(history.seen.has(id))continue;
        history.seen.add(id);history.no||=why(map,a,b,tool);if(change(map,a,b,tool))history.changed=true;
      }
      last=p;paint();
    }
    drag(canvas,{
      down(x,y){last=null;history={old:clone(map),seen:new Set()};if(tool&&tool!=='pan')stroke(x,y);},
      move(x,y,dx,dy){if(!tool||tool==='pan'){cx=clamp(cx+dx,512-20*N*z,512+20*N*z);cy=clamp(cy+dy,382-12.5*N*z,382+12.5*N*z);paint();}else stroke(x,y);},
      up(x,y,mv,e){
        if(e.type==='pointercancel'){map=T.village=history.old;pending=null;controls();paint();}
        else if(tool==='label'&&mv<10&&find(x,y))editMarker(find(x,y));
        else if(tool==='pan'&&mv<10){      // 看地圖時點一棟房子
          const p=find(x,y), hit=p&&built(map).find(([,a,b])=>Math.abs(a-p[0])<=1&&Math.abs(b-p[1])<=1);
          if(hit)card(hit[0]);
        }
        else if(shapes[tool]){
          const p=pending;pending=null;
          const no=p&&why(map,...p,tool);
          if(p&&change(map,...p,tool)){SND.ok();commit(history.old);}
          else{SND.soft();paint();toast(no||'拖到地圖上再放開。');}
        }
        else if(history.changed)commit(history.old);
        else if(tool&&tool!=='pan'&&!pending)toast(history.no||'這裡已經是這個樣子了。');
        history=null;
      }
    });
    explore(true);labels();
  }
  PAGE.home={day:Estate.day,t:'小鎮試玩',init(){init();TownPublic.init();TownResidents.init();},open,rules:{keys,shapes,RISE,MOST,types,roofs,style,houseName,homeOf,initial,initial24,allowed,why,change,build,moveInto,collect,attempt,lost,nextId,pin,season,walk}};
})();
