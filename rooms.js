/* B 階段:主畫面環狀狀態、我的家 6 間房、拖曳餵食、雙鰻互動、書櫃、佈置、打掃、撿垃圾。
   圖片規則:一律先用程式畫的備援(文字/Emoji/SVG),img/ 下的圖檔載入成功才換上去,所以圖還沒生成也能玩。 */
const ROOMS = {
  hall:   { n: '大廳',   ic: '🛋️', bg: 'home/room_hall.jpg' },
  kitchen:{ n: '廚房',   ic: '🍳', bg: 'home/room_kitchen.jpg' },
  bed:    { n: '臥室',   ic: '🛏️', bg: 'home/bedroom/room_night.jpg' },   // 白天用 room_day.jpg(bedBg)
  bath:   { n: '浴室',   ic: '🛁', bg: 'home/bathroom/room_day.jpg' },
  coll:   { n: '收藏室', ic: '📚', bg: 'home/room_collection.jpg' }
};
const NEED_ROOM = { mood: 'hall', hunger: 'kitchen', thirst: 'kitchen', sleep: 'bed', energy: 'bed', clean: 'bath' };
const RING_IMG = { mood: 'ring_mood', hunger: 'ring_hunger', thirst: 'ring_thirst', sleep: 'ring_sleep', energy: 'ring_energy', clean: 'ring_clean' };
const MAIN_IMG = { '🏡': 'btn_home', '🏘️': 'btn_town', '🎮': 'btn_arcade', '🧭': 'btn_adventure' };

/* ---------- 台詞(每情境 2 句;a=鰻 A 活潑冒險家、b=鰻 B 溫柔小學者)。tools/gen_b_voice.js 會把它們輸出成語音清單 ---------- */
const LINES = {
  pet:   { a: ['嘿嘿,再摸一下!', '好癢好癢,哈哈哈!'], b: ['嗯,好舒服喔。', '你的手好溫暖。'] },
  ball:  { a: ['看我接球!衝啊!', '再丟遠一點,我追得到!'], b: ['我接到了,輕輕的。', '丟球好好玩,我們再來一次。'] },
  pair:  { a: ['小斑,我們來比賽跳舞!', '一起玩最好玩了!'], b: ['我們一起跳舞吧,輕輕的。', '有你陪我,我好開心。'] },
  sport: { a: ['伸展伸展,再來游十圈!', '流汗了,好過癮!'], b: ['慢慢伸展,不要受傷喔。', '運動完要記得喝水。'] },
  fed:   { a: ['好好吃,我要長肌肉了!', '哇,吃飽了有力氣!'], b: ['謝謝你,好好吃喔。', '嗯,味道好特別。'] },
  veg:   { a: ['我想吃點蔬菜,才會長得壯。', '甜的吃太多了,來點青菜吧!'], b: ['我想吃一點蔬菜,可以嗎?', '甜點好好吃,可是蔬菜也很重要喔。'] },
  drink: { a: ['咕嚕咕嚕,好爽快!', '哈,水真好喝!'], b: ['謝謝,我不渴了。', '喝水對身體很好喔。'] },
  clean: { a: ['乾乾淨淨,閃亮亮!', '打掃完好有成就感!'], b: ['亮晶晶的,真漂亮。', '家裡乾淨,心情也變好了。'] },
  trash: { a: ['垃圾丟對桶,海洋更乾淨!', '我是淨灘小尖兵!'], b: ['謝謝你,小魚們也會開心。', '分類回收,地球會謝謝你。'] },
  hi:    { a: ['歡迎回家!今天要去哪裡冒險?', '你來啦,我等好久了!'], b: ['歡迎回來,今天過得好嗎?', '你來了,我好高興。'] }
};
/* 料理讚美(19 句):旁白每級 1、鰻 A 每級 2、鰻 B 每級 2,另鰻 A「蛋白質最愛」2、鰻 B「甜點最愛」2 */
const PRAISE = {
  guide: ['這道菜做得不錯,看起來很可口。', '真好吃!你的手藝越來越好了。', '太完美了,簡直像大廚做的!'],
  a: [['好吃,我吃光光!', '嗯,有力氣了!'], ['哇,超級好吃!', '再來一份我也吃得下!'], ['完美!我要把它吃到一粒都不剩!', '這是我吃過最棒的!']],
  b: [['謝謝你,味道很溫暖。', '嗯,我喜歡這個味道。'], ['好好吃喔,我好幸福。', '真的很好吃,謝謝你。'], ['太美味了,我會一直記得的。', '好完美喔,我捨不得吃完。']],
  favA: ['有肉有魚有蛋,我最愛了!', '蛋白質幫助長肌肉,我要多吃!'],
  favB: ['甜甜的點心,我最愛了。', '這個甜點,我可以吃一整天。']
};
const BED_GUIDE = [
  '天氣熱的時候,開電風扇比開冷氣更省電喔。', '冷氣不要開太冷,二十六度左右最舒服。', '天氣冷的時候,蓋好棉被,身體就暖暖的。',
  '睡覺前先刷牙,牙齒才不會蛀掉。', '睡前上個廁所,晚上才不會被吵醒。', '換上專屬的睡衣,身體就知道該睡覺了。',
  '睡覺的時候關掉燈,眼睛和身體都能好好休息。', '好了,大家晚安,祝你有個好夢。', '早安!新的一天開始了。',
  '睡飽飽的鰻,今天特別有精神!', '午睡一下下,下午會更有活力。', '花園鰻白天住在沙洞裡,只把身體探出來吃東西,有危險就縮回去。',
  '除濕會把空氣裡的水氣收集起來,房間乾乾爽爽,衣服和棉被也比較不會發霉。'
];
const CLEAN_GUIDE = {
  hall: '地板常常掃一掃,灰塵就不會讓人打噴嚏。', kitchen: '用完的碗盤要馬上洗,細菌才不會越來越多。', bed: '起床後把棉被摺好,房間看起來就很整齊。',
  bath: '浴室潮濕,要常常刷洗,才不會長黴菌。', closet: '衣服摺整齊,找起來才快,也不容易皺。', coll: '書本常常撣灰塵,才能保存得更久。'
};
const BINS = { gen: '一般垃圾', plastic: '塑膠', can: '鐵鋁罐', paper: '紙類' };
const TRASH = [
  { n: '寶特瓶', ic: '🧴', b: 'plastic', k: '寶特瓶是塑膠做的,要壓扁、拿去回收。' }, { n: '塑膠袋', ic: '🛍️', b: 'plastic', k: '塑膠袋掉進海裡,海龜會把它當成水母吃下去。' },
  { n: '鋁罐', ic: '🥫', b: 'can', k: '鋁罐可以回收再做成新的罐子。' }, { n: '漁網', ic: '🕸️', b: 'gen', k: '被丟掉的漁網會纏住魚和海龜,叫做幽靈漁網。' },
  { n: '吸管', ic: '🥤', b: 'gen', k: '吸管很小,卻很難回收,可以少用一根。' }, { n: '舊報紙', ic: '📰', b: 'paper', k: '紙張回收後可以再變成新的紙。' }
];
const DECOR = [
  { id: 'plant', ic: '🪴', n: '盆栽', w: 'in', k: '綠色的植物讓房間更清新。' }, { id: 'lamp', ic: '🏮', n: '燈籠', w: 'in', k: '燈籠是節慶時常見的裝飾。' },
  { id: 'clock', ic: '🕰️', n: '時鐘', w: 'in', k: '時鐘告訴我們現在幾點。' }, { id: 'frame', ic: '🖼️', n: '畫框', w: 'in', k: '把喜歡的畫掛起來,房間就有自己的風格。' },
  { id: 'coral', ic: '🪸', n: '珊瑚', w: 'sea', k: '珊瑚是小動物,也是許多魚的家。' }, { id: 'shell', ic: '🐚', n: '貝殼', w: 'sea', k: '貝殼是軟體動物的房子。' },
  { id: 'weed', ic: '🌿', n: '海草', w: 'sea', k: '海草床是小魚小蝦的育嬰室。' }, { id: 'star', ic: '⭐', n: '海星', w: 'both', k: '海星有五隻腕,斷了還會長回來。' },
  { id: 'gem', ic: '💎', n: '亮晶晶', w: 'both', k: '亮晶晶的東西最吸引鰻的目光。' }
];
const CAT = [['全穀', '🌾'], ['蛋白質', '🥚'], ['蔬菜', '🥬'], ['水果', '🍎'], ['甜點', '🍰'], ['料理', '🍱']];
function foodCat(n) {
  if (/蛋|肉|魚|蝦|豆|雞|豬|牛|蟹|貝|鴨/.test(n)) return '蛋白質'; if (/米|麵|粉|飯|麥|玉米|地瓜|薯|芋/.test(n)) return '全穀';
  if (/果|莓|瓜|橘|柑|蕉|梨|桃|蘋|柚|李|荔|芒/.test(n)) return '水果'; if (/糖|蜜|蛋糕|冰|餅|巧克力|布丁|奶/.test(n)) return '甜點'; return '蔬菜';
}

