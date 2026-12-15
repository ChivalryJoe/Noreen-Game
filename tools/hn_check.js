// 虎頭蜂來了!關卡自動驗證(全物理版、沒有釘子;關卡是最初的 48 關,只有滾石的石架改成斜坡)。用法:
//   node tools/hn_check.js            全部關卡
//   node tools/hn_check.js 1-8 12     只看指定的關
//   node tools/hn_check.js 5 -v       多印每一種畫法的結果
//   node tools/hn_check.js -q         不跑包法和機關(比較快)
// 每一關要:
//   1. 什麼都不畫一定輸。
//   2. 參考解(ref)原樣和 4 種「手抖」版本(每個點偏 ±3 像素、整筆偏 ±4 像素)全都過關,而且 ref 沒有被禁畫區切掉。
//   3. ref 墨水不超過一半(拿得到「墨水用不到一半」那顆星)。
//   4. 創意解(cref,沒有就用 ref)拿得到創意星。
//   5. 關卡要教的「錯誤畫法」(fail)一定要輸。
// 另外列出(只供參考,不算錯):
//   包法:不看關卡、直接把小鰻包起來的幾種形狀(屋頂、ㄇ字、半圓、大半圓、兩層屋頂)有哪些也能過。
//   機關:把這一關的機關(石頭、煙霧機、誘捕瓶、風)拿掉一種,ref 還會不會過。
const vm = require('vm'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const ctx = vm.createContext({ Math, console });
for (const f of ['vendor/planck.min.js', 'hornet.js', 'hornet_lv.js']) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
vm.runInContext('this.HN = HN;', ctx);
const HN = ctx.HN, args = process.argv.slice(2), verbose = args.includes('-v'), quick = args.includes('-q');
// 防穿牆:量每一步蜂最多飛幾像素,超過 LW+WR(蜂穿過一條線要走的一半)就算錯
let maxStep = 0; const step0 = HN.step; HN.step = W => { step0(W); W.wasps.forEach(w => { if (w.b) { const v = w.b.getLinearVelocity(); maxStep = Math.max(maxStep, Math.hypot(v.x, v.y) * HN.PX * HN.DT); } }); };
const pick = new Set(); args.filter(a => /^\d/.test(a)).forEach(a => { const [x, y] = a.split('-').map(Number); for (let n = x; n <= (y || x); n++) pick.add(n); });
const shake = (lines, k) => { const R = HN.rnd(1000 + k); return lines.map(pl => { const sx = (R() - .5) * 8, sy = (R() - .5) * 8; return pl.map(p => [p[0] + sx + (R() - .5) * 6, p[1] + sy + (R() - .5) * 6]); }); };
const st = r => ({ t: r.t, near: r.near, ink: r.ink, strokes: r.strokes, kills: r.kills, squash: r.squash, alarms: r.alarms, holes: r.holes, trapped: r.trapped, total: r.total });
const fmt = r => (r.win ? '過' : '輸' + (r.why ? '(' + r.why + ')' : '')) + ` t=${(r.t / 1000).toFixed(1)}s 墨水${Math.round(r.ink)} 蜂${r.total} 殺${r.kills}+${r.squash} 捕${r.trapped} 洞${r.holes} 警${r.alarms}`;
// 不看關卡的「包起來」畫法
const cheese = L => {
  const x = L.ex, y = L.ey, arc = r => Array.from({ length: 25 }, (_, i) => [x + Math.cos(Math.PI + Math.PI * i / 24) * r, y - 10 + Math.sin(Math.PI + Math.PI * i / 24) * r]);
  const roof = (w, h) => [[x - w, y - 10], [x, y - h], [x + w, y - 10]];
  return { 屋頂: [roof(110, 150)], ㄇ字: [[[x - 85, y - 10], [x - 85, y - 125], [x + 85, y - 125], [x + 85, y - 10]]], 半圓: [arc(90)], 大半圓: [arc(130)], 兩層屋頂: [roof(110, 150), roof(150, 200)] };
};
const MECH = { rocks: '石頭', smokers: '煙霧機', baits: '誘捕瓶', winds: '風' };
let bad = 0, n = 0; const t0 = Date.now();
HN.LV.forEach((L, k) => {
  if (pick.size && !pick.has(k + 1)) return; n++;
  const flags = [], out = [], none = HN.sim(L, []);
  if (none.win) flags.push('不畫也過');
  const ref = L.ref || [], r0 = HN.sim(L, ref), vs = [1, 2, 3, 4].map(i => HN.sim(L, shake(ref, i + k * 10)));
  if (!r0.win) flags.push('參考解輸:' + r0.why);
  const vl = vs.filter(r => !r.win).length; if (vl) flags.push(`手抖版輸 ${vl}/4`);
  const pct = r0.ink / L.ink;
  if (pct > .5 + 1e-6) flags.push(`參考解墨水 ${Math.round(pct * 100)}%(超過一半,拿不到省墨水星)`);
  const cr = L.cref ? HN.sim(L, L.cref) : r0;
  if (!(cr.win && L.cs.f(st(cr), L))) flags.push('創意星沒拿到(' + L.cs.t + ')');
  const fl = (L.fail || []).map(f => HN.sim(L, f)), fw = fl.filter(r => r.win).length; if (fw) flags.push(`錯誤畫法竟然過了 ${fw}/${fl.length}`);
  if (HN.clean(L, ref).lines.length !== ref.length) flags.push('參考解有一段畫不出來(禁畫區或地形)');
  const info = [];
  if (!quick) {
    const ch = cheese(L), won = [];
    Object.entries(ch).forEach(([nm, ls]) => { const r = HN.sim(L, ls); out.push(['包法 ' + nm, r]); if (r.win) won.push(nm); });
    if (won.length) info.push('包起來也過:' + won.join('、'));
    const mech = L.mech || Object.keys(MECH).filter(m => (L[m] || []).length), lazy = [];
    mech.forEach(m => { const r = HN.sim(Object.assign({}, L, { [m]: [] }), ref); out.push(['拿掉' + MECH[m], r]); if (r.win) lazy.push(MECH[m]); });
    if (lazy.length) info.push('拿掉' + lazy.join('、') + '也過');
  }
  if (flags.length) bad++;
  console.log(String(k + 1).padStart(2), (HN.CH[L.ch].n + '·' + L.t).padEnd(14, ' '), `墨水 ${Math.round(r0.ink)}/${L.ink}(${Math.round(pct * 100)}%)`, flags.length ? '✗ ' + flags.join(';') : '✓', info.length ? '  〔' + info.join(';') + '〕' : '');
  if (verbose) {
    console.log('   不畫:', fmt(none)); console.log('   參考:', fmt(r0)); vs.forEach((r, i) => console.log('   手抖' + (i + 1) + ':', fmt(r)));
    if (L.cref) console.log('   創意:', fmt(cr)); fl.forEach((r, i) => console.log('   錯誤' + (i + 1) + ':', fmt(r))); out.forEach(([nm, r]) => console.log('   ' + nm + ':', fmt(r)));
  }
});
const tun = maxStep >= HN.LW + HN.WR;
console.log(`共 ${n} 關,有問題 ${bad} 關;蜂每步最多飛 ${maxStep.toFixed(1)} 像素(上限 ${HN.LW + HN.WR})${tun ? ' ✗ 可能穿牆' : ' ✓'};耗時 ${((Date.now() - t0) / 1000).toFixed(1)} 秒`);
process.exit(bad || tun ? 1 : 0);
