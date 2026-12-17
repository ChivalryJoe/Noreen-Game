// 虎頭蜂來了!關卡自動驗證(全物理版)。用法:
//   node tools/hn_check.js            全部關卡
//   node tools/hn_check.js 1-8 12     只看指定的關(注音、相鄰關這兩項還是看全部)
//   node tools/hn_check.js 5 -v       多印每一種畫法的結果和提示虛線的自動描述
//   node tools/hn_check.js -q         不跑「包起來也過」「拿掉機關也過」這兩項參考資訊(比較快)
// 每一關要(任何一項不符就算有問題):
//   1. 什麼都不畫一定輸。
//   2. 照提示虛線(ref)畫一定過:原樣、8 種手抖(每點偏 ±6、整筆偏 ±8 像素)、每一筆反方向畫、用手指描虛線(HN.tracer,和遊戲同一套規則),全部都要過;
//      ref 也不能被禁畫區切斷。
//   3. 創意星:照提示虛線畫拿不到(原樣和上面每一種變化版都拿不到);包法(罩子族:各種大小、高低、偏左偏右的圓罩、尖屋頂、ㄇ字、兩層屋頂,依小鰻位置產生)拿不到;創意解(cref)拿得到。星星不看墨水。
//      第二輪(eel-v154 起,第 V2 關以前是錯誤、之後先印 ⚠ 警告):提示虛線和創意解整個都是罩子就算錯(提示找不到別的畫法時標 dome: 1);
//      竹林以外,一般條件的創意解拿掉這關所有機關後還拿得到創意星就算錯(保護類條件不測);創意星方向的方位詞要和創意解的線一致。
//   4. 創意星條件要在這一章的條件池(HN.CH[].pool)裡,而且和上一關不同種。
//   5. 開場說明(intro)、提示(hint)、創意星方向(idea)都要有;提示裡的方位詞(左邊、右邊、頭上、直線、斜線、折線、圓……)要和虛線的樣子一致。
//   6. 關卡要教的「錯誤畫法」(fail)一定要輸。
// 全部關卡另外檢查:注音(章名、知識句、關名、開場、提示、方向、條件,以及 hornet_ui.js 字串裡的每個字都要有注音)、蜂每一步不會飛超過一條線的厚度(穿牆)。
// 另外列出(只供參考,不算錯):包法有哪些也能過、把機關拿掉一種提示虛線還會不會過。
const vm = require('vm'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const ctx = vm.createContext({ Math, console });
for (const f of ['vendor/planck.min.js', 'hornet.js', 'hornet_ex.js', 'hornet_lv.js', 'hornet_edit.js']) if (fs.existsSync(path.join(root, f))) vm.runInContext(rd(f), ctx, { filename: f });
vm.runInContext('this.HN = HN; this.CSX = CSX;', ctx);
const HN = ctx.HN, args = process.argv.slice(2), verbose = args.includes('-v'), quick = args.includes('-q');
// 防穿牆:量每一步蜂最多飛幾像素,超過 LW+WR(蜂穿過一條線要走的一半)就算錯
let maxStep = 0; const step0 = HN.step; HN.step = W => { step0(W); W.wasps.forEach(w => { if (w.b) { const v = w.b.getLinearVelocity(); maxStep = Math.max(maxStep, Math.hypot(v.x, v.y) * HN.PX * HN.DT); } }); };
const pick = new Set(); args.filter(a => /^\d/.test(a)).forEach(a => { const [x, y] = a.split('-').map(Number); for (let n = x; n <= (y || x); n++) pick.add(n); });

/* ---------- 各種畫法 ---------- */
const shake = (lines, k) => { const R = HN.rnd(1000 + k); return lines.map(pl => { const sx = (R() - .5) * 16, sy = (R() - .5) * 16; return pl.map(p => [p[0] + sx + (R() - .5) * 12, p[1] + sy + (R() - .5) * 12]); }); };
const dense = pl => { const out = [pl[0]]; for (let i = 1; i < pl.length; i++) { const [ax, ay] = pl[i - 1], [bx, by] = pl[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 4)); for (let k = 1; k <= n; k++) out.push([ax + (bx - ax) * k / n, ay + (by - ay) * k / n]); } return out; };
// 手指照著畫面上的虛線(= HN.clean 後的 ref)描,每 4 像素一個觸控點,和遊戲一樣經過 HN.tracer
const traced = L => { const drawn = []; let ink = L.ink; HN.clean(L, L.ref).lines.forEach(pl => { const tr = HN.tracer(L, drawn, ink), g0 = drawn.length; dense(pl).forEach(p => tr.feed(p)); const c = tr.end(); ink = tr.ink; if (c.length > 1) drawn.push(c); else if (c.length === 1 && drawn.length === g0) drawn.push([c[0], [c[0][0] + 1, c[0][1]]]); }); return drawn; };
// 不看關卡的「包起來」畫法(依小鰻位置產生)
// 罩子族(eel-v154 起):圓罩 6 種半徑 × 貼地/離地 40,半徑 110、140 再左右移 40;尖屋頂 4 種;ㄇ字 2 種;兩層屋頂
const cheese = L => {
  const x = L.ex, y = L.ey, arc = (r, up = 0, dx = 0) => Array.from({ length: 25 }, (_, i) => [x + dx + Math.cos(Math.PI + Math.PI * i / 24) * r, y - 10 - up + Math.sin(Math.PI + Math.PI * i / 24) * r]);
  const roof = (w, h) => [[x - w, y - 10], [x, y - h], [x + w, y - 10]], box = (w, h) => [[x - w, y - 10], [x - w, y - h], [x + w, y - h], [x + w, y - 10]], out = {};
  [80, 90, 110, 130, 150, 170].forEach(r => { out['圓罩' + r] = [arc(r)]; out['圓罩' + r + '高'] = [arc(r, 40)]; });
  [110, 140].forEach(r => { out['圓罩' + r + '左'] = [arc(r, 0, -40)]; out['圓罩' + r + '右'] = [arc(r, 0, 40)]; });
  [[90, 120], [110, 150], [140, 170], [170, 200]].forEach(([w, h]) => { out['屋頂' + w] = [roof(w, h)]; });
  out['ㄇ字'] = [box(85, 125)]; out['大ㄇ字'] = [box(120, 160)]; out['兩層屋頂'] = [roof(110, 150), roof(150, 200)];
  return out;
};
const domeAll = (L, lines) => lines.length > 0 && describe(L, lines).every(d => (d.shape === '弧' || d.shape === '折') && d.over);      // 每一筆都是罩在小鰻頭上的弧線或折線
const PROTECT = ['rockcalm', 'nosmoke', 'webok', 'balloon', 'calm', 'stay'];      // 保護類條件:拿掉機關後一定成立,不做「拿掉機關」檢查
const noMech = L => Object.assign({}, L, Object.fromEntries(Object.keys(MECH).map(m => [m, m === 'hawk' ? null : []])), { objs: (L.objs || []).filter(o => o.k !== 'branch'), _xs: null, _xz: null });
const V2 = 48;      // 第二輪檢查:第 1~V2 關算錯誤,之後的關先印 ⚠ 警告(第 7 批改成全部)
const MECH = { rocks: '石頭', smokers: '煙霧機', baits: '誘捕瓶', winds: '風', saws: '蹺蹺板', hangs: '吊著的石頭', shrooms: '彈簧菇', balloons: '黑色氣球', tarps: '防風布', rains: '陣雨雲', hboxes: '東方蜂蜂箱', hawk: '蜂鷹', pits: '豬籠草', webs: '蜘蛛網', fruits: '熟果' };
const fmt = r => (r.win ? '過' : '輸' + (r.why ? '(' + r.why + ')' : '')) + ` t=${(r.t / 1000).toFixed(1)}s 墨水${Math.round(r.ink)} 蜂${r.total} 石${r.kills} 線壓${r.squash} 捕${r.trapped} 洞${r.holes} 警${r.alarms} 嚇${r.feared} 吹回${r.windBack} 推${Math.round(r.objMove)} 吹走${r.blown}${r.near ? ' 近' : ''}`;
const star = (L, r) => r.win && !!L.cs.f(r, L);

