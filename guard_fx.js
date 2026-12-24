'use strict';
/* ===== 守護家園 機制積木、賦魔、合體、戰術領域(沒有畫面,node 也能跑) =====
   塔、進化、英雄、天賦的 fx 欄位寫的是「積木」:GD.FXB 裡每一塊都有中文名、單位、說明,和真的會動的程式。
   編輯器(tools/guard_editor.html)的下拉和按鈕、描述的關鍵字偵測、平衡計算(guard_bal.js)、試看板都讀這張表。
   資料(哪座塔有哪些積木、賦魔和合體配方、領域種類)在 guard_content.js;這個檔只放規則。
   順序:guard.js → guard_trait.js → guard_tech.js → 這個檔 → guard_content.js。 */

/* ---------- 地上區域 ----------
 * 每種:n 名稱、c 顏色、tick 每格做什麼、dps 每秒傷害(跟著放的塔的等級長大;戰術領域照 z.lv)。 */
const gfPw = z => GD.gk(z.by && z.by.lv ? z.by.lv : z.lv || 1);
const gfDps = (n, el) => (W, p, z, dt) => { p.hp -= n * gfPw(z) * dt * GD.elemMul([el], p.P.td.tags) * ((p.P.td.traits || []).includes('shell') && el !== 'fire' ? .7 : 1); p.hitT = W.t; };
const gfSt = (p, k, v) => { p.st[k] = Math.max(p.st[k], v); };
Object.assign(GD.ZONE, {
  puddle: { n: '水窪', c: 'rgba(80,160,255,.38)', tick: (W, p) => gfSt(p, 'wet', .5) },
  cool: { n: '過冷水池', c: 'rgba(120,215,255,.45)', tick: (W, p) => { if (!p.st.frozen) gfSt(p, 'cold', .5); } },
  fire: { n: '火海', c: 'rgba(255,95,20,.42)', dps: 4, tick: (W, p, z, dt) => { gfSt(p, 'heat', .5); gfSt(p, 'burn', .5); gfDps(4, 'fire')(W, p, z, dt); } },
  spark: { n: '感電區', c: 'rgba(255,230,60,.42)', dps: 3, tick: (W, p, z, dt) => { gfSt(p, 'shock', .5); gfDps(3, 'elec')(W, p, z, dt); GD.cc(W, p, 'stun', .35, 2); } },
  icespike: { n: '冰錐陣', c: 'rgba(190,240,255,.6)', dps: 4, tick: (W, p, z, dt) => { if (!p.st.frozen) gfSt(p, 'cold', .5); gfDps(4, 'ice')(W, p, z, dt); } },
  vine: { n: '藤蔓', c: 'rgba(80,150,50,.4)', tick: (W, p) => { gdSlow(p, .25, .4); GD.cc(W, p, 'root', .8, 4); } },
  swamp: { n: '毒沼', c: 'rgba(120,140,30,.45)', dps: 3, tick: (W, p, z, dt) => { gfSt(p, 'weak', .5); gfSt(p, 'acid', .5); gdSlow(p, .2, .4); gfDps(3, 'poison')(W, p, z, dt); } },
  mud: { n: '泥地', c: 'rgba(130,90,50,.45)', tick: (W, p) => gdSlow(p, .4, .4) },
  clay: { n: '硬土', c: 'rgba(190,110,60,.5)', tick: (W, p) => { GD.cc(W, p, 'stun', .8, 3); gfSt(p, 'brkP', .5); p.st.brkPv = Math.max(p.st.brkPv, 2); } },
  moss: { n: '螢光苔', c: 'rgba(190,255,120,.4)', air: true, tick: (W, p) => { p.st.vulnV = Math.max(p.st.vuln > 0 ? p.st.vulnV : 0, .15); gfSt(p, 'vuln', .3); } },
  halo: { n: '聖光圈', c: 'rgba(150,255,190,.38)', air: true, tick: (W, p) => { gfSt(p, 'brkM', .5); p.st.brkMv = Math.max(p.st.brkMv, 3); } },
  bell: { n: '鈴聲圈', c: 'rgba(255,170,220,.35)', air: true, tick: (W, p) => gfSt(p, 'fear', .5) }
});
/** 水流:把地上的火、熱、毒霧沖掉(負面的連鎖:自己人的火海也會熄) */
GD.wash = (W, x, y, r, p) => {
  const n = W.zones.filter(z => ['fire', 'hot'].includes(z.k) && Math.hypot(z.x - x, z.y - y) < r + z.r); if (!n.length) return 0;
  n.forEach(z => { z.t = 0; }); gdReact(W, 'douse', x, y, p || null, null); return n.length;
};
/** 區域 + 元素 → 變成別的區域(塔、英雄打到站在裡面的害蟲就會變):[變成什麼, 幾秒, 對我們是好 1 還是壞 -1] */
GD.ZRX = {
  oil: { heat: ['fire', 5, 1] }, puddle: { elec: ['spark', 5, 1], cold: ['frost', 5, 1], heat: ['fog', 4, 1] },
  cool: { cold: ['icespike', 5, 1], elec: ['spark', 4, 1], heat: ['fog', 4, 1] }, vine: { poison: ['swamp', 5, 1], acid: ['swamp', 5, 1], heat: ['fire', 4, 1] },
  mud: { heat: ['clay', 5, 1], cold: ['frost', 5, 1] }, frost: { heat: ['puddle', 4, -1] }, fire: { oil: ['fire', 7, 1] },
  swamp: { heat: ['fire', 5, 1], holy: ['moss', 4, -1] }, moss: { elec: ['spark', 4, 1] }, icespike: { heat: ['puddle', 4, -1] }
};
GD.ON.el.push((W, p, el) => {
  if (!el || W._zrx) return;
  for (const z of W.zones) {
    const R = GD.ZRX[z.k] && GD.ZRX[z.k][el]; if (!R || z.rxd || Math.hypot(p.x - z.x, p.y - z.y) >= z.r) continue;
    const n0 = (GD.ZONE[z.k] || {}).n || '區域', nm = (GD.ZONE[R[0]] || { n: '霧' }).n; z.k = R[0]; z.t = Math.max(z.t, R[1]); z.rxd = 1; z.fl = 0;
    GD.ev(W, { k: 'zrx', x: z.x, y: z.y, r: z.r, z: R[0], n: nm, log: { n: nm, em: '🌀', what: n0 + '變成' + nm, why: '地上的' + n0 + '碰到' + (GD.ELEM[GD.EL2E[el]] || { n: '別的元素' }).n } });
    return;
  }
});

/* ---------- 機制積木 ---------- */
/** 控制(停住、凍住、纏住):同一隻 cd 秒內只吃一次;大隻的時間變短(GD.mass) */
GD.cc = (W, p, k, sec, cd) => {
  if (p.P.td.plant && k !== 'frozen') return false; if (k === 'root' && gdFly(p)) return false;
  const T = p.ccT = p.ccT || {}; if (W.t < (T[k] || 0)) return false;
  T[k] = W.t + cd; if (k === 'frozen') { p.st.wet = 0; p.st.frzPre = GD.FRZ.pre; } p.st[k] = Math.max(p.st[k], sec * W.mod.ctrl * GD.mass(p)); return true;
};
const gfRg = t => t.stat.rng * (t.rk || 1);
const gfIn = (W, t, air) => W.pests.filter(p => gdOk(t.stat, p, W, t) && (air || !gdFly(p)) && Math.hypot(p.x - t.x, p.y - t.y) <= gfRg(t));
const gfBy = (W, p, r, n) => gdNear(W, p, r).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).slice(0, n);
const gfBrk = (s, k, pct, sec = 3) => { const v = pct / 6; s[k + 'v'] = s[k] > 0 ? Math.max(s[k + 'v'], v) : v; s[k] = Math.max(s[k], sec); };      // 6% ≈ 1 點防禦
const gfEv = (W, k, x, y, r, el) => W.ev.push({ k: 'pulse', x, y, r, el });
const gfZone = k => (W, p, v, src) => { if (gdFly(p) && k !== 'halo') return; const z = gdZone(W, k, p.x, p.y, 45, v); if (!z.by || (src && src.lv > (z.by.lv || 0))) z.by = src; };
/** 塔每 cd 秒做一次(範圍裡要有害蟲);W.t 從蓋好開始算 */
const gfEvery = (cd, fn) => (W, t, v) => { const T = t.fxT = t.fxT || {}, k = fn; if (T.has === undefined) { T.has = 1; T.m = new Map(); } if (!T.m.has(k)) T.m.set(k, W.t + cd * .5); if (W.t < T.m.get(k)) return; if (fn(W, t, v) !== false) T.m.set(k, W.t + cd); };
/**
 * 積木表。每塊:n 名稱、em 圖示、cat 分類(GD.FXC)、u 單位、def 預設值、d 說明({v} 換成數值)、kw 描述裡的關鍵字(編輯器自動建議用)、
 *   val 價值(平衡計算:數值是 def 時,等於同級塔力氣的幾成)、hit(W, p, v, src, dmg) 打到害蟲時、tick(W, t, v) 塔每格、shot(W, t, v) 塔打了一次以後、cap(W, p, v, t) 捉到時;
 *   rule 規則寫在別的檔(guard.js、guard_tech.js),這裡只有說明;hero 1 = 英雄的天賦專用。
 */
