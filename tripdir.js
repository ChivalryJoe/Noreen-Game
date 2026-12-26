'use strict';
/* ===== 旅行去!:旅行導演 =====
   同一個景點每次來都不太一樣。導演只做兩件事:
   ① 開場(dirOpen):抵達後從 DIR_OPEN 抽一種,約三成是「什麼事都沒有」;最近三次用過的、這個景點上次用過的不抽。
   ② 走走看看(dirTab):景點頁第一個頁籤,抽 2～4 件現在可以做的事;全部做完再抽一輪。沒有一定要做的事,也沒有順序。
   認識朋友的方法看牠的習性(MEET_HOW),不出現餵食、觸摸、追逐野生動物;答錯、太早按都只是再試一次。
   明信片拿到的是已經上色的(giveCard),再問要不要自己設計一張寄給朋友;隔天收到回信(只在遊戲裡,不連網)。以前自己上色的都留著。
   存檔 S.dir = { d 哪一天, L 今天每個景點的安排, o 最近的開場, lo 每個景點上次的開場, m 最近的認識方法, c 最近的明信片拿法, want 正在幫忙的朋友 };
   S.did[景點] 做過的事;S.mail = { o 寄出去還沒回的, i 回信 };明信片 S.cards['mine_…'] 是自己設計的。舊存檔沒有就當空的。
   景點的招牌玩法在 tripspot.js。 */
const DIR = () => {
  const D = S.dir = S.dir || {}; ['o', 'm', 'c'].forEach(k => { D[k] = D[k] || []; }); D.lo = D.lo || {};
  if (D.d !== gDay()) { D.d = gDay(); D.L = {}; } D.L = D.L || {}; return D;
};
const dirL = loc => { const L = DIR().L; return L[loc.id] = L[loc.id] || {}; };
const dirPush = (a, k, n) => { a.push(k); while (a.length > n) a.shift(); };
/** 記下在這個景點做過一件事 */
function dirDid(loc, k) {
  const D = S.did = S.did || {}, a = D[loc.id] = D[loc.id] || []; if (!a.includes(k)) a.push(k); save();
}
// 稀有、傳說的朋友看這個景點小遊戲的最高星數(和 adv.js rareCheck 一樣:稀有 2 顆、傳說 3 顆),還沒拿到就不會自己出現;「幫牠的忙」本來就要過關,不受限
const dirStar = loc => Math.max(0, ...Object.values((S.best || {})[loc.id] || {}).map(r => r.s || 0)), dirNeed = f => ({ 稀有: 2, 傳說: 3 })[FRIENDS[f].rar] || 0, dirShy = (loc, f) => dirStar(loc) < dirNeed(f);
const dirAll = loc => (loc.friends || []).filter(f => FRIENDS[f] && !S.friends.includes(f)), dirNew = loc => dirAll(loc).filter(f => !dirShy(loc, f)), dirHelp = loc => dirAll(loc).filter(f => MEET_HELP[f]);

/* ---------- 朋友的圖和線索 ---------- */
/** 朋友的圖,沒有圓形底色(剪影、放在風景裡用) */
const dirPic = (f, w) => friendSrc(f) ? `<img src="${friendSrc(f)}" alt="" draggable="false" style="width:${w}px;height:${w}px;object-fit:contain;display:block;pointer-events:none">` : `<svg viewBox="-14 -12 238 224" width="${w}" height="${w}" style="display:block;pointer-events:none">${iconInner(f)}</svg>`;
// 自我介紹裡的句子不適合當線索的,另外寫(內容都出自牠的自我介紹)
const CLUE = {
  tide: '我有一隻螯特別大,另一隻小小的。我住在河口的泥灘。', biscuit: '我頭的兩邊有像羽毛的外鰓,一輩子都住在水裡。', mochi: '我的頭頂是栗褐色,臉頰有黑色的斑點。', dot: '我的背後有三個紅色的圓點,最後一對腳扁扁的,像船槳。',
  mud: '我會用胸鰭在泥灘上爬,尾巴一彈就跳起來。', butterfly: '我小時候是毛毛蟲,長大以後喜歡吸花蜜。', orchid: '我的花像一隻一隻停下來的蝴蝶。', cabbage: '我不是真的菜,是用白色和綠色的玉石雕出來的。',
  jpSakura: '春天我的花先開,葉子後長出來,整棵樹粉粉白白的。', jpFujiSakura: '我的樹不高,花小小的、低著頭。', jpYakusugi: '我是很老很老的杉樹,要活超過一千年,才可以用這個名字。', jpBeech: '我的樹幹是灰白色的。一大片森林可以把雨水存起來。',
  plum: '我在寒冷的冬天快結束的時候開花,有五片圓形的花瓣。', lotus: '我長在池塘裡,根埋在泥巴裡。水珠在我的葉子上會滾來滾去。', roselle: '大家吃的紅色部分,是我的花萼,不是花瓣。', sunflower: '我的花盤大大圓圓的,像一個小太陽。', pen: '我的種子還在樹上就先發芽,長得像一枝筆,再掉進泥灘裡。'
};
/** 牠的特徵,不說出名字(從自我介紹裡取) */
function dirClue(f) {
  if (CLUE[f]) return CLUE[f];
  const n = FRIENDS[f].n, t = INTRO[f] || '', m = /請看這位「[^」]+」[:：]([^]*)/.exec(t);
  const s = ((m ? m[1] : t).match(/[^。!]+[。!]/g) || []).filter(x => !x.includes(n) && !/^(嘿|嗨|你好呀|哈囉新朋友|很高興|很想|快來|終於)/.test(x) && !/我又?叫|也叫|好朋友了|日本叫|[A-Za-z]{3}/.test(x) && !/^(是|這|住在)/.test(x)); let o = '';
  for (const x of s) { if (o && (o + x).length > 46) break; o += x; if (o.length > 24) break; }
  return o || (MEET[f] || '').split(n).join('我') || '猜猜看,我是誰?';
}
/** 長得太像的植物不放在同一題 */
const PLANT_KIN = ['cherry jpSakura jpFujiSakura jpUme plum', 'wisteria jpWisteria', 'hydrangea jpHydrangea', 'cedar cypress jpSugi jpHinoki jpYakusugi jpPine jpBeech', 'maple jpMaple', 'reed jpSusuki jpRice', 'cosmos sunflower gaillardia jpChrysanthemum', 'lily calla ginger magnolia', 'azalea jpCamellia', 'jpMikan jpYuzu jpPersimmon', 'golden kapok phoenix'].map(x => x.split(' '));