/* ---------- 提示虛線的樣子(方位詞檢查用) ---------- */
const walls = L => L.solids.filter(s => s[3] > s[2] && s[1] < 400 && s[3] < 360);      // 直立的牆(不含天花板、地板、高台)
function describe(L, lines = L.ref) {
  const ws = walls(L), out = [];
  lines.forEach(pl => {
    const xs = pl.map(p => p[0]), ys = pl.map(p => p[1]), cx = xs.reduce((a, b) => a + b) / xs.length, cy = ys.reduce((a, b) => a + b) / ys.length, d = {};
    if (pl.length === 2) { const a = Math.atan2(Math.abs(pl[1][1] - pl[0][1]), Math.abs(pl[1][0] - pl[0][0])) * 180 / Math.PI; d.shape = a > 75 ? '直' : a < 15 ? '橫' : '斜'; }
    else if (pl.length <= 4) { d.shape = '折'; if (pl.length === 3 && pl[1][1] < Math.max(pl[0][1], pl[2][1]) - 40) d.peak = 1; }
    else d.shape = '弧';
    const w = ws.map(s => [Math.abs(s[0] + s[2] / 2 - cx), s]).sort((a, b) => a[0] - b[0])[0];
    if (w) d.side = cx < w[1][0] + w[1][2] / 2 ? '左' : '右';
    d.over = dense(pl).some(p => Math.abs(p[0] - L.ex) < 60 && p[1] < L.ey - 64) && Math.min(...xs) < L.ex && Math.max(...xs) > L.ex;      // 線經過小鰻正上方
    d.ground = pl.some(p => p[1] > 400 || HN.terDist(L, p[0], p[1] + 14) < 8);
    d.ceil = pl.some(p => p[1] < 140);
    d.cx = Math.round(cx); out.push(d);
  });
  return out;
}
const RULES = [      // [提示裡的詞, 虛線要符合的條件(任何一筆符合就好), 說明]
  [/牆的左邊|牆左邊/, d => d.side === '左', '牆的左邊'], [/牆的右邊|牆右邊/, d => d.side === '右', '牆的右邊'],
  [/頭上|上面畫|上方畫/, d => d.over, '小鰻頭上'], [/圓/, d => d.shape === '弧', '圓弧'], [/尖尖/, d => d.peak, '尖屋頂'],
  [/斜/, d => d.shape === '斜' || d.shape === '折', '斜線'], [/直線|直直/, d => d.shape === '直', '直線'], [/折/, d => d.shape === '折', '折線'],
  [/從地上|地上畫|立在地上/, d => d.ground, '碰到地面'], [/天花板/, d => d.ceil, '靠近天花板']
];
function dirCheck(L, text = L.hint, lines = L.ref) {
  const ds = describe(L, lines), bad = [];
  RULES.forEach(([re, ok, nm]) => { if (re.test(text) && !ds.some(ok)) bad.push(nm); });
  if (/兩條/.test(text) && lines.length < 2) bad.push('兩條');
  if (/煙霧機左邊/.test(text) && !(L.smokers || []).some(m => ds.some(d => d.cx < m.x))) bad.push('煙霧機左邊');
  return { ds, bad };
}

