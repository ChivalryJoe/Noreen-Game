'use strict';
/* ===== 12 歲進階改版(2026-12-07):Excel 內容套用、評級、同行朋友被動技能、稀有事件、出門冒險選單、4 款新小遊戲 + 秘境線索尋寶 =====
   內容來源:xdata.js(由「景點與問答內容.xlsx」匯入)。新小遊戲:photo 生態抓拍大師、foodchain 生態食物鏈拼圖、cooking 料理節奏賽、run 秘境收集與避險;
   秘境線索尋寶 = 取代舊的計時問答(程式裡的代號仍是 quiz)。 */

/* ---------- 1. 套用 Excel 內容 ---------- */
LOCS.forEach(l => {
  const x = XLOC[l.id]; if (x) { l.blurb = x.b; if (l.baseGuide) l.baseGuide[2] = x.g; }
  const qs = (XQ[l.id] || []).map(r => ({ q: r[0], o: r.slice(1, 5), a: 0, cat: r[5] || '', exp: r[6] || '' })).filter(q => q.q && q.o.every(Boolean) && new Set(q.o).size === 4);
  if (qs.length >= 5) l.quiz = qs;
});
Object.keys(XFR).forEach(f => { const x = XFR[f]; if (!FRIENDS[f]) return; INTRO[f] = x.i; Object.assign(FRIENDS[f], { rar: x.r, trig: x.t, skill: x.s, sdesc: x.d }); });

/* 題庫整理(題目都載入以後做一次) */
{
  const ID = {}; Object.keys(FRIENDS).forEach(f => { ID[FRIENDS[f].n] = f; });
  const subj = q => ID[(/.*「([^」]+)」/.exec(q.q) || [])[1]], FQ = LOCS.flatMap(l => l.quiz).filter(q => q.cat && !/^(動物|植物)$/.test(q.cat) && subj(q));      // 問某一位朋友的題目
  const own = {}; FQ.forEach(q => { const r = q.o[q.a]; (own[r] = own[r] || new Set()).add(subj(q)); });      // 每一句正解是誰的
  const named = w => own[w].size === 1 && [...own[w]].every(f => w.slice(0, 14).includes(FRIENDS[f].n)), NAMED = Object.keys(own).filter(named);
  const kin = (w, f) => [...own[w]].some(x => x === f || (FRIENDS[x].e === FRIENDS[f].e && FRIENDS[f].e !== '🐦'));
  const CARE = /食性|天敵|保育|照護|健康|用途|植物生態|植物威脅/;
  // (1) 錯的選項套在這位朋友身上其實也對(好幾位朋友共用的句子、沒寫是誰的食性或天敵)→ 換成寫明是別種生物的句子,才不會有第二個正確答案
  FQ.forEach(q => {
    const f = subj(q), care = CARE.test(q.cat);
    q.o.forEach((w, i) => {
      if (i === q.a || !(own[w] ? own[w].size > 1 || own[w].has(f) || (care && (!named(w) || kin(w, f))) : care)) return;
      const p = NAMED.filter(x => !q.o.includes(x) && !kin(x, f) && !!FRIENDS[[...own[x]][0]].plant === !!FRIENDS[f].plant); if (p.length) q.o[i] = rand(p);
    });
  });
  // (2) 少於 8 題的景點:先借「這裡的朋友」的題目,再用 buildQuiz 補;太淺的、錯的選項其實也對的不要
  const lend = FQ.filter(q => CARE.test(q.cat)), RAW = /小麥|麵粉|稻米|糯米|甘蔗|黃豆|小魚|活魚/;      // RAW:做麵粉、糖、豆腐的原料,當「需要哪一種食材」的錯誤選項會有爭議
  LOCS.forEach(l => {
    if (l.quiz.length >= 8) return;
    const out = l.quiz = l.quiz.slice(), away = LOCS.filter(z => z !== l), cook = l.recipes.map(r => RECIPES[r] && RECIPES[r].n);
    const ok = q => new Set(q.o).size === 4 && !out.some(z => z.q === q.q || z.o[z.a] === q.o[q.a]);
    const add = q => { if (q && out.length < 8) out.push(q); };
    for (let k = 0; k < 3; k++) l.friends.forEach(f => add(lend.find(q => subj(q) === f && ok(q) && !away.some(z => (q.q + q.exp).includes(z.n)))));
    buildQuiz(l).forEach(q => { if (ok(q) && !/是動物還是植物|是哪一個景點的圖示|是在哪個景點學到的/.test(q.q) && !q.o.some((x, i) => i !== q.a && (/可以學到哪一道料理/.test(q.q) ? cook.includes(x) : /需要哪一種食材/.test(q.q) && RAW.test(x)))) add(q); });
  });
}

/* ---------- 2. 評級、最高紀錄、同行朋友 ---------- */
const ADV = { rare: null, extra: [], photoRare: false };
const PERF = { miss: 0, shield: 0, hint: 0 };
const compId = () => (!ADV.mg && S.comp && S.friends.includes(S.comp) ? S.comp : ''),   // 同行夥伴只在出門冒險生效,小遊戲頁(ADV.mg)不帶
  compSkill = () => (compId() && FRIENDS[compId()] ? FRIENDS[compId()].skill || '' : '');
function perfStart() { PERF.miss = 0; PERF.hint = 0; PERF.shield = buff('shield', 0); ADV.photoRare = false; ADV.extra = []; }
function perfMiss() {      // 失誤一次;再生護盾可以擋掉第一次。回傳 true = 真的算失誤
  if (PERF.shield > 0) { PERF.shield--; compFire(); return false; }
  PERF.miss++; return true;
}
// 評級改成透明 3 顆星(growth.js judgeStars);gbadge 收星數或舊的 { s } 紀錄
const gbadge = b => sbadge(b);
const bestOf = (loc, g) => ((S.best || {})[loc.id] || {})[g] || null;
function scoreOf(res) {      // 小遊戲結果 → 0~1 分(沒回傳分數的舊遊戲,用失誤次數算)
  let sc = res && res.sc != null ? res.sc : Math.max(0, 1 - PERF.miss * .12);
  sc *= buff('score', 1);
  return Math.max(0, Math.min(1, sc));
}
function recordBest(loc, g, J) {      // 回傳 { s, newStars, best, old }(星數紀錄在 S.best[景點][遊戲])
  const r = recordStars(S.best[loc.id] = S.best[loc.id] || {}, g, J); save(); return r;
}
/* 13 種夥伴技能的效果表(階段 3):每個技能在哪些小遊戲有效、效果多少。遊戲裡只用 buff('鍵', 預設值) 取值,不再寫技能名字。
   '*' = 所有小遊戲都有效;遊戲代號的那一格會和 '*' 合併(同一個鍵以遊戲那一格為準)。文字是夥伴泡泡和選夥伴時看到的說明。 */
