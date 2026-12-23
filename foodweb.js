'use strict';
/* ===== 誰吃誰?食物網(第 10 關起)=====
   接在 adv.js 的 GAMES.foodchain 後面:舊的 9 關照舊,關卡帶 fw 的才走這裡的玩法。
   FW.SP 生物;FW.LV 關卡;線一律寫成「被吃的>吃牠的」。judge / effect / who / marks 是不碰畫面的規則,交接工具/solver/foodweb.js 會檢查。 */
const FW = {};
// n 名字、e 圖示(字或 face 代號 f 或 svg)、d 小檔案、food 主食(連錯時說明用)、pl 是植物或藻類
// eat 牠在 EATS 裡當「吃的人」的名字、as 牠在 EATS 裡當「被吃的」的名字、may EATS 沒寫但也可能吃的:這三個只用來判斷「不能說你錯」
FW.SP = {
  rice: { n: '水稻', e: '🌾', pl: 1, as: ['稻穀', '青草'], d: '田裡的主角。照著陽光,用水和空氣自己製造養分,是「生產者」。' },
  alg: { n: '藻類', svg: 1, pl: 1, as: ['藻類', '浮游植物'], d: '長在水裡和泥土表面,綠綠滑滑的。照著陽光自己製造養分,也是「生產者」。' },
  hop: { n: '稻蝗', e: '🦗', food: '稻葉', eat: '蚱蜢', as: ['蚱蜢'], d: '住在稻田裡的蝗蟲,用強壯的大顎啃食稻葉。' },
  bph: { n: '褐飛蝨', svg: 1, food: '稻子的汁液', as: ['蚱蜢', '毛毛蟲'], d: '很小的昆蟲,成群躲在稻叢底部,用像針一樣的嘴吸稻子的汁液。' },
  rat: { n: '小黃腹鼠', e: '🐀', food: '植物的種子、根和莖', eat: '田鼠', as: ['田鼠'], d: '住在田野裡的老鼠,主要吃種子、根和莖,也會吃田裡的作物。' },
  snail: { n: '石田螺', f: 'fieldsnail', food: '藻類和碎屑', eat: '田螺', as: ['田螺'], may: ['rice'], d: '台灣本土的螺,吃水裡的藻類和碎屑。' },
  loach: { n: '泥鰍', svg: 1, food: '藻類、碎屑和水裡的小蟲', as: ['溪哥'], may: ['rice', 'bph'], d: '身體細長的魚,常鑽在泥裡,吃藻類、碎屑和水裡的小蟲。' },
  frog: { n: '澤蛙', e: '🐸', food: '昆蟲', eat: '青蛙', as: ['青蛙', '蝌蚪'], may: ['rat'], d: '稻田裡常見的蛙,主要捕捉身邊會動的昆蟲,啃稻葉的、吸稻汁的都吃。' },
  spider: { n: '狼蛛', e: '🕷️', food: '小昆蟲', eat: '蜘蛛', as: ['蜘蛛'], d: '不結網的蜘蛛,在稻叢裡走來走去,捕捉吸稻汁的小昆蟲。' },
  snake: { n: '草花蛇', e: '🐍', food: '魚、青蛙和蝌蚪', eat: '蛇', as: ['蛇'], may: ['loach'], d: '常在水田和水溝活動的蛇,捕食魚、青蛙和蝌蚪。' },
  cattle: { n: '黃頭鷺', f: 'egretYellow', food: '蝗蟲這類大一點的昆蟲,還有青蛙', eat: '夜鷺', as: ['夜鷺'], may: ['bph', 'spider', 'rat'], d: '常跟著牛或割草機走,捉被嚇得跳起來的蝗蟲,也會吃青蛙。' },
  egret: { n: '小白鷺', f: 'egret', food: '小魚、蝦子和青蛙', eat: '夜鷺', as: ['夜鷺'], may: ['bph', 'spider', 'rat', 'loach'], d: '黑嘴、黃腳趾。用腳攪動水底,把躲起來的小魚趕出來吃,也會吃青蛙。' },
  kite: { n: '黑翅鳶', svg: 1, food: '老鼠這類小型哺乳動物', eat: '大冠鷲', as: [], may: ['bph', 'spider'], d: '住在農田附近的小型猛禽,主要捕捉小型哺乳動物。' },
  apple: { n: '福壽螺', svg: 1, food: '藻類和嫩嫩的水生植物', eat: '田螺', as: ['田螺'], may: ['snail'], d: '1979 年從南美洲引進的外來種。吃得[˙ㄉㄜ]很雜,藻類和水草都吃,也會啃剛種下的稻苗。' },
  duck: { n: '鴨子', f: 'duck', food: '螺類、小蟲和雜草', eat: '鴨子', as: ['鴨子'], d: '農夫在插秧後放進田裡的小幫手,會吃福壽螺、小蟲和雜草。' }
};
FW.SVG = {      // 沒有現成圖的,用簡單的向量圖
  alg: '<path d="M8 54Q32 44 56 54Z" fill="#b08a5a"/><g fill="none" stroke="#3f9b46" stroke-width="5" stroke-linecap="round"><path d="M16 50Q8 36 17 26T16 8"/><path d="M27 48Q20 34 30 24T27 6"/><path d="M38 48Q46 36 36 25T40 7"/><path d="M49 50Q57 38 48 28T51 12"/></g>',
  bph: '<g stroke="#5b3a1c" stroke-width="3" stroke-linecap="round" fill="none"><path d="M24 40L14 54M32 42L30 56M40 40L50 54M20 22L10 12M24 18L20 7"/></g><ellipse cx="34" cy="32" rx="22" ry="12" fill="#a9713a" stroke="#5b3a1c" stroke-width="2.5"/><path d="M26 24Q46 16 60 30Q46 42 28 38Z" fill="#d9b27c" opacity=".85" stroke="#5b3a1c" stroke-width="2"/><circle cx="17" cy="29" r="4" fill="#3a2412"/>',
  loach: '<path d="M5 34Q12 22 26 28T46 32Q52 32 60 22Q59 34 61 42Q52 38 46 40Q34 46 22 41Q10 42 5 34Z" fill="#a58a4e" stroke="#5b4a24" stroke-width="2.5"/><g fill="#5b4a24"><circle cx="24" cy="32" r="2"/><circle cx="32" cy="35" r="2"/><circle cx="40" cy="35" r="2"/><circle cx="12" cy="31" r="2.4"/></g><path d="M6 36L1 42M8 38L5 46" stroke="#5b4a24" stroke-width="2" stroke-linecap="round"/>',
  kite: '<path d="M20 26Q30 16 42 24Q50 32 46 48L52 60L40 54Q26 54 22 42Z" fill="#fff" stroke="#4a4f58" stroke-width="2.5"/><path d="M30 26Q46 24 50 44L56 58Q38 50 30 26Z" fill="#a7b0bd" stroke="#4a4f58" stroke-width="2"/><path d="M29 25Q40 21 45 32Q36 38 29 25Z" fill="#23262c"/><circle cx="24" cy="18" r="12" fill="#fff" stroke="#4a4f58" stroke-width="2.5"/><path d="M13 17L5 22L14 24Z" fill="#33363d"/><circle cx="21" cy="17" r="4.2" fill="#d42a2a"/><circle cx="21" cy="17" r="1.8" fill="#111"/>',
  apple: '<path d="M56 60V6" stroke="#6fae46" stroke-width="4"/><g fill="#ff7fa8" stroke="#d9537f"><circle cx="53" cy="12" r="4"/><circle cx="59" cy="15" r="4"/><circle cx="53" cy="19" r="4"/><circle cx="59" cy="22" r="4"/><circle cx="54" cy="26" r="4"/></g><path d="M4 58Q14 50 40 52L46 58Z" fill="#8a7a5a"/><circle cx="26" cy="36" r="19" fill="#d6a531" stroke="#6b4a12" stroke-width="2.5"/><path d="M26 36m0 0q-6-6 2-9q10-1 9 9q-3 12-15 9q-11-5-8-18" fill="none" stroke="#6b4a12" stroke-width="2.5"/>'
};
FW.icon = id => { const s = FW.SP[id]; return s.svg ? `<svg viewBox="0 0 64 64" width="50" height="50">${FW.SVG[id]}</svg>` : s.f ? face(s.f, 50) : s.e; };

