'use strict';
/* ===== 料理動畫:依真實的做法,一步一步示範(揉麵團、加蔥、攪拌、壓扁、煎…),並標出建議的時間 =====
   COOK_STEPS 每道料理一行:  料理名稱=動作|說明|時間#動作|說明|時間 …
   動作有:knead 揉 add 加入 mix 攪拌 flatten 壓扁/擀平 roll 捲/包/捏 fry 煎 boil 煮 simmer 燉滷 steam 蒸 bake 烤箱 deepfry 炸
          grill 火烤 stirfry 炒 chop 切 cool 放涼/冷凍 blend 打汁 soak 浸泡 rest 靜置/發酵 pour 淋/倒 season 調味 grind 搗磨
   時間可以留空。新增料理:加一行即可(沒有寫的料理,會用食材自動排出簡單的步驟)。
   時間和做法是依一般家庭食譜的建議寫成的,不同食譜會有一點差異。 */
const COOK_STEPS = `阿給=soak|把冬粉用水泡軟|約 10 分鐘#add|油豆腐挖一個洞,塞進冬粉#roll|用魚漿把開口封起來#steam|放進蒸鍋蒸熟|約 15 分鐘#pour|淋上甜辣醬
魚酥=mix|麵粉加水,調成薄薄的麵糊#add|放進小魚乾,拌勻#deepfry|油燒熱,用中溫炸到金黃酥脆|約 3 到 4 分鐘#cool|撈起來瀝油,放涼|約 5 分鐘
鐵蛋=boil|雞蛋用冷水煮到熟|水滾後約 8 分鐘#simmer|加醬油,用小火滷|約 30 分鐘#bake|放進烤箱,用低溫烤乾|約 30 分鐘#rest|重[ㄔㄨㄥˊ]複滷和烤,蛋會越來越有嚼勁|重[ㄔㄨㄥˊ]複 3 次
酸梅湯=soak|烏梅用水泡開|約 30 分鐘#boil|加水煮滾,再轉小火|約 30 分鐘#add|加入冰糖,煮到融化#cool|放涼,放進冰箱冰起來
紅豆餅=mix|麵粉加蛋和牛奶,攪成麵糊#rest|麵糊靜置一下|約 15 分鐘#add|倒進模具,放上紅豆餡#bake|兩面都烤到金黃|每面約 2 到 3 分鐘
小蛋糕=mix|雞蛋加冰糖,打到變白變蓬鬆|約 5 分鐘#add|加入麵粉,輕輕拌勻#pour|倒進小杯子裡#bake|放進烤箱,170 度烤|約 20 分鐘
蝦捲=chop|蝦子剝殼,切碎,加調味拌勻#roll|用海苔包起來,捲緊#deepfry|油燒熱,炸到金黃|約 3 到 4 分鐘
烤魷魚=soak|魷魚洗乾淨,用醬油醃一下|約 20 分鐘#grill|放上烤架,用中火烤|每面約 4 分鐘#season|刷上醬油,再烤一下|約 1 分鐘
魚丸湯=mix|魚漿加一點鹽,用力攪到有黏性#roll|擠成一顆一顆圓圓的魚丸#boil|放進熱水,煮到魚丸浮起來|約 5 分鐘#add|撒上蔥花
鮮魚湯=boil|小魚乾加水,煮出鮮味|約 15 分鐘#season|加一點鹽調味#add|撒上蔥花
孔雀餅乾=mix|奶油和冰糖攪拌均勻#add|加入麵粉,揉成麵團#rest|放進冰箱冷藏|約 30 分鐘#flatten|擀平,用模具壓出形狀#bake|170 度烤到微微金黃|約 12 到 15 分鐘
蔥油餅=knead|麵粉加水,揉成光滑的麵團|醒麵約 30 分鐘#add|加入切好的蔥花#mix|攪拌均勻#flatten|壓扁成圓餅#fry|中小火,兩面煎到金黃酥脆|每面約 3 分鐘
小籠包=knead|麵粉加水,揉成麵團|醒麵約 30 分鐘#mix|豬肉加醬油調味,攪拌到有黏性#roll|包上餡料,捏出一圈小褶子#steam|大火蒸熟|約 8 到 10 分鐘
牛肉麵=chop|牛肉切成大塊#stirfry|先把牛肉炒到表面變色|約 3 分鐘#simmer|加水和醬油,小火慢慢燉|約 1 個半小時#boil|另外煮麵條|約 4 分鐘#pour|麵放進碗裡,淋上牛肉湯
青草茶=soak|青草洗乾淨#boil|加水煮滾,再轉小火|約 30 分鐘#add|加入冰糖,煮到融化#cool|放涼,冰起來喝更清涼
東坡肉=chop|豬肉切成方方的大塊#fry|把每一面煎到金黃|每面約 2 分鐘#simmer|加醬油和冰糖,小火慢燉|約 1 個半小時到 2 小時
大餅包小餅=knead|麵粉加水揉成麵團|醒麵約 30 分鐘#flatten|擀成大大的薄餅#add|撒上蔥花,再包進一張小餅#fry|中小火,兩面煎到金黃|每面約 3 到 4 分鐘
溫泉蛋=boil|水煮到冒小泡泡,大約 70 度,關火#soak|放進雞蛋,蓋上蓋子泡著|約 20 分鐘#cool|撈起來放涼,蛋白嫩嫩的,蛋黃軟軟的
冰淇淋=mix|牛奶加冰糖,攪拌均勻#boil|小火加熱到糖融化,不要煮滾|約 5 分鐘#cool|放涼,放進冷凍庫|約 4 小時#mix|每隔 1 小時拿出來攪一攪|每 1 小時
鐵觀音茶=boil|把水煮到快滾,大約 90 度#soak|茶葉放進茶壺,倒入熱水泡|約 1 到 2 分鐘#add|倒進杯子,加一點冰糖
年糕=mix|糯米粉加糖水,拌成濃稠的糊#steam|放進蒸鍋,用大火蒸|約 40 到 50 分鐘#cool|放涼以後切成一片一片
山野菜=chop|野菜洗乾淨,切成小段#stirfry|熱鍋爆香,放進野菜,大火快炒|約 2 到 3 分鐘#season|加一點鹽,再撒上蔥花
芋圓=steam|芋頭切塊,蒸到軟|約 20 分鐘#mix|壓成泥,加入地瓜粉#knead|揉成不黏手的麵團#roll|搓成長條,切成小塊#boil|放進滾水,煮到浮起來,再多煮一下|約 5 分鐘
鐵路便當=fry|雞蛋打進鍋子,煎成荷包蛋|約 2 到 3 分鐘#add|飯盒裡先鋪上熱熱的白飯#add|放上荷包蛋和配菜,蓋上蓋子
海鮮粥=boil|白飯加水,小火慢慢煮|約 20 分鐘#add|放進小魚乾,一起煮|約 5 分鐘#season|加一點鹽調味
竹筒飯=soak|米洗乾淨,泡水|約 30 分鐘#add|裝進竹筒,加一點水#steam|放進蒸鍋,蒸到飯熟|約 40 分鐘
燒仙草=boil|仙草加水,煮到出味道|約 40 分鐘#add|加入冰糖,煮到融化#cool|放涼會慢慢凝固,再加熱就是燒仙草
雞蛋糕=mix|雞蛋加糖,打到變白變蓬鬆#add|加入麵粉,輕輕拌勻#pour|倒進小小的模具#bake|烤到金黃色|約 8 分鐘
金牛角=knead|麵粉加牛奶,揉成麵團#rest|蓋起來讓麵團慢慢變大|發酵約 1 個小時#roll|擀成三角形,捲成牛角的樣子#bake|180 度烤到金黃|約 15 到 18 分鐘
福隆便當=fry|豬肉煎到兩面金黃|每面約 3 到 4 分鐘#add|飯盒裡鋪上白飯#add|放上豬肉和配菜,蓋上蓋子
貓咪點心=chop|小魚乾剁成小碎塊#mix|加牛奶拌勻#roll|捏成一小塊一小塊的圓餅#bake|低溫烤乾|約 15 分鐘
鴨肉飯=boil|鴨肉放進鍋子,小火煮|約 40 分鐘#chop|撕成一絲一絲#add|白飯上面鋪滿鴨肉#pour|淋上鴨肉湯汁
天婦羅=mix|麵粉加冰水,輕輕拌成薄薄的麵糊,不要攪太久#add|魚漿沾上麵糊#deepfry|油燒熱,炸到金黃酥脆|約 2 到 3 分鐘
活魚料理=chop|活魚洗乾淨,處理好#steam|放進蒸鍋清蒸|約 8 到 10 分鐘#add|撒上蔥絲#pour|淋上熱熱的油,香味就出來了
水蜜桃汁=chop|水蜜桃洗乾淨,去皮切塊#blend|加水和冰糖,放進果汁機打|約 1 分鐘#cool|倒進杯子,加冰塊
滷豆乾=boil|豆乾放進熱水,煮一下|約 3 分鐘#simmer|加醬油和冰糖,小火滷|約 30 分鐘#rest|關火後泡在滷汁裡,更入味|約 1 個小時
擂茶=roast|茶葉和花生先炒香|約 5 分鐘#grind|放進擂缽,用木棒搗碎磨細#pour|沖入熱水,攪成濃濃的糊
野薑花粽=soak|糯米泡水|約 4 個小時#add|把糯米放在粽葉上#roll|包成三角形,綁緊#boil|放進鍋子,小火煮|約 1 個小時
炒米粉=soak|米粉用熱水泡軟|約 10 分鐘#stirfry|豬肉絲炒香|約 2 分鐘#add|加入米粉、水和醬油#stirfry|拌炒到湯汁收乾|約 5 分鐘
客家小炒=chop|豬肉、豆乾切成細條#stirfry|先把豬肉炒出油|約 3 分鐘#add|加入蔥段#stirfry|大火快炒到香噴噴|約 3 分鐘
桂花糕=mix|糯米粉加糖水,拌成糊#add|撒上桂花#steam|蒸熟|約 30 分鐘#cool|放涼以後,切成一塊一塊
草仔粿=boil|艾草煮軟,打成泥|約 5 分鐘#knead|加入糯米粉,揉成綠綠的麵團#roll|包上餡料,捏成圓圓的#steam|放進蒸鍋|約 15 到 20 分鐘
蚵仔煎=mix|地瓜粉加水,調成粉漿#fry|蚵仔放進鍋子,淋上粉漿,煎|約 2 分鐘#add|打進雞蛋,翻面再煎|約 2 分鐘#pour|淋上甜甜的醬
大雞排=flatten|雞肉拍扁,讓每一處一樣厚#soak|加調味料醃一下|約 30 分鐘#add|裹上麵粉#deepfry|油溫約 170 度,炸到金黃酥脆|約 5 到 6 分鐘
太陽餅=knead|麵粉揉成麵團,包進糖餡#flatten|壓扁成圓圓的餅#bake|190 度烤到金黃,中間翻面|約 15 到 20 分鐘
蜜蘋果派=chop|蘋果切成小丁#simmer|加冰糖,煮到軟軟的|約 10 分鐘#flatten|擀好派皮,包進蘋果餡#bake|180 度烤到金黃|約 30 分鐘
溫泉饅頭=knead|麵粉加水揉成麵團#rest|蓋起來,讓麵團變大|發酵約 1 個小時#roll|包進紅豆餡,搓圓#steam|蒸熟|約 15 分鐘
鳳眼糕=mix|糯米粉加糖水拌成糊#steam|蒸熟|約 40 分鐘#cool|放涼,切成一塊一塊
肉圓=mix|地瓜粉加水,煮成透明的粉糊|約 3 分鐘#add|包進豬肉餡#roll|捏成圓圓的肉圓#steam|蒸熟|約 20 分鐘
日月潭紅茶=boil|水煮到快滾,大約 95 度#soak|放進茶葉,泡|約 3 分鐘#add|倒進杯子,加牛奶
羊肉爐=boil|羊肉先用熱水燙一下,去掉腥味|約 3 分鐘#simmer|加薑和水,小火慢慢燉|約 1 個半小時#add|撒上蔥
竹筍湯=chop|竹筍洗乾淨,切塊#boil|加水,煮到軟|約 20 到 30 分鐘#add|撒上蔥花
高山冷泡茶=soak|茶葉放進冷水裡,放進冰箱泡|約 6 到 8 小時#pour|把茶葉濾掉,倒進杯子#add|加一點牛奶
小米粥=soak|小米洗乾淨#boil|加水煮開,轉小火慢慢煮|約 25 分鐘#add|加入冰糖,攪一攪
花生糖=roast|花生炒香|約 10 分鐘#boil|冰糖加水,煮到起大泡泡|約 8 分鐘#mix|倒進花生,趕快拌勻#flatten|壓平,放涼切塊
咖啡牛奶=grind|咖啡豆磨成粉#pour|倒入熱水沖泡|約 3 分鐘#add|加入熱牛奶
山葵飯糰=add|白飯拌入一點山葵#roll|用手捏成三角形#add|包上一片海苔
奮起湖便當=fry|雞蛋煎成荷包蛋|約 2 到 3 分鐘#add|飯盒裡鋪上白飯#add|放上荷包蛋和配菜#steam|放進蒸籠保溫,吃的時候熱熱的
火雞肉飯=boil|火雞肉放進鍋子,小火煮|約 40 分鐘#chop|撕成一絲一絲#add|白飯上鋪滿火雞肉#pour|淋上肉汁和油蔥
烤鮮蚵=add|蚵仔連殼放上烤架#grill|烤到殼打開|約 5 到 6 分鐘#add|撒上蔥花
安平豆花=boil|豆漿煮開#mix|加入凝固的粉,輕輕拌勻#rest|蓋起來靜置,慢慢凝固|約 20 分鐘#pour|舀進碗裡,淋上冰糖水
擔仔麵=boil|麵條放進滾水,燙熟|約 1 分鐘#add|放進碗裡,加入肉燥#add|放上一隻蝦#pour|淋上熱熱的湯
虱目魚粥=boil|白飯加水,小火煮成粥|約 20 分鐘#add|放進魚片,煮熟|約 2 分鐘#add|加上薑絲
烤蝦=soak|蝦洗乾淨,擦乾#season|撒上一點鹽#grill|放上烤架烤|每面約 3 到 4 分鐘#add|撒上蔥花
土雞鍋=chop|雞肉切成塊#boil|用熱水燙一下|約 3 分鐘#simmer|加薑和水,小火慢慢煮|約 40 分鐘#add|撒上蔥
棺材板=mix|雞蛋加麵粉,調成麵糊#deepfry|放進熱油炸到金黃|約 2 到 3 分鐘#chop|切開,把中間挖空#add|填進熱熱的餡料
炸魷魚=chop|魷魚洗乾淨,切成圈#add|裹上麵粉#deepfry|熱油炸到金黃|約 2 到 3 分鐘
素水餃=chop|高麗菜切碎,擠掉水#knead|麵粉加水,揉成麵團|醒麵約 30 分鐘#roll|擀成圓皮,包進菜餡,捏緊#boil|放進滾水,煮到浮起來,再多煮一下|約 6 到 8 分鐘
芒果冰=chop|芒果去皮,切成小塊#cool|冰塊刨成雪花一樣的細冰#add|加上冰糖水和芒果
炒山蘇=chop|山蘇洗乾淨,切成段#stirfry|蒜頭爆香,放進山蘇,大火快炒|約 2 到 3 分鐘#add|撒上蔥花
芭樂汁=chop|芭樂洗乾淨,切成塊#blend|加水和冰糖,放進果汁機打|約 1 分鐘#cool|倒進杯子,加冰塊
椰子冰=add|把椰子肉挖出來#blend|加入冰糖,打碎#cool|放進冷凍庫,冰到變硬|約 3 小時
洋蔥圈=chop|洋蔥切成一圈一圈#mix|麵粉加水,調成麵糊#deepfry|裹上麵糊,放進熱油炸到金黃|約 3 到 4 分鐘
花枝丸=chop|魷魚剁成泥,加一點麵粉#roll|捏成圓球#boil|放進熱水,煮到浮起來|約 5 分鐘
吉拿富=soak|小米洗乾淨,泡水|約 30 分鐘#add|拌入調味料#roll|用葉子包起來#steam|蒸熟|約 40 分鐘
烤魚=chop|魚洗乾淨,處理好#season|魚身抹上鹽#grill|放上烤架,用中火烤|每面約 8 到 10 分鐘#add|撒上蔥花
溫泉空心菜=chop|空心菜洗乾淨,切成段#boil|用熱水燙一下|約 1 分鐘#stirfry|加蒜和蔥,大火快炒|約 2 分鐘
箭筍湯=chop|箭筍洗乾淨,切塊#boil|加水,煮到軟|約 30 分鐘#add|撒上蔥花
三星蔥油餅=knead|麵粉加水,揉成光滑的麵團|醒麵約 30 分鐘#add|加入切好的三星蔥#flatten|壓扁成圓餅#fry|中小火,兩面煎到金黃酥脆|每面約 3 分鐘
卜肉=mix|地瓜粉加水,調成粉糊#add|豬肉裹上粉糊#deepfry|放進熱油,炸到金黃|約 5 分鐘
羊羹=boil|紅豆煮到軟爛|約 50 分鐘#mix|加入冰糖,攪拌均勻#pour|倒進模具#cool|放進冰箱,慢慢凝固|約 2 小時
花蓮薯=chop|地瓜切成塊#deepfry|炸到熟透|約 5 分鐘#boil|冰糖加水,煮成黏黏的糖漿|約 8 分鐘#mix|讓地瓜裹上糖漿#cool|放涼,糖就變得脆脆的
扁食=mix|豬肉加調味,攪拌成餡#roll|用薄皮包起來#boil|放進滾水,煮到浮起來,再多煮一下|約 5 分鐘
花生麻糬=steam|糯米粉加水拌成糊,蒸熟|約 20 到 25 分鐘#knead|趁熱揉到Q彈#roll|切塊,裹上花生粉
乾煎魚=season|魚擦乾,抹上一點鹽#fry|中小火,慢慢煎|每面約 4 到 5 分鐘#add|撒上蔥花
玉里麵=boil|麵條放進滾水,燙熟|約 2 分鐘#add|放進碗裡,加上豬肉#pour|淋上熱湯
生薑魚湯=chop|薑切成片#boil|水煮開,放進薑片和魚,煮|約 10 分鐘#season|加一點鹽調味
池上便當=fry|雞蛋煎成荷包蛋|約 2 到 3 分鐘#add|飯盒裡鋪上池上的白飯#add|放上荷包蛋和配菜,蓋上蓋子
釋迦冰=chop|釋迦剝開,去掉籽#blend|加牛奶,一起打成泥#cool|放進冷凍庫,冰到變硬|約 2 小時
花枝燒=soak|魷魚洗乾淨,用醬油醃一下|約 20 分鐘#grill|放上烤架,烤到熟|每面約 3 到 4 分鐘#season|刷上醬汁,再烤一下
海帶芽湯=soak|海帶芽用水泡開|約 5 分鐘#boil|水煮滾,放進海帶芽|約 2 分鐘#add|撒上蔥花
烤飛魚乾=season|魚抹上鹽#rest|曬乾或風乾#grill|小火慢慢烤|每面約 3 分鐘
鳳梨酥=knead|奶油加麵粉,揉成麵團#add|包進鳳梨餡#roll|放進模具,壓成方形#bake|170 度烤,中間翻面|約 20 分鐘
石滬魚湯=chop|薑切成片#boil|水煮開,放入薑片和魚|約 10 分鐘#season|加一點鹽調味
仙人掌冰=chop|仙人掌去掉刺,切成塊#blend|加冰糖和水,打碎#cool|倒進杯子,加冰塊
黑糖糕=mix|麵粉加黑糖水,拌成糊#rest|蓋起來,讓麵糊發酵|約 40 分鐘#steam|大火蒸熟|約 30 分鐘
小卷米粉=soak|米粉用熱水泡軟|約 10 分鐘#boil|水煮開,放進米粉|約 3 分鐘#add|加入小卷,煮熟|約 2 分鐘#add|撒上蔥花
貢糖=roast|花生炒香|約 10 分鐘#boil|冰糖加水,熬成糖漿|約 8 分鐘#mix|倒進花生拌勻#flatten|壓成扁扁的長條,放涼切塊
蚵仔麵線=boil|麵線放進滾水煮|約 2 分鐘#add|加入蚵仔,再煮一下|約 1 分鐘#mix|慢慢拌入太白粉水,煮到稠稠的#season|加一點調味
廣東粥=boil|白飯加水,小火慢慢熬|約 30 到 40 分鐘#add|放進豬肉,煮熟|約 5 分鐘#season|加一點鹽和薑絲
繼光餅=knead|麵粉加水揉成麵團#rest|蓋起來發酵|約 1 個小時#flatten|壓成圓圓的,中間戳一個洞,沾上芝麻#bake|200 度烤到金黃|約 20 分鐘
魚麵=mix|魚漿加麵粉,揉成麵團#flatten|擀成薄薄的#chop|切成一條一條#boil|放進滾水煮|約 2 到 3 分鐘
淡菜湯=soak|淡菜洗乾淨#boil|水煮開,放進薑片和淡菜|約 5 分鐘#add|撒上蔥花
鮮蝦粥=boil|白飯加水,小火煮成粥|約 20 分鐘#add|放進蝦子,煮到變紅|約 3 分鐘#season|加一點鹽調味`.split('\n').filter(Boolean).reduce((m, l) => {
  const i = l.indexOf('='); m[l.slice(0, i)] = l.slice(i + 1).split('#').map(s => { const [t, x, tm] = s.split('|'); return { t, x, tm: tm || '' }; }); return m;
}, {});

