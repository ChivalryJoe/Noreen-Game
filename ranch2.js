'use strict';
/* ===== 快樂牧場改版(C 階段):真的動物、欄舍、拖飼料、清欄舍、摸摸刷毛、親密度、知識、產出、繁殖與孵蛋 =====
   動物:雞、鴨、火雞、豬、乳牛、肉牛、綿羊、乳山羊(馬當風景)。欄舍:雞舍、鴨池、豬圈、牛棚、羊圈。
   時間都用 gd()(遊戲內的「天」,有防調時間保護)。圖先用表情符號,之後有圖再換。 */
const PENS = {
  coop: { n: '雞舍', base: 8, em: '🐔', feed: '玉米 小米 稻米 小麥', eat: '雞和火雞吃玉米粒和穀物,也會啄蟲子和小石頭' },
  duck: { n: '鴨池', base: 6, em: '🦆', feed: '稻米 小魚 空心菜', eat: '鴨子吃稻穀、小魚小蝦和水草' },
  pig: { n: '豬圈', base: 4, em: '🐖', feed: '地瓜 芋頭 高麗菜 野菜', eat: '豬什麼都吃,愛吃地瓜、芋頭和蔬菜' },
  barn: { n: '牛棚', base: 4, em: '🐄', feed: '青草 玉米', eat: '牛是草食動物,主要吃牧草' },
  sheep: { n: '羊圈', base: 6, em: '🐑', feed: '青草', eat: '綿羊和山羊是草食動物,吃牧草' }
};
const PEN_UP = [50, 80, 120];   // 擴充欄舍:每次多 2 個空位,最多 3 次
// mature:長大要幾天;egg/gest:真實孵化/懷孕天數與遊戲裡實際等的天數;meat:長大可送市場換的肉
const SPS = {
  chicken: { n: '雞', pen: 'coop', em: '🐔', baby: '🐤', mature: 1, price: 15, cry: '咯咯咯', egg: { item: '雞蛋', real: 21, game: 1 },
    sex: '公雞的雞冠大又紅,會在清晨啼叫;母雞的雞冠小,會下蛋。',
    know: ['雞是從野生的紅原雞馴化來的,人類養雞已經好幾千年了。', '母雞大約一天下一顆蛋,下蛋前後會咯咯叫。', '雞沒有牙齒,會吞下小石頭,在胃裡幫忙磨碎食物。'] },
  duck: { n: '鴨', pen: 'duck', em: '🦆', baby: '🐥', mature: 1, price: 18, cry: '嘎嘎嘎', egg: { item: '鴨蛋', real: 28, game: 1 },
    sex: '母鴨嘎嘎叫得又大聲又清楚,公鴨的聲音比較沙啞小聲。',
    know: ['鴨子的羽毛上有油脂,所以在水裡不會濕透。', '鴨掌中間有蹼,像划船的槳,游起泳來又快又穩。', '有些農夫會讓鴨子在稻田裡吃小蟲和雜草,這叫鴨稻共作。'] },
  turkey: { n: '火雞', pen: 'coop', em: '🦃', baby: '🐤', mature: 1, price: 30, cry: '咯咯咯咯', egg: { item: '火雞蛋', real: 28, game: 1, hatchOnly: 1 }, meat: ['火雞肉', 2], gap: 3,
    sex: '公火雞會開屏,脖子上有紅色的垂肉;母火雞體型比較小,羽毛顏色比較素。',
    know: ['火雞原本生活在北美洲,是大型的鳥類。', '公火雞求偶時會開屏,脖子上的垂肉顏色還會改變。', '母火雞一年大約只下幾十顆蛋,比母雞少很多,又大多留著孵小火雞,所以市面上很少看到火雞蛋。'] },
  pig: { n: '豬', pen: 'pig', em: '🐖', baby: '🐖', mature: 2, price: 35, cry: '哼哼', gest: { real: 114, game: 2, litter: 2 }, meat: ['豬肉', 3],
    sex: '小豬出生後其實就能由外生殖器辨別公母,只是體型較小,需要仔細觀察才分得出來。',
    know: ['豬很愛乾淨,會把睡覺和上廁所的地方分開。', '豬很少流汗,熱的時候會泡水或泡泥巴來降溫。', '豬的鼻子很靈,能聞出藏在泥土裡的食物。'] },
  dairy: { n: '乳牛', pen: 'barn', em: '🐄', baby: '🐄', mature: 3, price: 70, cry: '哞~', gest: { real: 280, game: 3, litter: 1 }, milk: '牛奶', brush: 1,
    sex: '長大的母牛有明顯的乳房,公牛的脖子和身體比較壯。',
    know: ['乳牛要先生了小牛,才會有牛奶。', '牛有四個胃室,吃進去的草會吐回嘴裡再嚼一次,這叫反芻。', '一頭泌乳期的乳牛一天大約可產出十幾到二十多公斤的牛奶,產量會依品種、季節與飼養管理而不同。'] },
  beef: { n: '肉牛', pen: 'barn', em: '🐂', baby: '🐄', mature: 3, price: 60, cry: '哞~', gest: { real: 280, game: 3, litter: 1 }, meat: ['牛肉', 3], brush: 1,
    sex: '公牛的脖子粗壯,身體比較壯;母牛的身體比較細長。',
    know: ['肉牛比乳牛壯,主要是為了提供牛肉。', '牛的眼睛長在頭的兩側,看得到身體四周很大的範圍。', '我們吃的牛肉來自農場動物,要珍惜食物,不要浪費。'] },
  sheep: { n: '綿羊', pen: 'sheep', em: '🐑', baby: '🐑', mature: 2, price: 50, cry: '咩~', gest: { real: 150, game: 2, litter: 1 }, wool: 1, brush: 1,
    sex: '公綿羊常常長著彎彎的大角,母綿羊的角比較小,有的沒有角。',
    know: ['產羊毛的是綿羊,羊毛通常一年剪一到兩次。', '剪羊毛就像剪頭髮,不會痛;不剪的話,羊毛會越長越厚,羊會很熱。', '羊毛可以織成毛衣、圍巾和毛帽,冬天穿起來很暖。'] },
  goat: { n: '乳山羊', pen: 'sheep', em: '🐐', baby: '🐐', mature: 2, price: 45, cry: '咩~', gest: { real: 150, game: 2, litter: 1 }, milk: '羊奶', brush: 1,
    sex: '多數品種的山羊無論公母都可能長角與下巴鬍鬚,通常公山羊的角較粗大、鬍鬚也較長。',
    know: ['產羊奶的多是山羊。', '羊奶的脂肪球比牛奶細小,較容易被人體消化吸收,但因含有特殊脂肪酸,風味與口感因人而異。', '台灣的乳羊主要有阿爾拜因、努比亞和撒能這幾個品種。'] }
};
const gd = () => dayNum(gDay());   // 整數的「第幾天」,方便加減
const LOVE_AT = [20, 50, 80], LOVE_NAME = ['認識', '朋友', '好朋友'];
Object.assign(ICON, { 鴨蛋: '🥚', 羊奶: '🥛', 豬肉: '🥩', 牛肉: '🥩' });
['鴨蛋', '羊奶'].forEach(k => { KIND[k] = 'animal'; });
Object.assign(SELL_NAME, { 雞蛋: 3, 鴨蛋: 4, 牛奶: 5, 羊奶: 6, 豬肉: 6, 牛肉: 8, 火雞肉: 6 });

