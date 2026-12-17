'use strict';
/* ===== 小鎮改版(C 階段):頁籤框架、開心農場(四種田地、麻雀與稻草人)、雜貨舖、銀行入口、食材重新分類 =====
   接在 ranch.js、japan2.js 後面。牧場、漁港、加工坊在後面的批次接進 TOWN_TABS / TOWN_FN。 */

/* ---------- 食材重新分類:海帶、海草、海鮮不再算農場或牧場的東西,改歸「海」(漁港處理) ---------- */
const SEAFOOD = '海帶 海草 蝦 小蝦 魷魚 活魚 虱目魚 小魚 蚵仔 淡菜 鰻魚 河豚 鮭魚 鯛魚 螃蟹 章魚 海膽 干貝 鰹魚 秋刀魚 鮪魚'.split(' ');
SEAFOOD.forEach(k => { KIND[k] = 'sea';[PLANTS, ANIMALS].forEach(a => { const i = a.indexOf(k); if (i >= 0) a.splice(i, 1); }); });

/* ---------- 小鎮頁籤 ---------- */
const TOWN_TABS = [['farm', '🌾 農場'], ['ranch', '🐄 牧場'], ['factory', '🏭 工廠'], ['shop', '🏪 雜貨舖'], ['bank', '🏦 銀行']];
const TOWN_FN = { farm: () => farm2(), ranch: () => ranch(), factory: () => factory(), shop: () => shopScreen(), bank: () => bankScreen() };
// 頁籤列:第二排一排(flex),右上角留給「返回」、下面是「說明」;開注音變寬就縮字到一排放得下。底框圖(ui-pill-badge)載入成功才換上
let PILL_OK = 0;
town = function (tab = 'farm') {
  TOWN_FN[tab]();
  const sc = stage.firstChild, cur = tab === 'wool' ? 'factory' : tab;
  const bar = sc.appendChild(Object.assign(document.createElement('div'), { className: 'ttabs' + (PILL_OK ? ' img' : '') }));
  TOWN_TABS.forEach(([k, l]) => bar.appendChild(btn(ZY_ON ? l.replace(/^\S+\s+/u, '') : l, 0, 0, () => town(k), k === cur ? 'go' : '')));   // 開注音字變很寬:頁籤不放圖示
  const shrink = () => { for (let fs = parseFloat(bar.style.fontSize) || 20; fs > 15 && bar.scrollWidth > bar.clientWidth; fs--) bar.style.fontSize = (fs - 1) + 'px'; };
  if (!PILL_OK) upg('ui/ui-pill-badge.png', () => { PILL_OK = 1; bar.classList.add('img'); shrink(); });   // 換上底框內距變大,再縮一次
  shrink();
  const t = sc.querySelector('.title'); if (t) t.remove();   // 頁籤已經標出在哪裡,標題拿掉才不會擠
  // 上方的說明欄收起來,改成「說明」鈕:點了在鈕下方跳出小對話框,點任何地方就關掉(透明的一層接住這一下,不會點到底下的東西)
  const info = sc.querySelector(':scope>.say');
  if (info) {
    info.style.display = 'none';
    const ib = put(sc, btn('❓ 說明', 0, 64, () => {
      const x = sc.appendChild(Object.assign(document.createElement('div'), { style: 'position:absolute;inset:0;z-index:20', onclick: () => x.remove() }));
      x.appendChild(Object.assign(document.createElement('div'), { className: 'say tinfo', innerHTML: info.innerHTML }));
    }, 'bk'));
    ib.style.left = 'auto'; ib.style.right = '14px';
  }
};

