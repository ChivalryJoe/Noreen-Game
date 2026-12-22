/* 守護家園 科技樹的效果和新塔(油塔、天敵棲地、音樂塔家族…)的規則。設計:.scratch/guard-tech/spec.md §3、§4、§5、§6。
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
      const s = p.st; if (p.trap || ['wet', 'cold', 'heat', 'stun'].filter(k => s[k] > 0).length < 2 || W.t - (s.resoT != null ? s.resoT : -99) < W.tk.resonance) return;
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

/* ---------- ✨ 奇幻枝(guard-tech 06) ---------- */
// 控制結束的那一格:上一格還有、這一格沒了(只看 GD_TICK 倒數的狀態)
const gtEnd = (p, ks, tag) => { const s = p.st, on = ks.filter(k => s[k] > 0), was = p[tag] || []; p[tag] = on; return was.filter(k => !on.includes(k)); };
Object.assign(GD.TECH_TR, { dizzy: 'dizzy', lostPoison: 'lostPoison', circle: 'circle', fresh: 'fresh' });
Object.assign(GD.TRAIT, {
  /** 頭昏昏(dizzy):跳舞、睡著結束後 2 秒,被打更痛 */
  dizzy: {
    tick(W, p) { if (gtEnd(p, ['dance', 'sleep'], '_dz').length) p.st.dizzyT = W.t + 2; },
    hit: (W, p, el, m) => p.st.dizzyT > W.t ? m * (1 + W.tk.dizzy) : m,
    test: () => gtTest('dizzy')
  },
  /** 迷霧陷阱(lostPoison):迷路的害蟲被毒霧打更痛 */
  lostPoison: {
    hit: (W, p, el, m) => el === 'poison' && p.st.lost > 0 ? m * (1 + W.tk.lostPoison) : m,
    test: () => gtTest('lostPoison')
  },
  /** ★中 魔法陣(circle):在 3 座奇幻塔圍成的三角形裡,一種控制結束就接下一種(跳舞 → 迷路 → 睡著),每種最多接一次;只接續,不和別的控制同時 */
  circle: {
    tick(W, p) {
      if (p.P.td.plant) return;      // 植物不會跳舞、睡著
      const ks = gtEnd(p, GT_CTRL, '_mc'); if (!ks.length || GT_CTRL.some(k => p.st[k] > 0) || p.trap || !gtInCircle(W, p)) return;
      const used = p._mcU = p._mcU || {}, i = GT_CTRL.indexOf(ks[0]); used[ks[0]] = 1;      // 剛結束的那種也算用過
      const nx = [1, 2].map(j => GT_CTRL[(i + j) % 3]).find(k => !used[k]);
      if (!nx) return; used[nx] = 1; p.st[nx] = GT_CTRL_T[nx] * W.mod.ctrl; if (nx === 'dance') p.st.danced = W.t; p._mc = [nx];
      W.ev.push({ k: 'circle', x: p.x, y: p.y });
      gtLog(W, '魔法陣', '🔯', GT_CTRL_N[ks[0]] + '結束,馬上接著' + GT_CTRL_N[nx], '科技樹「魔法陣」:3 座奇幻塔圍成三角形,陣裡的控制一種結束就接下一種(每種最多一次)', p.x, p.y);
    },
    test: () => gtTest('circle')
  },
  /** ★★大 新把戲(fresh):睡著、跳舞不會越用越短(每次都像第一次,深眠的第一次加倍也每次都有) */
  fresh: {
    hit(W, p, el, m, src) { if ((el === 'music' || el === 'sleep') && gtSc(src, 'magic')) { p.st.danceN = 0; p.st.sleepN = 0; } return m; },
    test: () => gtTest('fresh')
  }
});
const GT_CTRL = ['dance', 'lost', 'sleep'], GT_CTRL_T = { dance: 1.5, lost: 1.2, sleep: 2 };
const GT_CTRL_N = { dance: '跳舞', lost: '迷路', sleep: '睡著' };
/** 害蟲在不在 3 座奇幻塔圍成的三角形裡(每邊最長 320 像素;塔變了、搬家了才重算三角形) */
function gtInCircle(W, p) {
  const ts = W.towers.filter(t => gtSc(t, 'magic')), key = ts.map(t => t.id + '@' + t.x + ',' + t.y).join(';');
  if (W._cirK !== key) {
    W._cirK = key; W._cir = [];
    for (let a = 0; a < ts.length; a++) for (let b = a + 1; b < ts.length; b++) for (let c = b + 1; c < ts.length; c++) {
      const A = ts[a], B = ts[b], C = ts[c];
      if ([[A, B], [B, C], [A, C]].every(([u, v]) => Math.hypot(u.x - v.x, u.y - v.y) <= 320) && Math.abs((B.x - A.x) * (C.y - A.y) - (C.x - A.x) * (B.y - A.y)) > 2000) W._cir.push([A, B, C]);
    }
  }
  const cr = (u, v) => (v.x - u.x) * (p.y - u.y) - (v.y - u.y) * (p.x - u.x);
  return W._cir.some(([A, B, C]) => { const d1 = cr(A, B), d2 = cr(B, C), d3 = cr(C, A); return (d1 >= 0 && d2 >= 0 && d3 >= 0) || (d1 <= 0 && d2 <= 0 && d3 <= 0); });
}
// 雙重魔法(cross):同一隻 2 秒內被兩種不同的奇幻塔打到,冒星星、前進力少 5%(同一隻 2 秒最多一次)
GD.ON.hit.push((W, t, p) => {
  if (!W.tk.cross || !gtSc(t, 'magic')) return;
  const m = p._mg = p._mg || {}; m[t.k] = W.t;
  if (W.t - (p._crossT != null ? p._crossT : -9) > 2 && Object.keys(m).some(k => k !== t.k && W.t - m[k] <= 2)) { p._crossT = W.t; p.hp -= p.max * W.tk.cross; W.ev.push({ k: 'cross', x: p.x, y: p.y }); }
});
// 月夜(night.magic):晚上那幾波,奇幻派的塔範圍變大
GD.ON.tower.push((W, t) => { if (W.night && W.tk['night.magic'] && gtSc(t, 'magic')) t.rk *= 1 + W.tk['night.magic']; });
// 回音(echo.magic):奇幻派的塔每打 N 下,多一下不用等;★★大 分身術(clone):每座奇幻塔每 N 秒變出分身,一起攻擊 8 秒(遊戲設定)
GD.ON.fired.push((W, t) => {
  if (!gtSc(t, 'magic')) return;
  if (W.tk.clone) {
    if (!(t.clT > W.t)) {
      t.clT = W.t + W.tk.clone; t.cloneT = W.t + 8; W.ev.push({ k: 'clone', x: t.x, y: t.y });
      gtLog(W, '分身術', '👥', GD.tname(t) + '變出分身,8 秒內一起攻擊', '科技樹「分身術」:每座奇幻塔每 ' + W.tk.clone + ' 秒變出一個分身(遊戲設定)', t.x, t.y);
    }
    if (t.cloneT > W.t) gdFire(W, t);
  }
  if (W.tk['echo.magic'] && (t.echoN = (t.echoN || 0) + 1) % W.tk['echo.magic'] === 0) t.cd = 0;
});
// 呼應(heroEcho):英雄放魔法時,旁邊 150 像素內的奇幻塔馬上再打一次
GD.ON.magic.push((W, h) => {
  if (!W.tk.heroEcho) return;
  W.towers.filter(t => gtSc(t, 'magic') && !(t.pause > 0) && Math.hypot(t.x - h.x, t.y - h.y) <= 150).forEach(t => gdFire(W, t));
});
// ★中 全場催眠(skill.magic):點睡眠塔或流行音樂塔放,範圍裡全部睡著(或跳舞)2 秒
GD.SKILL.magic = { n: '全場催眠', em: '💫', d: '範圍裡的害蟲全部睡著(流行音樂塔:跳舞)2 秒', cd: 35, can: (W, t) => t.k === 'sleep' || t.k === 'music',
  fn: (W, t) => {
    const r = t.stat.rng * (t.rk || 1), k = t.k === 'sleep' ? 'sleep' : 'dance';
    W.pests.filter(p => gdOk(t.stat, p, W, t) && !p.P.td.plant && Math.hypot(p.x - t.x, p.y - t.y) <= r).forEach(p => { p.st[k] = Math.max(p.st[k], 2); if (k === 'dance') p.st.danced = W.t; p.hitT = W.t; });
    W.ev.push({ k: 'pulse', x: t.x, y: t.y, r, el: t.k === 'sleep' ? 'sleep' : 'music' });
    gtLog(W, '全場催眠', '💫', GD.tname(t) + '讓範圍裡的害蟲全部' + (k === 'sleep' ? '睡著' : '跳舞') + ' 2 秒', '科技樹「全場催眠」:按了這座塔的「💫 全場催眠」', t.x, t.y);
  } };