/* ---------- 每位朋友適合哪一種認識方法 ---------- */
const words = s => new Set(s.split(' '));
const MEET_CALL = { lanque: 'bluepie', barbet: 'barbet', owl: 'owl', egret: 'egret', gull: 'gull', mochi: 'sparrow', cowWater: 'buffalo', spinnerDolphin: 'dolphin', treeFrog: 'frog', jpTreeFrog: 'frog', jpHumpback: 'whale', seaLion: 'sealion', jpDeer: 'deer', jpCrane: 'crane', jpCrow: 'crow', jpMacaque: 'macaque', jpWarbler: 'uguisu', jpCicada: 'jcicada' };
const MEET_QUIET = words('mud tide muntjac swinhoe mikado marten goat sikaDeer sambarDeer kingfisher rabbit jpHare jpSerow jpRail heron moorhen salamander otter beeEater whistlingThrush tit jpDormouse jpSquirrel jpLongTailed jpPheasant pondTurtle boxTurtle treeLizard skink fighter jpStoneTurtle bambooPartridge kingBird oriole firefly jpFirefly');
const MEET_NIGHT = words('owl bat civet pangolin leopardCat treeFrog2 owlBarn owlLanyu nightHeron gecko jpFlyingSquirrel jpAmamiRabbit jpIriomote coconutCrab jpFishOwl jpTanuki badger rhinoBeetle jpBeetle jpStagBeetle stagBeetle jpDormouse');
const MEET_TRACK = { hoof2: words('muntjac goat sikaDeer sambarDeer jpDeer jpSerow jpBoar wildBoar cowYellow cowWater cowHolstein cowJersey cowWagyu'), hoof1: words('jpMisakiHorse'), paw: words('leopardCat jpIriomote jpFox jpTanuki'), bird3: words('mikado swinhoe jpPheasant bambooPartridge jpCrane jpRail'), web: words('duck mallard goose gull jpSwan mandarin') };
const MEET_HELP = { turtle: 'stars', hawksbill: 'stars', jpLoggerhead: 'stars', hermit: 'maze', coconutCrab: 'maze', pangolin: 'maze', leopardCat: 'maze', salmon: 'maze', spoonbill: 'maze', owl: 'maze', civet: 'maze' };
// 招牌動作:[動作名稱, 動畫, 為什麼]
const MEET_POSE = {
  tide: ['揮大螯', 'wave', '雄招潮蟹揮大螯,是想吸引雌蟹,也是在說「這是我的地盤」。'],
  spoonbill: ['掃嘴巴', 'sweep', '黑面琵鷺把嘴巴放進淺淺的水裡左右掃,碰到魚蝦就夾起來。'],
  turtle: ['抬頭換氣', 'jump', '海龜用肺呼吸,每隔一段時間就要浮上來換氣。'],
  jpCrane: ['跳舞', 'jump', '丹頂鶴夫妻會一起跳舞,讓感情更好。'],
  jpHumpback: ['跳出水面', 'jump', '座頭鯨那麼重,還是跳得出水面。為什麼要跳,科學家還在研究。'],
  spinnerDolphin: ['轉圈跳', 'spin', '飛旋海豚跳出水面的時候,會像陀螺一樣轉[ㄓㄨㄢˋ]好幾圈。'],
  kingfisher: ['衝進水裡', 'dive', '翠鳥從樹枝上直直衝進水裡,用長長的嘴巴抓魚。'],
  flyingFish: ['滑翔', 'glide', '飛魚張開大大的胸鰭,可以在海面上滑得[˙ㄉㄜ]很遠。'],
  cormorant: ['晒翅膀', 'grow', '鸕鷀潛完水,羽毛會溼,所以張開翅膀晒乾。'],
  owl: ['轉頭', 'flip', '領角鴞的眼睛不能轉動,想看旁邊,就要把整個頭轉過去。'],
  mud: ['跳起來', 'jump', '彈塗魚用尾巴一彈,就能在泥灘上跳。雄魚跳得高高的,是想讓雌魚看見。'],
  egret: ['抓魚', 'dive', '白鷺鷥在水裡慢慢走,看到魚,就很快伸長脖子抓住。'],
  jpFox: ['跳進雪裡', 'dive', '北海道赤狐聽到雪下面有老鼠,會高高跳起來,頭下腳上鑽進雪裡。'],
  kite: ['盤旋', 'spin', '黑鳶張開翅膀,跟著往上的熱空氣慢慢轉圈,不用一直拍翅膀。'],
  jpSeaOtter: ['敲貝殼', 'wave', '海獺躺在水面上,把石頭放在肚子上,拿貝殼去敲,就打開了。'],
  buzzard: ['一起起飛', 'grow', '灰面鵟鷹早上等熱空氣往上升,再一大群一起轉圈飛高。']
};
const meetTrack = f => Object.keys(MEET_TRACK).find(k => MEET_TRACK[k].has(f));
/** 這位朋友可以用哪些方法認識;植物只有「認植物」,其他的都可以猜剪影 */
function meetHow(f) {
  if (FRIENDS[f].plant || f === 'pen') return ['plant'];
  if (f === 'firefly' || f === 'jpFirefly') return ['quiet'];      // 螢火蟲怕光:不用手電筒,關燈安靜等
  const o = ['sil']; if (MEET_CALL[f]) o.push('call'); if (MEET_QUIET.has(f)) o.push('quiet'); if (MEET_NIGHT.has(f)) o.push('night'); if (meetTrack(f)) o.push('track'); if (MEET_HELP[f]) o.push('help'); if (MEET_POSE[f]) o.push('pose');
  return o;
}
const MEET_T = {      // 走走看看的卡片:[圖示, 標題, 一句話]
  sil: ['🌳', '樹叢後面有影子', '猜猜看是誰'], call: ['🎵', '你聽,有聲音', '找找看從哪裡來'], quiet: ['🤫', '那邊有動靜', '先安靜等一等'], night: ['🔦', '晚上才出來的朋友', '用手電筒找找看'],
  track: ['👣', '地上有腳印', '跟著走走看'], help: ['🙋', '有朋友需要幫忙', '去看看怎麼了'], pose: ['📸', '等牠的招牌動作', '時間到了再按快門'], plant: ['🌿', '這是什麼植物?', '看花、看葉子來認']
};
const CARD_T = { photo: ['🖼️', '替風景拍一張照', '把風景放進相框'], quiz: ['💡', '你對這裡知多少', '答對三題就好'], story: ['📜', '聽一個這裡的故事', '坐下來慢慢聽'] };

