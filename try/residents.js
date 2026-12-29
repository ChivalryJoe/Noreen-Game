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
      if (slot===4 || slot===0 && i%2===0) next.set(id,{site:homeKey(id),inside:true});
      else if (slot===1 || wet) next.set(id,{site:job,inside:true});
      else if (slot===2 && i%2===0) next.set(id,{site:extraStops[(i+T.day)%extraStops.length],inside:true});
      else next.set(id,{site:outside[(i+slot)%outside.length],inside:false});
    });
    current = next;
    return next;
  }

  function portrait(id) {
    const [,body,wear] = profile(id) || ['','#afd5b9','cap'];
    const trim = tone(id);
    const extra = {
      hat:`<path d="M23 34 Q20 7 44 10 Q66 8 64 34Z" fill="${trim}"/><path d="M14 34H72" stroke="${trim}" stroke-width="8"/>`,
      cap:`<path d="M24 34Q31 12 61 20L66 39 80 39 80 45 62 45Z" fill="${trim}"/>`,
      glasses:'<path d="M29 46h16v15H29zM52 46h16v15H52zM45 52h7" fill="none" stroke-width="3"/>',
      scarf:`<path d="M29 69Q48 79 64 67L65 83 57 85 62 107H49L45 83 29 80Z" fill="${trim}"/>`,
      apron:`<path d="M30 86H60L64 131H28Z" fill="${trim}"/><path d="M36 106H54V118H36Z" fill="#fff6dc"/>`
    }[wear];
    return svg(92,156,`<path d="M33 147Q44 110 27 79Q17 58 26 40Q34 25 55 29Q77 32 75 52Q75 65 64 72Q57 78 62 96Q72 127 52 147Z" fill="${body}"/>
      <path d="M41 84l3 4m6 9 4 5m-8 14 3 6m4 12-4 3" fill="none" stroke="#785f51" stroke-width="5" stroke-linecap="round"/>
      <circle cx="37" cy="53" r="5" fill="#3f3028"/><circle cx="60" cy="53" r="5" fill="#3f3028"/><path d="M45 64q5 4 9 0" fill="none"/>${extra}`,3);
  }
  const speaker = id => ({ n:name(id), pic:portrait(id) });
  const title = key => key.startsWith('resident-') ? name(key.slice(9))+'的小屋' : null;
  function sayHello(id, site) {
    const statement = current.get(id)?.site===site && site===profile(id)?.[3] ? profile(id)[4] :
      ['今天也很適合慢慢散步。','見到你真好，等一會兒要去哪裡逛呢？','我正在留意今天的小鎮有什麼新變化。'][(T.day+id.length)%3];
    return talk(speaker(id),statement);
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
      if (current.get(id)?.site===key) {
        tap(el(`<button class="rh-host" data-resident="${id}">${portrait(id)}<b>${zh(name(id))}</b></button>`,scene),()=>{
          const gift=gifts.at(-1);
          if (gift) return talk(speaker(id),'你送我的「'+gift.n+'」，我放在架上了。看到它就想到你！');
          if (items.length) return talk(speaker(id),'你寄來的禮物我收到了，就擺在這裡。');
          sayHello(id,key);
        });
      } else el('<p class="rh-note">'+zh('主人出門了，仍可以看看小屋。')+'</p>',scene);
      const cabinet=el('<div class="rh-cabinet"></div>',scene);
      const gifts=(T.workshop?.gifts||[]).filter(g=>g?.to===id && g.item && typeof g.n==='string');
      const items=Object.entries(data.items||{}).filter(([key,n])=>Object.hasOwn(ITEM,key)&&Number.isSafeInteger(n)&&n>0);
      const inspect=(pic,label,detail)=>{
        const button=el(btn(label,'w rh-object',pic),cabinet);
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
      for (const [item,count] of items) inspect(ITEM[item].ic,plain(ITEM[item].n)+' × '+count,'這是你寄來的禮物。');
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
  return { ids, profile, name, tone, title, homeKey, at, greet, speaker, sayHello, portrait, openHome, init, receive };
})();
