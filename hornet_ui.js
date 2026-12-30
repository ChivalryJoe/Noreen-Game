'use strict';
/* ===== 虎頭蜂來了!畫面與操作(核心在 hornet.js,關卡在 hornet_lv.js)=====
   用手指畫線保護小鰻 → 按「放虎頭蜂」→ 達成目標就過關(撐到時間結束 / 用石頭壓扁幾隻 / 全部抓進誘捕瓶)。
   全物理:畫的線都受重力,會掉、會倒、會被蜂推、會被風吹,要靠形狀卡在牆和地面之間才撐得住;蜂會啃線;石頭、竹籃、紙箱也會動。線碰到小鰻就輸;滾石的石架是斜坡,石頭一開始就滾。輸了會說出原因(HN.cause)。 */
MGL.bridge = HN.LV.map((l, k) => ({ hn: k, t: HN.CH[l.ch].n + '·' + l.t + '。' + l.intro }));      // 目標卡只說這一關的新東西(開場說明),畫法要按 💡 才說
STAR_RULES.bridge = sp => ['保護小鰻,過關', '第一次放虎頭蜂就過關', '創意星:' + ((sp && sp.my) || (sp && HN.LV[sp.hn]) || HN.LV[0]).cs.t];      // sp.my = 自訂關卡(hornet_edit.js)
// 進階篇(第 49 關以後)的鎖:基礎篇 48 關都過關,而且基礎篇的星星合計 HN.GATE(100)顆以上。回傳 true 或還差什麼
HN.BASE = 48; HN.GATE = 100;
MG_GATE.bridge = n => {
  if (n <= HN.BASE) return true;
  let st = 0; for (let i = 1; i <= HN.BASE; i++) st += mgStars('bridge', i);
  const lv = Math.max(0, HN.BASE - (mgNext('bridge') - 1)), sv = Math.max(0, HN.GATE - st);
  return !lv && !sv ? true : '基礎篇 ' + HN.BASE + ' 關全部過關、集滿 ' + HN.GATE + ' 顆星,就會打開進階篇。現在還差 ' + [lv && lv + ' 關', sv && sv + ' 顆星'].filter(Boolean).join('、') + '!';
};
const HN_TELL = {
  hole: '虎頭蜂會咬碎木頭纖維來做蜂窩,所以畫的線也被咬破了!',
  alarm: '蜂窩被打擾了!蜂窩會放出警戒費洛蒙,叫同伴一起飛出來攻擊。不要去碰蜂窩!',
  smoke: '遊戲裡的虎頭蜂碰到煙就會飛走。煙會往上飄,碰到線會順著線滑。不過煙飄進蜂窩,蜂窩會緊張。真的看到虎頭蜂,不要自己用煙薰或火燒去對付牠喔,要安靜離開。',
  bait: '虎頭蜂聞到糖水,就飛進誘捕瓶裡出不來了。虎頭蜂會啃水果,有些人會掛誘捕陷阱對付牠們。',
  push: '真實的虎頭蜂推不動箱子,但是一大群一起攻擊,非常危險。',
  wind: '風很大的時候,小昆蟲飛不穩,會被吹回去。',
  nodraw: '紅色 ✕ 的地方不能畫:紅色虛線圈裡、地形裡面、太靠近別條線。線會沿著邊緣走,手指不要放開就好。',
  dry: '墨水用完了!可以按「↶ 上一步」收回一條線再畫。',
  fall: '畫的線有重量,會掉下來、會倒、蜂也推得動!讓線卡在牆和地面之間,才撐得住。',
  hang: '線碰到吊著的石頭,石頭就盪過去了!盪得快的石頭會壓到虎頭蜂。',
  bounce: '彈簧菇很有彈性,東西掉在菇傘上,會被彈得高高的!',
  branch: '線碰到枯樹枝,樹枝就掉下來了。樹枝很重,砸到虎頭蜂也會壓扁牠。',
  quake: '虎頭蜂對震動很敏感!東西重重掉在蜂窩附近,蜂窩就會發出警戒。',
  pop: '黑色氣球被咬破了!虎頭蜂會攻擊黑色的東西,所以到野外要穿淺色的衣服和帽子。',
  wet: '下雨了!被雨打濕的虎頭蜂掉到地上,要等晒乾才能再飛。遇到虎頭蜂不要拿水去噴牠喔。',
  heat: '東方蜂一起圍住虎頭蜂,振動翅膀的肌肉發熱,做成大約 46 度的熱球!',
  hawk: '東方蜂鷹飛去挖蜂窩了!牠最愛吃蜂窩裡的幼蟲和蛹,臉上有像鱗片一樣的硬羽毛。',
  pit: '豬籠草會分泌花蜜吸引昆蟲,裡面很滑,昆蟲滑進去就很難爬出來。',
  web: '人面蜘蛛的網又大又黏,虎頭蜂撞上去就被黏住了。',
  eat: '虎頭蜂也會吃熟透的水果,像蘋果和梨子,用來補充體力。'
};
// 第一次發生就說明一次(進階篇的機關)
const HN_TRIG = [['hang', W => W.rocks.some(r => r.hang && !r.held)], ['bounce', W => W.bn > 0], ['branch', W => W.objs.some(o => o.hold && !o.held)], ['quake', W => W.quake > 0],
  ['pop', W => W.pop > 0], ['wet', W => W.wet > 0], ['heat', W => W.hboxes && W.hboxes.some(b => b.n > 0)], ['hawk', W => W.hawk && W.hawk.fly], ['pit', W => W.pits && W.pits.some(q => q.in.length)], ['web', W => W.webN > 0], ['eat', W => W.eatN > 0]];
