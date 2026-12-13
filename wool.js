'use strict';
/* ===== 加工坊(C 階段):食品加工的機器步驟動畫 + 毛線工坊(約 11 種羊毛製品)=====
   毛線工坊:像食譜一樣,要先拿到「編織圖樣」才能做(一開始有圍巾、毛線帽;其他在冬季節慶與寒冷地區景點過關取得)。
   做法:羊毛(綿羊剪來的)→梳毛→紡成毛線→編織,每一步一個簡單動作,旁白說明。 */
const WK = 'stroke="#4a3826" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const wzig = (x0, x1, y, c) => { let d = 'M' + x0 + ' ' + y; for (let x = x0, i = 0; x < x1; x += 7, i++) d += ` L${x + 7} ${y + (i % 2 ? 5 : -5)}`; return `<path d="${d}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`; };
Object.assign(OUTFIT, {
  毛線帽: ['頭', `<path d="M56 86 Q60 28 104 28 Q148 30 152 86Z" fill="#e5473f" ${WK}/><rect x="52" y="76" width="104" height="18" rx="9" fill="#c93a35" ${WK}/>` + [64, 76, 88, 100, 112, 124, 136, 146].map(x => `<path d="M${x} 80 V90" stroke="#ee8a84" stroke-width="3"/>`).join('') + `<circle cx="104" cy="26" r="11" fill="#fff" ${WK}/>`],
  毛線頭帶: ['頭', `<path d="M54 80 Q104 58 154 80 L154 94 Q104 72 54 94Z" fill="#3a9ad5" ${WK}/>` + [68, 84, 100, 116, 132, 146].map(x => `<path d="M${x} ${(75 + Math.pow((x - 104) / 50, 2) * 11).toFixed(1)} l6 8" stroke="#bfe3f7" stroke-width="3" stroke-linecap="round"/>`).join('')],
  毛線圍巾: ['脖子', `<rect x="54" y="150" width="92" height="22" rx="11" fill="#ff8a3d" ${WK}/><rect x="108" y="160" width="18" height="50" rx="8" fill="#e5702a" ${WK}/><path d="M64 158 H136 M64 164 H136" stroke="#ffd1a8" stroke-width="2.4" fill="none"/><path d="M112 212 v8 M117 212 v8 M122 212 v8" stroke="#e5702a" stroke-width="3" stroke-linecap="round"/>`],
  毛線背心: ['身體', `<rect x="58" y="184" width="84" height="94" rx="14" fill="#7e57c2" ${WK}/><path d="M100 184 V278" stroke="#5a3a9a" stroke-width="3"/>` + [202, 224, 246, 266].map(y => wzig(64, 134, y, '#cdbcf2')).join('')]
});
const OUTFIT_EXTRA_ADD = ['毛線帽', '毛線頭帶', '毛線圍巾', '毛線背心'];
if (window.OUTFIT_EXTRA) OUTFIT_EXTRA_ADD.forEach(n => OUTFIT_EXTRA.push(n));