const SKILL_FX = {
  再生護盾: { '*': ['擋住 1 次失誤', { shield: 1 }] },
  森林霸主: { '*': ['分數 +15%,更常拿到稀有食材', { score: 1.15, rareItem: .35 }] },
  自然共鳴: { '*': ['稀有事件更常出現,經驗和愛心變多', { rare: .2, exp: 1, love: 1 }] },
  光合豐收: { '*': ['過關多 1 份食材', { loot: 1 }], foodchain: ['標出下一張,過關多 2 份食材', { guide: 1, loot: 2 }], sokoban: ['開場就提示第一步,過關多 1 份食材', { tip: 1 }], colorzzle: ['標出一組好交換,過關多 1 份食材', { tip: 1 }] },
  機警提示: { quiz: ['每題先排除 1 個錯的選項', { grey: 1 }], sokoban: ['標出貝殼推不出來的死角', { dead: 1 }], colorzzle: ['已經種對的方塊會打勾', { mark: 1 }] },
  極速泳足: { guard: ['守護家園的英雄走路快 20%', { hspd: .2 }], bubble: ['泡泡飛得更快', { shot: 1.3 }] },
  順流衝刺: { guard: ['開場的除害獎勵多 10%', { gold0p: .1 }], sokoban: ['步數標準放寬 20%', { par: 1.2 }], bubble: ['泡泡會順流轉彎找縫隙', { snap: 1 }] },
  高空視野: { photo: ['完美瞬間加分', { win: 1.3, sbonus: 1.1 }], bubble: ['看得到完整的瞄準線', { aim: 1 }], colorzzle: ['顯示每種顏色還差幾塊', { count: 1 }] },
  國寶祝福: { quiz: ['雙倍愛心與稀有食材', { love: 2, rareItem: 1 }], colorzzle: ['雙倍愛心與稀有食材', { love: 2, rareItem: 1 }] },
  幸運夥伴: { quiz: ['30% 機會多 1 份稀有食材', { lucky: .3 }], sokoban: ['30% 機會多 1 份稀有食材', { lucky: .3 }], bubble: ['30% 機會多 1 份稀有食材', { lucky: .3 }], colorzzle: ['30% 機會多 1 份稀有食材', { lucky: .3 }] },
  靈敏節奏: { cooking: ['完美火候變寬 15%', { win: 1.15 }], bubble: ['彩珠前進變慢 15%', { slow: .85 }] },
  生態韌性: { guard: ['家多 1 顆心', { hearts: 1 }], bubble: ['洞口多 1 次保護', { hp: 1 }], sokoban: ['步數標準放寬 10%', { par: 1.1 }] },
  夜行直覺: { photo: ['動物現身更久', { dur: 1.25 }], bubble: ['隧道裡的彩珠看得見', { see: 1 }] }
};
function skillFx(f, g) {      // 這位朋友的技能在遊戲 g 的效果:{ txt, fx } 或 null(幫不上忙)
  const t = FRIENDS[f] && SKILL_FX[FRIENDS[f].skill]; if (!t) return null;
  const a = t['*'], b = t[g]; return a || b ? { txt: (b || a)[0], fx: Object.assign({}, a && a[1], b && b[1]) } : null;
}
const buff = (k, def) => { const e = ADV.g && compId() ? skillFx(compId(), ADV.g) : null; return e && e.fx[k] != null ? e.fx[k] : def; };
// 同行朋友:先選小遊戲,再從「技能對這個遊戲有幫助」的朋友裡選 1 位(也可以不帶)
const GNAME = g => (ADV_GAMES.find(x => x[0] === g) || [])[2] || '';
const anyGame = (f, g) => !(SKILL_FX[FRIENDS[f].skill] || {})[g];      // 只有「所有小遊戲都有效」的通用技能
const helps = (f, g) => !!skillFx(f, g);
function pickCompanion(g, go) {
  const start = f => { S.comp = f; save(); if (f) say(FRIENDS[f].n + '跟你一起去!'); go(); };
  const fs = [...new Set(S.friends)].filter(f => helps(f, g)).sort((a, b) => (b === S.comp) - (a === S.comp) || anyGame(a, g) - anyGame(b, g));   // 上次帶的排最前面,這個遊戲專用的排在通用的前面
  if (!fs.length) { start(''); return; }      // 沒有幫得上忙的朋友:直接出發
  const o = overlay('帶誰一起玩「' + GNAME(g) + '」?', `<div class="row" style="font-size:22px;background:#fff7d6"><div>${zh('這些朋友的技能對這個遊戲有幫助,點一位一起出發:')}</div></div>` +
    fs.map(f => `<div class="row" data-f="${f}" style="cursor:pointer;gap:12px${S.comp === f ? ';background:#ffe9a0' : ''}">${face(f, 48)}<div style="flex:1"><b>${zh(FRIENDS[f].n)}</b> ${zh(FRIENDS[f].rar === '一般' ? '' : '(' + FRIENDS[f].rar + ')')}<div style="font-size:20px">${zh('「' + FRIENDS[f].skill + '」' + skillFx(f, g).txt)}</div></div></div>`).join(''),
    () => start(''), '🚶 不帶夥伴直接出發');
  const bk = btn('↩ 返回', 0, 0, () => { o.classList.add('out'); setTimeout(() => o.remove(), 160); }, ''); o.querySelector('.pf').prepend(bk); o.querySelectorAll('.pf .btn').forEach(x => x.style.fontSize = '22px');
  o.querySelectorAll('[data-f]').forEach(r => r.onclick = () => { SND.pop(); o.remove(); start(r.dataset.f); });
}
// 同行夥伴在遊戲畫面右上角陪你(不擋操作);技能發動時跳一下、冒出加油泡泡(說明文字來自 SKILL_FX)
function compBud(sc, g) {
  const f = compId(); if (!f) return;
  const b = document.createElement('div'); b.id = 'compbud'; b.className = 'compbud';
  b.innerHTML = face(f, 50) + '<div class="cbsay"></div>'; sc.appendChild(b);
  const e = skillFx(f, g); setTimeout(() => b.isConnected && compFire(e ? '💪 ' + compSkill() + ':' + e.txt : '💪 加油!我陪你一起玩'), 1200);
}
function compFire(msg = compSkill() + '發動!' + ((skillFx(compId(), ADV.g) || {}).txt || '')) {
  const b = document.getElementById('compbud'); if (!b) { toast(msg); return; }
  b.querySelector('.cbsay').innerHTML = zh(msg); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
  clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('pop'), 2600);
}
// 稀有事件:評級夠高時,有機會讓這個景點的稀有/傳說朋友現身(直接登錄圖鑑)
function rareCheck(loc, grade, how) {
  const cand = loc.friends.filter(f => FRIENDS[f] && FRIENDS[f].rar && FRIENDS[f].rar !== '一般' && !S.friends.includes(f)); if (!cand.length) return;
  const legend = ADV.photoRare || grade === 3 || how === 'treasure', rare = ADV.photoRare || grade >= 2;      // grade = 星數:稀有朋友機率看星數
  const pool = cand.filter(f => FRIENDS[f].rar === '傳說' ? legend : rare); if (!pool.length) return;
  const p = (grade === 3 ? .5 : .3) + buff('rare', 0) + (ADV.photoRare ? .3 : 0);
  if (Math.random() < p) ADV.rare = rand(pool);
}
function rareShow(f, cb) {
  const F = FRIENDS[f]; SND.ok();
  dialog([['✨', '稀有事件', `咦?草叢裡有動靜……是${F.rar}的「${F.n}」現身了!`, null], [F.e, F.n, F.line, F.snd], [F.e, F.n, INTRO[f], null]], () => {
    S.rare[f] = Date.now();
    if (!S.friends.includes(f)) { S.friends.push(f); xpOnce('friend:' + f, XP_VAL.friend, 'friend'); Object.values(S.eels).forEach(e => e.love += 3); }
    save(); overlay('✨ 稀有事件!', `<div style="text-align:center;font-size:90px">${F.e}</div><div class="row">${zh('和' + F.rar + '的「' + F.n + '」成為朋友了!已登錄到圖鑑')}</div>`, cb, '太棒了');
  });
}

/* ---------- 3. 出門冒險選單(自由挑選小遊戲,按鈕顯示最高評級) ---------- */
const ADV_GAMES = [
  ['diff', '🔍', '找不同', '左右兩張圖,找出細微的差異'], ['quiz', '🔎', '秘境線索尋寶', '翻開 5 張線索卡,沒有倒數計時'], ['lock', '🔐', '密碼鎖', '找線索、算密碼,打開機關'],
  ['bridge', '🐝', '畫線保護', '畫線擋住虎頭蜂,保護小鰻'], ['ferry', '⛴️', '動物過河', '划船載動物過河,別讓天敵單獨在一起'], ['photo', '📸', '生態抓拍大師', '抓準動物特徵動作的瞬間拍照'],
  ['foodchain', '🌿', '生態食物鏈拼圖', '依序連起「誰吃誰」的食物鏈'], ['cooking', '🍳', '料理節奏賽', '照順序放食材、抓準火候'], ['guard', '🏡', '守護家園', '蓋塔、帶英雄,把害蟲捉起來送走'],
  ['sokoban', '🐚', '貝殼推推樂', '把貝殼推到發光的地方'], ['bubble', '🫧', '泡泡珊瑚射擊', '同色三顆泡泡連在一起就破掉'], ['colorzzle', '🌸', '彩虹花園拼圖', '交換顏色,讓整座花園開花']
];
function advMenu(loc) {
  const pl = (S.played || {})[loc.id] || [];
  // 三區:標題 / 可以上下捲的遊戲格子(4 欄)/ 底部按鈕
  const sc = screen('bg-game', `<div class="title" style="top:14px;left:20px;right:20px;white-space:nowrap;font-size:38px">${zh(loc.n + '·選一個小遊戲')}</div>
    <div id="agw" style="position:absolute;left:20px;top:92px;width:984px;height:500px"><div id="ag" class="scroll" style="height:100%;overflow-y:auto;overflow-x:hidden;display:grid;grid-template-columns:repeat(4,1fr);gap:14px;align-content:start;padding:4px 6px 30px;box-sizing:border-box"></div><div class="mhw"><div class="mh">${zh('往下還有')} ▼</div></div></div>`);
  fitTitle(sc.querySelector('.title'));
  const box = sc.querySelector('#ag');
  ADV_GAMES.forEach(([k, em, n]) => {
    const b = bestOf(loc, k), c = document.createElement('div'); c.className = 'card';
    c.style.cssText = 'position:relative;left:auto;top:auto;width:auto;height:138px;display:flex;align-items:center;gap:10px;padding:0 12px;box-sizing:border-box;text-align:left';
    c.innerHTML = `<div style="font-size:46px">${em}</div><div style="flex:1;min-width:0;font-size:22px;font-weight:700;line-height:1.15">${zh(n)}</div><div style="position:absolute;right:8px;top:6px">${b ? gbadge(b) : ''}</div>${pl.includes(k) ? '' : '<span style="position:absolute;right:10px;bottom:6px;font-size:15px;background:#ff7043;color:#fff;border-radius:8px;padding:0 6px">NEW</span>'}`;
    c.onclick = () => { SND.pop(); say(n, 'guide'); pickCompanion(k, () => runGame(loc, k)); }; box.appendChild(c);   // 先選遊戲,再選同行夥伴
  });
  moreHint(sc.querySelector('#agw'), box);
  put(sc, btn('🧭 回地圖', 20, 610, () => map(), 'go'));
  say('想玩哪一個小遊戲?', 'guide');
}

/* ---------- 4. 秘境線索尋寶(取代計時問答) ---------- */
/* 景點知識問答(E-1):開場一句固定旁白;題目與選項不再逐題念,改成每題一句「融入答案的知識句」——
   按提示會念這句並讓正確選項閃爍;答對後再念一次。 */
