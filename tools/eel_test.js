// 小遊戲、開始畫面的鰻和大廳一樣。node tools/eel_test.js(約 15 秒,要有 playwright)。改了 eelImage、衣服、鰻圖、開始畫面就跑
const { run } = require('./trip_test/lib');
run('eel', async ({ open, ok, wait, root }) => {
  const [pg, er] = await open(), fs = require('fs'), path = require('path');
  const r = await pg.evaluate(async () => {
    const sl = ms => new Promise(r => setTimeout(r, ms)), until = async f => { for (let i = 0; i < 100 && !f(); i++) await sl(50); return f(); };
    const px = c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data, diff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) + Math.abs(a[i + 3] - b[i + 3]) > 90) n++; return n; };
    const o = {}, A = {}; for (const k of ['a', 'b']) { S.eels[k].outfit = []; const c = eelImage(64, k); A[k] = await until(() => c.ok || c.bad) && !c.bad && px(c); o['no_' + k] = !A[k]; }
    o.two = diff(A.a, A.b); let y = 0; A.a.forEach((v, i) => { if (i % 4 === 3 && v > 200) y = Math.max(y, i / 4 / eelImage(64).width | 0); }); o.foot = y;
    const wear = []; await Promise.all(Object.keys(OUTFIT).map(async n => { S.eels.a.outfit = [n]; const c = eelImage(64, 'a'); await until(() => c.ok || c.bad); if (c.bad || diff(px(c), A.a) < 15) wear.push(n); })); o.wear = wear;
    S.eels.a.outfit = ['皇冠']; const G = document.createElement('canvas'); G.width = G.height = 100; const g = G.getContext('2d'); drawEel(g, { bad: 1 }, 50, 90, 64); o.back = px(G).some(v => v); g.clearRect(0, 0, 100, 100); drawEel(g, {}, 50, 90, 64); o.load = px(G).some(v => v);
    const dom = {}; for (const k of ['ferry', 'parking']) { const s = mgState(); (s.seen = s.seen || {})[k] = 1; mgPlay(k, 1); await sl(300); dom[k] = document.querySelectorAll('#play .eel.eimg:not(.noimg)').length; } o.dom = dom;
    let n = 0; const f = drawEel; drawEel = (...a) => { if (a[1] && a[1].ok) n++; return f(...a); }; const cv = {}; for (const k of ['bubble', 'bridge']) { n = 0; mgState().seen[k] = 1; mgPlay(k, 1); await until(() => n > 0); cv[k] = n > 0; } o.cv = cv;
    const ph = todPhase, st = {}; for (const p of ['morning', 'day', 'dusk', 'night']) for (const [q, fn] of [['start', () => start()], ['pick', () => pick('小明')]]) { todPhase = () => p; localStorage.setItem('eel_names', '["小明","安安"]'); fn(); await sl(250); const im = stage.querySelector('.bgimg'); const E = [...stage.querySelectorAll('.eelw')].map(e => e.getBoundingClientRect()), B = [...stage.querySelectorAll('.btn,input')].map(e => e.getBoundingClientRect()); if (!im || !im.src.includes('home_' + p) || !im.naturalWidth || E.some(a => B.some(b => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom))) st[p + q] = 1; } todPhase = ph; o.st = Object.keys(st); return o;
  });
  ok(!r.no_a && !r.no_b && r.two > 500, '兩隻鰻都畫得出來,而且不一樣'); ok(r.foot >= 184 && r.foot <= 191, '尾巴貼齊底邊 ' + r.foot + '/191'); ok(!r.wear.length, '每一件衣服都穿得上 ' + r.wear.join());
  ok(r.back && !r.load, '圖載不到有備援;還在載入時不畫舊的鰻'); ok(r.dom.ferry === 1 && r.dom.parking === 1, '動物過河、停車場 ' + JSON.stringify(r.dom)); ok(r.cv.bubble && r.cv.bridge, '泡泡魚、虎頭蜂 ' + JSON.stringify(r.cv)); ok(!r.st.length, '開始畫面、選鰻:4 種時段的背景,鰻不擋按鈕 ' + r.st);
  const size = f => { const b = fs.readFileSync(path.join(root, f)); return b.readUInt32BE(16) + 'x' + b.readUInt32BE(20); }, h = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  ok(size('icon-512.png') === '512x512' && size('icon-192.png') === '192x192' && size('apple-touch-icon.png') === '180x180', '圖示尺寸'); ok(fs.existsSync(path.join(root, 'og.jpg')) && h.includes('og:image" content="https://chivalryjoe.github.io/Noreen-Game/og.jpg'), '網址預覽圖');
  ok(!er.length, '沒有錯誤 ' + er.slice(0, 3));
});