/* ---------- 資料 ---------- */
function R2() {
  if (!S.ranch2) {
    const d = gd(); S.ranch2 = { animals: [], eggs: [], inc: [], up: {}, pd: {}, know: {}, nid: 1, tip: {} };
    for (let i = 0; i < 2; i++) S.ranch2.animals.push({ id: S.ranch2.nid++, sp: 'chicken', sx: 'f', born: d - 3, love: 0, cd: d, rev: 1 });
    S.inv['小米'] = (S.inv['小米'] || 0) + 3;
    if (S.ranch && S.ranch.plots) {   // 舊版牧場:長好的直接收成,還沒長好的把原本放進去的東西還給你
      let n = 0; S.ranch.plots.forEach(p => { if (p) { S.inv[p.k] = (S.inv[p.k] || 0) + (p.w >= 3 ? 3 : 1); n++; } }); S.ranch = null;
      if (n) setTimeout(() => toast('牧場改版了!舊牧場裡的 ' + n + ' 份東西已經放回背包', 3200), 800);
    }
    S.ranch2.fresh = 1; save();
  }
  return S.ranch2;
}
const penOf = a => SPS[a.sp].pen;
const isMature = a => gd() - a.born >= SPS[a.sp].mature;
const loveLv = a => LOVE_AT.filter(t => a.love >= t).length;
const capOf = p => PENS[p].base + 2 * (R2().up[p] || 0);
function usedOf(p) {
  const r = R2(); let n = r.animals.filter(a => penOf(a) === p).length;
  r.animals.forEach(a => { if (a.preg && penOf(a) === p) n += a.preg.n; });
  r.inc.forEach(c => { if (SPS[c.sp].pen === p) n++; });
  return n;
}
const sexTxt = a => a.rev ? (a.sx === 'm' ? '公' : '母') : '?';
const aName = a => SPS[a.sp].n + (a.rev ? (a.sx === 'm' ? '(公)' : '(母)') : '(?)');
function hearts3(a) { const l = loveLv(a); return [0, 1, 2].map(i => i < l ? '❤️' : '🤍').join(''); }