['cross', 'dizzy', 'lostPoison', 'night.magic', 'echo.magic', 'heroEcho', 'skill.magic', 'circle', 'fresh', 'clone'].forEach(k => GD.TECH_TODO.delete(k));

/* ---------- 👒 防治枝(guard-tech 07) ---------- */
// 政策宣導的「每種政策多發布 1 次」是 pol 鍵(guard.js GD.build 已經有);受傷都不畫血
Object.assign(GD.TECH_TR, { escHurt: 'legHurt', wallDmg: 'wall' });
Object.assign(GD.TRAIT, {
  /** 腳受傷(escHurt):從籠子、網子逃出去以後,每秒少一點前進力 */
  legHurt: {
    tick(W, p, dt) { if (p._leg) p.hp -= p.max * W.tk.escHurt * dt; },
    test: () => gtTest('escHurt')
  },
  /** 城牆(wallDmg):被網子擋住(正在咬網子)的害蟲,被所有塔打更痛 */
  wall: {
    hit: (W, p, el, m, src) => p.eng && p.eng.k === 'net' && src && src.stat ? m * (1 + W.tk.wallDmg) : m,
    test: () => gtTest('wallDmg')
  }
});
GD.ON.esc.push((W, p) => { if (W.tk.escHurt) p._leg = 1; });
// 竹刺(thorn):咬網子、籠子的害蟲,咬的力氣一部分彈回去(長大的彈兩倍)
GD.ON.bite.push((W, p, o, bd) => { if (W.tk.thorn) p.hp -= bd * W.tk.thorn * (p.grow > 1.15 ? 2 : 1); });
// 竹竿(poke):稻草人每 N 秒戳一下 80 像素內最前面的害蟲(塔離路中心至少 52 像素)
GD.ON.tower.push((W, t) => {
  if (!W.tk.poke || t.k !== 'scare' || t.pause > 0 || W.t - (t.pokeT != null ? t.pokeT : -99) < W.tk.poke) return;
  const p = W.pests.filter(p => gdOk(t.stat, p, W, t) && Math.hypot(p.x - t.x, p.y - t.y) <= 80).sort((a, b) => b.d - a.d)[0]; if (!p) return;
  t.pokeT = W.t; W.ev.push({ k: 'shot', tid: t.id, x: t.x, y: t.y, x2: p.x, y2: p.y, el: 'scare' }); gdHit(W, p, Math.max(3, t.stat.dmg * 2), null, t);
});
// 綜合防治(ipm)要知道每隻被哪幾種塔打過
GD.ON.hit.push((W, t, p) => { if (W.tk.ipm) (p._hk = p._hk || {})[t.k] = 1; });
/** 自動捕捉籠:放在最前面那隻害蟲前方的路上(範圍裡沒有害蟲就放在塔旁邊的路上);tid 是負的,不算稻草人自己的籠子 */
function gtAutoCage(W, t) {
  const R = t.stat.rng * (t.rk || 1), mine = W.objs.filter(o => o.tid === -t.id), ps = W.pests.filter(p => !p.gone && !gdFly(p) && Math.hypot(p.x - t.x, p.y - t.y) <= R).sort((a, b) => b.d - a.d);
  let ri, d; if (ps[0]) { ri = ps[0].ri; d = ps[0].d + 30; const [x, y] = GD.at(W.routes[ri], d); if (Math.hypot(x - t.x, y - t.y) > R) d = ps[0].d; } else { const n = W.routes.map((Q, i) => Object.assign(GD.near(Q, t.x, t.y), { ri: i })).sort((a, b) => a.dist - b.dist)[0]; ri = n.ri; d = n.d; }
  const [x, y] = GD.at(W.routes[ri], d);
  let o = mine.length >= 2 ? mine.find(q => !q.held.length) : null; if (mine.length >= 2 && !o) return null;
  if (!o) { o = { id: ++W.uid, tid: -t.id, k: 'cage', held: [], cap: 1, capT: 6, cr: 22, shock: false, auto: 1 }; W.objs.push(o); }
  Object.assign(o, { ri, d, x, y, hp: 20, max: 20, rest: 0 }); W.pests.forEach(p => { if (p.eng === o) p.eng = null; }); W.ev.push({ k: 'trap', x, y });
  return o;
}
GD.ON.step.push((W, dt) => {
  // 自動捕捉籠(autoCage):每 N 秒放一個小籠子(力氣 20、關 1 隻;每座稻草人最多 2 個);稻草人賣掉了就收回
  if (W.tk.autoCage) {
    W.towers.forEach(t => { if (t.k === 'scare' && !(t.pause > 0) && W.t >= (t.acT != null ? t.acT : (t.acT = W.t + W.tk.autoCage))) { t.acT = W.t + W.tk.autoCage; gtAutoCage(W, t); } });
    W.objs.filter(o => o.auto && !W.towers.some(t => t.id === -o.tid)).forEach(o => gdObjDel(W, o));
  }
  // 自己補網(repair):網子、籠子每秒修回一點力氣;壞掉的修滿了就能再用
  if (W.tk.repair) W.objs.forEach(o => { if (o.hp < o.max) { o.hp = Math.min(o.max, o.hp + o.max * W.tk.repair * dt); if (o.rest > 0 && o.hp >= o.max) o.rest = 0; } });
  // ★★大 綜合防治(ipm):稻草人範圍裡、被 3 種塔打過、力氣剩三成以下的,直接捉走
  if (W.tk.ipm) W.towers.forEach(t => {
    if (t.k !== 'scare') return; const R = t.stat.rng * (t.rk || 1);
    W.pests.forEach(p => {
      if (p.gone || p.hp <= 0 || p.hp > p.max * W.tk.ipm || Object.keys(p._hk || {}).length < 3 || Math.hypot(p.x - t.x, p.y - t.y) > R) return;
      p.hp = 0; W.ev.push({ k: 'shot', tid: t.id, x: t.x, y: t.y, x2: p.x, y2: p.y, el: 'scare' });
      gtLog(W, '綜合防治', '🧺', '被 ' + Object.keys(p._hk).length + ' 種塔打過、力氣剩三成以下的害蟲,稻草人直接捉走', '科技樹「綜合防治」:很多種方法一起用,稻草人範圍裡的就直接捉走', p.x, p.y);
    });
  });
  // ★★大 智慧農業(smartGen):發電機「全力供電」用完,N 秒後自己充好一次
  if (W.tk.smartGen) W.towers.forEach(t => {
    if (t.k !== 'gen') return;
    if (t.uses > 0) { t.sgT = null; return; }
    if (t.sgT == null) t.sgT = W.t + W.tk.smartGen;
    else if (W.t >= t.sgT) { t.uses = 1; t.sgT = null; gtLog(W, '智慧農業', '🔋', '發電機自己充好電,又可以「全力供電」了', '科技樹「智慧農業」:全力供電用完,' + W.tk.smartGen + ' 秒後自己充好一次', t.x, t.y); }
  });
});
// ★中 政策宣導(polStun):發布政策時,全場害蟲停 1 秒
GD.ON.policy.push(W => {
  if (!W.tk.polStun) return;
  W.pests.forEach(p => { if (!p.gone && !p.P.td.plant) p.st.stun = Math.max(p.st.stun, W.tk.polStun); });
  gtLog(W, '政策宣導', '📢', '發布政策,全場害蟲停 ' + W.tk.polStun + ' 秒', '科技樹「政策宣導」:發布政策的時候,害蟲都停下來');
});
// ★中 稻草人大喊(skill.ctl):點稻草人放,範圍裡的害蟲往回跑一段
GD.SKILL.ctl = { n: '大喊', em: '📣', d: '範圍裡的害蟲往回跑一段', cd: 25, can: (W, t) => t.k === 'scare',
  fn: (W, t) => {
    const r = t.stat.rng * (t.rk || 1);
    W.pests.filter(p => gdOk(t.stat, p, W, t) && !p.trap && !p.P.td.plant && Math.hypot(p.x - t.x, p.y - t.y) <= r).forEach(p => { GD.back(W, p, 80, 1); p.hitT = W.t; });
    W.ev.push({ k: 'pulse', x: t.x, y: t.y, r, el: 'scare' });
    gtLog(W, '稻草人大喊', '📣', GD.tname(t) + '大喊一聲,範圍裡的害蟲往回跑', '科技樹「稻草人大喊」:按了這座稻草人的「📣 大喊」', t.x, t.y);
  } };
['poke', 'thorn', 'autoCage', 'escHurt', 'repair', 'wallDmg', 'skill.ctl', 'polStun', 'ipm', 'smartGen'].forEach(k => GD.TECH_TODO.delete(k));

