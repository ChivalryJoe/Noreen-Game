'use strict';
/* 遊戲廳新作:五個原型的選單。加原型只改 HALL */
const HALL = [['lab', '自由實驗桌', '隨便組合、隨便調份量，把新發現記進筆記。', '#d4edb4'], ['make', '動手做', '倒、攪、量，做出指定的成品。', '#ffe2a8'], ['gear', '機關挑戰', '算好份量和角度，讓機關剛好動起來。', '#f9d9d4'], ['hole', '異洞雙鰻（側面）', '兩隻鰻共用一對洞，合作離開房間。', '#cfe6f5'], ['hole3d', '異洞雙鰻（第一人稱）', '同樣的洞，走進房間裡面看。', '#dcd3f3']];
PAGE.hall = { t: '遊戲廳新作', open(sc) {
  sc.innerHTML = `<div class="ha-g">${HALL.map(h => `<button class="ha-b" data-p="${h[0]}" style="background:${h[3]}"><b>${zh(h[1])}</b><span class="d">${zh(h[2])}</span></button>`).join('')}</div>`;
  $$('.ha-b', sc).forEach(b => tap(b, () => { SND.ok(); go(b.dataset.p); }));
} };