GD.FXC = { st: '💧 狀態', brk: '🛡️ 破防', mv: '🌀 位移', atk: '⚔️ 打擊', zone: '🟢 地面領域', sup: '💚 支援、賦魔', own: '⭐ 塔的專屬', hero: '🦸 英雄專屬' };
GD.FXB = {
  // 狀態
  wet: { n: '附加潮濕', em: '💦', cat: 'st', u: '隻', def: 2, val: .12, d: '打到的害蟲和旁邊 {v} 隻變濕', kw: /變濕|弄濕|潮濕|淋濕|濕透/, hit: (W, p, v) => [p, ...gfBy(W, p, 70, v)].forEach(q => { if (!q.st.frozen && !q.st.heat) gfSt(q, 'wet', 3); }) },
  chill: { n: '附加寒冷', em: '❄️', cat: 'st', u: '隻', def: 2, val: .16, d: '打到的害蟲和旁邊 {v} 隻變冷、走得慢', kw: /變冷|寒冷|冷到|降溫|冰涼/, hit: (W, p, v) => [p, ...gfBy(W, p, 70, v)].forEach(q => { if (!q.st.frozen) gfSt(q, 'cold', 2); }) },
  ignite: { n: '點燃', em: '🔥', cat: 'st', u: '隻', def: 2, val: .2, d: '打到的害蟲和旁邊 {v} 隻變熱,一直沒力氣', kw: /點燃|變熱|發熱|燙|燒到旁邊/, hit: (W, p, v) => [p, ...gfBy(W, p, 70, v)].forEach(q => { if (!q.st.frozen && !q.st.wet) gfSt(q, 'heat', 3); }) },
  toxic: { n: '附加中毒', em: '🧪', cat: 'st', u: '隻', def: 2, val: .18, d: '打到的害蟲和旁邊 {v} 隻中毒,慢慢沒力氣', kw: /中毒|毒到|沒力氣|虛弱/, hit: (W, p, v) => [p, ...gfBy(W, p, 70, v)].forEach(q => gfSt(q, 'weak', 3)) },
  numb: { n: '麻痺', em: '⚡', cat: 'st', u: '秒', def: .8, val: .22, d: '打到的害蟲麻 {v} 秒(同一隻 4 秒一次)', kw: /麻痺|麻一下|電麻|停住|動不了/, hit: (W, p, v) => { GD.cc(W, p, 'stun', v, 4); } },
  ice: { n: '冰封', em: '🧊', cat: 'st', u: '秒', def: 1, val: .28, d: '打到的害蟲凍住 {v} 秒(同一隻 6 秒一次)', kw: /冰封|凍住|結冰|急凍|冷凍/, hit: (W, p, v) => { GD.cc(W, p, 'frozen', v, 6); } },
  root: { n: '纏住', em: '🌿', cat: 'st', u: '秒', def: 1, val: .24, d: '纏住地上害蟲的腳 {v} 秒(同一隻 5 秒一次)', kw: /纏住|綁住|抓住腳|藤蔓|樹根/, hit: (W, p, v) => { GD.cc(W, p, 'root', v, 5); } },
  slow: { n: '減速', em: '🐌', cat: 'st', u: '%', def: 30, val: .16, d: '打到的害蟲走慢 {v}%,2 秒', kw: /減速|變慢|走得慢|緩速|慢下來/, hit: (W, p, v) => gdSlow(p, Math.min(.8, v / 100), 2) },
  slip: { n: '打滑', em: '🧼', cat: 'st', u: '秒', def: .6, val: .2, d: '地上的害蟲滑倒,往回滑 {v} 秒(同一隻 5 秒一次)', kw: /打滑|滑倒|滑一跤|站不穩/, hit: (W, p, v) => { if (!gdFly(p)) GD.cc(W, p, 'slip', v, 5); } },
  dazed: { n: '迷路', em: '❓', cat: 'st', u: '秒', def: 1, val: .22, d: '打到的害蟲迷路 {v} 秒(同一隻 5 秒一次)', kw: /迷路|轉昏|頭昏|搞混|分不清/, hit: (W, p, v) => { GD.cc(W, p, 'lost', v, 5); } },
  spook: { n: '嚇一跳', em: '😱', cat: 'st', u: '秒', def: 2, val: .12, d: '打到的害蟲害怕 {v} 秒:走得慢、魔防變低', kw: /嚇|害怕|驚嚇/, hit: (W, p, v) => { if (!p.P.td.plant) gfSt(p, 'fear', v); } },
  // 破防
  breakP: { n: '破甲', em: '🔨', cat: 'brk', u: '%', def: 18, val: .16, d: '打到的害蟲物防變低:受到的物理傷害約多 {v}%,3 秒', kw: /軟化|降防|破甲|硬殼裂|外殼變軟|敲破/, hit: (W, p, v) => gfBrk(p.st, 'brkP', v) },
  burnP: { n: '燃燒破甲', em: '🔥', cat: 'brk', u: '%', def: 18, val: .24, d: '燒 3 秒,殼被烤軟:受到的物理傷害約多 {v}%', kw: /燒軟|烤軟|燃燒|燒起來/, hit: (W, p, v) => { if (!p.st.frozen) gfSt(p, 'burn', 3); gfBrk(p.st, 'brkP', v); } },
  acidP: { n: '酸液溶殼', em: '🧫', cat: 'brk', u: '%', def: 18, val: .24, d: '酸把硬殼慢慢溶掉 4 秒:受到的物理傷害約多 {v}%', kw: /酸|腐蝕|溶掉|生鏽/, hit: (W, p, v) => { gfSt(p, 'acid', 4); gfBrk(p.st, 'brkP', v, 4); } },
  breakM: { n: '降魔防', em: '🔮', cat: 'brk', u: '%', def: 18, val: .16, d: '打到的害蟲魔防變低:受到的魔法傷害約多 {v}%,3 秒', kw: /魔防|魔抗|擋不住魔法/, hit: (W, p, v) => gfBrk(p.st, 'brkM', v) },
  shockM: { n: '感電降魔防', em: '🔋', cat: 'brk', u: '%', def: 18, val: .22, d: '感電 3 秒:受到的魔法傷害約多 {v}%', kw: /感電|電流留在|帶電/, hit: (W, p, v) => { gfSt(p, 'shock', 3); gfBrk(p.st, 'brkM', v); } },
  vuln: { n: '找到弱點', em: '🎯', cat: 'brk', u: '%', def: 15, val: .24, d: '打到的害蟲受到的傷害都多 {v}%,3 秒', kw: /弱點|更痛|受傷更重|看穿/, hit: (W, p, v) => { const s = p.st; s.vulnV = Math.max(s.vuln > 0 ? s.vulnV : 0, Math.min(.35, v / 100)); s.vuln = Math.max(s.vuln, 3); } },
  // 位移
  back: { n: '沿路擊退', em: '🌀', cat: 'mv', u: '像素', def: 24, val: .2, d: '沿著路把害蟲推回去 {v} 像素(同一隻 2 秒一次)', kw: /擊退|推回|沖回|吹回|往回推|後退/, hit: (W, p, v) => { GD.back(W, p, v); } },
  shove: { n: '推離道路', em: '💨', cat: 'mv', u: '像素', def: 36, val: .26, d: '把害蟲推離道路 {v} 像素,牠要自己走回來(同一隻 2 秒一次)', kw: /推離|吹到路外|撞飛|彈開|推出去/, hit: (W, p, v, src) => { const o = src && src.x != null ? src : p; if (GD.shove(W, p, p.x - o.x || 1, p.y - o.y, v)) W.ev.push({ k: 'shove', x: p.x, y: p.y }); } },
  gather: { n: '拉成一堆', em: '🧲', cat: 'mv', u: '像素', def: 30, val: .16, d: '把旁邊的害蟲往後拉到一起,最多 {v} 像素(2 秒一次)', kw: /牽引|聚|拉到一起|吸過來|集中/, hit: (W, p, v) => { const qs = gdNear(W, p, 90, q => q.ri === p.ri && q.d > p.d); qs.forEach(q => GD.back(W, q, Math.min(v, q.d - p.d))); } },
  surge: { n: '大浪', em: '🌊', cat: 'mv', u: '像素', def: 50, val: .3, d: '每 7 秒一道大浪:範圍裡地上的害蟲沿路退 {v} 像素、變濕;地上的火會被沖熄', kw: /大浪|海嘯|洪水|洪峰|潮水/, tick: gfEvery(7, (W, t, v) => { const ps = gfIn(W, t); if (!ps.length) return false; ps.forEach(p => { GD.back(W, p, v); if (!p.st.frozen) { p.st.heat = 0; gfSt(p, 'wet', 3); } }); GD.wash(W, t.x, t.y, gfRg(t)); gfEv(W, 0, t.x, t.y, gfRg(t), 'water'); }) },
  // 打擊
  crit: { n: '重擊', em: '💥', cat: 'atk', u: '下', def: 4, val: .3, inv: 1, d: '每第 {v} 下打 2.5 倍', kw: /重擊|暴擊|每第.*下|特別用力/, tick: (W, t, v) => { if ((t.shN || 0) % Math.round(v) === Math.round(v) - 1) t.dm *= 2.5; } },
  exec: { n: '直接捉走', em: '🥅', cat: 'atk', u: '%', def: 12, val: .16, d: '力氣剩 {v}% 以下的害蟲直接捉走(大隻的不行)', kw: /直接捉走|一網打盡|收走/, hit: (W, p, v) => { if (!GD.big(p) && p.hp > 0 && p.hp <= p.max * v / 100) p.hp = 0; } },
  burst: { n: '濺傷', em: '✴️', cat: 'atk', u: '隻', def: 2, val: .5, d: '濺到旁邊 {v} 隻,每隻受四成傷害', kw: /濺|爆開|碎片|炸開|散開/, hit: (W, p, v, src, dmg) => { if (dmg > 0) gfBy(W, p, 60, v).forEach(q => gdHit(W, q, dmg * .4, null, { D: src.D, stat: src.ax || (src.stat && src.stat.sh) ? { sh: (src.ax || src.stat).sh, pType: (src.ax || src.stat).pType, mType: (src.ax || src.stat).mType, tags: (src.ax || src.stat).tags, vs: {}, fx: new Set() } : null })); } },
  vsBig: { n: '專打大隻', em: '🐘', cat: 'atk', u: '%', def: 40, val: .16, d: '對大隻、長大的害蟲多 {v}% 傷害', kw: /大隻|巨大|長大的|菁英/, hit: (W, p, v, src, dmg) => { if (dmg > 0 && (GD.big(p) || p.grow > 1.15)) p.hp -= dmg * v / 100; } },
  pure: { n: '真實傷害', em: '💎', cat: 'atk', u: '%', def: 20, val: .27, d: '另外多 {v}% 傷害,任何防禦都擋不住', kw: /真實|無視防禦|擋不住|穿過防禦/, hit: (W, p, v, src, dmg) => { if (dmg > 0) p.hp -= dmg * v / 100; } },
  ramp: { n: '越打越痛', em: '📈', cat: 'atk', u: '%', def: 10, val: .32, d: '一直打同一隻,每一下多 {v}%,最多 5 層', kw: /越打越|越來越|累積|疊加/, hit: (W, p, v, src, dmg) => { if (!src) return; if (src.rmP === p.uid) src.rmN = Math.min(5, src.rmN + 1); else { src.rmP = p.uid; src.rmN = 0; } if (dmg > 0) p.hp -= dmg * v / 100 * src.rmN; } },
  nova: { n: '震波', em: '💫', cat: 'atk', u: '%', def: 120, val: .4, d: '每 6 秒一次震波:範圍裡全部受到 {v}% 的傷害', kw: /震波|衝擊波|全部一起|一次打全部|爆發/, tick: gfEvery(6, (W, t, v) => { const ps = gfIn(W, t, 1); if (!ps.length) return false; ps.forEach(p => gdHit(W, p, t.stat.dmg * v / 100, t.stat.el, t)); gfEv(W, 0, t.x, t.y, gfRg(t), t.stat.el); }) },
  quake: { n: '地震', em: '🌋', cat: 'atk', u: '秒', def: .8, val: .28, d: '每 7 秒地面震一下:範圍裡地上的害蟲停 {v} 秒', kw: /地震|震動|搖晃|山崩|雪崩/, tick: gfEvery(7, (W, t, v) => { const ps = gfIn(W, t); if (!ps.length) return false; ps.forEach(p => GD.cc(W, p, 'stun', v, 5)); gfEv(W, 0, t.x, t.y, gfRg(t), 'earth'); }) },
  bounty: { n: '除害獎金', em: '🏅', cat: 'atk', u: '🏅', def: 2, val: .16, d: '打過的害蟲被捉到,多拿 🏅{v}', kw: /獎金|多拿|賞金/, hit: (W, p, v) => { p.bty = Math.max(p.bty || 0, v); } },
  aimBig: { n: '先打大隻', em: '🔭', cat: 'atk', u: '', def: 1, val: .08, d: '範圍裡力氣最多的害蟲先打', kw: /先打大|挑大隻|瞄準大/, rule: 1 },
  // 地面領域(打到的地方留下區域)
  zPuddle: { n: '留下水窪', em: '💧', cat: 'zone', u: '秒', def: 4, val: .14, d: '地上留一灘水 {v} 秒,走過變濕(碰到電變感電區)', kw: /水窪|積水|一灘水/, hit: gfZone('puddle') },
  zFire: { n: '留下火海', em: '🔥', cat: 'zone', u: '秒', def: 3, val: .42, d: '地上燒 {v} 秒,走過一直受傷', kw: /火海|地上燒|烈焰/, hit: gfZone('fire') },
  zFrost: { n: '留下霜地', em: '🧊', cat: 'zone', u: '秒', def: 4, val: .2, d: '地上結霜 {v} 秒,走過變慢', kw: /霜|結冰的地|冰面/, hit: gfZone('frost') },
  zIce: { n: '冰錐陣', em: '🔷', cat: 'zone', u: '秒', def: 3, val: .42, d: '地上長出冰錐 {v} 秒,走過受傷又變冷', kw: /冰錐|冰刺/, hit: gfZone('icespike') },
  zSpark: { n: '感電區', em: '⚡', cat: 'zone', u: '秒', def: 3, val: .42, d: '地上帶電 {v} 秒,走過會麻、魔防變低', kw: /感電區|地上帶電/, hit: gfZone('spark') },
  zVine: { n: '長出藤蔓', em: '🌿', cat: 'zone', u: '秒', def: 4, val: .3, d: '地上長藤蔓 {v} 秒,走過被纏住', kw: /長出藤|草叢|長滿/, hit: gfZone('vine') },
  zSwamp: { n: '毒沼', em: '🟩', cat: 'zone', u: '秒', def: 3, val: .42, d: '地上變毒沼 {v} 秒:中毒、破殼、走得慢', kw: /毒沼|沼澤|酸雨/, hit: gfZone('swamp') },
  zMud: { n: '泥地', em: '🟤', cat: 'zone', u: '秒', def: 4, val: .24, d: '地上變泥巴 {v} 秒,走過很慢', kw: /泥巴|泥地|爛泥/, hit: gfZone('mud') },
  zHalo: { n: '聖光圈', em: '🌟', cat: 'zone', u: '秒', def: 4, val: .2, d: '地上留聖光 {v} 秒,裡面的害蟲魔防變低', kw: /聖光|光圈|光環/, hit: gfZone('halo') },
  // 支援
  healH: { n: '治療英雄', em: '💚', cat: 'sup', u: '點', def: 3, val: .3, d: '範圍裡的英雄每秒回 {v} 力氣', kw: /英雄.*(回|補|治療)|治療英雄/, tick: (W, t, v) => { if (t.pause > 0) return; const r = gfRg(t); W.heroes.forEach(h => { if (h.rest <= 0 && h.hp < h.D.hp && Math.hypot(h.x - t.x, h.y - t.y) <= r) h.hp = Math.min(h.D.hp, h.hp + v * GD.DT); }); } },
  healT: { n: '治療塔', em: '🩹', cat: 'sup', u: '點', def: 12, val: .2, d: '每 4 秒幫範圍裡的塔補 {v} 點,累了的塔馬上恢復', kw: /修塔|補塔|塔.*(恢復|治療)|淨化/, tick: (W, t, v) => { if (t.pause > 0 || W.t < (t.htT || 0)) return; const r = gfRg(t); let n = 0; W.towers.forEach(q => { if (q !== t && Math.hypot(q.x - t.x, q.y - t.y) <= r && GD.healTower(W, q, v)) n++; }); if (n) t.htT = W.t + 4; } },
  rally: { n: '大絕招充能', em: '⭐', cat: 'sup', u: '%', def: 30, val: .16, d: '範圍裡的英雄大絕招充得快 {v}%', kw: /大絕招|充能/, rule: 1 },
  haste: { n: '加快別的塔', em: '⏩', cat: 'sup', u: '%', def: 12, val: .3, d: '範圍裡別的塔打得快 {v}%', kw: /塔.*(打得快|攻擊變快|加速)/, rule: 1 },
  power: { n: '加強別的塔', em: '💪', cat: 'sup', u: '%', def: 12, val: .3, d: '範圍裡別的塔力氣多 {v}%', kw: /塔.*(更痛|力氣多|攻擊力)/, rule: 1 },
  imbue: { n: '分享元素', em: '✨', cat: 'sup', u: '元素', def: 'fire', val: .3, d: '範圍裡別的塔,攻擊都帶上「{v}」元素,傷害多一成', kw: /賦魔|附加.*元素|帶上.*元素|附魔/, rule: 1 },
  homeUp: { n: '修理家', em: '🏡', cat: 'sup', u: '心', def: .2, val: .12, d: '每 30 秒家回 {v} 顆心', kw: /家.*(回|修)/, tick: (W, t, v) => { if (W.wave < 0 || W.brk) return; if (t.huT == null) t.huT = W.t + 30; if (W.t < t.huT) return; t.huT = W.t + 30; if (W.hearts < W.maxHearts) { W.hearts = Math.min(W.maxHearts, Math.round((W.hearts + v) * 10) / 10); W.ev.push({ k: 'heal', x: t.x, y: t.y, r: 60, hs: [] }); } } }
};
/** 規則寫在 guard.js、guard_tech.js 的老積木:名稱、說明、價值 */
Object.entries({
  flash: ['乾冷急凍', '❄️', '乾乾的害蟲也會凍住 0.8 秒', .3], spread: ['熱傳旁邊', '🔥', '熱會傳給旁邊的害蟲', .2], spin: ['轉昏頭', '🌀', '害蟲往回走 1 秒', .3], stop: ['整隻黏住', '📌', '剛黏到時動不了', .4],
  blind: ['太亮看不清', '😵', '不怕光的害蟲往回走一下', .3], carry: ['沾毒', '☣️', '中毒的害蟲把毒傳給旁邊', .2], safe: ['不傷益蟲', '🐞', '不會讓天敵塔暫停', .08], band: ['鼓號樂隊', '🥁', '範圍裡的英雄打得快 30%', .25],
  chorus: ['副歌', '🎶', '每 10 秒,範圍裡的塔 2 秒打得快一倍', .4], glow: ['應援', '🖍️', '範圍裡的英雄被咬,少掉的力氣少三成', .15], encore: ['安可', '🔁', '多跳 0.8 秒', .35], waltz: ['圓舞曲', '💃', '跳完往回走 1 秒', .3], choir: ['大合唱', '🎤', '把走過頭的拉回中間', .3],
  bump: ['夢遊亂撞', '💥', '睡著的害蟲撞旁邊的', .2], yawn: ['打呵欠', '🥱', '旁邊的也睡 1 秒', .3], startle: ['嚇醒', '😲', '叫醒那一下傷害加倍', .2], deep: ['深眠', '💤', '第一次睡的時間加倍', .35], scare: ['大驚嚇', '😱', '叫醒時旁邊的被推回去', .2], maze: ['迷路通道', '❓', '傳過去的頭昏往回走', .15],
  hotoil: ['好燒的油', '🔥', '燃燒更痛更久', .45], fuse: ['火線', '🧨', '點著一隻,潑過油的一起燒', .4], slowburn: ['慢燃', '🕯️', '燒很久,留一片熱地', .3], float: ['浮油', '🛢️', '碰到水油區變大', .15], split: ['油水分離', '💧', '沾油的被水打到,變成一大片油', .2],
  nectar: ['花蜜補給', '🍯', '範圍裡的英雄每秒回 2 力氣', .2], hotel: ['昆蟲旅館', '🏨', '小天敵養得更快', .25], egg: ['寄生蜂卵片', '🥚', '路過的害蟲沒力氣', .35], bird: ['鳥巢箱', '🐦', '每 15 秒鳥啄一片昆蟲', .25],
  adagio: ['慢板', '🎼', '害蟲走路 ×0.45', .3], solo: ['深情獨奏', '🎷', '走最前面的幾乎停住、更痛', .4], blue: ['越聽越憂鬱', '🌧️', '待越久走越慢', .3], rest: ['休息時間', '☕', '範圍裡的英雄每秒回 4 力氣', .15], jazz: ['爵士即興', '🎺', '每 6 秒,一座塔下一下 ×3', .3], hold: ['延長音', '🎵', '塔給的狀態多 50%', .3],
  amp: ['音箱', '🔊', '震退更遠', .15], bass: ['重低音', '🥁', '每 4 秒再震一次', .45], fire: ['熱血', '❤️‍🔥', '塔的力氣再多 25%', .5], crew: ['搖滾樂團', '🎸', '旁邊每座塔 +5%,最多 25%', .35], plug: ['耳塞', '🎧', '不吵醒睡著的', .08],
  weakpt: ['弱點分析', '🔍', '有效的打法再 ×1.2', .25], hotspot: ['熱點', '🗺️', '標記 3 隻以上,稻草人 +30%', .15], longmk: ['標記更久', '⏱️', '標記 7 秒', .2], count: ['數蟲', '📋', '每標記 10 隻,下一座塔便宜一成', .2], share: ['共享資料', '📡', '英雄打標記的也多 20%', .2]
}).forEach(([k, [n, em, d, val]]) => { GD.FXB[k] = { n, em, cat: 'own', u: '', def: 1, d, val, rule: 1 }; });
Object.entries({ shockWall: ['雷鳴花園', '⚡', '花園鰻帶電,咬了會被電'], storm: ['連鎖雷暴', '🌩️', '雷魔法再連跳 5 隻'], hospital: ['沙洞醫院', '🏥', '避難後家回 1 顆心'], slime: ['黏液城牆', '🧱', '避難時路上留黏液'], healAll: ['一起再生', '💞', '旁邊的英雄也一起再生'], wave: ['大浪衝刺', '🌊', '推到的害蟲麻 1 秒'] })
  .forEach(([k, [n, em, d]]) => { GD.FXB[k] = { n, em, cat: 'hero', u: '', def: 1, d, val: .3, rule: 1, hero: 1 }; });