/* ---------- 🦸 英雄枝(guard-tech 08) ---------- */
// guard.js 的接點:hero(每格,先把 h.dm 攻擊倍數、h.vk 走路倍數設回 1)、h.mk 下一次魔法的效果倍數、D.mN 魔法能存幾次(魔法連發 mag2 在 GD.init)、magic、ult、tired
// 連續技(combo):每第 N 下普通攻擊 ×2(h.atkN 是已經打了幾下)
GD.ON.hero.push((W, h) => { if (W.tk.combo && (h.atkN || 0) % W.tk.combo === W.tk.combo - 1) h.dm *= 2; });
// 快步走(hdash):被叫去新的地方時(玩家點路),走到之前走路變快
const gtMove = GD.moveHero;
GD.moveHero = (W, h, x, y) => { gtMove(W, h, x, y); h.cmd = 1; };
GD.ON.hero.push((W, h) => { if (!h.cmd) return; if (Math.hypot(h.rx - h.x, h.ry - h.y) <= 1) h.cmd = 0; else if (W.tk.hdash) h.vk *= 1 + W.tk.hdash; });
// 加油打氣(heroAura):英雄旁邊 80 像素內的塔攻擊變大
GD.ON.tower.push((W, t) => { if (W.tk.heroAura && W.heroes.some(h => h.rest <= 0 && Math.hypot(h.x - t.x, h.y - t.y) <= 80)) t.dm *= 1 + W.tk.heroAura; });
// 合作魔法(coopMag):一位英雄放魔法後 3 秒內,別的英雄放的魔法效果 ×1.5(h.mk;雷魔法的傷害和麻、醫療回的力氣、麻雀待的時間)
GD.ON.magic.push((W, h) => {
  if (!W.tk.coopMag) return;
  if (h.mk > 1) gtLog(W, '合作魔法', '🤝', gtHName(h) + '的魔法變強了(×' + (1 + W.tk.coopMag) + ')', '科技樹「合作魔法」:兩位英雄 3 秒內接連放魔法,第二個魔法效果變強', h.x, h.y);
  h.mk = 1; W.heroes.forEach(q => { if (q !== h) { q.mk = 1 + W.tk.coopMag; q.mkT = W.t + 3; } });
});
GD.ON.hero.push((W, h) => { if (h.mk > 1 && W.t > h.mkT) h.mk = 1; });
/** 經驗分享(xpShare):沒帶出門的英雄拿到的經驗(add 是帶出門的英雄拿的) */
GD.xpShare = (W, add) => Math.round(add * ((W.tk || {}).xpShare || 0));
// 大絕招連發(ultKeep):放完大絕招馬上有一些能量
GD.ON.ult.push((W, h) => { if (W.tk.ultKeep) h.en = Math.max(h.en, W.tk.ultKeep); });
// ★中 接力(relay):一位英雄累倒,其他英雄的大絕招能量變多
GD.ON.tired.push((W, h) => {
  if (!W.tk.relay || h.rest <= 0) return;      // 不倒的英雄先站起來了就不算累倒
  const qs = W.heroes.filter(q => q !== h && q.rest <= 0); if (!qs.length) return;
  qs.forEach(q => { q.en = Math.min(100, q.en + W.tk.relay); });
  gtLog(W, '接力', '🏃', gtHName(h) + '累倒了,其他英雄的大絕招能量 +' + W.tk.relay, '科技樹「接力」:一位英雄累倒,其他英雄接著加油(遊戲設定)', h.x, h.y);
});
// ★★大 不倒的英雄(revive):每位英雄每關第一次累倒時,原地站起來、回一部分力氣(要排在接力前面,在 guard_tech 先 unshift)
GD.ON.tired.unshift((W, h) => {
  if (!W.tk.revive || h.revived) return;
  h.revived = 1; h.rest = 0; h.hp = h.D.hp * W.tk.revive; h.inv = 1; W.pests.forEach(p => { if (p.eng === h) p.eng = null; });
  W.ev.push({ k: 'revive', x: h.x, y: h.y });
  gtLog(W, '不倒的英雄', '💪', gtHName(h) + '累倒了又站起來,回了一半力氣', '科技樹「不倒的英雄」:每位英雄每關第一次累倒時,原地站起來(遊戲設定)', h.x, h.y);
});
/**
 * ★★大 合體大絕招(ultCombo):兩位英雄 N 秒內接連放大絕招,多一個合體效果(遊戲設定;放在第二位的身邊,範圍 150)。
 * 鍵是兩位英雄的代號照字母排序用 + 連起來;n 名稱、d 說明、fn(W, h 第二位, ps 範圍裡的害蟲)
 * @type {Object<string, {n:string, d:string, fn:function(object, object, object[]):void}>}
 */
const GT_COMBO = {
  'eelA+eelB': { n: '通電沙洞', d: '全場害蟲麻 1.5 秒、魔防變低', fn: W => W.pests.forEach(p => { p.st.shock = Math.max(p.st.shock, 5); if (!p.P.td.plant) p.st.stun = Math.max(p.st.stun, 1.5); }) },
  'eelA+mochi': { n: '雷雨麻雀', d: '旁邊的害蟲變濕、麻 2 秒', fn: (W, h, ps) => ps.forEach(p => { p.st.wet = Math.max(p.st.wet, 3); p.st.stun = Math.max(p.st.stun, 2); }) },
  'biscuit+eelA': { n: '導電水花', d: '旁邊的害蟲變濕,再被電一下;地上變成感電區', fn: (W, h, ps) => { ps.forEach(p => { p.st.wet = Math.max(p.st.wet, 3); gdHit(W, p, 20, 'elec', h); }); gtRoadZone(W, h, 'spark', 70, 5); } },
  'dot+eelA': { n: '閃電衝鋒', d: '旁邊的害蟲被撞到路外面、麻 1 秒', fn: (W, h, ps) => ps.forEach(p => { if (!gdFly(p)) GD.shove(W, p, p.x - h.x || 1, p.y - h.y, 60, 1); p.st.stun = Math.max(p.st.stun, 1); }) },
  'eelB+mochi': { n: '暖暖沙浴', d: '英雄全部回滿力氣,3 秒不會被咬', fn: W => W.heroes.forEach(q => { if (q.rest <= 0) { q.hp = q.D.hp; q.inv = 3; } }) },
  'biscuit+eelB': { n: '生命之泉', d: '家回 1 顆心,全部的塔都修好', fn: W => { W.towers.forEach(t => GD.healTower(W, t, 999)); W.hearts = Math.min(W.maxHearts, Math.round((W.hearts + 1) * 10) / 10); } },
  'dot+eelB': { n: '沙中伏擊', d: '旁邊的害蟲被沙子黏住 4 秒、外殼裂開', fn: (W, h, ps) => ps.forEach(p => { p.st.brkP = Math.max(p.st.brkP, 5); p.st.brkPv = Math.max(p.st.brkPv, 4); if (!gdFly(p)) p.st.sticky = Math.max(p.st.sticky, 4); }) },
  'biscuit+mochi': { n: '泥巴浴', d: '旁邊的路變成泥巴,走過的害蟲被黏住', fn: (W, h) => { gtRoadZone(W, h, 'glue', 90, 6); gtRoadZone(W, h, 'mud', 90, 6); } },
  'dot+mochi': { n: '嚇跑大隊', d: '旁邊的害蟲嚇一跳 4 秒、往回推', fn: (W, h, ps) => ps.forEach(p => { p.st.fear = Math.max(p.st.fear, 4); gtBack(W, p, 40); }) },
  'biscuit+dot': { n: '大浪', d: '旁邊地上的害蟲變濕、被浪推回去一大段', fn: (W, h, ps) => ps.forEach(p => { p.st.wet = Math.max(p.st.wet, 4); gtBack(W, p, 100); }) }
};
/** 在英雄旁邊的路上放一片區域 */
const gtRoadZone = (W, h, k, r, t) => { const n = W.routes.map(R => GD.near(R, h.x, h.y)).sort((a, b) => a.dist - b.dist)[0]; const z = gdZone(W, k, n.x, n.y, r, t); z.lv = Math.max(z.lv || 1, 3); return z; };
/** 往回推 n(關著的、會飛的不推) */
const gtBack = (W, p, n) => { if (!p.trap && !gdFly(p)) GD.back(W, p, n); };
GD.ON.ult.push((W, h) => {
  if (!W.tk.ultCombo) return;
  const q = W.heroes.find(q => q !== h && q.ultT != null && W.t - q.ultT <= W.tk.ultCombo);
  if (!q) { h.ultT = W.t; return; }
  const C = GT_COMBO[[q.id, h.id].sort().join('+')]; q.ultT = h.ultT = null; if (!C) return;
  const ps = W.pests.filter(p => !p.gone && p.hp > 0 && Math.hypot(p.x - h.x, p.y - h.y) <= 150); if (C.fn) C.fn(W, h, ps); GD.fxDo(W, ps, C.fx, h);      // fx 編輯器加的機制積木
  W.ev.push({ k: 'combo', n: C.n, x: h.x, y: h.y, r: 150 });
  gtLog(W, '合體大絕招', '💥', gtHName(q) + '+' + gtHName(h) + '「' + C.n + '」:' + C.d, '科技樹「合體大絕招」:兩位英雄 ' + W.tk.ultCombo + ' 秒內接連放大絕招(遊戲設定)', h.x, h.y);
});
/** 英雄的名字(沒有自訂名字時用圖鑑名) */
const gtHName = h => (typeof gdHeroName === 'function' ? gdHeroName(h.id) : GD.HEROES[h.id].n);
GD.HERO_COMBO = GT_COMBO;
['combo', 'hdash', 'coopMag', 'xpShare', 'heroAura', 'ultKeep', 'mag2', 'relay', 'ultCombo', 'revive'].forEach(k => GD.TECH_TODO.delete(k));

