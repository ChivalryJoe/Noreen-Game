'use strict';
/* ===== 守護家園 內容資料:新塔、混傷和元素、3-5-5 進化樹、合體、戰術領域、互動 =====
   只放資料;規則在 guard.js、guard_fx.js。編輯器(tools/guard_editor.html)改完會寫到 guard_data.js,把這裡蓋掉。
   進化樹的 dm、cm、積木數值照 guard_bal.js 校準過(同一級、同價位的戰力差 15% 以內),改了要跑 node tools/gd_bal.js 看。 */

/* ---------- 塔的基礎:新塔、混傷、元素 ---------- */
Object.assign(GD.TOWERS, {
  quake: { n: '土石塔', em: '🪨', sc: 'phys', el: 'earth', cost: [60, 70, 90], rng: 110, rate: 1.6, dmg: [8, 12, 17], aoe: 35, air: false, isNew: 1, d: '丟出石頭砸一片,害蟲走得慢;濕的會變成一身泥',
    k: '石頭被風吹、雨淋、太陽曬,慢慢碎成沙子和泥土,叫做風化。' },
  thorn: { n: '荊棘塔', em: '🌵', sc: 'eco', el: 'plant', cost: [60, 70, 90], rng: 105, rate: 1, dmg: [7.2, 11, 15.5], isNew: 1, d: '射出尖刺,還會纏住地上害蟲的腳;怕火',
    k: '植物不會跑,所以很多植物長出尖刺、毛或毒,不讓動物把自己吃掉。' },
  bat: { n: '蝙蝠塔', em: '🦇', sc: 'eco', el: 'sonic', cost: [60, 70, 90], rng: 125, rate: .9, dmg: [6, 9, 13], vs: { fly: 1.5 }, isNew: 1, d: '蝙蝠飛出去抓蟲,會飛的最怕;叫聲讓魔防變弱',
    k: '蝙蝠是會飛的哺乳類,不是鳥。台灣有三十幾種蝙蝠,大部分都吃小蟲,能幫農夫的忙。' },
  herb: { n: '草藥園', em: '🌿', sc: 'eco', el: 'holy', cost: [60, 70, 90], rng: 115, rate: 1.5, dmg: [5.5, 8.5, 11.5], fx: { healH: 2, healT: 8 }, isNew: 1, d: '香香的草藥:英雄慢慢回力氣,累了的塔也會好;害蟲的魔防變弱',
    k: '很多藥是從植物來的。像阿斯匹靈,就是人們從柳樹皮能止痛開始研究出來的。' },
  dust: { n: '噴粉塔', em: '🧂', sc: 'ctl', el: 'earth', cost: [60, 70, 90], rng: 100, rate: 1.1, dmg: [5.5, 8, 11.5], aoe: 30, fx: { breakP: 10 }, air: false, isNew: 1, d: '噴出矽藻土粉,磨掉害蟲的外殼,物防變弱',
    k: '矽藻土是很細的粉,會刮掉昆蟲身上防水的蠟,讓牠慢慢變乾。農夫和倉庫用它來防蟲。' },
  sonar: { n: '聲波塔', em: '📢', sc: 'ctl', el: 'sonic', cost: [60, 70, 90], rng: 115, rate: 1.2, dmg: [8, 12, 17], isNew: 1, d: '用聲音打害蟲,魔防變弱;凍住的會碎開',
    k: '聲音是東西振動產生的,要靠空氣、水或固體才傳得出去,在沒有空氣的太空裡聽不到聲音。' },
  medic: { n: '植物醫院', em: '🏥', sc: 'ctl', el: 'holy', cost: [60, 70, 90], rng: 125, rate: 1.4, dmg: [6.5, 10, 13.5], fx: { healT: 12 }, isNew: 1, d: '幫塔看病:累了、受傷的塔會恢復;聖光讓害蟲魔防變弱',
    k: '植物也會生病。植物醫生會去田裡看,找出是哪種蟲、哪種病,再告訴農夫怎麼治,不會亂用農藥。' },
  vacuum: { n: '吸蟲機', em: '🌀', sc: 'ctl', el: 'wind', cost: [50, 60, 80], rng: 100, rate: 1.4, dmg: [6, 9, 12.5], fx: { gather: 18 }, isNew: 1, d: '用風把害蟲吸到一起,會飛的也跑不掉',
    k: '吸塵器裡的風扇把空氣往外送,裡面的空氣變少,外面的空氣就帶著灰塵衝進來。' },
  magnet: { n: '磁力塔', em: '🧲', sc: 'ctl', el: 'mag', cost: [70, 80, 100], rng: 110, rate: 1.3, dmg: [8, 12, 17], fx: { shockM: 10 }, isNew: 1, d: '磁力拉住害蟲,走得慢;會飛的被拉到地上',
    k: '磁鐵有南極和北極:一樣的會互相推開,不一樣的會吸在一起。地球也是一塊大磁鐵,所以指南針會指方向。' }
});
GD.TOWERS.scare.d = '範圍裡的害蟲嚇一跳、走得慢;會飛的最怕。可以一路進化成現代工具';
GD.TOWERS.natural.dmg = [7.2, 10.4, 14.3]; GD.TOWERS.heat.dmg = [7.3, 10.8, 15.2]; GD.TOWERS.elec.dmg = [9.4, 13.6, 19]; GD.TOWERS.rock.dmg = [3.5, 5.5, 8];      // 平衡校準(guard_bal.js)
/** [物理, 魔法, 真實] 比例、物理類型、魔法類型、元素;三種力氣(pAtk、mAtk、tAtk)從 dmg 照比例分 */
Object.entries({
  water: [.8, .2, 0, 'impact', 'thermal', 'water'], cold: [.4, .6, 0, 'pierce', 'thermal', 'ice'], heat: [.2, .8, 0, 'pierce', 'thermal', 'fire'], elec: [.1, .9, 0, 'pierce', 'volt', 'elec'], wind: [.8, .2, 0, 'slash', 'sonic', 'wind'],
  oil: [1, 0, 0, 'snare', 'thermal', 'earth'], quake: [1, 0, 0, 'impact', 'thermal', 'earth'],
  natural: [1, 0, 0, 'slash', 'bio', 'plant'], sticky: [1, 0, 0, 'snare', 'bio', 'plant'], light: [0, 1, 0, 'pierce', 'radiant', 'light'], habitat: [1, 0, 0, 'slash', 'bio', 'plant'], thorn: [.9, .1, 0, 'pierce', 'bio', 'plant'],
  bat: [.6, .4, 0, 'slash', 'sonic', 'sonic'], herb: [0, 1, 0, 'snare', 'radiant', 'holy plant'],
  dark: [.1, .9, 0, 'pierce', 'mind', 'dark'], poison: [0, 1, 0, 'pierce', 'bio', 'poison'], music: [0, 1, 0, 'impact', 'sonic', 'sonic'], sleep: [0, 1, 0, 'impact', 'mind', 'psy'], grav: [.5, .5, 0, 'impact', 'volt', 'mag'],
  blues: [0, 1, 0, 'impact', 'sonic', 'sonic'], rock: [.3, .7, 0, 'impact', 'sonic', 'sonic'],
  scare: [.6, .4, 0, 'impact', 'mind', 'psy'], monitor: [0, 1, 0, 'pierce', 'radiant', 'light'], dust: [1, 0, 0, 'abrade', 'bio', 'earth'], sonar: [.2, .8, 0, 'impact', 'sonic', 'sonic'], medic: [0, 1, 0, 'pierce', 'radiant', 'holy'],
  vacuum: [.9, .1, 0, 'snare', 'sonic', 'wind'], magnet: [.4, .6, 0, 'impact', 'volt', 'mag']
}).forEach(([k, [p, m, t, pType, mType, tags]]) => {
  const D = GD.TOWERS[k], r1 = x => Math.round(x * 100) / 100; Object.assign(D, { pType, mType, tags: tags.split(' ') });
  if (D.dmg.some(d => d > 0)) { D.pAtk = D.dmg.map(d => r1(d * p)); D.mAtk = D.dmg.map(d => r1(d * m)); D.tAtk = D.dmg.map(d => r1(d * t)); }
});
/** 佔地 [寬, 高] 幾格:小東西 1 格(燈、草藥、刺、網子、稻草人…)、一般的塔 2 格、大型和範圍核心 4 格。所需格數 = 寬 × 高(GD.cells) */
Object.entries({
  '1x1': 'sticky light herb thorn scare monitor oil', '1x2': 'water cold heat elec bat dark sonar gen', '2x1': 'natural poison sleep music blues dust vacuum magnet quar', '2x2': 'quake wind grav rock habitat medic'
}).forEach(([s, ks]) => ks.split(' ').forEach(k => { GD.TOWERS[k].footprint = s.split('x').map(Number); }));
GD.TOWER_KEYS = Object.keys(GD.TOWERS);
GD.SCHOOLS.phys.starts.push('quake'); GD.SCHOOLS.eco.starts.push('thorn', 'bat'); GD.SCHOOLS.ctl.starts.push('dust', 'sonar', 'magnet');
GD.SCHOOLS.ctl.d = '害蟲身上每有一種狀態(變慢、害怕、破殼、被標記),受到的傷害就更多,最多算 5 種;嚇一跳、迷路這些時間也長一點。場上最多 10 座塔,機關可以多放一個,還能蓋發電機、檢疫站(不算在 10 座裡)。帶不同種的塔,狀態才會多。';

/* ---------- 害蟲的元素、防禦(14 種;有 td 的才會出現在守護家園) ---------- */
GD.PEST_TAG = {
  mikania: { tags: ['plant'], pArmor: 'soft', mArmor: 'dull' }, fireant: { tags: ['fire', 'earth'], pArmor: 'chitin', mArmor: 'resonant' }, applesnail: { tags: ['water'], pArmor: 'shell', mArmor: 'moist' }, ibis: { tags: ['wind'], pArmor: 'flying', mArmor: 'mortal' },
  giantsnail: { tags: ['earth'], pArmor: 'shell', mArmor: 'moist', pDef: 3 }, slider: { tags: ['water', 'earth'], pArmor: 'shell', mArmor: 'dull' }, tilapia: { tags: ['water'], pArmor: 'scale', mArmor: 'moist' }, armyworm: { tags: ['plant', 'dark'], pArmor: 'soft', mArmor: 'noct', mDef: 1 },
  melonfly: { tags: ['wind'], pArmor: 'flying', mArmor: 'resonant' }, litchibug: { tags: ['poison'], pArmor: 'chitin', mArmor: 'insulated' }, hornet: { tags: ['wind', 'poison'], pArmor: 'chitin', mArmor: 'resonant' }, bass: { tags: ['water'], pArmor: 'scale', mArmor: 'mortal' },
  raccoon: { tags: ['dark'], pArmor: 'soft', mArmor: 'mortal' }, redback: { tags: ['dark', 'poison'], pArmor: 'chitin', mArmor: 'noct' }
};
if (typeof PESTS !== 'undefined') PESTS.forEach(p => { if (p.td && GD.PEST_TAG[p.id]) Object.entries(GD.PEST_TAG[p.id]).forEach(([k, v]) => { if (p.td[k] === undefined) p.td[k] = v; }); });

/* ---------- 3-5-5 進化樹(節點欄位見 guard.js 的 GD.SPEC) ----------
 * 1A~1C 第 3 級三選一;2A~2E 第 6 級(2B、2D 是交匯:兩個前置有一個就行);3A~3E 第 9 級奇觀 ⭐(3E 要先點亮科技);X 融合黑科技(field 裡的進化,場上要同時有)。 */