/* ---------- 共用:圖片換上去(失敗就維持備援)、拖曳 ---------- */
// 載入過的圖留在 UPG(不讓快取被清掉);再用到就同步換上,畫面不會先閃出程式畫的備援
const UPG = {};
function upg(path, ok) { const im = new Image(); im.decoding = 'sync'; im.src = 'img/' + path; if (UPG[path] && im.complete) return ok(im); im.onload = () => { UPG[path] = im; ok(im); }; }
const imgT = (path, st) => `<img src="img/${path}" style="${st}" draggable="false">`;
const imgE = (path, st, ic) => `<img src="img/${path}" style="${st}" draggable="false" onerror="this.outerHTML='${ic}'">`;      // 直接寫進 innerHTML 用:圖載不到就換回 Emoji
// 房間固定家具圖 [檔名, left, top, 寬度](依圖裡物體的實際範圍量好,腳踩在地板線 y≈590;載入成功才放,沒有就維持空房)
const FURN = { kitchen: [['fridge', -34, 191, 456]] };   // 浴室的浴缸畫在背景裡,馬桶、毛巾在 bath.js 補上
// 臥室家具(img/home/bedroom,每張都是 1344×756 的透明整張圖,同一組的狀態圖位置對齊):[left, top, 整張圖的寬];睡覺場景(life2.js)和佈置模式共用
const BEDRM = { ac: [640, 40, 380], wd: [374, 177, 306], fan: [752, 335, 216], fanBig: [464, 321, 560], table: [-109, 432, 420], lamp: [-49, 359, 341], bed: [108, 204, 882], fold: [356, 394, 258], flat: [203, 380, 477] };   // 風扇圖自帶插座:位置要讓它蓋住背景畫的插座(941,552)
FURN.bed = [['ac_off', 'ac'], ['wardrobe_closed', 'wd'], ['fan2_off', 'fan'], ['table', 'table'], ['lamp_off', 'lamp'], ['bed', 'bed'], ['blanket_fold', 'fold']].map(([f, k]) => ['bedroom/' + f, ...BEDRM[k]]);
const bedBg = () => 'home/bedroom/room_' + (inNight() ? 'night' : 'day') + '.jpg';   // 白天(會出現「午睡」的時段)窗外是藍天
// 佈置家具的圖檔對照:沒列在這裡的用 home/decor_<id>.png;[路徑, 圖寬]
const DECOR_IMG = { sh_mirror: ['home/mirror.png', 130] };
function eelSay(sit, key = S.active) { const L = LINES[sit]; if (!L) return; const t = rand(L[key]); toast(t, 1500); say(t, key === 'a' ? 'eelA' : 'eelB'); }
function hearts(el, n = 3) {
  for (let i = 0; i < n; i++) { const h = document.createElement('div'); h.textContent = '❤️'; h.style.cssText = `position:absolute;left:${el.offsetLeft + 80 + i * 40}px;top:${el.offsetTop + 20}px;font-size:34px;z-index:9;transition:all 1s;opacity:1;pointer-events:none`; el.parentNode.appendChild(h); requestAnimationFrame(() => { h.style.transform = 'translateY(-90px)'; h.style.opacity = 0; }); setTimeout(() => h.remove(), 1100); }
}
// 從 down 事件開始拖一個影子,放開時回傳放開位置下面的元素
function dragGhost(e, html, drop) {
  if (e.button && e.button !== 0) return;
  e.preventDefault();
  const pid = e.pointerId, g = document.createElement('div');
  g.style.cssText = 'position:fixed;z-index:9999;pointer-events:none;font-size:56px;transform:translate(-50%,-50%);opacity:.92';
  g.innerHTML = html; document.body.appendChild(g);
  const mv = ev => { if (ev.pointerId !== pid) return; ev.preventDefault(); g.style.left = ev.clientX + 'px'; g.style.top = ev.clientY + 'px'; };
  mv(e);
  const up = ev => {
    if (ev.pointerId !== pid) return;
    removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
    g.remove(); drop(document.elementFromPoint(ev.clientX, ev.clientY), ev);
  };
  addEventListener('pointermove', mv, { passive: false }); addEventListener('pointerup', up); addEventListener('pointercancel', up);
}
function homeData() { const H = S.home = S.home || {}; H.dirt = H.dirt || {}; H.decor = H.decor || {}; H.trash = H.trash || { day: null, n: 0 }; H.ate = H.ate || []; return H; }

