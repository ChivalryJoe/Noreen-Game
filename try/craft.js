/* ===== 手作桌(牧場、農場、打工、診所共用) =====
   CRAFT.open({ type, who, done })、CRAFT.pick({ slot, t })、CRAFT.colors()、CRAFT.addWool(顏色)。用法看 docs/try-pages.md。
   四種做法:染布(領巾、蝴蝶結)、壓花(卡片、花圈、草帽)、串珠(項鍊、鈴鐺)、織毛線(圍巾、毛帽)。
   原則:成品的樣子全部從手上的動作算出來,沒有「做得好不好」。
   飾品除了共同欄位(type、n、c、pat、deco、beads),這裡多存幾個欄位,讓戴起來和她做的一模一樣:
     dye 染布:[{ o:[摺、綁、轉的步驟], c 顏色, t 泡多久 0~1 }],cut:[x,y] 剪哪裡
     rows 織毛線:每一排用第幾色(字串),hs 每一排的鬆緊 0~9,bob 小毛球 [[第幾排,第幾針]]
     deco、beads 裡的 v 是細的樣子(雛菊、鈴鐺…);k 照舊是 art.js 認得的種類,沒有這支檔也畫得出來
   存檔:T.craft 飾品、T.dye 染過的顏色、T.wools 彩色羊毛、T.hand 手作桌自己的紀錄。圖都在最後一段。 */