// 沒有寫步驟的料理:用食材自動排出簡單的步驟
function cookStepsOf(R) {
  if (COOK_STEPS[R.n]) return COOK_STEPS[R.n];
  const ks = Object.keys(R.need);
  return [{ t: 'chop', x: '把' + ks.join('和') + '準備好', tm: '' }, { t: 'stirfry', x: '放進鍋子,煮到熟', tm: '' }];
}

/* ---------- 每一個動作的小動畫 ---------- */
const CKSTYLE = `<style>
  @keyframes cpSquish{0%,100%{transform:scale(1.12,.78)}50%{transform:scale(.9,1.12)}}
  @keyframes cpPress{0%,100%{transform:translateY(-26px)}50%{transform:translateY(58px)}}
  @keyframes cpStirC{from{transform:rotate(0) translateX(40px) rotate(0)}to{transform:rotate(360deg) translateX(40px) rotate(-360deg)}}
  @keyframes cpDrop{0%{transform:translateY(-190px) scale(.7);opacity:0}25%{opacity:1}75%{opacity:1}100%{transform:translateY(40px) scale(1);opacity:0}}
  @keyframes cpHop{0%,100%{transform:translateY(0)}50%{transform:translateY(-16px)}}
  @keyframes cpShake{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}
  @keyframes cpToss{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-70px) rotate(180deg)}}
  @keyframes cpFlip{0%,35%{transform:rotateX(0)}50%,85%{transform:rotateX(180deg) translateY(-30px)}100%{transform:rotateX(360deg)}}
  @keyframes cpUp{0%{transform:translateY(0) scale(.6);opacity:0}30%{opacity:.9}100%{transform:translateY(-120px) scale(1.4);opacity:0}}
  @keyframes cpFall{0%{transform:translateY(-60px);opacity:0}30%{opacity:1}100%{transform:translateY(90px);opacity:0}}
  @keyframes cpFlat{0%{transform:scale(1,1)}100%{transform:scale(1.35,.28)}}
  @keyframes cpRollP{0%,100%{transform:translateX(-90px)}50%{transform:translateX(90px)}}
  @keyframes cpChop{0%,100%{transform:rotate(-8deg) translateY(-24px)}50%{transform:rotate(14deg) translateY(30px)}}
  @keyframes cpGlow{0%,100%{opacity:.55}50%{opacity:1}}
  @keyframes cpWig{0%,100%{transform:rotate(-12deg)}50%{transform:rotate(12deg)}}
  @keyframes cpPour{0%,100%{transform:rotate(0)}50%{transform:rotate(-38deg)}}
  @keyframes cpFloat{0%,100%{transform:translate(0,0)}50%{transform:translate(18px,-8px)}}
  .ck{position:absolute;text-align:center;line-height:1}
</style>`;
function ckEl(emoji, x, y, size, anim, delay, extra) {
  return `<div class="ck" style="left:${x}px;top:${y}px;font-size:${size}px;animation:${anim || 'none'};animation-delay:${delay || 0}s;${extra || ''}">${emoji}</div>`;
}
const CKDOUGH = (x, y, anim) => `<div class="ck" style="left:${x}px;top:${y}px;width:250px;height:170px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff4d6,#f2d79a);border:6px solid #e4c283;animation:${anim};transform-origin:50% 100%"></div>`;
function ckScene(type, R, ing) {
  const dish = ico(R.n), I = i => ing[i % ing.length] || '🥣';
  const bubbles = (n, x0, y0, w, a) => [...Array(n)].map((_, i) => ckEl('🫧', x0 + i * (w / n), y0, 40, (a || 'cpUp 1.4s linear infinite'), i * .3)).join('');
  const steam = (x0, y0) => [0, 1, 2].map(i => ckEl('☁️', x0 + i * 80, y0, 46, 'cpUp 1.4s infinite', i * .4)).join('');
  switch (type) {
    case 'knead': return CKDOUGH(387, 330, 'cpSquish .8s infinite') + ckEl('🤲', 420, 170, 140, 'cpPress .8s infinite');
    case 'flatten': return CKDOUGH(387, 330, 'cpFlat 2.4s ease-in-out infinite') + ckEl('🥖', 420, 220, 130, 'cpRollP 1.2s ease-in-out infinite');
    case 'add': return ckEl('🥣', 392, 330, 220, 'cpHop 1.2s infinite') + ing.slice(0, 3).map((g, i) => ckEl(g, 400 + i * 80, 160, 80, 'cpDrop 1.3s ease-in infinite', i * .35)).join('') + (ing.length ? '' : ckEl(dish, 450, 160, 80, 'cpDrop 1.3s infinite'));
    case 'mix': return ckEl('🥣', 392, 340, 220) + `<div class="ck" style="left:482px;top:280px;width:0;height:0">${ckEl('🥄', -40, -70, 120, 'cpStirC 1.4s linear infinite')}</div>`;
    case 'grind': return ckEl('🥣', 392, 340, 220) + ckEl('🥢', 480, 170, 160, 'cpChop .6s infinite');
    case 'roll': return ckEl(dish, 400, 300, 200, 'cpWig .9s ease-in-out infinite') + ckEl('🤲', 410, 170, 130, 'cpPress 1s infinite');
    case 'fry': return `<div class="ck" style="left:330px;top:380px;width:360px;height:70px;border-radius:50%;background:#3b3b44;border:6px solid #23232a"></div><div class="ck" style="left:690px;top:405px;width:140px;height:22px;border-radius:11px;background:#6a4a2a"></div>`
      + ckEl(dish, 430, 270, 150, 'cpFlip 2s infinite') + [0, 1, 2].map(i => ckEl('💨', 380 + i * 110, 280, 40, 'cpUp 1s infinite', i * .3)).join('') + ckEl('🔥', 450, 440, 80, 'cpGlow .5s infinite');
    case 'boil': case 'simmer': return ckEl('🍲', 372, 270, 260, type === 'boil' ? 'cpShake .5s infinite' : 'cpHop 1.4s infinite') + bubbles(4, 400, 300, 220) + steam(380, 200) + ckEl('🔥', 450, 500, 80, 'cpGlow .5s infinite');
    case 'steam': return ckEl('🧺', 372, 300, 260, 'cpHop 1.6s infinite') + steam(380, 190) + ckEl('♨️', 450, 460, 80, 'cpGlow .8s infinite') + ckEl(dish, 460, 330, 90, 'cpHop 1.6s infinite');
    case 'bake': return `<div class="ck" style="left:337px;top:230px;width:350px;height:260px;border-radius:26px;background:#9a9aa6;border:8px solid #6a6a76"></div><div class="ck" style="left:372px;top:290px;width:280px;height:160px;border-radius:14px;background:radial-gradient(circle,#ffb44a,#c8501e);animation:cpGlow 1s infinite"></div>` + ckEl(dish, 442, 320, 100, 'cpHop 1.4s infinite');
    case 'deepfry': return `<div class="ck" style="left:322px;top:370px;width:380px;height:110px;border-radius:0 0 140px 140px;background:#3b3b44;border:6px solid #23232a"></div><div class="ck" style="left:340px;top:372px;width:344px;height:36px;border-radius:50%;background:#f0b43a"></div>`
      + bubbles(5, 370, 340, 280, 'cpUp 1s linear infinite') + ckEl(dish, 460, 150, 100, 'cpDrop 1.6s ease-in infinite') + ckEl('🔥', 450, 490, 80, 'cpGlow .5s infinite');
    case 'grill': return `<div class="ck" style="left:322px;top:400px;width:380px;height:16px;border-radius:8px;background:#444"></div>` + ckEl(dish, 440, 280, 130, 'cpHop 1.2s infinite') + [0, 1, 2, 3].map(i => ckEl('🔥', 340 + i * 85, 420, 70, 'cpGlow .5s infinite', i * .12)).join('') + steam(380, 190);
    case 'stirfry': return ckEl('🥘', 372, 330, 250, 'cpShake .4s infinite') + ing.slice(0, 3).map((g, i) => ckEl(g, 410 + i * 70, 290, 70, 'cpToss .8s ease-in-out infinite', i * .25)).join('') + ckEl('🔥', 450, 520, 80, 'cpGlow .4s infinite');
    case 'chop': return `<div class="ck" style="left:322px;top:400px;width:380px;height:40px;border-radius:10px;background:#d8aa6a;border:4px solid #b0824a"></div>` + ckEl(I(0), 440, 320, 100) + ckEl('🔪', 500, 220, 150, 'cpChop .5s infinite');
    case 'cool': return ckEl('🧊', 372, 300, 220, 'cpHop 2s infinite') + [0, 1, 2, 3, 4].map(i => ckEl('❄️', 340 + i * 80, 160, 46, 'cpFall 1.6s linear infinite', i * .3)).join('') + ckEl(dish, 600, 360, 100);
    case 'blend': return ckEl('🫙', 400, 260, 240, 'cpShake .25s infinite') + ing.slice(0, 2).map((g, i) => ckEl(g, 440 + i * 70, 150, 70, 'cpDrop 1.2s ease-in infinite', i * .4)).join('');
    case 'soak': return ckEl('🥣', 392, 340, 220) + ing.slice(0, 3).map((g, i) => ckEl(g, 410 + i * 70, 320, 66, 'cpFloat 1.6s ease-in-out infinite', i * .4)).join('') + [0, 1, 2].map(i => ckEl('💧', 420 + i * 70, 180, 40, 'cpFall 1.2s linear infinite', i * .3)).join('');
    case 'rest': return ckEl(dish, 420, 300, 190, 'cpHop 2s ease-in-out infinite') + ckEl('💤', 600, 220, 90, 'cpUp 1.8s infinite') + ckEl('⏰', 300, 250, 100, 'cpWig .6s infinite');
    case 'pour': return ckEl('🥣', 420, 360, 200) + ckEl('🫗', 470, 180, 170, 'cpPour 1.6s ease-in-out infinite') + [0, 1, 2].map(i => ckEl('💧', 490, 300, 36, 'cpFall .9s linear infinite', i * .25)).join('');
    case 'season': return ckEl(dish, 420, 380, 160) + ckEl('🧂', 470, 190, 150, 'cpShake .3s infinite') + [0, 1, 2].map(i => ckEl('✨', 460 + i * 30, 330, 30, 'cpFall .8s linear infinite', i * .2)).join('');
    case 'roast': return `<div class="ck" style="left:330px;top:400px;width:360px;height:70px;border-radius:50%;background:#3b3b44;border:6px solid #23232a"></div>` + ing.slice(0, 3).map((g, i) => ckEl(g, 410 + i * 70, 320, 70, 'cpToss .8s ease-in-out infinite', i * .25)).join('') + ckEl('🔥', 450, 450, 80, 'cpGlow .4s infinite');
    default: return ckEl('🍲', 372, 280, 260, 'cpHop .6s infinite') + steam(380, 190);
  }
}
const CK_NAME = { knead: '揉一揉', flatten: '壓一壓', add: '加進去', mix: '攪一攪', grind: '磨一磨', roll: '捏一捏', fry: '煎一煎', boil: '煮一煮', simmer: '慢慢燉', steam: '蒸一蒸', bake: '烤一烤', deepfry: '炸一炸', grill: '火烤', stirfry: '炒一炒', chop: '切一切', cool: '涼一涼', blend: '打一打', soak: '泡一泡', rest: '等一等', pour: '倒一倒', season: '調調味', roast: '炒香' };

