'use strict';
// 獨立試玩只使用 T。嵌入正式小鎮時，也只回傳玩家選的地點。
const TownFacilities = (() => {
  const names = new Map(Object.entries({shop:'商店街', port:'漁港', bank:'銀行', factory:'加工坊', bay:'海灣新區', cafe:'海風咖啡屋', museum:'小鎮博物館'}));
  const trial = new Map();
  const name = key => names.get(key);
  function register(key, open) {
    if (!names.has(key) || trial.has(key) || typeof open !== 'function') throw new Error('小鎮設施登記錯誤');
    trial.set(key, open);
  }
  function enter(key) {
    const open = trial.get(key);
    if (!open || $('.mask',stage)) return;
    if (key==='cafe'||key==='museum'||location.origin === 'null' || !window.frameElement?.classList.contains('town3d-frame')) return open();
    const title = key === 'shop' ? '雜貨舖' : name(key);
    const w = win({t:name(key), w:820, h:330, cls:'tf-choice',
      html:`<p>${zh('正式遊戲和試玩的錢、物品和進度分開保存。')}</p>
        ${btn('正式遊戲的'+title, 'g tf-official')} ${btn('試玩活動','w tf-trial')}`});
    tap($('.tf-official', w.el), () => {
      w.close();
      saveNow();
      window.parent.postMessage({type:'town.visit', key}, location.origin);
    });
    tap($('.tf-trial', w.el), () => { w.close(); open(); });
  }

  function directory(key) {
    const {JIC} = TOWNART, {JOB,carChoices} = PAGE.town.rules;
    const activity = id => [id,JOB[id].n,JIC[id],() => go('town',{job:id,from:'book'})];
    const last = T.town.works.florist;
    const flowers = Array.isArray(last?.stems) && last.stems.length === 3 &&
      last.stems.every(i => Number.isInteger(i) && colors[i]) ? arrangement(last.stems,last.pot) : ITEM.flower.ic;
    const list = key === 'shop' ? [
      ['supplies','雜貨舖',JIC.granny,supplies], activity('store'), ['florist','花店',flowers,florist],
      activity('plate'), activity('craft'), activity('window'),
      ['station','車站寄包裹',train(),station], activity('pack'),
      ['gas',JOB.gas.n,JIC.gas,async () => {
        const n = await choose('今天想幫什麼忙？', [
          {pic:JIC.gas,t:'加油和洗車'}, {pic:ICN.drop,t:'直接洗車'}
        ]);
        if (n < 0) return;
        const picker = win({t:'今天洗哪一台？',w:880,h:650,cls:'tf-vehicles',html:'<div class="tf-vehicle-grid"></div>'});
        for (const {id,t,pic} of carChoices()) {
          const b=el(`<button data-vehicle="${id}">${pic}<span>${zh(t)}</span></button>`,$('.tf-vehicle-grid',picker.el));
          tap(b,() => { picker.close(); go('town',{job:'gas',from:'book',car:id,washOnly:n === 1}); });
        }
      }]
    ] : [
      activity('juice'), ['quality','檢查果醬',ITEM.berry.ic,quality],
      ['dye','毛線工坊染色',ITEM.wool.ic,() => CRAFT.open({type:'bandana'})],
      ['knit','編織圍巾',ITEM.ribbon.ic,() => CRAFT.open({type:'scarf'})]
    ];
    const w = win({t:name(key), w:926, h:key === 'shop' ? 640 : 480, cls:'tf-directory'});
    TownResidents.greet(w.el,key);
    const grid = el(`<div class="tf-grid" style="--cols:${key === 'shop'?3:2}"></div>`, w.el);
    for (const [id,title,pic,run] of list) {
      const b = el(`<button data-job="${id}"><span>${pic}</span><b>${zh(title)}</b></button>`, grid);
      tap(b, () => { SND.pop(); w.close(); run(); });
    }
  }

  // 商店街的材料可在既有手作桌使用，結帳前先顯示餘額及購買數量。
  function supplies() {
    const w = win({t:'雜貨舖',w:840,h:490,cls:'tf-counter'});
    const items = ['wool','cloth','ribbon','bead'];
    function draw() {
      w.el.innerHTML = `<p>${zh(`每份 5 元。你有 ${T.money} 元。`)}</p>
        <div class="tf-grid" style="--cols:4">${items.map(id => `<button data-item="${id}"><span>${ITEM[id].ic}</span>
        <b>${zh(ITEM[id].n+' × '+has(id))}</b></button>`).join('')}</div><div class="tf-bill"></div>`;
      $$('[data-item]', w.el).forEach(b => tap(b, () => {
        const id = b.dataset.item, bill = $('.tf-bill',w.el);
        bill.innerHTML = '<span>'+zh('買一份'+ITEM[id].n+'嗎？')+'</span>'+btn('付 5 元','g tf-pay');
        tap($('.tf-pay',bill), () => {
          if (!cash(-5)) return toast('錢不夠，先去幫忙吧！');
          give(id); saveNow(); SND.coin(); draw();
        });
      }));
    }
    draw();
  }

  const colors = [['粉紅','#fa9db6'],['黃色','#ffe880'],['紫色','#bf99e8'],['白色','#fffdf2']];
  function flower(i) {
    const {G,E,C} = TOWNART;
    return Array.from({length:6},(_,k)=>G(0,0,1,E(0,-12,8,11,colors[i][1]),60*k)).join('')+C(0,0,7,'#ffa642');
  }
  function arrangement(stems, pot) {
    const {G,P,R,E} = TOWNART;
    return svg(220,185,E(110,168,78,9,'#d7bd8f','stroke="none"')+
      stems.map((i,j)=>G(110,145,1,P('M0 0V-90 M0 -33Q-27 -36 -26 -56Q-12 -56 0 -33','#7fb881')+
        G(0,-92,1.32,flower(i)),[0,-35,35][j])).join('')+
      (pot ? P('M62 114H158L145 163Q110 172 75 163Z','#ee9765')+R(54,105,112,18,'#ffd4a4',6) :
        P('M52 86L110 169L168 86Q110 110 52 86Z','#fff1cd')+
        P('M110 130Q62 96 86 149L110 130Q154 97 134 149Z','#f58589')),2.5);
  }
  function florist() {
    const w = win({t:'花店',w:900,h:645,cls:'tf-counter'});
    const kinds = ['花束','盆栽'], guest = pick1(['granny','cat','bun']);
    const want = rnd(colors.length), order = rnd(2), stems = [];
    let pot = 0;
    function draw() {
      w.el.innerHTML = `<div class="tf-scene"><div class="tf-guest">${npc(guest)}</div>${arrangement(stems,pot)}</div>
        <p>${zh(`${NPC[guest].n}想要${kinds[order]}，請放三朵花，至少一朵是${colors[want][0]}的。`)}</p>
        <div class="row c">${colors.map(([n],i)=>btn(n,'w s tf-flower',svg(52,52,TOWNART.G(26,26,1,flower(i))))).join('')}</div>
        <div class="row c">${btn('拿掉一朵','w tf-undo')}${btn('換成'+kinds[1-pot],'tf-pot')}${btn('送給客人','g tf-send')}</div>`;
      $$('.tf-flower',w.el).forEach((b,i) => tap(b, () => {
        if (stems.length === 3) return toast('先拿掉一朵再換花。');
        stems.push(i); SND.pop(); draw();
      }));
      tap($('.tf-undo',w.el), () => { stems.pop(); draw(); });
      tap($('.tf-pot',w.el), () => { pot = 1-pot; draw(); });
      tap($('.tf-send',w.el), () => {
        if (stems.length !== 3 || !stems.includes(want) || pot !== order) return toast('看看客人需要哪一種花，再試一次。');
        T.town.works.florist = {guest, stems, pot};
        saveNow(); SND.heart();
        w.el.innerHTML = `<div class="tf-scene">${arrangement(stems,pot)}</div><p>${zh(NPC[guest].n+'說「就是這個顏色，謝謝你！」')}</p>${btn('再接一張訂單','g')}`;
        tap($('button',w.el), () => { w.close(); florist(); });
      });
    }
    draw();
  }

  function train() {
    const {R,C,P} = TOWNART;
    return svg(140,90,R(6,30,126,40,'#9bd7c3',9)+R(71,9,46,48,'#f7ac77',7)+R(79,16,30,26,'#d6efff',5)+
      R(65,6,58,8,'#e77a77',4)+P('M120 35V16H132V40Z','#f7ac77')+
      [20,50,86,117].map(x=>C(x,72,11,'#747483')+C(x,72,4,'#ffe4a7')).join(''));
  }
  function station() {
    const w = win({t:'車站寄包裹',w:850,h:542,cls:'tf-counter'});
    const stops = ['星星鎮','月亮灣','彩虹村'], goods = ['corn','berry','apple'];
    const guest = pick1(['rabbit','otter','squirrel']), stop = pick1(stops), item = pick1(goods);
    const prompt = NPC[guest].n+'從'+stop+'來，想寄一箱'+ITEM[item].n+'回家。';
    w.el.innerHTML = `<div class="tf-scene"><div class="tf-guest">${npc(guest)}</div>${train()}</div>
      <p>${zh(prompt)}</p><div class="row c">${goods.map(id=>btn(ITEM[id].n,'w tf-load',ITEM[id].ic)).join('')}</div>`;
    const options = $('.row',w.el);
    $$('.tf-load',w.el).forEach((b,i) => tap(b, () => {
      if (goods[i] !== item) return toast('請再看一次貨物的名字。');
      SND.pop();
      $('.tf-scene',w.el).insertAdjacentHTML('beforeend',`<div class="tf-cargo">${ITEM[item].ic}</div>`);
      options.innerHTML = stops.map(n=>btn('送到'+n,'g tf-stop')).join('');
      $$('.tf-stop',w.el).forEach((button,j) => tap(button, () => {
        if (stops[j] !== stop) return toast('再問問客人要送到哪裡。');
        SND.bell();
        $('.tf-scene',w.el).classList.add('tf-leave');
        $('p',w.el).innerHTML = zh(ITEM[item].n+'送到'+stop+'了，收到一張感謝卡！');
        options.innerHTML = btn('迎接下一位','g');
        tap($('button',options), () => { w.close(); station(); });
      }));
    }));
  }

  function quality() {
    const w = win({t:'檢查果醬',w:870,h:550,cls:'tf-counter'});
    const fruit = ['apple','berry','lemon'], batch = shuf(fruit);
    function draw() {
      const id = batch.pop();
      w.el.innerHTML = `<p>${zh('照著水果幫果醬貼上標籤。')}</p>
        <div class="tf-belt"><div>${TOWNART.JIC.juice}<span>${ITEM[id].ic}</span></div></div>
        <div class="row c">${fruit.map(k=>btn(ITEM[k].n+'果醬','w tf-label')).join('')}</div>
        <p>${zh(`已經裝箱 ${2-batch.length} / 3 瓶`)}</p>`;
      $$('.tf-label',w.el).forEach((b,i) => tap(b, () => {
        if (fruit[i] !== id) return toast('看看瓶子上的水果，再選一次。');
        if (batch.length) { SND.pop(); draw(); return; }
        SND.ok();
        w.el.innerHTML = `<div class="tf-scene">${TOWNART.JIC.pack}</div><p>${zh('三瓶都裝好了，可以出貨了！')}</p>${btn('去裝貨車','g')}`;
        tap($('button',w.el), () => go('town',{job:'pack',from:'book'}));
      }));
    }
    draw();
  }
  register('shop', () => directory('shop'));
  register('factory', () => directory('factory'));
  function table(key, rounds) {
    const w=win({t:name(key),w:820,h:540,cls:'tp-panel'});
    TownResidents.greet(w.el,key);
    const body=el('<div class="tf-table"></div>',w.el);
    let step=0;
    function draw(){
      body.replaceChildren();
      if(step===rounds.length){
        el('<p>'+zh('展示櫃整理好了！')+'</p>',body);
        tap(el(btn('再做一次','w'),body),()=>{step=0;draw();});
        return;
      }
      const [text,wanted,options]=rounds[step];
      const note=el('<p aria-live="polite">'+zh(text)+'</p>',body);
      const buttons=el('<div class="tp-grid"></div>',body);
      for(const id of options){
        const b=el(btn(ITEM[id].n,'w',ITEM[id].ic),buttons);
        b.dataset.tableItem=id;
        tap(b,()=>{
          if(id!==wanted){SND.soft();note.innerHTML=zh('再試一件。'+text);return;}
          SND.ok();step++;draw();
        });
      }
    }
    draw();
  }
  function cafe() {
    const recipes = [
      ['野莓牛奶', '牛奶加上三顆野莓，放在你喜歡的位置。', 'milk', 'berry', 3],
      ['蘋果可可', '倒入可可，再放兩片蘋果。', 'cocoa', 'apple', 2],
      ['雙色奶泡', '牛奶和可可都倒一些，再用奶泡畫圖。', 'mix', 'foam', 1]
    ];
    const tools = [
      ['milk', '牛奶', ITEM.milk.ic, '#fff2cf'], ['cocoa', '可可', svg(56,56,'<path d="M9 23H47L42 48H14Z" fill="#c18a67"/><ellipse cx="28" cy="23" rx="19" ry="7" fill="#8e4e32"/><path d="M23 13q-6-5 1-10m8 10q-6-5 1-10" stroke="#ab7859"/>'), '#8e4e32'],
      ['foam', '奶泡', ICN.drop, '#fffcef'], ['berry', '野莓', ITEM.berry.ic, '#b63f6d'],
      ['apple', '蘋果', ITEM.apple.ic, '#df795f'], ['stir', '攪拌', ICN.spark, '#ad7958']
    ];
    const w = win({t:name('cafe'), w:952, h:690, cls:'tf-cafe', onClose:() => stop()});
    w.el.innerHTML = `<div class="tf-cafe-game"><aside><div class="tf-cafe-host">${TownResidents.portrait('pigchef')}</div>
      <label><span>${zh('今天想做哪一杯？')}</span><select aria-label="選擇飲品">${recipes.map(([n],i)=>`<option value="${i}">${n}</option>`).join('')}<option value="3">自由調飲</option></select></label>
      <p class="tf-cafe-order"></p><p class="tf-cafe-level" aria-live="polite"></p></aside>
      <div class="tf-cafe-work"><canvas width="400" height="340" aria-label="飲品工作台"></canvas>
      <div class="tf-cafe-tools">${tools.map(([k,n,ic])=>`<button data-tool="${k}" aria-pressed="false">${ic}<span>${zh(n)}</span></button>`).join('')}</div>
      <p class="tf-cafe-note" aria-live="polite"></p>
      <div class="row c">${btn('倒掉重做','w tf-empty')}${btn('送給客人','g tf-serve')}</div></div></div>`;
    const canvas = $('canvas',w.el), ctx = canvas.getContext('2d'), note = $('.tf-cafe-note',w.el);
    const level = $('.tf-cafe-level',w.el), order = $('.tf-cafe-order',w.el), menu = $('select',w.el);
    let dots = [], milk = 0, cocoa = 0, tool = 'milk', held, served = false, stirred = 0, sound = 0;
    const center = [200,168], inside = (x,y) => Math.hypot(x-center[0],y-center[1]) < 125;
    const liquid = () => milk + cocoa;
    const message = text => { note.innerHTML = zh(text); };
    function reset() {
      dots = []; milk = cocoa = stirred = sound = 0; served = false; held = null;
      $('.tf-serve span',w.el).innerHTML = zh('送給客人');
      level.innerHTML = zh('杯子還是空的。'); order.innerHTML = zh(recipes[+menu.value]?.[1] || '試試不同配方，畫出自己的圖案。');
      select('milk');
    }
    function select(k) {
      tool = k;
      for (const b of $$('[data-tool]',w.el)) b.setAttribute('aria-pressed',String(b.dataset.tool === k));
      message(k === 'stir' ? '在杯裡繞圈，看看顏色怎麼變。' : k === 'milk' || k === 'cocoa'
        ? '按住杯裡倒入飲品，放開就會停。' : k === 'foam' ? '用手指在杯裡畫奶泡。' : '在杯裡點一下，放一份水果。');
    }
    function add(k,x,y) {
      if (!inside(x,y)) return;
      if (k === 'milk' || k === 'cocoa') {
        if (liquid() >= 100) return;
        if (k === 'milk') milk++; else cocoa++;
        if (liquid() % 5 === 0 || liquid() === 1) level.innerHTML = zh(`杯中分量 ${liquid()}%`);
        if (liquid() % 7 === 1) SND.water();
      } else if (liquid() < 8) {
        message('先倒一點飲品，再加奶泡或水果。'); return;
      }
      dots.push({k,x,y,age:0,r:k === 'milk' || k === 'cocoa' ? 7 + Math.random()*7 : 9 + Math.random()*4});
      if (dots.length > 420) {
        const old = dots.findIndex(d => d.k === 'milk' || d.k === 'cocoa' || d.k === 'foam');
        dots.splice(old < 0 ? 0 : old, 1);
      }
    }
    function pos(x,y) {
      const b = boxOf(canvas);
      return [(x-b.x)*400/b.w,(y-b.y)*340/b.h];
    }
    drag(canvas, {
      down(x,y) {
        const [a,b] = pos(x,y);
        if (served || !inside(a,b)) return false;
        held = {x:a,y:b,clock:0};
        if (tool !== 'stir') add(tool,a,b);
        if (tool === 'berry' || tool === 'apple') SND.pop();
      },
      move(x,y) {
        if (!held) return;
        const [a,b] = pos(x,y), distance = Math.hypot(a-held.x,b-held.y);
        if (tool === 'foam') {
          const count = Math.ceil(distance/7);
          for (let i=1; i<=count; i++) add(tool,held.x+(a-held.x)*i/count,held.y+(b-held.y)*i/count);
        }
        if (tool === 'stir' && liquid() && inside(a,b)) {
          stirred += distance; sound += distance;
          if (sound > 50) { sound = 0; SND.rub(); }
          for (const d of dots) {
            const dx = d.x-held.x, dy = d.y-held.y;
            const force = Math.max(0,1-Math.hypot(dx,dy)/105)*.65;
            const nx = d.x+(a-held.x)*force, ny = d.y+(b-held.y)*force;
            if (inside(nx,ny)) { d.x = nx; d.y = ny; }
          }
        }
        held.x = a; held.y = b;
      },
      up() { held = null; }
    });
    function circle(x,y,r,fill) {
      ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fillStyle = fill; ctx.fill();
    }
    const stop = loop(dt => {
      if (held && (tool === 'milk' || tool === 'cocoa')) {
        held.clock += dt;
        while (held.clock > .037) { held.clock -= .037; add(tool,held.x,held.y); }
      }
      ctx.clearRect(0,0,400,340);
      circle(203,178,156,'#8a5c4030'); circle(200,168,156,'#fff4df'); circle(200,168,148,'#e1b889');
      circle(200,168,139,'#fffbee'); circle(287,262,25,'#fffbee');
      ctx.save(); ctx.beginPath(); ctx.arc(200,168,125,0,Math.PI*2); ctx.clip();
      const color = liquid() ? Math.floor(90 - 57*cocoa/liquid()) : 78;
      const base = ctx.createRadialGradient(166,132,10,200,168,131);
      base.addColorStop(0,`hsl(36 57% ${color+7}%)`);
      base.addColorStop(1,`hsl(26 44% ${color-9}%)`);
      circle(200,168,126,base);
      for (const d of dots) {
        d.age += dt;
        if (d.k === 'milk' || d.k === 'cocoa') ctx.globalAlpha = Math.max(0,(.52 - d.age*.37)/(1+stirred/230));
        const c = tools.find(t=>t[0] === d.k)[3];
        circle(d.x,d.y,d.r,c);
        if (d.k === 'berry') circle(d.x-2,d.y-2,d.r*.46,'#d76f91');
        if (d.k === 'apple') circle(d.x-1,d.y-2,d.r*.76,'#ffdf9f');
        if (d.k === 'foam') circle(d.x-2,d.y-2,d.r*.39,'#fff');
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    },canvas);
    for (const b of $$('[data-tool]',w.el)) tap(b,()=>{ if (!served && !held) { SND.pop(); select(b.dataset.tool); } });
    menu.addEventListener('change',reset);
    tap($('.tf-empty',w.el),reset);
    tap($('.tf-serve',w.el),() => {
      if (served) { menu.value = (+menu.value+1)%4; reset(); return; }
      if (liquid() < 12) { message('杯裡還太少，再倒一點吧！'); return; }
      const recipe = recipes[+menu.value];
      if (recipe) {
        const [, , base, topping, count] = recipe;
        const rightBase = base === 'milk' ? milk >= 12 && !cocoa : base === 'cocoa' ? cocoa >= 12 && !milk : milk >= 8 && cocoa >= 8;
        if (!rightBase || dots.filter(d=>d.k === topping).length < count) {
          SND.soft(); message('再看看客人的點單，還少了什麼呢？'); return;
        }
      }
      served = true; held = null; SND.ok();
      $('.tf-serve span',w.el).innerHTML = zh('做下一杯');
      canvas.animate([{transform:'scale(1)'},{transform:'scale(1.06)'},{transform:'scale(1)'}],{duration:480});
      message('阿福把這杯端給客人了！再點一次換下一杯。');
    });
    reset();
  }
  register('cafe',()=>CafeShop.open(cafe));
  register('museum',()=>table('museum',[
    ['找一件從海邊帶回來的展品。','shell',['shell','flower','wool']],
    ['找一件從羊身上剪下來的材料。','wool',['bead','wool','shell']],
    ['找一件開在田裡的展品。','flower',['bead','ribbon','flower']]
  ]));
  return {register,name,enter};
})();
