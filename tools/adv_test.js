// 「旅行去!」(程式代號 adv)測試,無頭瀏覽器、不截圖。要有 playwright。
//   node tools/adv_test.js            全部(約 5 分鐘)
//   node tools/adv_test.js data|flow|meet|dir|pano|save|trip   只跑一部分;trip 後面可以加組名,例如 trip money shop
//   node tools/adv_test.js fps        只量野柳全景的每秒張數(無頭瀏覽器通常是軟體算圖,數字比真的電腦低)
// data:景點、朋友、害蟲都在而且遇得到,動物和景點的對照表,日本的害蟲規則,交通工具,環境判斷,新文字的注音和字型
// flow:地圖 → 景點頁 → 過關 → 回景點頁;害蟲只演一次;遊戲廳過關不會跳進景點頁;開注音不破版
// meet:再遇到老朋友(第 2 次說生活、第 3 次合照、之後不連續重複)、一個景點一天一次、認識新朋友的順序、朋友介紹裡的紀錄
// dir:旅行導演(開場不連續重複、約三成沒事)、走走看看、7 種認識方法、明信片三種拿法和寄信、紀念章、5 個招牌玩法
// save:舊存檔載入後,朋友、紀念章、明信片、紀念品數量不變
// trip:預算、行程、花費、日記(tools/trip_test/ 裡的每一支,一次跑 3 支)
// pano:野柳全景可以拖、換站、點圈圈;圖壞掉或沒有 WebGL 時退回平面風景圖
const http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
let pw; try { pw = require('playwright'); } catch (e) { console.log('沒有 playwright,這支測試跑不了'); process.exit(1); }
const TY = { js: 'text/javascript', html: 'text/html', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', woff2: 'font/woff2', ttf: 'font/ttf', mp3: 'audio/mpeg' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TY[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
const only = process.argv[2], TRIP = ['tripdir.js', 'tripspot.js'].map(f => fs.readFileSync(path.join(root, f), 'utf8').replace(/\/\*[^]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '')).join(''); let bad = 0; const ok = (c, m) => { console.log((c ? '✓ ' : '✗ ') + m); if (!c) bad++; };
const GLARG = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];