// 同一組插畫供關卡、工具盤和拖曳預覽使用。外框以物理形狀為準。
function hnArt(g, key, x, y, w, h = w, angle = 0, t = 0) {
  const ink = '#563427', dark = '#382833', cream = '#fff4ce', mint = '#89cf95';
  g.save(); g.translate(x, y); g.rotate(angle); g.scale(w / 48, h / 48);
  g.lineCap = g.lineJoin = 'round';
  const shade = (a, b) => {
    const c = g.createLinearGradient(-6, -22, 6, 22);
    c.addColorStop(0, a); c.addColorStop(1, b); return c;
  };
  const paint = (p, c, edge, n) => {
    if (c) { g.fillStyle = c; g.fill(p); }
    if (edge) { g.strokeStyle = edge; g.lineWidth = n; g.stroke(p); }
  };
  const path = (d, c, edge = ink, n = 2.3) => paint(new Path2D(d), c, edge, n);
  const oval = (a, b, r, s, c, edge = ink, n = 2.3, rot = 0) => {
    const p = new Path2D(); p.ellipse(a, b, r, s, rot, 0, Math.PI * 2); paint(p, c, edge, n);
  };
  const dot = (a, b, r, c = cream) => oval(a, b, r, r, c, null);
  const wood = shade('#ffdb91', '#ba6b38'), leaf = shade('#d5eb78', '#459760');
  const honey = shade('#ffe481', '#ed762c'), blue = shade('#fffef3', '#87ced6');
  switch (key) {
    case 'wasp': {
      const flap = .4 * Math.sin(t / 33);
      path('M-7 6l-4 9 -4 1M-1 6l2 10 4 1M5 6l5 7 5 -1M17 2l8 4 -8 1', dark);
      oval(9, 2, 13, 9, honey);
      path('M5 -6Q1 1 6 10M14 -5Q10 2 15 9', null, dark, 4);
      oval(-2, 0, 7, 8, dark);
      for (const k of [-1, 1]) oval(1 + k * 6, -10, 5, 11, '#d7f5f5df', '#647483', 1.8, k * (.8 + flap));
      path('M-17 -5Q-23 -16 -26 -12M-12 -6Q-14 -18 -19 -17', null);
      oval(-12, 1, 10, 10, honey);
      oval(-15, 0, 3.4, 4.6, dark, null); dot(-16, -2, 1.4, 'white');
      dot(-8, 4, 2, '#f87c54'); path('M-19 6q2 3 4 0', null, ink, 1.4);
      break;
    }
    case 'hive':
      oval(0, 0, 23, 23, shade('#ffdda1', '#ab643e'));
      for (let i = -2; i <= 2; i++) {
        const y = i * 8, r = Math.sqrt(484 - y * y);
        path('M'+ -r+' '+y+'q'+r/2+' 6 '+r+' 1t'+r+' 0', null, '#975933', 2);
      }
      oval(6, 9, 8, 6, dark, '#ffd698'); path('M-15 -10q5 -7 14 -8', null, cream);
      break;
    case 'rock': case 'hang':
      if (key === 'hang') { path('M0 -24V0', null, ink, 4); g.translate(0, 7); g.scale(.67, .67); }
      oval(0, 0, 23, 23, shade('#d8e2eb', '#706684'));
      path('M-17 -6L-8 -16 6 -17 -6 -11Z', '#fff7de', null);
      path('M-8 16L6 12 17 0 14 13 4 19Z', '#635875', null); dot(-11, 6, 3, '#847c94'); break;
    case 'fruit':
      oval(0, 1, 22, 22, shade('#ffbc64', '#cd3552'));
      path('M0 -14l-4 -12', null, ink, 3); path('M-1 -19Q6 -32 18 -25Q13 -15 -1 -19', leaf);
      oval(-10, -6, 4, 7, '#ffe6ab', null, 0, .5); break;
    case 'balloon':
      path('M0 20l-4 7h8Z', dark); oval(0, 0, 23, 23, shade('#666584', '#201b32'));
      oval(-10, -10, 4, 7, '#bbbcd9', null, 0, .6); break;
    case 'tree':
      for (const [a,b,r] of [[-12,3,11],[11,5,12],[0,-8,15],[0,10,12]]) oval(a,b,r,r,leaf,'#466443',1.6);
      path('M-11 -10q4 -10 13 -9M8 0l6 -5',null,cream); break;
    case 'wall':
      for (const a of [-15,0,15]) {
        g.fillStyle = leaf; g.fillRect(a-7,-22,14,44); g.lineWidth = 2; g.strokeStyle = ink; g.strokeRect(a-7,-22,14,44);
        for (const b of [-11,10]) path('M'+(a-7)+' '+b+'q7 3 14 0', null, '#658438', 3);
      } break;
    case 'hbox':
      g.fillStyle = wood; g.fillRect(-22,-21,44,42); g.lineWidth = 2; g.strokeStyle = ink; g.strokeRect(-22,-21,44,42);
      path('M-23 -17H23M-21 -4H21M-21 8H21', null);
      oval(-11,13,6,3,dark); path('M-5 -11H6M-5 2H6',null,cream,3); break;
    case 'wind':
      path('M-23 -7H7q10 0 6 -9q-3 -5 -8 0M-18 1H16q9 0 5 -8M-21 9H4q10 0 5 9',null,'#478c9a',3);
      path('M-12 5Q-13 -10 6 -6Q4 8 -12 5', leaf); break;
    case 'rain':
      path('M-13 9C-28 8 -25 -9 -14 -9C-10 -26 12 -22 13 -9C27 -9 27 9 13 9Z', blue, '#54647e');
      path('M-10 14l-3 6M2 14l-3 8M14 14l-3 6', null, '#478acc', 3); break;
    case 'drop': path('M0 -21Q-29 18 0 20Q29 18 0 -21', blue); dot(-6,6,3); break;
    case 'smoker':
      path('M-23 -17Q-23 -23 -16 -23H15Q23 -23 23 -15V17Q23 23 16 23H-17Q-23 23 -23 17Z', shade('#b7e1dd','#517e94'));
      oval(0,0,15,15,dark); path('M-7 7Q-15 -3 -5 -6T3 -12M4 10Q0 6 7 1T8 -5',null,cream,3); break;
    case 'bait':
      path('M-10 -22H10V-14Q21 -11 20 -2L17 17Q16 22 10 22H-10Q-16 22 -17 17L-20 -2Q-21 -11 -10 -14Z',blue);
      path('M-17 1Q-9 -4 0 1T17 1L14 17H-14Z',honey,'#b97841',1.5);
      oval(0,-20,12,4,dark,'#c58838',3); path('M-13 -6l1 17',null,'white',3); dot(6,8,3); break;
    case 'pit':
      path('M-21 -21Q-15 -4 -21 8Q-25 24 0 23Q24 24 21 8Q15 -4 21 -21Z',leaf);
      path('M-14 -22Q-4 -35 18 -28Q5 -23 -14 -22',mint);
      oval(0,-20,21,4,'#582637','#d35a54',3);
      for (const a of [-11,0,11]) oval(a,a/2,3,2,'#a45639',null); break;
    case 'shroom':
      path('M-23 20Q-24 -23 -13 -23H13Q24 -23 23 20Q0 25 -23 20Z',shade('#ff9175','#d94843'));
      for (const a of [-14,0,14]) oval(a,a ? 5 : -9,4,7,cream,null); break;
    case 'web':
      for (const k of [-1,1]) for (const j of [-1,1]) path('M'+(k*20)+' '+(j*5)+'l'+(-k*7)+' '+(j*7)+'L0 0M'+(k*17)+' '+(j*19)+'L0 0',null,dark,2.7);
      oval(0,-5,10,13,honey); path('M-7 -9H7M-7 -3H7',null,dark,4); oval(0,9,8,7,dark); dot(-3,9,2); dot(3,9,2); break;
    case 'hawk':
      path('M-4 8Q-25 -1 -23 -21L-16 -15 -15 -21Q-9 -17 -1 -6Q13 -22 24 -19L19 -12 24 -13Q17 6 6 7L12 19 0 22Z',shade('#dfaa66','#825137'));
      path('M-5 7L-4 11M0 5L3 12M7 1L13 -6',null,cream);
      oval(-6,0,10,9,cream); path('M-14 -1Q-24 -1 -22 7L-13 4',honey); dot(-9,-2,3,dark); dot(-10,-3,1); break;
    case 'spark': path('M0 -23L6 -7 22 -6 10 5 14 21 0 13 -14 21 -10 5 -22 -6 -6 -7Z',honey,'#ae602d'); dot(-3,-2,4); break;
    case 'undo': case 'retry':
      path('M-15 -8H4C25 -8 23 17 3 17H-5',null,'#436763',6);
      path('M-21 -8L-6 -20V4Z',mint,'#436763');
      if (key === 'retry') path('M-5 17Q-15 16 -16 8',null,'#436763',6); break;
    case 'save':
      path('M-20 -20H10L20 -10V20H-20Z',blue);
      path('M-13 -20V-5H9V-20M-14 20V4H14V20',cream);
      path('M3 -16V-10M-7 10H7M-7 15H3',null); break;
    case 'settings':
      for (const i of [-13,0,13]) {
        path('M-20 '+i+'H20',null,ink,4);
        oval(i ? i : -5,i,6,6,i ? honey : mint);
      }
      break;
    case 'pencil': path('M-20 20L-16 7 10 -19 20 -9 -6 17Z',honey); path('M-16 7L-6 17M5 -13L15 -3',null); dot(-17,17,2,dark); break;
    case 'target': for (const r of [21,14,7]) oval(0,0,r,r,r===14 ? cream : '#ff8465'); break;
    default: {
      // 竹籃、紙箱、樹枝、蹺蹺板與布料的木紋、編織和縫線
      const cloth = key === 'tarp', bark = key === 'branch', basket = key === 'basket';
      g.scale(48/w,48/h);
      const a = w/2, b = h/2, p = new Path2D();
      if (p.roundRect) p.roundRect(-a,-b,w,h,Math.min(5,b)); else p.rect(-a,-b,w,h);
      const c = g.createLinearGradient(0,-b,0,b);
      c.addColorStop(0,cloth ? '#d5ffed' : bark ? '#c78655' : '#ffe19a');
      c.addColorStop(1,cloth ? '#5aa0ac' : bark ? '#784033' : '#cd8044');
      paint(p,c,ink,2); g.clip(p);
      if (cloth) { g.setLineDash([5,4]); path('M'+ -a+' 0H'+a,null,cream,2); }
      else if (key === 'box') { g.fillStyle = cream; g.fillRect(-w*.09,-b,w*.18,h); path('M-8 0H8M0 -8V8',null,'#a56535',3); }
      else {
        for (let i = -b+5; i < b; i+=9) path('M'+ -a+' '+i+'q'+a+' -4 '+w+' 0',null,'#80452799',1.6);
        if (basket) for (let i=-a;i<a;i+=10) path('M'+i+' '+ -b+'l4 '+h,null,'#ffe4a1',3);
        if (bark) oval(-a+8,0,5,b*.75,wood);
        if (key === 'saw') oval(0,0,4,4,blue);
      }
    }
  }
  g.restore();
}
const hnChapter = ['wall','rock','basket','wind','bait','hive','saw','shroom','tarp','hbox','pit','fruit'];
const hnIcons = new Map();
function hnIcon(key, size = 28) {
  if (!hnIcons.has(key)) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 96;
    hnArt(cv.getContext('2d'), key, 48, 49, 80, ['saw','branch','tarp'].includes(key) ? 32 : 80);
    hnIcons.set(key, cv.toDataURL());
  }
  return '<img alt="" draggable="false" width="'+size+'" height="'+size+'" style="vertical-align:middle" src="'+hnIcons.get(key)+'">';
}
// 進階機關分前後兩層繪製。
function hnDrawEx(g, W, L, now, lay) {

  const box = (x,y,w,h,f,c) => {
    const gr = g.createLinearGradient(x,y,x+w,y); gr.addColorStop(0,c); gr.addColorStop(.38,f); gr.addColorStop(1,c);
    g.fillStyle = gr; g.fillRect(x,y,w,h); g.strokeStyle = '#633f2a'; g.lineWidth = 2; g.strokeRect(x,y,w,h);
  };
  const line = (x0, y0, x1, y1, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  if (!lay) {
    if (L.quake) W.hives.forEach(h => { g.strokeStyle = 'rgba(150,80,30,.28)'; g.lineWidth = 3; for (let k = 0; k < 2; k++) { g.setLineDash([10, 10]); g.beginPath(); g.arc(h.x, h.y, HN.QR - k * 14 + Math.sin(now / 400 + k) * 3, 0, 7); g.stroke(); } g.setLineDash([]); });      // 震動感應圈:淡淡的波紋
    (L.hawk ? L.hawk.trees : []).forEach(([x,y]) => {
      box(x-12,y,24,450-y,'#e6ac69','#926145'); hnArt(g,'tree',x,y-10,92);
    });
    (L.saws || []).forEach(s => box(s.x-5,s.y+18,10,Math.max(4,432-s.y),'#e2c49d','#966344'));
    (L.shrooms || []).forEach(m => {
      if (m.y+22 < 450) box(m.x-9,m.y+22,18,428-m.y,'#fff6dc','#d5ac80');
      hnArt(g,'shroom',m.x,m.y+11,m.w,22);
    });
    (W.hboxes || []).forEach(b => {
      g.save(); g.translate(b.x,b.y-23); g.scale(-b.side,1); hnArt(g,'hbox',0,0,56,46); g.restore();
      hnCount(g,b.n+'/'+b.cap,b.x,b.y-60);
    });
    (W.webs || []).forEach(z => { const cx = z.x + z.w / 2, cy = z.y + z.h / 2, R = Math.min(z.w, z.h) / 2; g.fillStyle = z.broken ? '#ffffff12' : '#688aaf38'; g.fillRect(z.x,z.y,z.w,z.h); g.strokeStyle = z.broken ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.85)'; g.lineWidth = 1.5;
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, f = z.broken && k % 2 ? .4 : 1; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * z.w / 2 * f, cy + Math.sin(a) * z.h / 2 * f); g.stroke(); }
      if (!z.broken) for (let q = 1; q <= 3; q++) { g.beginPath(); for (let k = 0; k <= 8; k++) { const a = k * Math.PI / 4, x = cx + Math.cos(a) * z.w / 2 * q / 3.4, y = cy + Math.sin(a) * z.h / 2 * q / 3.4; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
      if (!z.broken) { g.strokeRect(z.x,z.y,z.w,z.h); hnArt(g,'web',cx,cy,Math.min(34,R)); } });
    (L.rains || []).forEach(z => { if (hnRain(W, z)) { g.strokeStyle = 'rgba(70,130,220,.55)'; g.lineWidth = 2.5; g.lineCap = 'round'; for (let i = 0; i < z.w / 18; i++) { const x = z.x + 9 + i * 18, y = 120 + ((now / 2.2 + i * 47) % 330); g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3, y + 14); g.stroke(); } } });
    W.rocks.forEach(r => { if (r.hang && !r.dead) { line(r.hang.x, r.hang.y, r.x, r.y, '#6b4a22', 3); g.fillStyle = '#6b4a22'; g.beginPath(); g.arc(r.hang.x, r.hang.y, 6, 0, 7); g.fill(); } });      // 吊石頭的繩子
    (W.balloons || []).forEach(b => { if (!b.pop) line(b.ax, b.ay, b.x, b.y + b.r, '#555', 2); });
    W.objs.forEach(o => { if (o.k === 'tarp' && o.held) [-1, 1].forEach(s => line(o.x + s * (o.w / 2 - 6), o.y, o.x + s * (o.w / 2 - 6), 90, '#9a8a6a', 2)); });      // 晾著的防風布:兩條繩子綁在上面
    return;
  }
  (W.balloons || []).forEach(b => { if (!b.pop) hnArt(g,'balloon',b.x,b.y,b.r*2); });
  (W.fruits || []).forEach(f => { if (f.held) line(f.x,f.y-f.r,f.x,f.y-f.r-10,'#5e3c1a',3); hnArt(g,'fruit',f.x,f.y,f.r*2,f.r*2,f.a); });
  (W.pits || []).forEach(q => {
    hnArt(g,'pit',q.x,q.y-40,44,80); const n = q.in.filter(w => w.alive).length;
    if (n) hnCount(g,'×'+n,q.x,q.y-36);
  });

  (L.rains || []).forEach(z => { g.globalAlpha = hnRain(W, z) ? 1 : .55; for (let x = z.x + 30; x < z.x + z.w; x += 60) hnArt(g,'rain', x, 108, 44); g.globalAlpha = 1; });
  W.wasps.forEach(w => { if (!w.alive) return; if (w.wet > 0) hnArt(g,'drop', w.x + 10, w.y - 16, 16); if (w.ball > 0) { g.fillStyle = 'rgba(255,170,0,.55)'; g.beginPath(); g.arc(w.x, w.y, 22, 0, 7); g.fill(); } if (w.eat > 0) hnArt(g,'fruit', w.x, w.y - 18, 16); });
  if (W.hawk) hnArt(g,'hawk',W.hawk.x,W.hawk.y,56);
  (W.qfx || []).forEach(([x, y, t]) => { const a = (W.t - t) / 900; if (a < 1) { g.strokeStyle = 'rgba(150,80,30,' + (1 - a) + ')'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y + 10, 20 + a * 90, 6 + a * 20, 0, 0, 7); g.stroke(); } });      // 落地的震波
}
// 這一關的目標(開場說一次,畫面上一直顯示)
const hnGoal = L => L.goal === 'squash' ? '目標:讓石頭壓扁 ' + L.need + ' 隻虎頭蜂' : L.goal === 'trap' ? '目標:把虎頭蜂全部抓進瓶子' : '目標:保護小鰻,撐到時間結束';
// 輸了告訴孩子為什麼(原因由 HN.cause 判斷)
const hnWhy = (W, L) => {
  const k = W.kills, left = W.wasps.length - W.trapped + W.hives.reduce((a, h) => a + h.q.length, 0);
  return ({
    rock: '哎呀,石頭砸到小鰻了!',
    miss: L.goal === 'squash' ? '時間到了,石頭只壓扁 ' + k + ' 隻,還差 ' + (L.need - k) + ' 隻!讓石頭滾到虎頭蜂飛過的地方。' : '還有 ' + left + ' 隻虎頭蜂沒被抓到!想想看,怎麼讓牠們都飛去瓶子。',
    touch: '線碰到小鰻了!線不可以壓到小鰻,也不能被蜂推到小鰻身上。',
    push: '線被虎頭蜂推開了!讓線卡在牆和地面之間,蜂就推不動。',
    wind: '線被風吹走了!讓線卡在牆和地面之間,風就吹不走。',
    hole: '線被咬破了!虎頭蜂太多、啃太久,想辦法讓牠們少一點。',
    fall: '線掉下去了!線有重量,要放在地面上、或卡在兩邊的牆之間。',
    gap: '虎頭蜂從縫縫鑽進去了!看看牠是從哪裡飛進去的。',
    branch: '哎呀,樹枝砸到小鰻了!'
  })[HN.cause(W)] || '哎呀,被虎頭蜂叮到了!';
};
function hnCount(g, text, x, y) {
  g.save(); g.font = 'bold 17px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 4; g.strokeStyle = '#fff7da'; g.strokeText(text,x,y);
  g.fillStyle = '#563427'; g.fillText(text,x,y); g.restore();
}

