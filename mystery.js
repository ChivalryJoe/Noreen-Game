'use strict';
/* 神祕生物:景點知識問答的新章(代號 quiz,第 7~22 關)。
   翻線索卡(簡單題或困難題)→ 答對揭開一個特徵 → 自己劃掉不符合的 → 猜出是誰。
   MY.F  特徵 [卡片上的問題, 有, 沒有]
   MY.SP 生物 [有哪些特徵, 沒查清楚的特徵(不能出現在有牠的關卡), 檔案, 猜中後的知識]
   MY.Q  題目 [簡單題, 困難題],一區一組;每題 [題目, [正確, 錯, 錯, 錯], 原因]
   MY.LV 關卡 c 候選、a 可能的答案、q 線索卡 [簡單題揭開的特徵, 困難題揭開的特徵]。規則不碰 DOM,驗證在 mystery_check.mjs。 */
const MY = {};
MY.F = {
  feather: ['身上有羽毛嗎?', '身上有羽毛', '身上沒有羽毛'],
  egg: ['會生蛋嗎?', '會生蛋', '不會生蛋'],
  ant: ['主要吃螞蟻和白蟻嗎?', '主要吃螞蟻和白蟻', '不是專吃螞蟻和白蟻'],
  plant: ['平常會吃果實或葉子嗎?', '平常會吃果實或葉子', '平常不吃果實和葉子'],
  ball: ['遇到危險會捲成一團嗎?', '遇到危險會捲成一團', '遇到危險不會捲成一團'],
  endT: ['只有台灣才有嗎?', '只有台灣才有(特有種)', '別的地方也有'],
  night: ['白天休息,晚上才出來嗎?', '白天休息,晚上才出來', '不是晚上才出來'],
  spots: ['身上有斑點嗎?', '身上有斑點', '身上沒有斑點'],
  horn: ['公的頭上有角嗎?', '公的頭上有角', '頭上沒有角'],
  fhorn: ['母的頭上也有角嗎?', '母的頭上也有角', '母的頭上沒有角'],
  shed: ['角每年會掉、再長[ㄓㄤˇ]新的嗎?', '角每年會掉、再長[ㄓㄤˇ]新的', '沒有每年會掉的角'],
  bark: ['叫聲像狗叫嗎?', '叫聲像狗叫', '叫聲不像狗叫'],
  hole: ['在樹洞裡養寶寶嗎?', '在樹洞裡養寶寶', '不在樹洞裡養寶寶'],
  help: ['家裡的大孩子會幫忙餵寶寶嗎?', '家裡的大孩子會幫忙餵寶寶', '大孩子不會幫忙餵寶寶'],
  ground: ['在地上築巢生蛋嗎?', '在地上築巢生蛋', '不在地上築巢生蛋'],

  spine: ['身體裡有脊椎骨嗎?', '身體裡有脊椎骨', '身體裡沒有脊椎骨'],
  crust: ['和蝦子一樣是甲殼類嗎?', '和蝦子一樣是甲殼類', '不是甲殼類'],
  molt: ['長大時要脫掉舊殼嗎?', '長大時要脫掉舊殼', '長大時不用脫殼'],
  two: ['有兩片能打開的殼嗎?', '有兩片能打開的殼', '沒有兩片能打開的殼'],
  fixed: ['長大後黏在同一個地方嗎?', '長大後黏在同一個地方', '長大後還會換地方'],
  borrow: ['會撿別人的空殼來住嗎?', '會撿別人的空殼來住', '不會撿空殼來住'],
  claw: ['公的有一隻特別大的螯嗎?', '公的有一隻特別大的螯', '沒有一隻特別大的螯'],
  tail: ['有一根又長又硬的尾巴嗎?', '有一根又長又硬的尾巴', '沒有又長又硬的尾巴'],
  white: ['羽毛幾乎都是白色嗎?', '羽毛幾乎都是白色', '不是一身白羽毛'],
  swim: ['常常在水裡游泳嗎?', '常常在水裡游泳', '不常在水裡游泳'],
  dive: ['會從空中衝進水裡抓魚嗎?', '會從空中衝進水裡抓魚', '不會從空中衝進水裡'],
  bank: ['在土坡上挖洞養寶寶嗎?', '在土坡上挖洞養寶寶', '不在土坡上挖洞養寶寶'],
  tree: ['在台灣的樹上築巢嗎?', '在台灣的樹上築巢', '不在台灣的樹上築巢'],
  winter: ['冬天才大批來台灣嗎?', '冬天才大批來台灣', '不是冬天才來台灣'],
  sweep: ['用嘴巴在水裡左右掃動嗎?', '用嘴巴在水裡左右掃動', '不會用嘴巴在水裡掃動'],

  shell: ['有硬硬的殼嗎?', '有硬硬的殼', '沒有硬硬的殼'],
  fish: ['牠是魚嗎?', '牠是魚', '牠不是魚'],
  nf: ['有脊椎骨,可是不是魚嗎?', '有脊椎骨,可是不是魚', '是魚,或沒有脊椎骨'],
  air: ['要浮上水面換氣嗎?', '要浮上水面換氣', '不用浮上水面換氣'],
  milk: ['小時候喝媽媽的奶嗎?', '小時候喝媽媽的奶', '小時候不喝奶'],
  beach: ['會爬上沙灘產卵嗎?', '會爬上沙灘產卵', '不會爬上沙灘產卵'],
  ab: ['會浮上來換氣,也會上沙灘產卵嗎?', '會浮上來換氣,也會上沙灘產卵', '換氣、上沙灘產卵,至少一項不會'],
  anem: ['和海葵住在一起嗎?', '和海葵住在一起', '不和海葵住在一起'],
  symb: ['身邊一直有共生的夥伴嗎?', '身邊一直有共生的夥伴', '沒有一直在一起的共生夥伴'],
  glide: ['會在空中滑翔嗎?', '會在空中滑翔', '不會在空中滑翔'],
  near: ['住在河口附近的淺海嗎?', '住在河口附近的淺海', '不是住在河口附近的淺海'],
  land: ['長大後住在陸地上嗎?', '長大後住在陸地上', '長大後不住在陸地上'],
  sponge: ['最愛吃海綿嗎?', '最愛吃海綿', '海綿不是牠的主食'],
  squid: ['會潛到深海吃魷魚嗎?', '會潛到深海吃魷魚', '不會潛到深海吃魷魚'],

  hib: ['冬天會冬眠嗎?', '冬天會冬眠', '冬天不冬眠'],
  snow: ['下雪的地方,冬天毛會變白嗎?', '下雪的地方,冬天毛會變白', '冬天毛不會變白'],
  cheek: ['嘴巴裡有裝食物的頰囊嗎?', '嘴巴裡有裝食物的頰囊', '沒有裝食物的頰囊'],
  endJ: ['只有日本才有嗎?', '只有日本才有(特有種)', '別的地方也有'],
  nofly: ['是幾乎不會飛的鳥嗎?', '是幾乎不會飛的鳥', '不是「不會飛的鳥」'],
  visit: ['冬天才飛來日本嗎?', '冬天才飛來日本', '不是冬天才飛來日本'],
  eatfish: ['主要吃魚嗎?', '主要吃魚', '魚不是主食'],
  inJ: ['住在日本嗎?', '住在日本', '不住在日本'],
  iri: ['只住在一座小島上嗎?', '只住在一座小島上', '不是只住在一座小島上']
};
MY.SP = {
  // ---- 台灣山林 ----
  blackBear: ['plant', 'night hole', '胸前有 V 字形的白毛。什麼都吃,果實是重要的食物。寶寶是喝奶長[ㄓㄤˇ]大的。除了台灣,亞洲其他地方也有亞洲黑熊。身上沒有斑點,也沒有角。', ''],
  macaque: ['plant endT cheek', '', '全世界只有台灣有的猴子。白天成群活動,最愛吃果實,也吃葉子和昆蟲,嘴巴裡的頰囊可以先裝食物。寶寶喝奶長[ㄓㄤˇ]大。尾巴有 26 到 45 公分長[ㄔㄤˊ]。', '台灣獼猴把果實裝進頰囊帶走,再把種子吐在別的地方,等於幫樹木搬家。'],
  pangolin: ['ant ball night', '', '全身蓋著硬硬的鱗片,主要吃螞蟻和白蟻。白天躲在地洞裡,晚上才出來,遇到危險就捲成一團。寶寶喝奶長[ㄓㄤˇ]大。台灣以外的地方也有。', '穿山甲一胎通常只生一隻,數量減少以後,要很久才能恢復。'],
  leopardCat: ['spots night', 'hole', '住在台灣的淺山,和家貓差不多大,身上有很多斑點。白天休息,晚上才出來抓老鼠、鳥和青蛙,是吃肉的動物。頭上沒有角,叫聲不像狗。亞洲很多地方都有。', '石虎身上的斑點每一隻都不一樣,研究人員用自動相機拍下花紋,就能認出是哪一隻。'],
  civet: ['plant night', 'hole', '臉上有一條白色的線,身上沒有斑點。白天休息,晚上才出來,在樹上找果實吃,也抓小動物。寶寶喝奶長[ㄓㄤˇ]大。亞洲很多地方都有。', '白鼻心又叫果子狸,很愛吃水果,常常跑進果園裡。'],
  muntjac: ['plant horn shed bark', 'night', '台灣的三種原生鹿裡,牠最小。公的有短短的角,每年會掉、再長[ㄓㄤˇ]新的。吃嫩葉和果子,受到驚嚇時叫聲像狗。身上沒有斑點。中國也有。', '公山羌還有長[ㄔㄤˊ]長[ㄔㄤˊ]的上犬齒,打架時用的就是牙齒,不是短短的角。'],
  sambarDeer: ['plant horn shed', 'night', '台灣最大的草食動物,住在中高海拔的森林,吃樹葉和嫩草。公的有大大的角,會分岔,每年會掉、再長[ㄓㄤˇ]新的。身上沒有斑點。亞洲其他地方也有。', '台灣水鹿夏天的毛比較淡,是黃褐色;到了冬天,會換成暗褐色的毛。'],
  sikaDeer: ['plant horn shed spots', 'night', '背上有一排一排的白色斑點,像梅花。吃草和嫩葉。公的有分岔的角,每年會掉、再長[ㄓㄤˇ]新的,母的沒有角。寶寶喝奶長[ㄓㄤˇ]大。同一種鹿,日本和中國也有。', '野生的台灣梅花鹿曾經消失,後來在墾丁野放成功,現在又有好幾千隻了。'],
  goat: ['plant horn fhorn endT', 'night', '只有台灣才有的野生山羊,很會爬陡陡的山壁。公的、母的都有一對尖尖的角,一輩子不會掉。吃樹葉和草,身上沒有斑點。寶寶喝奶長[ㄓㄤˇ]大。', '台灣長鬃[ㄗㄨㄥ]山羊的角是中空的,一輩子不換。看到角每年會掉的,就是鹿的親戚。'],
  lanque: ['feather egg plant endT help', 'night', '藍色的羽毛、紅色的嘴,只有台灣才有。巢用樹枝搭在高高的樹上。果實、昆蟲、蜥蜴都吃。前一年出生的大孩子,會幫忙餵新的寶寶。', '台灣藍鵲一家人會一起保護鳥巢。繁殖季看到牠們,繞路走就好,不要靠近。'],
  owl: ['feather egg night hole', '', '頭上有兩撮像耳朵的羽毛。白天休息,晚上才出來抓昆蟲和老鼠,不吃果實。住在樹洞裡,也在那裡生蛋、養寶寶。亞洲很多地方都有。', '貓頭鷹的眼睛不能轉動,想看旁邊,就要轉動脖子,大約可以轉 270 度。'],
  swinhoe: ['feather egg plant endT ground', 'night', '紅紅的臉,公的有白色的長[ㄔㄤˊ]尾巴,只有台灣才有。在森林的地面上走來走去,吃果實和種子,也在地上挖淺淺的坑生蛋。', '藍腹鷴[ㄒㄧㄢˊ]很怕生,走路靜悄悄的。在步道上輕聲慢慢走,才比較有機會看到牠。'],
  barbet: ['feather egg plant endT hole', '', '頭上有好幾種顏色,叫聲像敲木魚,只有台灣才有。白天活動,主要吃果實,會用粗粗的嘴在樹幹上挖洞,在裡面生蛋、養寶寶。', '五色鳥吃下果實,種子跟著糞便掉到別的地方,就幫森林種了樹。'],
  treeFrog: ['egg endT', 'night', '綠色的樹蛙,皮膚濕濕的,只有台灣才有。吃昆蟲這類的小動物。媽媽把蛋產在白色的泡泡裡,泡泡常常黏在水邊的植物上。', '莫氏樹蛙的卵泡掛在水邊,小蝌蚪孵出來以後,就能掉進水裡長[ㄓㄤˇ]大。'],
  // ---- 台灣濕地與海岸 ----
  tide: ['crust molt claw', 'night swim', '螃蟹的一種,是甲殼類。公的有一隻特別大的螯,會舉起來揮動。住在泥灘上的洞裡,用小螯挖泥吃。長[ㄓㄤˇ]大時要脫掉舊殼。', '招潮蟹把泥裡的養分吃掉以後,會吐出一顆一顆小泥球。看到小泥球,就知道牠在附近。'],
  hermit: ['crust molt borrow', 'swim', '蝦子和螃蟹的親戚,都是甲殼類。肚子軟軟的,要撿別人的空螺殼來住。身體長[ㄓㄤˇ]大時要脫掉自己的舊皮殼,還要換大一點的螺殼。', '海邊的空螺殼是寄居蟹的家,看看就好,不要撿走。'],
  clam: ['two', 'swim', '有兩片可以打開的殼。用一隻像斧頭的腳鑽進泥沙裡,還能慢慢換地方。牠過濾海水,吃裡面的小東西。殼會跟著身體變大,不用脫掉。', '文蛤藏在沙裡,一面躲敵人,一面過濾海水找東西吃。'],
  oyster: ['two fixed', '', '有兩片可以打開的殼。小時候在海裡漂,找到地方就黏上去,之後不再搬家。牠過濾海水,吃裡面的小東西。殼會跟著身體變大,不用脫掉。', '蚵仔吃東西的時候會過濾海水。國外的資料說,一顆長[ㄓㄤˇ]大的牡蠣,一天可以過濾 11 公升以上。'],
  horseshoeCrab: ['molt tail', 'swim', '背殼像一頂鋼盔,後面有一根又長[ㄔㄤˊ]又硬的尾巴。常被當成螃蟹,其實不是甲殼類,和蜘蛛、蠍子比較親。長[ㄓㄤˇ]大時要脫掉舊殼。', '鱟[ㄏㄡˋ]的血是藍色的,可以用來檢查藥品有沒有被細菌污染。'],
  mud: ['spine', 'swim', '牠是魚,身體裡有脊椎骨,眼睛長在頭頂。退潮後用胸鰭在泥灘上爬、跳,只要皮膚濕濕的,就能在水外面待一陣子。台灣一整年都有。', '彈塗魚在泥水裡打滾,是為了讓皮膚保持濕潤,這樣才能用皮膚呼吸。'],
  mullet: ['spine winter', 'swim', '身體圓圓長[ㄔㄤˊ]長[ㄔㄤˊ]的魚,有脊椎骨。每年冬天,成群的烏魚從東海游到台灣西南邊的海裡產卵,冬至前後數量最多。', '烏魚跟著冷冷的海流南下。冬至前後十天左右,是烏魚最多的時候。'],
  egret: ['feather spine white tree', '', '全身白色的羽毛,黑色的嘴。用腳在淺水裡攪動,把小魚小蝦趕出來吃。台灣一整年都看得到,常常和別的鷺鷥一起在樹上築巢。', '小白鷺抖動腳趾,不是怕冷,是要把躲在水底的小魚小蝦趕出來。'],
  nightHeron: ['feather spine tree', '', '背和頭頂是黑色的,肚子是淺色的,常常縮著脖子站在水邊,等魚靠近再一口啄住。台灣一整年都看得到,成群在樹上築巢。', '夜鷺在黃昏和晚上找東西吃。有些研究認為,這是因為白天搶不過別的鷺鷥。'],
  spoonbill: ['feather spine white winter sweep', '', '全身白色的羽毛,臉是黑的,嘴巴像飯匙。把嘴放進水裡左右掃動,碰到魚就夾起來。冬天來台灣,夏天到朝鮮半島西邊的小島上養寶寶。', '全世界的黑面琵鷺,大約六成在台灣過冬。保護這裡的濕地非常重要。'],
  kingfisher: ['feather spine dive bank', '', '背上是藍綠色,肚子是橘色,嘴巴又尖又長[ㄔㄤˊ]。停在水邊看準了,就一頭衝進水裡抓魚,抓到馬上飛出來。牠在河邊的土坡上挖洞養寶寶。', '翠鳥的巢要挖在土坡裡。河岸全部鋪上水泥,牠就找不到地方養寶寶了。'],
  moorhen: ['feather spine swim', '', '黑色的羽毛、紅色的額頭。腳趾很長[ㄔㄤˊ],沒有蹼,還是很會游泳。吃水草、種子,也吃水裡的小動物。巢築在水邊茂密的草叢裡,台灣一整年都有。', '紅冠水雞除了游泳,也會走在水面的睡蓮葉子上找東西吃。'],
  cormorant: ['feather spine swim winter', '', '黑色的大鳥,腳趾之間有蹼,會從水面潛下去追魚。每年十月左右飛到金門過冬,春天再飛回北方,到那裡才築巢養寶寶。', '鸕鷀潛完水,常常站在石頭或樹枝上,張開翅膀晾乾。'],
  // ---- 台灣海洋與離島 ----
  sperm: ['spine nf air milk squid', '', '最大的齒鯨,是哺乳類,寶寶要喝奶。一口氣可以潛到一千公尺深的海裡吃魷魚,再浮上水面換氣。住在很深的大海,身上沒有硬殼。', '抹香鯨在黑漆漆的深海裡看不清楚,牠會發出聲音,再聽回音,找出魷魚在哪裡。'],
  whiteDolphin: ['spine nf air milk near', '', '小時候是灰色的,長[ㄓㄤˇ]大變成白色或粉紅色。住在台灣西部靠近河口的淺海,抓魚吃。牠是哺乳類,寶寶要喝奶,也要浮上水面換氣。', '中華白海豚的粉紅色不是色素,是皮膚下面的血管透出來的顏色。'],
  turtle: ['spine nf air beach ab shell', '', '有硬硬的背甲,是爬蟲類。長[ㄓㄤˇ]大以後主要吃海草和海藻。用肺呼吸,要浮上水面換氣。母的會爬上沙灘,挖洞產卵。', '綠蠵龜的「綠」,說的是身體裡的脂肪。牠吃很多海草和海藻,脂肪就變成綠色的。'],
  hawksbill: ['spine nf air beach ab shell sponge', '', '有硬硬的背甲,嘴巴像老鷹一樣尖。常常在珊瑚礁的縫裡找東西吃,最愛吃海綿。用肺呼吸,要浮上水面換氣。母的會爬上沙灘產卵。', '玳瑁尖尖的嘴,可以伸進礁石的縫裡,把海綿挖出來吃。'],
  flyingFish: ['spine fish glide', '', '胸鰭又大又長[ㄔㄤˊ],像翅膀。被大魚追的時候,會衝出水面,在空中滑翔一段路。用鰓[ㄙㄞ]呼吸,卵產在海面的漂浮物上。身上沒有硬殼。', '飛魚不是真的在飛。牠用尾巴用力划水衝出海面,再張開胸鰭滑翔。'],
  clown: ['spine fish anem symb', '', '橘色和白色相間的小魚,用鰓[ㄙㄞ]呼吸。平常就住在海葵裡:海葵的觸手有毒,幫牠擋住敵人;牠幫海葵清理身體,趕走來吃海葵的魚。', '一群小丑魚裡,最大的是母魚。母魚不見了,最大的公魚就會變成母魚。'],
  tuna: ['spine fish', '', '身體像魚雷的大魚,用鰓[ㄙㄞ]呼吸,能游過整個太平洋。牠可以讓身體比海水溫暖,在冷冷的海裡也能活動。身上沒有硬殼。', '大部分的魚,體溫和海水差不多。黑鮪魚身上有特別的血管,可以把熱留在身體裡。'],
  coconutCrab: ['shell land', '', '寄居蟹的親戚。小時候會背空螺殼,長[ㄓㄤˇ]大就不背了,自己有硬硬的外殼。長大後住在海邊的樹林裡,泡在水裡太久會淹死。晚上才出來找東西吃。', '椰子蟹是陸地上最大的節肢動物。牠大約五歲才能生寶寶,可能活超過 60 年。'],
  giantclam: ['shell symb', '', '有兩片又厚又重的殼,長[ㄓㄤˇ]大以後待在珊瑚礁上不再移動。身體裡住著小小的藻類,會照陽光製造養分,分給牠吃。', '硨磲貝白天打開殼曬太陽,是為了讓身體裡的藻類照到光。'],
  // ---- 日本 ----
  jpMacaque: ['endJ cheek inJ', '', '全世界只有日本有的猴子,臉紅紅的,尾巴不到 12 公分。白天活動,用頰囊裝食物,冬天也照常找東西吃。寶寶喝奶長[ㄓㄤˇ]大。', '日本獼猴的尾巴大約 10 公分,台灣獼猴的尾巴有 26 到 45 公分。看尾巴,就能分辨牠們。'],
  jpDormouse: ['endJ hib night inJ', '', '只有日本才有,背上有一條黑色的線,晚上在樹上活動。秋天吃得[˙ㄉㄜ]胖胖的,整個冬天縮成一顆球冬眠。寶寶喝奶長[ㄓㄤˇ]大。', '日本睡鼠夏天只有 14 到 20 公克,冬眠以前會胖到 34 到 40 公克,差不多是兩倍。'],
  jpBlackBear: ['hib inJ', 'night', '胸前有白色的月牙形,寶寶喝奶長[ㄓㄤˇ]大。冬天在洞裡冬眠,不吃東西,也不大小便。台灣和亞洲其他地方也有同一種黑熊。', '同一種黑熊,日本的會冬眠,台灣的不會。台灣黑熊冬天可能走到比較低的山區找食物。'],
  jpSerow: ['endJ horn fhorn inJ', 'night', '只有日本才有,住在山上的森林裡,吃葉子和嫩芽。公的、母的都有短短的角,一輩子不會掉。冬天不冬眠,毛是灰灰褐褐的,沒有斑點。', '日本羚羊的名字有羚羊,其實和台灣長鬃[ㄗㄨㄥ]山羊是近親。'],
  jpHare: ['endJ snow inJ', 'night', '只有日本才有的野兔,耳朵尖端是黑色的。住在下雪地方的,冬天會換上白色的毛,春天再變回褐色。牠不冬眠。', '同樣是日本野兔,住在不太下雪的地方,冬天還是褐色的。'],
  jpFox: ['inJ', 'night', '住在北海道的赤狐,尾巴蓬蓬的。抓老鼠、鳥和昆蟲,秋天也吃果實。冬天不冬眠,換上厚厚的毛,顏色還是橘褐色。北海道以外的國家也有赤狐。', '野生的北海道赤狐不能餵。習慣向人要食物的狐狸會跑到馬路上,很容易被車撞到。'],
  jpCrane: ['feather egg inJ', '', '全身大多是白色,頭頂紅紅的大鳥。白天活動,魚、小動物、植物都吃。北海道東部的丹頂鶴一整年都住在那裡,中國和俄羅斯也有。', '日本的丹頂鶴曾經被認為消失了,經過保護,現在大約有 1,850 隻。'],
  jpFlyingSquirrel: ['endJ glide night inJ', '', '只有日本才有。前腳和後腳之間有一片皮膜,張開來就能從這棵樹滑到那棵樹。白天休息,晚上才出來吃葉子和果實,不冬眠。寶寶喝奶長[ㄓㄤˇ]大。', '日本鼯鼠不在地面找東西吃,所以很需要高高的大樹。'],
  jpRail: ['feather egg endJ nofly inJ', '', '只住在沖繩本島北部森林的鳥,紅色的嘴和腳。幾乎不會飛,平常在森林的地上走。白天找東西吃,晚上爬到樹上休息。吃昆蟲和果實。', '山原水雞一直到 1981 年才被科學家發現。'],
  jpGiantSalamander: ['egg endJ night inJ', 'hib', '只有日本才有的大型兩棲類,一輩子住在河裡。白天躲在水邊的洞裡,晚上才出來抓魚和螃蟹。爸爸會在水邊的洞裡照顧蛋。', '日本大鯢[ㄋㄧˊ]的爸爸會守在洞裡保護卵。'],
  jpFishOwl: ['feather egg night eatfish inJ', '', '北海道的大型貓頭鷹,俄羅斯和中國東北也有。白天休息,晚上才出來,主要抓淡水魚吃。需要有大樹洞的老樹才能養寶寶。一整年都住在同一個地方。', '北海道的毛腿漁鴞[ㄒㄧㄠ]曾經只剩大約 70 隻。人們幫牠們放巢箱、準備魚,數量才慢慢增加。'],
  jpSeaEagle: ['feather egg visit eatfish inJ', '', '黃色的大嘴、白色的肩膀,是很大的海鵰[ㄉㄧㄠ]。白天抓魚吃。夏天在俄羅斯東部養寶寶,冬天才飛到北海道過冬。', '冬天的北海道,虎頭海鵰[ㄉㄧㄠ]會站在海上的流冰上休息,等著抓魚。'],
  jpAmamiRabbit: ['endJ night inJ', '', '只住在日本奄美大島和德之島的兔子,耳朵和腳都短短的。白天在洞裡休息,晚上才出來吃植物。寶寶喝奶長[ㄓㄤˇ]大。', '奄美黑兔晚上會跑到馬路上。在島上晚上開車,要特別放慢速度。'],
  jpDeer: ['horn shed spots inJ', 'night', '住在奈良的梅花鹿,夏天身上有白色斑點。公的有分岔的角,每年會掉、再長[ㄓㄤˇ]新的,母的沒有角。台灣也有同一種鹿。', '奈良的鹿和台灣梅花鹿是同一種鹿,只是住在不同的地方,變成了不同的亞種。'],
  jpIriomote: ['spots iri inJ', 'night', '日本的野生小貓,全世界只有西表島這座小島有。身上有很多斑點,頭上沒有角。牠和石虎都是豹貓,只是住在不同的地方。', '西表山貓和石虎長[ㄓㄤˇ]得[˙ㄉㄜ]很像。科學家比對遺傳資料,才確定牠們是同一種動物,都是豹貓。']
};
MY.has = (id, k) => (' ' + MY.SP[id][0] + ' ').includes(' ' + k + ' ');
MY.fit = (c, clue) => c.filter(id => Object.keys(clue).every(k => MY.has(id, k) === clue[k]));      // clue = { 特徵: true/false }
MY.keys = L => L.q.flat();
MY.split = (c, k) => { const n = c.filter(id => MY.has(id, k)).length; return Math.min(n, c.length - n); };      // 不管答案是哪一邊,至少能排除幾位
MY.depth = (c, ks) => {      // 每次都問對、題目都答對,最壞的情況要幾條線索
  if (c.length < 2) return 0; let b = 99;
  for (const k of ks) { const y = c.filter(id => MY.has(id, k)); if (!y.length || y.length === c.length) continue; b = Math.min(b, 1 + Math.max(MY.depth(y, ks), MY.depth(c.filter(id => !y.includes(id)), ks))); }
  return b;
};
MY.worst = (c, ks, k) => Math.max(...[true, false].map(v => MY.depth(c.filter(id => MY.has(id, k) === v), ks)));
MY.best = (c, ks) => ks.filter(k => MY.split(c, k)).sort((a, b) => MY.worst(c, ks, a) - MY.worst(c, ks, b) || MY.split(c, b) - MY.split(c, a))[0];      // 最壞情況最快的那一條
MY.ok = (L, used, miss, sure) => [used <= L.N && miss <= 1, used <= L.M && !miss && sure];      // 第 2、3 顆星

