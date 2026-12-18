'use strict';
/* ===== 守護家園 核心(塔防):沒有畫面,node 也能跑(tools/gd_check.js 用它驗證每一關) =====
   - 害蟲沿著路線(折線)走向小鰻的家;碰到家門扣心,心歸零就輸。害蟲的「前進力」(hp)歸零就被捕捉,不是打死。
   - 塔蓋在建塔點上,自動對範圍內的害蟲起作用;英雄站在路上,害蟲走到英雄旁邊會先停下來攻擊英雄。
   - 狀態碰在一起會發生反應(GD.REACT),例如濕+冷=結冰、凍住+熱=融化。
   - 固定步長 1/60 秒、亂數有種子:同樣的操作一定得到同樣的結果。座標用像素(地圖 1000×560)。
   害蟲的數值放在 pests.js 的 PESTS[].td(和出門冒險共用同一份害蟲資料);關卡和地圖在 guard_lv.js。 */
const GD = { W: 1000, H: 560, DT: 1 / 60, ENG: 30, HERO_SPD: 110, REST: 10, SELL: .6 };

/** 有種子的亂數(mulberry32),回傳 0~1 */
GD.rnd = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

/**
 * 塔的資料。lv 陣列是第 1~3 級(第 4 級以後的特化在之後的小批加)。
 * @typedef {{n:string, em:string, sc:string, el:string, cost:number[], rng:number, rate:number, dmg:number[], aoe?:number, air?:boolean, d:string}} TowerDef
 * el:打到害蟲時給的狀態;aoe:範圍半徑(沒有 = 單一目標);air:false = 打不到會飛的;d:點塔時的說明
 * @type {Object<string, TowerDef>}
 */
GD.TOWERS = {
  water: { n: '噴水塔', em: '💧', sc: 'phys', el: 'water', cost: [50, 60, 80], rng: 120, rate: 1, dmg: [6, 9, 13], d: '噴水讓害蟲變濕' },
  cold: { n: '冰凍塔', em: '❄️', sc: 'phys', el: 'cold', cost: [60, 70, 90], rng: 110, rate: 1.2, dmg: [6, 9, 13], d: '吹冷氣讓害蟲變慢;濕的害蟲會結冰' },
  heat: { n: '火焰塔', em: '🔥', sc: 'phys', el: 'heat', cost: [60, 70, 90], rng: 110, rate: 1.1, dmg: [8, 12, 17], d: '熱氣讓害蟲一直沒力氣' },
  elec: { n: '閃電塔', em: '⚡', sc: 'phys', el: 'elec', cost: [70, 80, 100], rng: 120, rate: 1.2, dmg: [10, 15, 21], d: '電一下讓害蟲麻一下;濕的會導電' },
  wind: { n: '風車塔', em: '🌬️', sc: 'phys', el: 'wind', cost: [50, 60, 80], rng: 100, rate: 1.6, dmg: [4, 6, 9], aoe: 40, d: '把害蟲吹回去一點' },
  natural: { n: '天敵塔', em: '🐞', sc: 'eco', el: 'natural', cost: [60, 70, 90], rng: 100, rate: 1, dmg: [9, 13, 18], d: '請害蟲的天敵來幫忙,對怕牠的害蟲特別有效' },
  sticky: { n: '黏網塔', em: '🕸️', sc: 'eco', el: 'sticky', cost: [45, 55, 70], rng: 100, rate: 1.3, dmg: [4, 6, 9], aoe: 36, air: false, d: '黏住害蟲,讓牠走得很慢' },
  light: { n: '燈光塔', em: '💡', sc: 'eco', el: 'light', cost: [50, 60, 80], rng: 120, rate: 1.2, dmg: [5, 8, 11], d: '喜歡光的害蟲會被吸過來繞圈圈' },
  dark: { n: '暗影塔', em: '🌑', sc: 'magic', el: 'dark', cost: [60, 70, 90], rng: 100, rate: 1.5, dmg: [6, 9, 13], d: '害蟲在暗處迷路,往回走' },
  poison: { n: '毒霧塔', em: '🧪', sc: 'magic', el: 'poison', cost: [60, 70, 90], rng: 110, rate: 1.2, dmg: [2, 3, 4], aoe: 50, d: '毒霧讓害蟲慢慢沒力氣' },
  music: { n: '音樂塔', em: '🎵', sc: 'magic', el: 'music', cost: [60, 70, 90], rng: 110, rate: 4, dmg: [0, 0, 0], d: '範圍裡的害蟲停下來跳舞,沒有傷害' },
  sleep: { n: '睡眠塔', em: '💤', sc: 'magic', el: 'sleep', cost: [60, 70, 90], rng: 120, rate: 3, dmg: [0, 0, 0], d: '讓一隻害蟲睡著;被打到就醒' }
};
GD.TOWER_KEYS = Object.keys(GD.TOWERS);
GD.MAXLV = 3;   // shortcut: 第 1 小批只有 1~3 級,特化做好後改成 6(防治派 9)