/** 對一群害蟲做 fx 裡「打到害蟲」的積木(英雄的魔法、大絕招、合體大絕招用) */
GD.fxDo = (W, ps, fx, src) => { for (const [k, v] of GD.fxList(fx)) { const B = GD.FXB[k]; if (B && B.hit) ps.forEach(p => { if (!p.gone && p.hp > 0) B.hit(W, p, v, src, 0); }); } };
[['magic', 'mag'], ['ult', 'ult']].forEach(([on, s]) => GD.ON[on].push((W, h, x, y) => {
  const fx = (GD.HEROES[h.id][s] || {}).fx; if (!fx) return; const [ax, ay] = h.id === 'eelA' && x != null ? [x, y] : [h.x, h.y], R = Math.max(80, GD.skillR(h, s));
  GD.fxDo(W, W.pests.filter(p => !p.gone && p.hp > 0 && Math.hypot(p.x - ax, p.y - ay) <= R), fx, h);
}));
/** 一塊積木的說明(把 {v} 換成數值) */
GD.fxTxt = (k, v) => { const B = GD.FXB[k]; return B ? B.em + ' ' + B.d.replace('{v}', k === 'imbue' ? (GD.ELEM[v] || { n: v }).n : Math.round(v * 10) / 10) : '⚠️ ' + k; };
/** fx 欄位裡引擎不認得的積木 */
GD.fxBad = fx => GD.fxList(fx).map(a => a[0]).filter(k => !GD.FXB[k]);
/** 描述裡的關鍵字 → 建議的積木(還沒加的):[{ k, v }] */
GD.fxGuess = (d, fx) => { const has = new Set(GD.fxList(fx).map(a => a[0])); return Object.entries(GD.FXB).filter(([k, B]) => B.kw && !has.has(k) && B.kw.test(d || '')).map(([k, B]) => { const m = k !== 'imbue' && new RegExp('([\\d.]+)\\s*' + (B.u === '點' ? '(?:點|力氣)' : B.u || '%%%')).exec(d || ''); return { k, v: k === 'imbue' ? (Object.keys(GD.ELEM).find(e => (d || '').includes(GD.ELEM[e].n)) || 'fire') : m ? +m[1] : B.def }; }); };
/**
 * 這個項目(塔、進化、天賦、科技節點…)的描述有沒有真的綁到機制:'' = 沒問題;不然是提醒的字。
 * 有任何數值(倍率、範圍、區域、狀態…)或積木就算綁了;描述寫了功能、卻什麼都沒填,或積木引擎不認得,就提醒。
 */
