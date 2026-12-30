'use strict';
/* ===== 蔬果攤小幫手(E-10):三個一樣的放進菜籃就消掉,菜籃只有 7 格。當季的蔬果多又發光,非當季的少又貴。=====
   VG.CH:6 章(春夏秋冬、年夜飯、日本京都)共 19 關。
   關卡的「堆法」不是存起來的,是用 seed 現場算出來(VG.gen,純函式,每次算出一樣的結果);
   算的時候先決定拿的順序,再照順序分配蔬果,所以一定有一條「菜籃從沒超過 pk 格」的解。
   shortcut: 沒有圖檔的蔬果(枇杷、荔枝…)用 CSS 色塊+形狀代替,旁邊都有名字;之後有美術圖再換 VG.icon。 */
const VG = {};
const VEG_N3 = { stall: 16, bag: 14 };      // 三個字以上的菜名字級(px):攤位上、菜籃裡。iPad 試玩後要微調,改這裡就好
// 名字, emoji(沒有就用色塊), 顏色, 形狀(o 圓、l 葉子、e 長條、p 尖尖的)
VG.IT = {
  berry: ['草莓', '🍓'], loquat: ['枇杷', '', '#f5a623', 'o'], mulberry: ['桑椹', '', '#5e2a84', 'o'], cabbage: ['高麗菜', '🥬'], bamboo: ['竹筍', '', '#c9b27a', 'p'],
  mango: ['芒果', '🥭'], melon: ['西瓜', '🍉'], lychee: ['荔枝', '', '#e0425a', 'o'], pine: ['鳳梨', '🍍'], kale: ['空心菜', '', '#5aa84a', 'l'], luffa: ['絲瓜', '', '#9ccc65', 'e'], corn: ['玉米', '🌽'],
  pomelo: ['文旦', '', '#e8d84a', 'o'], persimmon: ['柿子', '', '#f58a1f', 'o'], sugarapple: ['釋迦', '', '#a5c46a', 'o'], zizania: ['茭白筍', '', '#ece8c8', 'e'], sweetpotato: ['地瓜', '🍠'],
  tangerine: ['橘子', '🍊'], wax: ['蓮霧', '', '#e84a85', 'o'], tomato: ['番茄', '🍅'], radish: ['白蘿蔔', '', '#f4f4f0', 'e'], spinach: ['菠菜', '', '#2e8b3d', 'l'], tonghao: ['茼蒿', '', '#6fbf5a', 'l'],
  cherry: ['櫻桃', '🍒'], edamame: ['毛豆', '', '#7cc24a', 'e'], eggplant: ['茄子', '🍆'], peach: ['桃子', '🍑'], chestnut: ['栗子', '🌰'], apple: ['蘋果', '🍎'], matsutake: ['松茸', '🍄'], pear: ['梨子', '🍐'],
  napa: ['白菜', '', '#cfe8a8', 'l'], mikan: ['蜜柑', '🍊'], onion: ['新洋蔥', '🧅']
};
VG.TW = [['berry', 'loquat', 'mulberry', 'cabbage', 'bamboo'], ['mango', 'melon', 'lychee', 'pine', 'kale', 'luffa', 'eggplant'],
  ['pomelo', 'persimmon', 'sugarapple', 'zizania', 'sweetpotato'], ['tangerine', 'wax', 'tomato', 'radish', 'spinach', 'tonghao']];
VG.JP = [['berry', 'bamboo', 'onion', 'cabbage'], ['melon', 'edamame', 'eggplant', 'corn', 'peach', 'cherry'], ['chestnut', 'persimmon', 'apple', 'matsutake', 'pear'], ['mikan', 'napa', 'radish', 'spinach']];
// 非當季只從這裡挑:那個季節真的不是產季的才放。很多蔬果跨季(高麗菜、地瓜、番茄全年都有,竹筍夏天也產,草莓冬天就有),不能用「不在這一季的清單上」來判斷
// 台灣照農業部「各月份可供應之國產蔬菜、水果品項參考資料」
VG.NOT = {
  tw: [['pomelo', 'persimmon'], ['berry', 'mulberry', 'persimmon', 'tangerine', 'wax', 'spinach', 'tonghao'], ['loquat', 'mulberry', 'lychee', 'wax'], ['mulberry', 'mango', 'melon', 'lychee', 'luffa', 'pomelo', 'zizania']],
  jp: [['persimmon', 'chestnut', 'matsutake', 'pear'], ['spinach', 'mikan', 'persimmon', 'matsutake'], ['berry', 'bamboo', 'cherry'], ['chestnut', 'pear', 'matsutake', 'peach', 'cherry', 'melon']]
};
VG.SE = ['春', '夏', '秋', '冬']; VG.SEM = ['🌸', '☀️', '🍂', '❄️'];
VG.FACT = {
  berry: '草莓喜歡涼涼的天氣,台灣的草莓從冬天結到春天,苗栗大湖最有名。', loquat: '枇杷在春天成熟,黃橙橙的,果肉很多汁。', mulberry: '桑椹是桑樹的果實,春天成熟,紫黑色的,吃完舌頭會染色。',
  cabbage: '高麗菜喜歡涼爽的天氣,春天的高麗菜葉子軟軟甜甜的。', bamboo: '竹筍是竹子剛冒出來的嫩芽,春天下過雨以後長得特別快。',
  mango: '芒果是夏天的水果,台南玉井是很有名的產地。', melon: '西瓜裡面有好多水分,夏天吃最消暑。', lychee: '荔枝外殼紅紅粗粗的,剝開有白白多汁的果肉,夏天才吃得到。',
  pine: '鳳梨是夏天的水果,台語叫旺來,有「好運來」的意思。', kale: '空心菜的莖是空心的,夏天長得又快又多。', luffa: '絲瓜是夏天的蔬菜,長長的,老了以後可以做成菜瓜布。', corn: '玉米在日本是夏天的蔬菜,甜甜的,可以煮湯也可以烤。',
  pomelo: '文旦在中秋節前後成熟,是中秋節的應景水果。', persimmon: '柿子在秋天變成橘紅色,有的要先去掉澀味才好吃。', sugarapple: '釋迦長得像一顆一顆的佛頭,台東最有名。',
  zizania: '茭白筍是長在水田裡的蔬菜,白白胖胖的,秋天最好吃。', sweetpotato: '地瓜是長在土裡的根,秋天烤起來又香又甜。',
  tangerine: '橘子在冬天成熟,有很多維他命 C。', wax: '蓮霧是冬天到春天的水果,屏東的蓮霧很有名。', tomato: '番茄在冬天到春天最多,生吃、煮湯都好吃。',
  radish: '白蘿蔔在冬天最甜最好吃,最適合煮湯。', spinach: '菠菜喜歡涼涼的天氣,冬天長得最好。', tonghao: '茼蒿是冬天的青菜,吃火鍋的時候常常放。',
  cherry: '日本的櫻桃要到初夏才成熟,山形縣最有名。', edamame: '毛豆就是還沒長老的大豆,日本夏天常常煮來當零嘴。', eggplant: '茄子是夏天的蔬菜,紫紫長長的,日本人很愛吃。',
  peach: '桃子在日本的夏天最好吃,又軟又多汁。', chestnut: '栗子是秋天的味道,日本秋天有很多栗子點心。', apple: '日本的青森縣是有名的蘋果產地。',
  matsutake: '松茸是秋天的菇,味道很香,價錢很貴。', pear: '日本的梨子水分多又脆,秋天成熟。', napa: '白菜是日本冬天吃火鍋的主角。', mikan: '蜜柑是日本冬天的橘子,一家人會圍著暖桌一起吃。',
  onion: '日本春天剛收成的新洋蔥,水分多,也比較不辣,切成薄片就可以生吃。'
};
VG.OFF = '沒有發光的,不是現在這個季節的蔬果。它們有的要從很遠的地方運來,有的要用溫室或冷藏,成本比較高,所以比較貴。先買當季的吧。';
VG.OFFM = '這個不在年夜飯的菜單上,不用買。先買菜單上有的吧。';
VG.CH = [
  { n: '春天的蔬果攤', e: '🌸', know: '春天天氣變暖,草莓、枇杷、桑椹、高麗菜和竹筍,都是這個季節的當季蔬果。當季的蔬果數量多、又新鮮,價錢也比較便宜。三個一樣的放進菜籃就會消掉,菜籃只有 7 格。' },
  { n: '夏天的蔬果攤', e: '☀️', know: '夏天又熱又有太陽,芒果、西瓜、荔枝和鳳梨都甜滋滋的。空心菜、絲瓜和茄子也長得很好。' },
  { n: '秋天的蔬果攤', e: '🍂', know: '秋天涼快下來了,文旦、柿子、釋迦、茭白筍和地瓜都成熟了。' },
  { n: '冬天的蔬果攤', e: '❄️', know: '冬天可以吃橘子、蓮霧和番茄,還有白蘿蔔、菠菜和茼蒿。冬天的青菜又甜又脆。' },
  { n: '年夜飯大採買', e: '🧧', know: '過年的年夜飯,是全家人團圓一起吃的飯。這一章用一整年的蔬果做年夜飯,春夏秋冬各買幾樣,代表一年到頭都有好收成。菜單上的才要買,別的不用買。' },
  { n: '京都的蔬果攤', e: '🗾', know: '日本的四季很分明,每個季節都有「旬」的食物。「旬」就是剛好最好吃的時候。日本的當季蔬果,和台灣不太一樣。' }
];
// 關卡表:[章, 名字, 提示, 季節或選單, 當季種類, 非當季種類, 層數, 菜籃最少需要幾格(生成上限 pk)]
VG.MENU = [['bamboo', 'eggplant', 'sweetpotato', 'radish'], ['loquat', 'luffa', 'zizania', 'tomato', 'spinach', 'cabbage'], ['berry', 'mulberry', 'pine', 'eggplant', 'pomelo', 'sweetpotato', 'tangerine', 'tonghao']];
VG.LV = (() => {
  const R = [
    [0, '春天第一攤', '發光的是春天的蔬果。三個一樣的放進菜籃就消掉,菜籃最多 7 格。', 0, 3, 1, 2, 3], [0, '春天的滋味', '菜籃快滿的時候,先湊齊三個一樣的。', 0, 4, 1, 2, 4], [0, '春天全部到齊', '不是春天的蔬果比較貴,別去拿。', 0, 5, 2, 3, 4],
    [1, '夏天來了', '夏天的蔬果發光了,把它們都買齊。', 1, 4, 1, 2, 3], [1, '西瓜和荔枝', '菜籃裡不同的種類太多,就會滿喔。', 1, 5, 2, 3, 4], [1, '夏天大採買', '夏天的蔬果最多,要想好先拿哪個。', 1, 7, 2, 3, 5],
    [2, '秋天的味道', '秋天的蔬果發光了,把它們都買齊。', 2, 3, 1, 2, 3], [2, '中秋前後', '被壓在下面的,要先拿掉上面的。', 2, 4, 2, 3, 4], [2, '秋天大豐收', '秋天的蔬果都來了。', 2, 5, 2, 3, 5],
    [3, '冬天來了', '冬天的蔬果發光了,把它們都買齊。', 3, 4, 1, 2, 3], [3, '冬天的滋味', '菜籃只有 7 格,別讓它滿了。', 3, 5, 2, 3, 4], [3, '冬天大採買', '冬天的蔬果都來了。', 3, 6, 2, 3, 5],
    [4, '年夜飯的菜單(一)', '年夜飯的菜單上,春夏秋冬各有一樣。只買菜單上的。', 'm0', 4, 2, 2, 3], [4, '年夜飯的菜單(二)', '菜單變長了。蔬果旁邊的小圖,是它的季節。', 'm1', 6, 2, 3, 4], [4, '年夜飯的菜單(三)', '最豐盛的年夜飯,八樣蔬果。', 'm2', 8, 3, 3, 5],
    [5, '京都的春天', '日本春天的蔬果發光了。', 'j0', 4, 2, 2, 4], [5, '京都的夏天', '日本夏天的蔬果發光了。', 'j1', 5, 2, 3, 4], [5, '京都的秋天', '日本秋天的蔬果發光了。', 'j2', 5, 2, 3, 5], [5, '京都的冬天', '日本冬天的蔬果發光了。', 'j3', 4, 3, 3, 5]
  ];
  return R.map(([ch, t, h, s, nin, noff, Z, pk], i, A) => {
    const rg = ch === 5 ? VG.JP : VG.TW; let inK, offK, pool;
    if (typeof s === 'string' && s[0] === 'm') { inK = VG.MENU[+s[1]].slice(); pool = VG.TW.flat().filter(k => !inK.includes(k)); }
    else { const si = typeof s === 'string' ? +s[1] : s, mine = rg[si]; inK = mine.slice(0, nin); pool = VG.NOT[ch === 5 ? 'jp' : 'tw'][si]; }
    offK = pool.slice().sort((a, b) => ((a.charCodeAt(0) * 7 + i * 13 + a.length) % 17) - ((b.charCodeAt(0) * 7 + i * 13 + b.length) % 17)).slice(0, noff);
    return { ch, t, h, s: typeof s === 'string' && s[0] === 'j' ? +s[1] : s, inK, offK, Z, pk, seed: 7001 + i * 97, i, n: A.slice(0, i).filter(x => x[0] === ch).length + 1 };
  });
})();
STAR_RULES.veg = L => L && L.ch === 4 ? ['年夜飯菜單上的全部買齊', '菜籃從來沒有超過 5 格', '菜籃不超過 5 格,而且沒拿菜單上沒有的'] : ['當季的蔬果全部買齊', '菜籃從來沒有超過 5 格', '菜籃不超過 5 格,而且一個非當季的都沒拿'];
MGL.veg = VG.LV;

