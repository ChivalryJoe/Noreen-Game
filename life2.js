'use strict';
/* ===== 第二批生活功能:睡覺互動(電扇、冷氣、暖氣、燈、故事、笑話、棉被、晚安)、朋友清單與聊天、玩耍的知識問答 ===== */
Object.assign(Zmap, { 週: 'ㄓㄡ' });
const eelK = () => S.active === 'a' ? 'eelA' : 'eelB';
const uniqFriends = () => [...new Set(S.friends)].filter(f => FRIENDS[f]);

/* ---------- 睡覺:像「摸摸我」一樣,可以和鰻互動 ---------- */
const SLEEP_LINES = {
  fanOn: ['涼涼的風,好舒服!', '電風扇轉呀轉,好涼快!'], fanOff: ['電風扇關掉了。'],
  acOn: ['冷氣好涼喔!', '涼颼颼,好舒服!'], acOff: ['冷氣關掉了。'],
  heatOn: ['暖氣暖呼呼的,好舒服!', '身體暖暖的,好幸福!'], heatOff: ['暖氣關掉了。'],
  lightOff: ['關燈了,好安靜喔。', '黑黑的,好好睡喔。'], lightOn: ['燈亮了,好亮喔!'],
  blanketOn: ['被被好軟好暖喔!', '蓋好被被,好舒服!'], blanketOff: ['把被子拿開了。'],
  storyEnd: ['好好聽的故事!', '謝謝你說故事給我聽!'], jokeEnd: ['哈哈哈,好好笑!', '嘻嘻,太好笑了!'],
  goodnight: ['晚安,明天見!', '晚安,做個好夢!'], sleepy: ['我好想睡覺了……', '呼~好舒服喔!']
};
function sleepRoom() {
  const e = S.eels[S.active], key = eelK();
  const st = { fan: false, ac: false, heat: false, light: true, blanket: false, n: 0 };
  const sc = screen('bg-home', `
    <style>
      @keyframes spinf{to{transform:rotate(360deg)}} @keyframes wind{0%{transform:translateX(0);opacity:0}30%{opacity:.9}100%{transform:translateX(150px);opacity:0}}
      @keyframes snowf{0%{transform:translateY(0);opacity:0}30%{opacity:1}100%{transform:translateY(120px);opacity:0}} @keyframes zz{0%{transform:translateY(0);opacity:0}30%{opacity:1}100%{transform:translateY(-70px) scale(1.4);opacity:0}}
      @keyframes glow{0%,100%{opacity:.5}50%{opacity:.9}} .sl{position:absolute}
    </style>
    <div class="title" style="top:14px;font-size:42px">${zh('睡覺時間')}</div>
    <div class="sl" id="fan" style="left:60px;top:200px;font-size:100px">🌀</div>
    <div class="sl" id="fanw" style="left:170px;top:240px;font-size:34px;display:none">💨 💨</div>
    <div class="sl" id="ac" style="left:770px;top:190px;width:230px;height:70px;border-radius:14px;background:#e8f1f8;border:4px solid #9bb7cc;box-sizing:border-box;text-align:center;font-size:36px;line-height:62px">❄️ ${zh('冷氣')}</div>
    <div class="sl" id="acw" style="left:785px;top:265px;width:200px;font-size:30px;display:none;text-align:center">❄️ ❄️ ❄️</div>
    <div class="sl" id="ht" style="left:790px;top:380px;font-size:90px">🔥</div>
    <div class="sl" id="htg" style="left:690px;top:300px;width:330px;height:330px;border-radius:50%;background:radial-gradient(circle,rgba(255,150,60,.55),rgba(255,150,60,0) 70%);display:none;pointer-events:none"></div>
    <div class="sl" style="left:300px;top:330px;width:430px;height:210px"><svg viewBox="0 0 430 210" width="430" height="210"><rect x="10" y="90" width="410" height="110" rx="26" fill="#a97b50"/><rect x="26" y="40" width="378" height="92" rx="40" fill="#fff8ec" stroke="#e6d6b8" stroke-width="4"/><rect x="26" y="130" width="378" height="30" fill="#8c6038"/></svg></div>
    <div class="eelw wiggle sl" id="bed" style="left:392px;top:215px;width:200px;height:250px;overflow:hidden">${eelSVG(S.active, e.outfit, 200)}</div>
    <div class="sl" id="qlt" style="left:330px;top:400px;width:370px;height:140px;border-radius:26px;background:repeating-linear-gradient(45deg,#8ec5e8 0 22px,#bfe0f4 22px 44px);border:5px solid #6aa7cb;box-sizing:border-box;display:none;text-align:center;font-size:60px;line-height:130px;opacity:.96">🛏️</div>
    <div class="sl" id="zz" style="left:560px;top:260px;font-size:44px;display:none;animation:zz 2s infinite">💤</div>
    <div class="sl" id="dark" style="inset:0;background:rgba(8,12,48,.62);display:none;pointer-events:none;z-index:2"></div>
    <div class="say sl" id="sm" style="left:230px;top:100px;width:560px;text-align:center;font-size:26px;z-index:3;padding:0 18px">${zh('和' + e.name + '一起準備睡覺吧!')}</div>`);
  const $ = id => sc.querySelector('#' + id);
  const react = (arr, bonus = 5) => { const t = rand(arr); $('sm').innerHTML = zh(t); SND.eel(); say(t, key); add(e, 'sleep', bonus); add(e, 'mood', 2); st.n++; save(); };
  const cool = () => { const d = $('fan'); d.style.animation = st.fan ? 'spinf .5s linear infinite' : 'none'; $('fanw').style.display = st.fan ? 'block' : 'none'; $('fanw').style.animation = st.fan ? 'wind 1s infinite' : 'none';
    $('acw').style.display = st.ac ? 'block' : 'none'; $('acw').style.animation = st.ac ? 'snowf 1.4s infinite' : 'none'; $('htg').style.display = st.heat ? 'block' : 'none'; $('htg').style.animation = st.heat ? 'glow 1.6s infinite' : 'none';
    $('ht').style.opacity = st.heat ? 1 : .35; $('ac').style.opacity = st.ac ? 1 : .55; $('fan').style.opacity = st.fan ? 1 : .55; $('dark').style.display = st.light ? 'none' : 'block'; $('qlt').style.display = st.blanket ? 'block' : 'none'; $('zz').style.display = !st.light && st.blanket ? 'block' : 'none'; };
  const B = [
    () => ['🌀 ' + (st.fan ? '關電扇' : '開電扇'), () => { st.fan = !st.fan; if (st.fan) { st.ac = false; st.heat = false; } cool(); react(st.fan ? SLEEP_LINES.fanOn : SLEEP_LINES.fanOff); }],
    () => ['❄️ ' + (st.ac ? '關冷氣' : '開冷氣'), () => { st.ac = !st.ac; if (st.ac) { st.fan = false; st.heat = false; } cool(); react(st.ac ? SLEEP_LINES.acOn : SLEEP_LINES.acOff); }],
    () => ['🔥 ' + (st.heat ? '關暖氣' : '開暖氣'), () => { st.heat = !st.heat; if (st.heat) { st.fan = false; st.ac = false; } cool(); react(st.heat ? SLEEP_LINES.heatOn : SLEEP_LINES.heatOff); }],
    () => [(st.light ? '🌙 關燈' : '💡 開燈'), () => { st.light = !st.light; cool(); react(st.light ? SLEEP_LINES.lightOn : SLEEP_LINES.lightOff); }],
    () => ['📖 說故事', () => storyTime(sc, e, key, () => react(SLEEP_LINES.storyEnd, 10))],
    () => ['😆 說笑話', () => jokeTime(sc, e, key, () => react(SLEEP_LINES.jokeEnd, 6))],
    () => ['🛏️ ' + (st.blanket ? '拿開棉被' : '蓋棉被'), () => { st.blanket = !st.blanket; cool(); react(st.blanket ? SLEEP_LINES.blanketOn : SLEEP_LINES.blanketOff, st.blanket ? 8 : 0); }],
    () => ['🌛 說晚安', () => {
      const comfy = (st.fan || st.ac || st.heat ? 1 : 0) + (!st.light ? 1 : 0) + (st.blanket ? 1 : 0) + (st.n > 2 ? 1 : 0);
      const t = rand(SLEEP_LINES.goodnight); $('sm').innerHTML = zh(t); say(t, key); SND.soft();
      add(e, 'sleep', 40 + comfy * 8); add(e, 'energy', 30 + comfy * 8); add(e, 'mood', 6); e.love += st.n > 2 ? 1 : 0; save();
      $('zz').style.display = 'block'; if (st.light) { st.light = false; cool(); }
      setTimeout(() => { toast('睡得好飽,精神變好了!'); home(); }, 2600);
    }]
  ];
  const btns = [];
  const draw = () => B.forEach((mk, i) => { const [l, f] = mk(); btns[i].innerHTML = zh(l); btns[i].onclick = () => { SND.pop(); f(); draw(); }; });
  B.forEach((mk, i) => { const b = put(sc, btn('x', 22 + (i % 4) * 250, 590 + Math.floor(i / 4) * 84, () => { }, '', 236)); b.style.padding = '4px 6px'; b.style.fontSize = '24px'; b.style.zIndex = 4; btns.push(b); });
  draw(); cool();
  put(sc, btn('🏠 回主畫面', 790, 14, () => home(), 'go')).style.zIndex = 4;
  const sl = rand(SLEEP_LINES.sleepy); say(sl, key);
}
// 說故事:文字慢慢往上捲,同時念出來
function storyTime(sc, e, key, done) {
  const [title, text] = rand(STORIES);
  const o = document.createElement('div'); o.className = 'overlay'; o.style.zIndex = 30; o.style.background = 'rgba(20,24,70,.93)';
  const dur = Math.max(12, text.length * .26 + 6);
  o.innerHTML = `<style>@keyframes roll{from{transform:translateY(420px)}to{transform:translateY(-100%)}}</style>
    <div class="title" style="top:14px;font-size:46px;color:#ffe8a0">📖 ${zh(title)}</div>
    <div style="position:absolute;left:70px;top:100px;width:884px;height:480px;overflow:hidden"><div id="roll" style="color:#fff;font-size:34px;line-height:2.3;animation:roll ${dur}s linear forwards">${zh(text)}</div></div>`;
  sc.appendChild(o);
  const fin = () => { stopVoice(); o.remove(); done && done(); };
  put(o, btn('好了,我聽完了', 380, 640, fin, 'go'));
  put(o, btn('🔄 換一個', 80, 640, () => { stopVoice(); o.remove(); storyTime(sc, e, key, done); }, ''));
  say(text, 'guide');
}
// 說笑話:隨機一則,先問再答
function jokeTime(sc, e, key, done) {
  const [q, a] = rand(JOKES);
  const o = document.createElement('div'); o.className = 'overlay'; o.style.zIndex = 30;
  o.innerHTML = `<div class="title" style="top:30px;font-size:46px">😆 ${zh('笑話時間')}</div>
    <div class="say" style="left:62px;top:170px;width:900px;box-sizing:border-box;font-size:38px;line-height:2.2;text-align:center;padding:10px 30px">${zh(q)}</div>
    <div class="say" id="ans" style="left:62px;top:400px;width:900px;box-sizing:border-box;font-size:38px;line-height:2.2;text-align:center;padding:10px 30px;background:#ffe9a0;opacity:0;transition:opacity .6s">${zh(a)}</div>`;
  sc.appendChild(o);
  setTimeout(() => { const x = o.querySelector('#ans'); if (x) x.style.opacity = 1; }, 3200);
  put(o, btn('好好笑!', 380, 640, () => { stopVoice(); o.remove(); done && done(); }, 'go'));
  put(o, btn('🔄 再來一個', 80, 640, () => { stopVoice(); o.remove(); jokeTime(sc, e, key, done); }, ''));
  say(q + a, 'guide');
}

