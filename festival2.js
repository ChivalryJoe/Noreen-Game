'use strict';
/* ===== 節慶活動(C 階段,計畫書第 41 項)=====
   活動期:節日前 3 天到當天;家裡(主畫面)自動換節慶佈置;三個小任務(聽由來故事、做節慶料理、穿節慶服裝)完成得徽章與限定裝飾。
   錯過的節慶,可以在書櫃的「節慶書」按「補做」拿徽章;限定裝飾只有活動期做完才拿得到(明年還有機會)。
   原本 9 個節慶的資料在 festival.js;新增的台灣傳統 6 個與日本 7 個、農曆資料到內容擴充階段(D)再加。 */
// 每個節慶:節慶料理(做這幾道其中一道就算;空的=做任何一道料理都算)、節慶服裝(穿這幾件其中一件就算;空的=穿任何一件)
const FEST_X = {
  newyear: { dish: ['小蛋糕', '雞蛋糕'], wear: ['聖誕帽', '領結', '蝴蝶結', '皇冠'] },
  cny: { dish: ['年糕'], wear: ['紅領巾', '粉紅圍巾', '披風', '蝴蝶結'] },
  peace: { dish: [], wear: [] },
  children: { dish: ['小蛋糕', '冰淇淋', '孔雀餅乾'], wear: ['棒球帽', '愛心髮箍', '蝴蝶髮夾', '小丑鼻', '兔耳朵', '貓耳朵'] },
  qingming: { dish: ['草仔粿', '桂花糕'], wear: ['草帽', '花環', '花冠'] },
  labor: { dish: [], wear: ['安全帽', '圍裙', '廚師帽'] },
  dragon: { dish: ['野薑花粽'], wear: ['頭巾', '水手帽', '救生衣'] },
  moon: { dish: ['柚子茶', '太陽餅', '蜜柑汁'], wear: ['兔耳朵', '皇冠', '珍珠項鍊'] },
  national: { dish: [], wear: ['紅領巾', '愛心項鍊', '金牌'] }
};
const fx = () => (S.fest2 = S.fest2 || { rec: {}, deco: [] });
function festYear(date) { return String(date.getFullYear()); }
// 現在在活動期的節慶(今天起 3 天內到的節日,或今天就是節日):[{f, day, k, date}]
function festActive() {
  const out = [], b = new Date(gNow());
  for (let k = 0; k <= 3; k++) {
    const d = new Date(b.getFullYear(), b.getMonth(), b.getDate() + k, 12);
    festivalsToday(d).forEach(x => { if (!out.some(o => o.f.id === x.f.id)) out.push({ f: x.f, day: x.day, k, date: d }); });
  }
  return out;
}
const festRec = (id, y) => { const r = (fx().rec[id] = fx().rec[id] || { y: {}, catch: 0 }); return (r.y[y] = r.y[y] || { story: 0, dish: 0, wear: 0, badge: 0, deco: 0 }); };
const festTarget = id => FEST_X[id] || { dish: [], wear: [] };
// 完成三項:得徽章,活動期內另外得限定裝飾
function festCheckDone(f, y, inPeriod) {
  const r = festRec(f.id, y); if (r.badge || !(r.story && r.dish && r.wear)) return;
  r.badge = 1; if (inPeriod && !fx().deco.includes(f.id)) { fx().deco.push(f.id); r.deco = 1; }
  festDecoSync(); save(); SND.ok();
  if (['newyear', 'cny'].includes(f.id) && typeof grantPattern === 'function') { const gp = grantPattern(); if (gp) setTimeout(() => toast('🧶 冬天節慶的獎勵:編織圖樣「' + gp.n + '」', 3600), 3000); }   // 冬季節慶:給一張毛線編織圖樣
  setTimeout(() => { toast('🏅 ' + f.n + '徽章!' + (r.deco ? '還有限定裝飾' : ''), 3400); say(f.n + '的三件事都做完了,得到徽章!' + (r.deco ? '還有限定的佈置,到我的家找找看' : ''), 'guide'); }, 600);
}
// 節慶擺設用同一個小木座。圖形座標以 180 × 128 計，家裡、收藏和佈置抽屜共用。
function festArt(id) {
  const red = '#e74b38', gold = '#ffcb53', green = '#589151', cream = '#fff8df', ink = '#523827';
  const path = (d, fill = 'none', stroke = ink, w = 2) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const oval = (x, y, a, b, color, stroke = ink) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${color}" stroke="${stroke}"/>`;
  const box = (x, y, w, h, c, r = 3) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const pic = (name, x, y, size) => `<image href="img/emo/${name}.webp" x="${x}" y="${y}" width="${size}" height="${size}"/>`;
  const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const radial = (x, y, n, art) => repeat(n, i => `<g transform="translate(${x} ${y}) rotate(${i * 360 / n})">${art}</g>`);
  const flower = (x, y, color) => radial(x, y, 12, oval(0, -9, 3.8, 7, color, '#a67f51')) + oval(x, y, 5, 5, gold);
  const vase = c => path('M36 89L22 45 M36 89L40 29 M36 89L57 49', 'none', green, 4) +
    flower(22, 45, c) + flower(55, 46, c) + flower(39, 26, c) +
    path('M20 64H56Q49 70 56 81Q61 93 48 101H28Q15 93 20 81Q27 70 20 64Z', '#78c5c0') +
    path('M23 76Q37 82 53 76', 'none', cream, 3);
  const flag = x => box(x, 15, 4, 85, '#d29c60') + oval(x + 2, 14, 4, 4, gold) +
    box(x + 4, 20, 66, 44, '#ed302d', 0) + box(x + 4, 20, 33, 22, '#152975', 0) +
    radial(x + 20.5, 31, 12, path('M-1.2 -5L0 -9L1.2 -5Z', 'white', 'none')) + oval(x + 20.5, 31, 4.5, 4.5, 'white', 'none');
  const lamp = (x, y) => box(x, y, 49, 42, '#ffe39a') + path(`M${x + 16} ${y}v42m17 0v-42`, 'none', '#c78248') +
    path(`M${x - 7} ${y + 3}q19 -7 31 -24q12 17 32 24q-31 9 -63 0Z`, red) + box(x - 6, y + 38, 61, 8, '#b33d2d');
  const spirit = (x, y, color) => path(`M${x + 10} ${y}l-6 30m17 -30l4 28m22 -28l-5 30m15 -30l5 28`, 'none', '#ab7138', 4) +
    `<g transform="translate(${x} ${y})">` + path('M0 0Q-5 -29 10 -25Q19 -14 46 -19C76 -25 75 9 52 10Q17 12 0 0Z', color) +
    path('M15 -12Q26 -6 47 -12', 'none', cream, 2) + path('M-4 -27L6 -34L15 -22L7 -24L3 -19Z', green) + '</g>';
  const tray = oval(90, 113, 86, 11, '#49331e42', 'none') + box(23, 100, 15, 17, '#995639') + box(142, 100, 15, 17, '#995639') +
    box(8, 91, 164, 18, '#b86a42', 7) + box(8, 86, 164, 15, '#ffcf85', 7) + path('M16 96H164', 'none', '#ffe6a8', 3);
  const set = (left, center, right) => pic(center, 47, 7, 90) + pic(left, 9, 47, 53) + pic(right, 116, 44, 56);
  const scenes = {
    newyear: () => pic('fireworks', 6, 2, 90) + pic('fireworks', 98, 12, 72) + box(54, 82, 72, 14, '#945236') +
      oval(90, 58, 35, 35, gold) + oval(90, 58, 30, 30, cream) + radial(90, 58, 12, path('M0 -27V-23')) +
      path('M85 36L90 58V32', 'none', ink, 4) + oval(90, 58, 3, 3, red),
    cny: () => set('redenvelope', 'redlantern', 'firecracker'),
    peace: () => vase(cream) + pic('dove', 73, 15, 80) + pic('candle', 122, 50, 53),
    children: () => set('gift', 'teddy', 'balloon'),
    qingming: () => vase(cream) + pic('pineapple', 102, 13, 80) + pic('apple', 112, 57, 43) + pic('popiah', 55, 39, 65),
    labor: () => pic('toolbox', 8, 21, 76) + pic('hammer', 18, 45, 60) +
      path('M80 80Q80 34 117 34T155 80Z', gold) + box(112, 31, 11, 38, '#ffe983') + box(73, 76, 91, 13, gold, 6) + pic('gloves', 65, 52, 49),
    dragon: () => pic('herb', 10, 8, 87) + pic('herb', 53, 5, 75) +
      [65, 116].map((x, i) => `<g transform="translate(${x} ${i ? 4 : 0})">` +
        path('M-28 87L1 37Q5 32 9 38L31 83Q28 95 -25 92Z', '#79a446') +
        path('M-22 85L5 41L0 90L21 77', 'none', '#466c36', 3) + path('M-16 63L24 70M16 54L-21 74', 'none', '#ffe4a3', 4) + '</g>').join(''),
    moon: () => pic('fullmoon', 51, 2, 77) + path('M28 56Q34 34 43 46Q50 56 59 63C86 110 0 110 17 70Z', '#bfd459') +
      path('M39 45Q18 46 17 30Q35 28 39 45Z', green) + pic('mooncake', 95, 34, 65) + pic('mooncake', 67, 54, 49),
    national: () => pic('fireworks', 76, 3, 94) + flag(18) + flag(91),
    yuanxiao: () => path('M30 91V14H150V91M35 14V40M144 14V40', 'none', '#874724', 4) +
      pic('redlantern', 9, 27, 50) + pic('redlantern', 120, 27, 50) + pic('tangyuan', 48, 22, 85),
    qixi: () => set('thread', 'oilrice', 'needle'),
    zhongyuan: () => lamp(65, 37) + lamp(14, 52) + lamp(117, 52) +
      path('M17 97q12 -7 24 0t24 0t24 0t24 0t24 0t24 0', 'none', '#409da8', 5),
    chongyang: () => vase(gold) + pic('chongyang', 70, 10, 93),
    dongzhi: () => pic('redwhitetangyuan', 30, 0, 107) + pic('gingertea', 114, 43, 59),
    weiya: () => set('ticket', 'guabao', 'redenvelope'),
    jp_shogatsu: () => set('kadomatsu', 'osechi', 'kadomatsu'),
    jp_hina: () => box(26, 16, 128, 79, '#ffdf86') + path('M58 16V90M122 16V90', 'none', '#c98e44') + set('hishimochi', 'dolls', 'hishimochi'),
    jp_tango: () => pic('koinobori', 24, 0, 105) + pic('kashiwa', 108, 40, 60),
    jp_tanabata: () => pic('bamboodeco', 22, 0, 104) + pic('sudachi', 99, 37, 66),
    jp_obon: () => pic('redlantern', 57, 2, 68) + spirit(15, 68, green) + spirit(94, 68, '#885392'),
    jp_753: () => set('chitose', 'kimono', 'chitose'),
    jp_tsukimi: () => pic('fullmoon', 22, 5, 72) + pic('riceear', 10, 38, 60) + pic('tsukimi', 69, 9, 90)
  };
  return `<svg viewBox="0 0 180 128" width="100%" height="100%" aria-hidden="true" style="display:block;pointer-events:none" stroke="${ink}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${tray}${scenes[id]()}</svg>`;
}
function festMini(id) {
  return `<span style="display:inline-block;width:1.4em;height:1em;vertical-align:middle">${festArt(id)}</span>`;
}
function festDecoSync() { fx().deco.forEach(id => { const f = FESTIVALS.find(x => x.id === id); if (f && !DECOR.some(d => d.id === 'fd_' + id)) DECOR.push({ id: 'fd_' + id, art: festMini(id), n: f.n + '限定', w: 'in', k: '這是' + f.n + '才拿得到的限定佈置!' }); }); }
const _pd3 = placeDecor; placeDecor = function (sc, room, edit) { festDecoSync(); return _pd3(sc, room, edit); };
// 任務偵測:做料理、穿衣服(每次回主畫面也檢查一次)
function festNote(kind, name) {
  const cur = festActive().map(a => ({ f: a.f, y: festYear(a.date), per: 1 })), me = new Date(gNow()).getFullYear();
  Object.keys(fx().rec).forEach(id => { const r = fx().rec[id]; if (r.catch) { const f = FESTIVALS.find(x => x.id === id); if (f && !cur.some(c => c.f.id === id)) cur.push({ f, y: String(me), per: 0 }); } });   // 補做中的
  cur.forEach(c => {
    const T = festTarget(c.f.id), r = festRec(c.f.id, c.y);
    if (kind === 'dish' && !r.dish && (!T.dish.length || T.dish.includes(name))) { r.dish = 1; toast('🍳 ' + c.f.n + ':節慶料理完成!'); }
    if (kind === 'wear' && !r.wear) { const worn = Object.values(S.eels).some(e => outfitList(e.outfit).some(n => !T.wear.length || T.wear.includes(n))); if (worn) { r.wear = 1; toast('👗 ' + c.f.n + ':節慶服裝完成!'); } }
    festCheckDone(c.f, c.y, c.per);
  });
  save();
}
const _cres = cookResult; cookResult = function (R, n, grade, cb) { festNote('dish', R.n); return _cres(R, n, grade, cb); };

