'use strict';
/* ===== 守護家園 英雄自動戰鬥(不碰畫面,node 也能跑) =====
   W.auto = true 就由電腦指揮英雄;每 GD.AUTO.every 秒看一次「現在」的戰場,替每位英雄選站位、目標、要不要放招式。
   不記得以前做過什麼,所以隨時開、隨時關都可以。畫面的按鈕在 guard_ui.js;模擬用 GD.sim(L, { auto: true })。
   規則不寫死塔和英雄:傷害、反應、音樂塔這些加成,都是拿「影子戰場」(shadow)照 guard.js 的真規則試打一次量出來的,
   所以改數值、加新塔、加新反應,這裡不用改。加新英雄:在 GD.AUTO.skill 補一列招式標籤。
   guard_data.js 比這個檔晚載入,可以用 Object.assign(GD.AUTO, {...}) 蓋掉設定。 */

/**
 * 一個招式的標籤(數值和範圍照 GD.HEROES、GD.SKR,這裡只寫「是什麼招式、對誰有用」)。
 * @typedef {Object} AutoSkill
 * @property {('SURVIVAL'|'HEAL'|'SINGLE_BURST'|'AOE_DMG'|'CC')[]} t 標籤,照順序判斷,有一個成立就放
 * @property {('self'|'hero'|'tower'|'home')[]} [heal] HEAL 補得到誰(tower 自動跳過 hp 0 的無敵塔;home 是家的心)
 * @property {1} [all] 不管多遠都補得到(GD.skillR 是別的效果的範圍)
 * @property {1} [revive] 正在休息的英雄也救得回來
 * @property {1} [ground] 只對地面的害蟲有用
 * @property {string} [only] 只對這一類害蟲(td.cls)有用
 * @property {number} [road] 害蟲走的路要離英雄這麼近才有用(像素)
 * @property {1} [risk] 會把害蟲引到自己身上:力氣夠才放
 */
GD.AUTO = {
  every: .25,          // 幾秒想一次
  hold: 5,             // 玩家自己指揮過的英雄,幾秒內不搶
  retreat: .3,         // 力氣低於幾成:全力撤退
  safe: .6,            // 力氣高於幾成:不怕被咬(中間慢慢變化,才不會在門檻附近來回跑)
  ranged: 2.5,         // 攻擊範圍是害蟲咬人距離的幾倍以上,就算遠程英雄(不去擋路)
  near: 600,           // 離家幾像素以內的害蟲開始加急
  heal: { one: .5, many: .7, n: 2 },                 // 補血:一個目標低於 one,或 n 個目標低於 many
  aoe: { mag: 3, ult: 4 },                           // 範圍傷害、控場:至少罩到幾隻
  threat: { spd: 70, hp: 150, home: 200 },           // 高威脅:走得快、前進力上限高(菁英)、離家近,符合一個就算
  wait: .25,                                         // 害蟲還沒走進能連動的塔的範圍:現在去打牠只算幾成(等牠進來再一起打)
  burst: { left: .4, mul: 1 },                       // 單體爆發:菁英剩幾成以上、傷害倍率大於多少才放
  danger: 120,                                       // 保命招式:幾像素內有害蟲才放
  /** 站位評分的權重 */
  w: { atk: 3, more: .3, far: 1.2, home: 1.5, block: 1.2, risk: 3, retal: 4, syn: 2.5, calm: .2, buff: 2, help: 2, safe: 3, cover: 1.5, travel: .25, stay: .4, spread: 1.5 },
  /** 反應對「塔和英雄一起打」是好(正)是壞(負);誰和誰會起反應是試打出來的,不用寫 */
  rx: { freeze: 1, conduct: 1, hotwind: 1, zapper: 1, burn: 1, expand: 1, tired: 1, steam: .5, solid: .5, scatter: 0, melt: -1, glue: -1, cancel: -1, oilfire: -1, harm: -1,
    shatter: 1, mud: .5, scorch: .5, crystal: 1, douse: -1, ground: -1, purify: -1 },
  brk: { def: 2, w: .8 },                            // 破防優先:防禦至少多少、還沒被破防的,值得打的分數多幾成(只有打得出破防的英雄)
  off: .4,                                           // 被推離道路、正在走回來的害蟲:威脅只算幾成
  field: .35,                                        // 害蟲快走到、或正在好了(發動中)的戰術領域:多幾成,在那裡攔截
  /** 個別英雄的打法:{ 英雄: { retreat: .4, w: { block: 0 } } },沒寫的用上面的 */
  hero: {},
  /** @type {Object<string, {mag?:AutoSkill, ult?:AutoSkill}>} */
  skill: {
    eelA: { mag: { t: ['AOE_DMG', 'CC'] }, ult: { t: ['CC'], ground: 1 } },
    eelB: { mag: { t: ['HEAL'], heal: ['self', 'hero', 'tower', 'home'] }, ult: { t: ['SURVIVAL', 'HEAL'], heal: ['self', 'hero'], all: 1, revive: 1 } },
    mochi: { mag: { t: ['AOE_DMG'], only: 'insect' }, ult: { t: ['HEAL', 'CC'], heal: ['self', 'hero'], all: 1 } },
    biscuit: { mag: { t: ['SURVIVAL', 'HEAL'], heal: ['self', 'hero'] }, ult: { t: ['HEAL'], heal: ['self', 'hero', 'tower'] } },
    dot: { mag: { t: ['CC'], ground: 1, road: 45, risk: 1 }, ult: { t: ['AOE_DMG', 'CC'], ground: 1 } }
  }
};