/* ---------- 🏡 家園枝(guard-tech 09) ---------- */
// 搬家(move):GD.move、GD.moveCost 在 guard.js;每波攻勢第一次免費,第 2 波攻勢起歸零(開始前的準備時間算第 1 波,和畫面一樣)
// 開工優惠(firstBuild):每波攻勢開始後蓋的第一座塔便宜(GD.cost 看 W.fb,GD.build 用掉);家的護盾每波攻勢重來
GD.ON.atk.push((W, n) => { if (n > 1) W.mvN = 0; if (W.tk.firstBuild) W.fb = 1; W.wsUsed = 0; });
// ★中 家的護盾(waveShield):每波攻勢第一隻碰到家的害蟲不扣心
GD.ON.leak.push((W, p) => {
  if (!W.tk.waveShield || W.wsUsed) return false;
  W.wsUsed = 1; gtLog(W, '家的護盾', '🛡️', p.P.n + '碰到家門,被家的護盾擋住,沒有少心', '科技樹「家的護盾」:每波攻勢第一隻碰到家的害蟲不扣心', ...W.M.home);
  return true;
});
// 整理家園(homeRegen)、★中 存款利息(interest,一次最多 +30):每波攻勢打完
GD.ON.brk.push(W => {
  const tk = W.tk, [x, y] = W.M.home;
  if (tk.homeRegen && W.hearts < W.maxHearts) {
    W.hearts = Math.min(W.maxHearts, Math.round((W.hearts + tk.homeRegen) * 10) / 10);
    gtLog(W, '整理家園', '🧹', '這波攻勢打完,家回 ' + tk.homeRegen + ' 顆心', '科技樹「整理家園」:每波攻勢打完,家回 ' + tk.homeRegen + ' 顆心(不超過上限)', x, y);
  }
  const n = tk.interest ? Math.min(30, Math.floor(W.gold * tk.interest)) : 0;
  if (n > 0) {
    gtLog(W, '存款利息', '🏦', '這波攻勢打完,手上有 🏅' + W.gold + ',利息多給 🏅' + n, '科技樹「存款利息」:每波攻勢結束,手上的除害獎勵多 ' + Math.round(tk.interest * 100) + '%(一次最多 +30)', x, y);
    W.gold += n; W.ev.push({ k: 'gold', n, w: '存款利息', x, y });
  }
});
// 觀察紀錄(record):每種害蟲第一次捉到、每捉滿 10 隻,每種反應第一次發生、每發生滿 10 次,多拿 🏅(一關一直累積)
const gtRec = (W, n, x, y) => { if (n !== 1 && n % 10) return; W.gold += W.tk.record; W.ev.push({ k: 'gold', n: W.tk.record, w: '觀察紀錄', x, y }); };
GD.ON.cap.push((W, p) => {
  if (W.tk.record) gtRec(W, (W.capBy[p.id] || 0) + 1, p.x, p.y);      // cap 在算捉到幾隻之前呼叫
  if (W.tk.growGold && p.grow > 1.15) {      // 大隻獎金(growGold):捉到長大的,除害獎勵多拿
    const n = Math.round(p.P.td.reward * W.mod.gold * W.tk.growGold); W.gold += n; W.ev.push({ k: 'gold', n, w: '大隻獎金', x: p.x, y: p.y - 20 });
  }
});
GD.ON.rx.push((W, r, p) => { if (W.tk.record) gtRec(W, W.react[r], ...(p ? [p.x, p.y] : W.M.home)); });
// ★★大 全家出動(rally):心剩 rally 顆以下,全部的塔攻擊 +30%、攻擊變快 20%;第一次發動記進特殊事件燈
GD.ON.tower.push((W, t) => {
  const r = W.tk.rally; if (!r || W.hearts > r) return;
  t.dm *= 1.3; t.am /= 1.2;
  if (!W.rallyOn) { W.rallyOn = 1; gtLog(W, '全家出動', '💪', '家只剩 ' + W.hearts + ' 顆心,全部的塔一起拚', '科技樹「全家出動」:心剩 ' + r + ' 顆以下,全部的塔攻擊 +30%、攻擊變快 20%', ...W.M.home); }
});
// 升級優惠(upDisc)在 GD.cost;★★大 好鄰居(slot)在 GD.slots(帶出門的塔位,不進關卡)
['move', 'record', 'upDisc', 'homeRegen', 'growGold', 'firstBuild', 'interest', 'waveShield', 'rally', 'slot'].forEach(k => GD.TECH_TODO.delete(k));