const CRAFT = (() => {
  'use strict';
  Object.assign(Zmap, { 褪: 'ㄊㄨㄟˋ', 茜: 'ㄑㄧㄢˋ' });      // 注音表裡沒有的字
  const MAX = 40, TAU = Math.PI * 2;
  const KNOW = { cabbageDye: '紫高麗菜汁加檸檬變粉紅，加小蘇打變藍綠，染布會褪色。', woolDye: '羊毛可以用植物染色，像茜草的根能染出紅色。', pressFlower: '把花夾在吸水的紙裡，用重書壓兩三個星期就會乾。' };
  const WAY = { scarf: 'knit', beanie: 'knit', bandana: 'dye', bow: 'dye', party: 'dye', crown: 'press', straw: 'press', card: 'press', beads: 'beads', bell: 'beads' };
  const UNIT = { scarf: '一條', beads: '一條', bandana: '一條', beanie: '一頂', straw: '一頂', party: '一頂', card: '一張', crown: '一個', bow: '一個', bell: '一個' };
  const NUM = ['零', '一', '兩', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二', '十三', '十四', '十五', '十六'], num = n => NUM[n] || String(n);
  const r3 = v => Math.round(v * 1000) / 1000, still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ---------- 顏色 ---------- */
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hex = a => '#' + a.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { a = rgb(a); b = rgb(b); return hex(a.map((v, i) => v + (b[i] - v) * t)); };
  // 顏色的名字:找表裡最像的。第三欄是大類,說話和取名字用
  const NC = [['蘋果紅', '#e5594f', 'red'], ['西瓜紅', '#e8506c', 'red'], ['草莓粉', '#f07ba6', 'pink'], ['櫻花粉', '#f9c4d2', 'pink'], ['蜜桃色', '#f9b49a', 'orange'], ['橘子色', '#f2954a', 'orange'], ['夕陽橘', '#e07850', 'orange'], ['蛋黃色', '#ffd24d', 'yellow'], ['檸檬黃', '#ffec8a', 'yellow'], ['蜂蜜色', '#dba23c', 'yellow'], ['青蘋果綠', '#a9d46a', 'green'], ['森林綠', '#5a9a58', 'green'], ['薄荷綠', '#a4dfc4', 'teal'], ['湖水綠', '#46b0a0', 'teal'], ['天空藍', '#9ad2f0', 'blue'], ['大海藍', '#4a92cc', 'blue'], ['深海藍', '#3c5c98', 'blue'], ['葡萄紫', '#8f5cb4', 'purple'], ['芋頭紫', '#bfa2dc', 'purple'], ['野莓紫', '#b84a94', 'purple'], ['紅豆色', '#96424e', 'red'], ['可可色', '#8c5a3c', 'brown'], ['餅乾色', '#d4a878', 'brown'], ['牛奶白', '#fffaf0', 'white'], ['石頭灰', '#a8a8a4', 'gray'], ['芝麻黑', '#4c4650', 'gray']];
  const near = h => { const a = rgb(h); let b = NC[0], m = 1e9; for (const n of NC) { const q = rgb(n[1]), d = 2 * (a[0] - q[0]) ** 2 + 4 * (a[1] - q[1]) ** 2 + 3 * (a[2] - q[2]) ** 2; if (d < m) { m = d; b = n; } } return b; };
  const colName = h => near(h)[0], colKind = h => near(h)[2];
  const YARN = ['#e5594f', '#f07ba6', '#f9b49a', '#ffd24d', '#a9d46a', '#46b0a0', '#9ad2f0', '#4a92cc', '#bfa2dc', '#fffaf0', '#8c5a3c', '#4c4650'];
  const TRIO = [['#f07ba6', '#fffaf0', '#9ad2f0'], ['#4a92cc', '#fffaf0', '#ffd24d'], ['#a9d46a', '#ffd24d', '#f2954a'], ['#bfa2dc', '#f9c4d2', '#fffaf0'], ['#e5594f', '#fffaf0', '#5a9a58'], ['#46b0a0', '#a4dfc4', '#fffaf0'], ['#8c5a3c', '#d4a878', '#f9b49a'], ['#3c5c98', '#9ad2f0', '#ffec8a'], ['#e07850', '#f9b49a', '#8f5cb4']];

  /* ---------- 存檔 ---------- */
  function ready() { T.craft = T.craft || []; T.dye = T.dye || []; T.wools = T.wools || []; T.seen = T.seen || {}; T.hand = Object.assign({ gift: 0 }, T.hand); }
  // 顏色太像就不重複存;滿了丟掉最舊的
  function keep(list, c, max) { const a = rgb(c); if (list.some(x => rgb(x.c).reduce((s, v, i) => s + Math.abs(v - a[i]), 0) < 24)) return; list.push({ n: colName(c), c }); if (list.length > max) list.shift(); save(); }
  const addWool = c => { ready(); keep(T.wools, c, 12); };

  /* ---------- 今天誰有小願望:照天數算,同一天不會變 ---------- */
  const TH = [
    { n: '大海', g: ['blue', 'teal'], v: ['shell', 'fish'] }, { n: '夕陽', g: ['orange', 'pink', 'red'] }, { n: '森林', g: ['green', 'brown'], v: ['fern', 'cone', 'mush'] }, { n: '下雪', g: ['white', 'blue'] }, { n: '星空', g: ['blue', 'purple'], v: ['star', 'moon'] }, { n: '春天', g: ['pink', 'green'], v: ['five'] },
    { n: '秋天', g: ['brown', 'orange', 'red'], v: ['maple', 'cone'] }, { n: '糖果', many: 3 }, { n: '月亮', g: ['yellow', 'white'], v: ['moon'] }, { n: '雨天', g: ['blue', 'gray'], v: ['drop'] }, { n: '西瓜', g: ['red', 'green'] }, { n: '蜂蜜', g: ['yellow', 'brown'] }, { n: '彩虹', many: 4 }, { n: '太陽', g: ['yellow', 'orange'] }, { n: '葡萄', g: ['purple'] }];
  const WHY = ['想到就開心。', '我昨天夢到的。', '一定很棒。', '你會怎麼做呢？', '我想了一整個早上。', '做成什麼樣子都可以。', '想送給怕冷的朋友。', '想帶去朋友家玩。'];
  function wish(day = T.day) {
    let s = day * 7919 + 101; const r = n => { s = (s * 16807 + 11) % 2147483647; return s % n; }; r(3);
    const npcId = NPC_IDS[r(NPC_IDS.length)], th = TH[r(TH.length)], type = ['beads', 'scarf', 'crown', 'bandana', 'beanie', 'bow', 'card', 'straw'][r(8)];
    return { npc: npcId, th, type, t: `好想要${UNIT[type]}有「${th.n}」感覺的${CRAFT_N[type]}。${WHY[r(WHY.length)]}` };
  }
  function cols(i) {      // 這件用了哪些顏色,多的排前面
    const m = {}, add = (c, n) => { if (c) m[c] = (m[c] || 0) + n; };
    if (i.rows) [...i.rows].forEach(k => add(i.c[+k], 1)); else if (i.dye) i.dye.forEach(l => add(l.c, 5)); else if (i.beads) i.beads.forEach(b => add(b.c, 1)); else if (i.type === 'bell' || !i.deco || !i.deco.length) add((i.c || [])[0], 3);
    if (!i.beads) (i.deco || []).forEach(d => add(d.c, (d.s || 1)));
    return Object.keys(m).sort((a, b) => m[b] - m[a]);
  }
  function fits(i, th) { const g = new Set(cols(i).slice(0, 6).map(colKind)), v = [...(i.deco || []), ...(i.beads || [])].map(d => d.v || d.k); return !!(th.many ? g.size >= th.many : th.g.some(k => g.has(k)) || (th.v || []).some(k => v.includes(k))); }

  /* ---------- 說的話:講得出她用了什麼顏色、什麼花樣 ---------- */
  const FEEL = { red: ['看了好有精神', '像熟透的蘋果'], pink: ['軟綿綿的，好溫柔', '像一整片花瓣'], orange: ['像傍晚的天空', '看起來暖呼呼的'], yellow: ['像把太陽帶在身上', '亮晶晶的，好開心'], green: ['像走進樹林裡', '好清爽'], teal: ['像冰冰涼涼的湖水', '看了好舒服'], blue: ['像天空，也像大海', '好像聽到海浪的聲音'], purple: ['有一點神祕，我喜歡', '好像一大串葡萄'], brown: ['像剛出爐的餅乾', '好溫暖的顏色'], white: ['乾乾淨淨，像雲朵', '像剛下過雪'], gray: ['好帥氣', '安安靜靜的，很好看'] };
  const VN = { star: '星星', heart: '愛心', shell: '貝殼', wood: '木頭珠', ball: '圓珠子', fish: '小魚', moon: '月亮', paw: '腳印', cloud: '雲朵', mush: '香菇', drop: '水滴', bell: '鈴鐺', glass: '琉璃珠', button: '鈕扣', feather: '羽毛', cone: '松果' };
  function detail(i) {
    const D = i.deco || [], L = [];
    if (i.rows) {
      const n = i.rows.length, ch = [...i.rows].filter((c, k, a) => k && c !== a[k - 1]).length;
      if ((i.bob || []).length) L.push(`上面有${num(i.bob.length)}顆小毛球，好好摸！`); if (i.type === 'scarf') L.push(n >= 44 ? '這條好長，可以繞兩圈！' : n <= 12 ? '小小一條，好輕好可愛。' : ch > 7 ? '一條一條的，每一條都不一樣寬。' : '圍起來剛剛好。'); else L.push(ch > 5 ? '帽子上的條紋一圈一圈的，好像蛋糕。' : '戴起來好暖和[˙ㄏㄨㄛ]。');
    } else if (i.dye) {
      const o = i.dye.flatMap(l => l.o), c = k => o.filter(x => x[0] === k).length;
      if (i.dye.length > 1) L.push('兩種顏色疊在一起，變出新的顏色了！'); L.push(c('t') ? '花紋會轉圈圈，一直看，頭都要暈了。' : c('r') ? '白色的圈圈好像泡泡，好好玩。' : c('l') ? '白色的線條好像光，是怎麼綁的呀？' : c('f') > 1 ? '一格一格的，左邊和右邊都一樣！' : c('f') ? '中間有一條淡淡的摺痕，好特別。' : '顏色好均勻，乾乾淨淨的。');
    } else if (i.beads) {
      const m = {}; i.beads.forEach(b => { const k = b.v || b.k; m[k] = (m[k] || 0) + 1; }); const top = Object.keys(m).sort((a, b) => m[b] - m[a])[0], key = b => (b.v || b.k) + b.c, n = i.beads.length;
      if (m.bell) L.push('走一步就叮叮響，大家都知道我來了！'); if (n > 3 && i.beads.every((b, k) => key(b) === key(i.beads[n - 1 - k]))) L.push('左邊和右邊一模一樣，好整齊！'); else if (m[top] > 1) L.push(`我數了一下，有${num(m[top])}顆${VN[top] || '珠子'}！`); else L.push(n > 1 ? '每一顆都不一樣，看不膩！' : '只有一顆，好特別！');
    } else if (i.type === 'bell') L.push('叮鈴，叮鈴，好好聽！');
    else {
      const big = Math.max(0, ...D.map(d => d.s || 1)), leaf = D.filter(d => d.k === 'leaf').length;
      L.push(D.some(d => d.v === 'feather') ? '還有羽毛，風一吹就會動！' : big > 1.1 ? '最大的那一個，好像在對我笑。' : D.length > 8 ? '滿滿的花，好像把花園帶回家。' : leaf > D.length / 2 ? '葉子好多，好像聽得到風的聲音。' : D.length < 3 ? '簡簡單單的，我一直想看。' : '花的位置排得真好看。');
    }
    if (!/crown|straw|card/.test(i.type) && D.length) { const v = D[D.length - 1]; if (VN[v.v || v.k]) L.push(`還有${VN[v.v || v.k]}在上面！`); }
    return L.slice(0, 2);
  }
  function colorLine(i) { const c = cols(i), a = c[0] || '#fffaf0', b = c.find(x => colName(x) !== colName(a)), f = pick1(FEEL[colKind(a)]); return b ? `${colName(a)}配${colName(b)}，${f}！` : `整件都是${colName(a)}，${f}！`; }
  const TAILS = { rabbit: '我要帶著它跳來跳去！', otter: '我要給河邊的朋友看！', bear: '我好想抱你一下。', pangolin: '害羞的時候，我就躲在它後面。', owl: '晚上飛的時候，也要帶著它。', cat: '嗯，很適合我。', granny: '你的手真巧，奶奶好高興。', bun: '哇！我今天不要放下來！', pigchef: '客人看到，一定會問是誰做的！', squirrel: '我會好好收著，跟我的果子放在一起。', frog: '呱！我要唱一首歌！', dog: '我開心得[˙ㄉㄜ]一直轉圈圈！' };
  // 取名字:顏色的詞 + 像什麼
  const W1 = { red: ['蘋果', '番茄'], pink: ['草莓', '櫻花', '蜜桃'], orange: ['橘子', '夕陽'], yellow: ['太陽', '蜂蜜', '檸檬'], green: ['森林', '青蛙', '小草'], teal: ['薄荷', '湖水'], blue: ['海風', '藍天', '海浪'], purple: ['葡萄', '芋頭', '魔法'], brown: ['餅乾', '可可', '松果'], white: ['牛奶', '雪花', '雲朵'], gray: ['芝麻', '烏雲'] };
  const W2 = { scarf: ['麵條', '毛毛蟲', '抱抱', '小河', '跑道'], beanie: ['布丁', '蛋糕', '小山', '飯糰'], bandana: ['風帆', '旗子', '三明治', '披風'], bow: ['蝴蝶', '糖果', '小魚'], beads: ['火車', '合唱團', '笑聲', '銀河'], bell: ['叮噹', '門鈴', '音樂'], crown: ['花園', '派對', '下午茶'], straw: ['飛碟', '煎餅', '海灘'], card: ['祕密', '悄悄話', '來信', '花園'], party: ['火箭', '小山', '甜筒'] };
  function names(i) { const c = cols(i).slice(0, 4).flatMap(x => W1[colKind(x)]), a = shuf([...new Set(c.length ? c : W1.white)]), b = shuf(W2[i.type]); return [0, 1, 2].map(k => a[k % a.length] + b[k % b.length]); }

  /* ---------- 外框:疊一層全畫面,每一步換 .cr-b 的內容 ---------- */
  let S = null;
  // who 是牧場動物的 id 時,換成畫得出來的對象;認不得的 id 就當作還沒決定給誰
  function target(w) {
    if (!w || typeof w === 'object' || isEel(w) || NPC[w]) return w; const a = T.ranch && (T.ranch.A || []).find(a => a.id === w); if (!a) return null;
    return { id: w, n: a.n || SPN[a.sp], pic: i => animal(a, { shorn: a.sp === 'sheep', wear: Object.assign({}, T.wear[w], CRAFT_AT[i.type] ? { [CRAFT_AT[i.type]]: i } : {}) }) };
  }
  function open(o = {}) {
    o = Object.assign({}, o, { who: target(o.who) });
    if (S && S.el.isConnected) return; ready();      // 連點兩下只開一次
    const m = el(`<div class="mask crf"><div class="cr-h"><button class="tbb cr-bk" aria-label="上一步">${ICN.back}</button><div class="cr-tip"></div><button class="tbb cr-x" aria-label="離開手作桌">${ICN.x}</button></div><div class="cr-b"></div></div>`, stage);
    S = { o, el: m, used: [], made: null, dirty: 0, back: null };
    tap($('.cr-bk', m), () => { SND.pop(); S.back ? leave(S.back) : leave(shut); }); tap($('.cr-x', m), () => { SND.pop(); leave(shut); });
    WAY[o.type] ? START[WAY[o.type]]() : desk();
  }
  let asking = 0;
  // 離開正在做的東西:f.soft(同一種手作裡的上一步)不用問;其他先問一聲,特別材料還給她
  async function leave(f) {
    if (asking) return; const s = S; if (f.soft) return f();
    if (S.dirty) { asking = 1; const k = await talk(null, '這件還沒做完，要先收起來嗎？', ['繼續做', '不做了'], { voice: false }); asking = 0; if (!k || s !== S) return; }
    refund(); S.dirty = 0; f();
  }
  const soft = f => { const g = () => f(); g.soft = 1; return g; };
  const refund = () => S.used.splice(0).forEach(id => give(id));
  const spend = id => { if (!take(id)) return false; S.used.push(id); return true; };
  const unspend = id => { const k = S.used.indexOf(id); if (k >= 0) { S.used.splice(k, 1); give(id); } };
  function shut() { const s = S; if (!s) return; S = null; s.el.remove(); saveNow(); s.o.done && s.o.done(s.made); }
  // 換一步:back 是左上角箭頭要去哪裡(null = 關掉)
  function step(tip, html, back) { const b = $('.cr-b', S.el); b.innerHTML = ''; const e = el(`<div class="cr-st">${html}</div>`, b); setTip(tip); S.back = back || null; return e; }
  const setTip = t => { $('.cr-tip', S.el).innerHTML = zh(t); };
  const home = () => S.o.type ? null : desk;      // 指定種類進來的,沒有桌面可以回
  function fact(k) { if (T.seen['cr_' + k]) return; T.seen['cr_' + k] = 1; save(); const e = el(`<div class="cr-fact"><span class="bi">${ICN.leaf}</span><span>${zh(KNOW[k])}</span></div>`, S.el); speak(KNOW[k]); setTimeout(() => e.remove(), 6500); }
  // 示範的手指:沿著路線一直動,摸到畫面就消失
  function hand(st, pts, ms = 1500) { if (still()) return; const e = el(`<div class="cr-hand">${AR.hand}</div>`, st), z = pts[pts.length - 1]; e.animate([...pts.map(([x, y]) => ({ transform: `translate(${x}px,${y}px)`, opacity: 1 })), { transform: `translate(${z[0]}px,${z[1]}px)`, opacity: 0 }], { duration: ms, iterations: Infinity, easing: 'ease-in-out' }); const off = () => { e.remove(); st.removeEventListener('pointerdown', off, true); }; st.addEventListener('pointerdown', off, true); }
  // 從盤子拿東西:手指下面跟著一個分身。o = { pic(), size, lift, ok(), start(), move(x,y), drop(x,y), tap(x,y) }
  function grab(e, o) {
    let g, z = o.size || 84; const at = (x, y) => { g.style.transform = `translate(${x - z / 2}px,${y - z / 2 - (o.lift || 0)}px)`; };
    drag(e, { down(x, y) { if (o.ok && !o.ok()) return false; g = el(`<div class="cr-gh" style="width:${z}px;height:${z}px">${o.pic()}</div>`, S.el); at(x, y); SND.pop(); o.start && o.start(x, y); }, move(x, y) { at(x, y); o.move && o.move(x, y); }, up(x, y, m) { g.remove(); if (!S) return; m < 12 && o.tap ? o.tap(x, y) : o.drop && o.drop(x, y); } });
  }

  /* ---------- 桌面 ---------- */
  function desk() {
    refund(); S.dirty = 0; const w = wish(), ok = T.hand.gift === T.day, L = T.craft.slice(-8).reverse();
    const st = step('今天想做什麼？', `<div class="cr-bg">${AR.room()}</div>
      <div class="cr-wn">${npc(w.npc, { mood: ok ? 'happy' : 'ok', arm: ok ? 'up' : 'wave', wear: T.wear[w.npc] })}</div>
      <div class="cr-wb"><b>${zh(NPC[w.npc].n + '的小願望')}</b><div>${zh(ok ? '謝謝你！我今天一直好開心。' : w.t)}</div></div>
      <div class="cr-shelf">${L.map((i, k) => `<button class="cr-si" data-k="${k}">${craftIcon(i)}</button>`).join('') || `<div class="cr-se">${zh('做好的東西會放在這裡。')}</div>`}</div>
      ${T.craft.length > 8 ? `<button class="bt w s cr-all">${zh('看全部')}</button>` : ''}
      <div class="cr-ways">${[['dye', '染布'], ['press', '壓花'], ['beads', '串珠'], ['knit', '織毛線']].map(([k, t]) => `<button class="cr-way" data-w="${k}"><div>${AR.way[k]}</div><b>${zh(t)}</b></button>`).join('')}</div>`);
    $$('.cr-way', st).forEach(b => tap(b, () => { SND.pop(); START[b.dataset.w](); }));
    $$('.cr-si', st).forEach(b => tap(b, () => { SND.pop(); wearStep(L[+b.dataset.k], desk); }));
    const a = $('.cr-all', st); a && tap(a, async () => { SND.pop(); const i = await shelf('我做的東西', T.craft); if (i && S) wearStep(i, desk); });
  }
  // 一整排成品讓她挑。回傳飾品、null(關掉)、或 'new'(做一件新的)
  function shelf(t, list, o = {}) {
    return new Promise(res => {
      const W = win({ t, w: 900, h: 620, x: o.x, onClose: () => res(null), html: `<div class="scroll"><div class="cr-grid">${o.make ? `<button class="cr-g" data-k="new"><div>${AR.way.knit}</div><span>${zh('做一件新的')}</span></button>` : ''}${list.map((i, k) => `<button class="cr-g" data-k="${k}"><div>${craftIcon(i)}</div><span>${zh(i.n || CRAFT_N[i.type])}</span></button>`).reverse().join('')}</div></div>` });
      $$('.cr-g', W.el).forEach(b => tap(b, () => { SND.pop(); const k = b.dataset.k; res(k === 'new' ? k : list[+k]); W.close(); }));
    });
  }
  async function pick(o = {}) {
    ready(); const L = T.craft.filter(i => !o.slot || CRAFT_AT[i.type] === o.slot);
    // 要戴頭上的,做成了項鍊也沒關係:收起來,再讓她挑
    const make = () => new Promise(res => open({ who: o.who, done: async i => { if (i && o.slot && CRAFT_AT[i.type] !== o.slot) { toast(`${CRAFT_N[i.type]}先收在背包裡。`); return res(await pick(o)); } res(i); } }));
    if (!L.length) { const k = await talk(null, o.slot === 'head' ? '還沒有可以戴在頭上的東西。要去手作桌做一個嗎？' : o.slot ? '還沒有可以戴在脖子上的東西。要去手作桌做一個嗎？' : '架子上還沒有東西。要去手作桌做一個嗎？', ['好，去做', '下次再說'], { voice: false }); return k ? null : make(); }
    const i = await shelf(o.t || '選一件', L, { make: 1 }); return i === 'new' ? make() : i;
  }

  /* ---------- 做好了:取名字 → 放進架子 → 戴起來 ---------- */
  function nameIt(i) {
    return new Promise(res => {
      const N = names(i), W = win({ t: '幫它取個名字', w: 800, h: 430, x: false, html: `<div class="cr-nmi">${craftIcon(i)}</div><div class="row c cr-nms">${N.map(n => btn(n)).join('')}</div><div class="row c" style="margin-top:18px">${btn('自己取', 'w', ICN.talk)}</div>` });
      $$('.bt', W.el).forEach((b, k) => tap(b, async () => { SND.pop(); W.close(); res(k < N.length ? N[k] : await askName('自己取名字', N[0], [...names(i), ...names(i)])); }));
    });
  }
  async function room() {      // 架子滿了:選一件送人
    while (T.craft.length >= MAX) { const to = pick1(NPC_IDS), i = await shelf(`架子滿了，選一件送給${NPC[to].n}吧`, T.craft, { x: false }); if (!i) continue; T.craft = T.craft.filter(x => x !== i); if (CRAFT_AT[i.type]) wearOn(to, i); save(); await talk(who(to, 'happy'), [`要送我嗎？謝謝你！${colorLine(i)}`]); }
  }
  async function finish(i) {
    const s = S; S.back = null; if (s.busy) return; s.busy = 1; const n = await nameIt(i); s.busy = 0; if (S !== s) return; i.n = n; i.id = uid(); await room(); if (S !== s) return;
    T.craft.push(i); s.made = i; s.used = []; s.dirty = 0; save(); SND.ok(); s.o.who ? show(i, s.o.who) : wearStep(i, home());
  }
  const EELS = ['eela', 'eelb'], isEel = w => EELS.includes(w), whoName = w => typeof w === 'object' ? w.n : isEel(w) ? EEL_N[w[3]] : NPC[w].n;
  function pic(w, i, md) {      // 對象戴著這一件的樣子
    if (typeof w === 'object') return w.pic(i); const at = CRAFT_AT[i.type], wear = Object.assign({}, T.wear[w], at ? { [at]: i } : {}), card = !at && `<g transform="translate(${isEel(w) ? '-14 118) scale(1.15' : '80 160) scale(1.15'})">${cardG(i)}</g>`;
    return isEel(w) ? eelPic(w[3], { mood: md === 'happy' ? 'happy' : '', wear, hair: card || '' }) : npc(w, { mood: md, wear, arm: card ? 'hold' : md === 'happy' ? 'up' : 'down', ov: card || '' });
  }
  // 給誰戴:點誰,左邊就馬上試戴給她看
  function wearStep(i, back) {
    const w0 = wish(), ids = [...EELS, w0.npc, ...NPC_IDS.filter(n => n !== w0.npc)], card = !CRAFT_AT[i.type]; let cur = 'eel' + T.eel;
    const st = step(card ? '這張卡片要送給誰？' : '點一點，看看誰戴起來好看。', `<div class="cr-bg">${AR.stage(cols(i)[0])}</div><div class="cr-big"></div><div class="cr-nmt">${zh(i.n)}</div><div class="cr-whos">${ids.map(w => `<button class="cr-w ${isEel(w) ? 'e' : ''}" data-w="${w}">${isEel(w) ? eelPic(w[3], { wear: {} }) : npc(w, { nobody: 1 })}${w === w0.npc && T.hand.gift !== T.day ? `<i>${ICN.heart}</i>` : ''}</button>`).join('')}</div><div class="cr-foot">${btn('先收起來', 'w')}${btn(card ? '送出去' : '戴上去')}</div>`, back);
    const draw = () => { const b = $('.cr-big', st); b.innerHTML = pic(cur, i, 'ok'); b.animate([{ transform: 'scale(.94)' }, { transform: 'scale(1.03)' }, { transform: 'none' }], 240); $$('.cr-w', st).forEach(b => b.classList.toggle('on', b.dataset.w === cur)); };
    $$('.cr-w', st).forEach(b => tap(b, () => { SND.pop(); cur = b.dataset.w; draw(); })); draw();
    const [a, b] = $$('.cr-foot .bt', st); tap(a, () => { SND.pop(); back ? desk() : shut(); if (back) toast('收到背包裡了。'); }); tap(b, () => show(i, cur));
  }
  // 戴起來以後對方的反應
  function show(i, w) {
    const obj = typeof w === 'object', card = !CRAFT_AT[i.type], wi = wish(), mine = w === wi.npc && T.hand.gift !== T.day;
    if (!card && (!obj || w.id)) wearOn(obj ? w.id : w, i); if (card && !obj && !S.o.who) { T.craft = T.craft.filter(x => x !== i); save(); }      // 卡片送出去就不在架子上了
    let L = [colorLine(i), ...detail(i)];
    if (mine) L.push(fits(i, wi.th) ? `真的有「${wi.th.n}」的感覺！你記得我的小願望！` : `和[ㄏㄢˋ]我想的「${wi.th.n}」不一樣，可是我更喜歡這個！`); else if (!obj && !isEel(w)) L.push(TAILS[w]);
    if (obj) L = [`${w.n}好喜歡！`, colorLine(i)];
    const st = step(`${whoName(w)}${card ? '收到' : '戴上'}了「${i.n}」！`, `<div class="cr-bg">${AR.stage(cols(i)[0])}</div><div class="cr-big"></div><div class="cr-say">${L.slice(0, 4).map(t => `<p>${zh(t)}</p>`).join('')}</div><div class="cr-it">${craftIcon(i)}</div><div class="cr-foot">${S.o.who || S.o.type ? '' : btn('再做一件', 'w')}${btn('好了')}</div>`);
    const b = $('.cr-big', st), s = S; b.classList.toggle('ob', obj); b.innerHTML = pic(w, i, 'happy'); SND.ok(); if (i.beads) wait(700).then(() => st.isConnected && tune(i.beads)); speak(L[0] + (L[1] || ''));
    if (!still()) { b.animate([{ transform: 'none' }, { transform: 'translateY(-34px) rotate(-3deg)' }, { transform: 'none' }, { transform: 'translateY(-22px) rotate(3deg)' }, { transform: 'none' }], { duration: 1100, easing: 'ease-in-out' }); b.animate([{ transform: 'none' }, { transform: 'translateY(-10px)' }, { transform: 'none' }], { duration: 1700, iterations: Infinity, easing: 'ease-in-out', delay: 1100 }); }
    puff(270, 330, ICN.heart, 8, 170); puff(270, 330, ICN.spark, 6, 220);
    if (mine) { T.hand.gift = T.day; const g = pick1(['ribbon', 'shell', 'button', 'feather', 'cone', 'bead', 'flower']); give(g); wait(1500).then(() => { if (S !== s || !st.isConnected) return; fly(ITEM[g].ic, 270, 400, [820, 110], 900, 84); toast(`${whoName(w)}送你${ITEM[g].n}當謝禮！`, 3200, ITEM[g].ic); SND.heart(); }); }
    const B = $$('.cr-foot .bt', st); tap(B[B.length - 1], () => { SND.pop(); shut(); }); if (B.length > 1) tap(B[0], () => { SND.pop(); desk(); });
  }

  /* ---------- 貼東西的板子:壓花和縫裝飾共用 ----------
     b = { x, y 原點在舞台的位置, k 放大幾倍, L 放了哪些 [{k,v,c,x,y,s,r,id 背包材料}], max, inside(x,y 單位), on() } */
  function board(host, b) {
    let sel = null; const lay = el('<div class="cr-lay"></div>', host), R = el(`<div class="cr-ring"><i class="cr-kn">${AR.turn}</i></div>`, host);
    const css = (z, d) => `width:${z}px;height:${z}px;transform:translate(${b.x + d.x * b.k - z / 2}px,${b.y + d.y * b.k - z / 2}px) rotate(${d.r}deg)`;
    const place = d => { d.e.style.cssText = css(24 * b.k * d.s, d); if (sel === d) ring(); }, ring = () => { R.style.cssText = sel ? 'display:block;' + css(Math.max(76, 24 * b.k * sel.s) + 12, sel) : ''; };
    const choose1 = d => { sel = d; if (d && lay.lastChild !== d.e) lay.appendChild(d.e); ring(); };
    const off = d => { d.e.remove(); b.L.splice(b.L.indexOf(d), 1); if (d.id) unspend(d.id); if (sel === d) choose1(null); b.on && b.on(); };
    const mount = d => { d.e = el(`<div class="cr-pc">${pieceSvg(d, 1)}</div>`, lay); place(d); drag(d.e, { down() { sel = d; ring(); SND.pop(); }, move(x, y, dx, dy) { d.x += dx / b.k; d.y += dy / b.k; place(d); }, up(x, y) { if (!b.inside(d.x, d.y)) { puff(x, y, pieceSvg(d), 3, 40); off(d); SND.soft(); return; } b.L.splice(b.L.indexOf(d), 1); b.L.push(d); choose1(d); } }); };      // 最後碰的放最上面
    drag($('.cr-kn', R), { move(x, y) { if (!sel) return; const dx = x - b.x - sel.x * b.k, dy = y - b.y - sel.y * b.k; sel.r = Math.round(Math.atan2(dy, dx) * 180 / Math.PI - 45); sel.s = clamp(r3((Math.hypot(dx, dy) * 2 - 12) / (24 * b.k)), b.min || .35, b.big || 1.8); place(sel); } });
    b.L.forEach(mount);
    return { full: () => b.L.length >= b.max, none: () => choose1(null), add(d, x, y) { const n = Object.assign({ s: b.ds || .62, r: rnd(41) - 20 }, d, { x: r3((x - b.x) / b.k), y: r3((y - b.y) / b.k) }); if (b.L.length >= b.max || !b.inside(n.x, n.y)) return false; b.L.push(n); mount(n); choose1(n); n.e.animate([{ opacity: .3 }, { opacity: 1 }], 160); SND.pull(); S.dirty = 1; b.on && b.on(); return true; } };
  }
  const clean = L => L.map(d => { const o = { k: d.k, c: d.c, x: r3(d.x), y: r3(d.y), s: r3(d.s), r: d.r }; if (d.v) o.v = d.v; return o; });
  const EXTRA = { flower: { k: 'flower', c: '#ff9db8' }, button: { k: 'button', c: '#8fc6e8' }, shell: { k: 'shell', c: '#fbd3c0' }, feather: { k: 'leaf', v: 'feather', c: '#ffffff' }, cone: { k: 'button', v: 'cone', c: '#a5733f' }, ribbon: { k: 'heart', v: 'ribbon', c: '#f29ab8' }, bead: { k: 'button', v: 'glass', c: '#8fd0c0' } };
  const bagOf = no => Object.keys(EXTRA).filter(id => has(id) && id !== no).map(id => Object.assign({ id }, EXTRA[id]));
  // 把盤子上的東西接到板子:沒有 id 的不限量,有 id 的從背包拿。回傳更新數量的函式
  function wire(e, d, B, spot) {
    const count = () => { if (!d.id) return; const n = has(d.id); $('b', e).textContent = n; e.classList.toggle('off', !n); };
    const put = (x, y) => { if (B.full()) { toast('放滿囉，拿掉一個再放吧。'); return; } if (d.id && !spend(d.id)) return; if (!B.add(d, x, y) && d.id) unspend(d.id); count(); };
    grab(e, { size: 92, pic: () => pieceSvg(d), ok: () => !d.id || has(d.id) > 0, drop: put, tap: () => put(...spot()) }); return count;
  }
  /* 縫上小裝飾(染布、毛線做好以後;不縫也可以) */
  function sew(i) {
    const BB = { scarf: [430, 240, 6], bandana: [430, 270, 8.4], bow: [430, 440, 9.6], beanie: [430, 560, 9.6], party: [430, 580, 9.4] }[i.type], free = shuf([{ k: 'star' }, { k: 'heart' }, { k: 'flower' }, { k: 'button', v: 'pom' }, { k: 'star', v: 'moon' }, { k: 'leaf', v: 'clover' }]).slice(0, 4).map(d => Object.assign(d, { c: pick1(['#ffd24d', '#f07ba6', '#fffaf0', '#9ad2f0', '#a9d46a', '#e5594f']) })), A = [...free, ...bagOf()].slice(0, 10);
    const st = step('想縫上小裝飾嗎？拖上去就好。', `<div class="cr-bg">${AR.table()}</div><div class="cr-wear" style="left:${BB[0]}px;top:${BB[1]}px">${wearSvg(i, BB[2])}</div><div class="cr-tray v">${A.map((d, k) => `<div class="cr-t" data-k="${k}">${pieceSvg(d)}${d.id ? `<b>${has(d.id)}</b>` : ''}</div>`).join('')}</div><div class="cr-foot r">${btn('做好了', '', ICN.ok)}</div>`, home());
    S.dirty = 1; const L = [], box = { scarf: [-34, -13, 34, 78], bandana: [-31, -9, 31, 35], bow: [-27, -26, 27, 6], beanie: [-29, -40, 29, 6], party: [-19, -44, 19, 2] }[i.type], mid = { scarf: 2, bandana: 14, bow: -8, beanie: -18, party: -16 }[i.type], cts = [];
    const B = board(st, { x: BB[0], y: BB[1], k: BB[2], L, max: 4, ds: .55, big: 1.2, inside: (x, y) => x > box[0] && x < box[2] && y > box[1] && y < box[3], on: () => cts.forEach(f => f()) });
    $$('.cr-t', st).forEach(e => cts.push(wire(e, A[+e.dataset.k], B, () => [BB[0] + (rnd(29) - 14) * BB[2], BB[1] + mid * BB[2]])));
    tap($('.cr-foot .bt', st), () => { B.none(); i.deco = clean(L); finish(i); });
  }

  /* ========== 一、染布 ==========
     鍋子是一個小小的水流模擬:每一格記住「酸酸的程度」和三種染料有多少,手指攪拌就會推著水流動。 */
  const GW = 72, GH = 32, GN = GW * GH, INE = new Uint8Array(GN); let NE = 0; for (let k = 0; k < GN; k++) { const x = (k % GW + .5) / GW * 2 - 1, y = ((k / GW | 0) + .5) / GH * 2 - 1; if (x * x + y * y < 1) { INE[k] = 1; NE++; } }
  // 紫高麗菜汁:加檸檬往右(粉紅),加小蘇打往左(藍綠)
  const RAMP = [[-1.15, [44, 168, 128]], [-.75, [56, 164, 176]], [-.4, [74, 128, 206]], [-.14, [112, 100, 204]], [0, [148, 94, 190]], [.22, [204, 92, 182]], [.6, [242, 98, 156]], [1.15, [244, 78, 106]]];
  const LUT = Array.from({ length: 93 }, (_, i) => { const a = -1.15 + i * .025; let k = 1; while (k < RAMP.length - 1 && a > RAMP[k][0]) k++; const [p, c] = RAMP[k - 1], [q, d] = RAMP[k], t = clamp((a - p) / (q - p), 0, 1); return c.map((v, j) => v + (d[j] - v) * t); }), CLEAR = [226, 240, 242];
  const LN = { y: [0, Math.log(.8), Math.log(.24)], b: [Math.log(.3), Math.log(.52), Math.log(.95)], r: [Math.log(.96), Math.log(.3), Math.log(.3)] };      // 三種染料各吃掉多少紅、綠、藍光
  function liquid(cab, a, y, b, r, out) {
    const c = cab ? LUT[Math.round((clamp(a, -1.15, 1.15) + 1.15) / .025)] : CLEAR; y = clamp(y, 0, 1.6); b = clamp(b, 0, 1.6); r = clamp(r, 0, 1.6); let m = 0;
    for (let j = 0; j < 3; j++) { out[j] = c[j] * Math.exp(y * LN.y[j] + b * LN.b[j] + r * LN.r[j]); if (out[j] > m) m = out[j]; }
    if (m < 205) { const k = 1 + (205 / m - 1) * .75; for (let j = 0; j < 3; j++) out[j] = Math.min(255, out[j] * k); } return out;      // 混很多種也不會變成髒髒的黑色
  }
  const grid = () => new Float32Array(GN), newPot = cab => ({ cab, F: { a: grid(), y: grid(), b: grid(), r: grid() }, M: { a: 0, y: 0, b: 0, r: 0 }, U: grid(), V: grid(), t: 0, on: {} });
  const potCol = P => hex(liquid(P.cab, P.M.a, P.M.y, P.M.b, P.M.r, [0, 0, 0])), TMP = grid();
  function potAdd(P, k, amt, x, y) {      // 在 (x,y) 倒進去;整鍋平均多 amt,一開始都擠在那裡,再慢慢流開
    P.M[k] = clamp(P.M[k] + amt, k === 'a' ? -1.15 : 0, 1.15); P.on[k] = 1; const s2 = 7, add = amt * NE / (TAU * s2), f = P.F[k];
    for (let j = Math.max(0, y - 8 | 0); j < Math.min(GH, y + 8); j++) for (let i = Math.max(0, x - 8 | 0); i < Math.min(GW, x + 8); i++) { const n = j * GW + i; if (!INE[n]) continue; const dx = i - x, dy = j - y, g = Math.exp(-(dx * dx + dy * dy) / (2 * s2)); f[n] = clamp(f[n] + add * g, -2.4, 2.4); P.U[n] += dx * g * .8; P.V[n] += dy * g * .8; }
  }
  function potStir(P, x, y, dx, dy) { for (let j = Math.max(0, y - 7 | 0); j < Math.min(GH, y + 7); j++) for (let i = Math.max(0, x - 9 | 0); i < Math.min(GW, x + 9); i++) { const n = j * GW + i, g = Math.exp(-((i - x) ** 2 + (j - y) ** 2) / 22); P.U[n] = clamp(P.U[n] + dx * g * 5, -60, 60); P.V[n] = clamp(P.V[n] + dy * g * 5, -40, 40); } }
  function potStep(P, dt) {
    P.t += dt; const k = Math.exp(-dt * 1.3), w = .16 + .08 * Math.sin(P.t * .6), as = GW / GH, U = P.U, V = P.V;
    for (let n = 0; n < GN; n++) { U[n] *= k; V[n] *= k; }
    for (const q of 'aybr') {
      if (!P.on[q]) continue; const f = P.F[q]; let s = 0;
      for (let j = 0, n = 0; j < GH; j++) for (let i = 0; i < GW; i++, n++) {
        if (!INE[n]) { TMP[n] = 0; continue; }
        const x = clamp(i - (U[n] - w * (j - GH / 2) * as) * dt, 0, GW - 1.01), y = clamp(j - (V[n] + w * (i - GW / 2) / as) * dt, 0, GH - 1.01), a = x | 0, b = y | 0, m = b * GW + a, u = x - a, v = y - b;
        let g = 0, z = 0, e = (1 - u) * (1 - v); if (INE[m]) { g += f[m] * e; z += e; } e = u * (1 - v); if (INE[m + 1]) { g += f[m + 1] * e; z += e; } e = (1 - u) * v; if (INE[m + GW]) { g += f[m + GW] * e; z += e; } e = u * v; if (INE[m + GW + 1]) { g += f[m + GW + 1] * e; z += e; }
        s += TMP[n] = z > .01 ? g / z : f[n];
      }
      const fix = (P.M[q] - s / NE) * Math.min(1, dt * 4), D = .035;      // 流動時會有一點誤差,慢慢補回她真正倒的量
      for (let j = 0, n = 0; j < GH; j++) for (let i = 0; i < GW; i++, n++) if (INE[n]) { const c = TMP[n]; let l = 0; if (i && INE[n - 1]) l += TMP[n - 1] - c; if (i < GW - 1 && INE[n + 1]) l += TMP[n + 1] - c; if (j && INE[n - GW]) l += TMP[n - GW] - c; if (j < GH - 1 && INE[n + GW]) l += TMP[n + GW] - c; f[n] = c + l * D + fix; }
    }
  }
  // 畫鍋子:外框是 SVG,水面是 canvas。回傳換算座標、加漣漪的函式
  const PX = 262, PY = 232, PW = 500, PH = 222, potHtml = `<div class="cr-pot"></div><canvas class="cr-liq" width="${PW}" height="${PH}"></canvas>`;      // 水面在舞台的位置
  function potView(st, get, noStir) {      // get() 回傳現在的鍋子(換一鍋時會變)
    $('.cr-pot', st).innerHTML = AR.pot(); const cv = $('.cr-liq', st), g = cv.getContext('2d'), sm = document.createElement('canvas'); sm.width = GW; sm.height = GH; const sg = sm.getContext('2d'), im = sg.createImageData(GW, GH), C = [0, 0, 0], rip = [], bub = Array.from({ length: 7 }, () => ({ x: rnd(PW), y: rnd(PH), r: 3 + rnd(6), t: Math.random() * 3 }));
    const oval = (x, y, a, b) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); }, V = {
      cell: (x, y) => [(x - PX) / PW * GW, (y - PY) / PH * GH], over: (x, y, k = 1) => ((x - PX - PW / 2) / (PW / 2)) ** 2 + ((y - PY - PH / 2) / (PH / 2)) ** 2 < k,
      ripple(x, y, c) { rip.push({ x: x - PX, y: y - PY, t: 0, c: c || '#ffffff' }); if (rip.length > 14) rip.shift(); }
    };
    loop(dt => {
      const P = get(), F = P.F, d = im.data; potStep(P, dt);
      for (let n = 0, o = 0; n < GN; n++, o += 4) { liquid(P.cab, F.a[n], F.y[n], F.b[n], F.r[n], C); const l = (P.U[n] * .5 - P.V[n]) * .5; d[o] = C[0] + l; d[o + 1] = C[1] + l; d[o + 2] = C[2] + l; d[o + 3] = 255; }
      sg.putImageData(im, 0, 0); g.save(); g.clearRect(0, 0, PW, PH); oval(PW / 2, PH / 2, PW / 2, PH / 2); g.clip(); g.imageSmoothingQuality = 'high'; g.drawImage(sm, 0, 0, PW, PH);
      g.lineWidth = 2; for (const b of bub) { b.t += dt; const q = b.t % 3 / 3; g.globalAlpha = .5 * (1 - q); g.strokeStyle = '#fff'; oval(b.x, b.y, b.r * (.4 + q), b.r * (.4 + q) * .7); g.stroke(); if (b.t > 3) { b.t = 0; b.x = rnd(PW); b.y = rnd(PH); } }
      for (let i = rip.length - 1; i >= 0; i--) { const r = rip[i]; r.t += dt; const q = r.t / .8; if (q >= 1) { rip.splice(i, 1); continue; } g.globalAlpha = .75 * (1 - q); g.strokeStyle = r.c; g.lineWidth = 4 * (1 - q) + 1; oval(r.x, r.y, 8 + q * 46, (8 + q * 46) * .45); g.stroke(); }
      g.globalAlpha = .28; g.fillStyle = '#fff'; oval(PW * .3, PH * .17, PW * .16, PH * .05); g.fill(); g.globalAlpha = .2; g.lineWidth = 16; g.strokeStyle = INK; g.beginPath(); g.ellipse(PW / 2, PH / 2 + 7, PW / 2 + 2, PH / 2 + 4, 0, Math.PI, TAU); g.stroke(); g.restore();
    }, cv);
    let snd = 0; if (!noStir) drag(cv, { down(x, y) { if (!V.over(x, y)) return false; V.ripple(x, y); }, move(x, y, dx, dy) { if (!V.over(x, y, 1.1)) return; const [a, b] = V.cell(x, y); potStir(get(), a, b, dx * GW / PW, dy * GH / PH); snd += Math.hypot(dx, dy); if (snd > 90) { snd = 0; SND.water(); V.ripple(x, y); } } });
    return V;
  }
  /* 第一步:調顏色。拿著東西停在鍋子上面多久,就加多少 */
  const ADD = [{ k: 'a', r: .2, c: '#fff27a', ic: 'lemon', n: '檸檬' }, { k: 'a', r: -.2, c: '#ffffff', ic: 'soda', n: '小蘇打' }, { k: 'y', r: .19, c: '#f2b23c', ic: 'onion', n: '洋蔥皮' }, { k: 'b', r: .15, c: '#5a7ad8', ic: 'bluef', n: '藍花' }, { k: 'r', r: .15, c: '#d8504c', ic: 'root', n: '茜草根' }];
  const WHITE = [255, 252, 245], soak = (base, c, k) => base.map((v, j) => v * Math.pow(Math.max(.02, c[j] / 255), k));      // 布吸進顏色:k 越大越深
  function dyePot() {
    const D = S.dy = S.dy || { layers: [], pot: newPot(1) }; let now = null, tk = 0, last = '';
    const P = () => D.pot, wool = has('wool'), st = step('把東西拿到鍋子上面，會滴進去。也可以用手指攪一攪。', `<div class="cr-bg">${AR.table(1)}</div>${potHtml}<div class="cr-ing">${ADD.map((a, k) => `<div class="cr-i" data-k="${k}"><div>${AR.ing[a.ic]}</div><span>${zh(a.n)}</span></div>`).join('')}${wool ? `<div class="cr-i wool"><div>${ITEM.wool.ic}<b>${wool}</b></div><span>${zh('羊毛')}</span></div>` : ''}</div>
      <div class="cr-sw"><div class="cr-swc">${AR.swatch}</div><div class="cr-swn"></div>${btn('換清水', 'w s')}</div><div class="cr-foot r">${btn('拿白布', '', ICN.next)}</div>`, D.layers.length ? soft(dyeCut) : home());
    const sw = $('.cr-swc', st), nm = $('.cr-swn', st), chg = $('.cr-sw .bt', st), V = potView(st, P), lab = () => { $('span', chg).innerHTML = zh(P().cab ? '換清水' : '換紫高麗菜'); };
    const paint = () => { const p = P(), c = rgb(potCol(p)); [.45, 1, 1.6].forEach((k, n) => sw.style.setProperty('--c' + n, hex(soak(WHITE, c, k)))); const t = p.cab || p.M.y + p.M.b + p.M.r > .06 ? colName(hex(soak(WHITE, c, 1.1))) : '清水'; if (t !== last) { last = t; nm.innerHTML = zh(t); } }; paint(); lab();
    loop(dt => {
      if (now && V.over(now.x, now.y + 26)) { const p = P(), a = now.a, [x, y] = V.cell(now.x, now.y + 26); if (Math.abs(p.M[a.k] + a.r * dt) < 1.15) potAdd(p, a.k, a.r * dt, x, y); now.d = (now.d || 0) + dt; S.dirty = 1; if (now.d > .16) { now.d = 0; V.ripple(now.x + rnd(24) - 12, now.y + 26 + rnd(10), a.c); tone(520 + rnd(260), .07, 'sine', 0, .05, 900); } if (p.cab && a.k === 'a' && Math.abs(p.M.a) > .3) fact('cabbageDye'); if (a.k === 'r' && p.M.r > .3) fact('woolDye'); }
      if ((tk += dt) > .12) { tk = 0; paint(); }
    }, st);
    $$('.cr-i[data-k]', st).forEach(e => { const a = ADD[+e.dataset.k]; grab(e, { size: 110, lift: 24, pic: () => AR.ing[a.ic], start: (x, y) => { now = { a, x, y }; }, move: (x, y) => { now.x = x; now.y = y; }, drop: () => { now = null; }, tap: () => { now = null; potAdd(P(), a.k, a.r * .5, GW / 2 + rnd(30) - 15, GH / 2 + rnd(8) - 4); S.dirty = 1; V.ripple(PX + PW / 2, PY + PH / 2, a.c); SND.water(); } }); });
    const we = $('.cr-i.wool', st), dip = (x, y) => { if (!V.over(x, y, 1.2)) return; if (last === '清水') { toast('現在是清水，先加一點顏色吧。'); return; } if (!take('wool')) return; const c = hex(soak(WHITE, rgb(potCol(P())), 1)); addWool(c); V.ripple(x, y); SND.water(); const n = has('wool'); if (n) $('b', we).textContent = n; else we.remove(); wait(500).then(() => { if (!st.isConnected) return; fly(AR.ball(c), x, y, [900, 330], 900, 90); SND.ok(); toast(`羊毛染成${colName(c)}了，可以拿去織！`); fact('woolDye'); }); };
    we && grab(we, { size: 110, pic: () => ITEM.wool.ic, ok: () => has('wool') > 0, drop: dip, tap: () => dip(PX + PW / 2, PY + PH / 2) });
    tap(chg, () => { SND.water(); D.pot = newPot(!P().cab); lab(); paint(); });
    tap($('.cr-foot .bt', st), () => { SND.pop(); if (last === '清水') { toast('現在是清水，先加一點顏色吧。'); return; } D.c = potCol(P()); dyeTie(); });
    hand(st, [[110, 190], [440, 270], [560, 300]], 2200);
  }

  /* 布:座標 0~1 的正方形。摺起來以後,還露在上面的那一塊是多邊形 poly。
     步驟 o:['f',nx,ny,d] 沿著線摺、['l',nx,ny,d] 橡皮筋綁一條線、['r',x,y,半徑] 捏起來綁一圈、['t',x,y,角度] 轉 */
  const SQ = () => [[0, 0], [1, 0], [1, 1], [0, 1]], side = (o, p) => o[1] * p[0] + o[2] * p[1] - o[3], folds = o => o.filter(x => x[0] === 'f').length;
  function cutPoly(P, o, sg = 1) { const out = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], a = side(o, p) * sg, b = side(o, q) * sg; if (a <= 1e-6) out.push(p); if ((a < -1e-6 && b > 1e-6) || (a > 1e-6 && b < -1e-6)) { const t = a / (a - b); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }); return out; }
  const polyOf = o => o.reduce((P, x) => x[0] === 'f' ? cutPoly(P, x) : P, SQ()), mid = P => [0, 1].map(j => P.reduce((s, p) => s + p[j], 0) / P.length);
  const flip = (o, p) => { const s = 2 * side(o, p); return [p[0] - s * o[1], p[1] - s * o[2]]; };
  // 現在這一塊可以怎麼對摺(兩邊剛好疊在一起的線)
  function axes(P) { const c = mid(P), q = Math.SQRT1_2; return [[1, 0], [0, 1], [q, q], [q, -q]].map(n => ['f', n[0], n[1], n[0] * c[0] + n[1] * c[1]]).filter(o => P.every(p => { const r = flip(o, p); return P.some(t => Math.hypot(t[0] - r[0], t[1] - r[1]) < .02); })); }
  const RN = 112, NOISE = (() => { let s = 7; const G = Array.from({ length: 400 }, () => (s = s * 16807 % 2147483647) / 2147483647), A = new Float32Array(RN * RN); for (let y = 0; y < RN; y++) for (let x = 0; x < RN; x++) { let v = 0; for (const [z, w] of [[14, .65], [5, .35]]) { const a = x / z, b = y / z, i = a | 0, j = b | 0, u = a - i, t = b - j, g = (p, q) => G[(q * 23 + p) % 400]; v += w * ((g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - t) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * t); } A[y * RN + x] = v - .5; } return A; })();
  const smooth = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  // 把每一點照她的步驟摺一次,看它最後在布包的哪裡、有沒有被綁住,就知道吸到多少顏色 → 打開後的花紋是真的算出來的
  function intake(o, poly, nf, t, x, y, nz) {
    let q = [x, y], I = 1;
    for (const s of o) {
      if (s[0] === 'f') { const d = side(s, q); if (Math.abs(d) < .009) I *= .7; if (d > 0) q = flip(s, q); }
      else if (s[0] === 'l') I *= .04 + .96 * smooth(.012, .036, Math.abs(side(s, q)) + nz * .016);
      else if (s[0] === 'r') { const dx = q[0] - s[1], dy = q[1] - s[2], r = Math.hypot(dx, dy); I *= .04 + .96 * smooth(.01, .032, Math.abs(r - s[3]) + nz * .016); if (r < s[3]) I *= .74 + .26 * Math.cos(Math.atan2(dy, dx) * 9 + nz * 3); }
      else { const dx = q[0] - s[1], dy = q[1] - s[2], r = Math.hypot(dx, dy), A = Math.min(1, Math.abs(s[3]) / 2.2), v = Math.cos(3 * (Math.atan2(dy, dx) + s[3] * r * 1.7) + nz * 1.6); I *= 1 - .93 * A * smooth(0, .75, v) * smooth(.01, .05, r); }
    }
    if (nf) {      // 摺很多層,顏色只跑得進邊邊;泡越久跑得越進去
      let e = 9; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], ex = b[0] - a[0], ey = b[1] - a[1], L = Math.hypot(ex, ey); if (L > .01) e = Math.min(e, Math.abs((q[0] - a[0]) * ey - (q[1] - a[1]) * ex) / L); }
      const pen = (.05 + .16 * t) * (nf > 2 ? .55 : nf > 1 ? .8 : 1); I *= .2 + .8 * Math.exp(-.6 * (Math.max(0, e + nz * .02) / pen) ** 2);
    }
    return Math.max(0, I * (1 + nz * .22));
  }
  function cloth(layers) {
    const cv = document.createElement('canvas'); cv.width = cv.height = RN; const g = cv.getContext('2d'), im = g.createImageData(RN, RN), d = im.data, L = layers.map(l => ({ o: l.o, p: polyOf(l.o), n: folds(l.o), c: rgb(l.c).map(v => Math.log(Math.max(.02, v / 255))), t: l.t, k: .3 + 1.35 * l.t }));
    for (let y = 0, i = 0; y < RN; y++) for (let x = 0; x < RN; x++, i++) { let r = 0, gg = 0, b = 0; for (const l of L) { const k = l.k * intake(l.o, l.p, l.n, l.t, (x + .5) / RN, (y + .5) / RN, NOISE[i]); r += l.c[0] * k; gg += l.c[1] * k; b += l.c[2] * k; } const w = (x + y) % 2 ? 1 : .985; d[i * 4] = 254 * w * Math.exp(r); d[i * 4 + 1] = 251 * w * Math.exp(gg); d[i * 4 + 2] = 244 * w * Math.exp(b); d[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0); return cv;
  }
  const CC = new Map();      // 花紋的圖只算一次
  function clothUrl(i) { const k = JSON.stringify(i.dye); let u = CC.get(k); if (!u) { u = cloth(i.dye).toDataURL('image/jpeg', .86); CC.set(k, u); if (CC.size > 60) CC.delete(CC.keys().next().value); } return u; }

  /* 畫布包。v = { x,y 中心在 canvas 的位置, z 放大, c 看著布的哪裡 };flap = { o 摺線, t 0 攤平~1 摺過去, P 摺之前的形狀 };tint = { c 顏色, k 多深 } */
  const BAND = ['#e8604c', '#4a92cc', '#f2b23c', '#5a9a58'];
  function pack(g, img, ops, v, flap, tint) {
    const P = flap ? flap.P : polyOf(ops), nf = folds(ops), c = v.c, u = 1 / v.z, K = flap ? cutPoly(P, flap.o) : P, path = Q => { g.beginPath(); Q.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); }, line = (w, s) => { g.lineWidth = w * u; g.strokeStyle = s; g.stroke(); }, seg = (a, b, x, y) => { g.beginPath(); g.moveTo(a, b); g.lineTo(x, y); };
    g.save(); g.translate(v.x, v.y); g.scale(v.z, v.z); g.translate(-c[0], -c[1]); g.lineJoin = g.lineCap = 'round';
    g.save(); g.translate(5 * u, 9 * u); path(K); g.fillStyle = 'rgba(74,56,38,.2)'; g.fill(); g.restore();
    for (let k = Math.min(nf * 2, 6); k > 0; k--) { g.save(); g.translate(k * 2.4 * u, k * 2.8 * u); path(K); g.fillStyle = tint ? hex(soak([246, 240, 226], rgb(tint.c), tint.k)) : '#f6efdf'; g.fill(); line(1.6, '#b8a888'); g.restore(); }
    const face = Q => { g.save(); path(Q); g.clip(); g.drawImage(img, 0, 0, 1, 1); if (tint) { g.globalCompositeOperation = 'multiply'; g.fillStyle = hex(soak([255, 255, 255], rgb(tint.c), tint.k)); g.fillRect(-1, -1, 3, 3); } g.restore(); path(Q); line(3.4, INK); };
    face(K); let n = 0; g.save(); path(K); g.clip();
    ops.forEach(o => {
      const col = BAND[n++ % 4], pt = (a, r) => [o[1] + Math.cos(a) * r, o[2] + Math.sin(a) * r];
      if (o[0] === 'l') { const a = [o[1] * o[3], o[2] * o[3]], t = [-o[2] * 2, o[1] * 2]; for (const [w, s] of [[17, INK], [11, col], [3, 'rgba(255,255,255,.6)']]) { seg(a[0] - t[0], a[1] - t[1], a[0] + t[0], a[1] + t[1]); line(w, s); } for (let k = -14; k < 15; k++) for (const s of [-1, 1]) { const x = a[0] + t[0] * k * .035, y = a[1] + t[1] * k * .035, h = (26 + (k & 3) * 7) * u * s; seg(x + o[1] * s * 12 * u, y + o[2] * s * 12 * u, x + o[1] * h, y + o[2] * h); line(2, 'rgba(74,56,38,.35)'); } }
      else if (o[0] === 'r') { for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; seg(...pt(a, o[3] * .25), ...pt(a, o[3] * 1.45)); line(2, 'rgba(74,56,38,.4)'); } for (const [w, s] of [[14, INK], [8, col], [2.5, 'rgba(255,255,255,.6)']]) { g.beginPath(); g.arc(o[1], o[2], o[3], 0, TAU); line(w, s); } }
      else if (o[0] === 't') { g.globalAlpha = Math.min(1, Math.abs(o[3]) / 2.2); for (let k = 0; k < 9; k++) { g.beginPath(); for (let r = .02; r < .8; r += .02) g.lineTo(...pt(k / 9 * TAU - o[3] * r * 1.7, r)); line(3, 'rgba(74,56,38,.42)'); } g.globalAlpha = 1; }
    }); g.restore();
    if (flap) { const [, a, b, d] = flap.o, t = flap.t * 2, Q = cutPoly(P, flap.o, -1); g.save(); g.transform(1 - t * a * a, -t * a * b, -t * a * b, 1 - t * b * b, t * d * a, t * d * b); face(Q); if (flap.t > .5) { path(Q); g.fillStyle = 'rgba(74,56,38,.07)'; g.fill(); } g.restore(); }
    g.restore();
  }
  const zoom = P => { const X = P.map(p => p[0]), Y = P.map(p => p[1]), a = Math.max(...X), b = Math.min(...X), c = Math.max(...Y), d = Math.min(...Y); return { c: [(a + b) / 2, (c + d) / 2], z: clamp(460 / Math.max(a - b, c - d), 460, 760) }; };
  const CX = 512, CY = 372, CW = 620;      // 布的 canvas 中心和大小
  const ease = (v, P, k) => { const t = zoom(P); v.z += (t.z - v.z) * k; v.c = v.c.map((a, i) => a + (t.c[i] - a) * k); };

  /* 第二步:摺、綁、轉 */
  function dyeTie() {
    const D = S.dy, ops = D.ops = D.ops || [], img = cloth(D.layers), v = Object.assign({ x: CW / 2, y: CW / 2 }, zoom(polyOf(ops))); let tool = 'f', flap = null, live = null, busy = 0;
    const TL = { f: ['摺', '手指往另一邊推，布就會對摺。'], l: ['綁', '點一下綁一圈，按久一點，圈會變大。滑過去就綁一條線。'], t: ['轉', '手指在布上面畫圈圈，把布轉起來。'] };
    const st = step(TL.f[1], `<div class="cr-bg">${AR.table()}</div><canvas class="cr-cl" width="${CW}" height="${CW}"></canvas><div class="cr-tools">${Object.keys(TL).map(k => `<button class="cr-tl" data-t="${k}"><div>${AR.tool[k]}</div><b>${zh(TL[k][0])}</b></button>`).join('')}</div><div class="cr-pc2"><div class="cr-dot"></div>${btn('退一步', 'w s')}${btn('全部打開', 'w s')}</div><div class="cr-foot r">${btn('放進鍋裡', '', AR.potIc)}</div>`, soft(dyePot));
    $('.cr-dot', st).style.background = D.c; const cv = $('.cr-cl', st), g = cv.getContext('2d');
    const setT = k => { tool = k; $$('.cr-tl', st).forEach(b => b.classList.toggle('on', b.dataset.t === k)); setTip(TL[k][1]); }; setT('f');
    $$('.cr-tl', st).forEach(b => tap(b, () => { SND.pop(); setT(b.dataset.t); }));
    loop(dt => { ease(v, flap ? flap.P : polyOf(ops), Math.min(1, dt * 9)); if (live && live.hold && !live.line) live.o[3] = Math.min(.2, live.o[3] + dt * .1); g.clearRect(0, 0, CW, CW); pack(g, img, live ? [...ops, live.o] : ops, v, flap); }, cv);
    const loc = (x, y) => [(x - (CX - CW / 2) - v.x) / v.z + v.c[0], (y - (CY - CW / 2) - v.y) / v.z + v.c[1]], inside = p => { const P = polyOf(ops), c = mid(P); return P.every((a, i) => { const b = P[(i + 1) % P.length], s = q => (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]); return s(p) * s(c) > -.012; }); };
    const slide = (to, then) => { busy = 1; const f = flap, a = f.t; let t = 0; const stop = loop(dt => { t = Math.min(1, t + dt * 5); f.t = a + (to - a) * t; if (t >= 1) { stop(); busy = 0; flap = null; then && then(); } }, cv); }, round = o => o.map((a, i) => i ? Math.round(a * 1e5) / 1e5 : a);
    let acc, ang, said = 0;
    drag(cv, {
      down(x, y) {
        if (busy) return false; const p = loc(x, y); acc = [0, 0]; said = 0;
        if (tool === 'l') { if (!inside(p)) return false; if (ops.length - folds(ops) >= 12) { toast('橡皮筋綁好多了，放進鍋裡看看吧。'); return false; } live = { hold: 1, o: ['r', p[0], p[1], .05], p }; tone(300, .08, 'triangle', 0, .1, 420); }
        if (tool === 't') { const c = zoom(polyOf(ops)).c, e = ops[ops.length - 1]; live = { o: e && e[0] === 't' ? ops.pop() : ['t', c[0], c[1], 0] }; ang = Math.atan2(p[1] - live.o[2], p[0] - live.o[1]); }
      },
      move(x, y, dx, dy) {
        const p = loc(x, y); acc[0] += dx; acc[1] += dy;
        if (tool === 'f') {
          if (!flap && Math.hypot(...acc) > 14) {      // 挑最接近手指方向的摺線;手指往哪邊推,就從對面摺過來
            if (folds(ops) >= 4) { if (!said) toast('摺得[˙ㄉㄜ]好小了，換綁一綁吧。'); said = 1; return; } const P = polyOf(ops), A = axes(P), k = o => Math.abs(o[1] * acc[0] + o[2] * acc[1]); if (!A.length) return; let b = A.reduce((m, o) => k(o) > k(m) + 1e-6 ? o : m); if (b[1] * acc[0] + b[2] * acc[1] > 0) b = ['f', -b[1], -b[2], -b[3]]; flap = { o: b, t: 0, P }; SND.rub();
          }
          if (flap) flap.t = clamp(-(flap.o[1] * acc[0] + flap.o[2] * acc[1]) / (Math.max(...flap.P.map(p => side(flap.o, p))) * v.z * 1.7), 0, 1);
        } else if (tool === 'l' && live) { const a = live.p, ex = p[0] - a[0], ey = p[1] - a[1], L = Math.hypot(ex, ey); if (L * v.z > 46) { live.line = 1; live.o = ['l', -ey / L, ex / L, (-ey * a[0] + ex * a[1]) / L]; } }
        else if (tool === 't' && live) { const a = Math.atan2(p[1] - live.o[2], p[0] - live.o[1]); let d = a - ang; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; ang = a; const b = live.o[3]; live.o[3] = clamp(b + d * .75, -8, 8); if (Math.floor(b * 2) !== Math.floor(live.o[3] * 2)) noise(.07, 0, .05, 900); }
      },
      up() {
        if (flap) { const o = round(flap.o); if (flap.t > .35) slide(1, () => { ops.push(o); S.dirty = 1; SND.dig(); }); else slide(0); }
        if (live) { const o = round(live.o); if (o[0] !== 't' || Math.abs(o[3]) > .3) { ops.push(o); S.dirty = 1; if (o[0] !== 't') tone(620, .09, 'triangle', 0, .14, 300); } live = null; }
      }
    });
    const [u, z] = $$('.cr-pc2 .bt', st);
    tap(u, () => { if (busy) return; const o = ops.pop(); if (!o) return; SND.pop(); if (o[0] === 'f') { flap = { o, t: 1, P: polyOf(ops) }; slide(0); } }); tap(z, () => { if (!busy) { ops.length = 0; SND.soft(); } });
    tap($('.cr-foot .bt', st), () => { if (busy) return; SND.pop(); dyeDip(img); });
    hand(st, [[690, 360], [360, 360]], 1700);
  }
  /* 第三步:泡進鍋裡,泡越久越深 */
  function dyeDip(img) {
    const D = S.dy, ops = D.ops, Z = 280, z = zoom(polyOf(ops)), v = { x: Z / 2, y: Z / 2, c: z.c, z: z.z * .44 }, pos = [512, 180]; let t = 0, inn = false, bt = 0;
    const st = step('把布拖進鍋裡泡一泡。泡越久，顏色越深。', `<div class="cr-bg">${AR.table(1)}</div>${potHtml}<canvas class="cr-dp" width="${Z}" height="${Z}"></canvas><div class="cr-foot r">${btn('打開看看', 'off')}</div>`, soft(dyeTie));
    const V = potView(st, () => D.pot, 1), cv = $('.cr-dp', st), g = cv.getContext('2d'), b = $('.cr-foot .bt', st);
    const draw = () => { g.clearRect(0, 0, Z, Z); pack(g, img, ops, v, null, t ? { c: D.c, k: (.3 + 1.35 * t) * .8 } : null); }, put = () => { cv.style.transform = `translate(${pos[0] - Z / 2}px,${pos[1] - Z / 2}px) scale(${inn ? .86 : 1})`; cv.style.opacity = inn ? .72 : 1; }; draw(); put();
    drag(cv, { move(x, y, dx, dy) { pos[0] = clamp(pos[0] + dx, 60, 964); pos[1] = clamp(pos[1] + dy, 160, 640); const w = V.over(pos[0], pos[1], .8); if (w !== inn) { inn = w; SND.water(); for (let i = 0; i < 4; i++) V.ripple(pos[0] + rnd(120) - 60, pos[1] + rnd(50) - 25); } if (inn) potStir(D.pot, ...V.cell(pos[0], pos[1]), dx * .08, dy * .08); put(); } });
    loop(dt => {
      bt += dt; if (inn) { const o = t; t = Math.min(1, t + dt / 6.5); if (bt > .1) { bt = 0; if (o < 1) draw(); if (!rnd(3)) V.ripple(pos[0] + rnd(130) - 65, pos[1] + rnd(60) - 30); } if (Math.floor(o * 7) !== Math.floor(t * 7)) tone(260 + t * 420, .16, 'sine', 0, .07, 330 + t * 460); if (o < .06 && t >= .06) { b.classList.remove('off'); S.dirty = 1; } if (o < 1 && t >= 1) { toast('顏色好深好深了！'); SND.ok(); } }
      else if (t && bt > .28) { bt = 0; if (V.over(pos[0], pos[1] + 90, 1.3)) V.ripple(pos[0] + rnd(80) - 40, Math.min(PY + PH - 20, pos[1] + 120), D.c); }
    }, cv);
    tap(b, () => { if (t < .06) { toast('先把布放進鍋裡吧。'); return; } SND.pull(); keep(T.dye, hex(soak([254, 251, 244], rgb(D.c), .3 + 1.35 * t)), 12); D.layers.push({ o: ops.slice(), c: D.c, t: r3(t) }); D.ops = null; dyeOpen(ops); });
    hand(st, [[540, 170], [540, 330], [540, 340]], 1800);
  }
  /* 第四步:拆橡皮筋、打開。一次打開一層,花紋一點一點跑出來 */
  function dyeOpen(ops) {
    const D = S.dy, img = cloth(D.layers), v = Object.assign({ x: CW / 2, y: CW / 2 }, zoom(polyOf(ops))); let flap = null, busy = 0, fin = 0;
    const st = step(ops.length ? '點一點、撥一撥，把布打開！' : '染好了！', `<div class="cr-bg">${AR.table()}</div><canvas class="cr-cl" width="${CW}" height="${CW}"></canvas><div class="cr-foot r" style="visibility:hidden">${D.layers.length < 3 ? btn('再染一次', 'w') : ''}${btn('剪一剪', 'g', AR.sci)}</div>`, home()), cv = $('.cr-cl', st), g = cv.getContext('2d');
    loop(dt => { ease(v, flap ? flap.P : polyOf(ops), Math.min(1, dt * 8)); g.clearRect(0, 0, CW, CW); pack(g, img, ops, v, flap); }, cv);
    const done = () => { if (fin) return; fin = 1; setTip('看，這是你染的花紋！'); SND.ok(); puff(CX, CY, ICN.spark, 10, 260); $('.cr-foot', st).style.visibility = ''; };
    const one = () => {
      if (busy || fin) return; const o = ops.pop(); if (!o) return done();
      if (o[0] !== 'f') { tone(900, .07, 'triangle', 0, .12, 300); const k = o[0] === 'l' ? o[3] : 1; fly(AR.band, clamp(CX + (o[1] * k - v.c[0]) * v.z, 260, 760), clamp(CY + (o[2] * k - v.c[1]) * v.z, 160, 600), [100 + rnd(800), 820], 700, 60); if (!ops.length) done(); return; }
      busy = 1; SND.rub(); flap = { o, t: 1, P: polyOf(ops) }; const stop = loop(dt => { flap.t = Math.max(0, flap.t - dt * 2.6); if (!flap.t) { stop(); flap = null; busy = 0; if (!ops.length) done(); } }, cv);
    };
    let m = 0; drag(cv, { down() { m = 0; one(); }, move(x, y, dx, dy) { m += Math.hypot(dx, dy); if (m > 70) { m = 0; one(); } } }); if (!ops.length) wait(300).then(() => st.isConnected && done()); else hand(st, [[430, 330], [600, 400]], 1200);
    $$('.cr-foot .bt', st).forEach(b => tap(b, () => { SND.pop(); if (b.classList.contains('g')) return dyeCut(); D.pot = newPot(D.pot.cab); dyePot(); }));
  }
  /* 第五步:放紙型,挑要剪哪一塊花紋 */
  const CU = 97, SH = { bandana: { b: [0, 12.5, 62, 44], d: 'M-30 -8 Q0 6 30 -8 Q22 16 0 34 Q-22 16 -30 -8Z' }, bow: { b: [0, -9, 52, 32], d: 'M0 -7 Q-24 -26 -25 -9 Q-24 6 0 -7Z M0 -7 Q24 -26 25 -9 Q24 6 0 -7Z' }, party: { b: [0, -22, 40, 46], d: 'M-19 0 Q0 -8 19 0 L0 -44Z' } };      // CU:一整塊布等於飾品座標的幾格
  function dyeCut() {
    const D = S.dy, W = 470, X = 90, Y = 140, k = W / CU, only = !!SH[S.o.type]; let ty = only ? S.o.type : pick1(['bandana', 'bow']), c = [.5, .5], pt = 0, cut = 0;
    const st = step('把紙型拖到最喜歡的花紋上，再剪下來。', `<div class="cr-bg">${AR.table(1)}</div><div class="cr-sq" style="left:${X}px;top:${Y}px;width:${W}px;height:${W}px"><img alt="" src="${clothUrl({ dye: D.layers })}"></div><div class="cr-fr"></div><div class="cr-pv"></div>${only ? '' : `<div class="cr-kinds">${['bandana', 'bow'].map(t => `<button class="cr-tl w" data-t="${t}"><div>${craftIcon({ type: t, c: ['#fffaf0', '#f1e1b0'], pat: 'plain' })}</div><b>${zh(CRAFT_N[t])}</b></button>`).join('')}</div>`}<div class="cr-foot r">${btn('剪下來', '', AR.sci)}</div>`, home());
    const F = $('.cr-fr', st), item = () => { const o = D.layers.flatMap(l => l.o), n = q => o.filter(x => x[0] === q).length, m = D.layers[0]; return { type: ty, c: [m.c, '#fffaf0', mix(m.c, '#fffaf0', .5)], pat: n('t') || (n('r') === 1 && !n('f')) ? 'tie' : n('r') ? 'dot' : n('l') || n('f') === 1 ? 'stripe' : n('f') ? 'check' : 'plain', deco: [], dye: D.layers, cut: c.map(r3) }; };
    const draw = quick => { const b = SH[ty].b, hw = b[2] / 2 / CU, hh = b[3] / 2 / CU; c = [clamp(c[0], hw, 1 - hw), clamp(c[1], hh, 1 - hh)]; F.style.transform = `translate(${X + c[0] * W}px,${Y + c[1] * W}px)`; if (!quick || Date.now() - pt > 90) { pt = Date.now(); $('.cr-pv', st).innerHTML = wearSvg(item(), 4.2, b[1]); } };
    const shape = () => { const b = SH[ty].b, w = b[2] * k, h = b[3] * k; F.innerHTML = `<div style="left:${-w / 2}px;top:${-h / 2}px;width:${w}px;height:${h}px"><svg viewBox="${b[0] - b[2] / 2} ${b[1] - b[3] / 2} ${b[2]} ${b[3]}" width="100%" height="100%" style="overflow:visible"><path d="${SH[ty].d}" fill="rgba(255,255,255,.22)" stroke="#fff" stroke-width="2.6"/><path d="${SH[ty].d}" fill="none" stroke="${INK}" stroke-width="1.1" stroke-dasharray="3 2.2"/></svg></div>`; drag(F.firstElementChild, { move(x, y, dx, dy) { if (cut) return; c[0] += dx / W; c[1] += dy / W; draw(1); }, up() { draw(); } }); $$('.cr-tl', st).forEach(b => b.classList.toggle('on', b.dataset.t === ty)); draw(); }; shape();
    $$('.cr-tl', st).forEach(b => tap(b, () => { if (cut) return; SND.pop(); ty = b.dataset.t; shape(); }));
    tap($('.cr-foot .bt', st), async () => { if (cut) return; cut = 1; const i = item(), sc = el(`<div class="cr-gh" style="width:80px;height:80px">${AR.sci}</div>`, st), b = SH[ty].b, x = X + c[0] * W, y = Y + c[1] * W, rx = b[2] * k / 2, ry = b[3] * k / 2; sc.animate(Array.from({ length: 13 }, (_, n) => { const a = n / 12 * TAU; return { transform: `translate(${x + Math.cos(a) * rx - 40}px,${y + Math.sin(a) * ry - 40}px) rotate(${n * 30 + 90}deg)` }; }), { duration: 1300 / KIT.fast, fill: 'forwards' }); for (let n = 0; n < 5; n++) { SND.snip(); await wait(260); } if (st.isConnected) sew(i); });
    hand(st, [[X + W / 2, Y + W / 2], [X + W * .66, Y + W * .36]], 1500);
  }

  /* ========== 二、壓花 ========== */
  const BASE = { card: { x: 512 - 22 * 8.4, y: 92, k: 8.4, w: 44, h: 52, max: 14 }, crown: { x: 512, y: 330, k: 10.5, max: 12 }, straw: { x: 512, y: 380, k: 8.8, max: 10 } };
  const PAPER = ['#fffaf0', '#fbe3e6', '#e3f0fa', '#e8f3d8', '#fff0c4', '#e9e0f4', '#5c6a94'], BANDC = ['#e5594f', '#4a92cc', '#ffd24d', '#a9d46a', '#f07ba6', '#8c5a3c'];
  const FLO = [['five', ['#ff9db8', '#9ad2f0', '#fffaf0', '#ffd98a']], ['daisy', ['#fffdf6', '#ffe27a', '#f9c4d2']], ['tulip', ['#e8604c', '#f7a8c0', '#ffd24d', '#c98ad8']], ['pansy', ['#8f5cb4', '#5a7ad8', '#f2b23c']], ['cosmos', ['#f07ba6', '#fffaf0', '#d8589a']], ['bellf', ['#7a8ae0', '#bfa2dc', '#f9c4d2']], ['sun', ['#ffc83c', '#f2954a']], ['berry', ['#e5594f', '#4a62b0', '#f2954a']]];
  const LEF = [['clover', ['#7ab85a', '#a9d46a']], ['ginkgo', ['#ffd24d', '#c4d860']], ['fern', ['#5a9a58', '#8cc06a']], ['maple', ['#e5594f', '#f2954a', '#c9803c']], ['heartl', ['#6aa85a', '#96424e']], ['tail', ['#d9c07a', '#a9c46a']]];
  const bed = () => shuf([...shuf(FLO).slice(0, 6), ...shuf(LEF).slice(0, 3)]).map(([v, c]) => ({ k: LEF.some(l => l[0] === v) ? 'leaf' : 'flower', v, c: pick1(c) }));      // 每次來,花園開的花都不一樣
  function press(ty) {
    ty = ty || (BASE[S.o.type] ? S.o.type : null); if (!ty) return pressKind(); const b = BASE[ty], P = S.pr = S.pr && S.pr.ty === ty ? S.pr : { ty, c: ty === 'card' ? rnd(6) : rnd(BANDC.length), L: [], bed: bed() }, bag = bagOf('bead').slice(0, 6), pal = ty === 'card' ? PAPER : BANDC;
    const st = step('從花園拖花和葉子過來，排成你喜歡的樣子。', `<div class="cr-bg">${AR.garden()}</div><div class="cr-base"></div>${ty === 'crown' ? '' : `<div class="cr-pal">${pal.map((c, k) => `<button data-k="${k}" style="background:${c}" aria-label="顏色"></button>`).join('')}</div>`}<div class="cr-bed">${P.bed.map((d, k) => `<div class="cr-fl" data-k="${k}" style="--d:${-k * .7}s">${AR.plant(d)}</div>`).join('')}</div>${bag.length ? `<div class="cr-tray v l">${bag.map((d, k) => `<div class="cr-t" data-k="${k}">${pieceSvg(d)}<b>${has(d.id)}</b></div>`).join('')}</div>` : ''}<div class="cr-foot r u">${btn('壓壓看', '', ICN.book)}</div>`, S.o.type ? null : () => { S.pr = null; pressKind(); });
    const base = () => { $('.cr-base', st).innerHTML = AR.base(ty, pal[P.c], b); $$('.cr-pal button', st).forEach((x, k) => x.classList.toggle('on', k === P.c)); }; base(); $$('.cr-pal button', st).forEach(x => tap(x, () => { SND.pop(); P.c = +x.dataset.k; base(); }));
    const cts = [], inside = { card: (x, y) => x > 0 && x < 44 && y > 0 && y < 52, crown: (x, y) => Math.abs(x) < 37 && y > -23 && y < 14, straw: (x, y) => Math.abs(x) < 46 && y > -34 && y < 15 }[ty];
    const B = board(st, { x: b.x, y: b.y, k: b.k, L: P.L, max: b.max, inside, on: () => cts.forEach(f => f()) });
    const spot = () => { if (ty === 'card') return [b.x + (8 + rnd(28)) * b.k, b.y + (8 + rnd(36)) * b.k]; const x = rnd(53) - 26; return ty === 'crown' ? [b.x + x * b.k, b.y + (3 - 8.5 * (1 - (x / 28) ** 2)) * b.k] : [b.x + x * .75 * b.k, b.y - 7 * b.k]; };
    $$('.cr-fl', st).forEach(e => wire(e, P.bed[+e.dataset.k], B, spot)); $$('.cr-tray .cr-t', st).forEach(e => cts.push(wire(e, bag[+e.dataset.k], B, spot)));
    tap($('.cr-foot .bt', st), () => { if (!P.L.length) { toast('先放一朵花或一片葉子吧。'); return; } SND.pop(); B.none(); pressBook(); });
    if (!P.L.length) hand(st, [[330, 650], [500, 300]], 1700);
  }
  function pressKind() {
    const st = step('壓好的花，要貼在哪裡？', `<div class="cr-bg">${AR.garden()}</div><div class="cr-3">${['card', 'crown', 'straw'].map(t => `<button class="cr-way" data-t="${t}"><div>${craftIcon(t === 'card' ? { type: t, c: ['#fffaf0'], deco: [{ k: 'flower', v: 'five', c: '#ff9db8', x: .35, y: .35, s: 1.3 }, { k: 'leaf', v: 'fern', c: '#5a9a58', x: .68, y: .66, s: 1.3, r: 20 }] } : { type: t, pr: 1, c: ['#e5594f'], deco: [{ k: 'flower', v: 'five', c: '#ff9db8', x: -9, y: t === 'crown' ? -5 : -8, s: .8 }, { k: 'flower', v: 'daisy', c: '#fffdf6', x: 8, y: t === 'crown' ? -5 : -8, s: .8 }] })}</div><b>${zh(CRAFT_N[t])}</b></button>`).join('')}</div>`, home());
    $$('.cr-way', st).forEach(b => tap(b, () => { SND.pop(); press(b.dataset.t); }));
  }
  /* 壓:把重書拖上去。放越多本壓得越扁,花瓣就越大、顏色越柔 */
  function pressItem(n) {
    const P = S.pr, b = BASE[P.ty], L = clean(P.L).map(d => Object.assign(d, { c: mix(d.c, '#f3e6c8', .06 * n), s: r3(d.s * (1 + .05 * n)) }));
    if (P.ty === 'card') L.forEach(d => { d.x = r3(d.x / b.w); d.y = r3(d.y / b.h); }); return { type: P.ty, c: [P.ty === 'card' ? PAPER[P.c] : BANDC[P.c], '#fffaf0'], pat: 'plain', deco: L, pr: n };
  }
  const BKS = [['#c9627a', 74, -236, 330], ['#4a80a8', 92, -222, 440], ['#7a9a4a', 60, -242, 566]];      // 顏色、多厚、放在哪裡
  function pressBook() {
    const P = S.pr, b = BASE[P.ty]; let n = 0, busy = 0, top = 500;
    const st = step('把重重的書拖上去，壓一壓。', `<div class="cr-bg">${AR.table()}</div><div class="cr-base">${AR.base(P.ty, pressItem(0).c[0], b)}</div><div class="cr-lay"></div><div class="cr-tis">${AR.tissue}</div>${BKS.map(([c, h, x, y], k) => `<div class="cr-bk2" data-k="${k}" style="height:${h}px;left:${x}px;top:${y}px">${AR.book(c, h)}</div>`).join('')}<div class="cr-foot r">${btn('打開看看', 'off')}</div>`, soft(() => press(P.ty)));
    P.L.forEach(d => { const z = 24 * b.k * d.s; el(`<div class="cr-pc" style="width:${z}px;height:${z}px;transform:translate(${b.x + d.x * b.k - z / 2}px,${b.y + d.y * b.k - z / 2}px) rotate(${d.r}deg)">${pieceSvg(d, 1)}</div>`, $('.cr-lay', st)); });
    $('.cr-tis', st).animate([{ transform: 'translateY(-700px)' }, { transform: 'none' }], { duration: 500 / KIT.fast, easing: 'ease-out' }); const go = $('.cr-foot .bt', st);
    $$('.cr-bk2', st).forEach((e, k) => {
      let x = 0, y = 0, on = 0; const [, h, L, Y] = BKS[k], mv = () => { e.style.transform = `translate(${x}px,${y}px)`; };
      const land = () => { on = 1; n++; e.classList.add('on'); e.style.zIndex = 10 + n; const tx = 312 - L + rnd(20) - 10, ty = top - h - Y; top -= h - 6; const a = e.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: `translate(${tx}px,${ty - 40}px)`, offset: .6 }, { transform: `translate(${tx}px,${ty}px)` }], { duration: 320 / KIT.fast, easing: 'ease-in' }); x = tx; y = ty; mv(); a.onfinish = () => { noise(.2, 0, .3, 180); tone(90, .22, 'sine', 0, .3, 50); if (!st.isConnected) return; if (!still()) st.animate([{ transform: 'none' }, { transform: 'translateY(9px)' }, { transform: 'translateY(-4px)' }, { transform: 'none' }], 260); go.classList.remove('off'); setTip(n < 3 ? '還可以再放一本，壓得[˙ㄉㄜ]更扁。' : '好重好重，壓得[˙ㄉㄜ]扁扁的！'); }; };
      drag(e, { down() { if (on || busy) return false; e.style.zIndex = 30; SND.pop(); }, move(a, c, dx, dy) { x += dx; y += dy; mv(); }, up(a, c, m) { if (m < 12 || a > 290) land(); else { x = y = 0; mv(); e.style.zIndex = ''; } } });
    });
    tap(go, async () => { if (busy) return; if (!n) { toast('先放一本書吧。'); return; } busy = 1; S.back = home(); S.dirty = 1; go.style.visibility = 'hidden'; setTip('過了好多好多天……'); const cal = el(`<div class="cr-cal"><div>${AR.cal}</div><p>${zh(KNOW.pressFlower)}</p></div>`, st); speak(KNOW.pressFlower); for (let k = 0; k < 9; k++) { noise(.08, 0, .06, 3000); $('div', cal).animate([{ transform: 'rotate(-4deg)' }, { transform: 'rotate(4deg)' }, { transform: 'none' }], 280); await wait(330); } if (st.isConnected) pressDone(n); });
    hand(st, [[160, 370], [520, 420]], 1700);
  }
  function pressDone(n) {
    const i = pressItem(n), st = step('打開了！花變得[˙ㄉㄜ]扁扁的，像畫一樣。', `<div class="cr-bg">${AR.table()}</div>${i.type === 'card' ? `<div class="cr-res">${thin(cardSvg(i))}</div>` : `<div class="cr-wear" style="left:512px;top:400px">${wearSvg(i, 9)}</div>`}<div class="cr-tis">${AR.tissue}</div><div class="cr-foot r">${btn('做好了', '', ICN.ok)}</div>`, home()), t = $('.cr-tis', st);
    t.animate([{ transform: 'none' }, { transform: 'translate(-80px,-40px) rotate(-6deg)', offset: .3 }, { transform: 'translate(-1000px,-300px) rotate(-30deg)' }], { duration: 1100 / KIT.fast, easing: 'ease-in', fill: 'forwards' }).onfinish = () => { t.remove(); if (!st.isConnected) return; SND.ok(); puff(512, 340, ICN.spark, 9, 240); }; SND.rub(); tap($('.cr-foot .bt', st), () => finish(i));
  }

  /* ========== 三、串珠 ========== 線是一條會晃的弧線;每一顆珠子有自己的聲音,串起來就是一首歌 */
  const BCOL = ['#e5594f', '#f2954a', '#ffd24d', '#a9d46a', '#46b0a0', '#9ad2f0', '#4a72c0', '#bfa2dc', '#f07ba6', '#fffaf0'], PENT = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760], CORD = ['#a5733f', '#e5594f', '#4a92cc', '#f07ba6', '#5a9a58'];
  const SURP = ['fish', 'moon', 'paw', 'cloud', 'mush', 'drop', 'candy', 'face'];      // 每次來,盒子裡多兩種不一樣的
  const note = (b, at = 0) => { const f = PENT[(BCOL.indexOf(b.c) + 10) % 10], v = b.v || b.k; if (v === 'bell') { tone(1568, .4, 'sine', at, .08); tone(2093, .5, 'sine', at + .03, .05); } else tone(v === 'wood' ? f / 2 : f, v === 'wood' ? .09 : .28, v === 'wood' ? 'square' : v === 'star' ? 'triangle' : 'sine', at, v === 'wood' ? .06 : .12); };
  const tune = L => L.forEach((b, k) => note(b, k * .17));
  function beads() {
    const KIND = [{ k: 'ball' }, { k: 'star' }, { k: 'heart' }, { k: 'wood' }, { k: 'shell' }, ...shuf(SURP).slice(0, 2).map(v => ({ k: 'ball', v })), { k: 'ball', v: 'bell', c: '#ffd24d' }], bag = [['bead', 'ball', 'glass'], ['button', 'button'], ['shell', 'shell', 'pearl'], ['feather', 'star', 'feather'], ['cone', 'wood', 'cone'], ['flower', 'flower']].filter(x => has(x[0])).slice(0, 5).map(([id, k, v]) => Object.assign({ id, k, c: EXTRA[id].c }, v ? { v } : {}));
    const all = [...KIND, ...bag], max = 15, B = [], one = d => Object.assign({}, d, { c: d.c || col }); let col = pick1(BCOL.slice(0, 9)), cord = rnd(CORD.length);
    const st = step('把珠子一顆一顆拖到線上。', `<div class="cr-bg">${AR.table()}</div><svg class="cr-str" viewBox="0 0 1024 768"><path class="s1" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path class="s2" fill="none" stroke-width="5" stroke-linecap="round"/></svg><div class="cr-peg" style="left:176px">${AR.peg}</div><div class="cr-peg" style="left:788px">${AR.peg}</div><div class="cr-lay"></div><div class="cr-bt3">${btn('聽聽看', 'w s', ICN.note)}<button class="bt w s cr-cord" aria-label="換線">${AR.spool}</button></div><div class="cr-box"><div class="cr-bk3">${all.map((d, k) => `<div class="cr-b1" data-k="${k}"></div>`).join('')}</div><div class="cr-cs">${BCOL.map(c => `<button data-c="${c}" style="background:${c}" aria-label="顏色"></button>`).join('')}</div></div><div class="cr-foot r u2">${btn('做好了', 'off', ICN.ok)}</div>`, home());
    const lay = $('.cr-lay', st), s1 = $('.s1', st), s2 = $('.s2', st), okb = $('.cr-foot .bt', st), A = [206, 170], Z = [818, 170], SZ = 62;
    const cl = () => { $$('.cr-b1', st).forEach(e => { const d = all[+e.dataset.k]; e.innerHTML = beadSvg(one(d)) + (d.id ? `<b>${has(d.id)}</b>` : ''); e.classList.toggle('off', !!d.id && !has(d.id)); }); $$('.cr-cs button', st).forEach(b => b.classList.toggle('on', b.dataset.c === col)); s2.setAttribute('stroke', CORD[cord]); okb.classList.toggle('off', !B.length); }; cl();
    $$('.cr-cs button', st).forEach(b => tap(b, () => { col = b.dataset.c; note({ k: 'ball', c: col }); cl(); }));
    // 線的形狀:中間的控制點用彈簧拉著;vib 是撥一下的震動;gap = 手上的珠子會插進第幾個
    let cx = 512, cy = 500, vx = 0, vy = 0, vib = 0, tm = 0, gap = -1; const pts = Array.from({ length: 41 }, () => [0, 0, 0]);
    const at = s => { let i = 1; while (i < 40 && pts[i][2] < s) i++; const a = pts[i - 1], b = pts[i], t = clamp((s - a[2]) / (b[2] - a[2] || 1), 0, 1); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0])]; };
    const idx = x => B.filter(b => b.x < x).length, near1 = (x, y) => y < 500 && x > 150 && x < 874;
    loop(dt => {
      const h = dt * 60, n = B.length; tm += dt; vx += (512 - cx) * .035 * h; vy += (430 + n * 6 - cy) * .035 * h; vx *= Math.pow(.93, h); vy *= Math.pow(.93, h); cx += vx * h; cy += vy * h; vib *= Math.pow(.95, h);
      let len = 0; for (let i = 0; i <= 40; i++) { const t = i / 40, u = 1 - t, p = pts[i], x = u * u * A[0] + 2 * u * t * cx + t * t * Z[0], y = u * u * A[1] + 2 * u * t * cy + t * t * Z[1] + Math.sin(t * Math.PI * 2) * vib * Math.sin(tm * 38); if (i) len += Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1]); p[0] = x; p[1] = y; p[2] = len; }
      const d = 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L'); s1.setAttribute('d', d); s2.setAttribute('d', d);
      const G = gap >= 0 ? 1 : 0, sz = Math.min(SZ, (len - 60) / (n + G || 1)), s0 = (len - sz * (n + G)) / 2; B.forEach((b, i) => { const q = at(s0 + sz * (i + (G && i >= gap ? 1 : 0) + .5)); b.x += (q[0] - b.x) * Math.min(1, dt * 14); b.y += (q[1] - b.y) * Math.min(1, dt * 26); b.hop *= Math.pow(.86, h); b.e.style.transform = `translate(${b.x - 36}px,${b.y - 36 - b.hop}px) rotate(${q[2] * 57}deg) scale(${sz / SZ})`; });
    }, st);
    const pull = (x, p) => { vy += p; vx += (x - 512) * .004; vib = 5; };
    const add = (o, i, x, y) => { const b = { o, x, y, e: el(`<div class="cr-bd">${beadSvg(o)}</div>`, lay), hop: 0 }; B.splice(i, 0, b); move1(b); note(o); pull(x, 11); S.dirty = 1; cl(); };
    const move1 = b => { let g, mv; drag(b.e, { down() { mv = 0; }, move(x, y, dx, dy) { mv += Math.hypot(dx, dy); if (!g && mv > 16) { g = el(`<div class="cr-gh" style="width:92px;height:92px">${beadSvg(b.o)}</div>`, S.el); b.e.style.opacity = 0; B.splice(B.indexOf(b), 1); pull(x, -9); SND.pop(); } if (g) { g.style.transform = `translate(${x - 46}px,${y - 46}px)`; gap = near1(x, y) ? idx(x) : -1; } }, up(x, y) { if (!g) { note(b.o); b.hop = 24; vib = 4; return; } g.remove(); g = null; gap = -1; if (near1(x, y)) { const i = idx(x); b.e.style.opacity = 1; b.x = x; b.y = y; B.splice(i, 0, b); note(b.o); pull(x, 9); } else { b.e.remove(); if (b.o.id) unspend(b.o.id); SND.soft(); puff(x, y, beadSvg(b.o), 1, 40); } cl(); } }); };
    $$('.cr-b1', st).forEach(e => { const d = all[+e.dataset.k], put = (i, x, y) => { if (B.length >= max) { toast('線都串滿了！'); return; } if (d.id && !spend(d.id)) return; add(one(d), i, x, y); }; grab(e, { size: 92, pic: () => beadSvg(one(d)), ok: () => !d.id || has(d.id) > 0, move: (x, y) => { gap = B.length < max && near1(x, y) ? idx(x) : -1; }, drop: (x, y) => { gap = -1; if (near1(x, y)) put(idx(x), x, y); }, tap: () => put(B.length, 760, 260) }); });
    const [ls, cd] = $$('.cr-bt3 .bt', st); tap(ls, () => { if (!B.length) return toast('先串一顆珠子吧。'); B.forEach((b, k) => setTimeout(() => { if (st.isConnected) { b.hop = 30; note(b.o); } }, k * 170)); }); tap(cd, () => { cord = (cord + 1) % CORD.length; SND.pop(); vib = 6; cl(); });
    tap(okb, () => { if (!B.length) { toast('先串一顆珠子吧。'); return; } SND.pop(); const bs = B.map(b => { const o = Object.assign({}, b.o); delete o.id; return o; }); finish(bs.length === 1 && bs[0].v === 'bell' ? { type: 'bell', c: [CORD[cord], '#ffd24d'], pat: 'plain' } : { type: 'beads', c: [CORD[cord], bs[0].c], pat: 'plain', beads: bs }); });      // 只串一個鈴鐺,就是鈴鐺
    hand(st, [[90, 570], [420, 330]], 1600);
  }

  /* ========== 四、織毛線 ========== 手指左右來回:每劃過去一次就長一排,用的是現在選的那球毛線 */
  const NS = 16, SW = 30, KX = 282, RMAX = 64, HH = d => 17 * (.78 + d * .06);      // 一排幾針、一針多寬、布的左邊在哪裡、最多幾排、一排多高
  const LONG = [[2, '開始長出來了！'], [12, '和[ㄏㄢˋ]一片葉子一樣長。'], [20, '和[ㄏㄢˋ]一隻小雞一樣長了！'], [30, '可以圍住脖子了！'], [38, '和[ㄏㄢˋ]一隻鴨子一樣長！'], [46, '可以繞兩圈了！'], [54, '像一條小河！'], [63, '哇，好長[ㄔㄤˊ]好長[ㄔㄤˊ]！']];
  const yarns = () => [...new Set([...T.wools.map(w => w.c).reverse(), ...T.dye.map(w => w.c).reverse(), ...YARN])];
  function stitchRow(c) {      // 一排先畫好存起來,畫面只要貼圖
    const cv = document.createElement('canvas'); cv.width = NS * SW + 12; cv.height = 46; const g = cv.getContext('2d'), dk = mix(c, INK, .38), lt = mix(c, '#ffffff', .42); g.lineCap = 'round';
    for (let k = 0; k < NS; k++) for (const s of [-1, 1]) { const x = 6 + k * SW + SW / 2 + s * 6.6; for (const [w, q] of [[15, dk], [11.5, c]]) { g.beginPath(); g.moveTo(x + s * 4, 13); g.quadraticCurveTo(x + s * 2, 22, x - s * 3.5, 31); g.lineWidth = w; g.strokeStyle = q; g.stroke(); } g.beginPath(); g.moveTo(x + s * 4 - 2, 13); g.lineTo(x - 2, 22); g.lineWidth = 2.6; g.strokeStyle = lt; g.stroke(); }
    return cv;
  }
  function bobble(g, x, y, c) { const arc = (r, a, b, w, s) => { g.beginPath(); g.arc(x, y, r, a, b); g.lineWidth = w; g.strokeStyle = s; g.stroke(); }, dk = mix(c, INK, .5); g.beginPath(); g.arc(x, y + 3, 14, 0, TAU); g.fillStyle = 'rgba(74,56,38,.25)'; g.fill(); g.beginPath(); g.arc(x, y, 14, 0, TAU); g.fillStyle = mix(c, '#ffffff', .18); g.fill(); arc(14, 0, TAU, 3, dk); arc(8.5, 3.4, 5.4, 3, '#ffffff'); arc(7, .3, 2, 1.8, dk); }
  function knitItem(R, ty) { const c = [...new Set(R.map(r => r.c))].slice(0, 9); return { type: ty, c: c.length > 1 ? c : [c[0], mix(c[0], '#ffffff', .4)], pat: R.some(r => r.b.length) ? 'dot' : c.length > 1 ? 'stripe' : 'plain', deco: [], rows: R.map(r => Math.max(0, c.indexOf(r.c))).join(''), hs: R.map(r => r.h).join(''), bob: R.flatMap((r, i) => r.b.map(k => [i, k])) }; }
  function knit() {
    const w = S.o.who || pick1(EELS), ty = S.o.type || null, R = [], Y = [...new Set([...T.wools.slice(-1).map(x => x.c), ...pick1(TRIO)])].slice(0, 3); let act = 0, on = null, cur = null, scroll = 0, sway = 0, sv = 0, tl = 0, y0 = 0;
    const st = step('手指左右來回滑，一排一排織出來。', `<div class="cr-bg">${AR.table()}</div><canvas class="cr-kn2" width="690" height="620"></canvas><div class="cr-balls">${[0, 1, 2].map(k => `<button class="cr-ball" data-k="${k}"></button>`).join('')}${btn('換顏色', 'w s')}</div><div class="cr-kw"></div><div class="cr-ks">${zh('要織成什麼樣子呢？')}</div><div class="cr-foot r">${btn('織好了', 'off', ICN.ok)}</div>`, home());
    const cv = $('.cr-kn2', st), g = cv.getContext('2d'), okb = $('.cr-foot .bt', st), kw = $('.cr-kw', st), ks = $('.cr-ks', st), X0 = KX - 132, NY = 44;      // canvas 左上在舞台 (132,132)
    const balls = () => $$('.cr-ball', st).forEach((b, k) => { b.innerHTML = AR.ball(Y[k]); b.classList.toggle('on', k === act); b.style.setProperty('--s', clamp(1 - R.filter(r => r.c === Y[k]).length * .008, .72, 1)); }); balls();
    const look = () => { if (R.length > 2) kw.innerHTML = pic(w, knitItem(R, ty || 'scarf'), 'ok'); else if (typeof w === 'string') kw.innerHTML = isEel(w) ? eelPic(w[3]) : npc(w, { wear: T.wear[w] }); }; look();      // 旁邊一直看得到戴起來的樣子
    // cur = 正在織的這一排:n 織了幾針、dir 方向、t 用了多久(劃得快就鬆鬆的,慢就密密的)
    const newRow = () => { cur = R.length >= RMAX ? null : { c: Y[act], b: [], n: 0, dir: R.length % 2 ? -1 : 1, t: 0 }; if (cur) cur.cv = stitchRow(cur.c); }, recolor = () => { if (cur && !cur.n) newRow(); balls(); }; newRow();
    const choice = () => { const A = yarns(), W = win({ t: '換一球毛線', w: 860, h: 560, html: `<div class="scroll"><div class="cr-grid">${A.map((c, k) => `<button class="cr-g" data-k="${k}"><div>${AR.ball(c)}</div><span>${zh(colName(c))}</span></button>`).join('')}</div></div>` }); $$('.cr-g', W.el).forEach(b => tap(b, () => { SND.pop(); Y[act] = A[+b.dataset.k]; recolor(); W.close(); })); };
    tap($('.cr-balls .bt', st), () => { SND.pop(); choice(); }); $$('.cr-ball', st).forEach((b, k) => tap(b, () => { SND.pop(); if (act === k) return choice(); act = k; recolor(); }));
    const endRow = () => {
      const r = { c: cur.c, b: cur.b, h: clamp(Math.round(9 - cur.t * 7), 0, 9), cv: cur.cv }; R.push(r); scroll = HH(r.h); sv += cur.dir * 1.6; tone(180, .05, 'square', 0, .035); noise(.05, 0, .05, 2600); newRow(); S.dirty = 1; const n = R.length, m = LONG.find(l => l[0] === n);
      if (n >= 4) okb.classList.remove('off'); if (m) ks.innerHTML = zh(m[1]); if (n % 2 === 0) look(); if (n % 8 === 0) { SND.heart(); puff(KX + NS * SW / 2, 230, AR.ball(r.c), 4, 90); balls(); } if (n === 6) setTip('換一球毛線，就會變成條紋。'); if (n === 14) setTip('滑到一半往下勾一下，會長出小毛球。'); if (n === 24) setTip('滑得[˙ㄉㄜ]慢，織得[˙ㄉㄜ]密。滑得[˙ㄉㄜ]快，織得[˙ㄉㄜ]鬆。'); if (!cur) { setTip('毛線用完了！看看你織了多長！'); SND.ok(); }
    };
    // 手指劃到哪,針就織到哪;要從這一排的開頭附近開始,才不會點一下就跳一整排
    const sew1 = x => { if (!cur) return; const f = (x - KX) / (NS * SW), go = clamp(Math.round((cur.dir > 0 ? f : 1 - f) * NS + .2), 0, NS); if (!cur.n && go > 11 && !on.go) return; if (go < 8) on.go = 1; while (cur && cur.n < go) { const c = cur.dir > 0 ? cur.n : NS - 1 - cur.n; cur.n++; if (cur.n % 2) tone(PENT[(c >> 1) % 8 + (R.length % 4 > 1 ? 1 : 0)] * .75, .06, 'triangle', 0, .06); if (cur.n >= NS) { endRow(); break; } } };
    drag(cv, {
      down(x, y) { on = { x, y, go: 0 }; y0 = y; sew1(x); },
      move(x, y, dx) { on.x = x; on.y = y; y0 += (y - y0) * Math.min(1, Math.abs(dx) / 55); if (cur && cur.n && y - y0 > 34) { const c = clamp(cur.dir > 0 ? cur.n - 1 : NS - cur.n, 0, NS - 1); if (!cur.b.some(k => Math.abs(k - c) < 2)) { cur.b.push(c); tone(500, .16, 'sine', 0, .12, 1000); sv += 1; } y0 = y; } sew1(x); }, up() { on = null; }
    });
    loop(dt => {
      const h = dt * 60; if (cur && cur.n && on) cur.t += dt; scroll *= Math.pow(.8, h); sv += -sway * .03 * h; sv *= Math.pow(.93, h); sway += sv * h; g.clearRect(0, 0, 690, 620); g.save(); g.translate(X0 - 6, 0); const wd = NS * SW + 12, bs = [];
      let y = NY + 2 + (cur && cur.n ? 17 : 0) - scroll; for (let i = R.length - 1, k = 0; i >= 0 && y < 600; i--, k++) { const q = HH(R[i].h), dx = Math.sin(k * .16) * sway * .9 * Math.min(1, k / 8), sx = 1 + (R[i].h - 5) * .006; g.drawImage(R[i].cv, 0, 6, wd, 34, dx - (sx - 1) * 240, y, wd * sx, q * 1.75); R[i].b.forEach(j => bs.push([6 + j * SW + SW / 2 + dx, y + q * .8, R[i].c])); y += q; }
      if (cur && cur.n) { const a = cur.n * SW + 6, x = cur.dir > 0 ? 0 : wd - a; g.drawImage(cur.cv, x, 6, a, 34, x, NY, a, 31); cur.b.forEach(j => bs.push([6 + j * SW + SW / 2, NY + 16, cur.c])); } bs.forEach(b => bobble(g, ...b)); g.restore();
      const tip = X0 + (cur ? (cur.dir > 0 ? cur.n : NS - cur.n) : NS) * SW, c = cur ? cur.c : Y[act]; tl += dt;      // 從針尖連到毛線球的線
      if (cur) { g.lineCap = 'round'; for (const [q, s] of [[8, INK], [4.5, c]]) { g.beginPath(); g.moveTo(tip, NY + 8); g.bezierCurveTo(tip - 60, NY - 60 + Math.sin(tl * 3) * 6, 60, 20, -6, 24 + act * 128); g.lineWidth = q; g.strokeStyle = s; g.stroke(); } }
      needle(g, X0 - 46, NY - 4, X0 + NS * SW + 40, NY - 4, '#d9b48a'); needle(g, tip + 34, NY + 92, tip - 8, NY - 24, '#f0d0a0');
    }, cv);
    let busy = 0; tap(okb, async () => { if (busy) return; if (R.length < 4) { toast('再織幾排吧。'); return; } SND.pop(); busy = 1; const a = knitItem(R, 'scarf'), b = knitItem(R, 'beanie'), k = ty ? +(ty === 'beanie') : await choose('要變成什麼？', [{ pic: craftIcon(a), t: '圍巾' }, { pic: craftIcon(b), t: '毛帽' }]); busy = 0; if (k < 0 || !st.isConnected) return; sew(k ? b : a); });
    hand(st, [[KX - 20, 330], [KX + NS * SW, 330], [KX - 20, 330]], 1700);
  }
  function needle(g, x, y, X, Y, c) { g.lineCap = 'round'; for (const [w, s] of [[17, INK], [11, c], [3, 'rgba(255,255,255,.65)']]) { g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.lineWidth = w; g.strokeStyle = s; g.stroke(); } g.beginPath(); g.arc(x, y, 12, 0, TAU); g.fillStyle = '#e8604c'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); }

  const START = { dye: () => { S.dy = null; dyePot(); }, press: () => { S.pr = null; press(); }, beads: () => beads(), knit: () => knit() };

  /* =============================================== 圖 ===============================================
     戴起來的樣子(接在 art.js 的 craftWear、craftIcon 前面:有這裡的細節就自己畫,沒有就照原本的) */
  const LF = ['#7ab85a', '#5f9a4a'], VA = {      // 花、葉、珠子的細部;中心 (0,0),半徑大約 9
    five: c => [0, 72, 144, 216, 288].map(r => `<path d="M0 0 Q-5.6 -4 -4 -8 Q0 -10.6 4 -8 Q5.6 -4 0 0Z" transform="rotate(${r})" fill="${c}"/>`).join('') + '<circle r="2.4" fill="#ffd24d"/>',
    daisy: c => [0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map(r => `<ellipse cy="-6.2" rx="1.9" ry="4" transform="rotate(${r})" fill="${c}"/>`).join('') + '<circle r="3.3" fill="#f2b23c"/>',
    tulip: c => `<path d="M0 10 V3" stroke="#5f9a4a" stroke-width="2.2"/><path d="M0 9 Q6 8 7 2 Q2 3 0 9Z" fill="#7ab85a"/><path d="M-5.5 -7 Q-3.5 -5 -2.6 -4 L0 -9 L2.6 -4 Q3.5 -5 5.5 -7 Q7.5 3 0 4 Q-7.5 3 -5.5 -7Z" fill="${c}"/><path d="M-2.6 -4 Q-2 1 0 3 Q2 1 2.6 -4" stroke-width="1"/>`,
    pansy: c => { const l = mix(c, '#ffffff', .25); return `<circle cx="-3.8" cy="-4" r="4.6" fill="${l}"/><circle cx="3.8" cy="-4" r="4.6" fill="${l}"/><circle cx="-4.6" cy="1.6" r="4" fill="${c}"/><circle cx="4.6" cy="1.6" r="4" fill="${c}"/><path d="M0 0 Q-7 4 -3.6 8.4 Q0 10.4 3.6 8.4 Q7 4 0 0Z" fill="${c}"/><path d="M0 1 L-2.4 5 M0 1 V6 M0 1 L2.4 5" stroke-width="1"/><circle r="1.8" fill="#ffe27a"/>`; },
    cosmos: c => [0, 45, 90, 135, 180, 225, 270, 315].map(r => `<path d="M0 0 L-3 -7.4 L-1.4 -9.2 L0 -8.2 L1.4 -9.2 L3 -7.4Z" transform="rotate(${r})" fill="${c}"/>`).join('') + '<circle r="2.2" fill="#ffd24d"/>',
    bellf: c => `<path d="M-6 -9 Q6 -10 7 2" stroke="#5f9a4a" stroke-width="1.8"/>${[[-3.5, -5], [2.6, -3.6], [6.6, 3.4]].map(([x, y]) => `<path d="M${x} ${y - 2} Q${x - 3.4} ${y} ${x - 3.4} ${y + 5.4} L${x - 1.6} ${y + 4.2} L${x} ${y + 5.8} L${x + 1.6} ${y + 4.2} L${x + 3.4} ${y + 5.4} Q${x + 3.4} ${y} ${x} ${y - 2}Z" fill="${c}"/>`).join('')}`,
    sun: c => Array.from({ length: 13 }, (_, k) => `<path d="M0 -4 Q-2.4 -7 0 -10 Q2.4 -7 0 -4Z" transform="rotate(${r3(k * 27.7)})" fill="${c}"/>`).join('') + '<circle r="4.6" fill="#8c5a3c"/><path d="M-2 -1 h.1 M1.6 -1.6 h.1 M0 1.6 h.1 M2.4 1.4 h.1 M-2 2 h.1" stroke="#5a3a24" stroke-width="1.4"/>',
    berry: c => `<path d="M0 10 Q0 0 -4 -6 M0 3 Q4 0 5 -4 M-1 0 Q-5 0 -7 2" stroke="#6a8a4a" stroke-width="1.6"/>${[[-4, -7], [5, -5], [-7, 2], [1, -1.6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${c}"/><circle cx="${x - 1}" cy="${y - 1}" r=".8" fill="#fff" stroke="none"/>`).join('')}`,
    clover: c => `<path d="M0 0 Q1 6 3 10" stroke="#5f9a4a" stroke-width="1.8"/>${[0, 120, 240].map(r => `<path d="M0 0 Q-7 -3 -5 -7.4 Q-2.6 -9.4 0 -6.6 Q2.6 -9.4 5 -7.4 Q7 -3 0 0Z" transform="rotate(${r})" fill="${c}"/>`).join('')}`,
    ginkgo: c => `<path d="M0 3 V10" stroke="#a88a3a" stroke-width="1.8"/><path d="M0 4 Q-10 1 -9.4 -5 Q-6 -9 -1 -7.6 L0 -4 L1 -7.6 Q6 -9 9.4 -5 Q10 1 0 4Z" fill="${c}"/><path d="M0 3 L-5 -5 M0 3 L5 -5 M0 3 L-7.6 -2 M0 3 L7.6 -2" stroke-width=".8"/>`,
    fern: c => `<path d="M0 10 V-9" stroke="${mix(c, INK, .3)}" stroke-width="1.6"/>${[7, 4, 1, -2, -5].map((y, k) => { const w = 6.4 - k * .9; return `<path d="M0 ${y} Q${-w} ${y - .6} ${-w} ${y - 4} Q${-w * .4} ${y - 4} 0 ${y}Z M0 ${y} Q${w} ${y - .6} ${w} ${y - 4} Q${w * .4} ${y - 4} 0 ${y}Z" fill="${c}"/>`; }).join('')}`,
    maple: c => `<path d="M0 5 V10" stroke="#8c5a3c" stroke-width="1.8"/><path d="M0 -10 L2.4 -5 L5 -6.4 L4.6 -2.4 L9.4 -3.4 L7.4 0 L9 2 L4 4 L4.4 6 L0 5 L-4.4 6 L-4 4 L-9 2 L-7.4 0 L-9.4 -3.4 L-4.6 -2.4 L-5 -6.4 L-2.4 -5Z" fill="${c}"/><path d="M0 5 V-5 M0 3 L5 -1 M0 3 L-5 -1" stroke-width=".8"/>`,
    heartl: c => `<path d="M0 -5 Q-1 -8 1 -10" stroke="#5f9a4a" stroke-width="1.8"/><path d="M0 9 Q-9 2 -7.4 -3.4 Q-4.6 -7.6 0 -4.4 Q4.6 -7.6 7.4 -3.4 Q9 2 0 9Z" fill="${c}"/><path d="M0 -4 V6 M0 0 L-4 -2 M0 0 L4 -2 M0 3 L-3.4 1.4 M0 3 L3.4 1.4" stroke-width=".8"/>`,
    tail: c => `<path d="M-2 10 Q-2 2 0 -2" stroke="#8aa04a" stroke-width="1.6"/><path d="M0 -1 Q-4 -3 -2 -9 Q1 -11.4 3.4 -8 Q4 -3 0 -1Z" fill="${c}"/><path d="M-2.4 -4 l-3 -1 M-2 -7 l-3 -2 M3 -4 l3 -1 M3.4 -7 l3 -2 M0 -10 l-.6 -2.4" stroke-width="1"/>`,
    feather: c => `<path d="M-7 9 Q-7 -5 7 -10 Q10 0 -2 5Z" fill="${c}"/><path d="M-8 10 Q-2 1 5 -7 M-3 3 l-2 -2 M0 -.6 l-2 -2.4 M0 1 l4 0" stroke-width="1.1"/>`, cone: c => `<path d="M0 -9 Q8 -2 6 4 Q4 9 0 9 Q-4 9 -6 4 Q-8 -2 0 -9Z" fill="${c}"/><path d="M-4.6 -2 Q-2.4 1 0 -2 Q2.4 1 4.6 -2 M-6 2.4 Q-3 5.4 0 2.4 Q3 5.4 6 2.4 M-3.4 6.6 Q-1.4 8.4 0 6 Q1.4 8.4 3.4 6.6" stroke-width="1.2"/>`,
    ribbon: c => { const l = mix(c, '#ffffff', .3); return `<path d="M-1 0 L-5 9 L-2 7.4 M1 0 L5 9 L2 7.4" fill="${l}"/><path d="M0 -1 Q-9 -9 -9 -1.6 Q-9 4 0 -1 Q9 -9 9 -1.6 Q9 4 0 -1Z" fill="${c}"/><circle cy="-1" r="2" fill="${l}"/>`; },
    pom: c => `<path d="M0 -7 Q2 -9 3.4 -6.4 Q6.4 -6.6 6 -3.4 Q8.6 -2 7 0 Q8.6 2.6 6 3.6 Q6 6.8 3 6.4 Q1.4 9 -.6 7 Q-3.6 8.4 -4.4 5.6 Q-7.4 5.4 -6.4 2.6 Q-8.8 .6 -6.8 -1.4 Q-7.4 -4.6 -4.4 -5 Q-3 -8.4 0 -7Z" fill="${c}"/><path d="M-2.6 -2 q2 -2 4 0 M-1 2.4 q2 1.6 4 -.6" stroke-width="1"/>`,
    glass: c => `<circle r="7" fill="${c}"/><path d="M-6 -2 Q-1 -7 1 0 T6.6 2" stroke="#fff" stroke-width="2.4"/><path d="M-5 4 Q0 0 4.6 5" stroke="#f07ba6" stroke-width="2"/><circle cx="-2.6" cy="-3.4" r="1.2" fill="#fff" stroke="none"/><circle r="7"/>`,
    bell: () => '<path d="M-7 5 Q-6.6 -7 0 -7 Q6.6 -7 7 5 L8.4 7 H-8.4Z" fill="#ffd24d"/><circle cy="8.4" r="1.8" fill="#d99a2c"/><path d="M-3.6 -1 Q-3 -4 -1 -4.6" stroke="#fff3b0" stroke-width="1.6"/>', pearl: () => '<path d="M0 8 L-8 -1 Q-6 -8 0 -8 Q6 -8 8 -1Z" fill="#e6d8f4"/><path d="M0 8 V-8 M0 8 L-4.6 -6.8 M0 8 L4.6 -6.8" stroke-width="1"/><circle cy="3" r="2.8" fill="#fffaf0"/>',
    fish: c => `<path d="M4 0 L9.4 -5 V5Z" fill="${c}"/><path d="M-9 0 Q-4 -7 2 -5 Q6 -3 6 0 Q6 3 2 5 Q-4 7 -9 0Z" fill="${c}"/><circle cx="-4.6" cy="-1" r="1.1" fill="${INK}" stroke="none"/><path d="M-1 -3 Q1 0 -1 3" stroke-width="1.1"/>`, moon: c => `<path d="M3.4 -8 A8.4 8.4 0 1 0 8 4.4 A7 7 0 0 1 3.4 -8Z" fill="${c}"/>`,
    paw: c => `<circle r="7.4" fill="${c}"/><g fill="${mix(c, INK, .55)}" stroke="none"><ellipse cy="2.4" rx="3" ry="2.4"/><circle cx="-3.8" cy="-1" r="1.3"/><circle cx="-1.4" cy="-3.2" r="1.3"/><circle cx="1.4" cy="-3.2" r="1.3"/><circle cx="3.8" cy="-1" r="1.3"/></g>`, cloud: c => `<path d="M-5 5 Q-10 4 -8 0 Q-8 -4 -4 -3.4 Q-2 -8 2.4 -5.6 Q7 -6 7 -1.4 Q10 2 6 5Z" fill="${c}"/>`,
    mush: c => `<path d="M-2.8 0 H2.8 L3.4 7 Q0 8.6 -3.4 7Z" fill="#fff3dc"/><path d="M-8.6 .6 Q-8 -8 0 -8 Q8 -8 8.6 .6 Q0 3 -8.6 .6Z" fill="${c}"/><g fill="#fff" stroke="none"><circle cx="-3" cy="-3.6" r="1.4"/><circle cx="2.6" cy="-4.6" r="1.6"/><circle cx="5" cy="-1" r="1.1"/></g>`, drop: c => `<path d="M0 -9 Q7 0 6 4 Q4.6 8.4 0 8.4 Q-4.6 8.4 -6 4 Q-7 0 0 -9Z" fill="${c}"/><path d="M-3 3.4 Q-2.6 5.6 -.6 6" stroke="#fff" stroke-width="1.6"/>`,
    candy: c => { const l = mix(c, '#ffffff', .4); return `<path d="M-5 0 L-10 -4 V4Z M5 0 L10 -4 V4Z" fill="${l}"/><circle r="6" fill="${c}"/><path d="M-3.4 -4.6 Q0 0 -3.4 4.6 M1.6 -5.4 Q5 0 1.6 5.4" stroke="#fff" stroke-width="1.8"/><circle r="6"/>`; }, face: c => `<circle r="7.4" fill="${c}"/><g fill="${INK}" stroke="none"><circle cx="-2.6" cy="-1.4" r="1.1"/><circle cx="2.6" cy="-1.4" r="1.1"/></g><path d="M-2.6 2 Q0 4.6 2.6 2" stroke-width="1.3"/>`
  };
  const art = d => d.v && VA[d.v] ? VA[d.v](d.c) : decoPic(d.k, d.c, 0, 0, d.k === 'ball' || d.k === 'wood' ? 1.35 : 1.1), dg = (d, x, y, s) => `<g transform="translate(${x} ${y}) rotate(${d.r || 0}) scale(${s})" stroke-width="1.3">${art(d)}</g>`;
  const box = (vb, s, sw = 1.3) => `<svg viewBox="${vb}" width="100%" height="100%" style="display:block;overflow:visible"><g fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round">${s}</g></svg>`;
  // 放得很大的時候,外框線要細一點(有顏色的線、很粗的底線不動)
  const thin = s => s.replace(/(stroke="[^"]*" )?stroke-width="([\d.]+)"/g, (m, c, v) => (c && !c.includes(INK)) || +v > 2.6 ? m : `${c || ''}stroke-width="${r3(v * .5)}"`);
  const pieceSvg = (d, big) => big ? thin(box('-12 -12 24 24', art(d))) : box('-12 -12 24 24', art(d)), beadSvg = d => box('-11 -11 22 22', art(d)), pcs = i => (i.deco || []).map(d => dg(d, d.x || 0, d.y || 0, d.s || 1)).join('');
  // 用染好的布剪出來:花紋圖放在 path 裡面
  const fromCloth = (i, d) => { const b = SH[i.type].b, c = i.cut || [.5, .5], id = aid(); return `<clipPath id="${id}"><path d="${d}"/></clipPath><image href="${clothUrl(i)}" x="${r3(b[0] - c[0] * CU)}" y="${r3(b[1] - c[1] * CU)}" width="${CU}" height="${CU}" preserveAspectRatio="none" clip-path="url(#${id})"/><path d="${d}"/>`; };
  const runs = R => { const o = []; [...R].forEach((c, k) => { const l = o[o.length - 1]; l && l[0] === +c ? l[2]++ : o.push([+c, k, 1]); }); return o; };
  // 毛線:在 d 的形狀裡,照順序排出她織的每一排。[a,b) 是第幾排到第幾排;hor 橫的(脖子那一圈)
  function yarnFill(i, d, [x, y, w, h], a, b, hor) {
    const id = aid(), pt = aid(), n = b - a, V = v => r3(v), rect = (k, m, c) => hor ? `<rect x="${V(x + w * k / n)}" y="${y}" width="${V(w * m / n + .3)}" height="${h}" fill="${c}"/>` : `<rect x="${x}" y="${V(y + h * k / n)}" width="${w}" height="${V(h * m / n + .3)}" fill="${c}"/>`;
    const s = runs(i.rows.slice(a, b)).map(([c, k, m]) => rect(k, m, i.c[c])).join(''), bb = (i.bob || []).filter(p => p[0] >= a && p[0] < b).slice(0, 14).map(([r, c]) => { const t = (r - a + .5) / n, u = (c + .5) / 16, q = i.c[+i.rows[r]]; return `<circle cx="${V(hor ? x + w * t : x + w * u)}" cy="${V(hor ? y + h * u : y + h * t)}" r="2.6" fill="${q}" stroke="${mix(q, INK, .4)}" stroke-width="1"/>`; }).join('');
    return `<path d="${d}" fill="${i.c[0]}"/><clipPath id="${id}"><path d="${d}"/></clipPath><pattern id="${pt}" width="5" height="4" patternUnits="userSpaceOnUse"><path d="${hor ? 'M0 0 L2 2 L0 4 M4 0 L6 2' : 'M0 0 L2.5 2 L5 0 M0 4 L2.5 6'}" stroke="${INK}" stroke-width=".7" stroke-opacity=".32"/></pattern><g clip-path="url(#${id})" stroke="none">${s}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${pt})"/>${bb}</g><path d="${d}"/>`;
  }
  const scarfLen = i => r3(clamp(14 + i.rows.length * .95, 18, 66));
  function wear2(i) {
    if (i.rows && i.type === 'scarf') {      // 織得越長,垂下來越長;再長一點兩邊都垂下來;很長就繞兩圈
      const n = i.rows.length, L = scarfLen(i), two = n >= 28, L2 = r3(L * .62), all = L + 60 + (two ? L2 : 0), a = Math.max(1, Math.round(n * L / all)), b = two ? Math.min(n - 1, Math.round(n * (L + 60) / all)) : n, fr = (x, y, c) => `<path d="M${x} ${y} v5 M${x + 5} ${y + .5} v5 M${x + 10} ${y} v5" stroke="${c}" stroke-width="2.4"/>`;
      const wrap = q => yarnFill(i, `M-29 ${-9 + q} Q0 ${4 + q} 29 ${-9 + q} Q33 ${q} 29 ${8 + q} Q0 ${20 + q} -29 ${8 + q} Q-33 ${q} -29 ${-9 + q}Z`, [-33, -10 + q, 66, 30], Math.min(a, n - 1), Math.max(b, a + 1), 1);
      return (two ? yarnFill(i, `M-22 4 L-7 4 L-8 ${L2} L-24 ${L2 - 2}Z`, [-25, 4, 20, r3(L2 - 4)], Math.min(b, n - 1), n) + fr(-21, L2, i.c[+i.rows[n - 1]]) : '') + yarnFill(i, `M8 3 L23 3 L25 ${L - 2} L9 ${L}Z`, [7, 3, 19, r3(L - 3)], 0, a) + fr(12, L, i.c[+i.rows[0]]) + (n >= 44 ? wrap(8) : '') + wrap(0) + pcs(i);
    }
    if (i.rows && i.type === 'beanie') { const n = i.rows.length, a = Math.max(1, Math.round(n * .24)), inv = Object.assign({}, i, { rows: [...i.rows].reverse().join(''), bob: (i.bob || []).map(([r, c]) => [n - 1 - r, c]) }), last = i.c[+i.rows[n - 1]]; return yarnFill(inv, 'M-26 0 Q-27 -33 0 -33 Q27 -33 26 0Z', [-28, -34, 56, 36], 0, n - a) + yarnFill(inv, 'M-29 -5 Q0 -14 29 -5 V4 Q0 -4 -29 4Z', [-30, -14, 60, 19], n - a, n) + `<g transform="translate(0 -37) scale(1.1)">${VA.pom(last)}</g>` + pcs(i); }
    if (i.dye && SH[i.type]) { const c = mix(i.dye[0].c, INK, .12), d = SH[i.type].d; if (i.type === 'bow') return `<path d="M-2 -5 L-13 11 L-7 9 L-4 13 L2 -4 M2 -5 L13 11 L7 9 L4 13 L-2 -4" fill="${mix(c, '#ffffff', .25)}"/>${d.split(' M').map((q, k) => fromCloth(i, k ? 'M' + q : q)).join('')}<ellipse cy="-7" rx="4.6" ry="5.6" fill="${c}"/>` + pcs(i); return fromCloth(i, d) + (i.type === 'party' ? decoPic('star', '#ffd24d', 0, -45, 1) : `<circle cx="-29" cy="-8" r="3" fill="${c}"/><circle cx="29" cy="-8" r="3" fill="${c}"/>`) + pcs(i); }
    if (i.type === 'beads' && (i.beads || []).length) { const B = i.beads, n = B.length, sp = Math.min(.16, .96 / n), s = r3(clamp(sp * 64 / 15.4, .5, 1)); return `<path d="M-29 -7 Q0 34 29 -7" stroke-width="3.6"/><path d="M-29 -7 Q0 34 29 -7" stroke="${(i.c || ['#a5733f'])[0]}" stroke-width="2"/>` + B.map((b, k) => { const t = .5 + (k - (n - 1) / 2) * sp; return dg(Object.assign({}, b, { r: r3(Math.atan2(82 * (1 - 2 * t), 58) * 57) }), r3(-29 + 58 * t), r3(-7 + 82 * t * (1 - t)), s); }).join(''); }
    if (i.pr && i.type === 'crown') return crownBase() + pcs(i); if (i.pr && i.type === 'straw') return strawBase(i.c[0]) + pcs(i);
    return null;
  }
  const crownBase = () => `<path d="M-28 3 Q0 -13 28 3" stroke-width="6.4"/><path d="M-28 3 Q0 -13 28 3" stroke="#7a9a4a" stroke-width="4"/>${[-24, -16, -8, 0, 8, 16, 24].map((x, k) => { const y = r3(3 - 8 * (1 - (x / 28) ** 2)); return `<path d="M${x} ${y} q${k % 2 ? 4 : -4} -6 ${k % 2 ? 7 : 2} -7 q2 5 ${k % 2 ? -7 : -2} 7Z M${x + 3} ${y} q4 3 2 6 q-5 0 -2 -6Z" fill="${LF[k % 2]}" stroke-width="1"/>`; }).join('')}`;
  const strawBase = c => `<path d="M-42 2 Q0 -14 42 2 Q36 12 0 6 Q-36 12 -42 2Z" fill="#f0d08a"/><path d="M-36 4 Q0 -8 36 4 M-28 6 Q0 -3 28 6" stroke="#d0a858" stroke-width="1"/><path d="M-22 -2 Q-22 -26 0 -26 Q22 -26 22 -2 Q0 -9 -22 -2Z" fill="#f0d08a"/><path d="M-18 -14 Q0 -21 18 -14 M-14 -20 Q0 -25 14 -20 M-6 -25 L-9 -15 M6 -25 L9 -15" stroke="#d0a858" stroke-width="1"/><path d="M-22 -3 Q0 -11 22 -3 V-9 Q0 -17 -22 -9Z" fill="${c}"/>`;
  const cardG = i => { const c = (i.c || ['#fffaf0'])[0]; return `<rect x="-22" y="-26" width="44" height="52" rx="3" fill="${c}" stroke-width="2"/><rect x="-19.6" y="-23.6" width="39.2" height="47.2" rx="2" stroke="${mix(c, '#c9a35a', .5)}" stroke-width=".8" stroke-dasharray="2 1.6"/>${(i.deco || []).map(d => dg(d, r3(-22 + (d.x == null ? .5 : d.x) * 44), r3(-26 + (d.y == null ? .5 : d.y) * 52), d.s || 1)).join('')}`; }, cardSvg = i => box('-23 -27 46 54', cardG(i));
  const wear0 = craftWear, icon0 = craftIcon;      // 包住底座的兩支函式:戴在誰身上,都看得到她真正做的花樣
  craftWear = i => { const s = wear2(i); return s === null ? wear0(i) : s; };
  craftIcon = i => { if (i.type === 'card') return cardSvg(i); if (i.rows && i.type === 'scarf') { const L = scarfLen(i) + 22; return box(`${-Math.max(35, L * .55)} -14 ${Math.max(70, L * 1.1)} ${L}`, craftWear(i), 2); } return icon0(i); };
  const wearSvg = (i, k, my = 0) => (k > 5 ? thin : String)(`<svg viewBox="-60 -60 120 120" width="${120 * k}" height="${120 * k}" style="position:absolute;left:${-60 * k}px;top:${(-60 - my) * k}px;overflow:visible"><g fill="none" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${craftWear(i)}</g></svg>`);      // 原點在外層元素的左上角

  /* ---------- 場景、工具 ---------- */
  const full = s => `<svg viewBox="0 0 1024 768" width="1024" height="768" style="display:block"><g fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${s}</g></svg>`;
  const grain = (y0, y1, n, c = '#d9ae78') => Array.from({ length: n }, (_, k) => { const y = y0 + (y1 - y0) * (k + .5) / n, x = (k * 337) % 700; return `<path d="M${x} ${y} q90 ${k % 2 ? 7 : -7} ${190 + (k * 61) % 150} 0" stroke="${c}" stroke-width="3"/>`; }).join('');
  const AR = {
    hand: svg(48, 48, '<path d="M17 44 Q8 34 7 27 Q10 23 15 28 V8 Q19 3 22 8 V22 Q27 19 30 23 Q35 21 37 26 Q42 25 42 31 Q42 40 36 45Z" fill="#fff"/>', 3), turn: svg(32, 32, '<circle cx="16" cy="16" r="14" fill="#ffd966"/><path d="M10 18 A7 7 0 1 1 16 23 M10 18 l-4 -4 M10 18 l4 -4"/>'), sci: svg(48, 48, '<path d="M14 31 L36 5 M34 31 L12 5" stroke-width="8"/><path d="M14 31 L36 5 M34 31 L12 5" stroke="#d8dee4" stroke-width="4"/><circle cx="11" cy="37" r="7" stroke="#e8604c" stroke-width="5"/><circle cx="37" cy="37" r="7" stroke="#e8604c" stroke-width="5"/>'),
    band: svg(48, 48, '<ellipse cx="24" cy="24" rx="18" ry="11" stroke-width="9"/><ellipse cx="24" cy="24" rx="18" ry="11" stroke="#e8604c" stroke-width="5"/>'), potIc: svg(40, 40, '<path d="M6 14 H34 L31 34 H9Z" fill="#7ab0c8"/><ellipse cx="20" cy="14" rx="14" ry="5" fill="#a878c0"/><path d="M6 16 H2 M34 16 H38"/>'), peg: svg(60, 60, '<circle cx="30" cy="30" r="22" fill="#d6a468"/><circle cx="30" cy="30" r="13" fill="#e8c08a"/><path d="M20 24 q10 -8 20 0" stroke="#fff3dc"/>', 3),
    spool: svg(40, 40, '<rect x="9" y="4" width="22" height="7" rx="3" fill="#e8c08a"/><rect x="9" y="29" width="22" height="7" rx="3" fill="#e8c08a"/><path d="M12 11 H28 V29 H12Z" fill="#e8604c"/><path d="M12 16 L28 14 M12 21 L28 19 M12 26 L28 24" stroke-width="1.6"/>'),
    ball: c => { const d = mix(c, INK, .3), l = mix(c, '#ffffff', .4); return svg(80, 80, `<ellipse cx="40" cy="72" rx="26" ry="5" fill="#33401a" opacity=".16" stroke="none"/><circle cx="40" cy="40" r="32" fill="${c}" stroke-width="3"/><g stroke="${d}"><path d="M14 24 Q42 18 66 50 M10 36 Q38 30 58 64 M12 50 Q32 44 44 71 M30 10 Q58 18 71 44 M22 60 Q50 60 70 34"/></g><path d="M20 28 Q24 18 34 14" stroke="${l}" stroke-width="5"/>`); },
    ing: {
      lemon: svg(80, 80, '<path d="M8 38 Q12 12 40 12 Q68 12 72 38 Q40 46 8 38Z" fill="#ffe25a"/><ellipse cx="40" cy="38" rx="32" ry="10" fill="#fff6b8"/><path d="M40 38 L14 36 M40 38 L28 30 M40 38 L52 30 M40 38 L66 36 M40 38 L54 46 M40 38 L26 46" stroke="#e8c23a" stroke-width="2"/><path d="M40 52 q7 9 0 14 q-7 -5 0 -14Z M24 52 q4 6 0 9 q-4 -3 0 -9Z" fill="#fff27a"/>'),
      soda: svg(80, 80, '<path d="M46 40 L74 14" stroke-width="11"/><path d="M46 40 L74 14" stroke="#c4ccd4" stroke-width="6"/><path d="M8 34 Q8 58 30 58 Q50 58 50 34Z" fill="#dde4ea"/><path d="M9 35 Q16 14 29 20 Q42 14 49 35 Q29 42 9 35Z" fill="#fff"/><g fill="#fff" stroke-width="1.6"><circle cx="22" cy="66" r="2.6"/><circle cx="34" cy="70" r="2.6"/><circle cx="28" cy="75" r="2"/></g>'),
      onion: svg(80, 80, '<path d="M12 48 Q8 18 34 12 Q30 32 40 56 Q24 64 12 48Z" fill="#e8a040"/><path d="M36 58 Q32 24 56 14 Q74 32 66 54 Q52 68 36 58Z" fill="#f2bc5c"/><path d="M19 46 Q17 28 28 19 M44 56 Q42 34 55 22 M56 57 Q60 40 58 26" stroke="#b8742c" stroke-width="2"/>'),
      bluef: svg(80, 80, '<path d="M40 44 Q42 62 36 76 M39 60 Q52 54 58 62 Q48 70 38 65" fill="#7ab85a" stroke-width="3"/><path d="M40 40 Q12 36 14 18 Q24 6 40 16 Q56 6 66 18 Q68 36 40 40Z" fill="#5a7ad8"/><path d="M40 42 Q28 46 26 34 Q40 24 54 34 Q52 46 40 42Z" fill="#8aa4f0"/><path d="M40 38 Q36 30 40 25 Q44 30 40 38Z" fill="#fff3c4"/>'),
      root: svg(80, 80, '<path d="M34 14 Q30 4 20 6 M38 14 Q38 2 48 4 M42 15 Q52 8 60 12" stroke="#5f9a4a" stroke-width="5"/><path d="M28 14 Q40 10 52 14 Q48 30 54 44 Q58 58 68 66 Q52 64 46 50 Q42 60 44 76 Q34 64 36 48 Q28 60 14 66 Q26 50 28 38 Q30 26 28 14Z" fill="#c9503c"/><path d="M34 22 h9 M34 31 h7" stroke="#f0a090"/>')
    },
    swatch: svg(120, 84, '<path d="M4 8 H40 V74 L34 70 L28 76 L22 70 L16 76 L10 70 L4 74Z" fill="var(--c0)"/><path d="M42 8 H78 V74 L72 70 L66 76 L60 70 L54 76 L48 70 L42 74Z" fill="var(--c1)"/><path d="M80 8 H116 V74 L110 70 L104 76 L98 70 L92 76 L86 70 L80 74Z" fill="var(--c2)"/><path d="M0 8 H120" stroke-width="7"/><path d="M0 8 H120" stroke="#e8c08a" stroke-width="3.4"/>'),
    tool: { f: svg(80, 64, '<path d="M10 10 H42 V56 H10Z" fill="#fff"/><path d="M42 10 L70 18 V62 L42 56Z" fill="#eee4cc"/><path d="M62 10 Q50 -2 34 6 m0 0 l3 -7 m-3 7 l8 2" stroke="#e8604c" stroke-width="4"/>'), l: svg(80, 64, '<path d="M12 40 Q6 14 40 12 Q74 14 68 40 Q58 60 40 58 Q22 60 12 40Z" fill="#fff"/><ellipse cx="40" cy="30" rx="13" ry="9" stroke-width="8"/><ellipse cx="40" cy="30" rx="13" ry="9" stroke="#e8604c" stroke-width="4"/><path d="M40 30 L36 24 M40 30 L45 25 M40 30 V36 M22 34 l-6 3 M58 34 l6 3 M32 44 l-4 7 M48 44 l4 7" stroke-width="2"/>'), t: svg(80, 64, '<circle cx="40" cy="32" r="28" fill="#fff"/><path d="M40 32 Q44 24 50 30 Q54 42 40 46 Q22 44 24 28 Q30 10 48 12 Q66 18 64 38" stroke="#4a92cc" stroke-width="5"/>') },
    book: (c, h) => `<svg viewBox="0 0 400 ${h}" width="400" height="${h}" style="display:block;overflow:visible;transform:scaleX(-1)"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M22 10 H388 V${h - 10} H22Z" fill="#fffaf0"/>${[.3, .45, .6, .75].map(t => `<path d="M40 ${h * t} H386" stroke="#d8c8a0" stroke-width="2"/>`).join('')}<path d="M396 3 H24 Q3 3 3 ${h / 2} Q3 ${h - 3} 24 ${h - 3} H396 V${h - 13} H28 Q16 ${h - 13} 16 ${h / 2} Q16 13 28 13 H396Z" fill="${c}"/></g></svg>`,
    tissue: `<svg viewBox="0 0 640 440" preserveAspectRatio="none" width="640" height="480" style="overflow:visible"><path d="M10 14 Q160 4 320 12 T630 10 Q636 200 628 426 Q400 436 300 428 T8 430 Q2 220 10 14Z" fill="#fffdf6" fill-opacity=".86" stroke="${INK}" stroke-width="3"/><path d="M60 60 q120 14 220 0 M340 150 q120 -14 210 4 M80 300 q130 18 240 -4 M380 350 q90 -10 170 6" stroke="#e2d6ba" stroke-width="3" fill="none"/></svg>`,
    cal: svg(100, 100, '<rect x="10" y="16" width="80" height="74" rx="8" fill="#fff"/><path d="M10 38 V24 Q10 16 18 16 H82 Q90 16 90 24 V38Z" fill="#f29a94"/><path d="M30 8 V22 M70 8 V22" stroke-width="5"/><g fill="#d8c8a0" stroke="none"><circle cx="28" cy="52" r="5"/><circle cx="44" cy="52" r="5"/><circle cx="60" cy="52" r="5"/><circle cx="76" cy="52" r="5"/><circle cx="28" cy="70" r="5"/><circle cx="44" cy="70" r="5"/></g><path d="M56 70 L62 77 L76 62" stroke="#5fb872" stroke-width="5"/>'),
    plant: d => { const h = d.k === 'leaf' ? 10 : 0; return `<svg viewBox="0 0 100 160" width="100%" height="100%" style="overflow:visible"><g fill="none" stroke="${INK}" stroke-linejoin="round" stroke-linecap="round"><path d="M50 158 Q46 110 50 ${62 + h}" stroke-width="9"/><path d="M50 158 Q46 110 50 ${62 + h}" stroke="#6aa84f" stroke-width="5"/><path d="M49 130 Q26 126 20 106 Q44 104 49 130Z M49 118 Q72 116 80 96 Q56 92 49 118Z" fill="#8cc864" stroke-width="3"/><g transform="translate(50 ${44 + h}) scale(4)" stroke-width="1">${art(d)}</g></g></svg>`; },
    // 要貼花的東西:卡片、花圈、草帽
    base: (ty, c, b) => ty === 'card' ? `<div style="position:absolute;left:${b.x}px;top:${b.y}px;width:${44 * b.k}px;height:${52 * b.k}px">${box('0 0 44 52', `<path d="M2 2 H46 V54 H2Z" fill="${INK}" opacity=".18" stroke="none"/><rect width="44" height="52" rx="2.4" fill="${c}" stroke-width=".5"/><rect x="2" y="2" width="40" height="48" rx="1.6" stroke="${mix(c, '#c9a35a', .5)}" stroke-width=".4" stroke-dasharray="1.4 1.2"/>`)}</div>` : `<div style="position:absolute;left:${b.x}px;top:${b.y}px"><svg viewBox="-60 -60 120 120" width="${120 * b.k}" height="${120 * b.k}" style="position:absolute;left:${-60 * b.k}px;top:${-60 * b.k}px;overflow:visible"><g fill="none" stroke="${INK}" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"><ellipse cy="${ty === 'crown' ? 9 : 11}" rx="${ty === 'crown' ? 32 : 40}" ry="4" fill="${INK}" opacity=".14" stroke="none"/>${thin(ty === 'crown' ? crownBase() : strawBase(c))}</g></svg></div>`,
    pot: () => `<svg viewBox="0 0 640 500" width="640" height="500" style="overflow:visible"><g fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><ellipse cx="320" cy="470" rx="240" ry="26" fill="${INK}" opacity=".18" stroke="none"/><path d="M54 200 Q14 190 12 224 Q14 256 66 250 M586 200 Q626 190 628 224 Q626 256 574 250" stroke-width="20"/><path d="M54 200 Q14 190 12 224 Q14 256 66 250 M586 200 Q626 190 628 224 Q626 256 574 250" stroke="#5a94ac" stroke-width="12"/><path d="M42 152 Q50 380 124 446 Q320 490 516 446 Q590 380 598 152Z" fill="#7ab0c8"/><path d="M70 300 Q90 400 140 436 M92 260 Q100 330 118 370" stroke="#a8d4e4" stroke-width="12"/><path d="M58 300 Q320 372 582 300" stroke="#fffaf0" stroke-width="9"/><g fill="#fffaf0" stroke="none"><circle cx="200" cy="396" r="9"/><circle cx="280" cy="410" r="9"/><circle cx="360" cy="410" r="9"/><circle cx="440" cy="396" r="9"/></g><ellipse cx="320" cy="152" rx="279" ry="134" fill="#8fc4d8"/><ellipse cx="320" cy="152" rx="258" ry="118" fill="#54808e"/></g></svg>`,
    room: () => full(`<rect width="1024" height="768" fill="#f7e6c8" stroke="none"/>${Array.from({ length: 13 }, (_, k) => `<path d="M${k * 84 + 20} 0 V470" stroke="#f1dab2" stroke-width="22"/>`).join('')}<rect x="486" y="92" width="116" height="180" rx="16" fill="#b8e2f2" stroke-width="8"/><path d="M490 232 Q520 190 552 220 Q580 194 598 214 V268 H490Z" fill="#a8d48a" stroke="none"/><circle cx="572" cy="128" r="15" fill="#ffe48a" stroke="none"/><rect x="486" y="92" width="116" height="180" rx="16" stroke="#c9945c" stroke-width="5"/><path d="M544 92 V272 M486 182 H602" stroke="#c9945c" stroke-width="7"/>
      <path d="M0 420 Q512 396 1024 420 V768 H0Z" fill="#e8bd85"/><path d="M0 420 Q512 396 1024 420" stroke="#f7dcb0" stroke-width="7" transform="translate(0 9)"/>${grain(450, 760, 9)}<g transform="translate(300 322)"><path d="M10 30 H66 L60 92 H16Z" fill="#9fd0e0"/><path d="M24 30 L16 -24 M38 30 V-34 M52 30 L62 -20" stroke-width="7"/><path d="M24 30 L16 -24 M38 30 V-34 M52 30 L62 -20" stroke="#e8c08a"/><circle cx="16" cy="-28" r="8" fill="#e8604c"/><circle cx="38" cy="-38" r="8" fill="#ffd24d"/><circle cx="63" cy="-24" r="8" fill="#8cc864"/></g><g transform="translate(420 346)"><path d="M0 10 H70 V58 H0Z" fill="#f29a94"/><path d="M0 10 L10 -4 H80 L70 10 M70 10 L80 -4 V46 L70 58" fill="#f7b8b0"/><circle cx="35" cy="34" r="9" fill="#ffe48a"/></g><g transform="translate(540 350) scale(.8)"><path d="M10 6 H60 V70 H10Z" fill="#fff" fill-opacity=".7"/><path d="M4 -4 H66 V8 H4Z" fill="#e8c08a"/><circle cx="24" cy="56" r="9" fill="#e5594f"/><circle cx="44" cy="58" r="9" fill="#ffd24d"/><circle cx="34" cy="40" r="9" fill="#46b0a0"/><circle cx="50" cy="38" r="8" fill="#bfa2dc"/></g>`),
    table: pot => full(`<rect width="1024" height="768" fill="${pot ? '#f3dcb4' : '#efd0a0'}" stroke="none"/>${Array.from({ length: 6 }, (_, k) => `<path d="M0 ${k * 128 + 64} H1024" stroke="#d9ae78" stroke-width="4"/>`).join('')}${grain(70, 760, 15, '#e0b985')}${pot ? '' : `<path d="M196 104 H812 Q830 104 830 122 V676 Q830 694 812 694 H196 Q178 694 178 676 V122 Q178 104 196 104Z" fill="#a9cfc0"/><path d="${Array.from({ length: 12 }, (_, k) => `M${229 + k * 50} 116 V682`).join(' ')} ${Array.from({ length: 11 }, (_, k) => `M190 ${149 + k * 50} H818`).join(' ')}" stroke="#bcdccf" stroke-width="2"/>`}<path d="M24 726 q40 -30 90 -10 t80 -8" stroke="#c98ab0" stroke-width="4"/><g transform="translate(222 728)"><circle r="12" fill="#8fc6e8"/><circle cx="-3.6" cy="-3" r="1.6" fill="${INK}" stroke="none"/><circle cx="3.6" cy="3" r="1.6" fill="${INK}" stroke="none"/></g><g transform="translate(300 734) rotate(-24)"><path d="M-46 0 H20" stroke-width="7"/><path d="M-46 0 H20" stroke="#d8dee4"/><circle cx="25" r="8" fill="#e8604c"/></g>`),
    garden: () => full(`<rect width="1024" height="768" fill="#cdeaf4" stroke="none"/><path d="M0 330 Q180 250 380 310 T760 296 T1024 320 V768 H0Z" fill="#b8e09c" stroke="none"/><path d="M0 420 Q300 360 620 410 T1024 396 V768 H0Z" fill="#a4d484" stroke="none"/><g fill="#8cc870" stroke="none"><circle cx="60" cy="300" r="52"/><circle cx="120" cy="320" r="42"/><circle cx="960" cy="290" r="58"/><circle cx="890" cy="318" r="40"/></g><g fill="#fff" stroke="none"><path d="M120 140 q10 -34 44 -24 q24 -26 48 0 q34 -6 32 24Z M800 120 q8 -28 38 -20 q22 -22 42 2 q28 -4 26 18Z"/></g><path d="M0 604 Q256 584 512 602 T1024 596 V768 H0Z" fill="#b98a5c"/><path d="M0 616 Q256 596 512 614 T1024 608" stroke="#d6a878" stroke-width="6"/>${Array.from({ length: 22 }, (_, k) => `<path d="M${k * 47 + 12} ${742 + k % 3 * 7} q10 -8 22 0" stroke="#8c6238" stroke-width="4"/>`).join('')}`),
    stage: (c = '#ffd24d') => { const a = mix(c, '#fffbe8', .72), b = mix(c, '#fffbe8', .5), p = k => `${r3(270 + Math.cos(k * .5236) * 1200)} ${r3(400 + Math.sin(k * .5236) * 1200)}`; return full(`<rect width="1024" height="768" fill="${a}" stroke="none"/>${[0, 2, 4, 6, 8, 10].map(k => `<path d="M270 400 L${p(k)} L${p(k + 1)}Z" fill="${b}" opacity=".5" stroke="none"/>`).join('')}<path d="M0 640 Q512 610 1024 640 V768 H0Z" fill="#e8bd85"/><ellipse cx="270" cy="650" rx="190" ry="34" fill="#f7b8b0"/><ellipse cx="270" cy="648" rx="150" ry="24" stroke="#fff" stroke-width="4" stroke-dasharray="12 10"/>`); }
  };
  AR.way = {
    dye: svg(150, 130, '<path d="M26 60 H124 L112 116 Q75 126 38 116Z" fill="#7ab0c8"/><ellipse cx="75" cy="60" rx="50" ry="17" fill="#8fc4d8"/><ellipse cx="75" cy="60" rx="42" ry="12" fill="#b46ac0"/><path d="M50 58 Q70 50 82 60 Q92 68 104 58" stroke="#f07ba6" stroke-width="6"/><path d="M66 58 Q60 30 72 14 H112 Q104 34 106 56 Q86 68 66 58Z" fill="#fff"/><circle cx="88" cy="34" r="11" stroke="#f07ba6" stroke-width="5"/><circle cx="88" cy="34" r="3" fill="#f07ba6" stroke="none"/><path d="M22 74 H14 M128 74 H136" stroke-width="7"/>', 3),
    press: svg(150, 130, `<path d="M18 92 Q46 78 75 94 Q104 78 132 92 V38 Q104 24 75 40 Q46 24 18 38Z" fill="#fffaf0"/><path d="M75 40 V94"/><path d="M12 98 Q46 86 75 102 Q104 86 138 98 V108 Q104 98 75 112 Q46 98 12 108Z" fill="#c9627a"/><g transform="translate(47 60) scale(2)" stroke-width="1.3">${VA.five('#ff9db8')}</g><g transform="translate(104 60) scale(2) rotate(18)" stroke-width="1.3">${VA.fern('#5a9a58')}</g>`, 3),
    beads: svg(150, 130, `<path d="M14 26 Q75 176 136 26" stroke-width="6"/><path d="M14 26 Q75 176 136 26" stroke="#e8c08a"/>${[['ball', '#e5594f', 34, 66], ['star', '#ffd24d', 53, 88], ['heart', '#f07ba6', 75, 98], ['ball', '#46b0a0', 97, 88], ['wood', '#c98a4a', 116, 66]].map(([k, c, x, y]) => `<g transform="translate(${x} ${y}) scale(1.7)">${art({ k, c })}</g>`).join('')}`, 3),
    knit: svg(150, 130, '<path d="M52 44 H112 V116 H52Z" fill="#f07ba6"/><path d="M52 60 H112 V76 H52Z M52 92 H112 V106 H52Z" fill="#fffaf0"/><path d="M58 50 l5 5 l5 -5 l5 5 l5 -5 l5 5 l5 -5 l5 5 l5 -5 l5 5 M58 66 l5 5 l5 -5 l5 5 l5 -5 l5 5 l5 -5 l5 5 l5 -5 l5 5 M58 82 l5 5 l5 -5 l5 5 l5 -5 l5 5 l5 -5 l5 5 l5 -5 l5 5" stroke-width="1.8"/><path d="M34 42 H140" stroke-width="9"/><path d="M34 42 H140" stroke="#e8c08a" stroke-width="4.5"/><circle cx="34" cy="42" r="8" fill="#e8604c"/><path d="M128 12 L70 48" stroke-width="9"/><path d="M128 12 L70 48" stroke="#e8c08a" stroke-width="4.5"/><circle cx="130" cy="11" r="8" fill="#4a92cc"/><circle cx="28" cy="96" r="22" fill="#9ad2f0"/><path d="M11 86 Q30 80 44 106 M10 98 Q26 94 34 117 M20 76 Q42 82 49 98" stroke="#4a7a9a" stroke-width="2.4"/>', 3)
  };

  /* ---------- 樣式(index.html 沒有 craft.css,寫在這裡) ---------- */
  document.head.appendChild(document.createElement('style')).textContent = `
.mask.crf{display:block;background:#efd0a0;overflow:hidden}.cr-h{position:absolute;left:0;right:0;top:0;height:64px;display:flex;align-items:center;gap:10px;padding:0 14px;z-index:20;background:#fffbe8;border-bottom:3px solid var(--edge2)}.cr-tip{flex:1;text-align:center;font-size:25px;font-weight:700;line-height:1.15}.cr-tip:has(.zy){font-size:20px}.cr-tip .zy{margin:0 .06em 0 0}
.cr-b,.cr-st,.cr-lay,.cr-base{position:absolute;inset:0}.cr-lay,.cr-base{pointer-events:none}.cr-lay>*{pointer-events:auto}.cr-bg,.cr-str{position:absolute;left:0;top:0;width:1024px;height:768px;pointer-events:none}
.cr-foot{position:absolute;left:0;right:0;bottom:22px;display:flex;gap:16px;justify-content:center;z-index:12;pointer-events:none}.cr-foot .bt{pointer-events:auto}.cr-foot.r{left:auto;right:24px;flex-direction:column;align-items:stretch}.cr-foot.r.u{bottom:226px}.cr-foot.r.u2{bottom:auto;top:404px}
.cr-hand{position:absolute;left:0;top:0;width:76px;height:76px;z-index:30;pointer-events:none}.cr-gh{position:absolute;left:0;top:0;z-index:70;pointer-events:none;filter:drop-shadow(0 8px 4px rgba(74,56,38,.3))}
.cr-fact{position:absolute;left:20px;bottom:18px;z-index:50;width:max-content;max-width:720px;background:#f4fbe6;border:3px solid var(--line);border-radius:22px;padding:8px 20px;font-size:22px;line-height:1.35;display:flex;gap:10px;align-items:center;pointer-events:none;animation:fin .3s}
.cr-wn{position:absolute;left:24px;top:150px;width:180px;height:248px}.cr-wb{position:absolute;left:196px;top:82px;width:270px;min-height:110px;background:#fff;border:3px solid var(--line);border-radius:24px;padding:10px 16px;font-size:21px;line-height:1.4;z-index:2}.cr-wb b{color:#c0563f}.cr-wb:has(.zy){font-size:18.5px;width:286px;line-height:1.25}
.cr-shelf{position:absolute;left:622px;top:88px;width:382px;height:222px;display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:1fr 1fr;border:4px solid var(--line);border-radius:18px;padding:4px 8px;background:#fff3d6 linear-gradient(transparent 46%,#c9945c 46%,#c9945c 50%,transparent 50%,transparent 96%,#c9945c 96%)}.cr-si{padding:6px 6px 12px;min-height:0}.cr-si svg{height:78px}.cr-si:active{transform:scale(.94)}.cr-se{grid-column:1/5;font-size:22px;text-align:center;padding:18px 30px;line-height:1.4}.cr-all{position:absolute;right:20px;top:322px}
.cr-ways,.cr-3{position:absolute;left:32px;right:32px;bottom:44px;display:grid;grid-template-columns:repeat(4,1fr);gap:20px}.cr-3{grid-template-columns:repeat(3,1fr);left:110px;right:110px;bottom:250px}.cr-way{height:264px;background:#fffbe8;border:4px solid var(--line);border-radius:32px;box-shadow:0 8px 0 rgba(74,56,38,.3);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px}.cr-way:active{transform:translateY(5px);box-shadow:0 3px 0 rgba(74,56,38,.3)}.cr-way>div{width:190px;height:168px}.cr-way b{font-size:30px}
.cr-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:12px;padding:6px 4px 14px}.cr-g{background:#fff;border:3px solid var(--edge2);border-radius:22px;padding:12px 6px 8px;font-size:20px;line-height:1.3;min-height:150px}.cr-g>div{height:92px;margin:0 8px 6px}.cr-g:active{border-color:var(--line)}
.cr-nmi{height:170px;margin:0 auto 16px;width:220px}.cr-nms .bt{font-size:27px}.cr-nms .bt:has(.zy){font-size:23px;padding:6px 14px}
.cr-it{position:absolute;left:630px;bottom:120px;width:210px;height:170px}.cr-big{position:absolute;left:110px;top:200px;width:320px;height:460px;transform-origin:50% 100%}.cr-big.ob{left:20px;width:500px;display:flex;align-items:flex-end;justify-content:center}.cr-big.ob>svg{max-height:460px}.cr-nmt{position:absolute;left:60px;width:420px;top:82px;text-align:center;font-size:32px;font-weight:700}.cr-whos{position:absolute;left:520px;top:92px;width:480px;display:grid;grid-template-columns:repeat(4,1fr);gap:12px}.cr-w{position:relative;height:122px;background:#fffbe8;border:3px solid var(--edge2);border-radius:24px;overflow:hidden}.cr-w svg{position:absolute;left:8px;top:8px;width:100px;height:138px}.cr-w.e svg{left:20px;top:8px;width:78px;height:140px}.cr-w i{position:absolute;right:4px;top:4px;width:30px;height:30px}.cr-w i svg{position:static;width:30px;height:30px}.cr-w.on{border-color:var(--line);background:var(--sun)}
.cr-say{position:absolute;left:500px;top:130px;width:480px;background:#fffdf4;border:4px solid var(--line);border-radius:32px;padding:14px 28px;font-size:26px;line-height:1.45}.cr-say p{margin:10px 0}.cr-say:has(.zy){font-size:22px}
.cr-pc,.cr-ring,.cr-bd{position:absolute;left:0;top:0}.cr-ring{display:none;border:3px dashed #fff;outline:2px dashed var(--line);border-radius:50%;pointer-events:none;z-index:8}.cr-kn{position:absolute;right:calc(14.6% - 27px);bottom:calc(14.6% - 27px);width:52px;height:52px;pointer-events:auto}
.cr-tray{position:absolute;background:#fffbe8;border:4px solid var(--line);border-radius:26px;padding:8px;display:grid;gap:8px;right:24px;top:88px;grid-template-columns:1fr 1fr}.cr-tray.l{right:auto;left:20px;top:86px;grid-template-columns:1fr}.cr-t{position:relative;width:78px;height:78px;padding:8px;background:#fff;border-radius:18px}.cr-tray.l .cr-t{width:70px;height:70px}.cr-t b,.cr-b1 b,.cr-i b{position:absolute;right:-2px;bottom:-2px;min-width:26px;height:26px;border-radius:13px;background:#fff;border:2px solid var(--line);font-size:18px;line-height:22px;text-align:center}.cr-t.off,.cr-b1.off{opacity:.35}.cr-wear{position:absolute;width:0;height:0}
.cr-pot{position:absolute;left:192px;top:191px;width:640px;height:500px;pointer-events:none}.cr-liq{position:absolute;left:${PX}px;top:${PY}px}.cr-ing{position:absolute;left:14px;top:76px;display:flex;gap:8px}.cr-i{position:relative;width:104px;height:114px;background:#fffbe8;border:3px solid var(--line);border-radius:22px;text-align:center;font-size:20px;line-height:1.2;padding-top:4px}.cr-i>div{position:relative;width:72px;height:72px;margin:0 auto}.cr-i:has(.zy){width:126px}.cr-i:has(.zy)>span{font-size:18px;display:block;white-space:nowrap}
.cr-sw{position:absolute;right:16px;top:212px;width:180px;text-align:center;background:#fffbe8;border:3px solid var(--line);border-radius:24px;padding:10px 6px 14px}.cr-swc{width:150px;height:104px;margin:0 auto}.cr-swn{font-size:24px;font-weight:700;margin:2px 0 8px;min-height:32px}.cr-swn:has(.zy){font-size:20px}.cr-sw .bt{padding:4px 10px}.cr-sw .bt:has(.zy){font-size:18px;padding:4px 6px}
.cr-cl{position:absolute;left:${CX - CW / 2}px;top:${CY - CW / 2}px}.cr-tools,.cr-kinds{position:absolute;left:24px;top:110px;display:flex;flex-direction:column;gap:14px}.cr-tl{width:134px;height:134px;background:#fffbe8;border:4px solid var(--line);border-radius:28px;box-shadow:0 5px 0 rgba(74,56,38,.3);display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:25px}.cr-tl>div{width:92px;height:72px}.cr-tl.on{background:var(--sun);transform:translateY(3px);box-shadow:0 2px 0 rgba(74,56,38,.3)}
.cr-pc2{position:absolute;right:24px;top:100px;display:flex;flex-direction:column;gap:14px;align-items:center}.cr-dot{width:78px;height:78px;border-radius:50%;border:4px solid var(--line)}.cr-dp{position:absolute;left:0;top:0;z-index:6}
.cr-sq{position:absolute;border:4px solid var(--line);box-shadow:0 8px 0 rgba(74,56,38,.2)}.cr-sq img{width:100%;height:100%;display:block}.cr-fr{position:absolute;left:0;top:0;width:0;height:0;z-index:5}.cr-fr>div{position:absolute}.cr-pv{position:absolute;left:800px;top:240px;width:0;height:0}.cr-kinds{left:auto;right:40px;top:400px;flex-direction:row}.cr-tl.w{width:158px;height:140px}.cr-tl.w b:has(.zy){font-size:21px}
.cr-bed{position:absolute;left:14px;right:14px;bottom:10px;height:186px;display:flex;justify-content:space-between}.cr-fl{width:108px;height:180px;transform-origin:50% 100%;animation:crsw 3.2s ease-in-out var(--d) infinite}@keyframes crsw{0%,100%{transform:rotate(-2.5deg)}50%{transform:rotate(2.5deg)}}
.cr-pal{position:absolute;right:26px;top:92px;display:grid;grid-template-columns:1fr 1fr;gap:12px}.cr-pal button,.cr-cs button{width:56px;height:56px;border-radius:50%;border:4px solid #fff;box-shadow:0 0 0 3px var(--line)}.cr-pal .on,.cr-cs .on{box-shadow:0 0 0 3px var(--line),0 0 0 9px var(--sun)}
.cr-tis{position:absolute;left:192px;top:74px;pointer-events:none;z-index:4}.cr-bk2{position:absolute;width:400px;z-index:6}.cr-cal{position:absolute;left:252px;top:160px;width:520px;z-index:40;background:#fffdf4;border:4px solid var(--line);border-radius:32px;padding:16px 26px;text-align:center;font-size:26px;line-height:1.45}.cr-cal>div{width:130px;height:130px;margin:0 auto}.cr-cal p{margin:8px 0}.cr-res{position:absolute;left:320px;top:100px;width:384px;height:452px}
.cr-peg{position:absolute;top:140px;width:60px;height:60px}.cr-bd{width:72px;height:72px}.cr-bt3{position:absolute;left:24px;top:404px;display:flex;gap:12px}.cr-bt3 .cr-cord{padding:4px 12px}.cr-cord svg{width:36px;height:36px}.cr-box{position:absolute;left:14px;right:14px;bottom:14px;height:264px;background:#d6a468;border:4px solid var(--line);border-radius:30px;padding:12px 14px;box-shadow:inset 0 6px 0 rgba(74,56,38,.18)}.cr-bk3{height:150px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-content:center}.cr-b1{position:relative;width:104px;height:70px;background:#fff3dc;border:2px solid #a5733f;border-radius:18px;padding:5px}.cr-cs{display:flex;justify-content:space-evenly;padding-top:14px}
.cr-kn2{position:absolute;left:132px;top:132px}.cr-balls{position:absolute;left:18px;top:86px;display:flex;flex-direction:column;gap:12px;align-items:center;z-index:5}.cr-ball{width:116px;height:116px;padding:12px;border-radius:32px;border:4px solid transparent;transition:transform .15s}.cr-ball svg{transform:scale(var(--s,1))}.cr-ball.on{background:#fffbe8;border-color:var(--line);transform:scale(1.06)}.cr-kw{position:absolute;right:24px;top:210px;width:170px;height:290px}.cr-ks{position:absolute;right:16px;top:82px;width:206px;min-height:92px;background:#fffdf4;border:3px solid var(--line);border-radius:22px;padding:10px 12px;font-size:21px;line-height:1.35;text-align:center}.cr-ks:has(.zy){font-size:18px}
`;

  PAGE.craft = { t: '手作桌', init: ready, open() { open({ done: () => go('home') }); } };      // 也可以用 try/#craft 直接開(測試用)
  // 頂層的 const 不會掛在 window 上;別頁有用 window.CRAFT 判斷的,兩種都要能用
  const API = { open, pick, colors: () => (ready(), T.dye), addWool, colName, rules: { wish, fits, cols, detail, names, axes, polyOf, folds, cloth, potCol, newPot, potAdd, potStep, state: () => S } };
  window.CRAFT = API; return API;
})();
