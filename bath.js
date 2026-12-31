'use strict';
/* ===== 浴室:兩隻鰻一起站在房間中央,點房間裡的東西互動(圖在 img/home/bathroom;背景 1157×864 鋪滿舞台,縮 0.889 倍)
   浴缸=洗澡(上下滑搓泡泡、點一下或左右滑轉身、蓮蓬頭沖水、拖毛巾包起來)、洗手台=刷牙(上完廁所時是洗手)、馬桶=上廁所(撕衛生紙、沖水漩渦)。
   刷牙、上廁所記在「今晚」(S.sleep.habit),臥室睡前清單跟著亮星。 ===== */
const BATH_DIR = 'home/bathroom/';
const BATH_ON = ['toilet_open', 'swirl', 'swirl_shine', 'foam_head', 'foam_pile', 'brush_a', 'brush_a_paste', 'brush_b', 'brush_b_paste', 'cup_a', 'cup_b',
  ...['a', 'b'].flatMap(k => ['hang', 'open', 'wrap'].map(s => `towel_${k}_${s}`)), ...[1, 2, 3, 4, 5, 6, 7, 8].map(n => 'bubble_' + n)].map(f => f + '.png');   // 點了才出現的圖,開機預載(town2.js)
// 衛生小知識(查證來源見專案根目錄「浴室知識句查證清單.md」)
const BATH_GUIDE = {
  brush: ['刷牙時,刷毛斜斜對著牙齒和牙齦交界的地方,兩顆兩顆來回刷大約十下。', '早上起床和睡覺前都要刷牙,每次大約刷兩分鐘。',
    '牙刷的毛開花、往外翻,就該換新的了;一般大約三個月換一次。', '含氟牙膏可以保護牙齒,大約擠一顆豌豆那麼大就夠了。'],
  hand: ['洗手有五個步驟:濕、搓、沖、捧、擦。', '抹上肥皂,手心、手背、指縫都要搓,至少搓二十秒。', '大拇指、指甲縫和手腕最容易漏洗,要特別搓一搓。'],
  toilet: ['廁所的衛生紙遇到水很快就會散開,可以直接丟進馬桶沖掉。', '面紙遇到水不容易散開,不可以丟進馬桶,不然會塞住。'],
  bath: ['毛巾用完要攤開晾乾,濕濕的毛巾容易長細菌和黴菌。', '每個人用自己的毛巾,不要跟別人共用,才不會互相傳染。']
};
const BATH_TXT = {
  hello: '點浴缸洗澡、點洗手台刷牙、點馬桶上廁所。', busy: '先把這件事做完喔!',
  tub: '手指在鰻身上「上下」來回滑,搓出泡泡;點一下或「左右」滑,鰻會轉身。', side: '這一面洗好了!點一下,轉過去洗另一面。',
  rinse: '兩隻都洗好了!點蓮蓬頭,把泡泡沖乾淨。', towel: '把毛巾從毛巾架拖到鰻身上:橘條紋是{a}的,斑點是{b}的。', wrong: '這條是{n}的毛巾喔!',
  tp: '撕一段衛生紙。', flush: '點一下馬桶,沖水!', hand: '記得洗手!點洗手台。'
};
const BATH_LINES = { tubIn: ['泡泡澡好舒服!', '咕嚕咕嚕,好多泡泡!'], rinse: ['嘩啦嘩啦,泡泡沖掉了!'], wrap: ['毛巾軟綿綿,好舒服!', '擦乾乾,暖呼呼!'], done: ['洗得香噴噴的,好舒服!'] };
const bathBg = () => BATH_DIR + 'room_' + (inNight() ? 'night' : 'day') + '.jpg';
// 今晚的刷牙、上廁所紀錄(早上 6 點換下一晚);舊存檔沒有就補上
function habitOf() { const Z = slp(), k = nightKey(gNow()); if (!Z.habit || Z.habit.night !== k) Z.habit = { night: k, brush: {}, toilet: {} }; return Z.habit; }
// 選一隻鰻(只有一隻就直接做);臥室換睡衣和浴室共用
function eelPick(title, ks, fn) {
  if (ks.length === 1) return fn(ks[0]);
  const o = overlay(title, ''), pb = o.querySelector('.pb'); pb.style.cssText += ';display:flex;justify-content:center;gap:40px';
  ks.forEach(k => { const b = document.createElement('button'); b.className = 'btn'; b.dataset.k = k; b.style.cssText = 'position:static;width:180px;height:230px;padding:0;border-radius:30px;overflow:hidden'; b.innerHTML = `<div style="width:120px;height:200px;margin:14px auto 0;overflow:hidden;pointer-events:none">${eelSVG(k, S.eels[k].outfit, 120)}</div>`; b.onclick = () => { SND.pop(); o.remove(); fn(k); }; pb.appendChild(b); });
}
// [left, top, 寬](舞台座標,照背景圖量)
const BATH_POS = {
  towel: { a: [802, 357, 76], b: [880, 361, 76] }, toilet: [664, 434, 126], tp: [827, 502, 60],
  stand: { b: [396, 392], a: [512, 392] }, tub: { b: [324, 288], a: [446, 288] }, sink: { b: [96, 392], a: [96, 392] }, loo: [548, 392]
};
FURN.bath = [['toilet_closed', ...BATH_POS.toilet], ['towel_a_fold', ...BATH_POS.towel.a], ['towel_b_fold', ...BATH_POS.towel.b], ['tp', ...BATH_POS.tp]].map(([f, ...p]) => ['bathroom/' + f, ...p]);   // 佈置模式(rooms.js roomScreen)也畫出馬桶、毛巾、衛生紙
const BATH_W = 150, BATH_CLIP = 100, BATH_NEED = 600;   // 鰻的寬度(高 270)、在浴缸裡切掉的下半截、每一面要搓的距離