GD.SPEC.water = {
  '1A': { n: '高壓柱塞泵', d: '幫浦把水壓變大,打得又遠又用力', lv: 3, req: [], rg: 1.18, fx: { breakP: 8 }, cm: 0.9 },
  '1B': { n: '農業旋轉噴灌頭', d: '像田裡的噴灌頭轉圈圈,一次弄濕一片', lv: 3, req: [], aoe: 55, fx: { wet: 1 }, dm: 0.75, cm: 0.95 },
  '1C': { n: '工業電解槽', d: '通電把水拆成氫氣和氧氣,啵一聲推開害蟲', lv: 3, req: [], mType: 'volt', sh: [0.4, 0.6, 0], tags: ['water', 'elec'], fx: { back: 23 }, dm: 0.95, cm: 0.8 },
  '2A': { n: '磨料水刀切割機', d: '細沙混進高壓水柱,切開硬殼', lv: 6, req: ['1A'], reqMode: 'any', aoe: 0, pierce: 2, pType: 'slash', sh: [0.75, 0, 0.25], fx: { breakP: 18 }, dm: 0.8 },
  '2B': { n: '大型消防高壓水砲', d: '像消防車的水砲,沿路把害蟲沖回去', lv: 6, req: ['1A', '1B'], reqMode: 'any', pType: 'impact', fx: { back: 32 }, dm: 1.2 },
  '2C': { n: '市政高壓清洗車水漂水膜', d: '地上一層薄薄的水膜,害蟲打滑、弄濕旁邊', lv: 6, req: ['1B'], reqMode: 'any', aoe: 55, fx: { slip: 0.5, wet: 3 }, dm: 1.2, cm: 0.95 },
  '2D': { n: '化工廢酸噴灑系統', d: '稀釋的酸慢慢腐蝕硬殼', lv: 6, req: ['1B', '1C'], reqMode: 'any', mType: 'bio', sh: [0.4, 0.6, 0], tags: ['water', 'poison'], fx: { acidP: 23 }, dm: 1.2 },
  '2E': { n: '高壓過熱鍋爐', d: '燒到冒煙的熱蒸氣,燙軟外殼', lv: 6, req: ['1C'], reqMode: 'any', mType: 'thermal', sh: [0.3, 0.7, 0], tags: ['water', 'fire'], el2: 'heat', aoe: 45, fx: { burnP: 6 }, dm: 0.9, cm: 0.9 },
  '3A': { n: '航太級超音速水刀陣列', d: '比聲音還快的水柱,切割加真實破甲', lv: 9, req: ['2A'], reqMode: 'any', pierce: 4, pType: 'slash', sh: [0.6, 0, 0.4], fx: { breakP: 30, crit: 5 }, dm: 0.9 },
  '3B': { n: '三峽級水庫洩洪大壩', d: '每隔幾秒洩洪,洪峰把整排害蟲沖回去', lv: 9, req: ['2B'], reqMode: 'any', fx: { surge: 70, back: 30 }, k: '水庫裝了很多水,打開閘門放水叫做洩洪。水從高的地方衝下來,力量大到可以推動發電機。', dm: 1.35, cm: 0.95 },
  '3C': { n: '人工引潮海嘯發生器', d: '模仿月亮拉起潮水,一道大浪淹過來', lv: 9, req: ['2B', '2C'], reqMode: 'any', aoe: 70, fx: { surge: 61, slip: 0.9, zPuddle: 4.4 }, k: '海水每天漲潮、退潮,主要是月球的引力在拉。海嘯不一樣,大多是海底地震推動海水造成的。', dm: 0.7, cm: 0.95 },
  '3D': { n: '酸雨氣象干擾發射塔', d: '下一場酸雨,地上變毒沼,硬殼慢慢溶掉', lv: 9, req: ['2D'], reqMode: 'any', aoe: 75, mType: 'bio', sh: [0.2, 0.8, 0], fx: { acidP: 36, zSwamp: 3 }, k: '工廠和汽車排出的廢氣溶進雨水,雨就會變酸。酸雨會慢慢腐蝕石頭雕像,也會傷害樹木。', dm: 0.75, cm: 0.95 },
  '3E': { n: '地熱發電廠高壓噴泉', d: '地底的熱水一次噴發,範圍裡全部燙到', lv: 9, req: ['2D', '2E'], reqMode: 'any', aoe: 60, fx: { nova: 140, burnP: 24 }, tech: 'evo.phys', k: '地底下很熱,雨水流進去會被加熱,從地面噴出來就是間歇泉。地熱發電就是用這種熱氣推動發電機。', dm: 0.75, cm: 1.05 },
  'X1': { n: '超臨界水氧化反應爐', d: '又熱又高壓的水,像氣體又像液體,什麼都能分解', lv: 9, fus: 1, field: [['water', '2A'], ['water', '2D'], ['water', '2E']], req: ['2A', '2D', '2E'], reqMode: 'any', sh: [0.2, 0.4, 0.4], tags: ['water', 'fire', 'poison'], fx: { acidP: 40, burnP: 30, pure: 25 }, tech: 'fuse.phys', cm: 1.35, replace: 1, k: '水加熱超過攝氏 374 度、壓力又很大的時候,會變成分不清是水還是氣的「超臨界水」;再加上氧氣,就能分解很難處理的髒東西。', dm: 1.35 },
  'X2': { n: '過冷水瞬間結晶炸彈', d: '過冷的水一碰就結冰,旁邊一起凍住', lv: 9, fus: 1, field: [['water', '2C'], ['cold', '2A']], req: ['2C'], reqMode: 'any', aoe: 80, el2: 'cold', tags: ['water', 'ice'], fx: { ice: 1.4, zIce: 4 }, tech: 'fuse.phys', cm: 1.35, replace: 1, k: '很乾淨的水慢慢降溫,可以比 0 度還冷卻沒有結冰,叫做「過冷水」。輕輕一碰,就會一下子結冰,變得像冰沙一樣,還會放出熱。', dm: 0.8 }
};
GD.SPEC.cold = {
  '1A': { n: '熱電致冷晶片', d: '通電的晶片一面熱一面冷,冷得很準', lv: 3, req: [], fx: { chill: 1, breakM: 15 }, dur: 1.3, dm: 0.9, cm: 0.85 },
  '1B': { n: '滑雪場人工造雪機', d: '把水霧吹進冷空氣,變成一片雪', lv: 3, req: [], aoe: 50, fx: { slow: 21 }, dm: 0.8, cm: 1.1 },
  '1C': { n: '乾冰昇華噴射器', d: '乾冰直接變成氣體,噴出冷冷的白霧', lv: 3, req: [], fan: 2, fx: { back: 18 }, dm: 0.7 },
  '2A': { n: '實驗室液態氮噴槍', d: '零下 196 度,乾乾的害蟲也會凍住', lv: 6, req: ['1A'], reqMode: 'any', fx: { flash: 1, ice: 0.6 }, k: '液態氮是很冷的液體,大約攝氏零下 196 度。碰到皮膚會凍傷,只有受過訓練的人才能用。', dm: 1.5 },
  '2B': { n: '高空碘化銀播雲砲', d: '把碘化銀打上雲,下起冰雹', lv: 6, req: ['1A', '1B'], reqMode: 'any', aoe: 60, pType: 'impact', sh: [0.6, 0.4, 0], fx: { burst: 2 }, k: '要幫雲下雨,可以把碘化銀的小顆粒撒進很冷的雲裡,讓雲裡還沒結冰的冷水滴結成冰晶;冰晶長大變重就掉下來,遇到暖空氣會融化成雨。這叫做種雲。', dm: 0.8 },
  '2C': { n: '極端凍雨黑冰裝置', d: '地上結一層看不見的黑冰,走過就滑倒', lv: 6, req: ['1B'], reqMode: 'any', zone: ['frost', 60, 4], fx: { slip: 0.8 }, k: '黑冰是路面上一層透明的薄冰,看起來像濕濕的柏油路,車子開過去很容易打滑。', dm: 1.05 },
  '2D': { n: '冷鏈物流急凍風道', d: '像冷凍倉庫的冷風,一路冷到後面', lv: 6, req: ['1B', '1C'], reqMode: 'any', pierce: 3, fx: { chill: 3, slow: 30 }, dm: 0.75 },
  '2E': { n: '工業乾冰噴砂清洗機', d: '乾冰小顆粒高速撞擊,打裂外殼', lv: 6, req: ['1C'], reqMode: 'any', pType: 'abrade', sh: [0.8, 0.2, 0], fx: { breakP: 24, burst: 2 }, dm: 0.95 },
  '3A': { n: '絕對零度量子冷卻塔', d: '冷到快要什麼都不動,凍得最久', lv: 9, req: ['2A'], reqMode: 'any', fx: { ice: 1.5, breakM: 24 }, mType: 'thermal', sh: [0, 0.75, 0.25], k: '最冷的溫度是攝氏零下 273.15 度,叫做「絕對零度」。科學家可以做到非常接近,但沒辦法真的到達。', dm: 1.5 },
  '3B': { n: '超級單體冰雹風暴塔', d: '大冰雹一直砸下來,每第 4 下特別大', lv: 9, req: ['2B'], reqMode: 'any', aoe: 75, pType: 'impact', sh: [0.7, 0.3, 0], fx: { crit: 4, burst: 3 }, k: '超級單體是會旋轉的大雷雨,裡面強風把冰雹一直往上吹,冰雹越滾越大,有的比棒球還大。', dm: 1.1 },
  '3C': { n: '極地渦旋氣象觀測站', d: '極地的冷風轉大圈,整個範圍都變冷', lv: 9, req: ['2B', '2C'], reqMode: 'any', pulse: 1, fx: { slow: 40, zFrost: 4, dazed: 0.8 }, k: '極地渦旋是北極、南極上空一大圈冷空氣。它變弱、歪掉的時候,冷空氣就會跑到比較南邊的地方。', dm: 0.85 },
  '3D': { n: '南極冰架崩解加農砲', d: '一大塊冰山撞過來,把害蟲撞離道路', lv: 9, req: ['2D'], reqMode: 'any', pType: 'impact', sh: [0.8, 0.2, 0], aoe: 55, fx: { shove: 60, ice: 0.8 }, k: '冰架是南極邊緣浮在海上的厚冰,一塊塊斷掉掉進海裡就變成冰山。', dm: 1.1 },
  '3E': { n: '太空輻射冷卻陣列', d: '把熱送到太空去,範圍裡的塔也變涼、打得更快', lv: 9, req: ['2D', '2E'], reqMode: 'any', tags: ['ice', 'light'], fx: { haste: 15, chill: 4, vuln: 18 }, tech: 'evo.phys', k: '東西會用看不見的紅外線把熱送出去。晴朗的晚上,熱一路跑到太空,所以清晨特別冷。', dm: 1.1 },
  'X1': { n: '山區聲波雪崩誘發器', d: '一聲巨響,整片雪滑下來把害蟲推回去', lv: 9, fus: 1, field: [['cold', '2B'], ['cold', '2C']], req: ['2B', '2C'], reqMode: 'any', aoe: 90, pType: 'impact', tags: ['ice', 'sonic', 'earth'], sh: [0.7, 0.3, 0], fx: { quake: 1.2, back: 50 }, tech: 'fuse.phys', cm: 1.35, replace: 1, k: '雪崩是山坡上的雪一下子滑下來。滑雪場會用爆破先讓小雪崩發生,避免雪積太多變成大雪崩。', dm: 1.15 },
  'X2': { n: '過冷水瞬間結晶炸彈', d: '過冷的水一碰就結冰,旁邊一起凍住', lv: 9, fus: 1, field: [['cold', '2A'], ['water', '2C']], req: ['2A'], reqMode: 'any', aoe: 80, el2: 'water', tags: ['water', 'ice'], fx: { ice: 1.4, zIce: 4 }, tech: 'fuse.phys', cm: 1.35, replace: 1, k: '很乾淨的水慢慢降溫,可以比 0 度還冷卻沒有結冰,叫做「過冷水」。輕輕一碰,就會一下子結冰,變得像冰沙一樣,還會放出熱。', dm: 1.1 }
};
GD.SPEC.heat = {
  '1A': { n: '瓦斯噴燈', d: '火集中在一點,燒軟外殼', lv: 3, req: [], fx: { burnP: 12 }, rg: 0.95, dm: 1.2 },
  '1B': { n: '紅外線烤爐', d: '慢慢烤,熱傳給旁邊的害蟲', lv: 3, req: [], dur: 1.6, fx: { ignite: 2 }, dm: 1.05 },
  '1C': { n: '太陽能集熱鏡', d: '鏡子把陽光聚在一起,又遠又熱', lv: 3, req: [], rg: 1.25, mType: 'radiant', tags: ['fire', 'light'], dm: 1.2 },
  '2A': { n: '氧乙炔藍焰切割槍', d: '藍色火焰溫度更高,切開硬殼', lv: 6, req: ['1A'], reqMode: 'any', sh: [0.25, 0.5, 0.25], pType: 'slash', fx: { breakP: 20 }, k: '火焰的顏色和溫度有關:燒得完全、溫度高的火焰常常是藍色的。', dm: 1.25 },
  '2B': { n: '熱炭火牆', d: '炭火的熱一直傳下去', lv: 6, req: ['1A', '1B'], reqMode: 'any', fx: { spread: 1, ignite: 3 }, aoe: 45, dm: 0.7 },
  '2C': { n: '熱石步道', d: '把路上的石頭烤熱,走過去就熱', lv: 6, req: ['1B'], reqMode: 'any', zone: ['hot', 55, 4], fx: { breakP: 12 }, dm: 1.15 },
  '2D': { n: '爆米花機', d: '熱到爆開,碎片四處濺', lv: 6, req: ['1B', '1C'], reqMode: 'any', pType: 'impact', sh: [0.6, 0.4, 0], aoe: 45, fx: { burst: 1 }, k: '玉米粒裡面有一點水,加熱變成水蒸氣,把硬殼撐到「啵」一聲爆開,就是爆米花。', dm: 0.7 },
  '2E': { n: '菲涅耳巨型透鏡', d: '一圈圈的透鏡把光聚成一條,穿過好幾隻', lv: 6, req: ['1C'], reqMode: 'any', pierce: 3, mType: 'radiant', fx: { ramp: 4 }, dm: 0.7, cm: 1.45 },
  '3A': { n: '等離子電漿火炬', d: '比太陽表面還熱,任何防禦都擋不住', lv: 9, req: ['2A'], reqMode: 'any', sh: [0, 0.6, 0.4], tags: ['fire', 'elec'], fx: { pure: 30, burnP: 24 }, k: '電漿是固體、液體、氣體以外的第四種狀態。閃電和太陽都是電漿。', dm: 1.05 },
  '3B': { n: '火龍捲風暴塔', d: '火被風捲起來,把害蟲拉到一起燒', lv: 9, req: ['2B'], reqMode: 'any', aoe: 70, tags: ['fire', 'wind'], fx: { gather: 40, zFire: 3 }, k: '大火的熱空氣往上衝,旁邊的空氣轉著圈補進來,有時會捲成一條火龍捲。' },
  '3C': { n: '活火山熔岩管', d: '熔岩流到路上,變成一片火海', lv: 9, req: ['2B', '2C'], reqMode: 'any', zone: ['hot', 75, 5], tags: ['fire', 'earth'], aoe: 50, fx: { zFire: 4, quake: 0.8 }, k: '地底的岩石熱到融化叫岩漿,流到地面叫熔岩,溫度可以超過攝氏一千度。', dm: 0.7 },
  '3D': { n: '太陽閃焰爆發器', d: '每幾秒一次大閃焰,範圍裡全部燙到', lv: 9, req: ['2D'], reqMode: 'any', fx: { nova: 170, dazed: 0.8 }, mType: 'radiant', k: '太陽表面有時會突然爆發,放出很強的光和能量,叫做閃焰。強的時候會影響地球上的無線電。' },
  '3E': { n: '塔式太陽能發電站', d: '幾百面鏡子一起照,越照越熱,旁邊的塔也有力', lv: 9, req: ['2D', '2E'], reqMode: 'any', rg: 1.2, mType: 'radiant', tags: ['fire', 'light'], fx: { ramp: 14, power: 15 }, tech: 'evo.phys', k: '塔式太陽能發電站用很多面鏡子跟著太陽轉,把光照在高塔頂端,用熱來發電。', dm: 0.9 },
  'X1': { n: '核融合小太陽', d: '像太陽一樣把小原子合在一起,放出超大的能量', lv: 9, fus: 1, field: [['heat', '2A'], ['heat', '2E'], ['grav', '2A']], req: ['2A', '2E'], reqMode: 'any', aoe: 75, sh: [0, 0.6, 0.4], tags: ['fire', 'light', 'mag'], fx: { nova: 200, vuln: 20 }, tech: 'fuse.phys', cm: 1.35, replace: 1, k: '太陽會發光發熱,是因為裡面的氫一直合成氦,叫做核融合。科學家正在研究怎麼在地球上做到。', dm: 0.7 }
};
GD.SPEC.elec = {
  '1A': { n: '萊頓瓶', d: '先存電,再一次放出來,特別痛', lv: 3, req: [], fx: { shockM: 12 }, rt: 1.15, k: '萊頓瓶是最早能把電存起來的瓶子,大約三百年前發明的。', dm: 1.1, cm: 0.8 },
  '1B': { n: '靜電球', d: '電往四面八方跑,跳到旁邊', lv: 3, req: [], chain: 2, dm: 0.85 },
  '1C': { n: '壓電地磚', d: '踩到就發電,腳下麻一下', lv: 3, req: [], mType: 'volt', pType: 'impact', sh: [0.35, 0.65, 0], tags: ['elec', 'earth'], fx: { numb: 0.5 }, k: '有些晶體被壓到會產生電,叫做壓電。打火機「喀」一聲的火花,有些就是這樣來的。', dm: 1.2 },
  '2A': { n: '特斯拉線圈', d: '高壓電弧,電得更久', lv: 6, req: ['1A'], reqMode: 'any', dur: 2, fx: { numb: 0.9, shockM: 18 }, k: '特斯拉線圈是一百多年前發明的,可以產生很高的電壓,放出像閃電的電弧。', dm: 1.4 },
  '2B': { n: '連鎖雷暴雲', d: '閃電一次連跳好幾隻', lv: 6, req: ['1A', '1B'], reqMode: 'any', chain: 4, fx: { shockM: 12 }, dm: 0.7 },
  '2C': { n: '感應電網', d: '地上張開電網,走過就麻', lv: 6, req: ['1B'], reqMode: 'any', aoe: 50, fx: { zSpark: 2.1 }, dm: 0.8, cm: 1.1 },
  '2D': { n: '電弧爐', d: '又熱又亮的電弧,電和火一起來', lv: 6, req: ['1B', '1C'], reqMode: 'any', tags: ['elec', 'fire'], el2: 'heat', mType: 'volt', fx: { burnP: 23 }, aoe: 40, dm: 0.75 },
  '2E': { n: '電容砲', d: '存滿電一次打出去,每第 4 下超大力', lv: 6, req: ['1C'], reqMode: 'any', pType: 'pierce', sh: [0.4, 0.6, 0], fx: { crit: 4 }, dm: 0.95, cm: 0.85 },
  '3A': { n: '范德格拉夫起電塔', d: '超高電壓,魔防全部變弱', lv: 9, req: ['2A'], reqMode: 'any', fx: { shockM: 36, numb: 1.4 }, rg: 1.15, k: '范德格拉夫起電機用皮帶把電荷送到金屬球上。手放在球上,頭髮會一根根豎起來。', dm: 1.4 },
  '3B': { n: '超級雷胞召喚塔', d: '閃電連跳一大串,每幾秒全場劈一次', lv: 9, req: ['2B'], reqMode: 'any', chain: 7, fx: { nova: 130 }, k: '雲裡的冰粒互相摩擦,正電和負電分開,累積夠多就會放電,這就是閃電。', dm: 0.9 },
  '3C': { n: '法拉第電磁籠', d: '整片地帶電,害蟲出不去', lv: 9, req: ['2B', '2C'], reqMode: 'any', aoe: 65, fx: { zSpark: 4, root: 1 }, k: '金屬籠子可以把電擋在外面,叫做法拉第籠。打雷時待在車子裡比較安全,就是這個道理。', dm: 0.95, cm: 1.05 },
  '3D': { n: '球狀閃電孵化器', d: '一顆慢慢飄的電球,炸開又麻又燙', lv: 9, req: ['2D'], reqMode: 'any', aoe: 55, tags: ['elec', 'fire'], fx: { burst: 4, burnP: 24 }, k: '有人看過圓圓的、會飄的閃電,叫做球狀閃電。科學家還在研究它是怎麼來的。', dm: 0.7, cm: 1.1 },
  '3E': { n: '電磁軌道砲', d: '用電和磁把鐵塊推到超快,貫穿整條路', lv: 9, req: ['2D', '2E'], reqMode: 'any', pierce: 5, pType: 'pierce', sh: [0.6, 0.15, 0.25], tags: ['elec', 'mag'], fx: { breakP: 25 }, tech: 'evo.phys', k: '軌道砲不用火藥,用很大的電流和磁力把東西推出去,速度可以是聲音的好幾倍。', dm: 0.7, cm: 1.2 },
  'X1': { n: '雷鳴反物質電容', d: '電和磁一起爆發,什麼都擋不住', lv: 9, fus: 1, field: [['elec', '2A'], ['elec', '2E'], ['magnet', '2B']], req: ['2A', '2E'], reqMode: 'any', aoe: 70, sh: [0, 0.6, 0.4], tags: ['elec', 'mag'], fx: { crit: 4, pure: 21, shockM: 25 }, tech: 'fuse.phys', cm: 1.35, replace: 1, k: '科學家可以做出非常少的「反物質」。它一碰到普通的物質,兩個都會消失,變成能量。', dm: 0.7 }
};
GD.SPEC.wind = {
  '1A': { n: '竹蜻蜓群', d: '小小的旋翼飛出去,切過害蟲', lv: 3, req: [], pType: 'slash', aoe: 45, fx: { breakP: 10 }, dm: 1.5 },
  '1B': { n: '工業大風扇', d: '吹得更遠,會飛的害蟲最怕', lv: 3, req: [], rg: 1.25, vs: { fly: 1.4 }, push: 24, dm: 1.35 },
  '1C': { n: '笛音風洞', d: '風吹過小洞嗚嗚叫,震得頭昏', lv: 3, req: [], mType: 'sonic', sh: [0.4, 0.6, 0], tags: ['wind', 'sonic'], fx: { breakM: 14 }, k: '風吹過瓶口會嗚嗚叫,是因為瓶子裡的空氣跟著振動,笛子也是這樣發出聲音的。', dm: 1.5 },
  '2A': { n: '迴旋鏢發射臺', d: '轉圈飛出去,穿過好幾隻', lv: 6, req: ['1A'], reqMode: 'any', pierce: 3, pType: 'slash', dm: 0.95 },
  '2B': { n: '龍捲風產生器', d: '捲起一大片,拉到一起', lv: 6, req: ['1A', '1B'], reqMode: 'any', aoe: 60, fx: { gather: 36 }, dm: 1.15 },
  '2C': { n: '下擊暴流塔', d: '從天上往下衝的強風,把害蟲推離道路', lv: 6, req: ['1B'], reqMode: 'any', vs: { fly: 1.5 }, fx: { shove: 40 }, k: '雷雨雲裡有時會有一股強風直直往下衝,撞到地面再向外散開,叫做下擊暴流,飛機最怕遇到。', dm: 1.15 },
  '2D': { n: '沙塵暴機', d: '風帶著沙子,磨掉外殼,看不清楚路', lv: 6, req: ['1B', '1C'], reqMode: 'any', pType: 'abrade', tags: ['wind', 'earth'], aoe: 55, fx: { breakP: 18, dazed: 0.7 }, dm: 1.1 },
  '2E': { n: '渦流環砲', d: '圓圓的空氣圈,一路打到底', lv: 6, req: ['1C'], reqMode: 'any', tags: ['wind', 'sonic'], mType: 'sonic', pierce: 3, fx: { back: 26 }, k: '用紙箱挖一個圓洞,拍一下就會噴出一圈空氣,叫做渦流環。海豚吐的泡泡圈也是。', dm: 0.85 },
  '3A': { n: '噴射引擎渦輪', d: '強力氣流像刀子,切過整條路', lv: 9, req: ['2A'], reqMode: 'any', pierce: 4, pType: 'slash', sh: [0.75, 0, 0.25], fx: { breakP: 24, crit: 5 }, k: '噴射機的引擎把空氣吸進去、壓縮、燃燒,再用力往後噴,飛機就往前飛。', dm: 1.05 },
  '3B': { n: '藤原效應雙颱風', d: '兩個颱風互相繞圈,全部拉到中間', lv: 9, req: ['2B'], reqMode: 'any', aoe: 80, fx: { gather: 60, nova: 110 }, k: '兩個颱風靠得很近時,會互相繞著轉,叫做藤原效應,是日本的氣象學家藤原咲平提出來的。' },
  '3C': { n: '高空噴流引導塔', d: '高空最快的風,會飛的都被吹走', lv: 9, req: ['2B', '2C'], reqMode: 'any', rg: 1.2, vs: { fly: 1.8 }, fx: { shove: 70, slow: 30 }, k: '高空有一條很快的風叫噴流。噴射氣流從西往東吹,飛機順著它飛比較快,所以往東飛常常比回程快。', dm: 0.95 },
  '3D': { n: '撒哈拉沙塵暴', d: '大片黃沙蓋過來,又磨又迷路', lv: 9, req: ['2D'], reqMode: 'any', aoe: 85, pType: 'abrade', tags: ['wind', 'earth'], fx: { breakP: 30, dazed: 1.2, zMud: 3 }, k: '撒哈拉沙漠的沙塵會被風吹過整個大西洋,落在南美洲的雨林,變成樹木的養分。', dm: 1.1 },
  '3E': { n: '離岸風力發電場', d: '風車發電,旁邊的塔全部打得更快', lv: 9, req: ['2D', '2E'], reqMode: 'any', aura: 0.82, rg: 1.2, fx: { haste: 15, back: 26 }, tech: 'evo.phys', k: '台灣海峽的風很強,海上蓋了很多大風車,風推動葉片轉動,就能發電。', dm: 0.9 },
  'X1': { n: '土星六角風暴', d: '六個角的巨大風暴,一直轉不停', lv: 9, fus: 1, field: [['wind', '2B'], ['wind', '2C'], ['cold', '2D']], req: ['2B', '2C'], reqMode: 'any', aoe: 95, tags: ['wind', 'ice', 'sonic'], fx: { gather: 60, ice: 1, shove: 50 }, tech: 'fuse.phys', cm: 1.35, replace: 1, k: '土星的北極有一個六角形的大風暴,比地球還寬,已經轉了好幾十年。', dm: 1.85 }
};
GD.SPEC.oil = {
  '1A': { n: '好燒的油', d: '燃燒更痛、燒得更久', lv: 3, req: [], fx: { hotoil: 1 }, cm: 1.45 },
  '1B': { n: '浮油擴散器', d: '油碰到水會散開,油區變大', lv: 3, req: [], fx: { float: 1 }, oil: [58, 6], k: '油比水輕,所以油會浮在水面上;船漏油的時候,油會在海面上散成一大片。' },
  '1C': { n: '瀝青噴灑車', d: '黏黏的瀝青,走過會變慢', lv: 3, req: [], fx: { slow: 30 }, pulse: 1 },
  '2A': { n: '引火線', d: '點著一隻,潑過油的一起燒', lv: 6, req: ['1A'], reqMode: 'any', fx: { fuse: 1 }, cm: 1.45 },
  '2B': { n: '慢燃油膏', d: '燒得小但燒很久,地上留熱地', lv: 6, req: ['1A', '1B'], reqMode: 'any', fx: { slowburn: 1, breakP: 14 }, cm: 1.45 },
  '2C': { n: '油水分離槽', d: '沾油的被水打到,變成一大片油', lv: 6, req: ['1B'], reqMode: 'any', fx: { split: 1, slip: 0.2 } },
  '2D': { n: '機械潤滑油', d: '範圍裡的塔打得更快', lv: 6, req: ['1B', '1C'], reqMode: 'any', buff: { am: 0.18 }, fx: { slip: 0.2 }, k: '機器裡的零件一直互相摩擦,會變熱、磨壞。加潤滑油可以在零件中間形成一層油膜,讓它們轉得更順,也比較不會壞。' },
  '2E': { n: '柏油路面機', d: '鋪出黏黏的柏油,腳被黏住', lv: 6, req: ['1C'], reqMode: 'any', fx: { root: 0.9, breakP: 14 } },
  '3A': { n: '油井大火', d: '油井噴火,整條路都是火海', lv: 9, req: ['2A'], reqMode: 'any', tags: ['earth', 'fire'], fx: { hotoil: 1, zFire: 1.4 } },
  '3B': { n: '地底油頁岩窯', d: '油從石頭裡烤出來,燒很久', lv: 9, req: ['2B'], reqMode: 'any', fx: { slowburn: 1, burnP: 13, toxic: 1 }, k: '有些石頭裡面藏著油,叫做油頁岩,加熱以後油才會跑出來。' },
  '3C': { n: '皂化工廠', d: '油加鹼變成肥皂,滿地泡泡超級滑', lv: 9, req: ['2B', '2C'], reqMode: 'any', tags: ['earth', 'water'], fx: { slip: 0.4, wet: 1, shove: 13 }, k: '油和鹼水混在一起煮,會變成肥皂和甘油,叫做皂化反應。' },
  '3D': { n: '磁流體懸浮軸承', d: '會聽磁鐵話的油,塔轉得飛快', lv: 9, req: ['2D'], reqMode: 'any', buff: { am: 0.25 }, tags: ['earth', 'mag'], fx: { power: 6, gather: 13 }, k: '把超級細的含鐵磁性顆粒混進油裡,磁鐵靠近時,油會長出一根根尖刺,叫做磁流體。' },
  '3E': { n: '千年天然瀝青湖', d: '像流沙一樣的瀝青,陷進去就出不來', lv: 9, req: ['2D', '2E'], reqMode: 'any', fx: { root: 0.8, slow: 25, zMud: 2.2 }, tech: 'evo.phys', k: '美國洛杉磯有一個瀝青坑,幾萬年前的猛瑪象、劍齒虎陷進去,骨頭保存到現在。' },
  'X1': { n: '生質柴油煉製廠', d: '用植物做的油,乾淨又有力', lv: 9, fus: 1, field: [['oil', '2B'], ['oil', '2D'], ['thorn', '2D']], req: ['2B', '2D'], reqMode: 'any', tags: ['earth', 'fire', 'plant'], buff: { am: 0.25 }, fx: { hotoil: 1, healT: 6, zFire: 1.4 }, tech: 'fuse.phys', cm: 1.35, replace: 1, k: '用過的炸油可以做成生質柴油,讓車子再利用。台灣也有人回收炸雞排的油來做。' }
};
GD.SPEC.quake = {
  '1A': { n: '投石器', d: '用槓桿把石頭丟出去,又重又遠', lv: 3, req: [], rg: 1.2, pType: 'impact', k: '投石器用的是槓桿:短的一邊掛著很重的東西往下掉,長的一邊就會往上甩,把石頭丟出去。', dm: 1.2 },
  '1B': { n: '碎石機', d: '石頭打碎,一次砸到好幾隻', lv: 3, req: [], aoe: 45, pType: 'abrade', fx: { breakP: 12 }, dm: 1.1 },
  '1C': { n: '陶土窯', d: '黏黏的陶土,乾了就硬', lv: 3, req: [], tags: ['earth', 'fire'], fx: { slow: 28 }, dm: 1.2 },
  '2A': { n: '花崗岩巨石砲', d: '又大又硬的石頭,把害蟲撞離道路', lv: 6, req: ['1A'], reqMode: 'any', pType: 'impact', fx: { shove: 36, vsBig: 40 }, dm: 1.05 },
  '2B': { n: '玄武岩柱陣', d: '六角形的石柱從地上冒出來,打裂外殼', lv: 6, req: ['1A', '1B'], reqMode: 'any', aoe: 50, pType: 'impact', fx: { breakP: 22 }, k: '澎湖的玄武岩一根根像石柱,是熔岩冷卻收縮裂開,常變成五角形或六角形的。', dm: 1.2 },
  '2C': { n: '流沙坑', d: '腳陷進沙子裡,越動越深', lv: 6, req: ['1B'], reqMode: 'any', zone: ['mud', 55, 4], pType: 'abrade', fx: { root: 0.9 }, dm: 1.05 },
  '2D': { n: '泥石流閘門', d: '泥巴和石頭一起衝下來', lv: 6, req: ['1B', '1C'], reqMode: 'any', aoe: 55, tags: ['earth', 'water'], fx: { back: 30, wet: 2 }, k: '下大雨時,山上的泥土和石頭會跟著水一起衝下來,叫做土石流。颱風天不要靠近溪邊和山坡。' },
  '2E': { n: '火山灰噴口', d: '細細的火山灰,又燙又看不清楚', lv: 6, req: ['1C'], reqMode: 'any', tags: ['earth', 'fire'], mType: 'thermal', sh: [0.5, 0.5, 0], aoe: 55, fx: { dazed: 0.8, burnP: 14 }, dm: 0.95 },
  '3A': { n: '隕石召喚臺', d: '一顆隕石從天上掉下來', lv: 9, req: ['2A'], reqMode: 'any', aoe: 65, pType: 'impact', sh: [0.7, 0, 0.3], tags: ['earth', 'fire'], rt: 1.3, fx: { crit: 4, shove: 60 }, k: '太空的石頭掉進大氣層,和空氣摩擦發光,就是流星;沒燒完掉到地上的,叫做隕石。', dm: 1.05 },
  '3B': { n: '板塊推擠造山機', d: '地面一直震,害蟲站不穩', lv: 9, req: ['2B'], reqMode: 'any', aoe: 60, fx: { quake: 1.2, breakP: 28 }, k: '台灣在兩塊板塊的中間,板塊互相推擠,才有這麼多高山,也常常有地震。', dm: 1.2 },
  '3C': { n: '鐘乳石溶洞', d: '頭上掉下尖尖的鐘乳石', lv: 9, req: ['2B', '2C'], reqMode: 'any', aoe: 55, pType: 'pierce', sh: [0.75, 0, 0.25], fx: { breakP: 26, zMud: 4 }, k: '石灰岩洞裡,水一滴一滴帶著石灰滴下來,常常要好幾十年、甚至上百年才長一公分,慢慢長成鐘乳石。', dm: 1.2 },
  '3D': { n: '順向坡大崩山', d: '整片山坡滑下來,把路上的都推回去', lv: 9, req: ['2D'], reqMode: 'any', aoe: 70, tags: ['earth', 'water'], fx: { surge: 65, slow: 35 }, k: '石頭層和山坡往同一個方向斜,叫做順向坡,下大雨時比較容易整片滑下來。', dm: 1.2 },
  '3E': { n: '泥火山', d: '地下的氣把泥漿頂上來,一大片爛泥', lv: 9, req: ['2D', '2E'], reqMode: 'any', aoe: 60, tags: ['earth', 'poison'], fx: { nova: 130, zMud: 4, toxic: 3 }, tech: 'evo.phys', k: '台灣高雄的燕巢有泥火山,地下的天然氣把泥漿推上來,咕嚕咕嚕冒泡。', dm: 0.85 },
  'X1': { n: '黑曜石天外飛刀', d: '火山玻璃做的刀,比鐵刀還利', lv: 9, fus: 1, field: [['quake', '2A'], ['quake', '2E'], ['cold', '2E']], req: ['2A', '2E'], reqMode: 'any', pierce: 5, pType: 'slash', sh: [0.6, 0, 0.4], tags: ['earth', 'fire', 'ice'], fx: { crit: 4, breakP: 36 }, tech: 'fuse.phys', cm: 1.35, replace: 1, k: '熔岩很快變冷,會變成像玻璃的黑曜石。它裂開的邊非常利,古時候的人用來做刀。', dm: 0.9 }
};
GD.SPEC.natural = {
  '1A': { n: '瓢蟲隊', d: '一次派兩隻瓢蟲出動', lv: 3, req: [], tg: 2, cm: 1.2 },
  '1B': { n: '寄生蜂', d: '寄生蜂讓害蟲慢慢沒力氣', lv: 3, req: [], fx: { toxic: 2 }, dm: 1.1, cm: 0.9 },
  '1C': { n: '食蟲椿象', d: '尖尖的嘴,刺穿外殼', lv: 3, req: [], pType: 'pierce', fx: { breakP: 14 }, k: '不是每種椿象都是害蟲,有些椿象專門吃毛毛蟲,是農夫的好幫手。', dm: 1.25 },
  '2A': { n: '瓢蟲大軍', d: '瓢蟲大軍,一次對付 4 隻', lv: 6, req: ['1A'], reqMode: 'any', tg: 4, dm: 0.75, cm: 1.15 },
  '2B': { n: '草蛉幼蟲', d: '很會吃小蟲,越吃越多', lv: 6, req: ['1A', '1B'], reqMode: 'any', vs: { insect: 1.3 }, tg: 2, fx: { ramp: 10 }, dm: 0.75, cm: 0.85 },
  '2C': { n: '寄生蜂大隊', d: '更多寄生蜂,沒力氣更久', lv: 6, req: ['1B'], reqMode: 'any', dur: 1.8, fx: { toxic: 4, slow: 22 }, dm: 1.25 },
  '2D': { n: '捕植蟎盒', d: '小小的捕植蟎,散到旁邊找蟲吃', lv: 6, req: ['1B', '1C'], reqMode: 'any', aoe: 50, fx: { burst: 1 }, dm: 0.7, cm: 1.1 },
  '2E': { n: '大刀螳螂', d: '鐮刀一樣的前腳,快速一擊', lv: 6, req: ['1C'], reqMode: 'any', pType: 'slash', fx: { crit: 4, vsBig: 30 }, dm: 1.2, cm: 1.15 },
  '3A': { n: '瓢蟲過冬大集會', d: '整群瓢蟲一起出動', lv: 9, req: ['2A'], reqMode: 'any', tg: 6, fx: { burst: 2 }, k: '有些瓢蟲冬天會好幾千隻擠在一起過冬,春天再一起飛出去。', dm: 0.65 },
  '3B': { n: '大冠鷲盤旋哨', d: '老鷹從天上衝下來,先抓大隻的', lv: 9, req: ['2B'], reqMode: 'any', rg: 1.35, pType: 'pierce', vs: { insect: 1.2 }, tags: ['plant', 'wind'], fx: { aimBig: 1, vsBig: 60, exec: 14 }, k: '大冠鷲常在台灣的山上盤旋,叫聲像「忽溜忽溜」,最喜歡吃蛇。' },
  '3C': { n: '赤眼卵蜂蜂球', d: '無人機丟下蜂球,小蜂到處找蟲', lv: 9, req: ['2B', '2C'], reqMode: 'any', aoe: 75, fx: { toxic: 2, slow: 12, vuln: 5 }, k: '台灣大約四十年前就開始用赤眼卵寄生蜂對付玉米螟,小蜂把卵產在害蟲的卵裡,害蟲就孵不出來。', dm: 0.7, cm: 1.25 },
  '3D': { n: '行軍蟻遷移', d: '螞蟻大軍走過,一隻都不留', lv: 9, req: ['2D'], reqMode: 'any', aoe: 65, pType: 'slash', tags: ['plant', 'earth'], fx: { ramp: 12, exec: 16 }, k: '中南美洲的行軍蟻一群有幾十萬隻,走過的地方,小蟲都會趕快逃走。', dm: 0.9 },
  '3E': { n: '食蟲虻突擊隊', d: '空中的小獵人,飛的也抓得到', lv: 9, req: ['2D', '2E'], reqMode: 'any', pType: 'pierce', vs: { fly: 1.6 }, tags: ['plant', 'wind'], fx: { crit: 3, breakP: 28 }, tech: 'evo.eco', k: '食蟲虻會在空中抓住別的昆蟲,再用尖尖的嘴吸食,飛得又快又準。', dm: 1.1 },
  'X1': { n: '石虎夜巡隊', d: '台灣的石虎,安安靜靜守著農田', lv: 9, fus: 1, field: [['natural', '2A'], ['natural', '2E'], ['dark', '2D']], req: ['2A', '2E'], reqMode: 'any', rg: 1.25, tg: 3, pType: 'slash', tags: ['plant', 'dark'], sh: [0.75, 0, 0.25], fx: { exec: 20, crit: 4 }, tech: 'fuse.eco', cm: 1.35, replace: 1, k: '石虎是台灣原生的貓科動物,會抓田裡的老鼠。牠們越來越少,開車經過山區要慢一點。', dm: 0.75 }
};
GD.SPEC.sticky = {
  '1A': { n: '圓網蜘蛛', d: '大片蜘蛛網,黏得更久', lv: 3, req: [], dur: 1.6, fx: { slow: 25 }, dm: 0.75 },
  '1B': { n: '松脂樹液', d: '黏黏的樹液,地上留一灘', lv: 3, req: [], zone: ['glue', 50, 4], dm: 0.75 },
  '1C': { n: '黏黏草種子', d: '種子勾在身上,拉著走不快', lv: 3, req: [], pType: 'snare', fx: { breakP: 14 }, k: '有些草的種子上有小勾子,會勾在衣服和動物身上,被帶到遠遠的地方發芽。魔鬼氈就是學它的。', dm: 1.1 },
  '2A': { n: '大蜘蛛', d: '蜘蛛出來把黏住的害蟲包起來', lv: 6, req: ['1A'], reqMode: 'any', vs: { sticky: 1.4 }, fx: { root: 0.7 }, dm: 1.85 },
  '2B': { n: '黏蟲紙', d: '把害蟲整隻黏住,動不了一下', lv: 6, req: ['1A', '1B'], reqMode: 'any', fx: { stop: 1 }, dm: 1.55 },
  '2C': { n: '琥珀樹脂', d: '樹脂越來越硬,把害蟲包住', lv: 6, req: ['1B'], reqMode: 'any', zone: ['glue', 65, 5], fx: { breakM: 20 }, k: '樹脂流出來把小蟲包住,過了幾千萬年變成化石,就是琥珀。', dm: 1.9 },
  '2D': { n: '毛氈苔', d: '葉子上的黏液會抓蟲,再慢慢消化', lv: 6, req: ['1B', '1C'], reqMode: 'any', air: true, tags: ['plant', 'poison'], fx: { toxic: 3, root: 0.6 }, k: '毛氈苔是食蟲植物,葉子上的小水珠其實很黏,小蟲停上去就飛不走了。', dm: 1.25 },
  '2E': { n: '高空黏膠帶', d: '掛起來的黏膠帶,會飛的蟲也黏得住', lv: 6, req: ['1C'], reqMode: 'any', air: true, vs: { fly: 1.8 }, fx: { slow: 35 }, dm: 1.25 },
  '3A': { n: '達爾文樹皮蜘蛛', d: '世界上最強的蜘蛛絲,橫跨整條路', lv: 9, req: ['2A'], reqMode: 'any', rg: 1.3, fan: 3, pType: 'snare', fx: { root: 1.2, breakP: 26 }, k: '達爾文樹皮蜘蛛住在馬達加斯加,牠的絲是已知最強韌的,網子可以橫跨一條河。', dm: 0.8 },
  '3B': { n: '盤絲洞', d: '整片都是蜘蛛絲,全部拉在一起', lv: 9, req: ['2B'], reqMode: 'any', aoe: 75, fx: { stop: 1, gather: 45 }, dm: 1.4 },
  '3C': { n: '千年琥珀時光牢', d: '被樹脂包住,像停在時間裡', lv: 9, req: ['2B', '2C'], reqMode: 'any', zone: ['glue', 80, 6], tags: ['plant', 'earth'], fx: { ice: 1, vuln: 18 }, dm: 1.25 },
  '3D': { n: '巨型豬籠草', d: '滑滑的瓶子,掉進去就出不來', lv: 9, req: ['2D'], reqMode: 'any', air: true, tags: ['plant', 'poison'], fx: { exec: 18, acidP: 28, toxic: 4 }, k: '豬籠草的瓶口很滑,小蟲掉進去,會被裡面的消化液慢慢分解。', dm: 1.35 },
  '3E': { n: '蠶絲光纖網', d: '亮亮的絲又輕又韌,飛的爬的都網住', lv: 9, req: ['2D', '2E'], reqMode: 'any', air: true, tags: ['plant', 'light'], aoe: 65, vs: { fly: 1.6 }, fx: { root: 0.9, breakM: 26 }, tech: 'evo.eco', k: '一個蠶繭是一條長長的絲繞成的,拉直可以有一公里長。', dm: 1.15 },
  'X1': { n: '蜘蛛絲電網', d: '絲會導電,黏住又電到', lv: 9, fus: 1, field: [['sticky', '2A'], ['sticky', '2C'], ['elec', '2C']], req: ['2A', '2C'], reqMode: 'any', aoe: 70, tags: ['plant', 'elec'], mType: 'volt', sh: [0.4, 0.6, 0], fx: { stop: 1, zSpark: 3, shockM: 28 }, tech: 'fuse.eco', cm: 1.35, replace: 1, k: '科學家發現,昆蟲飛的時候身上會帶電,蜘蛛網會被吸過去一點點,更容易抓到牠。', dm: 1.75 }
};
GD.SPEC.light = {
  '1A': { n: '探照燈', d: '光照得更遠', lv: 3, req: [], rg: 1.3, dm: 1.2, cm: 0.95 },
  '1B': { n: '彩色燈泡串', d: '一次吸引一大片', lv: 3, req: [], aoe: 50, dm: 0.95 },
  '1C': { n: '放大鏡聚光', d: '把陽光聚在一起,會變熱', lv: 3, req: [], el2: 'heat', tags: ['light', 'fire'], mType: 'thermal', dm: 1.5, cm: 1.2 },
  '2A': { n: '強光閃爍器', d: '太亮了,看不清楚往回走', lv: 6, req: ['1A'], reqMode: 'any', fx: { blind: 1, breakM: 16 }, dm: 1.35, cm: 1.05 },
  '2B': { n: '紫外線誘蟲燈', d: '很多昆蟲看得到紫外線,被吸得更久', lv: 6, req: ['1A', '1B'], reqMode: 'any', dur: 1.8, vs: { insect: 1.25 }, k: '很多昆蟲看得到人看不見的紫外線,花瓣上有些紫外線的花紋,就是在告訴牠們花蜜在哪裡。', dm: 1.25, cm: 0.85 },
  '2C': { n: '黃光果園燈', d: '晚上點黃燈,蛾就不敢來吃水果', lv: 6, req: ['1B'], reqMode: 'any', aoe: 55, fx: { spook: 2.6, slow: 26 }, k: '有些蛾看到黃光會以為是白天,停下來不動,所以果園晚上會點黃色的燈。', dm: 1.25 },
  '2D': { n: '稜鏡分光塔', d: '白光變彩虹,一次照好幾隻', lv: 6, req: ['1B', '1C'], reqMode: 'any', tg: 3, fx: { breakM: 7 }, k: '白光其實是很多顏色混在一起。通過三角形的稜鏡,就會分成紅橙黃綠藍靛紫。', dm: 0.55, cm: 0.9 },
  '2E': { n: '聚光雷射筆', d: '一條細細的光,一直照同一隻', lv: 6, req: ['1C'], reqMode: 'any', sh: [0, 0.75, 0.25], fx: { ramp: 4 }, pierce: 2, dm: 0.7, cm: 1.05 },
  '3A': { n: '菲涅耳燈塔', d: '海邊的大燈塔,轉一圈照到全部', lv: 9, req: ['2A'], reqMode: 'any', rg: 1.4, fx: { blind: 1, nova: 110 }, k: '燈塔用一圈圈的菲涅耳透鏡把光集中,讓很遠的船也看得到。', dm: 0.85 },
  '3B': { n: '極光舞台', d: '極光在天上飄,害蟲看呆了', lv: 9, req: ['2B'], reqMode: 'any', aoe: 75, tags: ['light', 'mag'], dur: 1.6, fx: { dazed: 1.2, breakM: 26 }, k: '太陽吹來的帶電小顆粒,被地球的磁場帶到南北極,撞到空氣發光,就是極光。', dm: 0.7, cm: 0.9 },
  '3C': { n: '螢火蟲森林', d: '幾千隻螢火蟲一起閃,地上長出螢光苔', lv: 9, req: ['2B', '2C'], reqMode: 'any', aoe: 70, tags: ['light', 'plant'], dur: 1.6, fx: { slow: 35, haste: 12 }, k: '很多螢火蟲用一閃一閃的光找另一半。每年四、五月,台灣很多山上都看得到。', dm: 0.8, cm: 1.05 },
  '3D': { n: '雙彩虹光牆', d: '兩道彩虹,一次照滿一整群', lv: 9, req: ['2D'], reqMode: 'any', tg: 5, fx: { breakM: 30, vuln: 15 }, k: '雨後太陽在背後,前面的水滴會把光折射、反射,就看得到彩虹。第二道彩虹的顏色順序是反過來的。', dm: 0.8 },
  '3E': { n: '國家級雷射光束', d: '光集中到一點,任何防禦都擋不住', lv: 9, req: ['2D', '2E'], reqMode: 'any', sh: [0, 0.6, 0.4], pierce: 4, fx: { ramp: 9, pure: 11 }, tech: 'evo.eco', k: '雷射的光全部朝同一個方向走,幾乎不會散開,可以用來量月球離地球有多遠。', dm: 0.75 },
  'X1': { n: '伽瑪射線天文臺', d: '宇宙裡最亮的光,一下子照過來', lv: 9, fus: 1, field: [['light', '2A'], ['light', '2E'], ['monitor', '2B']], req: ['2A', '2E'], reqMode: 'any', rg: 1.4, sh: [0, 0.55, 0.45], tags: ['light', 'holy', 'mag'], fx: { crit: 3, vuln: 25 }, tech: 'fuse.eco', cm: 1.35, replace: 1, k: '很大的星星死掉時,有時會放出一道伽瑪射線,幾秒鐘的能量比太陽一輩子還多。', dm: 1.65 }
};
GD.SPEC.habitat = {
  '1A': { n: '蜜源植物', d: '花蜜餵飽小天敵,範圍變大', lv: 3, req: [], rg: 1.25, fx: { nectar: 1 }, k: '很多寄生蜂長大以後要吃花蜜才有力氣,所以在田邊種容易吸到花蜜的花,可以幫助寄生蜂。', cm: 1.3 },
  '1B': { n: '昆蟲旅館', d: '小天敵養得更快', lv: 3, req: [], fx: { hotel: 1 }, k: '昆蟲旅館是用空心的竹子、蘆葦或鑽了洞的木頭做成的,給獨居的蜂住進去產卵。' },
  '1C': { n: '生態草溝', d: '溝裡長滿草,害蟲走過會被纏住', lv: 3, req: [], fx: { root: 0.8 } },
  '2A': { n: '多種花園', d: '花的種類多,天敵塔更有力', lv: 6, req: ['1A'], reqMode: 'any', buff: { am: 0.18, dm: 0.2, to: 'natural' }, fx: { nectar: 1 } },
  '2B': { n: '鳥巢箱', d: '鳥飛來啄一片昆蟲', lv: 6, req: ['1A', '1B'], reqMode: 'any', fx: { bird: 1, homeUp: 0.1 }, k: '在果園掛巢箱,讓吃蟲的鳥來住。荷蘭的研究發現,有大山雀在果園裡養小鳥的地方,蘋果被毛毛蟲咬的情形少了一半。' },
  '2C': { n: '寄生蜂卵片', d: '走過的害蟲沒力氣', lv: 6, req: ['1B'], reqMode: 'any', fx: { egg: 1, hotel: 1 }, k: '把裝著蜂卵的卵片釘在葉子背面,小蜂出來後去找害蟲的卵產卵,害蟲的卵就孵不出來。' },
  '2D': { n: '青蛙池塘', d: '青蛙舌頭一伸,把小蟲捲走', lv: 6, req: ['1B', '1C'], reqMode: 'any', fx: { exec: 14, wet: 2 } },
  '2E': { n: '蚯蚓堆肥場', d: '土變得又鬆又肥,塔也長得好', lv: 6, req: ['1C'], reqMode: 'any', fx: { healT: 14, slow: 28 }, k: '蚯蚓吃落葉和土,大便就是很好的肥料,還會把土挖得鬆鬆的,讓植物的根好呼吸。' },
  '3A': { n: '國家級蝴蝶谷', d: '滿山的蝴蝶,看到就有精神', lv: 9, req: ['2A'], reqMode: 'any', buff: { am: 0.25, dm: 0.3, to: 'natural' }, fx: { nectar: 1, rally: 35 }, k: '高雄美濃有一個黃蝶翠谷,以前夏天會有好幾十萬隻黃蝶一起飛。' },
  '3B': { n: '候鳥濕地保護區', d: '候鳥停下來休息,順便吃蟲', lv: 9, req: ['2B'], reqMode: 'any', tags: ['plant', 'water'], fx: { bird: 1, wet: 4, homeUp: 0.4 }, k: '每年秋天,好多候鳥從北方飛到台灣過冬,黑面琵鷺最喜歡台南的濕地。' },
  '3C': { n: '雲霧原始森林', d: '藤蔓和霧氣,害蟲走不出來', lv: 9, req: ['2B', '2C'], reqMode: 'any', fx: { egg: 1, root: 0.4, dazed: 0.4 }, k: '台灣山上有很多霧,樹葉把霧變成水滴,一滴一滴掉下來,連不下雨的時候也濕濕的。' },
  '3D': { n: '紅樹林海岸', d: '根抓住泥巴,擋住海浪和害蟲', lv: 9, req: ['2D'], reqMode: 'any', tags: ['plant', 'earth'], fx: { exec: 18, root: 1, healT: 16 }, k: '紅樹林的根露在外面呼吸,抓住泥巴、擋住海浪,小魚小蟹也躲在裡面長大。' },
  '3E': { n: '菌根地下網路', d: '樹和樹用菌絲聊天、分享養分', lv: 9, req: ['2D', '2E'], reqMode: 'any', fx: { healT: 10, power: 6, haste: 5 }, tech: 'evo.eco', k: '很多樹的根和真菌長在一起,真菌幫樹找水和養分,樹給真菌糖,還能把養分傳給別棵樹。' },
  'X1': { n: '飛天蜂鳥花塔', d: '會飛的授粉小隊,全部一起幫忙', lv: 9, fus: 1, field: [['habitat', '2A'], ['habitat', '2E'], ['herb', '2B']], req: ['2A', '2E'], reqMode: 'any', tags: ['plant', 'holy', 'wind'], buff: { am: 0.3, dm: 0.25, to: 'natural' }, fx: { nectar: 1, hotel: 1, haste: 22 }, tech: 'fuse.eco', cm: 1.35, replace: 1, k: '蜂鳥一秒可以拍翅膀幾十下,能停在空中吸花蜜,還會倒退飛。' }
};
GD.SPEC.thorn = {
  '1A': { n: '玫瑰刺籬', d: '尖尖的刺,一次穿過兩隻', lv: 3, req: [], pierce: 2, dm: 0.75 },
  '1B': { n: '含羞草', d: '一碰就合起來,夾住害蟲的腳', lv: 3, req: [], fx: { root: 0.8 }, k: '含羞草被碰到時,葉子底下的水分跑走,就軟軟的合起來了,過一會兒又會打開。', dm: 1.2, cm: 1.05 },
  '1C': { n: '咬人貓', d: '葉子上有小毛針,碰到又麻又痛', lv: 3, req: [], tags: ['plant', 'poison'], mType: 'bio', sh: [0.6, 0.4, 0], fx: { toxic: 1 }, k: '咬人貓是台灣山上的植物,葉子有很多小毛針,碰到會又痛又癢,爬山時不要摸。', dm: 1.25 },
  '2A': { n: '仙人掌針砲', d: '細細的針,打穿外殼', lv: 6, req: ['1A'], reqMode: 'any', tg: 2, pierce: 2, fx: { breakP: 16 }, dm: 0.95 },
  '2B': { n: '捕蠅草', d: '兩片葉子「啪」一聲夾住', lv: 6, req: ['1A', '1B'], reqMode: 'any', fx: { root: 1, crit: 4 }, k: '捕蠅草的葉子裡有感覺毛,短時間內被碰到兩次才會合起來,這樣才不會被雨滴騙到。', dm: 0.9, cm: 0.85 },
  '2C': { n: '噴瓜', d: '熟了會爆開,把種子噴出去', lv: 6, req: ['1B'], reqMode: 'any', aoe: 50, pType: 'impact', fx: { shove: 16 }, k: '噴瓜成熟時裡面壓力很大,掉下來的一刻,種子會像水槍一樣噴出好幾公尺。', dm: 0.95, cm: 1.4 },
  '2D': { n: '蓖麻毒刺', d: '種子有毒,碰到慢慢沒力氣', lv: 6, req: ['1B', '1C'], reqMode: 'any', tags: ['plant', 'poison'], mType: 'bio', sh: [0.5, 0.5, 0], fx: { toxic: 3, breakM: 16 }, dm: 1.2 },
  '2E': { n: '絞殺榕', d: '從樹上往下長,把東西緊緊包住', lv: 6, req: ['1C'], reqMode: 'any', pType: 'snare', fx: { root: 1, ramp: 10 }, k: '有些榕樹的種子在別的樹上發芽,根往下長,最後把原來的樹整個包起來。', dm: 0.95 },
  '3A': { n: '龍舌蘭巨槍', d: '十幾年才長一次的大花莖,像長槍', lv: 9, req: ['2A'], reqMode: 'any', pierce: 4, pType: 'pierce', sh: [0.75, 0, 0.25], fx: { breakP: 28, crit: 5 }, k: '龍舌蘭要長十幾年才開一次花,花莖可以長到好幾公尺高,開完花就死掉了。', dm: 0.9 },
  '3B': { n: '食人花傳說', d: '巨大的捕蠅草,一口吃掉', lv: 9, req: ['2B'], reqMode: 'any', fx: { exec: 22, root: 1.4 }, k: '遊戲設定:世界上沒有會吃人的花。最大的花是大王花,直徑可以到一公尺,聞起來像臭掉的肉。', dm: 1.35 },
  '3C': { n: '爆裂木棉林', d: '果實爆開,棉絮和種子滿天飛', lv: 9, req: ['2B', '2C'], reqMode: 'any', aoe: 70, pType: 'impact', tags: ['plant', 'wind'], fx: { burst: 1, shove: 19 }, k: '木棉的果實裂開,白白的棉絮會帶著種子飄走。沙盒樹的果實會猛烈爆開,把種子彈得很遠。', dm: 0.75 },
  '3D': { n: '見血封喉樹', d: '傳說中最毒的樹,碰到就沒力', lv: 9, req: ['2D'], reqMode: 'any', tags: ['plant', 'poison'], mType: 'bio', sh: [0.35, 0.65, 0], aoe: 55, fx: { toxic: 3, acidP: 15, zSwamp: 1.7 }, k: '見血封喉樹的樹汁很毒,以前的人把它塗在箭上打獵。野外的樹汁不要亂碰。', dm: 0.7 },
  '3E': { n: '世界樹根系', d: '巨大的樹根從地下冒出來', lv: 9, req: ['2D', '2E'], reqMode: 'any', aoe: 65, pType: 'snare', tags: ['plant', 'earth'], fx: { zVine: 1.6, root: 0.6, healT: 5 }, tech: 'evo.eco', k: '美國有一片叫「潘多」的白楊樹林,四萬多棵樹其實共用同一套根,是同一個生命。', dm: 0.7 },
  'X1': { n: '太陽能光合巨炮', d: '用陽光長大,再把陽光打出去', lv: 9, fus: 1, field: [['thorn', '2A'], ['thorn', '2E'], ['light', '2D']], req: ['2A', '2E'], reqMode: 'any', pierce: 4, tags: ['plant', 'light'], mType: 'radiant', sh: [0.4, 0.4, 0.2], fx: { ramp: 16, zVine: 4 }, tech: 'fuse.eco', cm: 1.35, replace: 1, k: '植物用葉子裡的葉綠素抓住陽光,把水和二氧化碳變成糖和氧氣,叫做光合作用。', dm: 0.7 }
};
GD.SPEC.bat = {
  '1A': { n: '摺翅蝠', d: '飛得快,專抓飛的蟲', lv: 3, req: [], rt: 0.85, vs: { fly: 1.25 }, k: '一隻小蝙蝠一個晚上可以吃掉好幾百隻小蟲,是農夫的好朋友。', dm: 0.95, cm: 0.9 },
  '1B': { n: '回聲定位', d: '叫聲碰到東西彈回來,找出弱點', lv: 3, req: [], fx: { vuln: 12 }, k: '蝙蝠發出人聽不到的超音波,聽回音就知道蟲在哪裡,在很黑的地方也能靠回音避開東西。', dm: 1.1, cm: 1.05 },
  '1C': { n: '果蝠種子隊', d: '吃水果、到處撒種子,種子發芽纏住腳', lv: 3, req: [], tags: ['sonic', 'plant'], fx: { root: 0.7 }, dm: 1.2, cm: 1.15 },
  '2A': { n: '俯衝編隊', d: '一次衝向好幾隻', lv: 6, req: ['1A'], reqMode: 'any', tg: 3, vs: { fly: 1.2 }, dm: 0.7, cm: 1.45 },
  '2B': { n: '超音波切割', d: '很尖的聲音,像刀子一樣', lv: 6, req: ['1A', '1B'], reqMode: 'any', mType: 'sonic', sh: [0.2, 0.55, 0.25], pierce: 2, fx: { breakM: 14 }, dm: 0.7, cm: 1.1 },
  '2C': { n: '都卜勒追蹤', d: '聽聲音的高低,知道牠跑多快', lv: 6, req: ['1B'], reqMode: 'any', fx: { vuln: 18, aimBig: 1, vsBig: 30 }, k: '救護車開過來時聲音比較高,開走時變低,叫做都卜勒效應。', dm: 1.2, cm: 1.15 },
  '2D': { n: '蝠糞肥料堆', d: '蝙蝠的大便是超棒的肥料', lv: 6, req: ['1B', '1C'], reqMode: 'any', tags: ['sonic', 'poison'], aoe: 50, fx: { toxic: 1, healT: 5 }, dm: 0.7 },
  '2E': { n: '蛾的干擾音', d: '學燈蛾發出怪聲,害蟲搞不清方向', lv: 6, req: ['1C'], reqMode: 'any', mType: 'mind', fx: { dazed: 1.2, slow: 25 }, k: '有些燈蛾會發出喀喀聲,干擾蝙蝠的回音,讓蝙蝠抓不到牠。', dm: 0.95, cm: 0.85 },
  '3A': { n: '百萬蝙蝠洞', d: '傍晚一起飛出去,像黑煙一樣', lv: 9, req: ['2A'], reqMode: 'any', tg: 6, tags: ['sonic', 'dark'], fx: { exec: 5 }, k: '美國德州有個山洞住了一千多萬隻蝙蝠,傍晚飛出去時,連氣象雷達都看得到。', dm: 0.7 },
  '3B': { n: '聲波手術刀', d: '聲音集中到一點,切得又準又深', lv: 9, req: ['2B'], reqMode: 'any', sh: [0, 0.6, 0.4], pierce: 3, mType: 'sonic', fx: { pure: 20, breakM: 28 }, k: '醫生可以把超音波集中到身體裡一個小點,不用開刀就能治療。', dm: 0.95 },
  '3C': { n: '合成孔徑聲納', d: '把很多回音合起來,看得一清二楚', lv: 9, req: ['2B', '2C'], reqMode: 'any', rg: 1.3, fx: { vuln: 28, aimBig: 1, share: 1 }, k: '船用聲納把聲音打到海底,聽回音就能畫出海底的地圖。', dm: 0.95 },
  '3D': { n: '果蝠空中森林', d: '撒下的種子長成一整片林子', lv: 9, req: ['2D'], reqMode: 'any', aoe: 65, tags: ['sonic', 'plant'], fx: { zVine: 4, healT: 14, toxic: 4 } },
  '3E': { n: '幽靈音域迷宮', d: '到處都是回音,永遠找不到路', lv: 9, req: ['2D', '2E'], reqMode: 'any', mType: 'mind', tags: ['sonic', 'psy'], aoe: 60, fx: { dazed: 1.6, gather: 40, breakM: 24 }, tech: 'evo.eco', k: '在山谷裡大叫,聲音碰到山壁彈回來,過一下子又聽到自己的聲音,就是回音。', dm: 0.85 },
  'X1': { n: '次聲波雷雲', d: '人聽不到的低音加上雷雲,又震又電', lv: 9, fus: 1, field: [['bat', '2B'], ['bat', '2E'], ['elec', '2B']], req: ['2B', '2E'], reqMode: 'any', aoe: 75, tags: ['sonic', 'elec'], mType: 'sonic', fx: { nova: 150, shockM: 32, quake: 0.9 }, tech: 'fuse.eco', cm: 1.35, replace: 1, k: '打雷和地震會發出人聽不到的低音,叫做次聲波。大象用它和很遠的同伴說話。', dm: 0.75 }
};
GD.SPEC.herb = {
  '1A': { n: '金盞花圃', d: '橘黃色的小花,幫英雄補力氣', lv: 3, req: [], fx: { healH: 3 }, dm: 1.8 },
  '1B': { n: '薄荷香茅園', d: '涼涼的味道,害蟲聞了頭昏', lv: 3, req: [], aoe: 45, fx: { slow: 38 }, k: '香茅的味道人覺得很香,蚊子卻不喜歡,所以常常用來做防蚊液。', dm: 1.15, cm: 1.25 },
  '1C': { n: '蘆薈修復田', d: '黏黏的蘆薈,幫塔補好、恢復', lv: 3, req: [], fx: { healT: 12 }, dm: 1.95 },
  '2A': { n: '光合聖泉', d: '陽光和水,英雄回得更快', lv: 6, req: ['1A'], reqMode: 'any', fx: { healH: 5, wet: 2 }, dm: 1.3 },
  '2B': { n: '養蜂花園', d: '蜜蜂忙著採蜜,塔也跟著勤勞', lv: 6, req: ['1A', '1B'], reqMode: 'any', fx: { haste: 12, healH: 3 }, k: '蜜蜂會跳「8 字舞」告訴同伴花在哪裡、有多遠。', dm: 1.1, cm: 0.95 },
  '2C': { n: '艾草薰香爐', d: '艾草的煙,害蟲不敢靠近', lv: 6, req: ['1B'], reqMode: 'any', aoe: 55, tags: ['holy', 'fire'], fx: { spook: 1.5, back: 13 }, dm: 1.3, cm: 0.95 },
  '2D': { n: '解毒甘草方', d: '清掉不好的東西,魔防變弱', lv: 6, req: ['1B', '1C'], reqMode: 'any', mType: 'radiant', fx: { breakM: 22, healT: 14 }, dm: 1.25 },
  '2E': { n: '樹液繃帶站', d: '黏黏的樹液包住塔和害蟲', lv: 6, req: ['1C'], reqMode: 'any', tags: ['holy', 'plant'], fx: { healT: 18, root: 0.8 }, dm: 1.3 },
  '3A': { n: '生命之泉', d: '整個範圍慢慢補,家也會好', lv: 9, req: ['2A'], reqMode: 'any', fx: { healH: 7, homeUp: 0.4, wet: 3 }, dm: 1.4 },
  '3B': { n: '蜂王乳工坊', d: '最有營養的蜂王乳,全部都更有力', lv: 9, req: ['2B'], reqMode: 'any', fx: { haste: 16, power: 14, healH: 4 }, k: '蜂王和工蜂小時候是一樣的。一直吃蜂王乳的那一隻,才會長成蜂王。', dm: 1.45 },
  '3C': { n: '端午百草陣', d: '艾草、菖蒲一起上,害蟲退後', lv: 9, req: ['2B', '2C'], reqMode: 'any', aoe: 75, tags: ['holy', 'fire'], fx: { back: 40, spook: 3, breakM: 22 }, k: '端午節大約是蚊蟲變多的時候,所以人們會掛艾草、菖蒲,用香味趕走蚊蟲。', dm: 0.8 },
  '3D': { n: '青黴素培養塔', d: '從黴菌裡找到的藥,救了好多人', lv: 9, req: ['2D'], reqMode: 'any', tags: ['holy', 'poison'], mType: 'radiant', sh: [0, 0.75, 0.25], fx: { breakM: 34, healT: 22, vuln: 16 }, k: '弗萊明發現黴菌旁邊的細菌都不見了,因此發現青黴素,後來救了非常多人的命。', dm: 1.15 },
  '3E': { n: '千年神木之心', d: '老神木的力量,保護所有的塔', lv: 9, req: ['2D', '2E'], reqMode: 'any', tags: ['holy', 'plant', 'earth'], fx: { healT: 26, root: 1.2, power: 14 }, tech: 'evo.eco', k: '阿里山、拉拉山有很多上千年的神木,大多是紅檜和扁柏。', dm: 1.2 },
  'X1': { n: '世界種子方舟', d: '把全世界的種子藏起來,永遠有希望', lv: 9, fus: 1, field: [['herb', '2A'], ['herb', '2E'], ['cold', '2A']], req: ['2A', '2E'], reqMode: 'any', tags: ['holy', 'plant', 'ice'], fx: { healH: 7, healT: 24, haste: 14, homeUp: 0.4 }, tech: 'fuse.eco', cm: 1.35, replace: 1, k: '挪威的北極島上有一座種子庫,在冰凍的山裡放了一百多萬份種子,怕有一天作物消失。', dm: 3 }
};
GD.SPEC.dark = {
  '1A': { n: '黑霧', d: '一片黑霧,一次讓好幾隻迷路', lv: 3, req: [], aoe: 45, dm: 1.25 },
  '1B': { n: '遮陽網', d: '遮住陽光,壞植物長不好', lv: 3, req: [], vs: { plant: 2 }, dur: 1.4, fx: { breakM: 7 }, dm: 1.2 },
  '1C': { n: '影子戲偶', d: '影子突然動起來,嚇一大跳', lv: 3, req: [], tags: ['dark', 'psy'], fx: { spook: 3 }, k: '皮影戲是把皮做的人偶放在燈和白布中間,觀眾看到的是影子在演戲。', dm: 1.8 },
  '2A': { n: '夜幕', d: '整片變暗,迷路更久', lv: 6, req: ['1A'], reqMode: 'any', aoe: 60, dur: 1.4, dm: 1.1 },
  '2B': { n: '黑布溫室', d: '蓋住光,草長不出來,走也走不快', lv: 6, req: ['1A', '1B'], reqMode: 'any', aoe: 50, vs: { plant: 2.2 }, fx: { slow: 28 }, dm: 0.75, cm: 0.9 },
  '2C': { n: '新月結界', d: '沒有月光的晚上,力量變大', lv: 6, req: ['1B'], reqMode: 'any', dur: 1.4, rg: 1.15, fx: { breakM: 22 }, k: '新月的時候,月亮亮的那一面背對我們,所以晚上看不到月亮,星星反而最清楚。', dm: 1.6 },
  '2D': { n: '影子分身', d: '一次出現兩個影子', lv: 6, req: ['1B', '1C'], reqMode: 'any', tg: 2, tags: ['dark', 'psy'], fx: { spook: 3 }, dm: 0.9 },
  '2E': { n: '夜行者匕首', d: '從暗處打一下,特別痛', lv: 6, req: ['1C'], reqMode: 'any', pType: 'pierce', sh: [0.5, 0.5, 0], fx: { crit: 4 }, dm: 1.25 },
  '3A': { n: '日全食天幕', d: '白天突然變黑,全部都迷路', lv: 9, req: ['2A'], reqMode: 'any', aoe: 85, dur: 1.5, fx: { nova: 120, dazed: 1 }, k: '月球剛好走到太陽和地球中間,把太陽完全遮住,就是日全食,白天會暗得像晚上。', dm: 0.85 },
  '3B': { n: '深海無光帶', d: '好黑好深的海底,水壓超大', lv: 9, req: ['2B'], reqMode: 'any', aoe: 60, tags: ['dark', 'water'], fx: { slow: 47, wet: 3, breakP: 23 }, k: '海面下一千公尺以後完全沒有陽光,很多魚自己會發光。', dm: 1.25, cm: 0.95 },
  '3C': { n: '暗物質觀測井', d: '看不見、卻佔了宇宙大部分的東西', lv: 9, req: ['2B', '2C'], reqMode: 'any', mType: 'mind', sh: [0, 0.65, 0.35], tags: ['dark', 'mag'], fx: { breakM: 34, gather: 40 }, k: '科學家發現宇宙裡有很多看不見的東西在拉星星,叫做暗物質,到現在還不知道它是什麼。', dm: 1.2 },
  '3D': { n: '百鬼夜行畫卷', d: '一整排影子走過去,嚇到往回跑', lv: 9, req: ['2D'], reqMode: 'any', tg: 4, tags: ['dark', 'psy'], fx: { spook: 4, back: 36 }, k: '「百鬼夜行」是日本的老故事,說到了晚上,會有一整排妖怪在街上走。', dm: 0.85 },
  '3E': { n: '忍者影武陣', d: '看不見的攻擊,每第 3 下最痛', lv: 9, req: ['2D', '2E'], reqMode: 'any', pType: 'pierce', sh: [0.45, 0.35, 0.2], fx: { crit: 3, vsBig: 40 }, tech: 'evo.magic', dm: 1.1 },
  'X1': { n: '事件視界', d: '黑洞的邊緣,連光都逃不出來', lv: 9, fus: 1, field: [['dark', '2A'], ['dark', '2C'], ['grav', '2A']], req: ['2A', '2C'], reqMode: 'any', aoe: 75, tags: ['dark', 'mag'], sh: [0, 0.6, 0.4], fx: { gather: 60, vuln: 25, breakM: 36 }, tech: 'fuse.magic', cm: 1.35, replace: 1, k: '黑洞外面有一條看不見的線叫「事件視界」,過了那條線,連光都跑不出來。', dm: 1.1 }
};
GD.SPEC.poison = {
  '1A': { n: '濃霧瓶', d: '毒霧更大、更久', lv: 3, req: [], zone: ['poison', 60, 4], dm: 1.2 },
  '1B': { n: '辣椒噴霧', d: '又嗆又辣,眼睛張不開', lv: 3, req: [], mType: 'bio', tags: ['poison', 'fire'], fx: { slow: 26 }, dm: 2.5 },
  '1C': { n: '毒刺', d: '只打一隻,不會傷到益蟲', lv: 3, req: [], aoe: 0, pType: 'pierce', sh: [0.4, 0.6, 0], fx: { safe: 1 }, dm: 3.6, cm: 0.75 },
  '2A': { n: '毒雲', d: '毒霧變成一大片雲', lv: 6, req: ['1A'], reqMode: 'any', zone: ['poison', 75, 5], fx: { slow: 18 }, dm: 2.6 },
  '2B': { n: '沾毒花粉', d: '中毒的害蟲把毒傳給旁邊', lv: 6, req: ['1A', '1B'], reqMode: 'any', fx: { carry: 1, toxic: 3 }, dm: 1.35 },
  '2C': { n: '醋酸噴槍', d: '酸酸的,慢慢溶掉硬殼', lv: 6, req: ['1B'], reqMode: 'any', aoe: 50, fx: { acidP: 26 }, k: '蛋殼泡在醋裡會冒泡泡、慢慢變軟,因為醋會把蛋殼裡的碳酸鈣溶掉。蝸牛殼也是碳酸鈣。', dm: 1.45 },
  '2D': { n: '雙管毒刺', d: '一次射兩根毒刺', lv: 6, req: ['1B', '1C'], reqMode: 'any', tg: 2, pType: 'pierce', fx: { safe: 1, breakP: 16 }, dm: 1.15 },
  '2E': { n: '迷幻蘑菇環', d: '菇菇噴出孢子,害蟲轉來轉去', lv: 6, req: ['1C'], reqMode: 'any', mType: 'mind', tags: ['poison', 'psy'], fx: { dazed: 1, safe: 1 }, k: '下雨後草地上有時會長出一圈菇,叫做「仙女環」。野外的菇不要摘,有些有毒,很難分辨。', dm: 2.2 },
  '3A': { n: '硫磺溫泉谷', d: '冒著煙的硫磺味,整片都是毒霧', lv: 9, req: ['2A'], reqMode: 'any', zone: ['poison', 90, 6], tags: ['poison', 'fire'], fx: { burnP: 22, slow: 28 }, k: '陽明山的小油坑會冒出硫磺味的熱氣,黃黃的是硫磺結晶,氣體有毒,不能太靠近。', dm: 1.7 },
  '3B': { n: '殭屍螞蟻菌', d: '真菌控制螞蟻,傳染整群', lv: 9, req: ['2B'], reqMode: 'any', tags: ['poison', 'plant'], fx: { carry: 1, dazed: 1.2, toxic: 5 }, k: '有一種真菌會讓螞蟻爬到葉子上咬住不動,再從螞蟻身上長出來,把孢子撒下去。', dm: 1.85 },
  '3C': { n: '王水蒸餾塔', d: '連黃金都能溶掉的酸', lv: 9, req: ['2B', '2C'], reqMode: 'any', aoe: 65, sh: [0, 0.7, 0.3], fx: { acidP: 42, zSwamp: 4 }, k: '濃硝酸和濃鹽酸混在一起叫王水,連黃金都能溶掉。它腐蝕性很強,要在實驗室的排氣櫃裡小心使用,不可以自己亂碰。', dm: 0.8 },
  '3D': { n: '箭毒蛙祭壇', d: '小小的蛙,最強的毒', lv: 9, req: ['2D'], reqMode: 'any', tg: 3, pType: 'pierce', sh: [0.4, 0.4, 0.2], fx: { safe: 1, numb: 1.2, breakP: 24 }, k: '箭毒蛙的毒是從吃的螞蟻、蟎這些小蟲來的,在動物園換了食物養大,就沒有毒了。' },
  '3E': { n: '月光菇森林', d: '會發光的菇,看了就想睡', lv: 9, req: ['2D', '2E'], reqMode: 'any', aoe: 65, tags: ['poison', 'light', 'psy'], fx: { dazed: 1.4, vuln: 18, safe: 1 }, tech: 'evo.magic', k: '台灣山上也有會發光的菇,晚上會發出淡淡的綠光。', dm: 0.75 },
  'X1': { n: '萬能溶劑賢者之石', d: '煉金術士找了一輩子的石頭', lv: 9, fus: 1, field: [['poison', '2C'], ['poison', '2E'], ['herb', '2D']], req: ['2C', '2E'], reqMode: 'any', sh: [0, 0.5, 0.5], tags: ['poison', 'fire', 'holy'], fx: { acidP: 44, pure: 30, bounty: 4 }, tech: 'fuse.magic', cm: 1.35, replace: 1, k: '以前的煉金術士想把鉛變成黃金,沒有成功,可是他們做的實驗,慢慢變成了現在的化學。', dm: 3.6 }
};
GD.SPEC.music = {
  '1A': { n: '鼓號樂隊', d: '範圍裡的英雄打得更快', lv: 3, req: [], fx: { band: 1 } },
  '1B': { n: '安可', d: '跳完再多跳一小段', lv: 3, req: [], fx: { encore: 1 }, cm: 1.25 },
  '1C': { n: '電子合成器', d: '電子音樂讓害蟲魔防變弱', lv: 3, req: [], tags: ['sonic', 'elec'], fx: { breakM: 18 } },
  '2A': { n: '副歌', d: '每 10 秒,範圍裡的塔 2 秒打得快一倍', lv: 6, req: ['1A'], reqMode: 'any', fx: { chorus: 1 }, k: '副歌是一首歌裡會重複好幾次、最好記的那一段,很多歌的歌名就在副歌裡。', cm: 1.3 },
  '2B': { n: '螢光棒應援', d: '英雄被咬,少掉的力氣變少', lv: 6, req: ['1A', '1B'], reqMode: 'any', fx: { glow: 1, rally: 25 }, k: '螢光棒裡有一根小玻璃管,折一下玻璃管就破了,兩種液體混在一起發生化學反應,就會發光,不用電池。' },
  '2C': { n: '圓舞曲', d: '轉圈圈,跳完往回走一小段', lv: 6, req: ['1B'], reqMode: 'any', fx: { waltz: 1, slow: 20 }, cm: 1.35 },
  '2D': { n: '大合唱', d: '把害蟲拉到中間', lv: 6, req: ['1B', '1C'], reqMode: 'any', rg: 1.2, fx: { choir: 1 }, cm: 1.45 },
  '2E': { n: '電音派對', d: '閃電燈光,麻一下又一下', lv: 6, req: ['1C'], reqMode: 'any', tags: ['sonic', 'elec'], fx: { numb: 0.9, breakM: 16 } },
  '3A': { n: '交響樂團', d: '一百個人一起演奏,塔和英雄都更強', lv: 9, req: ['2A'], reqMode: 'any', fx: { chorus: 1, band: 1, power: 12 }, k: '交響樂團有弦樂、木管、銅管、打擊樂四大家族,開始前會跟著雙簧管的音調音。' },
  '3B': { n: '世界巡迴演唱會', d: '全場大合唱,大絕招充得超快', lv: 9, req: ['2B'], reqMode: 'any', fx: { glow: 1, rally: 45, haste: 12 } },
  '3C': { n: '天鵝湖', d: '優雅的芭蕾,跳著跳著就往回走', lv: 9, req: ['2B', '2C'], reqMode: 'any', fx: { waltz: 1, slow: 16, dazed: 0.4 }, k: '《天鵝湖》是俄國作曲家柴可夫斯基寫的芭蕾舞劇,芭蕾舞者要練很多年才能用腳尖站起來。' },
  '3D': { n: '萬人合唱第九號', d: '一萬個人一起唱,全部拉到中間', lv: 9, req: ['2D'], reqMode: 'any', rg: 1.25, fx: { choir: 1, vuln: 6 }, k: '貝多芬寫第九號交響曲時,耳朵已經聽不見了。日本每年年底都有很多人一起唱它。' },
  '3E': { n: '雷射音樂祭', d: '燈光加重低音,又麻又昏', lv: 9, req: ['2D', '2E'], reqMode: 'any', tags: ['sonic', 'light', 'elec'], fx: { numb: 0.6, breakM: 14, power: 6 }, tech: 'evo.magic' },
  'X1': { n: '宇宙弦樂團', d: '宇宙最小的東西可能是一條條振動的弦', lv: 9, fus: 1, field: [['music', '2A'], ['music', '2C'], ['grav', '2D']], req: ['2A', '2C'], reqMode: 'any', tags: ['sonic', 'psy', 'mag'], fx: { chorus: 1, waltz: 1, vuln: 25, rally: 40 }, tech: 'fuse.magic', cm: 1.35, replace: 1, k: '有些科學家猜想,所有東西的最裡面都是振動的小小的「弦」,叫做弦論,還沒有被證明。' }
};
GD.SPEC.sleep = {
  '1A': { n: '催眠霧', d: '一次讓一片害蟲睡著,時間短一點', lv: 3, req: [], aoe: 50, dur: 0.8, fx: { slow: 43 }, cm: 0.8 },
  '1B': { n: '嚇一跳', d: '被叫醒那一下,傷害加倍', lv: 3, req: [], fx: { startle: 1 } },
  '1C': { n: '夢境捕手', d: '把好夢留著,惡夢送給害蟲', lv: 3, req: [], fx: { breakM: 16, spook: 2 }, k: '捕夢網是北美洲原住民的傳統手工藝,掛在床邊,傳說會把惡夢擋住。' },
  '2A': { n: '夢遊亂撞', d: '一邊睡一邊撞旁邊的', lv: 6, req: ['1A'], reqMode: 'any', fx: { bump: 1, slow: 18 }, cm: 0.75 },
  '2B': { n: '打呵欠', d: '旁邊的看了也想睡', lv: 6, req: ['1A', '1B'], reqMode: 'any', fx: { yawn: 1 }, k: '看到別人打呵欠,自己也會想打。連狗看到主人打呵欠,有時也會跟著打。' },
  '2C': { n: '深眠', d: '第一次睡的時間加倍', lv: 6, req: ['1B'], reqMode: 'any', fx: { deep: 1 } },
  '2D': { n: '大驚嚇', d: '被叫醒時,旁邊的一起被推回去', lv: 6, req: ['1B', '1C'], reqMode: 'any', fx: { scare: 1, spook: 0.9, back: 7 } },
  '2E': { n: '惡夢製造機', d: '夢見可怕的東西,越睡越沒力氣', lv: 6, req: ['1C'], reqMode: 'any', tags: ['psy', 'dark'], fx: { toxic: 3, breakM: 20 } },
  '3A': { n: '夢遊大遊行', d: '整群睡著往回走', lv: 9, req: ['2A'], reqMode: 'any', aoe: 65, fx: { bump: 1, yawn: 1, slow: 67 } },
  '3B': { n: '冬眠洞穴', d: '像熊一樣睡過整個冬天', lv: 9, req: ['2B'], reqMode: 'any', tags: ['psy', 'ice'], fx: { deep: 1, chill: 1, breakP: 8 }, k: '有些動物冬天會冬眠,心跳和呼吸變得很慢,省下力氣等春天。' },
  '3C': { n: '時差調整中心', d: '白天晚上搞不清楚', lv: 9, req: ['2B', '2C'], reqMode: 'any', fx: { deep: 1, dazed: 0.5, vuln: 5 }, k: '坐飛機去很遠的國家,身體的時鐘還照原本的時間走,就會白天想睡、晚上睡不著。' },
  '3D': { n: '鬧鐘大爆炸', d: '鈴聲一響,全部嚇飛', lv: 9, req: ['2D'], reqMode: 'any', tags: ['psy', 'sonic'], fx: { scare: 1, startle: 1, shove: 55 } },
  '3E': { n: '清醒夢境塔', d: '在夢裡知道自己在做夢,想怎樣就怎樣', lv: 9, req: ['2D', '2E'], reqMode: 'any', tags: ['psy', 'dark'], fx: { breakM: 17, toxic: 2, vuln: 10 }, tech: 'evo.magic', k: '有些人做夢時知道自己在做夢,叫做清醒夢。' },
  'X1': { n: '睡美人玫瑰城堡', d: '睡著的城堡長滿玫瑰,誰都進不來', lv: 9, fus: 1, field: [['sleep', '2B'], ['sleep', '2C'], ['thorn', '2E']], req: ['2B', '2C'], reqMode: 'any', aoe: 60, tags: ['psy', 'plant'], fx: { deep: 1, zVine: 4, vuln: 25 }, tech: 'fuse.magic', cm: 1.35, replace: 1, k: '《睡美人》是歐洲的老童話:公主睡了一百年,城堡外面長滿了玫瑰和刺。' }
};
GD.SPEC.grav = {
  '1A': { n: '小黑洞', d: '重力區把害蟲往中間拉', lv: 3, req: [], zone: ['hole', 50, 3], dm: 1.35, cm: 0.95 },
  '1B': { n: '傳送門', d: '把走最遠的一隻傳回後面', lv: 3, req: [], tp: [1, 70], k: '遊戲設定:傳送門是科幻故事裡的想像,真的傳送門還沒有人做得出來。', dm: 1.6 },
  '1C': { n: '蘋果樹', d: '蘋果從樹上掉下來,咚', lv: 3, req: [], pType: 'impact', sh: [0.6, 0.4, 0], tags: ['mag', 'plant'], aoe: 45, fx: { breakP: 12 }, k: '傳說牛頓看到蘋果掉下來,開始想:為什麼東西都往下掉?後來就發現了萬有引力。', dm: 1.65 },
  '2A': { n: '黑洞', d: '更大、拉得更用力', lv: 6, req: ['1A'], reqMode: 'any', zone: ['bhole', 65, 4], k: '黑洞的重力大到連光都跑不出來,所以看不見。科學家是看黑洞旁邊的星星和氣體怎麼動,才知道它在那裡。', dm: 1.8 },
  '2B': { n: '重力壓縮', d: '被拉到中間的被壓住,停 1 秒', lv: 6, req: ['1A', '1B'], reqMode: 'any', zone: ['crush', 55, 3], fx: { breakP: 18 }, dm: 1.4 },
  '2C': { n: '傳送通道', d: '一次傳兩隻,傳得更遠', lv: 6, req: ['1B'], reqMode: 'any', tp: [2, 100], dm: 1.4 },
  '2D': { n: '迷路通道', d: '傳過去頭昏昏,往回走', lv: 6, req: ['1B', '1C'], reqMode: 'any', tp: [1, 90], fx: { maze: 1, dazed: 0.7 }, dm: 1.15 },
  '2E': { n: '比薩斜塔', d: '兩顆球一起掉下來,一起著地', lv: 6, req: ['1C'], reqMode: 'any', pType: 'impact', tg: 2, sh: [0.7, 0.3, 0], fx: { breakP: 22 }, k: '傳說伽利略在比薩斜塔上丟下一重一輕兩顆球,想證明它們會同時落地。', dm: 1.1, cm: 1.1 },
  '3A': { n: '銀河系中心', d: '超大的黑洞,什麼都拉過去', lv: 9, req: ['2A'], reqMode: 'any', zone: ['bhole', 85, 5], fx: { vuln: 18 }, k: '我們的銀河系中間有一個超大黑洞,重量是太陽的四百萬倍。', dm: 1.4 },
  '3B': { n: '白矮星壓縮機', d: '一小匙就有好幾公噸重', lv: 9, req: ['2B'], reqMode: 'any', zone: ['crush', 70, 4], sh: [0.4, 0.3, 0.3], fx: { breakP: 32 }, k: '太陽老了以後會縮成白矮星,一小匙白矮星的東西,就有好幾公噸重。', dm: 1.6 },
  '3C': { n: '蟲洞高速公路', d: '兩個地方用一條捷徑連起來', lv: 9, req: ['2B', '2C'], reqMode: 'any', tp: [3, 120], fx: { slow: 30 }, k: '遊戲設定:蟲洞是科學家算出來「可能有」的捷徑,到現在還沒有人看過。', dm: 1.15 },
  '3D': { n: '潮汐鎖定行星', d: '轉一圈剛好繞一圈,永遠看不到背面', lv: 9, req: ['2D'], reqMode: 'any', tp: [2, 110], fx: { maze: 1, dazed: 1.3, breakM: 24 }, k: '月球永遠用同一面對著地球,所以我們在地上看不到月球的背面。', dm: 1.45 },
  '3E': { n: '牛頓搖籃', d: '一顆撞一顆,力量一直傳下去', lv: 9, req: ['2D', '2E'], reqMode: 'any', pType: 'impact', sh: [0.75, 0, 0.25], tg: 3, pierce: 3, fx: { breakP: 30 }, tech: 'evo.magic', k: '牛頓擺的一顆球撞過來,力量一路傳,最後只有另一邊的那顆飛起來。', dm: 0.7 },
  'X1': { n: '引力波干涉儀', d: '兩個黑洞相撞,連空間都在抖', lv: 9, fus: 1, field: [['grav', '2B'], ['grav', '2E'], ['bat', '2C']], req: ['2B', '2E'], reqMode: 'any', aoe: 90, tags: ['mag', 'sonic'], sh: [0, 0.6, 0.4], fx: { nova: 180, quake: 1.2, vuln: 20 }, tech: 'fuse.magic', cm: 1.35, replace: 1, k: '2015 年科學家第一次偵測到引力波:十幾億年前兩個黑洞相撞,讓空間抖了一下。', dm: 1.55 }
};
GD.SPEC.blues = {
  '1A': { n: '慢板', d: '害蟲走得更慢', lv: 3, req: [], fx: { adagio: 1 }, k: '樂譜上常用義大利文寫速度:Adagio(慢板)是慢慢的,Allegro(快板)是快快的。' },
  '1B': { n: '休息時間', d: '範圍裡的英雄回得更快', lv: 3, req: [], fx: { rest: 1 } },
  '1C': { n: '口琴獨白', d: '小小的口琴,聽了心裡軟軟的', lv: 3, req: [], fx: { breakM: 16 } },
  '2A': { n: '深情獨奏', d: '只對走最前面的一隻,幾乎停住', lv: 6, req: ['1A'], reqMode: 'any', fx: { solo: 1 }, cm: 1.35 },
  '2B': { n: '越聽越憂鬱', d: '待越久走越慢', lv: 6, req: ['1A', '1B'], reqMode: 'any', fx: { blue: 1 } },
  '2C': { n: '爵士即興', d: '挑一座塔,下一下攻擊 ×3', lv: 6, req: ['1B'], reqMode: 'any', fx: { jazz: 1 }, k: '爵士樂一百多年前在美國紐奧良出現,融合了藍調等音樂;樂手常常當場「即興」演奏,每次聽都不太一樣。' },
  '2D': { n: '延長音', d: '塔給的狀態留得更久', lv: 6, req: ['1B', '1C'], reqMode: 'any', fx: { hold: 1 } },
  '2E': { n: '福音合唱', d: '溫暖的歌聲,塔和英雄都有精神', lv: 6, req: ['1C'], reqMode: 'any', tags: ['sonic', 'holy'], fx: { healT: 12, rally: 22 } },
  '3A': { n: '午夜薩克斯風', d: '深夜裡的一首歌,聽了走不動', lv: 9, req: ['2A'], reqMode: 'any', tags: ['sonic', 'dark'], fx: { solo: 1, vuln: 20 }, k: '薩克斯風是比利時人阿道夫・薩克斯發明的,雖然是金屬做的,卻算木管樂器。' },
  '3B': { n: '雨夜藍調', d: '下著雨的歌,整片都慢下來', lv: 9, req: ['2B'], reqMode: 'any', tags: ['sonic', 'water'], fx: { blue: 1, wet: 4, breakP: 22 } },
  '3C': { n: '紐奧良嘉年華', d: '整條街一起演奏', lv: 9, req: ['2B', '2C'], reqMode: 'any', fx: { jazz: 1, haste: 5, bounty: 1 } },
  '3D': { n: '黑膠唱片行', d: '聲音刻在一圈圈的溝裡', lv: 9, req: ['2D'], reqMode: 'any', fx: { hold: 1, power: 14, slow: 25 }, k: '黑膠唱片上有細細的溝,唱針跟著溝抖動,就能把聲音放出來。' },
  '3E': { n: '靈魂樂教堂', d: '歌聲把大家的力氣補滿', lv: 9, req: ['2D', '2E'], reqMode: 'any', tags: ['sonic', 'holy'], fx: { healH: 2, healT: 9, power: 5 }, tech: 'evo.magic' },
  'X1': { n: '搖籃曲星空劇場', d: '星空下的慢歌,聽著聽著就停了', lv: 9, fus: 1, field: [['blues', '2A'], ['blues', '2D'], ['sleep', '2C']], req: ['2A', '2D'], reqMode: 'any', tags: ['sonic', 'psy', 'holy'], fx: { solo: 1, hold: 1, dazed: 0.8, healH: 3 }, tech: 'fuse.magic', cm: 1.35, replace: 1, k: '全世界的媽媽都會唱搖籃曲,慢慢的、重複的旋律,會讓寶寶的心跳慢下來。' }
};
GD.SPEC.rock = {
  '1A': { n: '音箱加大', d: '範圍變大、震退更遠', lv: 3, req: [], rg: 1.2, fx: { amp: 1 }, k: '電吉他的琴身是實心的,不插電時聲音很小;拾音器把琴弦的振動變成電的訊號,送到音箱放大,才會很大聲。', dm: 1.05 },
  '1B': { n: '熱血', d: '範圍裡的塔更有力氣', lv: 3, req: [], fx: { fire: 1 }, dm: 0.7 },
  '1C': { n: '耳塞', d: '不會吵醒睡著的害蟲', lv: 3, req: [], fx: { plug: 1, breakM: 16 }, dm: 1.15 },
  '2A': { n: '重低音', d: '每 4 秒一次震波', lv: 6, req: ['1A'], reqMode: 'any', fx: { bass: 1 }, dm: 1.05 },
  '2B': { n: '吉他獨奏', d: '只打走最前面的一隻,超級痛', lv: 6, req: ['1A', '1B'], reqMode: 'any', pulse: 0, fx: { crit: 4, breakM: 18 }, dm: 3.6 },
  '2C': { n: '搖滾樂團', d: '旁邊每多一座塔,加成就更多', lv: 6, req: ['1B'], reqMode: 'any', fx: { crew: 1 }, dm: 1.45 },
  '2D': { n: '人群衝撞', d: '大家跳來跳去,把害蟲撞離道路', lv: 6, req: ['1B', '1C'], reqMode: 'any', pType: 'impact', sh: [0.6, 0.4, 0], fx: { shove: 36 }, dm: 1.45 },
  '2E': { n: '金屬樂', d: '又快又重,像鐵鎚敲', lv: 6, req: ['1C'], reqMode: 'any', tags: ['sonic', 'mag'], rt: 0.85, sh: [0.5, 0.5, 0], fx: { breakP: 18 }, dm: 1.2 },
  '3A': { n: '體育館重低音牆', d: '一整面音箱,地板都在震', lv: 9, req: ['2A'], reqMode: 'any', rg: 1.15, tags: ['sonic', 'earth'], fx: { bass: 1, quake: 1 }, dm: 1.4 },
  '3B': { n: '傳奇吉他手', d: '一個音就讓全場尖叫', lv: 9, req: ['2B'], reqMode: 'any', pulse: 0, sh: [0, 0.65, 0.35], fx: { crit: 3, vuln: 18 }, dm: 1.35 },
  '3C': { n: '全球慈善演唱會', d: '好多樂團一起,為世界加油', lv: 9, req: ['2B', '2C'], reqMode: 'any', fx: { crew: 1, rally: 35, healH: 3 }, k: '1985 年有一場很大的慈善演唱會,在英國和美國同時舉行,為鬧饑荒的非洲募款。', dm: 1.3 },
  '3D': { n: '音爆突破器', d: '比聲音還快,「砰」一聲推出去', lv: 9, req: ['2D'], reqMode: 'any', pType: 'impact', sh: [0.5, 0.3, 0.2], tags: ['sonic', 'wind'], fx: { shove: 60, nova: 110 }, k: '飛機飛得比聲音快時,前面的空氣擠在一起,會「砰」一聲,叫做音爆。', dm: 1.2 },
  '3E': { n: '重金屬鋼鐵廠', d: '鐵鎚敲鐵砧,火花四射', lv: 9, req: ['2D', '2E'], reqMode: 'any', tags: ['sonic', 'mag', 'fire'], sh: [0.6, 0.4, 0], fx: { breakP: 28, burst: 3, burnP: 20 }, tech: 'evo.magic', dm: 0.85 },
  'X1': { n: '共振碎杯震波', d: '找到剛好的音,杯子自己會破', lv: 9, fus: 1, field: [['rock', '2A'], ['rock', '2E'], ['cold', '2B']], req: ['2A', '2E'], reqMode: 'any', tags: ['sonic', 'ice'], sh: [0, 0.55, 0.45], fx: { bass: 1, vuln: 25, breakP: 32 }, tech: 'fuse.magic', cm: 1.35, replace: 1, k: '每個杯子都有自己喜歡的振動。有人唱出一樣高的音、又夠大聲,玻璃杯真的會破掉。', dm: 1.7 }
};
GD.SPEC.scare = {
  '1A': { n: '火把誘蟲', d: '晚上點火把,把害蟲吸過來、也烤得很熱', lv: 3, req: [], pulse: 0, el: 'heat', el2: 'light', aoe: 35, mType: 'thermal', tags: ['fire', 'light'], sh: [0.3, 0.7, 0], replace: 1, k: '一千三百年前的唐朝鬧蝗災,宰相姚崇知道蝗蟲會往火光飛,就叫大家晚上在田邊生火,火旁邊挖坑,把飛來的蝗蟲燒掉、埋起來。', dm: 1.95 },
  '1B': { n: '艾草煙', d: '艾草的煙讓害蟲一陣一陣往後退', lv: 3, req: [], zone: ['smoke', 60, 3], tags: ['plant', 'holy'], replace: 1, k: '艾草有特別的香味,裡面的揮發油會讓蚊蟲不想靠近。所以端午節的時候,很多人家會在門口掛艾草和菖蒲。', dm: 0.7 },
  '1C': { n: '竹編籠', d: '在路上放竹籠,關住害蟲再送走', lv: 3, req: [], place: ['cage', 30, 1, 6, 22], pType: 'snare', tags: ['plant'], replace: 1, k: '用竹子編的籠子又輕又透氣,以前的人常用竹籠捉魚蝦、裝雞鴨。籠子捉到的動物還活著。', dm: 0.7 },
  '2A': { n: '油燈水盆', d: '油燈下面放水盆,蟲被光吸來掉進水裡', lv: 6, req: ['1A'], reqMode: 'any', pulse: 0, el: 'light', el2: 'water', aoe: 50, dur: 1.4, vs: { insect: 1.25 }, mType: 'radiant', tags: ['light', 'water'], sh: [0.3, 0.7, 0], replace: 1, k: '以前日本的稻田裡有「誘蛾燈」:晚上點燈,燈下放一盆加了油的水,被燈光吸引的蛾撞到燈掉進水裡,就飛不起來了。從一百多年前一直用到大約八十年前。', dm: 2.65 },
  '2B': { n: '黃色黏板', d: '把喜歡黃色的小蟲黏住,會飛的也跑不掉', lv: 6, req: ['1A', '1B'], reqMode: 'any', pulse: 0, el: 'sticky', air: true, aoe: 40, dur: 1.4, vs: { insect: 1.3, fly: 1.3 }, pType: 'snare', tags: ['plant', 'light'], sh: [1, 0, 0], replace: 1, k: '蚜蟲、粉蝨這些小蟲喜歡黃色。農夫在田裡掛黃色黏板,小蟲飛過來就被黏住,可以少用一些農藥。', dm: 2.05 },
  '2C': { n: '蚊香', d: '一大片的煙,害蟲往後退', lv: 6, req: ['1B'], reqMode: 'any', rg: 1.35, zone: ['smoke', 80, 4], vs: { fly: 1.5 }, tags: ['plant', 'fire'], replace: 1, k: '漩渦形的蚊香是日本人上山英一郎做出來的。一開始的蚊香是直直一根,四十分鐘就燒完;傳說他的太太看到蛇盤成一圈,想到把蚊香捲成漩渦,就能燒得更久。', dm: 0.75 },
  '2D': { n: '防蟲網', d: '在路上放網子擋住;壞了會自己補好', lv: 6, req: ['1B', '1C'], reqMode: 'any', place: ['net', 120], pType: 'snare', tags: ['plant'], replace: 1, k: '在菜園外面罩上細細的網子,邊邊壓好,可以擋住很多害蟲,不過很小的蟲還是可能鑽進去。這是不用農藥的防治方法。不過太小的蟲還是可能從網眼鑽進去,所以農夫還會搭配黃色黏板。', dm: 0.95 },
  '2E': { n: '誘餌捕捉籠', d: '放誘餌引進來,一次關兩隻', lv: 6, req: ['1C'], reqMode: 'any', place: ['cage', 45, 2, 4, 45], pType: 'snare', tags: ['plant'], replace: 1, k: '誘餌籠會在籠子最裡面放動物愛吃的食物。動物為了吃東西走進去,就會碰到機關被關住。', dm: 0.95 },
  '3A': { n: '高壓誘蟲電燈', d: '要電。燈光把蟲吸過來,再用電網電', lv: 9, req: ['2A'], reqMode: 'any', power: 1, pulse: 0, el: 'elec', el2: 'light', aoe: 60, mType: 'volt', tags: ['elec', 'light'], sh: [0, 1, 0], fx: { shockM: 22 }, replace: 1, k: '現在的誘蟲燈用很多昆蟲看得到的紫外線把蟲引過來,再用電網或黏板抓住。農夫也會看燈下抓到哪些蟲,知道田裡現在有什麼害蟲。', dm: 3.6 },
  '3B': { n: '費洛蒙誘捕器', d: '用昆蟲的氣味引過來,對昆蟲特別有效', lv: 9, req: ['2B'], reqMode: 'any', pulse: 0, el: 'phero', aoe: 70, vs: { insect: 1.6 }, mType: 'bio', tags: ['plant', 'psy'], sh: [0.2, 0.8, 0], fx: { gather: 36 }, replace: 1, k: '費洛蒙是昆蟲用來傳訊息的氣味。在誘捕器裡放雌蛾的性費洛蒙,雄蛾就會循著氣味飛進來被抓住,而且只抓那一種蟲,不會抓到益蟲。', dm: 3.35 },
  '3C': { n: '植保無人機', d: '要電。從空中噴灑,飛的也打得到', lv: 9, req: ['2B', '2C'], reqMode: 'any', power: 1, pulse: 0, el: 'water', el2: 'weak', air: true, rg: 1.6, tg: 3, mType: 'bio', tags: ['wind', 'water'], sh: [0.2, 0.8, 0], fx: { toxic: 2 }, replace: 1, k: '植保無人機從田的上空噴藥,和人背著噴藥桶比起來,省水又省人力。操作無人機噴農藥的人,要有民航局和農業部的兩張證照。', dm: 3 },
  '3D': { n: '智慧溫室網室', d: '整間網室,很耐咬;壞了自己補好', lv: 9, req: ['2D'], reqMode: 'any', place: ['net', 320], pType: 'snare', tags: ['plant', 'earth'], fx: { slow: 35 }, replace: 1, k: '網室是用細網子蓋成的房子,把作物整個罩在裡面。蟲進不去,颱風和大雨也比較打不壞作物,可以少噴很多農藥。', dm: 1.6 },
  '3E': { n: '智慧影像誘捕器', d: '會拍照、自己數蟲,一次關三隻', lv: 9, req: ['2D', '2E'], reqMode: 'any', place: ['cage', 80, 3, 2, 40], pType: 'snare', tags: ['light', 'mag'], fx: { vuln: 18 }, tech: 'evo.ctl', replace: 1, k: '台灣大學的團隊做了果實蠅自動監測系統,把田裡的資料用無線網路傳回來;有些系統還能拍下害蟲影像,用人工智慧認出種類和數量。', dm: 1.4 },
  'X1': { n: '電圍籬', d: '要電。咬網子會被電一下', lv: 9, fus: 1, field: [['scare', '2D'], ['elec', '2C']], req: ['2D'], reqMode: 'any', power: 1, place: ['net', 240, 'shock'], mType: 'volt', tags: ['elec', 'plant'], sh: [0.3, 0.7, 0], fx: { shockM: 30 }, tech: 'fuse.ctl', cm: 1.35, replace: 1, k: '電圍籬的電壓很高但電流很小,一碰就麻麻痛痛的,動物嚇一跳就不敢再來,但不會受傷。台灣的農夫用它保護農田,不讓山豬和獼猴進來吃作物。一定要用合格的機器,自己接家裡的電非常危險!', dm: 1.7 },
  'X2': { n: '驅鳥綠光雷射', d: '要電。綠光掃過去,會飛的嚇得往回飛', lv: 9, fus: 1, field: [['scare', '2A'], ['light', '2E']], req: ['2A'], reqMode: 'any', power: 1, pulse: 0, el: 'light', rg: 1.6, vs: { fly: 2 }, mType: 'radiant', tags: ['light'], sh: [0, 0.7, 0.3], fx: { blind: 1, crit: 4 }, tech: 'fuse.ctl', cm: 1.35, replace: 1, k: '台灣的花蓮農業改良場做過綠光雷射驅鳥器:鳥看到掃過來的綠光會害怕飛走,而且不容易習慣。雷射會傷眼睛,所以光絕對不能照到人。', dm: 3.6 }
};
GD.SPEC.monitor = {
  '1A': { n: '望遠鏡', d: '看得更遠', lv: 3, req: [], rg: 1.25 },
  '1B': { n: '田間筆記', d: '標記更久', lv: 3, req: [], fx: { longmk: 1 } },
  '1C': { n: '氣象站', d: '知道明天的天氣,塔先準備好', lv: 3, req: [], tags: ['light', 'wind'], fx: { haste: 8 } },
  '2A': { n: '弱點分析', d: '有效的打法更有效', lv: 6, req: ['1A'], reqMode: 'any', fx: { weakpt: 1 } },
  '2B': { n: '熱點地圖', d: '標記很多隻時,稻草人更強', lv: 6, req: ['1A', '1B'], reqMode: 'any', fx: { hotspot: 1, vuln: 8 } },
  '2C': { n: '抽樣數蟲', d: '標記滿 10 隻,下一座塔便宜', lv: 6, req: ['1B'], reqMode: 'any', fx: { count: 1, homeUp: 0.2 }, k: '田那麼大,不可能每一隻蟲都數。農夫會在田裡不同的地方挑幾棵作物來數,用來估計整片田大約有多少蟲,這叫做「抽樣」。' },
  '2D': { n: '共享資料', d: '英雄打標記的也更痛', lv: 6, req: ['1B', '1C'], reqMode: 'any', fx: { share: 1, rally: 18 } },
  '2E': { n: '雷達站', d: '轉圈圈的雷達,幫塔算好時間', lv: 6, req: ['1C'], reqMode: 'any', tags: ['light', 'mag'], rg: 1.15, fx: { haste: 12 }, k: '雷達把無線電波打出去,碰到雨滴或飛機彈回來,就知道它在哪裡、離多遠。' },
  '3A': { n: '衛星遙測中心', d: '從太空看整片田', lv: 9, req: ['2A'], reqMode: 'any', rg: 1.5, fx: { weakpt: 1, power: 4 }, k: '衛星從太空拍照,可以幫忙發現田裡的病蟲害。', cm: 1.45 },
  '3B': { n: '人工智慧預警網', d: '電腦學會認蟲,提早告訴大家', lv: 9, req: ['2B'], reqMode: 'any', fx: { hotspot: 1, vuln: 22 }, k: '讓電腦看很多專家認好名字的蟲照片,它就會慢慢學會認出是哪一種蟲。' },
  '3C': { n: '全民公民科學站', d: '大家一起拍照、一起記錄', lv: 9, req: ['2B', '2C'], reqMode: 'any', fx: { count: 1, share: 1, homeUp: 0.2 }, cm: 1.1, k: '公民科學是讓大家一起幫科學家收集資料,例如拍下看到的動物,上傳到網站。' },
  '3D': { n: '量子感測基地', d: '再小的動靜都量得到', lv: 9, req: ['2D'], reqMode: 'any', tags: ['light', 'mag'], fx: { share: 1, longmk: 1, power: 12 } },
  '3E': { n: '都卜勒氣象雷達', d: '看得到風和雨往哪裡跑', lv: 9, req: ['2D', '2E'], reqMode: 'any', tags: ['light', 'wind'], rg: 1.2, fx: { haste: 8, rally: 11 }, tech: 'evo.ctl', k: '氣象人員用都卜勒雷達看雨滴是靠近還是離開,就能知道風怎麼吹,也能幫忙掌握颱風往哪裡走。' },
  'X1': { n: '數位孿生農場', d: '在電腦裡蓋一座一樣的農場先試試看', lv: 9, fus: 1, field: [['monitor', '2A'], ['monitor', '2E'], ['bat', '2C']], req: ['2A', '2E'], reqMode: 'any', tags: ['light', 'mag', 'psy'], fx: { weakpt: 1, share: 1, haste: 15, power: 12 }, tech: 'fuse.ctl', cm: 1.35, replace: 1, k: '「數位孿生」是在電腦裡做一個和真的一模一樣的東西,先在電腦裡試,再到真的地方做。' }
};
GD.SPEC.dust = {
  '1A': { n: '細磨矽藻土', d: '粉更細,磨掉身上的蠟', lv: 3, req: [], fx: { breakP: 16 }, k: '矽藻土是很久以前的矽藻變成的粉,會刮掉昆蟲身上防水的蠟,讓牠慢慢變乾。', dm: 1.35 },
  '1B': { n: '大型噴粉機', d: '一次噴一大片', lv: 3, req: [], aoe: 60, dm: 1.05 },
  '1C': { n: '石灰粉', d: '撒在地上,蝸牛不敢走過', lv: 3, req: [], mType: 'bio', sh: [0.6, 0.4, 0], tags: ['earth', 'poison'], fx: { slow: 26 }, dm: 1.25 },
  '2A': { n: '高速噴砂槍', d: '細沙高速打出去,磨穿硬殼', lv: 6, req: ['1A'], reqMode: 'any', pierce: 2, sh: [0.75, 0, 0.25], fx: { breakP: 22 }, dm: 0.85 },
  '2B': { n: '靜電噴粉塔', d: '粉帶著電,會自己黏上去', lv: 6, req: ['1A', '1B'], reqMode: 'any', tags: ['earth', 'elec'], aoe: 55, mType: 'volt', sh: [0.6, 0.4, 0], fx: { shockM: 16, burst: 2 }, k: '這座塔會噴出帶靜電的粉,黏在害蟲身上。', dm: 0.75 },
  '2C': { n: '貝殼粉步道', d: '用蚵殼磨成的粉,走過腳痛痛', lv: 6, req: ['1B'], reqMode: 'any', zone: ['mud', 60, 4], fx: { breakP: 14 }, k: '台灣西部海邊養了很多蚵仔,蚵殼磨成粉可以做肥料、做建材,不會浪費。', dm: 1.2 },
  '2D': { n: '草木灰', d: '燒過的灰,又乾又嗆', lv: 6, req: ['1B', '1C'], reqMode: 'any', tags: ['earth', 'fire'], aoe: 55, fx: { dazed: 0.8, slow: 22 }, dm: 1.15 },
  '2E': { n: '生石灰加熱罐', d: '碰到水會發燙,小心別碰', lv: 6, req: ['1C'], reqMode: 'any', tags: ['earth', 'fire'], mType: 'thermal', sh: [0.4, 0.6, 0], fx: { burnP: 22 }, k: '生石灰碰到水會放出很多熱,可以把水煮滾。乾燥包和加熱便當裡有的就是它,不可以拆開玩。', dm: 1.25 },
  '3A': { n: '鑽石粉研磨機', d: '世界上最硬的粉,什麼殼都磨得破', lv: 9, req: ['2A'], reqMode: 'any', sh: [0.6, 0, 0.4], pierce: 3, fx: { breakP: 36, ramp: 10 }, k: '鑽石是天然最硬的東西之一,工廠用鑽石粉來切割石頭和玻璃。', dm: 0.95 },
  '3B': { n: '星塵收集站', d: '從太空掉下來的細粉,一閃一閃', lv: 9, req: ['2B'], reqMode: 'any', aoe: 75, tags: ['earth', 'light', 'elec'], fx: { shockM: 24, burst: 3, vuln: 14 }, k: '每天都有很多太空塵埃掉到地球上,有的屋頂上也找得到。', dm: 1.05 },
  '3C': { n: '珊瑚礁白沙灘', d: '白白的沙,其實是珊瑚和貝殼', lv: 9, req: ['2B', '2C'], reqMode: 'any', zone: ['mud', 80, 5], tags: ['earth', 'water'], fx: { breakP: 26, wet: 3 }, k: '很多白色沙灘的沙是珊瑚、貝殼碎掉變成的;墾丁的沙灘拿放大鏡看,找得到小小的貝殼。', dm: 1.3 },
  '3D': { n: '火山灰沃土帶', d: '剛開始很嗆,後來變成最肥的土', lv: 9, req: ['2D'], reqMode: 'any', tags: ['earth', 'fire', 'plant'], aoe: 70, fx: { dazed: 1.2, slow: 35, healT: 16 }, k: '火山灰裡有很多養分,過了很多年會變成很肥的土,所以火山旁邊常常有農田。', dm: 1.2 },
  '3E': { n: '鋁熱反應爐', d: '粉燒起來超過兩千度,連鐵都融化', lv: 9, req: ['2D', '2E'], reqMode: 'any', tags: ['earth', 'fire'], mType: 'thermal', sh: [0.2, 0.5, 0.3], aoe: 50, fx: { burnP: 34, zFire: 3 }, tech: 'evo.ctl', k: '鋁粉和鐵鏽粉混在一起點火,會熱到把鐵融成鐵水,以前用來接火車的鐵軌。', dm: 0.95 },
  'X1': { n: '奈米石墨烯研磨塔', d: '一層原子那麼薄,比鐵還強', lv: 9, fus: 1, field: [['dust', '2A'], ['dust', '2B'], ['magnet', '2A']], req: ['2A', '2B'], reqMode: 'any', sh: [0.5, 0, 0.5], pierce: 4, tags: ['earth', 'elec', 'mag'], fx: { breakP: 40, pure: 25 }, tech: 'fuse.ctl', cm: 1.35, replace: 1, k: '石墨烯只有一個原子那麼薄,是用膠帶從鉛筆芯的石墨上一層層黏下來發現的。' }
};
GD.SPEC.sonar = {
  '1A': { n: '定向喇叭', d: '聲音集中成一條,打得更遠', lv: 3, req: [], rg: 1.25, pierce: 1, dm: 0.9 },
  '1B': { n: '變頻播放器', d: '一直換聲音,害蟲不會習慣', lv: 3, req: [], fx: { breakM: 16 }, dm: 1.35 },
  '1C': { n: '海螺號角', d: '低低的聲音,推著害蟲走', lv: 3, req: [], tags: ['sonic', 'water'], fx: { back: 18 }, dm: 1.3 },
  '2A': { n: '聲波長砲', d: '一條聲音打穿整排', lv: 6, req: ['1A'], reqMode: 'any', pierce: 3, fx: { breakM: 16 }, dm: 0.9 },
  '2B': { n: '老鷹叫聲盒', d: '播老鷹的叫聲,會飛的最怕', lv: 6, req: ['1A', '1B'], reqMode: 'any', vs: { fly: 1.4 }, fx: { spook: 3, back: 20 }, k: '農夫會播老鷹的叫聲趕鳥,不過要常常換地方、換聲音,不然鳥會發現是假的。', dm: 1.1 },
  '2C': { n: '降噪抵消器', d: '用相反的聲音,把聲音變不見', lv: 6, req: ['1B'], reqMode: 'any', fx: { breakM: 24, slow: 24 }, k: '降噪耳機會發出和噪音剛好相反的聲音,兩個加起來就變安靜了。', dm: 1.25 },
  '2D': { n: '克拉尼震動板', d: '沙子在板子上跳出圖案', lv: 6, req: ['1B', '1C'], reqMode: 'any', tags: ['sonic', 'earth'], aoe: 50, fx: { gather: 32, breakP: 14 }, k: '在鐵板上撒沙子再讓它振動,沙子會排成漂亮的圖案,叫做克拉尼圖形。', dm: 0.7 },
  '2E': { n: '座頭鯨之歌', d: '好遠好遠都聽得到的歌', lv: 6, req: ['1C'], reqMode: 'any', tags: ['sonic', 'water'], aoe: 55, rg: 1.15, fx: { slow: 16 }, k: '座頭鯨會在海裡唱歌,一首可以唱十幾分鐘,好幾十公里外都聽得到。', dm: 0.7 },
  '3A': { n: '聲波懸浮牢籠', d: '聲音把東西托在空中,動不了', lv: 9, req: ['2A'], reqMode: 'any', pierce: 4, sh: [0, 0.75, 0.25], fx: { root: 1, breakM: 28 }, k: '很強的聲波可以把小水滴托在空中不掉下來,叫做聲波懸浮。', dm: 1.1 },
  '3B': { n: '雷神戰鼓陣', d: '咚咚咚的鼓聲,整群往後退', lv: 9, req: ['2B'], reqMode: 'any', aoe: 65, pType: 'impact', sh: [0.5, 0.5, 0], tags: ['sonic', 'elec'], fx: { surge: 50, spook: 4 }, dm: 0.7 },
  '3C': { n: '主動消音力場', d: '世界突然安靜,害蟲全部愣住', lv: 9, req: ['2B', '2C'], reqMode: 'any', aoe: 60, fx: { breakM: 36, numb: 1.2 }, k: '太空裡沒有空氣,聲音傳不過去,所以太空人要用無線電說話。', dm: 0.7 },
  '3D': { n: '共振大橋', d: '跟著節奏一起搖,越搖越大', lv: 9, req: ['2D'], reqMode: 'any', tags: ['sonic', 'earth'], aoe: 65, fx: { quake: 1.1, gather: 44, ramp: 10 }, k: '1940 年美國有一座大橋被風吹得一直扭,最後斷掉。蓋大吊橋前,工程師會用風洞或電腦研究風會不會讓橋搖。', dm: 0.85 },
  '3E': { n: '深海藍鯨聲納', d: '地球上最大的動物,發出很低很低的聲音', lv: 9, req: ['2D', '2E'], reqMode: 'any', tags: ['sonic', 'water'], aoe: 75, rg: 1.2, fx: { nova: 140, slow: 38 }, tech: 'evo.ctl', k: '藍鯨是地球上最大的動物,叫聲也是動物裡最大聲的之一,可是很低,人幾乎聽不到。', dm: 0.75 },
  'X1': { n: '黑潮鯨歌共鳴場', d: '鯨魚的歌和海流一起,把路上都沖乾淨', lv: 9, fus: 1, field: [['sonar', '2C'], ['sonar', '2E'], ['water', '2B']], req: ['2C', '2E'], reqMode: 'any', aoe: 85, tags: ['sonic', 'water', 'holy'], fx: { surge: 65, breakM: 36, healH: 4 }, tech: 'fuse.ctl', cm: 1.35, replace: 1, k: '黑潮是流過台灣東邊的暖流,又快又深,帶來很多魚,所以花蓮、台東看得到鯨魚。', dm: 0.9 }
};
GD.SPEC.medic = {
  '1A': { n: '急救背包', d: '幫範圍裡的塔補好', lv: 3, req: [], fx: { healT: 12 }, dm: 1.8 },
  '1B': { n: '顯微鏡檢驗臺', d: '看清楚是什麼病,找出弱點', lv: 3, req: [], fx: { vuln: 12 }, k: '顯微鏡可以把很小的東西放大幾百倍,醫生用它看細菌和血液。', dm: 1.5 },
  '1C': { n: '維他命點滴', d: '幫英雄補力氣', lv: 3, req: [], fx: { healH: 3 }, dm: 1.3 },
  '2A': { n: '自動修復機器人', d: '累了的塔馬上恢復', lv: 6, req: ['1A'], reqMode: 'any', fx: { healT: 20 }, dm: 1.35 },
  '2B': { n: '疫苗冷藏車', d: '先打疫苗,就不怕了', lv: 6, req: ['1A', '1B'], reqMode: 'any', tags: ['holy', 'ice'], fx: { healH: 4, chill: 2 }, k: '疫苗像是讓身體先練習認識病菌,真的遇到時就知道怎麼打敗它。很多疫苗要一直放在冰箱裡。' },
  '2C': { n: '紫外線消毒燈', d: '照一照,魔防變弱', lv: 6, req: ['1B'], reqMode: 'any', tags: ['holy', 'light'], mType: 'radiant', fx: { breakM: 24, vuln: 10 }, k: '醫院會用一種紫外線消毒。它會傷皮膚和眼睛,所以開燈時人不能在裡面。', dm: 1.3 },
  '2D': { n: '音叉診療室', d: '聽聲音找毛病,大絕招也充得快', lv: 6, req: ['1B', '1C'], reqMode: 'any', tags: ['holy', 'sonic'], fx: { rally: 30, healH: 3 }, dm: 1.25 },
  '2E': { n: '無菌隔離罩', d: '把害蟲包在泡泡裡,走不快', lv: 6, req: ['1C'], reqMode: 'any', fx: { slow: 30, root: 0.7 }, dm: 1.35 },
  '3A': { n: '達文西手術臺', d: '穩穩的機器手,修得又快又好', lv: 9, req: ['2A'], reqMode: 'any', fx: { healT: 30, haste: 14, power: 8 }, k: '醫生坐在旁邊,用搖桿控制機器手開刀,傷口可以很小,手也不會抖。', dm: 1.15 },
  '3B': { n: '急診直升機', d: '從天上飛來,全部救回來', lv: 9, req: ['2B'], reqMode: 'any', tags: ['holy', 'wind'], rg: 1.4, fx: { healH: 7, healT: 20, homeUp: 0.3 }, k: '台灣的山上和離島有人受重傷時,會用直升機送到大醫院。', dm: 1.1 },
  '3C': { n: '重粒子治療中心', d: '很準的光束,只打壞的地方', lv: 9, req: ['2B', '2C'], reqMode: 'any', tags: ['holy', 'light', 'mag'], sh: [0, 0.5, 0.5], fx: { vuln: 24, pure: 20, breakM: 28 }, k: '重粒子治療把很快的小粒子打進身體,剛好停在腫瘤的地方,旁邊比較不會受傷。', dm: 0.9 },
  '3D': { n: '音樂治療花園', d: '好聽的音樂,大家都有力氣', lv: 9, req: ['2D'], reqMode: 'any', tags: ['holy', 'sonic', 'plant'], fx: { rally: 45, healH: 5, slow: 25 }, k: '音樂治療師會用唱歌、敲鼓幫助生病的人放鬆、練習說話和動手。', dm: 1.45 },
  '3E': { n: '時間膠囊保溫箱', d: '暖暖的保溫箱,把時間變慢', lv: 9, req: ['2D', '2E'], reqMode: 'any', fx: { slow: 48, root: 1.2, healT: 16 }, tech: 'evo.ctl', k: '太早出生的小寶寶會住在保溫箱裡,保溫箱像媽媽的肚子一樣溫暖,還能控制濕度。', dm: 1.4 },
  'X1': { n: '基因剪刀實驗室', d: '剪掉壞的,留下好的', lv: 9, fus: 1, field: [['medic', '2A'], ['medic', '2C'], ['natural', '2C']], req: ['2A', '2C'], reqMode: 'any', tags: ['holy', 'poison', 'mag'], sh: [0, 0.45, 0.55], fx: { vuln: 28, exec: 18, healT: 22 }, tech: 'fuse.ctl', cm: 1.35, replace: 1, k: '科學家學細菌做出「基因剪刀」,可以剪掉一小段基因,2020 年得到諾貝爾獎。', dm: 2 }
};
GD.SPEC.vacuum = {
  '1A': { n: '旋風集塵筒', d: '空氣轉圈圈,把蟲甩到旁邊', lv: 3, req: [], aoe: 45, fx: { slow: 31 }, k: '有些吸塵器不用袋子,是讓空氣轉得很快,灰塵比較重,就被甩到旁邊掉下來。', dm: 1.1, cm: 1.1 },
  '1B': { n: '草莓田吸蟲車', d: '開過去,一路吸乾淨', lv: 3, req: [], fx: { gather: 29, exec: 10 }, k: '美國有些草莓農場真的用大吸塵器吸蟲,這是不用農藥的方法。', dm: 1.5, cm: 0.95 },
  '1C': { n: '反向鼓風口', d: '吸進來,再「呼」一聲吹出去', lv: 3, req: [], fx: { shove: 26 }, dm: 1.7, cm: 1.05 },
  '2A': { n: '雙渦輪吸口', d: '兩個吸口,一次吸兩邊', lv: 6, req: ['1A'], reqMode: 'any', tg: 2, fx: { gather: 32 }, dm: 0.8 },
  '2B': { n: '粉碎濾網', d: '吸進去的先切一切', lv: 6, req: ['1A', '1B'], reqMode: 'any', pType: 'slash', aoe: 45, fx: { exec: 12, breakP: 16 }, dm: 0.9 },
  '2C': { n: '氣動輸送管', d: '從管子送回後面去', lv: 6, req: ['1B'], reqMode: 'any', fx: { back: 44 }, k: '有些醫院用氣送管,把血液樣本放進小罐子,用空氣一下子送到別的樓層。', dm: 1.3 },
  '2D': { n: '泡泡噴射機', d: '滿地泡泡,滑倒又弄濕', lv: 6, req: ['1B', '1C'], reqMode: 'any', tags: ['wind', 'water'], fx: { slip: 0.8, wet: 3 }, dm: 1.1 },
  '2E': { n: '熱風收縮膜', d: '熱風一吹,塑膠膜緊緊包住', lv: 6, req: ['1C'], reqMode: 'any', tags: ['wind', 'fire'], pType: 'snare', el2: 'heat', fx: { root: 0.8 }, dm: 1.15 },
  '3A': { n: '風洞實驗室', d: '像測試飛機的大風洞,全部吸過來', lv: 9, req: ['2A'], reqMode: 'any', aoe: 65, tg: 2, fx: { gather: 60, breakP: 22 }, k: '飛機和車子做好以前,會先放進風洞裡吹風,看哪裡會擋到風。', dm: 1.15 },
  '3B': { n: '全自動分類工廠', d: '吸進來、分一分,小的直接收走', lv: 9, req: ['2B'], reqMode: 'any', pType: 'slash', aoe: 60, fx: { exec: 20, bounty: 3 }, k: '資源回收廠用風、磁鐵和光,把塑膠、鐵罐、紙自動分開。', dm: 1.2 },
  '3C': { n: '真空管膠囊列車', d: '管子裡沒有空氣,咻一下送回起點', lv: 9, req: ['2B', '2C'], reqMode: 'any', fx: { back: 80, vsBig: 50 }, k: '有人在研究把管子裡的空氣抽掉,讓膠囊列車跑得比飛機還快。', dm: 1.05 },
  '3D': { n: '肥皂泡星球', d: '超大的泡泡,包起來飄到路外面', lv: 9, req: ['2D'], reqMode: 'any', tags: ['wind', 'water', 'light'], aoe: 60, fx: { shove: 50, slip: 0.8, breakM: 15 }, k: '肥皂泡泡會有彩虹的顏色,是因為光在薄薄的膜裡外反射。', dm: 0.7 },
  '3E': { n: '太空垃圾回收船', d: '張開大網,把東西通通網住', lv: 9, req: ['2D', '2E'], reqMode: 'any', tags: ['wind', 'mag'], pType: 'snare', aoe: 60, fx: { root: 0.7, exec: 9, vuln: 8 }, tech: 'evo.ctl', k: '地球旁邊有好多壞掉的衛星和碎片在飛,科學家正在想辦法用網子、磁鐵把它們收回來。', dm: 0.7 },
  'X1': { n: '木星大紅斑', d: '轉了快兩百年的超大風暴', lv: 9, fus: 1, field: [['vacuum', '2A'], ['vacuum', '2E'], ['wind', '2B']], req: ['2A', '2E'], reqMode: 'any', aoe: 95, tags: ['wind', 'elec', 'dark'], fx: { gather: 70, nova: 150, dazed: 1.2 }, tech: 'fuse.ctl', cm: 1.35, replace: 1, k: '木星上的大紅斑是一個比地球還大的風暴,至少已經轉了一百九十年。', dm: 1.05 }
};
GD.SPEC.magnet = {
  '1A': { n: '釹鐵硼磁鐵', d: '小小一塊,吸力超強', lv: 3, req: [], fx: { gather: 26 }, rg: 1.1, k: '釹磁鐵是現在最強的永久磁鐵,小小一塊就能吸住很重的東西。兩塊會互相夾到手,要小心。', dm: 1.3, cm: 0.9 },
  '1B': { n: '電磁起重機', d: '通電才有磁力,抓起來再丟下', lv: 3, req: [], pType: 'impact', rt: 1.2, fx: { numb: 0.6 }, k: '回收場的起重機用電磁鐵:通電就吸起鐵塊,關掉電就放下來。', dm: 1.65, cm: 0.8 },
  '1C': { n: '指南針干擾器', d: '方向全部亂掉', lv: 3, req: [], mType: 'mind', sh: [0.2, 0.8, 0], tags: ['mag', 'psy'], fx: { dazed: 0.5 }, k: '有些鳥和海龜能感覺到地球的磁場,旅行幾千公里也不會迷路。', dm: 1.5, cm: 0.95 },
  '2A': { n: '磁軌加速器', d: '鐵球越滾越快,打穿外殼', lv: 6, req: ['1A'], reqMode: 'any', pType: 'pierce', sh: [0.75, 0, 0.25], pierce: 2, fx: { breakP: 18 }, dm: 0.75, cm: 1.1 },
  '2B': { n: '超導磁浮軌道', d: '浮起來,沿著軌道送回去', lv: 6, req: ['1A', '1B'], reqMode: 'any', tags: ['mag', 'ice'], fx: { back: 36, chill: 2 }, k: '很冷的超導體會讓磁鐵浮在空中。日本的磁浮列車時速可以超過六百公里。', dm: 1.15 },
  '2C': { n: '渦電流煞車', d: '越快越會被拉住', lv: 6, req: ['1B'], reqMode: 'any', fx: { slow: 40, shockM: 16 }, k: '磁鐵在銅管裡會掉得很慢,因為管子裡產生了渦電流把它拉住,有些雲霄飛車就用這個煞車。', dm: 1.3 },
  '2D': { n: '磁共振掃描儀', d: '看到身體裡面,找出弱點', lv: 6, req: ['1B', '1C'], reqMode: 'any', tags: ['mag', 'holy'], mType: 'volt', fx: { vuln: 16 }, k: '醫院的核磁共振用很強的磁鐵拍身體裡面的照片,進去時身上不能有鐵。', dm: 1.05, cm: 1.1 },
  '2E': { n: '極光磁暴機', d: '磁場大亂,又麻又迷路', lv: 6, req: ['1C'], reqMode: 'any', tags: ['mag', 'light'], mType: 'mind', aoe: 50, fx: { dazed: 0.5, breakM: 11 }, dm: 0.85, cm: 0.95 },
  '3A': { n: '強子對撞機', d: '小粒子快到接近光速,撞在一起', lv: 9, req: ['2A'], reqMode: 'any', sh: [0.3, 0.2, 0.5], pType: 'pierce', pierce: 3, fx: { pure: 25, crit: 4 }, k: '瑞士和法國的地底下有一個 27 公里的大圓圈,讓小粒子用接近光的速度相撞,研究宇宙怎麼來的。', dm: 0.75 },
  '3B': { n: '托卡馬克磁籠', d: '用磁場把一億度的電漿關起來', lv: 9, req: ['2B'], reqMode: 'any', tags: ['mag', 'fire'], mType: 'volt', aoe: 55, fx: { back: 50, burnP: 28, numb: 1 }, k: '用磁場把超熱的電漿關在甜甜圈形的機器裡,是研究核融合發電的方法。', dm: 0.7 },
  '3C': { n: '地球磁場發電機', d: '地球本身就是一塊大磁鐵', lv: 9, req: ['2B', '2C'], reqMode: 'any', aoe: 65, fx: { slow: 30, shockM: 18, haste: 7 }, k: '地球深處有會流動的鐵,讓地球變成一塊大磁鐵,幫我們擋住太陽吹來的危險粒子。', dm: 0.7 },
  '3D': { n: '機械外骨骼工廠', d: '幫塔裝上機器手,力氣變大', lv: 9, req: ['2D'], reqMode: 'any', tags: ['mag', 'holy'], fx: { vuln: 22, power: 18, healT: 16 }, k: '外骨骼是穿在身上的機器,可以幫工人搬重物,也能幫受傷的人練習走路。', dm: 1.3 },
  '3E': { n: '磁極翻轉塔', d: '南北互換,害蟲全部走錯邊', lv: 9, req: ['2D', '2E'], reqMode: 'any', tags: ['mag', 'psy'], mType: 'mind', aoe: 65, fx: { dazed: 1.6, breakM: 30, shove: 44 }, tech: 'evo.ctl', k: '地球的南北磁極每隔幾十萬年會交換一次,最近一次大約是七十八萬年前。', dm: 0.7, cm: 0.9 },
  'X1': { n: '磁星脈衝砲', d: '宇宙裡磁力最強的星星', lv: 9, fus: 1, field: [['magnet', '2B'], ['magnet', '2E'], ['dark', '2A']], req: ['2B', '2E'], reqMode: 'any', sh: [0, 0.5, 0.5], aoe: 75, tags: ['mag', 'light', 'dark'], fx: { nova: 190, shockM: 40, gather: 60 }, tech: 'fuse.ctl', cm: 1.35, replace: 1, k: '磁星是一種死掉的星星,磁力超強:就算放在地球到月球的半路上,也能把地球上信用卡的資料洗掉。', dm: 0.7 }
};

