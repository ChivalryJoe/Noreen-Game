'use strict';
/* ===== 虎頭蜂來了!自訂關卡(84 關每關都過關、星星集滿 HN.MY_GATE = 150 顆才打開)=====
   16 格存檔(S.hnMy)。從下面的機關列拖到畫面上(吸在 32 像素的格子);點一下換設定;拖到垃圾桶刪掉;牆、風、蜘蛛網拉右下角的圓點改大小。
   ▶ 試玩用真的遊戲畫面(GAMES.bridge 收到 Ls[0].my),玩完回到編輯畫面。星星只顯示,不算進解鎖,也不給經驗和獎勵;💡 不出聲,只打開說明框。
   HN.fromDesign 是純函式(tools/hn_check.js 也會載入這個檔做自我檢查),畫面的部分只在瀏覽器裡用。 */

/**
 * 一個自訂關卡的設計(存在 S.hnMy[格子])
 * @typedef {Object} HnDesign
 * @property {string} name     關卡名稱(最多 10 個字;空的就叫「我的第 N 關」)
 * @property {number} T        秒數:10、12、15、20
 * @property {number} ink      墨水:0 少、1 中、2 多
 * @property {number} bg       背景:第幾章的顏色(0~11)
 * @property {boolean} quake   震動:東西重重掉在蜂窩附近,蜂窩會警戒
 * @property {boolean} phero   費洛蒙:虎頭蜂啃線啃太久,蜂窩會叫同伴
 * @property {string} cs       創意星條件(CSX 的名字)
 * @property {number} n        有數字的創意星條件要幾隻(1~9)
 * @property {number} [best]   玩過的最高星數(只顯示)
 * @property {HnItem[]} items  擺上去的東西
 */
/**
 * @typedef {Object} HnItem
 * @property {string} k    種類(HN_ED 的 k)
 * @property {number} x    位置;長方形是左上角
 * @property {number} y
 * @property {number} [w]  長方形的寬(牆、風、蜘蛛網)
 * @property {number} [h]  長方形的高
 * @property {*} [v]       點一下輪流換的設定(蜂窩幾隻、風向、石頭往哪邊滾……)
 */

