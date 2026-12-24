'use strict';
/* ===== 守護家園 平衡計算(只給編輯器、試看板、測試用;遊戲不載入) =====
   戰力(CP)= 對一般害蟲的每秒傷害 ×(打得到幾隻、範圍、真實傷害…)+ 控制、支援、地上區域折算成的傷害。
   性價比 = 戰力 ÷ 同一級、花同樣多錢的標準塔該有的戰力:1 = 剛好;超過 1.15 太強(紅)、低於 .85 太弱(藍)。
   控制和支援的折算值是估計的(GD.BAL.el、sup、zone,和積木的 val),改規則時要一起改。 */
GD.BAL = {
  base: 8.2, hi: 1.15, lo: .85, pure: .7,      // base 60 元標準塔第 1 級的每秒傷害;sup 自己不打的塔(幫別人的那種)的折算值;pure 真實傷害的面板只能有純傷的七成
  cost: [60, 70, 90], g: { 1: 1, 3: 1.5, 6: 2.2, 9: 3.2 },      // g 每次進化後,標準塔比沒進化多幾倍
  el: { water: .12, cold: .42, heat: .32, elec: .3, wind: .15, earth: .18, plant: .22, sonic: .15, holy: .15, mag: .25, sticky: .62, light: .32, dark: .45, poison: .65, weak: .2, acid: .3, natural: .3, grav: .25, rock: .5, scare: .52, phero: .3, psy: .25 },
  sup: { music: 1, sleep: 1, blues: 1, monitor: .88, habitat: .94, oil: .88 },
  spt: { music: .5, blues: .5, monitor: 1, habitat: 1 },      // sup 裡有幾成是「幫別人」(支援);其他是控場
  space: k => GD.FP_K[k] || 1,      // 佔地的成本:佔 4 格的要多一成戰力才划算、1 格的可以少半成(和 GD.FP_K 同一張表,改一邊兩邊都變)
  zone: { puddle: .1, mist: .15, frost: .22, hot: .32, glue: .32, poison: .42, mud: .28, smoke: .3, grav: .45, hole: .6, bhole: .7, crush: .7 }
};
const gbRef = L => GD.BAL.base * GD.gk(L), gbG = L => GD.BAL.g[L >= 9 ? 9 : L >= 6 ? 6 : L >= 3 ? 3 : 1];
/** 蓋到第 L 級總共花多少(path 每 3 級一個節點的 cm 算進去;沒有流派、科技加成) */
GD.cumCost = (D, k, path, L) => { let c = 0; for (let l = 1; l <= L; l++) { const N = l % 3 === 0 && ((GD.SPEC[k] || {})[path[l / 3 - 1]]); c += Math.round(GD.lvCost(D, l) * ((N && N.cm) || 1)); } return c; };
const gbRefCum = L => GD.cumCost({ cost: GD.BAL.cost }, '', [], L);
/** 戰力明細:{ cp, dps 每秒傷害(已算打得到幾隻), sup 控制支援折算(spt 其中的支援,其他是控場), panel 面板每秒傷害, sh, Q } */
GD.cpOf = (k, path = [], L = 1, D = GD.TOWERS[k]) => {
  const Q = GD.tstat({ D, k, lv: L, specPath: path }, null), B = GD.BAL, ref = gbRef(L), rate = Math.max(.1, Q.rate), sh = Q.sh || [1, 0, 0];
  const T = Q.pulse ? 1 + Q.rng / 75 : (Q.aoe ? 1 + Q.aoe / 60 : 1) * (1 + (Q.tg - 1) * .65) + Q.chain * .4 + (Q.pierce ? (1 - Math.pow(.85, Q.pierce)) * 2.8 : 0) + Q.fan * .45;
  let fD = 1, sup = 0, spt = 0; const F = Q.fxv;
  Object.entries(F).forEach(([f, v]) => {
    const X = GD.FXB[f]; if (!X) return; const n = typeof v === 'number' ? (X.inv ? X.def / v : v / (typeof X.def === 'number' ? X.def : 1)) : 1;
    if (f === 'nova') fD += v / 100 * rate / 6 * 3.2 / T; else if (['crit', 'exec', 'burst', 'vsBig', 'pure', 'ramp', 'vuln', 'startle'].includes(f) && !D.idle && Q.dmg > 0) fD += X.val * n; else { sup += X.val * n; if (X.cat === 'sup' || (X.cat === 'own' && /範圍裡的(塔|英雄)/.test(X.d))) spt += X.val * n; }
  });
  Object.values(Q.vs).forEach(v => { fD += (v - 1) * .2; });
  const panel = Q.dmg / rate, dps = panel * T * Math.sqrt(Q.rng / 110) * (Q.air ? 1 : .92) * (1 + sh[2] * (1 / B.pure - 1)) * fD;
  if (B.sup[k]) { const v = B.sup[k] * Math.sqrt(Q.dur) * (1 + .6 * (gbG(L) - 1)); sup += v; spt += v * (B.spt[k] || 0); }      // 幫別的塔的塔:別的塔進化變強,它的幫忙也跟著值錢
  else sup += (B.el[Q.el] || 0) * Math.sqrt(Q.dur) * (D.pulse || Q.aoe > 0 || Q.tg > 1 || Q.pierce ? 1.15 : 1);
  sup += (Q.el2 ? (B.el[Q.el2] || .15) * .6 : 0) + (Q.push / 24) * .2;
  if (Q.zone) sup += (B.zone[Q.zone[0]] || .25) * Math.sqrt(Q.zone[1] / 50); if (Q.aura) sup += (1 - Q.aura) * 2.2;
  if (Q.buff) { const v = (Q.buff.to ? .5 : 1.4) * ((Q.buff.am || 0) + (Q.buff.dm || 0)); sup += v; spt += v; } if (Q.tp) sup += Q.tp[0] * Q.tp[1] / 400; if (Q.place) sup += Q.place[0] === 'cage' ? .3 + Q.place[1] / 400 + Q.place[2] * .12 - Q.place[3] * .02 : .3 + Math.sqrt(Q.place[1]) / 40 + (Q.place[2] ? .1 : 0);
  if (Q.power) sup -= .08; if (B.sup[k]) { const v = Math.pow(Q.rng / D.rng / (1 + (Math.min(L, 6) - 1) * .08), .5); sup *= v; spt *= v; }
  return { cp: (dps + sup * ref) * 10, dps, sup: sup * ref, spt: spt * ref, panel, sh, Q };
};
/** 性價比(1 = 剛好),佔地也算成本;cum 可以另外給(合體塔:兩座加起來) */
GD.cpIdx = (k, path, L, D = GD.TOWERS[k], cum = 0) => GD.cpOf(k, path, L, D).cp / 10 / (gbRef(L) * gbG(L)) / ((cum || GD.cumCost(D, k, path, L)) / gbRefCum(L)) / GD.BAL.space(GD.cells(D));
/** 每一格的戰力(空間性價比):同一塊地能擠出多少戰力,只給人看,不算進 ±15% */
GD.cellCP = (k, L = 1, D = GD.TOWERS[k]) => GD.cpOf(k, [], L, D).cp / GD.cells(D);
/** 走到節點 id 的每一條路:[[1A, 2A, 3A], …] */
GD.pathsTo = (k, id) => { const N = GD.SPEC[k][id]; if (GD.specTierLv(k, id) <= 3) return [[id]]; const R = GD.specReqs(k, id); return (N.reqMode === 'all' ? R.slice(0, 1) : R).filter(r => GD.SPEC[k][r]).flatMap(r => GD.pathsTo(k, r).map(p => p.concat(id))); };
/** 一個節點:每條路的性價比 paths、平均 idx、最低、最高、離 1 最遠的那條 far、這一級的價錢、累計花費(最少、最多)、傷害倍率建議區間(讓每條路都在 0.88~1.12) */
GD.nodeBal = (k, id) => {
  const L = GD.specTierLv(k, id), D = GD.TOWERS[k], N = GD.SPEC[k][id], P = GD.pathsTo(k, id); if (!P.length) return null;
  const R = P.map(p => ({ p, i: GD.cpIdx(k, p, L), c: GD.cpOf(k, p, L), cum: GD.cumCost(D, k, p, L) })), avg = R.reduce((a, r) => a + r.i, 0) / R.length, dm = N.dm || 1, c0 = R[0].c, f = c0.dps / (c0.dps + c0.sup);      // f 傷害佔戰力幾成
  const want = x => Math.max(.1, Math.round((dm * (1 + (x / avg - 1) / Math.max(.15, f))) * 100) / 100);
  const min = Math.min(...R.map(r => r.i)), max = Math.max(...R.map(r => r.i)), t = max / min > 1.12 / .88 ? [.97, 1.03].map(x => x * avg * 2 / (min + max)) : [.88 * avg / min, 1.12 * avg / max];
  return { id, L, idx: avg, min, max, far: max - 1 > 1 - min ? max : min, paths: R.map(r => ({ p: r.p, i: r.i, cum: r.cum })), cp: R.reduce((a, r) => a + r.c.cp, 0) / R.length, cost: Math.round(GD.lvCost(D, L) * (N.cm || 1)), cum: Math.min(...R.map(r => r.cum)), cumMax: Math.max(...R.map(r => r.cum)), dps: c0.panel, sh: c0.sh, f, sug: t.map(want), sugCm: [avg / t[1], avg / t[0]].map(x => Math.round((N.cm || 1) * x * 100) / 100) };
};
GD.light = i => i > GD.BAL.hi ? 'hot' : i < GD.BAL.lo ? 'cold' : i > 1.1 || i < .9 ? 'mid' : 'ok';
/** 塔的定位標籤 */
GD.roles = k => { const D = GD.TOWERS[k], F = GD.fxList(D.fx).map(a => a[0]), o = []; if (D.pol) return ['政策']; const dmg = D.dmg.some(d => d > 0); if (dmg && GD.cpOf(k, [], 1).dps >= 4) o.push('輸出'); if (['cold', 'elec', 'sticky', 'light', 'dark', 'music', 'sleep', 'grav', 'blues', 'scare', 'mag', 'plant', 'earth', 'wind'].includes(D.el)) o.push('控場'); if (F.some(f => /^heal|haste|power|imbue|rally/.test(f)) || ['music', 'habitat', 'rock', 'blues', 'monitor', 'oil'].includes(k)) o.push('支援'); if (F.some(f => /heal/.test(f)) || k === 'blues') o.push('治療'); if (D.aoe || D.pulse) o.push('群攻'); else if (dmg) o.push('單體'); o.push(D.air === false ? '對地' : '對空'); return o; };
/* ---------- 流派的六維輪廓(雷達圖、說明文字、gd_bal 都只讀 GD.schoolAxes) ---------- */
/** 六軸:n 名稱、max 刻度滿分(固定,不拿四派的最大值當分母)、f 顯示的字、d 怎麼算的 */
GD.AXES = [
  { k: 'n', n: '塔數', max: 30, f: v => v + ' 座', d: '普通第 18 關的除害獎勵三分之一拿來蓋塔,能蓋幾座(座位有限的照上限)' },
  { k: 'one', n: '單塔強度', max: 10, f: v => v.toFixed(1) + ' 倍', d: '同一關的獎勵全部花在這些塔上,平均一座等於幾座第 1 級的標準塔' },
  { k: 'els', n: '元素', max: 8, f: v => v + ' 種', d: '這一派第 1 級的塔有幾種元素(進化加的不算)' },
  { k: 'out', n: '輸出', max: 1, f: v => v.toFixed(2), d: '第 6 級各路線的傷害 ÷ 花一樣多錢的標準塔,乘上流派規則(反應效果每多一倍,算多五成)' },
  { k: 'ctl', n: '控場', max: 1, f: v => v.toFixed(2), d: '第 6 級各路線的減速、停住、破防、地上區域(同樣的比法),乘上流派規則;每多一個機關名額、一種政策加 .05' },
  { k: 'spt', n: '支援', max: .5, f: v => v.toFixed(2), d: '第 6 級各路線幫別的塔、英雄的部分;英雄名額比 3 位多的,每多一位加 .05' }
];
/** 算輪廓時的假設(自動玩家打普通第 12、18、30 關量到的平均):near 旁邊有幾座塔、swap 幾成的攻擊換了元素、st 防治派打的害蟲身上幾種狀態、ph 理化派場上有幾座理化派的塔;rx 反應效果多一倍算多幾成輸出(估計);lv 用第幾關的獎勵(從 0 數) */
GD.AX_AS = { near: 8, swap: .65, st: 4, ph: 12, rx: .5, lv: 17 };
/** 花 g 🏅 的標準塔等於幾座第 1 級(兩級之間照比例) */
GD.refPower = g => { const P = L => GD.gk(L) * gbG(L); let L = 1; while (L < GD.MAXLV && gbRefCum(L + 1) <= g) L++; if (L >= GD.MAXLV) return P(L); const a = gbRefCum(L), b = gbRefCum(L + 1); return P(L) + (P(L + 1) - P(L)) * Math.max(0, g - a) / (b - a); };
/** 流派 sc 的六軸原始值 { n, one, els, out, ctl, spt };mod 可以換成別的規則來比較 */
GD.schoolAxes = (sc, mod = GD.SCHOOLS[sc].mod) => {
  const m = Object.assign({}, GD.MOD0, mod), A = GD.AX_AS, B = GD.BAL, T = GD.TOWER_KEYS.filter(k => GD.TOWERS[k].sc === sc && !GD.TOWERS[k].pol), L = GD.LV[A.lv], avg = a => a.reduce((x, y) => x + y, 0) / (a.length || 1);
  const td = id => PESTS.find(p => p.id === id).td, inc = L.gold + L.waves.reduce((a, w) => a + w.g.reduce((b, g) => b + g[1] * (g[5] ? GD.BOSS[g[5]].reward : td(g[0]).reward), 0), 0) * L.rw * m.gold;
  const n = Math.min(m.seats || 99, Math.floor(inc / 3 / (avg(T.map(k => GD.TOWERS[k].cost[0])) * m.cost * m.build))), fk = GD.focusK(m, n), K = m.base * fk * GD.herdK(m, Math.min(n - 1, A.near)) * (1 + m.swap * A.swap) * GD.stackK(m, A.st) * GD.overK(m, Math.min(n, A.ph)) * (1 + (m.rx - 1) * A.rx);
  const P = T.flatMap(k => Object.keys(GD.SPEC[k] || {}).filter(id => GD.specTierLv(k, id) === 6).flatMap(id => GD.pathsTo(k, id)).map(p => { const c = GD.cpOf(k, p, 6), q = gbRef(6) * gbG(6) * GD.cumCost(GD.TOWERS[k], k, p, 6) / gbRefCum(6) * B.space(GD.cells(GD.TOWERS[k])); return [c.dps / q, (c.sup - c.spt) / q, c.spt / q]; }));
  return { n, one: GD.refPower(inc / n / m.cost / ((m.build + m.up) / 2)) * K, els: new Set(T.flatMap(k => GD.TOWERS[k].tags)).size, out: avg(P.map(p => p[0])) * K, ctl: avg(P.map(p => p[1])) * m.ctrl * fk + (m.field + (GD.SCHOOLS[sc].pol || []).length) * .05, spt: avg(P.map(p => p[2])) + Math.max(0, GD.SCHOOLS[sc].heroes - 3) * .05 };
};
/** 克制表的總和:每一列、每一行平均應該是 1(沒有最強、沒有沒用) */
GD.sumBal = (T, rows, cols) => ({ rows: rows.map(r => [r, cols.reduce((a, c) => a + (T[r] && T[r][c] != null ? T[r][c] : 1), 0) / cols.length]), cols: cols.map(c => [c, rows.reduce((a, r) => a + (T[r] && T[r][c] != null ? T[r][c] : 1), 0) / rows.length]) });
/** 英雄戰力:攻擊 + 耐打 + 魔法 + 大絕招(後兩個是估計的折算值) */
GD.HERO_U = { eelA: 34, eelB: 36, mochi: 33, biscuit: 24, dot: 22 };
GD.heroCP = id => { const H = GD.HEROES[id], n = GD.custom(H) ? (H.pAtk || 0) + (H.mAtk || 0) + (H.tAtk || 0) : H.dmg, dps = n / Math.max(.1, H.rate) * Math.sqrt(H.rng / 70) * (1 + Object.values(H.vs || {}).reduce((a, v) => a + (v - 1) * .25, 0)) * (H.fly ? 1.1 : 1); return Math.round(dps * 3 + H.hp * .2 + (GD.HERO_U[id] || 25) * 20 / ((H.mag && H.mag.cd) || 20)); };
/** 單條路線的總結:n 幾條、min、max、bad 超出 ±15% 幾條 */
GD.pathSum = towers => { const a = towers.flatMap(t => t.nodes.flatMap(n => n.paths.map(p => p.i))); return { n: a.length, min: Math.min(...a), max: Math.max(...a), bad: a.filter(i => i > GD.BAL.hi || i < GD.BAL.lo).length }; };
/** 全部的診斷(編輯器儀表板、試看板共用) */
GD.balance = () => {
  const E = Object.keys(GD.ELEM), I = GD.INTERACTIONS || {}, towers = GD.TOWER_KEYS.filter(k => !GD.TOWERS[k].pol).map(k => {
    const D = GD.TOWERS[k], nodes = Object.keys(GD.SPEC[k] || {}).map(id => GD.nodeBal(k, id)).filter(Boolean), els = new Set((D.tags || []).concat(...Object.values(GD.SPEC[k] || {}).map(N => N.tags || [])));
    return { k, sc: D.sc, cells: GD.cells(D), cellCP: GD.cellCP(k), base: [1, 2, 3].map(L => ({ L, idx: L < 3 ? GD.cpIdx(k, [], L) : null, cp: GD.cpOf(k, [], L).cp, cum: GD.cumCost(D, k, [], L) })), nodes, els: [...els], roles: GD.roles(k), sh: GD.cpOf(k, [], 1).sh, dmg: D.dmg.some(d => d > 0),
      tt: Object.keys(I).filter(q => q.startsWith('tt:') && q.slice(3).split('+').includes(k)).length };
  });
  const schools = Object.keys(GD.SCHOOLS).map(sc => { const T = towers.filter(t => t.sc === sc), N = T.flatMap(t => t.nodes); return { sc, ax: GD.schoolAxes(sc), n: T.length, idx: N.reduce((a, x) => a + x.idx, 0) / (N.length || 1), base: T.reduce((a, t) => a + t.base[0].idx, 0) / (T.length || 1), els: [...new Set(T.flatMap(t => t.els))].filter(e => E.includes(e)), roles: T.reduce((o, t) => { t.roles.forEach(r => { o[r] = (o[r] || 0) + 1; }); return o; }, {}) }; });
  const heroes = Object.keys(GD.HEROES).map(id => ({ id, cp: GD.heroCP(id), n: Object.keys(I).filter(q => q.startsWith('th:') && q.endsWith('+' + id)).length, good: Object.entries(I).filter(([q, v]) => q.startsWith('th:') && q.endsWith('+' + id) && !/dmg\s*[*×]\s*0/.test(v.bonus || '')).length }));
  const merges = Object.entries(GD.MERGE || {}).map(([key, M]) => { const c = M.from.reduce((a, [k, ids]) => { const id = (ids || [])[0], p = id ? GD.pathsTo(k, id)[0] : []; return a + GD.cumCost(GD.TOWERS[k], k, p, 6); }, M.fee); return { key, cum: c, idx: GD.cpIdx(key, [], 6, M.D, c), cp: GD.cpOf(key, [], 6, M.D).cp }; });
  const X = GD.ELEM_X; return { towers, schools, heroes, merges, P: GD.sumBal(GD.P_COUNTER, GD.PTYPES, GD.PARMORS), M: GD.sumBal(GD.M_COUNTER, GD.MTYPES, GD.MARMORS), E: GD.sumBal(X, E, E), paths: GD.pathSum(towers), bad: towers.flatMap(t => t.nodes.filter(n => n.max > GD.BAL.hi || n.min < GD.BAL.lo).map(n => ({ k: t.k, id: n.id, idx: n.far, p: n.paths.find(q => q.i === n.far).p, sug: n.sug }))) };
};