/** 反應:n 名稱、em 圖示、d 第一次發生時的說明(查證過的知識句在第 2 小批的知識卡加) */
GD.REACT = {
  freeze: { n: '結冰', em: '🧊', d: '濕濕的害蟲碰到冷,結成冰,動不了' },
  melt: { n: '融化', em: '💦', d: '熱把冰融化了,害蟲又能動了' },
  conduct: { n: '導電', em: '⚡', d: '濕濕的身體會導電,電流傳到旁邊濕濕的害蟲' },
  steam: { n: '蒸氣霧', em: '🌫️', d: '水碰到熱變成水蒸氣,霧裡的害蟲走得很慢' },
  hotwind: { n: '熱風', em: '♨️', d: '風把熱吹開,旁邊的害蟲也熱起來' },
  scatter: { n: '吹散', em: '🍃', d: '風把霧吹散了,範圍變大,但很快就不見' },
  zapper: { n: '捕蚊燈', em: '🔦', d: '被光吸過來的蟲,再電一下:這就是捕蚊燈' },
  glue: { n: '膠變軟', em: '🫠', d: '黏膠遇熱變軟,黏不住了' },
  tired: { n: '跳累了', em: '🥱', d: '跳完舞累了,一睡就睡更久' },
  cancel: { n: '抵消', em: '🌗', d: '光照進暗處,光和暗抵消了' },
  harm: { n: '誤傷天敵', em: '⚠️', d: '毒霧也會傷害益蟲,天敵塔暫停了' }
};

/**
 * 英雄(第 1 小批只有兩隻鰻的基本攻擊;魔法、大絕招、升級在之後的小批)。
 * @typedef {{n:string, hp:number, rng:number, rate:number, dmg:number, el:string, fly?:boolean}} HeroDef
 * @type {Object<string, HeroDef>}
 */
GD.HEROES = {
  eelA: { n: '橘白條紋鰻', hp: 100, rng: 70, rate: .8, dmg: 10, el: 'elec' },
  eelB: { n: '白底黑斑鰻', hp: 120, rng: 80, rate: .9, dmg: 7, el: 'sticky' }
};

/* ---------- 路線 ---------- */
/** 折線 → { p 點, c 累積長度, len 總長 } */
GD.route = pts => { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { p: pts, c, len: c[c.length - 1] }; };
GD.at = (R, d) => {      // 路線上走了 d 像素的位置
  d = Math.max(0, Math.min(R.len, d)); let i = 1; while (i < R.c.length - 1 && R.c[i] < d) i++;
  const a = R.p[i - 1], b = R.p[i], f = (d - R.c[i - 1]) / ((R.c[i] - R.c[i - 1]) || 1); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
};
GD.near = (R, x, y) => {      // 離 (x,y) 最近的路線點:{ d 走了多遠, x, y, dist }
  let best = null;
  for (let i = 1; i < R.p.length; i++) {
    const [ax, ay] = R.p[i - 1], [bx, by] = R.p[i], vx = bx - ax, vy = by - ay, L2 = vx * vx + vy * vy || 1, f = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / L2));
    const px = ax + vx * f, py = ay + vy * f, dist = Math.hypot(x - px, y - py);
    if (!best || dist < best.dist) best = { d: R.c[i - 1] + Math.sqrt(L2) * f, x: px, y: py, dist };
  }
  return best;
};

/* ---------- 開局 ---------- */
/**
 * @param {object} L 關卡(guard_lv.js)
 * @param {{towers?:string[], heroes?:string[], seed?:number, shield?:number, pests?:object[], mod?:object}} o
 *   towers 這關能蓋的塔;heroes 帶的英雄;shield 再生護盾次數;pests 害蟲資料(預設全域 PESTS);mod 流派、科技樹加成
 */