/* ---- 規則(純函式)---- */
FW.may = (a, b) => { const A = FW.SP[a], B = FW.SP[b]; return (B.may || []).includes(a) || !!B.eat && A.as.some(x => eats(B.eat, x)); };      // b 有沒有可能吃 a(從寬)
// 玩家連了 a>b:ok 對、again 連過了、soft 真的有可能但不是主要的(不算失誤)、rev 方向反了、no 沒有這個關係
FW.judge = (es, got, a, b) => es.includes(a + '>' + b) ? got.has(a + '>' + b) ? 'again' : 'ok' : FW.may(a, b) ? 'soft' : es.includes(b + '>' + a) ? 'rev' : 'no';
FW.ids = es => [...new Set(es.flatMap(e => e.split('>')))];
/** x 不見了(dir -1)或新來(dir 1),算到隔一層。
 * @returns {Object<string, {s: number, k: string, m: string}>} s:1 變多、-1 變少、0 說不準;沒列出來的 = 隔太遠。k 是哪一種關係、m 是中間那一種生物 */
FW.effect = (es, x, dir) => {
  const eat = (a, b) => es.includes(a + '>' + b), ids = FW.ids(es), out = {};
  ids.forEach(y => {
    if (y === x) return; const one = [], two = [];
    if (eat(y, x)) one.push({ s: -dir, k: 'prey' });
    if (eat(x, y)) one.push({ s: dir, k: 'pred' });
    ids.forEach(m => {
      if (m === x || m === y) return;
      if (eat(m, x) && eat(y, m)) two.push({ s: dir, k: 'under', m });      // 獵物的獵物
      if (eat(m, x) && eat(m, y)) two.push({ s: -dir, k: 'rival', m });     // 吃同一種食物
      if (eat(x, m) && eat(m, y)) two.push({ s: dir, k: 'over', m });       // 天敵的天敵
      if (eat(x, m) && eat(y, m)) two.push({ s: 0, k: 'share', m });        // 天敵相同:天敵餓了會變少,也可能改吃牠,說不準
    });
    if (!one.length && !two.length) return;
    const all = one.length ? one.concat(two.filter(t => t.s)) : two;
    out[y] = all.every(t => t.s === all[0].s) ? all[0] : { s: 0, k: 'mix' };
  });
  return out;
};
// 看到 see = { 生物: 1 或 -1 },有可能是誰不見了(說不準的也算有可能,這樣答案才真的唯一)
FW.who = (es, see) => FW.ids(es).filter(c => !(c in see) && !FW.whoBad(es, see, c));
FW.whoBad = (es, see, c) => { const ef = FW.effect(es, c, -1); return Object.keys(see).find(y => !ef[y] || (ef[y].s && ef[y].s !== see[y])); };
FW.marks = (es, x) => es.filter(e => { const [a, b] = e.split('>'); return b !== x && es.includes(a + '>' + x); });      // 和 x 搶同一種食物的線
FW.stars = (em, pm) => [em <= 3, em <= 1 && pm === 0];
FW.ta = k => FW.SP[k].pl ? '它' : '牠';
FW.why = (x, y, r, dir) => {      // 為什麼變多或變少
  const X = FW.SP[x].n, Y = FW.SP[y].n, M = r.m && FW.SP[r.m].n;
  return dir < 0 ? {
    prey: `${X}會吃${Y}。${X}不見了,天敵變少,${Y}就變多了。`, pred: `${Y}要吃${X}。${X}不見了,食物變少,${Y}就變少了。`,
    under: `${X}不見了,${M}會變多。${M}變多,就吃掉更多${Y},所以${Y}變少了。`, rival: `${X}不見了,沒有誰和${Y}搶${M},食物變多,${Y}就變多了。`,
    over: `${X}不見了,吃${FW.ta(x)}的${M}會變少。${Y}要吃${M},食物也跟著變少,所以${Y}變少了。`
  }[r.k] : {
    prey: `來了${X},${Y}多了一種吃${FW.ta(y)}的動物,所以變少了。`, pred: `${Y}會吃${X}。來了${X},食物變多,${Y}就變多了。`,
    under: `${X}會吃${M},${M}就變少了。吃${Y}的動物變少,所以${Y}變多了。`, rival: `${X}和${Y}都吃${M},會互相搶食物。${Y}能吃到的${M}變少,就可能跟著變少了。`,
    over: `${M}有${X}可以吃,會變多。吃${M}的${Y}食物變多,也跟著變多了。`
  }[r.k];
};
FW.clue = (x, y, r) => {      // 預測錯了、按提示:指出該看哪一條線,不直接說答案
  const X = FW.SP[x].n, Y = FW.SP[y].n, M = r.m && FW.SP[r.m].n;
  return { prey: `看箭頭:${X}會吃${Y},是${FW.ta(y)}的天敵。天敵的數量變了,${Y}會怎麼樣?`, pred: `看箭頭:${X}是${Y}的食物。食物的數量變了,${Y}會怎麼樣?` }[r.k]
    || (r.k === 'rival' ? `${X}和${Y}都吃${M}。想想看,${Y}能吃到的${M}變多還是變少?` : `${X}和${Y}中間隔著${M}。先想${M}會變多還是變少,再想${Y}。`);
};
FW.no = (es, a, b, r) => {      // 連錯的原因
  const A = FW.SP[a], B = FW.SP[b];
  return r === 'soft' ? `${B.n}有時候也可能吃${A.n},所以不算失誤。不過這張圖只找最主要的關係,換一條試試看。`
    : r === 'again' ? '這一條已經連好了。'
      : r === 'rev' ? `方向反了!是${A.n}吃${B.n}。箭頭要從被吃的${B.n},指向吃牠的${A.n}。`
        : B.pl ? `${B.n}靠陽光自己製造養分,不吃${A.n}。箭頭要指向吃東西的那一個。` : `${B.n}主要吃${B.food},通常不會去吃${A.n}。`;
};

