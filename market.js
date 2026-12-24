'use strict';
/* ===== 市場跑腿算算看(E-11):媽媽給購物清單和錢,逛肉攤、魚攤、蛋攤、米糧乾貨攤、花卉種子攤。
   秤重算錢(台斤,一斤 600 公克)、買多打折比划算、拖硬幣鈔票付錢、檢查老闆找的錢對不對(有時候會找錯)。日本章在京都錦市場,用日圓。
   MK.IT 商品、MK.LV 第 1~15 關、MK.NEW 第 16~27 關(比單價、當季特賣)、MK.opt 這一行最少要花多少錢(給預算和驗證用)。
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
MK.css = () => {
  if (!document.getElementById('mkcss')) document.head.insertAdjacentHTML('beforeend', `<style id="mkcss">
    .mkm{position:absolute;display:flex;align-items:center;justify-content:center;color:#3a2a10;cursor:grab;user-select:none;touch-action:none;transition:left .25s,top .25s;box-shadow:1px 2px 0 rgba(0,0,0,.3);z-index:20}
    .mkm.drag{transition:none;z-index:60;cursor:grabbing}.mkp{position:absolute;box-sizing:border-box;border-radius:16px;background:rgba(255,255,255,.88);border:4px solid #c9a96a;padding:8px 12px}
    .mkc{position:absolute;box-sizing:border-box;border-radius:16px;background:#fffaf0;border:4px solid #c9a96a;padding:6px 10px;font-size:20px;display:flex;align-items:center;gap:8px}
    .mks{position:absolute;box-sizing:border-box;width:200px;height:170px;border-radius:20px;background:linear-gradient(#ffe9b8,#ffd37a);border:5px solid #c98a2a;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:24px;cursor:pointer;box-shadow:0 5px 0 #a8701c}
    .mks>span{line-height:1.15}.mks>b{font-weight:inherit;text-align:center;line-height:1.3}.mks>b:has(.zy){font-size:22px}
    .mks.ok{filter:grayscale(.6);opacity:.65}.mkb{display:inline-block;box-sizing:border-box;min-width:48px;height:48px;line-height:48px;padding:0 3px;border-radius:12px;background:#ffb300;border:0;font-size:17px;vertical-align:middle;font-weight:700;color:#4a3000;cursor:pointer;margin:0 2px;text-align:center;box-shadow:0 3px 0 #b87d00}
    .mksl{display:inline-flex;align-items:center;vertical-align:middle;gap:6px}.mksl .mkb{flex:none;width:56px;height:56px;line-height:56px;margin:0;font-size:28px}
    .mktk{position:relative;flex:1;height:56px;touch-action:none;cursor:pointer}.mktk::before{content:'';position:absolute;left:0;right:0;top:21px;height:14px;border-radius:7px;background:#e4cf9a;box-shadow:inset 0 2px 0 rgba(0,0,0,.12)}
    .mktk i{position:absolute;top:8px;width:36px;height:40px;box-sizing:border-box;border-radius:12px;background:#ff8f3f;border:3px solid #a8501c;pointer-events:none}.mktk.nil i{opacity:.45}
    .mkin{left:24px;top:50px;width:976px;padding:0 12px;font-size:20px;line-height:1.5;border-width:3px}.mkin .q{margin-right:18px}.mkin .y{color:#2e7d32;font-weight:700}.mkin small{font-size:19px}.mkin .gap{display:inline-block;width:28px}
    .mkcd{padding:4px 8px;font-size:20px;border-width:5px;display:flex;flex-direction:column;justify-content:space-between}.mkcd .g{text-align:center;font-size:96px;line-height:1.1}.mkcd .t{display:flex;align-items:center;gap:3px;font-weight:700;line-height:1.3;white-space:nowrap;letter-spacing:0}.mkcd .e{line-height:1.1;font-weight:400}.mkcd em{margin-left:auto;white-space:nowrap;font-style:normal;font-size:19px;color:#fff;border-radius:10px;padding:1px 8px}
    .mkcd .p{line-height:1.3}.mkcd u,.mkbx u{text-decoration:none;color:#c0341d;font-weight:700}.mkcd s{display:block;text-decoration:none;color:#2b6a4a}
    .mkcd .r{display:flex;align-items:center;gap:4px}.mkcd .r .mkb{flex:none;width:56px;height:56px;margin:0;font-size:28px}.mkcd .n{flex:1;text-align:center;font-size:26px;min-width:32px}
    .mktg{flex:4;min-width:0;height:64px;box-sizing:border-box;padding:0;display:flex;flex-direction:column;justify-content:center;border-radius:12px;border:3px dashed #b48a2c;background:#fff6cf;color:#4a3000;font:inherit;font-size:20px;line-height:1;cursor:pointer;white-space:pre}.mktg small,.mktg b{flex:none;display:flex;align-items:center;justify-content:center;height:29px}.mktg small{font-size:19px}.mktg.on{border:4px solid #ff7a1a;background:#ffe9c7}.mktg.ok{border:3px solid #3c9a4b;background:#ddf5dc}.mktg.bad{border-color:#c0341d;background:#ffe3dc}
    #mkpn{left:24px;top:528px;width:976px;height:70px;padding:0 12px;font-size:20px;line-height:1.35;display:flex;align-items:center;justify-content:space-between;border-width:3px}#mkpn small{font-size:19px}
    .mkbx{left:24px;top:160px;width:976px;height:434px;padding:10px 26px;font-size:22px;line-height:1.7;background:#fffaf0}.mkbx h3{margin:4px 0;font-size:24px;text-align:center}.mkbx p{margin:6px 0}.mkbx div>b{float:right}.mkbx u{margin-left:12px}#mkcn{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin-top:24px}</style>`);
};
// 滑桿:拖、點、按 − / + 都可以。v 還沒選過是 null;set 收到新的數字
MK.slider = (w, lo, hi, st, v, set) => {
  const e = document.createElement('div'); e.className = 'mksl'; e.style.width = w + 'px'; e.innerHTML = '<button class="mkb" aria-label="減少">−</button><div class="mktk"><i></i></div><button class="mkb" aria-label="增加">+</button>';
  const [a, tk, b] = e.children, i = tk.firstChild; let pid = null;
  const show = () => { tk.classList.toggle('nil', v == null); i.style.left = `calc((100% - 36px) * ${v == null ? .5 : (v - lo) / (hi - lo)})`; };
  const to = x => { x = Math.round(Math.min(hi, Math.max(lo, x)) / st) * st; if (x === v) return; v = x; show(); set(v); };
  const at = ev => { const r = tk.getBoundingClientRect(), h = 18 * r.width / tk.offsetWidth; to(lo + (hi - lo) * (ev.clientX - r.left - h) / (r.width - 2 * h)); };
  a.onclick = () => { SND.pop(); to((v == null ? (lo + hi) / 2 : v) - st); }; b.onclick = () => { SND.pop(); to((v == null ? (lo + hi) / 2 : v) + st); };
  tk.onpointerdown = ev => { if (pid !== null) return; pid = ev.pointerId; try { tk.setPointerCapture(pid); } catch (x) { } at(ev); };
  tk.onpointermove = ev => { if (ev.pointerId === pid) at(ev); };
  tk.onpointerup = tk.onpointercancel = ev => { if (ev.pointerId === pid) pid = null; };
  show(); return e;
};
GAMES.calc = (play, done, loc, Ls) => {
  const RS = loadResume(); let si = RS ? Math.min(RS.si || 0, Ls.length - 1) : 0, stopped = false, overAll = RS ? !!RS.over : false, chgAll = RS ? RS.chg !== false : true, busy = false, fin = false;
  let L, CH, MON, reg, wal, tray, cart, txDone, spent, limit, view, curTx, curTotal, pending, dragging = false, bonus = false;
  MK.css();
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
      sts.map((s, i) => `<div class="mks${L.tx.some((t, ti) => t.st === s && txDone[ti]) ? ' ok' : ''}" data-s="${s}" style="left:${490 + (i % 2) * 260}px;top:${122 + Math.floor(i / 2) * 190}px"><span style="font-size:64px">${MK.ST[s][1]}</span><b>${zh(MK.ST[s][0])}</b></div>`).join('') +
      `<div id="mkbar"></div>`;
    play.querySelectorAll('.mks').forEach(e => e.onclick = () => { if (busy || fin) return; const s = e.dataset.s, ti = L.tx.findIndex(t => t.st === s); if (ti >= 0 && txDone[ti]) { toast('這個攤位的東西買好了'); return; } SND.pop(); stall(s, ti); });
  }
  // ---- 2. 攤位:選商品、秤重量 ----
  function stall(s, ti) {
    view = 'stall'; curTx = ti; const items = Object.keys(MK.IT).filter(k => MK.IT[k].st === s), c = ti >= 0 ? cart[ti] : (cart.x = cart.x || {});
    const wtext = g => `⚖️ ${g} ${zh('公克')}${reg === 'tw' && g ? '<br><small style="font-size:16px">' + zh('=' + MK.jin(g)) + '</small>' : ''}`;
    const wide = items.some(q => MK.IT[q].box), card = (k, i) => {
      const it = MK.IT[k], x = wide ? 24 : 24 + (i % 2) * 490, y = wide ? 126 + i * 150 : 126 + Math.floor(i / 2) * 162;
      const price = it.u === 'w' ? (reg === 'jp' ? '100 公克 ' + it.p + ' ' + u() : '一斤 ' + it.p + ' ' + u()) + (it.bulk ? ',滿 ' + it.bulk.min + ' 公克一斤 ' + it.bulk.p + ' ' + u() : '') : '一' + it.un + ' ' + it.p + ' ' + u() + (it.box ? ',一盒 ' + it.box.n + ' ' + it.un + ' ' + it.box.p + ' ' + u() : '');
      let ctl;
      if (it.u === 'w') ctl = `<span class="mkw" data-k="${k}"></span> <b style="font-size:19px;line-height:1.3;display:inline-block;width:150px;text-align:center;vertical-align:middle">${wtext(c[k] || 0)}</b>`;
      else { ctl = `<span class="mkb" data-k="${k}" data-d="-1">−</span> <b style="font-size:24px;display:inline-block;min-width:80px;text-align:center">${c[k] || 0} ${zh(it.un)}</b> <span class="mkb" data-k="${k}" data-d="1">+</span>` + (it.box ? `${wide ? '&nbsp;&nbsp;&nbsp;&nbsp;' : '<br>'}<span class="mkb" data-k="${k}#" data-d="-1">−</span> <b style="font-size:20px;display:inline-block;min-width:130px;text-align:center">${c[k + '#'] || 0} ${zh('盒(' + it.box.n + it.un + ')')}</b> <span class="mkb" data-k="${k}#" data-d="1">+</span>` : ''); }
      return `<div class="mkp" style="left:${x}px;top:${y}px;width:${wide ? 960 : 480}px;height:${wide ? 138 : 152}px;font-size:20px"><span style="font-size:44px;vertical-align:middle${it.bulk ? ';float:left;margin-right:6px' : ''}">${it.e}</span> <b>${zh(it.n)}</b> <span style="font-size:17px;color:#7a5a20">${zh(price)}</span><div style="margin-top:6px;white-space:nowrap;clear:both">${ctl}</div></div>`;
    };
    play.innerHTML = head(`${MK.ST[s][1]} ${zh(MK.ST[s][0])}  ·  🧾 ${zh('清單:' + (ti >= 0 ? L.tx[ti].r.map(lineText).join('、') : '這個攤位不用買東西'))}`) + items.map(card).join('') + `<div id="mkbar"></div>`;
    play.querySelectorAll('.mkw').forEach(e => { const k = e.dataset.k, t = e.nextElementSibling; e.replaceWith(MK.slider(284, 0, 2400, 50, c[k] || 0, g => { c[k] = g; t.innerHTML = wtext(g); })); });
    play.querySelectorAll('.mkb[data-k]').forEach(b => b.onclick = () => {
      const k = b.dataset.k, d = +b.dataset.d; SND.pop();
      c[k] = Math.max(0, (c[k] || 0) + d); stall(s, ti);
    });
    const bar = play.querySelector('#mkbar'); put(bar, btn('✅ 買好了', 600, 604, () => buy(s, ti), '')); put(bar, btn('← 回市場', 30, 604, () => { SND.pop(); market(); }, '')); put(bar, btn('清空', 340, 604, () => { Object.keys(c).forEach(k => delete c[k]); SND.pop(); stall(s, ti); }, ''));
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
      <div style="position:absolute;left:760px;top:384px;font-size:90px;z-index:3">🧑‍🍳</div><div id="mkbub" class="mkp" style="left:740px;top:604px;transform:translateY(-100%);width:262px;min-height:104px;font-size:17px;line-height:1.35;padding:4px 10px;display:none;z-index:25"></div><div id="mkcg" class="mkp" style="left:390px;top:122px;width:340px;height:430px;display:none;background:#e9f6ff;z-index:15"><b>🧑‍🍳 ${zh('老闆找你的錢')}</b></div><div id="mkcz"></div><div id="mkbar"></div>`;
    const bar = play.querySelector('#mkbar'); put(bar, btn('💰 付錢', 520, 604, () => pay(total), '')); put(bar, btn('← 回去改', 62, 604, () => { if (pending) return; SND.pop(); stall(s, ti); }, ''));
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
    const bar = play.querySelector('#mkbar'); bar.innerHTML = ''; put(bar, btn('✅ 找對了', 330, 604, () => verdict(true), '')); put(bar, btn('🙋 找錯了!', 620, 604, () => verdict(false), ''));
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

/* ---- 新章:比單價、當季特賣(16~27 關)----
   一張畫面:兩個棚子的商品牌子,買之前先算單價牌,結帳前隨時可以放回去,所以不會卡住。規則是純函式,驗證在 交接工具/solver/market_check.mjs。
   需要 nd:{ n 名字, q 至少要多少, mx 最多(吃不完)、mxt 為什麼, u 單位, lb:[單價牌的字, 每多少, 滑桿最小, 最大, 一格], o:[商品] }
   商品 o:{ s 攤位 0/1, n 名字, e 圖示, q 一份多少, qt 牌子上的分量, un 怎麼數, p 價錢, w 秤重賣, keep 剝完剩多少, sea [產期第一個月, 最後一個月], d 特賣 }
   特賣 d:['x', .75] 打 75 折、['p', 25] 降價 25%、['m', 40] 折 40 元、['g', 3, 1] 買 3 送 1、['h', .5] 第二件半價
   關卡:sl 預算比最省多幾元、wal 錢包、sea { m 現在幾月, r:[兩個攤位的當季折扣] }、full { s 攤位, at 滿多少, off 折多少 }、tot [自己算總價的滑桿]、chg 要檢查找的錢 */