/* ---------- 🛢️ 油塔(guard-tech 11):新塔的規則也放這裡,用同一套接點、特性、特殊事件燈 ---------- */
// 油區:走過的害蟲身上沾油、走快 ×1.15;凝固的油(oilS)只剩畫面,沒有作用
Object.assign(GD.ZONE, {
  oil: { n: '油區', c: 'rgba(120,80,20,.35)', tick: (W, p, z) => gtOilOn(p, z.by), spd: () => 1.15 },
  oilS: { n: '凝固的油', c: 'rgba(250,245,225,.7)' }
});
/** 讓害蟲沾油 2 秒(by 是潑油的油塔,特化看它);沾油、燃燒的規則在特性 oily,第一次沾油才掛上 */
function gtOilOn(p, by) { p.oilT = Math.max(p.oilT || 0, 2); if (by) p.oilBy = by; if (!p.tr.includes(GD.TRAIT.oily)) p.tr.push(GD.TRAIT.oily); }
const gtOilFx = (p, f) => !!(p.oilBy && p.oilBy.stat.fx.has(f));
const gtWho = src => (!src ? '水' : src.stat ? GD.tname(src) : src.D ? gtHName(src) : '水');
// 油塔打了一次(範圍裡有地上的害蟲):在走最前面那隻的腳下潑一灘油
GD.ON.fired.push((W, t) => {
  const O = t.stat.oil; if (!t.D.oil || !O) return;
  const rg = t.stat.rng * (t.rk || 1), ps = W.pests.filter(p => !p.gone && p.hp > 0 && !GD.fly(p) && Math.hypot(p.x - t.x, p.y - t.y) <= rg).sort((a, b) => b.d - a.d);
  if (ps.length) gdZone(W, 'oil', ps[0].x, ps[0].y, O[0], O[1]).by = t;
});
/** 點著沾油的害蟲 p:燒 3 秒(每秒 6)、燒到旁邊 50 像素;好燒的油 ×1.5、慢燃小一半但久一倍;火線:同一座油塔潑過油的一起燒。只有第一隻算一次反應 */
function gtBurn(W, p, src, quiet) {
  if (p.burnT > 0) return;
  const hot = gtOilFx(p, 'hotoil'), slow = gtOilFx(p, 'slowburn'), by = p.oilBy;
  p.burnT = 3 * (hot ? 1.5 : 1) * (slow ? 2 : 1); p.burnD = 6 * (hot ? 1.5 : 1) * (slow ? .5 : 1); p.burnHot = slow; p.oilT = 0; p.st.burn = Math.max(p.st.burn, p.burnT);      // 燒軟外殼:物防變低(GD.BREAK.burn)
 
  if (!quiet) gdReact(W, 'burn', p.x, p.y, p, src);
  gdNear(W, p, 50).forEach(q => { q.st.heat = Math.max(q.st.heat, 2); if (q.oilT > 0) gtBurn(W, q, src, 1); });
  if (by && by.stat.fx.has('fuse')) W.pests.forEach(q => { if (q.oilT > 0 && q.oilBy === by && !q.gone) gtBurn(W, q, src, 1); });
}
/** 油火噴濺:火不熄,熱油往旁邊 100 像素噴,對害蟲沒有額外效果;燙到英雄(力氣 −15)、天敵塔和天敵棲地(累了停 3 秒)才算弄巧成拙 */
function gtOilFire(W, p, src) {
  gdReact(W, 'oilfire', p.x, p.y, p, src);
  const near = o => Math.hypot(o.x - p.x, o.y - p.y) < 100, hs = W.heroes.filter(h => h.rest <= 0 && near(h)), ts = W.towers.filter(t => (t.k === 'natural' || t.k === 'habitat') && near(t));
  hs.forEach(h => { h.hp = Math.max(1, h.hp - 15); }); ts.forEach(t => GD.tire(W, t, 3));
  if (!hs.length && !ts.length) return;
  const who = hs.map(gtHName).concat(ts.map(t => GD.tname(t))).join('、');
  W.ev.push({ k: 'oops', x: p.x, y: p.y, w: '熱油噴到' + who });
  gtLog(W, '弄巧成拙', '😵', '熱油噴到' + who, '燒著的' + p.P.n + '被' + gtWho(src) + '的水打到:油鍋起火不能潑水,水一下子變成水蒸氣,把熱油噴出來', p.x, p.y);
}
Object.assign(GD.TRAIT, {
  /** 沾油(p.oilT 秒)、燃燒(p.burnT 秒、每秒 p.burnD):沾油+🔥 燃燒、燃燒中+💧 油火噴濺、沾油+❄️ 油凝固;浮油、油水分離看潑油那座塔的特化 */
  oily: {
    tick(W, p, dt) {
      if (p.oilT > 0) p.oilT -= dt;
      if (p.burnT > 0) { p.hp -= p.burnD * dt; p.burnT -= dt; if (p.burnT <= 0 && p.burnHot) gdZone(W, 'hot', p.x, p.y, 40, 4); }      // 慢燃:燒完留一片熱地
    },
    hit(W, p, el, m, src) {
      if (el === 'heat' && p.oilT > 0 && !(p.burnT > 0)) { gtBurn(W, p, src); return m * 2; }
      if (el === 'water') {
        const z = W.zones.find(z => z.k === 'oil' && !z.fl && z.by && z.by.stat.fx.has('float') && Math.hypot(p.x - z.x, p.y - z.y) < z.r);
        if (z) { z.fl = 1; z.r *= 1.5; }      // 浮油:油區變大(一灘只變一次)
        if (p.oilT > 0 && gtOilFx(p, 'split')) { gdZone(W, 'oil', p.x, p.y, 70, 5).by = p.oilBy; p.oilT = 0; }      // 油水分離
        if (p.burnT > 0) gtOilFire(W, p, src);
      }
      if (el === 'cold' && p.oilT > 0) {
        p.oilT = 0; W.zones.forEach(z => { if (z.k === 'oil' && Math.hypot(p.x - z.x, p.y - z.y) < z.r) z.k = 'oilS'; });
        gdReact(W, 'solid', p.x, p.y, p, src);
      }
      return m;
    },
    test: () => gtTest('oily')
  }
});
// 三個新反應第一次發生記進特殊事件燈
const GT_NEWRX = { burn: '沾油的害蟲碰到火', oilfire: '燒著的油被水打到', solid: '沾油的害蟲被冷到' };
GD.ON.rx.push((W, r, p) => { if (GT_NEWRX[r] && W.react[r] === 1) { const R = GD.REACT[r]; gtLog(W, R.n, R.em, R.d, '新反應(油塔):' + GT_NEWRX[r], ...(p ? [p.x, p.y] : W.M.home)); } });

/* ---------- 🌼 天敵棲地(guard-tech 12) ---------- */
// 不攻擊的塔(idle):每格把冷卻設回 1,永遠不會打(只給加成、做自己的事)
GD.ON.tower.push((W, t) => { if (t.D.idle) t.cd = 1; });
/** o(塔或英雄)在不在一座沒暫停的天敵棲地範圍裡(f:那座要有這個特化) */
const gtHab = (W, o, f) => W.towers.some(a => a.k === 'habitat' && a.pause <= 0 && (!f || a.stat.fx.has(f)) && Math.hypot(a.x - o.x, a.y - o.y) <= a.stat.rng);
/** 離 (x, y) 最近的路上那一點 { x, y, d, ri };塔搬家才重算 */
function gtRoad(W, t) {
  const k = t.x + ',' + t.y; if (t._rdK === k) return t._rd;
  t._rdK = k; return (t._rd = W.routes.map((R, ri) => Object.assign(GD.near(R, t.x, t.y), { ri })).sort((a, b) => a.dist - b.dist)[0]);
}
// 「怕牠」倍數 +0.5:範圍裡的天敵塔打到怕天敵的害蟲,多扣攻擊的一半
GD.ON.hit.push((W, t, p) => { if (t.k === 'natural' && (p.P.td.weak || []).includes('natural') && gtHab(W, t)) p.hp -= t.stat.dmg * (t.dm || 1) * .5; });
// 花蜜補給:範圍裡的英雄每秒回 2 力氣
GD.ON.hero.push((W, h) => { if (h.hp < h.D.hp && gtHab(W, h, 'nectar')) h.hp = Math.min(h.D.hp, h.hp + 2 * GD.DT); });
// 寄生蜂卵片:走過的害蟲沒力氣
GD.ZONE.egg = { n: '寄生蜂卵片', c: 'rgba(255,225,110,.38)', tick: (W, p) => { p.st.weak = Math.max(p.st.weak, .5); } };
/**
 * 小天敵 W.bugs[]:{ x, y, ri, d, dir 1 往家 / −1 往入口, ttl 剩幾秒, pz 暫停秒數, harm 誤傷過了, by 哪座天敵棲地 }。
 * 從棲地旁邊的路上出發,往害蟲來的方向走(走到底就回頭),碰到地上的害蟲咬一下(天敵,12)就不見;15 秒沒咬到也不見;走進毒霧暫停 3 秒(誤傷天敵)。
 */
GD.ON.step.push((W, dt) => {
  const hs = W.towers.filter(t => t.k === 'habitat'); if (!hs.length && !(W.bugs && W.bugs.length)) return;
  W.bugs = W.bugs || [];
  hs.forEach(t => {
    if (t.pause > 0) return;
    const fx = t.stat.fx, cyc = fx.has('hotel') ? 14 : 20, n = gtRoad(W, t);
    if (t.bgT == null) t.bgT = W.t + cyc;
    if (W.t >= t.bgT) { t.bgT = W.t + cyc; W.bugs.push({ x: n.x, y: n.y, ri: n.ri, d: n.d, dir: -1, ttl: 15, pz: 0, harm: 0, by: t }); W.ev.push({ k: 'bug', x: n.x, y: n.y }); }
    if (fx.has('egg')) gdZone(W, 'egg', n.x, n.y, 40, 2);      // 寄生蜂卵片:一直放在旁邊的路上(賣掉 2 秒後不見)
    if (fx.has('bird') && W.t >= (t.brT != null ? t.brT : (t.brT = W.t + 15))) {      // 鳥巢箱:每 15 秒啄一片昆蟲
      const ins = W.pests.filter(p => !p.gone && p.hp > 0 && p.P.td.cls === 'insect' && Math.hypot(p.x - t.x, p.y - t.y) <= t.stat.rng).sort((a, b) => b.d - a.d);
      if (ins.length) {
        const c = ins[0], k = W.towers.some(q => q.k === 'natural' && (q.specPath || []).includes('3B') && Math.hypot(q.x - t.x, q.y - t.y) <= t.stat.rng) ? 2 : 1;
        for (let i = 0; i < k; i++) ins.filter(p => Math.hypot(p.x - c.x, p.y - c.y) < 50).forEach(p => gdHit(W, p, 15, 'natural', t));
        t.brT = W.t + 15; W.ev.push({ k: 'pulse', x: c.x, y: c.y, r: 50, el: 'bird' });
      }
    }
  });
  W.bugs.forEach(b => {
    b.ttl -= dt;
    if (b.pz > 0) { b.pz -= dt; return; }
    if (W.zones.some(z => z.k === 'poison' && Math.hypot(b.x - z.x, b.y - z.y) < z.r)) { b.pz = 3; if (!b.harm) { b.harm = 1; gdReact(W, 'harm', b.x, b.y, null, null); } return; }      // 和毒霧同場:誤傷天敵
    const p = W.pests.find(p => !p.gone && p.hp > 0 && !GD.fly(p) && Math.hypot(p.x - b.x, p.y - b.y) < 22);
    if (p) { gdHit(W, p, 12, 'natural', W.towers.includes(b.by) ? b.by : null); b.ttl = 0; W.ev.push({ k: 'bug', x: b.x, y: b.y }); return; }
    const R = W.routes[b.ri]; b.d += b.dir * 40 * dt;
    if (b.d <= 0) { b.d = 0; b.dir = 1; } else if (b.d >= R.len) { b.d = R.len; b.dir = -1; }
    [b.x, b.y] = GD.at(R, b.d);
  });
  W.bugs = W.bugs.filter(b => b.ttl > 0);
});

