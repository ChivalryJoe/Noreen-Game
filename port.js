'use strict';
/* ===== 漁港(C 階段):養殖場比照牧場「買苗→照顧→收成」;不繁殖、沒有親密度,每收成一次解鎖一則知識 =====
   虱目魚塭(餵飼料、夏天下午開水車打氧、寒流來加深水)、蚵棚(吊蚵串、清藤壺、不用餵)、蝦池(看水色、換水、餵食)、
   海帶繩(分苗上繩、颱風前固定繩子)。另有漁船出海捕魷魚、鹽田曬鹽。天氣用日期算,不會有懲罰:該做的步驟會先擋著提醒,做完才能繼續。 */
const FARM_T = {
  fish: { n: '虱目魚塭', seed: '虱目魚苗', out: '虱目魚', p: 10, em: '🐟', g: 'background:#6fb6d8;border:6px solid #3f86a8;', acts: ['🍚 餵飼料', '🍚 餵飼料', '🍚 餵飼料'],
    know: ['虱目魚是台灣南部很常見的養殖魚,有名的虱目魚粥就是用它煮的。', '虱目魚怕冷,寒流來的時候,養殖的人會把魚塭的水加深,水比較深就比較不容易變冷。', '夏天天氣悶熱,水裡的氧氣會不夠,養殖場會開水車,把空氣打進水裡,魚才不會缺氧。'] },
  oyster: { n: '蚵棚', seed: '蚵苗', out: '蚵仔', p: 8, em: '🦪', g: 'background:#7fa9c4;border:6px solid #4d7a96;', acts: ['🧹 清藤壺', '🧹 清藤壺', '🔍 檢查蚵串'],
    know: ['蚵仔吃的是海水裡的浮游生物,所以不用人餵飼料。', '蚵農把蚵串吊在海裡的蚵棚上,讓蚵仔慢慢長大。', '蚵殼外面會長藤壺,要定期清掉,蚵仔才長得好。'] },
  shrimp: { n: '蝦池', seed: '蝦苗', out: '蝦', p: 10, em: '🦐', g: 'background:#8fbf8f;border:6px solid #5a8a5a;', acts: ['💧 看水色', '🍤 餵食', '💧 看水色'],
    know: ['養蝦要常看水色,水的顏色可以告訴我們水質好不好。', '蝦池的水太髒、水質變差的時候,就要適當換水。', '蝦子要脫殼才會長大,舊殼就像穿小了的衣服。'] },
  kelp: { n: '海帶繩', seed: '海帶苗', out: '海帶', p: 8, em: '🌿', g: 'background:#3f7fa8;border:6px solid #25557a;', acts: ['🧵 分苗上繩', '🌊 檢查海帶繩', '🌊 檢查海帶繩'],
    know: ['海帶是海裡的藻類,不是魚也不是草,靠陽光和海水長大。', '在日本、中國等溫帶海域,養殖戶會將海帶幼苗夾在繩索上,垂吊於海水中吸收陽光與養分生長。', '颱風來之前,養殖戶要把海上的網具和繩索固定好,減少大浪的衝擊。'] }
};
const FT = ['fish', 'oyster', 'shrimp', 'kelp'];
const WATER = [['翠綠色', 1, '#7cc27c'], ['淡褐色', 1, '#c8a870'], ['混濁的灰色', 0, '#9a9a8a'], ['發黑的深色', 0, '#4a4a3a']];
// 今天的天氣:用日期算,同一天大家都一樣。寒流在冬天、颱風在夏秋、悶熱在夏天的下午;rain = 今天會下雨(颱風天一定下雨,寒流和悶熱的日子不下雨),農場用它自動澆水
const RAIN_P = [2, 2, 3, 3, 4, 5, 4, 4, 3, 2, 2, 2];      // 1~12 月,每 10 天大約有幾天下雨
function weatherNow(t = gNow()) {
  const n = new Date(t), m = n.getMonth() + 1, h = dayNum(gDay(t)), hr = n.getHours(), sum = [6, 7, 8, 9].includes(m) && h % 2 === 0;
  const cold = [11, 12, 1, 2].includes(m) && h % 3 === 0, typhoon = [7, 8, 9, 10].includes(m) && h % 5 === 0;
  return { cold, typhoon, hot: sum && hr >= 12 && hr < 18, rain: typhoon || (!cold && !sum && (h * 7 + 3) % 10 < RAIN_P[m - 1]) };
}
const wxTxt = w => w.typhoon ? '🌀 颱風天' : w.cold ? '🥶 寒流來了' : w.rain ? '🌧️ 下雨天' : w.hot ? '🥵 悶熱的下午' : '☀️ 天氣平平安安';
const waterOf = (p, d) => WATER[((p.id || 0) * 7 + d) % 4];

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

function portKnowHtml(t) { const T = FARM_T[t], k = (S.port && S.port.know[t]) || 0; return `<div class="row" style="display:block"><span style="font-size:34px">${T.em}</span> ${zh(T.n)} ${[0, 1, 2].map(i => i < k ? '⭐' : '☆').join('')}${T.know.slice(0, k).map(x => `<div>${zh(x)}</div>`).join('')}${k ? '' : `<div style="color:#8a6a2a">${zh('收成一次,就會知道一個小知識')}</div>`}</div>`; }
TOWN_TABS.splice(2, 0, ['port', '⚓ 漁港']);
TOWN_FN.port = () => port2();
COLL_EXTRA['漁港'] = (q, has) => FT.filter(t => has(FARM_T[t].n) || has(FARM_T[t].out)).map(portKnowHtml).join('');