/* ---------- 主畫面:狀態圖、主按鈕、太陽、沙洞、髒度、垃圾 ---------- */
/* ---------- 主畫面左邊:六角星狀態圖(心情、飽足、水分、精神、體力、清潔)。一眼看出哪一角縮進去了;點一下看數字,每一項都有「去照顧」 ---------- */
const STAT_IC = ic => UI_ICON[ic] ? uiImg(UI_ICON[ic], 'ri') : ic;
function ringsHTML(e) {
  const c = 92, R = 54, Ri = 72, ang = i => (-90 + i * 60) * Math.PI / 180, P = (r, i) => (c + r * Math.cos(ang(i))).toFixed(1) + ',' + (c + r * Math.sin(ang(i))).toFixed(1);
  const hex = r => STATS.map((_, i) => P(r, i)).join(' '), at = (k, i) => P(8 + (R - 8) * Math.max(0, Math.min(100, e[k])) / 100, i);
  const dots = STATS.map(([k], i) => e[k] < 35 ? `<circle cx="${at(k, i).split(',')[0]}" cy="${at(k, i).split(',')[1]}" r="6" fill="#e8604c" stroke="#fff" stroke-width="2"/>` : '').join('');
  const icons = STATS.map(([k, ic], i) => { const [x, y] = P(Ri, i).split(',').map(Number); return `<span class="rai${e[k] < 35 ? ' low' : ''}" data-k="${k}" style="left:${(x - 14).toFixed(1)}px;top:${(y - 14).toFixed(1)}px">${STAT_IC(ic)}</span>`; }).join('');
  return `<div class="radar" title="狀態"><svg width="184" height="184" viewBox="0 0 184 184">${[1, 2 / 3, 1 / 3].map(f => `<polygon points="${hex(R * f)}" fill="${f === 1 ? '#fffdf2' : 'none'}" stroke="#e2cf9a" stroke-width="2"/>`).join('')}<path d="${STATS.map((_, i) => `M${c},${c}L${P(R, i)}`).join('')}" stroke="#e2cf9a" stroke-width="1.5" fill="none"/><polygon points="${STATS.map(([k], i) => at(k, i)).join(' ')}" fill="rgba(95,195,107,.6)" stroke="#3f9a50" stroke-width="3" stroke-linejoin="round"/>${dots}</svg>${icons}</div>`;
}
function radarMenu() {
  const e = S.eels[S.active];
  const o = overlay('狀態', STATS.map(([k, ic, lb]) => { const v = Math.round(e[k]); return `<div class="row" style="font-size:24px"><span style="width:44px;text-align:center;font-size:30px">${STAT_IC(ic)}</span>${zh(lb)}<div class="bar ${v < 35 ? 'low' : ''}" style="position:static;width:230px;margin-left:auto;padding-top:6px">${v}%<i><b style="width:${v}%"></b></i></div><button class="btn" data-k="${k}" style="margin-left:14px">${zh('去照顧')}</button></div>`; }).join(''), null, '關閉');
  o.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { o.remove(); myHome(NEED_ROOM[b.dataset.k]); });
}
// 狀態圖預設縮成小圖:點小圖展開;展開後點圖示去照顧、點圖本身看數字、點其他地方收回
stage.addEventListener('click', ev => {
  if (ev.target.closest('.overlay')) return;
  const r = ev.target.closest('.radar');
  if (!r) { stage.querySelectorAll('.radar.open').forEach(x => x.classList.remove('open')); return; }
  SND.pop();
  if (!r.classList.contains('open')) r.classList.add('open');
  else { const i = ev.target.closest('.rai'); if (i) myHome(NEED_ROOM[i.dataset.k]); else radarMenu(); }
});
function upgRings(sc) { if (!HOME_PHOTO) return; sc.querySelectorAll('.ring').forEach(r => upg('ui/' + RING_IMG[r.dataset.k] + '.png', im => { r.querySelector('span').innerHTML = imgT('ui/' + RING_IMG[r.dataset.k] + '.png', 'width:36px;height:36px'); })); }
const HOME_PHOTO = false;   // 主畫面的按鈕、圖示、太陽維持 B 貼紙風;背景與沙洞一律用寫實圖(upgradeHome)
function upgradeHome(sc) {
  if (HOME_PHOTO) upgradeHomePhoto(sc);
  burrowFit(sc);   // 背景(和「佈置海底」同一張,依時段換)在 home() 的 screen 就放了;鰻從寫實沙洞探出頭
  homeData().decor.sea && placeDecor(sc, 'sea', false);
  setTimeout(() => { if (!sc.isConnected || !sc.querySelector('#lvb')) return; dirtTick(); if (!dirtGate()) spawnTrash(sc); }, 0);   // 等主畫面建完才檢查,才不會中途被打掃畫面換掉
}
function upgradeHomePhoto(sc) {
  upgRings(sc);
  sc.querySelectorAll('.homebtns .btn').forEach(b => { const em = Object.keys(MAIN_IMG).find(k => b.textContent.includes(k)); if (em) upg('ui/' + MAIN_IMG[em] + '.png', () => { b.innerHTML = b.innerHTML.replace(em, imgT('ui/' + MAIN_IMG[em] + '.png', 'height:40px;vertical-align:middle')); }); });
  const xb = sc.querySelector('#xpb'); if (xb) { const f = xpLeft() / XP_CAP, n = f > .5 ? 'sun_full' : f > 0 ? 'sun_half' : 'sun_set'; upg('ui/' + n + '.png', () => { xb.innerHTML = xb.innerHTML.replace(/☀️|🌙/, imgT('ui/' + n + '.png', 'height:28px;vertical-align:middle')); }); }
}

