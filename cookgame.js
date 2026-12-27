'use strict';
/* ===== 小廚師上菜的新章(代號 cooking,第 10~21 關)=====
   第 10~15 關「動手做料理」:記食譜 → 從混了干擾的步驟卡選下一步 → 用廚房手勢做那一步。
   第 16~21 關「客人點餐」:先看客人的需求,推理該做哪一道,再動手做。
   步驟文字來自 cook.js 的 COOK_STEPS;切、攪、揉、炒、煎、倒的手勢是 cook2.js 的 GESTS,這裡另外加四種:
   heat 轉火力、rollpin 擀麵棍、pinch 沿邊捏合、put 拖進鍋子。
   資料和規則(CG.D、CG.LV、CG.next…)不碰畫面,用 ../交接工具/solver/cook_check.mjs 驗證。 */
const CG = {};
/* 手感參數:iPad 試玩後要微調,改這裡就好 */
CG.TUNE = {
  heatLag: .8,       // 轉火力:溫度要幾秒才追上火力。越大,升溫和掉溫都越慢
  heatDrop: .14,     // 轉火力:中途那一次,溫度一下子掉多少(0~1,整支溫度計 = 1)
  heatGain: .84,     // 轉火力:掉溫以後,同樣的火力只剩幾成效果。越小,要補的火越多
  rollFast: .3,      // 擀麵棍:一下少於幾秒算太快。越小越寬鬆
  putSpill: 1.8      // 拖材料:放手時超過多快(每毫秒幾像素)算濺出來。越大越寬鬆
};
/* 每道菜:ty 類型、ing 食材(鹽、糖、油、醬油和水不列)、pre 每一步要先完成哪幾步(沒寫 = 前一步)、
   g 手勢(沒寫就照 GEST 和 CG.KIND)、fire 火力目標、it 要放進去的材料、v 菜單上的做法用字、w 太早做這一步時的說明 */
