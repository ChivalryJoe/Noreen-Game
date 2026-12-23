'use strict';
/* ===== 小遊戲共用設定 =====
   - GAME_NAMES / GAME_EMOJI:小遊戲的名稱與圖示(計畫書第九節),全部畫面統一從這裡取名字。
   - GAME_ORDER:遊戲廳頁籤順序,也決定每一關用哪個景點(mgLoc),所以拿掉的遊戲也要留著位置,新遊戲加在最後面。
     新遊戲的檔案放在這個檔案「前面」載入,GAMES[代號] 一存在就會自動出現在頁籤。
   - GAME_OUT:不在頁籤裡、併到別處的遊戲(代號、關卡和星星照舊)→ 關卡表按「返回」要去哪裡。
   - 翻牌 memory、拼圖 slide 已刪除(2026-12-23),舊存檔裡的星星留著不動。
   - 密碼鎖已刪除:頁籤、冒險選單、關卡表都拿掉;舊存檔裡的密碼鎖進度留著不動,不會報錯。
   - 紫菜:新食材(紅藻,工廠做海苔的原料);海帶(褐藻)保留,繼續用在湯和鍋。 */
const GAME_NAMES = {
  quiz: '神祕生物', photo: '動物攝影師', foodchain: '誰吃誰?食物鏈', colorzzle: '調色花園', sokoban: '寄居蟹換新家',
  bubble: '珊瑚礁泡泡魚', cooking: '小廚師上菜', guard: '守護家園',
  simon: '動物合唱團', diff: '生態觀察家', bridge: '虎頭蜂來了!', ferry: '動物過河', maze: '動物回家',
  stars: '海龜吃什麼?', lights: '關燈救小海龜', parking: '停車場大逃脫', veg: '蔬果攤小幫手', calc: '市場跑腿算算看',
  guardH: '守護家園·困難'      // 不在頁籤裡:從守護家園的關卡表進去
};
const GAME_EMOJI = {
  quiz: '🔎', photo: '📸', foodchain: '🐟', colorzzle: '🎨', sokoban: '🦀', bubble: '🐠', cooking: '🍳', guard: '🏡',
  simon: '🎤', diff: '🔍', bridge: '🐝', ferry: '🛶', maze: '🐾', stars: '🐢', lights: '💡', parking: '🚗', veg: '🥕', calc: '🛒', guardH: '💀'
};
const GAME_ORDER = ['quiz', 'photo', 'foodchain', 'colorzzle', 'sokoban', 'bubble', 'cooking', 'guard', 'slide', 'memory',
  'simon', 'diff', 'bridge', 'ferry', 'maze', 'stars', 'lights', 'parking', 'veg', 'calc'];
const GAME_OUT = { lights: () => mgList('stars'), cooking: () => { home(); cookMenu(); }, quiz: () => { home(); collection(); } };
// 出門冒險選單的說明(只放目前可以在冒險玩的遊戲);改版的遊戲在自己那一批更新說明
const GAME_DESC = {
  diff: '找不同、誰不屬於這裡、相似物種比一比,三種玩法輪流', quiz: '答對題目、揭開線索,猜出神祕生物', bridge: '畫線擋住虎頭蜂,保護小鰻', ferry: '划船載動物過河,別讓天敵單獨在一起',
  photo: '抓準動物特徵動作的瞬間拍照', foodchain: '連起陸地、海洋和深海的食物鏈', cooking: '記住食譜,用切、攪、揉的手勢做料理', guard: '蓋塔、帶英雄,把害蟲捉起來送走',
  sokoban: '把寄居蟹推進大小剛好的殼', bubble: '同色三顆泡泡連在一起就破掉', colorzzle: '交換顏色,調出 12 種顏色的植物'
};
// 遊戲廳頁籤:有程式的遊戲才出現,照 GAME_ORDER 排;新遊戲檔案載入後再呼叫一次就會補進來
function mgSync() {
  MG_TABS.length = 0;
  GAME_ORDER.filter(k => GAMES[k] && !GAME_OUT[k]).forEach(k => MG_TABS.push([k, GAME_EMOJI[k], GAME_NAMES[k]]));
}
mgSync();
// 併過去的入口:關燈在海龜的關卡表;小廚師在料理選單(game.js cookMenu)、神祕生物(代號 quiz)在收藏(festival.js collection)
MG_EXTRA.stars = sc => { const b = put(sc, btn('💡 ' + GAME_NAMES.lights, 0, 700, () => mgList('lights'), 'go')); b.style.left = 'auto'; b.style.right = '14px'; };
// 出門冒險選單:拿掉密碼鎖、改名
for (let i = ADV_GAMES.length - 1; i >= 0; i--) {
  const a = ADV_GAMES[i];
  if (!GAMES[a[0]] || !GAME_NAMES[a[0]]) { ADV_GAMES.splice(i, 1); continue; }
  a[1] = GAME_EMOJI[a[0]]; a[2] = GAME_NAMES[a[0]]; a[3] = GAME_DESC[a[0]] || a[3];
}