/* ---------- 注音 ---------- */
function zhuyinMissing() {
  const z = vm.createContext({ Math, console }); vm.runInContext(rd('zhuyin.js') + `
const Zmap = {};
(function () { let cur = null; for (const ch of ZSTR) { const c = ch.codePointAt(0); if ((c >= 0x3100 && c <= 0x312f) || 'ˊˇˋ˙'.includes(ch)) { if (cur) Zmap[cur] += ch; } else { cur = ch; Zmap[cur] = ''; } } })();
this.Zmap = Zmap;`, z, { filename: 'zhuyin.js' });      // 和 game.js 開頭的 ZSTR 解析一樣
  for (const f of ['zhuyin2.js', 'zhuyin3.js', 'zhuyin4.js']) vm.runInContext(rd(f), z, { filename: f });
  const ui = ['hornet_ui.js', 'hornet_edit.js'].map(f => rd(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '')).join('\n'), txt = [ui];
  HN.CH.forEach(c => txt.push(c.n, c.know || '')); HN.LV.forEach(L => txt.push(L.t, L.intro || '', L.hint || '', L.idea || '', L.cs.t));
  const miss = new Map(); txt.join('\n').replace(/[㐀-鿿]/g, c => { if (!z.Zmap[c]) miss.set(c, (miss.get(c) || 0) + 1); return c; });
  return [...miss.keys()];
}

