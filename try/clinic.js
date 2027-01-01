'use strict';
/* ===== 小鎮診所:她是醫生 =====
   候診區 → 問診 → 檢查 → 三選一判斷 → 親手治療 → 回家叮嚀 → 道謝。病例資料在 clinic_data.js(自動產生),圖在 art_clinic.js。
   規則:畫面上的醫療文字只能來自資料,這裡只寫操作指示;選錯沒有懲罰,護理師先攔下來說原因,病人不受影響。
   CLN.EX 檢查、CLN.TR 治療、CLN.VT 獸醫步驟:每一個都是一個「小動作」,寫法看 CLN.act */
const CLN = { EX: {}, TR: {}, VT: {} };

/* ---------- 注音 ----------
   注音表(../zhuyin*.js)還沒有的字和看病才會遇到的破音字,先補在這裡;病例的文字不用動。
   ZP 是「詞 → 讀音」,先寫的優先,所以加在最前面;_ 是照原本的規則 */
Object.assign(Zmap, {
  吐: 'ㄊㄨˋ', 炎: 'ㄧㄢˊ', 喘: 'ㄔㄨㄢˇ', 闌: 'ㄌㄢˊ', 尿: 'ㄋㄧㄠˋ', 踝: 'ㄏㄨㄞˊ', 瘀: 'ㄩ', 扎: 'ㄓㄚ', 蕁: 'ㄒㄩㄣˊ', 疹: 'ㄓㄣˇ', 癬: 'ㄒㄧㄢˇ', 痘: 'ㄉㄡˋ',
  竭: 'ㄐㄧㄝˊ', 貧: 'ㄆㄧㄣˊ', 膝: 'ㄒㄧ', 肘: 'ㄓㄡˇ', 嚀: 'ㄋㄧㄥˊ', 症: 'ㄓㄥˋ', 涕: 'ㄊㄧˋ', 痰: 'ㄊㄢˊ', 疲: 'ㄆㄧˊ', 倦: 'ㄐㄩㄢˋ', 菸: 'ㄧㄢ', 擤: 'ㄒㄧㄥˇ',
  酒: 'ㄐㄧㄡˇ', 嚥: 'ㄧㄢˋ', 腎: 'ㄕㄣˋ', 酶: 'ㄇㄟˊ', 酪: 'ㄌㄨㄛˋ', 臍: 'ㄑㄧˊ', 疑: 'ㄧˊ', 醉: 'ㄗㄨㄟˋ', 拐: 'ㄍㄨㄞˇ', 扶: 'ㄈㄨˊ', 鑷: 'ㄋㄧㄝˋ', 紗: 'ㄕㄚ',
  袖: 'ㄒㄧㄡˋ', 踢: 'ㄊㄧ', 瞳: 'ㄊㄨㄥˊ', 鎳: 'ㄋㄧㄝˋ', 坨: 'ㄊㄨㄛˊ', 襪: 'ㄨㄚˋ', 疤: 'ㄅㄚ', 肝: 'ㄍㄢ', 垢: 'ㄍㄡˋ', 搐: 'ㄔㄨˋ', 胰: 'ㄧˊ', 靴: 'ㄒㄩㄝ',
  僵: 'ㄐㄧㄤ', 扳: 'ㄅㄢ', 兆: 'ㄓㄠˋ', 搏: 'ㄅㄛˊ', 簽: 'ㄑㄧㄢ', 跛: 'ㄅㄛˇ', 概: 'ㄍㄞˋ', 瞇: 'ㄇㄧ', 煩: 'ㄈㄢˊ'
});
ZP.unshift(...`
吐氣 ㄊㄨˇ _
吐司 ㄊㄨˇ _
吐舌 ㄊㄨˇ _
吐泡 ㄊㄨˇ _
差一點 ㄔㄚˋ _ _
裡長小 _ ㄓㄤˇ _
裡長水 _ ㄓㄤˇ _
學長水 _ ㄓㄤˇ _
始長紅 _ ㄓㄤˇ _
臉上長 _ _ ㄓㄤˇ
和腳長 _ _ ㄓㄤˇ
還在長 _ _ ㄓㄤˇ
讓它長 _ _ ㄓㄤˇ
睡一覺 _ _ ㄐㄧㄠˋ
中暑 ㄓㄨㄥˋ _
水分 _ ㄈㄣˋ
昏倒 _ ㄉㄠˇ
落枕 ㄌㄠˋ _
湯匙 _ ㄔˊ
擔心 ㄉㄢ _
適當 _ ㄉㄤˋ
當天 ㄉㄤˋ _
鋪滿 ㄆㄨ _
鋪軟 ㄆㄨ _
挑適 ㄊㄧㄠ _
挑一副 ㄊㄧㄠ _ _
挑三樣 ㄊㄧㄠ _ _
星一顆 _ ㄧˋ _
和平常 ㄏㄢˋ _ _
和食物 ㄏㄢˋ _ _
和營養 ㄏㄢˋ _ _
量體溫 ㄌㄧㄤˊ _ _
量了 ㄌㄧㄤˊ _
量好幾 ㄌㄧㄤˊ _ _
量是發 ㄌㄧㄤˊ _ _
再量 _ ㄌㄧㄤˊ
沒有量 _ _ ㄌㄧㄤˊ
陣地痛 _ ˙ㄉㄜ _
抽地痛 _ ˙ㄉㄜ _
悶地痛 _ ˙ㄉㄜ _
順地大 _ ˙ㄉㄜ _
慢地深 _ ˙ㄉㄜ _
薄地塗 _ ˙ㄉㄜ _
${[...'咳叫動痛傷腫好刺站流喝破治抽張硬剪指制'].map(c => c + '得 _ ˙ㄉㄜ').join('\n')}
記不得 _ _ ˙ㄉㄜ`.trim().split('\n').map(l => { const [w, ...z] = l.split(' '); return [w, z.map(x => x === '_' ? null : x)]; }));

/* ---------- 小動作的底座 ----------
   act(放在哪, { t 操作指示, sub 底下那句(資料原文), res 做完才出現的結果, run(A) })。
   每個動作要給 A.next():「現在手指該做什麼」= { p:[[x,y],…] 舞台座標, hold 按住幾毫秒 }。
   停住不動時會照它演一次給玩家看;測試也照它用真的手指做完。做完呼叫 A.done(選的樣子) */
(() => {
  let cur = null;
  const mid = (x, y, w, h) => [x + w / 2, y + h / 2];
  CLN.now = () => cur; CLN.auto = () => { if (!cur) return false; cur.skip(); return true; }; CLN.next = () => cur && !cur.over ? cur.next() : null;
  CLN.act = (host, o) => new Promise(res => {
    const m = el(`<div class="cl-act ${o.cls || ''}"><div class="cl-in"></div><div class="cl-top"><div class="cl-hint panel"></div></div>${o.sub ? `<div class="cl-sub panel"><span class="bi">${o.ic || ''}</span><span>${zh(o.sub)}</span></div>` : ''}<div class="cl-ghost">${CLA.finger()}</div></div>`, host), IN = $('.cl-in', m), G = $('.cl-ghost', m);
    let idle = 0, first = 1, ga = null, sw = 0;
    const A = {
      el: m, val: null, over: 0, c: [512, 400], next: () => null,
      hint(t) { const h = $('.cl-hint', m), z = zh(t); if (h.dataset.t === t) return; h.dataset.t = t; h.innerHTML = z; idle = 2; },
      pic(html, x, y, w, h, cls = '', on) { return el(`<div class="cl-p ${cls}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${html}</div>`, on || IN); },
      bg(html) { return el(`<div class="cl-abg">${html}</div>`, IN); },
      loop: fn => loop(dt => fn(dt * KIT.fast), m),
      wait: async ms => { await wait(ms); if (!m.isConnected) await new Promise(() => { }); },
      // 按一下的東西
      hot(html, x, y, w, h, fn, cls = '') { const e = A.pic(html, x, y, w, h, 'hot ' + cls); tap(e, ev => { if (!A.over) fn(e, ev); }); e.mid = mid(x, y, w, h); return e; },
      // 拿在手上的東西:tip = 尖端在圖裡的位置(比例);on(尖端 x, y, dx, dy)、up(尖端 x, y)。放手會回到原位,stay:1 就留在那裡
      tool(o) {
        const t = { x: o.x, y: o.y, off: 0, e: A.pic(o.ic, 0, 0, o.w, o.h, 'cl-tool ' + (o.cls || '')) }, tx = (o.tip || [.5, .5])[0] * o.w, ty = (o.tip || [.5, .5])[1] * o.h;
        const put = () => { t.e.style.transform = `translate(${t.x}px,${t.y}px)${o.rot ? ` rotate(${o.rot}deg)` : ''}`; };
        t.put = (x, y) => { t.x = x - tx; t.y = y - ty; put(); }; t.home = () => { t.e.classList.add('fly1'); t.x = o.x; t.y = o.y; put(); }; t.tip = () => [t.x + tx, t.y + ty]; put();
        t.lock = () => { t.off = 1; t.e.classList.add('off'); }; t.gone = () => { t.off = 1; t.e.style.display = 'none'; };
        // 從現在的位置拿起來,尖端移到這些點
        t.to = (...pts) => { const f = [t.x + o.w / 2, t.y + o.h / 2], [a, b] = t.tip(); return { p: [f, ...pts.map(p => [f[0] + p[0] - a, f[1] + p[1] - b])] }; };
        drag(t.e, {
          down: () => { if (t.off || A.over) return false; t.e.classList.remove('fly1'); t.e.classList.add('held'); o.down && o.down(...t.tip()); },
          move: (x, y, dx, dy) => { if (t.off || A.over) return; t.x += dx; t.y += dy; if (o.lim) [t.x, t.y] = o.lim(t.x, t.y); put(); o.on && o.on(...t.tip(), dx, dy); },
          up: (x, y, mv) => { t.e.classList.remove('held'); if (t.off || A.over) return; const r = o.up && o.up(...t.tip(), mv); if (!o.stay && r !== 1 && !t.off) t.home(); }
        }); return t;
      },
      // 按住不放:fn(dt) 按著的每一格都會呼叫
      hold(e, fn, H = {}) { let on = 0; drag(e, { down: (x, y) => { if (A.over) return false; on = 1; e.classList.add('held'); H.down && H.down(x, y); }, move: H.move, up: () => { on = 0; e.classList.remove('held'); H.up && H.up(); } }); A.loop(dt => { if (on && !A.over) { idle = 0; fn(dt); } }); },
      // 一組要碰到的點:hit(x,y) 碰到就算;left() 還剩幾個;next() 下一個
      spots(P, r, fn) { const S = P.map((p, i) => ({ x: p[0], y: p[1], i, d: 0 })); return { S, hit(x, y) { let n = 0; for (const s of S) if (!s.d && Math.hypot(s.x - x, s.y - y) < r) { s.d = 1; n++; fn && fn(s, s.i); } return n; }, left: () => S.filter(s => !s.d).length, rest: () => S.filter(s => !s.d).map(s => [s.x, s.y]) }; },
      // 左邊的一排樣子(顏色、圖案),隨時可以換;一開始隨機選好一個,所以不選也能做
      swatch(L, draw, fn) { let k = rnd(L.length), B = L.map((v, i) => { const e = el(`<button class="cl-sw" style="left:${16 + sw * 74}px;top:${142 + i * 72}px">${draw(v)}</button>`, m); tap(e, () => { SND.pop(); set(i); }); return e; }); sw++; const set = i => { k = i; B.forEach((b, j) => b.classList.toggle('on', j === i)); fn && fn(L[i]); }; set(k); return { get v() { return L[k]; }, hide() { B.forEach(b => b.remove()); sw--; } }; },
      spark(x, y, n = 5) { puff(x, y, ICN.spark, n, 60); },
      heart(x, y) { puff(x, y, ICN.heart, 3, 50); },
      async done(v) {
        if (A.over) return; A.over = 1; if (v !== undefined) A.val = v; hide(); $$('.cl-sw', m).forEach(b => b.remove()); SND.ok(); A.spark(...A.c, 7); await wait(o.res ? 500 : 900); if (!m.isConnected) return;
        if (o.res) { const r = el(`<div class="cl-res panel"><span class="bi">${o.ic || ''}</span><div class="t">${zh(o.res)}</div>${btn('知道了')}</div>`, m); speak(o.res); $('.cl-top', m).remove(); tap($('.bt', r), () => { SND.pop(); stopVoice(); end(); }); } else end();
      },
      skip() { A.over = 1; end(); }
    };
    const end = () => { if (cur === A) cur = null; const v = A.val; m.remove(); res(v); };
    const hide = () => { G.style.opacity = 0; if (ga) { ga.cancel(); ga = null; } };
    // 手指示範
    function show() {
      const g = A.next(); if (!g || !g.p) return; const P = g.p.length > 1 ? g.p : [g.p[0], g.p[0]], one = g.p.length === 1, f = P.map(p => `translate(${p[0] - 22}px,${p[1] - 8}px)`), d = Math.min(2200, 900 + P.length * 260);
      const K = [{ transform: f[0] + ' scale(1.15)', opacity: 0 }, { transform: f[0] + ' scale(1)', opacity: 1, offset: .15 }]; if (one) K.push({ transform: f[0] + ' scale(.82)', opacity: 1, offset: .4 }, { transform: f[0] + ` scale(${g.hold ? .82 : 1})`, opacity: 1, offset: .75 }); else f.slice(1).forEach((t, i) => K.push({ transform: t + ' scale(.95)', opacity: 1, offset: .15 + .7 * (i + 1) / (f.length - 1) })); K.push({ transform: f[f.length - 1] + ' scale(1.1)', opacity: 0 });
      ga = G.animate(K, { duration: d, easing: 'ease-in-out' }); ga.onfinish = () => { ga = null; };
    }
    m.addEventListener('pointerdown', () => { idle = 0; first = 0; hide(); }, true); m.addEventListener('pointermove', ev => { if (ev.buttons) idle = 0; }, true);
    loop(dt => { if (A.over || ga) return; idle += dt; if (idle > (first ? .7 : 3.2)) { idle = first ? -1.6 : 0; show(); } }, m);
    cur = A; A.hint(o.t || ''); o.run(A);
  });
})();

/* ---------- 看診的流程 ---------- */
(() => {
  const C = CLINIC_CASES, BY = Object.fromEntries(C.map(c => [c.id, c])), CATS = [...new Set(C.map(c => c.cat))];
  const ASKS = Object.keys(CLA.ASK), EXAMS = Object.keys(CLA.EXAM), has1 = (a, k) => a.includes(k);
  CLN.C = C; CLN.BY = BY;

  /* 誰會生這種病:小朋友的病給小朋友、上班久坐的給大人;貓頭鷹沒有鼻子和牙齒、青蛙沒有鼻子和耳殼,那幾科就不找牠們 */
  const KIDS = ['bun', 'squirrel', 'frog'], ADULT = ['bear', 'owl', 'granny', 'pigchef', 'pangolin', 'dog', 'cat', 'rabbit'], YOUNG = ['bun', 'squirrel', 'frog', 'rabbit', 'cat', 'dog'], ALL = NPC_IDS.filter(i => i !== 'otter');
  const W = { vaccine: KIDS, pox: KIDS, entero: KIDS, backpain: ADULT, meridian: ADULT, shoulder: ['cat', 'dog', 'rabbit', 'pangolin', 'owl'], neck: ADULT }; 'cold flu strep nervous myopia foodpoi asthma otitis t1d covid concuss'.split(' ').forEach(k => W[k] = YOUNG);
  const NO_OWL = 'cold flu covid strep pneu asthma rhinitis tooth nosebleed entero cleaner tetanus foodal anaph otitis swimear splinter pox mouthsore'.split(' '), NO_FROG = 'cold flu covid rhinitis nosebleed otitis swimear tooth myopia'.split(' ');
  const whoFor = id => (W[id] || ALL).filter(n => !(n === 'owl' && has1(NO_OWL, id)) && !(n === 'frog' && has1(NO_FROG, id)));
  // 要由合格的醫師做的事;每次看診提醒一次
  const PRO = 'med antibio shot iv surgery acu cup tuina cast ointment drops spray inhaler stitch tooth'.split(' '), PRO_T = ['這些要由合格的醫師來做，不能自己在家試。', '這是合格的醫師才能做的事，不能自己在家試。', '要記得，這要請合格的醫師來做，不能自己在家試。'];
  // 安全順序:左邊的事要先做完右邊的。急診先打 119;止血、固定、消毒這些有先後
  const NEED = { cut: { clean: ['press'], stitch: ['press', 'clean'], shot: ['press'] }, wrist: { cast: ['splint'] }, splinter: { tweezer: ['wash'], clean: ['tweezer'], bandage: ['tweezer', 'clean'] }, scrape: { ointment: ['clean'], bandage: ['clean'] }, burn: { bandage: ['burn'] }, bee: { ice: ['clean'], med: ['clean'], watch: ['clean'] }, vaccine: { shot: ['calm'], watch: ['shot'] }, nosebleed: { rest: ['pinch'] }, contact: { clean: ['avoid'], ointment: ['avoid', 'clean'] }, heat: { raise: ['cool'], water: ['cool'], watch: ['cool'] }, meridian: { watch: ['acu'] }, anaph: { calm: ['shot', 'call119'], watch: ['shot', 'call119', 'calm'] }, snake: { shot: ['call119', 'calm'] }, cleaner: { iv: ['call119', 'avoid'], avoid: ['call119'] }, tetanus: { clean: ['call119'], shot: ['call119'], iv: ['call119'] }, conj: { drops: ['wash'] } };
  // 到了醫院才能做的事:先換到醫院。er 的病例由救護車送;闌尾炎、第一型糖尿病轉到大醫院
  const HOSP = { append: ['antibio', 'surgery'], t1d: ['shot', 'food', 'watch'], snake: ['shot'], cleaner: ['iv'], tetanus: ['clean', 'shot', 'iv'], anaph: ['watch'] };
  const THANKS_FOOD = ['apple', 'corn', 'tomato', 'egg', 'lemon', 'berry', 'pumpkin', 'milk', 'mush', 'sweet'];

  let P = null;      // 現在這位病人;換注音、離開再回來都從同一步繼續
  const S = () => T.clinic;
  function nurseId() {
    const s=S();
    const reserved=new Set([P?.npc,s.patient?.npc,s.townPatient?.npc,...s.q.map(q=>q.npc),...s.back.filter(b=>b.day<=T.day).map(b=>b.npc),TownPublic.priorityHost()]);
    return ['otter','cat',...TownResidents.ids].find(id=>!reserved.has(id)) || 'otter';
  }
  const NUR = () => TownResidents.speaker(nurseId());
  function newCase(o) {      // { npc, id, back }:缺的自己補。優先挑沒看過的病
    const id = BY[o.id] ? o.id : nextId(o.npc), c = BY[id], npcId = NPC[o.npc] ? o.npc : pick1(whoFor(id)), k = rnd(3);
    const noTool = x => npcId === 'owl' && /tooth|nose/.test(x) || npcId === 'frog' && /nose|ear/.test(x), need = c.key, more = shuf(Object.keys(c.exam).filter(x => !need.includes(x))), other = shuf(EXAMS.filter(x => !c.exam[x] && !noTool(x) && x !== 'label' && x !== 'tcm')), n = c.er ? 5 : 7;
    return { npc: npcId, id, back: o.back, step: 'hello', say: k, qs: shuf(ASKS), asked: [], chart: [], tools: shuf([...new Set([...need, ...more, ...other])].slice(0, n)), exams: [], names: shuf([id, ...c.ddx.map(d => d[0])]), out: [], tray: shuf([...c.treat.map(t => t[0]), ...c.no.map(t => t[0])]), did: [], bad: [], left: {}, place: c.er ? 'yard' : 'room', tips: shuf([0, 1, 2, 3].filter(i => c.tips[i])), told: [] };
  }
  function nextId(npcId, not = []) { const ok = C.filter(c => !not.includes(c.id) && (!npcId || !NPC[npcId] || whoFor(c.id).includes(npcId))), A = ok.length ? ok : C, m = Math.min(...A.map(c => S().seen[c.id] || 0)); return pick1(A.filter(c => (S().seen[c.id] || 0) === m)).id; }
  function fill(n = 4) {      // 候診區補到 n 位;病人、病、科別都盡量不重複,急診最多一位
    const s = S(); s.q = s.q.filter(q => BY[q.id] && NPC[q.npc]); let g = 0;
    const host = TownPublic.priorityHost();
    while (s.q.length < n && g++ < 60) { const id = nextId(null, s.q.map(q => q.id)), c = BY[id], used = [...s.q.map(q => q.npc), ...s.back.map(b => b.npc), s.townEvent?.npc, s.patient?.npc, s.townPatient?.npc, host], w = whoFor(id).filter(i => !used.includes(i)); if (g < 40 && (!w.length || (c.er && s.q.some(q => BY[q.id].er)) || s.q.filter(q => BY[q.id].cat === c.cat).length > 1)) continue; if (w.length) s.q.push({ npc: pick1(w), id }); }
  }
  CLN.newCase = newCase; CLN.whoFor = whoFor; CLN.state = () => P; CLN.NEED = NEED; CLN.HOSP = HOSP;

  /* ---------- 候診區 ---------- */
  function wall(big) { return S().cards.slice(-(big || 7)).map((c, i) => `<button class="cl-card" data-i="${i}" style="transform:rotate(${(i * 37) % 11 - 5}deg)">${cardPic(c)}</button>`).join(''); }
  // 病人畫的卡片:每一張都不一樣
  function cardPic(c) {
    const f = { eel: `<image href="${eelSrc('eel_' + (c.e || 'a') + '_happy')}" x="34" y="22" width="56" height="75"/>`, heart: CLA.heart(60, 62, 2.4, c.c2), flower: decoPic('flower', c.c2, 60, 58, 3.6) + `<path d="M60 74 V100" stroke="#5f9a4a" stroke-width="4"/>`, star: decoPic('star', c.c2, 60, 60, 4), sun: `<circle cx="60" cy="58" r="20" fill="#ffd24d"/><path d="M60 26 V16 M60 90 V100 M28 58 H18 M92 58 H102 M37 35 L30 28 M83 35 L90 28 M37 81 L30 88 M83 81 L90 88"/>`, me: `<g transform="translate(24 14) scale(.45)">${npc(c.npc, { mood: 'happy', nobody: 1 }).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>` }[c.m];
    return svg(120, 130, `<rect x="6" y="6" width="108" height="118" rx="6" fill="${c.c}"/>${f}${[[18, 18], [102, 18], [18, 110], [102, 110]].map(([x, y], i) => decoPic(c.d, ['#f29a94', '#ffd24d', '#8fc6e8', '#a8dc9c'][(i + c.k) % 4], x, y, .9)).join('')}`, 3);
  }
  const newCard = npcId => ({ npc: npcId, m: pick1(['eel', 'heart', 'flower', 'star', 'sun', 'me']), c: pick1(['#fffaf0', '#ffe9ef', '#eaf6ff', '#eefae4', '#fff3cc']), c2: pick1(['#f27a8a', '#7ab8e0', '#ff9a5c', '#a890d8', '#7cc08c']), d: pick1(['heart', 'star', 'flower', 'leaf']), k: rnd(4), e: T.eel });
  const showCards = i => { const L = S().cards.slice(-7), c = L[i]; if (!c) return; SND.pop(); win({ t: `${NPC[c.npc].n}畫的卡片`, w: 480, h: 560, html: `<div class="cl-bigcard">${cardPic(c)}</div>` }); };

  function queue() {
    const s = S(), count = s.back.some(b => b.day <= T.day) ? 3 : 4;
    fill(count); save(); return s.q.slice(0, count);
  }
  function residents() {
    const s=S(), upcoming=queue().map(q=>q.npc);
    return new Set([...upcoming,s.back.find(b=>b.day<=T.day)?.npc,s.patient?.npc,s.townPatient?.npc,nurseId()].filter(Boolean));
  }
  function waiting(sc) {
    P = null; const s = S(), back = s.back.find(b => b.day <= T.day); s.onReferral = false;
    const X = [330, 500, 670, 840], cc = ['#f7b8b0', '#a8dcc8', '#ffd98a', '#c8b8e0'], L = queue();
    sc.innerHTML = `<div class="cl-bg">${CLA.BG.wait()}</div><div class="cl-sign" style="left:706px">${zh('診間')}</div><button class="cl-vetdoor" aria-label="獸醫室"></button><div class="cl-sign v" style="left:852px">${zh('獸醫室')}</div>
      <div class="cl-p" style="left:14px;top:318px;width:160px;height:220px">${NUR().pic}</div><div class="cl-bg">${CLA.BG.counter()}</div><div class="cl-p hot tnk" style="left:166px;top:330px;width:138px;height:175px">${CLA.tank(eelPic(T.eel, { mood: 'happy' }))}</div>
      <button class="bt w s cl-book"><span class="bi">${ICN.book}</span><span>${zh('病例本')}</span></button><div class="cl-wallw">${wall(4)}</div>
      ${X.map((x, i) => `<div class="cl-p" style="left:${x}px;top:600px;width:160px;height:120px">${CLA.chair(cc[i])}</div>`).join('')}
      ${L.map((q, i) => `<div class="cl-p hot cl-wait ${BY[q.id].er ? 'er' : ''}" data-i="${i}" data-resident="${q.npc}" style="left:${X[i] + 2}px;top:452px;width:156px;height:214px;animation-delay:${-i * .7}s">${TownResidents.portrait(q.npc)}${BY[q.id].er ? `<span class="cl-help">${ICN.help}</span>` : ''}</div>`).join('')}
      ${back ? `<div class="cl-p hot cl-wait vis" style="left:${X[3] + 2}px;top:452px;width:156px;height:214px">${npc(back.npc, { mood: 'happy', arm: 'wave', wear: T.wear[back.npc], ov: CLA.leftOv(back.left, back.npc) })}</div><div class="cl-say" style="left:${X[3] - 20}px;top:404px">${zh(back.k === 'cast' ? '我來拆石膏！' : '我好多了！')}</div>` : ''}
      <div class="cl-line panel">${zh(L.length ? '點一位病人，請他進診間。' : '今天的病人都看完了。')}</div>`;
    $$('.cl-wait[data-i]', sc).forEach(e => tap(e, () => { SND.bell(); const q = L[+e.dataset.i]; s.q = s.q.filter(z => z !== q); start(sc, newCase(q)); }));
    const v = $('.vis', sc); if (v) tap(v, () => visitor(sc, back));
    tap($('.tnk', sc), e => { SND.eel(); const r = $('.cl-eel', sc); r.style.animation = 'none'; void r.offsetWidth; r.style.animation = ''; r.classList.add('jump'); puff(236, 400, ICN.drop, 4, 46); }); tap($('.cl-book', sc), () => { SND.pop(); book(sc); }); tap($('.cl-vetdoor', sc), () => { SND.bell(); vetRoom(); });
    $$('.cl-card', sc).forEach((e, i) => tap(e, () => showCards(S().cards.slice(-7).length - Math.min(4, S().cards.length) + i)));
  }
  function book(sc) {      // 病例本:給大人檢查,也讓她自己挑想看的科。不寫看過幾個
    let cat = CATS[0]; const W2 = win({ t: '病例本', w: 960, h: 680, cls: 'cl-casebook', html: `<div class="cl-tabs">${CATS.map(c => `<button class="bt s w" data-c="${c}">${zh(c)}</button>`).join('')}</div><div class="cl-bl scroll"></div><div class="row c cl-surgery-entry">${btn('手術練習室','w',ICN.book)}</div>` });
    const draw = () => { $$('.cl-tabs .bt', W2.el).forEach(b => b.classList.toggle('g', b.dataset.c === cat)); const G = $('.cl-bl', W2.el); G.innerHTML = C.filter(c => c.cat === cat).map(c => `<button class="cl-bi" data-id="${c.id}"><span class="f">${CLA.patient(whoFor(c.id)[0], { id: c.id })}</span><span>${zh(c.n)}</span></button>`).join(''); G.scrollTop = 0; $$('.cl-bi', G).forEach(b => tap(b, () => { SND.pop(); W2.close(); start(sc, newCase({ id: b.dataset.id })); })); };
    $$('.cl-tabs .bt', W2.el).forEach(b => tap(b, () => { SND.pop(); cat = b.dataset.c; draw(); }));
    tap($('.cl-surgery-entry button',W2.el),() => { W2.close(); surgeryLab(sc); });
    draw();
  }
  function surgeryLab(sc) {
    const cases = [
      ['ear','中耳積水','好一陣子都聽不清楚。醫師檢查後發現耳朵裡積水，安排放入小通氣管。','轉動模型的小管，讓兩條線對齊。','小管讓空氣能進到中耳。','https://www.chop.edu/conditions-diseases/ear-tubes'],
      ['bone','前臂骨折','跌倒後手臂腫痛。影像顯示骨頭移了位置，醫師評估後需要手術固定。','把移位的骨頭模型拖回虛線，再放上固定片。','固定片幫骨頭保持在對的位置，讓骨頭慢慢長好。','https://www.orthoinfo.org/bodypart/hand-wrist/forearm-fractures-in-children/'],
      ['stone','卡住的尿路結石','腰側突然很痛。醫師發現一顆結石卡住尿路，安排用內視鏡處理。','在螢幕上移動探照圈，找到三塊結石碎片並點亮。','醫師能用細細的內視鏡看見結石，再把它弄碎或取出。','https://www.niddk.nih.gov/health-information/urologic-diseases/kidney-stones-children/treatment-prevention'],
      ['eye','斜視','看同一個地方時，兩眼常朝不同方向。眼科醫師評估後，安排眼肌手術。','把兩隻模型眼睛的視線對到同一顆星星，依序試三個位置。','醫師可以調整拉動眼睛的肌肉，幫助雙眼對準。','https://patients.aapos.org/glossary/strabismus-surgery'],
      ['hernia','腹股溝鼓包','大腿和肚子交界處有個鼓包。醫師發現那裡有個開口，安排手術修補。','把模型上兩側同顏色的扣點連起來。','醫師修補開口，避免肚子裡的組織再從那裡突出來。','https://www.childrenshospital.org/sites/default/files/2022-05/surgery-fact-sheet-inguinal-hernia-girl-english.pdf']
    ];
    const w = win({t:'手術練習室',w:940,h:682,cls:'cl-sim',onClose:() => { if(sc.isConnected) book(sc); }});
    const act = (parent,title,fn,cls = 'w') => tap(el(btn(title,cls),parent),fn);
    const icon = (k,big = false) => {
      const pictures = {
        ear:'<path d="M91 47C93 12 42 13 26 40q-12 18 7 41 8 10 11 24 10 18 25 3 9-11 7-21 1-16 15-40Z" fill="#f1c7a9"/><path d="M41 49q10-22 27-12 13 8-1 24-17 17-17 33" stroke="#a66e62" stroke-width="5"/><ellipse cx="61" cy="69" rx="11" ry="14" fill="#8bbecf"/>',
        bone:'<path d="M15 41q-3-12 9-12 10 0 13 11l21 13-6 16-23-12q-11 7-17-1-4-7 3-15Zm46 32 8-18 28 15q13-6 18 5 3 7-6 12 2 12-7 13-10 1-13-12Z" fill="#fff7d6"/>',
        stone:'<path d="M25 45 52 24 89 30 106 61 90 91 52 104 23 76Z" fill="#dba563"/><path d="m52 24 10 36 44 1m-44 0-10 43M25 45l37 15" stroke="#946844"/>',
        eye:'<path d="M9 62q51-67 102 0-51 61-102 0Z" fill="#fffdf4"/><circle cx="60" cy="60" r="21" fill="#8bd0c2"/><circle cx="60" cy="60" r="10" fill="#406565"/>',
        hernia:'<path d="M13 25h94v72H13Z" fill="#f5d5ab"/><path d="M24 62h72" stroke="#a78271" stroke-width="4" stroke-dasharray="5 6"/><path d="M38 48v30m22-30v30m22-30v30" stroke="#679a9b" stroke-width="7"/>'
      };
      return svg(120,120,pictures[k],big ? 2.2 : 3);
    };
    function list() {
      w.el.innerHTML = `<p>${zh('用模型看看醫師怎麼幫忙。每個病例都有不同的挑戰。')}</p><div class="cl-sim-cases"></div>`;
      const grid = $('.cl-sim-cases',w.el);
      cases.forEach(c => {
        const b = el(`<button data-sim="${c[0]}">${icon(c[0])}<span>${zh(c[1])}</span></button>`,grid);
        tap(b,() => open(c));
      });
    }
    function open(c) {
      const [key,title,story,hint,fact,source] = c;
      w.el.innerHTML = `<div class="cl-sim-heading"><strong>${zh(title)}</strong>${btn('回練習室','w')}</div><p>${zh(story)}</p><p class="cl-sim-note" aria-live="polite">${zh(hint)}</p><div class="cl-sim-board ${key}"></div>`;
      tap($('.cl-sim-heading button',w.el),list);
      const board=$('.cl-sim-board',w.el), note=$('.cl-sim-note',w.el);
      const tell = text => { note.innerHTML=zh(text); };
      function done() {
        SND.ok();
        const buttons = el(`<div class="cl-sim-result"><div>${icon(key)}</div><p>${zh(fact)}</p><a href="${source}" target="_blank" rel="noopener noreferrer">${zh('醫療資料來源')}</a><div class="row c"></div></div>`);
        board.replaceChildren(buttons); tell('模型練習完成！');
        act($('.row',buttons),'再玩一次',() => open(c));
        act($('.row',buttons),'換一個病例',list,'g');
      }
      if (key === 'ear') {
        let angle = 0;
        board.innerHTML = `<div class="cl-sim-ear">${icon(key,true)}<div class="cl-sim-tube-guide"></div><div class="cl-sim-tube"></div></div><div class="row c"></div>`;
        const tube = $('.cl-sim-tube',board), row = $('.row',board);
        function rotate(by) {
          angle = (angle+by+180)%180; SND.pop();
          tube.style.transform = `rotate(${angle}deg)`;
          if (angle === 60) { tell('對齊了！點一下，把小管放進模型。'); tube.classList.add('aligned'); }
          else { tell(hint); tube.classList.remove('aligned'); }
          fit.disabled = angle !== 60;
        }
        act(row,'向左轉',() => rotate(-30));
        act(row,'向右轉',() => rotate(30));
        const fit = act(row,'放入小管',done,'g'); fit.disabled = true;
      } else if (key === 'bone') {
        const shape = '<path d="M4 38Q1 20 16 18Q30 17 33 30L181 30L194 42L183 55H33Q27 69 14 64Q3 62 4 49Z" fill="#fff1bc"/>';
        board.innerHTML=`<div class="cl-bone-fixed">${svg(200,82,shape,3)}</div><div class="cl-bone-ghost"></div><button class="cl-bone-piece" aria-label="移動骨頭模型">${svg(200,82,shape,3)}</button>`;
        const piece=$('.cl-bone-piece',board), target=$('.cl-bone-ghost',board);
        let x=0, y=0, locked=false;
        drag(piece,{
          down(){return !locked;},
          move(_x,_y,dx,dy){x+=dx;y+=dy;piece.style.translate=`${x}px ${y}px`;},
          up(){
            const A=boxOf(piece), B=boxOf(target);
            if (Math.hypot(A.x-B.x,A.y-B.y)>48) { x=y=0;piece.style.translate='';return; }
            locked=true; piece.style.translate='';piece.classList.add('fit'); target.remove();
            tell('對準了！把固定片放上去。'); SND.ok();
            act(el('<div class="cl-sim-fix"></div>',board),'放上固定片',done,'g');
          }
        });
      } else if (key === 'stone') {
        const gems=[[.23,.31],[.56,.67],[.82,.28]];
        let found=0;
        const scope=el('<div class="cl-sim-scope"></div>',board);
        const pieces=gems.map(([x,y],i) => {
          const b=el(`<button class="cl-sim-stone" aria-label="結石碎片 ${i+1}" style="left:${x*100}%;top:${y*100}%">${icon('stone')}</button>`,board);
          b.disabled=true;
          return b;
        });
        function scan(x,y) {
          const b=boxOf(board), dx=x-b.x, dy=y-b.y;
          scope.style.left=`${dx}px`; scope.style.top=`${dy}px`;
          pieces.forEach((p,i) => {
            if(p.classList.contains('found')) return;
            const [gx,gy]=gems[i];
            if(Math.hypot(gx*b.w-dx,gy*b.h-dy)<67) { p.disabled=false;p.classList.add('seen'); }
          });
        }
        drag(board,{down(x,y,ev){if(ev.target.closest('button'))return false;scan(x,y);},move:scan});
        pieces.forEach(p=>tap(p,()=>{
          if(p.disabled)return;
          p.disabled=true;p.classList.add('found');SND.pop();found++;
          if(found===pieces.length)done();else tell(`找到 ${found} / 3 塊，繼續找吧！`);
        }));
      } else if (key === 'eye') {
        const targets=[24,75,49]; let round=0;
        board.innerHTML=`<div class="cl-eye-target"><i>★</i></div><div class="cl-eye-pair">${[0,1].map(i=>`<label><span>${zh(i?'右眼':'左眼')}</span>${icon('eye')}<input type="range" min="0" max="100" value="${i ? 92 : 8}" aria-label="${i?'右眼':'左眼'}"></label>`).join('')}</div><div class="row c"></div>`;
        const marker=$('.cl-eye-target i',board), eyes=$$('input',board);
        function draw() {
          marker.style.left=targets[round]+'%';
          eyes.forEach(e=>{ const iris=$$('circle',e.previousElementSibling); iris.forEach(c=>c.setAttribute('cx',40+(+e.value)*.4)); });
        }
        eyes.forEach(e=>e.addEventListener('input',draw));
        act($('.row',board),'確認視線',()=>{
          if(eyes.some(e=>Math.abs(+e.value-targets[round])>7)) { SND.soft();tell('再調一點，讓兩個滑鈕都對著星星。');return; }
          round++; if(round===targets.length)done();else { SND.ok();tell(`已對準 ${round} / 3 次。星星換位置了！`);draw(); }
        },'g');
        draw();
      } else {
        const colors=['#8a4939','#2f7565','#6c58a8','#956324']; let first=null, linked=0;
        const lines=el('<svg class="cl-sim-thread" viewBox="0 0 100 100" preserveAspectRatio="none"></svg>',board);
        const pegs=[0,1,2,3,2,0,3,1].map((k,i)=>{
          const x=20+i%4*20, y=i<4?28:72;
          const p=el(`<button class="cl-sim-peg" style="left:${x}%;top:${y}%;--peg:${colors[k]}" aria-label="扣點 ${i+1}">${['●','▲','◆','■'][k]}</button>`,board);
          return {p,k,x,y};
        });
        pegs.forEach(peg=>tap(peg.p,()=>{
          if(peg.p.disabled)return;
          if(!first) { first=peg;peg.p.classList.add('on');SND.pop();return; }
          first.p.classList.remove('on');
          if(first.k===peg.k && first!==peg) {
            lines.insertAdjacentHTML('beforeend',`<line x1="${first.x}" y1="${first.y}" x2="${peg.x}" y2="${peg.y}" stroke="${colors[peg.k]}" stroke-width="1.2"/>`);
            peg.p.disabled=first.p.disabled=true; linked++; SND.ok();
            if(linked===4) { tell('四對都扣好了，看看修補後的樣子。'); act(el('<div class="cl-sim-fix"></div>',board),'完成修補',done,'g'); }
          } else { SND.soft();tell(hint); }
          first=null;
        }));
      }
    }
    list();
  }
  const vetRoom = () => { const v = pick1(CLINIC_VET.filter(x => x.id !== S().lastVet)); S().lastVet = v.id; save(); PAGE.clinic.vet({ id: v.id, sp: v.sp }); };
  async function visitor(sc, b) {      // 看過的病人回來打招呼、拆石膏
    const L = live(sc); SND.pop(); const me = who(b.npc, 'happy');
    if (b.k === 'cast') { await L(talk(me, '我來回診了，今天可以拆石膏！')); await L(CLN.act(sc, { t: '沿著虛線，把石膏剪開。', run: A => CLN.TR.uncast(A, { npc: b.npc, left: b.left, id: 'wrist' }) })); await L(talk(me, '好輕喔！我的手回來了，謝謝你！')); }
    else await L(talk(me, pick1(['我好多了！特別來跟你說謝謝。', '我好多了！今天路過，進來看看你。', '我好多了！你上次好認真喔。'])));
    S().back = S().back.filter(x => x !== b); await L(thanks(sc, b.npc, 700, 420)); save(); waiting(sc);
  }

  /* ---------- 診間 ---------- */
  const live = sc => async p => { const v = await p; if (!sc.isConnected) await new Promise(() => { }); return v; };      // 換頁以後,原本的流程就停在這裡,不會跳到別頁
  function start(sc, p) {
    const s = S();
    if (s.room && !p.back) p.back = 'clinic3d';
    s.onReferral = p.back === 'town';
    if (s.onReferral) s.townPatient = p;
    else s.patient = p;
    P = p; save(); run(sc);
  }
  const cs = () => BY[P.id], fam = k => (k === 'drops' && /otitis|swimear/.test(P.id) ? '滴耳藥' : k === 'drops' ? '滴眼藥' : k === 'wash' && P.id === 'tinea' ? '洗腳' : k === 'heat' && P.id === 'append' ? '熱敷' : CLA.TREAT[k][1]);
  let R;      // 診間的畫面
  function room(sc) {
    const st = P.step, i = { hello: 0, ask: 0, exam: 1, judge: 2, treat: 3, tips: 4, bye: 5 }[st], ST = [CLA.ASK.other[0], CLA.EXAM.steth[0], ICN.help, CLA.TREAT.med[0], ICN.home];
    sc.classList.toggle('zyon', !!ZY_ON);
    sc.innerHTML = `<div class="cl-bg">${CLA.BG[P.place]()}</div>${P.place === 'room' ? `<div class="cl-wall">${wall()}</div>` : ''}<div class="cl-p cl-nur" style="left:22px;top:352px;width:160px;height:220px"></div><div class="cl-p hot cl-pt ${P.place}" style="left:310px;top:286px;width:220px;height:302px"></div>${P.place === 'hosp' ? `<div class="cl-p cov" style="left:262px;top:470px;width:316px;height:130px">${svg(316, 130, '<path d="M6 26 Q158 -10 310 26 V112 Q158 128 6 112Z" fill="#a8dcc8"/><path d="M6 26 Q158 -10 310 26 V46 Q158 10 6 46Z" fill="#fff"/>' + [60, 130, 200, 260].map((x, i) => decoPic('star', '#fff', x, i % 2 ? 90 : 70, 1.3)).join(''), 4)}</div>` : ''}<div class="cl-bub"></div>
      <div class="cl-chart"><div class="hd"><span class="f">${npc(P.npc, { nobody: 1 })}</span><b>${zh(P.dx ? BY[P.dx].n : NPC[P.npc].n)}</b></div><div class="st">${ST.map((s, k) => `<span class="${k < i ? 'ok' : k === i ? 'on' : ''}">${s}</span>`).join('')}</div><div class="ls scroll"></div></div><div class="cl-ask"></div><div class="cl-tray"></div>`;
    R = { sc, pt: $('.cl-pt', sc), bub: $('.cl-bub', sc), ls: $('.ls', sc), q: $('.cl-ask', sc), tray: $('.cl-tray', sc), nur: $('.cl-nur', sc) };
    P.chart.forEach(x => row(x)); face(); nurse('ok'); $$('.cl-card', sc).forEach((e, k) => tap(e, () => showCards(k)));
    tap(R.pt, () => { SND.pop(); hop(); });
  }
  const hop = () => { R.pt.style.animation = 'none'; void R.pt.offsetWidth; R.pt.style.animation = 'hop .5s'; };
  const face = o => { R.pt.innerHTML = CLA.patient(P.npc, { id: P.id, st: P.st || 'sick', left: P.left, ...o }); }, nurse = () => { R.nur.innerHTML = NUR().pic; };
  const say = (t, v = 1) => { R.bub.innerHTML = t ? `<div class="b">${zh(t)}</div>` : ''; if (t && v) speak(t); }, prompt = (t, b) => { R.q.innerHTML = `<span class="panel">${zh(t)}</span>${b ? btn(b, 'g s') : ''}`; return $('.bt', R.q); };
  const icOf = x => x.k === 'say' ? ICN.talk : x.e ? CLA.EXAM[x.k][0] : CLA.ASK[x.k][0];
  function row(x) { const e = el(`<div class="r ${x.s ? 'star' : ''}"><span>${icOf(x)}</span><div>${zh(x.t)}</div></div>`, R.ls); R.ls.scrollTop = 1e5; return e; }
  const note = x => { P.chart.push(x); row(x); SND.rub(); };
  const pickOne = (sel, ok = () => true) => new Promise(r => $$(sel, R.sc).forEach(b => tap(b, () => { if (ok(b)) r(b); })));
  const label = (t, z) => `<span class="n">${zh(t)}</span>`;

  const STEP = {
    async hello(L) { const t = cs().say[P.say]; prompt('先聽聽他說什麼。'); say(t); hop(); if (!P.chart.length) note({ k: 'say', t }); await L(wait(500)); P.step = 'ask'; },
    async ask(L) {      // 選 3 個問題(急診 2 個);問題每次打亂,聽到的自動寫在病歷板
      const n = cs().er ? 2 : 3; if (!P.asked.length) say(cs().say[P.say], 0);
      R.tray.innerHTML = `<div class="cl-q">${P.qs.map(k => `<button class="q ${P.asked.includes(k) ? 'off' : ''}" data-k="${k}"><i>${CLA.ASK[k][0]}</i>${label(CLA.ASK[k][1])}</button>`).join('')}</div>`;
      while (P.asked.length < n) {
        prompt(`選問題問問他，還可以問 ${n - P.asked.length} 個。`); const b = await L(pickOne('.q', b => !P.asked.includes(b.dataset.k))), k = b.dataset.k, a = cs().ask[k];
        SND.pop(); P.asked.push(k); b.classList.add('off'); say(a || '好像沒有耶。'); hop(); if (a) note({ k, t: a, s: cs().clue.includes(k) }); await L(wait(250));
      }
      R.tray.innerHTML = `<div class="cl-go">${btn('來檢查', 'g', CLA.EXAM.steth[0])}</div>`; prompt('問完了，接著找出更多線索。'); await L(pickOne('.cl-go .bt')); SND.pop(); P.step = 'exam';
    },
    async exam(L) {      // 工具盤:真正要做的、資料裡有結果的,加上別的工具。做完真正要做的才能判斷
      const c = cs(), miss = () => c.key.filter(k => !P.exams.includes(k)); say('');
      const draw = () => { const m = miss(), hint = m.length && P.exams.filter(k => !c.key.includes(k)).length >= 1; R.tray.innerHTML = `<div class="cl-t">${P.tools.map(k => `<button class="t ${P.exams.includes(k) ? 'off' : ''} ${hint && m.includes(k) ? 'glow' : ''}" data-k="${k}"><i>${CLA.EXAM[k][0]}</i>${label(CLA.EXAM[k][1])}</button>`).join('')}</div>`; return m.length; };
      for (; ;) {
        const m = draw(), go1 = prompt(m ? P.exams.length ? '還差一點線索，再選一個檢查。' : '選一個工具，親手檢查看看。' : '線索夠了。想再多檢查也可以。', m ? '' : '我想好了');
        const k = await L(new Promise(r => { if (go1) tap(go1, () => r(0)); $$('.t', R.tray).forEach(b => tap(b, () => { if (!P.exams.includes(b.dataset.k)) r(b.dataset.k); })); })); SND.pop(); if (!k) break;
        const t = c.exam[k] || '看起來正常。'; await L(CLN.act(R.sc, { t: '', ic: CLA.EXAM[k][0], res: t, run: A => CLN.EX[k](A, { npc: P.npc, id: P.id, c, txt: t, left: P.left }) }));
        P.exams.push(k); note({ k, e: 1, t, s: c.key.includes(k) });
      }
      P.step = 'judge';
    },
    async judge(L) {      // 三張病名卡;卡片上放那種病的病人常說的話(資料原文)
      const c = cs(), line = id => { const s = BY[id].say; return s[id === P.id ? (P.say + 1) % 3 : 0]; }; say('');
      const draw = () => { R.tray.innerHTML = `<div class="cl-n">${P.names.map(id => `<button class="d ${P.out.includes(id) ? 'off' : ''}" data-k="${id}"><b>${zh(BY[id].n)}</b>${label('有病人說：「' + line(id) + '」')}</button>`).join('')}</div>`; };
      for (; ;) {
        draw(); const again = prompt('看看病歷板，哪一個最像？', P.exams.length < P.tools.length ? '再檢查一下' : ''), k = await L(new Promise(r => { if (again) tap(again, () => r(0)); $$('.d', R.tray).forEach(b => tap(b, () => { if (!P.out.includes(b.dataset.k)) r(b.dataset.k); })); }));
        SND.pop(); if (!k) { P.step = 'exam'; return; } if (k === P.id) break;
        P.out.push(k); draw(); nurse('ok', 'up'); await L(talk(NUR(), [c.ddx.find(d => d[0] === k)[1], '再看看病歷板的線索，或是再做一個檢查。'])); nurse('ok');
      }
      P.dx = P.id; SND.ok(); $('.hd b', R.sc).innerHTML = zh(c.n); puff(860, 130, ICN.star, 7, 90); face({ mood: 'wow' }); nurse('happy', 'wave'); prompt('找到了！'); await L(wait(1100)); P.step = 'treat';
    },
    async treat(L) {
      const c = cs(), all = c.treat.map(t => t[0]), why = k => (c.no.find(t => t[0] === k) || c.treat.find(t => t[0] === k))[1];
      while (all.some(k => !P.did.includes(k))) {
        R.tray.innerHTML = `<div class="cl-t">${P.tray.map(k => `<button class="t ${P.did.includes(k) ? 'off did' : P.bad.includes(k) ? 'off' : ''}" data-k="${k}"><i>${CLA.TREAT[k][0]}</i>${label(fam(k))}</button>`).join('')}</div>`;
        prompt(P.did.length ? '接下來還要做什麼？' : '選適合他的方法，親手幫他。'); const b = await L(pickOne('.t', b => !P.did.includes(b.dataset.k) && !P.bad.includes(b.dataset.k))), k = b.dataset.k; SND.pop();
        if (!all.includes(k)) { P.bad.push(k); b.classList.add('off'); nurse('ok', 'up'); await L(talk(NUR(), ['等一下，這個先不要。', why(k)])); nurse('ok'); continue; }
        const pre = ((NEED[P.id] || {})[k] || []).filter(x => all.includes(x) && !P.did.includes(x)); if (pre.length) { nurse('ok', 'up'); await L(talk(NUR(), `先做「${fam(pre[0])}」，再來做這個。`)); nurse('ok'); continue; }
        if (((HOSP[P.id] || []).includes(k)) && P.place !== 'hosp') await L(drive(c.er));
        if (PRO.includes(k) && !P.said) { P.said = 1; await L(talk(NUR(), pick1(PRO_T))); }
        const v = await L(CLN.act(R.sc, { t: '', ic: CLA.TREAT[k][0], sub: why(k), run: A => CLN.TR[k](A, { npc: P.npc, id: P.id, c, k, left: P.left, txt: why(k) }) }));
        P.did.push(k); if (v && typeof v === 'object') Object.assign(P.left, v); const n = P.did.length; P.st = n >= all.length ? 'well' : 'calm'; face(); hop(); say(pick1(n >= all.length ? ['舒服多了，謝謝你！', '謝謝你，我覺得好多了。'] : ['嗯，謝謝你。', '你好溫柔喔。', '好，我會乖乖的。']));
        if (k === 'call119' && all.every(x => P.did.includes(x) || (HOSP[P.id] || []).includes(x))) await L(drive(1));
      }
      if (c.er && P.place !== 'hosp') await L(drive(1)); await L(wait(500)); P.step = 'tips';
    },
    async tips(L) {      // 三句叮嚀,有一句不適合;護理師說原因
      const c = cs(), good = c.tips.map((t, i) => i).filter(i => c.tips[i][1]); say('');
      while (good.some(i => !P.told.includes(i))) {
        R.tray.innerHTML = `<div class="cl-n tip">${P.tips.map(i => `<button class="d ${P.told.includes(i) ? 'off' : ''} ${P.told.includes(i) && c.tips[i][1] ? 'yes' : ''}" data-k="${i}">${label(c.tips[i][0])}</button>`).join('')}</div>`;
        prompt('回家要注意什麼？選出適合的叮嚀。'); const i = +(await L(pickOne('.d', b => !P.told.includes(+b.dataset.k)))).dataset.k; SND.pop(); P.told.push(i);
        if (c.tips[i][1]) { SND.heart(); note({ k: 'say', t: c.tips[i][0] }); say(pick1(['好，我記住了。', '嗯嗯，我會照做。', '知道了！'])); } else { nurse('ok', 'up'); await L(talk(NUR(), ['這一句不適合喔。', c.tips[i][2]])); nurse('ok'); }
      }
      R.tray.innerHTML = ''; prompt('護理師還有話要說。'); await L(warnBox(c.warn)); await L(talk(NUR('happy'), [c.know, '這是遊戲，身體不舒服要告訴大人喔。'])); P.step = 'bye';
    },
    async bye(L) {
      const p = P, s = S(); P.st = 'well'; face({ arm: 'wave' }); prompt('他要回家了。'); say(pick1(['謝謝醫生！', '你好厲害，謝謝你！', '謝謝你這麼照顧我。']));
      // 換注音或重新開啟時，不重複計次、回診和謝禮。
      if (!p.finished) {
        p.finished = true; s.seen[p.id] = (s.seen[p.id] || 0) + 1;
        const again = p.left.cast ? 'cast' : has1(['foodal', 'contact', 'rhinitis', 'hives', 'asthma', 'eczema', 'aconj'], p.id) || rnd(2) ? 'hi' : 0;
        if (again) { s.back = s.back.filter(b => b.npc !== p.npc); s.back.push({ npc: p.npc, id: p.id, k: again, day: T.day + 1 + rnd(2), left: { ...p.left, iv: 0 } }); if (s.back.length > 4) s.back.shift(); }
        save(); await L(thanks(R.sc, p.npc, 420, 380));
      }
      R.tray.innerHTML = `<div class="cl-go">${btn(p.back ? '回去了' : '看下一位', 'g')}</div>`; prompt(p.left.cast ? '過幾天，他會回來拆石膏。' : '看完了，做得真好！'); await L(pickOne('.cl-go .bt')); SND.pop(); P = null;
      if (p.back === 'town') { leave('town', true); return 1; }
      s.patient = null;
      if (p.back && p.back !== 'clinic' && PAGE[p.back]) { go(p.back, { room: s.room }); return 1; }
      waiting(R.sc); return 1;
    }
  };
  // 什麼時候要馬上就醫:一句一行,字多也放得下
  const warnBox = t => new Promise(r => { const W2 = win({ t: '這些情形要快去看醫生', w: 860, h: 520, x: false, html: `<div class="cl-warn"><div class="p">${NUR().pic}</div><div class="l">${t.split(/(?<=。)/).filter(Boolean).map(s => `<p>${zh(s)}</p>`).join('')}</div></div><div class="row c">${btn('我記住了')}</div>`, onClose: () => r() }); speak(t); tap($('.row .bt', W2.el), () => { SND.pop(); stopVoice(); W2.close(); }); });
  async function drive(er) {      // 救護車開到醫院;不是急診就不鳴笛
    const m = el(`<div class="cl-road"><div class="cl-bg">${CLA.BG.road()}</div><div class="cl-amb ${er ? 'er' : ''}">${CLA.ambulance()}</div><div class="cl-line panel" style="top:84px">${zh(er ? '救護車來了，送他去醫院。' : '陪他一起到大醫院。')}</div></div>`, R.sc); if (er) SND.siren(); else SND.soft();
    const a = $('.cl-amb', m); a.animate([{ transform: 'translateX(-340px)' }, { transform: 'translateX(330px)' }], { duration: 2600 / KIT.fast, easing: 'ease-in-out', fill: 'forwards' }); await wait(2900); if (!m.isConnected) return; P.place = 'hosp'; room(R.sc);
  }
  // 道謝:畫卡片、送食材、抱一下
  async function thanks(sc, id, x, y) {
    const k = rnd(10); SND.heart(); puff(x, y, ICN.heart, 6, 90); await wait(700); if (!sc.isConnected) return;
    if (k < 5) { const c = newCard(id); S().cards.push(c); if (S().cards.length > 12) S().cards.shift(); save(); const W2 = win({ t: `${NPC[id].n}送你一張卡片`, w: 520, h: 590, x: false, html: `<div class="cl-bigcard">${cardPic(c)}</div><div class="row c">${btn('掛在牆上')}</div>` }); await new Promise(r => tap($('.row .bt', W2.el), () => { SND.pop(); W2.close(); r(); })); const w = $('.cl-wall', sc); if (w) w.innerHTML = wall(); }
    else if (k < 9) { const f = pick1(THANKS_FOOD), n = 1 + rnd(2); give(f, n); await talk(who(id, 'happy'), `送你${ITEM[f].n}，是我自己帶來的。`); await fly(ITEM[f].ic, x, y, $('.tb .bag') || [860, 32]); SND.coin(); }
    else await talk(who(id, 'happy'), pick1(['我想抱你一下！', '我跳一支舞謝謝你！']));
  }
  async function run(sc) {
    const L = live(sc); let pl = '';
    while (P) { if (pl !== P.step) room(sc); pl = P.step; save(); if (await L(STEP[P.step](L))) return; }
  }

  // 轉介只存來源與身分。再次進入時，動物的名字、外觀和飾品仍由原場景提供。
  function arrive(arg) {
    const s = S();
    if (arg?.back === 'town' && arg.npc && NPC[arg.npc] && BY[arg.id]) {
      s.visit = s.townEvent = { npc: arg.npc, id: arg.id, back: 'town' };
      s.room = null; s.q = s.q.filter(q => q.npc !== arg.npc);
    } else if (arg?.vet) s.visit = { vet: arg.vet, back: arg.back };
    else if (arg?.back === 'town') s.hallBack = 'town';
    const v = s.visit;
    if (!v?.vet) return v ? { ...v, name: NPC[v.npc].n } : null;
    const patient = v.back === 'ranch' ? PAGE.ranch?.vetPatient(v.vet) : PAGE.town?.vetPet();
    if (!patient) { s.visit = null; return null; }
    return { ...v, sp: patient.sp, name: patient.name, owner: patient.owner };
  }
  function admit() {
    const v = arrive();
    if (!v) return;
    if (!v.vet) return go('clinic', v);
    const s = S(), a = v.back === 'ranch' ? PAGE.ranch.vetPatient(v.vet).a : { sp: v.sp };
    const key = v.back + '/' + (v.owner || v.vet);
    s.vetProgress ||= {};
    const progress = s.vetProgress[key] ||= {};
    return PAGE.clinic.vet({ sp: v.sp, name: v.name, a, progress, done(ok) {
      if (ok) delete s.vetProgress[key];
      leave(v.back, ok);
    } });
  }
  function leave(fallback = 'home', ok = false) {
    const s = S(), v = arrive(), back = v?.back || s.hallBack || fallback;
    s.visit = null; s.room = null; s.hallBack = null; s.onReferral = false; P = null;
    if (v?.back === 'ranch') return PAGE.ranch.returnVet(v.vet, ok);
    if (v?.back === 'town') {
      if (ok && !v.vet) { s.townEvent = null; s.townPatient = null; }
      return PAGE.town.returnClinic(v.owner || v.npc, ok, !!v.vet);
    }
    go(back, back === 'town' ? { at: 'clinic' } : undefined);
  }
  PAGE.clinic = {
    t: '蟹蟹診所', arrive, admit, leave, queue, residents, vetRoom, townEvent: () => S().townEvent,
    init() {
      T.clinic = Object.assign({ seen: {}, q: [], back: [], cards: [], lastVet: '' }, T.clinic || {});
      const s = S();
      P = (s.onReferral ? s.townPatient : s.patient) || null;
    },
    back() {
      const s = S();
      if (s.onReferral && P?.finished) return leave('town', true);
      if (PAGE.clinic3d && (s.room || s.visit)) return go('clinic3d', { room: s.room });
      leave();
    },
    open(scr, arg) {
      const s = S(), sc = el('<div class="cl-root"></div>', scr);
      if (arg?.back === 'clinic3d') {
        s.room = arg.returnRoom || arg.room || 'waiting'; s.onReferral = false;
      }
      if (arg?.id || arg?.npc) {
        const previous = arg.back === 'town' ? s.townPatient : null;
        const p = previous && previous.npc === arg.npc && previous.id === arg.id ? previous : newCase(arg);
        if (p.back === 'town') arrive(p);
        else s.q = s.q.filter(q => q.npc !== p.npc || q.id !== p.id);
        return start(sc, p);
      }
      const p = s.onReferral ? s.townPatient : s.patient;
      if (p) return start(sc, p);
      waiting(sc); if (arg?.room === 'consult') book(sc);
    },
    day() { const s = S(); s.q = []; s.patient = null; if (!s.onReferral) P = null; },
    next: () => CLN.next(), auto: () => CLN.auto(), rules: { newCase, whoFor, nextId }
  };
})();

