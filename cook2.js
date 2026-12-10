'use strict';
/* B-3 料理改版:每步用真實手勢親手做並內部評分,完成評價分普通/好吃/完美(沒有失敗),容器依等級分 3 種豪華度,
   讚美台詞(rooms.js 的 PRAISE)接到評價上。計畫書第 20 項。畫面沿用 cook.js 的步驟動畫(ckScene),所以新增料理不用改這裡。
   切:沿虛線滑 / 攪、打、磨:畫圈 / 揉、壓、捏:力道條 / 炒:左右甩 / 煎、烤、炸:金黃時翻面或起鍋 / 加、倒、調味:倒到標線;
   煮、蒸、燉、泡、等、涼:不操作,時鐘快轉。「交給鰻做」:自動播放,成果固定普通。 */
const GEST = { chop: 'slide', mix: 'circle', blend: 'circle', grind: 'circle', knead: 'power', flatten: 'power', roll: 'power', stirfry: 'shake', roast: 'shake', fry: 'flip', grill: 'flip', bake: 'flip', deepfry: 'flip', add: 'pour', pour: 'pour', season: 'pour' };
const GRADES = ['普通', '好吃', '完美'];
const DISH_MOOD = [20, 24, 30];                                  // 吃下去的心情:完美加更多
const gradeOf = sc => sc >= .85 ? 2 : sc >= .6 ? 1 : 0;
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 1;
const ctier = () => gLv() >= 10 ? 2 : gLv() >= 5 ? 1 : 0;       // 容器豪華度:1–4 級、5–9 級、10 級以上

/* ---------- 每道料理的評價順序(先做的先吃),吃的時候 dishEat 取出;沒有紀錄的料理算普通 ---------- */
let lastDishGrade = 0;
function dishEat(name) {   // 在 S.dishes[name]-- 之前呼叫
  const q = (S.dq = S.dq || {})[name] = (S.dq || {})[name] || [], n = S.dishes[name] || 0;
  while (q.length < n) q.unshift(0);
  return (lastDishGrade = q.length ? q.shift() : 0);
}
function dishPraise(name, key) {   // 回傳鰻要說的一句;旁白那句稍後接著念
  const g = lastDishGrade, fav = key === 'a' ? /肉|魚|蛋|豆腐/.test(name) : /蛋糕|布丁|冰|甜|餅/.test(name);
  setTimeout(() => say(PRAISE.guide[g], 'guide'), 2600);
  return rand(fav ? PRAISE[key === 'a' ? 'favA' : 'favB'] : PRAISE[key][g]);
}

