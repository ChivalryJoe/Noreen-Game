// 「旅行去!」價格、路線、門票、停留時間(tripfare.js)。node tools/trip_test/fare.js
const fs = require('fs'), path = require('path');
const { run } = require('./lib');
run('fare', async ({ open, ok, root }) => {
  const [pg, er] = await open();
  const has = await pg.evaluate(() => typeof tripWays === 'function');
  if (!has) await pg.addScriptTag({ content: fs.readFileSync(path.join(root, 'tripfare.js'), 'utf8') });      // 還沒接進 index.html
  const r = await pg.evaluate(() => {
    const A = areas(), bad = [], far = [], jpPre = [], islPre = [], own = [], zero = [], back = [], order = [], bike = [], walk = [], water = [], train = [];
    const ISL = new Set(['lq', 'gi', 'ly', 'ph', 'jb', 'qm', 'wa', 'km', 'mn', 'mb', 'md', 'gs']);
    let n = 0, t = 0, maxT = 0, maxH = 0;
    for (const h of A) {
      S.settings.live = h.k; const t0 = performance.now(), R = LOCS.map(l => tripWays(h, l)), dt = performance.now() - t0; t += dt; maxT = Math.max(maxT, dt);
      LOCS.forEach((l, i) => {
        const W = R[i], id = h.k + '>' + l.id, mine = h.ids.includes(l.id), g = gOf(l); n++;
        if (!W.length || W.length > 3 || W.some(o => !o.seg.length)) bad.push(id + ' 沒路');
        W.forEach(o => {
          if (![o.twd, o.jpy].every(x => Number.isInteger(x) && x >= 0)) bad.push(id + ' 錢');
          if (!(o.h >= 0 && o.h < 40)) far.push(id + ' ' + o.h); maxH = Math.max(maxH, o.h);
          o.seg.forEach((s, j) => {
            if (j && o.seg[j - 1].to !== s.from) bad.push(id + ' 斷掉 ' + o.seg[j - 1].to + '/' + s.from);
            if (s.m === 'bike' && !mine) bike.push(id);
            if (s.m === 'walk' && s.km > 1.5) walk.push(id);
            if (['tra', 'hsr', 'mrt'].includes(s.m) && ISL.has(h.g) && ISL.has(g) && h.g === g) train.push(id);
          });
          if (!mine && !o.twd && !o.jpy && !o.seg.every(s => s.km > 0 && s.km <= 1.5)) zero.push(id + ' ' + o.m);
        });
        if (mine && !(W.length === 1 && !W[0].twd && !W[0].jpy)) own.push(id);
        for (let j = 1; j < W.length; j++) if (!(tfCost(W[j]) > tfCost(W[j - 1]) && W[j].h < W[j - 1].h)) order.push(id);
        if (!mine && g === 'tw' && h.g !== 'tw' && !W.every(o => o.seg.some(s => s.pre))) islPre.push(id);
        if (!mine && ISL.has(g) && g !== h.g && !W.every(o => o.seg.some(s => s.pre))) islPre.push(id);
        if (l.country === 'jp' && !W.every(o => o.seg.some(s => s.m === 'plane' && s.pre))) jpPre.push(id);
        const B = tripWays(l, h); if (B.length !== W.length || B.some((o, j) => o.twd !== W[j].twd || o.jpy !== W[j].jpy || Math.abs(o.h - W[j].h) > 1e-9 || o.way !== W[j].way)) back.push(id);
      });
    }
    // 景點到景點(抽樣)
    S.settings.live = '新北市淡水區';
    for (let i = 0; i < LOCS.length; i += 3) for (let j = 1; j < LOCS.length; j += 11) {
      const a = LOCS[i], b = LOCS[j]; if (a === b) continue; const W = tripWays(a, b), B = tripWays(b, a);
      if (!W.length || B.some((o, k) => o.twd !== W[k].twd || o.jpy !== W[k].jpy)) back.push(a.id + '<>' + b.id);
    }
    const P = (a, b) => tripWays(locBy(a), locBy(b));
    [['oldst', 'bali'], ['fort', 'bali'], ['wharf', 'bali'], ['mangrove', 'bali'], ['pier2', 'cijin'], ['shoushan', 'cijin']].forEach(([a, b]) => { if (!P(a, b).every(o => o.seg.some(s => s.m === 'ferry' && !s.pre))) water.push(a + '>' + b); });
    // 真實票價:[說明, 從, 到, 交通工具, 起點名, 終點名, 應該是]
    const real = [
      ['台鐵 台北→花蓮(兒童半價)', 'chiang', 'hualienport', 'tra', '台北站', '花蓮站', 292], ['台北公車一段(兒童)', 'chiang', 'opera', 'bus', '中正紀念堂', '台北站', 8],
      ['高鐵 台北→左營', 'chiang', 'lotus', 'hsr', '台北站', '左營站', 745], ['高鐵 台北→台中', 'chiang', 'rainbow', 'hsr', '台北站', '台中站', 350],
      ['渡輪 淡水→八里(兒童)', 'oldst', 'bali', 'ferry', '淡水渡船頭', '八里渡船頭', 20], ['渡輪 鼓山→旗津(兒童)', 'pier2', 'cijin', 'ferry', '鼓山輪渡站', '旗津輪渡站', 15],
      ['船 富岡→綠島(兒童)', 'sanxiantai', 'ludao', 'ferry', '富岡漁港', '南寮漁港', 330], ['船 →蘭嶼(兒童)', 'sanxiantai', 'lanyu', 'ferry', null, '開元港', 600],
      ['船 東港→小琉球(兒童)', 'nmmba', 'xiaoliuqiu', 'ferry', '東港', '白沙尾港', 113], ['船 馬公→七美(半票)', 'mazu', 'penghu_qimei', 'ferry', '馬公港', '七美港', 219], ['船 馬公→望安(半票)', 'mazu', 'wangan', 'ferry', '馬公港', '望安港', 137],
      ['機票 松山→金門', 'chiang', 'juguang', 'plane', '松山機場', '金門機場', 2458], ['機票 松山→南竿', 'chiang', 'nangan', 'plane', '松山機場', '南竿機場', 2102],
      ['機票 桃園→成田', 'chiang', 'asakusa', 'plane', '桃園機場', '成田機場', 4500],
      ['渡輪 新潟→佐渡(兒童)', 'asakusa', 'sado', 'ferry', '新潟港', '佐渡島', 1820], ['渡輪 櫻島(兒童)', 'kumamoto', 'kagoshima', 'ferry', '鹿兒島港', '櫻島港', 130],
      ['船 石垣→西表(兒童)', 'shuri', 'iriomote', 'ferry', '石垣港', '西表島', 1290]
    ].map(([t, a, b, m, f, to, want]) => { const s = P(a, b).flatMap(o => o.seg).find(s => s.m === m && (!f || s.from === f) && s.to === to); return [t, s ? s.p : null, want]; });
    // 找台灣飛馬公的機票:要在任何一種走法裡
    const gate = [['zoo', 50], ['yehliu', 60], ['nmmba', 250], ['xitou', 130], ['taipei101', 540], ['npm', 0], ['churaumi', 710], ['nikko', 550]].map(([id, w]) => ['門票 ' + id, ticketOf(locBy(id)).kid, w]);
    const noTk = LOCS.filter(l => { const t = ticketOf(l); return !(Number.isInteger(t.kid) && t.adult >= t.kid && t.free === !t.kid && t.c === locCur(l) && Number.isInteger(gatePrice(l))) || !(stayMin(l) >= 60 && stayMin(l) <= 300); }).map(l => l.id);
    const ids = new Set(LOCS.map(l => l.id)), typo = [...Object.keys(TICKET), ...Object.keys(TF_MIN), ...Object.keys(TF_FIX)].filter(k => !ids.has(k));
    const wear = OUTFIT_NAMES.filter(x => !(wearPrice(x, LOCS[0]) > 0) || !LOCS.some(l => wearAt(l).includes(x)));
    const fewWear = LOCS.filter(l => wearAt(l).length < 2).map(l => l.id);
    const sv = LOCS.map(l => souvAt(l)), dup = sv.length - new Set(sv.map(s => s.n)).size, svBad = sv.filter(s => !(Number.isInteger(s.p) && s.p > 0)).length;
    const noFood = []; LOCS.forEach(l => (l.recipes || []).forEach(x => { if (!(foodPrice(x, l) > 0)) noFood.push(x); }));
    // 座標落在自己的縣市(海邊、小島的點可以離海岸線一點);富士山頂在兩縣交界、宮島這個小島不在地圖資料裡
    const inP = (p, r) => { let c = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if (r[i + 1] > p[1] !== r[j + 1] > p[1] && p[0] < (r[j] - r[i]) * (p[1] - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) c = !c; return c; };
    const off = LOCS.map(l => { const D = l.country === 'jp' ? JPDATA : TWDATA, c = D.find(d => d.n === l.cn || d.n === l.cn.replace('桃園市', '桃園縣')); if (!c) return l.id + ' 沒有' + l.cn; if (c.r.some(r => inP([l.lon, l.lat], r))) return null; let m = 1e9; c.r.forEach(r => { for (let i = 0; i < r.length; i += 2) m = Math.min(m, tfKm(l, { lon: r[i], lat: r[i + 1] })); }); return m > 3 && !['fuji', 'hiroshima'].includes(l.id) ? `${l.id} ${l.cn} 差 ${m.toFixed(1)} km` : null; }).filter(Boolean);
    S.settings.live = '新北市淡水區';
    const misc = { gm: gmTxt(58), jl: tripLeg(homeArea(), locBy('pier2'), 'fast').way, one: tripLeg(homeArea(), locBy('oldst'), 'fast').way, ao: areaOfLoc(locBy('asakusa')), ab: areaBy('新北市淡水區').n, ex: ['jiufen', 'pier2', 'ludao', 'asakusa'].map(id => id + ': ' + tripWays(homeArea(), locBy(id)).map(o => `${o.way} ${o.m} ${o.twd}元 ${o.jpy}円 ${o.h.toFixed(1)}h`).join(' / ')) };
    return { na: A.length, n, t, maxT, maxH, bad, far, jpPre, islPre, own, zero, back, order, bike, walk, water, train, real, gate, noTk, typo, wear, nw: OUTFIT_NAMES.length, fewWear, dup, svBad, noFood, off, misc };
  });
  const none = (a, m) => ok(!a.length, m + (a.length ? `(${a.length}):` + a.slice(0, 8).join(' | ') : ''));
  ok(r.na === 102 && r.n === 102 * 189, `102 個住家 × 189 個景點 = ${r.n}`);
  none(r.bad, '全部走得通,錢是非負整數,每段接得起來'); none(r.far, `時間合理(最久 ${r.maxH.toFixed(1)} 小時)`); none(r.back, '來回對稱'); none(r.order, '便宜的在前,貴的比較快');
  none(r.own, '自己那一區 0 元、只有一種'); none(r.zero, '跨區沒有 0 元的遠路'); none(r.bike, '離開自己那一區不騎車'); none(r.walk, '走路都在 1.5 公里內'); none(r.water, '隔水坐渡輪'); none(r.train, '離島沒有火車');
  none(r.jpPre, '日本要坐飛機、先買'); none(r.islPre, '離島要先買船票或機票');
  console.log('  真實票價(算出來 / 真實):'); [...r.real, ...r.gate].forEach(([t, got, want]) => console.log(`    ${t}:${got} / ${want}`));
  ok([...r.real, ...r.gate].every(x => x[1] === x[2]), `抽查 ${r.real.length + r.gate.length} 條真實票價`);
  none(r.noTk, '189 個景點都有門票資料和停留時間'); none(r.typo, '門票、停留時間、座標表沒有打錯的代號');
  none(r.wear, `${r.nw} 件一般配件都有價錢、有景點在賣`); none(r.fewWear, '每個景點至少 2 樣配件');
  ok(!r.dup && !r.svBad, '紀念品名稱不重複、價錢是正整數'); none(r.noFood, '料理都有價錢'); none(r.off, '座標落在自己的縣市');
  // 草稿原有的配件一個不少
  const orig = fs.readFileSync(path.join(root, 'tripfare.js'), 'utf8').match(/const WEAR_P = \{([^}]*)\}/)[1].split(',').map(x => x.split(':')[0].trim());
  ok(orig.length === 51 && '帽子 皇冠 T恤 腰帶 蓬蓬裙 游泳圈'.split(' ').every(x => orig.includes(x)), `價目表有 ${orig.length} 件配件`);
  ok(r.misc.gm === '58 元(現實中大約要 580 元)' && r.misc.jl === 'fast' && r.misc.one === 'save' && r.misc.ao === null && r.misc.ab === '淡水區', 'gmTxt、tripLeg、areaOfLoc、areaBy');
  r.misc.ex.forEach(x => console.log('    ' + x));
  ok(r.maxT < 200 && r.t / r.na < 30, `一個家算 189 個景點最慢 ${r.maxT.toFixed(0)} 毫秒(平均 ${(r.t / r.na).toFixed(0)})`);
  ok(!er.length, '沒有錯誤 ' + er.slice(0, 3).join(' | '));
});
