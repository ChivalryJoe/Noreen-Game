'use strict';
// 手作棚共用原來的手作桌、背包和穿戴紀錄。其他作品只存手勢和配色，圖在本機重畫。
const Workshop = (() => {
  const benches = {
    dye: ['染布', 'gradient', 'bandana', 'print'],
    knit: ['編織', 'scarf', 'beanie', 'rug', 'doll'],
    press: ['壓花', 'bookmark', 'card', 'crown', 'pendant'],
    beads: ['串珠', 'beads', 'bracelet', 'chime'],
    wood: ['木工', 'windmill', 'birdhouse', 'sign', 'stool'],
    clay: ['陶藝', 'pinch', 'vase', 'bowl', 'pot'],
    paper: ['紙藝', 'fold', 'cut', 'lantern', 'popup'],
    nature: ['自然素材', 'cone', 'shell', 'frame']
  };
  // 每次操作的起點、方向和建議落點，與繪圖共用同一個 200 × 200 平面。
  const move=(tip,x0,y0,x1,y1,ms=0)=>({tip,x0,y0,x1,y1,ms});
  const knot=move('從上往下穿過小孔，把線拉緊。',100,13,100,52);
  const wood=move('把木棒從地面往上立起來。',100,182,100,84);
  const clay=move('手指從側面往中間推，把土擠到轉輪中心。',158,139,102,139);
  const projects = {
    bandana:['綁染領巾'], scarf:['圍巾'], beanie:['毛帽'], card:['卡片'], crown:['花圈'], beads:['項鍊'],
    gradient:['漸層染','直染 橫染 斜染',
      move('把布的上半部拉進染料。',100,16,100,68),
      move('換一色，從另一邊往回染。',100,184,100,137),
      move('在兩色中間慢慢推開染料。',38,100,162,100)],
    print:['拓印','樹葉 雛菊 貝殼',
      move('從一邊刷到另一邊，先染底色。',28,65,172,65),
      move('拿起左邊的材料，在布上壓出花紋。',16,100,70,72),
      move('換個顏色，再從左邊拿一次。',16,100,127,123)],
    rug:['地毯','條紋 波浪 方格',
      ...Array.from({length:5},(_,k)=>move(k%2?'從右往左，把毛線穿回去。':'從左往右，穿過直立的線。',k%2?174:26,50+k*25,k%2?26:174,50+k*25))],
    doll:['毛線玩偶','兔子 小熊 小貓',
      move('沿著線從左往右繞出身體。',56,138,144,138),
      move('反方向繞出圓圓的頭。',151,86,49,86),
      move('往上拉出兩隻耳朵。',75,61,63,19),
      move('從脖子左邊開始，縫一條圍巾。',61,117,140,117)],
    bookmark:['書籤','長條 魚尾 羽毛',knot,
      move('從左邊拿一朵花，放在書籤上。',20,76,104,83),
      move('再拿一片葉子，排在花朵旁。',20,134,94,127),
      move('由上往下壓平，讓花和葉子貼好。',100,57,100,163)],
    pendant:['透明裝飾','圓形 愛心 水滴',knot,
      move('從左邊拿一朵花，放進吊飾。',18,87,86,97),
      move('再放一朵不同顏色的花。',18,128,110,130),
      move('從上往下蓋好透明的外層。',100,53,100,157)],
    bracelet:['手環','圓珠 星星 花朵',...Array.from({length:6},(_,k)=>{
      const angle=k*Math.PI/3;
      return move('從中間拿一顆珠子，推到線上。',100,100,Math.round(100+62*Math.cos(angle)),Math.round(100+62*Math.sin(angle)));
    })],
    chime:['風鈴','小鐘 星星 貝殼',
      move('從左往右，把竹片掛好。',40,60,160,60),
      ...[55,100,145].map(x=>move('從竹片往下拉，決定線要多長。',x,63,x,x===100?160:131))],
    windmill:['風車','三角 花瓣 木片',wood,
      move('從中心往上拉，裝一對葉片。',100,84,100,25),
      move('從中心往右拉，裝上另一對。',100,84,160,84)],
    birdhouse:['鳥屋','山形 圓頂 平頂',
      move('從下往上排好牆上的木板。',100,165,100,76),
      move('把屋頂中間向上拉高。',100,79,100,24),
      move('沿著木板往下鑽，開一個圓洞。',98,83,98,114)],
    sign:['木牌','路標 小雲 葉子',wood,
      move('拖開木板，決定木牌的寬度。',100,78,162,78),
      move('用手指在木牌上畫出記號。',65,86,135,74)],
    stool:['小家具','木椅 長椅 圓凳',
      move('從椅腳底部往上拉，決定高度。',59,178,59,105),
      move('把椅面往右推開。',100,106,159,106),
      move('往上裝好椅背。',100,103,100,45)],
    pinch:['捏陶','小碗 花口 雙耳',clay,
      move('手指從土的中間往下壓出洞。',100,102,100,149),
      move('向外推，捏出碗口。',106,113,158,93)],
    vase:['轉輪做陶瓶','長頸 圓身 細腰',clay,
      move('跟著轉輪，沿右邊慢慢往上拉。',139,141,128,46,900),
      move('慢慢向內收，調整瓶口大小。',149,50,119,50,550)],
    bowl:['上釉','茶碗 深碗 淺盤',clay,
      move('把陶土往外拉開，做出碗口。',107,107,165,84),
      move('從碗口往下刷，讓釉流下來。',94,85,94,136)],
    pot:['彩繪花盆','方盆 圓盆 高盆',clay,
      move('沿著外側往上拉高花盆。',141,151,159,68,680),
      move('用手指在花盆上畫出一條花紋。',67,118,133,118)],
    fold:['摺紙','帆船 小魚 小鳥',
      move('抓住紙角往對面摺。可以選左邊或右邊。',31,169,169,31),
      move('從下面往上摺，調整摺線。',101,168,101,97),
      move('把紙角往旁邊摺出形狀。',99,92,155,92)],
    cut:['剪紙','雙面 四面 八面',
      move('從紙的一側往另一側拉，可以往左或往右對摺。',175,100,29,100),
      move('從摺線往裡剪，沿手指的路線留下花樣。',100,66,68,82),
      move('換個位置再剪一次，打開紙。',100,126,57,146)],
    lantern:['燈籠','圓燈 長燈 六角',
      move('從上往下剪出一排開口。',74,44,74,143),
      move('往外拉開，讓燈籠鼓起來。',100,91,167,91),
      move('從底部往下拉出彩色的線。',100,143,100,186)],
    popup:['立體卡片','花園 星光 蝴蝶',
      move('把卡片往上翻開。',100,174,100,32),
      move('從摺線往上拉出一座小山。',100,125,100,74),
      move('沿著小山往上拉出裝飾。',100,103,90,43)],
    cone:['松果動物','小熊 小兔 小鳥',
      move('把松果從下面移到中間。',101,171,101,111),
      move('把右邊的材料拉到頭頂，做一對耳朵或翅膀。',179,53,128,42),
      move('從左邊拿一顆種子，做出鼻子或鳥嘴。',18,78,100,76)],
    shell:['貝殼畫','沙灘 海底 天空',
      move('從左往右畫出海岸線。',24,92,176,105),
      ...[62,101,143].map((x,j)=>move('從下面拿貝殼，排在畫裡。',100,183,x,j===1?84:131))],
    frame:['樹枝相框','方形 屋頂 菱形',
      move('沿相框的左邊排好樹枝。',32,166,32,34),
      move('把樹枝從左往右放上去。',32,34,168,34),
      move('從左上角繞一條繩子綁緊。',21,19,47,49),
      move('在另一邊也把繩子綁好。',149,149,179,179)]
  };

  const palette = ['#ee7566','#f4ad52','#ffda66','#9cca6b','#45ad9e','#69bce1','#997ad0','#f197be','#ae7548','#fff6dd'];
  const supplies = ['cloth','wool','flower','shell','bead','button','cone','feather','ribbon'];
  const workbench=kind=>Object.keys(benches).find(key=>benches[key].indexOf(kind)>0);
  const kindOf = i => i.kind || i.type;
  const title = i => i.n || CRAFT_N[i.type] || projects[i.kind]?.[0];
  const sheep = () => T.ranch?.A?.find(a=>a.sp==='sheep' && !a.away && !a.gone);
  const wearer = () => T.workshop.sheepId ? T.ranch?.A?.find(a=>a.sp==='sheep' && a.id===T.workshop.sheepId) : sheep();
  const stock = () => [...T.craft, ...T.workshop.works];
  const colors = i => i.kind ? i.steps.map(p=>p.c) : i.c || [];
  const basePicture = i => !i.kind ? craftIcon(i) : i.style==null ? draw(i.kind,i.steps,i.extra) : wrap(figure(i.kind,i.steps,i.style,false),i.extra);
  const picture = i => i.finish ? WorkshopFinish.decorate(basePicture(i),i.finish) : basePicture(i);
  const slots = {field:'田邊',sheep:'小羊',display:'展示區'};
  function init() {
    const w = T.workshop ||= {};
    if(!Array.isArray(w.works)) w.works=[];
    if(!Array.isArray(w.gifts)) w.gifts=[];
    if(!w.drafts || typeof w.drafts!=='object') w.drafts={};
    if(!w.placed || typeof w.placed!=='object') w.placed={};
  }
  function current(slot) {
    const id=T.workshop.placed[slot];
    if(!id) return null;
    if(slot==='sheep' && T.wear[wearer()?.id]?.neck?.id!==id) return null;
    return stock().find(i=>i.id===id) || null;
  }
  function placement(slot) {
    const i=current(slot);
    if(!i || slot==='sheep' && (wearer()?.gone || wearer()?.away)) return null;
    const cs=colors(i);
    return {kind:kindOf(i),name:title(i),style:i.style,span:span(i.steps?.[1]),color:cs[0],colors:cs,svg:picture(i)};
  }
  function place(slot,i) {
    if(!stock().includes(i)) return;
    const undo=current(slot)===i;
    if(slot==='field' && i.kind!=='windmill') return;
    if(slot==='sheep') {
      const previous=wearer(), a=undo?previous:sheep();
      if(!a || i.type!=='scarf') return;
      // 羊可能去旅行，或已在牧場換過飾品。只收回這個展示位置原本戴的那一件。
      if(previous && current('sheep')) delete T.wear[previous.id].neck;
      if(undo) delete T.workshop.sheepId;
      else {
        wearOn(a.id,i);
        T.workshop.sheepId=a.id;
      }
    }
    if(undo) delete T.workshop.placed[slot];
    else T.workshop.placed[slot]=i.id;
    saveNow();
    SND.ok();
  }

  // 所有工作臺都用 200 × 200 座標。每個工具保留落點與拖動的終點。
  const many = (n,f) => Array.from({length:n},(_,k)=>f(k)).join('');
  const at = (x,y,s,angle=0) => `<g transform="translate(${x} ${y}) rotate(${angle})">${s}</g>`;
  const rect = (x,y,w,h,c,r=5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const oval = (x,y,r,h,c) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" fill="${c}"/>`;
  const path = (d,c='none') => `<path d="${d}" fill="${c}"/>`;
  const flower = c => many(5,k=>at(0,0,oval(0,-8,6,7,c),72*k))+oval(0,0,5,5,'#ffda66');
  const leaf = c => path('M-13 12Q-15 -13 14 -14Q14 13 -13 12Z',c)+path('M-13 12L8 -8M-1 0V-6M-6 5H2');
  const face = (x,y) => at(x,y,oval(-13,0,3,4,INK)+oval(13,0,3,4,INK)+path('M-4 7Q0 13 4 7M-2 5H2L0 7Z',INK));
  const shell = c => path('M0 12L-15 -3Q-14 -11 -8 -10Q0 -18 8 -10Q14 -11 15 -3Z',c)+path('M-8 -10L0 12L8 -10M0 -12V12');
  function draw(kind,P,extra) {
    const id=aid(), n=P.length, [p,q,r]=P;
    const a=p?.c||'#efe1c8', b=q?.c||'#fcf1dc', c=r?.c||'#fff7e6';
    const width=clamp(Math.round(Math.abs((q?.x??160)-100)),28,74);
    const marks=(start,tool,left=40,top=40,right=160,bottom=160) => P.slice(start).map((m,k)=>
      at(clamp(m.x,left,right),clamp(m.y,top,bottom),tool(m.c,k),m.x-100)).join('');
    let s='';
    switch(kind) {
      case 'gradient': {
        const mid=clamp(r?.y||100,20,180)/200;
        s=`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${p?.x??100}" y1="${p?.y??25}" x2="${q?.x??100}" y2="${q?.y??170}"><stop stop-color="${a}"/><stop offset="${mid}" stop-color="${c}"/><stop offset="1" stop-color="${b}"/></linearGradient>`+
          rect(25,24,150,152,'url(#'+id+')')+'<g stroke-dasharray="3 5">'+rect(32,31,136,138,'none')+'</g>'+marks(3,flower);
        break;
      }
      case 'print': s=rect(25,24,150,152,a)+marks(1,leaf);break;
      case 'bookmark': s=path('M68 45L100 26L132 45V183L100 166L68 183Z',a)+path('M100 48Q96 16 122 12')+oval(100,48,5,5,b)+marks(1,flower,84,68,116,150);break;
      case 'pendant': s=path('M100 48C50 -7 150 -7 100 48')+`<g fill-opacity=".45">${oval(100,112,70,70,a)}</g>`+path('M48 100Q55 72 73 68')+marks(1,flower,65,75,135,148);break;
      case 'rug': {
        const rows=Math.max(3,n), h=126/rows;
        s=many(14,k=>path(`M${35+10*k} 24v152`))+rect(24,36,152,128,'#f1dec4')+
          P.map((m,k)=>at(25,37+k*h,rect(0,0,150,h,m.c,2)+many(10,j=>path(`M${j*15+2} ${h*.35}l5 ${h*.3}l5 -${h*.3}`)))).join('');
        break;
      }
      case 'doll': {
        const h=clamp(77-(q?.y||40),18,32);
        s=(q?oval(77,49,14,h,b)+oval(123,49,14,h,b):'')+oval(100,136,39,43,a)+oval(60,133,13,16,a)+oval(140,133,13,16,a)+oval(100,87,50,39,a)+face(100,86)+(r?rect(116,120,15,40,c)+rect(59,114,82,17,c):'')+marks(3,flower,76,130,124,155);
        break;
      }
      case 'bracelet':
        s=oval(100,100,65,65,'none')+P.map((m,k)=>{
          const turn=Math.atan2(m.y-100,m.x-100)*180/Math.PI;
          return at(100,100,oval(64,0,15,15,m.c)+oval(61,-4,3,3,'white'),turn+15*k);
        }).join('');break;
      case 'chime':
        s=path('M100 24V10M28 70Q100 -24 172 70Z',a)+P.slice(1).map(m=>{
          const h=clamp(m.y-70,36,98);
          return at(clamp(m.x,36,164),70,path(`M0 0v${h}`)+oval(0,h-16,8,8,m.c)+path(`M-12 ${h+6}q12 -28 24 0Z`,m.c)+oval(0,h+7,4,4,'#ffd967'));
        }).join('');break;
      case 'windmill': {
        const l=clamp(Math.round(Math.hypot((q?.x??155)-100,(q?.y??70)-83)),45,74);
        const blade = (color,k) => at(0,0,path(`M0 0L-8 -${l}L26 -${l-12}Z`,color)+path(`M0 0L-8 -${l}L7 -${l-30}Z`,'#fff3cc'),k*90);
        s=rect(94,80,12,111,a)+`<g transform="translate(100 84)"><g class="ws-blades">${q?blade(b,0)+blade(b,2):''}${r?blade(c,1)+blade(c,3):''}${oval(0,0,11,11,a)}</g></g>`+marks(3,flower,100,115,100,170);
        break;
      }
      case 'birdhouse': s=rect(44,68,112,100,a)+rect(30,163,140,12,a)+(q?path(`M25 75L100 ${clamp(q.y,12,52)}L175 75Z`,b):'')+(r?oval(clamp(r.x,72,128),110,21,21,INK)+rect(87,139,26,8,c):'')+marks(3,flower,60,87,140,147);break;
      case 'sign': s=rect(94,60,12,125,a)+(q?rect(90-width,44,20+2*width,83,b):'')+marks(2,flower,106-width,60,94+width,110);break;
      case 'stool': s=rect(55,108,14,73,a)+rect(131,108,14,73,a)+(q?rect(78-width,98,44+2*width,19,b):'')+(r?rect(55,49,9,48,a)+rect(136,49,9,48,a)+rect(43,clamp(r.y,12,46),114,45,c):'')+marks(3,flower,68,46,132,60);break;
      default: s=other(kind,P,a,b,c,width,marks);
    }
    if(extra && supplies.includes(extra)) s+=`<g transform="translate(131 127) scale(.84)">${ITEM[extra].ic.replace('<svg ','<svg x="0" y="0" ').replace('width="100%" height="100%"','width="48" height="48"')}</g>`;
    return svg(200,200,s,2.7);
  }

  function other(kind,P,a,b,c,w,marks) {
    const [,q,r]=P;
    if(['pinch','vase','bowl','pot'].includes(kind)) {
      if(!q) return oval(100,134,60,40,a);
      const vase=kind==='vase',pot=kind==='pot';
      const y=vase?clamp(q.y,24,85):72;
      const rim=vase?clamp(Math.abs((r?.x??130)-100),14,38):Math.max(pot?52:36,w);
      const side=pot?'L140 167H60Z':vase?
        `C${100+rim} 100 183 115 136 173H64C17 115 ${100-rim} 100 ${100-rim} ${y}Z`:
        `Q${100+rim} 167 119 167H81Q${100-rim} 167 ${100-rim} ${y}Z`;
      const glaze=kind==='bowl'&&r?clamp(r.y-80,16,67):0;
      return path(`M${100-rim} ${y}H${100+rim}${side}`,kind==='pinch'&&r?c:a)+
        (glaze?path(`M${100-rim} 72H${100+rim}L${95+rim} 99Q100 ${99+glaze} ${105-rim} 99Z`,c):'')+
        oval(100,y,rim,14,vase?c:b)+oval(100,y,rim-8,8,'#875d45')+
        (vase?path('M60 132Q100 148 140 132M62 145Q100 159 138 145'):'')+
        marks(pot?2:3,flower,78,114,122,140);
    }
    switch(kind) {
      case 'fold':
        return !q?rect(28,28,144,144,a):path('M14 116H186L148 159H52Z',a)+
          path(`M89 116V${clamp(q.y,21,72)}L24 116Z`,b)+(r?path(`M99 116V28L${clamp(r.x,125,180)} 116Z`,c):'')+marks(3,flower,62,136,138,136);
      case 'cut':
        return rect(20,20,160,160,a)+path('M100 20V180')+P.slice(1).map(m=>{
          const dx=clamp(Math.abs(100-m.x),14,65), y=clamp(m.y,38,162);
          return [-1,1].map(d=>at(100+d*dx,y,path('M0 -14L11 0L0 14L-11 0Z','#fffaf0'),d*(m.x-100))).join('');
        }).join('');
      case 'lantern': {
        const h=clamp(r?.y??174,160,188);
        return !q?rect(40,40,120,116,a):path('M70 39Q100 -13 130 39')+oval(100,91,w,57,a)+oval(100,91,w*.62,57,b)+oval(100,91,w*.32,57,a)+
          rect(70,30,60,13,'#b67645')+rect(70,140,60,13,'#b67645')+
          (r?many(5,k=>rect(85+k*6,154,6,h-150,c,2)):'')+marks(3,flower,82,68,118,115);
      }
      case 'popup':
        return path('M34 27H166V118L188 174H12L34 118Z',a)+path('M34 118H166')+
          (q?path(`M45 130L100 ${clamp(q.y,60,100)}L155 130Z`,b):'')+
          P.slice(2).map(m=>at(clamp(m.x,53,147),128,path(`M0 0V-${clamp(128-m.y,29,87)}`)+at(0,-clamp(128-m.y,29,87),flower(m.c)))).join('');
      case 'cone':
        return oval(100,115,48,67,a)+many(4,k=>at(64,98+17*k,path('M0 0q12 19 24 0q12 19 24 0q12 19 24 0')))+
          (q?oval(100-w*.6,47,16,18,b)+oval(100+w*.6,47,16,18,b)+oval(100,72,44,35,b):'')+
          (r?face(100,68)+oval(100,73,5,3,c):'')+marks(3,flower,66,96,134,152);
      case 'shell':
        return rect(20,24,160,150,'#b7e0e5')+path('M20 89Q60 58 100 90T180 88V174H20Z',a)+marks(1,shell,39,47,161,156);
      case 'frame':
        return rect(25,16,15,169,a)+rect(160,16,15,169,a)+(q?rect(14,25,172,15,b)+rect(14,160,172,15,b)+many(4,k=>at(k%2?168:32,k>1?168:32,path('M-9 -9L9 9M-9 9L9 -9'))):'')+
          P.slice(2).map(m=>{
            const x=clamp(m.x,32,168),y=clamp(m.y,32,168);
            return Math.abs(100-x)>Math.abs(100-y)?at(x<100?32:168,y,flower(m.c)):at(x,y<100?32:168,flower(m.c));
          }).join('');
    }
  }

  // 舊版只存落點。新版作品另存造型與每次手指移動的折線，不用猜舊作品的形狀。
  const points = p => p.trail.map(([x,y],k)=>(k?'L':'M')+x+' '+y).join('');
  const stroke = (d,c,w) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none"/>`;
  const star = c => path('M0 -15L5 -5L16 -4L8 4L10 15L0 9L-10 15L-8 4L-16 -4L-5 -5Z',c);
  const circle = c => oval(0,0,11,11,c)+oval(-3,-4,2,2,'#fff');
  const pip = (m,f=flower) => at(m.x,m.y,f(m.c),m.x-100);
  const line = (x,y,X,Y)=>`M${x} ${y}L${X} ${Y}`;
  const span = m=>m?.from?clamp(Math.hypot(m.x-100,m.y-84)/59,.72,1.17):1;
  const group = (s,t) => `<g transform="${t}">${s}</g>`;
  const wrap = (s,extra) => {
    if(extra && supplies.includes(extra)) s+=`<g transform="translate(131 127) scale(.84)">${ITEM[extra].ic.replace('<svg ','<svg x="0" y="0" ').replace('width="100%" height="100%"','width="48" height="48"')}</g>`;
    return svg(200,200,s,2.7);
  };
  function figure(kind,P,v,editing) {
    const [p,q,r,t]=P, n=P.length;
    const a=p?.c||'#ecd3b5', b=q?.c||'#ffefdc', c=r?.c||'#ee8273';
    const w=clamp(q?.x-100||55,38,73);
    const id=aid();
    switch(kind){
      case 'gradient': {
        const start=p||{x:100,y:10}, end=q||{x:100,y:190};
        const mid=clamp(v===1?r?.x:r?.y,34,166)/200||.5;
        return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${start.x}" y1="${start.y}" x2="${end.x}" y2="${end.y}"><stop stop-color="${a}"/><stop offset="${mid}" stop-color="${r?c:'#fff8e9'}"/><stop offset="1" stop-color="${b}"/></linearGradient>`+rect(22,22,156,156,'url(#'+id+')')+
          '<g stroke-dasharray="3 5">'+rect(29,29,142,142,'none')+'</g>';
      }
      case 'print': {
        const tool=[leaf,flower,shell][v];
        return rect(33,23,150,154,'#fffaee')+(p?rect(34,24,clamp(p.x-34,2,148),152,a):'')+P.slice(1).map(m=>pip(m,tool)).join('')+(editing&&n<3?at(16,100,tool(c)):'');
      }
      case 'rug':
        return many(15,j=>path(line(30+10*j,25,30+10*j,176)))+P.map((m,k)=>{
          const y=50+k*25, x=k%2?174:26, l=m.x-x;
          return at(x,y,rect(Math.min(0,l),-12,Math.abs(l),24,m.c,1)+
            many(8,j=>at(j*l/8,0,v===0?path(`M0 -5l${l/16} 9l${l/16} -9`):v===1?path(`M0 0q${l/32} -9 ${l/16} 0t${l/16} 0`):rect(Math.min(l/8,0),j%2?-11:0,Math.abs(l/8),11,'#ffecb9',0))));
        }).join('');
      case 'doll': {
        const h=clamp(62-(r?.y||29),18,46), head=clamp(100-(q?.x||48),40,60);
        const ball=(x,y,rx,ry,col)=>oval(x,y,rx,ry,col)+at(x,y,'<g stroke-opacity=".26">'+many(6,j=>path(`M${-rx*.65} ${(j-3)*ry*.19}q${rx*.65} ${ry*.44} ${rx*1.3} 0`))+'</g>',-18);
        const ear=v===0?oval(0,-h/3,13,h*.66,c)+oval(0,-h/3,6,h*.43,'#ffdcca'):v===1?oval(0,0,h*.5,h*.5,c)+oval(0,0,h*.27,h*.27,'#ffe4bc'):path(`M-21 17L-10 -${h*.7}L19 11Z`,c);
        return (r?at(72,54,ear,-14)+group(at(72,54,ear,-14),'translate(200 0) scale(-1 1)'):'')+
          ball(100,139,clamp((p?.x||144)-100,29,52),37,a)+oval(66,168,14,13,a)+oval(134,168,14,13,a)+
          (q?ball(100,86,head,38,b)+face(100,83)+(v===2?path('M65 87l-18 -4M65 92l-18 5M135 87l18 -4M135 92l18 5'):''):'')+
          (t?rect(113,122,16,33,t.c)+rect(58,111,clamp(t.x-58,3,85),17,t.c):'');
      }
      case 'bookmark': case 'pendant': {
        const card=kind==='bookmark';
        const base=card?[rect(64,37,72,145,a),path('M64 37H136V182L100 155L64 182Z',a),path('M100 37Q29 116 100 184Q176 116 100 37Z',a)][v]:
          [oval(100,109,68,68,a),path('M100 176C-46 90 72 9 100 70C128 9 246 90 100 176Z',a),path('M100 38Q-15 172 100 176Q215 172 100 38Z',a)][v];
        return `<g fill-opacity="${card?1:.55}">${base}</g>`+
          (p?path(`M100 51Q50 5 101 13L${p.x} ${p.y}`)+oval(100,51,4,4,'white'):'')+
          (q?pip(q):'')+(r?pip(r,card?leaf:flower):'')+
          (t?'<g opacity=".25">'+rect(card?73:80,55,card?12:9,clamp(t.y-55,0,86),'white')+'</g>':'')+
          (editing && p&&!t?(r?rect(card?59:32,47,card?82:136,13,'#ae7649'):q?at(19,card?132:128,(card?leaf:flower)(c)):at(19,card?76:87,flower(b))):'');
      }
      case 'bracelet': {
        const bead=[circle,star,flower][v];
        return oval(100,100,62,62,'none')+P.map(m=>pip(m,bead)).join('')+(editing&&n<6?at(100,100,bead('#f4c780')):'');
      }
      case 'chime': {
        const end=[color=>path('M-13 7Q0 -28 13 7Z',color)+oval(0,9,3,3,'gold'),star,shell][v];
        return path('M42 54L100 12L158 54')+rect(33,52,clamp((p?.x||165)-26,7,142),15,a)+
          P.slice(1).map(m=>path(line(m.from[0],64,m.x,m.y))+at(m.x,m.y,end(m.c))+oval(m.x,m.y-18,6,6,m.c)).join('');
      }
      case 'windmill': {
        const one=(m,turn)=>{
          const l=Math.round(59*span(m));
          const blade=[path(`M0 0L-9 -${l}L25 -${l-10}Z`,m.c)+path(`M0 0L-9 -${l}L7 -${l-24}Z`,'#ffe7ba'),
            path(`M0 0Q-36 -${l} 0 -${l}Q36 -${l} 0 0Z`,m.c)+path(`M0 0V-${l-8}`),
            rect(-12,-l,24,l,m.c,3)+many(4,k=>path(line(-11,-l+8+k*l/5,11,-l+8+k*l/5)))][v];
          return at(0,0,blade,turn)+at(0,0,blade,turn+180);
        };
        return rect(94,clamp(p?.y||84,74,180),12,190-clamp(p?.y||84,74,180),a)+
          `<g transform="translate(100 84)"><g class="ws-blades">${q?one(q,0):''}${r?one(r,90):''}${oval(0,0,10,10,a)}</g></g>`;
      }
      case 'birdhouse': {
        const y=clamp(q?.y||36,14,70),x=clamp(r?.x||100,72,128);
        const top=[path(`M24 77L100 ${y}L176 77Z`,b),path(`M24 77Q100 ${2*y-77} 176 77Z`,b),rect(26,y,148,83-y,b)][v];
        const wall=clamp(p?.y||74,69,158);
        return rect(29,162,142,15,a)+many(4,j=>rect(42+29*j,wall,29,166-wall,a,1))+(q?top:'')+
          (r?oval(x,109,clamp(r.y-89,7,23),clamp(r.y-89,7,23),INK)+rect(x-16,139,32,9,c):'');
      }
      case 'sign':
        return rect(94,clamp(p?.y||60,60,173),12,184-clamp(p?.y||60,60,173),a)+
          (q?at(100,80,[path(`M-${w} -34H${w-17}L${w+9} 0L${w-17} 34H-${w}Z`,b),
            path(`M-${w-13} 34Q-${w+20} 0 -${w-16} -24Q0 -58 ${w-16} -24Q${w+20} 0 ${w-13} 34Z`,b),
            path(`M-${w} 9Q-${w} -69 ${w} -19Q${w} 66 -${w} 9Z`,b)][v]):'')+
          (r?stroke(points(r),r.c,6):'');
      case 'stool': {
        const y=clamp(p?.y||106,91,130),l=clamp(w+(v===1?15:0),49,88), top=clamp(r?.y||42,14,85);
        return rect(53,y,14,180-y,a)+rect(133,y,14,180-y,a)+
          (q?(v===2?oval(100,y,l,22,b):rect(100-l,y-8,2*l,17,b)):'')+
          (r?(v===2?rect(53,top+50,94,11,c):rect(54,top,11,y-top,a)+rect(135,top,11,y-top,a)+rect(47,top,106,v?20:40,c)):'');
      }
      case 'pinch': case 'vase': case 'bowl': case 'pot': return wheel(kind,P,v,editing);
      case 'fold': case 'cut': case 'lantern': case 'popup': return paper(kind,P,v);
      default:return natural(kind,P,v,editing);
    }
  }

  function wheel(kind,P,v,editing) {
    const [p,q,r]=P, a=p?.c||'#c98562', b=q?.c||'#db9a75', c=r?.c||'#e6b47a';
    const disk=editing?at(100,171,oval(0,7,87,17,'#936544')+oval(0,0,87,17,'#ebc68f')+
      `<g transform="scale(1 .19)"><g class="ws-wheel">${many(8,j=>at(0,0,path('M43 0H81'),45*j))}</g></g>`):'';
    if(!q) return disk+oval(100,139,clamp((p?.x||152)-56,44,69),32,a)+path('M73 128Q100 116 126 128');
    // 每一層陶土依拉高當時手指的水平位置決定寬度，保留手指留下的凹凸。
    const vase=kind==='vase', pot=kind==='pot', pinch=kind==='pinch';
    const y=vase||pot ? clamp(q.y+(pot?[0,8,-16][v]:0),25,143) : pinch?clamp(94+(q.y-130)*.45,82,120):clamp(q.y+[0,-12,19][v],55,119);
    const lip=vase?clamp((r||q).x-100,12,47):pinch?clamp((r?.x||135)-100,28,70):clamp(q.x-100,34,77);
    const base=vase?[26,30,32][v]:pot?[39,34,27][v]:[26,23,45][v];
    const ring=[];
    for(let i=0;i<=16;i++){
      const t=i/16,h=Math.round(y+(167-y)*t), curve=Math.sin(Math.PI*t);
      let wide=lip*(1-t)+base*t;
      if(vase||pot){
        const node=q.trail.reduce((a,b)=>Math.abs(b[1]-h)<Math.abs(a[1]-h)?b:a);
        const bias=pot?[1,16,6][v]:[23*t,23,24*Math.cos(2*Math.PI*t)+10][v];
        wide+=curve*(bias+(node[0]-134)*.51);
      } else wide+=(v===2?7:13)*curve;
      ring.push([clamp(Math.round(wide),11,78),h]);
    }
    const profile=(side,rows)=>rows.map(([x,h])=>'L'+(100+side*x)+' '+h).join('');
    const body=path('M'+(100-lip)+' '+y+profile(1,ring)+profile(-1,ring.slice().reverse())+'Z',a);
    let detail='';
    if(vase) detail=many(5,j=>{
      const [w,h]=ring[j*3+2];
      return stroke(`M${100-w} ${h}Q100 ${h+9} ${100+w} ${h}`,b,3);
    });
    if(kind==='bowl' && r){
      const end=clamp(Math.round((r.y-y)/(167-y)*16),2,14), part=ring.slice(0,end+1), [w,h]=part[end];
      detail=path('M'+(100-lip)+' '+y+profile(1,part)+`Q100 ${Math.min(173,h+20)} ${100-w} ${h}`+profile(-1,part.reverse())+'Z',c);
    }
    if(pot && r) detail=stroke(points(r),c,6);
    const ears=pinch && v===2?oval(100-lip,y+23,17,19,c)+oval(100+lip,y+23,17,19,c):'';
    const edge=pinch&&v===1?many(9,j=>oval(100-lip+2*lip*j/8,y,9,8,c)):'';
    const light=editing?`<ellipse cx="100" cy="${y+(167-y)*.62}" rx="4" ry="6" fill="#fff7d0" stroke="none" opacity=".65"><animate attributeName="cx" values="${100-ring[10][0]+4};${96+ring[10][0]}" dur="1s" repeatCount="indefinite"/></ellipse>`:'';
    return disk+ears+body+detail+edge+oval(100,y,lip,11,pinch?c:b)+oval(100,y,lip-7,6,'#76523e')+light;
  }

  // 手指抓住的紙角從起點映到落點，摺線就是兩點的中垂線。
  function foldSheet(m,a,b) {
    const [x,y]=m.from,dx=m.x-x,dy=m.y-y,length=Math.hypot(dx,dy);
    if(length<2)return rect(26,26,148,148,a,1);
    const X=dx/length,Y=dy/length;
    const side=([u,v])=>(u-x)*X+(v-y)*Y-length/2;
    const poly=[[26,26],[174,26],[174,174],[26,174]];
    function part(sign) {
      const list=[];
      poly.forEach((p,j)=>{
        const next=poly[(j+1)%4], d=side(p), f=side(next);
        if(d*sign>=0)list.push(sign<0?[p[0]-2*d*X,p[1]-2*d*Y]:p);
        if(d*f<0)list.push(p.map((v,k)=>v+(next[k]-v)*d/(d-f)));
      });
      return list.length?path('M'+list.map(([u,v])=>Math.round(u)+' '+Math.round(v)).join('L')+'Z',sign>0?a:b):'';
    }
    return part(1)+part(-1);
  }
  function paper(kind,P,v) {
    const [p,q,r]=P,a=p?.c||'#f4bc83', b=q?.c||'#fdf1d8', c=r?.c||'#78aaca';
    if(!p) return rect(26,26,148,148,a,1);
    if(kind==='fold') {
      if(!q) return foldSheet(p,a,'#ffe2be');
      const h=clamp(q.y,48,142), x=clamp(Math.abs((r?.x||143)-100),16,80);
      const wing=clamp((r?.y||99)-75,-36,39);
      const crease=clamp(90+(p.x-p.from[0])*.09,71,129);
      const model=[
        path(`M14 117H186L151 163H47Z`,a)+path(`M${crease} 117V${h-31}L27 117Z`,b)+(r?path(`M${crease} 117V30L${100+x} ${93+wing}Z`,c):''),
        path(`M35 101L100 ${h-23}L163 101L100 157Z`,a)+path(`M100 ${h-23}L${crease} 128L129 103Z`,b)+(r?path(`M143 101L${112+x} ${54+wing}V146Z`,c):'')+oval(66,101,4,4,INK),
        path(`M20 112L100 ${h-14}L164 139H73Z`,a)+path(`M73 132L${crease} ${h-44}L136 129Z`,b)+(r?path(`M104 124L${100+x} ${68+wing}L136 141Z`,c):'')+oval(54,110,3,3,INK)
      ][v];
      return (p.from[0]>100)!==(r?.x<100)?group(model,'translate(200 0) scale(-1 1)'):model;
    }
    if(kind==='cut') {
      if(!q)return foldSheet(p,a,'#fff0df');
      const id=aid();
      const holes=P.slice(1).map(m=>{
        const slit=m.trail.map(([x,y])=>[clamp(x,25,100),clamp(y,25,175)]);
        const tail=slit[slit.length-1];
        return path('M100 '+slit[0][1]+slit.map(t=>'L'+t.join(' ')).join('')+'L100 '+(tail[1]+9)+'Z','black');
      }).join('');
      return `<mask id="${id}"><rect width="200" height="200" fill="white"/><g stroke="black">${many(2**v,j=>at(100,100,at(-100,-100,holes+group(holes,'translate(200 0) scale(-1 1)')),180*j/(2**v)))}</g></mask><g mask="url(#${id})">${rect(22,22,156,156,a,2)+path('M100 22V178')}</g>`;
    }
    if(kind==='lantern'){
      const h=clamp(r?.y||180,154,191), w=clamp((q?.x||165)-100,25,77), length=clamp(p.y-42,5,100);
      const form=j=>v===2?path(`M73 38L${100-j} 77V109L73 142H127L${100+j} 109V77L127 38Z`,j===w?a:b):v===1?rect(100-j,37,j*2,108,j===w?a:b,22):oval(100,91,j,54,j===w?a:b);
      return !q?rect(27,23,146,154,a)+many(7,j=>path(`M${39+j*20} 42v${length}`)):
        path('M70 39Q100 -12 130 39')+form(w)+form(w*.6)+form(w*.3)+rect(68,30,64,12,'#93643a')+rect(68,138,64,12,'#93643a')+
        (r?many(5,j=>rect(85+j*6,150,6,h-148,c,2)):'');
    }
    const y=clamp(p.y,19,109);
    return path(`M32 ${y}H168V120L188 174H12L32 120Z`,a)+path('M32 120H168')+
      (q?path(`M44 130L100 ${clamp(q.y,54,114)}L156 130Z`,b):'')+
      (r?path(line(100,130,r.x,r.y))+pip(r,[flower,star,color=>oval(-9,0,10,15,color)+oval(9,0,10,15,color)+oval(0,0,3,10,INK)][v]):'');
  }
  function natural(kind,P,v,editing) {
    const [p,q,r,t]=P,a=p?.c||'#b07b48',b=q?.c||'#fed793',c=r?.c||'#db8c51';
    if(kind==='shell'){
      const horizon=p?points(p):'M20 103H180';
      return rect(18,20,164,147,['#aee2ee','#70c4c3','#fae1bd'][v])+path(horizon+'L182 167H18Z',a)+
        P.slice(1).map(m=>pip(m,[shell,star,leaf][v])).join('')+
        (editing&&P.length<4?at(100,182,shell(c)):'');
    }
    if(kind==='frame') {
      const stick=(x,y,X,Y,color)=>stroke(line(x,y,X,Y),INK,15)+stroke(line(x,y,X,Y),color,10);
      const left=stick(32,166,32,clamp(p?.y||32,23,163),a)+stick(168,166,168,clamp(p?.y||32,23,163),a);
      const right=stick(32,166,clamp(q?.x||168,32,169),166,b)+
        (v===1?stick(32,32,100,10,b)+stick(100,10,168,32,b):stick(32,32,clamp(q?.x||168,32,169),32,b));
      const tie=m=>stroke(points(m),m.c,6)+stroke(line(m.x,m.from[1],m.from[0],m.y),m.c,6);
      const model=left+(q?right:'')+(r?tie(r):'')+(t?tie(t):'');
      return v===2?group(model,'translate(100 100) rotate(45) scale(.87) translate(-100 -100)'):model;
    }
    const w=clamp((q?.x||129)-100,17,45);
    const ear=[oval(0,0,15,16,b),oval(0,0,11,27,b),leaf(b)][v];
    return at(100,clamp(p?.y||122,103,143)-114,oval(0,114,45,63,a)+many(4,j=>at(-36,99+16*j,path('M0 0q12 16 24 0q12 16 24 0q12 16 24 0')))+
      (q?at(-w,v===2?109:38,ear,-18)+at(w,v===2?109:38,ear,18)+oval(0,70,43,34,b):'')+
      (r?face(0,65)+at(clamp(r.x-100,-14,14),77,v===2?path('M-10 -5H10L0 9Z',c):oval(0,0,6,4,c)):''));
  }


  function projectArt(kind,style,k){
    const steps=projects[kind].slice(2).map((g,j)=>{
      const trail=toolPath(kind,j,g,style),[x,y]=trail.at(-1);
      return {x,y,c:palette[(k+j*3)%9],from:trail[0],trail};
    });
    return wrap(figure(kind,steps,style,false));
  }
  const example=(kind,k)=>projects[kind].length===1?
    craftIcon({type:kind,c:[palette[k],palette[(k+4)%9]],pat:'stripe',deco:[]}):projectArt(kind,k%3,k);
  const button=(host,text,cls,fn,icon='')=>tap(el(btn(text,cls,icon),host),fn);
  // Convert the workbench's tool movement to ordered contact points on the artwork.
  function toolPath(kind,step,g,style){
    const a=[g.x0,g.y0], b=[g.x1,g.y1];
    const between=(t,offset=0)=>[
      Math.round(a[0]+(b[0]-a[0])*t),
      Math.round(a[1]+(b[1]-a[1])*t+offset)
    ];
    if(kind==='doll'&&step<2){
      const y=g.y0;
      return step===0?[a,[55,y-24],[98,y-37],[142,y-24],b]:[a,[140,y+24],[97,y+32],[55,y+23],b];
    }
    if(kind==='rug')return [a,...[.2,.4,.6,.8].map((t,i)=>between(t,(i%2?1:-1)*(style===1?24:19))),b];
    if(kind==='pinch'&&step===1)return [a,between(.5,8),b];
    if(kind==='frame'&&step>=2){
      const x=g.x0,y=g.y0;
      return [a,[x+26,y-5],[x+34,y+15],[x+11,y+22],b];
    }
    if(kind==='birdhouse'&&step===2)return [a,[115,86],[118,103],[105,110],[85,102],[89,86],b];
    if(kind==='lantern'&&step===0)return [a,[74,143],[94,45],[94,143],[114,45],[114,143]];
    if(kind==='print'&&step===0)return [a,[65,59],[91,104],[128,59],b];
    if(kind==='cut'&&step>0)return [a,between(.55,step===1?-11:12),b];
    return [a,b];
  }
  const pressureTime=(kind,step)=>(
    (kind==='print'&&step>0)||(kind==='bookmark'&&step===3)||(kind==='pendant'&&step===3)||
    (kind==='pinch'&&step===1)||(kind==='shell'&&step>0)
  )?360:0;
  function placementArea(kind,step,style){
    if(kind==='bracelet')return [100,100,62,62,'ring'];
    if(kind==='bookmark'&&(step===1||step===2))return [100,109,style===2?32:29,54,'field'];
    if(kind==='pendant'&&(step===1||step===2))return [100,117,44,42,'field'];
    if(kind==='shell'&&step>0)return [100,98,70,58,'field'];
    return null;
  }
  function mayPlace(area,x,y,steps){
    const [cx,cy,rx,ry,mode]=area, distance=Math.hypot((x-cx)/rx,(y-cy)/ry);
    if(mode==='field')return distance<=1;
    return Math.abs(distance-1)<.2&&steps.every(m=>Math.hypot(x-m.x,y-m.y)>20);
  }
  function toolName(kind,step){
    if(kind==='rug')return '織布梭';
    if(kind==='doll')return '毛線';
    if(kind==='cut'||kind==='lantern'&&step===0)return step||kind==='lantern'?'剪刀':'摺紙';
    if(kind==='birdhouse'&&step===2)return '木工鑽';
    if(['vase','pot','pinch','bowl'].includes(kind))return kind==='bowl'&&step===2?'釉刷':'陶土';
    if(kind==='gradient'||kind==='print')return step&&kind==='print'?'印模':'染料';
    if(kind==='bracelet'||kind==='chime')return '串線';
    if(kind==='bookmark'||kind==='pendant')return step===3?'壓板':'材料';
    if(kind==='fold'||kind==='popup')return '紙張';
    return '材料';
  }
  function heldTool(kind,step,color){
    const tool=toolName(kind,step);
    switch(tool){
      case '剪刀':return oval(-9,8,4,4,'#fff4d4')+oval(1,11,4,4,'#fff4d4')+
        path('M-6 6L12 -8L-1 6L4 -11L1 7Z','#c6d4da');
      case '織布梭':return path('M-16 0L-7 -5H7L16 0L7 5H-7Z','#b68157')+rect(-5,-2,10,4,color,1);
      case '木工鑽':return rect(-4,-11,20,8,'#c99162',2)+path('M1 -3L-4 8L-8 12L-7 7Z','#9fbdc8');
      case '釉刷':return rect(3,-12,5,13,'#a07552',2)+path('M1 -1L9 1L2 10L-4 7Z',color);
      case '印模':return rect(-10,-4,20,9,color,2)+oval(0,-7,5,4,'#dfb58b');
      case '壓板':return rect(-13,-5,26,10,'#b5825b',2)+rect(-4,-10,8,4,'#f1d1a0',1);
      case '毛線':return oval(0,0,9,7,color)+path('M-6 2Q-1 -5 6 -4M-5 4Q0 -1 8 -2M-1 7L7 3');
      case '染料':return path('M0 -9Q-13 6 0 8Q13 6 0 -9Z',color);
      case '串線':return oval(0,0,7,7,color)+oval(0,0,2,2,'#fff0d8');
      case '紙張':return path('M-8 -8H4L8 -3V8H-8Z',color)+path('M4 -8V-3H8');
      default:return oval(0,0,6,6,color);
    }
  }
  function workSound(kind,step){
    const tool=toolName(kind,step);
    if(tool==='剪刀')SND.snip();
    else if(tool==='染料'||tool==='釉刷')SND.water();
    else if(tool==='木工鑽'||tool==='陶土')SND.rub();
    else if(kind==='chime'&&step>0)SND.bell();
    else SND.pop();
  }
  function make(kind,onMade) {
    const [name,variants,...course]=projects[kind];
    if(!variants)return CRAFT.open({type:kind,done:i=>{if(i&&stock().includes(i))onMade(i);}});
    init();
    const saved=T.workshop.drafts[kind];
    const steps=saved?.steps?.slice(0,course.length)||[], choices=WorkshopFinish.palette;
    let style=saved?.style??0,color=saved?.color||choices[4],extra=saved?.extra||null;
    let finishData=saved?.finish||null,busy=false,active=null,retry='';
    function keepDraft(){
      if(steps.length)T.workshop.drafts[kind]={style,color,extra,finish:finishData,steps:steps.slice()};
      else delete T.workshop.drafts[kind];
      saveNow();
    }
    const born=performance.now();
    const box=el(`<section class="mask ws-editor" data-bench="${workbench(kind)}">
      <header>${btn('回去','w s ws-back',ICN.back)}<b>${zh(name)}</b><span class="ws-progress"></span></header>
      <div class="ws-variants"></div><div class="ws-palette"></div>
      <button class="ws-board" aria-label="${name}"></button>
      <section class="ws-tools"><div class="ws-instrument"></div><div class="ws-tip" aria-live="polite"></div>${btn('上一步','w ws-undo',ICN.back)}${btn('加材料','w ws-extra',ICN.bag)}${btn('彩繪','w ws-decorate')}${btn('做好了','g ws-finish',ICN.ok)}</section>
    </section>`,stage);
    const board=$('.ws-board',box), finish=$('.ws-finish',box), decorate=$('.ws-decorate',box);
    const paletteBox=$('.ws-palette',box), tip=$('.ws-tip',box);
    function nextGesture(){
      const next=course[steps.length];
      if(!next||kind!=='gradient'||style===0)return next;
      function direction(x,y){
        if(style===1)return [y,x];
        return [Math.round(100+(x+y-200)*.7),Math.round(100+(y-x)*.7)];
      }
      const [x0,y0]=direction(next.x0,next.y0),[x1,y1]=direction(next.x1,next.y1);
      return {...next,x0,y0,x1,y1,tip:['把布的一角拉進染料。','從相反方向染第二個顏色。','把兩色交界推開，讓顏色接在一起。'][steps.length]};
    }
    function selectColor(c){
      color=c;
      $$('.ws-color',box).forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===c));
      custom.style.borderColor=c;
    }
    choices.forEach((c,j)=>{
      const b=el('<button class="ws-color"></button>',paletteBox);
      b.style.background=c;b.dataset.c=c;b.setAttribute('aria-label',['黑色','白色','金色','銀色'][j]||CRAFT.colName(c));
      tap(b,()=>{selectColor(c);if(steps.length)keepDraft();});
    });
    const custom=button(paletteBox,'自訂','ws-custom',()=>WorkshopFinish.pickColor(color,c=>{selectColor(c);if(steps.length)keepDraft();}));
    selectColor(color);
    for(const [j,title] of variants.split(' ').entries()){
      const b=button($('.ws-variants',box),title,'ws-variant',()=>{style=j;retry='';if(steps.length)keepDraft();paint();});
      b.dataset.style=j;
      b.insertAdjacentHTML('afterbegin','<span class="ws-thumb" aria-hidden="true">'+projectArt(kind,j,2)+'</span>');
    }
    function paint(){
      const list=active?[...steps,active.mark]:steps, next=nextGesture(), ready=!next;
      const route=active?.route||(next?toolPath(kind,steps.length,next,style):[]);
      const hold=next?pressureTime(kind,steps.length):0;
      const area=next&&placementArea(kind,steps.length,style);
      const guide=next?`<g fill="none" stroke="#234c58" stroke-width="2.2" pointer-events="none">
        ${area?`<ellipse cx="${area[0]}" cy="${area[1]}" rx="${area[2]}" ry="${area[3]}" fill="${area[4]==='field'?'#d2edba':'none'}" fill-opacity=".19" stroke-dasharray="2 5"/>`:''}
        <polyline stroke-dasharray="4 4" opacity=".68" points="${route.map(p=>p.join(',')).join(' ')}"/>
        ${route.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i===0?6:3}" fill="${active&&i<active.contact?'#75b892':'#fff6d5'}"/>`).join('')}
        ${active?at(active.mark.x,active.mark.y,heldTool(kind,steps.length,color)):''}
        ${active?.held!=null&&hold?`<circle class="ws-pressure" cx="${active.mark.x}" cy="${active.mark.y}" r="10" pathLength="100" style="animation-duration:${hold}ms;animation-delay:-${Math.max(0,performance.now()-active.held)}ms"/>`:''}
        </g>`:'';
      const art=wrap(figure(kind,list,style,true),extra);
      board.innerHTML=finishData&&ready?WorkshopFinish.decorate(art,finishData):art.replace('</g></svg>',m=>guide+m);
      const wheelMark=$('.ws-wheel',board);
      if(wheelMark)wheelMark.style.animationDelay=-((performance.now()-born)/1000)+'s';
      if(active)return;
      if(next){
        for(const k of ['x0','y0','x1','y1','ms'])board.dataset[k]=next[k];
        board.dataset.route=JSON.stringify(route);
        board.dataset.hold=hold;
      }
      $('.ws-instrument',box).innerHTML=zh(ready?'作品完成':toolName(kind,steps.length));
      tip.innerHTML=zh((retry?retry+' ':'')+(next?.tip||'可以彩繪，也可以幫作品取名字。')+
        (area?' 虛線範圍內可以換位置。':'')+(hold?' 到了就按住一下。':route.length>2?' 沿著每個小點操作。':''));
      tip.classList.toggle('ws-retry',!!retry);
      $('.ws-progress',box).textContent=steps.length+' / '+course.length;
      finish.disabled=decorate.disabled=!ready;
      $('.ws-undo',box).disabled=!steps.length;
      $$('.ws-variant',box).forEach(b=>b.setAttribute('aria-pressed',+b.dataset.style===style));
    }
    const point=e=>{const r=board.getBoundingClientRect();return [clamp(Math.round((e.clientX-r.left)*200/r.width),0,200),clamp(Math.round((e.clientY-r.top)*200/r.height),0,200)];};
    board.onpointerdown=e=>{
      const g=nextGesture();if(!g||active||busy)return;
      const [x,y]=point(e);
      const mirror=!steps.length&&(kind==='fold'&&x>100||kind==='cut'&&x<100);
      const X=mirror?200-g.x0:g.x0;
      if(Math.hypot(x-X,y-g.y0)>32)return;
      const route=toolPath(kind,steps.length,g,style).map(([u,v])=>[mirror?200-u:u,v]);
      board.setPointerCapture(e.pointerId);
      retry='';
      active={id:e.pointerId,moving:0,last:e.timeStamp,route,contact:1,held:null,area:placementArea(kind,steps.length,style),mark:{x,y,c:color,from:[x,y],trail:[[x,y]]}};
      paint();
    };
    function track(e){
      if(active?.id!==e.pointerId)return;
      const [x,y]=point(e),m=active.mark,d=Math.hypot(x-m.x,y-m.y);
      const hit=active.route[active.contact];
      if(hit&&Math.hypot(x-hit[0],y-hit[1])<13)active.contact++;
      const end=active.route.at(-1);
      const inPlace=active.area?mayPlace(active.area,x,y,steps):Math.hypot(x-end[0],y-end[1])<15;
      if(inPlace&&d<6)active.held??=performance.now();
      else if(inPlace)active.held=performance.now();
      else active.held=null;
      if(d<1)return;
      active.moving+=Math.min(e.timeStamp-active.last,200,d*25);
      active.last=e.timeStamp;m.x=x;m.y=y;
      if(m.trail.length>=160)m.trail=m.trail.filter((_,i)=>i%2===0);
      m.trail.push([x,y]);
    }
    board.onpointermove=e=>{if(active?.id===e.pointerId){track(e);paint();}};
    board.onpointerup=e=>{
      if(active?.id!==e.pointerId)return;
      track(e);const a=active,m=a.mark,g=nextGesture();active=null;
      const [end,yEnd]=a.route.at(-1), dx=end-m.from[0],dy=yEnd-m.from[1],len=Math.hypot(dx,dy);
      const forward=((m.x-m.from[0])*dx+(m.y-m.from[1])*dy)/Math.max(1,len);
      const hold=pressureTime(kind,steps.length);
      const pressed=!hold||a.held!=null&&performance.now()-a.held>=hold;
      const complete=a.route.length>2?a.contact===a.route.length:forward>=Math.max(12,len*.58);
      const placed=a.area?mayPlace(a.area,m.x,m.y,steps)&&Math.hypot(m.x-m.from[0],m.y-m.from[1])>20:
        complete&&Math.hypot(m.x-end,m.y-yEnd)<(hold?16:34);
      if(placed&&a.moving>=g.ms&&pressed){
        steps.push(m);keepDraft();workSound(kind,steps.length-1);
      }else retry=!pressed?'到落點後先別放開。':g.ms&&a.moving<g.ms?'再慢一點，邊移動邊拉。':'沿著虛線試一次。';
      paint();
    };
    board.onpointercancel=e=>{if(active?.id===e.pointerId){active=null;paint();}};
    tap($('.ws-undo',box),()=>{steps.pop();retry='';keepDraft();paint();});
    tap(decorate,()=>WorkshopFinish.open({svg:wrap(figure(kind,steps,style,false),extra),initial:finishData,onDone:d=>{finishData=d;keepDraft();paint();}}));
    tap($('.ws-extra',box),async()=>{
      const ids=supplies.filter(id=>has(id)>0);
      if(!ids.length) return toast('農場和牧場能找到特別的材料。');
      const j=await choose('選一樣，做好才會用掉。',[...ids.map(id=>({t:ITEM[id].n,pic:ITEM[id].ic,sub:'有 '+has(id)+' 個'})),{t:'不加材料',pic:ICN.x}]);
      if(j>=0) {extra=ids[j]||null;if(steps.length)keepDraft();paint();}
    });
    tap($('.ws-back',box),async()=>{
      if(busy) return;
      if(steps.length){
        const option=await talk(null,'要怎麼收起這件作品？',['繼續做','保留草稿','放棄草稿'],{voice:false});
        if(option===0||option<0)return;
        if(option===1)keepDraft();
        else{delete T.workshop.drafts[kind];saveNow();}
      }
      box.remove();
    });
    tap(finish,async()=>{
      if(busy || steps.length!==course.length) return;
      busy=true;
      const n=await askName('幫作品取名字',name,['彩虹','小太陽','花園','海邊'].map(s=>(s+name).slice(0,6)));
      if(!box.isConnected) return;
      if(extra && !take(extra)){ busy=false;extra=null;paint();return toast('材料用完了，換一樣吧。'); }
      const item={id:uid(),n,kind,style,steps,extra,finish:finishData};
      delete T.workshop.drafts[kind];
      T.workshop.works.push(item); saveNow(); SND.ok(); box.remove(); onMade(item);
    });
    paint();
  }

  // 送出後把作品連同收禮人留在紀錄裡，取下同一件在田邊和展示區的擺設。
  async function gift(item) {
    const j=await choose('想送給誰？',TownResidents.ids.map(id=>({pic:TownResidents.portrait(id),t:TownResidents.name(id)})));
    if(j<0) return false;
    const to=TownResidents.ids[j],n=TownResidents.name(to);
    if(await talk(null,'把「'+title(item)+'」送給'+n+'嗎？',['送出去','先不要'],{voice:false})) return false;
    if(!stock().includes(item)) return false;
    for(const slot of Object.keys(slots)) if(current(slot)===item) place(slot,item);
    if(item.type && CRAFT_AT[item.type]) wearOn(to,item);
    const w=T.workshop;
    w.gifts.push({id:item.id,kind:kindOf(item),n:title(item),day:T.day,to,item});
    if(item.kind) w.works=w.works.filter(i=>i!==item);
    else T.craft=T.craft.filter(i=>i!==item);
    saveNow();SND.ok();
    await talk(TownResidents.speaker(to),'謝謝你！我會在小屋裡擺上「'+title(item)+'」！');
    return true;
  }
  function open(sc,arg) {
    init();
    const nav=el('<nav class="ws-nav"></nav>',sc);
    const body=el('<div class="ws-body"></div>',sc);
    const menus=[
      ['工作臺','benches',chooseBench],['收藏櫃','cabinet',cabinet],
      ['材料收納','storage',storage],['展示區','gallery',gallery]
    ];
    menus.forEach(([name,key,show])=>button(nav,name,'s ws-'+key,show));
    button(nav,'手作桌','s ws-legacy',()=>CRAFT.open({done:i=>{if(i && stock().includes(i)) detail(i); else chooseBench();}}));
    button(nav,arg?.from==='farm'?'回農場':'去農場','s w ws-farm',()=>go('farm'));
    function section(key,heading) {
      $$('.bt',nav).forEach(b=>b.setAttribute('aria-pressed',b.classList.contains('ws-'+key)));
      body.innerHTML=`<div class="ws-heading"><b>${zh(heading)}</b></div><div class="ws-content"></div>`;
      return $('.ws-content',body);
    }
    function tiles(host,list,key,fn) {
      host.classList.add('ws-tiles');
      list.forEach(([id,label,pic,sub])=>{
        const tile=el(`<button class="ws-${key}"><span class="ws-pic">${pic}</span><b>${zh(label)}</b>${sub?'<span>'+zh(sub)+'</span>':''}</button>`,host);
        tile.dataset[{bench:'b',project:'kind',work:'id',slot:'slot'}[key]]=id;
        tap(tile,()=>{SND.pop();fn(id);});
      });
    }
    function chooseBench() {
      const host=section('benches','今天想做什麼？');
      tiles(host,Object.entries(benches).map(([id,[label]],k)=>[id,label,example(['gradient','doll','bookmark','chime','windmill','pot','fold','cone'][k],k)]),'bench',select);
    }
    function select(key) {
      const [label,...list]=benches[key],host=section('benches',label);
      button($('.ws-heading',body),'選工作臺','w s',chooseBench,ICN.back);
      tiles(host,list.map((kind,k)=>[kind,projects[kind][0],example(kind,k+2),
        T.workshop.drafts[kind]?'繼續草稿':projects[kind][1]?.replaceAll(' ','・')]),'project',kind=>make(kind,detail));
    }
    function cabinet() {
      // 只有從收藏櫃使用舊作品時才補識別碼，不在讀檔時改飾品。
      for(const i of T.craft) if(!i.id) i.id=uid();
      const host=section('cabinet','我的作品');
      button($('.ws-heading',body),'送禮紀錄','w s ws-history',history,ICN.gift);
      const list=stock().reverse();
      if(!list.length) return empty(host,'做好第一件作品，就會放在這裡。');
      host.classList.add('scroll','ws-stock');
      tiles(host,list.map(i=>[i.id,title(i),picture(i)]),'work',id=>detail(list.find(i=>i.id===id)));
    }
    function history() {
      const host=section('cabinet','送禮紀錄');
      button($('.ws-heading',body),'回收藏櫃','w s',cabinet,ICN.back);
      if(!T.workshop.gifts.length) return empty(host,'從收藏櫃選一件作品，送給朋友吧！');
      host.classList.add('scroll');
      T.workshop.gifts.slice().reverse().forEach(g=>{
        el(`<div class="ws-record"><span>${g.item?picture(g.item):ICN.gift}</span>${zh('第 '+g.day+' 天，把「'+g.n+'」送給'+NPC[g.to].n+'。')}</div>`,host);
      });
    }
    function empty(host,t) {
      const node=el(`<div class="ws-empty">${zh(t)}</div>`,host);
      button(node,'選工作臺','g',chooseBench);
    }
    function detail(i) {
      const host=section('cabinet',title(i));
      button($('.ws-heading',body),'回收藏櫃','w s',cabinet,ICN.back);
      const preview=el(`<div class="ws-detail"><span class="ws-preview">${picture(i)}</span><div></div></div>`,host);
      const options=$('div',preview);
      button(options,'彩繪','w ws-repaint',()=>WorkshopFinish.open({svg:basePicture(i),initial:i.finish,onDone:d=>{i.finish=d;saveNow();detail(i);}}));
      const acts={field:'放到田邊',sheep:'給小羊戴',display:'放到展示區'};
      for(const [key,text] of Object.entries(acts)) {
        if(key==='field' && i.kind!=='windmill') continue;
        if(key==='sheep' && (i.type!=='scarf'||(!sheep()&&current(key)!==i))) continue;
        const cur=current(key);
        const b=button(options,cur===i?'收回'+slots[key]+'的作品':text,cur===i?'w ws-place':'g ws-place',()=>{
          place(key,i); detail(i);
          toast(cur===i?'收回來了！':key==='field'?'到農場看風車吧！':key==='sheep'?'小羊戴上圍巾了！':'在小鎮的手作棚外也能看到。');
        });
        b.dataset.slot=key;
      }
      button(options,'送禮','ws-gift',async()=>{if(await gift(i)) history();},ICN.gift);
    }
    function gallery() {
      const host=section('gallery','作品展示區');
      tiles(host,Object.entries(slots).map(([key,text])=>{
        const i=current(key);
        return [key,text,i?picture(i):ICN.star,i?title(i):({field:'做一座風車',sheep:'織一條圍巾',display:'從收藏櫃選'})[key]];
      }),'slot',key=>{
        const i=current(key);
        if(i) detail(i);
        else if(key==='display'||stock().some(x=>kindOf(x)===(key==='field'?'windmill':'scarf'))) cabinet();
        else select(key==='field'?'wood':'knit');
      });
    }
    function storage() {
      const host=section('storage','背包裡的手作材料');
      host.classList.add('scroll','ws-materials');
      const list=Object.keys(ITEM).filter(id=>ITEM[id].k==='mat'&&has(id)>0);
      const box=el('<div class="bgr"></div>',host);
      list.forEach(id=>el(`<div class="bgi">${itemPic(id,has(id))}<div>${zh(ITEM[id].n)}</div></div>`,box));
      if(!list.length) el('<p>'+zh('到農場和牧場找找看，有時會撿到貝殼或羽毛。')+'</p>',host);
      for(const [name,items] of [['染好的布色',T.dye],['彩色羊毛',T.wools]]) if(items.length) {
        const line=el('<div class="ws-samples">'+zh(name)+'</div>',host);
        items.forEach(d=>{const swatch=el('<span></span>',line);swatch.style.background=d.c;swatch.title=d.n;});
      }
      el('<p>'+zh('每張工作臺都有基本材料。想裝飾作品時，按「加材料」，做好才會用掉一個。')+'</p>',host);
      button(host,'選工作臺','g',chooseBench);
    }
    chooseBench();
  }
  PAGE.workshop={t:'手作棚',init,open};
  return {placement,picture};
})();
