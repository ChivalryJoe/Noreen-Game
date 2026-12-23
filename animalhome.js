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
