/* 守護家園 科技樹的效果(規則)。設計:.scratch/guard-tech/spec.md §3、§4、§5。
 * 只放規則,不碰畫面:接 guard.js 的接點 GD.ON、點選技能 GD.SKILL、科技樹給害蟲的特性 GD.TECH_TR(特性放在 GD.TRAIT,gd_check 會跑每個 test)。
 * 要讓孩子回頭看「發生了什麼、為什麼」的,用 GD.ev 發帶 log 的事件(特殊事件燈)。每個效果做好,就從 GD.TECH_TODO 拿掉。
 * node 的 tools/gd_check.js 會載入這個檔,每個效果鍵在那裡都有「點和沒點」的單元測試。 */

/** 只記進特殊事件燈的事件(畫面只亮 📜) */
const gtLog = (W, n, em, what, why, x, y) => GD.ev(W, { k: 'tlog', x, y, log: { n, em, what, why } });
/** 這座塔是不是 sc 派的 */
const gtSc = (t, sc) => !!t && !!t.D && t.D.sc === sc;

/* ---------- 🔬 理化枝(guard-tech 04) ---------- */
// 水花四濺 splash.water、跳躍電流 chain.elec、寒流 pierce.cold:guard.js 的通用做法(打到後分裂、改攻擊方式)
Object.assign(GD.TECH_TR, { rxExpand: 'expand', capPuddle: 'puddle', resonance: 'reson' });
Object.assign(GD.TRAIT, {
  /** 熱脹冷縮(rxExpand):冷的被熱到、熱的被冷到,殼裂開,3 秒內被打 ×1.3;每關第一次發生記進特殊事件燈 */
  expand: {
    hit(W, p, el, m, src) {
      const s = p.st;
      if (!(s.crack > W.t) && ((el === 'heat' && s.cold > 0) || (el === 'cold' && s.heat > 0))) {
        s.crack = W.t + 3; gdReact(W, 'expand', p.x, p.y, p, src);
        if (W.react.expand === 1) gtLog(W, '熱脹冷縮', '🥜', '冷的害蟲被熱到(或熱的被冷到),殼裂開了,3 秒內被打更痛', '科技樹「熱脹冷縮」:冷熱一下子交替,殼一脹一縮就裂開', p.x, p.y);
      }
      return s.crack > W.t ? m * 1.3 : m;
    },
    test: () => gtTest('rxExpand')
  },
  /** 水窪(capPuddle):走進水窪的害蟲變濕(會飛的不會) */
  puddle: {
    tick(W, p) { if (!gdFly(p) && gdIn(W, p, 'puddle')) p.st.wet = Math.max(p.st.wet, .5); },
    test: () => gtTest('capPuddle')
  },
  /** 元素共鳴(resonance):身上有兩種理化狀態(濕、冷、熱、麻),每 N 秒自己反應一次:扣力氣、停一下 */
  reson: {
    tick(W, p) {
      const s = p.st; if (p.trap || ['wet', 'cold', 'heat', 'stun'].filter(k => s[k] > 0).length < 2 || W.t - (s.resoT || -99) < W.tk.resonance) return;
      s.resoT = W.t; p.hp -= 10 * W.mod.rx; s.stun = Math.max(s.stun, .5); p.hitT = W.t;
      W.ev.push({ k: 'reson', x: p.x, y: p.y });
      gtLog(W, '元素共鳴', '🎶', '身上有兩種狀態的害蟲自己反應,被打了一下、停住一下', '科技樹「元素共鳴」:身上有兩種理化塔給的狀態(濕、冷、熱、麻),每 ' + W.tk.resonance + ' 秒自己反應一次', p.x, p.y);
    },
    test: () => gtTest('resonance')
  }
});
// 碎冰(capIce):凍住的被捉到,碎冰讓旁邊的變冷(濕的會結冰);水窪(capPuddle):濕的被捉到,地上留一灘水
GD.ON.cap.push((W, p) => {
  if (W.tk.capIce && p.st.frozen > 0) gdNear(W, p, 70).forEach(q => { gdHit(W, q, 0, 'cold', null); W.ev.push({ k: 'splash', x: p.x, y: p.y, x2: q.x, y2: q.y, el: 'cold' }); });
  if (W.tk.capPuddle && p.st.wet > 0 && !gdFly(p)) gdZone(W, 'puddle', p.x, p.y, 40, W.tk.capPuddle);
});
// ★中 加倍實驗(skill.phys):點一座理化塔放,5 秒內那座塔攻擊快一倍
GD.SKILL.phys = { n: '加倍實驗', em: '🧪', d: '5 秒內這座塔攻擊快一倍', cd: 30,
  fn: (W, t) => { t.fastT = W.t + 5; gtLog(W, '加倍實驗', '🧪', GD.tname(t) + ' 5 秒內攻擊快一倍', '科技樹「加倍實驗」:按了這座理化塔的「🧪 加倍實驗」', t.x, t.y); } };