// 煮菜動畫(取代 game.js 裡原本的簡單版本):一步一步照真實的做法示範
function cookAnim(R, n, cb) {
  const ing = Object.keys(R.need).map(k => ico(k)), steps = cookStepsOf(R), dish = ico(R.n);
  const v = document.createElement('div'); v.className = 'overlay'; v.style.zIndex = 60; v.style.background = '#fff3d6';
  v.innerHTML = CKSTYLE + `
  <div class="title" id="ckh" style="top:20px;font-size:48px"></div>
  <div id="cks" style="position:absolute;left:0;top:0;width:1024px;height:640px"></div>
  <div id="ckbar" style="position:absolute;left:112px;top:566px;width:800px;height:16px;border-radius:8px;background:#f0dfae;overflow:hidden"><div id="ckfill" style="height:100%;width:0;background:#ffb028"></div></div>
  <div class="say" id="ckt" style="left:62px;top:590px;width:900px;box-sizing:border-box;text-align:center;font-size:30px;line-height:1.8;padding:2px 20px"></div>`;
  stage.appendChild(v);
  const skip = btn('⏩ 略過', 770, 20, () => end(), ''); skip.style.zIndex = 5; v.appendChild(skip);
  let i = 0, timer = null, done = false;
  function show() {
    if (done) return;
    if (i >= steps.length) return finish();
    const s = steps[i];
    v.querySelector('#ckh').innerHTML = zh(`第 ${i + 1} 步:${CK_NAME[s.t] || '做一做'}`);
    v.querySelector('#cks').innerHTML = ckScene(s.t, R, ing);
    const txt = s.x + (s.tm ? '(' + s.tm + ')' : '');
    v.querySelector('#ckt').innerHTML = zh(s.x) + (s.tm ? `<br><span style="font-size:26px;color:#c0501e">⏱ ${zh(s.tm)}</span>` : '');
    const f = v.querySelector('#ckfill'); f.style.transition = 'none'; f.style.width = (i / steps.length * 100) + '%'; setTimeout(() => { f.style.transition = 'width 3.4s linear'; f.style.width = ((i + 1) / steps.length * 100) + '%'; }, 30);
    try { SND.pop && SND.pop(); } catch (e) { }
    say(s.x + (s.tm ? ',' + s.tm.replace(/^(\d)/, '$1') : ''), 'guide');
    clearTimeout(timer); timer = setTimeout(() => { i++; show(); }, 3600);
  }
  function finish() {
    clearTimeout(timer);
    v.querySelector('#cks').innerHTML = ckEl(dish, 312, 230, 190, 'cpHop .8s infinite') + [0, 1, 2].map(k => ckEl('✨', 330 + k * 150, 190, 60, 'cpUp 1.4s infinite', k * .3)).join('');
    v.querySelector('#ckh').innerHTML = zh('好香喔!');
    v.querySelector('#ckfill').style.width = '100%';
    v.querySelector('#ckt').innerHTML = zh(R.n + '做好了!') + (n > 1 ? '<br>' + zh('點心達人多做了一份!') : '');
    SND.ok(); say(R.n + '做好了!' + (n > 1 ? '點心達人多做了一份!' : ''), 'guide');
    timer = setTimeout(end, 2600); v.onclick = end;
  }
  function end() { if (done) return; done = true; clearTimeout(timer); stopVoice(); v.remove(); cb(); }
  v.onclick = e => { if (e.target.closest('button')) return; clearTimeout(timer); i++; show(); };   // 點一下畫面,換下一步
  show();
}
