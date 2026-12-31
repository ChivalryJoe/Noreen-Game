// 蓋房子：蓋、搬、換樣子、取名、住戶、收起；雙鰻的家不能拆；滿 12 棟以後每一棟都走得到
module.exports = async (page, ok, H) => {
  const E = H.ev, tap = H.tap, plain = s => s.replace(/[ㄅ-ㄩˊˇˋ˙]/g, '');
  await H.open('home');
  const r = await E(() => {
    const R = PAGE.home.rules, { initial, pin, build, moveInto, collect, attempt, change, why, lost, nextId, homeOf, MOST } = R, N = TOWN_N, out = {}, J = JSON.stringify, at = (m, a, b) => m.cells[a + b * N];
    const spots = m => Object.fromEntries(Meadow.locations(m).map(s => [s.k, s])), house = () => ({ type: 'cottage', roof: 1 });
    const base = initial(); out.一開始沒有房子 = !base.houses; pin(base); out.一開始每棟都走得到 = lost(base).join() || true;
    const free = m => { for (let a = 1; a < N - 1; a++) for (let b = 1; b < N - 1; b++) { m.houses = { ...m.houses, t: house() }; m.put.t = [-9, -9, 0]; const no = why(m, a, b, 't'); delete m.houses.t; delete m.put.t; if (!no && at(m, a, b)[1] !== 'sea') return [a, b]; } };
    // 蓋下去:樹收起來、地弄平;路、水、別的房子會擋
    let m = JSON.parse(J(base)); m.cells = m.cells.map(() => [0, '']); m.put = {}; at(m, 6, 6)[1] = 'tree'; at(m, 7, 7)[0] = 2; at(m, 5, 5)[1] = 'flower';
    out.收樹整平 = build(m, 'house-1', 6, 6, 1, house()) && [5, 6, 7].every(a => [5, 6, 7].every(b => J(at(m, a, b)) === '[0,""]')) && J(m.put['house-1']) === '[6,6,1]';
    at(m, 12, 6)[1] = 'road'; at(m, 20, 6)[0] = -1; at(m, 25, 6)[1] = 'lamp'; m.houses.q = house(); m.put.q = [-9, -9, 0];
    out.原因 = [[12, 6, '有路'], [20, 6, '水上'], [25, 6, '裝飾'], [8, 6, '太近'], [0, 6, '邊邊']].filter(([a, b, w]) => !why(m, a, b, 'q').includes(w) || change(m, a, b, 'q')).join() || true;
    out.原地轉方向 = why(m, 6, 6, 'house-1') === '' && change(m, 6, 6, 'house-1', 3) && m.put['house-1'][2] === 3;
    // 蓋滿 12 棟
    m = JSON.parse(J(base)); let n = 0; for (let a = 1; a < N - 1 && n < MOST; a++) for (let b = 1; b < N - 1 && n < MOST; b++) { const next = attempt(m, x => build(x, 'house-' + (n + 1), a, b, n % 4, house())); if (next) { m = next; n++; } }
    out.蓋得滿 = n === MOST || n; out.第13棟不行 = !build(JSON.parse(J(m)), 'house-13', 1, 1, 0, house()); out.蓋滿還是走得到 = lost(m).join() || true;
    // 12 位居民都搬進去,再全部收起來
    TownResidents.ids.forEach((id, i) => { m = attempt(m, x => moveInto(x, 'house-' + (i + 1), id)) || m; }); let s = spots(m);
    out.都搬進去 = TownResidents.ids.every((id, i) => homeOf(m, id) === 'house-' + (i + 1) && s['resident-' + id].id === 'house-' + (i + 1) && !m.put['resident-' + id]); out.搬家後走得到 = lost(m).join() || true; out.地點沒有重複 = new Set(Meadow.locations(m).map(s => s.k)).size === Meadow.locations(m).length;
    const full = J(m); m = attempt(m, x => moveInto(x, 'house-1', 'otter')); out.換一家住 = homeOf(m, 'otter') === 'house-1' && !m.houses['house-2'].who && !!m.put['resident-rabbit'];
    m = JSON.parse(full); for (let i = 1; i <= MOST; i++) m = attempt(m, x => collect(x, 'house-' + i)) || m; out.收起後都回小屋 = !Object.keys(m.houses).length && TownResidents.ids.every(id => J(m.put['resident-' + id]) === J(base.put['resident-' + id]));
    // 小屋原本的位置被蓋掉了,就另外找地方
    m = attempt(base, x => { const [a, b] = free(x); return build(x, 'house-1', a, b, 0, house()) && moveInto(x, 'house-1', 'rabbit'); }); const back = m.houses['house-1'].back; at(m, back[0], back[1])[0] = -1; m = attempt(m, x => collect(x, 'house-1')); out.小屋另外找地方 = !!m.put['resident-rabbit'] && J(m.put['resident-rabbit']) !== J(back);
    // 其他建築也能搬;做不到的事不會改到地圖
    const [a, b] = free(base), was = J(base); out.每種建築都能搬 = Object.keys(base.put).filter(k => !change(JSON.parse(was), a, b, k)).join() || true; out.試做不改原圖 = !attempt(base, () => false) && J(base) === was;
    // 壞掉的造型和顏色有備用;用過的名字不會被新房子接收
    out.備用樣子 = R.style({ type: 'xx', roof: 99 }).model === R.style({ type: 'cottage', roof: 0 }).model; const signs = T.signs; T.signs = { 'house-4': { name: '舊名字' } }; out.編號不重複 = nextId({ houses: { 'house-2': house() } }) === 'house-5'; T.signs = signs; return out;
  });
  for (const k in r) ok(r[k] === true, k + ' ' + (r[k] === true ? '' : JSON.stringify(r[k])));
  // 真的蓋一棟
  await tap('.vl-build'); await H.look('三大類'); ok(plain(await E(() => document.querySelector('.vl-dock').textContent)).startsWith('房子'), '房子排第一');
  await tap('.tools-house'); await H.look('房子選單'); await tap('.vl-houses .new'); await H.look('挑造型'); ok(await E(() => document.querySelectorAll('.vl-type canvas').length === Object.keys(PAGE.home.rules.types).length), '造型有圖');
  ok(await E(() => { const m = Meadow.models(), R = PAGE.home.rules; return Object.values(R.types).every(({ model, roof }) => { const old = m[model].attributes.color, now = m[model + '/' + R.roofs[roof][1]].attributes.color; let dyed = 0, same = true; for (let i = 0; i < old.count; i++) old.getW(i) ? same &&= old.getX(i) === now.getX(i) : dyed += now.getW(i) === 1; return same && dyed > 0; }); }), '只有屋頂換顏色'); for (const [i, roof] of (await E(() => Object.values(PAGE.home.rules.types).map(t => t.roof))).entries()) { await tap('.vl-type', i); ok(await E(roof => document.querySelectorAll('.vl-roof')[roof].getAttribute('aria-pressed') === 'true', roof), '沒挑顏色時用造型自己的顏色 ' + i); }
  await tap('.vl-roof', 4); await tap('.vl-type', 0); ok(await E(() => document.querySelectorAll('.vl-roof')[4].getAttribute('aria-pressed') === 'true'), '挑過的顏色換造型也留著'); await tap('.vl-styler .done');
  ok(await E(() => document.querySelector('.confirm').disabled), '還沒選位置不能蓋'); await H.look('放房子');
  const spot = await E(() => { const m = T.village; for (let a = 11; a < 25; a++) for (let b = 9; b < 25; b++) { if (Math.abs(b - a) > 9 || a + b < 28 || a + b > 40) continue; const c = JSON.parse(JSON.stringify(m)); if (m.cells[a + b * TOWN_N][0] === 0 && PAGE.home.rules.attempt(c, x => PAGE.home.rules.build(x, 'house-1', a, b, 1, { type: 'cottage', roof: 4 }))) return [a, b]; } });
  ok(!!spot, '畫面中間有空地'); const [a, b] = spot; await page.mouse.click(512 + (b - a) * 22 * 1.55, 336 + (a + b - 34) * 13 * 1.55); await H.wait(60); ok(await E(() => !!document.querySelector('.vl-ghost canvas') && !document.querySelector('.confirm').disabled), '先看到半透明的房子'); await tap('.flip'); await tap('.confirm');
  ok(await E(([a, b]) => JSON.stringify([T.village.houses, T.village.put['house-1']]) === JSON.stringify([{ 'house-1': { type: 'cottage', roof: 4 } }, [a, b, 1]]), spot), '蓋好了'); await H.look('房子卡片');
  await tap('.vl-card .rename'); await page.locator('.vl-edit input').fill('海風小屋'); await tap('.apply'); ok(await E(() => Meadow.siteName('house-1') === '海風小屋'), '取名字');
  // 在地圖上點房子,請蹦蹦來住
  const tapHouse = async () => { await page.mouse.click(...await E(() => { const c = document.querySelector('.vl-land').getBoundingClientRect(), m = T.village.put['house-1'], o = [...document.querySelectorAll('.vl-other')].find(e => e.textContent.replace(/[ㄅ-ㄩˊˇˋ˙]/g, '') === '海風小屋'); return [c.left + parseFloat(o.style.left), c.top + parseFloat(o.style.top)]; })); await H.wait(80); };
  await tapHouse(); await tap('.vl-card .lodger'); await H.look('選住戶'); await tap('.ch', 0); await H.wait(80); ok(await E(() => T.village.houses['house-1'].who === 'rabbit' && !T.village.put['resident-rabbit'] && Meadow.siteName('resident-rabbit') === '海風小屋'), '蹦蹦搬進來');
  await tap('.undo'); ok(await E(() => !T.village.houses['house-1'].who && !!T.village.put['resident-rabbit']), '復原搬家'); await tap('.redo');
  // 雙鰻的家:可以換樣子,沒有收起
  await tap('.tools-house'); await tap('[data-site="eelhome"]'); ok(await E(() => !document.querySelector('.collect') && !!document.querySelector('.restyle')), '雙鰻的家不能拆'); await tap('.restyle'); await tap('.vl-roof', 5); await tap('.vl-styler .done'); ok(await E(() => T.village.houses.eelhome.roof === 5 && Meadow.siteName('eelhome') === '雙鰻的家'), '雙鰻的家換顏色');
  // 搬別的建築
  await tap('.tools-house'); await tap('[data-site="shop"]'); ok(await E(() => !!document.querySelector('.vl-ghost canvas')), '雜貨舖也能搬'); await tap('.flip'); const turn = await E(() => T.village.put.shop[2]); await tap('.confirm'); ok(await E(t => T.village.put.shop[2] === (t + 1) % 4 || !!document.querySelector('.toast'), turn), '轉方向'); if (await E(() => !!document.querySelector('.cancel'))) await tap('.cancel');
  // 回 3D:走到門口進去看到住戶的家,重新載入還在
  await tap('.finish'); ok(await E(() => { const t = Meadow.see().targets.find(t => t.k === 'resident-rabbit'); return !!t && t.resident === 'rabbit' && !t.tiny && t.a.geometry === Meadow.models()[PAGE.home.rules.types.cottage.model + '/' + PAGE.home.rules.roofs[4][1]]; }), '3D 看得到房子');
  // 每一種造型:大小、面數、門口淨空都合規定,換上去 3D 也看得到
  ok(await E(() => { const m = Meadow.models(); return Object.values(PAGE.home.rules.types).map(({ name, model }) => { const g = m[model]; if (!g) return name + '沒有模型'; g.computeBoundingBox(); const { min, max } = g.boundingBox, n = g.index.count / 3; return min.x < -3.96 || max.x > 3.65 || min.z < -2 || max.z > 2.4 || min.y < -.1 || max.y > 5.3 || n > 8300 ? name + JSON.stringify([min, max, n]) : ''; }).join(''); }) === '', '造型的大小和面數');
  for (const type of await E(() => Object.keys(PAGE.home.rules.types))) ok(await E(type => { T.village.houses['house-1'].type = type; T.village = JSON.parse(JSON.stringify(T.village)); go('home'); const { rules } = PAGE.home, t = Meadow.see().targets.find(t => t.k === 'resident-rabbit'); return !!t && t.a.geometry === Meadow.models()[rules.types[type].model + '/' + rules.roofs[4][1]]; }, type), '3D 看得到 ' + type);
  await E(() => { T.village.houses['house-1'].type = 'cottage'; T.village = JSON.parse(JSON.stringify(T.village)); go('home'); });
  await tap('.vl-menu'); await H.look('抽屜有我蓋的房子'); await tap('.vl-drawer .shut'); await H.enter('resident-rabbit'); ok(await E(() => !!document.querySelector('.rh-home')), '進去是蹦蹦的家'); await tap('.wx');
  await E(() => { saveNow(); loadT(); go('home'); }); ok(await E(() => T.village.houses['house-1'].who === 'rabbit'), '重新載入還在');
  // 收起房子,空房子在 3D 點了會開卡片
  await E(() => { T.village.houses['house-1'].who = undefined; T.village = JSON.parse(JSON.stringify(T.village)); go('home'); }); await H.enter('house-1'); ok(await E(() => !!document.querySelector('.vl-card')), '空房子打開卡片'); await tap('.vl-card .collect'); await H.look('收起前問一次'); await H.talk([0]); await H.wait(100); ok(await E(() => !T.village.houses['house-1'] && !T.village.put['house-1'] && !!document.querySelector('.meadow') && !Meadow.see().targets.some(t => t.k === 'house-1')), '收起來了');
};
