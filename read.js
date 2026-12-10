'use strict';
/* ===== 伴讀:念到哪個字,哪個字就亮起來;按住一個字,跳出大字卡聽讀音 =====
   不改 say() 本身,所以和其他地方的語音功能互不干擾:
   - 配音檔(mp3):看播放進度。先用字數估算,解碼後再用句子之間的停頓校正(標點對停頓)
   - 裝置語音:包住 speechSynthesis.speak,用每一小句的開始與 boundary 事件對位置
   - 很長的對白切成好幾頁時,播放整句的配音檔,每頁只播自己那一段(念完這頁就停,翻頁再接著念) */

// 每個字大約念多久(以一個國字為 1);標點是停頓
function raWeight(c) {
  if (/[㐀-鿿]/.test(c)) return 1;
  if (/[0-9０-９]/.test(c)) return 1;
  if (/[A-Za-z]/.test(c)) return .5;
  if ('，、；：,;:'.includes(c)) return .9;
  if ('。！？!?…'.includes(c)) return 1.4;
  if ('~～'.includes(c)) return .6;
  return 0;
}
const raIsPause = c => '，、；：,;:。！？!?…'.includes(c);
// 原始文字(含 字[注音])每個位置的權重(以 JS 字串位置計,和切頁、boundary 的 charIndex 一致);[注音] 不算
function raRawWeights(t) {
  t = String(t); const out = []; let br = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (c === '[') { br = true; out.push(0); continue; }
    if (br) { if (c === ']') br = false; out.push(0); continue; }
    out.push(raWeight(c));
  }
  return out;
}
// 同樣的位置,哪些是標點(停頓)
function raRawPauses(t) {
  t = String(t); const out = []; let br = false;
  for (let i = 0; i < t.length; i++) { const c = t[i]; if (c === '[') br = true; out.push(!br && raIsPause(c)); if (br && c === ']') br = false; }
  return out;
}
const raSum = (a, i, j) => { let s = 0; for (let k = i; k < j && k < a.length; k++) s += a[k]; return s; };

// 把容器裡看得到的字排成一列:有注音的字是一格(.zy),沒注音的字包成 span.rc
// 回傳 [{el, ch, z, w}],z = 這個字在畫面上的注音
const RA_SKIP = '.tag,.nx,.rp,.p,.zcardx,img,svg,button,.btn';
function raUnits(box) {
  const units = [];
  const walk = n => {
    for (let k = n.firstChild; k; k = k.nextSibling) {
      if (k.nodeType === 3) {
        const s = k.nodeValue; if (!s.trim()) continue;
        const frag = document.createDocumentFragment();
        for (const ch of s) {
          if (/\s/.test(ch)) { frag.appendChild(document.createTextNode(ch)); continue; }
          const sp = document.createElement('span'); sp.className = 'rc'; sp.textContent = ch; frag.appendChild(sp);
          units.push({ el: sp, ch, z: '', w: raWeight(ch) });
        }
        const nx = k.nextSibling; k.replaceWith(frag); k = nx ? nx.previousSibling : n.lastChild;
      } else if (k.nodeType === 1) {
        if (k.classList.contains('zy')) {
          const c = k.querySelector('.c'), p = k.querySelector('.p');
          units.push({ el: k, ch: c ? c.textContent : '', z: p ? p.textContent : '', w: 1 });
        } else if (k.classList.contains('rc')) {
          units.push({ el: k, ch: k.textContent, z: '', w: raWeight(k.textContent) });
        } else if (!k.matches(RA_SKIP)) walk(k);
      }
    }
  };
  walk(box);
  return units;
}