/* ---------- 雙塔合體 ---------- */
/** from 兩座塔(走過其中一個節點就行)、fee 合體花費、tech 要點亮的科技 */
Object.assign(GD.MERGE, {
  firestorm: { from: [['heat', ['2A', '2B', '2D']], ['wind', ['2B', '2D']]], fee: 150, D: { n: '火龍捲塔', em: '🌪️', sc: 'phys', cost: [100, 110, 120], merged: 1, d: '風把火捲起來,一邊燒一邊拉到中間', el: 'heat', el2: 'wind', rng: 125, rate: 1.3, aoe: 70, fx: { gather: 40, zFire: 3, burnP: 20 }, pType: 'slash', mType: 'thermal', tags: ['fire', 'wind'], dmg: [12.6, 19, 26.5], pAtk: [3.78, 5.7, 7.95], mAtk: [7.56, 11.4, 15.9], tAtk: [1.26, 1.9, 2.65] }, tech: 'merge' },
  thunderhead: { from: [['water', ['2B', '2C']], ['elec', ['2B', '2C']]], fee: 150, D: { n: '雷雨雲塔', em: '⛈️', sc: 'phys', cost: [100, 110, 120], merged: 1, d: '先下雨弄濕,閃電再一次打一整群', el: 'elec', el2: 'water', rng: 130, rate: 1.3, aoe: 60, fx: { wet: 4, shockM: 24, nova: 120 }, pType: 'impact', mType: 'volt', tags: ['water', 'elec'], dmg: [11.8, 17.7, 24.7], pAtk: [2.36, 3.54, 4.94], mAtk: [9.44, 14.16, 19.76], tAtk: [0, 0, 0] }, tech: 'merge' },
  frostquake: { from: [['cold', ['2B', '2E']], ['quake', ['2A', '2B']]], fee: 150, D: { n: '冰河塔', em: '🏔️', sc: 'phys', cost: [100, 110, 120], merged: 1, d: '大冰塊帶著石頭往前推,凍住再撞碎', el: 'cold', rng: 120, rate: 1.7, aoe: 65, fx: { ice: 0.8, quake: 0.9, breakP: 26 }, pType: 'impact', mType: 'thermal', tags: ['ice', 'earth'], dmg: [19, 28.5, 39.9], pAtk: [14.25, 21.38, 29.92], mAtk: [2.85, 4.27, 5.99], tAtk: [1.9, 2.85, 3.99] }, tech: 'merge' },
  venomvine: { from: [['thorn', ['2D', '2E']], ['poison', ['2A', '2B']]], fee: 150, D: { n: '毒藤女王', em: '🌺', sc: 'eco', cost: [100, 110, 120], merged: 1, d: '會爬的毒藤,纏住再下毒', el: 'plant', el2: 'weak', rng: 120, rate: 1.1, aoe: 50, fx: { root: 1, zSwamp: 4, acidP: 20 }, pType: 'snare', mType: 'bio', tags: ['plant', 'poison'], dmg: [14.3, 21.5, 30], pAtk: [5.72, 8.6, 12], mAtk: [8.58, 12.9, 18], tAtk: [0, 0, 0] }, tech: 'merge' },
  moonbat: { from: [['bat', ['2A', '2B']], ['dark', ['2A', '2C']]], fee: 150, D: { n: '月光蝠翼塔', em: '🌘', sc: 'eco', cost: [100, 110, 120], merged: 1, d: '月光下的蝙蝠群,看不見卻一直被打', el: 'sonic', el2: 'dark', rng: 140, rate: 0.8, tg: 3, fx: { crit: 4, breakM: 24 }, pType: 'slash', mType: 'sonic', tags: ['sonic', 'dark'], dmg: [16.8, 25.2, 35.2], pAtk: [6.72, 10.08, 14.08], mAtk: [6.72, 10.08, 14.08], tAtk: [3.36, 5.04, 7.04] }, tech: 'merge' },
  gardenheart: { from: [['herb', ['2A', '2B']], ['habitat', ['2A', '2E']]], fee: 150, D: { n: '百花聖殿', em: '💐', sc: 'eco', cost: [100, 110, 120], merged: 1, d: '整座花園一起幫忙:補英雄、補塔、塔更有力', el: 'holy', rng: 150, rate: 1.2, fx: { healH: 7, healT: 24, haste: 14, power: 12, homeUp: 0.4 }, pType: 'snare', mType: 'radiant', tags: ['holy', 'plant'], dmg: [20.5, 30.7, 42.9], pAtk: [0, 0, 0], mAtk: [20.5, 30.7, 42.9], tAtk: [0, 0, 0] }, tech: 'fuse.eco' },
  dreamstage: { from: [['music', ['2C', '2D']], ['sleep', ['2A', '2B']]], fee: 150, D: { n: '夢境舞台', em: '🎪', sc: 'magic', cost: [100, 110, 120], merged: 1, d: '跳著跳著就睡著,睡著還在跳', el: 'sleep', el2: 'music', rng: 125, rate: 2.6, aoe: 70, fx: { breakM: 26, vuln: 20, power: 12 }, pType: 'impact', mType: 'mind', tags: ['psy', 'sonic'], dmg: [26.4, 39.5, 55.3], pAtk: [0, 0, 0], mAtk: [26.4, 39.5, 55.3], tAtk: [0, 0, 0] }, tech: 'merge' },
  starforge: { from: [['grav', ['2A', '2B']], ['heat', ['2A', '2E']]], fee: 150, D: { n: '星塵熔爐', em: '🌠', sc: 'magic', cost: [100, 110, 120], merged: 1, d: '小小的黑洞吃掉火焰,變成一顆新星星', el: 'heat', rng: 125, rate: 1.4, zone: ['bhole', 70, 4], fx: { pure: 20, nova: 140 }, pType: 'impact', mType: 'thermal', tags: ['mag', 'fire'], dmg: [13.1, 19.7, 27.5], pAtk: [1.31, 1.97, 2.75], mAtk: [7.86, 11.82, 16.5], tAtk: [3.93, 5.91, 8.25] }, tech: 'fuse.magic' },
  railstorm: { from: [['magnet', ['2A', '2C']], ['elec', ['2A', '2E']]], fee: 150, D: { n: '磁暴雷塔', em: '🛰️', sc: 'ctl', cost: [100, 110, 120], merged: 1, d: '磁力把閃電拉成一直線,打穿整條路', el: 'elec', rng: 140, rate: 1.2, pierce: 4, fx: { shockM: 30, crit: 4 }, pType: 'pierce', mType: 'volt', tags: ['mag', 'elec'], dmg: [25.5, 38.2, 53.4], pAtk: [10.2, 15.28, 21.36], mAtk: [11.48, 17.19, 24.03], tAtk: [3.83, 5.73, 8.01] }, tech: 'merge' },
  sandchoir: { from: [['dust', ['2A', '2B']], ['sonar', ['2A', '2D']]], fee: 150, D: { n: '沙畫音壁', em: '🏜️', sc: 'ctl', cost: [100, 110, 120], merged: 1, d: '沙子跟著聲音跳舞,磨掉外殼、拉成圖案', el: 'sonic', el2: 'earth', rng: 125, rate: 1.2, aoe: 60, fx: { breakP: 24, breakM: 24, gather: 36 }, pType: 'abrade', mType: 'sonic', tags: ['earth', 'sonic'], dmg: [16.1, 24.1, 33.7], pAtk: [8.05, 12.05, 16.85], mAtk: [8.05, 12.05, 16.85], tAtk: [0, 0, 0] }, tech: 'merge' },
  skyhospital: { from: [['medic', ['2A', '2C']], ['vacuum', ['2A', '2D']]], fee: 150, D: { n: '天空醫療艇', em: '🛩️', sc: 'ctl', cost: [100, 110, 120], merged: 1, d: '飛在天上的醫院,吸走害蟲、救回塔', el: 'holy', el2: 'wind', rng: 160, rate: 1.2, tg: 2, fx: { healT: 28, healH: 5, gather: 40 }, pType: 'snare', mType: 'radiant', tags: ['holy', 'wind'], dmg: [22.9, 34.3, 48], pAtk: [6.87, 10.29, 14.4], mAtk: [16.03, 24.01, 33.6], tAtk: [0, 0, 0] }, tech: 'fuse.ctl' },
  phantomtheater: { from: [['dark', ['2B', '2D']], ['scare', ['2A', '2B', '2C']]], fee: 150, D: { n: '影子戲院', em: '🎭', sc: 'magic', cost: [100, 110, 120], merged: 1, d: '影子和稻草人一起演戲,全部嚇到往回跑', el: 'dark', el2: 'scare', rng: 130, rate: 1.4, aoe: 60, fx: { spook: 4, back: 36, dazed: 1 }, pType: 'impact', mType: 'mind', tags: ['dark', 'psy'], dmg: [15.2, 22.8, 31.9], pAtk: [3.04, 4.56, 6.38], mAtk: [12.16, 18.24, 25.52], tAtk: [0, 0, 0] }, tech: 'merge' }
});
Object.values(GD.MERGE).forEach(M => { M.D.footprint = M.from.map(f => GD.TOWERS[f[0]].footprint).sort((a, b) => b[0] * b[1] - a[0] * a[1])[0].slice(); });      // 合體後佔比較大那座的格數,多的格子空出來
GD.MERGE_KEYS = Object.keys(GD.MERGE);