/* ---------- 檢查:每一種都要親手做,結果用圖演出來(從資料那句話判斷要畫什麼) ----------
   X = { npc 病人, id 病, c 病例, txt 結果文字, left 身上留下的東西 } */
(() => {
  const EX = CLN.EX, wear = X => ({ left: X.left });
  // 文字裡有沒有「真的這樣」:同一小句有「沒、不、正常」就不算
  const yes = CLN.yes = (t, re) => t.split(/[，。；：、]/).some(s => re.test(s) && !/沒|不|正常/.test(s));
  const kidAt = who => (x, y) => NPC[who].kid ? [x * .76 + 20, y * .76 + 53] : [x, y];
  // 放大的病人:w 寬度,把 npc 座標 (cx,cy) 放在畫面 (x,y);回傳 { e, at(nx,ny), set(樣子) }
  const body = CLN.body = (A, X, o = {}) => { const w = o.w || 460, k = w / 160, kf = kidAt(X.npc), [cx, cy] = kf(...(o.c || [80, 72])), x = (o.x || 512) - cx * k, y = (o.y || 380) - cy * k, dr = p => CLA.patient(X.npc, { id: X.id, st: 'sick', left: X.left, ...p }), e = A.pic(dr(o.p || {}), x, y, w, w * 1.375, 'body ' + (o.cls || '')); let last = ''; return { e, x, y, w, k, at: (nx, ny) => { const p = kf(nx, ny); return [x + p[0] * k, y + p[1] * k]; }, set: p => { const s = JSON.stringify(p); if (s !== last) { last = s; e.innerHTML = dr(p); } } }; };
  const face = (A, X, o = {}) => body(A, X, { w: 480, y: 400, ...o }), torso = (A, X, o = {}) => body(A, X, { w: 400, c: [80, 110], y: 370, ...o });
  // 角落的小臉:按到、動到會痛的地方時表情會變
  const inset = CLN.inset = (A, X, x = 24, y = 530) => { const e = A.pic('', x, y, 130, 179, 'insetf'); let m = ''; const set = v => { if (m !== v) { m = v; e.innerHTML = npc(X.npc, { mood: v, nobody: 1 }); } }; set('ok'); return { set, e }; };
  const PV = { arm: [62, 220, 1], leg: [250, 128, .95], hand: [300, 134, 1], foot: [300, 140, 1], back: [112, 126, 1], belly: [192, 136, 1] };
  // 放大的部位;at(位置名) 是畫面座標
  const part = CLN.part = (A, X, name, o = {}) => { const P = CLA.PARTS[name], [x, y, k] = o.v || PV[name], h = CLA.part(name, X.npc, o), e = A.pic(h, x, y, P[0] * k, P[1] * k, 'part'); return { e, h, x, y, k, w: P[0] * k, hh: P[1] * k, at: q => { const p = typeof q === 'string' ? P[3][q] : q; return [x + p[0] * k, y + p[1] * k]; } }; };
  const spotOf = CLN.spotOf = X => { const m = CLA.MARK2[X.id]; return m ? { part: m[0], at: m[1], mark: X.id } : { part: { meridian: 'back', neck: 'back', backpain: 'back', shoulder: 'back' }[X.id] || 'arm', at: { meridian: 'neck', neck: 'neck', backpain: 'low', shoulder: 'lsh' }[X.id] || 'forearm' }; };
  const ring = CLN.ring = (A, x, y, r = 44, cls = '') => A.pic('', x - r, y - r, r * 2, r * 2, 'cl-dot pulse ' + cls);
  const near = (x, y, p, r) => Math.hypot(x - p[0], y - p[1]) < r; CLN.near = near;
  const flip = s => `<div style="transform:scaleX(-1);width:100%;height:100%">${s}</div>`; CLN.flip = flip;
  // 尖端停在目標上一會兒就算;看 near 和秒數
  const stay = CLN.stay = (A, t, aim, r, sec, fn) => { let s = 0, ok = 0; A.loop(dt => { if (ok || A.over) return; const p = aim(); if (p && near(...t.tip(), p, r)) { s += dt; if (s >= sec) { ok = 1; fn(); } } else s = 0; }); };
  // 放大鏡:裡面是同一張圖的放大版,跟著移動
  const lens = CLN.lens = (A, V, o = {}) => {
    const S = o.s || 190, z = o.z || 1.7, radius = S / 2 - 9;
    const edge = (x, y) => [clamp(x, 0, 1024 - S - 22), clamp(y, 64, 768 - S - 22)];
    const [x,y] = edge(o.x ?? 790, o.y ?? 420);
    const t = A.tool({
      ic: `<div class="cl-handle"></div><div class="cl-lens" style="width:${S}px;height:${S}px"><div class="li" style="width:${V.w}px;height:${V.hh}px">${V.h}</div></div>`,
      cls:'cl-magnifier', x, y, w:S, h:S, lim:edge, stay:1,
      on(x, y) { magnify(x, y); o.on?.(x, y); }
    });
    const layer = $('.li', t.e);
    function magnify(x, y) {
      layer.style.transform = `translate(${radius - (x - V.x) * z}px,${radius - (y - V.y) * z}px) scale(${z})`;
    }
    magnify(...t.tip());
    return t;
  };

  EX.temp = (A, X) => {
    A.hint('把體溫計靠近耳朵，或是對準額頭。'); const F = face(A, X), n = (X.txt.match(/[\d.]+/) || ['36.6'])[0], ear = F.at(...CLA.EARP[X.npc]), fh = F.at(80, X.npc === 'frog' ? 58 : 44), aim = [ear, fh]; aim.forEach(p => ring(A, ...p, 36));
    const t = A.tool({ ic: flip(CLA.EXAM.temp[0]), x: 800, y: 380, w: 150, h: 150, tip: [.14, .27] }), go = () => { t.lock(); SND.bell(); $$('.cl-dot', A.el).forEach(e => e.remove()); const [x, y] = t.tip(); A.pic(`<div class="cl-tag b" style="font-size:44px">${n} ${zh('度')}</div>`, x < 512 ? 60 : 720, 250, 230, 70); A.c = [x, y]; A.done(); };
    stay(A, t, () => aim.find(p => near(...t.tip(), p, 46)), 46, .5, go); A.next = () => t.off ? null : ({ ...t.to(pick1(aim)), hold: 900 });
  };

  EX.steth = (A, X) => {
    A.hint('把聽診器放到圓圈的地方，停一下仔細聽。'); const B = torso(A, X, { p: { arm: 'down' } }), gut = /腸|肚/.test(X.txt), lung = yes(X.txt, /咻咻/) ? 'wheeze' : yes(X.txt, /爆裂/) ? 'crack' : 'clear', P = [[60, 138, lung], [100, 138, lung], gut ? [80, 176, 'gut'] : [90, 156, 'heart']].map(p => [...B.at(p[0], p[1]), p[2]]);
    const W = { clear: 'M0 40 Q25 4 50 40 T100 40 T150 40 T200 40', wheeze: 'M0 40 q6 -30 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0', crack: 'M0 40 H20 L24 14 L28 60 L32 40 H60 L64 20 L68 54 L72 40 H100 L104 12 L108 62 L112 40 H146 L150 22 L154 56 L158 40 H200', heart: 'M0 40 H40 L48 24 L56 40 L64 6 L74 70 L82 40 H130 L138 24 L146 40 L154 6 L164 70 L172 40 H200', gut: 'M0 40 q10 -28 20 -2 q8 26 22 6 q16 -40 26 -6 q10 34 30 2 q14 -26 24 4 q12 22 30 -8 q12 -10 24 6 h24' }, C = { clear: '#5a9ac8', wheeze: '#a878c0', crack: '#e58a5c', heart: '#e5706a', gut: '#7ab06c' };
    const play = k => ({ clear: () => { noise(.7, 0, .06, 700); noise(.8, .8, .05, 500); }, wheeze: () => { noise(.6, 0, .03, 700); tone(560, .8, 'sine', .6, .05, 760); tone(720, .7, 'sine', .7, .03, 900); }, crack: () => { noise(.6, 0, .03, 700); for (let i = 0; i < 9; i++) noise(.025, .1 + i * .07 + Math.random() * .04, .12, 2600); }, heart: () => [0, .8].forEach(a => { tone(70, .12, 'sine', a, .3); tone(58, .14, 'sine', a + .22, .24); }), gut: () => { tone(120, .3, 'sine', 0, .16, 240); tone(210, .25, 'sine', .35, .14, 110); tone(140, .3, 'sine', .7, .14, 260); } }[k])();
    const scr = A.pic(svg(240, 130, '<rect width="240" height="130" rx="18" fill="#fffdf6"/><g transform="translate(20 25)" class="w"></g>', 4), 740, 190, 250, 136), R = P.map(p => ring(A, p[0], p[1], 38)), sp = A.spots(P, 34); let cur = -1, s = 0;
    const t = A.tool({ ic: `${svg(100, 100, '<circle cx="50" cy="50" r="42" fill="#c4ccd0"/><circle cx="50" cy="50" r="28" fill="#fff"/><circle cx="50" cy="50" r="12" fill="#8fc6e8"/>', 4)}`, x: 800, y: 420, w: 104, h: 104, stay: 1 });
    A.loop(dt => { if (A.over) return; const [x, y] = t.tip(), i = P.findIndex(p => near(x, y, p, 36)); if (i !== cur) { cur = i; s = 0; if (i >= 0) { const k = P[i][2]; play(k); $('.w', scr).innerHTML = `<path d="${W[k]}" stroke="${C[k]}" stroke-width="5"/>`; B.e.classList.add('pulse'); } else B.e.classList.remove('pulse'); } if (i >= 0 && !sp.S[i].d && (s += dt) > 1.1) { sp.S[i].d = 1; R[i].classList.add('ok'); R[i].classList.remove('pulse'); if (!sp.left()) { B.e.classList.remove('pulse'); A.done(); } } });
    A.next = () => { const r = sp.rest()[0]; return r && { ...t.to(r), hold: 1300 }; };
  };

  EX.throat = (A, X) => {
    A.hint('用手電筒照一照，左邊、右邊、下面都看看。'); const t0 = X.txt, tight = /張不大/.test(t0), sore = X.id === 'mouthsore', s = { red: !sore && yes(t0, /紅/), swell: yes(t0, /腫/), holes: !sore && yes(t0, /破洞|水泡/), drool: yes(t0, /口水/), sore }, m = A.pic(CLA.mouth(NPC[X.npc], s), 192, 150, 640, 460); if (tight) m.style.transform = 'scaleY(.45)';
    const dk = A.pic('', -500, -500, 2000, 2000, 'cl-dark'); dk.style.background = 'radial-gradient(circle,transparent 0,transparent 96px,rgba(40,24,34,.62) 170px)'; const P = tight ? [[410, 380], [610, 380]] : [[418, 372], sore ? [675,442] : [606, 372], [512, 470]], sp = A.spots(P, 62, () => SND.pop());
    const t = A.tool({ ic: CLA.EXAM.throat[0], x: 800, y: 320, w: 150, h: 150, tip: [-.55, .5], stay: 1, on: (x, y) => { dk.style.transform = `translate(${x - 500}px,${y - 500}px)`; sp.hit(x, y); if (!sp.left()) { A.c = [512, 380]; A.done(); } } }); dk.style.transform = `translate(${t.tip()[0] - 500}px,${t.tip()[1] - 500}px)`; A.next = () => t.to(...sp.rest());
  };

  EX.ear = (A, X) => {
    A.hint('把耳鏡輕輕靠近耳朵。'); const F = face(A, X), p = F.at(...CLA.EARP[X.npc]), rg = ring(A, ...p, 40), t = A.tool({ ic: CLA.EXAM.ear[0], x: 800, y: 430, w: 140, h: 140, tip: [.13, .3] }); let st = 0, dx = 118 * (rnd(2) ? 1 : -1), dy = 80, L;
    stay(A, t, () => p, 50, .3, () => {
      SND.pop(); st = 1; t.gone(); rg.remove(); F.e.style.opacity = .25; A.hint('拖一拖，把耳朵最裡面移到正中間。');
      L = A.pic(`<div class="cl-lens" style="width:440px;height:440px"><div class="li" style="position:absolute;left:21px;top:21px;width:380px;height:380px">${CLA.earIn({ drum: yes(X.txt, /耳膜又?(紅|鼓|腫)/), canal: yes(X.txt, /耳道/) })}</div></div>`, 292, 160, 440, 440, 'hot'); const li = $('.li', L), mv = () => { li.style.transform = `translate(${dx}px,${dy}px) scale(1.5)`; }, I = yes(X.txt, /痛/) ? inset(A, X) : null; if (I) I.set('pain'); mv();
      drag(L, { move: (x, y, a, b) => { if (A.over) return; dx = clamp(dx + a, -190, 190); dy = clamp(dy + b, -190, 190); mv(); if (Math.hypot(dx, dy) < 24) { dx = dy = 0; mv(); A.c = [512, 380]; A.done(); } } });
    }); A.next = () => st ? { p: [[512, 380], [512 - dx, 380 - dy]] } : { ...t.to(p), hold: 500 };
  };

  EX.nose = (A, X) => {
    A.hint('用小燈照亮兩邊的鼻孔。'); const s = { red: yes(X.txt, /紅/), pale: yes(X.txt, /蒼白/), wet: yes(X.txt, /鼻水/), crack: yes(X.txt, /破皮/) }; A.pic(CLA.noseIn(NPC[X.npc], s), 192, 150, 640, 440); const P = [[382, 456], [642, 456]], D = P.map(p => A.pic('', p[0] - 92, p[1] - 74, 184, 148, 'cl-dark fade')); D.forEach(d => d.style.background = '#3a2028');
    const t = A.tool({ ic: svg(80, 160, '<path d="M22 60 H58 V150 Q40 160 22 150Z" fill="#8fc6e8"/><path d="M26 60 L32 30 H48 L54 60Z" fill="#c4ccd0"/><ellipse cx="40" cy="26" rx="13" ry="9" fill="#fff3a8"/>', 4), x: 860, y: 400, w: 90, h: 180, tip: [.5, .1], stay: 1, on: (x, y) => { P.forEach((p, i) => { if (!D[i].ok && near(x, y, p, 62)) { D[i].ok = 1; D[i].style.opacity = 0; SND.pop(); } }); if (D.every(d => d.ok)) { A.c = [512, 420]; A.done(); } } }); A.next = () => t.to(...P.filter((p, i) => !D[i].ok));
  };

  EX.eye = (A, X) => {
    A.hint('輕輕把上眼皮往上撥。'); const s = { red: yes(X.txt, /紅/), gunk: yes(X.txt, /分泌物/), wet: yes(X.txt, /眼淚/) }, V = A.pic(CLA.eyesBig(NPC[X.npc], s), 82, 180, 860, 360), P = [[302, 364], [722, 364]], up = [0, 0]; V.firstChild.style.overflow = 'hidden'; let st = 0, t; const lit = [0, 0], pup = $$('.pup', V); pup.forEach((p, i) => { p.style.transition = 'r .3s'; });
    const lid = P.map((p, i) => { const e = A.pic(svg(360, 200, `<path d="M4 120 Q180 -46 356 120 Q180 176 4 120Z" fill="${NPC[X.npc].fur}"/><path d="M60 142 l-8 16 M110 156 l-5 17 M180 162 v18 M250 156 l5 17 M300 142 l8 16" stroke-width="5"/>`, 6), p[0] - 180, p[1] - 118, 360, 200, 'hot'); drag(e, { move: (x, y, dx, dy) => { if (up[i] === 1) return; up[i] = clamp(up[i] - dy / 90, 0, 1); e.style.transform = `translateY(${-up[i] * 66}px) scaleY(${1 - up[i] * .72})`; if (up[i] === 1) { e.style.pointerEvents = 'none'; SND.pop(); if (up.every(u => u === 1)) light(); } } }); return e; });
    const light = () => { st = 1; A.hint('用小燈照一照兩隻眼睛。'); t = A.tool({ ic: svg(80, 170, '<path d="M24 50 H56 V160 Q40 170 24 160Z" fill="#a890c8"/><path d="M28 50 Q28 30 40 30 Q52 30 52 50Z" fill="#fff3a8"/>', 4), x: 480, y: 520, w: 84, h: 178, tip: [.5, .16], stay: 1, on: (x, y) => P.forEach((p, i) => { const n = near(x, y, p, 92); pup[i].setAttribute('r', n ? 18 : 34); if (n && !lit[i]) { lit[i] = 1; SND.pop(); if (/怕亮光/.test(X.txt)) inset(A, X).set('pain'); if (lit[0] && lit[1]) { A.c = [512, 360]; A.done(); } } }) }); };
    A.next = () => { if (st) return t.to(...P.filter((p, i) => !lit[i])); const i = up[0] < 1 ? 0 : 1; return { p: [[P[i][0], P[i][1]], [P[i][0], P[i][1] - 110]] }; };
  };

  // 皮膚:先把衣服拉開,再用放大鏡看
  EX.skin = (A, X) => {
    const O = spotOf(X), onFace = /臉|嘴唇/.test(X.txt) && !CLA.MARK2[X.id], P0 = onFace ? null : O; let V, aim, st = 0, L, cv, need = 170, axis;
    const see = () => { st = 1; A.hint('用放大鏡看清楚。'); const s = A.spots(aim, 50); L = lens(A, V, { x: 800, y: 440, on: (x, y) => { s.hit(x, y); if (!s.left()) { A.c = aim[0]; A.done(); } } }); A.next = () => L.to(...s.rest()); };
    if (onFace) { const F = face(A, X); V = { h: F.e.innerHTML, x: F.x, y: F.y, w: F.w, hh: F.w * 1.375 }; aim = [F.at(50, 88), F.at(80, 98), F.at(110, 88)]; return see(); }
    V = part(A, X, P0.part, { mark: P0.mark }); aim = [V.at(P0.at)]; const c = NPC[X.npc].cl, cl = (w, h, d) => svg(w, h, `<path d="${d}" fill="${c}"/>`, 5);
    if (O.part === 'arm') { cv = A.pic(cl(760, 220, 'M4 20 L744 28 Q770 110 744 196 L4 208Z'), 62, 300, 760, 220, 'hot'); axis = [-1, 0]; A.hint('把袖子往左邊輕輕拉開。'); } else if (O.part === 'back') { cv = A.pic(cl(620, 440, 'M20 40 Q310 -10 600 40 L616 430 H4Z'), 202, 270, 620, 440, 'hot'); axis = [0, 1]; A.hint('把衣服輕輕往下拉。'); } else if (O.part === 'leg') { cv = A.pic(cl(210, 420, 'M10 6 H190 L204 410 Q100 430 6 410Z'), 352, 150, 210, 420, 'hot'); axis = [0, -1]; A.hint('把褲管輕輕往上拉。'); } else { cv = A.pic(cl(330, 430, 'M24 60 Q160 -30 310 60 L300 420 H30Z'), 356, 170, 330, 430, 'hot'); axis = [0, 1]; A.hint('把布輕輕往下拉開。'); }
    let d = 0; drag(cv, { move: (x, y, dx, dy) => { if (st) return; d = clamp(d + dx * axis[0] + dy * axis[1], 0, need); cv.style.transform = `translate(${axis[0] * d}px,${axis[1] * d}px)`; if (d >= need) { cv.style.pointerEvents = 'none'; cv.classList.add('mv'); cv.style.transform = `translate(${axis[0] * 640}px,${axis[1] * 560}px)`; cv.style.opacity = O.part === 'arm' || O.part === 'back' ? 1 : 0; SND.rub(); see(); } } });
    const b = boxOf(cv); A.next = () => { const x = b.x + b.w / 2, y = b.y + b.h / 2; return { p: [[x, y], [x + axis[0] * (need + 30), y + axis[1] * (need + 30)]] }; };
  };
  EX.wound = (A, X) => {      // 傷口:拿開手帕、打開燈、用放大鏡看
    const O = spotOf(X), V = part(A, X, O.part, { mark: O.mark, ov: X.id === 'splinter' ? '<path d="M176 106 L194 60" stroke="#8a5a34" stroke-width="7"/>' : '' }), p = V.at(O.at); A.hint('把蓋著的手帕輕輕拿開。'); let st = 0, L;
    const t = A.tool({ ic: svg(200, 170, '<path d="M8 14 Q100 34 192 10 Q180 90 194 158 Q100 140 10 160 Q22 90 8 14Z" fill="#fff"/><path d="M20 30 Q100 46 180 26 M20 144 Q100 126 182 142" stroke="#f7b8b0" stroke-width="7"/>', 4), x: p[0] - 100, y: p[1] - 85, w: 200, h: 170, stay: 1, up: (x, y) => { if (st || near(x, y, p, 120)) return; st = 1; t.lock(); t.e.classList.add('fade'); t.e.style.opacity = 0; A.hint('用放大鏡看清楚。'); L = lens(A, V, { z: 1.9, x: 800, y: 430 }); stay(A, L, () => p, 46, .3, () => { A.c = p; A.done(); }); } });
    A.next = () => st ? { ...L.to(p), hold: 500 } : t.to([p[0] + 260, p[1] + 60]);
  };
})();