CG.D = {
  黑糖薑茶: { ty: '飲料', ing: ['黑糖', '薑'], pre: { 2: [0], 3: [1, 2] }, g: { 2: 'circle' }, fire: { 1: 0 }, w: { 1: '薑還沒切成薄片', 2: '薑還沒切好,先準備薑', 3: '薑和黑糖都煮進水裡,才能倒進杯子' } },
  孔雀餅乾: { ty: '點心', ing: ['麵粉', '冰糖', '奶油'], g: { 1: 'power', 3: 'rollpin' }, w: { 1: '奶油和冰糖要先攪勻', 2: '還沒有麵團可以冰', 3: '麵團還沒冰過', 4: '餅乾還沒壓出形狀,不能進烤箱' } },
  素水餃: { ty: '主食', ing: ['麵粉', '高麗菜'], pre: { 1: [], 2: [0, 1] }, g: { 2: 'pinch' }, fire: { 3: 2 }, w: { 2: '麵團和菜餡都準備好,才能包', 3: '水餃還沒包好,不能下鍋' } },
  客家小炒: { ty: '主菜', ing: ['豬肉', '豆乾', '蔥'], it: { 2: ['蔥'] }, w: { 1: '豬肉和豆乾還沒切', 2: '要先把豬肉炒出油,再放蔥段', 3: '蔥段還沒放進去' } },
  芋圓: { ty: '點心', ing: ['芋頭', '地瓜粉'], g: { 3: 'slide' }, fire: { 0: 2, 4: 1 }, w: { 1: '芋頭還是硬的,壓不成泥', 2: '要先有芋泥和地瓜粉,才能揉成麵團', 3: '還沒有麵團可以搓', 4: '芋圓還沒切成小塊' } },
  味噌湯: { ty: '湯', ing: ['味噌', '豆腐', '蔥'], it: { 1: ['豆腐'], 3: ['蔥'] }, fire: { 0: 2 }, w: { 1: '水還沒煮開', 2: '豆腐先放下去煮,味噌後面才拌', 3: '味噌還沒拌開' } },
  蜜蘋果派: { ty: '點心', ing: ['蘋果', '麵粉', '冰糖'], g: { 2: 'rollpin' }, fire: { 1: 0 }, w: { 1: '蘋果還沒切', 2: '蘋果餡還沒煮好,派皮沒有東西可以包', 3: '派還沒包好,不能進烤箱' } },
  蔥油餅: { ty: '主食', ing: ['麵粉', '蔥'], it: { 1: ['蔥'] }, w: { 1: '還沒有麵團', 2: '蔥花還沒加進去', 3: '蔥花還沒拌勻', 4: '麵團還沒壓成圓餅' } },
  花蓮薯: { ty: '點心', ing: ['地瓜', '冰糖'], pre: { 2: [], 3: [1, 2] }, fire: { 2: 1 }, w: { 1: '地瓜還沒切成塊', 3: '地瓜要炸好,糖漿也要煮好,才能裹在一起', 4: '地瓜還沒裹上糖漿' } },
  土雞鍋: { ty: '湯', ing: ['雞肉', '薑', '蔥'], it: { 3: ['蔥'] }, fire: { 1: 2, 2: 0 }, w: { 1: '雞肉還沒切成塊', 2: '雞肉還沒用熱水燙過', 3: '湯還沒煮好,蔥最後才放' } },
  咖哩飯: { ty: '主食', ing: ['白飯', '馬鈴薯', '咖哩塊'], g: { 3: 'pour' }, fire: { 2: 0 }, w: { 1: '馬鈴薯還沒切', 2: '材料還沒炒過', 3: '咖哩還沒煮好' } },
  廣島燒: { ty: '主食', ing: ['高麗菜', '麵粉', '雞蛋', '麵條'], it: { 2: ['高麗菜', '雞蛋', '麵條'] }, w: { 1: '麵糊還沒調好', 2: '薄餅還沒煎好,料沒有地方放', 3: '料還沒疊上去' } },
  溫泉饅頭: { ty: '點心', ing: ['麵粉', '紅豆'], g: { 2: 'pinch' }, fire: { 3: 2 }, w: { 1: '還沒有麵團', 2: '麵團還沒變大', 3: '饅頭還沒包好' } },
  貢糖: { ty: '點心', ing: ['花生', '冰糖'], pre: { 1: [], 2: [0, 1] }, g: { 3: 'rollpin' }, fire: { 1: 1 }, w: { 2: '花生要炒香,糖漿也要熬好,才能一起拌', 3: '花生和糖漿還沒拌勻' } },
  // 只出現在菜單上、不用動手做的
  小籠包: { ty: '主食', ing: ['豬肉', '麵粉'] }, 魚丸湯: { ty: '湯', ing: ['魚漿', '蔥'], v: { 1: '擠' } }, 湯圓: { ty: '點心', ing: ['糯米', '黑糖', '花生'], v: { 1: '搓' } }, 炒米粉: { ty: '主食', ing: ['米粉', '豬肉'] },
  蝦仁炒飯: { ty: '主食', ing: ['白飯', '蝦', '雞蛋', '蔥'] }, 擔仔麵: { ty: '主食', ing: ['麵條', '肉燥', '蝦'] }, 醬汁豬排丼: { ty: '主食', ing: ['白飯', '豬肉', '麵粉'] }, 豆皮湯: { ty: '湯', ing: ['豆皮', '蔥'] },
  章魚燒: { ty: '點心', ing: ['章魚', '麵粉', '雞蛋', '海苔'], v: { 2: '翻' } }, 金牛角: { ty: '點心', ing: ['麵粉', '牛奶'] }
};
CG.MEAT = ['豬肉', '雞肉', '牛肉', '鴨肉', '火雞肉', '肉燥']; CG.SEA = ['蝦', '魚漿', '章魚', '魷魚', '活魚', '蚵仔', '鰹魚', '干貝', '小魚乾'];
/* 需求:bad(菜名) 回傳不合的原因,合就回傳空字串 */
const cgNo = (x, L, tail = '') => ({ x, bad: d => { const h = CG.D[d].ing.filter(i => L.includes(i)); return h.length ? '裡面有' + h.join('、') + tail : ''; } });
const cgTy = (x, ...t) => ({ x, bad: d => t.includes(CG.D[d].ty) ? '' : '是' + CG.D[d].ty });
/* 關卡:dish 要做的菜(點餐關由 cust 推理)、dc 每道菜混進來的干擾步驟 [料理, 第幾步]、menu 菜單、fr 冰箱、kn 過關知識 */
CG.LV = [
  { t: '用廚房手勢親手做:切、倒,還有用轉鈕控制火力', dish: ['黑糖薑茶'], dc: [[['味噌湯', 2], ['蔥油餅', 0]]], kn: '水煮滾以後大約是 100 度,火開得再大,水也不會更熱,只會乾得更快。所以湯煮滾了,通常就會把火轉小。' },
  { t: '擀麵棍:上下推到虛線,把麵團擀平', dish: ['孔雀餅乾'], dc: [[['溫泉饅頭', 2], ['素水餃', 3]]], kn: '餅乾麵團先冰過,裡面的奶油變硬,進烤箱以後融化得比較慢,餅乾就比較不會攤得太扁。' },
  { t: '包餡:沿著邊邊一褶一褶捏緊。有兩步誰先做都可以', dish: ['素水餃'], dc: [[['雞蛋糕', 3], ['客家小炒', 3]]], kn: '剛揉好的麵團很有彈性,擀開又會縮回去。放著休息一下叫做「醒麵」,麵筋會變軟,就比較好擀。' },
  { t: '大火快炒:甩鍋,再把材料拖進鍋子', dish: ['客家小炒'], dc: [[['味噌湯', 2], ['孔雀餅乾', 3]]], kn: '肉炒到表面變成褐色會特別香,因為食物裡的糖和胺基酸(組成蛋白質的小單位)遇到 120 度以上的高溫,會產生新的香味和顏色,這叫做「梅納反應」。' },
  { t: '五個步驟,蒸和煮要用不同的火力', dish: ['芋圓'], dc: [[['蔥油餅', 4], ['桂花糕', 1], ['安平豆花', 3]]], kn: '生芋頭含有草酸鈣,像很細的針,會讓嘴巴和喉嚨又刺又癢,所以芋頭一定要煮熟才能吃。' },
  { t: '章末挑戰:一碗湯加一份點心,兩道菜連著做', dish: ['味噌湯', '蜜蘋果派'], dc: [[['咖哩飯', 1], ['烤魚', 2]], [['素水餃', 0], ['酸梅湯', 0]]], kn: '味噌的香味很怕熱,煮滾太久香味會隨著蒸氣跑掉。所以先把豆腐煮好,味噌留到後面再拌開,拌好就關火。' },
  { t: '客人點餐:先看需求,再選該做哪一道', menu: ['小籠包', '蔥油餅', '魚丸湯'], cust: [{ e: '👩', nd: [cgNo('我不吃肉,也不吃魚和海鮮', CG.MEAT.concat(CG.SEA))] }], dc: [[['土雞鍋', 1], ['花生糖', 1]]], kn: '麵粉加水揉一揉,裡面的蛋白質會結成一張有彈性的網子,叫做「麵筋」,所以麵團可以拉長、壓扁,也不容易破。' },
  { t: '食物過敏:撒在上面的配料也要看清楚', menu: ['湯圓', '炒米粉', '花蓮薯'], cust: [{ e: '👦', nd: [cgNo('我對花生過敏', ['花生']), cgTy('我想吃點心', '點心')] }], dc: [[['素水餃', 2], ['魚丸湯', 3]]], kn: '台灣規定,包裝食品裡如果有花生、牛奶、蛋、甲殼類、堅果、芝麻這些容易引起過敏的東西,一定要標示出來。買東西以前可以看一看包裝。' },
  { t: '看冰箱:沒有的材料就做不了', menu: ['蝦仁炒飯', '魚丸湯', '土雞鍋'], fr: ['雞肉', '薑', '蔥', '白飯', '雞蛋', '蝦'], cust: [{ e: '👵', nd: [cgTy('我想喝熱熱的湯', '湯'), { x: '只能用冰箱裡有的材料', bad: (d, L) => { const m = CG.D[d].ing.filter(i => !L.fr.includes(i)); return m.length ? '要用' + m.join('、') + ',冰箱裡沒有' : ''; } }] }], dc: [[['花蓮薯', 3], ['小籠包', 2]]], kn: '切生雞肉的刀子和砧板,不能直接拿去切要生吃的東西。雞肉也要煮到熟透,中心溫度至少 74 度,細菌才容易被消滅。' },
  { t: '三個需求要一起看', menu: ['擔仔麵', '醬汁豬排丼', '豆皮湯', '咖哩飯'], cust: [{ e: '👨', nd: [cgNo('我對蝦子、螃蟹這些甲殼類過敏', ['蝦']), { x: '我不想吃油炸的', bad: d => CG.steps(d).some(s => s.t === 'deepfry') ? '要用油炸' : '' }, cgTy('我要吃有飯或麵的主食', '主食')] }], dc: [[['味噌湯', 2], ['溫泉饅頭', 3]]], kn: '馬鈴薯發芽或變綠,會產生有毒的茄鹼。把芽挖掉再煮熟,毒素還是可能留著,所以要整顆丟掉。' },
  { t: '趕時間的客人:把每一步的時間加起來', menu: ['素水餃', '章魚燒', '廣島燒'], time: 1, cust: [{ e: '🧑‍💼', nd: [{ x: '我趕時間,每一步的時間加起來不能超過 20 分鐘', bad: d => CG.mins(d) > 20 ? '加起來要 ' + CG.mins(d) + ' 分鐘' : '' }, cgNo('我不吃海鮮', CG.SEA)] }], dc: [[['小籠包', 3], ['芋圓', 3]]], kn: '蛋沒有煮熟,可能會有沙門氏桿菌,吃了會拉肚子、發燒。這種細菌怕熱,把蛋煎到全熟就比較安全。' },
  { t: '章末挑戰:兩位客人,每道點心只有一份', menu: ['溫泉饅頭', '金牛角', '貢糖'], cust: [{ e: '👧', nd: [cgNo('我對牛奶過敏', ['牛奶'])] }, { e: '👴', nd: [cgNo('我對花生過敏', ['花生']), cgNo('也對牛奶過敏', ['牛奶'])] }], first: '溫泉饅頭', dc: [[['蔥油餅', 4], ['小籠包', 1]], [['酸梅湯', 0], ['雞蛋糕', 0]]], kn: '先做沒有花生的饅頭,再做貢糖,花生比較不會沾到饅頭。會引起過敏的食物,就算只有一點點也可能讓人不舒服,做完一道要把器具洗乾淨。' }
];
CG.LV.forEach((L, i) => { L.ck = 1; L.id = 10 + i; L.rules = ['做好上菜', (L.cust ? '選菜和步驟' : '步驟') + '最多錯 1 次', '全部沒錯,手勢平均「好吃」以上']; });
CG.KIND = { add: 'put', boil: 'heat', simmer: 'heat', steam: 'heat', soak: '', rest: '', cool: '' };      // cook2 不用操作的「煮、蒸」改成轉火力;泡、等、涼才是等待
CG.VERB = { knead: '揉', flatten: '壓', add: '放', mix: '攪', roll: '包', fry: '煎', boil: '煮', simmer: '燉', steam: '蒸', bake: '烤', deepfry: '炸', stirfry: '炒', chop: '切', cool: '放涼', soak: '泡', rest: '等', pour: '淋', season: '調味', roast: '炒香', grill: '烤' };
CG.steps = d => cookStepsOf({ n: d, need: {} });
CG.kind = (d, i) => { const D = CG.D[d], t = CG.steps(d)[i].t; return D.g && D.g[i] || (t in CG.KIND ? CG.KIND[t] : GEST[t]); };
CG.pre = (d, i) => { const p = CG.D[d].pre; return p && p[i] ? p[i] : i ? [i - 1] : []; };
CG.next = (d, dn) => CG.steps(d).map((_, i) => i).filter(i => !dn.includes(i) && CG.pre(d, i).every(j => dn.includes(j)));      // 現在可以做的步驟
CG.mins = d => CG.steps(d).reduce((n, s) => { const m = /(\d+)(?: 到 (\d+))? 分鐘/.exec(s.tm); return n + (m ? +(m[2] || m[1]) * (/每面/.test(s.tm) ? 2 : 1) : 0); }, 0);
CG.why = (L, c, d) => { for (const n of L.cust[c].nd) { const b = n.bad(d, L); if (b) return [n.x, b]; } return null; };      // 這道菜哪裡不合這位客人
CG.stars = (miss, sc) => [miss <= 1, miss === 0 && mean(sc) >= .6];