/* ---------- 戰術領域(陷阱) ---------- */
Object.assign(GD.FIELD, {
  puddle: { n: '水窪', em: '💧', cost: 40, r: 48, dur: 5, cd: 9, zone: 'puddle', d: '踩到就變濕;碰到電變感電區、碰到冷變霜地' },
  oil: { n: '油面', em: '🛢️', cost: 45, r: 48, dur: 5, cd: 10, zone: 'oil', d: '踩到身上沾油;碰到火變成火海' },
  mud: { n: '爛泥地', em: '🟤', cost: 50, r: 50, dur: 5, cd: 10, zone: 'mud', d: '走得很慢;碰到火燒成硬土,害蟲停一下' },
  vine: { n: '藤蔓叢', em: '🌿', cost: 55, r: 46, dur: 5, cd: 11, zone: 'vine', d: '纏住腳;碰到毒變毒沼、碰到火變火海' },
  bell: { n: '響鈴繩', em: '🔔', cost: 45, r: 55, dur: 4, cd: 10, zone: 'bell', air: 1, d: '鈴聲一響,害蟲嚇一跳、魔防變弱,會飛的也怕' },
  cool: { n: '過冷水池', em: '🧊', cost: 60, r: 46, dur: 5, cd: 12, zone: 'cool', tech: 'fieldAdv', d: '踩到變冷;碰到冷變成冰錐陣' },
  moss: { n: '螢光苔', em: '🌟', cost: 60, r: 50, dur: 5, cd: 12, zone: 'moss', air: 1, tech: 'fieldAdv', d: '發光照出弱點,受傷多一成五,會飛的也照得到' },
  spring: { n: '彈簧板', em: '🦘', cost: 65, r: 40, dur: 1, cd: 14, fx: { shove: 55 }, tech: 'fieldAdv', d: '「蹦」一聲把害蟲彈到路外面,要自己走回來' }
});