MY.Q = [];
MY.LV = [];
// 台灣山林
MY.Q.push([[
  ['台灣黑熊胸前的白色花紋,像什麼形狀?', ['V 字形', '圓形', '星形', '十字形'], '台灣黑熊胸前有 V 字形的白毛,所以又叫月熊。'],
  ['五色鳥把巢築在哪裡?', ['樹幹上挖出來的洞', '溪邊的石頭下', '草地上的土堆', '屋簷下的泥巴裡'], '五色鳥用粗粗的嘴,在樹幹上挖洞當巢。'],
  ['台灣獼猴的頰囊有什麼用?', ['先裝食物,等一下再吃', '在水裡儲存空氣', '把聲音放大', '用來裝剛出生的寶寶'], '獼猴的嘴巴兩邊有頰囊,可以先把食物裝起來帶走。'],
  ['莫氏樹蛙的蛋,外面包著什麼?', ['白色的泡泡', '硬硬的蛋殼', '乾乾的樹葉', '細細的絲線'], '莫氏樹蛙的卵包在白色的泡泡裡,可以保持濕潤。'],
  ['台灣藍鵲吃不完的食物,會怎麼辦?', ['藏起來,以後再吃', '丟進水裡', '埋在巢的旁邊給蛇吃', '全部帶到海邊'], '台灣藍鵲會把食物藏起來,用葉子蓋好,以後再回來吃。'],
  ['貓頭鷹想看旁邊的東西,要怎麼做?', ['轉動脖子', '轉動眼珠', '閉上一隻眼睛', '把身體倒過來'], '貓頭鷹的眼睛不能轉動,只能靠轉脖子看旁邊。'],
  ['五色鳥的叫聲,最像什麼聲音?', ['敲木魚', '吹哨子', '打雷', '狗叫'], '五色鳥「叩、叩、叩」的叫聲,很像在敲木魚。'],
  ['山羌抬起頭、豎起耳朵,一動也不動,是在做什麼?', ['注意附近有沒有危險', '睡午覺', '跟你打招呼', '找地上的果子'], '這是警戒的動作。看到牠這樣,就停下來或慢慢往後退。']
], [
  ['「台灣特有種」是什麼意思?', ['自然生活在台灣,別的地方沒有', '數量很少,快要消失了', '從外國帶來台灣的', '只有在動物園才看得到'], '特有種說的是「只有這裡有」。數量多不多,是另外一件事。'],
  ['在山上撿到一支角,裡面是實心的,還有分岔。最可能是誰的?', ['公的鹿,角每年會掉下來', '長鬃[ㄗㄨㄥ]山羊,角每年會掉下來', '母的鹿,打架時斷掉的', '山豬,牠的角很大'], '鹿角是實心的骨頭,每年會掉、再長[ㄓㄤˇ]新的。山羊的角是中空的,一輩子不掉。'],
  ['冬天去爬山,哪一個想法才對?', ['還是可能遇到台灣黑熊', '黑熊都在冬眠,不用擔心', '黑熊冬天會飛到南部', '黑熊冬天都住在海邊'], '台灣黑熊不冬眠,冬天還是會在山裡找東西吃。'],
  ['很多樹的種子外面包著甜甜的果肉。這對樹有什麼好處?', ['動物吃了,會把種子帶到別處', '讓種子不會被雨淋濕', '讓樹長[ㄓㄤˇ]得[˙ㄉㄜ]比較高', '讓蟲子不敢靠近'], '像五色鳥和獼猴吃了果實,會把種子帶到別的地方,樹就有機會長[ㄓㄤˇ]在新的地方。'],
  ['想知道森林裡晚上有哪些動物,又不要打擾牠們,哪個方法最好?', ['裝自動相機,動物經過就拍照', '晚上拿手電筒一直找', '放很多食物引牠們出來', '在森林裡大聲播放叫聲'], '自動相機能日夜記錄,研究石虎的人也用這個方法。'],
  ['台灣藍鵲的大孩子幫忙餵寶寶,最直接的好處是什麼?', ['寶寶能得到更多食物和保護', '大孩子可以換新羽毛', '鳥巢會自己變大', '寶寶以後不用學飛'], '幫手會帶食物回來,也會一起趕走靠近鳥巢的動物。'],
  ['石虎住在淺山,離人的農田和馬路很近。下面哪一個做法最能幫牠?', ['在路下面做涵洞,讓牠安全通過', '把牠抓到高山上放走', '每天在路邊放貓飼料', '晚上在馬路上開很亮的燈'], '圍網和涵洞可以引導動物從馬路下面走過去,減少被車撞的危險。'],
  ['穿山甲一胎通常只生一隻。這代表什麼?', ['數量變少以後,很難快快增加', '牠不需要照顧寶寶', '牠很快就能住滿整座山', '寶寶一出生就會挖洞'], '生得[˙ㄉㄜ]少,族群恢復就慢,所以更需要保護。']
]]);
MY.LV.push(
  { t: '翻線索卡,答對就揭開一個特徵,把不符合的劃掉', c: ['blackBear', 'macaque', 'pangolin', 'lanque', 'owl', 'treeFrog'], a: ['macaque', 'lanque', 'treeFrog'], q: [['feather', 'egg'], ['ant', 'plant'], ['ball', 'endT']] },
  { t: '「沒有」也是線索:沒有羽毛,就能劃掉有羽毛的', c: ['leopardCat', 'pangolin', 'civet', 'macaque', 'barbet', 'owl'], a: ['civet', 'leopardCat', 'owl'], q: [['spots', 'feather'], ['ant', 'plant'], ['ball', 'night']] },
  { t: '長[ㄓㄤˇ]得[˙ㄉㄜ]很像的鹿和山羊:先問能分開牠們的特徵', c: ['muntjac', 'sambarDeer', 'sikaDeer', 'goat', 'blackBear', 'leopardCat', 'macaque'], a: ['muntjac', 'sambarDeer', 'goat'], q: [['fhorn', 'horn'], ['bark', 'shed'], ['plant', 'spots'], ['cheek', 'endT']] },
  { t: '山林大挑戰:九位候選', c: ['lanque', 'owl', 'swinhoe', 'barbet', 'treeFrog', 'macaque', 'pangolin', 'goat', 'sikaDeer'], a: ['swinhoe', 'barbet', 'sikaDeer', 'pangolin'], q: [['horn', 'feather'], ['help', 'egg'], ['ground', 'hole'], ['plant', 'endT']] }
);
// 台灣濕地與海岸
MY.Q.push([[
  ['寄居蟹為什麼要住進空螺殼?', ['肚子軟軟的,需要保護', '殼裡面有食物', '這樣游得[˙ㄉㄜ]比較快', '想假裝成石頭'], '寄居蟹的肚子沒有硬殼,要靠螺殼保護。'],
  ['黑面琵鷺怎麼在水裡找魚?', ['把嘴放進水裡左右掃動', '從空中衝進水裡', '用腳把魚抓上岸', '站著等魚跳進嘴裡'], '牠用飯匙一樣的嘴左右掃動,碰到魚就夾起來。'],
  ['一隻螯特別大的招潮蟹,是公的還是母的?', ['公的', '母的', '公的、母的都有', '只有小螃蟹才有'], '只有公的招潮蟹才有一隻特別大的螯,母的兩隻都小小的。'],
  ['彈塗魚離開水的時候,皮膚為什麼要保持濕潤?', ['濕濕的皮膚可以幫忙呼吸', '這樣比較好看', '才不會被太陽照到', '這樣身體會變輕'], '彈塗魚在水外面會用皮膚呼吸,皮膚乾掉就不行了。'],
  ['泥灘上有很多小泥球,最可能是誰留下來的?', ['招潮蟹', '小白鷺', '烏魚', '蚵仔'], '招潮蟹吃掉泥裡的養分,再把泥吐成小泥球。'],
  ['螃蟹的硬殼不會變大,牠要怎麼長[ㄓㄤˇ]大?', ['脫掉舊殼,換上新殼', '把殼撐破後補起來', '搬進別人的殼', '把殼磨薄'], '螃蟹、蝦子和鱟[ㄏㄡˋ]都要脫掉舊殼,才能長[ㄓㄤˇ]大。'],
  ['小白鷺在淺水裡一直抖腳,是在做什麼?', ['把躲起來的小魚小蝦趕出來', '覺得水太冷', '洗腳', '跟同伴打招呼'], '小白鷺用腳攪動水底,小魚小蝦一跑出來就被牠啄住。'],
  ['鸕鷀站在石頭上張開翅膀,通常是在做什麼?', ['把翅膀晾乾', '嚇走螃蟹', '準備睡覺', '量風有多大'], '鸕鷀潛水抓魚以後,會張開翅膀晾乾。']
], [
  ['鱟[ㄏㄡˋ]看起來像螃蟹。下面哪一種動物,其實和牠比較親?', ['蜘蛛', '寄居蟹', '蝦子', '海龜'], '鱟[ㄏㄡˋ]和蜘蛛、蠍子比較親。長[ㄓㄤˇ]得[˙ㄉㄜ]像,不一定就是近親。'],
  ['會游泳的鳥,腳上一定有蹼嗎?', ['不一定,紅冠水雞沒有蹼也會游', '一定有,不然會沉下去', '一定有,蹼是用來呼吸的', '有蹼的鳥反而不會游泳'], '紅冠水雞的腳趾長[ㄔㄤˊ]長[ㄔㄤˊ]的,沒有蹼,照樣很會游泳。'],
  ['在海邊看到漂亮的空螺殼,最好怎麼做?', ['留在原地,寄居蟹可能會用到', '全部撿回家', '把它敲碎', '丟進垃圾桶'], '空螺殼是寄居蟹的家。撿走了,牠們就很難找到合適的殼。'],
  ['夏天的時候,大部分的黑面琵鷺在哪裡?', ['朝鮮半島西邊的小島上養寶寶', '台灣的高山上', '澳洲的沙漠', '北極的冰上'], '黑面琵鷺冬天來台灣,夏天飛到朝鮮半島西邊的小島上生蛋、養寶寶。'],
  ['翠鳥要在土坡上挖洞養寶寶。河岸全部鋪上水泥,會怎麼樣?', ['牠找不到地方築巢', '牠的巢變得更安全', '魚會自己跳上岸', '牠會改成在水裡生蛋'], '翠鳥需要直直的土坡來挖洞。保留自然的河岸,牠才能住下來。'],
  ['蚵仔不會走來走去,牠怎麼吃東西?', ['過濾海水,吃裡面的小東西', '等小魚游進殼裡再夾住', '晚上爬出去找東西吃', '不用吃東西'], '蚵仔讓海水流過身體,把裡面的小東西留下來吃掉。'],
  ['每年冬天,成群的烏魚游到台灣西南邊的海裡,主要是為了什麼?', ['產卵', '脫殼', '躲颱風', '學習滑翔'], '烏魚冬天南下,到台灣西南邊的海裡產卵。'],
  ['鱟[ㄏㄡˋ]的血可以幫人類做什麼?', ['檢查藥品有沒有被細菌污染', '做成藍色的顏料', '當成汽油', '讓海水變淡'], '鱟[ㄏㄡˋ]的藍色血液碰到細菌的毒素會有反應,可以用來檢查藥品。']
]]);
MY.LV.push(
  { t: '名字和長相會騙人:看身體怎麼長[ㄓㄤˇ]大', c: ['tide', 'mud', 'hermit', 'clam', 'horseshoeCrab', 'oyster'], a: ['horseshoeCrab', 'oyster', 'hermit'], q: [['spine', 'crust'], ['borrow', 'two'], ['fixed', 'molt']] },
  { t: '候選全部是鳥:有的問題問了也沒有用', c: ['egret', 'nightHeron', 'spoonbill', 'kingfisher', 'moorhen', 'cormorant'], a: ['spoonbill', 'cormorant', 'nightHeron'], q: [['feather', 'white'], ['dive', 'swim'], ['sweep', 'winter'], ['bank', 'tree']] },
  { t: '線索寫的是行為:想一想誰會這樣做', c: ['tide', 'mud', 'hermit', 'clam', 'horseshoeCrab', 'egret', 'kingfisher', 'moorhen'], a: ['clam', 'kingfisher', 'mud'], q: [['claw', 'spine'], ['borrow', 'molt'], ['tail', 'feather'], ['dive', 'tree']] },
  { t: '濕地大挑戰:九位候選', c: ['tide', 'horseshoeCrab', 'mud', 'oyster', 'mullet', 'egret', 'nightHeron', 'spoonbill', 'cormorant'], a: ['mullet', 'egret', 'horseshoeCrab', 'spoonbill'], q: [['claw', 'spine'], ['fixed', 'molt'], ['white', 'feather'], ['tree', 'winter']] }
);
// 台灣海洋與離島
MY.Q.push([[
  ['海豚和鯨魚屬於哪一類動物?', ['哺乳類', '魚類', '爬蟲類', '兩棲類'], '海豚和鯨魚用肺呼吸,寶寶喝奶長[ㄓㄤˇ]大,都是哺乳類。'],
  ['長[ㄓㄤˇ]大的綠蠵龜,主要吃什麼?', ['海草和海藻', '鯊魚', '椰子', '小鳥'], '長[ㄓㄤˇ]大的綠蠵龜主要吃海草和海藻。'],
  ['飛魚為什麼要衝出水面滑翔?', ['躲開水裡的大魚', '去樹上找果實', '曬太陽取暖', '到空中喝雨水'], '飛魚被鮪魚、旗魚這類大魚追的時候,會衝出水面逃走。'],
  ['小丑魚平常住在哪裡?', ['海葵裡', '沙灘的洞裡', '紅樹林的樹上', '鯨魚的嘴裡'], '小丑魚住在海葵裡,海葵的觸手會幫牠擋住敵人。'],
  ['海龜媽媽到哪裡產卵?', ['沙灘上', '珊瑚裡', '海草上', '深海的石頭下'], '海龜媽媽會爬上沙灘,挖洞把蛋埋起來。'],
  ['長[ㄓㄤˇ]大的椰子蟹如果一直泡在水裡,會怎麼樣?', ['會淹死', '會長[ㄓㄤˇ]得[˙ㄉㄜ]更快', '會變成魚', '會換一個顏色'], '椰子蟹長[ㄓㄤˇ]大以後住在陸地上,泡在水裡太久會淹死。'],
  ['中華白海豚剛出生的時候,是什麼顏色?', ['深灰色', '粉紅色', '純白色', '綠色'], '寶寶是深灰色,長[ㄓㄤˇ]大以後顏色越來越淡,變成白色或粉紅色。'],
  ['玳瑁和綠蠵龜都要浮上水面。牠們上來做什麼?', ['換氣', '曬乾背甲', '找淡水喝', '看路'], '海龜用肺呼吸,所以要浮上水面換氣。']
], [
  ['硨磲貝白天會打開殼曬太陽。最主要的原因是什麼?', ['讓身體裡的藻類照到光,製造養分', '把殼曬乾,才不會發霉', '吸引小鳥來玩', '把海水曬成鹽'], '藻類照到光就能製造養分,也會分給硨磲貝。'],
  ['抹香鯨在黑漆漆的深海裡,怎麼找到魷魚?', ['發出聲音,再聽回音', '用頭上的燈照亮', '用鬍鬚碰海底', '跟著海龜走'], '這叫做回聲定位。很多海豚也會用聲音找東西。'],
  ['在海邊發現受傷的海龜,應該怎麼做?', ['打 118 通報,說清楚地點', '馬上把牠推回海裡', '帶回家養', '倒自來水幫牠洗澡'], '擱淺的海龜可能受傷或生病,推回海裡會有危險。打 118,請專業的人來幫忙。'],
  ['一群小丑魚裡,母魚不見了。接下來會怎麼樣?', ['最大的公魚變成母魚', '全部的魚都離開海葵', '海葵會變成母魚', '小魚馬上生出新的母魚'], '小丑魚裡最大的是母魚。牠不見了,第二大的公魚就會變成母魚。'],
  ['鯨魚噴出來的「水柱」,主要是什麼?', ['從肺裡呼出來的氣', '喝進去的海水', '吃剩的魷魚汁', '流下來的汗'], '鯨魚浮上來,先用噴氣孔把舊的空氣呼出去,看起來就像水柱。'],
  ['大部分的魚,體溫都和海水差不多。黑鮪魚有什麼不同?', ['能讓身體比海水溫暖', '身體永遠像冰一樣冷', '沒有血液', '冬天會長[ㄓㄤˇ]出毛'], '黑鮪魚有特別的血管,可以把游泳產生的熱留在身體裡。'],
  ['下面哪一組動物,身上都有殼,卻完全不是同一類?', ['玳瑁和硨磲貝', '玳瑁和綠蠵龜', '文蛤和蚵仔', '招潮蟹和椰子蟹'], '玳瑁是爬蟲類,有脊椎骨;硨磲貝是貝類,沒有脊椎骨。'],
  ['小時候的椰子蟹和寄居蟹有什麼地方很像?', ['都會背空螺殼', '都住在海葵裡', '都會飛', '都有兩片殼'], '椰子蟹是寄居蟹的親戚,小時候也會背空螺殼,長[ㄓㄤˇ]大才不背。']
]]);
MY.LV.push(
  { t: '住在海裡的,不一定是魚', c: ['sperm', 'whiteDolphin', 'turtle', 'flyingFish', 'clown', 'tuna', 'giantclam'], a: ['whiteDolphin', 'turtle', 'tuna'], q: [['shell', 'fish'], ['beach', 'milk'], ['glide', 'air'], ['anem', 'near']] },
  { t: '一條線索說兩件事:兩件都要符合', c: ['sperm', 'whiteDolphin', 'turtle', 'hawksbill', 'coconutCrab', 'flyingFish', 'clown', 'giantclam'], a: ['turtle', 'coconutCrab', 'sperm'], q: [['fish', 'nf'], ['land', 'ab'], ['squid', 'sponge'], ['anem', 'near']] },
  { t: '共生:有些生物一輩子都有好夥伴', c: ['clown', 'giantclam', 'coconutCrab', 'turtle', 'hawksbill', 'flyingFish', 'whiteDolphin', 'tuna'], a: ['clown', 'giantclam', 'hawksbill'], q: [['anem', 'symb'], ['glide', 'fish'], ['milk', 'beach'], ['land', 'sponge']] },
  { t: '海洋大挑戰:九位候選', c: ['sperm', 'whiteDolphin', 'turtle', 'hawksbill', 'flyingFish', 'clown', 'tuna', 'coconutCrab', 'giantclam'], a: ['hawksbill', 'flyingFish', 'sperm', 'coconutCrab'], q: [['glide', 'fish'], ['beach', 'air'], ['land', 'near'], ['sponge', 'symb']] }
);
// 日本
MY.Q.push([[
  ['日本獼猴和台灣獼猴,哪裡最容易分辨?', ['尾巴:日本獼猴的很短', '腳:日本獼猴有六隻腳', '臉:日本獼猴的是藍色', '嘴:日本獼猴有鳥嘴'], '日本獼猴的尾巴大約 10 公分,台灣獼猴的有 26 到 45 公分。'],
  ['日本鼯鼠怎麼從這棵樹到那棵樹?', ['張開皮膜滑過去', '拍動翅膀飛過去', '用尾巴彈過去', '挖地道過去'], '牠的前腳和後腳之間有皮膜,張開來就像滑翔翼。'],
  ['日本黑熊冬眠的時候,會做哪一件事?', ['不吃東西,在洞裡休息', '每天出來抓魚', '搬到海邊住', '在樹上唱歌'], '日本黑熊冬眠時不吃東西,也不大小便。'],
  ['日本大鯢[ㄋㄧˊ]是哪一類動物?', ['兩棲類', '魚類', '哺乳類', '鳥類'], '大鯢[ㄋㄧˊ]和青蛙一樣是兩棲類,而且是很大的一種。'],
  ['山原水雞晚上爬到樹上休息,可能是為了躲開誰?', ['蛇', '鯨魚', '蝴蝶', '海龜'], '科學家認為,山原水雞晚上到樹上睡,是為了躲開蛇。'],
  ['北海道的毛腿漁鴞[ㄒㄧㄠ],主要吃什麼?', ['淡水魚', '竹葉', '松果', '花蜜'], '毛腿漁鴞[ㄒㄧㄠ]是會抓魚的大型貓頭鷹。'],
  ['哪些地方的日本野兔,冬天會換上白色的毛?', ['會下很多雪的地方', '有火山的地方', '最熱的海島', '大城市的中心'], '東北地方和日本海側常下雪,那裡的野兔冬天會變白。'],
  ['秋天過後的日本睡鼠,在冬天裡怎麼睡?', ['縮成一顆球', '張開四隻腳站著', '泡在水裡', '倒掛在屋簷下'], '日本睡鼠冬眠時縮得[˙ㄉㄜ]圓圓的,像一顆小毛球。']
], [
  ['日本睡鼠冬眠以前,體重差不多變成兩倍。這是為什麼?', ['存下脂肪,冬眠時慢慢用', '變重才不會被風吹走', '肚子裡裝滿了水', '長[ㄓㄤˇ]出了更多骨頭'], '冬眠時不吃東西,就靠身體裡的脂肪過冬。'],
  ['夏天去北海道,很難看到虎頭海鵰[ㄉㄧㄠ]。為什麼?', ['牠們飛回俄羅斯東部養寶寶', '牠們在洞裡睡覺', '牠們換成綠色的羽毛', '牠們搬到沖繩避暑'], '虎頭海鵰[ㄉㄧㄠ]冬天才到北海道過冬,夏天在俄羅斯東部養寶寶。'],
  ['奄美黑兔只住在日本的兩座島上。如果那裡的都不見了,會怎麼樣?', ['野外就再也沒有這種兔子', '其他國家的會自己游過來', '別種兔子會變成奄美黑兔', '沒有影響,台灣還有很多'], '特有種只在一個地方有,那裡消失了,野外就沒有了。'],
  ['沖繩的山原水雞幾乎不會飛。人們帶來的哪種動物,讓牠的數量變少?', ['獴[ㄇㄥˊ]', '海龜', '蜜蜂', '小丑魚'], '人們放到島上的獴[ㄇㄥˊ]會抓山原水雞。外來種可能傷害原本住在那裡的動物。'],
  ['晚上在奄美大島開車,為什麼要特別慢?', ['奄美黑兔晚上會出來活動', '晚上馬路會變窄', '海龜會飛過馬路', '兔子會跟車子賽跑'], '奄美黑兔白天在洞裡休息,晚上才出來,很容易被車撞到。'],
  ['同樣是黑熊,台灣的不冬眠,日本的會。這告訴我們什麼?', ['同一種動物,習性也會因環境不同', '其中一種不是真的熊', '台灣的熊不用睡覺', '日本的熊不會走路'], '台灣黑熊和日本黑熊是同一種熊的不同亞種,住的環境不同,過冬的方法也不同。'],
  ['西表山貓和台灣的石虎有什麼關係?', ['都是同一種動物,只是住在不同的地方', '一種是貓,一種是老虎', '石虎是西表山貓的寶寶', '完全沒有關係'], '分析遺傳資料以後,科學家知道牠們都是豹貓,只是一個住在西表島,一個住在台灣。'],
  ['北海道的人提醒大家不要餵狐狸。哪一個是主要原因?', ['狐狸不怕人以後,容易出意外', '狐狸只吃石頭', '狐狸吃了會長[ㄓㄤˇ]出翅膀', '狐狸已經冬眠了'], '餵食會讓狐狸靠近人和馬路。野生狐狸也可能帶有寄生蟲,千萬不要摸也不要餵。']
]]);
MY.LV.push(
  { t: '冬天來了:冬眠、換毛,還是照常活動?', c: ['jpDormouse', 'jpBlackBear', 'jpMacaque', 'jpSerow', 'jpCrane', 'jpHare', 'jpFox'], a: ['jpHare', 'jpDormouse', 'jpFox'], q: [['snow', 'hib'], ['feather', 'horn'], ['cheek', 'endJ']] },
  { t: '特有種:哪些動物只有日本才有?', c: ['jpMacaque', 'jpFlyingSquirrel', 'jpRail', 'jpGiantSalamander', 'jpFishOwl', 'jpSeaEagle', 'jpCrane', 'jpAmamiRabbit'], a: ['jpRail', 'jpGiantSalamander', 'jpFishOwl'], q: [['glide', 'egg'], ['visit', 'night'], ['nofly', 'endJ']] },
  { t: '台灣和日本的近親:一對一對比比看', c: ['macaque', 'jpMacaque', 'goat', 'jpSerow', 'sikaDeer', 'jpDeer', 'leopardCat', 'jpIriomote'], a: ['jpSerow', 'macaque', 'jpDeer', 'jpIriomote'], q: [['fhorn', 'horn'], ['shed', 'spots'], ['iri', 'inJ'], ['cheek', 'endT']] },
  { t: '日本大挑戰:九位候選', c: ['jpMacaque', 'jpDormouse', 'jpBlackBear', 'jpFlyingSquirrel', 'jpSerow', 'jpRail', 'jpFishOwl', 'jpCrane', 'jpSeaEagle'], a: ['jpFlyingSquirrel', 'jpCrane', 'jpSeaEagle', 'jpBlackBear'], q: [['horn', 'feather'], ['visit', 'hib'], ['nofly', 'endJ'], ['glide', 'eatfish']] }
);
MY.LV.forEach(L => {      // 星星門檻照「最壞要幾條線索」算:第 3 顆可以多答 1 題(答錯一次也拿得到)
  L.my = 1; L.M = MY.depth(L.c, MY.keys(L)) + 1; L.N = L.M + 2; L.g = MY.LV.indexOf(L) >> 2;
  L.rules = ['找出神祕生物', `答題不超過 ${L.N} 題,最多猜錯 1 次`, `答題不超過 ${L.M} 題,線索足夠才猜,而且一次猜對`];
});
MGL.quiz.push(...MY.LV); MG_NEW.quiz = 7;
MG_CH.quiz = [{ n: '線索尋寶', em: '🔎', k: 6 }, { n: '台灣山林', em: '⛰️', k: 4 }, { n: '濕地與海岸', em: '🦀', k: 4 }, { n: '海洋與離島', em: '🌊', k: 4 }, { n: '日本', em: '🗾', k: 4 }];