// 能擺的東西:e 圖示、n 名字(最多 3 個字,機關列才放得下)、r 長方形的預設大小、vs 點一下輪流換的設定、vt 設定顯示成什麼、max 最多幾個、tell 說明、has 哪一關有(找「可參考第幾關」)
const HN_ED = [
  { k: 'eel', e: '🐟', n: '小鰻', max: 3, tell: '要保護的花園鰻,會站在下面的地上或牆上。線不可以碰到牠。' },
  { k: 'hive', e: '🐝', n: '蜂窩', vs: [3, 4, 5, 2], tell: '虎頭蜂從這裡一隻一隻飛出來。點一下換隻數。' },
  { k: 'wall', e: '🧱', n: '牆', r: [32, 160], tell: '虎頭蜂飛不過去,畫的線可以靠在牆上。拉右下角的圓點可以改大小。', has: L => L.solids.length > 2 },
  { k: 'basket', e: '🧺', n: '竹籃', tell: '輕輕的竹籃,虎頭蜂推得動。', has: L => (L.objs || []).some(o => o.k === 'basket') },
  { k: 'box', e: '📦', n: '紙箱', tell: '比較重的紙箱,一群虎頭蜂一起推也推得動。', has: L => (L.objs || []).some(o => o.k === 'box') },
  { k: 'rock', e: '🪨', n: '滾石', vs: [-1, 1], vt: v => v < 0 ? '←' : '→', tell: '石頭放在斜斜的石架上,一開始就滾下去。壓到虎頭蜂會壓扁牠,砸到小鰻就輸了。點一下換方向。', has: L => (L.rocks || []).some(r => !r.hang) },
  { k: 'wind', e: '💨', n: '風', r: [192, 128], vs: ['←', '→', '↑', '↓'], vt: v => v, tell: '風很大的地方,虎頭蜂飛不穩,會被吹回去;畫在風裡的線也會被吹走。點一下換風向。', has: L => (L.winds || []).length },
  { k: 'smoker', e: '🏭', n: '煙霧機', vs: ['→', '←', '↗', '↖'], vt: v => v, tell: '虎頭蜂怕煙,碰到煙就會飛走。煙會往上飄,碰到線會順著線滑;煙飄進蜂窩,蜂窩會緊張。點一下換方向。', has: L => (L.smokers || []).length },
  { k: 'bait', e: '🍯', n: '誘捕瓶', vs: [3, 4, 5, 6, 2], vt: v => v, tell: '虎頭蜂聞到糖水,就飛進瓶子裡出不來了。瓶子比小鰻近,虎頭蜂才會飛過去。點一下換裝得下幾隻。', has: L => (L.baits || []).length },
  { k: 'hang', e: '⛓️', n: '吊石', vs: [-1, 1], vt: v => v < 0 ? '←' : '→', tell: '用繩子吊著的石頭。線碰到石頭或繩子,石頭就盪過去,盪得快會壓到虎頭蜂。點一下換盪的方向。', has: L => (L.hangs || []).length },
  { k: 'saw', e: '🛝', n: '蹺蹺板', vs: [-1, 1], vt: v => v < 0 ? '↙' : '↘', tell: '東西掉在一邊,另一邊就會翹起來。點一下換斜的方向。', has: L => (L.saws || []).length },
  { k: 'shroom', e: '🍄', n: '彈簧菇', tell: '很有彈性的香菇,東西掉在菇傘上會被彈得高高的。', has: L => (L.shrooms || []).length },
  { k: 'branch', e: '🪵', n: '枯樹枝', tell: '卡在半空中的樹枝。線碰到它,搖一搖就掉下來,砸到虎頭蜂會壓扁牠。', has: L => (L.objs || []).some(o => o.k === 'branch') },
  { k: 'balloon', e: '🎈', n: '黑氣球', vs: [3, 6], vt: v => v > 3 ? '牢' : '軟', tell: '虎頭蜂會先去咬黑色的東西,氣球咬破了才去找小鰻。點一下換牢不牢。', has: L => (L.balloons || []).length },
  { k: 'tarp', e: '🏳️', n: '防風布', tell: '吊著的淺色防風布,線碰到就掉下來。蓋住小鰻的時候,虎頭蜂要飛得很近才找得到小鰻。', has: L => (L.tarps || []).length },
  { k: 'rain', e: '🌧️', n: '陣雨雲', tell: '一陣一陣下雨。被雨打濕的虎頭蜂會掉到地上,3 秒後才能再飛。', has: L => (L.rains || []).length },
  { k: 'hbox', e: '🗃️', n: '蜂箱', vs: [3, 4, 5, 6, 2], vt: v => v, tell: '東方蜂的蜂箱。虎頭蜂飛到旁邊,東方蜂會做成熱球把牠熱昏。點一下換裝得下幾隻。', has: L => (L.hboxes || []).length },
  { k: 'tree', e: '🌳', n: '蜂鷹樹', tell: '東方蜂鷹停在第一棵樹上。線碰到那棵樹,牠就飛去挖最近的蜂窩,路上還會趕走虎頭蜂。', has: L => !!L.hawk },
  { k: 'pit', e: '🪴', n: '豬籠草', tell: '虎頭蜂聞到花蜜就飛進去。裡面有 2 隻以上會擠來擠去,偶爾逃出 1 隻;籠口上面有線就逃不掉。', has: L => (L.pits || []).length },
  { k: 'web', e: '🕸️', n: '蜘蛛網', r: [96, 160], tell: '虎頭蜂撞上去就被黏住,一張網最多 4 隻。又重又快的線或石頭砸到網,網就破了。拉右下角的圓點可以改大小。', has: L => (L.webs || []).length },
  { k: 'fruit', e: '🍎', n: '熟果', tell: '掛在樹上的熟果,線碰到就掉下來。停好以後,附近的虎頭蜂會停下來吃 3 秒。', has: L => (L.fruits || []).length }
];
// 創意星條件:need = 關卡裡要有哪一種東西才能選(沒寫就都能選;combo 兩種都要),dir = 往哪個方向想
const HN_CS = {
  far: { dir: '把小鰻保護好,讓虎頭蜂連靠近都沒辦法。' },
  line: { dir: '線要擺在虎頭蜂不會一直啃的地方。' },
  drop: { dir: '畫一條線讓它掉下來,壓到從下面飛過的虎頭蜂。' },
  calm: { dir: '不要讓石頭、煙、掉下來的東西碰到蜂窩。' },
  still: { need: ['basket', 'box'], dir: '不要讓虎頭蜂推到竹籃和紙箱。' },
  kill: { need: ['rock'], dir: '讓石頭滾到虎頭蜂飛過的地方。' },
  rockcalm: { need: ['rock'], dir: '用線擋住石頭,不要讓它撞到蜂窩。' },
  back: { need: ['wind'], dir: '讓虎頭蜂一定要從風裡飛過去。' },
  stay: { need: ['wind'], dir: '線不要畫在風裡,或卡在牆和地面中間。' },
  fear: { need: ['smoker'], dir: '用線把煙導到虎頭蜂飛過的路上。' },
  nosmoke: { need: ['smoker'], dir: '用線擋住,不要讓煙飄進蜂窩。' },
  trap: { need: ['bait'], dir: '不要把路全部擋住,讓虎頭蜂找到誘捕瓶。' },
  each: { need: ['bait'], dir: '讓每個誘捕瓶都有虎頭蜂飛進去。' },
  combo: { need: ['rock', 'bait'], all: 1, dir: '石頭壓到的和誘捕瓶抓到的一起算。' },
  hang: { need: ['hang'], dir: '用線碰一下吊著的石頭或繩子,讓它盪過去。' },
  bounce: { need: ['shroom'], dir: '讓線或樹枝掉在彈簧菇上彈起來。' },
  branch: { need: ['branch'], dir: '用線碰一下枯樹枝,讓它掉下來。' },
  balloon: { need: ['balloon'], dir: '在虎頭蜂咬破氣球以前,先對付牠們。' },
  wet: { need: ['rain'], dir: '讓虎頭蜂多在雨裡待一下。' },
  heat: { need: ['hbox'], dir: '讓虎頭蜂飛到蜂箱旁邊。' },
  hawk: { need: ['tree'], dir: '早一點用線碰樹,讓蜂鷹出發。' },
  dig: { need: ['tree'], dir: '用線碰一下蜂鷹停的那棵樹。' },
  pit: { need: ['pit'], dir: '在豬籠草上面蓋一條線,抓到的就逃不掉。' },
  web: { need: ['web'], dir: '讓虎頭蜂飛的路經過蜘蛛網。' },
  webok: { need: ['web'], dir: '不要讓線或石頭砸到蜘蛛網。' },
  eat: { need: ['fruit'], dir: '用線碰一下熟果,讓它掉在虎頭蜂飛過的路上。' }
};
HN.MY_N = 16; HN.MY_GATE = 150; HN.MY_WASPS = 15;
HN.myNew = () => ({ name: '', T: 12, ink: 1, bg: 0, quake: false, phero: false, cs: 'far', n: 3, items: [{ k: 'eel', x: 832, y: 416 }, { k: 'hive', x: 160, y: 288, v: 3 }] });
HN.myCsOk = (d, k) => { const c = HN_CS[k], has = q => d.items.some(o => o.k === q); return !!c && (!c.need || (c.all ? c.need.every(has) : c.need.some(has))); };
// 設計 → 關卡(純函式):牆的頂端和地板是地面;小鰻、蜂箱、豬籠草、彈簧菇、蹺蹺板自動落到下面的地面;石頭自動配斜坡石架(slopeRocks)
HN.fromDesign = (d, slot = 0) => {
  const I = k => d.items.filter(o => o.k === k), cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const solids = [CEIL, FLOOR, ...I('wall').map(o => [o.x, o.y, o.w, o.h])];
  const ground = (x, y) => Math.min(450, ...solids.slice(2).filter(s => x > s[0] - 4 && x < s[0] + s[2] + 4 && s[1] >= y - 8).map(s => s[1]));      // 這一點下面最近的地面(地板或牆頂)
  const eels = I('eel').map(o => ({ x: o.x, y: ground(o.x, o.y) })), hives = I('hive').map(o => ({ x: o.x, y: o.y, n: o.v || 3, gap: .5, t0: .3 }));
  const wv = { '←': [-230, 0], '→': [230, 0], '↑': [0, -230], '↓': [0, 230] }, sv = { '→': [1, -.15], '←': [-1, -.15], '↗': [1, -.6], '↖': [-1, -.6] };
  const trees = I('tree').map(o => [o.x, cl(o.y, 150, 380)]), near = (x, y) => hives.reduce((b, h, i) => Math.hypot(h.x - x, h.y - y) < Math.hypot(hives[b].x - x, hives[b].y - y) ? i : b, 0);
  const L = {
    my: true, myd: d, ch: cl(d.bg || 0, 0, HN.CH.length - 1), t: d.name || '我的第 ' + (slot + 1) + ' 關', intro: '', hint: '', idea: '', seed: 7001 + slot,
    T: d.T || 12, ink: [340, 490, 700][d.ink == null ? 1 : d.ink] || 490, hp: 12, forbid: [], solids, hives,
    ex: eels[0] ? eels[0].x : 840, ey: eels[0] ? eels[0].y : 450, eels: eels.length ? eels : undefined,
    objs: [...I('basket').map(o => ({ k: 'basket', x: o.x, y: o.y, w: 60, h: 56 })), ...I('box').map(o => ({ k: 'box', x: o.x, y: o.y, w: 80, h: 80 })), ...I('branch').map(o => ({ k: 'branch', x: o.x, y: o.y, w: 160, h: 18, hold: 1 }))],
    rocks: I('rock').map(o => ({ x: o.x, y: cl(o.y, 130, 390), r: 30, vx: (o.v || -1) * 80 })),
    winds: I('wind').map(o => ({ x: o.x, y: o.y, w: o.w, h: o.h, vx: (wv[o.v] || wv['←'])[0], vy: (wv[o.v] || wv['←'])[1] })),
    smokers: I('smoker').map(o => ({ x: o.x, y: o.y, dx: (sv[o.v] || sv['→'])[0], dy: (sv[o.v] || sv['→'])[1], sp: 100 })),
    baits: I('bait').map(o => ({ x: o.x, y: o.y, cap: o.v || 3 })),
    hangs: I('hang').map(o => { const a = (o.v || -1) * 50, len = cl((o.y - 90) / Math.cos(a * Math.PI / 180), 100, 330); return { x: cl(Math.round(o.x - Math.sin(a * Math.PI / 180) * len), 20, 1004), y: 90, len: Math.round(len), a, r: 28 }; }),      // 石頭一開始就在擺的位置
    saws: I('saw').map(o => ({ x: o.x, y: ground(o.x, o.y) - 50, w: 240, a: (o.v || -1) * .4 })),
    shrooms: I('shroom').map(o => ({ x: o.x, y: ground(o.x, o.y) - 110, w: 110 })),
    balloons: I('balloon').map(o => ({ x: o.x, y: o.y, hp: o.v || 3 })),
    tarps: I('tarp').map(o => ({ x: o.x, y: o.y, w: 170, hold: 1 })),
    rains: I('rain').map(o => ({ x: o.x - 100, w: 200, on: 2, off: 2, t0: 0 })),
    hboxes: I('hbox').map(o => ({ x: o.x, y: ground(o.x, o.y), cap: o.v || 3 })),
    hawk: trees.length && hives.length ? { trees, at: 0, hive: near(trees[0][0], trees[0][1]) } : undefined,
    pits: I('pit').map(o => ({ x: o.x, y: ground(o.x, o.y) })),
    webs: I('web').map(o => ({ x: o.x, y: o.y, w: o.w, h: o.h })),
    fruits: I('fruit').map(o => ({ x: o.x, y: o.y })),
    quake: d.quake ? true : undefined, phero: d.phero ? 1 : undefined
  };
  L.rocks.forEach(r => solids.push([r.x - 70, r.y + r.r, 140, 14]));      // 石頭下面的石架,slopeRocks 會把它變成往石頭滾的方向斜的斜坡
  slopeRocks(L);
  const k = HN.myCsOk(d, d.cs) ? d.cs : 'far'; L.cs = typeof CSX[k] === 'function' ? CSX[k](d.n || 1) : CSX[k];
  return L;
};
// 存檔、試玩前的檢查:回傳問題清單(空的 = 可以)
HN.myCheck = d => {
  const L = HN.fromDesign(d), out = [], nm = k => (HN_ED.find(e => e.k === k) || {}).n;
  if (!d.items.some(o => o.k === 'eel')) out.push('還沒有放小鰻');
  if (!d.items.some(o => o.k === 'hive')) out.push('還沒有放蜂窩');
  HN.eels(L).forEach(e => {
    if (L.solids.slice(2).some(s => e.x > s[0] && e.x < s[0] + s[2] && e.y - 32 > s[1] && e.y - 32 < s[1] + s[3])) out.push('小鰻卡在牆裡面了');
    d.items.forEach(o => { if (!['eel', 'wall', 'wind', 'web', 'rain', 'tree'].includes(o.k) && Math.hypot(o.x - e.x, o.y - e.y + 32) < 60) out.push('「' + nm(o.k) + '」放在小鰻身上了'); });
  });
  return [...new Set(out)];
};
// 自訂關卡的鎖:84 關每關都過關(至少 1 顆星),而且 84 關的星星合計 HN.MY_GATE 顆以上。回傳 true 或還差什麼
HN.myGate = () => {
  const N = HN.LV.length, nx = mgNext('bridge'); let st = 0, lv = 0;
  for (let n = 1; n <= N; n++) { const s = mgStars('bridge', n); st += s; if (!s && n >= nx) lv++; }
  const sv = Math.max(0, HN.MY_GATE - st);
  return !lv && !sv ? true : N + ' 關每一關都過關、星星集滿 ' + HN.MY_GATE + ' 顆,就能自己設計關卡。現在還差 ' + [lv && lv + ' 關', sv && sv + ' 顆星'].filter(Boolean).join('、') + '!';
};
// 💡 說明框(不出聲):這一關的每種機關一句說明 + 可參考第幾關,最後是創意星條件和方向 + 可參考第幾關
HN.myHelp = L => {
  const d = L.myd, ref = f => { const i = HN.LV.findIndex(f); return i >= 0 ? '(可參考第 ' + (i + 1) + ' 關)' : ''; };
  const row = (t, bg) => `<div class="row" style="display:block;text-align:left;line-height:1.9;font-size:20px${bg ? ';background:' + bg : ''}">${zh(t)}</div>`;
  const rows = HN_ED.filter(e => d.items.some(o => o.k === e.k)).map(e => row(e.e + ' ' + e.n + ':' + e.tell + (e.has ? ref(e.has) : '')));
  if (d.quake) rows.push(row('〰️ 震動:' + HN_TELL.quake + ref(x => x.quake)));
  if (d.phero) rows.push(row('🚨 費洛蒙:' + HN_TELL.alarm + ref(x => x.phero)));
  rows.push(row('⭐ 創意星:' + L.cs.t + '。' + (HN_CS[L.cs.k] || HN_CS.far).dir + ref(x => x.cs.k === L.cs.k), '#fff7d6'));
  return overlay('💡 這一關的說明', rows.join(''));
};