/* ---------- 開心農場:水田、菜園、果園、茶園,作物只能種在對的田;麻雀來偷吃,稻草人幫忙 ---------- */
const ZONES = [
  { id: 'paddy', n: '水田', ic: '🌾', g: 'background:#8fc9d9;border:6px solid #4f93aa;', why: '水稻喜歡泡在水裡,所以要種在有水的水田' },
  { id: 'veg', n: '菜園', ic: '🥬', g: 'background:#a8743c;border:6px solid #8a5a2a;', why: '蔬菜、根莖和豆麥雜糧,要種在鬆鬆軟軟的菜園泥土裡' },
  { id: 'orch', n: '果園', ic: '🍎', g: 'background:#7fc25a;border:6px solid #4d8a2e;', why: '果樹要慢慢長大才會結果,要種在寬敞的果園' },
  { id: 'tea', n: '茶園', ic: '🍵', g: 'background:#4f8f4a;border:6px solid #2f6a30;', why: '茶樹喜歡涼涼、有霧的山坡,所以種在茶園' }
];
const ZONE_SET = { paddy: '稻米 糯米', orch: '蘋果 芒果 芭樂 鳳梨 椰子 釋迦 水蜜桃 烏梅 柚子 蜜柑 草莓 蜜瓜 柿子 栗子', tea: '茶葉 咖啡豆 桂花' };
const ZONE_OF = {};
Object.keys(ZONE_SET).forEach(z => ZONE_SET[z].split(' ').forEach(k => ZONE_OF[k] = z));
const zoneOf = k => ZONE_OF[k] || 'veg';
const SCARECROW = `<svg viewBox="0 0 40 64" width="44" height="70"><path d="M20 24V62M3 34H37" stroke="#8a5a2a" stroke-width="3.5" stroke-linecap="round"/><circle cx="20" cy="17" r="8" fill="#f6dfaa" stroke="#8a5a2a" stroke-width="2"/><path d="M7 13H33L26 3H14Z" fill="#c8923a" stroke="#8a5a2a" stroke-width="1.6"/><circle cx="17" cy="17" r="1.4" fill="#333"/><circle cx="23" cy="17" r="1.4" fill="#333"/><path d="M13 36L20 28L27 36L25 52H15Z" fill="#e5473f" stroke="#8a5a2a" stroke-width="1.6"/></svg>`;
const FARM_IMG = { 'f-ban': 'ui/ui-banner.png', 'f-sign': 'ui/ui-wood-sign.png', 'f-pill': 'ui/ui-pill-badge.png', 'fp-paddy': 'town/farm/plot-water.png', 'fp-veg': 'town/farm/plot-veggie.png', 'fp-orch': 'town/farm/plot-fruit.png', 'fp-tea': 'town/farm/plot-tea.png' }, FARM_OK = {};
// 開機後先把常用的背景、家具、農場與睡覺的圖載好,第一次進去也不會先閃出程式畫的備援
const PRELOAD = () => [...Object.values(ROOMS).map(r => r.bg), ...Object.values(FURN).flat().map(f => 'home/' + f[0] + '.png'), 'home/sand_burrow.png', 'backgrounds/bg-night-farm.png', ...Object.values(FARM_IMG), ...BED_ON.map(f => 'home/bedroom/' + f), 'home/bedroom/room_day.jpg', ...BATH_ON.map(f => BATH_DIR + f), BATH_DIR + 'room_night.jpg', ...['morning', 'day', 'dusk', 'night'].map(p => 'backgrounds/home_' + p + '.jpg'), ...['a_base', 'a_pajama', 'b_base', 'b_pajama'].map(k => 'eels/eel_' + k + '.png')];
setTimeout(() => PRELOAD().forEach(p => upg(p, () => { })), 1500);
// 第一次打開(或剛改版)時,接手前載過的圖沒進離線快取:service worker 接手後用 fetch 再要一次(用 new Image() 會直接拿記憶體裡的,不經過它)
if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('controllerchange', () => new Set(PRELOAD().map(p => new URL('img/' + p, location.href).href).concat(performance.getEntriesByType('resource').map(e => e.name).filter(u => u.includes('/img/')))).forEach(u => fetch(u).catch(() => { })), { once: true });
const SPARROW_SAY ='麻雀愛吃穀物和種子,會偷吃田裡的作物。點牠把牠趕走,也可以請稻草人來幫忙';