GD.unbound = N => {
  const bad = GD.fxBad(N.fx && !Object.keys(N.fx).some(k => k.includes('.')) ? N.fx : null); if (bad.length) return '引擎不認得:' + bad.join('、');
  const keys = ['dm', 'rt', 'rg', 'dur', 'aoe', 'tg', 'chain', 'pierce', 'fan', 'push', 'zone', 'aura', 'el2', 'tp', 'buff', 'place', 'vs', 'oil', 'pulse', 'air', 'sh', 'el'];
  return GD.fxList(N.fx).length || keys.some(k => N[k] !== undefined) || !(N.d || '').trim() ? '' : '描述還沒綁定實際機制';
};

/** 自己不打的塔(監測站、棲地、藍調、油塔):打到才有用的積木,改成每 2 秒對範圍裡的害蟲(最多 6 隻)做一次 */
GD.ON.tower.push((W, t) => {
  if (!(t.D.idle || t.D.oil) || !t.stat.hitFx.length || W.t < (t.idT || 0)) return; const ps = gfIn(W, t).sort((a, b) => b.d - a.d).slice(0, 6); if (!ps.length) return;
  t.idT = W.t + 2; ps.forEach(p => { for (const [f, v] of t.stat.hitFx) f(W, p, v, t, 0); });
});
// 執行:塔每格(tick 積木)、打了一次(數第幾下)、選目標(先打大隻)、光環(加快、加強、賦魔、充能)
GD.ON.tower.push((W, t) => {
  const F = t.stat.fxv || {}; for (const k in F) { const B = GD.FXB[k]; if (B && B.tick) B.tick(W, t, F[k]); }
  if (W._auT !== W.t) { W._auT = W.t; W._auS = W.towers.filter(a => a.pause <= 0 && a.stat.fxv && ['haste', 'power', 'imbue'].some(k => a.stat.fxv[k])); }
  let hs = 0, pw = 0; W._auS.forEach(a => { if (a === t || Math.hypot(a.x - t.x, a.y - t.y) > a.stat.rng) return; hs = Math.max(hs, a.stat.fxv.haste || 0); pw = Math.max(pw, a.stat.fxv.power || 0); });      // 同一種只算最強的一座
  if (hs) t.am /= 1 + hs / 100; if (pw) t.dm *= 1 + pw / 100;
  if (t.lk) t.dm *= t.lk.dm;
});
GD.ON.fired.push((W, t) => { t.shN = (t.shN || 0) + 1; });
GD.ON.aim.push((W, t, cand) => { if (!t.stat.fx.has('aimBig')) return null; const m = Math.max(...cand.map(p => p.max)); return cand.filter(p => p.max >= m * .99); });
GD.ON.hero.push((W, h) => { W.towers.forEach(a => { if (a.stat.fxv && a.stat.fxv.rally && a.pause <= 0 && Math.hypot(a.x - h.x, a.y - h.y) <= a.stat.rng) h.uk = Math.max(h.uk, 1 + a.stat.fxv.rally / 100); }); });
GD.ON.cap.push((W, p) => { if (p.bty) { W.gold += p.bty; W.ev.push({ k: 'gold', n: p.bty, w: '除害獎金', x: p.x, y: p.y - 20 }); } });

