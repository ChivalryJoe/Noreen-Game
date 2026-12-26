'use strict';
/* ===== 害蟲與外來種(C 階段,計畫書第 42 項)=====
   取代原本的「壞壞」。害蟲和外來種不當朋友,列在書櫃的「要小心的生物」(危害、遇到怎麼辦:不要碰、告訴大人)。
   劇情全由旁白:① 旁白說發生什麼事(害蟲只發出聲音)→ ② 這個景點隨機一位朋友的圖彈跳閃爍(不唸名字、朋友不說話)
   → ③ 旁白說明危害與處理方式 → 過關後 ④ 旁白收尾。
   只在 PEST_AT 列的景點、而且第一次去的時候演;之後改成景點頁上的「📋 觀察紀錄」。沒列的景點沒有害蟲。 */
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
    a: '水邊的植物上,有一團一團粉紅色的卵塊', b: '福壽螺是從國外來的螺,很會吃稻苗和水草,繁殖得又快又多,讓農夫很傷腦筋。粉紅色的卵塊裡有毒,螺的身上也可能有寄生蟲,都不要用手碰。碰到了要用肥皂洗手。看到了告訴大人,請大人處理。', c: '福壽螺的卵塊告訴大人了,稻苗和水草又能好好長大了。' },
  { id: 'ibis', n: '埃及聖䴉', em: '🐦', kind: '外來種', hab: ['wet', 'sea'], snd: 'bird',
    td: { hp: 70, spd: 48, atk: 6, cls: 'other', grp: '鳥類,不是昆蟲', home: 2, reward: 16, traits: [], fly: 1,
      tip: '會飛,只打地上的塔打不到牠;進到家裡會扣 2 顆心。稻草人對牠特別有效。',
      know: '埃及聖䴉原本住在非洲。1984 年,台北關渡第一次看到野外的埃及聖䴉,可能是從私人動物園跑出來的。牠會吃鷺鷥的蛋和小鳥,讓台灣原本的鳥類有危險。經過很多年的移除,現在已經剩下很少了。' },
    a: '濕地邊有一種白身體、黑頭、黑嘴巴彎彎長長的大鳥,正在找東西吃', b: '埃及聖䴉是從國外來的大鳥,會吃別種鳥的蛋和小鳥,讓台灣原本就住在這裡的鳥類有危險。不要餵牠,也不要追牠,看到了告訴大人。', c: '埃及聖䴉的事告訴大人了,大家的鳥蛋和小鳥比較安全了。不亂餵野生動物,也是保護牠們。' },
  { id: 'giantsnail', n: '非洲大蝸牛', em: '🐌', kind: '外來種', hab: ['farm', 'urban', 'mount'], snd: 'plop',
    td: { hp: 64, spd: 26, atk: 8, cls: 'other', grp: '軟體動物,不是昆蟲', home: 1, reward: 14, traits: ['shell'],
      tip: '走得很慢,殼很硬,大部分攻擊只扣七成;熱不怕殼。',
      know: '非洲大蝸牛晚上出來吃植物。一隻蝸牛同時是爸爸也是媽媽,不過通常要兩隻交配才會生蛋,一次可以在土裡產下一兩百顆卵。牠可能帶有寄生蟲,不能摸,更不能生吃。' },
    a: '花圃的葉子被咬得破破爛爛,旁邊有一隻殼又尖又長的大蝸牛', b: '非洲大蝸牛是從國外來的,胃口很大,會吃很多植物。牠身上可能有寄生蟲,不要用手去摸。看到了告訴大人,請大人用工具處理。', c: '非洲大蝸牛告訴大人了,植物不會再被吃光了。不要用手摸蝸牛,不小心碰到了,馬上用肥皂把手洗乾淨。' },
  { id: 'slider', n: '巴西龜', em: '🐢', kind: '外來種', hab: ['wet', 'urban', 'farm'], snd: 'plop',
    td: { hp: 90, spd: 28, atk: 9, cls: 'other', grp: '爬蟲類,不是昆蟲', home: 1, reward: 16, traits: ['shell'],
      tip: '走得慢、殼很硬,大部分攻擊只扣七成;熱不怕殼。',
      know: '巴西龜(紅耳龜)原本是寵物,被棄養、放生以後在野外越來越多,被列為「全球百大入侵種」之一。牠會和本地的烏龜搶食物、產卵的地方和曬太陽的位置。' },
    a: '池塘邊的石頭上,擠滿了曬太陽的烏龜,有些烏龜脖子旁邊有紅紅的斑塊', b: '巴西龜原本是寵物,被人放進池塘以後,搶走了台灣原生烏龜的食物和曬太陽的位置。所以家裡的寵物不能隨便放生,放生反而會傷害大自然。看到了告訴大人。', c: '巴西龜的事告訴大人了。記住:寵物養了就要負責到底,不隨便放生。' },
  { id: 'tilapia', n: '吳郭魚', em: '🐟', kind: '外來種', hab: ['wet', 'farm'], snd: 'plop',
    td: { hp: 28, spd: 52, atk: 3, cls: 'other', grp: '魚類,不是昆蟲', home: 1, reward: 6, traits: [], aqua: 1,
      tip: '只走水道,游得很快,一次來一大群。',
      know: '吳郭魚原產非洲。1946 年,吳振輝和郭啟彰把魚苗從新加坡帶回台灣,大家為了紀念他們,叫牠「吳郭魚」。後來養殖改良的吳郭魚,又取名叫「台灣鯛」。' },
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
    a: '瓜園裡嗡嗡嗡的,有一種小小的蒼蠅繞著瓜飛來飛去', b: '瓜實蠅會把卵產在瓜果裡面,小蟲孵出來就在果肉裡面吃,果子就會爛掉、掉下來。所以農夫會把受傷、掉在地上的果子清掉。不要撿掉在地上的壞果子來吃,看到了告訴大人。', c: '瓜實蠅的事告訴農夫了,瓜果就能長得又大又甜。' },
  { id: 'litchibug', n: '荔枝椿象', em: '🪲', kind: '外來種', hab: ['mount', 'farm'], snd: 'buzz',
    td: { hp: 46, spd: 32, atk: 6, cls: 'insect', grp: '昆蟲', home: 1, reward: 10, traits: [], weak: ['natural'],
      tip: '外殼硬,會攻擊英雄。天敵對牠特別有效。',
      know: '荔枝椿象受到驚嚇會噴出臭液,對眼睛和皮膚有腐蝕性,所以不能用手抓。' },
    a: '樹枝上停著一隻大大的椿象,正在吸樹的汁液', b: '荔枝椿象是從國外來的蟲,會吸荔枝樹和龍眼樹的汁液,讓果子長不好。牠受到驚嚇會噴出臭液,碰到皮膚會刺痛,噴到眼睛更危險。不要抓牠,也不要搖樹,離遠一點,告訴大人。萬一被噴到,馬上用很多清水沖洗。', c: '荔枝椿象的事告訴大人了,果樹又能好好結果。看到不認識的蟲,離遠一點。' },
  { id: 'hornet', n: '虎頭蜂', em: '🐝', kind: '要小心', hab: ['mount', 'urban'], snd: 'buzz',
    td: { hp: 32, spd: 72, atk: 10, cls: 'insect', grp: '昆蟲', home: 1, reward: 12, traits: [], fly: 1,
      tip: '會飛、飛得最快,螫人很痛;只打地上的塔打不到牠。',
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
/* 害蟲 → 會遇到的景點(手寫,沒列到的景點沒有害蟲)。選「真的有公開紀錄」的地方;出處在每一列後面。
   括號是紀錄的範圍:地=就在那個地方、鄉=同一個鄉鎮市區、市=同一個縣市、廣=只到縣或島群。
   日本沒有瓜實蠅(沖繩在 1993 年根除:https://www.jppa.or.jp/archive/pdf/47_12_08.pdf)、荔枝椿象、埃及聖䴉、小花蔓澤蘭;
   非洲大蝸牛只在沖繩和奄美;紅火蟻只在港口被發現過;沖繩沒有浣熊。 */
const PEST_AT = {
  // 太魯閣(地)、白河(鄉)、太麻里(鄉)、水里(市)、屏東(市):https://smiletaiwan.cw.com.tw/article/4137 https://health.tvbs.com.tw/life/350197 https://www.forest.gov.tw/file/18733
  mikania: ['taroko', 'guanziling', 'zhiben', 'jiji', 'sandimen'],
  // 大溪、鶯歌、三峽、南庄、金城(鄉)、桃園(市):https://news.pts.org.tw/article/805553 https://news.ltn.com.tw/news/NewTaipei/breakingnews/3571964 https://udn.com/news/story/7324/8348597 https://udn.com/news/story/7327/9532729
  // 神戶港、大阪港(地):https://www.env.go.jp/press/press_02031.html https://www.env.go.jp/nature/dobutsu/2023hiari.html
  fireant: ['daxi', 'shimen', 'yingge', 'sanxia', 'nanzhuang', 'juguang', 'kobe', 'kaiyukan'],
  // 池上(鄉)、高雄(市)、宜蘭(市)、佐賀神埼(市):https://news.pts.org.tw/article/399454 https://news.pts.org.tw/article/440103 https://news.pts.org.tw/article/623110
  applesnail: ['chishang', 'meinong', 'ncfta', 'yoshinogari'],
  // 高美、四草(地)、東石、芳苑(鄉)、新竹(市):https://conservation.forest.gov.tw/File.aspx?fno=67051 https://udn.com/news/story/7470/9605083
  ibis: ['gaomei', 'dongshi', 'sicao', 'wanggong', 'nanliao'],
  // 光復(鄉)、沖繩、奄美(廣):https://news.pts.org.tw/article/511136 https://www.pref.kagoshima.jp/ad04/documents/58074_20170401115218-1.pdf
  giantsnail: ['guangfu', 'churaumi', 'iriomote', 'amami'],
  // 奈良猿澤池、首里龍潭(地)、金門(市):https://www.pref.nara.jp/secure/121103/hodo0523.pdf https://u-ryukyu.repo.nii.ac.jp/record/2008998 https://news.pts.org.tw/article/709303
  slider: ['nara', 'shuri', 'shuitou'],
  // 龍潭大池、鯉魚潭、別府平田川(地)、鹿兒島池田湖(廣):https://news.pts.org.tw/article/491830 https://repository.kulib.kyoto-u.ac.jp/dspace/handle/2433/227708 https://www.nies.go.jp/biodiversity/invasive/DB/detail/50360e.html
  tilapia: ['longtan', 'liyu', 'beppu', 'kagoshima'],
  // 雲林、宜蘭(市):https://news.pts.org.tw/article/374296 https://kmweb.moa.gov.tw/redirect_files.php?id=161811 https://news.ltn.com.tw/news/Hualien/breakingnews/2429885
  armyworm: ['beigang', 'xiluo', 'luodong'],
  // 高雄、花蓮(市):https://data.gov.tw/dataset/137917 https://news.ltn.com.tw/news/life/breakingnews/3988176
  melonfly: ['qishan', 'yuli'],
  // 八卦山(地)、高雄、嘉義、新竹、台中、金門(市):https://www.moa.gov.tw/ws.php?id=2506383 https://news.pts.org.tw/article/389614 https://www.cna.com.tw/postwrite/chi/427828
  litchibug: ['baguashan', 'foguang', 'hinoki', 'hccity', 'rainbow', 'guningtou'],
  // 陽明山、烏來、清境(地)、平溪、瑞芳(鄉)、栃木(廣):https://news.ltn.com.tw/news/society/breakingnews/3282612 https://udn.com/news/story/7320/9656296 https://www.pref.tochigi.lg.jp/d04/shizencyuui3003.html
  hornet: ['yangming', 'wulai', 'qingjing', 'pingxi', 'houtong', 'nikko'],
  // 琵琶湖、蘆之湖、河口湖(地):https://www.pref.shiga.lg.jp/gf00/7242.html https://www.env.go.jp/nature/intro/4document/data/sentei/fin_bass03/ext01.pdf https://www.pref.yamanashi.jp/documents/54630/ookuchibasunitsuite.pdf
  bass: ['biwako', 'hakone', 'fuji'],
  // 鎌倉、京都(市)、北海道、茨城(廣):https://www.pref.kanagawa.jp/docs/t4i/cnt/f986/p10115.html https://www.pref.hokkaido.lg.jp/ks/skn/alien/araiguma/araiguma_top.html https://www.pref.ibaraki.jp/seikatsukankyo/kansei/chojyuhogo/araiguma.html
  raccoon: ['kamakura', 'fushimi', 'arashiyama', 'sapporo', 'kairakuen'],
  // 大阪(廣)、福岡、名古屋、高松(市):https://www.pref.osaka.lg.jp/documents/781/seakagokegumonituite2.pdf https://www.city.fukuoka.lg.jp/hofuku/seikatsueisei/life/kurashinoeisei/seakagokegumo_2_2_2_2.html https://www.pref.kagawa.lg.jp/documents/43212/puresu.pdf
  redback: ['osaka', 'fukuoka', 'nagoya', 'takamatsu']
};
/* 每種四句:[第一次遇到時的旁白, 怎麼認, 看到怎麼辦, 為什麼會來到這裡(本地的蟲寫平常做什麼)]。旁白不寫地名,同一句到哪個景點都對 */
const PEST_NOTE = {
  mikania: ['咦?前面的樹好像蓋了一條綠色的大棉被。走近一看,是細細的藤蔓,一層一層爬滿了樹。那是小花蔓澤蘭。', '葉子像愛心,邊緣有粗粗的尖齒,細長的莖會纏住別的植物往上爬。', '不要自己拔,斷掉的莖會再生根;記下地點,告訴大人。', '原本長在中南美洲,怎麼來台灣已經查不到,最晚 1986 年就在屏東長出來了。'],
  fireant: ['等一下,先不要往前走!地上有一堆鬆鬆的小土堆,紅褐色的小螞蟻在上面忙進忙出。那是紅火蟻。', '同一窩的螞蟻有大有小,約 0.2 到 0.6 公分,紅褐色,會堆出鬆鬆的土丘。', '不要碰、不要踩土丘,馬上走開,告訴大人;被叮了很不舒服,要快點看醫生。', '原本住在南美洲,2003 年在桃園和嘉義發現,常跟著泥土、盆栽和貨物搬家。'],
  applesnail: ['水邊有一點一點的粉紅色,好像有人把糖果黏在莖上。那不是糖果,是福壽螺的卵。', '卵是一團一團粉紅色的,黏在水面上的莖或牆上;田螺不會產粉紅色的卵。', '螺和卵都不要用手碰;碰到了用肥皂洗手,再告訴大人。', '1979 年前後,有人從阿根廷私自帶進台灣養來吃,因為不好賣就被丟掉。'],
  ibis: ['看那邊!有一隻白身體、黑頭的大鳥,正用又彎又長的嘴巴在泥地裡找東西吃。那是埃及聖䴉。', '身體白,頭和脖子黑黑的、沒有毛,嘴巴又黑又長,往下彎;白鷺鷥的嘴是直的。', '不要餵、不要追,記下時間和地點,請大人通報林業保育署。', '原本是動物園養的鳥,逃出來以後,1984 年在台北關渡第一次被看到。'],
  giantsnail: ['草叢裡的葉子破了好多洞,是誰吃的呢?葉子下面,慢慢爬出一隻殼又尖又長的大蝸牛。那是非洲大蝸牛。', '殼又尖又長,有褐色條紋,常長到 7、8 公分,比一般的蝸牛大很多。', '不要摸,也不要吃;不小心碰到,馬上用肥皂把手洗乾淨。', '1933 年,有人從新加坡帶來台灣想養來吃,後來被丟到野外。'],
  slider: ['池塘邊的石頭上,有幾隻烏龜排排站在曬太陽。仔細看,眼睛後面有一塊紅紅的斑。那是巴西龜。', '眼睛後面有一塊紅斑;台灣原生的斑龜沒有紅斑,脖子上是細細的黃綠條紋。', '不要抓回家,也不要再放生;請大人通報動物保護單位。', '被當成寵物賣到世界各地,養大以後被人丟進池塘,就在野外住下來。'],
  tilapia: ['水面波波波的冒出好多泡泡,原來是一大群魚擠在一起。那是吳郭魚。', '背上有一整排硬刺,身體側面的線斷成上下兩段;鯽魚的線是一整條。', '釣到不要再放到別的水裡,請大人處理,也不要放生。', '1946 年,吳振輝和郭啟彰把魚苗從新加坡帶回台灣,想養來當食物。'],
  armyworm: ['農夫皺著眉頭說,昨天還好好的菜葉,一個晚上就被咬得坑坑洞洞。偷吃的是斜紋夜盜蟲。', '背上有兩排黑色的三角斑,身體有細細的條紋,白天常躲在土裡。', '不要用手抓,也不要碰農藥,告訴種菜的大人。', '傍晚和晚上出來吃葉子,食物不夠的時候,會成群爬到別的田。'],
  melonfly: ['瓜棚下有幾條瓜還沒長大就爛掉了,旁邊有小小的蒼蠅飛來飛去。那是瓜實蠅。', '翅膀上有明顯的黑斑,長得像小蜂;東方果實蠅的翅膀沒有這種黑斑。', '不要撿掉在地上的爛瓜;告訴大人,把壞瓜裝進袋子密封,再清掉。', '媽媽把卵產在絲瓜、苦瓜這些瓜裡,幼蟲就在瓜裡面吃果肉長大。'],
  litchibug: ['抬頭看,樹枝上停著一隻像小盾牌的大椿象,正在吸樹的汁液。那是荔枝椿象。', '身體像盾牌,黃褐色,肚子那一面有白白的蠟粉,常停在荔枝、龍眼和欒樹上。', '不要抓、不要搖樹;被臭液噴到,馬上用清水沖,再告訴大人。', '原本住在中國南方和東南亞,1990 年代末先在金門發現,約十年後到台灣本島。'],
  hornet: ['噓,小聲一點。那邊的樹枝間有一個圓圓大大的蜂窩,聽得到嗡嗡嗡的聲音。那是虎頭蜂的家。', '身體比蜜蜂大,腰很細;螫針沒有倒鉤,可以連續螫好幾次。', '看到蜂窩安靜走開;被追的時候護住頭和臉快跑,被螫了馬上告訴大人。', '平常抓別的昆蟲餵幼蟲;秋天窩裡的蜂最多,也最容易生氣。'],
  bass: ['湖面上突然嘩啦一聲,小魚嚇得跳出水面,後面追來一隻大嘴巴的魚。那是大口黑鱸。', '嘴巴很大,嘴角比眼睛還後面,下巴比上巴突出。', '不要把活魚帶走或放到別的水裡;看到有人亂放,要告訴大人。', '1925 年從美國帶到箱根的蘆之湖放流,1970 年代以後被人到處亂放。'],
  raccoon: ['樹下留著小小的腳印,像小朋友的手掌。順著看過去,有一隻戴著黑眼罩的動物躲在暗暗的地方。那是浣熊。', '尾巴有 5 到 7 圈黑色條紋;長得很像的貉,尾巴短短的,沒有條紋。', '不要靠近、不要餵,離遠一點,告訴大人。', '1962 年有 12 隻從愛知縣的動物園逃走;1977 年卡通紅了,很多人買來養,後來又丟掉。'],
  redback: ['先不要坐下!長椅底下暗暗的角落,有一隻黑得發亮的蜘蛛,背上有一條紅色的花紋。那是赤背蜘蛛。', '母蜘蛛黑得發亮,肚子又圓又大,背上有一條紅色的花紋。', '不要碰,也不要把手伸進縫隙;被咬了馬上告訴大人,去看醫生。', '原本住在澳洲,1995 年在大阪第一次發現,應該是跟著貨物來的。']
};
/* 在日本不一樣的句子(沒寫的照上面) */
const PEST_NOTE_JP = {
  fireant: ['港口的工作人員正彎著腰,仔細檢查一個一個貨櫃。他們說,這裡被發現過紅火蟻,所以要常常巡邏,不讓牠們住下來。', , , '原本住在南美洲,2017 年第一次在日本發現,是跟著貨櫃坐船來的。港口在被發現過以後,一直有人檢查。'],
  applesnail: [, , , '1981 年前後,有人帶到日本養來吃,因為不好賣就被丟掉。'],
  giantsnail: [, , , '以前有人帶到沖繩和奄美,想養來吃,後來跑到野外。'],
  slider: [, '眼睛後面有一塊紅斑;日本原生的石龜沒有。'],
  tilapia: [, , , '被人帶到日本養來吃。牠很怕冷,所以住在溫泉流過的河和南邊溫暖的湖。']
};
/* 環境:先去掉「台灣」再找關鍵字(「台灣」裡有「灣」,以前每個台灣景點都被當成海邊);關鍵字猜錯的寫在 LOC_HAB */
const LOC_HAB = {
  neiwan: ['mount', 'urban'], lukang: ['urban'], beigang: ['urban', 'farm'], alishan: ['mount'], taipingshan: ['mount'], hehuan: ['mount'], sandimen: ['mount'], longshan: ['urban'], dadaocheng: ['urban'], shilin: ['urban'], shoushan: ['mount', 'urban'],
  mangrove: ['wet'], bali: ['wet', 'sea'], qigu: ['wet', 'sea'], sicao: ['wet', 'sea'], pingxi: ['mount', 'wet'], houtong: ['mount', 'urban'], jiufen: ['mount', 'urban'], jiaoxi: ['mount', 'wet'], taroko: ['mount', 'wet'], yuli: ['farm', 'mount'], luye: ['farm', 'mount'], qixingtan: ['sea'],
  liushi: ['mount', 'farm'], guangfu: ['farm', 'urban'], jiji: ['mount', 'urban'], hinoki: ['urban'], xiluo: ['farm', 'wet', 'urban'], xinpu: ['farm', 'urban'], eluanbi: ['sea', 'mount'], nmmba: ['sea'], sanxiantai: ['sea'], suao: ['wet', 'sea'], guishan: ['sea', 'mount'], ludao: ['sea', 'mount'], lanyu: ['sea', 'mount'],
  penghu_qimei: ['sea'], jibei: ['sea'], penghubridge: ['sea'], mazu: ['urban', 'sea'], wangan: ['sea'], xitai: ['sea'], shuitou: ['urban', 'wet'], sapporo: ['urban'], furano: ['farm', 'mount'], kushiro: ['wet'], noboribetsu: ['mount'], zao: ['mount'], fuji: ['mount', 'wet'], hakone: ['mount', 'wet'], kamakura: ['urban', 'mount'],
  kanazawa: ['urban'], nagoya: ['urban'], nara: ['urban', 'wet'], arashiyama: ['mount', 'urban'], fushimi: ['mount', 'urban'], tottori: ['sea'], izumo: ['urban', 'sea'], dogo: ['urban'], kochi: ['sea'], fukuoka: ['urban', 'sea'], iriomote: ['mount', 'sea'], shuri: ['urban', 'wet'], shirakawago: ['mount', 'farm'], yoshinogari: ['farm'], asahiyama: ['urban']
};
function locHabs(l) {
  if (LOC_HAB[l.id]) return LOC_HAB[l.id].slice();
  const t = (l.n + (l.hab0 || l.blurb || '')).replace(/[台臺]灣/g, ''), h = [];
  if (/山|森林|林|瀑布|峽谷|溫泉|高原|牧場|步道|嶺/.test(t)) h.push('mount');
  if (/農場|茶|田|果園|稻|花圃|薰衣草|花海|蔥|莊園/.test(t)) h.push('farm');
  if (/濕地|沼|溪|河|湖|潭|池|運河|水庫|瀑布/.test(t)) h.push('wet');
  if (/海|港|灣|島|碼頭|沙灘|漁|岬|礁/.test(t)) h.push('sea');
  if (/夜市|老街|廟|寺|神社|博物館|動物園|車站|大樓|公園|城|塔|橋|街|都|商店/.test(t)) h.push('urban');
  return h.length ? h : ['urban'];
}
/** 這個景點的害蟲;沒有就是 null */
const pestFor = l => PESTS.find(p => (PEST_AT[p.id] || []).includes(l.id)) || null;
/** 這種害蟲在這個地方找不找得到(守護家園的景點短關用:不限 PEST_AT 的景點,但是不能出現在根本沒有牠的國家或島) */
const pestOk = (p, l) => {
  if ((PEST_AT[p.id] || []).includes(l.id)) return true;
  if (!isJapanLoc(l)) return !p.jp;
  const south = l.cn === '沖繩縣' || l.id === 'amami';
  if (['mikania', 'ibis', 'melonfly', 'litchibug', 'fireant'].includes(p.id)) return false;
  return p.id === 'giantsnail' ? south : p.id === 'raccoon' ? !south : true;
};
const pestNote = (p, l) => { const a = PEST_NOTE[p.id], b = l && isJapanLoc(l) && PEST_NOTE_JP[p.id]; return b ? a.map((t, i) => b[i] || t) : a; };
const narr = (t) => ['🧭', '旁白', t, null];
const pestIntro = l => pestNote(pestFor(l), l)[0];
const pestExplain = l => { const p = pestFor(l), b = isJapanLoc(l) ? p.b.replace('台灣原生烏龜', '原本住在那裡的烏龜') : p.b; return `${p.n}是一種${p.kind === '要小心' ? '要小心的生物' : p.kind}。${b}`; };
locPre = function (l) { return pestFor(l) ? [narr(pestIntro(l)), narr(pestExplain(l))] : []; };
let PEST_NEW = '';      // 剛剛第一次遇到害蟲的景點:過關後旁白收尾一次就好
LOCS.forEach(l => Object.defineProperty(l, 'post', { configurable: true, enumerable: true, get: () => PEST_NEW === l.id ? [narr(pestFor(l).c)] : [] }));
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
function pestPre(l, cb) {   // ① 旁白說發生什麼事 → ② 朋友閃爍 → ③ 旁白說明危害與處理方式。每個景點只演第一次
  const p = pestFor(l); if (!p || (S.pestSeen || {})[l.id]) return cb();
  pestSound(p);
  dialog([narr(pestIntro(l))], () => friendFlash(l, () => dialog([narr(pestExplain(l))], () => {
    const B = S.pests = S.pests || {}, isNew = !B[p.id];
    (S.pestSeen = S.pestSeen || {})[l.id] = 1; B[p.id] = 1; PEST_NEW = l.id; save();
    if (isNew) toast('📕 「要小心的生物」書裡多了:' + p.n, 3200);
    cb();
  })));
}
runLevel = function (loc) {
  if (S.resume && S.resume.loc === loc.id) return _rl(loc);
  const nw = !(S.pestSeen || {})[loc.id] && pestFor(loc);
  arrival(loc, () => tripIn(loc, () => pestPre(loc, () => dirOpen(loc, () => advMenu(loc), nw))));      // tripIn:蓋章、買門票(tripride.js);剛說完害蟲,就不再接開場(tripdir.js)
};

/* ---------- 景點頁的「📋 觀察紀錄」:看過這裡的害蟲以後才有,想看再點 ---------- */
function pestLog(l) {
  const p = pestFor(l); if (!p) return;
  const N = pestNote(p, l), row = (t, x) => `<div class="row" style="display:block;font-size:24px;line-height:1.5"><b style="color:#8a5a1a">${zh(t)}</b><br>${zh(x)}</div>`;
  overlay('觀察紀錄', `<div class="row" style="background:#fff7d6;gap:14px">${imgE('guard/pests/' + p.id + '.webp', 'width:110px;height:88px;object-fit:contain', p.em)}<div style="flex:1;min-width:0;font-size:28px">${zh(p.n)} <small style="color:#c0392b">${zh(p.kind)}</small><br><small>${zh('不一定每次都看得到。')}</small></div></div>`
    + row('怎麼認', N[1]) + row('看到怎麼辦', N[2]) + row(['要小心', '害蟲'].includes(p.kind) ? '平常做什麼' : '為什麼會來到這裡', N[3]));
  SND.pop(); say(p.n + '。' + N[1] + N[2], 'guide');
}
function pestLogBtn(bar, l) { if (pestFor(l) && (S.pestSeen || {})[l.id]) bar.appendChild(btn('📋 觀察紀錄', 0, 0, () => pestLog(l), '')).dataset.k = 'pestlog'; }      // adv2.js advBook 呼叫

/* ---------- 書櫃的「要小心的生物」 ---------- */
function pestBook() {
  const P = S.pests || {}, got = PESTS.filter(p => P[p.id]).length;
  overlay('要小心的生物', `<div class="row" style="background:#fff7d6;display:block;font-size:22px">${zh('這些生物不是朋友。遇到的時候:不要碰、離遠一點、告訴大人。')} ${zh(got + ' / ' + PESTS.length)}</div>` + PESTS.map(p => {
    const k = P[p.id];
    return `<div class="row" style="display:block;${k ? '' : 'opacity:.5'}"><span style="font-size:44px">${k ? imgE('guard/pests/' + p.id + '.webp', 'width:84px;height:66px;object-fit:contain;vertical-align:middle', p.em) : '❔'}</span> ${zh(k ? p.n : '還沒遇到')} ${k ? `<small style="color:#c0392b">${zh(p.kind)}</small><div style="margin-top:4px">${zh(p.b)}</div><div style="margin-top:4px;color:#6b4a1a">${zh('怎麼認:' + pestNote(p)[1])}</div>` : `<div style="color:#8a6a2a">${zh('按「旅行去!」,有機會遇到')}</div>`}</div>`;
  }).join(''));
}