function farm2() {
  const C = GROW.farm, e = S.eels[S.active], key = S.active === 'a' ? 'eelA' : 'eelB';
  let first = false;
  if (!S.farm) { S.farm = { plots: Array(8).fill(null) }; Object.keys(C.first).forEach(k => invAdd(k, C.first[k])); first = true; }
  const data = S.farm;
  while (data.plots.length < 8) data.plots.push(null);   // 舊存檔只有 6 格,補成 8 格
  if (!data.sc) { data.sc = {}; data.scN = data.scN == null ? 1 : data.scN; save(); }   // 稻草人:放著的田、手上還有幾個(第一次送 1 個)
  const ivl = () => C.base * waitMul(C.skill), now = () => Date.now();
  const pc = skLv(C.skill) ? `<div>🏅 ${zh(C.skill + '讓等待縮短了')}<b class="fpct">${pct(skLv(C.skill))}%</b></div>` : '';
  const sc = screen(C.sky, `<div class="say fban${ZY_ON ? ' zy1' : ''}"><div>${zh(C.hint)}</div>${pc}</div>
    <div id="plots" class="fgrid"></div><div id="sps"></div>
    <div class="eelw wiggle" style="left:900px;top:200px;width:116px;height:200px;overflow:hidden;-webkit-mask-image:linear-gradient(#000 70%,transparent);mask-image:linear-gradient(#000 70%,transparent)">${eelSVG(S.active, e.outfit, 116)}</div>`, 'backgrounds/bg-night-farm.png');
  // 夜晚農場背景、公告橫幅、四種田地、木牌、稻草人底框:圖載入成功才在 sc 加 class 換上(CSS),沒圖時是原本的色塊
  Object.entries(FARM_IMG).forEach(([c, p]) => FARM_OK[c] ? sc.classList.add(c) : upg(p, () => { FARM_OK[c] = 1; sc.classList.add(c); }));
  const box = sc.querySelector('#plots'), PX = [14, 236, 459, 681], PY = [198, 382];   // 各田左上角(麻雀用);和 style.css #plots 的格線一致
  function view(p, i) {
    const Z = ZONES[i % 4];
    let top = '', label = '', sub = '🌱 ' + zh('種東西'), st = '';
    if (p) {
      const wait = ivl() - (now() - p.last), thirsty = p.w < C.stages && wait <= 0;
      top = growArt('farm', p.k, p.w >= C.stages ? 3 : p.w, 58); label = `<div class="pname">${zh(p.k)}</div>`;
      if (p.w >= C.stages) { sub = '🎉 ' + zh('點我收成'); st = ' ready'; }
      else sub = thirsty ? C.actIcon + ' ' + zh('點我' + C.act) : `⏳ <span class="cd" data-end="${p.last + ivl()}"></span>`;   // 倒數的字由 render 另外填,格子本身不用每秒重建
      if (thirsty) st = ' thirsty';
    }
    return `<div class="plot z-${Z.id}${st}" data-i="${i}" style="grid-area:${1 + (i >> 2)}/${1 + i % 4}"><div class="pell" style="${Z.g}"></div><img class="pimg" src="img/${FARM_IMG['fp-' + Z.id]}" alt="">
      <div class="pcrop">${top}</div>${label}<div class="pbtn">${sub}</div></div>`;
  }
  function zoneBar() {
    return ZONES.flatMap((Z, zi) => [`<div class="fsign" style="grid-area:3/${zi + 1}">${zh(Z.n)}</div>`,
      `<div class="scz${data.sc[Z.id] ? ' on' : data.scN ? '' : ' off'}" data-z="${Z.id}" style="grid-area:4/${zi + 1}">${data.sc[Z.id] ? SCARECROW : '🧑‍🌾 ' + zh('稻草人') + (data.scN ? ' x' + data.scN : '')}</div>`]);
  }
  // 只換掉內容有變的格子:木牌、稻草人、長大中的田不再每秒整片重建(iPad 上會一直閃);倒數只改 .cd 的字
  function render() {
    const h = data.plots.map(view).concat(zoneBar());
    if (box.children.length !== h.length) { box.innerHTML = h.join(''); [...box.children].forEach((c, i) => { c._h = h[i]; }); }
    else h.forEach((x, i) => { const c = box.children[i]; if (c._h !== x) { c.outerHTML = x; box.children[i]._h = x; } });
    box.querySelectorAll('.cd').forEach(s => { s.textContent = mmss(s.dataset.end - now()); });
  }
  function picker(i) {
    const Z = ZONES[i % 4], sd = S.seed || {}, items = [...new Set(Object.keys(S.inv).concat(Object.keys(sd)))].filter(k => ((S.inv[k] || 0) > 0 || (sd[k] || 0) > 0) && C.ok(k));      // 市場買的種子(S.seed)也能種
    const rows = items.map(k => { const okz = zoneOf(k) === Z.id; return `<div class="row"><span style="font-size:40px">${ico(k)}</span>${zh(k)}${(S.inv[k] || 0) > 0 ? ' x' + S.inv[k] : ''}${(sd[k] || 0) > 0 ? ' 🌱' + zh('種子') + ' x' + sd[k] : ''}${okz ? `<button class="btn" data-k="${k}">${zh('種')}</button>` : `<button class="btn" data-w="${k}" style="opacity:.5">${zh('要種在' + ZONES.find(z => z.id === zoneOf(k)).n)}</button>`}</div>`; }).join('');
    const o = overlay('種什麼?', `<div style="margin-bottom:8px">${Z.ic} ${zh('這是' + Z.n + ':' + Z.why)}</div>` + (rows || `<div>${zh(C.empty)}</div>`));
    o.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { const Z2 = ZONES.find(z => z.id === zoneOf(b.dataset.w)); SND.soft(); say(b.dataset.w + '要種在' + Z2.n + '。' + Z2.why, 'guide'); });
    o.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      const k = b.dataset.k; if (!(S.inv[k] > 0 || (S.seed && S.seed[k] > 0)) || data.plots[i]) return;
      if (S.seed && S.seed[k] > 0) S.seed[k]--; else invAdd(k, -1); data.plots[i] = { k, w: 0, last: now() - ivl(), t: now() }; save(); SND.pop(); o.remove(); render();
      toast(C.start(k)); say(C.startSay(k), key);
    });
  }
  box.onclick = ev => {
    const z = ev.target.closest('.scz');
    if (z) {   // 放稻草人 / 收起來
      const id = z.dataset.z, Z = ZONES.find(q => q.id === id);
      if (data.sc[id]) { delete data.sc[id]; data.scN++; toast('稻草人收起來了'); }
      else if (data.scN > 0) { data.sc[id] = 1; data.scN--; toast('稻草人站在' + Z.n + '守著!'); say('稻草人站在' + Z.n + ',麻雀不敢來了', key); }
      else { toast('沒有稻草人了,到雜貨舖買一個'); say('沒有稻草人了,可以到雜貨舖買', key); }
      save(); SND.pop(); render(); return;
    }
    const el = ev.target.closest('.plot'); if (!el) return; const i = +el.dataset.i, p = data.plots[i];
    if (!p) { picker(i); return; }
    if (p.w >= C.stages) {
      const n = 3 + (Math.random() < .25 ? 1 : 0);
      invAdd(p.k, n); data.plots[i] = null; add(e, 'mood', 3); save(); SND.ok(); render();
      toast(`收成了!得到 ${n} 個${p.k}`, 2200); say(`收成了,得到${n}個${p.k}`, key); return;
    }
    const wait = ivl() - (now() - p.last);
    if (wait > 0) { SND.soft(); toast(C.tired + mmss(wait) + ' 後再來'); return; }
    p.w++; p.last = now(); save(); SND.pop(); tone(900, .1, 'sine', .08); render();
    if (p.w >= C.stages) { SND.ok(); toast(C.grown(p.k), 2000); say(C.grownSay(p.k), key); } else { toast(C.done); say(C.doneSay, key); }
  };
  /* 麻雀:偶爾飛到正在長的作物上。沒有稻草人的田:點牠趕走,放著不管 10 秒會偷吃一點(長大多等 30 秒,不會損失作物);有稻草人的田:自己嚇跑 */
  let sp = null;
  const spLayer = sc.querySelector('#sps');
  function sparrowGo(ok) {
    if (!sp) return; const s = sp; sp = null; clearTimeout(s.t);
    s.el.style.transition = 'transform .8s ease-in,opacity .8s'; s.el.style.transform = 'translate(260px,-220px) scale(.6)'; s.el.style.opacity = 0; setTimeout(() => s.el.remove(), 850);
    if (ok === 'shoo') { SND.ok(); toast('趕走麻雀了!'); }
  }
  function sparrowTick() {
    if (sp || Math.random() > .05) return;
    const live = data.plots.map((p, i) => p && p.w < C.stages ? i : -1).filter(i => i >= 0);
    if (!live.length) return;
    const i = rand(live), Z = ZONES[i % 4], guarded = !!data.sc[Z.id];
    const el = document.createElement('div'); el.textContent = '🐦';
    el.style.cssText = `position:absolute;left:${PX[i % 4] + 74}px;top:${PY[Math.floor(i / 4)] - 6}px;font-size:60px;cursor:pointer;z-index:5;transition:transform .5s;transform:translate(180px,-120px)`;
    spLayer.appendChild(el); requestAnimationFrame(() => requestAnimationFrame(() => el.style.transform = 'none'));
    sp = { el, i, t: 0 };
    if (!data.spSeen) { data.spSeen = 1; save(); say(SPARROW_SAY, 'guide'); }
    if (guarded) { sp.t = setTimeout(() => { toast('稻草人把麻雀嚇跑了!'); sparrowGo(); }, 2200); }
    else {
      el.onpointerdown = () => sparrowGo('shoo');
      sp.t = setTimeout(() => { const p = data.plots[i]; if (p) { p.last += 30000; save(); } toast('麻雀偷吃了一點,要多等一下'); SND.soft(); sparrowGo(); render(); }, 10000);
    }
  }
  backBtn(sc, () => home());
  render();
  const iv = setInterval(() => { render(); sparrowTick(); }, 1000);
  cleanup = () => { clearInterval(iv); if (sp) clearTimeout(sp.t); };
  say(first ? C.firstSay : C.welcome, key);
}
farm = function () { farm2(); };