GD.init = (L, o = {}) => {
  const M = GD.MAPS[L.map], pests = o.pests || (typeof PESTS !== 'undefined' ? PESTS : []);
  const W = {
    L, M, routes: M.routes.map(GD.route), t: 0, rnd: GD.rnd(o.seed || 7), gold: L.gold || 120, hearts: L.hearts || 5, maxHearts: L.hearts || 5,
    shield: o.shield || 0, allow: o.towers || GD.TOWER_KEYS, mod: Object.assign({ rx: 1, gold: 1, natural: 2, ctrl: 1, cost: 1 }, o.mod),
    PD: Object.fromEntries(pests.filter(p => p.td).map(p => [p.id, p])),
    towers: [], pests: [], heroes: [], zones: [], ev: [],
    wave: -1, waveT: L.prep || 12, queue: [], cap: { insect: 0, other: 0 }, capBy: {}, react: {}, reactN: 0,
    spd: 1, accel: 0, slowed: false, built: 0, maxTowers: 0, won: false, lost: false, uid: 0
  };
  (o.heroes || []).forEach((id, i) => {
    const D = GD.HEROES[id]; if (!D) return;
    const R = W.routes[0], rp = M.rally && M.rally[i] ? M.rally[i] : GD.at(R, R.len * (.55 + i * .12));
    W.heroes.push({ id, D, x: rp[0], y: rp[1], rx: rp[0], ry: rp[1], hp: D.hp, rest: 0, cd: 0 });
  });
  return W;
};
GD.cost = (W, k, lv) => Math.round(GD.TOWERS[k].cost[lv - 1] * W.mod.cost);
GD.waves = L => L.waves.length;

/* ---------- 玩家操作 ---------- */
GD.build = (W, si, k) => {
  const s = W.M.spots[si]; if (!s || W.towers.some(t => t.si === si) || !W.allow.includes(k)) return null;
  const c = GD.cost(W, k, 1); if (W.gold < c) return null;
  W.gold -= c; const t = { id: ++W.uid, k, D: GD.TOWERS[k], lv: 1, si, x: s[0], y: s[1], cd: 0, paid: c, pause: 0 };
  W.towers.push(t); W.built++; W.maxTowers = Math.max(W.maxTowers, W.towers.length); return t;
};
GD.upgrade = (W, t) => { if (t.lv >= GD.MAXLV) return false; const c = GD.cost(W, t.k, t.lv + 1); if (W.gold < c) return false; W.gold -= c; t.paid += c; t.lv++; return true; };
GD.sell = (W, t) => { const i = W.towers.indexOf(t); if (i < 0) return 0; W.towers.splice(i, 1); const g = Math.floor(t.paid * GD.SELL); W.gold += g; return g; };
GD.moveHero = (W, h, x, y) => { h.rx = Math.max(10, Math.min(GD.W - 10, x)); h.ry = Math.max(10, Math.min(GD.H - 10, y)); };
GD.setSpeed = (W, s) => { W.spd = s; if (s < 1) W.slowed = true; };
GD.callWave = W => {      // 提早放下一波:剩下的等待秒數 ×2 變成除害獎勵
  if (W.wave >= W.L.waves.length - 1 || W.queue.length) return 0;
  const bonus = W.wave >= 0 ? Math.floor(W.waveT * 2) : 0; W.gold += bonus; W.waveT = 0; return bonus;
};

/* ---------- 狀態與反應 ---------- */
const gdSt0 = () => ({ wet: 0, cold: 0, frozen: 0, heat: 0, stun: 0, sticky: 0, weak: 0, lure: 0, lost: 0, shade: 0, dance: 0, sleep: 0, danceN: 0, sleepN: 0, danced: -9, pushed: -9 });
function gdReact(W, r, x, y) { W.react[r] = (W.react[r] || 0) + 1; W.reactN++; W.ev.push({ k: 'react', r, x, y }); }
const gdIn = (W, p, k) => W.zones.find(z => (!k || z.k === k) && Math.hypot(p.x - z.x, p.y - z.y) < z.r);
function gdZone(W, k, x, y, r, t) { const z = W.zones.find(q => q.k === k && Math.hypot(q.x - x, q.y - y) < 20); if (z) { z.t = Math.max(z.t, t); return z; } const n = { k, x, y, r, t, t0: t }; W.zones.push(n); return n; }