/* ---------- 檢查(二) ---------- */
(() => {
  const EX = CLN.EX, { yes, body, part, inset, spotOf, ring, near, stay, lens } = CLN;
  EX.belly = (A, X) => {
    const gas = /鼓聲|咚/.test(X.txt), V = part(A, X, 'belly', { gas }), I = inset(A, X), all = /整個|固定痛|哪一點/.test(X.txt), hurt = { r: yes(X.txt, /右下腹(很|會)?(很痛|會痛|痛)|按右下腹很痛|下腹按了有點/) && !/右下腹不/.test(X.txt.split('，')[0]), l: yes(X.txt, /左下腹|下腹按了有點/), up: yes(X.txt, /上腹部會痛|按上腹/), mid: all && yes(X.txt, /痛/) };
    A.hint(gas ? '用手指輕輕敲一敲，聽聽聲音。' : '用手指輕輕按一按，看他哪裡會痛。'); const K = ['up', 'mid', 'r', 'l'], P = K.map(k => V.at(k)), R = P.map(p => ring(A, ...p, 44)), sp = A.spots(P, 60), dent = A.pic('', 0, 0, 150, 150, 'cl-dark'); dent.style.cssText += ';background:radial-gradient(circle,rgba(180,120,80,.55),rgba(180,120,80,0) 68%);opacity:0;margin:-75px 0 0 -75px';
    const hot = A.pic('', V.x, V.y, V.w, V.hh, 'hot'); drag(hot, {
      down: (x, y) => { if (A.over) return false; dent.style.left = x + 'px'; dent.style.top = y + 'px'; dent.style.opacity = 1; const i = P.findIndex(p => near(x, y, p, 60)), k = K[i]; if (gas) { tone(130, .22, 'sine', 0, .3, 80); noise(.05, 0, .1, 300); V.e.style.animation = 'none'; void V.e.offsetWidth; V.e.style.animation = 'clpulse .25s'; A.pic(`<div class="cl-tag" style="font-size:34px">${zh('咚')}</div>`, x + 30, y - 70, 60, 50, 'fade'); } else SND.pop(); if (i < 0) return; const ow = hurt[k]; I.set(ow ? 'pain' : 'ok'); if (ow && !gas) A.pic(CLA.i64(CLA.zig(12, 40, '#e5706a', 2.6)), x + 30, y - 80, 70, 70); if (!sp.S[i].d) { sp.S[i].d = 1; R[i].classList.add('ok'); R[i].classList.remove('pulse'); } },
      up: () => { dent.style.opacity = 0; if (!sp.left() && !A.over) { A.c = V.at('mid'); A.done(); } }
    }); A.next = () => sp.left() && { p: [sp.rest()[0]], hold: 200 };
  };

  EX.xray = (A, X) => {
    const kind = /牙/.test(X.txt) ? 'tooth' : /手腕/.test(X.txt) ? 'hand' : X.id === 'sprain' ? 'ankle' : X.id === 'bruise' ? 'shin' : 'chest'; let aim;
    if (kind === 'hand') aim = part(A, X, 'arm', { mark: X.id }).at('wrist'); else if (kind === 'ankle' || kind === 'shin') aim = part(A, X, 'leg', { mark: X.id }).at(kind); else { const B = body(A, X, kind === 'tooth' ? { y: 400 } : { w: 400, c: [80, 110], y: 370 }); aim = B.at(80, kind === 'tooth' ? 98 : 145); }
    A.hint('把片子移到要照的地方。'); const S = 190, rg = A.pic('', aim[0] - S / 2, aim[1] - S / 2, S, S, 'pulse'); rg.style.cssText += ';border:5px dashed #e5706a;border-radius:20px'; let st = 0, B;
    const t = A.tool({ ic: svg(100, 100, '<rect x="4" y="4" width="92" height="92" rx="8" fill="#3d5578" fill-opacity=".55"/><path d="M50 18 V38 M50 62 V82 M18 50 H38 M62 50 H82" stroke="#fff"/>', 4), x: 800, y: 440, w: S, h: S, stay: 1, up: (x, y) => { if (st || !near(x, y, aim, 46)) return; st = 1; t.put(...aim); t.lock(); rg.remove(); SND.pop(); A.hint('對準了！按下大按鈕，拍一張。'); B = A.hot(svg(130, 130, '<circle cx="65" cy="65" r="58" fill="#fff"/><circle cx="65" cy="65" r="42" fill="#ffd24d"/><path d="M52 46 L86 65 L52 84Z" fill="#fff"/>', 5), 850, 500, 130, 130, shoot, 'pulse'); } });
    const shoot = async () => { if (st === 2) return; st = 2; A.next = () => null; tone(1200, .1, 'square', 0, .05); noise(.4, .1, .06, 3000); const f = A.pic('', 0, 0, 1024, 768); f.style.cssText += ';background:#fff;z-index:9'; f.animate([{ opacity: 0 }, { opacity: .95 }, { opacity: 0 }], { duration: 500 }).onfinish = () => f.remove(); await A.wait(400); const x = A.pic(CLA.xfilm(kind, kind === 'chest' ? yes(X.txt, /發炎/) : yes(X.txt, /裂/)), 302, 160, 420, 420); x.style.zIndex = 7; x.animate([{ transform: 'translateY(-440px)' }, { transform: 'none' }], { duration: 500, easing: 'ease-out' }); A.done(); };
    A.next = () => st ? { p: [B.mid] } : t.to(aim);
  };

  EX.us = (A, X) => {
    const V = part(A, X, 'belly', { v: [20, 170, .84] }), aim = V.at('r'), bad = yes(X.txt, /腫/); let st = 0, gel, g; A.hint('擠一點涼涼的凝膠。');
    const scr = A.pic(CLA.usPic(), 590, 200, 410, 332), ap = $('.us-app', scr); ap.style.opacity = 0; ap.style.transition = 'opacity .3s'; $('rect', scr).setAttribute('stroke-width', 9);
    gel = A.hot(CLA.i64('<path d="M20 20 H44 V58 H20Z" fill="#a8dcf0"/><path d="M27 20 V8 H37 V20" fill="#fff"/><path d="M26 34 H38" stroke="#fff"/>'), 60, 560, 110, 110, () => { if (st) return; st = 1; SND.water(); g = A.pic(svg(150, 100, '<path d="M14 56 Q10 20 52 22 Q90 2 120 28 Q150 50 124 74 Q80 100 42 84 Q18 78 14 56Z" fill="#c8ecfa" opacity=".9"/><path d="M40 40 q20 -12 40 -4" stroke="#fff"/>', 4), aim[0] - 75, aim[1] - 50, 150, 100); gel.remove(); A.hint('拿探頭在肚子上慢慢滑，看著螢幕找一找。'); probe(); }, 'pulse');
    let t, seen = 0; const pts = [[aim[0] + 130, aim[1] - 60], [aim[0] + 60, aim[1] + 20], aim], sp = A.spots(pts, 40);
    const probe = () => { t = A.tool({ ic: CLA.EXAM.us[0], x: 440, y: 560, w: 116, h: 116, tip: [.5, .62], stay: 1, on: (x, y) => { const d = Math.hypot(x - aim[0], y - aim[1]); sp.hit(x, y); scr.firstChild.style.transform = `translateX(${clamp((x - aim[0]) / 26, -5, 5)}px)`; ap.style.opacity = bad ? clamp(1.35 - d / 110, 0, 1) : 0; noise(.03, 0, .015, 900); } }); A.loop(dt => { if (A.over) return; const n = near(...t.tip(), aim, 34) && (bad || !sp.left()); seen = n ? seen + dt : 0; if (seen > .7) { A.c = [795, 360]; A.pic('', 700, 300, 190, 130, 'cl-dot'); A.done(); } }); };
    A.next = () => st ? { ...t.to(...(bad ? [aim] : pts)), hold: 900 } : { p: [gel.mid] };
  };

  // 抽血:擦乾淨 → 貼上小蝴蝶 → 按著小管子等 → 貼上棉球。不畫針也不畫血
  EX.blood = (A, X) => {
    const V = part(A, X, 'arm'), aim = V.at('elbow'); let st = 0, t, tube, k = 0; A.hint('先用酒精棉擦一擦。'); const wet = A.pic(svg(150, 90, '<ellipse cx="75" cy="45" rx="66" ry="36" fill="#d8f0fa" stroke="none"/>'), aim[0] - 75, aim[1] - 45, 150, 90); wet.style.opacity = 0; const sp = A.spots([[aim[0] - 50, aim[1]], [aim[0] + 50, aim[1] - 8], [aim[0], aim[1] + 14]], 34, () => { SND.rub(); wet.style.opacity = +wet.style.opacity + .28; });
    const cot = CLA.i64('<path d="M12 40 Q2 30 12 22 Q14 8 28 12 Q40 4 48 16 Q62 20 56 34 Q60 48 46 50 Q34 60 24 50 Q12 52 12 40Z" fill="#fff"/>'); t = A.tool({ ic: cot, x: 800, y: 460, w: 90, h: 90, on: (x, y) => { sp.hit(x, y); if (!sp.left() && !st) s2(); } });
    const s2 = () => { st = 1; t.gone(); A.hint('把小蝴蝶貼在手臂上，請他看著窗外。'); t = A.tool({ ic: CLA.i64('<path d="M32 32 Q8 2 6 24 Q6 40 32 34 Q58 40 58 24 Q56 2 32 32Z" fill="#c8b8e0"/><path d="M32 22 V44" stroke-width="5"/>'), x: 800, y: 460, w: 100, h: 100, up: (x, y) => { if (!near(x, y, aim, 50)) return; t.put(...aim); t.lock(); SND.pop(); s3(); return 1; } }); };
    const s3 = () => { st = 2; A.hint('按住小管子，等它慢慢裝好。'); A.pic(svg(400, 200, '<path d="M4 4 Q10 160 200 150 T390 110" stroke-width="8"/><path d="M4 4 Q10 160 200 150 T390 110" stroke="#e8f0f4" stroke-width="3"/>'), aim[0], aim[1] + 10, 400, 200); tube = A.pic(`${svg(90, 190, '<path d="M16 24 V150 Q16 180 45 180 Q74 180 74 150 V24Z" fill="#fff"/>', 5)}<div class="fl" style="position:absolute;left:18%;bottom:6%;width:62%;height:76%;overflow:hidden;border-radius:0 0 28px 28px"><i style="position:absolute;inset:0;background:#e58a9a;transform:translateY(100%)"></i></div><div style="position:absolute;inset:0">${svg(90, 190, '<rect x="8" y="8" width="74" height="26" rx="7" fill="#a890c8"/><rect x="15" y="66" width="60" height="62" fill="#fffdf6"/>' + CLA.heart(45, 98, 1.5), 5)}</div>`, 760, 400, 130, 274, 'hot'); const f = $('.fl i', tube); A.hold(tube, dt => { if (st !== 2) return; k = Math.min(1, k + dt / 1.8); f.style.transform = `translateY(${100 - k * 88}%)`; if (k >= 1) s4(); }); };
    const s4 = () => { st = 3; SND.pop(); A.hint('最後貼上棉球，輕輕按著。'); t.gone(); t = A.tool({ ic: `<div style="position:relative">${cot}</div>`, x: 560, y: 500, w: 90, h: 90, up: (x, y) => { if (!near(x, y, aim, 50)) return; t.put(...aim); t.lock(); A.pic(svg(120, 44, '<rect x="3" y="3" width="114" height="38" rx="8" fill="#fbe3c8"/>' + CLA.heart(60, 22, 1.1), 4), aim[0] - 60, aim[1] - 22, 120, 44).style.zIndex = 6; result(); return 1; } }); };
    // 顯微鏡裡:紅色圓片少一點、白色的多一點
    const result = () => { const few = yes(X.txt, /紅血球偏少/), wh = yes(X.txt, /白血球變多|感染/), r = []; for (let i = 0; i < (few ? 7 : 16); i++) r.push([40 + (i * 67) % 230, 44 + (i * 97) % 220, 0]); for (let i = 0; i < (wh ? 7 : 2); i++) r.push([70 + (i * 83) % 190, 60 + (i * 59) % 180, 1]); A.pic(svg(300, 300, `<circle cx="150" cy="150" r="142" fill="#fff6ee"/>${r.filter(p => Math.hypot(p[0] - 150, p[1] - 150) < 118).map(p => p[2] ? `<circle cx="${p[0]}" cy="${p[1]}" r="20" fill="#e8e0f8"/><circle cx="${p[0] + 3}" cy="${p[1]}" r="9" fill="#a890d8" stroke="none"/>` : `<circle cx="${p[0]}" cy="${p[1]}" r="17" fill="#f08a90"/><circle cx="${p[0]}" cy="${p[1]}" r="7" fill="#f7b0b0" stroke="none"/>`).join('')}<circle cx="150" cy="150" r="142"/>`, 5), 362, 180, 300, 300).style.zIndex = 7; A.done(); };
    A.next = () => st === 0 ? t.to(...sp.rest()) : st === 2 ? { p: [[825, 540]], hold: 2300 } : t.to(aim);
  };

  EX.sugar = (A, X) => {
    const V = part(A, X, 'hand'), F = [[106, 134], [177, 92], [249, 100], [320, 156]].map(p => V.at(p)), high = yes(X.txt, /高|很高/); let st = 0, aim, t; A.hint('選一根手指頭，用小筆輕輕按一下。'); const R = F.map(p => ring(A, ...p, 30));
    t = A.tool({ ic: svg(60, 160, '<rect x="14" y="4" width="32" height="112" rx="12" fill="#8fc6e8"/><path d="M20 116 H40 L36 142 H24Z" fill="#fff"/><circle cx="30" cy="30" r="7" fill="#ffd24d"/>', 4), x: 820, y: 380, w: 74, h: 198, tip: [.5, .9], up: (x, y) => { const p = F.find(p => near(x, y, p, 44)); if (!p) return; aim = p; st = 1; tone(900, .04, 'square', 0, .06); t.gone(); R.forEach(e => e.remove()); inset(A, X).set('wow'); A.hint('把血糖機的試紙靠近那根手指。'); t = A.tool({ ic: svg(130, 200, `<path d="M52 4 H78 V44 H52Z" fill="#fff"/><rect x="6" y="38" width="118" height="156" rx="24" fill="#a8dcc8"/><rect x="20" y="56" width="90" height="70" rx="8" fill="#fffdf6"/><circle cx="65" cy="160" r="16" fill="#fff"/><g class="sc"></g>`, 4), x: 780, y: 400, w: 150, h: 230, tip: [.5, .03] }); stay(A, t, () => aim, 40, .4, () => { t.lock(); SND.bell(); $('.sc', t.e).innerHTML = `<path d="M34 110 A32 32 0 0 1 96 110" stroke="#e8e0cc" stroke-width="12"/><path d="M34 110 A32 32 0 0 1 ${high ? '96 110' : '66 79'}" stroke="${high ? '#e5706a' : '#7cc08c'}" stroke-width="12"/><path d="M65 110 L${high ? '88 96' : '62 84'}" stroke-width="5"/>`; A.pic(t.e.innerHTML, 640, 160, 280, 430).style.zIndex = 7; t.gone(); A.done(); }); return 1; } });
    A.next = () => st ? { ...t.to(aim), hold: 700 } : t.to(F[rnd(4)]);
  };

  EX.urine = (A, X) => {
    const inf = yes(X.txt, /感染的跡象|細菌感染/), sug = yes(X.txt, /有糖/), norm = ['#fbe8b0', '#fbd8c8', '#c8e8f0'], now = [inf ? '#a878c0' : norm[0], sug ? '#8a7a3c' : norm[1], norm[2]]; let st = 0; A.hint('把試紙放進杯子裡，沾一下再拿起來。');
    const cupB = A.pic(svg(240, 260, '<path d="M14 20 H226 L206 250 H34Z" fill="#fff"/><path d="M26 110 H214 L204 242 H36Z" fill="#ffe89a" stroke="none"/><path d="M14 20 H226 L206 250 H34Z"/>', 5), 250, 330, 240, 260), cd = A.pic(svg(250, 330, `<rect x="4" y="4" width="242" height="322" rx="16" fill="#fff"/>${norm.map((c, i) => `<rect x="26" y="${40 + i * 90}" width="70" height="62" rx="8" fill="${c}"/>`).join('')}<path d="M118 20 V310" stroke-dasharray="8 8" stroke="#c9b48a"/><rect x="134" y="20" width="86" height="290" rx="10" fill="#f6f0de" stroke-dasharray="8 8"/>`, 4), 620, 250, 250, 330);
    const t = A.tool({ ic: svg(60, 300, `<rect x="4" y="4" width="52" height="292" rx="8" fill="#fff"/>${norm.map((c, i) => `<rect class="pd" x="10" y="${24 + i * 90}" width="40" height="56" rx="6" fill="${c}"/>`).join('')}`, 4), x: 80, y: 170, w: 62, h: 310, tip: [.5, .85], stay: 1, on: (x, y) => { if (!st && x > 285 && x < 455 && y > 470) { st = 1; SND.water(); $$('.pd', t.e).forEach((r, i) => { r.style.transition = 'fill .8s'; r.setAttribute('fill', now[i]); r.style.fill = now[i]; }); A.hint('放到色卡旁邊，比一比顏色。'); } }, up: (x, y) => { if (st !== 1 || !near(x, y, [797, 500], 90)) return; st = 2; t.put(797, 250 + 330 * .5 + 310 * .35); t.lock(); now.forEach((c, i) => { if (c !== norm[i]) A.pic('', 744, 268 + i * 90 + 14, 104, 78, 'cl-dot pulse').style.zIndex = 8; }); A.c = [760, 420]; A.done(); } });
    A.next = () => st ? t.to([797, 500]) : t.to([370, 400], [370, 530]);
  };

  EX.rapid = (A, X) => {
    const mth = /鏈球菌/.test(X.txt), N = mth ? ['鏈球菌'] : /流感/.test(X.txt) || !/新冠/.test(X.txt) ? ['流感', '新冠'] : ['新冠'], pos = n => X.txt.split('。').some(s => s.includes(n) && /陽性/.test(s)); let st = 0, turn = 0, la = null, cut, t; A.hint(mth ? '請他張開嘴巴，用棉棒在喉嚨繞一圈。' : '把棉棒輕輕放進鼻孔，慢慢繞一圈。');
    const F = body(A, X, { w: 430, x: 420, y: 400, p: mth ? { mood: 'wow' } : {} }), aim = F.at(mth ? 80 : 76, mth ? (X.npc === 'frog' ? 86 : 97) : 84); ring(A, ...aim, 34); const swab = svg(200, 40, '<path d="M50 20 H196" stroke-width="9"/><path d="M50 20 H196" stroke="#fff" stroke-width="4"/><rect x="4" y="6" width="54" height="28" rx="14" fill="#fff"/>', 4);
    t = A.tool({ ic: swab, x: 740, y: 440, w: 220, h: 44, tip: [.08, .5], stay: 1, on: (x, y) => { if (st || !near(x, y, aim, 74)) { la = null; return; } const a = Math.atan2(y - aim[1], x - aim[0]); if (la !== null) { let d = a - la; if (d > Math.PI) d -= 6.283; if (d < -Math.PI) d += 6.283; if (Math.hypot(x - aim[0], y - aim[1]) > 6) turn += Math.abs(d); } la = a; if (turn > 5.6) s2(); } });
    const s2 = () => { st = 1; SND.rub(); $$('.cl-dot', A.el).forEach(e => e.remove()); F.e.style.opacity = .22; t.gone(); t = A.tool({ ic: swab, x: 640, y: 210, w: 220, h: 44, tip: [.08, .5], stay: 1, on: (x, y) => { if (st === 1 && near(x, y, [250, 440], 62)) { st = 2; SND.water(); t.gone(); drops(); } } }); A.pic(svg(110, 210, '<path d="M22 10 H88 V160 Q88 200 55 200 Q22 200 22 160Z" fill="#fff"/><path d="M22 90 H88 V160 Q88 200 55 200 Q22 200 22 160Z" fill="#c8ecfa" stroke="none"/><path d="M22 10 H88 V160 Q88 200 55 200 Q22 200 22 160Z"/>', 5), 195, 390, 110, 210, 'tube'); A.hint('把棉棒放進小管子裡，攪一攪。'); };
    const K = []; const drops = () => { A.hint('在快篩上滴幾滴。按一按瓶子。'); $('.tube', A.el).remove(); F.e.remove(); N.forEach((n, i) => { const x = N.length === 1 ? 420 : 250 + i * 340, c = A.pic(`${svg(180, 380, '<rect x="6" y="6" width="168" height="368" rx="34" fill="#fff"/><rect x="50" y="92" width="80" height="130" rx="12" fill="#f3ead6"/><ellipse cx="90" cy="290" rx="28" ry="34" fill="#f3ead6"/><g class="ln"></g>', 5)}<div class="cl-tag" style="position:absolute;left:0;right:0;top:32px;font-size:27px">${zh(n)}</div>`, x, 250, 180, 380); const b = A.hot(svg(80, 100, '<path d="M14 6 H66 V60 L48 72 V84 H32 V72 L14 60Z" fill="#a8dcc8"/>', 5), x + 40, 420, 100, 100, () => { if (K[i].n >= 3) return; K[i].n++; SND.water(); const d = A.pic(ICN.drop, x + 72, 510, 36, 36); d.animate([{ transform: 'none' }, { transform: 'translateY(30px)', opacity: 0 }], 260).onfinish = () => d.remove(); if (K[i].n === 3) { b.remove(); if (K.every(k => k.n >= 3)) lines(); } }, 'pulse'); K.push({ n: 0, b, c, pos: pos(n) }); }); };
    const lines = async () => { st = 3; A.hint('等一等，線慢慢跑出來了。'); K.forEach(k => { $('.ln', k.c).innerHTML = `<path d="M60 130 H120" stroke="#e5506a" stroke-width="9"/><path class="b" d="M60 184 H120" stroke="#e5506a" stroke-width="9"/>`; const [a, b] = $$('.ln path', k.c); a.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900 / KIT.fast, fill: 'both' }); b.animate([{ opacity: 0 }, { opacity: 0, offset: .5 }, { opacity: k.pos ? 1 : 0 }], { duration: 2200 / KIT.fast, fill: 'both' }); }); await A.wait(2400); A.done(); };
    A.next = () => { if (st === 0) { const o = []; for (let i = 0; i <= 14; i++) o.push([aim[0] + Math.cos(i * .5) * 26, aim[1] + Math.sin(i * .5) * 26]); return t.to(...o); } if (st === 1) return t.to([250, 440]); const k = K.find(k => k.n < 3); return k && st === 2 ? { p: [k.b.mid] } : null; };
  };

  // 視力:她轉字卡的方向,看病人指得對不對
  EX.vision = (A, X) => {
    const far = yes(X.txt, /遠的字看不清楚/) || /遠的字看不清楚/.test(X.txt), D = [[1, 0], [0, 1], [-1, 0], [0, -1]]; let i = 0, busy = 0, st = 0, L; const SZ = [250, 150, 78];
    const F = body(A, X, { w: 330, x: 260, y: 360, p: {}, c: [80, 100] }), cov = A.pic(svg(80, 160, '<path d="M40 84 V154" stroke-width="16"/><circle cx="40" cy="42" r="37" fill="#5a5450"/>', 4), F.at(80 - CLA.eyeX(X.npc), 0)[0] - 42, F.at(0, CLA.eyeY(X.npc))[1] - 44, 84, 168); cov.style.zIndex = 4;
    A.pic(svg(360, 400, '<rect x="4" y="4" width="352" height="392" rx="22" fill="#fff"/>', 5), 580, 180, 360, 400); const cd = A.pic(svg(100, 100, '<path d="M88 26 A44 44 0 1 0 88 74 L70 62 A22 22 0 1 1 70 38Z" fill="#33241a" stroke="none"/>'), 635, 255, 250, 250, 'mv'), ans = A.pic('', 330, 170, 120, 120), pad = A.pic('', 580, 180, 360, 400, 'hot'); let sx, sy; const draw = r => { cd.style.transform = `scale(${SZ[Math.min(i, 2)] / 250}) rotate(${r}deg)`; }; draw(0); A.hint('在字卡上滑一下，決定缺口朝哪一邊，看他指得對不對。');
    drag(pad, { down: (x, y) => { if (busy || st) return false; sx = x; sy = y; }, up: async (x, y) => { const dx = x - sx, dy = y - sy; if (Math.hypot(dx, dy) < 30) return; busy = 1; const k = Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 0 : 2 : dy > 0 ? 1 : 3; SND.pop(); draw(k * 90); const bad = far && i > 0, r = bad ? (k + 1) % 4 : k; await A.wait(600); ans.innerHTML = CLA.i64(`<circle cx="32" cy="32" r="29" fill="#fff"/><g transform="rotate(${r * 90} 32 32)"><path d="M14 32 H48 M36 18 L50 32 L36 46" stroke="${bad ? '#e5a05c' : '#5fb872'}" stroke-width="7"/></g>`); F.set(bad ? { mood: 'sick' } : { mood: 'happy' }); bad ? SND.soft() : SND.coin(); await A.wait(900); ans.innerHTML = ''; F.set({}); if (++i > 2) { if (!far) return A.done(); st = 1; A.hint('把鏡片放到他眼前，再看一次。'); L = A.tool({ ic: svg(100, 100, '<circle cx="50" cy="50" r="42" fill="#d8f0fa" fill-opacity=".7"/><path d="M26 40 q10 -14 24 -14" stroke="#fff" stroke-width="7"/>', 7), x: 460, y: 470, w: 120, h: 120, up: (x, y) => { const p = F.at(80 + CLA.eyeX(X.npc), CLA.eyeY(X.npc)); if (!near(x, y, p, 60)) return; L.put(...p); L.lock(); F.set({ mood: 'wow' }); A.done(); return 1; } }); } else draw(0); busy = 0; } });
    A.next = () => st ? L.to(F.at(80 + CLA.eyeX(X.npc), CLA.eyeY(X.npc))) : busy ? null : { p: [[760, 380], [760 + D[i % 4][0] * 110, 380 + D[i % 4][1] * 110]] };
  };

  // 吹氣:按住吸氣、放開吹出去;球能升多高看這位病人
  EX.breath = (A, X) => {
    const low = yes(X.txt, /比平常少/), hyd = /氫氣/.test(X.txt), up = yes(X.txt, /升高/), F = body(A, X, { w: 400, x: 300, y: 390 }); let n = 0, q = 0, b = 0, v = 0, st = 0, puffB; A.hint('按住，請他慢慢吸氣；放開，讓他用力吹！');
    A.pic(svg(180, 460, '<path d="M50 10 H150 V400 H50Z" fill="#eaf8ff"/><path d="M50 400 H150 V440 H50Z" fill="#8fc6e8"/><path d="M50 420 Q10 420 2 380" stroke-width="12"/><g stroke="#8fb8cc"><path d="M124 60 H150 M124 130 H150 M124 200 H150 M124 270 H150 M124 340 H150"/></g>', 5), 700, 150, 180, 460); const ball = A.pic(CLA.i64(`<circle cx="32" cy="32" r="28" fill="${hyd ? '#a8dc9c' : '#ff9a5c'}"/>`), 762, 466, 76, 76); A.pic(svg(260, 60, '<path d="M4 30 H256" stroke-width="22"/><path d="M4 30 H256" stroke="#fff" stroke-width="13"/>'), F.at(80, 98)[0] + 6, F.at(80, 98)[1] - 30, 702 - F.at(80, 98)[0], 60).firstChild.setAttribute('preserveAspectRatio', 'none');
    const zone = A.pic('', 90, 150, 420, 480, 'hot'); let hold = 0; drag(zone, { down: () => { if (A.over || b > 0 || st === 1) return false; hold = 1; q = 0; F.set({ mood: 'wow' }); }, up: () => { hold = 0; if (q < .25) { F.set({}); return; } b = 1; v = q; n++; noise(.7, 0, .09, 1100); F.set({ mood: 'pain' }); } });
    let h = 0; A.loop(dt => { if (hold) { q = Math.min(1, q + dt / 1.1); F.e.style.transform = `scale(${1 + q * .05})`; } else if (b > 0) { b -= dt / 1.3; const mx = (low && st < 2 ? .34 : hyd ? .3 + n * .2 : .92) * (.55 + v * .45); h += (mx - h) * Math.min(1, dt * 7); F.e.style.transform = ''; if (b <= 0) { F.set({}); after(); } } else h *= Math.max(0, 1 - dt * 3); ball.style.transform = `translateY(${-h * 330}px)`; });
    const after = () => { if (low && n === 2 && st === 0) { st = 1; A.hint('請他用吸入藥，再吹一次看看。'); puffB = A.hot(CLA.TREAT.inhaler[0], 540, 520, 110, 110, () => { SND.water(); puffB.remove(); st = 2; A.hint('再按住吸氣，放開吹一次！'); F.set({ mood: 'happy' }); }, 'pulse item'); } else if (n >= 3) { if (hyd) A.pic(CLA.i64(up ? '<path d="M32 54 V12 M14 30 L32 10 L50 30" stroke="#e5706a" stroke-width="8"/>' : '<path d="M10 32 H54" stroke="#7cc08c" stroke-width="8"/>'), 890, 300, 90, 90); A.done(); } };
    A.next = () => b > 0 ? null : st === 1 ? { p: [puffB.mid] } : { p: [[300, 400]], hold: 1300 };
  };

  EX.tooth = (A, X) => {
    const bad = yes(X.txt, /黑洞/), h = CLA.teeth(NPC[X.npc], bad), V = { h, x: 82, y: 160, w: 860, hh: 420 }; A.pic(h, 82, 160, 860, 420); A.hint('用小鏡子，上排、下排都照一照。'); const P = [[200, 270], [512, 280], [830, 270], [830, 460], [512, 460], [279, 458]], s = A.spots(P, 66, () => SND.pop()), t = lens(A, V, { s: 170, z: 1.6, x: 60, y: 540, on: (x, y) => { s.hit(x, y); if (!s.left()) { A.c = [279, 458]; if (bad) A.pic('', 236, 414, 86, 86, 'cl-dot pulse'); A.done(); } } }); A.next = () => t.to(...s.rest());
  };
})();