// ---- 堆法(純函式)----
VG.rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
VG.gen = spec => {
  const rnd = VG.rng(spec.seed), nin = spec.inK.length, noff = spec.offK.length, T = 3 * (nin + noff), Z = spec.Z;
  const sh = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  for (let C = Math.min(9, Math.max(4, Math.ceil(Math.sqrt(T) * 1.5))), R = Math.min(5, Math.max(3, Math.ceil(Math.sqrt(T) * .9))); ; C = Math.min(9, C + 1), R = Math.min(5, R + 1)) {
    const tl = [], sizes = Z === 1 ? [T] : Z === 2 ? [Math.ceil(T * .58)] : [Math.ceil(T * .45)];
    if (Z === 2) sizes.push(T - sizes[0]); if (Z === 3) { const r = T - sizes[0], a = Math.ceil(r * .6); sizes.push(a, r - a); }
    const olap = (a, b) => Math.abs(a.x - b.x) < 1 && Math.abs(a.y - b.y) < 1;
    for (let z = 0; z < Z; z++) {
      const o = z % 2 ? .5 : 0, cand = []; for (let i = 0; i < C - (o ? 1 : 0); i++) for (let j = 0; j < R - (o ? 1 : 0); j++) { const c = { x: o + i, y: o + j, z }; if (z === 0 || tl.some(q => q.z === z - 1 && olap(q, c))) cand.push(c); }
      sh(cand).slice(0, sizes[z]).forEach(c => tl.push(c));
    }
    if (tl.length < T) { // 上面放不滿:補在最下面一層
      const used = new Set(tl.filter(q => q.z === 0).map(q => q.x + ',' + q.y)), more = []; for (let i = 0; i < C; i++) for (let j = 0; j < R; j++) if (!used.has(i + ',' + j)) more.push({ x: i, y: j, z: 0 });
      sh(more).slice(0, T - tl.length).forEach(c => tl.push(c)); if (tl.length < T) continue;
    }
    const above = tl.map((a, i) => tl.map((b, j) => j !== i && b.z > a.z && olap(a, b) ? j : -1).filter(j => j >= 0));
    // 拿的順序:每次從「上面沒東西」的裡面隨便挑;最後面的 3*noff 個就是非當季(它們壓不到當季的)
    const rem = new Set(tl.map((_, i) => i)), order = []; while (rem.size) { const fr = [...rem].filter(i => above[i].every(j => !rem.has(j))); const p = fr[Math.floor(rnd() * fr.length)]; order.push(p); rem.delete(p); }
    const N = 3 * nin;
    for (let tries = 0; tries < 400; tries++) {
      const left = {}, cnt = {}; spec.inK.forEach(k => { left[k] = 3; cnt[k] = 0; }); let rest = 0, ok = true; const kinds = [];
      for (let s = 0; s < N; s++) {
        const cs = spec.inK.filter(k => left[k] > 0 && (cnt[k] === 2 || rest + 1 <= spec.pk)); if (!cs.length) { ok = false; break; }
        const w = cs.map(k => cnt[k] === 2 ? 5 : cnt[k] === 1 ? 3 : 2), tot = w.reduce((a, b) => a + b, 0); let r = rnd() * tot, ci = 0; while (r >= w[ci]) { r -= w[ci]; ci++; }
        const k = cs[ci]; kinds.push(k); left[k]--; cnt[k]++; if (cnt[k] === 3) { cnt[k] = 0; rest -= 2; } else rest++;
      }
      if (!ok) continue;
      const offs = sh(spec.offK.flatMap(k => [k, k, k])), t = tl.map(c => Object.assign({}, c));
      order.forEach((p, s) => { t[p].k = s < N ? kinds[s] : offs[s - N]; t[p].off = s >= N; });
      return { t, above, order, C, R, n: T, nIn: N };
    }
  }
};
VG.init = G => ({ tk: new Array(G.n).fill(0), bag: [], pk: 0, off: 0, left: G.nIn, cleared: null, pre: [] });
VG.free = (G, st, i) => !st.tk[i] && G.above[i].every(j => st.tk[j]);
VG.pick = (G, st, i) => {
  const tk = st.tk.slice(); tk[i] = 1; const k = G.t[i].k, pre = st.bag.concat(k); let bag = pre, left = st.left, cleared = null;
  if (pre.filter(x => x === k).length === 3) { bag = pre.filter(x => x !== k); cleared = k; if (!G.t[i].off) left -= 3; }
  return { tk, bag, pk: Math.max(st.pk, bag.length), off: st.off + (G.t[i].off ? 1 : 0), left, cleared, pre };
};
// 解:mode 0 = 菜籃從沒超過 5 格、不拿非當季;mode 1 = 只要菜籃沒滿(最多 6 格)。回傳 { p: 順序 | null, capped }
VG.solve = (G, st0, mode, cap) => {
  const lim = mode ? 6 : 5, seen = new Set(); let nodes = 0, capped = false;
  const go = st => {
    if (st.left === 0) return [];
    const key = st.tk.join('') + '|' + st.bag.slice().sort().join(','); if (seen.has(key)) return null; seen.add(key);
    if (++nodes > cap) { capped = true; return null; }
    const mv = []; for (let i = 0; i < G.n; i++) if (VG.free(G, st, i) && (mode || !G.t[i].off)) { const c = st.bag.filter(x => x === G.t[i].k).length; mv.push([c === 2 ? 0 : c === 1 ? 1 : 2, G.t[i].off ? 1 : 0, -G.t[i].z, i]); }
    mv.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2] || a[3] - b[3]);
    for (const m of mv) { const s2 = VG.pick(G, st, m[3]); if (s2.bag.length > lim) continue; const r = go(s2); if (r) { r.unshift(m[3]); return r; } if (capped) return null; }
    return null;
  };
  const p = go(st0); return { p, capped };
};

