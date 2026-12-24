'use strict';
/* ===== 害蟲與外來種(C 階段,計畫書第 42 項)=====
   取代原本的「壞壞」。害蟲和外來種不當朋友,列在書櫃的「要小心的生物」(危害、遇到怎麼辦:不要碰、告訴大人)。
   劇情全由旁白:① 旁白說在哪裡發生什麼事(害蟲只發出聲音)→ ② 這個景點隨機一位朋友的圖彈跳閃爍(不唸名字、朋友不說話)
   → ③ 旁白說明危害與處理方式 → 過關後 ④ 旁白收尾。旁白依「景點 × 害蟲」寫:每種害蟲有自己的說法,再帶入景點名稱和那個地方的環境。 */
// hab:出現的環境;jp:日本才有(台灣景點不用)。聲音用簡單的音效代替,之後換成真實錄音
const PESTS = [
  { id: 'mikania', n: '小花蔓澤蘭', em: '🌿', kind: '外來種', hab: ['mount', 'farm'], snd: 'rustle',
    td: { hp: 110, spd: 16, atk: 0, cls: 'other', grp: '植物(藤蔓)', home: 1, reward: 18, traits: [], weak: ['natural'],
      tip: '藤蔓爬得很慢,可是力氣很多。天敵對它特別有效。',
      know: '小花蔓澤蘭的英文外號叫「一分鐘一英里」,年輕的藤一天可以長 8 到 9 公分,會爬滿樹,讓樹曬不到太陽。台灣至少在 1986 年就在屏東有紀錄。' },
    a: '一種細細的藤蔓,爬滿了樹和草,把它們蓋得密密的', b: '小花蔓澤蘭是從國外來的藤蔓,長得又快又密,會把樹蓋住,樹曬不到太陽就會慢慢枯死,所以又叫「綠色殺手」。自己亂拔常常拔不乾淨,還會再長出來。看到了不要亂拔,告訴大人,讓專業的人處理。', c: '小花蔓澤蘭的事告訴大人了,樹木又能曬到太陽了。看到不認識的植物,先告訴大人。' },
  { id: 'fireant', n: '紅火蟻', em: '🐜', kind: '外來種', hab: ['urban', 'sea'], snd: 'buzz',
    td: { hp: 9, spd: 58, atk: 3, cls: 'insect', grp: '昆蟲', home: 1, reward: 3, traits: [],
      tip: '力氣小、走得快,一次來一大群。用一次能打很多隻的塔。',
      know: '2003 年,台灣第一次在桃園和嘉義的農地發現紅火蟻,2004 年成立了「國家紅火蟻防治中心」。被牠叮到又痛又癢,有的人還會過敏。' },
    a: '地上有一堆鬆鬆的小土堆,紅紅的小螞蟻在裡面忙進忙出', b: '紅火蟻是從國外來的螞蟻,被牠叮到會又痛又癢,還會起膿包,有些人還會過敏。看到土堆和紅色的小螞蟻,不要碰、不要踩,馬上離開,告訴大人。被叮到了也要告訴大人。', c: '我們把紅火蟻的位置告訴大人了,大人會用專業的方法處理。記得:發現了不要碰,告訴大人!' },
  { id: 'applesnail', n: '福壽螺', em: '🐌', kind: '外來種', hab: ['farm', 'wet'], snd: 'plop',
    td: { hp: 36, spd: 24, atk: 4, cls: 'other', grp: '軟體動物,不是昆蟲', home: 1, reward: 8, traits: ['shell'], weak: ['natural'],
      tip: '殼很硬,大部分攻擊只扣七成;熱不怕殼,天敵對牠特別有效。',
      know: '福壽螺原本住在南美洲,1979 年被人偷偷帶進台灣當食物養,後來跑進水田。牠會在水面上的稻莖、田埂產下一團一團粉紅色的卵,大約兩個星期孵出小螺,掉進水裡。' },
    a: '水邊的植物上,有一團一團粉紅色的卵塊', b: '福壽螺是從國外來的螺,很會吃稻苗和水草,繁殖得又快又多,讓農夫很傷腦筋。粉紅色的卵塊不要碰,皮膚可能會不舒服。看到了告訴大人,請大人處理。', c: '福壽螺的卵塊告訴大人了,稻苗和水草又能好好長大了。' },
  { id: 'ibis', n: '埃及聖䴉', em: '🐦', kind: '外來種', hab: ['wet', 'sea'], snd: 'bird',
    td: { hp: 70, spd: 48, atk: 6, cls: 'other', grp: '鳥類,不是昆蟲', home: 2, reward: 16, traits: [], fly: 1,
      tip: '會飛,只打地上的塔打不到牠;進到家裡會扣 2 顆心。稻草人對牠特別有效。',
      know: '埃及聖䴉原本住在非洲。1984 年,台北關渡第一次看到野外的埃及聖䴉,可能是從私人動物園跑出來的。牠會吃鷺鷥的蛋和小鳥,讓台灣原本的鳥類有危險。' },
    a: '濕地邊有一種白身體、黑頭、黑嘴巴彎彎長長的大鳥,正在找東西吃', b: '埃及聖䴉是從國外來的大鳥,會吃別種鳥的蛋和小鳥,讓台灣原本就住在這裡的鳥類有危險。不要餵牠,也不要追牠,看到了告訴大人。', c: '埃及聖䴉的事告訴大人了,大家的鳥蛋和小鳥比較安全了。不亂餵野生動物,也是保護牠們。' },
  { id: 'giantsnail', n: '非洲大蝸牛', em: '🐌', kind: '外來種', hab: ['farm', 'urban', 'mount'], snd: 'plop',
    td: { hp: 64, spd: 26, atk: 8, cls: 'other', grp: '軟體動物,不是昆蟲', home: 1, reward: 14, traits: ['shell'],
      tip: '走得很慢,殼很硬,大部分攻擊只扣七成;熱不怕殼。',
      know: '非洲大蝸牛晚上出來吃植物。一隻蝸牛同時是爸爸也是媽媽,不過還是要兩隻交配才會生蛋,一次在土裡產下 50 到 200 顆卵。牠可能帶有寄生蟲,不能摸,更不能生吃。' },
    a: '花圃的葉子被咬得破破爛爛,旁邊有一隻比拳頭還大的蝸牛', b: '非洲大蝸牛是從國外來的,胃口很大,會吃很多植物。牠身上可能有寄生蟲,不要用手去摸。看到了告訴大人,請大人用工具處理。', c: '非洲大蝸牛告訴大人了,植物不會再被吃光了。摸過小動物,別忘了好好洗手。' },
  { id: 'slider', n: '巴西龜', em: '🐢', kind: '外來種', hab: ['wet', 'urban', 'farm'], snd: 'plop',
    td: { hp: 90, spd: 28, atk: 9, cls: 'other', grp: '爬蟲類,不是昆蟲', home: 1, reward: 16, traits: ['shell'],
      tip: '走得慢、殼很硬,大部分攻擊只扣七成;熱不怕殼。',
      know: '巴西龜(紅耳龜)原本是寵物,被棄養、放生以後在野外越來越多,被列為「全球百大入侵種」之一。牠會和本地的烏龜搶食物、產卵的地方和曬太陽的位置。' },
    a: '池塘邊的石頭上,擠滿了曬太陽的烏龜,有些烏龜脖子旁邊有紅紅的斑塊', b: '巴西龜原本是寵物,被人放進池塘以後,搶走了台灣原生烏龜的食物和曬太陽的位置。所以家裡的寵物不能隨便放生,放生反而會傷害大自然。看到了告訴大人。', c: '巴西龜的事告訴大人了。記住:寵物養了就要負責到底,不隨便放生。' },
  { id: 'tilapia', n: '吳郭魚', em: '🐟', kind: '外來種', hab: ['wet', 'farm'], snd: 'plop',
    td: { hp: 28, spd: 52, atk: 3, cls: 'other', grp: '魚類,不是昆蟲', home: 1, reward: 6, traits: [], aqua: 1,
      tip: '只走水道,游得很快,一次來一大群。',
      know: '吳郭魚原產非洲。1946 年,吳振輝和郭啟彰把魚苗從新加坡帶回台灣,大家為了紀念他們,叫牠「吳郭魚」,現在也叫「台灣鯛」。' },
    a: '水裡有好多好多一樣的魚,把水面攪得波波響', b: '吳郭魚是從國外來的魚,生很多小魚,會跟原本住在這裡的魚搶食物和地方。不能把魚隨便丟進河裡或池塘。看到有人放魚,要告訴大人。', c: '我們把吳郭魚的事告訴大人了。魚不亂放,小河裡的原生魚才有家。' },
  { id: 'armyworm', n: '斜紋夜盜蟲', em: '🐛', kind: '害蟲', hab: ['farm'], snd: 'rustle',
    td: { hp: 26, spd: 46, atk: 4, cls: 'insect', grp: '昆蟲(斜紋夜蛾的幼蟲)', home: 1, reward: 7, traits: ['photo', 'night'], weak: ['natural'],
      tip: '晚上才出來,走得快;會被燈光吸過去,天敵對牠特別有效。',
      know: '斜紋夜盜蟲是斜紋夜蛾的幼蟲,吃很多種植物,食量很大;葉子不夠吃的時候,會成群爬到別的田,甚至爬過馬路。農夫會用性費洛蒙誘捕器抓成蟲。' },
    a: '菜園裡的葉子被咬出一個一個洞,到了晚上,有小小的蟲在葉子上爬', b: '斜紋夜盜蟲晚上出來吃蔬菜葉子,吃得又多又快,菜就長不好了。農夫會常常檢查、想辦法趕走牠們。我們不要自己去碰蟲和農藥,看到了告訴大人。', c: '斜紋夜盜蟲的事告訴農夫了,菜園又能長出好吃的菜了。' },
  { id: 'melonfly', n: '瓜實蠅', em: '🪰', kind: '害蟲', hab: ['farm'], snd: 'buzz',
    td: { hp: 12, spd: 66, atk: 2, cls: 'insect', grp: '昆蟲', home: 1, reward: 4, traits: [], fly: 1,
      tip: '會飛、飛得很快,一次來一大群;只打地上的塔打不到牠。',
      know: '瓜實蠅的媽媽用尾巴尖尖的產卵管刺進嫩嫩的瓜果,把卵產在果肉裡;孵出來的小蟲在裡面吃,瓜果就爛掉了。' },
    a: '果園裡嗡嗡嗡的,有一種小小的蒼蠅繞著瓜果飛來飛去', b: '瓜實蠅會把卵產在瓜果裡面,小蟲孵出來就在果肉裡面吃,果子就會爛掉、掉下來。所以農夫會把受傷、掉在地上的果子清掉。不要撿掉在地上的壞果子來吃,看到了告訴大人。', c: '瓜實蠅的事告訴農夫了,瓜果就能長得又大又甜。' },
  { id: 'litchibug', n: '荔枝椿象', em: '🪲', kind: '害蟲', hab: ['mount', 'farm'], snd: 'buzz',
    td: { hp: 46, spd: 32, atk: 6, cls: 'insect', grp: '昆蟲', home: 1, reward: 10, traits: [], weak: ['natural'],
      tip: '外殼硬,會攻擊英雄。天敵對牠特別有效。',
      know: '荔枝椿象受到驚嚇會噴出臭液,對眼睛和皮膚有腐蝕性,所以不能用手抓。' },
    a: '樹枝上停著一隻大大的椿象,正在吸樹的汁液', b: '荔枝椿象是外來入侵害蟲,主要吸食荔枝與龍眼樹汁液,受驚擾時會噴出具腐蝕性的臭液,接觸皮膚或眼睛會造成灼傷刺痛。切勿徒手捕捉或搖晃樹枝,發現時應保持距離並通知大人處理。不要用手抓牠、不要用力搖樹,看到了告訴大人。', c: '荔枝椿象的事告訴大人了,果樹又能好好結果。看到不認識的蟲,離遠一點。' },
  { id: 'hornet', n: '虎頭蜂', em: '🐝', kind: '要小心', hab: ['mount', 'urban'], snd: 'buzz',
    td: { hp: 32, spd: 72, atk: 10, cls: 'insect', grp: '昆蟲', home: 1, reward: 12, traits: [], fly: 1,
      tip: '會飛、飛得最快,咬人很痛;只打地上的塔打不到牠。',
      know: '虎頭蜂被打擾時,會放出一種叫「警戒費洛蒙」的氣味,通知同伴一起來保護蜂巢,所以打一隻可能引來一群。' },
    a: '屋簷下、樹枝間,有一個圓圓大大的蜂窩,聽得到嗡嗡嗡的聲音', b: '虎頭蜂受到驚擾會攻擊人,被叮到很痛,有的人還會過敏。遇到的時候不要揮打、不要追牠、不要大叫,慢慢低著頭離開,再告訴大人。萬一牠們追過來,用衣服護住頭和臉,趕快跑開。', c: '虎頭蜂窩告訴大人了,大人會請專業的人處理。記住:看到蜂窩,安靜、慢慢走開。' },
  { id: 'bass', n: '大口黑鱸', em: '🐟', kind: '外來種', jp: 1, hab: ['wet', 'mount'], snd: 'plop',
    td: { hp: 75, spd: 46, atk: 8, cls: 'other', grp: '魚類,不是昆蟲', home: 1, reward: 15, traits: [], aqua: 1,
      tip: '只走水道,游得快、力氣又多。',
      know: '1925 年,有人把大口黑鱸從美國帶到日本箱根的蘆之湖放流,後來被到處亂放,2001 年日本每個都道府縣都找得到牠。牠會吃很多小魚小蝦。' },
    a: '湖面一下子起了好大的水花,是一種兇猛的魚在追小魚', b: '大口黑鱸是從國外來的魚,會吃很多小魚小蝦,讓湖裡原本的魚越來越少。在日本,牠是被規定不能隨便放生或搬走的「特定外來生物」。看到有人亂放魚,要告訴大人。', c: '大口黑鱸的事告訴大人了。魚不能亂放,湖裡的小魚才有家。' },
  { id: 'raccoon', n: '浣熊', em: '🦝', kind: '外來種', jp: 1, hab: ['mount', 'urban', 'farm'], snd: 'rustle',
    td: { hp: 120, spd: 46, atk: 10, cls: 'other', grp: '哺乳類,不是昆蟲', home: 1, reward: 20, traits: ['night'],
      tip: '晚上出來,走得快、力氣很多,咬人很痛。',
      know: '浣熊原本住在北美洲,晚上出來活動,前腳像手一樣靈巧,會打開裝食物的盒子。日本在 1962 年第一次發現逃出來的浣熊在野外生活;後來卡通讓浣熊變成熱門寵物,很多被棄養或逃走,就越來越多。' },
    a: '晚上,有一隻戴著黑眼罩的動物在翻垃圾桶,還偷吃田裡的作物', b: '浣熊原本住在北美洲,是被當成寵物帶到日本的,後來跑出去變成野生的。牠會吃農作物、住進老房子,還可能帶著疾病。看起來很可愛,但是不要靠近、不要餵,告訴大人。', c: '浣熊的事告訴大人了。可愛的野生動物也不能亂碰、亂餵。' },
  { id: 'redback', n: '赤背蜘蛛', em: '🕷️', kind: '外來種', jp: 1, hab: ['urban', 'sea'], snd: 'buzz',
    td: { hp: 28, spd: 30, atk: 12, cls: 'other', grp: '蛛形綱,不是昆蟲', home: 1, reward: 12, traits: [],
      tip: '走得慢、力氣小,可是咬人非常痛,英雄要小心。',
      know: '赤背蜘蛛原本住在澳洲,1995 年第一次在日本大阪被發現,現在日本大部分的縣都有。牠喜歡躲在陰暗、沒人碰的縫隙裡,母蜘蛛的毒比較強。不要把手伸進看不見的地方。' },
    a: '水溝蓋下面、長椅底下的陰暗角落,有一隻黑色的蜘蛛,背上有紅色的條紋', b: '赤背蜘蛛原本住在澳洲,後來跟著貨物來到日本。牠有毒,喜歡躲在陰暗的縫隙裡。不要用手去翻石頭、水溝蓋或長椅底下,看到了不要碰,告訴大人。', c: '赤背蜘蛛的事告訴大人了。去外面玩,不要把手伸進看不見的小縫裡。' }
];
const PEST_WHERE = { mount: '山林裡', farm: '田園邊', wet: '水邊', sea: '海邊', urban: '街上' };
function locHabs(l) {
  const t = l.n + (l.blurb || ''), h = [];
  if (/山|森林|林|瀑布|峽谷|溫泉|高原|牧場|步道|嶺/.test(t)) h.push('mount');
  if (/農場|茶|田|果園|稻|花圃|薰衣草|花海|蔥|莊園/.test(t)) h.push('farm');
  if (/濕地|沼|溪|河|湖|潭|池|運河|水庫|瀑布/.test(t)) h.push('wet');
  if (/海|港|灣|島|碼頭|沙灘|漁|岬|礁/.test(t)) h.push('sea');
  if (/夜市|老街|廟|寺|神社|博物館|動物園|車站|大樓|公園|城|塔|橋|街|都|商店/.test(t)) h.push('urban');
  return h.length ? h : ['urban'];
}
const pestFor = l => {   // 每個景點固定一種:先挑符合環境(日本景點才有日本專屬)的,再用編號輪流,不會每個景點都一樣
  const hs = locHabs(l), jp = isJapanLoc(l), ok = PESTS.filter(p => (!p.jp || jp) && p.hab.some(h => hs.includes(h)));
  const pool = ok.length ? ok : PESTS.filter(p => !p.jp || jp);
  return pool[LOCS.indexOf(l) % pool.length];
};
const whereOf = l => { const hs = locHabs(l), p = pestFor(l); const h = p.hab.find(x => hs.includes(x)) || hs[0]; return PEST_WHERE[h] || '附近'; };
const narr = (t) => ['🧭', '旁白', t, null];
const pestIntro = l => { const p = pestFor(l); return `在${l.n}的${whereOf(l)},出現了一件事:${p.a}。那是${p.n}。`; };
const pestExplain = l => { const p = pestFor(l); return `${p.n}是一種${p.kind === '要小心' ? '要小心的生物' : p.kind}。${p.b}`; };
locPre = function (l) { return [narr(pestIntro(l)), narr(pestExplain(l))]; };
LOCS.forEach(l => { l.post = [narr(pestFor(l).c)]; });   // 過關後,旁白收尾(原本「壞壞」的台詞全部換掉)
VOICE_OF_NAME['旁白'] = 'guide';