/* 每次進牧場先算一次:孵蛋、生寶寶、長大揭曉公母、太久沒照顧親密度慢慢下降(動物不會死) */
function ranchTick() {
  const r = R2(), d = gd(), msgs = [];
  r.inc = r.inc.filter(c => { if (c.due > d) return true; r.animals.push({ id: r.nid++, sp: c.sp, sx: Math.random() < .5 ? 'm' : 'f', born: d, love: 0, cd: d }); msgs.push('🐣 ' + SPS[c.sp].n + '寶寶孵出來了!'); return false; });
  r.animals.slice().forEach(a => {
    if (a.preg && a.preg.due <= d) { for (let i = 0; i < a.preg.n; i++) r.animals.push({ id: r.nid++, sp: a.sp, sx: Math.random() < .5 ? 'm' : 'f', born: d, love: 0, cd: d }); msgs.push('🍼 ' + SPS[a.sp].n + '寶寶出生了!'); a.preg = null; if (SPS[a.sp].milk) a.milk = 1; }
    if (isMature(a) && !a.rev) { a.rev = 1; msgs.push('🎉 ' + SPS[a.sp].n + '長大了,是' + sexTxt(a) + '的!' + SPS[a.sp].sex); }
    const gap = d - (a.cd == null ? d : a.cd) - 1;
    if (gap > 0) { a.love = Math.max(0, a.love - 3 * gap); a.cd = d - 1; }
  });
  save(); return msgs;
}
function loveAdd(a, n) {
  const was = loveLv(a); a.love = Math.min(100, a.love + n); a.cd = gd();
  const lv = loveLv(a), r = R2(); r.know[a.sp] = r.know[a.sp] || {};
  for (let i = was; i < lv; i++) if (!r.know[a.sp][i]) { r.know[a.sp][i] = 1; const t = SPS[a.sp].n + '和你成為' + LOVE_NAME[i] + '了!' + SPS[a.sp].know[i]; setTimeout(() => { toast('📖 ' + SPS[a.sp].n + '的小知識'); say(t, 'guide'); }, 600); }
}
const feedList = p => PENS[p].feed.split(' ');

/* ---------- 牧場總覽 ---------- */
function ranch2() {
  const e = S.eels[S.active], key = S.active === 'a' ? 'eelA' : 'eelB', msgs = (R2(), ranchTick());
  const r = R2(), d = gd();
  const sc = screen('bg-map', `<div class="say" style="left:20px;top:92px;font-size:22px;padding:0 16px;width:830px;box-sizing:border-box">${zh('點欄舍進去照顧動物。每天餵食、清欄舍、摸摸,牠們會越來越喜歡你!')}</div><div id="pens"></div>
    <div class="eelw wiggle" style="left:890px;top:614px;width:110px;height:154px;overflow:hidden">${eelSVG(S.active, e.outfit, 110)}</div>`);
  const box = sc.querySelector('#pens'), keys = Object.keys(PENS), X = [20, 340, 660], Y = [170, 390];
  box.innerHTML = keys.map((p, i) => {
    const as = r.animals.filter(a => penOf(a) === p), need = as.length && (((r.pd[p] || {}).fed !== d) || ((r.pd[p] || {}).clean !== d));
    const slots = Array.from({ length: capOf(p) }, (_, j) => as[j] ? (isMature(as[j]) ? SPS[as[j].sp].em : SPS[as[j].sp].baby) : '▫️').join('');
    return `<div class="pen" data-p="${p}" style="position:absolute;left:${X[i % 3]}px;top:${Y[Math.floor(i / 3)]}px;width:300px;height:190px;background:#fff8e0;border:5px solid #c8a24a;border-radius:20px;cursor:pointer;box-sizing:border-box;padding:8px 12px;text-align:center">
      <div style="font-size:30px">${PENS[p].em} ${zh(PENS[p].n)} ${need ? '<span style="color:#e5473f">❗</span>' : ''}</div><div style="font-size:30px;line-height:1.3;min-height:78px;word-break:break-all">${slots}</div><div style="font-size:20px;color:#8a6a2a">${as.length}/${capOf(p)} ${zh('隻')}</div></div>`;
  }).join('');
  box.onclick = ev => { const el = ev.target.closest('.pen'); if (el) { SND.pop(); penScene(el.dataset.p); } };
  put(sc, btn('🛒 小動物攤', 660, 400, () => animalStall(), 'ok', 300));
  put(sc, btn('🥚 孵蛋器', 660, 470, () => incubator(), '', 300));
  put(sc, btn('📖 牧場動物', 660, 540, () => ranchBook(), '', 300));
  backBtn(sc, () => home());
  say(msgs.length ? msgs.join(' ') : r.fresh ? '歡迎來到快樂牧場!送你兩隻母雞和一些小米,每天餵牠們吃東西吧' : '歡迎來到快樂牧場!', key);
  if (msgs.length) toast(msgs[0], 3000);
  if (r.fresh) { delete r.fresh; save(); }
}
ranch = function () { ranch2(); };
TOWN_FN.ranch = () => ranch2();