/* ---------- 朋友清單(出門冒險的地圖畫面)與朋友間的對話 ---------- */
const CHAT_ASK = ['你好!你叫什麼名字?', '你住在哪裡呀?', '你有什麼特別的地方?', '你今天過得好嗎?', '你喜歡做什麼事情?', '我們一起玩好不好?'];
const CHAT_REPLY = ['哇,好有趣喔!', '原來是這樣,我學到了!', '你好特別喔!', '太棒了,我們是好朋友!', '我也好喜歡你!', '謝謝你告訴我!'];
const CHAT_BYE = ['下次再一起玩吧!', '今天真開心,明天見!', '我們永遠是好朋友!', '謝謝你來找我玩!'];
function friendChat(f) {
  const F = FRIENDS[f], e = S.eels[S.active], who = e.name;
  const ask = rand(CHAT_ASK), rep = rand(CHAT_REPLY), bye = rand(CHAT_BYE);
  const answer = ask.includes('今天') ? '我今天過得很開心,因為你來找我!' : ask.includes('一起玩') ? '好呀好呀,我們一起玩!' : ask.includes('喜歡') ? '我最喜歡和朋友一起玩了!' : INTRO[f];
  dialog([[S.active === 'a' ? '🟠' : '⚪', who, rand(['哈囉!我來找你玩了!', '你好呀!好久不見!', '嗨!我好想你喔!']), null],
    [F.e, F.n, F.line, F.snd], [S.active === 'a' ? '🟠' : '⚪', who, ask, null],
    [F.e, F.n, answer, null], [S.active === 'a' ? '🟠' : '⚪', who, rep, null], [F.e, F.n, bye, F.snd]], () => { add(e, 'mood', 6); e.love += 1; save(); });
}
function friendGrid(q) {
  const list = uniqFriends().filter(f => !q || FRIENDS[f].n.includes(q));
  return list.map(f => `<span class="fr" data-f="${f}" style="cursor:pointer;display:inline-block;margin:0 14px 10px 0;text-align:center;width:96px"><span style="font-size:46px;display:block;height:64px">${face(f, 60)}</span>${zh(FRIENDS[f].n)}</span>`).join('') || zh(q ? '找不到這個朋友' : '還沒有朋友,先去冒險吧!');
}
// 共用:有搜尋框的朋友清單。onPick(f) 是點朋友時要做的事
function friendBox(title, onPick) {
  const o = overlay(title, `<div class="row"><span style="font-size:34px">🔍</span><input id="fq" placeholder="${'搜尋朋友的名字'}" style="font-size:26px;flex:1;border:3px solid #c9b48a;border-radius:14px;padding:4px 12px;font-family:inherit"><small id="fc"></small></div><div id="fg" style="margin-top:8px"></div>`);
  const fg = o.querySelector('#fg'), fq = o.querySelector('#fq');
  const draw = () => { fg.innerHTML = friendGrid(fq.value.trim()); o.querySelector('#fc').innerHTML = zh(uniqFriends().length + '位'); fg.querySelectorAll('.fr').forEach(el => el.onclick = () => onPick(el.dataset.f)); };
  fq.oninput = draw; draw();
  return o;
}
function friendList() { friendBox('我的朋友', f => friendChat(f)); }

/* ---------- 玩耍:已經玩過的景點的知識問答 ---------- */
function quizPick() {
  const played = LOCS.filter(l => (S.played[l.id] || []).length || S.prog[l.id] > 0 || S.stamps.includes(l.id));
  if (!played.length) { toast('先出門冒險,玩過的景點才能考考你!'); return; }
  const o = overlay('選一個去過的景點', `<div class="row" style="font-size:20px">${zh('問答題庫:每個景點 30 題,每次抽 5 題')}</div>` +
    played.map(l => `<div class="row"><span style="font-size:40px">${l.e}</span>${zh(l.n)}<button class="btn" data-l="${l.id}" style="position:static;margin-left:auto">${zh('考我')}</button></div>`).join(''), () => playMenu());
  o.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { o.remove(); playMini('quiz', LOCS.find(l => l.id === b.dataset.l)); });
}