// ---- 畫面 ----
VG.icon = (k, s) => {
  const it = VG.IT[k]; if (it[1]) return `<span style="font-size:${s}px;line-height:1">${it[1]}</span>`;
  const [w, h, br, ex] = { o: [s, s, '50%', ''], l: [s, s * .8, '8% 90% 8% 90%', 'transform:rotate(-20deg);'], e: [s * .5, s, '50%', 'transform:rotate(25deg);'], p: [s * .8, s, '10% 10% 40% 40%', 'clip-path:polygon(50% 0,100% 100%,0 100%);border-radius:0;'] }[it[3]];
  return `<span style="display:inline-block;width:${w}px;height:${h}px;border-radius:${br};background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.55),transparent 45%),${it[2]};box-shadow:inset -3px -4px 6px rgba(0,0,0,.18);${ex}"></span>`;
};
GAMES.veg = (play, done, loc, Ls) => {
  const RS = loadResume(); let si = RS ? Math.min(RS.si || 0, Ls.length - 1) : 0, stopped = false, peak = RS ? RS.peak || 0 : 0, offAll = RS ? RS.off || 0 : 0, busy = false, fin = false, dead = false;
  let L, G, CH, st, hist = [], sz, bx, by, tEls = [], offSaid = false, seen = {};
  if (!document.getElementById('vgcss')) document.head.insertAdjacentHTML('beforeend', `<style id="vgcss">
    .vgt{position:absolute;box-sizing:border-box;border-radius:12px;background:#fffdf5;border:3px solid #d9c9a3;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;transition:opacity .3s,filter .2s,transform .15s;user-select:none;touch-action:manipulation;box-shadow:2px 3px 0 rgba(0,0,0,.25)}
    .vgt.in{border-color:#ffb300;box-shadow:0 0 12px 3px rgba(255,200,40,.85),2px 3px 0 rgba(0,0,0,.25)}.vgt.off{background:#ece6d8;border-color:#b8ad92}
    .vgt.blk{filter:brightness(.5);cursor:not-allowed}.vgt.gone{opacity:0;pointer-events:none;transform:scale(.4)}.vgt.hint{animation:vgh .7s ease-in-out 4}@keyframes vgh{50%{transform:scale(1.15)}}
    .vgt .nm{font-size:12px;line-height:1.1;margin-top:1px;color:#5b4a2a;white-space:nowrap}.vgt .ex{position:absolute;right:-6px;top:-8px;background:#e53935;color:#fff;font-size:12px;border-radius:9px;padding:0 5px}
    .vgs{position:absolute;box-sizing:border-box;border-radius:12px;background:rgba(255,255,255,.18);border:3px dashed rgba(255,255,255,.5);display:flex;align-items:center;justify-content:center}
    .vgs.pop{animation:vgp .4s}@keyframes vgp{50%{transform:scale(1.2);background:rgba(255,230,120,.7)}}</style>`);
  const nm = k => VG.IT[k][0];
  function stage() {
    L = Ls[si] || VG.LV[0]; G = L.G = L.G || VG.gen(L); CH = VG.CH[L.ch]; st = VG.init(G); hist = []; busy = false; fin = false; dead = false; offSaid = false; seen = {};
    sz = Math.min(70, Math.floor(640 / G.C)); bx = 40 + (640 - G.C * sz) / 2; by = 138 + (340 - G.R * sz) / 2;
    play.innerHTML = `<div class="say" style="left:62px;top:0;width:900px;text-align:center;font-size:24px;box-sizing:border-box;padding:0 20px">${Ls.length > 1 ? zh('第' + (si + 1) + '輪') + ' ' : ''}${CH.e} ${zh(CH.n + ':' + L.t)}</div><div id="vgi" class="say" style="left:62px;top:60px;width:900px;text-align:center;font-size:22px;box-sizing:border-box;padding:0 20px"></div>
      <div id="vgp" class="say" style="left:700px;top:120px;width:300px;font-size:20px;box-sizing:border-box;padding:12px 16px;line-height:1.6"></div><div id="vgb"></div><div id="vgk"></div><div id="vgbar"></div>`;
    const bd = document.getElementById('vgb');
    bd.innerHTML = `<div style="position:absolute;left:30px;top:118px;width:660px;height:372px;background:#b98b52;border-radius:20px;border:5px solid #8a6330"></div>`;
    tEls = G.t.map((t, i) => {
      const e = document.createElement('div'); e.className = 'vgt' + (t.off ? ' off' : ' in'); e.style.cssText = `left:${bx + t.x * sz - t.z * 4}px;top:${by + t.y * sz - t.z * 4}px;width:${sz - 4}px;height:${sz - 4}px;z-index:${10 + t.z}`;
      e.innerHTML = VG.icon(t.k, Math.round(sz * .45)) + `<span class="nm">${nm(t.k)}</span>` + (t.off && L.ch !== 4 ? '<span class="ex">貴</span>' : ''); e.onclick = () => pick(i); bd.appendChild(e); return e;
    });
    const kb = document.getElementById('vgk'), bw = 7 * 72 + 6, bl = 30 + (660 - bw) / 2;
    kb.innerHTML = `<div style="position:absolute;left:${bl - 8}px;top:496px;width:${bw + 10}px;height:84px;background:#8a6330;border-radius:0 0 26px 26px;border:5px solid #6a4a20"></div>` + [0, 1, 2, 3, 4, 5, 6].map(j => `<div class="vgs" id="vgs${j}" style="left:${bl + j * 72}px;top:504px;width:66px;height:66px"></div>`).join('');
    const bar = document.getElementById('vgbar'); put(bar, btn('↶ 上一步', 62, 620, undo, '')); put(bar, btn('↺ 重來', 330, 620, restart, ''));
    say(CH.n + '。' + L.t + '。' + L.h + (L.n === 1 ? CH.know : ''));
    render();
  }
  function render(pre) {
    G.t.forEach((t, i) => { const e = tEls[i], fr = VG.free(G, st, i); e.classList.toggle('gone', !!st.tk[i]); e.classList.toggle('blk', !st.tk[i] && !fr); });
    const bag = pre || st.bag; for (let j = 0; j < 7; j++) { const s = document.getElementById('vgs' + j); s.innerHTML = bag[j] ? VG.icon(bag[j], 38) + `<span style="font-size:11px;position:absolute;bottom:2px;color:#fff">${nm(bag[j])}</span>` : ''; s.style.position = 'absolute'; s.style.background = bag.length >= 6 ? 'rgba(229,57,53,.35)' : bag.length >= 5 ? 'rgba(255,179,0,.3)' : ''; }
    const chips = L.inK.map(k => { const done = !G.t.some((t, i) => t.k === k && !st.tk[i]) && !st.bag.includes(k); return `<span style="display:inline-block;margin:2px 6px 2px 0;padding:1px 6px;border-radius:10px;${done ? 'background:#d8f3dc;color:#2e7d32;text-decoration:line-through;opacity:.85' : ''}">${VG.icon(k, 22)} ${zh(nm(k))}${typeof L.s !== 'number' ? VG.SEM[VG.seasonOf(L, k)] : ''}${done ? ' <b style="color:#2e7d32;text-decoration:none;display:inline-block">✓</b>' : ''}</span>`; }).join('');
    document.getElementById('vgp').innerHTML = `${typeof L.s === 'number' ? VG.SEM[L.s] + ' ' + zh((L.ch === 5 ? '日本的' : '') + VG.SE[L.s] + '天的蔬果') : '🧧 ' + zh('年夜飯菜單')}<br>${chips}<div style="font-size:16px;margin-top:6px">${zh(L.ch === 4 ? '發光的是菜單上的。其他的不用買。' : '發光的是要買的。有「貴」的不是這個季節。')}</div>`;
    document.getElementById('vgi').innerHTML = `🧺 ${zh('菜籃 ' + st.bag.length + '/7')}  ·  ${zh('最多用到 ' + st.pk + ' 格')}${st.pk > 5 ? ' ⚠️' : ''}  ·  ${zh('星星:不超過 5 格')}`;
  }
  function pick(i) {
    if (busy || fin || dead) return; if (!VG.free(G, st, i)) { toast('被壓住了,先拿上面的', 1800); return; }
    busy = true; hist.push({ st, peak }); const t = G.t[i], s2 = VG.pick(G, st, i); st = s2; SND.pop(); peak = Math.max(peak, st.pk);
    render(s2.pre); const sl = document.getElementById('vgs' + (s2.pre.length - 1)); if (sl && s2.cleared) sl.classList.add('pop');
    if (t.off) { perfMiss(); if (!offSaid) { offSaid = true; const m = L.ch === 4 ? VG.OFFM : VG.OFF; toast(m, 6000); say(m); } }
    vTimeout(() => {
      if (stopped) return; busy = false; render();
      if (s2.cleared) { SND.ok(); const k = s2.cleared, f = nm(k) + ':' + VG.FACT[k]; toast(f, 4200); if (!seen[k]) { seen[k] = 1; if (!vBusy) say(nm(k) + '。' + VG.FACT[k]); } }
      if (st.left === 0) { win(); return; }
      if (st.bag.length >= 7) { dead = true; perfMiss(); const m = '菜籃滿了!按「上一步」或「重來」,先湊三個一樣的。'; toast(m, 4200); say(m); return; }
      const r = VG.solve(G, st, 1, 120000); if (!r.p && !r.capped) { dead = true; const m = '這樣走不通了,按「上一步」或「重來」試試'; toast(m, 3600); say(m); }
    }, s2.cleared ? 420 : 260);
  }
  function undo() { if (busy || fin) return; const h = hist.pop(); if (!h) { toast('還沒有拿任何一個'); return; } st = h.st; peak = h.peak; dead = false; SND.pop(); render(); }
  function restart() { if (busy || fin) return; if (hist.length) { peak = hist[0].peak; } hist = []; st = VG.init(G); dead = false; SND.pop(); render(); }
  function win() {
    fin = true; SND.ok(); const o = st.off, ok5 = st.pk <= 5; offAll += o;
    const msg = (L.ch === 4 ? '菜單上' : '當季') + '的蔬果都買齊了!' + (ok5 ? '菜籃都沒有超過 5 格,整理得很好。' : '下次試試看,菜籃不要超過 5 格。') + (o ? L.ch === 4 ? '不過有拿到菜單上沒有的喔。' : '不過有拿到不是當季的,比較貴喔。' : ''); toast(msg, 5200); say(msg);
    const last = si + 1 >= Ls.length;
    whenVoiceDone(() => vTimeout(() => {
      if (stopped) return;
      if (!last) { si++; saveResume({ si, peak, off: offAll }); toast('太棒了!下一輪'); vTimeout(() => !stopped && stage(), 900); return; }
      done({ sc: Math.max(.3, 1 - offAll * .1 - (peak > 5 ? .2 : 0)), ok: [peak <= 5, peak <= 5 && offAll === 0], rules: STAR_RULES.veg(L) });
    }, 700));
  }
  stage();
  window.__vg = { get L() { return L; }, get G() { return G; }, get st() { return st; }, get peak() { return peak; }, get off() { return offAll; }, get fin() { return fin; }, pick, undo, solve: () => VG.solve(G, st, 0, 200000).p };
  return {
    stop() { stopped = true; },
    hint() {
      if (fin || busy) return; let r = VG.solve(G, st, 0, 200000); if (!r.p) r = VG.solve(G, st, 1, 200000);
      if (!r.p) { const t = '這樣走不通了,按「上一步」或「重來」試試'; toast(t, 3200); say(t); return; }
      const i = r.p[0]; tEls[i].classList.add('hint'); const t = '先拿這個:' + nm(G.t[i].k); toast(t, 3600); say(t);
    }
  };
};
VG.seasonOf = (L, k) => { const a = L.ch === 5 ? VG.JP : VG.TW; const i = a.findIndex(l => l.includes(k)); return i < 0 ? VG.TW.findIndex(l => l.includes(k)) : i; };