/* ---------- 雜貨舖:賣清潔用品、衛浴用品、玩具、家具與裝飾,也收多出來的食材;買前先想「需要還是想要」 ---------- */
const SHOP = [
  { id: 'sh_bear', ic: '🧸', n: '玩具熊', cat: '玩具', p: 25, w: 'in', k: '毛絨玩具軟軟的,抱著很舒服。' },
  { id: 'sh_ball', ic: '⚽', n: '皮球', cat: '玩具', p: 20, w: 'in', k: '球會滾動,是因為圓形的沒有角。' },
  { id: 'sh_blocks', ic: '🧩', n: '拼圖', cat: '玩具', p: 30, w: 'in', k: '拼圖要一片一片找出對的位置。' },
  { id: 'sh_sofa', ic: '🛋️', n: '沙發', cat: '家具', p: 70, w: 'in', k: '沙發坐起來軟軟的,可以休息看書。' },
  { id: 'sh_chair', ic: '🪑', n: '小椅子', cat: '家具', p: 40, w: 'in', k: '椅子讓我們坐下來休息。' },
  { id: 'sh_mirror', ic: '🪞', n: '鏡子', cat: '家具', p: 45, w: 'in', k: '鏡子會把光反射回來,所以看得到自己。' },
  { id: 'sh_chime', ic: '🎐', n: '風鈴', cat: '裝飾', p: 30, w: 'in', k: '風一吹,風鈴就叮叮噹噹響。' },
  { id: 'sh_lamp', ic: '💡', n: '檯燈', cat: '裝飾', p: 35, w: 'in', k: '晚上看書有檯燈,眼睛比較不累。' },
  { id: 'sh_vase', ic: '🏺', n: '花瓶', cat: '裝飾', p: 30, w: 'in', k: '花瓶可以插花,讓房間香香的。' },
  { id: 'sh_tank', ic: '🐠', n: '小魚缸', cat: '裝飾', p: 50, w: 'both', k: '養魚要記得換水和餵飼料。' },
  { id: 'sh_soap', ic: '🧼', n: '肥皂', cat: '衛浴', p: 15, w: 'in', k: '用肥皂洗手,可以把細菌洗掉。' },
  { id: 'sh_tub', ic: '🛁', n: '小浴缸', cat: '衛浴', p: 70, w: 'in', k: '泡澡會讓身體暖暖的。' },
  { id: 'sh_pail', ic: '🪣', n: '水桶', cat: '清潔', p: 20, w: 'in', k: '水桶可以裝水,打掃時很好用。' },
  { id: 'broom', ic: '🧹', n: '好掃把', cat: '清潔', p: 40, tool: 1, k: '有了好掃把,打掃時髒污的地方少打一下就乾淨了。' },
  { id: 'scarecrow', ic: '🧑‍🌾', n: '稻草人', cat: '農場', p: 30, many: 1, k: '稻草人站在田裡,能嚇跑偷吃的麻雀。(到農場放進田裡)' }
];
const shopOwn = () => ((S.shop = S.shop || {}).own = S.shop.own || {});
const hasShop = id => (shopOwn()[id] || 0) > 0;
function shopSync() { SHOP.forEach(it => { if (it.w && hasShop(it.id) && !DECOR.some(d => d.id === it.id)) DECOR.push({ id: it.id, ic: it.ic, n: it.n, w: it.w, k: it.k }); }); }
const _pd = placeDecor; placeDecor = function (sc, room, edit) { shopSync(); return _pd(sc, room, edit); };
const SELL_P = { plant: 2, animal: 3, sea: 3, made: 5 }, SELL_NAME = {};   // SELL_NAME:個別食材的價錢(牧場的蛋、奶、肉會補進來)
const sellPrice = k => SELL_NAME[k] || SELL_P[KIND[k]] || 0;
const NEED_WANT = '想一想:這是「需要」還是「想要」?口袋的錢要慢慢存,買了就不能退喔。';