// id、名稱、圖示、類型(wear 穿戴/decor 裝飾)、要幾團羊毛、知識。pat:一開始就有圖樣
const WOOLS = [
  { id: 'scarf', n: '毛線圍巾', ic: '🧣', t: 'wear', fit: '毛線圍巾', c: 2, pat: 1, k: '圍巾圍在脖子上,可以擋住冷風,脖子暖了,全身都暖。' },
  { id: 'cap', n: '毛線帽', ic: '🧢', t: 'wear', fit: '毛線帽', c: 2, pat: 1, k: '頭沒有遮住的時候也會散熱,所以冬天戴上帽子,頭和耳朵都暖暖的。' },
  { id: 'band', n: '毛線頭帶', ic: '🎀', t: 'wear', fit: '毛線頭帶', c: 1, k: '頭帶可以把頭髮和耳朵包起來,不會被風吹得亂七八糟。' },
  { id: 'vest', n: '毛線背心', ic: '🦺', t: 'wear', fit: '毛線背心', c: 3, k: '背心護住肚子和背,手可以自由活動。' },
  { id: 'sheep', n: '毛線羊娃娃', ic: '🐑', t: 'decor', c: 2, k: '羊毛是綿羊身上長出來的,用羊毛做羊娃娃最合適。' },
  { id: 'hen', n: '毛線雞娃娃', ic: '🐔', t: 'decor', c: 2, k: '雞的羽毛和羊毛不一樣,羊毛是捲捲的毛,雞是羽毛。' },
  { id: 'bunny', n: '毛線兔娃娃', ic: '🐰', t: 'decor', c: 2, k: '兔子的耳朵很長,聽得很清楚,還能幫忙散熱。' },
  { id: 'pillow', n: '毛線抱枕', ic: '🛋️', t: 'decor', c: 3, k: '毛線之間有很多小空氣,所以摸起來軟軟暖暖的。' },
  { id: 'rug', n: '毛線小地毯', ic: '🟧', t: 'decor', c: 3, k: '鋪上小地毯,腳踩起來比較暖,也比較不會滑倒。' },
  { id: 'coaster', n: '毛線杯墊', ic: '⭕', t: 'decor', c: 1, k: '熱杯子放在杯墊上,桌子就不會被燙壞。' },
  { id: 'ball', n: '毛線球', ic: '🧶', t: 'decor', c: 1, k: '貓咪最愛追毛線球。毛線球滾動的時候,線會慢慢散開。' }
];
window.WOOLS = WOOLS;   // 換裝(doutfit.js)要讀毛線品的知識句
const WSTEPS = [
  ['🪮 梳毛', '🌀', 5, '羊毛剪下來常常打結,要先用梳子把打結的地方梳順'],
  ['🧵 紡線', '🧵', 6, '紡車把一團團羊毛拉長、搓緊,就變成一條長長的毛線'],
  ['🧶 編織', '🪡', 8, '用兩根棒針,把毛線一圈一圈編在一起,慢慢變成想要的樣子']
];
const wd = () => (S.wooly = S.wooly || { pats: ['scarf', 'cap'], made: {}, tip: 0 });
function grantPattern() {
  const W = wd(), left = WOOLS.filter(w => !W.pats.includes(w.id));
  if (!left.length) return null; const p = left[0]; W.pats.push(p.id); save(); return p;
}
const COLD = new Set('wuling qingjing hehuan yushan alishan sapporo otaru furano hakodate shiretoko kushiro noboribetsu'.split(' '));
function woolSync() { WOOLS.filter(w => w.t === 'decor' && (wd().made[w.id] || 0) > 0).forEach(w => { if (!DECOR.some(d => d.id === 'wl_' + w.id)) DECOR.push({ id: 'wl_' + w.id, ic: w.ic, n: w.n, w: 'in', k: w.k }); }); }
const _pd2 = placeDecor; placeDecor = function (sc, room, edit) { woolSync(); return _pd2(sc, room, edit); };

function woolShop() {
  const W = wd(), e = S.eels[S.active], key = S.active === 'a' ? 'eelA' : 'eelB';
  if (!W.tip) { W.tip = 1; S.wool = (S.wool || 0) + 3; save(); }
  const sc = screen('bg-map', `<div style="position:absolute;left:0;top:0;width:100%;height:100%;background:linear-gradient(#ffe3ec,#fff2f6 60%,#f0c8d6)"></div>
    <div class="say" style="left:20px;top:92px;font-size:22px;padding:0 16px;width:830px;box-sizing:border-box">${zh('羊毛要梳毛、紡線、編織,才會變成毛線做的東西。')}</div>
    <div id="wsum" style="position:absolute;left:640px;top:152px;font-size:26px;color:#8a3a5a"></div><div id="wcards"></div>`);
  const draw = () => {
    sc.querySelector('#wsum').innerHTML = '🧶 ' + zh('羊毛') + ' x' + (S.wool || 0);
    sc.querySelector('#wcards').innerHTML = WOOLS.map((w, i) => {
      const has = W.pats.includes(w.id), made = W.made[w.id] || 0, own = w.t === 'wear' && S.outfits.includes(w.fit), enough = (S.wool || 0) >= w.c;
      return `<div class="wc" data-id="${w.id}" style="position:absolute;left:${18 + (i % 4) * 242}px;top:${196 + Math.floor(i / 4) * 176}px;width:230px;height:170px;background:${has ? '#fff' : '#e8e0e4'};border:4px solid ${has && enough ? '#ff8aa8' : '#d8c0c8'};border-radius:18px;text-align:center;cursor:pointer;box-sizing:border-box;padding-top:6px;line-height:1.3">
        <div style="font-size:${has ? 44 : 32}px;line-height:1.1;${has ? '' : 'filter:grayscale(1);opacity:.5'}">${has ? w.ic : '❓'}</div><div style="font-size:20px">${zh(has ? w.n : '圖樣還沒拿到')}</div>
        <div style="font-size:18px;color:#8a3a5a">${has ? '🧶 ' + w.c + ' ' + (w.t === 'wear' ? zh(own ? '已經有了' : '可穿') : zh('做了 ' + made + ' 個')) : zh('冬天節慶、寒冷景點')}</div></div>`;
    }).join('');
  };
  sc.onclick = ev => {
    const c = ev.target.closest('.wc'); if (!c) return; const w = WOOLS.find(x => x.id === c.dataset.id);
    if (!W.pats.includes(w.id)) { SND.soft(); say('編織圖樣要在冬天的節慶,或寒冷的景點(像北海道、合歡山)過關才會拿到', 'guide'); return; }
    if ((S.wool || 0) < w.c) { SND.soft(); toast('羊毛不夠,到牧場養綿羊、剪羊毛'); say('羊毛不夠。到牧場買綿羊,餵飽牠,就能剪羊毛', 'guide'); return; }
    craft(w);
  };
  function craft(w) {
    S.wool -= w.c; save(); let i = 0;
    const next = () => {
      if (i >= WSTEPS.length) return finish();
      const [t, em, n, line] = WSTEPS[i++]; tapTask(t + '(' + i + '/3)', em, n, line, next);
    };
    function finish() {
      W.made[w.id] = (W.made[w.id] || 0) + 1;
      if (w.t === 'wear' && !S.outfits.includes(w.fit)) { S.outfits.push(w.fit); toast('🎉 做好了!去「換裝」穿穿看', 3000); }
      else toast('🎉 做好了!' + (w.t === 'decor' ? '到「我的家」的佈置擺擺看' : ''), 3000);
      SND.ok(); say(w.n + '做好了。' + w.k, 'guide'); woolSync(); save(); draw();
    }
    say('先取出羊毛。羊毛是綿羊身上剪下來的', key); next();
  }
  put(sc, btn('🏭 食品加工', 748, 580, () => town('factory'), 'ok'));   // 寬度跟著字,開注音不會超出按鈕(put 會把超出右邊的推回來)
  backBtn(sc, () => town('factory'));
  draw(); say('歡迎來到毛線工坊!送你三團羊毛,圍巾和毛線帽的圖樣也給你了', key);
}
TOWN_TABS.forEach(t => { if (t[0] === 'factory') t[1] = '🏭 加工坊'; });
const _ff = TOWN_FN.factory;
TOWN_FN.factory = () => { _ff(); put(stage.firstChild, btn('🧶 毛線工坊', 800, 600, () => town('wool'), 'ok')); };
TOWN_FN.wool = () => woolShop();
delete FACTORY['鹽']; KIND['鹽'] = 'sea';   // 鹽改在漁港的鹽田曬,加工坊不再做
COLL_EXTRA['毛線製品'] = (q, has) => WOOLS.filter(w => has(w.n) && wd().pats.includes(w.id)).map(w => `<div style="margin:6px 0">${w.ic} <b>${zh(w.n)}</b> ${zh('做了 ' + (wd().made[w.id] || 0) + ' 個')}<div>${zh(w.k)}</div></div>`).join('');