/** 對害蟲 p 造成 dmg 點傷害並給狀態 el(反應在這裡發生)。src:塔或英雄 */
function gdHit(W, p, dmg, el, src) {
  if (p.gone) return;
  const s = p.st, rx = W.mod.rx, P = p.P.td, ctrl = W.mod.ctrl, plant = !!P.plant;
  let m = 1;
  switch (el) {
    case 'water':
      if (s.heat > 0 && !s.frozen) { s.heat = 0; gdZone(W, 'fog', p.x, p.y, 60, 4 * rx); gdReact(W, 'steam', p.x, p.y); }
      else s.wet = 4; break;
    case 'cold':
      if (s.wet > 0) { s.wet = 0; s.frozen = 2.5 * rx; s.cold = 0; gdReact(W, 'freeze', p.x, p.y); }
      else if (!s.frozen) s.cold = 2; break;
    case 'heat':
      if (s.frozen > 0) { s.frozen = 0; s.wet = 3; m = .5; gdReact(W, 'melt', p.x, p.y); break; }      // 熱拿去融冰,傷害變小;冰化成水,變回濕
      if (s.wet > 0) { s.wet = 0; gdZone(W, 'fog', p.x, p.y, 60, 4 * rx); gdReact(W, 'steam', p.x, p.y); }
      if (s.sticky > 0) { s.sticky = 0; gdReact(W, 'glue', p.x, p.y); }
      s.heat = 3; break;
    case 'elec':
      if (s.lure > 0) { m = 2; gdReact(W, 'zapper', p.x, p.y); }
      if (s.wet > 0) {
        let n = 0; W.pests.forEach(q => { if (q !== p && !q.gone && q.st.wet > 0 && n < 3 && Math.hypot(q.x - p.x, q.y - p.y) < 90) { n++; q.hp -= dmg * .7 * rx; q.st.stun = Math.max(q.st.stun, .3); W.ev.push({ k: 'zap', x: p.x, y: p.y, x2: q.x, y2: q.y }); } });
        if (n) gdReact(W, 'conduct', p.x, p.y);
      }
      s.stun = Math.max(s.stun, .3); break;
    case 'wind':
      if (!P.fly && W.t - s.pushed > 1.2) { p.d = Math.max(0, p.d - 24); s.pushed = W.t; }      // 1.2 秒內只吹退一次,疊很多座也不會永遠走不到
      if (s.heat > 0) { let n = 0; W.pests.forEach(q => { if (q !== p && !q.gone && Math.hypot(q.x - p.x, q.y - p.y) < 70) { q.st.heat = 3; n++; } }); if (n) gdReact(W, 'hotwind', p.x, p.y); }
      { const z = W.zones.find(q => !q.blown && Math.hypot(p.x - q.x, p.y - q.y) < q.r); if (z) { z.blown = 1; z.r *= 1.5; z.t *= .6; gdReact(W, 'scatter', z.x, z.y); } }
      break;
    case 'sticky':
      if (P.fly) break;
      if (s.heat > 0) { gdReact(W, 'glue', p.x, p.y); break; }      // 膠遇熱變軟,黏不住
      s.sticky = 3; break;
    case 'light':
      if (s.lost > 0) { s.lost = 0; gdReact(W, 'cancel', p.x, p.y); break; }
      if ((P.traits || []).includes('photo')) s.lure = 1.2; break;
    case 'dark':
      if (s.lure > 0) { s.lure = 0; gdReact(W, 'cancel', p.x, p.y); break; }
      if (plant) s.shade = 3; else s.lost = 1.2 * ctrl; break;
    case 'poison':
      s.weak = 4; gdZone(W, 'poison', p.x, p.y, 50, 3);
      W.towers.forEach(t => { if (t.k === 'natural' && t.pause <= 0 && Math.hypot(t.x - p.x, t.y - p.y) < 100) { t.pause = 3; gdReact(W, 'harm', t.x, t.y); } });      // 農藥也會傷害益蟲
      break;
    case 'natural':
      if ((P.weak || []).includes('natural')) m = W.mod.natural; break;
    case 'music':
      if (plant || s.frozen > 0 || s.sleep > 0) break;
      s.dance = Math.max(s.dance, 1.5 * ctrl * Math.pow(.5, s.danceN) * (src && src.lv ? 1 + (src.lv - 1) * .2 : 1)); s.danceN++; s.danced = W.t; break;
    case 'sleep':
      if (plant) break;
      { let d = 4 * ctrl * Math.max(.125, Math.pow(.6, s.sleepN)) * (src && src.lv ? 1 + (src.lv - 1) * .25 : 1); if (s.dance > 0 || W.t - s.danced < 2) { d *= 1.5; gdReact(W, 'tired', p.x, p.y); } s.sleep = Math.max(.5, d); s.sleepN++; }
      break;
  }
  if (s.shade > 0) m *= 2;
  if ((P.traits || []).includes('shell') && el !== 'heat') m *= .7;
  const dd = dmg * m;
  if (dd > 0) { p.hp -= dd; if (s.sleep > 0 && el !== 'sleep') s.sleep = 0; }      // 睡著被打到就醒
}
GD.hit = gdHit;

