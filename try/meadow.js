'use strict';
// 小鎮散步。與編輯地圖共用格子，橫向是 b，縱向是 a，每格兩個世界單位。
const Meadow = (() => {
  const G = THREE, N = TOWN_N, size = N*2, EDGE = size-2, HALF = size*2, V = G.Vector3;
  const world = ([a,b]) => [2*b,2*a];
  const index = (x,z) => clamp(Math.round(z/2),0,N-1)+N*clamp(Math.round(x/2),0,N-1);
  const cell = (m,x,z) => m.cells[index(x,z)];
  const dist = (x,z,u,v) => Math.hypot(x-u,z-v);
  const walkable = (m,x,z) => x>=0 && z>=0 && x<=EDGE+.97 && z<=EDGE+.97 &&
    (cell(m,x,z)[0]>=0 || cell(m,x,z)[1]==='bridge');
  const mix=(a,b,f)=>a+(b-a)*f;
  const districts=[
    ['center','鎮中心',[54,42]], ['forest','森林步道',[10,28]], ['shops','商店街',[52,10]],
    ['coast','漁港',[53,64]], ['park','公園',[30,10]], ['homes','住宅區',[12,54]]
  ];
  // 每一區一個公車站牌。鎮中心用原本的公車站。
  const isStop=k=>k==='bus'||k.startsWith('bus-');
  const periods=[
    [5,'清晨',0xffdec0,0xffe3bb,1.55,1.05],
    [8,'早上',0xfff8ea,0xffecc6,1.94,1.46],
    [12,'下午',0xfff8ea,0xffecc6,2.14,1.46],
    [16,'黃昏',0xffcfaa,0xffb476,1.6,1.04],
    [19,'夜晚',0x9fb9eb,0xbddcff,.83,.44]
  ];
  const timeSlot=h=>h<periods[0][0]?periods.length-1:periods.findLastIndex(p=>h>=p[0]);
  const calendarDay=d=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
  function lifeAt(date,hour,rain){
    const h=hour??date.getHours();
    const slot=timeSlot(h),day=calendarDay(date);
    const wet=rain??(day*37%13<4);
    const residents=[...TownResidents.at(h,date,wet)].map(([id,place])=>[id,place.site]);
    return {slot,wet,day,residents};
  }
  // 小鎮裡一個地方的名字。門牌、地點抽屜都用這個；還沒發現的老工廠是 null。
  const siteName=k=>k==='homes'?'住宅區':k==='eelhome'||k.startsWith('house-')?PAGE.home.rules.houseName(k):k==='craft'||k==='workshop'?'手作棚':k==='gearworks'?Gearworks.label():
    k.startsWith('bus-')?districts.find(d=>'bus-'+d[0]===k)[1]+'站':
    k.startsWith('resident-')?TownResidents.title(k):PAGE.home.rules.keys.includes(k)?Places.name(k):TownFacilities.name(k)??TownPublic.name(k);
  function destinations(m,nav){
    const {sites,ok}=nav;
    const entries=sites.map(s=>[
      s.k, s.resident||s.house||s.k==='eelhome'||isStop(s.k)?siteName(s.k):Places.defs[s.k]?.[0]??TownFacilities.name(s.k)??TownPublic.name(s.k)??'手作棚',
      s.entry??[s.x+Math.sin(s.yaw)*3,s.z+Math.cos(s.yaw)*3]
    ]);
    const reach=flood(spawn(m,ok),nav.pass);
    return [...districts,...entries].flatMap(([key,name,[x,z]])=>{
      let best=null, len=1.6;
      for(let u=Math.ceil(x*2-4)/2;u<=x+2;u+=.5)for(let v=Math.ceil(z*2-4)/2;v<=z+2;v+=.5){
        const d=dist(x,z,u,v);
        if(d<=len&&reach(u,v)){best=[u,v];len=d;}
      }
      return best?[{key,name,point:best}]:[];
    });
  }
  function spawn(m,ok){
    const center=districts[0][2];
    if(ok(...center))return center;
    return m.cells.map((_,i)=>world([i%N,Math.floor(i/N)]))
      .filter(p=>ok(...p)).sort((a,b)=>dist(...center,...a)-dist(...center,...b))[0]??center;
  }
  function height(m,x,z) {
    const u=Math.floor(x/2)*2, v=Math.floor(z/2)*2;
    function h(i,j) {
      const [l,k]=cell(m,i,j);
      return k==='bridge' ? -.04 : l<0 ? -1 : l*.76;
    }
    const a=h(u,v),b=h(u+2,v),c=h(u,v+2),d=h(u+2,v+2);
    if(a===b&&a===c&&a===d)return a;
    const f=t=>t*t*(3-2*t), tx=f((x-u)*.5),tz=f((z-v)*.5);
    return mix(mix(a,b,tx),mix(c,d,tx),tz);
  }
  // 旁邊的陸地高低不同，這一格就是斜坡。
  const sloped=(m,x,z)=>[-2,0,2].some(i=>[-2,0,2].some(j=>{const h=cell(m,x+i,z+j)[0];return h>=0&&h!==cell(m,x,z)[0];}));
  function surface(m,x,z){
    const [level,kind]=cell(m,x,z);
    // 棧道和石板是平的。岸邊的地形插值可能低到水下，但板面仍有支撐。
    if(kind==='bridge')return .11;
    if(level>=0&&(kind==='wood'||kind==='stone'))return sloped(m,x,z)?Math.max(height(m,x,z),0)+.041:level*.76+.041;
    return height(m,x,z);
  }
  // 記住半格上算過的結果，同一張地圖連續找很多條路時用。ok 的條件變了要重新包一次。
  function onGrid(ok){
    const seen=new Int8Array(HALF*HALF);
    const at=i=>(seen[i]||=ok(i%HALF/2,Math.floor(i/HALF)/2)?1:2)===1;
    const pass=(x,z)=>x<0||z<0||x>size-.5||z>size-.5||x*2%1||z*2%1?ok(x,z):at(x*2+z*2*HALF);
    pass.at=at;
    pass.block=(x,z)=>{seen[x*2+z*2*HALF]=2;};
    return pass;
  }
  // 從 start 走得到的所有半格。一次算完，不用替每個目的地各找一次路。
  function flood(start,pass){
    const all=HALF*HALF, seen=new Uint8Array(all), queue=new Int32Array(all);
    let n=1;
    queue[0]=Math.round(start[0]*2)+Math.round(start[1]*2)*HALF;seen[queue[0]]=1;
    // 最右邊半格一定在地圖外，走不到，所以左右不會跨到別列。
    for(let q=0;q<n;q++)for(const step of [1,-1,HALF,-HALF]){
      const i=queue[q]+step;
      if(i>=0&&i<all&&!seen[i]&&pass.at(i)){seen[i]=1;queue[n++]=i;}
    }
    return (x,z)=>x>=0&&z>=0&&x<size&&z<size&&seen[x*2+z*2*HALF]===1;
  }
  // 半格尋路，禁止從水邊斜穿。目的地被整地封住時選最近可到的位置。
  function route(start,end,ok) {
    const stride=HALF, key=(x,z)=>Math.round(x*2)+Math.round(z*2)*stride;
    const from=key(...start), prev=new Int32Array(stride*stride).fill(-1), queue=[from];
    let best=from, len=Infinity;
    prev[from]=from;
    for(const i of queue) {
      const x=(i%stride)/2,z=Math.floor(i/stride)/2, d=dist(x,z,...end);
      if(d<len){best=i;len=d;if(d<.29)break;}
      for(const [dx,dz] of [[.5,0],[-.5,0],[0,.5],[0,-.5],[.5,.5],[-.5,.5],[.5,-.5],[-.5,-.5]]) {
        const j=key(x+dx,z+dz);
        if(prev[j]!==-1||!ok(x+dx,z+dz)||(dx&&dz&&(!ok(x+dx,z)||!ok(x,z+dz))))continue;
        prev[j]=i;queue.push(j);
      }
    }
    const path=[];
    for(let i=best;i!==from;i=prev[i])path.push([(i%stride)/2,Math.floor(i/stride)/2]);
    return {path:path.reverse(),len};
  }
  // 讀取 Blender 匯出的靜態單網格 GLB。不透過 fetch，file:// 也可玩。
  function readModels(data){
    let bytes=data;
    if(typeof data==='string'){
      const raw=atob(data);
      bytes=new Uint8Array(raw.length);
      for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
    }
    const n=new DataView(bytes.buffer).getUint32(12,true);
    const doc=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+n)));
    const attr=i=>{
      const a=doc.accessors[i],v=doc.bufferViews[a.bufferView];
      const Type={5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType];
      const width={VEC3:3,VEC4:4,SCALAR:1}[a.type];
      return new G.BufferAttribute(new Type(bytes.buffer,28+n+v.byteOffset+(a.byteOffset||0),a.count*width),width,!!a.normalized);
    };
    const meshes={};
    for(const mesh of doc.meshes){
      const p=mesh.primitives[0],a=p.attributes;
      meshes[mesh.name]=new G.BufferGeometry().setIndex(attr(p.indices)).setAttribute('position',attr(a.POSITION))
        .setAttribute('normal',attr(a.NORMAL)).setAttribute('color',attr(a.COLOR_0));
    }
    return meshes;
  }
  let models;
  function loadModels(){
    if(!models)models={...readModels(meadowBytes || MEADOW_GLB),...readModels(WORKSHOP_GLB),...readModels(PUBLIC_GLB),...readModels(GEARWORKS_GLB),...readModels(HOUSES_GLB)};
    return models;
  }
  // 孩子蓋的房子：屋頂的頂點 alpha 是 0，乘上選的顏色。形狀和原本的模型共用，只多一份頂點顏色。
  function dyed(name,color){
    const all=loadModels(), key=name+'/'+color;
    if(!all[key]){
      const {index,attributes:{position,normal,color:old}}=all[name], c=old.clone(), tone=new G.Color(color);
      for(let i=0;i<c.count;i++)if(!c.getW(i))c.setXYZW(i,c.getX(i)*tone.r,c.getY(i)*tone.g,c.getZ(i)*tone.b,1);
      all[key]=new G.BufferGeometry().setIndex(index).setAttribute('position',position).setAttribute('normal',normal).setAttribute('color',c);
    }
    return key;
  }
  function random(seed){
    return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  }
  function fabric(width,draw){
    const c=document.createElement('canvas'); c.width=c.height=width;
    draw(c.getContext('2d'),width);
    const t=new G.CanvasTexture(c); t.colorSpace=G.SRGBColorSpace;
    return t;
  }
  // 亂數種子固定，同一張地圖每次畫出來都一樣。留著上一張，從店裡回小鎮時不用重畫。
  const drawn={};
  function reuse(name,key,make){
    if(drawn[name]?.key!==key)drawn[name]={key,image:make().image};
    const t=new G.CanvasTexture(drawn[name].image); t.colorSpace=G.SRGBColorSpace;
    return t;
  }
  // 地面切成 BLOCKS×BLOCKS 塊，一塊畫一張圖。記號都用整張地圖的座標和同一串亂數，接縫才對得起來。
  const BLOCKS=N/12, BLOCK=size/BLOCKS, grass=['#b8df8c','#a4d881','#eaca83','#e4edda'];
  const middle=i=>[(i%BLOCKS+.5)*BLOCK-1,(Math.floor(i/BLOCKS)+.5)*BLOCK-1];
  function paper(m,sites,season,block,key){
    return reuse('paper'+block,key,()=>fabric(768,(c,w)=>{
      const r=random(41), scale=w/BLOCK, [mx,mz]=middle(block);
      const near=(x,z,by)=>Math.abs(x-mx)<BLOCK/2+by&&Math.abs(z-mz)<BLOCK/2+by;
      c.scale(scale,scale); c.translate(BLOCK/2-mx,BLOCK/2-mz);
      const oval=(x,z,a,b,color,turn=0)=>{
        if(!near(x,z,Math.max(a,b)))return;
        c.fillStyle=color;c.beginPath();c.ellipse(x,z,a,b,turn,0,2*Math.PI);c.fill();
      };
      c.fillStyle=grass[season];
      c.fillRect(-1,-1,size,size);
      for(let a=0;a<N;a++)for(let b=0;b<N;b++){
        const elevation=m.cells[a+b*N][0];
        if(elevation>0)oval(b*2,a*2,1.7,1.6,elevation>3?'#f6f3e9f0':elevation>2?'#a99c84e0':elevation>1?'#3f733f5c':'#4a864a38');
      }
      for(let i=0;i<N*N*4;i++)oval(r()*size,r()*size,.3+r()*2,.6+r(),r()<.5?'#fff28819':'#4e963913',r()*6);
      const shore=(x,z)=>height(m,x,z)<-.09;
      const from=v=>Math.ceil((v-BLOCK/2-.5)/.18), to=v=>(v+BLOCK/2+.5)/.18;
      for(let i=from(mx);i<to(mx);i++)for(let j=from(mz);j<to(mz);j++){
        const x=i*.18,z=j*.18;
        if(shore(x,z))oval(x,z,.4+.08*Math.sin(i*57+j*91),.34,'#f6d999');
      }
      // 坡面的明暗：太陽在左邊，朝左的坡亮、朝右的坡暗，遠遠就看得出是山
      const step=.36, start=v=>Math.ceil((v-BLOCK/2-1)/step), end=v=>(v+BLOCK/2+1)/step;
      for(let i=start(mx);i<end(mx);i++)for(let j=start(mz);j<end(mz);j++){
        const x=i*step,z=j*step,low=height(m,x-.55,z-.2),high=height(m,x+.55,z+.2),lean=high-low;
        if(Math.min(low,high)<0||Math.abs(lean)<.09)continue;
        oval(x,z,.42,.42,lean>0?`rgba(255,250,190,${Math.min(.2,lean*.16)})`:`rgba(38,66,48,${Math.min(.15,-lean*.15)})`);
      }
      const path=['road','stone','wood','bridge'];
      c.lineCap='round';c.lineJoin='round';
      const join=(x,z,u,v,color,d)=>{
        c.strokeStyle=color;c.lineWidth=d;c.beginPath();c.moveTo(x,z);c.lineTo(u,v);c.stroke();
      };
      for(let i=0;i<N*N;i++){
        const [x,z]=world([i%N,Math.floor(i/N)]),k=m.cells[i][1];
        if(!path.includes(k)||!near(x,z,4))continue;
        const col=k==='stone'?'#d5c8af':k==='wood'?'#c99966':'#f0cc8c';
        oval(x,z,1.15,1.15,col);
        for(const [dx,dz] of [[2,0],[0,2]])if(path.includes(cell(m,x+dx,z+dz)[1]))join(x,z,x+dx,z+dz,col,2.27);
      }
      for(const {x,z,yaw,small,public:publicSite} of sites){
        if(!near(x,z,14))continue;
        const scale=publicSite?.42:small?.55:1;
        const a=x+Math.sin(yaw)*2.35*scale,b=z+Math.cos(yaw)*2.35*scale;
        let far=publicSite?4.5:9,pt;
        for(let i=0;i<N*N;i++)if(path.includes(m.cells[i][1])){
          const p=world([i%N,Math.floor(i/N)]),d=dist(a,b,...p);
          if(d<far){far=d;pt=p;}
        }
        if(pt)join(a,b,...pt,'#f0cc8c',1.63*scale);
        oval(a,b,1.45*scale,.93*scale,'#f4d396',-yaw);
        oval(x+.25*scale,z+.29*scale,3.22*scale,2.64*scale,'#60532b40',-yaw);
      }
      for(let i=0;i<N*N*33;i++){
        const x=r()*size-1,z=r()*size-1,a=r(),b=r(),turn=r();
        if(!near(x,z,.2))continue;
        if(path.includes(cell(m,x,z)[1]))oval(x,z,.045+a*.076,.046,b<.5?'#fbeac388':'#b580482b',turn*3);
        else if(!shore(x,z)){
          const col=a<.48?'#47732740':'#ffffa65e';
          oval(x,z,.022,.085,col,-.59);
          oval(x+.06,z,.02,.054,col,.51);
        }
      }
      const pixels=c.getImageData(0,0,w,w),p=pixels.data;
      for(let i=0;i<p.length;i+=4){const delta=(r()-.5)*13;p[i]+=delta;p[i+1]+=delta;p[i+2]+=delta;}
      c.putImageData(pixels,0,0);
    }));
  }
  function watercolour(m){
    return reuse('water',JSON.stringify(m.cells),()=>fabric(384,(c,w)=>{
      const pixels=c.createImageData(w,w),rgba=pixels.data,r=random(83);
      for(let j=0;j<w;j++)for(let i=0;i<w;i++){
        const x=i*size/w-1,z=j*size/w-1;
        const shore=clamp((height(m,x,z)+1)*1.55,0,1);
        const sea=cell(m,x,z)[1]==='sea';
        const grain=(r()-.5)*4+1.6*Math.sin(z*5+x*2);
        const index=(j*w+i)*4;
        rgba[index]=mix(sea?103:107,172,shore)+grain;
        rgba[index+1]=mix(sea?199:206,229,shore)+grain;
        rgba[index+2]=mix(sea?213:206,207,shore)+grain;
        rgba[index+3]=255;
      }
      c.putImageData(pixels,0,0);
    }));
  }
  const facilities=['shop','port','bank','factory','bay'];
  const traits=k=>k.startsWith('resident-')?{home:true,resident:k.slice(9),service:false}:isStop(k)||TownPublic.sites[k]?{public:true}:{home:false,resident:null,service:true};
  // 居民小屋、小餐館那種小棟的。孩子自己蓋的房子比較大，不算。
  const tiny=b=>!b.house&&!!(b.resident||b.service);
  // put 裡的一棟。id 是存檔的代號；孩子蓋的房子有人住時，地點代號 k 換成那位居民的家。
  // 門不在正中間（右邊是院子），門口跟著往旁邊移。
  const HOUSE=.55, DOOR=-1.45*HOUSE;
  function siteAt(k,[a,b,turn],house){
    const [x,z]=world([a,b]), yaw=turn===3?-Math.PI/2:turn*Math.PI/2;
    if(k==='craft')return {k,id:k,x,z,yaw};
    const own=k.startsWith('house-'), small=own||facilities.includes(k), step=small||k==='eelhome'?2.4:1.5;
    const side=house?DOOR:0;
    const at={k:house?.who?'resident-'+house.who:k,id:k,x,z,yaw,entry:[x+Math.sin(yaw)*step+Math.cos(yaw)*side,z+Math.cos(yaw)*step-Math.sin(yaw)*side]};
    if(own)return {...at,small,home:true,house,resident:house.who||null};
    return step===2.4?{...at,small,home:!small,...house&&{house}}:{...at,...traits(k)};
  }
  function locations(m) {
    const sites=PAGE.home.rules.keys.map(k=>{
      const [x,z]=world(m.sites[k]);
      return {k,x,z,yaw:m.sites[k][2]?Math.PI/2:0};
    });
    const put=m.put||{};
    for(const k in put)sites.push(siteAt(k,put[k],m.houses?.[k]));
    const [x,z]=world(m.sites.farm);
    // 手作棚靠近農場往小鎮中央的一側，為田地和動物留出空間。
    const candidates=[];
    if(!put.craft)for(let a=1;a<N-1;a++)for(let b=1;b<N-1;b++){
      const u=b*2,v=a*2,d=dist(u,v,x,z);
      if(d<7||d>=13||!PAGE.home.rules.allowed(m,a,b,'craft'))continue;
      const angles=[0,Math.PI/2,Math.PI,-Math.PI/2].map(yaw=>{
        const door=[u+Math.sin(yaw)*3,v+Math.cos(yaw)*3];
        return {yaw,door};
      }).filter(({door})=>walkable(m,...door)&&height(m,...door)>-.32);
      angles.sort((p,q)=>dist(...p.door,x,z)-dist(...q.door,x,z));
      if(angles.length)candidates.push({k:'craft',x:u,z:v,yaw:angles[0].yaw});
    }
    const towardTown=[mix(x,47,.55),mix(z,47,.55)];
    candidates.sort((p,q)=>dist(p.x,p.z,...towardTown)-dist(q.x,q.z,...towardTown));
    if(candidates.length)sites.push(candidates[0]);
    // 孩子還沒整過地時，位置由地圖算出來；第一次整地就記進 put（docs/adr/0007）。
    // Respect existing features, level changes and buildings when choosing a site.
    if(typeof TownFacilities!=='undefined'){
      const desired=[['shop',7,26],['port',31,28],['bank',7,22],['factory',29,20],['bay',29,27],['eelhome',24,9]];
      for(const [k,da,db] of desired){
        if(put[k])continue;
        const choices=[];
        for(let a=2;a<N-2;a++)for(let b=2;b<N-2;b++){
          const [u,v]=world([a,b]),h=m.cells[a+b*N][0];
          if(h<0||cell(m,u,v)[1]||sites.some(s=>dist(u,v,s.x,s.z)<(s.small?4.6:5.4)))continue;
          let good=true;
          for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){
            const [level,kind]=m.cells[i+j*N];
            if(level!==h||kind)good=false;
          }
          const compact=[-.8,.8].every(dx=>[-.8,.8].every(dz=>Math.abs(height(m,u+dx,v+dz)-h*.76)<.18));
          if(!good&&!compact)continue;
          const yaw=[0,Math.PI/2,Math.PI,-Math.PI/2].find(angle=>{
            const x=u+Math.sin(angle)*2.4,z=v+Math.cos(angle)*2.4;
            return walkable(m,x,z)&&height(m,x,z)>-.32&&sites.every(s=>dist(x,z,s.x,s.z)>(s.small?2.1:3.6));
          });
          if(yaw!==undefined)choices.push([u,v,(a-da)**2+(b-db)**2+(good?0:25),yaw]);
        }
        choices.sort((p,q)=>p[2]-q[2]);
        if(choices.length){
          const [x,z,,yaw]=choices[0];
          sites.push({k,x,z,yaw,small:k!=='eelhome',home:k==='eelhome',entry:[x+Math.sin(yaw)*2.4,z+Math.cos(yaw)*2.4]});
        }
      }
    }
    const soil=(x,z)=>walkable(m,x,z)&&height(m,x,z)>-.32;
    const open=(x,z)=>soil(x,z)&&sites.every(b=>{
      const gap=b.public||tiny(b) ? .92 : b.house ? 1.95 : b.small||b.home ? 1.45 : 2.51;
      return Math.abs(x-b.x)>gap||Math.abs(z-b.z)>gap;
    });
    const cells=m.cells.flatMap(([h,k],i)=>h>=0&&!k?[world([i%N,Math.floor(i/N)])]:[]).filter(p=>soil(...p));
    const origin=[districts[0][2],...cells].find(p=>open(...p));
    if(!origin)return sites;
    const pass=onGrid(open);
    let reach=flood(origin,pass);
    // 新房子只擋住自己那幾格。
    const settle=site=>{
      sites.push(site);
      for(let i=-.5;i<=.5;i+=.5)for(let j=-.5;j<=.5;j+=.5)pass.block(site.x+i,site.z+j);
      reach=flood(origin,pass);
    };
    // 離希望位置最近、放得下、門口走得到的一格。
    const nearest=(wantX,wantZ,fits)=>{
      let spot=null,len=Infinity;
      for(const [x,z] of cells){
        const d=dist(x,z,wantX,wantZ);
        if(d>=len||!fits(x,z))continue;
        const entry=[[x,z+1.5],[x+1.5,z],[x,z-1.5],[x-1.5,z]].find(p=>reach(...p));
        if(entry){len=d;spot={x,z,yaw:Math.atan2(entry[0]-x,entry[1]-z),entry};}
      }
      return spot;
    };
    for(const [k,[,wantX,wantZ]] of Object.entries(TownPublic.sites)){
      if(put[k])continue;
      const spot=nearest(wantX,wantZ,(x,z)=>x>1&&z>1&&x<EDGE-1&&z<EDGE-1&&dist(x,z,...origin)>1.6&&sites.every(b=>
        (Math.abs(x-b.x)>(b.public?2.1:3.4)||Math.abs(z-b.z)>(b.public?2.1:3.4))&&
        (!b.entry||dist(x,z,...b.entry)>1.65)));
      if(spot)settle({k,...spot,public:true});
    }
    const additions=[
      ...districts.slice(1).map(([key,,[x,z]])=>['bus-'+key,x+2,z+2]),
      ['cafe',40,14],['museum',36,16],
      ...TownResidents.ids.map((id,i)=>[TownResidents.homeKey(id),10+4*(i%4),46+5*Math.floor(i/4)])
        .filter(([k])=>!sites.some(b=>b.house&&b.k===k))      // 搬進孩子蓋的房子了
    ];
    for(const [k,wantX,wantZ] of additions){
      if(put[k])continue;
      const spot=nearest(wantX,wantZ,(x,z)=>x>=2&&z>=2&&x<=EDGE-2&&z<=EDGE-2&&dist(x,z,...origin)>2&&
        sites.every(b=>dist(x,z,b.x,b.z)>(tiny(b)?2.1:b.public?2.65:4.1)&&
          (!b.entry||dist(x,z,...b.entry)>1.22)));
      if(spot)settle({k,...spot,...traits(k)});
    }
    return sites;
  }
  // 牧場、農場、診所以外每一棟的 [a,b,朝向]，給整地時固定位置用。
  const places=m=>Object.fromEntries(locations(m).filter(s=>!m.sites[s.k]).map(s=>[s.id??s.k,[s.z/2,s.x/2,Math.round(s.yaw/(Math.PI/2))&3]]));
  // 一棟房子用哪個模型、多大、染什麼顏色。
  function look({k,small,home,resident,service,house}){
    if(house){
      const {model,color}=PAGE.home.rules.style(house);
      return {model:dyed(model,color),scale:HOUSE,color:0xffffff};
    }
    return {
      model:k==='craft'?'workshop':k==='eelhome'||resident||service?'shop':isStop(k)?'bus':k,
      scale:resident||service?.33:small||home?.55:1,
      color:k==='eelhome'?0xf5d5bd:resident?TownResidents.tone(resident):k==='cafe'?0xffd2b3:service?0xb1d3c9:0xffffff
    };
  }
  // 從編輯地圖的角度替每一棟拍一張小圖。沒有 3D 時 pic 是 null，只剩名字。
  const picture=(k,turn,house)=>pictures(null,[siteAt(k,[0,0,turn],house)])[0];
  const shots=new Map(), FRAME=9;
  function pictures(m,sites=locations(m).filter(s=>!m.sites[s.k])){
    const mesh=renderer&&!renderer.getContext().isContextLost()&&loadModels();
    const scene=new G.Scene(), cam=new G.OrthographicCamera(-FRAME/2,FRAME/2,FRAME*.72,-FRAME*.28,.1,60), side=320;      // 畫兩倍大再縮小，邊緣才平滑
    const sun=new G.DirectionalLight(0xffecc6,1.9);
    sun.position.set(-4,12,12);scene.add(sun,new G.HemisphereLight(0xfff8ea,0xe6d2c5,2));
    const tilt=Math.asin(13/22);
    cam.position.set(Math.cos(tilt)*Math.SQRT1_2,Math.sin(tilt),Math.cos(tilt)*Math.SQRT1_2).multiplyScalar(30);cam.lookAt(0,0,0);
    const material=new G.MeshLambertMaterial({vertexColors:true}), pixels=new Uint8Array(side*side*4);
    const target=mesh&&new G.WebGLRenderTarget(side,side), alpha=mesh&&renderer.getClearAlpha();
    if(mesh){target.texture.colorSpace=G.SRGBColorSpace;renderer.setRenderTarget(target);renderer.setClearAlpha(0);}
    const list=sites.map(s=>{
      const {model,scale,color}=look(s), key=[model,color,s.yaw].join();
      if(mesh&&!shots.has(key)){
        const a=new G.Mesh(mesh[model],material), canvas=document.createElement('canvas'), ctx=canvas.getContext('2d');
        material.color.set(color);a.rotation.y=s.yaw;scene.add(a);
        renderer.render(scene,cam);scene.remove(a);
        renderer.readRenderTargetPixels(target,0,0,side,side,pixels);
        canvas.width=canvas.height=side;
        const frame=ctx.createImageData(side,side);
        for(let y=0;y<side;y++)frame.data.set(pixels.subarray(y*side*4,(y+1)*side*4),(side-1-y)*side*4);
        ctx.putImageData(frame,0,0);shots.set(key,canvas);
      }
      let pic=null;
      if(shots.has(key)){pic=document.createElement('canvas');pic.width=pic.height=side/2;pic.getContext('2d').drawImage(shots.get(key),0,0,side/2,side/2);}
      return {k:s.id??s.k,pic,span:FRAME*scale};
    });
    if(mesh){renderer.setRenderTarget(null);renderer.setClearAlpha(alpha);target.dispose();}
    material.dispose();
    return list;
  }
  function navigation(m) {
    const sites=locations(m);
    const clear=(x,z)=>sites.every(b=>{
      if(tiny(b))return Math.abs(x-b.x)>1.1||Math.abs(z-b.z)>1.1;
      return Math.abs(x-b.x)>(b.public?1.3:3.2)||Math.abs(z-b.z)>(b.public?1.3:2.9);
    });
    const [fx,fz]=world(m.sites.farm), mill=[fx+4,fz-4];
    const hasMill=walkable(m,...mill)&&clear(...mill)&&!cell(m,...mill)[1]&&height(m,...mill)>=0;
    const trees=m.cells.map(([,k],i)=>{
      const p=world([i%N,Math.floor(i/N)]);
      return k==='tree'&&clear(...p)?p:null;
    });
    const clearTree=(x,z)=>{
      const tree=trees[index(x,z)];
      return !tree||dist(x,z,...tree)>.39;
    };
    const ok=(x,z)=>walkable(m,x,z)&&surface(m,x,z)>-.32
      &&sites.every(b=>{
        const gap=b.public||tiny(b)?.91:b.house?1.95:b.small||b.home?1.45:2.51;
        return Math.abs(x-b.x)>gap||Math.abs(z-b.z)>gap;
      })
      &&clearTree(x,z)&&(!hasMill||dist(x,z,...mill)>1);
    return {sites,clear,ok,pass:onGrid(ok),hasMill,mill};
  }
  function fieldSlots(m, fx, fz, clear) {
    const flat = (x,z) => walkable(m,x,z) && clear(x,z) && !cell(m,x,z)[1] &&
      [-.72,.72].every(u => [-.72,.72].every(v =>
        walkable(m,x+u,z+v) && Math.abs(height(m,x+u,z+v)-height(m,x,z))<.12));
    const grids = [];
    for(let x=2;x<=EDGE-2;x+=.5)for(let z=2;z<=EDGE-2;z+=.5){
      const score=dist(x,z,fx-5.2,fz);
      if(score<13)grids.push({x,z,score});
    }
    grids.sort((a,b)=>a.score-b.score);
    const row=({x,z})=>Array.from({length:9},(_,i)=>[x+(i%3-1)*1.65,z+(Math.floor(i/3)-1)*1.65]);
    for(const point of grids){
      const slots=row(point);
      if(slots.every(p=>flat(...p)))return slots;
    }
    // 編輯地形後，附近沒有完整的平地時仍盡量呈現原有九格。
    const slots=[];
    for(const {x,z} of grids){
      if(slots.length===9)break;
      if(flat(x,z)&&slots.every(([u,v])=>Math.abs(x-u)>=1.65||Math.abs(z-v)>=1.65))slots.push([x,z]);
    }
    return slots;
  }
  function build(m,season) {
    const scene=new G.Scene(), mesh=loadModels(), rand=random(211);
    const {sites,clear,ok,pass,hasMill,mill}=navigation(m);
    const targets=[], fade=[], moving=[], wavePoints=[], rotors=[];
    const fieldWork=Workshop.placement('field');
    const sheepWork=Workshop.placement('sheep');
    const displayWork=Workshop.placement('display');
    const base=new G.MeshLambertMaterial({vertexColors:true});
    const lamps=[];
    const shade=fabric(64,(c,w)=>{
      const grad=c.createRadialGradient(32,32,1,32,32,32);
      grad.addColorStop(0,'#40352390');grad.addColorStop(.52,'#55412359');grad.addColorStop(1,'#41362700');
      c.fillStyle=grad;c.fillRect(0,0,w,w);
    });
    const shadowMat=new G.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false});
    const square=new G.PlaneGeometry(1,1).rotateX(-Math.PI/2);
    const cube=new G.BoxGeometry(1,1,1),palette=new Map();
    function tile(col,x,y,z,w,h,d,angle=0){
      if(!palette.has(col))palette.set(col,new G.MeshLambertMaterial({color:col}));
      const a=new G.Mesh(cube,palette.get(col));a.scale.set(w,h,d);
      a.rotation.y=angle;a.position.set(x,y,z);scene.add(a);return a;
    }
    function shadow(x,z,w,d){
      const a=new G.Mesh(square,shadowMat);a.scale.set(w,1,d);
      a.position.set(x,height(m,x,z)+.032,z);scene.add(a);return a;
    }
    function streetLamp(x,z){
      lampPosts.push([x,z,.83]);
      const bulb=tile(0xffdf91,x,height(m,x,z)+1.27,z,.16,.21,.16);
      lamps.push(bulb);
    }
    function place(k,x,z,s=1,angle=0,canFade=false){
      const a=new G.Mesh(mesh[k],canFade?base.clone():base);
      a.name=k;
      a.position.set(x,height(m,x,z),z);
      a.rotation.y=angle;a.scale.setScalar(s); scene.add(a);
      if(canFade)fade.push(a);
      return a;
    }
    function coloredMesh(geometry,work){
      const material=base.clone();
      material.color.set(work.color);
      const object=new G.Mesh(geometry,material);
      object.userData.workName=work.name;
      return object;
    }
    function displayWorkAt(shed){
      const svg=displayWork.svg.replace(/^<svg\b([^>]*)>/,(_,attributes)=>
        '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"'+
        attributes.replace(/\s(?:width|height|xmlns)="[^"]*"/g,'')+
        '><rect width="100%" height="100%" fill="#fff7db"/>'
      );
      const uri='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
      const texture=new G.TextureLoader().load(uri);
      texture.colorSpace=G.SRGBColorSpace;
      const frame=new G.Mesh(new G.BoxGeometry(1.05,.9,.13),new G.MeshLambertMaterial({color:0xa47750}));
      frame.name='workshop_display';
      frame.userData.workName=displayWork.name;
      frame.position.set(-1.65,1.45,2.48);
      shed.add(frame);
      const post=new G.Mesh(new G.BoxGeometry(.14,1.1,.11),frame.material);
      post.position.y=-.9;
      frame.add(post);
      const card=new G.Mesh(new G.PlaneGeometry(.93,.77),new G.MeshBasicMaterial({map:texture}));
      card.position.z=.071;
      frame.add(card);
    }
    function windmillRotor(work){
      if(work.style===1||work.style===2){
        const rotor=new G.Group();
        const shape=new G.Shape();
        shape.moveTo(-.035,.055);
        if(work.style===1){
          shape.bezierCurveTo(-.26,.29,-.16,.66,.02,.66);
          shape.bezierCurveTo(.25,.64,.23,.25,.035,.055);
        }else{
          shape.lineTo(-.08,.61);shape.lineTo(.15,.61);shape.lineTo(.12,.09);
        }
        shape.closePath();
        const blade=new G.ExtrudeGeometry(shape,{depth:.045,bevelEnabled:false,curveSegments:10});
        for(let j=0;j<4;j++){
          const material=new G.MeshLambertMaterial({color:work.colors[1+j%2]||work.color});
          const leaf=new G.Mesh(blade,material);
          leaf.rotation.z=j*Math.PI/2;
          rotor.add(leaf);
        }
        const hub=new G.Mesh(new G.SphereGeometry(.1,12,8),new G.MeshLambertMaterial({color:0xf6d474}));
        hub.position.z=.06;
        rotor.add(hub);
        rotor.name='craft_windmill_rotor';
        rotor.userData.workName=work.name;
        return rotor;
      }
      const geometry=mesh.craft_windmill_rotor.clone();
      const {position,color}=geometry.attributes;
      const upright=new G.Color(work.colors[1]||work.color);
      const sideways=new G.Color(work.colors[2]||work.color);
      for(let i=0;i<color.count;i++){
        const shade=color.getX(i);
        if(Math.abs(shade-color.getY(i))>.002)continue; // 保留金色輪心。
        const tint=Math.abs(position.getX(i))>Math.abs(position.getY(i))?sideways:upright;
        color.setXYZ(i,shade*tint.r,shade*tint.g,shade*tint.b);
      }
      const rotor=new G.Mesh(geometry,base);
      rotor.name='craft_windmill_rotor';
      rotor.userData.workName=work.name;
      return rotor;
    }
    function bunch(k,points,scatter=false){
      const regions=new Map();
      for(const point of points){
        const [x,z]=point;
        if(x<0||z<0||x>=size||z>=size)continue;
        const key=Math.floor(x/8)*(size/8)+Math.floor(z/8);
        if(!regions.has(key))regions.set(key,[]);
        regions.get(key).push(point);
      }
      // 逐區送出實例，鏡頭外的整塊區域可由 Three.js 略過。
      const t=new G.Object3D();
      for(const key of [...regions.keys()].sort((a,b)=>a-b)){
        const group=regions.get(key);
        const a=new G.InstancedMesh(mesh[k],base,group.length);
        group.forEach(([x,z,s],i)=>{
          t.position.set(x,height(m,x,z),z);
          t.scale.setScalar(s);
          t.rotation.y=scatter?rand()*6.28:0;
          t.updateMatrix();a.setMatrixAt(i,t.matrix);
        });
        a.matrixAutoUpdate=false;
        scene.add(a);
      }
    }
    const ground=new G.PlaneGeometry(size,size,HALF,HALF).rotateX(-Math.PI/2).translate(N-1,0,N-1);
    const pos=ground.attributes.position;
    for(let i=0;i<pos.count;i++)pos.setY(i,height(m,pos.getX(i),pos.getZ(i)));
    ground.computeVertexNormals();
    // 每塊地共用頂點，各自一張圖。先鋪素色，再由近到遠一塊一塊畫（paint）。
    const plain=fabric(2,c=>{c.fillStyle=grass[season];c.fillRect(0,0,2,2);}), key=JSON.stringify([m.cells,sites,season]);
    const span=HALF/BLOCKS, faces=ground.index.array, land=[];
    for(let i=0;i<BLOCKS*BLOCKS;i++){
      const [x,z]=middle(i), list=[], part=new G.BufferGeometry();
      for(let row=0;row<span;row++){
        const at=((Math.floor(i/BLOCKS)*span+row)*HALF+i%BLOCKS*span)*6;
        list.push(...faces.subarray(at,at+span*6));
      }
      for(const name of ['position','normal','uv'])part.setAttribute(name,ground.attributes[name]);
      part.setIndex(list);part.boundingSphere=new G.Sphere(new V(x,0,z),BLOCK*.75);
      land.push(new G.Mesh(part,new G.MeshLambertMaterial({map:plain})));scene.add(land[i]);
    }
    const blank=new Set(land.keys());
    // 畫最近的一塊還沒畫的地。都畫好了，或最近的一塊比 reach 還遠，就回 false。
    function paint(x,z,reach=Infinity){
      let next=-1,len=reach;
      for(const i of blank){
        const [u,v]=middle(i),d=Math.max(Math.abs(u-x),Math.abs(v-z))-BLOCK/2;
        if(d<len){len=d;next=i;}
      }
      if(next<0)return false;
      const map=paper(m,sites,season,next,key);
      map.repeat.set(BLOCKS,BLOCKS);map.offset.set(-(next%BLOCKS),Math.floor(next/BLOCKS)-BLOCKS+1);
      land[next].material.map=map;
      blank.delete(next);
      if(!blank.size)plain.dispose();
      return true;
    }
    const ocean=new G.Mesh(square,new G.MeshBasicMaterial({color:0x67c7d5}));
    ocean.scale.set(size+132,1,size+132);ocean.position.set(N-1,-.36,N-1);scene.add(ocean);
    const water=new G.Mesh(square,new G.MeshBasicMaterial({map:watercolour(m)}));
    water.scale.set(size,1,size);water.position.set(N-1,-.34,N-1);scene.add(water);
    const light=new G.HemisphereLight(0xfff8ea,0xe6d2c5,1.94);scene.add(light);
    const sun=new G.DirectionalLight(0xffecc6,1.63);sun.position.set(-10,17,9);scene.add(sun);
    for(const b of sites){
      const {x,z,yaw,k}=b;
      const {model,scale,color}=look(b);
      const a=place(model,x,z,scale,yaw,true);
      if(b.resident||b.service||b.house||k==='eelhome'){a.name=k;a.material.color.set(color);}
      const entry=b.entry||[x+Math.sin(yaw)*(b.small?2.4:3),z+Math.cos(yaw)*(b.small?2.4:3)];
      if(b.public){
        targets.push({k,a,entry,public:true});shadow(x,z,2.42,2.18);
        const lv=TownPublic.level(k), project=T.publicTown.buildings[k];
        if(lv>0)place('bench',x+.71,z-.72,.39,yaw);
        if(lv>1)place('lamp',x-.73,z-.71,.67,yaw);
        if(project?.day>T.day)place('fence',x,z-.94,.73,yaw);
        continue;
      }
      targets.push({k:k==='craft'?'workshop':k,a,entry,resident:b.resident,tiny:tiny(b)});shadow(x+.5*scale,z-.3*scale,7.7*scale,6.6*scale);
      if(k==='craft'&&displayWork)displayWorkAt(a);
      if(b.small||b.home||b.service)continue;
      for(const side of [-1,1]){
        const u=x+side*2.14*Math.cos(yaw)+2.41*Math.sin(yaw);
        const v=z-side*2.14*Math.sin(yaw)+2.41*Math.cos(yaw);
        place('daisy',u,v,1.36);
      }
    }
    // 海邊的老工廠不在地圖和 sites 裡,自己找位置(gearworks.js)
    Gearworks.add({G,scene,mesh,m,nav:{sites,ok,pass},spawn:spawn(m,ok),route,targets,tile,y:(x,z)=>surface(m,x,z)});
    const flowers=[],reeds=[],rocks=[],fences=[],benches=[],lampPosts=[],boards=[];
    for(let i=0;i<N*N;i++){
      const [x,z]=world([i%N,Math.floor(i/N)]),[l,k]=m.cells[i];
      if(k==='bridge'){
        const angle=cell(m,x+2,z)[1]==='bridge'?Math.PI/2:0;
        for(let j=-2;j<=2;j++)boards.push(tile(j%2?0xbd8053:0xe0a568,x+Math.sin(angle)*j*.4,.03,z+Math.cos(angle)*j*.4,2.18,.16,.379,angle));
      }else if(l<0){
        if(rand()<.64)wavePoints.push([x+rand()-.5,z+rand()-.5]);
        if(k!=='sea'){
          for(const [dx,dz] of [[2,0],[-2,0],[0,2],[0,-2]]){
            const u=x+dx*.65,v=z+dz*.65,h=height(m,u,v);
            if(!cell(m,u,v)[1]&&h>=-.26&&h<.36&&clear(u,v)&&rand()<.55){
              reeds.push([u,v,.54+rand()*.53]);
              rocks.push([u+dz*.17,v+dx*.17,.33+rand()*.62]);
            }
          }
        }
      }else if(k==='tree'&&clear(x,z)){
        const s=.8+rand()*.36;
        place(rand()<.21?'cherry':'tree',x,z,s,rand()*6,true);
        shadow(x+.23,z-.13,3.1*s,2.66*s);
      }else if(k==='flower')flowers.push([x,z,1.1]);
      else if(k==='fence')fences.push([x,z,1]);
      else if(k==='seat'||k==='lamp'){
        if(k==='seat')benches.push([x,z,1]);
        else streetLamp(x,z);
        shadow(x,z,k==='seat'?2.1:1,.9);
      }else if((k==='wood'||k==='stone')&&!sloped(m,x,z)){      // 斜坡上只畫在地面，板子會懸空
        for(let j=-1;j<2;j++)boards.push(tile(k==='wood'?0xb98957:0xb5b2a2,x,l*.76+.02,z+j*.65,1.94,.042,.59));
      }
    }
    for(let i=0;i<N*N*.3;i++){
      const x=rand()*EDGE,z=rand()*EDGE;
      if(clear(x,z)&&walkable(m,x,z)&&!cell(m,x,z)[1])flowers.push([x,z,.47+rand()*.41]);
    }
    for(const [kind,points] of [['daisy',flowers],['reed',reeds],['rock',rocks]]){
      bunch(kind,points,true);
    }
    const waveMaterial=new G.MeshLambertMaterial({color:0xc7f3e7});
    const waves=new G.InstancedMesh(cube,waveMaterial,wavePoints.length);
    const waveTransform=new G.Matrix4();
    wavePoints.forEach(([x,z],i)=>{
      waveTransform.makeScale(.83,.006,.038).setPosition(x,-.33,z);
      waves.setMatrixAt(i,waveTransform);
    });
    waves.computeBoundingSphere();
    waves.instanceMatrix.setUsage(G.DynamicDrawUsage);
    scene.add(waves);
    for(const [x,z,k] of [[55.5,41.5,'lamp'],[50.5,12.5,'lamp'],[51,63,'lamp'],[12.8,52,'lamp'],[29,12.5,'bench'],[11.5,30.5,'bench']]){
      if(clear(x,z)&&walkable(m,x,z)){
        if(k==='lamp')streetLamp(x,z);
        else place(k,x,z,.84);
      }
    }
    for(const [kind,points] of [['fence',fences],['bench',benches],['lamp',lampPosts]])bunch(kind,points);
    const [fx,fz]=world(m.sites.farm),[rx,rz]=world(m.sites.ranch);
    const art=MeadowLife.shapes();
    const fields=fieldSlots(m,fx,fz,clear).map(([x,z],i)=>{
      const field=MeadowLife.field(scene,x,height(m,x,z),z,art);
      const target={k:'plot',a:field.bed,entry:[x,z],index:i};
      field.sync(T.farm.plots[i]);
      targets.push(target);
      return {field,target};
    });
    const stock=PAGE.ranch.meadow.animals();
    const pasture=(x,z)=>walkable(m,x,z)&&clear(x,z)&&height(m,x,z)>=0&&dist(x,z,rx,rz)<9&&
      ['', 'flower'].includes(cell(m,x,z)[1])&&fields.every(({target})=>dist(x,z,...target.entry)>1.05);
    const pads=[];
    for(let x=rx-8;x<=rx+8;x++)for(let z=rz-8;z<=rz+8;z++)if(pasture(x,z))pads.push([x,z]);
    pads.sort((a,b)=>dist(...a,rx+.75,rz+4.65)-dist(...b,rx+.75,rz+4.65));
    const stalls=[];
    for(const pos of pads)if(stalls.every(p=>dist(...p,...pos)>1.45))stalls.push(pos);
    const habitats={};
    const available=stalls.slice(stock.length+2);
    const habitat=(kind,offset)=>{
      const pos=available[offset];
      if(!pos)return;
      habitats[kind]=pos;
      return [...pos,height(m,...pos)];
    };
    const food=habitat('graze',0), basin=habitat('groom',1), play=habitat('hop',2);
    if(food){
      const [x,z,y]=food;
      tile(0xb98961,x,y+.12,z,.93,.23,.42);
      tile(0xe0bd78,x,y+.25,z,.8,.09,.28);
    }
    if(basin){
      const [x,z,y]=basin;
      art.part(scene,0xb1a28e,x,y+.062,z,.48,.115,.45);
      art.part(scene,0x8cbfd0,x,y+.156,z,.39,.036,.36);
    }
    if(play){
      const [x,z,y]=play;
      art.part(scene,0xe5a66f,x,y+.15,z,.15,.15,.15);
    }
    let scarfPlaced=false;
    function builtAnimal(k,x,z,record){
      const joints={
        rabbit:{head:[0,.73,.38],foot:[.194,.42,0]},
        sheep:{head:[0,.73,.38],foot:[.194,.42,0]},
        duck:{head:[0,.71,.21],foot:[.16,.1,.061]},
        goat:{head:[0,.89,.34],foot:[.157,.48,0]}
      }[k];
      if(!joints)return MeadowLife.animalModel(record,art);
      const a=place(k,x,z);
      const tints={ sheep:[0xffffff,0xa39a99,0xe1b88f],duck:[0xffefd9,0xffffff,0xbab5b3],goat:[0xffffff,0xe4dacf,0xd1a487,0xffffff] };
      const material=record?.skin ? base.clone() : base;
      if(record?.skin)material.color.set(tints[k][record.skin]||0xffffff);
      a.material=material;
      function pivot(suffix,px,py,pz){
        const joint=new G.Group();
        joint.position.set(px,py,pz);
        const part=new G.Mesh(mesh[k+suffix],material);
        part.position.copy(joint.position).negate();
        joint.add(part);a.add(joint);
        return joint;
      }
      const head=pivot('_head',...joints.head);
      if(k==='sheep'&&sheepWork&&!scarfPlaced){
        const scarf=coloredMesh(mesh.craft_scarf,sheepWork);
        scarf.name='craft_scarf';
        a.add(scarf);
        scarfPlaced=true;
      }
      const [footX,footY,footZ]=joints.foot;
      const feet=[pivot('_feet_left',-footX,footY,footZ),pivot('_feet_right',footX,footY,footZ)];
      return {a,head,feet,footY};
    }
    function animal(k,entry,record,following=false){
      const [x,z]=entry, model=builtAnimal(k,x,z,record), {a}=model;
      const yaw=(rand()-.5)*3, scale=record?.baby?.77:1.11;
      a.rotation.order='YXZ';a.rotation.y=yaw;
      a.scale.setScalar(scale);a.position.set(x,height(m,x,z),z);scene.add(a);
      const phase=rand()*6.28, animal={...model,record,yaw,x,z,entry,scale,goal:null,phase,wait:.4+rand()*2.7,
        mode:'idle',reaction:null,shade:shadow(x,z,1.35*scale,1.15*scale)};
      if(!following){
        moving.push(animal);
        if(record)targets.push({k:'animal',a,entry,animal});
      }
      return animal;
    }
    stock.forEach((a,i)=>{ if(stalls[i])animal(a.sp,stalls[i],a); });
    if(stalls[stock.length+1])animal('rabbit',stalls[stock.length+1]);
    const [mx,mz]=mill;
    if(walkable(m,mx,mz)&&clear(mx,mz)&&!cell(m,mx,mz)[1]&&height(m,mx,mz)>=0&&
      fields.every(({target})=>dist(mx,mz,...target.entry)>2.1)){
      const mill=place('mill',mx,mz,.86,0,true);
      shadow(mx,mz,3.4,2.8);
      const rotor=place('rotor',mx,mz,.86,0,true);
      rotor.position.set(mx,mill.position.y+3.33,mz+.96);
      rotors.push(rotor);
      targets.push({k:'farm',a:mill,entry:[mx,mz+1.6]});
    }
    if(fieldWork){
      const slots=[[-5.2,-3.1],[-7.9,0],[-5.2,3.3],[-3.7,-3.25],[4,2],[4,0]];
      const slot=slots.map(([u,v])=>[fx+u,fz+v]).find(([x,z])=>
        walkable(m,x,z)&&clear(x,z)&&height(m,x,z)>=0&&!cell(m,x,z)[1]&&
        fade.every(tree=>dist(x,z,tree.position.x,tree.position.z)>1.4)&&
        fields.every(({target})=>dist(x,z,...target.entry)>1.15)
      );
      if(slot){
        const [x,z]=slot;
        const mill=place('craft_windmill',x,z);
        mill.material=base.clone();
        mill.material.color.set(fieldWork.color);
        mill.userData.workName=fieldWork.name;
        const rotor=windmillRotor(fieldWork);
        if(Number.isFinite(fieldWork.span))rotor.scale.setScalar(clamp(fieldWork.span,.72,1.17));
        rotor.position.set(0,1.25,.08);
        mill.add(rotor);
        rotors.push(rotor);
        shadow(x,z,1.15,1.1);
      }
    }
    for(let j=0;j<3;j++){
      const x=rx-3.45,z=rz+2+j*1.82;
      if(walkable(m,x,z)&&clear(x,z))place('fence',x,z,1,Math.PI/2);
    }
    function actor(id,x,z){
      const a=place(id==='a'?'orange':'black',x,z,1.18);
      a.rotation.order='YXZ';
      a.material=base.clone();
      a.material.emissive.set(0x261509);
      return {a,x,z,shade:shadow(x,z,1.31,.93),yaw:0};
    }
    function resident(id,x,z){
      const a=new G.Mesh(TownResidents.model(id),base);
      a.name='resident-'+id;
      a.scale.setScalar(NPC[id].kid?.79:.94);
      a.visible=false;
      scene.add(a);
      const shade=shadow(x,z,1.15,.82);
      shade.visible=false;
      return {a,x,z,shade,yaw:0};
    }
    return {scene,land,paint,boards,targets,ok,pass,actor,animal,resident,rotors,fade,waves,wavePoints,moving,sun,light,water,ocean,lamps,
      fields,art,pasture,habitats,stops:destinations(m,{sites,ok,pass})};
  }


  const BUS='<svg viewBox="0 0 200 120" width="200" height="120" aria-hidden="true"><g stroke="#4b3a2f" stroke-width="5" stroke-linejoin="round"><rect x="12" y="16" width="176" height="78" rx="18" fill="#ffd35c"/><path d="M28 32h30v26H28zM68 32h30v26H68zM108 32h30v26h-30z" fill="#d9f3ff"/><path d="M148 32h26v46h-26z" fill="#fff6d8"/><circle cx="52" cy="96" r="15" fill="#5b5550"/><circle cx="146" cy="96" r="15" fill="#5b5550"/></g></svg>';
  const renderWidths=[768,1024,1280];
  let live=null;      // 目前的 3D 小鎮，測試用 Meadow.see() 讀
  const skies={auto:'今日天氣',clear:'晴天',cloud:'多雲',mist:'有霧',rain:'下雨',heavy:'大雨',typhoon:'颱風',snow:'下雪'};
  const weatherChoice=()=>Object.keys(skies).includes(T.weather)?T.weather:'auto';
  let renderer, last, preview=null, slow=false, quality;
  function resize(level){
    quality=level;
    const width=renderWidths[level];
    renderer.setSize(width,width*.75,false);
  }
  function attach(sc,m,season,landmarks,decorate,choosePlace){
    if(!renderer){
      const canvas=document.createElement('canvas');
      const context=canvas.getContext('webgl2',{antialias:true,alpha:false});
      if(!context)return null;
      const device=context.getExtension('WEBGL_debug_renderer_info');
      slow=!!device&&/swiftshader|llvmpipe|software|basic render/i.test(context.getParameter(device.UNMASKED_RENDERER_WEBGL));
      renderer=new G.WebGLRenderer({canvas,context,antialias:true});
      resize(slow||matchMedia("(pointer: coarse)").matches?0:2);
    }
    const canvas=renderer.domElement;
    if(renderer.getContext().isContextLost())return null;
    canvas.className='meadow';sc.appendChild(canvas);
    const w=build(m,season),{scene,ok,pass,actor,targets}=w;
    const cam=new G.OrthographicCamera(-12,12,9,-9,.2,180);
    const ray=new G.Raycaster(),center=new V(),markers=new G.Vector2();
    const pickable=targets.map(q=>q.a),targetByObject=new Map(targets.map(q=>[q.a,q]));
    const labelPositions=new Map();
    const saved=last?.m===m&&ok(last.x,last.z)?last:null;
    const [x,z]=saved?[saved.x,saved.z]:spawn(m,ok);
    while(w.paint(x,z,6));
    const start=[[x-1.85,z],[x+1.85,z],[x,z+1.85],[x,z-1.85]].find(p=>ok(...p))||[x,z];
    const leader=actor(T.eel,x,z), buddy=actor(T.eel==='a'?'b':'a',...start);
    sc.dataset.activeEel=T.eel;
    leader.yaw=leader.a.rotation.y=(saved?.yaw??-.13)-.93;
    buddy.yaw=buddy.a.rotation.y=(saved?.yaw??-.13)+.93;
    const history=[[x,z]];
    const trail=[[x,z]];
    const followers=PAGE.ranch.meadow.followers().map(a=>w.animal(a.sp,start,a,true));
    const pointer=new Map(),tip=el('<div class="mw-tip"></div>',sc);
    tip.innerHTML=zh('按住拖動，帶著小鰻散步。點一下想去的地方。');
    const joystick=el('<div class="mw-stick"><i></i></div>',sc);
    const clock=el('<button class="mw-clock"></button>',sc);
    const actions=el('<section class="mw-actions" hidden></section>',sc);
    // 門牌：走近才出現，疊在一起時只留比較近的那一個。
    const plates=targets.filter(q=>!['plot','animal'].includes(q.k)&&siteName(q.k)).map(item=>{
      const {x,y,z}=item.a.position;
      const node=el('<button class="'+(item.public?'tp-target':'mw-facility'+(item.tiny&&item.resident?' mw-house':''))+'" data-destination="'+item.k+'" hidden>'+zh(siteName(item.k))+'</button>',sc);
      tap(node,()=>approach(item));
      return {node,x,z,y:y+(item.public?1.65:item.resident&&item.tiny?1.7:2.7),reach:item.resident&&item.tiny?8.5:10};
    });
    const rain=el('<div class="mw-rain" aria-hidden="true" hidden></div>',sc);
    const snow=el('<div class="mw-snow" aria-hidden="true" hidden></div>',sc);
    const pins=w.stops.map(stop=>{
      const b=el('<button class="mw-pin" hidden>'+zh(stop.name)+'</button>',sc);
      b.dataset.stop=stop.key;
      tap(b,()=>plan(stop.point));
      return {b,...stop};
    });
    const residents=TownResidents.ids.map(id=>{
      const node=el('<button class="mw-resident" hidden>'+zh(TownResidents.name(id))+'</button>',sc);
      node.dataset.resident=id;
      const p={...w.resident(id,x,z),id,node,zone:null,path:[],due:0,turn:0};
      tap(node,()=>approach({k:'resident',entry:[p.x,p.z],residentId:id},[p.x,p.z]));
      return p;
    });
    TownResidents.preparePortraits(renderer,residents);
    const hour=()=>preview??new Date().getHours();
    let raining=false,storm=false;
    const wet=()=>raining;
    let clockKey='';
    function light(){
      const d=new Date(), h=hour();
      const slot=timeSlot(h),day=calendarDay(d);
      const choice=weatherChoice();
      const weather=choice==='auto'?(day*37%13<4?'rain':slot===0?'mist':'clear'):choice;
      const typhoon=weather==='typhoon',heavy=weather==='heavy'||typhoon;
      const wet=weather==='rain'||heavy,mist=weather==='mist',snowy=weather==='snow',cloudy=weather==='cloud';
      const [,name,sky,tint,ambient,sunlight]=periods[slot];
      const key=[day,T.day,h,weather].join();
      if(clockKey===key)return;
      clockKey=key;
      raining=wet;
      if(typhoon&&!storm){
        toast('颱風來了！大家趕快回家。按住拖動可以逆風走，放手就停下。',4200);
        path=[];visit=null;
      }
      storm=typhoon;
      const night=slot===4;
      clock.dataset.weather=weather;
      clock.innerHTML=zh((d.getMonth()+1)+' 月 '+d.getDate()+' 日　'+name+'　天氣：'+skies[weather]);
      const horizon=typhoon?(night?0x233449:0x728995):night?0x344963:heavy?0x90a6b2:mist?0xe1ebe6:snowy?0xe0efff:cloudy?0xbecbd3:wet?0xa1b8bc:slot===3?0xf3c49d:0xdaf3d9;
      w.light.color.set(night?sky:snowy?0xddeeff:cloudy||wet?0xc5d6dd:sky);
      w.light.intensity=ambient*(typhoon?.66:heavy?.76:wet?.85:cloudy?.93:snowy?1.12:1);
      w.sun.color.set(tint);
      w.sun.intensity=sunlight*(typhoon?.14:heavy?.26:wet?.42:cloudy?.55:mist?.65:snowy?.75:1);
      w.sun.position.x=slot<2?-12:12;
      w.sun.position.y=slot===3?6:17;
      scene.background=new G.Color(horizon);
      scene.fog=new G.Fog(horizon,typhoon?45:heavy?49:mist?43:wet||snowy?52:69,typhoon?87:heavy?90:mist?85:wet||snowy?92:112);
      w.water.material.color.set(night?0x63718d:wet?0xaabcc2:0xffffff);
      w.ocean.material.color.set(night?0x335b7b:wet?0x79afb8:0x67c7d5);
      for(const bulb of w.lamps)bulb.material.emissive.set(night||slot===3?0xfac96a:0x000000);
      rain.dataset.weather=weather;
      rain.hidden=!wet;snow.hidden=!snowy;dirty=true;
      const schedule=TownResidents.at(h,d,wet);
      refreshEventResidents(schedule);
      for(const [i,resident] of residents.entries()){
        const entry=schedule.get(resident.id);
        const event=eventResidents.find(({event})=>event.who===resident.id);
        const destination=w.stops.find(s=>s.key===entry?.site);
        const previous=resident.zone;
        resident.zone=entry?.site;
        resident.event=event;
        if(typhoon&&destination&&entry.site===TownResidents.homeKey(resident.id)){
          // 戶外的人從原地跑，在工作的人從門口出發。重新開啟小鎮時已在家。
          const from=resident.point?[resident.x,resident.z]:
            previous&&previous!==entry.site&&w.stops.find(s=>s.key===previous)?.point;
          if(from){
            [resident.x,resident.z]=from;
            resident.point=destination.point;
            resident.returning=entry;
            entry.inside=false;
            resident.path=route(from,resident.point,pass).path;
            continue;
          }
        }
        resident.returning=null;
        resident.path=[];
        resident.point=entry?.inside?null:event?.entry||destination?.point;
        if(!resident.point)continue;
        [resident.x,resident.z]=resident.point;
        resident.due=t+3+i*.54;
      }
    }
    tap(clock,()=>{
      const menu=win({t:'小鎮的時間和天氣',w:880,h:438});
      function choices(items,current,select){
        const row=el('<div class="mw-weather"></div>',menu.el);
        for(const [value,label] of items){
          const b=el(btn(label,'w s'),row);
          b.setAttribute('aria-pressed',String(current===value));
          tap(b,()=>{select(value);light();menu.close();});
        }
      }
      choices([[null,'現在'],...periods],preview,h=>{preview=h;});
      choices(Object.entries(skies),weatherChoice(),value=>{T.weather=value;saveNow();});
    });
    let yaw=saved?.yaw??-.13,width=saved?.width??19,panorama=false,t=0,dirty=true;
    let idle=0,path=[],visit=null,stick=null,gesture=null,active=true,viewWidth=width,harvesting=null;
    const yards=w.stops.filter(s=>s.key==='farm'||s.key==='ranch').map(s=>s.point);
    center.set(x,0,z-2);
    const point=new V(),screenPoint=new V(),overview=new V(N-1,0,N-1);
    let eventResidents=[];
    const context={find,hour,wet,decorate,bus:()=>choosePlace(ride),refreshFields(){
      for(const {field,target} of w.fields)field.sync(T.farm.plots[target.index]);
      dirty=true;
    }};
    function refreshEventResidents(schedule){
      eventResidents.forEach(r=>r.node.remove());
      const occupied=[];
      eventResidents=[...schedule.values()].flatMap(p=>p.event?[p.event]:[]).map(event=>{
        const key=event.site==='craft'?'workshop':event.site;
        const t=targets.find(t=>t.k===key)||targets.find(t=>t.k==='park');
        const anchor=t?.entry||[leader.x,leader.z];
        const offsets=[[1,1],[-1,1],[-1,-1],[1,-1]];
        const ordered=[...offsets.slice(event.shift),...offsets.slice(0,event.shift)];
        const entry=ordered.map(([x,z])=>[anchor[0]+x,anchor[1]+z])
          .find(p=>ok(...p)&&occupied.every(q=>dist(...p,...q)>.8))||anchor;
        occupied.push(entry);
        const node=el('<button class="mw-resident tp-resident" data-event="'+event.id+'" hidden>'+zh(TownResidents.name(event.who))+'</button>',sc);
        const item={event,entry,node,x:entry[0],z:entry[1],up:1.8};
        tap(node,()=>find(item.event));
        return item;
      });
    }
    const action=(label,key,run,style='w')=>{
      const b=el(btn(label,style),actions);
      b.dataset.action=key;
      tap(b,run);
      return b;
    };
    function title(name,detail=''){
      actions.innerHTML='<div class="mw-action-title"><span>'+zh(name)+'</span>'+(detail?'<span>'+zh(detail)+'</span>':'')+'</div>';
      actions.hidden=false;
    }
    function plotActions(i){
      delete actions.dataset.animal;
      const p=T.farm.plots[i], {field}=w.fields[i], farm=PAGE.farm.meadow;
      const ripe=PAGE.farm.rules.ripe(p), status=p.crop ? farm.problem(p)||(ripe?'可以收成':'正在長大') : '';
      title(farm.name(i), status);
      actions.dataset.plot=i;
      const refresh=k=>{
        if(!active)return;
        field.sync(T.farm.plots[i]);
        field.act(k,t);dirty=true;
        plotActions(i);
      };
      if(!p.crop)action('選種子','seed',()=>farm.seed(i,refresh),'g');
      else{
        if(!p.water)action('澆水','water',()=>farm.care(i,'water',refresh));
        if(!p.weed)action('拔草','weed',()=>farm.care(i,'weed',refresh));
        if(!p.comp)action('放堆肥','comp',()=>farm.care(i,'comp',refresh));
        if(p.tr)action('看看田裡','detail',()=>farm.detail(i,()=>refresh('detail')));
        if(ripe)action('收成','harvest',()=>{
          field.act('harvest',t);harvesting={i,at:t+.42};
          actions.hidden=true;
        },'g');
      }
      action('關閉','close',()=>{actions.hidden=true;});
    }
    function animalActions(p){
      const a=p.record, ranch=PAGE.ranch.meadow;
      const react=(k,food)=>{
        const accepted=ranch.interact(a,k,food);
        p.reaction={k:accepted?k:'sniff',until:t+1.45};
        dirty=true;
        if(k==='feed'){
          const message=!accepted?'聞了一下，把食物推回來了。':food===a.like?'這是牠最愛吃的！':'牠把食物吃掉了。';
          toast(message);
        }
      };
      delete actions.dataset.plot;
      title(ranch.name(a), [ranch.personality(a),secondary(p).name,a.live?'也住在你家':''].filter(Boolean).join('　'));
      actions.dataset.animal=a.id;
      action('摸摸','pet',()=>react('pet'));
      action('餵食','feed',async()=>{
        const k=await choose('要餵牠吃什麼？',a.foods.map(f=>({pic:ITEM[f].ic,t:ITEM[f].n})));
        if(active&&k>=0)react('feed',a.foods[k]);
      });
      action('梳毛','brush',()=>react('brush'));
      action('一起玩','play',()=>react('play'));
      action('取名字','rename',async()=>{await ranch.rename(a);if(active)animalActions(p);});
      if(!a.live&&ranch.hearts(a)>=5)action('一起回家','invite',async()=>{
        if(await talk({n:ranch.name(a)},'要讓牠一起回家住嗎？',['一起回家吧','住在牧場就好'])===0&&active){
          ranch.invite(a);p.reaction={k:'play',until:t+1.45};animalActions(p);
        }
      },'g');
      action('去牧場','detail',()=>go('ranch',{v:'near',id:a.id}));
      action('關閉','close',()=>{actions.hidden=true;});
    }
    function animalEntry(p){
      const angle=Math.atan2(leader.x-p.x,leader.z-p.z);
      for(const offset of [0,.82,-.82,1.64,-1.64,Math.PI]){
        const x=p.x+1.25*Math.sin(angle+offset), z=p.z+1.25*Math.cos(angle+offset);
        if(ok(x,z))return [x,z];
      }
      return [p.x,p.z];
    }
    function approach(item,goal=item?.entry){
      const r=route([leader.x,leader.z],goal,pass);
      if(item&&r.len>1.6)return false;
      actions.hidden=true;
      path=r.path;panorama=false;dirty=true;
      visit=item?()=>{
        if(item.event)TownPublic.meet(item.event);
        else if(item.k.startsWith('bus-'))context.bus();
        else if(item.public)TownPublic.open(item.k,context);
        else if(item.k==='plot')plotActions(item.index);
        else if(item.k==='animal'){
          if(dist(leader.x,leader.z,item.animal.x,item.animal.z)<=3)animalActions(item.animal);
          else toast('路沒有接起來，可以從下方進去。');
        }else if(item.k==='resident')TownResidents.sayHello(item.residentId,residents.find(p=>p.id===item.residentId)?.zone);
        else if(item.resident)TownResidents.openHome(item.resident);
        else if(item.k.startsWith('house-'))decorate(item.k);
        else if(item.k==='eelhome')openEelHome();
        else if(Gearworks.has(item.k))Gearworks.visit(item.k);
        else if(TownFacilities.name(item.k))TownFacilities.enter(item.k);
        else if(item.k==='clinic')Places.visit(item.k);else go(item.k,item.k==='workshop'?{from:'home'}:undefined);
      }:null;
      if(visit)SND.soft();
      return true;
    }
    function find(destination){
      const event=typeof destination==='object';
      const item=event?eventResidents.find(r=>r.event.id===destination.id):targets.find(t=>t.k===destination);
      if(item&&approach(item))return;
      if(event)TownPublic.meet(destination);
      else if(destination.startsWith('resident-'))TownResidents.openHome(destination.slice(9));
      else if(TownFacilities.name(destination))TownFacilities.enter(destination);
      else TownPublic.open(destination,context);
    }
    function doorway(k){
      const item=targets.find(q=>q.k===(k==='craft'?'workshop':k));
      return {item,goal:item?.entry??w.stops.find(s=>s.key===k)?.point};
    }
    // 淡出、移到新地方、淡入。scene 是中間要給孩子看的畫面。
    async function curtain([x,z],item,scene='',hold=260){
      const fade=el('<div class="mw-fade'+(scene?' ride':'')+'">'+scene+'</div>',sc);
      SND.soft();actions.hidden=tip.hidden=true;
      await wait(hold);
      if(!active)return false;
      panorama=false;jump(x,z);
      if(item)leader.yaw=Math.atan2(item.a.position.x-x,item.a.position.z-z);
      last={m,x,z,width,yaw};
      await wait(300);
      fade.remove();
      return active;
    }
    // 坐公車：到離目的地最近的站下車，再自己走到門口。孩子一拖曳，beginWalk 會清掉 path，就換孩子走。
    async function ride(k){
      const {goal}=doorway(k);
      if(!goal||harvesting||sc.querySelector('.mw-fade'))return false;
      const stops=targets.filter(q=>isStop(q.k)), here=stops.find(q=>dist(leader.x,leader.z,...q.entry)<3);
      const trips=stops.map(stop=>({stop,...route(stop.entry,goal,pass)})).filter(r=>r.len<=1.6).sort((a,b)=>a.path.length-b.path.length);
      if(!trips.length){toast('路沒有接起來，可以從下方進去。');return false;}
      const {stop}=trips[0];
      if(stop===here)toast('就在這附近，走過去吧。');
      else if(!await curtain(stop.entry,null,'<div class="mw-ride">'+BUS+'<p>'+zh('下一站，'+siteName(stop.k)+'。')+'</p></div>',1500))return false;
      plan(goal);
      return true;
    }
    // 門要自己點才進去。
    async function arrive(k){
      const {item,goal}=doorway(k);
      if(!goal||harvesting||sc.querySelector('.mw-fade'))return false;
      const r=route([leader.x,leader.z],goal,pass);
      if(r.len>1.6){toast('路沒有接起來，可以從下方進去。');return false;}
      return curtain(r.path.at(-1)??[leader.x,leader.z],item);
    }
    function camera(dt){
      const nearby=yards.reduce((d,p)=>Math.min(d,dist(leader.x,leader.z,...p)),Infinity);
      const wantedWidth=width*(1-.16*clamp((10-nearby)/7,0,1));
      viewWidth=mix(viewWidth,wantedWidth,dt?1-Math.exp(-dt*4):1);
      const pitch=panorama?1.04:clamp(.39+viewWidth*.011,.48,.72);
      const wanted=panorama?overview:point.set(leader.x-2*Math.sin(yaw),height(m,leader.x,leader.z),leader.z-2*Math.cos(yaw));
      center.lerp(wanted,dt?1-Math.exp(-dt*7):1);
      const span=panorama?size*1.65:viewWidth;
      cam.left=-span/2;cam.right=span/2;cam.top=span*.375;cam.bottom=-span*.375;
      cam.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(panorama?52:62).add(center);
      cam.lookAt(center);cam.updateProjectionMatrix();cam.updateMatrixWorld();
    }
    function zoom(by){
      if(by===0)panorama=!panorama;
      else{width=clamp(width*by,8,42);panorama=false;}
      camera(0);dirty=true;
    }
    function plan(goal,onArrival=null){
      const r=route([leader.x,leader.z],goal,pass);
      if(r.len>1.6&&onArrival){toast('路沒有接起來，可以從下方進去。');return;}
      path=r.path;visit=r.len<=1.6?onArrival:null;panorama=false;dirty=true;
    }
    function steer(px,py){
      ray.setFromCamera(markers.set(px/512-1,1-py/384),cam);
      const found=ray.intersectObjects(pickable,true)[0];
      const hitResident=ray.intersectObjects(residents.filter(p=>p.point&&!p.returning).map(p=>p.a),false)[0];
      if(hitResident&&(!found||hitResident.distance<found.distance)){
        const p=residents.find(p=>p.a===hitResident.object);
        if(p.event)find(p.event.event);
        else approach({k:'resident',residentId:p.id},[p.x,p.z]);
        return;
      }
      let item,object=found?.object;
      while(object&&!item){
        item=targetByObject.get(object);
        object=object.parent;
      }
      const hit=item?null:ray.intersectObjects([...w.land,...w.boards],false)[0];
      if(!item&&!hit)return;
      const goal=item?(item.animal?animalEntry(item.animal):item.entry):[hit.point.x,hit.point.z];
      if(!approach(item,goal))toast('路沒有接起來，可以從下方進去。');
    }
    function pair(){
      const [[u,v],[a,b]]=Array.from(pointer.values());
      return {len:Math.max(5,dist(u,v,a,b)),angle:Math.atan2(b-v,a-u)};
    }
    function beginWalk(e,id,label){
      if(!active||harvesting||pointer.size>=2)return;
      const [u,v]=xy(e);pointer.set(id,[u,v]);
      path=[];visit=null;tip.hidden=true;actions.hidden=true;
      if(pointer.size===1){
        stick={u,v,dx:0,dy:0,moved:false,label};gesture=null;
        joystick.style.left=u+'px';joystick.style.top=v+'px';
      }else{
        stick=null;joystick.style.display='none';gesture=pair();
      }
    }
    function drag(e,id){
      if(!pointer.has(id))return;
      const [u,v]=xy(e);pointer.set(id,[u,v]);
      if(pointer.size===2){
        const p=pair();yaw+=p.angle-gesture.angle;zoom(gesture.len/p.len);gesture=p;
      }else if(stick){
        const dx=u-stick.u,dy=v-stick.v,l=Math.hypot(dx,dy);
        if(l>7)stick.moved=true;
        if(!stick.moved)return;
        panorama=false;stick.dx=dx/Math.max(l,48);stick.dy=dy/Math.max(l,48);
        joystick.style.display='block';joystick.firstChild.style.transform='translate('+stick.dx*33+'px,'+stick.dy*33+'px)';
      }
    }
    function end(e,id,tapped){
      if(!pointer.delete(id))return;
      const last=stick;
      stick=null;joystick.style.display='none';
      if(last&&!last.moved&&tapped){
        if(last.label)last.label.click();
        else steer(...xy(e));
      }
    }
    // iOS 上直接追蹤每根手指，起點是地標時也能拖曳。只在地圖上攔截原生手勢。
    const nativeTouch='ontouchstart' in window;
    function touch(e){
      const label=e.target.closest('.mw-resident,.mw-facility,.tp-target,.mw-pin,.vl-marker');
      if(e.target!==canvas&&!label)return;
      if(e.cancelable)e.preventDefault();
      for(const finger of e.changedTouches){
        const id='t'+finger.identifier;
        if(e.type==='touchstart')beginWalk(finger,id,label);
        else if(e.type==='touchmove')drag(finger,id);
        else end(finger,id,e.type==='touchend');
      }
    }
    const touchEvents=['touchstart','touchmove','touchend','touchcancel'];
    if(nativeTouch)for(const name of touchEvents)sc.addEventListener(name,touch,{passive:false});
    canvas.onpointerdown=e=>{
      if(nativeTouch&&e.pointerType==='touch')return;
      beginWalk(e,e.pointerId);
      if(pointer.has(e.pointerId)){
        try{canvas.setPointerCapture(e.pointerId);}catch(_){}
      }
    };
    canvas.onpointermove=e=>drag(e,e.pointerId);
    canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>end(e,e.pointerId,e.type==='pointerup');
    function resetInput(){
      pointer.clear();stick=gesture=null;joystick.style.display='none';
    }
    window.addEventListener('blur',resetInput);
    function travel(a,dx,dz,step){
      const d=Math.hypot(dx,dz);
      if(d<.001)return true;
      const u=a.x+dx*Math.min(1,step/d),v=a.z+dz*Math.min(1,step/d);
      a.yaw=Math.atan2(dx,dz);
      if(ok(u,v)){a.x=u;a.z=v;}
      else if(ok(u,a.z))a.x=u;
      else if(ok(a.x,v))a.z=v;
      return d<=step;
    }
    function move(dt){
      const a=leader, b=buddy, oldX=a.x,oldZ=a.z;
      if(stick?.moved){
        let {dx,dy}=stick;
        const c=Math.cos(yaw),s=Math.sin(yaw);
        if(storm){
          // 風跟畫面上的斜雨同向。滿推仍能逆風，放手就站穩。
          const gust=.36+.15*Math.sin(t*2.3)+.1*Math.sin(t*5.1);
          dx=dx*.78-gust;
          dy=dy*.78+gust*.34+.13*Math.sin(t*3.5);
        }
        travel(a,c*dx+s*dy,c*dy-s*dx,dt*6*Math.hypot(dx,dy));
      }else if(path.length){
        const [u,v]=path[0];
        if(travel(a,u-a.x,v-a.z,dt*(storm?4.2+Math.sin(t*2.3):7.4)))path.shift();
      }else if(visit){
        last={m,x:a.x,z:a.z,width,yaw};
        const arrive=visit; visit=null; arrive();return;
      }
      const walking=dist(a.x,a.z,oldX,oldZ)>.001;
      if(dist(a.x,a.z,...history[history.length-1])>.13)history.push([a.x,a.z]);
      while(history.length>24)history.shift();
      const separation=dist(b.x,b.z,a.x,a.z);
      if(separation<1.36){
        const angle=separation>.01?Math.atan2(b.x-a.x,b.z-a.z):yaw-Math.PI/2;
        for(const offset of [0,1,-1,2,-2]){
          const u=b.x+Math.sin(angle+offset)*(1.36-separation);
          const v=b.z+Math.cos(angle+offset)*(1.36-separation);
          if(ok(u,v)){b.x=u;b.z=v;break;}
        }
      }else if(separation>1.78){
        const [u,v]=history[0];
        const step=Math.min(dt*8.2,separation-1.78);
        if(travel(b,u-b.x,v-b.z,step)&&history.length>1)history.shift();
      }
      idle=walking?0:idle+dt;
      for(const p of [a,b]){
        if(idle>1.4){
          const right=(a.x-b.x)*Math.cos(yaw)-(a.z-b.z)*Math.sin(yaw)>0;
          p.yaw=yaw+((p===a)===right?-.93:.93)+.09*Math.sin(t*1.65);
        }
        const phase=t*(walking?12:2.3)+(p===a?0:1.8),y=surface(m,p.x,p.z);
        p.a.position.set(p.x,y+.018+Math.abs(Math.sin(phase))*(walking?.105:.022),p.z);
        p.shade.position.set(p.x,y+.028,p.z);
        const delta=p.yaw-p.a.rotation.y;
        p.a.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*12);
        p.a.rotation.z=Math.sin(phase)*(walking?.092:.035);
        p.a.rotation.x=-.09+.034*Math.cos(phase);
        p.a.scale.y=1.18+.026*Math.sin(phase);
      }
      if(followers.length){
        if(dist(a.x,a.z,...trail.at(-1))>.18)trail.push([a.x,a.z]);
        const capacity=16+followers.length*5;
        if(trail.length>capacity)trail.shift();
        followers.forEach((p,i)=>{
          const [u,v]=trail[Math.max(0,trail.length-14-i*5)];
          const gap=dist(p.x,p.z,u,v);
          if(gap>.16)travel(p,u-p.x,v-p.z,dt*7.8);
          p.a.position.set(p.x,surface(m,p.x,p.z)+(gap>.16?Math.abs(Math.sin(t*13+i))*.09:0),p.z);
          p.a.rotation.y=p.yaw;
          p.shade.position.set(p.x,surface(m,p.x,p.z)+.015,p.z);
        });
      }
      last={m,x:a.x,z:a.z,width,yaw};
    }
    const traits=[{key:'curious',name:'好奇'},{key:'social',name:'愛找朋友'},{key:'roam',name:'愛散步'}];
    function secondary(p){
      let hash=0;
      for(const c of p.record?.id||'')hash=(Math.imul(hash,31)+c.charCodeAt(0))>>>0;
      return traits[hash%traits.length];
    }
    function animateAnimal(p,dt){
      const a=p.record, per=a?.per, range=dist(p.x,p.z,leader.x,leader.z);
      const nextTo=range<3.3, ranch=PAGE.ranch.meadow;
      const focused=p===visit?.animal||(!actions.hidden&&a&&actions.dataset.animal===a.id);
      if(p.reaction?.until<=t)p.reaction=null;
      const reaction=p.reaction?.k;
      let desired=p.yaw,walking=false;
      const canStep=(x,z)=>w.pasture(x,z)&&dist(x,z,...p.entry)<4.35&&
        w.moving.every(q=>q===p||dist(x,z,q.x,q.z)>(a?.baby?.48:.64)||
          dist(x,z,q.x,q.z)>dist(p.x,p.z,q.x,q.z));
      if(focused||reaction){
        p.goal=null;
        desired=Math.atan2(leader.x-p.x,leader.z-p.z);
      }else{
        p.wait-=dt;
        if(p.wait<=0&&!p.goal){
          const beat=(Math.sin(t*1.78+p.phase)+1)/2, angle=p.phase+t*.87;
          const trait=secondary(p).key;
          const buddy=a&&w.moving.find(q=>q!==p&&q.record&&dist(p.x,p.z,q.x,q.z)<3.3&&
            (ranch.friends(a,q.record)>=3||trait==='social'));
          const activity={sleepy:'rest',clean:'groom',greedy:'graze',play:'hop'}[per]||(beat<.27?'rest':'graze');
          const spot=w.habitats[activity];
          let goal=null;
          if(per==='shy'&&nextTo&&ranch.hearts(a)<2){
            const d=Math.max(.1,range);
            goal=[p.x+(p.x-leader.x)/d*1.35,p.z+(p.z-leader.z)/d*1.35];
          }else if((per==='clingy'||(per==='shy'&&ranch.hearts(a)>=2))&&range>1.3&&range<4.8){
            goal=[leader.x+(p.x-leader.x)/range*1.23,leader.z+(p.z-leader.z)/range*1.23];
          }else if(trait==='curious'&&per!=='shy'&&range>1.5&&range<3.7){
            goal=[leader.x+(p.x-leader.x)/range*1.44,leader.z+(p.z-leader.z)/range*1.44];
          }else if(spot&&beat>.48&&dist(...spot,...p.entry)<3.85){
            goal=[spot[0]+Math.sin(angle)*.68,spot[1]+Math.cos(angle)*.68];
          }else if(beat>.53||per==='play'||trait==='roam'){
            const [u,v]=buddy?[buddy.x,buddy.z]:p.entry;
            const r=per==='play'?2.1:1.18;
            goal=[u+Math.sin(angle)*r,v+Math.cos(angle)*r];
          }
          if(goal&&canStep(...goal)){
            p.goal=goal;p.mode=activity;
          }else{
            p.mode=activity;
            p.wait=(p.mode==='rest'?3.8:1.6)+beat;
          }
        }
        if(p.goal){
          const dx=p.goal[0]-p.x,dz=p.goal[1]-p.z,d=Math.hypot(dx,dz);
          const speed=(per==='play'?1.17:per==='sleepy'?.48:.79)*(a?.baby?.81:1);
          if(d>.08){
            const step=Math.min(speed*dt,d), x=p.x+dx*step/d,z=p.z+dz*step/d;
            if(canStep(x,z)){p.x=x;p.z=z;desired=Math.atan2(dx,dz);walking=true;}
          }
          if(!walking){p.goal=null;p.wait=d<=.08?1.6:.45;}
        }
      }
      const angle=desired-p.a.rotation.y;
      p.a.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(1,dt*5);
      p.yaw=desired;
      p.step=(p.step||0)+dt*(walking?9:2);
      const phase=p.step+p.phase,y=height(m,p.x,p.z);
      const stride=Math.sin(phase);
      const pose=reaction||(!focused&&!walking?p.mode:'idle');
      const hop=pose==='hop'||pose==='play';
      const jump=hop?Math.abs(Math.sin(t*7+p.phase))**2*.19:0;
      p.a.position.set(p.x,y+jump+(walking?Math.abs(stride)*.045:.012+.012*stride),p.z);
      p.a.rotation.x=(walking?.031:.021)*stride;
      p.a.rotation.z=(pose==='brush'?.12:walking?.033:.016)*Math.cos(phase);
      const tall=p.scale*(pose==='rest'?.77:1)+stride*(walking?.026:.011);
      p.a.scale.y+=(tall-p.a.scale.y)*Math.min(1,dt*7);
      const look=(nextTo||focused)&&pose!=='groom'?
        clamp(Math.atan2(Math.sin(angle),Math.cos(angle)),-.6,.6):
        pose==='groom'?Math.sin(phase*1.8)*.64:Math.sin(phase*.65)*.14;
      p.head.rotation.y+= (look-p.head.rotation.y)*Math.min(1,dt*10);
      const dip={graze:.46,feed:.37,groom:.32,rest:.25,sniff:.12,pet:-.21,brush:-.13}[pose]||0;
      const tilt=dip+stride*(walking?.08:pose==='feed'?.13:.035);
      p.head.rotation.x+=(tilt-p.head.rotation.x)*Math.min(1,dt*8);
      for(let i=0;i<p.feet.length;i++){
        const step=walking?(i===0?stride:-stride):0;
        p.feet[i].rotation.x=step*.24;
        p.feet[i].position.y=p.footY+Math.max(0,step)*.065;
      }
      p.shade.position.set(p.x,y+.032,p.z);
    }
    // 老工廠的傳送洞、玩具、小機器人(gearplay.js)要用到的東西
    function jump(x,z){
      leader.x=x;leader.z=z;path=[];visit=null;history.splice(0,history.length,[x,z]);trail.splice(0,trail.length,[x,z]);
      [buddy.x,buddy.z]=[[x-1.6,z],[x+1.6,z],[x,z+1.6],[x,z-1.6]].find(p=>ok(...p))||[x,z];
      for(const p of followers){p.x=x;p.z=z;}
      dirty=true;
    }
    function refreshTargets(){
      pickable.splice(0,pickable.length,...targets.map(q=>q.a));targetByObject.clear();
      for(const q of targets)targetByObject.set(q.a,q);
    }
    function gearView(){return {sc,leader,ok,yaw,jump,refresh:refreshTargets,free:!path.length&&!visit};}
    function showPlates(){
      const shown=[];
      for(const q of plates)q.far=dist(leader.x,leader.z,q.x,q.z);
      for(const q of plates.sort((a,b)=>a.far-b.far)){
        const p=screenPoint.set(q.x,q.y,q.z).project(cam), left=512+512*p.x, top=384-384*p.y;
        const close=!panorama&&q.far<=q.reach&&Math.abs(p.x)<=.9&&p.y>=-.72&&p.y<=.5;
        if(close&&!q.w){q.node.hidden=false;q.w=q.node.offsetWidth;q.h=q.node.offsetHeight;}
        // 右邊留給放大、縮小的按鈕
        const free=close&&left-q.w/2>=8&&left+q.w/2<=930&&shown.every(o=>Math.abs(o.left-left)>=(o.w+q.w)/2+4||top-q.h>=o.top+4||o.top-o.h>=top+4);
        q.node.hidden=!free;
        if(!free)continue;
        q.left=left;q.top=top;shown.push(q);
        q.node.style.left=left+'px';q.node.style.top=top+'px';
      }
    }
    // 全景的地名。地圖大了會擠在一起，前面的（六區）先放，疊到的先不顯示。
    function showPins(){
      const shown=[];
      for(const q of pins){
        q.b.hidden=!panorama;
        if(!panorama)continue;
        const [u,v]=q.point,p=screenPoint.set(u,height(m,u,v)+.15,v).project(cam),left=512+512*p.x,top=384-384*p.y;
        if(!q.w){q.w=q.b.offsetWidth;q.h=q.b.offsetHeight;}
        q.b.hidden=shown.some(o=>Math.abs(o.left-left)<(o.w+q.w)/2+4&&Math.abs(o.top-top)<(o.h+q.h)/2+4);
        if(q.b.hidden)continue;
        shown.push({left,top,w:q.w,h:q.h});
        q.b.style.left=left+'px';q.b.style.top=top+'px';
      }
    }
    function render(dt){
      t+=dt;
      move(dt);
      if(!active)return;
      if(harvesting&&t>=harvesting.at){
        const {i}=harvesting;harvesting=null;
        PAGE.farm.meadow.harvest(i,()=>{
          w.fields[i].field.sync(T.farm.plots[i]);dirty=true;
          plotActions(i);
        });
        if(!active)return;
      }
      light();camera(dt);
      showPins();
      for(const resident of residents)showResident(resident,dt);
      showPlates();
      for(const {node,x,z,up} of eventResidents){
        const p=screenPoint.set(x,height(m,x,z)+up,z).project(cam);
        node.hidden=panorama||dist(leader.x,leader.z,x,z)>10||Math.abs(p.x)>.85||p.y<-.69||p.y>.62;
        if(!node.hidden){node.style.left=(512+512*p.x)+'px';node.style.top=(384-384*p.y)+'px';}
      }
      for(const [id,node] of landmarks){
        let position=labelPositions.get(id);
        if(!position){
          const [u,v]=world([id%N,Math.floor(id/N)]);
          position=new V(u,height(m,u,v)+.1,v);
          labelPositions.set(id,position);
        }
        const p=screenPoint.copy(position).project(cam);
        node.hidden=panorama||Math.abs(p.x)>.86||p.y<-.72||p.y>.5;
        if(node.hidden)continue;
        node.style.left=(512+512*p.x)+'px';
        node.style.top=(384-384*p.y)+'px';
      }
      for(const rotor of w.rotors)rotor.rotation.z=-t*.56;
      Gearworks.animate(t,gearView());
      for(const {field} of w.fields)field.animate(t);
      for(const p of w.moving)animateAnimal(p,dt);
      const waveMatrices=w.waves.instanceMatrix;
      for(let i=0;i<w.wavePoints.length;i++){
        const [u,v]=w.wavePoints[i];
        // 實例矩陣的第一個值是 X 軸縮放，其他值在建場景時已設定。
        waveMatrices.array[i*16]=.49+.34*Math.sin(t*1.6+u+v);
      }
      waveMatrices.needsUpdate=true;
      const eye=point.copy(leader.a.position);eye.y+=.73;eye.project(cam);
      for(const a of w.fade){
        const p=screenPoint.copy(a.position);p.y+=1.85;p.project(cam);
        const hide=!panorama&&p.z<eye.z&&Math.abs(p.x-eye.x)<5.9/viewWidth&&Math.abs(p.y-eye.y)<6.2/viewWidth;
        if(hide!==a.material.transparent){
          a.material.transparent=hide;a.material.depthWrite=!hide;a.material.opacity=hide?.23:1;a.material.needsUpdate=true;
        }
      }
      renderer.render(scene,cam);
    }
    function showResident(p,dt){
      p.a.visible=p.shade.visible=!!p.point;
      if(!p.point){
        p.node.hidden=true;
        return;
      }
      if(!p.returning&&!p.event&&!p.path.length&&t>=p.due){
        const [u,v]=p.point, step=[[1.5,0],[0,1.5],[-1.5,0],[0,-1.5],[0,0]][p.turn++%5];
        p.path=route([p.x,p.z],[u+step[0],v+step[1]],pass).path;
        p.due=t+4+(p.turn%3);
      }
      if(p.path.length){
        const [x,z]=p.path[0];
        if(travel(p,x-p.x,z-p.z,dt*(p.returning?5.8:1.35)))p.path.shift();
      }
      if(p.returning&&!p.path.length){
        p.returning.inside=true;
        p.returning=p.point=null;
        p.a.visible=p.shade.visible=false;
        p.node.hidden=true;
        return;
      }
      const y=surface(m,p.x,p.z);
      const stride=p.path.length?Math.sin(t*(p.returning?17:9)+p.turn):0;
      p.a.position.set(p.x,y+Math.abs(stride)*.065,p.z);
      p.a.morphTargetInfluences[0]=stride;
      p.shade.position.set(p.x,y+.03,p.z);
      p.a.rotation.y=p.event?yaw:p.yaw;
      const v=screenPoint.set(p.x,y+1.9,p.z).project(cam);
      p.node.hidden=!!p.returning||!!p.event||panorama||dist(leader.x,leader.z,p.x,p.z)>8||Math.abs(v.x)>.98||v.y<-.79||v.y>.74;
      p.node.style.left=(512+512*v.x)+'px';
      p.node.style.top=(384-384*v.y)+'px';
    }
    const activeInterval=1000/30;
    let lastFrame=performance.now(),nextFrame=lastFrame,wasMoving=false;
    let poorFrames=0,smoothFrames=0;
    const stop=loop(()=>{
      const now=performance.now();
      if(document.hidden||$('.mask,.fsub',stage)){
        lastFrame=nextFrame=now;wasMoving=false;poorFrames=smoothFrames=0;
        return;
      }
      const moving=!!(stick?.moved||path.length||visit||pointer.size||harvesting||w.moving.some(p=>p.reaction)||dist(leader.x,leader.z,buddy.x,buddy.z)>1.9);
      const interval=moving?activeInterval:slow?160:1000/14;
      if(!dirty&&moving===wasMoving&&now+1<nextFrame)return;
      const elapsed=now-lastFrame;
      if(!slow&&moving&&wasMoving&&!dirty){
        poorFrames=elapsed>42?poorFrames+1:Math.max(0,poorFrames-1);
        smoothFrames=elapsed<36?smoothFrames+1:0;
        // 降畫質要比恢復快，避免短暫掉幀或斷斷續續拖曳時反覆切換。
        if(poorFrames>=18&&quality>0){resize(quality-1);poorFrames=smoothFrames=0;}
        else if(smoothFrames>=180&&quality<renderWidths.length-1){resize(quality+1);poorFrames=smoothFrames=0;}
      }else poorFrames=smoothFrames=0;
      // 保留原排程相位，避免 60 Hz 螢幕因時鐘誤差落到 20 FPS。
      nextFrame=dirty||moving!==wasMoving||now-nextFrame>=interval?now+interval:nextFrame+interval;
      lastFrame=now;wasMoving=moving;dirty=false;
      render(Math.min(moving?.08:.18,elapsed/1000));
      // 走路時只補快走到的地，其餘等停下來再畫。
      if(active&&w.paint(leader.x,leader.z,moving?viewWidth*.6:Infinity))dirty=true;
    },sc);
    function dispose(){
      if(!active)return;
      active=false; live=null; stop(); pointer.clear();
      for(const fn of [stop,dispose]){
        const i=KIT.stops.indexOf(fn);
        if(i>=0)KIT.stops.splice(i,1);
      }
      window.removeEventListener('blur',resetInput);
      for(const name of touchEvents)sc.removeEventListener(name,touch);
      canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=null;
      for(const a of [canvas,joystick,tip,clock,rain,snow,actions,...eventResidents.map(p=>p.node),...plates.map(p=>p.node),...pins.map(p=>p.b),...residents.map(p=>p.node)])a.remove();
      const objects=new Set(w.art.resources());
      scene.traverse(a=>{
        if(a.isInstancedMesh)objects.add(a);
        if(a.geometry)objects.add(a.geometry);
        if(a.material){objects.add(a.material);if(a.material.map)objects.add(a.material.map);}
      });
      for(const o of objects)o.dispose();
      renderer.renderLists.dispose();
    }
    KIT.stops.push(dispose);render(0);Gearworks.news(gearView());
    function swap(){
      [leader.a,buddy.a]=[buddy.a,leader.a];
      sc.dataset.activeEel=T.eel;
      dirty=true;
    }
    live={leader,residents,targets,plates,pins,ok,w,find,arrive,ride,approach,animalEntry};
    return {zoom,dispose,find,arrive,ride,hour,wet,swap};
  }
  return {siteName,flood,walkable,see:()=>live,attach,route,locations,places,picture,pictures,navigation,destinations,lifeAt,models:loadModels};
})();