/* ---------- ① 開場 ---------- */
const DIR_WHO = { sea: '港口的叔叔', farm: '田裡的伯伯', mount: '步道上的志工', wet: '水邊的叔叔', urban: '店裡的老闆' };
const dirHour = () => new Date(gNow()).getHours(), dirSnow = l => l.country === 'jp' && seasonNow().i === 3 && typeof COLD !== 'undefined' && COLD.has(l.id);
function dirWxOf(loc) {      // 這裡可能有的天氣:[代號, 旁白]
  const h = locHabs(loc), o = [['sun', '雲散開了,太陽露出臉來,到處都亮亮的。']];
  if (dirSnow(loc)) return [['snow', '開始下雪了!地上慢慢變白。']];
  if (h.includes('mount')) o.push(['fog', '起霧了!遠遠的樹看起來像用水彩畫的。']);
  if (h.includes('sea')) o.push(['wind', '海風突然變大了,帽子要抓緊喔!']);
  o.push(['rain', '下起毛毛雨了。青蛙和蝸牛最喜歡這種天氣。']); return o;
}
function dirNowOf(loc) {      // 只有現在看得到的
  const h = dirHour(), H = locHabs(loc), o = [];
  if (H.includes('sea')) o.push('潮水剛好退了,石頭縫裡的小水池露出來了。');
  if (h >= 16 && h < 19) o.push('太陽快下山了,天空變成橘色的,只有現在看得到。');
  if (h >= 19 || h < 5) o.push('天黑了,星星一顆一顆跑出來。');
  if (h >= 5 && h < 8) o.push('早晨的空氣涼涼的,小鳥剛剛起床。');
  return o;
}
const dirFest = loc => festActive().find(a => (a.f.ctry || 'tw') === (isJapanLoc(loc) ? 'jp' : 'tw'));
const dirSay1 = (t, cb) => dialog([narr(t)], cb);
// 每一種:ok 這個景點現在適不適合;run(景點, 做完, T 今天的安排):說一句話,可以指定一張卡片 T.f
const DIR_OPEN = {
  rare: { ok: l => dirNew(l).some(f => !isPet(f)), run: (l, cb, T) => { const f = rand(dirNew(l).filter(f => !isPet(f))); T.f = dirMeetCard(f); dirSay1(rand(['聽說這裡住著一位你還沒見過的朋友。慢慢走,說不定會遇到牠。', '有一位朋友,只有細心的人才找得到。你要不要找找看?']), cb); } },
  call: { ok: l => dirNew(l).some(f => MEET_CALL[f]), run: (l, cb, T) => { const f = rand(dirNew(l).filter(f => MEET_CALL[f])); T.f = { k: 'meet', m: 'call', f }; RH.call(MEET_CALL[f], 'E'); dirSay1(rand(['咦?你聽,那是誰在叫?', '有奇怪的聲音!好像就在附近。']), cb); } },
  help: { ok: l => dirHelp(l).length > 0, run: (l, cb, T) => { const f = rand(dirHelp(l)); T.f = { k: 'meet', m: 'help', f }; dirSay1('前面有一位小朋友好像遇到困難了。有空的話,去看看吧。', cb); } },
  ask: { ok: l => !!nextCardLoc(l), run: (l, cb, T) => { T.f = { k: 'card', m: 'photo' }; const w = DIR_WHO[locHabs(l)[0]] || DIR_WHO.urban; dialog([['🧑‍🌾', w, rand(['可以幫我拍一張這裡的風景嗎?我想寄給遠方的家人。', '我每天都在這裡,卻沒有一張風景照。你可以幫我拍嗎?']), null]], cb); } },
  wx: { ok: () => true, run: (l, cb, T) => { const w = rand(dirWxOf(l)); T.wx = w[0]; dirSay1(w[1], cb); } },
  now: { ok: l => dirNowOf(l).length > 0, run: (l, cb) => dirSay1(rand(dirNowOf(l)), cb) },
  old: { ok: l => { const D = S.metDay, x = D && D.d === gDay(); return !(x && D.ids.includes(l.id)) && l.friends.some(f => S.friends.includes(f) && !(x && D.last === f)); }, run: (l, cb) => { const f = reunionPick(l); f ? reunion(f, l, cb) : cb(); } },
  shoot: { ok: l => locGames(l).includes('photo'), run: (l, cb, T) => { T.f = { k: 'game', g: 'photo' }; dirSay1('今天的光線很漂亮,最適合拍動物了。相機帶了嗎?', cb); } },
  fest: { ok: l => !!dirFest(l), run: (l, cb) => dirSay1('這幾天是' + dirFest(l).f.n + ',路上比平常熱鬧。', cb) },
  free: { ok: () => true, run: (l, cb) => cb() }
};
/** 抽開場:約三成是 free;最近三次、這個景點上次用過的不抽 */
function dirOpenPick(loc) {
  const D = DIR(), last = D.o[D.o.length - 1], lo = D.lo[loc.id];
  if (last !== 'free' && lo !== 'free' && Math.random() < .5) return 'free';
  const ks = Object.keys(DIR_OPEN).filter(k => k !== 'free' && k !== lo && k !== last && DIR_OPEN[k].ok(loc)), un = ks.filter(k => !D.o.includes(k));
  return rand(un.length ? un : ks) || 'free';
}
/** 抵達以後、進景點頁以前。同一天同一個景點只有一次;skip:剛剛已經有害蟲的旁白,就不再多說 */
function dirOpen(loc, cb, skip) {
  const D = DIR(), T = dirL(loc); if (T.op) return cb();
  if (skip) { T.op = 'pest'; save(); return cb(); }
  const k = T.op = dirOpenPick(loc); dirPush(D.o, k, 3); D.lo[loc.id] = k; DIR_OPEN[k].run(loc, () => { save(); cb(); }, T); save();
}

