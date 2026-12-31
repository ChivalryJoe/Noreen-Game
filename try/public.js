'use strict';
// 公共設施、留言板及建設共用試玩存檔。舊街景仍使用原本的工作規則。
const TownPublic = (() => {
  const sites = {
    park: ['中央公園', 30, 14], council: ['小鎮公所', 56, 46], post: ['郵局', 58, 14],
    school: ['學校', 24, 6], library: ['圖書館', 32, 6], firehouse: ['消防隊', 46, 36],
    station: ['派出所', 48, 40], bus: ['公車站', 56, 39], recycle: ['回收站', 56, 54],
    tower: ['水塔', 59, 49], energy: ['風力與太陽能設施', 44, 55], market: ['市集', 48, 14]
  };
  const eventSite = {
    move:'council', plate:'market', gas:'bus', party:'park', store:'market', lost:'station',
    craft:'craft', pack:'post', granny:'library', window:'market', juice:'school', groom:'ranch', fire:'firehouse'
  };
  const decor = { flower:'花圃', seat:'長椅', lamp:'路燈', tree:'樹木', clear:'收起'};
  const name = id => sites[id]?.[0] || ({craft:'手作棚', ranch:'牧場'})[id];
  const state = () => T.publicTown;
  const owns = (data,key) => Object.prototype.hasOwnProperty.call(data,key);
  const record = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  function init() {
    const old = record(T.publicTown);
    T.publicTown = {
      ...old, supplies: Number.isSafeInteger(old.supplies) && old.supplies >= 0 ? old.supplies : 2,
      buildings: record(old.buildings), played: record(old.played), events: record(old.events),
      journal: Array.isArray(old.journal) ? old.journal.filter(row => row && Number.isSafeInteger(row.day)).slice(0, 30) : [],
      picnic: Array.isArray(old.picnic) ? old.picnic.filter(i => Number.isInteger(i) && i >= 0 && i < 3) : [],
      letters: Array.isArray(old.letters) ? old.letters.slice(0,12) : []
    };
  }
  function log(type, id, detail) {
    const t = state();
    t.journal.unshift({day:T.day, type, id, detail});
    t.journal.length = Math.min(30, t.journal.length);
  }
  function level(id) {
    const built = state().buildings[id];
    const upgraded=built?.level===1||built?.level===2;
    return upgraded&&Number.isSafeInteger(built.day) ? built.level-Number(built.day>T.day) : 0;
  }
  function build(id) {
    const t = state(), at = level(id), cost = at + 1;
    if (!owns(sites,id) || at >= 2 || t.buildings[id]?.day > T.day || t.supplies < cost) return false;
    t.supplies -= cost;
    t.buildings[id] = {level:at + 1, day:T.day + 1};
    log('build',id);
    saveNow();
    return true;
  }
  function complete(id) {
    const t = state();
    if (t.played[id] === T.day) return false;
    t.played[id] = T.day;
    t.supplies++;
    log('activity',id);
    saveNow();
    return true;
  }
  const eventOffset = length => ((T.day-1)*5)%length;
  function priorityHost() {
    const {ORDER,JOB}=PAGE.town.rules;
    return JOB[ORDER[eventOffset(ORDER.length)]].whos[0];
  }
  function events(hour, date = new Date(), wet, reserved=PAGE.clinic.residents()) {
    if (T.weather === 'typhoon') return [];
    const {ORDER,JOB} = PAGE.town.rules;
    const offset = eventOffset(ORDER.length);
    const period = hour < 9 ? 0 : hour < 16 ? 1 : hour < 19 ? 2 : 3;
    const rain = wet ?? (date.getDate()+date.getMonth()*2)%5 === 0;
    const chosen = new Set(reserved), result=[];
    for(let i=0;i<ORDER.length&&result.length<5;i++){
      const id = ORDER[(offset+i)%ORDER.length], job = JOB[id];
      const who = job.whos.find(w => !chosen.has(w));
      if(!who)continue;
      chosen.add(who);
      result.push({id, who, site:eventSite[id], shift:(period+i+(rain?2:0))%4, title:job.n,
        done:state().events[id] === T.day});
    }
    return result;
  }
  function finishEvent(id, ending) {
    const t = state();
    if (!owns(eventSite,id) || t.events[id] === T.day) return;
    t.events[id] = T.day;
    t.supplies++;
    log('event',id,ending);
  }
  function button(parent, label, fn, style='w') {
    const b = el(btn(label,style),parent);
    tap(b,fn);
    return b;
  }
  const paragraph = (p,t) => el('<p>'+zh(t)+'</p>',p);
  const grid = p => el('<div class="tp-grid"></div>',p);
  const panel = t => win({t,w:860,h:630,cls:'tp-panel'});
  function diary() {
    const w = panel('小鎮日記');
    const {JOB,ORDER} = PAGE.town.rules;
    const previous = ORDER.filter(id => T.town.done[id]);
    if (!state().journal.length && !previous.length) paragraph(w.el,'一起在小鎮留下第一筆回憶吧！');
    for (const row of state().journal) {
      let title;
      if (row.type === 'event') title = JOB[row.id]?.ends[row.detail]?.t || JOB[row.id]?.n;
      else if (name(row.id)) title = name(row.id)+(row.type==='build'?'開始施工':'完成活動');
      if (title) paragraph(w.el,'第 '+row.day+' 天　'+title);
    }
    if (previous.length || T.signs?.town) {
      el('<h3>'+zh('居民幫忙紀錄')+'</h3>',w.el);
      if (T.signs?.town) paragraph(w.el,Places.name('town'));
      previous.forEach(id => paragraph(w.el,JOB[id].n+'　'+T.town.done[id]+' 次'));
    }
  }
  function board(find, hour, wet) {
    const w = panel('公園告示牌');
    if (T.weather === 'typhoon') paragraph(w.el,'颱風來了，大家先回家。等風小了再來找朋友吧！');
    for (const event of events(hour, undefined, wet)) {
      const row = el('<div class="tp-row"></div>',w.el);
      const resident = TownResidents.name(event.who);
      paragraph(row,event.title+'　'+resident+' 在'+name(event.site));
      if (event.done) paragraph(row,'已經幫好了');
      else button(row,'走去找',()=>{w.close(); find(event);},'g tp-find-resident');
    }
    button(w.el,'看小鎮日記',()=>{w.close();diary();});
  }
  function meet(event) {
    const {id,who} = event, job = PAGE.town.rules.JOB[id];
    if (state().events[id] === T.day) {
      const memory = (T.town.rel[who] || []).find(row=>row.j===id);
      TownResidents.sayHello(who,event.site,job.ends[memory?.e]?.m || '謝謝你今天來幫忙！');
      return;
    }
    talk(NPC[who] ? TownResidents.speaker(who) : {n:EEL_N[T.eel],pic:eelPic(T.eel)},
      job.asks[0],['一起幫忙','晚一點再來','聊聊天或送禮']).then(choice => {
      if (choice === 2 && TownResidents.profile(who))return TownResidents.sayHello(who,event.site);
      if (choice === 0 && KIT.page === 'home') go('town',{job:id,who,from:'ask',publicEvent:true});
    });
  }
  // 動手排列或分類。失手可直接再試，每個活動首次完成才會收到建材。
  const routes = {
    post: ['信封準備好了。照順序把它寄出去。', ['投入郵筒','寫上收信人','貼郵票'], [1,2,0], '信寄出去了！'],
    school: ['做一張戶外觀察卡。先到戶外看，再把看到的東西帶回教室分享。',
      ['回教室分享','選一處觀察','畫下看到的葉子'], [1,2,0], '觀察卡完成了！'],
    bus: ['居民想從公園出發，先去郵局寄信，再去圖書館。請安排停靠順序。',
      ['圖書館','中央公園','郵局'], [1,2,0], '每一站都到了！'],
    tower: ['接好送水的路線，讓水從水塔流到農場。', ['農場水槽','田邊水管','水塔出口'], [2,1,0], '水流到農場了！']
  };
  function sequence(w, id, onFinish) {
    const [guide, choices, order, done] = routes[id];
    w.el.replaceChildren();
    paragraph(w.el,guide);
    const line = paragraph(w.el,'從第一步開始');
    const list = grid(w.el);
    const picked = [];
    const reset = button(w.el,'重排',()=>{
      picked.length=0;
      bs.forEach(b => b.disabled=false);
      line.innerHTML=zh('從第一步開始');
    });
    const bs = choices.map((choice,i) => button(list,choice,()=>{
      if (i !== order[picked.length]) return toast('這一步先留著，試試別的。');
      picked.push(choice);
      bs[i].disabled=true;
      line.innerHTML=picked.map(zh).join('　→　');
      if (picked.length === order.length) {
        reset.disabled=true;
        if (!onFinish || onFinish()) success(w,id,done);
      }
    },'w tp-step'));
  }
  const cards = {
    post: [['包裹要送到農場。','農場的送貨籃','牧場的送貨籃'],['包裹要送到牧場。','牧場的送貨籃','農場的送貨籃']],
    library: [['還回來的圖畫書','故事區','觀察圖鑑區'],['剛借還的葉子圖鑑','觀察圖鑑區','故事區']],
    firehouse: [['把演練用的頭盔放回去。','頭盔架','雨衣架'],['把演練用的雨衣掛回去。','雨衣架','頭盔架']],
    station: [['雨傘上綁著綠色緞帶。誰來領？','帶著綠緞帶記號的居民','帶著紅緞帶記號的居民'],
      ['失物是一個星星書包。誰來領？','在找星星書包的居民','在找條紋提袋的居民']],
    recycle: [['分好空紙盒。','紙盒箱','塑膠瓶箱'],['分好空塑膠瓶。','塑膠瓶箱','紙盒箱']],
    energy: [['旗子飄動，想觀察風轉動哪一樣裝置？','風車','太陽能板'],
      ['陽光照進廣場，想看看哪一樣裝置能用到陽光？','太陽能板','風車']]
  };
  function classify(w,id) {
    let at=0;
    function draw() {
      w.el.replaceChildren();
      const [prompt,right,other] = cards[id][at];
      paragraph(w.el,prompt);
      const list=grid(w.el);
      const options=at%2 ? [[right,true],[other,false]] : [[other,false],[right,true]];
      for (const [label,correct] of options) button(list,label,()=>{
        if (!correct) return toast('再看一眼提示就好。');
        at++;
        if (at < cards[id].length) draw();
        else {
          w.el.replaceChildren();
          success(w,id,'整理好了！');
        }
      },'w tp-sort');
    }
    draw();
  }
  function success(w,id,message) {
    const earned = complete(id);
    if (!earned) saveNow();
    SND.ok();
    paragraph(w.el,message+(earned?' 收到一份建材。':''));
  }
  function mail(w) {
    paragraph(w.el,'挑一位朋友，寫下要寄出的話。');
    const input=el('<textarea maxlength="80" aria-label="想對朋友說的話"></textarea>',w.el);
    const gift=el('<select aria-label="加一件禮物"><option value="">'+plain('只寄信')+'</option></select>',w.el);
    for (const id of Object.keys(T.bag).filter(id=>ITEM[id]&&has(id)>0)) {
      gift.add(new Option(plain(ITEM[id].n),id));
    }
    const friends=grid(w.el);
    for (const id of TownResidents.ids) button(friends,TownResidents.name(id),()=>{
      if (!input.value.trim()) return toast('先寫一句想對朋友說的話。');
      const text=input.value.trim(), item=gift.value;
      sequence(w,'post',()=>{
        if (item&&!take(item)) {toast('背包裡已經沒有這件禮物。');return false;}
        if (item) TownResidents.receive(id,item);
        const letters=state().letters;
        letters.unshift({day:T.day,to:id,text,item});
        letters.length=Math.min(12,letters.length);
        saveNow();
        return true;
      });
      paragraph(w.el,'寄給'+TownResidents.name(id));
    }).dataset.recipient=id;
    if (state().letters.length) button(w.el,'已寄出的信',()=>{
      w.el.replaceChildren();
      for(const letter of state().letters){
        if(!TownResidents.profile(letter?.to)||typeof letter.text!=='string')continue;
        const p=paragraph(w.el,'寄給'+TownResidents.name(letter.to)+'　');
        p.append(document.createTextNode(letter.text));
      }
    });
  }
  function library(w) {
    const books=[
      ['散步日記','小鰻把散步時看到的一片葉子畫進故事書。隔天，朋友帶著畫來找牠，一起去找那棵樹。'],
      ['河邊的朋友','兩隻小鰻想在河邊野餐。牠們分一半水果給朋友，朋友也帶來一個故事。']
    ];
    function draw(){
      w.el.replaceChildren();
      button(w.el,'整理圖鑑',()=>classify(w,'library'),'g');
      const borrowed=books[state().loan];
      if(borrowed){
        paragraph(w.el,'借出的書　'+borrowed[0]);
        button(w.el,'聽故事',()=>talk({n:'圖書館'},borrowed[1]));
        button(w.el,'還書',()=>{delete state().loan;saveNow();draw();});
      }else{
        paragraph(w.el,'挑一本書借回去。');
        const list=grid(w.el);
        books.forEach(([title],i)=>button(list,'借《'+title+'》',()=>{state().loan=i;saveNow();draw();},'w tp-loan'));
      }
    }
    draw();
  }
  function picnic(w) {
    paragraph(w.el,'挑好想帶去野餐的東西，兩隻小鰻就可以開動。');
    const list = grid(w.el), labels=['野餐墊','水果','果汁'];
    const selected = new Set(state().picnic);
    const bs = labels.map((label,i)=>button(list,label,()=>{
      if (selected.has(i)) selected.delete(i); else selected.add(i);
      bs[i].setAttribute('aria-pressed',selected.has(i));
      ready.disabled=selected.size===0;
    }));
    bs.forEach((b,i) => b.setAttribute('aria-pressed',selected.has(i)));
    const ready = button(w.el,'開始野餐',()=>{
      state().picnic=[...selected];
      w.el.replaceChildren();
      el('<div class="tp-eels">'+eelPic(T.eel,{mood:'happy'})+eelPic(T.eel==='a'?'b':'a',{mood:'happy'})+'</div>',w.el);
      paragraph(w.el,[...selected].map(i=>labels[i]).join('、'));
      success(w,'park','兩隻小鰻一起野餐。');
    },'g');
    ready.disabled=selected.size===0;
  }
  function market(w,hour) {
    const night=hour>=17||hour<5;
    paragraph(w.el,night?'夜市開始了，挑一樣成品放到攤位上。':'早市開始了，挑一樣農產品放到攤位上。');
    const options = night ? ['果汁','果醬','手作卡片'] : ['玉米','草莓','南瓜'];
    const row=grid(w.el);
    for (const item of options) button(row,item,()=>{
      state().stall={day:T.day,item,night};
      w.el.replaceChildren();
      success(w,'market',item+'已經擺到攤位上。');
    });
    const sale=Object.keys(T.bag).filter(id=>ITEM[id]?.k===(night?'fun':'food')&&has(id)>0);
    if(sale.length){
      paragraph(w.el,'背包裡的貨品每件可賣 3 元。');
      const goods=grid(w.el);
      for (const id of sale) button(goods,'賣出'+ITEM[id].n,()=>{
        if(!take(id))return;
        cash(3);
        state().stall={day:T.day,item:ITEM[id].n,night};
        complete('market');
        saveNow();
        SND.ok();
        toast(ITEM[id].n+'賣出去了！');
        w.el.replaceChildren();market(w,hour);
      },'g tp-sale').dataset.item=id;
    }
    if(night&&T.craft.length){
      paragraph(w.el,'也可以展示自己的作品，或賣出已完成的作品。');
      const crafts=grid(w.el);
      for(const item of T.craft)button(crafts,item.n,()=>{
        w.el.replaceChildren();
        el('<div class="tp-work">'+craftIcon(item)+'</div>',w.el);
        button(w.el,'放上展示桌',()=>{
          state().stall={day:T.day,item:item.n,night};
          w.el.replaceChildren();
          success(w,'market','作品擺到展示桌上了！');
        });
        button(w.el,'賣出作品　5 元',async()=>{
          const choice=await talk({n:'市集'},'要賣出這件作品嗎？',['先留下','賣出']);
          const at=T.craft.indexOf(item);
          if(choice!==1||at===-1)return;
          T.craft.splice(at,1);
          cash(5);
          state().stall={day:T.day,item:item.n,night};
          w.el.replaceChildren();
          success(w,'market','作品賣出去了！');
          saveNow();
        });
      });
    }
  }
  function projects(w) {
    w.el.replaceChildren();
    paragraph(w.el,'建材 '+state().supplies+' 份。完成公共活動或幫忙居民可以拿到建材。今天動工，明天就能看到成果。');
    const list=grid(w.el);
    for (const id of Object.keys(sites)) {
      const lv=level(id), pending=state().buildings[id]?.day>T.day;
      const status=pending?'施工中':lv===2?'已完成':lv===1?'加設路燈　需 2 份':'加設長椅　需 1 份';
      const b=button(list,name(id)+'\n'+status,()=>{if (build(id)) projects(w);},'w tp-project');
      b.disabled=pending||lv===2||state().supplies<lv+1;
    }
  }
  function open(id, context) {
    if (!owns(sites,id)) return;
    const w=panel(name(id));
    TownResidents.greet(w.el,id);
    if (id==='council') {
      const row=grid(w.el);
      button(row,'安排建設',()=>projects(w),'g');
      button(row,'布置小鎮',()=>{
        w.el.replaceChildren();
        paragraph(w.el,'挑一種布置，點地圖上的空地。可以復原，也可以把布置收起。');
        for (const [key,label] of Object.entries(decor)) button(w.el,label,()=>{w.close();context.decorate(key);});
      });
      button(row,'小鎮日記',()=>{w.close();diary();});
      button(row,'查看居民需求',()=>{w.close();board(context.find,context.hour(),context.wet?.());});
    } else if (id==='park') {
      button(w.el,'看公園告示牌',()=>{w.close();board(context.find,context.hour(),context.wet?.());},'g');
      button(w.el,'布置野餐',()=>{w.el.replaceChildren();picnic(w);});
      if ((T.day-1)%7===6) button(w.el,'週末小聚',()=>{w.el.replaceChildren();picnic(w);});
    } else if (id==='post') {
      button(w.el,'寫信寄禮物',()=>{w.el.replaceChildren();mail(w);},'g tp-mail');
      button(w.el,'分送包裹',()=>classify(w,'post'));
    } else if (id==='library') library(w);
    else if (id==='market') market(w,context.hour());
    else if (id==='tower') sequence(w,id,()=>{
      for(const [area] of Estate.areas())Estate.water(area);
      context?.refreshFields?.();
      return true;
    });
    else if (id==='school') {
      button(w.el,'實驗教室',()=>{w.close();go('hall');},'g tp-lab');      // 遊戲廳先借用學校，之後可能搬出去
      button(w.el,'做戶外觀察卡',()=>sequence(w,id),'w tp-card');
    }
    else if (id==='bus'&&context?.bus) {
      button(w.el,'坐公車',()=>{w.close();context.bus();},'g tp-ride');
      button(w.el,'安排停靠順序',()=>sequence(w,id),'w tp-order');
    }
    else if (routes[id]) sequence(w,id);
    else classify(w,id);
  }
  return {sites,name,init,level,build,priorityHost,events,finishEvent,board,meet,open};
})();