/* ---------- 主畫面背景:依時間(早晨/白天/黃昏/夜晚)換海底背景,當 screen() 的第 3 個參數;圖載入失敗就換回程式畫的草地 ---------- */
const homeBg = () => 'backgrounds/home_' + todPhase() + '.jpg';
/* ---------- 沙洞:立體沙洞圖(1024 見方)分兩層,鰻夾在中間。後層在鰻後面,前層在鰻前面並把洞口挖空,鰻就像從洞裡冒出來。
   洞心對齊鰻外框的底邊中央(外框底邊 = 洞心橫線);副角用同一張圖等比例縮小。圖載入失敗就維持原本程式畫的小沙丘。 ---------- */
const BURROW = { hx: 503, hy: 420, rx: 78, ry: 36 };   // 洞口在圖上的中心與半徑(圖 1024×1024)
function burrowFit(sc, list = [['#me', '#mdm', .6], ['#ot', '#mdo', .28]]) {      // [鰻, 沙丘, 沙洞圖縮放]
  upg('home/sand_burrow.png', () => list.forEach(([we, me, s]) => {
    const w = sc.querySelector(we), m = sc.querySelector(me); if (!w || !m || !sc.isConnected) return;
    const B = BURROW, cx = w.offsetLeft + w.offsetWidth / 2, cy = w.offsetTop + w.offsetHeight, W = 1024 * s;
    if (!w.querySelector('.eel.noimg')) w.style.left = (w.offsetLeft + (100 - EEL_HOLE_X) * w.offsetWidth / 200) + 'px';   // 新鰻圖身體是彎的:洞口高度的身體在框內 x≈76(框寬 200),整隻往右移,身體才對準洞心
    const box = 'position:absolute;pointer-events:none;left:' + (cx - B.hx * s) + 'px;top:' + (cy - B.hy * s) + 'px;width:' + W + 'px;height:' + W + 'px';
    w.style.height = (w.offsetHeight + B.ry * s) + 'px';   // 外框多伸到洞口前緣,鰻才能沉進洞裡
    const sk = w.firstElementChild; if (sk) { sk.style.position = 'relative'; sk.style.top = (B.ry * s + 10) + 'px'; }
    const fade = 'linear-gradient(#000,#000 calc(100% - ' + B.ry * s * 2 + 'px),transparent 100%)'; w.style.webkitMaskImage = fade; w.style.maskImage = fade;   // 鰻底部漸淡進洞裡的暗處   // 鰻整隻再下沉,圓圓的尾端藏到洞口前緣以下,不會露出一圈圓邊
    const back = document.createElement('div'); back.style.cssText = box; back.innerHTML = imgT('home/sand_burrow.png', 'width:100%'); w.before(back);
    const ex = B.hx * s, ey = B.hy * s, rx = B.rx * s, ry = B.ry * s;   // 前層:只留洞心橫線以下,再用橢圓遮罩把洞口挖空(不用 clip-path:path(),舊版 Safari 不支援)
    const mk = `radial-gradient(ellipse ${rx}px ${ry}px at ${ex}px 0,transparent 96%,#000 100%)`;
    m.style.cssText = 'position:absolute;pointer-events:none;overflow:hidden;left:' + (cx - B.hx * s) + 'px;top:' + cy + 'px;width:' + W + 'px;height:' + (W - ey) + 'px;-webkit-mask-image:' + mk + ';mask-image:' + mk;
    m.innerHTML = imgT('home/sand_burrow.png', 'position:absolute;left:0;top:-' + ey + 'px;width:' + W + 'px');
  }));
}
/* ---------- 打掃:遊玩時間讓房間變髒;只提醒、不擋主畫面(有點髒提醒一次、很髒再提醒一次,打掃完重新算) ---------- */
const DIRT_ON = false;   // 打掃先關閉(髒度存檔保留):不變髒、不提醒、沒有打掃鈕、不擋房間功能、商店不賣清潔用品。要開放改成 true
function dirtTick() {
  if (!DIRT_ON) return;
  const H = homeData(), now = gNow(), dt = Math.min(30, Math.max(0, (now - (H.dirtT || now)) / 6e4)); H.dirtT = now;
  Object.keys(ROOMS).forEach(r => { H.dirt[r] = Math.min(100, (H.dirt[r] || 0) + dt * 0.8); });
}
function dirtyMax() { const H = homeData(); return Object.keys(ROOMS).sort((a, b) => (H.dirt[b] || 0) - (H.dirt[a] || 0))[0]; }
function dirtGate() {
  if (!DIRT_ON) return false;
  const H = homeData(), r = dirtyMax(), d = H.dirt[r] || 0, w = H.warned || 0;
  if (d >= 100 && w < 2) { H.warned = 2; toast('🧹 ' + ROOMS[r].n + '好髒了,有空去打掃吧!', 2600); }
  else if (d >= 50 && !w) { H.warned = 1; toast('🧹 ' + ROOMS[r].n + '有點髒了,有空打掃一下喔', 2200); }
  return false;      // 不會擋住主畫面
}
function cleanRoom(id, forced) {
  const R = ROOMS[id], sc = screen('bg-home', `<div class="say" style="left:260px;top:14px;font-size:24px;padding:0 20px">🧹 ${zh('打掃' + R.n + ':點髒髒的地方')}</div>`, R.bg);
  const N = 6; let left = N;
  for (let i = 0; i < N; i++) {
    const s = document.createElement('div'); s.textContent = '🟤'; let hp = S.shop && S.shop.own && S.shop.own.broom ? 2 : 3;   // 買了好掃把少打一下
    s.style.cssText = `position:absolute;left:${110 + (i % 3) * 300 + Math.random() * 60}px;top:${170 + Math.floor(i / 3) * 230 + Math.random() * 60}px;font-size:88px;cursor:pointer;transition:opacity .2s,transform .2s;user-select:none`;
    s.onpointerdown = () => { SND.pop(); hp--; s.style.opacity = hp / 3; s.style.transform = 'scale(' + (0.6 + hp * .13) + ')'; if (hp <= 0) { s.textContent = '✨'; s.style.opacity = 1; s.style.transform = 'none'; s.onpointerdown = null; setTimeout(() => s.remove(), 500); if (--left === 0) doneClean(id); } };
    sc.appendChild(s);
  }
  if (!forced) backBtn(sc, () => roomScreen(id));
}
function doneClean(id) {
  homeData().dirt[id] = 0; homeData().warned = 0; Object.values(S.eels).forEach(e => add(e, 'mood', 8)); earn(10, 'twd', '打掃'); SND.ok(); save();
  toast('✨ 亮晶晶!零用錢 +10 元', 2200); setTimeout(() => say(CLEAN_GUIDE[id], 'guide'), 700); setTimeout(() => eelSay('clean'), 3200); setTimeout(() => myHome(id), 4200);
}

