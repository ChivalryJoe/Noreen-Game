'use strict';
/* ===== 動物回家(E-7):先選對家,再點相鄰格子一步一步走回去;每走一步,車子(和別的危險)也走一步,動腦不比反應 =====
   AH.AN:7 種動物各有真實的移動特性;AH.LV:17 關(7 章,最後一章是夜間觀察)。
   格子:. 草地  # 岩石  R 馬路  C 安全通道(生態廊道/地下道/岩縫)  w 溪水  f 小瀑布  D 水壩  L 魚梯  s 沙灘  o 大海  b 灌木  t 樹  m 土堆  p 濕地
   危險 hz:{ ax:'x'(橫著走)|'y'(直著走), lane 所在的行/列, p0 起點, d 方向 ±1, len 長度, k 圖案 };每一步前進一格,走到邊邊會從另一邊繞回來。
   shortcut: 狀態空間 = 格子 × 危險週期 × 琵鷺體力,最大約 9×7×63×3,BFS 即時算得完;要更大的地圖時再改成 A*。 */
const AH = {};
AH.AN = {
  tiger: { e: '🐆', n: '石虎', home: '淺山的森林和草叢', opts: [['🌳', '淺山的森林和草叢'], ['🏖️', '海邊的沙灘'], ['🏔️', '高山的雪地']],
    fact: '石虎住在低海拔的淺山森林和草叢裡。可是馬路切過了牠的家,常有石虎過馬路被車撞到,所以人們蓋了「生態廊道」,讓石虎安全過馬路。', no: ['石虎不住在沙灘上,牠喜歡有草叢可以躲藏的地方。', '石虎住在低海拔的淺山,高山的雪地太冷了。'] },
  crab: { e: '🦀', n: '陸蟹', home: '海邊的森林', opts: [['🏜️', '乾乾的沙漠'], ['🌴', '海邊的森林'], ['🏔️', '高山的雪地']],
    fact: '陸蟹平常住在海邊的森林裡。每年夏天,媽媽們要橫著爬過馬路到海邊產卵,路上很危險,所以有些地方會封路讓螃蟹先過。', no: ['沙漠太乾了,陸蟹需要潮濕的地方。', '高山的雪地太冷了,陸蟹住在溫暖的海邊。'] },
  fish: { e: '🐟', n: '櫻花鉤吻鮭', home: '高山冰涼的溪流', opts: [['🌊', '溫暖的大海'], ['🏞️', '高山冰涼的溪流'], ['🪷', '平地的池塘']],
    fact: '櫻花鉤吻鮭是台灣特有的魚,只住在高山冰涼乾淨的溪流裡,數量非常少,是受保護的國寶魚。牠們喜歡逆著水流往上游,要跳過小瀑布,水壩太高的地方就要靠魚梯。', no: ['櫻花鉤吻鮭怕熱,不住在溫暖的大海。', '池塘的水太溫暖了,櫻花鉤吻鮭住在冰涼的高山溪流。'] },
  bird: { e: '🦢', n: '黑面琵鷺', home: '海邊的濕地', opts: [['🏜️', '乾乾的沙漠'], ['🌾', '海邊的濕地'], ['🌲', '深深的森林']],
    fact: '黑面琵鷺每年冬天會飛到台灣南部的海邊濕地過冬。牠們飛很遠的路,中途要在濕地休息、吃小魚,所以保護濕地很重要。', no: ['沙漠裡沒有小魚可以吃。', '森林裡沒有淺淺的水,琵鷺找不到魚。'] },
  turtle: { e: '🐢', n: '小海龜', home: '大海', opts: [['🌊', '大海'], ['🏜️', '乾乾的沙漠'], ['🌲', '深深的森林']],
    fact: '海龜媽媽在沙灘上產卵,小海龜孵出來以後,要爬過沙灘回到大海裡。牠們在沙灘上爬得慢,在海裡游得快。', no: ['沙漠沒有水,小海龜活不了。', '森林裡沒有海,小海龜要回大海去。'] },
  bear: { e: '🐻', n: '台灣黑熊', home: '高山的森林', opts: [['🏖️', '海邊的沙灘'], ['🌲', '高山的森林'], ['🏙️', '熱鬧的城市']],
    fact: '台灣黑熊住在中高海拔的森林裡,胸前有一塊白白的 V 字。牠很會爬樹,有時候會爬到樹上吃果子,也能爬過擋路的灌木叢。', no: ['海邊的沙灘沒有大樹,黑熊住在森林。', '城市裡沒有黑熊的食物,黑熊住在山裡的森林。'] },
  owl: { e: '🦉', n: '領角鴞', home: '森林和村子邊的樹上', opts: [['🌳', '森林和村子邊的樹上'], ['🌊', '大海裡'], ['🏔️', '高山的雪地']],
    fact: '領角鴞是夜裡出來活動的貓頭鷹,住在森林和村子附近的樹洞裡。牠的耳朵很靈,在黑暗中靠聽聲音找方向和找食物。', no: ['領角鴞是鳥,不住在海裡。', '領角鴞不住在高山的雪地。'] },
  pangolin: { e: '🦔', n: '穿山甲', home: '低海拔森林的土洞', hw: '森林', opts: [['🌲', '低海拔森林的土洞'], ['🏖️', '海邊的沙灘'], ['🏙️', '熱鬧的城市']],
    fact: '穿山甲在晚上出來找螞蟻和白蟻吃,牠有一雙很會挖土的前爪,白天就躲在自己挖的土洞裡睡覺。', no: ['沙灘上沒有螞蟻可以吃。', '城市裡沒有牠的土洞。'] },
  civet: { e: '🦝', n: '白鼻心', home: '森林的大樹上', opts: [['🌳', '森林的大樹上'], ['🏜️', '乾乾的沙漠'], ['🌊', '大海裡']],
    fact: '白鼻心臉上有一條白白的線,很會爬樹,晚上在樹上找果子吃,也會在樹與樹之間跳來跳去。', no: ['沙漠裡沒有大樹,白鼻心住在森林。', '白鼻心不會游到大海裡生活。'] }
};
AH.CH = [
  { n: '石虎回家', e: '🐆', k: 'tiger', know: '石虎要過馬路回家。路上有一種叫「生態廊道」的安全通道,石虎走進去,車子就撞不到牠。每走一步,車子也會走一步,看清楚再走。' },
  { n: '陸蟹回家', e: '🦀', k: 'crab', know: '大多數的螃蟹習慣橫著走,往前走又慢又不順。在這裡,陸蟹只能往左或往右走。想想看,什麼時候橫著過馬路最安全?' },
  { n: '鮭魚回家', e: '🐟', k: 'fish', know: '櫻花鉤吻鮭要逆著水流,往上游走。小瀑布可以一躍而上,高高的水壩跳不過去,要找魚梯。' },
  { n: '琵鷺回家', e: '🦢', k: 'bird', know: '黑面琵鷺飛行時,每飛三格就要停在濕地休息一下。路上沒有濕地,牠們就飛不到家了。' },
  { n: '海龜回家', e: '🐢', k: 'turtle', know: '小海龜在沙灘上爬得慢,走一格要算兩步,海鳥也會飛兩步;在海裡游得快,走一格只要一步。' },
  { n: '黑熊回家', e: '🐻', k: 'bear', know: '台灣黑熊很會爬樹。在這裡,灌木叢太密了走不過去,要先爬上旁邊的大樹,再跳到灌木的另一邊去。' },
  { n: '夜間觀察', e: '🌙', k: 'night', know: '很多動物晚上才出來活動。夜裡看不遠,但是動物的眼睛會反光,看到亮亮的眼睛,就要小心繞開。' }
];
// 關卡:an 動物、W×H 格子、st 起點、hm 家、hz 危險、vis 夜間視野(沒有就是白天)、cmp 聽方向、t 新東西、h 說明
AH.LV = [
  { ch: 0, an: 'tiger', t: '生態廊道', h: '馬路上有車子。石虎走進綠色的生態廊道,就不會被撞到。', st: [0, 4], hm: [6, 0], g: ['.......', 'RRRCRRR', 'RRRCRRR', '.......', '.......'], hz: [{ ax: 'x', lane: 1, p0: 0, d: 1, len: 5, k: '🚗' }, { ax: 'x', lane: 2, p0: 6, d: -1, len: 5, k: '🚙' }] },
  { ch: 0, an: 'tiger', t: '兩條馬路', h: '兩條馬路,車子往不同的方向開。車子一排一排的,找空檔再走。', st: [0, 5], hm: [8, 0], g: ['.........', 'RRRRRRCRR', 'RRRRRRCRR', '.........', 'RRCRRRRRR', '.........'], hz: [{ ax: 'x', lane: 1, p0: 0, d: 1, len: 6, k: '🚗' }, { ax: 'x', lane: 2, p0: 8, d: -1, len: 6, k: '🚙' }, { ax: 'x', lane: 4, p0: 3, d: -1, len: 7, k: '🚗' }] },
  { ch: 0, an: 'tiger', t: '大公車', h: '車子很多,公車也很長。想一想,走廊道要繞多遠?', st: [0, 6], hm: [8, 0], g: ['.........', 'RRCRRRRRR', 'RRCRRRRRR', '.........', 'RRRRRRCRR', 'RRRRRRCRR', '.........'], hz: [{ ax: 'x', lane: 1, p0: 0, d: 1, len: 6, k: '🚌' }, { ax: 'x', lane: 2, p0: 8, d: -1, len: 6, k: '🚗' }, { ax: 'x', lane: 4, p0: 3, d: 1, len: 6, k: '🚙' }, { ax: 'x', lane: 5, p0: 8, d: -1, len: 7, k: '🚌' }] },
  { ch: 1, an: 'crab', t: '只能橫著走', h: '陸蟹只能往左右走,往前往後都不行。可以停下來等一等。', st: [0, 2], hm: [8, 2], g: ['s..R..R..', 's..R..R..', 's..R..R..', 's..R..R..', 's..R..R..'], hz: [{ ax: 'y', lane: 3, p0: 0, d: 1, len: 1, k: '🚗' }, { ax: 'y', lane: 6, p0: 3, d: -1, len: 1, k: '🚙' }] },
  { ch: 1, an: 'crab', t: '三條馬路', h: '三條馬路,有一條有螃蟹專用的地下道。', st: [0, 2], hm: [8, 2], g: ['s.R.R.R..', 's.R.R.R..', 's.R.C.R..', 's.R.R.R..', 's.R.R.R..'], hz: [{ ax: 'y', lane: 2, p0: 0, d: 1, len: 2, k: '🚗' }, { ax: 'y', lane: 4, p0: 1, d: -1, len: 2, k: '🚙' }, { ax: 'y', lane: 6, p0: 3, d: 1, len: 1, k: '🚌' }] },
  { ch: 2, an: 'fish', t: '小瀑布和水壩', h: '小瀑布可以往上跳,水壩太高,要走旁邊的魚梯。', st: [2, 7], hm: [2, 0], g: ['#www#', '#www#', '#www#', '#DDL#', '#www#', '#fff#', '#www#', '#www#'] },
  { ch: 2, an: 'fish', t: '小心水鳥', h: '水鳥從上面飛過,會抓魚。魚躲進岩縫就安全。', st: [3, 7], hm: [3, 0], g: ['#wwwww#', '#wwwCw#', '#wwwww#', '#DDDLD#', '#wCwww#', '#wwfww#', '#wwwww#', '#wwwww#'], hz: [{ ax: 'x', lane: 4, p0: 0, d: 1, len: 2, k: '🦅' }, { ax: 'x', lane: 1, p0: 5, d: -1, len: 1, k: '🦅' }] },
  { ch: 3, an: 'bird', t: '飛三格要休息', h: '黑面琵鷺每飛三格,第三格要停在濕地。', st: [0, 4], hm: [8, 0], g: ['.........', '.........', '.........', '.........', '.........'].map((r, y) => r.split('').map((c, x) => [[0, 4], [3, 4], [6, 2], [8, 0], [3, 2], [5, 0]].some(p => p[0] === x && p[1] === y) ? 'p' : 'w').join('')) },
  { ch: 3, an: 'bird', t: '濕地變少了', h: '有些濕地被填掉了,要找路線。', st: [0, 5], hm: [8, 0], g: ['.........', '.........', '.........', '.........', '.........', '.........'].map((r, y) => r.split('').map((c, x) => [[0, 5], [3, 5], [3, 2], [5, 1], [6, 0], [8, 0], [7, 4], [1, 1]].some(p => p[0] === x && p[1] === y) ? 'p' : 'w').join('')) },
  { ch: 4, an: 'turtle', t: '沙灘上爬得慢', h: '在沙灘上走一格要兩步的時間,海鳥也會多走一步。', st: [4, 5], hm: [4, 0], g: ['ooooooooo', 'ooooooooo', 'ooooooooo', 'sssssssss', 'sssssssss', 'sssssssss'], hz: [{ ax: 'x', lane: 4, p0: 0, d: 1, len: 1, k: '🐦' }] },
  { ch: 4, an: 'turtle', t: '兩隻海鳥', h: '兩隻海鳥在沙灘上空巡邏。', st: [1, 5], hm: [7, 0], g: ['ooooooooo', 'ooooooooo', 'ooosssooo', 'sssssssss', 'sssssssss', 'sssssssss'], hz: [{ ax: 'x', lane: 4, p0: 0, d: 1, len: 1, k: '🐦' }, { ax: 'x', lane: 3, p0: 6, d: 1, len: 1, k: '🐦' }] },
  { ch: 5, an: 'bear', t: '爬樹跳過灌木', h: '灌木叢擋住路。先爬上樹,再跳過去。', st: [0, 5], hm: [8, 0], g: ['.........', '.........', 'bbbbbbbbb', '....t....', '.........', '.........'] },
  { ch: 5, an: 'bear', t: '兩道灌木', h: '有兩道灌木叢,要找對的樹。', st: [0, 6], hm: [8, 0], g: ['.........', '.....t...', 'bbbbbbbbb', '.....t...', '.........', 'bbbbbbbbb', '..t......'] },
  { ch: 6, an: 'tiger', t: '夜裡的石虎', h: '夜裡看不遠,但是車子的燈光和動物的眼睛會亮亮的。石虎的視力很好,看得比較遠。', st: [0, 5], hm: [8, 0], vis: 3, g: ['.........', 'RRRRRRCRR', 'RRRRRRCRR', '.........', 'RRCRRRRRR', '.........'], hz: [{ ax: 'x', lane: 1, p0: 0, d: 1, len: 1, k: '👀' }, { ax: 'x', lane: 1, p0: 4, d: 1, len: 1, k: '👀' }, { ax: 'x', lane: 2, p0: 8, d: -1, len: 2, k: '🚗' }, { ax: 'x', lane: 4, p0: 3, d: -1, len: 1, k: '👀' }, { ax: 'x', lane: 4, p0: 7, d: -1, len: 2, k: '🚗' }] },
  { ch: 6, an: 'owl', t: '用聽的找家', h: '夜裡的樹林很暗,我們看不遠。領角鴞的耳朵很靈,聽得出家在哪個方向。', st: [0, 5], hm: [8, 0], vis: 1, cmp: 1, g: ['.....#...', '.###.#.#.', '.#.....#.', '.#.###.#.', '...#.....', '.#...#.#.'], hz: [{ ax: 'x', lane: 2, p0: 0, d: 1, len: 1, k: '👀' }, { ax: 'x', lane: 4, p0: 6, d: -1, len: 1, k: '👀' }] },
  { ch: 6, an: 'pangolin', t: '穿山甲挖土堆', h: '穿山甲遇到土堆,要挖一下才能過去,多花一步的時間。', st: [0, 5], hm: [8, 0], vis: 1, g: ['.mmm.m...', '.m.m.m.m.', '.m.....m.', '.m.mmm.m.', '...m...m.', '.m.m.m...'], hz: [{ ax: 'x', lane: 4, p0: 0, d: 1, len: 1, k: '👀' }] },
  { ch: 6, an: 'civet', t: '樹上跳來跳去', h: '白鼻心可以在樹和樹之間跳過去。路上有車,從樹上過馬路最安全。', st: [0, 5], hm: [8, 0], vis: 2, g: ['....t.t.t', '.t.......', 'RRRRRRRRR', '..t...t..', '.........', 't...t....'], hz: [{ ax: 'x', lane: 2, p0: 0, d: 1, len: 1, k: '🚗' }] }
].map((L, i, A) => Object.assign(L, { i, W: L.g[0].length, H: L.g.length, n: A.filter(x => x.ch === L.ch).indexOf(L) + 1 }));

