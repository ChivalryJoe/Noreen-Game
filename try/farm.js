'use strict';
/* ===== 農場:想做什麼菜 → 種 → 照顧 → 收成 → 做菜擺盤 =====
   規則(純函式,PAGE.farm.rules):
   - 一塊田收 1~5 個:種下 1,澆水、拔草、堆肥、處理狀況各 +1;另外一定留 1 顆種子。沒照顧、放很久都不會變少。
   - 彩色玉米:每顆玉米粒的顏色 = 自己的花色 + 隔壁田(上下左右)玉米的花色,同一個 seed 每次算出來都一樣。
   - 每日禮物 4 個,先給想做的菜還缺的(豬肉除外,要去雜貨車買)。
   圖都在 art_farm.js(FA)。用到的知識句是查過來源的原句,不要改寫。 */
(() => {
  const NEED = { corn: 2, sweet: 1, radish: 1, apple: 2, wheat: 2, scallion: 1, tomato: 1, pumpkin: 2, myst: 2 }, NP = 9;      // 幾天成熟、幾塊田
  const KNOW = { corn: '不同顏色的玉米互相授粉，同一根玉米就會有不同顏色。', corn2: '每一根玉米鬚都連著一顆玉米粒的位置，授粉後才會長出來。', sweet: '地瓜是膨大的根，馬鈴薯是膨大的莖，兩個不一樣。', radish: '我們吃的蘿蔔是根，和胡蘿蔔一樣長在土裡。', wheat: '小麥磨成麵粉，就能做麵包、麵條和餅乾。', tomato: '綠番茄長得夠成熟，摘下來後還會慢慢變紅。', scallion: '蔥白是葉子下面的葉鞘，用土蓋住會長得更長。', pumpkin: '南瓜有雄花和雌花，要靠蜜蜂幫忙傳花粉才會結果。', apple: '蘋果會放出乙烯，要和葉菜、胡蘿蔔分開放。', compost: '落葉和果皮被微生物分解後，會變成植物的肥料。', weed: '雜草會和蔬菜搶水、養分和陽光，小小的時候最好拔。', duck: '鴨子在稻田裡會吃害蟲、雜草和福壽螺，幫農夫的忙。' };
  // 菜:g 食材、cut 要切的、steps 步驟、kind 畫法、pet 動物也能吃
  const DISH = {
    cornsoup: { n: '玉米濃湯', g: { corn: 1, milk: 1, egg: 1 }, cut: ['corn'], steps: ['cut', 'stir'], kind: 'soup', c: '#ffe9a0', pet: 1 }, sweetbake: { n: '起司烤地瓜', g: { sweet: 1, milk: 1 }, cut: ['sweet'], steps: ['cut', 'oven'], kind: 'gratin', pet: 1 },
    applepie: { n: '蘋果派', g: { apple: 1, flour: 1, egg: 1 }, cut: ['apple'], steps: ['dough', 'cut', 'oven'], kind: 'pie', pet: 1 }, tomegg: { n: '番茄炒蛋', g: { tomato: 1, egg: 1, scallion: 1 }, cut: ['tomato', 'scallion'], steps: ['cut', 'pan'], kind: 'egg' },
    scalcake: { n: '蔥油餅', g: { flour: 1, scallion: 1 }, cut: ['scallion'], steps: ['cut', 'dough', 'pan'], kind: 'flat' }, pumpsoup: { n: '南瓜湯', g: { pumpkin: 1, milk: 1 }, cut: ['pumpkin'], steps: ['cut', 'stir'], kind: 'soup', c: '#ffc46a', pet: 1 },
    radcake: { n: '蘿蔔糕', g: { radish: 1, flour: 1, mush: 1 }, cut: ['radish', 'mush'], steps: ['cut', 'stir', 'pan'], kind: 'slab', c: '#fff3e0' }, dumpling: { n: '水餃', g: { flour: 1, pork: 1, scallion: 1 }, cut: ['pork', 'scallion'], steps: ['cut', 'dough', 'stir'], kind: 'dump', c: '#e8f4f4' },
    sandwich: { n: '三明治', g: { flour: 1, tomato: 1, egg: 1, pork: 1 }, cut: ['tomato'], steps: ['cut', 'pan'], kind: 'sand' }, vegcake: { n: '蔬菜蛋糕', g: { flour: 1, egg: 1, pumpkin: 1, cabbage: 1, milk: 1 }, cut: ['pumpkin', 'cabbage'], steps: ['cut', 'stir', 'dough', 'oven'], kind: 'cake', c: '#ffe0b0', pet: 1 }
  };
  const TR = { bug: '有小蟲', bird: '小鳥來偷吃', dry: '土太乾了', vine: '藤蔓亂爬' }, VINY = { sweet: 1, tomato: 1, pumpkin: 1 };
  const F = () => T.farm, now = p => p && p.crop, cname = c => c === 'myst' ? '神祕種子' : ITEM[c].n;

  /* ---------- 純規則 ---------- */
  const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const yieldOf = p => clamp(1 + [p.water, p.weed, p.comp, p.troub].filter(Boolean).length, 1, 5);
  const ripe = p => !!p.crop && p.d >= NEED[p.crop], cares = p => [p.water, p.weed, p.comp].filter(Boolean).length;
  const stageOf = p => ripe(p) ? 3 : p.d > 0 || cares(p) >= 3 ? 2 : cares(p) ? 1 : 0;      // 一照顧就馬上發芽,不用等明天
  const nearOf = i => [i % 3 ? i - 1 : -1, i % 3 < 2 ? i + 1 : -1, i - 3, i + 3].filter(k => k >= 0 && k < NP);
  // 花色 gene 是一串 y/p/w,隨機抽一個字當這一粒的顏色;mix = 隔壁田的花色。混進來的比例看有幾塊隔壁田
  function kernels(gene, mix, seed, n = FA.KROW * FA.KCOL) { const r = rng(seed), sh = [0, .3, .42, .5, .56][Math.min(4, mix.length)], one = g => g[Math.floor(r() * g.length)]; let s = ''; for (let i = 0; i < n; i++) s += r() < sh ? one(mix[Math.floor(r() * mix.length)]) : one(gene); return s; }
  // 這塊田收到的每一個長什麼樣子:to = 堆肥放最多的料決定的小變化
  function unitsOf(p) {
    const r = rng(p.seed), n = yieldOf(p), c = p.crop, S = FA.shapes(c in FA.SH ? c : 'corn'), out = [];
    for (let i = 0; i < n; i++) {
      const u = { crop: c }, a = r(), b = r(), z = r();
      if (c === 'corn') u.kern = kernels(p.gene || 'y', Object.values(p.mix || {}), p.seed + i * 977);
      else if (S.length) { const want = { heart: ['heart'], round: ['round', 'snow', 'flat', 'fat'], odd: S }[p.to], w = want && want.filter(k => S.includes(k)); if (w && w.length && a < (p.to === 'odd' ? .5 : .55)) u.shape = w[Math.floor(b * w.length)]; else if (a > .84 || (p.sure && !i)) u.shape = S[Math.floor(b * S.length)]; }
      if (p.to === 'big' || z < .07) u.big = 1; if (p.to === 'bright') u.bright = 1; out.push(u);
    }
    return out;
  }
  const isOdd = u => !!(u.shape || u.face || u.myst);
  const oddName = u => u.myst ? FA.MYST[u.myst].n : u.face ? '南瓜燈' : u.shape ? (FA.SH[u.crop].s[u.shape].n) : u.kern ? cornName(u.kern) : ITEM[u.crop].n;
  const cornName = k => { const s = [...new Set(k)]; return s.length === 1 ? FA.KN[s[0]] : s.length === 2 ? '雙色玉米' : '三色玉米'; };
  const missing = (id, have) => { const out = []; if (!DISH[id]) return out; for (const k in DISH[id].g) for (let i = have(k); i < DISH[id].g[k]; i++) out.push(k); return out; };
  // 每日禮物:o = { miss:[還缺的], growing:{作物:幾塊田}, seeds:id => 有幾顆 }
  function giftsOf(o, r = Math.random) {
    const p1 = a => a[Math.floor(r() * a.length)], out = o.miss.filter(k => k !== 'pork' && !(o.growing || {})[k]).slice(0, 4), noSeed = CROPS.filter(c => !o.seeds('s_' + c));
    if (out.length < 4 && noSeed.length) out.push('s_' + p1(noSeed));
    const POOL = ['egg', 'milk', 'flour', 'mush', 'lemon', 'berry', 'ribbon', 'button', 'bead', 'cloth', 'flower', 's_myst', ...CROPS.map(c => 's_' + c)];
    while (out.length < 4) { const k = p1(POOL); if (!out.includes(k)) out.push(k); }
    return out;
  }
  const lookOf = L => { const n = {}; let best = null; L.forEach(k => { const t = FA.MIX[k].to; n[t] = (n[t] || 0) + 1; if (!best || n[t] > n[best]) best = t; }); return best; };

  /* ---------- 存檔和小工具 ---------- */
  const blank = sc => ({ crop: null, sc: sc || null }), stock = id => has(id) + F().shelf.filter(u => u.crop === id).length, growing = () => { const g = {}; Estate.areas().flatMap(([,row])=>row).forEach(p => { if (p.crop) g[p.crop] = (g[p.crop] || 0) + 1; }); return g; };
  const miss = () => missing(F().wish, stock);
  function planted(crop, gene) {
    const WK = Object.keys(FA.WEED), n = 2 + rnd(3), sp = shuf([[92, 590], [255, 470], [432, 612], [598, 452], [772, 612], [930, 590]]).slice(0, n);
    return { crop, d: 0, seed: rnd(1e9), gene, mix: {}, weeds: sp.map(([x, y]) => { const k = pick1(WK), z = Math.random(); return { k, x, y, l: z < .26 ? 'worm' : z < .4 ? 'snail' : z < .5 ? 'mole' : z < .72 ? pick1(['button', 'stone', 'bead', 'shell', 'cone']) : z < .77 ? 's_myst' : k === 'clover' && z < .9 ? 'flower' : '' }; }), pk: [], wet: {}, pud: [], heaps: [], tr: null, water: 0, weed: 0, comp: 0, troub: 0 };
  }
  function sow(i, crop, gene) { const p = F().plots[i]; if (p.crop || !take('s_' + crop)) return false; F().plots[i] = Object.assign(planted(crop, gene || 'y'), { sc: p.sc || null, scx: p.scx }); save(); return true; }
  const setTr = (p, k) => { p.tr = k; p.bugs = k === 'bug' ? [0, 1, 2] : undefined; };
  function fixTr(p) { p.tr = null; p.troub = 1; save(); }      // 狀況處理好了:多收 1 個
  function duckHelp() { const p = Estate.areas().flatMap(([,row])=>row).find(p => p.crop && p.tr === 'bug'); if (!p) return null; fixTr(p); p.duck = 1; p.bugs = []; save(); return cname(p.crop); }
  const SAY_WANT = ['我好想吃{d}，聞起來一定很香。', '昨天夢到{d}，夢裡的盤子好漂亮。', '聽說你會做{d}，可以讓我嚐一口嗎？'], NIDS = ['rabbit', 'otter', 'bear', 'pangolin', 'owl', 'cat', 'granny', 'bun', 'squirrel', 'frog', 'dog'];
  const newGuest = () => ({ id: pick1(NIDS), dish: pick1(Object.keys(DISH)), s: rnd(SAY_WANT.length) });
  const newMail = () => giftsOf({ miss: miss(), growing: growing(), seeds: has });
  function day() {
    const f = F();
    for (const [,P] of Estate.areas(f)) {
    P.forEach((p, i) => { if (p.crop === 'corn' && !ripe(p)) nearOf(i).forEach(k => { if (P[k].crop === 'corn') p.mix[k] = P[k].gene; }); });      // 先記下隔壁的花色,再長大
    P.forEach(p => { if (p.crop) { p.d++; p.wet = {}; p.pud = []; p.duck = 0; } });
    // 同時最多三塊田有狀況,不會滿田都是驚嘆號;沒遇到狀況就長大的田,這一格直接算有
    shuf(P.filter(p => p.crop && !p.tr && !p.troub)).forEach(p => {
      if (P.filter(q => q.tr).length >= 3) { if (ripe(p)) p.troub = 1; return; } { const used = P.map(q => q.tr), all = ['bug', 'dry', ...(p.sc ? [] : ['bird']), ...(VINY[p.crop] ? ['vine'] : [])], fresh = all.filter(k => !used.includes(k)); setTr(p, pick1(fresh.length ? fresh : all)); }
    });
    }
    f.mail = f.mail.concat(newMail()).slice(-8); f.from = pick1(NIDS); if (!f.guest || Math.random() < .6) f.guest = newGuest(); f.spark = rnd(4); f.fly = Math.max(0, (f.fly || 0) - 1); save();
  }
  function init() {
    const first = !T.farm, f = T.farm = Object.assign({ v: 1, plots: [], wish: 'cornsoup', mail: null, from: 'granny', shelf: [], photos: [], keep: [], myst: [], kn: {}, guest: null, spark: 1, fly: 0 }, T.farm || {});
    while (f.plots.length < NP) f.plots.push(blank());
    for (const [, plots] of Estate.areas(f)) plots.forEach(p => {
      if (!p.crop) return;
      p.weeds ||= []; p.pk ||= []; p.wet ||= {}; p.pud ||= []; p.heaps ||= []; p.mix ||= {};
      if (p.tr === 'bug') p.bugs ||= [0, 1, 2];
    });
    if (first) {      // 一打開就有一塊能收、一塊有狀況、一塊剛種,其他空著
      CROPS.forEach(c => { T.bag['s_' + c] = (T.bag['s_' + c] || 0) + ({ corn: 4, radish: 2, tomato: 2, wheat: 2 }[c] || 1); }); T.bag.s_myst = (T.bag.s_myst || 0) + 1; T.bag.egg = (T.bag.egg || 0) + 1;
      f.plots[0] = Object.assign(planted('radish'), { d: 1, water: 1, weed: 1, weeds: [], comp: 1, troub: 1, to: 'odd', hc: '#b87a44', heaps: [[240, 600], [610, 620]], hb: ['leaf'], sure: 1, pk: [0, 1, 2, 3, 4] });
      f.plots[1] = Object.assign(planted('tomato'), { d: 0, water: 1, pk: [0, 1, 2, 3, 4] }); setTr(f.plots[1], 'bug'); f.plots[4] = planted('corn', 'y');
    }
    if (!f.mail) f.mail = newMail(); if (!f.guest) f.guest = newGuest(); return f;
  }

  /* ---------- 全螢幕的小畫面(照顧、收成、廚房) ---------- */
  const home = () => go('farm'), spd = () => Math.min(KIT.fast, 3);
  function sub(cls, t, html, o = {}) {
    $$('.fsub,.mask', stage).forEach(m => m.remove());
    const e = el(`<div class="fsub ${cls}">${html}<div class="fhd"><button class="tbb bk" aria-label="回去">${ICN.back}</button><div class="tbt">${zh(t)}</div><div class="fhr"></div></div></div>`, stage);
    tap($('.bk', e), () => { SND.pop(); if (o.back) { e.remove(); o.back(); } else home(); }); return e;
  }
  const put = (p, cls, x, y, w, h, s, o = '') => el(`<div class="${cls}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;${o}">${s}</div>`, p), mv = (e, x, y) => { e.style.left = x + 'px'; e.style.top = y + 'px'; };
  // 手指圖示示範動作:up 往上拉、side 左右、circ 畫圈、down 往下、tap 點。碰到畫面就消失
  function hint(e, x, y, k) { $$('.hnt', e).forEach(h => h.remove()); const h = put(e, 'hnt h-' + k, x - 26, y - 6, 56, 66, FA.HAND); const off = () => { h.remove(); e.removeEventListener('pointerdown', off, true); }; e.addEventListener('pointerdown', off, true); }
  function tip(e, t) { let s = $('.fsay', e); if (!t) { s && s.remove(); return; } if (!s) s = el('<div class="fsay"></div>', e); s.innerHTML = zh(t); }
  const hop = (e, h = 22, ms = 380) => e.animate([{ transform: 'none' }, { transform: `translateY(${-h}px)`, easing: 'ease-in' }, { transform: 'none' }], { duration: ms }), jig = e => e.animate([{ transform: 'rotate(-7deg)' }, { transform: 'rotate(7deg)' }, { transform: 'rotate(-4deg)' }, { transform: 'none' }], { duration: 320 });
  const know = (k, force) => { const f = F(); if (!KNOW[k] || (f.kn[k] && !force)) return ''; f.kn[k] = 1; save(); return KNOW[k]; };
  const BG = (o = {}) => svg(1024, 768, `<g stroke="none"><rect width="1024" height="768" fill="${o.sky || '#d4edf6'}"/></g>${FA.cloud(180, 130, 1.3)}${FA.cloud(820, 120, 1.1)}<path d="M-10 270 Q150 160 340 240 Q560 140 760 236 Q900 180 1034 230 V400 H-10Z" fill="#c4e4b4" stroke="none"/>${FA.tree(70, 286, .9, '#a8d490')}${FA.tree(960, 280, 1, '#a8d490')}${FA.tree(880, 272, .6, '#b4dc9c')}<path d="M-10 290 Q500 262 1034 290 V778 H-10Z" fill="#a8d488" stroke="none"/>${FA.fence(-14, 306, 28, .95)}${o.in || ''}`);

  /* ---------- 主畫面 ---------- */
  const PP = Array.from({ length: NP }, (_, i) => { const r = Math.floor(i / 3), c = i % 3, w = [212, 226, 238][r], h = [92, 98, 104][r]; return { x: [[262, 520, 778], [258, 522, 786], [248, 514, 780]][r][c], y: [354, 494, 640][r], w: w - 4, h }; });
  const crack = '<path d="M20 30 L34 42 L30 58 L46 70 M34 42 L54 38 L62 26 M90 24 L98 44 L88 60 L100 78 M98 44 L122 50 M150 28 L146 46 L164 60 L158 78 M146 46 L130 60" stroke="#7a5230" stroke-width="3"/>';
  const fieldSpots = (c, w, h) => c === 'apple' ? [[w / 2, h * .82, .8]] : c === 'pumpkin' ? [[w * .3, h * .78, .72], [w * .7, h * .6, .72]] : [[w * .2, h * .56, .64], [w * .5, h * .86, .68], [w * .8, h * .56, .64]];
  function plotPic(p, w, h) {      // 做過的事都留在田裡:濕土、乾淨的地、堆肥堆、水溝、藤架、稻草人
    const X = x => (x - 40) / 944 * w, Y = y => (y - 300) / 340 * h; let s = FA.soil(w, h);
    if (!p.crop) return svg(w, h, s + (p.sc ? FA.at(w * .5, h * .8, .74, FA.scare(p.sc)) : ''), 3);
    const id = aid(), wet = Object.entries(p.wet).map(([k, l]) => { const [a, b] = k.split(',').map(Number); return `<ellipse cx="${X(60 + a * 40).toFixed(0)}" cy="${Y(317 + b * 34).toFixed(0)}" rx="13" ry="8" opacity="${Math.min(.75, .25 + l * .4).toFixed(2)}"/>`; }).join('');
    if (wet) s += `<clipPath id="${id}"><path d="${FA.soilD(w, h)}"/></clipPath><g clip-path="url(#${id})" fill="#6e4326" stroke="none">${wet}</g>`;
    if (p.ditch) s += `<path d="${FA.line(p.ditch.map(q => [+X(q[0]).toFixed(1), +Y(q[1]).toFixed(1)]))}" stroke="#8a5a34" stroke-width="10"/><path d="${FA.line(p.ditch.map(q => [+X(q[0]).toFixed(1), +Y(q[1]).toFixed(1)]))}" stroke="#8fd0ee" stroke-width="6"/>`;
    if (p.tr === 'dry') s += `<g transform="scale(${w / 184} ${h / 100})">${crack}</g>`;
    s += (p.pud || []).map(q => FA.at(X(q[0]), Y(q[1]), .5, '<ellipse rx="26" ry="9" fill="#a8d8ee" stroke="#6fa8c8"/>')).join('') + p.heaps.map(q => FA.at(X(q[0]), Y(q[1]), .62, FA.heap(p.hc || '#8a5a34', p.hb))).join('');
    const L = fieldSpots(p.crop, w, h).map(q => [q[1], FA.at(q[0], q[1], q[2], `<g stroke-width="4">${FA.plant(p.crop, stageOf(p))}</g>`)]);
    p.weeds.filter(q => !q.g).forEach(q => L.push([Y(q.y), FA.at(X(q.x), Y(q.y), .42, `<g stroke-width="5">${FA.WEED[q.k].up}</g>`)]));
    if (p.vine) L.push([h * .2, `<g transform="translate(${w - 62} ${-46}) scale(.18)" stroke-width="12"><path d="M20 340 V20 H300 V340 M20 130 H300 M20 240 H300 M110 20 V340 M205 20 V340" stroke="#d6a870" stroke-width="16"/><path d="${FA.line(p.vine)}" stroke="#6fae4c" stroke-width="22"/>${p.vine.filter((_, i) => i % 5 === 2).map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="22" fill="#ffb0c8"/>`).join('')}</g>`]);
    if (p.sc) L.push([h * .3, FA.at(w * (p.scx || .38), h * .36, .66, `<g stroke-width="4">${FA.scare(p.sc)}</g>`)]);
    s += L.sort((a, b) => a[0] - b[0]).map(q => q[1]).join('');
    const pic = (k, x, y, z) => { const v = FA.inner(FA.CR[k]); return FA.at(x, y, z, v.s); };
    if (p.tr === 'bug') s += pic('cater', w * .1, h * .1, .48) + pic('cater2', w * .56, h * .3, .42) + pic('cater', w * .72, h * .0, .42);
    if (p.tr === 'bird') s += pic('bird', w * .08, -24, .46) + pic('bird', w * .66, -18, .46);
    if (p.tr === 'vine') s += `<path d="M10 ${h * .7} q30 -34 54 -8 t54 -6 t50 4" stroke-width="9"/><path d="M10 ${h * .7} q30 -34 54 -8 t54 -6 t50 4" stroke="#6fae4c" stroke-width="5"/>` + FA.heartLf(40, h * .5, -20, .8) + FA.heartLf(92, h * .62, 160, .8) + FA.heartLf(140, h * .5, 10, .8);
    return svg(w, h, s, 3);
  }
  const plus = svg(48, 48, '<path d="M24 10 V38 M10 24 H38" stroke="#6fae4c" stroke-width="8"/>');
  function shelfPic(big) {
    const U = F().shelf.slice(-6); return svg(160, 130, `<path d="M14 6 H146 V124 H14Z" fill="#c98a54"/><path d="M22 14 H138 V62 H22Z M22 70 H138 V116 H22Z" fill="#f7e2bc"/>` + U.map((u, k) => { const x = 42 + (k % 3) * 38, y = k < 3 ? 40 : 94; return u.myst ? FA.at(x - 20, y - 20, .27, `<g stroke-width="6">${FA.inner(FA.MYST[u.myst].pic).s}</g>`) : FA.at(x, y, .36, `<g stroke-width="6">${FA.bodyIn(u.crop, u)}</g>`); }).join('') + (U.length ? '' : FA.at(42, 44, .6, FA.inner(ICN.star).s, 0) + FA.at(92, 92, .6, FA.inner(ICN.star).s)));
  }
  function open(sc, arg) {
    init(); const f = F(), P = f.plots, ms = miss(), gr = growing(), want = [];
    ms.forEach(c => { if (CROPS.includes(c)) { if (gr[c]) gr[c]--; else want.push(c); } else if (c === 'flour' && !stock('wheat')) { if (gr.wheat) gr.wheat--; else want.push('wheat'); } });
    const ready = !ms.length, W = DISH[f.wish], emp = P.map((p, i) => p.crop ? -1 : i).filter(i => i >= 0);
    sc.innerHTML = `<div class="fbg">${FA.field()}</div>
      <button class="bd kit ${ready ? 'on' : ''}" style="left:14px;top:92px;width:186px;height:206px"><span class="bdp">${FA.HOUSE.kitchen}</span>${ready ? '<i class="smk"></i><i class="smk b"></i>' : ''}<b>${zh(ready ? '可以做菜' : '廚房')}</b></button>
      <button class="bd brd" style="left:212px;top:140px;width:176px;height:166px"><span class="bdp">${FA.board(176, 150)}</span><span class="bdw">${dishPic(f.wish)}</span><b>${zh('想做的菜')}</b></button>
      <button class="bd mail" style="left:384px;top:196px;width:114px;height:110px"><span class="bdp ${f.mail.length ? 'wig' : ''}">${FA.HOUSE.mail}</span>${f.mail.length ? `<i class="flg">${ICN.gift}</i>` : ''}<b>${zh('信箱')}</b></button>
      <button class="bd crf" style="left:498px;top:142px;width:164px;height:164px"><span class="bdp">${FA.HOUSE.craft}</span><b>${zh('手作棚')}</b></button>
      <button class="bd shf" style="left:674px;top:172px;width:130px;height:134px"><span class="bdp">${shelfPic()}</span><b>${zh('展示架')}</b></button>
      <button class="bd crt" style="left:814px;top:150px;width:196px;height:156px"><span class="bdp">${FA.HOUSE.cart}</span><b>${zh('雜貨車')}</b></button>
      ${P.map((p, i) => { const q = PP[i], w = p.crop ? null : want[emp.indexOf(i)]; return `<button class="fp ${p.crop && ripe(p) ? 'ripe' : ''}" data-i="${i}" style="left:${q.x}px;top:${q.y}px;width:${q.w}px;height:${q.h}px">${plotPic(p, q.w, q.h)}</button>${p.crop ? (p.tr ? `<div class="bub" style="left:${q.x + q.w - 40}px;top:${q.y - 34}px">${ICN.help}</div>` : '') + (ripe(p) ? `<div class="bub r" style="left:${q.x + q.w - (p.tr ? 98 : 40)}px;top:${q.y - 34}px">${ICN.star}</div>` : '') : `<button class="fsg ${w ? 'want' : ''}" data-i="${i}" data-c="${w || ''}" style="left:${q.x + q.w / 2 - 34}px;top:${q.y + 8}px" aria-label="種">${w ? ITEM[w].ic : plus}</button>`}`; }).join('')}
      <button class="fwell" style="left:20px;top:330px;width:104px;height:120px" aria-label="水井">${FA.HOUSE.well}</button>
      <button class="fguest" style="left:134px;top:340px;width:84px;height:116px" aria-label="客人">${npc(f.guest.id, { arm: 'wave', wear: T.wear[f.guest.id] })}<i>${dishPic(f.guest.dish)}</i></button>
      ${f.spark ? `<button class="fspk" style="left:${[0, 176, 20, 150][f.spark]}px;top:${[0, 640, 700, 480][f.spark]}px" aria-label="亮亮的地方">${ICN.spark}</button>` : ''}
      <button class="feel" style="left:34px;top:478px;width:140px;height:250px" aria-label="花園鰻">${eelPic(T.eel, { mood: P.some(ripe) ? 'happy' : '' })}${Estate.uniform('farm')}</button>
      ${Array.from({ length: Math.min(3, f.fly || 0) }, (_, k) => `<div class="ffly k${k}">${FA.CR.fly}</div>`).join('')}`;
    $$('.fp', sc).forEach(b => tap(b, () => { SND.pop(); const i = +b.dataset.i, p = P[i]; if (!p.crop) return seedWin(i); if (ripe(p) && yieldOf(p) === 5) harvest(i); else care(i); }));
    $$('.fsg', sc).forEach(b => tap(b, () => { const i = +b.dataset.i, c = b.dataset.c; if (!c) { SND.pop(); return seedWin(i); } if (c === 'corn' && has('s_corn')) return cornWin(i); if (has('s_' + c)) return sowAt(i, c); SND.pop(); toast(`${ITEM['s_' + c].n}用完了，雜貨車有賣。`); cart(); }));
    tap($('.kit', sc), () => { SND.pop(); ready ? dishWin(f.wish) : menu(); }); tap($('.brd', sc), () => { SND.pop(); menu(); }); tap($('.mail', sc), () => { SND.pop(); mail(); }); tap($('.crt', sc), () => { SND.bell(); cart(); }); tap($('.shf', sc), () => { SND.pop(); shelf(); });
    tap($('.crf', sc), () => { SND.pop(); if (PAGE.workshop) go('workshop', { from:'farm' }); else CRAFT.open({}); });
    const mill = PAGE.workshop && Workshop.placement('field');
    if (mill) el('<div class="ws-mill" role="img" aria-label="' + esc(mill.name) + '">' + mill.svg + '</div>', sc);
    tap($('.feel', sc), () => { SND.eel(); hop($('.feel', sc)); toast(eelSay(), 3000); }); tap($('.fwell', sc), () => { SND.water(); const q = boxOf($('.fwell', sc)); puff(q.x + 52, q.y + 70, FA.SPLASH, 6, 50); });
    tap($('.fguest', sc), async () => { SND.pop(); const g = f.guest; if (await talk(who(g.id, 'happy'), [SAY_WANT[g.s].replace('{d}', Estate.dishName(g.dish))], f.wish === g.dish ? ['正在準備了！'] : ['好，我來做！', '下次再說']) === 0 && f.wish !== g.dish) { f.wish = g.dish; save(); go('farm'); toast(`菜單板換成${d.n}了。`); } });
    const sp = $('.fspk', sc); if (sp) tap(sp, async () => { const q = boxOf(sp); sp.remove(); SND.dig(); puff(q.x + 30, q.y + 30, FA.CRUMB, 7, 50); const k = pick1(['button', 'stone', 'bead', 'shell', 'cone', 'flower', 'ribbon', 's_myst']); f.spark = 0; give(k); await wait(250); SND.ok(); toast(`挖到了${ITEM[k].n}！`, 2400, ITEM[k].ic); fly(ITEM[k].ic, q.x + 30, q.y + 30, $('.tb .bag') || [800, 30]); });
    if (arg?.plot != null) care(arg.plot);
  }
  function eelSay() {
    const f = F(), P = f.plots, L = [], r = P.find(ripe), t = P.find(p => p.tr); if (r) L.push(`${cname(r.crop)}長大了，快來收成！`); if (t) L.push(`${cname(t.crop)}田${TR[t.tr]}，去看看吧。`); if (f.mail.length) L.push('信箱裡有禮物喔！'); if (!miss().length) L.push(`${Estate.dishName(f.wish)}的食材都有了，肚子好餓！`);
    if (P.some(p => !p.crop)) L.push('空空的田想要種子。'); L.push('我最喜歡踩水坑了！', '你聞，泥土香香的。', '玉米種在不同顏色的玉米旁邊，會發生什麼事呢？'); return pick1(L.slice(0, 3));
  }
  function sowAt(i, c, gene) {
    if (!sow(i, c, gene)) { SND.no(); toast('種子用完了，雜貨車有賣。'); return; }
    const q = PP[i]; go('farm'); SND.dig(); puff(q.x + q.w / 2, q.y + 40, FA.CRUMB, 7, 60); const b = $(`.fp[data-i="${i}"]`); b && hop(b, 12); SND.pop();
  }
  function seedWin(i, plant = sowAt) {
    const f = F(), ms = miss(), L = [...CROPS, 'myst'].map(c => ({ c, id: 's_' + c }));
    const W = win({ t: Estate.plotName(i,'要種什麼呢？'), w: 800, h: 600, html: `<div class="sdg">${L.map(o => `<button class="sd ${has(o.id) ? '' : 'off'}" data-c="${o.c}">${ms.includes(o.c) || (o.c === 'wheat' && ms.includes('flour')) ? `<i>${ICN.star}</i>` : ''}<span class="sdp">${o.c === 'myst' ? ITEM.s_myst.ic : ITEM[o.c].ic}</span><span>${zh(cname(o.c))}</span><b>${has(o.id)}</b></button>`).join('')}</div>` });
    $$('.sd', W.el).forEach(b => tap(b, () => { const c = b.dataset.c; if (!has('s_' + c)) { SND.no(); toast(c === 'myst' ? '神祕種子要靠朋友送，或是在土裡找到。' : '種子用完了，雜貨車有賣。'); return; } W.close(); c === 'corn' ? cornWin(i, plant) : plant(i, c); }));
  }
  const cornPic = k => FA.bodyPic('corn', { kern: k });
  async function cornWin(i, plant = sowAt) {      // 玉米要選花色:三種純色,或自己留的種
    const f = F(), base = ['y', 'p', 'w'], K = f.keep, nb = nearOf(i).filter(k => F().plots[k].crop === 'corn').length;
    const k = await choose(nb ? '旁邊也有玉米，選個顏色吧！' : '要種什麼顏色的玉米？', [...base.map(c => ({ pic: cornPic(c), t: FA.KN[c] })), ...K.map(u => ({ pic: cornPic(u.g), t: u.n }))], { w: 900, h: K.length ? 640 : 400 });
    if (k >= 0) plant(i, 'corn', k < 3 ? base[k] : K[k - 3].g);
  }

  /* ---------- 照顧一塊田 ---------- */
  const SPOT = c => c === 'apple' ? [[512, 540]] : c === 'pumpkin' ? [[230, 500], [512, 590], [800, 500]] : [[170, 470], [340, 566], [512, 462], [684, 566], [856, 470]], PK = c => c === 'apple' ? 2.1 : c === 'pumpkin' ? 1.7 : 1.45;
  const inSoil = (x, y) => x > 60 && x < 964 && y > 316 && y < 636;
  function care(i, back) {
    const p = F().plots[i]; if (!p.crop) return home();
    const S = SPOT(p.crop), K = PK(p.crop), st = () => stageOf(p);
    const e = sub('care', Estate.plotName(i,p.crop === 'myst' ? '神祕種子田' : cname(p.crop) + '田'), `<div class="abs">${BG({ in: `<g transform="translate(40 300)" stroke-width="4">${FA.soil(944, 340)}</g>` })}</div><canvas class="wetc" width="944" height="340"></canvas><div class="lay"></div>
      <div class="tray"></div>`, { back });
    const lay = $('.lay', e), tray = $('.tray', e), cv = $('.wetc', e).getContext('2d'); cv.clip(new Path2D(FA.soilD(944, 340)));
    const wetAt = (x, y, r, a) => { const g = cv.createRadialGradient(x - 40, y - 300, 2, x - 40, y - 300, r); g.addColorStop(0, `rgba(88,50,26,${a})`); g.addColorStop(1, 'rgba(88,50,26,0)'); cv.fillStyle = g; cv.beginPath(); cv.ellipse(x - 40, y - 300, r, r * .62, 0, 0, 7); cv.fill(); };
    Object.entries(p.wet).forEach(([k, l]) => { const [a, b] = k.split(',').map(Number); wetAt(60 + a * 40, 317 + b * 34, 46, Math.min(.7, .2 + l * .4)); });
    const plants = S.map(([x, y], k) => { const w = 120 * K, h = 140 * K, d = put(lay, 'plt' + (p.pk.includes(k) || p.water || !st() ? '' : ' droop'), x - w / 2, y - 130 * K, w, h, '', `z-index:${y}`); d.dataset.k = k; return d; });
    const drawPlants = () => plants.forEach(d => { d.innerHTML = FA.wrap(-60, -130, 120, 140, FA.plant(p.crop, st()), 2.4); }); drawPlants();
    // 上面一列:五格,做過的事變成作物(= 收成會有幾個)
    const pips = () => { const L = [[1, FA.wrap(-30, -40, 60, 50, FA.plant(p.crop === 'myst' ? 'myst' : 'corn', 1))], [p.water, ICN.drop], [p.weed, FA.wrap(-50, -70, 100, 80, FA.WEED.grass.up, 4)], [p.comp, FA.wrap(-34, -34, 68, 50, FA.heap('#a5733f', ['leaf', 'shell']))], [p.troub, p.tr === 'bird' ? FA.CR.bird : p.tr === 'bug' ? FA.CR.cater : ICN.help]]; $('.fhr', e).innerHTML = `<div class="pips">${L.map(q => `<span class="pip ${q[0] ? 'on' : ''}">${q[0] ? (p.crop === 'myst' ? ITEM.s_myst.ic : ITEM[p.crop].ic) : q[1]}</span>`).join('')}</div>${back ? '' : ripe(p) ? btn('收成！', 'g', FA.BASKET) : nextOf() >= 0 ? btn('下一塊田', 'w s nx') : ''}`; const b = $('.fhr .bt', e); if (b) tap(b, () => { SND.pop(); ripe(p) ? harvest(i) : care(nextOf()); }); };
    const nextOf = () => { for (let k = 1; k < NP; k++) { const j = (i + k) % NP, q = F().plots[j]; if (q.crop && yieldOf(q) < (q.tr || q.troub ? 5 : 4)) return j; } return -1; };
    let earned = async k => { if (p[k]) return; const s0 = st(); p[k] = 1; save(); SND.ok(); pips(); const pp = $$('.pip', e)[{ water: 1, weed: 2, comp: 3, troub: 4 }[k]]; hop(pp, 14); if (st() !== s0) { drawPlants(); plants.forEach(d => hop(d, 26, 500)); } else plants.forEach(d => jig(d)); }; pips();

    /* 澆水:水壺拖到哪,哪裡就濕;同一個地方澆太多會變水坑,花園鰻會跑來踩 */
    const can = put(tray, 'tool can', 40, 648, 150, 114, FA.CAN), drops = Array.from({ length: 12 }, () => put(e, 'drp', -50, -50, 22, 22, FA.SPLASH)); let hold = null, dt0 = 0, dk = 0, pour = 0;
    drag(can, { down: (x, y) => { hold = [x, y]; can.classList.add('up'); mv(can, x - 96, y - 60); }, move: (x, y) => { hold = [x, y]; mv(can, x - 96, y - 60); can.classList.toggle('tilt', y < 620); }, up: () => { hold = null; can.classList.remove('up', 'tilt'); mv(can, 40, 648); save(); } });
    const D = drops.map(() => null);
    loop(dt => {
      dt *= spd(); D.forEach((d, k) => { if (!d) return; d[1] += (d[3] += 1500 * dt) * dt; if (d[1] > d[2]) { D[k] = null; drops[k].style.transform = 'translate(-90px,-90px)'; } else drops[k].style.transform = `translate(${d[0] + 50}px,${d[1] + 50}px)`; });
      if (!hold || hold[1] > 620) return; const sx = hold[0] - 92, sy = hold[1] - 20, gy = clamp(sy + 104, 330, 628);
      if ((dt0 += dt) > .05) { dt0 = 0; D[dk % 12] = [sx + rnd(44) - 28, sy, gy - 8 + rnd(18), 90]; dk++; if (dk % 5 === 0) SND.water(); }
      if (!inSoil(sx, gy)) return; pour += dt; wetAt(sx + rnd(30) - 15, gy + rnd(18) - 9, 44, .06);
      const key = `${clamp(Math.round((sx - 60) / 40), 0, 22)},${clamp(Math.round((gy - 317) / 34), 0, 9)}`; p.wet[key] = Math.min(3, (p.wet[key] || 0) + dt);
      S.forEach(([x, y], k) => { if (!p.pk.includes(k) && Math.hypot(sx - x, (gy - y) * 1.3) < (p.crop === 'apple' ? 150 : 82)) { const d = plants[k]; d.w = (d.w || 0) + dt; if (d.w > .35) { p.pk.push(k); d.classList.remove('droop'); hop(d, 20); tone(520 + k * 90, .14); puff(x, y - 60, ICN.spark, 4, 60); if (p.pk.length === S.length) earned('water'); } } });
      if (p.wet[key] > 1.1 && p.pud.length < 3 && !p.pud.some(q => Math.hypot(q[0] - sx, q[1] - gy) < 130)) { p.pud.push([Math.round(sx), Math.round(gy)]); puddle(sx, gy, 1); }
      if (pour > 6 && !e.rb) { e.rb = 1; put(lay, 'rainb', 300, 90, 420, 200, svg(420, 210, ['#f29a94', '#ffc98a', '#fff0a0', '#a8dc9c', '#a8d4f0', '#c8b0e8'].map((c, k) => `<path d="M${20 + k * 13} 205 A${190 - k * 13} ${180 - k * 13} 0 0 1 ${400 - k * 13} 205" stroke="${c}" stroke-width="13" opacity=".8"/>`).join('')), 'z-index:1'); SND.heart(); }
    }, e);
    async function puddle(x, y, live) {
      const d = put(lay, 'pud', x - 58, y - 22, 116, 46, FA.PUD, `z-index:${Math.round(y) - 4}`); if (!live) return;
      SND.pop(); const frog = Math.random() < .3 && e.eel, g = frog ? put(lay, 'jmp', x - 40, y - 74, 80, 72, FA.CR.frog, `z-index:${Math.round(y)}`) : put(lay, 'jmp', x - 62, y - 208, 124, 222, eelPic(T.eel, { mood: 'happy' }), `z-index:${Math.round(y)}`); e.eel = 1;
      g.animate([{ transform: 'translate(-300px,-120px)', opacity: 0 }, { transform: 'translate(-140px,-170px)', opacity: 1 }, { transform: 'none' }], { duration: 620, easing: 'ease-in' });
      for (let k = 0; k < 4; k++) { await wait(k ? 420 : 620); if (!g.isConnected) return; puff(x, y - 6, FA.SPLASH, 6, 80); SND.water(); frog ? tone(300, .1, 'square', 0, .05, 200) : k === 0 && SND.eel(); hop(g, 34, 400); }
      await wait(500); g.animate([{ transform: 'none' }, { transform: 'translate(220px,-260px)', opacity: 0 }], { duration: 500 }).onfinish = () => g.remove(); if (d.isConnected) jig(d);
    }
    p.pud.forEach(q => puddle(q[0], q[1]));

    /* 拔草:抓住往上拉。每種草要用的力氣不一樣,拔起來的洞裡可能有東西 */
    const WP = { grass: [70, 0], clover: [54, 0], dande: [165, 0], big: [120, 150] };
    p.weeds.forEach((w, k) => {
      const hole = () => put(lay, 'hole', w.x - 44, w.y - 14, 88, 32, svg(88, 32, '<ellipse cx="44" cy="16" rx="42" ry="14" fill="#a06a3e" stroke="none"/><ellipse cx="44" cy="13" rx="28" ry="7" fill="#8a5630" stroke="none"/>'), 'z-index:2'); if (w.g) return hole();
      const W = 126, H = 178, d = put(lay, 'weed', w.x - W / 2, w.y - 105, W, H, FA.weedPic(w.k), `z-index:${w.y + 1}`); let sx, sy, wig = 0, out = false, n = 0; const [need, wg] = WP[w.k];
      drag(d, {
        down: (x, y) => { sx = x; sy = y; n = 0; SND.rub(); }, move: (x, y, dx) => {
          if (out) { mv(d, x - W / 2, y - 60); return; } wig += Math.abs(dx); const up = Math.max(0, sy - y), loose = wg ? clamp(wig / wg, .12, 1) : 1, v = up * loose, t = clamp((x - sx) * .22, -34, 34);
          d.style.transform = `rotate(${t}deg) translateY(${-v * .28}px) scaleY(${1 + Math.min(.42, up / need * .3)})`; if (++n % 7 === 0) { puff(w.x, w.y, FA.CRUMB, 2, 36); SND.dig(); }
          if (wg && up > 90 && wig < wg && !d.tp) { d.tp = 1; tip(e, '這棵抓得好緊！左右搖一搖再拉。'); }
          if (v > need) { out = true; w.g = 1; save(); tip(e); hole(); lay.appendChild(d); d.innerHTML = FA.weedPic(w.k, 1); d.style.transform = 'none'; d.style.zIndex = 900; mv(d, x - W / 2, y - 60); SND.pull(); puff(w.x, w.y, FA.CRUMB, 8, 80); loot(w); }
        }, up: (x, y) => { if (!out) { d.animate([{ transform: d.style.transform }, { transform: 'scaleY(.84)' }, { transform: 'none' }], { duration: 300 }); d.style.transform = ''; tone(240, .16, 'triangle', 0, .08, 160); return; } d.animate([{ transform: 'none' }, { transform: `translate(${x > 512 ? 300 : -300}px,-160px) rotate(300deg)`, opacity: 0 }], { duration: 650 }).onfinish = () => d.remove(); if (p.weeds.every(q => q.g) && !p.weed) { earned('weed'); const s = know('weed'); if (s) toast(s, 4200); } }
      });
    });
    async function loot(w) {
      const l = w.l; if (!l) { if (w.k === 'dande') puff(w.x, w.y - 120, ICN.spark, 8, 130); return; }
      if (ITEM[l]) { const d = put(lay, 'lt', w.x - 32, w.y - 50, 64, 64, ITEM[l].ic, 'z-index:890'); hop(d, 50, 500); SND.heart(); give(l); toast(l === 'flower' ? '葉子下面有一朵小花！' : `泥土裡有${ITEM[l].n}！`, 2200, ITEM[l].ic); await wait(900); d.remove(); return; }
      const d = put(lay, 'lt', w.x - 44, w.y - 52, 88, 66, FA.CR[l], 'z-index:890'); d.animate([{ transform: 'translateY(40px) scale(.3)' }, { transform: 'translateY(-24px)' }, { transform: 'none' }], { duration: 420 }); tone(l === 'mole' ? 260 : 620, .12); tone(l === 'mole' ? 330 : 780, .12, 'sine', .12);
      tap(d, () => { jig(d); SND.pop(); }); await wait(l === 'mole' ? 1300 : 1900); if (!d.isConnected) return; d.animate(l === 'snail' ? [{ transform: 'none' }, { transform: `translateX(${w.x > 512 ? 260 : -260}px)`, opacity: 0 }] : [{ transform: 'none' }, { transform: 'translateY(46px) scale(.3)' }], { duration: l === 'snail' ? 3200 : 420 }).onfinish = () => d.remove();
    }

    /* 堆肥:自己選料攪拌,再點田裡放三堆 */
    const bin = tap(put(tray, 'tool bin', 214, 650, 108, 108, FA.BIN), () => { if (p.comp && p.heaps.length >= 3) { jig(bin); toast('這塊田的堆肥夠了。'); return; } SND.pop(); if (p.hc) return tip(e, '點一點田裡，放下堆肥。'); compost(r => { p.hc = r.c; p.hb = r.bits; p.to = r.to; save(); heapMode(); }); });
    const heapPic = q => put(lay, 'hp', q[0] - 56, q[1] - 48, 112, 66, FA.wrap(-34, -32, 68, 40, FA.heap(p.hc, p.hb), 2), `z-index:${q[1] - 6}`); p.heaps.forEach(heapPic);
    function heapMode() { if (!p.hc || p.heaps.length >= 3) return; bin.classList.add('fglow'); tip(e, '點一點田裡，放下堆肥。'); hint(e, 430, 520, 'tap'); }
    tap(lay, ev => { const [x, y] = xy(ev); if (!p.hc || p.heaps.length >= 3 || !inSoil(x, y)) return; const q = [Math.round(x), Math.round(y)]; p.heaps.push(q); hop(heapPic(q), 24); SND.dig(); puff(x, y, FA.CRUMB, 5, 50); save(); if (!p.comp) { earned('comp'); const s = know('compost'); if (s) toast(s, 4200); } if (p.heaps.length >= 3) { bin.classList.remove('fglow'); tip(e); } });
    if (p.hc && p.heaps.length < 3 && !p.comp) heapMode();

    /* 狀況 */
    const solved = async t => { p.tr = null; tray2(); await earned('troub'); save(); if (t) toast(t); };
    const tray2 = () => $$('.trb', e).forEach(q => q.remove()), big = (t, ic, fn) => tap(put(tray, 'trb', 356, 676, 620, 64, btn(t, 'p', ic)).firstElementChild, fn);
    if (p.sc) scarer(); if (p.ditch) ditchPic(p.ditch); if (p.vine) trellis(true); if (p.tr === 'bug') bugs(); if (p.tr === 'bird') birds(); if (p.tr === 'dry') dry(); if (p.tr === 'vine') trellis(false);
    if (p.duck) duckIn(true);
    if (!p.tr) { if (!p.water) { tip(e, ''); hint(e, 110, 690, 'drg'); } else if (!p.weed && p.weeds.some(w => !w.g)) { const w = p.weeds.find(w => !w.g); hint(e, w.x, w.y - 40, 'up'); } }

    function bugs() {      // 葉子靠近小蟲,小蟲會爬上來;帶到草叢放下。或請小鴨來
      put(lay, 'home', 852, 186, 160, 110, FA.wrap(-48, -46, 96, 50, FA.bush(0, 0, 1) + FA.flo(-20, -18, '#ffb0c8', .8) + FA.flo(18, -20, '#fff3a0', .8)), 'z-index:3'); const on = [], bg = p.bugs.map(k => { const s = S[(k * 2) % S.length], x = s[0] + [-34, 30, 6][k], y = s[1] - [60, 86, 40][k] - (S.length === 1 ? k * 40 : 0), d = put(lay, 'bug', x - 36, y - 24, 72, 48, FA.CR[k % 2 ? 'cater2' : 'cater'], 'z-index:800'); d.k = k; tap(d, () => { hop(d, 14); tone(900, .06); }); return d; });
      const leaf = put(tray, 'tool leaf', 368, 666, 150, 76, FA.LEAFBIG); let lx = 0, ly = 0; tip(e, '葉子靠近小蟲，牠會爬上來。帶牠去旁邊的草叢吧！'); hint(e, 440, 690, 'drg');
      drag(leaf, { down: () => { leaf.style.zIndex = 850; }, move: (x, y) => { lx = x; ly = y; mv(leaf, x - 75, y - 50); on.forEach((d, k) => mv(d, x - 62 + k * 36, y - 74)); bg.forEach(d => { if (d.on || !d.isConnected) return; const b = boxOf(d); if (Math.hypot(b.x + 36 - x, b.y + 24 - y) < 62) { d.on = 1; on.push(d); d.style.zIndex = 860; tone(700 + on.length * 120, .1); hop(d, 20); mv(d, x - 62 + (on.length - 1) * 36, y - 74); if (on.length === bg.length) hint(e, 930, 230, 'tap'); } }); },
        up: (x, y) => { if (on.length && x > 800 && y < 340) { on.splice(0).forEach((d, k) => { d.animate([{ transform: 'none' }, { transform: `translate(${890 - parseFloat(d.style.left) + k * 20 - 40}px,${214 - parseFloat(d.style.top)}px) scale(.6)` }], { duration: 420 }).onfinish = () => d.remove(); p.bugs = p.bugs.filter(q => q !== d.k); }); F().fly = Math.min(3, (F().fly || 0) + 1); SND.heart(); puff(930, 230, ICN.heart, 5, 60); save(); if (!p.bugs.length) { leaf.remove(); tip(e); solved('小蟲搬到新家了！'); return; } } mv(leaf, 368, 666); on.forEach((d, k) => mv(d, 382 + k * 36, 640)); } });
      tap(put(tray, 'trb', 560, 672, 330, 64, btn('請小鴨來', 'p', `<div class="dk">${animal({ sp: 'duck', baby: 1 })}</div>`)).firstElementChild, async () => { SND.pop(); $$('.trb', e).forEach(q => q.remove()); leaf.remove(); tip(e); await duckIn(false, bg.filter(d => d.isConnected)); p.bugs = []; await solved(); toast(know('duck') || '小鴨吃得好飽！', 4200); });
    }
    async function duckIn(stay, bg = []) {
      const dk = put(lay, 'duck pa-l', 760, 520, 128, 110, animal({ sp: 'duck', baby: 1 }), 'z-index:870'); if (stay) { dk.classList.add('pa-sleep'); tap(dk, () => { CRY.duck(1.3); hop(dk); }); return; } let cx = 1040, cy = 520; mv(dk, cx, cy); CRY.duck(1.3);
      for (const b of bg) { const q = boxOf(b), X = q.x + 10, Y = q.y - 20; dk.className = 'duck ' + (X < cx ? 'pa-l' : ''); await walk(dk, cx, cy, X, Y); if (!dk.isConnected) return; cx = X; cy = Y; dk.classList.add('pa-eat'); await wait(260); b.remove(); CRY.duck(1.3); hop(dk, 18); puff(q.x + 30, q.y + 20, ICN.spark, 4, 40); await wait(220); dk.classList.remove('pa-eat'); }
      hop(dk, 30); p.duck = 1;
    }
    async function walk(d, x0, y0, x1, y1) { const n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / 34)); for (let k = 1; k <= n; k++) { if (!d.isConnected) return; mv(d, x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n - (k % 2) * 7); d.classList.toggle('pa-s1', k % 2 === 1); d.classList.toggle('pa-s2', k % 2 === 0); await wait(66); } d.classList.remove('pa-s1', 'pa-s2'); }

    function scarer() { $$('.scr2', lay).forEach(q => q.remove()); const w = 220, X = 40 + 944 * (p.scx || .38), d = put(lay, 'scr2', X - w / 2, 250, w, 204, FA.wrap(-70, -120, 140, 130, FA.scare(p.sc)), 'z-index:420'); drag(d, { down: () => { jig(d); SND.rub(); }, move: x => { p.scx = clamp((x - 40) / 944, .12, .88); d.style.left = 40 + 944 * p.scx - w / 2 + 'px'; }, up: () => save() }); return d; }
    function birds() {      // 趕走又會飛回來;做一個稻草人才會停
      const B = [0, 1, 2].map(k => { const s = S[k % S.length], d = put(lay, 'bird b' + k, s[0] - 50 + (S.length === 1 ? (k - 1) * 130 : 10), s[1] - 130 * K * .8 - (S.length === 1 ? 20 : 0), 92, 82, FA.CR.bird, 'z-index:800'); tap(d, () => { if (d.b) return; d.b = 1; tone(1500, .08); tone(1800, .1, 'sine', .09); d.animate([{ transform: 'none' }, { transform: 'translate(120px,-190px) rotate(-18deg)' }, { transform: 'translate(-60px,-150px)' }, { transform: 'none' }], { duration: 1500 }).onfinish = () => { d.b = 0; }; }); return d; });
      tip(e, '小鳥趕走又飛回來。做一個稻草人陪田吧！'); big('做稻草人', FA.wrap(-60, -116, 120, 124, FA.scare([0, 0, 0])), () => { SND.pop(); scareWin(async o => { p.sc = o; p.scx = p.scx || .5; save(); tip(e); const d = scarer(); hop(d, 60, 600); SND.bell(); await wait(500); const stay = rnd(3); B.forEach((b, k) => { if (k === stay) { const q = boxOf(d), z = boxOf(b); b.animate([{ transform: 'none' }, { transform: `translate(${q.x + 66 - z.x}px,${q.y - 66 - z.y}px)` }], { duration: 900, fill: 'forwards' }); } else b.animate([{ transform: 'none' }, { transform: `translate(${k ? 700 : -600}px,-420px)`, opacity: 0 }], { duration: 1100, fill: 'forwards' }).onfinish = () => b.remove(); }); [0, .15, .3].forEach(a => tone(1700, .08, 'sine', a)); await wait(900); solved('有一隻小鳥想和稻草人當朋友。'); }); });
    }
    function ditchPic(pts) { const s = $('.dit', e) || put(lay, 'dit', 0, 0, 1024, 768, '<svg viewBox="0 0 1024 768"><path class="d1" fill="none" stroke="#7a4a28" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/><path class="d2" fill="none" stroke="#8fd0ee" stroke-width="24" stroke-linecap="round" stroke-linejoin="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg>', 'z-index:3'); const L = FA.line(pts); $('.d1', s).setAttribute('d', L); $('.d2', s).setAttribute('d', L); if (p.ditch) $('.d2', s).style.strokeDashoffset = 0; return s; }
    function dry() {      // 拿鏟子從水池畫一條水溝,水會照著她畫的路流
      const cr = put(lay, 'crk', 100, 330, 824, 280, `<svg viewBox="0 0 184 100" preserveAspectRatio="none" width="100%" height="100%"><g fill="none">${crack.replace('stroke-width="3"', 'stroke-width="2"')}</g></svg>`, 'z-index:2'); put(lay, 'pond', 6, 244, 170, 84, svg(170, 84, '<ellipse cx="85" cy="44" rx="80" ry="36" fill="#d8d2c4"/><ellipse cx="85" cy="40" rx="64" ry="25" fill="#8fd0ee"/><path d="M50 34 q14 -8 28 -6 M96 50 q14 0 20 -6" stroke="#fff"/>', 4), 'z-index:4');
      const SH0 = [120, 268], sh = put(lay, 'shv', SH0[0] - 20, SH0[1] - 80, 96, 104, svg(96, 104, '<path d="M88 10 L40 58" stroke-width="13"/><path d="M88 10 L40 58" stroke="#d6a870" stroke-width="8"/><path d="M80 4 L94 18" stroke-width="7"/><path d="M50 62 Q34 96 8 98 Q8 72 36 48Z" fill="#b8c4cc"/>', 3.4), 'z-index:880'); let pts = [], busy = false;
      tip(e, '土裂開了！拿鏟子從水池挖一條水溝到田裡，想怎麼彎都可以。'); hint(e, 150, 250, 'drg');
      drag(sh, { down: () => { if (busy) return false; pts = [[120, 290]]; }, move: (x, y) => { mv(sh, x - 20, y - 88); const l = pts[pts.length - 1]; if (Math.hypot(x - l[0], y - l[1]) > 24 && y > 270 && y < 640 && pts.length < 90) { pts.push([Math.round(x), Math.round(y)]); ditchPic(pts); if (pts.length % 3 === 0) { SND.dig(); puff(x, y, FA.CRUMB, 2, 40); } } },
        up: async () => { const len = pts.reduce((a, q, k) => k ? a + Math.hypot(q[0] - pts[k - 1][0], q[1] - pts[k - 1][1]) : 0, 0), end = pts[pts.length - 1]; if (len < 260 || !inSoil(end[0], end[1])) { mv(sh, SH0[0] - 20, SH0[1] - 80); toast('再挖長一點，讓水流到田裡。'); return; } busy = true; sh.remove(); tip(e); const s = ditchPic(pts), w = $('.d2', s), bt = put(lay, 'boat', 0, 0, 74, 60, svg(74, 60, '<path d="M6 34 Q36 48 68 34 Q58 56 36 56 Q14 56 6 34Z" fill="#9ccf6c"/><path d="M36 40 V8 M36 10 L58 28 L36 32Z" fill="#fff"/>'), 'z-index:700'); w.style.transition = `stroke-dashoffset ${1.8 / KIT.fast}s linear`; w.getBoundingClientRect(); w.style.strokeDashoffset = 0; for (let k = 0; k < pts.length; k++) { mv(bt, pts[k][0] - 37, pts[k][1] - 46 - (k % 2) * 4); if (k % 6 === 0) SND.water(); await wait(1800 / pts.length); if (!bt.isConnected) return; } cr.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700 }).onfinish = () => cr.remove(); p.ditch = pts; pts.forEach(q => wetAt(q[0], q[1], 70, .4)); puff(end[0], end[1], FA.SPLASH, 8, 90); solved('水流進來了！'); } });
    }
    function trellis(done) {      // 藤蔓跟著手指爬,爬出來的樣子會留在架子上
      const TX = 640, TY = 78; put(lay, 'trl', TX, TY, 320, 340, svg(320, 340, '<path d="M20 340 V20 H300 V340 M20 130 H300 M20 240 H300 M110 20 V340 M205 20 V340" stroke-width="13"/><path d="M20 340 V20 H300 V340 M20 130 H300 M20 240 H300 M110 20 V340 M205 20 V340" stroke="#d6a870" stroke-width="8"/>', 3), 'z-index:5');
      const s = put(lay, 'vin', TX, TY, 320, 340, '<svg viewBox="0 0 320 340" width="100%" height="100%" style="overflow:visible"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path class="v1" stroke="#4a3826" stroke-width="13"/><path class="v2" stroke="#6fae4c" stroke-width="8"/><g class="vl" stroke="#4a3826" stroke-width="2.6"></g></g></svg>', 'z-index:6'), vl = $('.vl', s); let pts = [], len = 0, nl = 0, dn = false;
      const add = h => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = h; vl.appendChild(g); }, line = () => { const L = FA.line(pts); $('.v1', s).setAttribute('d', L); $('.v2', s).setAttribute('d', L); }, leafAt = k => add(FA.heartLf(pts[k][0], pts[k][1], k % 2 ? 60 : -60, 1.5)), bloom = () => pts.forEach((q, k) => { if (k % 5 === 2) add(FA.at(q[0], q[1], 2, decoPic('flower', ['#ffb0c8', '#ffd98a', '#c8b0f0'][k % 3]))); });
      if (done) { pts = p.vine; line(); pts.forEach((q, k) => k % 3 === 1 && leafAt(k)); bloom(); return; }
      const tipE = put(lay, 'vtip', TX - 40, TY + 270, 84, 84, FA.wrap(-34, -34, 68, 68, FA.heartLf(-8, 6, -40, 1.4) + FA.heartLf(10, 6, 30, 1.2) + '<path d="M0 6 q0 -20 12 -22 q12 2 6 12 q-6 4 -8 -3" stroke="#6fae4c" stroke-width="5"/>'), 'z-index:870'); tip(e, '拉著藤蔓在架子上爬，愛怎麼繞都可以。'); hint(e, TX, TY + 300, 'drg');
      drag(tipE, { down: () => { if (dn) return false; if (!pts.length) pts = [[4, 320]]; }, move: (x, y) => { const X = clamp(x - TX, 0, 320), Y = clamp(y - TY, 6, 330), l = pts[pts.length - 1], d = Math.hypot(X - l[0], Y - l[1]); mv(tipE, TX + X - 42, TY + Y - 42); if (d > 22 && len < 1900) { pts.push([Math.round(X), Math.round(Y)]); len += d; line(); if (++nl % 3 === 1) { leafAt(pts.length - 1); tone(420 + (nl % 10) * 60, .06, 'sine', 0, .06); } } }, up: () => { if (len < 320) { toast('再多繞一點，葉子才曬得到太陽。'); return; } dn = true; tipE.remove(); p.vine = pts; bloom(); tip(e); SND.bell(); solved('藤蔓找到自己的位子了！'); } });
    }
  }
  function scareWin(done) {
    const o = [rnd(FA.SCH.length), rnd(FA.SCB.length), rnd(FA.SCA.length)], W = win({ t: '做一個稻草人', w: 900, h: 620, html: `<div class="scw"><div class="scp"></div><div class="scs">${[['頭', FA.SCH], ['衣服', FA.SCB], ['手', FA.SCA]].map(([t, L], r) => `<div class="fsct">${zh(t)}</div><div class="scl">${L.map((q, k) => `<button data-r="${r}" data-k="${k}" aria-label="${q[0]}">${r === 0 ? FA.wrap(-40, -118, 80, 80, q[1]) : r === 1 ? FA.wrap(-36, -58, 72, 62, FA.scare([0, k, 3])) : FA.wrap(-30, -70, 60, 66, q[1](1, 0))}</button>`).join('')}</div>`).join('')}</div></div><div class="row c">${btn('放到田裡', 'g')}</div>` });
    const draw = r => { $('.scp', W.el).innerHTML = FA.wrap(-76, -124, 152, 134, FA.scare(o)); $$('.scl button', W.el).forEach(b => b.classList.toggle('on', o[+b.dataset.r] === +b.dataset.k)); if (r) hop($('.scp', W.el), 16); }; draw();
    $$('.scl button', W.el).forEach(b => tap(b, () => { o[+b.dataset.r] = +b.dataset.k; [SND.pop, SND.rub, SND.bell][+b.dataset.r](); draw(1); })); tap($('.row .bt', W.el), () => { W.close(); done(o); });
  }
  // 顏色混合
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), toHex = a => '#' + a.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join(''), mixC = (a, b, t) => { const x = hex(a), y = hex(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); }, avg = L => toHex([0, 1, 2].map(i => L.reduce((s, c) => s + hex(c)[i], 0) / L.length));
  function compost(done) {      // 選料丟進去、畫圈攪拌。攪得少,堆肥裡看得到一塊一塊的料
    const KS = Object.keys(FA.MIX), W = win({ t: '調一桶堆肥', w: 920, h: 640, html: `<div class="cmp"><div class="pot">${svg(400, 400, '<circle cx="200" cy="200" r="190" fill="#c99a60"/><circle cx="200" cy="200" r="168" fill="#7a5236"/>', 5)}<div class="bse"></div><div class="swr">${svg(320, 320, '<path d="M160 160 q0 -30 30 -26 q44 14 30 66 q-28 58 -98 36 q-66 -40 -36 -118 q44 -74 132 -38" stroke="#fff" stroke-opacity=".28" stroke-width="13"/>')}</div><div class="bts"></div></div><div class="cmk"><p>${zh('把喜歡的料拖進桶子，再用手指畫圈攪一攪。')}</p><div class="cmg">${KS.map(k => `<div class="cmi" data-k="${k}">${FA.mixPic(k)}<span>${zh(FA.MIX[k].n)}</span></div>`).join('')}</div>${btn('拿去田裡', 'g off')}</div></div>` });
    const pot = $('.pot', W.el), bts = $('.bts', W.el), bse = $('.bse', W.el), swr = $('.swr', W.el), go2 = $('.cmk .bt', W.el), L = []; let col = '#7a5236', ang = 0, st = 0;
    const paint = () => { bse.style.background = col; swr.style.transform = `rotate(${ang}rad)`; L.forEach(b => { b.e.style.transform = `translate(${Math.cos(b.a) * b.r}px,${Math.sin(b.a) * b.r}px) rotate(${b.a * 60}deg) scale(${b.s})`; }); };
    const add = (k, x, y) => { const q = boxOf(pot), cx = q.x + q.w / 2, cy = q.y + q.h / 2; if (L.length >= 10) { toast('桶子滿了，攪一攪吧！'); return; } const r = Math.min(118, Math.hypot(x - cx, y - cy)), b = { k, a: Math.atan2(y - cy, x - cx), r, s: 1, e: put(bts, 'btx', 108, 108, 84, 84, FA.mixPic(k)) }; L.push(b); paint(); SND.pop(); noise(.1, 0, .1, 700); puff(x, y, FA.CRUMB, 4, 40); if (L.length >= 2) hint(W.box, 270, 320, 'circ'); go2.classList.toggle('off', L.length < 2); };
    $$('.cmi', W.el).forEach(d => { let g; drag(d, { down: (x, y) => { g = put(stage, 'fly', x - 42, y - 42, 84, 84, FA.mixPic(d.dataset.k)); }, move: (x, y) => mv(g, x - 42, y - 42), up: (x, y, m) => { g.remove(); const q = boxOf(pot); if (m < 14) return add(d.dataset.k, q.x + q.w / 2 + rnd(160) - 80, q.y + q.h / 2 + rnd(160) - 80); if (inBox(x, y, pot, 10)) add(d.dataset.k, x, y); } }); });
    drag(pot, { move: (x, y, dx, dy) => { const q = boxOf(pot), cx = q.x + q.w / 2, cy = q.y + q.h / 2, a1 = Math.atan2(y - cy, x - cx), a0 = Math.atan2(y - dy - cy, x - dx - cx); let da = a1 - a0; if (da > 3.14) da -= 6.283; if (da < -3.14) da += 6.283; if (!L.length || Math.abs(da) > 1) return; ang += da * .9; st += Math.abs(da); L.forEach(b => { b.a += da * (1.25 - b.r / 200); b.s = Math.max(.36, b.s - Math.abs(da) * .02); }); col = mixC(col, avg(L.map(b => FA.MIX[b.k].c).concat('#8a6440')), Math.min(.12, Math.abs(da) * .06)); paint(); if (rnd(6) === 0) noise(.12, 0, .06, 500 + st * 8); if (st > 14 && !pot.w) { pot.w = 1; const w = put(pot, 'btx', 160, 150, 84, 60, FA.CR.worm); hop(w, 40, 500); tone(700, .1); tone(900, .1, 'sine', .1); } } });
    tap(go2, () => { if (L.length < 2) { toast('先放兩樣以上的料。'); return; } SND.ok(); W.close(); done({ c: col === '#7a5236' ? '#8a6440' : col, bits: st > 22 ? [] : L.map(b => b.k).slice(0, st > 9 ? 2 : 4), to: lookOf(L.map(b => b.k)) }); }); paint();
  }

  /* ---------- 收成:七種動作各不相同 ----------
     hv() 是共同的框:右下角的籃子、上面一排格子(收了幾個)。got() 把一個放進籃子,全部收完就到 result() */
  function hv(i, t, U, bg, o = {}) {
    const e = sub('hv', t, `<div class="abs">${BG({ in: bg })}</div><div class="lay"></div>${o.nb ? '' : `<div class="bsk">${FA.BASKET}</div>`}`, {}), lay = $('.lay', e), H = { e, lay, n: 0, bsk: $('.bsk', e) };
    $('.fhr', e).innerHTML = `<div class="pips">${U.map(u => `<span class="pip">${FA.bodyPic(u.crop === 'myst' ? 'corn' : u.crop)}</span>`).join('')}</div>`;
    H.wow = (u, x, y) => { if (!isOdd(u) && !(u.kern && new Set(u.kern).size > 1)) return; SND.ok(); puff(x, y, ICN.spark, 9, 130); tip(e, `哇！是${oddName(u)}！`); };
    H.got = async (u, x, y, el0) => { const s = 100, pic = FA.bodyPic(u.crop, u); if (el0) el0.remove(); const k = H.n++, last = H.n === U.length; await fly(pic, x, y, H.bsk || [900, 680], 520, s); if (!e.isConnected) return; const pp = $$('.pip', e)[k]; pp.classList.add('on'); pp.innerHTML = pic; hop(pp, 14); H.bsk && jig(H.bsk); tone(523 + k * 90, .14); if (last) { await wait(o.end || 650); if (e.isConnected) (o.fin || (() => result(i, U)))(); } };
    return H;
  }
  const HV = {};
  const harvest = i => { const p = F().plots[i]; if (!ripe(p)) return care(i); (HV[p.crop])(i, p, unitsOf(p)); };
  const frontSoil = y => `<path d="M-10 ${y} Q250 ${y - 14} 512 ${y - 4} T1034 ${y} V778 H-10Z" fill="#c08a5a"/>`;

  /* 拔:左右搖鬆再往上拉。每一根卡得不一樣緊,拉出來才看得到樣子 */
  HV.radish = HV.scallion = (i, p, U) => {
    const c = p.crop, H = hv(i, `拔${cname(c)}`, U, '<path d="M-10 400 H1034 V778 H-10Z" fill="#8a5a38"/>'), { e, lay } = H, Y = 500, Z = 186, up0 = c === 'radish' ? 60 : 100, r = rng(p.seed + 5);
    el(`<div class="abs frt">${svg(1024, 768, frontSoil(Y) + [[90, 600], [300, 660], [520, 620], [700, 690]].map(q => `<path d="M${q[0]} ${q[1]} q30 8 60 0" stroke="#a4703f" stroke-width="5"/>`).join(''))}</div>`, e); e.insertBefore($('.frt', e), H.bsk);
    const step = Math.min(200, 900 / U.length); U.forEach((u, k) => {
      const X = 512 + (k - (U.length - 1) / 2) * step, S = u.big ? 1.2 : 1, W = Z * S, tight = 40 + r() * 170, d = put(lay, 'crp', X - W / 2, Y - up0 * S, W, W * 1.033, FA.bodyPic(c, u) + (c === 'radish' ? `<div class="rlf">${FA.wrap(-60, -64, 120, 124, FA.at(0, -32, 1.25, FA.plant('radish', 2)), 1.7)}</div>` : ''), 'z-index:2'); d.style.transformOrigin = '50% 90%'; let sx, sy, wig = 0, out = false, n = 0;
      const grab = put(e, 'grb', X - 75, Y - 150, 150, 170, ''); drag(grab, {
        down: (x, y) => { sx = x; sy = y; SND.rub(); }, move: (x, y, dx) => {
          if (out) { mv(d, x - W / 2, y - W * .3); return; } wig += Math.abs(dx); const lo = clamp(wig / tight, .1, 1), up = Math.max(0, sy - y), v = up * lo, t = clamp((x - sx) * .3, -24, 24) * (.35 + lo * .65);
          d.style.transform = `translateY(${-v}px) rotate(${t}deg) scaleY(${1 + (1 - lo) * Math.min(.22, up / 700)})`; if (++n % 5 === 0) { puff(X, Y, FA.CRUMB, 2, 50); tone(140 + lo * 200, .07, 'triangle', 0, .09); }
          if (up > 130 && lo < .5 && !d.tp) { d.tp = 1; tip(e, '卡得好緊！左右搖一搖再往上拉。'); }
          if (v > W * .82) { out = true; tip(e); lay.style.zIndex = 5; lay.appendChild(d); d.style.transform = 'none'; mv(d, x - W / 2, y - W * .3); SND.pull(); puff(X, Y, FA.CRUMB, 12, 110); put(lay, 'hole2', X - 60, Y - 14, 120, 40, svg(120, 40, '<ellipse cx="60" cy="20" rx="56" ry="16" fill="#7a4a28"/>')); H.wow(u, x, y); grab.style.cssText = 'left:0;top:64px;width:1024px;height:704px;z-index:20'; }
        }, up: (x, y) => { if (out) { grab.remove(); H.got(u, x, y, d); if (!lay.querySelector('.crp')) return; } else { d.animate([{ transform: d.style.transform }, { transform: 'scaleY(.93)' }, { transform: 'none' }], { duration: 280 }); d.style.transform = ''; tone(260, .16, 'triangle', 0, .09, 170); } }
      });
    });
    hint(e, 512 - (U.length - 1) / 2 * step, Y - 60, 'side'); tip(e, '左右搖一搖，再往上拉！');
  };

  /* 挖:手指撥開土,一點一點露出來;露出來的就能拉走 */
  HV.sweet = (i, p, U) => {
    const H = hv(i, '挖地瓜', U, '<path d="M20 236 H1004 L1014 650 H10Z" fill="#8a5a38"/>'), { e, lay } = H, r = rng(p.seed + 9), sp = ((a) => { for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; })([[150, 350], [370, 330], [600, 350], [850, 340], [250, 530], [490, 540], [720, 530]]), G = 26, seen = new Set(), OB = [];
    const pls = (o, w, h, html, a) => { const q = sp.pop(); o.x = q[0] + r() * 40 - 20; o.y = q[1] + r() * 24 - 12; o.d = put(lay, 'pot2', o.x - w / 2, o.y - h / 2, w, h, `<div style="transform:rotate(${a}deg)">${html}</div>`); OB.push(o); };
    U.forEach(u => pls({ u }, u.big ? 190 : 156, u.big ? 196 : 161, FA.bodyPic('sweet', u), r() * 80 - 40)); pls({ cr: 'worm' }, 92, 58, FA.CR.worm, 0); const tr = pick1(['stone', 'button', 'shell', 'bead', 'mole']); pls(tr === 'mole' ? { cr: 'mole' } : { it: tr }, 84, 74, tr === 'mole' ? FA.CR.mole : ITEM[tr].ic, 0);
    const cv = el('<canvas class="dgc" width="980" height="420" style="left:22px;top:232px"></canvas>', e), c = cv.getContext('2d'); e.insertBefore(cv, H.bsk); c.fillStyle = '#c08a5a'; c.beginPath(); c.roundRect ? c.roundRect(4, 4, 972, 412, 26) : c.rect(4, 4, 972, 412); c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
    c.lineWidth = 4; for (let k = 0; k < 46; k++) { const x = 30 + r() * 900, y = 30 + r() * 350; c.strokeStyle = ['#a4703f', '#d09a68', '#a4703f'][k % 3]; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 10, y + 6, x + 22, y); c.stroke(); } put(e, 'vns', 60, 150, 900, 110, svg(900, 110, [60, 200, 340, 480, 620, 760, 860].map((x, k) => FA.heartLf(x, 96, k % 2 ? 30 : -30, 2.2) + FA.heartLf(x + 40, 100, k % 2 ? -20 : 24, 1.8)).join('') + '<path d="M10 98 Q220 60 450 96 T890 96" stroke="#6fae4c" stroke-width="8"/>')); e.insertBefore($('.vns', e), H.bsk);
    c.globalCompositeOperation = 'destination-out'; let held = null, n = 0;
    const dig = (x, y) => { c.beginPath(); c.arc(x - 22 + rnd(8) - 4, y - 232 + rnd(8) - 4, 44, 0, 7); c.fill(); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (a * a + b * b <= 4) seen.add(Math.round(x / G + a * .8) + ',' + Math.round(y / G + b * .8)); };
    const open = o => { let a = 0, t = 0; for (let dx = -52; dx <= 52; dx += G) for (let dy = -40; dy <= 40; dy += G) { t++; if (seen.has(Math.round((o.x + dx) / G) + ',' + Math.round((o.y + dy) / G))) a++; } return a / t; };
    const chk = () => OB.forEach(o => { if (o.ok || open(o) < (o.u ? .72 : .5)) return; o.ok = 1; if (o.u) { jig(o.d); SND.pull(); H.wow(o.u, o.x, o.y); if (!isOdd(o.u)) puff(o.x, o.y, ICN.spark, 3, 70); if (!e.tp) { e.tp = 1; tip(e, '露出來了，抓住它拉出來！'); } return; } cv.style.pointerEvents = ''; o.d.style.zIndex = 3; if (o.it) { give(o.it); toast(`挖到${ITEM[o.it].n}！`, 2200, ITEM[o.it].ic); o.d.remove(); fly(ITEM[o.it].ic, o.x, o.y, [860, 30]); SND.heart(); } else { tone(700, .1); o.d.animate([{ transform: 'none' }, { transform: 'translateY(-30px)' }, { transform: 'none' }, { transform: 'translateY(40px) scale(.2)', opacity: 0 }], { duration: 1500 / KIT.fast }).onfinish = () => o.d.remove(); } });
    let lx, ly; drag(cv, {
      down: (x, y) => { held = OB.find(o => o.u && o.ok && !o.out && Math.hypot(o.x - x, o.y - y) < 72) || null; lx = x; ly = y; if (held) { e.appendChild(held.d); held.d.style.zIndex = 30; tip(e); SND.pop(); } else { dig(x, y); chk(); SND.dig(); } },
      move: (x, y) => { if (held) { const b = held.d; b.style.transform = `translate(${x - held.x}px,${y - held.y}px)`; return; } const m = Math.hypot(x - lx, y - ly), s = Math.ceil(m / 20); for (let k = 1; k <= s; k++) dig(lx + (x - lx) * k / s, ly + (y - ly) * k / s); lx = x; ly = y; if (++n % 5 === 0) { SND.dig(); puff(x, y, FA.CRUMB, 2, 60); } if (n % 3 === 0) chk(); },
      up: (x, y) => { if (held) { held.out = 1; H.got(held.u, x, y, held.d); held = null; } else chk(); }
    }); tip(e, '用手指把土撥開，找找看！'); hint(e, 420, 440, 'side');
  };

  /* 玉米:握住左右扭下來,再把葉子一片一片往下剝,剝開才看到顏色 */
  HV.corn = (i, p, U) => {
    const H = hv(i, '收玉米', U, frontSoil(610)), { e, lay } = H, stalk = put(lay, 'stk', 330, 90, 364, 560, svg(364, 560, '<path d="M182 560 V60" stroke-width="34"/><path d="M182 560 V60" stroke="#6fae4c" stroke-width="26"/><g stroke-width="1.7">' + FA.at(182, 500, 2.9, FA.cornLf(0, .9)) + FA.at(182, 420, 2.9, FA.cornLf(0, .9, -1)) + FA.at(182, 250, 2.6, FA.cornLf(0, .8)) + FA.at(182, 180, 2.4, FA.cornLf(0, .8, -1)) + '</g><path d="M182 60 V10 M182 50 L140 14 M182 50 L224 14 M182 30 L160 0 M182 30 L204 0" stroke="#d9a83c" stroke-width="11"/>', 4.5));
    const EP = [[575, 330, 24], [440, 300, -24], [590, 500, 30], [425, 470, -30], [512, 190, 6]], earPic = u => FA.wrap(-60, -84, 120, 150, `<path d="${FA.SH.corn.s.norm.d}" fill="#ffd24d"/>` + FA.kernels(u.kern) + FA.SILK + FA.HUSK.join(''), 3);
    U.forEach((u, k) => {
      const [x0, y0, a0] = EP[k], d = put(lay, 'ear', x0 - 70, y0 - 100, 140, 175, earPic(u), `z-index:${10 + k};transform:rotate(${a0}deg);transform-origin:50% 92%`); let tw = 0, off = false, ck = 0; if (!k) hint(e, x0, y0 - 40, 'side');
      drag(d, { down: () => { if (e.pl) return false; SND.rub(); }, move: (x, y, dx, dy) => { if (off) { mv(d, x - 70, y - 100); return; } tw += Math.abs(dx) + Math.abs(dy) * .5; d.style.transform = `rotate(${a0 + Math.sin(tw / 34) * 34}deg) scaleX(${(1 - Math.abs(Math.sin(tw / 34)) * .12).toFixed(3)})`; if (tw > ck) { ck += 46; noise(.05, 0, .12, 900 + tw * 4); stalk.animate([{ transform: `rotate(${dx > 0 ? 1.6 : -1.6}deg)` }, { transform: 'none' }], { duration: 200 }); } if (tw > 240) { off = true; SND.pull(); noise(.09, 0, .2, 1600); puff(x0, y0 + 60, ICN.leaf, 4, 80); d.style.transform = 'none'; mv(d, x - 70, y - 100); tip(e); } }, up: () => { if (off) { d.remove(); peel(u, k); } else jig(d); } });
    }); tip(e, '握住玉米，左右扭一扭！');
    function peel(u, k) {
      e.pl = 1; const L = [0, 1, 2], b = put(e, 'plb', 0, 64, 1024, 704, `<div class="pbg"></div><div class="big">${FA.wrap(-60, -84, 120, 150, `<path d="${FA.SH.corn.s.norm.d}" fill="#ffd24d"/>` + FA.kernels(u.kern), 2.2)}</div><div class="big slk">${FA.wrap(-60, -84, 120, 150, FA.SILK, 2.2)}</div>${[0, 1, 2].map(j => `<div class="big hsk h${j}">${FA.wrap(-60, -84, 120, 150, FA.HUSK[j], 2.2)}</div>`).join('')}`); let j = null, y0, x0;
      if (!k) { tip(e, '抓住葉子往下剝，看看裡面是什麼顏色。'); } hint(e, 512, 220, 'down'); SND.pop();
      drag(b, { down: (x, y) => { x0 = x; y0 = y; j = L.includes(2) ? 2 : L.includes(x < 512 ? 0 : 1) ? (x < 512 ? 0 : 1) : L[0]; if (j == null) return false; noise(.1, 0, .08, 3000); },
        move: (x, y) => { if (j == null) return; const v = Math.max(0, y - y0), h = $('.h' + j, b), s = [-1, 1, (x - x0) > 0 ? .5 : -.5][j]; h.style.transform = `translate(${s * v * .4}px,${v * .55}px) rotate(${s * v * .22}deg) scaleY(${1 - Math.min(.35, v / 700)})`; if (rnd(4) === 0) noise(.06, 0, .06, 2600 + v * 6); if (v > 120) { const q = h; L.splice(L.indexOf(j), 1); j = null; SND.snip(); q.animate([{ transform: q.style.transform }, { transform: `translate(${s * 340}px,620px) rotate(${s * 120}deg)`, opacity: .4 }], { duration: 520 }).onfinish = () => q.remove(); if (!L.length) { $('.slk', b).remove(); H.wow(u, 512, 380); const g = $('.big', b); hop(g, 24); tip(e, `${cornName(u.kern)}！點一下收進籃子。`); b.addEventListener('click', () => { if (b.dn) return; b.dn = 1; e.pl = 0; tip(e); b.remove(); H.got(u, 512, 380); }); } } },
        up: () => { if (j != null) $('.h' + j, b).style.transform = ''; j = null; } });
    }
  };

  /* 搖:抓住樹左右搖,蘋果先晃一晃才掉;用籃子接,沒接到就滾在草地上,點一下撿起來 */
  HV.apple = (i, p, U) => {
    const H = hv(i, '搖蘋果', U, '<path d="M-10 590 Q512 560 1034 590 V778 H-10Z" fill="#9ccc7c" stroke="none"/>', { nb: 1 }), { e, lay } = H, TX = 470, TY = 600, K = 3.5, r = rng(p.seed + 3), tree = put(lay, 'tre', TX - 210, TY - 490, 420, 490, FA.wrap(-60, -140, 120, 140, FA.plant('apple', 3, { bare: 1 }), 1.7)); tree.style.transformOrigin = '50% 100%';
    const ct = put(e, 'ctc', 660, 470, 170, 282, `<div class="cte">${eelPic(T.eel, { mood: 'happy' })}</div><div class="ctb">${FA.BASKET}</div>`); H.bsk = ct; let cx = 745; const A = shuf([[-34, -66], [-6, -88], [24, -70], [36, -96], [-26, -104], [4, -112]]).slice(0, U.length).map(([x, y], k) => { const u = U[k], w = u.big ? 104 : 84, a = { u, w, x: TX + x * K, y: TY + y * K, need: 260 + k * 330 + r() * 160, s: 0, vx: 0, vy: 0, d: put(e, 'apl', 0, 0, w, w * 1.03, FA.bodyPic('apple', u)) }; return a; });
    let en = 0, sway = 0, bd = 0, dirs = 0, ld = 0; const D0 = a => { a.d.style.transform = `translate(${a.x - a.w / 2}px,${a.y - a.w / 2}px) rotate(${a.r || 0}deg)`; }; A.forEach(D0);
    drag(tree, { down: () => { SND.rub(); }, move: (x, y, dx) => { en += Math.abs(dx); sway = clamp(sway + dx * .09, -9, 9); if (Math.sign(dx) !== ld && Math.abs(dx) > 1) { ld = Math.sign(dx); if (++dirs % 2 === 0) { noise(.16, 0, .09, 2600); puff(TX + rnd(260) - 130, TY - 300, ICN.leaf, 2, 90); } } if (en > 700 && !bd) { bd = 1; const b = put(e, 'apl', TX - 50, TY - 470, 80, 72, FA.CR.bird); tone(1500, .1); tone(1900, .12, 'sine', .1); b.animate([{ transform: 'none' }, { transform: 'translate(520px,-240px)' }], { duration: 1500 }).onfinish = () => b.remove(); } } });
    let held = 0; drag(ct, { down: () => { held = 1; }, move: (x, y, dx) => { cx = clamp(cx + dx, 90, 940); ct.style.left = cx - 85 + 'px'; }, up: () => { held = 0; } });
    A.forEach(a => tap(a.d, () => { if (a.s === 4 && !a.g) { a.g = 1; SND.pop(); H.got(a.u, a.x, a.y, a.d); } else if (!a.s) { jig(tree); } }));
    loop(dt => {
      dt *= spd(); sway *= Math.pow(.04, dt); const fa = !held && A.find(a => a.s === 2 && !a.g && a.y < 560); if (fa) { cx = clamp(cx + clamp(fa.x - cx, -230 * dt, 230 * dt), 90, 940); ct.style.left = cx - 85 + 'px'; }      /* 手在搖樹時,花園鰻自己追蘋果,有時接得到有時差一點 */ tree.style.transform = `rotate(${sway}deg)`; A.forEach(a => {
        if (a.g || a.s === 4) return; if (a.s === 0) { a.sx = sway * .017 * (TY - a.y) * .9; a.d.style.transform = `translate(${a.x - a.w / 2 + a.sx}px,${a.y - a.w / 2}px) rotate(${-sway * 2}deg)`; if (en > a.need) { a.s = 1; a.t = .7; tone(880, .08); a.x += a.sx; } return; }
        if (a.s === 1) { a.t -= dt; a.r = Math.sin(a.t * 40) * 16; if (a.t <= 0) { a.s = 2; a.vx = (r() - .4) * 180; H.wow(a.u, a.x, a.y); } D0(a); return; }
        a.vy += 620 * dt; a.x += a.vx * dt; a.y += a.vy * dt; a.r = (a.r || 0) + a.vx * dt; if (a.x < 60 || a.x > 964) a.vx *= -1;
        if (a.vy > 0 && a.y > 545 && a.y < 610 && Math.abs(a.x - cx) < 88) { a.g = 1; SND.pop(); hop(ct, 16); H.got(a.u, a.x, a.y, a.d); return; }
        if (a.y > 690) { a.y = 690; if (Math.abs(a.vy) > 90) { a.vy *= -.42; tone(200, .08, 'sine', 0, .1); } else { a.vy = 0; a.vx *= Math.pow(.2, dt); if (Math.abs(a.vx) < 8) { a.s = 4; a.d.classList.add('pk'); if (!e.tp) { e.tp = 1; tip(e, '滾到草地上也沒關係，點一下撿起來。'); } } } } D0(a);
      });
    }, e); tip(e, '抓著樹左右搖，拖花園鰻去接蘋果！'); hint(e, TX, 300, 'side');
  };

  /* 割:手指劃過去,劃在哪個高度就從哪裡斷。綁成一束,往墊子上拍出麥粒,最後可以磨成麵粉 */
  HV.wheat = (i, p, U) => {
    let H = hv(i, '割小麥', U, frontSoil(560), { nb: 1 }); const { e, lay } = H, N = 11, Y = 590, r = rng(p.seed + 2);
    const one = k => FA.wrap(-22, -100, 44, 104, `<path d="M-8 0 Q-9 -40 -6 -66 M4 0 Q6 -40 6 -72" stroke="#d0a03c" stroke-width="3.4"/>` + FA.at(-7, -72, .72, WEAR) + FA.at(7, -80, .8, WEAR), 1.6), WEAR = '<g fill="#f3cc58" stroke-width="2.4"><path d="M0 -22 Q6 -16 0 -9 Q-6 -16 0 -22Z M0 -10 Q9 -12 8 -3 Q1 -2 0 -10 Q-9 -12 -8 -3 Q-1 -2 0 -10Z M0 0 Q9 -2 8 7 Q1 8 0 0 Q-9 -2 -8 7 Q-1 8 0 0Z"/></g>';
    const C = Array.from({ length: N }, (_, k) => { const x = 110 + k * 80, h = 268 + r() * 40, pic = one(k), y = Y + (k % 2) * 22; return { x, y, h, d: put(lay, 'whe', x - 60, y - h, 120, h * 1.04, pic, `z-index:${k % 2 ? 6 : 4};animation-delay:${-k * .23}s`), pic }; });
    let left = N, px, py; const pad = put(e, 'pad', 0, 64, 1024, 704, '', 'z-index:20'), tr = put(e, 'swp', 0, 0, 1024, 768, '<svg viewBox="0 0 1024 768"><path fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".9"/></svg>', 'z-index:21'); let pts = [];
    drag(pad, { down: (x, y) => { px = x; py = y; pts = [[x, y]]; }, move: (x, y) => { pts = pts.concat([[x, y]]).slice(-9); $('path', tr).setAttribute('d', FA.line(pts)); C.forEach(c => { if (c.c || (px - c.x) * (x - c.x) > 0 || px === x) return; const cy = py + (y - py) * (c.x - px) / (x - px); if (cy > c.y - 14 || cy < c.y - c.h) return; cut(c, cy); }); px = x; py = y; }, up: () => { $('path', tr).setAttribute('d', ''); } });
    function cut(c, cy) {
      c.c = 1; const f = clamp((cy - (c.y - c.h)) / (c.h * 1.04), .42, .97) * 100; SND.snip(); c.d.style.animation = 'none'; const t = put(lay, 'whe', c.x - 60, c.y - c.h, 120, c.h * 1.04, c.pic, `z-index:9;animation:none;clip-path:inset(-10% -20% ${100 - f}% -20%)`); c.d.style.clipPath = `inset(${f}% -20% -5% -20%)`;
      t.animate([{ transform: 'none' }, { transform: `translate(${20 + rnd(30)}px,-30px) rotate(20deg)` }, { transform: `translate(${(512 - c.x) * .8}px,${120}px) rotate(${82 + rnd(20)}deg)`, opacity: .9 }], { duration: 620, fill: 'forwards' }); if (!--left) { pad.remove(); tr.remove(); tip(e); setTimeout(() => e.isConnected && tie(), 700 / KIT.fast); }
    } tip(e, '手指劃過去，割下小麥！'); hint(e, 300, 470, 'side');
    function sheaf(c, k = 1) { return FA.wrap(-90, -130, 180, 240, Array.from({ length: 9 }, (_, j) => { const a = (j - 4) * (c ? 5 : 11); return `<g transform="rotate(${a})"><path d="M0 100 Q0 10 0 -70" stroke="#d0a03c" stroke-width="7"/>${k > .05 ? FA.at(0, -84, 1.5 * (.4 + k * .6), WEAR) : ''}</g>`; }).join('') + (c ? `<path d="M-32 14 Q0 28 32 14 V34 Q0 48 -32 34Z" fill="${c}"/><path d="M0 28 Q-34 6 -34 30 Q-30 50 0 32 Q34 6 34 30 Q30 50 0 32Z" fill="${c}"/>` : ''), 3); }
    function tie() {      // 選一條緞帶綁起來
      C.forEach(c => c.d.style.zIndex = 1); $$('.whe', lay).forEach(w => { if (w.style.zIndex === '9') w.remove(); }); const s = put(lay, 'shf2', 400, 190, 260, 346, sheaf(), 'z-index:30'); hop(s, 30); SND.pop(); const RC = ['#f29ab8', '#8fc6e8', '#a8dc9c', '#c8a8e8']; tip(e, '拖一條緞帶，把小麥綁成一束。');
      const R = RC.map((c, k) => { const d = put(e, 'rib', 90 + (k % 2) * 110, 250 + Math.floor(k / 2) * 120, 90, 90, ITEM.ribbon.ic.replace(/#f29ab8/g, c).replace(/#f7bcd0/g, c), 'z-index:31'); drag(d, { move: (x, y) => mv(d, x - 45, y - 45), up: (x, y, m) => { if (m < 14 || inBox(x, y, s, 30)) { R.forEach(q => q.remove()); SND.heart(); s.innerHTML = sheaf(c); hop(s, 26); beat(s, c); } else mv(d, 90 + (k % 2) * 110, 250 + Math.floor(k / 2) * 120); } }); return d; }); hint(e, 140, 300, 'drg');
    }
    function beat(s, c) {      // 用力往下拍,麥粒就飛出來;拍得越快飛出越多
      tip(e, '抓著小麥往墊子上拍，把麥粒拍出來！'); put(lay, 'mat', 262, 610, 500, 110, svg(500, 110, '<path d="M50 14 H450 L492 100 H8Z" fill="#e8c890"/><path d="M40 36 H460 M30 60 H470 M20 82 H480" stroke="#c89a5c"/>', 4), 'z-index:3'); const pl = put(lay, 'pile', 372, 560, 280, 110, svg(280, 110, '<path d="M10 100 Q60 60 110 34 Q140 14 172 36 Q230 66 270 100Z" fill="#f3cc58"/><g fill="#ffe48a" stroke-width="2">' + Array.from({ length: 16 }, (_, k) => `<ellipse cx="${50 + (k * 47) % 180}" cy="${94 - (k * 13) % 40}" rx="7" ry="4.6" transform="rotate(${k * 40} ${50 + (k * 47) % 180} ${94 - (k * 13) % 40})"/>`).join('') + '</g>', 3.4), 'z-index:28;transform-origin:50% 95%;transform:scale(0)');
      let q = 1, dn = false, sy = 190, x1 = 400, v = 0, hit = false; hint(e, 530, 330, 'down');
      drag(s, { down: () => !dn, move: (x, y, dx, dy) => { x1 = clamp(x - 130, 240, 560); sy = clamp(y - 170, 90, 330); v = v * .5 + dy * .5; s.style.left = x1 + 'px'; s.style.top = sy + 'px'; if (sy < 290) hit = false; if (sy >= 326 && !hit && dy > 0) { hit = true; const a = clamp(v / 60, .08, .26); q -= a; const n = Math.round(a * 34); SND.dig(); noise(.12, 0, .16, 3000); for (let k = 0; k < n; k++) { const g = put(e, 'fly', x1 + 130, 600, 20, 16, GRAIN); g.animate([{ transform: 'none' }, { transform: `translate(${rnd(260) - 130}px,${-60 - rnd(110)}px) rotate(200deg)` }, { transform: `translate(${(512 - x1 - 130) + rnd(160) - 80}px,60px) rotate(400deg)` }], { duration: 560 + rnd(200) }).onfinish = () => g.remove(); } pl.style.transform = `scale(${Math.min(1, 1.12 - Math.max(0, q))})`; s.innerHTML = sheaf(c, Math.max(0, q)); jig(s); if (q <= 0) { dn = true; tip(e); SND.ok(); ask(); } } } });
    }
    async function ask() { await wait(700); if (!e.isConnected) return; const n = U.length, k = await talk({ n: EEL_N[T.eel], pic: `<div style="width:120px;height:210px">${eelPic(T.eel, { mood: 'happy' })}</div>` }, `拍出好多麥粒！要磨成麵粉，還是留著小麥？`, ['磨成麵粉', '留著小麥']); if (k === 1) return result(i, U); mill(n, () => result(i, U, { flour: n })); }
  };
  const GRAIN = svg(20, 16, '<ellipse cx="10" cy="8" rx="8" ry="5" fill="#f3cc58" stroke-width="2"/>');
  // 石磨:畫圈轉,每轉一圈多就磨出一包麵粉
  function mill(n, done) {
    const e = sub('hv mil', '磨麵粉', `<div class="abs">${BG({ in: frontSoil(600) })}</div><div class="mlb">${svg(420, 300, '<path d="M40 90 V230 Q210 320 380 230 V90Z" fill="#c8c0b0"/><path d="M40 230 Q210 320 380 230 L410 262 Q210 360 10 262Z" fill="#d6a870"/>', 5)}</div><div class="mlt">${svg(340, 340, '<circle cx="170" cy="170" r="164" fill="#d8d2c4"/><circle cx="170" cy="170" r="30" fill="#8a7a68"/><path d="M170 20 V110 M170 230 V320 M20 170 H110 M230 170 H320 M64 64 L128 128 M212 212 L276 276 M276 64 L212 128 M64 276 L128 212" stroke="#b0a890" stroke-width="7"/><circle cx="290" cy="170" r="24" fill="#c98a54"/>', 5)}</div><div class="lay" style="pointer-events:none"></div>`), t = $('.mlt', e); let a = 0, k = 0, m = 0, dn = false;
    tip(e, '用手指畫圈，轉動石磨！'); hint(e, 512, 330, 'circ');
    drag(t, { move: (x, y, dx, dy) => { if (dn) return; const cx = 512, cy = 350, a1 = Math.atan2(y - cy, x - cx), a0 = Math.atan2(y - dy - cy, x - dx - cx); let da = a1 - a0; if (da > 3.14) da -= 6.283; if (da < -3.14) da += 6.283; if (Math.abs(da) > 1.2) return; a += da; m += Math.abs(da); t.style.transform = `rotate(${a}rad)`; if (rnd(3) === 0) { noise(.1, 0, .1, 420); puff(512 + rnd(240) - 120, 560, FLO, 1, 50); } if (m > 5.2 * (k + 1)) { const b = put($('.lay', e), 'bagf', 512 - (n - 1) * 60 + k * 120 - 50, 590, 100, 110, ITEM.flour.ic); hop(b, 60, 500); tone(523 + k * 80, .16); if (++k >= n) { dn = true; tip(e); SND.ok(); setTimeout(() => e.isConnected && done(), 900 / KIT.fast); } } } });
  }
  const FLO = svg(20, 20, '<circle cx="10" cy="10" r="8" fill="#fffaf0" stroke="#e2d6bc"/>');

  /* 摘:紅的才摘,抓住轉一下就下來。綠的還不行 */
  HV.tomato = (i, p, U) => {
    const H = hv(i, '摘番茄', U, frontSoil(620)), { e, lay } = H, r = rng(p.seed + 1), S = shuf([[372, 268], [424, 158], [606, 176], [668, 282], [360, 400], [590, 372], [672, 486], [392, 528]]); put(lay, 'tmv', 300, 120, 430, 520, FA.wrap(-50, -120, 100, 124, FA.plant('tomato', 3, { bare: 1 }), 1.4)); put(lay, 'tmv', 250, 130, 560, 500, svg(560, 510, S.map(q => `<path d="M262 ${q[1] - 70} Q${q[0] - 250} ${q[1] - 190} ${q[0] - 250} ${q[1] - 160}" stroke-width="11"/><path d="M262 ${q[1] - 70} Q${q[0] - 250} ${q[1] - 190} ${q[0] - 250} ${q[1] - 160}" stroke="#6fae4c" stroke-width="6"/>`).join('') + '<g stroke-width="1.4">' + FA.lf(200, 200, -20, 3.4) + FA.lfL(230, 130, 0, 3) + FA.lf(280, 330, 10, 3.6) + FA.lfL(240, 380, 0, 3.2) + FA.lf(300, 90, -30, 2.6) + '</g>', 4));
    const mk = (u, q, g) => {
      const w = u && u.big ? 134 : g ? 78 : 110, d = put(lay, 'tmt', q[0] - w / 2, q[1] - w / 2, w, w * 1.03, g ? FA.bodyPic('tomato', { c: g }) : FA.bodyPic('tomato', u), `animation-delay:${-r() * 3}s`); let tw = 0, a0, off = false;
      drag(d, { down: (x, y) => { a0 = Math.atan2(y - q[1], x - q[0]); tw = 0; d.style.zIndex = 50; d.style.animation = 'none'; SND.pop(); }, move: (x, y) => { if (off) { mv(d, x - w / 2, y - w / 2); return; } const a = Math.atan2(y - q[1], x - q[0]), R = Math.hypot(x - q[0], y - q[1]); let da = a - a0; if (da > 3.14) da -= 6.283; if (da < -3.14) da += 6.283; a0 = a; if (R > 14) tw += Math.abs(da) * 60; const s = Math.min(1, 54 / Math.max(1, R)) * .8; d.style.transform = `translate(${(x - q[0]) * s}px,${(y - q[1]) * s}px) rotate(${(x - q[0]) * .5 + tw}deg)`; if (g) { if (R > 60 && !d.t) { d.t = 1; tip(e, '還綠綠的，讓它再長大一點。'); tone(300, .15, 'triangle', 0, .1, 220); } return; } if (R + tw > 118) { off = true; tone(620, .08); tone(930, .1, 'sine', .05); puff(q[0], q[1], ICN.leaf, 3, 60); d.style.transform = 'none'; mv(d, x - w / 2, y - w / 2); H.wow(u, x, y); } }, up: (x, y) => { d.style.zIndex = ''; if (off) H.got(u, x, y, d); else { d.animate([{ transform: d.style.transform }, { transform: 'rotate(-12deg)' }, { transform: 'rotate(8deg)' }, { transform: 'none' }], { duration: 420 }); d.style.transform = ''; } } }); return d;
    };
    U.forEach((u, k) => mk(u, S[k])); S.slice(U.length, U.length + 3).forEach((q, k) => mk(null, q, ['#b4d870', '#d8d070', '#a4cc60'][k])); tip(e, '找紅紅的番茄，抓住轉一下！'); hint(e, S[0][0], S[0][1], 'circ');
  };

  /* 抱:南瓜很重,推了會一直滾,也會撞到別的南瓜。滾到花園鰻旁邊就抱起來 */
  HV.pumpkin = (i, p, U) => {
    const H = hv(i, '搬南瓜', U, '<path d="M-10 420 Q512 380 1034 420 V778 H-10Z" fill="#9ccc7c" stroke="none"/><path d="M-10 610 Q512 580 1034 610" stroke="#8cbc6c" stroke-width="6"/>', { nb: 1, end: 900 }), { e, lay } = H, r = rng(p.seed + 4), rug = put(lay, 'rug', 20, 380, 250, 330, `<div class="rg0">${svg(250, 120, '<ellipse cx="125" cy="60" rx="120" ry="54" fill="#ffe0b0"/><ellipse cx="125" cy="60" rx="92" ry="38" stroke="#f0b880" stroke-dasharray="12 12"/>', 4)}</div><div class="rge">${eelPic(T.eel, {})}</div>`); H.bsk = rug;
    const Q = U.map((u, k) => { const R = u.big ? 82 : 66, q = { u, R, x: 520 + (k % 3) * 185 + r() * 40, y: [480, 640][k % 2] + r() * 20, vx: 0, vy: 0, a: 0 }; q.d = put(lay, 'pmk', 0, 0, R * 2.2, R * 2.27, `<div>${FA.bodyPic('pumpkin', u)}</div>`); q.vn = put(lay, 'pvn', q.x + R * .5, q.y - 20, 120, 60, svg(120, 60, '<path d="M0 30 Q40 0 70 30 T118 24" stroke-width="11"/><path d="M0 30 Q40 0 70 30 T118 24" stroke="#6fae4c" stroke-width="6"/>' + FA.heartLf(80, 26, 20, 1.4), 3)); return q; }); let held = null, tx, ty, nn = 0;
    const D0 = q => { q.d.style.transform = `translate(${q.x - q.R * 1.1}px,${q.y - q.R * 1.13}px)`; q.d.firstElementChild.style.transform = `rotate(${q.a}rad)`; }; Q.forEach(q => { D0(q); drag(q.d, { down: (x, y) => { if (q.g) return false; held = q; tx = x; ty = y; if (q.vn) { const v = q.vn; q.vn = null; SND.snip(); v.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateX(60px)' }], { duration: 400 }).onfinish = () => v.remove(); } }, move: (x, y) => { tx = x; ty = y; }, up: () => { held = null; } }); });
    loop(dt => {
      dt *= spd(); Q.forEach(q => {
        if (q.g) return; if (held === q) { q.vx += ((tx - q.x) * 7 - q.vx) * Math.min(1, dt * 5); q.vy += ((ty - q.y) * 7 - q.vy) * Math.min(1, dt * 5); } else { const f = Math.pow(.32, dt); q.vx *= f; q.vy *= f; }
        q.vx = clamp(q.vx, -900, 900); q.vy = clamp(q.vy, -600, 600); const s = Math.hypot(q.vx, q.vy); if (s < 3) return; q.x += q.vx * dt; q.y += q.vy * dt; q.a += (q.vx + q.vy * .4) * dt / q.R; if (s > 120 && (nn += dt) > .16) { nn = 0; tone(90 + s / 12, .09, 'triangle', 0, .13); }
        if (q.x > 1024 - q.R) { q.x = 1024 - q.R; q.vx *= -.6; SND.dig(); } if (q.x < q.R) { q.x = q.R; q.vx *= -.6; } if (q.y > 750 - q.R) { q.y = 750 - q.R; q.vy *= -.5; } if (q.y < 430) { q.y = 430; q.vy *= -.5; }
        Q.forEach(o => { if (o === q || o.g) return; const dx = o.x - q.x, dy = o.y - q.y, m = Math.hypot(dx, dy), L = (o.R + q.R) * .92; if (m < L && m > 0) { const nx = dx / m, ny = dy / m, v = (q.vx - o.vx) * nx + (q.vy - o.vy) * ny; o.x += nx * (L - m); o.y += ny * (L - m) * .5; if (v > 0) { o.vx += nx * v * .8; o.vy += ny * v * .8; q.vx -= nx * v * .8; q.vy -= ny * v * .8; if (v > 60) { tone(150, .12, 'triangle', 0, .18); hop(o.d.firstElementChild, 0); } if (o.vn) { o.vn.remove(); o.vn = null; } D0(o); } } });
        D0(q); if (q.x < 250 && q.y > 430) { q.g = 1; if (held === q) held = null; const n = $('.rge', rug); n.innerHTML = eelPic(T.eel, { mood: 'happy' }); hop(n, 46, 500); SND.eel(); puff(150, 480, ICN.heart, 5, 90); H.wow(q.u, 170, 460); H.got(q.u, q.x, q.y, q.d); }
      });
    }, e); tip(e, '南瓜好重！把它推到花園鰻那裡，請牠抱起來。'); hint(e, Q[0].x, Q[0].y, 'side');
  };

  /* 神祕種子:一片一片撥開花苞,才知道裡面是什麼 */
  const mystOf = p => { const K = Object.keys(FA.MYST), L = K.filter(k => !F().myst.includes(k)), A = L.length ? L : K; return A[Math.floor(rng(p.seed)() * A.length)]; };
  const mystGain = (k, n) => ({ giant: ['radish'], glow: ['flower'], half: ['apple', 'tomato'], rain: ['pumpkin'], bells: ['bead'], cloud: ['wool'], gift: ['button', 'ribbon', 'shell', 'cloth'], star: ['sweet'] }[k]).reduce((o, id, j, A) => { const c = Math.ceil((n - j) / A.length); if (c > 0) o[id] = c; return o; }, {});
  HV.myst = (i, p, { back } = {}) => {
    const k = mystOf(p), M = FA.MYST[k], n = yieldOf(p), e = sub('hv mys', '神祕的花苞', `<div class="abs">${BG({ sky: '#dcd0f0', in: frontSoil(620) })}</div><div class="mst">${svg(300, 160, '<g stroke-width="2">' + FA.at(150, 160, 2, FA.stem('M0 0 Q-10 -30 0 -64', 9, '#a88ad8') + FA.lf(4, -20, 0, 1.5, '#b8a0e0') + FA.lfL(-6, -16, 0, 1.5, '#b8a0e0')) + '</g>')}</div><div class="myp">${M.pic}</div>${[0, 1, 2, 3].map(j => `<div class="ptl p${j}">${svg(220, 300, `<path d="M110 292 Q6 240 24 140 Q44 54 110 6 Q176 54 196 140 Q214 240 110 292Z" fill="${['#b898e8', '#c4a8ee', '#d4bef6', '#e0cefa'][j]}"/><path d="M110 270 Q104 150 110 50" stroke="#fff" stroke-opacity=".6" stroke-width="5"/>`, 4)}</div>`).join('')}`, { back }); const L = [0, 1, 2, 3], R0 = [-30, 30, -11, 11], pad = put(e, 'pad', 262, 130, 500, 500, ''); let j = null, x0, y0; $('.myp', e).style.visibility = 'hidden';
    tip(e, '輕輕撥開花瓣，看看裡面是什麼。'); hint(e, 512, 360, 'side'); drag(pad, {
      down: (x, y) => { x0 = x; y0 = y; const sd = x < 512 ? 0 : 1; j = L.filter(q => q % 2 === sd).pop(); if (j == null) j = L[L.length - 1]; tone(500 + L.length * 60, .08); }, move: (x, y) => { if (j == null) return; const v = Math.min(200, Math.hypot(x - x0, y - y0)), s = j % 2 ? 1 : -1, q = $('.p' + j, e); q.style.transform = `rotate(${R0[j] + s * v * .3}deg)`; if (v > 130) { L.splice(L.indexOf(j), 1); j = null; q.animate([{ transform: q.style.transform }, { transform: `rotate(${s * 96}deg) translateY(30px)`, opacity: .0 }], { duration: 480 }).onfinish = () => q.remove(); noise(.14, 0, .06, 2200); tone(660 + (4 - L.length) * 110, .18); if (L.length === 1) $('.myp', e).style.visibility = ''; if (!L.length) show(); } }, up: () => { if (j != null) $('.p' + j, e).style.transform = `rotate(${R0[j]}deg)`; j = null; }
    });
    async function show() {      // 每一種都有自己的小把戲
      pad.remove(); $('.mst', e).remove(); $('.myp', e).style.visibility = ''; SND.ok(); puff(512, 380, ICN.spark, 12, 210); const m = $('.myp', e); hop(m, 50, 600); tip(e, `${M.n}！${M.say}`);
      if (k === 'giant') { const q = put(e, 'mse', 456, 126, 112, 200, eelPic(T.eel, { mood: 'happy' })); hop(q, 60, 600); SND.eel(); } if (k === 'cloud') { const q = put(e, 'mse', 690, 280, 180, 324, eelPic(T.eel, { mood: 'eat' })); hop(q, 30, 600); }
      let nt = 0; tap(m, ev => { const [x, y] = xy(ev); if (k === 'bells') { const b = [[52, 78, 523], [92, 74, 659], [120, 40, 784], [58, 40, 1047]].map(q => [Math.hypot(332 + q[0] * 2.4 - x, 200 + q[1] * 2.4 - y), q[2]]).sort((a, b) => a[0] - b[0])[0]; tone(b[1], .7, 'sine', 0, .14); tone(b[1] * 2, .5, 'sine', .02, .05); puff(x, y, ICN.note, 2, 70); jig(m); } else if (k === 'fglow') { e.classList.toggle('dark'); SND.heart(); } else if (k === 'gift') { puff(x, y, [ICN.gift, ICN.star, ICN.heart][nt++ % 3], 6, 120); SND.pop(); hop(m); } else { jig(m); tone(400 + (nt++ % 6) * 90, .1); } });
      const f = F(); if (!f.myst.includes(k)) f.myst.push(k); save(); put(e, 'myb', 312, 684, 400, 66, `<div class="row c">${btn('帶回去', 'g')}</div>`); tap($('.myb .bt', e), () => { SND.pop(); result(i, [{ crop: 'myst', myst: k }], { bag: mystGain(k, n), n, back }); });
    }
  };

  /* ---------- 收成的結果 ---------- */
  const SHMAX = 10;
  async function toShelf(u) {      // 架子滿了就請她選一個收進背包(做菜還能用)
    const f = F(); if (f.shelf.length >= SHMAX) { const L = f.shelf.concat([u]), k = await choose('架子滿了，哪一個先收進背包？', L.map(q => ({ pic: unitPic(q), t: oddName(q) })), { w: 960, h: 640, x: false }); const o = L.splice(Math.max(0, k), 1)[0]; if (o.crop !== 'myst') give(o.crop); f.shelf = L; } else f.shelf.push(u); save();
  }
  const unitPic = u => u.myst ? FA.MYST[u.myst].pic : FA.bodyPic(u.crop, u);
  // 一收完就先存好,之後按什麼、離開都不會少東西。o.bag:神祕種子換到的東西;o.flour:磨成麵粉的包數
  function result(i, U, o = {}) {
    const f = F(), p = f.plots[i], c = p.crop, odd = U.filter(isOdd); f.plots[i] = Object.assign(blank(p.sc), { scx: p.scx }); if (o.bag) Object.entries(o.bag).forEach(([k, n]) => give(k, n)); else if (o.flour) give('flour', o.flour); else U.filter(u => !isOdd(u)).forEach(() => give(c));
    if (c !== 'myst') give('s_' + c); save();
    const e = sub('res', c === 'myst' ? '神祕種子的果實' : o.flour ? '麵粉磨好了' : '收成了！', `<div class="abs ray">${svg(1024, 768, '<rect width="1024" height="768" fill="#fff0c0" stroke="none"/>' + Array.from({ length: 14 }, (_, k) => `<path d="M512 400 L${512 + 900 * Math.cos(k * .4488)} ${400 + 900 * Math.sin(k * .4488)} L${512 + 900 * Math.cos(k * .4488 + .22)} ${400 + 900 * Math.sin(k * .4488 + .22)}Z" fill="#ffe59a" stroke="none"/>`).join('') + '<path d="M-10 560 Q512 520 1034 560 V778 H-10Z" fill="#a8d488"/>')}</div><div class="rse">${eelPic(T.eel, { mood: 'happy' })}</div><div class="rsu"></div><div class="rsk"></div><div class="frsb row c"></div>`, { back: o.back });
    const L = o.bag ? [{ pic: unitPic(U[0]), t: oddName(U[0]) }, ...Object.entries(o.bag).map(([k, n]) => ({ pic: itemPic(k, n), t: ITEM[k].n }))] : o.flour ? [{ pic: itemPic('flour', o.flour), t: '麵粉' }] : U.map((u, k) => ({ u, k, pic: unitPic(u), t: isOdd(u) || u.kern ? oddName(u) : '' })), sd = c === 'myst' ? [] : [{ pic: ITEM['s_' + c].ic, t: '留下的種子', sd: 1 }];
    const box = $('.rsu', e); L.concat(sd).forEach((q, k) => { const d = el(`<button class="rsi ${q.sd ? 'sd1' : ''}" style="animation-delay:${k * .09}s"><span>${q.pic}</span>${q.t ? `<b>${zh(q.t)}</b>` : ''}</button>`, box); tap(d, () => { jig(d); SND.pop(); if (c === 'corn' && q.u) cornAsk(q, d); }); setTimeout(() => e.isConnected && tone(523 + k * 80, .1), k * 90 / KIT.fast); });
    const kn = c === 'corn' && f.kn.corn ? know('corn2') : know(c), ds = DISH[f.wish], ok = !miss().length; $('.rsk', e).innerHTML = kn ? `<span class="bi">${ICN.book}</span><span>${zh(kn)}</span>` : c === 'corn' && !o.bag ? zh('點一根玉米，可以留它的種子，或擺到架子上。') : ok ? zh(`${Estate.dishName(f.wish)}的食材都準備好了！`) : odd.length ? zh('特別的樣子擺到展示架上了，做菜也能用。') : ''; if (!$('.rsk', e).innerHTML) $('.rsk', e).remove();
    const B = $('.frsb', e), add = (t, cl, ic, fn) => { const b = el(btn(t, cl, ic), B); tap(b, () => { SND.pop(); fn(b); }); return b; };
    if (c === 'pumpkin') add('刻南瓜燈', 'p', ICN.star, () => carve(U)); if (!o.back && c !== 'myst' && has('s_' + c)) add('再種一次', 'w', ITEM['s_' + c].ic, () => { c === 'corn' ? (go('farm'), cornWin(i)) : sowAt(i, c); }); if (ok && !o.back) add('去做菜', '', '', () => dishWin(f.wish, home)); add('回田裡', 'g', '', o.back ? () => { e.remove(); o.back(); } : home);
    (async () => { for (const u of odd) { if (!u.dn) { u.dn = 1; await toShelf(u); } } })();
    async function cornAsk(q, d) {
      const u = q.u, k = await talk({ n: oddName(u), pic: `<div style="width:130px;height:140px">${unitPic(u)}</div>` }, '要怎麼收藏這根玉米呢？', [...(u.kp ? [] : ['留它的種子']), ...(u.sh ? [] : ['擺到展示架']), '先不用']), A = [...(u.kp ? [] : ['k']), ...(u.sh ? [] : ['s']), ''][k];
      if (A === 'k') { u.kp = 1; f.keep.push({ g: u.kern, n: oddName(u) }); if (f.keep.length > 5) f.keep.shift(); save(); toast('留好了，下次種玉米就能選它。', 2600, ITEM.s_corn.ic); SND.heart(); hop(d); } if (A === 's' && take('corn')) { u.sh = 1; await toShelf({ crop: 'corn', kern: u.kern, on: 1 }); toast('擺到展示架上了！'); SND.heart(); }
    }
  }
  /* 刻南瓜燈:手指直接畫,也可以拖眼睛嘴巴上去 */
  const CV = [['<path d="M-13 10 L0 -14 L13 10Z"/>', 0], ['<circle r="12"/>', 0], [decoPic('star', '#ffe46a', 0, 0, 1.9), 0], [decoPic('heart', '#ffe46a', 0, 0, 1.8), 0], ['<path d="M-30 -8 L-18 0 L-10 -8 L0 0 L10 -8 L18 0 L30 -8 Q22 20 0 20 Q-22 20 -30 -8Z"/>', 1], ['<path d="M-26 -8 Q0 14 26 -8 Q18 20 0 20 Q-18 20 -26 -8Z"/>', 1], ['<path d="M-9 -5 H9 L0 7Z"/>', 1], ['<path d="M-16 -6 Q0 10 16 -6" fill="none" stroke="#ffe46a" stroke-width="7"/>', 1]].map(q => `<g fill="#ffe46a" stroke="#7a3a10" stroke-width="2.4">${q[0]}</g>`);
  function carve(U) {
    const u = Object.assign({ crop: 'pumpkin' }, U.find(q => q.shape && !q.face) || U[0]), isS = !!u.shape; let marks = [], lines = [], cur = null;
    const e = sub('hv crv', '刻南瓜燈', `<div class="abs" style="background:#5a5a8c"></div><div class="lay"><div class="fglw"></div><div class="cvp"></div></div><div class="cvt">${CV.map((q, k) => `<div class="cvi" data-k="${k}">${FA.wrap(-34, -30, 68, 60, q)}</div>`).join('')}</div><div class="cvb row c">${btn('擦掉重來', 'w')}${btn('點亮！', '')}</div>`), box = $('.cvp', e);
    const S = 480 / 120, P = (x, y) => [((x - 170) / S - 60 - 0) / .94, ((y - 110) / S * 1 - 64 - 4) / .94], face = () => lines.map(l => `<path d="${FA.line(l)}" stroke="#7a3a10" stroke-width="7"/><path d="${FA.line(l)}" stroke="#ffe46a" stroke-width="4"/>`).join('') + marks.map(m => FA.at(m[1], m[2], .62, CV[m[0]])).join(''), draw = () => { box.innerHTML = FA.bodyPic('pumpkin', { shape: u.shape === 'tall' || u.shape === 'snow' ? undefined : u.shape, face: face() }); }; draw(); if (u.shape === 'tall' || u.shape === 'snow') u.shape = undefined;
    tip(e, '用手指畫，或把眼睛、嘴巴拖上去。'); drag(box, { down: (x, y) => { cur = [P(x, y).map(v => +v.toFixed(1))]; lines.push(cur); SND.rub(); }, move: (x, y) => { const q = P(x, y).map(v => +v.toFixed(1)), l = cur[cur.length - 1]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) > 2.4 && cur.length < 120) { cur.push(q); draw(); if (rnd(4) === 0) noise(.06, 0, .08, 1200); } }, up: () => draw() });
    $$('.cvi', e).forEach(d => { let g; const k = +d.dataset.k; drag(d, { down: (x, y) => { g = put(e, 'fly', x - 60, y - 54, 120, 108, FA.wrap(-34, -30, 68, 60, CV[k])); }, move: (x, y) => mv(g, x - 60, y - 54), up: (x, y, m) => { g.remove(); if (m < 12) { x = 410; y = 360 + marks.length * 12; } if (inBox(x, y, box)) { const q = P(x, y); marks.push([k, +q[0].toFixed(1), +q[1].toFixed(1)]); draw(); SND.pop(); hop(box, 10); } } }); });
    const B = $$('.cvb .bt', e); tap(B[0], () => { marks = []; lines = []; draw(); SND.rub(); }); tap(B[1], async () => { if (!marks.length && !lines.length) { toast('先畫一張臉吧！'); return; } B.forEach(b => b.remove()); tip(e); e.classList.add('lit'); SND.ok(); hop(box, 30); puff(410, 350, ICN.spark, 12, 240); await wait(1500); if (!e.isConnected) return; const n = { crop: 'pumpkin', shape: u.shape, face: face() }, f = F(); if (isS) { const j = f.shelf.findIndex(q => q.crop === 'pumpkin' && q.shape && !q.face); if (j >= 0) f.shelf.splice(j, 1); } else take('pumpkin'); await toShelf(n); home(); toast('南瓜燈擺到展示架上了！'); });
  }

  /* ---------- 展示架、信箱、雜貨車 ---------- */
  function shelf() {
    const f = F(), W = win({ t: '展示架', w: 960, h: Math.min(690, 150 + Math.max(1, Math.ceil(f.shelf.length / 5)) * 200 + (f.photos.length ? 260 : 0)), html: `<div class="scroll">${f.shelf.length ? `<div class="shw">${f.shelf.map((u, k) => `<button class="shi" data-k="${k}"><span>${unitPic(u)}</span><b>${zh(oddName(u))}</b></button>`).join('')}</div>` : `<p class="c">${zh('收成時如果出現特別的樣子，會擺在這裡。')}</p>`}${f.photos.length ? `<div class="bgt">${zh('料理照片')}</div><div class="phs">${f.photos.map((q, k) => `<button class="pho" data-k="${k}"><span>${q.svg}</span><b>${zh(q.n)}</b></button>`).join('')}</div>` : ''}</div>` });
    $$('.shi', W.el).forEach(b => tap(b, async () => { const u = f.shelf[+b.dataset.k]; jig(b); SND.pop(); if (u.crop === 'myst') return toast(FA.MYST[u.myst].say); if (await talk({ n: oddName(u), pic: `<div style="width:130px;height:140px">${unitPic(u)}</div>` }, '要拿它去做菜嗎？放進背包以後，就會變回普通的樣子。留在架子上，做菜時也可以選它。', ['留在架子上', '放進背包']) === 1) { f.shelf.splice(f.shelf.indexOf(u), 1); give(u.crop); W.close(); go('farm'); } }));
    $$('.pho', W.el).forEach(b => tap(b, () => { const q = f.photos[+b.dataset.k]; SND.pop(); win({ t: q.n, w: 640, h: 560, html: `<div class="phb">${q.svg}</div><div class="c">${zh(q.who ? `請${q.who}吃的。` : '自己留著看的。')}</div>` }); }));
  }
  const LET = ['今天天氣真好，送你一點東西。', '我多買了一些，分你用。', '謝謝你把田照顧得這麼漂亮。', '希望你今天也玩得開心。', '這些給你做菜，做好了記得找我喔！'];
  function mail() {
    const f = F(); if (!f.mail.length) { toast('信箱空空的，明天早上會有新的禮物。'); return; }
    const W = win({ t: `${NPC[f.from].n}送給${Places.name('farm')}的禮物`, w: 860, h: 520, html: `<div class="mlw"><div class="mln">${npc(f.from, { mood: 'happy', arm: 'wave', wear: T.wear[f.from] })}</div><div class="mlr"><p>${zh(LET[(T.day + f.from.length) % LET.length])}</p><div class="mgs">${f.mail.map((k, j) => `<button class="mg" data-j="${j}">${ICN.gift}</button>`).join('')}</div></div></div>`, onClose: () => { f.mail.filter(Boolean).forEach(k => give(k)); f.mail = []; save(); if (KIT.page === 'farm') go('farm'); } }), ms = miss();
    $$('.mg', W.el).forEach(b => tap(b, () => { const j = +b.dataset.j, k = f.mail[j]; if (!k) return; f.mail[j] = null; give(k); SND.heart(); const q = boxOf(b); puff(q.x + 45, q.y + 45, ICN.spark, 6, 80); b.innerHTML = `${ITEM[k].ic}<b>${zh(ITEM[k].n)}</b>`; b.classList.add('op'); hop(b, 24); if (ms.includes(k)) toast(`${Estate.dishName(f.wish)}剛好要用！`); }));
  }
  const BUY = { flour: 5, pork: 10, egg: 4, milk: 5, lemon: 4, cabbage: 6, mush: 5 }, SELL = { corn: 5, sweet: 4, radish: 3, apple: 4, wheat: 3, scallion: 3, tomato: 3, pumpkin: 7 };
  function cart(tab = 0) {
    const ms = miss(), W = win({ t: '雜貨車', w: 940, h: 660, html: `<div class="ctab row c">${['買食材', '買種子', '賣作物'].map((t, k) => btn(t, k === tab ? 's' : 's w')).join('')}<div class="mny">${ICN.coin}<b>${T.money}</b></div></div><div class="ctl"></div>`, onClose: () => { if (KIT.page === 'farm') go('farm'); } }); let cur = tab;
    const L = () => cur === 0 ? Object.keys(BUY).map(k => [k, BUY[k]]) : cur === 1 ? CROPS.map(c => ['s_' + c, 2]) : CROPS.filter(c => has(c)).map(c => [c, SELL[c]]);
    const draw = () => { $$('.ctab .bt', W.el).forEach((b, k) => b.classList.toggle('w', k !== cur)); $('.ctab .mny b', W.el).textContent = T.money; const A = L(), G = $('.ctl', W.el); G.innerHTML = A.length ? A.map(([k, p]) => `<button class="cti ${ms.includes(k) || (cur === 1 && ms.includes(k.slice(2))) ? 'want' : ''}" data-k="${k}"><span class="ctp">${ITEM[k].ic}</span><b>${zh(ITEM[k].n)}</b><span class="ctm">${ICN.coin}${p}</span><i>${has(k)}</i></button>`).join('') : `<p class="c">${zh('背包裡沒有作物可以賣。')}</p>`;
      $$('.cti', G).forEach(b => tap(b, () => { const k = b.dataset.k, p = A.find(a => a[0] === k)[1], q = boxOf(b); if (cur === 2) { if (!take(k)) return; cash(p); SND.coin(); fly(ICN.coin, q.x + 60, q.y + 60, $('.ctab .mny', W.el), 400); draw(); return; } if (!cash(-p)) { SND.no(); toast('錢不夠了，賣一些作物吧！'); return; } give(k); SND.coin(); fly(ITEM[k].ic, q.x + 80, q.y + 60, [940, 40], 500); draw(); })); }; draw();
    $$('.ctab .bt', W.el).forEach((b, k) => tap(b, () => { SND.pop(); cur = k; draw(); }));
  }

  /* ---------- 做菜 ----------
     每一步做出來的樣子都存在 r,最後畫進成品:
     r = { pcs:[{ d 切塊的形狀, c 顏色 }], n 幾塊, dough:[28 個半徑比例], dots:[指印], soup:湯色, sw:[還沒攪勻的顏色], br:[兩面的焦色 0~1], odd:[用了哪些特別形狀] } */
  const BRC = v => v < .5 ? mixC('#fdf2d0', '#f0c068', v * 2) : mixC('#f0c068', '#b8722e', v * 2 - 1), ND = 28, D1 = Array(ND).fill(1);
  function doughD(a, R, ky = 1) { const P = a.map((k, i) => { const t = i / ND * Math.PI * 2; return [Math.cos(t) * R * k, Math.sin(t) * R * k * ky]; }), m = i => { const p = P[i % ND], q = P[(i + 1) % ND]; return `${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2).toFixed(1)}`; }; return `M${m(ND - 1)}` + P.map((p, i) => `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${m(i)}`).join('') + 'Z'; }
  const PCS0 = id => (DISH[id].cut || []).flatMap(c => [{ d: 'M-20 -14 L16 -18 L22 12 L-14 18Z', c: FA.SH[c].c }, { d: 'M-16 -12 L18 -8 L10 18 L-18 12Z', c: FA.SH[c].c }]);
  function dishArt(id, r = {}) {      // 200×150,不含盤子
    const D = DISH[id], P = r.pcs && r.pcs.length ? r.pcs : PCS0(id), dg = r.dough || D1, br = r.br || [.5, .5], top = br[1], sc = r.soup || D.c || '#ffe9a0', pc = (S, k = .34) => S.map((q, i) => { const p = P[i % P.length]; return FA.at(q[0], q[1], k, `<path d="${p.d}" fill="${p.c}" stroke-width="6"/>`, i * 47); }).join(''), sh = (rx = 80) => `<ellipse cx="100" cy="128" rx="${rx}" ry="9" fill="#33401a" opacity=".14" stroke="none"/>`;
    const sw = (r.sw || []).slice(0, 3).map((c, i) => `<path d="M${64 + i * 14} ${56 + i * 5} q30 -14 52 0 q14 12 -14 16 q-26 2 -24 -8" stroke="${c}" stroke-width="5"/>`).join('');
    if (D.kind === 'soup') return svg(200, 150, sh(56) + `<path d="M16 60 Q22 128 72 132 H128 Q178 128 184 60Z" fill="#8fc6e8"/><path d="M30 92 q12 10 24 0 q12 10 24 0 q12 10 24 0 q12 10 24 0 q12 10 24 0 q10 8 18 0" stroke="#fff" stroke-width="4"/><ellipse cx="100" cy="60" rx="84" ry="32" fill="#fff"/><ellipse cx="100" cy="60" rx="72" ry="25" fill="${sc}"/>${sw}` + pc([[62, 60], [88, 48], [118, 52], [140, 62], [104, 70], [78, 74], [126, 74]], .3) + '<path d="M72 18 q-8 -8 0 -16 M100 14 q-8 -8 0 -16 M128 18 q-8 -8 0 -16" stroke="#fff" stroke-width="4"/>', 2.6);
    if (D.kind === 'gratin') return svg(200, 150, sh() + `<path d="M4 66 Q0 56 14 56 H186 Q200 56 196 66 L180 122 Q178 130 166 130 H34 Q22 130 20 122Z" fill="#ef8a72"/><ellipse cx="100" cy="64" rx="84" ry="30" fill="${BRC(top * .8)}"/>` + pc([[52, 62], [80, 50], [110, 50], [142, 56], [156, 68], [126, 72], [94, 74], [68, 76]], .4) + `<path d="M46 56 q10 -12 24 -4 q12 -10 26 0 q16 -10 26 4 q18 -4 24 10 q-6 12 -20 6 q-10 12 -26 4 q-14 10 -26 0 q-20 6 -28 -20Z" fill="#fffbe0" opacity=".85" stroke="none"/><g fill="${BRC(clamp(top + .25, 0, 1))}" stroke="none" opacity=".8"><circle cx="72" cy="58" r="${3 + top * 5}"/><circle cx="104" cy="66" r="${2 + top * 5}"/><circle cx="132" cy="60" r="${3 + top * 4}"/></g>`, 2.6);
    if (D.kind === 'pie') return svg(200, 150, sh() + FA.at(100, 82, 1, `<g transform="translate(0 10)"><path d="${doughD(dg, 76, .6)}" fill="${BRC(clamp(top + .2, 0, 1))}"/></g><path d="${doughD(dg, 78, .6)}" fill="${BRC(top)}"/><path d="${doughD(dg, 60, .58)}" fill="#ffd98a" stroke-width="2"/>`) + pc([[62, 80], [84, 66], [112, 66], [138, 78], [122, 94], [94, 98], [100, 80]], .38) + FA.at(100, 82, 1, `<path d="M-52 -10 Q0 4 52 -12 M-52 12 Q0 24 50 10 M-22 -34 Q-14 0 -24 34 M20 -34 Q28 0 18 34" stroke="${BRC(clamp(top + .1, 0, 1))}" stroke-width="7"/>`), 2.6);
    if (D.kind === 'egg') return svg(200, 150, sh() + `<path d="M22 100 Q8 78 34 66 Q36 38 72 44 Q94 22 122 42 Q160 36 166 66 Q194 80 176 104 Q150 128 100 126 Q46 128 22 100Z" fill="${mixC('#ffe27a', '#e8b048', top)}"/><path d="M48 76 q14 -12 28 0 M100 60 q14 -10 26 2 M88 100 q16 -10 30 2 M136 86 q10 -8 20 2" stroke="#d99a2c"/>` + pc([[56, 88], [84, 70], [112, 84], [140, 74], [150, 98], [96, 108], [70, 108], [122, 106]], .4), 2.6);
    if (D.kind === 'flat') return svg(200, 150, sh() + FA.at(100, 84, 1, `<g transform="translate(0 8)"><path d="${doughD(dg, 78, .62)}" fill="${BRC(clamp(br[0] + .1, 0, 1))}"/></g><path d="${doughD(dg, 78, .62)}" fill="${BRC(top)}"/><path d="M-34 -6 q34 -22 60 4 q-4 26 -36 20 q-18 -10 4 -16" stroke="${BRC(clamp(top + .3, 0, 1))}" stroke-width="3"/>` + (r.dots || []).slice(0, 6).map(q => `<ellipse cx="${q[0] * 76}" cy="${q[1] * 46}" rx="7" ry="4.4" fill="${BRC(clamp(top + .25, 0, 1))}" stroke="none"/>`).join('')) + pc([[60, 80], [84, 62], [116, 66], [140, 84], [118, 104], [82, 102], [100, 84], [52, 94]], .24), 2.6);
    if (D.kind === 'slab') return svg(200, 150, sh() + [[56, 92], [140, 92], [98, 62]].map((q, i) => FA.at(q[0], q[1], 1, `<path d="M-38 -14 L-26 -26 H42 L38 18 L28 28 H-38Z" fill="${mixC(sc, BRC(br[i % 2]), .45)}"/><path d="M-38 -14 H28 L42 -26 M28 -14 V28" stroke-width="2"/><path d="M-32 -8 H22 V22 H-32Z" fill="${mixC(sc, BRC(br[i % 2]), .75)}" stroke="none"/>`)).join('') + pc([[42, 98], [62, 106], [128, 98], [146, 106], [84, 68], [106, 76]], .24), 2.6);
    if (D.kind === 'dump') return svg(200, 150, sh() + [[52, 60], [100, 46], [148, 60], [70, 100], [130, 100]].map((q, i) => FA.at(q[0], q[1], 1, `<path d="${doughD(dg, 32, .74)}" fill="#fffaf0"/><path d="M-20 -10 q5 -8 10 0 q5 -8 10 0 q5 -8 10 0 q5 -8 10 0" stroke-width="2"/>` + FA.at(0, 9, .3, `<path d="${P[i % P.length].d}" fill="${P[i % P.length].c}" opacity=".45" stroke="none"/>`), i * 14 - 28)).join(''), 2.6);
    if (D.kind === 'sand') return svg(200, 150, sh() + [[-46, 0], [46, 6]].map(q => FA.at(100 + q[0], 84 + q[1], 1, `<path d="M-44 34 L0 -48 L44 34Z" fill="${BRC(top)}"/><path d="M-44 34 H44 V46 H-44Z" fill="${BRC(clamp(top + .15, 0, 1))}"/><path d="M-32 26 L0 -34 L32 26Z" fill="${mixC('#fff6da', BRC(top), .35)}" stroke="none"/><path d="M-42 34 q7 9 14 0 q7 9 14 0 q7 9 14 0 q7 9 14 0 q7 9 14 0 q7 9 14 0" fill="#8cc864" stroke-width="2"/>`)).join('') + pc([[44, 100], [66, 108], [136, 106], [160, 112], [54, 78], [146, 84]], .3), 2.6);
    return svg(200, 150, sh() + FA.at(100, 74, 1, (() => { const d = doughD(dg, 66, .5), Z = [42, 35, 28, 21, 14, 7]; return Z.map(y => `<path d="${d}" transform="translate(0 ${y})" fill="${BRC(top)}"/>`).join('') + Z.map(y => `<path d="${d}" transform="translate(0 ${y})" fill="${y === 21 ? sc : BRC(top)}" stroke="none"/>`).join('') + `<path d="${d}" fill="${sc}"/>`; })() + (r.sw || []).slice(0, 2).map((c, i) => `<path d="M-30 ${-6 + i * 10} q30 -14 56 2" stroke="${c}" stroke-width="5"/>`).join('')) + pc([[62, 74], [84, 60], [112, 58], [138, 72], [118, 88], [84, 90], [100, 74]], .34), 2.6);      // cake
  }
  const dishPic = (id, r) => dishArt(id, r);

  /* 菜單板:選想做的菜 */
  function menu(t) {
    const f = F(), W = win({ t: t || '想做什麼菜？', w: 984, h: 700, html: `<div class="mng">${Object.keys(DISH).map(k => { const m = missing(k, stock); return `<button class="mni ${k === f.wish ? 'on' : ''}" data-k="${k}">${m.length ? '' : `<i>${ICN.ok}</i>`}<span class="mnp">${dishPic(k)}</span><b>${zh(Estate.dishName(k))}</b><span class="mnl">${Object.keys(DISH[k].g).map(g => `<span class="${m.includes(g) ? 'no' : ''}">${ITEM[g].ic}</span>`).join('')}</span></button>`; }).join('')}</div>`, onClose: () => { if (KIT.page === 'farm' && !$('.fsub', stage)) go('farm'); } });
    $$('.mni', W.el).forEach(b => tap(b, () => { SND.pop(); dishWin(b.dataset.k); }));
  }
  function dishWin(k) {
    const f = F(), D = DISH[k], m = missing(k, stock), gr = growing(), W = win({ t: Estate.dishName(k), w: 860, h: 560, html: `<div class="dwl"><div class="dwp">${dishPic(k)}</div><div class="dwg">${Object.keys(D.g).map(g => `<div class="${m.includes(g) ? 'no' : ''}">${ITEM[g].ic}<b>${zh(ITEM[g].n)}</b><span>${m.includes(g) ? zh(gr[g] ? '田裡正在長' : CROPS.includes(g) ? '可以種' : has('wheat') && g === 'flour' ? '有小麥可以磨' : '雜貨車有賣') : ICN.ok}</span></div>`).join('')}</div></div><div class="row c dwb"></div>` }), B = $('.dwb', W.el), add = (t, c, fn) => tap(el(btn(t, c), B), () => { SND.pop(); fn(); }), pickW = () => { f.wish = k; save(); go('farm'); toast(m.length ? `田邊的牌子會告訴你還缺什麼。` : '食材都有了，去廚房做菜吧！'); };
    if (!m.length) add('開始做！', 'g', () => { f.wish = k; cook(k); }); if (m.includes('flour') && has('wheat')) add('磨麵粉', 'p', () => { f.wish = k; const n = Math.min(3, has('wheat')); mill(n, () => { take('wheat', n); give('flour', n); go('farm'); dishWin(k); }); }); if (k !== f.wish) add('我想做這道', m.length ? 'g' : 'w', pickW); else if (m.length) add('去田裡看看', 'g', pickW); if (m.some(g => !CROPS.includes(g))) add('去雜貨車', 'w', () => { f.wish = k; save(); go('farm'); cart(); });
  }

  const STN = { cut: ['切一切', svg(48, 48, '<path d="M6 34 L34 6 Q44 14 34 24 L18 40Z" fill="#d8e2ea"/><path d="M16 36 L8 44" stroke-width="7"/>')], dough: ['捏麵團', svg(48, 48, '<path d="M8 28 Q6 12 24 10 Q42 12 40 28 Q38 40 24 40 Q10 40 8 28Z" fill="#fff0d0"/>')], stir: ['攪一攪', svg(48, 48, '<path d="M6 22 H42 Q40 42 24 42 Q8 42 6 22Z" fill="#8fc6e8"/><path d="M26 26 L38 4" stroke-width="5"/>')], pan: ['煎一煎', svg(48, 48, '<ellipse cx="18" cy="26" rx="15" ry="12" fill="#6a6260"/><path d="M32 26 H46" stroke-width="6"/>')], oven: ['烤一烤', svg(48, 48, '<rect x="6" y="6" width="36" height="36" rx="5" fill="#ef8a72"/><rect x="12" y="18" width="24" height="17" rx="3" fill="#ffd98a"/>')], plate: ['擺盤', svg(48, 48, '<ellipse cx="24" cy="26" rx="20" ry="14" fill="#fff"/><ellipse cx="24" cy="25" rx="12" ry="8"/>')] };
  async function cook(id) {
    const f = F(), D = DISH[id], use = {}, r = { odd: [] };
    for (const c of Object.keys(D.g)) { const O = f.shelf.filter(u => u.crop === c); if (!O.length) continue; const N = has(c) ? [{ crop: c }] : [], L = N.concat(O).slice(0, 6), k = await choose(`要用哪一個${ITEM[c].n}？`, L.map(u => ({ pic: unitPic(u), t: isOdd(u) || u.kern ? oddName(u) : `普通的${ITEM[c].n}` })), { x: false }); if (L[k].on || isOdd(L[k])) { use[c] = L[k]; r.odd.push(L[k]); } }
    const S = D.steps.concat('plate'), e = sub('ck', Estate.dishName(id), `<div class="abs">${svg(1024, 768, '<rect width="1024" height="768" fill="#fbe8c8" stroke="none"/><g stroke="#f3d8a8" stroke-width="3">' + Array.from({ length: 13 }, (_, i) => `<path d="M${i * 86} 64 V560"/>`).join('') + '<path d="M0 180 H1024 M0 300 H1024 M0 420 H1024"/></g><path d="M-10 560 H1034 V778 H-10Z" fill="#d6a870"/><path d="M-10 580 H1034" stroke="#e8c08c" stroke-width="10"/>')}</div><div class="cka"></div>`, { back: () => go('farm') });
    const A = $('.cka', e);
    for (let i = 0; i < S.length - 1; i++) { $('.fhr', e).innerHTML = `<div class="pips">${S.map((s, k) => `<span class="pip ${k < i ? 'on' : k === i ? 'on now' : ''}">${STN[s][1]}</span>`).join('')}</div>`; A.innerHTML = ''; tip(e); await STEP[S[i]](e, A, r, id, use); if (!e.isConnected) return; SND.ok(); await wait(260); if (!e.isConnected) return; }
    const foods = [{ id: 'dish', n: Estate.dishName(id), pic: dishArt(id, r) }, ...Object.keys(D.g).filter(c => FA.SH[c] && c !== 'pork' && c !== 'egg').map(c => use[c] ? { id: c, n: oddName(use[c]), pic: slicePic(use[c]) } : { id: c, n: ITEM[c].n, pic: slicePic({ crop: c }) })];
    PLATE.open({ foods, t: '把菜擺漂亮！', done(R) {
      if (!R) return go('farm'); for (const c in D.g) for (let k = 0; k < D.g[c]; k++) { const j = use[c] && !k ? f.shelf.indexOf(use[c]) : has(c) ? -1 : f.shelf.findIndex(u => u.crop === c); if (j >= 0) f.shelf.splice(j, 1); else take(c); }      // 擺好盤才用掉食材,中途離開不會少
      const ph = { n: Estate.dishName(id), svg: R.svg, dish: id }; f.photos.unshift(ph); f.photos = f.photos.slice(0, 8); f.made = (f.made || 0) + 1; save(); serve(id, r, R, ph);
    } });
  }
  // 切片:保留那個形狀(小熊地瓜切片還是小熊)
  const slicePic = u => { const b = FA.body(u.crop, Object.assign({}, u, { leaf: 0 })); return FA.wrap(-60, -60, 120, 120, `<path d="${b.d}" fill="${u.crop === 'corn' ? b.c : b.fl}"/>` + (u.crop === 'corn' ? FA.kernels(u.kern) : `<path d="${b.d}" stroke="${b.c}" stroke-width="7" transform="scale(.9)"/>` + (u.shape ? b.det : '')) + `<path d="${b.d}"/>`, 3.4); };
  const nextB = (e, A, t, fn) => { const b = el(`<div class="ckn">${btn(t, 'g')}</div>`, A); tap(b.firstElementChild, () => { SND.pop(); fn(); }); hop(b, 16); return b; };

  const STEP = {
    /* 切:手指劃過去就從那裡切開,切幾刀、多大塊都自己決定。切出來的塊會出現在成品裡 */
    cut: (e, A, r, id, use) => new Promise(async res => {
      r.pcs = r.pcs || [];
      for (const c of DISH[id].cut) {
        await new Promise(next => {
          const u = use[c] || { crop: c }, b = FA.body(c, u), K = u.big ? 4 : 3.7; A.innerHTML = `<div class="abs">${svg(1024, 768, '<rect x="170" y="130" width="684" height="520" rx="44" fill="#e8c490"/><path d="M200 220 Q500 200 824 224 M200 380 Q520 364 824 390 M200 540 Q480 524 824 552" stroke="#d6aa70" stroke-width="5"/>', 5)}</div><svg class="cts" viewBox="0 0 1024 768"><defs><g id="cutart" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="${b.d}" fill="${b.c}"/>${b.det}</g></defs><g class="ctg" transform="translate(512 392) scale(${K})"></g><path class="ctk" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg>`;
          const g = $('.ctg', A), pe = document.createElementNS('http://www.w3.org/2000/svg', 'path'); pe.setAttribute('d', b.d); const TL = pe.getTotalLength(), P0 = Array.from({ length: 120 }, (_, i) => { const q = pe.getPointAtLength(TL * i / 120); return [q.x, q.y]; }); let L = [], n = 0, s0 = null, tm = 0, btnE = null;
          const mk = (p, ox, oy) => { const o = { p, ox, oy, g: document.createElementNS('http://www.w3.org/2000/svg', 'g') }, i = aid(), d = 'M' + p.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z'; o.g.innerHTML = `<clipPath id="${i}"><path d="${d}"/></clipPath><g clip-path="url(#${i})"><use href="#cutart"/>${n ? `<path d="${d}" fill="none" stroke="${b.fl}" stroke-width="7"/>` : ''}</g><path d="${d}" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`; pos(o); g.appendChild(o.g); L.push(o); return o; }, pos = o => { o.g.style.transform = `translate(${o.ox}px,${o.oy}px)`; o.g.style.transition = 'transform .18s'; };
          mk(P0, 0, 0); const area = p => Math.abs(p.reduce((a, q, i) => { const w = p[(i + 1) % p.length]; return a + q[0] * w[1] - w[0] * q[1]; }, 0) / 2), hp = (p, a, nx, ny, s) => { const out = [], f = q => ((q[0] - a[0]) * nx + (q[1] - a[1]) * ny) * s; p.forEach((q, i) => { const w = p[(i + 1) % p.length], x = f(q), y = f(w); if (x >= 0) out.push(q); if (x * y < 0) { const t = x / (x - y); out.push([q[0] + (w[0] - q[0]) * t, q[1] + (w[1] - q[1]) * t]); } }); return out; };
          const hits = (p, a, z) => { let k = 0; p.forEach((q, i) => { const w = p[(i + 1) % p.length], d = (z[0] - a[0]) * (w[1] - q[1]) - (z[1] - a[1]) * (w[0] - q[0]); if (!d) return; const t = ((q[0] - a[0]) * (w[1] - q[1]) - (q[1] - a[1]) * (w[0] - q[0])) / d, v = ((q[0] - a[0]) * (z[1] - a[1]) - (q[1] - a[1]) * (z[0] - a[0])) / d; if (t > 0 && t < 1 && v >= 0 && v < 1) k++; }); return k; };
          const slice = (a, z) => { const m = Math.hypot(z[0] - a[0], z[1] - a[1]); if (m < 6) return; const nx = -(z[1] - a[1]) / m, ny = (z[0] - a[0]) / m; let did = 0; L.slice().forEach(o => { if (o.t === tm || L.length >= 24) return; const A1 = [a[0] - o.ox, a[1] - o.oy], Z1 = [z[0] - o.ox, z[1] - o.oy]; if (hits(o.p, A1, Z1) < 2) return; const p1 = hp(o.p, A1, nx, ny, 1), p2 = hp(o.p, A1, nx, ny, -1); if (p1.length < 3 || p2.length < 3 || area(p1) < 30 || area(p2) < 30) return; n++; did = 1; o.g.remove(); L.splice(L.indexOf(o), 1); mk(p1, o.ox + nx * 2.6, o.oy + ny * 2.6).t = tm; mk(p2, o.ox - nx * 2.6, o.oy - ny * 2.6).t = tm; }); if (did) { L.forEach(o => pos(o)); tone(300, .04, 'square', 0, .05); noise(.06, 0, .16, 1500); tone(480 + L.length * 26, .07, 'sine', .02, .08); if (!btnE) btnE = nextB(e, A, '切好了', done); } };
          const Q = (x, y) => [(x - 512) / K, (y - 392) / K], pad = put(A, 'pad', 0, 64, 1024, 620, ''), kn = $('.ctk', A);
          drag(pad, { down: (x, y) => { s0 = [x, y]; tm++; }, move: (x, y) => { kn.setAttribute('d', `M${s0} L${x} ${y}`); slice(Q(...s0), Q(x, y)); }, up: () => kn.setAttribute('d', '') });
          tip(e, `用手指切${isOdd(u) ? oddName(u) : ITEM[c].n}，想切幾塊都可以。`); hint(e, 512, 330, 'down');
          const done = () => { const ks = u.kern || 'y'; r.n = (r.n || 0) + L.length; r.pcs.push(...shuf(L).slice(0, 5).map((o, i) => { const cx = o.p.reduce((a, q) => a + q[0], 0) / o.p.length, cy = o.p.reduce((a, q) => a + q[1], 0) / o.p.length, st = Math.max(1, Math.floor(o.p.length / 14)); return { d: 'M' + o.p.filter((_, j) => j % st === 0).map(q => `${Math.round(q[0] - cx)} ${Math.round(q[1] - cy)}`).join('L') + 'Z', c: c === 'corn' ? FA.KC[ks[(i * 17) % ks.length]] : b.c }; })); next(); };
        }); if (!e.isConnected) return;
      }
      r.pcs = shuf(r.pcs); res();
    }),
    /* 捏麵團:推哪裡、拉哪裡,邊就跟著手指走 */
    dough: (e, A, r, id) => new Promise(res => {
      const R = 150, a = D1.slice(), dots = [], CX = 512, CY = 380, D = DISH[id]; A.innerHTML = `<svg class="dgs" viewBox="-512 -380 1024 768"><g fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path class="ds" fill="#33401a" opacity=".15" stroke="none" transform="translate(6 20)"/><path class="d0" fill="${D.kind === 'cake' ? '#ffe9b8' : '#fff3d8'}"/><path class="d1" stroke="#fff" stroke-width="10" opacity=".8"/><g class="d2"></g></g></svg>`; let bt = null, mode, n = 0;
      const draw = () => { const d = doughD(a, R); $('.d0', A).setAttribute('d', d); $('.ds', A).setAttribute('d', d); $('.d1', A).setAttribute('d', `M${-R * .5 * a[16]} ${-R * .35} Q${-R * .3} ${-R * .66 * a[18]} ${R * .1} ${-R * .62 * a[20]}`); $('.d2', A).innerHTML = dots.map(q => `<ellipse cx="${q[0] * R}" cy="${q[1] * R}" rx="17" ry="13" fill="#ecd6a8" stroke="none"/>`).join(''); }; draw();
      const pad = put(A, 'pad', 0, 64, 1024, 610, ''), at0 = (x, y) => [Math.hypot(x - CX, y - CY) / R, (Math.atan2(y - CY, x - CX) / (Math.PI * 2) * ND + ND) % ND], rad = t => { const i = Math.floor(t) % ND; return a[i] + (a[(i + 1) % ND] - a[i]) * (t % 1); };
      drag(pad, { down: (x, y) => { const [d, t] = at0(x, y); mode = d > rad(t) ? 'in' : 'out'; n = 0; SND.rub(); }, move: (x, y) => { const [d, t] = at0(x, y), v = rad(t); n++; if (mode === 'out' ? d < v - .16 : d > v + .06) return; const to = clamp(d + (mode === 'out' ? .05 : -.05), .42, 1.75); for (let i = 0; i < ND; i++) { let q = Math.abs(i - t); q = Math.min(q, ND - q); a[i] += (to - a[i]) * .5 * Math.exp(-q * q / (mode === 'out' ? 2.6 : 3.4)); } draw(); if (n % 6 === 0) tone(170 + to * 90, .08, 'sine', 0, .08, 150 + to * 120); if (!bt) bt = nextB(e, A, '這樣就好', fin); }, up: (x, y, m) => { const [d, t] = at0(x, y); if (m < 12 && d < rad(t) * .86) { if (dots.length < 9) dots.push([+((x - CX) / R).toFixed(2), +((y - CY) / R).toFixed(2)]); tone(220, .12, 'sine', 0, .12, 150); draw(); if (!bt) bt = nextB(e, A, '這樣就好', fin); } } });
      const rs = el(`<div class="ckr">${btn('揉成圓的', 'w')}</div>`, A); tap(rs.firstElementChild, () => { SND.rub(); a.fill(1); dots.length = 0; draw(); }); tip(e, D.kind === 'dump' ? '捏水餃皮：往外拉、往裡推，每一顆都會是這個形狀。' : '往外拉、往裡推，捏成喜歡的形狀。'); hint(e, CX + 130, CY, 'side');
      const fin = () => { r.dough = a.map(v => +v.toFixed(2)); r.dots = dots; res(); };
    }),
    /* 攪拌:加料會變色;攪得少會留下漂亮的花紋 */
    stir: (e, A, r, id) => new Promise(res => {
      const ADD = [['牛奶', '#fffaf0'], ['番茄醬', '#e8604c'], ['南瓜泥', '#f5a040'], ['紫高麗菜汁', '#9a6cc0'], ['青菜汁', '#8cc060']], CX = 400, CY = 380, R = 200, B = []; let base = DISH[id].c || '#ffe9a0', ang = 0, bt = null; const base0 = base;
      A.innerHTML = `<div class="ptb">${svg(560, 480, '<path d="M20 240 H-20 M540 240 H580" stroke-width="34"/><path d="M20 240 H-20 M540 240 H580" stroke="#8a7a78" stroke-width="24"/><circle cx="280" cy="240" r="232" fill="#a8b8c4"/><circle cx="280" cy="240" r="210" fill="#d8e2ea"/>', 5)}</div><canvas class="ptc" width="400" height="400"></canvas><div class="adr">${ADD.map((q, k) => `<button class="adi" data-k="${k}"><span>${svg(60, 70, `<path d="M20 4 H40 V18 Q52 24 52 36 V60 Q52 66 46 66 H14 Q8 66 8 60 V36 Q8 24 20 18Z" fill="#fff"/><path d="M8 36 H52 V60 Q52 66 46 66 H14 Q8 66 8 60Z" fill="${q[1]}"/><path d="M20 8 H40" stroke="#c98a54" stroke-width="7"/>`)}</span><b>${zh(q[0])}</b></button>`).join('')}</div>`;
      const cv = $('.ptc', A).getContext('2d'), PC = (r.pcs || []).slice(0, 8).map((p, i) => ({ p: new Path2D(p.d), c: p.c, a: i * .8, r: 50 + (i * 37) % 110 }));
      const draw = () => { cv.clearRect(0, 0, 400, 400); cv.fillStyle = base; cv.beginPath(); cv.arc(200, 200, 196, 0, 7); cv.fill(); cv.lineCap = 'round'; B.forEach(b => { cv.globalAlpha = Math.max(0, b.o); cv.strokeStyle = b.c; cv.lineWidth = b.w; cv.beginPath(); cv.arc(200, 200, b.r, b.a, b.a + b.l); cv.stroke(); }); cv.globalAlpha = .35; cv.strokeStyle = '#fff'; cv.lineWidth = 7; for (let k = 0; k < 3; k++) { cv.beginPath(); cv.arc(200, 200, 60 + k * 46, ang + k * 2, ang + k * 2 + 1.1); cv.stroke(); } cv.globalAlpha = 1; PC.forEach(q => { cv.save(); cv.translate(200 + Math.cos(q.a) * q.r, 200 + Math.sin(q.a) * q.r); cv.rotate(q.a * 1.7); cv.scale(.9, .9); cv.fillStyle = q.c; cv.strokeStyle = INK; cv.lineWidth = 3; cv.fill(q.p); cv.stroke(q.p); cv.restore(); }); }; draw();
      $$('.adi', A).forEach(b => tap(b, () => { const c = ADD[+b.dataset.k][1], q = boxOf(b); SND.water(); jig(b); fly(FA.SPLASH.replace('#a8dcf4', c), q.x + 40, q.y + 20, [CX + rnd(120) - 60, CY], 380, 50).then(() => { if (!e.isConnected) return; const a0 = Math.random() * 6; for (let k = 0; k < 7; k++) B.push({ c, a: a0 + Math.random() * .7, r: 40 + Math.random() * 130, l: .12, w: 22 + Math.random() * 22, o: 1 }); if (B.length > 70) B.splice(0, 7); tone(340, .12, 'sine', 0, .12, 520); draw(); hint(e, CX, CY, 'circ'); }); }));
      const pad = put(A, 'pad', CX - R - 20, CY - R - 20, R * 2 + 40, R * 2 + 40, '', 'border-radius:50%'); let sp = null; const spn = put(A, 'fspn', 0, 0, 80, 250, svg(80, 250, '<path d="M40 180 V10" stroke-width="18"/><path d="M40 180 V10" stroke="#d6a870" stroke-width="12"/><ellipse cx="40" cy="206" rx="28" ry="38" fill="#e8c08c"/>', 4)); mv(spn, CX + 40, CY - 200);
      drag(pad, { down: (x, y) => { mv(spn, x - 40, y - 206); }, move: (x, y, dx, dy) => { const d = Math.hypot(x - CX, y - CY), k = d > R - 26 ? (R - 26) / d : 1; mv(spn, CX + (x - CX) * k - 40, CY + (y - CY) * k - 206); const a1 = Math.atan2(y - CY, x - CX), a0 = Math.atan2(y - dy - CY, x - dx - CX); let da = a1 - a0; if (da > 3.14) da -= 6.283; if (da < -3.14) da += 6.283; if (Math.abs(da) > 1.1) return; ang += da; const m = Math.abs(da); B.forEach(b => { b.a += da * (1.3 - b.r / 200); b.l = Math.min(3.4, b.l + m * .2); b.w = Math.max(6, b.w - m * .7); b.o -= m * .035; }); const act = B.filter(b => b.o > 0); if (act.length) base = mixC(base, avg(act.map(b => b.c)), Math.min(.05, m * .022)); PC.forEach(q => { q.a += da * (1.2 - q.r / 200); }); draw(); if (rnd(7) === 0) { noise(.14, 0, .05, 900); tone(200 + rnd(80), .06, 'sine', 0, .05); } if (!bt) bt = nextB(e, A, id === 'dumpling' ? '撈起來' : '煮好了', fin); } });
      tip(e, id === 'dumpling' ? '畫圈攪一攪湯，水餃才不會黏在一起。' : '點一點加料，再用手指畫圈，顏色會慢慢變。'); hint(e, CX, CY, 'circ');
      const fin = () => { r.soup = base; r.mix = base !== base0 && B.length ? 1 : 0; r.sw = [...new Set(B.filter(b => b.o > .35).map(b => b.c))]; res(); };
    }),
    /* 平底鍋:往上甩就翻面,甩得越快飛得越高。煎久一點只是顏色深一點,不會焦 */
    pan: (e, A, r, id) => new Promise(res => {
      const FX = 460, FY = 420; r.br = [0, 0]; let fl = 0, vy = 0, h = 0, rot = 0, tr = 0, down = 0, up = false, bt = null, st = 0, flips = 0; A.innerHTML = `<div class="pnb">${svg(700, 330, '<path d="M560 150 L700 110" stroke-width="42"/><path d="M560 150 L700 110" stroke="#8a5a38" stroke-width="32"/><ellipse cx="300" cy="180" rx="284" ry="130" fill="#6a6260"/><ellipse cx="300" cy="166" rx="256" ry="108" fill="#8a807c"/>', 5)}</div><div class="pnf"></div>`; const f = $('.pnf', A), pb = $('.pnb', A), draw = () => { f.innerHTML = dishArt(id, Object.assign({}, r, { br: [r.br[down], r.br[1 - down]] })); }; draw();
      let vs = 0; const pad = put(A, 'pad', 100, 90, 800, 570, ''); drag(pad, { down: () => { vs = 0; }, move: (x, y, dx, dy) => { if (up) return; vs = vs * .6 + dy * .4; h = clamp(h - dy * .1, 0, 30); }, up: () => { if (up) return; if (vs < -3.2) { up = true; vy = clamp(-vs * 46, 420, 1050); tr = vy > 800 ? 3 : 1; rot = 0; SND.pull(); pb.animate([{ transform: 'none' }, { transform: 'translateY(-34px) rotate(-3deg)' }, { transform: 'none' }], { duration: 300 }); } else h = 0; } });
      loop(dt => { dt *= spd(); if (up) { h += vy * dt; vy -= 1700 * dt; const T0 = Math.max(.01, h); rot = Math.min(1, rot + dt * (tr === 3 ? .95 : 1.7)); if (h <= 0 && vy < 0) { h = 0; up = false; rot = 0; down = 1 - down; flips++; draw(); SND.dig(); noise(.5, 0, .09, 5200); puff(FX, FY + 40, ICN.spark, tr === 3 ? 10 : 4, 160); f.animate([{ transform: 'scale(1.1,.86)' }, { transform: 'none' }], { duration: 240 }); if (tr === 3) tip(e, '哇，轉了好幾圈！'); if (!bt) bt = nextB(e, A, '起鍋', () => { r.br = [r.br[down], r.br[1 - down]].map(v => +v.toFixed(2)); res(); }); } } else { r.br[down] = Math.min(.96, r.br[down] + dt * .1); if ((st += dt) > .8) { st = 0; noise(.3, 0, .025, 6000); puff(FX + rnd(200) - 100, FY - 60, STEAM, 1, 60); } } const c = Math.cos(rot * Math.PI * tr); f.style.transform = `translateY(${-h}px) scaleY(${up ? Math.max(.08, Math.abs(c)) : 1})`; }, A);
      tip(e, '手指往上一甩，就能翻面！等久一點，顏色會比較深。'); hint(e, FX, FY, 'up');
    }),
    /* 烤箱:看顏色決定什麼時候拿出來 */
    oven: (e, A, r, id) => new Promise(res => {
      A.innerHTML = `<div class="ovb">${svg(660, 560, '<rect x="10" y="10" width="640" height="540" rx="34" fill="#ef8a72"/><rect x="60" y="110" width="540" height="340" rx="24" fill="#6a3a28"/><rect x="60" y="110" width="540" height="340" rx="24" fill="#ffb84a" opacity=".55"/><path d="M80 400 H580" stroke="#8a7a78" stroke-width="8"/><g fill="#fffbe8"><circle cx="110" cy="60" r="22"/><circle cx="180" cy="60" r="22"/><circle cx="550" cy="60" r="22"/></g><path d="M110 60 V44 M180 60 L192 48 M550 60 L540 46"/>', 5)}</div><div class="ovf"></div><div class="ovd">${svg(560, 110, '<rect x="6" y="6" width="548" height="98" rx="20" fill="#d86a58"/><rect x="110" y="38" width="340" height="26" rx="13" fill="#fffbe8"/>', 5)}</div>`; let v = 0, last = -1, open = false; const f = $('.ovf', A), d = $('.ovd', A);
      const draw = () => { r.br = [v, v]; f.innerHTML = dishArt(id, r); }; loop(dt => { if (open) return; v = Math.min(.96, v + dt * spd() * .085); if (v - last > .05) { last = v; draw(); f.style.transform = `scale(1,${(1 + v * .14).toFixed(3)})`; if (v > .3) puff(512, 250, STEAM, 2, 90); if (v > .34 && !e.sm) { e.sm = 1; SND.bell(); tip(e, '好香！顏色喜歡了，就把烤箱門往下拉開。'); hint(e, 512, 560, 'down'); } } }, A);
      drag(d, { move: (x, y, dx, dy) => { if (open) return; const q = clamp((parseFloat(d.dataset.y || 0)) + dy, 0, 120); d.dataset.y = q; d.style.transform = `translateY(${q}px)`; if (q > 74) { open = true; r.br = [v, v].map(z => +z.toFixed(2)); tip(e); SND.ok(); puff(512, 340, STEAM, 10, 190); f.animate([{ transform: 'none' }, { transform: 'translateY(60px) scale(1.24)' }], { duration: 500, fill: 'forwards' }); setTimeout(res, 900 / KIT.fast); } }, up: () => { if (!open) { d.dataset.y = 0; d.style.transform = ''; } } }); tip(e, '從窗戶看顏色慢慢變。想烤淺一點、深一點都可以。');
    })
  };
  const STEAM = svg(40, 40, '<circle cx="20" cy="20" r="16" fill="#fff" stroke="none" opacity=".85"/>');

  /* ---------- 擺盤(打工頁也用) ----------
     PLATE.open({ foods 或 items:['tomato' 或 { id, n, pic }], who 居民 id, t 標題, done(結果) })
     結果 = { items:[{ id, x, y, s, r }](x、y 是 0~1), plate, sauce:[{ c, p }], svg(= pic,400×300), tags };關掉不做時 done(null)。
     tags 給吃的人反應用:face 像臉、lots 很滿、few 很少、tidy 左右對稱、sauce、flag、colors 幾種東西 */
  function plateTags(R) {
    const I = R.items, near = (a, b, d) => Math.hypot(a.x - b.x, a.y - b.y) < d, SP = R.sauce.map(s => ({ x: s.p.reduce((a, q) => a + q[0], 0) / s.p.length, y: s.p.reduce((a, q) => a + q[1], 0) / s.p.length, w: Math.max(...s.p.map(q => q[0])) - Math.min(...s.p.map(q => q[0])) }));
    const all = I.concat(SP.map(s => Object.assign({ sa: 1 }, s))); let face = false;
    all.forEach((a, i) => all.forEach((b, j) => { if (j <= i || Math.abs(a.y - b.y) > 34 || Math.abs(a.x - b.x) < 44 || Math.abs(a.x - b.x) > 230) return; if (a.w > 60 || b.w > 60 || (!a.sa && !b.sa && a.id !== b.id)) return; const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; if (all.some(m => m !== a && m !== b && Math.abs(m.x - mx) < 50 && m.y - my > 28 && m.y - my < 150)) face = true; }));
    const tidy = I.length >= 3 && I.every(a => Math.abs(a.x - 200) < 34 || I.some(b => b !== a && near({ x: 400 - a.x, y: a.y }, b, 46)));
    return { face, tidy, lots: I.length >= 9, few: I.length <= 2 && !R.sauce.length, sauce: R.sauce.length > 0, flag: I.some(i => i.id === 'flag'), colors: new Set(I.map(i => i.id)).size };
  }
  const SAU = [['番茄醬', '#e5503f'], ['巧克力醬', '#7a4a30'], ['優格醬', '#fff8dc'], ['青醬', '#7fb04a'], ['藍莓醬', '#7a68c0'], ['芥末醬', '#f2c12e']], FLC = ['#ef6a50', '#7ab8e0', '#ffd24d', '#8cc864', '#f29ab8'];
  const PLATE = window.PLATE = { tags: plateTags, open(o) {
    const FD = (o.foods || o.items || ['tomato', 'egg', 'scallion']).map(q => typeof q === 'string' ? { id: q, n: ITEM[q].n, pic: ITEM[q].ic } : { id: q.id, n: q.n || (ITEM[q.id] || {}).n || '', pic: q.pic || ITEM[q.id].ic });
    const e = el(`<div class="fsub plt2"><div class="abs">${svg(1024, 768, '<rect width="1024" height="768" fill="#f3dcb4" stroke="none"/>' + Array.from({ length: 9 }, (_, i) => `<path d="M${i * 128} 0 V768 M0 ${i * 96} H1024" stroke="#fff4dc" stroke-width="16" opacity=".6"/>`).join(''))}</div><div class="plp"></div><div class="pll"></div><div class="plbx panel"><div class="pltb">${['盤子', '食物', '醬汁', '旗子'].map(t => btn(t, 's w')).join('')}</div><div class="plg"></div></div><div class="plk"></div><div class="plz row">${btn('上一步', 's w')}${btn('擺好了！', 'g')}</div><div class="fhd"><button class="tbb bk" aria-label="不做了">${ICN.back}</button><div class="tbt">${zh(o.t || '餐盤擺盤')}</div><div class="fhr">${o.who && NPC[o.who] ? `<div class="plw">${npc(o.who, { nobody: 1, mood: 'happy' })}</div>` : ''}</div></div></div>`, stage);
    const K = 1.6, OX = 20, OY = 130, R = { plate: 'round', items: [], sauce: [] }, pl = $('.pll', e), PLT = $('.plp', e); let tab = 1, z = 0, sel = null, sc = 0, hist = [], fin = false;
    const X = x => (x - OX) / K, Y = y => (y - OY) / K, end = r => { if (fin) return; fin = true; e.remove(); o.done && o.done(r); };
    const drawP = () => { PLT.innerHTML = svg(400, 300, FA.PL[R.plate].s, 3); };
    const place = i => { const w = 84 * i.s * K; i.d.style.cssText = `left:${OX + i.x * K - w / 2}px;top:${OY + i.y * K - w / 2}px;width:${w}px;height:${w}px;transform:rotate(${i.r}deg)`; i.d.classList.toggle('sel', i === sel); };
    const tools = () => { const B = $('.plk', e); B.innerHTML = ''; if (!sel) return; [['大一點', () => { sel.s = Math.min(3.4, sel.s * 1.18); }], ['小一點', () => { sel.s = Math.max(.4, sel.s / 1.18); }], ['轉一轉', () => { sel.r = (sel.r + 30) % 360; }], ['拿掉', () => { del(sel); }]].forEach(([t, fn]) => tap(el(btn(t, 's w'), B), () => { SND.pop(); const s = sel; fn(); if (sel === s && s) place(s); })); };
    const pick = i => { const p = sel; sel = i; if (p && p.d.isConnected) place(p); if (i) place(i); tools(); }, del = i => { R.items = R.items.filter(q => q !== i); hist = hist.filter(q => q !== i); i.d.remove(); SND.soft(); if (sel === i) pick(null); };
    const add = (f, x, y) => { if (R.items.length >= 24) { toast('盤子快滿出來了，先這樣吧！'); return; } const i = { id: f.id, pic: f.pic, x: clamp(x, 10, 390), y: clamp(y, 10, 290), s: f.s || 1, r: 0, z: ++z, d: el(`<div class="pli">${f.pic}</div>`, pl) }; R.items.push(i); hist.push(i); pick(i); hop(i.d, 16, 260); SND.pop(); return i; };
    const sD = s => { s.d = s.d || el('<svg class="pls" viewBox="0 0 400 300"></svg>', pl); s.d.innerHTML = `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${FA.sauceD(s)}</g>`; };
    let act = null, gx, gy; const pad = put(e, 'plpad', OX - 10, OY - 30, 400 * K + 20, 300 * K + 60, ''); drag(pad, {
      down: (x, y) => { if (tab === 2) { pick(null); act = { c: SAU[sc][1], p: [[+X(x).toFixed(1), +Y(y).toFixed(1)]], z: ++z }; R.sauce.push(act); hist.push(act); sD(act); return; } const H = R.items.slice().sort((a, b) => b.z - a.z).find(i => Math.hypot(i.x - X(x), i.y - Y(y)) < 36 * i.s); act = H || null; if (H) { gx = H.x - X(x); gy = H.y - Y(y); H.z = ++z; pl.appendChild(H.d); SND.pop(); } pick(act); },
      move: (x, y) => { if (!act) return; if (act.p) { const l = act.p[act.p.length - 1], q = [+X(x).toFixed(1), +Y(y).toFixed(1)]; if (Math.hypot(q[0] - l[0], q[1] - l[1]) > 5 && act.p.length < 90) { act.p.push(q); sD(act); if (rnd(4) === 0) noise(.08, 0, .05, 700); } } else { act.x = X(x) + gx; act.y = Y(y) + gy; place(act); } },
      up: () => { if (act && !act.p && (act.x < -14 || act.x > 414 || act.y < -24 || act.y > 324)) del(act); act = null; }
    });
    function draw() {
      $$('.pltb .bt', e).forEach((b, k) => b.classList.toggle('w', k !== tab)); const G = $('.plg', e), cell = (p, t, k, on) => `<button class="fplc ${on ? 'on' : ''}" data-k="${k}"><span>${p}</span><b>${zh(t)}</b></button>`; let L = [];
      if (tab === 0) { L = Object.keys(FA.PL); G.innerHTML = L.map(k => cell(svg(400, 300, FA.PL[k].s, 6), FA.PL[k].n, k, k === R.plate)).join(''); $$('.fplc', G).forEach(b => tap(b, () => { R.plate = b.dataset.k; tone(900, .1); drawP(); draw(); })); return; }
      if (tab === 2) { G.innerHTML = SAU.map((q, k) => cell(svg(60, 60, `<path d="M24 4 H36 V14 L46 26 V54 H14 V26 L24 14Z" fill="${q[1]}"/><path d="M20 34 H40 V46 H20Z" fill="#fff" stroke-width="2"/>`), q[0], k, k === sc)).join(''); $$('.fplc', G).forEach(b => tap(b, () => { SND.pop(); sc = +b.dataset.k; draw(); })); return; }
      L = tab === 3 ? FLC.map(c => ({ id: 'flag', n: '小旗子', pic: FA.FLAG(c) })).concat(['star', 'flowerC'].map(k => ({ id: 'side:' + k, n: FA.SIDE[k].n, pic: FA.SIDE[k].ic }))) : FD.map(f => f.id === 'dish' ? Object.assign({ s: 2.6 }, f) : f).concat(['egg', 'parsley', 'tomS', 'lemonS', 'rice', 'seaweed', 'cheese', 'star', 'flowerC'].map(k => ({ id: 'side:' + k, n: FA.SIDE[k].n, pic: FA.SIDE[k].ic, s: k === 'egg' ? 1.2 : .8 })));
      G.innerHTML = L.map((f, k) => cell(f.pic, f.n, k)).join(''); $$('.fplc', G).forEach(b => { const f = L[+b.dataset.k]; let g = null, x0, y0, sl; drag(b, { down: (x, y) => { x0 = x; y0 = y; sl = G.scrollTop; g = null; }, move: (x, y) => { if (!g) { if (Math.abs(y - y0) > 12 && Math.abs(y - y0) > Math.abs(x - x0) * 1.2 && x > 680) { G.scrollTop = sl - (y - y0); return; } if (x0 - x < 14) return; const w = 84 * (f.s || 1) * K; g = el(`<div class="fly" style="width:${w}px;height:${w}px">${f.pic}</div>`, e); g.w = w; g.style.zIndex = 990; } mv(g, x - g.w / 2, y - g.w / 2); }, up: (x, y, m) => { if (g) { g.remove(); if (x < 690) add(f, X(x), Y(y)); } else if (m < 14) add(f, f.id === 'dish' ? 200 : 110 + rnd(180), f.id === 'dish' ? 150 : 90 + rnd(130)); } }); });
    }
    $$('.pltb .bt', e).forEach((b, k) => tap(b, () => { SND.pop(); tab = k; pick(null); draw(); if (k === 2 && !e.h) { e.h = 1; hint(e, 330, 380, 'side'); } })); const Z = $$('.plz .bt', e); tap($('.bk', e), () => { SND.pop(); end(null); });
    tap(Z[0], () => { SND.pop(); const q = hist.pop(); if (!q) return; if (q.p) { R.sauce = R.sauce.filter(s => s !== q); q.d.remove(); } else del(q); });
    tap(Z[1], async () => { if (!R.items.length) { SND.no(); toast('盤子還空空的，先放一樣食物吧！'); return; } pick(null); const sv = FA.platePic(R), tags = plateTags(R), fl = put(e, 'flsh', 0, 0, 1024, 768, ''); SND.snip(); fl.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420 }); const ph = put(e, 'phc', 232, 120, 560, 480, sv); ph.animate([{ transform: 'scale(1.5) rotate(4deg)', opacity: 0 }, { transform: 'rotate(-3deg)', opacity: 1 }], { duration: 380, fill: 'forwards' }); await wait(1300); end({ items: R.items.map(i => ({ id: i.id, x: +(i.x / 400).toFixed(3), y: +(i.y / 300).toFixed(3), s: +i.s.toFixed(2), r: i.r })), plate: R.plate, sauce: R.sauce.map(s => ({ c: s.c, p: s.p })), svg: sv, pic: sv, tags }); });
    drawP(); draw(); const m = FD.find(f => f.id === 'dish'); if (m) { add(Object.assign({ s: 2.6 }, m), 200, 150); pick(null); } hint(e, 780, 330, 'drgl'); return e;
  } };

  /* ---------- 請誰吃:反應看擺法、口味、切法、有沒有特別的形狀 ---------- */
  const LIKE = { rabbit: ['radish', 'cabbage'], otter: ['egg', 'mush'], bear: ['sweet', 'corn'], pangolin: ['mush', 'pumpkin'], owl: ['pork', 'egg'], cat: ['pork', 'milk'], granny: ['radish', 'milk'], bun: ['apple', 'corn'], squirrel: ['corn', 'apple'], frog: ['tomato', 'scallion'], dog: ['pork', 'sweet'], eel: ['corn', 'egg'] };
  const TAG = { face: ['看起來像一張臉，它在對我笑！', '這個盤子有表情耶！'], tidy: ['左邊和右邊一樣，好整齊！'], lots: ['滿滿一大盤，看了就開心！'], few: ['擺得很簡單，好像高級餐廳。'], flag: ['有插旗子，像在開派對！'], sauce: ['醬汁畫得真好看，害我捨不得吃完。', '這條醬汁是你畫的嗎？好厲害！'] };
  const BITE = { dish: ['啊——好吃！', '再來一口！', '熱熱的，好香！'], flag: ['旗子不能吃，我要留下來當紀念！'], egg: ['蛋黃軟軟的！'], lemonS: ['好酸喔，眼睛都閉起來了！'], seaweed: ['沙沙脆脆的！'], star: ['我吃掉一顆星星了！'], flowerC: ['這朵花是甜的！'], cheese: ['起司拉得好長！'], rice: ['飯糰剛好一口！'], tomS: ['咬下去會噴汁！'], parsley: ['聞起來好香！'] };
  function linesOf(id, r, R, wid, wish) {
    const D = DISH[id], L = [], t = R.tags || {}, O = r.odd && r.odd.find(u => u.shape || u.face); Object.keys(TAG).forEach(k => { if (t[k]) L.push(pick1(TAG[k])); }); const A = L.length ? [pick1(L)] : ['看起來好好吃！'];
    const M = []; if (O) M.push(`咦，這是${oddName(O)}嗎？太可愛了！`); if (r.mix) M.push('這個顏色我第一次看到，好特別！'); if (r.sw && r.sw.length) M.push('裡面有漂亮的花紋，像一幅畫。'); if (r.br && Math.max(...r.br) > .74) M.push('外面香香脆脆的！'); else if (r.br && Math.max(...r.br) < .34) M.push('軟軟嫩嫩的，我喜歡。'); if (r.n >= 12) M.push('切得好細，好入口！'); else if (r.n && r.n <= 4) M.push('好大一塊，咬起來真過癮！'); if (r.dough && Math.max(...r.dough) - Math.min(...r.dough) > .5) M.push('形狀好有趣，每一邊都不一樣！');
    if (M.length) A.push(pick1(M)); const lk = (LIKE[wid] || []).filter(k => D.g[k]); if (wish) A.push(`這就是我一直想吃的${Estate.dishName(id)}！`); else if (lk.length) A.push(`裡面有我最愛的${ITEM[lk[0]].n}！`); return A;
  }
  function serveWho() {      // 花園鰻、想吃這道菜的客人、一位鄰居、牧場的動物
    const f = F(), an = Object.values(T.ranch || {}).find(v => Array.isArray(v) && v[0] && v[0].sp) || [], A = an.length ? pick1(an) : { sp: pick1(['pig', 'sheep', 'goat', 'chicken']) }, N = shuf(NIDS.filter(n => n !== f.guest.id)).slice(0, 1);
    return [{ id: 'eel', n: EEL_N[T.eel] }, ...[f.guest.id, ...N].map(n => ({ id: n, n: NPC[n].n })), { id: 'an', a: A, n: A.n || A.name || '小' + SPN[A.sp] }];
  }
  async function serve(id, r, R, ph) {
    const f = F(), D = DISH[id], L = serveWho(), pics = w => w.id === 'eel' ? eelPic(T.eel) : w.id === 'an' ? animal(w.a, { wear: T.wear[w.a.id] }) : npc(w.id, { wear: T.wear[w.id] });
    go('farm'); const k = await choose('做好了！要請誰吃？', L.map(w => ({ pic: `<div style="width:${w.id === 'an' ? 110 : w.id === 'eel' ? 62 : 80}px">${w.id === 'an' ? pics(w) : `<div style="height:110px">${pics(w)}</div>`}</div>`, t: w.n, sub: w.id === f.guest.id && f.guest.dish === id ? '一直想吃這道！' : '', off: w.id === 'an' && !D.pet ? '這道菜裡有蔥、肉或香菇，先不要給動物吃。' : '' })), { w: 984, h: 420 });
    if (k < 0) { ph.who = ''; save(); go('farm'); return; } const w = L[k], wish = w.id === f.guest.id && f.guest.dish === id; ph.who = w.n; save();
    const pose = (m, a) => w.id === 'eel' ? eelPic(T.eel, { mood: m === 'ok' ? '' : m === 'eat' ? 'eat' : 'happy' }) : w.id === 'an' ? pics(w) : npc(w.id, { mood: m === 'eat' ? 'happy' : m, arm: a || 'down', wear: T.wear[w.id] });
    const e = sub('srv', `請${w.n}吃${Estate.dishName(id)}`, `<div class="abs">${BG({ in: '<path d="M-10 500 Q512 470 1034 500 V778 H-10Z" fill="#9ccc7c" stroke="none"/>' })}</div><div class="eat ${w.id === 'an' ? 'an' : ''}">${pose('ok')}</div><div class="ftbl">${svg(1024, 260, '<path d="M40 70 H984 L1010 250 H14Z" fill="#fff"/><path d="M40 70 H984 L994 140 H30Z" fill="#f7b8b0"/><path d="M130 70 L122 140 M250 70 L246 140 M370 70 L368 140 M490 70 V140 M610 70 L612 140 M730 70 L734 140 M850 70 L858 140" stroke="#fff" stroke-width="14"/>', 4)}</div><div class="spl"></div>`), ea = $('.eat', e), sp = $('.spl', e); let I = R.items.map(i => Object.assign({}, i, { x: i.x * 400, y: i.y * 300 })), n = 0, busy = false;
    const PF = { dish: dishArt(id, r) }; const src = i => i.pic || PF[i.id] || (i.id.startsWith('side:') ? FA.SIDE[i.id.slice(5)].ic : i.id === 'flag' ? FA.FLAG('#ef6a50') : slicePic(r.odd.find(u => u.crop === i.id) || { crop: i.id })); I.forEach(i => { i.pic = src(i); });
    const draw = () => { sp.innerHTML = FA.platePic({ plate: R.plate, sauce: R.sauce, items: I }); }; draw(); tip(e, `拖一樣東西，餵${w.n}吃一口！`); hint(e, 512, 560, 'up');
    drag(sp, { down: (x, y) => { if (busy || !I.length) return false; const b = boxOf(sp), X = (x - b.x) / b.w * 400, Y = (y - b.y) / b.h * 300; const i = I.slice().sort((a, c) => Math.hypot(a.x - X, a.y - Y) / a.s - Math.hypot(c.x - X, c.y - Y) / c.s)[0]; sp.i = i; sp.g = el(`<div class="fly" style="width:130px;height:130px">${i.pic}</div>`, e); mv(sp.g, x - 65, y - 65); if (i.id !== 'dish') { I = I.filter(q => q !== i); draw(); } SND.pop(); }, move: (x, y) => { mv(sp.g, x - 65, y - 65); ea.classList.toggle('near', y < 440); },
      up: async (x, y) => { sp.g.remove(); ea.classList.remove('near'); const i = sp.i; if (y > 450) { if (i.id !== 'dish') { I.push(i); draw(); } return; } busy = true; n++; ea.innerHTML = pose('eat', 'cheek'); [0, .13, .26].forEach(a => noise(.07, a, .14, 1400)); hop(ea, 14); const key = i.id.replace('side:', ''), lk = (LIKE[w.id] || []).includes(i.id); tip(e, w.id === 'an' ? '嚼嚼嚼……牠把頭靠過來了！' : lk ? `是${ITEM[i.id].n}！我最喜歡的！` : pick1(BITE[key] || ['好吃！', '味道剛剛好！', '這個我也喜歡！'])); if (lk) puff(512, 260, ICN.heart, 6, 120); await wait(900); if (!e.isConnected) return; if (i.id === 'dish' && i.s > 1.4) { i.s *= .72; draw(); } else if (i.id === 'dish') { I = I.filter(q => q !== i); draw(); } busy = false; if (n >= 3 || !I.length) finish(); else ea.innerHTML = pose('happy'); } });
    async function finish() {
      busy = true; I = I.filter(i => i.id === 'flag'); draw(); tip(e); ea.innerHTML = pose('happy', 'up'); hop(ea, 50, 600); SND.ok(); puff(512, 300, ICN.heart, 10, 200); await wait(700); if (!e.isConnected) return; const W0 = w.id === 'an' ? null : { n: w.n, pic: `<div style="width:130px;height:190px">${pose('happy', 'cheek')}</div>` };
      if (w.id === 'an') { CRY[w.a.sp] && CRY[w.a.sp](1); await talk({ n: w.n, pic: `<div style="width:150px">${pics(w)}</div>` }, ['牠把盤子吃得乾乾淨淨，開心地轉了一圈。', '牠用頭輕輕頂你，好像在說謝謝。']); } else await talk(W0, linesOf(id, r, R, w.id, wish));
      if (wish || Math.random() < .3) { const g = wish ? pick1(['ribbon', 'button', 'bead', 'cloth', 's_myst']) : pick1(['flower', 'shell', 'cone', 'berry']); give(g, wish ? 2 : 1); if (w.id !== 'an') await talk(W0, `這是${ITEM[g].n}，送給你！`); else toast(`牠送你${ITEM[g].n}！`, 2400, ITEM[g].ic); fly(ITEM[g].ic, 512, 400, [900, 34]); if (wish) f.guest = newGuest(); }
      if (f.wish === id) f.wish = f.guest.dish !== id ? f.guest.dish : pick1(Object.keys(DISH).filter(q => q !== id)); save(); go('farm'); menu('下一次想做什麼？');
    }
  }

  // 立體田與原介面共用種子、照顧加成、收成結果及展示架。
  function meadowCare(i, action, done) {
    const p = F().plots[i];
    if (!p.crop || p[action]) return;
    const finish = () => { save(); done(action); };
    if (action === 'water') {
      p.water = 1;
      p.pk = SPOT(p.crop).map((_, j) => j);
      p.wet['11,5'] = 1;
      SND.water();
      finish();
    } else if (action === 'weed') {
      const w = p.weeds.find(q => !q.g);
      if (w) {
        w.g = 1;
        if (ITEM[w.l]) give(w.l);
      }
      p.weed = +p.weeds.every(q => q.g);
      SND.pull();
      finish();
    } else if (action === 'comp') {
      const apply = () => {
        p.heaps.push([512, 540]);
        p.comp = 1;
        SND.dig();
        finish();
      };
      if (p.hc) apply();
      else compost(r => {
        p.hc = r.c; p.hb = r.bits; p.to = r.to;
        apply();
      });
    }
  }
  const meadow = {
    name(i) {
      const p = F().plots[i];
      return Estate.plotName(i, p.crop ? cname(p.crop) + '田' : '田地 ' + (i + 1));
    },
    problem: p => TR[p.tr],
    seed(i, done) {
      seedWin(i, (j, crop, gene) => { if (sow(j, crop, gene)) { SND.dig(); done('sow'); } });
    },
    care: meadowCare,
    detail: care,
    harvest(i, done) {
      const p = F().plots[i];
      if (!ripe(p)) return;
      if (p.crop === 'myst') HV.myst(i, p, { back: done });
      else result(i, unitsOf(p), { back: done });
    }
  };
  PAGE.farm = { t: '農場', init, open, day, duckHelp, meadow, rules: { yieldOf, unitsOf, kernels, giftsOf, missing, stageOf, ripe, nearOf, planted, isOdd, lookOf, sow, DISH, NEED } };
})();