/* ---------- 🎤🎷🎸 音樂塔家族(guard-tech 13) ----------
 * 塔、英雄、害蟲在幾種音樂塔的範圍裡:只有一種 → 單一效果(同種每多一座 +50%,最多 2 倍,GD.buffK);
 * 兩種以上 → 改用組合效果,不是兩個單一效果一起算(組合沒寫到塔或英雄的,塔或英雄照單一效果)。音樂塔自己不吃音樂的加成。 */
const GT_MU = { music: 1, blues: 2, rock: 4 };
/**
 * 組合效果(spec §6),鍵是位元相加(1 流行、2 藍調、4 搖滾)。n、em、d 對塔和英雄(t、h 有寫才算);pn、pem、pd 對害蟲
 * @type {Object<number, {n:string, em:string, d:string, t?:number, h?:number, pn:string, pem:string, pd:string}>}
 */
const GT_MC = {
  5: { n: '狂歡派對', em: '🎉', d: '範圍裡的塔攻擊變快 60%、英雄攻擊 +40%;可是跳太嗨會累:塔每 8 秒停 2 秒,英雄的力氣慢慢變少', t: 1, h: 1,
    pn: '跳到腳軟', pem: '😵', pd: '害蟲跳完舞趴下 2 秒,這時候被打更痛(×1.5)' },
  3: { n: '快慢混搭', em: '🎶', d: '範圍裡的塔攻擊變快 20%、給的狀態留得久 30%;可是拍子對不上:每 5 下有 1 下打空', t: 1,
    pn: '舞會傳染', pem: '💃', pd: '害蟲跳舞會傳給旁邊、在範圍外面的害蟲' },
  6: { n: '藍調搖滾', em: '🎼', d: '範圍裡的英雄大絕招充得快 50%、魔法冷卻快一點;可是聽到入迷:英雄走路變慢', h: 1,
    pn: '沒力氣', pem: '🥱', pd: '害蟲聽得無精打采:咬英雄和網子的力氣減半,被打更痛(×1.2)' },
  7: { n: '音樂祭', em: '🎪', d: '狂歡派對、快慢混搭、藍調搖滾的好處都再 ×1.3;可是耳朵嗡嗡:塔的範圍小 20%、英雄的力氣慢慢變少', t: 1, h: 1,
    pn: '暈頭轉向', pem: '💫', pd: '害蟲 3 秒內方向全亂、忽前忽後;跳到腳軟、舞會傳染、沒力氣都會發生,而且再 ×1.2' }
};
const gtMuN = m => Object.keys(GT_MU).filter(k => m & GT_MU[k]).map(k => GD.TOWERS[k].n).join('、');
/** (x, y) 在哪幾種音樂塔的範圍裡:{ m 位元, n { 代號: 座數 }, ts 那些音樂塔 };暫停的不算 */
function gtMu(W, x, y) {
  if (W._muT !== W.t) { W._muT = W.t; W._mu = W.towers.filter(a => GT_MU[a.k] && a.pause <= 0); }
  const r = { m: 0, n: {}, ts: [] };
  for (const a of W._mu) if (Math.hypot(a.x - x, a.y - y) <= a.stat.rng) { r.m |= GT_MU[a.k]; r.n[a.k] = (r.n[a.k] || 0) + 1; r.ts.push(a); }
  return r;
}
const gtMuP = (W, p) => (p._muT === W.t ? p._mu : (p._muT = W.t, p._mu = gtMu(W, p.x, p.y)));      // 害蟲一格算一次
const gtMK = (r, k) => GD.buffK(r.n[k] || 1);      // 同種疊加
const gtMHas = (r, k, fx) => r.ts.some(a => a.k === k && a.stat.fx.has(fx));
const gtMx = (r, k, f) => Math.max(...r.ts.filter(a => a.k === k).map(f));      // 同一種:取最強的那座
const gtMulti = m => !!(m & (m - 1));      // 兩種以上
/** 組合效果在 (x, y) 發生:場上冒名稱(同一個名稱 3 秒一次)、每波第一次記進特殊事件燈;第一次看到跳機制卡(畫面記在 S.gd.seenM) */
function gtMc(W, m, x, y, pest) {
  const C = GT_MC[m], n = pest ? C.pn : C.n, T = W._mcT = W._mcT || {};
  if (T[n] != null && W.t - T[n] < 3) return; T[n] = W.t;
  const L = W._mcL = W._mcL || {}, a = GD.atkNo(W), e = { k: 'mc', m, pest: pest ? 1 : 0, n, em: pest ? C.pem : C.em, x, y };
  if (L[n] !== a) { L[n] = a; e.log = { n, em: e.em, what: pest ? C.pd : C.d, why: (pest ? '害蟲' : '塔或英雄') + '同時在' + gtMuN(m) + '的範圍裡' }; }
  GD.ev(W, e);
}
/** 深情獨奏:這座藍調塔範圍裡走最前面的那隻 */
function gtSoloOf(W, a) {
  if (a._soT !== W.t) { a._soT = W.t; a._so = W.pests.filter(p => !p.gone && p.hp > 0 && Math.hypot(p.x - a.x, p.y - a.y) <= a.stat.rng).sort((x, y) => y.d - x.d)[0] || null; }
  return a._so;
}
/** 只在藍調範圍裡的害蟲走路倍數:慢板 ×0.45、深情獨奏只對一隻 ×0.15、越聽越憂鬱每 2 秒多一層(×0.85,最多 4 層);同種疊加,最慢 ×0.1 */
function gtBlue(W, p, r) {
  let f = 1;
  r.ts.forEach(a => {
    const F = a.stat.fx; if (F.has('solo')) { if (gtSoloOf(W, a) === p) f = Math.min(f, .15); return; }
    let v = F.has('adagio') ? .45 : .6; if (F.has('blue')) v *= Math.pow(.85, Math.min(4, Math.floor((p.bluT || 0) / 2)));
    f = Math.min(f, v);
  });
  return f < 1 ? Math.max(.1, 1 - (1 - f) * gtMK(r, 'blues')) : 1;
}
/** 搖滾樂團:範圍裡每多一座塔(不算音樂塔)+5%,最多 +25% */
const gtCrew = (W, a) => Math.min(.25, .05 * Math.max(0, W.towers.filter(q => q !== a && !GT_MU[q.k] && !q.D.pol && Math.hypot(q.x - a.x, q.y - a.y) <= a.stat.rng).length - 1));
/** 音樂塔自己(每格):範圍裡的害蟲掛上 groove 特性;副歌每 10 秒、爵士即興每 6 秒 */
function gtMuSelf(W, t) {
  const Q = t.stat, G = GD.TRAIT.groove;
  W.pests.forEach(p => { if (!p.gone && !p.tr.includes(G) && Math.hypot(p.x - t.x, p.y - t.y) <= Q.rng) p.tr.push(G); });
  if (t.pause > 0) return;
  if (Q.fx.has('chorus')) { if (t.chN == null) t.chN = W.t + 10; if (W.t >= t.chN) { t.chN = W.t + 10; t.chE = W.t + 2; W.ev.push({ k: 'pulse', x: t.x, y: t.y, r: Q.rng, el: 'music' }); } }
  if (Q.fx.has('jazz')) {
    if (t.jzN == null) t.jzN = W.t + 6;
    if (W.t >= t.jzN) {
      t.jzN = W.t + 6; const c = W.towers.filter(q => !GT_MU[q.k] && !q.D.pol && !q.D.idle && Math.hypot(q.x - t.x, q.y - t.y) <= Q.rng);
      if (c.length) { const q = c[(t.jzI = (t.jzI || 0) + 1) % c.length]; q.jz = 1; W.ev.push({ k: 'jazz', x: q.x, y: q.y }); }      // 輪流挑(同樣的情況結果一樣,方便驗證)
    }
  }
}
/** 快慢混搭:每 5 下有 1 下打空(這一格本來要打、範圍裡也有目標,就把這一下算掉) */
function gtMiss(W, t) {
  if (t.pause > 0 || t.cd - GD.DT > 0) return;
  const rg = t.stat.rng * t.rk; if (!W.pests.some(p => gdOk(t.stat, p, W, t) && Math.hypot(p.x - t.x, p.y - t.y) <= rg)) return;
  t.mxN = (t.mxN || 0) + 1; if (t.mxN % 5) return;
  t.cd = t.stat.rate * t.am; W.ev.push({ k: 'miss', x: t.x, y: t.y });
}
// 塔:單一效果、組合效果、副歌、爵士即興
GD.ON.tower.push((W, t) => {
  if (GT_MU[t.k]) { gtMuSelf(W, t); return; }
  if (t.jz) t.dm *= 3;      // 爵士即興:下一下 ×3(打出去就用掉)
  const r = gtMu(W, t.x, t.y), m = r.m, C = gtMulti(m) && GT_MC[m].t ? GT_MC[m] : null;
  if (r.ts.some(a => a.chE > W.t)) t.am /= 2;      // 副歌:2 秒內攻擊快一倍
  if (m !== t._mc && C) gtMc(W, m, t.x, t.y); t._mc = m;
  if (m !== 5) t.pyT = 0;
  if (!m) return;
  if (C) {
    const k = m === 7 ? 1.3 : 1;
    if (m === 3) { t.am /= 1.2; t.sk *= 1.3; gtMiss(W, t); return; }
    t.am /= 1 + .6 * k;
    if (m === 7) { t.sk *= 1 + .3 * k; t.rk *= .8; return; }
    if (t.pause <= 0) { if (!t.pyT) t.pyT = W.t; else if (W.t - t.pyT >= 8) { GD.tire(W, t, 2); t.pyT = W.t + 2; } }      // 狂歡派對:跳太嗨,8 秒停 2 秒
    return;
  }
  if (m & 1) t.am /= 1 + .2 * gtMK(r, 'music');
  if (m & 2) t.sk *= 1 + gtMx(r, 'blues', a => a.stat.fx.has('hold') ? .8 : .3) * gtMK(r, 'blues');
  if (m & 4) t.dm *= 1 + gtMx(r, 'rock', a => .15 + (a.stat.fx.has('fire') ? .25 : 0) + (a.stat.fx.has('crew') ? gtCrew(W, a) : 0)) * gtMK(r, 'rock');
});
// 英雄:單一效果(鼓號樂隊、螢光棒應援、藍調回力氣、搖滾攻擊)或組合效果
GD.ON.hero.push((W, h) => {
  const r = gtMu(W, h.x, h.y), m = r.m, C = gtMulti(m) && GT_MC[m].h ? GT_MC[m] : null;
  if (m !== h._mc && C) gtMc(W, m, h.x, h.y); h._mc = m;
  if (!m) return;
  const dt = GD.DT;
  if (C) {
    const k = m === 7 ? 1.3 : 1;
    if ((m & 5) === 5) { h.dm *= 1 + .4 * k; if (h.hp > 1) h.hp = Math.max(1, h.hp - 3 * dt); }      // 狂歡派對、音樂祭:力氣慢慢變少(本來沒被咬每秒回 2)
    if ((m & 6) === 6) { h.uk *= 1 + .5 * k; if (h.mcd > 0) h.mcd -= .5 * k * dt; if (m === 6) h.vk *= .6; }      // 藍調搖滾:聽到入迷走得慢
    return;
  }
  if (m & 1) { if (gtMHas(r, 'music', 'band')) h.am /= 1 + .3 * gtMK(r, 'music'); if (gtMHas(r, 'music', 'glow')) h.bk *= .7; }
  if (m & 2) h.reg += (gtMHas(r, 'blues', 'rest') ? 4 : 2) * gtMK(r, 'blues');
  if (m & 4) h.dm *= 1 + .15 * gtMK(r, 'rock');
});
// 打到之後:睡眠塔催眠的記下來;只在搖滾範圍的震退;流行+藍調的跳舞傳出去
GD.ON.hit.push((W, t, p) => {
  if (t.k === 'sleep' && p.st.sleep > 0) p.zzT = W.t + p.st.sleep;
  if (t.k === 'rock' && gtMuP(W, p).m === 4) gdPush(W, p, t.stat.fx.has('amp') ? 20 : 10);
  if (t.k === 'music' && p.st.dance > 0) {
    const m = gtMuP(W, p).m; if ((m & 3) !== 3) return;
    gdNear(W, p, m === 7 ? 72 : 60, q => !q.P.td.plant && q.st.dance <= 0 && Math.hypot(q.x - t.x, q.y - t.y) > t.stat.rng)
      .forEach(q => { gdHit(W, q, 0, 'music', null); W.ev.push({ k: 'splash', x: p.x, y: p.y, x2: q.x, y2: q.y, el: 'music' }); });
  }
});
// 重低音:每 4 秒範圍裡全部再受一次 2 倍的傷(不會麻)
GD.ON.fired.push((W, t) => {
  if (t.jz) t.jz = 0;
  if (t.k !== 'rock' || !t.stat.fx.has('bass') || W.t < (t.bsN || 0)) return;
  t.bsN = W.t + 4; const rg = t.stat.rng * t.rk;
  W.pests.filter(p => gdOk(t.stat, p, W, t) && Math.hypot(p.x - t.x, p.y - t.y) <= rg).forEach(p => gdHit(W, p, t.stat.dmg * t.dm * 2, 'rock', t));
  W.ev.push({ k: 'pulse', x: t.x, y: t.y, r: rg, el: 'rock' });
});
Object.assign(GD.TRAIT, {
  /** 在音樂塔範圍裡過的害蟲(音樂塔掛上):藍調變慢、組合效果(跳到腳軟 p.flop、沒力氣、暈頭轉向 p.dzT)、搖滾吵醒睡著的 */
  groove: {
    tick(W, p, dt) {
      const m = gtMuP(W, p).m, s = p.st, k = m === 7 ? 1.2 : 1;
      if (m !== p._mc && GT_MC[m]) gtMc(W, m, p.x, p.y, 1); p._mc = m;
      if (p.flop > 0) p.flop -= dt;
      if ((m & 5) === 5 && p._dn && s.dance <= 0) p.flop = 2 * k;      // 跳到腳軟:跳完趴下
      p._dn = s.dance > 0;
      if ((m & 6) === 6) s.weak = Math.max(s.weak, .25);      // 沒力氣:咬人力氣減半
      if (m === 7 && !(W.t - p.dzT < 8)) p.dzT = W.t;      // 暈頭轉向:3 秒(同一隻 8 秒一次)
      p.bluT = m === 2 ? (p.bluT || 0) + dt : 0;      // 越聽越憂鬱:一直待在藍調裡的時間
    },
    spd(W, p) {
      if (p.flop > 0) return 0;
      if (W.t - p.dzT < 3) return Math.floor((W.t - p.dzT) / .5) % 2 ? -.8 : 1;      // 忽前忽後
      const r = gtMuP(W, p); return r.m === 2 ? gtBlue(W, p, r) : 1;
    },
    hit(W, p, el, m, src) {
      if (el === 'rock' && p.st.sleep > 0) {
        if (src && src.stat && src.stat.fx.has('plug')) return 0;      // 耳塞:不吵醒,也不打
        if (p.zzT > W.t) {      // 吵醒的是你的睡眠塔催眠的
          W.ev.push({ k: 'oops', x: p.x, y: p.y, w: '搖滾塔把睡著的' + p.P.n + '吵醒了' });
          gtLog(W, '弄巧成拙', '😵', '搖滾塔把睡眠塔催眠的' + p.P.n + '吵醒了', '搖滾樂很大聲,睡著的也會被吵醒(搖滾塔選「耳塞」就不會)', p.x, p.y); p.zzT = 0;
        }
      }
      const c = gtMuP(W, p).m, k = c === 7 ? 1.2 : 1;
      if (p.flop > 0) m *= 1.5 * k;
      if ((c & 6) === 6) m *= 1.2 * k;
      if (c === 2 && gtMuP(W, p).ts.some(a => a.stat.fx.has('solo') && gtSoloOf(W, a) === p)) m *= 1.3;
      return m;
    },
    bite: (W, p) => !(p.flop > 0),      // 趴著不會去咬
    test: () => gtTest('groove')
  }
});
/* ---------- 📡 監測站(guard-tech 14) ----------
 * 範圍裡的害蟲「被標記」(p.mkT 到什麼時候、p.mkF 是哪些特化);塔打標記的 ×1.2。標記算「被一種塔打過」(綜合防治)。 */
