// 守護家園 關卡自動驗證。用法:
//   node tools/gd_check.js          全部關卡(普通 1~6、困難 1~10、冒險短關)
//   node tools/gd_check.js 2 -v     只看普通第 2 關,多印每一種起手塔和奇效組合的結果
//   node tools/gd_check.js h3 h     h3 = 困難第 3 關;h = 困難全部
//   node tools/gd_check.js 6 -s     另外列出 每座塔 4 條進化路線單獨帶過不過得了(只供參考)
//   node tools/gd_check.js -q       只跑不蓋塔、起手塔、奇效組合(比較快)
//   node tools/gd_check.js 0        只跑冒險短關
//   node tools/gd_check.js -u       只跑機制的單元測試和注音(不模擬關卡,幾秒鐘)
//   node tools/gd_check.js -t       只跑科技樹中段抽測:照每章做完的點數自動點科技樹(「廣」先點最便宜的、「深」一枝點完再換),
//                                   再跑每關的奇效組合,印出過不過、心剩幾顆(只印報表,不算問題;可以加關卡編號只看那幾關)
// 自動建塔的玩家(GD.bot)只帶兩隻 1 級的鰻、不放招;「要調整嗎?」停下來時先把錢用完再開下一波攻勢。每一關要(任何一項不符就算有問題):
//   1. 不蓋塔、不帶英雄一定輸。
//   2. 單帶一種起手塔(套用那種塔的流派特色)過得了的種類:普通第 1 關至少 8 種、第 2~3 關至少 4 種;
//      普通第 4~6 關最多 4 種、困難最多 2 種(混搭多種塔要比較輕鬆;超過就列出過關的塔)。
//   3. 奇效組合(L.combo)每一組都過得了,害蟲前進力再 ×1.2 也過得了(有餘裕);每組塔的種類不超過那一關的塔位。
//   4. 第 3 顆星的每個條件(star3)都找得到一種過關又做到它的玩法,而且帶的塔不超過那一關的塔位。
//      塔位照順序玩(困難關在那一章的普通關都過了才打):1 + floor(這關之前過了幾關 ÷ 3),最多全部的塔(K.length);
//      第 1 章算出來是普通 1、1、1、2、2、2,困難 3、3、3、4、4、4、5、5、5、6。
//   5. 同樣的玩法跑兩次,結果完全一樣。
// 攻勢、長大另外驗(不分關):一開始停著等「開始」、攻勢打完停下來問「要調整嗎?」;長大 5 秒後才開始、最多 GD.GROW.max 倍、被影響就停。
// 英雄另外驗(不分關):5 位英雄的魔法、大絕招都放得出來、有效果;天賦、覺醒全部點滿數值正常;經驗和等級對得上。
// 防治派另外驗(不分關):只帶稻草人和發電機,每一種第 9 級都演化得到;沒電選不了要電的;每座塔最多放 2 個籠子或網子;
//   籠子關住害蟲、時間到算捕捉;籠子被打壞,關著的同伴被救出來;網子擋路;政策用完次數就不能再發布;檢疫站讓剛進來的害蟲停下來。
// 科技樹另外驗(不分關):6 枝 × 8 層,普通層一個數值一個小機制(加上那章開了才出現的),第 4、8 層 ★中、★★大二選一;
//   6 章做完 468 點最多 2 個大、或 1 個大 3 個中,剩下的點不夠再拿一個中;關卡的總點數不超過 468;每個效果都有地方用(還沒做好的列 GD.TECH_TODO);
//   全部的效果加起來時心、價錢、塔、英雄、政策、籠子的加成真的有加上去,而且還是過得了。
// 科技樹各枝另外驗(不分關):每個效果鍵都有「點和沒點」的單元測試(TT;guard_tech.js 的特性 test 也叫這裡的)。
// 特性鉤子另外驗(不分關):guard_trait.js 每個特性都要有單元測試 test 而且通過;假特性 _probe 證明 6 個鉤子都會被呼叫、說「不」時有效。
// 共用機制另外驗(不分關,用測試專用的假鍵):科技樹改攻擊方式加在特化之後;打到後分裂;hit、cap、esc、bite 四個接點都會呼叫;
//   電圍籬的反傷數值不變;點選技能有冷卻;特殊事件燈同一波同一個名稱只記一筆。
// 冒險短關另外驗:三種害蟲組合 × 兩張地圖,不蓋塔一定輸、至少 8 種起手塔過得了、第 3 顆星的條件都拿得到。
// 全部關卡另外檢查:注音(關卡文字、塔、反應、害蟲名,以及 guard_ui.js 字串裡的每個字都要有注音)。
const vm = require('vm'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const ctx = vm.createContext({ Math, console });
vm.runInContext(rd('pests.js').match(/const PESTS = \[[\s\S]*?\n\];/)[0], ctx, { filename: 'pests.js' });      // pests.js 其他部分要用到網頁,只取害蟲資料
for (const f of ['guard.js', 'guard_trait.js', 'guard_tech.js', 'guard_fx.js', 'guard_content.js', 'guard_auto.js', 'guard_lv.js', 'tools/gd_fix.js']) vm.runInContext(rd(f), ctx, { filename: f });
vm.runInContext('this.GD = GD; this.PESTS = PESTS;', ctx);
const FIX = vm.runInContext('FIX', ctx), GD = ctx.GD, args = process.argv.slice(2), verbose = args.includes('-v'), units = args.includes('-u'), quick = args.includes('-q'), specs = args.includes('-s');
const pick = new Set(args.filter(a => /^(\d+|h\d*)$/.test(a)).map(a => /^\d+$/.test(a) ? Number(a) : a));
const EELS = ['eelA', 'eelB'], K = GD.TOWER_KEYS.filter(k => !GD.TOWERS[k].pol);      // 政策建築不攻擊,不算起手塔
const KA = K.filter(k => GD.TOWERS[k].dmg.some(d => d > 0));      // 有攻擊力的塔:單塔過關只算這些(音樂、睡眠和新的輔助塔自己打不死害蟲)
const SPOTS = [[160, 200], [180, 330], [360, 300], [390, 500], [600, 290], [710, 290], [650, 90], [880, 260], [900, 470]], at = (W, i, k) => GD.build(W, ...SPOTS[i], k);      // 單元測試蓋塔的固定位置(田園地圖路旁)
const run = (L, towers, o = {}) => GD.sim(L, Object.assign({ towers, heroes: EELS, pests: ctx.PESTS, mod: towers.length ? GD.SCHOOLS[GD.TOWERS[towers[0]].sc].mod : {} }, o));      // 第一種塔是起手塔:套用它那一派的特色
const tag = r => (r.won ? '過 ' + '⭐'.repeat(1 + r.J.n) : '輸') + ' ❤' + r.hearts + ' 反應' + r.W.reactN + ' 塔' + r.W.maxTowers + ' 加速' + Math.round(r.W.accel);

// 科技樹各枝的單元測試:每個效果鍵一個,回傳問題清單(空的 = 通過);比較「點了」和「沒點」
const TT = (() => {
  const L = FIX.LV[0], mk = tk => { const W = GD.init(L, { pests: ctx.PESTS, tk: tk || {} }); W.gold = 1e6; W.brk = false; W.wave = L.waves.length - 1; return W; };      // 不自己出害蟲
  const put = (W, d, id = 'armyworm') => { GD.spawn(W, id, 0); const p = W.pests[W.pests.length - 1]; p.d = d; [p.x, p.y] = GD.at(W.routes[0], d); return p; };
  const stay = p => { p.P = Object.assign({}, p.P, { td: Object.assign({}, p.P.td, { spd: 0 }) }); return p; };      // 不走路(只看效果)
  const go = (W, k) => { for (let i = 0; i < k; i++) GD.step(W); };
  const nd = (W, t) => GD.near(W.routes[0], t.x, t.y).d;      // 塔旁邊那段路走了多遠
  const on = (k, ...a) => GD.ON[k].forEach(f => f(...a));      // 直接叫接點
  const live = W => { const k = stay(put(W, 0)); k.hp = k.max = 1e9; return k; };      // 留一隻在起點,關卡才不會結束(場上沒害蟲就過關了)
  const logN = W => W.log.reduce((n, l) => n + (l.c || 1), 0);
  const mkH = (tk, ids) => { const W = GD.init(L, { pests: ctx.PESTS, tk: tk || {}, heroes: ids }); W.gold = 1e6; W.brk = false; W.wave = L.waves.length - 1; return W; };      // 帶英雄
  const calm = p => { p.P = Object.assign({}, p.P, { td: Object.assign({}, p.P.td, { spd: 0, atk: 0 }) }); return p; };      // 不走路、不咬人
  const real = tk => { const W = GD.init(L, { pests: ctx.PESTS, tk: tk || {} }); W.gold = 1e6; return W; };      // 照關卡從頭開始(還沒按開始)
  const brk = W => { W.queue.length = 0; W.pests.length = 0; if (W.wave < 1) W.wave = 1; GD.step(W); };      // 這波攻勢打完(要先按過開始):下一波是新的攻勢,場上清空走一格就停下來
  const hs = (h, x, y) => { h.x = h.rx = x; h.y = h.ry = y; h.mcd = 0; h.rest = 0; };      // 英雄放在 (x,y) 不走動      // 特殊事件燈一共記了幾次(同一波同名的合成一筆)
  const ab = (nm, f, tk, ok) => { const a = f(), b = f(tk); return ok(a, b) ? [] : [nm + ':沒點 ' + JSON.stringify(a) + '、點了 ' + JSON.stringify(b)]; };
  const shoot = (k, tk, wet) => { const W = mk(tk), t = at(W, 2, k), d = nd(W, t), p = put(W, d + 10), q = put(W, d - 30); if (wet) p.st.wet = 3; t.cd = 0; go(W, 2); return { W, t, p, q }; };
  return {
    'splash.water': () => ab('水花四濺', tk => { const { p, q } = shoot('water', tk); return [p.st.wet > 0, q.st.wet > 0]; }, { 'splash.water': 2 }, (a, b) => a[0] && b[0] && !a[1] && b[1]),
    rxExpand: () => ab('熱脹冷縮', tk => { const W = mk(tk), p = put(W, 300), q = put(W, 360); p.st.cold = 2; q.st.heat = 2; const h0 = p.hp; GD.hit(W, p, 10, 'heat', null); GD.hit(W, q, 0, 'cold', null); GD.hit(W, p, 10, 'heat', null);
      return [W.react.expand || 0, Math.round(h0 - p.hp), W.log.length]; }, { rxExpand: 1 }, (a, b) => a[0] === 0 && b[0] === 2 && b[1] > a[1] && b[2] === 1),
    capIce: () => ab('碎冰', tk => { const W = mk(tk), p = put(W, 300), q = put(W, 320); p.st.frozen = 2; p.hp = 0; go(W, 1); return q.st.cold > 0 || q.st.frozen > 0; }, { capIce: 1 }, (a, b) => !a && b),
    'chain.elec': () => ab('跳躍電流', tk => { const { p, q } = shoot('elec', tk); return [p.st.stun > 0, q.st.stun > 0]; }, { 'chain.elec': 1 }, (a, b) => a[0] && b[0] && !a[1] && b[1]),
    capPuddle: () => ab('水窪', tk => { const W = mk(tk), p = put(W, 300), q = put(W, 255); p.st.wet = 2; p.hp = 0; go(W, 1); const z = W.zones.some(z => z.k === 'puddle');
      for (let i = 0; i < 300 && !(q.st.wet > 0); i++) GD.step(W); return [z, q.st.wet > 0]; }, { capPuddle: 4 }, (a, b) => !a[0] && !a[1] && b[0] && b[1]),
    'pierce.cold': () => ab('寒流', tk => { const { p, q } = shoot('cold', tk); return [p.st.cold > 0, q.st.cold > 0]; }, { 'pierce.cold': 2 }, (a, b) => a[0] && b[0] && !a[1] && b[1]),
    'skill.phys': () => ab('加倍實驗', tk => { const W = mk(tk), t = at(W, 2, 'water'), d = nd(W, t); [put(W, d), put(W, d - 10)].forEach(p => { stay(p); p.hp = p.max = 1e6; });
      const ok = GD.act(W, t); let n = 0; for (let i = 0; i < 60 * 5; i++) { GD.step(W); n += W.ev.filter(e => e.k === 'shot' && e.tid === t.id).length; W.ev.length = 0; } return [ok, n, W.log.length]; },
      { 'skill.phys': 1 }, (a, b) => !a[0] && b[0] && b[1] >= a[1] * 1.7 && b[2] === 1),
    rxChain: () => ab('連鎖反應', tk => { const { W, p, q } = shoot('cold', tk, 1); return [p.st.frozen > 0, q.st.frozen > 0, W.log.some(x => x.n === '連鎖反應')]; }, { rxChain: 1 }, (a, b) => a[0] && b[0] && !a[1] && b[1] && b[2]),
    resonance: () => ab('元素共鳴', tk => { const W = mk(tk), p = stay(put(W, 300)), h0 = p.hp; p.st.wet = 9; for (let i = 0; i < 30; i++) { p.st.stun = Math.max(p.st.stun, .1); GD.step(W); } return Math.round(h0 - p.hp); },
      { resonance: 2 }, (a, b) => a === 0 && b >= 10),
    tri: () => ab('三態變化', tk => { const W = mk(tk), t = at(W, 2, 'water'), p = stay(put(W, 300)); for (let i = 0; i < 3; i++) { p.st.wet = 2; GD.hit(W, p, 0, 'cold', null); } go(W, 1); return [Math.round((W.triK || 0) * 100), t.dm]; },
      { tri: .02 }, (a, b) => a[0] === 0 && a[1] === 1 && b[0] === 6 && Math.abs(b[1] - 1.06) < 1e-9),
    // 🌿 生態枝:夜盜蟲 armyworm 怕天敵、非洲大蝸牛 giantsnail 不怕(有殼,點和沒點一樣 ×0.7,所以比倍數)
    ecoTerr: () => ab('天敵地盤', tk => { const W = mk(tk), t = at(W, 1, 'natural'), hit = dx => { const p = put(W, 100); p.x = t.x + dx; p.y = t.y; const h0 = p.hp; GD.hit(W, p, 10, 'x', t); return +(h0 - p.hp).toFixed(3); }; return [hit(30), hit(200)]; },
      { ecoTerr: .15 }, (a, b) => a[0] === 10 && a[1] === 10 && b[0] === 11.5 && b[1] === 10),
    'tg.light': () => ab('雙光源', tk => { const { p, q } = shoot('light', tk); return [p.hp < p.max, q.hp < q.max]; }, { 'tg.light': 1 }, (a, b) => a[0] && !a[1] && b[0] && b[1]),
    lureDmg: () => ab('誘引', tk => { const W = mk(tk), t = at(W, 1, 'natural'), hit = lu => { const p = put(W, 100); p.st.lure = lu; const h0 = p.hp; GD.hit(W, p, 10, 'natural', t); return h0 - p.hp; }; return +(hit(1) / hit(0)).toFixed(3); },
      { lureDmg: .2 }, (a, b) => a === 1 && b === 1.2),
    huntWeak: () => ab('認得獵物', tk => { const W = mk(tk), t = at(W, 1, 'natural'), d = nd(W, t), n = stay(put(W, d + 10, 'giantsnail')), w = stay(put(W, d - 10)); t.cd = 0; go(W, 2); return [n.hp < n.max, w.hp < w.max]; },
      { huntWeak: 1 }, (a, b) => a[0] && !a[1] && !b[0] && b[1]),
    'vsGrow.eco': () => ab('對付大隻', tk => { const W = mk(tk), t = at(W, 2, 'light'), hit = g => { const p = put(W, 100); p.grow = g; const h0 = p.hp; GD.hit(W, p, 10, 'x', t); return h0 - p.hp; }; return [+(hit(1.5) / hit(1)).toFixed(3), +(hit(1.5) / hit(1)).toFixed(3) && (() => { const p = put(W, 100); p.grow = 1.5; const h0 = p.hp; GD.hit(W, p, 10, 'x', at(W, 3, 'water')); return +(h0 - p.hp).toFixed(3); })()]; },
      { 'vsGrow.eco': .5 }, (a, b) => a[0] === 1 && b[0] === 1.5 && b[1] === 10),
    ecoGrow: () => ab('天敵繁殖', tk => { const W = mk(tk), t = at(W, 1, 'natural'), d = nd(W, t), rk = () => { go(W, 2); return +t.rk.toFixed(3); }; { const k = stay(put(W, 0)); k.hp = k.max = 1e9; }      // 留一隻在起點,關卡才不會結束
      for (let i = 0; i < 5; i++) { const p = stay(put(W, d)); p.hp = .1; t.cd = 0; go(W, 2); }
      const r5 = rk(); for (let i = 0; i < 35; i++) { const p = put(W, 100); p.by = t; p.hp = 0; } return [r5, rk()]; },
      { ecoGrow: .05 }, (a, b) => a[0] === 1 && a[1] === 1 && b[0] === 1.05 && b[1] === 1.25),
    'skill.eco': () => ab('呼叫天敵', tk => { const W = mk(tk), t = at(W, 1, 'natural'), d = nd(W, t), ps = [put(W, d), put(W, d - 20)]; const ok = GD.act(W, t); return [ok, ps.filter(p => p.hp < p.max).length, W.log.length]; },
      { 'skill.eco': 1 }, (a, b) => !a[0] && a[1] === 0 && b[0] && b[1] === 2 && b[2] === 1),
    foodWeb: () => ab('食物網', tk => { const W = mk(tk), t = at(W, 1, 'natural'); t.cd = 99; const p = put(W, 300), q = put(W, 330); p.by = t; p.hp = 0; go(W, 1); return [q.hp < q.max, W.log.length]; },
      { foodWeb: 1 }, (a, b) => !a[0] && a[1] === 0 && b[0] && b[1] === 1),
    diversity: () => ab('生物多樣性', tk => { const W = mk(tk), t = at(W, 0, 'natural'), w = at(W, 1, 'water'); at(W, 2, 'cold'); at(W, 3, 'heat'); go(W, 1); return [+t.dm.toFixed(3), w.dm, W.log.length]; },
      { diversity: .08 }, (a, b) => a[0] === 1 && a[1] === 1 && a[2] === 0 && b[0] === 1.32 && b[1] === 1 && b[2] === 1),
    balance: () => ab('自然平衡', tk => { const W = mk(tk), t = at(W, 1, 'natural'), p = put(W, 100), h0 = p.hp; GD.hit(W, p, 10, 'natural', t); const n = put(W, 100, 'giantsnail'), n0 = n.hp; GD.hit(W, n, 10, 'natural', t);
      const z = put(W, 100); z.x = t.x + 30; z.y = t.y; GD.hit(W, z, 0, 'poison', null); return [+(h0 - p.hp).toFixed(3), +(n0 - n.hp).toFixed(3), t.pause > 0]; },
      { balance: 1 }, (a, b) => a[0] === b[0] && +(b[1] / a[1]).toFixed(3) === 1.5 && a[2] && !b[2]),
    // ✨ 奇幻枝(on:直接叫接點;tick:直接叫害蟲身上特性的 tick)
    cross: () => ab('雙重魔法', tk => { const W = mk(tk), a = at(W, 1, 'sleep'), b = at(W, 3, 'music'), p = put(W, 100), h0 = p.hp; on('hit', W, a, p); on('hit', W, b, p); on('hit', W, a, p); return +((h0 - p.hp) / p.max).toFixed(3); },
      { cross: .05 }, (a, b) => a === 0 && b === .05),
    dizzy: () => ab('頭昏昏', tk => { const W = mk(tk), p = stay(put(W, 300)), hit = () => { const h0 = p.hp; GD.hit(W, p, 10, 'x', null); return +(h0 - p.hp).toFixed(3); }; p.st.dance = .05; go(W, 6); const d1 = hit(); go(W, 60 * 3); return [d1, hit()]; },
      { dizzy: .25 }, (a, b) => a[0] === 10 && a[1] === 10 && b[0] === 12.5 && b[1] === 10),
    lostPoison: () => ab('迷霧陷阱', tk => { const W = mk(tk), hit = lo => { const p = put(W, 100); p.st.lost = lo; const h0 = p.hp; GD.hit(W, p, 10, 'poison', null); return h0 - p.hp; }; return +(hit(1) / hit(0)).toFixed(3); },
      { lostPoison: .5 }, (a, b) => a === 1 && b === 1.5),
    'night.magic': () => ab('月夜', tk => { const W = mk(tk), t = at(W, 1, 'sleep'), w = at(W, 2, 'water'); live(W); W.night = true; go(W, 1); const n = [+t.rk.toFixed(3), w.rk]; W.night = false; go(W, 1); return n.concat(t.rk); },
      { 'night.magic': .15 }, (a, b) => a.join() === '1,1,1' && b.join() === '1.15,1,1'),
    'echo.magic': () => ab('回音', tk => { const W = mk(tk), t = at(W, 1, 'dark'), d = nd(W, t); [put(W, d), put(W, d - 10)].forEach(p => { stay(p); p.hp = p.max = 1e6; }); let n = 0; for (let i = 0; i < 60 * 20; i++) { GD.step(W); n += W.ev.filter(e => e.k === 'shot' && e.tid === t.id).length; W.ev.length = 0; } return n; },
      { 'echo.magic': 4 }, (a, b) => b >= a * 1.2 && b <= a * 1.3),
    heroEcho: () => ab('呼應', tk => { const W = GD.init(FIX.LV[0], { pests: ctx.PESTS, tk: tk || {}, heroes: ['eelA'] }); W.brk = false; W.wave = W.L.waves.length - 1;
      const t = at(W, 1, 'dark'), far = at(W, 7, 'dark'), d = nd(W, t), h = W.heroes[0]; [put(W, d), put(W, GD.near(W.routes[0], far.x, far.y).d)].forEach(p => { stay(p); p.hp = p.max = 1e6; }); t.cd = far.cd = 99; h.x = t.x + 60; h.y = t.y; h.mcd = 0; h.rest = 0;
      W.ev.length = 0; const ok = GD.magic(W, h, h.x, h.y); return [ok, W.ev.filter(e => e.k === 'shot' && e.tid === t.id).length, W.ev.filter(e => e.k === 'shot' && e.tid === far.id).length]; },
      { heroEcho: 1 }, (a, b) => a[0] && b[0] && a[1] === 0 && b[1] === 1 && b[2] === 0),
    'skill.magic': () => ab('全場催眠', tk => { const W = mk(tk), t = at(W, 1, 'sleep'), m = at(W, 3, 'music'), ps = [put(W, nd(W, t)), put(W, nd(W, t) - 20)], qs = [put(W, nd(W, m))];
      const ok = GD.act(W, t), ok2 = GD.act(W, m); return [ok, ok2, ps.filter(p => p.st.sleep >= 2).length, qs.filter(p => p.st.dance >= 2).length, logN(W)]; },
      { 'skill.magic': 1 }, (a, b) => a.join() === 'false,false,0,0,0' && b.join() === 'true,true,2,1,2'),
    circle: () => ab('魔法陣', tk => { const W = mk(tk); [1, 2, 3].forEach(i => at(W, i, 'sleep')); const tick = p => p.tr.forEach(T => T.tick && T.tick(W, p, GD.DT)), mkp = (x, y) => { const p = put(W, 100); p.x = x; p.y = y; return p; };
      const p = mkp(310, 377), q = mkp(700, 600), o = [];
      [p, q].forEach(x => { x.st.dance = 1; tick(x); x.st.dance = 0; tick(x); }); o.push(p.st.lost > 0, q.st.lost > 0);
      p.st.lost = 0; tick(p); o.push(p.st.sleep > 0); p.st.sleep = 0; tick(p); o.push(p.st.dance > 0 || p.st.lost > 0, W.log.length); return o; },
      { circle: 1 }, (a, b) => a.join() === 'false,false,false,false,0' && b.join() === 'true,false,true,false,1'),
    fresh: () => ab('新把戲', tk => { const W = mk(tk), s = at(W, 1, 'sleep'), m = at(W, 3, 'music'), p = put(W, 100), o = [];
      for (let i = 0; i < 3; i++) { p.st.sleep = 0; GD.hit(W, p, 0, 'sleep', s); o.push(+p.st.sleep.toFixed(3)); }
      const q = put(W, 100); for (let i = 0; i < 3; i++) { q.st.dance = 0; GD.hit(W, q, 0, 'music', m); o.push(+q.st.dance.toFixed(3)); } return [o[0], o[2], o[3], o[5]]; },
      { fresh: 1 }, (a, b) => a[1] < a[0] && a[3] < a[2] && b[1] === b[0] && b[3] === b[2] && b[0] === a[0]),
    clone: () => ab('分身術', tk => { const W = mk(tk), t = at(W, 1, 'dark'), d = nd(W, t); [put(W, d), put(W, d - 10)].forEach(p => { stay(p); p.hp = p.max = 1e6; }); let n = 0, c = 0;
      for (let i = 0; i < 60 * 8; i++) { GD.step(W); n += W.ev.filter(e => e.k === 'shot' && e.tid === t.id).length; W.ev.length = 0; c += t.cloneT > W.t ? 1 : 0; } return [n, c > 0, W.log.length]; },
      { clone: 30 }, (a, b) => !a[1] && a[2] === 0 && b[1] && b[2] === 1 && b[0] >= a[0] * 1.8),
    // 👒 防治枝
    poke: () => ab('竹竿', tk => { const W = mk(tk), R = W.routes[0], n = GD.near(R, 180, 330), t = GD.build(W, 180 + (n.x - 180) * .25, 330 + (n.y - 330) * .25, 'scare'), p = stay(put(W, n.d)); p.hp = p.max = 1e6; go(W, Math.round(2.1 * 60)); return +(1e6 - p.hp).toFixed(3); },
      { poke: 2 }, (a, b) => b - a >= 6 && b - a < 6.5),      // 嚇一跳的魔防會變低,多一點點
    thorn: () => ab('竹刺', tk => { const W = mk(tk), o = { k: 'net', tid: 1 }, hit = g => { const p = put(W, 100); p.grow = g; const h0 = p.hp; on('bite', W, p, o, 10); return +(h0 - p.hp).toFixed(3); }; return [hit(1), hit(1.5)]; },
      { thorn: .5 }, (a, b) => a.join() === '0,0' && b.join() === '5,10'),
    autoCage: () => ab('自動捕捉籠', tk => { const W = mk(tk), t = at(W, 1, 'scare'); live(W); const n = () => W.objs.filter(o => o.auto).length, o = [];
      go(W, 20 * 60 + 2); o.push(n()); const c = W.objs.find(q => q.auto); o.push(!!c && c.max === 20 && c.cap === 1 && Math.hypot(c.x - t.x, c.y - t.y) <= t.stat.rng + 1);
      go(W, 40 * 60); o.push(n()); GD.sell(W, t); go(W, 1); o.push(n()); return o; },
      { autoCage: 20 }, (a, b) => a.join() === '0,false,0,0' && b.join() === '1,true,2,0'),
    escHurt: () => ab('腳受傷', tk => { const W = mk(tk), p = stay(put(W, 300)); on('esc', W, p, {}); go(W, 60); return +((p.max - p.hp) / p.max).toFixed(3); },
      { escHurt: .02 }, (a, b) => a === 0 && b === .02),
    repair: () => ab('自己補網', tk => { const W = mk(tk); live(W); const o = { id: 901, tid: 1, k: 'net', hp: 50, max: 100, rest: 0, held: [], x: -99, y: -99 }, o2 = Object.assign({}, o, { id: 902, hp: 0, rest: 1, held: [] }); W.objs.push(o, o2);
      go(W, 60); const h = +o.hp.toFixed(1); go(W, 51 * 60); return [h, o2.rest]; },
      { repair: .02 }, (a, b) => a.join() === '50,0' && b.join() === '52,0'),
    wallDmg: () => ab('城牆', tk => { const W = mk(tk), t = at(W, 2, 'water'), hit = (eng, src) => { const p = put(W, 100); p.eng = eng; const h0 = p.hp; GD.hit(W, p, 10, null, src); return h0 - p.hp; };
      return [+(hit({ k: 'net' }, t) / hit(null, t)).toFixed(3), +(hit({ k: 'cage' }, t) / hit(null, t)).toFixed(3)]; },
      { wallDmg: .2 }, (a, b) => a.join() === '1,1' && b.join() === '1.2,1'),
    'skill.ctl': () => ab('稻草人大喊', tk => { const W = mk(tk), t = at(W, 1, 'scare'), p = put(W, nd(W, t)), d0 = p.d; const ok = GD.act(W, t); return [ok, +(d0 - p.d).toFixed(3), logN(W)]; },
      { 'skill.ctl': 1 }, (a, b) => a.join() === 'false,0,0' && b.join() === 'true,80,1'),
    polStun: () => ab('政策宣導', tk => { const W = mk(tk), g = at(W, 4, 'gen'), p = put(W, 300); const ok = GD.act(W, g); return [ok, p.st.stun, logN(W)]; },
      { polStun: 1 }, (a, b) => a.join() === 'true,0,0' && b.join() === 'true,1,1'),
    ipm: () => ab('綜合防治', tk => { const W = mk(tk), t = at(W, 1, 'scare'), d = nd(W, t), mkp = (ks, k) => { const p = stay(put(W, d)); p._hk = Object.fromEntries(ks.map(x => [x, 1])); p.hp = p.max * k; return p; };
      const p = mkp(['water', 'cold', 'heat'], .25), q = mkp(['water', 'cold'], .25), r = mkp(['water', 'cold', 'heat'], .5), z = put(W, 50); live(W); on('hit', W, { k: 'water' }, z);
      t.cd = 99; go(W, 1); return [p.gone === 1, q.gone === 1, r.gone === 1, !!(z._hk && z._hk.water)]; },
      { ipm: .3 }, (a, b) => a.join() === 'false,false,false,false' && b.join() === 'true,false,false,true'),
    smartGen: () => ab('智慧農業', tk => { const W = mk(tk), g = at(W, 4, 'gen'); live(W); GD.act(W, g); const u0 = g.uses; go(W, 41 * 60); return [u0, g.uses, logN(W)]; },
      { smartGen: 40 }, (a, b) => a.join() === '0,0,0' && b.join() === '0,1,1'),
    // 🦸 英雄枝(calm:不走路、不咬人;hs:英雄放在 (x,y) 不走動)
    combo: () => ab('連續技', tk => { const W = mkH(tk, ['eelA']), h = W.heroes[0], p = calm(put(W, 300)); p.hp = p.max = 1e6; hs(h, p.x + 20, p.y); const o = [];
      for (let i = 0; i < 60 * 10 && o.length < 3; i++) { const h0 = p.hp; GD.step(W); if (W.ev.some(e => e.k === 'shot' && e.hid === h.id)) o.push(+(h0 - p.hp).toFixed(3)); W.ev.length = 0; } return o.map(x => +(x / o[0]).toFixed(3)); },
      { combo: 3 }, (a, b) => a.join() === '1,1,1' && b.join() === '1,1,2'),
    hdash: () => ab('快步走', tk => { const mv = cmd => { const W = mkH(tk, ['eelA']), h = W.heroes[0]; live(W); hs(h, 200, 600); if (cmd) GD.moveHero(W, h, 700, 600); else { h.rx = 700; } go(W, 30); return h.x - 200; };
      return [mv(1), mv(0)]; }, { hdash: .5 }, (a, b) => +(b[0] / a[0]).toFixed(3) === 1.5 && b[1] === a[1]),
    heroAura: () => ab('加油打氣', tk => { const dm = dx => { const W = mkH(tk, ['eelA']), t = at(W, 1, 'water'), h = W.heroes[0]; live(W); hs(h, t.x + dx, t.y); go(W, 1); return +t.dm.toFixed(3); }; return [dm(60), dm(200)]; },
      { heroAura: .1 }, (a, b) => a.join() === '1,1' && b.join() === '1.1,1'),
    coopMag: () => ab('合作魔法', tk => { const z = wait => { const W = mkH(tk, ['eelA', 'eelB']), [A, B] = W.heroes, p = calm(put(W, 300)); p.hp = p.max = 1e6; live(W);
        GD.magic(W, B, B.x, B.y); go(W, wait * 60); A.mcd = 0; const h0 = p.hp; GD.magic(W, A, p.x, p.y); return [h0 - p.hp, logN(W)]; }, n = z(1), f = z(4); return [+(n[0] / f[0]).toFixed(3), n[1], f[1]]; },
      { coopMag: .5 }, (a, b) => a.join() === '1,0,0' && b.join() === '1.5,1,0'),
    xpShare: () => ab('經驗分享', tk => GD.xpShare(mk(tk), 100), { xpShare: .5 }, (a, b) => a === 0 && b === 50),
    ultKeep: () => ab('大絕招連發', tk => { const W = mkH(tk, ['eelB']), h = W.heroes[0]; h.en = 100; const ok = GD.ult(W, h, h.x, h.y); return [ok, h.en]; },
      { ultKeep: 25 }, (a, b) => a.join() === 'true,0' && b.join() === 'true,25'),
    mag2: () => ab('魔法連發', tk => { const W = mkH(tk, ['eelB']), h = W.heroes[0]; live(W); const o = [GD.magN(h), GD.magic(W, h, h.x, h.y), GD.magic(W, h, h.x, h.y), GD.magic(W, h, h.x, h.y)];
      go(W, Math.ceil(h.D.mcd * 60) + 2); o.push(GD.magLeft(h)); return o; },
      { mag2: 1 }, (a, b) => a.join() === '1,true,false,false,1' && b.join() === '2,true,true,false,1'),
    relay: () => ab('接力', tk => { const W = mkH(tk, ['eelA', 'eelB']), [A, B] = W.heroes, p = put(W, 300); p.hp = p.max = 1e6; stay(p); hs(A, 900, 700); A.cd = 1e9; hs(B, p.x, p.y); B.hp = .01;
      for (let i = 0; i < 60 * 5 && !(B.rest > 0); i++) GD.step(W); return [B.rest > 0, Math.round(A.en), logN(W)]; },
      { relay: 30 }, (a, b) => a[0] && b[0] && b[1] - a[1] === 30 && a[2] === 0 && b[2] === 1),
    // 🏡 家園枝(real = 照關卡從頭開始,走真的「開始」「要調整嗎?」流程;第 1 關的攻勢從第 0、2、4 波開始)
    move: () => ab('搬家', tk => { const W = mk(tk), t = at(W, 1, 'water'), g0 = W.gold, a = GD.move(W, t, ...SPOTS[2]), c1 = g0 - W.gold, b = GD.move(W, t, ...SPOTS[1]), c2 = g0 - W.gold - c1;
      on('atk', W, 2); const g1 = W.gold, c = GD.move(W, t, ...SPOTS[2]), bad = GD.move(W, t, ...GD.at(W.routes[0], 300)); return [a, b, c, c1, c2, g1 - W.gold, bad, t.x === SPOTS[2][0]]; },
      { move: .1 }, (a, b) => !a[0] && !a[1] && !a[2] && !a[7] && b[0] && b[1] && b[2] && b[3] === 0 && b[4] > 0 && b[5] === 0 && !b[6] && b[7]),
    record: () => ab('觀察紀錄', tk => { const W = mk(tk); live(W); const g = []; for (let i = 0; i < 10; i++) { const p = put(W, 300); p.hp = 0; const g0 = W.gold; go(W, 1); g.push(W.gold - g0); }
      W.react.steam = 1; let g0 = W.gold; on('rx', W, 'steam', null, null); const r1 = W.gold - g0; W.react.steam = 2; g0 = W.gold; on('rx', W, 'steam', null, null); return [g[0] - g[1], g[9] - g[1], g[5] - g[1], r1, W.gold - g0]; },
      { record: 10 }, (a, b) => a.every(x => x === 0) && b[0] === 10 && b[1] === 10 && b[2] === 0 && b[3] === 10 && b[4] === 0),
    upDisc: () => ab('升級優惠', tk => { const W = mk(tk); return [2, 3, 6, 9].map(lv => GD.cost(W, 'water', lv)).concat(GD.cost(W, 'water', 3, 1)); }, { upDisc: .3 },
      (a, b) => a[0] === b[0] && [1, 2, 3].every(i => Math.abs(b[i] - a[i] * .7) <= 1) && b[4] === a[1]),
    homeRegen: () => ab('整理家園', tk => { const W = real(tk); GD.callWave(W); W.hearts = W.maxHearts - 1; brk(W); const h1 = W.hearts; W.hearts = W.maxHearts; on('brk', W); return [+(h1 - W.maxHearts + 1).toFixed(1), W.hearts - W.maxHearts]; },
      { homeRegen: .2 }, (a, b) => a[0] === 0 && a[1] === 0 && b[0] === .2 && b[1] === 0),
    growGold: () => ab('大隻獎金', tk => { const W = mk(tk); live(W); const p = put(W, 300); p.grow = 1.5; p.hp = 0; let g0 = W.gold; go(W, 1); const a1 = W.gold - g0, q = put(W, 300); q.hp = 0; g0 = W.gold; go(W, 1); return [a1, W.gold - g0]; },
      { growGold: .5 }, (a, b) => a[0] === a[1] && b[1] === a[1] && b[0] === a[0] + Math.round(a[0] * .5)),
    firstBuild: () => ab('開工優惠', tk => { const W = real(tk), t0 = at(W, 1, 'water'); GD.callWave(W); const t1 = at(W, 2, 'water'), t2 = at(W, 3, 'water'); brk(W); GD.callWave(W); const t3 = at(W, 4, 'water'); return [t0, t1, t2, t3].map(t => t.paid); },
      { firstBuild: .3 }, (a, b) => a.every(x => x === a[0]) && b[0] === a[0] && b[2] === a[0] && Math.abs(b[1] - a[0] * .7) <= 1 && b[3] === b[1]),
    interest: () => ab('存款利息', tk => { const W = real(tk); GD.callWave(W); W.gold = 200; brk(W); const a1 = W.gold - 200; W.gold = 1000; GD.callWave(W); W.wave = 3; brk(W); return [a1, W.gold - 1000, logN(W)]; },
      { interest: .1 }, (a, b) => a.join() === '0,0,0' && b.join() === '20,30,2'),
    waveShield: () => ab('家的護盾', tk => { const W = real(tk); GD.callWave(W); W.queue.length = 0; live(W); const h0 = W.hearts, end = () => { const p = put(W, W.routes[0].len - 1); go(W, 90); return +(h0 - W.hearts).toFixed(1); };
      const l1 = end(), l2 = end(); on('atk', W, 2); return [l1, l2, end(), logN(W)]; }, { waveShield: 1 }, (a, b) => a[0] > 0 && a[1] === a[0] * 2 && b[0] === 0 && b[1] === a[0] && b[2] === a[0] && b[3] === 2),
    rally: () => ab('全家出動', tk => { const W = mk(tk); live(W); const t = at(W, 1, 'water'); W.hearts = 3; go(W, 1); const d3 = [t.dm, t.am]; W.hearts = 2; go(W, 1); go(W, 1); return d3.concat(t.dm, +t.am.toFixed(3), logN(W)); },
      { rally: 2 }, (a, b) => a.join() === '1,1,1,1,0' && b.join() === '1,1,1.3,0.833,1'),
    slot: () => ab('好鄰居', tk => [0, 3, 5].map(n => GD.slots(n, tk)), { slot: 1 }, (a, b) => a.join() === '1,2,2' && b.join() === '2,3,3'),
    revive: () => ab('不倒的英雄', tk => { const W = mkH(tk, ['eelB']), B = W.heroes[0], p = put(W, 300); p.hp = p.max = 1e6; stay(p); hs(B, p.x, p.y);
      const down = () => { const r0 = B.revived; B.hp = .01; for (let i = 0; i < 60 * 5 && !(B.rest > 0) && B.revived === r0; i++) GD.step(W); }; down(); const o = [B.rest > 0, +(B.hp / B.D.hp).toFixed(2)];
      if (!o[0]) { B.inv = 0; down(); } o.push(B.rest > 0, logN(W)); return o; },
      { revive: .5 }, (a, b) => a.join() === 'true,0,true,0' && b.join() === 'false,0.5,true,1'),
    ultCombo: () => ab('合體大絕招', tk => { const z = wait => { const W = mkH(tk, ['eelA', 'eelB']), [A, B] = W.heroes, p = calm(put(W, 30)); live(W); A.en = B.en = 100;
        GD.ult(W, A, A.x, A.y); go(W, wait * 60); GD.ult(W, B, B.x, B.y); return [p.st.stun >= 1.4, W.log.some(l => l.n === '合體大絕招')]; }; return z(1).concat(z(6)); },
      { ultCombo: 5 }, (a, b) => a.join() === 'false,false,false,false' && b.join() === 'true,true,false,false')
  };
})();
// 新塔的單元測試(guard_tech.js 新塔特性的 test 叫這裡的;回傳問題清單)
const TW = (() => {
  const L = FIX.LV[0], mk = heroes => { const W = GD.init(L, { pests: ctx.PESTS, heroes: heroes || [] }); W.gold = 1e6; W.brk = false; W.wave = L.waves.length - 1; return W; };
  const put = (W, d) => { GD.spawn(W, 'armyworm', 0); const p = W.pests[W.pests.length - 1]; p.d = d; [p.x, p.y] = GD.at(W.routes[0], d); return p; };
  const stay = p => { p.P = Object.assign({}, p.P, { td: Object.assign({}, p.P.td, { spd: 0, atk: 0 }) }); p.hp = p.max = 1e6; p.calm = -1e9; return p; };      // 不走、不咬、不會長大
  const go = (W, k) => { for (let i = 0; i < k; i++) GD.step(W); };
  const oilT = (W, sp) => { const t = at(W, 1, 'oil'); if (sp) { t.lv = 6; [t.p1, t.p2] = sp; t.stat = GD.tstat(t, W); } return t; };      // 油塔(sp = [第 3 級, 第 6 級特化])
  const oily = (W, p, by) => { W.zones.push({ k: 'oil', x: p.x, y: p.y, r: 45, t: 9, t0: 9, by }); go(W, 1); return p; };      // 腳下一灘油,走一格就沾上
  return {
    oily: () => {
      const f = [];
      { // 油塔潑油:範圍裡有害蟲才潑,潑在走最前面那隻腳下;油區裡走快 ×1.15、沾油
        const W = mk(), t = oilT(W), d = GD.near(W.routes[0], t.x, t.y).d, p = put(W, d); t.cd = 0; go(W, 2);
        const z = W.zones.find(z => z.k === 'oil'); if (!z || z.by !== t || Math.hypot(z.x - p.x, z.y - p.y) > 5) f.push('油塔沒有在害蟲腳下潑油');
        go(W, 1); if (!(p.oilT > 0) || !p.tr.includes(GD.TRAIT.oily)) f.push('走過油區沒有沾油');
        const walk = oil => { const W = mk(), p = put(W, 300); if (oil) W.zones.push({ k: 'oil', x: p.x, y: p.y, r: 200, t: 9, t0: 9 }); go(W, 30); return p.d - 300; };
        const a = walk(0), b = walk(1); if (Math.abs(b / a - 1.15) > .02) f.push('油區裡沒有走快 ×1.15(' + [a, b].map(x => x.toFixed(1)) + ')');
        const W2 = mk(); oilT(W2).cd = 0; go(W2, 3); if (W2.zones.length) f.push('範圍裡沒有害蟲也潑油'); }
      { // 燃燒:這一下 ×2、燒 3 秒每秒 6(腳下的油區變火海,每秒再 4)、燒到旁邊;第一次記進特殊事件燈
        const burn = o => { const W = mk(), p = stay(put(W, 300)), q = stay(put(W, 330)); if (o) oily(W, p); const h0 = p.hp; GD.hit(W, p, 10, 'heat', null); const h1 = p.hp; go(W, 60);
          return { hit: h0 - h1, more: h1 - p.hp, burnT: p.burnT, rx: W.react.burn || 0, q: q.st.heat > 0, log: W.log.filter(l => l.n === '燃燒').length }; };
        const a = burn(0), b = burn(1);
        if (a.rx || a.q || b.rx !== 1 || !b.q || b.log !== 1 || Math.abs(b.hit - 2 * a.hit) > .01 || !(b.more - a.more > 9.5 && b.more - a.more < 10.5)) f.push('燃燒不對:' + JSON.stringify([a, b])); }
      { // 油火噴濺:燒著的被水打到,火不熄;旁邊有天敵塔、英雄才算弄巧成拙
        const fire = (tw, hero) => { const W = mk(hero ? ['eelA'] : []), t = tw ? at(W, 1, 'natural') : null, d = t ? GD.near(W.routes[0], t.x, t.y).d : 300, p = stay(put(W, d)); oily(W, p);
          const h = W.heroes[0]; if (h) { h.x = h.rx = p.x + 20; h.y = h.ry = p.y; }
          GD.hit(W, p, 10, 'heat', null); const hp0 = h ? h.hp : 0; GD.hit(W, p, 5, 'water', null);
          return [W.react.oilfire || 0, p.burnT > 0, W.ev.some(e => e.k === 'oops'), W.log.some(l => l.n === '弄巧成拙'), t ? +(t.pause >= 2.9 && t.tiredT > W.t) : -1, h ? hp0 - h.hp : -1].join(); };
        const r = [fire(0, 0), fire(1, 0), fire(0, 1)];
        if (r.join('|') !== '1,true,false,false,-1,-1|1,true,true,true,1,-1|1,true,true,true,-1,15') f.push('油火噴濺不對:' + r.join('|')); }
      { // 油凝固:油區變硬(不再變快、不再沾油),害蟲沒有停住
        const W = mk(), p = put(W, 300); W.zones.push({ k: 'oil', x: p.x, y: p.y, r: 200, t: 9, t0: 9 }); go(W, 1); GD.hit(W, p, 0, 'cold', null);
        const z = W.zones[0], d0 = p.d; go(W, 30);
        if (z.k !== 'oilS' || p.oilT > 0 || W.react.solid !== 1 || p.st.frozen > 0 || !(p.d - d0 > 5)) f.push('油凝固不對:' + [z.k, p.oilT, W.react.solid, p.st.frozen, (p.d - d0).toFixed(1)]); }
      { // 特化:好燒的油、慢燃(燒完留熱地)、火線、浮油、油水分離、潤滑油
        const sp = (s, fn) => { const W = mk(), t = oilT(W, s); return fn(W, t); };
        const bt = s => sp(s, (W, t) => { const p = stay(put(W, 300)); oily(W, p, t); GD.hit(W, p, 1, 'heat', null); const r = [p.burnT, p.burnD]; go(W, Math.round(p.burnT * 60) + 2); return r.concat(+W.zones.some(z => z.k === 'hot')); });
        const a = bt(['a', 'a1']), c = bt(['a', 'a2']);
        if (a.join() !== '4.5,9,0' || c.join() !== '9,4.5,1') f.push('好燒的油、慢燃不對:' + a + '|' + c);
        const fuse = s => sp(s, (W, t) => { const p = stay(put(W, 200)), q = stay(put(W, 400)); oily(W, p, t); oily(W, q, t); GD.hit(W, p, 1, 'heat', null); return [q.burnT > 0, W.react.burn]; });
        if (fuse(['a', 'a1']).join() !== 'true,1' || fuse(['a', 'a2']).join() !== 'false,1') f.push('火線不對');
        const flo = s => sp(s, (W, t) => { const p = stay(put(W, 300)); oily(W, p, t); const z = W.zones[0]; GD.hit(W, p, 1, 'water', null); GD.hit(W, p, 1, 'water', null); return z.r; });
        if (flo(['b', 'b2']) !== 67.5 || flo(['a', 'a1']) !== 45) f.push('浮油不對');
        const spl = s => sp(s, (W, t) => { const p = stay(put(W, 300)); oily(W, p, t); GD.hit(W, p, 1, 'water', null); return W.zones.filter(z => z.k === 'oil' && z.r === 70).length; });      // 新的油區和腳下那灘合起來,半徑變 70
        if (spl(['b', 'b1']) !== 1 || spl(['b', 'b2']) !== 0) f.push('油水分離不對');
        const lub = s => sp(s, (W, t) => { const xy = [[60, 0], [-60, 0], [0, 60], [0, -60], [45, 45], [-45, 45], [45, -45], [-45, -45]].map(([a, b]) => [t.x + a, t.y + b]).find(([x, y]) => GD.canBuild(W, x, y)), n = GD.build(W, ...xy, 'water'); stay(put(W, 0)); go(W, 1); return +n.am.toFixed(4); });
        if (lub(['b', 'b2']) !== .8333 || lub(['b', 'b1']) !== 1) f.push('潤滑油不對'); }
      return f;
    },
    habitat: () => {
      const f = [], hab = (W, sp) => { const t = at(W, 1, 'habitat'); if (sp) { t.lv = 6; [t.p1, t.p2] = sp; t.stat = GD.tstat(t, W); } return t; };
      const nb = (W, t, k) => { const xy = [[70, 0], [-70, 0], [0, 70], [0, -70], [55, 55], [-55, 55], [55, -55], [-55, -55], [90, 30], [-90, 30], [90, -30], [-90, -30]].map(([a, b]) => [t.x + a, t.y + b]).find(([x, y]) => GD.canBuild(W, x, y)); return GD.build(W, ...xy, k); };
      const road = (W, t) => GD.near(W.routes[0], t.x, t.y).d;
      { // 不攻擊;範圍裡的天敵塔打得快 15%(別種塔不算)
        const W = mk(), t = hab(W), p = stay(put(W, road(W, t))); go(W, 60); if (p.hitT !== -9 || !(t.cd > .9)) f.push('天敵棲地自己出手了(' + [p.hitT, t.cd] + ')');
        const n = nb(W, t, 'natural'), w = nb(W, t, 'water'); go(W, 1); if (+n.am.toFixed(4) !== .8696 || w.am !== 1) f.push('天敵塔沒有變快 15%(或別種塔也變快):' + [n.am, w.am]); }
      { // 「怕牠」倍數 +0.5:天敵塔打怕天敵的害蟲多扣攻擊的一半
        const shot = h => { const W = mk(), t = at(W, 1, 'natural'); if (h) nb(W, t, 'habitat'); const p = stay(put(W, road(W, t))); t.cd = 0; const h0 = p.hp; go(W, 1); return [h0 - p.hp, t.stat.dmg]; };
        const a = shot(0), b = shot(1); if (!(a[0] > 0) || Math.abs(b[0] - a[0] - b[1] * .5) > .01) f.push('怕牠倍數沒有 +0.5:' + a + '|' + b); }
      { // 小天敵:20 秒才出來,往入口走,咬到地上的害蟲一下就不見;昆蟲旅館 14 秒
        const W = mk(), t = hab(W); stay(put(W, 0)); go(W, 1194); const n0 = (W.bugs || []).length; go(W, 12); const b = W.bugs[0];
        if (n0 !== 0 || !b) f.push('小天敵不是 20 秒出來(' + n0 + ')');
        else { const p = stay(put(W, b.d - 60)), h0 = p.hp; go(W, 150); if (W.bugs.length || !(h0 - p.hp >= 12) || !W.ev.some(e => e.k === 'bug')) f.push('小天敵沒有咬一下就不見:' + [W.bugs.length, h0 - p.hp]); }
        const W2 = mk(), t2 = hab(W2, ['b', 'b2']); stay(put(W2, 0)); go(W2, 846); if ((W2.bugs || []).length !== 1) f.push('昆蟲旅館不是 14 秒一隻'); }
      { // 和毒霧同場:小天敵暫停 3 秒、誤傷天敵(一隻只算一次)
        const W = mk(), t = hab(W); stay(put(W, 0)); t.bgT = 0; go(W, 1); const b = W.bugs[0], d0 = b.d; W.zones.push({ k: 'poison', x: b.x, y: b.y, r: 50, t: 2, t0: 2 }); go(W, 150);
        if (W.react.harm !== 1 || b.d !== d0 || !(b.pz > 0)) f.push('小天敵沒有被毒霧暫停:' + [W.react.harm, d0 - b.d, b.pz]); }
      { // 蜜源植物範圍 ×1.3;多種花:天敵塔攻擊 +20%;花蜜補給:範圍裡的英雄每秒回 2
        const W = mk(), a = hab(W, ['a', 'a1']), W2 = mk(), b = hab(W2, ['b', 'b1']); if (Math.abs(a.stat.rng / b.stat.rng - 1.3) > 1e-9) f.push('蜜源植物範圍沒有變大');
        const n = nb(W, a, 'natural'); go(W, 1); if (+n.dm.toFixed(4) !== 1.2) f.push('多種花:天敵塔攻擊沒有 +20%(' + n.dm + ')');
        const reg = sp => { const W = mk(['eelA']), t = hab(W, sp), h = W.heroes[0]; stay(put(W, 0)); h.x = h.rx = t.x; h.y = h.ry = t.y + 20; h.hp = 10; go(W, 60); return +(h.hp - 10).toFixed(2); };
        const r1 = reg(['a', 'a2']), r0 = reg(['a', 'a1']); if (Math.abs(r1 - r0 - 2) > .05) f.push('花蜜補給不對:' + [r0, r1]); }
      { // 寄生蜂卵片:旁邊的路上放卵片,走過的沒力氣
        const egg = sp => { const W = mk(), t = hab(W, sp), p = stay(put(W, road(W, t))); go(W, 2); return [W.zones.some(z => z.k === 'egg'), p.st.weak > 0]; };
        if (egg(['b', 'b1']).join() !== 'true,true' || egg(['b', 'b2']).join() !== 'false,false') f.push('寄生蜂卵片不對'); }
      { // 鳥巢箱:每 15 秒啄一片昆蟲;範圍裡有「鳥類朋友」第 9 級「3-B」天敵塔啄 2 下
        const bird = fr => { const W = mk(), t = hab(W, ['b', 'b2']); t.bgT = 1e9;      // 不讓小天敵來咬
          if (fr) { const n = nb(W, t, 'natural'); n.lv = 6; n.specPath = ['1B', '2B', '3B']; n.stat = GD.tstat(n, W); n.pause = 1e9; }
          const d = road(W, t), p = stay(put(W, d)), q = stay(put(W, d - 30)), h0 = p.hp; go(W, 894); const a = h0 - p.hp; go(W, 12); return [a, h0 - p.hp, h0 - q.hp]; };
        const a = bird(0), b = bird(1); if (a[0] !== 0 || !(a[1] > 0) || a[2] !== a[1] || Math.abs(b[1] - 2 * a[1]) > .01) f.push('鳥巢箱不對:' + a + '|' + b); }
      return f;
    },
    groove: () => {      // 音樂塔家族(guard-tech 13;掛在特性 groove)
      const f = [], G = GD.TRAIT.groove, r4 = x => +x.toFixed(4);
      const spot = (W, c) => { for (let r = 40; r <= 85; r += 5) for (let i = 0; i < 24; i++) { const x = c[0] + r * Math.cos(i * Math.PI / 12), y = c[1] + r * Math.sin(i * Math.PI / 12); if (GD.canBuild(W, x, y)) return [x, y]; } };
      const bt = (W, c, k, sp) => { const t = GD.build(W, ...spot(W, c), k); if (sp) { t.lv = 6; [t.p1, t.p2] = sp; t.stat = GD.tstat(t, W); } return t; };      // 在 c 旁邊 40~85 像素蓋(音樂塔都罩得到 c)
      const road = W => { const d = GD.near(W.routes[0], 180, 330).d; return [d, GD.at(W.routes[0], d)]; };      // SPOTS[1] 旁邊那段路
      const evN = (W, k, n) => W.ev.filter(e => e.k === k && (!n || e.n === n)).length;
      if (GD.TOWERS.music.n !== '流行音樂塔' || GD.TOWERS.music.em !== '🎤' || Object.values(GD.SPEC.music).some(s => s.fx === 'march' || s.fx === 'lullaby') || !['chorus', 'glow'].every(x => Object.values(GD.SPEC.music).some(s => s.fx === x)))
        f.push('流行音樂塔改名、特化不對');
      { // 塔:單一效果、同種疊加(+50%,最多 2 倍)、組合效果取代單一效果
        const tw = (ks, sp = {}) => { const W = mk(), t = at(W, 1, 'water'); stay(put(W, 0)); ks.forEach(k => bt(W, [t.x, t.y], k, sp[k])); go(W, 1); return [r4(t.am), r4(t.sk), r4(t.dm), t.rk].join(); };
        const want = { music: '0.8333,1,1,1', 'music,music': '0.7692,1,1,1', 'music,music,music': '0.7143,1,1,1', blues: '1,1.3,1,1', rock: '1,1,1.15,1', 'music,rock': '0.625,1,1,1', 'music,blues': '0.8333,1.3,1,1',
          'blues,rock': '1,1.3,1.15,1', 'music,blues,rock': '0.5618,1.39,1,0.8' };
        Object.entries(want).forEach(([k, w]) => { const r = tw(k.split(',')); if (r !== w) f.push('塔在 ' + k + ' 範圍裡:' + r + '(應該 ' + w + ')'); });
        const sp = [[{ blues: ['b', 'b2'] }, '1,1.8,1,1', '延長音'], [{ rock: ['b', 'b1'] }, '1,1,1.4,1', '熱血']];
        sp.forEach(([s, w, n]) => { const r = tw(Object.keys(s), s); if (r !== w) f.push(n + '不對:' + r); });
        const W = mk(), t = at(W, 1, 'rock'); t.lv = 6; t.p1 = 'b'; t.p2 = 'b1'; t.stat = GD.tstat(t, W); stay(put(W, 0)); const ws = [0, 1, 2].map(() => bt(W, [t.x, t.y], 'water')); go(W, 1);
        if (ws.some(w => r4(w.dm) !== 1.5)) f.push('搖滾樂團:3 座塔應該 +10%(' + ws.map(w => r4(w.dm)) + ')'); }
      { // 狂歡派對:8 秒停 2 秒(💦);場上冒名稱、這一波只記一次特殊事件燈
        const W = mk(), t = at(W, 1, 'water'); stay(put(W, 0)); bt(W, [t.x, t.y], 'music'); bt(W, [t.x, t.y], 'rock'); go(W, 470); const a = t.pause > 0; go(W, 20);
        if (a || !(t.pause > 0 && t.tiredT > W.t) || evN(W, 'mc', '狂歡派對') !== 1 || W.log.filter(l => l.n === '狂歡派對').length !== 1) f.push('狂歡派對累了停一下不對:' + [a, t.pause, evN(W, 'mc', '狂歡派對')]); }
      { // 快慢混搭:每 5 下有 1 下打空
        const W = mk(), [d] = road(W), t = at(W, 1, 'water'); stay(put(W, d)); bt(W, [t.x, t.y], 'music').cd = 1e9; bt(W, [t.x, t.y], 'blues'); go(W, 1200);
        const sh = W.ev.filter(e => e.k === 'shot' && e.tid === t.id).length, ms = evN(W, 'miss'); if (!(ms >= 2 && sh >= ms * 4 && sh <= ms * 4 + 4)) f.push('快慢混搭打空不對:打 ' + sh + ' 空 ' + ms); }
      { // 英雄:單一效果(鼓號樂隊、螢光棒應援、休息時間)和組合效果(狂歡派對力氣慢慢少、藍調搖滾、音樂祭)
        const hero = (ks, sp = {}) => { const W = mk(['eelA']), h = W.heroes[0], c = [180, 330]; stay(put(W, 0)); h.x = h.rx = c[0]; h.y = h.ry = c[1]; ks.forEach(k => bt(W, c, k, sp[k])); h.hp = h.D.hp; go(W, 60);
          return [r4(h.am), r4(h.dm), r4(h.uk), h.bk, h.vk, h.reg, +(h.hp < h.D.hp - .5)].join(); };
        const want = [[['music'], {}, '1,1,1,1,1,0,0'], [['music'], { music: ['a', 'a2'] }, '0.7692,1,1,0.7,1,0,0'], [['blues'], {}, '1,1,1,1,1,2,0'], [['blues'], { blues: ['b', 'b1'] }, '1,1,1,1,1,4,0'],
          [['rock'], {}, '1,1.15,1,1,1,0,0'], [['music', 'rock'], {}, '1,1.4,1,1,1,0,1'], [['blues', 'rock'], {}, '1,1,1.5,1,0.6,0,0'], [['music', 'blues'], {}, '1,1,1,1,1,2,0'], [['music', 'blues', 'rock'], {}, '1,1.52,1.65,1,1,0,1']];
        want.forEach(([ks, sp, w]) => { const r = hero(ks, sp); if (r !== w) f.push('英雄在 ' + ks + JSON.stringify(sp) + ' 範圍裡:' + r + '(應該 ' + w + ')'); }); }
      { // 螢光棒應援:被咬少掉的力氣 ×0.7;藍調搖滾:大絕招充能 ×1.5(倍數真的用上)
        const bite = sp => { const W = mk(['eelA']), h = W.heroes[0], [d, c] = road(W), p = put(W, d); p.P = Object.assign({}, p.P, { td: Object.assign({}, p.P.td, { spd: 0 }) }); p.hp = p.max = 1e6; p.calm = -1e9;
          h.x = h.rx = c[0]; h.y = h.ry = c[1]; bt(W, c, 'music', sp).cd = 1e9; h.hp = h.D.hp; go(W, 90); return h.D.hp - h.hp; };
        const a = bite(null), b = bite(['a', 'a2']); if (!(a > 0) || Math.abs(b / a - .7) > .02) f.push('螢光棒應援被咬不對:' + [a, b]);
        const en = ks => { const W = mk(['eelA']), h = W.heroes[0], c = [180, 330]; stay(put(W, 0)); h.x = h.rx = c[0]; h.y = h.ry = c[1]; ks.forEach(k => bt(W, c, k)); go(W, 2); const e0 = h.en, p = stay(put(W, 300)); GD.hit(W, p, 0, 'water', null); GD.hit(W, p, 0, 'cold', null); return h.en - e0; };
        const e1 = en([]), e2 = en(['blues', 'rock']); if (!(e1 > 0) || Math.abs(e2 / e1 - 1.5) > .01) f.push('藍調搖滾大絕招充能不對:' + [e1, e2]); }
      { // 害蟲:藍調變慢(慢板、深情獨奏只一隻、越聽越憂鬱、同種疊加);組合裡不再變慢
        const pv = (ks, sp = {}, o = {}) => { const W = mk(), [d, c] = road(W), p = stay(put(W, d)), q = o.q ? stay(put(W, d - 15)) : null; ks.forEach(k => bt(W, c, k, sp[k])); W.towers.forEach(t => { t.cd = 1e9; }); go(W, 1); if (o.bl) p.bluT = o.bl;
          return [r4(G.spd(W, p))].concat(q ? r4(G.spd(W, q)) : []).join(); };
        const want = [[['blues'], {}, {}, '0.6'], [['blues', 'blues'], {}, {}, '0.4'], [['blues'], { blues: ['a', 'a2'] }, {}, '0.45'], [['blues'], { blues: ['a', 'a2'] }, { bl: 8.2 }, '0.2349'],
          [['blues'], { blues: ['a', 'a1'] }, { q: 1 }, '0.15,1'], [['music', 'blues'], {}, {}, '1'], [['blues', 'rock'], {}, {}, '1']];
        want.forEach(([ks, sp, o, w]) => { const r = pv(ks, sp, o); if (r !== w) f.push('害蟲在 ' + ks + JSON.stringify(sp) + ' 範圍裡走路 ×' + r + '(應該 ' + w + ')'); }); }
      { // 搖滾:只在搖滾範圍裡震退 10(音箱加大 20);組合裡不震退
        const kb = (ks, sp = {}) => { const W = mk(), [d, c] = road(W), p = stay(put(W, d)); ks.forEach(k => bt(W, c, k, sp[k])); W.towers.forEach(t => { t.cd = t.k === 'rock' ? 0 : 1e9; }); go(W, 1); return +(d - p.d).toFixed(2); };
        const r = [kb(['rock']), kb(['rock'], { rock: ['a', 'a2'] }), kb(['music', 'rock'])]; if (r.join() !== '2.5,5,0') f.push('搖滾震退不對:' + r); }      // 超大隻(力氣 1e6)只推四分之一
      { // 跳到腳軟:跳完趴下 2 秒、被打 ×1.5、不走
        const W = mk(), [d, c] = road(W), p = stay(put(W, d)); bt(W, c, 'music'); bt(W, c, 'rock'); W.towers.forEach(t => { t.cd = 1e9; }); go(W, 1); p.st.dance = .1; go(W, 10);
        if (!(p.flop > 1.8) || G.spd(W, p) !== 0 || r4(G.hit(W, p, 'water', 1, null)) !== 1.5 || evN(W, 'mc', '跳到腳軟') !== 1) f.push('跳到腳軟不對:' + [p.flop, G.spd(W, p), evN(W, 'mc', '跳到腳軟')]); }
      { // 舞會傳染:流行+藍調裡跳舞,傳給旁邊在範圍外面的;只有流行不傳
        const sp = bl => { const W = mk(), [d, c] = road(W), p = stay(put(W, d)), m = bt(W, c, 'music'); if (bl) bt(W, c, 'blues'); m.stat.rng = Math.hypot(m.x - c[0], m.y - c[1]) + 4;
          const q = [d + 50, d - 50].map(e => stay(put(W, e))).find(q => Math.hypot(q.x - m.x, q.y - m.y) > m.stat.rng && Math.hypot(q.x - p.x, q.y - p.y) < 60);
          W.towers.forEach(t => { t.cd = t === m ? 0 : 1e9; }); go(W, 1); return [p.st.dance > 0, !!q && q.st.dance > 0].join(); };
        const r = [sp(1), sp(0)]; if (r.join('|') !== 'true,true|true,false') f.push('舞會傳染不對:' + r.join('|')); }
      { // 沒力氣(藍調+搖滾):沒力氣狀態、被打 ×1.2;暈頭轉向(三種):忽前忽後、被打 ×1.44
        const W = mk(), [d, c] = road(W), p = stay(put(W, d)); bt(W, c, 'blues'); bt(W, c, 'rock'); W.towers.forEach(t => { t.cd = 1e9; }); go(W, 2);
        if (!(p.st.weak > 0) || r4(G.hit(W, p, 'water', 1, null)) !== 1.2) f.push('沒力氣不對');
        const W2 = mk(), [d2, c2] = road(W2), q = stay(put(W2, d2)); ['music', 'blues', 'rock'].forEach(k => bt(W2, c2, k)); W2.towers.forEach(t => { t.cd = 1e9; }); go(W2, 2); go(W2, 15);      // 取每半秒的中間,避開小數誤差
        const v = []; for (let i = 0; i < 4; i++) { v.push(G.spd(W2, q)); go(W2, 30); } v.push(G.spd(W2, q)); go(W2, 120); v.push(G.spd(W2, q));
        if (v.join() !== '1,-0.8,1,-0.8,1,1' || r4(G.hit(W2, q, 'water', 1, null)) !== 1.44 || evN(W2, 'mc', '暈頭轉向') !== 1) f.push('暈頭轉向不對:' + v + '|' + G.hit(W2, q, 'water', 1, null)); }
      { // 搖滾吵醒:睡眠塔催眠的才弄巧成拙;耳塞不吵醒也不打;別的原因睡著的吵醒不算
        const wake = (o = {}) => { const W = mk(), [d, c] = road(W), p = stay(put(W, d)), s = bt(W, c, 'sleep'), r = bt(W, c, 'rock', o.plug ? ['b', 'b2'] : null);
          W.towers.forEach(t => { t.cd = t === s && !o.self ? 0 : 1e9; }); go(W, 1); if (o.self) GD.hit(W, p, 0, 'sleep', null); s.cd = 1e9; const z = p.st.sleep > 0, h0 = p.hp; r.cd = 0; go(W, 1);
          return [z, p.st.sleep > 0, p.hp < h0, evN(W, 'oops'), W.log.filter(l => l.n === '弄巧成拙').length].join(); };
        const r = [wake(), wake({ plug: 1 }), wake({ self: 1 })]; if (r.join('|') !== 'true,false,true,1,1|true,true,false,0,0|true,false,true,0,0') f.push('搖滾吵醒不對:' + r.join('|')); }
      { // 副歌:每 10 秒範圍裡的塔 2 秒內攻擊快一倍
        const W = mk(), t = at(W, 1, 'water'); stay(put(W, 0)); bt(W, [t.x, t.y], 'music', ['a', 'a1']); go(W, 599); const a = r4(t.am); go(W, 4); const b = r4(t.am); go(W, 125); const c = r4(t.am);
        if ([a, b, c].join() !== '0.8333,0.4167,0.8333') f.push('副歌不對:' + [a, b, c]); }
      { // 爵士即興:每 6 秒挑一座範圍裡的塔,下一下 ×3
        const W = mk(), [d] = road(W), t = at(W, 1, 'water'); stay(put(W, d)); t.cd = 1e9; bt(W, [t.x, t.y], 'blues', ['b', 'b1']); go(W, 359); const a = t.dm; go(W, 4); const b = t.dm; t.cd = 0; go(W, 1); go(W, 1);
        if ([a, b, t.dm, evN(W, 'jazz')].join() !== '1,3,1,1') f.push('爵士即興不對:' + [a, b, t.dm, evN(W, 'jazz')]); }
      { // 重低音:每 4 秒多一次 2 倍的傷;吉他獨奏只打最前面一隻 ×2.5
        const W = mk(), [d, c] = road(W), p = stay(put(W, d)), r = bt(W, c, 'rock', ['a', 'a1']); r.cd = 0; let h0 = p.hp; go(W, 1); const a = h0 - p.hp; h0 = p.hp; go(W, 121); const b = h0 - p.hp;
        if (Math.abs(a - 3 * r.stat.dmg) > .01 || Math.abs(b - r.stat.dmg) > .01) f.push('重低音不對:' + [a, b, r.stat.dmg]);
        const W2 = mk(), [d2, c2] = road(W2), p1 = stay(put(W2, d2)), p2 = stay(put(W2, d2 - 15)), g = bt(W2, c2, 'rock', ['a', 'a2']); g.cd = 0; go(W2, 1);
        if (Math.abs(p1.max - p1.hp - GD.lvDmg(g.D, 6) * 2.5 * GD.FP_K[4]) > .01 || p2.hp !== p2.max) f.push('吉他獨奏不對:' + [p1.max - p1.hp, p2.max - p2.hp]); }
      return f;
    },
    marked: () => {      // 監測站(guard-tech 14)
      const f = [], r4 = x => +x.toFixed(4), G = GD.TRAIT.marked;
      const mon = (sp, o = {}) => { const W = mk(o.h ? ['eelA'] : []), t = at(W, 1, 'monitor'); if (sp) { t.lv = 6; [t.p1, t.p2] = sp; t.stat = GD.tstat(t, W); }
        const d = GD.near(W.routes[0], t.x, t.y).d, p = stay(put(W, d)); if (o.tk) W.tk.ipm = .3; go(W, 2); return { W, t, p, d }; };
      const mul = (p, src, el = 'x', W) => r4(G.hit(W, p, el, 1, src));
      { const { W, t, p } = mon(null, { h: 1 }); if (!(p.mkT > W.t) || p.hitT !== -9 || !(t.cd > .9) || !p.tr.includes(G)) f.push('沒有標記害蟲,或監測站自己出手了');
        const w = at(W, 2, 'water'), h = W.heroes[0]; if (mul(p, w, 'water', W) !== 1.2 || mul(p, h, 'water', W) !== 1 || mul(p, null, 'water', W) !== 1) f.push('標記倍數不對');
        p.d = 0; go(W, 230); const a = p.mkT > W.t; go(W, 20); if (!a || p.mkT > W.t || mul(p, w, 'water', W) !== 1) f.push('標記不是 4 秒'); }
      { const s = mon(['a', 'a1']), w = at(s.W, 2, 'water'), sh = { k: 'water', stat: { vs: { insect: 1.5 } } };
        if (mul(s.p, w, 'water', s.W) !== 1.2 || mul(s.p, sh, 'x', s.W) !== 1.44) f.push('弱點分析不對:' + [mul(s.p, w, 'water', s.W), mul(s.p, sh, 'x', s.W)]); }
      { const s = mon(['b', 'b2'], { h: 1 }); if (mul(s.p, s.W.heroes[0], 'x', s.W) !== 1.2) f.push('共享資料不對'); }
      { const W = mk(), t = at(W, 1, 'monitor'); t.lv = 3; t.p1 = 'b'; t.stat = GD.tstat(t, W); const d = GD.near(W.routes[0], t.x, t.y).d, p = stay(put(W, d)); go(W, 2); p.d = 0; go(W, 370); if (!(p.mkT > W.t)) f.push('標記更久不是 7 秒'); }
      { const a = mon(['a', 'a1']), b = mon(['b', 'b1']); if (!(a.t.stat.rng > b.t.stat.rng * 1.29)) f.push('看得更遠範圍沒有變大'); }
      { const sc = (sp, n = 2) => { const { W, t, d } = mon(sp); const xy = [[60, 0], [-60, 0], [0, 60], [0, -60], [45, 45], [-45, 45], [45, -45], [-45, -45]].map(([a, b]) => [t.x + a, t.y + b]).find(([x, y]) => GD.canBuild(W, x, y)), s = GD.build(W, ...xy, 'scare');
          stay(put(W, d - 10)); if (n > 1) stay(put(W, d + 10)); go(W, 2); return r4(s.dm); };
        if (sc(['a', 'a2']) !== 1.3 || sc(['a', 'a1']) !== 1 || sc(['a', 'a2'], 1) !== 1) f.push('熱點不對:' + [sc(['a', 'a2']), sc(['a', 'a1']), sc(['a', 'a2'], 1)]); }
      { const W = mk(), t = at(W, 1, 'monitor'); t.lv = 6; t.p1 = 'b'; t.p2 = 'b1'; t.stat = GD.tstat(t, W); const d = GD.near(W.routes[0], t.x, t.y).d, full = GD.cost(W, 'water', 1);
        for (let i = 0; i < 9; i++) stay(put(W, d)); go(W, 2); const c9 = GD.cost(W, 'water', 1); stay(put(W, d)); go(W, 2); const c10 = GD.cost(W, 'water', 1); at(W, 2, 'water'); const after = GD.cost(W, 'water', 1);
        if (c9 !== full || c10 !== Math.round(GD.TOWERS.water.cost[0] * W.mod.cost * .9) || after !== full) f.push('數蟲折扣不對:' + [full, c9, c10, after]); }
      { const s = mon(null, { tk: 1 }); if (!(s.p._hk && s.p._hk.monitor)) f.push('綜合防治沒算到標記'); }
      return f;
    },
    respec: () => {      // 效果重複整理(guard-tech 15):濕濕的霧、沾毒、夢遊亂撞、驅避
      const f = [], tw = (k, sp) => { const W = mk(), t = at(W, 1, k); t.lv = 6; [t.p1, t.p2] = sp; t.stat = GD.tstat(t, W); return { W, t, d: GD.near(W.routes[0], t.x, t.y).d }; };
      const walk = p => { p.hp = p.max = 1e6; p.calm = -1e9; p.P = Object.assign({}, p.P, { td: Object.assign({}, p.P.td, { atk: 0 }) }); return p; };
      { const { W, t, d } = tw('water', ['b', 'b1']), p = walk(put(W, d)); t.cd = 0; go(W, 1); const z = W.zones.find(z => z.k === 'mist'); p.st.wet = 0; go(W, 1);
        const q = walk(put(W, p.d)); const d0 = q.d; go(W, 30); if (!z || !(p.st.wet > 0) || !(q.st.wet > 0) || q.d - d0 < q.P.td.spd * W.spd * .5 * .95) f.push('濕濕的霧不對:' + [!!z, p.st.wet, q.st.wet, q.d - d0]); }
      { const { W, t, d } = tw('poison', ['a', 'a2']), p = stay(put(W, d)); t.cd = 0; go(W, 1); W.zones.length = 0; t.pause = 1e9; const q = stay(put(W, 0)); q.d = p.d - 20; [q.x, q.y] = GD.at(W.routes[0], q.d); go(W, 2);
        const r = stay(put(W, p.d - 90)); go(W, 2); if (!(p.toxT > 0) || !(q.st.weak > 0) || r.st.weak > 0 || p.st.sticky > 0) f.push('沾毒不對:' + [p.toxT, q.st.weak, r.st.weak, p.st.sticky]); }
      { const { W, t, d } = tw('sleep', ['a', 'a1']), p = stay(put(W, d)), q = stay(put(W, d - 20)); t.cd = 0; go(W, 1); t.pause = 1e9; const s = p.st.sleep > 0 ? p : q, o = s === p ? q : p, h0 = o.hp, d0 = s.d; go(W, 62);
        if (!(s.st.sleep > 0) || h0 - o.hp !== 12 || s.d !== d0) f.push('夢遊亂撞不對:' + [s.st.sleep, h0 - o.hp, s.d - d0]); }
      { const { W, t } = tw('scare', ['r', 'r1']), p = walk(put(W, 300)); t.pause = 1e9; W.zones.push({ k: 'smoke', x: p.x, y: p.y, r: 2000, t: 99, t0: 99 }, { k: 'smoke', x: p.x, y: p.y, r: 2000, t: 99, t0: 99 });
        const d0 = p.d; go(W, 30); const back = p.d - d0; go(W, 270); const net = p.d - d0;
        const u = at(W, 2, 'scare'); u.lv = 3; u.p1 = 'r'; if (GD.tstat(u, W).zone[0] !== 'smoke' || t.stat.zone[0] !== 'smoke' || !(back < 0) || !(net > 0)) f.push('驅避不對:' + [t.stat.zone[0], back, net]); }
      return f;
    }
  };
})();
Object.assign(vm.runInContext('GT_TEST', ctx), TT, TW);

function zhuyinMissing() {
  const z = vm.createContext({ Math, console }); vm.runInContext(rd('zhuyin.js') + `
const Zmap = {};
(function () { let cur = null; for (const ch of ZSTR) { const c = ch.codePointAt(0); if ((c >= 0x3100 && c <= 0x312f) || 'ˊˇˋ˙'.includes(ch)) { if (cur) Zmap[cur] += ch; } else { cur = ch; Zmap[cur] = ''; } } })();
this.Zmap = Zmap;`, z, { filename: 'zhuyin.js' });      // 和 game.js 開頭的 ZSTR 解析一樣
  for (const f of ['zhuyin2.js', 'zhuyin3.js', 'zhuyin4.js']) vm.runInContext(rd(f), z, { filename: f });
  const txt = [['guard.js', 'guard_trait.js', 'guard_tech.js', 'guard_fx.js', 'guard_content.js', 'guard_auto.js', 'guard_ui.js'].map(f => fs.existsSync(path.join(root, f)) ? rd(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '') : '').join('\n')];
  GD.LV.concat([GD.advLevel([ctx.PESTS.find(p => p.td)])]).forEach(L => { txt.push(L.t, L.key, L.hint); L.star3.forEach(c => txt.push(GD.star3txt(c))); });
  txt.push(rd('guard_lv.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, ''));
  ctx.PESTS.filter(p => p.td).forEach(p => txt.push(p.n));
  const miss = new Map(); txt.join('\n').replace(/[㐀-鿿]/g, c => { if (!z.Zmap[c]) miss.set(c, (miss.get(c) || 0) + 1); return c; });
  return [...miss.keys()];
}

let bad = 0; const t0 = Date.now();
const nm = p => p.map(t => GD.TOWERS[t].em + GD.TOWERS[t].n).join('+');
const slotsAt = n => Math.min(K.length, 1 + Math.floor(n / 3));      // 這關之前過了 n 關時的塔位
const LEVELS = GD.LV.map((L, k) => ({ L, id: k + 1, tag: '第 ' + (k + 1) + ' 關', slots: slotsAt(k), min: k === 0 ? 8 : k < 3 ? 4 : 0, max: k < 3 ? 99 : 4 }))
  .concat((GD.LVH || []).map((L, k) => ({ L, id: 'h' + (k + 1), tag: '困難第 ' + (k + 1) + ' 關', slots: slotsAt(GD.LV.filter(M => M.ch <= L.ch).length + k), min: 0, max: 2 })));      // 困難第 k+1 關:前面過了到這章為止的普通關,加上前面的困難關
const want = V => !pick.size || pick.has(V.id) || (typeof V.id === 'string' && pick.has('h'));
const ho = (L, p) => { const c = L.combo.find(c => c.t === p); return c && c.h ? { heroAt: c.h } : {}; };      // h:英雄站到哪種塔旁邊
/** 用 pts 點科技樹(和結構無關,只照 GD.techCost、GD.techCan):deep = 一枝點完再換下一枝,不然先點最便宜的 */
const techPick = (pts, deep, ch = 99) => {
  const all = Object.keys(GD.TECH).flatMap((b, bi) => GD.TECH[b].t.flatMap((r, i) => r.map((_, k) => { const id = b + '.' + i + '.' + k; return { id, bi, c: GD.techCost(id) }; })));
  const ids = []; let left = pts;
  for (;;) {
    const ok = all.filter(n => !ids.includes(n.id) && n.c <= left && GD.techCan(ids, n.id, ch)).sort((a, b) => deep ? a.bi - b.bi || a.c - b.c : a.c - b.c || a.bi - b.bi);
    if (!ok.length) return { ids, left };
    ids.push(ok[0].id); left -= ok[0].c;
  }
};
if (args.includes('-t')) {      // 科技樹中段抽測:只印報表
  const per = GD.LV.filter(L => L.ch === 1).length * 3 + (GD.LVH || []).filter(L => L.ch === 1).length * 6, Ls = LEVELS.filter(want);
  const L0 = Ls[0].L, p0 = L0.combo[0].t, a = run(L0, p0, ho(L0, p0)), b = run(L0, p0, Object.assign({ tk: GD.techFx(techPick(0).ids) }, ho(L0, p0)));
  if (a.won !== b.won || a.hearts !== b.hearts || a.W.t !== b.W.t) { bad++; console.log('✗ 0 點和沒點科技樹的結果不一樣'); }
  const sum = {};
  [1, 2, 3, 4, 5, 6].forEach(c => [0, 1].forEach(deep => {
    const P = techPick(per * c, deep, c), tk = GD.techFx(P.ids), miss = []; let n = 0, ok = 0, h = 0;
    Ls.forEach(V => V.L.combo.forEach(({ t: p }) => { const r = run(V.L, p, Object.assign({ tk }, ho(V.L, p))); n++; h += r.hearts; if (r.won) ok++; else miss.push(V.tag + ' ' + nm(p)); }));
    sum[c + '' + deep] = h;
    console.log(`  第 ${c} 章做完 ${per * c} 點(${deep ? '深' : '廣'}:${P.ids.length} 個、剩 ${P.left}):奇效組合過 ${ok}/${n},心平均 ${(h / n).toFixed(1)}` + '\n    ' + Object.keys(GD.TECH).map(b => GD.TECH[b].em + P.ids.filter(id => id.startsWith(b + '.')).length).join(' ') + (miss.length ? '\n    沒過:' + miss.join('、') : '') + (verbose ? '\n    ' + P.ids.map(id => GD.techNode(id).n).join(' ') : ''));
  }));
  if (sum['60'] < sum['10'] || sum['61'] < sum['11']) console.log('  ⚠ 點數多了,剩下的心反而變少');
  console.log(`科技樹中段抽測(${Ls.length} 關、每章 ${per} 點);有問題 ${bad} 項;耗時 ${((Date.now() - t0) / 1000).toFixed(1)} 秒`);
  process.exitCode = bad ? 1 : 0;
  return;      // node 的 CommonJS 允許最外層 return:-t 只跑這一段
}
if (!units) LEVELS.filter(want).forEach(({ L, tag: lt, slots, min, max }) => {
  const flags = [], memo = new Map(), sim = (p, o = {}) => { const k = p.join() + JSON.stringify(o); if (!memo.has(k)) memo.set(k, run(L, p, o)); return memo.get(k); };
  // 1. 什麼都不做
  const idle = run(L, [], { heroes: [] }); if (idle.won) flags.push('不蓋塔也過了');
  // 2. 每一種起手塔
  const soloWin = KA.filter(t => { const r = sim([t]); if (verbose) console.log('   ', GD.TOWERS[t].n.padEnd(4, ' '), tag(r)); return r.won; });
  if (soloWin.length < min) flags.push(`單帶一種塔只有 ${soloWin.length} 種過得了(要 ${min} 種)`);
  if (soloWin.length > max) flags.push(`單帶一種塔有 ${soloWin.length} 種過得了(最多 ${max} 種):${nm(soloWin)}`);
  // 3. 奇效組合:過得了,前進力 ×1.2 也過得了
  const combos = (L.combo || []).map(c => c.t);
  if (!combos.length) flags.push('沒有奇效組合');
  combos.forEach(p => {
    if (p.length > slots) flags.push(`奇效組合 ${nm(p)} 有 ${p.length} 種塔,超過塔位 ${slots}`);
    const r = sim(p, ho(L, p)), r2 = sim(p, Object.assign({ hpK: 1.2 }, ho(L, p)));
    if (verbose) console.log('    ✨', nm(p), tag(r), '| ×1.2', tag(r2));
    if (!r.won) flags.push('奇效組合過不了:' + nm(p)); else if (!r2.won) flags.push('奇效組合沒有餘裕(前進力 ×1.2 就輸):' + nm(p));
  });
  if (specs) K.forEach(t => console.log('    ' + GD.TOWERS[t].n + ' ' + [['1A', '2A', '3A'], ['1B', '2B', '3B'], ['1B', '2C', '3C'], ['1C', '2D', '3D']].map(sp => { const r = run(L, [t], { spec: sp }); return GD.SPEC[t][sp[2]].n + (r.won ? '過' + '⭐'.repeat(1 + r.J.n) : '輸'); }).join('  ')));
  const head = `${lt}(塔位 ${slots})單塔過 ${soloWin.length}/${KA.length}、奇效 ${combos.filter(p => sim(p, ho(L, p)).won && sim(p, Object.assign({ hpK: 1.2 }, ho(L, p))).won).length}/${combos.length}`;
  if (quick) { console.log((flags.length ? '✗ ' : '✓ ') + head + (flags.length ? '\n    ' + flags.join('\n    ') : '')); if (flags.length) bad++; return; }
  // 4. 第 3 顆星的條件:照順序找(奇效組合 → 單塔 → 兩種 → 三種),每種另外試不帶英雄、加速、少蓋幾座;跑過的不重跑
  const OPTS = [{}, { heroes: [] }, { spd: 1.75 }, { spd: 1.5 }, { maxT: 3 }, { maxT: 2 }];
  const lists = combos.concat(K.map(t => [t]));
  if (slots >= 2) K.forEach((a, i) => K.forEach((b, j) => { if (i !== j) lists.push([a, b]); }));      // 順序有差:第一種是起手塔(決定流派)
  if (slots >= 3) K.forEach((a, i) => K.forEach((b, j) => K.forEach((c, l) => { if (j > i && l > j) lists.push([a, b, c]); })));
  L.star3.forEach(c => {
    let hit = null;
    for (const p of lists) { if (p.length > slots) continue; for (const o of OPTS) { const r = sim(p, o); if (r.won && GD.star3ok(r.W, c, o.heroes ? 0 : 2)) { hit = [p, o]; break; } } if (hit) break; }
    if (!hit) flags.push('拿不到:' + GD.star3txt(c));
    else if (verbose) console.log('    ⭐3「' + GD.star3txt(c) + '」例:' + nm(hit[0]) + (hit[1].heroes ? ' 不帶英雄' : '') + (hit[1].spd ? ' ' + hit[1].spd + '倍' : '') + (hit[1].maxT ? ' 最多 ' + hit[1].maxT + ' 座' : ''));
  });
  // 5. 同樣輸入同樣結果
  const a = run(L, ['water', 'cold']), b = run(L, ['water', 'cold']);
  if (a.won !== b.won || a.hearts !== b.hearts || a.W.t !== b.W.t || a.W.reactN !== b.W.reactN) flags.push('同樣的玩法結果不一樣');
  console.log(`${flags.length ? '✗' : '✓'} ${head}  ${L.t.slice(0, 14)}…` + (flags.length ? '\n    ' + flags.join('\n    ') : ''));
  if (flags.length) bad++;
});
// 下面是單元測試:用測試專用的節點(gd_test_nodes.js,一個節點一種效果),先關掉塔和塔的賦魔、塔和英雄的互動、奇效組合、元素相剋、害蟲的防禦,一次只看一條規則(這些在 gd_content_test.js 驗)
const KEEP = { SPEC: GD.SPEC, INTERACTIONS: GD.INTERACTIONS, comboOn: GD.comboOn, elemMul: GD.elemMul };
const TD0 = ctx.PESTS.filter(p => p.td).map(p => [p, p.td]), PLAIN = ['pDef', 'mDef', 'pArmor', 'mArmor', 'tags'];
const unitMode = on => { TD0.forEach(([p, td]) => { p.td = on ? Object.fromEntries(Object.entries(td).filter(([k]) => !PLAIN.includes(k))) : td; }); if (!on) return Object.assign(GD, KEEP); const N = require('./gd_test_nodes.js'); GD.SPEC = Object.fromEntries(Object.entries(KEEP.SPEC).map(([k, S]) => [k, Object.assign({}, S, N[k])])); GD.INTERACTIONS = {}; GD.comboOn = () => []; GD.elemMul = () => 1; };
unitMode(1);
// 攻勢、長大
if (!pick.size) {
  const flags = [], L = FIX.LV[0], A = GD.atk(L);
  { const W = GD.init(L, { pests: ctx.PESTS });
    for (let i = 0; i < 600; i++) GD.step(W); if (!W.brk || W.wave !== -1 || W.pests.length) flags.push('沒按「開始」害蟲就來了');
    if (!GD.callWave(W) || W.brk || W.wave !== 0) flags.push('按了「開始」沒有開第一波攻勢');
    if (A.length < 2) flags.push('第 1 關只有 1 波攻勢');
    else {
      for (let i = 0; i < 60 * 600 && !W.brk && !W.lost; i++) { W.pests.forEach(p => { p.hp = 0; }); GD.step(W); }      // 害蟲一出來就捉走
      if (!W.brk || W.wave !== A[1] - 1) flags.push('攻勢打完沒有停下來問「要調整嗎?」(第 ' + (W.wave + 1) + ' 波)');
      for (let i = 0; i < 600; i++) GD.step(W); if (W.wave !== A[1] - 1) flags.push('停下來的時候自己開了下一波');
      if (!GD.callWave(W) || W.wave !== A[1]) flags.push('按了「下一波攻勢」沒有開');
    }
  }
  { const W = GD.init(L, { pests: ctx.PESTS }); W.brk = false; W.wave = L.waves.length - 1;      // 不自己出害蟲,只看放進去的這隻
    GD.spawn(W, 'armyworm', 0); const p = W.pests[0], hp0 = p.max, go = s => { for (let i = 0; i < 60 * s; i++) { GD.step(W); p.d = 0; } };      // 一直放回起點,不要走到家
    go(4.9); if (p.grow !== 1) flags.push('不到 ' + GD.GROW.t + ' 秒就長大了');
    go(3); if (!(p.grow > 1 && p.max > hp0)) flags.push(GD.GROW.t + ' 秒沒被影響沒有長大');
    const g1 = p.grow; GD.hit(W, p, 0, 'water', null); go(2); if (p.grow !== g1) flags.push('被影響了還在長大(或縮回去了)');
    go(60); if (p.grow !== GD.GROW.max) flags.push('長大不是最多 ' + GD.GROW.max + ' 倍(' + p.grow + ')');
    if (!W.ev.some(e => e.k === 'grow')) flags.push('長大沒有發事件(知識卡)'); }
  console.log(`${flags.length ? '✗' : '✓'} 攻勢、長大:第 1 關 ${A.length} 波攻勢;長大 ${GD.GROW.t} 秒後每秒 ×${GD.GROW.k}、最多 ${GD.GROW.max} 倍` + (flags.length ? '\n    ' + flags.join('\n    ') : ''));
  if (flags.length) bad++;
}
// 英雄
if (!pick.size) {
  const flags = [], L = FIX.LV[0], ids = Object.keys(GD.HEROES);
  if (GD.heroLv(0) !== 1 || GD.heroLv(GD.HXP[9]) !== 10 || GD.heroLv(GD.HXP[2] - 1) !== 2) flags.push('經驗和等級對不上');
  [[0, 0, 0, 0], [1, 1, 1, 1]].forEach(tk => ids.forEach(id => {
    const rec = { xp: GD.HXP[9], tal: tk.slice(0, 3), awake: tk[3] }, D = GD.heroStat(id, rec);
    if (![D.hp, D.dmg, D.rng, D.rate, D.mcd, D.big, D.ultK].every(v => Number.isFinite(v) && v > 0)) flags.push(GD.HEROES[id].n + ' 天賦點滿後數值不對');
    if (GD.heroDue(id, rec)) flags.push(GD.HEROES[id].n + ' 天賦都選了還說沒選');
  }));
  if (GD.heroDue('eelA', { xp: GD.HXP[2] }) !== 'tal' || GD.heroDue('eelA', { xp: GD.HXP[9], tal: [0, 0, 0] }) !== 'awake') flags.push('沒有提醒該選天賦、覺醒');
  ['bare', 'max'].forEach(mode => {
    const rec = mode === 'max' ? Object.fromEntries(ids.map(id => [id, { xp: GD.HXP[9], tal: [1, 0, 1], awake: 1 }])) : {};
    const W = GD.init(L, { heroes: ids, heroRec: rec, pests: ctx.PESTS }); W.hearts = 4;
    for (let i = 0; i < 4; i++) { GD.spawn(W, i % 2 ? 'armyworm' : 'giantsnail', 0); const p = W.pests[W.pests.length - 1]; p.d = 300 + i * 25; [p.x, p.y] = GD.at(W.routes[0], p.d); }
    W.heroes.forEach(h => { const p = W.pests[0]; h.x = h.rx = p.x + 20; h.y = h.ry = p.y; });
    const hp0 = W.pests.map(p => p.hp).reduce((a, b) => a + b);
    W.heroes.forEach(h => { if (!GD.magic(W, h, W.pests[0].x, W.pests[0].y)) flags.push(h.D.n + ' 放不出魔法'); if (GD.magic(W, h, 0, 0)) flags.push(h.D.n + ' 魔法沒有冷卻'); });
    if (W.hearts !== 4.2) flags.push('醫療魔法沒有讓家回 0.2 顆心(' + W.hearts + ')');
    if (GD.ult(W, W.heroes[0], 0, 0)) flags.push('能量不夠也放得出大絕招');
    W.heroes.forEach(h => { h.en = 100; if (!GD.ult(W, h, W.pests[0].x, W.pests[0].y)) flags.push(h.D.n + ' 放不出大絕招'); });
    const walls = W.objs.filter(o => o.wall).length; if (walls !== 3) flags.push('整片花園沒有冒出 3 隻花園鰻(' + walls + ')');
    for (let i = 0; i < 60 * 10; i++) GD.step(W);
    if (W.objs.some(o => o.wall)) flags.push('整片花園 8 秒後沒有縮回去');
    if (W.heroes.some(h => !Number.isFinite(h.hp)) || W.pests.some(p => !Number.isFinite(p.hp))) flags.push('放完魔法、大絕招後數值壞掉(' + mode + ')');
    if (W.pests.length === 4 && W.pests.map(p => p.hp).reduce((a, b) => a + b) >= hp0) flags.push('魔法、大絕招都沒有打到害蟲');
  });
  { const W = GD.init(L, { heroes: ['eelA'], care: { eelA: 1 }, pests: ctx.PESTS }), W2 = GD.init(L, { heroes: ['eelA'], pests: ctx.PESTS }), W3 = GD.init(L, { heroes: ['eelA'], pests: ctx.PESTS, mod: GD.SCHOOLS.magic.mod });
    [W, W2, W3].forEach(w => { GD.spawn(w, 'armyworm', 0); w.pests[0].hp = 0; GD.step(w); });
    if (!(W.heroes[0].en > W2.heroes[0].en && W3.heroes[0].en > W2.heroes[0].en)) flags.push('照顧加成或奇幻派沒有讓大絕招充得快'); }
  { const W = GD.init(L, { heroes: ['eelB', 'eelA'], pests: ctx.PESTS }), [b, a] = W.heroes; a.x = b.x + 180; a.y = b.y; a.hp = 10; GD.magic(W, b, b.x, b.y);
    if (!(a.hp > 10)) flags.push('醫療魔法沒有補到 180 像素外的英雄'); }
  { const W = GD.init(L, { pests: ctx.PESTS, mod: GD.SCHOOLS.phys.mod }), g0 = W.gold; GD.spawn(W, 'armyworm', 0); const p = W.pests[0]; GD.hit(W, p, 0, 'water', null); GD.hit(W, p, 0, 'cold', null);
    if (W.gold !== g0 + 15) flags.push('理化派第一次發生反應沒有多給 🏅15'); }
  console.log(`${flags.length ? '✗' : '✓'} 英雄:${ids.length} 位的魔法、大絕招、天賦、覺醒` + (flags.length ? '\n    ' + flags.join('\n    ') : ''));
  if (flags.length) bad++;
}
// 重力塔:會飛的被拉到地上、小黑洞往中間拉、傳送門把走最遠的傳回去
if (!pick.size) {
  const flags = [], L = FIX.LV[0], mk = () => { const W = GD.init(L, { pests: ctx.PESTS, towers: ['grav'] }); W.gold = 1e6; return W; };
  const put = (W, d) => { GD.spawn(W, 'armyworm', 0); const p = W.pests[W.pests.length - 1]; p.d = d; [p.x, p.y] = GD.at(W.routes[0], d); return p; };
  { const W = mk(), p = put(W, 300); p.P = Object.assign({}, p.P, { td: Object.assign({}, p.P.td, { fly: 1 }) });      // 假的會飛害蟲
    if (!GD.fly(p)) flags.push('假的會飛害蟲不會飛');
    GD.hit(W, p, 0, 'grav', null); if (GD.fly(p)) flags.push('重力沒有把會飛的拉到地上'); }
  { const W = mk(), [x, y] = GD.at(W.routes[0], 400); W.zones.push({ k: 'hole', x, y, r: 50, t: 3, t0: 3 }); const p = put(W, 440);
    for (let i = 0; i < 30; i++) GD.step(W); if (!(p.d < 440)) flags.push('小黑洞沒有把害蟲往中間拉(' + Math.round(p.d) + ')'); }
  { const W = mk(), t = at(W, 2, 'grav'); GD.upgrade(W, t); GD.upgrade(W, t, 'b');
    const R = W.routes[0]; let d0 = 0; for (let d = 0; d < R.len; d += 5) { const [x, y] = GD.at(R, d); if (Math.hypot(x - t.x, y - t.y) < t.stat.rng - 10) d0 = d; }
    const p = put(W, d0); t.cd = 0; for (let i = 0; i < 5; i++) GD.step(W);
    if (t.p1 !== 'b' || !(p.d < d0 - 50)) flags.push('傳送門沒有把害蟲傳回後面(' + t.p1 + ' ' + d0 + ' → ' + Math.round(p.d) + ')'); }
  console.log(`${flags.length ? '✗' : '✓'} 重力塔:拉到地上、黑洞、傳送門` + (flags.length ? '\n    ' + flags.join('\n    ') : ''));
  if (flags.length) bad++;
}
// 防治派
if (!pick.size) {
  const flags = [], L = FIX.LV[0], mk = () => { const W = GD.init(L, { pests: ctx.PESTS }); W.gold = 1e6; return W; };
  const spotNear = (W, x, y, r) => SPOTS.findIndex(([sx, sy]) => GD.canBuild(W, sx, sy) && Math.hypot(sx - x, sy - y) <= r);
  const grow = (W, t, path) => { for (let lv = t.lv; lv < 9; lv++) { const P = GD.picks(t); if (!GD.upgrade(W, t, P ? path[[2, 5, 8].indexOf(t.lv)] : undefined)) return false; } return true; };
  const forms = new Set();
  ['1A,2A,3A', '1B,2B,3B', '1B,2C,3C', '1C,2D,3D', '1C,2E,3E'].map(x => x.split(',')).forEach(path => {
    const p3 = path[2], W = GD.init(L, { pests: ctx.PESTS, tk: { 'evo.ctl': 1 } }); W.gold = 1e6; const gen = at(W, 0, 'gen'), t = at(W, spotNear(W, gen.x, gen.y, gen.D.rng), 'scare');
    if (!t || !grow(W, t, path) || t.p3 !== p3) flags.push('進化不到 ' + GD.SPEC.scare[p3].n); else forms.add(p3);
    if (GD.SPEC.scare[p3].power) { const W2 = mk(), t2 = at(W2, 0, 'scare'); grow(W2, t2, path.slice(0, 2).concat('x')); if (GD.upgrade(W2, t2, p3)) flags.push('沒電也選得到 ' + GD.SPEC.scare[p3].n); }
  });
  const nForms = 1 + 3 + 5 + forms.size;
  { // 籠子:最多 2 個、關住、送走、被打壞救出同伴
    const W = mk(), t = at(W, 0, 'scare'); GD.upgrade(W, t); GD.upgrade(W, t, 'c');
    const mine = () => W.objs.filter(o => o.tid === t.id);
    if (mine().length !== 2) flags.push('竹編籠一開始沒有自動放 2 個(' + mine().length + ')');
    const o = mine()[0], R = W.routes[o.ri]; GD.place(W, t, ...GD.at(R, Math.max(0, o.d - 30))); if (mine().length !== 2) flags.push('同一座塔放了超過 2 個');
    W.objs = W.objs.filter(q => q === o);      // 只留一個籠子,另一個不要把後面的害蟲先關起來
    t.pause = 1e9;      // 塔先不要打,只看籠子
    GD.spawn(W, 'giantsnail', o.ri); const a = W.pests[W.pests.length - 1]; a.d = o.d - 5; [a.x, a.y] = GD.at(R, a.d); GD.step(W);
    if (a.trap !== o) flags.push('籠子沒有關住走進來的害蟲');
    GD.spawn(W, 'armyworm', o.ri); const b = W.pests[W.pests.length - 1]; b.hp = b.max = 200; b.d = o.d - 28;      // 只有大隻咬得動籠子
    [b.x, b.y] = GD.at(R, b.d); o.hp = 1;
    for (let i = 0; i < 600 && o.rest <= 0; i++) GD.step(W);
    if (o.rest <= 0) flags.push('害蟲沒有攻擊關著同伴的籠子'); else if (a.trap || a.gone) flags.push('籠子壞了,同伴沒有被救出來');
    if (!GD.repair(W, o) || o.hp !== o.max) flags.push('籠子修不好');
    const W2 = mk(), t2 = at(W2, 0, 'scare'); GD.upgrade(W2, t2); GD.upgrade(W2, t2, 'c'); t2.pause = 1e9; const o2 = W2.objs[0], R2 = W2.routes[o2.ri];
    GD.spawn(W2, 'armyworm', o2.ri); const c = W2.pests[0]; c.d = o2.d - 5; [c.x, c.y] = GD.at(R2, c.d); const g0 = W2.cap.insect;
    for (let i = 0; i < 60 * 8 && W2.pests.length; i++) GD.step(W2);
    if (W2.cap.insect !== g0 + 1) flags.push('關在籠子裡的害蟲時間到沒有被送走');
  }
  { // 網子擋路
    const W = mk(), t = at(W, 0, 'scare'); for (let i = 0; i < 5; i++) GD.upgrade(W, t, GD.picks(t) ? (t.lv === 2 ? 'r' : 'r2') : undefined);
    const o = W.objs.find(q => q.tid === t.id); t.pause = 1e9;
    if (!o || o.k !== 'net') flags.push('防蟲網沒有放到路上');
    else { GD.spawn(W, 'giantsnail', o.ri); const p = W.pests[0]; p.d = o.d - 80; for (let i = 0; i < 60 * 6; i++) GD.step(W); if (p.d > o.d) flags.push('網子沒有擋住害蟲'); }
  }
  { // 政策
    const W = mk(), gen = at(W, 0, 'gen'), q = at(W, 1, 'quar');
    if (!GD.act(W, gen) || GD.act(W, gen)) flags.push('發電機「全力供電」不是一關 1 次');
    if (!GD.act(W, q) || !GD.act(W, q) || GD.act(W, q)) flags.push('檢疫站不是一關 2 次');
    GD.spawn(W, 'armyworm', 0); if (W.pests[0].st.check !== 3) flags.push('檢疫站發布時,剛進來的害蟲沒有停下來');
  }
  console.log(`${flags.length ? '✗' : '✓'} 防治派:稻草人演化 ${nForms} 種樣子(第 9 級 ${forms.size} 種)` + (flags.length ? '\n    ' + flags.join('\n    ') : ''));
  if (flags.length) bad++;
}
// 科技樹
if (!pick.size) {
  const flags = [], ids = Object.keys(GD.TECH).flatMap(b => GD.TECH[b].t.flatMap((r, i) => r.map((_, k) => b + '.' + i + '.' + k))), C = GD.TECH_COST, MAX = 468;      // MAX:6 章做完的點數
  Object.entries(GD.TECH).forEach(([b, B]) => { if (B.t.length !== 8) flags.push(b + ' 不是 8 層'); B.t.forEach((r, i) => {
    const big = i === 3 || i === 7, ks = r.filter(N => !N.ch && N.kind !== 'unlock').map(N => N.kind).sort().join().replace(/mech(,mech)+/, 'mech');      // 普通層:一個數值、至少一個小機制,另外可以有解鎖節點
    if (ks !== (big ? (i === 3 ? 'mid,mid' : 'big,big') : 'mech,num')) flags.push(b + ' 第 ' + (i + 1) + ' 層不是' + (big ? '兩個 ★' : '一個數值一個小機制') + '(' + ks + ')');
    if (big && r.some(N => N.ch)) flags.push(b + ' 第 ' + (i + 1) + ' 層:★ 層不放 ch 節點'); }); });
  const mid = C.slice(0, 4).reduce((x, y) => x + y), bigC = C.reduce((x, y) => x + y);      // 每層點一個走到 ★中、★★大
  for (let nb = 0; nb <= 6; nb++) for (let nm = 0; nb + nm <= 6; nm++) { const c = nb * bigC + nm * mid;      // nb 個大、另外 nm 個中
    if (c <= MAX && (nb > 2 || (nb === 2 && nm > 0) || (nb === 1 && nm > 3))) flags.push(MAX + ' 點拿得到 ' + nb + ' 個大 ' + nm + ' 個中(' + c + ' 點)'); }
  if (MAX - 2 * bigC >= mid || MAX - bigC - 3 * mid >= mid) flags.push('2 個大或 1 個大 3 個中以後,剩下的點還夠再拿一個中');
  const lvPts = GD.LV.length * 3 + (GD.LVH || []).length * 6; if (lvPts > MAX) flags.push('關卡的總點數 ' + lvPts + ' 超過 ' + MAX + ':加關卡要先重訂科技樹的成本');
  const USED = /^((dmg|rng|rate|dur|cost)\.(phys|eco|magic|ctl|all)|rx|rxGold|gold|natural|ctrl|xp|ult|hhp|hdmg|hspd|hrest|hmcd|en0|gold0|gold0p|hearts|shield|sell|pol|objhp|capT|(tg|chain|pierce|aoe|splash|vsGrow|night|echo)\.\w+|skill\.(phys|eco|magic|ctl)|rxExpand|capIce|capPuddle|rxChain|resonance|tri|ecoTerr|lureDmg|huntWeak|ecoGrow|foodWeb|diversity|balance|cross|dizzy|lostPoison|heroEcho|circle|fresh|clone|poke|thorn|autoCage|escHurt|repair|wallDmg|polStun|ipm|smartGen|combo|hdash|swim|coopMag|xpShare|heroAura|ultKeep|mag2|relay|ultCombo|revive|move|record|upDisc|interest|waveShield|homeRegen|growGold|firstBuild|rally|slot|(evo|fuse|evoCost|wonder)\.(phys|eco|magic|ctl)|merge|mergeCost|fieldN|fieldAdv|fieldCd|imb|imbR|thK|thR|brk)$/;      // GD.init、GD.tstat、GD.cost 認得的效果,加上 spec §5 的新鍵
  const fxKeys = new Set();
  ids.forEach(id => { const N = GD.techNode(id); if (!N || !N.n || !N.d || !N.kind) flags.push(id + ' 少了名字、說明或種類'); else { if (GD.techBig(N) && !N.k) flags.push(id + ' 是 ★ 卻沒有卡(k)'); Object.keys(N.fx).forEach(k => { fxKeys.add(k); if (!USED.test(k)) flags.push(id + ' 的效果 ' + k + ' 沒有地方用'); }); } });
  GD.TECH_TODO.forEach(k => { if (!fxKeys.has(k)) flags.push('GD.TECH_TODO 的 ' + k + ' 沒有節點用(做好了要拿掉)'); });
  if (GD.techCan([], 'phys.1.0') || !GD.techCan(['phys.0.1'], 'phys.1.0') || GD.techCan(['eco.0.0'], 'phys.1.0')) flags.push('上一層沒點亮也能點下一層');
  if (!GD.techCan(['phys.2.0'], 'phys.3.1') || GD.techCan(['phys.2.0', 'phys.3.0'], 'phys.3.1') || !GD.techCan(['phys.2.0', 'phys.0.0', 'phys.0.1'], 'phys.0.1')) flags.push('★ 層沒有二選一(或普通層不能兩個都點)');
  const chN = ids.filter(id => GD.techNode(id).ch); chN.forEach(id => { const N = GD.techNode(id), pre = [id.split('.')[0] + '.' + (+id.split('.')[1] - 1) + '.0'];
    if (GD.techCan(pre, id, N.ch - 1) || !GD.techCan(pre, id, N.ch)) flags.push(id + ' 不是第 ' + N.ch + ' 章開了才能點'); });
  const tk = GD.techFx(ids), L = FIX.LV[0], mk = t => { const W = GD.init(L, { pests: ctx.PESTS, heroes: EELS, tk: t }); return W; }, W0 = mk({}), W1 = mk(tk);
  if (W1.maxHearts !== W0.maxHearts + 1 || W1.gold !== W0.gold + 50) flags.push('家的心、開場除害獎勵沒加上去');
  if (!(GD.cost(W1, 'water', 1) < GD.cost(W0, 'water', 1))) flags.push('蓋塔沒有變便宜');
  if (!(W1.heroes[0].D.hp > W0.heroes[0].D.hp) || !(W1.heroes[0].D.mcd < W0.heroes[0].D.mcd)) flags.push('英雄的力氣、魔法冷卻沒加上去');
  if (!(W1.mod.rx > W0.mod.rx && W1.mod.natural > W0.mod.natural && W1.mod.gold > W0.mod.gold)) flags.push('反應、天敵、除害獎勵的加成沒加上去');
  W0.gold = W1.gold = 1e6;
  const a = at(W0, 0, 'water'), b = at(W1, 0, 'water');
  if (!(b.stat.dmg > a.stat.dmg && b.stat.rng > a.stat.rng && b.stat.rate < a.stat.rate && b.stat.dur > a.stat.dur)) flags.push('理化派的塔攻擊、範圍、速度、狀態時間沒加上去');
  if (!(GD.sellVal(W1, Object.assign({}, b, { paid: 100 })) > GD.sellVal(W0, Object.assign({}, a, { paid: 100 })))) flags.push('賣塔沒有多拿');      // 點了科技樹塔也變便宜,用同樣的價錢比
  if (at(W1, 1, 'gen').uses !== at(W0, 1, 'gen').uses + 1) flags.push('政策沒有多 1 次');
  const cage = W => { const t = at(W, 2, 'scare'); GD.upgrade(W, t); GD.upgrade(W, t, 'c'); return t.stat.place; }, c0 = cage(W0), c1 = cage(W1);
  if (!(c1[1] > c0[1] && c1[3] < c0[3])) flags.push('籠子的力氣、送走的時間沒加上去');
  const r0 = units ? { hearts: 0 } : run(L, ['water']), r1 = units ? { won: 1, hearts: 1, W: { gold: 1 } } : run(L, ['water'], { tk });
  if (!r1.won || r1.hearts < r0.hearts || !Number.isFinite(r1.W.gold)) flags.push('全部的效果加起來反而過不了');
  console.log(`${flags.length ? '✗' : '✓'} 科技樹:${ids.length} 個(★ ${ids.filter(id => GD.techBig(GD.techNode(id))).length}、ch ${chN.length});走到中 ${mid}、走到大 ${bigC};${MAX} 點最多 2 大或 1 大 3 中;關卡共 ${lvPts} 點;還沒做好的效果 ${GD.TECH_TODO.size} 個` + (flags.length ? '\n    ' + flags.join('\n    ') : ''));
  if (flags.length) bad++;
}
// 特性鉤子:每個特性都要有單元測試;假特性 _probe 證明 guard.js 的 6 個鉤子都會呼叫
if (!pick.size) {
  const flags = [], ks = Object.keys(GD.TRAIT);
  ks.forEach(k => { const T = GD.TRAIT[k]; if (typeof T.test !== 'function') flags.push(k + ' 沒有單元測試'); else T.test().forEach(e => flags.push(k + ':' + e)); });
  const n = {}, no = {}, c = k => { n[k] = (n[k] || 0) + 1; };      // n:每個鉤子被呼叫幾次;no[k] 打開時那個鉤子說「不」
  GD.TRAIT._probe = { spawn: () => c('spawn'), tick: () => c('tick'), spd: () => (c('spd'), no.spd ? 0 : 1), hit: (W, p, el, m) => (c('hit'), no.hit ? 0 : m), bite: () => (c('bite'), !no.bite), seen: () => (c('seen'), !no.seen) };
  const aw = ctx.PESTS.find(p => p.id === 'armyworm'), PS = ctx.PESTS.concat([Object.assign({}, aw, { id: '_probe', td: Object.assign({}, aw.td, { traits: ['_probe'] }) })]);
  const mk = (hero, tower) => {      // 假害蟲放在路上;hero:英雄站在牠旁邊;tower:旁邊蓋一座噴水塔
    const W = GD.init(FIX.LV[0], { pests: PS, heroes: hero ? ['eelA'] : [] }); W.gold = 1e6;
    const t = tower ? at(W, 2, 'water') : null, R = W.routes[0], d = t ? GD.near(R, t.x, t.y).d : 300;
    GD.spawn(W, '_probe', 0); const p = W.pests[W.pests.length - 1]; p.d = d; [p.x, p.y] = GD.at(R, d);
    if (hero) { const h = W.heroes[0]; h.x = h.rx = p.x; h.y = h.ry = p.y; }
    return { W, p };
  };
  const go = (W, k) => { for (let i = 0; i < k; i++) GD.step(W); };
  { const { W, p } = mk(1, 1); go(W, 30);
    if (!p.eng) flags.push('沒有停下來咬旁邊的英雄');
    if (!W.ev.some(e => e.k === 'shot' && e.tid) || !W.ev.some(e => e.k === 'shot' && e.hid)) flags.push('塔或英雄沒有打旁邊的害蟲'); }
  { const { W, p } = mk(), d0 = p.d; go(W, 30); const d1 = p.d;
    no.spd = 1; go(W, 30); const d2 = p.d; p.st.lost = 1; go(W, 30); no.spd = 0;
    if (!(d1 > d0)) flags.push('害蟲沒有往前走'); if (d2 !== d1) flags.push('spd 回 0 害蟲還在走'); if (!(p.d < d2)) flags.push('迷路時套用了特性的走路速度'); }
  { const { W, p } = mk(), h0 = p.hp; no.hit = 1; GD.hit(W, p, 10, 'water', null); const h1 = p.hp; no.hit = 0; GD.hit(W, p, 10, 'water', null);
    if (h1 !== h0) flags.push('hit 回 0 還是扣血'); if (!(p.hp < h1)) flags.push('hit 沒有照原本的倍數扣血'); }
  { no.bite = 1; const { W, p } = mk(1); go(W, 10); no.bite = 0; if (p.eng) flags.push('bite 回 false 還是停下來咬英雄'); }
  { no.seen = 1; const { W } = mk(1, 1); go(W, 30); no.seen = 0; if (W.ev.some(e => e.k === 'shot')) flags.push('seen 回 false 還是被塔或英雄打'); }
  const miss = ['spawn', 'tick', 'spd', 'hit', 'bite', 'seen'].filter(k => !n[k]); if (miss.length) flags.push('沒有被呼叫的鉤子:' + miss.join(' '));
  delete GD.TRAIT._probe;
  console.log(`${flags.length ? '✗' : '✓'} 特性鉤子:${ks.length} 種特性的單元測試;假特性 6 個鉤子都接上` + (flags.length ? '\n    ' + flags.join('\n    ') : ''));
  if (flags.length) bad++;
}
// 共用機制(guard-tech 03):用測試專用的假鍵和假接點
if (!pick.size) {
  const flags = [], L = FIX.LV[0], mk = tk => { const W = GD.init(L, { pests: ctx.PESTS, tk: tk || {} }); W.gold = 1e6; W.brk = false; W.wave = L.waves.length - 1; return W; };      // 不自己出害蟲
  const put = (W, d, id = 'armyworm') => { GD.spawn(W, id, 0); const p = W.pests[W.pests.length - 1]; p.d = d; [p.x, p.y] = GD.at(W.routes[0], d); return p; };
  const go = (W, k) => { for (let i = 0; i < k; i++) GD.step(W); };
  { const a = at(mk(), 0, 'water').stat, b = at(mk({ 'tg.water': 1, 'chain.water': 2, 'pierce.water': 1, 'aoe.water': 40 }), 0, 'water').stat;
    if (b.tg !== a.tg + 1 || b.chain !== a.chain + 2 || b.pierce !== a.pierce + 1 || b.aoe !== Math.max(a.aoe, 40)) flags.push('科技樹改攻擊方式沒有加上去');
    const el = tk => { const W = mk(tk), t = at(W, 0, 'elec'); GD.upgrade(W, t); GD.upgrade(W, t, 'a'); return t.stat.chain; };
    if (el({ 'chain.elec': 1 }) !== el() + 1) flags.push('科技樹的連鎖沒有加在特化之後'); }
  { const W = mk({ 'splash.cold': 2 }), t = at(W, 2, 'cold'), d = GD.near(W.routes[0], t.x, t.y).d, p = put(W, d + 10), qs = [put(W, d - 15), put(W, d - 30)], h0 = qs.map(q => q.hp);
    t.cd = 0; go(W, 2);
    if (!(p.st.cold > 0)) flags.push('分裂測試:塔沒有打到目標');
    else if (!qs.every(q => q.st.cold > 0)) flags.push('打到後分裂:旁邊的沒有給一樣的狀態');
    else if (qs.some((q, i) => q.hp !== h0[i])) flags.push('打到後分裂扣了旁邊的力氣');
    const W0 = mk(), t0 = at(W0, 2, 'cold'), q0 = [put(W0, d + 10), put(W0, d - 15)][1]; t0.cd = 0; go(W0, 2); if (q0.st.cold > 0) flags.push('沒點分裂,旁邊的也變冷了'); }
  { const n = {}, c = (k, ok) => { n[k] = (n[k] || 0) + (ok ? 1 : 0); }, pr = { hit: (W, t, p) => c('hit', t && t.k === 'water' && p && p.hp != null), cap: (W, p) => c('cap', p.st.wet > 0), esc: (W, p, o) => c('esc', o && o.k === 'cage'), bite: (W, p, o, dmg) => c('bite', o && dmg > 0) };
    Object.entries(pr).forEach(([k, f]) => GD.ON[k].push(f));
    { const W = mk(), t = at(W, 2, 'water'), p = put(W, GD.near(W.routes[0], t.x, t.y).d); t.cd = 0; go(W, 2); p.st.wet = 2; p.hp = 0; go(W, 1); }
    { const W = mk(), t = at(W, 0, 'scare'); GD.upgrade(W, t); GD.upgrade(W, t, 'c'); t.pause = 1e9; const o = W.objs.find(q => q.tid === t.id); W.objs = [o];
      const R = W.routes[o.ri], a = put(W, o.d - 5, 'giantsnail'); [a.x, a.y] = GD.at(R, a.d); go(W, 1); const b = put(W, o.d - 28); b.hp = b.max = 200; o.hp = 1;
      for (let i = 0; i < 600 && o.rest <= 0; i++) GD.step(W); if (!(n.esc >= 2)) flags.push('籠子被咬壞:關著的和咬的沒有都叫 esc(' + (n.esc || 0) + ')'); }
    Object.entries(pr).forEach(([k, f]) => { GD.ON[k] = GD.ON[k].filter(x => x !== f); });
    ['hit', 'cap', 'bite'].forEach(k => { if (!n[k]) flags.push('接點 ' + k + ' 沒有被呼叫(或參數不對)'); }); }
  { const n = {}, c = (k, ok) => { n[k] = (n[k] || 0) + (ok ? 1 : 0); }, pr = { rx: (W, r, p, src) => c('rx', r === 'freeze' && p && src && src.k === 'cold'), tower: (W, t) => c('tower', t.dm === 1 && t.rk === 1), fired: (W, t) => c('fired', t.cd > 0), aim: (W, t, cand) => { c('aim', cand.length > 0); } };
    Object.entries(pr).forEach(([k, f]) => GD.ON[k].push(f));
    { const W = mk(), t = at(W, 2, 'cold'), p = put(W, GD.near(W.routes[0], t.x, t.y).d); p.st.wet = 3; t.cd = 0; go(W, 2); }
    Object.entries(pr).forEach(([k, f]) => { GD.ON[k] = GD.ON[k].filter(x => x !== f); });
    Object.keys(pr).forEach(k => { if (!n[k]) flags.push('接點 ' + k + ' 沒有被呼叫(或參數不對)'); });
    const boost = (dm, rk) => { const f = (W, t) => { t.dm = dm; t.rk = rk; }; GD.ON.tower.push(f); const W = mk(), t = at(W, 2, 'water'), d = GD.near(W.routes[0], t.x, t.y).d, p = put(W, d + 60), h0 = p.hp; t.cd = 0; go(W, 2); GD.ON.tower = GD.ON.tower.filter(x => x !== f); return h0 - p.hp; };
    const b0 = boost(1, 1), b1 = boost(1, 3), b2 = boost(2, 3); if (!(b1 > 0) || !(Math.abs(b2 - 2 * b1) < 1e-6)) flags.push('接點 tower 的 t.dm、t.rk 沒有用上(' + [b0, b1, b2].map(Math.round) + ')');
    let k = 0; GD.TECH_TR._probe = '_probeT'; GD.TRAIT._probeT = { spawn: () => { k++; } }; put(mk(), 100); const k0 = k; put(mk({ _probe: 1 }), 100);
    delete GD.TECH_TR._probe; delete GD.TRAIT._probeT; if (k0 !== 0 || k !== 1) flags.push('科技樹給害蟲的特性(GD.TECH_TR)沒有照點了沒掛上'); }
  { const shock = on => { const W = mk(), R = W.routes[0], d = 300, [x, y] = GD.at(R, d); W.objs.push({ id: ++W.uid, tid: -1, k: 'net', ri: 0, d, x, y, hp: 1e4, max: 1e4, rest: 0, held: [], wall: 1, shock: on });
      const p = put(W, d - 10), h0 = p.hp; for (let i = 0; i < 90; i++) GD.step(W); return Math.round((h0 - p.hp) * 10) / 10; };
    const a = shock(1), b = shock(0); if (b !== 0 || !(a > 0) || a % 6 !== 0) flags.push('電圍籬的反傷不對(帶電 ' + a + '、不帶電 ' + b + ')'); }
  { const keep = GD.SKILL.phys; let k = 0; GD.SKILL.phys = { n: '測試技能', em: '🧪', d: '', cd: 10, fn: () => { k++; } };
    const W0 = mk(), W = mk({ 'skill.phys': 1 }), t0 = at(W0, 0, 'water'), t = at(W, 0, 'water');
    if (GD.act(W0, t0)) flags.push('沒點科技樹也放得出技能');
    if (!GD.act(W, t) || GD.act(W, t) || k !== 1) flags.push('點選技能放不出來,或沒有冷卻');
    W.t += 10.1; if (!GD.act(W, t) || k !== 2) flags.push('點選技能冷卻完不能再放');
    if (!W.ev.some(e => e.k === 'skill' && e.tid === t.id)) flags.push('點選技能沒有發事件');
    if (keep) GD.SKILL.phys = keep; else delete GD.SKILL.phys; }
  { const W = mk(), A = GD.atk(L), e = n => GD.ev(W, { k: 'test', log: { n, em: '🧪', what: '發生了', why: '因為' } }); W.wave = A[0];
    e('甲'); e('甲'); GD.ev(W, { k: 'test' }); e('乙');
    if (W.log.length !== 2 || W.log[0].c !== 2 || W.log[0].a !== 1 || W.logN !== 3) flags.push('特殊事件燈:同一波同一個名稱沒有合併(' + JSON.stringify(W.log) + ')');
    if (A.length > 1) { W.wave = A[1]; e('甲'); if (W.log.length !== 3 || W.log[2].a !== 2) flags.push('特殊事件燈:下一波沒有另記一筆'); }
    if (GD.init(L, { pests: ctx.PESTS }).log.length) flags.push('開局的特殊事件燈不是空的'); }
  { // 新塔共用(guard-tech 10):累了停一下、塔對塔加成(同種疊加上限)、t.sk 讓狀態留得久、區域表
    const stay = p => { p.P = Object.assign({}, p.P, { td: Object.assign({}, p.P.td, { spd: 0 }) }); p.hp = p.max = 1e9; return p; };
    { const W = mk(), t = at(W, 2, 'water'), p = stay(put(W, GD.near(W.routes[0], t.x, t.y).d)); GD.tire(W, t, 2); go(W, 60); const h1 = p.hp; go(W, 90);
      if (h1 !== 1e9 || !(p.hp < h1) || !W.ev.some(e => e.k === 'tire' && e.id === t.id) || Math.abs(t.tiredT - 2) > .05) flags.push('塔累了停一下:停的時候還在打,或停完沒有繼續(' + [h1, p.hp, t.tiredT] + ')'); }
    { const W = mk(), t = at(W, 2, 'water'), src = (k, buff, dx = 30) => { const a = { id: ++W.uid, k, D: { pol: 1 }, x: t.x + dx, y: t.y, pause: 0, stat: { buff, rng: 100, fx: new Set() } }; W.towers.push(a); return a; };
      stay(put(W, 0));      // 場上留一隻,關卡才不會結束
      const get = () => { GD.step(W); return [t.dm, +t.am.toFixed(4), t.sk].map(x => +x.toFixed(4)); }, r = [];
      src('fa', { dm: .2 }); r.push(get()); src('fa', { dm: .2 }); r.push(get()); src('fa', { dm: .2 }); r.push(get()); src('fa', { dm: .1 }); r.push(get());
      src('fb', { am: .2, sk: .5 }); r.push(get()); src('fc', { dm: 1 }, 150); src('fd', { dm: 1, to: 'elec' }); src('fe', { dm: 1 }).pause = 1; r.push(get());
      const want = [[1.2, 1, 1], [1.3, 1, 1], [1.4, 1, 1], [1.4, 1, 1], [1.4, .8333, 1.5], [1.4, .8333, 1.5]];
      if (JSON.stringify(r) !== JSON.stringify(want)) flags.push('塔對塔加成不對:' + JSON.stringify(r)); }
    { const wet = sk => { const W = mk(), t = at(W, 2, 'water'), p = stay(put(W, GD.near(W.routes[0], t.x, t.y).d)); if (sk) W.towers.push({ id: 99, k: 'fb', D: { pol: 1 }, x: t.x + 30, y: t.y, pause: 0, stat: { buff: { sk }, rng: 100, fx: new Set() } }); t.cd = 0; go(W, 1); return p.st.wet; };
      const a = wet(0), b = wet(.5); if (!(a > 0) || Math.abs(b / a - 1.5) > .02) flags.push('t.sk 沒有讓狀態留得久(' + [a, b] + ')'); }
    { GD.TOWERS.water.buff = { dm: .1 }; const b = at(mk(), 0, 'water').stat.buff; delete GD.TOWERS.water.buff; if (!b || b.dm !== .1) flags.push('塔的 buff 沒有放進 stat'); }
    { GD.ZONE._t = { n: '測試', c: '#000', tick: (W, p, z, dt) => { p._zt = (p._zt || 0) + dt; }, spd: () => 2 };
      const walk = (z, fly) => { const W = mk(), p = put(W, 300); if (fly) p.P = Object.assign({}, p.P, { td: Object.assign({}, p.P.td, { fly: 1 }) });      // 第 1 章沒有會飛的害蟲:測試自己讓牠飛
      if (z) W.zones.push({ k: '_t', x: p.x, y: p.y, r: 80, t: 5, t0: 5 }); go(W, 30); return [+(p.d - 300).toFixed(2), +(p._zt || 0).toFixed(2)]; };
      const a = walk(0), b = walk(1), c = walk(0, 1), e = walk(1, 1); delete GD.ZONE._t;
      if (!(a[0] > 0) || Math.abs(b[0] / a[0] - 2) > .05 || b[1] !== .5 || a[1] !== 0 || c[0] !== e[0] || e[1] !== 0) flags.push('區域表不對(沒有 ' + a + '、有 ' + b + '、飛的 ' + c + '/' + e + ')'); }
  }
  console.log(`${flags.length ? '✗' : '✓'} 共用機制:改攻擊方式、分裂、${Object.keys(GD.ON).length} 個接點、科技樹給害蟲的特性、電圍籬、點選技能、特殊事件燈、累了停一下、塔對塔加成、區域表` + (flags.length ? '\n    ' + flags.join('\n    ') : ''));
  if (flags.length) bad++;
}
// 新塔:每座新塔的單元測試(TW;掛在特性上的由「特性鉤子」那段跑)
if (!pick.size) {
  const ks = Object.keys(TW).filter(k => !GD.TRAIT[k]), flags = ks.flatMap(k => TW[k]().map(e => (GD.TOWERS[k] ? GD.TOWERS[k].n : '特化整理') + ':' + e));
  console.log(`${flags.length ? '✗' : '✓'} 新塔:${Object.keys(TW).length} 組新塔、特化整理的單元測試(油塔掛在特性 oily、音樂塔家族掛在 groove)` + (flags.length ? '\n    ' + flags.join('\n    ') : ''));
  if (flags.length) bad++;
}
// 科技樹各枝:每個效果鍵「點和沒點」的差別
if (!pick.size) {
  const flags = [], ks = Object.keys(TT); ks.forEach(k => TT[k]().forEach(e => flags.push(e)));
  const miss = [...new Set(Object.values(GD.TECH).flatMap(B => B.t.flat().flatMap(N => Object.keys(N.fx))))].filter(k => !GD.TECH_TODO.has(k) && !TT[k] && !/^((evo|fuse|evoCost|wonder)\.\w+|merge|mergeCost|fieldN|fieldAdv|fieldCd|imb|imbR|thK|thR|brk)$/.test(k) && !/^((dmg|rng|rate|dur|cost)\.(phys|eco|magic|ctl|all)|rx|gold|natural|ctrl|xp|ult|hhp|hdmg|hrest|hmcd|gold0|hearts|sell|pol|objhp|capT)$/.test(k));      // 數值鍵在「科技樹」那段驗
  if (miss.length) flags.push('做好了(不在 GD.TECH_TODO)卻沒有單元測試:' + miss.join(' '));
  console.log(`${flags.length ? '✗' : '✓'} 科技樹各枝:${ks.length} 個效果的單元測試;還沒做好的 ${GD.TECH_TODO.size} 個` + (flags.length ? '\n    ' + flags.join('\n    ') : ''));
  if (flags.length) bad++;
}
unitMode(0);
// 冒險短關
if (!units && (!pick.size || pick.has(0))) {
  const flags = [], P = id => ctx.PESTS.find(p => p.id === id), res = [];
  [['giantsnail', 'armyworm'], ['giantsnail'], ['armyworm']].forEach(ids => [0, 1].forEach(k => {
    const L = GD.advLevel(ids.map(P), k), nm = ids.map(id => P(id).n).join('+') + '·' + GD.MAPS[L.map].n;
    if (run(L, [], { heroes: [] }).won) flags.push(nm + ':不蓋塔也過了');
    const all = []; K.forEach(t => [{}, { heroes: [] }, { spd: 1.75 }, { maxT: 3 }, { maxT: 2 }].forEach(o => { const r = run(L, [t], o); if (r.won) all.push([t, r, o]); }));
    const n = all.filter(([, , o]) => !o.heroes && !o.spd && !o.maxT).length; res.push(n);
    if (n < 8) flags.push(nm + ':起手塔只有 ' + n + ' 種過得了');
    L.star3.forEach(c => { if (!all.some(([, r, o]) => GD.star3ok(r.W, c, o.heroes ? 0 : 2))) flags.push(nm + ':拿不到 ' + GD.star3txt(c)); });
    if (verbose) console.log('    ' + nm + ' 起手塔過 ' + n + '/' + K.length);
  }));
  console.log(`${flags.length ? '✗' : '✓'} 冒險短關:6 種組合,起手塔過 ${Math.min(...res)}~${Math.max(...res)}/${K.length}` + (flags.length ? '\n    ' + flags.join('\n    ') : ''));
  if (flags.length) bad++;
}
const zm = zhuyinMissing(); if (zm.length) { bad++; console.log('✗ 注音缺字(補進 zhuyin4.js):' + zm.join('')); }
console.log(`有問題 ${bad} 項;注音${zm.length ? '缺 ' + zm.length + ' 字 ✗' : ' ✓'};耗時 ${((Date.now() - t0) / 1000).toFixed(1)} 秒`);
process.exitCode = bad ? 1 : 0;
