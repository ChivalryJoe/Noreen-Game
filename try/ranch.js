'use strict';
/* ===== 牧場 =====
   一、規則(不碰畫面;PAGE.ranch.rules 給測試用)  二、共用小工具  三、草地(主畫面)  四、設施的玩法和組合
   五、近看  六、狀況  七、造型屋  八、把戲、表演、合唱團  九、特殊互動  十、小窩、送禮、旅行、門口  十一、登記
   每個畫面都是 V.名字 = (sc, arg) => {},用 to('名字', {…}) 換過去;圖都在 art_ranch.js 的 RA。
   存檔只用 T.ranch;動物戴的飾品照共用規則放 T.wear[動物 id]。 */
(() => {
  /* ==================== 一、規則 ==================== */
  const MAX = 12, ROSTER = 20, FMAX = 9, W = RA.W, DAY1 = 1;
  const SPS = ['sheep', 'duck', 'goat', 'pig', 'dairy', 'chicken', 'turkey', 'beef'];
  const PER = { clingy: '黏人', shy: '膽小', greedy: '貪吃', play: '愛玩', sleepy: '愛睡', clean: '愛乾淨' }, PERS = Object.keys(PER);
  const FOODS = ['corn', 'sweet', 'radish', 'apple', 'wheat', 'pumpkin', 'cabbage', 'berry'];
  const NAMES = ['奶油', '豆花', '麻糬', '布丁', '可可', '小雲', '花生', '糖糖', '阿福', '泡芙', '湯圓', '芋圓', '多多', '毛毛', '米米', '球球', '餅乾', '小雨'];
  const ZONES = ['head', 'chin', 'back', 'belly', 'tail'], ZN = { head: '頭', chin: '下巴', back: '背', belly: '肚子', tail: '尾巴' };
  // 心:照顧、玩、處理狀況都會加;處理狀況最多。同一天同一件事只算一次。只加不減
  const NEED = [0, 2, 5, 9, 14, 20], PTS = { fix: 3, special: 2, show: 2, style: 2, wish: 2, feed: 1, brush: 1, pet: 1, trick: 1, play: 1, nest: 1, trip: 2 };
  const heartsOf = p => { let h = 0; while (h < 5 && p >= NEED[h + 1]) h++; return h; }, hOf = a => heartsOf(a.hp);
  function love(a, k, sub = '', d = T.day) {      // 回傳有沒有加到;升心時把那一級放進 a.up,近看時演出來
    const key = k + sub; if (a.did[key] === d) return 0; a.did[key] = d; const h = hOf(a); a.hp += PTS[k]; for (let i = h + 1; i <= hOf(a); i++) a.up.push(i); save(); return PTS[k];
  }
  const GAIT = { chicken: { v: 150, r: 26 }, duck: { v: 118, r: 27 }, turkey: { v: 122, r: 34 }, pig: { v: 118, r: 40 }, dairy: { v: 94, r: 50 }, beef: { v: 90, r: 50 }, sheep: { v: 128, r: 42 }, goat: { v: 136, r: 38 } };
  const FAV = { chicken: ['sand', 'perch', 'drum'], duck: ['pool', 'slide', 'mud'], turkey: ['perch', 'sand', 'swing'], pig: ['mud', 'tunnel', 'ramp'], dairy: ['brush', 'drum', 'pool'], beef: ['brush', 'tire', 'ramp'], sheep: ['tunnel', 'swing', 'ramp'], goat: ['climb', 'ramp', 'tire'] };
  const FKEYS = Object.keys(RA.FAC);
  function mk(sp, o = {}) {      // 一隻新動物:花色、個性、喜好都是亂數,所以每個人的都不一樣
    const like = pick1(FOODS), N = shuf(FOODS.filter(f => f !== like)).slice(0, 3), wool = RA.WP.map(() => 1);
    return { id: 'r' + uid(), sp, n: '', skin: rnd(SKIN[sp].length), per: pick1(PERS), like, meh: N[0], foods: shuf([like, ...N]), pz: pick1(ZONES), pit: +(.86 + Math.random() * .34).toFixed(2), m: ['turkey', 'beef', 'sheep'].includes(sp) && rnd(2) ? 1 : 0, hp: 0, up: [], did: {}, tr: {}, born: T.day, nest: [], ...(sp === 'sheep' ? { wl: wool, wc: wool.map(() => 0), wd: [] } : {}), ...o };
  }
  const R = () => T.ranch, byId = id => R().A.find(a => a.id === id), here = a => !a.away && !a.gone, nm = a => a.n || `小${SPN[a.sp].slice(-1)}`;
  // 狀況:哪些動物會遇到
  const STAT = {
    leaf: { sp: a => !BIRD[a.sp], mk: a => { const [cx, cy, rx, ry] = RA.bodyOf(a), K = shuf(['leaf', 'leaf2', 'twig', 'burr', 'feather', 'bug', 'flower', 'leaf']); return { L: K.slice(0, 6 + rnd(2)).map((k, i) => { const t = i * 2.4 + Math.random(), r = .35 + .5 * Math.random(); return { k, x: +(cx + Math.cos(t) * r * rx).toFixed(1), y: +(cy + Math.sin(t) * r * ry).toFixed(1), r: rnd(360) }; }) }; } },
    mud: { sp: () => 1, mk: a => ({ M: RA.MUDP(a).map(() => 1) }) },
    lost: { sp: a => a.sp === 'duck' }, thunder: { sp: a => a.per === 'shy' || a.sp !== 'beef' }, hat: { sp: a => a.sp === 'goat' || a.sp === 'beef' || (a.sp === 'sheep' && a.m), mk: () => ({ hat: pick1(Object.keys(RA.HATS)), fit: 60 + rnd(240) }) },
    vet: { sp: a => ['pig', 'dairy', 'sheep', 'chicken', 'goat', 'duck'].includes(a.sp) && !!(PAGE.clinic && PAGE.clinic.vet) }
  };
  const mkStat = (a, k) => ({ k, ...(STAT[k].mk ? STAT[k].mk(a) : {}) });
  // 今天誰送禮:2 顆心以上才會送;每隻最多 1 樣;還沒拿的先留著,加起來最多 3 隻
  function giftsFor(A, rng = Math.random) {
    const C = A.filter(a => here(a) && hOf(a) >= 2 && !a.gift), held = A.filter(a => a.gift).length, n = Math.min(C.length, Math.max(0, 1 + Math.floor(rng() * 3) - held)), out = [];
    while (out.length < n) out.push(C.splice(Math.floor(rng() * C.length), 1)[0]); return out;
  }
  const FOODOF = { chicken: 'egg', duck: 'duckegg', dairy: 'milk', goat: 'goatmilk' }, SEEDS = CROPS.map(c => 's_' + c).filter(s => ITEM[s]).concat(ITEM.s_myst ? ['s_myst', 's_myst', 's_myst'] : []), MATS = ['ribbon', 'button', 'shell', 'cone', 'flower', 'bead', 'feather', 'cloth'];
  function giftOf(a, rng = Math.random) {      // 五種禮物:種子、腳印畫、帶路、手作材料、食材
    const one = L => L[Math.floor(rng() * L.length)], k = one(['seed', 'seed', 'paw', 'way', 'way', 'mat', 'mat', 'food', 'food']);
    return { k, id: k === 'seed' ? one(SEEDS) : k === 'mat' ? one(a.sp === 'sheep' ? [...MATS, 'wool'] : BIRD[a.sp] ? [...MATS, 'feather', 'feather'] : MATS) : k === 'food' ? (!a.baby && FOODOF[a.sp]) || one(['mush', 'berry']) : '' };
  }
  // 行李決定去哪:哪一種最多就去哪;一樣多時看先放進去的
  const tripTo = L => { const n = {}; L.forEach(k => n[RA.TRIP[k].to] = (n[RA.TRIP[k].to] || 0) + 1); return L.map(k => RA.TRIP[k].to).sort((a, b) => n[b] - n[a])[0]; };
  const TGIFT = { sea: ['shell', 'bead', 'stone'], hill: ['stone', 'cone', 'wool'], city: ['button', 'ribbon', 'cloth'], wood: ['mush', 'berry', 'cone'] };
  // 擺在一起會發生的事:兩樣夠近就算
  const COMBO = { slip: ['ramp', 'pool', '滑進水裡！'], kick: ['swing', 'drum', '盪過去打鼓！'], roll: ['tire', 'ramp', '滾輪胎！'], beat: ['perch', 'drum', '跳下來打鼓！'], mole: ['tunnel', 'mud', '鑽出來變泥巴寶寶！'], dive: ['climb', 'pool', '跳水表演！'], float: ['tire', 'pool', '輪胎變成泳圈！'], glide: ['slide', 'mud', '泥巴溜滑梯！'] };
  const near2 = (a, b) => Math.abs(a.x - b.x) < 290 && Math.abs(a.y - b.y) < 130;
  const combos = F => Object.keys(COMBO).flatMap(k => { const [p, q] = COMBO[k], A = F.find(f => f.k === p && F.some(g => g.k === q && near2(f, g))); return A ? [{ k, a: A, b: F.find(g => g.k === q && near2(A, g)) }] : []; });
  // 朋友:兩隻一起玩過幾次。3 次以上就是好朋友,會走在一起、靠著睡
  const fk = (a, b) => [a.id, b.id].sort().join('|'), frOf = (a, b) => (R().fr[fk(a, b)] || {}).n || 0, isFr = (a, b) => frOf(a, b) >= 3;
  function meet(a, b, d = T.day) { const k = fk(a, b), o = R().fr[k] = R().fr[k] || { n: 0, d: 0 }; if (o.d === d) return 0; o.d = d; o.n++; save(); return o.n === 3 ? 2 : 1; }      // 一天只算一次;2 = 剛變成好朋友
  // 手勢:pts = [[x, y, 毫秒], …]
  function gest(P) {
    if (P.length < 2) return null; const X = P.map(p => p[0]), Y = P.map(p => p[1]), w = Math.max(...X) - Math.min(...X), h = Math.max(...Y) - Math.min(...Y), ms = P[P.length - 1][2] - P[0][2];
    if (w < 26 && h < 26) return ms > 550 ? 'roll' : null;
    const cx = (Math.max(...X) + Math.min(...X)) / 2, cy = (Math.max(...Y) + Math.min(...Y)) / 2; let turn = 0, rev = 0, dir = 0, run = 0;
    for (let i = 1; i < P.length; i++) {
      const a = Math.atan2(Y[i - 1] - cy, X[i - 1] - cx); let d = Math.atan2(Y[i] - cy, X[i] - cx) - a; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; if (Math.hypot(X[i] - cx, Y[i] - cy) > 12) turn += d;
      const dx = X[i] - X[i - 1]; if (Math.sign(dx) === dir || !dx) run += Math.abs(dx); else { if (run > w * .35 && dir) rev++; dir = Math.sign(dx); run = Math.abs(dx); }
    }
    if (rev >= 1 && w > h * 1.9) return 'wig'; if (Math.abs(turn) > 4.2 && Math.min(w, h) > 30) return 'spin';
    const dy = Y[Y.length - 1] - Y[0]; return Math.abs(dy) > 50 && h > w * 1.1 ? dy < 0 ? 'jump' : 'sit' : rev >= 1 ? 'wig' : null;
  }
  const TRK = { spin: '轉圈', jump: '跳高', sit: '坐下', wig: '搖屁股', roll: '打滾' }, TK = Object.keys(TRK);
  // 剪下來的毛:每種顏色各算各的,剪得夠多才有一團
  function cutBalls(cut) { const o = {}; Object.keys(cut).forEach(c => { const n = Math.floor(cut[c] / 14 + .35); if (n > 0) o[c] = Math.min(6, n); }); return o; }
  const woolGrow = a => { a.wl = a.wl.map((v, i) => { if (v < .05) a.wc[i] = 0; return Math.min(Math.max(1.15, v), +(v + .16).toFixed(2)); }); if (a.wd.length) a.wd = a.wd.filter(() => 1); };
  function wishOf(a, F) { const own = new Set([...F.F, ...F.box].map(f => f.k)), L = [...FAV[a.sp], ...(a.per === 'play' ? ['drum', 'tire', 'swing'] : [])].filter(k => !own.has(k)); return L.length ? { k: L[0], x: 200 + rnd(900), y: 470 + rnd(170) } : null; }
  function newFriend() { const own = R().A.map(a => a.sp), sp = SPS.find(s => !own.includes(s)) || pick1(SPS); return mk(sp); }
  function rollStats() {      // 今天的狀況:同時最多 2 隻。沒處理也不會變嚴重
    const r = R(), A = r.A.filter(here); let n = A.filter(a => a.stat).length; const used = new Set(A.filter(a => a.stat).map(a => a.stat.k));
    for (const a of shuf(A.filter(a => !a.stat))) { if (n >= 2 || (n && rnd(3) === 0)) break; const K = shuf(Object.keys(STAT).filter(k => !used.has(k) && r.lastStat !== k && STAT[k].sp(a) && (k !== 'vet' || rnd(3) === 0) && (k !== 'lost' || rnd(2)))); if (!K.length) continue; a.stat = mkStat(a, K[0]); used.add(K[0]); r.lastStat = K[0]; n++; }
  }
  function day() {      // 過一天。別頁也會叫到,不能碰畫面
    const r = R(), d = T.day;
    r.A.forEach(a => {
      if (a.wl) woolGrow(a); if (a.fl && d - a.flD > 2) a.fl = null; if (a.baby && d - a.born >= 5) { a.baby = 0; a.grew = 1; }
      if (a.away && d >= a.away.back) { const w = a.away; a.away = null; a.photo = { to: w.to, items: w.items, pal: rnd(RA.PAL.length), got: pick1(TGIFT[w.to]) }; }
    });
    giftsFor(r.A).forEach(a => { a.gift = giftOf(a); }); rollStats();
    const A = r.A.filter(here); A.forEach(a => { if (a.wish && [...r.F, ...r.box].some(f => f.k === a.wish.k)) a.wish = null; });
    if (A.filter(a => a.wish).length < 2) for (const a of shuf(A.filter(a => !a.wish && !a.stat))) { a.wish = wishOf(a, r); if (a.wish) break; }
    if (!A.some(a => a.pack) && A.length > 3) { const L = A.filter(a => hOf(a) >= 3 && !a.stat && !a.wish && !a.gift && d - (a.tripD || 0) > 3); if (L.length && rnd(2)) pick1(L).pack = 1; }
    if (!r.gate && r.A.length < ROSTER && d >= r.nextNew) { r.gate = newFriend(); r.nextNew = d + 2 + rnd(2); }
    r.tip = 0;
  }
  function init() {
    const r = T.ranch = Object.assign({ v: 1, A: null, F: [], box: [], fr: {}, seen: {}, hair: null, songs: [], gate: null, nextNew: 2, arts: [], photos: [], tip: 0, walkHome: false }, T.ranch || {});
    if (!r.A) {      // 一開始 3 隻:綿羊身上卡了葉子,第一天就有事做
      const P = shuf(PERS), s = mk('sheep', { per: P[0], skin: 0, m: 0 }), k = mk('duck', { per: P[1], baby: 1 }), g = mk('goat', { per: P[2] }); r.A = [s, k, g]; s.stat = mkStat(s, 'leaf'); g.wish = { k: 'climb', x: 200, y: 470 };
    }
    r.A.concat(r.gate || []).forEach(a => { const n = mk(a.sp); for (const k in n) if (a[k] === undefined) a[k] = n[k]; if (a.sp === 'sheep' && a.wl.length !== RA.WP.length) { a.wl = n.wl; a.wc = n.wc; } });
  }

  /* ==================== 二、共用小工具 ==================== */
  const V = {}, HM = {};      // HM:每隻動物在草地上的位置,換畫面回來還在原地
  let last = null, lastZy = false, cam = 0, view = null;
  const to = (v, o = {}) => go('ranch', { v, ...o }), SPD = () => KIT.fast > 1 ? 7 : 1;      // 測試時自己的動畫也加快
  const nap = (sc, ms) => new Promise(r => wait(ms).then(() => { if (sc.isConnected) r(); }));      // 換頁以後就停在這裡,不會再動到舊畫面
  const S = (x, y, w, h, html, cls = '', z = '') => `<div class="ps ${cls}" style="left:${x}px;top:${y}px;width:${w}px;${h ? `height:${h}px;` : ''}${z !== '' ? `z-index:${z}` : ''}">${html}</div>`;
  const anim = (e, K, ms, o = {}) => e.animate(K, { duration: ms / KIT.fast, easing: 'ease-in-out', ...o }), done = a => new Promise(r => { a.onfinish = r; a.oncancel = r; });
  const cry = (a, at = 0) => CRY[a.sp]((a.pit || 1) * (a.baby ? 1.35 : 1), at);
  const HEART = decoPic('heart', '#f28a94', 0, 0, 1), sm = s => svg(24, 24, `<g transform="translate(12 12) scale(1.3)">${s}</g>`), HRT = sm(HEART), STAR = sm(decoPic('star', '#ffe25a')), FLW = sm(decoPic('flower', '#ff9db8')), DUST = svg(24, 24, '<circle cx="12" cy="12" r="9" fill="#ecdcb0" stroke="none"/>'), DROP = svg(24, 24, '<path d="M12 3 Q20 13 19 17 Q17 22 12 22 Q7 22 5 17 Q4 13 12 3Z" fill="#9fdcf4" stroke-width="2"/>'), MUDB = svg(24, 24, '<circle cx="12" cy="12" r="8" fill="#a97c56" stroke="#7d5538" stroke-width="2"/>'), NOTE = svg(24, 24, '<path d="M9 18 V5 L19 3 V15" stroke-width="3"/><ellipse cx="6.500" cy="18" rx="4" ry="3" fill="#8fc6e8"/><ellipse cx="16.500" cy="15.500" rx="4" ry="3" fill="#f28a94"/>'), BUBL = svg(24, 24, '<circle cx="12" cy="12" r="9" fill="#fff" stroke="#a9cfe0" stroke-width="2"/><path d="M8 10 q1 -3 4 -3" stroke="#a9def3"/>');
  // 一隻動物的圖:花色、飾品、羊毛造型、刷蓬的毛、身上的狀況都會畫出來
  function AN(a, o = {}) {
    let ov = ''; const s = o.nostat ? null : a.stat; if (a.sp === 'sheep' && !o.bare) ov += RA.wool(a.wl, a.wc, a.wd); else if (a.fl && !o.nofl) ov += RA.fluffs(a, a.fl);
    if (s && s.k === 'mud') ov += RA.mud(a, s.M); if (s && s.k === 'leaf') ov += RA.stuck(s.L); if (s && s.k === 'hat') ov += RA.hatOn(a, s.hat, -14); if (o.muddy) ov += RA.mud(a, RA.MUDP(a).map((_, i) => i % 4 ? 1 : 0));
    const w = o.wear || T.wear[a.id] || {}; return animal(a, { shorn: a.sp === 'sheep', wear: s && s.k === 'hat' ? { neck: w.neck } : w, ov: ov + (o.ov || '') });
  }
  const face = (a, w = 150) => `<div style="width:${w}px;margin-top:auto">${AN(a, { nostat: 1 })}</div>`, whoA = a => ({ n: nm(a), pic: face(a) });
  const eel = (o = {}) => eelPic(T.eel, { ...o, hair: R().hair ? RA.hair(R().hair) : '' }), eelWho = m => ({ n: EEL_N[T.eel], pic: `<div style="height:190px;width:106px">${eel({ mood: m })}</div>` });
  const back = (sc, v = 'main', o = {}) => tap(el(`<button class="rbk" aria-label="回去">${ICN.back}</button>`, sc), () => { SND.pop(); to(v, o); });
  const hint = (sc, t) => { let e = $('.rhint', sc); if (!t) { e && e.remove(); return; } if (!e) e = el('<div class="rhint panel"></div>', sc); e.innerHTML = zh(t); return e; };
  const plate = a => `<div class="npl"><b>${zh(nm(a))}</b>${RA.hearts(hOf(a))}</div>`;
  function gain(sc, a, k, sub, x = 512, y = 360) {      // 加心:愛心從那個地方飛到名牌上
    if (!love(a, k, sub)) return false; SND.heart(); const p = $('.npl', sc); if (p) fly(HRT, x, y, p, 800, 44).then(() => { const q = $('.npl', sc); if (q) { q.innerHTML = $('.npl', el(`<div>${plate(a)}</div>`)).innerHTML; anim(q, [{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], 300); } }); return true;
  }
  const tool = (k, t, ic, ex = '') => `<button class="rt ${ex}" data-k="${k}"><span class="rti">${ic}</span><span class="rtt">${zh(t)}</span></button>`;
  async function naming(a, t = '幫牠取一個名字吧！') { a.n = await askName(t, pick1(NAMES.filter(n => !R().A.some(b => b.n === n))) || '毛毛', NAMES); save(); return a.n; }
  async function rename(a) {
    if (!a.n) await naming(a);
    else {
      a.n = await askName('幫牠換個名字吧！', a.n, NAMES);
      save();
    }
  }
  function getItem(sc, id, x, y, n = 1) { give(id, n); SND.ok(); const b = $('.tb .bag', sc); return fly(ITEM[id].ic, x, y, b || [900, 32], 900, 78); }
  // 手指跟著的小圖(梳子、手、剪刀…)
  function cursor(sc, svgStr, w = 74) { const e = el(`<div class="rcur" style="width:${w}px;height:${w}px;opacity:0">${svgStr}</div>`, sc); return { at(x, y, r = 0) { e.style.opacity = 1; e.style.transform = `translate(${x - w * .35}px,${y - w * .3}px) rotate(${r}deg)`; }, off() { e.style.opacity = 0; }, set(s) { e.innerHTML = s; }, e }; }
  const ghost = (sc, pts, ic = RA.TL.hand, ms = 1800) => { const e = el(`<div class="rghost">${ic}</div>`, sc); anim(e, pts.map(p => ({ transform: `translate(${p[0]}px,${p[1]}px)` })), ms * KIT.fast, { iterations: Infinity }); return e; };      // 示範的手

  /* ==================== 三、草地 ==================== */
  const depth = y => .86 + (y - 420) / 320 * .28, RB = [70, W - 70, 440, 725], EEL = [640, 486], ROOF = { x: 195, h: 168 };
  const slot = a => HM[a.id] = HM[a.id] || { x: clamp(cam + 120 + Math.random() * 780, RB[0], RB[1]), y: 470 + Math.random() * 220, left: rnd(2) };
  const spawn = a => { const s = slot(a), g = GAIT[a.sp]; return { a, id: a.id, x: s.x, y: s.y, h: 0, r: 0, left: s.left, rad: g.r * (a.baby ? .7 : 1), v: g.v, w: AN_W[a.sp] * 1.08 * (a.baby ? .8 : 1), wait: Math.random() * 2, pose: '', mv: 0, st: 0, use: 4 + Math.random() * 8 }; };
  const bubKind = a => a.gift ? ICN.gift : a.photo ? ITEM.photo.ic : a.stat ? (a.stat.k === 'vet' ? svg(40, 40, '<path d="M15 4 H25 V15 H36 V25 H25 V36 H15 V25 H4 V15 H15Z" fill="#f28a94"/>', 3) : ICN.help) : a.pack ? RA.TL.bagc : a.up.length ? RA.heart(1) : a.wish ? svg(60, 60, [16, 30, 44].map(x => `<circle cx="${x}" cy="32" r="4.500" fill="${INK}" stroke="none"/>`).join('')) : '';

  V.main = (sc, arg) => {
    const r = R(), L = r.A.filter(here).sort((a, b) => (b.gift || b.stat || b.wish || b.pack || b.photo || b.up.length ? 1 : 0) - (a.gift || a.stat || a.wish || a.pack || a.photo || a.up.length ? 1 : 0)).slice(0, MAX), rain = L.some(a => a.stat && a.stat.k === 'thunder');
    const B = (id, x, y, w, h, base, art, t) => S(x, y, w, h, art + (t ? `<div class="sgn">${zh(t)}</div>` : ''), 'bld', base).replace('<div', `<div data-tap="${id}"`);
    sc.innerHTML = `<div class="rfar">${RA.far()}</div><div class="rw">${RA.field()}${B('barn', 60, 146, 270, 230, 374, RA.barn(), '動物的家')}${B('salon', 420, 188, 210, 190, 376, RA.salon(), '造型屋')}${B('stage', 830, 190, 270, 190, 378, RA.stage0(), '表演舞台')}${B('gate', 1350, 206, 200, 170, 372, RA.gate(), r.gate ? '有新朋友！' : '')}
      ${S(EEL[0] - 84, EEL[1] - 26, 168, 62, RA.hole(), '', EEL[1] - 2)}${B('eel', EEL[0] - 44, EEL[1] - 140, 88, 158, EEL[1] - 1, `<div class="eelp">${eel()}${Estate.uniform('ranch')}</div>`, '')}${S(EEL[0] - 84, EEL[1] - 20, 168, 62, RA.sand(), '', EEL[1])}</div>${rain ? `<div class="rrain">${Array.from({ length: 14 }, (_, i) => `<i style="left:${i * 7.3 + 2}%;animation-delay:${-i * .137 % 1}s"></i>`).join('')}</div>` : ''}
      <button class="rarr l" aria-label="往左看">${ICN.back}</button><button class="rarr r" aria-label="往右看">${ICN.next}</button><button class="bt g rbuild"><span class="bi">${RA.TL.build}</span><span>${zh('蓋東西')}</span></button>`;
    const w = $('.rw', sc), far = $('.rfar', sc); view = { sc, w, H: [], F: [], act: [], t: 0, cine: 0, pan: null, place: null, near: 6 }; const v = view;
    if (r.gate) el(S(1392, 268, AN_W[r.gate.sp] * 1.1, 0, AN(r.gate), 'gw', 371), w);
    r.F.forEach(f => addFac(v, f)); L.forEach(a => addAn(v, a)); v.H.filter(o => o.a.wish).forEach(o => addWish(v, o));
    const setCam = x => { cam = clamp(x, 0, W - 1024); w.style.transform = `translate3d(${-cam}px,0,0)`; far.style.transform = `translate3d(${-cam * .5}px,0,0)`; $('.rarr.l', sc).style.visibility = cam > 5 ? 'visible' : 'hidden'; $('.rarr.r', sc).style.visibility = cam < W - 1029 ? 'visible' : 'hidden'; }; v.setCam = setCam; setCam(cam);
    v.panTo = x => { v.pan = clamp(x, 0, W - 1024); };
    tap($('.rarr.l', sc), () => v.panTo(cam - 560)); tap($('.rarr.r', sc), () => v.panTo(cam + 560)); tap($('.rbuild', sc), () => { SND.pop(); to('build'); });
    drag(sc, { down(x, y, ev) { if (y < 64 || ev.target.closest('button,.mask,.fmenu')) return false; const m = $('.fmenu', sc); if (m) m.remove(); v.pan = null; if (v.place) movePlace(v, x, y); }, move(x, y, dx) { if (v.place) return movePlace(v, x, y); if (!v.cine) setCam(cam - dx); }, up(x, y, mv, ev) { if (!v.place && !v.cine && mv < 16) tapAt(v, x, y, ev); } });
    loop(dt => step(v, dt * SPD()), sc);
    if (arg && arg.place) startPlace(v, r.F.find(f => f.id === arg.place), arg.isNew); else if (!r.seen.hi) { r.seen.hi = 1; save(); hello(); }
    if (arg && arg.go) v.panTo(HM[arg.go] ? HM[arg.go].x - 512 : cam);
    v.H.forEach(o => { if (o.a.grew) { o.a.grew = 0; save(); toast(`${nm(o.a)}長[zhǎng]大了！`); } });
  };
  async function hello() { await talk(eelWho('happy'), ['歡迎來到牧場！這裡的每一隻動物，個性都不一樣。', '點一下動物，就能靠近看牠。那隻綿羊身上好像卡了東西，先去看看牠吧！']); }
  const addAn = (v, a) => { const o = spawn(a), ic = bubKind(a); o.el = el(`<div class="ran" data-tap="an:${a.id}" style="width:${o.w}px"><div class="rin">${AN(a)}</div><div class="rwv"></div>${ic && !(v.cine) ? `<div class="rbb">${RA.bub(ic, 62)}</div>` : ''}</div>`, v.w); o.in = $('.rin', o.el); o.wv = $('.rwv', o.el); v.H.push(o); place(o, 0); return o; };
  const addFac = (v, f) => { const k = depth(f.y), e = el(`<div class="rfc" data-tap="fac:${f.id}" style="left:${f.x - 100 * k}px;top:${f.y - 156 * k}px;width:${200 * k}px;z-index:${Math.round(f.y - 3)}">${RA.fac(f)}</div>`, v.w), o = { f, el: e, K: k, busy: 0 }; v.F.push(o); return o; };
  const redraw = o => { o.in.innerHTML = AN(o.a, { muddy: o.muddy > 0 }); };
  function place(o, dt) {
    const s = depth(o.y), k = `translate3d(${(o.x - o.w / 2).toFixed(1)}px,${(o.y - o.w * .775 - o.h).toFixed(1)}px,0) scale(${s.toFixed(3)})`; if (k !== o.k0) { o.el.style.transform = k; o.k0 = k; }
    const z = o.z || Math.round(o.y); if (z !== o.z0) { o.el.style.zIndex = z; o.z0 = z; }
    let hop = 0; if (o.mv) { o.st += dt * o.v / 26; hop = Math.abs(Math.sin(o.st * 1.57)) * 3; } const q = `translateY(${-hop.toFixed(1)}px) rotate(${(o.r * (o.left ? -1 : 1)).toFixed(1)}deg)`; if (q !== o.q0) { o.in.style.transform = q; o.q0 = q; }
    const c = 'rin' + (o.left ? ' pa-l' : '') + (o.mv ? ` pa-s${1 + (o.st | 0) % 2}` : o.pose ? ' pa-' + o.pose : ''); if (c !== o.c0) { o.in.className = c; o.c0 = c; } if (o.sh !== o.sh0) { o.wv.className = 'rwv ' + (o.sh || ''); o.sh0 = o.sh; }
  }
  const fx = (v, x, y, s, n = 5, r = 46) => { if ($$('.rfx', v.w).length > 26) return; for (let i = 0; i < n; i++) { const e = el(`<div class="rfx" style="left:${x - 11}px;top:${y - 11}px">${s}</div>`, v.w), t = i / n * 6.28 + Math.random(); anim(e, [{ transform: 'scale(.5)', opacity: 1 }, { transform: `translate(${Math.cos(t) * r}px,${Math.sin(t) * r * .7 - 34}px)`, opacity: 0 }], 850 * KIT.fast ** .5, { easing: 'ease-out' }).onfinish = () => e.remove(); } };
  const emo = (v, o, s) => fx(v, o.x + (o.left ? -30 : 30), o.y - o.w * .7 - o.h, s, 1, 6);

  /* ---- 每一格:走路、互相靠近、玩設施 ---- */
  const walk = (o, x, y, v, dt, gap = 8) => { const dx = x - o.x, dy = y - o.y, d = Math.hypot(dx, dy); if (d <= gap) { o.mv = 0; return true; } const s = Math.min(d, v * dt); o.x += dx / d * s; o.y += dy / d * s; o.mv = 1; o.pose = ''; if (Math.abs(dx) > 6) o.left = dx < 0; return false; };
  function step(v, dt) {
    v.t += dt; if (v.pan != null) { const d = v.pan - cam; if (Math.abs(d) < 3) { v.setCam(v.pan); v.pan = null; } else v.setCam(cam + d * Math.min(1, dt * 5)); }
    if ($('.mask', stage) && !v.cine) return;
    v.H.forEach(o => { think(v, o, dt); if (o.muddy > 0 && (o.muddy -= dt) <= 0) { redraw(o); fx(v, o.x, o.y - 40, MUDB, 6); } }); v.act = v.act.filter(o => { if (o.act) runAct(o, dt); showAct(o); return !!o.act; });
    apart(v); v.H.forEach(o => { place(o, dt); const s = HM[o.id]; if (!o.act && !o.wp) { s.x = o.x; s.y = o.y; s.left = o.left; } });
    if (!v.cine && !v.place && (v.near -= dt) < 0) { v.near = 5; social(v); newCombo(v); }
  }
  function apart(v) {      // 從 pasture.js 的 paApart 改的:好朋友可以靠得很近;正在玩的不推
    const H = v.H.filter(o => !o.act && !o.wp); for (let i = 0; i < H.length; i++) { for (let j = i + 1; j < H.length; j++) { const a = H[i], b = H[j], f = a.cud === b.id || b.cud === a.id ? .62 : 1, dx = b.x - a.x || .1, dy = (b.y - a.y) * 1.7, d = Math.hypot(dx, dy) || .1, k = ((a.rad + b.rad) * f - d) / 2; if (k > 0) { a.x -= dx / d * k * .5; b.x += dx / d * k * .5; a.y -= dy / d * k / 3.4; b.y += dy / d * k / 3.4; } } const o = H[i], ex = o.x - EEL[0], ey = (o.y - EEL[1]) * 2, e = Math.hypot(ex, ey); if (e < 110) { o.x += ex / e * 3; o.y += (ey < 0 && EEL[1] < 470 ? -1 : 1) * 1.500; } o.x = clamp(o.x, RB[0], RB[1]); o.y = clamp(o.y, RB[2], RB[3]); }
  }
  function think(v, o, dt) {
    if (o.act) return runAct(o, dt); if (o.hold) { o.mv = 0; return; }
    if (o.to) { if (walk(o, o.to.x, o.to.y, o.v * (o.to.run || .8), dt)) { const f = o.to.then; o.to = null; f && f(); } return; }
    if (o.wp) { if ((o.wait -= dt) < 0) { o.wait = 2.5; startAct(o, wishKeys(v, o), () => { }); } return; }
    if (o.wait > 0) { o.wait -= dt; o.mv = 0; return; }
    if (o.tx == null) {
      const p = o.a.per; if (!v.cine && !v.place && (o.use -= 1) < 0 && Math.random() < (p === 'play' ? .8 : .5)) { o.use = 2 + Math.random() * 4; if (tryUse(v, o)) return; }
      const f = v.H.find(b => b !== o && isFr(o.a, b.a)); o.cud = null;
      if (f && Math.random() < .6) { o.tx = f.x + (f.x > o.x ? -1 : 1) * (o.rad + f.rad) * .7; o.ty = f.y + 6; o.cud = f.id; } else if (p === 'clingy' && Math.random() < .4) { o.tx = EEL[0] + (rnd(2) ? 110 : -110); o.ty = EEL[1] + 40; } else { o.tx = Math.random() < .75 ? cam + 60 + Math.random() * 900 : RB[0] + Math.random() * (RB[1] - RB[0]); o.ty = RB[2] + Math.random() * (RB[3] - RB[2]); }
      o.tx = clamp(o.tx, RB[0], RB[1]); o.ty = clamp(o.ty, RB[2], RB[3]); o.lim = 9;
    }
    if (walk(o, o.tx, o.ty, o.v * .42, dt) || (o.lim -= dt) < 0) {
      o.mv = 0; o.tx = null; o.wait = 2 + Math.random() * 5; const p = o.a.per, z = Math.random(), sl = p === 'sleepy' ? .45 : .14, f = o.cud && v.H.find(b => b.id === o.cud); if (f && f.pose === 'sleep') { o.pose = 'sleep'; o.wait = 8; o.left = !f.left; }
      else o.pose = z < sl ? 'sleep' : z < (p === 'greedy' ? .95 : .7) && !(o.a.stat && o.a.stat.k === 'hat') ? 'eat' : ''; if (o.pose === 'sleep') { o.wait += 4; if (f && f.pose !== 'sleep' && !f.act && !f.to && !f.wp) { f.pose = 'sleep'; f.wait = 7; f.mv = 0; } }
      if (!o.pose && p === 'play') startAct(o, [{ h: 0, arc: 26, d: .4 }, { h: 0, arc: 26, d: .4 }]); if (o.a.stat && o.a.stat.k === 'thunder') { o.pose = 'shutted'; startAct(o, [{ d: 1.6, shake: 3 }]); } if (o.a.stat && o.a.stat.k === 'lost') { cry(o.a); o.left = !o.left; }
    }
  }
  function social(v) {      // 靠近的兩隻會打招呼,友情一點一點增加
    const H = v.H.filter(o => !o.act && !o.wp && !o.to && o.pose !== 'sleep'); for (const a of shuf(H)) { const b = H.find(b => b !== a && Math.hypot(a.x - b.x, (a.y - b.y) * 1.5) < 190); if (b) { greet(v, a, b); return; } }
  }
  function greet(v, a, b) {
    a.left = b.x < a.x; b.left = a.x < b.x; a.tx = b.tx = null; a.wait = b.wait = 2.5; a.pose = b.pose = ''; startAct(a, [{ h: 0, arc: 22, d: .35, fx: () => emo(v, a, HRT) }, { d: .5 }]); startAct(b, [{ d: .4 }, { h: 0, arc: 22, d: .35, fx: () => emo(v, b, HRT) }]);
    if (meet(a.a, b.a) === 2) { SND.heart(); fx(v, (a.x + b.x) / 2, a.y - 80, HRT, 8, 70); toast(`${nm(a.a)}和${nm(b.a)}變成好朋友了！`, 3200, HRT); }
  }

  /* ---- 點了哪裡 ---- */
  function tapAt(v, x, y, ev) {
    const E = document.elementsFromPoint(ev.clientX, ev.clientY).map(e => e.closest && e.closest('[data-tap],.rbb')).filter(Boolean), id = E.map(e => e.classList.contains('rbb') ? e.parentElement.dataset.tap : e.dataset.tap);
    const an = [...new Set(id.filter(i => i.startsWith('an:')))].map(i => v.H.find(o => o.id === i.slice(3))).filter(Boolean).sort((a, b) => Math.hypot(a.x - cam - x, a.y - a.h - a.w * .35 - y) - Math.hypot(b.x - cam - x, b.y - b.h - b.w * .35 - y))[0];
    const wb = id.find(i => i.startsWith('wish:')); if (wb) { SND.pop(); return to('build', { k: wb.slice(5) }); }
    if (an) return tapAn(v, an); const t = id[0]; if (!t) { SND.pop(); return tapGrass(v, x + cam, y); }
    SND.pop(); if (t.startsWith('fac:')) return facMenu(v, v.F.find(o => o.f.id === t.slice(4)), x, y);
    ({ barn: () => to('barn'), salon: () => to('salon'), stage: () => to('stage'), gate: () => R().gate ? to('gate') : toast('門口現在沒有人。過一兩天，會有新朋友來。'), eel: () => eelTalk() })[t]();
  }
  async function tapAn(v, o) {
    const a = o.a; cry(a); if (o.act && !o.wp && !a.gift && !a.stat) { fx(v, o.x, o.y - 60 - o.h, HRT, 4); return to('near', { id: a.id }); }
    if (a.wish && !a.gift && !a.stat && !a.up.length) { $$('.rwb', v.w).forEach(e => e.remove()); el(`<div class="rwb" data-tap="wish:${a.wish.k}" style="left:${clamp(o.x + (o.left ? -150 : 20), cam + 10, cam + 860)}px;top:${Math.max(80, o.y - o.h - o.w * .75 - 130)}px">${RA.bub(RA.fac({ k: a.wish.k, c: 3 }), 150)}</div>`, v.w); hint(v.sc, `${nm(a)}在想這個！點一下泡泡，蓋一個給牠。`); setTimeout(() => hint(v.sc), 5200); return; }
    to('near', { id: a.id });
  }
  function tapGrass(v, x, y) {      // 點草地:動物會好奇跑過來看;偶爾跑出小東西
    if (y < 420) return; const L = v.H.filter(o => !o.act && !o.wp && !o.to && !o.hold).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)); fx(v, x, y, FLW, 4, 34);
    L.slice(0, 1 + rnd(2)).filter(o => o.a.per !== 'shy' || rnd(2)).forEach((o, i) => { o.tx = null; o.wait = 0; o.to = { x: clamp(x + (i ? 70 : -60), RB[0], RB[1]), y: clamp(y + 8, RB[2], RB[3]), run: 1.3, then() { o.left = o.x > x; o.wait = 2; o.pose = 'eat'; } }; });
    if (rnd(4) === 0) { const e = el(`<div class="rcrit" style="left:${x - 26}px;top:${y - 40}px;z-index:${Math.round(y)}">${RA.crit(pick1(['snail', 'frog', 'fly', 'bug', 'worm']))}</div>`, v.w), d = rnd(2) ? 1 : -1; anim(e, [{ transform: 'scale(0)' }, { transform: `scale(${-d},1)`, offset: .15 }, { transform: `translate(${d * 60}px,-30px) scale(${-d},1)`, offset: .5 }, { transform: `translate(${d * 180}px,10px) scale(${-d},1)`, opacity: 0 }], 4200).onfinish = () => e.remove(); }
  }
  const FACT = { dairy: '牛會互相舔毛，科學家從中看出牠們的朋友圈。', beef: '牛喜歡用刷毛柱磨癢，能刷到自己不容易碰到的地方。', chicken: '雞晚上喜歡站在高高的棲木上睡，這樣比較安全。', duck: '鴨子要有水才能把頭、眼睛和羽毛洗乾淨。', goat: '山羊喜歡爬到高的地方活動和休息。', sheep: '大多數綿羊的毛會一直長，每年至少要剪一次毛。', pig: '豬泡泥巴可以降溫，厚厚的泥巴還能幫忙防曬。', turkey: '野生火雞白天到處活動，晚上會到樹上睡覺。' };
  const KNOW = { ...FACT, dust: '雞會用沙土洗澡，可能有助於清潔羽毛、趕走小蟲。', friend: '牛和山羊都會有比較要好的同伴。' };
  function tips() {      // 花園鰻會講:今天有什麼事 → 知識
    const r = R(), A = r.A.filter(here), L = [], f = (c, t) => { const a = A.find(c); if (a) L.push(t(a)); }; if (r.gate) L.push('門口來了一位新朋友，往右邊走去看看吧！');
    f(a => a.stat, a => ({ leaf: `${nm(a)}的毛裡面卡了好多東西，去幫幫牠吧！`, mud: `${nm(a)}滿身都是泥巴，要不要幫牠沖一沖？`, lost: `${nm(a)}找不到同伴，一直在叫。`, thunder: `下雨打雷了，${nm(a)}有一點怕。`, hat: `${nm(a)}的頭上卡了一個東西！`, vet: `${nm(a)}看起來不太舒服，點牠看看。` })[a.stat.k]);
    f(a => a.gift, a => `${nm(a)}有東西想送你！`); f(a => a.photo, a => `${nm(a)}旅行回來了，快去聽牠說！`); f(a => a.pack, a => `${nm(a)}想出去走走，去幫牠收行李吧！`); f(a => a.wish, a => `${nm(a)}一直做同一個動作，是不是想要什麼？點牠看看。`); f(a => a.up.length, a => `${nm(a)}好像更喜歡你了，去看看牠！`);
    const c = combos(r.F).length; if (r.F.length > 1 && !c) L.push('把兩個東西擺近一點，說不定會有新玩法。像斜坡和水池。'); if (!L.length) L.push('試試看把動物排成一首歌，或是上台表演！'); const S0 = [...new Set(A.map(a => a.sp))].map(s => FACT[s]).concat(A.some(a => a.sp === 'chicken') ? KNOW.dust : [], KNOW.friend); return [L, S0];
  }
  async function eelTalk() { SND.eel(); const r = R(), [L, K] = tips(), i = r.tip++, t = i % 3 === 2 ? pick1(K) : L[(i - (i / 3 | 0)) % L.length]; await talk(eelWho(i % 3 === 2 ? '' : 'happy'), t); }

  /* ==================== 四、設施:怎麼玩、擺在一起、組裝、擺放 ====================
     動作 = 一串關鍵格 { x, y, h 離地多高, r 轉幾度, arc 跳多高, d 幾秒, cls 姿勢, sh 腳邊的水或泥, shake, fx 開始時做的事, fn 自己算位置, left 面向, hide } */
  const startAct = (o, K, end) => { o.act = { K, i: -1, t: 0, end }; o.mv = 0; o.pose = ''; nextKey(o); };
  function nextKey(o) {
    const A = o.act; if (!A) return; const k = A.K[++A.i]; if (!k) { o.act = null; o.r = 0; o.h = 0; o.sh = ''; o.z = 0; o.pose = ''; if (o.in && o.hid) { o.in.style.opacity = 1; o.hid = 0; } A.end && A.end(); return; }
    A.t = 0; A.s = { x: o.x, y: o.y, h: o.h, r: o.r }; if (k.left != null) o.left = k.left; else if (k.x != null && Math.abs(k.x - o.x) > 8 && !k.keep) o.left = k.x < o.x; o.pose = k.cls || ''; o.sh = k.sh || ''; if (k.z != null) o.z = k.z; if (!!k.hide !== !!o.hid && o.in) { o.hid = k.hide ? 1 : 0; o.in.style.opacity = k.hide ? 0 : 1; } k.fx && k.fx();
  }
  function runAct(o, dt) {
    const A = o.act, k = A.K[A.i], s = A.s; A.t += dt; const u = Math.min(1, A.t / (k.d || .01)), e = k.lin ? u : u * u * (3 - 2 * u);
    if (k.fn) k.fn(A.t, u, o); else { if (k.x != null) o.x = s.x + (k.x - s.x) * e; if (k.y != null) o.y = s.y + (k.y - s.y) * e; o.h = s.h + ((k.h != null ? k.h : s.h) - s.h) * e + (k.arc ? 4 * k.arc * u * (1 - u) : 0); o.r = s.r + ((k.r != null ? k.r : s.r) - s.r) * e; if (k.shake) { o.r = Math.sin(A.t * 26) * k.shake; } }
    o.mv = k.walk ? 1 : 0; if (o.mv) o.st += dt * 4; if (u >= 1 && o.act === A) nextKey(o);
  }
  const showAct = o => { o.el.style.transform = `translate3d(${o.x - o.w / 2}px,${o.y - o.h - o.w / 2}px,0) rotate(${o.r}deg)`; if (o.z) o.el.style.zIndex = o.z; };      // 不是動物、但會動的東西(滾動的輪胎)
  const P = (F, x, y) => ({ x: F.f.x + (x - 100) * F.K, y: F.f.y + 1, h: Math.max(0, (156 - y) * F.K) });      // 設施圖上的點 → 草地上的位置
  const PC = F => ({ x: F.f.x, y: F.f.y - 22 * F.K, h: 0, z: Math.round(F.f.y) + 2 });      // 水池、泥巴、沙子的中間
  const splash = (v, F, s = DROP) => { SND.water(); fx(v, F.f.x, F.f.y - 40 * F.K, s, 9, 80); };
  const boom = (v, F) => { tone(150, .25, 'sine', 0, .3, 70); noise(.08, 0, .1, 400); fx(v, F.f.x, F.f.y - 90 * F.K, NOTE, 3, 60); anim($('svg', F.el), [{ transform: 'scale(1)' }, { transform: 'scale(1.06,.9)' }, { transform: 'scale(1)' }], 260); };
  const TOPS = { perch: [[100, 58], [102, 78], [120, 78]], climb: [[[43, 112], [101, 72], [158, 104]], [[36, 122], [104, 56], [150, 90]], [[28, 128], [100, 50], [150, 50]]], drum: [92, 66, 96], ramp: [[104, 76], [118, 76], [128, 82]] };
  const swingFn = (F, amp, cb) => (t, u, o) => { const w = 2.7, env = Math.min(1, t / 2) * amp, a = Math.sin(t * w) * env, L = 94 * F.K, g = F.sw || (F.sw = $('.sw', F.el)); g.style.transform = `rotate(${a}rad)`; o.x = F.f.x - Math.sin(a) * L; o.h = (156 - 20) * F.K - Math.cos(a) * L; o.r = (o.left ? -1 : 1) * a * 57.3; const n = Math.floor(t * w / Math.PI - .5); if (n !== o.swn) { o.swn = n; tone(n % 2 ? 420 : 520, .15, 'sine', 0, .05); cb && cb(n, env, a); } if (u >= 1) g.style.transform = ''; };
  const exitTo = (F, o) => ({ x: clamp(F.f.x + (rnd(2) ? 1 : -1) * 130 * F.K, RB[0], RB[1]), y: clamp(F.f.y + 14, RB[2], RB[3]), h: 0, r: 0, arc: 30, d: .6, z: 0 });
  const roll3 = (v, F, bit, sh) => [{ sh, r: 12, d: .5 }, { sh, r: 360, h: 10, d: 1.1, fx: () => fx(v, F.f.x, F.f.y - 40, bit, 7, 70) }, { sh, r: 340, d: .4 }, { sh, r: 0, h: 10, d: 1.1, fx: () => fx(v, F.f.x, F.f.y - 40, bit, 7, 70) }];
  // 一個設施怎麼玩。開頭先走到旁邊(goFirst)
  function useKeys(v, o, F) {
    const a = o.a, s = F.f.s || 0, end = exitTo(F, o), z = Math.round(F.f.y) + 2, like = () => emo(v, o, HRT);
    return ({
      mud: () => [{ ...PC(F), arc: 40, d: .6 }, { sh: 'mud', d: .3, fx: () => { SND.dig(); fx(v, F.f.x, F.f.y - 30, MUDB, 6); } }, ...roll3(v, F, MUDB, 'mud'), { sh: 'mud', cls: 'shutted', d: 1.6, fx: like }, { ...end, fx: () => { o.muddy = 7; redraw(o); } }],
      sand: () => [{ ...PC(F), arc: 40, d: .6 }, ...[0, 1, 2].flatMap(() => [{ sh: 'sand', shake: 14, d: .8, fx: () => { SND.rub(); fx(v, F.f.x, F.f.y - 40, DUST, 8, 80); } }, { sh: 'sand', r: 0, d: .5 }]), { sh: 'sand', cls: 'sleep', d: 2, fx: like }, { ...end, fx: () => fx(v, o.x, o.y - 40, DUST, 8, 60) }],
      pool: () => [{ ...PC(F), arc: 60, d: .7 }, { sh: 'wet', d: .2, fx: () => splash(v, F) }, ...[1, -1, 1, 0].map(k => ({ x: F.f.x + k * 44 * F.K, y: F.f.y - (22 + (k ? 8 : 0)) * F.K, h: 0, sh: 'wet', r: k * 6, d: 1, fx: k > 0 ? () => { cry(a); splash(v, F); } : like })), end, { shake: 10, d: .7, fx: () => fx(v, o.x, o.y - 40, DROP, 8, 80) }],
      perch: () => { const t = TOPS.perch[s]; return [{ ...P(F, t[0] - 24, t[1]), z, arc: 60, d: .7 }, { d: .5 }, { ...P(F, t[0] + 20, t[1]), z, arc: 14, d: .4, fx: () => cry(a) }, { cls: 'sleep', d: 3.4, fx: like }, end]; },
      slide: () => { const y0 = s === 2 ? 34 : 54; return [{ ...P(F, 38, 150), z, d: .4 }, { ...P(F, 40, y0), z, d: 1, lin: 1, shake: 0 }, { d: .5, left: false, fx: () => cry(a) }, { ...P(F, 112, 104), z, r: 24, d: .5, lin: 1, fx: () => SND.water() }, { ...P(F, 186, 150), z, r: 10, d: .4, lin: 1 }, { x: clamp(F.f.x + 150 * F.K, RB[0], RB[1]), y: F.f.y + 8, h: 0, r: 0, arc: 26, d: .5, fx: () => fx(v, o.x, o.y - 30, DROP, 8) }, { h: 0, arc: 24, d: .4, fx: like }]; },
      brush: () => [{ ...P(F, s === 2 ? 100 : 66, 156), z, d: .4 }, ...[1, -1, 1, -1, 1, -1].map((k, i) => ({ x: F.f.x + ((s === 2 ? 0 : -34) + k * 14) * F.K, r: k * 4, cls: 'shutted', keep: 1, d: .5, fx: () => { SND.rub(); if (i % 2) fx(v, F.f.x, F.f.y - 70, DUST, 3); else like(); } })), end],
      climb: () => { const t = TOPS.climb[s]; return [...t.slice(0, 2).map(p => ({ ...P(F, ...p), z, arc: 44, d: .6, fx: () => SND.pop() })), { d: .3, fx: () => cry(a) }, { arc: 20, d: .4, fx: like }, { cls: a.per === 'sleepy' ? 'sleep' : '', d: 2.2 }, { ...P(F, ...t[2]), z, arc: 24, d: .5 }, end]; },
      tunnel: () => { const rev = rnd(4) === 0; return [{ ...P(F, 6, 156), z: Math.round(F.f.y) - 6, d: .4 }, { ...P(F, 60, 156), z: Math.round(F.f.y) - 6, d: .7 }, { ...P(F, rev ? 60 : 140, 156), hide: 1, z: Math.round(F.f.y) - 6, d: 1.2, fx: () => { SND.rub(); anim($('svg', F.el), [{ transform: 'rotate(0)' }, { transform: 'rotate(2deg)' }, { transform: 'rotate(-2deg)' }, { transform: 'rotate(0)' }], 500, { iterations: 2 }); } }, { ...P(F, rev ? -10 : 206, 156), z: Math.round(F.f.y) - 6, d: .8, fx: () => { cry(a); fx(v, F.f.x + (rev ? -80 : 80) * F.K, F.f.y - 40, DUST, 5); } }, { h: 0, r: 360, arc: 40, d: .6, fx: like }, { r: 360, d: .01 }]; },
      ramp: () => { const t = TOPS.ramp[s]; return [{ ...P(F, 8, 156), z, d: .4 }, { ...P(F, ...t), z, walk: 1, r: -10, d: .9, lin: 1 }, { r: 0, arc: 18, d: .4, fx: () => cry(a) }, { d: .6, fx: like }, { ...P(F, 192, 156), z, walk: 1, r: 14, d: .5, lin: 1, fx: () => tone(600, .4, 'sine', 0, .06, 250) }, { r: 0, h: 0, d: .3 }]; },
      drum: () => [{ ...P(F, 100, TOPS.drum[s]), z, arc: 60, d: .6 }, ...[.42, .42, .22, .22, .42, .6].map(d => ({ arc: 90 * d, d, fx: () => boom(v, F) })), { d: .5, fx: () => { boom(v, F); like(); } }, end],
      tire: () => { const tr = $('.roll', F.el); return tr ? [{ ...P(F, 14, 156), left: false, z, d: .4 }, ...[60, -10].map(k => ({ x: F.f.x + (k - 86) * F.K, keep: 1, walk: 1, d: 1.1, fx: () => { SND.rub(); anim(tr, [{ transform: k > 0 ? 'none' : 'translateX(50px) rotate(60deg)' }, { transform: k > 0 ? 'translateX(50px) rotate(60deg)' : 'none' }], 1100 / SPD() * KIT.fast, { fill: 'forwards' }); } })), { arc: 26, d: .4, fx: like }, end] : [[14, 156], [44, 112], [72, 156], [100, 98], [128, 156], [156, 112]].map(p => ({ ...P(F, ...p), z, arc: 30, d: .42, fx: () => SND.pop() })).concat({ d: .3, fx: like }, end); },
      swing: () => [{ ...P(F, 100, 114), z, left: false, arc: 40, d: .6 }, { fn: swingFn(F, .62), z, d: 6.4, fx: () => cry(a) }, { ...end, fx: like }]
    })[F.f.k]();
  }
  const birdOk = (a, k) => k !== 'perch' || BIRD[a.sp];
  function tryUse(v, o) {
    const L = v.F.filter(F => !F.busy && birdOk(o.a, F.f.k)); if (!L.length) return false; const like = L.filter(F => FAV[o.a.sp].includes(F.f.k)), F = like.length && Math.random() < .65 ? pick1(like) : pick1(L);
    const c = combos(v.F.map(x => x.f)).filter(c => (c.a === F.f || c.b === F.f) && R().seen[c.k]); if (c.length && Math.random() < .5) { const q = pick1(c), A = v.F.find(x => x.f === q.a), B = v.F.find(x => x.f === q.b); if (!A.busy && !B.busy) { doCombo(v, o, q.k, A, B); return true; } }
    useFac(v, o, F); return true;
  }
  function useFac(v, o, F, then) {
    F.busy = 1; o.tx = null; o.to = { x: clamp(F.f.x - 118 * F.K, RB[0], RB[1]), y: clamp(F.f.y + 6, RB[2], RB[3]), run: .9, then: () => startAct(o, useKeys(v, o, F), () => { F.busy = 0; love(o.a, 'play'); pals(v, o, F); then && then(); }) };
  }
  // 旁邊的動物看了也想玩;一起玩會變熟
  function pals(v, o, F) { const b = v.H.find(b => b !== o && !b.act && !b.to && !b.wp && !b.hold && Math.hypot(b.x - F.f.x, b.y - F.f.y) < 300 && b.a.per !== 'shy' && birdOk(b.a, F.f.k)); if (b && Math.random() < .5 && !v.cine) { meet(o.a, b.a); useFac(v, b, F); } }

  /* ---- 兩樣東西擺在一起 ---- */
  function comboKeys(v, o, k, A, B) {
    const a = o.a, dir = B.f.x >= A.f.x ? 1 : -1, z = Math.round(Math.max(A.f.y, B.f.y)) + 3, m = x => dir > 0 ? x : 200 - x, like = () => emo(v, o, HRT), out = exitTo(B, o), sA = A.f.s || 0, sB = B.f.s || 0, wet = [{ sh: 'wet', d: .3, fx: () => splash(v, B) }, { sh: 'wet', x: B.f.x + dir * 30, r: 8, d: .8, fx: () => cry(a) }, { sh: 'wet', x: B.f.x, r: -8, d: .8, fx: like }], dirty = { ...out, fx: () => { o.muddy = 12; redraw(o); } };
    return ({
      slip: () => [{ ...P(A, m(8), 156), z, d: .4 }, { ...P(A, ...TOPS.ramp[sA]), z, walk: 1, d: .9, lin: 1 }, { arc: 20, d: .5, left: dir < 0, fx: () => cry(a) }, { ...P(A, m(180), 140), z, r: 26 * dir * (dir < 0 ? -1 : 1), d: .5, lin: 1, fx: () => tone(300, .5, 'sine', 0, .1, 900) }, { ...PC(B), z, r: 0, arc: 90, d: .7 }, ...wet, out],
      dive: () => [...TOPS.climb[sA].slice(0, 2).map(p => ({ ...P(A, ...p), z, arc: 44, d: .6, fx: () => SND.pop() })), { d: .8, left: dir < 0, fx: () => cry(a) }, { arc: 14, d: .4 }, { ...PC(B), z, r: 720, arc: 130, d: 1.2, lin: 1, fx: () => tone(400, 1, 'sine', 0, .1, 1200) }, { r: 720, d: .01 }, ...wet.map((q, i) => ({ ...q, r: 720 + (q.r || 0) })), { ...out, r: 720 }],
      kick: () => [{ ...P(A, 100, 114), z, left: dir < 0, arc: 40, d: .6 }, { z, d: 7.4, fn: swingFn(A, .95, (n, e, an) => { if (e > .5 && (dir > 0) === (an < 0)) { boom(v, B); } }) }, { ...P(B, 100, TOPS.drum[sB]), z, arc: 120, d: .8, fx: () => cry(a) }, { arc: 40, d: .4, fx: () => boom(v, B) }, { arc: 20, d: .3, fx: () => { boom(v, B); like(); } }, { ...out, fx: () => boom(v, B) }],
      beat: () => { const t = TOPS.perch[sA]; return [{ ...P(A, ...t), z, arc: 60, d: .7 }, { d: .6, left: dir < 0, fx: () => cry(a) }, { ...P(B, 100, TOPS.drum[sB]), z, arc: 70, d: .7 }, ...[.36, .36, .2, .2, .36, .2, .2, .5].map((d, i) => ({ arc: 110 * d, r: i === 7 ? 360 : 0, d, fx: () => boom(v, B) })), { r: 360, d: .4, fx: () => { boom(v, B); like(); } }, { ...out, r: 360 }]; },
      mole: () => [{ ...P(A, m(6), 156), z: Math.round(A.f.y) - 6, d: .4 }, { ...P(A, m(60), 156), z: Math.round(A.f.y) - 6, d: .6 }, { ...P(A, m(140), 156), hide: 1, d: 1.1, fx: () => { SND.dig(); anim($('svg', A.el), [{ transform: 'rotate(0)' }, { transform: 'rotate(2deg)' }, { transform: 'rotate(-2deg)' }, { transform: 'rotate(0)' }], 400, { iterations: 3 }); } }, { ...PC(B), z, arc: 80, d: .7, fx: () => cry(a) }, { sh: 'mud', d: .3, fx: () => splash(v, B, MUDB) }, ...roll3(v, B, MUDB, 'mud'), { sh: 'mud', d: .8, fx: like }, dirty, { shake: 8, d: .6 }],
      glide: () => [{ ...P(A, 38, 150), z, d: .4 }, { ...P(A, 40, sA === 2 ? 34 : 54), z, d: .9, lin: 1 }, { d: .5, left: false, fx: () => cry(a) }, { ...P(A, 112, 104), z, r: 24, d: .4, lin: 1, fx: () => tone(300, .8, 'sine', 0, .1, 900) }, { ...P(A, 186, 150), z, r: 10, d: .3, lin: 1 }, { ...PC(B), z, r: 0, arc: 60, d: .7 }, { sh: 'mud', d: .3, fx: () => splash(v, B, MUDB) }, ...roll3(v, B, MUDB, 'mud').slice(1, 2), { sh: 'mud', r: 360, d: .7, fx: like }, { ...dirty, r: 360 }],
      roll: () => { const t = TOPS.ramp[sB], w = 84, T1 = tireAt(v, A, w, z), bx = B.f.x, up = P(B, ...t), d2 = B.f.x >= A.f.x ? 1 : -1, far = clamp(bx + d2 * 330, 60, W - 60), n = x => d2 > 0 ? x : 200 - x; const s0 = P(B, n(4), 156);
        startAct(T1, [{ x: s0.x, y: s0.y, h: 0, r: 200 * d2, d: 1.2, lin: 1 }, { ...up, r: 420 * d2, d: 1.6, lin: 1 }, { d: .7 }, { x: P(B, n(196), 156).x, h: 0, r: 760 * d2, d: .5, lin: 1, fx: () => tone(500, .6, 'triangle', 0, .1, 160) }, { x: far, r: 1500 * d2, h: 0, d: 1.3, arc: 26 }, { x: far - d2 * 30, r: 1380 * d2, d: .6 }, { d: 1.6 }], () => { T1.el.remove(); A.el.style.opacity = 1; });
        return [{ x: s0.x - d2 * 66, y: s0.y, walk: 1, z, left: d2 < 0, d: 1.2, lin: 1 }, { x: up.x - d2 * 60, h: up.h * .75, walk: 1, d: 1.6, lin: 1 }, { d: .7, h: up.h, x: up.x, fx: () => cry(a) }, { arc: 40, d: .6 }, { x: P(B, n(196), 156).x, h: 0, walk: 1, d: .7, lin: 1 }, { x: far - d2 * 90, walk: 1, d: 1 }, { arc: 40, r: 360, d: .6, fx: like }, { r: 360, d: .01 }]; },
      float: () => { const T1 = tireAt(v, A, 96, z), c = PC(B); startAct(T1, [{ x: (A.f.x + B.f.x) / 2, y: c.y, r: 180 * dir, d: .9, lin: 1 }, { x: c.x, y: c.y, h: 0, arc: 70, r: 360 * dir, d: .8, fx: () => { T1.el.firstElementChild.style.transform = 'scaleY(.5)'; } }, { d: .3, fx: () => splash(v, B) }, { d: 6.4, fn: (t, u, q) => { q.x = B.f.x + Math.sin(t * 1.5) * 46 * B.K; q.h = Math.sin(t * 4) * 3; q.r = 360 * dir; } }, { d: .6 }], () => { T1.el.remove(); A.el.style.opacity = 1; });
        return [{ d: 2.2, left: dir < 0 }, { x: c.x, y: c.y, z: z + 1, h: 20, arc: 100, d: .8, fx: () => cry(a) }, { d: 5.2, cls: 'shutted', fx: () => { splash(v, B); like(); }, fn: (t, u, q) => { q.x = B.f.x + Math.sin((t + 1) * 1.5) * 46 * B.K; q.h = 20 + Math.sin((t + 1) * 4) * 3; q.r = Math.sin(t * 2) * 5; } }, out]; }
    })[k]();
  }
  function tireAt(v, A, w, z) { A.el.style.opacity = .35; const o = { el: el(`<div class="rtire" style="width:${w}px;height:${w}px"><div>${svg(110, 110, `<g transform="translate(-45 -51)">${RA.FAC.tire.dr(0, RA.FC[A.f.c || 0])}</g>`)}</div></div>`, v.w), x: A.f.x, y: A.f.y, h: 0, r: 0, w, z }; v.act.push(o); return o; }
  function doCombo(v, o, k, A, B, end) { A.busy = B.busy = 1; o.tx = null; o.wp = null; o.to = { x: clamp(A.f.x + (B.f.x >= A.f.x ? -1 : 1) * 120 * A.K, RB[0], RB[1]), y: clamp(A.f.y + 6, RB[2], RB[3]), run: 1.6, then: () => startAct(o, comboKeys(v, o, k, A, B), () => { A.busy = B.busy = 0; love(o.a, 'play'); end && end(); }) }; }
  function newCombo(v) {      // 第一次發生:大家停下來,鏡頭移過去,演一段
    const c = combos(v.F.map(F => F.f)).find(c => !R().seen[c.k]); if (!c) return false; const A = v.F.find(F => F.f === c.a), B = v.F.find(F => F.f === c.b); if (A.busy || B.busy) return false; const ok = v.H.filter(o => !o.act && !o.wp && !o.to && (c.k !== 'beat' || BIRD[o.a.sp])), o = ok.sort((a, b) => (FAV[b.a.sp].includes(c.a.k) + FAV[b.a.sp].includes(c.b.k)) * 400 - Math.hypot(b.x - c.a.x, b.y - c.a.y) - ((FAV[a.a.sp].includes(c.a.k) + FAV[a.a.sp].includes(c.b.k)) * 400 - Math.hypot(a.x - c.a.x, a.y - c.a.y)))[0]; if (!o) return false;
    R().seen[c.k] = 1; save(); v.cine = 1; v.sc.classList.add('cine'); v.panTo((c.a.x + c.b.x) / 2 - 512); if (Math.hypot(o.x - c.a.x, o.y - c.a.y) > 420) { o.x = clamp(c.a.x + (c.b.x >= c.a.x ? -300 : 300), RB[0], RB[1]); o.y = clamp(c.a.y + 20, RB[2], RB[3]); }
    v.H.forEach(b => { if (b !== o && !b.act && !b.wp) { b.to = null; b.tx = null; b.hold = 1; b.pose = ''; b.left = b.x > (c.a.x + c.b.x) / 2; } }); SND.bell();
    doCombo(v, o, c.k, A, B, () => run1(v, c, o)); return true;
  }
  async function run1(v, c, o) { SND.ok(); const n = COMBO[c.k], e = el(`<div class="rtitle"><i>${RA.fac(c.a)}</i><b>${zh(n[2])}</b><i>${RA.fac(c.b)}</i></div>`, v.sc); fx(v, o.x, o.y - 80, STAR, 10, 120); v.H.forEach(b => { if (b.hold) { b.hold = 0; startAct(b, [{ arc: 30, d: .4, fx: () => cry(b.a, Math.random() * .4) }, { arc: 30, d: .4 }]); } }); love(o.a, 'play'); await nap(v.sc, 2600); e.remove(); v.cine = 0; v.sc.classList.remove('cine'); }

  /* ---- 動物比手畫腳:想要什麼 ---- */
  function addWish(v, o) {
    const w = o.a.wish; o.wp = w; o.wait = .5 + Math.random(); if (w.k === 'climb') { o.x = ROOF.x; o.y = 380; o.h = ROOF.h; o.z = 381; return; } if (w.k !== 'climb') el(S(w.x - 60, w.y - 46, 120, 56, RA.prop(w.k), '', Math.round(w.y) - 4), v.w);
    o.x = w.x - 40; o.y = w.y + 4; o.left = false;
  }
  function wishKeys(v, o) {
    const w = o.wp, x = w.x, y = w.y + 4, b = (s, r = 40) => () => fx(v, o.x, o.y - 20 - o.h, s, 4, r), hop = (d = .4, arc = 30, more = {}) => ({ arc, d, ...more });
    return ({ climb: () => [{ x: ROOF.x - 46, y: 380, h: ROOF.h - 6, z: 381, arc: 20, d: .5 }, { x: ROOF.x + 40, y: 380, h: ROOF.h - 4, z: 381, arc: 24, d: .6, fx: () => cry(o.a) }, { x: ROOF.x, h: ROOF.h + 14, z: 381, arc: 30, d: .5 }, { h: ROOF.h + 14, d: .5, z: 381 }, { h: ROOF.h, y: 380, z: 381, d: 1e9, fx: () => { o.act = null; o.h = ROOF.h; } }],
      mud: () => [{ x, y, d: .4 }, { r: 200, h: 8, d: .8, fx: b(MUDB) }, { r: 0, h: 0, d: .8 }, { cls: 'eat', d: .8 }], pool: () => [{ x: x - 40, y, left: false, d: .3 }, { cls: 'eat', d: 1, fx: b(DROP) }, { x, arc: 26, d: .5, fx: b(DROP, 60) }, { x: x - 40, arc: 20, d: .5, keep: 1 }], slide: () => [{ x: x - 60, y, d: .5 }, { x: x + 50, r: 14, d: .6, left: false, fx: b(DROP) }, { r: 0, d: .4 }], sand: () => [{ x, y, cls: 'eat', shake: 8, d: 1.1, fx: b(DUST, 60) }, { r: 0, d: .4 }, { shake: 8, d: .6, fx: b(DUST, 60) }],
      perch: () => [hop(.4, 46), hop(.4, 54, { fx: () => cry(o.a) }), { x: x + 24, arc: 40, d: .5 }, { x: x - 40, d: .6 }], brush: () => [{ x: x - 40, y, left: false, r: 4, cls: 'shutted', d: .4, fx: b(DUST) }, { x: x - 54, r: -4, keep: 1, cls: 'shutted', d: .4 }, { x: x - 40, r: 4, cls: 'shutted', d: .4 }, { r: 0, d: .3 }], tunnel: () => [{ x: x - 30, y, left: false, cls: 'eat', d: .8, fx: b(DUST) }, { x: x - 60, keep: 1, d: .5 }, { x: x - 24, cls: 'eat', shake: 5, d: .8, fx: b(DUST) }, { r: 0, d: .3 }], ramp: () => [{ x: x - 60, y, d: .4 }, { x, h: 22, z: Math.round(y) + 2, d: .5, walk: 1 }, { x: x + 60, h: 0, d: .4, walk: 1 }, { d: .3 }],
      drum: () => [{ x: x - 44, y, left: false, d: .3 }, ...[0, 1, 2].map(() => ({ cls: 'eat', d: .3, arc: 12, fx: () => { tone(240, .12, 'sine', 0, .14, 140); b(NOTE)(); } })), { d: .5 }], tire: () => [{ x: x - 50, y, left: false, d: .3 }, { x: x - 30, cls: 'eat', d: .5 }, { x: x - 60, d: .5, keep: 1 }, hop()], swing: () => [{ x, y, h: 12, d: .4 }, ...[14, -14, 14, -14].map(r => ({ r, h: 12, d: .5 })), { r: 0, h: 0, d: .4 }] })[w.k]();
  }

  /* ---- 組裝:選種類、形狀、顏色、裝飾,左邊直接看到成品 ---- */
  V.build = (sc, g) => {
    const r = R(), old = g.f && r.F.find(f => f.id === g.f), wisher = r.A.find(a => here(a) && a.wish && a.wish.k === g.k), f = old ? { ...old } : { id: uid(), k: g.k || pick1(FKEYS), s: 0, c: rnd(6), d: 0, x: cam + 420 + rnd(120), y: 610 };
    sc.innerHTML = RA.BG.shop() + `<div class="bpv"></div>${wisher ? S(66, 452, 170, 0, AN(wisher), 'bwho') : ''}<div class="bpn panel"><div class="bks scroll"></div><div class="bst"></div><div class="row c">${btn('擺到草地上', 'g go')}</div></div>`; back(sc);
    const draw = (what) => {
      $('.bpv', sc).innerHTML = `<div class="bpi">${RA.fac(f)}</div>`; if (what) { SND.pop(); anim($('.bpi', sc), [{ transform: 'scale(.92)' }, { transform: 'scale(1.05)' }, { transform: 'scale(1)' }], 260); if (wisher) anim($('.bwho', sc), [{ transform: 'none' }, { transform: 'translateY(-20px)' }, { transform: 'none' }], 300); }
      const op = (k, i, pic, on, t = '') => `<button class="bo ${on ? 'on' : ''}" data-k="${k}" data-i="${i}" ${t ? `aria-label="${t}"` : ''}>${pic}</button>`;
      $('.bst', sc).innerHTML = `<div class="btt">${zh(RA.FAC[f.k].n)}</div><div class="bor">${[0, 1, 2].map(i => op('s', i, RA.fac({ ...f, s: i, d: 0 }), f.s === i, RA.FAC[f.k].sh[i])).join('')}</div><div class="bor c6">${RA.FC.map((c, i) => op('c', i, `<i style="background:${c}"></i>`, f.c === i)).join('')}</div><div class="bor c6">${RA.DECO.map((d, i) => op('d', i, i ? svg(80, 60, `<g transform="translate(${[0, 28, 40, 40, 40, 40][i]} ${[0, 50, 36, 42, 46, 26][i]}) scale(${i === 5 ? .85 : 1.15})">${d[1](RA.FC[(f.c + 3) % 6])}</g>`) : ICN.x, f.d === i, d[0])).join('')}</div>`;
      $$('.bo', sc).forEach(b => tap(b, () => { f[b.dataset.k] = +b.dataset.i; draw(1); }));
    };
    const kinds = () => { $('.bks', sc).innerHTML = FKEYS.map(k => `<button class="bk ${f.k === k ? 'on' : ''}" data-k="${k}" aria-label="${RA.FAC[k].n}">${RA.fac({ k, c: 3 })}</button>`).join('') + r.box.map(b => `<button class="bk box" data-b="${b.id}" aria-label="收起來的">${RA.fac(b)}<em>${ICN.bag}</em></button>`).join(''); $$('.bk', sc).forEach(b => tap(b, () => { if (b.dataset.b) { const i = r.box.findIndex(x => x.id === b.dataset.b); put({ ...r.box.splice(i, 1)[0], x: f.x, y: f.y }); return; } f.k = b.dataset.k; f.s = 0; kinds(); draw(1); })); };
    const put = q => { if (!old && r.F.length >= FMAX) { SND.no(); if (!r.box.some(b => b.id === q.id) && q.id !== f.id) r.box.push(q); toast('草地快滿了，先把一個東西收起來吧。'); kinds(); return; } if (old) Object.assign(old, q); else r.F.push(q); save(); SND.ok(); to('main', { place: q.id, isNew: !old }); };
    if (old) $('.bks', sc).style.display = 'none'; else kinds(); draw(); tap($('.go', sc), () => put(f)); const on = $('.bk.on', sc); if (on && !old) on.scrollIntoView({ block: 'nearest', inline: 'center' });
  };
  function facMenu(v, F, x, y) {
    const m = el(`<div class="fmenu" style="left:${clamp(x - 210, 10, 574)}px;top:${clamp(y - 150, 80, 640)}px">${btn('移動', 's mv')}${btn('換造型', 's w ed')}${btn('收起來', 's w bx')}</div>`, v.sc); if (F.busy) { fx(v, F.f.x, F.f.y - 80, STAR, 3); }
    tap($('.mv', m), () => { m.remove(); SND.pop(); startPlace(v, F.f); }); tap($('.ed', m), () => { SND.pop(); to('build', { f: F.f.id, k: F.f.k }); }); tap($('.bx', m), () => { const r = R(); r.F = r.F.filter(f => f !== F.f); r.box.push(F.f); save(); SND.pop(); to('main'); toast('收好了，想用的時候在「蓋東西」裡面找。'); });
  }
  function startPlace(v, f, isNew) {      // 手指拖到哪就擺哪;靠近能一起玩的東西時會亮起來
    const F = v.F.find(F => F.f === f); if (!F) return; v.place = F; v.H.forEach(o => { if (o.act && !o.wp) { o.act = null; o.h = o.r = 0; o.sh = ''; o.z = 0; } o.to = null; }); v.F.forEach(F => { F.busy = 0; }); F.el.classList.add('plc'); v.sc.classList.add('placing'); v.setCam(clamp(f.x - 512, 0, W - 1024)); hint(v.sc, '用手指拖到喜歡的地方。'); movePlace(v, f.x - cam, f.y - 60);
    const b = el(`<div class="pok">${btn('放這裡', 'g', ICN.ok)}</div>`, v.sc); tap($('.bt', b), () => { v.place = null; save(); b.remove(); hint(v.sc); SND.dig(); F.el.classList.remove('plc'); v.sc.classList.remove('placing'); $$('.glw', v.w).forEach(e => e.classList.remove('glw')); fx(v, f.x, f.y - 30, STAR, 8, 90); placed(v, F, isNew); });
  }
  function movePlace(v, x, y) {
    const F = v.place, f = F.f; if (x < 60) v.setCam(cam - 14); if (x > 964) v.setCam(cam + 14); f.x = clamp(Math.round(x + cam), 90, W - 90); f.y = clamp(Math.round(y + 60), 450, 728); if (Math.abs(f.x - EEL[0]) < 130 && Math.abs(f.y - EEL[1]) < 60) f.y = EEL[1] + 62;
    F.K = depth(f.y); F.el.style.cssText = `left:${f.x - 100 * F.K}px;top:${f.y - 156 * F.K}px;width:${200 * F.K}px;z-index:900`; const c = combos(v.F.map(q => q.f)).filter(c => c.a === f || c.b === f); v.F.forEach(q => q.el.classList.toggle('glw', q !== F && c.some(c => c.a === q.f || c.b === q.f)));
  }
  function placed(v, F, isNew) {      // 許願的那一隻會第一個衝過來
    F.el.style.zIndex = Math.round(F.f.y - 3); const o = v.H.find(o => o.a.wish && o.a.wish.k === F.f.k); v.near = 1.2; if (!o) { const p = isNew && !combos(v.F.map(q => q.f)).some(c => !R().seen[c.k]) && v.H.filter(o => !o.act && !o.wp && birdOk(o.a, F.f.k)).sort((a, b) => FAV[b.a.sp].includes(F.f.k) - FAV[a.a.sp].includes(F.f.k))[0]; if (p) useFac(v, p, F); return; }
    const a = o.a; a.wish = null; o.wp = null; o.act = null; o.r = 0; o.z = 0; o.sh = ''; if (o.h > 100) { o.x = ROOF.x + 90; o.y = 460; o.h = 0; } $$('.ps', v.w).forEach(e => { if (e.innerHTML.includes('viewBox="0 0 120 56"')) e.remove(); }); const b = $('.rbb', o.el); if (b) b.remove();
    cry(a); fx(v, o.x, o.y - 70, HRT, 8, 80); v.H.filter(b => b.a.wish).forEach(b => { if (b.a.wish.k !== 'climb') el(S(b.a.wish.x - 60, b.a.wish.y - 46, 120, 56, RA.prop(b.a.wish.k), '', Math.round(b.a.wish.y) - 4), v.w); }); love(a, 'wish'); if (F.f.x - o.x > 500 || o.x - F.f.x > 500) o.x = clamp(F.f.x - 420, RB[0], RB[1]); useFac(v, o, F); toast(`${nm(a)}就是想要這個！`, 2600, HRT);
  }

  /* ==================== 五、近看 ==================== */
  const NW = 470, NX = 277, NY = 176, U = NW / 160, nx = (sx, sy) => [(sx - NX) / U, (sy - NY) / U], sx2 = (x, y) => [NX + x * U, NY + y * U];      // 舞台座標 ⇄ 動物圖的座標
  // 一個反應:身體怎麼動 + 表情 + 叫聲
  const RX = {
    purr: (e, a) => [['shutted', 1500], [{ transform: 'rotate(0)' }, { transform: 'rotate(5deg) scale(1.02,.98)' }, { transform: 'rotate(4deg) scale(1.02,.98)' }, { transform: 'rotate(0)' }], 1500, HRT], giggle: () => [['shutted', 900], [-6, 6, -6, 6, -4, 0].map(d => ({ transform: `translateX(${d * 2}px) rotate(${d}deg)` })), 800, NOTE], hop: () => [null, [{ transform: 'none' }, { transform: 'translateY(-46px)' }, { transform: 'scale(1.05,.93)' }, { transform: 'translateY(-26px)' }, { transform: 'none' }], 800, HRT],
    shy: () => [null, [{ transform: 'none' }, { transform: 'translateX(-70px) scale(.96)' }, { transform: 'translateX(-70px) scale(.96)' }, { transform: 'translateX(-20px)' }, { transform: 'none' }], 1500, ''], sleepy: () => [['sleep', 2200], [{ transform: 'none' }, { transform: 'scale(1.03,.96)' }, { transform: 'none' }], 1600, ''], sneeze: () => [['shutted', 700], [{ transform: 'none' }, { transform: 'rotate(-9deg)' }, { transform: 'rotate(12deg) translateX(20px)' }, { transform: 'none' }], 800, DUST],
    look: () => [null, [{ transform: 'none' }, { transform: 'scaleX(-1)' }, { transform: 'scaleX(-1)' }, { transform: 'none' }], 1500, NOTE], eat: () => [['eat', 1100], [{ transform: 'none' }, { transform: 'translateY(3px)' }, { transform: 'none' }, { transform: 'translateY(3px)' }, { transform: 'none' }], 1000, ''],
    dance: () => [null, [{ transform: 'none' }, { transform: 'translateY(-90px) rotate(-10deg)' }, { transform: 'none' }, { transform: 'translateY(-90px) scaleX(-1)' }, { transform: 'scaleX(-1)' }, { transform: 'translateY(-110px) rotate(360deg)' }, { transform: 'rotate(360deg) scale(1.06,.92)' }, { transform: 'rotate(360deg)' }], 2100, HRT]
  };
  function react(box, a, k, o = {}) {      // box 裡要有 .nin
    const e = $('.nin', box); if (!e) return Promise.resolve(); const [c, K, ms, bit] = RX[k](e, a); if (c) { e.classList.add('pa-' + c[0]); wait(c[1]).then(() => e.classList.remove('pa-' + c[0])); } if (o.cry !== false && k !== 'sleepy') cry(a); if (k === 'sleepy') tone(260, .6, 'sine', 0, .05, 180); if (bit) { const b = boxOf(e); puff(b.x + b.w * .72, b.y + b.h * .3, bit, k === 'dance' ? 10 : 4, k === 'dance' ? 170 : 70); } return done(anim(e, K, ms));
  }
  // 摸不同地方,不同個性的反應不一樣
  const PETR = { clingy: ['purr', 'purr', 'hop', 'giggle', 'look'], shy: ['shy', 'purr', 'purr', 'shy', 'shy'], greedy: ['eat', 'eat', 'purr', 'giggle', 'look'], play: ['hop', 'giggle', 'hop', 'giggle', 'look'], sleepy: ['sleepy', 'purr', 'sleepy', 'sleepy', 'sneeze'], clean: ['purr', 'shy', 'purr', 'giggle', 'sneeze'] };
  function zoneOf(a, x, y) { const h = RA.headOf(a), [cx, cy, rx, ry] = RA.bodyOf(a), hr = a.baby ? 26 : 22; if (Math.hypot(x - h[0] - 6, y - h[1]) < hr) return y > h[1] + 5 ? 'chin' : 'head'; if (x < cx - rx * .82 && x > cx - rx - 30 && y < cy + ry + 14 && y > cy - ry - 34) return 'tail'; if (Math.abs(x - cx) < rx + 8 && y > cy - ry - 10 && y < cy + ry + 16) return y > cy + ry * .15 ? 'belly' : 'back'; return null; }
  const big = (a, o) => `<div class="nan" style="left:${NX}px;top:${NY}px;width:${NW}px"><div class="nin">${AN(a, o)}</div></div>`, reAN = (sc, a, o) => { const e = $('.nin', sc); if (e) e.innerHTML = AN(a, o); };
  const SPEC = { dairy: ['cow', '幫鰻舔毛', 'lick', 2], beef: ['cow', '幫鰻舔毛', 'lick', 2], chicken: ['hen', '看小雞', 'chick', 2], duck: ['field', '去田裡抓蟲', 'bug', 2], pig: ['dig', '聞聞看', 'nose', 2], sheep: ['salon', '造型', 'snip', 0], goat: ['song', '合唱', 'song', 2], turkey: ['song', '合唱', 'song', 2] };

  V.near = (sc, g) => {
    const a = byId(g.id), h = hOf(a); if (a.stat && !g.skip) return V.fix(sc, g); let mode = '', busy = 0, tray, cur, lastT = 0, seenZ = '';
    const TB = [['feed', '餵食', RA.TL.feed], ['brush', '梳毛', RA.TL.brush], ['wear', '打扮', RA.TL.wear], ...(h >= 1 ? [['call', '叫名字', RA.TL.call]] : []), ...(h >= 3 ? [['trick', '把戲', RA.TL.trick]] : []), ...(h >= SPEC[a.sp][3] ? [['spec', SPEC[a.sp][1], RA.TL[SPEC[a.sp][2]]]] : []), ...(h >= 4 ? [['nest', '小窩', RA.TL.nest]] : [])];
    sc.innerHTML = RA.BG.near() + `<div class="nzone"></div>${big(a)}${plate(a)}<div class="ntray"></div><div class="rtb">${TB.map(t => tool(...t)).join('')}</div>`; back(sc); cur = cursor(sc, RA.TL.hand);
    const say1 = t => hint(sc, t), box = $('.nan', sc), nin = $('.nin', sc); tray = $('.ntray', sc);
    const after = async () => { if (!a.up.length || busy === 2) return; busy = 2; await nap(sc, 1300); to('up', { id: a.id }); };
    const set = async k => {      // 換工具
      mode = k; $$('.rt', sc).forEach(b => b.classList.toggle('on', b.dataset.k === k)); tray.innerHTML = ''; cur.off();
      if (!k) { cur.set(RA.TL.hand); say1(h ? `摸摸${nm(a)}，每個地方的反應都不同。` : '用手指摸摸牠。頭、下巴、背、肚子、尾巴，牠最喜歡哪裡呢？'); }
      if (k === 'feed') { say1(a.know ? `${nm(a)}最愛${ITEM[a.like].n}，也可以試試別的。` : '把食物拖到嘴邊，猜猜牠最喜歡哪一種。'); foods(); }
      if (k === 'brush') { cur.set(RA.TL.brush); say1('往不同方向刷，毛就會往那邊翹。'); }
      if (k === 'call') { set(''); callIt(); } if (k === 'trick') to('trick', { id: a.id }); if (k === 'nest') to('nest', { id: a.id }); if (k === 'spec') to(SPEC[a.sp][0], { id: a.id }); if (k === 'wear') { set(''); wearIt(); }
    };
    /* 摸摸 */
    async function pet(x, y) {
      const [ax, ay] = nx(x, y), z = zoneOf(a, ax, ay), nk = $('.pa-neck', nin); if (z === 'chin' && nk) nk.style.transform = 'rotate(calc(var(--up) - 14deg))'; else if (z === 'head' && nk) nk.style.transform = 'rotate(calc(var(--up) + 10deg))'; else if (nk) nk.style.transform = '';
      if (!z || busy || performance.now() - lastT < 260 / KIT.fast) return; busy = 1; lastT = performance.now(); SND.rub(); const fav = z === a.pz && (a.pzk || seenZ && seenZ !== z || rnd(3)); seenZ = z; await react(box, a, fav ? 'dance' : PETR[a.per][ZONES.indexOf(z)]); lastT = performance.now(); if (busy === 1) busy = 0;
      if (fav && !a.pzk) { a.pzk = 1; save(); say1(`原來${nm(a)}最喜歡被摸${ZN[a.pz]}！`); SND.ok(); } else if (h >= 1 && rnd(3) === 0) say1({ clingy: `${nm(a)}一直靠過來，好黏人。`, shy: `${nm(a)}有點害羞，慢慢來。`, greedy: `${nm(a)}以為你手上有吃的。`, play: `${nm(a)}想跟你玩！`, sleepy: `${nm(a)}舒服得快睡著了。`, clean: `${nm(a)}把被摸亂的毛又理好了。` }[a.per]);
      if (gain(sc, a, 'pet', '', x, y)) after();
    }
    /* 餵食:四種裡面有一種是祕密喜好 */
    function foods() {
      tray.innerHTML = a.foods.map((f, i) => `<div class="nfd" data-f="${f}" style="left:${232 + i * 140}px"><div class="nfp">${ITEM[f].ic}</div>${a.know && f === a.like ? `<i>${HRT}</i>` : ''}</div>`).join('');
      $$('.nfd', tray).forEach(e => { const p = $('.nfp', e); let ox, oy; drag(e, { down(x, y) { if (busy) return false; ox = x; oy = y; SND.pop(); e.style.zIndex = 9; }, move(x, y) { p.style.transform = `translate(${x - ox}px,${y - oy - 24}px) scale(1.15)`; const m = sx2(...RA.mouthOf(a)); nin.classList.toggle('pa-eat', false); const nk = $('.pa-neck', nin), d = Math.hypot(x - m[0], y - m[1]); if (nk) nk.style.transform = d < 260 ? `rotate(calc(var(--up) + ${clamp((y - m[1]) / 9, -10, 26)}deg))` : ''; }, up(x, y) { const m = sx2(...RA.mouthOf(a)); if (Math.hypot(x - m[0], y - m[1]) < 130) eat(e.dataset.f, p, e); else { p.style.transform = ''; e.style.zIndex = ''; } } }); });
    }
    async function eat(f, p, e) {
      busy = 1; const m = sx2(...RA.mouthOf(a)), b = boxOf(e), like = f === a.like, meh = f === a.meh, nk = $('.pa-neck', nin); if (nk) nk.style.transform = ''; p.style.transform = `translate(${m[0] - b.x - b.w / 2}px,${m[1] - b.y - b.h / 2}px)`; const put = K => `${p.style.transform} ${K}`;
      if (meh && !a.know) { await react(box, a, 'sneeze'); const back0 = p.style.transform; await done(anim(p, [{ transform: back0 }, { transform: `translate(${m[0] - b.x + 60}px,${m[1] - b.y - 120}px) rotate(200deg)` }, { transform: 'none' }], 700)); p.style.transform = ''; e.style.zIndex = ''; say1(`${nm(a)}聞了一下，把${ITEM[f].n}推回來了。`); busy = 0; return; }
      for (let i = 1; i <= 3; i++) { p.style.transform = put(i === 1 ? 'scale(.72)' : 'scale(.75)'); noise(.07, 0, .12, 1400); tone(170 + i * 20, .06, 'triangle', 0, .08); puff(m[0], m[1], DUST, 2, 34); anim(nin, [{ transform: 'none' }, { transform: 'rotate(3deg)' }, { transform: 'none' }], 240); await nap(sc, 300); } p.style.visibility = 'hidden';
      if (like) { SND.ok(); await Promise.all([react(box, a, 'dance'), a.know ? 0 : done(anim(sc.appendChild(el(`<div class="nlove">${[...Array(12)].map((_, i) => `<i style="left:${50 + 42 * Math.cos(i / 12 * 6.28)}%;top:${50 + 40 * Math.sin(i / 12 * 6.28)}%">${i % 2 ? HRT : STAR}</i>`).join('')}<b>${ITEM[f].ic}</b></div>`)), [{ transform: 'scale(.2) rotate(-20deg)', opacity: 0 }, { transform: 'scale(1.1)', opacity: 1, offset: .25 }, { transform: 'scale(1) rotate(6deg)', opacity: 1, offset: .8 }, { transform: 'scale(1.4)', opacity: 0 }], 1900))]); $$('.nlove', sc).forEach(x => x.remove()); if (!a.know) { a.know = 1; save(); say1(`找到了！${nm(a)}最愛${ITEM[f].n}！`); foods(); } } else { await react(box, a, pick1(['purr', 'hop', 'eat'])); say1(meh ? `${nm(a)}給你面子，吃了一點點。` : pick1([`${nm(a)}吃光光了，還想要更喜歡的。`, `${nm(a)}覺得還不錯，再試試別種？`])); }
      p.style.visibility = ''; p.style.transform = ''; e.style.zIndex = ''; anim(p, [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], 240); busy = 0; if (gain(sc, a, 'feed', '', ...m)) after();
    }
    /* 梳毛:刷到哪,哪裡就往那個方向蓬起來 */
    const PTB = a.sp === 'sheep' ? RA.WP : RA.furPts(a), F = a.sp === 'sheep' ? null : (a.fl && a.fl.length === PTB.length ? a.fl : PTB.map(() => null)); let ov, brushed = 0, shed = 0, dirt;
    function brushTo(x, y, dx, dy) {
      const [ax, ay] = nx(x, y), v = Math.hypot(dx, dy); cur.at(x, y, dx * 1.5); if (v < 2) return; let hit = 0; if (!ov && F) { ov = el(`<svg class="nov" viewBox="0 0 160 130"><g fill="none" ${paO(2.6)}>${PTB.map(([x, y]) => `<g transform="translate(${x} ${y})"></g>`).join('')}</g></svg>`, nin); a.fl = null; reFur(); }
      const ang = Math.round(Math.atan2(dy, dx) * 57.3); PTB.forEach(([px, py], i) => { if (Math.hypot(px - ax, py - ay) > (F ? 9 : 10)) return; hit = 1; if (F) { if (F[i] == null) brushed++; F[i] = F[i] == null ? ang : Math.round(F[i] + ((ang - F[i] + 540) % 360 - 180) * .4); one(i); } else if (a.wl[i] < 1.34) { a.wl[i] = +Math.min(1.34, a.wl[i] + .05).toFixed(2); brushed += .2; dirt = 1; } });
      if (!hit) return; if (performance.now() - lastT > 110) { lastT = performance.now(); SND.rub(); if ((shed += 1) % 3 === 0) fall(x, y, [DUST, DUST, svg(24, 24, `<g transform="translate(12 12) scale(.9)">${RA.STUCK[pick1(['leaf', 'leaf2', 'feather'])]}</g>`)][rnd(3)]); if (shed === 14 && rnd(2)) { const id = pick1(['button', 'flower', 'cone', a.sp === 'sheep' ? 'wool' : 'feather']); getItem(sc, id, x, y); say1(`毛裡面掉出${ITEM[id].n}，送給你！`); } }
      if (brushed > (F ? PTB.length * .45 : 7)) { brushed = -99; if (F) { a.fl = F; a.flD = T.day; } save(); react(box, a, a.per === 'clean' ? 'dance' : 'purr'); if (gain(sc, a, 'brush', '', x, y)) after(); }
    }
    const one = i => { ov.firstElementChild.children[i].innerHTML = F[i] == null ? '' : RA.fluffOne(RA.fur(a), F[i]); }, reFur = () => { const old = nin.firstElementChild; old.outerHTML = AN(a, { nofl: 1 }); F.forEach((_, i) => one(i)); }, fall = (x, y, s) => { const e = el(`<div class="fly" style="left:${x - 15}px;top:${y - 10}px;width:30px;height:30px">${s}</div>`, sc), k = rnd(120) - 60; anim(e, [{ transform: 'none', opacity: 1 }, { transform: `translate(${k}px,${-30}px) rotate(90deg)`, opacity: 1 }, { transform: `translate(${k * 1.6}px,190px) rotate(260deg)`, opacity: 0 }], 1300 * KIT.fast, { easing: 'ease-in' }).onfinish = () => e.remove(); };
    if (!F) loop(() => { if (dirt) { dirt = 0; reAN(sc, a); } }, sc);
    async function callIt() { if (busy) return; busy = 1; speak(nm(a)); toast(`${nm(a)}！`, 1000); await nap(sc, 500); await react(box, a, { clingy: 'dance', shy: 'look', greedy: 'eat', play: 'dance', sleepy: 'sleepy', clean: 'hop' }[a.per]); busy = 0; }
    async function wearIt() {
      const mine = T.craft.filter(c => CRAFT_AT[c.type]), now = T.wear[a.id] || {}, can = typeof CRAFT !== 'undefined' && CRAFT.open, L = mine.slice(-7).map(c => ({ pic: craftIcon(c), t: c.n || CRAFT_N[c.type] })); if (now.head || now.neck) L.push({ pic: ICN.x, t: '拿下來' }); if (can) L.push({ pic: RA.TL.deco, t: '做一個新的' });
      if (!L.length) { toast('還沒有飾品。去'+Places.name('farm')+'的手作桌做一個吧！'); return; } const i = await choose(`幫${nm(a)}打扮`, L); if (i < 0) return;
      if (i < mine.slice(-7).length) { wearOn(a.id, mine.slice(-7)[i]); } else if (L[i].t === '拿下來') { delete T.wear[a.id]; save(); } else { CRAFT.open({ who: a.id, done(it) { if (it && CRAFT_AT[it.type]) wearOn(a.id, it); to('near', { id: a.id }); } }); return; } reAN(sc, a); react(box, a, a.per === 'shy' ? 'shy' : 'hop');
    }
    drag($('.nzone', sc), { down(x, y) { if (busy === 2) return false; cur.at(x, y); if (mode === 'brush') return; if (!mode || mode === 'feed') pet(x, y); }, move(x, y, dx, dy) { if (mode === 'brush') return brushTo(x, y, dx, dy); cur.at(x, y); pet(x, y); }, up() { cur.off(); const nk = $('.pa-neck', nin); if (nk) nk.style.transform = ''; } });
    $$('.rt', sc).forEach(b => tap(b, () => { SND.pop(); if (busy === 2) return; set(mode === b.dataset.k ? '' : b.dataset.k); })); set('');
    (async () => {      // 一進來先處理的事:取名字 → 禮物 → 旅行回來 → 升心 → 想去旅行
      if (!a.n) { await nap(sc, 350); await naming(a); cry(a); const p = $('.npl', sc); if (p) p.outerHTML = plate(a); set(''); react(box, a, 'hop'); }
      if (a.gift && a.gift.k) return getGift(sc, a, box, say1); if (a.photo) { return to('home2', { id: a.id }); } if (g.cheer) { react(box, a, 'dance'); if (g.t) say1(g.t); await nap(sc, 1500); } if (a.up.length) { busy = 2; await nap(sc, 500); return to('up', { id: a.id }); } if (a.pack) return to('pack', { id: a.id });
    })();
  };

  /* ---- 升心:不列清單,直接發生一件事 ---- */
  V.up = async (sc, g) => {
    const a = byId(g.id), n = a.up.shift(); save(); if (!n) return to('near', { id: a.id });
    sc.innerHTML = RA.BG.near() + `<div class="uray"></div>${big(a)}<div class="uht">${RA.hearts(n)}</div><div class="ubt"></div>`; const box = $('.nan', sc), bt = $('.ubt', sc), nin = $('.nin', sc), fin = () => a.up.length ? to('up', { id: a.id }) : to('near', { id: a.id }), press = t => new Promise(r => { bt.innerHTML = btn(t, 'g'); tap($('.bt', bt), () => { bt.innerHTML = ''; SND.pop(); r(); }); });
    SND.ok(); const H5 = $$('.uht svg', sc); anim(H5[n - 1], [{ transform: 'translateY(-160px) scale(3)', opacity: 0 }, { transform: 'none', opacity: 1 }], 900); await nap(sc, 1000); puff(512, 160, HRT, 8, 120);
    if (n === 1) { hint(sc, '牠記得你的聲音了，叫叫看！'); nin.style.visibility = 'hidden'; await press(`叫${nm(a)}`); speak(nm(a)); await nap(sc, 500); nin.style.visibility = ''; cry(a); await done(anim(nin, [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => ({ transform: `translate(${-760 + i * 95}px,${i % 2 ? -34 : 0}px)` })), 1300, { easing: 'linear' })); await react(box, a, 'dance'); hint(sc, `以後叫${nm(a)}，牠就會來！`); }
    if (n === 2) { hint(sc, `${nm(a)}跑去找東西了……`); await done(anim(nin, [{ transform: 'none' }, { transform: 'translateX(-820px)' }], 900)); nin.style.visibility = 'hidden'; await nap(sc, 500); nin.style.visibility = ''; a.gift = a.gift || giftOf(a); if (a.gift.k === 'way' || a.gift.k === 'paw') a.gift = { k: 'mat', id: pick1(MATS) }; const e = el(`<div class="ugf">${ITEM[a.gift.id].ic}</div>`, nin); e.style.cssText = `left:${RA.mouthOf(a)[0] / 1.6 - 6}%;top:${RA.mouthOf(a)[1] / 1.3 - 14}%`; await done(anim(nin, [{ transform: 'translateX(-820px)' }, { transform: 'none' }], 1000)); hint(sc, '牠帶東西回來送你！點一下收下來。'); await new Promise(r => { e.style.pointerEvents = 'auto'; tap(e, r); tap(nin, r); }); const b = boxOf(e); e.remove(); getItem(sc, a.gift.id, b.x + 40, b.y + 40); a.gift = null; save(); await react(box, a, 'hop'); }
    if (n === 3) {
      hint(sc, '牠一直看著你的手。用手指在空中畫一個圈！'); const gh = ghost(sc, Array.from({ length: 13 }, (_, i) => [200 + Math.cos(i / 12 * 6.28) * 70, 330 + Math.sin(i / 12 * 6.28) * 70])); await new Promise(r => { const z = el('<div class="nzone" style="z-index:20"></div>', sc); let mv = 0; drag(z, { move(x, y, dx, dy) { mv += Math.hypot(dx, dy); if (rnd(3) === 0) puff(x, y, STAR, 1, 12); }, up() { if (mv > 160) { z.remove(); r(); } } }); }); gh.remove(); await doTrick(nin, a, 'spin', 1); a.tr.spin = 1; save(); await react(box, a, 'hop'); hint(sc, '牠看懂你的手勢了！以後可以教牠更多把戲。'); await nap(sc, 1700);
      if (!R().gate && R().A.length < ROSTER) { R().gate = newFriend(); save(); hint(sc, `${nm(a)}還帶了一位朋友，在門口等你。`); const f = el(S(-20, 300, 260, 0, AN(R().gate)), sc); anim(f, [{ transform: 'translateX(-300px)' }, { transform: 'translateX(0) rotate(4deg)' }, { transform: 'none' }], 900); cry(R().gate); }
    }
    if (n === 4) { hint(sc, `${nm(a)}叼著一塊布跑來跑去，想要有自己的小窩。`); await done(anim(nin, [{ transform: 'none' }, { transform: 'translateX(-160px)' }, { transform: 'scaleX(-1)' }, { transform: 'translateX(120px) scaleX(-1)' }, { transform: 'none' }], 1800)); const f = el(S(752, 420, 220, 0, RA.TL.nest), sc); anim(f, [{ transform: 'scale(0)' }, { transform: 'scale(1.1)' }, { transform: 'scale(1)' }], 500); bt.innerHTML = btn('去布置小窩', 'g a') + btn('等一下再說', 'w b'); tap($('.bt.a', bt), () => to('nest', { id: a.id })); tap($('.bt.b', bt), fin); return; }
    if (n === 5 && !a.live) { react(box, a, 'purr'); await nap(sc, 700); a.asked = 1; save(); const k = await talk(whoA(a), [`${nm(a)}靠在你身上，不想讓你走。`, '牠好像想跟你回家。要讓牠一起回家住嗎？'], ['一起回家吧', '住在牧場就好']); a.live = k ? 0 : 1; save(); await react(box, a, 'dance'); hint(sc, k ? `${nm(a)}點點頭，在你手上蹭了一下。牠會在牧場等你。` : `${nm(a)}高興得轉圈圈！打開「鰻的家」就能看見牠。白天還是會來牧場玩。`); }
    await nap(sc, 700); await press('好'); fin();
  };

  /* ---- 收禮物 ---- */
  async function getGift(sc, a, box, say1) {
    const f = a.gift; if (f.k === 'way') { say1(`${nm(a)}咬著你的衣角，要帶你去一個地方！`); await react(box, a, 'look'); return to('secret', { id: a.id }); } if (f.k === 'paw') { say1(`${nm(a)}想畫一張畫送你！`); await react(box, a, 'hop'); return to('paw', { id: a.id }); }
    a.gift = null; save(); const m = sx2(...RA.mouthOf(a)), e = el(`<div class="ngf" style="left:${m[0] - 50}px;top:${m[1] - 40}px">${ITEM[f.id].ic}</div>`, sc); say1(`${nm(a)}送你${ITEM[f.id].n}！`); react(box, a, 'hop'); await nap(sc, 1100); e.remove(); await getItem(sc, f.id, m[0], m[1]); if (a.up.length) to('up', { id: a.id });
  }

  /* ==================== 六、狀況 ==================== */
  const solved = (a, t) => { const k = a.stat.k; a.stat = null; love(a, 'fix', k); save(); SND.ok(); to('near', { id: a.id, cheer: 1, t }); };
  const FIX = {};
  V.fix = (sc, g) => { const a = byId(g.id); if (!a.stat) return V.near(sc, { ...g, skip: 1 }); const go0 = () => FIX[a.stat.k](sc, a); if (a.n) return go0(); sc.innerHTML = RA.BG.near() + big(a); nap(sc, 300).then(async () => { await naming(a); to('fix', { id: a.id }); }); };
  /* 毛裡卡了東西:每一種東西離開的方式不一樣 */
  FIX.leaf = (sc, a) => {
    sc.innerHTML = RA.BG.near() + `<div class="nzone"></div>${big(a, { nostat: 1 })}${plate(a)}`; back(sc); const box = $('.nan', sc), L = a.stat.L; hint(sc, `${nm(a)}的毛卡了好多東西！用手指把它們一個一個撥掉。`); let left = L.length;
    L.forEach(s => {
      const [x, y] = sx2(s.x, s.y), e = el(`<div class="fxi" data-k="${s.k}" style="left:${x - 42}px;top:${y - 42}px">${svg(40, 40, `<g transform="translate(20 20) rotate(${s.r})">${RA.STUCK[s.k]}</g>`, 2.4)}</div>`, sc), q = e.firstElementChild; let ox, oy, tug = 0;
      const off = async (dx, dy) => { e.remove(); L.splice(L.indexOf(s), 1); left--; save(); const f = el(`<div class="fly" style="left:${x - 42}px;top:${y - 42}px;width:84px;height:84px">${q.outerHTML}</div>`, sc), k = 300 / Math.max(30, Math.hypot(dx, dy)); react(box, a, pick1(['giggle', 'hop', 'purr'])); if (s.k === 'bug') { SND.pop(); hint(sc, '原來是一隻瓢蟲！牠自己飛走了。'); anim(f, [{ transform: 'none' }, { transform: 'translate(60px,-90px) rotate(20deg)' }, { transform: 'translate(-40px,-180px) rotate(-20deg)' }, { transform: 'translate(240px,-420px)' }], 1500).onfinish = () => f.remove(); } else if (s.k === 'flower') { f.remove(); hint(sc, '卡了一朵小花，很漂亮，留給你！'); getItem(sc, 'flower', x, y); } else { SND.rub(); anim(f, [{ transform: 'none', opacity: 1 }, { transform: `translate(${dx * k * .6}px,${dy * k * .6 - 80}px) rotate(200deg)`, opacity: 1 }, { transform: `translate(${dx * k}px,${dy * k + 160}px) rotate(420deg)`, opacity: 0 }], 900).onfinish = () => f.remove(); } if (!left) { await nap(sc, 900); solved(a, `好舒服！${nm(a)}覺得身體變輕了。`); } };
      drag(e, { down(x, y) { ox = x; oy = y; }, move(x, y) { const dx = x - ox, dy = y - oy, d = Math.hypot(dx, dy), need = s.k === 'burr' ? 90 : s.k === 'twig' ? 60 : 34, st = s.k === 'burr' ? .35 : .7; q.style.transform = `translate(${dx * st}px,${dy * st}px) rotate(${dx * .4}deg)`; if (d > need && !tug) { tug = 1; off(dx, dy); } else if (s.k === 'burr' && d > 40) anim($('.nin', box), [{ transform: 'none' }, { transform: `translate(${dx * .06}px,${dy * .06}px)` }, { transform: 'none' }], 200); }, up(x, y, mv) { if (tug) return; if (mv < 8 && s.k === 'bug') { tug = 1; return off(0, -60); } q.style.transition = 'transform .2s'; q.style.transform = ''; setTimeout(() => { q.style.transition = ''; }, 220); } });
    });
  };
  /* 泥巴:選水量、海綿;沖到哪乾淨到哪。豬可以留一點 */
  FIX.mud = (sc, a) => {
    const pig = a.sp === 'pig', M = a.stat.M, Q = RA.MUDP(a), N = Q.length; let mode = 'soft', wet = 0, foam = [], doneB, tm = 0, busy = 0;
    sc.innerHTML = RA.BG.near() + `<div class="nzone"></div><div class="nan" style="left:${NX}px;top:${NY}px;width:${NW}px"><div class="nin">${AN(a, { nostat: 1 })}<svg class="nov" viewBox="0 0 160 130">${[1.2, 0].map(w => `<g fill="${w ? '#7d5538' : '#a97c56'}">${Q.map(([x, y, r], i) => `<circle class="md" cx="${x}" cy="${y}" r="${r + w}" ${M[i] ? '' : 'style="opacity:0"'}/>`).join('')}</g>`).join('')}<g class="fo"></g></svg></div></div>${plate(a)}<div class="rtb">${tool('soft', '小水', RA.TL.hose)}${tool('big', '大水', RA.TL.hose, 'xl')}${tool('sponge', '海綿', RA.TL.sponge)}<button class="bt g mdn" style="visibility:hidden">${zh(pig ? '留一點也好' : '這樣就好')}</button></div>`; back(sc);
    const box = $('.nan', sc), nin = $('.nin', sc), G = $$('.md', sc), fo = $('.fo', sc), cur = cursor(sc, RA.TL.hose, 84), n0 = () => M.reduce((s, v) => s + (v ? 1 : 0), 0); doneB = $('.mdn', sc); hint(sc, pig ? '豬泡泥巴可以降溫，厚厚的泥巴還能幫忙防曬。' : '選一種工具，沖一沖、刷一刷。'); const pick = k => { mode = k; $$('.rt', sc).forEach(b => b.classList.toggle('on', b.dataset.k === k)); cur.set(k === 'sponge' ? RA.TL.sponge : RA.TL.hose); }; pick(mode); $$('.rt', sc).forEach(b => tap(b, () => { SND.pop(); pick(b.dataset.k); }));
    const hit = (x, y) => {
      const [ax, ay] = nx(x, y), r = mode === 'big' ? 17 : mode === 'soft' ? 8.5 : 11; cur.at(x + (mode === 'sponge' ? 0 : -60), y + (mode === 'sponge' ? 0 : 50)); const snd = performance.now() - tm > 70; if (snd) { tm = performance.now(); mode === 'sponge' ? SND.rub() : SND.water(); }
      Q.forEach(([px, py], i) => { if (Math.hypot(px - ax, py - ay) > r) return; if (mode === 'sponge') { if (foam.length < 24 && !foam.some(f => f[2] === i)) { foam.push([px, py, i]); fo.insertAdjacentHTML('beforeend', `<g data-i="${i}" fill="#fff" stroke="#a9cfe0"><circle cx="${px}" cy="${py}" r="6"/><circle cx="${px + 5}" cy="${py - 4}" r="4"/></g>`); } if (M[i]) { M[i] = 0; G[i].style.opacity = G[i + N].style.opacity = 0; } } else { if (M[i]) { M[i] = 0; G[i].style.opacity = G[i + N].style.opacity = 0; wet++; } const f = $(`[data-i="${i}"]`, fo); if (f) { f.remove(); foam = foam.filter(q => q[2] !== i); if (rnd(4) === 0) puff(x, y, STAR, 1, 40); } } });
      if (snd && mode !== 'sponge') { const e = el(`<div class="fly" style="left:${x - 14}px;top:${y - 14}px;width:28px;height:28px">${DROP}</div>`, sc), s = mode === 'big' ? 130 : 60; anim(e, [{ transform: 'none', opacity: 1 }, { transform: `translate(${rnd(s * 2) - s}px,${40 + rnd(s)}px)`, opacity: 0 }], 500 * KIT.fast).onfinish = () => e.remove(); }
      if (mode === 'big' && snd && !busy && rnd(9) === 0) { busy = 1; react(box, a, a.per === 'shy' ? 'shy' : pick1(['giggle', 'sneeze', 'hop'])).then(() => { busy = 0; }); if (a.per === 'shy') hint(sc, '水有點大，牠嚇了一跳。換小水看看？'); } if (snd) save(); doneB.style.visibility = (pig ? n0() < N * .75 : n0() < N * .16) && !foam.length ? 'visible' : 'hidden'; if (!n0() && foam.length) hint(sc, '身上還有泡泡，用水沖掉就亮晶晶了。'); if (!n0() && !foam.length) finish();
    };
    let fin = 0; const finish = async () => { if (fin) return; fin = 1; const some = n0(); hint(sc, `小心，${nm(a)}要甩水了！`); await done(anim(nin, [-7, 7, -7, 7, -7, 7, 0].map(d => ({ transform: `rotate(${d}deg)` })), 900)); for (let i = 0; i < 3; i++) puff(400 + i * 110, 340, DROP, 6, 200); solved(a, pig ? (some ? `${nm(a)}留了一點泥巴，好滿意！` : `${nm(a)}乾淨了，不過牠又在看泥巴了。`) : `${nm(a)}變得香香的！`); };
    drag($('.nzone', sc), { down: hit, move: hit, up() { cur.off(); } }); tap(doneB, finish);
  };
  /* 小鴨找同伴:手指帶路,聽哪裡有叫聲 */
  FIX.lost = (sc, a) => {
    const SP = shuf([[180, 330], [430, 300], [800, 330], [900, 640], [640, 690], [250, 680]]), pal = SP[0], K = ['bush', 'fern', 'log', 'leaves', 'bush', 'fern']; let D = { x: 512, y: 610 }, tg = { x: 512, y: 610 }, T0 = 1, ok = 0, bf = null, st = 0; const seen = new Set();
    sc.innerHTML = RA.BG.path() + SP.map((p, i) => S(p[0] - 65, p[1] - 90, 130, 0, RA.COVER[K[i]](), 'lcv', Math.round(p[1]))).join('') + `<div class="nzone"></div><div class="lck" style="width:120px"><div class="rin">${AN(a, { nostat: 1 })}</div></div>`; back(sc); hint(sc, `${nm(a)}找不到同伴。用手指帶牠走，聽聽哪邊有叫聲！`); const e = $('.lck', sc), n = $('.rin', e), C = $$('.lcv', sc), gh = ghost(sc, [[512, 610], [640, 560], [760, 600]]);
    loop(dt => {
      dt *= SPD(); if (ok) return; const wt = D.y > 430 && D.y < 560, dx = tg.x - D.x, dy = tg.y - D.y, d = Math.hypot(dx, dy); if (d > 16) { const s = Math.min(d, (wt ? 330 : 240) * dt); D.x += dx / d * s; D.y += dy / d * s; st += dt * 8; n.className = `rin pa-s${1 + (st | 0) % 2}${dx < 0 ? ' pa-l' : ''}`; } else n.className = 'rin' + (dx < 0 ? ' pa-l' : ''); e.style.transform = `translate(${D.x - 60}px,${D.y - 90}px)`; e.style.zIndex = Math.round(D.y); if (wt && rnd(12) === 0) { SND.water(); puff(D.x, D.y, DROP, 2, 40); }
      if ((T0 -= dt) < 0) { T0 = 2.2; const i = 0, c = C[i]; CRY.duck(1.3); anim(c, [-5, 5, -5, 5, 0].map(r => ({ transform: `rotate(${r}deg)` })), 600); for (let j = 0; j < 3; j++) { const w = el(`<div class="lwv" style="left:${pal[0] - 40}px;top:${pal[1] - 90}px"></div>`, sc); anim(w, [{ transform: 'scale(.4)', opacity: .9 }, { transform: 'scale(2.6)', opacity: 0 }], 1400 * KIT.fast ** .5, { delay: j * 220 }).onfinish = () => w.remove(); } }
      SP.forEach((p, i) => { if (Math.hypot(D.x - p[0], D.y - p[1]) > 70 || seen.has(i)) return; seen.add(i); if (!i) { ok = 1; found(); return; } const k = pick1(['snail', 'frog', 'fly', 'bug']); SND.pop(); const q = el(S(p[0] - 30, p[1] - 80, 60, 0, RA.crit(k), '', 800), sc); anim(C[i], [{ transform: 'none' }, { transform: 'scale(1.1,.9)' }, { transform: 'none' }], 300); anim(q, [{ transform: 'translateY(30px) scale(.3)' }, { transform: 'translateY(-50px)' }, { transform: 'translateY(-30px)' }, { transform: 'translateY(-60px)', opacity: 0 }], 1600).onfinish = () => q.remove(); hint(sc, { snail: '是一隻蝸牛，不是同伴。', frog: '一隻青蛙跳出來打招呼！', fly: '一隻蝴蝶飛走了。', bug: '瓢蟲在葉子上散步。' }[k]); });
    }, sc);
    async function found() { SND.ok(); const N = 2 + rnd(3); for (let i = 0; i < N; i++) { const b = { sp: 'duck', baby: 1 }, q = el(S(pal[0] - 40, pal[1] - 70, 86, 0, animal(b), '', 810 + i), sc), tx = D.x + (D.x > 512 ? -1 : 1) * (80 + i * 74); anim(q, [{ transform: 'scale(.3)' }, { transform: `translate(${(tx - pal[0]) / 2}px,-70px)` }, { transform: `translate(${tx - pal[0]}px,${D.y - pal[1]}px)` }], 700, { fill: 'forwards' }); CRY.duck(1.2 + i * .1, i * .2); await nap(sc, 260); } puff(D.x, D.y - 60, HRT, 9, 130); hint(sc, `找到了！大家排成一排回家。`); await done(anim(n, [{ transform: 'none' }, { transform: 'translateY(-40px)' }, { transform: 'none' }, { transform: 'translateY(-40px)' }, { transform: 'none' }], 1300)); await nap(sc, 700); solved(a, `${nm(a)}找到同伴了，謝謝你帶路！`); }
    const mv = (x, y) => { tg = { x: clamp(x, 60, 964), y: clamp(y + 20, 290, 740) }; gh.remove(); }; drag($('.nzone', sc), { down: mv, move: mv });
  };
  /* 怕打雷:先輕輕抱著,再哼歌 */
  const LUL = [[262, 330, 392, 330, 349, 294, 262, 294, 330, 262], [392, 330, 262, 294, 349, 330, 294, 262, 330, 262], [330, 392, 440, 392, 330, 262, 294, 330, 294, 262]];
  FIX.thunder = (sc, a) => {
    sc.innerHTML = RA.BG.night() + `<div class="nzone"></div>${big(a, { nostat: 1 })}${plate(a)}<div class="thr"></div>`; back(sc); const box = $('.nan', sc), nin = $('.nin', sc), song = pick1(LUL); let hold = 0, on = 0, st = 0, i = 0, t = 0, sh = 1; nin.classList.add('pa-shutted'); hint(sc, `打雷了，${nm(a)}縮成一團。把手放在牠身上，輕輕抱著牠。`); const cur = cursor(sc, RA.TL.hand, 96), hug = el(`<div class="thg">${svg(200, 120, '<path d="M8 40 Q30 118 100 112 Q170 118 192 40 Q180 28 168 40 Q150 84 100 80 Q50 84 32 40 Q20 28 8 40Z" fill="#ffd9e0"/>' + decoPic('heart', '#f28a94', 100, 97, 1.7))}</div>`, sc), ring = $('.thr', sc);
    loop(dt => { dt *= SPD(); t += dt; nin.style.transform = `translateX(${Math.sin(t * 40) * 3 * sh}px) scale(${1 - .03 * sh})`; if (!st && on) { hold += dt; sh = Math.max(.35, 1 - hold * .3); hug.style.opacity = Math.min(1, hold); if ((hold * 2 | 0) !== ((hold - dt) * 2 | 0)) tone(90, .16, 'sine', 0, .12); if (hold > 2) { st = 1; hint(sc, '好一點了。跟著圓圈點一點，哼一首歌給牠聽。'); ring.style.display = 'block'; cur.off(); } } if (st === 1) { const b = t % 1.1 / 1.1; ring.style.setProperty('--s', (1.7 - b * .7).toFixed(2)); } if (sh > .3 && rnd(220) === 0) { anim(sc.appendChild(el('<div class="thf"></div>')), [{ opacity: 0 }, { opacity: .35 }, { opacity: 0 }], 500).onfinish = () => $$('.thf', sc).forEach(x => x.remove()); noise(1, .3, .06, 120); } }, sc);
    drag($('.nzone', sc), { down(x, y) { const [ax, ay] = nx(x, y); if (!st) { if (zoneOf(a, ax, ay)) { on = 1; cur.at(x, y); } return; } if (st === 1) hum(x, y); }, move(x, y) { if (on) cur.at(x, y); }, up() { on = 0; cur.off(); } });
    async function hum(x, y) { const b = t % 1.1 / 1.1, good = b > .72 || b < .18; tone(song[i], .55, 'sine', 0, .16); tone(song[i] * 2, .4, 'sine', 0, .03); if (good) { puff(x, y, STAR, 4, 60); tone(song[i] * 1.5, .5, 'sine', .04, .05); } fly(NOTE, x, y, [512 + rnd(260) - 130, 170], 1100, 40); i++; sh = Math.max(0, .35 - i * .04); if (i === 5) { hint(sc, '牠慢慢放鬆了……'); nin.classList.remove('pa-shutted'); } if (i >= song.length) { st = 2; ring.style.display = 'none'; nin.classList.add('pa-sleep'); hint(sc, `雨變小了，${nm(a)}在你身邊睡著了。`); $$('.rn', sc).forEach(e => e.remove()); await nap(sc, 2000); solved(a, `雨停了！${nm(a)}靠在你身邊。`); } }
  };
  /* 帽子卡住:轉到剛剛好的角度,再往上抬 */
  FIX.hat = (sc, a) => {
    const s = a.stat, h = RA.headOf(a), [hx, hy] = sx2(h[0] - 3, h[1] - 13), HN = { bucket: '水桶', pot: '花盆', basket: '籃子', straw: '草帽' }; let ang = 0, lift = 0, md = 0, ph = 0, free = 0, dn = 0, turn = 0;
    sc.innerHTML = RA.BG.near() + big(a, { nostat: 1, wear: {} }) + `<div class="hhat" style="left:${hx - 110}px;top:${hy - 130}px">${svg(220, 220, `<g transform="translate(110 130) scale(1.85)"><g class="hr">${RA.HATS[s.hat]}<path d="M0 -18 l-7 -9 h14Z" fill="#ffd24d" stroke-width="2"/></g></g>`)}</div><div class="nzone"></div>${plate(a)}`; back(sc); hint(sc, `${nm(a)}把${HN[s.hat]}卡在頭上了！繞著它畫圈轉一轉，找到鬆的地方。`);
    const H = $('.hhat', sc), hr = $('.hr', sc), nin = $('.nin', sc), box = $('.nan', sc), gh = ghost(sc, Array.from({ length: 13 }, (_, i) => [hx - 30 + Math.cos(i / 12 * 6.28) * 90, hy - 50 + Math.sin(i / 12 * 6.28) * 70])), diff = () => Math.abs((ang - s.fit + 540 * 3) % 360 - 180), draw = () => { hr.style.transform = `rotate(${Math.sin(ang / 57.3) * 24}deg) scaleX(${.86 + .14 * Math.cos(ang / 57.3)})`; H.style.transform = `translateY(${-lift}px)`; H.classList.toggle('ok', free > 0); };
    drag($('.nzone', sc), {
      down(x, y) { if (dn) return false; md = Math.atan2(y - hy + 30, x - hx); ph = 0; gh.remove(); }, move(x, y, dx, dy) {
        if (dn) return; if (free && (ph === 2 || dy < -3 && Math.abs(dy) > Math.abs(dx) * 1.3)) { ph = 2; lift = Math.max(0, lift - dy); draw(); if (lift > 110) { dn = 1; off(); } return; }
        const n = Math.atan2(y - hy + 30, x - hx); let d = (n - md) * 57.3; if (d > 180) d -= 360; if (d < -180) d += 360; md = n; ang += d; turn += Math.abs(d); if (turn > 26) { turn = 0; tone(220 + (180 - diff()) * 2, .05, 'triangle', 0, .1); } const was = free; free = diff() < 20 ? 1 : 0; if (free && !was) { SND.bell(); hint(sc, '喀！這裡鬆鬆的，快往上抬！'); } else if (!free && was) hint(sc, '又卡住了，再轉一點點。'); if (!free && dy < -14 && rnd(4) === 0) { lift = 26; draw(); wait(120).then(() => { lift = 0; draw(); }); } draw(); nin.style.transform = `rotate(${Math.sin(ang / 30) * 2}deg)`;
      }, up() { if (!dn) { lift = 0; draw(); } }
    }); draw();
    async function off() { tone(300, .25, 'sine', 0, .2, 1200); puff(hx, hy, STAR, 10, 150); H.style.transition = 'transform .6s ease-out'; H.style.transform = 'translate(180px,-420px) rotate(200deg)'; hint(sc, '啵！拿下來了！'); await react(box, a, 'dance'); if (s.hat === 'straw' || rnd(2)) { const id = pick1(['ribbon', 'flower', 'button']); hint(sc, `${HN[s.hat]}裡面還有${ITEM[id].n}！`); await getItem(sc, id, hx, hy); } solved(a, `${nm(a)}用力甩甩頭，好輕鬆！`); }
  };
  /* 不舒服:交給診所頁的獸醫(六個案例都在那裡) */
  FIX.vet = async (sc, a) => {
    sc.innerHTML = RA.BG.near() + big(a) + plate(a); back(sc); $('.nin', sc).classList.add('pa-shutted'); await nap(sc, 400); if (!(PAGE.clinic && PAGE.clinic.vet)) { a.stat = null; save(); return to('near', { id: a.id }); }
    const k = await talk(whoA(a), `${nm(a)}今天不太想動，看起來不舒服。帶牠去給獸醫看看吧。`, ['一起去看獸醫', '先陪陪牠']); if (k) return to('main');
    if (PAGE.clinic3d && PAGE.clinic.arrive) return go('clinic3d', { vet: a.id, back: 'ranch' });
    PAGE.clinic.vet({ sp: a.sp, name: nm(a), a, done: ok => returnVet(a.id, ok) });
  };
  // 用 id 找回同一隻動物。中途離開保留狀況，也不重複給愛心。
  function vetPatient(id) {
    const a = byId(id);
    return a && here(a) && a.stat?.k === 'vet' && STAT.vet.sp(a) ? { a, name: nm(a), sp: a.sp } : null;
  }
  function returnVet(id, ok) {
    const patient = vetPatient(id);
    if (!patient) return to('main');
    if (!ok) return to('near', { id, skip: 1 });
    solved(patient.a, `${patient.name}覺得好多了！`);
  }

  /* ==================== 七、小羊造型屋 ==================== */
  V.salon = (sc, g) => {
    const L = R().A.filter(x => x.sp === 'sheep' && here(x)), a = byId(g.id) || L[0]; if (!a) { V.main(sc); toast('現在沒有綿羊在牧場。'); return; }
    const X = 150, Y = 116, K = 600 / 160, N = RA.WP.length, sp0 = (x, y) => [(x - X) / K, (y - Y) / K], cut = {}; let md = 'snip', len = 0, col = 1, dk0 = 'bow', dc = '#f29a94', tm = 0, dirty = new Set(), hold = null, any = 0;
    const DC = ['#f29a94', '#ffd76a', '#fff', '#8fc6e8', '#b59ad8'], DKS = ['bow', 'flower', 'star', 'heart', 'button'];
    sc.innerHTML = RA.BG.room() + `<div class="nan" style="left:${X}px;top:${Y}px;width:600px"><div class="nin">${AN(a, { bare: 1 })}<svg class="nov" viewBox="0 0 160 130"><g fill="${PA_INK}">${RA.WP.map(() => '<circle/>').join('')}</g><g>${RA.WP.map(() => '<circle/>').join('')}</g><g fill="none" stroke-width="1.6" stroke-linecap="round">${RA.WP.map(() => '<path/>').join('')}</g><path class="hw" ${paO(2.6)}/><g class="wd" fill="none" ${paO(2.6)}></g></svg></div></div><div class="nzone" style="z-index:5"></div>
      <div class="rtb">${tool('snip', '剪刀', RA.TL.snip)}${tool('clipN', '細推剪', RA.TL.clipN)}${tool('clipW', '寬推剪', RA.TL.clipW)}${tool('spray', '染色', RA.TL.spray)}${tool('deco', '飾品', RA.TL.deco)}<button class="bt g wok">${zh('做好了')}</button></div><div class="wop panel"></div>${L.length > 1 ? `<button class="bt w s wnx">${zh('換一隻')}</button>` : ''}`; back(sc, a.stat ? 'main' : 'near', { id: a.id });
    const ov = $$('.nov g', sc), O = ov[0].children, C = ov[1].children, Q = ov[2].children, hw = $('.hw', sc), wd = $('.wd', sc), nin = $('.nin', sc), cur = cursor(sc, RA.TL.snip, 96), op = $('.wop', sc);
    const tuft = i => { const [x, y, r] = RA.wTuft(i, a.wl[i]), c = RA.WC[a.wc[i]]; O[i].setAttribute('cx', x); O[i].setAttribute('cy', y); O[i].setAttribute('r', r ? r + 1.9 : 0); C[i].setAttribute('cx', x); C[i].setAttribute('cy', y); C[i].setAttribute('r', r); C[i].setAttribute('fill', c); if (i % 3 === 0) { Q[i].setAttribute('d', r ? RA.curl(x, y, r * .9) : ''); Q[i].setAttribute('stroke', RA.dk(c, .22)); } };
    const head = () => { const k = a.wl.reduce((q, v) => q + v, 0) / N; hw.setAttribute('d', k < .12 ? '' : paFluff(120.5, 33, 8 + 3.5 * k, 5 + 2.5 * k, 6)); hw.setAttribute('fill', RA.WC[a.wc[N - 1]]); }, decos = () => { wd.innerHTML = RA.woolDeco(a.wd); };
    for (let i = 0; i < N; i++) tuft(i); head(); decos(); loop(() => { if (dirty.size) { dirty.forEach(tuft); dirty.clear(); head(); } }, sc); hint(sc, '手指剪到哪，毛就短到哪。先試試剪刀吧！');
    const opts = () => {      // 工具的選項:推剪留多長、染什麼色、放什麼飾品
      const isC = md === 'clipN' || md === 'clipW'; op.style.display = md === 'snip' ? 'none' : ''; if (isC) op.innerHTML = [0, .42, .78].map(v => `<button class="wo ${len === v ? 'on' : ''}" data-v="${v}">${svg(70, 50, `<path d="M6 42 H64" stroke-width="4"/>${[12, 24, 36, 48, 58].map(x => `<path d="M${x} 40 q-3 ${-6 - v * 18} 2 ${-9 - v * 30}" stroke-width="${v ? 7 : 4}"/>`).join('')}`)}<span>${zh({ 0: '剪光', .42: '短短的', .78: '長長的' }[v])}</span></button>`).join('');
      if (md === 'spray') op.innerHTML = RA.WC.map((c, i) => `<button class="wo c ${col === i ? 'on' : ''}" data-c="${i}"><i style="background:${c}"></i></button>`).join(''); if (md === 'deco') op.innerHTML = DKS.map(k => `<button class="wo c ${dk0 === k ? 'on' : ''}" data-d="${k}">${svg(50, 40, k === 'bow' ? `<g transform="translate(25 27) scale(.72)">${craftWear({ type: 'bow', c: [dc, '#fff'], pat: 'plain' })}</g>` : decoPic(k, dc, 25, 20, 1.9))}</button>`).join('') + '<u></u>' + DC.map(c => `<button class="wo c ${dc === c ? 'on' : ''}" data-dc="${c}"><i style="background:${c}"></i></button>`).join('');
      $$('.wo', op).forEach(b => tap(b, () => { SND.pop(); const d = b.dataset; if (d.v) len = +d.v; if (d.c) col = +d.c; if (d.d) dk0 = d.d; if (d.dc) dc = d.dc; opts(); }));
    };
    const pick = k => { md = k; $$('.rt', sc).forEach(b => b.classList.toggle('on', b.dataset.k === k)); cur.set(RA.TL[k]); opts(); hint(sc, { snip: '剪刀一次剪短一點點，可以慢慢修。', clipN: '細推剪適合畫線、剪圖案。', clipW: '寬推剪一下子就剪好一大片。', spray: '噴到哪，那裡的毛就變色。', deco: '點一下放飾品，拖著可以換地方，拖到外面就拿掉。' }[k]); }; pick('snip'); $$('.rt', sc).forEach(b => tap(b, () => { SND.pop(); pick(b.dataset.k); }));
    const drop = (x, y, c) => { if ($$('.wfl', sc).length > 12) return; const e = el(`<div class="wfl" style="left:${x - 16}px;top:${y - 14}px">${svg(34, 28, `<path d="${paFluff(17, 14, 11, 8, 7)}" fill="${RA.WC[c]}" stroke-width="2"/>`)}</div>`, sc), k = rnd(140) - 70; anim(e, [{ transform: 'none' }, { transform: `translate(${k}px,-24px)` }, { transform: `translate(${k * 1.5}px,${590 - y}px) rotate(160deg)`, offset: .75 }, { transform: `translate(${k * 1.5}px,${600 - y}px) rotate(160deg)`, opacity: 0 }], 1500 * KIT.fast, { easing: 'ease-in' }).onfinish = () => e.remove(); };
    function work(x, y) {
      const [ax, ay] = sp0(x, y); cur.at(x, y, md === 'snip' ? Math.sin(performance.now() / 60) * 10 : 0); if (md === 'deco') return; const t = performance.now(), slow = md === 'snip' ? 130 : 10; if (t - tm < slow) return; tm = t; const r = { snip: 8.5, clipN: 5.5, clipW: 13, spray: 8 }[md]; let n = 0, c0 = 0;
      for (let i = 0; i < N; i++) {
        const [wx, wy, wr] = RA.wTuft(i, Math.max(a.wl[i], .1)); if (Math.hypot(wx - ax, wy - ay) > r) continue; if (md === 'spray') { if (a.wl[i] > .04 && a.wc[i] !== col) { a.wc[i] = col; dirty.add(i); n++; } continue; }
        const v = md === 'snip' ? Math.max(0, a.wl[i] - .2 - Math.random() * .1) : Math.min(a.wl[i], len), d = a.wl[i] - v; if (d < .01) continue; cut[a.wc[i]] = (cut[a.wc[i]] || 0) + d; c0 = a.wc[i]; a.wl[i] = v < .05 ? 0 : +v.toFixed(2); dirty.add(i); n++;
      }
      if (!n) return; any = 1; if (md === 'spray') { noise(.12, 0, .08, 5200); puff(x, y, svg(24, 24, `<circle cx="12" cy="12" r="6" fill="${RA.WC[col]}" stroke-width="1.6"/>`), 2, 46); } else { md === 'snip' ? SND.snip() : tone(120, .06, 'sawtooth', 0, .04); drop(x, y, c0); const k = a.wd.length; a.wd = a.wd.filter(q => RA.WP.some((p, i) => a.wl[i] > .1 && Math.hypot(p[0] - q.x, p[1] - q.y) < 9)); if (k !== a.wd.length) decos(); if (rnd(60) === 0 && !nin.getAnimations().length) { cry(a); anim(nin, [{ transform: 'none' }, { transform: 'rotate(-1.5deg)' }, { transform: 'rotate(1.5deg)' }, { transform: 'none' }], 500); } } save();
    }
    drag($('.nzone', sc), {
      down(x, y) { if (md === 'deco') { const [ax, ay] = sp0(x, y); hold = a.wd.find(d => Math.hypot(d.x - ax, d.y - ay) < 9); if (!hold && RA.WP.some(p => Math.hypot(p[0] - ax, p[1] - ay) < 11)) { if (a.wd.length >= 12) a.wd.shift(); a.wd.push(hold = { k: dk0, c: dc, x: ax, y: ay }); SND.pop(); any = 1; } if (!hold) return false; decos(); return; } work(x, y); },
      move(x, y) { if (md === 'deco') { [hold.x, hold.y] = sp0(x, y); decos(); return; } work(x, y); }, up() { cur.off(); if (hold) { if (!RA.WP.some(p => Math.hypot(p[0] - hold.x, p[1] - hold.y) < 14)) { a.wd = a.wd.filter(d => d !== hold); SND.pull(); } else { hold.x = +hold.x.toFixed(1); hold.y = +hold.y.toFixed(1); } hold = null; decos(); save(); } }
    });
    if (L.length > 1) tap($('.wnx', sc), () => { pay(0); SND.pop(); to('salon', { id: L[(L.indexOf(a) + 1) % L.length].id }); });
    async function pay(show) { const B = cutBalls(cut), n = Object.values(B).reduce((s, v) => s + v, 0); Object.keys(cut).forEach(k => delete cut[k]); if (n) give('wool', n); if (!show) return n; let i = 0; for (const c in B) for (let j = 0; j < Math.min(3, B[c]); j++) { fly(svg(60, 50, `<path d="${paFluff(30, 25, 20, 14, 9)}" fill="${RA.WC[c]}"/>`), 380 + i * 40, 600, $('.tb .bag', sc) || [900, 32], 900, 78); i++; await nap(sc, 140); } return n; }
    tap($('.wok', sc), async () => {
      if ($('.wok', sc).disabled) return; $('.wok', sc).disabled = true; $$('.rtb,.wop', sc).forEach(e => { e.style.visibility = 'hidden'; }); const n = await pay(1), av = a.wl.reduce((q, v) => q + v, 0) / N, cs = new Set(a.wc.filter((_, i) => a.wl[i] > .04)).size, half = Math.abs(a.wl.filter((_, i) => RA.WP[i][0] < 68).reduce((q, v) => q + v, 0) - a.wl.filter((_, i) => RA.WP[i][0] >= 68).reduce((q, v) => q + v, 0)) / N;
      hint(sc, n ? `收到 ${n} 團羊毛，可以拿去做手工。` : '照照鏡子！'); SND.ok(); await react(nin.parentElement, a, a.per === 'shy' ? 'look' : 'dance'); if (any) { const nw = love(a, 'style'); if (nw) puff(560, 240, HRT, 8, 160); } save();
      const say0 = !any ? `${nm(a)}照了照鏡子，很滿意。` : a.wd.length > 4 ? `好華麗！${nm(a)}像要去參加舞會。` : cs > 3 ? `彩虹${nm(a)}！大家一定會一直看牠。` : half > .22 ? '一邊長一邊短，好特別的造型！' : av < .12 ? `剪得好短，${nm(a)}覺得好涼快！` : av < .5 ? '短短的好清爽，跑起來一定很輕。' : cs > 1 ? '這個顏色搭得真好看！' : '圓滾滾的，好想抱一下！'; await talk(eelWho('happy'), say0); to('main', { go: a.id });
    });
  };

  /* ==================== 八、把戲、表演、合唱團 ==================== */
  // 同一個把戲,每種動物做起來不一樣。lv 1 = 還不熟,做一半會跌倒;3 = 會多一點花樣
  async function doTrick(e, a, k, lv = 2) {
    const sp = a.sp, big0 = sp === 'dairy' || sp === 'beef', bird = BIRD[sp], ms = big0 ? 1.5 : sp === 'duck' || sp === 'chicken' ? .8 : 1, t = s => ({ transform: s }), Z = t('none'); let K, d = 1000;
    if (lv < 2) { K = { spin: [Z, t('scaleX(-1)'), t('scaleX(-1) rotate(-20deg)'), t('scaleX(-1) translateY(6px) rotate(-26deg)'), t('scaleX(1)')], jump: [Z, t('scale(1.06,.86)'), t('translateY(-24px)'), t('rotate(12deg)'), Z], sit: [Z, t('rotate(-10deg)'), t('rotate(14deg) translateY(8px)'), Z], wig: [Z, t('translateX(24px) rotate(6deg)'), t('translateX(-10px) rotate(-12deg)'), Z], roll: [Z, t('rotate(60deg)'), t('rotate(76deg)'), t('rotate(20deg)'), Z] }[k]; cry(a); const b = boxOf(e); await done(anim(e, K, 1200)); puff(b.x + b.w / 2, b.y + b.h * .9, DUST, 4, 60); return; }
    if (k === 'spin') { const n = big0 ? 1 : bird ? 3 : 2, up = sp === 'chicken' ? -50 : sp === 'goat' ? -14 : 0; K = [Z]; for (let i = 0; i < n; i++) K.push(t(`translateY(${up}px) scaleX(-1) ${sp === 'goat' ? 'rotate(-24deg)' : ''}`), t(`translateY(${up}px) scaleX(1) ${sp === 'goat' ? 'rotate(-24deg)' : ''}`)); K.push(Z); d = 520 * n * (big0 ? 2 : 1); }
    if (k === 'jump') K = sp === 'goat' ? [Z, t('scale(1.06,.84)'), t('translateY(-170px) rotate(-180deg)'), t('translateY(0) rotate(-360deg)'), t('scale(1.05,.9) rotate(-360deg)'), t('rotate(-360deg)')] : big0 ? [Z, t('scale(1.05,.9)'), t('translateY(-36px)'), t('scale(1.08,.86)'), t('translateX(6px)'), t('translateX(-6px)'), Z] : bird ? [Z, t('translateY(-90px) rotate(-8deg)'), t('translateY(-120px) rotate(8deg)'), t('translateY(-90px) rotate(-8deg)'), t('translateY(-50px)'), Z] : sp === 'pig' ? [Z, t('scale(1.1,.8)'), t('translateY(-70px)'), t('scale(1.14,.76)'), t('translateY(-30px)'), Z] : [Z, t('scale(1.05,.86)'), t('translateY(-130px)'), t('scale(1.05,.9)'), t('translateY(-60px)'), Z];
    if (k === 'sit') { K = bird ? [Z, t('scale(1.08,.8)'), t('scale(1.08,.8)'), t('scale(1.08,.8) rotate(6deg)'), Z] : big0 ? [Z, t('rotate(-12deg)'), t('rotate(-22deg) translateY(10px)'), t('rotate(-22deg) translateY(10px)'), Z] : [Z, t('rotate(-28deg) translateY(12px)'), t('rotate(-28deg) translateY(12px)'), t('rotate(-24deg) translateY(12px)'), t('rotate(-28deg) translateY(12px)'), Z]; d = 1400; }
    if (k === 'wig') { const q = sp === 'duck' ? 9 : big0 ? 4 : 7; K = [Z, ...[1, -1, 1, -1, 1, -1].map(s => t(`translateX(${s * 16}px) rotate(${s * q}deg)`)), Z]; d = big0 ? 1300 : 900; }
    if (k === 'roll') K = big0 ? [Z, t('rotate(80deg) translateX(20px)'), t('rotate(86deg) translateX(20px)'), t('rotate(80deg)'), Z] : sp === 'pig' ? [Z, t('translateX(110px) rotate(360deg)'), t('translateX(-90px) rotate(-360deg)'), t('rotate(0deg)')] : sp === 'sheep' ? [Z, t('translate(60px,-50px) rotate(180deg)'), t('translateX(120px) rotate(360deg)'), t('translate(60px,-40px) rotate(180deg)'), Z] : [Z, t('translateX(90px) rotate(360deg)'), t('translateX(90px) rotate(360deg)'), Z];
    if (k === 'roll') d = 1500; cry(a); const m = { spin: [500, 900], jump: [300, 1100], sit: [500, 300], wig: [600, 700], roll: [260, 520] }[k]; tone(m[0], .3, 'sine', .05, .07, m[1]); await done(anim(e, K, d * ms)); if (lv >= 3) { const b = boxOf(e); puff(b.x + b.w * .6, b.y + b.h * .3, STAR, 6, 100); }
  }
  V.trick = (sc, g) => {
    const a = byId(g.id); let P0 = [], busy = 0, t0 = 0, press = 0, tail = null; sc.innerHTML = RA.BG.near() + `<svg class="gln" viewBox="0 0 1024 768"><path fill="none" stroke="#ffc84d" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/></svg><div class="nzone" style="z-index:6"></div>${big(a)}${plate(a)}<div class="rtb tkc"></div>`; back(sc, 'near', { id: a.id }); const nin = $('.nin', sc), ln = $('.gln path', sc);
    const cards = () => { $('.tkc', sc).innerHTML = TK.map(k => `<div class="gc ${(a.tr[k] || 0) >= 2 ? 'on' : ''}" data-k="${k}"><span class="rti">${RA.gst(k)}</span><span class="rtt">${zh(TRK[k])}</span></div>`).join(''); }; cards(); hint(sc, '用手指畫出下面的手勢，教牠做動作。同一個多做幾次就會變熟練！');
    const go1 = async k => { if (busy) return; if (!k) { hint(sc, '牠歪著頭看你。畫大一點、慢一點試試看。'); react(nin.parentElement, a, 'look'); return; } busy = 1; const lv = a.tr[k] = Math.min(3, (a.tr[k] || 0) + 1); save(); const c = $(`.gc[data-k=${k}]`, sc); c.classList.add('hit'); await doTrick(nin, a, k, lv); cards(); hint(sc, lv === 1 ? `差一點點！${nm(a)}還想再試一次${TRK[k]}。` : lv === 2 ? `${nm(a)}學會${TRK[k]}了！` : pick1([`${TRK[k]}！好厲害！`, `${nm(a)}越做越好了！`, '跟其他動物做起來不一樣呢！'])); if (lv === 2) { SND.ok(); await react(nin.parentElement, a, 'hop'); gain(sc, a, 'trick', '', 512, 340); } busy = 0; if (a.up.length) { await nap(sc, 1000); to('up', { id: a.id }); } };
    drag($('.nzone', sc), { down(x, y) { if (busy) return false; P0 = [[x, y, performance.now()]]; t0 = 0; press = 1; ln.setAttribute('d', `M${x} ${y}`); }, move(x, y) { if (!press) return; P0.push([x, y, performance.now()]); ln.setAttribute('d', 'M' + P0.map(p => `${p[0].toFixed()} ${p[1].toFixed()}`).join('L')); }, up(x, y) { if (!press) return; press = 0; P0.push([x, y, performance.now()]); anim(ln, [{ opacity: .8 }, { opacity: 0 }], 300).onfinish = () => { if (!press) ln.setAttribute('d', ''); }; go1(gest(P0)); } });
    loop(dt => { if (!press) return; t0 += dt; const w = P0.length > 1 ? Math.max(...P0.map(p => Math.hypot(p[0] - P0[0][0], p[1] - P0[0][1]))) : 0; if (w < 18 && t0 > .75) { press = 0; ln.setAttribute('d', ''); go1('roll'); } }, sc);
  };
  V.stage = async sc => { V.main(sc); const i = await choose(Estate.label('ranch','show','動物表演團')+'要做什麼？', [{ pic: RA.TL.trick, t: '把戲表演', sub: '排動作，上台表演' }, { pic: RA.TL.song, t: '動物合唱團', sub: '排叫聲，變成一首歌' }]); if (!sc.isConnected) return; if (i === 0) to('cast'); if (i === 1) to('song'); };
  V.cast = async sc => {      // 選表演的動物:會把戲的才能上台;4 顆心的可以當主角
    const L = R().A.filter(a => here(a) && TK.some(k => (a.tr[k] || 0) >= 2)).sort((a, b) => b.hp - a.hp); if (!L.length) { V.main(sc); await nap(sc, 50); await talk(eelWho(), '還沒有動物會把戲。跟一隻動物有 3 顆心，就可以教牠把戲。教會一個，就能上台了！'); return; }
    const S0 = new Set([L[0].id]); sc.innerHTML = RA.BG.show(0) + `<div class="cst">${L.slice(0, 8).map(a => `<button class="cc ${S0.has(a.id) ? 'on' : ''}" data-id="${a.id}"><div>${AN(a, { nostat: 1 })}</div><b>${zh(nm(a))}</b>${hOf(a) >= 4 ? `<i>${STAR}</i>` : ''}</button>`).join('')}</div><div class="ubt">${btn('就是牠們', 'g ok')}</div>`; back(sc); hint(sc, L.some(a => hOf(a) >= 4) ? '選 1 到 3 隻上台。有星星的可以當主角。' : '選 1 到 3 隻上台。');
    $$('.cc', sc).forEach(b => tap(b, () => { const id = b.dataset.id; SND.pop(); if (S0.has(id)) { if (S0.size > 1) S0.delete(id); } else { if (S0.size >= 3) S0.delete([...S0][0]); S0.add(id); } $$('.cc', sc).forEach(x => x.classList.toggle('on', S0.has(x.dataset.id))); })); tap($('.ok', sc), () => { SND.ok(); to('show', { ids: [...S0] }); });
  };
  const TUNE = [['遊行', [[523, 0, 659, 784, 0, 659, 523, 0], [587, 0, 698, 880, 0, 698, 587, 0]], 'square', .36], ['圓舞曲', [[392, 659, 659, 440, 698, 698], [349, 587, 587, 392, 659, 659]], 'sine', .34], ['搖滾', [[220, 220, 330, 220, 392, 330, 220, 294], [262, 262, 392, 262, 440, 392, 262, 330]], 'sawtooth', .24]];
  const LINK = [[['jump', 'roll'], '翻滾跳！'], [['sit', 'jump'], '火箭發射！'], [['wig', 'spin'], '旋風舞！'], [['spin', 'spin'], '大陀螺！'], [['roll', 'wig'], '毛毛蟲舞！'], [['spin', 'sit'], '優雅謝幕！']];
  V.show = (sc, g) => {
    const L = g.ids.map(byId).filter(Boolean), q = R().show = R().show || { m: 0, d: 0, mv: [] }; let on = 0; const aud = shuf(NPC_IDS).slice(0, 6), fav = aud.map(() => pick1(TK)), know = TK.filter(k => L.some(a => (a.tr[k] || 0) >= 2)); q.mv = q.mv.filter(k => know.includes(k));
    sc.innerHTML = `<div class="sbg">${RA.BG.show(q.d)}</div>${L.map((a, i) => { const w = AN_W[a.sp] * 1.75, x = 512 + (i ? (i === 1 ? -270 : 270) : 0); return `<div class="nan sac" style="left:${x - w / 2}px;top:${(i ? 540 : 566) - w * .79}px;width:${w}px"><div class="nin">${AN(a, { nostat: 1 })}</div></div>`; }).join('')}<div class="saud">${aud.map((id, i) => `<div class="sau" style="left:${20 + i * 150}px">${npc(id, { wear: T.wear[id] })}</div>`).join('')}<div class="sau e" style="left:926px">${eel()}</div></div><div class="spn panel"></div>`; back(sc, 'cast');
    sc.classList.add('sset'); const A = $$('.sac .nin', sc), pn = $('.spn', sc);
    const draw = () => { pn.innerHTML = `<div class="ssl">${[0, 1, 2, 3, 4, 5].map(i => `<button class="ss ${q.mv[i] ? 'on' : ''}" data-i="${i}" aria-label="第 ${i + 1} 個動作">${q.mv[i] ? RA.gst(q.mv[i]) : `<em>${i + 1}</em>`}</button>`).join('')}${btn('開始表演', 'g go')}</div><div class="ssl">${know.map(k => `<button class="sm" data-k="${k}">${RA.gst(k)}<span>${zh(TRK[k])}</span></button>`).join('')}</div><div class="ssl">${TUNE.map((t, i) => `<button class="bt s ${q.m === i ? '' : 'w'} mu1" data-i="${i}">${zh(t[0])}</button>`).join('')}<u></u>${['星空', '花園', '氣球'].map((t, i) => `<button class="bt s ${q.d === i ? '' : 'w'} de1" data-i="${i}">${zh(t)}</button>`).join('')}</div>`;
      $$('.sm', pn).forEach(b => tap(b, () => { if (q.mv.length >= 6) return SND.no(); SND.pop(); q.mv.push(b.dataset.k); save(); draw(); A.forEach((e, i) => { if (!e.getAnimations().length) doTrick(e, L[i], b.dataset.k, 2); }); })); $$('.ss', pn).forEach(b => tap(b, () => { if (q.mv[+b.dataset.i]) { SND.pop(); q.mv.splice(+b.dataset.i, 1); save(); draw(); } }));
      $$('.mu1', pn).forEach(b => tap(b, () => { q.m = +b.dataset.i; save(); draw(); TUNE[q.m][1][0].forEach((f, i) => f && tone(f, .2, TUNE[q.m][2], i * TUNE[q.m][3] * .8, .06)); })); $$('.de1', pn).forEach(b => tap(b, () => { SND.pop(); q.d = +b.dataset.i; save(); $('.sbg', sc).innerHTML = RA.BG.show(q.d); draw(); })); const go1 = $('.go', pn); go1.classList.toggle('off', q.mv.length < 4); tap(go1, () => { if (q.mv.length < 4) { SND.no(); toast('先排 4 到 6 個動作。'); return; } play(); });
    }; draw(); hint(sc, '點下面的動作，排成一場表演。要排 4 到 6 個。');
    const pop1 = (t, c = '') => { const e = el(`<div class="spop ${c}">${zh(t)}</div>`, sc); anim(e, [{ transform: 'translateX(-50%) scale(.3)', opacity: 0 }, { transform: 'translateX(-50%) scale(1.15)', opacity: 1, offset: .2 }, { transform: 'translateX(-50%)', opacity: 1, offset: .8 }, { transform: 'translateX(-50%) translateY(-30px)', opacity: 0 }], 1500).onfinish = () => e.remove(); };
    const cheer = (i, md) => { const e = $$('.sau', sc)[i]; if (!e) return; if (i < 6) e.innerHTML = npc(aud[i], { mood: md, arm: md === 'ok' ? 'down' : 'up', wear: T.wear[aud[i]] }); anim(e, [{ transform: 'none' }, { transform: `translateY(${md === 'ok' ? 0 : -34}px)` }, { transform: 'none' }], 420); };
    async function play() {
      on = 1; SND.bell(); pn.remove(); const h0 = $('.rhint', sc); if (h0) h0.remove(); $('.saud', sc).classList.add('up'); sc.classList.remove('sset'); let bt = 0, n = 0; const [, bars, wv, sp] = TUNE[q.m]; loop(dt => { if (!on) return; bt -= dt * (KIT.fast > 1 ? 4 : 1); if (bt < 0) { bt = sp; const b = bars[(n / bars[0].length | 0) % 2], f = b[n % b.length]; if (f) tone(f, sp * 1.3, wv, 0, wv === 'sine' ? .07 : .03); if (n % (q.m === 1 ? 3 : 4) === 0) { tone(90, .12, 'sine', 0, .14); $$('.sau', sc).forEach((e, i) => { if (!e.getAnimations().length) anim(e, [{ transform: 'none' }, { transform: 'translateY(-7px)' }, { transform: 'none' }], 300); }); } n++; } }, sc);
      $('.sbg', sc).insertAdjacentHTML('beforeend', '<div class="spot"></div>'); cheer(6, 'happy'); await nap(sc, 700); const odd = 1 + rnd(q.mv.length - 1);
      for (let i = 0; i < q.mv.length; i++) {
        const k = q.mv[i], lk = i && LINK.find(l => l[0][0] === q.mv[i - 1] && l[0][1] === k); if (i === odd) await improv(); aud.forEach((_, j) => { if (fav[j] === k) { cheer(j, 'happy'); const b = boxOf($$('.sau', sc)[j]); puff(b.x + 50, b.y + 10, HRT, 2, 50); } }); if (lk) { pop1(lk[1]); SND.ok(); }
        await Promise.all(A.map(async (e, j) => { await nap(sc, j * 180); await doTrick(e, L[j], k, lk ? 3 : Math.max(1, L[j].tr[k] || 1)); })); await nap(sc, 160); aud.forEach((_, j) => { if (fav[j] === k) cheer(j, 'ok'); });
      }
      const star = L.findIndex(a => hOf(a) >= 4); if (star >= 0) { pop1(`${nm(L[star])}的大絕招！`); await nap(sc, 500); const e = A[star]; await done(anim(e, { goat: [0, -360, -720], pig: [0, 720, 1080], duck: [0, -20, 20, -20, 20, 0], chicken: [0, 360, 720], turkey: [0, 14, -14, 14, 0], dairy: [0, -30, 0, -30, 0], beef: [0, -30, 0, -30, 0], sheep: [0, 360, 720, 1080] }[L[star].sp].map((r, i, Q) => ({ transform: `translateY(${i && i < Q.length - 1 ? -190 : 0}px) rotate(${r}deg)` })), 1700)); cry(L[star]); }
      on = 0; SND.ok(); for (let i = 0; i < 7; i++) cheer(i, 'happy'); for (let i = 0; i < 12; i++) { const c = el(`<div class="fly" style="left:${100 + rnd(820)}px;top:700px;width:44px;height:44px">${[FLW, STAR, HRT][i % 3]}</div>`, sc); anim(c, [{ transform: 'none' }, { transform: `translate(${rnd(160) - 80}px,-420px) rotate(200deg)` }, { transform: `translate(${rnd(240) - 120}px,-150px) rotate(400deg)`, opacity: .9 }], 1500 + rnd(700)).onfinish = () => c.remove(); }
      await Promise.all(A.map(e => done(anim(e, [{ transform: 'none' }, { transform: 'rotate(16deg)' }, { transform: 'rotate(16deg)' }, { transform: 'none' }], 1400)))); let nw = 0; L.forEach((a, i) => { if (love(a, 'show')) { nw = 1; const b = boxOf(A[i]); puff(b.x + b.w / 2, b.y, HRT, 5, 80); } L.forEach(b => { if (b !== a && a.id < b.id) meet(a, b); }); });
      const f = aud[rnd(6)]; await talk(who(f, 'happy'), pick1(['太好看了！我還想再看一次！', `我最喜歡${TRK[fav[aud.indexOf(f)]]}的時候！`, '哇！牠們是怎麼學會的？', '我要跟大家說，今天的表演好精彩！'])); if (nw) { const id = pick1(MATS); hint(sc, `大家丟了${ITEM[id].n}上台！`); await getItem(sc, id, 512, 560); } to('main', { go: L[0].id });
    }
    async function improv() {      // 每場會有一次意外,看那隻的個性
      const j = rnd(L.length), a = L[j], e = A[j], bx = e.parentElement; const t = { sleepy: '睡著了！', greedy: '把花吃掉了！', shy: '害羞地躲了一下！', play: '自己多加了一招！', clingy: '跑去跟觀眾撒嬌！', clean: '先把毛整理好！' }[a.per]; pop1(`${nm(a)}${t}`, 'lo'); cheer(rnd(6), 'wow'); cheer(rnd(6), 'happy');
      if (a.per === 'greedy') { const f = el(`<div class="fly" style="left:480px;top:680px;width:60px;height:60px">${FLW}</div>`, sc), b = boxOf(e); await done(anim(f, [{ transform: 'none' }, { transform: `translate(${b.x + b.w * .7 - 480}px,${b.y - 760}px)` }, { transform: `translate(${b.x + b.w * .8 - 480}px,${b.y + b.h * .3 - 680}px)` }], 700)); f.remove(); }
      if (a.per === 'play') return doTrick(e, a, pick1(TK), 3); await react(bx, a, { sleepy: 'sleepy', greedy: 'eat', shy: 'shy', clingy: 'purr', clean: 'sneeze' }[a.per]);
    }
  };

  /* ---- 合唱團:每隻動物的叫聲放在哪一格,就唱哪個音 ---- */
  const FQ = [523, 440, 392, 330, 294, 262];
  V.song = (sc, g) => {
    const L = R().A.filter(here).slice(0, 7), GX = 214, GY = 176, DX = 98, DY = 58; let N = (g.song ? g.song.n : []).map(o => ({ ...o })).filter(o => L.some(a => a.id === o.id)), on = 0; const sgn = a => { const m = RA.mouthOf(a); return AN(a, { nostat: 1, ov: `<g class="mo"><ellipse cx="${m[0] - 4}" cy="${m[1] + 6}" rx="6" ry="7" fill="#c8504e" stroke-width="2.5"/></g>` }); };
    sc.innerHTML = RA.BG.song() + `<div class="sgd">${svg(820, 380, FQ.map((_, i) => `<path d="M14 ${30 + i * DY} H806" stroke="#d9b98a" stroke-width="3"/>`).join('') + Array.from({ length: 8 }, (_, i) => `<rect x="${22 + i * DX}" y="6" width="90" height="340" rx="16" fill="#fff" opacity="${i % 2 ? .35 : .65}" stroke="none"/>`).join(''))}</div><div class="sln"></div><div class="stk"></div><div class="str">${L.map((a, i) => `<div class="sct" data-id="${a.id}" style="left:${30 + i * 118}px"><div class="rin">${sgn(a)}</div><b>${zh(nm(a))}</b></div>`).join('')}</div><div class="sbt"><button class="bt g pl">${ICN.next}<span>${zh('唱')}</span></button><button class="bt w s sv">${zh('存歌')}</button><button class="bt w s cl">${zh('清掉')}</button></div>`; back(sc); hint(sc, '把動物拖到格子裡。越上面，聲音越高！');
    const stk = $('.stk', sc), pos = o => [GX + o.b * DX, GY + o.p * DY], sing = (o, a) => { tone(FQ[o.p], .32, 'triangle', 0, .11); CRY[a.sp](FQ[o.p] / 392 * a.pit * (a.sp === 'dairy' || a.sp === 'beef' ? 1.5 : 1)); };
    const draw = () => { stk.innerHTML = ''; N.forEach(o => { const a = byId(o.id), [x, y] = pos(o), e = el(`<div class="snt" style="left:${x - 42}px;top:${y - 46}px"><div class="rin">${sgn(a)}</div></div>`, stk); o.e = e; grab(e, a, o); }); $('.rnk', sc) && $('.rnk', sc).remove(); };
    function grab(e, a, o) { let c; drag(e, { down(x, y) { if (on) return false; c = el(`<div class="snt drag" style="left:${x - 42}px;top:${y - 60}px">${sgn(a)}</div>`, sc); if (o) e.style.opacity = .2; cry(a); }, move(x, y) { c.style.left = x - 42 + 'px'; c.style.top = y - 60 + 'px'; const b = Math.round((x - GX) / DX), p = Math.round((y - 20 - GY) / DY), ok = b >= 0 && b < 8 && p >= -0 && p < 6; c.classList.toggle('in', ok); }, up(x, y, mv) { c.remove(); if (o && mv < 8) { e.style.opacity = 1; sing(o, a); hop(e); return; } if (o) N = N.filter(q => q !== o); const b = Math.round((x - GX) / DX), p = Math.round((y - 20 - GY) / DY); if (b >= 0 && b < 8 && p >= 0 && p < 6) { N = N.filter(q => !(q.b === b && q.p === p)); const n = { id: a.id, b, p }; N.push(n); sing(n, a); } draw(); } }); }
    const hop = e => { const r = $('.rin', e); r.classList.add('sing'); anim(r, [{ transform: 'none' }, { transform: 'translateY(-22px) rotate(-6deg)' }, { transform: 'none' }], 320); const b = boxOf(e); puff(b.x + 70, b.y, NOTE, 1, 30); wait(300).then(() => r.classList.remove('sing')); };
    $$('.sct', sc).forEach(e => grab(e, byId(e.dataset.id))); draw();
    const play = async () => { if (on) return; if (!N.length) { SND.no(); toast('先拖一隻動物到格子裡。'); return; } on = 1; const ln = $('.sln', sc); ln.style.display = 'block'; for (let r = 0; r < 2; r++) for (let b = 0; b < 8; b++) { ln.style.transform = `translateX(${b * DX}px)`; tone(b % 4 ? 1200 : 1600, .03, 'square', 0, .02); if (b % 2 === 0) tone(98, .1, 'sine', 0, .1); N.filter(o => o.b === b).forEach(o => { const a = byId(o.id); sing(o, a); hop(o.e); const s = $(`.sct[data-id=${o.id}]`, sc); if (s) hop(s); }); await nap(sc, 340); } ln.style.display = 'none'; on = 0; if (N.length >= 4) { const nw = [...new Set(N.map(o => o.id))].map(byId).filter(a => love(a, 'special', 'song')); if (nw.length) { SND.heart(); nw.forEach(a => { const s = $(`.sct[data-id=${a.id}]`, sc), b = boxOf(s); puff(b.x + 50, b.y, HRT, 4, 50); }); } hint(sc, pick1(['好好聽！換個位置，又是另一首歌。', '花園鰻也跟著搖來搖去！', '低低的聲音放下面，會更好聽。'])); } };
    tap($('.pl', sc), play); tap($('.cl', sc), () => { if (on) return; SND.pop(); N = []; draw(); }); tap($('.sv', sc), async () => { if (on) return; if (!N.length) { SND.no(); toast('還沒有音符可以存。'); return; } const r = R(), t = await askName('這首歌叫什麼名字？', pick1(['搖搖歌', '早安曲', '草地歌', '泥巴歌', '月亮歌']), ['搖搖歌', '早安曲', '草地歌', '泥巴歌', '月亮歌', '吃飯歌']); r.songs.unshift({ t, n: N.map(o => ({ id: o.id, b: o.b, p: o.p })) }); r.songs = r.songs.slice(0, 4); save(); list(); SND.ok(); });
    const list = () => { $$('.sls', sc).forEach(e => e.remove()); if (!R().songs.length) return; const e = el(`<div class="sls">${R().songs.map((s, i) => `<button class="bt w s" data-i="${i}">${zh(s.t)}</button>`).join('')}</div>`, sc); $$('button', e).forEach(b => tap(b, () => { if (on) return; N = R().songs[+b.dataset.i].n.filter(o => L.some(a => a.id === o.id)).map(o => ({ ...o })); draw(); play(); })); }; list();
  };

  /* ==================== 九、特殊互動 ==================== */
  /* 牛幫花園鰻舔毛:她拖著鰻的頭,舌頭從哪邊舔過去,那幾撮毛就往哪邊倒 */
  V.cow = (sc, g) => {
    const a = byId(g.id), old = R().hair, H0 = old ? old.a.slice() : Array.from({ length: 13 }, (_, i) => 165 - i * 12), c = a.sp === 'dairy' ? RA.dk((SKIN.dairy[a.skin] || {})['#4e4540'] || '#6e5a4c', 0) : RA.dk(RA.fur(a), .12), CW = 560, m = RA.mouthOf(a), M = [10 + m[0] * CW / 160, 216 + (m[1] + 3) * CW / 160], E0 = { x: 800, y: 520 }; let grow = old ? 1 : 0, vx = 0, vy = 0, t = 0, licks = 0, held = 0, ready = 0;
    sc.innerHTML = RA.BG.near() + `<div class="nzone"></div><div class="nan" style="left:10px;top:216px;width:${CW}px"><div class="nin">${AN(a)}</div></div><svg class="tng" viewBox="0 0 1024 768"><path class="o" fill="none" stroke="${INK}" stroke-width="44" stroke-linecap="round"/><path class="i" fill="none" stroke="#f58f9a" stroke-width="36" stroke-linecap="round"/></svg><div class="ceel" style="width:180px;height:324px">${eelPic(T.eel, { wear: {}, hair: RA.hair({ a: H0, c }) })}</div><div class="ubt"><button class="bt g hok" style="visibility:hidden">${zh('就要這個髮型')}</button></div>`; back(sc, 'near', { id: a.id }); hint(sc, KNOW.dairy); nap(sc, 4200).then(() => hint(sc, '拖著花園鰻靠近牛的舌頭，換不同方向試試看！'));
    const e = $('.ceel', sc), G = $$('g g > g', e).slice(-13), to1 = $('.tng .o', sc), ti = $('.tng .i', sc), sty = () => G.forEach((q, i) => { const b = q.dataset.b || (q.dataset.b = q.getAttribute('transform').split(')')[0] + ')'); q.setAttribute('transform', `${b} rotate(${Math.round(H0[i])}) scale(${grow})`); }); sty();
    drag($('.nzone', sc), { down(x, y) { held = 1; E0.tx = x; E0.ty = y; }, move(x, y) { E0.tx = x; E0.ty = y; }, up() { held = 0; } }); E0.tx = E0.x; E0.ty = E0.y - 90;
    loop(dt => {
      t += dt; const px = E0.x, py = E0.y; E0.x += (clamp(E0.tx, 430, 950) - E0.x) * Math.min(1, dt * 12); E0.y += (clamp(E0.ty + 90, 330, 700) - E0.y) * Math.min(1, dt * 12); vx = vx * .6 + (E0.x - px) * .4; vy = vy * .6 + (E0.y - py) * .4; e.style.transform = `translate(${E0.x - 90}px,${E0.y - 126}px)`;
      const hx = E0.x, hy = E0.y - 100, d = Math.hypot(hx - M[0], hy - M[1]), near = d < 250, ph = Math.sin(t * 7), L = near ? 1 : .2 + .12 * ph, tx = near ? hx - 10 + Math.cos(t * 3.1) * 26 : M[0] + 26, ty = near ? hy + 8 - ph * 34 : M[1] + 18, X = M[0] + (tx - M[0]) * L, Y = M[1] + (ty - M[1]) * L, p = `M${M[0] - 8} ${M[1]} Q${(M[0] + X) / 2} ${(M[1] + Y) / 2 + 40 * L} ${X} ${Y}`; to1.setAttribute('d', p); ti.setAttribute('d', p); const nk = $('.pa-neck', sc); if (nk) nk.style.transform = `rotate(calc(var(--up) + ${clamp((hy - M[1]) / 12, -14, 22)}deg))`;
      if (!near) return; if (grow < 1) grow = Math.min(1, grow + dt * .5); const lx = -vx * 3, ly = -vy * 3 - Math.max(0, Math.cos(t * 7)) * 2.2, w = Math.hypot(lx, ly); if (w > .8) { const ang = Math.atan2(ly, lx) * 57.3 + 12; H0.forEach((h, i) => { const u = Math.abs((i - 6) * 11 - (X - hx) * 1.1), k = Math.max(0, 1 - u / 60) * Math.min(1, w / 7) * dt * 7; if (k > 0) H0[i] = h + ((ang + (i % 3 - 1) * 9 - h + 540) % 360 - 180) * Math.min(1, k); }); sty(); }
      const n = t * 7 / 6.28 | 0; if (n !== licks) { licks = n; noise(.18, 0, .08, 900); tone(240, .12, 'sine', 0, .05, 420); if (rnd(3) === 0) puff(hx, hy, pick1([HRT, DROP]), 2, 60); if (++ready === 5) { $('.hok', sc).style.visibility = 'visible'; } }
    }, sc);
    tap($('.hok', sc), async () => { R().hair = { a: H0.map(h => Math.round(((h + 180) % 360 + 360) % 360 - 180)), c }; const A = R().hair.a, sx = A.reduce((s, v) => s + Math.cos(v / 57.3), 0) / 13, sy = A.reduce((s, v) => s + Math.sin(v / 57.3), 0) / 13, sp = Math.hypot(sx, sy), n = sp < .55 ? '爆炸頭' : sy < -.7 ? '沖天頭' : sx > .6 ? '往前衝瀏海' : sx < -.6 ? '順風頭' : sy > .4 ? '睡醒頭' : '旁分頭'; love(a, 'special'); save(); SND.eel(); await talk(eelWho('happy'), [`哇！這是${n}！濕濕的，好好笑！`, '我要頂著這個髮型去草地上走一走。']); to(a.up.length ? 'near' : 'main', { id: a.id }); });
  };
  /* 母雞讓她看小雞:慢慢掀開翅膀 */
  V.hen = (sc, g) => {
    const a = byId(g.id), WD = 600, X = 190, Y = 150, K = WD / 160, wc = (SKIN.chicken[a.skin] || {})['#c5854a'] || '#c5854a', CC = shuf(['#ffe07a', '#ffe07a', '#c98a5a', '#fff3dc', '#6a5a55', '#f7c06a']).slice(0, 3 + rnd(3)); let lift = 0, hold = 0, dn = 0, pet = 0; const px = [X + 88 * K, Y + 74 * K];
    sc.innerHTML = RA.BG.hen() + S(150, 520, 640, 0, svg(640, 180, '<path d="M20 70 Q320 -30 620 70 Q600 170 320 172 Q40 170 20 70Z" fill="#e8c070"/>'), '', 2) + `<div class="nan" style="left:${X}px;top:${Y}px;width:${WD}px"><div class="nin pa-sleep hen">${AN(a)}<svg class="nov" viewBox="0 0 160 130"><g fill="none" ${paO(4)}><path class="udk" d="M50 96 Q70 86 92 96 Q84 118 62 114 Q50 108 50 96Z" fill="#7a5236" opacity="0"/><g class="hw1" style="transform-origin:90px 92px"><path d="M46 92 Q70 80 94 96 Q82 118 58 112 Q46 104 46 92Z" fill="${wc}"/><path d="M58 100 q8 4 14 2 M60 107 q8 2 14 0" stroke-width="2.500"/></g></g></svg></div></div>` + S(150, 566, 640, 0, svg(640, 140, '<path d="M20 26 Q60 66 320 66 Q580 66 620 26 Q612 128 320 130 Q28 128 20 26Z" fill="#f3d488"/><path d="M60 70 l60 14 M150 92 l70 6 M260 84 l80 12 M380 98 l70 -8 M480 84 l70 -14 M200 112 l60 4 M400 116 l60 -6" stroke="#cf9f48" stroke-width="4"/>'), '', 6) + '<div class="nzone" style="z-index:7"></div><div class="ubt"></div>'; back(sc, 'near', { id: a.id }); hint(sc, '母雞會讓小雞躲在翅膀下，幫牠們保暖。'); nap(sc, 3600).then(() => { if (!dn) hint(sc, '把手指放在翅膀上，慢慢、慢慢往上掀開。'); });
    const w = $('.hw1', sc), box = $('.nan', sc), ud = $('.udk', sc), C = CC.map((c, i) => { const e = el(`<div class="chk" style="z-index:5"><div class="rin">${animal({ sp: 'chicken', baby: 1 }).split('#ffe07a').join(c)}</div></div>`, sc), o = { e, n: $('.rin', e), x: X + (58 + i * 10) * K - 20, y: Y + 112 * K, out: 0, tx: 0, t: Math.random() * 2, st: 0, p: 0 }; o.hx = o.x; o.hy = o.y; return o; }), gh = ghost(sc, [[X + 60 * K, Y + 104 * K], [X + 60 * K, Y + 66 * K], [X + 60 * K, Y + 66 * K]]);
    loop(dt => { dt *= SPD(); if (!hold && !dn) lift = Math.max(0, lift - dt * .5); w.style.transform = `rotate(${lift * 58}deg) translateY(${-lift * 10}px)`; ud.style.opacity = lift > .1 ? 1 : 0; C.forEach((o, i) => { if (!o.out) { o.p = clamp((lift - .25 - i * .08) * 2, 0, 1); o.e.style.transform = `translate(${o.x - 45}px,${o.y - 78 - (o.p > .9 ? Math.abs(Math.sin(performance.now() / 260 + i)) * 8 : 0)}px) scale(${.45 + o.p * .4})`; o.e.style.opacity = o.p; return; } if (o.held) return; if ((o.t -= dt) < 0) { o.t = 1.5 + Math.random() * 3; o.tx = 90 + rnd(840); o.ty = 640 + rnd(90); if (rnd(3) === 0) CRY.chicken(1.8 + i * .1); } const dx = o.tx - o.x, dy = o.ty - o.y, d = Math.hypot(dx, dy); if (d > 6) { o.x += dx / d * 130 * dt; o.y += dy / d * 130 * dt; o.st += dt * 9; o.n.className = `rin pa-s${1 + (o.st | 0) % 2}${dx < 0 ? ' pa-l' : ''}`; } else o.n.className = 'rin'; o.e.style.transform = `translate(${o.x - 45}px,${o.y - 74}px)`; o.e.style.zIndex = 8; }); }, sc);
    const outOne = o => { o.out = 1; o.e.style.opacity = 1; o.tx = 100 + rnd(800); o.ty = 660 + rnd(60); o.t = 3; CRY.chicken(1.9); puff(o.x, o.y - 40, HRT, 3, 50); if (C.every(o => o.out)) { hint(sc, '小雞都跑出來玩了！可以拖著牠們走。'); $('.ubt', sc).innerHTML = btn('叫小雞回去睡覺', 'g'); tap($('.ubt .bt', sc), end); $('.ubt', sc).classList.add('hb'); } }; let cur = null;
    drag($('.nzone', sc), {
      down(x, y) { if (dn) return false; cur = [...C.filter(o => !o.out && o.p > .8), ...C.filter(o => o.out)].find(o => Math.hypot(o.x - x, o.y - 40 - y) < 56); if (cur) { if (!cur.out) { outOne(cur); cur = null; hold = 1; return; } cur.held = 1; CRY.chicken(2); return; } const ok = x > X + 36 * K && x < X + 104 * K && y > Y + 40 * K && y < Y + 126 * K; if (!ok) return false; gh.remove(); hold = 1; }, move(x, y, dx, dy) { if (cur) { cur.x = clamp(x, 40, 984); cur.y = clamp(y + 40, 560, 750); cur.e.style.transform = `translate(${cur.x - 45}px,${cur.y - 84}px) rotate(${dx}deg)`; return; } if (dy < -26 && lift < .9) { lift = 0; hold = 0; cry(a); react(box, a, 'shy', { cry: false }); hint(sc, '太快了，母雞把翅膀蓋回去了。慢一點點就好。'); return; } if (hold) { const l0 = lift; lift = clamp(lift - dy / 190, 0, 1); if (l0 < .5 && lift >= .5) { hint(sc, '小雞探頭出來了！點點看。'); CRY.chicken(1.9); } } }, up(x, y, mv) { if (cur) { cur.held = 0; cur.t = 1.5; cur.tx = mv < 8 ? 100 + rnd(820) : cur.x; cur.ty = Math.max(630, cur.y); cur = null; return; } if (lift > .7) { lift = 1; return; } hold = 0; }
    });
    async function end() { if (dn) return; dn = 1; $('.ubt', sc).innerHTML = ''; cry(a); hint(sc, '母雞叫了一聲，小雞一隻一隻跑回去。'); for (const o of C) { o.held = 1; const fx0 = o.x, fy0 = o.y; await done(anim(o.e, [0, 1, 2, 3, 4].map(i => ({ transform: `translate(${fx0 + (o.hx - fx0) * i / 4 - 45}px,${fy0 + (o.hy - fy0) * i / 4 - 78 - (i % 2) * 20}px) scale(${1 - i * .12})` })), 520)); o.e.style.display = 'none'; CRY.chicken(1.8); } lift = 0; w.style.transition = 'transform .5s'; await nap(sc, 600); puff(X + 70 * K, Y + 70 * K, HRT, 7, 120); love(a, 'special'); save(); await nap(sc, 900); to('near', { id: a.id, t: `${nm(a)}很信任你，才會讓你看小雞喔！`, cheer: 1 }); }
  };
  /* 小鴨去田裡抓蟲 */
  V.field = (sc, g) => {
    const a = byId(g.id), PX = [130, 290, 450, 610, 770, 910], PY = [360, 470, 580, 690], PL = PY.flatMap(y => PX.map((x, i) => [x + (PY.indexOf(y) % 2 ? 40 : -20), y])), KD = ['hop', 'hop', 'hop', 'bug', 'bug', 'snail', 'snail', 'weed', 'weed'], spots = shuf(PL).slice(0, 9); let tg = { x: 512, y: 720 }, dn = 0; const pals = R().A.filter(b => b.sp === 'duck' && b !== a && here(b)).slice(0, 2); while (pals.length < 2) pals.push({ sp: 'duck', baby: 1 });
    sc.innerHTML = RA.BG.rice() + PL.map((p, i) => `<div class="rcp" style="left:${p[0] - 34}px;top:${p[1] - 88}px;z-index:${p[1]}">${RA.rice()}</div>`).join('') + `<div class="nzone" style="z-index:800"></div><div class="fcn"></div>`; back(sc, 'near', { id: a.id }); hint(sc, '鴨子在稻田裡會吃害蟲、雜草和福壽螺，幫農夫的忙。'); nap(sc, 3600).then(() => { if (!dn) hint(sc, '手指帶著鴨子走。葉子在動的地方，好像躲著什麼！'); });
    const RC = $$('.rcp', sc), D = [a, ...pals].map((d, i) => { const e = el(`<div class="lck" style="width:${i ? 84 : 104}px"><div class="rin">${AN(d.id ? d : { ...d, wl: 0 }, { nostat: 1 })}</div></div>`, sc); return { e, n: $('.rin', e), w: i ? 84 : 104, x: 512 - i * 60, y: 720, st: 0 }; }), B = spots.map((p, i) => ({ k: KD[i], x: p[0] + 26, y: p[1] - 14, e: el(S(0, 0, 50, 0, RA.pest(KD[i]), 'pst'), sc), n: KD[i] === 'hop' ? 1 + rnd(2) : KD[i] === 'weed' ? 2 : 0, hid: KD[i] === 'bug', cd: 0, p: PL.indexOf(p) })), cnt = () => { $('.fcn', sc).innerHTML = B.map(b => `<span class="${b.eat ? 'e' : ''}">${RA.pest(b.k)}</span>`).join(''); }; cnt();
    const put = b => { b.e.style.transform = `translate(${b.x - 25}px,${b.y - 34}px)`; b.e.style.zIndex = Math.round(b.y) + (b.hid ? -2 : 2); b.e.style.opacity = b.hid ? 0 : 1; }; B.forEach(put);
    loop(dt => {
      dt *= SPD(); if (dn) return; let lead = tg; D.forEach((d, i) => { const dx = lead.x - d.x, dy = lead.y - d.y, q = Math.hypot(dx, dy), gap = i ? 56 : 8; if (q > gap) { const s = Math.min(q - gap, (i ? 270 : 260) * dt); d.x += dx / q * s; d.y += dy / q * s; d.st += dt * 8; d.n.className = `rin pa-s${1 + (d.st | 0) % 2}${dx < -4 ? ' pa-l' : ''}`; if (rnd(26) === 0) puff(d.x, d.y, DROP, 1, 26); } d.e.style.transform = `translate(${d.x - d.w / 2}px,${d.y - d.w * .78}px)`; d.e.style.zIndex = Math.round(d.y) + 1; lead = d; });
      const d = D[0]; RC.forEach((e, i) => { const q = Math.abs(PL[i][0] - d.x) < 44 && Math.abs(PL[i][1] - d.y) < 34; if (q && !e.sw) { e.sw = 1; SND.rub(); anim(e, [0, 12, -9, 5, 0].map(r => ({ transform: `rotate(${r}deg)` })), 600).onfinish = () => { e.sw = 0; }; } });
      B.forEach(b => { if (b.eat) return; b.cd -= dt; const q = Math.hypot(b.x - d.x - 20 * (d.n.className.includes('pa-l') ? -1 : 1), b.y - d.y + 6); if (b.hid) { if (rnd(90) === 0) { const e = RC[b.p]; if (!e.sw) anim(e, [0, 7, -7, 0].map(r => ({ transform: `rotate(${r}deg)` })), 380); } if (q < 60) { b.hid = false; put(b); puff(b.x, b.y, FLW, 0); tone(700, .1, 'triangle'); b.cd = .3; } return; } if (b.k === 'snail') { b.x += Math.sin(performance.now() / 900) * .3; put(b); } if (b.cd > 0) return;
        if (b.k === 'hop' && b.n > 0 && q < 96) { b.n--; b.cd = .5; const p = pick1(PL.filter(p => Math.hypot(p[0] - d.x, p[1] - d.y) > 160 && Math.hypot(p[0] - b.x, p[1] - b.y) < 300)) || pick1(PL), x0 = b.x, y0 = b.y; b.x = p[0] + 26; b.y = p[1] - 14; tone(500, .18, 'triangle', 0, .1, 1100); anim(b.e, [{ transform: `translate(${x0 - 25}px,${y0 - 34}px)` }, { transform: `translate(${(x0 + b.x) / 2 - 25}px,${Math.min(y0, b.y) - 130}px) rotate(180deg)` }, { transform: `translate(${b.x - 25}px,${b.y - 34}px) rotate(360deg)` }], 420); put(b); return; }
        if (q < 54) { if (b.k === 'weed' && --b.n > 0) { b.cd = .5; SND.pull(); anim(b.e, [{ transform: b.e.style.transform + ' rotate(0)' }, { transform: b.e.style.transform + ' rotate(-24deg)' }, { transform: b.e.style.transform + ' rotate(10deg)' }], 400); return; } b.eat = 1; b.e.remove(); cry(a); noise(.06, 0, .12, 1500); puff(b.x, b.y - 20, STAR, 4, 50); d.n.classList.add('pa-eat'); cnt(); if (B.every(b => b.eat)) fin(); } });
    }, sc);
    async function fin() { dn = 1; SND.ok(); hint(sc, '田裡乾乾淨淨，稻子長[zhǎng]得更好了！'); RC.forEach((e, i) => anim(e, [{ transform: 'none' }, { transform: 'scale(1.12)' }, { transform: 'none' }], 500, { delay: i * 25 })); D.forEach((d, i) => { anim(d.n, [{ transform: 'none' }, { transform: 'translateY(-34px)' }, { transform: 'none' }, { transform: 'translateY(-34px)' }, { transform: 'none' }], 1200, { delay: i * 120 }); }); love(a, 'special'); pals.filter(p => p.id).forEach(p => meet(a, p)); if (PAGE.farm && PAGE.farm.duckHelp) PAGE.farm.duckHelp(); save(); await nap(sc, 2200); to('near', { id: a.id, cheer: 1, t: `${nm(a)}吃得好飽，還幫了農場大忙！` }); }
    const mv = (x, y) => { if (!dn) tg = { x: clamp(x, 60, 964), y: clamp(y + 24, 310, 740) }; }; drag($('.nzone', sc), { down: mv, move: mv });
  };
  /* 小豬聞味道:越近反應越大;停下來挖,用手指把土撥開 */
  V.dig = (sc, g) => {
    const a = byId(g.id), pool = ['sweet', 'sweet', 'radish', 'mush', 'mush', 'stone', 'shell', 'bead', 'button', 'cone'], SP = []; let tg = { x: 512, y: 640 }, D = { x: 512, y: 640, st: 0 }, dig = null, got = 0, sn = 0, dn = 0; while (SP.length < 3) { const p = { x: 170 + rnd(700), y: 420 + rnd(260), id: pick1(pool) }; if (SP.every(q => Math.hypot(q.x - p.x, q.y - p.y) > 220) && Math.hypot(p.x - 512, p.y - 640) > 150) SP.push(p); }
    sc.innerHTML = RA.BG.dig() + `<div class="nzone" style="z-index:5"></div><div class="lck" style="width:170px"><div class="rin">${AN(a, { nostat: 1 })}</div></div>`; back(sc, 'near', { id: a.id }); hint(sc, '豬的嗅覺很靈，能聞到埋在土裡的食物，再用鼻子挖。'); nap(sc, 3600).then(() => { if (!got && !dig) hint(sc, '帶著小豬走一走。牠越興奮，就越近了！'); }); const e = $('.lck', sc), n = $('.rin', e);
    loop(dt => {
      dt *= SPD(); if (dig || dn) return; const dx = tg.x - D.x, dy = tg.y - D.y, q = Math.hypot(dx, dy); let left = n.className.includes('pa-l'); if (Math.abs(dx) > 8) left = dx < 0; if (q > 10) { const s = Math.min(q, 230 * dt); D.x += dx / q * s; D.y += dy / q * s; D.st += dt * 7; } const near = SP.filter(p => !p.ok).map(p => [Math.hypot(p.x - D.x, (p.y - D.y) * 1.2), p]).sort((a, b) => a[0] - b[0])[0]; if (!near) return; const k = clamp(1 - near[0] / 330, 0, 1); D.w = (D.w || 0) + dt * (4 + k * 22);
      e.style.transform = `translate(${D.x - 80}px,${D.y - 128 - Math.abs(Math.sin(D.w)) * k * 14}px) rotate(${Math.sin(D.w) * k * 6}deg)`; e.style.zIndex = 6; n.className = 'rin' + (left ? ' pa-l' : '') + (q > 10 ? ` pa-s${1 + (D.st | 0) % 2}` : ' pa-eat');
      if ((sn -= dt) < 0) { sn = 1.1 - k * .9; noise(.05, 0, .05 + k * .1, 700 + k * 900); const mx = D.x + (left ? -70 : 70), my = D.y - 40; for (let i = 0; i < 1 + Math.round(k * 3); i++) { const s = el(`<div class="fly" style="left:${mx}px;top:${my}px;width:26px;height:26px">${k > .75 ? HRT : svg(24, 24, `<path d="M4 14 q4 -6 8 0 t8 0" stroke="${k > .4 ? '#f0913a' : '#a5865a'}" stroke-width="3.500"/>`)}</div>`, sc); anim(s, [{ transform: 'none', opacity: 1 }, { transform: `translate(${rnd(50) - 25}px,${-40 - i * 16}px)`, opacity: 0 }], 700).onfinish = () => s.remove(); } if (k > .82) CRY.pig(1.3); }
      if (near[0] < 48) { dig = near[1]; start(); }
    }, sc);
    function start() {
      const p = dig, mole = rnd(4) === 0; SND.ok(); hint(sc, `就是這裡！${nm(a)}要你一起挖。用手指把土撥開！`); n.className = 'rin pa-eat'; e.style.transform = `translate(${clamp(p.x - 260, 10, 820)}px,${p.y - 128}px)`; const x = clamp(p.x, 180, 844), y = clamp(p.y, 420, 620), h = el(`<div class="dgh" style="left:${x - 150}px;top:${y - 110}px"><div class="dgi">${ITEM[p.id].ic}</div>${Array.from({ length: 11 }, (_, i) => { const t = i * 2.4, r = Math.sqrt(i / 11) * 78; return `<div class="dgc" style="left:${150 + Math.cos(t) * r * 1.2 - 42}px;top:${106 + Math.sin(t) * r * .8 - 36}px">${svg(84, 72, `<path d="M8 50 Q2 24 26 14 Q52 2 70 20 Q86 40 72 58 Q42 74 8 50Z" fill="${['#b98a58', '#a97a4a', '#c2966a'][i % 3]}"/><path d="M28 30 q8 -6 16 -2 M46 48 q8 0 12 -5" stroke="#8a6040"/>`)}</div>`; }).join('')}</div>`, sc); let left0 = 11;
      drag(h, { down() { }, move(mx, my, dx, dy) { $$('.dgc:not(.of)', h).forEach(c => { const b = boxOf(c); if (Math.hypot(b.x + 42 - mx, b.y + 36 - my) < 44 && Math.hypot(dx, dy) > 2) { c.classList.add('of'); left0--; SND.dig(); const k = 190 / Math.max(6, Math.hypot(dx, dy)); anim(c, [{ transform: 'none' }, { transform: `translate(${dx * k}px,${dy * k - 70}px) rotate(120deg)` }, { transform: `translate(${dx * k * 1.5}px,${dy * k + 130}px) rotate(240deg)`, opacity: 0 }], 650, { fill: 'forwards' }); if (left0 === 5 && mole) { const w = el(S(200, 40, 60, 0, RA.crit('worm'), '', 9), h); anim(w, [{ transform: 'scale(0)' }, { transform: 'translateY(-30px)' }, { transform: 'translate(160px,-10px)', opacity: 0 }], 1400).onfinish = () => w.remove(); } if (left0 === 0) take1(); } }); } });
      async function take1() { const it = $('.dgi', h); hint(sc, `挖到${ITEM[p.id].n}了！`); anim(it, [{ transform: 'scale(1)' }, { transform: 'scale(1.5) rotate(-12deg)' }, { transform: 'scale(1.2)' }], 500); await nap(sc, 700); it.style.visibility = 'hidden'; p.ok = 1; got++; getItem(sc, p.id, x, y); cry(a); await nap(sc, 600); h.remove(); el(S(x - 60, y - 20, 120, 0, svg(120, 40, '<ellipse cx="60" cy="20" rx="54" ry="15" fill="#a97a4a" stroke-width="2"/>'), '', 1), sc); D.x = p.x; D.y = p.y; tg = { x: p.x, y: p.y }; dig = null; if (got >= 3) { dn = 1; love(a, 'special'); save(); hint(sc, `${nm(a)}的鼻子好厲害！`); await nap(sc, 1400); to('near', { id: a.id, cheer: 1 }); } else hint(sc, ['', '還有別的味道，再找找看！', '最後一個，牠好像聞到了！'][got]); }
    }
    const mv = (x, y) => { tg = { x: clamp(x, 90, 934), y: clamp(y + 30, 380, 710) }; }; drag($('.nzone', sc), { down: mv, move: mv });
  };

  /* ==================== 十、小窩、送禮、旅行、門口、動物的家 ==================== */
  V.nest = (sc, g) => {
    const a = byId(g.id), KS = Object.keys(RA.NEST); let near = 3; sc.innerHTML = RA.BG.hut() + `<div class="nsw"></div><div class="nsp panel">${KS.map(k => `<div class="nsk" data-k="${k}"><div>${RA.NEST[k].d(RA.NEST[k].c[0])}</div><b>${zh(RA.NEST[k].n)}</b></div>`).join('')}</div>`; back(sc, 'near', { id: a.id }); hint(sc, a.nest.length ? '點一下東西可以換顏色，拖回下面就收起來。' : '把喜歡的東西拖進去，幫牠布置一個家！');
    const w = $('.nsw', sc), I = [], o = { ...spawn(a), x: 760, y: 560, v: GAIT[a.sp].v, w: AN_W[a.sp] * 1.55 }; o.el = el(`<div class="ran" style="width:${o.w}px"><div class="rin">${AN(a, { nostat: 1 })}</div><div class="rwv"></div></div>`, w); o.in = $('.rin', o.el); o.wv = $('.rwv', o.el);
    const pic = n => { const N = RA.NEST[n.k], c = N.c[n.c]; if (n.k === 'pic') { const A = R().arts.find(x => x.id === a.id) || R().arts[0]; return N.d(c, A ? `<svg x="14" y="14" width="122" height="96" viewBox="0 0 122 96" preserveAspectRatio="xMidYMid slice">${RA.art(A.p)}</svg>` : ''); } return N.d(c); }, zOf = n => RA.NEST[n.k].wall ? 1 : n.k === 'rug' ? 3 : Math.round(n.y);
    const show = (q, pop0) => { const n = q.n, N = RA.NEST[n.k]; q.e.innerHTML = pic(n) + (n.k === 'sign' ? `<b class="sgt">${zh(nm(a))}</b>` : ''); q.e.style.cssText = `width:${N.w}px;transform:translate(${n.x - N.w / 2}px,${n.y}px) translateY(-100%);z-index:${zOf(n)}`; q.e.classList.toggle('off', !!n.off); }, add = n => { const q = { n, e: el('<div class="nsi"></div>', w) }; I.push(q); show(q); drag(q.e, H(q)); return q; };
    const H = q => { let ox, oy; return { down(x, y) { ox = q.n.x - x; oy = q.n.y - y; q.held = 1; SND.pop(); }, move(x, y) { mv(q, x + ox, y + oy); }, up(x, y, m) { q.held = 0; if (m < 8) { q.n.c = (q.n.c + 1) % 4; show(q); save(); return; } drop(q, y); } }; }, mv = (q, x, y) => { const wall = RA.NEST[q.n.k].wall; q.n.x = clamp(x, 60, 964); q.n.y = y > 690 ? y : wall ? clamp(y, 190, 450) : clamp(y, 500, 640); show(q); }, drop = (q, y) => { if (q.n.y > 690 || y > 668) { q.e.remove(); I.splice(I.indexOf(q), 1); a.nest.splice(a.nest.indexOf(q.n), 1); SND.pull(); } else { SND.pop(); near = Math.min(near, 1.6); } save(); if (a.nest.length >= 3 && love(a, 'nest')) { SND.heart(); puff(o.x, o.y - 100, HRT, 7, 90); hint(sc, `${nm(a)}好喜歡自己的小窩！`); } };
    a.nest.forEach(add); $$('.nsk', sc).forEach(e => { let q = null; drag(e, { down(x, y) { q = null; }, move(x, y) { if (!q) { if (y > 660) return; if (a.nest.length >= 14) { SND.no(); return; } const n = { k: e.dataset.k, c: rnd(4), x, y: 600 }; a.nest.push(n); q = add(n); q.held = 1; } mv(q, x, y + RA.NEST[q.n.k].w * .3); }, up(x, y, m) { if (q) { q.held = 0; q.n.y = Math.min(q.n.y, 640); show(q); drop(q, 600); } else if (m < 12 && a.nest.length < 14) { const N = RA.NEST[e.dataset.k], n = { k: e.dataset.k, c: rnd(4), x: 240 + rnd(420), y: N.wall ? 260 + rnd(150) : 520 + rnd(110) }; a.nest.push(n); drop(add(n), 600); } } }); });
    const walkTo = (x, y, then) => { o.to = { x: clamp(x, 90, 934), y: clamp(y, 500, 640), then }; }, V0 = { w, H: [o] };
    loop(dt => { dt *= SPD(); if (o.act) runAct(o, dt); else if (o.to) { if (walk(o, o.to.x, o.to.y, o.v, dt)) { const f = o.to.then; o.to = null; f(); } } else if ((near -= dt) < 0) { near = 2.5 + Math.random() * 3; idea(); } o.z = Math.round(o.y) + 1; place(o, dt); }, sc);
    function idea() {      // 動物有自己的想法:搬枕頭、玩球、關燈、試睡
      const q = pick1(I.filter(q => !q.held)); if (!q) { walkTo(200 + rnd(640), 520 + rnd(110), () => startAct(o, [{ arc: 20, d: .4 }])); return; } const n = q.n, k = n.k, hrt = () => fx(V0, o.x + 30, o.y - o.w * .5, HRT, 3); const say1 = t => hint(sc, t);
      if (k === 'pillow' || k === 'plant') walkTo(n.x - 80, n.y, () => { const d = n.x < 512 ? 1 : -1, x1 = clamp(n.x + d * (160 + rnd(200)), 80, 940), y1 = 510 + rnd(120); say1(k === 'pillow' ? `${nm(a)}想把枕頭放在另一邊。` : `${nm(a)}把盆栽搬去曬太陽。`); if (d < 0) o.x = n.x + 80; const x0 = n.x, y0 = n.y; startAct(o, [{ d: 1.8, lin: 1, walk: 1, left: d < 0, fn: (t, u) => { if (q.held || !q.e.isConnected) return; n.x = x0 + (x1 - x0) * u; n.y = y0 + (y1 - y0) * u; o.x = n.x - d * 90; o.y = n.y + 1; o.mv = 1; q.e.style.transform = `translate(${n.x - RA.NEST[k].w / 2}px,${n.y}px) translateY(-100%)`; } }, { arc: 20, d: .4, fx: () => { show(q); save(); hrt(); } }]); });
      else if (k === 'ball') walkTo(n.x - 70, n.y, () => { const x0 = n.x, x1 = clamp(n.x + (rnd(2) ? 1 : -1) * 260, 80, 940); startAct(o, [{ cls: 'eat', d: .3 }, { d: 1, fx: () => SND.pop(), fn: (t, u) => { if (q.held || !q.e.isConnected) return; n.x = x0 + (x1 - x0) * u; q.e.style.transform = `translate(${n.x - 37}px,${n.y - Math.abs(Math.sin(u * 9)) * 50 * (1 - u)}px) translateY(-100%) rotate(${(x1 - x0) * u}deg)`; } }, { x: x1 - 60, walk: 1, d: .9, fx: () => { show(q); save(); hrt(); } }]); });
      else if (k === 'lamp') walkTo(n.x - 60, n.y + 4, () => startAct(o, [{ arc: 34, d: .5, fx: () => { n.off = n.off ? 0 : 1; show(q); SND.pop(); sc.classList.toggle('dim', I.some(q => q.n.k === 'lamp') && I.every(q => q.n.k !== 'lamp' || q.n.off)); save(); say1(n.off ? `${nm(a)}把燈關掉了，想睡一下。` : `${nm(a)}把燈打開了！`); } }, { d: .6 }]));
      else if (k === 'bed') walkTo(n.x - 120, n.y + 4, () => { startAct(o, [{ x: n.x, y: Math.min(640, n.y + 2), h: 40, arc: 40, d: .6 }, { h: 40, cls: 'sleep', d: 5, fx: hrt }, { x: n.x - 130, h: 0, arc: 30, d: .5 }]); say1(`${nm(a)}試躺了一下，好軟！`); });
      else if (k === 'rug') walkTo(n.x, n.y - 20, () => startAct(o, [{ r: 360, arc: 24, d: .8, fx: hrt }, { r: 360, d: .01 }, { r: 0, d: .01 }, { cls: 'sleep', d: 2.5 }])); else walkTo(n.x, 510, () => { startAct(o, [{ d: .6 }, { arc: 40, d: .5, fx: () => { cry(a); hrt(); anim(q.e.firstElementChild, [{ transform: 'none' }, { transform: 'rotate(5deg)' }, { transform: 'rotate(-4deg)' }, { transform: 'none' }], 700); } }]); if (k === 'sign') say1('牠看著自己的名字，好得意。'); });
    }
  };
  /* 帶路去秘密角落:翻開東西找一找 */
  V.secret = (sc, g) => {
    const a = byId(g.id); if (!a.gift || a.gift.k !== 'way') return V.main(sc); const f = a.gift; if (!f.th) { f.th = pick1(['hollow', 'brook', 'bloom']); const it = { hollow: ['mush', 'cone', 'berry', 'feather', 's_myst'], brook: ['stone', 'shell', 'bead', 'berry', 'stone'], bloom: ['flower', 'berry', 'ribbon', 'feather', 's_myst'] }[f.th]; const H = shuf([pick1(it), pick1(it.filter(i => i[1] !== '_')), pick1(MATS), '*' + pick1(Object.keys(RA.CRIT)), '*' + pick1(Object.keys(RA.CRIT)), '', '']); f.C = H.map((h, i) => ({ h, k: ['bush', 'log', 'rock', 'leaves', 'fern'][(i + rnd(2)) % 5] })); save(); }
    const PS = [[170, 470], [360, 620], [560, 480], [740, 640], [900, 480], [120, 660], [520, 700]], left = () => f.C.filter(c => c.h && c.h[0] !== '*' && !c.ok).length; sc.innerHTML = RA.BG[f.th]() + `<div class="lck" style="width:${AN_W[a.sp] * 1.2}px;transform:translate(560px,290px);z-index:1"><div class="rin">${AN(a, { nostat: 1 })}</div></div>`; back(sc); hint(sc, { hollow: '大樹洞！', brook: '一條小溪！', bloom: '一片花海！' }[f.th] + `${nm(a)}的秘密角落裡藏著東西，把東西移開找找看。`);
    f.C.forEach((c, i) => { const [x, y] = PS[i], id = c.h[0] === '*' ? c.h.slice(1) : c.h, W0 = 150, it = c.h && !c.ok ? el(`<div class="sci" style="left:${x - 31}px;top:${y - 92}px">${c.h[0] === '*' ? RA.crit(id) : ITEM[id].ic}</div>`, sc) : null, e = el(`<div class="scv" style="left:${x - W0 / 2}px;top:${y - 112}px;width:${W0}px">${RA.COVER[c.k]()}</div>`, sc); let ox = 0, oy = 0, mx = 0, my = 0, sd = 0; if (c.mv) { [ox, oy] = c.mv; e.style.transform = `translate(${ox}px,${oy}px)`; }
      if (it && c.h[0] !== '*') tap(it, () => { if (c.ok || Math.hypot(ox, oy) < 60) return; c.ok = 1; it.remove(); getItem(sc, id, x, y - 30); react1(); if (!left()) end(); else { hint(sc, `找到${ITEM[id].n}！還有 ${left()} 樣。`); save(); } });
      drag(e, { down(x1, y1) { mx = x1 - ox; my = y1 - oy; SND.rub(); }, move(x1, y1) { ox = x1 - mx; oy = y1 - my; const d = Math.hypot(ox, oy); e.style.transform = `translate(${ox}px,${oy}px) rotate(${clamp(ox * .1, -14, 14)}deg)`; if (d > 70 && !sd) { sd = 1; c.mv = [ox, oy]; if (it && c.h[0] === '*') { SND.pop(); tone(700, .12, 'triangle', .1); anim(it, [{ transform: 'none' }, { transform: 'translateY(-40px)' }, { transform: `translate(${rnd(2) ? 260 : -260}px,-60px)`, opacity: 0 }], 1500).onfinish = () => it.remove(); hint(sc, { snail: '是蝸牛的家，輕輕放回去吧。', frog: '一隻青蛙跳走了！', fly: '一隻蝴蝶飛起來了！', bug: '瓢蟲在這裡睡午覺。', worm: '一隻毛毛蟲在吃葉子。' }[id]); } else if (it) { SND.bell(); anim(it, [{ transform: 'scale(.6)' }, { transform: 'scale(1.25)' }, { transform: 'none' }], 400); } else puff(x, y - 20, FLW, 3, 40); } }, up(x1, y1, mv) { c.mv = [Math.round(ox), Math.round(oy)]; if (mv < 8) anim(e, [{ transform: e.style.transform + ' rotate(0)' }, { transform: `${e.style.transform || ''} rotate(4deg)` }, { transform: `${e.style.transform || ''} rotate(-4deg)` }], 260); save(); } });
    });
    const react1 = () => { cry(a); anim($('.lck .rin', sc), [{ transform: 'none' }, { transform: 'translateY(-26px)' }, { transform: 'none' }], 420); };
    async function end() { a.gift = null; save(); hint(sc, `全部找到了！這裡是你和${nm(a)}的秘密。`); await nap(sc, 1700); to('near', { id: a.id }); }
  };
  /* 腳印畫:拖著動物在紙上走 */
  V.paw = (sc, g) => {
    const a = byId(g.id), C = ['#f28a94', '#6fb0e0', '#f0b040', '#6fbb78', '#a487d8']; let c = C[rnd(5)], P0 = [], lx = 0, ly = 0, dr = 0; sc.innerHTML = RA.BG.near() + `<div class="ppr">${RA.art([])}</div><div class="nzone" style="z-index:6"></div><div class="lck" style="width:110px;z-index:7"><div class="rin">${AN(a, { nostat: 1 })}</div></div><div class="rtb pcs">${C.map(x => `<button class="wo c ${x === c ? 'on' : ''}" data-c="${x}"><i style="background:${x}"></i></button>`).join('')}<button class="bt g pok2" style="visibility:hidden">${zh('畫好了')}</button></div>`; back(sc); hint(sc, `帶著${nm(a)}在紙上走，印出腳印！`); const e = $('.lck', sc), s = $('.ppr svg', sc), n = $('.rin', e), at1 = (x, y) => { e.style.transform = `translate(${x - 55}px,${y - 84}px)`; }; at1(320, 620);
    $$('.pcs .wo', sc).forEach(b => tap(b, () => { c = b.dataset.c; SND.water(); $$('.pcs .wo', sc).forEach(x => x.classList.toggle('on', x === b)); }));
    drag($('.nzone', sc), { down(x, y) { lx = x; ly = y; at1(x, y); }, move(x, y) { at1(x, y); const d = Math.hypot(x - lx, y - ly); if (d < 30) return; const ang = Math.atan2(y - ly, x - lx), sd = P0.length % 2 ? 9 : -9, px = (x - 212) - Math.sin(ang) * sd, py = (y - 146) + Math.cos(ang) * sd; n.className = `rin pa-s${1 + P0.length % 2}${x < lx ? ' pa-l' : ''}`; lx = x; ly = y; if (px < 14 || px > 586 || py < 14 || py > 406) return; const q = [Math.round(px), Math.round(py), Math.round(ang * 57.3 + 90), c, a.sp]; P0.push(q); if (P0.length > 90) { P0.shift(); s.children[1].remove(); } const t = document.createElementNS('http://www.w3.org/2000/svg', 'g'); t.setAttribute('transform', `translate(${q[0]} ${q[1]}) rotate(${q[2]}) scale(1.7)`); t.setAttribute('fill', c); t.setAttribute('stroke', c); t.setAttribute('stroke-width', 0); t.innerHTML = RA.track(a.sp); s.appendChild(t); tone(300 + P0.length % 5 * 60, .06, 'triangle', 0, .08); if (P0.length === 10) $('.pok2', sc).style.visibility = 'visible'; if (P0.length === 24 && a.per === 'play') hint(sc, `${nm(a)}踩得好開心，停不下來！`); } });
    tap($('.pok2', sc), async () => { if (dr) return; dr = 1; const r = R(); r.arts.unshift({ id: a.id, n: a.n, p: P0 }); r.arts = r.arts.slice(0, 8); a.gift = null; save(); SND.ok(); anim($('.ppr', sc), [{ transform: 'none' }, { transform: 'scale(1.05) rotate(-2deg)' }, { transform: 'none' }], 700); hint(sc, '一張獨一無二的腳印畫！可以掛在牠的小窩。'); await nap(sc, 1300); getItem(sc, 'paw', 512, 360); await nap(sc, 700); to('near', { id: a.id }); });
  };
  /* 旅行:收三樣東西,行李決定去哪裡 */
  V.pack = async (sc, g) => {
    const a = byId(g.id), KS = Object.keys(RA.TRIP), by = shuf(['sea', 'hill', 'city', 'wood']).flatMap(t => shuf(KS.filter(k => RA.TRIP[k].to === t)).slice(0, 2)), PS = [[560, 210], [680, 200], [800, 210], [930, 220], [600, 340], [720, 330], [850, 340], [950, 350]], bag = []; let swap = 0;
    sc.innerHTML = RA.BG.pack() + `<div class="nan" style="left:40px;top:180px;width:360px"><div class="nin">${AN(a)}</div></div><div class="pkb">${svg(480, 250, '<path d="M30 96 H450 V30 Q450 14 434 14 H46 Q30 14 30 30Z" fill="#c98a5a"/><path d="M46 92 V34 H434 V92" fill="#ffe9d0"/><path d="M20 96 H460 V216 Q460 236 440 236 H40 Q20 236 20 216Z" fill="#e8a868"/><path d="M38 100 H442 V150 H38Z" fill="#fff3df"/><path d="M110 150 V236 M370 150 V236" stroke="#a5673c" stroke-width="9"/><path d="M210 190 H270" stroke="#a5673c" stroke-width="10"/>')}</div><div class="ubt"></div>`; back(sc); hint(sc, `${nm(a)}想出去走走！幫牠選三樣東西放進行李箱。`); const box = $('.nan', sc), slot = i => [386 + i * 116, 556];
    const its = by.map((k, i) => { const e = el(`<div class="pki" style="left:${PS[i][0] - 45}px;top:${PS[i][1] - 45}px" data-k="${k}">${RA.trip(k)}</div>`, sc), o = { k, e, i, x: 0, y: 0 }; let mx, my; const put = (x, y, ms = 0) => { e.style.transition = ms ? `transform ${ms}ms` : ''; o.x = x; o.y = y; e.style.transform = `translate(${x}px,${y}px)`; }; o.put = put; drag(e, { down(x, y) { mx = x - o.x; my = y - o.y; e.style.zIndex = 20; SND.pop(); const j = bag.indexOf(o); if (j >= 0) { bag.splice(j, 1); lay(); } }, move(x, y) { put(x - mx, y - my); }, up(x, y) { e.style.zIndex = ''; if (y > 440 && x > 270 && x < 760 && bag.length < 3) { bag.push(o); lay(); SND.pop(); saw(o); } else { put(0, 0, 250); lay(); } } }); return o; });
    const lay = () => { bag.forEach((o, i) => { const [x, y] = slot(i); o.put(x - PS[o.i][0], y - PS[o.i][1], 200); }); $('.ubt', sc).innerHTML = bag.length === 3 ? btn({ sea: '出發去海邊！', hill: '出發去山上！', city: '出發去城市！', wood: '出發去森林！' }[tripTo(bag.map(o => o.k))], 'g') : ''; const b = $('.ubt .bt', sc); if (b) tap(b, leave); };
    async function saw(o) { if (!swap && bag.length === 2 && rnd(3) === 0) { swap = 1; await react(box, a, 'look'); const q = pick1(its.filter(x => !bag.includes(x) && RA.TRIP[x.k].to === RA.TRIP[o.k].to)) || pick1(its.filter(x => !bag.includes(x))); if (bag.length === 2 && bag.includes(o)) { bag.splice(bag.indexOf(o), 1, q); o.put(0, 0, 300); lay(); hint(sc, `${nm(a)}把${RA.TRIP[o.k].n}拿出來，換成${RA.TRIP[q.k].n}。原來牠想帶這個！`); } } else react(box, a, pick1(['hop', 'purr', 'giggle'])); }
    let gone = 0; async function leave() { if (gone) return; gone = 1; const L = bag.map(o => o.k), t = tripTo(L); a.pack = 0; a.tripD = T.day; a.away = { to: t, items: L, back: T.day + 1 + rnd(2) }; save(); $('.ubt', sc).innerHTML = ''; SND.ok(); hint(sc, `${nm(a)}出發了！過一兩天就會回來。`); its.forEach(o => { if (!bag.includes(o)) o.e.style.opacity = 0; }); $('.pkb', sc).classList.add('go'); bag.forEach(o => { o.e.style.opacity = 0; }); await done(anim($('.nin', sc), [0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ transform: `translate(${i * 150}px,${i % 2 ? -26 : 0}px)` })), 2200, { easing: 'linear', fill: 'forwards' })); to('main'); }
  };
  V.home2 = async (sc, g) => {      // 旅行回來:照片和禮物
    const a = byId(g.id), p = a.photo; if (!p) return to('near', { id: a.id }); const pic = RA.photo(p.to, AN(a, { nostat: 1 }), p.items, p.pal); sc.innerHTML = RA.BG.near() + `<div class="nan" style="left:20px;top:300px;width:380px"><div class="nin">${AN(a)}</div></div><div class="pht">${pic}</div><div class="ubt"></div>`; const e = $('.pht', sc); cry(a); hint(sc, `${nm(a)}從${RA.PH[p.to].n}回來了！`); await done(anim(e, [{ transform: 'scale(.2) rotate(-30deg)', opacity: 0 }, { transform: 'scale(1.06) rotate(5deg)', opacity: 1 }, { transform: 'rotate(3deg)' }], 900)); await nap(sc, 700); hint(sc, `照片裡還有${RA.PAL[p.pal][0]}！牠也帶了禮物給你。`); $('.ubt', sc).innerHTML = btn('收下來', 'g'); tap($('.ubt .bt', sc), async () => { $('.ubt', sc).innerHTML = ''; const r = R(); r.photos.unshift({ to: p.to, items: p.items, pal: p.pal, a: { id: a.id, sp: a.sp, skin: a.skin, m: a.m, baby: a.baby }, n: a.n }); r.photos = r.photos.slice(0, 6); a.photo = null; love(a, 'trip'); getItem(sc, 'photo', 680, 330); await nap(sc, 260); await getItem(sc, p.got, 240, 420); to('near', { id: a.id }); });
  };
  /* 門口的新朋友:打招呼的方式不同,第一印象也不同 */
  V.gate = async sc => {
    const r = R(), a = r.gate; if (!a) return V.main(sc); sc.innerHTML = RA.BG.near() + S(690, 180, 320, 0, RA.gate(), '', 2) + big(a); back(sc); const box = $('.nan', sc), nin = $('.nin', sc); await done(anim(nin, [{ transform: 'translateX(620px) scaleX(-1)' }, { transform: 'translateX(60px) scaleX(-1)' }, { transform: 'none' }], 1100)); cry(a); hint(sc, `一隻${SPN[a.sp]}在門口看你。${{ clingy: '牠一直往你身邊靠。', shy: '牠躲在門後面，偷偷看你。', greedy: '牠聞了聞你的口袋。', play: '牠跳來跳去，停不下來。', sleepy: '牠打了一個大哈欠。', clean: '牠正在整理自己的毛。' }[a.per]}`); await nap(sc, 600);
    const k = await choose('怎麼跟牠打招呼？', [{ pic: RA.TL.hand, t: '伸出手' }, { pic: RA.TL.feed, t: '給牠吃的' }, { pic: ICN.heart || HRT, t: '坐下來等牠' }], { x: false }), best = { clingy: 0, shy: 2, greedy: 1, play: 0, sleepy: 2, clean: 2 }[a.per]; if (!sc.isConnected) return; await react(box, a, k === best ? 'dance' : pick1(['look', 'hop', 'purr'])); if (k === best) hint(sc, '牠馬上就喜歡你了！'); await nap(sc, 500);
    const y = await talk({ n: SPN[a.sp], pic: face(a) }, '牠好像想住在這裡。要讓牠留下來嗎？', ['歡迎你！', '下次再來玩']); if (!sc.isConnected || !r.gate) return; r.gate = null; r.nextNew = Math.max(r.nextNew, T.day + 1); if (y) { save(); await react(box, a, 'look'); toast('牠點點頭，過幾天會再有朋友來。'); return to('main'); }
    await naming(a); a.born = T.day; if (k === best) a.hp = 2; const w = wishOf(a, r); if (w && r.A.filter(x => x.wish).length < 2 && rnd(2)) a.wish = w; r.A.push(a); HM[a.id] = { x: 1330, y: 520, left: 1 }; save(); SND.ok(); await react(box, a, 'dance'); to('main', { go: a.id }); toast(`${nm(a)}住進牧場了！`, 2600, HRT);
  };
  /* 動物的家:看大家在哪裡、請去新家、邀回來、看照片 */
  V.barn = sc => {
    const r = R(), where = a => a.gone ? '住在新家' : a.away ? '去旅行了' : a.live ? '也住在你家' : Estate.barn(a); sc.innerHTML = RA.BG.hen() + `<div class="brn scroll"><div class="brg">${r.A.map(a => `<button class="cc" data-id="${a.id}"><div>${AN(a, { nostat: 1 })}</div><b>${zh(nm(a))}</b>${RA.hearts(hOf(a))}<span>${zh(where(a))}</span></button>`).join('')}</div>${r.photos.length ? `<div class="bpt">${zh('旅行的照片')}</div><div class="brp">${r.photos.map(p => `<div>${RA.photo(p.to, AN({ ...(byId(p.a.id) || p.a), stat: null, wl: (byId(p.a.id) || {}).wl || RA.WP.map(() => 1), wc: (byId(p.a.id) || {}).wc || RA.WP.map(() => 0) }), p.items, p.pal)}</div>`).join('')}</div>` : ''}</div>`; back(sc); hint(sc, '這裡看得到每一隻動物。');
    $$('.cc', sc).forEach(b => tap(b, async () => {
      const a = byId(b.dataset.id); SND.pop(); if (a.away) { toast(`${nm(a)}去${RA.PH[a.away.to].n}旅行了，過一兩天就回來。`); return; }
      if (a.gone) { if (await talk(whoA(a), `${nm(a)}在新家過得很好，牠還記得你。要邀牠回來嗎？`, ['邀牠回來', '讓牠住在那裡']) === 0) { a.gone = 0; save(); SND.ok(); to('near', { id: a.id, cheer: 1, t: `${nm(a)}回來了！什麼都沒忘記。` }); } return; }
      const k = await talk(whoA(a), `${nm(a)}是一隻${PER[a.per]}的${SPN[a.sp]}。${a.know ? `最愛吃${ITEM[a.like].n}。` : ''}${a.pzk ? `喜歡被摸${ZN[a.pz]}。` : ''}`, ['去找牠', a.live ? '請牠住牧場就好' : r.A.filter(here).length > 1 ? '請牠去新家' : '回去']);
      if (k === 0) return to('near', { id: a.id }); if (a.live) { a.live = 0; save(); return to('barn'); } if (r.A.filter(here).length < 2) return; if (await talk(whoA(a), `隔壁的牧場也很歡迎${nm(a)}。東西都會幫牠留著，隨時可以邀回來。`, ['還是留下來', '送牠去新家']) === 1) { a.gone = 1; save(); toast(`${nm(a)}搬到新家了，會想念你的。`); to('barn'); }
    }));
    $$('.cc', sc).forEach((b, i) => {
      const a = r.A[i], card = el('<div class="r-card"></div>');
      b.replaceWith(card); card.append(b);
      tap(el(btn('取名字', 'w r-rename'), card), async () => { await rename(a); $('b', b).innerHTML = zh(nm(a)); });
    });
  };

  /* ==================== 十一、登記 ==================== */
  PAGE.ranch = {
    t: '牧場', init, day, vetPatient, returnVet, vetArt: (a, ov) => AN(a, { nostat: 1, ov }),
    open(sc, arg) { if (!arg && last && lastZy !== ZY_ON) arg = last; lastZy = ZY_ON; last = arg || null; view = null; const v = arg && V[arg.v] ? arg.v : 'main'; sc.classList.add('r-' + v); if (arg && arg.id && !byId(arg.id) && arg.v !== 'main') return V.main(sc, null); V[v](sc, arg || {}); },      // 開關注音時,留在原本的小畫面
    rules: { heartsOf, love, giftsFor, giftOf, tripTo, combos, gest, cutBalls, meet, mk, NEED, PTS, STAT, mkStat, COMBO, FAV, TRK, SEEDS, SPS, rollStats, wishOf }, dbg: { get view() { return view; }, V, to },
    meadow: {
      animals: () => R().A.filter(a => here(a) && !a.live),
      followers: () => R().walkHome === true ? R().A.filter(a => a.live && here(a)) : [],
      name: nm, rename, personality: a => PER[a.per],
      friends: frOf, hearts: hOf,
      invite(a) { if (here(a) && hOf(a) >= 5) { a.live = 1; a.asked = 1; save(); } },
      interact(a, k, food) {
        if (!here(a)) return;
        if (k === 'feed') {
          if (!a.foods.includes(food) || (food === a.meh && !a.know)) return false;
          if (food === a.like) a.know = 1;
          SND.soft();
        } else if (k === 'pet' || k === 'brush') SND.rub();
        else SND.pop();
        love(a, k); save();
        return true;
      }
    }
  };
  PAGE.eelhome = {
    t: '動物休息區',
    async back() {
      if (townGame) return openEelHome();
      const animals = R().A.filter(a => a.live && here(a));
      if (!animals.length) return go('home');
      const sc = $('.pg-eelhome');
      if ($('.tk', stage)) return;
      const choice = await talk({ n: '雙鰻的家' }, '要帶動物們一起出門散步嗎？', ['一起走', '讓牠們在家休息', '回牧場']);
      if (!sc?.isConnected || choice < 0) return;
      R().walkHome = choice === 0;
      if (choice === 2) animals.forEach(a => { a.live = 0; });
      go('home');
    },
    open(sc) {
      const residents = R().A.filter(a => a.live && here(a));
      const room = el('<div class="eel-home"><div class="eel-window"></div><div class="eel-host"></div><div class="eel-residents scroll"></div></div>', sc);
      $('.eel-host', room).innerHTML = ['a', 'b'].map(id => '<div>'+eelPic(id, { mood: 'happy' })+'</div>').join('');
      const list = $('.eel-residents', room);
      if (!residents.length) list.innerHTML = '<p>'+zh('跟牧場的動物熟了，就可以邀牠來家裡住。')+'</p>';
      for (const a of residents) {
        const card = el('<div class="eel-guest"></div>', list);
        const portrait = el('<button class="eel-pet">'+AN(a, { nostat: 1 })+'<b>'+zh(nm(a))+'</b></button>', card);
        tap(portrait, () => {
          SND.rub(); love(a, 'pet');
          anim(portrait, [{ transform: 'none' }, { transform: 'translateY(-10px)' }, { transform: 'none' }], 420);
        });
        tap(el(btn('取名字', 'w r-rename'), card), async () => { await rename(a); $('b', portrait).innerHTML = zh(nm(a)); });
      }
    }
  };
})();