/** 這一下本來就特別有效嗎?(弱點分析) */
const gtEff = (p, el, src) => {
  const P = p.P.td, V = (src && (src.stat ? src.stat.vs : src.D && src.D.vs)) || {}, tr = P.traits || [];
  return (el === 'natural' && (P.weak || []).includes('natural')) || (V.fly > 1 && P.fly) || (V.shell > 1 && tr.includes('shell')) || (V.insect > 1 && P.cls === 'insect') || (V.plant > 1 && !!P.plant) ||
    (V.frozen > 1 && p.st.frozen > 0) || (V.wet > 1 && p.st.wet > 0) || (V.sticky > 1 && p.st.sticky > 0);
};
GD.ON.tower.push((W, t) => {
  if (t.k === 'scare' && W.towers.some(m => m.k === 'monitor' && m.pause <= 0 && m.stat.fx.has('hotspot') && m.hotN >= 3 && Math.hypot(m.x - t.x, m.y - t.y) <= m.stat.rng)) t.dm *= 1.3;      // 熱點
  if (t.k !== 'monitor' || t.pause > 0) return;
  const F = t.stat.fx, G = GD.TRAIT.marked, ps = W.pests.filter(p => !p.gone && p.hp > 0 && Math.hypot(p.x - t.x, p.y - t.y) <= t.stat.rng);
  t.hotN = ps.length;
  ps.forEach(p => {
    if (!(p.mkT > W.t)) { p.mkF = new Set(); W.ev.push({ k: 'mark', x: p.x, y: p.y }); }
    p.mkT = Math.max(p.mkT || 0, W.t + (F.has('longmk') ? 7 : 4)); F.forEach(x => p.mkF.add(x));
    if (!p.tr.includes(G)) p.tr.push(G);
    if (W.tk.ipm) (p._hk = p._hk || {}).monitor = 1;
    if (F.has('count') && !p.mkC) { p.mkC = 1; W.mkN = (W.mkN || 0) + 1; if (W.mkN % 10 === 0) { W.mkDisc = 1; gtLog(W, '數蟲', '📋', '監測站數到第 ' + W.mkN + ' 隻:下一座塔便宜 10%', '知道有多少蟲,才知道要花多少力氣防治', t.x, t.y); } }
  });
});
Object.assign(GD.TRAIT, {
  /** 被監測站標記 */
  marked: {
    hit(W, p, el, m, src) {
      if (!(p.mkT > W.t) || !src) return m;
      if (src.k) { if (src.stat) m *= 1.2 * (p.mkF.has('weakpt') && gtEff(p, el, src) ? 1.2 : 1); }      // 塔有代號 k;英雄沒有(但也有 stat)
      else if (p.mkF.has('share')) m *= 1.2;
      return m;
    },
    test: () => gtTest('marked')
  }
});