const RA = (() => {
  let utters = [], job = 0;
  // 記下每一句交給裝置語音的話(say() 在同一個點擊裡同步排進去)
  if ('speechSynthesis' in window) {
    try {
      const sp = speechSynthesis.speak.bind(speechSynthesis);
      speechSynthesis.speak = u => { utters.push(u); return sp(u); };
    } catch (e) { }
  }
  // 解碼配音檔,找出句子之間的停頓(只做一次,記起來)
  const gapCache = new Map();
  async function audioGaps(url) {
    if (gapCache.has(url)) return gapCache.get(url);
    const p = (async () => {
      const buf = await (await fetch(url)).arrayBuffer();
      const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      const ctx = new OAC(1, 1, 22050);
      const ab = await new Promise((res, rej) => { const r = ctx.decodeAudioData(buf, res, rej); if (r && r.then) r.then(res, rej); });
      const d = ab.getChannelData(0), sr = ab.sampleRate, fl = Math.round(sr * .02), rms = [];
      for (let i = 0; i + fl <= d.length; i += fl) { let s = 0; for (let j = i; j < i + fl; j++) s += d[j] * d[j]; rms.push(Math.sqrt(s / fl)); }
      const sorted = rms.slice().sort((a, b) => a - b), loud = sorted[Math.floor(sorted.length * .9)] || 0, th = Math.max(.004, loud * .08);
      let s0 = rms.findIndex(v => v > th), s1 = rms.length - 1; while (s1 > 0 && rms[s1] <= th) s1--;
      if (s0 < 0) return null;
      const gaps = []; let g = -1;
      for (let i = s0; i <= s1; i++) {
        if (rms[i] <= th) { if (g < 0) g = i; }
        else if (g >= 0) { if (i - g >= 6) gaps.push([g * .02, i * .02]); g = -1; }   // 至少 120ms 才算停頓
      }
      return { start: s0 * .02, end: (s1 + 1) * .02, gaps, dur: ab.duration };
    })().catch(() => null);
    gapCache.set(url, p);
    return p;
  }
  // 權重 → 秒:頭尾對準有聲音的地方,中間每個標點對準一個停頓
  function timeMap(rawW, info, dur, pause) {
    const W = rawW.reduce((a, b) => a + b, 0) || 1;
    const s0 = info ? info.start : Math.min(.15, dur * .05), s1 = info ? info.end : Math.max(s0 + .1, dur - .25);
    const pts = [[0, s0]];
    if (info && info.gaps.length) {
      let cum = 0, gi = 0;
      const tol = .6 + (s1 - s0) * .12;
      for (let i = 0; i < rawW.length; i++) {
        const before = cum; cum += rawW[i];
        if (!pause[i] || cum >= W - .01) continue;          // 只看標點(停頓),最後一個標點後面沒有字了
        const exp = s0 + (before + rawW[i] / 2) / W * (s1 - s0);
        let best = -1, bd = 1e9;
        for (let k = gi; k < info.gaps.length; k++) { const [a, b] = info.gaps[k], m = (a + b) / 2, dd = Math.abs(m - exp); if (dd < bd) { bd = dd; best = k; } if (m > exp + tol) break; }
        if (best >= 0 && bd <= tol) {
          const [a, b] = info.gaps[best];
          if (a > pts[pts.length - 1][1]) { pts.push([before, a]); pts.push([cum, b]); gi = best + 1; }
        }
      }
    }
    pts.push([W, s1]);
    return {
      W,
      t: w => { for (let i = 1; i < pts.length; i++) if (w <= pts[i][0]) { const [w0, t0] = pts[i - 1], [w1, t1] = pts[i]; return t0 + (w1 > w0 ? (w - w0) / (w1 - w0) : 0) * (t1 - t0); } return s1; },
      w: t => { if (t <= pts[0][1]) return 0; for (let i = 1; i < pts.length; i++) if (t <= pts[i][1]) { const [w0, t0] = pts[i - 1], [w1, t1] = pts[i]; return w0 + (t1 > t0 ? (t - t0) / (t1 - t0) : 0) * (w1 - w0); } return W; }
    };
  }

  // 畫面:位置 w(這一頁的權重) → 念過的字淡黃、正在念的字深黃
  const isChar = u => /[\u3400-\u9fff0-9０-９A-Za-z]/.test(u.ch);
  function paint(units, w) {
    let cum = 0, cur = -1, tot = 0;
    for (const u of units) tot += u.w;
    units.forEach((u, i) => { if (isChar(u) && cum <= w) cur = i; cum += u.w; });   // 停頓的時候,前一個字繼續亮著
    if (w >= tot) cur = -1;                                                        // 念完了
    cum = 0;
    units.forEach((u, i) => { const a = cum; cum += u.w; u.el.classList.toggle('now', i === cur); u.el.classList.toggle('rd', i !== cur && isChar(u) && a < w); });
    if (cur >= 0 && units[cur].el !== units._last) { units._last = units[cur].el; keepVisible(units[cur].el); }
  }
  // 念到的字在捲動框外面時,把它捲進來(彈窗裡很長的介紹)
  function keepVisible(el) {
    const sc = el.closest('.pb,.scroll'); if (!sc || sc.scrollHeight <= sc.clientHeight + 4) return;
    const r = el.getBoundingClientRect(), b = sc.getBoundingClientRect(), k = b.height / sc.clientHeight || 1;   // 舞台有縮放
    if (r.bottom > b.bottom - 60 * k) sc.scrollTop += (r.bottom - b.bottom) / k + 90;
    else if (r.top < b.top) sc.scrollTop -= (b.top - r.top) / k + 20;
  }
  function clear(units) { units.forEach(u => u.el.classList.remove('now', 'rd')); }

  // 開始伴讀:box = 文字容器;speak = 實際念出聲音的函式(會呼叫 say)
  // opt.full / opt.off:這一頁是哪一句長對白的第幾個字開始(有整句配音檔時用)
  function read(box, speak, opt = {}) {
    const my = ++job;
    if (!box) { speak(); return; }
    const units = raUnits(box); clear(units);
    const uW = units.reduce((a, u) => a + u.w, 0) || 1;
    box.classList.add('ra');
    const who = opt.who || 'guide';
    // 整句配音檔:say(整句),再跳到這一頁的那一段
    let seg = null;
    if (opt.full && typeof AUDIO_SET !== 'undefined' && AUDIO_SET && !MUTE) {
      const t = cleanSpeech(opt.full);
      if (AUDIO_SET.has(vkey(who, t))) {
        const rw = raRawWeights(opt.full), off = Math.max(0, opt.off || 0), len = String(opt.page || '').length;
        const a = raSum(rw, 0, off), b = a + raSum(rw, off, off + len);
        if (b > a) seg = { rw, pz: raRawPauses(opt.full), a, b, text: opt.full };
      }
    }
    utters = [];
    if (seg) say(seg.text, who); else speak();
    const au = typeof curAudio !== 'undefined' ? curAudio : null;
    const myUtters = utters.slice(); utters = [];
    if (au) followAudio(my, units, uW, au, seg);
    else if (myUtters.length) followDevice(my, units, uW, myUtters);
    // 再聽一次
    if (opt.replay !== false && !box.querySelector('.rp')) {
      const rp = document.createElement('button'); rp.className = 'rp'; rp.type = 'button';
      rp.innerHTML = `<img src="img/ui/sound.svg" alt="" draggable="false">`;
      rp.setAttribute('aria-label', '再聽一次');
      rp.addEventListener('pointerdown', e => e.stopPropagation());
      rp.addEventListener('click', e => { e.stopPropagation(); e.preventDefault(); read(box, speak, Object.assign({}, opt, { replay: false })); });
      box.appendChild(rp);
    }
  }

  function followAudio(my, units, uW, au, seg) {
    const url = au.currentSrc || au.src;
    let tm = null, info = null, ended = false;
    const rw = seg ? seg.rw : null;
    if (seg) au.muted = true;                       // 先靜音,跳到這一頁的位置後才出聲
    const build = () => {
      const dur = isFinite(au.duration) ? au.duration : 0; if (!dur) return;
      if (seg) tm = timeMap(rw, info, dur, seg.pz);
      else { const rw = units.map(u => u.w); for (let k = rw.length - 1; k >= 0 && !isChar(units[k]); k--) rw[k] = 0; tm = timeMap(rw, info, dur, units.map(u => raIsPause(u.ch))); }   // 句尾的標點不佔念的時間
    };
    // 長對白的某一頁:等停頓分析好(最多 0.8 秒)再跳到這一頁的開頭,跳過去之前都是靜音
    let sought = !seg, gapsDone = false, waited = false;
    const seek = () => {
      if (sought || !tm || !(gapsDone || waited)) return; sought = true;
      try { au.currentTime = Math.max(0, tm.t(seg.a) - .06); } catch (e) { }
      au.muted = false;
    };
    au.addEventListener('loadedmetadata', () => { build(); seek(); });
    au.addEventListener('ended', () => { ended = true; });
    audioGaps(url).then(g => { info = g; gapsDone = true; build(); seek(); });
    if (seg) setTimeout(() => { waited = true; build(); seek(); }, 800);
    if (au.readyState >= 1) build();
    const tick = () => {
      if (my !== job || !units.length || !units[0].el.isConnected) return;   // 翻頁、關掉
      if (curAudio !== au) { units.forEach(u => u.el.classList.remove('now')); return; }   // 被別句話打斷
      if (tm && sought) {
        const t = au.currentTime;
        if (seg) {
          const endT = tm.t(seg.b);
          if (t >= endT - .02 && !au.paused) { au.pause(); paint(units, uW); return; }   // 這一頁念完就停
          const w = tm.w(t); paint(units, (w - seg.a) / Math.max(.01, seg.b - seg.a) * uW);
        } else paint(units, ended ? uW : tm.w(t));          // 權重和畫面上的字一一對應,不用換算
      }
      if (ended) { paint(units, uW); return; }
      setTimeout(tick, 33);
    };
    setTimeout(tick, 33);
  }

  function followDevice(my, units, uW, list) {
    // 每一小句在整段裡的權重範圍
    const spans = []; let base = 0;
    list.forEach(u => { const rw = raRawWeights(u.text), tot = rw.reduce((a, b) => a + b, 0); spans.push({ u, rw, base, tot }); base += tot; });
    const W = base || 1;
    let w0 = 0, t0 = 0, cap = 0, wps = 3.6, done = false, started = false, stopped = false;
    spans.forEach(sp => {
      const r = Math.max(.6, Math.min(1.5, sp.u.rate || 1));
      sp.u.addEventListener('start', () => { started = true; w0 = sp.base; t0 = performance.now(); cap = sp.base + sp.tot; wps = 3.6 * r; });
      sp.u.addEventListener('boundary', e => { if (e.charIndex == null) return; let c = 0; for (let i = 0; i < e.charIndex && i < sp.rw.length; i++) c += sp.rw[i]; w0 = sp.base + c; t0 = performance.now(); });
      sp.u.addEventListener('end', () => { w0 = sp.base + sp.tot; t0 = performance.now(); if (sp === spans[spans.length - 1]) done = true; });
      sp.u.addEventListener('error', () => { stopped = true; });      // 被打斷(例如念別句話)
    });
    const tick = () => {
      if (my !== job || !units.length || !units[0].el.isConnected) return;
      if (stopped) { units.forEach(u => u.el.classList.remove('now')); return; }
      if (done) { paint(units, uW); return; }
      if (started) { const w = Math.min(cap, w0 + (performance.now() - t0) / 1000 * wps); paint(units, w / W * uW); }
      setTimeout(tick, 33);
    };
    setTimeout(tick, 33);
  }
  return { read, units: raUnits, gaps: audioGaps, timeMap };
})();