// ---- 畫面 ----
MY.CSS = `<style>.my,.my *{box-sizing:border-box}.my{position:absolute;inset:0;line-height:1.3;color:#4a3826}.my button{font:inherit;color:inherit;cursor:pointer;touch-action:manipulation}
  .my .mt{position:absolute;border:4px solid #8a6d3b;border-radius:16px;background:#fffaf0;font-size:19px;font-weight:700;text-align:center;padding:2px;overflow:hidden}
  .my .mt.sel{border-color:#e65100;background:#ffedc2}.my .mt.out{background:#ddd5c8}.my .mt.out .mf,.my .mt.out .mn{opacity:.4}
  .my .mn{position:absolute;left:0;right:0;bottom:2px;white-space:nowrap;letter-spacing:-2px}
  .my .mx{position:absolute;right:0;top:0;width:56px;height:56px;border-radius:14px;border:3px solid #b9a27a;background:#fff;font-size:26px;font-weight:700;color:#c62828;padding:0}
  .my .mp{position:absolute;left:14px;top:414px;width:586px;height:258px;border:4px solid #8a6d3b;border-radius:16px;background:#fff9e8;padding:2px 14px;font-size:20px;line-height:1.35}
  .my .mh1{position:absolute;left:612px;top:4px;width:398px;height:50px;border-radius:16px;background:#5a4a3a;color:#fff;font-size:20px;display:flex;align-items:center;justify-content:center;gap:16px}
  .my .mr{position:absolute;top:57px;width:195px;font-size:20px;font-weight:700;text-align:center;border-radius:10px;background:#e8f3ff}
  .my .mc{position:absolute;width:195px;border-radius:14px;border:4px solid #4b8fe8;background:#e8f3ff;line-height:1.25;padding:0 2px}
  .my .mc.hard{border-color:#b0533c;background:#ffe9df}
  .my .mc.y{background:#d8f3dc;border-color:#3f8f4f}.my .mc.n{background:#fbdcdc;border-color:#b45050}.my .glow{box-shadow:0 0 0 6px #ff9f1c}
  .my.ask>:not(.mq){visibility:hidden}.my .mq{position:absolute;inset:0;background:#fff3d6;border-radius:16px;padding:16px 40px;z-index:5}
  .my .mq h3{margin:0 0 14px;font-size:27px;line-height:1.45;font-weight:700;padding-right:150px}
  .my .mo{display:grid;grid-template-columns:1fr 1fr;gap:16px}.my .mo button{min-height:112px;border-radius:18px;border:4px solid #8a6d3b;background:#fff;font-size:24px;line-height:1.35;padding:6px 14px}
  .my .mo .good{background:#c4ecb0;border-color:#3f8f4f}.my .mo .bad{background:#f6c9c9;border-color:#b45050}.my .mo button:disabled{opacity:1;cursor:default}.my .mo .grey{opacity:.35!important}
  .my .mw{margin-top:16px;font-size:23px;line-height:1.45;background:#fff;border-radius:16px;padding:10px 18px}</style>`;
