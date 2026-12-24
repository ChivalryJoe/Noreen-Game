'use strict';
/* 把小鎮各場景「程式畫的向量圖」變成繪本風:深棕線+水彩斑駁+紙張顆粒(濾鏡和 scene_art.js 同一套)。
   node tools/scene_paint.js                     全部重畫(約 1 分鐘)
   node tools/scene_paint.js -s 資料夾           另外存每個場景的總表(自己看,不要 commit)
   做法:用瀏覽器打開遊戲,把每個場景、每種狀態都擺出來(下面的 PLAN),收集畫面上的向量圖,一張一張畫好,一個場景接成一個檔 img/town/art/<場景>.bin,
   清單寫進 sceneart_map.js。代號照向量圖的內容算,所以改了哪張向量圖,重跑一次就會換成新的。兩個以上的場景都用到的圖和食材放在 base.bin。
   要有 playwright:NODE_PATH=$(npm root -g) node tools/scene_paint.js */
const fs = require('fs'), path = require('path'), http = require('http');
const { wash, mix, O } = require('./scene_art.js');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'img/town/art'), MAP = path.join(ROOT, 'sceneart_map.js');

/* ---------- 每個場景要擺出哪些樣子(在遊戲的頁面裡執行) ----------
   H(向量圖…) 直接擺出來收集;go(函式) 打開一個畫面等一下;SC = 場景 */