/* ---------- 畫面(瀏覽器才有;hn_check 在 node 裡只用上面的純函式) ---------- */
if (typeof MG_EXTRA !== 'undefined') {
  const hnMy = () => { if (!Array.isArray(S.hnMy)) S.hnMy = Array(HN.MY_N).fill(null); return S.hnMy; };
  const s32 = v => Math.round(v / 32) * 32, cp = o => JSON.parse(JSON.stringify(o));
  // 虎頭蜂的關卡表右上角:🛠 自訂關卡(還沒解鎖時點了說還差什麼)
  MG_EXTRA.bridge = sc => { const ok = HN.myGate() === true, b = put(sc, btn('🛠 自訂關卡', 0, 84, () => { const m = HN.myGate(); if (m !== true) { toast(m, 4200); say(m); return; } hnMyList(); }, ok ? 'go' : '')); b.style.left = 'auto'; b.style.right = '14px'; if (!ok) b.style.opacity = .7; };
  // 16 格:點一下就進編輯畫面
  window.hnMyList = function () {
    const sc = screen('bg-home', `<div class="title" style="top:14px">${zh('🛠 自訂關卡')}</div><div id="hnms" style="position:absolute;left:52px;top:104px;width:920px;display:grid;grid-template-columns:repeat(4,1fr);gap:14px"></div>`);
    hnMy().forEach((d, i) => {
      const c = document.createElement('div'); c.className = 'mgcell' + (d ? ' ok' : ''); c.style.cssText = 'height:128px;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:4px;padding:4px';
      c.innerHTML = `<div style="font-size:18px;opacity:.7">${zh('第 ' + (i + 1) + ' 格')}</div><div style="font-size:22px;white-space:nowrap;overflow:hidden;max-width:100%">${zh(d ? d.name || '我的第 ' + (i + 1) + ' 關' : '＋ 新的關卡')}</div>${d && d.best ? sbadge(d.best) : ''}`;
      c.onclick = () => { SND.pop(); hnEdit(i, d ? cp(d) : HN.myNew(), false); };
      sc.querySelector('#hnms').appendChild(c);
    });
    backBtn(sc, () => mgList('bridge'));
    say('自訂關卡,點一格就能設計', 'guide');
  };
  // 編輯畫面:上面是預覽(和遊戲同一套畫法),下面是機關列
  window.hnEdit = function (slot, d, dirty) {
    const sc = screen('bg-game', `<div class="title" style="top:14px;white-space:nowrap;font-size:28px"></div>
      <canvas id="hnec" style="position:absolute;left:0;top:64px;touch-action:none"></canvas><div id="hnpal" style="position:absolute;left:4px;top:608px;width:1016px;height:156px;display:grid;grid-template-columns:repeat(11,minmax(0,1fr));gap:4px"></div>`);
    const tt = sc.querySelector('.title'), cv = sc.querySelector('#hnec'), g = hidpi(cv, HN.W, HN.H), eelIm = eelImage(64);
    const title = () => { tt.innerHTML = zh('🛠 ' + (d.name || '我的第 ' + (slot + 1) + ' 關')); midTitle(tt); };
    const def = k => HN_ED.find(e => e.k === k), pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * HN.W / r.width, (e.clientY - r.top) * HN.H / r.height]; };
    const wasps = () => d.items.filter(o => o.k === 'hive').reduce((a, o) => a + (o.v || 3), 0);
    let L, W, drag = null;
    // 東西實際畫在哪(落到地面的那幾種),點的時候用
    const at = o => { if (def(o.k).r) return [o.x + o.w / 2, o.y + o.h / 2]; const gy = { eel: -32, pit: -40, hbox: -23, shroom: -90, saw: -50 }[o.k]; if (gy == null) return [o.x, o.y];
      const s = L.solids.slice(2).filter(q => o.x > q[0] - 4 && o.x < q[0] + q[2] + 4 && q[1] >= o.y - 8).map(q => q[1]); return [o.x, Math.min(450, ...s) + gy]; };
    function draw() {
      L = HN.fromDesign(d, slot); W = HN.world(L, []);
      hnRender(g, W, L, vnow(), { phase: 'draw', bad: null, cur: null, ghost: 0, sad: 0, eelIm });
      if (drag) { g.strokeStyle = 'rgba(0,0,0,.08)'; g.lineWidth = 1; for (let x = 0; x <= HN.W; x += 32) { g.beginPath(); g.moveTo(x, 90); g.lineTo(x, 450); g.stroke(); } for (let y = 96; y <= 448; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(HN.W, y); g.stroke(); } }
      d.items.forEach(o => { const e = def(o.k), [x, y] = at(o);
        if (e.r) { g.setLineDash([6, 5]); g.strokeStyle = '#1565c0'; g.lineWidth = 2; g.strokeRect(o.x, o.y, o.w, o.h); g.setLineDash([]); g.fillStyle = '#1565c0'; g.beginPath(); g.arc(o.x + o.w, o.y + o.h, 10, 0, 7); g.fill(); }
        if (e.vt) { const t = String(e.vt(o.v)); g.font = 'bold 18px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(x - 14, y - 50, 28, 24); g.fillStyle = '#1565c0'; g.fillText(t, x, y - 38); }
        if (o.k === 'tree' && o === d.items.find(q => q.k === 'tree')) { g.font = '30px serif'; g.textAlign = 'center'; g.fillText('🦅', o.x, Math.max(150, Math.min(380, o.y)) - 40); } });
    }
    const add = (k, x, y) => {
      const e = def(k), n = d.items.filter(o => o.k === k).length;
      if (n >= (e.max || 4)) { toast('「' + e.n + '」最多放 ' + (e.max || 4) + ' 個'); return; }
      if (k === 'hive' && wasps() + 3 > HN.MY_WASPS) { toast('虎頭蜂最多 ' + HN.MY_WASPS + ' 隻'); return; }
      const o = { k, x: s32(x), y: Math.max(96, Math.min(448, s32(y))) };
      if (e.r) { o.w = e.r[0]; o.h = e.r[1]; o.x = s32(x - o.w / 2); o.y = Math.max(96, s32(y - o.h / 2)); }
      if (e.vs) o.v = e.vs[0];
      d.items.push(o); dirty = true; draw();
    };
    // 機關列:拖到畫面上就放好;最後一格是垃圾桶
    const pal = sc.querySelector('#hnpal');
    HN_ED.forEach(e => {
      const t = document.createElement('div'); t.className = 'mgcell'; t.style.cssText = 'height:74px;min-width:0;padding:0;display:flex;flex-direction:column;align-items:center;justify-content:center;touch-action:none;cursor:grab';
      t.innerHTML = `<div style="font-size:28px;line-height:32px">${e.e}</div><div style="font-size:14px;white-space:nowrap;letter-spacing:-1px">${zh(e.n)}</div>`;
      t.onpointerdown = ev => dragGhost(ev, e.e, (el, up) => { const r = cv.getBoundingClientRect();
        if (up.clientX > r.left && up.clientX < r.right && up.clientY > r.top && up.clientY < r.bottom) { SND.pop(); add(e.k, ...pos(up)); } else toast(e.n + ':' + e.tell, 3600); });
      pal.appendChild(t);
    });
    const trash = document.createElement('div'); trash.className = 'mgcell'; trash.id = 'hntrash'; trash.style.cssText = 'height:74px;min-width:0;padding:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#ffe0e0';
    trash.innerHTML = `<div style="font-size:28px;line-height:32px">🗑️</div><div style="font-size:14px;white-space:nowrap;letter-spacing:-1px">${zh('垃圾桶')}</div>`; pal.appendChild(trash);
    const overTrash = ev => { const r = trash.getBoundingClientRect(); return ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom; };
    // 畫面上:按住拖 = 搬家;拉長方形右下角的圓點 = 改大小;點一下 = 換設定;拖到垃圾桶 = 刪掉
    cv.onpointerdown = ev => {
      if (drag) return; const [px, py] = pos(ev); let o = null, mode = 'move';
      for (let i = d.items.length - 1; i >= 0 && !o; i--) { const q = d.items[i], e = def(q.k);
        if (e.r && Math.hypot(px - q.x - q.w, py - q.y - q.h) < 22) { o = q; mode = 'size'; }
        else if (e.r ? px > q.x && px < q.x + q.w && py > q.y && py < q.y + q.h : Math.hypot(px - at(q)[0], py - at(q)[1]) < 36) o = q; }
      if (!o) return; try { cv.setPointerCapture(ev.pointerId); } catch (x) { }
      drag = { o, mode, id: ev.pointerId, x0: px, y0: py, ox: o.x, oy: o.y, moved: false }; draw();
    };
    cv.onpointermove = ev => {
      if (!drag || ev.pointerId !== drag.id) return; const [px, py] = pos(ev), o = drag.o;
      if (Math.hypot(px - drag.x0, py - drag.y0) > 8) drag.moved = true; if (!drag.moved) return;
      if (drag.mode === 'size') { o.w = Math.max(32, s32(px) - o.x); o.h = Math.max(32, Math.min(450 - o.y, s32(py) - o.y)); }
      else { o.x = Math.max(0, Math.min(1024 - (o.w || 0), s32(drag.ox + px - drag.x0))); o.y = Math.max(96, Math.min(448 - (o.h || 0), s32(drag.oy + py - drag.y0))); }
      trash.style.outline = drag.mode === 'move' && overTrash(ev) ? '4px solid #e53935' : ''; dirty = true; draw();
    };
    cv.onpointerup = cv.onpointercancel = ev => {
      if (!drag || ev.pointerId !== drag.id) return; const o = drag.o, e = def(o.k); trash.style.outline = '';
      if (drag.moved && drag.mode === 'move' && overTrash(ev)) { d.items.splice(d.items.indexOf(o), 1); SND.soft(); dirty = true; }
      else if (!drag.moved && e.vs) { let i = e.vs.indexOf(o.v);
        for (let k = 0; k < e.vs.length; k++) { i = (i + 1) % e.vs.length; if (o.k !== 'hive' || wasps() - (o.v || 3) + e.vs[i] <= HN.MY_WASPS) break; }
        o.v = e.vs[i]; SND.pop(); dirty = true; }
      drag = null; draw();
    };
    const keep = () => { const m = HN.myCheck(d); if (m.length) { toast(m.join(';'), 3600); return false; } hnMy()[slot] = cp(d); save(); dirty = false; return true; };
    put(sc, btn('⚙ 設定', 14, 8, () => hnSet(d, () => { dirty = true; title(); draw(); }), ''));
    put(sc, btn('💾 存檔', 204, 8, () => { if (keep()) toast('存好了!'); }, ''));
    put(sc, btn('▶ 試玩', 0, 8, () => { const m = HN.myCheck(d); if (m.length) { toast(m.join(';'), 3600); return; } hnTry(slot, d, dirty); }, 'go')).style.cssText += ';left:auto;right:150px';
    backBtn(sc, () => {
      if (!dirty) return hnMyList();
      const o = overlay('還沒存檔', `<div class="row" style="font-size:22px">${zh('改過的地方還沒存起來,要存檔嗎?')}</div>`, () => { }, '不存,直接離開');
      o.querySelector('.pf .btn').onclick = () => { o.remove(); hnMyList(); };
      o.querySelector('.pf').prepend(btn('💾 存檔', 0, 0, () => { if (keep()) { o.remove(); hnMyList(); } }, 'go'));
    });
    title(); draw();
    window.__hne = { d, get L() { return L; }, add, draw, slot, get dirty() { return dirty; } };
  };
  // 設定:名字、時間、墨水、背景、震動、費洛蒙、創意星
  function hnSet(d, changed) {
    const o = overlay('⚙ 關卡設定', '', changed, '完成'), pb = o.querySelector('.pb');
    const chip = (on, act, html) => `<span data-a="${act}" style="display:inline-block;margin:3px 4px;padding:4px 12px;border-radius:14px;cursor:pointer;font-size:19px;border:3px solid ${on ? '#ff9800' : '#ccc'};background:${on ? '#ffe27a' : '#fff'}">${html}</span>`;
    const row = (t, html) => `<div class="row" style="font-size:20px;flex-wrap:wrap;gap:2px"><b style="margin-right:8px">${zh(t)}</b><span>${html}</span></div>`;
    const fill = () => {
      const cs = Object.keys(HN_CS).filter(k => HN.myCsOk(d, k)), num = k => typeof CSX[k] === 'function';
      if (!cs.includes(d.cs)) d.cs = 'far';
      pb.innerHTML = `<div class="row" style="font-size:20px"><b style="margin-right:8px">${zh('名字')}</b><input id="hnnm" maxlength="10" value="${(d.name || '').replace(/"/g, '')}" placeholder="我的關卡" style="font-size:22px;width:300px;padding:4px 8px;border-radius:10px;border:2px solid #ccc"></div>` +
        row('時間', [10, 12, 15, 20].map(t => chip(d.T === t, 'T' + t, zh(t + ' 秒'))).join('')) +
        row('墨水', ['少', '中', '多'].map((t, i) => chip(d.ink === i, 'I' + i, zh(t))).join('')) +
        row('背景', HN.CH.map((c, i) => chip(d.bg === i, 'B' + i, `<span style="display:inline-block;width:34px;height:22px;border-radius:6px;vertical-align:middle;background:linear-gradient(${c.bg[0]},${c.bg[1]})"></span> ${c.e}`)).join('')) +
        row('震動', chip(d.quake, 'Q', zh(d.quake ? '開' : '關'))) + row('費洛蒙', chip(d.phero, 'P', zh(d.phero ? '開' : '關'))) +
        row('創意星', cs.map(k => chip(d.cs === k, 'C' + k, zh((num(k) ? CSX[k](d.n).t : CSX[k].t)))).join('') + (num(d.cs) ? chip(false, 'N-', '−') + chip(false, 'N+', '+') : ''));
      pb.querySelector('#hnnm').oninput = e => { d.name = e.target.value.replace(/[<>&"]/g, "").slice(0, 10); };
    };
    pb.onclick = e => { const a = e.target.closest('[data-a]'); if (!a) return; const v = a.dataset.a, c = v[0], r = v.slice(1); SND.pop();
      if (c === 'T') d.T = +r; else if (c === 'I') d.ink = +r; else if (c === 'B') d.bg = +r; else if (c === 'Q') d.quake = !d.quake; else if (c === 'P') d.phero = !d.phero;
      else if (c === 'C') d.cs = r; else if (c === 'N') d.n = Math.max(1, Math.min(9, (d.n || 3) + (r === '+' ? 1 : -1)));
      fill(); };
    fill();
  }
  // 試玩:真的遊戲畫面;過關或按 🏠 都回到編輯畫面。星星只記在這一格(只顯示)
  function hnTry(slot, d, dirty) {
    const L = HN.fromDesign(d, slot), back = () => hnEdit(slot, d, dirty); ADV.mg = true; BONUS.n = 0;
    playGame(mgLoc('bridge', 1), 'bridge', res => {
      const J = judgeStars('bridge', res); d.best = Math.max(d.best || 0, J.s);
      if (!dirty) { hnMy()[slot] = cp(d); save(); }
      toast('過關了!' + starTxt(J.s) + '(自訂關卡的星星只是好玩,不算進獎勵)', 3200); back();
    }, { key: 'hnmy' + slot, title: '🛠 ' + L.t, back, L: [{ my: L, t: L.t }] });
  }
}
