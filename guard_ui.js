'use strict';
/* ===== 守護家園 畫面(GAMES.guard) =====
   canvas 畫地圖、塔、害蟲、英雄;點虛線格子蓋塔(側邊欄;也可以按住塔拖到地圖上,綠框可以蓋、紅框不行)、點塔升級或賣掉、點英雄出現 ✨💥ℹ️✖ 圓鈕,再點路叫牠走過去。
   每關開始先出「出發畫面」:選流派、帶哪些塔(塔位)、帶哪些英雄;英雄天賦也在這裡選。點英雄 → 選單裡放魔法、大絕招。
   防治派:點會放東西的塔 →「放籠子/網子」→ 點範圍裡的路;點壞掉的籠子、網子可以修;點政策建築發布政策。
   每波攻勢打完停下來,出「要調整嗎?」橫幅和「▶ 下一波」;長大的害蟲畫大一點加 💪;失敗畫面列出這一關的奇效組合。
   困難模式 GAMES.guardH:同一個畫面,關卡換成 GD.LVH;照章開:第 1 章普通關都過了,關卡表右下出現「💀 挑戰困難模式」;每一章的困難關要那一章的普通關都過了。
   規則在 guard.js(GD),地圖和關卡在 guard_lv.js。這個檔只管畫面和觸控。 */
MGL.guard = GD.LV.map((L, i) => ({ gi: i, t: L.t }));
MGL.guardH = GD.LVH.map((L, i) => ({ gi: i, t: L.t, hard: 1 }));      // 困難模式:照章開(MG_GATE.guardH)
// 第 3 顆星的條件不主動顯示(每關不同),要在遊戲裡點「⭐ 說明」才看得到
STAR_RULES.guard = STAR_RULES.guardH = ['守住家園,過關', '家的心剩一半以上', '做到一個小挑戰(在遊戲裡點「⭐ 說明」看)'];
const gdPass = g => Object.values(mgState().best[g] || {}).filter(b => b && b.s >= 1).length;      // 過了幾關
const gdBeat = (g, n) => ((mgState().best[g] || {})[n] || {}).s >= 1;      // 第 n 關過了沒(和 gdPass 同一個算法)
const gdChDone = c => GD.LV.every((L, i) => L.ch !== c || gdBeat('guard', i + 1));      // 第 c 章的普通關都過了
const gdHardOpen = () => gdChDone(1);
const gdChOpen = () => { let c = 1; while (GD.LV.some(L => L.ch === c + 1) && gdChDone(c)) c++; return c; };      // 現在開到第幾章(科技樹的 ch 節點那章開了才出現)
MG_CH.guard = MG_CH.guardH = GD.CH; MG_FREE.add('guardH');      // 關卡表一頁一章;困難關哪一章先玩都可以,一章裡面照順序
MG_GATE.guardH = n => { const c = (GD.LVH[n - 1] || GD.LVH[0]).ch, prev = GD.LVH[n - 2]; if (gdChDone(c)) return !prev || prev.ch !== c || gdBeat('guardH', n - 1) || '先過困難第 ' + (n - 1) + ' 關,才能挑戰這一關'; return '第 ' + c + ' 章普通 ' + GD.LV.filter(L => L.ch === c).length + ' 關都過了,才能挑戰這一章的困難關'; };
MG_EXTRA.guard = sc => { if (!gdHardOpen()) return; const b = put(sc, btn('💀 挑戰困難模式', 0, 700, () => mgList('guardH'), 'go')); b.style.left = 'auto'; b.style.right = '14px'; };
MG_EXTRA.guardH = sc => { const b = put(sc, btn('↩ 回普通模式', 0, 700, () => mgList('guard'))); b.style.left = 'auto'; b.style.right = '14px'; };
/**
 * 存檔 S.gd(守護家園自己的紀錄;沒有就補,不升 SAVE_VER)。
 * @typedef {{seenG:number, seenR:Object<string,number>, seenP:Object<string,number>, seenT:Object<string,number>, seenM:Object<string,number>, school:string, towers:string[], team:string[], heroes:Object<string,{xp:number, tal:number[], awake:number|null}>, tech:string[], techV:number, techMsg?:number, auto?:number}} GdSave
 * seenG 看過「長大」的知識卡;seenR 看過知識卡的反應;seenP 在守護家園遇過的害蟲(第一次會跳「要小心的生物」卡,也記進 S.pests);seenT 看過知識卡的防治工具和政策;seenM 看過機制卡的音樂塔組合效果(名稱)
 * school、towers、team 上次出發選的流派、塔、英雄;heroes 每位英雄的經驗、天賦(每層選了第幾個)、覺醒;tech 點亮的科技樹節點(GD.TECH 的代號);techV 科技樹版本(GD.TECH_V);techMsg 改版退星星後還沒提示;auto 英雄自動戰鬥開著(1)
 */
const gdSave = () => {
  const G = S.gd = S.gd || {}; G.seenG = G.seenG || 0; G.seenR = G.seenR || {}; G.seenP = G.seenP || {}; G.seenT = G.seenT || {}; G.seenM = G.seenM || {};
  if (!GD.SCHOOLS[G.school]) G.school = 'phys'; G.towers = G.towers || []; G.team = G.team || null; G.heroes = G.heroes || {}; if (G.techV !== GD.TECH_V) { if ((G.tech || []).length) G.techMsg = 1; G.tech = []; G.techV = GD.TECH_V; }      // 科技樹改版:星星全部退回,出發畫面提示一次
  G.tech = G.tech.filter(GD.techNode); return G;
};
const gdAvail = () => ['eelA', 'eelB'].concat(['mochi', 'biscuit', 'dot'].filter(f => (S.friends || []).includes(f)));      // 朋友英雄要先在出門冒險交到朋友
/** 英雄魔法鈕的字:只能存 1 次 = ✨(冷卻中加秒數);魔法連發存 2 次 = ✨●○(實心是可以放的格子)加下一格的秒數 */
const gdMagTxt = h => { const N = GD.magN(h), n = GD.magLeft(h), w = GD.magWait(h); return '✨' + (N > 1 ? '●'.repeat(n) + '○'.repeat(N - n) : '') + (n < N && w > 0 ? ' ' + Math.ceil(w) : ''); };
const gdHeroName = id => GD.HEROES[id].friend ? (FRIENDS[id] || GD.HEROES[id]).n : (S.eels[GD_EEL[id]] || {}).name || GD.HEROES[id].n;
const gdCare = id => { const e = GD_EEL[id] && S.eels[GD_EEL[id]]; return !!e && e.mood >= 70 && e.hunger >= 70; };      // 照顧加成:心情、飽足都 70 以上
const gdSlots = () => GD.slots(gdPass('guard') + gdPass('guardH'), gdTk());      // 塔位:每過 3 關多 1 個,加科技樹「好鄰居」
const GD_ATK = GD.TOWER_KEYS.filter(k => !GD.TOWERS[k].pol);
// 隱藏獎勵:交到這位朋友(by),或用這種食材(food)做,這種塔就不佔塔位,可以多帶一種。
// q 還沒拿到時看到的謎語;why 拿到後揭曉的知識句(守護家園知識句清單.md 查證過)
const GD_HIDE = GD.HIDE;      // 資料在 guard_tech.js(編輯器、試看板也要讀)
const gdInvN = k => (S.inv && S.inv[k]) || 0;
const gdFree = (k, chili) => { const H = GD_HIDE[k]; return !!H && (H.food ? !!chili : (S.friends || []).includes(H.by)); };      // chili:這次出發開了「用辣椒做火焰塔」
const gdUsed = (list, chili) => list.filter(k => !gdFree(k, chili)).length;      // 佔了幾個塔位(隱藏獎勵的不算)
const gdStarN = g => Object.values(mgState().best[g] || {}).reduce((a, b) => a + ((b && b.s) || 0), 0);
const gdStarPts = () => gdStarN('guard') + gdStarN('guardH') * 2;      // 科技樹的點數 = 遊戲廳守護家園的星星(困難模式一顆算兩顆)
const gdTechLeft = () => gdStarPts() - gdSave().tech.reduce((a, id) => a + GD.techCost(id), 0);
const gdTk = () => {      // 科技樹加上同行夥伴(只在出門冒險)的加成
  const o = GD.techFx(gdSave().tech);
  if (typeof buff === 'function') ['hspd', 'gold0p', 'hearts'].forEach(k => { const v = buff(k, 0); if (v) o[k] = (o[k] || 0) + v; });
  return o;
};
const gdAdvLv = loc => {      // 去旅行的短關:這個地方找得到(pests.js pestOk)、環境也符合、守護家園做好了的害蟲;一種都沒有就用第一章那兩種
  const hs = locHabs(loc), ok = PESTS.filter(p => p.td && pestOk(p, loc) && p.hab.some(h => hs.includes(h)));
  return GD.advLevel(ok.length ? ok : PESTS.filter(p => p.id === 'armyworm' || p.id === 'giantsnail'), Math.max(0, LOCS.indexOf(loc)));
};
const GD_HERO_EM = { mochi: '🐦', biscuit: '🩷', dot: '🦀' };      // 圖還沒載好時用
const GD_SPD = [.5, .75, 1, 1.25, 1.5, 1.75];
let gdSlowNote = false;      // 調慢的提醒:同一次開遊戲只說一次
const GD_SC = { phys: '#9fd3ff', eco: '#b9e8a2', magic: '#dcc6ff', ctl: '#ffd9a8' };
const GD_SCR = { phys: '#2f7fd0', eco: '#3f8f24', magic: '#7b4fcf', ctl: '#c2711a' };      // 範圍圈的線(比塔的底色深,草地上才看得到)
const GD_EL = { water: '#3d9bff', cold: '#8fe3ff', heat: '#ff7a2a', elec: '#ffd400', wind: '#ffffff', natural: '#e8483c', sticky: '#f4f4f4', light: '#fff59d', dark: '#4b2f7c', poison: '#79c043', music: '#ff8fd0', sleep: '#b9a6ff', scare: '#c9a35b', phero: '#ff9ad5', grav: '#7b4fcf', oil: '#8a5a1a', earth: '#a9743a', plant: '#4c9a2a', holy: '#2fae6a', mag: '#c0463c', acid: '#a5c820', sonic: '#e060a8', psy: '#9b5fd0', weak: '#79c043', habitat: '#f6c343', bird: '#8d6e63', blues: '#4f6fd0', rock: '#e5533d', monitor: '#2aa39a' };
const GD_ST = [['frozen', '🧊'], ['wet', '💧'], ['cold', '❄️'], ['heat', '🔥'], ['stun', '⚡'], ['glued', '📌'], ['sticky', '🕸️'], ['weak', '🧪'], ['lure', '✨'], ['lost', '❓'], ['shade', '🌑'], ['dance', '🎵'], ['sleep', '💤'], ['check', '🛂'], ['bait', '💗'], ['fear', '😱'], ['heavy', '🪐']];
const GD_EEL = { eelA: 'a', eelB: 'b' };      // 英雄代號 → S.eels 的鍵
const GD_ZONE = { fog: 'rgba(255,255,255,.45)', poison: 'rgba(120,200,60,.32)', frost: 'rgba(200,240,255,.45)', glue: 'rgba(240,225,170,.5)', hot: 'rgba(255,140,60,.3)', flock: 'rgba(160,120,60,.22)', grav: 'rgba(110,80,200,.22)', hole: 'rgba(70,40,150,.3)', bhole: 'rgba(30,10,70,.4)', crush: 'rgba(90,50,170,.35)', puddle: 'rgba(80,160,255,.38)' };
// 視窗裡的一列字:.row 是 flex,字直接放進去會被標點切成好幾欄,外面再包一層才會正常換行
const gdRow = (html, st = '') => `<div class="row" style="font-size:22px;${st}"><div style="flex:1;min-width:0">${html}</div></div>`;
const GD_GROW_K = '昆蟲的外殼硬硬的,不會跟著長大。幼蟲吃得夠多,就會蛻皮,換上一件更大的新外殼;每蛻一次皮,就長大一齡。';      // 守護家園知識句清單.md 查證過
const gdComboTxt = c => c.t.map(t => gdTT(t) + GD.TOWERS[t].n).join('加') + (c.r ? '(' + gdTI(GD.REACT[c.r].em) + GD.REACT[c.r].n + ')' : '') +
  Object.entries(c.h || {}).map(([id, t]) => ',叫' + gdHeroName(id) + '站在' + GD.TOWERS[t].n + '旁邊').join('');      // 失敗畫面的奇效組合說明
const GD_CHEER = ['沒關係!害蟲這次比較多,換個方法再試一次。', '差一點點!試試把塔蓋在不一樣的地方。', '每一次重來,都更了解害蟲一點。再來一次!'];

