'use strict';
/* ===== 共用底座:注音、聲音、說明中暫停、舞台縮放、按鈕、視窗、提示、彩帶 =====
   從 game.js 拆出來(2026-12-27):小遊戲只要這支就畫得出畫面,不用整個養鰻主程式,可以單獨打包(tools/pack.js)。
   這裡不可以碰存檔 S、朋友、景點、料理;要用到那些的放 game.js。node tools/mod.js check 會擋。 */
/* ===== 注音 ===== */
const Zmap = {};
(function () {
  let cur = null;
  for (const ch of ZSTR) {
    const c = ch.codePointAt(0);
    if ((c >= 0x3100 && c <= 0x312f) || 'ˊˇˋ˙'.includes(ch)) { if (cur) Zmap[cur] += ch; }
    else { cur = ch; Zmap[cur] = ''; }
  }
})();
// 字[注音] 可手動指定破音字;其餘依字典自動加注音
// 國語課本排法:注音直排在字的右邊,聲調標在最後一個符號的右上方,輕聲點在注音最上面
function zyHTML(c, z) {
  const neutral = z.startsWith('˙');
  let s = z.replace('˙', ''), tone = '';
  const m = s.match(/[ˊˇˋ]$/);
  if (m) { tone = m[0]; s = s.slice(0, -1); }
  const sy = [...s];
  const col = sy.map((ch, i) => `<span class="b${sy.length === 1 ? ' one' : ''}"><span class="sy">${ch}</span>${i === sy.length - 1 && tone ? `<span class="tn">${tone}</span>` : ''}</span>`).join('');
  return `<span class="zy"><span class="c">${c}</span><span class="p${tone ? ' hasT' : ''}">${neutral ? '<span class="nd">˙</span>' : ''}${col}</span></span>`;
}
let ZY_ON = false;   // 預設不顯示注音;設定裡的「注音」可以打開(存在 S.settings.zy)
// 標點:緊鄰中文的半形標點換成全形(資料裡都是半形,顯示時才換)
const FWP = { '!': '！', ',': '，', '?': '？', ';': '；', ':': '：', '(': '（', ')': '）' };
const fwPunct = t => String(t).replace(/([\u3400-\u9fff\]」）])([!,?;:)])|([!,?;:(])(?=[\u3400-\u9fff「])/g, (m, a, p, q) => a ? a + FWP[p] : FWP[q]);
const ZCLOSE = '，。！？；：、」）』…';
function zh(t) {
  t = fwPunct(t);
  if (!ZY_ON) return plain(t);
  const ov = typeof zctx === 'function' ? zctx(t) : {}; // 上下文讀音(zhuyin3.js)
  let i = 0; const out = [];
  t.replace(/(.)\[([^\]]+)\]|(.)/gsu, (m, a, b, c) => {
    const k = i++;
    if (a) { out.push(zyHTML(a, b)); return ''; }
    // 句尾標點和前一個字綁在一起,才不會掉到下一行開頭
    if (ZCLOSE.includes(c) && out.length) { out[out.length - 1] = `<span class="pnow">${out[out.length - 1]}${c}</span>`; return ''; }
    const z = ov[k] || Zmap[c];
    out.push(z ? zyHTML(c, z) : c); return '';
  });
  return out.join('');
}
const plain = t => fwPunct(t).replace(/\[[^\]]+\]/g, '');