{
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const says = (W, p, k, o) => p.tr.some(T => T[k] && T[k](W, p, o) === false);      // 特性說「不」(看不到、不咬)
  const cfg = h => { const o = GD.AUTO.hero[h.id]; return o ? Object.assign({}, GD.AUTO, o, { w: Object.assign({}, GD.AUTO.w, o.w) }) : GD.AUTO; };

  /** 影子戰場:讀得到 W 的一切,但事件、反應、區域、快取都寫在自己身上,試打不會動到真的戰場。
   *  科技樹只留「給害蟲的特性」那幾個(熱脹冷縮…);其他的(連擊第幾下…)是一時的,不算進長期的評估 */
  const shadow = (W, o) => {
    const V = Object.create(W); for (const k in W) if (k[0] === '_') V[k] = undefined;
    return Object.assign(V, { ev: [], log: [], react: {}, zones: [], objs: [], pests: [], towers: [], heroes: [], queue: [], fields: [], links: [], rnd: () => .5, tk: Object.fromEntries(Object.keys(GD.TECH_TR).filter(k => W.tk[k]).map(k => [k, W.tk[k]])) }, o);
  };
  /** 英雄打這隻害蟲一下,實際傷害是攻擊力的幾倍(克制、防禦、抗性、殼、現在的狀態全部算進去);spread:連傳到旁邊的(導電…)一起加總 */
  GD.autoMul = (W, h, p, spread) => {
    const copy = q => Object.assign({}, q, { st: Object.assign({}, q.st), hp: 1e6 }), q = copy(p), V = shadow(W, { pests: [q].concat(spread ? W.pests.filter(o => o !== p && !o.gone && o.hp > 0 && dist(o, p) < 130).map(copy) : []) });
    GD.hit(V, q, 10, h.D.el, h); return V.pests.reduce((a, o) => a + 1e6 - o.hp, 0) / 10;
  };
  /** 一座塔和一位英雄打同一種害蟲:-1(互相抵消)~ 1(互相加強),0 = 沒有影響 */
  const pair = (W, h, t, id) => {
    const S = GD.AUTO.rx, fresh = () => { const V = shadow(W, { towers: [Object.create(t)] }); for (let i = 0; i < 2; i++) GD.spawn(V, id, 0); V.pests.forEach(p => { p.x = t.x; p.y = t.y; p.hp = 1e6; }); return V; };
    const byT = V => V.pests.forEach(p => {
      GD.hit(V, p, 0, t.stat.el, t);
      [t.stat.el, (t.stat.zone || [])[0]].forEach(k => { const Z = GD.ZONE[k]; if (Z && Z.tick) Z.tick(V, p, { k, x: p.x, y: p.y, r: 50, t: 1, by: t }, GD.DT); });
    });
    const byH = V => { const p = V.pests[0], a = p.hp; GD.hit(V, p, 10, h.D.el, h); return a - p.hp; };
    const rx = V => Object.keys(V.react).reduce((a, r) => a + (S[r] || 0), 0);
    const V = fresh(); byT(V); V.react = {};
    const s = V.pests[0].st, had = Object.keys(s).filter(k => s[k] > 0), up = byH(V) / (byH(fresh()) || 1);      // up:塔先打過以後,英雄的傷害變幾倍
    let v = rx(V);
    if (!Object.keys(V.react).length) v = had.some(k => s[k] <= 0) && up < 1.5 ? -1 : clamp((up - 1) / 2, -.5, .5);      // 沒有反應,可是把塔給的狀態洗掉了(例如吵醒睡著的)
    const U = fresh(); byH(U); U.react = {}; byT(U);      // 反過來:英雄先打、塔再打
    return clamp(v + rx(U), -1, 1);
  };
  /** 塔 t 和英雄 h 的相性(-1~1):場上的害蟲(沒有就用這一關會來的)試打平均,加上關卡的奇效組合、編輯器的塔×英雄互動 */
  GD.autoSyn = (W, h, t) => {
    let v = 0;
    if (!t.D.pol && !t.D.idle && t.stat.el) {
      const live = W.pests.map(p => p.id), ids = live.length ? live : [...new Set(W.L.waves.flatMap(w => w.g.map(g => g[0])))].filter(id => W.PD[id]);
      const C = W._auSyn = W._auSyn || {};      // 只記「規則」試打的結果(同樣的組合一定一樣),不是戰況
      ids.forEach(id => { const k = [h.id, t.id, t.lv, id].join('|'); v += (k in C ? C[k] : (C[k] = pair(W, h, t, id))) / ids.length; });
    }
    if ((W.L.combo || []).some(c => c.h && c.h[h.id] === t.k)) v += 1;
    const I = (GD.INTERACTIONS || {})['th:' + t.k + '+' + h.id];
    if (I) v += GD.parseBonus(I.bonus).dmg < 1 ? -1 : 1;
    return clamp(v, -1, 1);
  };
  /** 英雄站在 (x, y) 吃到的加成(音樂塔、花蜜…;V 是帶著真塔的影子戰場):跑一次 GD.ON.hero 接點看數值變多少 */
  const buffAt = (V, h, x, y) => {
    const q = Object.assign(Object.create(h), { x, y, dm: 1, vk: 1, am: 1, reg: 0, uk: 1, bk: 1, cmd: 0, _mc: 0, hp: Math.min(h.hp, h.D.hp - 1) }), hp = q.hp;
    for (const f of GD.ON.hero) f(V, q);
    const reg = q.reg + (q.hp - hp) / GD.DT;      // 每秒多回(或少掉)幾點力氣
    return q.dm / q.am - 1 + reg * .05 * (2 - h.hp / h.D.hp) + .3 * (q.uk - 1) + .3 * (q.vk - 1) + .5 * (1 - q.bk);
  };

  /** 這隻害蟲現在會不會咬人:0 不會、1 會、2 腳動不了但還會反擊(凍僵、網住)。條件和 GD.step 的 held/mute/fight 一樣,那邊改這裡也要改 */
  const bites = (W, p, h) => {
    const s = p.st; if (p.trap || h.D.fly || says(W, p, 'bite', h) || s.stun > 0 || s.sleep > 0 || s.dance > 0 || s.check > 0) return 0;
    if (s.frozen > 0) return s.frzPre > 0 ? 2 : 0;
    if (p.off) return 0;      // 正在走回路上:不會咬人
    return s.glued > 0 || s.root > 0 ? (GD.FRZ.glued > 0 ? 2 : 0) : 1;
  };
  const heldNow = p => ['frozen', 'stun', 'dance', 'sleep', 'glued', 'check', 'root'].some(k => p.st[k] > 0);
  const reach = p => (p.P.td.rng || GD.ENG) + 8;
  const homeLeft = (W, p) => W.routes[p.ri].len - p.d;
  const threat = (W, p) => { const T = GD.AUTO.threat; return !p.off && p.P.td.spd >= T.spd || p.max >= T.hp || homeLeft(W, p) <= T.home; };
  /** 要顧的東西:英雄、有血量的塔(有 paid = 塔;hp 0 的是無敵塔,不算)、家的心 → { x, y, f 剩幾成, all 不看距離 } */
  const wards = (W, h, A) => {
    const H = A.heal || [], out = [];
    W.heroes.forEach(q => { if (H.includes(q === h ? 'self' : 'hero') && (q.rest <= 0 || A.revive)) out.push({ x: q.x, y: q.y, f: q.rest > 0 ? 0 : q.hp / q.D.hp, self: q === h }); });
    if (H.includes('tower')) W.towers.forEach(t => { if (t.paid !== undefined && t.hpM > 0 && t.hp > 0) out.push({ x: t.x, y: t.y, f: t.pause > 0 ? Math.min(t.hp / t.hpM, GD.AUTO.heal.one - .01) : t.hp / t.hpM }); });      // 累了、被毒霧暫停的塔要淨化:當成很低
    if (H.includes('home')) out.push({ x: h.x, y: h.y, f: W.hearts / W.maxHearts, all: 1 });
    return out;
  };
  /** 這位英雄打一下,會讓害蟲被破防嗎(試打一次看 GD.breakOf 有沒有變大;同樣的攻擊只試一次):[物防, 魔防] */
  const cracks = (W, h) => {
    const C = W._auBrk = W._auBrk || {}, k = h.id + '|' + (h.hk ? h.hk.I.n : ''); if (C[k]) return C[k];
    const V = shadow(W), id = Object.keys(W.PD)[0]; GD.spawn(V, id, 0); const p = V.pests[0]; p.hp = 1e6; p.x = h.x; p.y = h.y;
    GD.hit(V, p, 1, h.D.el, h); if (GD.heroHit) GD.heroHit(V, h, p, 1); const b = GD.breakOf(p.st, 1); return (C[k] = [b[0] > 0, b[1] > 0]);
  };
  /** 高防禦、還沒被破防的害蟲:會破防的英雄先打牠,讓別的塔打得更痛 */
  const crack = (W, h, p) => { const [a, b] = cracks(W, h), [x, y] = GD.breakOf(p.st, 1), T = p.P.td, D = GD.AUTO.brk.def, shell = (T.traits || []).includes('shell'); return (a && x <= 0 && ((T.pDef || 0) >= D || shell)) || (b && y <= 0 && (T.mDef || 0) >= D); };
  /** 害蟲在好了(或發動中)的戰術領域裡、或快走到了 */
  const atField = (W, p) => (W.fields || []).some(f => f.st !== 'cd' && f.ri === p.ri && (f.F.air || !GD.fly(p)) && p.d <= f.d + f.F.r && p.d > f.d - f.F.r - 60);
  const ready = (h, kind) => kind === 'mag' ? GD.magReady(h) : h.rest <= 0 && h.en >= 100;

  /** 這個招式現在值不值得放:回傳 { x, y, r, tag } 或 null。只看標籤和數值,不看是哪位英雄 */
  GD.autoSkill = (W, h, kind, mul = p => GD.autoMul(W, h, p)) => {
    const A = (GD.AUTO.skill[h.id] || {})[kind], C = cfg(h); if (!A || !W.pests.length || !ready(h, kind)) return null;
    const aim = !!h.D[kind].aim, r0 = GD.skillR(h, kind), R = A.all ? Infinity : r0, me = [h.x, h.y], f0 = h.hp / h.D.hp;
    const foes = W.pests.filter(p => !p.gone && p.hp > 0 && !p.trap && !(A.ground && GD.fly(p)) && (!A.only || p.P.td.cls === A.only) && (!A.road || GD.near(W.routes[p.ri], h.x, h.y).dist <= A.road));
    const out = (tag, x, y) => ({ tag, x, y, r: r0 || 40 });
    for (const tag of A.t) {
      if (tag === 'SURVIVAL') { if (f0 < C.retreat && W.pests.some(p => bites(W, p, h) && dist(p, h) < C.danger)) return out(tag, ...(aim ? [h.rx, h.ry] : me)); }
      else if (tag === 'HEAL') {
        const T = wards(W, h, A).filter(t => t.f < C.heal.many);
        const at = !aim || A.all ? [aim ? [h.rx, h.ry] : me] : T.flatMap((a, i) => T.slice(i).map(b => [(a.x + b.x) / 2, (a.y + b.y) / 2]));      // 圓心:每個目標、每兩個目標的中間
        let best = null, bv = 0;
        at.forEach(([x, y]) => { const on = T.filter(t => t.all || (t.self && !aim) || Math.hypot(t.x - x, t.y - y) <= R), v = on.reduce((a, t) => a + 1 - t.f, 0); if (v > bv && (on.length >= C.heal.n || on.some(t => t.f < C.heal.one))) { bv = v; best = [x, y]; } });
        if (best) return out(tag, ...best);
      } else if (tag === 'SINGLE_BURST') {
        const p = foes.filter(p => p.max >= C.threat.hp && p.hp / p.max >= C.burst.left && (aim || dist(p, h) <= R) && mul(p) > C.burst.mul).sort((a, b) => b.hp - a.hp)[0];
        if (p) return out(tag, p.x, p.y);
      } else {      // AOE_DMG、CC
        if (A.risk && f0 < C.safe) continue;
        const ps = foes.filter(p => tag === 'CC' ? !heldNow(p) : p.st.sleep <= 0 && mul(p) > .3), big = new Set(ps.filter(p => threat(W, p) && p.hp > h.D.dmg * 2));      // 已經動不了的不用再控;快沒力氣的不值得
        let best = null, bv = 0;
        (aim ? ps.map(p => [p.x, p.y]) : [me]).forEach(([x, y]) => { const on = ps.filter(p => Math.hypot(p.x - x, p.y - y) <= R), b = on.some(p => big.has(p)), v = on.length + (b ? 2 : 0); if (v > bv && (b || on.length >= C.aoe[kind])) { bv = v; best = [x, y]; } });
        if (best) return out(tag, ...best);
      }
    }
    return null;
  };

  /** 選站位:周圍取樣、路上取樣、目標旁邊、塔後面,各自算分,回傳最高分的 [x, y] */
  const post = (W, h, val, best, syn, wait) => {
    const C = cfg(h), w = C.w, D = h.D, f = h.hp / D.hp, low = D.fly ? 0 : clamp((C.safe - f) / (C.safe - C.retreat), 0, 1), far = D.rng >= C.ranged * GD.ENG, minR = D.minRng || 0;
    const foes = W.pests.filter(p => val.has(p)), biters = foes.map(p => [p, bites(W, p, h)]).filter(b => b[1]);
    const road = W._auRoad = W._auRoad || W.routes.flatMap(R => Array.from({ length: Math.floor(R.len / 40) }, (_, i) => { const [x, y] = GD.at(R, i * 40 + 20); return { x, y }; })).filter(q => q.x > 10 && q.x < GD.W - 10);
    const V = W.towers.length ? shadow(W, { towers: W.towers }) : null;
    const helpers = ['mag', 'ult'].map(k => [k, (GD.AUTO.skill[h.id] || {})[k]]).filter(([k, A]) => A && A.t.includes('HEAL') && !A.all && !h.D[k].aim && ready(h, k)).map(([k, A]) => [GD.skillR(h, k) * .9, wards(W, h, A).filter(t => !t.self && !t.all && t.f < C.heal.many)]);
    const cand = [[h.rx, h.ry], [h.x, h.y]], ring = (x, y, r, n) => { for (let i = 0; i < n; i++) cand.push([x + r * Math.cos(i * 2 * Math.PI / n), y + r * Math.sin(i * 2 * Math.PI / n)]); };
    ring(h.x, h.y, 50, 8); ring(h.x, h.y, 110, 8); road.forEach((q, i) => { if (i % 2) cand.push([q.x, q.y]); });
    if (best) { ring(best.x, best.y, Math.max(minR + 10, D.rng * .8), 8); const [x, y] = GD.at(W.routes[best.ri], best.d + 25); cand.push([x, y]); }
    if (low > 0) W.towers.forEach(t => { const q = best || W.M.home && { x: t.x * 2 - W.M.home[0], y: t.y * 2 - W.M.home[1] }, d = dist(t, q) || 1; cand.push([t.x + (t.x - q.x) / d * 55, t.y + (t.y - q.y) / d * 55]); });      // 塔的後面
    let top = null, tv = -Infinity; const k = best && wait(best) ? C.wait : 1;
    cand.forEach(([cx, cy], i) => {
      const x = clamp(cx, 10, GD.W - 10), y = clamp(cy, 10, GD.H - 10), c = { x, y }, n = W.routes.map((R, ri) => Object.assign(GD.near(R, x, y), { ri })).sort((a, b) => a.dist - b.dist)[0];
      let v = (i ? 0 : w.stay) - w.travel * dist(h, c) / 100;
      // 打得到誰:留在最小射程外、範圍內
      if (best) {
        const on = foes.filter(p => { const d = dist(p, c); return d >= minR + 5 && d <= D.rng * .95; }).map(p => val.get(p)).sort((a, b) => b - a);
        if (on.length) v += w.atk * k * on[0] / val.get(best) + w.more * k * Math.min(4, on.length - 1);
        const d = dist(best, c); v -= w.far * k * Math.min(2, (Math.max(0, d - D.rng * .9) + Math.max(0, minR + 5 - d)) / 100);      // 最多扣 2 倍:還很遠就在能連動的塔旁邊等
      } else v += w.cover * road.filter(q => dist(q, c) <= D.rng).length * 40 / (D.rng * 3);      // 沒有害蟲:先站到照顧得到最多路的地方
      // 近戰、力氣夠:站在路上擋住還沒走過來的害蟲
      if (!far && !D.fly && n.dist < 12 && (!best || foes.some(p => p.ri === n.ri && p.d < n.d + 10 && n.d - p.d < 250 && !GD.fly(p)))) v += w.block * (1 - low);
      // 會被咬的地方
      biters.forEach(([p, b]) => {
        if (dist(p, c) >= reach(p)) return; const P = p.P.td;
        v -= w.risk * (.3 + 3 * low) * Math.min(1, GD.hurt(GD.patk(P) * p.grow, GD.shares(P), P, D) * 5 / h.hp);
        if (b === 2 && (far || low > 0)) v -= w.retal * Math.max(low, far ? 1 : 0);      // 腳動不了但會反擊的:遠程、沒力氣的英雄不要靠近
      });
      if (low > 0) {
        if (best && n.dist < GD.ENG + 8) v -= w.risk * low;      // 害蟲會走過來的路邊
        v += w.safe * low * Math.min(1, Math.min(...biters.map(([p]) => dist(p, c)), 200) / 200);
      }
      // 塔:互相加強的靠近、會互相抵消的離遠一點、沒影響的分開站
      let good = 0, bad = 0, calm = 0;
      syn.forEach(([t, s]) => {
        const d = dist(t, c); if (GD.onTower(t, c.x, c.y, t.fp ? 0 : 16)) v -= 1;      // 不要站在塔上面(會點不到塔)
        const lap = clamp((t.stat.rng + D.rng - d) / (2 * Math.min(t.stat.rng, D.rng) || 1), 0, 1); if (!lap) return;      // 兩個範圍重疊多少
        if (s > .05) good += s * lap; else if (s < -.05) bad -= s * lap; else calm = Math.max(calm, lap);
        if (low > 0 && s >= 0) v += low * lap * .5;
      });
      v += w.syn * (Math.min(1.5, good) - Math.min(1.5, bad)) + w.calm * calm + (V ? w.buff * buffAt(V, h, x, y) : 0);
      if (W.tk.heroAura && W.towers.some(t => dist(t, c) <= 80)) v += w.syn * W.tk.heroAura;      // 科技樹「英雄光環」
      helpers.forEach(([r, T]) => T.forEach(t => { if (dist(t, c) <= r) v += w.help * (1 - t.f) * (1 - low); }));
      W.heroes.forEach(q => { if (q !== h && q.rest <= 0 && Math.hypot(q.rx - x, q.ry - y) < 45) v -= w.spread; });
      if (v > tv) { tv = v; top = [x, y]; }
    });
    return top;
  };

  /** 替每位英雄(only:只有這位)想一次;W.auto 開著時由下面的接點呼叫 */
  GD.auto = (W, only) => {
    W.heroes.forEach(h => {
      if (only && h !== only) return;
      h.tgt = null; if (h.rest > 0 || h.hold > W.t) return;      // 休息中;玩家剛剛自己指揮過
      const C = cfg(h), memo = new Map(), mul = p => { if (!memo.has(p)) memo.set(p, GD.autoMul(W, h, p)); return memo.get(p); };
      const syn = W.towers.map(t => [t, GD.autoSyn(W, h, t)]), val = new Map();
      const along = f => syn.filter(([, s]) => f(s)).map(([t]) => [t, W.routes.map(R => GD.near(R, t.x, t.y))]), pals = along(s => s > .05), foesT = along(s => s < -.05);
      const clash = p => foesT.some(([t, N]) => dist(t, p) <= t.stat.rng || (N[p.ri].dist < t.stat.rng && p.d < N[p.ri].d));      // 會互相抵消的塔就在這裡或還在前面:留給那座塔,去攔已經走過去的
      // 能互相加強的塔最密的那一座(一樣密就選前面的):在那裡等害蟲聚過來,導電這種要好幾隻的反應才發生得了
      const hub = pals.map(([t, N]) => { const n = N.slice().sort((a, b) => a.dist - b.dist)[0]; return { t, N, n: pals.filter(([u]) => dist(t, u) < (t.stat.rng + u.stat.rng) / 2).length, d: n.d }; }).filter(o => o.N.some(n => n.dist < o.t.stat.rng)).sort((a, b) => b.n - a.n || a.d - b.d)[0];
      const wait = p => !!hub && dist(hub.t, p) > hub.t.stat.rng && hub.N[p.ri].dist < hub.t.stat.rng && p.d < hub.N[p.ri].d;      // 還沒走到那裡
      W.pests.forEach(p => {
        if (p.gone || p.hp <= 0 || says(W, p, 'seen', h)) return;
        const m = GD.autoMul(W, h, p, 1), hurry = 1 + C.w.home * Math.max(0, 1 - homeLeft(W, p) / C.near);
        const mate = syn.reduce((a, [t, s]) => (dist(t, p) <= t.stat.rng ? a + s : a), 0);      // 在能互相加強的塔的範圍裡:一起打;會抵消的:留給那座塔
        val.set(p, Math.max(.01, m * hurry * (wait(p) || clash(p) ? C.wait : 1) * (1 + .5 * clamp(mate, -1, 1)) * (p.off ? C.off : 1) * (crack(W, h, p) ? 1 + C.brk.w : 1) * (W.fields && W.fields.length && atField(W, p) ? 1 + C.field : 1) * (p.trap ? .1 : 1) * (p.st.sleep > 0 && m < 1.5 ? .2 : 1)));      // 關在籠子裡的不急;睡著的不要吵醒
      });
      const pick = (ps, f) => ps.reduce((a, p) => { const v = f(p); return !a || v > a[1] ? [p, v] : a; }, null);
      const inR = [...val.keys()].filter(p => { const d = dist(p, h); return d <= h.D.rng && d >= (h.D.minRng || 0); });
      h.tgt = (pick(inR, p => val.get(p)) || [null])[0];
      const best = (pick([...val.keys()], p => val.get(p) / (1 + dist(p, h) / 300)) || [null])[0];      // 要過去打誰:值得打、又不會太遠
      const [x, y] = post(W, h, val, best, syn, p => wait(p) || clash(p)); if (Math.hypot(x - h.rx, y - h.ry) > 12) GD.moveHero(W, h, x, y);
      for (const kind of ['mag', 'ult']) {
        const s = GD.autoSkill(W, h, kind, mul); if (!s) continue;
        if (GD[kind === 'mag' ? 'magic' : 'ult'](W, h, s.x, s.y)) { W.ev.push({ k: 'autoAim', x: s.x, y: s.y, r: s.r, heal: s.tag === 'HEAL' || s.tag === 'SURVIVAL' ? 1 : 0, id: h.id }); break; }
      }
    });
  };
  GD.ON.step.push(W => {      // 每位英雄每 every 秒想一次,大家錯開在不同的格,畫面才不會頓
    if (!W.auto) return; const n = Math.max(1, Math.round(GD.AUTO.every / GD.DT)), k = Math.round(W.t / GD.DT);
    W.heroes.forEach((h, i) => { if ((k + Math.floor(i * n / W.heroes.length)) % n === 0) GD.auto(W, h); });
  });
}

