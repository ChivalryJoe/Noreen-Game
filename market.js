'use strict';
/* ===== 市場跑腿算算看(E-11):媽媽給購物清單和錢,逛肉攤、魚攤、蛋攤、米糧乾貨攤、花卉種子攤。
   秤重算錢(台斤,一斤 600 公克)、買多打折比划算、拖硬幣鈔票付錢、檢查老闆找的錢對不對(有時候會找錯)。日本章在京都錦市場,用日圓。
   MK.IT 商品、MK.LV 15 關、MK.opt 這一行最少要花多少錢(給預算和驗證用)。
   shortcut: 硬幣鈔票是 CSS 畫的;之後有真實的錢的美術圖,換掉 MK.moneyEl 就好。遊戲裡的錢是這一關自己的,不會動到真正的錢包。 */
const MK = {};
// 商品:n 名字、e 圖示、st 攤位、u 單位(w 秤重:台灣每斤、日本每 100 公克;p 一個一個賣)、p 單價、box { n 幾個, p 整盒多少錢 }、bulk { min 公克, p 單價 }
MK.ST = {
  meat: ['肉攤', '🥩'], fish: ['魚攤', '🐟'], egg: ['蛋攤', '🥚'], grain: ['米糧乾貨攤', '🍚'], seed: ['花卉種子攤', '🌻'],
  jmeat: ['肉店', '🥩'], jfish: ['魚店', '🐟'], jegg: ['玉子店', '🥚'], jdry: ['漬物乾貨店', '🍵'], jflower: ['花店', '🌸']
};
MK.IT = {
  pork: { n: '豬五花', e: '🥓', st: 'meat', u: 'w', p: 180 }, chicken: { n: '雞胸肉', e: '🍗', st: 'meat', u: 'w', p: 120 }, beef: { n: '牛肉', e: '🥩', st: 'meat', u: 'w', p: 360 },
  milkfish: { n: '虱目魚', e: '🐟', st: 'fish', u: 'w', p: 120 }, mackerel: { n: '鯖魚', e: '🐠', st: 'fish', u: 'w', p: 96 }, shrimp: { n: '草蝦', e: '🦐', st: 'fish', u: 'w', p: 300 }, squid: { n: '小卷', e: '🦑', st: 'fish', u: 'w', p: 240 },
  egg: { n: '雞蛋', e: '🥚', st: 'egg', u: 'p', p: 8, box: { n: 10, p: 70 }, un: '顆' }, duck: { n: '鴨蛋', e: '🥚', st: 'egg', u: 'p', p: 12, un: '顆' }, salted: { n: '鹹鴨蛋', e: '🥚', st: 'egg', u: 'p', p: 15, un: '顆' },
  rice: { n: '白米', e: '🍚', st: 'grain', u: 'w', p: 36, bulk: { min: 1800, p: 28 } }, brown: { n: '糙米', e: '🌾', st: 'grain', u: 'w', p: 48 }, redbean: { n: '紅豆', e: '🫘', st: 'grain', u: 'w', p: 72 },
  peanut: { n: '花生', e: '🥜', st: 'grain', u: 'w', p: 96 }, mushroom: { n: '乾香菇', e: '🍄', st: 'grain', u: 'w', p: 480 },
  s_tomato: { n: '番茄種子', e: '🍅', st: 'seed', u: 'p', p: 30, un: '包', seed: '番茄' }, s_loofah: { n: '絲瓜種子', e: '🥒', st: 'seed', u: 'p', p: 25, un: '包', seed: '絲瓜' },
  s_spinach: { n: '菠菜種子', e: '🥬', st: 'seed', u: 'p', p: 20, un: '包', seed: '菠菜' }, s_chili: { n: '辣椒幼苗', e: '🌶️', st: 'seed', u: 'p', p: 40, un: '株', seed: '辣椒' }, bouquet: { n: '一束花', e: '💐', st: 'seed', u: 'p', p: 80, un: '束' },
  j_beef: { n: '國產牛肉', e: '🥩', st: 'jmeat', u: 'w', p: 450 }, j_chicken: { n: '雞肉', e: '🍗', st: 'jmeat', u: 'w', p: 120 }, j_pork: { n: '豬肉', e: '🥓', st: 'jmeat', u: 'w', p: 180 },
  j_mackerel: { n: '鯖魚', e: '🐠', st: 'jfish', u: 'w', p: 150 }, j_salmon: { n: '鮭魚', e: '🍣', st: 'jfish', u: 'w', p: 250 }, j_shrimp: { n: '蝦子', e: '🦐', st: 'jfish', u: 'w', p: 400 },
  j_egg: { n: '雞蛋', e: '🥚', st: 'jegg', u: 'p', p: 40, box: { n: 6, p: 210 }, un: '顆' }, j_tamago: { n: '玉子燒', e: '🍳', st: 'jegg', u: 'p', p: 150, un: '條' },
  j_pickle: { n: '千枚漬', e: '🥒', st: 'jdry', u: 'w', p: 300 }, j_kombu: { n: '昆布', e: '🌿', st: 'jdry', u: 'w', p: 250 }, j_tea: { n: '抹茶粉', e: '🍵', st: 'jdry', u: 'w', p: 600 }, j_rice: { n: '白米', e: '🍚', st: 'jdry', u: 'w', p: 80 },
  j_flower: { n: '一束花', e: '💐', st: 'jflower', u: 'p', p: 800, un: '束' }
};
// 錢:面額、顏色、日本的五圓和五十圓中間有洞
MK.MONEY = {
  tw: { u: '元', d: [500, 100, 50, 10, 5, 1], bill: [500, 100], c: { 500: '#d9b95b', 100: '#e59a9a', 50: '#d4a63a', 10: '#cfcfd4', 5: '#bfc3c9', 1: '#c98c4e' } },
  jp: { u: '圓', d: [1000, 500, 100, 50, 10, 5, 1], bill: [1000], c: { 1000: '#8fb4de', 500: '#d4a63a', 100: '#d6d6dc', 50: '#cfcfd4', 10: '#c98c4e', 5: '#d9b95b', 1: '#e8e8ec' }, hole: [5, 50] }
};
MK.CH = [
  { n: '蛋攤:數一數付錢', e: '🥚', know: '到市場買東西,要先看清楚價錢,算好要付多少錢。蛋攤的雞蛋可以一顆一顆買,也有一整盒比較便宜的。付錢以後,老闆會把多的錢找給你,記得數一數。' },
  { n: '秤重算錢:台斤', e: '⚖️', know: '台灣的市場買肉、買魚、買米,常常用「斤」來算。一斤是六百公克,半斤就是三百公克。秤出來的重量,乘上一斤的價錢,就是要付的錢。' },
  { n: '買多比較划算?', e: '🏷️', know: '有的東西買越多,單價會越便宜。一整盒、買得夠多,有時候比較划算。但是不要為了便宜買太多吃不完,先算一算平均一顆、一斤要多少錢。' },
  { n: '預算和找錢', e: '🧾', know: '媽媽給的錢有預算,不能花超過。老闆有時候也會算錯,找錢的時候要自己算:付出去的錢減掉要付的錢,就是應該找回來的。買到的種子要種到開心農場,澆水等它長大、收成了,才變成食材,種子不能直接吃。' },
  { n: '京都錦市場', e: '🗾', know: '京都的錦市場有「京都的廚房」的稱號,賣新鮮的魚、漬物、乾貨和玉子燒。日本用日圓,硬幣有一、五、十、五十、一百、五百圓,五圓和五十圓中間有個洞。五圓的日文念起來和「有緣」一樣,大家覺得五圓硬幣會帶來好緣分。' }
];
// 關卡:wal 錢包(面額:張數;要夠付最貴的買法,才不會買到一半沒錢)、tx 每個攤位一筆交易 { st, r:[行], wr 這一筆老闆找錯多少(負的是少找) }、行 { o:[可以買的商品], g 公克 或 n 個數, up 可以多買一點 }、
//       sl 預算比最省多幾元、show 收據給多少提示(2 每一行加總 1 只有每一行 0 都要自己算)、gift 過關第一次送的種子
MK.W = { tw: { 100: 1, 50: 1, 10: 3, 5: 2, 1: 10 }, tw2: { 100: 2 }, tw3: { 100: 3 }, tw4: { 100: 2, 50: 2, 10: 3, 5: 2, 1: 10 }, jp: { 1000: 1, 500: 1, 100: 4, 50: 1, 10: 4, 5: 2 }, jp2: { 1000: 2 } };
MK.LV = [
  { ch: 0, t: '三顆雞蛋', h: '媽媽的清單:雞蛋 3 顆。想一想一顆多少錢,三顆要付多少。', reg: 'tw', wal: MK.W.tw, show: 2, sl: 20, tx: [{ st: 'egg', r: [{ o: ['egg'], n: 3 }] }] },
  { ch: 0, t: '雞蛋和鴨蛋', h: '雞蛋 6 顆、鴨蛋 3 顆,兩種都在蛋攤買。', reg: 'tw', wal: MK.W.tw, show: 2, sl: 10, tx: [{ st: 'egg', r: [{ o: ['egg'], n: 6 }, { o: ['duck'], n: 3 }] }] },
  { ch: 0, t: '蛋和米', h: '兩個攤位:蛋攤買雞蛋 4 顆,米糧攤買白米 600 公克。', reg: 'tw', wal: MK.W.tw, show: 2, sl: 10, tx: [{ st: 'egg', r: [{ o: ['egg'], n: 4 }] }, { st: 'grain', r: [{ o: ['rice'], g: 600 }] }] },
  { ch: 1, t: '半斤豬五花', h: '媽媽要半斤豬五花。一斤是 600 公克,半斤是幾公克?', reg: 'tw', wal: MK.W.tw, show: 1, sl: 10, tx: [{ st: 'meat', r: [{ o: ['pork'], g: 300 }] }] },
  { ch: 1, t: '一斤半雞胸肉', h: '一斤半就是 600 加 300 公克。秤好再算錢。', reg: 'tw', wal: MK.W.tw, show: 1, sl: 10, tx: [{ st: 'meat', r: [{ o: ['chicken'], g: 900 }] }] },
  { ch: 1, t: '魚和米', h: '虱目魚 450 公克、白米 900 公克。自己算算看一共多少錢。', reg: 'tw', wal: MK.W.tw, show: 0, sl: 10, tx: [{ st: 'fish', r: [{ o: ['milkfish'], g: 450 }] }, { st: 'grain', r: [{ o: ['rice'], g: 900 }] }] },
  { ch: 2, t: '一盒比較划算嗎', h: '要買 12 顆雞蛋。一整盒 10 顆比較便宜,剩下的再單買。', reg: 'tw', wal: MK.W.tw, show: 1, sl: 0, tx: [{ st: 'egg', r: [{ o: ['egg'], n: 12 }] }] },
  { ch: 2, t: '買多比較便宜', h: '白米要買至少 1500 公克。滿 1800 公克每斤比較便宜,算算看哪個划算。', reg: 'tw', wal: MK.W.tw, show: 0, sl: 0, tx: [{ st: 'grain', r: [{ o: ['rice'], g: 1500, up: 1 }] }] },
  { ch: 2, t: '兩樣都要省', h: '豬五花或雞胸肉都可以,買 600 公克,選便宜的。再買雞蛋 9 顆。', reg: 'tw', wal: MK.W.tw4, show: 0, sl: 0, tx: [{ st: 'meat', r: [{ o: ['pork', 'chicken'], g: 600 }] }, { st: 'egg', r: [{ o: ['egg'], n: 9 }] }] },
  { ch: 3, t: '老闆找對了嗎', h: '錢包裡只有兩張 100 元,會找錢。數一數找的錢對不對!', reg: 'tw', wal: MK.W.tw2, show: 0, sl: 10, tx: [{ st: 'egg', r: [{ o: ['egg'], n: 5 }] }, { st: 'fish', r: [{ o: ['mackerel'], g: 300 }], wr: -10 }] },
  { ch: 3, t: '三個攤位', h: '雞胸肉 450 公克、雞蛋 8 顆、白米 600 公克。有人會找錯錢喔。', reg: 'tw', wal: MK.W.tw3, show: 0, sl: 5, tx: [{ st: 'meat', r: [{ o: ['chicken'], g: 450 }] }, { st: 'egg', r: [{ o: ['egg'], n: 8 }], wr: -5 }, { st: 'grain', r: [{ o: ['rice'], g: 600 }] }] },
  { ch: 3, t: '種子和魚', h: '買鯖魚 300 公克、番茄種子 1 包。種子要種到開心農場。', reg: 'tw', wal: MK.W.tw2, show: 0, sl: 5, gift: { 番茄: 1 }, tx: [{ st: 'fish', r: [{ o: ['mackerel'], g: 300 }], wr: 10 }, { st: 'seed', r: [{ o: ['s_tomato'], n: 1 }] }] },
  { ch: 4, t: '京都的雞蛋', h: '要 6 顆雞蛋。一顆 40 圓,一盒 6 顆 210 圓。', reg: 'jp', wal: MK.W.jp, show: 1, sl: 0, tx: [{ st: 'jegg', r: [{ o: ['j_egg'], n: 6 }] }] },
  { ch: 4, t: '魚和漬物', h: '日本的價錢是每 100 公克多少圓。鯖魚 300 公克、千枚漬 150 公克。', reg: 'jp', wal: MK.W.jp, show: 0, sl: 0, tx: [{ st: 'jfish', r: [{ o: ['j_mackerel'], g: 300 }] }, { st: 'jdry', r: [{ o: ['j_pickle'], g: 150 }] }] },
  { ch: 4, t: '錦市場大採買', h: '牛肉 200 公克、玉子燒 2 條、昆布 100 公克。要數清楚找的錢。', reg: 'jp', wal: MK.W.jp2, show: 0, sl: 0, tx: [{ st: 'jmeat', r: [{ o: ['j_beef'], g: 200 }], wr: -50 }, { st: 'jegg', r: [{ o: ['j_tamago'], n: 2 }] }, { st: 'jdry', r: [{ o: ['j_kombu'], g: 100 }] }] }
].map((L, i, A) => Object.assign(L, { i, n: A.slice(0, i).filter(x => x.ch === L.ch).length + 1 }));
STAR_RULES.calc = ['買齊清單上的東西', '沒有超過預算', '沒超過預算,而且找的錢都檢查對了(找錯的有抓到)'];
MGL.calc = MK.LV;