/* ---------- 欄舍裡面 ---------- */
function penScene(p) {
  const r = R2(), key = S.active === 'a' ? 'eelA' : 'eelB', P = PENS[p];
  const sc = screen('bg-map', `<div style="position:absolute;left:0;top:0;width:100%;height:100%;background:linear-gradient(#bfe6a0,#8cc66a 40%,#6aa84a)"></div>
    <div class="say" id="pmsg" style="left:20px;top:92px;font-size:22px;padding:0 16px;width:830px;box-sizing:border-box">${zh(P.n + ':' + P.eat)}</div><div id="field"></div>
    <div id="trough" style="position:absolute;left:400px;top:560px;width:230px;height:84px;border-radius:14px;background:#a8743c;border:5px solid #7a5028;color:#fff;font-size:24px;text-align:center;line-height:74px;box-sizing:border-box">${zh('🍽️ 飼料槽')}</div><div id="tray" style="position:absolute;left:20px;top:660px;width:980px;height:90px"></div><div id="nest"></div>`);
  const field = sc.querySelector('#field'), msg = t => { sc.querySelector('#pmsg').innerHTML = zh(t); say(t, key); };
  const pd = () => (r.pd[p] = r.pd[p] || {}), as = () => r.animals.filter(a => penOf(a) === p);
  let els = {};
  function nestHtml() {
    const n = r.eggs.filter(x => SPS[x.sp].pen === p).length, mk = as().filter(a => (SPS[a.sp].milk && a.milk && a.stock) || a.woolReady).length;
    return n + mk ? `<div style="position:absolute;left:40px;top:560px;font-size:46px;cursor:pointer;background:#fff8e0;border:4px solid #ffd54f;border-radius:16px;padding:4px 14px" id="nbtn">🧺 ${n + mk}</div>` : '';
  }
  function draw() {
    field.innerHTML = ''; els = {};
    as().forEach(a => {
      const S_ = SPS[a.sp], big = isMature(a), el = document.createElement('div');
      el.style.cssText = `position:absolute;left:${60 + Math.random() * 760}px;top:${230 + Math.random() * 270}px;font-size:${big ? 96 : 58}px;line-height:1;cursor:pointer;transition:left 3s linear,top 3s linear;text-align:center;user-select:none`;
      el.innerHTML = (big ? S_.em : S_.baby) + `<div style="font-size:22px;color:#fff;text-shadow:0 2px 0 #333">${a.rev ? (a.sx === 'm' ? '♂' : '♀') : '？'} ${hearts3(a)}</div>`;
      el.onclick = () => { tone(500 + a.id % 5 * 60, .12, 'triangle', .1); toast(S_.cry); animalCard(a, draw, msg); };
      field.appendChild(el); els[a.id] = el;
    });
    sc.querySelector('#nest').innerHTML = nestHtml(); const nb = sc.querySelector('#nbtn'); if (nb) nb.onclick = () => harvest(p, draw, msg);
    drawTray();
  }
  function drawTray() {
    const tray = sc.querySelector('#tray'), good = feedList(p).filter(k => (S.inv[k] || 0) > 0), bad = Object.keys(S.inv).filter(k => S.inv[k] > 0 && KIND[k] === 'plant' && !feedList(p).includes(k)).slice(0, 5);
    tray.innerHTML = (good.length + bad.length ? [...good, ...bad].map(k => `<div class="fd" data-k="${k}" style="display:inline-block;margin-right:10px;font-size:52px;cursor:grab;touch-action:none;background:#fff8e0;border-radius:16px;padding:0 12px;text-align:center;line-height:1.1">${ico(k)}<div style="font-size:18px">${zh(k)} x${S.inv[k]}</div></div>`).join('') : `<div class="say" style="position:static;font-size:22px;padding:0 16px">${zh('沒有飼料了!' + P.eat.split(',')[0] + '。到農場種一些吧')}</div>`);
    tray.querySelectorAll('.fd').forEach(f => f.onpointerdown = ev => dragGhost(ev, ico(f.dataset.k), el => {
      if (!el || !el.closest('#trough')) return;
      const k = f.dataset.k; if (!as().length) { msg('這裡還沒有動物'); return; }
      if (!feedList(p).includes(k)) { SND.soft(); f.classList.add('shake'); setTimeout(() => f.classList.remove('shake'), 400); msg(`${k}不是牠們吃的!${P.eat}`); return; }
      if (pd().fed === gd()) { toast('今天已經餵飽了'); msg('今天已經餵飽了,明天再來吧'); return; }
      S.inv[k]--; if (!S.inv[k]) delete S.inv[k]; pd().fed = gd(); SND.ok();
      as().forEach(a => { loveAdd(a, 5); produce(a); });
      careXP('feed'); save(); msg(`${k}倒進飼料槽了,大家吃得好開心`); draw();
    }));
  }
  function produce(a) {
    const S_ = SPS[a.sp], d = gd(); if (!isMature(a) || a.sx !== 'f' || a.pd === d) return;
    const bonus = loveLv(a) >= 3 ? (Math.random() < .4 ? 1 : 0) : loveLv(a) >= 2 ? (Math.random() < .25 ? 1 : 0) : 0;
    if (S_.egg) {
      if (S_.gap && d - (a.eggD == null ? -99 : a.eggD) < S_.gap) return;
      const nestN = r.eggs.filter(x => SPS[x.sp].pen === p).length; if (nestN >= 8) return;
      const fert = as().some(m => m.sp === a.sp && m.sx === 'm' && isMature(m) && loveLv(m) >= 3) && loveLv(a) >= 3;
      for (let i = 0; i < (S_.gap ? 1 : 1 + bonus); i++) r.eggs.push({ sp: a.sp, fert: fert ? 1 : 0 });
      a.pd = d; a.eggD = d;
    } else if (S_.milk && a.milk) { a.stock = (a.stock || 0) + 1 + bonus; a.pd = d; }
    else if (S_.wool && d - (a.woolD == null ? -99 : a.woolD) >= 2) { a.woolReady = 1; a.pd = d; }
  }
  // 上面按鈕列
  backBtn(sc, () => town('ranch'));
  const bs = [['🧹 清欄舍', () => clean(), ''], ['🧺 收成', () => harvest(p, draw, msg), ''], ['💞 配對', () => pair(p, draw, msg), ''], ['⬆ 擴充', () => upgradePen(p, draw, msg), ''], ['🛒 小動物', () => animalStall(p, draw), '']];
  const row = put(sc, Object.assign(document.createElement('div'), { style: 'position:absolute;left:12px;right:130px;top:14px;display:flex;gap:6px' }));   // 一排、寬度跟著字,開注音也不會超出按鈕
  bs.forEach(([l, f, c]) => { const b = btn(l, 0, 0, f, c); b.style.cssText += ';position:static;font-size:17px;padding:2px 8px'; row.appendChild(b); });
  function clean() {
    if (pd().clean === gd()) { toast('今天已經打掃乾淨了'); return; }
    const n = 3, o = document.createElement('div'); let left = n;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('div'); s.textContent = '💩'; s.style.cssText = `position:absolute;left:${120 + i * 270 + Math.random() * 60}px;top:${300 + Math.random() * 150}px;font-size:70px;cursor:pointer;z-index:6`;
      s.onpointerdown = () => { SND.pop(); s.textContent = '✨'; s.onpointerdown = null; setTimeout(() => s.remove(), 400); if (--left === 0) { pd().clean = gd(); as().forEach(a => loveAdd(a, 3)); careXP('clean'); save(); msg('欄舍乾乾淨淨,動物們很舒服'); draw(); } };
      sc.appendChild(s);
    }
    msg('把便便點一點,清乾淨!');
  }
  draw();
  cleanup = () => { clearInterval(iv); };
  const iv = setInterval(() => { Object.values(els).forEach(el => { el.style.left = (60 + Math.random() * 760) + 'px'; el.style.top = (230 + Math.random() * 270) + 'px'; }); }, 3500);
}

