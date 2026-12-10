'use strict';
/* ===== D-9 便當:主遊戲這一邊(闖關篇在 eel_adventure/,用 iframe 開,和主遊戲同網域)=====
   闖關篇出發前呼叫 parent.bentoCtx() 拿冰箱裡的料理(五大類、是不是辣的、剩幾份)和主遊戲等級;
   關卡裡吃掉一道,就送 postMessage 給主遊戲,這裡才從冰箱扣掉(闖關篇不直接改主遊戲存檔)。
   目前鑲嵌還沒打開(embed_adapter.js 的 EMBED_ENABLED = false),這支先備好。 */
(function () {
  const items = () => Object.keys(S.dishes || {}).filter(n => S.dishes[n] > 0).map(n => ({ n, ic: ICON[n] || '🍱', cat: foodCat(n), spicy: typeof dishSpicy === 'function' && dishSpicy(n), cnt: S.dishes[n] }));
  window.bentoCtx = () => ({ lv: (S && S.lv) || 1, items: S ? items() : [] });
  window.bentoEat = n => {      // 回傳有沒有真的扣到
    if (!S || typeof n !== 'string' || !(S.dishes[n] > 0)) return false;
    dishEat(n); S.dishes[n]--; save(); return true;
  };
  addEventListener('message', e => {
    const d = e.data; if (!d || d.t !== 'eel_adventure:eat') return;
    if (location.protocol !== 'file:' && e.origin !== location.origin) return;
    bentoEat(d.n);
  });
})();
