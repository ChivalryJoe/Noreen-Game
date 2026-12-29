'use strict';
// 海邊設施的試玩活動。狀態留在各視窗內，關閉就結束這一回合。
(() => {
  function harbor() {
    const w = win({ t: '漁港', cls: 'coast', h: 290, html: `
      <div class="row c">${btn('漁市場', 'g market')}${btn('修船', 'w repair')}${btn('燈塔', 'w lighthouse')}</div>` });
    for (const [selector, open] of [['.market', market], ['.repair', repair], ['.lighthouse', lighthouse]]) {
      tap($(selector, w.el), () => { w.close(); open(); });
    }
    TownResidents.greet(w.el,'port');
  }

  function market() {
    const kinds = ['魚類', '蝦類', '貝類', '海藻'];
    const catchList = shuf([
      ['虱目魚', '🐟', 0], ['鮭魚', '🐟', 0], ['蝦', '🦐', 1], ['小蝦', '🦐', 1],
      ['蚵仔', '🦪', 2], ['淡菜', '🦪', 2], ['海帶', '🌿', 3], ['紫菜', '🌿', 3]
    ]);
    const counts = kinds.map(() => 0);
    let next = 0;
    const w = win({ t: '漁市場', cls: 'coast', h: 535, html: `
      <p>${zh('點選籃子，把漁獲分好，再一起送進冷藏室。')}</p>
      <div class="coast-card" data-catch></div><div class="coast-grid"></div>
      <p class="coast-status" role="status"></p>
      <div class="row c">${btn('送進冷藏室', 'g chill')}</div>` });
    const item = $('[data-catch]', w.el);
    const status = $('.coast-status', w.el);
    const chill = $('.chill', w.el);
    const baskets = kinds.map((kind, i) => {
      const basket = el(btn(kind, 'w coast-basket'), $('.coast-grid', w.el));
      const count = el('<b>0</b>', basket);
      tap(basket, () => {
        const current = catchList[next];
        if (!current) return;
        if (current[2] !== i) {
          status.innerHTML = zh('再看一看牠應該放在哪個籃子。');
          return;
        }
        count.textContent = ++counts[i];
        next++;
        SND.ok();
        draw();
      });
      return basket;
    });
    function draw() {
      const current = catchList[next];
      item.innerHTML = current ? `<span aria-hidden="true">${current[1]}</span> ${zh(current[0])}` : zh('每個籃子都分好了！');
      status.innerHTML = zh(`已分類 ${next} / ${catchList.length}`);
      chill.disabled = !!current;
      baskets.forEach(b => { b.disabled = !current; });
    }
    tap(chill, () => {
      chill.disabled = true;
      SND.ok();
      status.innerHTML = zh('分好的漁獲都送進冷藏室了！');
    });
    draw();
  }

  function repair() {
    const patches = ['圓形', '三角形', '方形'];
    const shapes = ['●', '▲', '■'];
    const holes = shuf([0, 1, 2]);
    let fixed = 0;
    const w = win({ t: '漁船修理', cls: 'coast', h: 464, html: `
      <p>${zh('選一塊形狀相同的木板，補好船身的缺口。')}</p>
      <div class="coast-hull"><span role="img"></span></div><div class="row c coast-patches"></div>
      <p class="coast-status" role="status"></p>` });
    TownResidents.greet(w.el,'bank');
    const hole = $('.coast-hull span', w.el);
    const status = $('.coast-status', w.el);
    const controls = patches.map((label, i) => {
      const b = el(btn(shapes[i] + ' ' + label, 'w'), $('.coast-patches', w.el));
      tap(b, () => {
        if (fixed === holes.length) return;
        if (holes[fixed] !== i) { status.innerHTML = zh('形狀對不上，再選一塊。'); return; }
        fixed++;
        SND.ok();
        draw();
      });
      return b;
    });
    function draw() {
      const done = fixed === holes.length;
      const i = holes[fixed];
      hole.textContent = done ? '✓' : shapes[i];
      hole.setAttribute('aria-label', done ? '船身已補好' : patches[i] + '缺口');
      status.innerHTML = zh(done ? '船身的缺口都補好了！' : `已補好 ${fixed} / ${holes.length}`);
      controls.forEach(b => { b.disabled = done; });
    }
    draw();
  }

  function lighthouse() {
    let lit = false;
    const w = win({ t: '燈塔', cls: 'coast', h: 468, html: `
      <p>${zh('夜裡的船看不清岸邊，打開燈塔的燈，讓船知道海岸在哪裡。')}</p>
      <div class="coast-night" aria-hidden="true"><span>⛵</span><i></i></div>
      <div class="row c">${btn('燈塔照明', 'g beacon')}</div>
      <p class="coast-status" role="status"></p>` });
    const button = $('.beacon', w.el);
    function draw() {
      button.setAttribute('aria-pressed', lit);
      $('.coast-night', w.el).classList.toggle('lit', lit);
      $('.coast-status', w.el).innerHTML = zh(lit ? '燈亮了，船上看得到岸邊的燈塔。' : '夜色很深，海岸只剩下影子。');
    }
    tap(button, () => { lit = !lit; SND.pop(); draw(); });
    draw();
  }

  function bankPractice() {
    let goal = 30, saved = 0;
    const budget = 60;
    const w = win({ t: '銀行', cls: 'coast', h: 525, html: `
      <p>${zh('用練習的 60 元來存錢。先選一個存錢目標。')}</p>
      <div class="row c coast-goals"></div>
      <div class="coast-card"><div class="coast-balances"></div>
      <progress aria-label="存錢目標" value="0" max="30"></progress></div>
      <div class="row c">${btn('存入 10 元', 'g deposit')}${btn('領出 10 元', 'w withdraw')}</div>
      <p class="coast-status" role="status"></p>` });
    const goals = [20, 30, 50].map(amount => {
      const b = el(btn(amount + ' 元', 'w'), $('.coast-goals', w.el));
      tap(b, () => { goal = amount; draw(); });
      return [amount, b];
    });
    const deposit = $('.deposit', w.el), withdraw = $('.withdraw', w.el);
    const bar = $('progress', w.el);
    function draw() {
      goals.forEach(([amount, b]) => b.setAttribute('aria-pressed', amount === goal));
      $('.coast-balances', w.el).innerHTML = zh(`錢包 ${budget - saved} 元　銀行存款 ${saved} 元`);
      bar.max = goal;
      bar.value = saved;
      deposit.disabled = saved === budget;
      withdraw.disabled = saved === 0;
      $('.coast-status', w.el).innerHTML = zh(saved >= goal ? '達成存錢目標了！' : `離目標還差 ${goal - saved} 元。`);
    }
    tap(deposit, () => { if (saved < budget) { saved += 10; SND.pop(); draw(); } });
    tap(withdraw, () => { if (saved > 0) { saved -= 10; SND.pop(); draw(); } });
    draw();
  }

  function seesaw() {
    let left = 1;
    const right = 3;
    const w = win({ t: '珊瑚遊戲場', cls: 'coast', h: 485, html: `
      <p>${zh('移動橘白鰻，讓兩隻花園鰻坐的地方離中間一樣遠。')}</p>
      <div class="coast-seesaw" aria-hidden="true">
        <div><i></i><span class="coast-eel coast-orange"></span><span class="coast-eel coast-spotted"></span></div>
      </div>
      <p class="coast-status" role="status"></p>
      <div class="row c">${btn('往外移', 'w farther')}${btn('往裡移', 'w nearer')}</div>` });
    TownResidents.greet(w.el,'bay');
    const beam = $('.coast-seesaw > div', w.el);
    const orange = $('.coast-orange', w.el), spotted = $('.coast-spotted', w.el);
    const farther = $('.farther', w.el), nearer = $('.nearer', w.el);
    function draw() {
      orange.style.left = `${50 - left * 10}%`;
      spotted.style.left = `${50 + right * 10}%`;
      beam.style.transform = `rotate(${(right - left) * 5}deg)`;
      farther.disabled = left === 4;
      nearer.disabled = left === 1;
      $('.coast-status', w.el).innerHTML = zh(left === right ? '兩邊一樣高，蹺蹺板平衡了！' : left > right ? '橘白鰻這邊比較低。' : '黑斑鰻這邊比較低。');
    }
    tap(farther, () => { if (left < 4) { left++; draw(); if (left === right) SND.ok(); } });
    tap(nearer, () => { if (left > 1) { left--; draw(); if (left === right) SND.ok(); } });
    draw();
  }

  TownFacilities.register('port', harbor);
  TownFacilities.register('bank', bankPractice);
  TownFacilities.register('bay', seesaw);
})();
