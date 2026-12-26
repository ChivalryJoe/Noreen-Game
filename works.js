'use strict';
/* ===== 加工坊(改版):三個機台站在輸送帶旁,原料從左邊進去、成品從右邊出來;搖手把加速、裝箱貼標籤、加工圖鑑 =====
   接在 wool.js、townmap.js 後面,取代 ranch.js 的 factory() 和 wool.js 的 machineAnim()。
   配方、等待時間、產量沿用 FACTORY、FACTORY_HOW、FACTORY_YIELD、MACHINE:後面的檔會再改它們,所以一律執行時才讀。
   存檔 S.factory:slots[i] = { k, t, cut? }(cut = 搖手把已經縮短幾毫秒);mk = 做過幾次;lab = 每種產品上次用的標籤;bd = 哪一天已經領過第一箱的心情。 */

/* ---------- 規則(不碰畫面) ---------- */
// 產品 → [分類, 依序用到的器具, 原料的顏色, 成品的顏色]
const WK_MAKE = {
  麵粉: ['米麵', 'mill', '#d9a441', '#fff3d6'], 麵條: ['米麵', 'mix cut', '#fff3d6', '#ffe08a'], 白飯: ['米麵', 'pot', '#e6d6a4', '#ffffff'], 米粉: ['米麵', 'mill dry', '#efe3c0', '#fffdf0'],
  地瓜粉: ['其他', 'grate dry', '#e58a3c', '#fffaf0'], 麻糬: ['米麵', 'steam pound', '#efe3c0', '#fffdf6'], 蕎麥麵: ['米麵', 'mix cut', '#a08a72', '#bda283'],
  醬油: ['豆類', 'jar', '#e8c87a', '#5a3018'], 豆皮: ['豆類', 'pot', '#f3e4b4', '#ffe08a'], 味噌: ['豆類', 'pot mix jar', '#ecd08a', '#a8602c'], 豆腐: ['豆類', 'mill pot press', '#ecd08a', '#fffdf2'], 納豆: ['豆類', 'pot warm', '#e8c87a', '#a06a30'],
  海苔: ['海味', 'dry', '#6a3a78', '#2c4a34'], 魚漿: ['海味', 'mix', '#e9a898', '#f9e6df'], 小魚乾: ['海味', 'pot dry', '#a9c4d6', '#c9a878'], 柴魚片: ['海味', 'pot smoke dry plane', '#8fa6bb', '#d9967a'],
  冰糖: ['其他', 'squeeze pot', '#cfe39a', '#f1f8ff'], 黑糖: ['其他', 'squeeze pot', '#cfe39a', '#6a3d1e'], 抹茶: ['其他', 'steam dry mill', '#4f8a40', '#a2c95a']
};
const WK_TABS = ['推薦', '米麵', '豆類', '海味', '其他'];      // 每一頁最多 6 張卡片,不用捲動;推薦 = 小鎮要的、做得出來的前 6 個
/** 一種產品怎麼做:{ tab, st: 器具代號[], c: [原料色, 成品色] };沒列到的用通用機器 */
function wkMake(k) { const m = WK_MAKE[k] || ['其他', 'gear', '#f3dca0', '#ffe9c0']; return { tab: m[0], st: m[1].split(' '), c: [m[2], m[3]] }; }
const wkHow = k => (FACTORY_HOW[k] || '').split(/[,、]/).filter(Boolean);      // 和配音的句子切法一樣
const wkDur = k => FACTORY[k].sec * 1000 * waitMul('工廠達人');
/** 搖一圈可以縮短幾毫秒:一圈 3%,加起來最多三成 */
const wkCut = (p, dur) => Math.max(0, Math.min(Math.round(dur * .03), Math.floor(dur * .3) - (p.cut || 0)));
const wkCan = k => Object.entries(FACTORY[k].need).every(([r, n]) => (S.inv[r] || 0) >= n);
/** 原料去哪裡拿。活魚、小魚、鰹魚、紫菜漁港沒有,只能冒險拿到 */
const wkFrom = r => FACTORY[r] ? 'make' : FT.some(t => FARM_T[t].out === r) ? 'port' : KIND[r] === 'animal' ? 'ranch' : KIND[r] === 'plant' && tmGrow(r) ? 'farm' : 'adv';
/** 存檔補欄位;舊存檔的機台裡如果是已經不做的東西(鹽),直接給成品 */
function wkData() {
  const D = S.factory; D.slots = [0, 1, 2].map(i => (D.slots || [])[i] || null);
  D.slots.forEach((p, i) => { if (p && !FACTORY[p.k]) { if (p.k) invAdd(p.k, FACTORY_YIELD); D.slots[i] = null; } });
  D.mk = D.mk || {}; D.lab = D.lab || {}; return D;
}

/* ---------- 圖:器具畫在 240×230 裡,腳在最下面;currentColor = 正在變化的材料。
   data-m = 會動的零件:r 轉圈、p 來回擺、x/y 來回移、e 沿橢圓走、u 往上飄 ---------- */