// ---- 規則 ----
AH.P = L => { const g = (a, b) => b ? g(b, a % b) : a; return (L.hz || []).reduce((p, h) => { const N = h.ax === 'x' ? L.W : L.H; return p * N / g(p, N); }, 1); };
AH.cell = (L, x, y) => x < 0 || y < 0 || x >= L.W || y >= L.H ? '#' : L.g[y][x];
AH.hazCells = (L, t) => {      // 時間 t 的危險佔了哪些格子:Set('x,y')
  const out = new Set();
  (L.hz || []).forEach(h => { const N = h.ax === 'x' ? L.W : L.H; for (let k = 0; k < h.len; k++) { const i = (((h.p0 + h.d * t - h.d * k) % N) + N) % N; out.add(h.ax === 'x' ? i + ',' + h.lane : h.lane + ',' + i); } });
  return out;
};
AH.passable = (L, k, x, y) => {
  if (x < 0 || y < 0 || x >= L.W || y >= L.H) return false;
  const c = AH.cell(L, x, y);
  if (c === '#') return k === 'bird';      // 會飛的可以飛過岩石
  if (k === 'fish') return 'wfLC'.includes(c);
  if (k === 'turtle') return 'so'.includes(c);
  if (k === 'bird' || k === 'owl') return true;
  if (k === 'bear' || k === 'civet') return '.RCsmt'.includes(c) || (k === 'civet' && c === 't');
  return '.RCsmpo'.includes(c) && (c !== 'o' || k === 'crab');
};
AH.cost = (L, k, x, y) => { const c = AH.cell(L, x, y); return (k === 'turtle' && c === 's') || (k === 'pangolin' && c === 'm') ? 2 : 1; };
// 這一步有哪些走法(不管危險):[{ x, y, cost, c(琵鷺體力), hop }];第一個永遠是「原地等一下」
AH.moves = (L, st) => {
  const k = AH.AN[L.an] ? L.an : L.an, out = [{ x: st.x, y: st.y, cost: 1, c: st.c || 0, wait: true }], here = AH.cell(L, st.x, st.y);
  const dirs = k === 'crab' ? [[1, 0], [-1, 0]] : [[1, 0], [-1, 0], [0, 1], [0, -1]];
  dirs.forEach(([dx, dy]) => {
    const x = st.x + dx, y = st.y + dy, c = AH.cell(L, x, y);
    if (AH.passable(L, k, x, y)) {
      if (k === 'fish' && (c === 'f' || here === 'f') && dx !== 0) return;      // 瀑布只能直著跳
      let nc = st.c || 0; if (k === 'bird') { nc = c === 'p' ? 0 : nc + 1; if (nc > 2) return; }
      out.push({ x, y, cost: AH.cost(L, k, x, y), c: nc });
    } else if (k === 'bear' && here === 't' && c === 'b' && AH.passable(L, k, x + dx, y + dy) && AH.cell(L, x + dx, y + dy) !== 'b') out.push({ x: x + dx, y: y + dy, cost: 1, c: 0, hop: 1 });
  });
  if (k === 'civet' && here === 't') for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if ((dx || dy) && AH.cell(L, st.x + dx, st.y + dy) === 't' && Math.abs(dx) + Math.abs(dy) > 1) out.push({ x: st.x + dx, y: st.y + dy, cost: 1, c: 0, hop: 1 });
  return out;
};
// 走一步(含危險):回傳 { ok, st } 或 { ok:false };安全通道 C 裡不會被撞
AH.step = (L, st, m, P) => {
  const P0 = P || AH.P(L); let t = st.t;
  for (let i = 0; i < m.cost; i++) {
    const a = AH.hazCells(L, t), b = AH.hazCells(L, t + 1), safe = AH.cell(L, m.x, m.y) === 'C';
    if (!safe && b.has(m.x + ',' + m.y)) return { ok: false };
    if (!safe && i === 0 && !m.wait && a.has(m.x + ',' + m.y) && b.has(st.x + ',' + st.y)) return { ok: false };      // 面對面擦身而過 = 撞上
    t++;
  }
  return { ok: true, st: { x: m.x, y: m.y, t: t % P0, c: m.c } };
};
// 最少步數(沙灘、土堆一格算 2 步):依步數分層找(起點 → 家);from 可以是中途的狀態。回傳 [{x,y,cost,wait,hop}] 或 null
AH.solve = (L, from) => {
  const P = AH.P(L), s0 = from || { x: L.st[0], y: L.st[1], t: 0, c: 0 }, key = s => s.x + ',' + s.y + ',' + s.t + ',' + s.c;
  const prev = new Map(), qs = [[[s0, null]]];      // qs[d] = 走 d 步到得了的狀態
  for (let d = 0; d < qs.length; d++) for (const [s, from] of qs[d] || []) {
    const k = key(s); if (prev.has(k)) continue; prev.set(k, from);
    if (s.x === L.hm[0] && s.y === L.hm[1]) { const path = []; for (let e = from; e; e = prev.get(key(e.s))) path.push(e.m); return path.reverse(); }
    for (const m of AH.moves(L, s)) { const r = AH.step(L, s, m, P); if (r.ok) (qs[d + m.cost] = qs[d + m.cost] || []).push([r.st, { s, m }]); }
  }
  return null;
};
AH.LV.forEach(L => { const p = AH.solve(L); L.min = p ? p.reduce((a, m) => a + m.cost, 0) : -1; });
MGL.maze = AH.LV;
STAR_RULES.maze = ['過關', '第一次就選對家', '步數不超過最少步數的 1.5 倍'];