/* ---------- 紫菜(新食材) ----------
   海苔是用紫菜做的(紫菜是紅藻,海帶是褐藻,兩種不同)。紫菜從冒險掉落(有海苔料理的景點)、每日禮物取得,
   工廠用 2 份紫菜做出海苔;紫菜蛋花湯是新料理。原本用海帶做海苔的設定改掉。 */
(function () {
  const { pa, ln, hl } = IC;
  ING['紫菜'] = pa('M8 22 Q24 12 40 20 Q52 24 58 18 L54 46 Q40 54 28 48 Q16 44 6 50Z', '#4a2a5a') + ln('M12 28 Q26 22 40 28 Q50 31 55 27', '#7a4a8a', 1.6) + ln('M11 38 Q26 32 40 38 Q49 41 53 37', '#7a4a8a', 1.4) + hl(18, 26, 8, 2.4, .3);
  KIND['紫菜'] = 'sea'; ICON['紫菜'] = '🟣';
  FACTORY['海苔'].need = { 紫菜: 2 }; PROC_RAW['海苔'] = '紫菜';
  FACTORY_HOW['海苔'] = '海苔是用紫菜做的:紫菜洗乾淨,鋪成薄薄一片,曬乾或烘乾,就變成海苔';
  // 有海苔料理的景點,冒險過關可以撿到紫菜
  LOCS.forEach(l => { if (l.recipes.some(r => RECIPES[r] && RECIPES[r].need['海苔']) && !l.loot.includes('紫菜')) l.loot.push('紫菜'); });
  // 新料理 [景點, 料理名, 材料, 圖示, 五大類, 做法]
  const DISHES_E0 = [
    ['wanggong', '紫菜蛋花湯', { 紫菜: 1, 雞蛋: 1 }, '🥣', '蛋白質', 'boil|水煮開|約 5 分鐘#pour|蛋打散,慢慢淋進湯裡,攪出蛋花#add|放進撕碎的紫菜,加一點鹽'],
  ];
  DISHES_E0.forEach(([sid, name, need, icon, cat, steps]) => {
    const l = LOCS.find(x => x.id === sid);
    if (!l) { console.warn('E-0 沒有這個景點', sid); return; }
    if (COOK_STEPS[name] || Object.values(RECIPES).some(r => r.n === name)) DUP_DISH.push(name);
    let k = 3; while (RECIPES[sid + '_r' + k]) k++;
    const id = sid + '_r' + k;
    RECIPES[id] = { n: name, need }; ICON[name] = icon; DISH_CAT[name] = cat; COOK_STEPS[name] = _cookParse(steps);
    l.recipes.push(id);
    Object.keys(need).forEach(x => { const raw = x in PROC_RAW ? PROC_RAW[x] : x; if (raw && !l.loot.includes(raw)) l.loot.push(raw); });
  });
  Object.assign(window, { DISHES_E0 });
})();