/* ---------- 撿垃圾彩蛋:主畫面每天最多 3 次,拖進正確的回收桶 ---------- */
function spawnTrash(sc) {
  const T = homeData().trash, d = gDay(); if (T.day !== d) { T.day = d; T.n = 0; }
  if (T.n >= 3 || Math.random() > 0.4) return;
  T.n++; save();
  const it = rand(TRASH), el = document.createElement('div');
  el.textContent = it.ic; el.style.cssText = `position:absolute;left:${120 + Math.random() * 120}px;top:${520 + Math.random() * 40}px;font-size:52px;cursor:pointer;z-index:4;animation:wig 2s infinite`;
  el.onclick = () => trashGame(it, el); sc.appendChild(el);
}
function trashGame(it, el) {
  let done = 0;   // 答對一次就好:主畫面上的垃圾馬上拿掉,視窗關掉前再拖也不會重複加錢
  const o = overlay('撿垃圾', `<div style="text-align:center;font-size:24px">${zh('把「' + it.n + '」拖到正確的回收桶')}</div><div id="tg" class="drag" style="font-size:110px;text-align:center;touch-action:none;cursor:grab">${it.ic}</div>
    <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">${Object.keys(BINS).map(k => `<div data-bin="${k}" style="width:190px;padding:18px 6px;border:4px dashed #b99;border-radius:18px;text-align:center;font-size:24px;background:#fff7d6">🗑️<br>${zh(BINS[k])}</div>`).join('')}</div>`);
  o.querySelector('#tg').onpointerdown = e => dragGhost(e, it.ic, t => {
    const b = t && t.closest && t.closest('[data-bin]'); if (!b) return;
    if (done) return;
    if (b.dataset.bin === it.b) { done = 1; if (el) el.remove(); earn(5, 'twd', '撿垃圾'); S.home.trashN = (S.home.trashN || 0) + 1; SND.ok(); save(); toast('答對了!+5 元', 1500); say(it.k, 'guide'); eelSay('trash'); setTimeout(() => { o.remove(); }, 2600); }
    else { SND.soft(); toast('再想想,這個應該放哪個桶?', 1500); }
  });
}

/* ---------- 佈置:房間與海底沙地。點一下選取(出現大小滑桿和「刪除」),拖曳移動;都在原畫面上就地更新,不重畫整個畫面(重畫會閃) ---------- */
const DC_MIN = 0.4, DC_MAX = 3;
function decorEl(sc, room, d, edit, ui) {
  const D = DECOR.find(x => x.id === d.id); if (!D) return null;
  const el = document.createElement('div'); el.textContent = D.ic; el.className = edit ? 'dc drag' : 'dc';
  const [dp, dw] = DECOR_IMG[D.id] || ['home/decor_' + D.id + '.png', 70];
  el.size = () => { el.style.fontSize = 60 * d.s + 'px'; const im = el.querySelector('img'); if (im) im.style.width = dw * d.s + 'px'; };
  el.style.cssText = `position:absolute;left:${d.x}px;top:${d.y}px;z-index:3;touch-action:none;cursor:${edit ? 'move' : 'pointer'};user-select:none`; el.size();
  upg(dp, () => { el.innerHTML = imgT(dp, ''); el.size(); });
  if (edit) el.onpointerdown = e => {
    if (e.button && e.button !== 0) return;
    e.preventDefault(); ui.pick(d);
    const pid = e.pointerId, sx = e.clientX, sy = e.clientY, ox = d.x, oy = d.y; let moved = 0;
    const mv = ev => {
      if (ev.pointerId !== pid) return;
      ev.preventDefault();
      if (Math.hypot(ev.clientX - sx, ev.clientY - sy) > 6) moved = 1;
      if (!moved) return;
      const k = stage.getBoundingClientRect().width / 1024;
      d.x = Math.min(Math.max(ox + (ev.clientX - sx) / k, 0), 940); d.y = Math.min(Math.max(oy + (ev.clientY - sy) / k, 40), 600);   // 不能拖出畫面或藏到底下的抽屜後面
      el.style.left = d.x + 'px'; el.style.top = d.y + 'px';
    };
    const up = ev => {
      if (ev.pointerId !== pid) return;
      removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
      if (moved) save();
    };
    addEventListener('pointermove', mv, { passive: false }); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }; else el.onclick = () => { SND.pop(); say(D.k, 'guide'); };
  sc.appendChild(el); return el;
}
function placeDecor(sc, room, edit) { (homeData().decor[room] || []).forEach(d => decorEl(sc, room, d, edit, null)); }
function decorMode(room) {
  const sc = roomScreen(room, true), H = homeData(), where = room === 'sea' ? 'sea' : 'in', all = DECOR.filter(d => d.w === 'both' || d.w === where), PER = 7;
  const list = H.decor[room] = H.decor[room] || [], els = new Map(); let sel = null, pg = 0;
  list.forEach(d => { d.x = Math.min(Math.max(d.x, 0), 940); d.y = Math.min(Math.max(d.y, 40), 600); });      // 以前能放到抽屜底下的,拉回看得到、點得到的範圍
  sc.querySelectorAll('.dc,.radar').forEach(x => x.remove());      // 狀態圖會蓋住左邊的佈置區,布置時先拿掉
  // 選到東西時出現的控制列:大小滑桿 + 刪除
  const bar = document.createElement('div'); bar.id = 'dcbar'; bar.className = 'say';
  bar.style.cssText = 'left:150px;top:66px;width:724px;padding:2px 20px;font-size:22px;display:none;align-items:center;gap:14px;z-index:6';
  bar.innerHTML = `<span>${zh('小')}</span><div id="dctr" class="drag" style="position:relative;flex:1;height:44px"><div style="position:absolute;left:0;right:0;top:18px;height:8px;border-radius:4px;background:#e2cf9a"></div><div id="dcth" style="position:absolute;top:4px;width:36px;height:36px;margin-left:-18px;border-radius:50%;background:#ffd75e;border:4px solid #f4b942;box-sizing:border-box"></div></div><span>${zh('大')}</span>`;
  const tr = bar.querySelector('#dctr'), th = bar.querySelector('#dcth');
  const mark = () => {
    els.forEach((e, d) => { e.style.outline = d === sel ? '4px dashed #ff9d2e' : ''; e.style.outlineOffset = '6px'; });
    bar.style.display = sel ? 'flex' : 'none';
    if (sel) th.style.left = (sel.s - DC_MIN) / (DC_MAX - DC_MIN) * 100 + '%';
  };
  const ui = { pick: d => { sel = d; mark(); } };
  tr.onpointerdown = e => {
    if (!sel) return;
    e.preventDefault(); try { tr.setPointerCapture(e.pointerId); } catch (x) { }
    const go = ev => { const r = tr.getBoundingClientRect(); sel.s = Math.round((DC_MIN + Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)) * (DC_MAX - DC_MIN)) * 20) / 20; els.get(sel).size(); mark(); };
    go(e); tr.onpointermove = go; tr.onpointerup = tr.onpointercancel = () => { tr.onpointermove = null; save(); };
  };
  const del = btn('🗑 刪除', 0, 0, () => { if (!sel) return; const i = list.indexOf(sel); if (i >= 0) list.splice(i, 1); els.get(sel).remove(); els.delete(sel); sel = null; save(); SND.pop(); mark(); }, '');
  del.style.position = 'static'; del.style.fontSize = '22px'; del.style.padding = '0 16px'; bar.appendChild(del);
  // 底下的抽屜:每頁 7 件,用左右箭頭換頁(以後拿到的紀念品、節慶限定、毛線作品會越來越多)
  const dr = document.createElement('div'); dr.id = 'dcdr'; dr.style.cssText = 'position:absolute;left:0;right:0;bottom:0;height:130px;background:rgba(255,247,214,.55);border-top:4px solid #e0c47a;display:flex;gap:10px;align-items:center;justify-content:center;z-index:5';
  const fillDr = () => {
    const pages = Math.max(1, Math.ceil(all.length / PER)); pg = Math.min(pg, pages - 1);
    const arrow = (t, dl, off) => `<button class="btn" data-pg="${dl}" style="position:static;font-size:30px;padding:0 16px;${off ? 'visibility:hidden' : ''}">${t}</button>`;
    dr.innerHTML = arrow('◀', -1, pg === 0) + all.slice(pg * PER, pg * PER + PER).map(d => `<div data-d="${d.id}" style="width:100px;font-size:54px;line-height:1.2;text-align:center;cursor:pointer;padding:4px 0;border-radius:14px;background:#fff"><div>${d.ic}</div><div style="font-size:16px;line-height:1.4">${zh(d.n)}</div></div>`).join('') + arrow('▶', 1, pg >= pages - 1);
    dr.querySelectorAll('[data-pg]').forEach(b => b.onclick = () => { SND.pop(); pg += +b.dataset.pg; fillDr(); });
    dr.querySelectorAll('[data-d]').forEach(c => c.onclick = () => {
      const d = { id: c.dataset.d, x: 420 + Math.random() * 120, y: 260 + Math.random() * 60, s: 1 };
      list.push(d); els.set(d, decorEl(sc, room, d, true, ui)); ui.pick(d); save(); SND.pop();
    });
  };
  fillDr();
  list.forEach(d => els.set(d, decorEl(sc, room, d, true, ui)));
  sc.onpointerdown = e => { if (sel && !e.target.closest('.dc,#dcbar,#dcdr,.btn,.ring')) { sel = null; mark(); } };      // 點空白處取消選取
  sc.appendChild(bar); sc.appendChild(dr);
  put(sc, btn('✔ 完成', 880, 14, () => room === 'sea' ? home() : roomScreen(room), 'ok'));
}