/* ---------- 節慶頁:三個小任務 ---------- */
function festTasks(f, opt = {}) {
  const act = festActive().find(a => a.f.id === f.id), per = !!act, date = act ? act.date : new Date(gNow()), y = festYear(date), T = festTarget(f.id), r = festRec(f.id, y), day = act && act.day;
  if (!per && !fx().rec[f.id].catch) { fx().rec[f.id].catch = 1; save(); }   // 補做:從現在起做的料理和穿的衣服都算
  festNote('wear');
  const tx = festText(f, day), left = act ? act.k : -1;
  const row = (ok, ic, t, sub, btnHtml) => `<div class="row" style="gap:10px;${ok ? 'background:#e6f7e0' : ''}"><span style="font-size:40px">${ok ? '✅' : ic}</span><div style="flex:1;min-width:0">${zh(t)}<br><small style="color:#8a6a2a">${zh(sub)}</small></div>${btnHtml}</div>`;
  const o = overlay(f.e + ' ' + f.n + '活動', '<div id="ft"></div>');
  function draw() {
    const rr = festRec(f.id, y);
    o.querySelector('#ft').innerHTML = `<div class="row" style="background:#ffe0ec;display:block">${zh(f.when)} ${per ? zh(left === 0 ? '(就是今天!)' : '(還有 ' + left + ' 天)') : zh('(這次已經錯過了,可以補做拿徽章,限定裝飾要等明年活動期)')}</div>` +
      row(rr.story, '📖', '聽由來故事', '知道這個節日怎麼來的', `<button class="btn" id="ft1">${zh('聽故事')}</button>`) +
      row(rr.dish, '🍳', '做節慶料理', T.dish.length ? '做 ' + T.dish.join('、') + ' 其中一道' : '做一道你喜歡的料理', `<button class="btn" id="ft2">${zh('去做料理')}</button>`) +
      row(rr.wear, '👗', '穿節慶服裝', T.wear.length ? '穿上 ' + T.wear.join('、') + ' 其中一件' : '穿上任何一件衣服', `<button class="btn" id="ft3">${zh('去換裝')}</button>`) +
      `<div class="row" style="${rr.badge ? 'background:#fff3c4' : ''}"><span style="font-size:40px">${rr.badge ? '🏅' : '⬜'}</span><div>${zh(rr.badge ? f.n + '徽章拿到了!' : '三件事都做完,就能得到徽章')}${rr.deco ? '<br><small>' + zh('另外得到限定裝飾') + festMini(f.id) + '</small>' : ''}</div></div>`;
    o.querySelector('#ft1').onclick = () => { const x = festRec(f.id, y); say(tx.intro + tx.how, 'guide'); if (!x.story) { x.story = 1; festCheckDone(f, y, per); save(); setTimeout(draw, 200); } };
    o.querySelector('#ft2').onclick = () => { o.remove(); cookMenu(); };
    o.querySelector('#ft3').onclick = () => { o.remove(); outfitMenu(() => home()); };
  }
  draw(); return o;
}