/* ---------- 自動擺塔(驗證關卡、冒煙測試用;遊戲裡的 🤖 只管英雄) ---------- */
/** 每個點能蓋到多少路線(每 10 像素取一點,算在 r 範圍內的點數) */
GD.coverage = (W, pts, r = 115) => pts.map(([x, y]) => W.routes.reduce((a, R) => { let n = 0; for (let d = 0; d < R.len; d += 10) { const [px, py] = GD.at(R, d); if (Math.hypot(px - x, py - y) <= r) n++; } return a + n; }, 0));
/**
 * 塔 k 現在最好的位置 { x, y, fp, v 分數, cov 能蓋到多少路 } 或 null(放不下):
 * 先看能蓋到多少路線,再加旁邊的塔能不能分享元素(互相加強 +、抵消 -);位置一樣好就選貼著別的塔或格子邊緣的,留整塊的空地給 4 格的大塔。
 */
GD.autoSpot = (W, k) => {
  const sig = W.towers.map(t => t.id + '@' + t.x + ',' + t.y).join(); if (!W._spot) W._spot = { cov: {}, top: {}, at: {} }; if (W._spot.sig !== sig) { W._spot.sig = sig; W._spot.at = {}; } if (k in W._spot.at) return W._spot.at[k];      // 塔沒有變就不用重算
  return (W._spot.at[k] = gaBest(W, k));
};
const gaBest = (W, k) => {
  const D = GD.TOWERS[k], B = W._spot, r = Math.max(90, Math.min(D.rng || 110, 150)), I = GD.INTERACTIONS || {}, S = GD.spots(W, D); if (!S.length) return null;
  const covR = s => { const q = r + ':' + s.x + ',' + s.y; return B.cov[q] || (B.cov[q] = W.routes.map(R => GD.coverage({ routes: [R] }, [[s.x, s.y]], r)[0])); }, sum = a => a.reduce((p, c) => p + c, 0), cov = s => sum(covR(s));
  if (!B.top[k]) B.top[k] = Math.max(1, ...GD.spots(Object.assign(Object.create(W), { towers: [] }), D).map(cov));      // 整張地圖都空著的時候最好的位置
  const got = W.routes.map((R, i) => 1 + sum(W.towers.map(t => covR(t)[i])) / B.top[k]), lo = Math.min(...got), wt = got.map(g => lo / g);      // 好幾條路線:塔比較少的那條先顧
  let best = null;
  S.forEach(s => {
    const c = cov(s) / B.top[k]; if (c < .35) return; let v = sum(covR(s).map((n, i) => n * wt[i])) / B.top[k];
    if (!D.pol) W.towers.forEach(t => { if (t.D.pol || Math.hypot(t.x - s.x, t.y - s.y) > GD.LINK.r) return; const J = I[GD.ttKey(k, t.k)]; if (J) v += /dmg\s*[*×]\s*0/.test(J.bonus || '') ? -.15 : .08; });
    const [x, y, w, h] = s.fp; let edge = 0; for (let i = 0; i < w; i++) edge += !GD.cellsFree(W, x + i, y - 1, 1, 1) + !GD.cellsFree(W, x + i, y + h, 1, 1); for (let i = 0; i < h; i++) edge += !GD.cellsFree(W, x - 1, y + i, 1, 1) + !GD.cellsFree(W, x + w, y + i, 1, 1);
    v += .06 * edge / (2 * (w + h)); if (!best || v > best.v) best = Object.assign(s, { v, cov: c });
  });
  return best;
};
/** 沒有格子的地圖(測試用)的位置:每 40 像素一點,照能蓋到多少路線排,只用至少最好那點四成的 */
const gaFree = (W, D) => {
  if (!W._free) { const p = []; for (let y = 40; y <= GD.H - 40; y += 40) for (let x = 40; x <= GD.W - 40; x += 40) if (GD.fit(W, D, x, y)) p.push([x, y]); const c = GD.coverage(W, p), top = Math.max(1, ...c); W._free = c.map((v, i) => [v, p[i]]).filter(a => a[0] >= top * .4).sort((a, b) => b[0] - a[0]).map(a => a[1]); }
  const at = W._free.find(([x, y]) => GD.fit(W, D, x, y)); return at ? { x: at[0], y: at[1] } : null;
};
/** 每 0.5 秒想一次(now = 不等,馬上想):照順序輪流蓋 kinds 裡的塔(這種放不下就換下一種,太貴就先蓋買得起的),不然升級最便宜的那座。
 *  spec:進化走哪條(例如 ['1A', '2B']);沒給就照塔的編號輪流。回傳有沒有蓋或升級 */
