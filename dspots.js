'use strict';
/* ===== D 階段(計畫書 43–44、49):新景點登記工具 =====
   放在 japan2.js 後面。資料檔(jp3.js、tw3.js…)只要寫一個陣列,呼叫 addSpots(陣列, 'jp' 或 'tw') 就會:
   景點、兩道在地料理(含做法、圖示、五大類)、新食材、歷史/地形小故事、額外明信片(1–3 張不同地標)、朋友、風景一次接好。
   每筆資料(物件):
     id n e lat lon cn blurb(第二句會在抵達畫面念出,所以放最重要的知識) game theme friends:[朋友編號]
     d1:[料理名, {材料}, 圖示, 五大類, '做法'] d2:同上   story:'歷史或地形小故事'   cards:[[地標名, 風景樣板, 圖示]…](1–3 個地標,每個一張明信片;第一個就是景點本身那張,theme 跟著它走)
     qs:[[題目, 正確, 錯1, 錯2, 錯3] ×3] */
const CARD_LOCS = {};      // 額外明信片:'景點編號~1' → 長得像景點的小物件(明信片收藏、編輯、燈號都靠它)
const DISH_CAT = {}, DUP_DISH = [];      // DUP_DISH:料理名重複(會蓋掉別人的做法),測試會檢查是空的       // 料理五大類(foodCat 對新料理用名字猜不準,這裡明確指定)
// 照名字猜會猜錯的食材和料理(南瓜、紅豆、栗子、菱角在國健署的分類是全穀雜糧;蚵仔、文蛤是蛋白質)。茶和咖啡豆不屬於五大類:甜飲料放甜點,原料和茶葉一樣放蔬菜
Object.entries({
  全穀: '南瓜 紅豆 栗子 菱角 小籠包 扁食 素水餃 鐵路便當 福隆便當 奮起湖便當 池上便當 廣東粥 野薑花粽 吉拿富 棺材板 蔥油餅 大餅包小餅 三星蔥油餅 繼光餅 稻荷壽司 餺飥 肉圓 牛肉麵',
  蛋白質: '蚵仔 淡菜 海膽 河豚 文蛤 羊奶 阿給 天婦羅 蚵仔煎 烤鮮蚵 花枝丸 花枝燒 淡菜湯 河豚湯 黑玉子 茶碗蒸 海膽丼 江戶前壽司 客家小炒 貓咪點心 海鮮粥',
  甜點: '酸梅湯 青草茶 燒仙草 鐵觀音茶 日月潭紅茶 高山冷泡茶 擂茶 年糕 桂花糕 草仔粿 鳳眼糕 溫泉饅頭 羊羹 花生麻糬 人形燒 醬油糰子 吉備糰子 紅豆餅 小蛋糕 雞蛋糕 金牛角 安平豆花 毛豆麻糬 蜜蘋果派 鳳梨酥 草莓大福 咖啡牛奶',
  水果: '烏梅 桑椹 枇杷 文旦 芭樂 椰子 蓮霧 釋迦 柿子 芭樂汁 哈密瓜牛奶 仙人掌冰 釋迦冰 柿餅',
  蔬菜: '苦瓜 絲瓜 咖啡豆'
}).forEach(([c, ns]) => ns.split(' ').forEach(n => { DISH_CAT[n] = c; }));
const _foodCat0 = foodCat;
foodCat = function (n) { return DISH_CAT[n] || _foodCat0(n); };

// 新食材:植物/動物/海產,各自接上分類、圖示與賣價
function addIngredients(kind, list) {      // kind: plant / animal / sea
  Object.keys(list).forEach(k => {
    if (!KIND[k]) { KIND[k] = kind; if (kind === 'plant') PLANTS.push(k); else if (kind === 'animal') { ANIMALS.push(k); ANIMAL_NAME[k] = k; } }
    ICON[k] = ICON[k] || list[k];
  });
}
const _cookParse = s => s.split('#').map(x => { const [t, y, tm] = x.split('|'); return { t, x: y, tm: tm || '' }; });