/* ---------- 檢查(三) ---------- */
(() => {
  const EX = CLN.EX, { yes, body, part, inset, spotOf, ring, near, stay } = CLN;
  const clipP = (h, x, y, w, hh, poly, org) => `<div class="seg" style="position:absolute;inset:0;clip-path:polygon(${poly});transform-origin:${org}">${h}</div>`;
  // 動動看:拖手、腳、脖子,看看能動多少。每種病能動的角度不同,到底了表情會變
  EX.move = (A, X) => {
    const t = X.txt, id = X.id, nk = { meridian: 1, neck: 1, shoulder: 1 }[id], O = nk ? null : spotOf(X); let L = [30, 30], ow = [0, 0], S, hub, hd, k = .16, axis = 0;
    if (id === 'neck') { L = [7, 30]; ow = [1, 0]; } if (id === 'wrist') { L = [6, 6]; ow = [1, 1]; } if (id === 'sprain') { L = [12, 15]; ow = [1, 1]; }      // 病人往右轉,在畫面上是往左
    if (id === 'tetanus') {      // 嘴巴只能張開一點
      A.hint('請他張開嘴巴，輕輕把下巴往下拉。'); const F = body(A, X, { w: 480, y: 380 }), m = F.at(80, 97), mo = A.pic(svg(200, 200, '<path d="M10 14 Q100 -6 190 14 Q190 186 100 190 Q10 186 10 14Z" fill="#8a3f48"/><path d="M40 150 Q100 110 160 150 Q130 186 100 186 Q66 186 40 150Z" fill="#f29a9a"/>', 6), m[0] - 60, m[1] - 14, 120, 120); mo.style.cssText += ';transform-origin:50% 0;transform:scaleY(.1)'; const h = A.pic('', m[0] - 110, m[1] - 60, 220, 190, 'hot'); let o = 0, held = 0; drag(h, { move: (x, y, dx, dy) => { if (A.over) return; o = clamp(o + dy / 160, 0, .26); mo.style.transform = `scaleY(${.1 + o})`; if (o >= .26 && !held) { held = 1; SND.soft(); A.pic(CLA.i64(CLA.zig(10, 40, '#e5706a', 2.6)), m[0] + 120, m[1] - 20, 80, 80); A.c = m; A.done(); } } }); A.next = () => ({ p: [m, [m[0], m[1] + 70]] }); return;
    }
    const I = nk || id === 'backpain' ? null : inset(A, X); let F;
    if (nk || id === 'backpain') {
      A.hint(nk ? '扶著頭，慢慢轉向左邊，再轉向右邊。' : '請他慢慢彎向左邊，再彎向右邊。'); F = body(A, X, { w: 420, c: [80, 110], y: 380, p: { arm: 'down' } }); const nb = NPC[X.npc].kid ? 62 : 51, hs = h => nk ? clipP(h, 0, 0, 0, 0, `-20% ${nb}%,120% ${nb}%,120% 110%,-20% 110%`, '0 0') + clipP(h, 0, 0, 0, 0, `-60% -40%,160% -40%,160% ${nb + 2.4}%,-60% ${nb + 2.4}%`, `50% ${nb + 1}%`) : `<div class="seg" style="position:absolute;inset:0;transform-origin:50% 92%">${h}</div>`;
      const set0 = m => { const h = CLA.patient(X.npc, { id, left: X.left, mood: m, arm: 'down' }); F.e.innerHTML = hs(h); S = $$('.seg', F.e).pop(); S.style.transform = `rotate(${a}deg)`; }; let a = 0; F.face = set0; set0('ok'); hd = F.at(80, nk ? 38 : 90); if (!nk) L = [15, 15];
    } else {
      const V = part(A, X, O.part, { mark: O.mark }), h = V.h, joint = { arm: 'wrist', leg: O.at === 'knee' || O.at === 'shin' ? 'knee' : 'ankle', hand: null, foot: null }[O.part]; let P;
      if (joint === 'wrist') { P = ['-30% -40%,67% -40%,67% 140%,-30% 140%', '64% -60%,140% -60%,140% 160%,64% 160%', '65.5% 50%']; hd = V.at([760, 190]); axis = 1; } else if (joint === 'ankle') { P = ['-30% -30%,130% -30%,130% 74%,-30% 74%', '-30% 71%,130% 71%,130% 140%,-30% 140%', '40% 74%']; hd = V.at([370, 462]); axis = 1; } else if (joint === 'knee') { P = ['-30% -30%,130% -30%,130% 36%,-30% 36%', '-30% 30%,130% 30%,130% 150%,-30% 150%', '42% 33%']; hd = V.at([230, 400]); L = [24, 24]; } else { P = ['-30% 48%,130% 48%,130% 140%,-30% 140%', '-30% -40%,130% -40%,130% 51%,-30% 51%', '48% 50%']; hd = V.at([210, 130]); L = [12, 12]; }
      V.e.innerHTML = clipP(h, 0, 0, 0, 0, P[0], '0 0') + clipP(h, 0, 0, 0, 0, P[1], P[2]); S = $$('.seg', V.e)[1]; A.hint(axis ? '扶著他，慢慢往上、再往下動一動。' : '扶著他，慢慢往左、再往右動一動。');
    }
    hub = A.pic(svg(80, 80, `<circle cx="40" cy="40" r="35" fill="#fff" fill-opacity=".75"/><path d="${axis ? 'M40 14 V66 M28 26 L40 14 L52 26 M28 54 L40 66 L52 54' : 'M14 40 H66 M26 28 L14 40 L26 52 M54 28 L66 40 L54 52'}" stroke="#5a8ab0" stroke-width="6"/>`, 4), hd[0] - 45, hd[1] - 45, 90, 90, 'hot'); let a = 0, got = [0, 0], md = ''; const mood = m => { if (m === md) return; md = m; if (I) I.set(m); else if (F.face) { const s = S.style.transform; F.face(m); S.style.transform = s; } };
    drag(hub, { move: (x, y, dx, dy) => { if (A.over) return; a = clamp(a + (axis ? dy : dx) * k, -L[0], L[1]); S.style.transform = `rotate(${a}deg)`; hub.style.transform = axis ? `translateY(${a * 3}px)` : `translateX(${a * (nk ? 5 : 4)}px)`; const lo = a <= -L[0] + .3, hi = a >= L[1] - .3; mood(lo && ow[0] || hi && ow[1] ? 'pain' : 'ok'); if (lo && !got[0]) { got[0] = 1; ow[0] ? SND.no() : SND.pop(); } if (hi && !got[1]) { got[1] = 1; ow[1] ? SND.no() : SND.pop(); } if (got[0] && got[1]) { A.c = hd; A.done(); } } });
    A.next = () => { const d = got[0] ? 1 : -1, q = (axis ? 3 : nk ? 5 : 4) * a, p = [hd[0] + (axis ? 0 : q), hd[1] + (axis ? q : 0)], n = (d < 0 ? a + L[0] : L[1] - a) / k + 20; return { p: [p, [p[0] + (axis ? 0 : d * n), p[1] + (axis ? d * n : 0)]] }; };
  };

  // 看平衡:眼睛跟著星星,再單腳站
  EX.balance = (A, X) => {
    const slow = yes(X.txt, /比較慢|不太穩/) || /不太穩/.test(X.txt); A.hint('慢慢移動星星，看他的眼睛有沒有跟上。'); const V = A.pic(CLA.eyesBig(NPC[X.npc], {}), 162, 150, 700, 293); V.firstChild.style.cssText += ';border-radius:60px;overflow:hidden'; const ir = $$('.iris', V); let gx = 0, gy = 0, ex = 0, ey = 0;
    const P = [[180, 540], [844, 540], [512, 480]], R = P.map(p => ring(A, ...p, 40)), s = A.spots(P, 52, (q, i) => { R[i].remove(); SND.bell(); }); const t = A.tool({ ic: CLA.EXAM.balance[0], x: 462, y: 560, w: 100, h: 100, tip: [.5, .36], stay: 1, on: (x, y) => { gx = clamp((x - 512) / 5, -76, 76); gy = clamp((y - 420) / 5, -30, 46); s.hit(x, y); if (!s.left()) two(); } });
    A.loop(dt => { const k = Math.min(1, dt * (slow ? 2.2 : 12)); ex += (gx - ex) * k; ey += (gy - ey) * k; ir.forEach(e => e.setAttribute('transform', `translate(${ex.toFixed(1)} ${ey.toFixed(1)})`)); });
    let st = 0; const two = async () => { st = 1; t.gone(); if (!/站|走路/.test(X.txt)) { await A.wait(300); return A.done(); } A.hint(/單腳/.test(X.txt) ? '再請他單腳站站看。' : '再請他站站看。'); /* 資料沒寫要站的(像被蛇咬、中暑)就不叫他站 */ V.remove(); const F = body(A, X, { w: 330, c: [80, 110], y: 390, p: { mood: slow ? 'wow' : 'ok', arm: 'up' } }); F.e.before(A.pic(svg(300, 40, '<ellipse cx="150" cy="20" rx="146" ry="17" fill="#b8dcd0"/>', 3), 362, F.at(80, 208)[1] - 20, 300, 40)); F.e.style.transformOrigin = '50% 95%'; const a = slow ? 12 : 2; F.e.animate([0, -a, a * .8, -a * .7, a, 0].map(d => ({ transform: `rotate(${d}deg) translateY(${/單腳/.test(X.txt) ? -14 : 0}px)` })), { duration: 1800 / KIT.fast }); await A.wait(1800); A.done(); }; A.next = () => st ? null : t.to(...s.rest());
  };

  // 看標籤:用手指把瓶子(便當盒)轉到後面
  EX.label = (A, X) => {
    const box = /便當/.test(X.txt), W = box ? 460 : 300, x = 512 - W / 2, tx = X.txt.includes('：') ? X.txt.split('：')[1] : X.txt; A.hint('用手指把它轉一圈，找找看標籤寫什麼。'); const sh = f => box ? svg(460, 380, `<rect x="6" y="40" width="448" height="300" rx="34" fill="${f ? '#fbe6c4' : '#e5806c'}"/><path d="M6 100 H454" stroke-width="4"/>${f ? '' : '<rect x="120" y="150" width="220" height="130" rx="20" fill="#fff"/><path d="M160 240 q30 -60 66 -20 q30 -50 70 20" stroke="#7cc05c" stroke-width="8"/>'}`, 5) : svg(300, 480, `<path d="M112 10 H188 V70 Q280 100 280 170 V460 H20 V170 Q20 100 112 70Z" fill="${f ? '#ffe0a8' : '#ffd08a'}"/><path d="M106 6 H194 V46 H106Z" fill="#6fa8c8"/>${f ? '' : `<rect x="20" y="210" width="260" height="170" fill="#fff"/>${CLA.items.fruit.replace('width="100%" height="100%"', 'x="90" y="232" width="120" height="120"')}`}`, 5);
    const H = box ? 380 : 480, e = A.pic(`<div class="r3" style="position:absolute;inset:0;transform-style:preserve-3d"><div style="position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden">${sh(0)}</div><div style="position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;transform:rotateY(180deg)">${sh(1)}<div class="cl-tag b" style="position:absolute;left:${box ? 40 : 14}px;right:${box ? 40 : 14}px;top:${box ? 130 : 190}px;padding:14px 8px;font-size:27px">${zh(tx)}</div></div></div>`, x, 400 - H / 2, W, H, 'hot'); e.style.perspective = '1200px'; let a = 0; const r = $('.r3', e); drag(e, { move: (px, y, dx) => { if (A.over) return; a += dx * .62; r.style.transform = `rotateY(${a}deg)`; if (Math.abs(a) >= 165) { r.style.transition = 'transform .3s'; r.style.transform = 'rotateY(180deg)'; A.done(); } }, up: () => { if (!A.over && Math.abs(a) < 30) { a = 0; r.style.transform = ''; } } }); A.next = () => ({ p: [[x + 40, 400], [x + 340, 400]] });
  };

  // 過敏檢查:把小滴(貼片)放在手臂上,等一下,有反應的地方會紅起來
  EX.atest = (A, X) => {
    const tx = X.txt, hit = yes(tx, /反應/) ? /塵蟎/.test(tx) ? 'mite' : /蝦/.test(tx) ? 'shrimp' : /鎳/.test(tx) ? 'nickel' : '' : '', base = /鎳/.test(tx) ? ['nickel', 'flower', 'towel1', 'ring'] : ['mite', 'shrimp', 'milk', 'egg'], K = shuf(base), V = part(A, X, 'arm', { mark: X.id === 'contact' ? 'contact' : 0 }), S = [[250, 160], [335, 210], [420, 158], [505, 208]].map(p => V.at(p)), R = S.map(p => ring(A, ...p, 34)), used = [0, 0, 0, 0]; let n = 0; A.hint('把四種小貼片，貼到手臂的圓圈裡。');
    const T4 = K.map((k, i) => { const t = A.tool({ ic: `<div class="item" style="width:104px;height:104px;border-radius:50%;padding:18px">${CLA.items[k]}</div>`, x: 240 + i * 142, y: 560, w: 104, h: 104, up: (x, y) => { const j = S.findIndex((p, q) => !used[q] && near(x, y, p, 50)); if (j < 0) return; used[j] = 1; t.gone(); R[j].remove(); SND.pop(); A.pic(`<div class="item" style="width:68px;height:68px;border-radius:50%;padding:11px">${CLA.items[k]}</div>`, S[j][0] - 34, S[j][1] - 34, 68, 68, 'pt' + k); if (++n === 4) grow(); return 1; } }); return t; });
    const grow = async () => { A.hint('等一等，看哪裡有反應。'); const c = A.pic(CLA.ASK.start[0], 462, 540, 100, 100, 'pulse'); await A.wait(1200); c.remove(); if (hit) { const e = $('.pt' + hit, A.el), b = boxOf(e), r = A.pic(svg(140, 140, '<circle cx="70" cy="70" r="60" fill="#f07a70" opacity=".6" stroke="#e5605c"/>'), b.x + 34 - 70, b.y + 34 - 70, 140, 140); e.style.zIndex = 3; r.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], 600); A.c = [b.x + 34, b.y + 34]; } A.done(); };
    A.next = () => { const i = T4.findIndex(t => !t.off), j = used.indexOf(0); return i >= 0 && j >= 0 ? T4[i].to(S[j]) : null; };
  };

  // 望聞問切:看舌頭、把脈
  EX.tcm = (A, X) => {
    A.hint('先請他伸出舌頭看一看，點一下嘴巴。'); const F = body(A, X, { w: 440, y: 370, p: { mood: 'ok' } }), m = F.at(80, X.npc === 'frog' ? 86 : 97); let st = 0, t, aim; const h = A.hot('', m[0] - 60, m[1] - 50, 120, 100, async () => { if (st) return; st = 1; SND.pop(); F.set({ mood: 'happy' }); A.pic(svg(80, 90, '<path d="M8 6 H72 V50 Q72 84 40 84 Q8 84 8 50Z" fill="#f29a9a"/><path d="M40 10 V58" opacity=".5"/>', 4), m[0] - 32, m[1] + 2, 64, 74).animate([{ transform: 'scaleY(0)', transformOrigin: '50% 0' }, { transform: 'none', transformOrigin: '50% 0' }], 260); await A.wait(1000); F.e.style.opacity = 0; $$('.cl-p', A.el).forEach(e => { if (e !== F.e) e.style.display = 'none'; }); pulse(); }, 'cl-dot pulse');
    const pulse = () => { st = 2; const V = part(A, X, 'arm', { v: [62, 280, 1] }); aim = V.at([540, 160]); A.hint('三根手指輕輕放在手腕上，停一下，感覺脈搏。'); ring(A, ...aim, 46); const w = A.pic(svg(360, 90, '<path class="pw" d="M0 45 H60 L74 20 L88 66 L98 45 H160 L174 20 L188 66 L198 45 H260 L274 20 L288 66 L298 45 H360" stroke="#e5706a" stroke-width="5"/>'), 332, 150, 360, 90); w.style.opacity = .15; t = A.tool({ ic: svg(150, 160, '<path d="M14 6 H140 V60 Q136 90 128 96 V140 Q114 160 102 140 V100 H94 V146 Q80 164 66 146 V100 H58 V138 Q44 156 32 138 V90 Q12 80 14 6Z" fill="#fff"/>', 5), x: 780, y: 480, w: 140, h: 150, tip: [.52, .9] }); let s = 0, b = 0; A.loop(dt => { if (A.over) return; if (near(...t.tip(), aim, 48)) { s += dt; w.style.opacity = 1; b -= dt; if (b < 0) { b = .75; tone(76, .12, 'sine', 0, .3); t.e.classList.add('pulse'); } if (s > 2) { A.c = aim; A.done(); } } else { s = 0; w.style.opacity = .15; t.e.classList.remove('pulse'); } }); };
    A.next = () => st === 0 ? { p: [h.mid] } : st === 2 ? { ...t.to(aim), hold: 2300 } : null;
  };
})();

/* ---------- 治療(一):休息、吃喝、用藥、避開 ----------
   X.k 這個動作;A.val 會留在病人身上(石膏、眼鏡、口罩、OK 繃…) */
(() => {
  const TR = CLN.TR, { body, part, inset, spotOf, ring, near, stay } = CLN, I = CLA.items, i64 = CLA.i64;
  const COL = ['#f7b8b0', '#ffd98a', '#a8dcc8', '#a8d0f0', '#c8b8e8']; CLN.COL = COL; const sw = c => svg(48, 48, `<circle cx="24" cy="24" r="19" fill="${c}"/>`); CLN.swc = sw;
  const mouthAt = (F, X) => F.at(80, X.npc === 'frog' ? 86 : 97);
  const sip = (A, F, p) => { SND.water(); tone(300, .1, 'sine', .15, .1, 200); F.set({ mood: 'happy' }); A.heart(p[0], p[1] - 90); };

  TR.rest = (A, X) => {
    if (X.id === 'motion') {
      A.hint('到安全的休息站了，先把書收起來。');
      const view = '<rect x="4" y="4" width="512" height="312" rx="22" fill="#d8eef4"/><path d="M5 232Q118 86 242 233Q360 74 515 217V315H5Z" fill="#adc99a"/><path d="M5 248Q255 198 515 254V315H5Z" fill="#abaaa1"/><path d="M10 275H510" stroke="#fff3bd" stroke-width="6" stroke-dasharray="25 24"/>';
      A.pic(svg(520,320,view,5),420,166,520,320);
      const patient = body(A,X,{w:290,x:240,y:370,p:{mood:'sick'}});
      const book = A.pic(I.book,160,470,125,112,'hot');
      const window = A.pic(svg(520,320,'<rect x="4" y="4" width="512" height="312" rx="22" fill="#a8c7d5" opacity=".92"/><path d="M80 42l99 65m62-63 111 71" stroke="#ebf6f6" stroke-width="7"/>',5),420,166,520,320,'hot');
      let read = true, open = 0;
      tap(book, () => { if (!read) return; read = false; book.remove(); A.hint('往下拉開車窗，看看遠遠的山。'); SND.pop(); });
      drag(window,{
        down: () => !read && !A.over,
        move(x,y,dx,dy) {
          open = clamp(open + dy,0,220);
          window.style.clipPath = `inset(${open/3.2}% 0 0)`;
          if (open < 210) return;
          patient.set({mood:'happy'}); A.c = [670,310]; A.done();
        }
      });
      A.next = () => read ? {p:[[220,520]]} : {p:[[680,230],[680,470]]};
      return;
    }
    if (X.id === 'myopia' || X.id === 'dryeye') {      // 用眼休息
      A.hint('先把書合起來。'); A.pic(svg(520, 330, '<rect x="6" y="6" width="508" height="318" rx="14" fill="#cdeefa"/><path d="M6 220 Q120 120 240 200 T514 170 V324 H6Z" fill="#b8dc9c" stroke="none"/><path d="M330 200 L390 110 L450 200Z" fill="#a8c4d8"/><rect x="6" y="6" width="508" height="318" rx="14"/>', 6), 420, 140, 520, 330); const cu = A.pic(svg(520, 330, `<path d="M4 4 H516 V326 H4Z" fill="#f7c8b8"/>${[60, 130, 200, 270, 340, 410, 470].map(x => `<path d="M${x} 6 Q${x + 12} 160 ${x} 322" stroke-width="3"/>`).join('')}`, 6), 420, 140, 520, 330, 'hot'), F = body(A, X, { w: 300, x: 220, y: 330, c: [80, 100] }), bk = A.pic(I.book, 130, 440, 180, 150, 'hot'); let st = 0, d = 0; tap(bk, () => { if (st) return; st = 1; SND.pop(); bk.style.transform = 'scale(.6) rotate(-90deg)'; bk.classList.add('mv'); A.hint('拉開窗簾，讓他看看遠遠的山。'); }); drag(cu, { down: () => st === 1, move: (x, y, dx) => { d = clamp(d + dx, 0, 460); cu.style.transform = `translateX(${d}px) scaleX(${1 - d / 520})`; cu.style.transformOrigin = '100% 50%'; if (d >= 380 && st === 1) { st = 2; cu.style.pointerEvents = 'none'; F.set({ mood: 'happy' }); A.c = [660, 300]; A.done(); } } }); A.next = () => st ? { p: [[450 + d, 300], [900, 300]] } : { p: [[220, 515]] }; return;
    }
    A.hint('幫他蓋好被子。'); A.pic(svg(1000, 420, CLA.bed('#fff')), 12, 250, 1000, 420); const F = body(A, X, { w: 330, x: 215, y: 330 }); F.e.style.clipPath = 'polygon(-40% -40%,140% -40%,140% 54%,-40% 54%)'; F.e.style.transform = 'rotate(-6deg)'; const bl = A.pic('', 610, 350, 700, 300, 'hot'), S = A.swatch([...COL], sw, c => { bl.innerHTML = svg(700, 300, `<path d="M10 40 Q350 -20 690 40 V280 Q350 312 10 280Z" fill="${c}"/><path d="M10 40 Q60 26 100 20 V288 Q50 286 10 280Z" fill="#fff"/>${[180, 300, 420, 540].map((x, i) => decoPic(['star', 'heart', 'flower', 'leaf'][COL.indexOf(c) % 4], '#fff', x, i % 2 ? 200 : 110, 2.6)).join('')}`, 5); }); let d = 0, st = 0; const lp = A.pic(i64('<path d="M14 34 L24 8 H40 L50 34Z" fill="#ffe48a"/><path d="M32 34 V56 M18 58 H46"/>'), 830, 150, 130, 130, 'hot'), dark = A.pic('', 0, 0, 1024, 768); dark.style.cssText += ';background:#2c3a66;opacity:0;pointer-events:none;transition:opacity .8s'; lp.style.zIndex = 3;
    drag(bl, { down: () => !st, move: (x, y, dx) => { d = clamp(d + dx, -360, 0); bl.style.transform = `translateX(${d}px)`; if (d <= -330 && !st) { st = 1; SND.rub(); F.set({ mood: 'happy' }); A.hint('最後把燈關小，讓他好好睡。'); lp.classList.add('pulse'); } } }); tap(lp, () => { if (st !== 1) return; st = 2; SND.soft(); dark.style.opacity = .42; F.set({ mood: 'sleep' }); A.c = [215, 260]; [0, .5].forEach(a => tone(392, .5, 'sine', a, .05)); A.done(); }); A.next = () => st ? { p: [[895, 215]] } : { p: [[700 + d, 480], [340, 480]] };
  };

  TR.water = (A, X) => {
    A.hint('把水倒進杯子裡，想倒多少都可以。'); const F = body(A, X, { w: 360, x: 250, y: 330, c: [80, 80] }), cp = A.pic('', 560, 440, 130, 160); let lv = 0, st = 0, t; const draw = c => { cp.innerHTML = `${svg(130, 160, '<path d="M8 6 H122 L108 154 H22Z" fill="#fff"/>', 5)}<div style="position:absolute;inset:0;clip-path:polygon(9% 6%,91% 6%,81% 94%,19% 94%)"><i class="lv" style="position:absolute;inset:0;background:#a8dcf5;transform:translateY(${100 - lv * 90}%)"></i></div><div style="position:absolute;inset:0">${svg(130, 160, `<path d="M8 6 H122 L108 154 H22Z"/>${decoPic('star', c, 65, 100, 3)}`, 5)}</div>`; }, S = A.swatch(COL, sw, c => { if (!st) draw(c); });
    const jug = A.tool({ ic: `<div class="jg" style="width:100%;height:100%;transition:transform .2s">${svg(150, 170, '<path d="M26 14 H112 L120 30 V150 Q72 166 22 150 V30Z" fill="#eaf8ff"/><path d="M24 70 H118 V150 Q72 164 24 150Z" fill="#a8dcf5" stroke="none"/><path d="M118 50 Q148 60 144 90 Q140 116 118 118" stroke-width="9"/><path d="M26 14 L8 26 L22 40"/>', 5)}</div>`, x: 790, y: 380, w: 150, h: 170, tip: [.05, .15] }), str = A.pic('', 610, 330, 14, 200); str.style.cssText += ';background:#a8dcf5;border-radius:8px;display:none'; let on = 0;
    A.loop(dt => { if (st) return; const [x, y] = jug.tip(), h = jug.e.classList.contains('held'), n = h && x > 555 && x < 700 && y < 450 && y > 170; if (n !== !!on) { on = n ? 1 : 0; $('.jg', jug.e).style.transform = n ? 'rotate(-38deg)' : ''; str.style.display = n ? 'block' : 'none'; } if (n) { str.style.left = x - 4 + 'px'; str.style.top = y + 10 + 'px'; str.style.height = Math.max(10, 590 - lv * 130 - y) + 'px'; lv = Math.min(1, lv + dt / 1.7); $('.lv', cp).style.transform = `translateY(${100 - lv * 90}%)`; if (Math.random() < .15) SND.water(); } if ((lv >= 1 || (lv > .3 && !h))) { st = 1; str.style.display = 'none'; jug.gone(); S.hide(); A.hint('拿給他喝，小口慢慢喝。'); const html = cp.innerHTML; cp.remove(); t = A.tool({ ic: html, x: 560, y: 440, w: 130, h: 160, tip: [.2, .1] }); drink(t, .9); } });
    const drink = (t, k) => { let s = 0, q = 0; A.loop(dt => { if (A.over) return; const p = mouthAt(F, X), n = near(...t.tip(), p, 60); if (n) { s += dt; if (s > .55) { s = 0; q++; sip(A, F, p); lv *= .55; const e = $('.lv', t.e); if (e) e.style.transform = `translateY(${100 - lv * 90}%)`; if (q >= 3) { A.c = p; A.done(); } } } }); }; A.next = () => st ? { ...t.to(mouthAt(F, X)), hold: 2000 } : { ...jug.to([620, 300]), hold: 1200 };
  };

  // 電解質水:用湯匙一小口一小口餵
  TR.ors = (A, X) => {
    A.hint('用湯匙舀一點，再慢慢餵他。'); const F = body(A, X, { w: 400, x: 330, y: 350, c: [80, 80] }), b = [760, 540]; A.pic(svg(220, 150, '<path d="M8 20 H212 Q208 146 110 146 Q12 146 8 20Z" fill="#fff"/><ellipse cx="110" cy="22" rx="102" ry="16" fill="#ffe89a"/><path d="M96 74 H124 M110 60 V88" stroke="#7cc08c" stroke-width="8"/>', 5), 650, 500, 220, 150); let full = 0, n = 0; const t = A.tool({ ic: `<div>${svg(210, 60, '<path d="M60 30 H204" stroke-width="16"/><path d="M60 30 H204" stroke="#d8e4ea" stroke-width="8"/><ellipse cx="36" cy="30" rx="32" ry="21" fill="#d8e4ea"/><ellipse class="sp" cx="36" cy="28" rx="23" ry="13" fill="#ffe89a" stroke="none" opacity="0"/>', 4)}</div>`, x: 760, y: 400, w: 210, h: 60, tip: [.17, .5], stay: 1, on: (x, y) => { const p = mouthAt(F, X); if (!full && near(x, y, [760, 530], 74)) { full = 1; $('.sp', t.e).setAttribute('opacity', 1); SND.water(); F.set({ mood: 'wow' }); } else if (full && near(x, y, p, 48)) { full = 0; n++; $('.sp', t.e).setAttribute('opacity', 0); sip(A, F, p); if (n >= 3) { A.c = p; A.done(); } } } }); A.next = () => full ? t.to(mouthAt(F, X)) : t.to([760, 530]);
  };

  // 調整飲食:照下面那句話,選適合的放到盤子上(擺哪裡都可以)
  const FOOD = { gastro: ['porridge toast small', 'fried chili cake'], gastritis: ['porridge veg small', 'chili sour fried'], gerd: ['small veg', 'huge night'], lactose: ['milk0 fruit', 'milk ice'], gas: ['slow porridge', 'soda'], constip: ['veg fruit bread', 'candy chips'], tooth: ['veg egg warm', 'candy soda cake'], mouthsore: ['porridge pudding egg','sour chips chili'], entero: ['pudding ice', 'hot chips chili'], anemia: ['meat bean veg', 'candy soda'], t1d: ['porridge veg egg fruit meat', ''], foodpoi: ['porridge toast', 'fried chili cake'] };
  const FN = { porridge: '稀飯', toast: '吐司', small: '一小份', fried: '炸雞', chili: '辣椒', cake: '蛋糕', veg: '青菜', sour: '酸酸的', huge: '一大份', night: '宵夜', milk0: '無乳糖牛奶', fruit: '水果', milk: '牛奶', ice: '冰淇淋', slow: '慢慢吃', soda: '汽水', bread: '全穀麵包', candy: '糖果', chips: '洋芋片', egg: '蛋', warm: '開水', pudding: '布丁', hot: '熱湯', meat: '瘦肉', bean: '豆子' };
  TR.food = (A, X) => {
    const D = FOOD[X.id] || ['porridge veg', 'fried'], ok = D[0].split(' '), no = D[1].split(' ').filter(Boolean), need = Math.min(3, ok.length), L = shuf([...ok, ...no]); A.hint(X.id === 't1d' ? '和營養師一起，挑三樣放到盤子上。' : '看下面那句話，挑適合的放到盤子上。'); A.pic(svg(420, 260, '<ellipse cx="210" cy="140" rx="204" ry="112" fill="#fff"/><ellipse cx="210" cy="132" rx="150" ry="76" fill="#f3ead6" stroke-width="3"/>', 5), 560, 390, 420, 260); const F = body(A, X, { w: 300, x: 190, y: 420, c: [80, 80] }); let n = 0;
    const T6 = L.map((k, i) => { const t = A.tool({ ic: `<div class="item" style="width:112px;height:128px;padding:6px 8px"><div style="width:76px;height:76px;margin:0 auto">${I[k]}</div><div class="cl-tag" style="white-space:nowrap;margin:0 -10px;font-size:${ZY_ON && FN[k].length > 3 ? 18 : 20}px">${zh(FN[k])}</div></div>`, x: 512 - L.length * 62 + i * 124, y: 146, w: 112, h: 128, up: (x, y) => { if (!near(x, y, [770, 520], 190)) return; if (no.includes(k)) { SND.soft(); F.set({ mood: 'sad' }); A.hint('這個先不要，再看看下面那句話。'); return; } t.gone(); SND.pop(); A.pic(I[k], x - 48, y - 48, 96, 96); F.set({ mood: 'happy' }); n++; if (n >= need) { A.c = [770, 510]; A.done(); } return 1; } }); t.k = k; return t; }); A.next = () => { const t = T6.find(t => !t.off && ok.includes(t.k)); return t && t.to([690 + n * 80, 510 - (n % 2) * 30]); };
  };

  TR.med = (A, X) => {
    A.hint('把醫師開的藥交給他。'); const F = body(A, X, { w: 420, x: 350, y: 350, c: [80, 80] }); let st = 0, t; const bag = A.pic('', 800, 170, 130, 160); A.swatch(['#a8d0f0', '#f7b8b0', '#c8b8e8', '#ffd98a'], sw, c => { bag.innerHTML = svg(130, 160, `<path d="M8 20 H122 V154 H8Z" fill="#fff"/><path d="M8 20 L20 6 H110 L122 20Z" fill="${c}"/><rect x="24" y="44" width="82" height="50" rx="8" fill="${c}"/>${decoPic('heart', '#fff', 65, 70, 2.4)}<path d="M26 112 H104 M26 130 H84" stroke="#c9b48a" stroke-width="5"/>`, 5); });
    const give1 = (ic, w, h, next) => { t = A.tool({ ic, x: 790, y: 440, w, h, tip: [.3, .3] }); const me = t; stay(A, t, () => me.off ? null : mouthAt(F, X), 60, .3, () => { me.gone(); sip(A, F, mouthAt(F, X)); next(); }); };
    give1(i64('<path d="M10 22 H54 L48 56 H16Z" fill="#fff"/><g transform="translate(32 26) rotate(-20)"><rect x="-13" y="-7" width="26" height="14" rx="7" fill="#fff"/><path d="M0 -7 H6 A7 7 0 0 1 6 7 H0Z" fill="#8fc6e8"/></g>'), 130, 130, () => { st = 1; A.hint('再喝一點水，把藥吞下去。'); give1(CLA.TREAT.water[0], 130, 130, () => { A.c = mouthAt(F, X); A.done(); }); }); A.next = () => t.off ? null : { ...t.to(mouthAt(F, X)), hold: 600 };
  };
  // 抗生素:照時間、一格一格吃完,不能中間停。用手指照順序滑過去
  TR.antibio = (A, X) => {
    const F = body(A, X, { w: 300, x: 180, y: 380, c: [80, 80] }), N = 10; A.hint('照順序一格一格打開，全部吃完。'); A.pic(svg(620, 330, '<rect x="5" y="5" width="610" height="320" rx="34" fill="#a8dcc8"/>', 5), 372, 210, 620, 330); let k = 0; const P = [], B = []; for (let i = 0; i < N; i++) { const x = 398 + (i % 5) * 116, y = 236 + Math.floor(i / 5) * 148; P.push([x + 52, y + 62]); B.push(A.pic(`${svg(104, 126, `<rect x="4" y="4" width="96" height="118" rx="16" fill="#fff"/><g transform="translate(52 76) rotate(-30)" class="pl"><rect x="-22" y="-11" width="44" height="22" rx="11" fill="#fff"/><path d="M0 -11 H11 A11 11 0 0 1 11 11 H0Z" fill="#8fc87c"/></g>`, 4)}<div style="position:absolute;left:32px;top:10px;width:38px;height:38px">${i % 2 ? ICN.moon : i64('<circle cx="32" cy="32" r="14" fill="#ffd24d"/><path d="M32 4 V11 M32 53 V60 M4 32 H11 M53 32 H60 M12 12 L17 17 M47 47 L52 52 M52 12 L47 17 M17 47 L12 52" stroke-width="5"/>')}</div>`, x, y, 104, 126)); }
    const mark = A.pic('', P[0][0] - 58, P[0][1] - 70, 116, 140, 'cl-dot pulse'); mark.style.borderRadius = '22px'; const pad = A.pic('', 372, 210, 620, 330, 'hot'), eat = (x, y) => { if (A.over || Math.abs(x - P[k][0]) > 56 || Math.abs(y - P[k][1]) > 66) return; $('.pl', B[k]).style.display = 'none'; A.pic(ICN.ok, P[k][0] - 24, P[k][1] - 8, 48, 48); SND.pop(); tone(500 + k * 40, .1); k++; if (k >= N) { mark.remove(); F.set({ mood: 'happy' }); A.c = [680, 370]; A.done(); } else { mark.style.left = P[k][0] - 58 + 'px'; mark.style.top = P[k][1] - 70 + 'px'; if (k === 5) F.set({ mood: 'ok' }); } }; drag(pad, { down: eat, move: eat }); A.next = () => ({ p: P.slice(k).length > 1 ? P.slice(k) : [P[k]] });
  };

  // 擦藥膏:手指塗到哪,藥就薄薄地留在哪
  const RG = [[0, 0], [-44, -16], [44, 14], [-20, 26], [24, -26]];
  TR.ointment = (A, X) => {
    const O = spotOf(X), V = part(A, X, O.part, { mark: O.mark }), c = V.at(O.at), wide = X.id === 'eczema' ? 1.5 : X.id === 'tinea' ? 0 : X.id === 'contact' ? 0 : 1, G = X.id === 'tinea' ? [[-103, -6], [-35, -20], [35, -20], [98, -6]] : X.id === 'contact' ? [[0, -50], [0, -18], [0, 18], [0, 50]] : RG.map(p => [p[0] * wide, p[1] * wide]); A.hint('沾一點藥膏，薄薄地塗在紅紅的地方。'); const L = A.pic(svg(1024, 768, '<g class="ps" stroke="#fffdf0" stroke-width="26" opacity=".72"></g>'), 0, 0, 1024, 768); L.style.pointerEvents = 'none'; const sp = A.spots(G.map(p => [c[0] + p[0], c[1] + p[1]]), 24, () => SND.rub()), mk = $('.mk', V.e); let pt;
    const t = A.tool({ ic: svg(150, 150, '<path d="M30 120 L134 16" stroke-width="17"/><path d="M30 120 L134 16" stroke="#e8f0f4" stroke-width="9"/><ellipse cx="24" cy="126" rx="21" ry="16" fill="#fffdf0" transform="rotate(-45 24 126)"/>', 4), x: 800, y: 420, w: 140, h: 140, tip: [.12, .86], stay: 1, down: () => { pt = null; }, on: (x, y) => { if (!near(x, y, c, 170)) { pt = null; return; } if (!pt) { pt = el('<svg xmlns="http://www.w3.org/2000/svg"><path/></svg>').firstChild; $('.ps', L).appendChild(pt); pt.d = `M${x} ${y}`; } else pt.d += ` L${x | 0} ${y | 0}`; pt.setAttribute('d', pt.d); sp.hit(x, y); mk.style.opacity = .35 + .65 * sp.left() / G.length; if (!sp.left()) { A.c = c; A.done(); } } }); A.next = () => t.to(...sp.rest());
  };
  // 保濕:擠幾坨,再用手指把它推開
  TR.cream = (A, X) => {
    const V = part(A, X, 'arm', { mark: 'eczema' }), Q = [[230, 170], [330, 200], [440, 176]].map(p => V.at(p)), mk = $('.mk', V.e); let n = 0, B = []; A.hint('按壓瓶子，擠出三坨乳液。'); let bt; const bot = c => svg(130, 210, `<path d="M18 70 H112 V190 Q65 206 18 190Z" fill="${c}"/><path d="M42 70 V48 H88 V70 M65 48 V22 M30 22 H90 Q100 22 100 14" fill="#fff" stroke-width="7"/><rect x="34" y="100" width="62" height="56" rx="10" fill="#fff"/>`, 5), S = A.swatch(['#f7b8d0', '#a8dcc8', '#ffe48a', '#c8b8e8'], sw, c => { if (bt) bt.innerHTML = bot(c); });
    bt = A.hot(bot(S.v), 830, 400, 130, 210, () => { if (n >= 3) return; const p = Q[n++]; SND.pop(); const e = A.pic(CLA.i64('<path d="M10 42 Q6 24 22 24 Q24 8 38 14 Q54 16 52 30 Q62 46 46 50 Q22 56 10 42Z" fill="#fffef6"/>'), p[0] - 40, p[1] - 40, 80, 80); e.d = 0; e.p = p; B.push(e); fly(CLA.drop ? ICN.drop : '', 895, 430, p, 250, 40); if (n === 3) { bt.classList.remove('pulse'); A.hint('用手指畫圈，把乳液慢慢推開。'); S.hide(); } }, 'pulse');
    const pad = A.pic('', V.x + 170, V.y + 60, 460, 260, 'hot'), rub = (x, y, dx, dy) => { if (n < 3 || A.over) return; for (const e of B) if (e.d < 1 && near(x, y, e.p, 74)) { e.d = Math.min(1, e.d + Math.hypot(dx, dy) / 260); e.style.transform = `scale(${1 + e.d * 1.7},${1 + e.d * .9})`; e.style.opacity = 1 - e.d * .8; if (e.d >= 1) { SND.rub(); A.spark(...e.p, 3); } } mk.style.opacity = 1 - B.reduce((s, e) => s + e.d, 0) / 3 * .8; if (B.every(e => e.d >= 1)) { A.c = Q[1]; A.done(); } }; drag(pad, { move: rub }); A.next = () => { if (n < 3) return { p: [bt.mid] }; const e = B.find(e => e.d < 1); if (!e) return null; const o = []; for (let i = 0; i <= 14; i++) o.push([e.p[0] + Math.cos(i * .9) * 34, e.p[1] + Math.sin(i * .9) * 26]); return { p: o }; };
  };

  TR.drops = (A, X) => {
    const ear = /otitis|swimear/.test(X.id); let P, F, n = 0, st = 0; if (ear) { A.hint('頭歪向一邊，把藥水滴進耳朵。'); F = body(A, X, { w: 440, y: 440, x: 480 }); F.e.style.transformOrigin = '50% 60%'; F.e.style.transform = 'rotate(-28deg)'; const e = F.at(...CLA.EARP[X.npc]), c = F.at(80, 110), a = -28 * Math.PI / 180, dx = e[0] - (F.x + F.w / 2), dy = e[1] - (F.y + F.w * 1.375 * .6); P = [[F.x + F.w / 2 + dx * Math.cos(a) - dy * Math.sin(a), F.y + F.w * 1.375 * .6 + dx * Math.sin(a) + dy * Math.cos(a)]]; } else { A.hint('把眼藥水拿到眼睛上面，停一下，滴一滴。'); A.pic(CLA.eyesBig(NPC[X.npc], { red: 1, gunk: 0 }), 82, 250, 860, 360).firstChild.style.overflow = 'hidden'; P = [[302, 420], [722, 420]]; }
    const need = ear ? [3] : [1, 1], got = P.map(() => 0); P.forEach(p => ring(A, p[0], p[1] - (ear ? 96 : 130), 32)); let s = 0; const t = A.tool({ ic: `<div>${svg(70, 150, '<path d="M8 6 H62 V84 L46 100 V122 L35 142 L24 122 V100 L8 84Z" fill="#fff"/><rect x="8" y="26" width="54" height="40" fill="#a8dcc8"/>', 4)}</div>`, x: 860, y: 420, w: 80, h: 172, tip: [.5, .98], stay: 1 });
    A.loop(dt => { if (A.over) return; const [x, y] = t.tip(), i = P.findIndex((p, i) => got[i] < need[i] && near(x, y, [p[0], p[1] - (ear ? 96 : 130)], 46)); if (i < 0) { s = 0; return; } s += dt; if (s > .45) { s = 0; got[i]++; tone(900, .08, 'sine', 0, .1, 500); const d = A.pic(ICN.drop, x - 20, y, 40, 40); d.animate([{ transform: 'none' }, { transform: `translate(${P[i][0] - x}px,${P[i][1] - y - 20}px)`, opacity: .6 }], 320).onfinish = () => { d.remove(); if (!ear) A.pic(svg(300, 30, '<path d="M6 6 Q150 34 294 6"/>', 9), P[i][0] - 150, P[i][1] - 20, 300, 30).animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }); }; if (got.every((g, j) => g >= need[j])) { A.c = P[0]; if (F) F.set({ mood: 'happy' }); A.done(); } } }); A.next = () => { const i = got.findIndex((g, j) => g < need[j]); return i < 0 ? null : { ...t.to([P[i][0], P[i][1] - (ear ? 96 : 130)]), hold: ear ? 1700 : 700 }; };
  };
  TR.spray = (A, X) => {
    A.hint('把噴頭靠近鼻孔，停一下，噴一噴。兩邊都要。'); A.pic(CLA.noseIn(NPC[X.npc], { pale: 1 }), 192, 120, 640, 440); const P = [[382, 426], [642, 426]], got = [0, 0]; let s = 0; const t = A.tool({ ic: svg(90, 190, '<path d="M14 90 H76 V180 Q45 192 14 180Z" fill="#8fd0c0"/><path d="M34 90 L38 20 Q45 8 52 20 L56 90Z" fill="#fff"/><path d="M4 92 H86" stroke-width="9"/>', 5), x: 860, y: 430, w: 96, h: 200, tip: [.5, .06], stay: 1 }); A.loop(dt => { if (A.over) return; const [x, y] = t.tip(), i = P.findIndex((p, i) => !got[i] && near(x, y, p, 56)); if (i < 0) { s = 0; return; } s += dt; if (s > .5) { s = 0; got[i] = 1; noise(.35, 0, .1, 4200); for (let k = 0; k < 6; k++) { const d = A.pic(ICN.drop, P[i][0] - 10, P[i][1] - 10, 20, 20); d.animate([{ transform: 'none', opacity: .9 }, { transform: `translate(${(k - 2.5) * 26}px,${-50 - (k % 3) * 20}px) scale(.5)`, opacity: 0 }], 500).onfinish = () => d.remove(); } if (got[0] && got[1]) { A.c = [512, 400]; A.done(); } } }); A.next = () => { const i = got.indexOf(0); return i < 0 ? null : { ...t.to(P[i]), hold: 800 }; };
  };
  TR.inhaler = (A, X) => {
    A.hint('先上下搖一搖。'); const F = body(A, X, { w: 440, x: 400, y: 350, c: [80, 80] }); let st = 0, sh = 0, s = 0; const t = A.tool({ ic: CLN.flip(CLA.TREAT.inhaler[0]), x: 780, y: 340, w: 170, h: 170, tip: [.12, .75], stay: 1, on: (x, y, dx, dy) => { if (st === 0) { sh += Math.abs(dy); if (sh > 520) { st = 1; SND.pop(); A.hint('放到嘴巴前面，停住，請他慢慢吸一口氣。'); } else if (sh % 80 < Math.abs(dy)) noise(.05, 0, .08, 3000); } } }); let w = A.pic(CLA.i64('<g stroke="#8fb8cc" stroke-width="4"><path d="M6 24 q8 -12 16 0 t16 0 t16 0 M6 42 q8 -12 16 0 t16 0 t16 0"/></g>'), 130, 250, 110, 110, 'fade');
    A.loop(dt => { if (st !== 1 || A.over) return; const p = mouthAt(F, X); if (near(...t.tip(), p, 60)) { if (!s) { noise(1, 0, .08, 1500); F.set({ mood: 'wow' }); } s += dt; F.e.style.transform = `scale(${1 + Math.min(1, s) * .04})`; w.style.opacity = 1 - s; if (s > 1.3) { F.e.style.transform = ''; F.set({ mood: 'happy' }); A.c = p; A.done(); } } else s = 0; }); A.next = () => { if (st) return { ...t.to(mouthAt(F, X)), hold: 1600 }; const [a, b] = t.tip(); return t.to([a, b - 130], [a, b + 60], [a, b - 130], [a, b + 60]); };
  };

  TR.mask = (A, X) => {
    A.hint('選一個口罩，幫他戴上。'); const F = body(A, X, { w: 480, x: 480, y: 380 }), M = [['#c8ecfa', 'plain', '#fff'], ['#fbd0e0', 'heart', '#f27a8a'], ['#fff3b8', 'star', '#ffb27a'], ['#d8efc8', 'dot', '#7cc08c'], ['#e0d4f4', 'fish', '#8fc6e8']].map(m => ({ c: m[0], p: m[1], d: m[2] })), pic = m => svg(160, 60, `<g transform="translate(0 -68)">${CLA.maskOv(m)}</g>`, 3), c = F.at(80, 96); let t, S = A.swatch(M, pic, m => { if (t) t.e.innerHTML = pic(m); }), st = 0; t = A.tool({ ic: pic(S.v), x: 770, y: 450, w: 240, h: 90, tip: [.5, .48], up: (x, y) => { if (st || !near(x, y, c, 80)) return; st = 1; const m = S.v; t.gone(); S.hide(); SND.pop(); A.val = { mask: m }; A.pic(svg(160, 60, `<g transform="translate(0 -68)">${CLA.maskOv(m)}</g>`, 3), c[0] - F.k * 80 * (NPC[X.npc].kid ? .76 : 1), c[1] - F.k * 28 * (NPC[X.npc].kid ? .76 : 1), F.w * (NPC[X.npc].kid ? .76 : 1), F.w * .375 * (NPC[X.npc].kid ? .76 : 1)); A.hint('在鼻梁上壓一壓，讓口罩貼好。'); const p = F.at(80, 80), r = A.hot('', p[0] - 55, p[1] - 40, 110, 80, () => { SND.rub(); r.remove(); F.set({ mood: 'happy' }); A.c = c; A.done(A.val); }, 'cl-dot pulse'); A.r = r; return 1; } }); A.val = { mask: S.v }; A.next = () => st ? { p: [A.r.mid] } : t.to(c);
  };

  /* 避開原因:bad 要收走的、ok 可以留著的。note = 記下吃了什麼 */
  const AV = { asthma: ['mite smoke', 'fruit ball'], rhinitis: ['quilt mite', 'book ball'], gastritis: ['pillbox', 'fruit book', '交給醫師'], concuss: ['ball bike', 'cushion'], foodal: ['shrimp shball', 'fruit veg'], aconj: ['dustb pollen', 'book ball'], eczema: ['hotbath', 'warm towel1'], tinea: ['boot oldsock', 'shoe sock'], conj: ['towel2', 'towel1 book'], swimear: ['pool', 'book ball'], cleaner: ['bottle', 'book', '帶去醫院'], backpain: ['chair1', 'cushion stand'] };
  const AN = { mite: '塵蟎', smoke: '二手菸', fruit: '水果', ball: '球', quilt: '很多灰塵的棉被', book: '書', pillbox: '止痛藥', bike: '腳踏車', cushion: '靠墊', shrimp: '蝦子', shball: '蝦丸', veg: '青菜', dustb: '灰塵', pollen: '花粉', hotbath: '很燙的水', warm: '溫水', towel1: '自己的毛巾', boot: '悶悶的鞋', oldsock: '穿過的襪子', shoe: '透氣的鞋', sock: '乾淨襪子', towel2: '共用的毛巾', pool: '游泳', bottle: '清潔劑', chair1: '坐很久', stand: '站起來動' };
  TR.avoid = (A, X) => {
    if (X.id === 'contact') { const V = part(A, X, 'arm', { mark: 'contact' }), c = V.at('wrist'); A.hint('把手鍊拿下來，收進盒子裡。'); const bx = A.pic(CLA.TREAT.avoid[0], 440, 510, 160, 160), t = A.tool({ ic: svg(100, 200, '<ellipse cx="50" cy="100" rx="34" ry="92" stroke-width="17"/><ellipse cx="50" cy="100" rx="34" ry="92" stroke="#dcdcd4" stroke-width="9"/><circle cx="16" cy="110" r="13" fill="#ffd24d"/>', 4), x: c[0] - 40, y: c[1] - 82, w: 80, h: 164, stay: 1, up: (x, y) => { if (!near(x, y, [520, 590], 120)) return; t.gone(); SND.coin(); bx.classList.add('pulse'); $('.mk', V.e).style.opacity = .6; A.c = c; A.done(); return 1; } }); A.next = () => t.to([520, 585]); return; }
    if (!AV[X.id]) {      // 小記錄本:貼上吃過的東西,再貼一張臉
      A.hint('把吃過的東西貼在記錄本上，再貼一張臉。'); A.pic(svg(620, 360, `<path d="M8 20 H612 V350 H8Z" fill="#fffdf4"/><path d="M8 20 H612 V74 H8Z" fill="#a8dcc8"/>${[0, 1, 2].map(i => `<path d="M${214 + i * 200} 74 V350" stroke="#d8cba0" stroke-width="3"/><circle cx="${60 + i * 220}" cy="16" r="10" fill="#fff"/>`).join('')}<path d="M8 240 H612" stroke="#d8cba0" stroke-width="3" stroke-dasharray="8 8"/>`, 5), 362, 150, 620, 360); [0, 1, 2].forEach(i => A.pic(`<div class="cl-tag">${zh(['早餐', '午餐', '晚餐'][i])}</div>`, 370 + i * 202, 184, 200, 34)); const F = body(A, X, { w: 260, x: 180, y: 380, c: [80, 90] }), C2 = [0, 1, 2].map(i => [468 + i * 202, 308]), C3 = [0, 1, 2].map(i => [468 + i * 202, 448]), f = [0, 0, 0], g = [0, 0, 0], L = (X.id === 'lactose' ? ['milk', 'ice', 'fruit', 'bread', 'veg'] : X.id === 'gas' ? ['soda', 'bean', 'bread', 'fruit', 'veg'] : ['shrimp', 'egg', 'fruit', 'milk', 'peanut']), chk = () => { if (f.every(Boolean) && g.every(Boolean)) { A.c = [670, 330]; F.set({ mood: 'happy' }); A.done(); } };
      const all = []; L.forEach((k, i) => { const t = A.tool({ ic: I[k], x: 366 + i * 92, y: 560, w: 84, h: 84, up: (x, y) => { const j = C2.findIndex(p => Math.abs(p[0] - x) < 96 && Math.abs(p[1] - y) < 80); if (j < 0) return; SND.pop(); f[j] = 1; A.pic(I[k], x - 42, y - 42, 84, 84); chk(); } }); t.g = 0; all.push(t); }); ['happy', 'sad'].forEach((m, i) => { const t = A.tool({ ic: `<div class="item" style="width:80px;height:80px;padding:4px;border-radius:50%">${npc(X.npc, { mood: m, nobody: 1 }).replace('0 0 160 220', NPC[X.npc].kid ? '30 62 100 90' : '20 12 120 120')}</div>`, x: 840 + i * 88, y: 560, w: 80, h: 80, up: (x, y) => { const j = C3.findIndex(p => Math.abs(p[0] - x) < 96 && Math.abs(p[1] - y) < 72); if (j < 0) return; SND.heart(); g[j] = 1; const e = A.pic(t.e.innerHTML, C3[j][0] - 40, C3[j][1] - 40, 80, 80); chk(); } }); t.g = 1; all.push(t); }); A.next = () => { let j = f.indexOf(0); if (j >= 0) return all[j].to(C2[j]); j = g.indexOf(0); return j >= 0 ? all[5 + j % 2].to(C3[j]) : null; }; return;
    }
    const [b, o, lab] = AV[X.id], bad = b.split(' '), L = shuf([...bad, ...o.split(' ')]); let n = 0; A.hint(lab === '帶去醫院' ? '把他喝的那一瓶，放進要帶去醫院的袋子。' : lab ? '把他吃的藥交給醫師看。' : '看下面那句話，把要避開的收進箱子裡。'); const F = body(A, X, { w: 300, x: 190, y: 380, c: [80, 90] }), bx = A.pic(lab ? i64('<path d="M8 20 H56 L52 58 H12Z" fill="#a8dcc8"/><path d="M22 20 Q22 6 32 6 Q42 6 42 20" stroke-width="4"/>' + CLA.cross(32, 40, 10, '#fff')) : i64('<path d="M10 24 H54 V58 H10Z" fill="#e8c08a"/><path d="M10 24 L4 12 H26 L32 24 L38 12 H60 L54 24" fill="#f3d8a8"/><path d="M26 36 H38"/>'), 730, 420, 210, 210); A.pic(`<div class="cl-tag b">${zh(lab || '收起來')}</div>`, 750, 632, 170, 44);
    const T5 = L.map((k, i) => { const t = A.tool({ ic: `<div class="item" style="width:138px;height:150px;padding:8px"><div style="width:86px;height:86px;margin:0 auto">${I[k]}</div><div class="cl-tag" style="margin:0 -6px;line-height:1.1;font-size:${AN[k].length > 5 ? 18 : 20}px">${zh(AN[k])}</div></div>`, x: 380 + (i % 4) * 152, y: 150 + Math.floor(i / 4) * 160, w: 138, h: 150, up: (x, y) => { if (!near(x, y, [835, 525], 150)) return; if (!bad.includes(k)) { SND.soft(); A.hint('這個可以留著。再看看下面那句話。'); return; } t.gone(); SND.coin(); bx.style.animation = 'none'; void bx.offsetWidth; bx.style.animation = 'clpulse .4s'; F.set({ mood: 'happy' }); if (++n >= bad.length) { A.c = [835, 500]; A.done(); } return 1; } }); t.k = k; return t; }); A.next = () => { const t = T5.find(t => !t.off && bad.includes(t.k)); return t && t.to([835, 520]); };
  };
})();