/* ---------- ② 走走看看 ---------- */
const dirMeetCard = f => { const D = DIR(), w = meetHow(f), un = w.filter(m => !D.m.includes(m)), sp = un.filter(m => m !== 'sil'), m = rand(sp.length && Math.random() < .7 ? sp : un.length ? un : w); return { k: 'meet', m, f }; };      // 有特別方法的,比較常用特別的
const dirOk = (loc, c) => c.k === 'meet' ? !!FRIENDS[c.f] && !S.friends.includes(c.f) && (c.m === 'help' || !dirShy(loc, c.f)) : c.k === 'card' ? !!nextCardLoc(loc) : c.k === 'game' ? !!GAMES[c.g] : c.k === 'sig' ? !!SIG[loc.id] : !!PANO[loc.id];
function dirDraw(loc, T) {
  const D = DIR(), o = [], nf = dirNew(loc), pets = nf.filter(f => !isPet(f)), add = c => { if (dirOk(loc, c) && !o.some(x => x.k === c.k && (x.k !== 'game' || x.g === c.g))) o.push(c); };
  if (T.f) { add(T.f); T.f = null; }
  if (SIG[loc.id] && !T.sig && (!((S.did || {})[loc.id] || []).includes('sig') || Math.random() < .5)) add({ k: 'sig' });
  const hp = dirHelp(loc); if (hp.length && Math.random() < (nf.length ? .25 : .7)) add({ k: 'meet', m: 'help', f: rand(hp) });
  if (nf.length && Math.random() < .85) add(dirMeetCard(rand(pets.length ? pets : nf)));
  if (Math.random() < .8) add({ k: 'card', m: rand(Object.keys(CARD_T).filter(k => !D.c.includes(k))) });
  if (PANO[loc.id] && Math.random() < .5) add({ k: 'pano' });
  const own = (FEATS[loc.id] || { g: [] }).g, rec = shuffle(advRecommend(loc).filter(g => own.includes(g))); if (rec[0] && (o.length < 2 || Math.random() < .7)) add({ k: 'game', g: rec[0] });      // 這裡有配的小遊戲才會抽到
  if (!o.length) add({ k: 'game', g: 'quiz' });
  const keep = o.slice(0, 4);
  keep.forEach(c => { if (c.k === 'meet') dirPush(D.m, c.m, 2); if (c.k === 'card') dirPush(D.c, c.m, 1); }); return shuffle(keep);
}
function dirCards(loc) {
  const T = dirL(loc); T.c = (T.c || []).filter(c => c.x || dirOk(loc, c));
  if (T.f && !T.c.some(c => !c.x && c.k === T.f.k && c.g === T.f.g)) { if (dirOk(loc, T.f) && T.c.length) { T.c.unshift(T.f); T.f = null; } }
  if (!T.c.some(c => !c.x)) { T.c = dirDraw(loc, T); save(); }
  return T.c;
}
const dirText = (loc, c) => c.k === 'meet' ? MEET_T[c.m] : c.k === 'card' ? CARD_T[c.m] : c.k === 'pano' ? ['👀', '環顧四周', '像站在現場一樣'] : c.k === 'sig' ? [SIG[loc.id].e, SIG[loc.id].t, SIG[loc.id].d] : [(ADV_GAMES.find(g => g[0] === c.g) || ['', '🎮'])[1], GNAME(c.g), '小遊戲'];
const dirSay = () => rand(['慢慢走,想做什麼都可以。', '不趕時間,到處看看吧。', '今天想從哪裡開始?', '什麼都不做,看看風景也很好。']);
function dirTab(loc, tc, sc) {
  const cs = dirCards(loc), T = dirL(loc);
  tc.innerHTML = cs.map((c, i) => { const [e, t, d] = dirText(loc, c); return `<div class="card dirc" data-i="${i}" data-k="${c.k}" style="position:relative;left:auto;top:auto;width:auto;min-height:92px;display:flex;align-items:center;gap:14px;padding:6px 14px;margin-bottom:12px;box-sizing:border-box;text-align:left;cursor:pointer${c.x ? ';opacity:.55' : c.k === 'sig' ? ';border-color:#ff8a3d;background:#fff3d6' : ''}">${c.k === 'sig' ? `<span style="position:absolute;right:14px;top:8px;background:#ff8a3d;color:#fff;font-size:16px;border-radius:10px;padding:0 8px">${zh('只有這裡有')}</span>` : ''}<div style="font-size:46px;width:56px;text-align:center">${e}</div><div style="flex:1;min-width:0;line-height:1.3"><b style="font-size:24px">${zh(t)}</b><br><small style="font-size:18px;color:#8a6a2a">${zh(d)}</small></div>${c.x ? '<div style="font-size:30px">✅</div>' : ''}</div>`; }).join('')
    + `<div style="font-size:18px;color:#8a6a2a;text-align:center;line-height:1.5">${zh('都不想做也沒關係。旁邊的頁籤有全部的小遊戲。')}</div>`;
  if (FEATS[loc.id]) {      // 特殊條件固定有一張,不算在上面 2~4 件裡,想做再做(tripfeat.js)
    const F = FEATS[loc.id], ok = featHas(loc.id), e = document.createElement('div'); e.className = 'tcard featc'; e.innerHTML = `<b>🏆 ${zh(ok ? F.t : '特殊條件')}</b>${ok ? ' ✅' : ''}<br>${zh(F.c)}`;
    e.onclick = () => { SND.pop(); featGo(loc, () => advMenu(loc)); }; tc.appendChild(e);
  }
  tc.querySelectorAll('.dirc').forEach(r => r.onclick = () => { const c = cs[r.dataset.i]; if (c.x) { SND.soft(); return toast('這個做過了,看看別的吧!'); } dirGo(loc, c); });
  if (T.wx && !T.wxs) { T.wxs = 1; dirWx(sc, T.wx); }
}
function dirGo(loc, c) {
  SND.pop(); const back = () => advMenu(loc), fin = k => { c.x = 1; dirDid(loc, k); };
  if (c.k === 'game') { c.x = 1; save(); return advGo(loc, c.g); }
  if (c.k === 'pano') { c.x = 1; dirDid(loc, 'pano'); return panoView(loc); }
  if (c.k === 'sig') return SIG[loc.id].run(loc, () => { dirL(loc).sig = 1; fin('sig'); sigGift(loc, back); });
  if (c.k === 'card') return CARD_WAY[c.m](loc, () => giveCard(loc, () => { fin('card'); back(); }));
  if (c.m === 'help') { DIR().want = { l: loc.id, f: c.f }; save(); return dialog([[FRIENDS[c.f].e, FRIENDS[c.f].n, MEET_HELP[c.f] === 'stars' ? '海裡有好多東西,我分不出來哪些可以吃。你可以幫我嗎?' : '我找不到回家的路了。你可以陪我走一段嗎?', FRIENDS[c.f].snd]], () => advGo(loc, MEET_HELP[c.f])); }
  MEET_ACT[c.m](loc, c.f, () => befriend(loc, c.f, () => { fin('meet'); back(); }));
}
/* 天氣:在景點頁上飄幾秒就不見,不擋手指 */
function dirWx(sc, k) {
  const o = document.createElement('div'); o.className = 'dirwx ' + k; o.setAttribute('aria-hidden', 'true');
  if (k === 'rain' || k === 'snow') o.innerHTML = Array.from({ length: 26 }, () => `<i style="left:${rnd(0, 100)}%;animation-delay:-${(Math.random() * 3).toFixed(2)}s"></i>`).join('');
  sc.appendChild(o); setTimeout(() => o.remove(), 6000);
}