MY.play = (play, done, loc, Ls) => {
  const L = Ls[0], ans = rand(L.a), ks = MY.keys(L), deck = MY.Q[L.g].map(q => shuffle(q)), at = [0, 0], pend = {}, clue = {}, out = new Set(), wrong = new Set(), H = L.c.length > 6 ? 129 : 197;
  let used = 0, miss = 0, sel = null, quiz = null, note = '點一位生物,看牠的檔案。不符合線索的,就按 ✕ 劃掉。', over = false, tm = 0;
  const nm = id => FRIENDS[id].n, $ = s => play.querySelector(s), $$ = s => [...play.querySelectorAll(s)], txt = k => MY.F[k][clue[k] ? 1 : 2];
  const glow = e => { if (!e) return; e.classList.add('glow'); vClear(tm); tm = vTimeout(() => e.classList.remove('glow'), 2600); };
  const tell = t => { note = t; sel = null; draw(); say(t, 'guide'); };
  function draw() {
    const rh = Math.floor((580 - (L.q.length - 1) * 8) / L.q.length), st = used <= L.M && !miss ? `⭐⭐⭐ ${zh(L.M + ' 題以內')}` : used <= L.N && miss <= 1 ? `⭐⭐ ${zh(L.N + ' 題以內')}` : '⭐';
    const card = (k, h, i) => { const o = k in clue; return `<button class="mc ${h ? 'hard' : ''} ${o ? (clue[k] ? 'y' : 'n') : ''}" data-k="${k}" data-h="${h}" style="left:${h ? 815 : 612}px;top:${92 + i * (rh + 8)}px;height:${rh}px;font-size:${L.q.length < 4 ? 22 : 19}px" ${o ? 'disabled' : ''}>${o ? (clue[k] ? '✔ ' : '✘ ') + zh(txt(k)) : zh(MY.F[k][0])}</button>`; };
    play.innerHTML = `${MY.CSS}<div class="my">` + L.c.map((id, i) => { const x = 14 + i % 3 * 198, y = 4 + Math.floor(i / 3) * (H + 7), o = out.has(id);
      return `<div class="mt ${o ? 'out' : ''} ${sel === id ? 'sel' : ''}" data-id="${id}" role="button" style="left:${x}px;top:${y}px;width:190px;height:${H}px"><div class="mf" style="margin:${H < 150 ? 0 : 8}px 48px 0 0">${face(id, H < 150 ? 84 : 128)}</div><div class="mn">${zh(nm(id).length > 5 ? nm(id).replace('台灣', '') : nm(id))}</div><button class="mx" data-x="${id}" aria-label="${(o ? '恢復' : '劃掉') + nm(id)}">${o ? '↩' : '✕'}</button></div>`; }).join('') +
      `<div class="mp">${sel ? `<b style="display:block;font-size:23px;line-height:52px">${zh(nm(sel))}</b><div>${zh(MY.SP[sel][2])}</div>` : `<div style="display:flex;gap:14px;align-items:center;height:100%"><div style="font-size:76px;flex:none">❓</div><div style="font-size:23px">${zh(note)}</div></div>`}</div>` +
      `<div class="mh1"><span>${zh('答了 ' + used + ' 題')}</span><span>${st}</span></div>` +
      `<div class="mr" style="left:612px">${zh('🌱 簡單題')}</div><div class="mr" style="left:815px;background:#ffe9df">${zh('🔥 困難題')}</div>` + L.q.map((r, i) => card(r[0], 0, i) + card(r[1], 1, i)).join('') + '</div>';
    if (sel && !wrong.has(sel)) { const b = put($('.my'), btn('👉 就是牠!', 0, 420, () => guess(sel), 'go')); b.style.left = 'auto'; b.style.right = '436px'; b.style.fontSize = '22px'; b.style.padding = '2px 16px'; b.id = 'mg'; }
    $$('.mt').forEach(e => e.onclick = () => { if (over) return; sel = e.dataset.id; SND.pop(); draw(); });
    $$('.mx').forEach(e => e.onclick = v => { v.stopPropagation(); if (over || wrong.has(e.dataset.x)) return; const id = e.dataset.x; out.has(id) ? out.delete(id) : out.add(id); SND.pop(); draw(); });
    $$('.mc').forEach(e => e.onclick = () => !over && ask(e.dataset.k, +e.dataset.h));
  }
  // 題目:答對揭開特徵;答錯看原因,換一題再答。還沒答就回去,下次打開是同一題(不能一直換到會的)
  function ask(k, h) {
    if (!pend[k]) { const q = deck[h][at[h]++ % deck[h].length]; pend[k] = { q, o: shuffle(q[1]) }; }
    const { q, o } = pend[k], p = document.createElement('div'); let end = false; if (quiz) quiz.p.remove(); p.className = 'mq'; quiz = { p, q, k }; $('.my').appendChild(p); $('.my').classList.add('ask');
    p.innerHTML = `<h3>${h ? '🔥' : '🌱'} ${zh(q[0])}</h3><div class="mo">${o.map((t, i) => `<button data-i="${i}">${zh(t)}</button>`).join('')}</div><div class="mw" style="display:none"></div>`;
    const bk = put(p, btn('◀ 回去', 0, 12, () => { quiz = null; p.remove(); $('.my').classList.remove('ask'); stopVoice(); }, 'bk')); bk.style.left = 'auto'; bk.style.right = '20px'; bk.style.minHeight = '56px';
    if (buff('grey', 0) > 0) { grey(); compFire(); }
    p.querySelectorAll('.mo button').forEach(b => b.onclick = () => {
      if (end) return; end = true; const ok = o[b.dataset.i] === q[1][0]; delete pend[k]; bk.remove(); quiz.end = true;
      if (ok || perfMiss()) used++;      // 夥伴的護盾擋掉的那一次不算
      p.querySelectorAll('.mo button').forEach(x => { x.disabled = true; if (o[x.dataset.i] === q[1][0]) x.classList.add('good'); }); if (!ok) b.classList.add('bad');
      SND[ok ? 'ok' : 'soft'](); const w = p.querySelector('.mw'); w.style.display = 'block'; w.innerHTML = (ok ? '✅ ' : '🧭 ') + zh(q[2]); say(q[2], 'guide');
      const go = put(p, btn(ok ? '揭開線索 ▶' : '換一題 ▶', 392, 590, () => { quiz = null; p.remove(); stopVoice(); if (!ok) { ask(k, h); return; } clue[k] = MY.has(ans, k); tell('線索:' + txt(k) + '。誰不符合?按 ✕ 劃掉。'); glow($(`.mc[data-k="${k}"]`)); }, 'go')); go.id = 'mgo';
    });
    say(q[0], 'guide');
  }
  function grey() { const b = [...quiz.p.querySelectorAll('.mo button:not(.grey)')].find(x => pend[quiz.k].o[x.dataset.i] !== quiz.q[1][0]); if (b && quiz.p.querySelectorAll('.grey').length < 2) { b.classList.add('grey'); b.disabled = true; } }
  function guess(id) {
    if (over) return; const f = MY.fit(L.c, clue);
    if (id !== ans) {
      if (perfMiss()) miss++; SND.soft(); wrong.add(id); out.add(id); const k = Object.keys(clue).find(x => MY.has(id, x) !== clue[x]);
      tell(k ? `不是${nm(id)}。線索說「${txt(k)}」,和牠不一樣。` : `不是${nm(id)}。現在的線索還分不出來,再揭開一條吧。`); return;
    }
    over = true; const sure = f.length === 1, ok = MY.ok(L, used, miss, sure), t = MY.SP[ans][3]; SND.ok();
    play.innerHTML = `${MY.CSS}<div class="my"><div class="mq" style="text-align:center"><div>${face(ans, 170)}</div><b style="font-size:32px">${zh('神祕生物是' + nm(ans) + '!')}</b>
      <div class="mw" style="text-align:left;font-size:21px">${zh(MY.SP[ans][2])}</div><div class="mw" style="text-align:left;background:#e7f7dc">💡 ${zh(t)}</div>${sure ? '' : `<div class="mw" style="text-align:left;font-size:20px">🍀 ${zh('線索還不夠分出全部候選,這次有一點運氣。')}</div>`}</div></div>`;
    let gone = false; const b = put($('.mq'), btn('完成 ✓', 420, 600, () => { if (gone) return; gone = true; ADV.treasure = true; done({ how: 'treasure', sc: Math.max(.2, 1 - .1 * (Math.max(0, used - L.M) + miss)), ok, rules: L.rules }); }, 'go')); b.id = 'mend';
    say('神祕生物是' + nm(ans) + '!' + t, 'guide');
  }
  draw(); say('神祕生物躲在這幾位裡面。翻開線索卡,答對就會揭開一個特徵。', 'guide');
  window.__mystery = { L, ans, clue, out, get used() { return used; }, get miss() { return miss; }, get quiz() { return quiz; }, get over() { return over; } };      // 測試用
  return {
    stop() { over = true; vClear(tm); },
    hint() {      // 只給推理方向,不說答案
      if (over) return; if (quiz) { if (!quiz.end) grey(); return; }
      const f = MY.fit(L.c, clue), bad = L.c.find(id => !out.has(id) && !f.includes(id)), lost = f.find(id => out.has(id) && !wrong.has(id));
      if (bad) { const k = Object.keys(clue).find(x => MY.has(bad, x) !== clue[x]); tell(`線索說「${txt(k)}」。再看看檔案,還有誰不符合?`); glow($(`.mc[data-k="${k}"]`)); return; }
      if (lost) { tell('有一位符合全部的線索,卻被劃掉了。再檢查一次吧。'); return; }
      if (f.length === 1) { tell('線索已經夠了。看看誰還沒被劃掉!'); return; }
      const k = MY.best(f.filter(id => !wrong.has(id)), ks.filter(x => !(x in clue))); tell('發亮的這張卡,可以把剩下的候選分成兩邊。'); glow($(`.mc[data-k="${k}"]`));
    }
  };
};
{ const old = GAMES.quiz; GAMES.quiz = (p, d, l, Ls) => Ls && Ls[0] && Ls[0].my ? MY.play(p, d, l, Ls) : old(p, d, l, Ls); }