/* ---------- 賦魔(塔 × 塔)、塔 × 英雄互動 ----------
 * 資料是 GD.INTERACTIONS(guard_content.js;編輯器 D 分頁):'tt:塔+塔'(代號照字母排)、'th:塔+英雄'。
 * to 誰吃到加成(塔的代號;沒寫 = 兩邊都有);bonus 'dmg*1.25; el:heat; slow:20; dur:2; rng+10; fx:burnP=18'。
 * 兩座塔相鄰(中心距離 GD.LINK.r 以內)就連線;一座塔最多吃 GD.LINK.max 條(傷害加最多的先),加起來不超過 GD.LINK.cap 倍。 */
GD.LINK = { r: 130, max: 2, cap: 1.5, hr: 120, cut: .3 };      // hr 塔和英雄多近;cut 帶上別的元素時,幾成的傷害變成那種魔法
/** 元素的魔法類型(賦魔後混傷用);土、磁鐵撞擊算物理 */
GD.E2M = { water: 'thermal', fire: 'thermal', ice: 'thermal', elec: 'volt', mag: 'volt', poison: 'bio', plant: 'bio', sonic: 'sonic', wind: 'sonic', dark: 'mind', psy: 'mind', light: 'radiant', holy: 'radiant', earth: 'thermal' };
GD.parseBonus = str => {
  const o = { dmg: 1, slow: 0, dur: 0, rng: 0, el: '', fx: {}, bad: [] };
  String(str || '').split(/[;,]+/).map(x => x.trim()).filter(Boolean).forEach(x => {
    let m;
    if ((m = /^dmg\s*[*×]\s*([\d.]+)$/i.exec(x))) o.dmg = +m[1]; else if ((m = /^slow\s*[:=]\s*([\d.]+)%?$/i.exec(x))) o.slow = +m[1]; else if ((m = /^dur\s*[:=]\s*([\d.]+)s?$/i.exec(x))) o.dur = +m[1];
    else if ((m = /^(?:rng|aoe)\s*[+:=]\s*([\d.]+)$/i.exec(x))) o.rng = +m[1]; else if ((m = /^el\s*[:=]\s*(\w+)$/i.exec(x)) && GD.EL2E[m[1]]) o.el = m[1];
    else if ((m = /^fx\s*[:=]\s*(\w+)(?:\s*=\s*([\w.]+))?$/i.exec(x)) && GD.FXB[m[1]]) o.fx[m[1]] = m[2] == null ? GD.FXB[m[1]].def : isNaN(+m[2]) ? m[2] : +m[2]; else o.bad.push(x);
  });
  return o;
};
const GF_PB = new Map(), gfPB = s => { if (!GF_PB.has(s)) GF_PB.set(s, GD.parseBonus(s)); return GF_PB.get(s); };
/** 帶上元素 el 以後的攻擊資料:元素多一種,一部分傷害變成那種魔法(混傷) */
const gfMix = (A, els) => {
  const E = els.map(e => GD.EL2E[e] || e).filter(e => GD.ELEM[e]), sh0 = A.sh || GD.shares(A), c = E.length ? GD.LINK.cut : 0;
  const keep = sh0[1] > .5 ? 0 : c;      // 本來就是魔法的不用再轉
  return { sh: [sh0[0] * (1 - keep), sh0[1] + sh0[0] * keep, sh0[2]], pType: A.pType, mType: A.mType || GD.E2M[E[0]], tags: [...new Set((A.tags || (GD.EL2E[A.el] ? [GD.EL2E[A.el]] : [])).concat(E))] };
};
GD.ttKey = (a, b) => 'tt:' + [a, b].sort().join('+');
/** 重算塔和塔的連線(塔變了才算):W.links = [{ a 給的, b 吃到的, I, key }];b.lk = { dm, els, B:[bonus] };b.ax 混傷後的攻擊資料 */
GD.relink = W => {
  const K = W.towers.map(t => [t.id, t.k, t.lv, t.x | 0, t.y | 0, (t.specPath || []).length].join()).join(';'); if (W._lkK === K) return; W._lkK = K;
  const old = new Set((W.links || []).map(l => l.a.id + '>' + l.b.id)), L = [], R = GD.LINK.r + (W.tk.imbR || 0), X = 1 + (W.tk.imb || 0);
  for (const a of W.towers) for (const b of W.towers) {
    if (a === b || a.D.pol || b.D.pol || b.D.idle) continue;
    if (Math.hypot(a.x - b.x, a.y - b.y) <= a.stat.rng && a.stat.fxv.imbue) { const e = a.stat.fxv.imbue; if (GD.ELEM[e]) L.push({ a, b, key: 'imbue:' + e, I: { n: GD.ELEM[e].n + '賦魔', em: '✨', d: '' }, B: { dmg: 1.1, slow: 0, dur: 0, rng: 0, el: e, fx: {} } }); }
    if (Math.hypot(a.x - b.x, a.y - b.y) > R) continue;
    const key = GD.ttKey(a.k, b.k), I = (GD.INTERACTIONS || {})[key]; if (!I || (I.to && I.to !== b.k) || (a.k === b.k && a.id > b.id)) continue;
    L.push({ a, b, key, I, B: gfPB(I.bonus) });
  }
  W.links = [];
  W.towers.forEach(t => {
    t.lk = null; t.ax = null; const seen = new Set(), all = L.filter(l => l.b === t).sort((p, q) => q.B.dmg - p.B.dmg || p.a.id - q.a.id).filter(l => !seen.has(l.key) && seen.add(l.key)), mine = all.filter(l => l.B.dmg >= 1).slice(0, GD.LINK.max).concat(all.filter(l => l.B.dmg < 1).slice(0, 1));      // 好的最多兩條,互相抵消的也會算一條
    if (!mine.length) return;
    const dm = Math.min(GD.LINK.cap, mine.reduce((v, l) => v * (1 + (l.B.dmg - 1) * (l.B.dmg > 1 ? X : 1)), 1)), els = mine.map(l => l.B.el).filter(Boolean);
    t.lk = { dm, els, B: mine.map(l => l.B) }; if (els.length) t.ax = gfMix(t.stat, els); W.links.push(...mine);
    mine.forEach(l => { if (!old.has(l.a.id + '>' + l.b.id)) GD.ev(W, { k: 'link', x: l.a.x, y: l.a.y, x2: t.x, y2: t.y, n: l.I.n, em: l.I.em, log: { n: l.I.n, em: l.I.em || '✨', what: GD.tname(l.a) + '讓' + GD.tname(t) + '變成「' + l.I.n + '」' + (l.I.d ? ':' + l.I.d : ''), why: '兩座塔蓋得很近,力量連在一起' } }); });
  });
};
/** 賦魔打到以後的附加效果(只有主要目標) */
const gfBonus = (W, p, B, src, dmg) => {
  if (B.el && !GD.ELEM[B.el]) gdHit(W, p, 0, B.el, null); else if (B.el) gfElem(W, p, B.el);
  if (B.slow) gdSlow(p, B.slow / 100, B.dur || 1.5); if (B.rng) gdNear(W, p, B.rng + 20).slice(0, 2).forEach(q => { q.hp -= gdCut(W, q, dmg * .25); q.hitT = W.t; });
  for (const k in B.fx) { const X = GD.FXB[k]; if (X && X.hit) X.hit(W, p, B.fx[k], src, dmg); }
};
const GF_E2EL = { water: 'water', fire: 'heat', elec: 'elec', wind: 'wind', ice: 'cold', earth: 'earth', plant: 'plant', poison: 'weak', sonic: 'sonic', light: 'light', dark: 'dark', holy: 'holy', mag: 'mag', psy: 'psy' };
const gfElem = (W, p, e) => gdHit(W, p, 0, GF_E2EL[e], null);
GD.ON.hit.push((W, t, p) => { if (t.lk && !p.gone && p.hp > 0) for (const B of t.lk.B) gfBonus(W, p, B, t, t.stat.dmg * t.lk.dm); });
// 塔 × 英雄:英雄站在塔旁邊,英雄的攻擊照 'th:塔+英雄' 加成(最多一條,最強的)
GD.ON.hero.push((W, h) => {
  let best = null; h.ax = null; h.hk = null; if (!GD.INTERACTIONS) return; const X = 1 + (W.tk.thK || 0);
  for (const t of W.towers) for (const q of t.parts || [t]) { if (Math.hypot(t.x - h.x, t.y - h.y) > GD.LINK.hr + (W.tk.thR || 0)) continue; const I = GD.INTERACTIONS['th:' + q.k + '+' + h.id]; if (!I) continue; const B = gfPB(I.bonus); if (!best || B.dmg > best.B.dmg) best = { t, I, B }; }
  if (!best) { h._hkN = ''; return; }
  h.dm *= 1 + (best.B.dmg - 1) * X; h.hk = best; if (best.B.el) h.ax = gfMix(h.D, [best.B.el]);
  if (h._hkN !== best.I.n) { h._hkN = best.I.n; if (!(W._hkS = W._hkS || {})[h.id + best.I.n]) { W._hkS[h.id + best.I.n] = 1; GD.ev(W, { k: 'link', x: best.t.x, y: best.t.y, x2: h.x, y2: h.y, n: best.I.n, em: best.I.em, log: { n: best.I.n, em: best.I.em || '🤝', what: gtHName(h) + '和' + GD.tname(best.t) + '一起:' + best.I.d, why: '英雄站在塔的旁邊' } }); } }
});
/** 英雄普通攻擊打到之後(guard.js 的英雄攻擊呼叫) */
GD.heroHit = (W, h, p, dmg) => { if (h.hk && !p.gone && p.hp > 0) gfBonus(W, p, h.hk.B, h, dmg); };