const PH = ['morning', 'day', 'dusk', 'night'];
const PLAN = {
  town: async ({ H, go, set, tap }) => {
    const T = townData();
    Object.keys(TM_BLD).forEach(b => [1, 2, 3].forEach(l => H(tmHouse(b, l)))); [0, 1].forEach(a => [0, 1].forEach(b => H(tmLot(a, b))));
    Object.keys(TM_DECO).concat(Object.keys(TM_SOUV)).forEach(id => { const t = tmToday(); (id === 'tree' ? [{ d: t }, { d: t - 1 }, { d: t - 5 }, { d: t - 5, p: gDay() }] : [{}]).forEach(d => H(tmDecoSVG(id, { id, ...d }, 80))); });
    for (const ph of ['morning', 'day', 'dusk', 'night']) { set({ ph }); await go(() => town()); await go(() => townMap('bay')); await go(() => bayGym()); await go(() => bayPark()); }
    set({ ph: 'day' });
    for (const lv of [1, 2, 3]) { ['gym', 'play', 'apt'].forEach(b => { T.b[b] = { lv }; }); await tap(() => bayGym()); await tap(() => bayPark()); await go(() => bayHome()); }
    await tap(() => town()); await tap(() => townMap('bay'));
  },
  ranch: async ({ H, go, set, tap }) => {
    Object.keys(SPS).forEach(sp => [{}, { m: 1 }, { f: 1 }, { b: 1, baby: 1 }, { shorn: 1 }, { baby: 1 }].forEach(o => { try { H(paDraw(sp, o)); } catch (e) { } }));
    for (const ph of ['morning', 'day', 'dusk', 'night']) { set({ ph }); H(...Object.keys(PENS).map(p => paBarn(p, ph))); await go(() => paRanch()); await go(() => paWalk()); }
    set({ ph: 'day' }); H(...PA_STRAW, ...['chicken', 'duck', 'turkey'].map(paEgg), ...Object.values(PA_ROOM).map(r => paInside(...r)));
    const R = R2(), mk = (sp, sx, x) => R.animals.push(Object.assign({ id: R.nid++, sp, sx, rev: 1, born: gd() - 60, love: 60, fed: gd() }, x)); Object.keys(SPS).forEach(sp => { mk(sp, 'f'); mk(sp, 'm'); mk(sp, 'f', { born: gd() }); }); save();
    await go(() => paRanch()); for (const p of Object.keys(PENS)) await tap(() => penScene(p));
    for (const [f, sp] of [['paEggs', 'chicken'], ['paEggs', 'duck'], ['paMilk', 'dairy'], ['paMilk', 'goat'], ['paShear', 'sheep']]) await go(() => window[f] ? window[f](R.animals.filter(a => a.sp === sp).slice(0, 2), [], () => { }) : eval(f)(R.animals.filter(a => a.sp === sp).slice(0, 2), [], () => { }));
    await tap(() => paRanch());
  },
  port: async ({ H, go, set, tap }) => {
    Object.keys(HB_CATCH).forEach(k => { H(`<svg viewBox="-66 -66 132 162" width="180" height="180">${HB_ART[k]}</svg>`); ['#cfe4f7', '#0b1c3c', '#14496a'].forEach(c => H(`<svg viewBox="-64 -64 128 128" width="128" height="128"><path d="${HB_SHADE[k]}" fill="${c}" opacity=".5"/></svg>`)); });
    for (const ph of ['morning', 'day', 'dusk', 'night']) for (const wx of ['sun', 'rain', 'ty', 'cold', 'hot']) { set({ ph, wx }); await go(() => port2()); }
    set({ ph: 'day', wx: 'sun' }); H(hbBoat(0), hbBoat(1), hbPan(0), hbPan(1), hbPan(2));
    for (let r = 0; r < 4; r++) { S.port.slots = Array.from({ length: 8 }, (_, i) => ({ id: i + 1, w: r, last: Date.now() - 1000 })); await go(() => port2()); S.port.slots.forEach(p => { p.last = 0; }); await tap(() => port2()); }
    for (const k of Object.keys(HB_TASK)) if (!/^f[a-z]+$/.test(k) || k === 'feed') for (const a of [[], ['fish'], ['shrimp'], [0, 0]]) await go(() => hbTask({ kind: k, title: '', say: '', arg: a }, () => { }));
    for (const ph of ['day', 'night']) { set({ ph }); S.port.boat = { back: Date.now() + 1e6, night: ph === 'night' }; await go(() => port2()); await go(() => hbTrip(), 700); }
  },
  factory: async ({ H, go, set, tap }) => {
    for (const ph of ['morning', 'day', 'dusk', 'night']) { set({ ph }); await go(() => factory()); }
    set({ ph: 'day' }); Object.keys(FACTORY).forEach(k => { const m = wkMake(k); m.st.forEach(t => m.c.concat(wkMix(m.c, .5)).forEach(c => H(wkPic(t, c)))); }); H(WK_YARN, WK_BOX(0), WK_BOX(1), ...WK_LAB.map((_, i) => wkLab(i)));
    const K = Object.keys(FACTORY); K.forEach(k => { S.factory.mk = S.factory.mk || {}; S.factory.mk[k] = 1; });
    S.factory.slots = [{ k: K[0], t: 1 }, { k: K[1], t: Date.now() }, null]; await tap(() => factory()); await tap(() => woolShop());
  },
  shop: async ({ H, go, set, tap }) => {
    for (const ph of ['morning', 'day', 'dusk', 'night']) { set({ ph }); await go(() => town('shop')); }
    set({ ph: 'day' }); WR_TILE.forEach((_, p) => [null, 0, 1, 2, 3, 4].forEach(r => { [84, 120, 210].forEach(w => H(wrBox(p, r, 'x', w))); }));
    await tap(() => town('shop')); await go(() => town('bank')); await go(() => bankMenu());
    for (let p = 0; p < WR_TILE.length; p++) { await go(() => hbTask({ kind: 'fold', title: '', say: '', arg: [p, [{ t: 'item', k: '蔥', n: 1 }]] }, () => { })); for (let r = 0; r < 5; r++) await go(() => hbTask({ kind: 'tie', title: '', say: '', arg: [p, r] }, () => { })); }
  },
  farm: async ({ H, go, set, tap }) => { for (const k of ['fmhunt', 'fmleak', 'fmbee', 'fmcomb']) for (const a of k === 'fmhunt' ? ['paddy', 'veg', 'orch', 'tea'] : ['南瓜']) await go(() => { town('farm'); fmTask({ isOn: () => 0 }, k, '', '', [a], () => { }); }); await tap(() => town('farm')); },
  misc: async ({ H, go, set, tap }) => {      // 小鎮以外:起始頁、主畫面、冒險、玩耍、小遊戲
    for (const ph of ['morning', 'day', 'dusk', 'night']) { set({ ph }); H(...['bg-home', 'bg-start', 'bg-map', 'bg-game'].map(sceneSVG)); }
    set({ ph: 'day' }); const L = Object.values(LOCS || {})[0];
    for (const f of [() => start(), () => pick(), () => home(), () => playMenu(), () => mgHall(), () => myHome()]) await tap(f);
    for (const g of Object.keys(GAMES).filter(k => !/^(guard|guardH|bridge)$/.test(k) && !GAME_OUT[k])) for (const n of [1, 4, 9, 15, 20]) await go(() => mgPlay(g, n), 120);
  },
  food: async ({ H }) => { [...new Set([...Object.keys(ING), ...Object.keys(DISHES), ...Object.keys(FACTORY), ...Object.values(RECIPES).map(r => r.n)])].forEach(k => { const h = String(ico(k)); if (h.startsWith('<svg')) H(`<span style="font-size:64px">${h}</span>`); }); }
};