/* ---------- 加工食品:開始做的時候,播一小段機器動畫,一步一步旁白 ---------- */
const MACHINE = { 麵粉: ['🪨', '石磨'], 麵條: ['🍜', '切麵機'], 醬油: ['🏺', '醬缸'], 冰糖: ['🎋', '榨汁機'], 黑糖: ['🎋', '榨汁機'], 海苔: ['♨️', '烘乾機'], 豆皮: ['🥛', '豆漿鍋'], 魚漿: ['🐟', '攪拌機'], 小魚乾: ['☀️', '曬魚架'], 白飯: ['🍚', '大鍋'], 米粉: ['🌾', '磨粉機'], 地瓜粉: ['🍠', '磨碎機'], 味噌: ['🏺', '發酵缸'], 豆腐: ['🥛', '壓豆腐'], 納豆: ['🫘', '發酵箱'], 柴魚片: ['🐟', '煙燻架'], 麻糬: ['🍡', '搗臼'], 抹茶: ['🍵', '石臼'], 蕎麥麵: ['🍜', '切麵機'] };
function machineAnim(k) {
  const m = MACHINE[k] || ['⚙️', '機器'], how = (FACTORY_HOW[k] || '').split(/[,、]/).filter(Boolean);
  const o = document.createElement('div'); o.className = 'overlay'; o.style.zIndex = 60;
  o.innerHTML = `<style>@keyframes mcs{0%,100%{transform:translateX(-5px) rotate(-3deg)}50%{transform:translateX(5px) rotate(3deg)}}</style><div style="position:absolute;left:260px;top:170px;width:500px;height:400px;background:#eef3f8;border:6px solid #8a9ab0;border-radius:26px;text-align:center"><div style="font-size:34px;margin-top:10px">${zh(m[1])}</div><div style="font-size:130px;line-height:1.3;animation:mcs .35s infinite">${m[0]}</div><div id="mcl" style="font-size:26px;padding:0 20px"></div></div>`;
  stage.appendChild(o); let i = 0; const L = o.querySelector('#mcl'), tick = () => { if (i < how.length) { L.innerHTML += `<div>${zh((i + 1) + '. ' + how[i])}</div>`; tone(300 + i * 90, .12, 'square', .04); i++; } };
  tick(); const iv = setInterval(() => { tick(); if (i >= how.length) { clearInterval(iv); setTimeout(() => o.remove(), 1200); } }, 1000);
  o.onclick = () => { clearInterval(iv); o.remove(); }; say(k + ':' + how.join(','), 'guide');
}