/* ---------- 新手勢:(g 800×380 的操作區, 步驟 s, fin(0~1), o { fire, it }) → 停止函式。時間都用 vnow(說明中會暫停) ---------- */
CG.FIRE = [[.34, '小火', '小火慢慢滾,泡泡小小的'], [.58, '中火', '中火,泡泡一直冒'], [.82, '大火', '大火滾,泡泡又大又多']];
CG.INK = 'stroke="#4a3826" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
CG.svg = h => `<svg width="800" height="380" viewBox="0 0 800 380" style="position:absolute;left:0;top:0;pointer-events:none">${h}</svg>`;
CG.G = {
  heat(g, s, fin, o) {      // 轉火力:溫度跟著火力慢慢變,留在綠色區域累積 4.5 秒;中途溫度會掉一次,要自己補火
    const [c, , tip] = CG.FIRE[o.fire], h = .11 * buff('win', 1), KX = 610, KY = 210, tk = [[.1, 452, 268], [.5, 575, 66], [.9, 700, 268]];
    let F = 0, T = 0, gain = 1, t0 = false, tot = 0, last = 0, zone = 0, on = false, over = false;
    g.innerHTML = GHINT('轉動轉鈕,讓溫度留在綠色區域') + CG.svg(`<rect x="52" y="80" width="38" height="270" rx="19" fill="#fff" ${CG.INK}/><rect x="56" y="${346 - (c + h) * 262}" width="30" height="${2 * h * 262}" fill="#7ed96a"/><rect id="tm" x="44" y="340" width="54" height="9" rx="4" fill="#c0501e"/>
      <g id="fl"><path d="M150 372 Q120 340 150 322 Q152 338 166 318 Q190 345 172 372Z M210 372 Q180 340 210 322 Q212 338 226 318 Q250 345 232 372Z M270 372 Q240 340 270 322 Q272 338 286 318 Q310 345 292 372Z" fill="#ff8a2a"/></g>
      <path d="M130 170 H310 V290 Q310 314 286 314 H154 Q130 314 130 290Z" fill="#aab4c0" ${CG.INK}/><path d="M130 200 H104 M310 200 H336" ${CG.INK}/><ellipse cx="220" cy="170" rx="90" ry="20" fill="#bfe3f2" ${CG.INK}/><g id="bb">${[0, 1, 2, 3, 4, 5, 6, 7].map(() => '<circle fill="#fff" stroke="#4a3826" stroke-width="2"/>').join('')}</g>
      <circle cx="${KX}" cy="${KY}" r="82" fill="#6b5a4a" ${CG.INK}/><g id="kn"><circle cx="${KX}" cy="${KY}" r="58" fill="#f2efe6" ${CG.INK}/><path d="M${KX} ${KY - 14} V${KY - 48}" stroke="#c0501e" stroke-width="12" stroke-linecap="round"/></g>`) +
      tk.map(([, x, y], i) => `<div style="position:absolute;left:${x}px;top:${y}px;font-size:22px;pointer-events:none">${zh(CG.FIRE[i][1])}</div>`).join('') + `<div id="ht" style="position:absolute;left:350px;top:322px;width:440px;text-align:center;font-size:22px;pointer-events:none">${zh(tip)}</div>`;
    const q = x => g.querySelector(x), bb = [...q('#bb').children], kn = q('#kn'), tm = q('#tm'), fl = q('#fl');
    const draw = now => {
      kn.setAttribute('transform', `rotate(${-130 + F * 260} ${KX} ${KY})`); tm.setAttribute('y', 342 - T * 262);
      fl.setAttribute('transform', `translate(0 ${(1 - F) * 372}) scale(1 ${F})`);
      bb.forEach((b, i) => { const p = (now / 900 + i * .37) % 1, a = T > .2 && i < T * 9; b.setAttribute('cx', 150 + i * 20); b.setAttribute('cy', 178 - p * 34 * T); b.setAttribute('r', a ? 3 + T * 11 * (1 - p * .4) : 0); });
    };
    const tick = now => {
      if (over) return; const dt = Math.min(.1, (now - last) / 1000); last = now;
      if (t0) {
        tot += dt; T += (gain * F - T) / CG.TUNE.heatLag * dt; if (Math.abs(T - c) <= h) zone += dt;
        if (gain === 1 && zone > 2.2) { gain = CG.TUNE.heatGain; T -= CG.TUNE.heatDrop; q('#ht').innerHTML = zh('溫度掉下來了,火轉大一點!'); SND.soft(); }
        if (zone >= 4.5) { over = true; fin(Math.max(.3, Math.min(1, 1 - (tot - zone - 3) / 10))); return; } if (tot > 20) { over = true; fin(.3); return; }
      }
      draw(now);
    };
    const turn = e => { const [x, y] = GP(e, g); if (Math.hypot(x - KX, y - KY) < 14) return; const v = (Math.atan2(x - KX, KY - y) * 180 / Math.PI + 130) / 260; if (t0 && Math.abs(v - F) > .6) return; F = Math.max(0, Math.min(1, v)); t0 = true; };      // 從最底下轉過頭不會一下子跳到另一邊
    g.onpointerdown = e => { if (GP(e, g)[0] < 420) return; on = true; cap(g, e); turn(e); }; g.onpointermove = e => { if (on) turn(e); }; g.onpointerup = g.onpointercancel = () => { on = false; };
    last = vnow(); draw(last); const iv = setInterval(() => tick(vnow()), 33); return () => { over = true; clearInterval(iv); };
  },
  rollpin(g, s, fin) {      // 擀麵棍:上下推到兩條虛線,一共六下;太快會擀不平均
    const Y0 = 120, Y1 = 320, sc = []; let on = false, dy = 0, y = 220, end = 0, t = 0;
    g.innerHTML = GHINT('擀麵棍上下推到虛線,慢慢擀六下') + CG.svg(`<path d="M150 ${Y0} H650 M150 ${Y1} H650" stroke="#c0501e" stroke-width="5" stroke-dasharray="14 12"/><ellipse id="dg" cx="400" cy="220" rx="90" ry="58" fill="#f6dfae" ${CG.INK}/>
      <g id="pn"><rect x="200" y="-14" width="400" height="28" rx="14" fill="#a8743c" ${CG.INK}/><rect x="260" y="-24" width="280" height="48" rx="20" fill="#d9a566" ${CG.INK}/></g>`) + '<div id="ct" style="position:absolute;right:30px;top:200px;font-size:34px;pointer-events:none">0 / 6</div>';
    const pn = g.querySelector('#pn'), dg = g.querySelector('#dg'), draw = () => pn.setAttribute('transform', `translate(0 ${y})`); draw();
    g.onpointerdown = e => { on = true; dy = y - GP(e, g)[1]; cap(g, e); }; g.onpointerup = g.onpointercancel = () => { on = false; };
    g.onpointermove = e => {
      if (!on) return; y = Math.max(Y0 - 10, Math.min(Y1 + 10, GP(e, g)[1] + dy)); draw(); const at = y <= Y0 + 6 ? -1 : y >= Y1 - 6 ? 1 : 0; if (!at || at === end) return;
      const d = (vnow() - t) / 1000; t = vnow(); if (end) { sc.push(d < CG.TUNE.rollFast ? .4 : d > 3 ? .8 : 1); SND.pop(); const n = sc.length; dg.setAttribute('rx', 90 + n * 25); dg.setAttribute('ry', 58 + n * 9); g.querySelector('#ct').innerHTML = n + ' / 6' + (d < CG.TUNE.rollFast ? '<br>' + zh('慢一點') : ''); if (n >= 6) { on = false; g.onpointermove = null; fin(mean(sc)); } } end = at;
    };
    return () => { };
  },
  pinch(g, s, fin) {      // 沿邊捏合:從左到右,一個點一個點捏,拖過去或一下一下點都可以
    const N = 7, P = [...Array(N)].map((_, i) => { const a = Math.PI * (1 - (i + .5) / N); return [400 + Math.cos(a) * 235, 318 - Math.sin(a) * 205]; }); let k = 0, err = 0, on = false;
    g.innerHTML = GHINT('從左到右,沿著邊邊一褶一褶捏緊') + CG.svg(`<path d="M165 318 A235 205 0 0 1 635 318 Q400 352 165 318Z" fill="#fff6e4" ${CG.INK}/><ellipse cx="400" cy="262" rx="120" ry="52" fill="#d8c08a" opacity=".6"/><g id="fo"></g>${P.map((p, i) => `<circle class="pd" cx="${p[0]}" cy="${p[1]}" r="${i ? 16 : 28}" fill="${i ? '#ffe0a8' : '#ffb028'}" stroke="#c0501e" stroke-width="4"/>`).join('')}`);
    const D = [...g.querySelectorAll('.pd')], hit = (e, down) => {
      const [x, y] = GP(e, g), [px, py] = P[k], d = Math.hypot(x - px, y - py);
      if (d < 44) { const a = Math.atan2(318 - py, 400 - px); g.querySelector('#fo').insertAdjacentHTML('beforeend', `<path d="M${px} ${py} l${Math.cos(a) * 46} ${Math.sin(a) * 46}" ${CG.INK}/>`); D[k].setAttribute('r', 9); D[k].setAttribute('fill', '#8fcf74'); SND.pop(); if (++k >= N) { on = false; g.onpointerdown = g.onpointermove = null; fin(Math.max(.3, 1 - err * .15)); } else { D[k].setAttribute('r', 28); D[k].setAttribute('fill', '#ffb028'); } }
      else if (down && d > 70) { err++; SND.soft(); }
    };
    g.onpointerdown = e => { on = true; cap(g, e); hit(e, 1); }; g.onpointermove = e => { if (on) hit(e); }; g.onpointerup = g.onpointercancel = () => { on = false; };
    return () => { };
  },
  put(g, s, fin, o) {      // 拖進鍋子:放開時太快會濺出來;也可以點材料、再點鍋子
    const H = [[110, 145], [110, 285], [690, 215]], it = [0, 1, 2].map(i => o.it[i % o.it.length]), sc = []; let on = -1, sel = -1, err = 0, trail = [], mv = 0;
    g.innerHTML = GHINT('把材料拖進去,輕輕放下') + CG.svg(`<path d="M270 210 H530 V300 Q530 344 486 344 H314 Q270 344 270 300Z" fill="#aab4c0" ${CG.INK}/><path d="M270 240 H238 M530 240 H562" ${CG.INK}/><ellipse cx="400" cy="210" rx="130" ry="40" fill="#f3df9e" ${CG.INK}/>`) + it.map((n, i) => `<div class="pi" style="position:absolute;width:100px;height:100px;margin:-50px 0 0 -50px;border-radius:50px;display:flex;align-items:center;justify-content:center;font-size:72px;pointer-events:none">${ico(n)}</div>`).join('');
    const E = [...g.querySelectorAll('.pi')], at = (i, x, y) => { E[i].style.left = x + 'px'; E[i].style.top = y + 'px'; }, ring = () => E.forEach((e, i) => { e.style.background = i === sel ? '#ffe082' : ''; }), pot = (x, y) => Math.abs(x - 400) < 150 && y > 130 && y < 350; H.forEach((p, i) => at(i, ...p));
    const drop = (i, q) => { E[i].dataset.in = 1; at(i, 340 + i * 60, 212); E[i].style.fontSize = '46px'; E[i].style.background = ''; sel = -1; sc.push(q); q < 1 ? (SND.soft(), toast('太快了,湯汁濺出來了,輕輕放')) : SND.pop(); if (sc.length >= 3) { g.onpointerdown = null; fin(Math.max(.3, mean(sc) - err * .1)); } };
    g.onpointerdown = e => { const [x, y] = GP(e, g), i = H.findIndex((p, k) => !E[k].dataset.in && Math.hypot(x - p[0], y - p[1]) < 62); if (i < 0) { if (sel >= 0 && pot(x, y)) drop(sel, 1); return; } on = i; mv = 0; trail = [[vnow(), x, y]]; cap(g, e); };
    g.onpointermove = e => { if (on < 0) return; const [x, y] = GP(e, g); mv = Math.max(mv, Math.hypot(x - H[on][0], y - H[on][1])); if (Math.hypot(x - trail[0][1], y - trail[0][2]) < 12 && trail.length === 1) return; at(on, x, y); trail.push([vnow(), x, y]); };
    g.onpointerup = () => {
      if (on < 0) return; const i = on, z = trail[trail.length - 1]; on = -1; if (trail.length === 1) { sel = sel === i ? -1 : i; ring(); return; }      // 沒有移動 = 點選
      if (!pot(z[1], z[2])) { at(i, ...H[i]); err++; SND.soft(); return; }
      const a = trail.find(p => z[0] - p[0] < 90) || z, v = Math.hypot(z[1] - a[1], z[2] - a[2]) / Math.max(16, vnow() - a[0]); drop(i, v > CG.TUNE.putSpill ? .5 : 1);
    };
    g.onpointercancel = () => { if (on >= 0) at(on, ...H[on]); on = -1; };
    return () => { };
  }
};
/* 動作示範:手指圖示、路徑(操作區座標);路徑避開文字 */
CG.DEMO = {
  slide: ['👆', () => [...Array(9)].map((_, i) => { const x = 60 + i * 85; return [x, 215 + Math.sin(x / 85) * 50]; })],
  circle: ['👆', () => [...Array(13)].map((_, i) => [400 + Math.cos(i * Math.PI / 6) * 115, 215 + Math.sin(i * Math.PI / 6) * 115])],
  power: ['👆', () => [[640, 270], [640, 240], [640, 270], [640, 240], [640, 270]]], shake: ['👆', () => [[400, 250], [620, 250], [180, 250], [620, 250], [400, 250]]],
  flip: ['👈', () => [[560, 236], [560, 236], [525, 236], [560, 236]]], pour: ['👈', () => [[560, 160], [500, 160], [500, 160], [500, 160], [560, 160]]],
  heat: ['👆', () => [...Array(8)].map((_, i) => { const a = (-130 + i * 28) * Math.PI / 180; return [610 + Math.sin(a) * 48, 210 - Math.cos(a) * 48]; })],
  rollpin: ['👆', () => [[400, 220], [400, 120], [400, 310], [400, 120]]], pinch: ['👆', () => [...Array(7)].map((_, i) => { const a = Math.PI * (1 - (i + .5) / 7); return [400 + Math.cos(a) * 235, 318 - Math.sin(a) * 205]; })],
  put: ['👆', () => [[110, 145], [250, 160], [400, 205], [400, 205]]]
};
CG.TIP = { slide: '從左邊的刀子開始,跟著虛線慢慢切到右邊', circle: '手指不要離開,跟著虛線的圓圈轉三圈', power: '指針跑到綠色區域再按,一共按三次', shake: '按住鍋子,左右來回甩八次', flip: '等顏色變成金黃色再按按鈕', pour: '按住不放,倒到紅線就放開', heat: '先把火轉大一點,溫度快到綠色區域再轉小;溫度掉下來就補火', rollpin: '把擀麵棍推到上面的虛線,再拉到下面的虛線', pinch: '從最左邊的橘色圓點開始,一個一個往右捏', put: '拖著材料到中間,停一下再放手' };
CG.ICO = { knead: '👐', flatten: '👐', add: '🥣', mix: '🥄', roll: '🤏', fry: '🍳', boil: '♨️', simmer: '🍲', steam: '♨️', bake: '🔥', deepfry: '🍤', stirfry: '🥘', chop: '🔪', cool: '❄️', soak: '💧', rest: '⏳', pour: '🫗', season: '🧂', roast: '🥜', grill: '🔥' };
CG.css = () => {
  if (document.getElementById('cgcss')) return; const s = document.createElement('style'); s.id = 'cgcss'; s.textContent = `
    .cgb{position:absolute;box-sizing:border-box;border-radius:20px;border:4px solid #6b5a3a;background:#fffaf0;color:#4a3826;line-height:1.75}
    .cgt{left:62px;top:4px;width:900px;border:0;background:rgba(255,251,232,.94);text-align:center;font-size:25px;padding:4px 16px}
    .cgn{background:rgba(255,251,232,.94);border-radius:18px;padding:4px 20px;display:inline-block}
    .cgc{display:flex;align-items:center;gap:12px;padding:4px 14px;font-size:21px;cursor:pointer;touch-action:manipulation;text-align:left}.cgc>i{font-style:normal;font-size:40px;flex:none}
    .cgc.on{background:#fff0b8;border-color:#e08a1e}.cggl{animation:cggl .6s 5}@keyframes cggl{50%{background:#ffe082;border-color:#ff8f00}}
    #cgg{position:absolute;left:112px;top:112px;width:800px;height:380px;border-radius:24px;background:#fff8e6;touch-action:none;user-select:none;-webkit-user-select:none;overflow:hidden}`; document.head.appendChild(s);
};