/* ---------- 容器 ---------- */
const CT = [{ f: '#f2efe6', s: '#8a8070', r: '#d8d2c2' }, { f: '#ffffff', s: '#2a5aa0', r: '#4b8fe8' }, { f: '#fff6d8', s: '#b8860b', r: '#ffcc33' }];
function containerKind(R) {
  const n = R.n, st = cookStepsOf(R).map(s => s.t);
  if (/便當/.test(n)) return 'bento'; if (/茶|汁|牛奶|酸梅湯|咖啡|飲|豆漿|冰沙|奶/.test(n)) return 'cup'; if (/串|烤魷魚|糖葫蘆/.test(n)) return 'skewer';
  if (/湯|粥|麵|羹/.test(n)) return 'bowl'; if (st.includes('steam')) return 'steamer'; if (st.includes('simmer')) return 'pot'; return 'plate';
}
function containerSVG(kind, tier) {   // 240×240;食物放在上面(約 60,30 起 120×120)
  const c = CT[tier], K = `stroke="${c.s}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`, gem = (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="#e5473f" stroke="${c.s}" stroke-width="3"/>`;
  const orn = (xs, y) => tier === 2 ? xs.map(x => gem(x, y)).join('') + '<text x="188" y="60" font-size="34">✨</text><text x="22" y="90" font-size="26">✨</text>' : tier === 1 ? xs.map(x => `<circle cx="${x}" cy="${y}" r="5" fill="${c.r}"/>`).join('') : '';
  switch (kind) {
    case 'bowl': return `<path d="M26 130 Q36 220 120 220 Q204 220 214 130Z" fill="${c.f}" ${K}/><ellipse cx="120" cy="130" rx="94" ry="16" fill="${c.f}" ${K}/><path d="M44 160 H196" stroke="${c.r}" stroke-width="9" opacity=".8"/>${orn([70, 120, 170], 160)}<ellipse cx="120" cy="228" rx="46" ry="8" fill="${c.r}" ${K}/>`;
    case 'cup': return `<path d="M66 110 L174 110 L158 218 Q120 228 82 218Z" fill="${c.f}" ${K}/><path d="M172 130 Q214 130 210 168 Q206 196 164 194" fill="none" ${K}/><path d="M72 150 H168" stroke="${c.r}" stroke-width="9" opacity=".8"/>${orn([92, 120, 148], 150)}`;
    case 'steamer': return `<ellipse cx="120" cy="206" rx="104" ry="20" fill="#d9b27a" ${K}/><path d="M16 150 V206 Q16 226 120 226 Q224 226 224 206 V150Z" fill="#e8c58a" ${K}/><path d="M16 150 Q120 188 224 150 Q120 118 16 150Z" fill="#f0d29c" ${K}/><path d="M40 176 V216 M80 184 V222 M120 186 V224 M160 184 V222 M200 176 V216" stroke="${c.s}" stroke-width="3" opacity=".5"/><rect x="14" y="150" width="212" height="10" fill="${c.r}" opacity=".9"/>${orn([50, 120, 190], 186)}`;
    case 'bento': return `<rect x="20" y="130" width="200" height="88" rx="16" fill="${c.f}" ${K}/><path d="M92 130 V218 M156 156 H220" stroke="${c.s}" stroke-width="4"/><rect x="20" y="130" width="200" height="14" rx="7" fill="${c.r}" ${K}/>${orn([50, 120, 190], 196)}`;
    case 'skewer': return `<path d="M24 214 L218 112" stroke="#d9b27a" stroke-width="10" stroke-linecap="round"/><path d="M24 214 L218 112" stroke="${c.s}" stroke-width="2" opacity=".5"/><ellipse cx="120" cy="206" rx="100" ry="20" fill="${c.f}" ${K}/>${orn([60, 120, 180], 208)}`;
    case 'pot': return `<path d="M30 130 Q36 214 120 214 Q204 214 210 130Z" fill="${tier === 2 ? '#b8860b' : '#8a5a3a'}" ${K}/><ellipse cx="120" cy="130" rx="90" ry="14" fill="#5a3a22" ${K}/><path d="M30 150 Q8 150 12 174 M210 150 Q232 150 228 174" fill="none" ${K}/><path d="M50 168 H190" stroke="${c.r}" stroke-width="8" opacity=".8"/>${orn([80, 120, 160], 168)}`;
    default: return `<ellipse cx="120" cy="190" rx="108" ry="32" fill="${c.f}" ${K}/><ellipse cx="120" cy="184" rx="78" ry="20" fill="none" stroke="${c.r}" stroke-width="7"/>${orn([40, 120, 200], 196)}`;
  }
}

/* ---------- 手勢 ---------- */
const GP = (e, g) => { const r = g.getBoundingClientRect(), k = r.width / 800; return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; };
const GHINT = t => `<div style="position:absolute;left:0;right:0;top:8px;text-align:center;font-size:30px;color:#6b4a2e;pointer-events:none">${zh(t)}</div>`;
const cap = (g, e) => { try { g.setPointerCapture(e.pointerId); } catch (x) { } };
const GESTS = {
  slide(g, R, s, fin) {   // 切:沿虛線從左滑到右
    const Y = x => 215 + Math.sin(x / 85) * 50; let d = ''; for (let x = 60; x <= 740; x += 10) d += (x === 60 ? 'M' : 'L') + x + ' ' + Y(x).toFixed(1);
    g.innerHTML = GHINT('沿著虛線,從左邊慢慢切到右邊') + `<svg width="800" height="380" style="position:absolute;left:0;top:0;pointer-events:none"><path d="${d}" fill="none" stroke="#c0501e" stroke-width="9" stroke-dasharray="16 14" stroke-linecap="round"/><text x="22" y="${Y(60) + 14}" font-size="40">🟢</text><text x="742" y="${Y(740) + 14}" font-size="40">🏁</text></svg><div id="kn" style="position:absolute;font-size:64px;left:-100px;top:0;pointer-events:none;transform:translate(-50%,-50%)">🔪</div>`;
    const kn = g.querySelector('#kn'); let on = false, err = [], px = 0;
    g.onpointerdown = e => { if (GP(e, g)[0] > 170) return; on = true; err = []; px = 0; cap(g, e); };
    g.onpointermove = e => { if (!on) return; const [x, y] = GP(e, g); kn.style.left = x + 'px'; kn.style.top = y + 'px'; if (x > px) { px = x; err.push(Math.abs(y - Y(x))); } if (x >= 730) { on = false; fin(Math.max(0, Math.min(1, 1.25 - mean(err) / 50))); } };
    g.onpointerup = g.onpointercancel = () => { on = false; };
  },
  circle(g, R, s, fin) {   // 攪、打、磨:在碗裡畫圈,轉三圈
    const cx = 400, cy = 215, r0 = 115;
    g.innerHTML = GHINT('用手指在碗裡畫圈圈,轉三圈') + `<svg width="800" height="380" style="position:absolute;left:0;top:0;pointer-events:none"><circle cx="${cx}" cy="${cy}" r="${r0}" fill="none" stroke="#c0501e" stroke-width="9" stroke-dasharray="16 14"/></svg><div id="sp" style="position:absolute;font-size:64px;left:-100px;top:0;pointer-events:none;transform:translate(-50%,-50%)">🥄</div><div id="cnt" style="position:absolute;left:0;right:0;bottom:10px;text-align:center;font-size:34px;pointer-events:none">0 / 3</div>`;
    const sp = g.querySelector('#sp'); let on = false, last = null, turn = 0, hit = 0, tot = 0;
    g.onpointerdown = e => { on = true; last = null; cap(g, e); };
    g.onpointermove = e => {
      if (!on) return; const [x, y] = GP(e, g), dx = x - cx, dy = y - cy, dist = Math.hypot(dx, dy), a = Math.atan2(dy, dx); sp.style.left = x + 'px'; sp.style.top = y + 'px';
      if (last != null && dist > 45 && dist < 200) { let da = a - last; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; turn += da; tot++; if (Math.abs(dist - r0) < 45) hit++; }
      last = a; g.querySelector('#cnt').textContent = Math.min(3, Math.floor(Math.abs(turn) / (2 * Math.PI))) + ' / 3';
      if (Math.abs(turn) >= 6 * Math.PI) { on = false; fin(Math.min(1, hit / Math.max(1, tot) * 1.15)); }
    };
    g.onpointerup = g.onpointercancel = () => { on = false; };
  },
  power(g, R, s, fin) {   // 揉、壓、捏:力道條,綠色區按三次
    const Z0 = .55, Z1 = .8, sc = []; let v = 0;
    g.innerHTML = GHINT('看準綠色,按下去!(要按三次)') + `<div style="position:absolute;left:100px;top:170px;width:600px;height:56px;border-radius:28px;background:#eee;border:5px solid #6b4a2e;overflow:hidden;pointer-events:none"><div style="position:absolute;left:${Z0 * 100}%;width:${(Z1 - Z0) * 100}%;top:0;bottom:0;background:#7ed96a"></div><div id="pm" style="position:absolute;top:0;bottom:0;width:12px;background:#c0501e;left:0"></div></div><div id="pt" style="position:absolute;left:0;right:0;top:250px;text-align:center;font-size:36px;pointer-events:none">👐 0 / 3</div>`;
    const t0 = performance.now(), iv = setInterval(() => { v = (1 - Math.cos((performance.now() - t0) / 1600 * 2 * Math.PI)) / 2; g.querySelector('#pm').style.left = `calc(${v * 100}% - 6px)`; }, 16);
    g.onpointerdown = () => {
      const p = Math.max(0, 1 - Math.abs(v - (Z0 + Z1) / 2) / .4); sc.push(p); SND.pop(); g.querySelector('#pt').innerHTML = '👐 ' + sc.length + ' / 3 ' + zh(p >= .85 ? '剛剛好!' : v < Z0 ? '再用力一點' : '輕一點');
      if (sc.length >= 3) { clearInterval(iv); g.onpointerdown = null; fin(mean(sc)); }
    };
    return () => clearInterval(iv);
  },
  shake(g, R, s, fin) {   // 炒:左右甩八次
    g.innerHTML = GHINT('按住左右用力甩,把菜翻起來(八次)') + `<div id="pan" style="position:absolute;font-size:96px;left:400px;top:170px;pointer-events:none;transform:translate(-50%,0)">🍳</div><div id="cnt" style="position:absolute;left:0;right:0;bottom:10px;text-align:center;font-size:34px;pointer-events:none">0 / 8</div>`;
    let on = false, ref = null, dir = 0, n = 0, t0 = 0, tm = null; const done = () => { clearTimeout(tm); on = false; g.onpointermove = null; fin(n >= 8 ? (performance.now() - t0 <= 5000 ? 1 : .85) : Math.max(.35, n / 8 * .8)); };
    g.onpointerdown = e => { on = true; ref = null; dir = 0; cap(g, e); };
    g.onpointermove = e => {
      if (!on) return; const x = GP(e, g)[0]; g.querySelector('#pan').style.left = Math.max(80, Math.min(720, x)) + 'px';
      if (ref == null) { ref = x; return; }
      const flip = nd => { dir = nd; ref = x; n++; if (n === 1) { t0 = performance.now(); tm = setTimeout(done, 7000); } g.querySelector('#cnt').textContent = Math.min(8, n) + ' / 8'; SND.pop(); if (n >= 8) done(); };
      if (dir === 0) { if (Math.abs(x - ref) > 140) flip(x > ref ? 1 : -1); } else if (dir === 1) { if (x > ref) ref = x; else if (ref - x > 140) flip(-1); } else { if (x < ref) ref = x; else if (x - ref > 140) flip(1); }
    };
    g.onpointerup = g.onpointercancel = () => { on = false; };
    return () => clearTimeout(tm);
  },
  flip(g, R, s, fin) {   // 煎、烤、炸:顏色變金黃時翻面或起鍋
    const lbl = s.t === 'fry' || s.t === 'grill' ? '🔄 翻面!' : '🥢 起鍋!', T = 5000;
    g.innerHTML = GHINT('看顏色,變成金黃色就按下去!') + `<div id="fd" style="position:absolute;left:300px;top:90px;width:200px;height:200px;border-radius:50%;border:8px solid #6b4a2e;background:#f3e3b0;pointer-events:none"></div><div style="position:absolute;left:100px;top:310px;width:600px;height:26px;border-radius:13px;background:linear-gradient(90deg,#f3e3b0 0%,#e8b84a 60%,#e8b84a 80%,#5a3a1a 100%);border:4px solid #6b4a2e;pointer-events:none"><div id="fm" style="position:absolute;top:-6px;bottom:-6px;width:10px;background:#c0501e;left:0"></div></div><div id="fb" style="position:absolute;left:300px;top:240px;width:200px;height:64px;border-radius:32px;background:#ffb028;border:5px solid #c0501e;text-align:center;line-height:54px;font-size:30px;cursor:pointer;z-index:2">${zh(lbl)}</div>`;
    const t0 = performance.now(); let t = 0, ended = false;
    const col = p => p < .6 ? `rgb(${243 - p / .6 * 11},${227 - p / .6 * 43},${176 - p / .6 * 102})` : p < .8 ? '#e8b84a' : `rgb(${232 - (p - .8) / .2 * 142},${184 - (p - .8) / .2 * 126},${74 - (p - .8) / .2 * 48})`;
    const end = p => { if (ended) return; ended = true; clearInterval(iv); fin(p); };
    const iv = setInterval(() => { t = Math.min(1, (performance.now() - t0) / T); g.querySelector('#fd').style.background = col(t); g.querySelector('#fm').style.left = `calc(${t * 100}% - 5px)`; if (t >= 1) end(.25); }, 30);
    g.querySelector('#fb').onpointerdown = e => { e.stopPropagation(); SND.pop(); end(Math.max(0, 1 - Math.abs(t - .7) / .35)); };
    return () => clearInterval(iv);
  },
  pour(g, R, s, fin) {   // 加、倒、調味:按住倒,到標線放開
    const target = .55 + Math.random() * .25, col = ingColor(Object.keys(R.need)[0]); let f = 0, on = false, ended = false;
    g.innerHTML = GHINT('按住倒進去,到紅線就放開') + `<div style="position:absolute;left:340px;top:80px;width:120px;height:260px;border:6px solid #6b4a2e;border-top:none;border-radius:0 0 28px 28px;background:rgba(255,255,255,.7);overflow:hidden;pointer-events:none"><div id="lq" style="position:absolute;left:0;right:0;bottom:0;height:0;background:${col}"></div></div><div style="position:absolute;left:320px;width:160px;top:${80 + 260 * (1 - target)}px;border-top:5px dashed #e53935;pointer-events:none"></div><div id="pr" style="position:absolute;left:380px;top:20px;font-size:60px;pointer-events:none;display:none">🫗</div>`;
    const end = p => { if (ended) return; ended = true; on = false; clearInterval(iv); g.onpointerdown = g.onpointerup = g.onpointercancel = null; fin(p); };
    const iv = setInterval(() => { if (!on) return; f = Math.min(1, f + .013); g.querySelector('#lq').style.height = f * 100 + '%'; if (f >= 1) end(.15); }, 30);
    g.onpointerdown = e => { on = true; g.querySelector('#pr').style.display = 'block'; cap(g, e); };
    g.onpointerup = g.onpointercancel = () => { const pr = g.querySelector('#pr'); if (pr) pr.style.display = 'none'; const was = on; on = false; if (was && f > .05) end(Math.max(0, 1 - Math.abs(f - target) / .3)); };
    return () => clearInterval(iv);
  }
};

/* ---------- 流程 ---------- */
const _cookAuto = cookAnim;
cookAnim = function (R, n, cb) {   // 取代 cook.js 的 cookAnim:先問自己做或交給鰻做
  const v = document.createElement('div'); v.className = 'overlay'; v.style.zIndex = 60; v.style.background = '#fff3d6';
  v.innerHTML = `<div class="title" style="top:30px;font-size:46px">${ico(R.n)} ${zh(R.n)}</div><div class="say" style="left:162px;top:150px;width:700px;box-sizing:border-box;font-size:30px;text-align:center">${zh('要怎麼做呢?')}</div>`;
  stage.appendChild(v);
  put(v, btn('✋ 自己做', 220, 330, () => { v.remove(); cookHands(R, n, cb); }, 'go'));
  put(v, btn('🐟 交給鰻做', 560, 330, () => { v.remove(); _cookAuto(R, n, () => cookResult(R, n, 0, cb)); }, ''));
};
function cookHands(R, n, cb) {
  const steps = cookStepsOf(R), fac = ckFactor(steps), scores = []; let i = 0, tm = null, stop = null, closed = false;
  const v = document.createElement('div'); v.className = 'overlay'; v.style.zIndex = 60; v.style.background = '#fff3d6';
  v.innerHTML = CKCSS + `<div class="title" id="ckh" style="top:20px;font-size:48px"></div><div id="ckchips" style="position:absolute;left:30px;top:96px;width:70px;font-size:40px;line-height:1.25">${Object.keys(R.need).map(k => `<div>${ico(k)}</div>`).join('')}</div>
    <div id="cks" style="position:absolute;left:0;top:0;width:1024px;height:640px"></div><div id="gx" style="position:absolute;left:112px;top:150px;width:800px;height:380px;border-radius:24px;background:rgba(255,248,230,.8);touch-action:none;display:none"></div>
    <div id="clk" style="position:absolute;left:800px;top:110px;font-size:110px;display:none;animation:kHand 1.2s linear infinite">🕒</div>
    <div id="ckbar" style="position:absolute;left:112px;top:566px;width:800px;height:16px;border-radius:8px;background:#f0dfae;overflow:hidden"><div id="ckfill" style="height:100%;width:0;background:#ffb028"></div></div>
    <div class="say" id="ckt" style="left:62px;top:590px;width:900px;box-sizing:border-box;text-align:center;font-size:30px;line-height:1.8;padding:2px 20px"></div>`;
  stage.appendChild(v);
  const $ = q => v.querySelector(q), gx = $('#gx');
  const clear = () => { clearTimeout(tm); if (stop) stop(); stop = null; gx.onpointerdown = gx.onpointermove = gx.onpointerup = gx.onpointercancel = null; };
  const end = grade => { if (closed) return; closed = true; clear(); stopVoice(); v.remove(); cookResult(R, n, grade, cb); };
  put(v, btn('⏩ 略過', 770, 20, () => end(0), '')).style.zIndex = 5;
  function show() {
    if (closed) return; clear(); if (i >= steps.length) return end(gradeOf(scores.length ? mean(scores) : .7));
    const s = steps[i], kind = GEST[s.t], T = 3.6;
    $('#ckh').innerHTML = zh(`第 ${i + 1} 步:${CK_NAME[s.t] || '做一做'}`);
    $('#cks').innerHTML = ckScene(s.t, R, s, kind ? Math.max(3, Math.round((CK_BASE[s.t] || 6) * fac)) : T); $('#cks').style.opacity = kind ? .35 : 1; $('#cks').style.transition = kind ? '' : `filter ${T}s linear`;
    $('#ckt').innerHTML = zh(s.x) + (s.tm ? `<br><span style="font-size:26px;color:#c0501e">⏱ ${zh(s.tm)}</span>` : '');
    $('#ckfill').style.width = (i / steps.length * 100) + '%'; gx.style.display = kind ? 'block' : 'none'; $('#clk').style.display = kind ? 'none' : 'block';
    if (kind) {
      say(s.x, 'guide');
      stop = GESTS[kind](gx, R, s, sc => { scores.push(sc); clear(); gx.innerHTML = `<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:64px;color:#c0501e">${zh(sc >= .85 ? '太棒了!' : sc >= .6 ? '不錯喔!' : '加油!')}</div>`; SND.ok(); tm = setTimeout(() => { i++; show(); }, 900); });
    } else {   // 不操作:時鐘快轉真實時間,冒煙變色,不念
      requestAnimationFrame(() => { $('#cks').style.filter = 'sepia(.55) brightness(.92)'; });
      tm = setTimeout(() => { $('#cks').style.filter = ''; i++; show(); }, T * 1000 + 300);
    }
  }
  show();
}
function cookResult(R, n, grade, cb) {
  const q = (S.dq = S.dq || {})[R.n] = (S.dq[R.n] || []), have = S.dishes[R.n] || 0;
  while (q.length < have - n) q.unshift(0); for (let k = 0; k < n; k++) q.push(grade); while (q.length > have) q.shift();
  (S.made = S.made || {})[R.n] = 1; save();
  const tier = ctier(), v = document.createElement('div'); v.className = 'overlay'; v.style.zIndex = 60; v.style.background = '#fff3d6';
  const dish = window.DISHES && DISHES[R.n] ? `<svg x="60" y="20" width="120" height="120" viewBox="0 0 64 64" style="overflow:visible">${DISHES[R.n]}</svg>` : `<text x="120" y="120" font-size="90" text-anchor="middle">${ICON[R.n] || '🍽️'}</text>`;
  v.innerHTML = CKCSS + `<div class="title" style="top:20px;font-size:48px">${zh(R.n + '做好了!')}</div>
    <svg viewBox="0 0 240 240" style="position:absolute;left:312px;top:110px;width:400px;height:400px;overflow:visible"><g style="transform-origin:50% 100%;animation:kHop .8s infinite">${containerSVG(containerKind(R), tier)}${dish}</g>${grade === 2 ? [0, 1, 2].map(k => `<text x="${30 + k * 80}" y="${40 + k % 2 * 30}" font-size="34" style="animation:kRise 1.4s infinite;animation-delay:${k * .3}s">✨</text>`).join('') : ''}</svg>
    <div class="say" style="left:312px;top:520px;width:400px;box-sizing:border-box;text-align:center;font-size:40px">${'⭐'.repeat(grade + 1)} ${zh(GRADES[grade])}</div>` + (n > 1 ? `<div class="say" style="left:312px;top:590px;width:400px;box-sizing:border-box;text-align:center;font-size:26px">${zh(moreDish(n))}</div>` : '');
  stage.appendChild(v); SND.ok();
  put(v, btn('收下', 440, 668, () => { v.remove(); cb(grade); }, 'go'));
}