function shopScreen() {
  const key = S.active === 'a' ? 'eelA' : 'eelB';
  const sc = screen('bg-map', `<div style="position:absolute;left:0;top:0;width:100%;height:100%;background:linear-gradient(#ffe9b8,#fff4d6 60%,#e6c98a)"></div>
    <div class="say" style="left:20px;top:92px;font-size:22px;padding:0 16px;width:830px;box-sizing:border-box">${zh('歡迎光臨雜貨舖!想買東西,或賣掉多出來的食材?')}</div>
    <div style="position:absolute;left:60px;top:200px;font-size:230px;line-height:1">🏪</div>
    <div id="shw" style="position:absolute;left:380px;top:230px;font-size:34px;color:#6b4a1a">${zh('口袋裡有')} ${money(wallet().twd, 'twd')}</div>`);
  put(sc, btn('🛒 買東西', 380, 320, () => shopBuy(), 'go', 260));
  put(sc, btn('💰 賣食材', 380, 420, () => shopSell(), '', 260));
  backBtn(sc, () => home());
  say('歡迎光臨雜貨舖!', key);
}
function shopWallet() { const w = document.getElementById('shw'); if (w) w.innerHTML = zh('口袋裡有') + ' ' + money(wallet().twd, 'twd'); }
function shopBuy(cat = '全部') {
  const LIST = SHOP.filter(i => DIRT_ON || i.cat !== '清潔');   // 打掃關閉時,清潔用品先下架(已買的照樣保留)
  const cats = ['全部', ...new Set(LIST.map(i => i.cat))];
  const o = overlay('🛒 買東西', `<div id="shc" style="margin-bottom:8px"></div><div id="shr"></div>`);
  function draw() {
    o.querySelector('#shc').innerHTML = cats.map(c => `<button class="btn" data-c="${c}" style="position:static;margin:0 6px 6px 0;font-size:20px;padding:2px 12px;${c === cat ? 'background:#ffd54f' : ''}">${zh(c)}</button>`).join('');
    o.querySelector('#shr').innerHTML = LIST.filter(i => cat === '全部' || i.cat === cat).map(i => {
      const have = shopOwn()[i.id] || 0, done = i.tool && have;
      return `<div class="row"><span style="font-size:40px">${i.ic}</span><div style="flex:1;min-width:0">${zh(i.n)} <small style="color:#8a6a2a">${zh(i.cat)}</small><br><small>${zh(i.k)}</small></div>${have && !i.tool ? `<small>${zh('有 ' + have)}</small>` : ''}<button class="btn" data-b="${i.id}" ${done ? 'disabled style="opacity:.4"' : ''}>${done ? zh('有了') : zh(i.p + ' 元')}</button></div>`;
    }).join('');
    o.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { cat = b.dataset.c; SND.pop(); draw(); });
    o.querySelectorAll('[data-b]').forEach(b => b.onclick = () => confirmBuy(SHOP.find(x => x.id === b.dataset.b)));
  }
  function confirmBuy(i) {
    const c = overlay('要買「' + i.n + '」嗎?', `<div style="font-size:70px;text-align:center">${i.ic}</div><div style="text-align:center">${zh(i.n + ',' + i.p + ' 元')}</div><div style="margin-top:10px">${zh(NEED_WANT)}</div><div style="margin-top:6px;color:#8a6a2a">${zh('口袋裡有 ' + wallet().twd + ' 元')}</div>`, null, '再想想');
    say(NEED_WANT, 'guide');
    const y = btn('買!', 0, 0, () => {
      if (!spend(i.p)) { SND.soft(); toast('錢不夠喔,再存一存'); say('錢不夠,再存一存吧', 'guide'); return; }
      shopOwn()[i.id] = (shopOwn()[i.id] || 0) + 1; if (i.id === 'scarecrow') { S.farm = S.farm || { plots: Array(8).fill(null) }; S.farm.scN = (S.farm.scN || 0) + 1; if (!S.farm.sc) S.farm.sc = {}; }
      shopSync(); save(); SND.ok(); toast('買了' + i.n + '!'); c.remove(); draw(); shopWallet();
      if (i.w) say(i.n + '買回家了,到「我的家」的佈置就能擺', 'guide');
    }, 'ok');
    c.querySelector('.pf').prepend(y);
  }
  draw();
}
function shopSell() {
  const o = overlay('💰 賣食材', `<div id="ssl"></div>`);
  say('多出來的食材可以賣錢,但是要留一些做料理喔', 'guide');
  function draw() {
    const ks = Object.keys(S.inv).filter(k => S.inv[k] > 0 && sellPrice(k) > 0);
    o.querySelector('#ssl').innerHTML = ks.length ? ks.map(k => `<div class="row"><span style="font-size:40px">${ico(k)}</span><div style="flex:1">${zh(k)} x${S.inv[k]} <small style="color:#8a6a2a">${zh('一個 ' + sellPrice(k) + ' 元')}</small></div><button class="btn" data-s="${k}" data-n="1">${zh('賣 1 個')}</button>${S.inv[k] > 1 ? `<button class="btn" data-s="${k}" data-n="${S.inv[k] - 1}">${zh('留 1 個,其他賣')}</button>` : ''}</div>`).join('') : `<div>${zh('沒有可以賣的食材,到農場、牧場收成吧!')}</div>`;
    o.querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
      const k = b.dataset.s, n = Math.min(+b.dataset.n, S.inv[k] || 0); if (n <= 0) return;
      invAdd(k, -n); if (!S.inv[k]) delete S.inv[k];
      const net = earn(n * sellPrice(k), 'twd', '賣' + k); save(); SND.ok(); toast(`賣了 ${n} 個${k},得到 ${n * sellPrice(k)} 元` + (net < n * sellPrice(k) ? '(先還銀行)' : '')); draw(); shopWallet();
    });
  }
  draw();
}

/* ---------- 銀行入口:進小鎮的銀行頁籤,打開銀行選單 ---------- */
function bankScreen() {
  const sc = screen('bg-map', `<div style="position:absolute;left:0;top:0;width:100%;height:100%;background:linear-gradient(#d6e4f0,#eef3f8 60%,#b8c2cf)"></div>
    <div class="say" style="left:20px;top:92px;font-size:22px;padding:0 16px;width:830px;box-sizing:border-box">${zh('銀行可以存錢、換日圓、借一點錢。')}</div>
    <div style="position:absolute;left:60px;top:200px;font-size:230px;line-height:1">🏦</div>`);
  put(sc, btn('🏦 進銀行', 380, 300, () => bankMenu(), 'go', 260));
  backBtn(sc, () => home());
}