// 畫一格畫面(遊戲和自訂關卡的編輯畫面共用)。o = { phase, bad 閃紅叉, cur 正在畫的線, ghost 提示虛線, sad 難過到幾點, eelIm }
function hnRender(g, W, L, now, o) {
  const { phase, bad, cur, ghost, sad, eelIm } = o, CH = HN.CH[L.ch], BW = HN.W, BH = HN.H;

  const bg = CH.bg; g.clearRect(0, 0, BW, BH); const sky = g.createLinearGradient(0, 0, 0, BH); sky.addColorStop(0, bg[0]); sky.addColorStop(1, bg[1]); g.fillStyle = sky; g.fillRect(0, 0, BW, BH);
  (L.winds || []).forEach(z => {      // 風區:淡藍色,葉子順著風向飄
    g.fillStyle = 'rgba(103,192,205,.22)'; g.fillRect(z.x, z.y, z.w, z.h); g.font = '24px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const m = Math.hypot(z.vx, z.vy) || 1, ux = z.vx / m, uy = z.vy / m;
    for (let i = 0; i < 6; i++) { const f = ((now / 1100 + i / 6) % 1), x = z.x + (((i * 53 + f * z.w * ux * 1.2) % z.w) + z.w) % z.w, y = z.y + (((i * 71 + f * z.h * uy * 1.2 + i * 17) % z.h) + z.h) % z.h; hnArt(g,'wind',x,y,25,25,Math.atan2(uy,ux)); }
  });
  L.solids.forEach(([x,y,w,h]) => {
    if (h>w && L.ch===0) { hnArt(g,'wall',x+w/2,y+h/2,w,h); return; }
    const dirt = g.createLinearGradient(x,y,x,y+h); dirt.addColorStop(0,'#ebbc80'); dirt.addColorStop(1,'#aa6345');
    g.fillStyle=dirt; g.fillRect(x,y,w,h);
    g.fillStyle='#ac704666';
    for (let j=18;j<h-4;j+=17) for (let i=9+j%13;i<w-6;i+=37) {
      g.beginPath(); g.ellipse(x+i,y+j,4,2,-.25,0,7); g.fill();
    }
    g.fillStyle='#85be67'; g.fillRect(x,y,w,Math.min(10,h));
    g.fillStyle='#cae683'; g.fillRect(x,y,w,Math.min(4,h));
    g.strokeStyle='#704932'; g.lineWidth=2; g.strokeRect(x,y,w,h);
  });
  (L.polys || []).forEach(P => {      // 斜坡:咖啡色,朝上的邊鋪一層草
    const slope = g.createLinearGradient(0,Math.min(...P.map(p=>p[1])),0,Math.max(...P.map(p=>p[1])));
    slope.addColorStop(0,'#f5c483'); slope.addColorStop(1,'#a6664b');
    g.fillStyle = slope; g.strokeStyle = '#7a5a34'; g.lineWidth = 2; g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); g.stroke();
    const cy = P.reduce((a, p) => a + p[1], 0) / P.length; g.strokeStyle = '#8fd070'; g.lineWidth = 8; g.lineCap = 'round';
    P.forEach((a, i) => { const b = P[(i + 1) % P.length]; if ((a[1] + b[1]) / 2 < cy && Math.abs(b[0] - a[0]) > 4) { g.beginPath(); g.moveTo(a[0], a[1] + 4); g.lineTo(b[0], b[1] + 4); g.stroke(); } }); g.lineCap = 'butt';
  });
  if (phase === 'draw') { g.fillStyle = 'rgba(230,60,60,.10)'; g.strokeStyle = 'rgba(230,60,60,.45)'; g.lineWidth = 2; g.setLineDash([8, 6]); HN.zones(L).forEach(z => { g.beginPath(); g.arc(z[0], z[1], z[2], 0, 7); g.fill(); g.stroke(); }); g.setLineDash([]); }
  W.smokers.forEach(m => {
    hnArt(g,'smoker',m.x,m.y,32,28); const a=Math.atan2(m.dy,m.dx);
    hnArt(g,'wind',m.x+Math.cos(a)*27,m.y+Math.sin(a)*27,22,22,a);
  });
  W.baits.forEach(b => { hnArt(g,'bait',b.x,b.y,46); hnCount(g,b.n+'/'+b.cap,b.x,b.y+33); });
  W.hives.forEach(h => { hnArt(g,'hive',h.x,h.y,56);
    if (h.cool > 0) { g.strokeStyle = 'rgba(220,40,40,' + Math.min(1, h.cool / 3) + ')'; g.lineWidth = 4; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(h.x, h.y, 40 + ((now / 20 + k * 22) % 66), 0, 7); g.stroke(); } } });
  hnDrawEx(g, W, L, now, 0);
  W.objs.forEach(o => hnArt(g,o.k,o.x,o.y,o.w,o.h,o.a));
  W.smoke.forEach(c => { const gr = g.createRadialGradient(c.x, c.y, 2, c.x, c.y, c.r); const a = Math.max(0, .5 * (1 - c.age / c.life)); gr.addColorStop(0, 'rgba(120,120,130,' + a + ')'); gr.addColorStop(1, 'rgba(120,120,130,0)'); g.fillStyle = gr; g.beginPath(); g.arc(c.x, c.y, c.r, 0, 7); g.fill(); });
  W.rocks.forEach(r => { if (!r.dead) hnArt(g,'rock',r.x,r.y,r.r*2,r.r*2,r.a); });
  // 牆:被啃過的地方顏色變深,破洞就斷開
  g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = HN.LW * 2;
  W.strokes.forEach(st => { const P = HN.strokePts(st); st.sg.forEach((q, i) => { if (!q.alive) return; const d = 1 - Math.max(0, q.hp) / (L.hp || 6); g.strokeStyle = d > .02 ? `rgb(${Math.round(123 - d * 50)},${Math.round(74 - d * 30)},${Math.round(31 - d * 10)})` : '#7b4a1f'; g.beginPath(); g.moveTo(P[i][0], P[i][1]); g.lineTo(P[i + 1][0], P[i + 1][1]); g.stroke(); }); });
  if (bad && now - bad.t < 450) { const a = 1 - (now - bad.t) / 450, r = 11; g.strokeStyle = 'rgba(220,40,40,' + a + ')'; g.lineWidth = 5; g.beginPath(); g.moveTo(bad.x - r, bad.y - r); g.lineTo(bad.x + r, bad.y + r); g.moveTo(bad.x + r, bad.y - r); g.lineTo(bad.x - r, bad.y + r); g.stroke(); g.lineWidth = HN.LW * 2; }      // 不能畫的地方閃紅色 ✕
  if (cur && cur.length) { g.strokeStyle = '#7b4a1f'; g.beginPath(); g.moveTo(cur[0][0], cur[0][1]); cur.slice(1).forEach(p => g.lineTo(p[0], p[1])); g.stroke(); }
  if (ghost && L.ref) (L.refC = L.refC || HN.clean(L, L.ref).lines).forEach(pl => {      // 提示:金色虛線(深色描邊,哪一章的背景都看得到),起點一個圓點;畫的是真正畫得出來的樣子
    g.setLineDash([12, 9]); [['rgba(90,55,0,.45)', 11], ['rgba(255,210,0,.9)', 7]].forEach(([c, w]) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(pl[0][0], pl[0][1]); pl.slice(1).forEach(p => g.lineTo(p[0], p[1])); g.stroke(); });
    g.setLineDash([]); g.fillStyle = 'rgba(255,210,0,.95)'; g.strokeStyle = 'rgba(90,55,0,.8)'; g.lineWidth = 3; g.beginPath(); g.arc(pl[0][0], pl[0][1], 9, 0, 7); g.fill(); g.stroke(); });
  const eh = 64; HN.eels(L).forEach(e => { const near = W.wasps.some(b => b.alive && Math.hypot(b.x - e.x, b.y - e.y + 32) < 150);
    drawEel(g, eelIm, e.x, e.y, eh);
    g.font = '22px serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; if (now < sad) g.fillText('😢', e.x, e.y - eh - 6); else if (near && phase === 'run') g.fillText('😨', e.x, e.y - eh - 6); });
  W.wasps.forEach(b => {
    if (!b.alive || b.inPit != null) return;
    const v=b.b.getLinearVelocity();
    g.save(); g.translate(b.x,b.y); if (v.x>0) g.scale(-1,1);
    hnArt(g,'wasp',0,0,HN.WR*2.45,HN.WR*2.45,Math.atan2(-v.y,Math.abs(v.x)+100)*.45,now+b.ph*50);
    g.restore();
  });
  hnDrawEx(g, W, L, now, 1);
  if (phase === 'draw') W.hives.forEach(h => hnCount(g,'× '+h.n,h.x,h.y-39));
  W.puffs.forEach(([x,y,t]) => {
    const a = (W.t-t)/600; if (a>=1) return;
    g.save(); g.globalAlpha=1-a;
    for (let i=0;i<5;i++) hnArt(g,'spark',x+Math.cos(i*1.257)*(9+a*21),y+Math.sin(i*1.257)*(9+a*21)-a*20,13-a*7);
    g.restore();
  });
  g.font = '20px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#5a3a12';      // 目標與進度(時間條下面)
  const prog = L.goal === 'squash' ? '  ' + (W.kills) + '/' + L.need : L.goal === 'trap' ? '  ' + W.trapped + '/' + Math.max(W.wasps.length + W.hives.reduce((a, h) => a + h.q.length, 0), 1) : '';
  const gt = hnGoal(L).replace('目標:', '') + (phase === 'run' ? prog : ''), gw = g.measureText(gt).width + 58;
  if (L.goal) { g.fillStyle = 'rgba(255,255,255,.82)'; g.beginPath(); g.roundRect ? g.roundRect(512 - gw / 2, 35, gw, 27, 13) : g.rect(512 - gw / 2, 35, gw, 27); g.fill(); g.fillStyle = '#5a3a12'; hnArt(g,'target',532-gw/2,49,22); g.fillText(gt, 525, 49); }      // 只有特別目標(壓扁幾隻 / 全部抓到)的關才顯示
  if (phase === 'draw' && !W.strokes.length && !cur && !o.editor) { const cue = '在畫面上畫線保護小鰻，再按「放虎頭蜂」！', cw = g.measureText(cue).width + 58, cy = L.goal ? 70 : 35; g.fillStyle = 'rgba(255,251,232,.92)'; g.beginPath(); g.roundRect ? g.roundRect(512 - cw / 2, cy, cw, 30, 15) : g.rect(512 - cw / 2, cy, cw, 30); g.fill(); g.strokeStyle = 'rgba(241,225,176,.9)'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#5a3a12'; hnArt(g,'pencil',532-cw/2,cy+15,24); g.fillText(cue, 525, cy + 16); }
  if (phase === 'run') { const f = Math.min(1, W.t / (L.T * 1000)); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(312, 14, 400, 18); g.fillStyle = '#43a047'; g.fillRect(312, 14, 400 * f, 18); g.strokeStyle = '#6b5a3a'; g.lineWidth = 3; g.strokeRect(312, 14, 400, 18); }
}
GAMES.bridge = (play, done, loc, Ls) => {
  const hn = Math.max(0, Math.min(HN.LV.length - 1, (Ls[0] && Ls[0].hn) || 0)), L = (Ls[0] && Ls[0].my) || HN.LV[hn], CH = HN.CH[L.ch];      // Ls[0].my:孩子自己設計的關卡
  let drawn = [], cur = null, ink = L.ink, W = null, phase = 'draw', stopped = false, raf, acc = 0, last = 0, fails = 0, sad = 0, ghost = 0; const told = new Set();
  const eelIm = eelImage(64), BW = HN.W, BH = HN.H, cv0 = '<canvas id="cv" width="' + BW + '" height="' + BH + '" style="position:absolute;left:0;top:40px;touch-action:none"></canvas>';
  play.innerHTML = cv0 + `<div class="say" id="inkbar" style="left:20px;top:0;font-size:22px;padding:0 20px;z-index:3"></div>`;
  const cv = document.getElementById('cv'), g = hidpi(cv, BW, BH), pos = (e, r = cv.getBoundingClientRect()) => { return [(e.clientX - r.left) * BW / r.width, (e.clientY - r.top) * BH / r.height]; };
  const tell = k => { if (told.has(k)) return; told.add(k); toast(HN_TELL[k], 4200); say(HN_TELL[k]); };
  HN.onSound(k => { if (k === 'hole') { SND.soft(); tell('hole'); } });
  const meter = play.querySelector('#inkbar');
  meter.style.pointerEvents = 'none';
  let shown = -1, timer, flash, attempts = 0;
  function showInk() {
    const n = Math.min(12, Math.max(0, Math.ceil(ink / L.ink * 12)));
    if (n === shown) return;
    shown = n;
    meter.innerHTML = hnIcon(L.my ? 'pencil' : hnChapter[L.ch]) + zh(L.my ? L.t : CH.n + ' · ' + (L.i + 1) + '/' + HN.LV.filter(x => x.ch === L.ch).length) + '  ' + zh('墨水') + ' ' + '▮'.repeat(n) + '<span style="opacity:.25">' + '▮'.repeat(12 - n) + '</span>'; }
  function build() { W = HN.world(L, drawn); W.lines = drawn; }
  function reset(keep) { phase = 'draw'; if (!keep) { drawn = []; gs = []; ink = L.ink; } build(); showInk(); }
  // 畫線:只認第一根手指(手掌、第二根手指碰到不會打斷)。取樣、沿邊緣滑、墨水用完的規則在 HN.tracer(hornet.js,hn_check 也用同一個)
  // 經過不能畫的地方,手指位置閃紅色 ✕。一次手勢畫出的幾段線,復原時一起收回
  let pid = null, tr = null, g0 = 0, gs = [], bad = null;
  cv.onpointerdown = e => {
    if (stopped || phase !== 'draw' || pid !== null || e.button > 0) return;
    pid = e.pointerId; try { cv.setPointerCapture(pid); } catch (x) { }
    ghost = 0; g0 = drawn.length; tr = HN.tracer(L, drawn, ink); cur = tr.cur; feed(pos(e));      // 開始畫線,提示虛線就收起來
  };
  function feed(p) {
    tr.feed([Math.max(0, Math.min(BW, p[0])), Math.max(0, Math.min(BH, p[1]))]);
    after();
  }
  function after() {      // tracer 剛剛碰到不能畫的地方 / 剛好用完墨水:閃 ✕、說明一次
    ink = tr.ink;
    if (tr.bad) { bad = { x: tr.bad[0], y: tr.bad[1], t: vnow() }; tr.bad = null; tell('nodraw'); }
    if (tr.dryNow) { tr.dryNow = false; tell('dry'); }
    showInk();
  }
  cv.onpointermove = e => {
    if (e.pointerId !== pid || !cur || phase !== 'draw') return;
    const r = cv.getBoundingClientRect();
    for (const ev of e.getCoalescedEvents?.() || []) feed(pos(ev, r));
    feed(pos(e, r));
  };
  function endStroke() {
    if (cur) { tr.end(); after();
      if (cur.length > 1) drawn.push(cur); }
    cur = null; pid = null; tr = null;
    if (drawn.length > g0) { gs.push(drawn.length - g0); build(); }
  }
  cv.onpointerup = e => { if (e.pointerId === pid) { feed(pos(e)); endStroke(); } };
  cv.onpointercancel = cv.onlostpointercapture = e => { if (e.pointerId === pid) endStroke(); };
  function start() {
    if (stopped || phase !== 'draw') return; if (cur) endStroke();
    attempts++; ghost = 0; sad = 0; flash = null;
    const cl = HN.clean(L, drawn); drawn = cl.lines; if (gs.reduce((a, n) => a + n, 0) !== drawn.length) gs = drawn.map(() => 1); ink = Math.max(0, L.ink - cl.ink); phase = 'run'; build(); acc = 0; last = vnow(); SND.bird(); if (W.strokes.length) tell('fall'); else say('虎頭蜂來了!'); showInk();
  }
  function lose() {
    flash = { t: vnow(), hit: true }; phase = 'draw'; sad = vnow() + 1500; SND.soft(); fails++; perfMiss();
    const t = hnWhy(W, L); toast(t, 3600); say(t); const keep = true; reset(keep);
    if (fails >= 3 && !told.has('help')) { told.add('help'); toast('按右上角的 💡 提示,看看一種畫法!', 3200); }
  }
  function win() {
    phase = 'won'; flash = { t: vnow(), win: true }; SND.ok();
    play.parentElement.querySelectorAll('button').forEach(b => { b.disabled = true; });
    const st = HN.stats(W, { ink: W.ink, lines: drawn }), creative = !!L.cs.f(st, L), first = attempts === 1 && PERF.miss === 0;      // 第 2 顆星:只算第一次放蜂
    const ok = L.goal === 'squash' ? '壓扁 ' + L.need + ' 隻了!' : L.goal === 'trap' ? '全部抓到了!' : '撐住了!', msg = ok + (creative && !(first && PERF.hint) ? '過關,還拿到了創意星!' : '過關!還有別的過法喔,看看創意星的挑戰');
    toast(msg, 2600); say(msg);
    timer = setTimeout(() => !stopped && play.isConnected && done({ ok: [first, creative], solo: 1, rules: STAR_RULES.bridge(Ls[0]), st }), 950);
  }
  function render(now) {
    hnRender(g, W, L, now, { phase, bad, cur, ghost, sad, eelIm });
    if (!flash) return;
    const a = (now - flash.t) / (flash.win ? 900 : 480);
    if (a >= 1) { flash = null; return; }
    g.save(); g.globalAlpha = Math.min(1, 1.3-a);
    g.strokeStyle = flash.hit ? '#ed6252' : flash.win ? '#ffc452' : '#3cb9ad';
    g.lineWidth = 12*(1-a); g.strokeRect(0,0,BW,BH);
    if (flash.win) for (let i=0;i<9;i++) hnArt(g,'spark',BW/2+(i-4)*(22+60*a),260-160*Math.sin(Math.PI*a)+Math.cos(i*3)*36,38);
    else if (!flash.hit) hnArt(g,'wind',flash.x,flash.y-a*35,38);
    g.restore();
  }
  // 入門關前兩秒慢慢加速，物理仍維持每秒 60 步，參考解不變。
  const ease = !L.my && hn < 6 ? (6-hn)*.05 : 0;
  const eelRects = HN.eelRects(L);
  const loop = now => {
    if (phase === 'run') {
      acc += Math.max(0, Math.min(80, now-last)) * (1-ease*Math.max(0,1-W.t/2000)); last = now; W.stun = typeof zapped === 'function' && zapped() ? 1 : 0;
      while (acc >= 1000 / 60 && phase === 'run') {
        acc -= 1000 / 60; const score = W.puffs.length, nk = W.alarms, mv = W.objs.reduce((a, o) => a + o.moved, 0); HN.step(W);
        if (W.puffs.length > score) SND.pop();
        for (const w of W.wasps) {
          if (!w.alive || w.inPit != null || w.evaded) continue;
          const d = Math.min(...eelRects.map(e => HN.circleRect(w.x,w.y,e)[0]));
          if (d < 60) w.close = true;
          if (w.close && d > 90) {
            w.evaded = true; flash = { t: now, x: w.x, y: w.y }; SND.pop();
          }
        }
        if (W.alarms > nk) tell('alarm'); if (W.smoke.length) tell('smoke'); if (W.trapped) tell('bait'); if (W.objs.reduce((a, o) => a + o.moved, 0) > mv + 6) tell('push'); HN_TRIG.forEach(([k, f]) => { if (!told.has(k) && f(W)) tell(k); });
        if (!told.has('wind') && (L.winds || []).length && W.wasps.some(w => w.alive && L.winds.some(z => w.x > z.x && w.x < z.x + z.w && w.y > z.y && w.y < z.y + z.h))) tell('wind');
        if (W.lost) { lose(); break; } else if (W.won) { win(); break; }
      }
    }
    render(now); if (!stopped && (phase !== 'won' || flash)) raf = vRAF(loop);
  };
  function control(key, label, x, fn, cls = '') {
    const b = put(play, btn(label, x, 600, fn, cls, key === 'wasp' ? 286 : 208));
    b.insertAdjacentHTML('afterbegin', hnIcon(key,34));
    b.style.touchAction = 'manipulation';
    // 畫完立即按放蜂時，觸控瀏覽器可能略過合成 click。start 有階段鎖，兩個事件只會放一次。
    if (key === 'wasp') b.onpointerup = e => {
      if (e.pointerType !== 'touch' || !e.isPrimary || pid !== null) return;
      const r = b.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) start();
    };
  }
  control('wasp','放虎頭蜂',369,start,'go');
  control('retry','重試',730, () => { if (phase === 'won') return; if (cur) { cur = null; pid = null; tr = null; } ghost = 0; flash = null; sad = 0; reset(false); say('重新來一次,把線畫好再放虎頭蜂。'); });      // 任何時候都能按:蜂收回去、畫的線全部清掉,回到還沒開始的樣子
  control('undo','上一步',86, () => { if (phase === 'draw' && drawn.length && !cur) { const n = gs.pop() || 1; drawn.splice(-n); ink = Math.max(0, L.ink - drawn.reduce((sum, pl) => sum + hnLen(pl), 0)); build(); showInk(); } });
  reset(false); raf = vRAF(loop);
  const know = L.i === 0 ? CH.know : '';      // 每章第一關多說一段知識
  if (!L.my) say(CH.n + ',' + L.t + '。' + (L.goal ? hnGoal(L) + '。' : '') + L.intro + know);
  let hc = 0;      // 💡 按第幾次:單數次 = 提示虛線和畫法,雙數次 = 創意星的方向(只有文字)
  window.__hn = { L, get W() { return W; }, get phase() { return phase; }, get drawn() { return drawn; }, get fails() { return fails; }, get ghost() { return ghost; }, start, addLine: pl => { drawn.push(pl); gs.push(1); build(); }, reset };
  return {
    stop() {
      stopped = true; clearTimeout(timer); vCAF(raf); HN.onSound(null);
      if (window.__hn?.start === start) delete window.__hn;
    },
    hint() {      // 虛線一直顯示,到開始畫線或按重試才收起來;自訂關卡不出聲,只打開說明框
      if (L.my) return HN.myHelp(L);
      const t = ++hc % 2 ? (ghost = 1, L.hint) : '創意星:' + L.cs.t + '。' + L.idea; say(t); toast(t, 4200);
    }
  };
};