/* ===== 聲音 ===== */
let AC, TONE_OUT;
// 音量平衡:音效是很快變小的短音,實際聽起來比配音(響度約 0.12)小約 11 dB;全部音效放大 2 倍,再過壓縮器避免破音
const TONE_GAIN = 2;
function tone(f, d, type = 'sine', at = 0, v = .12, to) {      // to = 滑到哪個頻率
  if (MUTE) return;
  try {
    if (!AC) {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      const m = AC.createGain(), c = AC.createDynamicsCompressor(); m.gain.value = TONE_GAIN; c.threshold.value = -10; c.ratio.value = 8;
      m.connect(c); c.connect(AC.destination); TONE_OUT = m;
    }
    // 回到遊戲後音訊仍可能被暫停。自動音效也嘗試喚醒，同一串音只試一次。
    if (AC.state !== 'running' && performance.now() >= nextAudioWake) wakeAC();
    const t = AC.currentTime + at, o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(g); g.connect(TONE_OUT); o.start(t); o.stop(t + d);
  } catch (e) { }
}
// 雜音(水聲):d 秒,濾波從 f 滑到 to,a 秒內變大聲
function hiss(d, at, v, f, to, q, a) {
  if (MUTE) return; tone(1, .01, 'sine', 0, 1e-4); if (!AC) return;
  try {
    const t = AC.currentTime + at, n = Math.ceil(AC.sampleRate * d), b = AC.createBuffer(1, n, AC.sampleRate), x = b.getChannelData(0), s = AC.createBufferSource(), w = AC.createBiquadFilter(), g = AC.createGain();
    for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
    s.buffer = b; w.type = 'bandpass'; w.Q.value = q; w.frequency.setValueAtTime(f, t); w.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(1e-4, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(1e-4, t + d);
    s.connect(w); w.connect(g); g.connect(TONE_OUT); s.start(t);
  } catch (e) { }
}
// 切到別的 App 或螢幕關掉再回來,iOS 會把聲音停在 suspended / interrupted:回來時叫醒,叫不醒就等下一次碰螢幕(觸控要到 pointerup 才算使用者操作)
let nextAudioWake = 0;
const wakeAC = () => {
  if (!AC || AC.state === 'running' || document.hidden) return;
  nextAudioWake = performance.now() + 500;
  AC.resume().then(() => { nextAudioWake = 0; }).catch(() => { });
};
document.addEventListener('visibilitychange', wakeAC);
['pageshow', 'pointerdown', 'pointerup'].forEach(k => addEventListener(k, wakeAC, true));

/* ===== 小遊戲「說明中」:開場說明、按提示時,遊戲時間停住,等說明語音念完再 0.5 秒才開始 =====
   遊戲裡的計時都用 vnow()(說明中不會走)、vRAF(說明中畫面停在最後一格)、vTimeout(說明中不會到時間)。
   說明中會蓋一層透明的擋板在 #play 上,點不到遊戲;鍵盤也擋掉。字幕條上有「跳過」。 */
let MG_QUIET = false;
const FRZ = { on: false, t: 0, off: 0, gen: 0, seen: new WeakSet(), el: null };
const vnow = () => performance.now() - FRZ.off - (FRZ.on ? performance.now() - FRZ.t : 0);
const vRafMap = new Map(); let vRafN = 0;
function vRAF(cb) {      // 說明中:每個畫面迴圈只再畫一格(畫面不會空白),然後停住
  const id = ++vRafN;
  const w = () => vRafMap.set(id, requestAnimationFrame(() => {
    if (FRZ.on && FRZ.seen.has(cb)) return w();
    if (FRZ.on) FRZ.seen.add(cb);
    vRafMap.delete(id); cb(vnow());
  }));
  w(); return id;
}
function vCAF(id) { cancelAnimationFrame(vRafMap.get(id)); vRafMap.delete(id); }
function vTimeout(fn, ms) {      // 用遊戲時間算的 setTimeout;回傳的東西給 vClear
  const end = vnow() + ms, h = { id: 0 };
  const tick = () => { const left = end - vnow(); if (left > 1) h.id = setTimeout(tick, Math.max(30, left)); else fn(); };
  h.id = setTimeout(tick, Math.max(0, ms)); return h;
}
const vClear = h => h && clearTimeout(h.id);
const EXPLAIN_BUF = 500;
function explainBegin() {
  FRZ.gen++; clearTimeout(FRZ.tm); clearTimeout(FRZ.safe);
  if (FRZ.on) return;
  FRZ.on = true; FRZ.t = performance.now(); FRZ.seen = new WeakSet();
  const play = document.getElementById('play'); if (!play) return;
  const el = FRZ.el = document.createElement('div'); el.className = 'expl';
  el.innerHTML = `<div class="explcap"><span class="explt"></span><button class="btn explsk">${zh('⏭ 跳過')}</button></div>`;
  el.querySelector('.explsk').onclick = e => { e.stopPropagation(); explainSkip(); };
  play.after(el);      // 放在 #play 旁邊、蓋住同一塊:遊戲開始時會重畫 #play 的內容
}
function explainCaption(text) { if (FRZ.on && FRZ.el) { FRZ.el.classList.add('has'); FRZ.el.querySelector('.explt').innerHTML = zh(text); FRZ.est = 2500 + cleanSpeech(text).length * 380; } }
function explainEnd() {
  if (!FRZ.on) return;
  FRZ.gen++; clearTimeout(FRZ.tm); clearTimeout(FRZ.safe);
  FRZ.off += performance.now() - FRZ.t; FRZ.on = false;
  if (FRZ.el) { FRZ.el.remove(); FRZ.el = null; }
}
// 等語音念完(字幕一開始就整句顯示),再等 0.5 秒才解除;語音事件沒來(有些裝置會這樣)就依字數估時間
function explainWait() {
  if (!FRZ.on) return;
  const g = FRZ.gen;
  if (MUTE) { FRZ.tm = setTimeout(() => { if (g === FRZ.gen) explainEnd(); }, (FRZ.est ? FRZ.est - 1500 : 0) + EXPLAIN_BUF); return; }      // 關聲音:留時間看字幕
  FRZ.safe = setTimeout(() => { if (g === FRZ.gen) explainEnd(); }, (FRZ.est || 0) + EXPLAIN_BUF + 1000);
  whenVoiceDone(() => { if (g === FRZ.gen) FRZ.tm = setTimeout(() => { if (g === FRZ.gen) explainEnd(); }, EXPLAIN_BUF); });
}
function explainSkip() { stopVoice(); explainEnd(); }
// 開場、按提示都用這個:先鎖住,fn 裡念說明,念完 + 0.5 秒再開始
function explainRun(fn) { FRZ.est = 0; explainBegin(); try { return fn(); } finally { explainWait(); } }
addEventListener('keydown', e => { if (FRZ.on && !/INPUT|TEXTAREA/.test(e.target.tagName)) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
/* 真實錄音(audio/sfx/,出處在那裡的 README)。env = [[第幾秒, 音量], …],最後一點淡出;載不到或慢了 0.6 秒就改放合成音 alt */
const SFX_GET = {}, SFX_BUF = {}, SFX_ON = new Set();
const sfxLoad = k => SFX_GET[k] = SFX_GET[k] || fetch(`audio/sfx/${k}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).catch(() => { delete SFX_GET[k]; return null; });
const sfxBuf = k => SFX_BUF[k] = SFX_BUF[k] || sfxLoad(k).then(b => b ? new Promise(ok => AC.decodeAudioData(b, ok, () => ok(null))) : delete SFX_BUF[k] && null);
function sfx(k, env, alt) {
  if (MUTE) return; tone(1, .01, 'sine', 0, 1e-4); let done = !AC; if (done) return;
  const go = b => {
    if (done) return; done = true; if (MUTE) return; if (!b) return alt && alt();
    const t = AC.currentTime, s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; g.gain.setValueAtTime(env[0][1], t);
    env.forEach(([at, v]) => g.gain.linearRampToValueAtTime(v, t + at)); s.connect(g); g.connect(TONE_OUT); s.start(t); s.stop(t + env[env.length - 1][0]);
    SFX_ON.add(s); s.onended = () => SFX_ON.delete(s);
  };
  setTimeout(go, 600); sfxBuf(k).then(go);
}
const sfxStop = () => { SFX_ON.forEach(s => s.stop()); SFX_ON.clear(); };
const SND = {
  eel: () => { tone(300, .12, 'sine', 0); tone(450, .12, 'sine', .12); tone(380, .15, 'sine', .24); },
  crab: () => [0, .1, .2].forEach(a => tone(1200, .05, 'square', a, .06)),
  bird: () => [1500, 1900, 1600, 2100].forEach((f, i) => tone(f, .08, 'sine', i * .09)),
  fish: () => { tone(250, .1, 'triangle', 0); tone(200, .15, 'triangle', .1); },
  plant: () => { tone(520, .2, 'sine', 0); tone(660, .2, 'sine', .15); },
  newt: () => { tone(700, .08, 'triangle', 0); tone(900, .08, 'triangle', .1); tone(700, .12, 'triangle', .2); },
  ok: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .15, 'sine', i * .11)),
  soft: () => { tone(330, .2, 'sine'); tone(262, .25, 'sine', .15); },
  pop: () => tone(800, .07, 'sine'),
  shy: () => { tone(900, .06, 'sine', 0); tone(1250, .08, 'sine', .07); tone(1000, .09, 'sine', .15); tone(1500, .12, 'sine', .62); tone(1800, .1, 'sine', .72); },   // 縮進去「咻」,探出頭「噗啾」
  flush: () => sfx('flush', [[0, .9], [2.6, .9], [3.9, 0]], () => { hiss(1.1, 0, .11, 1300, 480, .8, .1); for (let i = 0; i < 8; i++) { const f = 270 - i * 20; tone(f, .13, 'sine', .45 + i * .15, .16, f * 1.9); } }),   // 沖馬桶:真的沖水聲;備援是咕嚕咕嚕
  bad: () => { tone(500, .15, 'triangle'); tone(420, .2, 'triangle', .12); }
};

const rand = a => a[Math.floor(Math.random() * a.length)];
/* ===== 畫面工具 ===== */
const stage = document.getElementById('stage'), vp = document.getElementById('vp');
// 視口:只用一個來源量「現在看得到的範圍」(visualViewport;沒有才用 documentElement),#vp 直接設成這個範圍
// (#vp 是 position:fixed,和 visualViewport 的 offset 一樣以版面視窗為基準)。網址列伸縮、轉向、被放大、鍵盤彈出,#vp 都剛好等於看得到的地方;
// 1024×768 舞台扣掉安全區後等比例縮放、置中放在 #vp 裡,四邊一定在框內;#vp 會裁掉多出來的部分,頁面不會比螢幕大(iPad 就不會自動縮小或捲走)
let vpKey = '';
function fit() {
  const v = window.visualViewport, de = document.documentElement;
  const W = v ? v.width : de.clientWidth, H = v ? v.height : de.clientHeight, X = v ? v.offsetLeft : 0, Y = v ? v.offsetTop : 0;
  const cs = getComputedStyle(document.getElementById('sa')), n = p => parseFloat(cs[p]) || 0;   // iPad 圓角、Home 橫條的安全區
  const l = n('paddingLeft'), t = n('paddingTop'), aw = W - l - n('paddingRight'), ah = H - t - n('paddingBottom');
  const key = [W, H, X, Y, l, t, aw, ah].join();
  if (key !== vpKey && W > 0 && H > 0) {
    vpKey = key;
    vp.style.cssText = `left:${X}px;top:${Y}px;width:${W}px;height:${H}px`;
    const s = Math.max(.05, Math.min(aw / 1024, ah / 768));
    stage.style.transform = `translate(${l + (aw - 1024 * s) / 2}px,${t + (ah - 768 * s) / 2}px) scale(${s})`;
    window.SC = s;
  }
  if (/[?&#]debug\b/.test(location.href)) vvDebug(v);
}
// 除錯:網址加 ?debug(或 #debug):舞台四邊畫紅框、四角色塊(iPad 上四個角都看得到 = 沒被切掉),上方中間顯示視窗數字與注音量測
function vvDebug(v) {
  let f = document.getElementById('vvframe'), d = document.getElementById('vvdbg');
  if (!f) {
    f = vp.appendChild(Object.assign(document.createElement('div'), { id: 'vvframe' }));
    f.style.cssText = 'position:absolute;left:0;top:0;width:1024px;height:768px;transform-origin:0 0;box-sizing:border-box;border:6px solid rgba(229,57,53,.9);pointer-events:none;z-index:99998';
    f.innerHTML = [['left:0;top:0', '#e53935'], ['right:0;top:0', '#1e88e5'], ['left:0;bottom:0', '#43a047'], ['right:0;bottom:0', '#fdd835']].map(([p, c]) => `<i style="position:absolute;${p};width:30px;height:30px;background:${c};opacity:.85"></i>`).join('');
    d = vp.appendChild(Object.assign(document.createElement('div'), { id: 'vvdbg' }));
    d.style.cssText = 'position:absolute;left:50%;top:40px;transform:translateX(-50%);z-index:99999;background:rgba(0,0,0,.78);color:#fff;font:13px/1.45 monospace;padding:4px 8px;pointer-events:none;white-space:pre;border-radius:6px';
    d.innerHTML = '<div></div><span id="vvzy" style="display:inline-block;font:20px/1.25 NoreenRound,sans-serif;background:#fff;color:#000;padding:2px 6px;border-radius:4px;white-space:nowrap">' + zyHTML('鰻', 'ㄇㄢˊ') + zyHTML('險', 'ㄒㄧㄢˇ') + zyHTML('的', '˙ㄉㄜ') + '</span><div></div>';
  }
  f.style.transform = stage.style.transform;
  const r = x => Math.round(x * 10) / 10, sr = stage.getBoundingClientRect(), z = document.getElementById('vvzy');
  // 注音量測:符號字級應該是 10px(20px 的 .33 倍比 10 小,取 10);符號、聲調、字的方框互相不能重疊
  const sy = z.querySelector('.sy'), boxes = [...z.querySelectorAll('.c,.sy,.tn,.nd')].map(e => e.getBoundingClientRect());
  let ov = 0; boxes.forEach((a, i) => boxes.slice(i + 1).forEach(b => { if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > .5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > .5) ov++; }));
  d.firstChild.textContent = `vv ${v ? `${r(v.width)}×${r(v.height)} offset ${r(v.offsetLeft)},${r(v.offsetTop)} scale ${r(v.scale)}` : '—'}\n` +
    `inner ${innerWidth}×${innerHeight} client ${document.documentElement.clientWidth}×${document.documentElement.clientHeight} scroll ${r(scrollX)},${r(scrollY)}\n` +
    `vp ${vp.style.width} ${vp.style.height} SC ${window.SC.toFixed(3)} stage ${r(sr.left)},${r(sr.top)}→${r(sr.right)},${r(sr.bottom)}\n` +
    `求解器:${typeof solverState === 'function' ? solverState() : '—'}`;
  d.lastChild.textContent = `注音字級 ${getComputedStyle(sy).fontSize}(應 10px) 重疊 ${ov}(應 0) textAdjust ${getComputedStyle(document.documentElement).webkitTextSizeAdjust || '—'}`;
}
// 視窗變化:合併到下一格量一次(數字沒變就什麼都不做)
let fitRaf = 0;
const refit = () => { cancelAnimationFrame(fitRaf); fitRaf = requestAnimationFrame(fit); };
['resize', 'pageshow', 'load', 'hashchange'].forEach(e => addEventListener(e, refit));
document.addEventListener('visibilitychange', refit);
if (window.visualViewport) { visualViewport.addEventListener('resize', refit); visualViewport.addEventListener('scroll', refit); }
// 轉向後 WebKit 的數字常常晚幾格才更新:接下來 1 秒每一格都量
addEventListener('orientationchange', () => { const t0 = performance.now(), tick = () => { fit(); if (performance.now() - t0 < 1000) requestAnimationFrame(tick); }; tick(); });
setInterval(fit, 1000);   // 安全網:沒有事件通知的變化也接得到;數字沒變就直接跳過
fit();
// 觸控捲動備援:整頁 touch-action:none,iPad 上捲動框有時滑不動;手指拖動時自己捲(原生捲動接手會送 pointercancel,就不再插手)
// shortcut: 沒有慣性滑動,覺得不順再加
{
  let d = null, swallow = 0;
  const scroller = t => { for (let e = t; e && e !== stage; e = e.parentElement) if (/auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 2) return e; return null; };
  stage.addEventListener('pointerdown', ev => { d = null; if (ev.pointerType !== 'touch' || ev.target.closest('.drag,input,textarea,select,canvas,#mapv')) return; const e = scroller(ev.target); if (e) d = { e, id: ev.pointerId, y: ev.clientY, top: e.scrollTop, on: 0 }; });
  stage.addEventListener('pointermove', ev => { if (!d || ev.pointerId !== d.id) return; const dy = (ev.clientY - d.y) / (window.SC || 1); if (Math.abs(dy) > 10) d.on = 1; if (d.on) d.e.scrollTop = d.top - dy; });
  const end = () => { if (d && d.on) swallow = Date.now() + 300; d = null; };      // 拖完放開不要當成點擊(不然會選到手指停的那一格)
  stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
  stage.addEventListener('click', ev => { if (Date.now() < swallow) { ev.stopPropagation(); ev.preventDefault(); } }, true);
}
document.addEventListener('gesturestart', e => e.preventDefault());   // iPad 雙指捏合不要放大整個頁面
let cleanup = null;
// 柔和粉彩的風景背景(天空、雲、草丘、河流、花、樹)
// 現實時間:早上、白天、傍晚、晚上,天空會跟著變
function todPhase(d = new Date()) {
  const h = d.getHours();
  return h >= 5 && h < 8 ? 'morning' : h >= 8 && h < 17 ? 'day' : h >= 17 && h < 19 ? 'dusk' : 'night';
}
function sceneSVG(cls) {
  const T = todPhase();
  const k = cls.includes('home') ? 'home' : cls.includes('start') ? 'start' : cls.includes('map') ? 'meadow' : 'sky';
  // B 扁平貼紙風:平塗 + 一致的深褐色外框(#4a3826);雲、樹、花用「先畫粗框、再蓋上顏色」只描外輪廓
  const O = '#4a3826', W = 3.5;
  const sil = (shapes, fill, sc = 1, w = W) => `<g fill="${O}" stroke="${O}" stroke-width="${(2 * w / sc).toFixed(2)}" stroke-linejoin="round">${shapes}</g><g fill="${fill}">${shapes}</g>`;
  const line = (d, fill) => `<path d="${d}" fill="${fill}" stroke="${O}" stroke-width="${W}" stroke-linejoin="round"/>`;
  const cloud = (x, y, sc, i) => `<g class="cloud c${i}"><g transform="translate(${x} ${y}) scale(${sc})">${sil('<ellipse cx="0" cy="22" rx="74" ry="26"/><circle cx="-34" cy="6" r="26"/><circle cx="12" cy="-8" r="36"/><circle cx="52" cy="12" r="24"/>', '#fff', sc)}<ellipse cx="-6" cy="-22" rx="14" ry="7" fill="#eaf6ff"/></g></g>`;
  const tree = (x, y, sc) => `<g transform="translate(${x} ${y}) scale(${sc})"><rect x="-10" y="0" width="20" height="62" rx="8" fill="#c79a66" stroke="${O}" stroke-width="${(W / sc).toFixed(2)}"/>${sil('<circle cx="0" cy="-10" r="52"/><circle cx="-24" cy="6" r="34"/><circle cx="26" cy="8" r="36"/>', '#74cc6e', sc)}<circle cx="-16" cy="-28" r="20" fill="#9be08a"/><circle cx="18" cy="-36" r="9" fill="#9be08a"/></g>`;
  const flowers = [[70, 660, '#fff'], [190, 712, '#ffb3c7'], [330, 645, '#ffe27a'], [470, 724, '#fff'], [620, 660, '#ffb3c7'], [760, 708, '#ffe27a'], [880, 652, '#fff'], [960, 716, '#ffb3c7'], [540, 694, '#ffe27a'], [120, 604, '#ffe27a'], [900, 612, '#fff']]
    .map(([x, y, c]) => `<g transform="translate(${x} ${y})">${sil('<circle cx="0" cy="-6" r="6"/><circle cx="6" cy="0" r="6"/><circle cx="0" cy="6" r="6"/><circle cx="-6" cy="0" r="6"/>', c, 1, 2)}<circle r="4" fill="#ffb02e" stroke="${O}" stroke-width="1.5"/></g>`).join('');
  const SK = { morning: ['#ffc9a8', '#fff1d6'], day: ['#8fd8ff', '#e9f9ff'], dusk: ['#ff9e7a', '#ffe3b8'], night: ['#1f2a5c', '#4b5c9c'] }[T];
  const twinkle = (x, y, r) => `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z" fill="#fff6c2"/>`;
  const orb = T === 'night'
    ? `<circle cx="944" cy="156" r="58" fill="#fff8d6" opacity=".18"/><path d="M936.5 120.2 A40 40 0 1 0 977.3 174.5 A34 34 0 1 1 936.5 120.2Z" fill="#fff3b8" stroke="${O}" stroke-width="${W}" stroke-linejoin="round"/>` + [[120, 70, 8], [300, 130, 5], [520, 50, 7], [700, 110, 5], [820, 40, 6], [60, 190, 5], [420, 200, 6], [620, 190, 4]].map(([x, y, r]) => twinkle(x, y, r)).join('')
    : T === 'day' ? `<circle cx="960" cy="200" r="64" fill="#fff6c2" opacity=".7"/><circle cx="960" cy="200" r="40" fill="#ffe27a" stroke="${O}" stroke-width="${W}"/><ellipse cx="946" cy="186" rx="10" ry="7" fill="#fff6c2"/>`
    : `<circle cx="900" cy="330" r="70" fill="#fff0c0" opacity=".6"/><circle cx="900" cy="330" r="44" fill="${T === 'dusk' ? '#ff8a5c' : '#ffd27a'}" stroke="${O}" stroke-width="${W}"/>`;
  const sky = `<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${SK[0]}"/><stop offset="1" stop-color="${SK[1]}"/></linearGradient></defs><rect width="1024" height="768" fill="url(#sk)"/>${orb}`;
  const clouds = cloud(140, 100, 1, 0) + cloud(600, 70, .8, 1) + cloud(820, 200, .6, 2);
  const hills = line('M-10 400 Q160 320 330 385 T660 370 T1034 385 V780 H-10Z', '#cdeeb0') + line('M-10 450 Q220 380 440 440 T820 425 T1034 450 V780 H-10Z', '#b4e394');
  let body;
  if (k === 'home' || k === 'start') {
    const waves = [[120, 500], [380, 540], [640, 505], [860, 545]].map(([x, y]) => `<path class="wave" d="M${x} ${y} q20 -12 40 0 t40 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>`).join('');
    const bubs = [[170, 560, 0], [330, 590, 1.4], [520, 548, 2.6], [700, 575, .8], [880, 555, 3.4]].map(([x, y, d]) => `<circle cx="${x}" cy="${y}" r="${6 + d % 3 * 2}" style="animation-delay:${d}s"/>`).join('');
    body = hills + line('M-10 470 Q256 450 512 468 T1034 462 V620 H-10Z', '#7fd3e6') + waves + `<g class="bub">${bubs}</g>`
      + line('M-10 590 Q256 555 512 582 T1034 572 V780 H-10Z', '#9dd97c') + line('M-10 640 Q300 612 600 636 T1034 628 V780 H-10Z', '#8fd070') + flowers + tree(90, 400, .9) + tree(950, 395, .8);
  } else if (k === 'meadow') {
    body = hills + line('M-10 330 Q300 290 620 322 T1034 310 V780 H-10Z', '#a6dd84') + line('M-10 560 Q300 520 620 552 T1034 540 V780 H-10Z', '#98d578') + flowers + tree(70, 300, .8) + tree(960, 290, .7);
  } else {
    body = line('M-10 560 Q200 500 420 548 T820 530 T1034 556 V780 H-10Z', '#cdeeb0') + line('M-10 640 Q300 590 640 630 T1034 620 V780 H-10Z', '#b4e394');
  }
  const tint = T === 'night' ? '<rect width="1024" height="768" fill="#1a2250" opacity=".30"/>' : T === 'dusk' ? '<rect width="1024" height="768" fill="#ff8a5c" opacity=".10"/>' : '';
  return `<svg class="scene" viewBox="0 0 1024 768">${sky}${T === 'night' ? '' : clouds}${body}${tint}</svg>`;
}
// 標題一行放不下就縮字,最小 20px;縮到最小還放不下就換成兩行(元素要 white-space:nowrap)
// iPad Retina:canvas 的解析度 = 邏輯大小 × 裝置像素比 × 舞台縮放(最多 3 倍),畫圖時照舊用 W×H 的座標
// iPad WebKit:fillStyle 是漸層時,表情符號會被塗成漸層剪影(和背景同色、看不見);畫字前先換成純色
{ const ft = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (...a) { const s = this.fillStyle; if (typeof s === 'string') return ft.apply(this, a); this.fillStyle = '#000'; try { return ft.apply(this, a); } finally { this.fillStyle = s; } }; }
function hidpi(cv, W, H) {
  const k = Math.min(3, Math.max(1, (window.devicePixelRatio || 1) * (window.SC || 1)));
  cv.width = Math.round(W * k); cv.height = Math.round(H * k); cv.style.width = W + 'px'; cv.style.height = H + 'px';
  const g = cv.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); return g;
}
function fitTitle(el, min = 20) {
  requestAnimationFrame(() => {
    let f = parseFloat(getComputedStyle(el).fontSize); while (f > min && el.scrollWidth > el.clientWidth) el.style.fontSize = (f -= 2) + 'px';
    if (el.scrollWidth > el.clientWidth) { el.style.whiteSpace = 'normal'; el.style.lineHeight = '1.35'; }
  });
  return el;
}
// 標題放在畫面正中央:左右各讓出頂端按鈕(和同行夥伴)佔掉比較寬的那一邊,放不下就縮字
function midTitle(t) {
  requestAnimationFrame(() => {
    let m = 0; t.parentElement.querySelectorAll(':scope>.btn,:scope>.compbud,:scope>.tbar').forEach(b => { if (b.offsetTop > 40 || !b.offsetWidth) return; const l = b.offsetLeft; m = Math.max(m, l < 512 ? l + b.offsetWidth : 1024 - l); });
    t.style.maxWidth = 1024 - 2 * (m + 8) + 'px'; fitTitle(t);
  });
  return t;
}
// bg:照片背景(img/ 底下的路徑)。有照片就不先畫程式畫的場景,直接放照片,換畫面時才不會先閃出舊背景;照片載不到再換回程式畫的
function screen(cls, html, bg) {
  if (cleanup) { try { cleanup(); } catch (e) { } cleanup = null; }
  explainEnd();      // 說明到一半離開:解除鎖定
  stage.className = 'plush';
  stage.innerHTML = `<div class="scr ${cls}">${bg ? `<img class="bgimg" src="img/${bg}" alt="" draggable="false" decoding="sync" onerror="bgFail(this)">` : sceneSVG(cls)}${html}</div>`;
  return stage.firstChild;
}
function bgFail(im) { const s = im.parentNode; if (s) im.outerHTML = sceneSVG(s.className); }
// 按鈕開頭的表情符號換成 B 風格圖示(img/ui/*.svg);沒有對應圖示的照舊顯示表情符號
const UI_ICON = { '🍙': 'rice', '😴': 'moon', '🎈': 'ball', '🍳': 'pan', '👕': 'shirt', '⭐': 'star', '🏡': 'home', '🏘': 'town', '🫧': 'bubble', '📖': 'book', '🎮': 'games', '🧭': 'compass', '⚙': 'gear', '✨': 'magic', '🏠': 'home', '💡': 'hint', '🔒': 'lock', '🗺': 'map', '❤': 'heart', '🔊': 'sound', '🎁': 'chest', '💪': 'energy', '😊': 'heart',
  '💧': 'water', '▶': 'play', '🔁': 'retry', '🔄': 'retry', '↺': 'retry', '✏': 'edit', '✅': 'done', '⏩': 'skip', '❓': 'help', '🔓': 'unlock', '🗑': 'trash',
  '⬇': 'save', '⬆': 'load', '📋': 'list', '🌏': 'globe', '🏝': 'taiwan', '🗾': 'japan', '🏷': 'tag', '↩': 'back',
  '🧑‍🤝‍🧑': 'friends', '⚡': 'bolt', '🐝': 'bee', '♻': 'restore', '🌱': 'farm', '🐄': 'ranch', '🏭': 'factory' };
const uiImg = (k, cls = 'bi') => `<img class="${cls}" src="img/ui/${k}.svg" alt="" draggable="false">`;
function iconLabel(label) {
  const solo = UI_ICON[String(label).replace(/\uFE0F/g, '').trim()];
  if (solo) return uiImg(solo, 'bi solo');   // 只有圖示、沒有字的按鈕(像小遊戲左上角的 🏠)
  const m = /^(\S+)\s+([^]+)$/u.exec(String(label)), k = m && UI_ICON[m[1].replace(/\uFE0F/g, '')];
  return k ? uiImg(k) + zh(m[2]) : zh(label);
}
function btn(label, x, y, fn, cls = '', w) {
  const b = document.createElement('button');
  b.className = 'btn ' + cls; b.innerHTML = iconLabel(label);
  b.style.left = x + 'px'; b.style.top = y + 'px'; if (w) b.style.width = w + 'px';
  // 只念文字:表情符號、箭頭不念(由 say 內部清掉)
  b.onpointerdown = () => SND.pop();   // 一按下去就有聲音,手感比較紮實
  b.onclick = e => { if (/[一-鿿A-Za-z0-9]/.test(cleanSpeech(label))) say(label); fn(e); };
  return b;
}
function put(parent, el) {
  parent.appendChild(el);
  // 加了注音後按鈕會變寬,右邊超出舞台時往左推回來,不被切掉
  if (el.classList && el.classList.contains('btn')) requestAnimationFrame(() => {
    const r = el.offsetLeft + el.offsetWidth;
    if (el.isConnected && r > 1016 && el.offsetWidth) el.style.left = Math.max(0, 1016 - el.offsetWidth) + 'px';
  });
  return el;
}
// 回上一頁:每一頁都叫「返回」、放右上角(和設定鈕一樣貼齊右邊,注音變寬也不超出)
function backBtn(sc, fn) { const b = put(sc, btn('↩ 返回', 0, 14, fn, 'go bk')); b.style.left = 'auto'; b.style.right = '14px'; b.style.zIndex = 6; return b; }
function overlay(title, bodyHtml, onClose, closeLabel = '關閉') {
  stage.querySelectorAll('.toast').forEach(t => t.remove());
  const o = document.createElement('div'); o.className = 'overlay';
  // 三區骨架:標題 / .pb 唯一會捲動的內容區 / .pf 底部按鈕列(其他按鈕用 o.querySelector('.pf').prepend 放進去)
  o.innerHTML = `<div class="panel"><h2>${zh(title)}</h2><div class="pb">${bodyHtml}</div><div class="mhw"><div class="mh">${zh('往下還有')} ▼</div></div><div class="pf"></div></div>`;
  stage.appendChild(o); o.classList.add('fresh'); setTimeout(() => o.classList.remove('fresh'), 400);
  const c = btn(closeLabel, 0, 0, () => { o.classList.add('out'); setTimeout(() => o.remove(), 160); onClose && onClose(); }, 'go');
  o.querySelector('.pf').appendChild(c);
  const pn = o.querySelector('.panel'), pb = o.querySelector('.pb'), h2 = pn.querySelector('h2');
  rowText(pb); new MutationObserver(() => rowText(pb)).observe(pb, { childList: true, subtree: true });   // 之後才放進來的白底長條也要處理
  moreHint(pn, pb);
  requestAnimationFrame(() => { for (let f = 36; f > 20 && h2.scrollWidth > pb.clientWidth; f -= 2) h2.style.fontSize = f - 2 + 'px'; });   // 標題太長就縮字,最小 20px
  return o;
}
// 白底長條 .row 是 flex:直接放在裡面的注音字,每個字各自變成一格,不會換行,字多就被右邊切掉。
// 把連續的字(文字、注音字、沒有自己樣式的 span/b/small)包成一段 .rt,裡面才能正常換行;有自己樣式的元素(按鈕、輸入框、靠右的數字)不動
const RT_TAG = /^(EM-I|SPAN|B|SMALL|I|EM|STRONG|BR)$/;
function rowText(root) {
  root.querySelectorAll('.row').forEach(r => {
    if (r.matches('.bkh,.bkr,.bkt')) return;      // 銀行的表格列是分欄的,不能合併
    let run = [];
    const flush = () => {
      if (run.some(n => n.nodeType === 1 || n.textContent.trim())) { const w = document.createElement('span'); w.className = 'rt'; r.insertBefore(w, run[0]); run.forEach(n => w.appendChild(n)); }
      run = [];
    };
    [...r.childNodes].forEach(n => (n.nodeType === 3 || (n.nodeType === 1 && RT_TAG.test(n.tagName) && (n.matches('.zy,.pnow,em-i') || (!n.className && !n.getAttribute('style'))))) ? run.push(n) : flush());
    flush();
  });
}
// 捲動框下面還有內容時,wrap 加上 .more,顯示「往下還有 ▼」(wrap 裡 pb 的後面要放 .mhw>.mh)
function moreHint(wrap, pb) {
  const more = () => wrap.classList.toggle('more', pb.scrollHeight - pb.scrollTop - pb.clientHeight > 6);
  pb.addEventListener('scroll', more); new MutationObserver(() => requestAnimationFrame(more)).observe(pb, { childList: true, subtree: true });
  requestAnimationFrame(more);
}
/* 點擊回饋:果凍擠壓回彈 + 浮動小粒子(composite:add 會疊在原本的位置變形上,不會把東西移位) */
const FX_SEL = '.card,.toy,.chip,.portrait,.pin:not(.cluster),[data-fx]';
let fxT = 0;
// 特效用的小貼紙(B 風格,img/ui/*.svg);沒有對應圖的(例如 +1)照舊顯示文字
const FX_ICON = { '💗': 'pinkheart', '💖': 'pinkheart', '💕': 'pinkheart', '⭐': 'star', '🫧': 'bubble', '✨': 'sparkle', '🌸': 'blossom', '🎉': 'popper', '🎊': 'popper', '🏆': 'trophy' };
const fxHTML = ch => FX_ICON[ch] ? uiImg(FX_ICON[ch], 'fxi') : ch;
const fxStars = s => [...String(s)].map(c => c === '☆' ? uiImg('star', 'fxi dim') : fxHTML(c)).join('');   // ⭐⭐☆ → 兩顆亮的、一顆灰的
function burst(x, y, set = ['💗', '⭐', '🫧', '✨', '+1']) {
  for (let i = 0; i < 4; i++) {
    const f = document.createElement('div'); f.className = 'fx'; f.innerHTML = fxHTML(set[Math.floor(Math.random() * set.length)]);
    f.style.left = x - 14 + 'px'; f.style.top = y - 14 + 'px'; stage.appendChild(f);
    const dx = (i - 1.5) * 26 + (Math.random() * 14 - 7), dy = -(60 + Math.random() * 40);
    const an = f.animate([{ transform: 'translate(0,0) scale(.6)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(1.2)`, opacity: 0 }], { duration: 800 + Math.random() * 300, easing: 'ease-out' });
    an.onfinish = () => f.remove();
  }
}
stage.addEventListener('pointerdown', e => {
  const t = e.target.closest && e.target.closest(FX_SEL); if (!t) return;
  try { t.animate([{ transform: 'scale(1,1)' }, { transform: 'scale(1.16,.84)', offset: .25 }, { transform: 'scale(.92,1.1)', offset: .55 }, { transform: 'scale(1.03,.98)', offset: .8 }, { transform: 'scale(1,1)' }], { duration: 420, easing: 'ease-out', composite: 'add' }); } catch (x) { }
  const now = performance.now(); if (now - fxT < 150) return; fxT = now;
  const r = stage.getBoundingClientRect(); burst((e.clientX - r.left) / SC, (e.clientY - r.top) / SC);
});
function toast(msg, ms = 1800) {
  const t = document.createElement('div'); t.className = 'say toast';
  t.style.cssText = 'left:200px;top:92px;width:620px;z-index:30;text-align:center;pointer-events:none';      // 提示框不擋手指與標題列(畫圖時手指經過也不會被打斷)
  t.innerHTML = zh(msg); stage.appendChild(t); setTimeout(() => t.remove(), ms);
}

// 彩帶:conf 是蓋滿畫面、不擋點擊的容器
function confetti(conf, n = 60) {
  const EM = ['✨', '⭐', '💖', '🌸', '✨', '🌸'];   // B 風格小貼紙(fxHTML)
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span'); s.className = 'cf'; s.innerHTML = fxHTML(rand(EM));
    s.style.cssText = `left:${Math.random() * 100}%;font-size:${24 + Math.random() * 30}px;animation-duration:${2.5 + Math.random() * 3}s;animation-delay:${Math.random() * 2.5}s`;
    conf.appendChild(s);
  }
}