// ---- 算錢(純函式)----
MK.jin = g => { const n = g / 600; return Number.isInteger(n) ? n + ' 斤' : Number.isInteger(n * 2) ? (n < 1 ? '半斤' : Math.floor(n) + ' 斤半') : Math.round(n * 100) / 100 + ' 斤'; };
// 秤重的錢:台灣單價是一斤、日本是 100 公克。滿 bulk.min 公克,整個改用 bulk.p。不是整數就四捨五入
MK.exactW = (it, g, reg) => { const p = it.bulk && g >= it.bulk.min ? it.bulk.p : it.p; return p * g / (reg === 'jp' ? 100 : 600); };
MK.priceW = (it, g, reg) => Math.round(MK.exactW(it, g, reg));
// 一個一個賣:s 單買、b 整盒
MK.priceP = (it, s, b) => s * it.p + b * (it.box ? it.box.p : 0);
// 這一行(一個清單項目)花多少、買得對不對。c = { 商品: 公克或個數, 商品+'#': 整盒數 }
MK.lineCost = (L, line, c) => {
  const used = line.o.filter(k => (c[k] || 0) > 0 || (c[k + '#'] || 0) > 0); if (used.length !== 1 || !line.o.includes(used[0])) return { ok: false };
  const k = used[0], it = MK.IT[k];
  if (it.u === 'w') { const g = c[k], ok = line.up ? g >= line.g && g <= line.g + 600 : g === line.g; return { ok, cost: MK.priceW(it, g, L.reg) }; }
  const s = c[k] || 0, b = c[k + '#'] || 0, tot = s + b * (it.box ? it.box.n : 0), ok = tot >= line.n && tot <= line.n + (it.box ? it.box.n - 1 : 0);
  return { ok, cost: MK.priceP(it, s, b) };
};
// 這一行最少花多少(窮舉),回傳 { cost, c }
MK.opt = (L, line) => {
  let best = null;
  line.o.forEach(k => {
    const it = MK.IT[k];
    if (it.u === 'w') { for (let g = line.g; g <= line.g + (line.up ? 600 : 0); g += 50) { const cost = MK.priceW(it, g, L.reg); if (!best || cost < best.cost) best = { cost, c: { [k]: g } }; } return; }
    const bn = it.box ? it.box.n : 0;
    for (let b = 0; b <= (bn ? Math.ceil((line.n + bn) / bn) : 0); b++) for (let s = 0; s <= line.n + bn; s++) {
      const tot = s + b * bn; if (tot < line.n || tot > line.n + (bn ? bn - 1 : 0)) continue;
      const cost = MK.priceP(it, s, b); if (!best || cost < best.cost) best = { cost, c: { [k]: s, [k + '#']: b } };
    }
  });
  return best;
};
MK.optLv = L => L.tx.map(t => t.r.map(r => MK.opt(L, r)));
MK.limit = L => MK.optLv(L).flat().reduce((a, o) => a + o.cost, 0) + (L.sl || 0);
// 付錢以後找多少:用最大的面額先找
MK.change = (reg, n) => { const out = []; MK.MONEY[reg].d.forEach(d => { while (n >= d) { out.push(d); n -= d; } }); return out; };
MK.sum = a => a.reduce((x, y) => x + y, 0);