/* ---------- 逐關檢查 ---------- */
let bad = 0, n = 0, warn = 0; const t0 = Date.now();
HN.LV.forEach((L, k) => {
  const prev = HN.LV[k - 1], flags = [];
  if (!L.cs || !L.cs.f) flags.push('沒有創意星條件');
  else {
    const pool = HN.CH[L.ch].pool || []; if (!pool.includes(L.cs.k)) flags.push(`創意星「${L.cs.t}」不在這章的條件池`);
    if (prev && prev.ch === L.ch && prev.cs && prev.cs.k === L.cs.k) flags.push('創意星和上一關同一種');
  }
  ['intro', 'hint', 'idea'].forEach(f => { if (!L[f]) flags.push('缺 ' + f); });
  if (pick.size && !pick.has(k + 1)) { if (flags.length) { bad++; console.log(String(k + 1).padStart(2), '✗ ' + flags.join(';')); } return; }
  n++;
  const out = [], info = [], none = HN.sim(L, []);
  if (none.win) flags.push('不畫也過');
  const ref = L.ref || [], r0 = HN.sim(L, ref);
  const vars = [...[1, 2, 3, 4, 5, 6, 7, 8].map(i => ['手抖' + i, shake(ref, i + k * 10)]), ['反方向', ref.map(pl => pl.slice().reverse())], ['手指描線', traced(L)]].map(([nm, ls]) => [nm, HN.sim(L, ls)]);
  if (!r0.win) flags.push('提示虛線輸:' + r0.why);
  const vl = vars.filter(([, r]) => !r.win).map(([nm, r]) => nm + '(' + r.why + ')'); if (vl.length) flags.push('提示虛線的變化版輸:' + vl.join('、'));
  if (HN.clean(L, ref).lines.length !== ref.length) flags.push('提示虛線有一段畫不出來(禁畫區或地形)');
  if (L.cs && L.cs.f) {
    const rs = [['原樣', r0], ...vars].filter(([, r]) => star(L, r)).map(([nm]) => nm); if (rs.length) flags.push('照提示虛線畫就拿到創意星:' + rs.join('、'));      // 手抖、反方向、手指描線也算「照提示畫」
    const cr = L.cref ? HN.sim(L, L.cref) : null; out.push(['創意', cr]);
    if (!L.cref) flags.push('沒有創意解'); else if (!star(L, cr)) flags.push('創意解沒拿到創意星(' + L.cs.t + ')');
    const ch = Object.entries(cheese(L)).map(([nm, ls]) => [nm, HN.sim(L, ls)]); ch.forEach(([nm, r]) => out.push(['包法 ' + nm, r]));
    const cs = ch.filter(([, r]) => star(L, r)).map(([nm]) => nm); if (cs.length) (k + 1 <= V2 ? flags : L._v2c = []).push('包法拿到創意星:' + cs.join('、'));      // 罩子族是第二輪擴大的,第 V2 關以後先當警告
    L._cheeseWin = ch.filter(([, r]) => r.win).map(([nm]) => nm);
  }
  const dc = dirCheck(L); if (dc.bad.length) flags.push('提示文字和虛線不符:' + dc.bad.join('、'));
  const v2 = L._v2c || [];      // 第二輪檢查
  if (!L.dome && domeAll(L, ref)) v2.push('提示虛線是罩子(找不到別的畫法要標 dome: 1)');
  if (L.cref && L.cs) {
    if (domeAll(L, L.cref)) v2.push('創意解是罩子');
    const ic = dirCheck(L, L.idea || '', L.cref); if (ic.bad.length) v2.push('創意星方向和創意解不符:' + ic.bad.join('、'));
    if (L.ch > 0 && !PROTECT.includes(L.cs.k)) { const rn = HN.sim(noMech(L), L.cref); out.push(['拿掉機關的創意解', rn]); if (rn.win && L.cs.f(rn, L)) v2.push('拿掉機關,創意解還拿得到創意星'); }
  }
  if (k + 1 <= V2) flags.push(...v2); else if (v2.length) { warn++; info.unshift('⚠ ' + v2.join(';')); }
  const fl = (L.fail || []).map(f => HN.sim(L, f)), fw = fl.filter(r => r.win).length; if (fw) flags.push(`錯誤畫法竟然過了 ${fw}/${fl.length}`);
  if (!quick) {
    if ((L._cheeseWin || []).length) info.push('包起來也過:' + L._cheeseWin.join('、'));
    const mech = L.mech || Object.keys(MECH).filter(m => m === 'hawk' ? L.hawk : (L[m] || []).length), lazy = [];
    mech.forEach(m => { const r = HN.sim(Object.assign({}, L, { [m]: m === 'hawk' ? null : [], _xs: null, _xz: null }), ref); out.push(['拿掉' + MECH[m], r]); if (r.win) lazy.push(MECH[m]); });
    if (lazy.length) info.push('拿掉' + lazy.join('、') + '也過');
  }
  if (flags.length) bad++;
  console.log(String(k + 1).padStart(2), (HN.CH[L.ch].n + '·' + L.t).padEnd(14, ' '), L.cs ? '★' + L.cs.t : '', flags.length ? '✗ ' + flags.join(';') : '✓', info.length ? '  〔' + info.join(';') + '〕' : '');
  if (verbose) {
    console.log('   虛線:', dc.ds.map(d => `${d.shape}${d.peak ? '(尖)' : ''} ${d.side ? '牆' + d.side : ''}${d.over ? ' 頭上' : ''}${d.ground ? ' 地上' : ''}${d.ceil ? ' 天花板' : ''}`).join(' | '), ' 提示:', L.hint);
    console.log('   不畫:', fmt(none)); console.log('   參考:', fmt(r0)); vars.forEach(([nm, r]) => console.log('   ' + nm + ':', fmt(r)));
    fl.forEach((r, i) => console.log('   錯誤' + (i + 1) + ':', fmt(r))); out.forEach(([nm, r]) => r && console.log('   ' + nm + ':', fmt(r)));
  }
});
// 自訂關卡自我檢查:每種機關都放、2 隻花園鰻、震動和費洛蒙都開,HN.fromDesign 做得出關卡、HN.sim 跑得完;每種創意星條件也都做得出來
try {
  const it = (k, x, y, o) => Object.assign({ k, x, y }, o || {}), D = { name: '', T: 12, ink: 1, bg: 11, quake: true, phero: true, cs: 'eat', n: 2, items: [
    it('eel', 832, 416), it('eel', 544, 288), it('hive', 160, 224, { v: 5 }), it('hive', 960, 192, { v: 4 }), it('wall', 512, 320, { w: 64, h: 130 }), it('basket', 320, 416), it('box', 704, 384),
    it('rock', 384, 160, { v: 1 }), it('wind', 192, 320, { w: 128, h: 96, v: '→' }), it('smoker', 96, 384, { v: '↗' }), it('bait', 992, 384, { v: 3 }), it('hang', 640, 256, { v: -1 }), it('saw', 256, 416, { v: 1 }),
    it('shroom', 448, 416), it('branch', 736, 192), it('balloon', 608, 160, { v: 6 }), it('tarp', 832, 192), it('rain', 704, 128), it('hbox', 896, 416, { v: 3 }), it('tree', 128, 224), it('pit', 960, 448),
    it('web', 256, 128, { w: 96, h: 128 }), it('fruit', 480, 160)] };
  const L = vm.runInContext('HN.fromDesign', ctx)(D, 3), r = HN.sim(L, [[[700, 300], [760, 300]]]), chk = vm.runInContext('HN.myCheck', ctx)(D), cs = Object.keys(vm.runInContext('HN_CS', ctx));
  const csBad = cs.filter(k => { const L2 = vm.runInContext('HN.fromDesign', ctx)(Object.assign({}, D, { cs: k }), 3); return !L2.cs || L2.cs.k !== k || typeof L2.cs.f(r, L2) !== 'boolean'; });
  if (HN.eels(L).length !== 2 || !(r.t > 0) || csBad.length) { bad++; console.log('✗ 自訂關卡自我檢查:', HN.eels(L).length, '隻花園鰻,模擬', r.t, '毫秒', csBad.length ? '條件做不出來:' + csBad : ''); }
  else console.log('自訂關卡自我檢查 ✓(' + D.items.length + ' 個機關、2 隻花園鰻,模擬 ' + (r.t / 1000).toFixed(1) + ' 秒' + (r.win ? '過關' : '輸:' + r.why) + ';檢查:' + (chk.join('、') || '沒問題') + ')');
} catch (e) { bad++; console.log('✗ 自訂關卡自我檢查出錯:', e.message); }
const zm = zhuyinMissing(); if (zm.length) { bad++; console.log('✗ 注音缺字(補進 zhuyin4.js):' + zm.join('')); }
const tun = maxStep >= HN.LW + HN.WR;
console.log(`共 ${n} 關,有問題 ${bad} 項${warn ? `(第 ${V2 + 1} 關以後還有 ${warn} 關 ⚠,第 7 批處理)` : ""};蜂每步最多飛 ${maxStep.toFixed(1)} 像素(上限 ${HN.LW + HN.WR})${tun ? ' ✗ 可能穿牆' : ' ✓'};注音${zm.length ? '缺 ' + zm.length + ' 字 ✗' : ' ✓'};耗時 ${((Date.now() - t0) / 1000).toFixed(1)} 秒`);
process.exit(bad || tun ? 1 : 0);