/* ---------- 動物卡:摸摸、刷毛、賣掉/送市場 ---------- */
function animalCard(a, redraw, msg) {
  const S_ = SPS[a.sp], d = gd(), mature = isMature(a);
  const o = overlay(S_.n + ' ' + sexTxt(a) + '  ' + hearts3(a), `<div style="font-size:90px;text-align:center">${mature ? S_.em : S_.baby}</div>
    <div>${zh(mature ? '已經長大了' : '還是寶寶,再過 ' + Math.max(1, a.born + S_.mature - d) + ' 天長大')}。${zh('親密度:' + LOVE_NAME[Math.max(0, loveLv(a) - 1)] + (loveLv(a) ? '' : '(還不熟)'))}</div>
    <div style="margin:6px 0;background:#eee;border-radius:8px;height:14px"><div style="width:${a.love}%;height:14px;border-radius:8px;background:#ff7a9a"></div></div>
    ${a.rev ? '' : `<div style="color:#8a6a2a">${zh('還看不出是公的還是母的,長大就知道了!')}</div>`}
    ${a.preg ? `<div>${zh('🤰 肚子裡有寶寶,快生了')}</div>` : ''}<div id="ac"></div>`);
  const ac = o.querySelector('#ac'), act = (l, f) => { const b = btn(l, 0, 0, f, ''); b.style.position = 'static'; b.style.margin = '4px'; ac.appendChild(b); return b; };
  act('✋ 摸摸', () => { if (a.pet === d) { toast('今天摸過了,牠好開心 ❤️'); return; } a.pet = d; loveAdd(a, 6); careXP('feed'); save(); SND.ok(); toast('❤️ 摸摸~' + S_.cry); redraw(); o.remove(); msg('摸摸' + S_.n + ',牠好開心'); });
  if (S_.brush) act('🪮 刷毛', () => { if (a.brush === d) { toast('今天刷過了'); return; } a.brush = d; loveAdd(a, 6); save(); SND.ok(); toast('刷得毛亮亮的!'); redraw(); o.remove(); });
  if (mature && S_.meat) act('🥩 送去市場', () => marketAsk(a, o, redraw, msg));
  act('💰 賣掉', () => sellAsk(a, o, redraw, msg));
}
function removeAnimal(a) { const r = R2(); r.animals.splice(r.animals.indexOf(a), 1); }
function sellAsk(a, o, redraw, msg) {
  const S_ = SPS[a.sp], v = Math.round(S_.price * (isMature(a) ? .6 : .4));
  const c = overlay('要賣掉嗎?', `<div style="font-size:70px;text-align:center">${S_.em}</div><div style="text-align:center">${zh('賣給別的農場,可以得到 ' + v + ' 元。賣掉就見不到牠了。')}</div>`, null, '不賣');
  const y = btn('賣掉', 0, 0, () => { removeAnimal(a); earn(v, 'twd', '賣' + S_.n); save(); SND.ok(); c.remove(); o.remove(); toast('賣了 ' + v + ' 元'); redraw(); msg('把' + S_.n + '送去新農場了'); }, 'ok'); c.querySelector('.pf').prepend(y);
}
function marketAsk(a, o, redraw, msg) {
  const S_ = SPS[a.sp], [item, n] = S_.meat;
  const c = overlay('送去市場', `<div style="font-size:60px;text-align:center">${S_.em} ➜ 🏪</div><div>${zh('長大的' + S_.n + '送到市場,可以換回 ' + n + ' 份' + item + '。我們吃的肉來自農場動物,要珍惜食物。')}</div>`, null, '再想想');
  const y = btn('送去市場', 0, 0, () => { removeAnimal(a); S.inv[item] = (S.inv[item] || 0) + n; save(); SND.ok(); c.remove(); o.remove(); toast(`換回 ${n} 份${item}`); redraw(); msg('我們吃的肉來自農場動物,要珍惜食物'); }, 'ok'); c.querySelector('.pf').prepend(y);
}