/* ---------- 治療(二):打針、開刀、包紮、受傷 ---------- */
(() => {
  const TR = CLN.TR, { body, part, inset, spotOf, ring, near, stay, COL, swc: sw } = CLN, I = CLA.items, i64 = CLA.i64;
  const AIDS = [['#f7c99a', 'plain', '#fff'], ['#fbd0e0', 'heart', '#f27a8a'], ['#ffe48a', 'star', '#ff9a5c'], ['#c8ecfa', 'fish', '#5a9ac8'], ['#d8efc8', 'dot', '#5fb872']].map(a => ({ c: a[0], p: a[1], d: a[2] })), aidPic = a => svg(60, 60, CLA.aid1(a, 30, 30, 1.25), 2.6);
  const cotton = i64('<path d="M12 40 Q2 30 12 22 Q14 8 28 12 Q40 4 48 16 Q62 20 56 34 Q60 48 46 50 Q34 60 24 50 Q12 52 12 40Z" fill="#fff"/>');
  const mv = (e, k, ms = 600) => e.animate(k, { duration: ms / KIT.fast, fill: 'forwards', easing: 'ease-in-out' });

  TR.shot = (A, X) => {
    if (X.id === 'snake') return TR.iv(A, X); if (X.id === 'anaph') return pen(A, X);
    const F = body(A, X, { w: 560, c: [80, 110], x: 430, y: 390, p: { arm: 'down' } }), aim = F.at(116, 144); let st = 0, t, h, s = 0; const S = A.swatch(AIDS, aidPic); A.hint('先用酒精棉，把手臂擦乾淨。'); const rg = ring(A, ...aim, 46), sp = A.spots([[aim[0] - 18, aim[1] - 16], [aim[0] + 18, aim[1]], [aim[0] - 8, aim[1] + 20]], 26, () => SND.rub()), toy = [];
    t = A.tool({ ic: cotton, x: 830, y: 480, w: 100, h: 100, on: (x, y) => { sp.hit(x, y); if (!sp.left() && !st) look(); } });
    const look = () => { st = 1; t.gone(); A.hint('他有一點怕。選一樣東西，讓他看著別的地方。'); [['eel', eelPic(T.eel, { mood: 'happy' })], ['wind', i64('<path d="M32 30 V62" stroke-width="5"/><path d="M32 28 Q14 26 14 8 Q32 10 32 28Z" fill="#f29a94"/><path d="M32 28 Q34 10 52 10 Q50 28 32 28Z" fill="#ffd24d"/><path d="M32 28 Q50 30 50 48 Q32 46 32 28Z" fill="#8fc6e8"/><path d="M32 28 Q30 46 12 46 Q14 28 32 28Z" fill="#a8dc9c"/>')], ['star', decoPic ? i64(decoPic('star', '#ffd24d', 32, 32, 3)) : '']].forEach(([k, p], i) => toy.push(A.hot(p, 100 + i * 130, 540, 110, 130, e => { if (st !== 1) return; st = 2; SND.bell(); toy.forEach(o => { if (o !== e) o.remove(); }); mv(e, [{ transform: 'none' }, { transform: `translate(${-i * 130}px,-330px) scale(1.2)` }], 500); e.firstChild.style.animation = 'clsway 1s infinite'; F.set({ mood: 'happy', arm: 'down' }); F.e.firstChild.style.transform = 'rotate(-3deg)'; go1(); }, 'item'))); };
    const go1 = () => { A.hint('把針筒靠近手臂，按著不動，慢慢推。'); t = A.tool({ ic: CLN.flip(svg(200, 60, `<path d="M4 30 H50" stroke-width="4"/><path d="M50 12 H150 V48 H50Z" fill="#fff"/><path d="M52 14 H110 V46 H52Z" fill="#a8dcf5" stroke="none"/><path d="M50 12 H150 V48 H50Z"/><g class="pg"><path d="M112 14 V46 M112 30 H186 M186 10 V50" stroke-width="7"/></g>`, 4)).replace('scaleX(-1)', 'none'), x: 780, y: 420, w: 200, h: 60, tip: [.02, .5], stay: 1 }); A.loop(dt => { if (st !== 2) return; if (near(...t.tip(), aim, 40)) { s += dt; $('.pg', t.e).setAttribute('transform', `translate(${-Math.min(1, s) * 54} 0)`); if (s >= 1) { st = 3; t.gone(); SND.pop(); rg.remove(); A.hint('好了！貼上你選的小貼布。'); t = A.tool({ ic: aidPic(S.v), x: 820, y: 460, w: 130, h: 130, up: (x, y) => { if (!near(x, y, aim, 60)) return; t.put(...aim); t.lock(); A.c = aim; F.e.firstChild.style.transform = ''; A.heart(...F.at(80, 40)); A.done({ shot: S.v }); return 1; } }); } } }); };
    A.val = { shot: S.v }; A.next = () => st === 0 ? t.to(...sp.rest()) : st === 1 ? { p: [toy[0].mid] } : st === 2 ? { ...t.to(aim), hold: 1300 } : t.to(aim);
  };
  const pen = (A, X) => {      // 腎上腺素筆:大腿外側,按著不動
    const F = body(A, X, { w: 520, c: [80, 150], y: 400, x: 440 }), aim = F.at(114, 184); A.hint('對準大腿外側，按住不動。'); ring(A, ...aim, 48); let s = 0, on = 0; const cl = A.pic(CLA.ASK.start[0], 90, 200, 120, 120), t = A.tool({ ic: svg(240, 70, '<path d="M8 22 H40 V48 H8Z" fill="#ff9a5c"/><path d="M40 10 H200 V60 H40Z" fill="#ffe48a"/><path d="M200 14 H232 V56 H200Z" fill="#8fc6e8"/><path d="M80 24 H160 V46 H80Z" fill="#fff"/>', 5), x: 760, y: 330, w: 230, h: 68, tip: [.03, .5], stay: 1 });
    A.loop(dt => { if (A.over) return; if (near(...t.tip(), aim, 46)) { if (!on) { on = 1; tone(1100, .06, 'square', 0, .08); cl.classList.add('pulse'); } s += dt; if (s > 1.6) { SND.pop(); A.c = aim; F.set({ mood: 'ok' }); A.done(); } } else { s = 0; on = 0; cl.classList.remove('pulse'); } }); A.next = () => ({ ...t.to(aim), hold: 1900 });
  };

  TR.iv = (A, X) => {
    A.pic(svg(1000, 420, CLA.bed('#fff')), 12, 270, 1000, 420); const F = body(A, X, { w: 330, x: 215, y: 350, p: { mood: 'ok' } }); F.e.style.clipPath = 'polygon(-40% -40%,140% -40%,140% 54%,-40% 54%)'; const bl = A.pic('', 330, 390, 640, 260), S = A.swatch(COL, sw, c => { bl.innerHTML = svg(640, 260, `<path d="M8 34 Q320 -16 632 34 V240 Q320 270 8 240Z" fill="${c}"/><path d="M8 34 Q60 22 96 16 V250 Q50 248 8 240Z" fill="#fff"/>`, 5); });
    A.pic(svg(160, 480, '<path d="M80 470 V20 M30 20 H130 M30 20 V44 M130 20 V44 M34 470 H126" stroke-width="11"/><path d="M80 470 V20 M30 20 H130" stroke="#c4ccd0" stroke-width="5"/>', 5), 640, 130, 160, 480); const hook = [670, 216], hand = [470, 440]; A.pic(svg(130, 70, `<path d="M4 34 H90" stroke-width="42"/><path d="M4 34 H90" stroke="${NPC[X.npc].fur}" stroke-width="34"/><circle cx="96" cy="34" r="26" fill="${NPC[X.npc].fur}"/>`, 4), 400, 405, 130, 70); let st = 0, t; const dot = ring(A, hook[0], hook[1], 40); A.hint('把點滴袋掛到架子上。'); const bag = svg(100, 150, '<path d="M8 10 H92 V110 Q92 138 50 142 Q8 138 8 110Z" fill="#fff"/><path d="M8 40 H92 V110 Q92 138 50 142 Q8 138 8 110Z" fill="#a8dcf5"/><rect x="24" y="58" width="52" height="42" rx="6" fill="#fff"/><path d="M50 66 V92 M37 79 H63" stroke="#5fb890" stroke-width="8"/><path d="M50 2 V10"/>', 5);
    t = A.tool({ ic: bag, x: 850, y: 300, w: 110, h: 165, tip: [.5, .1], up: (x, y) => { if (!near(x, y, hook, 60)) return; t.put(hook[0], hook[1] - 6); t.lock(); SND.pop(); st = 1; dot.remove(); A.hint('把小管子接到手上。'); ring(A, ...hand, 38); t = A.tool({ ic: svg(90, 90, '<path d="M6 45 H54" stroke-width="13"/><path d="M6 45 H54" stroke="#a8dcf5" stroke-width="6"/><circle cx="66" cy="45" r="15" fill="#c8b8e8"/>', 4), x: 640, y: 400, w: 90, h: 90, tip: [.2, .5], up: (x, y) => { if (!near(x, y, hand, 54)) return; t.gone(); st = 2; SND.pop(); $$('.cl-dot', A.el).forEach(e => e.remove()); A.pic(svg(200, 210, '<path d="M180 6 Q190 150 90 120 T10 196" stroke-width="9"/><path d="M180 6 Q190 150 90 120 T10 196" stroke="#a8dcf5" stroke-width="4"/>'), 478, 365 - 125 + 120, 200, 90).style.zIndex = 4; A.pic(svg(70, 40, `<rect x="3" y="3" width="64" height="34" rx="8" fill="${S.v}"/>${CLA.heart(35, 20, .9)}`, 3), hand[0] - 40, hand[1] - 20, 80, 44).style.zIndex = 5; A.hint('按著開關，看它一滴一滴慢慢滴。'); knob(); return 1; } }); return 1; } });
    let s = 0, kb; const knob = () => { kb = A.pic(i64('<circle cx="32" cy="32" r="27" fill="#ffd24d"/><path d="M32 16 V32 L42 40" stroke-width="5"/>'), 800, 380, 110, 110, 'hot pulse'); let d = 0; A.hold(kb, dt => { if (st !== 2) return; s += dt; d -= dt; if (d < 0) { d = .5; tone(760, .06, 'sine', 0, .07, 500); const e = A.pic(ICN.drop, 657, 366, 26, 26); e.animate([{ transform: 'none' }, { transform: 'translateY(56px)', opacity: 0 }], 420).onfinish = () => e.remove(); } if (s > 1.8) { st = 3; F.set({ mood: 'happy' }); A.c = [500, 340]; A.done({ iv: { c: S.v } }); } }); };
    A.next = () => st === 0 ? t.to(hook) : st === 1 ? t.to(hand) : { p: [[855, 435]], hold: 2100 };
  };

  // 闌尾炎手術:數星星睡著 → 消毒 → 沿虛線 → 拿掉闌尾 → 縫起來。沒有血
  TR.surgery = (A, X) => {
    let st = 0, t, k = 0, stars = [], sp, L; const F = body(A, X, { w: 420, y: 400, p: { mood: 'ok' } }), m = F.at(80, 92); A.hint('請他戴上麻醉面罩。'); A.pic(svg(1024, 160, '<path d="M512 -20 V40" stroke-width="16"/><path d="M380 60 Q512 0 644 60 L610 110 Q512 74 414 110Z" fill="#fff"/><ellipse cx="512" cy="92" rx="70" ry="16" fill="#fff8c8"/>', 5), 0, 110, 1024, 160);
    const cup1 = svg(200, 200, '<path d="M100 170 Q30 160 34 96 Q50 40 100 34 Q150 40 166 96 Q170 160 100 170Z" fill="#c8ecfa" fill-opacity=".85"/><path d="M100 34 V8" stroke-width="16"/><path d="M34 100 Q10 96 2 80 M166 100 Q190 96 198 80"/>', 5);
    t = A.tool({ ic: cup1, x: 780, y: 430, w: 180, h: 180, tip: [.5, .55], up: (x, y) => { if (!near(x, y, m, 70)) return; t.put(...m); t.lock(); st = 1; SND.pop(); A.hint('陪他數星星。把星星一顆一顆點亮。'); [[180, 260], [250, 400], [180, 540], [820, 260], [800, 420]].forEach(p => stars.push(A.hot(ICN.star, p[0] - 40, p[1] - 40, 80, 80, e => { if (e.on) return; e.on = 1; e.style.opacity = 1; tone(520 - k * 40, .4, 'sine', 0, .1); k++; F.set({ mood: k > 2 ? 'sleep' : 'ok' }); if (k === 5) sleep(); }))); stars.forEach(e => e.style.opacity = .35); return 1; } });
    const dr = svg(760, 470, '<path d="M4 4 H756 V466 H4Z" fill="#a8dcc8"/><g stroke="#8cc8b4" stroke-width="4"><path d="M40 60 H720 M40 410 H720 M60 30 V440 M700 30 V440"/></g>', 5), c = [512, 390];
    const sleep = async () => { SND.soft(); A.hint('他睡著了，不會痛。'); await A.wait(1100); $$('.cl-p', A.el).forEach(e => e.remove()); st = 2; A.pic(dr, 132, 150, 760, 470); A.pic(svg(420, 260, `<ellipse cx="210" cy="130" rx="204" ry="124" fill="${NPC[X.npc].in}"/>`, 5), 302, 260, 420, 260); L = A.pic(svg(420, 260, '<g class="wt" stroke="#f3c88a" stroke-width="58" opacity=".55"></g><path class="dl" d="M90 150 Q210 100 330 140" stroke-dasharray="12 14" stroke-width="5" stroke="#5a8ab0"/><path class="cl" d="" stroke="#e58a8a" stroke-width="9"/><g class="sw"></g>', 5), 302, 260, 420, 260); A.hint('先消毒，把肚子塗一塗。'); sp = A.spots([[410, 410], [470, 372], [530, 420], [590, 368], [620, 420]], 40, () => SND.rub()); let pt; t = A.tool({ ic: svg(150, 150, '<path d="M30 120 L134 16" stroke-width="13"/><path d="M30 120 L134 16" stroke="#d8e4ea" stroke-width="6"/><circle cx="26" cy="124" r="23" fill="#f3c88a"/>', 4), x: 800, y: 440, w: 140, h: 140, tip: [.17, .83], stay: 1, on: (x, y) => { if (st !== 2) return; if (!pt) { pt = el('<svg xmlns="http://www.w3.org/2000/svg"><path/></svg>').firstChild; $('.wt', L).appendChild(pt); pt.q = []; } if (Math.abs(x - 512) < 190 && Math.abs(y - 390) < 100) { pt.q.push(`${x - 302 | 0} ${y - 260 | 0}`); pt.setAttribute('d', 'M' + pt.q.join(' L')); } sp.hit(x, y); if (!sp.left()) cutS(); } }); };
    const Q = [[392, 410], [452, 390], [512, 380], [572, 384], [632, 400]], cutS = () => { st = 3; t.gone(); A.hint('沿著虛線，慢慢畫過去。'); let n = 0; t = A.tool({ ic: svg(150, 150, '<path d="M24 126 L60 90 L132 18 Q144 28 130 44 L74 104Z" fill="#d8e4ea"/><path d="M70 80 L132 18 Q144 28 130 44 L84 94Z" fill="#8fc6e8"/>', 4), x: 800, y: 440, w: 130, h: 130, tip: [.16, .84], stay: 1, on: (x, y) => { while (n < 5 && near(x, y, Q[n], 34)) { n++; A.cut = n; $('.cl', L).setAttribute('d', 'M' + Q.slice(0, n).map(p => `${p[0] - 302} ${p[1] - 260}`).join(' L')); SND.rub(); } if (n === 5) takeS(); } }); A.cut = 0; };
    const app = svg(140, 170, '<path d="M50 160 Q20 120 40 70 Q56 14 96 20 Q130 34 112 84 Q96 130 88 160Z" fill="#f08a80"/><path d="M58 128 Q48 96 66 66" stroke="#fbd0c8" stroke-width="8"/><circle cx="74" cy="60" r="4" fill="#4a3826"/><circle cx="96" cy="64" r="4" fill="#4a3826"/><path d="M76 82 q8 -6 14 2"/>', 5), dish = [230, 560];
    const takeS = () => { st = 4; t.gone(); $('.dl', L).remove(); $('.cl', L).setAttribute('d', 'M90 150 Q210 92 330 140 Q210 200 90 150Z'); $('.cl', L).setAttribute('fill', '#f7b8b0'); A.pic(svg(220, 110, '<path d="M6 20 H214 Q206 100 110 100 Q14 100 6 20Z" fill="#d8e4ea"/><ellipse cx="110" cy="20" rx="104" ry="15" fill="#fff"/>', 5), 130, 540, 220, 110); A.hint('用夾子把腫起來的闌尾夾出來，放到盤子裡。'); t = A.tool({ ic: app, x: 452, y: 320, w: 110, h: 134, stay: 1, up: (x, y) => { if (!near(x, y, dish, 100)) return; t.put(dish[0], dish[1] - 20); t.lock(); SND.coin(); sew(); return 1; } }); };
    let sn = 0; const PP = [[432, 382, 418], [482, 362, 424], [532, 358, 424], [582, 366, 416]], sew = () => { st = 5; A.hint('從上面拉到下面，一針一針縫起來。'); const pad = A.pic('', 372, 300, 290, 200, 'hot'); const d = PP.map(p => [A.pic('', p[0] - 14, p[1] - 14, 28, 28, 'cl-dot'), A.pic('', p[0] - 14, p[2] - 14, 28, 28, 'cl-dot')]); pad.style.zIndex = 5; let sy = null; drag(pad, { down: (x, y) => { sy = y; }, move: (x, y) => { if (sn >= 4 || sy === null) return; const p = PP[sn]; if (Math.abs(x - p[0]) < 40 && y - sy > 30) { sy = null; $('.sw', L).insertAdjacentHTML('beforeend', `<path d="M${p[0] - 302} ${p[1] - 260} L${p[0] - 302} ${p[2] - 260}" stroke="#5a8ab0" stroke-width="6"/>`); d[sn].forEach(e => e.remove()); sn++; SND.pull(); if (sn === 4) { $('.cl', L).setAttribute('d', 'M90 150 Q210 122 330 140'); $('.cl', L).setAttribute('fill', 'none'); A.c = c; A.done(); } } }, up: () => { sy = null; } }); };
    A.next = () => st === 0 ? t.to(m) : st === 1 ? { p: [(stars.find(e => !e.on) || stars[0]).mid] } : st === 2 && sp ? t.to(...sp.rest()) : st === 3 ? t.to(...Q.slice(A.cut || 0)) : st === 4 ? t.to(dish) : st === 5 && sn < 4 ? { p: [[PP[sn][0], PP[sn][1]], [PP[sn][0], PP[sn][2] + 6]] } : null;
  };

  /* 繞圈圈:拿著捲捲上下(或左右)越過手腳,每越過一次就多一圈,位置照手指繞到哪 */
  function wrapper(A, o) { const N = o.n, used = []; let side = 0; return { left: () => N - used.length, on(x, y) { const v = o.ver ? x : y, u = o.ver ? y : x, s = v < o.c - o.half ? -1 : v > o.c + o.half ? 1 : 0; if (!s) return; if (side && s !== side && used.length < N) { const w = (o.b - o.a) / N; let i = clamp(Math.floor((u - o.a) / w), 0, N - 1); for (let d = 0; d < N; d++) { if (i - d >= 0 && !used.includes(i - d)) { i -= d; break; } if (i + d < N && !used.includes(i + d)) { i += d; break; } } used.push(i); o.add(o.a + (i + .5) * w, w, i); SND.rub(); if (used.length === N) o.done(); } side = s; }, path() { const P = [], w = (o.b - o.a) / N; let s = side > 0 ? -1 : 1, q = 0; if (!side) P.push([o.a + w / 2, -1]); for (let i = 0; i < N; i++) if (!used.includes(i)) { P.push([o.a + (i + .5) * w, s]); s = -s; q++; } return P.map(([u, z]) => { const v = o.c + z * (o.half + 26); return o.ver ? [v, u] : [u, v]; }); } }; }
  const roll = c => svg(120, 120, `<circle cx="60" cy="60" r="48" fill="${c}"/><path d="M60 60 m-6 0 a6 6 0 0 1 14 0 a14 14 0 0 1 -28 0 a22 22 0 0 1 44 0 a30 30 0 0 1 -58 8" stroke-width="4"/>`, 5);

  TR.cast = (A, X) => {
    let t; const V = part(A, X, 'arm', { mark: 'wrist' }), S = A.swatch(['#fff', '#fbd0e0', '#a8d0f0', '#ffe48a', '#b8e4b0'], sw, c => { if (t) t.e.innerHTML = roll(c); }), a = V.x + 440, b = V.x + 700, cy = V.y + 184; let st = 0, col, W, D = [], ok; A.hint('拿著石膏捲，上下上下，一圈一圈繞過手腕。'); const lay = A.pic('', 0, 0, 1024, 768); lay.style.pointerEvents = 'none';
    t = A.tool({ ic: roll(S.v), x: 470, y: 520, w: 110, h: 110, stay: 1, on: (x, y) => { if (!st) W.on(x, y); } }); W = wrapper(A, { n: 7, a, b, c: cy, half: 62, add: (x, w) => { A.pic(svg(60, 190, `<path d="M6 12 Q30 -2 54 12 Q64 95 54 178 Q30 192 6 178 Q-4 95 6 12Z" fill="${S.v}"/><path d="M20 10 Q28 95 20 182" stroke-width="2.4" opacity=".5"/>`, 5), x - w / 2 - 7, cy - 92, w + 14, 184, '', lay); }, done: () => { st = 1; col = S.v; t.gone(); S.hide(); sign(); } });
    // 簽名:朋友先簽,她再用手指畫
    const sign = () => { SND.pop(); A.hint('朋友都來簽名了！你也用手指畫一畫，畫好再按按鈕。'); lay.innerHTML = ''; const cw = b - a + 40, B = [a - 20, cy - 110, cw, 220]; A.pic(svg(300, 220, `<path d="M14 14 Q150 -4 286 14 Q306 110 286 206 Q150 224 14 206 Q-6 110 14 14Z" fill="${col}"/>${[1, 2, 3, 4, 5].map(i => `<path d="M${i * 50} 8 Q${i * 50 + 9} 110 ${i * 50} 212" stroke-width="2.4" opacity=".3"/>`).join('')}`, 5), ...B, '', lay); const fr = shuf(['heart', 'star', 'flower']).slice(0, 2).map((k, i) => [k, i ? .84 : .16, i ? .28 : .74, ['#f27a8a', '#ffb84c'][i]]); fr.forEach(f => A.pic(svg(60, 60, decoPic(f[0], f[3], 30, 30, 2.4), 3), B[0] + f[1] * cw - 30, B[1] + f[2] * 220 - 30, 60, 60, '', lay)); const ink = pick1(['#5a8ab0', '#d9605c', '#7a6ab8', '#4f9a5a']), L = A.pic(svg(1024, 768, '<g stroke-width="8"></g>'), 0, 0, 1024, 768, '', lay), pad = A.pic('', ...B, 'hot'); let q, cnt = 0; drag(pad, { down: (x, y) => { if (cnt > 160) return false; q = [[x, y]]; D.push(q); q.e = el('<svg xmlns="http://www.w3.org/2000/svg"><path/></svg>').firstChild; q.e.setAttribute('stroke', ink); $('g g', L).appendChild(q.e); }, move: (x, y) => { const p = q[q.length - 1]; if (Math.hypot(x - p[0], y - p[1]) < 8 || ++cnt > 200) return; x = clamp(x, B[0] + 10, B[0] + cw - 10); y = clamp(y, B[1] + 12, B[1] + 208); q.push([x, y]); q.e.setAttribute('d', 'M' + q.map(p => p.map(Math.round).join(' ')).join(' L')); }, up: () => { ok.style.visibility = 'visible'; } });
      ok = A.pic(btn('畫好了', 'g'), 420, 600, 190, 70, 'hot'); ok.style.visibility = 'hidden'; tap(ok, () => { const f = p => [((p[0] - B[0]) / cw * 40 - 20).toFixed(1), ((p[1] - B[1]) / 220 * 34 - 17).toFixed(1)].join(' '), art = D.filter(q => q.length > 1).map(q => `<path d="M${q.map(f).join(' L')}" stroke="${ink}" stroke-width="2"/>`).join('') + fr.map(f => decoPic(f[0], f[3], f[1] * 40 - 20, f[2] * 34 - 17, .5)).join(''); A.c = [512, 400]; A.done({ cast: { c: col, art } }); }); A.nx = () => D.some(q => q.length > 3) ? { p: [[515, 634]] } : { p: [[B[0] + 100, cy + 20], [B[0] + 140, cy - 40], [B[0] + 180, cy + 20], [B[0] + 210, cy - 30]] }; };
    A.val = { cast: { c: '#fff', art: '' } }; A.next = () => st ? A.nx() : t.to(...W.path());
  };
  // 回診拆石膏:沿著虛線剪開
  TR.uncast = (A, X) => {
    const V = part(A, X, 'arm'), a = V.x + 420, b = V.x + 720, cy = V.y + 184, c = (X.left.cast || {}).c || '#fff', half = k => A.pic(svg(300, 110, k ? `<path d="M10 4 H290 Q300 60 286 100 Q150 116 14 100 Q0 60 10 4Z" fill="${c}"/>` : `<path d="M14 10 Q150 -6 286 10 Q300 50 290 106 H10 Q0 50 14 10Z" fill="${c}"/>`, 5), a, k ? cy : cy - 110, 300, 110, 'mv'), H = [half(0), half(1)], ln = A.pic(svg(300, 10, '<path d="M4 5 H296" stroke-dasharray="12 12" stroke="#e5706a"/>', 5), a, cy - 5, 300, 10), P = [0, 1, 2, 3, 4, 5].map(i => [a + 10 + i * 56, cy]); let n = 0; const art = A.pic(svg(100, 80, `<g transform="translate(50 40) scale(2.2)">${(X.left.cast || {}).art || ''}</g>`), a + 90, cy - 100, 120, 96); const t = A.tool({ ic: svg(150, 110, '<path d="M10 40 L100 60 M10 70 L100 48" stroke-width="15"/><path d="M10 40 L100 60 M10 70 L100 48" stroke="#d8e4ea" stroke-width="7"/><circle cx="118" cy="74" r="20" stroke-width="13"/><circle cx="118" cy="34" r="20" stroke-width="13"/><circle cx="118" cy="74" r="20" stroke="#f7b8b0" stroke-width="6"/><circle cx="118" cy="34" r="20" stroke="#f7b8b0" stroke-width="6"/>', 4), x: 800, y: 530, w: 150, h: 110, tip: [.06, .5], stay: 1, on: (x, y) => { while (n < 6 && near(x, y, P[n], 40)) { n++; SND.snip(); } if (n >= 6 && !A.over) { ln.remove(); art.remove(); H[0].style.transform = 'translateY(-130px) rotate(-6deg)'; H[1].style.transform = 'translateY(150px) rotate(5deg)'; A.c = [b - 150, cy]; A.done(); } } }); A.next = () => t.to(...P.slice(n));
  };

  TR.splint = (A, X) => {
    const V = part(A, X, 'arm', { mark: 'wrist' }), c = V.at('wrist'); let st = 0, n = 0; const S = A.swatch(COL, sw), P = [[c[0] - 10, c[1] - 92], [c[0] - 10, c[1] + 96]], R = P.map(p => { const e = A.pic('', p[0] - 170, p[1] - 22, 340, 44, 'cl-dot pulse'); e.style.borderRadius = '14px'; return e; }), used = [0, 0]; A.hint('把兩塊板子放在手腕的上面和下面。'); const bd = '<rect x="3" y="3" width="334" height="38" rx="12" fill="#e8c08a"/><path d="M30 16 H150 M190 26 H300" stroke-width="2.4" opacity=".5"/>', TT = [0, 1].map(i => { const t = A.tool({ ic: svg(340, 44, bd, 5), x: 340, y: 570 + i * 56, w: 340, h: 44, up: (x, y) => { const j = P.findIndex((p, q) => !used[q] && near(x, y, p, 74)); if (j < 0) return; used[j] = 1; R[j].remove(); t.put(...P[j]); t.lock(); SND.pop(); if (++n === 2) ties(); return 1; } }); return t; }); let ks = [];
    const ties = () => { st = 1; n = 0; A.hint('用帶子綁起來，綁兩條，不要太緊。'); ks = [-110, 90].map(d => A.hot('', c[0] + d - 34, c[1] - 122, 68, 246, e => { if (e.on) return; e.on = 1; e.className = 'cl-p'; e.style.zIndex = 7; e.innerHTML = svg(68, 246, `<rect x="12" y="4" width="44" height="238" rx="12" fill="${S.v}"/><path d="M34 120 Q4 96 8 124 Q12 146 34 122 Q64 96 60 124 Q56 146 34 122Z" fill="${S.v}"/>`, 5); SND.rub(); if (++n === 2) { A.c = c; A.done({ splint: { c: S.v } }); } }, 'cl-dot pulse')); ks.forEach(e => e.style.borderRadius = '16px'); }; A.val = { splint: { c: S.v } }; A.next = () => st ? { p: [(ks.find(e => !e.on) || ks[0]).mid] } : TT[used[0] || used[1] ? TT.findIndex(t => !t.off) : 0].to(P[used.indexOf(0)]);
  };

  const PADAT = { scrape: [98, 188], splinter: [126, 154], burn: [124, 148] };
  TR.bandage = (A, X) => {
    if (X.id === 'sprain') { let t; const V = part(A, X, 'leg', { mark: 'sprain' }), S = A.swatch(COL, sw, c => { if (t) t.e.innerHTML = roll(c); }), a = V.at([0, 330])[1], b = V.at([0, 500])[1], cx = V.at([222, 0])[0]; let W; A.hint('拿著繃帶，左右左右，一圈一圈包住腳踝。'); t = A.tool({ ic: roll(S.v), x: 640, y: 180, w: 104, h: 104, stay: 1, on: (x, y) => W.on(x, y) }); W = wrapper(A, { ver: 1, n: 6, a, b, c: cx, half: 66, add: (y, w, i) => { A.pic(svg(200, 60, `<path d="M8 ${i % 2 ? 6 : 18} Q100 ${i % 2 ? 22 : 0} 192 ${i % 2 ? 18 : 6} V46 Q100 60 8 46Z" fill="${S.v}"/>`, 5), cx - 88, y - w / 2 - 8, 176, w + 18); }, done: () => { A.c = [cx, (a + b) / 2]; A.done({ wrap: { c: S.v } }); } }); A.val = { wrap: { c: S.v } }; A.next = () => t.to(...W.path()); return; }
    const O = spotOf(X), V = part(A, X, O.part, { mark: O.mark }), c = V.at(O.at), bw = X.id === 'burn' ? 270 : X.id === 'splinter' ? 96 : 190, bh = X.id === 'burn' ? 150 : X.id === 'splinter' ? 96 : 150; let st = 0, n = 0, t, K = []; const S = A.swatch(AIDS, aidPic, a => { if (t && !st) t.e.innerHTML = pd(a); }), pd = a => X.id === 'splinter' ? svg(60, 60, CLA.aid1(a, 30, 30, 1.4, 0), 2.6) : svg(bw, bh, `<rect x="4" y="4" width="${bw - 8}" height="${bh - 8}" rx="20" fill="#fff"/><rect x="${bw * .2}" y="${bh * .22}" width="${bw * .6}" height="${bh * .56}" rx="10" fill="${a.c}" opacity=".6"/><g transform="translate(${bw / 2} ${bh / 2}) scale(3)">${CLA.PAT[a.p](a.d)}</g>`, 5); A.hint('把乾淨的敷料，輕輕蓋在傷口上。');
    t = A.tool({ ic: pd(S.v), x: 780, y: 440, w: bw * .8 + 20, h: bh * .8 + 16, up: (x, y) => { if (st || !near(x, y, c, 70)) return; st = 1; t.put(...c); t.lock(); SND.pop(); S.hide(); if (X.id === 'splinter') { A.c = c; A.done({ pad: { ...S.v, at: PADAT.splinter } }); return 1; } A.hint('把四個角壓一壓，貼牢。'); const hw = bw * .4 + 2, hh = bh * .4; K = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(p => A.hot('', c[0] + p[0] - 36, c[1] + p[1] - 36, 72, 72, e => { if (e.on) return; e.on = 1; e.className = 'cl-p'; e.style.zIndex = 7; e.innerHTML = svg(72, 72, `<rect x="6" y="24" width="60" height="24" rx="6" fill="#fbe3c8" transform="rotate(${p[0] * p[1] > 0 ? -45 : 45} 36 36)"/>`, 4); SND.rub(); if (++n === 4) { A.c = c; A.done({ pad: { ...S.v, at: PADAT[X.id] || PADAT.splinter } }); } }, 'cl-dot pulse')); K.forEach(e => e.style.zIndex = 7); return 1; } }); A.val = { pad: { ...S.v, at: PADAT[X.id] } }; A.next = () => st ? { p: [(K.find(e => !e.on) || { mid: c }).mid] } : t.to(c);
  };

  TR.stitch = (A, X) => {
    const V = part(A, X, 'hand', { v: [40, -260, 2] }), c = V.at('palm'), L = A.pic(svg(300, 160, '<path class="w" d="M20 74 Q150 46 280 86 Q150 128 20 74Z" fill="#e8908c" stroke="#c9605c"/><g class="s"></g>', 5), c[0] - 150, c[1] - 80, 300, 160), S = A.swatch(['#5a8ab0', '#e5706a', '#5fb872', '#a878c0'], sw), P = [60, 115, 170, 225].map((x, i) => [c[0] - 150 + x, c[1] - 52, c[1] + 56]); let n = 0, sy = null; const D = P.map(p => [A.pic('', p[0] - 15, p[1] - 15, 30, 30, 'cl-dot'), A.pic('', p[0] - 15, p[2] - 15, 30, 30, 'cl-dot')]); A.hint('從上面的圓點拉到下面，一針一針縫起來。'); const pad = A.pic('', c[0] - 170, c[1] - 110, 340, 240, 'hot'); pad.style.zIndex = 6;
    drag(pad, { down: (x, y) => { sy = y; }, move: (x, y) => { if (sy === null || n > 3) return; const p = P[n]; if (Math.abs(x - p[0]) > 42 || y - sy < 62) return; sy = null; $('.s', L).insertAdjacentHTML('beforeend', `<path d="M${p[0] - c[0] + 150} 34 V130" stroke="${S.v}" stroke-width="7"/>`); D[n].forEach(e => e.remove()); SND.pull(); n++; const g = 28 * (1 - n / 4); $('.w', L).setAttribute('d', `M20 78 Q150 ${80 - g} 280 82 Q150 ${80 + g} 20 78Z`); if (n === 4) { A.c = c; A.done({ pad: { c: '#fff', p: 'plain', d: '#fff', at: [126, 154] } }); } }, up: () => { sy = null; } }); A.next = () => n < 4 ? { p: [[P[n][0], P[n][1]], [P[n][0], P[n][2] + 12]] } : null;
  };
  CLN.wrapper = wrapper; CLN.roll = roll; CLN.AIDS = AIDS; CLN.aidPic = aidPic; CLN.mv = mv;
})();