/* ---------- 雙塔合體 ----------
 * GD.MERGE[代號] = { from: [[塔, [節點…]], [塔, [節點…]]], fee 合體花費, tech?, D 合體塔的資料(和 GD.TOWERS 一樣) };
 * 兩座塔走過指定的節點之一(空的 = 第 6 級以上都行)、中心距離 GD.MERGE_R 以內。合體後佔 D.footprint 那麼多格,放在兩座塔原本的格子和旁邊的空格上(盡量靠近被點的那座),多的格子空出來;
 * 等級取高的、買價(賣塔、修塔算錢用)兩座相加,還可以繼續升級(不用再選進化)。 */
GD.MERGE = {};
GD.MERGE_R = 150;
const gfHas = (t, [k, ids]) => t.k === k && t.lv >= 6 && (!ids || !ids.length || ids.some(i => (t.specPath || []).includes(i)));
/** 合體塔放哪裡:兩座塔的格子加旁邊的空格裡,離被點的那座 t 最近的位置;放不下 = null */
const gfMergeAt = (W, t, o, D) => {
  if (!W.pad) return { x: t.x, y: t.y, fp: null };
  const S = [t, o], hit = s => S.some(q => q.fp && s.fp[0] < q.fp[0] + q.fp[2] && q.fp[0] < s.fp[0] + s.fp[2] && s.fp[1] < q.fp[1] + q.fp[3] && q.fp[1] < s.fp[1] + s.fp[3]);
  return GD.spots(Object.assign(Object.create(W), { towers: W.towers.filter(q => !S.includes(q)) }), D).filter(hit).sort((a, b) => Math.hypot(a.x - t.x, a.y - t.y) - Math.hypot(b.x - t.x, b.y - t.y))[0] || null;
};
/** 這座塔能合體的選項:[{ key, M, o 另一座塔或 null, why 不能的原因('' = 可以) }];配方有它的都列出來 */
GD.merges = (W, t) => t.parts ? [] : Object.entries(GD.MERGE).filter(([, M]) => M.from.some(f => f[0] === t.k)).map(([key, M]) => {
  const i = M.from[0][0] === t.k ? 0 : 1, A = M.from[i], B = M.from[1 - i], nm = ([k, ids]) => GD.TOWERS[k].n + (ids && ids.length ? '(' + ids.map(x => GD.SPEC[k][x].n).join('或') + ')' : '第 6 級');
  if (M.tech && !W.tk[M.tech] && !GD.coreMerge(W, M)) { const T = GD.techOf(M.tech); return { key, M, o: null, why: '要先點亮科技:' + (T ? T.n : M.tech) + ',或用元素核心選' + GD.mergeEls(M).map(e => GD.ELEM[e].n).join('、') }; }
  if (!gfHas(t, A)) return { key, M, o: null, why: '這座塔要先變成' + nm(A) };
  const o = W.towers.filter(q => q !== t && gfHas(q, B)).sort((a, b) => Math.hypot(a.x - t.x, a.y - t.y) - Math.hypot(b.x - t.x, b.y - t.y))[0];
  if (!o) return { key, M, o: null, why: '場上還缺' + nm(B) }; if (Math.hypot(o.x - t.x, o.y - t.y) > GD.MERGE_R) return { key, M, o, why: '兩座塔要靠近一點' };
  if (!gfMergeAt(W, t, o, M.D)) return { key, M, o, why: '合體後要佔 ' + GD.cells(M.D) + ' 格,旁邊的空格不夠' };
  return { key, M, o, why: '' };
});
GD.mergeFee = (W, M) => Math.round(M.fee * W.mod.cost * (1 - (W.tk.mergeCost || 0)));
GD.merge = (W, t, key) => {
  const X = GD.merges(W, t).find(m => m.key === key); if (!X || X.why) return null; const c = GD.mergeFee(W, X.M); if (W.gold < c) return null;
  const o = X.o, D = X.M.D, at = gfMergeAt(W, t, o, D), left = GD.cells(t.D) + GD.cells(o.D) - GD.cells(D); W.gold -= c; [t, o].forEach(q => W.objs.filter(b => b.tid === q.id).forEach(b => gdObjDel(W, b))); W.towers.splice(W.towers.indexOf(o), 1);
  const n = { id: ++W.uid, k: key, D, hp: D.hp || 0, hpM: D.hp || 0, lv: Math.max(t.lv, o.lv), p1: null, p2: null, p3: null, specPath: [], parts: [{ k: t.k, specPath: t.specPath.slice() }, { k: o.k, specPath: o.specPath.slice() }], x: at.x, y: at.y, fp: at.fp, cd: 0, paid: t.paid + o.paid + c, pause: 0, am: 1, uses: 0 };
  n.stat = GD.tstat(n, W); W.towers[W.towers.indexOf(t)] = n; o.dead = t.dead = 1;
  GD.ev(W, { k: 'merge', x: n.x, y: n.y, x2: o.x, y2: o.y, n: D.n, em: D.em, log: { n: D.n, em: D.em, what: GD.tname(t) + '和' + GD.tname(o) + '合體了' + (left > 0 ? ',空出 ' + left + ' 格' : ''), why: D.d } }); return n;
};