/* ---------- 每一步 ---------- */
function gdSpawn(W, id, ri) {
  const P = W.PD[id]; if (!P) return;
  const R = W.routes[ri || 0], [x, y] = GD.at(R, 0);
  W.pests.push({ uid: ++W.uid, id, P, ri: ri || 0, d: 0, x, y, hp: P.td.hp, max: P.td.hp, st: gdSt0(), eng: null, acd: 0 });
  W.ev.push({ k: 'spawn', id });
}
function gdWave(W) {
  W.wave++; const wv = W.L.waves[W.wave]; W.night = !!wv.night;
  wv.g.forEach(([id, n, gap = 1.2, delay = 0, ri = 0]) => { for (let i = 0; i < n; i++) W.queue.push({ at: W.t + delay + i * gap, id, ri }); });
  W.queue.sort((a, b) => a.at - b.at); W.waveT = W.L.gap || 10; W.ev.push({ k: 'wave', i: W.wave });
}
GD.step = W => {
  if (W.won || W.lost) return;
  const dt = GD.DT; W.t += dt; if (W.ev.length > 500) W.ev.splice(0, W.ev.length - 500);      // 畫面每格會把事件拿走;node 驗證時不拿,避免越堆越多
  if (W.spd > 1) W.accel += dt * (W.spd - 1) / .25;
  // 波次:這一波都出來了,倒數到 0 就放下一波
  if (!W.queue.length && W.wave < W.L.waves.length - 1) { W.waveT -= dt; if (W.waveT <= 0) gdWave(W); }
  while (W.queue.length && W.queue[0].at <= W.t) { const q = W.queue.shift(); gdSpawn(W, q.id, q.ri); }
  // 區域(霧、毒霧)
  W.zones.forEach(z => { z.t -= dt; }); W.zones = W.zones.filter(z => z.t > 0);
  // 英雄:走向集合點;沒力氣就回家休息
  const home = W.M.home;
  W.heroes.forEach(h => {
    if (h.rest > 0) { h.rest -= dt; h.x = home[0]; h.y = home[1]; if (h.rest <= 0) h.hp = h.D.hp; return; }
    const dx = h.rx - h.x, dy = h.ry - h.y, d = Math.hypot(dx, dy), v = GD.HERO_SPD * dt;
    if (d > 1) { h.x += dx / d * Math.min(v, d); h.y += dy / d * Math.min(v, d); }
  });
  // 害蟲
  W.pests.forEach(p => {
    const s = p.st, P = p.P.td;
    for (const k of ['wet', 'cold', 'frozen', 'heat', 'stun', 'sticky', 'weak', 'lure', 'lost', 'shade', 'dance', 'sleep']) if (s[k] > 0) s[k] = Math.max(0, s[k] - dt);
    if (s.heat > 0) p.hp -= 3 * dt;
    if (s.weak > 0) p.hp -= 4 * dt;
    if (gdIn(W, p, 'poison')) s.weak = Math.max(s.weak, .5);
    if (p.hp <= 0) return;
    const held = s.frozen > 0 || s.stun > 0 || s.dance > 0 || s.sleep > 0;
    // 先攻擊旁邊的英雄(被擋住就不走)
    if (p.eng && (p.eng.rest > 0 || Math.hypot(p.eng.x - p.x, p.eng.y - p.y) > GD.ENG + 8)) p.eng = null;
    if (!p.eng && !held) p.eng = W.heroes.find(h => h.rest <= 0 && Math.hypot(h.x - p.x, h.y - p.y) < GD.ENG) || null;
    if (p.eng) {
      if (!held) { p.acd -= dt; if (p.acd <= 0) { p.acd = 1; p.eng.hp -= P.atk * (s.weak > 0 ? .5 : 1); if (p.eng.hp <= 0) { p.eng.rest = GD.REST; p.eng.hp = 0; W.ev.push({ k: 'tired', id: p.eng.id }); } } }
      return;
    }
    if (held) return;
    let v = P.spd * W.spd;
    if (s.lure > 0) v = 0; else if (s.lost > 0) v = -.6 * P.spd;
    else { if (s.cold > 0) v *= .6; if (s.sticky > 0) v *= .5; if (gdIn(W, p, 'fog')) v *= .5; }
    p.d = Math.max(0, p.d + v * dt);
    const R = W.routes[p.ri];
    if (p.d >= R.len) {      // 碰到家門
      p.gone = 1;
      if (W.shield > 0) { W.shield--; W.ev.push({ k: 'leak', id: p.id, blocked: 1 }); }
      else { W.hearts = Math.round((W.hearts - (P.home || 1)) * 10) / 10; W.ev.push({ k: 'leak', id: p.id }); if (W.hearts <= 0) { W.hearts = 0; W.lost = true; W.ev.push({ k: 'lost' }); } }
      return;
    }
    [p.x, p.y] = GD.at(R, p.d);
  });
  // 塔
  W.towers.forEach(t => {
    if (t.pause > 0) { t.pause -= dt; return; }
    t.cd -= dt; if (t.cd > 0) return;
    const D = t.D, rng = D.rng * (1 + (t.lv - 1) * .08), dmg = D.dmg[t.lv - 1];
    const ok = p => !p.gone && p.hp > 0 && (D.air !== false || !p.P.td.fly) && Math.hypot(p.x - t.x, p.y - t.y) <= rng;
    if (t.k === 'music') {      // 每隔幾秒放一段音樂,範圍裡的都跳舞
      const ps = W.pests.filter(ok); if (!ps.length) return; t.cd = D.rate; ps.forEach(p => gdHit(W, p, 0, 'music', t)); W.ev.push({ k: 'pulse', x: t.x, y: t.y, r: rng }); return;
    }
    let cand = W.pests.filter(ok); if (!cand.length) return;
    if (t.k === 'sleep' && cand.some(p => p.st.sleep <= 0)) cand = cand.filter(p => p.st.sleep <= 0);      // 睡眠塔先找醒著的
    const tg = cand.reduce((a, b) => b.d > a.d ? b : a);      // 走最遠的那隻
    t.cd = D.rate; W.ev.push({ k: 'shot', tid: t.id, x: t.x, y: t.y, x2: tg.x, y2: tg.y, el: D.el });
    if (D.aoe) W.pests.filter(p => !p.gone && p.hp > 0 && (D.air !== false || !p.P.td.fly) && Math.hypot(p.x - tg.x, p.y - tg.y) <= D.aoe).forEach(p => gdHit(W, p, dmg, D.el, t));
    else gdHit(W, tg, dmg, D.el, t);
  });
  // 英雄攻擊
  W.heroes.forEach(h => {
    if (h.rest > 0) return;
    if (!W.pests.some(p => p.eng === h)) h.hp = Math.min(h.D.hp, h.hp + 2 * dt);      // 沒被攻擊時慢慢回力氣
    h.cd -= dt; if (h.cd > 0) return;
    const tg = W.pests.filter(p => !p.gone && p.hp > 0 && Math.hypot(p.x - h.x, p.y - h.y) <= h.D.rng).sort((a, b) => (b.eng === h) - (a.eng === h) || b.d - a.d)[0];
    if (!tg) return; h.cd = h.D.rate; W.ev.push({ k: 'shot', hid: h.id, x: h.x, y: h.y, x2: tg.x, y2: tg.y, el: h.D.el }); gdHit(W, tg, h.D.dmg, h.D.el, h);
  });
  // 捕捉
  W.pests.forEach(p => {
    if (p.gone || p.hp > 0) return; p.gone = 1;
    const P = p.P.td; W.cap[P.cls === 'insect' ? 'insect' : 'other']++; W.capBy[p.id] = (W.capBy[p.id] || 0) + 1; W.gold += Math.round(P.reward * W.mod.gold);
    W.ev.push({ k: 'cap', id: p.id, cls: P.cls, x: p.x, y: p.y });
  });
  W.pests = W.pests.filter(p => !p.gone);
  if (!W.lost && W.wave >= W.L.waves.length - 1 && !W.queue.length && !W.pests.length) { W.won = true; W.ev.push({ k: 'won' }); }
};