/* ===== 新章:當季小老師(第 20~25 關)、客人點單(第 26~31 關)=====
   牌不發光,要自己判斷。不要的蔬果只有 1~2 個,湊不成三個:壓住別人的要用推車搬走(次數有限),放進菜籃就會一直佔一格。
   VN.IT 蔬果資料、VN.LV 關卡、VN.gen 堆法(固定種子)、VN.solve 求解器;規則都不碰畫面,驗證在 交接工具/solver/veg_check.mjs。 */
const VN = {};
// 名字(對應 ico 的圖), 產期[起, 迄](月;0 = 不拿來考季節), 我們吃的部位或種類
VN.IT = {
  spinach: ['菠菜', [10, 4], '菠菜吃的是嫩葉,屬於葉菜類。'], tonghao: ['茼蒿', [10, 3], '茼蒿屬於葉菜類,吃火鍋的時候常常放。'],
  amaranth: ['莧菜', [4, 10], '莧菜吃的是嫩葉,屬於葉菜類。'], kale: ['空心菜', 0, '空心菜吃的是嫩葉,屬於葉菜類。'],
  broccoli: ['青花菜', [11, 4], '青花菜吃的是還沒開的花蕾。'], radish: ['白蘿蔔', [11, 3], '白蘿蔔吃的是長在地下的根。'], carrot: ['胡蘿蔔', 0, '胡蘿蔔吃的是長在地下的根。'],
  bamboo: ['綠竹筍', [5, 10], '綠竹筍吃的是竹子的嫩莖,不是根,也不是葉子。'], zizania: ['茭白筍', 0, '茭白筍吃的是嫩莖。茭白的莖被黑穗菌刺激以後會變得又肥又嫩,跟竹筍不一樣。'],
  luffa: ['絲瓜', [3, 11], '絲瓜屬於瓜類。老了以後,裡面的纖維可以做成菜瓜布。'], bitter: ['苦瓜', 0, '苦瓜屬於瓜類。'], melon: ['西瓜', 0, '西瓜是葫蘆科的水果,跟絲瓜、苦瓜同一科。'],
  eggplant: ['茄子', 0, '茄子和番茄都是茄果類,不是瓜類。'], pea: ['豌豆', 0, '豌豆是豆類,嫩的可以連外殼一起吃。'], edamame: ['毛豆', 0, '毛豆是豆類,和黃豆一樣都是大豆。'],
  caltrop: ['菱角', [9, 11], '菱角是長在水裡的植物,我們吃的是果實。'], berry: ['草莓', [11, 4], '草莓是水果,在冬天到春天採收。'],
  orange: ['柳橙', [10, 2], '柳橙是水果,皮和果肉黏得很緊,不像橘子那麼好剝。'], wax: ['蓮霧', [12, 5], '蓮霧是水果。'], mango: ['芒果', [6, 8], '芒果是夏天的水果。'], lychee: ['荔枝', [6, 7], '荔枝是夏天的水果。'],
  plum: ['李子', [3, 7], '李子是水果。'], peach: ['桃子', [3, 9], '桃子是水果。'], pomelo: ['文旦', [8, 10], '文旦是秋天的水果。'], persimmon: ['柿子', [9, 12], '柿子是秋天的水果。']
};
VN.inS = (k, m) => { const s = VN.IT[k][1]; return !s || (s[0] <= s[1] ? m >= s[0] && m <= s[1] : m >= s[0] || m <= s[1]); };
VN.when = k => { const [n, s] = VN.IT[k]; return !s ? '' : `台灣的${n}主要產期是 ${s[0]} 月到${s[1] < s[0] ? '隔年 ' : ' '}${s[1]} 月。`; };
/* 關卡:mo 月份、day 開場寫的日子、tip 右邊一直看得到的提醒、cu 客人 [表情, 單子上寫的話, 要的蔬果](當季小老師只有一位「客人」= 菜攤)、
   off 不要的蔬果(寫兩次 = 兩個)、ex 另外多幾個要買的(每種只要買三個,多的可以挑好拿的)、cap 菜籃幾格、cart 推車能搬幾次、N 第 3 顆星的推車上限、P 第 3 顆星的菜籃上限、ice 有冷藏格、sw 可以換幾次順序、zs 每一層幾個、seed 堆法 */