/* ---------- 治療(三):冰敷、沖洗、燙傷、拔刺、壓住、捏鼻翼、安撫、打 119、眼鏡 ---------- */
(() => {
  const TR = CLN.TR, { body, part, inset, spotOf, ring, near, stay, COL, swc: sw } = CLN, I = CLA.items, i64 = CLA.i64;
  // 從 a 流到 b 的水;show(true) 才看得到
  const stream = CLN.stream = (A, w = 26) => { const e = A.pic('<i></i>', 0, 0, w, 10, 'cl-flow'); return { e, set(x, y, h) { e.style.left = x - w / 2 + 'px'; e.style.top = y + 'px'; e.style.height = Math.max(0, h) + 'px'; }, show(v) { e.classList.toggle('on', !!v); } }; };
  // 水瓶:瓶口拿到傷口上面就會流水,沙子跟著沖走
  const rinse = CLN.rinse = (A, c, G, o, fn) => {
    const w = stream(A), D = G.map((g, i) => { const e = A.pic(o.dirt ? o.dirt(i) : i64(`<path d="M20 34 Q18 20 32 20 Q46 22 44 36 Q36 46 20 34Z" fill="${['#c9a878', '#b08a5c', '#d8bc90'][i % 3]}"/>`), c[0] + g[0] - 20, c[1] + g[1] - 20, 40, 40, 'mv'); e.k = 0; return e; }); let ok = 0;
    const t = A.tool({ ic: o.ic || svg(110, 170, '<path d="M30 40 H80 V24 H30Z" fill="#fff"/><path d="M18 60 Q18 40 34 40 H76 Q92 40 92 60 V160 H18Z" fill="#cdebf7"/><path d="M18 90 H92 V160 H18Z" fill="#8fd0f0" stroke="none"/><path d="M18 60 Q18 40 34 40 H76 Q92 40 92 60 V160 H18Z"/><path d="M44 24 V6 H20" stroke-width="9"/>', 5), x: o.x || 830, y: o.y || 180, w: 110, h: 170, tip: [.18, .04], stay: 1 });
    A.loop(dt => { if (ok || A.over) return; const [x, y] = t.tip(), on = t.e.classList.contains('held') && Math.abs(x - c[0]) < 220 && y < c[1] + 30 && y > c[1] - 330; w.show(on); if (!on) return; w.set(x, y + 4, c[1] + 26 - y); if (Math.random() < .2) SND.water(); D.forEach((e, i) => { if (e.k >= 1 || Math.abs(x - c[0] - G[i][0]) > 44) return; e.k = Math.min(1, e.k + dt * 3.2); e.style.transform = `translate(${e.k * 30 * (i % 2 ? 1 : -1)}px,${e.k * 120}px)`; e.style.opacity = 1 - e.k; }); o.on && o.on(D.filter(e => e.k >= 1).length / D.length); if (D.every(e => e.k >= 1)) { ok = 1; w.show(0); t.gone(); fn(); } });
    return { t, next: () => { const L = D.map((e, i) => [e, G[i]]).filter(q => q[0].k < 1).map(q => [c[0] + q[1][0], c[1] - 130]).sort((a, b) => a[0] - b[0]); return L.length ? t.to(...L, L[0], L[L.length - 1], L[0]) : null; } };
  };
  // 用毛巾按一按,擦乾
  const dry = CLN.dry = (A, c, G, fn, hint = '用乾淨的毛巾，輕輕按乾。') => { A.hint(hint); const W = G.map(g => A.pic(ICN.drop, c[0] + g[0] - 17, c[1] + g[1] - 17, 34, 34)), s = A.spots(G.map(g => [c[0] + g[0], c[1] + g[1]]), 48, (q, i) => { W[i].remove(); SND.rub(); }), t = A.tool({ ic: I.towel1, x: 820, y: 440, w: 130, h: 130, stay: 1, on: (x, y) => { s.hit(x, y); if (!s.left()) { t.gone(); fn(); } } }); return () => t.to(...s.rest()); };
  const G5 = [[-44, -20], [-10, 14], [26, -22], [48, 18], [-34, 26]], bubble = i64('<circle cx="32" cy="32" r="22" fill="#fff" fill-opacity=".9" stroke="#8fc6e8"/><path d="M22 26 q4 -8 12 -8" stroke="#8fc6e8"/>');
  // 抹肥皂:搓到哪裡,泡泡就長在哪裡
  const soap = CLN.soap = (A, c, G, fn) => { const s = A.spots(G.map(g => [c[0] + g[0], c[1] + g[1]]), 46, (q, i) => { SND.rub(); [0, 1, 2].forEach(k => { const e = A.pic(bubble, q.x - 34 + k * 20, q.y - 30 + (k % 2) * 22, 34 + k * 7, 34 + k * 7, 'bb'); e.animate([{ transform: 'scale(0)' }, { transform: 'none' }], 220); }); }), t = A.tool({ ic: i64('<rect x="6" y="18" width="52" height="32" rx="14" fill="#a8dcc8"/><path d="M20 30 H44" stroke="#fff" stroke-width="5"/>'), x: 820, y: 460, w: 120, h: 120, stay: 1, on: (x, y) => { s.hit(x, y); if (!s.left()) { t.gone(); fn(); } } }); return () => t.to(...s.rest()); };

  TR.ice = (A, X) => {
    const eye = X.id === 'aconj', hv = X.id === 'hives', c0 = []; let V, F, P, st = hv ? 1 : 0, t; if (eye) { F = body(A, X, { w: 520, y: 400, x: 460, p: { mood: 'sleep' } }); P = [-1, 1].map(s => F.at(80 + s * CLA.eyeX(X.npc), CLA.eyeY(X.npc))); } else { const O = spotOf(X); V = part(A, X, O.part, { mark: O.mark }); const c = V.at(O.at); P = hv ? [[-90, -20], [0, -36], [80, 6], [-30, 34]].map(g => [c[0] + g[0], c[1] + g[1]]) : [c]; }
    const got = P.map(() => 0), S = A.swatch(COL, sw, c => { if (twl) twl.innerHTML = tw(c); }), mk = V && $('.mk', V.e), I2 = V && inset(A, X); var twl; const tw = c => svg(170, 130, `<path d="M8 16 Q86 2 162 16 L156 118 Q86 130 14 118Z" fill="${c}"/><path d="M10 40 H160 M14 98 H156" stroke="#fff" stroke-width="7"/>`, 5), wr = c => svg(150, 130, `<path d="M30 30 L20 8 H60 L52 30Z M98 30 L92 8 H130 L120 30Z" fill="${c}"/><rect x="8" y="24" width="134" height="98" rx="38" fill="${c}"/><path d="M20 56 H130 M20 92 H130" stroke="#fff" stroke-width="7"/>`, 5); let s = 0;
    const place = () => { t = A.tool({ ic: hv ? tw(S.v) : wr(S.v), x: 800, y: 460, w: hv ? 150 : 136, h: hv ? 114 : 118, stay: 1 }); A.loop(dt => { if (A.over) return; const [x, y] = t.tip(), i = P.findIndex((p, i) => got[i] < 1 && near(x, y, p, hv ? 46 : 58)); if (i < 0) { s = 0; return; } got[i] += dt / (P.length > 2 ? .4 : P.length > 1 ? .8 : 1.6); s += dt; if (s > .3) { s = 0; tone(1400 + rnd(500), .12, 'sine', 0, .05); const e = A.pic(i64('<path d="M32 8 V56 M12 20 L52 44 M52 20 L12 44" stroke="#8fd0f0" stroke-width="6"/>'), x - 20 + rnd(60) - 30, y - 80, 36, 36); e.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-46px) rotate(60deg)' }], 700).onfinish = () => e.remove(); } if (mk) mk.style.opacity = 1 - .6 * got.reduce((a, b) => a + Math.min(1, b), 0) / P.length; if (I2) I2.set('happy'); if (got.every(g => g >= 1)) { A.c = P[0]; A.done(); } }); };
    if (hv) { A.hint('把涼涼的毛巾，輕輕敷在癢的地方。'); place(); } else { A.hint('先把冰袋放到毛巾上，包起來。'); twl = A.pic(tw(S.v), 780, 460, 190, 146); t = A.tool({ ic: CLA.TREAT.ice[0], x: 810, y: 190, w: 120, h: 120, up: (x, y) => { if (!near(x, y, [875, 530], 100)) return; t.gone(); twl.remove(); st = 1; SND.pop(); A.hint(eye ? '輕輕敷在閉起來的眼睛上，兩邊都要。' : '輕輕放在腫起來的地方，停一下。'); place(); return 1; } }); }
    A.next = () => { if (!st) return t.to([875, 530]); const i = got.findIndex(g => g < 1); return i < 0 ? null : { ...t.to(P[i]), hold: P.length > 2 ? 600 : P.length > 1 ? 1000 : 1900 }; };
  };

  TR.clean = (A, X) => {
    const id = X.id, O = spotOf(X), V = part(A, X, O.part, { mark: O.mark }), c = V.at(O.at), mk = $('.mk', V.e), In = inset(A, X); let nx = () => null; A.next = () => nx(); const end = () => { A.c = c; In.set('happy'); A.done(); }, wash = (h, G, o, fn) => { A.hint(h); const r = rinse(A, c, G, o, () => { $$('.bb', A.el).forEach(e => e.remove()); fn(); }); nx = r.next; };
    if (id === 'bee') {      // 先用卡片把螫針刮掉(不用夾的),再用肥皂和水洗
      A.hint('用卡片貼著皮膚，從旁邊刮過去。'); const st = A.pic(svg(60, 90, '<path d="M30 6 V52" stroke-width="7"/><ellipse cx="30" cy="66" rx="13" ry="17" fill="#e8c08a"/>', 4), c[0] - 24, c[1] - 62, 48, 72, 'mv'); let from = null; const t = A.tool({ ic: svg(170, 110, `<rect x="4" y="4" width="162" height="102" rx="14" fill="#8fc6e8"/><path d="M4 30 H166" stroke="#fff" stroke-width="12"/><rect x="20" y="58" width="60" height="30" rx="6" fill="#fff"/>`, 5), x: c[0] - 330, y: c[1] - 90, w: 150, h: 98, tip: [.98, .6], stay: 1, on: (x, y) => { if (Math.abs(y - c[1]) > 60) { from = null; return; } if (x < c[0] - 26) from = x; else if (from !== null && x > c[0] + 24) { from = null; SND.snip(); st.style.transform = 'translate(150px,-90px) rotate(90deg)'; st.style.opacity = 0; t.gone(); A.hint('刮掉了！再抹上肥皂。'); nx = soap(A, c, G5, () => wash('用水沖乾淨。', G5, { dirt: () => bubble }, end)); } } }); nx = () => t.to([c[0] - 50, c[1]], [c[0] + 50, c[1]]); return;
    }
    if (id === 'splinter') return wash('再用清水沖一次。', G5.map(g => [g[0] * .6, g[1] * .7]), { dirt: () => bubble }, () => { nx = dry(A, c, [[-16, -20], [18, 6], [-8, 34]], end); });
    const pro = id === 'cut' || id === 'tetanus', Gd = id === 'contact' ? [[0, -56], [-6, -22], [8, 14], [0, 50], [-24, 30]] : id === 'tetanus' ? [[-20, -8], [16, -14], [2, 18], [-34, 14], [34, 10]] : G5; wash(id === 'contact' ? '用清水把手腕沖一沖。' : pro ? '用水把傷口沖乾淨。' : '用水把沙子沖掉，慢慢來回移動。', Gd, id === 'contact' ? { dirt: () => i64('<circle cx="32" cy="32" r="12" fill="#dcdcd4"/>') } : { on: k => { mk.style.opacity = 1 - k * .25; } }, end);
  };

  // 沖脫泡蓋送:五步照順序,每一步動作不同
  TR.burn = (A, X) => {
    const V = part(A, X, 'arm', { mark: 'burn', sl: 250, v: [20, 230, .96] }), c = V.at('forearm'), mk = $('.mk', V.e), N = ['沖', '脫', '泡', '蓋', '送'], B = N.map((n, i) => A.pic(`<div class="cl-tag b" style="height:100%;display:flex;align-items:center;justify-content:center;font-size:27px">${zh(n)}</div>`, 292 + i * 90, 142, 76, 60)); let st = 0, s = 0, t, nx; const In = inset(A, X, 24, 510), step = i => { st = i; B.forEach((b, j) => { b.style.opacity = j === i ? 1 : j < i ? .75 : .4; b.classList.toggle('pulse', j === i); }); if (i) SND.ok(); }; A.next = () => nx();
    step(0); A.hint('打開水龍頭，按住，用流動的冷水沖。'); const fa = A.pic(svg(200, 150, '<path d="M196 40 H70 Q40 40 40 80 V116" stroke-width="40"/><path d="M196 40 H70 Q40 40 40 80 V116" stroke="#c4d4dc" stroke-width="30"/>', 5), c[0] - 34, c[1] - 220, 190, 142), kn = A.pic(i64('<circle cx="32" cy="32" r="26" fill="#8fc6e8"/><path d="M32 12 V52 M12 32 H52" stroke="#fff" stroke-width="8"/>'), c[0] + 110, c[1] - 260, 96, 96, 'hot pulse'), w = stream(A, 40); w.set(c[0], c[1] - 106, 100); const m0 = [c[0] + 158, c[1] - 212];
    A.hold(kn, dt => { if (st) return; s += dt; mk.style.opacity = 1 - Math.min(1, s / 2.4) * .35; if (Math.random() < .2) SND.water(); if (s > 2.4) { w.show(0); fa.remove(); kn.remove(); In.set('ok'); s1(); } }, { down: () => { w.show(1); In.set('pain'); }, up: () => w.show(0) }); nx = () => ({ p: [m0], hold: 2800 });
    const s1 = () => { step(1); A.hint('在水裡，慢慢把袖子往上拉開。'); const sl = $('.sleeve', V.e), h = A.pic(svg(80, 80, '<circle cx="40" cy="40" r="34" fill="#fff" fill-opacity=".8"/><path d="M62 40 H18 M32 24 L16 40 L32 56" stroke="#5a8ab0" stroke-width="7"/>', 4), V.x + 190, c[1] - 40, 84, 84, 'hot'); let d = 0; drag(h, { move: (x, y, dx) => { if (st !== 1) return; d = clamp(d + Math.max(-9, dx), -190, 0); h.style.transform = `translateX(${d}px)`; sl.setAttribute('transform', `translate(${d} 0)`); if (d <= -180) { SND.rub(); h.remove(); s2(); } } }); nx = () => ({ p: [[V.x + 232 + d, c[1] + 2], [V.x + 10, c[1] + 2]] }); };
    const s2 = () => { step(2); A.hint('把水盆拿過來，讓手泡在冷水裡。'); t = A.tool({ ic: svg(420, 170, '<path d="M8 20 H412 L380 160 H40Z" fill="#fff"/><path d="M22 50 H398 L374 150 H46Z" fill="#a8dcf5" stroke="none"/><path d="M8 20 H412 L380 160 H40Z"/>', 6), x: 590, y: 500, w: 400, h: 162, up: (x, y) => { if (st !== 2 || !near(x, y, [c[0], c[1] + 40], 110)) return; t.put(c[0], c[1] + 40); t.lock(); t.e.style.opacity = .82; SND.water(); st = 2.5; A.hint('泡一下，讓它不那麼熱。'); [0, 1, 2, 3].forEach(i => A.pic(ICN.drop, c[0] - 100 + i * 60, c[1] - 60, 30, 30, 'pulse dd')); (async () => { await A.wait(1500); $$('.dd', A.el).forEach(e => e.remove()); t.gone(); mk.style.opacity = .5; In.set('ok'); s3(); })(); return 1; } }); nx = () => st === 2 ? t.to([c[0], c[1] + 40]) : null; };
    const s3 = () => { step(3); A.hint('蓋上乾淨的布，輕輕放就好。'); t = A.tool({ ic: svg(300, 190, '<path d="M10 14 Q150 2 290 14 Q298 96 288 176 Q150 188 12 176 Q2 96 10 14Z" fill="#fff"/><path d="M30 40 H270 M30 150 H270" stroke="#a8dcc8" stroke-width="6"/>', 5), x: 700, y: 460, w: 280, h: 178, up: (x, y) => { if (!near(x, y, c, 90)) return; t.put(...c); t.lock(); SND.pop(); s4(); return 1; } }); nx = () => t.to(c); };
    const s4 = () => { step(4); A.hint('送去給醫師看。把他送到救護車旁邊。'); $$('.cl-p', A.el).forEach(e => { if (!B.includes(e)) e.style.display = 'none'; }); A.pic(CLA.ambulance(), 600, 330, 360, 204); t = A.tool({ ic: npc(X.npc, { mood: 'ok' }), x: 120, y: 310, w: 180, h: 248, up: (x, y) => { if (!near(x, y, [780, 440], 200)) return; t.gone(); SND.bell(); A.c = [780, 430]; A.done(); return 1; } }); nx = () => t.to([760, 440]); };
  };

  // 拔刺:照刺進去的方向慢慢往外拉,方向不對就拉不動
  TR.tweezer = (A, X) => {
    const V = part(A, X, 'hand', { mark: 'splinter', v: [130, 60, 2.1] }), c = V.at('finger'), In = inset(A, X), a = -.62, u = [Math.cos(a), Math.sin(a)]; const sp = A.pic(svg(150, 40, '<path d="M4 20 L146 10 V30Z" fill="#a8743c"/>', 4), c[0], c[1] - 20, 150, 40); sp.style.transformOrigin = '0 50%'; const pos = d => { sp.style.transform = `translate(${u[0] * d}px,${u[1] * d}px) rotate(${a}rad)`; }; pos(-30); const tail = d => [c[0] + u[0] * (d + 104), c[1] + u[1] * (d + 104)]; let g = 0, d = -30, bad = 0; const rg = ring(A, ...tail(d), 34); A.hint('用鑷子夾住尾端，照著它的方向慢慢拉。'); const ar = A.pic(svg(140, 40, '<path d="M4 20 H120 M100 6 L126 20 L100 34" stroke="#5a8ab0" stroke-width="7" stroke-dasharray="14 8"/>'), c[0], c[1] - 20, 140, 40); ar.style.cssText += `;transform-origin:0 50%;transform:translate(${u[0] * 190}px,${u[1] * 190}px) rotate(${a}rad)`;
    const t = A.tool({ ic: svg(150, 150, '<path d="M8 142 Q40 90 130 10 M8 142 Q66 116 140 24" stroke-width="15"/><path d="M8 142 Q40 90 130 10 M8 142 Q66 116 140 24" stroke="#d8e4ea" stroke-width="7"/>', 5), x: 800, y: 440, w: 150, h: 150, tip: [.06, .94], stay: 1, on: (x, y, dx, dy) => { const p = tail(d); if (!g) { if (near(x, y, p, 34)) { g = 1; SND.pop(); rg.remove(); } return; } const f = dx * u[0] + dy * u[1], sd = Math.abs(-dx * u[1] + dy * u[0]); if (f > 0 && f > sd * .6) { d += Math.min(9, f); In.set('ok'); pos(d); if (d > 110) { SND.pull(); t.gone(); sp.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }); ar.remove(); In.set('happy'); A.c = c; A.done(); } } else if (sd > 7 && ++bad > 5) { bad = 0; In.set('pain'); A.hint('順著箭頭的方向，慢慢拉就好。'); } if (!near(x, y, tail(d), 110)) { t.put(...tail(d)); } } }); A.next = () => { const p = tail(d); return t.to(p, [p[0] + u[0] * 80, p[1] + u[1] * 80], [p[0] + u[0] * 170, p[1] + u[1] * 170]); };
  };

  TR.press = (A, X) => {
    const V = part(A, X, 'hand', { mark: 'cut' }), c = V.at('palm'), In = inset(A, X); let st = 0, s = 0; A.hint('把乾淨的紗布蓋上去。'); ring(A, ...c, 70); const gz = svg(180, 150, '<path d="M8 10 Q90 2 172 10 L170 140 Q90 148 10 140Z" fill="#fff"/><path d="M8 40 H172 M8 74 H172 M8 108 H172 M46 8 V142 M90 6 V144 M134 8 V142" stroke-width="2" opacity=".35"/>', 5); let pad; const t = A.tool({ ic: gz, x: 780, y: 440, w: 170, h: 142, up: (x, y) => { if (!near(x, y, c, 80)) return; t.put(...c); t.lock(); st = 1; SND.pop(); $$('.cl-dot', A.el).forEach(e => e.remove()); A.hint('用力按住，不要放開，也不要打開看。'); pad = A.pic(CLA.finger(), c[0] - 50, c[1] - 30, 100, 128, 'hot pulse'); pad.style.zIndex = 7; const cir = A.pic(svg(240, 240, '<circle class="q" cx="120" cy="120" r="108" stroke="#8fd08a" stroke-width="14" stroke-dasharray="0 700" transform="rotate(-90 120 120)"/>'), c[0] - 120, c[1] - 120, 240, 240); cir.style.pointerEvents = 'none'; A.hold(pad, dt => { s += dt; $('.q', cir).setAttribute('stroke-dasharray', `${Math.min(1, s / 2.6) * 679} 700`); In.set('ok'); if (s > 2.6) { A.c = c; In.set('happy'); A.done(); } }, { down: () => { t.e.style.filter = 'brightness(.96)'; pad.classList.remove('pulse'); tone(180, .1); }, up: () => { t.e.style.filter = ''; if (s < 2.6) { A.hint('還沒好，再按住一下。'); s = Math.max(0, s - .5); } } }); return 1; } }); A.next = () => st ? { p: [[c[0], c[1] + 40]], hold: 3200 } : t.to(c);
  };

  TR.pinch = (A, X) => {
    const F = body(A, X, { w: 620, y: 400, p: { mood: 'ok' } }), y0 = X.npc === 'frog' ? 74 : 84, c = F.at(80, y0); let s = 0; A.hint('捏住鼻翼，不要放開。'); const L = [[-1], [1]].map(q => { const e = A.pic(CLA.finger(), c[0] + q[0] * 78 - 45, c[1] - 58, 90, 116, 'mv'); e.style.transform = `rotate(${q[0] * -90}deg)`; e.style.pointerEvents = 'none'; return e; }), cir = A.pic(svg(300, 300, '<circle class="q" cx="150" cy="150" r="136" stroke="#8fd08a" stroke-width="15" stroke-dasharray="0 860" transform="rotate(-90 150 150)"/>'), c[0] - 150, c[1] - 150, 300, 300), h = A.pic('', c[0] - 90, c[1] - 80, 180, 160, 'hot cl-dot pulse'); cir.style.pointerEvents = 'none'; h.style.borderRadius = '50%'; let b = 0;
    const sq = v => L.forEach((e, i) => { const k = i ? 1 : -1; e.style.transform = `translateX(${-k * (v ? 36 : 0)}px) rotate(${-k * 90}deg)`; }); A.hold(h, dt => { s += dt; b -= dt; if (b < 0) { b = .9; tone(330, .2, 'sine', 0, .05); const e = A.pic(i64('<path d="M8 24 q8 -10 16 0 t16 0 t16 0" stroke="#8fb8cc" stroke-width="5"/>'), c[0] + 60, F.at(80, 100)[1], 70, 70); e.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translate(60px,20px)' }], 800).onfinish = () => e.remove(); } $('.q', cir).setAttribute('stroke-dasharray', `${Math.min(1, s / 3.4) * 855} 860`); if (s > 3.4) { A.c = c; F.set({ mood: 'happy' }); A.done(); } }, { down: () => { sq(1); h.classList.remove('pulse', 'cl-dot'); F.set({ mood: 'wow' }); }, up: () => { if (A.over) return; sq(0); if (s) { s = Math.max(0, s - 1); A.hint('中間不要放開喔，再捏住。'); } F.set({ mood: 'ok' }); } }); A.next = () => ({ p: [c], hold: 4800 });
  };

  TR.calm = (A, X) => {
    const id = X.id; if (id === 'snake') {      // 把會勒住的東西先拿下來
      const V = part(A, X, 'leg', { mark: 'snake', v: [40, 120, .9] }), c = V.at('ankle'); A.hint('把鞋子、手錶和戒指拿下來，放進籃子裡。'); A.pic(svg(260, 150, '<path d="M8 30 H252 L226 142 H34Z" fill="#e8c08a"/><path d="M20 62 H240 M28 96 H232" stroke-width="3"/>', 5), 730, 500, 260, 150); const H = A.pic(CLA.part('hand', X.npc), 560, 150, 220, 260), Q = [['shoe', c[0] + 60, c[1] + 20, 190], ['wrist', 665, 370, 110], ['ring', 648, 232, 66]], T3 = Q.map(q => { const t = A.tool({ ic: q[0] === 'shoe' ? i64('<path d="M4 20 H30 Q36 34 58 38 Q62 54 54 54 H4Z" fill="#5a9ac8"/><path d="M2 50 H60" stroke="#fff" stroke-width="5"/>') : I[q[0]], x: q[1] - q[3] / 2, y: q[2] - q[3] / 2, w: q[3], h: q[3], up: (x, y) => { if (!near(x, y, [860, 560], 150)) return; t.gone(); SND.coin(); A.pic(t.e.innerHTML, 760 + n * 66, 470, 76, 76); if (++n === 3) { A.c = [860, 520]; A.done(); } return 1; } }); return t; }); let n = 0; A.next = () => { const t = T3.find(t => !t.off); return t && t.to([860, 560]); }; return;
    }
    if (id === 'anaph') {      // 兩種姿勢都可以,看他覺得哪裡不舒服
      A.hint('幫他選一個舒服的姿勢。兩種都可以。'); const nf = NPC[X.npc], sit = svg(340, 260, `<path d="M20 236 H330" stroke-width="10" stroke="#a8dcc8"/><path d="M120 206 H280" stroke-width="42"/><path d="M120 206 H280" stroke="${nf.cl}" stroke-width="34"/><ellipse cx="294" cy="196" rx="19" ry="26" fill="${nf.fur}"/><path d="M78 224 Q66 130 112 122 Q158 128 150 224Z" fill="${nf.cl}"/>`, 5), lie = svg(340, 260, `<path d="M20 236 H330" stroke-width="10" stroke="#a8dcc8"/><path d="M200 226 L230 150 H320 V226Z" fill="#c8b8e8"/><path d="M96 206 H200 L290 140" stroke-width="42"/><path d="M96 206 H200 L290 140" stroke="${nf.cl}" stroke-width="34"/><ellipse cx="302" cy="124" rx="19" ry="25" fill="${nf.fur}"/>`, 5), hd = npc(X.npc, { mood: 'sick', nobody: 1 }); const hk = .95, [fx, fy] = nf.kid ? [81, 108] : [80, 72], pic = k => { const [x, y] = k ? [66, 190] : [112, nf.kid ? 92 : 80]; return `<div style="position:relative;width:100%">${k ? lie : sit}<div style="position:absolute;left:${(x - fx * hk) / 3.4}%;top:${(y - fy * hk) / 2.6}%;width:${160 * hk / 3.4}%;height:${220 * hk / 2.6}%">${hd}</div></div>`; }; let st = 0; const B = [0, 1].map(k => A.hot(pic(k), 90 + k * 440, 190, 400, 306, async e => { if (st) return; st = 1; SND.pop(); B[1 - k].remove(); e.classList.add('mv'); e.style.transform = `translateX(${220 - k * 440}px) scale(1.12)`; A.hint('陪著他，不要讓他站起來走動。輕輕拍一拍。'); pat(); }, 'item')); let P2, n = 0; const pat = () => { P2 = A.hot(i64(CLA.heart(32, 32, 3)), 460, 520, 110, 110, () => { SND.heart(); tone(262, .3, 'sine', 0, .07); A.heart(512, 340); if (++n >= 3) { A.c = [512, 360]; A.done(); } }, 'pulse'); }; A.next = () => ({ p: [st ? P2 ? P2.mid : [512, 576] : B[rnd(2)].mid] }); return;
    }
    // 坐好、放輕鬆;流鼻血的要把頭往前傾
    let st = 0, t, n = 0; const nb = id === 'nosebleed', ch = A.pic(CLA.chair('#a8dcc8'), 380, 420, 270, 202); A.hint('先請他坐到椅子上。'); let F; t = A.tool({ ic: CLA.patient(X.npc, { id, left: X.left }), x: 90, y: 260, w: 200, h: 275, up: (x, y) => { if (st || !near(x, y, [512, 400], 150)) return; t.gone(); st = 1; SND.pop(); F = body(A, X, { w: 300, c: [80, 110], x: 512, y: 370 }); F.e.style.transformOrigin = '50% 80%'; ch.style.zIndex = 0; if (nb) lean(); else pat(); return 1; } });
    const pat = () => { A.hint('輕輕拍拍他的手，陪他說說話。拍三下。'); A.p = F.at(126, 158); A.h = A.hot('', A.p[0] - 50, A.p[1] - 50, 100, 100, () => { SND.heart(); n++; F.set({ mood: n > 1 ? 'happy' : 'ok' }); A.heart(A.p[0], A.p[1] - 40); if (n === 3) { A.c = A.p; A.done(); } }, 'cl-dot pulse'); st = 2; };
    const lean = () => { A.hint('扶著他的頭，慢慢往前、往下移一點。'); st = 3; const p = F.at(80, 40), h = A.pic('', p[0] - 110, p[1] - 40, 220, 190, 'hot'); A.p = [p[0], p[1] + 40]; let d = 0; drag(h, { move: (x, y, dx, dy) => { if (A.over) return; d = clamp(d + dy, 0, 80); F.e.style.transform = `perspective(700px) rotateX(${-d * .32}deg) translateY(${d * .2}px)`; if (d >= 76) { F.set({ mood: 'wow' }); A.c = p; SND.ok(); for (let i = 0; i < 3; i++) A.pic(i64('<path d="M8 24 q8 -10 16 0 t16 0 t16 0" stroke="#8fb8cc" stroke-width="5"/>'), p[0] + 80 + i * 34, F.at(80, 92)[1] + i * 14, 60, 60, 'fade'); A.done(); } } }); }; A.next = () => st === 0 ? t.to([512, 400]) : st === 2 ? { p: [A.p] } : { p: [A.p, [A.p[0], A.p[1] + 110]] };
  };

  // 打 119:按號碼,說清楚在哪裡、怎麼了
  TR.call119 = (A, X) => {
    A.hint('按 1、1、9。'); let s = '', st = 0; A.pic(svg(330, 500, '<rect x="5" y="5" width="320" height="490" rx="40" fill="#4a5a68"/><rect x="26" y="40" width="278" height="420" rx="16" fill="#fffdf6"/>', 6), 347, 138, 330, 500); const dp = A.pic('<div class="cl-num"></div>', 385, 186, 254, 64), K = {}, key = (n, i) => { const x = 392 + (i % 3) * 84, y = 262 + Math.floor(i / 3) * 78; K[n] = A.hot(`<b>${n}</b>`, x, y, 72, 68, () => { if (st) return; tone([697, 770, 852, 941][Math.floor(i / 3)], .12, 'sine', 0, .12); tone([1209, 1336, 1477][i % 3], .12, 'sine', 0, .1); const w = '119'; if (w[s.length] !== n) { A.hint('按 1、1、9。'); K[w[s.length]].classList.add('pulse'); return; } s += n; $('.cl-num', dp).textContent = s; if (s === w) { st = 1; ring2(); } }, 'key'); }; '1234567890'.split('').forEach((n, i) => key(n, i === 9 ? 10 : i));
    const bub = (t, me) => A.pic(`<div class="cl-phb ${me ? 'me' : ''}">${zh(t)}</div>`, me ? 330 : 300, me ? 560 : 160, 660, 90), WHY = { anaph: ['有人嚴重過敏，喘不過氣。', '有人想吃布丁。'], snake: ['有人被蛇咬到腳，蛇是長長的，有花紋。', '有人看到一條蚯蚓。'], cleaner: ['有人剛剛喝到清潔劑，瓶子我帶著。', '有人把果汁喝光了。'], tetanus: ['有人嘴巴張不開，脖子硬硬的。', '有人在打哈欠。'] }[X.id] || [X.c.n, '沒有事。'], Q = [['這裡是119，請問你在哪裡？', '在'+Places.name('clinic')+'。', '在一朵雲上面。'], ['發生什麼事了？', ...WHY]]; let q = 0;
    const ring2 = async () => { [0, .5].forEach(a => { tone(440, .35, 'sine', a, .1); tone(480, .35, 'sine', a, .08); }); await A.wait(1100); $$('.cl-p', A.el).forEach(e => e.remove()); A.pic(npc('dog', { mood: 'ok', cl: '#f08a5c', ov: '<path d="M32 66 Q30 22 80 20 Q130 22 128 66" stroke-width="7"/><rect x="22" y="58" width="18" height="28" rx="8" fill="#5a6a78"/><path d="M30 84 Q34 104 60 100" stroke-width="5"/>' }), 60, 190, 230, 316); ask(); };
    const ask = () => { A.hint('慢慢說清楚。'); $$('.cl-phb', A.el).forEach(e => e.parentNode.remove()); const [t, a, b] = Q[q]; bub(t); speak(t); st = 2; const O = shuf([[a, 1], [b, 0]]); A.B = O.map((o, i) => { const e = A.hot(`<div class="cl-opt">${zh(o[0])}</div>`, 330, 300 + i * 118, 620, 100, async () => { if (st !== 2) return; if (!o[1]) { SND.soft(); e.style.opacity = .35; A.hint('說在哪裡、怎麼了，救護車才找得到。'); return; } st = 3; SND.pop(); A.B.forEach(x => { if (x !== e) x.remove(); }); await A.wait(600); A.B.forEach(x => x.remove()); if (++q < 2) ask(); else { $$('.cl-phb', A.el).forEach(e => e.parentNode.remove()); bub('收到！救護車馬上出發，先不要掛電話。'); SND.siren(); A.c = [512, 380]; await A.wait(900); A.done(); } }); e.good = o[1]; return e; }); };
    A.next = () => st === 0 ? { p: [K['119'[s.length]].mid] } : st === 2 ? { p: [A.B.find(b => b.good).mid] } : null;
  };

  TR.glasses = (A, X) => {
    const far = A.pic(svg(520, 190, '<rect x="5" y="5" width="510" height="180" rx="16" fill="#cdeefa"/><path d="M5 140 Q140 70 260 130 T515 110 V185 H5Z" fill="#b8dc9c" stroke="none"/><path d="M330 130 L380 60 L430 130Z" fill="#a8c4d8"/><circle cx="90" cy="54" r="22" fill="#ffd24d"/><rect x="180" y="86" width="64" height="54" fill="#f7c8b8"/><path d="M172 90 L212 56 L252 90Z" fill="#e5806c"/><rect x="5" y="5" width="510" height="180" rx="16"/>', 5), 430, 136, 540, 197); far.style.filter = 'blur(7px)'; far.style.transition = 'filter .8s'; const F = body(A, X, { w: 440, x: 360, y: 450, p: { mood: 'ok' } }), kid = NPC[X.npc].kid ? .76 : 1; let t, k, c; const pic = () => svg(120, 60, `<g transform="translate(${60 - 80} ${30 - CLA.eyeY(X.npc)})" stroke="${c}" stroke-width="5">${CLA.frame({ k, c }, X.npc)}</g>`, 4), upd = () => { if (t) t.e.innerHTML = pic(); }; const S1 = A.swatch(['round', 'square', 'cat', 'star'], g => svg(120, 60, `<g transform="translate(-20 ${30 - CLA.eyeY(X.npc)})">${CLA.frame({ k: g, c: '#6a5a50' }, X.npc)}</g>`, 4), v => { k = v; upd(); }), S2 = A.swatch(['#e5706a', '#5a8ab0', '#4a3826', '#5fb872', '#f0a83c'], sw, v => { c = v; upd(); }); A.hint('挑一副喜歡的眼鏡，幫他戴上。'); const p = F.at(80, CLA.eyeY(X.npc)), w = 120 * F.k * kid; t = A.tool({ ic: pic(), x: 700, y: 470, w, h: w / 2, up: (x, y) => { if (!near(x, y, p, 74)) return; t.put(...p); t.lock(); far.style.filter = 'none'; F.set({ mood: 'happy' }); SND.bell(); A.c = p; A.done({ glasses: { k, c } }); return 1; } }); A.val = { glasses: { k, c } }; A.next = () => t.to(p);
  };
})();

/* ---------- 治療(四):降溫、熱敷、推拿、針灸、拔罐、洗手、墊高、散步、深呼吸、觀察、補牙 ---------- */
(() => {
  const TR = CLN.TR, { body, part, inset, spotOf, ring, near, stay, COL, swc: sw, mv } = CLN, I = CLA.items, i64 = CLA.i64;
  const puffW = (A, x, y, o = 1) => { const e = A.pic(i64('<path d="M32 58 q-12 -10 0 -20 q12 -10 0 -20 q-8 -8 0 -14" stroke="#fff" stroke-width="8"/>'), x, y, 46, 60); e.animate([{ opacity: o, transform: 'none' }, { opacity: 0, transform: 'translateY(-50px)' }], 900).onfinish = () => e.remove(); };

  TR.cool = (A, X) => {
    A.bg(CLA.BG.park()); const tr = A.pic(svg(380, 460, '<path d="M170 450 L178 250 H214 L222 450Z" fill="#a8743c"/><path d="M190 300 Q30 300 34 180 Q30 90 120 80 Q170 -6 260 50 Q360 60 352 170 Q360 290 190 300Z" fill="#8fc87c"/>', 6), 590, 150, 380, 460), sh = A.pic(svg(420, 90, '<ellipse cx="210" cy="45" rx="204" ry="40" fill="#4a7a3c" opacity=".4" stroke="none"/>'), 570, 560, 420, 90); const sun = A.pic(i64('<circle cx="32" cy="32" r="15" fill="#ffd24d"/><path d="M32 4 V11 M32 53 V60 M4 32 H11 M53 32 H60 M12 12 L17 17 M47 47 L52 52 M52 12 L47 17 M17 47 L12 52" stroke-width="5"/>'), 90, 130, 130, 130); let st = 0, t, F, s, k = 0; A.hint('帶他走到樹蔭下。');
    t = A.tool({ ic: CLA.patient(X.npc, { id: X.id, st: 'sick' }), x: 160, y: 350, w: 200, h: 275, up: (x, y) => { if (!near(x, y, [770, 480], 170)) return; t.gone(); st = 1; F = body(A, X, { w: 260, c: [80, 110], x: 770, y: 460, p: { mood: 'ok' } }); SND.pop(); A.hint('鬆開衣服，用溫溫的毛巾擦一擦。'); const P = [[56, 60], [104, 60], [60, 140], [100, 150]].map(p => F.at(...p)); s = A.spots(P, 38, q => { SND.rub(); A.pic(ICN.drop, q.x - 14, q.y - 14, 28, 28, 'fade'); }); t = A.tool({ ic: I.towel1, x: 400, y: 480, w: 120, h: 120, stay: 1, on: (x, y) => { s.hit(x, y); if (!s.left() && st === 1) fan(); } }); return 1; } });
    const fan = () => { st = 2; t.gone(); F.set({ mood: 'happy' }); A.hint('左右搖一搖扇子，幫他搧風。'); t = A.tool({ ic: `<div>${svg(170, 190, '<path d="M85 110 V184" stroke-width="13"/><path d="M85 110 V184" stroke="#e8c08a" stroke-width="6"/><path d="M85 118 Q4 110 14 50 Q40 6 85 8 Q130 6 156 50 Q166 110 85 118Z" fill="#fbd0e0"/><g transform="translate(85 62) scale(2.6)">' + CLA.PAT.fish('#8fc6e8') + '</g>', 5)}</div>`, x: 430, y: 390, w: 170, h: 190, stay: 1, on: (x, y, dx) => { if (st !== 2) return; k += Math.abs(dx); t.e.firstChild.style.transform = `rotate(${clamp(dx * 2.2, -26, 26)}deg)`; if (k % 90 < Math.abs(dx)) { noise(.16, 0, .05, 900); const e = A.pic(i64('<path d="M6 24 q12 -14 24 0 t26 -4 M10 44 q12 -12 22 0 t20 -2" stroke="#fff" stroke-width="5"/>'), 610, 400 + rnd(110), 70, 70); e.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(110px)' }], 500).onfinish = () => e.remove(); } if (k > 1100) { st = 3; A.c = [770, 420]; A.done(); } } }); };
    A.next = () => { if (st === 0) return t.to([770, 480]); if (st === 1) return t.to(...s.rest()); const [a, b] = t.tip(), o = []; for (let i = 0; i < 6; i++) o.push([a + (i % 2 ? 110 : -110), b]); return t.to(...o); };
  };

  // 熱敷:毛巾太燙要先揮一揮,等熱氣變少才能放上去
  TR.heat = (A, X) => {
    const V = part(A, X, 'back'), c = V.at(X.id === 'neck' ? 'neck' : 'lsh'), aim = [c[0], c[1] + (X.id === 'neck' ? 20 : 10)]; let hot = 1, st = 0, s = 0, z = 0; ring(A, ...aim, 60); A.hint('毛巾還太燙，拿起來左右揮一揮，等熱氣變少。'); const S = A.swatch(COL, sw, c => { if (t) t.e.innerHTML = tw(c); }), tw = c => svg(200, 130, `<path d="M8 22 Q100 4 192 22 V112 Q100 130 8 112Z" fill="${c}"/><path d="M12 48 H188 M12 88 H188" stroke="#fff" stroke-width="7"/>`, 5); var t = A.tool({ ic: tw(S.v), x: 800, y: 460, w: 180, h: 118, stay: 1, on: (x, y, dx) => { if (st) return; hot -= Math.abs(dx) / 760; if (hot <= .1) { st = 1; SND.ok(); A.hint('溫溫的，剛剛好。放到痠痠的地方。'); } } });
    A.loop(dt => { if (A.over) return; const [x, y] = t.tip(), on = near(x, y, aim, 62); z -= dt; if (z < 0) { z = st ? .8 : .16; puffW(A, x - 60 + rnd(90), y - 90, st ? .5 : 1); } if (!st) { if (on) { t.put(aim[0] + 180, aim[1] + 130); A.hint('還太燙，先揮一揮再放。'); SND.soft(); } return; } if (on) { s += dt; if (s > 1.5) { A.c = aim; A.heart(aim[0], aim[1] - 60); A.done(); } } else s = 0; }); A.next = () => { if (st) return { ...t.to(aim), hold: 1800 }; const [a, b] = t.tip(); return t.to([a - 170, b], [a, b], [a - 170, b], [a, b], [a - 170, b], [a, b]); };
  };

  // 推拿:在打結的線上慢慢畫圈,線就鬆開。太快太用力線不會鬆
  TR.tuina = (A, X) => {
    const V = part(A, X, 'back'), K = ['neck', 'lsh', 'rsh'].map(k => { const p = V.at(k); return k === 'neck' ? [p[0], p[1] + 16] : p; }), In = inset(A, X), knot = '<g stroke="#e5706a" stroke-width="7"><path d="M10 60 Q30 20 60 50 T100 70 Q70 100 50 70 T80 30 Q110 40 84 84 T30 90 Q14 74 44 44 T110 60"/></g>', free = '<g stroke="#8fc6e8" stroke-width="7"><path d="M4 40 Q60 30 116 40 M4 60 Q60 52 116 60 M4 80 Q60 74 116 80"/></g>'; const Q = K.map(p => ({ p, a: 0, l: null, e: A.pic(svg(120, 120, knot), p[0] - 60, p[1] - 60, 120, 120), f: A.pic(svg(120, 120, free), p[0] - 60, p[1] - 60, 120, 120) })); Q.forEach(q => q.f.style.opacity = 0); A.hint('手指放在打結的線上，慢慢畫圈，輕輕揉開。'); let fast = 0, lt = 0; const hand = A.pic(CLA.finger(), 0, 0, 80, 102); hand.style.display = 'none'; hand.style.pointerEvents = 'none';
    const pad = A.pic('', 100, 130, 820, 480, 'hot'); drag(pad, { down: (x, y) => { hand.style.display = 'block'; hand.style.left = x - 26 + 'px'; hand.style.top = y - 10 + 'px'; Q.forEach(q => q.l = null); lt = performance.now(); }, up: () => { hand.style.display = 'none'; }, move: (x, y, dx, dy) => { if (A.over) return; hand.style.left = x - 26 + 'px'; hand.style.top = y - 10 + 'px'; const n = performance.now(), v = Math.hypot(dx, dy) / Math.max(4, n - lt); lt = n; fast = fast * .9 + v * .1; const q = Q.find(q => q.a < 1 && near(x, y, q.p, 78)); if (!q) return; if (fast > 3.2 && KIT.fast < 2) { In.set('pain'); A.hint('太快了，輕一點、慢一點。'); q.l = null; return; } const a = Math.atan2(y - q.p[1], x - q.p[0]); if (q.l !== null) { let d = a - q.l; if (d > Math.PI) d -= 6.283; if (d < -Math.PI) d += 6.283; q.a = Math.min(1, q.a + Math.abs(d) / 17); q.e.style.opacity = 1 - q.a; q.f.style.opacity = q.a; q.e.style.transform = `rotate(${q.a * 200}deg) scale(${1 + q.a * .5})`; if (Math.random() < .12) SND.rub(); if (q.a >= 1) { SND.ok(); A.spark(...q.p, 4); In.set('happy'); if (Q.every(q => q.a >= 1)) { A.c = K[0]; A.done(); } else A.hint('鬆開了！換下一個地方。'); } } q.l = a; } }); A.next = () => { const q = Q.find(q => q.a < 1); if (!q) return null; const o = []; for (let i = 0; i <= 44; i++) o.push([q.p[0] + Math.cos(i * .45) * 40, q.p[1] + Math.sin(i * .45) * 40]); return { p: o }; };
  };

  // 針灸:打開新的針 → 輕輕放在發亮的點 → 休息一下 → 收到回收盒
  TR.acu = (A, X) => {
    const V = part(A, X, 'back'), low = X.id === 'backpain', P = (low ? [[340, 420], [460, 420], [360, 474], [440, 474]] : [[366, 176], [434, 176], [290, 232], [510, 232]]).map(p => V.at(p)), nd = svg(40, 120, '<path d="M20 60 V116" stroke-width="3"/><path d="M20 8 V60" stroke-width="11"/><path d="M20 8 V60" stroke="#f0b45a" stroke-width="5"/>', 3); let st = 0, n = 0, t, R = [], N = []; const pk = A.hot(svg(120, 150, `<rect x="6" y="6" width="108" height="138" rx="12" fill="#fff"/><path d="M6 36 H114" stroke-dasharray="8 7"/>${CLA.cross(60, 88, 18)}`, 5), 820, 400, 120, 150, () => { if (st) return; st = 1; SND.snip(); pk.remove(); A.hint('把細細的針，輕輕放在發亮的點上。'); R = P.map(p => ring(A, ...p, 26)); give2(); }, 'pulse'); A.hint('打開一包全新的針。');
    const give2 = () => { t = A.tool({ ic: nd, x: 850, y: 380, w: 56, h: 168, tip: [.5, .97], up: (x, y) => { const i = P.findIndex((p, i) => !N[i] && near(x, y, p, 42)); if (i < 0) return; t.gone(); R[i].remove(); tone(1300, .1, 'sine', 0, .06); const e = A.pic(nd, P[i][0] - 20, P[i][1] - 114, 40, 120, 'hot'); e.style.transformOrigin = '50% 100%'; e.animate([{ transform: 'rotate(7deg)' }, { transform: 'rotate(-5deg)' }, { transform: 'none' }], 420); N[i] = e; if (++n === 4) rest4(); else give2(); return 1; } }); };
    const rest4 = async () => { st = 2; A.hint('請他放輕鬆，休息一下。'); const z = [0, 1, 2].map(i => A.pic(ICN.star, 420 + i * 70, 150 - i % 2 * 14, 40, 40, 'pulse')); [0, .4, .8].forEach((a, i) => tone([392, 494, 587][i], .5, 'sine', a, .05)); await A.wait(1700); z.forEach(e => e.remove()); st = 3; A.hint('好了。點一點，把針收到回收盒。'); const bx = A.pic(svg(150, 170, '<path d="M16 40 H134 L124 160 H26Z" fill="#ffd24d"/><path d="M8 22 H142 V42 H8Z" fill="#e5706a"/><path d="M50 30 H100" stroke-width="8"/>', 5), 820, 420, 140, 160); N.forEach((e, i) => { e.g = 0; e.style.pointerEvents = 'auto'; const h = A.hot('', P[i][0] - 32, P[i][1] - 100, 64, 116, () => { if (e.g) return; e.g = 1; h.remove(); SND.coin(); mv(e, [{ transform: 'none' }, { transform: `translate(${890 - P[i][0]}px,${440 - P[i][1]}px) scale(.5)`, opacity: 0 }], 420); if (N.every(e => e.g)) { bx.classList.add('pulse'); A.c = [512, 380]; A.done(); } }); e.h = h; }); };
    A.next = () => st === 0 ? { p: [pk.mid] } : st === 1 ? t.to(P[P.findIndex((p, i) => !N[i])]) : st === 3 ? (e => e ? { p: [e.h.mid] } : null)(N.find(e => !e.g)) : null;
  };
  // 拔罐:放上去 → 停一下 → 拿起來,留下圓圓的印子
  TR.cup = (A, X) => {
    const V = part(A, X, 'back'), P = ['lsh', 'rsh', 'lback', 'rback'].map(k => V.at(k)), C = c => svg(110, 120, `<path d="M20 108 Q4 40 40 24 Q40 6 55 6 Q70 6 70 24 Q106 40 90 108 Q55 122 20 108Z" fill="${c}" fill-opacity=".75"/><path d="M32 50 Q36 38 46 34" stroke="#fff" stroke-width="7"/>`, 5), S = A.swatch(['#a8dcf5', '#c8b8e8', '#fbd0e0', '#b8e4b0'], sw); let n = 0, st = 0, t; const N = [], R = P.map(p => ring(A, ...p, 48)); A.hint('把罐子一個一個放到背上。'); const giv = () => { t = A.tool({ ic: C(S.v), x: 810, y: 430, w: 120, h: 130, tip: [.5, .85], up: (x, y) => { const i = P.findIndex((p, i) => !N[i] && near(x, y, [p[0], p[1] + 20], 66)); if (i < 0) return; t.gone(); R[i].remove(); tone(220, .16, 'sine', 0, .2, 120); const p = P[i], e = A.pic(C(S.v), p[0] - 60, p[1] - 90, 120, 130); e.animate([{ transform: 'scale(1.12,.85)' }, { transform: 'none' }], 240); N[i] = e; if (++n === 4) wait4(); else giv(); return 1; } }); }; giv();
    const wait4 = async () => { st = 1; S.hide(); A.hint('停一下下，請他放輕鬆。'); const c = A.pic(CLA.ASK.start[0], 820, 420, 110, 110, 'pulse'); await A.wait(1700); c.remove(); st = 2; A.hint('時間到了，點一點，把罐子輕輕拿起來。'); N.forEach((e, i) => { const h = A.hot('', P[i][0] - 60, P[i][1] - 90, 120, 130, () => { if (e.g) return; e.g = 1; h.remove(); tone(420, .1, 'triangle', 0, .24, 760); const m = A.pic(svg(100, 100, '<circle cx="50" cy="50" r="42" fill="#d88a9a" opacity=".7" stroke="#c0708a" stroke-width="5"/>'), P[i][0] - 46, P[i][1] - 34, 92, 92); m.style.zIndex = 0; mv(e, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-110px) rotate(16deg)', opacity: 0 }], 420); if (N.every(e => e.g)) { A.c = [512, 400]; A.done({ cup: 1 }); } }); e.h = h; }); }; A.val = { cup: 1 }; A.next = () => { if (st === 0) { const p = P[P.findIndex((p, i) => !N[i])]; return t.to([p[0], p[1] + 20]); } const e = N.find(e => !e.g); return st === 2 && e ? { p: [e.h.mid] } : null; };
  };

  // 洗手(洗腳):抹肥皂、搓一搓、沖乾淨
  TR.wash = (A, X) => {
    const ft = X.id === 'tinea', V = part(A, X, ft ? 'foot' : 'hand', { mark: ft ? 'tinea' : 0 }), c = V.at(ft ? 'toes' : 'palm'), G = ft ? [[-103, -10], [-35, -26], [35, -26], [98, -10], [0, 120], [-20, 220]] : [[0, 10], [-108, -210], [-34, -260], [38, -250], [108, -200], [-150, -30]], germ = i => i64(`<path d="M32 12 Q50 10 50 30 Q54 50 34 50 Q12 52 14 32 Q12 12 32 12Z" fill="${['#a8dc9c', '#c8b8e8', '#ffd98a'][i % 3]}"/><circle cx="26" cy="28" r="3" fill="#4a3826"/><circle cx="40" cy="28" r="3" fill="#4a3826"/><path d="M27 38 q6 5 12 0"/>`); const D = G.map((g, i) => A.pic(germ(i), c[0] + g[0] - 22, c[1] + g[1] - 22, 44, 44)); A.hint(ft ? '抹上肥皂，腳趾縫也要洗。' : '抹上肥皂，每根手指都搓一搓。'); let nx = CLN.soap(A, c, G, () => { D.forEach(e => e.remove()); A.hint('用水沖乾淨。'); const lo = G.map(g => [g[0], g[1]]), w = CLN.stream(A, 40), fa = A.pic(i64('<circle cx="32" cy="32" r="26" fill="#8fc6e8"/><path d="M32 12 V52 M12 32 H52" stroke="#fff" stroke-width="8"/>'), 820, 300, 110, 110, 'hot pulse'); A.pic(svg(420, 90, '<path d="M4 34 H380 Q400 34 400 56 V86" stroke-width="34"/><path d="M4 34 H380 Q400 34 400 56 V86" stroke="#c4d4dc" stroke-width="24"/>', 5), c[0] - 20, V.y - 10, 420, 90).style.transform = 'scaleX(-1)'; w.set(c[0], V.y + 60, 330); let s = 0; const B = () => $$('.bb', A.el), n0 = B().length; A.hold(fa, dt => { if (s >= 1.6) return; s += dt; if (Math.random() < .25) SND.water(); const L = B(); L.slice(0, L.length - Math.ceil(n0 * (1 - s / 1.6))).forEach(e => e.remove()); if (s >= 1.6) { L.forEach(e => e.remove()); w.show(0); fa.remove(); nx = CLN.dry(A, c, G.slice(0, 4), () => X.id === 'conj' ? eyes() : (A.c = c, A.done()), ft ? '用毛巾擦乾，腳趾縫也要擦。' : '用自己的毛巾擦乾。'); } }, { down: () => w.show(1), up: () => w.show(0) }); nx = () => ({ p: [[875, 355]], hold: 2000 }); void lo; });
    const eyes = () => { $$('.cl-p', A.el).forEach(e => e.remove()); A.hint('手乾淨了，再輕輕擦掉眼睛旁邊的分泌物。'); const E = A.pic(CLA.eyesBig(NPC[X.npc], { red: 1 }), 82, 190, 860, 360); E.firstChild.style.overflow = 'hidden'; const P = [[150, 390], [430, 390], [594, 390], [874, 390]], W = P.map(p => A.pic(i64('<path d="M12 36 Q8 20 26 22 Q34 10 46 22 Q58 30 48 44 Q30 56 12 36Z" fill="#ffe48a"/>'), p[0] - 26, p[1] - 26, 52, 52)), s = A.spots(P, 44, (q, i) => { W[i].remove(); SND.rub(); }), t = A.tool({ ic: i64('<path d="M12 40 Q2 30 12 22 Q14 8 28 12 Q40 4 48 16 Q62 20 56 34 Q60 48 46 50 Q34 60 24 50 Q12 52 12 40Z" fill="#fff"/>'), x: 470, y: 560, w: 86, h: 86, stay: 1, on: (x, y) => { s.hit(x, y); if (!s.left()) { A.c = [512, 380]; A.done(); } } }); nx = () => t.to(...s.rest()); }; A.next = () => nx();
  };

  // 墊高:側面看躺著的他,枕頭一個一個放進去,就慢慢抬高
  TR.raise = (A, X) => {
    const id = X.id, n = NPC[X.npc], M = id === 'gerd' ? 'head' : id === 'wrist' ? 'arm' : 'leg', S = A.swatch(COL, sw, c => { if (t) t.e.innerHTML = pil(c); }), pil = c => svg(170, 70, `<path d="M12 14 Q85 0 158 14 Q170 35 158 56 Q85 70 12 56 Q0 35 12 14Z" fill="${c}"/>`, 5); let k = 0; var t; const hd = `<g transform="translate(${n.kid ? '79 104' : '80 150'}) scale(1.25)">${npc(X.npc, { mood: 'ok', nobody: 1 }).replace(/<svg [^>]*>|<\/svg>/g, '')}</g>`, band = X.left.wrap ? `<path d="M700 250 V300" stroke="${X.left.wrap.c}" stroke-width="40" stroke-linecap="butt"/>` : '';
    const L = (d, w) => `<path d="${d}" stroke-width="${w + 9}"/><path d="${d}" stroke="${n.fur}" stroke-width="${w}"/>`, tor = `<path d="M250 236 Q380 190 520 236 L520 318 Q380 336 250 310Z" fill="${n.cl}"/>`, bdy = A.pic(svg(960, 460, `<path d="M20 336 H920 V384 H20Z" fill="#a8dcc8"/><path d="M20 336 H920 V352 H20Z" fill="#fff"/><path d="M60 384 V446 M880 384 V446" stroke-width="16"/>${M === 'head' ? `${L('M500 286 H820', 58)}<ellipse cx="838" cy="270" rx="24" ry="36" fill="${n.fur}"/><g class="up" style="transform-origin:510px 330px"><path d="M40 318 H510 V338 H40Z" fill="#fff"/>${tor}${hd}</g>` : `${M === 'leg' ? L('M500 300 H810', 52) : L('M500 286 H820', 58)}<ellipse cx="838" cy="280" rx="24" ry="36" fill="${n.fur}"/><rect x="50" y="250" width="200" height="86" rx="36" fill="#fff"/>${tor}${hd}<g class="up" style="transform-origin:${M === 'leg' ? '520px 300px' : '330px 270px'}">${M === 'leg' ? `${L('M520 280 H800', 54)}<ellipse cx="826" cy="262" rx="24" ry="36" fill="${n.fur}"/>${band}` : `${L('M330 270 H600', 44)}<circle cx="612" cy="270" r="30" fill="${n.fur}"/>${X.left.splint || X.left.cast ? `<path d="M500 270 H586" stroke="${(X.left.cast || X.left.splint).c}" stroke-width="56" stroke-linecap="butt"/>` : ''}`}</g>`}`, 5), 32, 200, 960, 460), up = $('.up', bdy); up.style.transition = 'transform .4s'; up.style.transformBox = 'view-box';
    const at = M === 'head' ? [200, 540] : M === 'arm' ? [600, 500] : [800, 530], dir = M === 'head' ? 1 : -1; const dot = ring(A, at[0], at[1] - 20, 70); A.hint(M === 'head' ? '把墊子放到床頭下面，讓上半身高一點。' : M === 'arm' ? '把枕頭放到手的下面，讓手抬高。' : '把枕頭放到腳的下面，讓腳抬高。'); const giv = () => { t = A.tool({ ic: pil(S.v), x: 770, y: 150, w: 170, h: 70, up: (x, y) => { if (!near(x, y, [at[0], at[1] - 40 - k * 20], 120)) return; t.gone(); SND.soft(); const e = A.pic(pil(S.v), at[0] - 95, at[1] - 22 - k * 40, 190, 64); e.style.zIndex = 0; k++; up.style.transform = `rotate(${dir * k * (M === 'head' ? 6 : 8)}deg)`; dot.style.transform = `translateY(${-k * 34}px)`; if (k === 3) { dot.remove(); A.c = [at[0], at[1] - 120]; A.done(); } else giv(); return 1; } }); }; bdy.style.zIndex = 1; giv(); A.next = () => t.to([at[0], at[1] - 40 - k * 20]);
  };

  // 頭可以單獨轉的正面圖
  const clipP = (h, poly, org) => `<div class="seg" style="position:absolute;inset:0;clip-path:polygon(${poly});transform-origin:${org}">${h}</div>`;
  TR.walk = (A, X) => {
    if (X.id === 'neck') {      // 慢慢轉一轉,不用轉到底
      const nb = NPC[X.npc].kid ? 62 : 51, F = body(A, X, { w: 440, c: [80, 110], y: 380 }), P = [-1, 1].map(s => A.pic(ICN.flower || ICN.star, 512 + s * 250 - 44, 230, 88, 88, 'pulse')); let a = 0, md = '', got = [0, 0]; const set = m => { if (m === md) return; md = m; const h = CLA.patient(X.npc, { id: X.id, left: X.left, mood: m, arm: 'down' }); F.e.innerHTML = clipP(h, `-20% ${nb}%,120% ${nb}%,120% 110%,-20% 110%`, '0 0') + clipP(h, `-60% -40%,160% -40%,160% ${nb + 2.4}%,-60% ${nb + 2.4}%`, `50% ${nb + 1}%`); rot(); }, rot = () => { $$('.seg', F.e)[1].style.transform = `rotate(${a}deg)`; }; set('ok'); A.hint('扶著頭，慢慢轉向左邊的小花，再轉向右邊。'); const p = F.at(80, 70), h = A.pic('', p[0] - 100, p[1] - 90, 200, 180, 'hot'); drag(h, { move: (x, y, dx) => { if (A.over) return; const v = clamp(dx * .07, -1.2, 1.2); a = clamp(a + v, -10, 10); rot(); const i = a <= -9.8 ? 0 : a >= 9.8 ? 1 : -1; if (i >= 0 && !got[i]) { got[i] = 1; P[i].classList.remove('pulse'); P[i].style.opacity = .4; SND.bell(); set('happy'); if (got[0] && got[1]) { A.c = p; A.done(); } } } }); A.next = () => ({ p: [p, ...(got[0] ? [] : [[p[0] - 130, p[1]], [p[0] - 300, p[1]], [p[0] - 60, p[1]]]), [p[0] + 200, p[1]], [p[0] + 360, p[1]]] }); return;
    }
    // 散步:左腳、右腳輪流點;路上會遇到不同的東西
    A.bg(CLA.BG.park()); const N = 7, back = X.id === 'backpain', P = Array.from({ length: N }, (_, i) => [150 + i * 120, 590 + (i % 2 ? -34 : 26)]); let k = 0; const meet = shuf(['flower', 'fish', 'ball', 'star']).slice(0, 2), M = meet.map((m, i) => A.pic(m === 'flower' ? ICN.flower || I.flower : m === 'star' ? i64('<path d="M32 32 Q8 2 6 24 Q6 40 32 34 Q58 40 58 24 Q56 2 32 32Z" fill="#ffb8d0"/><path d="M32 22 V44" stroke-width="5"/>') : m === 'ball' ? I.ball : I.flower || I.ball, 330 + i * 360, 330 + i * 40, 76, 76)); A.hint(back ? '跟著腳印，慢慢走，一步一步來。' : '照順序點腳印，陪他散步。'); const foot = (l, on) => i64(`<g transform="${l ? 'scale(-1 1) translate(-64 0)' : ''}" ><ellipse cx="32" cy="40" rx="16" ry="19" fill="${on ? '#fff3c4' : '#fff'}"/><circle cx="16" cy="16" r="6" fill="#fff"/><circle cx="29" cy="11" r="6.5" fill="#fff"/><circle cx="43" cy="15" r="6" fill="#fff"/></g>`), B = P.map((p, i) => A.hot(foot(i % 2, 0), p[0] - 38, p[1] - 38, 76, 76, () => { if (i !== k) return; k++; B[i].classList.remove('pulse'); B[i].style.opacity = .35; tone(i % 2 ? 330 : 262, .12, 'triangle', 0, .2); F.e.style.transform = `translateX(${i * 120}px)`; F.e.firstChild.style.animation = 'none'; void F.e.offsetWidth; F.e.firstChild.style.animation = 'hop .35s'; if (i === 2 || i === 5) { const m = M[i === 2 ? 0 : 1]; m.classList.add('pulse'); SND.bell(); A.heart(P[i][0], 380); } if (k < N) B[k].classList.add('pulse'); else { F.set({ mood: 'happy' }); A.c = [860, 420]; X.id === 'shoulder' ? arms() : A.done(); } })); const F = body(A, X, { w: 170, c: [80, 210], x: 150, y: 590, p: { mood: 'ok' } }); F.e.style.pointerEvents = 'none'; F.e.classList.add('mv'); B[0].classList.add('pulse');
    let st = 0, u = 0, up = 0; const arms = () => { st = 1; $$('.cl-p', A.el).forEach(e => e.remove()); A.hint('手往上舉，再慢慢放下來。往上推兩次。'); const G = body(A, X, { w: 340, c: [80, 110], y: 390, p: { arm: 'down', mood: 'ok' } }), h = A.pic('', 312, 150, 400, 470, 'hot'); let d = 0; drag(h, { down: () => { d = 0; up = 0; }, move: (x, y, dx, dy) => { d += dy; if (!up && d < -110) { up = 1; SND.pull(); G.set({ arm: 'up', mood: 'happy' }); d = 0; } else if (up && d > 110) { up = 0; d = 0; SND.soft(); G.set({ arm: 'down', mood: 'ok' }); if (++u === 2) { A.c = [512, 340]; A.done(); } } } }); }; A.next = () => st ? { p: [[512, 480], [512, 250], [512, 480], [512, 250], [512, 480]] } : k < N ? { p: [B[k].mid] } : null;
  };

  // 深呼吸:按住肚子慢慢變大,放開吐氣,吹動風車
  TR.breathe = (A, X) => {
    const F = body(A, X, { w: 440, c: [80, 110], x: 400, y: 390, p: { mood: 'ok' } }), c = F.at(80, 156), b = A.pic(svg(200, 200, '<circle cx="100" cy="100" r="90" fill="#cdeefa" fill-opacity=".65" stroke="#8fc6e8" stroke-width="7"/>'), c[0] - 100, c[1] - 100, 200, 200, 'hot'), wm = A.pic(i64('<path d="M32 28 Q14 26 14 8 Q32 10 32 28Z" fill="#f29a94"/><path d="M32 28 Q34 10 52 10 Q50 28 32 28Z" fill="#ffd24d"/><path d="M32 28 Q50 30 50 48 Q32 46 32 28Z" fill="#8fc6e8"/><path d="M32 28 Q30 46 12 46 Q14 28 32 28Z" fill="#a8dc9c"/><circle cx="32" cy="28" r="4" fill="#fff"/>'), 720, 250, 200, 200); A.pic(svg(20, 260, '<path d="M10 4 V256" stroke-width="14"/><path d="M10 4 V256" stroke="#fff" stroke-width="6"/>'), 810, 350, 20, 260).style.zIndex = 0; wm.firstChild.style.transformOrigin = '50% 44%'; let q = 0, on = 0, n = 0, rot = 0, v = 0; b.style.transform = 'scale(.6)'; A.hint('按住他的肚子，慢慢吸氣；放開，慢慢吐氣。');
    A.hold(b, dt => { on = 1; if (v > 1) v = 1; q = Math.min(1, q + dt / 1.5); if (q >= 1 && !A.f) { A.f = 1; SND.bell(); b.classList.add('pulse'); A.hint('吸飽了，放開，慢慢吐氣。'); } }, { down: () => { noise(.8, 0, .04, 700); F.set({ mood: 'wow' }); }, up: () => { if (q > .7) { n++; v = 9; noise(1.2, 0, .06, 1200); F.set({ mood: 'happy' }); A.hint(n < 3 ? '很好，再一次。按住，慢慢吸氣。' : '身體放鬆了。'); if (n === 3) { A.c = [512, 330]; A.done(); } } on = 0; A.f = 0; b.classList.remove('pulse'); } }); A.loop(dt => { if (!on) q = Math.max(0, q - dt / 1.1); v *= Math.max(0, 1 - dt * .8); rot += v * dt * 90; wm.firstChild.style.transform = `rotate(${rot}deg)`; b.style.transform = `scale(${.6 + q * .55})`; }); A.next = () => q > .1 && !on ? null : { p: [c], hold: 1900 };
  };

  // 觀察:三次去看他,把一樣的表情貼在記錄表上
  TR.watch = (A, X) => {
    const MD = ['ok', 'happy', 'sleep', 'sad'], seq = [['ok', 'sad', 'ok'][rnd(3)], pick1(['ok', 'sleep']), 'happy'], tl = ['moon', 'star', 'heart']; let k = 0, t3 = []; A.hint('看看他現在的樣子，選一樣的表情貼上去。'); const F = body(A, X, { w: 360, x: 250, y: 380, c: [80, 100], p: { mood: seq[0], st: 'calm' } }); const vb = NPC[X.npc].kid ? '30 62 100 90' : '20 10 120 122', fc = m => npc(X.npc, { mood: m, nobody: 1 }).replace('0 0 160 220', vb); A.pic(svg(480, 200, `<rect x="5" y="5" width="470" height="190" rx="20" fill="#fffdf4"/><path d="M160 14 V186 M320 14 V186" stroke="#d8cba0"/>${[0, 1, 2].map(i => `<circle cx="${82 + i * 158}" cy="110" r="54" stroke-dasharray="9 9" stroke="#c9b48a"/>`).join('')}`, 5), 480, 160, 480, 200); const C = [0, 1, 2].map(i => [562 + i * 158, 270]); C.forEach((c, i) => A.pic(CLA.ASK.start[0], c[0] - 72, 166, 44, 44)); const cur3 = A.pic('', C[0][0] - 62, C[0][1] - 62, 124, 124, 'cl-dot pulse mv'); void tl;
    const opt = () => { t3.forEach(t => t.gone()); const O = shuf([seq[k], ...shuf(MD.filter(m => m !== seq[k])).slice(0, 2)]); t3 = O.map((m, i) => { const t = A.tool({ ic: `<div class="item" style="width:120px;height:120px;border-radius:50%;padding:12px">${fc(m)}</div>`, x: 520 + i * 148, y: 470, w: 120, h: 120, up: (x, y) => { if (!near(x, y, C[k], 80)) return; if (m !== seq[k]) { SND.soft(); A.hint('再看看他的眼睛和嘴巴，找一樣的。'); return; } t.gone(); SND.pop(); A.pic(fc(m), C[k][0] - 48, C[k][1] - 48, 96, 96); nextT(); return 1; } }); t.m = m; return t; }); };
    const nextT = async () => { k++; t3.forEach(t => t.gone()); if (k === 3) { A.c = [720, 260]; return A.done(); } cur3.style.transform = `translateX(${k * 158}px)`; A.hint('過一會兒，再來看看他。'); const d = A.pic('', 0, 0, 1024, 768); d.style.cssText += ';background:#ffe8b8;pointer-events:none'; d.animate([{ opacity: 0 }, { opacity: .6 }, { opacity: 0 }], 900 / KIT.fast); await A.wait(450); F.set({ mood: seq[k], st: 'calm' }); await A.wait(450); d.remove(); A.hint('他現在是什麼表情？貼上一樣的。'); opt(); }; opt(); A.next = () => { const t = t3.find(t => !t.off && t.m === seq[k]); return t ? t.to(C[k]) : null; };
  };

  // 補牙:清乾淨 → 補材料 → 照藍光 → 亮晶晶
  TR.tooth = (A, X) => {
    const n = NPC[X.npc], E = A.pic(CLA.teeth(n, 1), 82, 160, 860, 420), c = [279, 458]; let st = 0, k = 0, s = 0, t; const rg = ring(A, ...c, 48); A.hint('用小刷子，把黑黑的地方刷乾淨。'); const br = A.tool({ ic: svg(150, 150, '<path d="M30 120 L134 16" stroke-width="17"/><path d="M30 120 L134 16" stroke="#8fc6e8" stroke-width="9"/><path d="M8 128 L22 142 L42 122 L28 108Z" fill="#fff"/>', 4), x: 800, y: 480, w: 130, h: 130, tip: [.15, .85], stay: 1, on: (x, y, dx, dy) => { if (st || !near(x, y, c, 56)) return; k += Math.hypot(dx, dy); if (k % 70 < Math.hypot(dx, dy)) { SND.rub(); A.pic(i64('<circle cx="32" cy="32" r="18" fill="#fff" fill-opacity=".9" stroke="#8fc6e8"/>'), x - 16 + rnd(20), y - 20, 30, 30, 'fade'); } if (k > 560) { st = 1; br.gone(); SND.ok(); A.hint('把補牙的材料放進洞裡。'); t = A.tool({ ic: i64('<path d="M14 40 Q8 20 28 18 Q48 12 52 32 Q54 50 34 50 Q18 52 14 40Z" fill="#fffef4"/>'), x: 800, y: 480, w: 100, h: 100, up: (x, y) => { if (!near(x, y, c, 60)) return; t.gone(); SND.pop(); st = 2; A.pic(i64('<path d="M14 40 Q8 20 28 18 Q48 12 52 32 Q54 50 34 50 Q18 52 14 40Z" fill="#fffef4" stroke-width="2"/>'), c[0] - 30, c[1] - 30, 60, 60); A.hint('用小燈照著，讓它變硬。'); t = A.tool({ ic: svg(170, 80, '<rect x="60" y="18" width="104" height="44" rx="18" fill="#fff"/><path d="M8 40 H62" stroke-width="20"/><path d="M8 40 H62" stroke="#8fc6e8" stroke-width="12"/>', 4), x: 790, y: 500, w: 170, h: 80, tip: [.05, .5], stay: 1 }); return 1; } }); } } });
    const gl = A.pic('', c[0] - 100, c[1] - 100, 200, 200, 'cl-dark'); gl.style.background = 'radial-gradient(circle,rgba(90,160,255,.75),rgba(90,160,255,0) 70%)'; gl.style.opacity = 0; A.loop(dt => { if (st !== 2 || A.over) return; if (near(...t.tip(), c, 60)) { s += dt; gl.style.opacity = 1; if (s > 1.4) { gl.style.opacity = 0; rg.remove(); E.innerHTML = CLA.teeth(n, 0, 1); $$('.cl-p', A.el).forEach(e => { if (e !== E && !e.classList.contains('cl-tool')) e.remove(); }); A.c = c; A.done(); } } else { gl.style.opacity = 0; s = 0; } }); A.next = () => { if (st === 0) { const o = []; for (let i = 0; i < 12; i++) o.push([c[0] + (i % 2 ? 34 : -34), c[1] - 12 + (i % 4) * 7]); return br.to(...o); } return st === 1 ? t.to(c) : { ...t.to(c), hold: 1700 }; };
  };
})();

/* ---------- 獸醫室 ----------
   PAGE.clinic.vet({ sp, name, a, id, done }):蓋在現在的畫面上面,不動呼叫的那一頁。
   看一看(找三個地方)→ 檢查 → 三選一 → 一起照顧 → 叮嚀。看完呼叫 done(true),中途離開呼叫 done(false);也會回傳 Promise */
(() => {
  const VT = CLN.VT, { near, ring, rinse, dry, mv, COL, swc: sw } = CLN, I = CLA.items, i64 = CLA.i64;
  // 動物身上的位置(圖 160×130)
  const SPOT = { pig: { skin: [60, 60], leg: [50, 112], head: [116, 66], belly: [70, 92] }, dairy: { skin: [60, 52], leg: [48, 112], head: [122, 60], belly: [70, 88] }, sheep: { skin: [60, 56], leg: [48, 114], head: [120, 62], belly: [70, 88] }, goat: { skin: [60, 60], leg: [48, 114], head: [122, 54], belly: [62, 82] }, chicken: { skin: [66, 80], leg: [74, 118], head: [98, 40], belly: [70, 94] }, duck: { skin: [62, 84], leg: [70, 118], head: [104, 44], belly: [70, 96] } };
  const SEE = { pigSun: ['skin', 'belly', 'head'], cowHoof: ['skin', 'belly', 'leg'], sheepStone: ['leg', 'belly', 'head'], henMite: ['leg', 'head', 'skin'], goatBloat: ['belly', 'head', 'skin'], duckFoot: ['belly', 'leg', 'head'] };
  const OV = { pigSun: '<path d="M40 50 Q66 38 92 52 Q96 66 70 68 Q42 70 40 50Z" fill="#f0605c" opacity=".5" stroke="none"/><path d="M52 52 l7 5 l-7 4 M74 50 l7 5 l-7 4" stroke="#fff3ec" stroke-width="3"/>', goatBloat: '<ellipse cx="62" cy="76" rx="32" ry="24" fill="#fff" opacity=".3" stroke="none"/><path d="M36 58 Q26 76 38 94" stroke-width="3"/>' };
  const pic = (V, w, cls = '', ok) => {
    const ov = ok ? '' : OV[V.c.id] || '';
    const body = V.a.id && PAGE.ranch?.vetArt
      ? PAGE.ranch.vetArt(V.a, ov)
      : animal(V.a, { ov, wear: T.wear[V.a.id], shorn: V.a.sp === 'sheep' });
    return `<div class="${cls}" style="width:${w}px">${body}</div>`;
  };
  // 檢查時要看的地方:近的圖。sp:要用燈照的
  const footPic = V => { const id = V.c.id; return id === 'duckFoot' ? CLA.web({ ov: V.clean ? DOT : MUD + DOT }) : CLA.hoof({ leg: id === 'cowHoof' ? '#fffaf0' : '#efdcc4', long: id === 'cowHoof' && !V.trim, ov: (id === 'sheepStone' && !V.pick ? STONE : '') + (V.clean ? '' : MUDH) }); };
  const DOT = '<ellipse cx="258" cy="286" rx="46" ry="38" fill="#c9742c"/><ellipse cx="258" cy="286" rx="19" ry="15" fill="#6a4028"/>', MUD = '', MUDH = '', STONE = '<path d="M236 280 Q232 256 256 254 Q286 254 284 282 Q276 304 254 300 Q240 298 236 280Z" fill="#b8b4ac"/>';
  const close = (A, V) => { const d = V.c.id === 'duckFoot', w = d ? 616 : 624, h = d ? 506 : 552; A.pic(footPic(V), 200, 130, w, h, 'ft'); const k = w / (d ? 560 : 520); return { at: (x, y) => [200 + x * k, 130 + y * k], re: () => { $('.ft', A.el).innerHTML = footPic(V); } }; };
  const mud = i => i64(`<path d="M10 36 Q4 16 28 14 Q50 8 56 28 Q62 48 38 52 Q14 56 10 36Z" fill="${['#8a6a48', '#a07c54', '#75583a'][i % 3]}"/>`);
  const who2 = m => ({ n: '獸醫', pic: CLA.vetP(m) });

  VT.shade = (A, V) => {      // 帶到遮蔭的地方
    A.bg(CLA.BG.yard()); A.pic(svg(420, 420, '<path d="M50 410 V130 M370 410 V130" stroke-width="22"/><path d="M50 410 V130 M370 410 V130" stroke="#c99a5c" stroke-width="13"/><path d="M4 140 L210 20 L416 140Z" fill="#e5806c"/><path d="M20 400 H400" stroke="#4a7a3c" stroke-width="30" opacity=".35"/>', 6), 580, 200, 420, 420).style.zIndex = 0; A.hint(`帶${V.name}到遮蔭的地方。`); const t = A.tool({ ic: pic(V, 280, 'pa-s1'), x: 60, y: 390, w: 280, h: 228, tip: [.5, .6], up: (x, y) => { if (!near(x, y, [790, 500], 170)) return; t.put(790, 510); t.lock(); A.c = [790, 440]; A.heart(790, 400); A.done(); return 1; } }); A.next = () => t.to([790, 500]);
  };
  VT.vet = (A, V) => {      // 請獸醫來看:用聽診器聽三個地方,獸醫寫下來
    A.pic(CLA.vetP('happy', 'wave'), 760, 170, 220, 302); A.pic(pic(V, 560), 130, 210, 560, 455); const Q = SPOT[V.a.sp], k = 3.5, P = ['skin', 'belly', 'head'].map(s => [130 + Q[s][0] * k, 210 + Q[s][1] * k]), R = P.map(p => ring(A, ...p, 40)), s = A.spots(P, 46, (q, i) => { R[i].remove(); [0, .22].forEach(a => tone(80, .12, 'sine', a, .3)); A.heart(q.x, q.y - 40); }); A.hint('幫獸醫拿聽診器，聽一聽三個地方。'); const t = A.tool({ ic: CLA.EXAM.steth[0], x: 800, y: 500, w: 130, h: 130, tip: [.5, .8], stay: 1, on: (x, y) => { s.hit(x, y); if (!s.left()) { A.c = P[1]; A.done(); } } }); A.next = () => t.to(...s.rest());
  };
  VT.clean = (A, V) => {
    const F = close(A, V), d = V.c.id === 'duckFoot', c = F.at(260, d ? 280 : 290), G = d ? [[-120, 30], [-60, -40], [0, 40], [70, -30], [130, 30]] : [[-120, 20], [-60, -50], [4, 30], [64, -40], [124, 24]]; A.hint('用水把泥巴沖掉，慢慢來回移動。'); const r = rinse(A, c, G, { dirt: mud, x: 860, y: 160 }, () => { V.clean = 1; A.c = c; A.done(); }); $$('.cl-p.mv', A.el).forEach(e => { e.style.width = e.style.height = '70px'; e.style.marginLeft = e.style.marginTop = '-15px'; }); A.next = r.next;
  };
  VT.trim = (A, V) => {      // 受過訓練的人修蹄:沿著虛線磨平
    V.clean = 1; const F = close(A, V), y = 392, P = [90, 160, 230, 300, 370, 430].map(x => F.at(x, y)); A.pic(CLA.vetP('happy'), 20, 200, 150, 206); A.hint('跟獸醫一起，沿著虛線慢慢磨平。'); const ln = A.pic(svg(440, 10, '<path d="M4 5 H436" stroke="#5a8ab0" stroke-dasharray="14 12"/>', 6), F.at(76, y)[0], P[0][1] - 5, 440, 10); const s = A.spots(P, 40, q => { SND.rub(); for (let i = 0; i < 3; i++) { const e = A.pic(i64('<path d="M12 30 q20 -14 40 4 q-20 14 -40 -4Z" fill="#b09a88"/>'), q.x - 16 + rnd(24), q.y, 30, 30); e.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${rnd(60) - 30}px,110px) rotate(120deg)`, opacity: 0 }], 600).onfinish = () => e.remove(); } }), t = A.tool({ ic: svg(230, 80, '<path d="M150 40 H222" stroke-width="24"/><path d="M150 40 H222" stroke="#e8a85c" stroke-width="15"/><rect x="6" y="18" width="150" height="44" rx="8" fill="#c4ccd0"/><path d="M24 26 L36 54 M50 26 L62 54 M76 26 L88 54 M102 26 L114 54 M128 26 L140 54" stroke-width="3"/>', 5), x: 780, y: 560, w: 220, h: 76, tip: [.3, .5], stay: 1, on: (x, y) => { s.hit(x, y); if (!s.left() && !A.over) { V.trim = 1; F.re(); ln.remove(); A.c = F.at(260, 380); A.done(); } } }); A.next = () => t.to(...s.rest());
  };
  VT.pick = (A, V) => {      // 挑出小石頭:先撥一撥,再拉出來
    V.clean = 1; V.pick = 1; const F = close(A, V), c = F.at(260, 278); let k = 0; const w = 74, st = A.pic(svg(74, 74, '<path d="M8 40 Q4 10 36 8 Q70 8 66 42 Q56 68 32 64 Q12 62 8 40Z" fill="#b8b4ac"/><path d="M24 24 q8 -8 18 -4" stroke="#fff" stroke-width="4"/>', 4), c[0] - w / 2, c[1] - w / 2, w, w, 'mv'); ring(A, ...c, 60); A.hint('扶穩牠的腳，用小鉤子左右撥一撥石頭。'); const t = A.tool({ ic: svg(150, 150, '<path d="M134 16 L44 106 Q20 130 14 104" stroke-width="15"/><path d="M134 16 L44 106 Q20 130 14 104" stroke="#d8e4ea" stroke-width="7"/><path d="M134 16 L92 58" stroke="#e8a85c" stroke-width="13"/>', 5), x: 820, y: 430, w: 140, h: 140, tip: [.12, .74], stay: 1, on: (x, y, dx) => { if (A.over || !near(x, y, c, 62)) return; k += Math.abs(dx); st.style.transform = `rotate(${Math.sin(k / 20) * 16}deg) translateY(${Math.min(20, k / 20)}px)`; if (k % 60 < Math.abs(dx)) SND.rub(); if (k > 420) { SND.coin(); st.style.transform = 'translate(60px,300px) rotate(200deg)'; st.style.opacity = 0; A.c = c; A.done(); } } }); A.next = () => { const o = []; for (let i = 0; i < 10; i++) o.push([c[0] + (i % 2 ? 40 : -40), c[1]]); return t.to(...o); };
  };
  VT.dust = (A, V) => {      // 清雞舍的縫隙:把躲在裡面的蟎刷出來
    A.pic(svg(860, 460, `<rect x="5" y="5" width="850" height="450" rx="16" fill="#d9ae70"/><path d="M5 110 H855 M5 220 H855 M5 330 H855" stroke="#6a4a2c" stroke-width="13"/><path d="M430 5 V110 M260 110 V220 M600 110 V220 M430 220 V330 M260 330 V455 M620 330 V455" stroke-width="5"/><path d="M60 60 h70 M520 60 h90 M80 165 h80 M680 165 h90 M120 280 h90 M540 280 h80 M60 390 h100 M700 390 h90" stroke-width="3" opacity=".35"/>`, 6), 82, 140, 860, 460); A.hint('用小刷子，把縫隙一條一條刷乾淨。'); const P = [[190, 250], [420, 250], [700, 250], [820, 360], [560, 360], [280, 360], [200, 470], [480, 470], [760, 470]], M = P.map(p => A.pic(I.mite, p[0] - 17, p[1] - 17, 34, 34)), s = A.spots(P, 40, (q, i) => { SND.rub(); mv(M[i], [{ transform: 'none', opacity: 1 }, { transform: `translate(${rnd(80) - 40}px,120px) rotate(200deg)`, opacity: 0 }], 500); }), t = A.tool({ ic: svg(170, 130, '<path d="M60 40 L160 8" stroke-width="22"/><path d="M60 40 L160 8" stroke="#e5806c" stroke-width="13"/><path d="M12 44 L84 22 L96 58 L26 82Z" fill="#8fc6e8"/><path d="M28 82 L36 112 M44 77 L52 108 M60 72 L68 102 M76 66 L84 96" stroke-width="6"/>', 5), x: 800, y: 540, w: 160, h: 122, tip: [.34, .7], stay: 1, on: (x, y) => { s.hit(x, y); if (!s.left()) { A.c = [512, 370]; A.done(); } } }); void V; A.next = () => t.to(...s.rest());
  };
  VT.soft = (A, V) => {      // 鋪上乾淨柔軟的墊料
    A.pic(svg(860, 300, '<path d="M4 40 Q430 0 856 40 V296 H4Z" fill="#c4c0b8"/><path d="M120 90 l40 14 M300 180 l50 -10 M560 80 l44 16 M700 200 l46 -8 M200 240 l34 10" stroke-width="4" opacity=".5"/>', 5), 82, 360, 860, 300); const P = [[200, 480], [350, 560], [500, 480], [660, 560], [810, 480]], s = A.spots(P, 74, q => { SND.rub(); const e = A.pic(svg(260, 130, `<path d="M6 100 Q40 20 130 16 Q230 20 254 100 Q130 140 6 100Z" fill="#ffe08a"/><path d="M50 80 l30 -30 M100 90 l16 -44 M150 88 l-6 -40 M200 84 l-24 -30 M70 104 l60 -12 M150 106 l50 -10" stroke-width="3.4"/>`, 4), q.x - 130, q.y - 60, 260, 130); e.animate([{ transform: 'translateY(-50px) scale(.6)' }, { transform: 'none' }], 260); }); A.hint('把柔軟的乾草，鋪滿硬硬的地面。'); const t = A.tool({ ic: svg(150, 130, '<path d="M8 90 Q30 16 76 14 Q130 20 142 92 Q76 130 8 90Z" fill="#ffe08a"/><path d="M36 80 l24 -34 M70 92 l6 -50 M108 84 l-16 -36" stroke-width="4"/>', 5), x: 440, y: 160, w: 160, h: 138, stay: 1, on: (x, y) => { s.hit(x, y); if (!s.left()) { t.gone(); const d = A.pic(pic(V, 250, 'pa-s1', 1), 390, 330, 250, 204); d.style.zIndex = 5; A.c = [512, 420]; A.done(); } } }); A.next = () => t.to(...s.rest());
  };
  VT.bandage = (A, V) => {      // 幫腳掌包一圈一圈的繃帶
    V.clean = 1; const F = close(A, V), c = F.at(260, 290), S = A.swatch(COL, sw, c => { if (t) t.e.innerHTML = CLN.roll(c); }); var t = A.tool({ ic: CLN.roll(S.v), x: 840, y: 430, w: 110, h: 110, stay: 1, on: (x, y) => W.on(x, y) }); const W = CLN.wrapper(A, { n: 5, a: c[0] - 130, b: c[0] + 130, c: c[1], half: 96, add: (x, w) => { A.pic(svg(60, 230, `<path d="M6 10 Q30 -2 54 10 Q62 115 54 220 Q30 232 6 220 Q-2 115 6 10Z" fill="${S.v}"/>`, 5), x - w / 2 - 6, c[1] - 112, w + 12, 224); }, done: () => { A.c = c; A.done(); } }); A.hint('拿著繃帶，上下上下，一圈一圈包好。'); A.next = () => t.to(...W.path());
  };
  VT.feed = (A, V) => {      // 先把穀物收起來、蓋緊
    A.pic(pic(V, 360), 40, 330, 360, 293); const sack = A.tool({ ic: svg(150, 180, '<path d="M24 30 Q14 100 18 168 Q76 184 134 168 Q138 100 126 30 Q76 44 24 30Z" fill="#e8c890"/><path d="M24 30 Q76 10 126 30 Q76 46 24 30Z" fill="#ffd24d"/><path d="M60 110 q16 -24 32 0 q-16 22 -32 0Z" fill="#ffd24d"/>', 5), x: 400, y: 430, w: 150, h: 180, up: (x, y) => { if (st || !near(x, y, [800, 470], 140)) return; st = 1; sack.gone(); SND.coin(); A.hint('把蓋子蓋緊，牠就打不開了。'); lid.style.pointerEvents = 'auto'; lid.classList.add('pulse'); return 1; } }), bin = A.pic(svg(230, 250, '<path d="M10 20 H220 L200 240 H30Z" fill="#8fc6e8"/><path d="M60 100 q50 -50 100 0 q-50 60 -100 0Z" fill="#ffd24d"/>', 6), 690, 380, 230, 250), lid = A.pic(svg(250, 60, '<rect x="5" y="22" width="240" height="34" rx="12" fill="#5a9ac8"/><path d="M100 22 Q100 4 125 4 Q150 4 150 22" stroke-width="10"/>', 6), 680, 190, 250, 60, 'hot'); let st = 0, d = 0; void bin; lid.style.pointerEvents = 'none'; A.hint('先把飼料收進桶子裡。'); drag(lid, { move: (x, y, dx, dy) => { if (st !== 1 || A.over) return; d = clamp(d + dy, 0, 158); lid.style.transform = `translateY(${d}px)`; if (d >= 150) { SND.pop(); lid.classList.remove('pulse'); A.c = [800, 380]; A.done(); } } }); A.next = () => st ? { p: [[805, 220 + d], [805, 400]] } : sack.to([800, 470]);
  };
  // 第二步的檢查:做一個動作,再看到結果
  const LK = {
    pigSun: [0, 0], cowHoof: ['go', 'foot'], sheepStone: ['mud', 'foot'], henMite: ['dark', 'crack'], goatBloat: [0, 'bag'], duckFoot: ['foot', 'floor']
  };
  VT.look = (A, V, i) => {
    const k = LK[V.c.id][i]; if (k === 'go') {      // 走一段路,看背
      A.hint('輕輕推一推，陪牠走一段路。'); const e = A.pic(pic(V, 360, 'pa-s1'), 60, 280, 360, 293, 'hot'); let d = 0; drag(e, { move: (x, y, dx) => { if (A.over) return; d = clamp(d + Math.max(0, dx) * .7, 0, 480); e.style.transform = `translateX(${d}px) translateY(${-Math.abs(Math.sin(d / 40)) * 8}px)`; if (d >= 400) { A.pic(svg(320, 80, '<path d="M6 74 Q160 -30 314 74" stroke="#5a8ab0" stroke-width="8" stroke-dasharray="16 12"/>'), 60 + d + 10, 300, 230, 70); A.c = [60 + d + 150, 330]; A.done(); } } }); A.next = () => ({ p: [[200 + d, 430], [Math.min(980, 200 + d + 600), 430]] }); return;
    }
    if (k === 'dark') {      // 晚上用手電筒照
      const e = A.pic(pic(V, 300), 360, 250, 300, 244); A.pic(svg(900, 40, '<path d="M10 20 H890" stroke-width="34"/><path d="M10 20 H890" stroke="#c99a5c" stroke-width="24"/>'), 62, 480, 900, 40); const P = [[250, 480], [470, 420], [760, 480]], M = P.map(p => { const m = A.pic(I.mite, p[0] - 20, p[1] - 20, 40, 40); m.style.opacity = 0; return m; }), dk = A.pic('', -1024, -768, 3072, 2304); dk.style.cssText += ';pointer-events:none;background:radial-gradient(circle 150px at 50% 50%,rgba(28,34,70,0) 70%,rgba(28,34,70,.82) 100%);z-index:3'; const go2 = (x, y) => { dk.style.transform = `translate(${x - 512}px,${y - 384}px)`; }; go2(860, 260); const s = A.spots(P, 60, (q, j) => { M[j].style.opacity = 1; SND.pop(); A.spark(q.x, q.y, 3); }); A.hint('關燈了。用手電筒照一照雞和棲木。'); const t = A.tool({ ic: svg(150, 80, '<path d="M60 22 H140 V58 H60Z" fill="#5a9ac8"/><path d="M12 6 L60 20 V60 L12 74Z" fill="#ffd24d"/>', 5), x: 850, y: 540, w: 130, h: 70, tip: [.1, .5], stay: 1, on: (x, y) => { go2(x, y); s.hit(x, y); if (!s.left()) { A.c = P[1]; A.done(); } } }); void e; A.next = () => t.to(...s.rest()); return;
    }
    if (k === 'crack') { A.pic(svg(700, 380, '<path d="M10 60 L350 6 L690 60 V370 H10Z" fill="#e8c08a"/><path d="M60 110 H640 V350 H60Z" fill="#a8743c"/><path d="M350 110 V350" stroke-width="16"/><path d="M70 300 q60 -50 130 -4 q60 -40 130 6 v40 H70Z M366 300 q60 -50 130 -4 q60 -40 130 6 v40 H366Z" fill="#ffe08a"/>', 6), 162, 170, 700, 380); return lensOn(A, [[226, 290], [512, 330], [800, 290]], I.mite, '用放大鏡，看看產蛋箱的小縫。'); }
    if (k === 'bag') { A.pic(svg(420, 420, '<path d="M60 70 Q40 220 50 400 Q210 430 370 400 Q380 220 350 70 Q210 110 60 70Z" fill="#e8c890"/><path d="M60 70 Q200 10 350 70 Q210 110 60 70Z" fill="#ffd24d"/><path d="M150 250 q60 -80 120 0 q-60 76 -120 0Z" fill="#ffd24d"/>', 7), 302, 160, 420, 420); return lensOn(A, [[420, 230], [600, 230], [740, 560]], i64('<circle cx="20" cy="36" r="8" fill="#ffd24d"/><circle cx="38" cy="30" r="8" fill="#ffd24d"/><circle cx="44" cy="46" r="8" fill="#ffd24d"/>'), '用放大鏡，看看飼料袋。'); }
    if (k === 'floor') { A.pic(svg(860, 420, '<rect x="5" y="5" width="850" height="410" rx="24" fill="#c4c0b8"/><path d="M80 90 l50 16 M300 60 l60 20 M560 120 l50 -14 M720 70 l50 20 M140 300 l60 -12 M420 330 l54 16 M660 290 l60 -10" stroke-width="5" opacity=".6"/>', 6), 82, 160, 860, 420); return lensOn(A, [[220, 280], [512, 440], [800, 300]], i64('<path d="M12 44 L20 22 L34 14 L50 26 L54 46Z" fill="#9a968e"/>'), '用放大鏡，看看地面。'); }
    if (k === 'mud') { const F = close(A, V), c = F.at(260, 290); A.hint('用小刷子，把泥巴刷掉。'); const G = [[-120, 20], [-60, -50], [4, 30], [64, -40], [124, 24]], M = G.map((g, j) => A.pic(mud(j), c[0] + g[0] - 38, c[1] + g[1] - 38, 76, 76)), s = A.spots(G.map(g => [c[0] + g[0], c[1] + g[1]]), 48, (q, j) => { SND.rub(); mv(M[j], [{ transform: 'none', opacity: 1 }, { transform: 'translateY(120px)', opacity: 0 }], 420); }), t = A.tool({ ic: svg(150, 100, '<rect x="8" y="8" width="134" height="42" rx="16" fill="#e5a05c"/><path d="M22 50 V86 M44 50 V90 M66 50 V90 M88 50 V90 M110 50 V90 M130 50 V86" stroke-width="7"/>', 5), x: 840, y: 440, w: 140, h: 94, tip: [.5, .8], stay: 1, on: (x, y) => { s.hit(x, y); if (!s.left()) { A.c = c; A.done(); } } }); A.next = () => t.to(...s.rest()); return; }
    if (k === 'foot') { const F = close(A, V), d = V.c.id === 'duckFoot'; return lensOn(A, d ? [F.at(130, 330), F.at(420, 330), F.at(258, 286)] : [F.at(150, 330), F.at(380, 330), F.at(260, 280)], '', d ? '輕輕抬起牠的腳，用放大鏡看腳底。' : '用放大鏡，看看牠的蹄子。'); }
    const goat = V.c.id === 'goatBloat', Q = SPOT[V.a.sp], shed = V.c.id === 'pigSun' && i === 1; if (shed) { A.bg(CLA.BG.yard()); A.pic(pic(V, 300), 200, 400, 300, 244); A.pic(svg(420, 200, '<path d="M10 40 V190 M140 40 V190 M280 40 V190 M410 40 V190 M10 80 H410 M10 140 H410" stroke-width="20"/><path d="M10 40 V190 M140 40 V190 M280 40 V190 M410 40 V190 M10 80 H410 M10 140 H410" stroke="#e8c08a" stroke-width="11"/>'), 540, 440, 420, 200); return lensOn(A, [[340, 230], [620, 260], [860, 330]], i64('<circle cx="32" cy="32" r="13" fill="#ffd24d"/><path d="M32 4 V11 M32 53 V60 M4 32 H11 M53 32 H60 M12 12 L17 17 M47 47 L52 52 M52 12 L47 17 M17 47 L12 52" stroke-width="5"/>'), '用放大鏡，看看豬圈上面有沒有遮蔭。'); }
    A.pic(pic(V, 660), 180, 130, 660, 536); return lensOn(A, (goat ? [[48, 66], [66, 80], [80, 92]] : [[46, 52], [66, 54], [86, 56]]).map(p => [180 + p[0] * 4.125, 130 + p[1] * 4.125]), '', goat ? '用放大鏡，看看肚子鼓鼓的地方。' : '用放大鏡，看看紅紅的皮膚。'); void Q;
  };
  function lensOn(A, P, ic, hint) {
    A.hint(hint);
    const marks = ic ? P.map(([x,y]) => A.pic(ic, x - 26, y - 26, 52, 52)) : [];
    const scene = { x:0, y:0, w:1024, hh:768, h:$('.cl-in', A.el).innerHTML };
    marks.forEach(mark => { mark.style.opacity = 0; });
    const rings = P.map(p => ring(A, ...p, 38));
    const spots = A.spots(P, 56, (q, i) => {
      SND.pop();
      rings[i].remove();
      if (marks[i]) marks[i].style.opacity = 1;
      else A.spark(q.x, q.y, 4);
    });
    const glass = CLN.lens(A, scene, { x:824, y:470, s:160, on(x, y) {
      spots.hit(x, y);
      if (!spots.left()) { A.c = P.at(-1); A.done(); }
    } });
    A.next = () => glass.to(...spots.rest());
  }

  /* ---------- 流程 ---------- */
  PAGE.clinic.vet = (o = {}) => new Promise(res => {
    PAGE.clinic.init(); const c = CLINIC_VET.find(v => v.id === o.id) || CLINIC_VET.find(v => v.sp === ({ beef: 'dairy', turkey: 'chicken' }[o.sp] || o.sp)) || CLINIC_VET[0], a = o.a && o.a.sp ? o.a : { sp: o.sp || c.sp }, V = { c, a: { ...a, stat: null }, name: o.name || SPN[a.sp] || '牠' };
    $$('.cl-vet').forEach(e => e.remove()); const m = el(`<div class="cl-vet"><div class="cl-bg">${CLA.BG.barn()}</div><div class="vt">${zh('獸醫室')}</div><button class="tbb cl-x" aria-label="離開獸醫室">${ICN.back || ICN.x || '✕'}</button><div class="in"></div></div>`, stage), IN = $('.in', m); let over = 0;
    const end = ok => { if (over) return; over = 1; stopVoice(); m.remove(); if (o.done) o.done(ok); res(ok); }; tap($('.cl-x', m), () => { SND.pop(); $$('.tk').forEach(e => e.remove()); end(false); });
    const L = async p => { const v = await p; if (!m.isConnected) await new Promise(() => { }); return v; };
    const base = (t, ok) => { IN.innerHTML = `<div class="cl-p" style="left:770px;top:150px;width:190px;height:262px">${CLA.vetP(ok ? 'happy' : 'ok')}</div><div class="an">${pic(V, 500, '', ok)}</div><div class="cl-line panel" style="top:84px">${zh(t)}</div><div class="nt"></div>`; }, line = (t, on = 1) => { const n = $('.nt', IN); if (on) { el(`<div class="panel">${zh(t)}</div>`, n); speak(t); } };
    (async () => {
      // 只保留已完成的檢查與照顧步驟；手勢做到一半時，重做該步。
      const progress = o.progress || {};
      Object.assign(V, progress.result);
      const checkpoint = fields => {
        if (!o.progress) return;
        Object.assign(progress, fields, { result: { clean: V.clean, trim: V.trim, pick: V.pick } }); save();
      };
      if (!progress.seen) {
        base(`${V.name}好像不舒服。點一點發亮的地方，看看牠怎麼了。`); await L(talk(who2('ok'), '你來當小幫手，我們一起看看。'));
        const P = SEE[c.id].map(k => SPOT[a.sp] ? SPOT[a.sp][k] : SPOT[c.sp][k]), k = 500 / 160; await L(new Promise(r => { let n = 0; P.forEach((p, i) => { const e = el(`<button class="cl-find cl-dot pulse" style="position:absolute;left:${150 + p[0] * k - 46}px;top:${200 + p[1] * k - 46}px"></button>`, IN); tap(e, () => { SND.pop(); e.remove(); line(c.see[i]); if (++n === 3) r(); }); }); })); await L(wait(1100));
        checkpoint({ seen: true });
      }
      for (let i = progress.look || 0; i < c.look.length; i++) {
        await L(CLN.act(m, { t: '', ic: CLA.EXAM.skin ? CLA.EXAM.skin[0] : ICN.help, sub: c.look[i], run: A => VT.look(A, V, i) }));
        if (c.id === 'sheepStone' && !i) V.clean = 1;
        checkpoint({ look: i + 1 });
      }
      if (!progress.chosen) {
        base('你覺得要怎麼幫牠？'); const O = shuf(c.opts.map((x, i) => i)), bx = el(`<div class="cl-n vo">${O.map(i => `<button class="d" data-i="${i}">${`<span class="n">${zh(c.opts[i][0])}</span>`}</button>`).join('')}</div>`, IN);
        await L(new Promise(r => $$('.d', bx).forEach(b => tap(b, async () => { const x = c.opts[+b.dataset.i]; if (b.classList.contains('off') || bx.dataset.b) return; bx.dataset.b = 1; SND.pop(); if (!x[1]) b.classList.add('off'); else { SND.ok(); b.classList.add('yes'); } await L(talk(who2(x[1] ? 'happy' : 'ok'), x[1] ? x[2] : [x[2], '再想想看，還有別的方法。'])); delete bx.dataset.b; if (x[1]) r(); }))));
        checkpoint({ chosen: true });
      }
      const ST = c.id === 'goatBloat' ? ['feed', ...c.steps] : c.steps;
      for (let i = progress.steps || 0; i < ST.length; i++) {
        const s = ST[i];
        await L(CLN.act(m, { t: '', ic: (CLA.TREAT[s] || CLA.TREAT.clean)[0], run: A => VT[s](A, V) }));
        checkpoint({ steps: i + 1 });
      }
      base(`${V.name}舒服多了！`, 1); puff(400, 340, ICN.heart, 7, 110); SND.heart(); if (CRY[a.sp]) CRY[a.sp](a.pitch || 1); await L(wait(700)); await L(talk(who2('happy'), [c.tip, c.know, '真的動物不舒服，要找獸醫，不能吃人的藥。'])); end(true);
    })();
  });
})();
