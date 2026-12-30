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

/* ---------- 每一個動作的動畫(用手繪向量圖,食材用真實樣子;每個動作都有過程,不只是丟進鍋子) ---------- */
const CKCSS = `<style>
@keyframes kPress{0%,100%{transform:translateY(-14px)}50%{transform:translateY(46px)}}
@keyframes kSquish{0%,100%{transform:scale(1.1,.84)}50%{transform:scale(.93,1.12)}}
@keyframes kSlide{0%,100%{transform:translateX(-85px)}50%{transform:translateX(85px)}}
@keyframes kFlatten{from{transform:scale(.7,1.35)}to{transform:scale(1.65,.5)}}
@keyframes kSpin{to{transform:rotate(360deg)}}
@keyframes kDrop{0%{transform:translateY(-230px) rotate(-30deg);opacity:0}15%{opacity:1}70%{transform:translateY(0) rotate(0);opacity:1}100%{transform:translateY(8px);opacity:0}}
@keyframes kBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}
@keyframes kRise{0%{transform:translateY(0) scale(.5);opacity:0}25%{opacity:.85}100%{transform:translateY(-90px) scale(1.5);opacity:0}}
@keyframes kFlame{0%,100%{transform:scale(.85,.8)}50%{transform:scale(1.1,1.2)}}
@keyframes kToss{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-110px) rotate(200deg)}}
@keyframes kChop{0%,100%{transform:rotate(-16deg) translateY(-34px)}45%{transform:rotate(6deg) translateY(16px)}60%{transform:rotate(4deg) translateY(12px)}}
@keyframes kPop{0%{transform:scale(0);opacity:0}70%{transform:scale(1.25);opacity:1}100%{transform:scale(1);opacity:1}}
@keyframes kFade{from{opacity:0}to{opacity:1}}
@keyframes kFadeOut{from{opacity:1}to{opacity:0}}
@keyframes kFlip{0%,38%{transform:translateY(0) scaleY(1)}48%{transform:translateY(-70px) scaleY(.15)}58%{transform:translateY(-4px) scaleY(1)}100%{transform:translateY(0) scaleY(1)}}
@keyframes kBrown{from{filter:brightness(1.3) saturate(.35)}to{filter:brightness(.92) saturate(1.5) sepia(.25)}}
@keyframes kLid{0%{transform:translateY(-70px)}18%,78%{transform:translateY(0)}92%,100%{transform:translateY(-70px)}}
@keyframes kLid2{0%,12%{transform:translateY(0)}24%,100%{transform:translateY(-8px)}}
@keyframes kTilt{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(-46deg)}}
@keyframes kStream{0%{transform:scaleY(0)}20%,80%{transform:scaleY(1)}100%{transform:scaleY(0)}}
@keyframes kLevel{from{transform:translateY(34px)}to{transform:translateY(0)}}
@keyframes kSwell{from{transform:scale(.85)}to{transform:scale(1.28)}}
@keyframes kFall{0%{transform:translateY(0);opacity:0}15%{opacity:1}100%{transform:translateY(130px);opacity:0}}
@keyframes kShake{0%,100%{transform:rotate(-14deg)}50%{transform:rotate(14deg)}}
@keyframes kWok{0%,100%{transform:translateX(-10px) rotate(-4deg)}50%{transform:translateX(10px) rotate(4deg)}}
@keyframes kGrind{from{transform:rotate(0)}to{transform:rotate(360deg)}}
@keyframes kRing{from{stroke-dashoffset:176}to{stroke-dashoffset:0}}
@keyframes kHand{to{transform:rotate(360deg)}}
@keyframes kZ{0%{transform:translate(0,0) scale(.6);opacity:0}30%{opacity:1}100%{transform:translate(30px,-80px) scale(1.2);opacity:0}}
@keyframes kHop{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}
@keyframes kBlend{0%,100%{transform:translateX(-1.5px)}50%{transform:translateX(1.5px)}}
@keyframes kOrbX{0%,100%{transform:translateX(-44px)}50%{transform:translateX(44px)}}
@keyframes kOrbY{0%,100%{transform:translateY(-8px) scale(1.15)}50%{transform:translateY(8px) scale(.8)}}
@keyframes kBlade{0%,100%{transform:scaleX(1)}50%{transform:scaleX(.12)}}
@keyframes kChunk{0%{opacity:0}12%,55%{opacity:1}100%{opacity:0}}
@keyframes kShrinkX{from{transform:scaleX(1)}to{transform:scaleX(.1)}}
@keyframes kKnifeGo{from{transform:translateX(0)}to{transform:translateX(-72px)}}
.cks *{transform-box:fill-box}
</style>`;
const A = (n, d, o = 'ease-in-out infinite', org = '50% 50%') => `style="transform-origin:${org};animation:${n} ${d} ${o}"`;
const subi = (n, x, y, s, st = '') => {
  const art = (window.ING && ING[n]) || (window.DISHES && DISHES[n]);
  const src = !art && typeof emNamed === 'function' && emNamed(n);
  if (src) return `<image x="${x}" y="${y}" width="${s}" height="${s}" href="${src}" style="${st}"/>`;
  return `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 64 64" style="overflow:visible;${st}">${art || ''}</svg>`;
};
const TABLE = '<rect x="-60" y="300" width="620" height="100" fill="#d9b27a"/><rect x="-60" y="300" width="620" height="8" fill="#b8905a"/>';
const HAND = (x, y, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-34" y="0" width="68" height="38" rx="16" fill="#ffd9b0" stroke="#4a3826" stroke-width="2.4"/>${[-24, -8, 8, 24].map(dx => `<rect x="${dx - 7}" y="-18" width="14" height="30" rx="7" fill="#ffd9b0" stroke="#4a3826" stroke-width="2.4"/>`).join('')}<rect x="-34" y="18" width="68" height="20" rx="10" fill="#ffd9b0"/></g>`;
const FLAME = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><g ${A('kFlame', '.45s', 'ease-in-out infinite', '50% 100%')}><path d="M0 0 Q-16 -18 -6 -42 Q0 -30 6 -44 Q22 -20 0 0Z" fill="#ff8a2a" stroke="#4a3826" stroke-width="2"/><path d="M0 0 Q-7 -9 -2 -22 Q6 -12 0 0Z" fill="#ffd23a"/></g></g>`;
const PUFF = (x, y, n = 3, d = 1.6) => [...Array(n)].map((_, i) => `<circle cx="${x + (i - (n - 1) / 2) * 34}" cy="${y}" r="15" fill="#fff" opacity=".8" ${A('kRise', d + 's', 'ease-out infinite')} style="animation-delay:${(i * d / n).toFixed(2)}s"/>`).join('');
const BUB = (x0, y, w, n, d = 1) => [...Array(n)].map((_, i) => `<circle cx="${x0 + (i + .5) * w / n}" cy="${y - (i % 2) * 8}" r="${5 + i % 3 * 2}" fill="rgba(255,255,255,.75)" stroke="#4a3826" stroke-width="1.2" ${A('kRise', d + 's', 'ease-out infinite')} style="animation-delay:${(i * .23).toFixed(2)}s"/>`).join('');
const BOWL = (liq, y = 230, rx = 150) => `<path d="M${250 - rx} ${y} Q${250 - rx + 6} ${y + 105} 250 ${y + 105} Q${250 + rx - 6} ${y + 105} ${250 + rx} ${y}Z" fill="#fff" stroke="#4a3826" stroke-width="3"/><path d="M${250 - rx + 14} ${y + 50} Q250 ${y + 80} ${250 + rx - 14} ${y + 50} L${250 + rx - 20} ${y + 62} Q250 ${y + 94} ${250 - rx + 20} ${y + 62}Z" fill="#5aa0d8" opacity=".85"/><ellipse cx="250" cy="${y}" rx="${rx}" ry="40" fill="#fff" stroke="#4a3826" stroke-width="3"/><ellipse cx="250" cy="${y}" rx="${rx - 18}" ry="30" fill="${liq}" stroke="#4a3826" stroke-width="2"/>`;
const POT = (water, y = 215) => `<path d="M110 ${y} H390 V${y + 110} Q390 ${y + 135} 365 ${y + 135} H135 Q110 ${y + 135} 110 ${y + 110}Z" fill="#aab4c0" stroke="#4a3826" stroke-width="3"/><rect x="92" y="${y + 6}" width="30" height="16" rx="8" fill="#8a96a4" stroke="#4a3826" stroke-width="3"/><rect x="378" y="${y + 6}" width="30" height="16" rx="8" fill="#8a96a4" stroke="#4a3826" stroke-width="3"/><ellipse cx="250" cy="${y}" rx="140" ry="30" fill="#c4ccd6" stroke="#4a3826" stroke-width="3"/><ellipse cx="250" cy="${y + 2}" rx="124" ry="23" fill="${water}" stroke="#4a3826" stroke-width="2"/>`;
const doughOf = R => ({ 草仔粿: '#9ac47a', 芋圓: '#c9b0e0', 年糕: '#fff7ee', 桂花糕: '#fbe9a8', 鳳眼糕: '#fff7ee', 野薑花粽: '#fffaf0', 花生麻糬: '#fffaf0', 黑糖糕: '#8a5230', 吉拿富: '#fffaf0', 羊羹: '#8a3d30', 竹筒飯: '#fffaf0', 溫泉饅頭: '#f6e8d0', 小籠包: '#fff6e4', 素水餃: '#fff6e4', 扁食: '#fff6e4' }[R.n] || '#f6dfae');
const LIQ = { 哈密瓜牛奶: '#e6f3c6', 水蜜桃汁: '#ffb0a0', 芭樂汁: '#efb6c4', 酸梅湯: '#a8382c', 青草茶: '#7c6a2a', 咖啡牛奶: '#c8a078', 鐵觀音茶: '#e8a43a', 日月潭紅茶: '#c0453a', 椰子冰: '#f4fbff', 釋迦冰: '#eef6dc', 仙人掌冰: '#e4f4d0', 芒果冰: '#ffe08a', 冰淇淋: '#ffe6ee', 燒仙草: '#303030', 魚丸湯: '#f3df9e', 牛肉麵: '#b9632e', 安平豆花: '#fffdf4', 擂茶: '#9ac870' };
function ckFocus(s, R) {   // 這一步在處理哪些食材:先看說明文字有沒有提到,沒有就用料理需要的食材
  const all = Object.keys(window.ING || {}).sort((a, b) => b.length - a.length), found = [];
  let t = s.x;
  all.forEach(k => { const i = t.indexOf(k); if (i >= 0) { found.push([i, k]); t = t.replace(k, '〇'.repeat(k.length)); } });
  const f = found.sort((a, b) => a[0] - b[0]).map(x => x[1]);
  return f.length ? f.slice(0, 4) : Object.keys(R.need).slice(0, 3);
}
// 食材圖裡最主要的顏色(切片、果汁塊用),排除接近白色和深色的外框
function ingColor(n) {
  const src = (typeof ING !== 'undefined' && ING[n]) || (typeof DISHES !== 'undefined' && DISHES[n]) || '', cnt = {};
  (src.match(/#[0-9a-fA-F]{6}/g) || []).forEach(c => { const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); if (c.toLowerCase() === '#4a3826' || Math.min(...v) > 235 || Math.max(...v) < 70) return; cnt[c] = (cnt[c] || 0) + 1; });
  const k = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0]; return k || '#e8c880';
}
function ckScene(type, R, s, T) {
  const F = ckFocus(s, R), f0 = F[0], dc = doughOf(R), dish = R.n, liq = LIQ[R.n] || '#f1d79a';
  const t = T + 's';
  let g = '';
  switch (type) {
    case 'knead': {
      g = TABLE + `<ellipse cx="250" cy="306" rx="190" ry="20" fill="#fffaf0" opacity=".9"/>
      <g ${A('kSquish', '.9s', 'ease-in-out infinite', '50% 100%')}><ellipse cx="250" cy="262" rx="95" ry="50" fill="${dc}" stroke="#4a3826" stroke-width="3"/><ellipse cx="222" cy="242" rx="38" ry="12" fill="#fff" opacity=".4"/>
      <g style="animation:kFadeOut ${t} linear forwards">${[[205, 262], [250, 240], [290, 268], [230, 285], [270, 285], [320, 255], [185, 280]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${dc}" stroke="#c8a560" stroke-width="2"/>`).join('')}</g></g>
      <g ${A('kPress', '.9s')}>${HAND(205, 120)}${HAND(295, 120)}</g>` + [0, 1, 2].map(i => `<circle cx="${170 + i * 80}" cy="300" r="8" fill="#fff" opacity=".8" ${A('kRise', '.9s', 'ease-out infinite')} style="animation-delay:${i * .25}s"/>`).join('');
      break;
    }
    case 'flatten': {
      g = TABLE + `<ellipse cx="250" cy="306" rx="200" ry="20" fill="#fffaf0" opacity=".9"/>
      <g style="transform-origin:50% 100%;animation:kFlatten ${t} ease-in-out forwards"><ellipse cx="250" cy="282" rx="82" ry="42" fill="${dc}" stroke="#4a3826" stroke-width="3"/><ellipse cx="228" cy="268" rx="30" ry="9" fill="#fff" opacity=".4"/>${dish.includes('蔥') ? [[215, 280], [255, 270], [290, 285], [240, 292], [275, 296]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="2.5" fill="#6fd05a"/>`).join('') : ''}</g>
      <g ${A('kSlide', '1.4s')}><rect x="190" y="196" width="120" height="30" rx="15" fill="#d8aa6a" stroke="#4a3826" stroke-width="3"/><rect x="164" y="204" width="36" height="14" rx="7" fill="#b8864a" stroke="#4a3826" stroke-width="3"/><rect x="300" y="204" width="36" height="14" rx="7" fill="#b8864a" stroke="#4a3826" stroke-width="3"/></g>`;
      break;
    }
    case 'add': {
      const items = F.slice(0, 4), n = items.length;
      g = TABLE + BOWL(R.n === '蔥油餅' || /麵粉|糊|麵團/.test(s.x) ? '#fdf0cf' : liq) + items.map((k, i) => `<g style="animation:kDrop ${(T / n * .9).toFixed(2)}s ease-in ${(i * T / n).toFixed(2)}s both">${subi(k, 215 + (i - (n - 1) / 2) * 36, 120, 70)}</g>`).join('') + items.map((k, i) => `<g style="opacity:0;animation:kFade .3s ease-out ${(i * T / n + T / n * .7).toFixed(2)}s forwards">${subi(k, 212 + (i - (n - 1) / 2) * 32, 205, 40)}</g>`).join('') + [0, 1, 2].map(i => `<circle cx="${210 + i * 40}" cy="215" r="6" fill="#fff" opacity=".8" ${A('kRise', '1.2s', 'ease-out infinite')} style="animation-delay:${i * .3}s"/>`).join('');
      break;
    }
    case 'mix': {
      const sp = ckFocus(s, R).slice(0, 3);
      g = TABLE + BOWL(dc === '#f6dfae' ? '#fdf0cf' : dc) + `<g style="transform-origin:50% 50%;animation:kSpin ${Math.max(2.4, T / 2.5)}s linear infinite"><path d="M250 230 m-100 0 a100 30 0 0 1 100 -30 M250 230 m60 10 a70 22 0 0 1 -60 22" fill="none" stroke="rgba(150,100,40,.45)" stroke-width="7" stroke-linecap="round"/>${sp.map((k, i) => subi(k, 190 + i * 38, 210 + (i % 2) * 14, 34)).join('')}</g>
      <g style="transform-origin:50% 50%;animation:kSpin 1.4s linear infinite"><g transform="translate(300 214) rotate(25)"><rect x="-6" y="-120" width="12" height="120" rx="6" fill="#d8aa6a" stroke="#4a3826" stroke-width="3"/><ellipse cx="0" cy="6" rx="16" ry="11" fill="#d8aa6a" stroke="#4a3826" stroke-width="3"/></g></g>`;
      break;
    }
    case 'grind': {
      g = TABLE + `<path d="M120 230 H380 Q380 330 250 330 Q120 330 120 230Z" fill="#b8b2a8" stroke="#4a3826" stroke-width="3"/><ellipse cx="250" cy="230" rx="130" ry="26" fill="#cfc8bc" stroke="#4a3826" stroke-width="3"/><ellipse cx="250" cy="234" rx="108" ry="18" fill="#e8dcc0"/>${subi(f0, 220, 188, 56)}
      <g style="transform-origin:50% 50%;animation:kGrind 1.2s linear infinite"><g transform="translate(250 236) rotate(20)"><rect x="-9" y="-130" width="18" height="130" rx="9" fill="#d8aa6a" stroke="#4a3826" stroke-width="3"/><ellipse cx="0" cy="2" rx="14" ry="9" fill="#c89a5a" stroke="#4a3826" stroke-width="3"/></g></g>` + [0, 1, 2, 3].map(i => `<circle cx="${200 + i * 34}" cy="240" r="4" fill="#fff6e0" ${A('kRise', '1s', 'ease-out infinite')} style="animation-delay:${i * .25}s"/>`).join('');
      break;
    }
    case 'roll': {
      g = TABLE + `<ellipse cx="250" cy="282" rx="105" ry="42" fill="${dc}" stroke="#4a3826" stroke-width="3" style="transform-origin:50% 100%;animation:kSwell ${t} ease-in reverse forwards"/>
      <g style="animation:kFadeOut ${t} ease-in forwards">${subi(f0, 220, 232, 60)}</g>
      <g style="opacity:0;animation:kFade ${(T * .3).toFixed(1)}s ease-out ${(T * .6).toFixed(1)}s forwards">${[...Array(10)].map((_, i) => `<path d="M${250 + 80 * Math.cos(i * .63) - 3} ${270 + 30 * Math.sin(i * .63)} l6 8" stroke="#a88050" stroke-width="3" stroke-linecap="round"/>`).join('')}</g>
      <g style="opacity:0;transform-origin:50% 100%;animation:kPop .6s ease-out ${(T * .85).toFixed(1)}s forwards">${subi(dish, 205, 200, 90)}</g><g ${A('kPress', '1.2s')}>${HAND(190, 130)}${HAND(310, 130)}</g>`;
      break;
    }
    case 'fry': {
      g = TABLE + `<path d="M100 280 Q100 330 250 330 Q400 330 400 280Z" fill="#3b3b44" stroke="#23232a" stroke-width="3" transform="translate(0 -20)"/><ellipse cx="250" cy="258" rx="150" ry="32" fill="#4a4a54" stroke="#23232a" stroke-width="3"/><ellipse cx="250" cy="262" rx="128" ry="24" fill="#d8a83a" opacity=".9"/><rect x="396" y="246" width="100" height="22" rx="11" fill="#6a4a2a" stroke="#3a2a1a" stroke-width="3"/>
      <g style="transform-origin:50% 100%;animation:kFlip ${t} ease-in-out both"><g style="animation:kBrown ${t} linear both">${subi(dish, 190, 168, 120)}</g></g>` + BUB(160, 262, 180, 7, .8) + [0, 1, 2].map(i => `<path d="M${190 + i * 60} 200 q8 -16 0 -30" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7" ${A('kRise', '.9s', 'ease-out infinite')} style="animation-delay:${i * .3}s"/>`).join('') + FLAME(200, 360, 1.2) + FLAME(300, 360, 1.2);
      break;
    }
    case 'deepfry': {
      g = TABLE + `<path d="M120 190 H380 V320 Q380 350 350 350 H150 Q120 350 120 320Z" fill="#3b3b44" stroke="#23232a" stroke-width="3"/><ellipse cx="250" cy="190" rx="130" ry="26" fill="#4a4a54" stroke="#23232a" stroke-width="3"/><ellipse cx="250" cy="194" rx="112" ry="19" fill="#e8b238"/>
      <g style="animation:kBob 1.1s ease-in-out infinite"><g style="animation:kBrown ${t} linear both">${subi(dish, 195, 120, 110)}</g></g>` + BUB(160, 200, 180, 8, .7) + FLAME(190, 372, 1.1) + FLAME(250, 372, 1.1) + FLAME(310, 372, 1.1);
      break;
    }
    case 'boil': case 'simmer': {
      const items = F.slice(0, 3), sp = type === 'boil' ? .5 : 1.3;
      g = TABLE + POT('#9ad0ee', 215) + items.map((k, i) => `<g ${A('kBob', (1.2 + i * .3) + 's')}>${subi(k, 190 + i * 55, 170, 52)}</g>`).join('') + BUB(150, 218, 200, 6, sp) + PUFF(250, 170, 3, 1.6) + FLAME(190, 372, 1.1) + FLAME(250, 372, 1.1) + FLAME(310, 372, 1.1) + `<g ${A('kLid2', '1.4s')}><rect x="400" y="200" width="62" height="12" rx="6" fill="#c4ccd6" stroke="#4a3826" stroke-width="3" transform="rotate(-10 430 206)"/></g>`;
      break;
    }
    case 'steam': {
      g = TABLE + `<path d="M110 240 H390 V300 Q250 330 110 300Z" fill="#8f9fb0" stroke="#4a3826" stroke-width="3"/><path d="M120 180 H380 V245 H120Z" fill="#d8a85a" stroke="#4a3826" stroke-width="3"/><path d="M120 120 H380 V185 H120Z" fill="#e0b46a" stroke="#4a3826" stroke-width="3"/>${[150, 200, 250, 300, 350].map(x => `<path d="M${x} 126 V180 M${x} 186 V240" stroke="#a8783a" stroke-width="2.4"/>`).join('')}
      <g style="opacity:.0;animation:kFade .3s ease-out .4s both">${subi(dish, 215, 125, 70)}</g>
      <g style="animation:kLid ${t} ease-in-out both"><path d="M110 118 Q250 40 390 118Z" fill="#e8c07a" stroke="#4a3826" stroke-width="3"/><circle cx="250" cy="70" r="9" fill="#a8783a" stroke="#4a3826" stroke-width="3"/></g>` + PUFF(250, 60, 4, 1.4) + FLAME(190, 372, 1) + FLAME(250, 372, 1) + FLAME(310, 372, 1);
      break;
    }
    case 'bake': {
      g = TABLE + `<rect x="80" y="90" width="340" height="250" rx="26" fill="#aab4c0" stroke="#4a3826" stroke-width="3"/><rect x="108" y="130" width="284" height="170" rx="14" fill="#2b2530" stroke="#4a3826" stroke-width="3"/><rect x="116" y="138" width="268" height="154" rx="10" fill="#ff9a3a" opacity=".85" ${A('kBob', '1.4s')}/><rect x="116" y="264" width="268" height="6" fill="#7a5a3a"/><rect x="120" y="270" width="260" height="6" fill="#3a2a2a"/>
      <g style="transform-origin:50% 100%;animation:kSwell ${t} ease-out forwards"><g style="animation:kBrown ${t} linear both">${subi(dish, 205, 190, 90)}</g></g>${[150, 250, 350].map(x => `<path d="M${x} 150 q-10 -14 0 -26 M${x + 10} 150 q-10 -14 0 -26" stroke="#ff7a2a" stroke-width="4" fill="none" opacity=".8" ${A('kRise', '1.1s', 'ease-out infinite')}/>`).join('')}
      <circle cx="140" cy="108" r="12" fill="#e8e0d0" stroke="#4a3826" stroke-width="3"/><circle cx="360" cy="108" r="14" fill="#e8e0d0" stroke="#4a3826" stroke-width="3"/><g style="transform-origin:360px 108px;animation:kSpin ${t} linear both"><rect x="358" y="96" width="4" height="14" fill="#4a3826"/></g>`;
      break;
    }
    case 'grill': {
      g = TABLE + `<rect x="100" y="270" width="300" height="70" rx="12" fill="#3b2a24" stroke="#4a3826" stroke-width="3"/>${[...Array(7)].map((_, i) => `<circle cx="${130 + i * 40}" cy="318" r="14" fill="#ff7a2a" ${A('kFlame', (.4 + i % 3 * .1) + 's')}/>`).join('')}<path d="M90 262 H410" stroke="#8a8a94" stroke-width="6" stroke-linecap="round"/>${[...Array(9)].map((_, i) => `<path d="M${112 + i * 34} 258 V284" stroke="#8a8a94" stroke-width="4" stroke-linecap="round"/>`).join('')}
      <g style="transform-origin:50% 100%;animation:kFlip ${t} ease-in-out both"><g style="animation:kBrown ${t} linear both">${subi(f0 && DISHES[dish] ? dish : f0, 190, 150, 120)}</g></g>` + PUFF(250, 150, 3, 1.5);
      break;
    }
    case 'stirfry': case 'roast': {
      const it = F.slice(0, 4);
      g = TABLE + `<g ${A('kWok', '.8s', 'ease-in-out infinite', '50% 100%')}><path d="M110 250 Q250 380 390 250Z" fill="#3b3b44" stroke="#23232a" stroke-width="3"/><ellipse cx="250" cy="250" rx="140" ry="22" fill="#4a4a54" stroke="#23232a" stroke-width="3"/><rect x="388" y="238" width="100" height="18" rx="9" fill="#6a4a2a" stroke="#3a2a1a" stroke-width="3"/>${it.map((k, i) => `<g style="animation:kToss ${(.9 + i * .1)}s ease-in-out ${(i * .18)}s infinite;transform-origin:50% 50%">${subi(k, 180 + i * 45, 170, 56)}</g>`).join('')}</g>` + FLAME(210, 372, 1.3) + FLAME(290, 372, 1.3) + (type === 'roast' ? PUFF(250, 150, 3, 1.4) : '') + [0, 1, 2, 3].map(i => `<circle cx="${190 + i * 40}" cy="230" r="3" fill="#ffd23a" ${A('kRise', '.7s', 'ease-out infinite')} style="animation-delay:${i * .17}s"/>`).join('');
      break;
    }
    case 'chop': {
      const n = 9, c = ingColor(f0);
      // 整個食材一刀一刀變少,切下來的是一片一片的薄片(不是縮小的整個食材)
      g = TABLE + `<rect x="90" y="276" width="360" height="30" rx="10" fill="#e0b878" stroke="#b0824a" stroke-width="4"/>
      <g style="transform-origin:0% 100%;animation:kShrinkX ${t} linear forwards">${subi(f0, 100, 188, 104)}</g>
      ${[...Array(n)].map((_, i) => `<g style="opacity:0;transform-origin:50% 100%;animation:kPop .3s ease-out ${(T * .06 + i * T * .86 / n).toFixed(2)}s forwards"><g transform="translate(${296 + i * 14} 218) rotate(${i % 2 ? 4 : -4} 8 58)"><rect width="16" height="58" rx="7" fill="${c}" stroke="#4a3826" stroke-width="2.4"/><rect x="3.5" y="6" width="5" height="46" rx="2.5" fill="#fff" opacity=".4"/></g></g>`).join('')}
      <g style="animation:kKnifeGo ${t} linear forwards"><g style="transform-origin:50% 100%;animation:kChop .55s ease-in-out infinite"><path d="M180 90 L320 90 Q330 90 328 100 L320 150 L180 150 Q170 120 180 90Z" fill="#dfe6ee" stroke="#4a3826" stroke-width="3" transform="translate(30 108)"/><rect x="320" y="104" width="86" height="26" rx="12" fill="#a8683a" stroke="#4a3826" stroke-width="3" transform="translate(30 108)"/></g></g>`;
      break;
    }
    case 'cool': {
      g = TABLE + `<ellipse cx="250" cy="296" rx="130" ry="20" fill="#bfe6f6" stroke="#4a3826" stroke-width="3"/>${subi(dish, 190, 170, 120)}<rect x="190" y="170" width="120" height="120" rx="30" fill="#bfeaff" style="animation:kFade ${t} linear forwards;opacity:0" opacity=".0"/>` + [...Array(8)].map((_, i) => `<text x="${130 + i * 36}" y="120" font-size="32" fill="#7ac8ea" ${A('kFall', (1.6 + i % 3 * .3) + 's', 'linear infinite')} style="animation-delay:${i * .25}s">❄</text>`).join('') + `<g ${A('kBob', '1.6s')}><rect x="370" y="150" width="80" height="80" rx="14" fill="#d8f2fc" stroke="#4a3826" stroke-width="3"/><path d="M382 168 l24 -6 M382 190 l40 -8" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>`;
      break;
    }
    case 'blend': {
      const it = F.slice(0, 3), chunks = [];
      it.forEach((k, i) => [0, 1].forEach(j => chunks.push([k, i * 2 + j])));
      // 果汁機:食材掉進去,在杯子裡繞圈旋轉、越打越碎,最後變成果汁(刀片在底部快速轉動)
      g = TABLE + `<rect x="170" y="300" width="160" height="50" rx="12" fill="#6a7a8c" stroke="#4a3826" stroke-width="3"/><circle cx="200" cy="326" r="7" fill="#e8c060" stroke="#4a3826" stroke-width="2"/>
      <g ${A('kBlend', '.1s', 'linear infinite')}><path d="M180 130 H320 L300 296 H200Z" fill="rgba(220,240,250,.55)" stroke="#4a3826" stroke-width="3"/>
      <g style="animation:kLevel ${t} ease-out forwards"><path d="M186 196 H314 L300 296 H200Z" fill="${liq}" opacity=".9" style="animation:kFade ${t} ease-in both"/></g>
      ${chunks.map(([k, i], q) => `<g style="opacity:0;animation:kChunk ${t} linear ${(0.25 + q * .12).toFixed(2)}s both"><g transform="translate(250 ${196 + (q % 3) * 28})"><g style="animation:kOrbX ${(0.9 + (q % 3) * .15).toFixed(2)}s ease-in-out infinite ${(-q * .21).toFixed(2)}s"><g style="animation:kOrbY ${(0.9 + (q % 3) * .15).toFixed(2)}s ease-in-out infinite ${(-q * .21 - .22).toFixed(2)}s">${subi(k, -16, -16, 32)}</g></g></g></g>`).join('')}
      <path d="M196 270 H304" stroke="#4a3826" stroke-width="3"/><g style="transform-origin:50% 50%;animation:kBlade .12s linear infinite"><ellipse cx="250" cy="282" rx="40" ry="5" fill="#cfd8e0" stroke="#4a3826" stroke-width="2.5"/></g>
      <rect x="172" y="118" width="156" height="16" rx="8" fill="#8a96a4" stroke="#4a3826" stroke-width="3"/></g>
      ${it.map((k, i) => `<g style="animation:kDrop ${(T * .22).toFixed(1)}s ease-in ${(i * T * .08).toFixed(1)}s both">${subi(k, 218 + i * 26, 60, 46)}</g>`).join('')}`;
      break;
    }
    case 'soak': {
      g = TABLE + BOWL('#9ad0ee') + `<g style="transform-origin:50% 50%;animation:kSwell ${t} ease-out forwards"><g ${A('kBob', '2s')}>${subi(f0, 205, 175, 90)}</g></g>` + [0, 1, 2].map(i => `<text x="${200 + i * 50}" y="90" font-size="34" ${A('kFall', '1.3s', 'linear infinite')} style="animation-delay:${i * .4}s">💧</text>`).join('') + BUB(190, 250, 120, 5, 1.6);
      break;
    }
    case 'rest': {
      g = TABLE + `<g style="transform-origin:50% 100%;animation:kSwell ${t} ease-in-out forwards"><path d="M130 300 Q130 190 250 190 Q370 190 370 300Z" fill="${dc}" stroke="#4a3826" stroke-width="3"/></g><path d="M115 304 Q135 200 250 186 Q365 200 385 304 Q370 280 340 300 Q310 282 280 302 Q250 282 220 302 Q190 282 160 300 Q135 282 115 304Z" fill="#e8f0fa" stroke="#4a3826" stroke-width="3" opacity=".95"/>${[0, 1, 2].map(i => `<text x="${330 + i * 14}" y="${150 - i * 4}" font-size="${34 - i * 4}" fill="#6a8ac8" ${A('kZ', '2s', 'ease-out infinite')} style="animation-delay:${i * .6}s">z</text>`).join('')}
      <circle cx="90" cy="130" r="48" fill="#fff" stroke="#4a3826" stroke-width="4"/><g style="transform-origin:90px 130px;animation:kHand ${(T / 3).toFixed(1)}s linear infinite"><path d="M90 130 V96" stroke="#4a3826" stroke-width="5" stroke-linecap="round"/></g><g style="transform-origin:90px 130px;animation:kHand ${(T / 36).toFixed(2)}s linear infinite"><path d="M90 130 V108" stroke="#e5473f" stroke-width="3" stroke-linecap="round"/></g>`;
      break;
    }
    case 'pour': {
      g = TABLE + BOWL(liq === '#f1d79a' ? '#f6e2a8' : liq, 250, 130) + `<g style="transform-origin:300px 90px;animation:kTilt ${Math.max(2, T / 1.5)}s ease-in-out infinite"><path d="M280 60 H350 L340 160 Q340 172 328 172 H302 Q290 172 290 160Z" fill="#dfe9f2" stroke="#4a3826" stroke-width="3"/><path d="M350 70 Q372 66 364 94" fill="none" stroke="#4a3826" stroke-width="5"/></g><g style="transform-origin:50% 0;animation:kStream ${Math.max(2, T / 1.5)}s ease-in-out infinite"><rect x="244" y="176" width="10" height="60" rx="5" fill="${liq === '#f1d79a' ? '#f0c878' : liq}"/></g>`;
      break;
    }
    case 'season': {
      g = TABLE + `<g style="transform-origin:250px 120px;animation:kShake .35s ease-in-out infinite"><path d="M220 60 H280 L286 150 H214Z" fill="#fff" stroke="#4a3826" stroke-width="3"/><ellipse cx="250" cy="60" rx="30" ry="9" fill="#cfd8e0" stroke="#4a3826" stroke-width="3"/>${[236, 250, 264].map(x => `<circle cx="${x}" cy="60" r="2.4" fill="#4a3826"/>`).join('')}</g>` + [...Array(10)].map((_, i) => `<circle cx="${225 + i * 6}" cy="170" r="3" fill="#fff" stroke="#c0c8d0" ${A('kFall', '.8s', 'linear infinite')} style="animation-delay:${i * .08}s"/>`).join('') + subi(dish, 175, 200, 150);
      break;
    }
    default: g = TABLE + subi(dish, 170, 140, 160, 'animation:kHop .8s infinite') + PUFF(250, 130, 3, 1.5);
  }
  return `<svg class="cks" viewBox="0 0 500 380" style="position:absolute;left:262px;top:96px;width:500px;height:380px;overflow:visible">${g}</svg>`;
}
const CK_NAME = { knead: '揉一揉', flatten: '壓一壓', add: '加進去', mix: '攪一攪', grind: '磨一磨', roll: '捏一捏', fry: '煎一煎', boil: '煮一煮', simmer: '慢慢燉', steam: '蒸一蒸', bake: '烤一烤', deepfry: '炸一炸', grill: '火烤', stirfry: '炒一炒', chop: '切一切', cool: '涼一涼', blend: '打一打', soak: '泡一泡', rest: '等一等', pour: '倒一倒', season: '調調味', roast: '炒香' };
// 每個動作大約要演多久(秒);簡單的料理演得快一點,複雜的演得久一點
const CK_BASE = { knead: 8, flatten: 6, add: 5, mix: 6, grind: 6, roll: 7, fry: 8, boil: 7, simmer: 7, steam: 8, bake: 8, deepfry: 7, grill: 8, stirfry: 6, chop: 7, cool: 5, blend: 6, soak: 5, rest: 5, pour: 5, season: 4, roast: 6 };
function ckFactor(steps) {
  const long = steps.some(s => /小時/.test(s.tm || ''));
  return steps.length <= 3 ? .75 : (steps.length >= 6 || long) ? 1.3 : 1;
}

// 煮菜動畫:一步一步照真實的做法示範,每一步的動作都有細膩的過程
function cookAnim(R, n, cb) {
  const steps = cookStepsOf(R), dish = ico(R.n), fac = ckFactor(steps);
  const v = document.createElement('div'); v.className = 'overlay'; v.style.zIndex = 60; v.style.background = '#fff3d6';
  v.innerHTML = CKCSS + `
  <div class="title" id="ckh" style="top:20px;font-size:48px"></div>
  <div id="ckchips" style="position:absolute;left:84px;top:96px;width:150px;font-size:44px;line-height:1.25"></div>
  <div id="cks" style="position:absolute;left:0;top:0;width:1024px;height:640px"></div>
  <svg id="ckring" viewBox="0 0 64 64" style="position:absolute;left:800px;top:110px;width:130px;height:130px"><circle cx="32" cy="32" r="28" fill="#fff" stroke="#4a3826" stroke-width="3"/><circle id="ckarc" cx="32" cy="32" r="22" fill="none" stroke="#ff9f2a" stroke-width="7" stroke-linecap="round" stroke-dasharray="176" stroke-dashoffset="176" transform="rotate(-90 32 32)"/><text x="32" y="38" text-anchor="middle" font-size="18">⏱</text></svg>
  <div id="ckbar" style="position:absolute;left:112px;top:566px;width:800px;height:16px;border-radius:8px;background:#f0dfae;overflow:hidden"><div id="ckfill" style="height:100%;width:0;background:#ffb028"></div></div>
  <div class="say" id="ckt" style="left:62px;top:590px;width:900px;box-sizing:border-box;text-align:center;font-size:30px;line-height:1.8;padding:2px 20px"></div>`;
  stage.appendChild(v);
  const skip = btn('⏩ 略過', 770, 20, () => end(), ''); skip.style.zIndex = 5; v.appendChild(skip);
  let i = 0, timer = null, done = false;
  const chips = Object.keys(R.need).map(k => `<div style="display:inline-block">${ico(k)}</div>`).join('');
  v.querySelector('#ckchips').innerHTML = chips;
  function show() {
    if (done) return;
    if (i >= steps.length) return finish();
    const s = steps[i], T = Math.max(3, Math.round((CK_BASE[s.t] || 6) * fac));
    v.querySelector('#ckh').innerHTML = zh(`第 ${i + 1} 步:${CK_NAME[s.t] || '做一做'}`);
    v.querySelector('#cks').innerHTML = ckScene(s.t, R, s, T);
    v.querySelector('#ckt').innerHTML = zh(s.x) + (s.tm ? `<br><span style="font-size:26px;color:#c0501e">⏱ ${zh(s.tm)}</span>` : '');
    const arc = v.querySelector('#ckarc'); arc.style.animation = 'none'; void arc.getBoundingClientRect(); arc.style.animation = `kRing ${T}s linear forwards`;
    const f = v.querySelector('#ckfill'); f.style.transition = 'none'; f.style.width = (i / steps.length * 100) + '%'; setTimeout(() => { f.style.transition = `width ${T}s linear`; f.style.width = ((i + 1) / steps.length * 100) + '%'; }, 30);
    try { SND.pop && SND.pop(); } catch (e) { }
    say(s.x + (s.tm ? ',' + s.tm : ''), 'guide');
    clearTimeout(timer); timer = setTimeout(() => { i++; show(); }, T * 1000 + 400);
  }
  function finish() {
    clearTimeout(timer);
    v.querySelector('#cks').innerHTML = `<svg class="cks" viewBox="0 0 500 380" style="position:absolute;left:262px;top:96px;width:500px;height:380px;overflow:visible"><circle cx="250" cy="200" r="150" fill="#fff" opacity=".7"/><g style="transform-origin:50% 100%;animation:kHop .8s infinite">${subi(R.n, 130, 80, 240)}</g>${[0, 1, 2, 3].map(k => `<text x="${110 + k * 100}" y="${90 + k % 2 * 40}" font-size="44" style="animation:kRise 1.4s infinite;animation-delay:${k * .3}s">✨</text>`).join('')}</svg>`;
    v.querySelector('#ckh').innerHTML = zh('好香喔!');
    v.querySelector('#ckfill').style.width = '100%';
    v.querySelector('#ckt').innerHTML = zh(R.n + '做好了!') + (n > 1 ? '<br>' + zh(moreDish(n)) : '');
    SND.ok(); say(R.n + '做好了!' + moreDish(n), 'guide');
    timer = setTimeout(end, 2800); v.onclick = end;
  }
  function end() { if (done) return; done = true; clearTimeout(timer); stopVoice(); v.remove(); cb(); }
  v.onclick = e => { if (e.target.closest('button')) return; clearTimeout(timer); i++; show(); };   // 點一下畫面,換下一步
  show();
}
