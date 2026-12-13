'use strict';
/* ===== 漁港(C 階段):養殖場比照牧場「買苗→照顧→收成」;不繁殖、沒有親密度,每收成一次解鎖一則知識 =====
   虱目魚塭(餵飼料、夏天下午開水車打氧、寒流來加深水)、蚵棚(吊蚵串、清藤壺、不用餵)、蝦池(看水色、換水、餵食)、
   海帶繩(分苗上繩、颱風前收繩)。另有漁船出海捕魷魚、鹽田曬鹽。天氣用日期算,不會有懲罰:該做的步驟會先擋著提醒,做完才能繼續。 */
const FARM_T = {
  fish: { n: '虱目魚塭', seed: '虱目魚苗', out: '虱目魚', p: 10, em: '🐟', g: 'background:#6fb6d8;border:6px solid #3f86a8;', acts: ['🍚 餵飼料', '🍚 餵飼料', '🍚 餵飼料'],
    know: ['虱目魚是台灣南部很常見的養殖魚,有名的虱目魚粥就是用它煮的。', '虱目魚怕冷,寒流來的時候,養殖的人會把魚塭的水加深,水比較深就比較不容易變冷。', '夏天天氣悶熱,水裡的氧氣會不夠,養殖場會開水車,把空氣打進水裡,魚才不會缺氧。'] },
  oyster: { n: '蚵棚', seed: '蚵苗', out: '蚵仔', p: 8, em: '🦪', g: 'background:#7fa9c4;border:6px solid #4d7a96;', acts: ['🧹 清藤壺', '🧹 清藤壺', '🔍 檢查蚵串'],
    know: ['蚵仔吃的是海水裡的浮游生物,所以不用人餵飼料。', '蚵農把蚵串吊在海裡的蚵棚上,讓蚵仔慢慢長大。', '蚵殼外面會長藤壺,要定期清掉,蚵仔才長得好。'] },
  shrimp: { n: '蝦池', seed: '蝦苗', out: '蝦', p: 10, em: '🦐', g: 'background:#8fbf8f;border:6px solid #5a8a5a;', acts: ['💧 看水色', '🍤 餵食', '💧 看水色'],
    know: ['養蝦要常看水色,水的顏色可以告訴我們水質好不好。', '蝦池的水太髒,蝦會不舒服,所以水色不對就要換水。', '蝦子要脫殼才會長大,舊殼就像穿小了的衣服。'] },
  kelp: { n: '海帶繩', seed: '海帶苗', out: '海帶', p: 8, em: '🌿', g: 'background:#3f7fa8;border:6px solid #25557a;', acts: ['🧵 分苗上繩', '🌊 檢查海帶繩', '🌊 檢查海帶繩'],
    know: ['海帶是海裡的藻類,不是魚也不是草,靠陽光和海水長大。', '在日本、中國等溫帶海域,養殖戶會將海帶幼苗夾在繩索上,垂吊於海水中吸收陽光與養分生長。', '颱風來之前,要先把海帶繩收起來,才不會被大浪打壞。'] }
};
const FT = ['fish', 'oyster', 'shrimp', 'kelp'];
const WATER = [['翠綠色', 1, '#7cc27c'], ['淡褐色', 1, '#c8a870'], ['混濁的灰色', 0, '#9a9a8a'], ['發黑的深色', 0, '#4a4a3a']];
// 今天的天氣:用日期算,同一天大家都一樣。寒流在冬天、颱風在夏秋、悶熱在夏天的下午
function weatherNow() {
  const n = new Date(gNow()), m = n.getMonth() + 1, h = dayNum(gDay()), hr = n.getHours();
  return { cold: [11, 12, 1, 2].includes(m) && h % 3 === 0, typhoon: [7, 8, 9, 10].includes(m) && h % 5 === 0, hot: [6, 7, 8, 9].includes(m) && hr >= 12 && hr < 18 && h % 2 === 0 };
}
const wxTxt = w => w.typhoon ? '🌀 颱風天' : w.cold ? '🥶 寒流來了' : w.hot ? '🥵 悶熱的下午' : '☀️ 天氣平平安安';
const waterOf = (p, d) => WATER[((p.id || 0) * 7 + d) % 4];
const PORT_SAY = '照顧時要看天氣和水喔!';

