// 守護家園表情符號小圖快取的測試(電腦裡的 Chrome 無頭模式):命中、只收純表情符號、上限、不切到字形、位置和直接畫字一樣;node tools/gd_sprite_test.js
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const CH = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].find(p => p && fs.existsSync(p));
if (!CH) { console.log('找不到 Chrome,沒有測'); process.exit(1); }
const src = fs.readFileSync(path.join(__dirname, '../guard_ui.js'), 'utf8'), cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error('guard_ui.js 找不到 ' + a); return src.slice(i, j); };
const code = cut('const GD_SPR =', 'GAMES.guard ='), lab = cut('const gk =', 'const ring =');      // 直接測遊戲裡的那一段程式
const test = mkLabel => {
  const bad = [], ok = (c, m) => { if (!c) bad.push(m); }, W = 200;
  const cv = k => { const c = document.createElement('canvas'); c.width = c.height = W * k; const g = c.getContext('2d', { willReadFrequently: true }); g.setTransform(k, 0, 0, k, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; return g; };
  /** 有顏色的範圍 [左, 上, 右, 下] 和不透明度總和 */
  const box = g => { const { width: w, height: h } = g.canvas, d = g.getImageData(0, 0, w, h).data, b = [w, h, -1, -1]; let sum = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 8) { const p = (i - 3) / 4, x = p % w, y = (p - x) / w; b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); sum += d[i]; } return { b, sum }; };
  const a = gdSprite('🐜', 30, 2, 1); ok(a && gdSprite('🐜', 30, 2, 1) === a && GD_SPR.size === 1, '同一個沒有命中'); ok(gdSprite('🐜', 30, 3, 1) !== a, '倍率變了沒有重建');
  ['+🏅5', '⭐4', '💤12', '×3', '+8', 'Miss', '💚+5', '✔', '✖', '⏸'].forEach(t => ok(gdSprite(t, 20, 2, 1) === null, t + ' 不該進快取'));
  ['🐜', '🛢️', '⚠️', '🧑‍🌾', '⚡', '🪤✅'].forEach(t => {
    const s = gdSprite(t, 30, 2, 1); if (!s) return ok(false, t + ' 沒有進快取'); const q = box(s.getContext('2d')).b; ok(q[2] > 0 && q[0] > 0 && q[1] > 0 && q[2] < s.width - 1 && q[3] < s.height - 1, t + ' 被切到 ' + q);
    for (const k of [1, 2, 2.6]) for (const [sz, x, y, fill] of [[30, 100, 100, '#000'], [22.7, 90.3, 110.8, 'rgba(60,45,20,.42)'], [15, 61.5, 77.2, '#fff']]) {
      const g1 = cv(k), g2 = cv(k); g1.fillStyle = g2.fillStyle = fill; g1.font = sz + 'px sans-serif'; g1.fillText(t, x, y); mkLabel(g2)(t, x, y, sz);
      const A = box(g1), B = box(g2), d = Math.max(...A.b.map((v, i) => Math.abs(v - B.b[i]))); ok(d <= 2, `${t} ${sz}px ${k} 倍位置差 ${d} 像素`); ok(Math.abs(A.sum / B.sum - 1) < .08, `${t} ${sz}px ${k} 倍濃淡不同 ${(B.sum / A.sum).toFixed(2)}`);
    }
  });
  for (let i = 0; i < 500; i++) gdSprite('🐜', 10 + i / 10, 1, 1); ok(GD_SPR.size === GD_SPR_MAX, '超過上限 ' + GD_SPR.size); ok(gdSprite('🐜', 59.9, 1, 1) === [...GD_SPR.values()].pop(), '最新的被丟掉了'); return bad;
};
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gds-')), f = path.join(dir, 't.html');
fs.writeFileSync(f, `<!DOCTYPE html><meta charset="utf-8"><body><script>let R;try{(0,eval)(${JSON.stringify(code.replace(/const /g, 'var '))});R=(${test})(g=>{${lab}return label;});}catch(e){R=['測試中斷 '+(e.stack||e)];}document.body.innerHTML='<pre id="__res"></pre>';document.querySelector('pre').textContent=JSON.stringify(R);</script></body>`);
const out = execFileSync(CH, ['--headless=new', '--disable-gpu', '--no-first-run', '--dump-dom', '--user-data-dir=' + path.join(dir, 'ud'), 'file:///' + f.replace(/\\/g, '/')], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 60000 });
const m = /<pre id="__res">([\s\S]*?)<\/pre>/.exec(out), bad = m ? JSON.parse(m[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')) : ['沒有結果'];
try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { }
console.log(bad.length ? '✗ 小圖快取\n  ' + bad.slice(0, 15).join('\n  ') : '✓ 小圖快取:命中、上限、不切字、位置'); process.exit(bad.length ? 1 : 0);