/* ===== 按住一個字 → 大字卡(看大字、注音,聽這個字和這個詞) ===== */
(function () {
  const OK = '.dlg,.say,.pb,.title,.qpan .scroll,.ztext';
  const NO = 'button,.btn,.opt,.chip,.card,.mcard,.pin,.toy,input,textarea,.zcardx';
  let timer = 0, sx = 0, sy = 0, swallow = false;
  const cancel = () => { clearTimeout(timer); timer = 0; };
  // 找出手指下面是哪一個字
  function hit(e) {
    const t = e.target; if (!t || !t.closest) return null;
    const box = t.closest(OK); if (!box || t.closest(NO)) return null;
    let el = t.closest('.zy,.rc');
    if (!el) {      // 沒有包起來的純文字(例如注音關掉時):用游標位置找字,包成 .rc
      const r = document.caretRangeFromPoint ? document.caretRangeFromPoint(e.clientX, e.clientY) : null;
      if (!r || r.startContainer.nodeType !== 3 || !box.contains(r.startContainer)) return null;
      raUnits(r.startContainer.parentNode.closest(OK) || box);
      const r2 = document.caretRangeFromPoint(e.clientX, e.clientY);
      el = r2 && r2.startContainer.parentNode && r2.startContainer.parentNode.closest('.rc');
      if (!el) return null;
    }
    if (el.classList.contains('rc') && !/[㐀-鿿]/.test(el.textContent)) return null;
    return { box, el };
  }
  document.addEventListener('pointerdown', e => {
    cancel(); if (e.button > 0) return;
    const h = hit(e); if (!h) return;
    sx = e.clientX; sy = e.clientY;
    const lit = setTimeout(() => { if (timer) h.el.classList.add('hold'); }, 160);   // 輕點翻頁時不閃;按久一點才變淡藍
    timer = setTimeout(() => { timer = 0; clearTimeout(lit); h.el.classList.remove('hold'); swallow = true; setTimeout(() => swallow = false, 700); charCard(h.box, h.el); }, 450);
  }, true);
  document.addEventListener('pointermove', e => { if (timer && Math.hypot(e.clientX - sx, e.clientY - sy) > 12) { cancel(); document.querySelectorAll('.hold').forEach(x => x.classList.remove('hold')); } }, true);
  ['pointerup', 'pointercancel'].forEach(ev => document.addEventListener(ev, () => { if (timer) { cancel(); document.querySelectorAll('.hold').forEach(x => x.classList.remove('hold')); } }, true));
  // 按住跳出字卡之後,放開手指的那一下點擊不要算(不然對白會翻頁)
  document.addEventListener('click', e => { if (swallow && !e.target.closest('.zcardx')) { swallow = false; e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener('contextmenu', e => { if (e.target.closest && e.target.closest('.zy,.rc')) e.preventDefault(); }, true);

  // 這個字在畫面上的注音(注音關掉時用字典和上下文規則)
  function readingOf(units, i) {
    if (units[i].z) return units[i].z;
    const s = units.map(u => u.ch).join(''); const ov = typeof zctx === 'function' ? zctx(s) : {};
    return ov[i] || Zmap[units[i].ch] || '';
  }
  function wordAt(units, i) {
    const s = units.map(u => u.ch);
    try {
      if (window.Intl && Intl.Segmenter) {
        const seg = new Intl.Segmenter('zh-TW', { granularity: 'word' }); let pos = 0;
        for (const x of seg.segment(s.join(''))) {
          const n = [...x.segment].length;
          if (i >= pos && i < pos + n) return n > 1 && x.isWordLike !== false ? [pos, pos + n] : null;
          pos += n;
        }
      }
    } catch (e) { }
    return null;
  }
  function charCard(box, el) {
    const units = raUnits(box), i = units.findIndex(u => u.el === el); if (i < 0) return;
    const ch = units[i].ch, z = readingOf(units, i);
    const wr = wordAt(units, i), word = wr ? units.slice(wr[0], wr[1]) : null;
    const wordHTML = word ? word.map((u, k) => { const zz = readingOf(units, wr[0] + k); return zz ? zyHTML(u.ch, zz) : u.ch; }).join('') : '';
    const wordText = word ? word.map(u => u.ch).join('') : '';
    // 破音字:這裡的讀音和字典不同,單獨念一個字可能念錯,就念整個詞
    const charSpeak = (z && Zmap[ch] && Zmap[ch] !== z && wordText) ? wordText : ch;
    SND.pop();
    const o = document.createElement('div'); o.className = 'zcardx';
    o.innerHTML = `<div class="zcard"><div class="zbig" role="button">${z ? zyHTML(ch, z) : ch}</div>` +
      (word ? `<div class="zword" role="button">${wordHTML}<img class="zs" src="img/ui/sound.svg" alt="" draggable="false"></div>` : '') +
      `<div class="zbtns"><button class="btn" data-k="c"><img class="bi" src="img/ui/sound.svg" alt="" draggable="false">${zh('聽這個字')}</button>` +
      `<button class="btn go" data-k="x">${zh('關閉')}</button></div></div>`;
    (document.getElementById('stage') || document.body).appendChild(o);
    const speakIt = t => { if (typeof stopVoice === 'function') stopVoice(); if (typeof speakDevice === 'function' && !MUTE) speakDevice(t, 'guide'); };
    const close = () => { o.classList.add('out'); setTimeout(() => o.remove(), 160); };
    o.addEventListener('click', e => {
      e.stopPropagation();
      if (e.target === o || e.target.closest('[data-k="x"]')) return close();
      if (e.target.closest('[data-k="c"]') || e.target.closest('.zbig')) return speakIt(charSpeak);
      if (e.target.closest('.zword')) return speakIt(wordText);
    });
    o.addEventListener('pointerdown', e => e.stopPropagation());
    speakIt(charSpeak);
  }
  window.charCard = charCard;
})();

// 第一次看到對白時提醒一次:可以按住字
function raHintOnce() {
  try { if (localStorage.getItem('raHint')) return; localStorage.setItem('raHint', '1'); } catch (e) { return; }
  setTimeout(() => { if (typeof toast === 'function') toast('按住一個字,可以看大字、聽讀音', 3200); }, 1500);
}
