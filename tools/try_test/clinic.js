// 小鎮診所:56 種病和 6 種動物都從頭走到尾;每一種檢查、治療、獸醫的小動作,另外用真的手指(滑鼠)照 PAGE.clinic.next() 說的做一次
// 分段:data wait one walk extra text cast mini vet old
module.exports = async (page, ok, H) => {
  const E = H.ev, m = page.mouse, n = sel => page.locator(sel).count(), F = 20, has = sel => page.waitForSelector(sel, { timeout: 6000 }).then(() => true, () => false);
  // 照 next() 做一個手勢
  const move = async g => { await m.move(...g.p[0]); await m.down(); for (const q of g.p.slice(1)) await m.move(...q, { steps: 8 }); await H.wait(g.hold ? Math.max(60, g.hold / F * 1.3) : 20); await m.up(); await H.wait(30); };
  // 把現在這個小動作做完。回傳手勢數,做不完是 0
  const hand = async (look, max = 60) => { let idle = 0, seen = 0; for (let i = 1; i <= max; i++) { const s = await E(() => { const r = document.querySelector('.cl-res .bt'), a = document.querySelector('.cl-act'); return { a: !!a, r: !!r, g: a && !r ? PAGE.clinic.next() : null }; }); if (!s.a) return i; if (look && !seen) { seen = 1; await H.look(look); } if (s.r) { if (look) await H.look(look + ' 結果'); await H.tap('.cl-res .bt'); continue; } if (!s.g) { if (++idle > 40) return 0; await H.wait(40); continue; } if (s.g.p.some(q => !q || !isFinite(q[0]) || !isFinite(q[1]) || q[0] < 0 || q[0] > 1024 || q[1] < 64 || q[1] > 768)) { ok(false, `${look} 手指位置在畫面外 ${JSON.stringify(s.g.p)}`); return 0; } await move(s.g); } return 0; };
  const ONLY = process.env.CLINIC, run = k => !ONLY || ONLY.split(',').includes(k);      // CLINIC=walk,mini 只測那幾段(可以拆開同時跑)
  await E(() => { T.clinic = undefined; PAGE.clinic.init(); });

  /* 資料 */
  if (run('data')) {
  const bad = await E(() => { const o = [], C = CLINIC_CASES, ids = C.map(c => c.id); if (C.length !== 56 || new Set(ids).size !== 56) o.push('病例數 ' + C.length); if (CLINIC_VET.length !== 6) o.push('獸醫 ' + CLINIC_VET.length);
    const dose = /毫克|公克|毫升|微克|\d\s*(mg|ml|cc|g|顆|錠|匙|單位)|每公斤|普拿疼|阿斯匹|布洛芬|乙醯|安莫西林|盤尼西林|青黴素|紅黴素|類固醇|克流感|瑞樂沙|撲熱|伊普/i;
    for (const c of C) { const t = JSON.stringify({ ...c, src: 0 }); if (dose.test(t)) o.push(c.id + ' 有劑量或藥名 ' + t.match(dose)[0]); if (!(c.src.length >= 2) || c.src.some(s => !/^https:/.test(s.u))) o.push(c.id + ' 來源不到兩個'); if (c.ddx.length !== 2 || c.ddx.some(d => !ids.includes(d[0]) || !d[1])) o.push(c.id + ' 選錯沒有說明'); if (!c.no.length || c.no.some(x => !x[1])) o.push(c.id + ' 不適合的沒有說明'); if (c.tips.some(x => !x[1] && !x[2])) o.push(c.id + ' 叮嚀沒有說明'); if (!c.warn || !c.know) o.push(c.id + ' 沒有就醫提醒'); c.key.concat(Object.keys(c.exam)).forEach(k => { if (!CLN.EX[k] || !CLA.EXAM[k]) o.push(c.id + ' 沒有檢查 ' + k); }); c.treat.forEach(x => { if (!CLN.TR[x[0]] || !CLA.TREAT[x[0]]) o.push(c.id + ' 沒有治療 ' + x[0]); }); c.no.forEach(x => { if (!CLA.TREAT[x[0]]) o.push(c.id + ' 沒有圖 ' + x[0]); }); Object.keys(c.ask).forEach(k => { if (!CLA.ASK[k]) o.push(c.id + ' 沒有問題 ' + k); });
      const w = CLN.whoFor(c.id); if (w.length < 2) o.push(c.id + ' 只有一位居民'); if (/vaccine|pox|entero/.test(c.id) && w.some(i => !['bun', 'squirrel', 'frog'].includes(i))) o.push(c.id + ' 要小朋友'); if (/backpain|meridian|shoulder/.test(c.id) && w.some(i => ['bun', 'squirrel', 'frog'].includes(i))) o.push(c.id + ' 要大人'); }
    for (const v of CLINIC_VET) { if (v.src.length < 2 || dose.test(JSON.stringify({ ...v, src: 0 }))) o.push(v.id); if (v.opts.length !== 3 || v.opts.filter(x => x[1]).length !== 1 || v.opts.some(x => !x[2])) o.push(v.id + ' 選項'); v.steps.forEach(s => { if (!CLN.VT[s]) o.push(v.id + ' 沒有 ' + s); }); }
    for (const [id, N] of Object.entries(CLN.NEED)) { const L = C.find(c => c.id === id).treat.map(t => t[0]); for (const k in N) for (const p of N[k]) if (!L.includes(k) || !L.includes(p)) o.push(id + ' 順序寫錯 ' + k + ' ' + p); } return o; }); ok(!bad.length, bad.slice(0, 8).join('、'));
  const q = await E(() => { const o = new Set(), L = []; for (let i = 0; i < 40; i++) { const c = PAGE.clinic.rules.newCase({}); o.add(c.id); T.clinic.seen[c.id] = 1; L.push(c.tools.length); } T.clinic.seen = {}; return [o.size, Math.min(...L), Math.max(...L)]; }); ok(q[0] === 40, `沒看過的先來 ${q[0]}`); ok(q[1] >= 5 && q[2] <= 8, `工具盤 ${q}`);
  }

  /* 候診區 */
  if (run('wait')) {
  await H.open('clinic'); ok(await n('.cl-wait') === 4 && await n('.cl-nur, .cl-eel') > 0, '候診區有四位病人'); await H.look('候診區'); await H.shot('wait'); const q1 = await E(() => T.clinic.q.map(x => x.id).join()); await E(() => { nextDay && PAGE.clinic.day(); go('clinic'); }); await H.wait(100); ok(q1 !== await E(() => T.clinic.q.map(x => x.id).join()), '隔天換一批病人');
  await H.tap('.cl-book'); ok(await n('.cl-tabs .bt') >= 5, '病例本有分類'); let cnt = 0; for (let i = 0; i < await n('.cl-tabs .bt'); i++) { await H.tap('.cl-tabs .bt', i); cnt += await n('.cl-bi'); await H.look('病例本 ' + i); } ok(cnt === 56, `病例本 ${cnt} 個`); await H.shot('book'); await H.tap('.cl-tabs .bt', 1); await H.tap('.cl-bi', 1); ok(await n('.cl-chart') === 1, '病例本可以直接開始');
  }

  /* 看完一位:每一步都用手指,帶著 back 從小鎮來 */
  if (run('one')) {
  await H.open('clinic', { npc: 'squirrel', id: 'scrape', back: 'town' }); ok(await E(() => CLN.state().npc === 'squirrel' && CLN.state().id === 'scrape'), '指定的居民和病'); await has('.cl-q .q'); await H.look('問診'); await H.shot('ask'); const line = await E(() => document.querySelector('.cl-bub').textContent.length); ok(line > 3, '病人先說哪裡不舒服');
  const no = await E(() => { const c = CLINIC_CASES.find(c => c.id === 'scrape'); return [...document.querySelectorAll('.cl-q .q')].findIndex(b => !c.ask[b.dataset.k]); }); await H.tap('.cl-q .q', no); ok(/好/.test(await E(() => document.querySelector('.cl-bub').textContent)), '沒有的症狀回答好像沒有'); await H.wait(60);
  const rs = await n('.cl-chart .r'); const yes = await E(() => { const c = CLINIC_CASES.find(c => c.id === 'scrape'); return [...document.querySelectorAll('.cl-q .q')].map((b, i) => c.ask[b.dataset.k] ? i : -1).filter(i => i >= 0); }); await H.tap('.cl-q .q', yes[0]); await H.wait(60); ok(await n('.cl-chart .r') === rs + 1, '線索寫上病歷板');
  await E(() => go('clinic')); await H.wait(150); ok(await E(() => CLN.state() && CLN.state().asked.length === 2), '換注音以後從同一步繼續'); await H.tap('.cl-q .q:not(.off)'); await has('.cl-go .bt'); await H.tap('.cl-go .bt'); await has('.cl-t .t'); await H.look('檢查工具'); await H.shot('exam'); ok(await n('.cl-ask .bt') === 0, '還沒檢查不能判斷');
  for (const k of await E(() => CLINIC_CASES.find(c => c.id === 'scrape').key)) { await H.tap(`.cl-t .t[data-k=${k}]`); await has('.cl-act'); ok(await hand('檢查 ' + k), '用手指檢查 ' + k); await H.wait(80); } await H.tap('.cl-ask .bt'); await has('.cl-n .d'); await H.look('判斷'); await H.shot('judge');
  const snap = () => E(() => JSON.stringify([CLN.state().st || 0, CLN.state().left, CLN.state().did])), w0 = await snap(); await H.tap('.cl-n .d:not([data-k=scrape])'); await has('.tk'); await H.look('選錯的說明'); await H.shot('wrong'); const why = await E(() => { const c = CLINIC_CASES.find(c => c.id === 'scrape'), s = document.querySelector('.tkt').cloneNode(true); s.querySelectorAll('rt,.zy b,.zy i').forEach(e => e.remove()); return ZY_ON || c.ddx.some(d => s.textContent.includes(d[1].replace(/\[[^\]]*\]/g, '').slice(0, 6))); }); ok(why, '選錯說出原因(資料原文)'); await H.talk(); ok(await n('.cl-n .d.off') === 1 && w0 === await snap(), '選錯只有卡片變淡'); await H.tap('.cl-n .d[data-k=scrape]'); await has('.cl-tray .cl-t'); await H.wait(200); await H.look('治療'); await H.shot('treat');
  const T1 = await E(() => { const c = CLINIC_CASES.find(c => c.id === 'scrape'); return { no: c.no.map(x => x[0]), tr: c.treat.map(x => x[0]), need: CLN.NEED.scrape }; }); for (const k of T1.no) { await H.tap(`.cl-t .t[data-k=${k}]`); await has('.tk'); await H.look('先攔下來'); await H.talk(); } ok(w0 === await snap(), '選到不適合的,病人不受影響'); const late = T1.tr.find(k => T1.need[k]); await H.tap(`.cl-t .t[data-k=${late}]`); await has('.tk'); await H.talk(); ok(w0 === await snap() && await n('.cl-act') === 0, '安全順序:先清洗');
  for (const k of T1.tr) { await H.tap(`.cl-t .t[data-k=${k}]`); await H.wait(120); await H.talk(); await has('.cl-act'); ok(await hand('治療 ' + k), '用手指治療 ' + k); await H.wait(150); } ok(await E(() => !!CLN.state().left.pad), '敷料留在病人身上'); await has('.cl-n.tip .d'); await H.look('叮嚀'); await H.shot('tips');
  const tipN = await E(() => CLINIC_CASES.find(c => c.id === 'scrape').tips.map((t, i) => [i, t[1]])); for (const [i, g] of tipN.sort((a, b) => a[1] - b[1])) { await H.tap(`.cl-n.tip .d[data-k="${i}"]`); if (!g) { await has('.tk'); await H.talk(); } } await has('.cl-warn'); await H.look('什麼時候要看醫生'); await H.shot('warn'); await H.tap('.wb .row .bt'); await has('.tk'); await H.talk();
  for (let i = 0; i < 12 && !await n('.cl-go .bt'); i++) { await H.wait(120); if (await n('.cl-bigcard')) { await H.look('卡片'); await H.shot('card'); await H.tap('.wb .row .bt'); } await H.talk(); } await H.look('看完了'); await H.tap('.cl-go .bt'); await H.wait(200); ok(await E(() => KIT.page) === 'town', '看完回到小鎮'); ok(await E(() => T.clinic.seen.scrape === 1), '記得看過');
  }

  /* 56 種病都走一遍(小動作用捷徑) */
  if (run('walk') || run('extra')) {
  const walk = id => E(async id => {
    const nap = t => new Promise(r => setTimeout(r, t)), $1 = s => document.querySelector(s), c = CLINIC_CASES.find(c => c.id === id), log = [], seen = { hosp: 0, warn: 0, no: 0, say: [] }; const clk = e => { const r = e.getBoundingClientRect(), o = { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 }; e.dispatchEvent(new PointerEvent('pointerdown', o)); e.dispatchEvent(new PointerEvent('pointerup', o)); e.dispatchEvent(new MouseEvent('click', o)); };
    go('clinic', { id }); const nurse = [];
    for (let i = 0; i < 900; i++) {
      await nap(12); const P = CLN.state(); if (!P) return { ok: 1, ...seen, nurse }; if (P.place === 'hosp') seen.hosp = 1; const tk = $1('.tk'); if (tk) { const s = tk.querySelector('.tkt').textContent; if (nurse[nurse.length - 1] !== s) nurse.push(s); const b = tk.querySelector('.tko .bt'); clk(b || tk); continue; } if ($1('.cl-act')) { PAGE.clinic.auto(); continue; }
      const w = $1('.wb .row .bt'); if (w) { if ($1('.cl-warn')) seen.warn = 1; clk(w); continue; } const go1 = $1('.cl-tray .cl-go .bt'); if (go1) { clk(go1); continue; } if (P.step === 'ask') { const b = $1('.cl-q .q:not(.off)'); b && clk(b); } else if (P.step === 'exam') { const k = c.key.find(k => !P.exams.includes(k)), b = k ? $1(`.cl-t .t[data-k=${k}]`) : $1('.cl-ask .bt'); b && clk(b); } else if (P.step === 'judge') { const k = P.names.find(x => x !== id && !P.out.includes(x)) || id, b = $1(`.cl-n .d[data-k=${k}]`); b && clk(b); } else if (P.step === 'treat') { const k = c.no.map(x => x[0]).find(k => !P.bad.includes(k)) || c.treat.map(x => x[0]).find(k => !P.did.includes(k) && ((CLN.NEED[id] || {})[k] || []).every(p => P.did.includes(p))), b = k && $1(`.cl-t .t[data-k=${k}]`); b && clk(b); } else if (P.step === 'tips') { const b = $1('.cl-n.tip .d:not(.off)'); b && clk(b); }
    } return { ok: 0, step: CLN.state() && CLN.state().step, html: document.querySelector('.cl-tray') && document.querySelector('.cl-tray').textContent.slice(0, 60) };
  }, id);
  const ids = run('walk') ? await E(() => CLINIC_CASES.map(c => c.id)) : ['migraine','motion','mouthsore','dryeye'];
  for (const id of ids) { const r = await walk(id); ok(r.ok, `${id} 走不完 ${r.step} ${r.html}`); if (!r.ok) continue; const X = await E(id => { const c = CLINIC_CASES.find(c => c.id === id); return { er: !!c.er, h: !!CLN.HOSP[id] }; }, id); ok(r.warn, id + ' 有就醫提醒'); if (X.er || X.h) ok(r.hosp, id + ' 送到醫院'); if (!H.zy) ok(r.nurse.some(s => s.includes('這是遊戲，身體不舒服要告訴大人喔')), id + ' 最後的提醒'); }
  ok(await E(ids => ids.every(id => T.clinic.seen[id]),ids), '看診進度有存檔'); ok(await E(() => T.clinic.cards.length > 0 && T.clinic.cards.length <= 12 && T.clinic.back.length <= 4 && JSON.stringify(T.clinic).length < 20000), '卡片和回診記在存檔裡');
  }

  /* 最長的字也放得下 */
  if (run('text')) {
  for (const id of await E(() => { const C = CLINIC_CASES, top = f => C.slice().sort((a, b) => f(b) - f(a)).slice(0, 3).map(c => c.id); return [...new Set([...top(c => c.warn.length), ...top(c => Math.max(...c.tips.map(t => t[0].length))), ...top(c => Math.max(...c.say.map(t => t.length)))])]; })) {
    await E(id => { go('clinic', { id }); }, id); await has('.cl-q .q'); await H.look(id + ' 問診'); await E(() => { const P = CLN.state(); P.step = 'judge'; go('clinic'); }); await has('.cl-n .d'); await H.look(id + ' 判斷'); await E(() => { CLN.state().step = 'treat'; go('clinic'); }); await has('.cl-tray .cl-t'); await H.look(id + ' 治療'); await E(() => { CLN.state().step = 'tips'; go('clinic'); }); await has('.cl-n.tip .d'); await H.look(id + ' 叮嚀'); await E(() => { const P = CLN.state(), c = CLINIC_CASES.find(c => c.id === P.id); P.told = P.tips.filter(i => c.tips[i][1]); go('clinic'); }); await has('.cl-warn'); await H.look(id + ' 就醫提醒'); await H.shot('warn-' + id); await H.tap('.wb .row .bt'); }
  }

  /* 打石膏 → 過幾天回來拆 */
  if (run('cast')) {
  await E(() => { T.clinic.back = [{ npc: 'cat', id: 'wrist', k: 'cast', day: T.day, left: { cast: { c: '#a8d0f0', art: '' } } }]; go('clinic', { id: 'cold' }); PAGE.clinic.day(); go('clinic'); }); await H.wait(150); await H.look('有人回診'); await H.shot('back'); await H.tap('.cl-wait.vis'); await has('.tk'); await H.talk(); await has('.cl-act'); ok(await hand('拆石膏'), '用手指拆石膏'); for (let i = 0; i < 14 && await E(() => T.clinic.back.length); i++) { await H.talk(); if (await n('.wb .row .bt')) await H.tap('.wb .row .bt'); await H.wait(120); } ok(await E(() => T.clinic.back.length) === 0, '拆完就不用再回來');
  }

  /* 每一種小動作,用真的手指 */
  if (run('mini')) {
  const mini = (kind, k, id) => E(([kind, k, id]) => { const c = CLINIC_CASES.find(c => c.id === id), t = kind === 'EX' ? c.exam[k] : c.treat.find(x => x[0] === k)[1], X = { npc: PAGE.clinic.rules.newCase({ id }).npc, id, c, k, left: {}, txt: t }; window.VAL = null; CLN.act(document.querySelector('.cl-root'), kind === 'EX' ? { ic: CLA.EXAM[k][0], res: t, run: A => CLN.EX[k](A, X) } : { ic: CLA.TREAT[k][0], sub: t, run: A => CLN.TR[k](A, X) }).then(v => { window.VAL = v; }); }, [kind, k, id]);
  const EXL = await E(() => Object.keys(CLN.EX).map(k => [k, (CLINIC_CASES.find(c => c.key.includes(k) && c.exam[k]) || CLINIC_CASES.find(c => c.exam[k]) || {}).id])); for (const [k, id] of EXL) ok(id, '有病例用到檢查 ' + k);
  const more = 'rapid:strep move:wrist move:tetanus move:backpain breath:lactose xray:pneu xray:sprain label:foodpoi atest:contact belly:gas'.split(' ').map(s => s.split(':')); await H.open('clinic');
  for (const [k, id] of [...EXL, ...more]) if (id && await E(([k, id]) => !!CLINIC_CASES.find(c => c.id === id).exam[k], [k, id])) { await mini('EX', k, id); await H.wait(40); ok(await hand(`檢查 ${k}/${id}`), `用手指做檢查 ${k}(${id})`); }
  const TRL = await E(() => Object.keys(CLN.TR).filter(k => k !== 'uncast').map(k => [k, (CLINIC_CASES.find(c => c.treat.some(t => t[0] === k)) || {}).id])); for (const [k, id] of TRL) ok(id, '有病例用到治療 ' + k);
  const var2 = 'rest:myopia drops:otitis shot:vaccine shot:anaph shot:snake bandage:sprain bandage:burn bandage:splinter ice:aconj ice:hives ice:bee clean:bee clean:splinter clean:cut clean:contact clean:tetanus calm:nosebleed calm:snake calm:vaccine calm:anaph call119:snake call119:cleaner call119:tetanus call119:anaph heat:neck heat:shoulder tuina:neck acu:backpain wash:tinea wash:conj raise:gerd raise:wrist raise:sprain walk:neck walk:shoulder walk:backpain avoid:contact avoid:gas avoid:gastritis avoid:cleaner avoid:lactose avoid:backpain food:t1d food:lactose ointment:tinea ointment:contact'.split(' ').map(s => s.split(':'));
  for (const [k, id] of [...TRL, ...var2]) if (id && await E(([k, id]) => CLINIC_CASES.find(c => c.id === id).treat.some(t => t[0] === k), [k, id])) { await mini('TR', k, id); await H.wait(40); ok(await hand(`治療 ${k}/${id}`), `用手指做治療 ${k}(${id})`); const v = await E(() => window.VAL), need = { cast: 'cast', splint: 'splint', glasses: 'glasses', mask: 'mask', cup: 'cup' }[k]; if (need) ok(v && v[need], k + ' 留在病人身上'); }
  }

  /* 獸醫室:六種動物,全部用手指;選錯有說明 */
  if (run('vet')) {
  const VL = await E(() => CLINIC_VET.map(v => [v.id, v.sp])); for (const [id, sp] of VL) {
    await E(([id, sp]) => { window.VD = []; go('home'); PAGE.clinic.vet({ id, sp, name: '布丁', a: { sp, skin: 1 }, done: v => VD.push(v) }); }, [id, sp]); await has('.tk'); await H.talk(); await H.look('獸醫 ' + id); for (let i = 0; i < 3; i++) { await H.tap('.cl-find'); await H.wait(40); } await H.look('獸醫看到 ' + id); await H.shot('vet-' + id); let a = 0; for (let i = 0; i < 2; i++) { await has('.cl-act'); a += await hand(`獸醫檢查 ${id} ${i}`) ? 1 : 0; await H.wait(80); } ok(a === 2, id + ' 用手指檢查');
    await has('.vo .d'); await H.look('獸醫選擇 ' + id); const right = await E(id => CLINIC_VET.find(v => v.id === id).opts.findIndex(o => o[1]), id); await H.tap(`.vo .d:not([data-i="${right}"])`); await has('.tk'); await H.talk(); ok(await n('.vo .d.off') === 1, id + ' 選錯先說原因'); await H.tap(`.vo .d[data-i="${right}"]`); await has('.tk'); await H.talk();
    const st = await E(id => { const v = CLINIC_VET.find(v => v.id === id); return v.id === 'goatBloat' ? ['feed', ...v.steps] : v.steps; }, id); for (const s of st) { await has('.cl-act'); ok(await hand(`獸醫 ${id} ${s}`), `${id} 用手指做 ${s}`); await H.wait(80); } await has('.tk'); const tx = await E(async () => { const o = []; for (let i = 0; i < 40 && document.querySelector('.tk'); i++) { o.push(document.querySelector('.tkt').textContent); await new Promise(r => setTimeout(r, 30)); if (o.length > 1 && o[o.length - 1] === o[o.length - 2]) document.querySelector('.tk').click(); } return o.join(); }); void tx; await H.talk(); await H.wait(80); ok(await E(() => VD.length === 1 && VD[0] === true && !document.querySelector('.cl-vet')), id + ' 看完回到原來的頁'); }
  await E(() => { window.VD = []; PAGE.clinic.vet({ sp: 'beef', name: '小牛', done: v => VD.push(v) }); }); await has('.tk'); await H.talk(); await H.tap('.cl-x'); await H.wait(60); ok(await E(() => VD.length === 1 && VD[0] === false && !document.querySelector('.cl-vet')), '中途可以離開'); await H.open('clinic'); await H.tap('.cl-vetdoor'); await has('.cl-vet'); ok(await n('.cl-vet') === 1, '從診所的門也能進獸醫室'); await H.talk(); await H.tap('.cl-x');
  }

  /* 舊存檔 */
  if (run('old')) {
  await E(() => { T.clinic = { seen: { cold: 1 } }; PAGE.clinic.init(); go('clinic'); }); await H.wait(100); ok(await n('.cl-wait') === 4 && await E(() => Array.isArray(T.clinic.cards) && T.clinic.seen.cold === 1), '缺欄位的存檔會補齊');
  }
};
