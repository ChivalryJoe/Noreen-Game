'use strict';
// 彩繪存比例座標，預覽與展示使用同一張 200 × 200 的作品圖。
const WorkshopFinish = (() => {
  const palette = ['#000000','#ffffff','#d4af37','#c0c0c0','#7e3e35','#b85c48','#e77c66','#ffad94','#823e57','#bf5b79','#ee8bad','#f8c3d4','#a74d31','#df7838','#f4ad52','#ffda99','#977019','#cca432','#ffe066','#fff1ad','#56743b','#7ea653','#b4cf77','#ddedb4','#256d60','#45ad9e','#86d1be','#c4eee0','#326e8a','#69bce1','#a8d9ee','#d8f1fa','#404e92','#6375c3','#9ba9e1','#d9e0fa','#653f83','#997ad0','#c2a5e5','#e8d8f5','#68483c','#ae7548','#d6ad80','#f0d7b3','#333333','#777777','#aaaaaa','#e5e5e5'];
  const shapes=['M0,-12 L3,-4 12,-4 5,1 8,10 0,5 -8,10 -5,1 -12,-4 -3,-4 Z','M0,10 C-20,-2 -9,-14 0,-6 C9,-14 20,-2 0,10 Z','M0,-12 C4,-12 5,-7 4,-4 C12,-8 15,-1 8,2 C15,8 9,13 3,7 C1,15 -5,14 -5,7 C-13,11 -15,4 -8,1 C-15,-5 -9,-10 -3,-5 C-5,-9 -3,-12 0,-12 Z','M0,-10 A10,10 0 1,0 0,10 A10,10 0 1,0 0,-10','M0,-12 L10,0 0,12 -10,0 Z','M0,-12 L2,-7 7,-10 6,-4 12,-3 8,1 11,6 5,6 4,12 0,8 -4,12 -5,6 -11,6 -8,1 -12,-3 -6,-4 -7,-10 -2,-7 Z','M3,-12 A11,11 0 1,0 9,8 A9,9 0 0,1 3,-12 Z','M0,-12 L3,-3 12,0 3,3 0,12 -3,3 -12,0 -3,-3 Z','M0,-11 L11,9 -11,9 Z','M-3,-11 H3 V-3 H11 V3 H3 V11 H-3 V3 H-11 V-3 H-3 Z'];
  const stampNames=['星星','愛心','花朵','圓形','菱形','太陽','月亮','閃光','三角形','十字'];
  const maxMarks=250,maxPoints=300;
  const safeColor=c=>/^#[\da-f]{6}$/i.test(c||'')?c:'#ffffff';
  const num=n=>Math.max(0,Math.min(1,Number(n)||0));
  function clean(data){
    const marks=Array.isArray(data?.marks)?data.marks.slice(0,maxMarks):[];
    return {
      version:1,
      fill:data?.fill?safeColor(data.fill):null,
      regions:Object.fromEntries(Object.entries(data?.regions || {}).filter(([i,c])=>/^\d{1,3}$/.test(i)&&/^#[\da-f]{6}$/i.test(c))),
      marks:marks.filter(Boolean).flatMap(mark=>{
        const c=safeColor(mark.c);
        if(mark.t==='stamp')return [{t:'stamp',x:num(mark.x),y:num(mark.y),s:Math.min(9,Math.max(0,mark.s|0)),c}];
        if(!Array.isArray(mark.p))return [];
        const p=mark.p.slice(0,maxPoints).filter(Array.isArray).map(([x,y])=>[num(x),num(y)]);
        const w=Math.max(.005,Math.min(.15,Number(mark.w)||.02));
        return p.length?[{t:'pen',w,c,p}]:[];
      })
    };
  }
  let serial=0;
  function pickColor(initial,done){
    let hex=safeColor(initial), h=0,s=0,l=0;
    const host=document.createElement('div');host.className='wf-overlay';
    host.innerHTML=`<div class="wf-dialog wf-picker" role="dialog" aria-modal="true" aria-label="自訂顏色">
      <h2>自訂顏色</h2>
      <div class="wf-gradients">
        <div class="wf-plane" role="group" tabindex="0" aria-label="色相和飽和度"><i></i></div>
        <div class="wf-light" role="slider" tabindex="0" aria-label="明度" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100"><i></i></div>
      </div>
      <div class="wf-picker-values">
        <div><div><button data-mode="rgb">RGB</button><button data-mode="hsl">HSL</button></div>
          <div class="wf-fields"></div><label class="wf-hex">十六進位 <input aria-label="十六進位" maxlength="7" spellcheck="false"></label>
        </div>
        <div class="wf-samples"><div><span>新增</span><i class="wf-new"></i></div><div><i class="wf-current"></i><span>目前</span></div></div>
      </div>
      <div class="wf-actions"><button class="wf-cancel">取消</button><button class="wf-done">完成</button></div>
    </div>`;
    document.body.appendChild(host);
    const q=x=>host.querySelector(x), rgb=()=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)), toHex=a=>'#'+a.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('');
    function fromRgb(){let [r,g,b]=rgb().map(v=>v/255),max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min;l=(max+min)/2;s=d?d/(1-Math.abs(2*l-1)):0;h=!d?0:max===r?60*((g-b)/d%6):max===g?60*((b-r)/d+2):60*((r-g)/d+4);h=(h+360)%360;}
    function fromHsl(){const f=n=>{const k=(n+h/30)%12,a=s*Math.min(l,1-l);return 255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)));};hex=toHex([f(0),f(8),f(4)]);}
    const plane=q('.wf-plane'), light=q('.wf-light'), hexInput=q('.wf-hex input'), fields=q('.wf-fields');
    const label=name=>typeof zh==='function'?zh(name):name;
    let mode='rgb';
    function sync(skip){
      plane.style.setProperty('--x',h/3.6+'%');
      plane.style.setProperty('--y',(1-s)*100+'%');
      light.style.setProperty('--y',(1-l)*100+'%');
      light.style.setProperty('--hue',`hsl(${h} ${s*100}% 50%)`);
      light.setAttribute('aria-valuenow',Math.round(l*100));
      q('.wf-new').style.backgroundColor=hex;
      if(skip!==hexInput)hexInput.value=hex;
      const values=mode==='rgb'?rgb():[Math.round(h),Math.round(s*100),Math.round(l*100)];
      [...fields.querySelectorAll('input')].forEach((input,i)=>{if(input!==skip)input.value=values[i];});
    }
    function show(){
      const labels=mode==='rgb'?['紅','綠','藍']:['色相','飽和度','明度'];
      fields.innerHTML=labels.map((name,i)=>`<label>${label(name)}<input type="number" min="0" max="${mode==='rgb'?255:i===0?360:100}" aria-label="${name}"></label>`).join('');
      host.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode));
      sync();
    }
    fields.oninput=e=>{
      const values=Array.from(fields.querySelectorAll('input'),input=>Math.max(0,Math.min(+input.max,+input.value||0)));
      if(mode==='rgb'){hex=toHex(values);fromRgb();}
      else {h=values[0];s=values[1]/100;l=values[2]/100;fromHsl();}
      sync(e.target);
    };
    hexInput.oninput=()=>{
      if(/^#?[\da-f]{6}$/i.test(hexInput.value)){
        hex='#'+hexInput.value.replace(/^#/,'').toLowerCase();
        fromRgb();sync(hexInput);
      }
    };
    function dragColor(node,change){
      const update=e=>{
        const r=node.getBoundingClientRect();
        change(num((e.clientX-r.left)/r.width),num((e.clientY-r.top)/r.height));
        fromHsl();sync();
      };
      node.onpointerdown=e=>{if(e.button!==0||!e.isPrimary)return;node.focus();node.setPointerCapture(e.pointerId);update(e);};
      node.onpointermove=e=>{if(node.hasPointerCapture(e.pointerId))update(e);};
      node.onpointerup=e=>{if(node.hasPointerCapture(e.pointerId))update(e);};
    }
    dragColor(plane,(x,y)=>{h=x*360;s=1-y;});
    dragColor(light,(_,y)=>{l=1-y;});
    function arrows(e){
      const d={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1}[e.key];
      if(!d)return;
      e.preventDefault();
      if(e.currentTarget===light)l=num(l+d*.02);
      else if(e.key==='ArrowLeft'||e.key==='ArrowRight')h=(h+d*3+360)%360;
      else s=num(s+d*.02);
      fromHsl();sync();
    }
    plane.onkeydown=light.onkeydown=arrows;
    host.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;show();});
    q('.wf-cancel').onclick=()=>host.remove();
    q('.wf-done').onclick=()=>{host.remove();done?.(hex);};
    q('.wf-current').style.backgroundColor=hex;
    host.querySelectorAll('h2,button,.wf-samples span').forEach(el=>{el.innerHTML=label(el.textContent);});
    q('.wf-hex').firstChild.replaceWith(Object.assign(document.createElement('span'),{innerHTML:label('十六進位')}));
    fromRgb();show();
  }
  function decorate(svg,data,editable=false,flash=null){
    if(typeof svg!=='string'||!/^\s*<svg\b/i.test(svg))return svg;
    const d=clean(data), id='wfmask'+(++serial);
    // Each artwork may contain gradients or clip paths; namespace their IDs per instance.
    const ids=Array.from(svg.matchAll(/\bid="([\w:.-]+)"/g),m=>m[1]);
    for(const old of ids){const escaped=old.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');svg=svg.replace(new RegExp('(id="|href="#|url\\(#)'+escaped+'(?=[")])','g'),'$1'+id+'_'+old);}
    if(editable||Object.keys(d.regions).length){
      const template=document.createElement('template');
      template.innerHTML=svg;
      const shapes=template.content.querySelectorAll('path,rect,circle,ellipse,polygon');
      shapes.forEach((shape,i)=>{
        const fill=shape.closest('[fill]')?.getAttribute('fill');
        if(i>999||shape.closest('defs,mask,clipPath,pattern')||fill==='none'||fill==='transparent')return;
        if(editable)shape.dataset.paintRegion=i;
        if(d.regions[i])shape.setAttribute('fill',d.regions[i]);
        if(i===flash)shape.classList.add('wf-just-painted');
      });
      svg=template.innerHTML;
    }
    const marks=d.marks.map(m=>m.t==='stamp'?`<path d="${shapes[m.s]}" transform="translate(${m.x*200} ${m.y*200})" fill="${m.c}"/>`:`<polyline points="${m.p.map(p=>p.map(n=>Math.round(n*2000)/10).join(',')).join(' ')}" fill="none" stroke="${m.c}" stroke-width="${m.w*200}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
    // Alpha mask retains the artwork's silhouette irrespective of its colours.
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><mask id="${id}" mask-type="alpha" style="mask-type:alpha"><use href="#${id}base"/></mask></defs><g id="${id}base">${svg}</g><g mask="url(#${id})">${d.fill?`<rect width="200" height="200" fill="${d.fill}" opacity=".65"/>`:''}${marks}</g></svg>`;
  }
  function open({svg,initial,onDone,onCancel}){
    let data=clean(initial), undo=[], redo=[], color=palette[0], mode='pen', width=.025, symbol=0, active=null;
    const host=document.createElement('div');host.className='wf-overlay';
    host.innerHTML=`<div class="wf-dialog" role="dialog" aria-modal="true" aria-label="裝飾作品"><h2>裝飾作品</h2><div class="wf-layout"><div class="wf-board" aria-label="作品畫布"></div><div class="wf-controls"><div class="wf-palette"></div><div class="wf-modes"><button data-mode="fill">填色</button><button data-mode="pen">畫筆</button><button data-mode="erase">橡皮擦</button><button data-mode="stamp">貼飾</button><button data-mode="move">移動貼飾</button></div><label>筆的粗細 <select class="wf-width"><option value=".012">細</option><option value=".025" selected>中</option><option value=".05">粗</option><option value=".09">特粗</option></select></label><div class="wf-stamps"></div><div><button class="wf-undo">復原</button><button class="wf-redo">重做</button></div></div></div><div class="wf-actions"><button class="wf-cancel">取消</button><button class="wf-done">完成</button></div></div>`;
    document.body.appendChild(host);const q=s=>host.querySelector(s), board=q('.wf-board');
    const custom=document.createElement('button');
    custom.textContent='自訂';
    q('.wf-palette').after(custom);
    function chooseColor(value){
      color=value;
      custom.style.borderColor=value;
      host.querySelectorAll('.wf-palette button').forEach((button,i)=>button.setAttribute('aria-pressed',palette[i]===value));
    }
    custom.onclick=()=>pickColor(color,chooseColor);
    q('.wf-palette').innerHTML=palette.map((c,i)=>`<button type="button" data-i="${i}" style="background:${c}" aria-label="${['黑色','白色','金色','銀色'][i]||c}" title="${c}"></button>`).join('');
    q('.wf-stamps').innerHTML=shapes.map((s,i)=>`<button type="button" data-i="${i}" aria-label="${stampNames[i]}" title="${stampNames[i]}"><svg viewBox="-14 -14 28 28" width="24" height="24"><path d="${s}"/></svg></button>`).join('');
    const clone=()=>JSON.parse(JSON.stringify(data));
    function save(){undo.push(clone());if(undo.length>50)undo.shift();redo=[];}
    function redraw(){
      board.classList.toggle('wf-filling',mode==='fill');
      board.innerHTML=decorate(svg,data,mode==='fill',flash);
      flash=null;
      q('.wf-undo').disabled=!undo.length;q('.wf-redo').disabled=!redo.length;
      host.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('selected',b.dataset.mode===mode));
    }
    q('.wf-palette').onclick=e=>{const b=e.target.closest('button');if(b)chooseColor(palette[+b.dataset.i]);};
    chooseColor(color);
    q('.wf-width').onchange=e=>width=+e.target.value;
    q('.wf-modes').onclick=e=>{const button=e.target.closest('button');if(button){mode=button.dataset.mode;redraw();}};
    q('.wf-stamps').onclick=e=>{const b=e.target.closest('button');if(b){symbol=+b.dataset.i;mode='stamp';redraw();}};
    q('.wf-undo').onclick=()=>{if(undo.length){redo.push(clone());data=undo.pop();redraw();}};
    q('.wf-redo').onclick=()=>{if(redo.length){undo.push(clone());data=redo.pop();redraw();}};
    const point=e=>{const r=board.getBoundingClientRect();return [num((e.clientX-r.left)/r.width),num((e.clientY-r.top)/r.height)].map(n=>Math.round(n*1000)/1000);};
    const nearest=(x,y)=>{let i=-1,best=.12;data.marks.forEach((m,j)=>{const pts=m.t==='stamp'?[[m.x,m.y]]:[];for(const p of pts){let d=Math.hypot(p[0]-x,p[1]-y);if(d<best){best=d;i=j;}}});return i;};
    // Sample only touched strokes. Untouched strokes retain their original points.
    function erase(x,y){
      const out=[];
      for(const mark of data.marks){
        if(mark.t==='stamp'){
          if(Math.hypot(mark.x-x,mark.y-y)>.07)out.push(mark);
          continue;
        }
        const radius=.035+mark.w/2;
        const parts=[];
        let part=[], touched=false;
        for(let i=0;i<mark.p.length;i++){
          const end=mark.p[i], start=mark.p[i-1]||end;
          const length=Math.hypot(end[0]-start[0],end[1]-start[1]);
          const samples=Math.max(1,Math.ceil(length/.012));
          for(let j=1;j<=samples;j++){
            const a=start[0]+(end[0]-start[0])*j/samples;
            const b=start[1]+(end[1]-start[1])*j/samples;
            if(Math.hypot(a-x,b-y)<radius){
              touched=true;
              if(part.length>1)parts.push(part);
              part=[];
            }else part.push([a,b]);
          }
        }
        if(!touched){out.push(mark);continue;}
        if(part.length>1)parts.push(part);
        for(const points of parts){
          const stride=Math.max(1,Math.ceil((points.length-1)/(maxPoints-1)));
          const p=points.filter((_,i)=>i%stride===0&&i<points.length-1);
          p.push(points.at(-1));
          out.push({...mark,p});
        }
      }
      if(out.length<=maxMarks)data.marks=out;
    }
    let pointer=null, last=null, previous=null,flash=null;
    function paintRegion(x,y){
      const r=board.getBoundingClientRect();
      const region=document.elementFromPoint(r.left+x*r.width,r.top+y*r.height)?.closest('[data-paint-region]');
      if(!region||!board.contains(region))return;
      const id=+region.dataset.paintRegion;
      if(data.regions[id]===color)return;
      if(!Object.keys(data.regions).length&&data.fill){
        for(const part of board.querySelectorAll('[data-paint-region]'))data.regions[part.dataset.paintRegion]=data.fill;
        data.fill=null;
      }
      data.regions[id]=color;
      flash=id;
    }
    board.onpointerdown=e=>{
      if(pointer!==null)return;
      const [x,y]=point(e);
      const index=mode==='move'?nearest(x,y):-1;
      if((mode==='pen'||mode==='stamp')&&data.marks.length>=maxMarks||mode==='move'&&index<0)return;
      e.preventDefault();
      board.setPointerCapture(e.pointerId);
      pointer=e.pointerId;last=[x,y];
      previous={data:clone(),undo:undo.slice(),redo:redo.slice()};
      save();
      if(mode==='fill')paintRegion(x,y);
      if(mode==='pen'){
        active={t:'pen',w:width,c:color,p:[[x,y],[x,y]]};
        data.marks.push(active);
      }
      if(mode==='stamp')data.marks.push({t:'stamp',x,y,s:symbol,c:color});
      if(mode==='erase')erase(x,y);
      if(mode==='move')active=data.marks[index];
      redraw();
    };
    board.onpointermove=e=>{
      if(pointer!==e.pointerId)return;
      const [x,y]=point(e),dx=x-last[0],dy=y-last[1],distance=Math.hypot(dx,dy);
      if(distance<.003)return;
      if(mode==='fill'){
        const divisions=Math.ceil(distance/.016);
        for(let i=1;i<=divisions;i++)paintRegion(last[0]+dx*i/divisions,last[1]+dy*i/divisions);
      }else if(mode==='erase'){
        const divisions=Math.ceil(distance/.024);
        for(let i=1;i<=divisions;i++)erase(last[0]+dx*i/divisions,last[1]+dy*i/divisions);
      }else if(active?.t==='pen'){
        if(active.p.length>=maxPoints)active.p=active.p.filter((_,i)=>i%2===0);
        active.p.push([x,y]);
      }else if(active){active.x=x;active.y=y;}
      last=[x,y];
      redraw();
    };
    function release(e,canceled){
      if(pointer!==e.pointerId)return;
      if(canceled){data=previous.data;undo=previous.undo;redo=previous.redo;redraw();}
      pointer=null;active=null;previous=null;
    }
    board.onpointerup=e=>{board.onpointermove(e);release(e,false);};
    board.onpointercancel=e=>release(e,true);
    board.onlostpointercapture=e=>release(e,true);
    q('.wf-cancel').onclick=()=>{host.remove();if(onCancel)onCancel();};q('.wf-done').onclick=()=>{host.remove();if(onDone)onDone(clean(data));};
    if(typeof zh==='function')host.querySelectorAll('h2,button,label').forEach(el=>{for(const n of Array.from(el.childNodes))if(n.nodeType===3&&n.textContent.trim()){const span=document.createElement('span');span.innerHTML=zh(n.textContent);n.replaceWith(span);}});
    redraw();
  }
  return {palette,open,decorate,pickColor};
})();