// ---- 畫面 ----
MK.moneyEl = (reg, v) => {
  const M = MK.MONEY[reg], bill = M.bill.includes(v), e = document.createElement('div');
  e.className = 'mkm'; e.dataset.v = v;
  e.style.cssText = bill ? `width:96px;height:50px;border-radius:6px;background:${M.c[v]};border:2px solid rgba(0,0,0,.35);font-size:24px` : `width:54px;height:54px;border-radius:50%;background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.6),${M.c[v]} 55%);border:3px solid rgba(0,0,0,.3);font-size:${v >= 100 ? 20 : 24}px`;
  e.innerHTML = `<b>${v}</b>` + (M.hole && M.hole.includes(v) ? '<i style="position:absolute;left:50%;top:50%;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:#7a8a5a;border:2px solid rgba(0,0,0,.3)"></i>' : '');
  return e;
};
GAMES.calc = (play, done, loc, Ls) => {
  const RS = loadResume(); let si = RS ? Math.min(RS.si || 0, Ls.length - 1) : 0, stopped = false, overAll = RS ? !!RS.over : false, chgAll = RS ? RS.chg !== false : true, busy = false, fin = false;
  let L, CH, MON, reg, wal, tray, cart, txDone, spent, limit, view, curTx, curTotal, pending, dragging = false, bonus = false;
  if (!document.getElementById('mkcss')) document.head.insertAdjacentHTML('beforeend', `<style id="mkcss">
    .mkm{position:absolute;display:flex;align-items:center;justify-content:center;color:#3a2a10;cursor:grab;user-select:none;touch-action:none;transition:left .25s,top .25s;box-shadow:1px 2px 0 rgba(0,0,0,.3);z-index:20}
    .mkm.drag{transition:none;z-index:60;cursor:grabbing}.mkp{position:absolute;box-sizing:border-box;border-radius:16px;background:rgba(255,255,255,.88);border:4px solid #c9a96a;padding:8px 12px}
    .mkc{position:absolute;box-sizing:border-box;border-radius:16px;background:#fffaf0;border:4px solid #c9a96a;padding:6px 10px;font-size:20px;display:flex;align-items:center;gap:8px}
    .mks{position:absolute;box-sizing:border-box;width:200px;height:170px;border-radius:20px;background:linear-gradient(#ffe9b8,#ffd37a);border:5px solid #c98a2a;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:24px;cursor:pointer;box-shadow:0 5px 0 #a8701c}
    .mks.ok{filter:grayscale(.6);opacity:.65}.mkb{display:inline-block;box-sizing:border-box;min-width:48px;height:48px;line-height:48px;padding:0 3px;border-radius:12px;background:#ffb300;border:0;font-size:17px;vertical-align:middle;font-weight:700;color:#4a3000;cursor:pointer;margin:0 2px;text-align:center;box-shadow:0 3px 0 #b87d00}</style>`);
  const nm = k => MK.IT[k].n, u = () => MON.u;
  const lineText = r => {
    const it = MK.IT[r.o[0]], names = r.o.map(nm).join('或'), q = it.u === 'w' ? ((reg === 'tw' && L.ch === 1 && L.n <= 2) ? MK.jin(r.g) : (r.up ? '至少 ' : '') + r.g + ' 公克') : r.n + ' ' + it.un;
    return names + ' ' + q;
  };
  const lineDone = (ti) => txDone[ti];
  function stage() {
    L = Ls[si] || MK.LV[0]; CH = MK.CH[L.ch]; reg = L.reg; MON = MK.MONEY[reg]; wal = []; Object.keys(L.wal).forEach(d => { for (let i = 0; i < L.wal[d]; i++) wal.push(+d); }); tray = [];
    cart = L.tx.map(() => ({})); txDone = L.tx.map(() => false); spent = 0; limit = MK.limit(L); curTx = -1; pending = null; busy = false; fin = false; bonus = false;
    say(CH.n + '。' + L.t + '。' + L.h + (L.n === 1 ? CH.know : '')); if (L.n === 1) toast(CH.know, 8000);
    market();
  }
  const head = t => `<div class="say" style="left:62px;top:0;width:900px;text-align:center;font-size:24px;box-sizing:border-box;padding:0 20px">${Ls.length > 1 ? zh('第' + (si + 1) + '輪') + ' ' : ''}${CH.e} ${zh(CH.n + ':' + L.t)}</div>${t ? `<div class="say" style="left:62px;top:60px;width:900px;text-align:center;font-size:22px;box-sizing:border-box;padding:0 20px">${t}</div>` : ''}`;
  const walletSum = () => MK.sum(wal);
  // ---- 1. 市場:清單和攤位 ----
  function market() {
    view = 'market'; const sts = reg === 'tw' ? ['meat', 'fish', 'egg', 'grain', 'seed'] : ['jmeat', 'jfish', 'jegg', 'jdry', 'jflower'];
    play.innerHTML = head(`🧾 ${zh('預算 ' + limit + ' ' + u() + ',已經花了 ' + spent + ' ' + u())}  ·  👛 ${zh('錢包 ' + walletSum() + ' ' + u())}`) +
      `<div class="mkp" style="left:40px;top:122px;width:420px;height:470px;font-size:22px;line-height:1.7"><b>${zh('媽媽的購物清單')}</b>` + (reg === 'tw' && L.ch === 1 ? `<div style="font-size:16px;color:#7a5a20">${zh('一斤是 600 公克')}</div>` : '') +
      L.tx.map((t, ti) => t.r.map(r => `<div style="${txDone[ti] ? 'opacity:.45;text-decoration:line-through' : ''}">${txDone[ti] ? '✔' : '▫️'} ${zh(lineText(r))}</div>`).join('')).join('') + `</div>` +
      sts.map((s, i) => `<div class="mks${L.tx.some((t, ti) => t.st === s && txDone[ti]) ? ' ok' : ''}" data-s="${s}" style="left:${490 + (i % 2) * 260}px;top:${122 + Math.floor(i / 2) * 190}px"><span style="font-size:64px">${MK.ST[s][1]}</span>${zh(MK.ST[s][0])}</div>`).join('') +
      `<div id="mkbar"></div>`;
    play.querySelectorAll('.mks').forEach(e => e.onclick = () => { if (busy || fin) return; const s = e.dataset.s, ti = L.tx.findIndex(t => t.st === s); if (ti >= 0 && txDone[ti]) { toast('這個攤位的東西買好了'); return; } SND.pop(); stall(s, ti); });
  }
  // ---- 2. 攤位:選商品、秤重量 ----
  function stall(s, ti) {
    view = 'stall'; curTx = ti; const items = Object.keys(MK.IT).filter(k => MK.IT[k].st === s), c = ti >= 0 ? cart[ti] : (cart.x = cart.x || {});
    const wide = items.some(q => MK.IT[q].box), card = (k, i) => {
      const it = MK.IT[k], x = wide ? 24 : 24 + (i % 2) * 490, y = wide ? 126 + i * 150 : 126 + Math.floor(i / 2) * 162;
      const price = it.u === 'w' ? (reg === 'jp' ? '100 公克 ' + it.p + ' ' + u() : '一斤 ' + it.p + ' ' + u()) + (it.bulk ? ',滿 ' + it.bulk.min + ' 公克一斤 ' + it.bulk.p + ' ' + u() : '') : '一' + it.un + ' ' + it.p + ' ' + u() + (it.box ? ',一盒 ' + it.box.n + ' ' + it.un + ' ' + it.box.p + ' ' + u() : '');
      let ctl;
      if (it.u === 'w') { const g = c[k] || 0; ctl = `<span class="mkb" data-k="${k}" data-d="-100">−100</span><span class="mkb" data-k="${k}" data-d="-50">−50</span> <b style="font-size:19px;display:inline-block;min-width:130px;text-align:center;white-space:nowrap;vertical-align:middle">⚖️ ${g} ${zh('公克')}${reg === 'tw' && g ? '<small style="font-size:15px">' + zh('=' + MK.jin(g)) + '</small>' : ''}</b> <span class="mkb" data-k="${k}" data-d="50">+50</span><span class="mkb" data-k="${k}" data-d="100">+100</span>`; }
      else { ctl = `<span class="mkb" data-k="${k}" data-d="-1">−</span> <b style="font-size:24px;display:inline-block;min-width:80px;text-align:center">${c[k] || 0} ${zh(it.un)}</b> <span class="mkb" data-k="${k}" data-d="1">+</span>` + (it.box ? `${wide ? '&nbsp;&nbsp;&nbsp;&nbsp;' : '<br>'}<span class="mkb" data-k="${k}#" data-d="-1">−</span> <b style="font-size:20px;display:inline-block;min-width:130px;text-align:center">${c[k + '#'] || 0} ${zh('盒(' + it.box.n + it.un + ')')}</b> <span class="mkb" data-k="${k}#" data-d="1">+</span>` : ''); }
      return `<div class="mkp" style="left:${x}px;top:${y}px;width:${wide ? 960 : 480}px;height:${wide ? 138 : 152}px;font-size:20px"><span style="font-size:44px;vertical-align:middle${it.bulk ? ';float:left;margin-right:6px' : ''}">${it.e}</span> <b>${zh(it.n)}</b> <span style="font-size:17px;color:#7a5a20">${zh(price)}</span><div style="margin-top:6px;white-space:nowrap;clear:both">${ctl}</div></div>`;
    };
    play.innerHTML = head(`${MK.ST[s][1]} ${zh(MK.ST[s][0])}  ·  🧾 ${zh('清單:' + (ti >= 0 ? L.tx[ti].r.map(lineText).join('、') : '這個攤位不用買東西'))}`) + items.map(card).join('') + `<div id="mkbar"></div>`;
    play.querySelectorAll('.mkb').forEach(b => b.onclick = () => {
      const k = b.dataset.k, d = +b.dataset.d; SND.pop();
      c[k] = Math.max(0, (c[k] || 0) + d); stall(s, ti);
    });
    const bar = play.querySelector('#mkbar'); put(bar, btn('✅ 買好了', 600, 620, () => buy(s, ti), '')); put(bar, btn('← 回市場', 30, 620, () => { SND.pop(); market(); }, '')); put(bar, btn('清空', 340, 620, () => { Object.keys(c).forEach(k => delete c[k]); SND.pop(); stall(s, ti); }, ''));
  }
  function buy(s, ti) {
    if (ti < 0) { toast('清單上沒有這個攤位的東西'); return; }
    const c = cart[ti], t = L.tx[ti], extra = Object.keys(c).filter(k => c[k] > 0 && !t.r.some(r => r.o.includes(k.replace('#', ''))));
    if (extra.length) { const m = '清單上沒有' + nm(extra[0].replace('#', '')) + '喔,把它放回去。'; SND.soft(); toast(m, 3200); say(m); return; }
    let total = 0; const lines = [];
    for (const r of t.r) {
      const v = MK.lineCost(L, r, c);
      if (!v.ok) { const m = '清單上寫的是「' + lineText(r) + '」,再檢查一下。'; SND.soft(); toast(m, 3600); say(m); return; }
      total += v.cost; const k = r.o.find(q => (c[q] || 0) > 0 || (c[q + '#'] || 0) > 0); lines.push({ k, cost: v.cost, c });
    }
    SND.ok(); checkout(ti, total, lines);
  }
  // ---- 3. 結帳:拖硬幣鈔票付錢、數找的錢 ----
  function checkout(ti, total, lines) {
    view = 'pay'; curTx = ti; curTotal = total; tray = []; pending = null; const t = L.tx[ti], s = t.st, sh = L.show;
    const rcpt = lines.map(l => { const it = MK.IT[l.k], q = it.u === 'w' ? l.c[l.k] + ' 公克' : (l.c[l.k] || 0) + ' ' + it.un + ((l.c[l.k + '#']) ? '+' + l.c[l.k + '#'] + ' 盒' : ''); return `<div>${it.e} ${zh(it.n + ' ' + q)}${sh >= 1 ? ' = <b>' + l.cost + '</b> ' + zh(u()) : ''}${it.u === 'w' && MK.exactW(it, l.c[l.k], reg) % 1 ? '<br><small>' + zh('(四捨五入到整數)') + '</small>' : ''}</div>`; }).join('');
    play.innerHTML = head(`${MK.ST[s][1]} ${zh(MK.ST[s][0] + ':結帳')}`) +
      `<div class="mkp" style="left:740px;top:122px;width:260px;height:260px;font-size:20px;line-height:1.6"><b>${zh('小單子')}</b>${rcpt}${sh >= 2 ? `<hr><b>${zh('一共 ' + total + ' ' + u())}</b>` : `<hr><span style="color:#a05a10">${zh(sh ? '自己加起來' : '自己算算看')}</span>`}</div>
      <div class="mkp" style="left:30px;top:122px;width:340px;height:430px"><b>👛 ${zh('我的錢包')}</b></div><div class="mkp" id="mktr" style="left:390px;top:122px;width:340px;height:430px;background:rgba(255,250,220,.95)"><b>🧾 ${zh('要付的錢')}</b><div id="mksum" style="font-size:20px;margin-top:2px"></div></div>
      <div style="position:absolute;left:760px;top:400px;font-size:90px;z-index:3">🧑‍🍳</div><div id="mkbub" class="mkp" style="left:740px;top:500px;width:262px;height:104px;font-size:17px;line-height:1.35;padding:4px 10px;display:none;z-index:25;overflow:hidden"></div><div id="mkcg" class="mkp" style="left:390px;top:122px;width:340px;height:430px;display:none;background:#e9f6ff;z-index:15"><b>🧑‍🍳 ${zh('老闆找你的錢')}</b></div><div id="mkcz"></div><div id="mkbar"></div>`;
    const bar = play.querySelector('#mkbar'); put(bar, btn('💰 付錢', 520, 620, () => pay(total), '')); put(bar, btn('← 回去改', 62, 620, () => { if (pending) return; SND.pop(); stall(s, ti); }, ''));
    const cz = play.querySelector('#mkcz'); cz.innerHTML = ''; cz._coins = wal.map(v => ({ v, at: 'w', e: MK.moneyEl(reg, v) })); cz._coins.forEach(o => { cz.appendChild(o.e); wire(o, cz); }); lay(cz);
  }
  const R = { w: [40, 160, 320], t: [400, 160, 320] };      // 區域:左、上、寬
  function lay(cz) {      // 把錢排整齊:每種面額一排,疊著放
    ['w', 't'].forEach(at => {
      const mine = cz._coins.filter(o => o.at === at), rows = {}; mine.forEach(o => (rows[o.v] = rows[o.v] || []).push(o));
      Object.keys(rows).map(Number).sort((a, b) => b - a).forEach((v, ri) => rows[v].forEach((o, j) => { o.e.style.left = R[at][0] + 6 + j * (rows[v].length > 9 ? 20 : 26) + 'px'; o.e.style.top = R[at][1] + 40 + ri * 58 + 'px'; }));
    });
    const tr = cz._coins.filter(o => o.at === 't'), sm = play.querySelector('#mksum'); if (sm) sm.innerHTML = zh('放了 ' + MK.sum(tr.map(o => o.v)) + ' ' + u());
    tray = tr.map(o => o.v);
  }
  function wire(o, cz) {
    const e = o.e; let sx = 0, sy = 0, ox = 0, oy = 0, on = false, moved = false;
    const GP = ev => { const r = play.getBoundingClientRect(), k = r.width / (play.offsetWidth || 1024); return [(ev.clientX - r.left) / k, (ev.clientY - r.top) / k]; };
    e.onpointerdown = ev => { if (pending || busy) return; on = true; moved = false; try { e.setPointerCapture(ev.pointerId); } catch (x) { } [sx, sy] = GP(ev); ox = parseFloat(e.style.left); oy = parseFloat(e.style.top); };
    e.onpointermove = ev => { if (!on) return; const [x, y] = GP(ev); if (!moved && Math.hypot(x - sx, y - sy) < 8) return; moved = true; e.classList.add('drag'); e.style.left = ox + x - sx + 'px'; e.style.top = oy + y - sy + 'px'; };
    e.onpointerup = ev => {
      if (!on) return; on = false; e.classList.remove('drag'); const [x] = GP(ev);
      if (moved) o.at = x >= 380 ? 't' : 'w'; else o.at = o.at === 'w' ? 't' : 'w';      // 沒拖動:點一下就換邊
      SND.pop(); lay(cz);
    };
  }
  const bub = m => { const b = play.querySelector('#mkbub'); if (b) { b.style.display = 'block'; b.innerHTML = zh(m); } say(m); };
  function pay(total) {
    if (pending || busy) return; const cz = play.querySelector('#mkcz'), paid = MK.sum(tray), t = L.tx[curTx];
    if (paid < total) { SND.soft(); bub('錢不夠喔,再算算看。'); return; }
    busy = true; const right = paid - total, wr = t.wr && right > 0 ? t.wr : 0, give = wr && Math.max(0, right + wr) !== right ? Math.max(0, right + wr) : right;
    cz._coins.filter(o => o.at === 't').forEach(o => { o.at = 'g'; o.e.style.display = 'none'; });      // 付出去的錢
    wal = cz._coins.filter(o => o.at === 'w').map(o => o.v); spent += total;
    if (!right) { bub('剛剛好,謝謝!'); return after(ti0()); }
    // 找錢:要玩家自己檢查
    const coins = MK.change(reg, give), box = play.querySelector('#mkcg'); box.style.display = 'block'; play.querySelector('#mktr').style.display = 'none';
    let cx = 404, cy = 180; coins.forEach(v => { const e = MK.moneyEl(reg, v), w = MON.bill.includes(v) ? 104 : 62; if (cx + w > 720) { cx = 404; cy += 62; } e.style.left = cx + 'px'; e.style.top = cy + 'px'; cx += w; e.style.cursor = 'default'; play.appendChild(e); e.classList.add('mkg'); });
    if (!coins.length) { const z = document.createElement('div'); z.style.cssText = 'position:absolute;left:410px;top:190px;font-size:24px;z-index:20'; z.innerHTML = zh('(老闆沒有找錢)'); play.appendChild(z); }
    pending = { right, give, wr: give !== right ? 1 : 0, coins, total, paid }; bub('找你的錢在這裡,數一數對不對?'); busy = false;
    const bar = play.querySelector('#mkbar'); bar.innerHTML = ''; put(bar, btn('✅ 找對了', 330, 620, () => verdict(true), '')); put(bar, btn('🙋 找錯了!', 620, 620, () => verdict(false), ''));
  }
  const ti0 = () => curTx;
  function verdict(ok) {
    if (!pending || busy) return; const p = pending, ti = curTx; pending = null; busy = true; let msg;
    play.querySelectorAll('.mkg').forEach(e => e.remove());
    if (ok) { if (p.wr) { chgAll = false; perfMiss(); const d = p.give - p.right; wal = wal.concat(MK.change(reg, p.give)); msg = '糟糕,其實應該找你 ' + p.right + ' ' + u() + ',老闆' + (d < 0 ? '少' : '多') + '找了 ' + Math.abs(d) + ' ' + u() + '。下次要算一算。'; } else { wal = wal.concat(p.coins); msg = '對,付 ' + p.paid + ' 減 ' + p.total + ',就是找 ' + p.right + ' ' + u() + '。'; } }
    else if (p.wr) { wal = wal.concat(MK.change(reg, p.right)); msg = '哎呀,不好意思,我算錯了!付 ' + p.paid + ' 減 ' + p.total + ',要找你 ' + p.right + ' ' + u() + '。你抓到了,真細心!'; SND.ok(); }
    else { chgAll = false; perfMiss(); wal = wal.concat(p.coins); msg = '我再算一次:你付 ' + p.paid + ',東西 ' + p.total + ',找你 ' + p.right + ' ' + u() + ',沒有錯喔。'; }
    const b = play.querySelector('#mkbub'); if (b) { b.style.display = 'block'; b.innerHTML = zh(msg); } toast(msg, 5200); say(msg);
    after(ti);
  }
  function after(ti) {
    txDone[ti] = true; busy = true; const last = txDone.every(Boolean);
    whenVoiceDone(() => vTimeout(() => {
      if (stopped) return; busy = false; if (!last) { market(); return; }
      win();
    }, 900));
  }
  function win() {
    fin = true; SND.ok(); const over = spent > limit; overAll = overAll || over;
    const msg = '清單上的東西都買齊了!一共花了 ' + spent + ' ' + u() + (over ? ',超過預算 ' + limit + ' ' + u() + ' 了。' : ',沒有超過預算。') + (chgAll ? '找的錢也都檢查對了。' : '');
    play.querySelector('#mkbar') && (play.querySelector('#mkbar').innerHTML = ''); toast(msg, 6000); say(msg); grant();
    const last = si + 1 >= Ls.length;
    whenVoiceDone(() => vTimeout(() => {
      if (stopped) return;
      if (!last) { si++; saveResume({ si, over: overAll, chg: chgAll }); toast('太棒了!下一輪'); vTimeout(() => !stopped && stage(), 900); return; }
      done({ sc: overAll ? .6 : chgAll ? 1 : .8, ok: [!overAll, !overAll && chgAll], rules: STAR_RULES.calc });
    }, 700));
  }
  function grant() {      // 第一次過這一關:種子送到開心農場、買魚送蔥
    if (!S) return; S.mkGot = S.mkGot || {}; if (S.mkGot[L.i]) return; S.mkGot[L.i] = 1; const got = [];
    Object.keys(L.gift || {}).forEach(k => { S.seed = S.seed || {}; S.seed[k] = (S.seed[k] || 0) + L.gift[k]; got.push('🌱' + k + '種子 ' + L.gift[k] + ' 包,送到開心農場了。種到收成才能當食材喔!'); });
    if (L.tx.some((t, ti) => /fish$/.test(t.st) && Object.keys(cart[ti]).some(k => MK.IT[k] && MK.IT[k].u === 'w' && cart[ti][k] >= 300))) { invAdd('蔥'); got.push('🧅 買魚,老闆送了一把蔥!'); }
    if (got.length) { save(); vTimeout(() => { toast(got.join(' '), 6000); say(got.join('')); }, 2500); }
  }
  stage();
  window.__mk = { get L() { return L; }, get spent() { return spent; }, get limit() { return limit; }, get fin() { return fin; }, get chg() { return chgAll; }, get over() { return overAll; }, get view() { return view; }, get wal() { return wal; }, get pending() { return pending; },
    market: () => market(), stall, buy, pay: () => pay(curTotal), verdict, cart: () => cart, setCart: (ti, c) => { cart[ti] = c; }, trayAll: () => { const cz = play.querySelector('#mkcz'); cz._coins.filter(o => o.at === 'w').forEach(o => o.at = 't'); lay(cz); }, trayPut: v => { const cz = play.querySelector('#mkcz'), o = cz._coins.find(q => q.at === 'w' && q.v === v); if (o) { o.at = 't'; lay(cz); } return !!o; }, get tray() { return tray; } };
  return {
    stop() { stopped = true; },
    hint() {
      if (fin || busy) return;
      if (view === 'market') { const ti = txDone.findIndex(d => !d); const t = L.tx[ti]; const m = '先去' + MK.ST[t.st][0] + ':' + t.r.map(lineText).join('、'); toast(m, 4200); say(m); return; }
      if (view === 'stall') { const t = L.tx[curTx], o = t ? MK.opt(L, t.r[0]) : null; if (!t) { toast('回市場看看清單'); return; } const m = t.r.map(r => { const q = MK.opt(L, r), k = Object.keys(q.c).find(x => q.c[x] > 0 && !x.includes('#')) || Object.keys(q.c)[0], it = MK.IT[k.replace('#', '')]; return it.n + (it.u === 'w' ? ' ' + q.c[k] + ' 公克' : ' ' + Object.keys(q.c).map(x => x.includes('#') ? q.c[x] + ' 盒' : q.c[x] + ' ' + it.un).filter(z => !/^0 /.test(z)).join('+')); }).join('、'); toast('比較省的買法:' + m, 5200); say('比較省的買法:' + m); return; }
      if (view === 'pay' && !pending) { const t = L.tx[curTx]; const tot = t.r.reduce((a, r) => a + MK.opt(L, r).cost, 0); const m = curTotal > tot ? '你選的東西一共 ' + curTotal + ' ' + u() + ',付的錢要大於或等於它。按「回去改」,還有更省的買法' : '這一筆一共 ' + tot + ' ' + u() + '。付的錢要大於或等於它'; toast(m, 4200); say(m); return; }
      toast('付的錢減掉東西的錢,就是要找的錢', 3600);
    }
  };
};
