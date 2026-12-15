'use strict';
/* ===== 第二批生活功能:睡覺互動(電扇、冷氣、暖氣、燈、故事、笑話、棉被、晚安)、朋友清單與聊天、玩耍的知識問答 ===== */
Object.assign(Zmap, { 週: 'ㄓㄡ' });
const eelK = () => S.active === 'a' ? 'eelA' : 'eelB';
const uniqFriends = () => [...new Set(S.friends)].filter(f => FRIENDS[f]);

/* ---------- 臥室=睡覺場景:兩隻鰻一起在床上,點房間裡的東西互動(家具圖在 img/home/bedroom,位置在 rooms.js 的 BEDRM) ---------- */
const SLEEP_LINES = {
  fanOn: ['涼涼的風,好舒服!', '電風扇轉呀轉,好涼快!'], fanHigh: ['呼呼呼,風好大,好涼快!', '強強的風吹過來,涼颼颼!'], fanOff: ['電風扇關掉了。'],
  acOn: ['冷氣好涼喔!', '涼颼颼,好舒服!'], acOff: ['冷氣關掉了。'],
  heatOn: ['暖氣暖呼呼的,好舒服!', '身體暖暖的,好幸福!'], dryOn: ['除濕開了,空氣變得乾乾爽爽!', '濕濕黏黏的感覺不見了!'],
  lightOff: ['關燈了,好安靜喔。', '黑黑的,好好睡喔。'], lightOn: ['燈亮了,好亮喔!'],
  blanketOn: ['被被好軟好暖喔!', '蓋好被被,好舒服!'], blanketOff: ['把被子拿開了。'],
  storyEnd: ['好好聽的故事!', '謝謝你說故事給我聽!'], whyEnd: ['原來是這樣!', '哇,我又學到一件事了!'], jokeEnd: ['哈哈哈,好好笑!', '嘻嘻,太好笑了!'],
  goodnight: ['晚安,明天見!', '晚安,做個好夢!'], sleepy: ['我好想睡覺了……', '呼~好舒服喔!']
};
const BED_ON = ['ac_cool.png', 'ac_heat.png', 'ac_dry.png', 'fan2_low.png', 'fan2_high.png', 'wardrobe_open.png', 'lamp_on.png', 'bed_blanket.png', 'blanket_flat.png'];   // 點了才出現的狀態圖,開機時預載(town2.js)
const BED_EEL = { a: [172, 325, 200], b: [327, 310, 195] };   // 兩隻鰻在床上的 left、top、露出來的高度(下緣淡進沙床);橘在左、白在右
// 蓋好的棉被只留棉被那一塊(床的其他部分和 bed.png 一樣),蓋住鰻的下半身;座標是 bed_blanket.png 原圖(1344×756)上的點
const QUILT_CLIP = 'polygon(' + [[60, 560], [208, 522], [220, 500], [270, 472], [360, 453], [445, 446], [485, 457], [505, 440], [540, 420], [600, 408], [660, 420], [720, 435], [780, 455], [812, 475], [828, 510], [880, 522], [880, 756], [60, 756]].map(([x, y]) => (x / 13.44).toFixed(2) + '% ' + (y / 7.56).toFixed(2) + '%').join(',') + ')';
function sleepRoom() {
  const e = S.eels[S.active], key = eelK(), night = inNight(), need = roomNeed();
  const SHADOW = 'filter:drop-shadow(0 10px 7px rgba(90,50,20,.4));';
  const st = { fan: 0, ac: '', light: true, blanket: false, n: 0, brush: {}, toilet: {}, pj: { a: hasPj('a'), b: hasPj('b') } };   // fan:0 關、1 小、2 大;ac:'' 關、cool、heat、dry
  // 家具圖:同一組狀態圖疊在一起,只換 opacity。任何一張載不到,就在點的地方顯示表情符號(.bnoimg)
  const L = (f, k, v = '', cls = '', more = '') => { const [l, t, w] = BEDRM[k]; return `<img class="sl ${cls}" src="img/home/bedroom/${f}" alt="" draggable="false" decoding="sync"${v ? ` data-v="${v}"` : ''} style="left:${l}px;top:${t}px;width:${w}px;pointer-events:none;transition:opacity .3s;${more}" onerror="this.parentNode.classList.add('bnoimg');this.remove()">`; };
  const hide = 'opacity:0;';
  const hit = (id, l, t, w, h, ic) => `<div class="sl bhit" id="${id}" data-ic="${ic}" style="left:${l}px;top:${t}px;width:${w}px;height:${h}px;cursor:pointer;z-index:4"></div>`;
  const sc = screen('bg-home', `
    <style>.sl{position:absolute} .bnoimg .bhit::before{content:attr(data-ic);font-size:64px}
      @keyframes zz{0%{transform:translateY(0);opacity:0}30%{opacity:1}100%{transform:translateY(-70px) scale(1.4);opacity:0}}
      @keyframes qdrop{0%{opacity:0;transform:translateY(-90px) scale(1.04)}25%{opacity:1}70%{opacity:1;transform:none}100%{opacity:0;transform:none}}</style>
    ${L('ac_off.png', 'ac', 'off', 'bac')}${['cool', 'heat', 'dry'].map(m => L('ac_' + m + '.png', 'ac', m, 'bac', hide)).join('')}
    ${L('wardrobe_closed.png', 'wd', 'closed', 'bwd')}${L('wardrobe_open.png', 'wd', 'open', 'bwd', hide)}
    ${L('fan2_off.png', 'fan', 'off', 'bfan')}${L('fan2_low.png', 'fan', 'low', 'bfan', hide)}${L('fan2_high.png', 'fanBig', 'high', 'bfan', hide)}
    ${L('table.png', 'table', '', '', SHADOW)}${L('lamp_off.png', 'lamp')}
    <div class="sl" id="clk" style="left:28px;top:300px;width:88px;height:56px;white-space:nowrap;box-sizing:border-box;border-radius:14px;background:#fff8ec;border:3px solid #a97b50;text-align:center;font-size:13px;line-height:1.3;cursor:pointer;z-index:4">⏰${zh('就寢')}<div style="margin:1px 5px 0;border-radius:6px;background:#26313c;color:#7fd4ff;font:700 17px/1.35 monospace">${slp().bed}:00</div></div>
    ${L('bed.png', 'bed', '', '', SHADOW)}
    ${['a', 'b'].map(k => { const [l, t, h] = BED_EEL[k]; return `<div class="eelw wiggle" id="e${k}" style="left:${l}px;top:${t}px;width:170px;height:${h}px;overflow:hidden;pointer-events:none;animation-delay:${k === 'b' ? -1.4 : 0}s;-webkit-mask-image:linear-gradient(#000 80%,transparent);mask-image:linear-gradient(#000 80%,transparent)">${eelSVG(k, S.eels[k].outfit, 170)}</div>`; }).join('')}
    ${L('bed_blanket.png', 'bed', '', '', hide + `-webkit-clip-path:${QUILT_CLIP};clip-path:${QUILT_CLIP}`).replace('<img', '<img id="qf"')}
    ${L('blanket_flat.png', 'flat', '', '', hide).replace('<img', '<img id="qflat"')}
    ${L('blanket_fold.png', 'fold').replace('<img', '<img id="fb"')}
    ${hit('hac', 698, 61, 265, 125, '❄️')}${hit('hfan', 760, 345, 190, 260, '🌀')}${hit('hbed', 172, 345, 490, 320, '🛏️')}${hit('hwd', 470, 265, 180, 185, '👕')}${hit('hlamp', 60, 387, 120, 140, '🐚')}${hit('hfold', 396, 487, 220, 100, '🧺')}
    <div class="sl" id="dark" style="inset:0;background:rgba(8,12,48,.66);opacity:0;transition:opacity .9s ease;pointer-events:none;z-index:5"></div>
    ${L('lamp_on.png', 'lamp', '', '', hide + 'z-index:6;transition:opacity .9s ease .3s').replace('<img', '<img id="lon"')}
    <div class="sl" id="zz" style="left:352px;top:275px;font-size:44px;display:none;z-index:6;animation:zz 2s infinite">💤</div>
    <div class="say" style="left:0;right:0;margin:0 auto;width:fit-content;top:14px;font-size:26px;padding:0 20px;z-index:7">🛏️ ${zh('臥室')}</div>
    <div class="sl" id="hb" style="left:0;top:560px;width:1024px;height:52px;z-index:7;opacity:0;visibility:hidden;transform:translateY(40px);transition:opacity .25s,transform .25s,visibility .25s"></div>
    <button class="btn sl" id="hbt" style="left:0;right:0;margin:0 auto;width:fit-content;top:620px;padding:0 20px;min-height:0;height:42px;font-size:20px;line-height:1.2;white-space:nowrap;z-index:7"></button>
    <div class="say sl" id="sm" style="left:24px;top:${ZY_ON ? 100 : 96}px;width:660px;box-sizing:border-box;text-align:center;font-size:24px;z-index:7;padding:0 18px;text-wrap:balance">${zh('點一點房間裡的東西,準備睡覺吧!')}</div>`, bedBg());
  placeDecor(sc, 'bed', false);
  const $ = id => sc.querySelector('#' + id), eels = () => [$('ea'), $('eb')];
  const FIT = { cool: ['fan', 'cool'], warm: ['heat'], dry: ['dry'], none: [] }, WRONG = SLP_TXT.wrong, TIP = { fan: 0, cool: 1, heat: 2, dry: 12 };
  const isOn = k => k === 'fan' ? st.fan > 0 : st.ac === k;
  const roomOk = () => FIT[need].length ? FIT[need].some(isOn) : !(st.fan || st.ac);
  const react = (arr, bonus = 5) => { const t = rand(arr); $('sm').innerHTML = zh(t); SND.eel(); say(t, key); ['a', 'b'].forEach(k => { add(S.eels[k], 'sleep', bonus); add(S.eels[k], 'mood', 2); }); st.n++; save(); };
  // 開對了:鰻說好舒服,接著旁白教一句;開錯了:旁白說現在該怎麼做(開的是除濕就先找「室溫+Dry」那句)
  const devOn = (kind, lines) => { if (FIT[need].includes(kind)) { react(lines, kind === 'fan' ? 10 : 8); const tip = BED_GUIDE[TIP[kind]]; setTimeout(() => { $('sm').innerHTML = zh(tip); say(tip, 'guide'); }, 1800); } else react([WRONG[need + (kind === 'dry' ? 'Dry' : '')] || WRONG[need]], 0); };
  const yawn = () => { if (!sleeping) eels().forEach(b => eelMood(b, 'yawn', 2500)); };   // 關燈、蓋棉被時兩隻打個哈欠
  const doze = () => { eels().forEach(b => eelMood(b, 'yawn')); setTimeout(() => eels().forEach(b => eelMood(b, 'sleeping', 0, () => { $('zz').style.display = 'none'; })), 2000); };   // 先打哈欠再睡著;睡著的圖裡有 Z 字,拿掉 💤
  const needPj = () => { const k = ['a', 'b'].find(x => !st.pj[x]), n = S.eels[k].name, t = SLP_TXT.pj; $('sm').innerHTML = zh(n + ':' + t); toast('👘 ' + n + ':' + t, 2000); say(t, k === 'a' ? 'eelA' : 'eelB'); glow([$('e' + k)]); };   // 睡著要穿睡衣:還沒換的那隻提醒
  const show = (sel, v) => sc.querySelectorAll(sel).forEach(x => { x.style.opacity = x.dataset.v === v ? 1 : 0; });
  let blOn = false;
  const blanketShow = () => {   // 蓋上棉被:攤開的棉被落到床上,再換成蓋好的;收起來就回到床尾摺好
    if (st.blanket === blOn) return; blOn = st.blanket; const q = $('qf'), f = $('qflat'), fb = $('fb');
    if (fb) fb.style.opacity = blOn ? 0 : 1;
    if (f) { f.style.animation = 'none'; void f.offsetWidth; f.style.animation = blOn ? 'qdrop .7s ease-in forwards' : 'none'; }
    if (q) { q.style.transition = blOn ? 'opacity .25s ease .45s' : 'opacity .25s'; q.style.opacity = blOn ? 1 : 0; }
  };
  const draw = () => {
    show('.bac', st.ac || 'off'); show('.bfan', ['off', 'low', 'high'][st.fan]);
    $('dark').style.opacity = st.light ? 0 : 1; const lo = $('lon'); if (lo) lo.style.opacity = st.light ? 0 : 1;
    chipsDraw(); blanketShow(); $('zz').style.display = !st.light && st.blanket && !sleeping ? 'block' : 'none';
  };
  // 直接點房間裡的東西:電扇(小 → 大 → 關)、冷氣(冷氣 → 暖氣 → 除濕 → 關)、貝殼燈、床(蓋棉被)。電扇和冷氣一次只開一個
  const AC_SEQ = ['', 'cool', 'heat', 'dry'], AC_LINES = { cool: SLEEP_LINES.acOn, heat: SLEEP_LINES.heatOn, dry: SLEEP_LINES.dryOn };
  const fanT = () => { st.fan = (st.fan + 1) % 3; if (st.fan) st.ac = ''; draw(); st.fan ? devOn('fan', st.fan === 2 ? SLEEP_LINES.fanHigh : SLEEP_LINES.fanOn) : react(SLEEP_LINES.fanOff, 0); };
  const acT = () => { st.ac = AC_SEQ[(AC_SEQ.indexOf(st.ac) + 1) % AC_SEQ.length]; if (st.ac) st.fan = 0; draw(); st.ac ? devOn(st.ac, AC_LINES[st.ac]) : react(SLEEP_LINES.acOff, 0); };
  const lightT = () => { st.light = !st.light; draw(); react(st.light ? SLEEP_LINES.lightOn : SLEEP_LINES.lightOff); if (!st.light) yawn(); };
  const blanketT = () => { st.blanket = !st.blanket; draw(); react(st.blanket ? SLEEP_LINES.blanketOn : SLEEP_LINES.blanketOff, st.blanket ? 8 : 0); if (st.blanket) yawn(); };
  const glow = els => els.forEach(el => el && el.animate([{ filter: 'none' }, { filter: 'drop-shadow(0 0 14px #ffe066) brightness(1.15)' }, { filter: 'none' }], { duration: 900, iterations: 2 }));   // 提醒「這個可以點」
  const bedtime = () => {   // 床邊故事:聽故事、十萬個為什麼、說笑話選一個
    const o = overlay('📖 床邊故事', ''), pb = o.querySelector('.pb');
    [['📖 聽故事', () => storyTime(sc, e, key, () => react(SLEEP_LINES.storyEnd, 10))], ['❓ 十萬個為什麼', () => whyTime(sc, e, key, () => react(SLEEP_LINES.whyEnd, 8))], ['😆 說笑話', () => jokeTime(sc, e, key, () => react(SLEEP_LINES.jokeEnd, 6))]]
      .forEach(([l, f]) => { const b = btn(l, 0, 0, () => { o.remove(); f(); }); b.style.cssText += ';position:static;display:block;width:100%;margin:0 0 14px;font-size:30px'; pb.appendChild(b); });
  };
  // 睡前 6 步驟:刷牙、上廁所、睡衣兩隻各做一次(格子裡兩隻小鰻,做完的是彩色);室溫、關燈、蓋被整間房一起
  const both = o => !!(o.a && o.b);
  const habits = () => [both(st.brush), both(st.toilet), both(st.pj), roomOk(), !st.light, st.blanket];
  const HB = [['🪥', '刷牙', 'brush'], ['🚽', '上廁所', 'toilet'], ['👘', '睡衣', 'pj'], [need === 'cool' ? '🥵' : need === 'warm' ? '🥶' : need === 'dry' ? '💦' : '😊', '室溫'], ['🌙', '關燈'], ['🛏️', '蓋被']];
  // 兩隻小鰻頭像掛在格子上緣右邊(不佔字的寬度,開注音也放得下);做完的是彩色
  const mini = (k, ok, j) => `<span style="position:absolute;top:-20px;right:${6 + j * 34}px;width:30px;height:30px;border-radius:50%;overflow:hidden;background:#fff;border:2px solid ${ok ? '#ffb028' : '#c9b48a'};${ok ? '' : 'filter:grayscale(1);opacity:.55'}"><span style="position:absolute;left:-7px;top:-5px">${eelSVG(k, S.eels[k].outfit, 40)}</span></span>`;
  // 睡前清單預設收起,膠囊鈕顯示完成數;完成數增加時跳一下、冒星星
  let open = false, done = null;
  const listShow = v => { open = v; const s = $('hb').style; s.opacity = v ? 1 : 0; s.visibility = v ? 'visible' : 'hidden'; s.transform = v ? 'none' : 'translateY(40px)'; capDraw(); };
  const capDraw = () => { $('hbt').innerHTML = (open ? '▼ ' + zh('收起清單') : '▲ ' + zh('睡前清單')) + ' ' + done + '/6'; };
  const count = n => {
    const up = done !== null && n > done; done = n; capDraw(); if (!up) return;
    $('hbt').animate([{ transform: 'none' }, { transform: 'translateY(-12px) scale(1.2)', filter: 'drop-shadow(0 0 10px #ffd23a)' }, { transform: 'none' }], { duration: 600, iterations: 2 });
    const s = document.createElement('div'); s.textContent = '⭐'; s.style.cssText = 'position:absolute;left:497px;top:600px;font-size:34px;z-index:8;pointer-events:none'; sc.appendChild(s);
    s.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-90px) scale(1.8) rotate(180deg)', opacity: 0 }], 900).onfinish = () => s.remove();
  };
  const chipsDraw = () => { const h = habits(); count(h.filter(Boolean).length); $('hb').innerHTML = HB.map(([ic, n, x], i) => `<div data-h="${i}" style="position:absolute;left:${22 + i * 165}px;top:0;width:155px;height:52px;box-sizing:border-box;border-radius:16px;background:${h[i] ? 'rgba(255,226,122,.96)' : 'rgba(255,255,255,.92)'};border:2px solid ${h[i] ? '#ffb028' : 'rgba(201,180,138,.7)'};font-size:${ZY_ON ? 17 : 20}px;line-height:46px;text-align:center;cursor:pointer;white-space:nowrap">${ZY_ON ? '' : ic}${h[i] ? '⭐' : '☆'} ${zh(n)}${x ? mini('b', st[x].b, 0) + mini('a', st[x].a, 1) : ''}</div>`).join(''); $('hb').querySelectorAll('[data-h]').forEach(c => { c.onclick = () => { SND.pop(); HA[c.dataset.h](); }; }); };
  const DONE = { brush: '兩隻都刷過牙了!', toilet: '兩隻都上過廁所了!', pj: '兩隻都換好睡衣了!' }, ASK = { brush: '幫誰刷牙?', toilet: '誰要上廁所?', pj: '幫誰換睡衣?' };
  const pickEel = (x, fn) => {   // 兩隻都還沒做:點小鰻選一隻;只剩一隻就直接做那隻
    const left = ['a', 'b'].filter(k => !st[x][k]);
    if (!left.length) return toast(DONE[x], 1200);
    if (left.length === 1) return fn(left[0]);
    const o = overlay(ASK[x], ''), pb = o.querySelector('.pb'); pb.style.cssText += ';display:flex;justify-content:center;gap:40px';
    left.forEach(k => { const b = document.createElement('button'); b.className = 'btn'; b.style.cssText = 'position:static;width:180px;height:230px;padding:0;border-radius:30px;overflow:hidden'; b.innerHTML = `<div style="width:120px;height:200px;margin:14px auto 0;overflow:hidden;pointer-events:none">${eelSVG(k, S.eels[k].outfit, 120)}</div>`; b.onclick = () => { SND.pop(); o.remove(); fn(k); }; pb.appendChild(b); });
  };
  const brushGame = k => {
    const o = document.createElement('div'); o.className = 'overlay'; o.style.cssText = 'z-index:30;background:rgba(210,240,255,.97)';
    o.innerHTML = `<div class="title" style="top:30px;font-size:46px">🪥 ${zh('刷牙時間')}</div><div class="say" style="left:162px;top:130px;width:700px;box-sizing:border-box;font-size:30px;text-align:center">${zh('用手指在牙齒上左右刷一刷')}</div><div id="mt" style="position:absolute;left:312px;top:220px;width:400px;height:290px;touch-action:none;user-select:none"><div style="width:230px;height:290px;margin:0 auto;overflow:hidden;pointer-events:none;-webkit-mask-image:linear-gradient(#000 80%,transparent);mask-image:linear-gradient(#000 80%,transparent)">${eelSVG(k, S.eels[k].outfit, 230)}</div></div><div style="position:absolute;left:312px;top:530px;width:400px;height:20px;border-radius:10px;background:#fff"><div id="bp" style="height:100%;width:0;border-radius:10px;background:#5fc36b"></div></div>`;
    sc.appendChild(o); let d = 0, px = null; const mt = o.querySelector('#mt');
    mt.onpointermove = ev => { if (px != null) d += Math.abs(ev.clientX - px); px = ev.clientX; o.querySelector('#bp').style.width = Math.min(100, d / 8) + '%'; if (d >= 800) { mt.onpointermove = null; st.brush[k] = 1; SND.ok(); o.remove(); toast('🪥 ' + S.eels[k].name + '刷得乾乾淨淨!', 1600); say(BED_GUIDE[3], 'guide'); draw(); } };
    put(o, btn('不刷了', 420, 620, () => o.remove(), ''));
  };
  const toilet = k => { st.toilet[k] = 1; SND.ok(); toast('🚽 ' + S.eels[k].name + '上好廁所了,記得洗手!', 1800); say(BED_GUIDE[4], 'guide'); draw(); };
  const pjOn = k => { wearPj(k); st.pj[k] = true; $('e' + k).innerHTML = eelSVG(k, S.eels[k].outfit, 170); save(); SND.ok(); toast('👘 ' + S.eels[k].name + '換上專屬睡衣!', 1800); say(BED_GUIDE[5], 'guide'); draw(); };
  const HA = [() => pickEel('brush', brushGame), () => pickEel('toilet', toilet), () => pickEel('pj', pjOn),
    () => { const t = SLP_TXT.hint[need]; toast(t, 2200); say(t, 'guide'); glow(FIT[need].map(k => sc.querySelector(k === 'fan' ? '.bfan' : '.bac'))); },
    lightT, blanketT];
  let sleeping = false;
  const closetT = () => {   // 衣櫃:打開櫃門再跳換裝;關掉後只換鰻的圖,睡前進度不重來
    if (sleeping) return; show('.bwd', 'open');
    setTimeout(() => sc.isConnected && outfitMenu(() => { show('.bwd', 'closed'); ['a', 'b'].forEach(k => { st.pj[k] = hasPj(k); $('e' + k).innerHTML = eelSVG(k, S.eels[k].outfit, 170); }); draw(); }), 450);
  };
  const pjOk = () => st.pj.a && st.pj.b;
  const goodNight = () => {   // 晚安基礎:精神 +40、體力 +30、心情 +6;每顆星(含室溫選對)各 +8。哄睡後兩隻鰻一起睡到早上
    if (sleeping) return; if (!pjOk()) return needPj(); sleeping = true;
    const stars = habits().filter(Boolean).length, t = rand(SLEEP_LINES.goodnight); $('sm').innerHTML = zh(t); say(t, key); SND.soft();
    ['a', 'b'].forEach(k => { const x = S.eels[k]; add(x, 'sleep', 40 + stars * 8); add(x, 'energy', 30 + stars * 8); add(x, 'mood', 6); });
    e.love += st.n > 2 ? 1 : 0; careXP('sleep'); if (st.light) { st.light = false; draw(); } doze();
    startSleep(gNow(), false, stars); setTimeout(() => { say(BED_GUIDE[7], 'guide'); setTimeout(() => dreamRecap(() => { toast('晚安,明天早上見!', 2000); home(); }), 2200); }, 1600);
  };
  const nap = () => {   // 白天午睡:兩隻穿好睡衣、蓋好棉被,暗下來約 10 秒,兩隻都精神 +30、體力 +20
    if (sleeping) return; if (!pjOk()) return needPj(); if (!st.blanket) { toast(SLP_TXT.nap, 1800); say(SLP_TXT.nap, 'guide'); return; }
    sleeping = true; $('dark').style.opacity = .6; doze(); say(rand(SLEEP_LINES.sleepy), key);
    setTimeout(() => { ['a', 'b'].forEach(k => { add(S.eels[k], 'sleep', 30); add(S.eels[k], 'energy', 20); }); save(); toast('午睡好舒服,精神變好了!', 2200); say(BED_GUIDE[10], 'guide'); setTimeout(() => home(), 2400); }, 10000);
  };
  [['hfan', fanT], ['hac', acT], ['hlamp', lightT], ['hbed', blanketT], ['hfold', blanketT], ['hwd', closetT]].forEach(([id, f]) => { $(id).onclick = () => { SND.pop(); f(); }; });
  $('hbt').onclick = () => { SND.pop(); listShow(!open); };
  sc.addEventListener('pointerdown', ev => { if (open && !ev.target.closest('#hb,#hbt,.bhit,#clk,.btn,.overlay')) listShow(false); });   // 點空白處收起
  $('clk').onclick = () => { SND.pop(); S.sleep.bed = S.sleep.bed >= 22 ? 19 : S.sleep.bed + 1; save(); $('clk').lastElementChild.textContent = S.sleep.bed + ':00'; toast('⏰ 就寢時間改成 ' + S.sleep.bed + ':00', 1600); };   // 鬧鐘:就寢時間 19~22 點輪流(睡前進度不重來)
  // 最下排:床邊故事、晚安(白天是午睡)、佈置
  [['📖 床邊故事', bedtime, ''], [night ? '🌛 說晚安' : '😪 午睡', () => night ? goodNight() : nap(), 'go'], ['🎨 佈置', () => decorMode('bed'), '']].forEach(([l, f, c], i) => { put(sc, btn(l, 77 + i * 300, 670, f, c, 270)).style.zIndex = 7; });
  draw(); glow([...sc.querySelectorAll('.bac,.bfan'), $('clk'), sc.querySelector('.sl[src$="lamp_off.png"]'), sc.querySelector('.sl[src$="/bed.png"]'), sc.querySelector('.bwd')]);
  backBtn(sc, () => myHome()).style.zIndex = 8;
  say(rand(SLEEP_LINES.sleepy), key);
  return sc;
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