/* ---------- 主畫面:節慶佈置+「節慶」按鈕;書櫃的節慶書 ---------- */
const _uh = upgradeHome;
upgradeHome = function (sc) {
  _uh(sc); festNote('wear');
  let lastDay;
  sc.refreshFestival = () => {
    const day = dateKey(new Date(gNow()));
    if (day === lastDay) return;
    lastDay = day;
    sc.querySelectorAll('.fest-home').forEach(el => el.remove());
    const active = festActive();
    if (!active.length) return;
    // 自動佈置只畫在沙地上，不寫進玩家的房間清單。遇到同日節慶時分層擺放。
    const n = active.length;
    const layout = n === 1 ? [[49, 398, 226]] : [[110, 333, 173], [14, 445, 185]];
    const size = Math.min(142, 350 / Math.ceil(n / 2));
    active.forEach(({ f }, i) => {
      const [x, y, w] = n <= 2 ? layout[i] : [12 + i % 2 * 146, 316 + Math.floor(i / 2) * size * .76, size];
      const el = document.createElement('div');
      el.className = 'fest-home'; el.dataset.festival = f.id;
      el.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${w * 128 / 180}px;pointer-events:none;z-index:1;filter:drop-shadow(0 4px 3px #4d321738)`;
      el.innerHTML = festArt(f.id); sc.appendChild(el);
    });
    const x = active[0];
    const buttons = document.createElement('div');
    buttons.className = 'fest-home';
    buttons.style.cssText = 'position:absolute;left:270px;top:12px;display:flex;gap:10px;z-index:2';
    sc.appendChild(buttons);
    for (const { f, k } of n > 2 ? [x] : active) {
      const b = btn(n > 2 ? '🎉 節慶書' : '🎉 ' + f.n + (k ? ' ' + k + '天' : ' 今天'), 0, 0, n > 2 ? festBook : () => festTasks(f), 'ok');
      b.style.position = 'static'; b.style.fontSize = '16px'; b.style.padding = '0 8px'; put(buttons, b);
    }
    if (!fx().seen) fx().seen = {};
    const sk = x.f.id + festYear(x.date);
    if (!fx().seen[sk]) {
      fx().seen[sk] = 1; save();
      setTimeout(() => { if (buttons.isConnected) toast('🎉 ' + x.f.n + '快到了!點「節慶」按鈕看三個小任務', 3600); }, 1500);
    }
  };
};
function festBook() {
  const o = overlay('節慶書', '<div id="fb"></div>');
  const me = String(new Date(gNow()).getFullYear());
  const draw = () => {
    const act = festActive().map(a => a.f.id);
    o.querySelector('#fb').innerHTML = `<div class="row" style="font-size:20px;display:block;background:#fff7d6">${zh('活動期有三個小任務,做完得徽章和限定裝飾。錯過了也能補做拿徽章(限定裝飾要等明年)。')}</div>` + FESTIVALS.map(f => {
      const R = (fx().rec[f.id] || { y: {} }), ys = Object.keys(R.y), got = ys.filter(y => R.y[y].badge).length, cur = R.y[me] || {};
      return `<div class="row" data-f="${f.id}" style="gap:10px;cursor:pointer${act.includes(f.id) ? ';background:#ffe9a0' : ''}"><span style="font-size:44px">${f.e}</span><div style="flex:1;min-width:0">${zh(f.n)} ${act.includes(f.id) ? '<small style="color:#e5473f">' + zh('活動中') + '</small>' : ''}<br><small style="color:#8a6a2a">${zh(f.when)}</small></div><div style="font-size:26px;text-align:right">${cur.story ? '📖' : '▫️'}${cur.dish ? '🍳' : '▫️'}${cur.wear ? '👗' : '▫️'}<br>${got ? '🏅 x' + got : ''}${fx().deco.includes(f.id) ? ' ' + festMini(f.id) : ''}</div></div>`;
    }).join('');
    o.querySelectorAll('[data-f]').forEach(r => r.onclick = () => { SND.pop(); festTasks(FESTIVALS.find(x => x.id === r.dataset.f)); });
  };
  draw();
}