/* ---------- 收集 ---------- */
const TY = { js: 'text/javascript', html: 'text/html', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', woff2: 'font/woff2', json: 'application/json' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (f === MAP || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(f === MAP ? 200 : 404, { 'content-type': 'text/javascript' }); return r.end(); } r.writeHead(200, { 'content-type': TY[path.extname(f).slice(1)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
async function collect(br, name, er, seed) {
  const pg = await (await br.newContext({ viewport: { width: 1024, height: 768 }, serviceWorkers: 'block' })).newPage(); pg.on('pageerror', e => er.push(name + ' ' + e.message));
  await pg.addInitScript(n => { Math.random = () => { n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }, seed);
  await pg.goto(`http://127.0.0.1:${srv.address().port}/`); await pg.waitForTimeout(300);
  await pg.evaluate(() => {
    const st = window.__st = { ph: 'day', wx: 'sun' }, w0 = weatherNow; window.R = {}; todPhase = () => st.ph; say = () => { }; Object.keys(SND).forEach(k => { if (typeof SND[k] === 'function') SND[k] = () => { }; });
    weatherNow = (...a) => Object.assign({}, w0(...a), { rain: st.wx === 'rain' || st.wx === 'ty', typhoon: st.wx === 'ty', cold: st.wx === 'cold', hot: st.wx === 'hot' });
    S = migrateSave({ name: 't', active: 'a', eels: { a: mkEel('橘橘'), b: mkEel('白白') }, ver: SAVE_VER, t: Date.now(), wallet: { twd: 9000, jpy: 0 } });
    const T = townData(); T.intro = 1; T.lv = 15; T.wood = 99; TM_FEST.forEach(f => { T.fest[f.id] = 'x'; }); Object.keys(TM_BLD).forEach(b => { T.b[b] = { lv: 1 }; }); tmRoll(T);
    window.SA_REC = (k, L, s, inh, defs, svg) => {
      const p = L[0].parentNode, g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); L.forEach(e => g.append(e.cloneNode(true))); p.append(g); let b, m; try { b = g.getBBox(); m = g.getScreenCTM(); } catch (e) { } g.remove(); if (!m || !(b.width || b.height)) return;
      const z = Math.hypot(m.a, m.b) || 0; if (!z || z < .05) return; const o = R[k]; if (o) { o.z = Math.max(o.z, Math.min(z, 3)); return; }
      const vb = p === svg && svg.viewBox.baseVal && svg.viewBox.baseVal.width ? svg.viewBox.baseVal : null, sw = Math.max(...[...(s + inh).matchAll(/stroke-width="([\d.]+)"/g)].map(x => +x[1]), 3) / 2 + 2; let x = b.x - sw, y = b.y - sw, X = b.x + b.width + sw, Y = b.y + b.height + sw;
      if (vb && getComputedStyle(svg).overflow !== 'visible') { x = Math.max(x, vb.x); y = Math.max(y, vb.y); X = Math.min(X, vb.x + vb.width); Y = Math.min(Y, vb.y + vb.height); }
      if (X - x < 1 || Y - y < 1) return; R[k] = { b: [x, y, X - x, Y - y].map(v => Math.round(v * 10) / 10), z: Math.min(z, 3), s, inh, defs };
    };
  });
  await pg.evaluate(async src => {
    const wait = n => new Promise(r => setTimeout(r, n)), clr = () => document.querySelectorAll('.overlay').forEach(o => o.remove());
    const box = document.createElement('div'); box.style.cssText = 'position:fixed;left:0;top:0;opacity:0;pointer-events:none'; document.body.append(box);
    const H = (...L) => L.forEach(h => { if (!h) return; box.innerHTML = h; saPaint(box); });
    const go = async (f, n = 70) => { try { f(); } catch (e) { console.error(String(e)); } await wait(n); saPaint(stage); clr(); }, Q = '.btn,[role=button],button,[data-t],[data-s],[data-care],[data-b],.plot';
    const tap = async f => { const keep = JSON.stringify(S); try { f(); } catch (e) { console.error(String(e)); return; } await wait(80); const n = Math.min(stage.querySelectorAll(Q).length, 36); for (let i = 0; i < n; i++) { S = JSON.parse(keep); try { f(); clr(); const e = stage.querySelectorAll(Q)[i]; if (e && !e.closest('.ttabs,.tlot') && !/返回|說明/.test(e.textContent)) e.click(); } catch (_) { } await wait(60); saPaint(stage); clr(); } S = JSON.parse(keep); };
    await eval('(' + src + ')')({ H, go, tap, set: o => Object.assign(window.__st, o) });
  }, PLAN[name].toString());
  const R = await pg.evaluate(() => window.R); await pg.close(); return R;
}

/* ---------- 上色 ---------- */
const soft = h => h === '#ffffff' ? h : mix(h, '#f0d2a0', .1), full = h => (h.length === 4 ? '#' + [...h.slice(1)].map(x => x + x).join('') : h).toLowerCase();
const num = k => [...k].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7);
function paint(k, o) {
  const [x, y, w, h] = o.b, W = w * o.z, Ht = h * o.z, bg = W > 560 && Ht > 200, u = (bg ? 1 : Math.min(W, Ht) < 60 ? .3 : W < 110 ? .38 : .5) / o.z; const hx = (/#[0-9a-f]{6}/i.exec(o.defs + o.s) || ['#ffffff'])[0], dark = [1, 3, 5].reduce((a, i) => a + parseInt(hx.slice(i, i + 2), 16), 0) < 330; let gs = '', n = 0; const G = {};      // 晚上的背景:水漬淡一點
  const col = s => s.replace(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g, m => { const c = full(m); return c === '#4a3826' ? O : c === '#33241a' ? '#4a2a18' : soft(c); });
  const grad = s => bg ? s : s.replace(/fill="(#[0-9a-f]{6})"/g, (m, c) => { if (c === O || c === '#4a2a18') return m; if (!G[c]) { G[c] = 'zz' + n++; gs += `<linearGradient id="${G[c]}" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="${mix(c, '#fffdf0', .3)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${mix(c, '#7a4522', .18)}"/></linearGradient>`; } return `fill="url(#${G[c]})"`; });
  const inh = grad(col(o.inh)), body = `<g ${inh}>${grad(col(o.s))}</g>`, px = bg ? 1.35 : Math.min(2, 1400 / Math.max(W, Ht)), f = wash(1, num(k), bg, !bg && W > 230, bg && dark ? .4 : .6);
  // 濾鏡的單位跟著畫面大小走,不管向量圖原本多大,紙紋都一樣細
  const filt = f.replace(/baseFrequency="([\d.]+)"/g, (m, v) => `baseFrequency="${(v / (bg ? u : u)).toFixed(5)}"`).replace(/scale="([\d.]+)"/, (m, v) => `scale="${(v * u * (bg ? 1 : .8)).toFixed(3)}"`).replace(/ x="[^"]*" y="[^"]*" width="[^"]*" height="[^"]*"/, ` filterUnits="userSpaceOnUse" x="${x - 4 * u}" y="${y - 4 * u}" width="${w + 8 * u}" height="${h + 8 * u}"`);
  return { bg, W: Math.max(2, Math.round(W * px)), H: Math.max(2, Math.round(Ht * px)), svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="none" width="${Math.max(2, Math.round(W * px))}" height="${Math.max(2, Math.round(Ht * px))}">${col(o.defs)}<defs>${gs}${filt}</defs>${bg ? body : ''}<g filter="url(#wc)">${body}</g></svg>` };
}
/* 按鈕和遊戲廳的扁平小圖(img/ui、img/games 的 svg)也加上水彩和紙紋,原檔不動;代號是 ui-名稱、games-名稱 */
async function flat(br) {
  const L = ['ui', 'games'].flatMap(d => fs.readdirSync(path.join(ROOT, 'img', d)).filter(f => f.endsWith('.svg')).map(f => [d + '-' + f.slice(0, -4), fs.readFileSync(path.join(ROOT, 'img', d, f), 'utf8')])), out = [];
  await Promise.all([0, 1, 2, 3].map(async i => { const pg = await br.newPage(); for (let j = i; j < L.length; j += 4) {
    const [k, t] = L[j], [x, y, w, h] = /viewBox="([^"]+)"/.exec(t)[1].split(/[ ,]+/).map(Number), z = 168 / Math.max(w, h), W = Math.round(w * z), H = Math.round(h * z), u = Math.max(w, h) / 256 * .8;
    const f = wash(1, num(k), false, false, .6).replace(/baseFrequency="([\d.]+)"/g, (m, v) => `baseFrequency="${(v / u).toFixed(5)}"`).replace(/scale="([\d.]+)"/, (m, v) => `scale="${(v * u * .8).toFixed(3)}"`).replace(/ x="[^"]*" y="[^"]*" width="[^"]*" height="[^"]*"/, ` filterUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}"`);
    const id = /filter id="(\w+)"/.exec(f)[1], svg = t.replace(/<svg[^>]*>/, m => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${W}" height="${H}"><defs>${f}</defs><g filter="url(#${id})">`).replace('</svg>', '</g></svg>');
    const d = await pg.evaluate(async ({ svg, W, H }) => { const im = new Image(); im.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); await im.decode(); const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(im, 0, 0, W, H); return c.toDataURL('image/webp', .86); }, { svg, W, H }); out.push([k, Buffer.from(d.split(',')[1], 'base64')]);
  } }));
  return out.sort((a, b) => a[0] < b[0] ? -1 : 1);
}
(async () => {
  const av = process.argv.slice(2), si = av.indexOf('-s'), sheet = si >= 0 ? av.splice(si, 2)[1] : '', names = Object.keys(PLAN), er = [];
  await new Promise(r => srv.listen(0, r)); const br = await require('playwright').chromium.launch(), t0 = Date.now();
  const got = {}; for (const seed of [1, 2]) await Promise.all(names.map(async n => { const R = await collect(br, n, er, seed); got[n] = got[n] || {}; Object.entries(R).forEach(([k, o]) => { if (got[n][k]) got[n][k].z = Math.max(got[n][k].z, o.z); else got[n][k] = o; }); }));      // 收兩輪(隨機的東西不一樣),合起來比較齊
  const cnt = {}, map = { base: {} }, jobs = [];
  names.forEach(n => Object.keys(got[n]).forEach(k => { cnt[k] = (cnt[k] || 0) + (n === 'food' ? 2 : 1); }));
  names.forEach(n => Object.entries(got[n]).forEach(([k, o]) => { if (Math.max(o.b[2], o.b[3]) * o.z < 11) return; const p = cnt[k] > 1 ? 'base' : n; if ((map[p] = map[p] || {})[k]) return; map[p][k] = o.b; jobs.push([p, k, o]); }));
  console.log('收集', ((Date.now() - t0) / 1000).toFixed(0), '秒,', jobs.length, '張'); const P0 = Object.keys(map), data = {};
  const size = {}, pics = {}; await Promise.all([0, 1, 2, 3].map(async i => { const pg = await br.newPage(); for (let j = i; j < jobs.length; j += 4) { const [n, k, o] = jobs[j], P = paint(k, o), d = await pg.evaluate(async ({ svg, W, H, q }) => { const im = new Image(); im.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); try { await im.decode(); } catch (e) { return ''; } const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(im, 0, 0, W, H); URL.revokeObjectURL(im.src); return c.toDataURL('image/webp', q); }, { ...P, q: P.bg ? .6 : .72 });
    if (!d) { er.push('畫不出來 ' + n + ' ' + k + ' ' + o.s.slice(0, 120)); delete map[n][k]; continue; } const b = Buffer.from(d.split(',')[1], 'base64'); data[k] = b; size[n] = (size[n] || 0) + b.length; (pics[n] = pics[n] || []).push([d, P.W, P.H]); } }));
  fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true }); P0.forEach(n => fs.writeFileSync(path.join(OUT, n + '.bin'), Buffer.concat(Object.keys(map[n]).map(k => data[k]))));
  const ID = path.join(ROOT, 'img/town/icons'), IL = fs.readdirSync(ID).filter(f => f.endsWith('.webp')).sort().map(f => [f.slice(0, -5), fs.readFileSync(path.join(ID, f))]).concat(await flat(br)); fs.writeFileSync(path.join(OUT, 'icons.bin'), Buffer.concat(IL.map(x => x[1])));      // 小圖示(scene_art.js 畫的)也打包在一起
  const ver = {}; [...P0, 'icons'].forEach(n => { ver[n] = require('crypto').createHash('md5').update(fs.readFileSync(path.join(OUT, n + '.bin'))).digest('hex').slice(0, 8); });
  fs.writeFileSync(MAP, `'use strict';\n/* tools/scene_paint.js 自動產生,不要手改。{ 場景: { 向量圖的代號: [x, y, 寬, 高, 檔案長度] } },圖照順序接在 img/town/art/<場景>.bin。icons 是小圖示:{ 代號: 檔案長度 }。SA_VER 是每一包內容的版本 */\nconst SA_VER = ${JSON.stringify(ver)};\nconst SA_MAP = {\n${P0.map(n => `  ${n}: {${Object.entries(map[n]).map(([k, b]) => `"${k}":[${b},${data[k].length}]`).join(',')}}`).join(',\n')},\n  icons: {${IL.map(([k, b]) => `"${k}":${b.length}`).join(',')}}\n};\n`);
  if (sheet) for (const n of P0) { const pg = await br.newPage({ viewport: { width: 1400, height: 900 } }); await pg.setContent(`<body style="margin:6px;background:#fdf6e0;display:flex;flex-wrap:wrap;gap:5px;align-items:center">${(pics[n] || []).map(([d, w, h]) => { const z = Math.min(1, 150 / Math.max(w, h)); return `<img src="${d}" width="${Math.round(w * z)}" height="${Math.round(h * z)}">`; }).join('')}`); await pg.waitForTimeout(300); await pg.screenshot({ path: path.join(sheet, 'paint_' + n + '.png'), fullPage: true }); }
  console.log(P0.map(n => `${n} ${Object.keys(map[n]).length} 張 ${Math.round((size[n] || 0) / 1024)}KB`).join(' | '), '共', ((Date.now() - t0) / 1000).toFixed(0), '秒'); if (er.length) console.log('注意', [...new Set(er)].slice(0, 12));
  await br.close(); srv.close();
})().catch(e => { console.log(e); process.exit(1); });