GD.ON.tower.push((W, t) => { if (t.fastT > W.t) t.am *= .5; });
// ★中 連鎖反應(rxChain):理化塔引起的結冰、導電、蒸氣霧,旁邊一隻也一起發生(傳過去的那一下不再傳)
const GT_CHAIN = {
  freeze: (W, q) => { q.st.wet = Math.max(q.st.wet, 1); gdHit(W, q, 0, 'cold', null); },
  steam: (W, q) => { q.st.frozen = 0; q.st.heat = Math.max(q.st.heat, 1); gdHit(W, q, 0, 'water', null); },
  conduct: (W, q, t) => { q.st.wet = Math.max(q.st.wet, 1); gdHit(W, q, t.stat ? t.stat.dmg : 0, 'elec', null); }
};
GD.ON.rx.push((W, r, p, src) => {
  if (!W.tk.rxChain || !p || !GT_CHAIN[r] || !gtSc(src, 'phys') || !src.stat) return;
  const q = gdNear(W, p, 90, q => !q.trap)[0]; if (!q) return;
  W.ev.push({ k: 'zap', x: p.x, y: p.y, x2: q.x, y2: q.y }); GT_CHAIN[r](W, q, src);
  gtLog(W, '連鎖反應', '⛓️', GD.REACT[r].n + '傳到旁邊的害蟲', '科技樹「連鎖反應」:理化塔引起的結冰、導電、蒸氣霧,旁邊一隻也一起發生', p.x, p.y);
});
// ★★大 三態變化(tri):結冰、融化、蒸氣霧每發生一次,理化塔攻擊 +2%,這一關一直累積(最多 +40%)
GD.ON.rx.push((W, r) => {
  if (!W.tk.tri || !['freeze', 'melt', 'steam'].includes(r) || (W.triK || 0) >= .4) return;
  W.triK = Math.min(.4, (W.triK || 0) + W.tk.tri);
  gtLog(W, '三態變化', '🔄', '理化塔的攻擊變成 +' + Math.round(W.triK * 100) + '%', '科技樹「三態變化」:水變冰、冰變水、水變水蒸氣,每一次都讓理化塔更強(最多 +40%)');
});
GD.ON.tower.push((W, t) => { if (W.triK && gtSc(t, 'phys')) t.dm *= 1 + W.triK; });
['splash.water', 'rxExpand', 'capIce', 'chain.elec', 'capPuddle', 'pierce.cold', 'skill.phys', 'rxChain', 'resonance', 'tri'].forEach(k => GD.TECH_TODO.delete(k));