const QUIZ_OPEN = '翻開線索卡,答對題目,就能解開祕密喔!';
function quizKnow(q) {      // 這一題的知識句(融入答案):答案本身就是一整句知識就直接念;答案很短就補上解說(去掉「遊戲設定相連」這類後台說法)
  const ans = q.ans || q.o[q.a], qq = q.base || q.q;
  if (qq === '這是誰?') return '這是' + ans + '。' + (q.exp || '');
  if (ans.length >= 14) return ans;
  const m = /「([^」]+)」/.exec(qq);
  if (/可學料理/.test(qq) && m) return '在「' + m[1] + '」可以學到:' + ans + '。';
  const e = (q.exp || '').replace(/^完整導覽解說:各位旅客,/, '').replace(/^[^。]*景點設定相連。/, '').replace(/^景點介紹指出:/, '');
  return e.includes(ans) ? e : ans + '。' + e;
}
GAMES.quiz = (play, done, loc, Ls) => {
  const sp = Ls[0] || {}, NC = sp.n || 5, RS = loadResume();
  const mk = q => { const right = q.o[q.a], o = shuffle(q.o); return { q: q.q, o, a: o.indexOf(right), exp: q.exp || '', ans: right }; };
  const tf = q => { const ok = Math.random() < .5, opt = ok ? q.o[q.a] : rand(q.o.filter((_, k) => k !== q.a)); return { q: q.q + '答案是「' + opt + '」,對嗎?', o: ['⭕ 對', '❌ 不對'], a: ok ? 0 : 1, exp: q.exp || '', ans: q.o[q.a], base: q.q }; };      // 是非題
  const pic = () => {      // 看圖認朋友:這個景點的朋友優先
    const fs = ((loc && loc.friends) || []).filter(f => FRIENDS[f] && FRIENDS[f].e), f = fs.length ? rand(fs) : rand(Object.keys(FRIENDS).filter(x => FRIENDS[x].e)), n = FRIENDS[f].n;
    const like = x => x.e === FRIENDS[f].e || x.n.includes(n) || n.includes(x.n) || ['螢', '鯉'].some(c => n.includes(c) && x.n.includes(c));      // 太像的不當錯誤選項(貓和橘貓、螢火蟲和源氏螢)
    const o = shuffle([n, ...shuffle([...new Set(Object.values(FRIENDS).filter(x => !like(x)).map(x => x.n))]).slice(0, 3)]);
    return { q: '這是誰?', f, o, a: o.indexOf(n), exp: INTRO[f] || '', ans: n, base: '這是誰?' };
  };
  const Q = RS ? RS.Q : (() => {
    const pool = shuffle((loc || rand(LOCS)).quiz), nP = sp.pic || 0, yn = pool.filter(q => !/嗎\?$/.test(q.q)).slice(0, sp.tf || 0);      // 每個景點至少 8 題,一場不會重複;本來就問「…嗎?」的不改成是非題
    const qs = shuffle([...Array.from({ length: nP }, pic), ...yn.map(tf), ...pool.filter(q => !yn.includes(q)).slice(0, NC - nP - yn.length).map(mk)]);
    if (sp.gold) qs[rnd(0, NC - 1)].gold = 1;      // 金色卡:答對算兩張
    return qs;
  })();
  const w = i => Q[i].gold ? 2 : 1, ST = RS ? RS.ST : Q.map(() => ({ done: 0, miss: 0 })), ICO = ['🐾', '📜', '🗿', '🔬', '🎁', '🧭'], NM = ['腳印', '食譜', '石碑', '標本', '寶箱', '羅盤'];
  const sk = buff('grey', 0) > 0, CW = NC > 5 ? 150 : 170, GAP = NC > 5 ? 14 : 20, X0 = (1024 - NC * CW - (NC - 1) * GAP) / 2;      // 機警提示:每題先排除 1 個錯的選項
  if (RS) PERF.miss = ST.reduce((n, x) => n + x.miss, 0);      // 接著玩:之前的失誤也算
  function board() {
    play.innerHTML = `<div class="say" style="left:62px;top:30px;width:900px;text-align:center;font-size:30px;box-sizing:border-box">${zh('翻開 ' + NC + ' 張線索卡,答對就能解開祕密!沒有倒數計時')}</div>` +
      Q.map((q, i) => `<div class="card clue" data-i="${i}" style="left:${X0 + i * (CW + GAP)}px;top:190px;width:${CW}px;height:240px;${ST[i].done ? 'background:#d8f3dc' : q.gold ? 'background:#ffe082;border-color:#ffb300' : ''}">${q.gold ? '<div style="position:absolute;right:8px;top:6px;font-size:22px;font-weight:700;color:#e65100">×2</div>' : ''}<div class="em" style="margin-top:40px;font-size:72px">${ST[i].done ? '✅' : q.f ? '❔' : ICO[i]}</div><div style="margin-top:14px;font-size:26px;font-weight:700">${zh(q.gold ? '金色卡' : q.f ? '看圖' : NM[i])}</div></div>`).join('') +
      `<div class="say" style="left:330px;top:520px;font-size:24px;padding:0 24px">${zh('已解開 ' + ST.reduce((n, x, i) => n + (x.done ? w(i) : 0), 0) + ' / ' + Q.reduce((n, _, i) => n + w(i), 0))}</div>`;
    play.querySelectorAll('.clue').forEach(c => c.onclick = () => { if (!ST[c.dataset.i].done) ask(+c.dataset.i); });
  }
  function ask(i) {
    play.querySelectorAll(':scope > .say').forEach(e => { e.style.display = 'none'; });      // 題目面板蓋住時,底下的說明先藏起來(答對後 board() 會重畫)
    const q = Q[i], pn = document.createElement('div'); pn.className = 'qpan'; cur = { q, pn }; pn.style.cssText = 'position:absolute;left:0;top:0;width:1024px;height:676px;background:rgba(30,24,48,.82);-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px);z-index:5;display:flex;flex-direction:column'; play.appendChild(pn);
    // 題目、選項、導遊提示放在同一個捲動框,字再多也只是往下捲,不會擠出框外或疊在一起;選項是長句子就排成一欄
    const one = q.o.some(t => t.length > 14);
    pn.innerHTML = `<style>@keyframes qflash{0%,100%{box-shadow:0 0 0 0 #ffd54f}50%{box-shadow:0 0 0 12px #ffd54f;background:#fff3b0}}</style><div class="scroll" style="flex:1;min-height:0;overflow-x:hidden;scrollbar-width:none;padding:14px 62px 28px;box-sizing:border-box">${q.f ? `<div style="text-align:center;margin-bottom:8px">${face(q.f, 140)}</div>` : ''}<div class="say" style="position:static;text-align:center;font-size:25px;line-height:1.6;padding:8px 20px;white-space:normal">${zh(q.q)}</div>` +
      `<div style="display:grid;grid-template-columns:${one ? '1fr' : '1fr 1fr'};gap:${one ? '12px' : '18px 32px'};margin:${one ? '14px 20px 0' : '22px 28px 0'}">` + q.o.map((t, k) => `<button class="btn opt" data-k="${k}" style="position:static;width:auto;height:auto;min-height:${one ? 52 : 96}px;font-size:${one ? 22 : 25}px;line-height:1.55;padding:6px 18px;white-space:normal">${zh(t)}</button>`).join('') + '</div>' +
      `<div id="gh" class="say" style="position:static;margin-top:18px;font-size:23px;line-height:1.6;white-space:normal;display:none"></div></div><div class="mhw"><div class="mh">${zh('往下還有')} ▼</div></div>`;
    const box = pn.querySelector('.scroll'); moreHint(pn, box);
    const grey = () => { const bad = [...pn.querySelectorAll('.opt')].find(b => +b.dataset.k !== q.a && !b.disabled); if (bad) { bad.disabled = true; bad.style.opacity = .35; } };
    if (sk && q.o.length > 2) { grey(); compFire(); }
    pn.querySelectorAll('.opt').forEach(b => b.onclick = () => {
      if (+b.dataset.k === q.a) {
        SND.ok(); b.style.background = '#c4ecb0'; ST[i].done = 1; saveResume({ Q, ST }); pn.querySelectorAll('.opt').forEach(x => { x.disabled = true; });
        const kt = quizKnow(q), gh = pn.querySelector('#gh'); gh.style.display = 'block'; gh.style.background = '#e7f7dc'; gh.innerHTML = '✅ ' + zh(kt); vRAF(() => box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' })); say(kt, 'guide');      // 答對:重播知識句
        let gone = false; const next = () => { if (gone) return; gone = true; cur = null; pn.remove(); board(); if (ST.every(s => s.done)) finish(); };
        setTimeout(() => whenVoiceDone(() => setTimeout(next, 600)), 1300); setTimeout(next, 9000);
      }
      else { SND.soft(); if (perfMiss()) ST[i].miss++; b.classList.add('shake'); b.style.opacity = .35; b.disabled = true; setTimeout(() => b.classList.remove('shake'), 400); const gh = pn.querySelector('#gh'); gh.style.display = 'block'; gh.innerHTML = '🧭 ' + zh('導遊提示:' + (q.exp || '再想想看喔')); vRAF(() => box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' })); }
    });
  }
  function finish() {
    toast(!PERF.miss && !PERF.hint ? '全部一次就答對!太厲害了!⭐⭐⭐' : '線索全部解開了!'); ADV.treasure = true; done({ how: 'treasure' });      // 不傳 sc:星星直接看失誤次數
  }
  let cur = null;
  if (!RS) say(QUIZ_OPEN, 'guide');
  board(); window.__quiz = { Q, ST };      // 測試用
  return {
    hint() {
      if (!cur || !cur.pn.isConnected) { toast('翻開一張線索卡試試看'); return; }
      const q = cur.q, gh = cur.pn.querySelector('#gh'), kt = quizKnow(q), box = cur.pn.querySelector('.scroll');
      gh.style.display = 'block'; gh.innerHTML = '💡 ' + zh(kt); vRAF(() => box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' })); say(kt, 'guide');      // 念出融入答案的知識句,並讓正確選項閃爍
      const ok = cur.pn.querySelector('.opt[data-k="' + q.a + '"]'); if (ok && !ok.disabled) ok.style.animation = 'qflash .5s 6';
    }
  };
};

/* ---------- 5. 生態抓拍大師 ---------- */
// 每位朋友自己的動作:[畫面動法, 文字, 會不會探頭, 朋友代號]。動法:peek 從下面冒出來、fly 橫越畫面、wave 在原地動。
// 不在表裡的不上場:植物、文物、不會動的(蚵仔、淡菜、硨磲貝、藤壺、海葵、珊瑚)
const PFLY = '展開翅膀飛', PACT = {};
[
  ['fly', PFLY, 1, 'mochi lanque bulbul swallow barbet egret heron kingfisher owl gull spoonbill oriole buzzard whistlingThrush tit tern beeEater owlLanyu owlBarn egretYellow kingBird whiteeye blackbulbul dove pigeon myna drongo nightHeron mandarin kite serpentEagle cormorant woodpecker mallard jpCrane jpIbis jpFishOwl jpWoodpecker jpLongTailed jpCrow jpSeaEagle jpSwan jpHeron jpPuffin jpAlbatross jpWarbler arcticTern snowyOwl shoebill bat'],
  ['fly', PFLY, 0, 'firefly butterfly bfSwallowtail bfCabbage bfYellow bfPurpleEmperor bfBlueTiger bfPurpleCrow bfBirdwing bfLeaf bfPaperkite bfPeacock bfBlue bfGlassy bfZebra bfMonarchStyle bfGreen jpBeetle jpStagBeetle jpFirefly jpDragonfly jpCicada rhinoBeetle stagBeetle armBeetle longhorn ladybug dungBeetle scarab'],
  ['wave', '在地上走來走去', 1, 'mikado swinhoe jpPheasant bambooPartridge jpRail'],
  ['wave', '用腳刨土找食物', 1, 'chicken'], ['wave', '把尾巴展開', 1, 'turkey'], ['wave', '搖搖擺擺走路', 1, 'kingPenguin'], ['fly', '划水游過去', 1, 'duck goose moorhen otter'],
  // 蝦蟹、貝類和其他沒有脊椎的動物:會揮大螯的只有招潮蟹
  ['wave', '揮動大螯', 0, 'tide'], ['fly', '划動像槳的腳游過去', 0, 'dot'], ['wave', '背[ㄅㄟ]著殼慢慢爬', 0, 'hermit'], ['wave', '伸長腳慢慢爬', 0, 'jpKingCrab jpSnowCrab jpSpiderCrab coconutCrab'],
  ['wave', '慢慢往前爬', 0, 'horseshoeCrab isopod weevil fieldsnail conch turban abalone dogWhelk chiton nudibranch seaHare jpUrchin starfish seaCucumber brittleStar'],
  ['wave', '伸出斧足挖沙', 0, 'clam shijimi venus'], ['fly', '一開一合游過去', 0, 'scallop'], ['fly', '一縮一放游過去', 0, 'moonJelly'], ['fly', '划動泳足游過去', 0, 'krill'], ['wave', '揮動觸鬚', 0, 'cleanerShrimp'],
  ['wave', '伸展八隻腳爬行', 0, 'jpOcto'], ['wave', '發出藍藍的光', 0, 'jpSquid'], ['fly', '拍動鰭游過去', 0, 'giantSquid dumbo vampireSquid'],
  // 魚
  ['fly', '擺動魚鰭游過去', 0, 'salmon milkfish tilapia mackerel tuna marlin mullet cutlass bass carp koi clown fighter chub seabream grouper jpSeaBream jpYellowtail jpBonito jpSaury jpMasu jpSalmon jpBiwaCatfish jpMedaka jpGoldfish jpAyu blueTang butterflyfish angelfish parrotfish seahorse cleanerWrasse damselfish boxfish whaleShark sunfish hammerhead greatWhite arapaima'],
  ['fly', '張開胸鰭滑翔', 0, 'flyingFish'], ['fly', '拍動大大的胸鰭游過去', 0, 'manta'], ['fly', '扭動身體游過去', 0, 'jpEel pelicanEel'], ['wave', '用胸鰭撐著身體爬行', 1, 'mud'],
  ['wave', '把肚子鼓得圓圓的', 0, 'jpPufferfish'], ['wave', '晃動頭上發光的釣竿', 0, 'anglerfish'], ['wave', '張開長長的胸鰭', 0, 'lionfish'],
  // 兩棲、爬蟲
  ['wave', '搖動羽毛般的外鰓', 1, 'biscuit'], ['wave', '鼓起鳴囊叫', 1, 'treeFrog treeFrog2 jpTreeFrog'], ['wave', '慢慢往前爬', 1, 'salamander jpGiantSalamander jpNewt jpStoneTurtle pondTurtle boxTurtle'],
  ['fly', '划動前鰭游過去', 1, 'turtle hawksbill jpLoggerhead'], ['wave', '豎起身體、撐開脖子', 1, 'cobra'], ['wave', '吐出舌頭', 1, 'bambooViper pitViper'], ['fly', '快速爬過去', 1, 'treeLizard gecko skink'],
  // 海裡的哺乳類
  ['fly', '跳出水面', 1, 'whiteDolphin jpOrca jpHumpback'], ['fly', '跳出水面轉圈圈', 1, 'spinnerDolphin'], ['wave', '舉起尾鰭', 1, 'sperm'], ['wave', '噴出高高的水柱', 0, 'blueWhale'], ['fly', '擺動尾鰭游過去', 1, 'jpDugong'],
  ['wave', '仰躺在水面上', 1, 'jpSeaOtter'], ['wave', '用肚子往前滑', 1, 'jpSeal harborSeal'], ['wave', '用前鰭撐起身體', 1, 'seaLion'],
  // 陸上的哺乳類
  ['wave', '伸懶腰', 1, 'cat catOrange catCalico catBlack catWhite catTabby catTortie catBlue catSiamese catRagdoll catPersian catMaine catSphynx catFold catBengal catNorwegian catCow catSilver'],
  ['fly', '開心跑過去', 1, 'dogShiba dogAkita dogBulldog dogFrenchie dogGolden dogLab dogHusky dogCorgi dogDachshund dogPoodle dogChihuahua dogPomeranian dogBeagle dogTaiwan dogMaltese dogYorkie dogSchnauzer dogBorder dogGsd dogDalmatian dogSamoyed dogBichon dogPug dogShihTzu dogStBernard'],
  ['fly', '放輕腳步走過去', 1, 'leopardCat jpIriomote cloudLeopard leopard snowLeopard tiger lion'], ['peek', '用後腿站起來', 1, 'blackBear jpBlackBear jpBrownBear sunBear redPanda'],
  ['wave', '坐著吃竹子', 1, 'panda'], ['peek', '抱著樹幹往上爬', 1, 'koala'], ['fly', '走過去', 1, 'polarBear badger mongoose jpTanuki rhino pygmyHippo'], ['fly', '翹起尾巴走過去', 1, 'coati'],
  ['wave', '豎起耳朵聽', 1, 'muntjac sikaDeer sambarDeer miniDonkey'], ['wave', '點頭鞠躬', 1, 'jpDeer'], ['peek', '跳上石頭', 1, 'goat jpSerow pygmyGoat'], ['fly', '跳著跑過去', 1, 'rabbit jpHare jpAmamiRabbit'],
  ['wave', '抱著果子啃', 1, 'redSquirrel stripeSquirrel jpSquirrel'], ['fly', '沿著樹枝爬過去', 1, 'civet marten jpMarten jpDormouse'], ['fly', '跑過去', 1, 'weasel jpWeasel jpFox zebra jpMisakiHorse'], ['fly', '張開皮膜滑翔', 1, 'jpFlyingSquirrel'],
  ['wave', '用鼻子拱土', 1, 'wildBoar jpBoar'], ['wave', '用前腳挖土', 1, 'mole'], ['wave', '捲成一顆球', 1, 'pangolin hedgehog'], ['wave', '仰頭嚎叫', 1, 'wolf'],
  ['wave', '坐著吃果子', 1, 'macaque jpMacaque pigtailMacaque'], ['fly', '拉著樹枝盪過去', 1, 'orangutan'], ['wave', '拍打胸口', 1, 'gorilla'],
  ['wave', '舉起長鼻子', 1, 'asianElephant africanElephant'], ['wave', '張開大嘴', 1, 'hippo'], ['wave', '伸長舌頭吃樹葉', 1, 'giraffe okapi'], ['wave', '低頭吃草', 1, 'cowYellow cowWater cowHolstein cowJersey cowWagyu alpaca capybara']
].forEach(([k, tx, head, ids]) => ids.split(' ').forEach(f => { PACT[f] = { k, tx, head }; }));
const PMARK = { S: ['🌟', '完美'], A: ['👍', '很棒'], B: ['🙂', '差一點'], C: ['💨', '沒拍到'] };      // 拍完的評級;差一點、沒拍到和垃圾袋算失誤
GAMES.photo = (play, done, loc, Ls) => {
  const sp = Ls[0] || {}, make = SCENES[(loc && loc.scene) || 'oldst'] || SCENES.oldst, art = make(), here = (loc ? loc.friends : []).filter(f => PACT[f]), fs = here.length ? here : ['mochi'];      // 只有植物或文物的景點:請到處都有的麻雀上場
  const N = sp.N || 5, C = sp.c || 1, dur = (sp.d || 2400) * buff('dur', 1), win0 = (sp.d || 2400) * .16 * buff('win', 1), SL = C + (sp.tr ? 1 : 0);      // SL:畫面分成幾格,垃圾袋占最後一格
  play.innerHTML = `<svg viewBox="0 0 600 400" width="900" height="600" style="position:absolute;left:62px;top:0;border-radius:24px;border:6px solid #5a4a3a;background:#fffdf6">${art.regs.map((r, i) => `<g fill="${regColor(r[0], i)}" stroke="#5a4a3a" stroke-opacity=".75" stroke-width="1.4" stroke-linejoin="round">${r[1]}</g>`).join('')}<g fill="none" stroke="#5a4a3a" stroke-opacity=".8" stroke-width="1.6">${art.extra || ''}</g></svg><div id="pl" style="position:absolute;left:62px;top:0;width:900px;height:600px;overflow:hidden;border-radius:24px"></div>
    <div class="say" id="pst" style="left:62px;top:6px;max-width:900px;box-sizing:border-box;white-space:normal;font-size:22px;padding:0 20px;z-index:4"></div>`;
  const layer = play.querySelector('#pl'), st = play.querySelector('#pst'), res = []; let dead = false, streak = 0, wv = 0;
  let cap = '';      // E-1:這一隻動物的特徵動作(PACT),動作最明顯的瞬間發光
  // 誰上場:探頭關找會探頭的,飛的關找會飛的(沒有就找會橫越畫面的),都沒有就大家做自己的動作
  const cast = ({ peek: [f => PACT[f].head], fly: [f => PACT[f].tx === PFLY, f => PACT[f].k === 'fly'] }[sp.k] || []).map(t => fs.filter(t)).find(a => a.length) || fs;
  const info = () => { st.innerHTML = zh('第' + Math.max(1, wv) + '次') + ' / ' + N + '   📸 ' + res.map(g => PMARK[g][0]).join('') + (cap ? '   ' + zh(cap) : ''); };
  function wave() {      // 一次出現 C 隻動物(可能還有垃圾袋);每一隻都拍完才換下一次
    if (dead) return; if (wv >= N) return end(); wv++; info();
    let left = C; const one = () => { if (--left === 0) vTimeout(wave, 300); };
    for (let k = 0; k < C; k++) actor(rand(cast), k * 450, k, one);
    if (sp.tr && Math.random() < .75) actor(null, rnd(150, 700), C, null);
  }
  function actor(f, delay, slot, onEnd) {      // f = null 是垃圾袋:不要拍
    const trash = !f, peek = trash || (PACT[f].head && (sp.k === 'peek' || (sp.k === 'mix' && Math.random() < .4))), kind = peek ? 'peek' : PACT[f].k;
    if (!trash) { cap = FRIENDS[f].n + (peek ? '探出頭來看' : PACT[f].tx) + '的瞬間'; info(); }
    const sw = Math.floor(640 / SL), x = 100 + slot * sw + rnd(0, Math.max(10, sw - 110)), y = rnd(170, 430);
    const el = document.createElement('div'); el.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:110px;height:110px;opacity:0;touch-action:none;z-index:${trash ? 1 : 2}`;      // 動物在垃圾袋上面:疊在一起時點到的是動物
    el.innerHTML = trash ? '<div style="font-size:84px;line-height:110px;text-align:center">🛍️</div>' : face(f, 100); layer.appendChild(el);
    const peak = dur * .5; let t0 = 0, taken = false;
    const fin = g => { if (taken) return; taken = true; res.push(g); if (g === 'B' || g === 'C') perfMiss(); if (g === 'S' && buff('sbonus', 0)) compFire(); if (g === 'A' || g === 'S') streak++; else streak = 0; if (streak >= 3) ADV.photoRare = true; SND[g === 'C' ? 'soft' : 'ok'](); info(); el.style.opacity = 1; el.insertAdjacentHTML('beforeend', `<div style="position:absolute;left:10px;top:-34px;font-size:26px;font-weight:700;white-space:nowrap;color:#fff;text-shadow:0 0 6px #000,0 0 6px #000">${PMARK[g][0]}${zh(PMARK[g][1])}</div>`); setTimeout(() => { el.remove(); onEnd(); }, 800); };
    el.onpointerdown = () => {
      if (taken || !t0) return;
      if (trash) { taken = true; perfMiss(); SND.soft(); toast('那是垃圾袋,不是動物喔!'); el.remove(); return; }
      const d = Math.abs(vnow() - t0 - peak) / win0; fin(d <= .5 ? 'S' : d <= 1 ? 'A' : d <= 1.7 ? 'B' : 'C');
    };
    const tick = now => {
      if (dead || taken) return; if (!t0) t0 = now; const t = now - t0;
      if (t > dur) { if (trash) { taken = true; el.remove(); } else fin('C'); return; }
      const p = t / dur, a = !trash && Math.abs(t - peak) < win0 / 2;      // 特徵動作的瞬間:放大發光(垃圾袋不會)
      el.style.opacity = Math.min(1, Math.sin(p * Math.PI) * 2);
      if (kind === 'fly') { el.style.left = (-60 + p * 960) + 'px'; el.style.top = (y - Math.sin(p * Math.PI) * 60) + 'px'; el.style.transform = a ? 'scale(1.35) rotate(-10deg)' : 'rotate(5deg)'; }
      else if (kind === 'wave') { el.style.transform = `scale(${a ? 1.4 : 1}) rotate(${Math.sin(t / 60) * (a ? 18 : 4)}deg)`; }
      else { el.style.top = (y + (1 - Math.min(1, Math.sin(p * Math.PI) * 1.6)) * 90) + 'px'; el.style.transform = a ? 'scale(1.35)' : 'scale(1)'; }
      el.style.filter = a ? 'drop-shadow(0 0 14px #ffd54f)' : '';
      vRAF(tick);
    };
    vTimeout(() => { if (!dead) vRAF(tick); }, delay);
  }
  function end() { if (res.includes('S') && buff('sbonus', 0)) PERF.miss = Math.max(0, PERF.miss - 1); toast('拍完了!'); setTimeout(() => !dead && done({ how: 'photo' }), 600); }      // 高空視野「完美瞬間加分」:拍到完美瞬間,抵掉 1 次失誤
  vTimeout(wave, 800); info();
  say(sp.tr ? '動物發光的瞬間點牠拍照,不要拍到垃圾袋喔!' : '動物會短暫現身,看到牠做出特徵動作、發光的瞬間,趕快點牠拍照!');
  window.__photo = { get res() { return res; }, get wv() { return wv; }, layer };
  return { stop() { dead = true; }, hint() { toast('發光、變大的那一瞬間點牠,就是完美照片!'); say('發光變大的那一瞬間點牠'); } };
};

/* ---------- 6. 生態食物鏈拼圖 ---------- */
const CHAINS = [      // [棲地, 生產者, 初級消費者, 天敵/掠食者, 說明]
  ['wet', ['藻類', '🟢'], ['彈塗魚', '🐟'], ['蒼鷺', '🐦'], '彈塗魚在泥灘上刮食藻類,蒼鷺會捕食彈塗魚。'],
  ['wet', ['藻類', '🟢'], ['招潮蟹', '🦀'], ['夜鷺', '🐦'], '招潮蟹刮食泥灘表面的藻類和細小碎屑,夜鷺會捕食招潮蟹。'],
  ['sea', ['浮游植物', '🦠'], ['磷蝦', '🦐'], ['座頭鯨', '🐋'], '磷蝦吃浮游植物,座頭鯨一口吞下大量磷蝦。'],
  ['sea', ['海草', '🌿'], ['綠蠵龜', '🐢'], ['虎鯊', '🦈'], '綠蠵龜成龜主要吃海草,虎鯊是牠的天敵之一。'],
  ['sea', ['海藻', '🌱'], ['九孔', '🐚'], ['章魚', '🐙'], '九孔刮食岩石上的海藻,章魚會捕食貝類。'],
  ['sea', ['海藻', '🌱'], ['海膽', '🦔'], ['海獺', '🦦'], '海膽啃食海藻,海獺吃海膽,所以海獺能守護海藻森林。'],
  ['sea', ['浮游植物', '🦠'], ['磷蝦', '🦐'], ['藍鯨', '🐋'], '藍鯨幾乎只吃磷蝦,一口水吞進去,再把水濾掉,留下一大堆磷蝦。'],
  ['sea', ['礁岩上的藻類', '🌱'], ['刺尾鯛', '🐠'], ['石斑魚', '🐟'], '刺尾鯛啃食珊瑚礁岩上的藻類,石斑魚是珊瑚礁裡的掠食魚,會捕食小魚。'],
  ['sea', ['浮游植物', '🦠'], ['牡蠣', '🦪'], ['海星', '⭐'], '牡蠣過濾海水,吃裡面的浮游植物;海星會用腕足撐開貝殼,吃裡面的肉。'],
  ['deep', ['化學合成細菌', '🦠'], ['熱泉蝦', '🦐'], ['熱泉蟹', '🦀'], '深海熱泉附近沒有陽光,細菌靠熱泉冒出的化學物質獲得能量;熱泉蝦吃細菌,熱泉蟹會捕食小動物。'],
  ['sea', ['浮游植物', '🦠'], ['沙丁魚', '🐟'], ['鮪魚', '🐟'], '沙丁魚濾食浮游植物,鮪魚會成群追捕沙丁魚。'],
  ['forest', ['藻類', '🟢'], ['蜉蝣幼蟲', '🐛'], ['櫻花鉤吻鮭', '🐟'], '蜉蝣幼蟲在溪裡啃食藻類,溪裡的魚會吃水生昆蟲。'],
  ['forest', ['青草', '🌾'], ['台灣野兔', '🐇'], ['石虎', '🐆'], '野兔吃青草,石虎會捕食老鼠、野兔這些小動物。'],
  ['forest', ['橡實', '🌰'], ['赤腹松鼠', '🐿️'], ['黃喉貂', '🐾'], '松鼠會吃橡實等堅果,黃喉貂是會捕食松鼠的肉食動物。'],
  ['forest', ['樹葉', '🍃'], ['毛毛蟲', '🐛'], ['白頭翁', '🐦'], '毛毛蟲啃樹葉,白頭翁會捕捉昆蟲來吃。'],
  ['farm', ['稻穀', '🌾'], ['麻雀', '🐦'], ['松雀鷹', '🦅'], '麻雀吃稻穀和草籽,松雀鷹會捕食小鳥。'],
  ['farm', ['稻穀', '🌾'], ['田鼠', '🐭'], ['領角鴞', '🦉'], '田鼠吃稻穀,領角鴞夜裡捕食老鼠,是農夫的好幫手。'],
  ['pond', ['水草', '🌿'], ['田螺', '🐌'], ['鴨子', '🦆'], '田螺吃水草和藻類,鴨子會吃田螺。'],
  ['pond', ['藻類', '🟢'], ['蝌蚪', '🐸'], ['水蠆(蜻蜓幼蟲)', '🐛'], '蝌蚪吃藻類,水蠆會在水裡捕食蝌蚪。'],
  ['land', ['開花的植物', '🌸'], ['蜜蜂', '🐝'], ['蜘蛛', '🕷️'], '蜜蜂採花蜜,蜘蛛結網會捕捉飛行的昆蟲。'],
  ['land', ['青草', '🌾'], ['蚱蜢', '🦗'], ['青蛙', '🐸'], '蚱蜢吃青草,青蛙會捕食蚱蜢。']
];
const CHAINS4 = [      // 四層的食物鏈:[棲地, 生產者, 初級消費者, 次級消費者, 三級消費者, 說明]
  ['sea', ['浮游植物', '🦠'], ['橈足類', '🦐'], ['沙丁魚', '🐟'], ['鮪魚', '🐟'], '小小的橈足類吃浮游植物,沙丁魚吃橈足類,鮪魚再追捕沙丁魚。'],
  ['land', ['青草', '🌾'], ['蚱蜢', '🦗'], ['青蛙', '🐸'], ['蛇', '🐍'], '蚱蜢吃青草,青蛙吃蚱蜢,蛇會捕食青蛙。'],
  ['farm', ['稻穀', '🌾'], ['田鼠', '🐭'], ['蛇', '🐍'], ['大冠鷲', '🦅'], '田鼠吃稻穀,蛇吃田鼠,大冠鷲最愛吃蛇,所以又叫「蛇鷹」。'],
  ['forest', ['樹葉', '🍃'], ['毛毛蟲', '🐛'], ['白頭翁', '🐦'], ['鳳頭蒼鷹', '🦅'], '毛毛蟲啃樹葉,白頭翁吃毛毛蟲,鳳頭蒼鷹會捕食小鳥。'],
  ['forest', ['藻類', '🟢'], ['蜉蝣幼蟲', '🐛'], ['溪哥', '🐟'], ['翠鳥', '🐦'], '蜉蝣幼蟲吃溪裡的藻類,溪哥(小魚)吃水生昆蟲,翠鳥會潛進水裡抓小魚。'],
  ['sea', ['海藻', '🌱'], ['海膽', '🦔'], ['海獺', '🦦'], ['虎鯨', '🐋'], '海膽啃海藻,海獺吃海膽,虎鯨有時會捕食海獺。'],
  ['deep', ['浮游植物', '🦠'], ['橈足類', '🦐'], ['燈籠魚', '🐟'], ['鯊魚', '🦈'], '白天燈籠魚躲在深海,晚上游到上層吃浮游動物,牠們也是鯊魚等大魚的食物。']
];
// 誰會吃誰(從寬:有可能吃的都寫),只用來挑干擾卡:干擾卡和食物鏈裡的每一張、干擾卡彼此之間都沒有「吃與被吃」,就不會有第二個正確答案。新增食物鏈時,新的動物要補在這裡
const EATS = Object.fromEntries(`彈塗魚|藻類 浮游植物 橈足類 磷蝦 蚱蜢 招潮蟹 蜉蝣幼蟲 毛毛蟲
招潮蟹|藻類 浮游植物 海藻 海草 樹葉 水草 橈足類
磷蝦|浮游植物 藻類 橈足類
綠蠵龜|海草 海藻 藻類 礁岩上的藻類 水草 磷蝦 招潮蟹
九孔|海藻 藻類 礁岩上的藻類 海草 浮游植物
海膽|海藻 藻類 礁岩上的藻類 海草 牡蠣 九孔
刺尾鯛|礁岩上的藻類 海藻 藻類 海草 浮游植物 橈足類 磷蝦
牡蠣|浮游植物 藻類 橈足類
熱泉蝦|化學合成細菌 橈足類 浮游植物
沙丁魚|浮游植物 藻類 橈足類 磷蝦
橈足類|浮游植物 藻類 化學合成細菌
蜉蝣幼蟲|藻類 水草 樹葉
台灣野兔|青草 樹葉 開花的植物 稻穀 水草
赤腹松鼠|橡實 樹葉 開花的植物 稻穀 青草 毛毛蟲 蚱蜢
毛毛蟲|樹葉 青草 開花的植物 稻穀 水草 橡實
麻雀|稻穀 青草 開花的植物 蚱蜢 毛毛蟲 蜘蛛 蜜蜂 蜉蝣幼蟲
田鼠|稻穀 青草 橡實 樹葉 開花的植物 水草 蚱蜢 毛毛蟲 田螺 蜘蛛
田螺|水草 藻類 樹葉 浮游植物
蝌蚪|藻類 水草 浮游植物 橈足類 蜉蝣幼蟲
蜜蜂|開花的植物 稻穀 青草
蚱蜢|青草 稻穀 樹葉 開花的植物 水草
蒼鷺|彈塗魚 招潮蟹 青蛙 蛇 田鼠 溪哥 沙丁魚 櫻花鉤吻鮭 蝌蚪 水蠆(蜻蜓幼蟲) 蚱蜢 田螺 石斑魚 刺尾鯛 鴨子 麻雀 赤腹松鼠 台灣野兔 白頭翁 翠鳥 蜉蝣幼蟲
夜鷺|彈塗魚 招潮蟹 青蛙 蛇 田鼠 溪哥 沙丁魚 櫻花鉤吻鮭 蝌蚪 水蠆(蜻蜓幼蟲) 蚱蜢 田螺 石斑魚 刺尾鯛 鴨子 麻雀 白頭翁 翠鳥 蜉蝣幼蟲
座頭鯨|磷蝦 橈足類 沙丁魚 燈籠魚
藍鯨|磷蝦 橈足類 沙丁魚 燈籠魚
虎鯊|綠蠵龜 石斑魚 鮪魚 章魚 刺尾鯛 沙丁魚 座頭鯨 藍鯨 海獺 鯊魚 牡蠣 九孔 海膽 海星 燈籠魚 彈塗魚 招潮蟹 鴨子 磷蝦
鯊魚|綠蠵龜 石斑魚 鮪魚 章魚 刺尾鯛 沙丁魚 座頭鯨 藍鯨 海獺 虎鯊 牡蠣 九孔 海膽 海星 燈籠魚 彈塗魚 招潮蟹 鴨子 磷蝦 橈足類 海草 浮游植物 熱泉蟹 熱泉蝦
章魚|九孔 牡蠣 招潮蟹 熱泉蟹 熱泉蝦 海膽 海星 石斑魚 刺尾鯛 沙丁魚 彈塗魚 磷蝦 燈籠魚
海獺|海膽 九孔 牡蠣 章魚 海星 招潮蟹 刺尾鯛 沙丁魚
石斑魚|刺尾鯛 沙丁魚 章魚 招潮蟹 彈塗魚 磷蝦 燈籠魚 九孔 海膽 綠蠵龜 橈足類
海星|牡蠣 九孔 海膽 海藻 藻類 海草 礁岩上的藻類 綠蠵龜
熱泉蟹|熱泉蝦 化學合成細菌 橈足類 磷蝦
鮪魚|沙丁魚 磷蝦 燈籠魚 刺尾鯛 章魚 橈足類 石斑魚
櫻花鉤吻鮭|蜉蝣幼蟲 毛毛蟲 蚱蜢 溪哥 蝌蚪 蜘蛛 蜜蜂 水蠆(蜻蜓幼蟲) 青蛙 橈足類
溪哥|藻類 水草 浮游植物 蜉蝣幼蟲 毛毛蟲 蚱蜢 蜜蜂 蜘蛛 水蠆(蜻蜓幼蟲) 蝌蚪 田螺 橈足類
石虎|台灣野兔 田鼠 赤腹松鼠 麻雀 白頭翁 青蛙 蛇 蚱蜢 鴨子 溪哥 翠鳥 夜鷺 蒼鷺 領角鴞 松雀鷹
鳳頭蒼鷹|台灣野兔 赤腹松鼠 田鼠 麻雀 白頭翁 青蛙 蛇 蚱蜢 翠鳥 松雀鷹 領角鴞 鴨子 夜鷺
松雀鷹|麻雀 白頭翁 田鼠 青蛙 蛇 蚱蜢 赤腹松鼠 翠鳥 領角鴞 毛毛蟲
領角鴞|田鼠 麻雀 白頭翁 青蛙 蛇 蚱蜢 毛毛蟲 蜘蛛 赤腹松鼠 台灣野兔 溪哥
大冠鷲|蛇 青蛙 田鼠 赤腹松鼠 台灣野兔 蚱蜢 麻雀 白頭翁 招潮蟹 溪哥 鴨子 毛毛蟲 田螺
黃喉貂|赤腹松鼠 台灣野兔 田鼠 橡實 蜜蜂 蛇 青蛙 麻雀 白頭翁 蚱蜢 開花的植物 鳳頭蒼鷹 領角鴞 毛毛蟲 蜘蛛 溪哥
白頭翁|毛毛蟲 蚱蜢 蜜蜂 蜘蛛 開花的植物 稻穀 樹葉 青草 蜉蝣幼蟲
鴨子|田螺 水草 稻穀 青草 藻類 樹葉 開花的植物 蝌蚪 青蛙 水蠆(蜻蜓幼蟲) 蜉蝣幼蟲 蚱蜢 毛毛蟲 溪哥 海草 海藻 牡蠣 磷蝦 橈足類 浮游植物 彈塗魚 招潮蟹 橡實 蜘蛛
水蠆(蜻蜓幼蟲)|蝌蚪 蜉蝣幼蟲 溪哥 橈足類 田螺 青蛙
蜘蛛|蜜蜂 蚱蜢 毛毛蟲 蝌蚪 青蛙 水蠆(蜻蜓幼蟲) 蜉蝣幼蟲
青蛙|蚱蜢 蜜蜂 蜘蛛 毛毛蟲 蝌蚪 蜉蝣幼蟲 水蠆(蜻蜓幼蟲) 田螺 溪哥
蛇|青蛙 田鼠 麻雀 白頭翁 台灣野兔 赤腹松鼠 溪哥 蝌蚪 蚱蜢 鴨子 彈塗魚 刺尾鯛 沙丁魚 領角鴞 翠鳥 田螺 松雀鷹
翠鳥|溪哥 蝌蚪 青蛙 水蠆(蜻蜓幼蟲) 蜉蝣幼蟲 蚱蜢 彈塗魚 櫻花鉤吻鮭 招潮蟹 沙丁魚
虎鯨|海獺 座頭鯨 藍鯨 虎鯊 鯊魚 鮪魚 沙丁魚 章魚 綠蠵龜 石斑魚 燈籠魚 鴨子
燈籠魚|橈足類 磷蝦 浮游植物`.split('\n').map(l => { const [a, b] = l.trim().split('|'); return [a, b.split(' ')]; }));
const eats = (a, b) => (EATS[a] || []).includes(b);      // a 會不會吃 b
GAMES.foodchain = (play, done, loc, Ls) => {
  const sp = Ls[0] || {}, NG = sp.n || 3, LEN = sp.len || 3, DEC = sp.dec != null ? sp.dec : 3, SRC = LEN === 4 ? CHAINS4 : CHAINS;
  const tag = /深海|海溝|熱泉|海洋生物博物館|海科館|潮境/.test(loc ? loc.n : '') ? 'deep' : /海|港|灣|島|礁|岬|濱|岸/.test(loc ? loc.n : '') ? 'sea' : /濕地|紅樹|河口|沼|溪口/.test(loc ? loc.n : '') ? 'wet' : /池|湖|潭/.test(loc ? loc.n : '') ? 'pond' : /田|農|牧|茶|莊/.test(loc ? loc.n : '') ? 'farm' : /山|林|森|溪|谷|瀑|嶺|公園|杉/.test(loc ? loc.n : '') ? 'forest' : 'land';
  const names = loc ? loc.friends.map(f => FRIENDS[f] && FRIENDS[f].n) : [];
  const mine = SRC.filter(c => c[0] === tag), rest = SRC.filter(c => c[0] !== tag), pick = [];
  const rel = shuffle(SRC.filter(c => c.slice(1, LEN + 1).some(x => names.includes(x[0]))));      // 先挑有出現這個景點朋友的
  [...rel.slice(0, 1), ...shuffle(mine), ...shuffle(rest)].forEach(c => { if (pick.length < NG && !pick.includes(c)) pick.push(c); });
  const MODE = pick.map((c, i) => sp.m === 'mix' ? ['', 'rev', 'fix'][i % 3] : sp.m || '');      // rev 倒過來、fix 找錯
  const ALL = [...CHAINS, ...CHAINS4].flatMap(x => x.filter(Array.isArray)).filter((d, i, a) => a.findIndex(z => z[0] === d[0]) === i);
  const LAB = LEN === 4 ? ['🌱 生產者', '🐛 初級消費者', '🐸 次級消費者', '🦅 三級消費者'] : ['🌱 生產者', '🐛 初級消費者', '🦅 掠食者'];
  const TIP = { '': '依序點出食物鏈:被吃的在前,吃牠的在後', rev: '倒過來:從最大的掠食者開始點', fix: '有一張放錯了!先點放錯的那一格,再選對的卡片' };
  let r = 0, steps = 0, minSteps = 0, at = 0, cards = [], dead = false, phase = '', wrong = -1, slots = [];
  const guide = buff('guide', 0) > 0, glow = el => { if (el) el.style.boxShadow = '0 0 0 6px #ffd54f'; };
  function round() {
    const c = pick[r], chain = c.slice(1, LEN + 1), m = MODE[r], ord = [...Array(LEN).keys()]; if (m === 'rev') ord.reverse();
    const decoys = (n, ok = () => true) => { let out = []; for (let t = 0; t < 20 && out.length < n; t++) { out = []; shuffle(ALL).forEach(d => { if (out.length < n && ok(d[0]) && !chain.concat(out).some(y => y[0] === d[0] || eats(y[0], d[0]) || eats(d[0], y[0]))) out.push(d); }); } return out; };      // 運氣不好湊不滿就重抽
    const sw = LEN === 4 ? 190 : 260;
    play.innerHTML = `<div class="say" style="left:62px;top:20px;width:900px;text-align:center;font-size:22px;box-sizing:border-box;white-space:normal">${zh(TIP[m])}</div><div class="say" style="left:20px;top:128px;font-size:22px;padding:0 20px">${zh('第' + (r + 1) + '組') + ' / ' + NG}</div>
      <div id="slots" style="position:absolute;left:40px;top:195px;width:944px;display:flex;align-items:center;justify-content:center;gap:10px">${LAB.map((t, i) => `<div class="sl" style="width:${sw}px;height:150px;border:4px dashed #8d6e63;border-radius:20px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:20px;background:rgba(255,255,255,.6);box-sizing:border-box"><div style="text-align:center;line-height:1.5">${zh(t)}</div></div>${i < LEN - 1 ? `<div style="font-size:${LEN === 4 ? 34 : 44}px">➡️</div>` : ''}`).join('')}</div>
      <div id="cd" style="position:absolute;left:40px;top:390px;width:944px;display:flex;flex-wrap:wrap;gap:16px;justify-content:center"></div>`;
    const box = play.querySelector('#cd'); slots = [...play.querySelectorAll('.sl')];
    const fill = (k, x) => { slots[k].innerHTML = `<div style="font-size:44px">${x[1]}</div><div style="font-size:22px;text-align:center">${zh(x[0])}</div>`; slots[k].style.background = '#d8f3dc'; slots[k].style.borderStyle = 'solid'; };
    const next = () => { slots.forEach((s, k) => { if (s.style.borderStyle !== 'solid') s.style.borderColor = k === ord[at] ? '#ff9800' : '#8d6e63'; }); };
    const fin = () => { toast('🌿 ' + c[LEN + 1], 4500); say(c[LEN + 1]); setTimeout(() => { if (dead) return; r++; if (r >= NG) done({ sc: minSteps / Math.max(minSteps, steps), how: 'foodchain' }); else round(); }, 3800); };
    const bad = (el, msg) => { SND.soft(); perfMiss(); if (el) { el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 400); } toast(msg); };
    const deal = (list, onTap) => { box.innerHTML = ''; cards = list; list.forEach(cd => { const el = document.createElement('div'); el.style.cssText = g3css(210, 110, '#fff', 30); el.style.flexDirection = 'column'; el.innerHTML = `<div style="font-size:40px">${cd.x[1]}</div><div style="font-size:22px;text-align:center;line-height:1.4">${zh(cd.x[0])}</div>`; cd.el = el; el.onclick = () => { if (!cd.used) { steps++; say(cd.x[0]); onTap(cd, el); } }; box.appendChild(el); }); };
    if (m === 'fix') {      // 找錯:整條都排好了,只有一格是錯的
      minSteps += 2; phase = 'find'; wrong = rnd(0, LEN - 1);
      // 放錯的那一張如果在頭或尾,不能是「改旁邊那一格也說得通」的(例如 稻穀→○→蒼鷺,換成田鼠也對)
      const w = decoys(1, d => !ALL.some(x => wrong === 0 ? eats(x[0], d) && eats(chain[2][0], x[0]) : wrong === LEN - 1 && eats(d, x[0]) && eats(x[0], chain[LEN - 3][0])))[0];
      chain.forEach((x, k) => { fill(k, k === wrong ? w : x); slots[k].style.background = '#fff7d6'; slots[k].style.cursor = 'pointer'; });
      slots.forEach((s, k) => s.onclick = () => {
        if (phase !== 'find') return; steps++;
        if (k !== wrong) { bad(s, '這一格是對的喔,再找找看'); return; }
        SND.pop(); phase = 'pick'; s.style.background = '#ffcdd2'; toast('找到了!從下面選出正確的卡片');
        deal(shuffle([{ x: chain[wrong], i: wrong }].concat(decoys(3).map(x => ({ x, i: -1 })))), (cd, el) => {
          if (cd.i !== wrong) { bad(el, '不是這一張,想想誰吃誰'); return; }
          cd.used = 1; el.style.opacity = .3; SND.ok(); fill(wrong, cd.x); phase = ''; fin();
        });
        if (guide) glow(cards.find(x => x.i === wrong).el);
      });
      if (guide) { glow(slots[wrong]); compFire(); }
      return;
    }
    minSteps += LEN; at = 0; phase = 'chain';
    deal(shuffle(chain.map((x, i) => ({ x, i })).concat(decoys(DEC).map(x => ({ x, i: -1 })))), (cd, el) => {
      if (cd.i === ord[at]) { cd.used = 1; el.style.opacity = .3; SND.ok(); fill(cd.i, cd.x); at++; if (at === LEN) fin(); else { next(); if (guide) glow(cards.find(x => x.i === ord[at]).el); } }
      else bad(el, cd.i < 0 ? '這個不在這條食物鏈裡喔' : m === 'rev' ? '倒過來:先找吃別人的那一個' : '順序不對,想想誰被誰吃');
    });
    next(); if (guide) { glow(cards.find(x => x.i === ord[0]).el); compFire(); }
  }
  round(); say(MODE[0] ? TIP[MODE[0]] : '把食物鏈依序點出來:先找植物,再找吃植物的,最後找吃牠的!');
  window.__food = { get cards() { return cards; }, get slots() { return slots; }, get phase() { return phase; }, get wrong() { return wrong; }, get at() { return at; }, get mode() { return MODE[r]; }, get chain() { return pick[r] && pick[r].slice(1, LEN + 1); } };
  return { stop() { dead = true; }, hint() {
    if (phase === 'find') { glow(slots[wrong]); toast('發光的那一格放錯了'); return; }
    const nx = phase === 'pick' ? cards.find(x => x.i === wrong) : cards.find(x => x.i === (MODE[r] === 'rev' ? LEN - 1 - at : at)); if (nx) { glow(nx.el); toast('發光的就是下一張'); }
  } };
};

/* ---------- 7. 料理節奏賽 ---------- */
GAMES.cooking = (play, done, loc, Ls) => {
  const sp = Ls[0] || {}, ND = sp.n || 3, DEC = sp.dec != null ? sp.dec : 3, rs = (loc && loc.recipes && loc.recipes.length ? loc.recipes : Object.keys(RECIPES)).filter(r => RECIPES[r]), picks = [...Array(ND).keys()].map(i => rs[i % rs.length]);
  const win = (sp.w || .2) * buff('win', 1), spd = sp.s || 1.1;
  let r = 0, combo = 0, raf, dead = false;
  function round() {
    const id = picks[r], R = RECIPES[id], need = Object.keys(R.need); window.__cook = { r, need };      // 測試用
    const pool = shuffle([...new Set([...need, ...(loc ? loc.loot : []), ...shuffle(allLoot()).slice(0, 40)])]), tray = shuffle(need.concat(pool.filter(x => !need.includes(x)).slice(0, DEC)));
    let at = 0;
    play.innerHTML = `<div class="say" style="left:62px;top:14px;width:900px;text-align:center;font-size:${R.n.length > 7 ? 20 : R.n.length > 4 ? 23 : 30}px;box-sizing:border-box">${zh('第' + (r + 1) + '道:' + R.n)} (${r + 1}/${ND}) <span style="font-size:22px;background:#e8f6ff;border-radius:12px;padding:0 10px">${ico(R.n)} ${zh('屬於「' + (DISH_CAT[R.n] || foodCat(R.n)) + '」類')}</span></div>
      <div class="say" style="left:62px;top:96px;width:900px;font-size:22px;padding:0 20px;box-sizing:border-box;white-space:normal">${zh('照順序放進鍋子:')} ${need.map((n, i) => `<b>${i + 1}.</b> ${ico(n)}${zh(n)}`).join('  ')}</div>
      <div id="tr" style="position:absolute;left:40px;top:190px;width:944px;display:flex;flex-wrap:wrap;gap:14px;justify-content:center"></div>
      <div id="pot" style="position:absolute;left:${tray.length > 5 ? 750 : 380}px;top:370px;width:264px;text-align:center;font-size:64px">🍲</div>
      <div id="hb" style="position:absolute;left:162px;top:480px;width:700px;height:44px;border:5px solid #6b5a3a;border-radius:22px;background:#ffd7c2;overflow:hidden;display:none"><div id="gz" style="position:absolute;top:0;height:100%;background:#66bb6a"></div><div id="mk" style="position:absolute;top:-4px;width:12px;height:52px;background:#d84315;border-radius:6px"></div></div>
      <div class="say" id="cm" style="left:40px;top:560px;font-size:24px;padding:0 24px">Combo ${combo}</div>`;
    const box = play.querySelector('#tr');
    tray.forEach(n => { const el = document.createElement('div'); el.style.cssText = g3css(150, 120, '#fff0d0', 24); el.style.flexDirection = 'column'; el.innerHTML = `<div style="font-size:42px">${ico(n)}</div><div style="text-align:center">${zh(n)}</div>`;
      el.onclick = () => { if (el.dataset.u) return;
        if (n === need[at]) { combo++; SND.pop(); el.dataset.u = 1; el.style.opacity = .3; at++; play.querySelector('#cm').textContent = 'Combo ' + combo; if (at === need.length) heat(); }
        else { SND.soft(); if (perfMiss()) { combo = 0; } el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 400); toast('順序不對喔,看看上面的食譜'); play.querySelector('#cm').textContent = 'Combo ' + combo; } };
      box.appendChild(el); });
    function heat() {      // 火候條:指針左右跑,在色塊裡按下去;兩段火候 = 先在橘色(小火)按,再在紅色(大火)按;mv = 色塊會慢慢移動
      box.style.opacity = .3; box.style.pointerEvents = 'none'; const hb = play.querySelector('#hb'), mk = play.querySelector('#mk'), gz = play.querySelector('#gz'); hb.style.display = 'block';
      const ST = sp.two ? [['🔥 小火!', '#ffb74d', 4, 48], ['🔥 大火!', '#e53935', 52, 96]] : [['🔥 火候!', '#66bb6a', 15, 85]];
      let k = 0, gx = 0, lo = 0, hi = 0, gv = (Math.random() < .5 ? -1 : 1) * 16, p = 0, dirn = 1, last = vnow(), stopped = false;
      toast(sp.two ? '兩段火候:先在橘色區按「小火」,再在紅色區按「大火」' : '火候條來了!指針到綠色區域時按「火候」');
      const bt = btn(ST[0][0], 400, 596, () => {
        if (stopped) return; const pos = p * 100, ok = pos >= gx && pos <= gx + win * 100;
        if (ok) { combo++; SND.ok(); toast('完美火候!'); } else { SND.soft(); if (perfMiss()) combo = 0; toast('火候差一點點'); }
        play.querySelector('#cm').textContent = 'Combo ' + combo;
        if (++k < ST.length) { zone(); return; }
        stopped = true; vCAF(raf); bt.remove(); setTimeout(() => { if (dead) return; r++; if (r >= ND) { if (!PERF.miss && !PERF.hint) { const e = S.eels[S.active]; add(e, 'hunger', 25); add(e, 'energy', 15); picks.forEach(x => { S.mastery[x] = (S.mastery[x] || 0) + 1; }); save(); toast('三星料理!鰻吃得飽飽、體力也恢復了', 3000); } done({ how: 'cooking' }); } else round(); }, 900);
      }, 'go', 230);
      const zone = () => { [, , lo, hi] = ST[k]; hi -= win * 100; gx = rnd(Math.round(lo), Math.round(Math.max(lo, hi))); gz.style.background = ST[k][1]; gz.style.width = win * 100 + '%'; gz.style.left = gx + '%'; bt.innerHTML = zh(ST[k][0]); };
      put(play, bt); zone();
      const tick = now => {
        if (dead || stopped) return; const dt = (now - last) / 1000; last = now; p += dirn * dt * spd; if (p >= 1) { p = 1; dirn = -1; } if (p <= 0) { p = 0; dirn = 1; }
        if (sp.mv) { gx += gv * dt; if (gx < lo || gx > hi) { gv = -gv; gx = Math.max(lo, Math.min(hi, gx)); } gz.style.left = gx + '%'; }
        mk.style.left = `calc(${p * 100}% - 6px)`; raf = vRAF(tick);
      };
      raf = vRAF(tick);
    }
  }
  round(); say('照食譜的順序放食材,再抓準火候,做出三星料理!');
  return { stop() { dead = true; vCAF(raf); }, hint() { toast('先看上面的食譜,照 1、2、3 的順序點食材'); say('照食譜的順序點食材'); } };
};

/* ---------- 9. 結算:評級、最高紀錄、被動技能獎勵、稀有事件 ---------- */
function advBonus(loc, g, res) {
  // 結算順序(共用外框):評級(含分數加成)→ 技能加成 → 獎勵(reward 顯示)→ 稀有事件(只在出門冒險)
  const J = Object.assign(judgeStars(g, res), { g }), rec = recordBest(loc, g, J);
  const ex = { J, g, items: ADV.extra.slice(), love: 0, newStars: rec.newStars.length, firstClear: !rec.old };
  const rareItem = () => { const l = loc.loot.slice().sort((a, b) => (S.inv[a] || 0) - (S.inv[b] || 0)); return l[0] || rand(allLoot()); };
  if (rec.newStars.includes(3)) { ex.items.push(rareItem()); ex.outfit = true; toast('⭐ 第一次拿到 3 顆星!有額外獎勵', 2600); }
  else if (rec.best && J.s >= 2) ex.items.push(rareItem());
  for (let i = 0; i < buff('loot', 0); i++) ex.items.push(rand(loc.loot));
  if (Math.random() < buff('lucky', 0)) ex.items.push(rareItem());
  if (Math.random() < buff('rareItem', 0)) ex.items.push(rareItem());
  ex.love += buff('love', 0); ex.more = buff('exp', 0) > 0;
  rareCheck(loc, J.s, res && res.how);
  return ex;
}