// ---- 畫面 ----
AH.TER = { '.': ['#cfeaa5', ''], '#': ['#9e9e9e', '🪨'], R: ['#5b5b66', ''], C: ['#7fbf7a', '🌿'], w: ['#7ec8ee', ''], f: ['#bfe8ff', '💦'], D: ['#8d6e63', '🧱'], L: ['#9bd6f5', '🪜'],
  s: ['#f1dd9b', ''], o: ['#3f9bd1', ''], b: ['#4f8f4a', '🌿'], t: ['#8ac37d', '🌳'], m: ['#a67c52', '🟤'], p: ['#bfe6d0', '🌾'] };
AH.HIT = { '👀': '前面有亮亮的眼睛,小心!先繞開再走。', '🦅': '水鳥會抓到魚!等水鳥飛過去再走。', '🐦': '海鳥會抓走小海龜!等海鳥飛過去再走。' };
AH.HITDEF = '那裡有車子,會撞到!等車子過去再走。';
// [原地等會被碰到, 提示先等一下];沒列到的都是車子
AH.WAIT = { '👀': ['亮亮的眼睛靠過來了', '亮亮的眼睛走開'], '🦅': ['水鳥會飛過來', '水鳥飛過去'], '🐦': ['海鳥會飛過來', '海鳥飛過去'] };
AH.WAITDEF = ['車子會撞過來', '車子過去'];
GAMES.maze = (play, done, loc, Ls) => {
  const RS = loadResume(); let si = RS ? Math.min(RS.si || 0, Ls.length - 1) : 0, stopped = false, steps = RS ? RS.steps || 0 : 0, minSum = RS ? RS.minSum || 0 : 0, allFirst = RS ? RS.allFirst !== false : true;
  let L, AN, CH, st, hist, cs, ox, oy, P, steps0 = 0, cellEls = [], hzEls = [], anEl, fogEls = [], seen, lit = 0, phase = 'pick', busy = false;
  const oneShot = new Set();
  if (!document.getElementById('ahcss')) document.head.insertAdjacentHTML('beforeend', `<style id="ahcss">
    .ahc{position:absolute;text-align:center;box-sizing:border-box;border:1px solid rgba(0,0,0,.08);overflow:hidden}
    .ahc.ok{outline:4px solid #ffb300;outline-offset:-4px;cursor:pointer;animation:ahp 1s ease-in-out infinite}.ahc.hint{outline:5px solid #e53935;outline-offset:-5px}
    @keyframes ahp{50%{outline-color:#ffe082}}
    .ahf{position:absolute;box-sizing:border-box;background:#0b1020;pointer-events:none;transition:opacity .4s}
    .ahz,.aha{position:absolute;text-align:center;pointer-events:none;transition:left .45s linear,top .45s linear}
    .ahz.glow{filter:drop-shadow(0 0 6px #ffeb3b) drop-shadow(0 0 10px #fff176)}
    .aha{z-index:6;transition:left .35s ease,top .35s ease}.aha.bad{animation:ahb .5s}
    @keyframes ahb{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}
    .ahcard{position:absolute;width:280px;height:300px;border-radius:32px;background:var(--cream);border:5px solid var(--edge);box-shadow:0 8px 0 var(--edge2);text-align:center;cursor:pointer;touch-action:manipulation}
    .ahcard .em{font-size:110px;line-height:150px;margin-top:20px}.ahcard.no{opacity:.45;animation:ahb .5s}</style>`);
  function stage() {
    L = Ls[si] || AH.LV[0]; steps0 = steps; AN = AH.AN[L.an]; CH = AH.CH[L.ch]; P = AH.P(L); hist = []; busy = false; lit = 0; phase = 'pick'; seen = new Set();
    play.innerHTML = `<div class="say" id="ahtop" style="left:62px;top:0;width:900px;text-align:center;font-size:24px;box-sizing:border-box;padding:0 20px"></div><div id="ahhud" class="say" style="left:62px;top:60px;width:900px;text-align:center;font-size:24px;box-sizing:border-box;padding:0 20px;display:none"></div><div id="ahbody"></div>`;
    document.getElementById('ahtop').innerHTML = (Ls.length > 1 ? zh('第' + (si + 1) + '輪') + ' ' : '') + CH.e + ' ' + zh(CH.n + ':' + L.t);
    pick();
  }
  function pick() {
    const body = document.getElementById('ahbody'), opts = shuffle(AN.opts.map((o, i) => ({ o, i }))), ans = AN.opts.findIndex(o => o[1] === AN.home);
    body.innerHTML = `<div class="say" style="left:62px;top:80px;width:900px;text-align:center;font-size:30px;box-sizing:border-box">${AN.e} ${zh(AN.n + '要回家了,牠的家在哪裡?')}</div>`;
    opts.forEach((x, k) => {
      const d = document.createElement('div'); d.className = 'ahcard'; d.style.left = 60 + k * 305 + 'px'; d.style.top = '210px'; d.innerHTML = `<div class="em">${x.o[0]}</div><div style="font-size:28px;font-weight:700;margin:6px 10px 0">${zh(x.o[1])}</div>`;
      d.onclick = () => {
        if (phase !== 'pick' || d.classList.contains('no')) return;
        if (x.i === ans) {
          phase = 'told'; SND.ok(); const t = AN.n + '的家就是' + AN.home + '!' + AN.fact; toast(t, 7000); say(t);
          whenVoiceDone(() => vTimeout(() => !stopped && walk(), 700));
        } else {
          allFirst = false; perfMiss(); SND.soft(); d.classList.add('no'); const wi = AN.opts.findIndex(o => o[1] === x.o[1]), wrong = AN.no[wi < ans ? wi : wi - 1] || '這裡不是牠的家。';
          const t = wrong + '再想一想。'; toast(t, 3200); say(t);
        }
      };
      body.appendChild(d);
    });
    say(AN.n + '要回家了,牠的家在哪裡?');
    // 第一關的新東西
    if (L.n === 1) setTimeout(() => !stopped && toast(CH.know, 6000), 600);
  }
  function walk() {
    phase = 'walk'; const body = document.getElementById('ahbody'); cs = Math.min(68, Math.floor(880 / L.W), Math.floor(430 / L.H)); ox = Math.round((1024 - L.W * cs) / 2); oy = 135;
    st = { x: L.st[0], y: L.st[1], t: 0, c: 0 }; cellEls = []; hzEls = []; fogEls = [];
    body.innerHTML = ''; document.getElementById('ahhud').style.display = '';
    for (let y = 0; y < L.H; y++) for (let x = 0; x < L.W; x++) {
      const c = AH.cell(L, x, y), [bg, gl] = AH.TER[c] || AH.TER['.'], e = document.createElement('div'); e.className = 'ahc'; e.style.cssText = `left:${ox + x * cs}px;top:${oy + y * cs}px;width:${cs}px;height:${cs}px;background:${bg};font-size:${cs * .55}px;line-height:${cs}px`;
      if (c === 'R') e.style.backgroundImage = 'repeating-linear-gradient(90deg,transparent 0 ' + (cs * .3) + 'px,rgba(255,255,255,.35) ' + (cs * .3) + 'px ' + (cs * .5) + 'px)', e.style.backgroundSize = '100% 4px', e.style.backgroundRepeat = 'no-repeat', e.style.backgroundPosition = 'center';
      e.innerHTML = x === L.hm[0] && y === L.hm[1] ? '🏠' : gl; e.onclick = () => tapCell(x, y); body.appendChild(e); cellEls.push(e);
    }
    if (L.vis) for (let y = 0; y < L.H; y++) for (let x = 0; x < L.W; x++) { const f = document.createElement('div'); f.className = 'ahf'; f.style.cssText = `left:${ox + x * cs}px;top:${oy + y * cs}px;width:${cs}px;height:${cs}px;z-index:4`; body.appendChild(f); fogEls.push(f); }
    (L.hz || []).forEach((h, i) => { for (let k = 0; k < h.len; k++) { const e = document.createElement('div'); e.className = 'ahz' + (L.vis ? ' glow' : ''); e.style.cssText = `width:${cs}px;height:${cs}px;font-size:${cs * .6}px;line-height:${cs}px;z-index:5` + (h.d > 0 ? ';transform:scaleX(-1)' : ''); e.textContent = h.k; body.appendChild(e); hzEls.push({ e, i, k }); } });
    anEl = document.createElement('div'); anEl.className = 'aha'; anEl.style.cssText = `width:${cs}px;height:${cs}px;font-size:${cs * .66}px;line-height:${cs}px`; anEl.textContent = AN.e; body.appendChild(anEl);
    const bar = document.createElement('div'); bar.id = 'ahbar'; body.appendChild(bar);
    put(bar, btn('⏳ 等一下', 16, 620, () => act(AH.moves(L, st)[0]), '')); put(bar, btn('↶ 上一步', 262, 620, undo, '')); put(bar, btn('↺ 重來', 512, 620, restart, ''));
    if (L.vis) put(bar, btn('🔦 紅光手電筒', 700, 620, () => { lit = 1; render(); say('紅光手電筒照亮了整張地圖'); vTimeout(() => { lit = 0; if (!stopped && phase === 'walk') render(); }, 2500); }, 'go'));
    say(L.h + (L.cmp ? '' : '')); render(true);
  }
  const hzPos = (h, k, t) => { const N = h.ax === 'x' ? L.W : L.H, i = (((h.p0 + h.d * t - h.d * k) % N) + N) % N; return h.ax === 'x' ? [i, h.lane] : [h.lane, i]; };
  function render(snap) {
    const vis = L.vis || 0, sq = (x, y) => Math.max(Math.abs(x - st.x), Math.abs(y - st.y)) <= vis;
    anEl.style.left = ox + st.x * cs + 'px'; anEl.style.top = oy + st.y * cs + 'px';
    hzEls.forEach(o => { const h = L.hz[o.i], [x, y] = hzPos(h, o.k, st.t), l = ox + x * cs, tp = oy + y * cs, jump = o.e.style.left && (Math.abs(parseFloat(o.e.style.left) - l) > cs * 2.5 || Math.abs(parseFloat(o.e.style.top) - tp) > cs * 2.5); if (snap || jump) o.e.style.transition = 'none'; o.e.style.left = l + 'px'; o.e.style.top = tp + 'px'; o.e.style.opacity = AH.cell(L, x, y) === 'C' ? .3 : 1; if (snap || jump) { void o.e.offsetWidth; o.e.style.transition = ''; } });
    if (vis) for (let y = 0; y < L.H; y++) for (let x = 0; x < L.W; x++) { if (sq(x, y)) seen.add(x + ',' + y); fogEls[y * L.W + x].style.opacity = lit || sq(x, y) ? 0 : seen.has(x + ',' + y) ? .45 : .93; }
    const ms = AH.moves(L, st); cellEls.forEach(e => e.classList.remove('ok', 'hint')); ms.forEach(m => { if (!m.wait) cellEls[m.y * L.W + m.x].classList.add('ok'); });
    const man = L.cmp ? '  ·  🦉 ' + zh('聽到家的聲音,在' + (L.hm[0] > st.x ? '右' : L.hm[0] < st.x ? '左' : '') + (L.hm[1] < st.y ? '上' : L.hm[1] > st.y ? '下' : '') + '方') : '';
    document.getElementById('ahhud').innerHTML = `${AN.e} ${zh('第 ' + steps + ' 步')}  ·  ${zh('最少 ' + L.min + ' 步')}` + man;
  }
  function tapCell(x, y) {
    if (phase !== 'walk' || busy) return; const ms = AH.moves(L, st), m = ms.find(q => !q.wait && q.x === x && q.y === y);
    if (m) act(m); else if (x === st.x && y === st.y) act(ms[0]); else { SND.soft(); const msg = AN.n + '一步走不到那裡喔。亮亮的格子才能走'; toast(msg, 2400); }
  }
  const hzAt = m => (L.hz.find(h => [1, 2, 0].some(i => i <= m.cost && AH.hazCells({ W: L.W, H: L.H, hz: [h] }, st.t + i).has(m.x + ',' + m.y))) || L.hz[0]).k;      // 這一步會碰到哪一種危險
  function act(m) {
    if (phase !== 'walk' || busy) return; const r = AH.step(L, st, m, P);
    if (!r.ok) {      // 會被撞到:只警告,不演出,不算一步
      perfMiss(); SND.soft(); anEl.classList.remove('bad'); void anEl.offsetWidth; anEl.classList.add('bad'); if (!m.wait) cellEls[m.y * L.W + m.x].style.background = '#ef9a9a'; setTimeout(() => { if (!m.wait) cellEls[m.y * L.W + m.x].style.background = (AH.TER[AH.cell(L, m.x, m.y)] || AH.TER['.'])[0]; }, 600);
      const k = hzAt(m), t = m.wait ? '這裡等不得,' + (AH.WAIT[k] || AH.WAITDEF)[0] + '!換個方向走。' : AH.HIT[k] || AH.HITDEF; toast(t, 3000); say(t); return;
    }
    hist.push({ st, steps }); st = r.st; steps += m.cost; SND.pop(); render();
    if (st.x === L.hm[0] && st.y === L.hm[1]) { win(); return; }
    if (!AH.solve(L, st)) { const t = '這樣走不通了,按「上一步」或「重來」,換個方法試試'; toast(t, 3600); say(t); }
  }
  function undo() { if (phase !== 'walk' || busy) return; const h = hist.pop(); if (!h) { toast('還沒有走任何一步'); return; } st = h.st; steps = h.steps; SND.pop(); render(); }
  function restart() { if (phase !== 'walk') return; if (hist.length) steps = hist[0].steps; hist = []; st = { x: L.st[0], y: L.st[1], t: 0, c: 0 }; seen = new Set(); SND.pop(); render(true); }
  function win() {
    phase = 'won'; SND.ok(); minSum += L.min; const msg = AN.n + '平安回到家了!', used = steps - steps0;
    const t = msg + (used === L.min ? '剛好是最少步數!' : '最少只要 ' + L.min + ' 步。'); toast(t, 4500); say(msg + (used === L.min ? '剛好是最少步數!' : '還可以再少幾步喔。'));
    const last = si + 1 >= Ls.length;
    whenVoiceDone(() => vTimeout(() => {
      if (stopped) return;
      if (!last) { si++; saveResume({ si, steps, minSum, allFirst }); toast('太棒了!下一輪'); vTimeout(() => !stopped && stage(), 900); return; }
      done({ sc: Math.min(1, minSum / Math.max(1, steps)), ok: [allFirst, steps <= Math.floor(minSum * 1.5 + 1e-6)], rules: STAR_RULES.maze });
    }, 700));
  }
  stage();
  window.__ah = { get L() { return L; }, get st() { return st; }, get steps() { return steps; }, get phase() { return phase; }, get allFirst() { return allFirst; }, tap: tapCell, act, undo, restart, solve: () => AH.solve(L, st), answer: () => { [...document.querySelectorAll('.ahcard')].find(c => c.textContent.replace(/[\u3105-\u312f\u02ca\u02c7\u02cb\u02d9\s]/g, '').includes(AN.home.replace(/\s/g, '').slice(0, 4))).click(); } };
  return {
    stop() { stopped = true; },
    hint() {
      if (phase === 'pick') { const t = AN.n + '的家是' + (AN.hw || AN.home.slice(0, 2)) + '那一類的地方'; toast(t, 3000); say(t); return; }
      if (phase !== 'walk' || busy) return; const p = AH.solve(L, st);
      if (!p) { const t = '這樣走不通了,按「上一步」或「重來」試試'; toast(t, 3200); say(t); return; }
      const m = p[0]; if (m.wait) { const t = '先等一下,等' + (AH.WAIT[hzAt(p.find(q => !q.wait))] || AH.WAITDEF)[1]; toast(t, 3200); say(t); return; }
      cellEls[m.y * L.W + m.x].classList.add('hint'); const dx = m.x - st.x, dy = m.y - st.y, t = m.hop ? '跳過去,看紅色的格子' : '往' + (dx > 0 ? '右' : dx < 0 ? '左' : dy > 0 ? '下' : '上') + '走,看紅色的格子'; toast(t, 3200); say(t);
    }
  };
};

