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
  space: k => GD.FP_K[k] || 1,      // 佔地的成本:佔 4 格的要多一成戰力才划算、1 格的可以少半成(和 GD.FP_K 同一張表,改一邊兩邊都變)
  zone: { puddle: .1, mist: .15, frost: .22, hot: .32, glue: .32, poison: .42, mud: .28, smoke: .3, grav: .45, hole: .6, bhole: .7, crush: .7 }
};
const gbRef = L => GD.BAL.base * GD.gk(L), gbG = L => GD.BAL.g[L >= 9 ? 9 : L >= 6 ? 6 : L >= 3 ? 3 : 1];
/** 蓋到第 L 級總共花多少(path 每 3 級一個節點的 cm 算進去;沒有流派、科技加成) */
GD.cumCost = (D, k, path, L) => { let c = 0; for (let l = 1; l <= L; l++) { const N = l % 3 === 0 && ((GD.SPEC[k] || {})[path[l / 3 - 1]]); c += Math.round(GD.lvCost(D, l) * ((N && N.cm) || 1)); } return c; };
const gbRefCum = L => GD.cumCost({ cost: GD.BAL.cost }, '', [], L);
/** 戰力明細:{ cp, dps 每秒傷害(已算打得到幾隻), sup 控制支援折算, panel 面板每秒傷害, sh, Q } */
GD.cpOf = (k, path = [], L = 1, D = GD.TOWERS[k]) => {
  const Q = GD.tstat({ D, k, lv: L, specPath: path }, null), B = GD.BAL, ref = gbRef(L), rate = Math.max(.1, Q.rate), sh = Q.sh || [1, 0, 0];
  const T = Q.pulse ? 1 + Q.rng / 75 : (Q.aoe ? 1 + Q.aoe / 60 : 1) * (1 + (Q.tg - 1) * .65) + Q.chain * .4 + (Q.pierce ? (1 - Math.pow(.85, Q.pierce)) * 2.8 : 0) + Q.fan * .45;
  let fD = 1, sup = 0; const F = Q.fxv;
  Object.entries(F).forEach(([f, v]) => {
    const X = GD.FXB[f]; if (!X) return; const n = typeof v === 'number' ? (X.inv ? X.def / v : v / (typeof X.def === 'number' ? X.def : 1)) : 1;
    if (f === 'nova') fD += v / 100 * rate / 6 * 3.2 / T; else if (['crit', 'exec', 'burst', 'vsBig', 'pure', 'ramp', 'vuln', 'startle'].includes(f) && !D.idle && Q.dmg > 0) fD += X.val * n; else sup += X.val * n;
  });
  Object.values(Q.vs).forEach(v => { fD += (v - 1) * .2; });
  const panel = Q.dmg / rate, dps = panel * T * Math.sqrt(Q.rng / 110) * (Q.air ? 1 : .92) * (1 + sh[2] * (1 / B.pure - 1)) * fD;
  if (B.sup[k]) sup += B.sup[k] * Math.sqrt(Q.dur) * (1 + .6 * (gbG(L) - 1));      // 幫別的塔的塔:別的塔進化變強,它的幫忙也跟著值錢
  else sup += (B.el[Q.el] || 0) * Math.sqrt(Q.dur) * (D.pulse || Q.aoe > 0 || Q.tg > 1 || Q.pierce ? 1.15 : 1);
  sup += (Q.el2 ? (B.el[Q.el2] || .15) * .6 : 0) + (Q.push / 24) * .2;
  if (Q.zone) sup += (B.zone[Q.zone[0]] || .25) * Math.sqrt(Q.zone[1] / 50); if (Q.aura) sup += (1 - Q.aura) * 2.2;
  if (Q.buff) sup += (Q.buff.to ? .5 : 1.4) * ((Q.buff.am || 0) + (Q.buff.dm || 0)); if (Q.tp) sup += Q.tp[0] * Q.tp[1] / 400; if (Q.place) sup += Q.place[0] === 'cage' ? .3 + Q.place[1] / 400 + Q.place[2] * .12 - Q.place[3] * .02 : .3 + Math.sqrt(Q.place[1]) / 40 + (Q.place[2] ? .1 : 0);
  if (Q.power) sup -= .08; if (B.sup[k]) sup *= Math.pow(Q.rng / D.rng / (1 + (Math.min(L, 6) - 1) * .08), .5);
  return { cp: (dps + sup * ref) * 10, dps, sup: sup * ref, panel, sh, Q };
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
  const schools = Object.keys(GD.SCHOOLS).map(sc => { const T = towers.filter(t => t.sc === sc), N = T.flatMap(t => t.nodes); return { sc, n: T.length, idx: N.reduce((a, x) => a + x.idx, 0) / (N.length || 1), base: T.reduce((a, t) => a + t.base[0].idx, 0) / (T.length || 1), els: [...new Set(T.flatMap(t => t.els))].filter(e => E.includes(e)), roles: T.reduce((o, t) => { t.roles.forEach(r => { o[r] = (o[r] || 0) + 1; }); return o; }, {}) }; });
  const heroes = Object.keys(GD.HEROES).map(id => ({ id, cp: GD.heroCP(id), n: Object.keys(I).filter(q => q.startsWith('th:') && q.endsWith('+' + id)).length, good: Object.entries(I).filter(([q, v]) => q.startsWith('th:') && q.endsWith('+' + id) && !/dmg\s*[*×]\s*0/.test(v.bonus || '')).length }));
  const merges = Object.entries(GD.MERGE || {}).map(([key, M]) => { const c = M.from.reduce((a, [k, ids]) => { const id = (ids || [])[0], p = id ? GD.pathsTo(k, id)[0] : []; return a + GD.cumCost(GD.TOWERS[k], k, p, 6); }, M.fee); return { key, cum: c, idx: GD.cpIdx(key, [], 6, M.D, c), cp: GD.cpOf(key, [], 6, M.D).cp }; });
  const X = GD.ELEM_X; return { towers, schools, heroes, merges, P: GD.sumBal(GD.P_COUNTER, GD.PTYPES, GD.PARMORS), M: GD.sumBal(GD.M_COUNTER, GD.MTYPES, GD.MARMORS), E: GD.sumBal(X, E, E), paths: GD.pathSum(towers), bad: towers.flatMap(t => t.nodes.filter(n => n.max > GD.BAL.hi || n.min < GD.BAL.lo).map(n => ({ k: t.k, id: n.id, idx: n.far, p: n.paths.find(q => q.i === n.far).p, sug: n.sug }))) };
};