GD.bot = (W, kinds, spec, now) => {
  const B = W._bot = W._bot || { next: 0, k: 0 }; if ((!now && W.t < B.next) || !kinds.length) return false; B.next = W.t + .5;
  let free = false;
  if (W.towers.length < (W._maxT || 99) && !GD.full(W)) for (let i = 0; i < kinds.length; i++) {
    const k = kinds[(B.k + i) % kinds.length], poor = W.gold < GD.cost(W, k, 1); if (poor && free) continue;
    const at = W.pad ? GD.autoSpot(W, k) : gaFree(W, GD.TOWERS[k]); if (!at) continue; free = true; if (poor) continue;
    if (GD.build(W, at.x, at.y, k, at.fp && at.fp[2] !== GD.fpOf(GD.TOWERS[k])[0])) { B.k += i + 1; return true; }
  }
  const can = t => { const P = GD.picks(t); return t.lv < GD.maxLv(t) && (!P || P.some(x => GD.canPick(W, t, x))); };
  const up = W.towers.filter(can).sort((a, b) => GD.cost(W, a.k, a.lv + 1) - GD.cost(W, b.k, b.lv + 1))[0];
  if (!up || (free && W.towers.length < 3)) return false;
  const P = GD.picks(up);
  let pk = null;
  if (P) { const okP = P.filter(x => GD.canPick(W, up, x) && !(GD.SPEC[up.k][x].fus)); const want = (Array.isArray(spec) ? spec : [spec]).find(x => okP.includes(x)); pk = want || okP[up.id % okP.length] || P.find(x => GD.canPick(W, up, x)); }      // spec:想走的節點(["1A", "2B", …]);沒給就照塔的編號輪流
  return GD.upgrade(W, up, pk);
};
/** 自動玩家選元素核心:場上總等級最高的那種(one)、輪流給最高的兩種(two) */
GD.botCore = W => {
  while (W.coreN > 0) { const v = e => W.towers.reduce((n, t) => n + (GD.elOf(t.D) === e ? t.lv : 0), 0), o = GD.coreOpts(W).sort((a, b) => v(b) - v(a)), c = W.core || {}; if (!GD.pickCore(W, W._core === 'two' && (c[o[0]] || 0) > (c[o[1]] || 0) ? o[1] : o[0])) return; }
};
/** 自動玩家選補給箱:每次選第一張,或第一次停下來就拿指定的那一張(測一張卡用) */
GD.botCard = W => { if (!W.hand) return; if (W._card !== 'first') { if (W.cards || !GD.DRAFT.find(c => c.id === W._card)) return; W.hand[0] = W._card; } GD.pickCard(W, W.hand[0]); };
/** 「要調整嗎?」停下來的時候:自動玩家把錢用完(蓋、升級),再開下一波攻勢 */
GD.botBrk = (W, kinds, spec) => { if (!W.brk) return; if (W._core) GD.botCore(W); if (W._card) GD.botCard(W); if (kinds.length) while (GD.bot(W, kinds, spec, 1)); GD.callWave(W); };