MK.SHOP = [['🟦', '藍棚', '#4a90d9'], ['🟧', '橘棚', '#e8892b']];
MK.zhe = r => { const n = Math.round(r * 100); return (n % 10 ? n : n / 10) + ' 折'; };
MK.inSea = (m, [a, b]) => a <= b ? m >= a && m <= b : m >= a || m <= b;
MK.seaR = (L, o) => L.sea && o.sea && MK.inSea(L.sea.m, o.sea) ? L.sea.r[o.s] : 1;
MK.dealT = d => !d ? '' : d[0] === 'x' ? '打 ' + MK.zhe(d[1]) : d[0] === 'p' ? '降價 ' + d[1] + '%' : d[0] === 'm' ? '折 ' + d[1] + ' 元' : d[0] === 'g' ? '買 ' + d[1] + ' 送 ' + d[2] : '第二件半價';
// 拿 n 份(秤重的是 n 公克)要付多少
MK.costO = (L, o, n) => {
  const p = o.p * MK.seaR(L, o), [k, a, b] = o.d || [];
  return Math.round(100 * (o.w ? p * n / o.q : k === 'x' ? n * p * a : k === 'p' ? n * p * (100 - a) / 100 : k === 'm' ? n * (p - a) : k === 'g' ? (n - Math.floor(n / (a + b)) * b) * p : k === 'h' ? n * p - Math.floor(n / 2) * p * (1 - a) : n * p)) / 100;
};
MK.amtO = (o, n) => (o.w ? n : n * o.q) * (o.keep || 1);
MK.grp = o => o.d && o.d[0] === 'g' ? o.d[1] + o.d[2] : o.d && o.d[0] === 'h' ? 2 : 1;      // 一次拿幾份,特賣才完整
MK.unitO = (L, nd, o) => { const g = MK.grp(o), n = o.w ? o.q : g; return Math.round(100 * MK.costO(L, o, n) / MK.amtO(o, n) * nd.lb[1]) / 100; };
MK.have = (nd, c) => nd.o.reduce((a, o, i) => a + MK.amtO(o, c[i]), 0);
MK.total = (L, cart) => {
  const st = [0, 0]; L.nd.forEach((nd, i) => nd.o.forEach((o, j) => { st[o.s] += MK.costO(L, o, cart[i][j]); }));
  if (L.full && st[L.full.s] >= L.full.at) st[L.full.s] -= L.full.off; return Math.round(st[0] + st[1]);
};
// 最省的買法(窮舉):{ cost, carts }
MK.bestN = L => {
  if (L._b) return L._b;
  const cand = L.nd.map(nd => nd.o.reduce((A, o) => { const out = [], top = o.w ? nd.q + 50 : Math.ceil(nd.q / MK.amtO(o, 1)) + MK.grp(o); A.forEach(a => { for (let n = 0; n <= top; n += o.w ? 50 : 1) out.push([...a, n]); }); return out; }, [[]]).filter(c => { const h = MK.have(nd, c); return h >= nd.q && h <= (nd.mx || 1e9); }));
  let best = { cost: 1e9, carts: [] }; const seek = (i, cart) => { if (i === L.nd.length) { const c = MK.total(L, cart); if (c < best.cost) best = { cost: c, carts: [] }; if (c === best.cost) best.carts.push(cart); return; } cand[i].forEach(c => seek(i + 1, [...cart, c])); };
  // 沒有「滿額折抵」時每一樣互不影響,先各自留下最便宜的
  if (!L.full) cand.forEach((A, i) => { const w = A.map(c => MK.total({ ...L, nd: [L.nd[i]] }, [c])), m = Math.min(...w); cand[i] = A.filter((_, j) => w[j] === m); });
  seek(0, []); return L._b = best;
};
MK.bud = L => MK.bestN(L).cost + L.sl;
// 算式:full 連答案一起說
MK.how = (L, nd, o, full) => {
  const d = o.d || [], per = nd.lb[1], r = MK.seaR(L, o), amt = MK.amtO(o, o.w ? o.q : 1) / per, pc = x => Math.round(x * 100) / 100; let t;
  if (o.sea) t = `${o.n}的產期是 ${o.sea[0]} 月到 ${o.sea[1]} 月,現在是 ${L.sea.m} 月,` + (r < 1 ? `正當季,打 ${MK.zhe(r)}:${o.p} × ${r}` : '不是當季,照原價:' + o.p);
  else if (d[0] === 'x') t = `打 ${MK.zhe(d[1])}就是付原價的 ${pc(d[1] * 100)}%:${o.p} × ${d[1]}`;
  else if (d[0] === 'p') t = `降價 ${d[1]}% 就是付原價的 ${100 - d[1]}%:${o.p} × ${(100 - d[1]) / 100}`;
  else if (d[0] === 'm') t = `原價減掉折的錢:${o.p} − ${d[1]}`;
  else if (d[0] === 'g') t = `買 ${d[1]} 送 ${d[2]},付 ${d[1]} ${o.un}的錢,拿到 ${d[1] + d[2]} ${o.un}:${o.p} × ${d[1]} ÷ ${d[1] + d[2]}`;
  else if (d[0] === 'h') t = `兩${o.un}一起算,第二${o.un}只要 ${o.p * d[1]} 元:(${o.p} + ${o.p * d[1]}) ÷ 2`;
  else {
    const u = nd.lb[0].replace('吃得到的', '').replace(/^每 /, '');
    t = (o.keep ? `${o.qt}剝完剩 ${Math.round(o.keep * 100)}%,吃得到的是 ${MK.amtO(o, 1)} ${nd.u}。` : o.w ? `一${o.q === 600 ? '斤' : '公斤'}是 ${o.q} 公克。` : '') + (amt === 1 ? (/^平均/.test(u) ? `沒有買幾送幾,一${o.un}就是 ${o.p}` : `剛好是 ${u},就是 ${o.p}`) : per === 1 ? `一${o.un}有 ${amt} ${nd.u},平均分:${o.p} ÷ ${amt}` : `裡面有 ${pc(amt)} 個 ${u}:${o.p} ÷ ${pc(amt)}`);
  }
  return t + (!/[×÷−]/.test(t) ? ' 元' : full ? ` = ${MK.unitO(L, nd, o)} 元` : '');
};
MK.R1 = ['買齊清單上的東西', '沒有超過預算,最多算錯 1 次', '用最省的買法,全部一次算對'];
MK.NEW = [
  { ch: 5, t: '單價牌', h: '花生有三種包裝,分[ㄈㄣˋ]量不一樣,不能只看價錢。先算出每 100 公克多少元,寫在單價牌上,再買最划算的。要買 600 公克。', sl: 4, wal: 200,
    kn: '單價就是「價錢除以分[ㄈㄣˋ]量」。包裝不一樣大的時候,換算成一樣的分[ㄈㄣˋ]量,才比得出哪個划算。',
    nd: [{ n: '花生', q: 600, u: '公克', lb: ['每 100 公克', 100, 0, 30, 1], o: [{ s: 0, n: '花生', e: '🥜', q: 300, qt: '300 公克', un: '包', p: 48 }, { s: 0, n: '花生', e: '🥜', q: 200, qt: '200 公克', un: '包', p: 34 }, { s: 1, n: '花生', e: '🥜', q: 600, qt: '600 公克', un: '包', p: 90 }] }] },
  { ch: 5, t: '大包裝一定划算嗎', h: '園遊會要做蛋餅,需要 30 顆雞蛋。30 顆的大盒看起來很划算,算算看每一顆多少元,再決定。', sl: 10, wal: 300,
    kn: '香港的消費者保護機構比較了超級市場的 12 類包裝食品,2021 年公布結果:大包裝的單價不一定比小包裝便宜。看到大包裝,還是要自己算單價。',
    nd: [{ n: '雞蛋', q: 30, u: '顆', lb: ['每 1 顆', 1, 0, 15, .5], o: [{ s: 0, n: '雞蛋', e: '🥚', q: 6, qt: '6 顆', un: '盒', p: 36 }, { s: 1, n: '雞蛋', e: '🥚', q: 10, qt: '10 顆', un: '盒', p: 65 }, { s: 1, n: '雞蛋', e: '🥚', q: 30, qt: '30 顆', un: '盒', p: 210 }] }] },
  { ch: 5, t: '買太多會吃不完', h: '家裡一個月吃 3 公斤白米,這次買 2 個月的量,最多 8 公斤。草莓今天要吃 400 公克,最多 600 公克。單價最低的,不一定適合你家。', sl: 15, wal: 1000,
    kn: '農糧署提醒,不要一次買太多米。米放太久品質會變差,也容易長[ㄓㄤˇ]蟲;短時間吃不完,要放冰箱冷藏。',
    nd: [{ n: '白米', q: 6, mx: 8, mxt: '白米買太多了,放太久品質會變差,也容易長[ㄓㄤˇ]蟲。', u: '公斤', lb: ['每 1 公斤', 1, 40, 100, 1], o: [{ s: 0, n: '白米', e: '🍚', q: 2, qt: '2 公斤', un: '包', p: 140 }, { s: 1, n: '白米', e: '🍚', q: 3, qt: '3 公斤', un: '包', p: 204 }, { s: 1, n: '白米', e: '🍚', q: 10, qt: '10 公斤', un: '包', p: 600 }] },
      { n: '草莓', q: 400, mx: 600, mxt: '草莓買太多了,今天吃不完,放壞就浪費了。', u: '公克', lb: ['每 100 公克', 100, 0, 60, 1], o: [{ s: 0, n: '草莓', e: '🍓', q: 400, qt: '400 公克', un: '盒', p: 140 }, { s: 1, n: '草莓', e: '🍓', q: 1000, qt: '1 公斤', un: '盒', p: 300 }] }] },
  { ch: 5, t: '斤和公斤', h: '一個寫一斤多少元,一個寫一公斤多少元,單位不同不能直接比。一斤是 600 公克,一公斤是 1000 公克。紅豆要 900 公克,散[ㄙㄢˇ]裝的用滑桿秤重。', sl: 4, wal: 300,
    kn: '一斤是 600 公克,一公斤是 1000 公克。牌子上的數字比較小,可能只是分[ㄈㄣˋ]量比較少。先換成一樣的單位,再比價錢。',
    nd: [{ n: '紅豆', q: 900, u: '公克', lb: ['每 100 公克', 100, 0, 30, 1], o: [{ s: 0, n: '散[ㄙㄢˇ]裝紅豆', e: '🫘', q: 600, qt: '一斤', w: 1, p: 90 }, { s: 1, n: '散[ㄙㄢˇ]裝紅豆', e: '🫘', q: 1000, qt: '一公斤', w: 1, p: 140 }, { s: 0, n: '袋裝紅豆', e: '🫘', q: 500, qt: '500 公克', un: '包', p: 80 }] }] },
  { ch: 5, t: '真正吃得到多少', h: '蝦殼和花生殼不能吃。牌子上寫了剝完剩多少,先算出吃得到幾公克,再算單價。要蝦肉 600 公克、花生仁 300 公克。', sl: 5, wal: 600,
    kn: '帶殼的看起來便宜,可是殼的重量也算在裡面。先乘上剝完剩下的百分率,才知道真正吃得到的部分要多少錢。這次蝦子買帶殼的省,花生卻是剝好的省,所以每一樣都要算。',
    nd: [{ n: '蝦肉', q: 600, u: '公克', lb: ['吃得到的每 100 公克', 100, 0, 80, 1], o: [{ s: 0, n: '帶殼蝦', e: '🦐', q: 1000, qt: '1 公斤', un: '盒', p: 300, keep: .6 }, { s: 1, n: '蝦仁', e: '🍤', q: 300, qt: '300 公克', un: '盒', p: 165 }, { s: 1, n: '帶頭蝦', e: '🦐', q: 500, qt: '500 公克', un: '盒', p: 140, keep: .5 }] },
      { n: '花生仁', q: 300, u: '公克', lb: ['吃得到的每 100 公克', 100, 0, 30, 1], o: [{ s: 0, n: '帶殼花生', e: '🥜', q: 400, qt: '400 公克', un: '包', p: 45, keep: .75 }, { s: 1, n: '花生仁', e: '🥜', q: 300, qt: '300 公克', un: '包', p: 42 }] }] },
  { ch: 5, t: '比價高手', h: '三樣東西一起比。白米要 4 公斤、雞蛋 20 顆、蝦肉 300 公克。單價低的,買到夠用的量以後,總價不一定最低,兩個都要想。', sl: 10, wal: 1000,
    kn: '比價有三步:換成一樣的單位,算出單價,最後看看「買到夠用的量」一共要多少錢。',
    nd: [{ n: '白米', q: 4, u: '公斤', lb: ['每 1 公斤', 1, 40, 100, 1], o: [{ s: 0, n: '白米', e: '🍚', q: 2, qt: '2 公斤', un: '包', p: 130 }, { s: 1, n: '白米', e: '🍚', q: 5, qt: '5 公斤', un: '包', p: 300 }] },
      { n: '雞蛋', q: 20, u: '顆', lb: ['每 1 顆', 1, 0, 15, .5], o: [{ s: 0, n: '雞蛋', e: '🥚', q: 10, qt: '10 顆', un: '盒', p: 70 }, { s: 1, n: '雞蛋', e: '🥚', q: 20, qt: '20 顆', un: '盒', p: 130 }] },
      { n: '蝦肉', q: 300, u: '公克', lb: ['吃得到的每 100 公克', 100, 0, 80, 1], o: [{ s: 0, n: '蝦仁', e: '🍤', q: 100, qt: '100 公克', un: '盒', p: 52 }, { s: 1, n: '帶殼蝦', e: '🦐', q: 500, qt: '500 公克', un: '盒', p: 150, keep: .6 }] }] },
  { ch: 6, t: '看月份找當季', h: '現在是 1 月。當季的才有打折,看看產期有沒有包含 1 月。產期 11~1 月,就是從 11 月到隔年 1 月。水果選一種買 1 公斤,點心選一種買 1 公斤。', sl: 6, wal: 300, sea: { m: 1, r: [.8, .7] },
    kn: '農糧署的資料寫著,台灣的草莓產期是 12 月到隔年 4 月,橘子是 11 月到隔年 1 月,芒果是 4 月到 8 月。農業部也建議選購當令、供應[ㄧㄥˋ]量充足的水果,價錢相對便宜。',
    nd: [{ n: '水果', q: 1, u: '公斤', lb: ['現在 1 公斤', 1, 0, 150, 1], o: [{ s: 0, n: '橘子', e: '🍊', q: 1, qt: '1 公斤', un: '袋', p: 90, sea: [11, 1] }, { s: 1, n: '草莓', e: '🍓', q: 1, qt: '1 公斤', un: '袋', p: 110, sea: [12, 4] }, { s: 1, n: '芒果', e: '🥭', q: 1, qt: '1 公斤', un: '袋', p: 100, sea: [4, 8] }] },
      { n: '點心', q: 1, u: '公斤', lb: ['現在 1 公斤', 1, 0, 150, 1], o: [{ s: 0, n: '小番茄', e: '🍅', q: 1, qt: '1 公斤', un: '袋', p: 60, sea: [12, 3] }, { s: 1, n: '地瓜', e: '🍠', q: 1, qt: '1 公斤', un: '袋', p: 60, sea: [12, 3] }, { s: 1, n: '栗子', e: '🌰', q: 1, qt: '1 公斤', un: '袋', p: 80, sea: [8, 10] }] }] },
  { ch: 6, t: '打折和降價', h: '打 75 折是付原價的 75%,降價 25% 是少付 25%。先算出折扣後的價錢。要買芒果 1 盒、茄子 3 包。', sl: 5, wal: 600,
    kn: '打 75 折和降價 25% 是一樣的意思,都是付原價的 75%。折扣的數字很吸引人,可是原價不一樣,還是要算出最後付多少。',
    nd: [{ n: '芒果', q: 1, u: '盒', lb: ['折扣後 1 盒', 1, 200, 400, 5], o: [{ s: 0, n: '芒果', e: '🥭', q: 1, qt: '1 盒', un: '盒', p: 400, d: ['x', .75] }, { s: 1, n: '芒果', e: '🥭', q: 1, qt: '1 盒', un: '盒', p: 350, d: ['m', 40] }, { s: 1, n: '芒果', e: '🥭', q: 1, qt: '1 盒', un: '盒', p: 380, d: ['p', 25] }] },
      { n: '茄子', q: 3, u: '包', lb: ['折扣後 1 包', 1, 0, 50, 1], o: [{ s: 0, n: '茄子', e: '🍆', q: 1, qt: '1 包', un: '包', p: 30, d: ['x', .9] }, { s: 1, n: '茄子', e: '🍆', q: 1, qt: '1 包', un: '包', p: 40, d: ['x', .65] }] }] },
  { ch: 6, t: '買幾送幾', h: '買 3 送 1,是付 3 根的錢拿到 4 根。算出平均一根多少元。玉米要 6 根、檸檬要 5 顆,不一定要在同一個棚子買。', sl: 3, wal: 300,
    kn: '買 3 送 1,要剛好拿 4 根的倍數才最划算。多出來的那幾根,可以改用別的買法,分開買反而更省。',
    nd: [{ n: '玉米', q: 6, u: '根', lb: ['平均 1 根', 1, 0, 40, 1], o: [{ s: 0, n: '玉米', e: '🌽', q: 1, qt: '1 根', un: '根', p: 20, d: ['g', 3, 1] }, { s: 1, n: '玉米', e: '🌽', q: 1, qt: '1 根', un: '根', p: 24, d: ['g', 2, 1] }, { s: 1, n: '特價玉米', e: '🌽', q: 1, qt: '1 根', un: '根', p: 17 }] },
      { n: '檸檬', q: 5, u: '顆', lb: ['平均 1 顆', 1, 0, 40, 1], o: [{ s: 0, n: '檸檬', e: '🍋', q: 1, qt: '1 顆', un: '顆', p: 15, d: ['g', 4, 1] }, { s: 1, n: '檸檬', e: '🍋', q: 1, qt: '1 顆', un: '顆', p: 13 }] }] },
  { ch: 6, t: '第二件半價', h: '兩個棚子的原價一樣,藍棚第二件半價,橘棚每件打 8 折。葡萄要 2 盒,茄子要 3 包。買雙數[ㄕㄨˋ]和買單數[ㄕㄨˋ],划算的買法一樣嗎?', sl: 4, wal: 500,
    kn: '第二件半價,兩件平均起來是打 75 折。買兩件比打 8 折省;買三件的時候,第三件又變回原價,就要重新想。',
    nd: [{ n: '葡萄', q: 2, u: '盒', lb: ['平均 1 盒', 1, 0, 150, 1], o: [{ s: 0, n: '葡萄', e: '🍇', q: 1, qt: '1 盒', un: '盒', p: 100, d: ['h', .5] }, { s: 1, n: '葡萄', e: '🍇', q: 1, qt: '1 盒', un: '盒', p: 100, d: ['x', .8] }] },
      { n: '茄子', q: 3, u: '包', lb: ['平均 1 包', 1, 0, 60, 1], o: [{ s: 0, n: '茄子', e: '🍆', q: 1, qt: '1 包', un: '包', p: 40, d: ['h', .5] }, { s: 1, n: '茄子', e: '🍆', q: 1, qt: '1 包', un: '包', p: 40, d: ['x', .8] }] }] },
  { ch: 6, t: '滿額折抵', h: '橘棚每一樣都比較便宜,可是藍棚買滿 300 元可以折 60 元。芒果、葡萄、茄子各要 1 份,想想看怎麼分開買最省。結帳前要自己算總價。', sl: 6, wal: 500, full: { s: 0, at: 300, off: 60 }, tot: [200, 500, 1],
    kn: '滿額折抵,總價剛好超過規定的金額最划算,不用全部都在同一個棚子買。也不要為了湊滿額,買用不到的東西。',
    nd: [['芒果', '🥭', '盒', 180, 170], ['葡萄', '🍇', '盒', 125, 110], ['茄子', '🍆', '包', 60, 45]].map(([n, e, un, a, b]) => ({ n, q: 1, u: un, o: [{ s: 0, n, e, q: 1, qt: '1 ' + un, un, p: a }, { s: 1, n, e, q: 1, qt: '1 ' + un, un, p: b }] })) },
  { ch: 6, t: '市場大採買', h: '現在是 12 月,藍棚的當季水果打 8 折。雞蛋要 10 顆、虱目魚秤 450 公克、水果選一種買 2 袋,也可以各買 1 袋。這次沒有單價牌,自己算總價,最後檢查找的錢。', sl: 8, wal: 500, sea: { m: 12, r: [.8, 1] }, tot: [150, 500, 1], chg: 1,
    rules: ['買齊清單上的東西', '沒有超過預算,最多算錯 1 次', '用最省的買法,總價和找的錢都一次算對'],
    kn: '比單價、換單位、看產期、算折扣、檢查找錢,全部都用上了。下次和家人上市場,可以真的算算看。',
    nd: [{ n: '雞蛋', q: 10, u: '顆', o: [{ s: 0, n: '雞蛋', e: '🥚', q: 10, qt: '10 顆', un: '盒', p: 70 }, { s: 1, n: '雞蛋', e: '🥚', q: 6, qt: '6 顆', un: '盒', p: 39 }] },
      { n: '虱目魚', q: 450, u: '公克', o: [{ s: 0, n: '虱目魚', e: '🐟', q: 600, qt: '一斤', w: 1, p: 120 }, { s: 1, n: '虱目魚', e: '🐟', q: 100, qt: '100 公克', w: 1, p: 18 }] },
      { n: '水果', q: 2, u: '袋', o: [{ s: 0, n: '橘子', e: '🍊', q: 1, qt: '1 袋', un: '袋', p: 60, sea: [11, 1] }, { s: 1, n: '小番茄', e: '🍅', q: 1, qt: '1 袋', un: '袋', p: 62, d: ['h', .5] }] }] }
];
MK.NEW.forEach((L, i) => MGL.calc.push(Object.assign(L, { i: 15 + i, n: i % 6 + 1, nw: 1, rules: L.rules || MK.R1 })));
MK.CH.push({ n: '比單價', e: '🏷️', know: '' }, { n: '當季特賣', e: '🍊', know: '' });
MG_NEW.calc = 16;
MG_CH.calc = [{ n: '市場跑腿', em: '🛒', k: 15 }, { n: '比單價', em: '🏷️', k: 6 }, { n: '當季特賣', em: '🍊', k: 6 }];

