'use strict';
/* ===== 節慶活動(C 階段,計畫書第 41 項)=====
   活動期:節日前 3 天到當天;家裡(主畫面)自動換節慶佈置;三個小任務(聽由來故事、做節慶料理、穿節慶服裝)完成得徽章與限定裝飾。
   錯過的節慶,可以在書櫃的「節慶書」按「補做」拿徽章;限定裝飾只有活動期做完才拿得到(明年還有機會)。
   原本 9 個節慶的資料在 festival.js;新增的台灣傳統 6 個與日本 7 個、農曆資料到內容擴充階段(D)再加。 */
// 每個節慶:節慶料理(做這幾道其中一道就算;空的=做任何一道料理都算)、節慶服裝(穿這幾件其中一件就算;空的=穿任何一件)、佈置用的表情符號
const FEST_X = {
  newyear: { dish: ['小蛋糕', '雞蛋糕'], wear: ['聖誕帽', '領結', '蝴蝶結', '皇冠'], deco: ['🎆', '🎉', '🥳', '🎊'] },
  cny: { dish: ['年糕'], wear: ['紅領巾', '粉紅圍巾', '披風', '蝴蝶結'], deco: ['🏮', '🧧', '🏮', '🧨'] },
  peace: { dish: [], wear: [], deco: ['🕊️', '🌿', '🕊️', '☮️'] },
  children: { dish: ['小蛋糕', '冰淇淋', '孔雀餅乾'], wear: ['棒球帽', '愛心髮箍', '蝴蝶髮夾', '小丑鼻', '兔耳朵', '貓耳朵'], deco: ['🎈', '🎠', '🎈', '🧸'] },
  qingming: { dish: ['草仔粿', '桂花糕'], wear: ['草帽', '花環', '花冠'], deco: ['🌿', '🌸', '🌿', '🌼'] },
  labor: { dish: [], wear: ['安全帽', '圍裙', '廚師帽'], deco: ['🛠️', '👷', '🛠️', '🌟'] },
  dragon: { dish: ['野薑花粽'], wear: ['頭巾', '水手帽', '救生衣'], deco: ['🐲', '🌿', '🥟', '🛶'] },
  moon: { dish: ['柚子茶', '太陽餅', '蜜柑汁'], wear: ['兔耳朵', '皇冠', '珍珠項鍊'], deco: ['🌕', '🏮', '🐇', '🌕'] },
  national: { dish: [], wear: ['紅領巾', '愛心項鍊', '金牌'], deco: ['🎇', '🎌', '🎇', '🎆'] }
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
const festTarget = id => FEST_X[id] || { dish: [], wear: [], deco: ['🎉'] };
// 完成三項:得徽章,活動期內另外得限定裝飾
function festCheckDone(f, y, inPeriod) {
  const r = festRec(f.id, y); if (r.badge || !(r.story && r.dish && r.wear)) return;
  r.badge = 1; if (inPeriod && !fx().deco.includes(f.id)) { fx().deco.push(f.id); r.deco = 1; }
  festDecoSync(); save(); SND.ok();
  if (['newyear', 'cny'].includes(f.id) && typeof grantPattern === 'function') { const gp = grantPattern(); if (gp) setTimeout(() => toast('🧶 冬天節慶的獎勵:編織圖樣「' + gp.n + '」', 3600), 3000); }   // 冬季節慶:給一張毛線編織圖樣
  setTimeout(() => { toast('🏅 ' + f.n + '徽章!' + (r.deco ? '還有限定裝飾' : ''), 3400); say(f.n + '的三件事都做完了,得到徽章!' + (r.deco ? '還有限定的佈置,到我的家找找看' : ''), 'guide'); }, 600);
}
function festDecoSync() { fx().deco.forEach(id => { const f = FESTIVALS.find(x => x.id === id); if (f && !DECOR.some(d => d.id === 'fd_' + id)) DECOR.push({ id: 'fd_' + id, ic: f.e, n: f.n + '限定', w: 'in', k: '這是' + f.n + '才拿得到的限定佈置!' }); }); }
const _pd3 = placeDecor; placeDecor = function (sc, room, edit) { festDecoSync(); return _pd3(sc, room, edit); };
// 任務偵測:做料理、穿衣服(每次回主畫面也檢查一次)
function festNote(kind, name) {
  const cur = festActive().map(a => ({ f: a.f, y: festYear(a.date), per: 1 })), me = new Date(gNow()).getFullYear();
  Object.keys(fx().rec).forEach(id => { const r = fx().rec[id]; if (r.catch) { const f = FESTIVALS.find(x => x.id === id); if (f && !cur.some(c => c.f.id === id)) cur.push({ f, y: String(me), per: 0 }); } });   // 補做中的
  cur.forEach(c => {
    const T = festTarget(c.f.id), r = festRec(c.f.id, c.y);
    if (kind === 'dish' && !r.dish && (!T.dish.length || T.dish.includes(name))) { r.dish = 1; toast('🍳 ' + c.f.n + ':節慶料理完成!'); }
    if (kind === 'wear' && !r.wear) { const worn = Object.values(S.eels).some(e => outfitList(e.outfit).some(n => !T.wear.length || T.wear.includes(n))); if (worn && outfitList(S.eels[S.active].outfit).length) { r.wear = 1; toast('👗 ' + c.f.n + ':節慶服裝完成!'); } }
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
      `<div class="row" style="${rr.badge ? 'background:#fff3c4' : ''}"><span style="font-size:40px">${rr.badge ? '🏅' : '⬜'}</span><div>${zh(rr.badge ? f.n + '徽章拿到了!' : '三件事都做完,就能得到徽章')}${rr.deco ? '<br><small>' + zh('另外得到限定裝飾「' + f.e + '」') + '</small>' : ''}</div></div>`;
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
  const a = festActive(); if (!a.length) return;
  const x = a[0], T = festTarget(x.f.id), g = document.createElement('div');
  g.style.cssText = 'position:absolute;left:130px;top:150px;width:520px;height:70px;pointer-events:none;z-index:2';
  g.innerHTML = `<style>@keyframes fsw{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}</style><div style="position:absolute;left:0;top:6px;width:520px;height:3px;background:rgba(120,80,40,.6);border-radius:2px"></div>` + T.deco.map((e, i) => `<div style="position:absolute;left:${10 + i * 130}px;top:8px;font-size:52px;transform-origin:50% 0;animation:fsw ${2 + i * .3}s ease-in-out infinite">${e}</div>`).join('');
  sc.appendChild(g);
  const b = btn('🎉 ' + x.f.n + (x.k ? ' ' + x.k + '天' : ' 今天'), 222, 62, () => festTasks(x.f), 'ok'); b.style.fontSize = '16px'; b.style.padding = '0 8px'; put(sc, b);
  if (!fx().seen) fx().seen = {};
  const sk = x.f.id + festYear(x.date); if (!fx().seen[sk]) { fx().seen[sk] = 1; save(); setTimeout(() => { toast('🎉 ' + x.f.n + '快到了!點「節慶」按鈕看三個小任務', 3600); }, 1500); }
};
function festBook() {
  const o = overlay('節慶書', '<div id="fb"></div>');
  const me = String(new Date(gNow()).getFullYear());
  const draw = () => {
    const act = festActive().map(a => a.f.id);
    o.querySelector('#fb').innerHTML = `<div class="row" style="font-size:20px;display:block;background:#fff7d6">${zh('活動期有三個小任務,做完得徽章和限定裝飾。錯過了也能補做拿徽章(限定裝飾要等明年)。')}</div>` + FESTIVALS.map(f => {
      const R = (fx().rec[f.id] || { y: {} }), ys = Object.keys(R.y), got = ys.filter(y => R.y[y].badge).length, cur = R.y[me] || {};
      return `<div class="row" data-f="${f.id}" style="gap:10px;cursor:pointer${act.includes(f.id) ? ';background:#ffe9a0' : ''}"><span style="font-size:44px">${f.e}</span><div style="flex:1;min-width:0">${zh(f.n)} ${act.includes(f.id) ? '<small style="color:#e5473f">' + zh('活動中') + '</small>' : ''}<br><small style="color:#8a6a2a">${zh(f.when)}</small></div><div style="font-size:26px;text-align:right">${cur.story ? '📖' : '▫️'}${cur.dish ? '🍳' : '▫️'}${cur.wear ? '👗' : '▫️'}<br>${got ? '🏅 x' + got : ''}${fx().deco.includes(f.id) ? ' ' + f.e : ''}</div></div>`;
    }).join('');
    o.querySelectorAll('[data-f]').forEach(r => r.onclick = () => { SND.pop(); festTasks(FESTIVALS.find(x => x.id === r.dataset.f)); });
  };
  draw();
}