/* ---------- 塔 × 塔、塔 × 英雄 ----------
 * 一行一個:兩座塔(>後面是誰吃到)|名稱|圖示|加成(見 GD.parseBonus);說明由 GD.bonusTxt 自動寫。 */
GD.INTERACTIONS = {};
GD.bonusTxt = s => {
  const B = GD.parseBonus(s), o = []; if (B.dmg > 1) o.push('傷害 ×' + B.dmg); if (B.dmg < 1) o.push('互相抵消,傷害 ×' + B.dmg); if (B.el) o.push('帶上' + GD.ELEM[GD.EL2E[B.el]].n + '元素');
  if (B.slow) o.push('走慢 ' + B.slow + '%'); if (B.rng) o.push('波及旁邊'); Object.entries(B.fx).forEach(([k, v]) => o.push(GD.fxTxt(k, v))); return o.join(';');
};
`
heat+thorn>thorn|火焰箭|🏹|dmg*1.25; el:heat; fx:burnP=12
heat+quake>quake|熔岩彈|🌋|dmg*1.25; el:heat; rng+15
heat+bat>bat|火蝠|🦇|dmg*1.2; el:heat
heat+wind>wind|熱風刀|♨️|dmg*1.25; el:heat
heat+dust>dust|粉塵爆燃|💥|dmg*1.25; el:heat; rng+20
heat+vacuum>vacuum|熱氣漩渦|🌀|dmg*1.2; el:heat; fx:burnP=12
heat+sonar>sonar|熱浪音波|🔥|dmg*1.2; el:heat
heat+scare>scare|火把陣|🔥|dmg*1.25; el:heat
heat+magnet>heat|電漿約束|🧲|dmg*1.25; fx:pure=10
heat+oil>heat|加油添火|🛢️|dmg*1.25; fx:burnP=15
heat+light>heat|聚光點火|🔆|dmg*1.2; el:light
water+quake>quake|泥石彈|🟤|dmg*1.2; el:water; slow:25
water+thorn>thorn|灌溉|🌱|dmg*1.25; fx:root=0.5
water+cold>cold|雪上加霜|❄️|dmg*1.25; el:water
water+elec>elec|水電合作|⚡|dmg*1.25; el:water
water+wind>wind|暴風雨|🌧️|dmg*1.25; el:water
water+sonar>sonar|水下聲納|🐋|dmg*1.25; el:water
water+bat>bat|溪邊夜獵|🦇|dmg*1.2; el:water
water+dust>dust|泥漿噴射|🟫|dmg*1.2; el:water; slow:20
water+natural>natural|鴨子稻田|🦆|dmg*1.2; el:water
water+magnet>water|水力發電|🔌|dmg*1.2; el:elec
water+herb>water|露水|💧|dmg*1.2; el:holy
cold+quake>quake|冰岩|🧊|dmg*1.25; el:cold
cold+wind>wind|暴風雪|🌨️|dmg*1.25; el:cold
cold+sonar>sonar|碎冰音|💠|dmg*1.25; el:cold
cold+thorn>thorn|冰晶刺|🔷|dmg*1.2; el:cold
cold+elec>elec|超導|🧲|dmg*1.25; fx:shockM=12
cold+magnet>magnet|磁浮|🚄|dmg*1.25; el:cold
cold+dark>cold|極夜|🌌|dmg*1.2; el:dark
cold+light>light|冰晶折射|🔹|dmg*1.2; el:cold
cold+vacuum>vacuum|冷凍乾燥|🥶|dmg*1.2; el:cold
elec+thorn>thorn|帶電尖刺|⚡|dmg*1.2; el:elec; fx:shockM=12
elec+magnet>magnet|電磁鐵|🧲|dmg*1.25; el:elec
elec+wind>elec|風力供電|🔋|dmg*1.25; el:wind
elec+natural>natural|電鰻助陣|🐟|dmg*1.2; el:elec
elec+dust>dust|靜電粉|✨|dmg*1.25; el:elec
elec+sonar>sonar|雷聲|🌩️|dmg*1.25; el:elec
elec+bat>bat|雷雨夜蝠|🦇|dmg*1.2; el:elec
elec+rock>rock|電吉他|🎸|dmg*1.25; el:elec
elec+monitor>elec|精準放電|📡|dmg*1.2; fx:vuln=8
elec+scare>scare|會發光的稻草人|💡|dmg*1.25; el:elec
elec+medic>medic|電擊急救|🫀|dmg*1.25; el:elec
wind+dust>dust|沙塵暴|🏜️|dmg*1.25; el:wind; rng+20
wind+thorn>thorn|飛刺|🌵|dmg*1.2; el:wind
wind+bat>bat|順風|🍃|dmg*1.2; el:wind
wind+poison>poison|吹開的毒霧|☣️|dmg*1.2; el:wind; rng+20
wind+vacuum|雙向氣流|🌪️|dmg*1.2; fx:gather=12
wind+sonar>sonar|風中傳聲|📣|dmg*1.2; el:wind
wind+natural>natural|蒲公英傘兵|🌬️|dmg*1.2; el:wind
wind+quake>quake|風化碎石|🪨|dmg*1.2; el:wind; rng+15
oil+quake>quake|瀝青石|⚫|dmg*1.2; slow:30
oil+magnet>magnet|磁流體|🖤|dmg*1.2; slow:25
oil+dust>dust|油膏粉|🧴|dmg*1.2; slow:25
oil+vacuum>vacuum|潤滑風扇|⚙️|dmg*1.2; rng+10
oil+elec>elec|變壓器油|🔌|dmg*1.2; fx:shockM=12
quake+thorn>thorn|肥沃的土|🌾|dmg*1.2; el:earth
quake+dust|礦石粉|⛏️|dmg*1.2; fx:breakP=12
quake+sonar>sonar|山谷回音|⛰️|dmg*1.2; el:earth
quake+magnet>quake|鐵礦石|🧲|dmg*1.25; el:mag
quake+natural>natural|石頭下的蜈蚣|🪱|dmg*1.2; fx:breakP=12
quake+grav>quake|隕石雨|☄️|dmg*1.25; el:grav; rng+15
quake+poison>quake|硫磺岩|🟡|dmg*1.2; el:acid
natural+thorn|刺蝟聯盟|🦔|dmg*1.2; fx:breakP=10
natural+bat|日夜輪班|🌗|dmg*1.2; fx:exec=6
natural+light>natural|燈下獵場|💡|dmg*1.2; el:light
natural+sticky>natural|守網待蟲|🕷️|dmg*1.25; fx:ramp=6
natural+habitat>natural|我的家|🏡|dmg*1.2; fx:healT=4
natural+herb>natural|健康的天敵|💚|dmg*1.2; el:holy
natural+dark>natural|夜行獵人|🦉|dmg*1.2; el:dark
sticky+thorn>thorn|倒刺網|🕸️|dmg*1.2; fx:root=0.6
sticky+elec>sticky|帶電蛛絲|⚡|dmg*1.3; el:elec
sticky+light>sticky|發光網|✨|dmg*1.3; el:light
sticky+poison>sticky|毒絲|☠️|dmg*1.3; el:acid
sticky+bat>bat|網住再抓|🦇|dmg*1.2; slow:20
sticky+quake>quake|黏土彈|🧱|dmg*1.2; slow:30
light+bat>bat|月光狩獵|🌕|dmg*1.2; el:light
light+thorn>thorn|光合作用|🌞|dmg*1.25; el:light
light+herb>herb|向日葵花田|🌻|dmg*1.3; el:light
light+medic>medic|消毒光|🔆|dmg*1.3; el:light
light+monitor>light|空拍補光|🛰️|dmg*1.2; fx:vuln=8
light+sonar>sonar|聲光秀|🎆|dmg*1.2; el:light
light+magnet>light|極光|🌌|dmg*1.2; el:mag
habitat+thorn>thorn|生態圍籬|🌳|dmg*1.2; fx:toxic=1
habitat+bat>bat|蝙蝠屋|🏚️|dmg*1.25; fx:exec=6
habitat+herb>herb|蜜源藥園|🐝|dmg*1.3; fx:healH=1
thorn+poison>thorn|淬毒尖刺|💉|dmg*1.25; el:acid
thorn+herb>thorn|玫瑰香|🌹|dmg*1.2; el:holy
thorn+dark>thorn|夜裡的刺|🥀|dmg*1.2; el:dark
thorn+magnet>thorn|鐵荊棘|🪝|dmg*1.25; el:mag; fx:breakP=12
bat+dark>bat|暗夜軍團|🌑|dmg*1.25; el:dark
bat+sonar|雙重回音|🔁|dmg*1.2; fx:breakM=12
bat+monitor>bat|蝙蝠雷達|📡|dmg*1.2; fx:vuln=8
bat+sleep>bat|夢裡的翅膀|😴|dmg*1.2; el:psy
herb+medic|中西合作|⚕️|dmg*1.25; fx:healT=6
herb+heat>heat|艾灸|🔥|dmg*1.2; el:holy
herb+sonar>herb|森林浴|🌲|dmg*1.3; el:sonic
dark+heat>heat|影焰|🖤|dmg*1.2; el:dark
dark+poison|瘴氣|🌫️|dmg*1.2; fx:toxic=2
dark+grav|暗物質|⚫|dmg*1.25; fx:breakM=14
dark+scare>scare|鬼影稻草人|👻|dmg*1.3; el:dark
dark+sonar>sonar|暗夜低語|🌒|dmg*1.2; el:dark
dark+magnet>dark|月食|🌘|dmg*1.2; el:mag
dark+elec>dark|停電夜|🔦|dmg*1.2; el:elec
poison+dust>dust|藥粉|💊|dmg*1.2; el:acid
poison+rock>poison|搖晃毒瓶|🧪|dmg*1.2; el:sonic
poison+vacuum>poison|噴霧器|💨|dmg*1.25; rng+25
poison+grav>poison|重毒氣|🪐|dmg*1.2; slow:20
music+rock>rock|合奏|🎶|dmg*1.25; fx:breakM=12
music+sonar>sonar|旋律聲波|🎼|dmg*1.25; fx:breakM=12
music+natural>natural|蟋蟀樂隊|🦗|dmg*1.2; el:sonic
music+light>light|舞台燈|🎭|dmg*1.2; el:sonic
sleep+dark>dark|惡夢|🌃|dmg*1.25; el:psy
sleep+poison>poison|昏睡霧|😪|dmg*1.2; el:psy
sleep+herb>herb|薰衣草|💜|dmg*1.3; el:psy
sleep+light>light|夜燈|🌙|dmg*1.2; el:psy
grav+wind>wind|行星風|🪐|dmg*1.25; el:grav
grav+magnet|雙重引力|🧲|dmg*1.2; fx:gather=14
grav+water>water|漲潮|🌊|dmg*1.2; el:grav
grav+cold>cold|彗星冰|☄️|dmg*1.2; el:grav
grav+vacuum>vacuum|真空吸力|🕳️|dmg*1.25; el:grav
grav+rock>rock|重低音|🔊|dmg*1.25; el:grav
blues+rock>rock|音樂的爺爺|🎷|dmg*1.2; slow:20
blues+dark>dark|午夜藍|🌌|dmg*1.2; slow:20
blues+water>water|雨聲|🌧️|dmg*1.2; slow:20
blues+sonar>sonar|慢歌聲波|🎵|dmg*1.2; slow:25
rock+quake>quake|滾石|🪨|dmg*1.25; el:sonic
rock+sonar|音牆|🔊|dmg*1.2; fx:breakM=12
rock+heat>heat|熱唱|🎤|dmg*1.2; el:sonic
scare+bat>scare|萬聖夜|🎃|dmg*1.3; el:sonic
scare+natural>scare|田間隊長|🐦|dmg*1.3; el:plant
scare+sonar>scare|會叫的稻草人|📢|dmg*1.3; el:sonic
scare+wind>scare|揮手稻草人|🌬️|dmg*1.3; el:wind
scare+dust>dust|田間噴粉|🧂|dmg*1.2; fx:spook=1.5
monitor+dust>dust|精準噴粉|🎯|dmg*1.2; fx:vuln=8
monitor+magnet>magnet|導航|🧭|dmg*1.2; fx:vuln=8
monitor+thorn>thorn|瞄準鏡|🔭|dmg*1.2; fx:vuln=8
monitor+medic>medic|遠距看診|📱|dmg*1.3; fx:vuln=8
monitor+quake>quake|彈道計算|📐|dmg*1.2; fx:vuln=8
dust+sonar|沙畫|🏖️|dmg*1.2; fx:breakP=12
dust+vacuum>vacuum|砂紙風|🌀|dmg*1.25; fx:breakP=14
dust+magnet>dust|鐵粉|🔩|dmg*1.25; el:mag
dust+medic>dust|藥用爽身粉|🤍|dmg*1.2; el:holy
sonar+medic>medic|超音波檢查|🩻|dmg*1.3; el:sonic
sonar+vacuum>vacuum|氣流哨音|🎐|dmg*1.2; el:sonic
sonar+magnet>magnet|喇叭磁鐵|🔈|dmg*1.2; el:sonic
medic+cold>medic|冰敷|🧊|dmg*1.3; el:cold
medic+water>medic|生理食鹽水|💧|dmg*1.3; el:water
medic+magnet>magnet|核磁共振|🏥|dmg*1.2; el:holy
medic+vacuum>vacuum|無菌氣流|💨|dmg*1.2; el:holy
vacuum+magnet>vacuum|回收場|♻️|dmg*1.25; el:mag
vacuum+natural>natural|順風狩獵|🐞|dmg*1.2; fx:gather=12
vacuum+thorn>vacuum|花粉旋風|🌼|dmg*1.2; el:plant
heat+sticky|膠變軟|🫠|dmg*0.85
light+dark|光暗抵消|🌗|dmg*0.85
poison+natural>natural|誤傷天敵|⚠️|dmg*0.85
rock+sleep>rock|吵到睡覺|🔕|dmg*0.85
herb+poison|藥毒相沖|⚗️|dmg*0.85
elec+quake>elec|電流跑進地裡|⏚|dmg*0.85
heat+cold|冷熱打架|🌡️|dmg*0.85
music+blues>music|爵士樂團|🎷|dmg*1.2; slow:20
music+water>water|水舞|⛲|dmg*1.2; el:sonic
music+elec>elec|電子琴|🎹|dmg*1.2; el:sonic
blues+herb>herb|音樂療癒|💿|dmg*1.3; fx:healH=1
blues+sleep>sleep|搖籃曲|👶|dmg*1.2; dur:2; slow:20
habitat+light>light|螢火蟲棲地|✨|dmg*1.2; fx:exec=6
habitat+water>water|濕地|🦢|dmg*1.2; el:plant
habitat+quake>quake|穿山甲挖土|⛏️|dmg*1.2; el:plant
`.trim().split('\n').forEach(l => {
  const [ab, n, em, bonus] = l.split('|'), [pr, to] = ab.split('>'), [a, b] = pr.split('+');
  GD.INTERACTIONS[GD.ttKey(a, b)] = Object.assign({ n, em, trigger: GD.TOWERS[a].n + '和' + GD.TOWERS[b].n + '蓋在一起', d: GD.bonusTxt(bonus), bonus }, to ? { to } : {});
});
/** 英雄站在塔旁邊:每位英雄和每種塔各一個。英雄帶上塔的元素,再加上自己拿手的(橘白條紋鰻降魔防、白底黑斑鰻走慢、麻糬波及、餅乾弄濕、點點破殼) */
GD.TH_FX = { eelA: 'fx:breakM=12', eelB: 'slow:20', mochi: 'rng+20', biscuit: 'fx:wet=1', dot: 'fx:breakP=12' };
`
water|導電水柱 沙洞湧泉 雨中成群 水中雙俠 泡泡螯
cold|冰上閃電 冰敷 雪地麻雀 冰湖守護 碎冰螯
heat|熱血雷霆 -膠變軟 熱氣流 溫泉時光 火焰螯
elec|超級充電 帶電黏液 雷雨啄擊 導電水花 電擊螯
wind|風雷共舞 飄飄黏絲 乘風飛翔 海風浪花 旋風螯
oil|電火花 滑滑沙洞 羽毛防水 -油水分離 潤滑關節
quake|-接地 沙洞地道 沙浴高手 泥巴泡泡 碎石巨螯
natural|電捕小蟲 天敵保母 鳥蟲同盟 溪邊獵人 螯螯夾擊
sticky|帶電蛛網 雙倍黏液 黏黏羽毛 水中蛛網 黏住再夾
light|閃光雷擊 聖光照護 晨光鳴叫 水面反光 閃亮大螯
habitat|花園守衛 花園醫生 築巢好鄰居 池塘鄰居 沙灘花園
thorn|帶電尖刺 帶刺黏液 刺叢藏身 灌溉荊棘 雙刺合擊
bat|夜空雷鳴 蝠洞沙洞 飛行編隊 溪邊夜獵 回音震螯
herb|草藥電療 神醫搭檔 種子點心 水療 海藻面膜
dark|暗夜雷光 夜裡的燈 黃昏歸巢 深海守護 影子大螯
poison|毒電鏈 以毒攻毒 -嗆到咳嗽 稀釋毒霧 毒刺螯
music|電音節拍 黏黏舞步 麻雀合唱 水中芭蕾 敲擊樂手
sleep|夢中閃電 搖籃沙洞 樹上打盹 水床 -吵醒了
grav|磁暴落雷 沉沉黏液 引力滑翔 漲潮守護 重力巨螯
blues|藍調電流 溫柔夜曲 清晨藍調 雨夜藍調 慢板螯舞
rock|電吉他手 沙洞演唱會 高音主唱 水鼓手 螯夾響板
scare|會發電的稻草人 沙地稻草人 田間好友 水田守衛 揮螯嚇蟲
monitor|雷電定位 觀察日記 空中偵察 水質監測 弱點夾擊
dust|靜電粉塵 沙粉黏漿 沙浴粉 泥粉面膜 磨砂螯
sonar|雷聲回響 沙洞回聲 清晨鳴唱 水下聲納 低音夾擊
medic|心臟電擊 醫院院長 救護小隊 急救生理水 骨科醫生
vacuum|電漿渦流 吸塵黏毯 上升氣流 水龍捲 氣旋螯擊
magnet|電磁脈衝 磁力沙堡 磁場導航 磁化水 磁力夾
`.trim().split('\n').forEach(l => {
  const [k, ns] = l.split('|'), T = GD.TOWERS[k], el = ['habitat', 'natural', 'sticky', 'thorn'].includes(k) ? 'plant' : { poison: 'weak', music: 'sonic', blues: 'sonic', rock: 'sonic', sleep: 'psy', scare: 'psy', monitor: 'light', oil: 'earth', grav: 'mag' }[k] || T.el;
  ns.split(' ').forEach((n0, i) => {
    const id = ['eelA', 'eelB', 'mochi', 'biscuit', 'dot'][i], bad = n0[0] === '-', n = n0.replace('-', ''), bonus = bad ? 'dmg*0.85' : 'dmg*1.2; el:' + el + '; ' + GD.TH_FX[id];
    GD.INTERACTIONS['th:' + k + '+' + id] = { n, em: bad ? '⚠️' : T.em, trigger: GD.HEROES[id].n + '站在' + T.n + '旁邊', d: GD.bonusTxt(bonus), bonus };
  });
});