/* ---- 關卡 ---- pos 位置;es 一開始要連的線;steps:cut 拿掉 x 再預測 ask、who 倒推是誰不見了、new 新來的 x 要連 es、mark 找被搶食物的線、add 預測 x 來了以後;out 最後一句 */
FW.LV = [
  { t: '食物網:一種生物可以連好幾條線,箭頭從被吃的指向吃牠的',
    pos: { rice: [374, 245], hop: [652, 245], bph: [96, 245], frog: [652, 66], cattle: [930, 245] }, es: 'rice>hop rice>bph hop>frog bph>frog hop>cattle frog>cattle',
    steps: [], out: '一種生物會吃好幾種食物,也會被好幾種動物吃。很多條食物鏈交織在一起,就成了「食物網」。',
    rules: ['把食物網連完', '連錯不超過 3 次', '連錯不超過 1 次'] },
  { t: '少了一種會怎樣?先預測誰變多、誰變少',
    pos: { rice: [374, 245], hop: [652, 245], bph: [374, 424], spider: [96, 424], frog: [652, 424], snake: [930, 424] }, es: 'rice>hop rice>bph bph>spider bph>frog hop>frog frog>snake',
    steps: [{ k: 'cut', x: 'frog', ask: ['hop', 'snake'], say: '假如稻田裡的澤蛙都不見了。' }],
    out: '天敵少了,獵物會變多;食物少了,獵食者會變少。青蛙不見了,上面和下面的生物都會受影響。' },
  { t: '連鎖反應:影響會一層一層傳下去',
    pos: { rice: [374, 66], hop: [652, 66], rat: [96, 66], frog: [930, 245], cattle: [930, 66], kite: [96, 245] }, es: 'rice>hop rice>rat hop>frog hop>cattle frog>cattle rat>kite',
    steps: [{ k: 'cut', x: 'kite', ask: ['rat', 'rice'], say: '假如黑翅鳶不再飛來這片稻田。' }, { k: 'cut', x: 'rice', ask: ['rat', 'kite'], say: '黑翅鳶回來了。換一個:假如這片田都不種[ㄓㄨㄥˋ]水稻了。' }],
    out: '黑翅鳶不吃水稻,卻能保護水稻。所以有些農夫會在田邊立起高高的棲架,請牠們來停、來捉老鼠。' },
  { t: '倒過來推理:看誰變多、誰變少,找出不見的是誰',
    pos: { rice: [652, 66], bph: [652, 245], spider: [930, 66], frog: [374, 424], alg: [96, 66], loach: [374, 66], egret: [374, 245] }, es: 'rice>bph bph>spider bph>frog alg>loach loach>egret frog>egret',
    steps: [{ k: 'who', x: 'egret', see: ['loach', 'alg', 'frog'] }, { k: 'who', x: 'rice', see: ['bph', 'spider'] }],
    out: '科學家也是這樣推理的:長期記錄每種生物的數量,再從變化找出原因。' },
  { t: '外來種來了:福壽螺闖進稻田,會影響哪些線?',
    pos: { rice: [374, 66], hop: [374, 245], frog: [374, 424], cattle: [96, 245], alg: [652, 245], snail: [930, 245], apple: [652, 66] }, es: 'rice>hop hop>frog hop>cattle frog>cattle alg>snail',
    steps: [{ k: 'new', x: 'apple', es: ['rice>apple', 'alg>apple'], say: '福壽螺闖進稻田了!牠會吃什麼?看看牠的小檔案,把牠的線連上。' }, { k: 'mark', x: 'apple' },
      { k: 'add', x: 'apple', ask: ['rice', 'snail'], say: '福壽螺越來越多。' }, { k: 'cut', x: 'apple', ask: ['snail'], say: '農夫把福壽螺一顆一顆撿走,水裡找不到牠了。' }],
    out: '福壽螺在台灣的天敵不多,又生得[˙ㄉㄜ]很快,真的要撿光很難。不亂放生外來種,才是最好的方法。' },
  { t: '稻田守護員:連線、預測、外來種,全部用上',
    pos: { rice: [374, 424], hop: [374, 245], frog: [374, 66], rat: [96, 424], kite: [96, 245], alg: [652, 424], snail: [930, 424], apple: [652, 245], duck: [930, 245] }, es: 'rice>hop hop>frog rice>rat rat>kite alg>snail',
    steps: [{ k: 'cut', x: 'frog', ask: ['hop', 'rice'], say: '假如稻田裡的澤蛙都不見了。' }, { k: 'new', x: 'apple', es: ['rice>apple', 'alg>apple'], say: '澤蛙回來了,可是福壽螺闖進來了!把牠的線連上。' }, { k: 'mark', x: 'apple' },
      { k: 'add', x: 'apple', ask: ['snail', 'rice'], say: '福壽螺越來越多。' }, { k: 'new', x: 'duck', es: ['apple>duck'], say: '農夫想到一個辦法:插秧後大約二十天,把小鴨放進田裡。連上牠最重要的線。' },
      { k: 'add', x: 'duck', ask: ['apple', 'rice'], say: '小鴨在田裡走來走去找東西吃。' }],
    out: '你完成了整片稻田的食物網!每一種生物都和別的生物連在一起,動了一個,就會牽動好多個。' }
].map(L => Object.assign({ fw: 1, rules: ['完成全部任務', '連錯、找錯不超過 3 次', '連錯、找錯不超過 1 次,而且預測全部一次就對'] }, L, { es: L.es.split(' ') }));
FW.full = L => L.es.concat(...L.steps.map(s => s.es || []));      // 連同後來加進來的線
FW.NEWN = MGL.foodchain.length + 1;
MGL.foodchain.push(...FW.LV);
MG_NEW.foodchain = FW.NEWN;
MG_CH.foodchain = [{ n: '排出食物鏈', em: '🐟', k: FW.NEWN - 1 }, { n: '稻田食物網', em: '🌾', k: FW.LV.length }];