/** 塔或進化節點的屬性小標籤:元素 + 物理/魔法/真實(混傷就列兩種) */
const gdBadge = o => {
  const S = o.sh || GD.shares(o.pAtk || o.mAtk || o.tAtk ? { pAtk: GD.lvArr(o.pAtk, 1), mAtk: GD.lvArr(o.mAtk, 1), tAtk: GD.lvArr(o.tAtk, 1) } : {}, o.sc === 'magic'), e = (o.tags || []).filter(t => GD.ELEM[t]);
  const chip = (t, c) => `<span style="display:inline-block;padding:0 8px;margin:2px 4px 2px 0;border-radius:12px;font-size:16px;color:#fff;background:${c}">${t}</span>`;
  return e.map(t => chip(gdTI(GD.ELEM[t].em) + zh(GD.ELEM[t].n), GD.ELEM[t].c)).join('') + [['⚔️', '物理', '#8a6a3a'], ['✨', '魔法', '#7a55c0'], ['🎯', '真實', '#55606e']].filter((x, i) => S[i] >= .1).map(x => chip(x[0] + zh(x[1]), x[2])).join('');
};
/** 佔地的小方格圖(寬 × 高,一格一個小方塊)和文字「佔 2 格」 */
const gdFoot = D => { const [w, h] = GD.fpOf(D); return `<span class="gdfoot" style="display:inline-grid;grid-template-columns:repeat(${w},10px);gap:2px;vertical-align:middle;margin:0 5px">${'<i style="width:10px;height:10px;border-radius:2px;background:#8a5a1a"></i>'.repeat(w * h)}</span>`; };
const gdFootTxt = D => '<span style="white-space:nowrap">' + gdFoot(D) + zh('佔 ' + GD.cells(D) + ' 格') + '</span>';
/** 進化的記號:每一級一個小圖形,形狀 = 選了 A~E 哪一種,顏色 = 第 3 級黃、第 6 級橘、第 9 級紅,融合是紫色星星。地圖上的塔和進化樹的卡片畫同一個(中心在 0,0,半徑 10) */
const GD_MARK = ['M-9 0A9 9 0 1 1 9 0A9 9 0 1 1 -9 0Z', 'M0 -11L11 0L0 11L-11 0Z', 'M0 -10L10 8H-10Z', 'M-8 -8H8V8H-8Z', 'M-5 -9H5L10 0L5 9H-5L-10 0Z', 'M0 -11L3 -4L11 -3L5 3L7 10L0 6L-7 10L-5 3L-11 -3L-3 -4Z'], GD_MARKC = { 1: '#ffd23d', 2: '#ff9a2e', 3: '#e8483c', X: '#a06fd6' };
const gdMark = id => (id[0] === 'X' ? [GD_MARK[5], GD_MARKC.X] : [GD_MARK[Math.max(0, 'ABCDE'.indexOf(id[1]))], GD_MARKC[id[0]] || GD_MARKC[1]]);
const gdMarkSvg = id => { const [d, c] = gdMark(id); return `<svg viewBox="-13 -13 26 26" width="18" height="18"><path d="${d}" fill="${c}" stroke="#6a3a1e" stroke-width="2.4" stroke-linejoin="round"/></svg>`; };
const gdFieldK = F => Object.keys(GD.FIELD).find(k => GD.FIELD[k] === F);
/** 進化樹:三層(3 → 5 → 5)加融合,照「要先走過」畫線;一層一列,上下捲。o:{ W, t }(關卡裡點塔打開,會標出走過的和現在能選的) */
function gdEvo(k, o = {}, back) {
  const T = GD.TOWERS[k], sp = GD.SPEC[k] || {}, W = o.W || null, t = o.t || null, tk = W ? W.tk : gdTk(), path = (t && t.specPath) || [], can = (t && GD.picks(t)) || [], nm = id => sp[id].n;
  const ov = overlay('🌳 ' + gdTT(k) + ' ' + T.n + '進化樹', '', back, '好了'), pn = ov.querySelector('.panel'), pb = ov.querySelector('.pb'); pn.classList.add('wide');
  const tech = key => { if (!key) return ''; const on = !!tk[key], X = GD.techOf(key); return `<div style="margin-top:4px;color:${on ? '#2c7a2c' : '#b04a00'}">${on ? '✅' : '🔒'} ${zh((on ? '' : '要點亮') + (X ? X.n : key))}</div>`; };
  const card = id => {
    const N = sp[id], on = path.includes(id), now = can.includes(id), why = now ? GD.pickWhy(W, t, id) : '', c = W ? GD.cost(W, k, N.lv, 0, id) : Math.round(GD.lvCost(T, N.lv) * (N.cm || 1)), R = GD.specReqs(k, id);
    const req = N.fus ? '⛓️ ' + zh('場上同時要有:' + (N.field || []).map(([a, b]) => (a === k ? '' : GD.TOWERS[a].n) + '「' + GD.SPEC[a][b].n + '」').join('和')) : R.length > 1 ? (N.reqMode === 'all' ? '⛓️ ' + zh('兩個都要') : '🔀 ' + zh('走過一個就行')) : '';
    return `<div data-n="${id}" style="min-width:0;box-sizing:border-box;border-radius:14px;padding:6px 8px;font-size:16px;line-height:1.5;overflow-wrap:anywhere;background:${on ? '#d9f5c8' : now && !why ? '#fff3c4' : '#fff'};border:3px ${N.fus ? 'dashed #e0503c' : 'solid ' + (on ? '#5fb04a' : now && !why ? '#e8b400' : '#e4dcc0')}">` +
      `<span class="gdnode">${gdTT(k)}${gdMarkSvg(id)}</span><b>${on ? '✅ ' : ''}${N.lv === 9 && !N.fus ? '⭐' : ''}${N.fus ? '🧬' : ''}${id[0] === 'X' ? '' : id[0] + '-' + id.slice(1) + ' '}${zh(N.n)}</b> <span style="white-space:nowrap">🏅${c}</span><br>${zh(N.d)}${req ? `<div style="margin-top:4px;color:#8a5a00">${req}</div>` : ''}${tech(N.tech)}${N.power ? '<div>🔌 ' + zh('要有電') + '</div>' : ''}</div>`;
  };
  const ids = lv => Object.keys(sp).filter(id => sp[id].lv === lv && !sp[id].fus), tier = (lv, name) => `<div style="font-size:18px;margin:14px 0 4px"><b>${zh('第 ' + lv + ' 級:' + name)}</b></div><div class="gdtier" style="display:grid;grid-template-columns:repeat(${Math.max(1, ids(lv).length)},minmax(0,1fr));gap:8px;align-items:start">${ids(lv).map(card).join('')}</div>`;
  const fus = Object.keys(sp).filter(id => sp[id].fus), mg = Object.entries(GD.MERGE).filter(([, M]) => M.from.some(f => f[0] === k));
  const evoHtml = `<div style="position:relative"><svg class="gdlines" style="position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none"></svg><div style="position:relative">` +
    `<div style="font-size:18px">${gdBadge(t ? t.stat : T)}${gdFootTxt(T)}${zh(',進化以後佔的格子一樣多')}</div>${tier(3, '選一種')}${tier(6, '再選一種')}${tier(9, '終極奇觀')}` +
    (fus.length ? `<div style="font-size:18px;margin:16px 0 4px"><b>🧬 ${zh('融合黑科技(第 9 級)')}</b></div><div style="display:grid;grid-template-columns:repeat(${fus.length},minmax(0,1fr));gap:8px;align-items:start">${fus.map(card).join('')}</div>` : '') + '</div></div>';
  const mgHtml = mg.length ? `<div style="font-size:18px;margin:16px 0 4px"><b>🤝 ${zh('兩座塔合體(都要第 6 級以上、靠在一起)')}</b></div>` + mg.map(([, M]) => `<div style="background:#fff;border:3px solid ${GD_SC[M.D.sc]};border-radius:14px;padding:6px 10px;margin:4px 0;font-size:16px;line-height:1.5"><b>${gdTD(M.D)} ${zh(M.D.n)}</b> 🏅${W ? GD.mergeFee(W, M) : M.fee}<br>${M.from.map(([a, b]) => gdTT(a) + zh(GD.TOWERS[a].n + (b && b.length ? '(' + b.map(x => GD.SPEC[a][x].n).join('或') + ')' : ''))).join(' ➕ ')} ➡️ ${gdFootTxt(M.D)}<br>${zh(M.D.d)}${tech(M.tech)}</div>`).join('') : '';
  pb.innerHTML = evoHtml + mgHtml; pb.style.position = 'relative';
  const lines = () => {      // 照節點實際的位置畫線;融合的線用紅色虛線
    const sv = pb.querySelector('.gdlines'); if (!sv) return; const B = sv.getBoundingClientRect(), z = B.width / sv.clientWidth || 1, at = id => { const e = pb.querySelector(`[data-n="${id}"]`); if (!e) return null; const q = e.getBoundingClientRect(); return { x: (q.left + q.width / 2 - B.left) / z, a: (q.top - B.top) / z, b: (q.bottom - B.top) / z }; };
    let h = ''; Object.keys(sp).forEach(id => (sp[id].fus ? (sp[id].field || []).filter(f => f[0] === k).map(f => f[1]) : GD.specReqs(k, id)).forEach(q => {
      const u = at(q), v = at(id); if (!u || !v) return; const got = path.includes(q) && path.includes(id), f = sp[id].fus, y = f ? 40 : 14;
      h += `<path d="M${u.x} ${u.b}C${u.x} ${u.b + y} ${v.x} ${v.a - y} ${v.x} ${v.a}" fill="none" stroke="${got ? '#5fb04a' : f ? '#e0503c' : '#c9b98a'}" stroke-width="${got ? 5 : 2.5}" ${f ? 'stroke-dasharray="7 6" opacity=".55"' : ''}/>`;
    })); sv.innerHTML = h;
  };
  lines(); setTimeout(lines, 450); return ov;      // 開場動畫結束後再對一次位置
}
/** 圖鑑:選一種塔看進化樹 */
function gdEvoBook(back) {
  const ov = overlay('🌳 進化樹', gdRow(zh('每一種塔都能進化三次:第 3、6、9 級各選一種。小方塊是蓋這座塔要佔幾格。點一種塔看看。'), 'background:#fff7d6'), back, '好了'), pb = ov.querySelector('.pb');
  Object.entries(GD.SCHOOLS).forEach(([s, X]) => {
    pb.insertAdjacentHTML('beforeend', gdRow('<b>' + X.em + ' ' + zh(X.n) + '</b>', 'background:' + GD_SC[s])); const d = document.createElement('div'); d.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin:2px 0 12px'; pb.appendChild(d);
    GD_ATK.filter(k => GD.TOWERS[k].sc === s).forEach(k => { const b = btn(gdTT(k) + ' ' + GD.TOWERS[k].n, 0, 0, () => gdEvo(k)); b.style.cssText += ';position:relative;left:auto;top:auto;font-size:20px;padding:4px 14px'; b.insertAdjacentHTML('beforeend', gdFoot(GD.TOWERS[k])); d.appendChild(b); });
  });
  return ov;
}
/* 表情符號小圖快取:戰鬥中每幀有幾百個表情符號,先各畫成一張小圖再貼。只收純彩色表情符號(金額、倒數、✔✖ 照舊直接畫字);滿了丟最舊的 */
const GD_SPR = new Map(), GD_SPR_MAX = 200, GD_EMO = /^(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F|\p{Emoji_Modifier}|\u200D)+$/u;
/** t 文字、px 字級、k 畫布倍率、a 填色的透明度 → 小圖(文字在正中央,單位是畫布像素);不能快取回傳 null */
function gdSprite(t, px, k, a) {
  const key = t + '|' + px + '|' + k + '|' + a, hit = GD_SPR.get(key); if (hit) return hit;
  if (!GD_EMO.test(t)) return null;
  const c = document.createElement('canvas'), s = c.getContext('2d'), font = px * k + 'px sans-serif'; if (!s) return null;
  s.font = font; c.width = 2 * Math.ceil(s.measureText(t).width / 2 + px * k * .25); c.height = 2 * Math.ceil(px * k);      // 四周留邊,不切到字形
  s.font = font; s.textAlign = 'center'; s.textBaseline = 'middle'; s.fillStyle = 'rgba(0,0,0,' + a + ')'; s.fillText(t, c.width / 2, c.height / 2);      // 改大小會清掉設定,字型要再設一次
  if (GD_SPR.size >= GD_SPR_MAX) GD_SPR.delete(GD_SPR.keys().next().value);
  if (typeof emReady === 'undefined' || emReady(t)) GD_SPR.set(key, c); return c;      // 圖還沒下載好就先不存,下一次再畫
}
GAMES.guard = (play, done, loc, Ls) => {
  const LL = Ls[0] && Ls[0].hard ? GD.LVH : GD.LV, gi = Math.max(0, Math.min(LL.length - 1, (Ls[0] && Ls[0].gi) || 0)), L = Ls[0] && Ls[0].adv && loc ? gdAdvLv(loc) : LL[gi], M = GD.MAPS[L.map], BW = GD.W, BH = GD.H;
  // 出發時的選擇(上次的選擇照現在的塔位、朋友整理成合法的)
  const LO = (() => {
    const G = gdSave(), SC = GD.SCHOOLS[G.school], slots = gdSlots(), av = gdAvail(), chili = !!G.chili && gdInvN('辣椒') > 0;
    const fit = list => list.reduce((o, k) => (gdFree(k, chili) || gdUsed(o, chili) < slots ? o.concat(k) : o), []);
    let towers = fit([...new Set(G.towers.filter(k => GD_ATK.includes(k)))]); if (!towers.some(k => SC.starts.includes(k))) towers = fit([SC.starts[0]].concat(towers));
    const team = (G.team || av).filter(id => av.includes(id)).slice(0, SC.heroes);
    return { school: G.school, towers, team, chili };
  })();
  const free = k => gdFree(k, LO.chili), used = list => gdUsed(list, LO.chili);
  let chiliPaid = false;      // 這次從遊戲廳進來已經用掉一個辣椒(失敗重來、換隊伍都不再扣)
  const allow = () => LO.towers.concat(GD.SCHOOLS[LO.school].pol || []);
  // pv:蓋塔、搬家的預覽 { D, k 要蓋的塔, t 要搬的塔, x, y, down 手指按著, stay 選好塔、等著點地圖 };rot:2 格的塔要不要轉 90 度
  let W, stopped = false, raf, acc = 0, last = 0, paused = false, phase = 'play', fails = 0, sel = null, panel = null, selPt = null, selTower = null, placing = null, pv = null, rot = 0, aim = null, prepO = null, spd = 1, fx = [], uiT = 0, told = new Set(), logB = null;
  play.innerHTML = `<div id="gdbar" style="position:absolute;left:12px;top:0;width:820px;height:42px;display:flex;align-items:center;gap:22px;font-size:22px;white-space:nowrap"></div>` +
    `<canvas id="cv" style="position:absolute;left:12px;top:46px;touch-action:none;border-radius:14px"></canvas>` +
    `<div id="gdbrk" style="position:absolute;left:162px;top:54px;width:700px;box-sizing:border-box;padding:8px 18px;font-size:22px;text-align:center;background:rgba(255,251,232,.95);border:4px solid #ffd27a;border-radius:20px;box-shadow:0 4px 12px rgba(60,40,0,.2);pointer-events:none;display:none"></div>` +
    `<div class="say" id="gdspd" style="left:548px;top:616px;font-size:22px;padding:6px 14px;white-space:nowrap"></div>`;
  const cv = play.querySelector('#cv'), g = hidpi(cv, BW, BH), bar = play.querySelector('#gdbar'), spdLab = play.querySelector('#gdspd'), brkBox = play.querySelector('#gdbrk');
  const eelIm = { a: gdEelLoad('a'), b: gdEelLoad('b') };
  const heroName = h => gdHeroName(h.id);
  const once = (k, t, ms = 2600) => { if (told.has(k)) return; told.add(k); toast(t, ms); };

  /* ---------- 背景(只畫一次) ---------- */
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  const line = (c, pts) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); };
  const bg = document.createElement('canvas'), bgG = hidpi(bg, BW, BH); let bgNew = true, bgT = 0;      // bgNew:有場景的圖剛載好,要重畫背景(最多 0.2 秒一次)
  const offArt = [gdWatch(stage), (f => { GD_WAIT.add(f); return () => GD_WAIT.delete(f); })(p => { if (/^(props|grounds)/.test(p)) bgNew = true; })];

  /* ---------- 開局、重來 ---------- */
  function mk() {
    W = GD.init(L, { tk: gdTk(), heroes: LO.team, heroRec: gdSave().heroes, care: Object.fromEntries(LO.team.map(id => [id, gdCare(id)])), towers: allow(), mod: GD.SCHOOLS[LO.school].mod, seed: 7 + fails, shield: PERF.shield });
    if (spd !== 1) GD.setSpeed(W, spd); W.auto = !!gdSave().auto; phase = 'play'; acc = 0; fx = []; told = new Set(); sel = null; aim = null; closePanel(); logDot(); ui();
  }

  /* ---------- 出發畫面:流派、塔、英雄 ---------- */
  function setSchool(k) {
    const SC = GD.SCHOOLS[k]; LO.school = k;
    if (!LO.towers.some(t => SC.starts.includes(t))) { const k = SC.starts[0]; if (!free(k) && used(LO.towers) >= gdSlots()) LO.towers.splice(LO.towers.findIndex(t => !free(t)), 1); LO.towers.unshift(k); }      // 換派:換上新派的第一種起手塔
    LO.team = LO.team.slice(0, SC.heroes);
  }
  function toggleTower(k) {
    const SC = GD.SCHOOLS[LO.school], ok = list => list.some(t => SC.starts.includes(t)), i = LO.towers.indexOf(k);
    if (i >= 0) { const nx = LO.towers.filter(t => t !== k); if (ok(nx)) LO.towers = nx; else toast('至少要帶一種' + SC.n + '的起手塔 🚩', 2400); return; }
    if (free(k) || used(LO.towers) < gdSlots()) { LO.towers.push(k); return; }
    const j = LO.towers.findIndex((t, n) => !free(t) && ok(LO.towers.filter((_, m) => m !== n).concat(k)));      // 塔位滿了:換掉最早選的那種(還要留著起手塔)
    if (j >= 0) { LO.towers.splice(j, 1); LO.towers.push(k); } else toast('至少要帶一種' + SC.n + '的起手塔 🚩', 2400);
  }
  function toggleChili() {      // 關掉後火焰塔又要佔塔位:超過就拿掉最早選的(還要留著起手塔)
    LO.chili = !LO.chili;
    const SC = GD.SCHOOLS[LO.school], ok = l => l.some(t => SC.starts.includes(t));
    while (used(LO.towers) > gdSlots()) { const j = LO.towers.findIndex((t, n) => !free(t) && ok(LO.towers.filter((_, m) => m !== n))); if (j < 0) break; LO.towers.splice(j, 1); }
  }
  function toggleHero(id) {
    const mx = GD.SCHOOLS[LO.school].heroes;
    if (LO.team.includes(id)) LO.team = LO.team.filter(x => x !== id); else if (LO.team.length < mx) LO.team.push(id); else toast('這一派最多帶 ' + mx + ' 位英雄', 2000);
  }
  /** 害蟲特性的預告:效果和怎麼破(guard_trait.js 有名稱的那幾種) */
  const afxTxt = k => { const T = GD.TRAIT[k]; return '「' + T.n + '」' + T.em + ':' + T.d; };
  const afxRow = () => {
    const A = GD.atk(L), by = {}; L.waves.forEach((w, i) => { const k = GD.waveAfx(w); if (k) (by[k] = by[k] || new Set()).add(A.filter(a => a <= i).length); });
    return Object.keys(by).map(k => gdRow('⚠️ ' + zh('這一關第 ' + [...by[k]].join('、') + ' 波攻勢的害蟲有' + afxTxt(k) + GD.TRAIT[k].tip + '(遊戲設定,真的害蟲不會這樣)'), 'background:#ffe9d6;font-size:20px')).join('');
  };
  function prep() {
    phase = 'prep'; closePanel(); sel = null; aim = null;
    const G = gdSave(), slots = gdSlots(), av = gdAvail();
    prepO = overlay('出發前的準備', '', () => {
      prepO = null; G.school = LO.school; G.towers = LO.towers.slice(); G.team = LO.team.slice(); G.chili = LO.chili;
      if (LO.chili && LO.towers.includes('heat') && !chiliPaid) { invAdd('辣椒', -1); if (!S.inv['辣椒']) delete S.inv['辣椒']; chiliPaid = true; toast('用了一個辣椒做火焰塔:這一關火焰塔不佔塔位,失敗重來不會再扣', 3400); }
      save(); mk();
      if (gi === 0) once('start', '點虛線格子蓋塔,點路可以放機關,蓋好按「▶ 開始」', 3800);
    }, '出發!');
    if (G.techMsg) { delete G.techMsg; save(); toast('科技樹改版了,星星都退回來,可以重新點', 4000); }
    const pb = prepO.querySelector('.pb'), line = () => { const d = document.createElement('div'); d.className = 'gdrow'; d.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin:2px 0 14px'; pb.appendChild(d); return d; };
    const render = () => {
      const SC = GD.SCHOOLS[LO.school]; pb.innerHTML = afxRow();
      pb.insertAdjacentHTML('beforeend', gdRow('🏫 ' + zh('流派:選一派,這一關都有效')));
      const r1 = line(); Object.entries(GD.SCHOOLS).forEach(([k, X]) => pbtn(r1, X.em + ' ' + X.n, () => { setSchool(k); render(); }, k === LO.school ? 'ok' : ''));
      pbtn(r1, '🌳 科技樹 ⭐' + gdTechLeft(), () => techTree(render, LO.school)); pbtn(r1, '🧬 進化樹', () => gdEvoBook());
      pb.insertAdjacentHTML('beforeend', gdRow(SC.em + ' ' + zh(SC.n + '「' + SC.sub + '」:' + SC.d), 'background:#fff7d6;font-size:20px'));
      pb.insertAdjacentHTML('beforeend', gdRow('🏰 ' + zh('帶哪些塔:塔位 ' + slots + ' 個,至少要有一種' + SC.n + '的起手塔 🚩' + (SC.pol ? ';發電機、檢疫站不佔塔位' : '') + '。守護家園每過 3 關,塔位多 1 個;🎁 隱藏獎勵的塔不佔塔位。小方塊是蓋一座要佔幾格。')));
      const r2 = line(); SC.starts.concat(GD_ATK.filter(k => !SC.starts.includes(k))).forEach(k => { const T = GD.TOWERS[k]; pbtn(r2, (SC.starts.includes(k) ? '🚩' : '') + (free(k) ? '🎁' : '') + gdTT(k) + ' ' + T.n, () => { toggleTower(k); render(); }, LO.towers.includes(k) ? 'ok' : '').insertAdjacentHTML('beforeend', gdFoot(T)); });
      if (gdInvN('辣椒') > 0 || chiliPaid) pbtn(r2, '🌶️ 用辣椒做火焰塔' + (chiliPaid ? '(這次已經用了)' : '(還有 ' + gdInvN('辣椒') + ' 個)'), () => { toggleChili(); render(); }, LO.chili ? 'ok' : '');
      pbtn(r2, '🎁 隱藏獎勵', hideTable);
      pb.insertAdjacentHTML('beforeend', gdRow('🦸 ' + zh('英雄:這一派最多帶 ' + SC.heroes + ' 位,點一下帶或不帶' + (av.length < 5 ? '。按「旅行去!」認識麻糬、餅乾、點點,牠們也能來幫忙' : ''))));
      const r3 = line(); av.forEach(id => { const R = G.heroes[id] || {}; pbtn(r3, gdHeroName(id) + ' Lv' + GD.heroLv(R.xp || 0) + (GD.heroDue(id, R) ? ' ❗' : '') + (gdCare(id) ? ' 💖' : ''), () => { toggleHero(id); render(); }, LO.team.includes(id) ? 'ok' : ''); });
      pbtn(r3, '🌟 天賦', () => talents(render));
      if (av.some(gdCare)) pb.insertAdjacentHTML('beforeend', gdRow('💖 ' + zh('小鰻的心情和飽足都在 70 以上:大絕招充得快一點'), 'font-size:19px'));
      if (av.some(id => GD.heroDue(id, G.heroes[id]))) pb.insertAdjacentHTML('beforeend', gdRow('❗ ' + zh('有英雄可以選新的天賦了,按「🌟 天賦」'), 'font-size:19px;background:#e8f6ff'));
    };
    render();
  }
  function hideTable() {      // 隱藏獎勵:哪位朋友、哪種食材讓哪種塔不佔塔位;還沒拿到只看得到謎語
    overlay('🎁 隱藏獎勵', gdRow(zh('交到某些朋友,或用某種食材,那種塔就不佔塔位,可以多帶一種。還沒拿到的只看得到謎語,猜猜看是誰?'), 'background:#fff7d6') + GD_ATK.filter(k => GD_HIDE[k]).map(k => {
      const H = GD_HIDE[k], T = GD.TOWERS[k], got = H.food ? gdInvN(H.food) > 0 || chiliPaid : (S.friends || []).includes(H.by), nm = H.food || (FRIENDS[H.by] || { n: H.by }).n;
      const pic = !got ? '❓' : H.food ? ico(H.food) : face(H.by, 52);
      return `<div class="row" style="font-size:20px;gap:10px;${got ? 'background:#e6f7e0' : ''}"><span style="flex:none;width:52px;height:52px;font-size:40px;text-align:center;line-height:52px">${pic}</span><div style="flex:1;min-width:0"><b>${got ? '✅ ' + zh(nm + ' → ' + T.n) : zh('❓ → ' + T.n)}</b> ${gdTT(k)}<br><span style="font-size:18px">${zh(got ? H.why : '謎語:' + H.q)}</span></div></div>`;
    }).join(''), null, '好了');
  }
  function techTree(back, br) {      // 科技樹:用遊戲廳守護家園的星星點亮;每層的成本照 GD.TECH_COST,要先點亮上一層;★中、★★大二選一(可以換);隨時可以免費重置
    const G = gdSave(), o = overlay('🌳 科技樹', '', back, '好了'), pb = o.querySelector('.pb'), ch = gdChOpen();
    const reset = btn('🔄 重置', 0, 0, () => { if (!G.tech.length) return; G.tech = []; save(); SND.pop(); toast('星星都拿回來了,可以重新點'); render(); }, '');
    o.querySelector('.pf').prepend(reset);
    br = GD.TECH[br] ? br : 'phys';
    const todo = N => Object.keys(N.fx).some(k => GD.TECH_TODO.has(k));
    const wow = N => {      // 點亮 ★中、★★大:慶祝+卡(k 是知識句,或「遊戲設定:」開頭的遊戲設定)
      const cf = document.createElement('div'); cf.style.cssText = 'position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:60'; stage.appendChild(cf); confetti(cf, 40); setTimeout(() => cf.remove(), 6000);
      setTimeout(() => SND.ok(), 400);
      const game = /^遊戲設定/.test(N.k);
      overlay((N.kind === 'big' ? '★★ ' : '★ ') + N.n, gdRow(zh(N.d + (todo(N) ? '(之後開放)' : ''))) + gdRow((game ? '🎮 ' : '📖 ') + zh(N.k), 'background:' + (game ? '#f3e8ff' : '#e8f6ff')), null, '知道了');
      say(N.n + '。' + N.k);
    };
    const render = () => {
      const left = gdTechLeft(); pb.innerHTML = '';
      pb.insertAdjacentHTML('beforeend', gdRow('⭐ ' + zh('科技樹的星星:遊戲廳守護家園拿到 ' + gdStarPts() + ' 顆(困難模式的星星一顆算兩顆),還可以用 ' + left + ' 顆。要先點亮上一層;第 4 層 ★ 和第 8 層 ★★ 是大變化,兩個只能選一個(可以換);按「🔄 重置」星星全部拿回來。'), 'background:#fff7d6;font-size:20px'));
      const r = line(); Object.entries(GD.TECH).forEach(([b, B]) => pbtn(r, B.em + ' ' + B.n + ' ' + G.tech.filter(id => id.startsWith(b + '.')).length, () => { br = b; render(); }, b === br ? 'ok' : ''));
      GD.TECH[br].t.forEach((row, i) => {
        const big = GD.techBig(row[0]), star = row[0].kind === 'big' ? '★★' : big ? '★' : '', d = document.createElement('div');
        d.style.cssText = 'display:flex;gap:10px;margin:4px 0 10px;align-items:stretch' + (big ? ';border:4px solid #e8b400;border-radius:18px;padding:6px;background:#fff3c4' : ''); pb.appendChild(d);
        d.insertAdjacentHTML('beforeend', '<div style="flex:none;width:64px;font-size:18px;align-self:center">' + (star ? '<b style="color:#b07800;font-size:22px">' + star + '</b><br>' : '') + zh('第 ' + (i + 1) + ' 層') + '<br>⭐' + GD.TECH_COST[i] + '</div>');
        row.forEach((N, k) => {
          const id = br + '.' + i + '.' + k, on = G.tech.includes(id);
          if (!on && (N.ch || 1) > ch) return;      // 還沒開的章的節點不出現
          const sib = big && !on && G.tech.find(x => x.startsWith(br + '.' + i + '.')), can = sib ? GD.techCan(G.tech.filter(x => x !== sib), id, ch) : GD.techCan(G.tech, id, ch), box = document.createElement('div');
          box.style.cssText = 'flex:1 1 0;min-width:0;font-size:19px;padding:6px 10px;border-radius:14px;background:' + (on ? '#d9f5c8' : can ? '#fff' : '#eee') + (can || on ? '' : ';opacity:.6'); d.appendChild(box);
          box.innerHTML = '<b>' + (on ? '✅ ' : '') + zh(N.n) + '</b><br>' + zh(N.d + (todo(N) ? '(之後開放)' : ''));
          if (!on && can) {
            const c = GD.techCost(id), ok = sib || left >= c, b = btn(sib ? '🔁 換成這個' : '點亮 ⭐' + c, 0, 0, () => {
              if (!sib && gdTechLeft() < c) { toast('星星不夠:在遊戲廳玩守護家園拿星星', 2400); return; }
              if (sib) G.tech = G.tech.filter(x => x !== sib); G.tech.push(id); save(); SND.ok(); render(); if (big) wow(N);
            }, ok ? 'ok' : '');
            b.style.cssText += ';position:relative;left:auto;top:auto;font-size:18px;padding:2px 12px;margin-top:6px' + (ok ? '' : ';opacity:.5'); box.appendChild(b);
          }
        });
      });
    };
    const line = () => { const d = document.createElement('div'); d.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin:2px 0 12px'; pb.appendChild(d); return d; };
    render();
  }
  function talents(back) {      // 英雄天賦:3、6、9 級各二選一,第 10 級覺醒二選一(選了就不能換)
    const G = gdSave(), o = overlay('英雄天賦', '', back, '好了'), pb = o.querySelector('.pb');
    const render = () => {
      pb.innerHTML = '';
      gdAvail().forEach(id => {
        const R = G.heroes[id] = G.heroes[id] || { xp: 0, tal: [], awake: null }, lv = GD.heroLv(R.xp), nx = GD.HXP[lv], H = GD.HEROES[id];
        pb.insertAdjacentHTML('beforeend', gdRow('<b>' + zh(gdHeroName(id)) + '</b> Lv' + lv + ' · ' + zh(nx ? '經驗 ' + R.xp + '/' + nx : '經驗滿了') + '<br><span style="font-size:18px">✨ ' + zh(H.mag.n + ':' + H.mag.d) + '<br>💥 ' + zh(H.ult.n + ':' + H.ult.d) + '</span>', 'background:#fff7d6'));
        GD.TAL[id].map((opts, i) => [3 * (i + 1), opts, R.tal[i], 0, R.tal.length === i]).concat([[10, GD.AWAKE[id], R.awake, 1, R.tal.length === 3 && R.awake == null]]).forEach(([need, opts, got, aw, turn]) => {
          const d = document.createElement('div'); d.style.cssText = 'display:flex;gap:10px;margin:4px 0 10px;align-items:stretch'; pb.appendChild(d);
          d.insertAdjacentHTML('beforeend', '<div style="flex:none;width:64px;font-size:18px;align-self:center">Lv' + need + (aw ? '<br>' + zh('覺醒') : '') + '</div>');
          if (lv < need) { d.insertAdjacentHTML('beforeend', '<div style="font-size:19px;opacity:.55;align-self:center">' + zh('還沒到') + '</div>'); return; }
          opts.forEach((T, k) => {
            const box = document.createElement('div'); box.style.cssText = 'flex:1 1 0;min-width:0;font-size:19px;padding:6px 10px;border-radius:14px;background:' + (got === k ? '#d9f5c8' : got == null ? '#fff' : '#eee'); d.appendChild(box);
            box.innerHTML = '<b>' + (got === k ? '✅ ' : '') + zh(T.n) + '</b><br>' + zh(T.d);
            if (turn && got == null) { const b = btn('選這個', 0, 0, () => { if (aw) R.awake = k; else R.tal.push(k); save(); SND.ok(); render(); }, 'ok'); b.style.cssText += ';position:relative;left:auto;top:auto;font-size:18px;padding:2px 12px;margin-top:6px'; box.appendChild(b); }
          });
        });
      });
    };
    render();
  }
  function gdXP(won) {      // 打完一關:帶去的英雄都拿經驗(輸了也有一點);科技樹「經驗分享」:沒帶出門的也拿一部分
    const G = gdSave(), tot = W.cap.insect + W.cap.other, add0 = Math.round((won ? 50 + tot : 10 + Math.floor(tot / 2)) * W.mod.xp), sh = GD.xpShare(W, add0);
    const out = LO.team.concat(sh > 0 ? gdAvail().filter(id => !LO.team.includes(id)) : []).map(id => {
      const R = G.heroes[id] = G.heroes[id] || { xp: 0, tal: [], awake: null }, a = GD.heroLv(R.xp), add = LO.team.includes(id) ? add0 : sh;
      R.xp += add; const b = GD.heroLv(R.xp);
      return gdHeroName(id) + ' 經驗 +' + add + (b > a ? ',升到 Lv' + b + ' 了!' + (GD.heroDue(id, R) ? '出發前可以選新的天賦。' : '') : '');
    });
    save(); return out;
  }

  /* ---------- 選單 ---------- */
  function closePanel() { if (panel) { panel.remove(); panel = null; } selPt = null; selTower = null; placing = null; pv = null; }
  function openPanel(x, title) {      // 側邊欄:放在點的東西的另一側,不擋住它;內容太長就捲
    closePanel(); const d = document.createElement('div');
    d.style.cssText = `position:absolute;${x > BW / 2 ? 'left:24px' : 'right:24px'};top:54px;width:460px;max-height:548px;overflow-y:auto;box-sizing:border-box;z-index:5;background:rgba(255,251,232,.97);border:4px solid #f1e1b0;border-radius:22px;padding:10px 14px;box-shadow:0 6px 18px rgba(60,40,0,.25)`;
    d.innerHTML = `<div style="display:flex;align-items:flex-start;gap:12px;font-size:21px;line-height:1.6;margin-bottom:8px"><span style="flex:1;min-width:0">${zh(title)}</span><span style="flex:none">🏅 ${W.gold}</span></div><div class="gdrow" style="display:flex;flex-wrap:wrap;gap:8px"></div>`;
    play.appendChild(d); panel = d; return d.querySelector('.gdrow');
  }
  const full = k => GD.full(W, k) && (toast(GD.SCHOOLS[LO.school].n + '場上最多 ' + W.mod.seats + ' 座塔:可以升級、合體,或賣掉一座', 3000), true);      // 座位滿了就提示
  const tag = (k, lv, c, pk) => (c < GD.cost(W, k, lv, 1, pk) ? ' 🏷️' : '');      // 有升級優惠、開工優惠時,價錢後面標 🏷️
  const pbtn = (row, label, fn, cls = '', dim = false) => { const b = btn(label, 0, 0, fn, cls); b.style.cssText += ';position:relative;left:auto;top:auto;font-size:20px;padding:4px 14px' + (dim ? ';opacity:.45' : ''); row.appendChild(b); return b; };
  const built = (k, t) => { SND.ok(); closePanel(); const T = GD.TOWERS[k]; if (!toolCard(k, T)) toast(T.n + ':' + T.d, 2400); return t; };
  /** 蓋塔選單:點一種塔,放得下就蓋在點的那一格;按住塔拖到地圖上,會跟著手指出現綠框(可以蓋)或紅框(不行),放開才蓋 */
  function buildPanel(x, y) {
    const row = openPanel(x, '蓋哪一種塔?也可以按住塔,拖到虛線格子上。' + (W.mod.seats ? '場上 ' + GD.seatsUsed(W) + ' 座,最多 ' + W.mod.seats + ' 座。' : '')); selPt = [x, y]; row.style.cssText = 'display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:5px';      // 兩欄:十幾種塔不用捲;名字太長的在格子裡換行
    W.allow.forEach(k => {
      const T = GD.TOWERS[k], c = GD.cost(W, k, 1), room = !!GD.fit(W, T, x, y, rot); let drag = 0, x0 = 0, y0 = 0;
      const b = pbtn(row, `${gdTT(k)} ${T.n} 🏅\u2060${c}${tag(k, 1, c)}`, () => {
        if (drag) { drag = 0; return; }
        if (full(k)) return;
        if (W.gold < c) { toast('除害獎勵不夠,捉更多害蟲就有了'); return; }
        if (GD.build(W, x, y, k, rot)) { built(k); return; }
        closePanel(); pv = { D: T, k, x, y, stay: 1 }; toast(T.n + '要佔 ' + GD.cells(T) + ' 格,這裡放不下。點別的虛線格子就蓋在那裡', 3000);
      }, '', W.gold < c || !room || GD.full(W, k));
      b.style.cssText += ';font-size:16px;padding:2px 2px;width:100%;box-sizing:border-box;white-space:normal;touch-action:pan-y'; b.insertAdjacentHTML('beforeend', gdFoot(T));
      b.onpointerenter = e => { if (e.pointerType === 'mouse' && !drag) pv = { D: T, k, x, y }; }; b.onpointerleave = () => { if (pv && !pv.down && !pv.stay) pv = null; };      // 滑鼠移到塔上:先看會佔哪幾格
      const down = b.onpointerdown; b.onpointerdown = e => { down(e); [x0, y0, drag] = [e.clientX, e.clientY, 0]; try { b.setPointerCapture(e.pointerId); } catch (_) { } };
      b.onpointermove = e => {
        if (!(e.buttons & 1) || W.gold < c || GD.full(W, k)) return; const [px, py] = pos(e);
        if (!drag && Math.abs(e.clientX - x0) < 18 + Math.abs(e.clientY - y0) * .4) return;      // 橫著拉出去才算拖塔,直的是捲選單
        drag = 1; if (panel) panel.style.opacity = .12; pv = { D: T, k, x: px, y: py, down: 1 };
      };
      b.onpointerup = e => { if (!drag) return; const [px, py] = pos(e), t = GD.build(W, px, py, k, rot); if (t) built(k); else { closePanel(); toast('紅框的地方不能蓋:要整座塔都在空的虛線格子裡', 2600); } };
      b.onpointercancel = () => { if (drag) { drag = 0; closePanel(); } };
    });
    pbtn(row, rot ? '🔄 2 格的塔:換方向(已經轉了)' : '🔄 2 格的塔:換方向', () => { rot = rot ? 0 : 1; buildPanel(x, y); }).style.cssText += ';font-size:16px;padding:2px 2px;grid-column:1/-1';
  }
  const seeEvo = (k, t) => { explainBegin(); gdEvo(k, { W, t }, () => { explainEnd(); if (t && W.towers.includes(t)) towerPanel(t); }); };      // 看進化樹的時候遊戲暫停
  /** 塔的面板:流派規則現在給這座塔多少 */
  const cor = t => { const k = GD.coreK(W, t.D); return k > 1 ? '<div style="font-size:17px">💠 ' + zh('元素核心:攻擊 ×' + k.toFixed(1)) + '</div>' : ''; };
  const sch = t => { const m = W.mod, s = m.herd ? '旁邊有 ' + (t.herdN || 0) + ' 座塔:攻擊 ×' + (m.base * GD.herdK(m, t.herdN || 0)).toFixed(2) : m.focus ? '場上 ' + GD.seatsUsed(W) + ' 座,最多 ' + m.seats + ' 座:攻擊 ×' + (m.base * GD.focusK(m, GD.seatsUsed(W))).toFixed(2) : m.over ? '場上 ' + GD.physN(W) + ' 座理化派的塔' + (GD.physN(W) > m.over[0] ? ',超過 ' + m.over[0] + ' 座' : '(超過 ' + m.over[0] + ' 座會變弱)') + ':攻擊 ×' + (m.base * GD.overK(m, GD.physN(W))).toFixed(2) : ''; return s ? '<div style="font-size:17px">' + GD.SCHOOLS[LO.school].em + ' ' + zh(s) + '</div>' : ''; };
  function towerPanel(t) {
    const T = t.D, N = GD.node(t), P = GD.picks(t), mx = GD.maxLv(t), c = t.lv < mx ? GD.cost(W, t.k, t.lv + 1) : 0;
    if (T.pol) { policyPanel(t); return; }
    const off = t.stat.power && !GD.powered(W, t) ? ' 🔌' + zh('沒電了:旁邊要有閃電塔或發電機') : '';
    const row = openPanel(t.x, `${gdTD(T)} ${GD.tname(t)} · 第 ${t.lv} 級:${N ? N.d : T.d}${off}`); selTower = t;
    const lk = (W.links || []).filter(l => l.b === t).map(l => gdTI(l.I.em || '✨') + zh(l.I.n)).join(' ');
    row.insertAdjacentHTML('beforebegin', '<div style="margin:-2px 0 8px">' + gdBadge(t.ax ? Object.assign({}, t.ax) : t.stat) + '<span style="font-size:17px">' + gdFootTxt(T) + '</span>' + (lk ? '<div style="font-size:17px">🔗 ' + lk + '</div>' : '') + sch(t) + cor(t) + '</div>');
    const up = pk => {
      const why = pk ? GD.pickWhy(W, t, pk) : ''; if (why) { toast(why, 3000); return; }
      if (!GD.upgrade(W, t, pk)) { toast('除害獎勵不夠,捉更多害蟲就有了'); return; }
      SND.ok(); towerPanel(t); if (pk && !toolCard(t.k === 'scare' ? pk : t.k + '.' + pk, GD.SPEC[t.k][pk], t.D)) toast(GD.tname(t) + '!' + GD.SPEC[t.k][pk].d, 2600);
      if (t.stat.place && pk) once('place:' + t.id, '路上放好了' + (t.stat.place[0] === 'cage' ? '籠子' : '網子') + ',想換地方就按「📍」再點路');
    };
    if (P) {      // 升到第 3、6、9 級:選一種特化(稻草人第 3 級三選一)
      P.forEach(pk => {
        const Q = GD.SPEC[t.k][pk], why = GD.pickWhy(W, t, pk), c = GD.cost(W, t.k, t.lv + 1, 0, pk), box = document.createElement('div'); box.style.cssText = 'flex:1 1 100%;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:4px;font-size:19px'; row.appendChild(box);
        pbtn(box, (why ? '🔒 ' : '⬆ ') + (Q.fus ? '🧬' : Q.lv === 9 ? '⭐' : '') + Q.n + ' 🏅' + c + tag(t.k, t.lv + 1, c, pk), () => up(pk), why ? '' : 'ok', W.gold < c || !!why).style.cssText += ';white-space:normal;text-align:left;max-width:100%'; const d = document.createElement('div'); d.innerHTML = zh(Q.d) + (why ? '<br><span style="color:#b04a00">' + zh(why) + '</span>' : ''); box.appendChild(d);
      });
      row.insertAdjacentHTML('beforeend', '<div style="flex-basis:100%;height:0"></div>');
    } else if (t.lv < mx) pbtn(row, '⬆ 升級 🏅' + c, () => up(), 'ok', W.gold < c);
    else pbtn(row, '⭐ 已經是最高級', () => { }, '', true);
    if (!t.parts) pbtn(row, '🌳 進化樹', () => seeEvo(t.k, t));
    if (t.lv >= 6 && !t.parts) GD.merges(W, t).filter(m => m.o || !m.why).forEach(m => {      // 合體:場上有合得起來的另一座才出現;條件不夠寫原因
      const c = GD.mergeFee(W, m.M); pbtn(row, '🤝 合體「' + gdTD(m.M.D) + m.M.D.n + '」(佔 ' + GD.cells(m.M.D) + ' 格) 🏅' + c, () => {
        if (m.why) { toast(m.why, 2600); return; } const n = GD.merge(W, t, m.key); if (!n) { toast('除害獎勵不夠,捉更多害蟲就有了'); return; }
        SND.ok(); towerPanel(n); if (!toolCard('merge.' + m.key, m.M.D, m.M.D)) toast(m.M.D.n + '!' + m.M.D.d, 2800);
      }, m.why ? '' : 'ok', !!m.why || W.gold < c).style.cssText += ';white-space:normal;text-align:left;max-width:100%';
    });
    const SK = GD.skillOf(W, t);
    if (SK) { const w = Math.ceil((t.skT || 0) - W.t); pbtn(row, gdTI(SK.em) + ' ' + SK.n + (w > 0 ? ' ' + w + ' 秒' : ''), () => { if (GD.act(W, t)) { SND.ok(); closePanel(); say(SK.n + '!'); toast(SK.d, 2400); } else toast(SK.n + '還要等 ' + Math.ceil(t.skT - W.t) + ' 秒', 1600); }, 'ok', w > 0); }      // 科技樹的點選技能(冷卻中變灰)
    if (GD.canMove(W)) { const mc = GD.moveCost(W, t); pbtn(row, '🚚 搬家 ' + (mc ? '🏅' + mc : '免費'), () => { if (W.gold < mc) { toast('除害獎勵不夠,捉更多害蟲就有了'); return; } const tt = t; closePanel(); pv = { D: tt.D, t: tt, x: tt.x, y: tt.y, stay: 1 }; rot = GD.isRot(tt) ? 1 : 0; selTower = tt; toast('點空的虛線格子,把塔搬過去(再點一次這座塔就不搬了)', 2600); }, '', W.gold < mc); }      // 科技樹「搬家」
    if (t.stat.place) pbtn(row, '📍 搬' + (t.stat.place[0] === 'cage' ? '籠子' : '網子'), () => { const tt = t; closePanel(); placing = tt; selTower = tt; toast('點範圍裡的路,把' + (tt.stat.place[0] === 'cage' ? '籠子' : '網子') + '搬過去', 2400); });
    pbtn(row, '💰 賣掉 +🏅' + GD.sellVal(W, t), () => { const n = GD.sell(W, t); SND.pop(); closePanel(); toast('賣掉了,拿回 🏅' + n); });
    pbtn(row, '關閉', closePanel);
  }
  function heroBubble(h) {      // 點英雄:頭旁邊四顆小圓鈕(✨ 魔法、💥 大絕招、ℹ️ 說明、✖),地圖幾乎不被擋住;再點路就叫牠走過去
    closePanel(); sel = h;
    const d = document.createElement('div'); d.className = 'gdbub'; d.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;z-index:5'; play.appendChild(d); panel = d;
    const mk = (k, fn) => { const b = btn('', 0, 0, fn, k === 'mag' || k === 'ult' ? 'ok' : ''); b.dataset.k = k; b.style.cssText += ';font-size:20px;padding:0 10px;min-width:64px;height:52px;line-height:1.2'; d.appendChild(b); };
    mk('mag', () => cast(h, 'mag')); mk('ult', () => cast(h, 'ult')); mk('info', () => heroInfo(h)); mk('x', () => { closePanel(); sel = null; });
    bubbleSync();
  }
  function bubbleSync() {      // 圓鈕的字(魔法冷卻秒數、大絕招能量)和位置跟著英雄,夾在地圖裡
    if (!panel || !panel.classList.contains('gdbub') || !sel) return;
    const h = sel, cy = h.y - 8 + (h.D.fly ? -18 : 0), lab = { mag: gdMagTxt(h), ult: '💥 ' + Math.floor(h.en) + '%', info: 'ℹ️', x: '✖' }, off = { mag: [-62, -64], ult: [62, -64], info: [-62, 52], x: [62, 52] };
    panel.querySelectorAll('.btn').forEach(b => {
      const k = b.dataset.k; if (b.dataset.l !== lab[k]) { b.dataset.l = lab[k]; b.innerHTML = iconLabel(lab[k]); }
      b.style.opacity = (k === 'mag' && !GD.magReady(h)) || (k === 'ult' && h.en < 100) ? .55 : 1;
      const w = b.offsetWidth || 64, ht = b.offsetHeight || 52;
      b.style.left = Math.max(14, Math.min(1010 - w, 12 + h.x + off[k][0] - w / 2)) + 'px'; b.style.top = Math.max(48, Math.min(604 - ht, 46 + cy + off[k][1] - ht / 2)) + 'px';
    });
  }
  function heroInfo(h) {      // ℹ️:力氣、魔法、大絕招的說明(看的時候遊戲暫停)
    if (FRZ.on) return;
    const D = h.D, nm = gdHeroName(h.id); explainBegin();
    overlay(nm + ' Lv' + D.lv, gdRow('💪 ' + zh('力氣 ' + Math.ceil(h.hp) + '/' + Math.round(D.hp) + '。點路上的地方,' + nm + '就走過去。')) + gdRow('✨ ' + zh(D.mag.n + ':' + D.mag.d), 'background:#e8f6ff') +
      gdRow('💥 ' + zh(D.ult.n + ':' + D.ult.d + '(捉到害蟲、發生反應會充能量,滿了才能放)'), 'background:#fff7d6') + gdRow(zh('地圖上的虛線圓圈是招式的範圍,亮起來就可以放了。'), 'font-size:19px'), () => explainEnd(), '知道了');
  }
  function cast(h, kind) {
    const A = kind === 'mag' ? h.D.mag : h.D.ult;
    if (kind === 'mag' && !GD.magReady(h)) { toast(A.n + '還要等 ' + Math.ceil(GD.magWait(h)) + ' 秒', 1600); return; }
    if (kind === 'ult' && h.en < 100) { toast('能量還沒滿:捉害蟲、發生反應都會充能量', 2200); return; }
    if (A.aim) { closePanel(); aim = { h, kind }; toast('手指按住地圖選地方,放開就放「' + A.n + '」', 2600); return; }
    doCast(h, kind, h.x, h.y);
  }
  function doCast(h, kind, x, y) {
    const A = kind === 'mag' ? h.D.mag : h.D.ult, ok = kind === 'mag' ? GD.magic(W, h, x, y) : GD.ult(W, h, x, y);
    aim = null; sel = null; closePanel(); if (ok) { SND.ok(); say(A.n + '!'); }
  }
  function policyPanel(t) {
    const T = t.D, row = openPanel(t.x, `${gdTD(T)} ${T.n}:${T.ad}(這一關還能發布 ${t.uses} 次)`); selTower = t;
    pbtn(row, '📜 ' + T.act, () => { if (GD.act(W, t)) { SND.ok(); closePanel(); say(T.act + '!'); toast(T.ad, 2600); } }, 'ok', t.uses <= 0);
    pbtn(row, '💰 賣掉 +🏅' + GD.sellVal(W, t), () => { const n = GD.sell(W, t); SND.pop(); closePanel(); toast('賣掉了,拿回 🏅' + n); });
    pbtn(row, '關閉', closePanel);
  }
  /* 戰術領域:點路 → 選一種放;點放好的 → 看說明、收回 */
  function fieldPanel(x, y) {
    const n = GD.fieldAt(W, x, y), row = openPanel(n.x, '🪤 路上放哪一種機關?不佔塔位、不會壞,踩到就發動,等一下自己充好。(' + W.fields.length + '/' + GD.fieldMax(W) + ')'); selPt = [n.x, n.y];
    Object.entries(GD.FIELD).forEach(([k, F]) => {
      const c = GD.fieldCost(W, k), why = GD.fieldWhy(W, k), box = document.createElement('div'); box.style.cssText = 'flex:1 1 100%;min-width:0;font-size:18px'; row.appendChild(box);
      pbtn(box, (why ? '🔒 ' : '') + gdTF(k, F) + ' ' + F.n + ' 🏅' + c, () => {
        if (why) { toast(why, 2600); return; } if (!GD.setField(W, k, n.x, n.y)) { toast('除害獎勵不夠,捉更多害蟲就有了'); return; }
        SND.ok(); closePanel(); toast(F.n + ':' + F.d, 2600);
      }, why ? '' : 'ok', !!why || W.gold < c);
      box.insertAdjacentHTML('beforeend', '<div>' + zh(F.d) + (why ? '<br><span style="color:#b04a00">' + zh(why) + '</span>' : '') + '</div>');
    });
    pbtn(row, '關閉', closePanel);
  }
  function fieldInfo(f) {
    const F = f.F, row = openPanel(f.x, gdTF(gdFieldK(F), F) + ' ' + F.n + ':' + F.d + '(' + ({ ready: '準備好了', on: '發動中', cd: '充能中,還要 ' + Math.ceil(f.t) + ' 秒' })[f.st] + ')');
    pbtn(row, '💰 收回 +🏅' + Math.floor(f.paid * GD.SELL), () => { const n = GD.delField(W, f); SND.pop(); closePanel(); toast('收回了,拿回 🏅' + n); });
    pbtn(row, '關閉', closePanel);
  }
  function objPanel(o) {      // 壞掉或受傷的籠子、網子:花除害獎勵修好
    const c = GD.repairCost(o), nm = o.k === 'cage' ? '籠子' : '網子', row = openPanel(o.x,gdTI(o.k === 'cage' ? '🧺' : '🥅') + ' ' + nm + (o.rest > 0 ? '壞掉了' : '有一點破了'));
    pbtn(row, '🔧 修好 🏅' + c, () => { if (GD.repair(W, o)) { SND.ok(); closePanel(); } else toast('除害獎勵不夠,捉更多害蟲就有了'); }, 'ok', W.gold < c);
    pbtn(row, '關閉', closePanel);
  }

  /* ---------- 觸控 ---------- */
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * BW / r.width, (e.clientY - r.top) * BH / r.height]; };
  cv.onpointerdown = e => {
    if (phase !== 'play') return;
    const [x, y] = pos(e);
    if (aim) { Object.assign(aim, { x, y, down: 1 }); try { cv.setPointerCapture(e.pointerId); } catch (_) { } return; }      // 魔法、大絕招選地方:按住出現範圍圈、跟著手指,放開才放
    if (pv && pv.stay) {      // 選好塔了(或要搬家):按住看綠框、紅框,放開就蓋;搬家時再點一次原來的塔就不搬
      if (pv.t && GD.onTower(pv.t, x, y)) { closePanel(); return; } Object.assign(pv, { x, y, down: 1 }); try { cv.setPointerCapture(e.pointerId); } catch (_) { } return;
    }
    const h = W.heroes.find(h => h.rest <= 0 && Math.hypot(h.x - x, h.y - 8 - (h.D.fly ? -18 : 0) - y) < 36);
    if (h) { SND.pop(); if (sel === h) { closePanel(); sel = null; } else heroBubble(h); return; }
    if (placing) {      // 搬籠子或網子:要點在塔的範圍裡的路上
      const t = placing; if (GD.place(W, t, x, y)) { SND.pop(); closePanel(); } else toast('要點在塔範圍裡的路上(關著害蟲的籠子不能搬)', 2400);
      return;
    }
    if (sel) {      // 叫英雄走過去:點在路旁邊就站到路上(才擋得住害蟲)
      const n = W.routes.map(R => GD.near(R, x, y)).sort((a, b) => a.dist - b.dist)[0];
      GD.moveHero(W, sel, ...(n.dist < 70 ? [n.x, n.y] : [x, y])); sel.hold = W.t + GD.AUTO.hold; sel = null; closePanel(); SND.pop(); return;
    }
    const t = W.towers.find(t => GD.onTower(t, x, y)); if (t) { towerPanel(t); return; }
    const o = W.objs.find(o => o.tid > 0 && o.hp < o.max && Math.hypot(o.x - x, o.y - y) < 26); if (o) { objPanel(o); return; }
    if (panel) { closePanel(); return; }      // 選單開著:點空的地方先關掉,不要馬上又跳出蓋塔選單
    const f = W.fields.find(f => Math.hypot(f.x - x, f.y - y) < 30); if (f) { fieldInfo(f); return; }
    if (GD.canBuild(W, x, y)) { buildPanel(x, y); return; }
    if (GD.fieldAt(W, x, y)) { fieldPanel(x, y); return; }
    once('nobuild', '這裡不能蓋塔:要蓋在空的虛線格子裡;機關要放在路上', 2800);
  };
  cv.onpointermove = e => { if (aim && aim.down) [aim.x, aim.y] = pos(e); if (pv && pv.stay && (pv.down || e.pointerType === 'mouse')) [pv.x, pv.y] = pos(e); };
  cv.onpointerup = e => {
    if (aim && aim.down) { const [x, y] = pos(e); doCast(aim.h, aim.kind, x, y); return; }
    if (!pv || !pv.down) return; pv.down = 0; const [x, y] = pos(e), { t, k } = pv;
    if (t) { if (GD.move(W, t, x, y, rot)) { SND.pop(); closePanel(); toast('搬好了!'); } else toast('紅框的地方放不下:要整座塔都在空的虛線格子裡', 2400); return; }
    if (full(k)) { closePanel(); return; }
    if (GD.build(W, x, y, k, rot)) built(k); else if (W.gold < GD.cost(W, k, 1)) { closePanel(); toast('除害獎勵不夠,捉更多害蟲就有了'); } else { const out = !GD.canBuild(W, x, y) && !W.towers.some(q => GD.onTower(q, x, y)); if (out) closePanel(); toast(out ? '先不蓋了' : '紅框的地方放不下:要整座塔都在空的虛線格子裡', 2200); }      // 點到虛線外面 = 不蓋了
  };
  cv.onpointercancel = () => { if (aim) aim.down = 0; if (pv) pv.down = 0; };

  /* ---------- 下面一排按鈕 ---------- */
  const bWave = put(play, btn('▶ 開始', 14, 612, () => {
    if (phase !== 'play') return;
    const first = W.wave < 0; if (!GD.callWave(W)) return;
    say(first ? '害蟲來了!' : '第 ' + GD.atkNo(W) + ' 波攻勢來了!'); ui();
  }, 'go'));
  const bPause = put(play, btn('⏸ 暫停', 290, 612, () => { paused = !paused; bPause.innerHTML = iconLabel(paused ? '▶ 繼續' : '⏸ 暫停'); }));
  const setSpd = d => {
    spd = GD_SPD[Math.max(0, Math.min(GD_SPD.length - 1, GD_SPD.indexOf(spd) + d))]; GD.setSpeed(W, spd);
    if (spd < 1 && !gdSlowNote) { gdSlowNote = true; toast('慢慢來沒關係!不過調到 1 倍以下,這一關最多 1 顆星喔。', 3400); }
    ui();
  };
  put(play, btn('🐢', 470, 612, () => setSpd(-1), '', 70));
  put(play, btn('🐇', 640, 612, () => setSpd(1), '', 70));
  logB = put(play, btn(gdTI('📜'), 724, 612, () => logList(true), '', 70)); logB.setAttribute('aria-label', '特殊事件'); logDot();
  /** 📜 特殊事件燈:有沒有紀錄(沒有就變淡)、有新的就亮紅點(和 📖 關卡說明同一套 newhint) */
  function logDot(lit) { if (!logB || !W) return; logB.style.opacity = W.log.length ? 1 : .55; logB.classList.toggle('newhint', !!lit); }
  function logList(pause) {      // 這一關的特殊事件,最新的在上面:第幾波|圖示 名稱|發生了什麼|為什麼
    if (pause && FRZ.on) return; logDot(); if (pause) explainBegin();
    const body = W.log.length ? W.log.slice().reverse().map(x => gdRow('<b>' + zh('第 ' + x.a + ' 波攻勢') + '</b> ' + gdTI(x.em) + ' <b>' + zh(x.n) + '</b>' + (x.c > 1 ? ' ×' + x.c : '') + '<br>' + zh(x.what) + '<br>🔍 ' + zh('為什麼:' + x.why), 'font-size:20px')).join('')
      : gdRow(zh('這一關還沒有特殊事件。科技樹的大變化真的發生、新塔湊成組合、或是塔和塔弄巧成拙的時候,會記在這裡,可以回來看發生了什麼、為什麼。'), 'font-size:20px');
    overlay(gdTI('📜') + ' 特殊事件', body, () => { if (pause) explainEnd(); }, '知道了');
  }
  const bStar = put(play, btn('⭐ 說明', 0, 612, starHelp)); bStar.style.left = 'auto'; bStar.style.right = '14px';
  // 🤖 自動:英雄自己走位、放招式(guard_auto.js);放在上面那一排的右邊,下面那排已經滿了
  const bAuto = put(play, btn('🤖 自動', 0, -4, () => {
    const G = gdSave(); G.auto = G.auto ? 0 : 1; save(); W.auto = !!G.auto; autoDot();
    toast(G.auto ? '英雄會自己走位、放招式。想自己指揮,一樣點英雄就可以' : '換你來指揮英雄', 2800);
  }));
  bAuto.id = 'gdauto'; bAuto.style.cssText += ';left:auto;right:12px;font-size:20px;height:48px;min-height:0;padding:0 14px;line-height:1.2';
  function autoDot() { const on = !!gdSave().auto; bAuto.innerHTML = iconLabel(on ? '✅ 自動' : '🤖 自動'); bAuto.classList.toggle('ok', on); bAuto.style.opacity = on ? 1 : .7; bAuto.setAttribute('aria-pressed', on); }
  autoDot();
  let wLab = '', brkAt = -1;
  function ui() {
    if (!W) return;
    const n = L.waves.length, hf = Math.floor(W.hearts), brk = W.brk && W.wave >= 0 && W.wave < n - 1 && phase === 'play';
    bar.innerHTML = `<span>${zh('第 ' + Math.max(1, GD.atkNo(W)) + '/' + GD.atk(L).length + ' 波攻勢')}${W.night ? ' 🌙' : ''}</span>` +
      `<span style="letter-spacing:1px">${'❤️'.repeat(hf)}${'🤍'.repeat(Math.max(0, W.maxHearts - hf))}</span><span>🏅 ${W.gold}</span>` +
      (!W.brk && W.wave >= 0 && !W.queue.length && W.wave < n - 1 && !L.waves[W.wave + 1].brk ? `<span>${zh('下一群害蟲 ' + Math.ceil(W.waveT) + ' 秒')}</span>` : '') + (W.slowed ? `<span>🐢 ${zh('最多 1')}⭐</span>` : '');
    bar.style.fontSize = '22px'; bar.style.gap = '22px'; if (bar.scrollWidth > bar.clientWidth) { bar.style.fontSize = '18px'; bar.style.gap = '10px'; if (bar.scrollWidth > bar.clientWidth) bar.children[1].textContent = '❤️ ' + hf + '/' + W.maxHearts; }      // 右邊要讓給「🤖 自動」
    const lab = W.wave < 0 ? '▶ 開始' : brk ? '▶ 下一波' : '';
    if (brk && brkAt !== W.wave) { brkAt = W.wave; const bs = [...new Set(L.waves[W.wave + 1].g.filter(q => q[5]).map(q => W.PD[q[0]].n + GD.BOSS[q[5]].n))], ax = GD.waveAfx(L.waves[W.wave + 1]); brkBox.innerHTML = '🛠️ ' + zh('這一波攻勢打完了,要調整嗎?準備好了按「▶ 下一波」。') + (bs.length ? '<br>👑 ' + zh('下一波有' + bs.join('、') + '!') : '') + (ax ? '<div style="font-size:19px">⚠️ ' + zh('下一波的害蟲有' + afxTxt(ax)) + '</div>' : ''); brkBtns(); SND.ok(); say('這一波攻勢打完了!要調整嗎?'); }
    brkBox.style.display = brk ? 'block' : 'none';
    if (lab !== wLab) { wLab = lab; bWave.style.visibility = lab ? 'visible' : 'hidden'; if (lab) bWave.innerHTML = iconLabel(lab); }
    spdLab.textContent = spd + '×'; bubbleSync();
  }

  /* ---------- ⭐ 說明 ---------- */
  const prog = c => ({ react: '(現在 ' + W.reactN + ' 次)', react1: '(現在 ' + (W.react[c.r] || 0) + ' 次)', accel: '(現在 ' + Math.floor(W.accel) + ')', towers: '(現在最多 ' + W.maxTowers + ' 座)' })[c.k] || '';
  /** 元素核心:選一種元素升一級(規則在 guard_fx.js);可以先不選,之後停下來再選 */
  function corePick() {
    if (FRZ.on || !W || !(W.coreN > 0) || stage.querySelector('.overlay')) return;
    const o = overlay('💠 元素核心', gdRow(zh('選一種元素升一級:那種元素的塔,攻擊多一成。兩種元素都有 1 級,這一關就能做它們的合體塔。每種最多 3 級。'), 'background:#fff7d6;font-size:20px'), null, '先不選'), pb = o.querySelector('.pb'), nm = e => gdTI(GD.ELEM[e].em) + GD.ELEM[e].n, opts = GD.coreOpts(W);
    opts.forEach(e => {
      const a = (W.core || {})[e] || 0, max = a >= GD.CORE.max, tw = W.allow.filter(k => !GD.TOWERS[k].pol && GD.elOf(GD.TOWERS[k]) === e), d = document.createElement('div'); d.className = 'row gdcore'; d.style.cssText = 'gap:12px;font-size:19px';
      const mg = Object.values(GD.MERGE).filter(M => M.from.every(f => W.allow.includes(f[0])) && GD.mergeEls(M).includes(e) && !(M.tech && W.tk[M.tech])).map(M => { const q = GD.mergeEls(M).find(x => x !== e); return gdTD(M.D) + M.D.n + (!q || (W.core || {})[q] > 0 ? (a ? '(已經可以做)' : '(選了就可以做)') : '(還要' + nm(q) + ')'); });
      d.innerHTML = `<div style="flex:1;min-width:0"><b style="font-size:22px">${zh(nm(e) + ' ' + a + ' 級')}</b><br>${zh('塔:' + tw.map(k => gdTT(k) + GD.TOWERS[k].n).join('、'))}${mg.length ? '<br>🤝 ' + zh('合體塔:' + mg.join('、')) : ''}</div>`; pb.appendChild(d);
      const b = pbtn(d, max ? '已經最高級' : '選 ' + GD.ELEM[e].n, () => { if (!GD.pickCore(W, e)) return; SND.ok(); toast(GD.ELEM[e].n + '元素核心 ' + W.core[e] + ' 級!這種塔的攻擊 +' + Math.round(W.core[e] * GD.CORE.dmg * 100) + '%', 2600); o.remove(); brkBtns(); if (W.coreN > 0) corePick(); }, max ? '' : 'ok', max); b.style.flex = 'none';
    });
  }
  /** 補給箱:3 張選 1 張,也可以都不要(規則在 guard_content.js);圖載好才換掉圖示 */
  function cardPick() {
    if (FRZ.on || !W || !W.hand || !W.hand.length || stage.querySelector('.overlay')) return;
    const got = (W.cards || []).map(id => GD.card(id)), o = overlay('📦 補給箱', gdRow(zh('選一張,這一關就有效。交換和挑戰有好處也有代價,看清楚再選;都不要也可以。'), 'background:#fff7d6;font-size:17px') + '<div class="gdcards" style="display:flex;gap:14px;justify-content:center;margin:4px 0 10px"></div>' +
      (got.length ? gdRow(zh('這一關選過的:' + got.map(c => c.em + c.n).join('、')), 'font-size:18px') : ''), null, '先不選'), box = o.querySelector('.gdcards');
    W.hand.forEach(id => {
      const c = GD.card(id), [em, tn, bg] = GD.CARD_T[c.t], d = document.createElement('div'); d.className = 'gdcard'; d.style.cssText = 'flex:1 1 0;min-width:0;max-width:260px;display:flex;flex-direction:column;align-items:center;gap:3px;text-align:center;border:4px solid #d9b98a;border-radius:20px;padding:6px 10px 10px;background:' + bg;
      d.innerHTML = `<div style="font-size:17px">${em} ${zh(tn)}</div><div class="gdcpic" style="width:108px;height:108px;font-size:72px;line-height:108px">${c.em}</div><b style="font-size:25px">${zh(c.n)}</b><div style="font-size:16px;line-height:1.4;color:#8a6d45">${zh(c.y)}</div><div style="font-size:18px;line-height:1.45;flex:1">${zh(c.d)}</div>`; box.appendChild(d);
      upg('guard/cards/' + id + '.webp', () => { const p = d.querySelector('.gdcpic'); if (p) p.innerHTML = imgT('guard/cards/' + id + '.webp', 'width:108px;height:108px;display:block'); });
      pbtn(d, '選這張', () => { if (!GD.pickCard(W, id)) return; SND.ok(); toast(c.em + ' ' + c.n + ':' + c.d + (c.tip ? '。' + c.tip : ''), 3200); o.remove(); brkBtns(); ui(); }, 'ok');
    });
  }
  /** 停下來時的按鈕(選元素核心、開補給箱):放在「要調整嗎?」的框裡,還有得選才出現 */
  function brkBtns() {
    brkBox.querySelectorAll('.gdcb').forEach(b => b.remove()); const core = W && W.coreN > 0, card = W && W.hand && W.hand.length; if (!core && !card) return;
    const d = document.createElement('div'); d.className = 'gdcb'; d.style.cssText = 'pointer-events:auto;margin-top:6px;display:flex;gap:12px;justify-content:center'; brkBox.appendChild(d);
    if (core) pbtn(d, '💠 選元素核心' + (W.coreN > 1 ? '(' + W.coreN + ' 次)' : ''), corePick, 'ok'); if (card) pbtn(d, '📦 打開補給箱', cardPick, 'ok');
  }
  function starHelp() {
    if (FRZ.on || !W) return;
    const row = (t, bgc) => gdRow(t, bgc ? 'background:' + bgc : '');
    explainBegin();
    overlay('⭐ 星星怎麼拿', row('⭐ ' + zh('守住家園,過關')) + row('⭐ ' + zh('家的心剩一半以上(現在 ' + W.hearts + ' 顆)')) + row('⭐ ' + zh('做到下面任何一個小挑戰:')) +
      L.star3.map(c => row((GD.star3ok(W, c, LO.team.length) ? '✅ ' : '⬜ ') + zh(GD.star3txt(c) + prog(c)))).join('') +
      row(zh('害蟲調到 1 倍以下過關,最多 1 顆星;用了 💡 提示,最多 2 顆星。'), '#fff7d6'), () => explainEnd(), '知道了');
  }

  /* ---------- 知識卡(第一次遇到反應、害蟲):遊戲暫停,一次一張 ---------- */
  const cards = [];
  function card(title, body, speak) { cards.push([title, body, speak]); if (cards.length === 1) showCard(); }
  function showCard() {
    const c = cards[0]; if (!c || stopped) return;
    explainBegin(); say(c[2]);
    overlay(c[0], c[1], () => { explainEnd(); cards.shift(); showCard(); }, '知道了');
  }
  function pestCard(id) {
    const G = gdSave(), P = W.PD[id]; if (G.seenP[id]) return; G.seenP[id] = 1;
    const B = (S.pests = S.pests || {}), isNew = !B[id]; B[id] = 1; save();
    const kind = P.kind === '要小心' ? '要小心的生物' : P.kind;
    card(gdTP(P) + ' ' + P.n, gdRow(gdTP(P) + ' ' + zh(P.n + '是一種' + kind + '。' + P.b)) + (P.td.know ? gdRow('📖 ' + zh(P.td.know), 'background:#e8f6ff') : '') +
      gdRow('🏡 ' + zh('在守護家園裡:' + P.td.tip), 'background:#fff7d6') + (isNew ? gdRow(zh('「要小心的生物」書裡多了:' + P.n), 'font-size:19px') : ''), P.n + '。' + (P.td.know || P.b));
  }
  function toolCard(k, D, T = D) {      // 第一次蓋、第一次特化成有知識句的樣子(防治派的發明史、重力塔、黑洞……)跳卡;T 是那種塔
    const G = gdSave(); if (!D.k || G.seenT[k]) return false; G.seenT[k] = 1; save();
    card((T.sc === 'ctl' ? '🛠️ ' : '🔭 ') + gdTD(T) + ' ' + D.n, gdRow(zh(D.d)) + gdRow('📖 ' + zh(D.k), 'background:#e8f6ff'), D.n + '。' + D.k); return true;
  }
  function growCard() {
    const G = gdSave(); if (G.seenG) return; G.seenG = 1; save();
    card(gdTI('💪') + ' 害蟲長大了!', gdRow(zh('剛剛發生了:有害蟲走了一陣子都沒被塔打到、也沒被影響,吃飽長大了:變大、更有力氣,最多變成兩倍。')) +
      gdRow('📖 ' + zh(GD_GROW_K), 'background:#e8f6ff') + gdRow('🏡 ' + zh('每一段路都讓塔照顧到,害蟲就來不及長大。'), 'background:#fff7d6'), '害蟲長大了!' + GD_GROW_K);
  }
  function reactCard(r) {
    const G = gdSave(), R = GD.REACT[r]; if (G.seenR[r]) return false; G.seenR[r] = 1; save();
    card('🔬 ' + gdTI(R.em) + ' ' + R.n, gdRow(zh('剛剛發生了:' + R.d)) + gdRow('📖 ' + zh(R.k), 'background:#e8f6ff'), R.n + '。' + R.k); return true;
  }

  function mechCard(e) {      // 音樂塔組合效果:第一次發生跳機制卡
    const G = gdSave(), C = GT_MC[e.m], d = e.pest ? C.pd : C.d; if (G.seenM[e.n]) return false; G.seenM[e.n] = 1; save();
    card(gdTI('🎵') + ' ' + gdTI(e.em) + ' ' + e.n, gdRow(zh('剛剛發生了:' + (e.pest ? '害蟲' : '塔或英雄') + '同時在' + gtMuN(e.m) + '的範圍裡。')) + gdRow(zh(d), 'background:#fff7d6') +
      gdRow(zh('兩種以上的音樂塔範圍疊在一起,不是兩種效果一起算,而是變成新的組合效果:有好處,也可能有壞處。'), 'font-size:19px'), e.n + '。' + d); return true;
  }

  /* ---------- 事件 → 特效 ---------- */
  /** 特性(guard_trait.js)推的事件 → 畫面:{ 事件的 k: (e, now) => void },可以直接用 fx、once、toast、SND。上面已有的事件不搬過來 */
  const GD_EVFX = {
    autoAim: (e, now) => { fx.push({ k: 'aim', t0: now, x: e.x, y: e.y, r: e.r, heal: e.heal }); },      // 自動戰鬥放招式:落點的光圈
    bug: (e, now) => { fx.push({ k: 'react', t0: now, x: e.x, y: e.y - 20, em: '🐞' }); },      // 小天敵出發、咬一下
    oops: (e, now) => { fx.push({ k: 'react', t0: now, x: e.x, y: e.y - 30, em: '😵' }); SND.soft(); toast('😵 弄巧成拙!' + e.w, 2600); },      // 弄巧成拙(油火噴濺燙到友方…)
    tire: (e, now) => { fx.push({ k: 'react', t0: now, x: e.x, y: e.y - 30, em: '💦' }); once('tire', '塔累了,停一下就會繼續', 2400); },      // 塔累了停一下
    gold: (e, now) => { fx.push({ k: 'react', t0: now, x: e.x + 24, y: e.y - 16, em: '+🏅' + e.n }); once('gold:' + e.w, e.w + '!多拿 🏅' + e.n, 2400); },      // 家園枝多拿的除害獎勵
    skill: (e, now) => { fx.push({ k: 'pulse', t0: now, x: e.x, y: e.y, r: e.r || 100, el: 'magic' }); },      // 點選技能
    splash: (e, now) => { fx.push(Object.assign({}, e, { k: 'shot', t0: now })); },      // 打到後分裂
    reson: (e, now) => { fx.push({ k: 'react', t0: now, x: e.x, y: e.y, em: '🎶' }); },      // 元素共鳴
    cross: (e, now) => { fx.push({ k: 'react', t0: now, x: e.x, y: e.y, em: '✨' }); },      // 雙重魔法
    circle: (e, now) => { fx.push({ k: 'react', t0: now, x: e.x, y: e.y, em: '🔯' }); },      // 魔法陣接下一種控制
    clone: (e, now) => { fx.push({ k: 'react', t0: now, x: e.x + 40, y: e.y - 10, em: '👥' }); SND.pop(); },      // 分身術
    combo: (e, now) => { fx.push({ k: 'react', t0: now, x: e.x, y: e.y, em: '💥' }); SND.ok(); toast('合體大絕招「' + e.n + '」!', 2400); },      // 合體大絕招
    revive: (e, now) => { fx.push({ k: 'react', t0: now, x: e.x, y: e.y, em: '💪' }); },      // 不倒的英雄
    mc: (e, now) => { fx.push({ k: 'react', t0: now, x: e.x, y: e.y - 10, em: e.em + e.n }); if (!mechCard(e)) once('mc:' + e.n, e.em + ' ' + e.n + '!', 2400); },      // 音樂塔組合效果
    miss: (e, now) => { fx.push({ k: 'react', t0: now, x: e.x, y: e.y - 10, em: 'Miss' }); },      // 快慢混搭打空
    bump: (e, now) => { fx.push({ k: 'react', t0: now, x: e.x, y: e.y, em: '💥' }); },      // 夢遊亂撞
    pierce: (e, now) => { fx.push(Object.assign({}, e, { t0: now })); },      // 貫穿:沿著路往後的一條線
    fan: (e, now) => { fx.push(Object.assign({}, e, { t0: now })); },      // 扇形
    link: (e, now) => { fx.push(Object.assign({}, e, { t0: now })); once('lk:' + e.n, '🔗 ' + e.n + '!', 2200); },      // 賦魔、連線
    zrx: (e, now) => { fx.push({ k: 'pulse', t0: now, x: e.x, y: e.y, r: e.r, el: 'zrx' }); once('zrx:' + e.n, '🌀 地上變成' + e.n + '!', 2400); },      // 地面反應
    merge: (e, now) => { fx.push({ k: 'tele', t0: now, x: e.x2, y: e.y2, x2: e.x, y2: e.y }, { k: 'react', t0: now, x: e.x, y: e.y, em: e.em }); SND.ok(); say(e.n + '!'); },      // 兩座塔合體
    field: (e, now) => { fx.push({ k: 'pulse', t0: now, x: e.x, y: e.y, r: e.r, el: 'field' }); },      // 機關發動
    fieldUp: (e, now) => { fx.push({ k: 'react', t0: now, x: e.x, y: e.y, em: e.em + '✅' }); },      // 機關充好了
    fixT: (e, now) => { fx.push({ k: 'react', t0: now, x: e.x, y: e.y - 10, em: e.n ? '💚+' + e.n : '🧼' }); },      // 修塔、淨化
    split: (e, now) => { fx.push({ k: 'react', t0: now, x: e.x, y: e.y, em: '👥' }); SND.pop(); once('split', '👥 分身!跑出 2 隻小的,小的沒有除害獎勵', 2800); },      // 特性:分身
    shove: (e, now) => { fx.push({ k: 'react', t0: now, x: e.x, y: e.y, em: '💨' }); },      // 被推離道路
    lvcombo: e => { once('lc:' + e.n, '🌟 奇效組合:' + e.n + ',傷害多兩成!', 3000); },
    wreck: (e, now) => { fx.push({ k: 'react', t0: now, x: e.x, y: e.y, em: '💔' }); SND.soft(); once('wreck', '塔被打壞了!那塊地可以重新蓋', 2800); },
    jazz: (e, now) => { fx.push({ k: 'react', t0: now, x: e.x, y: e.y - 10, em: '🎷×3' }); }      // 爵士即興
  };
  function events(now) {
    W.ev.forEach(e => {
      if (e.log) logDot(true);      // 記進特殊事件燈了:📜 亮紅點
      if (e.k === 'shot' || e.k === 'zap' || e.k === 'pulse') { const o = e.k === 'shot' && (e.tid ? W.towers.find(t => t.id === e.tid) : e.hid && W.heroes.find(h => h.id === e.hid)), el = o && (o.lk ? o.lk.els[0] : o.hk && o.hk.B.el); fx.push(Object.assign({ t0: now }, e, el && GD.ELEM[el] ? { c2: GD.ELEM[el].c } : null)); }      // 被賦魔:多一條那個元素的顏色
      else if (e.k === 'react') { fx.push({ k: 'react', t0: now, x: e.x, y: e.y, em: GD.REACT[e.r].em }); SND.pop(); const R = GD.REACT[e.r]; if (!reactCard(e.r)) once('r:' + e.r, R.em + ' ' + R.n + '!' + R.d, 3000); }
      else if (e.k === 'spawn') { pestCard(e.id); if (e.boss) { toast('👑 ' + e.n + '來了!', 3200); say(e.n + '來了!'); } }
      else if (e.k === 'grow') growCard();
      else if (e.k === 'cap') { const P = W.PD[e.id]; fx.push({ k: 'cap', t0: now, x: e.x, y: e.y, em: P.em, box: e.cls === 'insect' ? '🫙' : '🥅', g: e.mini ? 0 : Math.round(P.td.reward * W.mod.gold) }); SND.eel(); }
      else if (e.k === 'leak') { perfMiss(); fx.push({ k: 'leak', t0: now }); SND.soft(); if (e.blocked) toast(e.blocked === 2 ? '家的護盾擋住了!' : '再生護盾擋住了一次!'); else once('leak', '害蟲碰到家門,少一顆心!'); }
      else if (e.k === 'tired') { const h = W.heroes.find(h => h.id === e.id); once('t:' + e.id, heroName(h) + '累了,回家休息一下再回來'); }
      else if (e.k === 'broken') { SND.soft(); once('broken', (e.ok === 'cage' ? '籠子' : '網子') + '被打壞了' + (e.n ? ',關著的害蟲跑出來了' : '') + '!點它可以修', 2800); }
      else if (e.k === 'magic' || e.k === 'ult') fx.push({ k: 'pulse', t0: now, x: e.x, y: e.y, r: Math.max(e.r || 0, 40), el: e.k });
      else if (e.k === 'tele') fx.push({ k: 'tele', t0: now, x: e.x, y: e.y, x2: e.x2, y2: e.y2 });
      else if (e.k === 'heal') fx.push({ k: 'heal', t0: now, x: e.x, y: e.y, r: e.r, hs: e.hs.map(o => { const q = W.heroes.find(h => h.id === o.id); return q && { x: q.x, y: q.y - 56, n: o.n }; }).filter(Boolean) });
      else if (e.k === 'rxGold') { fx.push({ k: 'react', t0: now, x: e.x + 24, y: e.y - 16, em: '+🏅' + e.n }); once('rxg', '理化派:每一種反應第一次發生,多拿 🏅' + e.n, 2600); }
      else if (e.k === 'policy') fx.push({ k: 'pulse', t0: now, x: e.x, y: e.y, r: 120, el: 'policy' });
      else if (e.k === 'wave') { const A = GD.atk(L); if (A.length > 1 && e.i === A[A.length - 1]) toast('最後一波攻勢!', 1600); else if (W.night) toast('🌙 天黑了!', 1600); }
      else if (GD_EVFX[e.k]) GD_EVFX[e.k](e, now);
    });
    W.ev.length = 0;
  }

  /* ---------- 輸贏 ---------- */
  function lose() {
    phase = 'lost'; fails++; SND.soft(); closePanel(); sel = null; aim = null;
    const xp = gdXP(false);
    const o = overlay('家園的心用完了', gdRow(zh(GD_CHEER[(fails - 1) % GD_CHEER.length]), 'font-size:24px') + gdRow('🔑 ' + zh('過關提示:' + L.key), 'font-size:22px;background:#fff7d6') +
      (fails >= 3 ? gdRow(zh('還是很難的話,按右上角的 💡 提示看看。'), 'font-size:20px;background:#e8f6ff') : '') +
      (L.combo ? gdRow('✨ ' + zh('這一關有奇效:' + L.combo.map(gdComboTxt).join(';') + '。' + (L.combo.some(c => c.t.every(t => LO.towers.includes(t))) ? '還要記得指揮英雄喔!' : '這次帶的塔還沒湊成,按「🧳 換隊伍」換換看。')), 'font-size:20px;background:#f3ecff')
        : gdRow(zh('換別的流派、塔或英雄試試看,按「🧳 換隊伍」。'), 'font-size:20px')) + (xp.length ? gdRow('🦸 ' + zh(xp.join(';')), 'font-size:19px') : ''), () => { if (!stopped) mk(); }, '↺ 再試一次');
    o.querySelector('.pf').prepend(btn('🧳 換隊伍', 0, 0, () => { o.remove(); if (!stopped) prep(); }));
    if (W.log.length) o.querySelector('.pf').prepend(btn(gdTI('📜'), 0, 0, () => logList(false), '', 70));      // 回頭看這一關發生的特殊事件
  }
  function win() {
    phase = 'won'; closePanel(); sel = null;
    const J = GD.judge(W, LO.team.length), C = W.capBy, tot = W.cap.insect + W.cap.other, xp = gdXP(true);
    const t2 = W.slowed ? '害蟲沒有調到 1 倍以下' : '家的心剩一半以上', t3 = J.hit3 ? '小挑戰:' + GD.star3txt(J.hit3) : '做到「⭐ 說明」裡任何一個小挑戰';
    const res = { sc: W.hearts / W.maxHearts, ok: [J.n >= 1, J.n >= 2], rules: ['守住家園,過關'].concat(J.ok3 && !J.ok2 ? [t3, t2] : [t2, t3]) };
    const body = gdRow(zh('捉到 ' + tot + ' 隻害蟲,都交給大人送走了:昆蟲 ' + W.cap.insect + ' 隻、其他動物 ' + W.cap.other + ' 隻。'), 'font-size:24px;background:#fff7d6') +
      Object.keys(C).map(id => { const P = W.PD[id]; return gdRow(gdTP(P) + ' ' + zh(P.n + ' ' + C[id] + ' 隻:' + P.td.grp)); }).join('') +
      gdRow(zh('觸發反應 ' + W.reactN + ' 次 · 家的心還有 ' + W.hearts + ' 顆')) + xp.map(t => gdRow('🦸 ' + zh(t), 'font-size:20px;background:#e8f6ff')).join('');
    say('守住家園了!');
    overlay('守住家園了!', body, () => { if (!stopped) done(res); }, '看星星 ▶');
  }

  /* ---------- 畫面 ---------- */
  const gk = g.getTransform().a; GD_SPR.clear();      // 每次進遊戲重做小圖
  const label = (t, x, y, sz) => {
    const px = Math.ceil(sz), m = /([\d.]+)\)$/.exec(g.fillStyle), c = gdSprite(t, px, gk, m ? Math.round(m[1] * 20) / 20 : 1);      // 填色半透明時,表情符號也會跟著變淡;取整成 20 級,小圖才不會一直增加
    if (!c) { g.font = sz + 'px sans-serif'; g.fillText(t, x, y); return; }
    const r = sz / px / gk, w = c.width * r, h = c.height * r; g.drawImage(c, Math.round((x - w / 2) * gk) / gk, Math.round((y - h / 2) * gk) / gk, w, h);      // 對齊畫布像素,才不會糊
  };
  const ring = (x, y, r, fill, stroke, lw = 3, dash) => { g.beginPath(); g.arc(x, y, r, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { if (dash) g.setLineDash(dash); g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); g.setLineDash([]); } };
  const barAt = (x, y, f, w = 38) => { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - w / 2, y, w, 6); g.fillStyle = f > .5 ? '#5bd45b' : f > .25 ? '#ffc23d' : '#ff5a4a'; g.fillRect(x - w / 2, y, w * Math.max(0, f), 6); };
  /** 畫一張圖,長邊 sz;還沒載好就用 Emoji */
  const art = (p, em, x, y, sz, flip) => {
    const c = gdArtSpr(p, sz, gk, flip); if (!c) { label(em, x, y, sz * .78); return; }
    const r = sz / (Math.ceil(sz / 2) * 2) / gk, w = c.width * r, h = c.height * r; g.drawImage(c, Math.round((x - w / 2) * gk) / gk, Math.round((y - h / 2) * gk) / gk, w, h);
  };
  /** 花園鰻:從沙洞探出頭;洞心在 (x, y),u = 大小;n:0 沙洞、1 鰻 */
  const eel = (k, x, y, u, n) => { const p = gdEelSpr(eelIm[k], u, gk), c = p && p[n], B = GD_EELB; if (c) g.drawImage(c, x - (B.x - B.l) * u, y - (B.y - B.t) * u, c.width / gk, c.height / gk); else if (n && !p) miniEel(g, x, y + 80 * u, 250 * u, k); };
  const tow = (D, x, y, sz) => art(gdTowerP(gdKeyOf(D)), D.em, x, y, sz);
  /** 圖示:有畫的換成圖,後面的字(秒數、+數字)照樣用字;沒畫的整個用字 */
  const icoRe = new RegExp('(' + Object.keys(GD_ICO).sort((a, b) => b.length - a.length).join('|') + ')', 'u');
  const pic = (t, x, y, sz) => {
    if (GD_ICO[t]) { art(gdIcoP(t), t, x, y, sz * 1.16); return; }
    const L = String(t).split(icoRe).filter(Boolean); if (L.length < 2) { label(t, x, y, sz); return; }
    g.font = sz + 'px sans-serif'; const W = L.map(q => (GD_ICO[q] ? sz * 1.15 : g.measureText(q).width)); let u = x - W.reduce((a, b) => a + b, 0) / 2; L.forEach((q, i) => { if (GD_ICO[q]) art(gdIcoP(q), q, u + W[i] / 2, y, sz * 1.1); else label(q, u + W[i] / 2, y, sz); u += W[i]; });
  };
  const marks = {}, mark = (id, x, y) => { const m = marks[id] = marks[id] || gdMark(id).map((v, i) => (i ? v : new Path2D(v))); g.save(); g.translate(x, y); g.scale(.62, .62); g.fillStyle = m[1]; g.fill(m[0]); g.strokeStyle = '#6a3a1e'; g.lineWidth = 2.6; g.lineJoin = 'round'; g.stroke(m[0]); g.restore(); };
  const faceM = new WeakMap(), leftward = p => { const o = faceM.get(p); if (!o) { faceM.set(p, { x: p.x, l: false }); return false; } if (Math.abs(p.x - o.x) > 1.5) { o.l = p.x < o.x; o.x = p.x; } return o.l; };      // 害蟲的圖頭朝右;往左走就翻面(被吹退一小段也算)
  function draw(now) {
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if (bgNew && now - bgT > 200) { bgNew = false; bgT = now; gdScene(bgG, L.map, M); }
    g.drawImage(bg, 0, 0, BW, BH);
    W.zones.forEach(z => { const c = GD_ZONE[z.k] || (GD.ZONE[z.k] || {}).c, im = c && gdArt('zones/' + z.k); if (!im) { ring(z.x, z.y, z.r, c); return; } const r = z.r * 1.14; g.globalAlpha = .72; g.drawImage(im, z.x - r, z.y - r, r * 2, r * 2); g.globalAlpha = 1; });      // 圖四周有一點空白,所以放大 1.14 倍,邊緣剛好在範圍上
    if (W.night) { g.fillStyle = 'rgba(20,30,90,.34)'; g.fillRect(0, 0, BW, BH); W.towers.filter(t => t.k === 'light').forEach(t => ring(t.x, t.y, t.stat.rng, 'rgba(255,245,160,.18)')); }
    // 範圍一直淡淡畫出來:塔(流派色)、英雄攻擊(白)、英雄不用瞄準的招式(虛線,好了比較亮);要蓋塔的地方、選中的塔更清楚
    W.towers.forEach(t => { if (t.stat.rng && t !== selTower) { g.globalAlpha = .6; ring(t.x, t.y, t.stat.rng * (t.rk || 1), null, GD_SCR[t.D.sc], 2); } });      // t.rk:科技樹這一格的範圍倍數
    W.heroes.forEach(h => {
      if (h.rest > 0) return; const cy = h.y - 8 + (h.D.fly ? -18 : 0);
      g.globalAlpha = .6; ring(h.x, cy, h.D.rng, null, '#ffffff', 1.5);
      [['mag', GD.magReady(h), '#2fb4e8'], ['ult', h.en >= 100, '#ff9f1a']].forEach(([k, ok, c]) => { const r = GD.skillR(h, k); if (r && !(k === 'mag' ? h.D.mag : h.D.ult).aim) { g.globalAlpha = ok ? .9 : .3; ring(h.x, cy, r, null, c, 2.5, [8, 7]); } });
    });
    g.globalAlpha = 1;
    if (selPt && !pv) { const E = GD.CELL, x = Math.floor(selPt[0] / E) * E, y = Math.floor(selPt[1] / E) * E; if (GD.canBuild(W, ...selPt)) { rr(g, x + 2, y + 2, E - 4, E - 4, 7); g.fillStyle = 'rgba(255,255,255,.6)'; g.fill(); g.strokeStyle = '#ffb300'; g.lineWidth = 4; g.stroke(); } else ring(selPt[0], selPt[1], 26, 'rgba(255,255,255,.45)', '#ffb300', 3, [6, 6]); }
    if (selTower && selTower.stat.rng) ring(selTower.x, selTower.y, selTower.stat.rng * (selTower.rk || 1), placing ? 'rgba(255,220,0,.16)' : 'rgba(255,255,255,.14)', placing ? '#ffd400' : 'rgba(255,255,255,.8)', placing ? 4 : 2);
    if (W.t < W.boostT) W.towers.filter(t => t.stat.power).forEach(t => ring(t.x, t.y, 34, 'rgba(255,230,0,.35)'));      // 全力供電
    // 戰術領域:虛線圈 + 圖示;充能中變淡、外圈照時間補滿
    W.fields.forEach(f => {
      const F = f.F, full = F.cd * (1 - (W.tk.fieldCd || 0)); g.save(); g.globalAlpha = f.st === 'cd' ? .5 : 1; ring(f.x, f.y, F.r, f.st === 'ready' ? 'rgba(255,255,255,.12)' : null, f.st === 'on' ? '#ff9f1a' : '#fff', 2, [5, 6]); ring(f.x, f.y, 19, 'rgba(255,248,222,.82)', '#8a5a34', 2); art('icons/f_' + gdFieldK(F), F.em, f.x, f.y, 31); g.restore();
      if (f.st === 'cd') { g.beginPath(); g.arc(f.x, f.y, 20, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, 1 - f.t / full)); g.strokeStyle = '#ffd400'; g.lineWidth = 4; g.stroke(); }
    });
    // 塔和塔的連線:好的彩色、互相抵消的灰色
    (W.links || []).forEach(l => { const bad = l.B.dmg < 1, e = GD.ELEM[l.B.el]; g.save(); g.globalAlpha = .75; g.strokeStyle = bad ? '#8a8a8a' : e ? e.c : '#ffd400'; g.lineWidth = 4; g.setLineDash(bad ? [3, 7] : [10, 6]); g.lineDashOffset = bad ? 0 : -(now / 40) % 16; line(g, [[l.a.x, l.a.y], [l.b.x, l.b.y]]); g.stroke(); g.restore(); });
    // 路上的籠子、網子
    W.objs.forEach(o => {
      if (o.wall) { eel('a', o.x, o.y + 6, .14, 0); eel('a', o.x, o.y + 6, .14, 1); if (o.shock) pic('⚡', o.x + 14, o.y - 22, 14); if (o.hp < o.max) barAt(o.x, o.y - 30, o.hp / o.max, 30); return; }      // 整片花園冒出來的花園鰻
      g.save(); if (o.rest > 0) g.globalAlpha = .4; ring(o.x, o.y, 19, 'rgba(255,248,222,.82)', '#8a5a34', 2);
      pic(o.k === 'cage' ? '🧺' : o.shock ? '⚡' : '🥅', o.x, o.y, 30); g.restore();
      if (o.rest > 0) pic('🔧', o.x + 16, o.y - 16, 16); else if (o.hp < o.max) barAt(o.x, o.y - 26, o.hp / o.max, 30);
    });
    (W.bugs || []).forEach(b => { g.save(); if (b.pz > 0) g.globalAlpha = .4; pic('🐞', b.x, b.y - 4, 20); g.restore(); });      // 天敵棲地養的小天敵
    W.heroes.forEach(h => { if (GD_EEL[h.id]) { g.save(); if (h.rest > 0) g.globalAlpha = .45; eel(GD_EEL[h.id], h.x, h.y + 4, .21, 0); g.restore(); } });      // 鰻的沙洞:在塔下面,不會擋到塔
    // 塔
    W.towers.forEach(t => {
      if (t.cloneT > W.t) { g.save(); g.globalAlpha = .55; ring(t.x + 40, t.y - 14, 21, GD_SC[t.D.sc], '#8a5a34', 2); tow(t.D, t.x + 40, t.y - 14, 34); g.restore(); }      // 分身術:旁邊半透明的分身
      const [hx, hy] = t.fp ? [t.fp[2] * GD.CELL / 2 - 2, t.fp[3] * GD.CELL / 2 - 2] : [27, 27], box = (m, fill, stroke, lw) => { rr(g, t.x - hx - m, t.y - hy - m, 2 * (hx + m), 2 * (hy + m), 10); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };      // 塔身 = 佔的格子
      box(0, t.pause > 0 ? '#bbb' : GD_SC[t.D.sc], '#8a5a34', 2); box(-3, null, 'rgba(255,252,238,.75)', 2); tow(t.D, t.x, t.y - 4, Math.min(2 * hx, 2 * hy) > 50 ? 80 : hx === hy ? 41 : 50);      // 4 格、1 格、2 格
      { const w = t.D.pol ? 25 : t.lv <= 3 ? t.lv * 11 + 5 : 27; g.fillStyle = 'rgba(255,250,232,.9)'; rr(g, t.x + (t.D.pol ? hx - 11 : 0) - w / 2, t.y + hy - 15, w, 14, 6); g.fill(); }      // 等級、次數的淺色底,壓在圖上才看得清楚
      if (!t.D.pol) { if (t.lv <= 3) for (let i = 0; i < t.lv; i++) pic('⭐', t.x - (t.lv - 1) * 5.5 + i * 11, t.y + hy - 8, 10); else { g.fillStyle = '#7a4a10'; pic('⭐' + t.lv, t.x, t.y + hy - 8, 12); } }      // 超過 3 級寫數字,星星才不會壓到隔壁的塔
      if (t.D.pol) { g.fillStyle = '#7a4a10'; pic('×' + t.uses, t.x + hx - 10, t.y + hy - 9, 15); }      // 政策還能發布幾次
      if (t.parts) box(1, null, '#ff7ab8', 3);      // 合體塔:粉紅外框
      if (t.hpM && t.hp < t.hpM) barAt(t.x, t.y - hy - 3, t.hp / t.hpM, Math.min(2 * hx, 50));      // 塔受傷了
      if (t.stat.power && !GD.powered(W, t)) pic('🔌', t.x - hx + 6, t.y - hy + 6, 16);
      if (t.p1 && !t.parts) (t.specPath || []).forEach((id, i) => mark(id, t.x + hx - 4, t.y - hy + 4 + i * 11));      // 進化過:右上角往下排,一級一個記號(形狀 = 選哪一種)
      if (t.pause > 0) pic(W.t < (t.tiredT || 0) ? '💦' : '⚠️', t.x + hx - 6, t.y - hy + 6, 16);      // 💦 累了停一下(GD.tire)
      const SK = GD.skillOf(W, t); if (SK && W.t >= (t.skT || 0)) { box(2, null, '#ffd400', 3); pic(SK.em, t.x - hx + 6, t.y + hy - 8, 15); }      // 點選技能好了:金框+圖示
    });
    if (pv && (pv.x || pv.y)) {      // 蓋塔、搬家的預覽框:綠色可以蓋,紅色壓到別的塔或超出虛線
      const q = GD.ghost(W, pv.D, pv.x, pv.y, rot, pv.t ? [pv.t] : []), [c, r, w, h] = q.fp, E = GD.CELL; if (q.ok && pv.D.rng) ring(q.x, q.y, pv.D.rng, 'rgba(255,255,255,.12)', 'rgba(255,255,255,.8)', 2, [8, 8]);
      rr(g, c * E + 1, r * E + 1, w * E - 2, h * E - 2, 9); g.fillStyle = q.ok ? 'rgba(60,200,80,.45)' : 'rgba(235,60,50,.45)'; g.fill(); g.strokeStyle = q.ok ? '#1f9e3a' : '#d0261c'; g.lineWidth = 4; g.stroke(); g.save(); g.globalAlpha = .8; tow(pv.D, q.x, q.y, Math.min(w, h) > 1 ? 78 : w === h ? 40 : 50); g.restore(); g.fillStyle = q.ok ? '#0d6b22' : '#9c140c'; pic(q.ok ? '✔' : '✖', q.x + w * E / 2 - 10, q.y - h * E / 2 + 11, 16);
    }
    // 英雄
    W.heroes.forEach(h => {
      const k = GD_EEL[h.id], fy = h.D.fly ? -18 : 0, cy = h.y - 8 + fy, top = k ? 16 : 0;      // top:鰻比較高,血條和休息秒數往上移
      g.save(); if (h.rest > 0) g.globalAlpha = .45;
      if (h === sel) ring(h.x, cy, 34, 'rgba(255,220,0,.25)', '#ffd400', 4);
      if (h.inv > 0) ring(h.x, h.y - 4, 30, 'rgba(225,195,140,.6)');      // 縮在沙洞裡
      if (h.rest <= 0 && h.en >= 100) ring(h.x, cy, 31, 'rgba(255,190,0,.28)');
      if (k) eel(k, h.x, h.y + 4, .21, 1); else art('heroes/' + h.id, GD_HERO_EM[h.id] || '⭐', h.x, cy, 58);
      g.restore();
      if (h.rest <= 0 && h.en > 0) { g.beginPath(); g.arc(h.x, cy, 36, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * h.en / 100); g.strokeStyle = '#ffb300'; g.lineWidth = 4; g.stroke(); }      // 大絕招能量
      if (h.rest > 0) pic(h.off ? '🏖️' : '💤' + Math.ceil(h.rest), h.x, h.y - 46 - top, 18); else if (h.hp < h.D.hp) barAt(h.x, cy - 38 - top, h.hp / h.D.hp);
      if (GD.magReady(h)) pic('✨', h.x + 28, cy - 24, 16);      // 魔法可以放了
    });
    // 害蟲
    W.pests.forEach(p => {
      const s = p.st, B = GD.BOSS[p.P.td.boss], sz = (p.P.td.cls === 'insect' ? 30 : 36) * (B ? B.size : 1 + (p.grow - 1) * .5) * (p.mini ? .7 : 1), bob = s.dance > 0 ? Math.sin(now / 90) * 6 : 0, y = p.y - 6 + bob;
      if (s.weak > 0) ring(p.x, y, sz * .55, 'rgba(120,200,60,.35)');
      art('pests/' + p.P.id, p.P.em, p.x, y, sz * 1.32, leftward(p));
      if (B) pic('👑', p.x, y - sz * .5 - 2, p.P.td.boss > 1 ? 30 : 22);      // 小王、大王
      if (p.afx) pic(GD.TRAIT[p.afx].em, p.x - sz * .55, y - sz * .3, 16);      // 這一波的害蟲特性
      if (p.trap) pic('🧺', p.x, y + 6, 26);      // 關在籠子裡
      if (p.off) pic('💨', p.x - sz * .6, y + sz * .3, 15);      // 被推離道路,正在走回來
      if (p.grow > 1.15) pic('💪', p.x + sz * .55, y + sz * .3, 16);      // 長大了
      if (s.frozen > 0) { g.fillStyle = 'rgba(170,225,255,.55)'; rr(g, p.x - sz * .62, y - sz * .62, sz * 1.24, sz * 1.24, 8); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); }
      if (B || p.hp < p.max) barAt(p.x, y - sz * .5 - (B ? 24 : 12), p.hp / p.max, B ? 40 + 20 * p.P.td.boss : 34);
      const ic = [...new Set((p.burnT > 0 || s.burn > 0 ? ['🔥'] : p.oilT > 0 ? ['🛢️'] : []).concat(p.mkT > W.t ? ['📡'] : []).concat(p.flop > 0 ? ['😵'] : W.t - p.dzT < 3 ? ['💫'] : []).concat(GD_ST.filter(([k]) => s[k] > 0).map(a => a[1])).concat(s.acid > 0 ? ['🧪'] : []).concat(s.root > 0 ? ['🌿'] : []))].slice(0, 3);      // 燃燒、沾油(油塔)排最前面
      ic.forEach((e, i) => pic(e, p.x - (ic.length - 1) * 9 + i * 18, y - sz * .5 - (B ? 38 : 26), 15));
    });
    // 特效
    fx = fx.filter(f => {
      const t = now - f.t0, D = { shot: 140, zap: 220, pulse: 600, react: 1300, cap: 1100, leak: 600, heal: 1200, tele: 700, aim: 1000, pierce: 260, fan: 260, link: 900 }[f.k]; if (!(t <= D)) return false;
      const a = 1 - t / D;
      if (f.k === 'shot') { g.globalAlpha = a; g.strokeStyle = GD_EL[f.el] || '#fff'; g.lineWidth = 4; line(g, [[f.x, f.y], [f.x2, f.y2]]); g.stroke(); ring(f.x2, f.y2, 6, GD_EL[f.el] || '#fff'); if (f.c2) { g.strokeStyle = f.c2; g.lineWidth = 2; g.setLineDash([6, 5]); line(g, [[f.x, f.y], [f.x2, f.y2]]); g.stroke(); g.setLineDash([]); ring(f.x2, f.y2, 9, null, f.c2, 3); } g.globalAlpha = 1; }
      else if (f.k === 'pierce') { g.globalAlpha = a; g.strokeStyle = GD_EL[f.el] || '#fff'; g.lineWidth = 6; g.lineCap = 'round'; line(g, f.pts); g.stroke(); g.globalAlpha = 1; }
      else if (f.k === 'fan') { g.globalAlpha = a * .5; g.fillStyle = GD_EL[f.el] || '#fff'; g.beginPath(); g.moveTo(f.x, f.y); g.arc(f.x, f.y, 120 * (1 - a * .5), f.a - .611, f.a + .611); g.closePath(); g.fill(); g.globalAlpha = 1; }
      else if (f.k === 'link') { g.globalAlpha = a; g.strokeStyle = '#ffe14a'; g.lineWidth = 7 * a + 2; line(g, [[f.x, f.y], [f.x2, f.y2]]); g.stroke(); pic(f.em || '✨', (f.x + f.x2) / 2, (f.y + f.y2) / 2 - 14 - t / 40, 26); g.globalAlpha = 1; }
      else if (f.k === 'zap') { g.globalAlpha = a; g.strokeStyle = '#ffe14a'; g.lineWidth = 3; const mx = (f.x + f.x2) / 2 + (Math.sin(f.t0) * 12), my = (f.y + f.y2) / 2 + (Math.cos(f.t0) * 12); line(g, [[f.x, f.y], [mx, my], [f.x2, f.y2]]); g.stroke(); g.globalAlpha = 1; }
      else if (f.k === 'pulse') { const em = { music: '🎵', policy: '📜', magic: '✨', ult: '💥', oil: '🛢️', bird: '🐦', rock: '🎸', zrx: '🌀', field: '🪤' }[f.el]; g.globalAlpha = a * .8; ring(f.x, f.y, f.r * (t / D), null, GD_EL[f.el] || '#ffd400', 3); if (em) pic(em, f.x + 20, f.y - 30 - t / 20, 20); g.globalAlpha = 1; }
      else if (f.k === 'react') { g.globalAlpha = Math.min(1, a * 2); pic(f.em, f.x, f.y - 30 - t / 30, 30); g.globalAlpha = 1; }
      else if (f.k === 'cap') {      // 捕蟲盒(昆蟲)或網子(其他動物)罩住,縮小飄到家門口的大人那裡
        const [hx, hy] = M.home, u = Math.max(0, (t - 380) / 720), x = f.x + (hx - 4 - f.x) * u, y = f.y + (hy + 50 - f.y) * u, sc = 1 - u * .7;
        pic(f.box, x, y - (t < 380 ? 30 * (1 - t / 380) : 0), 34 * sc);
        if (f.g && t < 900) { g.globalAlpha = a; pic('+🏅' + f.g, f.x, f.y - 34 - t / 25, 18); g.globalAlpha = 1; }
      }
      else if (f.k === 'aim') {      // 自動戰鬥選的地方:光圈從外面收到招式的範圍(綠色 = 補血、黃色 = 攻擊)
        const c = f.heal ? '#1fae55' : '#ff9f1a', r = f.r * (1 + .6 * Math.max(0, 1 - t / 250)); g.globalAlpha = Math.min(1, a * 2);
        ring(f.x, f.y, r, f.heal ? 'rgba(90,220,120,.18)' : 'rgba(255,220,0,.2)', '#fff', 7); ring(f.x, f.y, r, null, c, 4, [10, 7]); pic(f.heal ? '💚' : '🎯', f.x, f.y, 26); g.globalAlpha = 1;
      }
      else if (f.k === 'leak') { ring(M.home[0], M.home[1] - 10, 50 + t / 10, 'rgba(255,80,80,' + (a * .4) + ')'); }
      else if (f.k === 'tele') { g.globalAlpha = a; ring(f.x, f.y, 10 + 18 * (1 - a), null, '#9b6bff', 3, [5, 4]); ring(f.x2, f.y2, 28 * (1 - a) + 6, 'rgba(155,107,255,.25)', '#9b6bff', 3); g.globalAlpha = 1; }      // 傳送門:這裡消失、後面冒出來
      else if (f.k === 'heal') {      // 醫療魔法:綠色圈擴到範圍那麼大,補到的英雄頭上冒 +數字
        g.globalAlpha = a * .8; ring(f.x, f.y - 8, f.r * Math.min(1, t / 400), 'rgba(90,220,120,.15)', '#3ccf6e', 3);
        g.globalAlpha = Math.min(1, a * 1.6); g.fillStyle = '#16904a'; f.hs.forEach(o => { if (o.n > 0) pic('+' + o.n, o.x, o.y - t / 30, 24); }); g.globalAlpha = 1;
      }
      return true;
    });
    if (aim && aim.down) ring(aim.x, aim.y, Math.max(GD.skillR(aim.h, aim.kind), 24), 'rgba(255,220,0,.2)', '#ffd400', 3, [8, 6]);      // 瞄準中:範圍圈跟著手指
    if (paused) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, BW, BH); pic('⏸', BW / 2, BH / 2, 90); }
  }

  /* ---------- 主迴圈(固定步長 1/60 秒) ---------- */
  function tick(now) {
    if (window.__gd.auto) { GD.bot(W, window.__gd.auto, window.__gd.spec); GD.botBrk(W, window.__gd.auto, window.__gd.spec); }      // 冒煙測試用:自動建塔、按下一波攻勢
    const my = (aim && aim.h) || sel; if (my) my.hold = W.t + GD.AUTO.hold;      // 玩家正在指揮的英雄,自動戰鬥先不搶
    const b = W.brk; GD.step(W); events(now); if (W.lost) lose(); else if (W.won) win(); else if (W.brk !== b) ui();      // 攻勢打完:馬上出「要調整嗎?」
  }
  const loop = now => {
    if (phase === 'play' && !paused) {
      acc += Math.min(50, now - last);
      while (acc >= 1000 / 60 && phase === 'play' && !FRZ.on) { acc -= 1000 / 60; tick(now); }      // 知識卡打開:這一格剩下的步數也停
    }
    last = now; if (now - uiT > 250) { uiT = now; ui(); }
    draw(now); if (!stopped) raf = vRAF(loop);
  };
  window.__gd = { evo: gdEvo, evoBook: gdEvoBook, towerPanel, fieldPanel, fieldInfo, buildPanel, closePanel, get pv() { return pv; }, get W() { return W; }, get L() { return L; }, get phase() { return phase; }, techTree, corePick, cardPick, hideTable, get chiliPaid() { return chiliPaid; }, auto: null, spec: null, setSpd, mk, starHelp, prep, LO,
    loadout: o => { Object.assign(LO, o); if (prepO) { prepO.remove(); prepO = null; } mk(); },      // 冒煙測試:跳過出發畫面,直接用指定的流派、塔、英雄
    run: n => { for (let i = 0; i < n && phase === 'play' && !FRZ.on; i++) tick(vnow()); } };      // run:冒煙測試直接推進 n 步(無頭瀏覽器很少有畫面影格)
  mk(); prep(); last = vnow(); raf = vRAF(loop);
  say(L.t);
  return {
    stop() { stopped = true; vCAF(raf); offArt.forEach(f => f()); if (prepO) prepO.remove(); },
    hint() { say(L.hint); toast(L.hint, 4200); }
  };
};
GAMES.guardH = (play, done, loc, Ls) => GAMES.guard(play, done, loc, (Ls && Ls.length ? Ls : [{}]).map(l => Object.assign({ hard: 1 }, l)));      // 困難模式:同一個畫面,關卡換成 GD.LVH
if (typeof GD.applyEditorOverride === 'function') GD.applyEditorOverride();