VN.LV = [
  { t: '沒有發光提示,自己判斷當季', day: '1 月', mo: 1, on: ['spinach', 'broccoli', 'orange', 'berry'], off: ['mango', 'lychee', 'pomelo'], ex: 0, cap: 6, zs: [9, 6], cart: 3, N: 2, seed: 30,
    tip: '不是當季的壓住別人,才用推車搬走', h: '蔬果不會發光了。先看月份,當季的放進菜籃,三個一樣就會消掉。不是當季的壓住別人時,先點推車,再點它,把它搬走。', know: '1 月是冬天,菠菜、青花菜、柳橙和草莓都在產期裡。芒果和荔枝要等到夏天,文旦要等到中秋節前後。' },
  { t: '不當季的不一定要搬,也可以繞路', day: '7 月', mo: 7, on: ['mango', 'lychee', 'amaranth', 'luffa', 'bamboo'], off: ['berry', 'wax', 'spinach', 'orange', 'orange'], ex: 3, cap: 6, zs: [13, 10], cart: 3, N: 2, seed: 7,
    tip: '沒有壓住當季蔬果的,不用搬', h: '推車的次數有限。沒有壓住當季蔬果的,就讓它留在攤子上,不用搬。', know: '7 月天氣很熱,莧菜、絲瓜和綠竹筍長得很好。菠菜喜歡涼涼的天氣,夏天在平地很少生產。' },
  { t: '推車只剩幾次,要挑最值得搬的', day: '10 月', mo: 10, on: ['caltrop', 'persimmon', 'pomelo', 'orange', 'amaranth'], off: ['lychee', 'lychee', 'wax', 'wax', 'plum', 'plum'], ex: 3, cap: 5, zs: [12, 8, 4], cart: 3, N: 2, seed: 26,
    tip: '找一找:搬走哪個,能露出最多當季的?', h: '先看看哪一箱搬走以後,可以露出最多當季的蔬果。', know: '10 月是秋天,菱角、柿子和文旦都在產期裡,柳橙也開始採收了。' },
  { t: '堆成三層,要先想好拿的順序', day: '4 月', mo: 4, on: ['broccoli', 'wax', 'peach', 'berry', 'luffa'], off: ['pomelo', 'pomelo', 'persimmon', 'persimmon', 'caltrop', 'orange'], ex: 4, cap: 5, zs: [12, 8, 5], cart: 4, N: 3, seed: 25,
    tip: '被壓住的,點一下就知道是什麼', h: '被壓住的蔬果,點一下會告訴你它是什麼,被誰壓住。', know: '4 月是春天,冬天的草莓和青花菜快要結束,夏天常吃的絲瓜和桃子已經開始採收。同一個月裡,會遇到兩個季節的蔬果。' },
  { t: '只寫節氣,自己想是幾月', day: '冬至', mo: 12, on: ['tonghao', 'radish', 'orange', 'berry', 'broccoli'], off: ['mango', 'mango', 'plum', 'plum', 'peach', 'bamboo'], ex: 4, cap: 5, zs: [12, 8, 5], cart: 3, N: 2, seed: 31,
    tip: '想一想,冬至在幾月?', h: '今天是冬至,家家戶戶準備吃湯圓。想一想,冬至在幾月?', know: '冬至在 12 月 21 日到 23 日之間,是北半球白天最短的一天。這時候茼蒿、白蘿蔔、柳橙和草莓都是當季的。' },
  { t: '秋天和冬天交接,六種一起找', day: '11 月', mo: 11, on: ['caltrop', 'persimmon', 'spinach', 'broccoli', 'orange', 'tonghao'], off: ['mango', 'lychee', 'plum', 'plum', 'peach', 'peach'], ex: 4, cap: 5, zs: [14, 9, 5], cart: 4, N: 3, seed: 23,
    tip: '秋天和冬天的蔬果都有', h: '秋天的還沒結束,冬天的已經開始。當季的有六種,菜籃和推車都要省著用。', know: '11 月是秋天和冬天交接的時候。菱角和柿子快要結束,青花菜和菠菜才剛開始多起來。' },
  { t: '照客人的單子,一位一位來', cu: [['👵', '我要兩種葉菜。', ['amaranth', 'kale']], ['👨', '我要兩種瓜。', ['luffa', 'bitter']]], off: ['eggplant', 'eggplant', 'bamboo', 'bamboo'], ex: 2, cap: 6, zs: [11, 7], cart: 3, P: 4, seed: 4,
    h: '排在最前面的客人先拿。三個一樣的,要輪到要它的客人才會交出去,不然會留在菜籃裡佔位子。', know: '葉菜吃的是葉子。絲瓜和苦瓜是瓜類,茄子雖然也是長在枝條上的果實,卻和番茄一樣屬於茄果類。' },
  { t: '可以換一次客人的順序', sw: 1, cu: [['👩', '我想煮湯,要兩種吃地下根的。', ['radish', 'carrot']], ['👦', '我要兩種豆類。', ['pea', 'edamame']], ['👧', '我想吃水果。', ['berry']]], off: ['spinach', 'spinach', 'broccoli', 'broccoli'], ex: 3, cap: 6, zs: [13, 9], cart: 3, P: 3, seed: 19,
    h: '點一下後面的客人,可以請這位客人先來。只能換一次,先看看誰要的蔬果最好拿。', know: '白蘿蔔和胡蘿蔔都是吃地下的根,名字也很像,其實不是同一科的植物。毛豆和黃豆一樣,都是大豆。' },
  { t: '冷藏格可以先放一個', sw: 1, ice: 1, cu: [['👴', '我要兩種長在水裡的。', ['caltrop', 'zizania']], ['👩', '我要吃花蕾的蔬菜。', ['broccoli']], ['👨', '我要兩種葉菜。', ['spinach', 'tonghao']]], off: ['persimmon', 'persimmon', 'orange', 'radish'], ex: 3, cap: 6, zs: [11, 8, 3], cart: 3, P: 3, seed: 28,
    h: '點一下菜籃裡的蔬果,就會放進冷藏格。菜籃會空出一格,湊到三個一樣時,冷藏格裡的也算。', know: '菱角和茭白筍都種在水裡。茭白筍不是竹筍,是茭白的莖被黑穗菌刺激以後變胖的部分。青花菜吃的是還沒開的花蕾。' },
  { t: '客人只說線索,要自己猜', sw: 1, ice: 1, cu: [['👵', '老了可以做成菜瓜布的瓜,還有「六月○,當雞蛋」的那種菜。', ['luffa', 'amaranth']], ['👦', '外殼紅紅粗粗,果肉白白多汁的水果。', ['lychee']], ['👨', '葫蘆科的大水果,還有竹子的嫩莖。', ['melon', 'bamboo']]], off: ['bitter', 'bitter', 'mango', 'mango', 'eggplant'], ex: 3, cap: 6, zs: [12, 8, 3], cart: 3, P: 4, seed: 8,
    h: '客人沒有說名字,只說了線索。想一想是哪一種,再開始拿。', know: '俗話說「六月莧,當雞蛋」,意思是夏天的莧菜很營養。莧菜喜歡又熱又潮濕的天氣,夏天正是盛產期。' },
  { t: '分清楚吃的是根、莖、葉還是果實', sw: 1, ice: 1, cu: [['👩', '我要兩種吃根的。', ['radish', 'carrot']], ['👴', '我要兩種吃嫩莖的。', ['zizania', 'bamboo']], ['👧', '我要吃葉子的。', ['amaranth']], ['👦', '我要長在水裡的果實。', ['caltrop']]], off: ['edamame', 'edamame', 'pomelo', 'pomelo', 'eggplant'], ex: 3, cap: 6, zs: [13, 8, 5], cart: 3, P: 4, seed: 9,
    h: '長得像筍子的,吃的是哪一個部位呢?四位客人要的都不一樣。', know: '蔬菜的每個部位都有人吃:白蘿蔔吃根,竹筍和茭白筍吃嫩莖,莧菜吃葉子,青花菜吃花蕾,菱角吃果實。' },
  { t: '又要當季,又要合客人的單子', day: '1 月', mo: 1, sw: 1, ice: 1, cu: [['👵', '我要兩種當季的葉菜。', ['spinach', 'tonghao']], ['👦', '我要兩種當季的水果。', ['orange', 'berry']], ['👩', '我要吃花蕾的蔬菜。', ['broccoli']], ['👴', '我要吃根的,煮湯最好喝。', ['radish']]], off: ['amaranth', 'amaranth', 'mango', 'lychee', 'pomelo', 'bamboo'], ex: 4, cap: 6, zs: [14, 9, 5], cart: 4, P: 4, seed: 7,
    h: '現在是 1 月,不是當季的不要拿。推車、冷藏格和換順序都可以用。', know: '同樣是葉菜,菠菜喜歡涼涼的天氣,莧菜喜歡又熱又潮濕的天氣。蔬菜可以照吃的部位分成葉菜、根菜這些;再挑當季的,比較能買到新鮮的蔬果。' }
];
VN.LV.forEach((L, i) => {
  L.vn = 1; L.n = i % 6 + 1; L.A = i < 6; if (L.A) L.cu = [['🧺', '', L.on]]; L.on = L.cu.flatMap(c => c[2]); L.ks = [...new Set(L.on.concat(L.off))]; L.sw = L.sw || 0;
  L.rules = L.A ? ['當季的蔬果全部買齊', '沒有判斷錯', `沒有判斷錯,而且推車最多用 ${L.N} 次`] : ['客人的單子全部完成', '沒有拿錯蔬果', `沒有拿錯,而且菜籃最多用到 ${L.P} 格`];
});
VN.CH = [{ n: '當季小老師', e: '📅' }, { n: '客人點單', e: '📝' }];

