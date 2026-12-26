'use strict';
/* 異洞雙鰻(側面)關卡編輯器的核心:匯出匯入、錄解、檢查。不碰畫面,node 也讀得到。
   規則和物理一律用 try/hole_lv.js 的 HOLE(這裡不另寫規則)。 */
const HED = (() => {
  const H = typeof HOLE !== 'undefined' ? HOLE : require('../try/hole_lv.js');
  const copy = o => JSON.parse(JSON.stringify(o));

  /* ---------- 匯出成 hole_lv.js 的寫法、讀回來 ---------- */
  const ID = /^[\p{ID_Start}_$][\p{ID_Continue}$]*$/u;
  const str = s => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n') + "'";
  const fmt = v => typeof v === 'string' ? str(v) : Array.isArray(v) ? '[' + v.map(fmt).join(', ') + ']' :
    v && typeof v === 'object' ? '{ ' + Object.entries(v).map(([k, x]) => (ID.test(k) ? k : str(k)) + ': ' + fmt(x)).join(', ') + ' }' : String(v);
  const LINES = [['t', 'ring', 'map'], ['ex'], ['btn', 'gate', 'beam', 'eye'], ['hint'], ['at', 'demo'], ['sol'], ['bad']];
  function fmtLevel(L) {
    const known = LINES.flat(), rows = LINES.concat([Object.keys(L).filter(k => !known.includes(k))])
      .map(r => r.filter(k => L[k] !== undefined).map(k => k + ': ' + fmt(L[k])).join(', ')).filter(Boolean);
    return '    { ' + rows.join(',\n      ') + ' },';
  }
  // 只讀資料(物件、陣列、字串、數字),不執行貼進來的程式
  function parseLit(text) {
    let i = 0;
    const fail = () => { throw new Error('看不懂的地方(第 ' + i + ' 個字):' + text.slice(i, i + 20)); };
    const ws = () => { const m = /^(\s|\/\/[^\n]*|\/\*[\s\S]*?\*\/)*/.exec(text.slice(i)); i += m[0].length; };
    const eat = re => { ws(); const m = re.exec(text.slice(i)); if (!m) return null; i += m[0].length; return m; };
    const string = () => { const m = eat(/^(['"])((?:\\[\s\S]|(?!\1)[^\\])*)\1/); return m && m[2].replace(/\\([\s\S])/g, (_, c) => c === 'n' ? '\n' : c); };
    function list(close, item) { while (!eat(close)) { item(); if (!eat(/^,/)) { if (!eat(close)) fail(); break; } } }
    function value() {
      if (eat(/^\[/)) { const a = []; list(/^\]/, () => a.push(value())); return a; }
      if (eat(/^\{/)) { const o = {}; list(/^\}/, () => { let k = string(); if (k === null) k = (eat(/^[\p{ID_Start}_$][\p{ID_Continue}$]*/u) || fail())[0]; if (!eat(/^:/) || k === '__proto__') fail(); o[k] = value(); }); return o; }
      const s = string(); if (s !== null) return s;
      const n = eat(/^-?(\d+\.?\d*|\.\d+)(e-?\d+)?/i); if (n) return +n[0];
      const w = eat(/^(true|false|null)\b/); if (w) return JSON.parse(w[1]);
      return fail();
    }
    const v = value(); eat(/^,/); ws(); if (i < text.length) fail(); return v;
  }

  /* ---------- 錄解:包住一局的 S,記下每一格的輸入,再寫成和 sol 一樣的步驟 ---------- */
  const faceKey = e => { const d = e.dn, t = [d[1], d[0] ? -d[0] : 0], sr = d[1] ? [1, 0] : [0, 1]; return e.f * (sr[0] * t[0] + sr[1] * t[1]) > 0 ? 1 : -1; };
  // play() 的開洞、換人、拿放各佔一格,所以現場做完也馬上多走一格,重播才會一模一樣
  function record(S, isDemo = () => false, onWin) {
    const log = [], marks = [], o = { step: S.step, tap: S.tap, swap: S.swap, take: S.take, undo: S.undo };
    let told = false;
    const win = () => { if (S.won && !told && !isDemo()) { told = true; if (onWin) onWin(); } };
    const act = e => { log.push(e); o.step({}); win(); };
    const mark = n => { marks.push(n); if (marks.length > 80) marks.shift(); };
    S.step = (I = {}) => {
      if (!isDemo() && !S.won) { const d = (I.r ? 1 : 0) - (I.l ? 1 : 0); log.push(['m', d, I.j && !S.jl ? d || faceKey(S.get(S.cur)) : 0]); }
      o.step(I); win();
    };
    S.tap = (c, x, y) => {
      if (isDemo()) return o.tap(c, x, y);
      const was = JSON.stringify(S.holes[c]), n = log.length, why = o.tap(c, x, y);
      if (!why && JSON.stringify(S.holes[c]) !== was) { mark(n); act(['o', c, S.holes[c].x, S.holes[c].y]); }
      return why;
    };
    S.swap = () => { if (isDemo()) return o.swap(); mark(log.length); o.swap(); act(['w']); };
    S.take = () => { const r = o.take(); if (r && !isDemo()) act(['t']); return r; };
    S.undo = () => { const r = o.undo(); if (r) { log.length = marks.pop() || 0; told = false; } return r; };
    return { log, steps: () => encode(log) };
  }
  function encode(log) {
    const out = [], key = d => d > 0 ? 'r' : 'l';
    for (let i = 0; i < log.length;) {
      const e = log[i];
      if (e[0] !== 'm') { out.push(e.slice()); i++; continue; }
      if (e[2]) { out.push(['j', key(e[2]), 0]); i++; continue; }      // 跳只看「按下去」那一格,之後照走路記
      let n = 1; while (i + n < log.length && n < 840 && log[i + n][0] === 'm' && !log[i + n][2] && log[i + n][1] === e[1]) n++;      // 840 格 = 7 秒,play() 一步的上限
      const sec = Math.floor((n - 1) / 120 * 1000) / 1000; out.push(e[1] ? ['d', key(e[1]), sec] : ['s', sec]); i += n;
    }
    return out;
  }

  /* ---------- 檢查 ---------- */
  const nums = (a, ix) => ix.every(i => Number.isFinite(a[i])), dir = d => Array.isArray(d) && d.length === 2 && Math.abs(d[0]) + Math.abs(d[1]) === 1;
  const SHAPE = {
    btn: a => a.length === 6 && nums(a, [1, 2, 3, 5]) && a[3] > 0 && a[5] > 0 && dir(a[4]), gate: a => a.length === 6 && nums(a, [1, 2, 3, 4]) && 'udlr'.includes(a[5]) && !!a[5],
    beam: a => a.length === 3 && nums(a, [0, 1]) && dir(a[2]), eye: a => a.length === 4 && nums(a, [1, 2]) && dir(a[3]), ex: a => a.length === 4 && nums(a, [0, 1, 2, 3])
  };
  // 回傳 { fail: 壞關(不能試玩), warn: 還不能放進遊戲的地方 }
  function validate(L) {
    const fail = [], warn = [];
    if (!Array.isArray(L.map) || !L.map.length || L.map.some(r => typeof r !== 'string' || !r.length || r.length !== L.map[0].length)) return { fail: ['地圖要是一樣長的文字列'], warn };
    const all = L.map.join(''), count = c => all.split(c).length - 1;
    if (/[^.#WG^abcx12]/.test(all)) fail.push('地圖有不認得的字');
    if (count('a') !== 1 || count('b') !== 1) fail.push('兩隻鰻(a、b)要各一隻');
    if (!(count('x') || count('1') && count('2'))) fail.push('要有出口(x,或 1 和 2 都有)');
    if (!['', 'size', 'down'].includes(L.ring)) fail.push('環只能是空的、size、down');
    for (const k in SHAPE) if (L[k] !== undefined && !(Array.isArray(L[k]) && L[k].every(a => Array.isArray(a) && SHAPE[k](a)))) fail.push(k + ' 的格式不對');
    if (fail.length) return { fail, warn };
    const open = (L.btn || []).concat(L.eye || []);
    (L.gate || []).forEach(g => { if (!open.some(b => b[0] === g[0])) fail.push(`門「${g[0]}」沒有同代號的開關或接收器`); });
    const P = H.parse(L), thin = new Set();
    P.runs.forEach(r => { for (let j = r.a; j < r.b; j++) { const c = r.n[0] ? [r.p - (r.n[0] > 0 ? 1 : 0), j] : [j, r.p - (r.n[1] > 0 ? 1 : 0)]; if (!P.solid(c[0] - r.n[0], c[1] - r.n[1])) thin.add(c.join(',')); } });
    if (thin.size) warn.push('白牆後面太薄(要兩格):' + [...thin].join(' '));
    if (!L.t) warn.push('還沒取名字');
    if (!(L.hint && L.hint.length === 3 && L.hint.every(Boolean))) warn.push('提示要三段');
    if (!(L.at && L.at.length === 3)) warn.push('at(提示圈起來的地方)要是 [x, y, 半徑]');
    if (!(L.sol && L.sol.length)) warn.push('還沒有參考解');
    else if (!(L.demo >= 1 && L.demo < L.sol.length)) warn.push('demo 要在 1 到參考解步數減一之間');
    if (Object.keys(L.bad || {}).length < 2) warn.push('錯解至少要兩個');
    return { fail, warn };
  }
  const idle = L => { const S = H.make(L); for (let i = 0; i < 1200 && !S.won; i++) S.step(); return S.won; };
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // 亂玩一局(遊戲裡的 secs 秒)。mode:screen 亂點畫面、wall 專點白牆(和 tools/try_test/hole.js 同一套)
  function randomWin(L, e, mode, secs = 60) {
    const R = rng(e * 977 + (mode === 'wall' ? 5 : 0)), S = H.make(L); let left = secs * 120;
    while (left > 0 && !S.won) {
      let I = {}, d = 1, j = false; const q = R();
      if (q < .3) { const c = R() < .5 ? 'b' : 'o', W = S.P.runs[Math.floor(R() * S.P.runs.length)]; if (mode !== 'wall') S.tap(c, R() * S.P.W, R() * S.P.H); else if (W) { const v = W.a + R() * (W.b - W.a); S.tap(c, W.n[0] ? W.p : v, W.n[0] ? v : W.p); } d = 6; }
      else if (q < .4) S.swap(); else if (q < .5) S.take(); else if (q < .6) d = Math.floor(R() * 120); else { I[R() < .5 ? 'l' : 'r'] = 1; j = R() < .3; d = 20 + Math.floor(R() * 160); }
      for (let k = 0; k < d && !S.won; k++) { S.step(Object.assign({}, I, { j: j && k % 40 < 20 })); left--; }
    }
    return S.won;
  }
  // 地圖上一塊一塊相連的 ch
  function blobs(map, ch) {
    const seen = new Set(), out = [];
    map.forEach((r, y) => [...r].forEach((c, x) => {
      if (c !== ch || seen.has(x + ',' + y)) return; const q = [[x, y]]; seen.add(x + ',' + y);
      for (const [a, b] of q) for (const [u, v] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) if (map[v] && map[v][u] === ch && !seen.has(u + ',' + v)) { seen.add(u + ',' + v); q.push([u, v]); }
      out.push(q);
    }));
    return out;
  }
  // 每樣東西拿掉的版本。block = 擋路的東西:拿掉參考解本來就照樣過,要看錯解會不會變成過得了
  function removals(L) {
    const out = [], add = (name, edit, block) => { const c = copy(L); edit(c); out.push({ name, level: c, block }); };
    const paint = (c, cells) => cells.forEach(([x, y]) => { c.map[y] = c.map[y].slice(0, x) + '.' + c.map[y].slice(x + 1); });
    if (L.ring) add('環', c => { c.ring = ''; });
    blobs(L.map, 'c').flat().forEach(p => add(`箱子(${p})`, c => paint(c, [p])));
    for (const [k, n] of [['btn', '開關'], ['eye', '接收器'], ['beam', '光源']]) (L[k] || []).forEach((a, i) => add(`${n}「${k === 'beam' ? i + 1 : a[0]}」`, c => c[k].splice(i, 1)));
    for (const [k, n] of [['gate', '門'], ['ex', '半格牆']]) (L[k] || []).forEach((a, i) => add(`${n} ${i + 1}`, c => c[k].splice(i, 1), true));
    for (const [ch, n] of [['G', '玻璃'], ['^', '深坑']]) blobs(L.map, ch).forEach(b => add(`${n}(${b[0]})`, c => paint(c, b), true));
    return out;
  }
  // 拿掉東西以後步驟可能走不下去(例如箱子不見了),算過不了
  const wins = (L, s, after) => { try { return H.run(L, s, after).won; } catch (e) { return false; } };
  // 快的檢查(不含亂玩)。回傳 [{ s: 'ok'|'warn'|'fail', m }]
  function check(L) {
    const v = validate(L), R = v.fail.map(m => ({ s: 'fail', m })).concat(v.warn.map(m => ({ s: 'warn', m }))), say = (s, m) => R.push({ s, m });
    if (v.fail.length) return R;
    if (idle(L)) say('fail', '什麼都不做就過關了'); else say('ok', '什麼都不做不會過');
    if (!(L.sol && L.sol.length)) return R;
    const r = H.run(L, L.sol);
    if (!r.won || r.bad.length) say('fail', '參考解過不了' + (r.bad.length ? ':卡在步驟 ' + r.bad.join(' ') : '')); else say(r.t <= 30 ? 'ok' : 'warn', `參考解過得了,${r.t.toFixed(1)} 秒${r.t > 30 ? '(超過 30 秒)' : ''}`);
    Object.entries(L.bad || {}).forEach(([k, s]) => { if (H.run(L, s, 3).won) say('fail', `錯解「${k}」竟然過關`); });
    if (!r.won) return R;
    for (const x of removals(L)) {
      const pass = wins(x.level, L.sol);
      if (!x.block) { say(pass ? 'warn' : 'ok', pass ? `${x.name}拿掉,參考解照樣過:沒用到` : `${x.name}有用到`); continue; }
      const now = Object.entries(L.bad || {}).filter(([, s]) => wins(x.level, s, 3)).map(([k]) => k);
      say(now.length || !pass ? 'ok' : 'warn', now.length ? `${x.name}有擋住「${now.join('、')}」` : pass ? `${x.name}拿掉,參考解和錯解的結果都沒變:可能沒用到(補一個它擋住的錯解,或拿掉它)` : `${x.name}有用到`);
    }
    return R;
  }
  return { copy, fmtLevel, parseLit, record, encode, validate, idle, randomWin, removals, check, SHAPE };
})();
if (typeof module !== 'undefined') module.exports = HED;