// 景點的額外明信片 key;一個景點最多 3 張(本身 + 2 個地標)
const cardKeys = l => ['scene_' + l.id].concat((l.cards || []).map((c, i) => 'scene_' + l.id + '~' + (i + 1)));
const cardsDone = l => cardKeys(l).every(k => !!(S.cards || {})[k]);      // 舊圖、新圖都算
const cardLoc = key => { const id = key.replace(/^(scene|mine)_/, '').replace(/~n$/, ''); return LOCS.find(l => l.id === id) || CARD_LOCS[id]; };      // 明信片的 key → 景點(或額外地標)
// 下一張還沒拿到的明信片(回傳「像景點的物件」);都拿到了回 null。手上只有舊圖(珍藏版)的,新圖還可以再拿一次
function nextCardLoc(l) {
  const no = k => !(S.cards || {})[cardKey(k)];
  if (l.scene && no('scene_' + l.id)) return l; if (!(S.cards || {})['scene_' + l.id]) return null;
  const i = (l.cards || []).findIndex((c, i) => no('scene_' + l.id + '~' + (i + 1)));
  return i < 0 ? null : CARD_LOCS[l.id + '~' + (i + 1)];
}

function addSpots(rows, country) {
  rows.forEach(s => {
    const [d1, d2] = [s.d1, s.d2], rid = s.id + '_r';
    [d1, d2].forEach((d, i) => {
      const id = i ? s.id + '_r2' : rid;
      if (COOK_STEPS[d[0]] || Object.values(RECIPES).some(r => r.n === d[0])) DUP_DISH.push(d[0]);
      RECIPES[id] = { n: d[0], need: d[1] }; ICON[d[0]] = d[2]; DISH_CAT[d[0]] = d[3]; COOK_STEPS[d[0]] = _cookParse(d[4]);
    });
    const keys = [...Object.keys(d1[1]), ...Object.keys(d2[1])];
    let loot = [...new Set([...keys, ['稻米', '蔥', '雞蛋'][LOCS.length % 3]])].map(k => k in PROC_RAW ? PROC_RAW[k] : k).filter(Boolean);
    if (!loot.length) loot = ['稻米'];
    const l = {
      id: s.id, n: s.n, e: s.e, lat: s.lat, lon: s.lon, blurb: s.blurb, games: [s.game], friends: [], loot, recipes: [rid, s.id + '_r2'],
      quiz: s.qs.map(r => ({ q: r[0], o: r.slice(1, 5), a: 0 })), scene: s.id, theme: (s.cards && s.cards[0] ? s.cards[0][1] : s.theme), cn: s.cn, city: 3, country, wantFriends: s.friends,
      cards: (s.cards || []).slice(1),      // 額外明信片(第一個地標是景點本身那張)
      pre: [['🧭', '小嚮導', '歡迎來到' + s.n + '!' + s.blurb, null]], post: [['🧭', '小嚮導', '你好厲害!我們再去下一個地方吧!', null]]
    };
    LOCS.push(l); HISTORY[s.id] = s.story;
    (s.cards || []).slice(1).forEach((c, i) => {      // 額外明信片:地標名當標題,用自己的風景樣板
      const cid = s.id + '~' + (i + 1);
      SCENES[cid] = () => themeScene(c[1], cid);
      CARD_LOCS[cid] = { id: cid, n: s.n + '・' + c[0], e: c[2], scene: cid, theme: c[1], country, cn: s.cn };
    });
    regScene(l);
    l.wantFriends.forEach(f => { if (FRIENDS[f]) { if (!l.friends.includes(f)) l.friends.push(f); if (!FRIEND_BG[f] || !String(FRIEND_BG[f]).startsWith('loc_')) FRIEND_BG[f] = 'loc_' + l.id; } else console.warn('沒有這位朋友', f); });
    const g = l.pre.find(x => x[1] === '小嚮導'); l.baseGuide = g; l.dynPre = true;
    l.post = [['🥸', '壞壞', VILLAIN_POST[LOCS.indexOf(l) % VILLAIN_POST.length], null]].concat(l.post);
  });
}
