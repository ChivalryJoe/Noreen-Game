'use strict';
// 小鎮地圖每邊幾格。要再放大：改這裡，並在 home.js 補一次舊存檔搬家。
const TOWN_N = 36;
// 場所代號固定，名稱與招牌屬於玩家。
const Places = (() => {
  const defs = {
    home:['小鎮','花園鰻小鎮','阿蟹夢想島','月亮灣','星星小鎮'],
    ranch:['牧場','青青牧場','奶油牧場','毛茸茸牧場','小羊的家'],
    farm:['農場','豐收農場','彩虹蔬果園','四季農場','南瓜小屋'],
    town:['幫忙','一起來幫忙','阿蟹幫幫忙','好朋友之家','小鎮的好朋友'],
    clinic:['診所','蟹蟹診所','暖暖診所','小熊愛心醫院','小兔診所']
  };
  const ids = Object.keys(defs), types = ids.map(k=>defs[k][0]);
  const bg = ['#fff1bd','#ffdfcc','#e2f5c5','#d5f3ff','#ffe0ef','#fffdf1'];
  const dark = ['#563724','#753552','#195f4e','#26456c','#6c4583','#202d2d'];
  const options = {
    mat:['材質','木板','石板','金屬','彩板','布旗'],
    shape:['形狀','圓角','橢圓','屋頂','雲朵','貓耳','圓牌'],
    mark:['圖案',...types], bg:['底色',...bg], ink:['文字',...dark], edge:['邊框',...dark]
  };
  const clean = t => Array.from(String(t||'').normalize('NFC').replace(/[^\p{L}\p{M}\p{N} ·．！～-]/gu,'').trim()).slice(0,12).join('');
  function read(k,title) {
    const i = Math.max(0,ids.indexOf(k.split('-')[0])),  d = defs[k] || [title,title], raw = T.signs?.[k] || {};
    const s = {name:clean(raw.name)||d[1],mark:i,mat:0,shape:0,bg:bg[i],ink:dark[0],edge:dark[0]};
    for(const [field,values] of Object.entries(options)) {
      const v=raw[field];
      if(typeof s[field]==='string'?values.slice(1).includes(v):Number.isInteger(v)&&v>=0&&v<values.length-1) s[field]=v;
    }
    return s;
  }
  const name = (k,title) => read(k,title).name;
  const sign = s => VILLAGE_ART.sign(s,zh(s.name));
  function edit(k,after,title) {
    const s=read(k,title), def=defs[k]||[title,title,'星星'+title,'彩虹'+title,'開心'+title];
    const w=win({t:'設計我的'+def[0],w:974,h:690});
    w.el.innerHTML='<div class="vl-edit"><section><div class="vl-preview">'+(k==='home'||!defs[k]?VILLAGE_ART.icon(s.mark):VILLAGE_ART.house(k))+'<div></div></div><div class="nm"><input aria-label="名字" maxlength="24" value="'+esc(s.name)+'"><button class="bt w dice" aria-label="換個名字">'+ICN.dice+'</button></div><div class="vl-counter"></div></section><section class="vl-opts"></section></div><div class="row c">'+btn('先不要','w cancel')+btn('用推薦的名字','w default')+btn('掛上招牌','g apply')+'</div>';
    const input=$('input',w.el);
    function draw() {
      s.name=clean(input.value);
      if(k==='home'||!defs[k])$('.vl-preview>svg',w.el).outerHTML=VILLAGE_ART.icon(s.mark);
      $('.vl-preview div',w.el).innerHTML=sign({...s,name:s.name||def[1]});
      $('.vl-counter',w.el).innerHTML=zh('名字最多 12 個字')+'　'+Array.from(s.name).length+'/12';
      $('.apply',w.el).disabled=!s.name;
      $$('.vl-opt',w.el).forEach(b=>b.setAttribute('aria-pressed',String(s[b.dataset.key])===b.dataset.value));
    }
    for(const [key,[label,...list]] of Object.entries(options)) {
      const line=el('<div><b>'+zh(label)+'</b></div>',$('.vl-opts',w.el));
      list.forEach((text,i)=>{
        const color=text.startsWith('#'), v=color?text:i;
        const b=el('<button class="vl-opt" aria-label="'+(color?label+(i+1):text)+'">'+(color?'':key==='mark'?VILLAGE_ART.icon(i):zh(text))+'</button>',line);
        if(color)b.style.background=text;
        b.dataset.key=key;b.dataset.value=v;tap(b,()=>{s[key]=v;draw();});
      });
    }
    input.oninput=e=>{if(!e.isComposing){if(Array.from(input.value).length>12)input.value=clean(input.value);draw();}};
    input.oncompositionend=()=>{input.value=clean(input.value);draw();};
    input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)input.blur();};
    input.onblur=()=>{input.value=clean(input.value);draw();};
    tap($('.dice',w.el),()=>{input.value=pick1(def.slice(1).filter(t=>t!==s.name));draw();});
    tap($('.default',w.el),()=>{input.value=def[1];draw();});
    tap($('.cancel',w.el),w.close);
    tap($('.apply',w.el),()=>{draw();if(!s.name)return;T.signs=T.signs||{};T.signs[k]=s;saveNow();w.close();SND.ok();after();});
    draw();
  }
  function bar(sc,k) {
    if(k==='clinic3d')k='clinic';
    if(!defs[k]||k==='home')return;
    const t=$('.tbt',sc);
    const refresh=()=>{t.innerHTML=zh(name(k));t.title=name(k);};
    refresh();t.classList.add('vl-title');t.setAttribute('role','button');t.tabIndex=0;
    tap(t,()=>edit(k,refresh));t.onkeydown=e=>{if(e.key==='Enter')t.click();};
    if((k==='farm'&&$('.fbg',sc))||(k==='ranch'&&$('.rw',sc))){
      const b=el(btn('我的園區','w s vl-estate'),$('.tbs',sc));
      tap(b,()=>Estate.open(k));
    }
  }
  const visit = k => go(k === 'clinic' ? 'clinic3d' : k);
  return {ids,defs,name,read,edit,sign,bar,clean,visit};
})();