/* ===== 生態廊道設計師(18~29 關):先決定設施蓋在哪裡,再把動物帶回家 =====
   格子:. 草地  # 岩石  t 大樹(只有會爬樹的能走)  m 土堆(穿山甲挖過去算 2 步)  w 溪水(青蛙、陸蟹能走)  d 水溝
         R 馬路  Q 路面下有排水管的馬路(可以改建成涵洞)
   設施 fa:C 生態廊道、V 涵洞、B 樹橋蓋在整條馬路的一排上;P 坡道蓋在水溝上。ax 是馬路的方向('x' 橫的、'y' 直的)。
   關卡:an 動物、st 起點、hm 家、bd 每種設施有幾個、best 參考解、min 最少步數(窮舉算好寫死,驗證在 交接工具/solver/maze_check.mjs)、fl 手電筒次數(有 = 夜間)
   危險沿用 AH.hazCells;len = 整條馬路長度的車流沒有空檔,一定要靠設施。 */
const EC = {};
EC.AN = {
  cat: { f: 'leopardCat', e: '🐆', n: '石虎', on: '.', ab: '主要走地面' },
  munt: { f: 'muntjac', e: '🦌', n: '山羌', on: '.', ab: '只走地面' },
  mac: { f: 'macaque', e: '🐒', n: '獼猴', on: '.t', climb: 1, ab: '會爬樹、走樹橋' },
  civ: { f: 'civet', e: '🦝', n: '白鼻心', on: '.t', climb: 1, ab: '會爬樹、走樹橋' },
  pan: { f: 'pangolin', e: '🐾', n: '穿山甲', on: '.m', ab: '挖過土堆算 2 步' },
  crab: { e: '🦀', n: '陸蟹', on: '.w', side: 1, ab: '上下走 1 格算 2 步' },
  frog: { e: '🐸', n: '青蛙', on: '.w', ab: '能游過溪水' }
};
EC.FA = { C: { n: '生態廊道', on: 'RQ', end: '.' }, V: { n: '涵洞', on: 'Q', end: '.w' }, B: { n: '樹橋', on: 'RQ', end: 't' }, P: { n: '逃生坡道', on: 'd', end: '.wmt' } };
// 可以蓋設施的地方:[{ k, x, y, cells, ends }];(x, y) 是那一排的第一格
EC.slots = L => {
  const [dx, dy] = L.ax === 'y' ? [1, 0] : [0, 1], out = [], c = (x, y) => AH.cell(L, x, y);
  for (let y = 0; y < L.H; y++) for (let x = 0; x < L.W; x++) for (const k in L.bd) {
    const F = EC.FA[k], band = k === 'P' ? 'd' : 'RQ';
    if (!band.includes(c(x, y)) || band.includes(c(x - dx, y - dy))) continue;
    const cells = []; let i = x, j = y; for (; band.includes(c(i, j)); i += dx, j += dy) cells.push([i, j]);
    const ends = [[x - dx, y - dy], [i, j]];
    if (cells.every(p => F.on.includes(c(...p))) && ends.every(p => F.end.includes(c(...p)))) out.push({ k, x, y, cells, ends });
  }
  return out;
};
// 蓋好設施(pl = slots 的一部分)以後的走路資料:nb 每隻動物每一格能走去哪裡、safe 不會被車撞的格子、hz 每個時間有車的格子
EC.build = (L, pl) => {
  const N = L.W * L.H, P = AH.P(L), fa = {}, id = (x, y) => y * L.W + x; pl.forEach(s => s.cells.forEach(p => { fa[id(...p)] = s.k; }));
  const hz = Array.from({ length: P }, (_, t) => { const a = new Uint8Array(N); AH.hazCells(L, t).forEach(s => { const [x, y] = s.split(',').map(Number); a[id(x, y)] = 1; }); return a; });
  const A = L.an.map((k, i) => {
    const D = EC.AN[k], use = j => fa[j] && (fa[j] !== 'B' || D.climb), nb = [];
    const safe = Array.from({ length: N }, (_, j) => !!use(j) && fa[j] !== 'P');
    for (let y = 0; y < L.H; y++) for (let x = 0; x < L.W; x++) nb.push([[1, 0], [-1, 0], [0, 1], [0, -1]].flatMap(([dx, dy]) => {
      const c = AH.cell(L, x + dx, y + dy), a = id(x, y), b = id(x + dx, y + dy);
      if (!(c !== '#' && (use(b) || 'RQ'.includes(c) || D.on.includes(c)))) return [];
      if ((safe[a] || safe[b]) && (L.ax === 'y' ? dy : dx)) return [];      // 廊道、涵洞、樹橋只能從兩端進出
      return [[b, D.side && dy || c === 'm' ? 2 : 1]];
    }));
    return { nb, safe, st: id(...L.st[i]), hm: id(...L.hm[i]) };
  });
  return { N, P, hz, A };
};
EC.start = B => ({ p: B.A.map(a => a.st), t: 0 });
EC.home = (B, s) => s.p.every((p, i) => p === B.A[i].hm);
// 走一步:第 i 隻走到 to 格,花 cost 步;i = -1 是大家等一下。會被車撞到就回傳 { hit: 第幾隻 },不然回傳新狀態
EC.step = (B, s, i, to, cost) => {
  for (let k = 1; k <= cost; k++) for (let j = 0; j < s.p.length; j++) {
    const a = B.A[j], q = j === i ? to : s.p[j]; if (a.safe[q]) continue;
    const now = B.hz[(s.t + k) % B.P]; if (now[q] || (j === i && k === 1 && B.hz[s.t][q] && now[s.p[i]])) return { hit: j };      // 面對面擦身而過也算撞上
  }
  return { p: s.p.map((p, j) => j === i ? to : p), t: (s.t + cost) % B.P };
};
EC.moves = (B, s) => [[-1, 0, 1], ...s.p.flatMap((p, i) => p === B.A[i].hm ? [] : B.A[i].nb[p].map(m => [i, ...m]))];      // 已經到家的不用再走
// 最少步數:依步數分層找。回傳 [[第幾隻, 去哪一格, 步數], …],走不到回傳 null
EC.solve = (B, from) => {
  const key = s => (s.p.length > 1 ? s.p[0] * B.N + s.p[1] : s.p[0]) * B.P + s.t, seen = new Map(), qs = [[[from || EC.start(B), null]]];
  for (let d = 0; d < qs.length; d++) for (const [s, pre] of qs[d] || []) {
    const k = key(s); if (seen.has(k)) continue; seen.set(k, pre);
    if (EC.home(B, s)) { const path = []; for (let e = pre; e; e = seen.get(key(e.s))) path.push(e.m); return path.reverse(); }
    for (const m of EC.moves(B, s)) { const r = EC.step(B, s, ...m); if (r.p) (qs[d + m[2]] = qs[d + m[2]] || []).push([r, { s, m }]); }
  }
  return null;
};
EC.sum = path => path ? path.reduce((a, m) => a + m[2], 0) : Infinity;
// 第 i 隻自己走不走得到家;走不到就說出卡在哪裡('R' 車流、'd' 水溝、'' 其他)
EC.stuck = (L, B, i) => {
  const a = B.A[i], seen = new Set([a.st]), q = [a.st], near = new Set(), jam = j => !a.safe[j] && B.hz.every(h => h[j]);
  for (const p of q) {
    if (p === a.hm) return null;
    for (const [j] of a.nb[p]) { if (jam(j)) near.add('R'); else if (!seen.has(j)) { seen.add(j); q.push(j); } }
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { if (AH.cell(L, p % L.W + dx, (p / L.W | 0) + dy) === 'd') near.add('d'); });
  }
  return near.has('R') ? 'R' : near.has('d') ? 'd' : '';
};
EC.LV = [
  { t: '自己蓋生態廊道', an: ['cat'], bd: { C:1 }, st: [[5,5]], hm: [[7,0]], min: 9, ok2: 11, best: [['C',4,2]],
    g: ['........#', '.........', 'RRRRRRRRR', 'RRRRRRRRR', '.....##..', '......#..'], cars: [],
    h: '大馬路的車子一輛接一輛,等不到空[ㄎㄨㄥˋ]檔。先決定生態廊道蓋在哪裡,石虎才能走過去。廊道的兩端都要是草地。',
    know: '國道 3 號的通霄段有一座跨越橋,攝影機拍到石虎在橋頭走來走去,不敢過橋。高速公路局把三分之一的橋面鋪[ㄆㄨ]成 100 公尺長[ㄔㄤˊ]的綠帶,後來拍到石虎走過去,白鼻心等二十多種動物也來了。' },
  { t: '廊道只有 1 座', an: ['munt'], bd: { C:1 }, st: [[4,7]], hm: [[4,0]], min: 13, ok2: 16, best: [['C',4,2]],
    g: ['##...##..', '.........', 'RRRRRRRRR', 'RRRRRRRRR', '#.....#..', 'RRRRRRRRR', 'RRRRRRRRR', '...#..#..'], cars: [[5,0,1,3], [5,4,1,3], [6,4,-1,3], [6,8,-1,3]],
    h: '有兩條馬路,生態廊道卻只有 1 座。一條馬路的車子沒有空檔,另一條等一等就能過。廊道要蓋在哪一條,才能讓山羌走最少的路?',
    know: '宜蘭通往太平山的路旁有很多集水井和涵洞。研究人員裝了自動相機,發現山羌常常利用涵洞穿越馬路,也會進去吃掉在裡面的落葉。' },
  { t: '樹橋', an: ['mac'], bd: { C:1, B:1 }, st: [[2,7]], hm: [[7,0]], min: 14, ok2: 17, best: [['C',7,1], ['B',8,4]],
    g: ['.t......t', 'RRRRRRRRR', '.t..t....', '..#.##..t', 'RRRRRRRRR', 'RRRRRRRRR', '.##.t#..t', 'tt.t.....'], cars: [],
    h: '樹橋要架在馬路兩邊的大樹中間,給常在樹上活動的動物走。獼猴會爬樹,樹橋和生態廊道都能走。哪一條大馬路要架樹橋?',
    know: '玉山的塔塔加遊客中心附近,架了一座「獼猴繩索天橋」。新北市土城區的承天路也有「天空廊道」,引導住在樹上的動物從馬路上方安全通過。' },
  { t: '涵洞', an: ['crab'], bd: { V:2 }, ax: 'y', st: [[7,5]], hm: [[0,3]], min: 15, ok2: 18, best: [['V',1,3], ['V',4,3]],
    g: ['.QQ.Q.R.', '.RR.Q.R#', '.RR.R.R.', '.QQ.Q.R.', '.QQ.R#R.', '.RR.R.R.', '.QQ.Q.R#'], cars: [[6,5,1,3], [6,2,1,1]],
    h: '涵洞是用路面下的排水管改建的,只能蓋在畫著水管的地方。陸蟹橫著走最順:往左右走 1 格算 1 步,往上下走 1 格要算 2 步。',
    know: '墾丁香蕉灣的台 26 線旁邊,記錄過 62 種陸蟹。公路局先改建排水涵洞,又在路面下蓋了 36 道「陸蟹廊道」。繁殖季的月圓前後,晚上還會輪流封路,讓螃蟹媽媽到海邊去。' },
  { t: '逃生坡道', an: ['frog'], bd: { V:1, P:1 }, st: [[7,7]], hm: [[3,0]], min: 15, ok2: 18, best: [['V',8,3], ['P',3,1]],
    g: ['....#...#', 'ddddddddd', 'w......w.', 'RQRRQQRRQ', 'RQRRQQRRQ', '.....##..', 'RRRRRRRRR', 'w#...#..w'], cars: [[6,3,1,2], [6,7,1,3]],
    h: '路旁的水溝又深又陡,動物掉下去很難爬出來。在水溝放一個坡道,青蛙就能通過。涵洞和坡道的位置要一起想。',
    know: '太平山公路旁的集水井很深,動物掉進去可能爬不出來,所以井裡裝了木梯,坡度小於 45 度,大多數的動物都爬得上去。新竹橫山的梭德氏赤蛙每年 10 月要到溪流繁殖,也有志工幫牠們過馬路。' },
  { t: '四種設施一起用', an: ['civ'], bd: { C:1, V:1, B:1, P:1 }, st: [[1,8]], hm: [[2,0]], min: 17, ok2: 21, best: [['C',6,3], ['V',2,1], ['B',5,7], ['P',6,5]],
    g: ['#t....#t.', 'RQQRRRQRR', '...t.....', 'RRQRRRRQQ', '.t##t#...', 'ddddddddd', '#..#.t.t#', 'RRRRRQQQR', '.....t.t.'], cars: [],
    h: '三條大馬路和一條水溝,四種設施各有 1 個。先找出哪一種設施能放的位置最少,再決定其他的。',
    know: '在太平山的公路旁,自動相機拍到白鼻心媽媽帶著孩子穿過涵洞,再爬上木梯離開。研究人員說,涵洞和木梯已經是動物生活中重要的通道。' },
  { t: '兩種動物一起回家', an: ['munt', 'mac'], bd: { C:1, B:1 }, st: [[0,6], [6,6]], hm: [[1,0], [3,0]], min: 18, ok2: 22, best: [['C',1,1], ['B',6,1]],
    g: ['t.....ttt', 'RRRRRRRRR', 'RRRRRRRRR', 't.#...t.t', 'RRRRRRRRR', 'RRRRRRRRR', '.#.t...tt'], cars: [[4,7,-1,2], [4,2,-1,1], [5,4,1,2], [5,8,1,3]],
    h: '山羌只走地面,獼猴還會爬樹。點動物的名牌,就能換另一隻走。一隻走的時候,車子也會前進,另一隻剛好可以等空[ㄎㄨㄥˋ]檔。',
    know: '苗栗的苗 29 線下面有動物走的涵洞,路旁還架了大約 1 公里長[ㄔㄤˊ]的圍網,引導動物走進涵洞。石虎、山羌、食蟹獴和白鼻心都走過。' },
  { t: '共用廊道和涵洞', an: ['munt', 'pan'], bd: { C:1, V:1 }, st: [[1,7], [7,7]], hm: [[1,0], [2,0]], min: 22, ok2: 27, best: [['C',2,5], ['V',2,1]],
    g: ['m...##..m', 'RQQQRRRRR', 'RQQQRRRRR', '....m.#..', '.....mm..', 'RQRQRRRQR', '.m...#...', '...#..m.m'], cars: [],
    h: '生態廊道和涵洞各 1 個,兩隻動物要一起用。穿山甲能挖過土堆,但是要算 2 步;山羌過不去,要繞路。',
    know: '新北市新店區的平廣路有一座動物過路涵洞,記錄到穿山甲成功穿越馬路,還有一隻懷孕的白鼻心也走過。' },
  { t: '紅光手電筒', an: ['cat', 'pan'], bd: { C:1, V:1 }, fl: 3, st: [[0,6], [6,6]], hm: [[6,0], [7,0]], min: 20, ok2: 25, best: [['C',6,3], ['V',6,1]],
    g: ['m.#.....m', 'QRQRRRQRR', '#........', 'RRRQRRRQQ', '....#m...', 'RRRRRRRRR', '...m....#'], cars: [[5,1,1,3], [5,5,1,3]],
    h: '天黑了,看不到遠處。紅光手電筒只能照 3 次,照過的地方會一直記得。先想好要照哪裡,再放設施。',
    know: '研究人員在東南亞的森林比較過:用紅光找到的夜行動物,比用白光更多。白光容易嚇到動物,也可能讓牠們的眼睛一時看不清楚,所以他們建議用紅光。' },
  { t: '青蛙和陸蟹', an: ['frog', 'crab'], bd: { V:1, P:1 }, fl: 3, ax: 'y', st: [[7,2], [7,6]], hm: [[0,4], [0,5]], min: 22, ok2: 27, best: [['V',3,5], ['P',1,5]],
    g: ['.dwQQ.R#', '.dwQQ#R.', '.d.RR.R.', '#d.QQ.R#', '.d.RR#R#', '.d.QQ.R.', '#d.RR.R.'], cars: [[6,3,-1,2]],
    h: '青蛙和陸蟹要共用涵洞和坡道。陸蟹往上下走 1 格要算 2 步,青蛙往哪裡走都是 1 步。',
    know: '全世界的螃蟹有 7900 多種,絕大多數都是橫著走。牠們也會攀爬,所以墾丁的排水涵洞裡鋪[ㄆㄨ]了麻繩和麻布袋,讓陸蟹爬著通過。' },
  { t: '三條馬路,三種設施', an: ['cat', 'civ'], bd: { C:1, V:1, B:1 }, fl: 3, st: [[1,7], [8,7]], hm: [[5,0], [6,0]], min: 23, ok2: 28, best: [['C',5,1], ['V',3,3], ['B',6,3]],
    g: ['..t....#.', 'RRQQRRRQR', 'ttt...tt.', 'RRQQQRRRR', '.t#...t#.', 'RRRRRRRRR', 'RRRRRRRRR', '..tt.#...'], cars: [[5,6,-1,1], [5,0,-1,1], [5,3,-1,2], [6,0,1,3], [6,4,1,3]],
    h: '石虎會爬樹,但是主要在地面活動,在這裡不走樹橋。白鼻心常在樹上。想一想,樹橋能幫誰省下最多步?',
    know: '2019 年,苗栗縣有 24 隻石虎被車撞死。縣政府加強設置圍網、涵洞等保護設施以後,2020 年降到 8 隻。經過有石虎的路段,放慢車速也能保護牠們。' },
  { t: '生態廊道總設計師', an: ['civ', 'pan'], bd: { C:1, V:1, B:1, P:1 }, fl: 3, st: [[2,8], [6,8]], hm: [[1,0], [3,0]], min: 28, ok2: 35, best: [['C',5,1], ['V',5,5], ['B',2,1], ['P',5,3]],
    g: ['#.t.m.#..', 'RQRQRQRRR', '.mtt.....', 'ddddddddd', '.m#tm....', 'RRQRRQQRR', '#..t..mt.', 'RRRRRRRRR', '...#.....'], cars: [[7,3,-1,2], [7,7,-1,3]],
    h: '四種設施、兩種動物,而且天黑了。先照亮地形,再安排設施。',
    know: '會飛的動物過馬路也有危險。紫斑蝶每年春天往北飛,會飛越國道 3 號的林內段。高速公路局架防護網引導牠們,蝴蝶很多的時候還會封閉外側車道,蝴蝶被車撞死的比率從大約百分之三降到千分之二。' }
];
// cars 是有空檔的車流 [哪一條車道, 起點, 方向, 長度];沒有列到的車道就是沒有空檔的大馬路(jam)
EC.LV.forEach((L, i) => {
  Object.assign(L, { ec: 1, i, ax: L.ax || 'x', W: L.g[0].length, H: L.g.length, rules: ['帶動物平安回到家', '用 ' + L.ok2 + ' 步以內', '用最少的 ' + L.min + ' 步'] });
  const v = L.ax === 'y', n = v ? L.W : L.H; L.hz = [];
  for (let a = 0; a < n; a++) {
    if (!'RQ'.includes(v ? L.g[0][a] : L.g[a][0])) continue; const cs = L.cars.filter(c => c[0] === a);
    if (cs.length) cs.forEach(c => L.hz.push({ ax: L.ax, lane: a, p0: c[1], d: c[2], len: c[3], k: '🚗🚙' }));
    else L.hz.push({ ax: L.ax, lane: a, p0: 0, d: L.hz.length % 2 ? -1 : 1, len: v ? L.H : L.W, k: '🚗🚚🚙🚌', jam: 1 });
  }
});
MGL.maze.push(...EC.LV); MG_NEW.maze = 18;
MG_CH.maze = [{ n: '照走法回家', em: '🐾', k: 17 }, { n: '生態廊道設計師', em: '🌉', k: 6 }, { n: '兩種動物', em: '🔦', k: 6 }];

