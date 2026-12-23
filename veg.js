'use strict';
/* ===== 蔬果攤小幫手(E-10):三個一樣的放進菜籃就消掉,菜籃只有 7 格。當季的蔬果多又發光,非當季的少又貴。=====
   VG.CH:6 章(春夏秋冬、年夜飯、日本京都)共 19 關。
   關卡的「堆法」不是存起來的,是用 seed 現場算出來(VG.gen,純函式,每次算出一樣的結果);
   算的時候先決定拿的順序,再照順序分配蔬果,所以一定有一條「菜籃從沒超過 pk 格」的解。
   shortcut: 沒有圖檔的蔬果(枇杷、荔枝…)用 CSS 色塊+形狀代替,旁邊都有名字;之後有美術圖再換 VG.icon。 */
const VG = {};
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