MK.play = (play, done, loc, Ls) => {
  MK.css();
  const L = Ls[0], CH = MK.CH[L.ch], bud = MK.bud(L), best = MK.bestN(L), cart = L.nd.map(nd => nd.o.map(() => 0)), tag = L.nd.map(nd => nd.o.map(() => ({ v: null, bad: 0, ok: false })));
  let stopped = false, view = 'shop', sel = null, miss = 0, tv = null, tbad = 0, chgOk = true, give = 0, fin = false;
  const cost = () => MK.total(L, cart), tagged = L.nd.some(nd => nd.lb), all = f => L.nd.forEach((nd, i) => nd.o.forEach((o, j) => f(nd, o, i, j)));
  const SAY = { '×': '乘以', '÷': '除以', '+': '加', '−': '減', '=': '等於' }, tell = (t, ms = 5200) => { play.parentElement && document.querySelectorAll('.toast').forEach(e => e.remove()); toast(t, ms); say(t.replace(/ ?([×÷+−=]) ?/g, (m, c) => SAY[c])); };
  const num = (o, n) => o.w ? n + ' 公克' : n + ' ' + o.un, buyT = c => L.nd.map((nd, i) => nd.o.map((o, j) => c[i][j] ? MK.SHOP[o.s][1] + '的' + o.n + (o.w ? '' : nd.o.some(q => q !== o && q.s === o.s) || o.q > 1 ? '（' + o.qt + '）' : '') + ' ' + num(o, c[i][j]) : '').filter(Boolean).join('、')).join('、');
  const slip = n => { miss += n; perfMiss(); SND.soft(); };
  play.innerHTML = `<div class="say" style="left:62px;top:0;width:900px;text-align:center;font-size:24px;box-sizing:border-box;padding:0 20px;background:rgba(255,251,232,.94)">${CH.e} ${zh(CH.n + ':' + L.t)}</div><div id="mn"></div>`;
  const root = play.querySelector('#mn');
  const promo = s => L.full && L.full.s === s ? `:滿 ${L.full.at} 元折 ${L.full.off} 元` : L.sea && L.sea.r[s] < 1 ? ':當季的打 ' + MK.zhe(L.sea.r[s]) : '';
  const info = () => `<div class="mkp mkin"><div>🧾 ${L.nd.map((nd, i) => { const h = MK.have(nd, cart[i]); return `<span class="q ${h >= nd.q && h <= (nd.mx || 1e9) ? 'y' : ''}">${zh(nd.n + ' ' + nd.q + (nd.mx ? '~' + nd.mx : '') + ' ' + nd.u)}<small>${zh(h ? '(有 ' + Math.round(h * 10) / 10 + ')' : '')}</small></span>`; }).join('')}</div>
    <div>💰 ${zh('預算 ' + bud + ' 元')}<i class="gap"></i>👛 ${zh('錢包 ' + L.wal + ' 元')}${L.sea ? '<i class="gap"></i>📅 ' + zh('現在 ' + L.sea.m + ' 月') : ''}</div>${promo(0) || promo(1) ? '<div>' + [0, 1].filter(promo).map(s => MK.SHOP[s][0] + ' ' + zh(MK.SHOP[s][1] + promo(s))).join('<i class="gap"></i>') + '</div>' : ''}</div>`;
  const tagT = (nd, t) => `<small>${zh(nd.lb[0].replace(/^(吃得到的)?每 /, '').replace(/^(現在|折扣後).*/, '$1').replace(/ /g, ''))}</small><b>${t.ok ? '✔ ' : t.bad && t.v != null ? '✗ ' : ''}${t.v == null ? '?' : t.v} ${zh('元')}</b>`;
  function shop() {
    view = 'shop'; const col = L.nd.length === 3, rows = col ? 2 : L.nd.length, cols = col ? 3 : Math.max(...L.nd.map(nd => nd.o.length)), W = cols === 3 ? 318 : 484, top = promo(0) || promo(1) ? 160 : 130, H = rows === 1 ? 300 : (522 - top - 8) / 2;
    root.innerHTML = info() + `<div id="mkg"></div><div class="mkp" id="mkpn"></div><div id="mkbar"></div>`;
    const g = root.querySelector('#mkg');
    all((nd, o, i, j) => {
      const c = document.createElement('div'), [r, k] = col ? [j, i] : [i, j], n = cart[i][j]; c.className = 'mkp mkcd'; c.style.cssText = `left:${24 + k * (W + 11)}px;top:${top + r * (H + 8)}px;width:${W}px;height:${H}px;border-color:${MK.SHOP[o.s][2]}`;
      c.innerHTML = `${rows === 1 ? `<div class="g">${o.e}</div>` : ''}<div class="t">${rows === 1 ? '' : `<span class="e" style="font-size:28px">${o.e}</span>`}<span>${zh(o.n)}</span><em style="background:${MK.SHOP[o.s][2]}">${zh(MK.SHOP[o.s][1])}</em></div><div class="p">${zh((o.w || o.q === 1 && o.qt.endsWith(o.un) ? '' : '一' + o.un + ' ') + o.qt + ' ' + o.p + ' 元')}${o.d ? ' <u>' + zh(MK.dealT(o.d)) + '</u>' : ''}${o.sea ? ' <s>' + zh('產期 ' + o.sea.join('~') + ' 月') + '</s>' : o.keep ? ' <s>' + zh('剝完剩 ' + Math.round(o.keep * 100) + '%') + '</s>' : ''}</div><div class="r"></div>`;
      const R = c.querySelector('.r'), add = (cls, html, fn, lab) => { const b = document.createElement('button'); b.className = cls; b.innerHTML = html; if (lab) b.setAttribute('aria-label', lab); b.onclick = () => { if (stopped || view !== 'shop') return; SND.pop(); fn(); }; R.appendChild(b); return b; };
      const on = k => sel && sel.k === k && sel.i === i && sel.j === j ? ' on' : '';
      if (nd.lb) { const t = tag[i][j]; add('mktg' + (t.ok ? ' ok' : t.bad ? ' bad' : '') + on('t'), tagT(nd, t), () => { if (t.ok) { tell(MK.how(L, nd, o, true)); return; } sel = { k: 't', i, j }; shop(); }); }
      if (o.w) add('mktg w' + on('g'), `<small>⚖️ ${zh('秤重')}</small><b>${n} ${zh('公克')}</b>`, () => { sel = { k: 'g', i, j }; shop(); });
      else { const set = d => { cart[i][j] = Math.min(12, Math.max(0, n + d)); shop(); }; add('mkb', '−', () => set(-1), '少買一份'); R.insertAdjacentHTML('beforeend', `<b class="n">${n}</b>`); add('mkb', '+', () => set(1), '多買一份'); }
      g.appendChild(c);
    });
    panel();
    const bar = root.querySelector('#mkbar'); put(bar, btn('清空', 24, 604, () => { cart.forEach(c => c.fill(0)); shop(); }, '')); put(bar, btn('📋 說明', 250, 604, intro, '')); put(bar, btn('🧮 結帳', 760, 604, check, 'go'));
  }
  // 下面的大滑桿:現在點到的單價牌或秤
  function panel() {
    const p = root.querySelector('#mkpn');
    if (!sel) { p.innerHTML = `<div style="width:100%;text-align:center">${zh(tagged ? '點一張單價牌,用滑桿寫上你算出來的數字' : L.nd.some(nd => nd.o.some(o => o.w)) ? '點秤重,用滑桿決定要買幾公克' : '每一樣要在哪個棚子買?按加號放進籃子')}</div>`; return; }
    const nd = L.nd[sel.i], o = nd.o[sel.j], t = tag[sel.i][sel.j], g = sel.k === 'g', [, , lo, hi, st] = g ? [0, 0, 0, 1500, 50] : nd.lb;
    p.innerHTML = `<div>${zh(MK.SHOP[o.s][1] + '的' + o.n)}<br><small>${zh(g ? '要秤幾公克?' : nd.lb[0] + '幾元?')}</small></div>`;
    p.appendChild(MK.slider(550, lo, hi, st, g ? cart[sel.i][sel.j] : t.v, v => {
      if (g) cart[sel.i][sel.j] = v; else { t.v = v; t.bad = 0; }
      const e = root.querySelector('.mktg.on'), b = e && e.querySelector('b'); if (e) e.classList.remove('bad'); if (b) b.innerHTML = v + ' ' + zh(g ? '公克' : '元');
      if (g) root.querySelector('.mkin').outerHTML = info();
    }));
  }
  function check() {
    if (stopped || view !== 'shop') return;
    const no = t => { SND.soft(); tell(t); };
    for (const [i, nd] of L.nd.entries()) { const h = MK.have(nd, cart[i]); if (h < nd.q) return no(`${nd.n}還不夠,要 ${nd.q} ${nd.u},還差 ${Math.round((nd.q - h) * 10) / 10} ${nd.u}。`); }
    let un = 0; all((nd, o, i, j) => { if (nd.lb && tag[i][j].v == null) un++; }); if (un) return no(`還有 ${un} 張單價牌沒有寫。先算好再結帳,才知道買的是不是最划算。`);
    for (const [i, nd] of L.nd.entries()) if (nd.mx && MK.have(nd, cart[i]) > nd.mx) { slip(1); return tell(nd.mxt + '最多 ' + nd.mx + ' ' + nd.u + ',放一些回去吧。'); }
    if (cost() > L.wal) return no(`錢不夠。這些要 ${cost()} 元,錢包只有 ${L.wal} 元,還差 ${cost() - L.wal} 元。放一些回去再結帳。`);
    let bad = 0, msg = ''; all((nd, o, i, j) => {
      const t = tag[i][j]; if (!nd.lb || t.ok) return; const a = MK.unitO(L, nd, o);
      if (t.v === a) { t.ok = true; return; }
      bad++; t.miss = (t.miss || 0) + 1; t.bad = 1; const again = t.miss > 1; if (again) { t.v = a; t.ok = true; }      // 錯兩次就把算法和答案寫出來,不會卡住
      if (!msg) { sel = again ? null : { k: 't', i, j }; msg = `${MK.SHOP[o.s][1]}的${o.n}（${o.qt}）要再算一次。${MK.how(L, nd, o, again)}`; }
    });
    if (bad) { slip(bad); shop(); return tell(msg, 9000); }
    SND.ok(); sel = null; L.tot ? total() : receipt();
  }
  const box = html => { root.innerHTML = info() + `<div class="mkp mkbx">${html}</div><div id="mkbar"></div>`; return root.querySelector('#mkbar'); };
  const lines = money => { let h = ''; all((nd, o, i, j) => { const n = cart[i][j]; if (n) h += `<div>${o.e} ${zh(MK.SHOP[o.s][1] + ' ' + o.n + (o.w || o.q === 1 ? '' : '（' + o.qt + '）') + ' ' + num(o, n))}<u>${zh([MK.dealT(o.d), MK.seaR(L, o) < 1 ? '當季 ' + MK.zhe(MK.seaR(L, o)) : ''].filter(Boolean).join(''))}</u>${money ? `<b>${MK.costO(L, o, n)} ${zh('元')}</b>` : `<b>${zh((o.w ? o.qt : '一' + o.un) + ' ' + o.p + ' 元')}</b>`}</div>`; }); const F = L.full, s = F ? L.nd.reduce((a, nd, i) => a + nd.o.reduce((x, o, j) => x + (o.s === F.s ? MK.costO(L, o, cart[i][j]) : 0), 0), 0) : 0; return h + (money && F && s >= F.at ? `<div>${MK.SHOP[F.s][0]} ${zh(`滿 ${F.at} 元`)}<b>−${F.off} ${zh('元')}</b></div>` : ''); };
  const back = bar => put(bar, btn('← 放回去再想想', 24, 604, () => { shop(); }, ''));
  function intro() { view = 'intro'; put(box(`<h3>${CH.e} ${zh(L.t)}</h3><p>${zh(L.h)}</p><p>${zh(tagged ? '先寫單價牌,再決定要買哪一個。按「提示」會算一次給你看。' : '按「提示」會告訴你最省的買法。')}</p>`), btn('🛒 開始採買', 390, 604, () => { shop(); }, 'go')); say(L.h); }
  // 自己算總價
  function total() {
    view = 'total'; tv = null; tbad = 0; const bar = box(`<h3>🧮 ${zh('自己算:一共要付多少元?')}</h3>${lines(false)}<h3 id="mktv">? ${zh('元')}</h3>`), [lo, hi, st] = L.tot;
    const sl = MK.slider(900, lo, hi, st, null, v => { tv = v; root.querySelector('#mktv').innerHTML = v + ' ' + zh('元'); }); root.querySelector('.mkbx').appendChild(sl);
    back(bar); put(bar, btn('✅ 算好了', 760, 604, () => {
      if (tv == null) { SND.soft(); tell('先用滑桿選出你算的總價。'); return; }
      if (tv === cost()) { SND.ok(); receipt(); return; }
      slip(1); if (++tbad > 1) { receipt(); tell(`這樣一共是 ${cost()} 元,看看每一樣各要多少錢。`); return; }
      tell('總價不對。每一樣先算好,再加起來。' + (L.full ? '記得看藍棚有沒有滿額。' : '記得看有沒有特賣。'), 6000);
    }, 'go'));
  }
  // 小單子:先看一共多少,還可以放回去
  function receipt() {
    view = 'pay'; const c = cost(), bar = box(`<h3>🧾 ${zh('小單子')}</h3>${lines(true)}<h3>${zh(`一共 ${c} 元,預算 ${bud} 元`)}${c > bud ? '<br><span style="color:#b3401a">' + zh(`超過預算 ${c - bud} 元`) + '</span>' : ''}</h3>`);
    say(`一共 ${c} 元。`); back(bar); put(bar, btn('💰 付錢', 760, 604, () => L.chg ? change() : win(), 'go'));
  }
  function change() {
    view = 'chg'; const right = L.wal - cost(); give = right + rand(right < 10 ? [10, 0] : [-10, 10, 0]);      // 有時候找對、有時候找錯
    const bar = box(`<h3>${zh(`你付了 ${L.wal} 元,東西一共 ${cost()} 元。老闆找你這些錢,對嗎?`)}</h3><div id="mkcn"></div>`), cn = root.querySelector('#mkcn');
    MK.change('tw', give).forEach(v => { const e = MK.moneyEl('tw', v); e.style.position = 'relative'; e.style.cursor = 'default'; cn.appendChild(e); });
    say(`你付了 ${L.wal} 元,東西一共 ${cost()} 元。老闆找你這些錢,對嗎?`);
    const v = ok => () => { if (view !== 'chg') return; const wr = give !== right; if (ok === wr) { chgOk = false; slip(1); } else SND.ok(); win(`應該找 ${right} 元,老闆找了 ${give} 元,` + (wr ? (give < right ? '少' : '多') + '找了 10 元,已經請老闆改好了。' : '沒有錯。')); };
    put(bar, btn('✅ 找對了', 250, 604, v(true), '')); put(bar, btn('🙋 找錯了!', 600, 604, v(false), ''));
  }
  function win(pre = '') {
    view = 'end'; fin = true; const c = cost(), top = c === best.cost;
    const m = pre + `一共花了 ${c} 元。` + (top ? '這就是最省的買法!' : `最省只要 ${best.cost} 元:${buyT(best.carts[0])}。`);
    const bar = box(`<h3>${top ? '🎉' : '👍'} ${zh('東西都買齊了!')}</h3><p>${zh(m)}</p><p>💡 ${zh(L.kn)}</p>`); say(m + L.kn);
    put(bar, btn('✅ 完成', 420, 604, () => { if (view !== 'end') return; view = 'done'; const ok2 = c <= bud && miss <= 1, ok3 = ok2 && top && !miss && chgOk; done({ sc: ok3 ? 1 : ok2 ? .8 : .6, ok: [ok2, ok3], rules: L.rules }); }, 'go'));
  }
  intro();
  window.__mk = { L, cart, tag, best, bud, get view() { return view; }, get miss() { return miss; }, get give() { return give; }, get cost() { return cost(); }, shop };
  return {
    stop() { stopped = true; },
    hint() {
      if (fin || stopped) return;
      if (view === 'intro') shop();
      if (view === 'shop') {
        let q = null; all((nd, o, i, j) => { if (!nd.lb || tag[i][j].ok || tag[i][j].v === MK.unitO(L, nd, o)) return; if (!q || sel && sel.i === i && sel.j === j) q = [nd, o]; });
        tell(q ? `${MK.SHOP[q[1].s][1]}的${q[1].n}（${q[1].qt}）:${MK.how(L, q[0], q[1], true)}` : '最省的買法:' + buyT(best.carts[0]), 9000); return;
      }
      if (view === 'chg') { tell(`付的錢減掉東西的錢:${L.wal} − ${cost()} = ${L.wal - cost()} 元。數一數老闆找了多少。`, 7000); return; }
      const parts = []; all((nd, o, i, j) => { if (cart[i][j]) parts.push(MK.costO(L, o, cart[i][j])); }); const s = MK.sum(parts);
      tell(view === 'total' ? parts.join(' + ') + (s > cost() ? ` − ${s - cost()}` : '') + ` = ${cost()} 元` : cost() > best.cost ? '還有更省的買法,可以按「放回去再想想」' : '這已經是最省的買法了', 7000);
    }
  };
};
{ const old = GAMES.calc; GAMES.calc = (p, d, l, A) => A[0] && A[0].nw ? MK.play(p, d, l, A) : old(p, d, l, A); }
