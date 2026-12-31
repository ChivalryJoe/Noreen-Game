// 整地:丘陵、山、盆地;不能蓋的地方都說得出原因;房子不會自己搬走;編輯地圖和 3D 左右一致
module.exports = async (page, ok, H) => {
  await H.open('home');
  const r = await H.ev(() => {
    const { initial, change, why, pin, shapes } = PAGE.home.rules, N = TOWN_N, out = {}, J = JSON.stringify, copy = v => JSON.parse(J(v)), at = (m, a, b) => m.cells[a + b * N];
    const flat = () => { const m = initial(); m.cells = m.cells.map(() => [0, '']); m.put = {}; return m; };
    // 三種地形的樣子
    let m = flat(); out.丘陵 = change(m, 6, 6, 'hill') && at(m, 6, 6)[0] === 2 && at(m, 7, 7)[0] === 1 && at(m, 8, 6)[0] === 0;
    m = flat(); at(m, 7, 6)[1] = 'tree'; at(m, 6, 7)[1] = 'road'; out.山 = change(m, 6, 6, 'mountain') && at(m, 6, 6)[0] === 4 && at(m, 8, 6)[0] === 1 && J(at(m, 7, 6)) === '[3,"tree"]' && J(at(m, 6, 7)) === '[3,"road"]';
    m = flat(); m.cells.forEach(c => { c[0] = 2; }); change(m, 6, 6, 'mountain'); out.高地上也是一座山 = at(m, 6, 6)[0] === 6 && at(m, 8, 6)[0] === 3;
    m = flat(); at(m, 6, 6)[0] = 2; out.盆地 = change(m, 6, 6, 'basin') && [5, 6, 7].every(a => [5, 6, 7].every(b => at(m, a, b)[0] === 0)) && [[4, 6], [8, 6], [6, 4], [6, 8]].every(([a, b]) => at(m, a, b)[0] === 2) && at(m, 9, 6)[0] === 1;
    // 河和海不動、房子腳下保持平的
    m = flat(); for (let b = 0; b < N; b++) at(m, 7, b)[0] = -1; at(m, 5, 6)[1] = 'sea'; at(m, 5, 6)[0] = -1; change(m, 6, 6, 'mountain'); out.河和海留著 = at(m, 7, 6)[0] === -1 && at(m, 5, 6)[0] === -1 && at(m, 6, 6)[0] === 4;
    m = flat(); m.put = { shop: [8, 6, 0] }; change(m, 5, 6, 'mountain'); out.房子旁邊 = [7, 8, 9].every(a => [5, 6, 7].every(b => at(m, a, b)[0] === 0)) && at(m, 6, 6)[0] === 3;
    // 每一種不能蓋的原因
    m = flat(); at(m, 20, 20)[1] = 'sea'; at(m, 20, 20)[0] = -1; for (let a = 4; a < 9; a++) for (let b = 4; b < 9; b++) at(m, a, b)[0] = -1; m.put = { shop: [14, 14, 0] }; at(m, 11, 6)[1] = 'tree'; at(m, 11, 8)[0] = 1; at(m, 13, 5)[1] = 'stone'; at(m, 26, 25)[1] = 'lamp';
    const no = [[1, 1, 'mountain', '邊邊'], [0, 0, 'hill', '邊邊'], [2, 9, 'basin', '邊邊'], [20, 20, 'hill', '海'], [6, 6, 'mountain', '水'], [14, 14, 'hill', '房子'], [20, 20, 'road', '海'], [14, 15, 'tree', '房子'], [6, 6, 'tree', '平地'], [11, 6, 'bridge', '水上'], [11, 6, 'water', '收起'], [-1, 5, 'tree', '外面'], [6, 6, 'ranch', '水'], [0, 9, 'ranch', '邊邊'], [15, 15, 'ranch', '太近'], [12, 6, 'ranch', '有路'], [25, 25, 'ranch', '裝飾']];
    out.原因 = no.filter(([a, b, t, w]) => { const was = J(m); return !why(m, a, b, t).includes(w) || change(m, a, b, t) || J(m) !== was; }).map(String).join(' ') || true;
    out.可以就沒有原因 = why(m, 28, 28, 'mountain') === '' && why(m, 11, 6, 'hill') === '' && why(m, 6, 6, 'flat') === '';
    m = flat(); for (let i = 0; i < 9; i++) change(m, 6, 6, 'hill'); out.蓋滿了會說 = why(m, 6, 6, 'hill').includes('蓋好') && at(m, 6, 6)[0] === 4;
    // 路和水
    m = flat(); at(m, 6, 6)[0] = -1; change(m, 6, 6, 'stone'); change(m, 7, 6, 'road'); change(m, 7, 6, 'water'); out.路過水變小橋 = at(m, 6, 6)[1] === 'bridge' && at(m, 7, 6)[1] === 'bridge'; change(m, 6, 6, 'flat'); out.填平變回路 = J(at(m, 6, 6)) === '[0,"road"]';
    // 固定位置:剛記下時和自動算的一樣,怎麼整地都不搬家,而且每一棟還是走得到
    const rnd = (s => () => (s = Math.imul(s, 1103515245) + 12345 >>> 0) / 4294967296)(11), spots = m => Object.fromEntries(Meadow.locations(m).map(s => [s.k, [s.x, s.z, s.yaw, s.entry, s.small, s.home, s.public, s.resident, s.service].map(v => v ?? 0)]));
    m = initial(); const was = spots(m); pin(m); out.記下的位置一樣 = Object.keys(was).filter(k => J(was[k]) !== J(spots(m)[k])).join() || true; const kinds = Object.keys(shapes), bad = [];
    for (let t = 1; t < 4; t++) { const c = copy(m); for (let i = 0; i < t * 40; i++) change(c, Math.floor(rnd() * N), Math.floor(rnd() * N), kinds[Math.floor(rnd() * 3)]); if (J(spots(c)) !== J(was)) bad.push('搬走了'); const nav = Meadow.navigation(c), stops = Meadow.destinations(c, nav); nav.sites.filter(s => !stops.some(d => d.key === s.k)).forEach(s => bad.push(t + s.k)); if (!Gearworks.spot(c, nav, [54, 42], Meadow.route)) bad.push('老工廠'); }
    out.亂蓋山以後每棟都在原位也走得到 = bad.join() || true; return out;
  });
  for (const k in r) ok(r[k] === true, k + ' ' + (r[k] === true ? '' : JSON.stringify(r[k])));
  // 真的拖一次
  await H.tap('.vl-build'); ok(await H.ev(() => document.querySelectorAll('.vl-other canvas').length) === Object.keys(await H.ev(() => T.village.put)).length, '每一棟都畫在編輯地圖上');
  await H.tap('.tools-land'); await H.look('整地工具'); await H.tap('.pick-mountain'); await H.look('整地提示'); const cells = () => H.ev(() => JSON.stringify(T.village.cells)), was = await cells(), spot = await H.ev(() => { const m = T.village, { why } = PAGE.home.rules; for (let a = 14; a < 24; a++) for (let b = 12; b < 20; b++) if (a + b > 29 && a + b < 39 && !why(m, a, b, 'mountain') && m.cells[a + b * TOWN_N][0] === 0) return [a, b]; });
  const xy = ([a, b]) => [512 + (b - a) * 22 * 1.55, 336 + (a + b - 34) * 13 * 1.55], [x, y] = xy(spot);
  await page.mouse.move(x + 60, y); await page.mouse.down(); await page.mouse.move(x, y, { steps: 3 }); ok(await cells() === was, '放開以前只是預覽'); await page.mouse.up(); await H.wait(60); const top = await H.ev(([a, b]) => T.village.cells[a + b * TOWN_N][0], spot); ok(top === 4, '放開就蓋好一座山 ' + top);
  await H.tap('.undo'); ok(await cells() === was, '復原'); await H.tap('.redo');
  const say = async (t, [a, b]) => { await H.tap('.tools-deco'); await H.tap('.pick-' + t); const [u, v] = xy([a, b]); await H.ev(() => document.querySelectorAll('.toast').forEach(e => e.remove())); await H.drag([[u, v], [u + 4, v]], 1); return H.ev(() => (document.querySelector('.toast')?.textContent || '').replace(/[ㄅ-ㄩˊˇˋ˙]/g, '')); };
  const river = await H.ev(() => { const m = T.village; for (let a = 14; a < 22; a++) for (let b = 10; b < 24; b++) if ([0, 1].every(i => [-1, 0, 1].every(j => m.cells[a + i + (b + j) * TOWN_N][0] < 0 && !m.cells[a + i + (b + j) * TOWN_N][1]))) return [a, b]; for (let a = 14; a < 22; a++) for (let b = 10; b < 24; b++) if (m.cells[a + b * TOWN_N][0] < 0 && !m.cells[a + b * TOWN_N][1]) return [a, b]; });
  ok((await say('tree', river)).includes('這裡是水'), '用拖的失敗也會說原因');
  // 編輯地圖的右邊就是 3D 的右邊(3D 的 x 是格子的 b)
  ok(await H.ev(() => { const { sites, put } = T.village, X = k => parseFloat([...document.querySelectorAll('.vl-site')].find(b => b.dataset.p === k).style.left), g = (sites.farm[1] - sites.farm[0]) - (sites.clinic[1] - sites.clinic[0]); return Math.sign(X('farm') - X('clinic')) === Math.sign(g); }), '左右和 3D 一致');
  await H.tap('.finish'); ok(await H.ev(() => !!document.querySelector('.meadow') && Meadow.see().w.land.length === 9), '回到 3D 小鎮');
};