/* ---------- 認識朋友的方法 ---------- */
/** 活動的畫面:標題、960×560 的場地 box、下面一行說明 tell()。離開就把計時器清掉 */
function dirScene(loc, title, bg, night) {
  const sc = screen('bg-game', `<div class="title" style="top:16px;left:20px;right:170px;white-space:nowrap;font-size:32px">${zh(title)}</div><div id="dbx" class="dbx${night ? ' night' : ''}">${bg === 0 ? '' : CARD_IMG.has(loc.id) ? `<img class="dbg" src="img/postcards/${loc.id}.webp" alt="" draggable="false">` : `<svg class="dbg" viewBox="0 0 600 400" data-sa="0">${cardScene(loc)}</svg>`}</div><div id="dtl" class="say dtl"></div>`);
  fitTitle(sc.querySelector('.title')); backBtn(sc, () => advMenu(loc));
  const H = locHabs(loc)[0], box = sc.querySelector('#dbx'), tl = sc.querySelector('#dtl'), ts = new Set(); box.classList.add('h-' + H);
  let raf = 0; cleanup = () => { ts.forEach(clearTimeout); cancelAnimationFrame(raf); };
  return {
    sc, box, tell: (t, q) => { tl.innerHTML = zh(t); for (let s = 23; tl.style.fontSize = s + 'px', s > 15 && tl.scrollHeight > tl.clientHeight; s--); if (!q) say(t, 'guide'); }, live: () => sc.isConnected,
    at: (f, ms) => { const t = setTimeout(() => { ts.delete(t); if (sc.isConnected) f(); }, ms); ts.add(t); return t; },
    loop: f => { let p = performance.now(); const g = n => { if (!sc.isConnected) return; const dt = Math.min(60, n - p); p = n; if (f(dt) !== false) raf = requestAnimationFrame(g); }; raf = requestAnimationFrame(g); },
    add: (html, x, y, cls = '') => { const e = document.createElement('div'); e.className = 'dit ' + cls; e.style.left = x + 'px'; e.style.top = y + 'px'; e.innerHTML = html; box.appendChild(e); return e; }
  };
}
/** 找到了:朋友跳出來,停一下再往下走 */
function dirFound(D, f, txt, ok) {
  if (D.done) return; D.done = 1; let z = 0; const go = () => { if (!z && D.live()) { z = 1; ok(); } }, t0 = performance.now(); SND.ok(); const e = D.add(dirPic(f, 300), 330, 120, 'pop'); e.style.zIndex = 9; if (SND[FRIENDS[f].snd]) SND[FRIENDS[f].snd]();
  D.tell(txt || '找到了!原來是' + FRIENDS[f].n + '!'); D.at(go, txt ? 6000 : 2300); D.box.onclick = () => { if (performance.now() - t0 > 700) go(); };      // 不想等就點一下
}
const dirOpts = (D, list, pick) => { const b = document.createElement('div'); b.className = 'dopt'; list.forEach(([k, html]) => { const x = document.createElement('button'); x.className = 'btn'; x.dataset.o = k; x.innerHTML = html; x.onclick = () => pick(k, x); b.appendChild(x); }); D.box.appendChild(b); return b; };
const MEET_ACT = {
  sil(loc, f, ok) {      // 猜剪影
    const G = x => FRIEND_GROUP[x] || (FRIENDS[x].plant ? 'plant' : 'x'), D = dirScene(loc, MEET_T.sil[1]), ds = shuffle(Object.keys(FRIENDS).filter(x => x !== f && !FRIENDS[x].plant && x !== 'cabbage' && x !== 'pen' && FRIENDS[x].n !== FRIENDS[f].n && !loc.friends.includes(x) && !(/^cat/.test(f) && /^cat/.test(x)) && isPet(x) === isPet(f) && (FRIEND_GROUP[f] ? G(x) === G(f) : true)));
    const e = D.add(dirPic(f, 330), 315, 20, 'sil'); D.tell(dirClue(f));
    dirOpts(D, shuffle([f, ds[0], ds[1]]).map(x => [x, zh(FRIENDS[x].n)]), (x, b) => { if (D.done) return; if (x !== f) { SND.soft(); b.disabled = true; return D.tell('不是喔。再看一次牠的樣子:' + dirClue(f)); } e.classList.remove('sil'); e.remove(); dirFound(D, f, '', ok); });
  },
  call(loc, f, ok) {      // 聽聲音找方向:越大聲越近
    const D = dirScene(loc, MEET_T.call[1]), sea = FRIEND_GROUP[f] === 'aq' && !/Frog/.test(f), P = [[60, 60], [330, 30], [620, 60], [780, 250], [520, 270], [240, 260], [40, 360], [400, 410], [690, 410]], t = rnd(0, P.length - 1);
    D.tell('點一個地方,聽聽看。聲音越大,就越靠近牠。');
    P.forEach((p, i) => { const e = D.add(`<span class="bush">${sea ? '🌊' : '🌳'}</span>`, p[0], p[1], 'tap'); e.dataset.d = i === t ? 'hit' : ''; e.onclick = () => {
      if (D.done) return; const d = Math.hypot(p[0] - P[t][0], p[1] - P[t][1]), lv = i === t ? 4 : d < 330 ? 3 : d < 560 ? 2 : 1;
      for (let j = 0; j < lv; j++) RH.call(MEET_CALL[f], 'E', j * .45); const r = document.createElement('i'); r.className = 'ring r' + lv; e.appendChild(r); D.at(() => r.remove(), 1200);
      if (i === t) return dirFound(D, f, '找到了!' + RH.AN[MEET_CALL[f]].why, ok); D.tell(['', '聲音好小,離這裡很遠。', '聽得到一點點,再找找看。', '好大聲,就在旁邊!'][lv]);
    }; });
  },
  quiet(loc, f, ok) {      // 安靜等牠靠近:不碰螢幕,牠就慢慢出來
    const glow = /irefly/.test(f), D = dirScene(loc, glow ? '關掉手電筒,安靜等' : MEET_T.quiet[1], 1, glow), e = D.add(dirPic(f, 250), 355, 330, 'hide'), bar = D.add('<i></i>', 280, 24, 'dbar'); D.add('<span class="bush big">🌿</span>', 300, 400).style.zIndex = 3; let v = 0, w = 0;
    const s0 = glow ? '螢火蟲怕光,也怕吵。手離開螢幕,安靜等牠亮起來。' : '噓,先不要動。手離開螢幕,等牠自己出來。'; D.tell(s0);
    D.box.onpointerdown = () => { if (D.done) return; v *= .5; w = 900; SND.soft(); D.tell('牠躲回去了。沒關係,再安靜等一下。'); };
    D.loop(dt => { if (D.done) return false; if (w > 0) w -= dt; else v = Math.min(1, v + dt / 7000); e.style.transform = `translateY(${Math.round(-250 * v)}px) scale(${(.7 + v * .3).toFixed(3)})`; bar.firstChild.style.width = v * 100 + '%'; if (v >= 1) { e.remove(); dirFound(D, f, '', ok); return false; } });
  },
  night(loc, f, ok) {      // 夜間觀察:移動手電筒的光
    const D = dirScene(loc, MEET_T.night[1], 1, 1), P = shuffle([[60, 60], [380, 40], [700, 70], [80, 330], [410, 340], [730, 330]]);
    D.tell('手電筒包上紅色玻璃紙,不要照牠的眼睛。用手指移動亮光,找到牠就點一下。');
    P.forEach((p, i) => { const e = D.add(i ? `<span class="bush">${['🍃', '🍄', '🌿', '🍂', '🌱'][i - 1]}</span>` : dirPic(f, 150), p[0], p[1], 'tap'); e.onclick = () => { if (D.done) return; if (i) { SND.soft(); return D.tell('這裡沒有。慢慢照,不要急。'); } dk.remove(); e.remove(); dirFound(D, f, '', ok); }; if (!i) e.dataset.d = 'hit'; });
    const dk = document.createElement('div'); dk.className = 'dark'; D.box.appendChild(dk); const mv = ev => { const r = D.box.getBoundingClientRect(), k = r.width / 960; dk.style.setProperty('--x', (ev.clientX - r.left) / k + 'px'); dk.style.setProperty('--y', (ev.clientY - r.top) / k + 'px'); }; D.box.onpointermove = mv; D.box.onpointerdown = mv;
  },
  track(loc, f, ok) {      // 跟著腳印走:三個岔路
    const k = meetTrack(f), D = dirScene(loc, MEET_T.track[1]), wk = k === 'web' ? ['bird3', 'paw', 'hoof2'] : Object.keys(ECODB.FOOT).filter(x => x !== k && x !== 'round' && !(k[0] === 'h' && x[0] === 'h')); let n = 0;
    const step = () => {
      D.box.querySelectorAll('.dopt,.dit').forEach(x => x.remove()); D.add('🌲', 60, 60, 'dec'); D.add('🌲', 800, 60, 'dec'); D.add('👣 ' + (n + 1) + ' / 3', 410, 30, 'dno');
      D.tell(n ? '走對了!前面又有岔路,再找一樣的腳印。' : '要找的是:' + ECODB.FOOT[k] + '。跟著它走。');
      D.add([0, 1, 2].map(i => `<span style="display:inline-block;transform:rotate(${i % 2 ? 14 : -10}deg)">${ECODB.footSVG(k, 74)}</span>`).join(''), 350, 110, 'trk');
      dirOpts(D, shuffle([k, ...shuffle(wk.slice()).slice(0, 2)]).map(x => [x, ECODB.footSVG(x, 110)]), (x, b) => { if (D.done) return; if (x !== k) { SND.soft(); b.disabled = true; return D.tell('這是' + ECODB.FOOT[x] + ',不一樣喔。'); } SND.ok(); n++; if (n < 3) step(); else dirFound(D, f, '', ok); }).classList.add('feet');
    }; step();
  },
  pose(loc, f, ok) {      // 拍到招牌動作
    const [nm, an, why] = MEET_POSE[f], D = dirScene(loc, '拍到「' + nm + '」'), e = D.add(`<div class="act">${dirPic(f, 280)}</div>`, 340, 100), a = e.firstChild; let on = 0;
    D.tell('等牠做「' + nm + '」的時候,按下快門。');
    const cyc = () => { if (D.done) return; on = 1; e.dataset.on = 1; a.classList.add('a-' + an); D.at(() => { if (D.done) return; on = 0; delete e.dataset.on; a.classList.remove('a-' + an); D.at(cyc, 1300 + Math.random() * 1700); }, 1700); }; D.at(cyc, 1800);
    const b = btn('📸 快門', 390, 440, () => { if (D.done) return; if (!on) { SND.soft(); return D.tell('牠還沒準備好,再等一下。'); } const w = document.createElement('div'); w.className = 'flash'; D.box.appendChild(w); D.at(() => w.remove(), 300); b.remove(); e.remove(); dirFound(D, f, '拍到了!' + why, ok); }, 'go'); D.box.appendChild(b);
  },
  plant(loc, f, ok) {      // 看花、看葉子認植物
    const D = dirScene(loc, MEET_T.plant[1], 0), kin = PLANT_KIN.find(x => x.includes(f)) || [f], ds = []; shuffle(Object.keys(FRIENDS).filter(x => FRIENDS[x].plant && !kin.includes(x))).forEach(x => { if (ds.length < 2 && !ds.some(d => (PLANT_KIN.find(p => p.includes(d)) || []).includes(x))) ds.push(x); });
    D.tell(dirClue(f)); dirOpts(D, shuffle([f, ...ds]).map(x => [x, dirPic(x, 230)]), (x, b) => { if (D.done) return; if (x !== f) { SND.soft(); b.disabled = true; return D.tell('這是' + FRIENDS[x].n + '。再看看別的:' + dirClue(f)); } D.box.querySelector('.dopt').remove(); dirFound(D, f, '', ok); }).classList.add('pics');
  }
};

