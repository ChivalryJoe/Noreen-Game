'use strict';
/* ===== 小遊戲關卡表 =====
   MGL[遊戲] = [第 1 關, 第 2 關, …],每一關 = { t: '這一關的新東西(會念出來)', …這個遊戲自己的參數 }。
   小遊戲頁:第 n 關只玩 MGL[g][n-1] 這一個挑戰。
   出門冒險、玩耍:依難度設定(簡單/普通/困難)挑連續幾關當作回合(advSpecs),一場還是一樣有三個回合。
   新遊戲(貝殼推推樂、泡泡珊瑚射擊、彩虹花園拼圖)的關卡寫在各自的檔案裡。 */
const MGL = {};
const ADV_R = { quiz: 1, photo: 1, foodchain: 1, cooking: 1, stars: 1, bubble: 2 };   // 一場只有一(兩)個挑戰的遊戲,其他都是 3 個回合
// 難度設定已刪除(改版 A,40):依個人進度出關卡——從遊戲廳這個遊戲「下一關」開始連續幾關,已過的關較少出現、優先出下一關
const ADV_PICK = {};      // 這一場出門冒險挑到的最後一關(過關後同步進遊戲廳進度)
function advSpecs(g, old) {      // old = 只從舊章挑(玩耍選單:沒有目標卡可以說明新章的規則)
  if (g === 'guard') return [{ adv: 1 }];      // 守護家園在冒險玩景點短關(GD.advLevel),不同步遊戲廳的關卡進度
  if (g === 'bridge') {      // 虎頭蜂來了:出門冒險依進度出下一關;全部過了就挑還沒拿滿星的關
    const A = (MGL.bridge || []).filter((_, j) => typeof mgGate !== 'function' || !S || mgGate(g, j + 1) === true), nx = typeof mgNext === 'function' && S ? Math.min(mgNext(g), A.length + 1) : 1; let k = nx - 1;      // 進階篇還沒解鎖:只從前面的關挑
    if (nx > A.length) { const low = A.map((_, j) => j).filter(j => !(mgBest(g, j + 1) && mgBest(g, j + 1).s >= 3)); k = low.length ? rand(low) : Math.floor(Math.random() * A.length); }
    ADV_PICK[g] = k + 1; return [A[k] || {}];
  }
  const all = MGL[g] || [{}], cut = MG_NEW[g] ? MG_NEW[g] - 1 : all.length, A = all.slice(0, cut), n = Math.min(A.length, ADV_R[g] || 3);
  const nx = typeof mgNext === 'function' && S ? mgNext(g) : 1;
  // 新章(MG_NEW 起):規則和舊章不同,一次只出一關,不和舊關混成同一場。舊章全過 → 一定從新章挑;還沒過完 → 一半的機會
  if (!old && cut < all.length && S) {
    const rs = S.resume && S.resume.g === g && S.resume.loc === RES.loc && S.resume.k;      // 玩到一半離開:回來要是同一關
    let k = rs > cut ? rs : 0;
    if (!rs && (nx > cut || Math.random() < .5)) { const N = all.map((_, j) => j + 1).slice(cut); k = N.find(j => !mgBest(g, j)) || N.find(j => mgStars(g, j) < 3) || rand(N); }      // 先出還沒過的,再出沒滿 3 顆星的
    if (k) { ADV_PICK[g] = k; return [all[k - 1]]; }
  }
  const i = nx > A.length ? Math.floor(Math.random() * (A.length - n + 1)) : Math.max(0, Math.min(nx - 1, A.length - n));   // 全部過了:隨機複習
  ADV_PICK[g] = i + n;
  return A.slice(i, i + n);
}
// 冒險打過的最高關同步算進遊戲廳進度
function advSync(g) {
  if (!ADV_PICK[g] || !S || typeof mgState !== 'function') return;
  const st = mgState(), k = ADV_PICK[g];
  if (MG_NEW[g] && k >= MG_NEW[g]) { const b = st.best[g] = st.best[g] || {}; if (!b[k]) b[k] = { s: 0, sc: 0 }; mgJoin(g); save(); return; }      // 新章:記成「過了、還沒有星星」,不能讓沒玩過的舊關變成過關
  st.next[g] = Math.max(st.next[g] || 1, k + 1); mgJoin(g); save();
}