/* ---------- 我的家 ---------- */
function myHome(room) {
  if (room) return roomScreen(room);
  dirtTick(); const H = homeData();
  const sc = screen('bg-home', '', homeBg());   // 和主畫面同一張海底照片,進出不跳風格
  Object.keys(ROOMS).forEach((id, i) => {
    const r = ROOMS[id], c = document.createElement('div'); c.className = 'card'; const dirty = DIRT_ON && (H.dirt[id] || 0) >= 50;
    c.style.cssText = `left:${(i < 3 ? 60 : 210) + (i % 3) * 300}px;top:${130 + Math.floor(i / 3) * 210}px;width:260px;height:180px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:28px`;
    c.innerHTML = `<div style="font-size:64px">${r.ic}${dirty ? '<span style="font-size:30px">🟤</span>' : ''}</div><div>${zh(r.n)}</div>`;
    c.onclick = () => { SND.pop(); roomScreen(id); }; sc.appendChild(c);
  });
  backBtn(sc, () => home());
  put(sc, btn('🌊 佈置海底', 20, 14, () => decorMode('sea'), ''));
  put(sc, Object.assign(document.createElement('div'), { className: 'say', innerHTML: zh('我的家'), style: 'left:0;right:0;margin:0 auto;width:fit-content;top:14px;font-size:26px;padding:0 20px' }));
}
function roomScreen(id, noButtons) {
  if (id === 'bed' && !noButtons) return sleepRoom();   // 臥室就是睡覺場景(life2.js);佈置模式才用這裡的空房+家具
  if (id === 'bath' && !noButtons) return bathRoom();   // 浴室場景在 bath.js
  const R = ROOMS[id] || { n: '海底', ic: '🌊', bg: '' }, e = S.eels[S.active], ok = S.active === 'a' ? 'b' : 'a', o = S.eels[ok]; dirtTick();
  const hall = id === 'hall', kit = id === 'kitchen', sea = id === 'sea', big = hall ? 'left:250px;top:190px' : sea ? 'left:380px;top:150px' : 'left:380px;top:190px';   // 房間裡整隻鰻站在地板上(尾巴約在 y585);海底從沙裡探出來,下緣淡出
  // 家具和背景一起寫進畫面(擺在背景之後、鰻與按鈕之前),不會晚一拍才冒出來;圖載不到就拿掉,維持空房
  const furn = (FURN[id] || []).map(([f, l, t, w]) => `<img src="img/home/${f}.png" alt="" draggable="false" decoding="sync" style="position:absolute;left:${l}px;top:${t}px;width:${w}px;pointer-events:none" onerror="this.remove()">`).join('');
  const sc = screen('bg-home', furn + ringsHTML(e) + `<div class="say" style="left:0;right:0;margin:0 auto;width:fit-content;top:14px;font-size:26px;padding:0 20px">${R.ic} ${zh(R.n)}</div>
    ${id === 'bed' ? '' : `<div class="eelw wiggle" id="me" style="${big};width:250px;height:${sea ? 350 : 410}px;overflow:hidden${sea ? ";-webkit-mask-image:linear-gradient(#000 78%,transparent);mask-image:linear-gradient(#000 78%,transparent)" : ""}">${eelSVG(S.active, e.outfit, 250)}</div>`}
    ${hall ? `<div class="eelw small wiggle" id="ot" style="left:620px;top:307px;width:160px;height:262px;overflow:hidden;animation-delay:-1s">${eelSVG(ok, o.outfit, 160)}</div><div id="ball" style="position:absolute;left:520px;top:440px;font-size:44px;z-index:3;transition:all .6s">⚽</div>` : ''}`, id === 'bed' ? bedBg() : id === 'bath' ? bathBg() : R.bg || homeBg());   // 海底佈置畫面用主畫面背景;臥室佈置時鰻不站在房間裡
  upgRings(sc);
  if (id !== 'sea') placeDecor(sc, id, false);
  if (noButtons) return sc;
  backBtn(sc, () => myHome());
  const bar = put(sc, Object.assign(document.createElement('div'), { className: 'homebtns' }));
  const A = (l, f, c = '') => { const b = btn(l, 0, 0, f, c); b.style.position = 'static'; bar.appendChild(b); return b; };
  const dirty = DIRT_ON ? (homeData().dirt[id] || 0) : 0;
  if (DIRT_ON) A('🧹 打掃', () => cleanRoom(id)); A('🎨 佈置', () => decorMode(id));
  const need = f => () => { if (dirty >= 80) { toast('這間房很髒,先打掃一下吧!', 1800); say('這間房很髒,先打掃一下吧!', 'guide'); } else f(); };
  if (hall) hallRoom(sc, e, o, ok, A);
  if (kit) { A('🍱 拖曳餵食', need(() => feedDrag()), 'ok'); A('🍳 料理', need(() => cookMenu())); }
  if (id === 'coll') A('📚 書櫃', () => bookshelf());
  if (!hall && !kit) {}
  return sc;
}

/* ---------- 大廳:摸頭、丟球、運動、雙鰻互動 ---------- */
function hallRoom(sc, e, o, ok, A) {
  const me = sc.querySelector('#me'), ot = sc.querySelector('#ot'), ball = sc.querySelector('#ball');
  me.onclick = () => { shy(me); add(e, 'mood', 2); hearts(me, 2); eelSay('pet'); save(); eelMood(me, 'happy', 2200); };
  ot.onclick = () => { add(o, 'mood', 2); hearts(ot, 2); eelSay('pet', ok); save(); eelMood(ot, 'happy', 2200); };
  const pair = auto => { [e, o].forEach(x => add(x, 'mood', auto ? 4 : 8)); hearts(me, 4); [me, ot].forEach(w => eelMood(w, 'happy', 2400)); ['me', 'ot'].forEach(i => sc.querySelector('#' + i).classList.add('hop')); setTimeout(() => ['me', 'ot'].forEach(i => { const n = sc.querySelector('#' + i); n && n.classList.remove('hop'); }), 1200); eelSay('pair', S.active); setTimeout(() => eelSay('pair', ok), 1800); careXP('feed'); save(); };
  A('⚽ 丟球', () => { ball.style.left = '700px'; ball.style.top = '400px'; setTimeout(() => { ball.style.left = '330px'; }, 700); setTimeout(() => { ball.style.left = '520px'; ball.style.top = '440px'; }, 1400); [e, o].forEach(x => add(x, 'mood', 6)); eelSay('ball', S.active); [me, ot].forEach(w => eelMood(w, 'happy', 2400)); save(); });
  A('🏊 運動', () => { if (e.energy < 25) { toast('體力不夠了,先休息一下', 1600); return; } add(e, 'energy', -12); add(e, 'mood', 8); add(e, 'hunger', -5); hearts(me, 2); eelSay('sport'); save(); });
  A('💞 一起玩', () => pair(false), 'ok');
  A('⭐ 技能', () => magicMenu());
  if (e.mood >= 80 && o.mood >= 80) setTimeout(() => { if (document.getElementById('ball')) pair(true); }, 900);   // 兩隻心情都高:自動一起玩
}

/* ---------- 廚房:拖曳餵食(冰箱 6 類)+ 水龍頭 ---------- */
function feedDrag() {
  const e = S.eels[S.active], sc = roomScreen('kitchen', true), key = S.active; let tab = '蛋白質', cup = false, pg = 0;
  sc.querySelector('#me').style.top = '70px';   // 下面是食物抽屜,鰻往上擺,下半身藏在抽屜後面
  const dr = document.createElement('div'); dr.style.cssText = 'position:absolute;left:0;right:0;top:380px;bottom:0;background:rgba(255,247,214,.96);border-top:4px solid #e0c47a;z-index:5;padding:8px 12px;box-sizing:border-box';
  sc.appendChild(dr);
  const items = c => {
    if (c === '料理') return Object.keys(S.dishes).filter(k => S.dishes[k] > 0).map(k => ({ n: k, left: S.dishes[k], dish: 1 }));
    const b = BASICS.filter(x => foodCat(x.n) === c).map(x => ({ n: x.n, hun: x.hun, basic: 1 }));
    return b.concat(Object.keys(S.inv).filter(k => S.inv[k] > 0 && foodCat(k) === c).map(k => ({ n: k, left: S.inv[k], inv: 1 })));
  };
  const eat = it => {
    if (e.hunger >= 98) { SND.soft(); toast('我吃飽了!', 1400); return say('我吃飽了,謝謝你!', key === 'a' ? 'eelA' : 'eelB'); }
    const c = it.dish ? '料理' : foodCat(it.n);
    if (it.dish) { dishEat(it.n); S.dishes[it.n]--; add(e, 'hunger', 40); add(e, 'mood', DISH_MOOD[lastDishGrade]); e.love += 2; } else if (it.inv) { invAdd(it.n, -1); add(e, 'hunger', 12); add(e, 'mood', 2); } else add(e, 'hunger', it.hun);
    const H = homeData(); H.ate.push(c); H.ate = H.ate.slice(-6); add(e, 'clean', -2); if (DIRT_ON) H.dirt.kitchen = Math.min(100, (H.dirt.kitchen || 0) + 3);
    const last3 = H.ate.slice(-3);
    if (last3.length === 3 && last3.every(x => x === '甜點')) eelSay('veg', key); else {
      const mix = new Set(H.ate).size >= 4; add(e, 'mood', mix ? 8 : 3);
      const t = it.dish ? dishPraise(it.n, key) : rand(LINES.fed[key]);
      toast(t, 1500); say(t, key === 'a' ? 'eelA' : 'eelB');
    }
    careXP('feed'); SND.ok(); save(); hearts(sc.querySelector('#me'), 1); eelMood(sc.querySelector('#me'), 'eat', 2200); draw();
  };
  const draw = () => {
    // 東西多的時候分頁(每頁 10 個(2 列)、右邊翻頁);抽屜裡的東西是拖曳來源,不能用手指上下滑
    const all = items(tab), pages = Math.max(1, Math.ceil(all.length / 10)); pg = Math.min(pg, pages - 1); const list = all.slice(pg * 10, pg * 10 + 10);
    // 右邊一欄:裝水 + 翻頁(標籤列加上裝水鈕會擠成兩行,抽屜就不夠高)
    const side = `<div style="flex:none;width:150px;display:flex;flex-direction:column;align-items:center;gap:8px"><button class="btn drag" id="fq" style="position:static;font-size:20px;padding:2px 10px;white-space:normal;line-height:1.3;background:#d8f0ff;touch-action:none">${cup ? imgE('home/cup.png', 'height:44px;vertical-align:middle', '🥛') : imgE('home/faucet.png', 'height:44px;vertical-align:middle', '🚰')}<br>${zh(cup ? '杯子裝滿了(拖給鰻)' : '裝水')}</button>${pages > 1 ? `<button class="btn" data-pg="-1" style="position:static;font-size:26px;padding:0 20px;${pg === 0 ? 'visibility:hidden' : ''}">◀</button><div style="font-size:22px">${pg + 1} / ${pages}</div><button class="btn" data-pg="1" style="position:static;font-size:26px;padding:0 20px;${pg >= pages - 1 ? 'visibility:hidden' : ''}">▶</button>` : ''}</div>`;
    dr.innerHTML = `<div style="display:flex;gap:4px;margin-bottom:6px">${CAT.map(([c, ic]) => `<button class="btn" data-c="${c}" style="position:static;font-size:20px;padding:0 10px;${c === tab ? 'background:#ffd75e' : ''}">${ic} ${zh(c)}</button>`).join('')}</div>
      <div style="display:flex;gap:10px;align-items:flex-start"><div style="display:flex;gap:10px;flex-wrap:wrap;flex:1;min-width:0">${list.map((it, i) => `<div class="drag" data-i="${i}" style="width:130px;text-align:center;background:#fff;border-radius:14px;padding:4px;touch-action:none;cursor:grab;font-size:20px"><div style="height:62px;font-size:50px">${ico(it.n)}</div>${zh(it.n)}${it.left ? ' ×' + it.left : ''}</div>`).join('') || `<div style="font-size:22px;padding:20px">${zh('這一格還沒有東西。到農場、牧場,或按「旅行去!」找找看!')}</div>`}</div>${side}</div>`;
    dr.querySelectorAll('[data-pg]').forEach(b => b.onclick = () => { SND.pop(); pg += +b.dataset.pg; draw(); });
    dr.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { tab = b.dataset.c; pg = 0; draw(); });
    dr.querySelector('#fq').onpointerdown = ev => { if (!cup) { cup = true; SND.pop(); draw(); } else dragGhost(ev, imgE('home/cup.png', 'width:84px', '🥛'), t => { if (!t || !t.closest || !t.closest('#me')) return; if (e.thirst >= 98) { toast('我不渴了!', 1300); return; } add(e, 'thirst', 45); add(e, 'mood', 5); cup = false; eelSay('drink', key); eelMood(sc.querySelector('#me'), 'happy', 2200); save(); draw(); }); };
    dr.querySelectorAll('[data-i]').forEach(c => c.onpointerdown = ev => { const it = list[c.dataset.i]; dragGhost(ev, ico(it.n), t => { if (t && t.closest && t.closest('#me')) eat(it); }); });
  };
  draw();
  backBtn(sc, () => roomScreen('kitchen'));
}

/* ---------- 收藏室書櫃 ---------- */
function bookshelf() {
  const BK = [['旅遊書', '#e8604c', 'book_travel', travelBook], ['動植物圖鑑', '#5fc36b', 'book_animals', collection], ['要小心的生物', '#d9a21c', 'book_danger', pestBook], ['料理書', '#f08a4b', 'book_cooking', collection], ['節慶書', '#c46ad8', 'book_festival', festBook], ['我的作品集', '#4b8fe8', 'book_works', collection]];
  const sc = roomScreen('coll', true); sc.querySelector('#me').remove();   // 書櫃這頁不放鰻(會擋在卡片後面)
  BK.forEach(([n, col, img, fn], i) => {
    // 不透明卡片:上面書本圖、下面書名(書名用 div 包起來,不然 flex 會把每個字排成一欄變直排)
    const b = document.createElement('div'); b.className = 'card'; b.style.cssText = `left:${100 + (i % 3) * 290}px;top:${120 + Math.floor(i / 3) * 290}px;width:250px;height:260px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;font-size:24px;line-height:1.4;background:rgba(255,251,232,.92);border-color:${col}`;
    b.innerHTML = `<div style="height:140px;font-size:96px;line-height:140px">📕</div><div style="padding:0 8px;text-wrap:balance">${zh(n)}</div>`; b.onclick = () => { SND.pop(); fn(); };
    upg('home/' + img + '.png', () => { b.firstChild.innerHTML = imgT('home/' + img + '.png', 'height:140px;vertical-align:top'); }); sc.appendChild(b);
  });
  backBtn(sc, () => roomScreen('coll'));
  put(sc, btn('📄 今日一頁', 20, 14, () => todayPage(), 'ok'));
}
/* ---------- 鰻資訊面板:補上兩隻鰻狀態和技能入口 ---------- */
const _eelInfo = eelInfo;
eelInfo = function () {
  _eelInfo();
  const pb = document.querySelector('.overlay:last-of-type .pb'); if (!pb) return;
  const row = k => { const e = S.eels[k]; return `<div class="row" style="font-size:20px">${zh(e.name + ':')}${STATS.map(([s, ic]) => ic + Math.round(e[s])).join(' ')}</div>`; };
  pb.insertAdjacentHTML('afterbegin', row('a') + row('b') + `<div class="row"><button class="btn" id="ski" style="position:static;font-size:22px">⭐ ${zh('技能')}</button></div>`);
  pb.querySelector('#ski').onclick = () => magicMenu();
};

start();      // 遊戲從這裡開始(開始畫面在 game.js)