/* ---- 線的幾何(卡片 W×H,位置是中心)---- */
FW.W = 156; FW.H = 112;
FW.clip = (p, q, g) => { const dx = q[0] - p[0], dy = q[1] - p[1], t = Math.min((FW.W / 2 + g) / Math.abs(dx || 1e-9), (FW.H / 2 + g) / Math.abs(dy || 1e-9), .5); return [p[0] + dx * t, p[1] + dy * t]; };      // 從 p 往 q,剛好離開卡片的地方
FW.seg = (L, e) => { const [a, b] = e.split('>').map(k => L.pos[k]); return [FW.clip(a, b, 2), FW.clip(b, a, 8)]; };
FW.dist = (p, s) => { const [a, b] = s, dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t); };

const _fwOld = GAMES.foodchain;
GAMES.foodchain = (play, done, loc, Ls) => Ls[0] && Ls[0].fw ? FW.game(play, done, Ls[0]) : _fwOld(play, done, loc, Ls);

FW.game = (play, done, L) => {
  const N = k => FW.SP[k].n, Q = s => play.querySelector(s);
  let es = L.es.slice(), got = new Set(), weak = new Set(), here = new Set(FW.ids(es)), need = L.es, phase = '', step = -1, st = null, qi = 0, missQ = false, em = 0, pm = 0, over = false, stopped = false;
  let sel = null, from = null, drag = null, pid = null, p0 = null, pulse = [];
  play.innerHTML = `<style>
    #fwb{position:absolute;left:0;top:0;width:1024px;height:490px;touch-action:none;user-select:none;-webkit-user-select:none}
    .fwn{position:absolute;width:${FW.W}px;height:${FW.H}px;box-sizing:border-box;border:4px solid #a98a5b;border-radius:20px;background:#fffbe8;text-align:center;pointer-events:none;transition:opacity .6s,transform .3s}
    .fwn .i{height:54px;font-size:42px;line-height:54px;display:flex;align-items:center;justify-content:center}.fwn .t{font-size:19px;font-weight:700;line-height:1.2;white-space:nowrap;letter-spacing:0}
    .fwn .b{position:absolute;left:10px;right:10px;bottom:4px;height:9px;border-radius:5px;background:#e3dcc6;overflow:hidden}.fwn .b i{display:block;height:100%;width:50%;background:#7cb45c;transition:width 1.2s,background-color 1.2s}
    .fwn .m{position:absolute;right:-6px;top:-8px;font-size:24px;line-height:34px;min-width:34px;border-radius:17px;background:#fff;box-shadow:0 0 0 3px #a98a5b;display:none}
    .fwn.pl{background:#eaf7d6}.fwn.on{border-color:#ff9800;box-shadow:0 0 0 5px #ffd54f}.fwn.gone{opacity:.25;transform:scale(.86)}.fwn.off{display:none}.fwn.ask{border-color:#3b82c4;box-shadow:0 0 0 5px #a8d4f5}
    .fwn.no{animation:fwno .45s}@keyframes fwno{25%,75%{transform:translateX(-8px)}50%{transform:translateX(8px)}}.fwn.hi,#fwb .hi{animation:fwhi .7s 4}@keyframes fwhi{50%{opacity:.35}}
    #fwp{position:absolute;left:12px;top:496px;width:1000px;height:176px;box-sizing:border-box;border:3px solid #e0cf9c;border-radius:24px;background:rgba(255,251,232,.95)}
    #fwh{position:absolute;left:18px;top:4px;font-size:20px;font-weight:700;color:#7a4a12;white-space:nowrap}#fwm{position:absolute;left:18px;top:44px;height:122px;font-size:21px;line-height:1.5;overflow:hidden}
    #fwp .btn{font-size:21px;padding:0 2px;height:62px;line-height:1.3;letter-spacing:0;white-space:nowrap}</style>
    <div id="fwb"><svg width="1024" height="490" style="position:absolute;left:0;top:0;pointer-events:none"><g id="fwl"></g></svg>${Object.keys(L.pos).map(k => `<div class="fwn${FW.SP[k].pl ? ' pl' : ''}${here.has(k) ? '' : ' off'}" data-k="${k}" style="left:${L.pos[k][0] - FW.W / 2}px;top:${L.pos[k][1] - FW.H / 2}px"><div class="i">${FW.icon(k)}</div><div class="t">${zh(N(k))}</div><div class="b"><i></i></div><div class="m"></div></div>`).join('')}</div>
    <div id="fwp"><div id="fwh"></div><div id="fwm"></div><div id="fwc"></div></div>`;
  const web = Q('#fwb'), card = k => Q(`.fwn[data-k="${k}"]`);
  // 下面的說明框:標題、內容、右邊的按鈕 [[字, 做什麼, 樣式]]
  function panel(h, m, bs = [], quiet) {
    Q('#fwh').innerHTML = zh(h); const M = Q('#fwm'), c = Q('#fwc'); M.innerHTML = zh(m); M.style.width = (bs.length ? 740 : 960) + 'px'; c.innerHTML = '';
    for (let f = 21; f >= 19; f--) { M.style.fontSize = f + 'px'; if (M.scrollHeight <= M.clientHeight) break; }
    bs.forEach((b, i) => put(c, btn(b[0], 772, bs.length > 1 ? 16 + i * 76 : 56, b[1], b[2] || '', 212)));
    if (!quiet) say(m, 'guide');
  }
  function lines() {
    const arrow = (s, c, w, dash, cls = '') => { const [p, q] = s, a = Math.atan2(q[1] - p[1], q[0] - p[0]), h = (d, r) => (q[0] + Math.cos(a + d) * r) + ' ' + (q[1] + Math.sin(a + d) * r); return `<g class="${cls}"><line x1="${p[0]}" y1="${p[1]}" x2="${q[0] - Math.cos(a) * 14}" y2="${q[1] - Math.sin(a) * 14}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${dash ? ' stroke-dasharray="4 13"' : ''}/><path d="M${q[0]} ${q[1]}L${h(2.65, 24)}L${h(-2.65, 24)}Z" fill="${c}"/></g>`; };
    const lost = st && phase !== 'link' && ((st.k === 'cut' && st.x) || (st.k === 'who' && phase === 'next' && st.x));
    Q('#fwl').innerHTML = [...got].map(e => { const w = weak.has(e), g = lost && e.split('>').includes(lost); return `<g opacity="${g ? .2 : 1}">${arrow(FW.seg(L, e), w ? '#e4572e' : phase === 'mark' ? '#5b7fa6' : '#8a5a2b', phase === 'mark' ? 9 : 6, w, pulse.includes(e) ? 'hi' : '')}</g>`; }).join('')
      + (drag ? arrow([FW.clip(L.pos[from], drag, 2), drag], '#ff9800', 7, false) : '');
  }
  const light = () => Object.keys(L.pos).forEach(k => card(k).classList.toggle('on', k === sel || k === from && !!drag || !!drag && k === nodeAt(drag)));
  const flash = (els, c) => els.forEach(el => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); });
  const miss = () => { SND.soft(); if (perfMiss()) em++; };
  function amount(k, s) {      // s:1 變多、-1 變少、0 說不準、null 還原、'gone' 不見了
    const el = card(k), i = el.querySelector('.b i'), m = el.querySelector('.m');
    el.classList.toggle('gone', s === 'gone'); i.style.width = s === 'gone' ? '0' : s > 0 ? '92%' : s < 0 ? '16%' : '50%'; i.style.backgroundColor = s > 0 ? '#2f8f3a' : s < 0 ? '#e4572e' : '#7cb45c';
    m.style.display = s === null || s === 'gone' ? 'none' : 'block'; m.textContent = s > 0 ? '⬆️' : s < 0 ? '⬇️' : '❔';
  }
  const reset = () => { here.forEach(k => { amount(k, null); card(k).classList.remove('ask'); }); weak.clear(); };

  /* 每一步 */
  function next() {
    if (stopped || over) return; reset(); step++; st = L.steps[step]; sel = null; qi = 0; missQ = false;
    if (!st) { phase = 'end'; panel('🎉 完成了!', L.out, [['完成 ▶', end, 'go']]); }
    else if (st.k === 'new') { here.add(st.x); card(st.x).classList.remove('off'); flash([card(st.x)], 'hi'); need = st.es; es = es.concat(st.es); phase = 'link'; panel(count(), st.say, [FILE]); }
    else if (st.k === 'mark') { phase = 'mark'; panel(count(), `${N(st.x)}和別的動物搶食物。哪幾條線的食物,會被${N(st.x)}吃掉?點一點那些線。`); }
    else if (st.k === 'who') { phase = 'who'; const ef = FW.effect(es, st.x, -1); st.see.forEach(k => amount(k, ef[k].s)); panel('🔍 是誰不見了?', `有一種生物從稻田消失了!${st.see.map(k => N(k) + (ef[k].s > 0 ? '變多' : '變少')).join(',')}。看箭頭推理,點出不見的是誰。`); }
    else { phase = 'ask'; if (st.k === 'cut') amount(st.x, 'gone'); ask(st.say); }
    lines(); light();
  }
  const count = () => phase === 'mark' ? `🔍 找到 ${weak.size} / ${FW.marks(es, st.x).length} 條` : `🕸️ 已經連好 ${need.filter(e => got.has(e)).length} / ${need.length} 條`;
  const FILE = ['📇 看小檔案', () => { phase = 'read'; sel = null; light(); panel(count(), '點一點每種生物,看看牠吃什麼。看完再回來連線。', [LINK]); }], LINK = ['✏️ 開始連線', () => { phase = 'link'; sel = null; light(); panel(count(), '從被吃的拉一條線到吃牠的。也可以先點被吃的,再點吃牠的。', [FILE]); }, 'go'];
  const GO = ['繼續 ▶', next, 'go'], UD = [['⬆️ 變多', () => guess(1)], ['⬇️ 變少', () => guess(-1)]], QN = () => `🔮 預測 ${qi + 1} / ${st.ask.length}`;
  function link(a, b) {
    sel = null; const r = FW.judge(es, got, a, b);
    if (r !== 'ok') { if (r === 'soft' || r === 'again') SND.pop(); else { miss(); flash([card(a), card(b)], 'no'); } panel(count(), FW.no(es, a, b, r), [FILE]); return; }
    got.add(a + '>' + b); SND.ok(); const all = need.every(e => got.has(e));
    if (all) phase = 'next'; panel(count(), `對!${N(b)}會吃${N(a)}。${all ? '線都連好了!' : ''}`, [all ? GO : FILE]);
  }
  function ask(pre = '') {
    const y = st.ask[qi]; phase = 'ask'; missQ = false; card(y).classList.add('ask');
    panel(QN(), `${pre}你覺得${N(y)}會變多,還是變少?`, UD);
  }
  const dir = () => st.k === 'add' ? 1 : -1, eff = () => FW.effect(es, st.x, dir());
  function guess(s) {
    if (phase !== 'ask') return; const y = st.ask[qi], r = eff()[y];
    if (r.s !== s) { SND.soft(); perfMiss(); if (!missQ) { missQ = true; pm++; } flash([card(y)], 'no'); panel(QN(), '再想一想。' + FW.clue(st.x, y, r), UD); return; }
    SND.ok(); phase = 'next'; card(y).classList.remove('ask'); amount(y, r.s);
    panel(QN(), '答對了!' + FW.why(st.x, y, r, dir()), [['繼續 ▶', () => { qi++; if (qi < st.ask.length) ask(); else rest(); }, 'go']]);
  }
  function rest() {      // 其他生物也演出來;說不準的老實標 ❔
    const ef = eff(), q = Object.values(ef).some(r => !r.s); Object.keys(ef).forEach(k => amount(k, ef[k].s));
    panel('📊 整片稻田的變化', (q ? '有問號的生物,有的原因讓牠變多,有的讓牠變少,光看這張圖說不準。' : '其他生物也跟著變了。') + '真正的稻田還有天氣、農藥和更多生物,變化會更複雜。', [GO]);
  }
  function suspect(k) {
    const ef = FW.effect(es, st.x, -1), see = Object.fromEntries(st.see.map(y => [y, ef[y].s]));
    if (k in see) { SND.pop(); panel('🔍 是誰不見了?', `${N(k)}只是變${see[k] > 0 ? '多' : '少'}了,還在田裡。找找看,是誰不見了?`); return; }
    const y = FW.whoBad(es, see, k);
    if (y) { SND.soft(); perfMiss(); pm++; flash([card(k)], 'no'); const r = FW.effect(es, k, -1)[y]; panel('🔍 是誰不見了?', `如果是${N(k)}不見了,${N(y)}${r ? '應該會變' + (r.s > 0 ? '多' : '少') : '離牠很遠,不會馬上改變'},和[ㄏㄢˋ]看到的不一樣。`); return; }
    SND.ok(); phase = 'next'; amount(k, 'gone'); lines(); panel('🔍 找到了!', `不見的是${N(k)}!` + FW.why(k, st.see[0], ef[st.see[0]], -1) + '再順著箭頭往下推,其他的變化也都對得上。', [GO]);
  }
  function mark(p) {
    const e = [...got].map(k => [FW.dist(p, FW.seg(L, k)), k]).sort((a, b) => a[0] - b[0])[0]; if (!e || e[0] > 45) return;
    const [a, b] = e[1].split('>'), all = FW.marks(es, st.x);
    if (weak.has(e[1])) return;
    if (b === st.x || a === st.x) { SND.pop(); panel(count(), `這是${N(st.x)}自己的線。找一找,還有誰也吃一樣的食物?`); return; }
    if (!all.includes(e[1])) { miss(); panel(count(), `這條線的食物是${N(a)}。${N(st.x)}不吃${N(a)},所以沒有直接搶走${N(b)}的食物。`); return; }
    weak.add(e[1]); SND.ok(); const ok = weak.size === all.length; if (ok) phase = 'next';
    panel(ok ? '🔍 全部找到了!' : count(), `對!${N(st.x)}也吃${N(a)},${N(b)}能吃到的就變少了。`, ok ? [GO] : []);
  }
  function end() { if (over || stopped) return; over = true; phase = ''; done({ sc: Math.max(.2, 1 - em * .08 - pm * .12), ok: FW.stars(em, pm), rules: L.rules }); }

  /* 觸控:拖曳連線,或點一下再點一下;只認第一根手指 */
  const at = e => { const b = web.getBoundingClientRect(); return [(e.clientX - b.left) * 1024 / b.width, (e.clientY - b.top) * 490 / b.height]; };
  const nodeAt = p => [...here].find(k => Math.abs(p[0] - L.pos[k][0]) <= FW.W / 2 + 6 && Math.abs(p[1] - L.pos[k][1]) <= FW.H / 2 + 6);
  web.onpointerdown = e => { if (pid !== null && !e.isPrimary) return; pid = e.pointerId; try { web.setPointerCapture(pid); } catch (x) { } pulse = []; p0 = at(e); from = nodeAt(p0) || null; drag = null; };
  web.onpointermove = e => { if (e.pointerId !== pid || !from || !/^(link|read)$/.test(phase)) return; const p = at(e); if (!drag && Math.hypot(p[0] - p0[0], p[1] - p0[1]) < 16) return; drag = p; lines(); light(); };
  web.onpointerup = e => {
    if (e.pointerId !== pid) return; pid = null; const p = at(e), k = nodeAt(p), a = from, dg = drag; from = drag = null;
    if (dg) { sel = null; if (k && k !== a) { phase = 'link'; link(a, k); } }
    else if (phase === 'mark') mark(p);
    else if (!k || k !== a) sel = null;
    else if (phase === 'who') suspect(k);
    else if (phase === 'read') { SND.pop(); sel = k; panel(count(), `${N(k)}:${FW.SP[k].d}`, [LINK]); }
    else if (phase === 'link') { SND.pop(); if (sel === k) sel = null; else if (sel) link(sel, k); else { sel = k; panel(count(), `你選了${N(k)}。誰會吃${FW.ta(k)}?再點那一個,箭頭就會指過去。`, [FILE]); } }
    lines(); light();
  };
  web.onpointercancel = e => { if (e.pointerId === pid) { pid = null; from = drag = null; lines(); light(); } };

  // 開場:先看小檔案
  phase = 'read'; panel(count(), '先點一點每種生物,看看牠吃什麼,再開始連線。箭頭要從被吃的,指向吃牠的。', [LINK]); lines();
  window.__foodweb = { L, get es() { return es; }, get got() { return got; }, get phase() { return phase; }, get st() { return st; }, get qi() { return qi; }, get em() { return em; }, get pm() { return pm; }, eff, need: () => need };
  return {
    stop() { stopped = true; },
    hint() {
      if (over || stopped) return;
      if (phase === 'link' || phase === 'read') {
        const [a, b] = need.find(e => !got.has(e)).split('>'); phase = 'link'; sel = null; light(); flash([card(a), card(b)], 'hi');
        panel(count(), `看看發亮的${N(a)}和${N(b)}。${N(b)}:${FW.SP[b].d}`, [FILE]);
      } else if (phase === 'ask') { const y = st.ask[qi]; panel(QN(), FW.clue(st.x, y, eff()[y]), UD); }
      else if (phase === 'who') { const y = st.see[0], s = FW.effect(es, st.x, -1)[y].s; flash([card(y)], 'hi'); panel('🔍 是誰不見了?', `先看${N(y)}:牠變${s > 0 ? '多' : '少'}了,可能是${s > 0 ? '吃牠的天敵不見了' : '牠的食物不見了'}。`); }
      else if (phase === 'mark') { pulse = [FW.marks(es, st.x).find(e => !weak.has(e))]; lines(); panel(count(), `先看${N(st.x)}吃哪些東西,再找從同一種食物出發的線。閃爍的那一條就是。`); }
      else toast('這一步完成了,按「繼續」往下走');
    }
  };
};