/* ---------- 收成:蛋、牛奶羊奶、羊毛 ---------- */
function harvest(p, redraw, msg) {
  const r = R2(), as = r.animals.filter(a => penOf(a) === p);
  const o = overlay('🧺 收成', '<div id="hv"></div>');
  function draw() {
    const eggs = r.eggs.filter(x => SPS[x.sp].pen === p), milkers = as.filter(a => a.stock), woolers = as.filter(a => a.woolReady);
    let h = eggs.map((x, i) => `<div class="row"><span style="font-size:40px">🥚</span><div style="flex:1">${zh(SPS[x.sp].n + '蛋')} ${x.fert ? '<small style="color:#2e8a3e">' + zh('能孵') + '</small>' : '<small style="color:#8a6a2a">' + zh('孵不出來') + '</small>'}</div>
      ${SPS[x.sp].egg.hatchOnly ? '' : `<button class="btn" data-e="${r.eggs.indexOf(x)}" data-m="food">${zh('收成當食材')}</button>`}${x.fert ? `<button class="btn" data-e="${r.eggs.indexOf(x)}" data-m="hatch">${zh('拿去孵')}</button>` : ''}</div>`).join('');
    h += milkers.map(a => `<div class="row"><span style="font-size:40px">🥛</span><div style="flex:1">${zh(SPS[a.sp].n + '的' + SPS[a.sp].milk + ' x' + a.stock)}</div><button class="btn" data-k="${a.id}" data-t="milk">${zh('擠奶')}</button></div>`).join('');
    h += woolers.map(a => `<div class="row"><span style="font-size:40px">🧶</span><div style="flex:1">${zh('綿羊的羊毛')}</div><button class="btn" data-k="${a.id}" data-t="wool">${zh('剪羊毛')}</button></div>`).join('');
    o.querySelector('#hv').innerHTML = h || `<div>${zh('現在沒有東西可以收。餵飽動物,牠們就會下蛋、產奶!')}</div>`;
    const hint = [...new Set(eggs.filter(x => !x.fert).map(x => x.sp))];
    if (hint.length) o.querySelector('#hv').insertAdjacentHTML('beforeend', `<div style="margin-top:8px;color:#8a6a2a">${zh('要有同種的公的和母的都成為好朋友,蛋才孵得出來。')}</div>`);
    o.querySelectorAll('[data-e]').forEach(b => b.onclick = () => {
      const x = r.eggs[+b.dataset.e]; if (!x) return;
      if (b.dataset.m === 'food') { r.eggs.splice(+b.dataset.e, 1); S.inv[SPS[x.sp].egg.item] = (S.inv[SPS[x.sp].egg.item] || 0) + 1; SND.ok(); toast('收了一顆' + SPS[x.sp].egg.item); }
      else {
        if (r.inc.length >= 2) { toast('孵蛋器已經滿了'); return; }
        if (usedOf(p) >= capOf(p)) { SND.soft(); toast('欄舍太擠了'); say('欄舍太擠,動物會不舒服,孵出來也沒地方住', 'guide'); return; }
        const E = SPS[x.sp].egg; r.eggs.splice(+b.dataset.e, 1); const d0 = gd(); save();
        calFlip(E.real, '孵蛋要 ' + E.real + ' 天,我們把日曆快速翻過去,一天就好!', () => { r.inc.push({ sp: x.sp, due: d0 + E.game }); save(); draw(); redraw(); });
        return;
      }
      save(); draw(); redraw();
    });
    o.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      const a = r.animals.find(z => z.id === +b.dataset.k); if (!a) return;
      if (b.dataset.t === 'milk') { const it = SPS[a.sp].milk; S.inv[it] = (S.inv[it] || 0) + a.stock; toast(`擠到 ${a.stock} 瓶${it}`); a.stock = 0; }
      else { S.wool = (S.wool || 0) + 1; a.woolReady = 0; a.woolD = gd(); toast('剪到一團羊毛!'); }
      SND.ok(); save(); draw(); redraw();
    });
  }
  draw();
}
function calFlip(days, line, done) {
  const o = document.createElement('div'); o.className = 'overlay'; o.style.zIndex = 60;
  o.innerHTML = `<div style="position:absolute;left:300px;top:200px;width:420px;height:360px;background:#fff;border:6px solid #e5473f;border-radius:24px;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.3)"><div style="background:#e5473f;color:#fff;font-size:34px;border-radius:14px 14px 0 0;padding:8px">📅 ${zh('日曆')}</div><div id="cn" style="font-size:150px;line-height:1.6;color:#333">1</div><div style="font-size:26px">${zh('第 天')}</div></div>`;
  stage.appendChild(o); say(line, 'guide'); let n = 1; const step = Math.max(40, Math.min(110, 1800 / days));
  const iv = setInterval(() => { n++; tone(400 + n * 12, .04, 'square', .03); o.querySelector('#cn').textContent = n; if (n >= days) { clearInterval(iv); setTimeout(() => { o.remove(); done(); }, 500); } }, step);
}