/* ---------- 星星 ---------- */
/** 第 3 顆星的條件:k react 觸發反應 n 次/react1 某種反應 r 觸發 n 次/nohero 不帶英雄/accel 加速秒數 n/towers 同時最多 max 座塔/full 心都沒掉 */
GD.star3txt = c => ({ react: () => '觸發反應 ' + c.n + ' 次', react1: () => '觸發「' + GD.REACT[c.r].n + '」' + c.n + ' 次', nohero: () => '不帶英雄過關', accel: () => '把害蟲調快,累積 ' + c.n + ' 加速秒數', towers: () => '同時最多只有 ' + c.max + ' 座塔', full: () => '一顆心都沒掉' })[c.k]();
GD.star3ok = (W, c, heroes) => ({ react: () => W.reactN >= c.n, react1: () => (W.react[c.r] || 0) >= c.n, nohero: () => !heroes, accel: () => W.accel >= c.n, towers: () => W.maxTowers <= c.max, full: () => W.hearts >= W.maxHearts })[c.k]();
/** 結算:分開算的三顆星 → { n 做到幾項, ok2 心超過一半, ok3 做到任一條件, hit3 做到的條件 } */
GD.judge = (W, heroes) => {
  const ok2 = W.hearts > W.maxHearts / 2, hit3 = (W.L.star3 || []).find(c => GD.star3ok(W, c, heroes)) || null, ok3 = !!hit3;
  const n = W.slowed ? 0 : (ok2 ? 1 : 0) + (ok3 ? 1 : 0);
  return { n, ok2: !W.slowed && ok2, ok3: !W.slowed && ok3, hit3 };
};

