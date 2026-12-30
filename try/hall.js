'use strict';
/* 遊戲廳新作的選單。加遊戲只改 HALL;第 5 欄有寫的,要先在小鎮找到才會出現(gearworks.js) */
const HALL = [['lab', '自由實驗桌', '隨便組合、隨便調份量，把新發現記進筆記。', '#d4edb4'], ['make', '動手做', '倒、攪、量，做出指定的成品。', '#ffe2a8'], ['gear', '機關挑戰', '算好份量和角度，讓機關剛好動起來。', '#f9d9d4'], ['hole', '異洞雙鰻：機關工廠', '兩隻鰻共用一對洞，一起把海邊的老工廠修好。', '#cfe6f5', () => T.hole && T.hole.open], ['hole3d', '異洞雙鰻：深處的訊號', '走進老工廠的地下，找出是誰在發訊號。', '#dcd3f3', () => T.hole3d && T.hole3d.open]];
const hallList = () => HALL.filter(h => !h[4] || h[4]());
PAGE.hall = { t: '遊戲廳新作', open(sc) {
  sc.innerHTML = `<div class="ha-g">${hallList().map(h => `<button class="ha-b" data-p="${h[0]}" style="background:${h[3]}"><b>${zh(h[1])}</b><span class="d">${zh(h[2])}</span></button>`).join('')}</div>`;
  $$('.ha-b', sc).forEach(b => tap(b, () => { SND.ok(); if (T[b.dataset.p]) T[b.dataset.p].from = 'hall'; go(b.dataset.p); }));
} };