(async () => {
  await new Promise(r => srv.listen(0, r)); const base = 'http://127.0.0.1:' + srv.address().port, br = await pw.chromium.launch({ args: GLARG });
  /** 開遊戲、放一份新存檔;zy 開注音。er 收集所有錯誤 */
  const open = async (o = {}) => {
    const cx = await br.newContext({ viewport: { width: 1024, height: 768 }, serviceWorkers: 'block' }), pg = await cx.newPage(), er = [];
    pg.on('pageerror', e => er.push('pageerror ' + e.message)); pg.on('console', m => { if (m.type() === 'error' && !(o.quiet && /Failed to load resource/.test(m.text()))) er.push(m.text().slice(0, 200)); });
    if (o.init) await pg.addInitScript(o.init); if (o.route) await o.route(pg);
    await pg.goto(base + '/index.html', { waitUntil: 'load' }); await pg.waitForTimeout(300);
    await pg.evaluate(zy => { S = migrateSave({ name: 'advtest', active: 'a', eels: { a: mkEel('橘橘'), b: mkEel('白白') }, ver: SAVE_VER, t: Date.now() }); S.settings = Object.assign(S.settings || {}, { mute: true, zy, live: '新北市淡水區', live0: '2026-01-01' }); S.kit = 1; setMute(true); ZY_ON = !!zy; }, !!o.zy);
    return [pg, er, cx];
  };
  const wait = (pg, f, a, ms = 9000) => pg.waitForFunction(f, a, { timeout: ms }).then(() => true, () => false);
  /** 一直點對話框和視窗的「關閉」,直到 stop 成立 */
  const clickOn = (pg, stop, ms = 12000) => pg.evaluate(async ([s, ms]) => {
    const f = eval('(' + s + ')'), t0 = Date.now(); while (Date.now() - t0 < ms) { if (f()) return true; const gift = [...document.querySelectorAll('.scr > .btn')].find(b => b.textContent.replace(/[ㄅ-ㄩˊˇˋ˙]/g, '').includes('領取獎勵')); if (gift && !document.querySelector('.overlay')) { gift.click(); await new Promise(r => setTimeout(r, 60)); } const o = [...document.querySelectorAll('.overlay:not(.out)')].pop(); if (o) { const b = o.querySelector('.pf .btn.go'); if (b) b.click(); else { const d = o.querySelector('.dlg'); if (d) d.click(); } } await new Promise(r => setTimeout(r, 60)); } return false;
  }, [stop.toString(), ms]);
  const PLACE = () => !!document.querySelector('#tabs') && !!document.querySelector('#cmp') && !document.querySelector('.overlay');

  const T = {
    async data() {
      const [pg, er, cx] = await open();
      const r = await pg.evaluate(TRIP => {
        const at = {}, dup = []; PESTS.forEach(p => (PEST_AT[p.id] || []).forEach(id => { if (at[id]) dup.push(id); at[id] = p.id; }));
        const ids = new Set(LOCS.map(l => l.id)), jp = LOCS.filter(isJapanLoc), at2 = id => PEST_AT[id], isJ = id => isJapanLoc(LOCS.find(l => l.id === id));
        const met = new Set(LOCS.flatMap(l => l.friends)), text = [];
        PESTS.forEach(p => { text.push(p.a, p.b, p.c, p.n, p.kind, p.td.know, p.td.tip); }); Object.values(PEST_NOTE).forEach(a => text.push(...a)); Object.values(PEST_NOTE_JP).forEach(a => text.push(...a.filter(Boolean)));
        Object.values(PANO).forEach(P => { text.push(P.name, ...P.eelSay, ...Object.values(P.st).map(s => '去看' + s.t)); P.hot.forEach(h => text.push(h.t, h.d)); });
        text.push(...Object.values(MEET_LONG), ...Object.values(MEET_TALK), ...Object.values(MEET_BRIEF), '想聽我的完整介紹嗎?想聽完整版繼續旅行聽聽看跳過');
        text.push(...Object.values(MEET), ...Object.values(MEET_AT), ...MEET_PET.cat, ...MEET_PET.dog, ...MEET_HI, ...MEET_HI_P, '上次在見過面吧?也有我的同伴喔!我們來拍一張合照吧!收進朋友的介紹裡了,在動植物圖鑑點牠就看得到。收好', '跟我來,那邊有好東西!帶你找到:我有一個朋友住在。下次去玩,說不定會遇到牠。想陪你走一段要一起走嗎?下次吧一起走跟你一起走!', '在這些地方遇過:還有個地方也找得到。');
        text.push(TRIP, '小遊戲料理', '去旅行', '觀察紀錄', '環顧四周', '回景點', '怎麼認', '看到怎麼辦', '平常做什麼', '為什麼會來到這裡', '不一定每次都看得到。', '用手指拖一拖,看看四周。發亮的圈圈,點一下有小知識喔!', '風景正在下載,等一下下喔!', '太厲害了!野柳的小秘密全部找到了!', '找到', '走,去看', '旅行過關', '或去旅行找找看', '被海水和風慢慢侵蝕');
        const old = ZY_ON; ZY_ON = true; const noZy = new Set(), chars = [...new Set(text.join('').match(/[一-鿿㐀-䶿]/g))];
        chars.forEach(c => { if (!/[ㄅ-ㄩ]/.test(zh(c))) noZy.add(c); }); ZY_ON = old;
        return {
          n: LOCS.length, uniq: ids.size, fr: Object.keys(FRIENDS).filter(f => !met.has(f)), dup, nf: Object.keys(FRIENDS).length, noAt: PESTS.filter(p => !(PEST_AT[p.id] || []).some(id => ids.has(id))).map(p => p.id), badId: Object.keys(at).filter(id => !ids.has(id)), np: PESTS.length,
          ext: LOCS.filter(l => !!pestFor(l) !== !!at[l.id] || (pestFor(l) && pestFor(l).id !== at[l.id])).map(l => l.id), none: LOCS.filter(l => !pestFor(l)).length,
          jpBad: ['melonfly', 'litchibug', 'ibis', 'mikania'].flatMap(k => at2(k).filter(isJ)), snail: at2('giantsnail').filter(id => isJ(id) && LOCS.find(l => l.id === id).cn !== '沖繩縣' && id !== 'amami'), ant: at2('fireant').filter(isJ), twBad: PESTS.filter(p => p.jp).flatMap(p => at2(p.id).filter(id => !isJ(id))),
          advJ: jp.flatMap(l => PESTS.filter(p => ['melonfly', 'litchibug', 'ibis', 'mikania'].includes(p.id) && pestOk(p, l)).map(p => l.id + p.id)), advErr: LOCS.filter(l => { try { const L = gdAdvLv(l); return !L.waves.length; } catch (e) { return true; } }).map(l => l.id),
          fitBad: [...Object.entries(FIT_DEL).flatMap(([id, v]) => v.split(' ').filter(f => !FRIENDS[f] || LOCS.find(l => l.id === id).friends.includes(f)).map(f => id + '-' + f)), ...Object.entries(FIT_ADD).flatMap(([id, v]) => v.split(' ').filter(f => !FRIENDS[f] || !LOCS.find(l => l.id === id).friends.includes(f)).map(f => id + '+' + f))],
          petLast: LOCS.filter(l => { const p = l.friends.map(isPet); return p.includes(false) && p.indexOf(true) >= 0 && p.lastIndexOf(false) > p.indexOf(true); }).map(l => l.id), dupF: LOCS.filter(l => new Set(l.friends).size !== l.friends.length).map(l => l.id),
          qBad: LOCS.filter(l => FIT_DEL[l.id] && l.quiz.some(q => FIT_DEL[l.id].split(' ').some(f => q.q.includes('「' + FRIENDS[f].n + '」')))).map(l => l.id), qFew: LOCS.filter(l => l.quiz.length < 8).map(l => l.id), who: LOCS.filter(l => l.quiz.some(q => /遇到的朋友是誰/.test(q.q) && (!l.friends.some(f => FRIENDS[f].n === q.o[q.a]) || q.o.some((x, i) => i !== q.a && l.friends.some(f => FRIENDS[f].n === x))))).map(l => l.id),
          meetNo: Object.keys(FRIENDS).filter(f => !isPet(f) && !MEET[f]), meetX: Object.keys(MEET).filter(f => !FRIENDS[f]).concat(Object.keys(MEET_AT).filter(k => { const [id, f] = k.split(':'), l = LOCS.find(l => l.id === id); return !l || !l.friends.includes(f); })), meetDup: Object.keys(MEET).filter(f => INTRO[f].includes(MEET[f])),
          notes: PESTS.filter(p => !PEST_NOTE[p.id] || PEST_NOTE[p.id].length !== 4 || PEST_NOTE[p.id].some(t => !t)).map(p => p.id), place: LOCS.filter(l => pestFor(l) && pestIntro(l).includes(l.n)).map(l => l.id),
          boat: ['penghu_qimei', 'jibei', 'wangan', 'mazu', 'xitai', 'penghubridge', 'juguang', 'zhaishan', 'shuitou', 'guningtou', 'beigan', 'nangan', 'dongyin', 'xiaoliuqiu', 'guishan', 'ludao', 'lanyu', 'hiroshima', 'sado', 'yakushima', 'amami', 'iriomote', 'churaumi'].filter(id => !isIsland(LOCS.find(l => l.id === id))),
          rail: ['neiwan', 'lukang', 'beigang', 'nanliao', 'wharf', 'dongshi', 'wanggong', 'budai', 'heping', 'kobe', 'nagasaki', 'shiretoko', 'taipei101'].filter(id => isIsland(LOCS.find(l => l.id === id))),
          sea: ['taipei101', 'neiwan', 'lukang', 'beigang', 'alishan', 'yushan', 'sunmoonlake'].filter(id => locHabs(LOCS.find(l => l.id === id)).includes('sea')), hab: Object.keys(LOC_HAB).filter(id => !ids.has(id)), noZy: [...noZy].join(''), chars: chars.join('')
        };
      }, TRIP);
      ok(r.n === 189 && r.uniq === 189, '189 個景點都在(' + r.n + ')'); ok(r.nf === 375 && !r.fr.filter(f => f).length, `375 位朋友(${r.nf})都有景點可以認識 ` + r.fr.join());
      ok(r.np === 14 && !r.noAt.length, '14 種害蟲都至少有一個景點遇得到 ' + r.noAt); ok(!r.badId.length && !r.dup.length && !r.hab.length, '分布表的景點代號都對、沒有重複 ' + r.badId + r.dup + r.hab);
      ok(!r.ext.length && r.none === 189 - 62, `沒列到的 ${r.none} 個景點沒有害蟲 ` + r.ext); ok(!r.jpBad.length && !r.twBad.length, '日本沒有瓜實蠅、荔枝椿象、埃及聖䴉、小花蔓澤蘭;日本限定的不在台灣 ' + r.jpBad + r.twBad);
      ok(!r.snail.length, '非洲大蝸牛在日本只有沖繩、奄美 ' + r.snail); ok(r.ant.sort().join() === 'kaiyukan,kobe', '紅火蟻在日本只有港口:' + r.ant); ok(!r.advJ.length && !r.advErr.length, '守護家園的景點短關都產生得出來,日本不出現那 4 種 ' + r.advJ + r.advErr);
      ok(!r.fitBad.length && !r.dupF.length, '動物和景點的對照表都有套用、沒有重複 ' + r.fitBad + r.dupF); ok(!r.petLast.length, '品種貓狗都排在當地的朋友後面 ' + r.petLast); ok(!r.qBad.length && !r.qFew.length && !r.who.length, '拿掉的朋友不再出題、每個景點至少 8 題、「遇到的朋友是誰」只有一個答案 ' + r.qBad + r.qFew + r.who);
      ok(!r.meetNo.length && !r.meetX.length && !r.meetDup.length, '重逢的句子:每位朋友都有、景點專屬的都對得到 ' + r.meetNo + r.meetX + r.meetDup);
      ok(!r.notes.length && !r.place.length, '14 種害蟲的旁白和觀察紀錄都有,旁白不寫地名 ' + r.notes + r.place); ok(!r.boat.length, '離島都坐船 ' + r.boat); ok(!r.rail.length, '內灣、鹿港、北港等不坐船 ' + r.rail); ok(!r.sea.length, '台北101、內灣、阿里山等不是海邊 ' + r.sea);
      ok(!r.noZy, '新文字都有注音 ' + r.noZy);
      const f = await pg.evaluate(async cs => { const M = async (fam, s) => { await document.fonts.load(`40px ${fam}`, s); return document.fonts.check(`40px ${fam}`, s); }; const cv = document.createElement('canvas'); cv.width = cv.height = 48; const g = cv.getContext('2d', { willReadFrequently: true }), fam = getComputedStyle(document.body).fontFamily.split(',')[0]; await M(fam, cs); const px = (c, fm) => { g.clearRect(0, 0, 48, 48); g.font = '40px ' + fm; g.fillText(c, 2, 40); return g.getImageData(0, 0, 48, 48).data.join(); }; return { fam, miss: [...cs].filter(c => px(c, fam + ',monospace') === px(c, 'monospace') && px(c, fam + ',serif') === px(c, 'serif')).join('') }; }, r.chars);
      ok(!f.miss, `新文字字型(${f.fam})都有 ` + f.miss); ok(!er.length, '資料檢查沒有 console error ' + er.slice(0, 3)); await cx.close();
    },

    async drawing() {
      const [pg, er, cx] = await open();
      await pg.evaluate(() => {
        dialog = (_, cb, choices) => cb(choices?.[0][1]);
        window.spot = LOCS.find(l => l.country === 'tw' && CARD_IMG.has(l.id) && l.friends.length >= 3);
        window.visit = i => befriend(spot, spot.friends[i], () => home());
        visit(0);
      });
      const skip = async () => {
        await pg.waitForSelector('#sv');
        await pg.locator('.scr > .btn').filter({ hasText: '以後再畫' }).click({ timeout: 4000 });
      };
      await pg.locator('.art-ref').click();
      ok(await pg.evaluate(() => document.querySelector('.overlay .pb svg').clientHeight > 400), '動植物原圖能放大');
      await pg.locator('.overlay .pb svg').click();
      await skip();
      ok(await wait(pg, () => document.querySelector('.art-ref image')?.getAttribute('href') === 'img/postcards/' + spot.id + '.webp'), '景點原圖與景點相符');
      await skip();
      ok(await wait(pg, () => !document.querySelector('#sv') && S.friends.includes(spot.friends[0]) && stkTodo(spot.friends[0])), '略過兩張線圖仍能交朋友');
      await pg.evaluate(() => visit(1));
      await skip();
      ok(await wait(pg, () => !document.querySelector('#sv') && S.friends.includes(spot.friends[1])), '略過後同一景點不再問');
      await pg.evaluate(() => { collection(); document.querySelector('[data-t="明信片"]').click(); document.querySelector('[data-later]').click(); });
      await pg.waitForSelector('#sv .rg');
      await pg.locator('#pal button:last-child').click();
      await pg.locator('.wf-hex input').fill('#267d91');
      await pg.locator('.wf-done').click();
      await pg.evaluate(() => { document.querySelector('#sv .rg').onpointerdown(); document.querySelector('#play > .btn.ok').click(); });
      ok(await pg.evaluate(() => Object.values(S.cards)[0].svg.includes('#267d91')), '手作棚自訂顏色存入作品');
      ok(await wait(pg, () => hasDrawnAt(spot) && !S.laterCards[spot.id] && !!document.querySelector('#cbody')), '可從收藏補畫景點');
      await pg.evaluate(() => visit(2));
      await skip();
      ok(await wait(pg, () => !document.querySelector('#sv') && S.friends.includes(spot.friends[2]) && Object.keys(S.cards).length === 1), '畫過後同一景點只留一張');
      await pg.evaluate(() => { collection(); document.querySelector('[data-t="朋友"]').click(); document.querySelector('#fg [data-f="' + spot.friends[0] + '"]').click(); });
      await pg.locator('.pf .btn').filter({ hasText: '幫牠上色' }).click({ timeout: 4000 });
      await pg.waitForSelector('#sv .rg');
      await pg.evaluate(() => { document.querySelector('#sv .rg').onpointerdown(); document.querySelector('#play > .btn.ok').click(); });
      ok(await wait(pg, () => !stkTodo(spot.friends[0]) && !!document.querySelector('#cbody')), '從朋友補畫貼紙後回到收藏');
      ok(!er.length, '上色沒有錯誤 ' + er.join('|'));
      await cx.close();
    },
    async flow() {
      await T.drawing();
      const run = async zy => {
        const N = zy ? '注音' : '一般', [pg, er, cx] = await open({ zy });
        await pg.evaluate(() => home()); await pg.waitForTimeout(200);
        ok(await pg.evaluate(() => { const b = [...document.querySelectorAll('.btn')].filter(b => cleanSpeech(b.textContent.replace(/[ㄅ-ㄩˊˇˋ˙]/g, '')).includes('旅行去')); if (b.length !== 1 || !b[0].querySelector('img,svg,em-i')) return false; b[0].click(); return true; }), N + ':主畫面有「旅行去!」,有圖示'); await pg.waitForTimeout(500);
        ok(await pg.evaluate(() => !!document.querySelector('.tr-cards')), N + ':按下去先選行程');
        // 有害蟲的景點:第一次演、之後不演、看得到觀察紀錄
        await pg.evaluate(() => { dirOpenPick = () => 'free'; window.__dlg = []; const d = dialog; dialog = function (l, cb, choices) { __dlg.push(...l.map(x => x[2])); return d(l, cb, choices); }; window.__arr = 0; const a = arrival; arrival = function (l, cb) { const n = (S.arrive || { ids: [] }).ids.length; a(l, cb); if (S.arrive.ids.length > n) __arr++; }; runLevel(LOCS.find(l => l.id === 'chishang')); });
        const skip = () => pg.evaluate(() => { const b = [...document.querySelectorAll('.btn')].find(b => b.textContent.includes('下') && b.textContent.includes('車')); if (b) b.click(); });
        await skip(); ok(await clickOn(pg, PLACE), N + ':池上第一次進去,看完旁白到景點頁');
        let d = await pg.evaluate(() => ({ d: __dlg.splice(0), seen: S.pestSeen, b: S.pests, log: !!document.querySelector('[data-k=pestlog]') })); ok(d.d.length === 2 && /福壽螺/.test(d.d[0]) && d.seen.chishang === 1 && d.b.applesnail === 1 && d.log, N + ':第一次演害蟲,記下來,有「觀察紀錄」 ' + JSON.stringify(d).slice(0, 300));
        await pg.evaluate(() => document.querySelector('[data-k=pestlog]').click()); await pg.waitForTimeout(250);
        ok(await pg.evaluate(() => { const o = document.querySelector('.overlay .pb'); return o && o.querySelectorAll('.row').length === 4 && o.scrollWidth <= o.clientWidth + 1; }), N + ':觀察紀錄打得開、不超出'); await clickOn(pg, PLACE);
        // 過關:回景點頁(把小遊戲換成一開始就過關)
        await pg.evaluate(() => { window.__g = GAMES.quiz; GAMES.quiz = (box, done) => { setTimeout(() => done({ stars: 3 }), 30); return { stop() { } }; }; S.compSet = 1; S.comp = ''; window.__home = 0; });
        const clear = async (id, g) => { await pg.evaluate(([id, g]) => advGo(LOCS.find(l => l.id === id), g), [id, g]); await pg.waitForTimeout(150); return clickOn(pg, PLACE, 20000); };
        await pg.evaluate(() => { S.friends = Object.keys(FRIENDS); LOCS.forEach(l => { S.cards = S.cards || {}; }); window.__sp = scenePostcard; scenePostcard = (l, cb) => { window.__pc = l.id; cb(); }; });
        ok(await clear('chishang', 'quiz'), N + ':過關後回到景點頁'); d = await pg.evaluate(() => ({ t: document.querySelector('.title').textContent.replace(/[ㄅ-ㄩˊˇˋ˙]/g, ''), d: __dlg.splice(0), p: (S.played.chishang || []).length })); ok(/池上/.test(d.t) && d.p === 1, N + ':是同一個景點(' + d.t.trim() + ')'); ok(d.d.some(x => /福壽螺的卵塊/.test(x)), N + ':第一次過關,害蟲有收尾');
        // 認識新朋友的那條路(著色頁換成直接完成)
        await pg.evaluate(() => { const l = LOCS.find(l => l.id === 'chishang'); S.friends = S.friends.filter(f => f !== l.friends[0]); window.__sc = stickerColor; stickerColor = (f, cb) => { screen('bg-game', ''); cb(); }; window.__po = postcard; postcard = (f, cb) => cb(); });
        ok(await clear('chishang', 'quiz') && await pg.evaluate(() => S.friends.includes(LOCS.find(l => l.id === 'chishang').friends[0])), N + ':認識新朋友以後也回到景點頁'); d = await pg.evaluate(() => __dlg.splice(0)); ok(!d.some(x => /卵塊告訴大人/.test(x)), N + ':第二次過關不重複害蟲的收尾');
        await pg.evaluate(() => { __arr = 0; runLevel(LOCS.find(l => l.id === 'chishang')); }); await pg.waitForTimeout(250); d = await pg.evaluate(P => ({ a: __arr, d: __dlg.splice(0), ok: eval('(' + P + ')')() }), PLACE.toString()); ok(!d.a && !d.d.length && d.ok, N + ':同一天再進去,不重播抵達、不再跳害蟲');
        // 沒有害蟲的景點
        await pg.evaluate(() => runLevel(LOCS.find(l => l.id === 'taipei101'))); await skip(); await wait(pg, PLACE); d = await pg.evaluate(() => ({ d: __dlg.splice(0), log: !!document.querySelector('[data-k=pestlog]'), n: !!document.querySelector('#tabs') })); ok(d.n && !d.d.length && !d.log, N + ':台北101 沒有害蟲,直接到景點頁'); ok(await clear('taipei101', 'quiz'), N + ':沒有害蟲的景點過關也正常 ' + (await pg.evaluate(() => (document.querySelector('.overlay') || stage).textContent.replace(/\s+/g, '').slice(0, 60) + '|' + advAt + '|' + advRet)));
        // 日本的紅火蟻
        await pg.evaluate(() => runLevel(LOCS.find(l => l.id === 'kobe'))); await skip(); await clickOn(pg, PLACE); d = await pg.evaluate(() => __dlg.splice(0)); ok(d.some(x => /港口/.test(x) && /被發現過/.test(x)), N + ':神戶的紅火蟻寫成在港口被發現過');
        // 遊戲廳:剛從景點頁出來也不會誤回景點頁
        await pg.evaluate(() => { map(); }); await pg.waitForTimeout(200); d = await pg.evaluate(async () => { mgPlay('quiz', 1); await new Promise(r => setTimeout(r, 200)); return { mg: ADV.mg, at: advAt, ret: advRet }; }); ok(d.mg && !d.at && !d.ret, N + ':進遊戲廳時清掉景點');
        await clickOn(pg, () => !document.querySelector('#play') || [...document.querySelectorAll('.overlay .btn')].length > 1, 9000); await pg.waitForTimeout(300); ok(await pg.evaluate(() => !document.querySelector('#cmp')), N + ':遊戲廳過關不會跳進景點頁'); await pg.evaluate(() => home()); await pg.waitForTimeout(150); ok(await pg.evaluate(() => !document.querySelector('#cmp') && !document.querySelector('#play')), N + ':從遊戲廳回主畫面還是主畫面');
        // 景點頁版面:野柳(按鈕最多)、池上
        for (const id of ['yehliu', 'chishang']) { await pg.evaluate(id => advMenu(LOCS.find(l => l.id === id)), id); await pg.waitForTimeout(250); const o = await pg.evaluate(() => { const s = document.querySelector('#stage') || stage, B = s.getBoundingClientRect(), bs = [...s.querySelectorAll('.scr > .btn, .advbar > .btn')].map(b => b.getBoundingClientRect()), out = []; bs.forEach((r, i) => { if (r.right > B.right + 1 || r.bottom > B.bottom + 1 || r.left < B.left - 1) out.push('超出' + i); bs.forEach((q, j) => { if (j > i && r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 1 && q.top < r.bottom - 1) out.push('重疊' + i + j); }); }); return out; }); ok(!o.length, N + ':景點頁按鈕不超出、不重疊 ' + id + ' ' + o); }
        ok(!er.length, N + ':整條路沒有 console error ' + er.slice(0, 3).join('|')); await cx.close();
      };
      await Promise.all([run(false), run(true)]);
    },

    async meet() {
      const run = async zy => {
        const N = zy ? '重逢(注音)' : '重逢', [pg, er, cx] = await open({ zy }), T = s => s.replace(/[ㄅ-ㄩˊˇˋ˙\s]/g, '');
        const intro = await pg.evaluate(() => {
          const bad = Object.keys(FRIENDS).filter(f => {
            const { brief, full } = meetStory(f);
            return (!brief && full.length > DLG_MAX * 2) || !full || brief.length > DLG_MAX || brief.length >= full.length || (brief.match(/[。!?]/g) || []).length > 4 || /各位旅客/.test(full);
          });
          const result = [], top = () => [...stage.querySelectorAll('.overlay')].pop();
          const choose = i => {
            const o = top(), b = o.querySelectorAll('.pf button')[i], box = b.getBoundingClientRect(), s = stage.getBoundingClientRect();
            if (box.bottom > s.bottom || box.right > s.right || b.scrollWidth > b.clientWidth + 2) bad.push(b.textContent);
            o.click(); if (!o.isConnected) bad.push('背景代選');
            b.click(); b.click();
          };
          const read = () => { for (let i = 0; i < 40 && top()?.querySelector('.nx'); i++) top().click(); };
          meetIntro('gecko', v => result.push(v)); choose(0); read();
          meetIntro('mochi', v => result.push(v)); choose(1);
          meetIntro('pen', v => result.push(v)); choose(0); read(); choose(1);
          meetIntro('biscuit', v => result.push(v), true); choose(0); read(); choose(0);
          if (!top()?.querySelector('.dlg') || result.length !== 3) bad.push('完整版');
          read();
          // 真正的交友回呼也要直接離開,不能再打開著色或稀有獎勵視窗。
          let exits = 0;
          const loc = LOCS.find(l => l.friends.includes('mochi'));
          befriend(loc, 'mochi', here => { if (here) exits++; }); choose(1);
          rareShow('biscuit', quick => { if (quick) exits++; }); choose(0); read(); choose(1);
          if (exits !== 2 || !S.friends.includes('mochi') || !S.rare.biscuit || document.querySelector('#sv')) bad.push('交友結束');
          return [bad, result.join(), !!stage.querySelector('.overlay')];
        });
        ok(!intro[0].length && intro[1] === 'false,true,true,false' && !intro[2], N + ':摘要、跳過、婉拒、完整介紹,連點只結束一次 ' + intro);
        await pg.evaluate(() => { window.L = id => LOCS.find(l => l.id === id); window.__d = []; const d = dialog; dialog = (l, cb, choices) => { __d.push(l.map(x => x[2])); return d(l, cb, choices); }; stickerColor = (f, cb) => cb(); postcard = (f, cb) => cb(); scenePostcard = (l, cb) => { window.__pc = l.id; cb(); }; window.__r = Math.random; S.compSet = 1; S.comp = ''; });
        // 認識新朋友:先當地的、再品種貓狗;記下在哪裡遇到
        let r = await pg.evaluate(() => { const l = L('jinshan'), out = []; S.friends = []; for (let i = 0; i < l.friends.length; i++) { const f = meetPick(l, l.friends.filter(f => !S.friends.includes(f))); S.friends.push(f); out.push(isPet(f)); } const l2 = L('xitou'), s = new Set(); S.friends = []; for (let i = 0; i < 60; i++) s.add(meetPick(l2, l2.friends)); S.metTip = { l: 'xitou', f: 'bamboo' }; const t = meetPick(l2, l2.friends); S.metTip = null; return { ord: out.join(), n: s.size, t }; });
        ok(/^(false,)+true(,true)*$/.test(r.ord) && r.n >= 6 && r.t === 'bamboo', N + ':新朋友隨機出現,品種貓狗排最後,老朋友說過的那位優先 ' + r.n);
        const end = () => clickOn(pg, () => window.__ok && !document.querySelector('.overlay'), 9000), meetOne = async (f, id) => { await pg.evaluate(([f, id]) => { window.__ok = 0; __d.length = 0; reunionPick(L(id)); reunion(f, L(id), () => { window.__ok = 1; }); }, [f, id]); await pg.waitForTimeout(80); };
        // 第 2 次:說牠在這裡的生活(景點專屬的句子)
        await pg.evaluate(() => { S.friends = ['macaque', 'egret', 'pen']; S.met = {}; metAt('macaque', L('taroko')); }); await meetOne('macaque', 'yushan'); r = await pg.evaluate(() => ({ d: __d[0], w: MEET_AT['yushan:macaque'], a: S.met.macaque.a })); ok(await end() && r.d[1] === r.w && r.d[0].includes('太魯閣') && r.a.join() === 'taroko,yushan', N + ':第 2 次見面說牠在玉山的生活,記得上次在哪裡');
        // 第 3 次:合照
        await meetOne('macaque', 'wuling'); await pg.evaluate(async () => { for (let i = 0; i < 40 && !document.querySelector('.mtph'); i++) { const o = document.querySelector('.overlay'); if (o && !o.querySelector('.panel')) o.click(); await new Promise(r => setTimeout(r, 60)); } }); await pg.waitForTimeout(500);
        r = await pg.evaluate(() => { const m = document.querySelector('.mtph'), p = document.querySelector('.overlay .pb'); if (!m) return {}; const b = m.getBoundingClientRect(), q = p.getBoundingClientRect(); return { n: m.querySelectorAll('svg').length + m.querySelectorAll('img').length, ok: b.left >= q.left - 1 && b.right <= q.right + 1, sc: p.scrollHeight - p.clientHeight, p: S.met.macaque.p }; }); ok(r.n >= 4 && r.ok && r.sc <= 2 && r.p === 'wuling', N + ':第 3 次拍合照,朋友和兩隻鰻都在、不用捲動 ' + JSON.stringify(r)); await end();
        // 第 4 次以後:四種都抽得到、不連續重複、植物只說話
        r = []; for (let i = 0; i < 14; i++) { await meetOne('macaque', 'yushan'); r.push(await pg.evaluate(() => S.met.macaque.k)); if (!await end()) { r.push('卡住'); break; } if (i % 4 === 3) await pg.evaluate(() => { S.metTip = null; S.comp = ''; }); }
        ok(!r.includes('卡住') && new Set(r).size === 4 && r.every((k, i) => !i || k !== r[i - 1]), N + ':之後四種輪流、不連續重複 ' + r.join('、'));
        await pg.evaluate(() => { S.met.pen = { a: ['mangrove'], n: 5 }; S.metTip = null; }); r = []; for (let i = 0; i < 3; i++) { await meetOne('pen', 'mangrove'); r.push(await pg.evaluate(() => S.met.pen.k)); await end(); } ok(r.every(k => k === 'line'), N + ':植物不會走路、也不帶路 ' + r);
        r = await pg.evaluate(() => { S.friends = Object.keys(FRIENDS).filter(f => f !== 'panda'); const t = meetTip(L('oldst')); S.friends = Object.keys(FRIENDS); return [t && t.f, meetTip(L('oldst'))]; }); ok(r[0] === 'panda' && r[1] === null, N + ':說的是還沒認識的朋友,全部認識就不說');
        // 陪你走一段
        r = await pg.evaluate(async () => { S.met.egret = { a: ['oldst'], n: 5, k: 'tip' }; S.metTip = null; S.friends = Object.keys(FRIENDS); let i = 0; while (i++ < 40) { document.querySelectorAll('.overlay').forEach(o => o.remove()); S.met.egret.k = 'line'; reunionPick(L('oldst')); S.metDay = S.metDay || { ids: [] }; window.__ok = 0; reunion('egret', L('oldst'), () => { window.__ok = 1; }); if (S.met.egret.k === 'walk') break; } for (let j = 0; j < 30; j++) { const o = document.querySelector('.overlay'); if (!o) break; const b = o.querySelector('.pf .btn'); b ? b.click() : o.click(); await new Promise(r => setTimeout(r, 60)); } return [S.comp, window.__ok]; }); ok(r[0] === 'egret' && r[1] === 1, N + ':答應一起走,同行夥伴就換成牠');
        // 整條過關:一個景點一天最多一次;沒有新朋友才會遇到;遊戲廳不會
        r = await pg.evaluate(async () => { const o = {}; S.friends = Object.keys(FRIENDS); S.metDay = null; S.met = {}; Math.random = () => .1; const go = async id => { window.__ok = 0; __d.length = 0; let c = 0; const h = home; home = () => { window.__ok = 1; }; meet(L(id)); for (let i = 0; i < 60 && !window.__ok; i++) { const x = document.querySelector('.overlay:not(.out)'); if (x) { const b = x.querySelector('.pf .btn.go') || x.querySelector('.pf .btn'); b ? b.click() : x.click(); } await new Promise(r => setTimeout(r, 30)); } home = h; return [window.__ok, Object.values(S.met).reduce((a, m) => a + m.n, 0)]; };
          o.a = await go('oldst'); o.b = await go('oldst'); o.c = await go('wharf'); S.metDay.d = 'x'; o.d = await go('oldst'); ADV.mg = true; S.metDay = null; o.e = await go('oldst'); ADV.mg = false; Math.random = () => .9; S.metDay = null; o.f = await go('oldst'); S.friends = []; Math.random = () => .1; S.metDay = null; o.g = await go('oldst'); o.last = S.friends.length + ':' + (S.met[S.friends[0]] || { a: [] }).a.join(); Math.random = __r; return o; });
        ok([r.a, r.b, r.c, r.d, r.e, r.f, r.g].map(x => x.join(':')).join() === '1:1,1:1,1:2,1:3,1:3,1:3,1:3' && r.last === '1:oldst', N + ':一個景點一天最多一次,隔天可以再遇到;遊戲廳不會;有新朋友時先認識新朋友 ' + JSON.stringify(r));
        // 朋友介紹:遇過的地方和合照
        await pg.evaluate(() => { document.querySelectorAll('.overlay').forEach(o => o.remove()); S.met.macaque = { a: ['yushan', 'wuling'], n: 2, p: 'wuling' }; introduce('macaque'); }); await pg.waitForTimeout(250); r = await pg.evaluate(() => { const p = document.querySelector('.overlay .pb'); return { t: p.textContent, ph: !!p.querySelector('.mtph'), w: p.scrollWidth <= p.clientWidth + 1 }; }); ok(T(r.t).includes('地方遇過：玉山、武陵農場。還有') && r.ph && r.w, N + ':朋友介紹看得到遇過的地方和合照 ' + T(r.t).slice(-60) + r.ph + r.w); r = await pg.evaluate(() => { document.querySelectorAll('.overlay').forEach(o => o.remove()); delete S.met.egret; introduce('egret'); const t = document.querySelector('.overlay .pb').textContent; document.querySelectorAll('.overlay').forEach(o => o.remove()); return /遇/.test(t) && /📍/.test(t); }); ok(!r, N + ':還沒有紀錄的朋友,介紹和以前一樣');
        // 每一句都放得進對話框
        r = await pg.evaluate(() => { const bad = []; [...Object.entries(MEET), ...Object.entries(MEET_AT)].filter(x => x[1].length > 34).forEach(([k, t]) => { const f = k.split(':').pop(); dialog([['x', FRIENDS[f].n, t, null]], () => { }); const o = document.querySelector('.overlay'), d = o.querySelector('.dlg'), b = d.getBoundingClientRect(), s = stage.getBoundingClientRect(); if (d.scrollWidth > d.clientWidth + 2 || b.bottom > s.bottom + 1 || b.top < s.top) bad.push(k); o.remove(); }); stopVoice(); return bad; }); ok(!r.length, N + ':每一句都放得進對話框 ' + r.slice(0, 5));
        ok(!er.length, N + ':沒有 console error ' + er.slice(0, 3).join('|')); await cx.close();
      };
      await Promise.all([run(false), run(true)]);
    },

    async dir() {
      const run = async (zy, part) => {
        const N = zy ? '導演(注音)' : '導演', [pg, er, cx] = await open({ zy });
        await pg.evaluate(() => { window.L = id => LOCS.find(l => l.id === id); DIR(); window.w8 = ms => new Promise(r => setTimeout(r, ms)); window.T = s => (s || '').replace(/[ㄅ-ㄩˊˇˋ˙\s]/g, ''); stickerColor = (f, cb) => { S.stickers = S.stickers || {}; S.stickers[f] = { svg: '<g/>', la: 1 }; cb(); }; postcard = (f, cb) => { screen('bg-game', ''); cb(); };
          window.TX = t => { const d = document.createElement('div'); d.innerHTML = zh(t); return T(d.textContent); }; window.until = async (f, ms = 9000) => { const t = Date.now(); while (Date.now() - t < ms) { if (f()) return true; await w8(40); } return false; };
          window.fitBad = () => { const o = [], tl = document.querySelector('#dtl'), bx = document.querySelector('#dbx'); if (!tl) return o; if (tl.scrollHeight > tl.clientHeight + 2) o.push('說明太長:' + T(tl.textContent)); const B = bx.getBoundingClientRect(); bx.querySelectorAll('.btn,.dqt,.clip,.rkd').forEach(b => { const r = b.getBoundingClientRect(); if (!r.width) return; if (r.left < B.left || r.right > B.right || r.top < B.top || r.bottom > B.bottom) o.push('超出:' + T(b.textContent).slice(0, 20)); if (b.scrollWidth > b.clientWidth + 2 || b.scrollHeight > b.clientHeight + 4) o.push('字放不下:' + T(b.textContent).slice(0, 20)); }); const q = bx.querySelector('.dq'), g = [...bx.children].filter(x => x.matches('.btn,.dopt')); if (q) g.forEach(x => { if (x.getBoundingClientRect().top < q.getBoundingClientRect().bottom - 2) o.push('按鈕蓋到題目'); }); const t = document.querySelector('.scr>.title').getBoundingClientRect(), k = [...document.querySelectorAll('.scr>.btn')].map(b => b.getBoundingClientRect()); if (k.some(r => r.left < t.right - 1 && r.top < t.bottom && r.bottom > t.top)) o.push('標題碰到按鈕'); return o; };
          window.pass = async (stop, ms = 15000) => { const t = Date.now(); while (Date.now() - t < ms) { if (stop()) return true; const o = [...document.querySelectorAll('.overlay:not(.out)')].pop(); if (o) { const b = o.querySelector('.pf .btn.go') || [...o.querySelectorAll('.pf .btn')].pop(); (b || o.querySelector('.dlg') || o).click(); } await w8(60); } return false; }; window.PL = () => !!document.querySelector('#tabs') && !document.querySelector('.overlay'); });
        let r, bad = []; if (part === 1) {
        if (!zy) {
          r = await pg.evaluate(() => {
            const o = { seq: [], same: 0, bad: [] }; S.friends = ['egret', 'macaque', 'salmon']; const run0 = Object.fromEntries(Object.entries(DIR_OPEN).map(([k, v]) => [k, v.run])); Object.values(DIR_OPEN).forEach(v => { v.run = (l, cb) => cb(); });
            let rep = 0, free = 0, n = 0; for (let i = 0; i < 600; i++) { const l = LOCS[(i * 37) % 189]; S.dir.L = {}; dirOpen(l, () => { }); const k = S.dir.L[l.id].op; if (k === o.seq[o.seq.length - 1]) rep++; o.seq.push(k); n++; if (k === 'free') free++; }
            const last = {}; for (let i = 0; i < 300; i++) { const l = LOCS[i % 6]; S.dir.L = {}; dirOpen(l, () => { }); const k = S.dir.L[l.id].op; if (last[l.id] === k) o.same++; last[l.id] = k; } let c = 0; S.dir.L = {}; dirOpen(LOCS[0], () => c++); const a = S.dir.L[LOCS[0].id].op; dirOpen(LOCS[0], () => c++); o.once = c === 2 && a === S.dir.L[LOCS[0].id].op;
            Object.entries(run0).forEach(([k, f]) => { DIR_OPEN[k].run = f; }); o.rep = rep; o.free = free / n; o.kinds = new Set(o.seq).size; delete o.seq; return o;
          });
          ok(!r.rep && !r.same && r.free > .22 && r.free < .4 && r.kinds >= 9 && r.once, `${N}:開場抽 900 次都不連續重複、同一景點下次不同,${r.kinds} 種,「什麼事都沒有」佔 ${(r.free * 100).toFixed(0)}%,同一天只有一次 ` + JSON.stringify(r));
          r = await pg.evaluate(() => {
            const F = Object.keys(FRIENDS), ref = [...Object.keys(MEET_CALL), ...MEET_QUIET, ...MEET_NIGHT, ...Object.values(MEET_TRACK).flatMap(s => [...s]), ...Object.keys(MEET_HELP), ...Object.keys(MEET_POSE), ...PLANT_KIN.flat(), ...Object.keys(CAT_LOOK), ...Object.values(SIG).map(s => s.f).filter(Boolean)], cl = F.map(f => [f, dirClue(f)]);
            const cnt = {}; F.forEach(f => meetHow(f).forEach(m => { cnt[m] = (cnt[m] || 0) + 1; }));
            return { ref: ref.filter(f => !FRIENDS[f]), an: Object.values(MEET_CALL).filter(k => !RH.AN[k]), foot: Object.keys(MEET_TRACK).filter(k => !ECODB.FOOT[k]), none: F.filter(f => !meetHow(f).length || meetHow(f).some(m => !MEET_T[m] || (m !== 'help' && !MEET_ACT[m]))), g: Object.values(MEET_HELP).filter(g => !GAMES[g]), name: cl.filter(([f, c]) => c.includes(FRIENDS[f].n)).map(x => x[0]), len: cl.filter(([f, c]) => c.length < 6 || c.length > 62).map(([f, c]) => f + c.length + c), cnt, sig: Object.keys(SIG).filter(id => !L(id)), rock: Object.keys(ROCK_ASK).filter(k => !PANO.yehliu.hot.some(h => h.id === k)), cats: Object.keys(CAT_LOOK).filter(k => !L('houtong').friends.includes(k)), quiz: LOCS.filter(l => l.quiz.filter(q => !/犬|「[^」]*貓」|遊戲設定|是動物還是植物/.test(q.q)).length < 4).map(l => l.id), hist: LOCS.filter(l => !HISTORY[l.id]).map(l => l.id), scn: LOCS.concat(Object.values(CARD_LOCS)).filter(l => !CARD_IMG.has(l.id) && !SCENES[l.scene]).map(l => l.id), res: Object.keys(TM_RES).filter(k => (MAIL_RES[k] || []).length !== 2) };
          });
          ok(!r.ref.length && !r.an.length && !r.foot.length && !r.g.length && !r.sig.length && !r.rock.length && !r.cats.length && !r.res.length, N + ':方法表裡的朋友、叫聲、腳印、小遊戲都存在 ' + [r.ref, r.an, r.foot, r.g, r.sig, r.rock, r.cats, r.res].map(x => x.join()).join('|')); ok(!r.none.length, N + ':375 位朋友都有認識的方法 ' + r.none + JSON.stringify(r.cnt)); ok(!r.name.length && !r.len.length, N + ':線索不會說出名字,長短剛好 ' + r.name + r.len.slice(0, 8).join('/')); ok(!r.quiz.length && !r.hist.length && !r.scn.length, N + ':189 個景點都有題目、故事、明信片 ' + r.quiz + '|' + r.hist + '|' + r.scn);
          r = await pg.evaluate(() => { S.friends = []; S.cards = {}; const bad = []; LOCS.forEach(l => { for (let i = 0; i < 6; i++) { S.dir.L = {}; const c = dirCards(l); if (c.length < 1 || c.length > 4 || c.some(x => x.k === 'game' && x.g !== 'quiz' && !FEATS[l.id].g.includes(x.g)) || c.some(x => !dirText(l, x)[1]) || !FEATS[l.id].c) bad.push(l.id); } }); const l = L('yushan'), seq = []; S.best = { yushan: { quiz: { s: 3 } } }; S.dir.L = {}; for (let i = 0; i < 40; i++) { const T = dirL(l); T.c = []; const c = dirCards(l).find(x => x.k === 'meet'); if (c) seq.push(c.m); } const l2 = L('qigu'), w = []; for (let i = 0; i < 40; i++) { dirL(l2).c = []; const c = dirCards(l2).find(x => x.k === 'card'); if (c) w.push(c.m); } return { bad: [...new Set(bad)], w: w.filter((m, i) => i && w[i - 1] === m).length, ws: new Set(w).size, ms: new Set(seq).size }; });
          ok(!r.bad.length && !r.w && r.ws === 3 && r.ms >= 3, N + ':每個景點都排得出 1~4 件事、小遊戲都是這裡有配的、有特殊條件,明信片的拿法不連續重複 ' + JSON.stringify(r));
        }
        r = await pg.evaluate(async () => { const o = []; for (const l of LOCS) { CARD_WAY.quiz(l, () => { }); const bx = document.querySelector('#dbx'); for (let i = 0; i < 8; i++) { const q = bx.querySelector('.dq'), b = q.getBoundingClientRect(), B = bx.getBoundingClientRect(); if (b.bottom - B.top > 490) o.push(l.id + ' ' + Math.round(b.bottom - B.top)); q.querySelector('[data-o=a]').click(); [...bx.children].filter(x => x.matches('.btn')).pop().click(); } } stopVoice(); return o; }); ok(!r.length, N + ':189 個景點的題目都放得下 ' + r.length + ' ' + r.slice(0, 8));
        r = await pg.evaluate(() => { const l = L('qigu'), o = []; for (const s of [0, 2, 3]) { S.best = s ? { qigu: { quiz: { s } } } : {}; S.friends = []; o.push([s, dirNew(l).includes('spoonbill'), dirOk(l, { k: 'meet', m: 'pose', f: 'spoonbill' }), dirOk(l, { k: 'meet', m: 'help', f: 'spoonbill' })].join()); } S.best = { yushan: { quiz: { s: 2 } } }; o.push(dirNew(L('yushan')).every(f => FRIENDS[f].rar !== '傳說')); S.best = {}; return o.join('|'); }); ok(r === '0,false,false,true|2,false,false,true|3,true,true,true|true', N + ':稀有、傳說的朋友要看小遊戲星數才會自己出現 ' + r);
        // 走走看看的版面;每一種開場都演得完
        r = await pg.evaluate(async () => {
          const bad = []; S.friends = []; S.cards = {}; for (const id of ['houtong', 'yehliu', 'nara', 'wuling', 'yushan', 'sapporo']) { S.dir.L = {}; const T = dirL(L(id)), nf = dirNew(L(id)); T.c = [{ k: 'sig' }, { k: 'meet', m: 'quiet', f: nf[0] }, { k: 'card', m: 'photo' }, { k: 'game', g: 'photo' }].filter(c => dirOk(L(id), c)); advMenu(L(id)); await w8(80); const tc = document.querySelector('#tc'), tb = document.querySelector('#tabs'), pnl = tc.parentNode.getBoundingClientRect(); if (tc.scrollWidth > tc.clientWidth + 1) bad.push(id + ' 卡片超出'); if (tb.scrollWidth > tb.clientWidth + 1) bad.push(id + ' 頁籤超出' + tb.scrollWidth + '/' + tb.clientWidth); [...tb.children].forEach(b => { if (b.getBoundingClientRect().height > 60) bad.push(id + ' 頁籤換行'); }); if (tc.querySelectorAll('.dirc').length !== T.c.length) bad.push(id + ' 張數'); const lb = tc.lastElementChild.getBoundingClientRect(); if (lb.bottom > stage.getBoundingClientRect().bottom && tc.scrollHeight <= tc.clientHeight) bad.push(id + ' 太高'); }
          for (const k of Object.keys(DIR_OPEN)) { S.friends = k === 'old' ? ['spoonbill'] : []; S.cards = {}; S.dir.L = {}; S.metDay = null; const l = L('qigu'), l2 = k === 'help' ? l : k === 'call' ? l : l; const p = dirOpenPick, fa = festActive; festActive = () => [{ f: { n: '元宵節' } }]; dirOpenPick = () => k; let done = 0; dirOpen(l2, () => { done = 1; advMenu(l2); }); if (!await pass(() => done && PL())) bad.push('開場 ' + k); dirOpenPick = p; festActive = fa; const T = dirL(l2); if (['rare', 'call', 'help', 'ask', 'shoot'].includes(k) && T.c[0] && !T.c.some(c => c.k === { rare: 'meet', call: 'meet', help: 'meet', ask: 'card', shoot: 'game' }[k])) bad.push(k + ' 沒有卡片'); if (k === 'wx' && !document.querySelector('.dirwx')) bad.push('沒有天氣'); }
          return bad;
        }); ok(!r.length, N + ':走走看看不破版,10 種開場都演得完 ' + r.join('|'));
        // 認識朋友的 7 種活動
        const how = { sil: ['oldst', 'cat'], call: ['wuling', 'lanque'], quiet: ['taroko', 'muntjac'], night: ['xitou', 'owl'], track: ['nara', 'jpDeer'], pose: ['qigu', 'spoonbill'], plant: ['wuling', 'calla'] };
        for (const [m, [id, f]] of Object.entries(how)) {
          r = await pg.evaluate(async ([m, id, f]) => {
            const o = [], l = L(id), chk = () => fitBad().forEach(x => o.push(x)); S.friends = []; S.did = {}; S.best = { [id]: { quiz: { s: 3 } } }; S.dir.L = {}; dirL(l).c = [{ k: 'meet', m, f }, { k: 'game', g: 'photo' }]; const sv = l.friends; if (!sv.includes(f)) l.friends = sv.concat(f); advMenu(l); await w8(60); document.querySelector('.dirc[data-k=meet]').click(); await w8(120); chk(); const bx = document.querySelector('#dbx');
            if (m === 'sil' || m === 'plant') { const w = [...bx.querySelectorAll('.dopt .btn')].find(b => b.dataset.o !== f); w.click(); await w8(60); chk(); bx.querySelector(`.dopt [data-o=${f}]`).click(); }
            if (m === 'call') { [...bx.querySelectorAll('.tap')].find(b => !b.dataset.d).click(); await w8(60); chk(); bx.querySelector('[data-d=hit]').click(); }
            if (m === 'quiet') { await w8(1500); bx.dispatchEvent(new PointerEvent('pointerdown', { clientX: 300, clientY: 300 })); await w8(60); chk(); }
            if (m === 'night') { bx.dispatchEvent(new PointerEvent('pointermove', { clientX: 200, clientY: 200 })); [...bx.querySelectorAll('.tap')].find(b => !b.dataset.d).click(); await w8(60); chk(); bx.querySelector('[data-d=hit]').click(); }
            if (m === 'track') for (let i = 0; i < 3; i++) { chk(); if (!i) { [...bx.querySelectorAll('.dopt .btn')].find(b => b.dataset.o !== 'hoof2').click(); await w8(50); chk(); } bx.querySelector('.dopt [data-o=hoof2]').click(); await w8(60); }
            if (m === 'pose') { const b = [...bx.querySelectorAll('.btn')].pop(); b.click(); await w8(50); chk(); if (!await until(() => bx.querySelector('[data-on]'))) o.push('沒有動作'); b.click(); }
            if (!await until(() => bx.querySelector('.pop'), 14000)) o.push('沒有找到'); await w8(80); chk(); if (!await until(() => !document.querySelector('#dbx') || document.querySelector('.overlay'), 9000)) o.push('卡住'); if (!await pass(PL)) o.push('沒回景點頁'); if (!S.friends.includes(f)) o.push('沒變朋友'); if (!(S.did[id] || []).includes('meet')) o.push('沒記下來'); l.friends = sv;
            // 中途離開
            MEET_ACT[m](l, f, () => o.push('離開後還在跑')); await w8(60); [...document.querySelectorAll('.scr>.btn')].pop().click(); await w8(60); if (!document.querySelector('#tabs')) o.push('返回壞了'); return o;
          }, [m, id, f]); r.forEach(x => bad.push(m + ' ' + x));
        } ok(!bad.length, N + ':7 種認識方法都走得完、不破版、隨時能離開 ' + bad.join('|')); bad.length = 0;
        // 幫忙:進小遊戲,過關認識的就是牠
        r = await pg.evaluate(async () => { const g = GAMES.maze; S.compSet = 1; S.comp = ''; GAMES.maze = (b, done) => { setTimeout(() => done({ stars: 1 }), 30); return { stop() { } }; }; const l = L('qigu'); S.friends = []; S.dir.L = {}; dirL(l).c = [{ k: 'meet', m: 'help', f: 'spoonbill' }]; advMenu(l); await w8(50); document.querySelector('.dirc').click(); await pass(() => document.querySelector('#play') || S.friends.length); const t = Date.now(); while (Date.now() - t < 25000 && !(PL() && S.friends.length)) { const o = [...document.querySelectorAll('.overlay:not(.out)')].pop(), gift = [...document.querySelectorAll('.scr>.btn')].find(b => T(b.textContent).includes('領取獎勵')); if (gift && !o) gift.click(); if (o) { (o.querySelector('.pf .btn.go') || o.querySelector('.pf .btn') || o.querySelector('.dlg') || o).click(); } await w8(60); } GAMES.maze = g; return [S.friends.join(), PL()]; }); ok(r[0].startsWith('spoonbill') && r[1], N + ':幫忙的朋友,過關後認識的就是牠 ' + r);
        }
        if (part === 2) {
        // 明信片三種拿法、已上色、自己設計、寄信
        for (const m of ['photo', 'quiz', 'story']) for (const id of ['chishang', 'nara']) {
          r = await pg.evaluate(async ([m, id]) => {
            const o = [], l = L(id), chk = () => fitBad().forEach(x => o.push(x)); S.cards = {}; S.did = {}; S.dir.L = {}; dirL(l).c = [{ k: 'card', m }]; advMenu(l); await w8(60); document.querySelector('.dirc').click(); await w8(100); chk(); const bx = document.querySelector('#dbx');
            if (m === 'photo') { const s = bx.querySelector('.scn'), b = [...bx.querySelectorAll('.btn')].pop(); b.click(); await w8(50); chk(); if (document.querySelector('.flash')) o.push('沒對準也拍到'); const v = /(-?\d+)px, ?(-?\d+)px/.exec(s.style.transform); const P = (t, x, y) => bx.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, pointerId: 1, bubbles: true })); P('pointerdown', 500, 400); P('pointermove', 500 - v[1], 400 - v[2]); P('pointerup', 0, 0); b.click(); }
            if (m === 'quiz') for (let i = 0, n = 0; n < 3 && i < 9; i++) { const q = [...bx.querySelectorAll('.dq')].pop(), good = i !== 1; q.querySelector(good ? '[data-o=ok]' : '[data-o]:not([data-o=ok])').click(); if (good) n++; await w8(40); chk(); [...bx.children].filter(x => x.matches('.btn')).pop().click(); await w8(40); }
            if (m === 'story') await pass(() => document.querySelector('.overlay .frame'));
            if (!await until(() => document.querySelector('.overlay .frame'), 6000)) o.push('沒拿到'); else { const p = document.querySelector('.overlay .pb'); if (p.scrollWidth > p.clientWidth + 1 || p.scrollHeight > p.clientHeight + 2) o.push('明信片放不下'); }
            const k = Object.keys(S.cards); if (k.length !== 1 || !S.cards[k[0]].pre || (S.cards[k[0]].svg.match(/fill="(#[^"]+)"|<image/g) || []).length < 1) o.push('不是已上色的'); const cb = [...document.querySelectorAll('.overlay .pf .btn')].pop(); if (!cb) return [...o, '畫面:' + T(stage.textContent).slice(-120)]; cb.click(); await w8(100); if (!PL()) o.push('沒回景點頁'); if (!(S.did[id] || []).includes('card')) o.push('沒記下來'); return o;
          }, [m, id]); r.forEach(x => bad.push(m + ' ' + id + ' ' + x));
        } ok(!bad.length, N + ':明信片三種拿法都走得完,拿到的已經上色 ' + bad.join('|')); bad.length = 0;
        r = await pg.evaluate(async () => {
          const o = [], sleep = w8, l = L('chishang'); S.cards = { scene_chishang: { t: '以前畫的', svg: '<g/>', st: {}, v: 2 } }; S.friends = ['egret', 'macaque', 'pen']; S.mail = undefined; const sp = scenePostcard; scenePostcard = (pc, done, i, lv, key) => { saveCard(key, pc.n + '的明信片', '<rect width="600" height="400" fill="#fc9"/>', {}); done(); };
          const pc = nextCardLoc(l); let nx = 0; if (pc) { giveCard(l, () => { nx++; }); await sleep(80); [...document.querySelectorAll('.overlay .pf .btn')][0].click(); } else designCard(l, () => { nx++; }); await sleep(100); const wh = [...document.querySelectorAll('.mwho')]; if (!wh.length || wh.some(e => e.dataset.w === 'f:pen')) o.push('收信人不對'); const p = document.querySelector('.overlay .pb'); if (p.scrollWidth > p.clientWidth + 1) o.push('收信人超出'); wh.find(e => e.dataset.w === 'f:egret').click(); await sleep(1100); if (nx !== 1) o.push('沒有往下走');
          if (S.cards.scene_chishang.t !== '以前畫的') o.push('蓋掉舊的'); if (!Object.keys(S.cards).some(k => k.startsWith('mine_'))) o.push('沒存自己設計的'); home(); if (document.getElementById('mailb')) o.push('當天就有回信'); S.mail.o.forEach(x => { x.d = 'old'; }); home(); await sleep(60); const b = document.getElementById('mailb'); if (!b) o.push('隔天沒有回信'); else { const r = b.getBoundingClientRect(); [...document.querySelectorAll('.scr>*')].forEach(e => { if (e === b || !e.matches('.btn,#clk,.homebtns,.hud,[id]')) return; const q = e.getBoundingClientRect(); if (q.width && q.width < 900 && r.left < q.right - 1 && q.left < r.right - 1 && r.top < q.bottom - 1 && q.top < r.bottom - 1) o.push('信封蓋到 ' + (e.id || e.className)); }); b.click(); await sleep(80); const x = document.querySelector('.overlay .pb'); if (!/白鷺鷥/.test(T(document.querySelector('.overlay').textContent))) o.push('不是白鷺鷥'); if (x.scrollWidth > x.clientWidth + 1 || x.scrollHeight > x.clientHeight + 2) o.push('信放不下'); document.querySelector('.overlay .pf .btn').click(); home(); if (document.getElementById('mailb')) o.push('看完還在'); }
          // 居民的每一種回信、信箱頁、收藏頁
          for (const w of Object.keys(TM_RES).map(r => 'r:' + r)) for (const t of [0, 1]) { S.mail.i = [{ w, c: 'mine_chishang', d: 'x', h: 2, t, u: 1 }]; mailRead(0); const x = document.querySelector('.overlay .pb'); if (x.scrollHeight > x.clientHeight + 2) o.push(w + '信放不下'); document.querySelectorAll('.overlay').forEach(e => e.remove()); }
          S.mail.i = [{ w: 'r:rabbit', c: 'mine_chishang', d: 'x', h: 0, t: 0, u: 1 }, { w: 'f:gone', c: 'x', d: 'x', h: 0, t: 0, u: 1 }]; const h = COLL_EXTRA['信箱']('', () => true); if (!/mailRead\(0\)/.test(h) || /mailRead\(1\)/.test(h)) o.push('信箱頁'); collection(); scenePostcard = sp; for (let i = 0; i < 35; i++) S.mail.i.push(S.mail.i[0]); S.mail.o = [{ w: 'r:owl', c: 'x', d: 'old' }]; mailCheck(); if (S.mail.i.length !== 30) o.push('信箱沒有上限'); document.querySelectorAll('.overlay').forEach(e => e.remove()); return o;
        }); ok(!r.length, N + ':自己設計一張不會蓋掉舊的,寄出去隔天有回信,主畫面信封不擋東西 ' + r.join('|'));
        // 收藏頁:拿到的可以自己設計、以前上色的照樣能改
        r = await pg.evaluate(async () => { const o = [], l = L('chishang'); S.cards = { scene_chishang: { t: '舊', svg: '<g/>', st: {}, v: 2 } }; home(); editCard('scene_chishang'); await w8(150); if (!/繼續編輯/.test(T(document.querySelector('.title').textContent))) o.push('舊的不能改'); S.cards.mine_chishang = { t: '新', svg: '<g/>', st: {}, v: 2 }; editCard('mine_chishang'); await w8(150); if (!/繼續編輯/.test(T(document.querySelector('.title').textContent))) o.push('自己設計的不能改'); home(); const fr = L('oldst').friends[0]; S.friends = [fr]; S.stickers = {}; introduce(fr); const b = [...document.querySelectorAll('.overlay .pf .btn')].find(b => /幫牠上色/.test(T(b.textContent))); if (!b) o.push('沒有補上色'); document.querySelectorAll('.overlay').forEach(e => e.remove()); return o; }); ok(!r.length, N + ':以前上色的、自己設計的都能繼續改 ' + r);
        // 紀念章:到了就蓋章(tripdiary.js stampGo),做事情不再送章
        r = await pg.evaluate(() => { const l = L('oldst'); S.stamps = []; S.played = { oldst: ['quiz'] }; S.did = {}; ['meet', 'card', 'sig'].forEach(k => dirDid(l, k)); const a = S.stamps.length; stampGo(l); stampGo(l); return [a, S.stamps.join()].join(); }); ok(r === '0,oldst', N + ':到了就有紀念章,不重複給 ' + r);
        }
        if (part === 3) {
        // 招牌玩法
        const sigs = {
          houtong: async () => { const o = [], bx = document.querySelector('#dbx'); for (let i = 0; i < 5; i++) { fitBad().forEach(x => o.push(x)); const t = T(document.querySelector('.clip').textContent), k = Object.keys(CAT_LOOK).find(k => t.includes(TX(CAT_LOOK[k]))); if (!i) { [...bx.querySelectorAll('[data-f]')].find(e => e.dataset.f !== k).click(); await w8(40); fitBad().forEach(x => o.push(x)); } if (!k) return [...o, '找不到 ' + t]; bx.querySelector(`[data-f=${k}]`).click(); await w8(800); } await pass(() => document.querySelector('.mwho')); const w = document.querySelectorAll('.mwho'); if (w.length !== 5) o.push('認識 ' + w.length); const p = document.querySelector('.overlay .pb'); if (p.scrollWidth > p.clientWidth + 1) o.push('朋友清單超出'); w[0].click(); await w8(150); if (!/有貼紙了/.test(T(document.querySelector('.mwho').textContent))) o.push('上色後沒更新'); return o; },
          yehliu: async () => { const o = [], bx = document.querySelector('#dbx'); for (let i = 0; i < 3; i++) { fitBad().forEach(x => o.push(x)); if (!/yehliu_/.test(bx.querySelector('.rock').style.backgroundImage)) o.push('沒有圖'); bx.querySelector('.dopt .btn').click(); await w8(60); fitBad().forEach(x => o.push(x)); const d = bx.querySelector('.rkd').getBoundingClientRect(), b = [...bx.children].filter(x => x.matches('.btn')).pop(); if (b.getBoundingClientRect().top < d.bottom) o.push('按鈕蓋到說明'); b.click(); await w8(60); } return o; },
          qigu: async () => { const o = [], bx = document.querySelector('#dbx'); fitBad().forEach(x => o.push(x)); const b = [...bx.children].filter(x => x.matches('.btn')).pop(), w = bx.querySelector('.far'), a = w.style.transform, P = (t, x) => bx.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: 300, bubbles: true })); P('pointerdown', 700); P('pointermove', 400); P('pointerup', 400); if (w.style.transform === a) o.push('拖不動'); b.click(); await w8(40); fitBad().forEach(x => o.push(x)); P('pointerdown', 10); P('pointerup', 10); bx.querySelector('[data-f=egret]').click(); await w8(30); fitBad().forEach(x => o.push(x)); bx.querySelectorAll('[data-f=spoonbill]').forEach(e => e.click()); b.click(); return o; },
          wuling: async () => { const o = [], bx = document.querySelector('#dbx'); fitBad().forEach(x => o.push(x)); let wrong = 0, seen = null; const t = Date.now(); while (Date.now() - t < 60000 && document.querySelector('#dbx') && !document.querySelector('.overlay')) { const g = bx.querySelector('.gate'); if (g && g !== seen) { seen = g; const txt = [...g.children].map(c => T(c.textContent)), G = SALMON_GATE.find(G => txt.some(x => x.includes(TX(G[G.ok][1])))), i = txt.findIndex(x => x.includes(TX(G[G.ok][1]))), go = wrong++ ? i : 1 - i; window.__go = go; if (wrong > 5) break; } if (g) { const r = bx.getBoundingClientRect(); bx.dispatchEvent(new PointerEvent('pointermove', { clientX: r.left + (window.__go ? 720 : 240), clientY: 300 })); } fitBad().forEach(x => { if (!o.includes(x)) o.push(x); }); await w8(120); } if (wrong !== 4) o.push('關卡數 ' + wrong); return o; },
          nara: async () => { const o = [], bx = document.querySelector('#dbx'); fitBad().forEach(x => o.push(x)); bx.querySelector('[data-y="0"]').click(); await w8(40); fitBad().forEach(x => o.push(x)); bx.querySelectorAll('[data-y="1"]').forEach(b => b.click()); await until(() => bx.querySelector('.deer')); const b = [...bx.children].filter(x => x.matches('.btn')).pop(), P = t => b.dispatchEvent(new PointerEvent(t, { pointerId: 1, bubbles: true })); fitBad().forEach(x => o.push(x)); P('pointerdown'); if (!await until(() => b.dataset.a === '1')) o.push('走不到'); await w8(1700); if (b.dataset.a === '1') o.push('太近沒有退回'); P('pointerup'); await w8(100); P('pointerdown'); await until(() => b.dataset.a === '1'); P('pointerup'); if (!await until(() => bx.querySelector('.dopt'), 8000)) o.push('沒有題目'); for (let i = 0; i < 2; i++) { if (!i) { bx.querySelector('[data-o=no]').click(); await w8(40); } fitBad().forEach(x => o.push(x)); bx.querySelector('[data-o=ok]').click(); await w8(50); fitBad().forEach(x => o.push(x)); [...bx.children].filter(x => x.matches('.btn')).pop().click(); await w8(60); } return o; }
        };
        for (const [id, fn] of Object.entries(sigs)) {
          await pg.evaluate(id => { const l = L(id); S.friends = []; S.cards = {}; S.did = {}; S.best = { [id]: { quiz: { s: 3 } } }; S.dir.L = {}; dirL(l).c = [{ k: 'sig' }]; advMenu(l); }, id); await pg.waitForTimeout(80); const st = await pg.evaluate(() => { const c = document.querySelector('.dirc'); if (c) { c.click(); return ''; } return T(stage.textContent).slice(0, 160); }); if (st) { bad.push(id + ' 沒有卡片:' + st); continue; } await pg.waitForTimeout(150); r = await pg.evaluate('(' + fn + ')()');
          const e = await pg.evaluate(async id => { const o = []; if (!await pass(() => PL() && (S.did[id] || []).includes('sig') && (Object.keys(S.cards).length || S.friends.length), 16000)) o.push('沒走完'); await w8(1500); await pass(PL); const f = SIG[id].f; if (f && !S.friends.includes(f)) o.push('沒認識主角'); if (!f && S.friends.length !== 5) o.push('貓 ' + S.friends.length); return o; }, id); r.concat(e).forEach(x => bad.push(id + ' ' + x));
        } ok(!bad.length, N + ':5 個招牌玩法都走得完、不破版 ' + bad.join('|'));
        }
        ok(!er.length, N + ':沒有 console error ' + er.slice(0, 3).join('|')); await cx.close();
      };
      await Promise.all([run(false, 1), run(true, 1), run(false, 2), run(true, 2), run(false, 3), run(true, 3)]);
    },

    async save() {
      const [pg, er, cx] = await open();
      const r = await pg.evaluate(() => {
        const o = migrateSave({ name: 'old', active: 'a', eels: { a: mkEel('橘橘'), b: mkEel('白白') }, ver: SAVE_VER, t: Date.now() }); delete o.pestSeen; delete o.arrive; delete o.met; delete o.metDay; delete o.metTip; delete o.pano; delete o.panoStyle;
        o.friends = Object.keys(FRIENDS).slice(0, 40); o.stamps = LOCS.slice(0, 25).map(l => l.id); o.pests = { hornet: 1, ibis: 1 }; o.played = { oldst: ['quiz'] }; o.cards = LOCS.slice(0, 12).map(l => ({ k: 'scene_' + l.id, n: l.n, svg: '<svg></svg>' }));
        if (o.home) o.home.souv = ['a', 'b', 'c']; const cnt = s => JSON.stringify([s.friends, s.stamps, s.cards, s.home && s.home.souv, s.pests, s.played]);
        const raw = JSON.stringify(o), a = cnt(o); S = migrateSave(JSON.parse(raw)); const b = cnt(S); let e = ''; try { home(); map(); advMenu(LOCS[0]); advMenu(LOCS.find(l => l.id === 'yehliu')); pestBook(); home(); } catch (x) { e = x.message; }
        return { same: a === b && cnt(S) === a, e, n: [S.friends.length, S.stamps.length, S.cards.length], ver: S.ver };
      });
      ok(r.same && !r.e, `舊存檔:朋友 ${r.n[0]}、紀念章 ${r.n[1]}、明信片 ${r.n[2]}、紀念品都沒變 ` + r.e); ok(!er.length, '舊存檔沒有 console error ' + er.slice(0, 3)); await cx.close();
    },

    async pano() {
      const run = async zy => {
        const N = zy ? '全景(注音)' : '全景', [pg, er, cx] = await open({ zy });
        await pg.evaluate(() => { S.panoStyle = 'real'; advMenu(LOCS.find(l => l.id === 'yehliu')); }); await pg.waitForTimeout(150);      // 樣板時選過真實感的存檔也要能開
        await pg.evaluate(() => document.querySelector('[data-k=pano]').click()); ok(await wait(pg, () => PANO_V && PANO_V.ready && !PANO_V.flat && PANO_V.frames > 0), N + ':打得開');
        const get = () => pg.evaluate(() => ({ y: PANO_V.yaw, p: PANO_V.pitch, s: PANO_V.s })), px = () => pg.evaluate(async () => { const c = document.querySelector('#pcv'), g = c.getContext('webgl'); PANO_V.wake(); return new Promise(ok => { const f = () => { PANO_V.turn(0, 0); requestAnimationFrame(() => { const b = new Uint8Array(4 * 64); let s = ''; for (let i = 1; i < 6; i++) { g.readPixels(Math.floor(c.width * i / 6), Math.floor(c.height / 3), 4, 4, g.RGBA, g.UNSIGNED_BYTE, b); s += [b[0], b[1], b[2]].join() + ' '; } ok(s); }); }; f(); }); });
        const a = await get(); await pg.mouse.move(700, 250); await pg.mouse.down(); await pg.mouse.move(500, 300, { steps: 6 }); await pg.waitForTimeout(120); await pg.mouse.up(); await pg.waitForTimeout(100); const b = await get(); ok(b.y > a.y + 8 && b.p > a.p + 2, `${N}:拖曳可以環顧(${a.y.toFixed(0)}° → ${b.y.toFixed(0)}°)`);
        const p1 = await px(); ok(p1.split(' ').filter(Boolean).some(x => x !== '0,0,0'), N + ':真的有畫出來');
        const turned = await pg.evaluate(async () => { const y = []; for (let i = 0; i < 12; i++) { PANO_V.turn(30, 0); await new Promise(r => setTimeout(r, 20)); y.push(Math.round(PANO_V.yaw)); } return new Set(y).size; }); ok(turned === 12, N + ':可以轉完一整圈');
        // 每一站的圈圈都點得到、不破版
        const hot = await pg.evaluate(async zy => {
          const out = [], w = ms => new Promise(r => setTimeout(r, ms)), P = PANO.yehliu;
          for (const s of [1, 2, 3]) {
            if (PANO_V.s !== s) { const b = document.querySelector(`#psp [data-go="${s}"]`); if (!b) { out.push('沒有往 ' + s + ' 的箭頭'); break; } b.click(); for (let i = 0; i < 150 && !(PANO_V.s === s && PANO_V.a && !PANO_V.b && document.querySelector(`#psp [data-hot="${P.hot.find(h => h.s === s).id}"]`)); i++) await w(40); }
            for (const h of P.hot.filter(h => h.s === s)) {
              const b = document.querySelector(`[data-hot="${h.id}"]`); if (!b) { out.push('沒有 ' + h.id); continue; } const it = PANO_V.items().find(i => i.el === b); PANO_V.yaw = it.yw; PANO_V.pitch = it.pt; PANO_V.turn(0, 0); const f0 = PANO_V.frames; for (let i = 0; i < 60 && PANO_V.frames <= f0; i++) await w(20);
              const r = b.getBoundingClientRect(), S0 = stage.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; if (Math.hypot(cx - S0.left - S0.width / 2, cy - S0.top - S0.height / 2) > 30) out.push(h.id + ' 位置不對');
              if (!b.contains(document.elementFromPoint(cx, cy))) { const e = document.elementFromPoint(cx, cy); out.push(h.id + ' 被擋住 ' + (e && (e.className.baseVal || e.className || e.tagName))); }
              b.click(); await w(60); const o = document.querySelector('.overlay .pb'); if (!o) { out.push(h.id + ' 點不開'); continue; } if (o.scrollWidth > o.clientWidth + 1) out.push(h.id + ' 超出'); document.querySelector('.overlay .pf .btn.go').click(); await w(200);
            }
          }
          return { out, seen: S.pano.yehliu.length, n: P.hot.length };
        }, zy); ok(!hot.out.length && hot.seen === hot.n, `${N}:三站都走得到,${hot.seen} / ${hot.n} 個圈圈都點得開 ` + hot.out.join('|'));
        ok(await pg.evaluate(() => { const g = document.querySelector('#pcv').getContext('webgl'); return !document.querySelector('[data-k=panostyle]') && Object.keys(PANO_V.tex).join() === 's1,s2,s3' && Object.values(PANO_V.tex).every(t => g.isTexture(t)); }), N + ':三站的圖都在,沒有畫風切換鈕');
        await pg.evaluate(async () => { document.querySelector('#psp [data-go="2"]').click(); await new Promise(r => setTimeout(r, 150)); document.querySelector('#psp [data-go="3"]').click(); }); await wait(pg, () => !PANO_V.b); await pg.waitForTimeout(700);
        ok(await pg.evaluate(() => PANO_V.s === 3 && !PANO_V.b && PANO_V.a === PANO_V.tex.s3 && !!document.querySelector('#psp [data-hot=hermit]')), N + ':淡入到一半又走回來,風景和圈圈是同一站');
        await pg.evaluate(() => [...document.querySelectorAll('.btn')].find(b => b.textContent.replace(/[ㄅ-ㄩˊˇˋ˙]/g, '').includes('回景點')).click()); await pg.waitForTimeout(200); ok(await pg.evaluate(() => !!document.querySelector('#cmp') && !PANO_V), N + ':回得到景點頁,全景有關掉');
        ok(!er.length, N + ':沒有 console error ' + er.slice(0, 3).join('|')); await cx.close();
      };
      const back = async (N, o) => {
        const [pg, er, cx] = await open({ quiet: 1, ...o }); await pg.evaluate(() => panoView(LOCS.find(l => l.id === 'yehliu'))); const f = await wait(pg, () => PANO_V && PANO_V.flat);
        const r = await pg.evaluate(async () => { const b = document.querySelectorAll('[data-hot]'); b[0].click(); await new Promise(r => setTimeout(r, 100)); return { n: b.length, o: !!document.querySelector('.overlay .pb'), im: !!document.querySelector('#pv img') }; }); ok(f && r.n === 10 && r.o && r.im && !er.length, N + ':退回平面風景圖,介紹還點得到 ' + er.slice(0, 2)); await cx.close();
      };
      await Promise.all([run(false), run(true), back('沒有 WebGL', { init: () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; } }), back('全景圖載不到', { route: pg => pg.route('**/img/pano/**', r => r.abort()) })]);
      const F = fs.readdirSync(path.join(root, 'img/pano')).filter(f => /\.webp$/.test(f)); const kb = F.map(f => fs.statSync(path.join(root, 'img/pano', f)).size / 1024);
      ok(F.join() === 'yehliu_1_book.webp,yehliu_2_book.webp,yehliu_3_book.webp' && kb.every(k => k >= 400 && k <= 1024), '全景圖 3 張(繪本感),每張 0.4~1 MB:' + F.map((f, i) => f.slice(7, 8) + ' ' + kb[i].toFixed(0) + 'KB').join('、'));
    },

    async trip() {
      const D = path.join(__dirname, 'trip_test'), want = process.argv.slice(3), q = fs.readdirSync(D).filter(f => f !== 'lib.js' && (!want.length || want.includes(f.slice(0, -3))));
      const one = async () => { for (let f; (f = q.shift());) await new Promise(r => require('child_process').execFile(process.execPath, [path.join(D, f)], { maxBuffer: 1e8 }, (e, out) => { console.log(out.trim()); if (e) bad++; r(); })); };
      await Promise.all([one(), one(), one()]);
    },

    async fps() {
      const [pg, , cx] = await open();
      const r = await pg.evaluate(async () => { panoView(LOCS.find(l => l.id === 'yehliu')); while (!(PANO_V && PANO_V.ready && PANO_V.frames)) await new Promise(r => setTimeout(r, 50)); await new Promise(r => setTimeout(r, 800)); const g = document.querySelector('#pcv').getContext('webgl'), x = g.getExtension('WEBGL_debug_renderer_info'); PANO_V.spin = .03; PANO_V.wake(); const n = PANO_V.frames, t = performance.now(); await new Promise(r => setTimeout(r, 5000)); const f = (PANO_V.frames - n) / (performance.now() - t) * 1000; PANO_V.spin = 0; return { f, gpu: x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : '?', w: document.querySelector('#pcv').width }; });
      console.log(`全景轉動時 ${r.f.toFixed(1)} FPS(畫布寬 ${r.w};${r.gpu})`); await cx.close();
    }
  };
  // 全部跑:每一組各開一個瀏覽器,做完就關(軟體算圖的負擔會留在同一個瀏覽器裡,後面的組會慢到逾時)
  const all = async g => { for (const L of g) await Promise.all(L.map(m => new Promise(r => require('child_process').execFile(process.execPath, [__filename, m], { maxBuffer: 1e8 }, (e, out) => { console.log(`== ${m}
` + out.trim()); if (e) bad++; r(); })))); };
  try { if (only) await T[only](); else await all([['data', 'save'], ['flow', 'meet'], ['dir'], ['pano'], ['trip'], ['fps']]); }
  catch (e) { ok(false, '測試中斷:' + (e.stack || e).toString().slice(0, 600)); }
  await br.close(); srv.close(); console.log(bad ? `有問題 ${bad} 項` : 'ALL OK'); process.exit(bad ? 1 : 0);
})();