// ---- 畫面:左邊地圖、右邊面板;plan = 放設施(可以拿回來),walk = 帶動物走 ----
EC.IC = {
  C: '<path d="M4 44V20h40v24" fill="#7fbf7a" stroke="#2e6b2e" stroke-width="3"/><path d="M13 44V34a11 11 0 0 1 22 0v10z" fill="#5b5b66"/><path d="M12 20q-5-10 3-14 3 6 1 14zM25 20q-6-10 1-17 5 8 2 17zM36 20q-3-9 4-13 3 8 0 13z" fill="#2f7d32"/>',
  V: '<path d="M2 6h44v13H2z" fill="#5b5b66"/><path d="M6 12.5h8M20 12.5h8M34 12.5h8" stroke="#fff" stroke-width="2.5"/><path d="M2 19h44v25H2z" fill="#b9a27c"/><path d="M12 44V35a12 12 0 0 1 24 0v9" fill="#263238" stroke="#eceff1" stroke-width="5"/>',
  B: '<path d="M7 46V8M41 46V8" stroke="#8d5a2b" stroke-width="5"/><circle cx="7" cy="9" r="7" fill="#4c9a4a"/><circle cx="41" cy="9" r="7" fill="#4c9a4a"/><path d="M7 20q17 11 34 0M7 29q17 11 34 0M13 23v9M20 25v9M28 25v9M35 23v9" fill="none" stroke="#a9713a" stroke-width="3"/>',
  P: '<path d="M2 6h9v36h35v4H2z" fill="#90a4ae"/><path d="M11 40 40 8l6 5-29 33z" fill="#c98a4b" stroke="#7a4a1e" stroke-width="2"/><path d="m18 32 7 6m0-14 7 6m0-14 7 6" stroke="#7a4a1e" stroke-width="3"/>',
  L: '<path d="M6 18h22l12-8v28l-12-8H6z" fill="#455a64"/><path d="M40 10v28l6 4V6z" fill="#ff5252"/><circle cx="17" cy="24" r="3" fill="#ffcdd2"/>'
};
EC.ic = (k, px) => `<svg viewBox="0 0 48 48" width="${px}" height="${px}" style="vertical-align:middle;flex:none" aria-hidden="true">${EC.IC[k]}</svg>`;
EC.TER = { '.': '#cfeaa5', '#': '#cfeaa5', t: '#b5dd8c', m: '#cfeaa5', w: '#7ec8ee', d: '#78909c', R: '#5b5b66', Q: '#5b5b66' };
EC.why = (L, k, x, y) => {      // 這裡為什麼不能蓋 k
  const c = AH.cell(L, x, y);
  if (k === 'P') return '坡道要放在水溝上。';
  if (!'RQ'.includes(c)) return EC.FA[k].n + '要蓋在馬路上,點馬路試試。';
  if (k === 'V') return '涵洞要蓋在畫著水管的馬路,整排都要有水管,兩端不能被擋住。';
  return k === 'B' ? '樹橋的兩端都要有大樹。' : '生態廊道的兩端都要是草地。';
};
EC.block = (L, B, i, x, y) => {      // 第 i 隻為什麼走不到 (x, y)
  const A = EC.AN[L.an[i]], a = B.A[i], c = AH.cell(L, x, y), p = B.now[i], j = y * L.W + x, near = Math.abs(p % L.W - x) + Math.abs((p / L.W | 0) - y) === 1;
  if (!near) return '一次只能走 1 格,亮亮的格子才能走。';
  if (a.safe[p] || a.safe[j]) return '設施只能從兩端進出。';
  return c === '#' ? '岩石擋住了,要繞過去。' : c === 't' ? A.n + '主要在地面活動,要繞過大樹。' : c === 'm' ? '土堆擋住了,穿山甲才能挖過去。' : c === 'w' ? A.n + '不走溪水,要繞過去。' : c === 'd' ? '水溝又深又陡,要從逃生坡道走。' : '這裡走不過去。';
};
const _mazeOld = GAMES.maze;
GAMES.maze = (play, done, loc, Ls) => {
  if (!Ls[0] || !Ls[0].ec) return _mazeOld(play, done, loc, Ls);
  if (!document.getElementById('eccss')) document.head.insertAdjacentHTML('beforeend', `<style id="eccss">
    [data-em]::before{content:attr(data-em)}.ecc{position:absolute;box-sizing:border-box;border:1px solid rgba(0,0,0,.1);text-align:center;cursor:pointer;touch-action:manipulation}
    .ecc.ok{outline:4px solid #ffb300;outline-offset:-4px}.ecc.hint{outline:6px solid #e53935;outline-offset:-6px;z-index:8}
    .ecc.ok.two::after{content:'2';position:absolute;right:5px;top:5px;width:22px;height:22px;border-radius:50%;background:#ffb300;color:#3b2a00;font-size:17px;line-height:22px;font-weight:700}
    .ecf,.ecs,.ecz,.eca,.ecfog,.ech{position:absolute;box-sizing:border-box;pointer-events:none}
    .ecs{border:4px dashed #ffd54f;background:rgba(255,235,59,.28);border-radius:12px;z-index:7;animation:ecp 1.1s ease-in-out infinite}.ecs.hint{border:6px solid #e53935}@keyframes ecp{50%{opacity:.45}}
    .ecz{text-align:center;z-index:4;transition:left .4s linear,top .4s linear}.eca{text-align:center;z-index:6;transition:left .3s ease,top .3s ease}.eca.on{filter:drop-shadow(0 0 5px #fff) drop-shadow(0 0 4px #ff9800)}.eca.bad{animation:ecb .5s}
    @keyframes ecb{25%{margin-left:-8px}75%{margin-left:8px}}
    .ecfog{background:#0b1020;z-index:5;transition:opacity .5s}.ech{z-index:5;text-align:center}
    #ecside{position:absolute;left:622px;top:62px;width:390px;height:606px;display:flex;flex-direction:column;gap:8px}
    #ecside .btn{position:static;flex:1 1 auto;padding:2px 8px;font-size:21px;min-height:58px;white-space:nowrap}#ecside .ecr{display:flex;gap:10px;padding-bottom:8px}
    .eccard,.ectool,.ecbox{box-sizing:border-box;border-radius:18px;background:rgba(255,251,232,.94);border:3px solid var(--edge);color:var(--ink)}
    .eccard{display:flex;align-items:center;gap:8px;padding:3px 10px;min-height:66px;font-size:19px;line-height:1.5;text-align:left}.eccard.on{border-color:#ff9800;background:#fff3c4}.eccard b{font-size:22px}
    .ectools{display:grid;grid-template-columns:1fr 1fr;gap:8px}.ectool{display:flex;align-items:center;gap:4px;min-height:58px;padding:2px 3px;position:relative;white-space:nowrap;font-size:19px;line-height:1.4;font-family:inherit;text-align:left;cursor:pointer;touch-action:manipulation}.ectool i{position:absolute;left:0;top:0;width:22px;height:22px;border-radius:50%;background:#e65100;color:#fff;font:700 16px/22px sans-serif;text-align:center}.ectool.on{border-color:#ff9800;background:#ffe082}.ectool.off{opacity:.5}
    .ecbox{flex:1 1 0;min-height:0;padding:6px 12px;font-size:19px;line-height:1.7;overflow:hidden}</style>`);
  const L = Ls[0], v = L.ax === 'y', slots = EC.slots(L), D = L.an.map(k => EC.AN[k]), cs = Math.min(72, Math.floor(598 / L.W), Math.floor(600 / L.H)), ox = 12 + Math.round((598 - L.W * cs) / 2), oy = 64 + Math.round((600 - L.H * cs) / 2);
  let stopped = false, phase = 'plan', pl = [], tool, B, st, hist = [], steps = 0, act = 0, seen, fl, cells = [], fogs = [], cars = [], ans = [];
  const q = s => play.querySelector(s), id = (x, y) => y * L.W + x, tell = (t, ms = 3600) => { toast(t, ms); say(t); }, left = k => L.bd[k] - pl.filter(s => s.k === k).length;
  const at = (e, x, y, w = 1, h = 1) => { e.style.left = ox + x * cs + 'px'; e.style.top = oy + y * cs + 'px'; e.style.width = w * cs + 'px'; e.style.height = h * cs + 'px'; return e; };
  const el = (cls, html = '', par = q('#ecmap')) => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; par.appendChild(e); return e; };
  const light = (x, y, r) => { for (let j = y - r; j <= y + r; j++) for (let i = x - r; i <= x + r; i++) if (i >= 0 && j >= 0 && i < L.W && j < L.H) seen.add(id(i, j)); };
  const sees = s => !L.fl || [...s.cells, ...s.ends].every(p => seen.has(id(...p))), free = k => slots.filter(s => s.k === k && sees(s) && !pl.some(p => p.x === s.x && p.y === s.y)), near = () => st.p.forEach(p => light(p % L.W, p / L.W | 0, 1));
  const span = (e, s, pad) => v ? at(e, s.x - pad, s.y, s.cells.length + pad * 2, 1) : at(e, s.x, s.y - pad, 1, s.cells.length + pad * 2);
  function fresh() { pl = []; seen = new Set(); fl = L.fl || 0; tool = fl ? 'L' : Object.keys(L.bd)[0]; toPlan(); }      // 整關重來:設施和手電筒都還原
  function toPlan() { phase = 'plan'; hist = []; steps = 0; act = 0; rebuild(); draw(); }
  function rebuild() { B = EC.build(L, pl); st = EC.start(B); near(); }
  function init() {
    play.innerHTML = `<div class="say" style="left:62px;top:0;width:900px;text-align:center;font-size:24px;box-sizing:border-box;padding:0 20px;background:rgba(255,251,232,.94)">${L.i < 6 ? '🌉' : '🔦'} ${zh((L.i < 6 ? '生態廊道設計師' : '兩種動物') + ':' + L.t)}</div><div id="ecmap"></div><div id="ecside"></div>`;
    const pipe = `<svg viewBox="0 0 66 66" width="100%" height="100%" style="display:block${v ? ';transform:rotate(90deg)' : ''}"><path d="M17 0v66M49 0v66" stroke="#b0bec5" stroke-width="3" stroke-dasharray="7 5"/><circle cx="33" cy="33" r="13" fill="#263238" stroke="#cfd8dc" stroke-width="5"/></svg>`;
    const mound = '<svg viewBox="0 0 66 66" width="100%" height="100%" style="display:block"><path d="M5 56Q12 18 33 16T61 56Z" fill="#a67c52" stroke="#6d4a2a" stroke-width="3"/><path d="M22 34h6M36 28h6M40 44h7M18 47h7M30 42h4" stroke="#6d4a2a" stroke-width="4" stroke-linecap="round"/></svg>';
    for (let y = 0; y < L.H; y++) for (let x = 0; x < L.W; x++) {
      const c = AH.cell(L, x, y), e = at(el('ecc', c === 'Q' ? pipe : c === 'm' ? mound : { '#': '🪨', t: '🌳' }[c] || ''), x, y); e.style.fontSize = cs * .62 + 'px'; e.style.lineHeight = cs - 2 + 'px'; e.style.backgroundColor = EC.TER[c];
      if (c === 'R') e.style.backgroundImage = `linear-gradient(${v ? 0 : 90}deg,transparent 30%,rgba(255,255,255,.35) 30% 65%,transparent 65%)`, e.style.backgroundSize = v ? '4px 100%' : '100% 4px', e.style.backgroundRepeat = 'no-repeat', e.style.backgroundPosition = 'center';
      if (c === 'w') e.style.backgroundImage = 'repeating-linear-gradient(170deg,transparent 0 12px,rgba(255,255,255,.55) 12px 15px)';
      if (c === 'd') e.style.background = `linear-gradient(${v ? 90 : 180}deg,#cfd8dc 0 12%,#37474f 12% 88%,#cfd8dc 88%)`;
      e.onclick = () => tap(x, y); cells.push(e); if (L.fl) fogs.push(at(el('ecfog'), x, y));
    }
    L.hz.forEach(h => { for (let k = 0; k < h.len; k++) { const e = at(el('ecz', `<span style="display:inline-block;transform:${v ? 'rotate(' + (h.d > 0 ? -90 : 90) + 'deg)' : h.d > 0 ? 'scaleX(-1)' : 'none'}" data-em="${[...h.k][k % [...h.k].length]}"></span>`), 0, 0); e.style.fontSize = cs * .56 + 'px'; e.style.lineHeight = cs + 'px'; if (L.fl) { e.style.zIndex = 5; e.style.filter = 'drop-shadow(0 0 5px #ffeb3b)'; } cars.push({ e, h, k }); } });
    L.hm.forEach((p, i) => { const e = at(el('ech', `<span style="font-size:${cs * .56}px;line-height:${cs}px" data-em="🏠"></span><span style="position:absolute;right:0;bottom:0;line-height:0">${pic(i, cs * .46)}</span>`), ...p); e.style.zIndex = 5; });
    ans = D.map((_, i) => at(el('eca', pic(i, cs * .8)), 0, 0)); ans.forEach(e => { e.style.lineHeight = cs + 'px'; });
    fresh();
  }
  const pic = (i, px) => D[i].f ? face(D[i].f, Math.round(px)) : `<span style="display:inline-block;width:${Math.round(px)}px;font-size:${Math.round(px * .78)}px;line-height:${Math.round(px)}px;text-align:center" data-em="${D[i].e}"></span>`;
  // 地圖上會變的東西:設施、車子、動物、夜色、可以點的格子
  function draw() {
    play.querySelectorAll('.ecf,.ecs').forEach(e => e.remove()); cells.forEach(e => e.classList.remove('ok', 'two', 'hint')); const deg = v ? 90 : 180;
    pl.forEach(s => {
      const e = span(el('ecf'), s, s.k === 'B' ? .3 : s.k === 'V' ? .1 : 0), side = v ? 'border-top border-bottom' : 'border-left border-right', edge = (n, c) => side.split(' ').forEach(b => { e.style[b] = n + 'px solid ' + c; }), slim = f => { const w = cs * f; e.style[v ? 'height' : 'width'] = w + 'px'; const o = v ? 'top' : 'left'; e.style[o] = parseFloat(e.style[o]) + (cs - w) / 2 + 'px'; };
      if (s.k === 'C') { e.style.background = '#8fce7d'; e.style.zIndex = 4; edge(6, '#4f7f45'); e.innerHTML = s.cells.map((_, i) => `<span style="position:absolute;${v ? 'top:0;left' : 'left:4px;top'}:${i * cs}px;font-size:${cs * .3}px;line-height:${cs * .4}px" data-em="🌿"></span>`).join(''); }
      if (s.k === 'V') { slim(.72); e.style.background = 'rgba(38,50,56,.92)'; e.style.borderRadius = '16px'; e.style.zIndex = 3; e.style.border = '5px solid #cfd8dc'; }
      if (s.k === 'B') { slim(.5); e.style.background = `repeating-linear-gradient(${deg}deg,#c98a4b 0 9px,#8d5a2b 9px 13px)`; e.style.zIndex = 5; edge(4, '#5d3a1a'); }
      if (s.k === 'P') { slim(.6); e.style.background = `repeating-linear-gradient(${deg}deg,#d9a066 0 12px,#7a4a1e 12px 16px)`; e.style.zIndex = 3; edge(3, '#7a4a1e'); }
    });
    cars.forEach(c => {
      const N = v ? L.H : L.W, i = (((c.h.p0 + c.h.d * (st.t - c.k)) % N) + N) % N, x = v ? c.h.lane : i, y = v ? i : c.h.lane, jump = Math.abs((c.i ?? i) - i) > 2; c.i = i;
      if (jump) c.e.style.transition = 'none'; at(c.e, x, y); if (jump) { void c.e.offsetWidth; c.e.style.transition = ''; }
      const f = pl.find(s => s.cells.some(p => p[0] === x && p[1] === y)); c.e.style.opacity = !f || f.k === 'P' ? 1 : f.k === 'V' ? .5 : .15;      // 廊道、樹橋在車子上面,涵洞在車子下面
    });
    const same = st.p.length > 1 && st.p[0] === st.p[1];
    ans.forEach((e, i) => { at(e, st.p[i] % L.W + (same ? i ? .16 : -.16 : 0), st.p[i] / L.W | 0); e.style.zIndex = i === act ? 7 : 6; e.classList.toggle('on', phase === 'walk' && i === act); });
    fogs.forEach((e, j) => { e.style.opacity = !seen.has(j) ? .94 : 0; });
    if (phase === 'plan' && L.bd[tool] && left(tool) > 0) free(tool).forEach(s => span(el('ecs'), s, 0));
    if (phase === 'walk' && st.p[act] !== B.A[act].hm) B.A[act].nb[st.p[act]].forEach(([j, c]) => { cells[j].classList.add('ok'); if (c > 1) cells[j].classList.add('two'); });
    panel();
  }
  function panel() {
    const box = q('#ecside'); box.innerHTML = '';
    if (phase === 'plan' || phase === 'walk') D.forEach((a, i) => { const two = D.length > 1 && phase === 'walk', hm = phase !== 'plan' && st.p[i] === B.A[i].hm, e = el('eccard' + (two && i === act ? ' on' : ''), `${pic(i, 54)}<div style="flex:1;min-width:0"><b>${zh(a.n)}</b>${hm ? ' 🏠 ' + zh('到家了') : ''}<br>${zh(a.ab)}</div>`, box); if (two && !hm) { e.style.cursor = 'pointer'; e.onclick = () => pick(i); } });
    const row = (...bs) => { const r = el('ecr', '', box); bs.forEach(b => r.appendChild(btn(b[0], 0, 0, b[1], b[2] || ''))); };
    if (phase === 'plan') {
      const g = el('ectools', '', box), add = (k, n, c) => { const b = document.createElement('button'); b.className = 'ectool' + (tool === k ? ' on' : '') + (c ? '' : ' off'); b.dataset.k = k; b.setAttribute('aria-label', n + ',剩 ' + c + (k === 'L' ? ' 次' : ' 個')); b.innerHTML = EC.ic(k, 32) + `<i>${c}</i><span>${zh(n)}</span>`; b.onclick = () => { SND.pop(); tool = k; say(n); draw(); if (!c) tell(k === 'L' ? '手電筒用完了。按「重來」可以重新照一次。' : n + '用完了。點地圖上蓋好的設施,可以拿回來。'); }; g.appendChild(b); };
      if (L.fl) add('L', '手電筒', fl);
      for (const k in L.bd) add(k, EC.FA[k].n, left(k));
      el('ecbox', zh(L.h), box); row(['↺ 重來', () => { SND.pop(); fresh(); }], ['▶ 出發', depart, 'go']);
    } else if (phase === 'walk') {
      el('ecbox', `<b style="font-size:26px">👣 ${zh('走了 ' + steps + ' 步')}</b><br>⭐⭐ ${zh(L.ok2 + ' 步以內')}<br>⭐⭐⭐ ${zh('最少 ' + L.min + ' 步')}<br>${zh('每走 1 步,車子也會前進 1 格。') + (D.length > 1 ? zh('點名牌換另一隻動物走。') : '')}`, box);
      row(['⏳ 等一下', () => go([-1, 0, 1])], ['↶ 上一步', undo]); row(['↺ 重來', () => { hist = []; steps = 0; act = 0; st = EC.start(B); SND.pop(); draw(); }], ['🔧 改設施', () => { SND.pop(); toPlan(); }]);
    } else {
      el('ecbox', `<b style="font-size:22px">🎉 ${zh('走了 ' + steps + ' 步,' + (steps === L.min ? '剛好是最少步數!' : '最少只要 ' + L.min + ' 步。'))}</b><br>${zh(L.know)}`, box);
      row(['✓ 完成', finish, 'go']);
    }
  }
  function pick(i) { if (phase !== 'walk' || st.p[i] === B.A[i].hm) return; act = i; SND.pop(); say('換' + D[i].n + '走'); draw(); }
  function tap(x, y) {
    if (phase === 'walk') {
      const j = id(x, y), m = st.p[act] === B.A[act].hm ? null : B.A[act].nb[st.p[act]].find(n => n[0] === j), o = st.p.findIndex((p, i) => p === j && i !== act && p !== B.A[i].hm);
      if (m) return go([act, ...m]); if (o >= 0) return pick(o); if (j === st.p[act]) return;
      SND.soft(); B.now = st.p; return tell(EC.block(L, B, act, x, y), 2600);
    }
    if (phase !== 'plan') return;
    if (tool === 'L') { if (fl < 1) { SND.soft(); return tell('手電筒用完了。按「重來」可以重新照一次。'); } fl--; light(x, y, 2); SND.ok(); return draw(); }
    const has = s => s.cells.some(p => p[0] === x && p[1] === y), old = pl.find(has);
    if (old) { pl = pl.filter(s => s !== old); tool = old.k; SND.pop(); rebuild(); draw(); return; }      // 點蓋好的設施 = 拿回來
    if (L.fl && !seen.has(id(x, y))) { SND.soft(); return tell('那裡太暗了,看不清楚。先用紅光手電筒照一照。'); }
    if (left(tool) < 1) { SND.soft(); return tell(EC.FA[tool].n + '用完了。點地圖上蓋好的設施,可以拿回來。'); }
    const s = slots.find(p => p.k === tool && has(p)); if (!s) { SND.soft(); return tell(EC.why(L, tool, x, y)); }
    if (!sees(s)) { SND.soft(); return tell('設施的兩端要先照亮,才知道能不能蓋。'); }
    pl.push(s); SND.ok(); if (!left(tool)) tool = Object.keys(L.bd).find(k => left(k) > 0) || tool; rebuild(); draw();
  }
  function depart() {
    if (phase !== 'plan') return;
    for (let i = 0; i < D.length; i++) {
      const w = EC.stuck(L, B, i); if (w === null) continue; perfMiss(); SND.soft(); ans[i].classList.remove('bad'); void ans[i].offsetWidth; ans[i].classList.add('bad');
      const br = !D[i].climb && pl.some(s => s.k === 'B') ? D[i].n + '主要在地面活動,在這裡不走樹橋。' : '';
      return tell(D[i].n + '還到不了[ㄌㄧㄠˇ]家。' + (w === 'R' ? '大馬路的車子沒有空檔,要靠設施才能過去。' + br : w === 'd' ? '水溝又深又陡,要有逃生坡道才能過去。' : '路被擋住了,換個位置試試。'), 5000);
    }
    phase = 'walk'; SND.ok(); say('出發!'); draw();
  }
  function go(m) {
    if (phase !== 'walk') return; const r = EC.step(B, st, ...m);
    if (!r.p) {
      perfMiss(); SND.soft(); const e = ans[r.hit]; e.classList.remove('bad'); void e.offsetWidth; e.classList.add('bad');
      return tell(r.hit === m[0] ? '那裡有車子,會撞到!等車子過去再走。' : '車子會撞到' + D[r.hit].n + '!先帶' + D[r.hit].n + '離開馬路。', 3000);
    }
    hist.push({ st, steps, act }); st = r; steps += m[2]; near(); SND.pop();
    if (EC.home(B, st)) return win();
    if (st.p[act] === B.A[act].hm) { const o = act; act = st.p.findIndex((p, i) => p !== B.A[i].hm); tell(D[o].n + '到家了!換' + D[act].n + '走。', 2600); }
    draw(); if (EC.moves(B, st).every(n => !EC.step(B, st, ...n).p)) tell('前後都有車子,走不通了。按「上一步」,換個時間再過。');
  }
  function undo() { if (phase !== 'walk') return; const h = hist.pop(); if (!h) return toast('還沒有走任何一步'); ({ st, steps, act } = h); SND.pop(); draw(); }
  function win() { phase = 'won'; SND.ok(); seen = new Set(cells.keys()); draw(); say((steps === L.min ? '剛好是最少步數!' : '平安回到家了!') + L.know); }
  function finish() { if (phase !== 'won' || stopped) return; phase = 'end'; done({ sc: Math.min(1, L.min / steps), ok: [steps <= L.ok2, steps <= L.min], rules: L.rules }); }
  init(); say(L.h);
  window.__maze = { L, get phase() { return phase; }, get st() { return st; }, get steps() { return steps; }, get act() { return act; }, get pl() { return pl; }, get B() { return B; }, get fl() { return fl; }, get seen() { return seen; }, cell: j => cells[j] };
  return {
    stop() { stopped = true; },
    hint() {
      if (phase === 'plan') {
        const is = (s, b) => s.k === b[0] && s.x === b[1] && s.y === b[2], bad = pl.find(s => !L.best.some(b => is(s, b))), b = L.best.find(b => !pl.some(s => is(s, b)));
        if (!b || (L.an.every((_, i) => EC.stuck(L, B, i) === null) && EC.sum(EC.solve(B)) === L.min)) return tell('設施都放在好位置了,按「出發」!');
        const s = bad || slots.find(s => is(s, b)); if (L.fl) [...s.cells, ...s.ends].forEach(p => seen.add(id(...p)));
        if (!bad) tool = s.k; draw(); play.querySelectorAll('.ecs').forEach(e => e.remove()); span(el('ecs hint'), s, 0);
        return tell(bad ? '這個' + EC.FA[s.k].n + '可以拿回來,換一個更好的位置。' : EC.FA[s.k].n + '可以放在紅色框的地方。');
      }
      if (phase !== 'walk') return; const p = EC.solve(B, st); if (!p) return tell('這樣走不通了,按「上一步」試試。');
      const [i, j] = p[0]; if (i < 0) return tell('先等一下,等車子過去。'); const sw = i !== act; act = i; draw(); cells[j].classList.add('hint'); tell((sw ? '換' + D[i].n + '走,' : '') + '看紅色的格子。');
    }
  };
};