/* ---------- 元素核心 ----------
 * 第 1、3、5 波攻勢打完,從這一關帶的塔的元素裡選一種升一級(最多 3 級);只有這一關有效,不進存檔。
 * 每一級:那種元素的塔攻擊 +10%。兩種元素都有 1 級:這一關可以做它們的合體塔,不用先點科技(點過「合體工坊」的照舊,隨時都能合體)。
 * W.core = { 元素: 幾級 };W.coreN = 還有幾次沒選(可以先不選,之後停下來再選)。元素不到兩種就沒有得選。 */
GD.CORE = { at: [1, 3, 5], max: 3, dmg: .1 };
/** 塔的主要元素(元素核心、合體用) */
GD.elOf = D => (D.tags && D.tags[0]) || GD.EL2E[D.el] || null;
GD.mergeEls = M => [...new Set(M.from.map(f => GD.elOf(GD.TOWERS[f[0]])))];
GD.coreMerge = (W, M) => GD.mergeEls(M).every(e => (W.core || {})[e] > 0);
/** 可以選的元素:這一關帶的塔有的 */
GD.coreOpts = W => { const o = [...new Set(W.allow.filter(k => GD.TOWERS[k] && !GD.TOWERS[k].pol).map(k => GD.elOf(GD.TOWERS[k])).filter(e => GD.ELEM[e]))]; return o.length > 1 ? o : []; };
/** 選 e 升一級;不能選回傳 false */
GD.pickCore = (W, e) => { const c = W.core = W.core || {}; if (!(W.coreN > 0) || !GD.coreOpts(W).includes(e) || (c[e] || 0) >= GD.CORE.max) return false; W.coreN--; c[e] = (c[e] || 0) + 1; return true; };
GD.coreK = (W, D) => W.core ? 1 + GD.CORE.dmg * Math.max(0, ...(D.tags || [GD.elOf(D)]).map(e => W.core[e] || 0)) : 1;
GD.ON.brk.push(W => { if (GD.CORE.at.includes(GD.atkNo(W)) && GD.coreOpts(W).length) W.coreN = (W.coreN || 0) + 1; });
GD.ON.tower.push((W, t) => { t.dm *= GD.coreK(W, t.D); });

/* ---------- 流派規則 ----------
 * 四個流派玩法不同的地方(數值在 GD.SCHOOLS[].mod,說明在 GD.MOD0 上面);對場上所有的塔都有效,不分塔是哪一派的。
 * 理化 swap:換元素接著打更痛,over:理化派的塔太多就變弱;生態 herd:塔挨著塔更痛;奇幻 seats、focus:座位少,空著的座位讓大家更強;防治 stack:身上的狀態越多越痛。 */