/* ---------- 配對:同種一公一母、都長大、都是好朋友、欄舍有空位 ---------- */
function pair(p, redraw, msg) {
  const r = R2(), d = gd(), as = r.animals.filter(a => penOf(a) === p), opts = [];
  Object.keys(SPS).filter(s => SPS[s].pen === p && SPS[s].gest).forEach(s => {
    const f = as.find(a => a.sp === s && a.sx === 'f' && isMature(a) && loveLv(a) >= 3 && !a.preg && a.tryD !== d), m = as.find(a => a.sp === s && a.sx === 'm' && isMature(a) && loveLv(a) >= 3);
    if (f && m) opts.push([s, f]);
  });
  const o = overlay('💞 配對', `<div id="pq"></div><div style="margin-top:8px;color:#8a6a2a">${zh('同種一公一母都長大、都成為好朋友,欄舍還有空位,才有機會生寶寶。鳥類的蛋有公的才孵得出來,到「收成」看。')}</div>`);
  o.querySelector('#pq').innerHTML = opts.length ? opts.map(([s, f]) => `<div class="row"><span style="font-size:40px">${SPS[s].em}</span><div style="flex:1">${zh(SPS[s].n + '一公一母準備好了')}</div><button class="btn" data-s="${s}">${zh('試試看')}</button></div>`).join('') : `<div>${zh('現在還沒有可以配對的動物。要有一公一母都長大、而且都成為好朋友。')}</div>`;
  o.querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
    const [s, f] = opts.find(x => x[0] === b.dataset.s), G = SPS[s].gest;
    if (usedOf(p) + G.litter > capOf(p)) { SND.soft(); say('欄舍太擠,動物會不舒服。賣掉一些或擴充欄舍再來', 'guide'); toast('欄舍太擠了'); return; }
    f.tryD = d;
    if (Math.random() < .3) { SND.soft(); toast('這次沒成功,明天再試試'); say('這次沒有成功,明天再試試看', 'guide'); save(); o.remove(); return; }
    o.remove(); const n = G.litter;
    calFlip(Math.min(G.real, 60), SPS[s].n + '懷孕大約要 ' + G.real + ' 天,我們把日曆快速翻過去,只要 ' + G.game + ' 天!', () => { f.preg = { due: d + G.game, n }; save(); toast('🤰 ' + SPS[s].n + '懷孕了,過 ' + G.game + ' 天會生寶寶'); redraw(); });
  });
}
function upgradePen(p, redraw, msg) {
  const r = R2(), u = r.up[p] || 0;
  if (u >= PEN_UP.length) { toast('欄舍已經擴充到最大了'); return; }
  const c = overlay('擴充' + PENS[p].n, `<div>${zh('花 ' + PEN_UP[u] + ' 元,多 2 個位子。口袋裡有 ' + wallet().twd + ' 元。')}</div>`, null, '不用了');
  const y = btn('擴充', 0, 0, () => { if (!spend(PEN_UP[u])) { SND.soft(); toast('錢不夠喔'); return; } r.up[p] = u + 1; save(); SND.ok(); c.remove(); toast('欄舍變大了!'); redraw(); msg(PENS[p].n + '變大了,可以住更多動物'); }, 'ok'); c.querySelector('.pf').prepend(y);
}