/* ---------- 關卡奇效組合(補充;不改關卡資料) ----------
 * n1~n36 普通第幾關、h1~h36 困難第幾關;場上湊齊就 ×GD.COMBO_K(guard_fx.js)。 */
GD.LVCOMBO = {
  n1: [['water', 'thorn'], ['quake', 'water']], n2: [['light', 'bat'], ['bat', 'thorn']], n3: [['dust', 'heat'], ['quake', 'sonar']],
  n4: [['quake', 'magnet'], ['wind', 'bat']], n5: [['elec', 'medic'], ['light', 'bat']], n6: [['water', 'quake'], ['quake', 'magnet']],
  n7: [['water', 'quake'], ['water', 'magnet']], n8: [['water', 'dust'], ['natural', 'light']], n9: [['water', 'quake'], ['water', 'magnet']],
  n10: [['water', 'natural'], ['cold', 'magnet']], n11: [['water', 'quake'], ['natural', 'scare']], n12: [['natural', 'thorn'], ['heat', 'quake']],
  n13: [['elec', 'cold', 'medic'], ['sleep', 'light']], n14: [['sonar', 'magnet', 'elec'], ['natural', 'thorn', 'light']], n15: [['cold', 'sonar', 'heat'], ['light', 'magnet', 'medic']],
  n16: [['elec', 'natural', 'magnet'], ['natural', 'thorn', 'elec']], n17: [['sonar', 'cold', 'rock'], ['dust', 'water']], n18: [['heat', 'magnet', 'monitor'], ['elec', 'cold', 'medic']],
  n19: [['elec', 'dark', 'medic'], ['water', 'light', 'medic']], n20: [['wind', 'natural', 'light'], ['natural', 'light', 'medic']], n21: [['water', 'light', 'medic'], ['elec', 'rock', 'medic']],
  n22: [['sonar', 'elec', 'rock'], ['cold', 'light', 'heat']], n23: [['light', 'cold', 'medic'], ['scare', 'heat']], n24: [['water', 'cold', 'light'], ['elec', 'rock', 'medic']],
  n25: [['water', 'quake', 'grav'], ['elec', 'magnet', 'rock']], n26: [['elec', 'sonar', 'water'], ['sonar', 'magnet', 'rock']], n27: [['water', 'grav', 'natural'], ['sonar', 'magnet', 'rock']],
  n28: [['elec', 'water', 'rock'], ['natural', 'thorn', 'wind']], n29: [['water', 'thorn', 'sonar'], ['sonar', 'wind', 'rock']], n30: [['elec', 'sonar', 'water'], ['wind', 'grav', 'natural']],
  n31: [['thorn', 'dust', 'vacuum'], ['sonar', 'cold', 'rock']], n32: [['natural', 'thorn', 'sticky'], ['natural', 'sticky', 'water']], n33: [['natural', 'thorn', 'elec'], ['heat', 'wind', 'poison']],
  n34: [['dark', 'poison', 'bat'], ['monitor', 'elec']], n35: [['dust', 'thorn', 'vacuum'], ['natural', 'sticky', 'wind']], n36: [['wind', 'dust', 'cold'], ['heat', 'bat', 'rock']],
  h1: [['natural', 'quake'], ['water', 'magnet']], h2: [['wind', 'natural'], ['light', 'bat']], h3: [['quake', 'magnet'], ['wind', 'natural']],
  h4: [['light', 'magnet'], ['magnet', 'medic']], h5: [['water', 'natural'], ['wind', 'bat']], h6: [['quake', 'magnet'], ['wind', 'natural']],
  h7: [['quake', 'magnet'], ['cold', 'grav']], h8: [['water', 'quake'], ['quake', 'magnet']], h9: [['water', 'magnet'], ['quake', 'magnet']],
  h10: [['water', 'natural'], ['wind', 'bat']], h11: [['cold', 'grav'], ['natural', 'quake']], h12: [['natural', 'thorn'], ['thorn', 'magnet']],
  h13: [['thorn', 'magnet', 'light'], ['elec', 'natural', 'magnet']], h14: [['light', 'magnet', 'medic'], ['oil', 'heat']], h15: [['natural', 'thorn', 'elec'], ['light', 'cold', 'medic']],
  h16: [['thorn', 'magnet', 'light'], ['elec', 'natural', 'magnet']], h17: [['sonar', 'cold', 'rock'], ['dust', 'water']], h18: [['cold', 'wind', 'heat'], ['vacuum', 'cold']],
  h19: [['water', 'light', 'medic'], ['cold', 'sonar', 'heat']], h20: [['natural', 'bat', 'wind'], ['light', 'medic', 'vacuum']], h21: [['heat', 'light', 'rock'], ['water', 'light', 'medic']],
  h22: [['light', 'bat', 'medic'], ['music', 'water']], h23: [['heat', 'natural', 'vacuum'], ['scare', 'heat']], h24: [['water', 'cold', 'elec'], ['heat', 'sonar', 'rock']],
  h25: [['quake', 'dust', 'rock'], ['water', 'elec', 'grav']], h26: [['elec', 'sonar', 'water'], ['sonar', 'magnet', 'rock']], h27: [['elec', 'natural', 'rock'], ['sonar', 'magnet', 'rock']],
  h28: [['elec', 'natural', 'rock'], ['sonar', 'magnet', 'rock']], h29: [['natural', 'thorn', 'magnet'], ['water', 'thorn', 'sonar']], h30: [['elec', 'water', 'rock'], ['sonar', 'magnet', 'rock']],
  h31: [['sticky', 'poison', 'rock'], ['natural', 'sticky', 'poison']], h32: [['dust', 'thorn', 'vacuum'], ['natural', 'sticky', 'elec']], h33: [['cold', 'wind', 'medic'], ['habitat', 'water']],
  h34: [['dark', 'poison', 'bat'], ['monitor', 'elec']], h35: [['dust', 'thorn', 'vacuum'], ['sticky', 'bat', 'sonar']], h36: [['poison', 'dust', 'rock'], ['cold', 'sonar', 'heat']]
};
/** 這一關全部的奇效組合(關卡自己的 + 補充的) */
GD.lvCombos = L => { const L0 = L.src || L, i = (GD.LV || []).indexOf(L0), j = (GD.LVH || []).indexOf(L0), x = GD.LVCOMBO[i >= 0 ? 'n' + (i + 1) : j >= 0 ? 'h' + (j + 1) : ''] || []; return (L.combo || []).concat(x.map(t => ({ t, x: 1 }))); };