/* ---------- 找不同 k:c 換顏色、h 不見、s 多了貼紙、b 變大、m 換位置、f 左右相反;sm:小差異 ---------- */
MGL.diff = [      // 一關三輪:找不同(a)、誰不屬於這裡(b)、相似物種大比對(c)輪流;n 是這一輪要找 / 配對的數量,愈後面愈多、愈小
  { t: '三種玩法輪流:換顏色、誰不屬於這裡、相似的朋友', n: 3, k: 'c', m: 'abc' },
  { t: '有些東西不見了', n: 3, k: 'ch', m: 'bca' },
  { t: '找不同裡藏著知識:成長的變化', n: 4, k: 'k', m: 'cab' },
  { t: '右邊的圖多了小貼紙', n: 4, k: 'chsk', m: 'abc' },
  { t: '有些東西變大了', n: 4, k: 'chbk', m: 'bca' },
  { t: '有些東西換了位置', n: 5, k: 'chsbmk', m: 'cab' },
  { t: '鏡子:有的貼紙左右相反', n: 5, k: 'fchsbmk', m: 'abc' },
  { t: '小差異:這次的東西都變小了', n: 6, k: 'chsk', sm: 1, m: 'bca' },
  { t: '六種不同全部出現', n: 6, k: 'chsbmfk', m: 'cab' },
  { t: '小差異加上換位置', n: 6, k: 'chsbmk', sm: 1, m: 'abc' },
  { t: '觀察家挑戰:七個不同', n: 7, k: 'chsbmfk', m: 'bca' },
  { t: '生態觀察家大師:七個小小的不同', n: 7, k: 'chsbmfk', sm: 1, m: 'cab' }
];
/* ---------- 秘境線索尋寶 n 張卡;pic 看圖認朋友、tf 是非題、gold 金色卡 ---------- */
MGL.quiz = [
  { t: '翻開 3 張線索卡,答對就能解開祕密', n: 3 },
  { t: '看圖認朋友:這是誰?', n: 4, pic: 1 },
  { t: '是非題:對,還是不對?', n: 4, tf: 2 },
  { t: '金色卡:答對算兩張!', n: 5, gold: 1 },
  { t: '看圖、是非題、選擇題混在一起', n: 5, pic: 1, tf: 1 },
  { t: '六張線索大挑戰', n: 6, pic: 1, tf: 2, gold: 1 }
];
/* ---------- 動物過河的關卡在 ferry.js(MGL.ferry = FERRY.LV)---------- */