/* ---------- 自動建塔的玩家(驗證用,冒煙測試也用) ---------- */
/** 每個建塔點能蓋到多少路線(每 10 像素取一點,算在 r 範圍內的點數) */
GD.coverage = (W, r = 115) => W.M.spots.map(([x, y]) => W.routes.reduce((a, R) => { let n = 0; for (let d = 0; d < R.len; d += 10) { const [px, py] = GD.at(R, d); if (Math.hypot(px - x, py - y) <= r) n++; } return a + n; }, 0));
/** 每 0.5 秒想一次:有空的好位置就照順序輪流蓋 kinds 裡的塔,不然升級最便宜的那座 */
GD.bot = (W, kinds) => {
  if (!W._bot) { const cov = GD.coverage(W); W._bot = { order: cov.map((c, i) => [c, i]).sort((a, b) => b[0] - a[0]).filter(a => a[0] > 0).map(a => a[1]), next: 0, k: 0 }; }
  const B = W._bot; if (W.t < B.next) return; B.next = W.t + .5;
  if (!kinds.length) return;
  const k = kinds[B.k % kinds.length], free = W.towers.length < (W._maxT || 99) ? B.order.find(i => !W.towers.some(t => t.si === i)) : null;
  if (free != null && W.gold >= GD.cost(W, k, 1)) { if (GD.build(W, free, k)) B.k++; return; }
  const up = W.towers.filter(t => t.lv < GD.MAXLV).sort((a, b) => GD.cost(W, a.k, a.lv + 1) - GD.cost(W, b.k, b.lv + 1))[0];
  if (up && (free == null || W.towers.length >= 3)) GD.upgrade(W, up);
};
/** 跑完一整關(驗證用):回傳 { won, hearts, stars, W } */
GD.sim = (L, o = {}) => {
  const W = GD.init(L, o), kinds = o.towers || [], heroes = (o.heroes || []).length; if (o.spd) GD.setSpeed(W, o.spd); W._maxT = o.maxT;
  for (let i = 0; i < 60 * 60 * 15 && !W.won && !W.lost; i++) { if (kinds.length && !o.idle) GD.bot(W, kinds); if (W.wave < 0 && W.t >= 2) GD.callWave(W); GD.step(W); }
  return { won: W.won, hearts: W.hearts, J: GD.judge(W, heroes), W };
};
