'use strict';
/* ===== 小遊戲關卡表 =====
   MGL[遊戲] = [第 1 關, 第 2 關, …],每一關 = { t: '這一關的新東西(會念出來)', …這個遊戲自己的參數 }。
   小遊戲頁:第 n 關只玩 MGL[g][n-1] 這一個挑戰。
   出門冒險、玩耍:依難度設定(簡單/普通/困難)挑連續幾關當作回合(advSpecs),一場還是一樣有三個回合。 */
const MGL = {};
const ADV_R = { quiz: 1, photo: 1, foodchain: 1, cooking: 1, run: 1, stars: 1, bubble: 2 };   // 一場只有一(兩)個挑戰的遊戲,其他都是 3 個回合
function advSpecs(g) {
  const A = MGL[g] || [{}], n = Math.min(A.length, ADV_R[g] || 3), i = Math.round([.1, .35, .6][lvl()] * (A.length - n));
  return A.slice(i, i + n);
}