// ---- 堆法:三層的位置錯開半格;每個蔬果都至少有四分之一露在外面。同一個種子每次都一樣 ----
VN.OFS = [[0, 0, 6, 4], [.5, .5, 5, 3], [0, .5, 6, 3]];
VN.gen = (L, seed) => {
  const rnd = VG.rng((seed || L.seed) * 7919 + 13), sh = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const olap = (a, b) => Math.abs(a.x - b.x) < 1 && Math.abs(a.y - b.y) < 1;
  for (;;) {
    const t = []; let bad = false;
    L.zs.forEach((n, z) => {
      const [ox, oy, C, R] = VN.OFS[z], cand = []; for (let i = 0; i < C; i++) for (let j = 0; j < R; j++) { const c = { x: ox + i, y: oy + j, z }; if (!z || t.some(q => q.z === z - 1 && olap(q, c))) cand.push(c); }
      if (cand.length < n) bad = true; t.push(...sh(cand).slice(0, n));
    });
    const see = a => [[0, 0], [.5, 0], [0, .5], [.5, .5]].some(([dx, dy]) => !t.some(b => b.z > a.z && a.x + dx >= b.x && a.x + dx < b.x + 1 && a.y + dy >= b.y && a.y + dy < b.y + 1));
    if (bad || !t.every(see)) continue;
    // 不要的蔬果多放在「壓著別人」的位置,才會真的擋路
    const up = sh(t.filter(a => a.z && t.some(b => b.z < a.z && olap(a, b)))), offs = sh(L.off.slice()), on = sh(L.on.flatMap(k => [k, k, k]).concat(sh(L.on.slice()).slice(0, L.ex)));
    offs.forEach((k, i) => { if (i < Math.ceil(offs.length * .5) && up[i]) up[i].k = k; }); const rest = sh(t.filter(a => !a.k)), left = offs.slice(Math.min(up.length, Math.ceil(offs.length * .5)));
    left.concat(on).forEach((k, i) => { rest[i].k = k; });
    return { t, n: t.length, off: t.map(a => L.off.includes(a.k)), ab: t.map(a => t.reduce((m, b, j) => b.z > a.z && olap(a, b) ? m | 1 << j : m, 0)) };
  }
};
// ---- 規則:s = 目前狀態,每個動作都回傳新的狀態 ----
VN.init = L => ({ tk: 0, bag: [], ice: null, ord: L.cu.map((_, i) => i), got: [], cart: 0, sw: 0, pk: 0 });
VN.free = (G, s, i) => !(s.tk >> i & 1) && !(G.ab[i] & ~s.tk);
// 最前面的客人要的、已經湊到三個的就交出去;單子完成就換下一位。每種只交三個,多拿的會留在菜籃裡
VN.flow = (L, s) => {
  s.out = [];
  while (s.ord.length) {
    const w = L.cu[s.ord[0]][2]; for (const k of w) if (!s.got.includes(k) && s.bag.filter(x => x === k).length + (s.ice === k ? 1 : 0) >= 3) { let q = 3; if (s.ice === k) { s.ice = null; q--; } s.bag = s.bag.filter(x => x !== k || q-- <= 0); s.got = s.got.concat(k); s.out.push(k); }
    if (!w.every(k => s.got.includes(k))) break; s.ord = s.ord.slice(1);
  }
  s.pk = Math.max(s.pk, s.bag.length); return s;
};
VN.take = (L, G, s, i) => VN.flow(L, { ...s, tk: s.tk | 1 << i, bag: s.bag.concat(G.t[i].k) });
VN.haul = (s, i) => ({ ...s, tk: s.tk | 1 << i, cart: s.cart + 1, out: [] });
VN.swap = (L, s, c) => VN.flow(L, { ...s, ord: [c, ...s.ord.filter(x => x !== c)], sw: s.sw + 1 });
VN.chill = (s, j) => { const bag = s.bag.slice(), k = bag[j]; if (s.ice) bag[j] = s.ice; else bag.splice(j, 1); return { ...s, bag, ice: k, out: [] }; };
VN.win = s => !s.ord.length;
VN.full = (L, s) => s.bag.length >= L.cap;
/* 求解器:菜籃不超過 pk 格、推車總共不超過 cart 次;bad = 准不准把不要的蔬果放進菜籃。
   冷藏格當成「多一格」來算(什麼時候放進去都可以,而且可以直接交換,所以剛好等於多一格)。回傳 { p: [['t'拿 | 'c'搬 | 's'換, 編號]…] | null, capped } */
VN.solve = (L, G, s0, { pk, cart, bad, sw = L.sw }, cap) => {
  const lim = pk + (L.ice ? 1 : 0), seen = new Set(), all = s0.bag.concat(s0.ice || []); let nodes = 0, capped = false;
  const own = {}; L.cu.forEach((c, i) => c[2].forEach(k => { own[k] = i; }));
  const go = s => {
    if (VN.win(s)) return [];
    const key = s.tk + '|' + s.ord.join('') + '|' + s.cart + s.sw + '|' + s.got.length + s.bag.slice().sort().join(); if (seen.has(key)) return null; seen.add(key); if (++nodes > cap) { capped = true; return null; }
    const mv = [], w = L.cu[s.ord[0]][2]; let need = 0; for (let i = 0; i < G.n; i++) if (!(s.tk >> i & 1) && !G.off[i] && !s.got.includes(G.t[i].k)) need |= G.ab[i];
    for (let ch = 1; ch;) { ch = 0; for (let i = 0; i < G.n; i++) if (need >> i & 1 && G.ab[i] & ~need) { need |= G.ab[i]; ch = 1; } }
    for (let i = 0; i < G.n && s.bag.length <= lim; i++) {      // 一開始就滿了:只能換順序
      if (!VN.free(G, s, i)) continue; const k = G.t[i].k;
      if (G.off[i] || s.got.includes(k)) { if (need >> i & 1) { if (s.cart < cart) mv.push([3, 'c', i]); if (bad) mv.push([9, 't', i]); } continue; }
      const c = s.bag.filter(x => x === k).length, f = w.includes(k); if (c === 2 && f && !G.t.some((a, j) => j !== i && a.k === k && !(s.tk >> j & 1))) { mv.length = 0; mv.push([0, 't', i]); break; }      // 最後一個:現在拿一定最好
      mv.push([c === 2 && f ? .5 : (f ? 2 : 5) - c * .6 - (need >> i & 1 ? .1 : 0), 't', i]);
    }
    if (s.sw < sw && !(mv[0] && !mv[0][0])) s.ord.slice(1).forEach(c => mv.push([L.cu[c][2].some(k => s.bag.filter(x => x === k).length >= 3) ? 1 : 6, 's', c]));
    mv.sort((a, b) => a[0] - b[0]);
    for (const [, a, i] of mv) {
      const s2 = a === 't' ? VN.take(L, G, s, i) : a === 'c' ? VN.haul(s, i) : VN.swap(L, s, i); if (s2.bag.length > lim) continue;
      const r = go(s2); if (r) { r.unshift([a, i]); return r; } if (capped) return null;
    }
    return null;
  };
  return { p: go({ ...s0, bag: all, ice: null }), capped, nodes };
};