GD.SWAP_T = 3;      // 換元素要在幾秒內接上
GD.HERD_R = 130;      // 多近算「旁邊的塔」
/** 奇幻:空座位給的倍數(n = 場上幾座塔) */
GD.focusK = (m, n) => 1 + (m.focus || 0) * Math.max(0, (m.seats || 0) - n);
/** 生態:旁邊有 n 座塔的倍數 */
GD.herdK = (m, n) => m.herd ? 1 + m.herd[0] * Math.min(n, m.herd[1]) : 1;
/** 理化:場上幾座理化派的塔、有 n 座時的倍數 */
GD.physN = W => W.towers.reduce((n, t) => n + (t.D.sc === 'phys' ? 1 : 0), 0);
GD.overK = (m, n) => m.over ? 1 - Math.min(m.over[2], m.over[1] * Math.max(0, n - m.over[0])) : 1;
/** 防治:身上有 n 種狀態的倍數 */
GD.stackK = (m, n) => m.stack ? 1 + m.stack[0] * Math.min(n, m.stack[1]) : 1;
GD.ON.tower.push((W, t) => {
  const m = W.mod; t.dm *= m.base;
  if (m.herd) { if (t._hdK !== W._lkK) { t._hdK = W._lkK; t.herdN = W.towers.filter(o => o !== t && !o.D.pol && Math.hypot(o.x - t.x, o.y - t.y) <= (W.herdR || GD.HERD_R)).length; } t.dm *= GD.herdK(m, t.herdN); }
  if (m.focus) { const k = GD.focusK(m, GD.seatsUsed(W)); t.dm *= k; t.sk *= k; }
  if (m.over) t.dm *= GD.overK(m, GD.physN(W));
});
GD.ON.hero.push((W, h) => { if (W.mod.focus) h.dm *= GD.focusK(W.mod, GD.seatsUsed(W)); });
/** 打到害蟲時的倍數(guard.js 的 gdHit1 呼叫;dmg > 0 才會來) */
GD.schoolHit = (W, p, el, src) => {
  const m = W.mod; let k = 1;
  if (m.swap && el && src.k && !p.dry) { const e = GD.EL2E[el] || el; if (p.swE && p.swE !== e && W.t - p.swT <= GD.SWAP_T) k += m.swap; p.swE = e; p.swT = W.t; }
  if (m.herd && p.noHerd && src.herdN) k /= GD.herdK(m, src.herdN);      // 厚皮:把塔身上的群落加成除回去
  if (m.stack && !p.noStack) { let n = p.mkT > W.t ? 1 : 0; for (const s of GD_TICK) if (p.st[s] > 0) n++; k *= GD.stackK(m, n); }
  return k;
};

/* ---------- 戰術領域(永續的陷阱) ----------
 * 放在路上的機關,不佔塔位、不會被咬壞:地上的害蟲踩到就發動(地上出現 zone 區域 dur 秒),再等 cd 秒自動充好。
 * 發動時,塔和英雄的元素打進去會變成別的區域(GD.ZRX)。W.fields[]:{ id, k, F, ri, d, x, y, st 'ready' 好了 | 'on' 發動中 | 'cd' 充能中, t 還剩幾秒, n 發動過幾次 } */
GD.FIELD = {};
GD.fieldMax = W => 2 + (W.tk.fieldN || 0) + W.mod.field;
GD.fieldCost = (W, k) => Math.round(GD.FIELD[k].cost * W.mod.cost * (1 + .25 * W.fields.length));      // 每多一個貴一點
GD.fieldWhy = (W, k) => { const F = GD.FIELD[k]; if (F.tech && !W.tk[F.tech]) { const T = GD.techOf(F.tech); return '要先點亮科技:' + (T ? T.n : F.tech); } return W.fields.length >= GD.fieldMax(W) ? '這一關最多放 ' + GD.fieldMax(W) + ' 個' : ''; };
/** 放在 (x, y) 旁邊的路上;離別的領域、家、起點太近不行 */
GD.fieldAt = (W, x, y) => { const n = gdSnap(W, x, y), R = W.routes[n.ri]; return n.dist < 40 && n.d > 40 && n.d < R.len - 60 && W.fields.every(f => Math.hypot(f.x - n.x, f.y - n.y) >= 70) ? n : null; };
GD.setField = (W, k, x, y) => {
  if (!GD.FIELD[k] || GD.fieldWhy(W, k)) return null; const n = GD.fieldAt(W, x, y), c = GD.fieldCost(W, k); if (!n || W.gold < c) return null;
  W.gold -= c; const f = { id: ++W.uid, k, F: GD.FIELD[k], ri: n.ri, d: n.d, x: n.x, y: n.y, st: 'ready', t: 0, n: 0, paid: c }; W.fields.push(f); return f;
};
GD.delField = (W, f) => { const i = W.fields.indexOf(f); if (i < 0) return 0; W.fields.splice(i, 1); const g = Math.floor(f.paid * GD.SELL); W.gold += g; return g; };
/** 領域的力量跟著攻勢變強(後面的攻勢還是有用) */
const gfFLv = W => Math.min(6, 1 + Math.max(0, GD.atkNo(W) - 1));
GD.ON.step.push((W, dt) => {
  GD.relink(W);
  W.fields.forEach(f => {
    const F = f.F; if (f.t > 0) f.t -= dt;
    if (f.st === 'on' && f.t <= 0) { f.st = 'cd'; f.t = F.cd * (1 - (W.tk.fieldCd || 0)); } else if (f.st === 'cd' && f.t <= 0) { f.st = 'ready'; W.ev.push({ k: 'fieldUp', x: f.x, y: f.y, em: F.em }); }
    if (f.st !== 'ready') return;
    const ps = W.pests.filter(p => !p.gone && p.hp > 0 && !p.trap && (F.air || !gdFly(p)) && Math.hypot(p.x - f.x, p.y - f.y) < F.r * .8); if (!ps.length) return;
    f.st = 'on'; f.t = F.dur; f.n++; if (F.zone) { const z = { k: F.zone, x: f.x, y: f.y, r: F.r, t: F.dur, t0: F.dur, lv: gfFLv(W), fid: f.id }; W.zones.push(z); }
    if (F.fx) W.pests.filter(p => !p.gone && p.hp > 0 && (F.air || !gdFly(p)) && Math.hypot(p.x - f.x, p.y - f.y) < F.r).forEach(p => { for (const [k, v] of GD.fxList(F.fx)) { const B = GD.FXB[k]; if (B && B.hit) B.hit(W, p, v, { x: f.x, y: f.y, D: {}, stat: { fx: new Set(), vs: {}, dur: 1 } }, 0); } });
    GD.ev(W, { k: 'field', x: f.x, y: f.y, r: F.r, n: F.n, em: F.em });
  });
});

/* ---------- 關卡奇效組合 ----------
 * 場上湊齊這一關的組合(L.combo 和 GD.LVCOMBO 補的),組合裡的塔傷害 ×1.2,並記進特殊事件燈。 */
GD.COMBO_K = 1.2;
GD.comboOn = W => (GD.lvCombos ? GD.lvCombos(W.L) : W.L.combo || []).filter(c => c.t.length > 1 && c.t.every(k => GD.hasNode(W, [k])));
GD.ON.tower.push((W, t) => {
  if (W._cbT !== W.towers.length) {
    W._cbT = W.towers.length; W._cb = new Set(); GD.comboOn(W).forEach(c => { c.t.forEach(k => W._cb.add(k)); const n = c.t.map(k => GD.TOWERS[k].n).join('+'); if (!(W._cbS = W._cbS || {})[n]) { W._cbS[n] = 1; GD.ev(W, { k: 'lvcombo', x: t.x, y: t.y, n, log: { n: '奇效組合', em: '🌟', what: n + ':傷害多兩成', why: '這一關特別適合這幾種塔一起用' } }); } });
  }
  if (W._cb.size && (t.parts || [t]).some(q => W._cb.has(q.k))) t.dm *= GD.COMBO_K;
});