/* ---------- 明信片:三種拿法、已上色的、自己設計、寄給朋友 ---------- */
// 還沒有全彩圖的明信片:場景裡每一塊的顏色(regColor 沒有指定、會抽到粉彩色的那些)
const CARD_C = Object.fromEntries(Object.entries({
  '#c08a5a': '小船 碼頭 小路 廟門 車輪 蘆葦 門',
  '#fff6e0': '船帆 燈塔身 羊頭 大船 招牌',
  '#8fc58a': '小島 島上的樹 遠處的樹 岩壁上的樹 左邊樹 右邊樹',
  '#ffffff': '海鷗 水鳥 蒸氣 霧 山頂積雪 綿羊 煙 風車 遠方的風車',
  '#e3cfa6': '街道',
  '#ffe9a8': '窗戶 燈室 光束 食物',
  '#d8cf7a': '田畦',
  '#c9695a': '穀倉 廟身 橋塔 車頭 船煙囪',
  '#9fb4c4': '主峰 城垛 大雕塑',
  '#7fcfd6': '溫泉池',
  '#a9bcd0': '瀑布',
  '#8a6b4f': '城門 傘柱',
  '#d9c7a3': '瞭望塔 橋面 橋墩 沙灘',
  '#7d8790': '大砲 吊索 隧道',
  '#f08a7a': '遮陽傘 遮雨棚 彩虹',
  '#fbe3cf': '貝殼',
  '#e8a878': '彩色倉庫 船艙',
  '#6fa6c9': '貨櫃 車廂 小火車',
  '#b7ad9a': '左岩壁 右岩壁 岩岸',
  '#f2c46d': '攤位'
}).flatMap(([c, ns]) => ns.split(' ').map(n => [n, c]))), cardColor = (n, i) => CARD_C[n] || regColor(n, i);
/** 已經上色的明信片(600×400 的 SVG 內容);有全彩圖就用圖。圖的路徑會存進存檔,不要改名或刪圖 */
function cardScene(pc) {
  if (CARD_IMG.has(pc.id)) return `<image href="img/postcards/${pc.id}.webp" x="0" y="0" width="600" height="400" preserveAspectRatio="xMidYMid slice"/>`;
  const a = SCENES[pc.scene](); return a.regs.map((r, i) => `<g fill="${cardColor(r[0], i)}" stroke="#4a3826" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">${r[1]}</g>`).join('') + `<g fill="none" stroke="#4a3826" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${a.extra || ''}</g>`;
}
const CARD_WAY = {
  photo(loc, ok) {      // 把風景拖進相框,按快門
    const pc = nextCardLoc(loc), D = dirScene(loc, '替' + pc.n + '拍一張照', 0); let x = (Math.random() < .5 ? -1 : 1) * rnd(120, 170), y = (Math.random() < .5 ? -1 : 1) * rnd(60, 90), d = null;
    const p = D.add(`<svg viewBox="0 0 600 400" width="600" height="400" data-sa="0">${cardScene(pc)}</svg>`, 180, 70, 'scn'), pos = () => { p.style.transform = `translate(${x}px,${y}px)`; }; pos(); D.add('', 180, 70, 'vf'); D.tell('用手指拖一拖,把整張風景放進相框裡,再按快門。');
    D.box.onpointerdown = e => { if (e.target.closest('.btn') || D.done) return; d = [e.clientX, e.clientY, x, y]; try { D.box.setPointerCapture(e.pointerId); } catch (z) { } }; D.box.onpointermove = e => { if (!d) return; const k = D.box.getBoundingClientRect().width / 960; x = Math.max(-260, Math.min(260, d[2] + (e.clientX - d[0]) / k)); y = Math.max(-160, Math.min(160, d[3] + (e.clientY - d[1]) / k)); pos(); }; D.box.onpointerup = D.box.onpointercancel = () => { d = null; };
    D.box.appendChild(btn('📸 快門', 400, 486, () => { if (D.done) return; if (Math.hypot(x, y) > 45) { SND.soft(); return D.tell(Math.abs(x) > Math.abs(y) ? (x > 0 ? '再往左邊拖一點。' : '再往右邊拖一點。') : (y > 0 ? '再往上面拖一點。' : '再往下面拖一點。')); } D.done = 1; x = y = 0; pos(); const w = document.createElement('div'); w.className = 'flash'; D.box.appendChild(w); D.at(() => w.remove(), 300); SND.ok(); D.tell('拍得[˙ㄉㄜ]好漂亮!'); D.at(ok, 1100); }, 'go'));
  },
  quiz(loc, ok) {      // 答對三題;答錯就聽解說,再換一題。原本的題庫有的句子很長、有的太簡單,挑長短適中的,四個答案留三個長度差不多的
    const D = dirScene(loc, CARD_T.quiz[1]), al = loc.quiz.filter(q => !/犬|「[^」]*貓」|遊戲設定|是動物還是植物/.test(q.q)).map(q => ({ q: q.q, a: q.o[q.a], w: q.o.filter((o, i) => i !== q.a).sort((x, y) => Math.abs(x.length - q.o[q.a].length) - Math.abs(y.length - q.o[q.a].length)).slice(0, 2), exp: q.exp })), len = q => q.q.length + q.a.length + q.w.join('').length; let qs = [], n = 0, cur;
    const next = () => {
      if (!qs.length) qs = shuffle(al.slice().sort((x, y) => Math.abs(len(x) - 70) - Math.abs(len(y) - 70)).slice(0, 8)); cur = qs.pop(); D.box.querySelectorAll('.dq').forEach(x => x.remove());
      const b = document.createElement('div'); b.className = 'dq qz'; b.innerHTML = `<div class="dqt"><small>${'🌸'.repeat(n)}${'⚪'.repeat(3 - n)}</small> ${zh(cur.q)}</div><div class="dqo">${shuffle([['ok', cur.a], ['a', cur.w[0]], ['b', cur.w[1]]]).map(([k, t]) => `<button class="btn" data-o="${k}" style="position:static">${zh(t)}</button>`).join('')}</div>`; D.box.appendChild(b); for (let s = 25; s === 25 || (s > 15 && b.offsetHeight > 472); s--) b.querySelectorAll('.dqt,.btn').forEach(e => { const q = e.matches('.btn'); e.style.fontSize = Math.min(s, q ? 24 : 25) + 'px'; if (q) e.style.minHeight = Math.max(44, (s - 15) * 9) + 'px'; }); D.tell('答對三題,就能拿到明信片。', 1); say(cur.q, 'guide');
      b.querySelectorAll('button').forEach(x => x.onclick = () => { if (b.dataset.z) return; b.dataset.z = 1; const good = x.dataset.o === 'ok'; good ? (n++, SND.ok()) : SND.soft(); b.querySelector('[data-o=ok]').classList.add('ok'); D.tell(good ? '答對了!' : '差一點點!正確的是亮起來的那一個。'); const go = btn(n >= 3 ? '✅ 完成' : '▶ 下一題', 400, 490, () => { go.remove(); n >= 3 ? ok() : next(); }, 'go'); D.box.appendChild(go); });
    }; next();
  },
  story(loc, ok) {      // 聽地方故事
    const D = dirScene(loc, CARD_T.story[1]);
    dialog([narr(HISTORY[loc.id]), narr(shortBlurb(loc)), ['🟠', S.eels.a.name, rand(['原來這裡以前是這樣啊!', '知道故事以後,看起來更有趣了。', '我想把這個故事說給大家聽。']), null]], () => { if (D.live()) ok(); });
  }
};
/** 給下一張還沒拿到的明信片;過關(game.js meet)也用這個 */
function giveCard(loc, next) {
  const pc = nextCardLoc(loc); if (!pc) return next(); const key = cardKey('scene_' + pc.id);
  saveCard(key, pc.n + '的明信片', cardScene(pc) + `<g fill="none">${sceneFrame(pc)}</g>`, null, 0, CARD_IMG.has(pc.id) && pc.id); S.cards[key].pre = 1; save(); SND.ok();
  const o = overlay('💌 拿到一張明信片!', `<div style="text-align:center"><svg viewBox="0 0 600 400" width="${ZY_ON ? 480 : 540}" class="frame" data-sa="0">${S.cards[key].svg}</svg><div style="font-size:24px">${zh(pc.n)}</div></div>`, next, '收好');
  o.querySelector('.pf').prepend(btn('🎨 自己設計一張', 0, 0, () => { o.remove(); designCard(pc, next); }, 'ok')); say('拿到一張明信片!也可以自己設計一張,寄給朋友。', 'guide');
}
/** 自己設計一張(從線稿開始上色),畫好了問要不要寄 */
function designCard(pc, next) {
  const key = cardKey('mine_' + pc.id), c = S.cards[key]; if (c && ART.missing.has('c:' + key)) { toast('這張明信片的圖要先從備份還原'); return next(); }
  scenePostcard(pc, () => mailPick(key, next), c ? c.st || stateFromSvg(c.svg) : null, next, key, c ? c.la : undefined);
}