function portData() {
  if (!S.port) {
    S.port = { slots: Array(8).fill(null), seed: { 虱目魚苗: 1, 蚵苗: 1, 蝦苗: 1, 海帶苗: 1 }, know: {}, boat: null, salt: null, nid: 1, fresh: 1 }; save();
  }
  return S.port;
}
function tapTask(title, em, n, say1, done) {   // 小任務:把畫面上的小東西一個一個點掉
  const o = overlay(title, `<div id="tt" style="min-height:160px;text-align:center"></div>`, null, '先不要');
  let left = n; const box = o.querySelector('#tt');
  for (let i = 0; i < n; i++) { const s = document.createElement('span'); s.textContent = em; s.style.cssText = 'display:inline-block;font-size:70px;margin:8px 22px;cursor:pointer'; s.onpointerdown = () => { SND.pop(); s.textContent = '✨'; s.onpointerdown = null; if (--left === 0) setTimeout(() => { o.remove(); done(); }, 300); }; box.appendChild(s); }
  say(say1, 'guide');
}
const IVL = 3 * 60 * 1000;

function port2() {
  const D = portData(), e = S.eels[S.active], key = S.active === 'a' ? 'eelA' : 'eelB', now = () => Date.now(), d = dayNum(gDay());
  const first = D.fresh; delete D.fresh;
  D.slots.forEach((p, i) => { if (p && !p.id) p.id = i + 1; });
  const sc = screen('bg-map', `<div style="position:absolute;left:0;top:0;width:100%;height:100%;background:linear-gradient(#bfe8f5,#8fd0e8 45%,#4aa0c8)"></div>
    <div class="say" id="pmsg" style="left:20px;top:92px;font-size:22px;padding:0 16px;width:830px;box-sizing:border-box">${zh(PORT_SAY)}</div>
    <div id="plots"></div>`);
  const box = sc.querySelector('#plots'), PX = [18, 230, 442, 654], PY = [190, 400], msg = t => { sc.querySelector('#pmsg').innerHTML = zh(t); toast(t, 2600); say(t, key); };   // 上方說明欄收進「說明」鈕了,動作的回饋改用提示框
  const W = weatherNow(); sc.querySelector('#pmsg').innerHTML = zh('今天:' + wxTxt(W) + '。' + PORT_SAY);
  function view(p, i) {
    const t = FT[i % 4], T = FARM_T[t], x = PX[i % 4], y = PY[Math.floor(i / 4)];
    let top = `<span style="opacity:.5">${T.em}</span>`, label = zh('空位'), sub = '➕ ' + zh('點我放苗'), glow = '';
    if (p) {
      const wait = IVL - (now() - p.last), ripe = p.w >= 3;
      top = `<span style="font-size:${[40, 58, 76, 90][Math.min(p.w, 3)]}px">${p.w ? T.em : '🌱'}</span>`; label = zh(T.n);
      if (ripe) { sub = '🎉 ' + zh('點我收成'); glow = 'box-shadow:0 0 0 6px #ffe27a,0 0 24px #ffd54f;'; }
      else if (wait > 0) sub = '⏳ ' + mmss(wait);
      else { const [ai, at] = T.acts[p.w].split(' '); sub = ai + ' ' + zh('點我' + at); glow = 'box-shadow:0 0 0 6px #7fd0f0;'; }
      if (t === 'shrimp' && !ripe) label += ` <span style="color:${waterOf(p, d)[2]};text-shadow:0 0 0 #000;font-size:26px">●</span>`;
    }
    return `<div class="plot" data-i="${i}" style="position:absolute;left:${x}px;top:${y}px;width:208px;height:200px;cursor:pointer;text-align:center">
      <div style="position:absolute;left:0;top:60px;width:208px;height:120px;border-radius:24px;${T.g}box-sizing:border-box;${glow}"></div>
      <div style="position:absolute;left:0;top:30px;width:208px;line-height:1.3">${top}</div>
      <div style="position:absolute;left:0;top:130px;width:208px;font-size:22px;color:#fff;text-shadow:0 2px 0 #1a4a66">${label}</div>
      <div style="position:absolute;left:0;top:158px;width:208px;font-size:19px;color:#fff;text-shadow:0 2px 0 #1a4a66">${sub}</div></div>`;
  }
  function render() { box.innerHTML = D.slots.map(view).join('') + FT.map((t, c) => `<div style="position:absolute;left:${PX[c]}px;top:604px;width:208px;text-align:center;font-size:22px;color:#fff;text-shadow:0 2px 0 #1a4a66">${FARM_T[t].em} ${zh(FARM_T[t].n)}</div>`).join(''); }
  function plant(i) {
    const t = FT[i % 4], T = FARM_T[t];
    if (!(D.seed[T.seed] > 0)) { SND.soft(); msg(T.seed + '用完了,到「育苗場」買。真實的養殖場也是向育苗場買苗的'); return; }
    D.seed[T.seed]--; D.slots[i] = { id: i + 1, w: 0, last: now() - IVL }; save(); SND.pop(); render(); msg('放下' + T.seed + '了!' + (t === 'oyster' ? '蚵仔吃海裡的浮游生物,不用餵,記得常常清藤壺' : '依照提醒照顧牠們'));
  }
  function advance(i) {   // 一次照顧:先擋天氣/水質的前置步驟,做完才算這一步
    const p = D.slots[i], t = FT[i % 4], T = FARM_T[t], fin = () => { p.w++; p.last = now(); delete p.gate; save(); SND.pop(); tone(900, .1, 'sine', .08); render(); if (p.w >= 3) { SND.ok(); msg(T.n + '裡的' + T.out + '長大了,可以收成!'); } else toast('照顧好了,要多等一下'); };
    const step = (gateKey, txt, em, next) => { if (p.gate === gateKey + d) return next(); tapTask(txt.title, em, txt.n, txt.say, () => { p.gate = gateKey + d; save(); next(); }); };
    if (t === 'fish' && W.cold) return step('cold', { title: '🥶 寒流來了', n: 3, say: '寒流來了!虱目魚怕冷,要把魚塭的水加深。點一點水閘,放水進來' }, '🚰', () => fin());
    if (t === 'fish' && W.hot) return step('hot', { title: '🥵 悶熱的下午', n: 2, say: '夏天下午悶熱,水裡的氧氣不夠。點水車,把空氣打進水裡' }, '🌀', () => fin());
    if (t === 'kelp' && W.typhoon) return step('ty', { title: '🌀 颱風要來了', n: 3, say: '颱風要來了,先把海帶繩收起來,不然會被大浪打壞' }, '🪢', () => fin());
    if (t === 'shrimp' && p.w !== 1) {   // 看水色:水色不好要先換水
      const w = waterOf(p, d);
      if (!w[1]) return step('water', { title: '💧 水色不對', n: 3, say: `水色是${w[0]},水質不好,蝦會不舒服。換一些新水吧` }, '💧', () => fin());
      msg('水色是' + w[0] + ',很健康!'); return fin();
    }
    if (t === 'oyster' && p.w < 2) return step('bar', { title: '🧹 清藤壺', n: 4, say: '蚵殼外面長了藤壺,把藤壺清掉,蚵仔才長得好' }, '🐚', () => fin());
    if (t === 'kelp' && p.w === 0) return step('rope', { title: '🧵 分苗上繩', n: 4, say: '把小小的海帶苗,一株一株夾到繩子上' }, '🌱', () => fin());
    fin();
  }
  function harvestSlot(i) {
    const p = D.slots[i], t = FT[i % 4], T = FARM_T[t], n = 3 + (Math.random() < .25 ? 1 : 0);
    S.inv[T.out] = (S.inv[T.out] || 0) + n; D.slots[i] = null; add(e, 'mood', 3); SND.ok();
    const k = D.know[t] || 0; if (k < 3) { D.know[t] = k + 1; setTimeout(() => { toast('📖 漁港小知識'); say(T.know[k], 'guide'); }, 900); }
    save(); render(); toast(`收成了!得到 ${n} 個${T.out}`, 2200);
  }
  box.onclick = ev => {
    const el = ev.target.closest('.plot'); if (!el) return; const i = +el.dataset.i, p = D.slots[i];
    if (!p) return plant(i);
    if (p.w >= 3) return harvestSlot(i);
    const wait = IVL - (now() - p.last); if (wait > 0) { SND.soft(); toast('還要等 ' + mmss(wait)); return; }
    advance(i);
  };
  // 下面的設施:育苗場、漁船、鹽田、圖鑑
  function boatTxt() { const b = D.boat; return b ? (now() >= b.back ? '🚢 ' + zh('收網!') : '🚢 ' + mmss(b.back - now())) : '🚢 ' + zh('出海捕魷魚'); }
  function saltTxt() { const s = D.salt; return s ? (now() >= s.t ? '🧂 ' + zh('收鹽!') : '🧂 ' + mmss(s.t - now())) : '🧂 ' + zh('鹽田曬鹽'); }
  const bShop = put(sc, btn('🛒 育苗場', 18, 660, () => seedShop(), 'ok', 200)), bBoat = put(sc, btn('', 230, 660, () => boat(), '', 270)), bSalt = put(sc, btn('', 512, 660, () => salt(), '', 250)), bBook = put(sc, btn('📖 圖鑑', 776, 660, () => portBook(), '', 200));
  function labels() { bBoat.innerHTML = boatTxt(); bSalt.innerHTML = saltTxt(); }
  function seedShop() {
    const o = overlay('🛒 育苗場', `<div style="margin-bottom:6px;color:#8a6a2a">${zh('真實的養殖場也是向育苗場買苗,再照顧到長大。')}</div><div id="sd"></div>`);
    function draw() {
      o.querySelector('#sd').innerHTML = FT.map(t => { const T = FARM_T[t]; return `<div class="row"><span style="font-size:40px">${T.em}</span><div style="flex:1">${zh(T.seed)} <small style="color:#8a6a2a">${zh('手上有 ' + (D.seed[T.seed] || 0))}</small></div><button class="btn" data-t="${t}">${zh(T.p + ' 元')}</button></div>`; }).join('');
      o.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const T = FARM_T[b.dataset.t]; if (!spend(T.p)) { SND.soft(); toast('錢不夠喔'); return; } D.seed[T.seed] = (D.seed[T.seed] || 0) + 1; save(); SND.ok(); toast('買了' + T.seed); draw(); });
    }
    draw();
  }
  function boat() {
    const b = D.boat;
    if (!b) { const night = todPhase() === 'night'; D.boat = { back: now() + IVL, night }; save(); msg(night ? '漁船夜裡開著大燈出海了!魷魚會被燈光吸引,收穫比較多' : '漁船出海了!白天也能捕魚,不過魷魚晚上比較多'); labels(); return; }
    if (now() < b.back) { SND.soft(); toast('漁船還沒回來'); return; }
    const n = 2 + (b.night ? 2 : 0) + (Math.random() < .3 ? 1 : 0); S.inv['魷魚'] = (S.inv['魷魚'] || 0) + n; D.boat = null; save(); SND.ok(); toast(`漁船回來了!捕到 ${n} 隻魷魚`, 2400); msg('魷魚晚上會被燈光吸引,漁船在夜裡開著大燈捕魷魚'); labels();
  }
  function salt() {
    const s = D.salt;
    if (!s) { if (W.typhoon) { SND.soft(); msg('颱風天下雨又起風,不能曬鹽'); return; } D.salt = { t: now() + IVL }; save(); msg('把海水引進鹽田,讓太陽慢慢曬乾'); labels(); return; }
    if (now() < s.t) { SND.soft(); toast('還在曬'); return; }
    S.inv['鹽'] = (S.inv['鹽'] || 0) + 2; D.salt = null; save(); SND.ok(); toast('收到 2 份鹽!'); msg('鹽田靠太陽和風把海水曬乾,留下白白的鹽'); labels();
  }
  function portBook() { overlay('📖 漁港', FT.map(t => portKnowHtml(t)).join('')); }
  backBtn(sc, () => home());
  render(); labels();
  const iv = setInterval(() => { render(); labels(); }, 1000); cleanup = () => clearInterval(iv);
  say(first ? '歡迎來到漁港!送你一組苗,放進養殖場試試看吧' : '歡迎來到漁港!', key);
}
function portKnowHtml(t) { const T = FARM_T[t], k = (S.port && S.port.know[t]) || 0; return `<div class="row" style="display:block"><span style="font-size:34px">${T.em}</span> ${zh(T.n)} ${[0, 1, 2].map(i => i < k ? '⭐' : '☆').join('')}${T.know.slice(0, k).map(x => `<div>${zh(x)}</div>`).join('')}${k ? '' : `<div style="color:#8a6a2a">${zh('收成一次,就會知道一個小知識')}</div>`}</div>`; }
TOWN_TABS.splice(2, 0, ['port', '⚓ 漁港']);
TOWN_FN.port = () => port2();
COLL_EXTRA['漁港'] = (q, has) => FT.filter(t => has(FARM_T[t].n) || has(FARM_T[t].out)).map(portKnowHtml).join('');
