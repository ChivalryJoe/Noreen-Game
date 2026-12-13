'use strict';
/* ===== 第二批生活功能:睡覺互動(電扇、冷氣、暖氣、燈、故事、笑話、棉被、晚安)、朋友清單與聊天、玩耍的知識問答 ===== */
Object.assign(Zmap, { 週: 'ㄓㄡ' });
const eelK = () => S.active === 'a' ? 'eelA' : 'eelB';
const uniqFriends = () => [...new Set(S.friends)].filter(f => FRIENDS[f]);

/* ---------- 睡覺:像「摸摸我」一樣,可以和鰻互動 ---------- */
const SLEEP_LINES = {
  fanOn: ['涼涼的風,好舒服!', '電風扇轉呀轉,好涼快!'], fanOff: ['電風扇關掉了。'],
  acOn: ['冷氣好涼喔!', '涼颼颼,好舒服!'], acOff: ['冷暖氣關掉了。'],
  heatOn: ['暖氣暖呼呼的,好舒服!', '身體暖暖的,好幸福!'], heatOff: ['暖氣關掉了。'],
  lightOff: ['關燈了,好安靜喔。', '黑黑的,好好睡喔。'], lightOn: ['燈亮了,好亮喔!'],
  blanketOn: ['被被好軟好暖喔!', '蓋好被被,好舒服!'], blanketOff: ['把被子拿開了。'],
  storyEnd: ['好好聽的故事!', '謝謝你說故事給我聽!'], whyEnd: ['原來是這樣!', '哇,我又學到一件事了!'], jokeEnd: ['哈哈哈,好好笑!', '嘻嘻,太好笑了!'],
  goodnight: ['晚安,明天見!', '晚安,做個好夢!'], sleepy: ['我好想睡覺了……', '呼~好舒服喔!']
};
const SLP_IMG = { bed: 'home/bed.png', fan: 'home/fan.png', lamp: 'home/lamp.png', blanket: 'home/blanket.png' }, SLP_OK = {};
function sleepRoom() {
  const e = S.eels[S.active], key = eelK();
  const night = inNight(), need = roomNeed(), st = { fan: false, ac: false, heat: false, light: true, blanket: false, n: 0, brush: false, toilet: false, pj: !!(S.sleep && S.sleep.saved) || outfitList(e.outfit).some(n => /睡衣$/.test(n)) };   // 在衣帽間自己穿上的睡衣(星空、雲朵…)也算換好了
  const sc = screen('bg-home', `
    <style>
      @keyframes spinf{to{transform:rotate(360deg)}} @keyframes wind{0%{transform:translateX(0);opacity:0}30%{opacity:.9}100%{transform:translateX(150px);opacity:0}}
      @keyframes snowf{0%{transform:translateY(0);opacity:0}30%{opacity:1}100%{transform:translateY(120px);opacity:0}} @keyframes zz{0%{transform:translateY(0);opacity:0}30%{opacity:1}100%{transform:translateY(-70px) scale(1.4);opacity:0}}
      @keyframes airf{0%{transform:translateY(-30px);opacity:0}25%{opacity:.95}100%{transform:translateY(90px);opacity:0}} .sl{position:absolute}
      @keyframes breeze{0%{stroke-dashoffset:70;opacity:0}20%{opacity:.9}100%{stroke-dashoffset:-260;opacity:0}}
      @keyframes blin{from{transform:translateY(-50px) scale(.96);opacity:0}to{transform:none;opacity:1}} @keyframes breathe{from{transform:scaleY(1)}to{transform:scaleY(1.03)}}
      @keyframes nlg{from{opacity:.8;transform:scale(.96)}to{opacity:1;transform:scale(1.04)}}
    </style>
    <div class="title" style="top:14px;font-size:42px">${zh('睡覺時間')}</div>
    <div class="sl" id="fan" style="left:830px;top:370px;font-size:100px">🌀</div>
    <img class="sl rimg" id="rf" src="img/home/fan.png" alt="" style="left:770px;top:335px;width:280px;pointer-events:none">
    <div class="sl" id="fblur" style="left:845px;top:373px;width:104px;height:104px;border-radius:50%;background:conic-gradient(rgba(200,235,255,.6),rgba(255,255,255,0) 25%,rgba(200,235,255,.6) 50%,rgba(255,255,255,0) 75%);animation:spinf .25s linear infinite;display:none;pointer-events:none"></div>
    <div class="sl" id="fanw" style="left:625px;top:365px;width:230px;height:120px;display:none;pointer-events:none"></div>
    <div class="sl" id="ac" style="left:636px;top:204px;width:240px;height:90px;transform:scale(.7);transform-origin:0 0;cursor:pointer;z-index:1"></div>
    <div class="sl" id="acw" style="left:590px;top:258px;width:230px;height:120px;display:none;pointer-events:none"></div>
    <svg class="sl" id="ns" viewBox="0 0 140 160" width="140" height="160" style="left:150px;top:410px;pointer-events:none"><rect x="14" y="130" width="12" height="28" rx="3" fill="#9a6a3c"/><rect x="114" y="130" width="12" height="28" rx="3" fill="#9a6a3c"/><rect x="6" y="14" width="128" height="122" rx="8" fill="#c8945a" stroke="#8a5a2e" stroke-width="3"/><rect x="0" y="2" width="140" height="16" rx="6" fill="#d9a86c" stroke="#8a5a2e" stroke-width="3"/>${[30, 82].map(y => `<rect x="18" y="${y}" width="104" height="42" rx="6" fill="#d9a86c" stroke="#8a5a2e" stroke-width="2.5"/><circle cx="70" cy="${y + 21}" r="5" fill="#8a5a2e"/>`).join('')}</svg>
    <img class="sl rimg rbedb" src="img/home/bed.png" alt="" style="left:260px;top:149px;width:520px;pointer-events:none">
    <div class="sl dbed" style="left:300px;top:330px;width:430px;height:210px"><svg viewBox="0 0 430 210" width="430" height="210"><rect x="10" y="90" width="410" height="110" rx="26" fill="#a97b50"/><rect x="26" y="40" width="378" height="92" rx="40" fill="#fff8ec" stroke="#e6d6b8" stroke-width="4"/><rect x="26" y="130" width="378" height="30" fill="#8c6038"/></svg></div>
    <div class="eelw wiggle sl" id="bed" style="left:392px;top:215px;width:200px;height:250px;overflow:hidden">${eelSVG(S.active, e.outfit, 200)}</div>
    <div class="sl" id="qlt" style="left:312px;top:390px;width:400px;height:175px;display:none;transform-origin:50% 100%"><svg viewBox="0 0 400 175" width="400" height="175"><path d="M10 42Q60 22 120 36T240 30T390 40L396 152Q396 171 376 171L24 171Q4 171 4 152Z" fill="#ff9fc0" stroke="#d9668f" stroke-width="4" stroke-linejoin="round"/><path d="M10 42Q60 22 120 36T240 30T390 40L392 66Q300 80 200 70T8 68Z" fill="#ffd3e2" stroke="#d9668f" stroke-width="3" stroke-linejoin="round"/>${[[50, 110], [130, 140], [215, 105], [300, 142], [360, 108], [90, 90], [265, 92]].map(([x, y], i) => i % 2 ? `<text x="${x}" y="${y}" font-size="26" fill="#fff" text-anchor="middle" opacity=".9">♥</text>` : `<circle cx="${x}" cy="${y}" r="8" fill="#fff" opacity=".75"/>`).join('')}<path d="M22 158H378" stroke="#fff" stroke-width="3" stroke-dasharray="10 8" opacity=".85"/></svg></div>
    <img class="sl rimg" id="qf" src="img/home/bed.png" alt="" style="left:260px;top:149px;width:520px;pointer-events:none">
    <img class="sl rimg" id="fb" src="img/home/blanket.png" alt="" style="left:620px;top:385px;width:150px;pointer-events:none">
    <img class="sl rimg" id="rl" src="img/home/lamp.png" alt="" style="left:110px;top:255px;width:170px;pointer-events:none">
    <div class="sl" id="clk" style="left:218px;top:354px;width:88px;height:56px;white-space:nowrap;box-sizing:border-box;border-radius:14px;background:#fff8ec;border:3px solid #a97b50;text-align:center;font-size:13px;line-height:1.3;cursor:pointer;z-index:1">⏰${zh('就寢')}<div style="margin:1px 5px 0;border-radius:6px;background:#26313c;color:#7fd4ff;font:700 17px/1.35 monospace">${slp().bed}:00</div></div>
    <div class="sl" id="hlamp" style="left:145px;top:262px;width:95px;height:148px;cursor:pointer;z-index:1"></div>
    <div class="sl" id="hbed" style="left:305px;top:280px;width:465px;height:290px;cursor:pointer;z-index:1"></div>
    <div class="sl" id="hfan" style="left:835px;top:340px;width:140px;height:250px;cursor:pointer;z-index:1"></div>
    <div class="sl" id="zz" style="left:560px;top:260px;font-size:44px;display:none;animation:zz 2s infinite">💤</div>
    <div class="sl" id="dark" style="inset:0;background:rgba(8,12,48,.66);opacity:0;transition:opacity .9s ease;pointer-events:none;z-index:2"></div>
    <div class="sl" id="nl" style="left:85px;top:150px;width:230px;height:260px;opacity:0;transition:opacity .9s ease .3s;pointer-events:none;z-index:3"><div style="position:absolute;left:-130px;top:-60px;width:480px;height:420px;border-radius:50%;background:radial-gradient(circle at 50% 50%,rgba(255,206,120,.62),rgba(255,170,80,.22) 45%,transparent 70%);mix-blend-mode:screen;animation:nlg 3.2s ease-in-out infinite alternate"></div><svg class="nlsvg" viewBox="0 0 70 110" width="70" height="110" style="position:absolute;left:75px;top:150px"><ellipse cx="35" cy="102" rx="24" ry="7" fill="#8a6a46"/><rect x="31" y="62" width="8" height="40" rx="4" fill="#a98250"/><path d="M10 64 Q14 22 35 20 Q56 22 60 64Z" fill="#ffd26b" stroke="#e0a030" stroke-width="3"/><ellipse cx="35" cy="64" rx="25" ry="5" fill="#fff0b0"/></svg></div>
    <div class="sl" id="hb" style="left:0;top:596px;width:1024px;height:56px;z-index:3"></div>
    <div class="sl" id="win" style="left:810px;top:90px;width:180px;height:160px;overflow:hidden;display:${night ? 'none' : 'block'}"><svg viewBox="0 0 180 160" width="180" height="160"><rect x="4" y="4" width="172" height="152" rx="10" fill="#bfe6ff" stroke="#a97b50" stroke-width="8"/><circle cx="130" cy="44" r="20" fill="#ffd93a"/><path d="M4 104H176M90 4V156" stroke="#a97b50" stroke-width="6"/></svg><div id="cl" style="position:absolute;left:4px;top:4px;width:86px;height:152px;background:#ff9fc0;border-right:4px solid #d9668f;transition:transform 1.5s;transform:translateX(-62px)"></div><div id="cr" style="position:absolute;left:90px;top:4px;width:86px;height:152px;background:#ff9fc0;border-left:4px solid #d9668f;transition:transform 1.5s;transform:translateX(62px)"></div></div>
    <div class="say sl" id="sm" style="left:132px;top:${ZY_ON ? 100 : 96}px;width:760px;box-sizing:border-box;text-align:center;font-size:24px;z-index:3;padding:0 18px">${zh('點一點房間裡的東西,準備睡覺吧!')}</div>`);
  upg(ROOMS.bed.bg, im => { bgPut(sc, im); sc.classList.add('rroom'); });   // 背景用寫實臥室(和臥室房間同一張,圓窗就是窗戶);載入失敗維持程式畫的夜景與窗戶
  // 寫實床、電扇、檯燈、棉被:圖載入成功才在 sc 加 class(rbed/rfan/rlamp/rblanket),由 style.css 換掉程式畫的
  Object.entries(SLP_IMG).forEach(([k, p]) => SLP_OK[k] ? sc.classList.add('r' + k) : upg(p, () => { SLP_OK[k] = 1; sc.classList.add('r' + k); }));
  const $ = id => sc.querySelector('#' + id);
  const FIT = { cool: ['fan', 'ac'], warm: ['heat'], none: [] }, WRONG = SLP_TXT.wrong;
  const devOn = (kind, lines, tip) => { if (FIT[need].includes(kind)) { react(lines, kind === 'fan' ? 10 : 8); setTimeout(() => { $('sm').innerHTML = zh(BED_GUIDE[tip]); say(BED_GUIDE[tip], 'guide'); }, 1800); } else react([WRONG[need]], 0); };
  const react = (arr, bonus = 5) => { const t = rand(arr); $('sm').innerHTML = zh(t); SND.eel(); say(t, key); add(e, 'sleep', bonus); add(e, 'mood', 2); st.n++; save(); };
  const yawn = () => { if (!sleeping) eelMood($('bed'), 'yawn', 2500); };   // 關燈、蓋棉被時打個哈欠(沒穿睡衣的哈欠圖還沒做好前不換圖)
  const doze = () => { eelMood($('bed'), 'yawn'); setTimeout(() => eelMood($('bed'), 'sleeping', 0, () => { $('zz').style.display = 'none'; }), 2000); };   // 先打哈欠再睡著;睡著的圖裡有 Z 字,拿掉 💤
  const needPj = () => { const t = SLP_TXT.pj; $('sm').innerHTML = zh(t); toast('👘 ' + t, 2000); say(t, key); };   // 睡著要穿睡衣:還沒換就由鰻提醒
  const airSVG = () => {   // 掛在牆上的冷暖氣機:冷氣吹藍色的風,暖氣吹橘紅色的風
    const warm = st.heat, on = st.ac || st.heat, led = !on ? '#b8c4ce' : warm ? '#ff7a2a' : '#3aa8ff', txt = !on ? '' : warm ? '☀ 28°' : '❄ 24°';
    return `<svg viewBox="0 0 240 90" width="240" height="90"><rect x="4" y="4" width="232" height="62" rx="18" fill="#f6f9fb" stroke="#9fb4c6" stroke-width="4"/><rect x="18" y="14" width="74" height="24" rx="7" fill="#26313c"/><text x="55" y="32" font-size="15" font-weight="700" text-anchor="middle" fill="${warm ? '#ffb070' : '#7fd4ff'}">${txt}</text><circle cx="212" cy="26" r="7" fill="${led}"/><rect x="18" y="46" width="204" height="9" rx="4.5" fill="#d3dee8"/><path d="M16 56 L224 56 L${on ? 214 : 224} ${on ? 74 : 60} L${on ? 26 : 16} ${on ? 74 : 60}Z" fill="#aebdca"/></svg>`;
  };
  const breeze = (dir, c, c2) => {   // 柔和的風線:一條一條彎彎的線,慢慢飄過去再淡掉
    const s = dir < 0 ? -1 : 1, w = `q${14 * s} -10 ${28 * s} 0` + ` t${28 * s} 0`.repeat(4);
    const mk = (x, y, k, col, sw) => `<path d="M${x} ${y} ${w}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="70 220" style="animation:breeze 2.4s ease-in-out infinite;animation-delay:${k * .5}s"/>`;
    const x0 = dir < 0 ? 224 : 6;
    return `<svg viewBox="0 0 230 120" width="230" height="120">${[16, 44, 72, 100].map((y, k) => mk(x0, y, k, c, 6) + mk(x0, y + 5, k + .25, c2, 3)).join('')}</svg>`;
  };
  const airFlow = () => breeze(-1, st.heat ? '#ffb066' : '#8fd0ff', st.heat ? '#fff0c8' : '#ffffff');
  let blOn = false;
  const blanketShow = () => {   // 蓋上棉被:從上面落下來蓋住,之後跟著呼吸輕輕起伏
    if (st.blanket === blOn) return; blOn = st.blanket; $('fb').style.display = blOn ? 'none' : 'block';   // 寫實版:摺好的棉被收起來,床上的棉被(#qf)蓋到鰻身上
    [$('qlt'), $('qf')].forEach(q => { q.style.display = blOn ? 'block' : 'none';
      if (blOn) { q.style.animation = 'none'; void q.offsetWidth; q.style.animation = 'blin .55s cubic-bezier(.2,1.3,.4,1), breathe 4s ease-in-out .55s infinite alternate'; } });
  };
  const cool = () => { const d = $('fan'); d.style.animation = st.fan ? 'spinf .5s linear infinite' : 'none'; $('fblur').style.display = st.fan ? 'block' : 'none'; $('fanw').style.display = st.fan ? 'block' : 'none'; $('fanw').innerHTML = st.fan ? breeze(-1, '#8fd0ff', '#ffffff') : '';
    $('ac').innerHTML = airSVG(); $('acw').innerHTML = st.ac || st.heat ? airFlow() : ''; $('acw').style.display = st.ac || st.heat ? 'block' : 'none';
    $('fan').style.opacity = st.fan ? 1 : .55; $('dark').style.opacity = st.light ? 0 : 1; $('nl').style.opacity = st.light ? 0 : 1; chipsDraw(); blanketShow(); $('zz').style.display = !st.light && st.blanket && !sleeping ? 'block' : 'none'; };
  // 直接點房間裡的東西:電扇、冷氣(冷氣 → 暖氣 → 關 輪流切換)、檯燈、床(蓋棉被)
  const fanT = () => { st.fan = !st.fan; if (st.fan) { st.ac = false; st.heat = false; } cool(); st.fan ? devOn('fan', SLEEP_LINES.fanOn, 0) : react(SLEEP_LINES.fanOff, 0); };
  const acT = () => {
    if (!st.ac && !st.heat) { st.ac = true; st.fan = false; cool(); devOn('ac', SLEEP_LINES.acOn, 1); }
    else if (st.ac) { st.ac = false; st.heat = true; st.fan = false; cool(); devOn('heat', SLEEP_LINES.heatOn, 2); }
    else { st.heat = false; cool(); react(SLEEP_LINES.acOff, 0); }
  };
  const lightT = () => { st.light = !st.light; cool(); react(st.light ? SLEEP_LINES.lightOn : SLEEP_LINES.lightOff); if (!st.light) yawn(); };
  const blanketT = () => { st.blanket = !st.blanket; cool(); react(st.blanket ? SLEEP_LINES.blanketOn : SLEEP_LINES.blanketOff, st.blanket ? 8 : 0); if (st.blanket) yawn(); };
  const glow = els => els.forEach(el => el && el.animate([{ filter: 'none' }, { filter: 'drop-shadow(0 0 14px #ffe066) brightness(1.15)' }, { filter: 'none' }], { duration: 900, iterations: 2 }));   // 提醒「這個可以點」
  const bedtime = () => {   // 床邊故事:聽故事、十萬個為什麼、說笑話選一個
    const o = overlay('📖 床邊故事', ''), pb = o.querySelector('.pb');
    [['📖 聽故事', () => storyTime(sc, e, key, () => react(SLEEP_LINES.storyEnd, 10))], ['❓ 十萬個為什麼', () => whyTime(sc, e, key, () => react(SLEEP_LINES.whyEnd, 8))], ['😆 說笑話', () => jokeTime(sc, e, key, () => react(SLEEP_LINES.jokeEnd, 6))]]
      .forEach(([l, f]) => { const b = btn(l, 0, 0, () => { o.remove(); f(); }); b.style.cssText += ';position:static;display:block;width:100%;margin:0 0 14px;font-size:30px'; pb.appendChild(b); });
  };
  const habits = () => [st.brush, st.toilet, st.pj, FIT[need].length ? FIT[need].some(k => st[k]) : !(st.fan || st.ac || st.heat), !st.light, st.blanket];
  const HB = [['🪥', '刷牙'], ['🚽', '上廁所'], ['👘', '睡衣'], [need === 'cool' ? '🥵' : need === 'warm' ? '🥶' : '😊', '室溫'], ['🌙', '關燈'], ['🛏️', '蓋被']];
  const chipsDraw = () => { const h = habits(); $('hb').innerHTML = HB.map(([ic, n], i) => `<div data-h="${i}" style="position:absolute;left:${22 + i * 165}px;top:0;width:155px;height:52px;border-radius:16px;background:${h[i] ? 'rgba(255,226,122,.8)' : 'rgba(255,255,255,.5)'};border:2px solid ${h[i] ? '#ffb028' : 'rgba(201,180,138,.7)'};font-size:${ZY_ON ? 17 : 20}px;line-height:46px;text-align:center;cursor:pointer;white-space:nowrap">${ZY_ON ? '' : ic}${h[i] ? '⭐' : '☆'} ${zh(n)}</div>`).join(''); $('hb').querySelectorAll('[data-h]').forEach(c => { c.onclick = () => { SND.pop(); HA[c.dataset.h](); }; }); };
  const brushGame = () => {
    if (st.brush) return toast('已經刷過牙了!', 1200);
    const o = document.createElement('div'); o.className = 'overlay'; o.style.cssText = 'z-index:30;background:rgba(210,240,255,.97)';
    o.innerHTML = `<div class="title" style="top:30px;font-size:46px">🪥 ${zh('刷牙時間')}</div><div class="say" style="left:162px;top:130px;width:700px;box-sizing:border-box;font-size:30px;text-align:center">${zh('用手指在牙齒上左右刷一刷')}</div><div id="mt" style="position:absolute;left:312px;top:220px;width:400px;height:290px;touch-action:none;user-select:none"><div style="width:230px;height:290px;margin:0 auto;overflow:hidden;pointer-events:none;-webkit-mask-image:linear-gradient(#000 80%,transparent);mask-image:linear-gradient(#000 80%,transparent)">${eelSVG(S.active, e.outfit, 230)}</div></div><div style="position:absolute;left:312px;top:530px;width:400px;height:20px;border-radius:10px;background:#fff"><div id="bp" style="height:100%;width:0;border-radius:10px;background:#5fc36b"></div></div>`;
    sc.appendChild(o); let d = 0, px = null; const mt = o.querySelector('#mt');
    mt.onpointermove = ev => { if (px != null) d += Math.abs(ev.clientX - px); px = ev.clientX; o.querySelector('#bp').style.width = Math.min(100, d / 8) + '%'; if (d >= 800) { mt.onpointermove = null; st.brush = true; SND.ok(); o.remove(); toast('🪥 刷得乾乾淨淨!', 1600); say(BED_GUIDE[3], 'guide'); cool(); } };
    put(o, btn('不刷了', 420, 620, () => o.remove(), ''));
  };
  const HA = [brushGame,
    () => { if (st.toilet) return toast('已經上過廁所了!', 1200); st.toilet = true; SND.ok(); toast('🚽 上好廁所了,記得洗手!', 1800); say(BED_GUIDE[4], 'guide'); cool(); },
    () => { if (st.pj) return toast('已經換好睡衣了!', 1200); wearPj(); st.pj = true; $('bed').innerHTML = eelSVG(S.active, e.outfit, 200); SND.ok(); toast('👘 換上專屬睡衣!', 1800); say(BED_GUIDE[5], 'guide'); cool(); },
    () => { const t = SLP_TXT.hint[need]; toast(t, 2200); say(t, 'guide'); glow(FIT[need].map(k => k === 'fan' ? $(SLP_OK.fan ? 'rf' : 'fan') : $('ac'))); },
    lightT, blanketT];
  let sleeping = false;
  const goodNight = () => {   // 晚安基礎:精神 +40、體力 +30、心情 +6;每顆星(含室溫選對)各 +8。哄睡後兩隻鰻一起睡到早上
    if (sleeping) return; if (!st.pj) return needPj(); sleeping = true;
    const stars = habits().filter(Boolean).length, t = rand(SLEEP_LINES.goodnight); $('sm').innerHTML = zh(t); say(t, key); SND.soft();
    ['a', 'b'].forEach(k => { const x = S.eels[k]; add(x, 'sleep', 40 + stars * 8); add(x, 'energy', 30 + stars * 8); add(x, 'mood', 6); });
    e.love += st.n > 2 ? 1 : 0; careXP('sleep'); if (st.light) { st.light = false; cool(); } doze();
    startSleep(gNow(), false, stars); setTimeout(() => { say(BED_GUIDE[7], 'guide'); setTimeout(() => dreamRecap(() => { toast('晚安,明天早上見!', 2000); home(); }), 2200); }, 1600);
  };
  const nap = () => {   // 白天午睡:拉窗簾+蓋被約 10 秒,精神 +30、體力 +20
    if (sleeping) return; if (!st.pj) return needPj(); if (!st.blanket) { toast(SLP_TXT.nap, 1800); say(SLP_TXT.nap, 'guide'); return; }
    sleeping = true; $('cl').style.transform = $('cr').style.transform = 'none'; $('dark').style.opacity = .6; doze(); say(rand(SLEEP_LINES.sleepy), key);
    setTimeout(() => { add(e, 'sleep', 30); add(e, 'energy', 20); save(); toast('午睡好舒服,精神變好了!', 2200); say(BED_GUIDE[10], 'guide'); setTimeout(() => home(), 2400); }, 10000);
  };
  [['hfan', fanT], ['ac', acT], ['hlamp', lightT], ['hbed', blanketT]].forEach(([id, f]) => { $(id).onclick = () => { SND.pop(); f(); }; });
  $('clk').onclick = () => { SND.pop(); S.sleep.bed = S.sleep.bed >= 22 ? 19 : S.sleep.bed + 1; save(); sleepRoom(); toast('⏰ 就寢時間改成 ' + S.sleep.bed + ':00', 1600); };   // 床頭櫃上的鬧鐘:19~22 點輪流
  // 下方:睡前步驟(上排,也能點)+ 床邊故事、晚安(白天是午睡)
  [['📖 床邊故事', bedtime], [night ? '🌛 說晚安' : '😪 午睡', () => night ? goodNight() : nap()]].forEach(([l, f], i) => { put(sc, btn(l, 232 + i * 290, 670, f, i ? 'go' : '', 270)).style.zIndex = 4; });
  cool(); glow([$('ac'), $('rf'), $('fan'), $('rl'), $('clk'), sc.querySelector('.rbedb')]);
  backBtn(sc, () => roomScreen('bed'));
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
// 十萬個為什麼:隨機一題,先問再答
function whyTime(sc, e, key, done) {
  const [q, a] = rand(WHYS);
  const o = document.createElement('div'); o.className = 'overlay'; o.style.zIndex = 30; o.style.background = '#dff2ff';
  o.innerHTML = `<div class="title" style="top:24px;font-size:44px">❓ ${zh('十萬個為什麼')}</div>
    <div class="say" style="left:62px;top:130px;width:900px;box-sizing:border-box;font-size:40px;line-height:2.1;text-align:center;padding:10px 30px;background:#e6f4ff">${zh(q)}</div>
    <div class="say" id="ans" style="left:62px;top:310px;width:900px;box-sizing:border-box;font-size:30px;line-height:2;text-align:center;padding:10px 30px;background:#ffe9a0;opacity:0;transition:opacity .6s">${zh(a)}</div>`;
  sc.appendChild(o);
  setTimeout(() => { const x = o.querySelector('#ans'); if (x) x.style.opacity = 1; }, 2600);
  put(o, btn('我知道了!', 380, 660, () => { stopVoice(); o.remove(); done && done(); }, 'go'));
  put(o, btn('🔄 再問一個', 80, 660, () => { stopVoice(); o.remove(); whyTime(sc, e, key, done); }, ''));
  say(q + a, 'guide');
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
  const list = uniqFriends().filter(f => (!q || FRIENDS[f].n.includes(q)) && inCtry(friendCtrys(f)));
  return list.map(f => `<span class="fr" data-f="${f}" style="cursor:pointer;display:inline-block;margin:0 6px 12px 0;text-align:center;width:136px;vertical-align:top;font-size:18px;line-height:1.5"><span style="font-size:46px;display:block;height:78px">${face(f, 72)}</span><span style="display:block;text-wrap:balance">${zh(FRIENDS[f].n)}</span>${JP_ENDEMIC.has(f) ? '<small title="日本特有種"> ⭐</small>' : ''}</span>`).join('') || zh(q ? '找不到這個朋友' : '還沒有朋友,先去冒險吧!');
}
// 共用:有搜尋框的朋友清單。onPick(f) 是點朋友時要做的事
function friendBox(title, onPick) {
  const o = overlay(title, `<div class="row"><span style="font-size:34px">🔍</span><input id="fq" placeholder="${'搜尋朋友的名字'}" style="font-size:26px;flex:1;border:3px solid #c9b48a;border-radius:14px;padding:4px 12px;font-family:inherit"><small id="fc"></small></div><div id="cb" style="margin-top:8px"></div><div id="fg" style="margin-top:8px"></div>`);
  const fg = o.querySelector('#fg'), fq = o.querySelector('#fq');
  const draw = () => { const cb = o.querySelector('#cb'); cb.innerHTML = ctryBar() + (CTRY !== 'tw' ? `<small>⭐ ${zh('= 日本特有種')}</small>` : ''); bindCtryBar(cb, draw); fg.innerHTML = friendGrid(fq.value.trim()); o.querySelector('#fc').innerHTML = zh(uniqFriends().filter(f => inCtry(friendCtrys(f))).length + '位'); fg.querySelectorAll('.fr').forEach(el => el.onclick = () => onPick(el.dataset.f)); };
  fq.oninput = draw; draw();
  return o;
}
function friendList() { friendBox('我的朋友', f => friendChat(f)); }

/* ---------- 玩耍:已經玩過的景點的知識問答 ---------- */
function quizPick() {
  const played = LOCS.filter(l => (S.played[l.id] || []).length || S.prog[l.id] > 0 || S.stamps.includes(l.id));
  if (!played.length) { toast('先出門冒險,玩過的景點才能考考你!'); return; }
  const o = overlay('選一個去過的景點', `<div class="row" style="font-size:20px">${zh('問答題庫:每個景點 30 題,每次抽 5 題')}</div>` +
    played.map(l => `<div class="row">${locIcon(l, 56)}${zh(l.n)}<button class="btn" data-l="${l.id}" style="position:static;margin-left:auto">${zh('考我')}</button></div>`).join(''), () => playMenu());
  o.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { o.remove(); playMini('quiz', LOCS.find(l => l.id === b.dataset.l)); });
}