/* ---------- 🌿 生態枝(guard-tech 05) ---------- */
// 雙光源 tg.light:guard.js 的通用做法(改攻擊方式)。最後被哪座塔打到記在 p.by(天敵繁殖、食物網看是不是天敵塔捉到的)
const gtWeak = p => (p.P.td.weak || []).includes('natural');
GD.ON.hit.push((W, t, p) => { p.by = t; });
Object.assign(GD.TECH_TR, { ecoTerr: 'ecoTerr', lureDmg: 'lureDmg', 'vsGrow.eco': 'vsGrow', balance: 'balance' });
Object.assign(GD.TRAIT, {
  /** 天敵地盤(ecoTerr):天敵塔旁邊 70 像素裡的害蟲,被生態派的塔打更痛 */
  ecoTerr: {
    hit: (W, p, el, m, src) => gtSc(src, 'eco') && W.towers.some(t => t.k === 'natural' && Math.hypot(t.x - p.x, t.y - p.y) < 70) ? m * (1 + W.tk.ecoTerr) : m,
    test: () => gtTest('ecoTerr')
  },
  /** 誘引(lureDmg):被燈光吸過來繞圈圈的,被天敵塔、黏網塔打更痛 */
  lureDmg: {
    hit: (W, p, el, m, src) => p.st.lure > 0 && src && (src.k === 'natural' || src.k === 'sticky') ? m * (1 + W.tk.lureDmg) : m,
    test: () => gtTest('lureDmg')
  },
  /** 對付大隻(vsGrow.<派>):那一派的塔打長大的害蟲(頭上有 💪)更痛 */
  vsGrow: {
    hit: (W, p, el, m, src) => { const v = src && src.D && W.tk['vsGrow.' + src.D.sc]; return v && p.grow > 1.15 ? m * (1 + v) : m; },
    test: () => gtTest('vsGrow.eco')
  },
  /** ★★大 自然平衡(balance):天敵塔對不怕牠的害蟲也有效(×1.5);毒霧不讓天敵塔暫停在 guard.js gdHit 的 poison */
  balance: {
    hit(W, p, el, m, src) {
      if (el !== 'natural' || gtWeak(p) || !src || src.k !== 'natural') return m;
      gtLog(W, '自然平衡', '⚖️', GD.tname(src) + '咬了不怕牠的害蟲(×1.5)', '科技樹「自然平衡」:天敵塔對每種害蟲都有效', p.x, p.y);
      return m * 1.5;
    },
    test: () => gtTest('balance')
  }
});
GD.ON.hit.push((W, t, p) => {      // 自然平衡:毒霧旁邊的天敵塔本來會暫停
  if (W.tk.balance && t.k === 'poison' && W.towers.some(q => q.k === 'natural' && Math.hypot(q.x - p.x, q.y - p.y) < 100))
    gtLog(W, '自然平衡', '⚖️', '毒霧旁邊的天敵塔沒有暫停', '科技樹「自然平衡」:毒霧不讓天敵塔暫停', p.x, p.y);
});
// 認得獵物(huntWeak):天敵塔先打怕牠的(範圍裡有的話)
GD.ON.aim.push((W, t, cand) => W.tk.huntWeak && t.k === 'natural' ? cand.filter(gtWeak) : null);
// 天敵繁殖(ecoGrow):天敵塔每捉到 5 隻,那座塔範圍 +5%(這一關一直累積,最多 +25%);★中 食物網(foodWeb):天敵塔捉到害蟲,放小天敵去咬旁邊下一隻
GD.ON.cap.push((W, p) => {
  const t = p.by; if (!t || t.k !== 'natural') return;
  if (W.tk.ecoGrow) t.egN = (t.egN || 0) + 1;
  if (W.tk.foodWeb) {
    const q = gdNear(W, p, 150, q => !q.gone && q.hp > 0 && !q.trap)[0]; if (!q) return;
    W.ev.push({ k: 'shot', x: p.x, y: p.y, x2: q.x, y2: q.y, el: 'natural' }); gdHit(W, q, t.stat.dmg, 'natural', t);
    gtLog(W, '食物網', '🔗', GD.tname(t) + '捉到害蟲,放出小天敵咬了旁邊那隻', '科技樹「食物網」:天敵塔捉到害蟲,就放出一隻小天敵去咬下一隻', q.x, q.y);
  }
});
GD.ON.tower.push((W, t) => { if (t.egN >= 5) t.rk *= 1 + Math.min(.25, Math.floor(t.egN / 5) * W.tk.ecoGrow); });
// ★中 呼叫天敵(skill.eco):點一座天敵塔放,瓢蟲把範圍裡的害蟲都咬一次
GD.SKILL.eco = { n: '呼叫天敵', em: '🐞', d: '瓢蟲把範圍裡的害蟲都咬一次', cd: 30, can: (W, t) => t.k === 'natural',
  fn: (W, t) => {
    const r = t.stat.rng * (t.rk || 1); W.pests.filter(p => gdOk(t.stat, p, W, t) && Math.hypot(p.x - t.x, p.y - t.y) <= r).forEach(p => gdHit(W, p, t.stat.dmg, 'natural', t));
    W.ev.push({ k: 'pulse', x: t.x, y: t.y, r, el: 'natural' });
    gtLog(W, '呼叫天敵', '🐞', GD.tname(t) + '叫來瓢蟲,範圍裡的害蟲都被咬一次', '科技樹「呼叫天敵」:按了這座天敵塔的「🐞 呼叫天敵」', t.x, t.y);
  } };
// ★★大 生物多樣性(diversity):場上有幾種塔,生態塔攻擊就 + 幾 × 8%(最多 +50%);種類變多時記進特殊事件燈
GD.ON.tower.push((W, t) => {
  if (!W.tk.diversity || !gtSc(t, 'eco')) return;
  if (W.dvT !== W.t) {
    W.dvT = W.t; const n = new Set(W.towers.map(q => q.k)).size, k = Math.min(.5, n * W.tk.diversity);
    if (k > (W.dvK || 0)) gtLog(W, '生物多樣性', '🌈', '場上有 ' + n + ' 種塔,生態塔攻擊 +' + Math.round(k * 100) + '%', '科技樹「生物多樣性」:場上每多一種塔,生態塔攻擊 +8%(最多 +50%)', t.x, t.y);
    W.dvK = k;
  }
  t.dm *= 1 + W.dvK;
});
['ecoTerr', 'tg.light', 'lureDmg', 'huntWeak', 'vsGrow.eco', 'ecoGrow', 'skill.eco', 'foodWeb', 'diversity', 'balance'].forEach(k => GD.TECH_TODO.delete(k));

/* ---------- 單元測試(特性的 test 和 gd_check 共用) ---------- */
/** gd_check 會把 GT_TEST 填好(要用到關卡、害蟲資料);網頁上沒填就略過 */
const GT_TEST = {};
const gtTest = k => (GT_TEST[k] ? GT_TEST[k]() : []);