const WK_T = {      // 代號 → [器具名稱, 步驟]
  mill: ['石磨[ㄇㄛˋ]', '磨[ㄇㄛˋ]'], cut: ['切麵機', '切'], pot: ['大鍋', '煮'], steam: ['蒸籠', '蒸'], jar: ['陶缸', '發酵'], warm: ['發酵箱', '發酵'], dry: ['曬架', '曬'], press: ['壓模', '壓'],
  pound: ['木臼', '搗'], mix: ['攪拌桶', '拌'], smoke: ['煙燻架', '燻'], squeeze: ['榨汁機', '榨'], grate: ['磨碎機', '磨碎'], plane: ['刨刀', '刨'], gear: ['機器', '做']
};
const WK_STEAM = [[84, 0], [122, .4], [158, .7]].map(([x, p]) => `<g data-m="u,46,.5,${p}"><path d="M${x} 104 q-10 -10 0 -20 q10 -10 0 -20" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".85"/></g>`).join('');
const WK_STOVE = `<path d="M44 228 V176 H196 V228Z" fill="#d98a62" ${FA_O}/><path d="M44 194 H92 M148 194 H196 M44 211 H92 M148 211 H196 M68 176 V194 M172 176 V194 M60 194 V211 M180 194 V211" stroke="#a85c3a" stroke-width="2.5"/><path d="M92 228 V204 Q120 180 148 204 V228Z" fill="#4a2a1c" ${FA_O}/><g data-m="y,3,3,0"><path d="M104 226 q-2 -14 8 -20 q0 8 8 -10 q12 12 8 18 q6 -2 6 -8 q8 12 2 20Z" fill="#ff9d3c"/><path d="M114 226 q0 -9 7 -13 q8 8 5 13Z" fill="#ffe27a"/></g>`;
const WK_POT = `<path d="M30 140 h20 M190 140 h20" stroke="#4a3826" stroke-width="10" stroke-linecap="round"/><path d="M42 130 H198 Q196 184 152 184 H88 Q44 184 42 130Z" fill="#7d8c98" ${FA_O}/><path d="M58 148 Q62 170 84 176" fill="none" stroke="#b5c2cc" stroke-width="5" stroke-linecap="round"/>`;
const WK_DRAW = {
  mill: `<ellipse cx="120" cy="204" rx="108" ry="23" fill="#b9a68c" ${FA_O}/><ellipse cx="120" cy="198" rx="94" ry="16" fill="currentColor" ${FA_O}/><path d="M62 150 V184 Q62 202 120 202 Q178 202 178 184 V150Z" fill="#a9a59c" ${FA_O}/>
    <path d="M60 108 V146 Q60 164 120 164 Q180 164 180 146 V108Z" fill="#c4c0b6" ${FA_O}/><path d="M78 168 V198 M100 172 V200 M122 173 V200 M144 171 V199 M164 167 V197" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-dasharray="3 9"/><ellipse cx="120" cy="108" rx="60" ry="17" fill="#d8d4ca" ${FA_O}/><ellipse cx="120" cy="106" rx="17" ry="6" fill="#4a3826"/><ellipse cx="120" cy="103" rx="14" ry="6" fill="currentColor"/>
    <g data-m="e,44,10,1,0"><path d="M120 108 V66" stroke="#4a3826" stroke-width="15" stroke-linecap="round"/><path d="M120 108 V66" stroke="#b98a52" stroke-width="10" stroke-linecap="round"/></g>`,
  cut: `<path d="M48 228 V112 H66 V228Z M174 228 V112 H192 V228Z" fill="#a8743c" ${FA_O}/><path d="M92 20 H148 L146 122 H94Z" fill="currentColor" ${FA_O}/><path d="M76 160 V212 M90 160 V218 M104 160 V214 M118 160 V220 M132 160 V214 M146 160 V218 M162 160 V211" stroke="#4a3826" stroke-width="9" stroke-linecap="round"/><path d="M76 160 V212 M90 160 V218 M104 160 V214 M118 160 V220 M132 160 V214 M146 160 V218 M162 160 V211" stroke="currentColor" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M42 106 H198 V168 H42Z" fill="#cfd8de" ${FA_O}/><g data-m="r,92,137,1"><circle cx="92" cy="137" r="25" fill="#eef3f6" ${FA_O}/><path d="M92 114 V160 M69 137 H115 M76 121 L108 153 M108 121 L76 153" stroke="#8d9aa4" stroke-width="3"/></g><g data-m="r,148,137,-1"><circle cx="148" cy="137" r="25" fill="#eef3f6" ${FA_O}/><path d="M148 114 V160 M125 137 H171 M132 121 L164 153 M164 121 L132 153" stroke="#8d9aa4" stroke-width="3"/></g>`,
  pot: `${WK_STOVE}${WK_POT}<ellipse cx="120" cy="130" rx="78" ry="18" fill="#5b6973" ${FA_O}/><ellipse cx="120" cy="132" rx="66" ry="12" fill="currentColor"/><g data-m="y,3,4,0"><circle cx="92" cy="131" r="6" fill="#fff" opacity=".7"/><circle cx="150" cy="134" r="5" fill="#fff" opacity=".7"/></g><g data-m="y,3,4,.5"><circle cx="122" cy="136" r="6" fill="#fff" opacity=".7"/></g>
    <g data-m="e,34,6,1,0"><path d="M120 132 L148 44" stroke="#4a3826" stroke-width="13" stroke-linecap="round"/><path d="M120 132 L148 44" stroke="#c79a66" stroke-width="8" stroke-linecap="round"/></g>${WK_STEAM}`,
  steam: `${WK_STOVE}${WK_POT}<path d="M50 98 H190 V132 H50Z M54 66 H186 V98 H54Z" fill="#e3bd7c" ${FA_O}/><path d="M50 108 H190 M50 122 H190 M54 76 H186 M54 88 H186" stroke="#b98a52" stroke-width="2.5"/><path d="M70 66 Q74 42 120 42 Q166 42 170 66Z" fill="#efd09a" ${FA_O}/><ellipse cx="94" cy="62" rx="15" ry="7" fill="currentColor" ${FA_O}/><ellipse cx="146" cy="62" rx="15" ry="7" fill="currentColor" ${FA_O}/><ellipse cx="120" cy="60" rx="16" ry="8" fill="currentColor" ${FA_O}/><path d="M112 42 q8 -14 16 0" fill="none" stroke="#4a3826" stroke-width="5"/><g transform="translate(0 -26)">${WK_STEAM}</g>`,
  jar: `<g data-m="r,196,44,.25"><circle cx="196" cy="44" r="27" fill="#3d4f86" ${FA_O}/><path d="M169 44 a27 27 0 0 1 54 0Z" fill="#ffe27a" ${FA_O}/><circle cx="196" cy="31" r="6" fill="#ff9d3c"/><path d="M200 52 a8 8 0 1 0 3 11 a7 7 0 0 1 -3 -11Z" fill="#fff6c2"/></g>
    <path d="M66 84 Q24 120 40 178 Q50 228 78 228 H156 Q184 228 194 178 Q210 120 168 84Z" fill="#b4683e" ${FA_O}/><path d="M54 116 Q42 146 54 184" fill="none" stroke="#dc9a70" stroke-width="7" stroke-linecap="round"/><path d="M80 128 Q117 116 154 128 Q170 166 152 206 Q117 216 82 206 Q64 166 80 128Z" fill="#fff3dc" ${FA_O}/><path d="M74 150 Q117 140 160 150 Q164 178 151 205 Q117 214 83 205 Q70 178 74 150Z" fill="currentColor"/>
    ${[[96, 0], [118, .35], [140, .7]].map(([x, p]) => `<g data-m="u,44,.6,${p}"><circle cx="${x}" cy="196" r="6" fill="#fff" opacity=".75"/></g>`).join('')}<path d="M52 86 Q60 50 117 44 Q174 50 182 86 Q117 98 52 86Z" fill="#e3bd7c" ${FA_O}/><path d="M117 46 V90 M88 54 L76 86 M146 54 L158 86" stroke="#b98a52" stroke-width="3"/>`,
  warm: `<path d="M36 58 H204 V228 H36Z" fill="#c98f56" ${FA_O}/><path d="M52 74 H164 V214 H52Z" fill="#ffdf9e" ${FA_O}/><path d="M52 120 H164 M52 168 H164" stroke="#8a5a2a" stroke-width="6"/>${[[62, 92], [112, 92], [62, 140], [112, 140], [62, 186], [112, 186]].map(([x, y]) => `<path d="M${x} ${y} h42 l-4 24 h-34Z" fill="#fff" ${FA_O}/><ellipse cx="${x + 21}" cy="${y + 1}" rx="19" ry="6" fill="currentColor" ${FA_O}/>`).join('')}
    <path d="M178 96 a7 7 0 0 1 14 0 V160 a12 12 0 1 1 -14 0Z" fill="#fff" ${FA_O}/><path d="M185 118 V168" stroke="#e5473f" stroke-width="5" stroke-linecap="round"/><circle cx="185" cy="170" r="7" fill="#e5473f"/>${[[78, 0], [108, .4], [138, .75]].map(([x, p]) => `<g data-m="u,40,.5,${p}"><path d="M${x} 56 q-8 -8 0 -16 q8 -8 0 -16" fill="none" stroke="#ff9d3c" stroke-width="5" stroke-linecap="round" opacity=".7"/></g>`).join('')}`,
  dry: `<g data-m="r,186,42,.2"><path d="M186 2 V82 M146 42 H226 M158 14 L214 70 M214 14 L158 70" stroke="#ffb02e" stroke-width="6" stroke-linecap="round"/><circle cx="186" cy="42" r="25" fill="#ffe27a" ${FA_O}/></g><path d="M40 228 L70 78 M200 228 L170 78 M46 196 H194" stroke="#4a3826" stroke-width="12" stroke-linecap="round"/><path d="M40 228 L70 78 M200 228 L170 78 M46 196 H194" stroke="#c79a66" stroke-width="7" stroke-linecap="round"/>
    <g data-m="y,2,1,0"><path d="M36 106 H204 L214 134 H26Z" fill="#efd09a" ${FA_O}/>${[52, 92, 132, 172].map(x => `<rect x="${x}" y="110" width="28" height="18" rx="6" fill="currentColor" ${FA_O}/>`).join('')}</g><g data-m="y,2,1,.5"><path d="M28 160 H212 L222 190 H18Z" fill="#efd09a" ${FA_O}/>${[42, 86, 130, 174].map(x => `<rect x="${x}" y="165" width="30" height="19" rx="6" fill="currentColor" ${FA_O}/>`).join('')}</g>`,
  press: `<path d="M34 228 V40 H54 V228Z M186 228 V40 H206 V228Z M28 26 H212 V50 H28Z" fill="#a8743c" ${FA_O}/><g data-m="y,9,1,0"><path d="M112 14 H128 V104 H112Z" fill="#cfd8de" ${FA_O}/><path d="M112 32 l16 6 M112 52 l16 6 M112 72 l16 6" stroke="#8d9aa4" stroke-width="3"/><path d="M84 12 H156" stroke="#4a3826" stroke-width="13" stroke-linecap="round"/><path d="M84 12 H156" stroke="#c79a66" stroke-width="8" stroke-linecap="round"/><path d="M68 102 H172 V124 H68Z" fill="#c98f56" ${FA_O}/></g>
    <path d="M70 136 H170 V196 H70Z" fill="currentColor" ${FA_O}/><path d="M60 146 H180 V204 H60Z" fill="#e3bd7c" fill-opacity=".72" ${FA_O}/>${[80, 107, 133, 160].map(x => `<circle cx="${x}" cy="175" r="5" fill="#8a5a2a"/>`).join('')}<path d="M56 204 H184 V214 H56Z" fill="#8a5a2a" ${FA_O}/><g data-m="y,6,2,0"><path d="M84 216 v6 M118 216 v8 M152 216 v6" stroke="#8fd0e4" stroke-width="6" stroke-linecap="round"/></g>`,
  pound: `<path d="M54 134 H186 L174 184 Q160 194 158 228 H82 Q80 194 66 184Z" fill="#c98f56" ${FA_O}/><path d="M76 152 Q84 182 78 214 M120 156 V218 M164 152 Q156 182 162 214" fill="none" stroke="#9a6632" stroke-width="3"/><ellipse cx="120" cy="134" rx="66" ry="17" fill="#8a5a2a" ${FA_O}/><path d="M72 134 Q80 112 120 114 Q160 112 168 134 Q146 146 120 146 Q94 146 72 134Z" fill="currentColor" ${FA_O}/>
    <g data-m="p,214,96,13,1"><path d="M214 92 L112 58" stroke="#4a3826" stroke-width="13" stroke-linecap="round"/><path d="M214 92 L112 58" stroke="#e3bd7c" stroke-width="8" stroke-linecap="round"/><path d="M96 26 L134 38 L112 108 L74 96Z" fill="#b98a52" ${FA_O}/></g>`,
  mix: `<path d="M34 228 V60 H50 V228Z M190 228 V60 H206 V228Z M28 44 H212 V64 H28Z" fill="#a8743c" ${FA_O}/><g data-m="r,120,30,1"><circle cx="120" cy="30" r="21" fill="#ffd27a" ${FA_O}/><path d="M120 9 V51 M99 30 H141" stroke="#4a3826" stroke-width="4"/></g><ellipse cx="120" cy="148" rx="62" ry="15" fill="#8a5a2a" ${FA_O}/><ellipse cx="120" cy="152" rx="54" ry="12" fill="currentColor"/>
    <g data-m="e,28,5,1,0"><path d="M120 66 V146" stroke="#4a3826" stroke-width="13"/><path d="M120 66 V146" stroke="#e3bd7c" stroke-width="8"/><path d="M98 126 H142 V152 Q120 164 98 152Z" fill="#c79a66" ${FA_O}/></g><path d="M58 148 Q120 178 182 148 L172 226 H68Z" fill="#d9a566" ${FA_O}/><path d="M61 178 Q120 200 179 178 M65 206 Q120 222 175 206" fill="none" stroke="#7d8c98" stroke-width="7"/>`,
  smoke: `<path d="M30 70 L120 22 L210 70Z" fill="#8a5a2a" ${FA_O}/><path d="M42 70 H198 V228 H42Z" fill="#b98a52" ${FA_O}/><path d="M58 84 H182 V214 H58Z" fill="#5c3d28" ${FA_O}/><path d="M58 98 H182" stroke="#e3bd7c" stroke-width="6"/>${[80, 120, 160].map((x, i) => `<g data-m="p,${x},98,4,1"><path d="M${x} 98 V108" stroke="#fff" stroke-width="2.5"/><path d="M${x} 106 Q${x + 17} 124 ${x + 4} 148 L${x + 12} 162 H${x - 12} L${x - 4} 148 Q${x - 17} 124 ${x} 106Z" fill="currentColor" ${FA_O}/></g>`).join('')}
    <path d="M84 206 L156 194 M84 194 L156 206" stroke="#4a3826" stroke-width="13" stroke-linecap="round"/><path d="M84 206 L156 194 M84 194 L156 206" stroke="#c79a66" stroke-width="8" stroke-linecap="round"/><g data-m="y,3,3,0"><path d="M106 198 q-2 -12 8 -18 q8 6 12 -4 q12 12 6 22Z" fill="#ff9d3c"/></g>${[[72, 0], [104, .35], [138, .65], [168, .2]].map(([x, p]) => `<g data-m="u,92,.4,${p}"><path d="M${x} 190 q-10 -10 0 -20 q10 -10 0 -20" fill="none" stroke="#e8e2dc" stroke-width="7" stroke-linecap="round" opacity=".6"/></g>`).join('')}`,
  squeeze: `<g data-m="x,8,1,0"><path d="M8 88 L122 100 M12 110 L122 108" stroke="#4a3826" stroke-width="15" stroke-linecap="round"/><path d="M8 88 L122 100 M12 110 L122 108" stroke="#8fc45a" stroke-width="10" stroke-linecap="round"/><path d="M44 86 v12 M80 90 v12 M48 103 v12 M86 103 v10" stroke="#4d7a2a" stroke-width="3"/></g><path d="M66 228 V30 H84 V228Z M172 228 V30 H190 V228Z" fill="#a8743c" ${FA_O}/>
    <g data-m="r,128,66,1"><circle cx="128" cy="66" r="36" fill="#d9a566" ${FA_O}/><path d="M128 32 V100 M94 66 H162 M104 42 L152 90 M152 42 L104 90" stroke="#9a6632" stroke-width="3.5"/></g><g data-m="r,128,140,-1"><circle cx="128" cy="140" r="36" fill="#d9a566" ${FA_O}/><path d="M128 106 V174 M94 140 H162 M104 116 L152 164 M152 116 L104 164" stroke="#9a6632" stroke-width="3.5"/></g><g data-m="y,6,2,0"><path d="M112 178 v8 M130 180 v10 M146 178 v7" stroke="currentColor" stroke-width="7" stroke-linecap="round"/></g><path d="M88 192 H168 L160 228 H96Z" fill="#b5c2cc" ${FA_O}/><ellipse cx="128" cy="194" rx="38" ry="8" fill="currentColor" ${FA_O}/>`,
  grate: `<path d="M62 24 H178 L154 78 H86Z" fill="#e3bd7c" ${FA_O}/><ellipse cx="104" cy="30" rx="22" ry="12" fill="currentColor" ${FA_O}/><ellipse cx="140" cy="28" rx="24" ry="13" fill="currentColor" ${FA_O}/><path d="M48 228 V74 H66 V228Z M174 228 V74 H192 V228Z" fill="#a8743c" ${FA_O}/><g data-m="r,120,122,1"><circle cx="120" cy="122" r="44" fill="#cfd8de" stroke="#4a3826" stroke-width="7" stroke-dasharray="9 5"/><circle cx="120" cy="122" r="38" fill="#cfd8de"/>${[0, 60, 120, 180, 240, 300].map(a => `<circle cx="${(120 + 25 * Math.cos(a / 57.3)).toFixed(1)}" cy="${(122 + 25 * Math.sin(a / 57.3)).toFixed(1)}" r="5" fill="#8d9aa4"/>`).join('')}<circle cx="120" cy="122" r="8" fill="#4a3826"/></g>
    <g data-m="y,6,2,0"><path d="M92 172 v7 M112 176 v9 M132 174 v8 M150 172 v7" stroke="currentColor" stroke-width="8" stroke-linecap="round"/></g><path d="M66 192 H174 L164 228 H76Z" fill="#d9a566" ${FA_O}/><ellipse cx="120" cy="193" rx="52" ry="9" fill="currentColor" ${FA_O}/>`,
  plane: `<path d="M28 150 H212 V214 H28Z" fill="#d9a566" ${FA_O}/><path d="M42 170 H198 V204 H42Z" fill="#b98046" ${FA_O}/><path d="M22 136 H218 V154 H22Z" fill="#e3bd7c" ${FA_O}/><path d="M104 136 H138 L130 154 H96Z" fill="#cfd8de" ${FA_O}/><g data-m="x,34,1,0"><path d="M74 132 Q70 100 108 94 Q152 88 168 112 Q170 132 158 134Z" fill="currentColor" ${FA_O}/><path d="M92 114 Q118 104 146 112" fill="none" stroke="#8a5a3a" stroke-width="3"/></g>
    ${[[64, 186], [94, 192], [124, 184], [152, 192], [178, 186]].map(([x, y]) => `<path d="M${x - 12} ${y} q6 -12 12 -2 q6 8 13 -4" fill="none" stroke="#4a3826" stroke-width="8" stroke-linecap="round"/><path d="M${x - 12} ${y} q6 -12 12 -2 q6 8 13 -4" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/>`).join('')}`,
  gear: `<path d="M36 70 H204 V228 H36Z" fill="#9fb8c4" ${FA_O}/><path d="M56 154 H184 V212 H56Z" fill="#fffbe8" ${FA_O}/><path d="M60 182 H180 V208 H60Z" fill="currentColor"/><g data-m="r,92,110,1"><circle cx="92" cy="110" r="27" fill="#ffd27a" stroke="#4a3826" stroke-width="7" stroke-dasharray="9 5"/><circle cx="92" cy="110" r="8" fill="#4a3826"/></g><g data-m="r,148,110,-1"><circle cx="148" cy="110" r="27" fill="#ff9d7a" stroke="#4a3826" stroke-width="7" stroke-dasharray="9 5"/><circle cx="148" cy="110" r="8" fill="#4a3826"/></g><path d="M84 30 H156 L140 70 H100Z" fill="#e3bd7c" ${FA_O}/>`,
  idle: `<path d="M44 228 L54 186 M196 228 L186 186" stroke="#4a3826" stroke-width="14" stroke-linecap="round"/><path d="M44 228 L54 186 M196 228 L186 186" stroke="#c79a66" stroke-width="9" stroke-linecap="round"/><path d="M26 164 H214 V188 H26Z" fill="#e3bd7c" ${FA_O}/><rect x="66" y="50" width="108" height="100" rx="24" fill="#fffbe8" fill-opacity=".85" stroke="#8a5a2a" stroke-width="4" stroke-dasharray="12 9"/><path d="M120 76 V124 M96 100 H144" stroke="#e8960a" stroke-width="11" stroke-linecap="round"/>`
};
const wkPic = (t, c, w = 240) => `<svg viewBox="0 0 240 230" width="${w}" height="${Math.round(w * 23 / 24)}" style="color:${c}">${WK_DRAW[t] || WK_DRAW.gear}</svg>`;
const wkMix = (c, r) => '#' + [1, 3, 5].map(i => { const [a, b] = c.map(x => parseInt(x.slice(i, i + 2), 16)); return Math.round(a + (b - a) * r).toString(16).padStart(2, '0'); }).join('');
/** 原料 → 器具 → 成品,一排圖(選單和圖鑑共用) */
function wkFlow(k, count) {
  const M = wkMake(k), ar = '<i class="fw-ar">▶</i>', raw = Object.entries(FACTORY[k].need);
  return `<div class="fw-flow">${raw.map(([r, n]) => `<span class="fw-r">${ico(r)}${count ? `<small>${S.inv[r] || 0}/${n}</small>` : ''}</span>`).join('')}${raw.length ? ar : ''}${M.st.map((t, i) => wkPic(t, wkMix(M.c, (i + 1) / (M.st.length + 1)), 58)).join('')}${ar}<span class="fw-p">${ico(k)}</span></div>`;
}
const WK_WHEEL = `<svg viewBox="0 0 150 150" width="150" height="150"><path d="M58 150 L69 72 H81 L92 150Z" fill="#a8743c" ${FA_O}/><g class="fw-spin"><circle cx="75" cy="75" r="60" fill="none" stroke="#4a3826" stroke-width="17"/><circle cx="75" cy="75" r="60" fill="none" stroke="#e8a04a" stroke-width="11"/><path d="M75 18 V132 M18 75 H132" stroke="#4a3826" stroke-width="12"/><path d="M75 18 V132 M18 75 H132" stroke="#f3c27a" stroke-width="7"/><circle cx="75" cy="75" r="14" fill="#cfd8de" ${FA_O}/><circle cx="75" cy="17" r="15" fill="#e5605a" ${FA_O}/><circle cx="70" cy="12" r="4" fill="#fff" opacity=".8"/></g></svg>`;
const WK_YARN = `<svg viewBox="0 0 140 96" width="140" height="96"><path d="M84 40 L122 4 M56 40 L28 6" stroke="#4a3826" stroke-width="8" stroke-linecap="round"/><path d="M84 40 L122 4 M56 40 L28 6" stroke="#f3d9a0" stroke-width="4" stroke-linecap="round"/>${[[46, 38, 23, '#ff9db4', '#d9607e'], [94, 38, 23, '#8fc7ee', '#4d8fbe'], [70, 28, 24, '#ffd27a', '#d99a2a']].map(([x, y, r, a, b]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${a}" ${FA_O}/><path d="M${x - 17} ${y - 8} q17 -12 32 2 M${x - 19} ${y + 2} q19 -12 37 2 M${x - 8} ${y - 19} q-8 16 2 34" fill="none" stroke="${b}" stroke-width="2.5"/>`).join('')}<path d="M16 48 H124 L112 92 H28Z" fill="#d9a566" ${FA_O}/><path d="M20 62 H120 M24 77 H116 M44 50 L48 90 M70 50 V90 M96 50 L92 90" stroke="#9a6632" stroke-width="3"/></svg>`;
const WK_BOOK = `<svg viewBox="0 0 140 96" width="140" height="96"><path d="M8 16 H132 V90 H8Z" fill="#b4683e" ${FA_O}/><path d="M70 20 Q42 4 14 12 V80 Q42 74 70 88 Q98 74 126 80 V12 Q98 4 70 20Z" fill="#fffbe8" ${FA_O}/><path d="M70 20 V88" stroke="#4a3826" stroke-width="2.5"/><path d="M26 34 q8 -14 14 0 q-7 12 -14 0Z M33 40 V60" fill="#ffd27a" stroke="#8a6420" stroke-width="2.5"/><path d="M50 48 h10 m-5 -5 l6 5 l-6 5" fill="none" stroke="#e8960a" stroke-width="4" stroke-linecap="round"/><path d="M86 38 H112 L108 62 H90Z" fill="#c4e69a" ${FA_O}/><path d="M24 70 H58 M84 72 H114" stroke="#c89a5a" stroke-width="3" stroke-linecap="round"/></svg>`;
// 標籤:[底色, 圖案]
const WK_LAB = [['#ffb3b0', '<path d="M8 22 H88 M8 40 H88 M28 8 V54 M48 8 V54 M68 8 V54" stroke="#e5605a" stroke-width="4"/>'], ['#bfe3f7', '<path d="M12 24 q9 -10 18 0 t18 0 t18 0 t18 0 M12 40 q9 -10 18 0 t18 0 t18 0 t18 0" fill="none" stroke="#3a8ac0" stroke-width="5" stroke-linecap="round"/>'], ['#d5efb8', '<path d="M48 50 Q16 40 48 12 Q80 40 48 50Z M48 50 V24" fill="#7cc653" stroke="#4d8a2e" stroke-width="3"/>'],
  ['#fff0b0', '<path d="M48 12 l6 13 l14 2 l-10 10 l2 14 l-12 -7 l-12 7 l2 -14 l-10 -10 l14 -2Z" fill="#ffc23d" stroke="#c07a10" stroke-width="3" stroke-linejoin="round"/>'], ['#ffd6e4', '<path d="M48 50 Q18 32 30 18 Q41 9 48 23 Q55 9 66 18 Q78 32 48 50Z" fill="#ff7a9e" stroke="#c9446c" stroke-width="3"/>'], ['#e2d4f7', '<path d="M48 50 L22 26 Q30 10 48 12 Q66 10 74 26Z M48 50 V14 M48 50 L34 16 M48 50 L62 16" fill="#b494e6" stroke="#6f4db0" stroke-width="3" stroke-linejoin="round"/>']];
const wkLab = (n, w = 96) => { const L = WK_LAB[n] || WK_LAB[0]; return `<svg viewBox="0 0 96 62" width="${w}" height="${Math.round(w * 62 / 96)}"><rect x="3" y="3" width="90" height="56" rx="10" fill="${L[0]}" ${FA_O}/>${L[1]}</svg>`; };
const WK_BOX = open => `<svg viewBox="0 0 260 190" width="260" height="190">${open ? `<path d="M30 60 L4 28 H78 L96 60Z M230 60 L256 28 H182 L164 60Z" fill="#e8bd84" ${FA_O}/><path d="M30 60 H230 V86 H30Z" fill="#8a5a2a" ${FA_O}/>` : `<path d="M30 60 L48 34 H212 L230 60Z" fill="#e8bd84" ${FA_O}/><path d="M118 34 H142 V60 H118Z" fill="#fff0c4" ${FA_O}/>`}<path d="M30 ${open ? 74 : 60} H230 V184 H30Z" fill="#d9a566" ${FA_O}/><path d="M44 172 H92 M168 172 H216" stroke="#b98046" stroke-width="4" stroke-linecap="round"/></svg>`;
function wkScene(ph) {
  const N = ph === 'night', sky = { morning: ['#ffd9c0', '#bfe8f5'], day: ['#8fd3f5', '#e4f6fb'], dusk: ['#f7a07a', '#ffe0b0'], night: ['#1f2f5f', '#4a6a9a'] }[ph], w = N ? ['#b98f66', '#a67c55', '#93693f'] : ph === 'dusk' ? ['#f3cb98', '#e6b880', '#c79760'] : ['#f7dcb0', '#eccb98', '#d3a870'];
  const win = x => `<g transform="translate(${x} 234)"><rect x="-54" y="0" width="108" height="124" rx="12" fill="url(#fwsky)" stroke="#8a5a2a" stroke-width="10"/><path d="M-49 92 Q-20 70 10 88 T49 82 V119 H-49Z" fill="${N ? '#4f7f5a' : '#a8d878'}"/>${N ? '<path d="M18 24 a14 14 0 1 0 12 20 a12 12 0 0 1 -12 -20Z" fill="#fff3b8"/><circle cx="-26" cy="30" r="2.5" fill="#fff"/><circle cx="-10" cy="56" r="2" fill="#fff"/>' : `<circle cx="20" cy="${ph === 'day' ? 32 : 66}" r="14" fill="${ph === 'dusk' ? '#ff8a5c' : '#ffe27a'}"/><path d="M-40 44 q4 -12 16 -8 q10 -10 18 8Z" fill="#fff" opacity=".9"/>`}<path d="M0 0 V124 M-54 62 H54" stroke="#8a5a2a" stroke-width="6"/><path d="M-64 128 H64" stroke="#8a5a2a" stroke-width="12" stroke-linecap="round"/></g>`;
  const lamp = x => `${N || ph === 'dusk' ? `<circle cx="${x}" cy="196" r="120" fill="url(#fwglow)"/>` : ''}<path d="M${x} 0 V184" stroke="#4a3826" stroke-width="4"/><path d="M${x - 22} 200 Q${x} 168 ${x + 22} 200Z" fill="#e5605a" ${FA_O}/><circle cx="${x}" cy="204" r="8" fill="${N || ph === 'dusk' ? '#fff3b0' : '#fffbe8'}" stroke="#4a3826" stroke-width="2"/>`;
  return `<svg viewBox="0 0 1024 768" width="1024" height="768"><defs><linearGradient id="fwsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient><radialGradient id="fwglow"><stop offset="0" stop-color="#fff0a8" stop-opacity=".6"/><stop offset="1" stop-color="#fff0a8" stop-opacity="0"/></radialGradient></defs>
    <rect width="1024" height="560" fill="${w[0]}"/><path d="M0 64 H1024 M0 128 H1024 M0 192 H1024 M0 256 H1024 M0 320 H1024 M0 384 H1024 M0 448 H1024" stroke="${w[1]}" stroke-width="4"/><path d="M0 0 H14 V560 H0Z M1010 0 H1024 V560 H1010Z" fill="${w[2]}"/>${win(344)}${win(680)}${lamp(344)}${lamp(680)}
    <rect y="548" width="1024" height="220" fill="${w[1]}"/><path d="M0 548 H1024" stroke="#8a5a2a" stroke-width="8"/><path d="M0 604 H1024 M0 664 H1024 M0 724 H1024 M180 552 V604 M520 552 V604 M860 552 V604 M80 604 V664 M420 604 V664 M740 604 V664 M250 664 V724 M600 664 V724 M940 664 V724" stroke="${w[2]}" stroke-width="3"/>
    <path d="${[176, 512, 848].map(x => `M${x} 520 V640`).join(' ')}" stroke="#4a3826" stroke-width="18"/><path d="${[176, 512, 848].map(x => `M${x} 520 V640`).join(' ')}" stroke="#9fb0ba" stroke-width="11"/><path d="${[30, 344, 680, 994].map(x => `M${x} 520 V572`).join(' ')}" stroke="#8a5a2a" stroke-width="16" stroke-linecap="round"/>
    <rect x="-20" y="456" width="1064" height="70" rx="34" fill="#7d8c98" stroke="#4a3826" stroke-width="4"/><rect x="-20" y="456" width="1064" height="17" rx="8" fill="#5b6973"/>
    <path d="M14 744 Q2 690 24 664 H66 Q90 690 78 744Z" fill="#e3c594" ${FA_O}/><path d="M22 664 q22 -20 46 0" fill="#d9a441" ${FA_O}/><path d="M45 728 V694 M45 706 q-12 -2 -12 -13 M45 706 q12 -2 12 -13 M45 718 q-12 -2 -12 -13 M45 718 q12 -2 12 -13" fill="none" stroke="#b98a2a" stroke-width="4" stroke-linecap="round"/></svg>`;
}

/* ---------- 畫面 ---------- */
const WK_HELP = '點空的機台,選要做的東西。手指在手把上轉圈圈,機器會轉得更快。做好以後點一下機台,就能裝箱。';
const WK_GO = { port: ['去漁港', '漁港'], ranch: ['去牧場', '牧場'], farm: ['去農場', '農場'], adv: ['旅行去!', '旅行的時候'] };
function wkMain() {
  const e = S.eels[S.active], key = S.active === 'a' ? 'eelA' : 'eelB', first = !S.factory;
  if (first) { S.factory = { slots: [null, null, null] }; invAdd('小麥', 2); }
  const D = wkData(), now = () => Date.now(), isMade = k => !!FACTORY[k], calm = matchMedia('(prefers-reduced-motion:reduce)').matches; save();
  const sc = screen('fms fws', `<div class="fbg">${wkScene(todPhase())}</div><div class="say">${zh(WK_HELP)}${skLv('工廠達人') ? `<div>🏅 ${zh('工廠達人讓等待縮短了')}<b class="fpct">${pct(skLv('工廠達人'))}%</b></div>` : ''}</div>
    <div class="fw-belt"><i></i></div><div class="eelw wiggle fw-eel">${eelSVG(S.active, e.outfit, 84)}</div><div id="fneed"></div>
    <div id="plots">${[0, 1, 2].map(i => `<div class="plot" data-i="${i}" role="button" tabindex="0" style="left:${12 + i * 336}px"><div class="fw-plate"></div><div class="fw-tool"></div><div class="fw-in"></div><div class="fw-out"></div><div class="fw-steps"></div><div class="fw-bar"><i></i></div></div>`).join('')}</div>
    <div id="fwcr">${[0, 1, 2].map(i => `<div class="fw-crank" data-i="${i}" role="button" tabindex="0" style="left:${91 + i * 336}px">${WK_WHEEL}<span></span></div>`).join('')}</div>
    <button class="fw-spot" data-s="wool" style="left:268px">${WK_YARN}<span>${zh('毛線工坊')}</span></button><button class="fw-spot" data-s="book" style="left:604px">${WK_BOOK}<span>${zh('加工圖鑑')}</span></button>`, 'backgrounds/home_day.jpg');
  saWatch(sc, 'factory');
  const old = sc.querySelector('.bgimg'); if (old) old.remove();      // 自己畫背景(和農場一樣)
  const box = sc.querySelector('#plots'), cranks = sc.querySelector('#fwcr'), need = sc.querySelector('#fneed'), belt = sc.querySelector('.fw-belt');
  const paint = (el, h) => { if (el._h === h) return false; el._h = h; el.innerHTML = h; return true; };
  const UI = [0, 1, 2].map(i => { const p = box.children[i], c = cranks.children[i], q = s => p.querySelector('.fw-' + s); return { p, c, plate: q('plate'), tool: q('tool'), in: q('in'), out: q('out'), steps: q('steps'), bar: q('bar').firstChild, lab: c.lastChild, spin: c.querySelector('.fw-spin'), parts: [], a: i * 40, v: 0, acc: 0, st: '' }; });
  const left = p => wkDur(p.k) - (now() - p.t);
  let demo = null;      // 剛開始做:一句一句介紹步驟,機台先換成那一步的器具

  /* 每秒更新:只改有變的地方,器具換了才重畫 */
  function update(i) {
    const U = UI[i], p = D.slots[i], st = !p ? 'idle' : left(p) <= 0 ? 'ready' : 'run', M = p && wkMake(p.k), r = p ? Math.max(0, Math.min(1, 1 - left(p) / wkDur(p.k))) : 0;
    if (U.st === 'run' && st === 'ready') SND.ok();
    if (U.st !== st) { U.st = st; U.p.className = 'plot ' + st; U.c.className = 'fw-crank ' + st; }
    const s = !p ? 0 : demo && demo.i === i ? demo.s : Math.min(M.st.length - 1, Math.floor(r * M.st.length));
    paint(U.plate, !p ? zh('點我開始做') : st === 'ready' ? '🎉 ' + zh('點我裝箱') : `${zh(p.k)} ⏳ <b class="cd"></b>`);
    if (st === 'run') U.plate.querySelector('.cd').textContent = mmss(left(p));
    if (paint(U.tool, !p ? wkPic('idle', '#fff') : wkPic(M.st[s], '').replace('style="color:"', ''))) { U.parts = [...U.tool.querySelectorAll('[data-m]')].map(el => [el, ...el.dataset.m.split(',').map((x, n) => n ? +x : x)]); move(i); }
    if (p) U.tool.style.color = wkMix(M.c, r);
    paint(U.in, p && st === 'run' ? Object.entries(FACTORY[p.k].need).slice(0, 1).map(([x]) => ico(x)).join('') : '');
    U.in.style.transform = `translateX(${Math.round(r * 40)}px) scale(${(1 - r * .7).toFixed(2)})`;
    paint(U.out, p ? ico(p.k).repeat(st === 'ready' ? FACTORY_YIELD : 1) : '');
    U.out.style.transform = st === 'ready' ? '' : `translateX(${Math.round(r * 40 - 40)}px) scale(${(.2 + r * .8).toFixed(2)})`;
    paint(U.steps, p ? M.st.map((t, n) => `<span class="${st === 'ready' || n < s ? 'ok' : n === s ? 'on' : ''}">${zh(WK_T[t][1])}</span>`).join('<i>▶</i>') : '');
    U.bar.style.transform = `scaleX(${r.toFixed(3)})`;
    const c = p && p.cut || 0;
    paint(U.lab, zh(st === 'idle' ? '手把' : st === 'ready' ? '做好了' : !wkCut(p, wkDur(p.k)) ? '最快了!' : c ? `快了 ${Math.round(c / 1000)} 秒` : '轉圈圈'));
  }
  function render() { [0, 1, 2].forEach(update); belt.classList.toggle('on', UI.some(U => U.st === 'run')); paint(need, needBar(farmNeeds(isMade), '小鎮現在不缺加工品,做你喜歡的吧!')); }

  /* 齒輪和器具:U.a 是轉到幾度,手把和器具的零件都跟著它 */
  function move(i) {
    const U = UI[i], a = U.a; U.spin.setAttribute('transform', `rotate(${a.toFixed(1)} 75 75)`);
    U.parts.forEach(([el, t, p, q, m, n]) => {
      const w = (k, h) => Math.sin((a * k / 360 + h) * 2 * Math.PI);
      if (t === 'r') el.setAttribute('transform', `rotate(${(a * m).toFixed(1)} ${p} ${q})`);
      else if (t === 'p') el.setAttribute('transform', `rotate(${(w(n, 0) * m).toFixed(1)} ${p} ${q})`);
      else if (t === 'e') el.setAttribute('transform', `translate(${(w(m, n + .25) * p).toFixed(1)} ${(w(m, n) * q).toFixed(1)})`);
      else if (t === 'u') { const f = ((a * q / 360 + m) % 1 + 1) % 1; el.setAttribute('transform', `translate(0 ${(-f * p).toFixed(1)})`); el.setAttribute('opacity', (1 - f).toFixed(2)); }
      else el.setAttribute('transform', `translate(${t === 'x' ? (w(q, m) * p).toFixed(1) + ' 0' : '0 ' + (w(q, m) * p).toFixed(1)})`);
    });
  }
  let raf = 0, lt = 0;
  const loop = t => {
    raf = requestAnimationFrame(loop); const dt = Math.min(50, t - lt) / 1000; lt = t;
    UI.forEach((U, i) => {
      if (held && held.i === i) return;      // 手指握著的時候由手指轉
      const sp = (U.st === 'run' && !calm ? 70 : 0) + U.v; U.v = U.v > 8 ? U.v * Math.pow(.12, dt) : 0; if (sp) { U.a += sp * dt; move(i); }
    });
  };

  /* 搖手把:每轉滿一圈就把開始的時間往前移一點;來回晃會互相抵消,不算圈 */
  let held = null, turned = false;
  function gain(i) {
    const p = D.slots[i]; if (!p || left(p) <= 0) return; const c = wkCut(p, wkDur(p.k)); tone(420 + (p.cut || 0) / 90, .08, 'triangle', 0, .1);
    if (c) { p.t -= c; p.cut = (p.cut || 0) + c; save(); burst(176 + i * 336, 560, ['⚙️', '✨']); }
    update(i);
  }
  function turn(i, d) { const U = UI[i]; U.a += d; if (U.st === 'run') { U.acc += d; if (Math.abs(U.acc) >= 360) { U.acc -= Math.sign(U.acc) * 360; gain(i); } } move(i); }
  cranks.onpointerdown = ev => {
    const c = ev.target.closest('.fw-crank'); if (!c || held) return; turned = false;
    held = { i: +c.dataset.i, id: ev.pointerId, c, a: null, mv: 0 }; try { c.setPointerCapture(ev.pointerId); } catch (err) { }
  };
  cranks.onpointermove = ev => {
    if (!held || ev.pointerId !== held.id) return; const r = held.c.firstChild.getBoundingClientRect(), x = ev.clientX - r.left - r.width / 2, y = ev.clientY - r.top - r.height / 2;
    if (Math.hypot(x, y) < r.width * .12) { held.a = null; return; }      // 太靠近軸心,角度會亂跳
    const a = Math.atan2(y, x) * 180 / Math.PI; if (held.a != null) { const d = ((a - held.a + 540) % 360) - 180; held.mv += Math.abs(d); if (held.mv > 12) turned = true; turn(held.i, d); } held.a = a;
  };
  cranks.onpointerup = cranks.onpointercancel = ev => { if (held && ev.pointerId === held.id) { if (turned && !calm) UI[held.i].v = 260; held = null; if (ev.type === 'pointercancel') turned = false; } };
  cranks.onclick = ev => {      // 點一下 = 轉一圈;空的、做好的機台等於點機台
    if (turned) { turned = false; return; } const c = ev.target.closest('.fw-crank'); if (!c) return; const i = +c.dataset.i;
    if (UI[i].st !== 'run') { tapSlot(i); return; } if (!calm) UI[i].v = Math.min(1500, UI[i].v + 760); gain(i);
  };

  /* 選產品 */
  const making = k => D.slots.reduce((a, p) => a + (p && p.k === k ? FACTORY_YIELD : 0), 0);
  function picker(i, want) {
    const N = farmNeeds(isMade), lack = k => (N[k] || 0) > (S.inv[k] || 0) + making(k), pt = k => (k === want ? 4 : 0) + (lack(k) ? 2 : 0) + (wkCan(k) ? 1 : 0);
    const cards = Object.keys(FACTORY).sort((a, b) => pt(b) - pt(a)).map((k, n) => {
      const F = FACTORY[k], miss = Object.keys(F.need).find(r => (S.inv[r] || 0) < F.need[r]), f = miss && wkFrom(miss);
      return `<div class="fw-card${miss ? ' off' : ''}${lack(k) ? ' want' : ''}" data-t="${wkMake(k).tab}" data-n6="${n < 6 ? 1 : 0}">${wkFlow(k, 1)}<div class="fw-inf"><div><b>${zh(k)}</b> <small>x${FACTORY_YIELD} ⏳ ${mmss(wkDur(k))}</small>${lack(k) ? `<small class="fw-w">📋 ${zh('小鎮要 ' + N[k] + ' 個')}</small>` : ''}${miss ? `<small class="fw-m">${zh('還差 ' + (F.need[miss] - (S.inv[miss] || 0)) + ' 個' + miss)}</small>` : ''}</div>${miss ? `<button class="btn" data-go="${miss}">${zh(f === 'make' ? '先做' + miss : WK_GO[f][0])}</button>` : `<button class="btn go" data-k="${k}">${zh('做')}</button>`}</div></div>`;
    }).join('');
    const o = overlay('做什麼?', `<div class="fw-grid">${cards}</div>`); o.classList.add('fw-pick');
    const tabs = document.createElement('div'); tabs.className = 'fw-tabs'; tabs.innerHTML = WK_TABS.map(t => `<button class="btn" data-tab="${t}">${zh(t)}</button>`).join('');
    const pb = o.querySelector('.pb'); pb.before(tabs);
    const page = t => { [...tabs.children].forEach(x => x.classList.toggle('go', x.dataset.tab === t)); pb.scrollTop = 0; o.querySelectorAll('.fw-card').forEach(c => { c.style.display = (t === '推薦' ? c.dataset.n6 === '1' : c.dataset.t === t) ? '' : 'none'; }); };
    page('推薦'); tabs.onclick = ev => { const b = ev.target.closest('[data-tab]'); if (b) { SND.pop(); page(b.dataset.tab); } };
    o.querySelectorAll('[data-go]').forEach(b => b.onclick = () => {
      const r = b.dataset.go, f = wkFrom(r); SND.pop(); o.remove(); if (f === 'make') { picker(i, r); return; }
      if (f === 'adv') map(); else town(f); const m = `${r}可以在${WK_GO[f][1]}拿到`; toast(m, 2400); say(m, 'guide');
    });
    o.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      const k = b.dataset.k; if (D.slots[i] || !wkCan(k)) return;
      Object.entries(FACTORY[k].need).forEach(([r, n]) => invAdd(r, -n)); D.slots[i] = { k, t: now() }; save(); SND.pop(); o.remove(); UI[i].acc = 0; intro(i, k); render();
      toast('機器開始做' + k + '了!', 1100); say(k + ':' + wkHow(k).join(','), 'guide');
    });
  }
  function intro(i, k) {
    if (demo) clearTimeout(demo.t); const how = wkHow(k), n = wkMake(k).st.length; let j = 0; demo = { i, s: 0, t: 0 };
    const next = () => {
      if (j >= how.length) { demo = null; update(i); return; }
      demo.s = Math.floor(j * n / how.length); stage.querySelectorAll('.toast').forEach(t => t.remove()); toast(`${j + 1}. ${how[j]}`, 1900); update(i); j++; demo.t = setTimeout(next, 1700);
    };
    demo.t = setTimeout(next, 1100);
  }

  /* 收成:先存檔,裝箱只是好玩,中途關掉東西也不會少 */
  function tapSlot(i) {
    const p = D.slots[i]; if (!p) { picker(i); return; }
    if (left(p) > 0) { SND.soft(); toast('還在做,' + mmss(left(p)) + ' 後再來。轉手把會快一點!'); return; }
    if (demo && demo.i === i) { clearTimeout(demo.t); demo = null; }
    const was = farmReady(), k = p.k; invAdd(k, FACTORY_YIELD); D.slots[i] = null; D.mk[k] = (D.mk[k] || 0) + 1; add(e, 'mood', 3); save(); UI[i].st = ''; SND.ok(); render(); pack(k);
    const m = orderMsg(was); toast(`做好了!得到 ${FACTORY_YIELD} 個${k}` + m, 2200); say(`做好了,得到${FACTORY_YIELD}個${k}` + m, key);
  }
  function pack(k) {
    const n = FACTORY_YIELD, o = overlay('裝箱', `<div class="fw-pk"><div class="fw-pb"></div><div class="fw-hint">${zh('把' + k + '往下滑進箱子')}</div>${Array.from({ length: n }, (_, j) => `<div class="fw-it" role="button" tabindex="0" style="left:${350 + (j - (n - 1) / 2) * 170}px;animation-delay:${j * .15}s">${ico(k)}</div>`).join('')}<div class="fw-bx">${WK_BOX(1)}</div></div>`, null, '收好了');
    o.classList.add('fw-pack'); const g = o.querySelector('.fw-pk'), bx = g.querySelector('.fw-bx'), hint = g.querySelector('.fw-hint'); let inn = 0;
    // 往下撥(放手時還會順著速度滑一段)就算進箱子;沒撥到會滑回原位;點一下也可以
    const flick = (el, done) => {
      let d = null, slid = false, gone = false; const go = () => { if (gone) return; gone = true; el.style.pointerEvents = 'none'; el.style.transition = 'transform .35s ease-in,opacity .2s .28s'; el.style.transform = `translate(${350 - el.offsetLeft - el.offsetWidth / 2}px,${310 - el.offsetTop - el.offsetHeight / 2}px) scale(.6)`; el.style.opacity = 0; SND.pop(); setTimeout(() => { if (o.isConnected) done(); }, 380); };
      el.onpointerdown = ev => { slid = false; d = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, ly: ev.clientY, lt: ev.timeStamp, v: 0 }; el.style.animation = 'none'; el.style.transition = 'none'; try { el.setPointerCapture(ev.pointerId); } catch (err) { } };
      el.onpointermove = ev => { if (!d || gone || ev.pointerId !== d.id) return; const z = window.SC || 1, dx = (ev.clientX - d.x) / z, dy = (ev.clientY - d.y) / z; if (Math.hypot(dx, dy) > 10) slid = true; d.v = (ev.clientY - d.ly) / z / Math.max(1, ev.timeStamp - d.lt); d.ly = ev.clientY; d.lt = ev.timeStamp; d.dy = dy; el.style.transform = `translate(${dx}px,${dy}px)`; };
      el.onpointerup = el.onpointercancel = ev => { if (!d || gone || ev.pointerId !== d.id) return; const w = d; d = null; if (ev.type === 'pointerup' && slid && w.dy + Math.min(2, w.v) * 160 > 90) go(); else { el.style.transition = 'transform .25s'; el.style.transform = ''; } };
      el.onclick = () => { if (slid) { slid = false; return; } go(); };
    };
    g.querySelectorAll('.fw-it').forEach(el => flick(el, () => { if (++inn === n) labels(); }));
    function labels() {
      bx.innerHTML = WK_BOX(0); hint.innerHTML = zh('選一張標籤貼上去'); g.classList.add('lab'); const mine = D.lab[k];      // 上次用的標籤排第一個
      const L = WK_LAB.map((_, j) => j).sort((a, b) => (b === mine) - (a === mine));
      L.forEach((j, x) => {
        const c = document.createElement('div'); c.className = 'fw-lb' + (j === mine ? ' my' : ''); c.setAttribute('role', 'button'); c.tabIndex = 0; c.dataset.l = j; c.innerHTML = wkLab(j); c.style.left = 8 + x * 116 + 'px'; g.appendChild(c);
        flick(c, () => {
          if (g.classList.contains('end')) return; g.classList.add('end'); D.lab[k] = j; const day = D.bd !== gDay(); if (day) { D.bd = gDay(); add(e, 'mood', 5); } save();
          bx.insertAdjacentHTML('beforeend', `<div class="fw-on">${wkLab(j, 112)}</div>`); hint.innerHTML = zh(day ? '今天的第一箱!心情變得更好了' : '裝好一箱' + k + '了!'); SND.ok(); setTimeout(() => o.remove(), 1500);
        });
      });
    }
  }
  function book() {
    const ks = Object.keys(FACTORY), n = ks.filter(k => D.mk[k]).length;
    const o = overlay('加工圖鑑', `<div class="fw-tiles">${ks.map(k => `<div class="fw-tile${D.mk[k] ? '' : ' no'}" data-b="${k}" role="button" tabindex="0">${ico(k)}<small>${zh(k)}</small></div>`).join('')}</div><div class="fw-alb"></div>`); o.classList.add('fw-pick');
    const show = k => {      // 做過的才看得到從原料到成品的過程
      o.querySelectorAll('.fw-tile').forEach(t => t.classList.toggle('on', t.dataset.b === k));
      o.querySelector('.fw-alb').innerHTML = !k || !D.mk[k] ? `<div class="fw-how">${zh('做過')} ${n} / ${ks.length}<br>${zh(k ? k + '還沒做過,到機台做做看吧!' : '點一個做過的東西,看看它是怎麼做出來的')}</div>`
        : `<div class="fw-inf"><div>${wkFlow(k)}</div><div><b>${zh(k)}</b> <small>x${D.mk[k] * FACTORY_YIELD}</small><small class="fw-m">${zh([...new Set(wkMake(k).st)].map(t => t === 'gear' ? (MACHINE[k] || [0, WK_T.gear[0]])[1] : WK_T[t][0]).join('、'))}</small></div>${D.lab[k] != null ? wkLab(D.lab[k], 64) : ''}</div><div class="fw-how">${zh(FACTORY_HOW[k] || '')}</div>`;
    };
    show(); o.querySelector('.fw-tiles').onclick = ev => { const t = ev.target.closest('.fw-tile'); if (!t) return; const k = t.dataset.b; SND.pop(); show(k); if (D.mk[k]) say(k + ':' + wkHow(k).join(','), 'guide'); };
  }
  box.onclick = ev => { const el = ev.target.closest('.plot'); if (el) tapSlot(+el.dataset.i); };
  sc.querySelectorAll('.fw-spot').forEach(b => b.onclick = () => { SND.pop(); if (b.dataset.s === 'wool') town('wool'); else book(); });
  need.onclick = ev => {
    if (ev.target.closest('[data-bd]')) { SND.pop(); farmToBoard(); return; }
    const c = ev.target.closest('[data-n]'); if (!c) return; SND.pop(); const k = c.dataset.n, i = D.slots.findIndex(p => !p), mine = D.slots.filter(p => p && p.k === k);
    if (mine.some(p => left(p) <= 0)) { toast(k + '做好了,點機台裝箱!'); return; }
    if (mine.length && (S.inv[k] || 0) + making(k) >= (farmNeeds(isMade)[k] || 0)) { toast(k + '正在做,等一下就好了'); return; }
    if (i < 0) { toast('三個機台都在忙,先等一個做好'); return; }
    picker(i, k);
  };
  backBtn(sc, () => town());
  render(); raf = requestAnimationFrame(loop);
  const iv = setInterval(render, 1000);
  cleanup = () => { clearInterval(iv); cancelAnimationFrame(raf); if (demo) clearTimeout(demo.t); };
  say(first ? '歡迎來到快樂工廠!送你兩袋小麥,磨成麵粉試試看吧' : '歡迎來到快樂工廠!', key);
}
function factory() { wkMain(); }      // 用宣告的:ranch.js 的舊版刪不刪都能跑
TOWN_FN.factory = () => factory();      // wool.js 原本會再疊一顆「毛線工坊」按鈕;入口已經畫在場景裡
