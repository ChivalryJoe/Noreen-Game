'use strict';
// 居民代號沿用舊故事和送禮紀錄。位置表是給地圖、設施與小屋共用的當下位置。
const TownResidents = (() => {
  const profiles = {
    rabbit: ['蹦蹦','#ebc27b','hat','farm','我在找剛長出來的小葉子。'],
    otter: ['滑滑','#8ebee0','cap','clinic','今天來候診的朋友，我會一個一個照顧。'],
    bear: ['胖吉','#b69576','glasses','museum','每件小東西都有一段值得記下來的故事。'],
    pangolin: ['捲捲','#cb985f','scarf','factory','慢慢做，每一個小地方都會變得很漂亮。'],
    owl: ['咕咕','#b5a0db','glasses','library','你想讀一本有海洋圖案的書嗎？'],
    cat: ['阿石','#e5aa7c','cap','station','走散的朋友，就來這裡一起找。'],
    granny: ['花奶奶','#edd0dc','scarf','shop','我把小鎮朋友常用的東西整理好了。'],
    bun: ['豆豆','#f7ca98','hat','school','我今天發現了好多有趣的形狀。'],
    pigchef: ['阿福老闆','#eaa99d','hat','cafe','聞到香味了嗎？今天在試做新的點心。'],
    squirrel: ['栗栗','#c8a77b','apron','workshop','我留了一些材料，等你一起動手做。'],
    frog: ['跳跳','#afd783','apron','port','潮水退了，木棧道旁邊能看到小魚。'],
    dog: ['旺旺','#d0ba93','cap','ranch','這裡的動物今天也很有精神。']
  };
  const ids = Object.keys(profiles);
  const homeKey = id => 'resident-'+id;
  const profile = id => Object.hasOwn(profiles,id) ? profiles[id] : null;
  const name = id => profile(id)?.[0] || EEL_N[T.eel];
  const colors = ['#7fa37d','#71a8c6','#cc875f','#a68dc1'];
  const tone = id => colors[Math.max(0,ids.indexOf(id)) % colors.length];
  const outside = ['center','forest','shops','coast','park','homes'];
  const extraStops = ['council','post','firehouse','bus','recycle','tower','energy','market','bay','bank'];
  let current = new Map();

  function at(hour, date = new Date(), wet = false) {
    const slot = hour>=19||hour<5?4:hour>=16?3:hour>=12?2:hour>=8?1:0;
    const clinic = PAGE.clinic.residents();
    const next = new Map();
    for (const id of clinic) if (profile(id)) next.set(id,{site:'clinic',inside:true});
    const events = TownPublic.events(hour,date,wet,clinic);
    for (const event of events) if (profile(event.who)) next.set(event.who,{site:event.site,inside:false,event});
    ids.forEach((id,i) => {
      if (next.has(id)) return;
      const job = profiles[id][3];
      if (T.weather==='typhoon' || slot===4 || slot===0 && i%2===0) next.set(id,{site:homeKey(id),inside:true});
      else if (slot===1 || wet) next.set(id,{site:job,inside:true});
      else if (slot===2 && i%2===0) next.set(id,{site:extraStops[(i+T.day)%extraStops.length],inside:true});
      else next.set(id,{site:outside[(i+slot)%outside.length],inside:false});
    });
    current = next;
    return next;
  }

  // 同一組橢球由後往前排，供街上的模型與對話立繪共用。正面朝 +Z。
  const outfits = {
    rabbit: ['bibs','#648e75','#f6d88f'], otter: ['coat','#87aabd','#eaf3ed'],
    bear: ['vest','#737963','#e9c583'], pangolin: ['bibs','#917257','#e6bd7b'],
    owl: ['knit','#746789','#f2d4a3'], cat: ['coat','#637f9d','#f1cf7c'],
    granny: ['knit','#9c6e85','#f3d5c1'], bun: ['bibs','#b77964','#fcce8b'],
    pigchef: ['apron','#986551','#fff0d7'], squirrel: ['apron','#70824d','#ebd6a1'],
    frog: ['bibs','#5c898d','#f4d47a'], dog: ['vest','#617685','#c8ddb6']
  };

  function parts(id, classic = false) {
    const {fur,in:cream,cl}=NPC[id], ink='#39271f', white='#fffdf1', pink='#f49588';
    const list=[], pair=fn=>[-1,1].forEach(fn);
    const dot=(color,x,y,z,w,h=w,d=w,angle=0,stride=0)=>list.push({color,x,y,z,w,h,d,angle,stride});
    const rabbit=id==='rabbit'||id==='bun', owl=id==='owl', frog=id==='frog';
    const [outfit,dark,light]=outfits[id];
    if(id==='squirrel'){
      dot(fur,.45,.74,-.4,.33,.62,.27,-.36);
      dot(fur,.56,1.19,-.4,.32,.31,.26);
      dot(cream,.7,1.13,-.22,.13,.23,.09,.25);
    }
    if(['otter','cat','dog','pangolin'].includes(id)){
      const length=id==='pangolin'?.68:.48;
      dot(fur,.28,.36,-.48,.16,.15,length,-.32);
      if(id==='cat')dot(ink,.28,.36,-.89,.14,.14,.15);
    }
    if(classic)pair(s=>dot(fur,s*.19,.13,.06,frog?.22:.155,.13,.22));
    else pair(s=>dot(fur,s*.19,.12,.10,frog?.205:.145,.12,.22,0,s*.16));
    dot(fur,0,.56,0,.395,.47,.34);
    if(classic)dot(cream,0,.5,.196,.29,.345,.17);
    else{
      dot(cl,0,.51,.154,.341,.36,.23);
      pair(s=>dot(dark,s*.17,.258,.10,.132,.19,.15,0,s*.085));
    }
    if(id==='pangolin'){
      for(let j=0;j<3;j++)for(let i=-2;i<=2;i++){
        const a=i*.72;
        dot(j%2?fur:'#9a693f',.32*Math.sin(a),.41+j*.17,-.27*Math.cos(a),.14,.16,.13);
      }
    }
    if(classic){
      if(['squirrel','frog','pigchef'].includes(id)){
        dot(cl,0,.47,.3,.26,.3,.09);
        dot(white,0,.43,.38,.14,.085,.025);
      }
    }else if(outfit==='bibs'||outfit==='apron'){
      const bib=outfit==='apron'?light:dark;
      dot(bib,0,.48,.32,.234,.255,.098);
      pair(s=>{
        dot(bib,s*.15,.69,.284,.055,.15,.054,s*.12);
        dot(outfit==='apron'?dark:light,s*.146,.61,.415,.033,.034,.017);
      });
      dot(outfit==='apron'?'#dbc1a2':light,0,.428,.409,.111,.062,.029);
    }else if(outfit==='knit'){
      dot(dark,0,.53,.32,.296,.105,.095);
      pair(s=>dot(light,s*.14,.53,.412,.09,.028,.017,s*.29));
    }else{
      pair(s=>{
        dot(dark,s*.133,.51,.311,.125,.256,.1,s*.10);
        dot(light,s*.095,.72,.39,.11,.034,.023,s*.53);
      });
    }
    pair(s=>{
      if(classic)dot(fur,s*.363,.57,.075,owl?.16:.115,owl?.31:.24,.13,s*.32);
      else{
        dot(owl?fur:cl,s*.374,.61,.075,owl?.16:.118,owl?.31:.204,.132,s*.33,-s*.085);
        if(!owl)dot(fur,s*.43,.444,.105,.102,.112,.102,s*.28,-s*.15);
      }
      if(id==='bear')dot(white,s*.109,.61,.35,.15,.04,.03,s*.55);
    });
    if(['granny','pangolin','rabbit','bun','otter','dog','cat'].includes(id))
      dot(cl,0,.82,0,.43,.103,.37);
    pair(s=>{
      if(rabbit){
        const h=id==='bun'?.277:.36;
        dot(fur,s*.23,1.63,-.04,.124,h,.105,-s*.22);
        dot(pink,s*.235,1.66,.04,.064,h*.72,.038,-s*.22);
      }else if(['otter','bear'].includes(id)){
        const r=id==='bear'?.175:.112;
        dot(fur,s*.386,1.46,-.04,r);
        dot(cream,s*.39,1.47,.063,r*.58,r*.58,r*.32);
      }else if(id==='dog')dot('#975a37',s*.465,1.16,.04,.155,.33,.175,s*.19);
      else if(id==='granny'){
        dot('#aa8059',s*.205,1.6,-.08,.078,.23,.075,-s*.23);
        dot(fur,s*.49,1.33,0,.205,.09,.11,-s*.34);
        dot(pink,s*.51,1.32,.08,.13,.047,.035,-s*.34);
      }else if(['cat','squirrel','pigchef','owl'].includes(id)){
        dot(fur,s*.325,1.48,-.025,.137,.22,.117,-s*.43);
        if(!owl)dot(pink,s*.334,1.52,.068,.071,.118,.046,-s*.43);
      }
    });
    dot(fur,0,1.18,0,.515,frog?.335:.437,.436);
    if(id==='granny')dot(white,0,.884,.31,.103,.178,.077);
    if(id==='cat')for(let i=-1;i<=1;i++)dot('#714129',i*.123,1.49,.285,.037,.096,.045,i*.24);
    if(id==='pangolin')for(let i=-2;i<=2;i++)dot('#996539',i*.144,1.54-i*i*.021,.145,.101,.082,.111);
    if(id==='pigchef'){
      dot(white,0,1.59,0,.277,.14,.26);
      for(let i=-1;i<=1;i++)dot(white,i*.17,1.74-i*i*.054,0,.171,.15,.19);
    }
    if(['dog','otter','cat'].includes(id)){
      dot(cl,0,1.54,0,.35,.141,.34);
      dot(cl,0,1.49,.27,.36,.042,.258);
    }
    if(!owl&&!frog)dot(cream,0,1.051,.349,id==='pangolin'?.172:.248,.15,id==='pangolin'?.32:.126);
    pair(s=>{
      if(owl)dot(cream,s*.194,1.21,.318,.224,.25,.116);
      if(frog)dot(fur,s*.26,1.416,.106,.185,.19,.175);
      if(id==='cat')for(let i=0;i<2;i++)dot('#72472c',s*(.38+i*.052),1.25-i*.105,.274-i*.057,.049,.044,.026);
      const x=s*(frog?.26:owl?.193:.202), y=frog?1.425:1.225, z=frog?.263:owl?.422:.405;
      if(id==='bear'){
        dot('#c99249',x,y,z-.014,.148,.146,.036);
        dot(cream,x,y,z,.131,.129,.038);
      }
      const r=owl?.108:.059;
      dot(ink,x,y,z+.037,r,r*1.16,.046);
      dot(white,x-.017,y+.028,z+.08,r*.36,r*.36,.012);
      dot(pink,s*.309,1.087,.35,.066,.035,.025);
    });
    if(id==='pigchef'){
      dot(pink,0,1.074,.454,.162,.108,.073);
      pair(s=>dot('#9c5550',s*.059,1.078,.522,.022,.036,.014));
    }else if(owl)dot('#efa83f',0,1.083,.441,.072,.103,.097);
    else {
      const z=id==='pangolin'?.67:frog?.439:.48;
      if(!frog)dot(ink,0,1.104,z,.06,.04,.034);
      pair(s=>dot(ink,s*.032,1.024,z-.005,.04,.011,.012,s*.31));
    }
    return list;
  }

  // 把身體、五官和配件合成一個網格，每位居民只需畫一次。
  function model(id, classic = false) {
    const unit=new THREE.SphereGeometry(1,16,10), positions=[], normals=[], colors=[], indices=[], strideOffsets=[];
    for(const {color,x,y,z,w,h,d,angle,stride} of parts(id,classic)){
      const piece=unit.clone().scale(w,h,d).rotateZ(angle).translate(x,y,z);
      const offset=positions.length/3, tint=new THREE.Color(color);
      positions.push(...piece.attributes.position.array);
      normals.push(...piece.attributes.normal.array);
      for(let i=0;i<piece.attributes.position.count;i++){
        colors.push(tint.r,tint.g,tint.b);
        if(!classic)strideOffsets.push(0,0,stride);
      }
      for(const i of piece.index.array)indices.push(offset+i);
    }
    const geometry=new THREE.BufferGeometry().setIndex(indices)
      .setAttribute('position',new THREE.BufferAttribute(new Float32Array(positions),3))
      .setAttribute('normal',new THREE.BufferAttribute(new Float32Array(normals),3))
      .setAttribute('color',new THREE.BufferAttribute(new Float32Array(colors),3));
    if(!classic){
      geometry.morphAttributes.position=[new THREE.BufferAttribute(new Float32Array(strideOffsets),3)];
      geometry.morphTargetsRelative=true;
    }
    return geometry;
  }
  const portraits=new Map();
  function portrait(id) {
    return portraits.get(id) || (profile(id)?npc(id,{mood:'happy'}):eelPic(T.eel));
  }
  // 頭像沿用原版服裝與姿勢，與街上會走動的模型共用五官和身形。
  function preparePortraits(renderer,residents){
    if(portraits.size===ids.length)return;
    const G=THREE, scene=new G.Scene(), cam=new G.OrthographicCamera(0,8.8,6.6,0,.1,20);
    cam.position.z=8;
    const sun=new G.DirectionalLight(0xfff4dd,2);
    sun.position.set(-3,5,4);
    scene.add(sun,new G.HemisphereLight(0xfffaff,0xffdeb8,2));
    const meshes=residents.map(({id,a},i)=>{
      const mesh=new G.Mesh(model(id,true),a.material);
      mesh.rotation.set(.12,-.21,0);
      mesh.position.set(1.1+2.2*(i%4),.11+2.2*Math.floor(i/4),0);
      scene.add(mesh);
      return mesh;
    });
    const size=192, target=new G.WebGLRenderTarget(size*4,size*3);
    target.texture.colorSpace=G.SRGBColorSpace;
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=size;
    const ctx=canvas.getContext('2d'), frame=ctx.createImageData(size,size);
    const pixels=new Uint8Array(size*size*4);
    const previous=renderer.getRenderTarget(), alpha=renderer.getClearAlpha();
    try{
      renderer.setRenderTarget(target);
      renderer.setClearAlpha(0);
      renderer.render(scene,cam);
      residents.forEach(({id},i)=>{
        renderer.readRenderTargetPixels(target,size*(i%4),size*Math.floor(i/4),size,size,pixels);
        for(let y=0;y<size;y++)frame.data.set(pixels.subarray(y*size*4,(y+1)*size*4),(size-1-y)*size*4);
        ctx.putImageData(frame,0,0);
        portraits.set(id,svg(size,size,`<image width="${size}" height="${size}" href="${canvas.toDataURL()}"/>`,0));
      });
    }finally{
      renderer.setRenderTarget(previous);
      renderer.setClearAlpha(alpha);
      target.dispose();
      for(const mesh of meshes)mesh.geometry.dispose();
    }
  }
  const speaker = id => ({ n:name(id), pic:portrait(id) });
  // 住進孩子蓋的房子時，用孩子取的名字；還沒取名就叫「某某的家」。
  function title(key) {
    if (!key.startsWith('resident-')) return null;
    const id=key.slice(9), house=PAGE.home.rules.homeOf(T.village,id);
    return house ? T.signs?.[house] ? Places.name(house) : name(id)+'的家' : name(id)+'的小屋';
  }
  const chats=new Map();
  async function givePresent(id,onGift) {
    const bag=Object.keys(T.bag).filter(k=>Object.hasOwn(ITEM,k)&&has(k)>0);
    if(!bag.length)return talk(speaker(id),'背包空空的也沒關係，來找我聊天就很開心了！');
    const index=await choose('想送給'+name(id)+'什麼？',bag.map(k=>({
      pic:'<span class="rh-choice">'+ITEM[k].ic+'</span>',t:ITEM[k].n,sub:'× '+has(k)
    })),{w:900});
    if(index<0)return;
    const item=bag[index], label=plain(ITEM[item].n);
    if(await talk(null,'把「'+label+'」送給'+name(id)+'嗎？',['送出去','先不要']))return;
    if(!take(item))return toast('背包裡已經沒有這件禮物。');
    receive(id,item);
    saveNow();
    onGift?.(item);
    SND.ok();
    return talk(speaker(id),'哇，是「'+label+'」！謝謝你，我要把它放在家裡的架子上。');
  }
  async function sayHello(id,site,opening,onGift) {
    const lines=PAGE.town.rules.FOLK[id].p;
    const greeting=opening || (site===profile(id)[3]?profile(id)[4]:'見到你真好，今天想聊什麼？');
    const choice=await talk(speaker(id),greeting,['聊聊天','送禮物','下次再聊']);
    if(choice===1)return givePresent(id,onGift);
    if(choice===0){
      const i=chats.get(id)??(T.day+ids.indexOf(id))%lines.length;
      chats.set(id,(i+1)%lines.length);
      return talk(speaker(id),lines[i]);
    }
  }
  function greet(host, site) {
    const here = [...current].filter(([id,p])=>profile(id)&&p.site===site&&p.inside);
    if (!here.length) return;
    const row = el('<div class="rh-greetings row"></div>',host);
    for (const [id] of here) tap(el(btn(name(id),'w rh-greet',portrait(id)),row),()=>sayHello(id,site));
  }
  function init() {
    if (T.residentHomes && typeof T.residentHomes==='object' && !Array.isArray(T.residentHomes)) return;
    T.residentHomes={};
    for (const gift of T.publicTown?.letters || []) {
      if (profile(gift?.to) && Object.hasOwn(ITEM,gift.item)) receive(gift.to,gift.item);
    }
  }
  function room(id) {
    const old = T.residentHomes[id];
    if (old && typeof old==='object'&&!Array.isArray(old)) return old;
    return T.residentHomes[id]={};
  }
  function receive(to,item) {
    if (!profile(to)||!Object.hasOwn(ITEM,item)) return;
    const data=room(to);
    if (!data.items || typeof data.items!=='object' || Array.isArray(data.items)) data.items={};
    const n=data.items[item];
    data.items[item]=Number.isSafeInteger(n)&&n>0?Math.min(n+1,9999):1;
  }
  const shelf = [['book','書本'],['flower','花盆'],['shell','貝殼']];
  function openHome(id) {
    if (!profile(id)) return;
    const key = homeKey(id), data=room(id);
    const w=win({t:title(key),w:840,h:620,cls:'rh-home'});
    function draw() {
      w.el.replaceChildren();
      const scene=el('<section class="rh-room"></section>',w.el);
      scene.style.setProperty('--room-color',tone(id));
      if (current.get(id)?.site===key && current.get(id).inside) {
        tap(el(`<button class="rh-host" data-resident="${id}">${portrait(id)}<b>${zh(name(id))}</b></button>`,scene),()=>{
          const gift=gifts.at(-1);
          const greeting=Object.keys(data.items||{}).length?'你送我的禮物就擺在這裡。看到它就想到你！':
            gift?'你送我的「'+gift.n+'」，我放在架上了。看到它就想到你！':null;
          sayHello(id,key,greeting,refreshItems);
        });
      } else el('<p class="rh-note">'+zh('主人出門了，仍可以看看小屋。')+'</p>',scene);
      const cabinet=el('<div class="rh-cabinet"></div>',scene);
      const gifts=(T.workshop?.gifts||[]).filter(g=>g?.to===id && g.item && typeof g.n==='string');
      const inspect=(pic,label,detail,parent=cabinet)=>{
        const button=el(btn(label,'w rh-object',pic),parent);
        tap(button,()=>{SND.soft();button.animate([{opacity:.6},{opacity:1}],240);toast(detail);});
      };
      for (const [i,[symbol,label]] of shelf.entries()) {
        inspect(ITEM[symbol]?.ic || ICN[symbol] || ICN.star,label,data.placed?.includes(i)?'已經放回架上了。':'幫忙把它放在架上吧！');
      }
      for (const gift of gifts) {
        let pic=ICN.gift;
        try { pic=Workshop.picture(gift.item)||pic; } catch {}
        inspect(pic,gift.n,'這是你送給'+name(id)+'的禮物。');
      }
      const presents=el('<div style="display:contents"></div>',cabinet);
      function refreshItems(){
        presents.replaceChildren();
        for(const [item,count] of Object.entries(data.items||{})){
          if(!Object.hasOwn(ITEM,item)||!Number.isSafeInteger(count)||count<=0)continue;
          inspect(ITEM[item].ic,plain(ITEM[item].n)+' × '+count,'這是你送給'+name(id)+'的禮物。',presents);
        }
      }
      refreshItems();
      tap(el(btn('整理小屋','g rh-tidy'),w.el),tidy);
    }
    function tidy() {
      const list=el('<div class="rh-task"></div>',w.el);
      $('.rh-tidy',w.el).remove();
      const placed=Array.isArray(data.placed)?data.placed.filter(i=>Number.isInteger(i)&&i>=0&&i<shelf.length):[];
      if (placed.length===shelf.length) placed.length=0;
      const target=()=>[(ids.indexOf(id)+T.day)%3,(ids.indexOf(id)+T.day+1)%3,(ids.indexOf(id)+T.day+2)%3].find(i=>!placed.includes(i));
      function show(){
        list.replaceChildren();
        const wanted=target();
        if(wanted===undefined){
          el('<p>'+zh('都放好了！')+'</p>',list);
          tap(el(btn('看看架子','g'),list),draw);
          return;
        }
        const p=el('<p>'+zh('下一件放上架的是'+shelf[wanted][1]+'。')+'</p>',list);
        shelf.forEach(([,label],i)=>{
          if(placed.includes(i))return;
          tap(el(btn(label,'w rh-sort'),list),()=>{
            if(i!==wanted){SND.soft();p.innerHTML=zh('再看看架子要放哪一件。');return;}
            placed.push(i); data.placed=placed; saveNow(); SND.ok(); show();
          });
        });
      }
      show();
    }
    draw();
  }
  return { ids, profile, name, tone, title, homeKey, at, greet, speaker, sayHello, model, preparePortraits, portrait, openHome, init, receive };
})();