/* ---------- 單元測試(特性的 test 和 gd_check 共用) ---------- */
/** gd_check 會把 GT_TEST 填好(要用到關卡、害蟲資料);網頁上沒填就略過 */
const GT_TEST = {};
const gtTest = k => (GT_TEST[k] ? GT_TEST[k]() : []);

/* ---------- 朋友、食材的隱藏獎勵(GD_HIDE):有這位朋友(by)或這樣食材(food),那種塔就不佔塔位 ----------
 * q 謎語、why 知識卡。畫面在 guard_ui.js,編輯器 D 分頁也改這張表。 */
GD.HIDE = {
  water: { by: 'jpOcto', q: '我有八隻腳,腳上有好多吸盤,遇到危險會噴墨汁。', why: '章魚把水吸進身體,再從漏斗用力噴出去,像火箭一樣往前衝。' },
  cold: { by: 'polarBear', q: '我是住在冰天雪地的白色大熊。', why: '北極熊住在北極的冰上,厚厚的脂肪和毛讓牠不怕冷。' },
  heat: { food: '辣椒', q: '我是紅紅尖尖的食材,開心農場種得出來,吃一口嘴巴像著火。', why: '辣椒裡的辣椒素會刺激舌頭上感覺「燙」的神經,所以吃起來像被燙到,其實嘴巴沒有真的燒傷。' },
  elec: { by: 'hammerhead', q: '我是一種鯊魚,頭長得像一把槌子。', why: '雙髻鯊頭上有很多小孔,能感覺到獵物身體發出的微弱電流。' },
  wind: { by: 'buzzard', q: '我是一種老鷹,每年會成群飛過台灣。', why: '灰面鵟鷹過境時,會乘著上升的熱氣流盤旋,再滑翔到很遠的地方。' },
  natural: { by: 'duck', q: '我扁扁的嘴巴呱呱叫,會在水田裡游泳。', why: '鴨子會吃田裡的福壽螺和小蟲,有些農夫放鴨子到稻田幫忙除害。' },
  sticky: { by: 'treeFrog', q: '我是綠色的小青蛙,常常趴在樹上。', why: '莫氏樹蛙的腳趾末端有吸盤,可以穩穩貼在葉子和樹幹上。' },
  light: { by: 'firefly', q: '晚上,我的肚子尾端一閃一閃會發光。', why: '螢火蟲的腹部末端會發光,用一閃一閃的光找同伴。' },
  dark: { by: 'owl', q: '我是晚上才出來的鳥,眼睛又大又圓。', why: '領角鴞晚上出來活動,大大的眼睛在暗的地方也看得清楚。' },
  poison: { by: 'lionfish', q: '我是一種魚,鰭張開來像獅子的鬃毛。', why: '獅子魚的鰭上有毒刺,保護自己不被吃掉。' },
  music: { by: 'whistlingThrush', q: '我是藍紫色的鳥,常在溪邊,叫聲像吹口哨。', why: '台灣紫嘯鶇的叫聲又尖又響,像在吹口哨。' },
  sleep: { by: 'koala', q: '我住在澳洲,抱著尤加利樹,一天睡很久。', why: '無尾熊一天要睡 18 到 22 個小時,因為尤加利葉的營養很少,要省力氣。' },
  grav: { by: 'asianElephant', q: '我住在亞洲,鼻子長長的,是很重的大個子。', why: '亞洲象很重:成年公象平均大約 4 公噸,最重可以到 6 公噸左右。' },
  quake: { by: 'mole', q: '我住在地底下,前腳像鏟子,很會挖土。', why: '台灣鼴鼠的前腳又寬又有力,像兩把鏟子,能在土裡挖出長長的地道。' },
  thorn: { by: 'cactus', q: '我住在又乾又熱的地方,全身都是刺。', why: '仙人掌的刺是葉子變成的,可以少流失水分,也讓動物不敢咬。' },
  bat: { by: 'bat', q: '我會飛,可是我不是鳥,晚上倒掛著休息。', why: '蝙蝠發出人耳聽不到的高音,聽回音就知道蚊子在哪裡。' },
  herb: { by: 'jpLavender', q: '我是紫色的花,聞起來香香的。', why: '薰衣草的花和葉有小小的油點,裡面裝著香香的精油。' },
  dust: { by: 'chicken', q: '我會咕咕叫,最愛在沙土裡滾一滾。', why: '雞會用沙土洗澡,把羽毛裡的小蟲和油污弄掉。' },
  sonar: { by: 'whiteDolphin', q: '我住在台灣西邊的海,長大以後變成粉紅色。', why: '中華白海豚發出很高的聲音,聽回音就能找到魚。' },
  medic: { by: 'cleanerShrimp', q: '我是紅白條紋的小蝦,會幫大魚看牙齒。', why: '清潔蝦會吃掉魚身上的寄生蟲,魚會乖乖排隊等牠清理。' },
  vacuum: { by: 'seahorse', q: '我是一種魚,頭長得像馬,站著游泳。', why: '海馬沒有牙齒,用像吸管的嘴巴,把小蝦一口吸進去。' },
  magnet: { by: 'jpLoggerhead', q: '我是紅褐色的海龜,頭特別大。', why: '赤蠵龜能感覺到地球的磁場,在大海裡也不會迷路。' },
  scare: { by: 'bfPeacock', q: '我是一種蝴蝶,翅膀上有四個大眼睛。', why: '孔雀蛺蝶翅膀上的花紋像大眼睛,突然打開會嚇到想吃牠的鳥。' },
  phero: { by: 'bfPurpleCrow', q: '我是紫色的蝴蝶,冬天和好多同伴住在山谷裡。', why: '公的紫斑蝶肚子尾端有毛刷,會散發氣味吸引母蝶。' },
  oil: { by: 'sperm', q: '我的頭又大又方,能潛到很深的海裡找大魷魚。', why: '抹香鯨的頭裡有很多像蠟的油,以前的人拿來點燈。' },
  habitat: { by: 'ladybug', q: '我紅紅的背上有七個黑點。', why: '七星瓢蟲和牠的幼蟲都愛吃蚜蟲,是農夫的好幫手。' },
  blues: { by: 'jpHumpback', q: '我是一種鯨魚,會唱很長很長的歌。', why: '公的座頭鯨會唱歌,一首歌可以唱十幾分鐘,再重複唱。' },
  rock: { by: 'jpCicada', q: '我在土裡住了好幾年,夏天才爬到樹上大聲唱歌。', why: '公蟬的肚子有會快速振動的發音器,所以叫聲那麼大。' },
  monitor: { by: 'leopardCat', q: '我像貓,耳朵後面有白點,臉上有兩條白線。', why: '石虎很少、又晚上才出來,研究人員用自動相機觀察牠們。' }
};