/* ---------- 寄信和回信(只在遊戲裡) ---------- */
const mailBox = () => { const M = S.mail = S.mail || {}; M.o = M.o || []; M.i = M.i || []; return M; }, MAIL_MAX = 30;
const mailWho = w => { const [k, id] = w.split(':'), R = k === 'r' && TM_RES[id]; return R ? { f: id, n: R.n, t: R.sp + R.n } : FRIENDS[id] ? { f: id, n: FRIENDS[id].n, t: FRIENDS[id].n } : null; };
const MAIL_RES = {      // 小鎮居民的回信
  rabbit: ['我把它貼在門口,每位鄰居經過都說好漂亮。', '我決定在花園裡種[ㄓㄨㄥˋ]一樣顏色的花。'], otter: ['我看了好久,手都忘記擦乾,有一個角溼溼的,對不起!', '那裡的水乾淨嗎?我好想去滑一滑。'], blackBear: ['我把它放在烤箱旁邊,做點心的時候就看一眼。', '我想做一個長得像這張圖的蛋糕。'],
  pangolin: ['我本來有點緊張,看到你的圖,就慢慢放鬆了。', '我幫它做了一個木頭相框,很牢喔!'], owl: ['我昨天晚上讀了三次,把它夾在我的本子裡。', '說故事時間,我拿給大家看了。'], leopardCat: ['我以前也走過好遠的路,看到你的圖,想起了很多風景。', '這是我收到的第一張明信片,我會好好收著。']
};
const MAIL_HI = ['謝謝你的明信片!', '收到你的明信片,我好開心!', '信箱裡有你的明信片,我開心得[˙ㄉㄜ]轉圈圈!'];
function mailPick(key, next) {
  const M = mailBox(), wait = new Set(M.o.map(x => x.w)), rs = S.town ? tmResidents(S.town).map(r => 'r:' + r) : [], fs = [...new Set(S.friends)].filter(f => FRIENDS[f] && !isStill(f)).sort((a, b) => ((S.met || {})[b] || { n: 0 }).n - ((S.met || {})[a] || { n: 0 }).n).slice(0, 14).map(f => 'f:' + f), ws = rs.concat(fs).filter(w => !wait.has(w) && mailWho(w));
  if (!ws.length) return next();
  const o = overlay('要寄給誰呢?', `<div class="mgrid">${ws.map(w => { const p = mailWho(w); return `<div class="mwho" data-w="${w}">${face(p.f, 84)}<div>${zh(p.n)}</div></div>`; }).join('')}</div>`, next, '先不寄'); say('要把這張明信片寄給誰呢?', 'guide');
  o.querySelectorAll('.mwho').forEach(e => e.onclick = () => { const p = mailWho(e.dataset.w); M.o.push({ w: e.dataset.w, c: key, d: gDay() }); save(); o.remove(); SND.ok(); toast('寄給' + p.n + '了!明天看看有沒有回信。', 2400); setTimeout(next, 900); });
}
/** 隔天:寄出去的信變成回信。回傳還沒看的有幾封 */
function mailCheck() {
  if (!S.mail) return 0; const M = mailBox(), rd = M.o.filter(x => x.d !== gDay());
  if (rd.length) { M.o = M.o.filter(x => x.d === gDay()); rd.forEach(x => { if (mailWho(x.w)) M.i.unshift({ w: x.w, c: x.c, d: gDay(), h: rnd(0, MAIL_HI.length - 1), t: rnd(0, 1), u: 1 }); }); M.i.length = Math.min(M.i.length, MAIL_MAX); save(); }
  return M.i.filter(x => x.u).length;
}
function mailText(x) {
  const p = mailWho(x.w), l = cardLoc(x.c), [k, id] = x.w.split(':');
  return MAIL_HI[x.h] + (l ? l.n + '的風景好漂亮。' : '') + (k === 'r' ? MAIL_RES[id][x.t] : (MEET[id] || meetLine(id, { id: '' })) + (x.t ? '下次見面,再說旅行的事給我聽!' : '希望很快再見到你!'));
}
function mailRead(i, done) {
  const x = mailBox().i[i]; if (!x) return; const p = mailWho(x.w), c = S.cards[x.c], t = mailText(x); x.u = 0; save(); const b = document.getElementById('mailb'); if (b && !mailCheck()) b.remove();
  const o = overlay(p.t + '的回信', `<div style="display:flex;gap:18px;align-items:flex-start"><div style="text-align:center;flex:none">${face(p.f, 130)}${c ? `<svg viewBox="0 0 600 400" width="190" class="frame" data-sa="0" style="display:block;margin-top:10px">${c.svg}</svg>` : ''}</div><div class="ztext" style="font-size:27px;line-height:1.8">${zh(t)}</div></div>`, () => { stopVoice(); done && done(); }); o.style.zIndex = 55; SND.pop(); say(t, voiceKeyFor(p.n));
}
COLL_EXTRA['信箱'] = (q, has) => { mailCheck(); const M = mailBox(), L = M.i.map((x, i) => [x, i]).filter(([x]) => mailWho(x.w) && has(mailWho(x.w).n)); return (L.map(([x, i]) => `<div class="row" style="cursor:pointer;gap:12px" onclick="mailRead(${i})">${face(mailWho(x.w).f, 52)}<div style="flex:1">${zh(mailWho(x.w).t + '的回信')} ${x.u ? '<span class="rdot" style="position:static;display:inline-block"></span>' : ''}<br><small style="color:#8a6a2a">${zh('寄了' + ((S.cards[x.c] || {}).t || '一張明信片'))}</small></div></div>`).join('') || (q ? '' : zh('自己設計一張明信片寄給朋友,隔天會收到回信。'))) + (M.o.length && !q ? `<div class="row">${zh('還有 ' + M.o.length + ' 封信在路上。')}</div>` : ''); };
/* 主畫面:有還沒看的回信才出現信封 */
{ const f = home; home = function (...a) { const r = f.apply(this, a); if (document.getElementById('clk') && !document.getElementById('mailb')) { const n = mailCheck(); if (n) { const b = put(stage.firstChild, btn('💌 有回信', 20, 96, () => mailRead(mailBox().i.findIndex(x => x.u)), 'ok')); b.id = 'mailb'; } } return r; }; }

