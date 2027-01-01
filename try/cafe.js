'use strict';
// 店內用自己的收支和材料。只在交杯、進貨或打烊時保存。
const CafeShop = (() => {
  const MENU = {
    short: {n:'濃縮咖啡', price:5},
    heart: {n:'愛心拿鐵', price:8, marks:[[159,129],[224,129],[192,168]], pull:[119,209],
      guide:'低一點倒奶泡，先畫兩個圓，再往中間和下方拉。'},
    leaf: {n:'葉子拿鐵', price:10, marks:[[163,166],[213,164],[173,133],[204,120]], pull:[186,92],
      guide:'從下面開始，左右倒出葉片，一路畫窄，再向上拉出葉梗。'},
    flower: {n:'花朵拿鐵', price:12, marks:[[192,109],[237,146],[215,191],[169,191],[148,146],[192,153]], pull:null,
      guide:'沿著提示點倒一圈奶泡，最後在中間點一下。'}
  };
  const REGULARS = ['otter','bun','owl','rabbit','frog','cat','granny','pangolin','dog','squirrel','bear'];
  function state() {
    T.cafe ||= {coins:12, bean:4, milk:3, served:0, day:1, queue:[], sales:0, pitcher:false, gallery:[]};
    return T.cafe;
  }
  function menuFor(served) {
    return Object.keys(MENU).slice(0,served >= 6 ? 4 : served >= 3 ? 3 : 2);
  }
  function startShift(s) {
    const choices=menuFor(s.served);
    const ids=s.day===1 ? ['short','heart','heart'] : Array.from({length:3},(_,i)=>choices[(i+s.day-2)%choices.length]);
    s.queue=ids.map((id,i)=>({id,guest:REGULARS[(s.day-1+i)%REGULARS.length]}));
    s.sales=0; save();
  }
  const gauge = (name, lo, hi) => `<div class="cs-gauge" style="--lo:${lo}%;--hi:${hi}%"><span>${zh(name)}</span><progress max="100" value="0" aria-label="${name}"></progress></div>`;
  const cupArt = svg(90,72,'<ellipse cx="42" cy="59" rx="36" ry="10" fill="#c0ddd7"/><path d="M68 28q25-6 16 12-5 9-17 6" fill="none" stroke-width="5"/><path d="M14 22h57q-2 37-29 39-25-2-28-39Z" fill="#edf5ed"/><ellipse cx="42" cy="22" rx="28" ry="8" fill="#ad7249"/>');
  function open(free) {
    const s=state(), w=win({t:'海風咖啡屋',w:980,h:720,cls:'cs-shop'});
    let dispose = () => {};
    const switchView = html => { dispose(); dispose=()=>{}; w.el.innerHTML=html; };
    const button = (parent,text,fn,cls='w') => tap(el(btn(text,cls),parent),fn);
    const top = () => `<div class="cs-bar"><b>${zh(`營業第 ${s.day} 天`)}</b><span>${zh(`店裡的錢 ${s.coins} 元`)}</span><span>${zh(`咖啡豆 ${s.bean} 份`)}</span><span>${zh(`牛奶 ${s.milk} 份`)}</span></div>`;
    const close = w.close;
    w.close = () => { dispose(); close(); };
    // win 的關閉按鈕由同一個物件呼叫 close。
    function lobby() {
      const choices = menuFor(s.served);
      const rank = s.served>=6 ? '花朵拿鐵' : s.served>=3 ? '葉子拿鐵' : '愛心拿鐵';
      switchView(`${top()}<div class="cs-lobby"><section class="cs-room"><div class="cs-host">${npc('pigchef',{mood:'happy',arm:'wave'})}</div>
        <div class="cs-room-title">${zh(s.queue.length?'客人在等你接單':'開門迎接客人')}</div><div class="cs-tickets"></div></section>
        <aside class="cs-office"><b>${zh('今日菜單')}</b><div class="cs-menu">${choices.map(id=>`<span>${zh(MENU[id].n)}</span>`).join('')}</div>
        <p>${zh(`已送出 ${s.served} 杯・${rank}已開放`)}</p><div class="cs-buy"></div><p class="cs-note" aria-live="polite"></p></aside></div>
        <div class="row c cs-bottom"></div>`);
      const tickets=$('.cs-tickets',w.el), bottom=$('.cs-bottom',w.el), buy=$('.cs-buy',w.el);
      if (s.queue.length) s.queue.forEach((q,i)=>{
        const b=el(`<button class="cs-ticket" data-order="${i}"><div>${TownResidents.portrait(q.guest)}</div><b>${zh(TownResidents.name(q.guest))}</b><span>${zh(MENU[q.id].n)}</span></button>`,tickets);
        tap(b,()=>{
          if (!s.bean || (q.id!=='short' && !s.milk)) {
            $('.cs-note',w.el).innerHTML=zh('材料不夠了，先到右邊補貨。');
            return;
          }
          SND.pop(); barista(q);
        });
      });
      const sale = (price,apply) => {
        if (s.coins<price) { $('.cs-note',w.el).innerHTML=zh('店裡的錢還不夠，可以先服務下一位客人。'); return; }
        s.coins-=price; apply(); save(); SND.coin(); lobby();
      };
      button(buy,'補咖啡豆・3 元',()=>sale(3,()=>s.bean+=3));
      button(buy,'補牛奶・3 元',()=>sale(3,()=>s.milk+=3));
      if (!s.pitcher) button(buy,'換細嘴奶壺・15 元',()=>sale(15,()=>s.pitcher=true));
      else el(`<p>${zh('細嘴奶壺已備好。')}</p>`,buy);
      if (!s.queue.length) {
        button(bottom,s.sales?'開始下一天':'開門營業',()=>{
          if(s.sales) s.day++;
          startShift(s); SND.bell(); lobby();
        },'g').classList.add('cs-open');
      } else if (!s.bean || (!s.milk && s.queue.every(q=>q.id!=='short'))) {
        button(tickets,'領一份備用材料',()=>{ s.bean=Math.max(s.bean,1); s.milk=Math.max(s.milk,1); save(); lobby(); });
      }
      button(bottom,'自由調飲',()=>{ w.close();free(); }).classList.add('cs-free');
      if (s.gallery.length) button(bottom,'成品相簿',gallery);
    }
    function gallery() {
      switchView(`${top()}<div class="cs-gallery">${s.gallery.map(photo=>{
        const dots=photo.dots.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff2d2"/>`).join('');
        return `<figure>${svg(384,320,'<circle cx="192" cy="155" r="132" fill="#e5eddf"/><circle cx="192" cy="155" r="108" fill="#a67143"/>'+dots,2)}<figcaption>${zh(MENU[photo.id].n)}</figcaption></figure>`;
      }).join('')}</div><div class="row c cs-bottom"></div>`);
      button($('.cs-bottom',w.el),'回到店裡',lobby);
    }

    function barista(order) {
      const recipe=MENU[order.id];
      let stage='grind', ground=0, measure=0, held=null, base=0, cut=0, foam=[], angle=null, guide=true, steam=0;
      let marks=recipe.marks?.map(([x,y])=>({x,y,lit:false})) || [];
      const brass='#b99659', mug='#e7efe1';
      switchView(`${top()}<div class="cs-workbench"><aside class="cs-order"><div class="cs-customer">${TownResidents.portrait(order.guest)}</div>
        <b>${zh(TownResidents.name(order.guest))}</b><span>${zh(recipe.n)}</span>
        <ol></ol><div class="row c"></div></aside>
        <section class="cs-station"><canvas width="384" height="320" aria-label="咖啡工作台"></canvas><div class="cs-controls"></div>
        <p class="cs-note" aria-live="polite"></p></section></div>`);
      const canvas=$('canvas',w.el), ctx=canvas.getContext('2d'), controls=$('.cs-controls',w.el), note=$('.cs-note',w.el);
      const tell = msg => { note.innerHTML=zh(msg); };
      const stages = recipe.marks ? ['grind','tamp','brew','steam','pour','serve'] : ['grind','tamp','brew','serve'];
      const labels={grind:'磨豆',tamp:'壓粉',brew:'沖咖啡',steam:'打奶泡',pour:'拉花',serve:'送出'};
      const selected = value => stage===value;
      const status = () => {
        $('ol',w.el).innerHTML=stages.map(k=>`<li class="${stage===k?'on':stages.indexOf(k)<stages.indexOf(stage)?'done':''}">${zh(labels[k])}</li>`).join('');
      };
      button($('.cs-order .row',w.el),'回到店裡',lobby);
      function advance(next) {
        stage=next; held=null; measure=0; angle=null;
        status();
        controls.replaceChildren();
        if (next==='grind') {
          tell('繞著磨豆機轉圈，看豆子變成咖啡粉。');
          controls.innerHTML=gauge('磨豆進度',99,100);
          button(controls,'轉動磨豆機',()=>grind(23));
        } else if (next==='tamp') {
          tell('把咖啡粉壓平，水才能均勻流過。');
          button(controls,'壓平咖啡粉',()=>{ SND.rub(); advance('brew'); },'g');
        } else if (next==='brew' || next==='steam') {
          const milk=next==='steam';
          tell(milk?'按住讓牛奶起泡，指針到綠色就放開。':'按住沖咖啡，分量到綠色就放開。');
          controls.innerHTML=gauge(milk?'奶泡進度':'杯中分量',46,79);
          const hold=el(btn(milk?'按住打奶泡':'按住沖咖啡','g cs-hold'),controls);
          const finish = () => {
            held=null;
            if (measure>=46 && measure<=79) {
              SND.ok();
              if (milk) steam=measure;
              advance(milk?'pour':recipe.marks?'steam':'serve');
            } else {
              SND.soft(); measure=0;
              tell('再試一次，看到綠色區間就放開。');
            }
          };
          drag(hold,{
            down(){ held={machine:true}; },
            up(x,y,moved,ev){ if(ev.type==='pointercancel') {held=null;measure=0;return;} finish(); }
          });
          hold.addEventListener('keydown',ev=>{
            if(ev.key===' ' && !ev.repeat){ev.preventDefault();held={machine:true};}
          });
          hold.addEventListener('keyup',ev=>{ if(ev.key===' ' && held?.machine){ev.preventDefault();finish();} });
        } else if (next==='pour') {
          let mode='base';
          const modes=[['base','高處注入'],['foam','貼近倒奶泡'],['pull','拉出細線']];
          for(const [k,title] of modes) {
            const b=button(controls,title,()=>pick(k));
            b.dataset.pour=k;
          }
          button(controls,'重畫',()=>{
            base=cut=0;foam=[];marks.forEach(p=>p.lit=false);pick('base');
          });
          function pick(k) {
            if (held) return;
            mode=k;
            for(const b of $$('[data-pour]',controls)) b.classList.toggle('cs-selected',b.dataset.pour===k);
            tell(k==='base'?'按住杯面，先讓牛奶和咖啡混合。':k==='foam'?recipe.guide:'沿著中央的虛線移動奶壺。');
          }
          stageMode=()=>mode;
          pick('base');
          const serve=button(controls,'確認拉花',()=>{
            if(!base || !marks.every(p=>p.lit) || (recipe.pull && cut<35)) {
              SND.soft();tell(base?'還有提示點沒畫到，或少了最後那一道細線。':'先從高處倒入一點牛奶。');return;
            }
            SND.ok();advance('serve');
          },'g');
          serve.classList.add('cs-latte-check');
        } else {
          guide=false;
          tell('咖啡做好了，送到客人手上。');
          button(controls,'送給客人',()=>{
            const i=s.queue.indexOf(order);
            if(i<0 || !s.bean || (recipe.marks && !s.milk)) return;
            s.queue.splice(i,1); s.bean--; if(recipe.marks) s.milk--;
            s.coins+=recipe.price; s.sales+=recipe.price; s.served++;
            s.gallery=[{id:order.id,dots:foam.filter((_,i)=>i%2===0).map(p=>[Math.round(p.x),Math.round(p.y),Math.round(p.r)])},...s.gallery].slice(0,6);
            saveNow(); SND.coin();
            switchView(`${top()}<div class="cs-delivered"><div>${npc(order.guest,{mood:'happy',arm:'hold'})}</div>
              ${cupArt}<p>${zh(s.queue.length?`客人收下咖啡，店裡收到 ${recipe.price} 元。`:`今天的客人都收到咖啡了！今日收入 ${s.sales} 元。`)}</p><div class="row c"></div></div>`);
            button($('.cs-delivered .row',w.el),'回到店裡',lobby,'g');
          },'g').classList.add('cs-deliver');
        }
      }
      let stageMode=()=>null;
      const inside=(x,y)=>Math.hypot(x-192,y-155)<103;
      function grind(amount) {
        ground=Math.min(100,ground+amount);
        if(ground===100) { SND.ok();advance('tamp'); }
      }
      function point(x,y) {
        const b=boxOf(canvas);
        return {x:(x-b.x)*384/b.w,y:(y-b.y)*320/b.h};
      }
      function dab(x,y) {
        if (!base || !inside(x,y)) return;
        const last=foam.at(-1), radius=s.pitcher?12:17;
        if (last && Math.hypot(last.x-x,last.y-y)<6) last.r=Math.min(radius+6,last.r+.5);
        else foam.push({x,y,r:radius,vx:0,vy:0});
        if (foam.length>160) foam.shift();
        for(const p of marks) if(Math.hypot(p.x-x,p.y-y)<(s.pitcher?29:23)) p.lit=true;
      }
      drag(canvas,{
        down(x,y) {
          if (!selected('grind') && !selected('pour')) return false;
          const p=point(x,y);
          if (selected('pour') && !inside(p.x,p.y)) return false;
          held={...p,time:0};
          if(selected('pour') && stageMode()==='foam' && !base) tell('先選高處注入，倒一點牛奶。');
          if(selected('pour') && stageMode()==='foam') dab(p.x,p.y);
          if(selected('grind')) angle=Math.atan2(p.y-134,p.x-191);
        },
        move(x,y) {
          if(!held || held.machine) return;
          const p=point(x,y), dx=p.x-held.x, dy=p.y-held.y, d=Math.hypot(dx,dy);
          if(selected('grind')) {
            const a=Math.atan2(p.y-134,p.x-191), diff=a-angle;
            angle=a;
            if(Math.hypot(p.x-191,p.y-134)>26) grind(Math.min(14,Math.abs(Math.atan2(Math.sin(diff),Math.cos(diff)))*14));
          } else if(stageMode()==='foam') {
            const segments=Math.ceil(d/6);
            for(let i=1;i<=segments;i++)dab(held.x+dx*i/segments,held.y+dy*i/segments);
          } else if(stageMode()==='pull' && inside(p.x,p.y) && recipe.pull && Math.abs(p.x-192)<36) {
            const [from,to]=recipe.pull;
            if(Math.min(from,to)-18<p.y && p.y<Math.max(from,to)+18 && dy*(to-from)>0 && marks.every(m=>m.lit)) {
              cut+=Math.abs(dy);
              for(const dot of foam) if(Math.hypot(dot.x-p.x,dot.y-p.y)<32) {
                dot.vx+=(192-dot.x)*.65;dot.vy+=dy*2;
              }
            }
          } else if(stageMode()==='pull' && inside(p.x,p.y) && !recipe.pull) {
            dab(p.x,p.y);
          }
          if(held) {held.x=p.x;held.y=p.y;}
        },
        up(){held=null;angle=null;}
      });
      function shape(x,y,rx,ry,fill,stroke) {
        ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
        ctx.fillStyle=fill;ctx.fill();
        if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke();}
      }
      function rounded(x,y,w,h,r,fill) {
        ctx.beginPath();
        if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);
        ctx.fillStyle=fill;ctx.fill();
      }
      function machine() {
        rounded(95,45,194,206,24,'#e5dbbd');
        ctx.fillStyle='#8e7460';ctx.fillRect(106,204,173,35);
        if(selected('grind')||selected('tamp')) {
          shape(192,134,73,73,'#a1815c','#624b3d');
          shape(192,134,54,54,'#cda976');
          for(let i=0;i<15;i++){
            const a=i*2.4,r=9+i*2.5;
            shape(192+Math.cos(a)*r,134+Math.sin(a)*r,5-ground/26,3-ground/45,'#76523c');
          }
          ctx.save();ctx.translate(192,134);ctx.rotate(ground/12);
          ctx.fillStyle='#654c3b';ctx.fillRect(-5,-4,69,8);shape(64,0,13,13,brass);ctx.restore();
        } else {
          const milk=selected('steam');
          shape(191,91,23,23,'#5c8174');shape(191,91,15,15,'#e7f0dc');
          ctx.fillStyle='#5b6158';ctx.fillRect(178,122,28,45);
          rounded(148,188,87,60,[5,5,30,30],mug);
          shape(192,190,43,15,measure>0?(milk?'#fff3d6':'#9b663c'):'#96948d');
          if(held?.machine) {
            ctx.strokeStyle=milk?'#e5f3e9':'#ad7044';ctx.lineWidth=5;
            ctx.beginPath();ctx.moveTo(192,161);ctx.lineTo(192,189);ctx.stroke();
            for(let i=0;i<9;i++)shape(160+i*8,192-Math.sin(i+measure/5)*6,2.4,2.4,milk?'#fff':'#e7ae72');
          }
        }
      }
      function drink(dt) {
        shape(194,166,144,128,'#92664744');shape(192,155,139,128,'#fcf4dd','#b89a6d');
        shape(313,156,31,23,mug,'#a1b7a5');shape(316,156,15,9,'#bd9b79');
        shape(192,155,120,118,mug,'#a8bba6');
        ctx.save();
        ctx.beginPath();ctx.arc(192,155,108,0,Math.PI*2);ctx.clip();
        const color=ctx.createRadialGradient(159,117,20,192,155,117);
        color.addColorStop(0,base>0?'#d3a16e':'#aa6c40');
        color.addColorStop(.83,base>0?'#b47a4b':'#844c2e');
        color.addColorStop(1,'#d29a5d');
        shape(192,155,108,108,color);
        for(let i=0;i<21;i++) {
          const a=i*2.399+base*.06, r=20+i*3.7;
          shape(192+Math.cos(a)*r,155+Math.sin(a)*r,1.5+(i%4),1,'#f1c07c70');
        }
        for(const p of foam) {
          const nx=p.x+p.vx*dt,ny=p.y+p.vy*dt;
          if(inside(nx,ny)){p.x=nx;p.y=ny;}
          p.vx*=.88;p.vy*=.88;
          shape(p.x,p.y,p.r,p.r*.76,'#fff1cf');
          shape(p.x-2,p.y-2,p.r*.62,p.r*.38,'#fff7e2');
        }
        if(guide && selected('pour')) {
          for(const p of marks) shape(p.x,p.y,8,8,p.lit?'#9db699d4':'#ffe5a7','#80542c');
          if(recipe.pull && stageMode()==='pull') {
            ctx.strokeStyle='#fff8d4';ctx.lineWidth=3;ctx.setLineDash([5,7]);
            ctx.beginPath();ctx.moveTo(192,recipe.pull[0]);ctx.lineTo(192,recipe.pull[1]);ctx.stroke();ctx.setLineDash([]);
          }
          if(held && !held.machine)shape(held.x,held.y,7,7,'#faf4e6','#705039');
        }
        ctx.restore();
      }
      advance('grind');
      dispose=loop(dt=>{
        if (held?.machine) {
          measure=Math.min(100,measure+dt*(selected('steam')?47:51));
          if (Math.floor(measure/8)!==Math.floor((measure-dt*51)/8)) SND.water();
        } else if (held && selected('pour')) {
          held.time+=dt;
          if(stageMode()==='base' && held.time>.31 && inside(held.x,held.y)) base=Math.min(18,base+dt*steam/8);
          if(stageMode()==='foam' && held.time>.12) { dab(held.x,held.y);held.time=0; }
        }
        const meter=$('progress',controls);
        if(meter)meter.value=selected('grind')?ground:measure;
        ctx.clearRect(0,0,384,320);
        if (selected('pour')||selected('serve')) drink(dt);
        else machine();
      },canvas);
    }
    lobby();
  }
  return {open};
})();