/* ---------- 小動物攤:買幼雛幼獸,公母隨機 ---------- */
function animalStall(onlyPen, redraw) {
  const r = R2(), o = overlay('🛒 小動物攤', `<div id="as"></div><div style="color:#8a6a2a;margin-top:6px">${zh('小時候看不出公母,長大才知道。買來的公母是隨機的!')}</div>`);
  function draw() {
    o.querySelector('#as').innerHTML = Object.keys(SPS).filter(s => !onlyPen || SPS[s].pen === onlyPen).map(s => {
      const p = SPS[s].pen, full = usedOf(p) >= capOf(p);
      return `<div class="row"><span style="font-size:40px">${SPS[s].baby}</span><div style="flex:1">${zh(SPS[s].n)} <small style="color:#8a6a2a">${zh(PENS[p].n + ' ' + usedOf(p) + '/' + capOf(p))}</small></div><button class="btn" data-s="${s}" ${full ? 'style="opacity:.4"' : ''}>${zh(SPS[s].price + ' 元')}</button></div>`;
    }).join('');
    o.querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
      const s = b.dataset.s, p = SPS[s].pen;
      if (usedOf(p) >= capOf(p)) { SND.soft(); toast('欄舍太擠了'); say('欄舍太擠,動物會不舒服。賣掉一些或擴充欄舍再來', 'guide'); return; }
      if (!spend(SPS[s].price)) { SND.soft(); toast('錢不夠喔'); say('錢不夠,再存一存', 'guide'); return; }
      r.animals.push({ id: r.nid++, sp: s, sx: Math.random() < .5 ? 'm' : 'f', born: gd(), love: 0, cd: gd() }); save(); SND.ok(); toast('買了一隻小' + SPS[s].n + '!'); draw(); redraw && redraw();
    });
  }
  draw();
}

/* ---------- 孵蛋器與圖鑑 ---------- */
function incubator() {
  const r = R2(), d = gd();
  overlay('🥚 孵蛋器', r.inc.length ? r.inc.map(c => `<div class="row"><span style="font-size:40px">🥚</span><div style="flex:1">${zh(SPS[c.sp].n + '蛋')} <small>${zh(c.due <= d ? '快孵出來了,回牧場看看' : '還要 ' + (c.due - d) + ' 天')}</small></div></div>`).join('') : `<div>${zh('孵蛋器是空的。母的和公的都成為好朋友,蛋才孵得出來;到欄舍的「收成」選「拿去孵」。孵蛋器最多放 2 顆。')}</div>`);
}
function ranchBook() {
  const r = R2();
  overlay('📖 牧場動物', Object.keys(SPS).map(s => { const k = r.know[s] || {}; return `<div class="row" style="display:block"><span style="font-size:34px">${SPS[s].em}</span> ${zh(SPS[s].n)} ${[0, 1, 2].map(i => k[i] ? '❤️' : '🤍').join('')}${[0, 1, 2].map(i => k[i] ? `<div>${zh(SPS[s].know[i])}</div>` : '').join('')}${[0, 1, 2].every(i => !k[i]) ? `<div style="color:#8a6a2a">${zh('和牠成為好朋友,就會知道牠的小秘密')}</div>` : ''}</div>`; }).join(''));
}
COLL_EXTRA['牧場動物'] = (q, has) => { const r = S.ranch2 || { know: {} }; const rows = Object.keys(SPS).filter(s => has(SPS[s].n)).map(s => { const k = r.know[s] || {}; return `<div style="margin:6px 0">${SPS[s].em} <b>${zh(SPS[s].n)}</b> ${[0, 1, 2].map(i => k[i] ? '❤️' : '🤍').join('')}${[0, 1, 2].map(i => k[i] ? `<div>${zh(SPS[s].know[i])}</div>` : '').join('')}</div>`; }).join(''); return rows; };
