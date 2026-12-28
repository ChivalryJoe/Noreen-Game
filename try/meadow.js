'use strict';
// 小鎮散步。與編輯地圖共用格子，橫向是 b，縱向是 a，每格兩個世界單位。
const Meadow = (() => {
  const G = THREE, N = 24, size = 48, V = G.Vector3;
  const world = ([a,b]) => [2*b,2*a];
  const cell = (m,x,z) => m.cells[clamp(Math.round(x/2),0,23)+24*clamp(Math.round(z/2),0,23)];
  const dist = (x,z,u,v) => Math.hypot(x-u,z-v);
  const walkable = (m,x,z) => x>=0 && z>=0 && x<=46.4 && z<=46.4 &&
    (cell(m,x,z)[0]>=0 || cell(m,x,z)[1]==='bridge');
  const mix=(a,b,f)=>a+(b-a)*f;
  function height(m,x,z) {
    const u=Math.floor(x/2)*2, v=Math.floor(z/2)*2;
    function h(i,j) {
      const [l,k]=cell(m,i,j);
      return k==='bridge' ? -.04 : l<0 ? -1 : l*.76;
    }
    const f=t=>t*t*(3-2*t), tx=f((x-u)*.5),tz=f((z-v)*.5);
    return mix(mix(h(u,v),h(u+2,v),tx),mix(h(u,v+2),h(u+2,v+2),tx),tz);
  }
  // 半格尋路，禁止從水邊斜穿。目的地被整地封住時選最近可到的位置。
  function route(start,end,ok) {
    const stride=96, key=(x,z)=>Math.round(x*2)+Math.round(z*2)*stride;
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
  // 僅讀取 town_models.py 匯出的靜態單網格 GLB。不透過 fetch，file:// 也可玩。
  let models;
  function loadModels(){
    if(models)return models;
    const raw=atob(MEADOW_GLB), bytes=new Uint8Array(raw.length);
    for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
    const n=new DataView(bytes.buffer).getUint32(12,true);
    const doc=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+n)));
    const attr=i=>{
      const a=doc.accessors[i],v=doc.bufferViews[a.bufferView];
      const Type={5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType];
      const width={VEC3:3,VEC4:4,SCALAR:1}[a.type];
      return new G.BufferAttribute(new Type(bytes.buffer,28+n+v.byteOffset+(a.byteOffset||0),a.count*width),width,!!a.normalized);
    };
    models={};
    for(const mesh of doc.meshes){
      const p=mesh.primitives[0],a=p.attributes;
      models[mesh.name]=new G.BufferGeometry().setIndex(attr(p.indices)).setAttribute('position',attr(a.POSITION))
        .setAttribute('normal',attr(a.NORMAL)).setAttribute('color',attr(a.COLOR_0));
    }
    return models;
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
  function paper(m,sites,season){
    return fabric(1536,(c,w)=>{
      const r=random(41), scale=w/size;
      c.scale(scale,scale); c.translate(1,1);
      const oval=(x,z,a,b,color,turn=0)=>{
        c.fillStyle=color;c.beginPath();c.ellipse(x,z,a,b,turn,0,2*Math.PI);c.fill();
      };
      c.fillStyle=['#b8df8c','#a4d881','#eaca83','#e4edda'][season];
      c.fillRect(-1,-1,48,48);
      for(let i=0;i<2400;i++)oval(r()*48,r()*48,.3+r()*2,.6+r(),r()<.5?'#fff28819':'#4e963913',r()*6);
      const shore=(x,z)=>height(m,x,z)<-.09;
      for(let x=-1;x<47;x+=.18)for(let z=-1;z<47;z+=.18)if(shore(x,z))oval(x,z,.32+r()*.16,.34,'#f6d999');
      const path=['road','stone','wood','bridge'];
      c.lineCap='round';c.lineJoin='round';
      const join=(x,z,u,v,color,d)=>{
        c.strokeStyle=color;c.lineWidth=d;c.beginPath();c.moveTo(x,z);c.lineTo(u,v);c.stroke();
      };
      for(let i=0;i<576;i++){
        const [x,z]=world([i%N,Math.floor(i/N)]),k=m.cells[i][1];
        if(!path.includes(k))continue;
        const col=k==='stone'?'#d5c8af':k==='wood'?'#c99966':'#f0cc8c';
        oval(x,z,1.15,1.15,col);
        for(const [dx,dz] of [[2,0],[0,2]])if(path.includes(cell(m,x+dx,z+dz)[1]))join(x,z,x+dx,z+dz,col,2.27);
      }
      for(const {x,z,yaw} of sites){
        const a=x+Math.sin(yaw)*2.35,b=z+Math.cos(yaw)*2.35;
        let near=9,pt;
        for(let i=0;i<576;i++)if(path.includes(m.cells[i][1])){
          const p=world([i%24,Math.floor(i/24)]),d=dist(a,b,...p);
          if(d<near){near=d;pt=p;}
        }
        if(pt)join(a,b,...pt,'#f0cc8c',1.63);
        oval(a,b,1.45,.93,'#f4d396',-yaw);
        oval(x+.25,z+.29,3.22,2.64,'#60532b40',-yaw);
      }
      for(let i=0;i<19000;i++){
        const x=r()*48-1,z=r()*48-1,road=path.includes(cell(m,x,z)[1]);
        if(road)oval(x,z,.045+r()*.076,.046,r()<.5?'#fbeac388':'#b580482b',r()*3);
        else if(!shore(x,z)){
          const col=r()<.48?'#47732740':'#ffffa65e';
          oval(x,z,.022,.085,col,-.59);
          oval(x+.06,z,.02,.054,col,.51);
        }
      }
      const pixels=c.getImageData(0,0,w,w),p=pixels.data;
      for(let i=0;i<p.length;i+=4){const delta=(r()-.5)*13;p[i]+=delta;p[i+1]+=delta;p[i+2]+=delta;}
      c.putImageData(pixels,0,0);
    });
  }
  function watercolour(m){
    return fabric(384,(c,w)=>{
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
    });
  }
  function locations(m) {
    const sites=PAGE.home.rules.keys.map(k=>{
      const [x,z]=world(m.sites[k]);
      return {k,x,z,yaw:m.sites[k][2]?Math.PI/2:0};
    });
    const [x,z]=world(m.sites.farm);
    // 手作棚跟著農場移動，找完整的平地，沒有空位時仍可從農舍進入。
    const candidates=[];
    for(let a=1;a<23;a++)for(let b=1;b<23;b++){
      if(PAGE.home.rules.allowed(m,a,b,'craft'))candidates.push([b*2,a*2]);
    }
    candidates.sort(([u,v],[p,q])=>dist(u,v,x-2,z-7)-dist(p,q,x-2,z-7));
    const loc=candidates.find(([u,v])=>dist(u,v,x,z)<13);
    if(loc)sites.push({k:'craft',x:loc[0],z:loc[1],yaw:0});
    return sites;
  }
  function build(m,season) {
    const scene=new G.Scene(), mesh=loadModels(), rand=random(211);
    const sites=locations(m), targets=[], fade=[], moving=[], waves=[], trees=[];
    const base=new G.MeshLambertMaterial({vertexColors:true});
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
    function place(k,x,z,s=1,angle=0,canFade=false){
      const a=new G.Mesh(mesh[k],canFade?base.clone():base);
      a.position.set(x,height(m,x,z),z);
      a.rotation.y=angle;a.scale.setScalar(s); scene.add(a);
      if(canFade)fade.push(a);
      return a;
    }
    function bunch(k,points){
      if(!points.length)return;
      const a=new G.InstancedMesh(mesh[k],base,points.length),t=new G.Object3D();
      points.forEach(([x,z,s],i)=>{
        t.position.set(x,height(m,x,z),z);t.scale.setScalar(s);t.rotation.y=rand()*6.28;t.updateMatrix();a.setMatrixAt(i,t.matrix);
      });
      scene.add(a);
    }
    const ground=new G.PlaneGeometry(size,size,96,96).rotateX(-Math.PI/2).translate(23,0,23);
    const pos=ground.attributes.position;
    for(let i=0;i<pos.count;i++)pos.setY(i,height(m,pos.getX(i),pos.getZ(i)));
    ground.computeVertexNormals();
    const land=new G.Mesh(ground,new G.MeshLambertMaterial({map:paper(m,sites,season)}));scene.add(land);
    const ocean=new G.Mesh(square,new G.MeshBasicMaterial({color:0x67c7d5}));
    ocean.scale.set(180,1,180);ocean.position.set(23,-.36,23);scene.add(ocean);
    const water=new G.Mesh(square,new G.MeshBasicMaterial({map:watercolour(m)}));
    water.scale.set(size,1,size);water.position.set(23,-.34,23);scene.add(water);
    const light=new G.HemisphereLight(0xfff8ea,0xe6d2c5,1.94);scene.add(light);
    const sun=new G.DirectionalLight(0xffecc6,1.63);sun.position.set(-10,17,9);scene.add(sun);
    const clear=(x,z)=>sites.every(b=>Math.abs(x-b.x)>3.2||Math.abs(z-b.z)>2.9);
    for(const b of sites){
      const {x,z,yaw,k}=b;
      const a=place(k,x,z,1,yaw,true);
      const entry=[x+Math.sin(yaw)*3,z+Math.cos(yaw)*3];
      targets.push({k,a,entry});shadow(x+.5,z-.3,7.7,6.6);
      for(const side of [-1,1]){
        const u=x+side*2.14*Math.cos(yaw)+2.41*Math.sin(yaw);
        const v=z-side*2.14*Math.sin(yaw)+2.41*Math.cos(yaw);
        place('daisy',u,v,1.36);
      }
    }
    const flowers=[],reeds=[],rocks=[];
    for(let i=0;i<576;i++){
      const [x,z]=world([i%24,Math.floor(i/24)]),[l,k]=m.cells[i];
      if(k==='bridge'){
        const angle=cell(m,x+2,z)[1]==='bridge'?Math.PI/2:0;
        for(let j=-2;j<=2;j++)tile(j%2?0xbd8053:0xe0a568,x+Math.sin(angle)*j*.4,.03,z+Math.cos(angle)*j*.4,2.18,.16,.379,angle);
      }else if(l<0){
        if(rand()<.64)waves.push(tile(0xc7f3e7,x+rand()-.5,-.33,z+rand()-.5,.7,.006,.038));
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
        const t=place(rand()<.21?'cherry':'tree',x,z,s,rand()*6,true);
        trees.push(t);shadow(x+.23,z-.13,3.1*s,2.66*s);
      }else if(k==='flower')flowers.push([x,z,1.1]);
      else if(k==='fence')place('fence',x,z);
      else if(k==='seat'||k==='lamp'){
        place(k==='seat'?'bench':'lamp',x,z);
        shadow(x,z,k==='seat'?2.1:1,.9);
      }else if(k==='wood'||k==='stone'){
        for(let j=-1;j<2;j++)tile(k==='wood'?0xb98957:0xb5b2a2,x,l*.76+.02,z+j*.65,1.94,.042,.59);
      }
    }
    for(let i=0;i<175;i++){
      const x=rand()*46,z=rand()*46;
      if(clear(x,z)&&walkable(m,x,z)&&!cell(m,x,z)[1])flowers.push([x,z,.47+rand()*.41]);
    }
    // 小區分批，遠離畫面的花叢不用送進繪圖管線。
    for(const [kind,points] of [['daisy',flowers],['reed',reeds],['rock',rocks]]){
      for(let u=0;u<48;u+=8)for(let v=0;v<48;v+=8)
        bunch(kind,points.filter(([x,z])=>x>=u&&x<u+8&&z>=v&&z<v+8));
    }
    const [fx,fz]=world(m.sites.farm),[rx,rz]=world(m.sites.ranch);
    for(let i=0;i<9;i++){
      const x=fx-6.9+(i%3)*1.55,z=fz-1.6+Math.floor(i/3)*1.6;
      if(!walkable(m,x,z)||!clear(x,z)||height(m,x,z)<0)continue;
      const plot=T.farm.plots[i], y=height(m,x,z);
      const bed=tile(0x9c6544,x,y+.054,z,1.42,.17,1.45);
      targets.push({k:'farm',a:bed,entry:[x,z]});
      for(let j=0;j<3;j++)tile(0xc08959,x+j*.42-.42,y+.149,z,.32,.067,1.32);
      if(plot.crop){
        for(const u of [-.33,.33])for(const v of [-.35,.35]){
          const sprout=place('sprout',x+u,z+v,.69+Math.min(.82,plot.d*.23));sprout.position.y+=.17;
          if(PAGE.farm.rules.ripe(plot))sprout.material=new G.MeshLambertMaterial({color:0xf4ab3d});
        }
      }
    }
    function animal(k,id,x,z,yaw){
      if(!walkable(m,x,z)||!clear(x,z)||height(m,x,z)<0)return;
      const a=place(k,x,z,1.11,yaw);
      a.rotation.order='YXZ';
      const joints={
        rabbit:{head:[0,.73,.38],foot:[.194,.42,0]},
        sheep:{head:[0,.73,.38],foot:[.194,.42,0]},
        duck:{head:[0,.71,.21],foot:[.16,.1,.061]},
        goat:{head:[0,.89,.34],foot:[.157,.48,0]}
      }[k];
      function pivot(suffix,px,py,pz){
        const joint=new G.Group();
        joint.position.set(px,py,pz);
        const part=new G.Mesh(mesh[k+suffix],base);
        part.position.copy(joint.position).negate();
        joint.add(part);a.add(joint);
        return joint;
      }
      const head=pivot('_head',...joints.head);
      const [footX,footY,footZ]=joints.foot;
      const feet=[pivot('_feet_left',-footX,footY,footZ),pivot('_feet_right',footX,footY,footZ)];
      const entry=[x,z],rest=2.1+rand()*2;
      const canRoam=(u,v)=>walkable(m,u,v)&&clear(u,v)&&height(m,u,v)>=0&&
        !['fence','bridge','tree'].includes(cell(m,u,v)[1]);
      moving.push({a,head,feet,footY,yaw,x,z,entry,rest,canRoam,goal:null,phase:rand()*6.28,shade:shadow(x,z,1.53,1.34)});
      if(id)targets.push({k:id,a,entry,moving:true});
    }
    animal('goat','ranch',rx+2.6,rz+5,-.9);
    for(let j=0;j<3;j++){
      const x=fx-4.3+j*1.6,z=fz+3.6+Math.sin(j);
      animal('duck','farm',x,z,-.95);
    }
    const mx=fx+4,mz=fz-4;
    let rotor;
    if(walkable(m,mx,mz)&&clear(mx,mz)&&!cell(m,mx,mz)[1]&&height(m,mx,mz)>=0){
      const mill=place('mill',mx,mz,.86,0,true);
      trees.push(mill);shadow(mx,mz,3.4,2.8);
      rotor=place('rotor',mx,mz,.86,0,true);
      rotor.position.set(mx,mill.position.y+3.33,mz+.96);
      targets.push({k:'farm',a:mill,entry:[mx,mz+1.6]});
    }
    animal('rabbit','ranch',rx+4,rz+4,.74);
    animal('sheep','ranch',rx+1,rz+4.1,.68);
    animal('sheep','ranch',rx-1.25,rz+5,-.47);
    for(let j=0;j<3;j++){
      const x=rx-3.45,z=rz+2+j*1.82;
      if(walkable(m,x,z)&&clear(x,z))place('fence',x,z,1,Math.PI/2);
    }
    const ok=(x,z)=>walkable(m,x,z)&&height(m,x,z)>-.32&&sites.every(b=>Math.abs(x-b.x)>2.51||Math.abs(z-b.z)>2.51)&&trees.every(t=>dist(x,z,t.position.x,t.position.z)>(t.geometry===mesh.mill?1:.39));
    function actor(id,x,z){
      const a=place(id==='a'?'orange':'black',x,z,1.18);
      a.rotation.order='YXZ';
      a.material=base.clone();
      a.material.emissive.set(0x261509);
      return {a,x,z,shade:shadow(x,z,1.31,.93),yaw:0};
    }
    return {scene,land,targets,ok,actor,rotor,fade,waves,moving,sun,light};
  }


  let renderer, last, preview=null, slow=false;
  function attach(sc,m,season,landmarks){
    if(!renderer){
      const canvas=document.createElement('canvas');
      const context=canvas.getContext('webgl2',{antialias:true,alpha:false});
      if(!context)return null;
      const device=context.getExtension('WEBGL_debug_renderer_info');
      slow=!!device&&/swiftshader|llvmpipe|software|basic render/i.test(context.getParameter(device.UNMASKED_RENDERER_WEBGL));
      renderer=new G.WebGLRenderer({canvas,context,antialias:true});
      renderer.setSize(slow?768:1280,slow?576:960,false);
    }
    const canvas=renderer.domElement;
    if(renderer.getContext().isContextLost())return null;
    canvas.className='meadow';sc.appendChild(canvas);
    const w=build(m,season),{scene,ok,actor,targets}=w;
    const cam=new G.OrthographicCamera(-12,12,9,-9,.2,180);
    const ray=new G.Raycaster(),center=new V(),markers=new G.Vector2();
    const saved=last?.m===m&&ok(last.x,last.z)?last:null;
    let x=saved?.x??30,z=saved?.z??18;
    if(!ok(x,z)){
      const closest=m.cells.map((_,i)=>world([i%N,Math.floor(i/N)])).filter(p=>ok(...p)).sort((p,q)=>dist(x,z,...p)-dist(x,z,...q))[0];
      if(closest)[x,z]=closest;
    }
    const start=[[x-1.85,z],[x+1.85,z],[x,z+1.85],[x,z-1.85]].find(p=>ok(...p))||[x,z];
    const leader=actor(T.eel,x,z), buddy=actor(T.eel==='a'?'b':'a',...start);
    leader.yaw=leader.a.rotation.y=(saved?.yaw??-.13)-.93;
    buddy.yaw=buddy.a.rotation.y=(saved?.yaw??-.13)+.93;
    const history=[[x,z]];
    const pointer=new Map(),tip=el('<div class="mw-tip"></div>',sc);
    tip.innerHTML=zh('按住拖動，帶著小鰻散步。點一下想去的地方。');
    const joystick=el('<div class="mw-stick"><i></i></div>',sc);
    const clock=el('<button class="mw-clock"></button>',sc);
    const craft=el('<button class="mw-craft">'+zh('手作棚')+'</button>',$('.vl-sites',sc));
    tap(craft,()=>go('craft'));
    let clockKey='';
    function light(){
      const d=new Date(),h=preview??d.getHours();
      const name=h<5||h>=19?'夜晚':h<9?'早上':h<16?'白天':'黃昏';
      const key=name+d.getDate()+preview;
      if(clockKey===key)return;
      clockKey=key;
      clock.innerHTML=zh((preview===null?(d.getMonth()+1)+' 月 '+d.getDate()+' 日　':'')+name);
      const night=name==='夜晚',dusk=name==='黃昏';
      w.light.color.set(night?0xd3ddff:dusk?0xffdfc2:0xfff8ea);
      w.light.intensity=night?1.85:2.14;
      w.sun.color.set(night?0xbddcff:dusk?0xffb476:0xffecc6);
      w.sun.intensity=night?1.06:1.46;
      w.sun.position.x=h<15?-10:10;
      scene.fog=new G.Fog(night?0x769da7:dusk?0xffd5ab:0xdaf3d9,74,108);
    }
    tap(clock,()=>{
      const menu=win({t:'想在什麼時候散步？',w:830,h:246});
      const row=el('<div class="row c"></div>',menu.el);
      ['現在','早上','白天','黃昏','夜晚'].forEach((name,i)=>tap(el(btn(name,'w s'),row),()=>{
        preview=[null,7,12,17,21][i];light();menu.close();
      }));
    });
    let yaw=saved?.yaw??-.13,width=saved?.width??19,panorama=false,t=0,acc=0,dirty=true;
    let idle=0,path=[],visit=null,stick=null,gesture=null,active=true;
    center.set(x,0,z-2);
    const point=new V(),screenPoint=new V();
    function camera(dt){
      const pitch=panorama?.99:clamp(.39+width*.011,.48,.72);
      const wanted=panorama?new V(23,0,23):point.set(leader.x-2*Math.sin(yaw),height(m,leader.x,leader.z),leader.z-2*Math.cos(yaw));
      center.lerp(wanted,dt?1-Math.exp(-dt*7):1);
      const span=panorama?96:width;
      cam.left=-span/2;cam.right=span/2;cam.top=span*.375;cam.bottom=-span*.375;
      cam.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(62).add(center);
      cam.lookAt(center);cam.updateProjectionMatrix();cam.updateMatrixWorld();
    }
    function zoom(by){
      if(by===0)panorama=!panorama;
      else{width=clamp(width*by,8,42);panorama=false;}
      camera(0);dirty=true;
    }
    function steer(px,py){
      ray.setFromCamera(markers.set(px/512-1,1-py/384),cam);
      const found=ray.intersectObjects(targets.map(q=>q.a),true)[0];
      let item,object=found?.object;
      while(object&&!item){
        item=targets.find(q=>q.a===object);
        object=object.parent;
      }
      const hit=ray.intersectObject(w.land,false)[0];
      if(!item&&!hit)return;
      const goal=item?(item.moving?[item.a.position.x,item.a.position.z]:item.entry):[hit.point.x,hit.point.z];
      const r=route([leader.x,leader.z],goal,ok);
      if(item&&r.len>1.6){toast('路沒有接起來，可以從下方進去。');return;}
      visit=item?.k;path=r.path;panorama=false;
      if(visit)SND.soft();
    }
    function pair(){
      const [[u,v],[a,b]]=Array.from(pointer.values());
      return {len:Math.max(5,dist(u,v,a,b)),angle:Math.atan2(b-v,a-u)};
    }
    canvas.onpointerdown=e=>{
      if(!active||pointer.size>=2)return;
      const [u,v]=xy(e);pointer.set(e.pointerId,[u,v]);
      canvas.setPointerCapture(e.pointerId);
      path=[];visit=null;tip.hidden=true;
      if(pointer.size===1){
        stick={u,v,dx:0,dy:0,moved:false};gesture=null;
        joystick.style.left=u+'px';joystick.style.top=v+'px';
      }else{
        stick=null;joystick.style.display='none';gesture=pair();
      }
    };
    canvas.onpointermove=e=>{
      if(!pointer.has(e.pointerId))return;
      const [u,v]=xy(e);pointer.set(e.pointerId,[u,v]);
      if(pointer.size===2){
        const p=pair();yaw+=p.angle-gesture.angle;zoom(gesture.len/p.len);gesture=p;
      }else if(stick){
        const dx=u-stick.u,dy=v-stick.v,l=Math.hypot(dx,dy);
        if(l>7)stick.moved=true;
        if(!stick.moved)return;
        panorama=false;stick.dx=dx/Math.max(l,48);stick.dy=dy/Math.max(l,48);
        joystick.style.display='block';joystick.firstChild.style.transform='translate('+stick.dx*33+'px,'+stick.dy*33+'px)';
      }
    };
    canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
      if(!pointer.delete(e.pointerId))return;
      if(stick&&!stick.moved&&e.type==='pointerup')steer(...xy(e));
      stick=null;joystick.style.display='none';
    };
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
        const {dx,dy}=stick,c=Math.cos(yaw),s=Math.sin(yaw);
        travel(a,c*dx+s*dy,c*dy-s*dx,dt*6*Math.hypot(dx,dy));
      }else if(path.length){
        const [u,v]=path[0];
        if(travel(a,u-a.x,v-a.z,dt*7.4))path.shift();
      }else if(visit){
        const k=visit; visit=null; go(k);return;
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
        const phase=t*(walking?12:2.3)+(p===a?0:1.8),y=height(m,p.x,p.z);
        p.a.position.set(p.x,y+.018+Math.abs(Math.sin(phase))*(walking?.105:.022),p.z);
        p.shade.position.set(p.x,y+.028,p.z);
        const delta=p.yaw-p.a.rotation.y;
        p.a.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*12);
        p.a.rotation.z=Math.sin(phase)*(walking?.092:.035);
        p.a.rotation.x=-.09+.034*Math.cos(phase);
        p.a.scale.y=1.18+.026*Math.sin(phase);
      }
      last={m,x:a.x,z:a.z,width,yaw};
    }
    function animateAnimal(p,dt){
      const near=dist(p.x,p.z,leader.x,leader.z)<2.3;
      let desired=p.yaw,walking=false;
      if(near){
        desired=Math.atan2(leader.x-p.x,leader.z-p.z);
        p.rest=Math.max(.65,p.rest);
      }else if(p.rest>0){
        p.rest-=dt;
      }else{
        if(!p.goal){
          const angle=p.phase+t*.51;
          p.goal=[p.entry[0]+Math.sin(angle)*.85,p.entry[1]+Math.cos(angle)*.85];
        }
        const [u,v]=p.goal,dx=u-p.x,dz=v-p.z;
        const d=Math.hypot(dx,dz);
        if(d>.05){
          const step=Math.min(.63*dt,d);
          const x=p.x+dx*step/d,z=p.z+dz*step/d;
          if(p.canRoam(x,z)){
            p.x=x;p.z=z;
            desired=Math.atan2(dx,dz);walking=true;
          }
        }
        if(!walking){p.goal=null;p.rest=2.4+Math.sin(p.phase+t);}
      }
      const angle=desired-p.a.rotation.y;
      p.a.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(1,dt*5);
      if(walking)p.yaw=desired;
      const phase=t*(walking?9:2)+p.phase,y=height(m,p.x,p.z);
      const stride=Math.sin(phase);
      p.a.position.set(p.x,y+(walking?Math.abs(stride)*.045:Math.sin(phase)*.012+.012),p.z);
      p.a.rotation.x=(walking?.031:.021)*stride;
      p.a.rotation.z=(walking?.033:.016)*Math.cos(phase);
      p.a.scale.y=1.11+Math.sin(phase)*(walking?.026:.011);
      const look=near?clamp(Math.atan2(Math.sin(angle),Math.cos(angle)),-.6,.6):Math.sin(phase*.65)*.14;
      p.head.rotation.y+= (look-p.head.rotation.y)*Math.min(1,dt*10);
      p.head.rotation.x=(near?-.11:0)+stride*(walking?.08:.035);
      for(let i=0;i<p.feet.length;i++){
        const step=walking?(i===0?stride:-stride):0;
        p.feet[i].rotation.x=step*.24;
        p.feet[i].position.y=p.footY+Math.max(0,step)*.065;
      }
      p.shade.position.set(p.x,y+.032,p.z);
    }
    function render(dt){
      t+=dt;
      move(dt);
      if(!active)return;
      light();camera(dt);
      for(const [id,node] of landmarks){
        const [u,v]=world([id%N,Math.floor(id/N)]);
        const p=screenPoint.set(u,height(m,u,v)+.1,v).project(cam);
        node.hidden=panorama||Math.abs(p.x)>.86||p.y<-.72||p.y>.5;
        node.style.left=(512+512*p.x)+'px';
        node.style.top=(384-384*p.y)+'px';
      }
      if(w.rotor)w.rotor.rotation.z=-t*.56;
      for(const p of w.moving)animateAnimal(p,dt);
      for(const a of w.waves)a.scale.x=.49+.34*Math.sin(t*1.6+a.position.z+a.position.x);
      const eye=point.copy(leader.a.position);eye.y+=.73;eye.project(cam);
      for(const a of w.fade){
        const p=screenPoint.copy(a.position);p.y+=1.85;p.project(cam);
        const hide=!panorama&&p.z<eye.z&&Math.abs(p.x-eye.x)<5.9/width&&Math.abs(p.y-eye.y)<6.2/width;
        if(hide!==a.material.transparent){
          a.material.transparent=hide;a.material.depthWrite=!hide;a.material.opacity=hide?.23:1;a.material.needsUpdate=true;
        }
      }
      renderer.render(scene,cam);
    }
    let stamp=performance.now();
    const stop=loop(()=>{
      const now=performance.now(), dt=Math.min(.25,(now-stamp)/1000);stamp=now;
      if(document.hidden||$('.mask',stage))return;
      const motion=dirty||stick?.moved||path.length||visit||pointer.size;
      acc+=dt;
      if(acc>=(motion?1/32:slow?1.5:1/14)){
        render(Math.min(.08,acc));acc=0;dirty=false;
      }
    },sc);
    function dispose(){
      if(!active)return;
      active=false; stop(); pointer.clear();
      for(const fn of [stop,dispose]){
        const i=KIT.stops.indexOf(fn);
        if(i>=0)KIT.stops.splice(i,1);
      }
      canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=null;
      for(const a of [canvas,joystick,tip,clock,craft])a.remove();
      const objects=new Set();
      scene.traverse(a=>{
        if(a.isInstancedMesh)objects.add(a);
        if(a.geometry)objects.add(a.geometry);
        if(a.material){objects.add(a.material);if(a.material.map)objects.add(a.material.map);}
      });
      for(const o of objects)o.dispose();
      renderer.renderLists.dispose();
    }
    KIT.stops.push(dispose);render(0);
    return {zoom,dispose};
  }
  return {attach,route,locations};
})();