// 閃爍的朋友:這個景點隨機一位朋友的圖彈跳閃爍(不唸名字、朋友不說話)
function friendFlash(l, cb) {
  const fs = (l.friends || []).filter(f => FRIENDS[f]); if (!fs.length) return cb();
  const f = fs[Math.floor(Math.random() * fs.length)], o = document.createElement('div'); o.className = 'overlay'; o.style.background = 'rgba(30,20,50,.45)';
  o.innerHTML = `<style>@keyframes pfl{0%,100%{transform:translateY(0) scale(1);opacity:1}25%{transform:translateY(-40px) scale(1.15);opacity:.3}50%{transform:translateY(0) scale(1);opacity:1}75%{transform:translateY(-30px) scale(1.1);opacity:.4}}</style><div style="position:absolute;left:0;right:0;top:230px;text-align:center;animation:pfl 1.8s ease-in-out">${face(f, 230)}</div>`;
  stage.appendChild(o); tone(520, .1, 'triangle', .08); setTimeout(() => tone(440, .1, 'triangle', .08), 400); setTimeout(() => { o.remove(); cb(); }, 1900);
}
function pestSound(p) {   // 簡單音效代替真實聲音(之後換成真實錄音)
  ({ buzz: () => { for (let i = 0; i < 6; i++) setTimeout(() => tone(180 + (i % 2) * 30, .08, 'sawtooth', .04), i * 90); }, rustle: () => { for (let i = 0; i < 5; i++) setTimeout(() => tone(900 + Math.random() * 600, .04, 'square', .02), i * 70); }, plop: () => { tone(300, .1, 'sine', .08); setTimeout(() => tone(200, .12, 'sine', .06), 120); }, bird: () => { tone(900, .1, 'sine', .06); setTimeout(() => tone(1100, .1, 'sine', .06), 140); } }[p.snd] || (() => { }))();
}
function pestPre(l, cb) {   // ① 旁白說發生什麼事 → ② 朋友閃爍 → ③ 旁白說明危害與處理方式
  const p = pestFor(l), S_ = (S.pests = S.pests || {});
  pestSound(p);
  dialog([narr(pestIntro(l))], () => friendFlash(l, () => dialog([narr(pestExplain(l))], () => {
    if (!S_[p.id]) { S_[p.id] = 1; save(); toast('📕 「要小心的生物」書裡多了:' + p.n, 3200); }
    cb();
  })));
}
runLevel = function (loc) {
  if (S.resume && S.resume.loc === loc.id) return _rl(loc);
  arrival(loc, () => pestPre(loc, () => advMenu(loc)));
};

/* ---------- 書櫃的「要小心的生物」 ---------- */
function pestBook() {
  const P = S.pests || {}, got = PESTS.filter(p => P[p.id]).length;
  overlay('要小心的生物', `<div class="row" style="background:#fff7d6;display:block;font-size:22px">${zh('這些生物不是朋友。遇到的時候:不要碰、離遠一點、告訴大人。')} ${zh(got + ' / ' + PESTS.length)}</div>` + PESTS.map(p => {
    const k = P[p.id];
    return `<div class="row" style="display:block;${k ? '' : 'opacity:.5'}"><span style="font-size:44px">${k ? imgE('guard/pests/' + p.id + '.webp', 'width:84px;height:66px;object-fit:contain;vertical-align:middle', p.em) : '❔'}</span> ${zh(k ? p.n : '還沒遇到')} ${k ? `<small style="color:#c0392b">${zh(p.kind)}</small><div style="margin-top:4px">${zh(p.b)}</div>` : `<div style="color:#8a6a2a">${zh('出門冒險,有機會遇到')}</div>`}</div>`;
  }).join(''));
}