/* ---------- 一次認識好幾位朋友(招牌玩法用):先成為朋友,想上色再上色 ---------- */
function newFriends(loc, fs, next) {
  fs.forEach(f => { if (!S.friends.includes(f)) { const sd = seedFriend(f, loc); if (sd) toast(sd, 3200); S.friends.push(f); xpOnce('friend:' + f, XP_VAL.friend, 'friend'); } if (BG_ART['loc_' + loc.id]) FRIEND_BG[f] = 'loc_' + loc.id; metAt(f, loc); }); save();
  const o = overlay('認識了 ' + fs.length + ' 位新朋友!', `<div class="mgrid">${fs.map(f => `<div class="mwho" data-f="${f}">${face(f, 100)}<div>${zh(FRIENDS[f].n)}</div><small>${zh(stkTodo(f) ? '點我上色' : '有貼紙了')}</small></div>`).join('')}</div>`, next, '好了'); say('認識新朋友了!點一位,可以幫牠上色變成貼紙。', 'guide');
  o.querySelectorAll('.mwho').forEach(e => e.onclick = () => { if (!stkTodo(e.dataset.f)) return SND.soft(); o.remove(); stickerColor(e.dataset.f, () => { screen('bg-game', ''); newFriends(loc, fs, next); }); });
}
/** 朋友介紹裡:還沒有貼紙、或只有舊線圖貼紙的朋友可以上色(game.js introduce 呼叫);朋友明信片也是舊背景的,接著畫一張新的 */
function stickerBtn(o, f) { if (S.friends.includes(f) && stkTodo(f)) o.querySelector('.pf').prepend(btn('🎨 幫牠上色', 0, 0, () => { stopVoice(); const back = () => { home(); collection(); }; stickerColor(f, () => !stkTodo(f) && cardOld('card_' + f) && !S.cards['card_' + f + '~n'] ? postcard(f, back, null, back) : back()); }, 'ok')); }