/* ---------- 生態抓拍大師 N 幾波、k 動作(peek 探頭、fly 飛、wave 搖、mix 混合)、c 一次幾隻、tr 垃圾袋、d 出現多久(毫秒) ---------- */
MGL.photo = [
  { t: '探頭:動物探出頭、發光的瞬間拍下來', N: 4, k: 'peek', d: 2600 },
  { t: '飛:會飛的動物會從旁邊飛過去', N: 4, k: 'fly', d: 2600 },
  { t: '招牌動作:每種動物的動作都不一樣,發光的瞬間拍下來', N: 4, k: 'wave', d: 2600 },
  { t: '探頭和招牌動作混在一起', N: 5, k: 'mix', d: 2400 },
  { t: '兩隻同時出現', N: 4, k: 'mix', c: 2, d: 2600 },
  { t: '垃圾袋:不要拍到垃圾!', N: 5, k: 'mix', tr: 1, d: 2400 },
  { t: '動作變快了', N: 5, k: 'mix', d: 1800 },
  { t: '三隻同時出現', N: 4, k: 'mix', c: 3, d: 2600 },
  { t: '攝影大師:兩隻、垃圾袋、變快', N: 6, k: 'mix', c: 2, tr: 1, d: 2000 }
];
/* ---------- 生態食物鏈拼圖 n 幾組、dec 不相干的卡片數、len 幾層、m:rev 倒過來、fix 找錯、mix 每組不一樣 ---------- */
MGL.foodchain = [
  { t: '依序點出食物鏈:被吃的在前', n: 2, dec: 0 },
  { t: '混進了不相干的卡片', n: 3, dec: 3 },
  { t: '倒過來:先找最大的掠食者', n: 3, dec: 3, m: 'rev' },
  { t: '找錯:有一張放錯了,把它找出來', n: 3, dec: 3, m: 'fix' },
  { t: '四層的食物鏈', n: 2, dec: 2, len: 4 },
  { t: '四層,而且倒過來', n: 3, dec: 3, len: 4, m: 'rev' },
  { t: '四層,而且要找錯', n: 3, dec: 3, len: 4, m: 'fix' },
  { t: '綜合:每一組的玩法都不一樣', n: 4, dec: 4, m: 'mix' },
  { t: '四層綜合大挑戰', n: 4, dec: 4, len: 4, m: 'mix' }
];
/* ---------- 料理節奏賽 n 幾道菜、dec 多放幾樣不需要的食材、s 指針速度、w 綠區寬度、two 兩段火候、mv 綠區會移動 ---------- */
MGL.cooking = [
  { t: '照食譜順序放食材,再抓準火候', n: 1, dec: 0, s: .8, w: .3 },
  { t: '托盤裡混了不需要的食材', n: 2, dec: 2, s: .9, w: .28 },
  { t: '火候指針變快了', n: 2, dec: 2, s: 1.3, w: .28 },
  { t: '綠色區域變窄了', n: 2, dec: 3, s: 1, w: .17 },
  { t: '兩段火候:先小火、再大火', n: 2, dec: 3, s: 1, w: .24, two: 1 },
  { t: '綠色區域會慢慢移動', n: 2, dec: 3, s: 1, w: .22, mv: 1 },
  { t: '三道菜,指針更快', n: 3, dec: 3, s: 1.3, w: .18 },
  { t: '兩段火候加上移動的綠區', n: 3, dec: 4, s: 1.2, w: .2, two: 1, mv: 1 },
  { t: '主廚大挑戰', n: 3, dec: 4, s: 1.5, w: .16, two: 1, mv: 1 }
];
/* ---------- 動物回家的關卡在 animalhome.js(MGL.maze = AH.LV)---------- */
/* ---------- 海龜吃什麼的關卡在 turtle.js(MGL.stars = TU.LV)---------- */
/* ---------- 關燈救小海龜的關卡在 turtle.js(MGL.lights = LG.LV)---------- */
/* ---------- 畫線保護 n = bee.js 的關卡編號:每一關是某種新東西第一次出現的地方(掃描 500 關找出來的) ---------- */
MGL.bridge = [
  { t: '畫線保護小鰻,撐到時間結束', n: 1 },
  { t: '高台:小鰻站在高高的台子上', n: 2 },
  { t: '荊棘:蜜蜂碰到地上的荊棘會被刺走', n: 15 },
  { t: '天花板也長了荊棘', n: 16 },
  { t: '凹洞:小鰻站在低低的洞裡', n: 26 },
  { t: '石頭:一推就滾,會砸到小鰻,也會壓扁蜜蜂', n: 32 },
  { t: '石架:小鰻頭上有一塊板子', n: 38 },
  { t: '空中石塊:蜜蜂要繞路', n: 48 },
  { t: '風:路過的蜜蜂會被吹走', n: 60 },
  { t: '大黃蜂:紅圈的蜜蜂比較兇', n: 79 },
  { t: '階梯地形', n: 86 },
  { t: '兩個蜂窩', n: 101 },
  { t: '小鰻站在空中的平台上', n: 106 },
  { t: '三個蜂窩', n: 201 },
  { t: '四個蜂窩,天上地下都有荊棘', n: 301 },
  { t: '拱門地形', n: 319 },
  { t: '五個蜂窩:終極挑戰', n: 401 }
];