/* ---------- 流程:order 選菜 → 每道菜 recipe 食譜、pick 選步驟、do 手勢 → end 上菜 ---------- */
CG.play = (play, done, loc, L) => {
  CG.css(); const M = { L, view: '', di: 0, dn: [], miss: 0, sc: [], peek: 1, pickd: [], act: 0 }; window.__cook2 = M;
  let ds = L.dish || [], dead = false, stopG = null, live = '', tms = [], pid = null, cards = [];
  const q = s => play.querySelector(s), later = (f, ms) => { tms.push(vTimeout(() => { if (!dead) f(); }, ms)); };
  const clear = () => { if (stopG) stopG(); stopG = null; live = ''; tms.forEach(vClear); tms = []; pid = null; const g = q('#cgg'); if (g) g.onpointerdown = g.onpointermove = g.onpointerup = g.onpointercancel = null; };
  const head = h => `<div class="cgb cgt">${h}</div>`, oops = t => { SND.soft(); if (perfMiss()) M.miss++; toast(t, 3600); };
  const page = (v, h) => { clear(); M.view = v; play.innerHTML = h; };
  const foods = a => a.map(n => `<span style="white-space:nowrap">${ICON[n] || window.ING && ING[n] ? ico(n) : ''}${zh(n)}</span>`).join(' ');

  // ---- 客人點餐 ----
  function order() {
    const C = L.cust, nc = C.length, one = nc === 1;
    page('order', C.map((c, i) => `<div class="cgb cgc cu${!one && M.act === i ? ' on' : ''}" data-c="${i}" style="left:${24 + i * 494}px;top:0;width:${one ? 976 : 482}px;height:${L.cust[0].nd.length > 2 ? 150 : 136}px;font-size:${one ? 23 : 21}px;line-height:1.7${one ? ';cursor:default' : ''}"><i style="font-size:60px">${c.e}</i><div style="flex:1">${c.nd.map(n => '・' + zh(n.x)).join('<br>')}</div>${M.pickd[i] ? `<i style="font-size:52px">${ico(M.pickd[i])}</i>` : one ? '' : '<i>❔</i>'}</div>`).join('') +
      L.menu.map((d, i) => `<div class="cgb cgc dc${M.pickd.includes(d) ? ' on' : ''}" data-d="${d}" style="left:${24 + i % 2 * 494}px;top:${162 + (i >> 1) * 212}px;width:482px;height:200px;font-size:20px"><i style="font-size:66px">${ico(d)}</i><div style="flex:1"><b style="font-size:23px">${zh(d)}</b> <span style="color:#8a5a1a">${zh('(' + CG.D[d].ty + ')')}</span><br>${zh('食材:')}${foods(CG.D[d].ing)}<br>${zh('做法:')}${CG.steps(d).map((s, k) => zh((CG.D[d].v || {})[k] || CG.VERB[s.t]) + (L.time && s.tm ? `<small style="font-size:19px;color:#c0501e">(${zh(s.tm.replace('約 ', ''))})</small>` : '')).join(zh('、'))}</div>${!one && M.pickd.includes(d) ? `<i>${C[M.pickd.indexOf(d)].e}</i>` : ''}</div>`).join('') +
      (L.fr ? `<div class="cgb" style="left:518px;top:374px;width:482px;height:200px;background:#eaf6ff;padding:6px 16px;font-size:21px"><b>🧊 ${zh('冰箱裡有:')}</b><br>${foods(L.fr)}</div>` : one ? '' : `<div class="cgb" style="left:518px;top:374px;width:482px;height:200px;background:#eaf6ff;padding:8px 18px;font-size:21px">${zh('一人一道,每道只有一份。先點上面的客人,再點要給他的點心。')}</div>`));
    if (!one) play.querySelectorAll('.cu').forEach(e => e.onclick = () => { SND.pop(); M.act = +e.dataset.c; order(); });
    play.querySelectorAll('.dc').forEach(e => e.onclick = () => { SND.pop(); const d = e.dataset.d, o = M.pickd.indexOf(d); if (o >= 0) M.pickd[o] = null; M.pickd[M.act] = d; const n = C.findIndex((_, i) => !M.pickd[i]); if (n >= 0) M.act = n; order(); });
    if (C.every((_, i) => M.pickd[i])) put(play, btn('就做這' + (one ? '一道' : '兩道'), 400, 600, () => {
      for (let i = 0; i < nc; i++) { const w = CG.why(L, i, M.pickd[i]); if (w) { oops(`客人說「${w[0]}」,可是${M.pickd[i]}${w[1]}`); M.pickd[i] = null; M.act = i; order(); return; } }
      SND.ok(); ds = L.first ? [L.first, ...M.pickd.filter(d => d !== L.first)] : M.pickd.slice(); recipe();
    }, 'go'));
  }
  // ---- 食譜卡(peek = 做到一半偷看)----
  const rcard = d => `<div class="cgb" style="left:112px;top:76px;width:800px;height:500px;padding:12px 34px;font-size:23px;line-height:1.7;background:#fffdf2"><div style="text-align:center;font-size:27px"><b>${ico(d)} ${zh(d)}</b></div><div style="text-align:center;font-size:20px">${zh('食材:')}${foods(CG.D[d].ing)}</div>${CG.steps(d).map((s, i) => `<div style="margin-top:8px"><b>${i + 1}.</b> ${CG.ICO[s.t]} ${zh(s.x)}</div>`).join('')}</div>`;
  function recipe() {
    M.dn = []; M.peek = 1; const d = ds[M.di], S0 = CG.steps(d); M.sc[M.di] = [];
    cards = shuffle([...S0.map((s, i) => ({ s, i })), ...L.dc[M.di].map(([x, i]) => ({ s: COOK_STEPS[x][i], i: -1 }))]); M.cards = cards;
    page('recipe', head(zh((ds.length > 1 ? `第 ${M.di + 1} 道:` : '') + '先記住做法,等一下食譜會收起來')) + rcard(d)); put(play, btn('記好了,開始做', 380, 600, pick, 'go'));
  }
  // ---- 選下一步 ----
  function pick() {
    const d = ds[M.di], n = CG.steps(d).length, ls = cards.filter(c => c.i < 0 || !M.dn.includes(c.i)), two = ls.length > 4, H = two ? 122 : 116;
    page('pick', head(`${ico(d)} ${zh(d)} ${'🟠'.repeat(M.dn.length)}${'⚪'.repeat(n - M.dn.length)} ${zh('下一步要做什麼?')}`) + ls.map((c, k) => `<div class="cgb cgc sc" data-k="${k}" style="left:${two ? 24 + k % 2 * 494 : 162}px;top:${72 + (two ? k >> 1 : k) * (H + 10)}px;width:${two ? 482 : 700}px;height:${H}px;font-size:${two ? 21 : 23}px;line-height:1.65"><i>${CG.ICO[c.s.t]}</i><div style="flex:1">${zh(c.s.x)}</div></div>`).join(''));
    play.querySelectorAll('.sc').forEach(e => e.onclick = () => {
      const c = ls[+e.dataset.k]; if (e.dataset.u) return; if (c.i >= 0 && CG.next(d, M.dn).includes(c.i)) { SND.ok(); step(c.i); return; }
      e.dataset.u = 1; later(() => { delete e.dataset.u; }, 500); e.classList.add('shake'); later(() => e.classList.remove('shake'), 400); oops(c.i < 0 ? `${d}的食譜沒有這一步喔` : '還不能做這一步:' + CG.D[d].w[c.i]);
    });
    const b = put(play, btn(M.peek ? '👀 偷看食譜(1 次)' : '👀 偷看過了', 380, 600, () => { if (!M.peek) return; M.peek = 0; page('peek', head(zh('偷看一次,看完就收起來')) + rcard(d)); put(play, btn('收起來', 430, 600, pick, 'go')); }, '')); if (!M.peek) { b.disabled = true; b.style.opacity = .5; }
  }
  // ---- 做這一步 ----
  function step(i) {
    const d = ds[M.di], s = CG.steps(d)[i], kind = CG.kind(d, i), D = CG.D[d], R = Object.values(RECIPES).find(r => r.n === d); let redo = false, best = 0;
    page('do', head(`${CG.ICO[s.t]} ${zh(s.x)}`) + `<div id="cgw"><div id="cgg"></div></div><div id="cgs" style="position:absolute;left:112px;top:506px;width:800px;text-align:center;font-size:22px;line-height:1.8"></div>`); M.kind = kind; M.step = i;
    const g = q('#cgg'), st = q('#cgs'), next = () => { clear(); M.dn.push(i); if (M.dn.length < CG.steps(d).length) pick(); else if (++M.di < ds.length) recipe(); else end(); };
    say(s.x, 'guide');
    if (!kind) { g.innerHTML = `<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:110px;line-height:1.5">${CG.ICO[s.t]}<div style="font-size:28px">⏱ ${zh(s.tm || '等一下')}</div></div>`; st.innerHTML = '<span class="cgn">' + zh('時間快轉中') + '</span>'; later(next, 2400); return; }
    // 手掌靠上來的第二個觸控點不理它
    const w = q('#cgw'), own = e => { if (pid !== null && e.pointerId !== pid) e.stopPropagation(); }; w.addEventListener('pointerdown', e => { if (pid === null) pid = e.pointerId; else own(e); }, true); w.addEventListener('pointermove', own, true); w.addEventListener('pointerup', own, true); w.addEventListener('pointercancel', own, true);
    M.force = v => { M.stage = 'run'; fin(v); };      // 測試用
    const tool = () => { const t = g.querySelector('#kn,#sp'), [x, y] = kind === 'slide' ? [60, 247] : [515, 215]; if (t && !CG.G[kind]) { t.style.left = x + 'px'; t.style.top = y + 'px'; } if (s.t === 'bake') g.querySelector('#fb').innerHTML = zh('🧤 出爐!'); };      // cook2 的刀子、湯匙要碰到才出現:先放在起點;烤箱的東西叫出爐
    const run = () => { live = kind; st.innerHTML = ''; g.style.overflow = ''; stopG = (CG.G[kind] ? CG.G[kind](g, s, fin, { fire: D.fire && D.fire[i], it: D.it && D.it[i] }) : GESTS[kind](g, R, s, fin)) || null; M.stage = 'run'; tool(); };
    const fin = v => {
      if (dead || M.stage !== 'run') return; clear(); M.stage = 'mark'; best = Math.max(best, v); M.sc[M.di][M.dn.length] = best; SND.ok();
      g.innerHTML = `<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:34px;line-height:2;color:#c0501e"><div>${'⭐'.repeat(gradeOf(v) + 1)} ${zh(['普通,也可以吃喔', '好吃!', '太棒了,完美!'][gradeOf(v)])}</div></div>`;
      put(play, btn('下一步 ▶', redo || best >= .85 ? 420 : 540, 580, next, 'go')); if (!redo && best < .85) put(play, btn('🔁 再做一次', 250, 580, () => { redo = true; play.querySelectorAll(':scope>.btn').forEach(b => b.remove()); demo(); }, ''));
    };
    // 示範:先畫出操作區(時間不走),手指圖示走一次;點一下畫面就開始
    const demo = () => {
      clear(); M.stage = 'demo'; const t = GESTS[kind] ? GESTS[kind](g, R, s, () => { }) : CG.G[kind](g, s, () => { }, { fire: D.fire && D.fire[i], it: D.it && D.it[i] }); if (t) t(); g.onpointerdown = g.onpointermove = g.onpointerup = g.onpointercancel = null; tool(); { const n = g.querySelector('#cnt'); if (n) n.style.display = 'none'; }      // 示範的手指會經過計數
      const [e, path] = CG.DEMO[kind], o = document.createElement('div'); o.style.cssText = 'position:absolute;inset:0;z-index:5;cursor:pointer'; o.innerHTML = `<div style="position:absolute;left:0;top:0;font-size:62px;line-height:1;pointer-events:none">${e}</div>`; g.appendChild(o); g.style.overflow = 'visible'; /* 畫圈的手指會超出下緣一點 */ st.innerHTML = '<span class="cgn">' + zh('看手指怎麼動。點一下畫面就開始') + '</span>';
      const h = o.firstChild, dx = e === '👆' ? -31 : 0, dy = e === '👆' ? 0 : -31; h.animate(path().map(([x, y]) => ({ transform: `translate(${x + dx}px,${y + dy}px)` })), { duration: 1900, iterations: 1, fill: 'both' });
      let gone = false; const go = () => { if (gone || dead) return; gone = true; clear(); run(); }; o.onpointerdown = ev => { ev.stopPropagation(); go(); }; later(go, 2300);
    };
    M.demo = demo; demo();
  }
  // ---- 上菜 ----
  function end() {
    const all = M.sc.flatMap(a => a.filter(x => x != null)), m = mean(all), ok = CG.stars(M.miss, all), gr = gradeOf(m); M.mean = m;
    page('end', head(zh(ds.join('和') + '做好了!')) + ds.map((d, i) => { const R = Object.values(RECIPES).find(r => r.n === d); return `<svg viewBox="0 0 240 240" style="position:absolute;left:${512 - ds.length * 115 + i * 230}px;top:66px;width:230px;height:230px;overflow:visible">${containerSVG(containerKind(R), ctier())}${window.DISHES && DISHES[d] ? `<svg x="60" y="20" width="120" height="120" viewBox="0 0 64 64" style="overflow:visible">${DISHES[d]}</svg>` : `<text x="120" y="122" font-size="90" text-anchor="middle">${ICON[d] || '🍽️'}</text>`}</svg>`; }).join('') +
      `<div class="cgb" style="left:112px;top:306px;width:800px;height:56px;text-align:center;font-size:23px;line-height:1.9">${L.cust ? L.cust.map(c => c.e).join('') + ' ' : ''}${'⭐'.repeat(gr + 1)} ${zh('手勢:' + GRADES[gr] + ' 選錯:' + M.miss + ' 次')}</div><div class="cgb" style="left:62px;top:374px;width:900px;height:212px;padding:6px 26px;font-size:23px;background:#e7f7dc;display:flex;align-items:center"><div>💡 ${zh(L.kn)}</div></div>`);
    say(L.kn, 'guide');
    put(play, btn('上菜!', 440, 600, e => { if (dead) return; const b = q(':scope>.btn'); if (b) b.disabled = true; dead = true;
      if (ok[1] && !PERF.hint) { const el = S.eels[S.active]; add(el, 'hunger', 25); add(el, 'energy', 15); ds.forEach(d => { const id = Object.keys(RECIPES).find(k => RECIPES[k].n === d); S.mastery[id] = (S.mastery[id] || 0) + 1; }); save(); toast('三星料理!鰻吃得飽飽、體力也恢復了', 3000); }
      done({ how: 'cooking', sc: Math.max(0, Math.min(1, m - M.miss * .1)), ok, rules: L.rules }); }, 'go'));
  }
  const up = e => { if (e.pointerId === pid) pid = null; }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  // cook2 的甩鍋、翻面用真實時間倒數:說明蓋上來時先停,說明結束再從示範開始
  const wt = setInterval(() => { if (FRZ.on && (live === 'flip' || live === 'shake')) { clear(); later(() => M.demo(), 0); } }, 100);
  L.cust ? order() : recipe(); say(L.t);
  return {
    stop() { dead = true; clear(); clearInterval(wt); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); },
    hint() {
      let t = '先把每一步的順序記起來';
      if (M.view === 'order') { const c = L.cust[M.act], d = L.menu.find(x => c.nd.some(n => n.bad(x, L))), w = CG.why(L, M.act, d); t = `客人說「${w[0]}」,${d}${w[1]},不能選`; }
      else if (M.view === 'pick') { const i = CG.next(ds[M.di], M.dn)[0], ls = cards.filter(c => c.i < 0 || !M.dn.includes(c.i)), e = play.querySelectorAll('.sc')[ls.findIndex(c => c.i === i)]; if (e) { e.classList.remove('cggl'); void e.offsetWidth; e.classList.add('cggl'); } t = '發光的就是下一步'; }
      else if (M.view === 'do' && M.kind) { t = CG.TIP[M.kind]; if (M.stage === 'run') { clear(); later(() => M.demo(), 0); } }
      else if (M.view === 'end') t = '按「上菜」就完成了';
      toast(t, 3500); say(t);
    }
  };
};
{ const old = GAMES.cooking; GAMES.cooking = (p, d, l, L) => L[0] && L[0].ck ? CG.play(p, d, l, L[0]) : old(p, d, l, L); }
MGL.cooking.push(...CG.LV); MG_NEW.cooking = 10;
MG_CH.cooking = [{ n: '照順序上菜', em: '🍳', k: 9 }, { n: '動手做料理', em: '🔪', k: 6 }, { n: '客人點餐', em: '🛎️', k: 6 }];