// ---- 畫面 ----
// 圖:ico 有的直接用;沒有的在這裡畫(IC 是 icons.js 的畫圖工具)
VN.DRAW = {
  青花菜: c => c.pa('M26 34 L38 34 L40 58 L24 58Z', '#a9d36a') + c.ci(18, 30, 11, '#3f9a48') + c.ci(46, 30, 11, '#3f9a48') + c.ci(32, 20, 14, '#4fae52') + c.ci(32, 33, 9, '#3f9a48') + c.dots([[14, 27], [20, 24], [28, 14], [36, 13], [32, 21], [42, 26], [48, 30], [26, 22], [39, 21]], 1.8, '#9ddb84'),
  胡蘿蔔: c => c.leaf(32, 20, -28, 17, 6, '#5cb85c') + c.leaf(32, 20, 28, 17, 6, '#5cb85c') + c.leaf(32, 20, 0, 19, 6, '#6cc86a') + c.pa('M20 20 Q32 13 44 20 Q42 42 32 61 Q22 42 20 20Z', '#ff8c3a') + c.ln('M24 29 H32 M40 36 H33 M26 43 H32', '#d9651a', 2),
  李子: c => c.ln('M32 16 Q32 9 37 5', '#7a5a34', 3) + c.leaf(34, 12, 65, 17, 6, '#5cb85c') + c.ci(32, 38, 21, '#b02a4c') + c.ln('M32 17 Q22 36 32 59', '#7c1834', 2.2) + c.hl(42, 30, 4, 7) ,
  柳橙: c => c.ci(32, 35, 23, '#ffa02e') + c.dots([[22, 28], [30, 24], [40, 30], [26, 40], [36, 44], [46, 40], [20, 46], [33, 34]], 1.3, '#d9771a') + c.hl(23, 26, 5, 4) + c.leaf(33, 14, 60, 18, 7, '#4a9a3a') + c.ci(32, 14, 2.6, '#6a8a3a'),
  苦瓜: c => c.ln('M46 13 Q52 6 57 9', '#4a8a3a', 3.4) + c.pa('M48 12 Q56 24 44 42 Q32 58 12 60 Q8 46 20 30 Q32 13 48 12Z', '#a5d66f') + [[43, 19], [35, 24], [45, 28], [27, 31], [37, 34], [21, 40], [30, 43], [40, 41], [17, 50], [26, 52]].map(p => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="3.6" ry="2.8" fill="#c9eb9d" stroke="#6fa63f" stroke-width="1.3"/>`).join(''),
  菱角: c => c.pa('M4 20 Q14 22 21 28 Q32 18 43 28 Q50 22 60 20 Q58 36 47 42 Q40 54 32 54 Q24 54 17 42 Q6 36 4 20Z', '#6b3a34') + c.ln('M21 30 Q32 40 43 30 M32 36 V48', '#a5695c', 2.2) + c.hl(26, 28, 4, 2, .35),
  莧菜: c => c.ln('M32 60 V28 M32 48 L18 36 M32 48 L46 36', '#c2447a', 3.4) + [[18, 38, -42, 24], [46, 38, 42, 24], [32, 32, 0, 28]].map(p => c.leaf(p[0], p[1], p[2], p[3], 13, '#5fae4a') + `<g transform="translate(${p[0]} ${p[1]}) rotate(${p[2]})"><ellipse cx="0" cy="${-p[3] * .5}" rx="3.6" ry="${p[3] * .26}" fill="#b5386e"/></g>`).join(''),
  豌豆: c => c.pa('M6 40 Q18 14 56 14 Q58 40 30 50 Q14 54 6 40Z', '#7cc85a') + c.ci(20, 38, 6.5, '#b4e88c') + c.ci(33, 32, 7, '#b4e88c') + c.ci(46, 25, 6, '#b4e88c') + c.ln('M56 14 Q60 10 62 6', '#4a8a3a', 3),
  毛豆: c => c.pa('M12 54 Q4 44 14 36 Q16 26 27 26 Q31 14 44 14 Q56 8 58 12 Q58 26 47 32 Q45 43 33 44 Q28 56 12 54Z', '#8fbf4a') + c.ci(18, 45, 6, '#a9d668', 'stroke-width="1.4"') + c.ci(31, 35, 6.4, '#a9d668', 'stroke-width="1.4"') + c.ci(45, 23, 6, '#a9d668', 'stroke-width="1.4"') + c.ln('M10 40 l-4 -2 M22 26 l-2 -5 M37 14 l-1 -5 M48 33 l4 3 M35 45 l3 4', '#6a9a30', 1.8)
};
VN.icon = (k, s) => { const n = VN.IT[k][0], d = VN.DRAW[n]; return `<span style="font-size:${s}px;line-height:1">${d ? svgIc(d(window.IC)) : ico({ 桃子: '水蜜桃', 綠竹筍: '竹筍' }[n] || n)}</span>`; };

VN.play = (play, done, L) => {
  const CH = VN.CH[L.A ? 0 : 1], G = VN.gen(L), TW = 104, TH = 92, nm = k => VN.IT[k][0], $ = id => play.querySelector('#' + id);
  let s, hist = [], mis = 0, arm = false, busy = false, fin = false, dead = false, stopped = false;
  if (!document.getElementById('vncss')) document.head.insertAdjacentHTML('beforeend', `<style id="vncss">
    .say.vnbar{background:#fffbe8;border-radius:22px;box-sizing:border-box;width:900px;left:62px;text-align:center}
    .vn{position:absolute;box-sizing:border-box;border-radius:14px;background:#fffdf5;border:3px solid #cdb98a;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;cursor:pointer;user-select:none;touch-action:manipulation}
    .vn b{font-size:19px;line-height:1.1;color:#4a3826;white-space:nowrap;letter-spacing:0}.vn b .zy{margin:0 .06em 0 0}.vn b.n3{font-size:${VEG_N3.stall}px}.vn b.n3 .zy{margin:0}.vn b.n3 .p{margin-left:0}.vns b.n3{font-size:${VEG_N3.bag}px}
    .vnt{box-shadow:2px 3px 0 rgba(0,0,0,.28);transition:opacity .25s,transform .25s,filter .2s}.vnt.blk{filter:brightness(.68)}.vnt.gone{opacity:0;pointer-events:none;transform:scale(.4)}.vnt.away{transform:translateX(120px) rotate(12deg)}
    .vn.hint,.vnc.hint,#vncart.hint{animation:vnh .7s ease-in-out 5;z-index:40!important}@keyframes vnh{50%{transform:scale(1.1);box-shadow:0 0 0 6px #ffb300}}.vn.no{animation:vnn .4s}@keyframes vnn{25%,75%{transform:translateX(-7px)}50%{transform:translateX(7px)}}
    .vns{background:rgba(255,255,255,.2);border:3px dashed rgba(255,255,255,.6);cursor:default}.vns.on{background:#fffdf5;border:3px solid #cdb98a}#vnice{background:#dff3ff;border:3px solid #6db3dc}
    #vncart{left:712px;top:516px;width:298px;height:78px;flex-direction:row;gap:8px;font-size:21px;background:#e8f3d6;border-color:#7fa650}#vncart.arm{background:#ffd54a;border-color:#e08a00;box-shadow:0 0 0 5px rgba(255,179,0,.45)}#vncart.out{opacity:.55}
    #vnp{position:absolute;left:690px;top:112px;width:324px;height:392px;box-sizing:border-box;display:flex;flex-direction:column;gap:7px}
    .vnc{box-sizing:border-box;min-height:62px;border-radius:16px;background:#f4ecd9;border:3px solid #d5c49c;padding:4px 8px;display:flex;align-items:center;gap:8px;font-size:19px;line-height:1.45;cursor:pointer;touch-action:manipulation}.vnc.first{background:#fff6cf;border-color:#ffb300}
    .vnc>i{font-style:normal;font-size:38px;line-height:1;text-align:center;flex:none}.vnc>i small{display:block;font-size:16px;color:#a35c00}</style>`);
  play.innerHTML = `<div class="say vnbar" style="top:0;font-size:24px;padding:0 20px">${CH.e} ${zh((L.day && !L.A ? '現在是 ' + L.day + ':' : '') + L.t)}</div>
    <div id="vnh" class="say vnbar" style="top:56px;font-size:21px;padding:0 12px"></div>
    <div id="vnb"><div style="position:absolute;left:14px;top:112px;width:664px;height:392px;box-sizing:border-box;background:#b98b52;border-radius:20px;border:5px solid #8a6330"></div></div>
    <div id="vnp"></div><div style="position:absolute;left:14px;top:510px;width:${L.cap * 96 + 6}px;height:90px;box-sizing:border-box;background:#8a6330;border-radius:12px 12px 24px 24px"></div><div id="vnk"></div><div id="vncart" class="vn"></div>`;
  const lab = k => { const n = nm(k); return `<b${n.length > 2 ? ' class="n3"' : ''}>${zh(n)}</b>`; };
  const els = G.t.map((t, i) => {
    const e = document.createElement('div'); e.className = 'vn vnt'; e.style.cssText = `left:${36 + t.x * TW - t.z * 3}px;top:${126 + t.y * TH - t.z * 4}px;width:${TW - 4}px;height:${TH - 4}px;z-index:${10 + t.z}`;
    e.innerHTML = VN.icon(t.k, 46) + lab(t.k); e.onclick = () => tap(i); $('vnb').appendChild(e); return e;
  });
  $('vncart').onclick = () => { if (busy || fin) return; if (!arm && s.cart >= L.cart) { tell('推車的次數用完了。'); return; } arm = !arm; SND.pop(); draw(); if (arm) toast('點一下要搬走的蔬果', 1800); };
  put(play, btn('↶ 上一步', 24, 608, undo, '')); put(play, btn('↺ 重來', 300, 608, restart, '')); put(play, btn('📋 說明', 780, 608, () => tell(L.h, 9000), ''));
  function tell(m, ms = 3600) { toast(m, ms); say(m); }
  function draw(pre) {
    G.t.forEach((t, i) => { els[i].classList.toggle('gone', !!(s.tk >> i & 1)); els[i].classList.toggle('blk', !(s.tk >> i & 1) && !VN.free(G, s, i)); });
    const bag = pre || s.bag; $('vnk').innerHTML = '';
    const box = (x, k, id, fn) => { const e = document.createElement('div'); e.className = 'vn vns' + (k ? ' on' : ''); if (id) e.id = id; e.style.cssText = `left:${x}px;top:516px;width:94px;height:78px`; e.innerHTML = k ? VN.icon(k, 38) + lab(k) : id ? `<span style="font-size:26px;line-height:1">❄️</span><b>${zh('冷藏')}</b>` : ''; if (fn) { e.style.cursor = 'pointer'; e.onclick = fn; } $('vnk').appendChild(e); };
    for (let j = 0; j < L.cap; j++) box(20 + j * 96, bag[j], '', L.ice && bag[j] ? () => chill(j) : null);
    if (L.ice) box(20 + L.cap * 96 + 8, s.ice, 'vnice', () => tell(s.ice ? '點菜籃裡的另一個,就可以和冷藏格交換。' : '點一下菜籃裡的蔬果,就會放進冷藏格。', 3000));
    const c = $('vncart'); c.classList.toggle('arm', arm); c.classList.toggle('out', s.cart >= L.cart); c.innerHTML = `<span style="font-size:36px">🛒</span><span>${zh(arm ? '要搬哪一個?' : '還能搬 ' + (L.cart - s.cart) + ' 次')}</span>`;
    $('vnh').innerHTML = zh(L.A ? `🛒 推車用了 ${s.cart} 次(三顆星最多 ${L.N} 次)` : `🧺 菜籃最多用到 ${s.pk} 格(三顆星最多 ${L.P} 格)`) + '  ·  ' + zh((L.A ? '判斷錯 ' : '拿錯 ') + mis + ' 次');
    $('vnp').innerHTML = '';
    if (L.A) {
      $('vnp').innerHTML = `<div class="vnc first" style="cursor:default;flex:1;flex-direction:column;justify-content:flex-start;gap:6px;padding:12px 10px;text-align:center"><div style="font-size:34px;line-height:1.3">📅 ${zh(L.day)}</div><div>${zh(`當季的有 ${L.on.length} 種,每種買三個`)}</div><div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center">${s.got.map(k => `<span style="background:#d8f3dc;border-radius:12px;padding:2px 8px;display:flex;align-items:center;gap:4px">${VN.icon(k, 28)}${zh(nm(k))} ✓</span>`).join('')}</div>${s.got.length < L.on.length ? `<div style="color:#7a5a20">${zh(`還有 ${L.on.length - s.got.length} 種要找`)}</div>` : ''}<div style="margin-top:auto;border-top:2px dashed #d9b95b;padding-top:6px;color:#6a5a3a">${zh(L.tip)}</div></div>`;
    } else s.ord.forEach((ci, j) => {
      const [em, q, w] = L.cu[ci], e = document.createElement('div'); e.className = 'vnc' + (j ? '' : ' first'); e.dataset.c = ci; e.innerHTML = `<i>${em}${j ? '' : `<small>${zh('先')}</small>`}</i><span>${zh(q)}${w.filter(k => s.got.includes(k)).map(k => ' ' + VN.icon(k, 26) + '✓').join('')}</span>`; e.onclick = () => swap(ci); $('vnp').appendChild(e);
    });
  }
  // 為什麼不能拿:產期不對先說產期,不然就說它是什麼
  const why = k => L.mo && !VN.inS(k, L.mo) ? VN.when(k) + '現在不是它的產季。' : VN.IT[k][2] + '單子上沒有這一種。';
  const wrong = (i, m) => { mis++; perfMiss(); SND.soft(); els[i].classList.remove('no'); void els[i].offsetWidth; els[i].classList.add('no'); tell(m, 5200); };
  function step(s2, pre) {
    hist.push(s); s = s2; dead = false; draw(pre); busy = true;
    vTimeout(() => {
      if (stopped) return; busy = false; draw();
      if (s.out.length) { SND.ok(); const m = s.out.map(k => nm(k) + '買齊了!' + (L.A ? VN.when(k) : VN.IT[k][2])).join(''); tell(m, 4600); }
      if (VN.win(s)) return win();
      const r = VN.solve(L, G, s, { pk: L.cap - 1, cart: L.cart, bad: true }, 15000);
      if (!r.p && !r.capped) { dead = true; tell((VN.full(L, s) ? '菜籃滿了!' : '這樣走不通了。') + '按「上一步」或「重來」,換個順序試試看。', 4200); }
    }, pre && s.out.length ? 460 : 240);
  }
  function tap(i) {
    if (busy || fin || s.tk >> i & 1) return; const k = G.t[i].k, extra = s.got.includes(k), ok = !G.off[i] && !extra;
    if (!VN.free(G, s, i)) { const on = G.t.filter((_, j) => G.ab[i] >> j & 1 && !(s.tk >> j & 1)).map(t => nm(t.k)); toast(`這是${nm(k)},被${[...new Set(on)].join('和')}壓住了`, 2600); SND.soft(); return; }
    if (arm) {
      arm = false; if (ok) { wrong(i, (L.A ? VN.when(k) + '現在正是產季' : VN.IT[k][2] + '單子上有這一種') + ',要放進菜籃,不用搬走。'); draw(); return; }
      SND.pop(); els[i].classList.add('away'); step(VN.haul(s, i)); return;
    }
    if (VN.full(L, s)) { tell('菜籃滿了!' + (L.ice && !s.ice ? '先把一個放進冷藏格,或按「上一步」。' : '按「上一步」或「重來」。')); return; }
    SND.pop(); if (G.off[i]) wrong(i, why(k)); else if (extra) toast(nm(k) + '已經買齊了,多拿的會一直佔一格', 3000);
    step(VN.take(L, G, s, i), s.bag.concat(k));
  }
  function chill(j) { if (busy || fin || !s.bag[j]) return; SND.pop(); step(VN.chill(s, j)); }
  function swap(c) {
    if (busy || fin || s.ord[0] === c) return; if (s.sw >= L.sw) { tell(L.sw ? '順序已經換過一次了。' : '這一關要照順序來。', 2400); return; }
    SND.pop(); toast(L.cu[c][0] + ' 這位客人先來', 1800); step(VN.swap(L, s, c));
  }
  function undo() { if (busy || fin) return; if (!hist.length) { toast('還沒有拿任何一個'); return; } s = hist.pop(); dead = arm = false; SND.pop(); els.forEach(e => e.classList.remove('away')); draw(); }
  function restart() { if (busy || fin) return; hist = []; mis = 0; s = VN.init(L); dead = arm = false; SND.pop(); els.forEach(e => e.classList.remove('away')); draw(); }
  function win() {
    fin = true; const t0 = vnow(), good = L.A ? s.cart <= L.N : s.pk <= L.P; tell((L.A ? '當季的蔬果都買齊了!' : '客人的單子都完成了!') + L.know, 9000);
    whenVoiceDone(() => vTimeout(() => { if (!stopped) done({ sc: Math.max(.3, 1 - mis * .1 - (good ? 0 : .1)), ok: [!mis, !mis && good], rules: L.rules }); }, Math.max(600, 8000 - (vnow() - t0))));      // 沒開語音時也要留時間看知識
  }
  s = VN.init(L); draw(); if (!L.A) toast(L.h, 6000); say(CH.n + '。' + L.t + '。' + L.h);
  // 先找能拿 3 顆星的走法,找不到再找能過關的
  const plan = () => { const a = { pk: L.A ? L.cap - 1 : L.P, cart: L.A ? L.N : L.cart }, r = VN.solve(L, G, s, a, 40000); return r.p ? { p: r.p, pk: a.pk } : { p: VN.solve(L, G, s, { pk: L.cap - 1, cart: L.cart, bad: true }, 40000).p, pk: L.cap - 1 }; };
  window.__veg = { L, G, get s() { return s; }, get mis() { return mis; }, get fin() { return fin; }, get dead() { return dead; }, get busy() { return busy; }, plan };
  return {
    stop() { stopped = true; },
    hint() {
      if (fin || busy) return; const { p, pk } = plan(); if (!p) { tell('這樣走不通了,按「上一步」或「重來」試試看。'); return; }
      const [a, i] = p[0], glow = e => { e.classList.remove('hint'); void e.offsetWidth; e.classList.add('hint'); };
      if (a === 's') { glow(play.querySelector(`.vnc[data-c="${i}"]`)); tell('請發亮的這位客人先來。'); return; }
      if (a === 'c') { glow($('vncart')); glow(els[i]); tell('先點推車,把' + nm(G.t[i].k) + '搬走。'); return; }
      if (L.ice && !s.ice && VN.take(L, G, s, i).bag.length > pk) { glow($('vnk').firstChild); tell('先點菜籃裡的' + nm(s.bag[0]) + ',放進冷藏格。'); return; }
      glow(els[i]); tell('先拿這個:' + nm(G.t[i].k) + '。');
    }
  };
};
VN.oldGame = GAMES.veg; VN.oldStar = STAR_RULES.veg;
GAMES.veg = (play, done, loc, Ls) => Ls[0] && Ls[0].vn ? VN.play(play, done, Ls[0]) : VN.oldGame(play, done, loc, Ls);
STAR_RULES.veg = L => L && L.vn ? L.rules : VN.oldStar(L);
MGL.veg.push(...VN.LV); MG_NEW.veg = 20;
MG_CH.veg = [{ n: '蔬果攤小幫手', em: '🥕', k: 19 }, { n: '當季小老師', em: '📅', k: 6 }, { n: '客人點單', em: '📝', k: 6 }];
