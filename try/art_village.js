'use strict';
// 小鎮的招牌、地標和地形。所有圖只使用本機向量圖。
const VILLAGE_ART = (() => {
  const fill = (d, c) => '<path d="'+d+'" fill="'+c+'"/>';
  const dot = (x,y,r,c) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
  const box = (x,y,w,h,r,c) => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
  const ink = '#523c31', cream = '#fff6d8', red = '#ef7451', mint = '#78d4b0';
  const marks = [
    fill('M5 32V17L20 5L35 17V32Z',cream)+fill('M2 18L20 3L38 18L34 22L20 11L6 22Z',red)+box(16,21,8,11,2,ink),
    fill('M19 36Q23 8 36 5Q37 25 20 27Q3 28 3 10Q19 10 20 27','#91cb53'),
    dot(10,13,6,'#bc8760')+dot(30,13,6,'#bc8760')+dot(20,20,13,cream)+dot(17,18,1,ink)+dot(23,18,1,ink)+box(14,23,12,6,3,'#ffae91'),
    fill('M7 34L3 30L22 11L19 4L34 5L36 19L29 16Z','#ffc552'),
    fill('M14 3H26V14H37V26H26V37H14V26H3V14H14Z',red)
  ];
  const icon = n => '<svg viewBox="0 0 40 40" stroke="'+ink+'" stroke-width="2.5" stroke-linejoin="round">'+marks[n]+'</svg>';
  function house(id, flip = 0) {
    if(id==='town')return '<svg viewBox="0 0 160 130" class="vl-house" stroke="'+ink+'" stroke-width="3.6" stroke-linejoin="round">'+
      box(31,63,11,55,4,'#9d6036')+box(118,63,11,55,4,'#9d6036')+box(18,29,124,65,6,'#c18a55')+
      fill('M10 34L80 9L150 34Z',mint)+box(32,43,39,40,2,cream)+box(85,47,42,33,2,'#fff3a2')+
      dot(52,48,4,red)+dot(106,52,4,red)+fill('M40 59h21m-21 10h16m37-7h25m-25 9h20','none')+'</svg>';
    const farm = id === 'farm', ranch = id === 'ranch', clinic = id === 'clinic';
    const wall = farm ? '#ffd370' : ranch ? '#fff7df' : clinic ? '#f3fff5' : '#ec9261';
    const roof = farm ? '#8cb951' : ranch ? '#c8644c' : clinic ? mint : '#5899b6';
    const pane = x => box(x,76,25,24,6,'#96d5dd') + fill('M'+(x+12)+' 76v24m-12 -12h25','none');
    const wind = '<g transform="translate(37 44)"><g class="vl-spin">'+[0,90,180,270].map(a=>'<g transform="rotate('+a+')">'+fill('M0 0L-6 -26L7 -30Z',cream)+'</g>').join('')+'</g>'+dot(0,0,5,red)+'</g>';
    const claw = x => '<g class="vl-claw" transform="translate('+x+' 57)">'+fill('M-5 12Q-27 -7 -8 -21L0 -9L9 -19Q24 -4 5 12Z',red)+'</g>';
    const top = farm ?
      fill('M57 47Q48 13 85 18Q120 12 112 47Z','#f69b38')+fill('M84 43Q69 26 85 18Q104 28 87 43Z','#ffc451')+fill('M85 19Q84 2 104 8Q102 19 85 19Z',mint)+wind :
      ranch ? fill('M59 34Q31 28 42 11Q54 22 65 18L96 18Q111 22 120 11Q130 29 103 34Z','#f9c25d')+
      fill('M47 40Q42 22 56 24Q60 9 74 14Q87 1 98 18Q115 14 115 37Z',cream)+dot(72,28,2,ink)+dot(92,28,2,ink)+box(73,32,18,9,5,'#e79c87') :
      clinic ? claw(17)+claw(143)+box(45,22,70,38,19,red)+[62,98].map(x=>dot(x,20,10,cream)+dot(x,21,3,ink)).join('')+fill('M74 35q6 8 12 0','none') :
      box(53,12,54,29,8,'#ecac58')+box(62,20,36,17,5,cream)+fill('M113 48L126 7L135 2L140 11L128 52Z','#f6cc4b')+box(31,18,13,34,3,mint);
    return '<svg viewBox="0 0 160 130" class="vl-house" stroke="'+ink+'" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><g transform="'+(flip?'translate(160 0) scale(-1 1)':'')+'">'+
      '<ellipse cx="80" cy="113" rx="75" ry="12" fill="#416438" opacity=".3" stroke="none"/>'+
      box(20,48,119,66,11,wall)+fill('M121 52L139 57V104Q139 114 128 114H121Z','#0002')+
      (ranch?fill('M20 91Q44 85 38 112H23Z M109 64Q97 82 134 99L138 64Z',ink):'')+
      fill('M10 58L28 32H131L150 58Q145 73 133 63Q121 74 109 64Q96 75 81 63Q67 76 54 64Q43 76 30 64Q16 72 10 58Z',roof)+
      fill('M20 55H139','none')+top+pane(30)+pane(104)+box(64,77,31,37,7,'#a96543')+dot(86,97,2,'#ffdf73')+
      box(55,111,50,7,3,cream)+(clinic?'<g transform="translate(68 43) scale(.6)">'+marks[4]+'</g>':'')+
      dot(22,110,10,'#75b96a')+dot(13,114,6,'#99cb60')+dot(134,112,8,'#83bd52')+'</g></svg>';
  }
  const shapes = [
    'M16 4H304Q316 4 316 16V60Q316 72 304 72H16Q4 72 4 60V16Q4 4 16 4Z',
    'M160 3Q317 3 317 38Q317 73 160 73Q3 73 3 38Q3 3 160 3Z',
    'M4 22L160 3L316 22V71H4Z',
    'M16 62Q-10 32 23 24Q28 0 71 12Q100 -3 128 10Q170 -4 206 11Q254 -3 271 15Q318 8 307 32Q331 66 283 68H43Q24 75 16 62Z',
    'M12 68V6L48 19Q160 4 272 19L308 6V68Z',
    'M5 11H112Q160 -15 208 11H315V65H208Q160 91 112 65H5Z'
  ];
  function sign(s, html) {
    const details = ['M24 22H81M190 60H268M210 17H294M45 53H116','M38 29L62 18H97M213 62L245 49H271','M65 59L107 17M87 59L129 17M221 59L253 24','M26 28H287M26 48H287','M26 22Q130 8 294 24M28 57H294'];
    const trim=s.mat===3?['#e57557','#59a58d','#e6b048','#789ed3'].map((color,i)=>fill('M'+(48+i*55)+' 16h50v5h-50Z',color)).join(''):'';
    return '<span class="vl-sign mat'+s.mat+' shape'+s.shape+(Array.from(s.name).length>7?' long':'')+'" style="color:'+s.ink+'"><svg viewBox="0 0 320 76" preserveAspectRatio="none"><path d="'+shapes[s.shape]+'" fill="'+s.bg+'" stroke="'+s.edge+'" stroke-width="5" stroke-linejoin="round"/><path d="'+details[s.mat]+'" stroke="'+s.edge+'" stroke-opacity=".17" stroke-width="4" fill="none" '+(s.mat===4?'stroke-dasharray="6 5"':'')+'/>'+trim+'</svg><span class="vl-mark">'+icon(s.mark)+'</span><span class="vl-label">'+html+'</span></span>';
  }
  function tile(c,x,y,h,k,grid,tint,season,rise=8) {
    c.save(); c.translate(x,y);
    function poly(points, color, line) {
      c.beginPath(); points.forEach(([a,b])=>c.lineTo(a,b)); c.closePath();
      c.fillStyle=color;c.fill();if(line){c.strokeStyle=line;c.lineWidth=.8;c.stroke();}
    }
    function oval(a,b,r,t,color) { c.beginPath();c.ellipse(a,b,r,t,0,0,Math.PI*2);c.fillStyle=color;c.fill(); }
    // 左邊的土牆暗、右邊亮，高低才看得出來。
    const side = 7+h*rise;
    poly([[-22,0],[0,13],[0,13+side],[-22,side]],h<0?'#408d9e':h>2?'#81796c':'#94683f');
    poly([[22,0],[0,13],[0,13+side],[22,side]],h<0?'#408d9e':h>2?'#aaa08f':'#bf9060');
    const grass=['#abd779','#95cc70','#e0bc66','#d8e9cf'][season];
    const base=h<0?(k==='sea'?'#63bfd0':'#75d4d8'):h>3?'#efece0':h===3?'#b3ab95':h===2?'#779f67':h===1?'#89b65d':grass;
    poly([[-22.6,0],[0,-13.5],[22.6,0],[0,13.5]],tint||base,grid?'#fff9d0':null);
    if(h<0) { oval(-5,-3,6,1,'#dcfffd99');oval(7,3,4,1,'#dcfffd99'); }
    else if(!k && (x+y)%4===0) {oval(4,3,3,1,'#60844250');oval(-4,1,2,1,'#fff9c982');}
    if(['road','stone','wood','bridge'].includes(k)) {
      poly([[-22,0],[0,-13],[22,0],[0,13]],k==='road'?'#ffda90':k==='stone'?'#dfd5be':'#c48a51','#b88455');
      if(k!=='road') for(let i=-1;i<2;i++) poly([[-10+i*6,6+i*3],[10+i*6,-6+i*3],[11+i*6,-5+i*3],[-9+i*6,7+i*3]],'#85654b88');
      if(k==='bridge') for(const a of [-17,17]) { c.fillStyle='#724b36';c.fillRect(a-2,-13,5,16);oval(a,-13,3,2,'#ffe4ab'); }
    }
    if(k==='tree') {
      oval(0,2,12,5,'#40663855');c.fillStyle='#90603f';c.fillRect(-3,-19,6,22);
      oval(0,-20,13,17,'#397e54');oval(-2,-24,11,14,season===2?'#ef914e':'#60ab57');oval(-5,-30,6,6,season===3?'white':'#b1d965');
    }
    if(k==='flower') for(let a=-1;a<2;a++){oval(9*a,1,6,5,'#599342');oval(9*a,-5+a*2,5,5,a?'#fff1dd':'#f89799');oval(9*a,-5+a*2,2,2,'#e99435');}
    if(k==='fence'||k==='seat'){c.fillStyle='#966047';for(const i of [-11,8])c.fillRect(i,-12,4,16);c.fillStyle='#ffdd9c';c.fillRect(-14,-10,28,4);c.fillRect(-14,-3,28,k==='seat'?7:3);}
    if(k==='lamp'){c.fillStyle=ink;c.fillRect(-2,-23,4,26);oval(0,-23,7,8,ink);oval(0,-23,5,6,'#fff29e');}
    c.restore();
  }
  // 這一格不能用：打叉，不只靠顏色分辨。
  function cross(c) {
    c.fillStyle='#ff866c66';c.beginPath();for(const [a,b] of [[-22,0],[0,-13],[22,0],[0,13]])c.lineTo(a,b);c.fill();
    c.strokeStyle='#b8402c';c.lineWidth=2;c.beginPath();c.moveTo(-7,-4);c.lineTo(7,4);c.moveTo(7,-4);c.lineTo(-7,4);c.stroke();
  }
  function apron(s) {
    return '<svg class="vl-apron" viewBox="0 0 200 360" stroke="'+s.edge+'" stroke-width="4" stroke-linejoin="round">'+
      fill('M64 158Q98 178 130 158L143 276Q96 293 52 276Z',s.bg)+
      fill('M63 175Q98 192 131 175M58 223Q98 239 138 223','none')+
      '<g transform="translate(74 179) scale(1.2)">'+marks[s.mark]+'</g></svg>';
  }
  return { icon,house,sign,tile,cross,apron };
})();