function bathRoom(from) {
  sfxLoad('flush'); const sc = screen('bg-home', bathHTML(), bathBg()), H = habitOf(), $ = id => sc.querySelector('#' + id);
  placeDecor(sc, 'bath', false);
  const st = { mode: 'room', side: { a: -1, b: 1 }, rub: null, wrapped: {}, pend: null };   // mode:room、tub、rinse、towel、toilet、hand;side:1 頭朝右,-1 朝左
  const E = k => $('e' + k), F = k => E(k).querySelector('.flip'), name = k => S.eels[k].name, eelKey = k => k === 'a' ? 'eelA' : 'eelB';
  const smShow = t => { $('sm').innerHTML = zh(t).replace(/[；：]/g, m => m + '<br>'); };      // 分號、冒號後換行,注音開著才不會在詞中間斷行
  const tell = (t, who = 'guide') => { if (!sc.isConnected) return; smShow(t); say(t, who); };      // 已經離開浴室就不念
  const eelLine = (k, arr) => { if (!sc.isConnected) return; const t = rand(arr); toast(name(k) + ':' + t, 1600); say(t, eelKey(k)); };
  const glow = els => els.forEach(el => el && el.animate([{ filter: 'none' }, { filter: 'drop-shadow(0 0 14px #ffe066) brightness(1.15)' }, { filter: 'none' }], { duration: 900, iterations: 2 }));
  const ring = ids => ids.forEach(id => { const h = $(id); h.classList.remove('bglow'); void h.offsetWidth; h.classList.add('bglow'); });   // 背景裡的東西(浴缸、洗手台)用發亮的框提示
  const draw = k => { const bare = st.mode === 'tub' || st.mode === 'rinse' || st.mode === 'towel', f = F(k); f.innerHTML = eelSVG(k, bare ? null : S.eels[k].outfit, BATH_W) + `<img class="fh" src="img/${BATH_DIR}foam_head.png" alt="" draggable="false">`; f.style.transform = `scaleX(${st.side[k]})`; };
  const place = (k, [l, t], ms = 0) => { const w = E(k); w.style.transition = ms ? `left ${ms}ms ease, top ${ms}ms ease` : 'none'; w.style.left = l + 'px'; w.style.top = t + 'px'; };
  const hop = (k, h = 40, ms = 600) => E(k).animate([{ translate: '0 0' }, { translate: `0 -${h}px`, offset: .45 }, { translate: '0 0' }], { duration: ms, easing: 'ease-out' });
  const touchable = on => ['a', 'b'].forEach(k => { E(k).style.pointerEvents = on ? 'auto' : 'none'; });
  const busy = () => { SND.soft(); toast(BATH_TXT.busy, 1200); };
  const toStage = ev => { const r = sc.getBoundingClientRect(), s = window.SC || 1; return [(ev.clientX - r.left) / s, (ev.clientY - r.top) / s]; };
  const bubble = (x, y, big) => {      // 一顆泡泡往上飄、淡掉
    const b = document.createElement('img'), w = (big ? 34 : 18) + Math.random() * 22; b.src = `img/${BATH_DIR}bubble_${1 + Math.floor(Math.random() * 8)}.png`; b.alt = '';
    b.style.cssText = `position:absolute;left:${x - w / 2}px;top:${y - w / 2}px;width:${w}px;pointer-events:none;z-index:8`; sc.appendChild(b);
    b.animate([{ translate: '0 0', opacity: .95 }, { translate: `${(Math.random() - .5) * 60}px -${80 + Math.random() * 70}px`, opacity: 0 }], { duration: 1300 + Math.random() * 500, easing: 'ease-out' }).onfinish = () => b.remove();
  };
  const reset = () => { st.mode = 'room'; st.pend = null; touchable(false); ['a', 'b'].forEach(k => { st.side[k] = k === 'a' ? -1 : 1; draw(k); place(k, BATH_POS.stand[k], 700); E(k).style.clipPath = 'none'; }); tell(BATH_TXT.hello); };

  /* ---------- 洗澡 ---------- */
  const tubIn = () => {
    st.mode = 'tub'; st.rub = { a: { 1: 0, '-1': 0 }, b: { 1: 0, '-1': 0 } }; st.side = { a: -1, b: 1 };
    ['a', 'b'].forEach(k => { draw(k); place(k, BATH_POS.tub[k], 600); hop(k, 70, 600); setTimeout(() => { E(k).style.clipPath = `inset(0 0 ${BATH_CLIP}px 0)`; }, 300); });
    $('fp').style.opacity = 1; touchable(true); SND.eel();
    smShow(BATH_TXT.tub); setTimeout(() => { eelLine('b', BATH_LINES.tubIn); setTimeout(() => sc.isConnected && st.mode === 'tub' && !st.rub.a[1] && !st.rub.a[-1] && !st.rub.b[1] && !st.rub.b[-1] && tell(BATH_TXT.tub), 1600); }, 700);
  };
  const flip = k => { st.side[k] *= -1; F(k).style.transform = `scaleX(${st.side[k]})`; hop(k, 18, 300); SND.pop(); };
  const sideDone = (k, s) => st.rub[k][s] >= BATH_NEED;
  const scrubbed = k => sideDone(k, 1) && sideDone(k, -1);
  const rubAdd = (k, d, x, y) => {
    const s = String(st.side[k]), was = sideDone(k, s), r = st.rub[k]; r[s] += d;
    if (Math.floor(r[s] / 70) > Math.floor((r[s] - d) / 70)) bubble(x, y);
    E(k).querySelector('.fh').style.opacity = Math.max(.2, (Math.min(r[1], BATH_NEED) + Math.min(r[-1], BATH_NEED)) / (2 * BATH_NEED));
    if (was || !sideDone(k, s)) return;
    SND.ok(); for (let i = 0; i < 4; i++) bubble(x + (Math.random() - .5) * 80, y, true);
    if (scrubbed('a') && scrubbed('b')) { st.mode = 'rinse'; touchable(false); tell(BATH_TXT.rinse); ring(['hsh']); }
    else if (!scrubbed(k)) { tell(BATH_TXT.side); glow([E(k)]); }
  };
  // 手勢:上下滑=搓(累計上下移動的距離);整段幾乎沒動(點一下)或左右滑超過 60 = 轉身
  ['a', 'b'].forEach(k => {
    const w = E(k); let g = null;
    w.onpointerdown = ev => { if (st.mode !== 'tub') return; ev.preventDefault(); try { w.setPointerCapture(ev.pointerId); } catch (e) { } const [x, y] = toStage(ev); g = { id: ev.pointerId, x0: x, y0: y, x, y, mv: 0 }; };
    w.onpointermove = ev => {
      if (!g || ev.pointerId !== g.id || st.mode !== 'tub') return;
      const [x, y] = toStage(ev), dx = x - g.x, dy = y - g.y; g.mv += Math.hypot(dx, dy); g.x = x; g.y = y;
      if (Math.abs(dy) > Math.abs(dx)) rubAdd(k, Math.abs(dy), x, y);
    };
    w.onpointerup = w.onpointercancel = ev => {
      if (!g || ev.pointerId !== g.id) return; const tx = g.x - g.x0, ty = g.y - g.y0, mv = g.mv; g = null;
      if (st.mode === 'tub' && ev.type === 'pointerup' && (mv < 12 || (Math.abs(tx) > 60 && Math.abs(tx) > Math.abs(ty)))) flip(k);
    };
  });
  const rinse = () => {
    st.mode = 'towel'; $('hsh').classList.remove('bglow'); SND.eel();
    for (let i = 0; i < 36; i++) {      // 蓮蓬頭噴出水滴,灑到兩隻頭上
      const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:418px;top:392px;width:7px;height:12px;border-radius:50%;background:rgba(120,190,255,.85);pointer-events:none;z-index:8'; sc.appendChild(d);
      d.animate([{ translate: '0 0', opacity: 1 }, { translate: `${-90 + Math.random() * 200}px ${-70 + Math.random() * 120}px`, opacity: 0 }], { duration: 700, delay: i * 40, easing: 'ease-in' }).onfinish = () => d.remove();
    }
    ['a', 'b'].forEach(k => { E(k).querySelector('.fh').style.opacity = 0; });
    setTimeout(() => { $('fp').style.opacity = 0; toast(name('a') + ':' + rand(BATH_LINES.rinse), 1400); }, 900);
    setTimeout(() => {      // 跳出浴缸,站到腳踏墊上
      ['a', 'b'].forEach(k => { place(k, BATH_POS.stand[k], 600); hop(k, 70, 600); setTimeout(() => { E(k).style.clipPath = 'none'; }, 300); });
      setTimeout(() => { touchable(true); tell(BATH_TXT.towel.replace('{a}', name('a')).replace('{b}', name('b'))); glow([$('twa'), $('twb')]); }, 700);
    }, 1700);
  };
  ['a', 'b'].forEach(k => {      // 毛巾:從架上拖到自己的鰻身上
    const tw = $('tw' + k);
    tw.onpointerdown = ev => {
      if (st.mode !== 'towel' || st.wrapped[k]) return;
      tw.style.opacity = 0; const s = window.SC || 1;
      dragGhost(ev, `<img src="img/${BATH_DIR}towel_${k}_hang.png" alt="" style="width:${70 * s}px;display:block">`, el => {
        const e = el && el.closest && el.closest('.bel'), j = e && e.id.slice(1);
        if (j === k) return wrap(k);
        tw.style.opacity = 1; if (j) { SND.soft(); tell(BATH_TXT.wrong.replace('{n}', name(k))); glow([E(k)]); }
      });
    };
  });
  const wrap = k => {
    st.wrapped[k] = 1; SND.pop(); const w = E(k), [l, t] = BATH_POS.stand[k];
    const op = document.createElement('img'); op.src = `img/${BATH_DIR}towel_${k}_open.png`; op.alt = ''; op.style.cssText = `position:absolute;left:${l - 20}px;top:${t + 70}px;width:190px;z-index:6;pointer-events:none`; sc.appendChild(op);
    op.animate([{ opacity: 0, scale: '1.15' }, { opacity: 1, scale: '1', offset: .4 }, { opacity: 0, scale: '.6' }], { duration: 650 }).onfinish = () => op.remove();
    setTimeout(() => { const wr = w.querySelector('.wrap'); wr.src = `img/${BATH_DIR}towel_${k}_wrap.png`; wr.style.display = 'block'; eelMood(w, 'happy'); eelLine(k, BATH_LINES.wrap); if (st.wrapped.a && st.wrapped.b) setTimeout(bathDone, 1200); }, 300);
  };
  const bathDone = () => {
    ['a', 'b'].forEach(k => { add(S.eels[k], 'clean', 60); add(S.eels[k], 'mood', 5); }); careXP('bath'); save(); SND.ok();
    toast('🛁 ' + rand(BATH_LINES.done), 1800); tell(rand(BATH_GUIDE.bath));
    setTimeout(() => { if (!sc.isConnected) return; st.wrapped = {}; ['a', 'b'].forEach(k => { E(k).querySelector('.wrap').style.display = 'none'; $('tw' + k).style.opacity = 1; }); reset(); }, 3200);
  };

  /* ---------- 刷牙(放大畫面) ---------- */
  const brush = k => {
    const o = document.createElement('div'); o.className = 'overlay'; o.style.cssText = 'z-index:30;background:rgba(210,240,255,.97)';
    const im = f => `<img src="img/${BATH_DIR}${f}.png" alt="" draggable="false" style="position:absolute;left:0;top:0;width:100%;transition:opacity .2s">`;
    o.innerHTML = `<div class="title" style="top:24px;font-size:44px">🪥 ${zh('刷牙時間')}</div>
      <div class="say" id="bi" style="left:132px;top:108px;width:760px;box-sizing:border-box;font-size:28px;text-align:center"></div>
      <div id="bm" style="position:absolute;left:330px;top:190px;width:260px;height:380px;overflow:hidden;pointer-events:none;-webkit-mask-image:linear-gradient(#000 82%,transparent);mask-image:linear-gradient(#000 82%,transparent)">${eelSVG(k, S.eels[k].outfit, 260)}</div>
      <img id="cu" src="img/${BATH_DIR}cup_${k}.png" alt="" draggable="false" style="position:absolute;left:120px;top:440px;width:140px;cursor:pointer">
      <div id="br" style="position:absolute;left:630px;top:470px;width:300px;height:86px;touch-action:none;cursor:pointer">${im('brush_' + k)}${im('brush_' + k + '_paste').replace('transition', 'opacity:0;transition')}</div>
      <div style="position:absolute;left:312px;top:600px;width:400px;height:20px;border-radius:10px;background:#fff"><div id="bp" style="height:100%;width:0;border-radius:10px;background:#5fc36b"></div></div>`;
    sc.appendChild(o); put(o, btn('不刷了', 430, 660, () => o.remove(), ''));
    const q = id => o.querySelector('#' + id), br = q('br'), M = [505, 321];      // 嘴巴在舞台上的位置(happy 圖張開的嘴)
    const step = t => { q('bi').innerHTML = zh(t); say(t, 'guide'); };
    eelMood(q('bm'), 'happy'); step('點一下牙刷,擠上牙膏。'); glow([br]);
    let s = 0, d = 0, g = null;
    br.onpointerdown = ev => {
      ev.preventDefault();
      if (s === 0) { s = 1; SND.pop(); br.lastElementChild.style.opacity = 1; br.firstElementChild.style.opacity = 0; step('拿著牙刷,在嘴巴上左右刷一刷。'); return; }
      if (s !== 1) return; try { br.setPointerCapture(ev.pointerId); } catch (e) { } g = { id: ev.pointerId, x: toStage(ev)[0] };
    };
    br.onpointermove = ev => {
      if (s !== 1 || !g || ev.pointerId !== g.id) return;
      const [x, y] = toStage(ev); br.style.left = x - 24 + 'px'; br.style.top = y - 34 + 'px';      // 刷頭(圖的左端)跟著手指
      if (Math.hypot(x - M[0], y - M[1]) < 90) { const n = Math.abs(x - g.x); d += n; if (Math.floor(d / 60) > Math.floor((d - n) / 60)) bubble(M[0] + (Math.random() - .5) * 60, M[1]); }
      g.x = x; q('bp').style.width = Math.min(100, d / 7) + '%';
      if (d >= 700) { s = 2; g = null; SND.ok(); br.style.transition = 'left .4s,top .4s'; br.style.left = '630px'; br.style.top = '470px'; step('點漱口杯,漱漱口。'); glow([q('cu')]); }
    };
    br.onpointerup = br.onpointercancel = () => { g = null; };
    q('cu').onclick = () => {
      if (s !== 2) return; s = 3; SND.eel();
      q('cu').animate([{ translate: '0 0', rotate: '0deg' }, { translate: '250px -150px', rotate: '-35deg', offset: .5 }, { translate: '0 0', rotate: '0deg' }], { duration: 1400, easing: 'ease-in-out' });
      setTimeout(() => { for (let i = 0; i < 6; i++) bubble(M[0] + (Math.random() - .5) * 70, M[1] + 10, true); step('咕嚕咕嚕,呸!'); }, 700);
      setTimeout(() => {
        H.brush[k] = 1; add(S.eels[k], 'clean', 10); careXP('brush'); save(); SND.ok(); o.remove();
        toast('🪥 ' + name(k) + '刷得乾乾淨淨!', 1600); tell(rand(BATH_GUIDE.brush)); eelMood(E(k), 'happy', 2200);
      }, 1700);
    };
  };

  /* ---------- 上廁所 → 洗手 ---------- */
  const show = (id, on) => { const el = $(id); if (el) el.style.opacity = on ? 1 : 0; };
  const toilet = k => {
    st.mode = 'toilet'; st.pend = k; show('to', 1); show('tc', 0); SND.pop(); place(k, BATH_POS.loo, 600);
    const dots = $('dots'); dots.style.display = 'block'; dots.style.left = BATH_POS.loo[0] + 40 + 'px';
    setTimeout(() => { if (st.mode === 'toilet') { tell(BATH_TXT.tp); glow([$('tp')]); st.step = 'tp'; } }, 1200);
  };
  const tearTp = () => {
    st.step = 'flush'; SND.pop(); const p = $('tpp'); p.style.display = 'block';
    p.animate([{ height: '0px', opacity: 1 }, { height: '46px', opacity: 1, offset: .6 }, { height: '46px', opacity: 0 }], { duration: 1100 }).onfinish = () => { p.style.display = 'none'; };
    setTimeout(() => { tell(BATH_TXT.flush); glow([$('to')]); }, 700);
  };
  const flush = () => {
    st.step = ''; SND.flush(); const sw = $('sw'), sp = sw.firstElementChild, a = sp.firstElementChild, b = sp.lastElementChild;
    sw.style.display = 'block'; a.style.opacity = 1; b.style.opacity = 0;
    sp.animate([{ rotate: '0deg' }, { rotate: '-720deg' }], { duration: 1600, easing: 'ease-in' });      // 外層壓扁成橢圓(在馬桶裡),內層轉
    setTimeout(() => {
      a.style.opacity = 0; b.style.opacity = 1; SND.ok(); say(rand(BATH_GUIDE.toilet), 'guide');
      setTimeout(() => { sw.style.display = 'none'; show('to', 0); show('tc', 1); $('dots').style.display = 'none'; st.mode = 'hand'; tell(BATH_TXT.hand); ring(['hsink']); }, 900);
    }, 1600);
  };
  const washHands = () => {
    const k = st.pend; st.mode = 'wash'; $('hsink').classList.remove('bglow'); place(k, BATH_POS.sink[k], 700);
    setTimeout(() => {
      const wt = $('wt'); wt.style.display = 'block'; SND.eel();
      for (let i = 0; i < 10; i++) setTimeout(() => bubble(150 + Math.random() * 110, 380 + Math.random() * 60), i * 130);
      setTimeout(() => {
        wt.style.display = 'none'; H.toilet[k] = 1; add(S.eels[k], 'mood', 3); careXP('toilet'); save(); SND.ok();
        toast('🚽 ' + name(k) + '上好廁所,也洗好手了!', 1800); eelMood(E(k), 'happy', 2200); reset(); tell(rand(BATH_GUIDE.hand));
      }, 1600);
    }, 750);
  };

  /* ---------- 點房間裡的東西 ---------- */
  const on = (id, f) => { $(id).onclick = () => f(); };
  on('htub', () => st.mode === 'room' ? (SND.pop(), tubIn()) : st.mode === 'rinse' ? rinse() : st.mode === 'tub' ? null : busy());
  on('hsh', () => st.mode === 'rinse' ? rinse() : st.mode === 'room' ? (SND.pop(), tubIn()) : st.mode === 'tub' ? null : busy());
  on('hsink', () => st.mode === 'room' ? eelPick('幫誰刷牙?', ['a', 'b'], brush) : st.mode === 'hand' ? washHands() : busy());
  on('htl', () => st.mode === 'room' ? eelPick('誰要上廁所?', ['a', 'b'], toilet) : st.mode === 'toilet' && st.step === 'flush' ? flush() : busy());
  on('htp', () => st.mode === 'toilet' && st.step === 'tp' ? tearTp() : st.mode === 'room' ? (SND.pop(), tell(rand(BATH_GUIDE.toilet))) : busy());
  ['a', 'b'].forEach(k => { draw(k); place(k, BATH_POS.stand[k]); });
  backBtn(sc, () => from === 'bed' ? sleepRoom() : myHome()).style.zIndex = 9;
  const dc = put(sc, btn('🎨 佈置', 24, 680, () => decorMode('bath'), '', 200)); dc.style.zIndex = 9;
  tell(BATH_TXT.hello); setTimeout(() => sc.isConnected && ring(['htub', 'hsink', 'htl']), 300);
  return sc;
}
function bathHTML() {
  const P = BATH_POS, img = (f, [l, t, w], id, more = '') => `<img class="bl" id="${id}" src="img/${BATH_DIR}${f}.png" alt="" draggable="false" decoding="sync" style="left:${l}px;top:${t}px;width:${w}px;${more}">`;
  const hit = (id, l, t, w, h) => `<div class="bl bhit" id="${id}" style="left:${l}px;top:${t}px;width:${w}px;height:${h}px"></div>`;
  return `<style>.bl{position:absolute} .bhit{z-index:4;cursor:pointer;border-radius:26px}
    .bhit.bglow{animation:bglow 1s ease-in-out 3} @keyframes bglow{0%,100%{box-shadow:none}50%{box-shadow:0 0 0 4px rgba(255,224,102,.95),0 0 26px 8px rgba(255,224,102,.75)}}
    .bel{pointer-events:none;z-index:5} .bel .flip{position:absolute;inset:0;transition:transform .25s} .bel .fh{position:absolute;left:22px;top:-14px;width:104px;opacity:0;transition:opacity .4s;pointer-events:none}
    .bel .wrap{position:absolute;left:24px;top:98px;width:104px;display:none;pointer-events:none}</style>
    ${img('towel_a_fold', P.towel.a, 'twa', 'z-index:6;cursor:grab;touch-action:none')}${img('towel_b_fold', P.towel.b, 'twb', 'z-index:6;cursor:grab;touch-action:none')}
    ${img('toilet_closed', P.toilet, 'tc', 'transition:opacity .2s;pointer-events:none')}${img('toilet_open', P.toilet, 'to', 'opacity:0;transition:opacity .2s;pointer-events:none')}
    <div class="bl" id="sw" style="left:673px;top:478px;width:78px;height:78px;display:none;transform:scaleY(.45);z-index:3;pointer-events:none"><div style="position:absolute;inset:0"><img src="img/${BATH_DIR}swirl.png" alt="" style="position:absolute;inset:0;width:100%;height:100%"><img src="img/${BATH_DIR}swirl_shine.png" alt="" style="position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .3s"></div></div>
    ${img('tp', P.tp, 'tp', 'pointer-events:none')}<div class="bl" id="tpp" style="left:833px;top:540px;width:22px;height:0;background:#fffdf4;border:1px solid #e4dccb;display:none;z-index:3;pointer-events:none"></div>
    <div class="bl" id="wt" style="left:117px;top:400px;width:9px;height:42px;border-radius:5px;background:linear-gradient(rgba(150,205,255,.95),rgba(150,205,255,.3));display:none;z-index:6;pointer-events:none"></div>
    ${['b', 'a'].map(k => `<div class="eelw wiggle bel" id="e${k}" style="width:${BATH_W}px;height:${BATH_W * 1.8}px;animation-delay:${k === 'a' ? -1.4 : 0}s"><div class="flip"></div><img class="wrap" alt="" draggable="false"></div>`).join('')}
    <div class="bl" id="fp" style="left:302px;top:368px;width:290px;height:102px;overflow:hidden;opacity:0;transition:opacity .5s;z-index:6;pointer-events:none"><img src="img/${BATH_DIR}foam_pile.png" alt="" style="width:290px"></div>
    <div class="say" id="dots" style="top:336px;font-size:30px;padding:0 16px;display:none;z-index:7;pointer-events:none">……</div>
    ${hit('htub', 290, 420, 320, 150)}${hit('hsh', 384, 372, 70, 72)}${hit('hsink', 28, 322, 212, 250)}${hit('htl', 660, 430, 134, 170)}${hit('htp', 820, 494, 74, 66)}
    <div class="say" style="left:0;right:0;margin:0 auto;width:fit-content;top:14px;font-size:26px;padding:0 20px;z-index:7">🛁 ${zh('浴室')}</div>
    <div class="say bl" id="sm" style="left:24px;top:96px;width:830px;box-sizing:border-box;text-align:center;font-size:24px;z-index:7;padding:0 18px;text-wrap:balance"></div>`;
}