/* ---------- 補給箱 ----------
 * 每波攻勢打完(後面還有)抽 3 張,選 1 張,也可以都不要;只有這一關有效,不進存檔。圖在 img/guard/cards/<id>.webp(tools/card_art.js 畫的)。
 * { id, n 名稱(成語,20 張不重複,意思要對得上功能,不能有貶義), y 成語的白話意思, em 圖示(圖還沒載好時用), t 類型, d 效果, tip? 選了以後怎麼用, can?(W) 現在抽得到嗎, fn(W) 選了 }
 * W.hand = 現在能選的 3 張(null = 選過了或沒有);W.cards = 這一關選過的(不會再抽到);W.nx = 下一波才有的變化,開打時套用、打完還原。
 * 亂數另開一條 W.rnd2,照關卡算:同一關重來抽到的一樣,而且不會動到 W.rnd 的結果。 */
GD.CARD_T = { tool: ['🧰', '工具', '#e6f7e0'], swap: ['⚖️', '交換', '#fff3d0'], dare: ['🚩', '挑戰', '#ffe3d6'], sc: ['🏫', '流派', '#efe6ff'] };
/** 這一關的塔、機關加成(借用科技樹的鍵);場上的塔馬上重算 */
const gcTk = (W, o) => { W.tk = Object.assign({}, W.tk); Object.entries(o).forEach(([k, v]) => { W.tk[k] = (W.tk[k] || 0) + v; }); W.towers.forEach(t => { t.stat = GD.tstat(t, W); }); W._lkK = null; };
const gcNx = (W, o) => { W.nx = Object.assign(W.nx || {}, o); };
GD.DRAFT = [
  { id: 'bench', n: '一鳴驚人', y: '第一次出場就很厲害', em: '🔨', t: 'tool', d: '下一座塔直接從第 2 級開始', fn: W => { W.bench = 1; } },
  { id: 'van', n: '喬遷之喜', y: '祝賀別人搬到新家', em: '🚚', t: 'tool', d: '免費搬一座塔', tip: '點一座塔,按「🚚 搬家」', can: W => W.towers.length > 0, fn: W => { W.van = 1; } },
  { id: 'battery', n: '蓄勢待發', y: '力氣存滿了,隨時可以出發', em: '🔋', t: 'tool', d: '路上的機關馬上充好,這一關充電快 25%', can: W => W.fields.length > 0, fn: W => { gcTk(W, { fieldCd: .25 }); W.fields.forEach(f => { f.st = 'ready'; f.t = 0; }); } },
  { id: 'ticket', n: '事半功倍', y: '花一半的力氣,得到加倍的成果', em: '🎟️', t: 'tool', d: '下一次升級半價', can: W => W.towers.some(t => t.lv < GD.maxLv(t)), fn: W => { W.ticket = 1; } },
  { id: 'scope', n: '高瞻遠矚', y: '看得很遠,想得也很遠', em: '🔭', t: 'tool', d: '這一關全部的塔看得遠 5%', fn: W => gcTk(W, { 'rng.all': .05 }) },
  { id: 'snack', n: '生龍活虎', y: '很有活力,精神很好', em: '🍙', t: 'tool', d: '英雄力氣回滿,大絕招能量 +30', can: W => W.heroes.some(h => h.rest > 0 || h.hp < h.D.hp || h.en < 100), fn: W => W.heroes.forEach(h => { h.rest = 0; h.hp = h.D.hp; h.en = Math.min(100, h.en + 30); }) },
  { id: 'recycle', n: '完璧歸趙', y: '東西完整還給主人', em: '♻️', t: 'tool', d: '到下一波開始前,賣塔拿回全部的錢', can: W => W.towers.length > 0, fn: W => { W.recycle = 1; } },
  { id: 'shovel', n: '多多益善', y: '越多越好', em: '🕳️', t: 'tool', d: '這一關路上的機關多放 1 個', tip: '點路就可以放機關', fn: W => { W.mod.field++; } },
  { id: 'loan', n: '雪中送炭', y: '在最需要的時候來幫忙', em: '💳', t: 'swap', d: '現在拿 🏅120;下一波的獎勵少一半', fn: W => { W.gold += 120; gcNx(W, { gold: .5 }); } },
  { id: 'heart', n: '互通有無', y: '拿自己有的,換自己缺的', em: '💗', t: 'swap', d: '現在拿 🏅150;家少 1 顆心', can: W => W.hearts >= 3, fn: W => { W.gold += 150; W.hearts--; W.maxHearts--; } },
  { id: 'slow', n: '穩紮穩打', y: '一步一步,做得又穩又好', em: '🐌', t: 'swap', d: '這一關塔的攻擊 +20%;攻擊變慢 10%', fn: W => gcTk(W, { 'dmg.all': .2, 'rate.all': -.1 }) },
  { id: 'near', n: '全神貫注', y: '把心思全放在一件事上', em: '🎯', t: 'swap', d: '這一關塔的攻擊 +12%;看得到的範圍少 10%', fn: W => gcTk(W, { 'dmg.all': .12, 'rng.all': -.1 }) },
  { id: 'swarm', n: '以寡敵眾', y: '人少也勇敢面對人多的一方', em: '🐜', t: 'dare', d: '下一波多 25% 隻,獎勵多 50%', fn: W => gcNx(W, { more: .25, gold: 1.5 }) },
  { id: 'strong', n: '勢均力敵', y: '兩邊的力量差不多', em: '💪', t: 'dare', d: '下一波害蟲的前進力多 20%,獎勵多 40%', fn: W => gcNx(W, { hp: 1.2, gold: 1.4 }) },
  { id: 'rush', n: '快馬加鞭', y: '已經很快了,還要更快', em: '👟', t: 'dare', d: '下一波害蟲走快 15%,獎勵多 40%', fn: W => gcNx(W, { rush: 1.15, gold: 1.4 }) },
  { id: 'holiday', n: '養精蓄銳', y: '好好休息,把精神存滿', em: '🏖️', t: 'dare', d: '下一波英雄在家休息,獎勵多 50%', can: W => W.heroes.length > 0, fn: W => gcNx(W, { holi: 1, gold: 1.5 }) },
  { id: 'mix', n: '千變萬化', y: '變化非常多', em: '🧪', t: 'sc', d: '理化派:換元素的加成從 20% 變 30%', can: W => W.mod.swap > 0, fn: W => { W.mod.swap += .1; } },
  { id: 'carpet', n: '守望相助', y: '鄰居互相照顧、幫忙', em: '🌼', t: 'sc', d: '生態派:離遠一點的塔也算「旁邊的塔」', can: W => !!W.mod.herd, fn: W => { W.herdR = GD.HERD_R + 30; W.towers.forEach(t => { t._hdK = null; }); } },
  { id: 'chair', n: '虛位以待', y: '留著位子,等厲害的人來', em: '🪑', t: 'sc', d: '奇幻派:座位多 1 個;空位加成少 2%', can: W => W.mod.focus > 0, fn: W => { W.mod.seats++; W.mod.focus -= .02; } },
  { id: 'notebook', n: '積少成多', y: '一點一點存,就會變很多', em: '📒', t: 'sc', d: '防治派:每一種狀態的加成從 8% 變 11%', can: W => !!W.mod.stack, fn: W => { W.mod.stack = [W.mod.stack[0] + .03, W.mod.stack[1]]; } }
];
GD.card = id => GD.DRAFT.find(c => c.id === id);
/** 照關卡算種子(同一關永遠一樣) */
const gcSeed = L => { let h = 0x5bd1e995; for (const c of L.map + '|' + (L.hard ? 1 : 0) + JSON.stringify(L.waves)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
/** 選手上的一張;不能選回傳 false */
GD.pickCard = (W, id) => { if (!W.hand || !W.hand.includes(id)) return false; W.hand = null; (W.cards = W.cards || []).push(id); GD.card(id).fn(W); return true; };
GD.ON.brk.push(W => {
  const o = W.now; if (o) {      // 上一波的變化還原
    if (o.gold) W.mod.gold /= o.gold; if (o.hp) W.hpK /= o.hp; if (o.rush) W.rushK = 1; if (o.holi) W.heroes.forEach(h => { h.rest = 0; h.off = 0; h.hp = h.D.hp; }); W.now = null;
  }
  W.rnd2 = W.rnd2 || GD.rnd(gcSeed(W.L)); const l = GD.DRAFT.map(c => [W.rnd2(), c]).sort((a, b) => a[0] - b[0]).map(x => x[1]);      // 每次都抽同樣多次亂數:選不選、選哪張,不影響後面的順序
  W.hand = l.filter(c => !(W.cards || []).includes(c.id) && (!c.can || c.can(W))).slice(0, 3).map(c => c.id);
});
GD.ON.atk.push(W => {
  W.hand = null; W.recycle = 0; const o = W.now = W.nx || null; W.nx = null; if (!o) return;
  if (o.gold) W.mod.gold *= o.gold; if (o.rush) W.rushK = o.rush; if (o.holi) W.heroes.forEach(h => { h.rest = 1e6; h.off = 1; W.pests.forEach(p => { if (p.eng === h) p.eng = null; }); });
  if (o.hp) W.hpK *= o.hp;
  if (o.more) { const g = W.queue.filter(q => !q.boss), n = Math.ceil(g.length * o.more); for (let i = 0; i < n; i++) { const q = g[Math.floor((i + .5) * g.length / n)]; W.queue.push(Object.assign({}, q, { at: q.at + .4 })); } W.queue.sort((a, b) => a.at - b.at); }
});
