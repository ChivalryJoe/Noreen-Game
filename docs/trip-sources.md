# 景點知識來源

「旅行去！」第 5 批用的知識：景點成就的特殊條件（[`trip-feats.md`](trip-feats.md)）、重寫的介紹和知識問答（`triptext.js`）。目前 189 個景點，全部應該是 189 個。

- 🟢：至少 2 個不同機構的網頁支持（維基百科不管哪一種語言，都只算 1 個）。🟡：只有 1 個來源，或只有間接依據。
- 「來源」只列真的用 `tools/web.mjs` 打開讀過的頁，沒有只看搜尋摘要就列進來的。
- 每個景點先列做特殊條件要用的內容（步驟的順序、答案、要注意的事），開工時直接用，不用再查一次。
- 這是程式查資料核對的，不是專家審的。

### 淡水老街（`oldst`）

特殊條件「河岸點心通」：把阿給、魚酥、鐵蛋、酸梅湯和它們的樣子配對

- 阿給:方形的油豆腐,中間塞冬粉,開口用白白的魚漿封住,上面淋紅紅的醬。
- 魚酥:金黃色、細長酥脆的炸魚點心,用魚肉和地瓜粉做的,一包一包賣。
- 鐵蛋:比一般滷蛋小,黑得發亮、又硬又有嚼勁;大顆的用雞蛋,小顆的用鳥蛋。
- 酸梅湯:深紅褐色的冰飲料,用梅子加洛神花等材料煮的,裝在杯子裡。
- 分法提示可以用材料:豆腐→阿給、魚肉→魚酥、蛋→鐵蛋、梅子→酸梅湯。

來源：

- 🟢 淡水舊名滬尾,開港後是台灣最大的貿易港,出口茶、糖、樟腦;河岸和夕陽（介紹）：[維基百科 淡水區](https://zh.wikipedia.org/zh-tw/%E6%B7%A1%E6%B0%B4%E5%8D%80)、[淡江大學 淡水維基館 淡水老街](https://tamsui.dils.tku.edu.tw/index.php?title=%E6%B7%A1%E6%B0%B4%E8%80%81%E8%A1%97)
- 🟡 阿給的名字和做法（第 1 題、特殊條件）：[移民署 新住民數位資訊e網 阿給](https://nit.immigration.gov.tw/Multicultural/Detail/78f36ded-427a-47aa-a4d6-d8a5613cbed1)、[維基百科 阿給](https://zh.wikipedia.org/zh-tw/%E9%98%BF%E7%B5%A6)
- 🟢 鐵蛋反覆滷和風乾一星期;回鍋滷蛋的傳說（第 2 題、特殊條件）：[淡江大學 淡水維基館 鐵蛋](https://tamsui.dils.tku.edu.tw/index.php?title=%E9%90%B5%E8%9B%8B)、[新北市經濟發展局 商圈逍遙遊](https://www.economic.ntpc.gov.tw/Api/ShoppingDistrict/Index?townid=24)、[維基百科 鐵蛋](https://zh.wikipedia.org/zh-tw/%E9%90%B5%E8%9B%8B)
- 🟡 魚酥:漁獲太多、冰庫不夠才研發(另一個說法是不小心炸了第二次)（第 3 題、特殊條件）：[維基百科 魚酥](https://zh.wikipedia.org/zh-tw/%E9%AD%9A%E9%85%A5)、[新北市經濟發展局 商圈逍遙遊](https://www.economic.ntpc.gov.tw/Api/ShoppingDistrict/Index?townid=24)
- 🟡 滬是圍石捕魚;另有原住民語的說法（第 4 題）：[淡江大學 淡水維基館 滬尾](https://tamsui.dils.tku.edu.tw/index.php?title=%E6%BB%AC%E5%B0%BE)、[維基百科 淡水區](https://zh.wikipedia.org/zh-tw/%E6%B7%A1%E6%B0%B4%E5%8D%80)
- 🟡 淡水河道淤積,大型船舶出入不便（第 5 題）：[維基百科 淡水區](https://zh.wikipedia.org/zh-tw/%E6%B7%A1%E6%B0%B4%E5%8D%80)
- 🟢 福佑宮拜海上守護神媽祖、望高樓石碑和點燈引船（第 6 題）：[淡江大學 淡水維基館 淡水福佑宮](https://tamsui.dils.tku.edu.tw/index.php?title=%E6%B7%A1%E6%B0%B4%E7%A6%8F%E4%BD%91%E5%AE%AE)、[維基百科 淡水福佑宮](https://zh.wikipedia.org/zh-tw/%E6%B7%A1%E6%B0%B4%E7%A6%8F%E4%BD%91%E5%AE%AE)
- 🟢 酸梅湯用梅子加洛神花等材料（特殊條件）：[新北市經濟發展局 商圈逍遙遊](https://www.economic.ntpc.gov.tw/Api/ShoppingDistrict/Index?townid=24)、[淡江大學 淡水維基館 阿媽酸梅湯](https://tamsui.dils.tku.edu.tw/index.php?title=%E9%98%BF%E5%AA%BD%E9%85%B8%E6%A2%85%E6%B9%AF)

### 紅毛城（`fort`）

特殊條件「紅毛城時光師」：把西班牙人建城、荷蘭人重建、英國領事館排成對的順序

- 順序:一、西班牙人蓋聖多明哥城(一六二八年)→ 二、荷蘭人在旁邊重建更堅固的城堡(一六四四年)→ 三、英國人租來當領事館,把外牆漆成紅色(一八六七年以後)。
- 想多加一張時:清朝在一七二四年整修,蓋了四座城門,排在荷蘭和英國中間。
- 畫法:西班牙的城一開始是木頭和泥土的簡單城堡;荷蘭的城是灰白色、尖屋頂;英國領事館時期是紅色、平屋頂。
- 荷蘭重建的年份,有的資料寫一六四二年,有的寫一六四四年;遊戲只排順序,不用寫年份。

來源：

- 🟢 荷蘭人重建、名字由來、河口小山上的要塞（介紹、第 2 題、特殊條件）：[維基百科 淡水紅毛城](https://zh.wikipedia.org/zh-tw/%E6%B7%A1%E6%B0%B4%E7%B4%85%E6%AF%9B%E5%9F%8E)、[淡水古蹟博物館 淡水紅毛城及其周邊歷史建築群](https://www.tshs.ntpc.gov.tw/xmdoc/cont?xsmsid=0L274404650410110816&sid=0L274409673512651539)
- 🟢 英國人把灰白色外牆漆成紅色、尖頂改平台（介紹、第 1 題、特殊條件）：[淡水古蹟博物館 淡水紅毛城及其周邊歷史建築群](https://www.tshs.ntpc.gov.tw/xmdoc/cont?xsmsid=0L274404650410110816&sid=0L274409673512651539)、[淡江大學 淡水維基館 淡水紅毛城](https://tamsui.dils.tku.edu.tw/index.php?title=%E6%B7%A1%E6%B0%B4%E7%B4%85%E6%AF%9B%E5%9F%8E)
- 🟡 方形、牆厚、外石內磚、穹窿互相垂直（第 3 題）：[淡水古蹟博物館 淡水紅毛城及其周邊歷史建築群](https://www.tshs.ntpc.gov.tw/xmdoc/cont?xsmsid=0L274404650410110816&sid=0L274409673512651539)
- 🟢 底樓四間牢房關英國犯人,門上有送食口（第 4 題）：[淡水古蹟博物館 淡水紅毛城及其周邊歷史建築群](https://www.tshs.ntpc.gov.tw/xmdoc/cont?xsmsid=0L274404650410110816&sid=0L274409673512651539)、[淡江大學 淡水維基館 淡水紅毛城](https://tamsui.dils.tku.edu.tw/index.php?title=%E6%B7%A1%E6%B0%B4%E7%B4%85%E6%AF%9B%E5%9F%8E)
- 🟢 四座城門只剩南門,石條砌成,唯一中國式建築（第 5 題、特殊條件）：[維基百科 淡水紅毛城](https://zh.wikipedia.org/zh-tw/%E6%B7%A1%E6%B0%B4%E7%B4%85%E6%AF%9B%E5%9F%8E)、[淡江大學 淡水維基館 淡水紅毛城](https://tamsui.dils.tku.edu.tw/index.php?title=%E6%B7%A1%E6%B0%B4%E7%B4%85%E6%AF%9B%E5%9F%8E)
- 🟢 主堡東側的兩層洋樓是領事官邸（第 6 題）：[維基百科 淡水紅毛城](https://zh.wikipedia.org/zh-tw/%E6%B7%A1%E6%B0%B4%E7%B4%85%E6%AF%9B%E5%9F%8E)、[淡水古蹟博物館 淡水紅毛城及其周邊歷史建築群](https://www.tshs.ntpc.gov.tw/xmdoc/cont?xsmsid=0L274404650410110816&sid=0L274409673512651539)、[淡江大學 淡水維基館 淡水紅毛城](https://tamsui.dils.tku.edu.tw/index.php?title=%E6%B7%A1%E6%B0%B4%E7%B4%85%E6%AF%9B%E5%9F%8E)

### 漁人碼頭（`wharf`）

特殊條件「情人橋夕陽」：等太陽碰到海面的那一刻按快門，把情人橋一起拍進去

- 畫面:太陽在西邊的海平面上,情人橋在同一個畫面裡;橋是白色、單面的斜張橋,像一張船帆,大約一百六十五公尺長(也有資料寫一百九十六公尺)。
- 按快門的時機:太陽下緣剛碰到海面。太早太晚都可以再等一次,太陽重新慢慢落下。
- 顏色變化:黃色 → 橘色 → 紅色;太陽越低越紅。
- 提醒:不要用眼睛一直盯著太陽看。
- 淡江大橋二〇二六年五月通車,從這一帶也看得到,背景可以畫一座很高的單塔斜張橋。

來源：

- 🟢 漁港轉型、木棧道、情人橋白色風帆造型、夕陽（介紹、特殊條件）：[農業部 淡水第二漁港](https://www.moa.gov.tw/ws.php?id=2446812)、[淡江大學 淡水維基館 漁人碼頭](https://tamsui.dils.tku.edu.tw/index.php?title=%E6%BC%81%E4%BA%BA%E7%A2%BC%E9%A0%AD)、[維基百科 淡水漁人碼頭](https://zh.wikipedia.org/zh-tw/%E6%B7%A1%E6%B0%B4%E6%BC%81%E4%BA%BA%E7%A2%BC%E9%A0%AD)
- 🟢 情人節啟用;步行約三分鐘（第 1 題）：[農業部 淡水第二漁港](https://www.moa.gov.tw/ws.php?id=2446812)、[淡江大學 淡水維基館 漁人碼頭](https://tamsui.dils.tku.edu.tw/index.php?title=%E6%BC%81%E4%BA%BA%E7%A2%BC%E9%A0%AD)、[維基百科 淡水漁人碼頭](https://zh.wikipedia.org/zh-tw/%E6%B7%A1%E6%B0%B4%E6%BC%81%E4%BA%BA%E7%A2%BC%E9%A0%AD)
- 🟡 斜張橋靠橋塔和鋼纜拉起橋面（第 2 題、特殊條件）：[維基百科 斜張橋](https://zh.wikipedia.org/zh-tw/%E6%96%9C%E5%BC%B5%E6%A9%8B)、[維基百科 淡水漁人碼頭](https://zh.wikipedia.org/zh-tw/%E6%B7%A1%E6%B0%B4%E6%BC%81%E4%BA%BA%E7%A2%BC%E9%A0%AD)
- 🟡 浮動碼頭隨潮水上下;取代淤塞的舊漁港;一八八七年海底電報線（第 3 題、第 4 題、第 6 題）：[淡江大學 淡水維基館 漁人碼頭](https://tamsui.dils.tku.edu.tw/index.php?title=%E6%BC%81%E4%BA%BA%E7%A2%BC%E9%A0%AD)
- 🟡 日落時藍光被散射,剩紅橙色（第 5 題、特殊條件）：[維基百科 瑞利散射](https://zh.wikipedia.org/zh-tw/%E7%91%9E%E5%88%A9%E6%95%A3%E5%B0%84)、[維基百科 日落](https://zh.wikipedia.org/zh-tw/%E6%97%A5%E8%90%BD)
- 🟡 淡江大橋二〇二六年五月十二日通車（特殊條件）：[維基百科 淡江大橋](https://zh.wikipedia.org/zh-tw/%E6%B7%A1%E6%B1%9F%E5%A4%A7%E6%A9%8B)

### 紅樹林（`mangrove`）

特殊條件「水筆仔接班人」：看水筆仔的胎生苗怎麼長大，把 4 張圖排好

- 第一張:樹上開白色的小花(大約夏天)。
- 第二張:花謝了結成果實,種子留在樹上發芽,綠色的小苗從果實裡伸出來。
- 第三張:小苗長成像筆一樣細細長長的樣子,一枝一枝垂掛在樹上;長熟後掉下來。
- 第四張:小苗插進軟泥(或先隨潮水漂走再停下來),長出根和葉子,變成小樹。
- 要注意:小苗是從媽媽樹拿養分的;不要畫成人去摘,請玩家只看不摘。

來源：

- 🟢 淡水河的水筆仔純林是全台面積最大;漲潮淹沒、退潮露出泥灘;招潮蟹、彈塗魚、水鳥;固土防潮（介紹、第 6 題）：[林業保育署宜蘭分署 淡水河紅樹林自然保留區](https://yilan.forest.gov.tw/0001088)、[維基百科 淡水河紅樹林自然保留區](https://zh.wikipedia.org/zh-tw/%E6%B7%A1%E6%B0%B4%E6%B2%B3%E7%B4%85%E6%A8%B9%E6%9E%97%E8%87%AA%E7%84%B6%E4%BF%9D%E7%95%99%E5%8D%80)
- 🟢 水筆仔胎生苗:種子在母樹上發芽,掉落插進泥裡或隨潮水漂走（介紹、第 2 題、特殊條件）：[臺大 科學Online 台灣常見的紅樹林植物](https://case.ntu.edu.tw/highscope/%E5%8F%B0%E7%81%A3%E5%B8%B8%E8%A6%8B%E7%9A%84%E7%B4%85%E6%A8%B9%E6%9E%97%E6%A4%8D%E7%89%A9mangrove-%E4%B8%8A-%E5%9C%8B%E7%AB%8B%E5%8F%B0%E7%81%A3%E5%B8%AB%E7%AF%84%E5%A4%A7%E5%AD%B8%E7%94%9F/index.html)、[維基百科 紅樹林](https://zh.wikipedia.org/zh-tw/%E7%B4%85%E6%A8%B9%E6%9E%97)、[林業保育署宜蘭分署 淡水河紅樹林自然保留區](https://yilan.forest.gov.tw/0001088)
- 🟡 單寧氧化變紅褐色,樹皮做染料;鹽度高、土質鬆軟適合胎生（第 1 題、第 2 題）：[維基百科 紅樹林](https://zh.wikipedia.org/zh-tw/%E7%B4%85%E6%A8%B9%E6%9E%97)
- 🟡 根過濾鹽分,老葉脫落排鹽（第 3 題）：[維基百科 水筆仔](https://zh.wikipedia.org/zh-tw/%E6%B0%B4%E7%AD%86%E4%BB%94)、[維基百科 紅樹林](https://zh.wikipedia.org/zh-tw/%E7%B4%85%E6%A8%B9%E6%9E%97)
- 🟡 雄招潮蟹一大一小的螯,揮螯得名（第 4 題）：[維基百科 招潮蟹](https://zh.wikipedia.org/zh-tw/%E6%8B%9B%E6%BD%AE%E8%9F%B9)
- 🟢 彈塗魚用皮膚呼吸,胸鰭像枴杖（第 5 題）：[新北市永續環境教育中心 八里左岸嬉遊記](https://sdec.ntpc.edu.tw/p/405-1000-1927,c258.php?Lang=zh-tw)、[維基百科 彈塗魚](https://zh.wikipedia.org/zh-tw/%E5%BD%88%E5%A1%97%E9%AD%9A)
- 🟡 白花、名字來自像筆的幼苗（特殊條件）：[淡江大學 淡水維基館 水筆仔](https://tamsui.dils.tku.edu.tw/index.php?title=%E6%B0%B4%E7%AD%86%E4%BB%94)

### 八里渡船頭（`bali`）

特殊條件「渡輪小船長」：把渡輪從八里開到淡水，靠岸停好

- 路線:八里渡船頭 → 橫過淡水河 → 淡水渡船頭(淡水老街旁),真實航程大約十分鐘。
- 沿途看得到:八里這邊的觀音山、淡水那邊的老街和大屯山。
- 開法:先慢慢離岸,過河時讓開別的船,看到淡水碼頭就放慢,對準停好再讓大家下船。
- 上船的人要坐好、排隊,不亂丟垃圾。

來源：

- 🟢 渡輪大約十分鐘到淡水;老街小吃雙胞胎（介紹、特殊條件）：[新北市高灘地工程管理處 八里渡船頭](https://www.hrcm.ntpc.gov.tw/Zone/Assets/%E5%85%AB%E9%87%8C%E5%B7%A6%E5%B2%B8/%E5%85%AB%E9%87%8C%E6%B8%A1%E8%88%B9%E9%A0%AD)、[新北市政府 從八里老街玩到下罟子漁港](https://www.ntpc.gov.tw/ch/home.jsp?id=28&dataserno=202308030051)、[桃園觀光導覽網 青春山海線](https://travel.tycg.gov.tw/zh-tw/travel/tour/263)
- 🟢 清代乾隆年間是官方港口(正口),後來淤積,由淡水取代（介紹）：[維基百科 八里區](https://zh.wikipedia.org/zh-tw/%E5%85%AB%E9%87%8C%E5%8D%80)、[淡江大學 淡水維基館 八里](https://tamsui.dils.tku.edu.tw/index.php?title=%E5%85%AB%E9%87%8C)
- 🟢 渡船頭聚集成市集,賣漁獲（第 1 題）：[新北市永續環境教育中心 八里左岸嬉遊記](https://sdec.ntpc.edu.tw/p/405-1000-1927,c258.php?Lang=zh-tw)、[淡江大學 淡水維基館 八里老街](https://tamsui.dils.tku.edu.tw/index.php?title=%E5%85%AB%E9%87%8C%E8%80%81%E8%A1%97)、[桃園觀光導覽網 青春山海線](https://travel.tycg.gov.tw/zh-tw/travel/tour/263)
- 🟡 觀音山是火山、安山岩、名字的兩種說法;福佑宮用觀音山石砌成（第 2 題、第 3 題）：[維基百科 觀音山_(新北市)](https://zh.wikipedia.org/zh-tw/%E8%A7%80%E9%9F%B3%E5%B1%B1_%28%E6%96%B0%E5%8C%97%E5%B8%82%29)、[維基百科 淡水福佑宮](https://zh.wikipedia.org/zh-tw/%E6%B7%A1%E6%B0%B4%E7%A6%8F%E4%BD%91%E5%AE%AE)
- 🟢 十三行文化是鐵器時代的代表;飛機羅盤異常而發現（第 4 題）：[維基百科 八里區](https://zh.wikipedia.org/zh-tw/%E5%85%AB%E9%87%8C%E5%8D%80)、[桃園觀光導覽網 青春山海線](https://travel.tycg.gov.tw/zh-tw/travel/tour/263)
- 🟡 孔雀蛤吃浮游生物、養殖不用飼料（第 5 題）：[維基百科 孔雀蛤](https://zh.wikipedia.org/zh-tw/%E5%AD%94%E9%9B%80%E8%9B%A4)
- 🟢 挖子尾漲退潮帶來有機質,有招潮蟹、彈塗魚、水鳥（第 6 題）：[新北市永續環境教育中心 八里左岸嬉遊記](https://sdec.ntpc.edu.tw/p/405-1000-1927,c258.php?Lang=zh-tw)、[維基百科 挖子尾自然保留區](https://zh.wikipedia.org/zh-tw/%E6%8C%96%E5%AD%90%E5%B0%BE%E8%87%AA%E7%84%B6%E4%BF%9D%E7%95%99%E5%8D%80)

### 台北101（`taipei101`）

特殊條件「風阻尼球守護員」：強風來的時候，讓風阻尼球往反方向擺，穩住大樓 3 次

- 位置:大鋼球掛在八十七到九十二樓的中間,重六百六十公噸,直徑大約五點五公尺,外形像用一層一層圓鋼板疊成的球(顏色和細節畫圖前請對照照片)。
- 道理:風把大樓往一邊推,重重的球會慢半拍,往反方向拉,大樓就晃得比較小。
- 玩法:風從左邊來、大樓往右偏時,讓球往左擺;三次風的方向可以左右交換,最後一次風大一點。
- 真實紀錄:二〇一五年蘇迪勒颱風,左右各擺一百公分;二〇二〇年十二月的地震,左右各擺大約十五公分。

來源：

- 🟢 竹子的外形（介紹、第 1 題）：[觀光署英文網 Taipei 101](https://eng.taiwan.net.tw/m1.aspx?id=3469&sNo=0002090)、[維基百科 臺北101](https://zh.wikipedia.org/zh-tw/%E8%87%BA%E5%8C%97101)
- 🟢 六百六十公噸阻尼器掛在八十七到九十二樓,用反作用力抵銷晃動（介紹、特殊條件）：[地質調查及礦業管理中心 地質新聞 101阻尼器](https://twgeoref.gsmma.gov.tw/GipOpenWeb/wSite/ct?xItem=236153&ctNode=1407&mp=6)、[觀光署英文網 Taipei 101](https://eng.taiwan.net.tw/m1.aspx?id=3469&sNo=0002090)、[維基百科 臺北101](https://zh.wikipedia.org/zh-tw/%E8%87%BA%E5%8C%97101)
- 🟡 颱風的擺幅容易大於地震;蘇迪勒一百公分（第 2 題、特殊條件）：[地質調查及礦業管理中心 地質新聞 101阻尼器](https://twgeoref.gsmma.gov.tw/GipOpenWeb/wSite/ct?xItem=236153&ctNode=1407&mp=6)
- 🟡 八層一節、八代表好運;外圓內方的銅錢（第 3 題、第 4 題）：[維基百科 臺北101](https://zh.wikipedia.org/zh-tw/%E8%87%BA%E5%8C%97101)
- 🟡 三百八十根基樁打進岩盤;台北盆地以前是湖,積了沉積物（第 5 題）：[維基百科 臺北101](https://zh.wikipedia.org/zh-tw/%E8%87%BA%E5%8C%97101)、[維基百科 臺北盆地](https://zh.wikipedia.org/zh-tw/%E8%87%BA%E5%8C%97%E7%9B%86%E5%9C%B0)
- 🟡 雙層玻璃擋住一半的熱;LEED 綠建築（第 6 題）：[維基百科 臺北101](https://zh.wikipedia.org/zh-tw/%E8%87%BA%E5%8C%97101)

### 中正紀念堂（`chiang`）

特殊條件「八角屋頂拼圖師」：把藍色的八角屋頂和白色大門拼回去

- 紀念堂:白色的牆、方方的底座;屋頂是深藍色琉璃瓦,有八個角,分上下兩層,最上面有一顆尖尖的寶頂。
- 「白色大門」是廣場入口的牌樓:白色柱子、藍色屋瓦,六根柱子、五個門洞,中間最高,高三十公尺、寬八十公尺,上面寫「自由廣場」。
- 拼圖可以分成:寶頂、上層八角屋頂、下層八角屋簷、白色的牆和大門、正面的長樓梯。
- 兩旁黃色屋頂、紅色柱子的是國家戲劇院和國家音樂廳,不要拼到紀念堂上。

來源：

- 🟢 白牆藍瓦、廣場成為民主運動集會場、兩廳院（介紹、第 1 題、特殊條件）：[觀光署 國立中正紀念堂](https://www.taiwan.net.tw/m1.aspx?id=73&sno=0001090)、[維基百科 國立中正紀念堂](https://zh.wikipedia.org/zh-tw/%E5%9C%8B%E7%AB%8B%E4%B8%AD%E6%AD%A3%E7%B4%80%E5%BF%B5%E5%A0%82)、[國立中正紀念堂 園區介紹](https://www.cksmh.gov.tw/cp.aspx?n=5882)
- 🟢 紀念蔣中正;自由廣場改名;一九九〇年學生靜坐（介紹、第 6 題、特殊條件）：[維基百科 國立中正紀念堂](https://zh.wikipedia.org/zh-tw/%E5%9C%8B%E7%AB%8B%E4%B8%AD%E6%AD%A3%E7%B4%80%E5%BF%B5%E5%A0%82)、[國立中正紀念堂 園區介紹](https://www.cksmh.gov.tw/cp.aspx?n=5882)、[觀光署 國立中正紀念堂](https://www.taiwan.net.tw/m1.aspx?id=73&sno=0001090)
- 🟡 八十四階加五階,代表八十九歲（第 2 題）：[維基百科 國立中正紀念堂](https://zh.wikipedia.org/zh-tw/%E5%9C%8B%E7%AB%8B%E4%B8%AD%E6%AD%A3%E7%B4%80%E5%BF%B5%E5%A0%82)
- 🟡 戲劇院廡殿頂、音樂廳歇山頂和山牆（第 3 題）：[維基百科 國家戲劇院](https://zh.wikipedia.org/zh-tw/%E5%9C%8B%E5%AE%B6%E6%88%B2%E5%8A%87%E9%99%A2)、[維基百科 國家音樂廳](https://zh.wikipedia.org/zh-tw/%E5%9C%8B%E5%AE%B6%E9%9F%B3%E6%A8%82%E5%BB%B3)、[維基百科 國家兩廳院](https://zh.wikipedia.org/zh-tw/%E5%9C%8B%E5%AE%B6%E5%85%A9%E5%BB%B3%E9%99%A2)
- 🟡 荷蘭手工製管風琴,四千一百七十二根管子（第 4 題）：[維基百科 國家音樂廳](https://zh.wikipedia.org/zh-tw/%E5%9C%8B%E5%AE%B6%E9%9F%B3%E6%A8%82%E5%BB%B3)、[維基百科 國家兩廳院](https://zh.wikipedia.org/zh-tw/%E5%9C%8B%E5%AE%B6%E5%85%A9%E5%BB%B3%E9%99%A2)
- 🟢 園區有黑冠麻鷺;吃蚯蚓、受驚時不動（第 5 題）：[國立中正紀念堂 公園簡介](https://www.cksmh.gov.tw/cp.aspx?n=6166)、[維基百科 黑冠麻鷺](https://zh.wikipedia.org/zh-tw/%E9%BB%91%E5%86%A0%E9%BA%BB%E9%B7%BA)

### 艋舺龍山寺（`longshan`）

特殊條件「屋頂尋龍人」：在廟的屋頂上找到 5 條龍

- 要找的龍:身體又長又彎,有四隻腳、鬍鬚和角,身上一片一片亮亮的彩色瓷片。
- 可以放的位置:前殿屋頂的屋脊、正殿最上面的屋脊兩端、翹起來的屋角。
- 會混淆的東西:鳳(有翅膀和長尾羽)、麒麟(像鹿,有四隻蹄)、鯉魚、騎馬的人物。
- 門口的銅龍柱也有龍,但是在柱子上,不在屋頂,不算在五條裡。
- 真的屋頂上不只五條龍;查不到確實的總數,遊戲裡不要說「總共只有五條」。

來源：

- 🟢 一七三八年泉州移民合資興建,拜觀世音菩薩,也是議事的地方（介紹）：[內政部 臺灣宗教百景 艋舺龍山寺](https://taiwangods.moi.gov.tw/html/landscape/1_0011.aspx?i=15)、[內政部 臺灣宗教文化資產 艋舺龍山寺](https://taiwangods.moi.gov.tw/html/cultural/3_0011.aspx?i=13)、[教育部 數位走讀VR360 艋舺龍山寺](https://proj.moe.edu.tw/vr360nccu/cl.aspx?n=5874)、[維基百科 艋舺龍山寺](https://zh.wikipedia.org/zh-tw/%E8%89%8B%E8%88%BA%E9%BE%8D%E5%B1%B1%E5%AF%BA)
- 🟢 屋頂的龍鳳、麒麟,用剪黏和交趾陶裝飾（介紹、第 1 題、特殊條件）：[教育部 數位走讀VR360 艋舺龍山寺](https://proj.moe.edu.tw/vr360nccu/cl.aspx?n=5874)、[維基百科 艋舺龍山寺](https://zh.wikipedia.org/zh-tw/%E8%89%8B%E8%88%BA%E9%BE%8D%E5%B1%B1%E5%AF%BA)、[維基百科 剪黏](https://zh.wikipedia.org/zh-tw/%E5%89%AA%E9%BB%8F)
- 🟢 全台唯一銅鑄龍柱,先做泥胚再鑄造,柱底有海浪、鯉魚（介紹、第 2 題、特殊條件）：[內政部 臺灣宗教百景 艋舺龍山寺](https://taiwangods.moi.gov.tw/html/landscape/1_0011.aspx?i=15)、[觀光署 臺北龍山寺](https://www.taiwan.net.tw/m1.aspx?sNo=0001090&id=93)
- 🟡 廣場石板以前用來壓船艙（第 3 題）：[觀光署 臺北龍山寺](https://www.taiwan.net.tw/m1.aspx?sNo=0001090&id=93)
- 🟢 螺旋藻井三十二組斗栱,不用釘子（第 4 題）：[教育部 數位走讀VR360 艋舺龍山寺](https://proj.moe.edu.tw/vr360nccu/cl.aspx?n=5874)、[內政部 臺灣宗教百景 艋舺龍山寺](https://taiwangods.moi.gov.tw/html/landscape/1_0011.aspx?i=15)
- 🟡 艋舺是平埔族語的獨木舟（第 5 題）：[維基百科 艋舺](https://zh.wikipedia.org/zh-tw/%E8%89%8B%E8%88%BA)、[維基百科 萬華區](https://zh.wikipedia.org/zh-tw/%E8%90%AC%E8%8F%AF%E5%8D%80)
- 🟢 轎頂式鐘鼓樓,蓋在護室上方,台灣首次出現（第 6 題）：[內政部 臺灣宗教百景 艋舺龍山寺](https://taiwangods.moi.gov.tw/html/landscape/1_0011.aspx?i=15)、[維基百科 艋舺龍山寺](https://zh.wikipedia.org/zh-tw/%E8%89%8B%E8%88%BA%E9%BE%8D%E5%B1%B1%E5%AF%BA)

### 故宮博物院（`npm`）

特殊條件「翠玉白菜小偵探」：在翠玉白菜上找到躲著的兩隻昆蟲

- 兩隻昆蟲是螽斯和蝗蟲,都在菜葉的頂端。
- 綠色是菜葉,白色是菜梗,用的是玉石天然的顏色。
- 有人推測它是清朝瑾妃的嫁妝,但是沒有文獻可以證明,只能寫「有人推測」。

來源：

- 🟢 天然的綠白色;螽斯和蝗蟲在菜葉頂端（第 1 題、第 2 題、特殊條件）：[故宮 3D 文物賞析 翠玉白菜](https://theme.npm.edu.tw/3d/Content.aspx?sno=04009367&l=1&q=&cat=&p=3&fromCnt=0)、[故宮南院 翠玉白菜](https://south.npm.gov.tw/SelectionsDetailC004100.aspx?Cond=9b6a6e9b-48a6-4473-a3a8-37fbfce307a1)、[維基百科 翠玉白菜](https://zh.wikipedia.org/zh-tw/%E7%BF%A0%E7%8E%89%E7%99%BD%E8%8F%9C)
- 🟢 原藏永和宮,立在琺瑯盆中像盆景,後來改斜放（第 6 題）：[故宮南院 翠玉白菜](https://south.npm.gov.tw/SelectionsDetailC004100.aspx?Cond=9b6a6e9b-48a6-4473-a3a8-37fbfce307a1)、[維基百科 翠玉白菜](https://zh.wikipedia.org/zh-tw/%E7%BF%A0%E7%8E%89%E7%99%BD%E8%8F%9C)
- 🟡 近七十萬件,大多是皇宮舊藏;一九六五年在台北開幕;北溝庫房和 U 形山洞（介紹、第 3 題、第 4 題）：[維基百科 國立故宮博物院](https://zh.wikipedia.org/zh-tw/%E5%9C%8B%E7%AB%8B%E6%95%85%E5%AE%AE%E5%8D%9A%E7%89%A9%E9%99%A2)
- 🟡 書畫每三個月更換(原因是怕光,一般的保存原則)（第 5 題）：[維基百科 國立故宮博物院](https://zh.wikipedia.org/zh-tw/%E5%9C%8B%E7%AB%8B%E6%95%85%E5%AE%AE%E5%8D%9A%E7%89%A9%E9%99%A2)

### 士林夜市（`shilin`）

特殊條件「夜市小老闆」：照 3 位客人說的，做好大餅包小餅

- 做法:小餅先炸酥 → 放進大餅皮 → 敲碎拍鬆 → 撒客人選的口味 → 捲起來。
- 口味靠敲碎時撒的調味粉,有鹹有甜,有二十幾種。

來源：

- 🟢 從慈諴宮廟埕的攤販開始,一九一三年在對面興建公有市場;離劍潭站近的原因（介紹、第 1 題、第 2 題、第 4 題）：[中研院地圖研究 士林夜市](https://gis.rchss.sinica.edu.tw/mapclub_20260803/)、[維基百科 士林夜市](https://zh.wikipedia.org/zh-tw/%E5%A3%AB%E6%9E%97%E5%A4%9C%E5%B8%82)
- 🟢 以慈諴宮為中心;學生是主要客人（介紹、第 5 題）：[觀光署 士林夜市](https://www.taiwan.net.tw/m1.aspx?id=154&sno=0001016)、[中研院地圖研究 士林夜市](https://gis.rchss.sinica.edu.tw/mapclub_20260803/)
- 🟡 大餅包小餅的做法（第 3 題、特殊條件）：[維基百科 大餅包小餅](https://zh.wikipedia.org/zh-hant/%E5%A4%A7%E9%A4%85%E5%8C%85%E5%B0%8F%E9%A4%85)、[觀光署 士林夜市](https://www.taiwan.net.tw/m1.aspx?id=154&sno=0001016)
- 🟡 竹籤丟進垃圾桶(生活常識)（第 6 題）：[觀光署 士林夜市](https://www.taiwan.net.tw/m1.aspx?id=154&sno=0001016)

### 北投溫泉（`beitou`）

特殊條件「溫泉蛋計時員」：在旅館廚房看著鍋子的溫度計，等溫泉蛋剛剛好再撈起來（查證後改過：地熱谷因為發生過燙傷、也要保護環境，已經不能煮蛋；泉水又含有重金屬，主管單位不建議拿來煮。改成在旅館廚房用乾淨的熱水做溫泉蛋，玩法不變。）

- 地點:北投旅館的廚房,一鍋乾淨的熱水,旁邊有溫度計;不要畫成在地熱谷的池子裡煮。
- 溫度:六十八到七十度的熱水,大約煮二十到三十分鐘(遊戲裡時間加快)。
- 剛剛好的樣子:蛋白像軟軟的豆花,蛋黃半熟;太早撈蛋白還是水水的,太晚就變成一般的水煮蛋。
- 水太燙就把火關小,不到六十五度就把火開大一點。
- 煮好放進冷水一下再剝殼。每一種結果都可以吃,想再煮一次也可以。

來源：

- 🟢 大屯火山群、地下水加熱後沿裂隙湧出、水溫九十度以上（介紹）：[林業保育署 臺灣地景保育網 北投地熱谷](https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?id=kVsq7hIIvoI%253D&Sn=336)、[國立自然科學博物館 北投石](https://libknowledge.nmns.edu.tw/nmns/lib/PDF/88/141/10.htm)、[維基百科 地熱谷](https://zh.wikipedia.org/zh-tw/%E5%9C%B0%E7%86%B1%E8%B0%B7)
- 🟢 池水微綠似玉、終年蒸氣（介紹）：[維基百科 地熱谷](https://zh.wikipedia.org/zh-tw/%E5%9C%B0%E7%86%B1%E8%B0%B7)、[林業保育署 臺灣地景保育網 北投地熱谷](https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?id=kVsq7hIIvoI%253D&Sn=336)
- 🟡 北投的意思是女巫（第 1 題）：[維基百科 北投區](https://zh.wikipedia.org/zh-tw/%E5%8C%97%E6%8A%95%E5%8D%80)
- 🟢 北投石由溫泉沉澱結晶,只有台灣和日本有,有保護（第 2 題）：[國立自然科學博物館 北投石](https://libknowledge.nmns.edu.tw/nmns/lib/PDF/88/141/10.htm)、[林業保育署 臺灣地景保育網 北投地熱谷](https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?id=kVsq7hIIvoI%253D&Sn=336)、[維基百科 北投石](https://zh.wikipedia.org/zh-tw/%E5%8C%97%E6%8A%95%E7%9F%B3)
- 🟢 地熱谷因燙傷和環保不能再煮蛋;含重金屬（第 3 題、特殊條件）：[地質調查及礦業管理中心 地質新聞 地熱谷](https://twgeoref.gsmma.gov.tw/GipOpenWeb/wSite/ct?xItem=291106&ctNode=1407&mp=6)、[維基百科 地熱谷](https://zh.wikipedia.org/zh-tw/%E5%9C%B0%E7%86%B1%E8%B0%B7)
- 🟡 圖書館用木材抵抗硫磺氣,台灣首座綠建築圖書館（第 4 題）：[維基百科 臺北市立圖書館北投分館](https://zh.wikipedia.org/zh-tw/%E8%87%BA%E5%8C%97%E5%B8%82%E7%AB%8B%E5%9C%96%E6%9B%B8%E9%A4%A8%E5%8C%97%E6%8A%95%E5%88%86%E9%A4%A8)、[經濟部能源署 北投人文薈萃](https://ea01.moeaea.gov.tw/e0408/energy-smartcity/page/stronghold/show.aspx?num=5)
- 🟢 溫泉博物館以前是公共浴場;北投國小師生陳情（第 5 題）：[維基百科 北投溫泉博物館](https://zh.wikipedia.org/zh-tw/%E5%8C%97%E6%8A%95%E6%BA%AB%E6%B3%89%E5%8D%9A%E7%89%A9%E9%A4%A8)、[經濟部能源署 北投人文薈萃](https://ea01.moeaea.gov.tw/e0408/energy-smartcity/page/stronghold/show.aspx?num=5)
- 🟢 青磺酸性強、有腐蝕性、不宜久泡（第 6 題）：[國科會 科技大觀園 北投地熱能](https://scitechvista.nat.gov.tw/Article/C000008/detail?ID=5a10d747-25d1-4ec1-8f54-f96bc4261c80)、[維基百科 地熱谷](https://zh.wikipedia.org/zh-tw/%E5%9C%B0%E7%86%B1%E8%B0%B7)
- 🟡 溫泉蛋的溫度、時間和樣子（特殊條件）：[維基百科 溫泉蛋](https://zh.wikipedia.org/zh-tw/%E6%BA%AB%E6%B3%89%E8%9B%8B)

### 台北市立動物園（`zoo`）

特殊條件「動物搬家隊」：把 6 種動物送到適合牠們的展示區

- 單峰駱駝 → 沙漠動物區:老家又乾又熱,有很多沙子。
- 長頸鹿 → 非洲動物區:老家是有樹的大草原,吃高高的樹葉。
- 紅毛猩猩 → 熱帶雨林區:老家是東南亞的雨林,喜歡在樹上活動。
- 國王企鵝 → 企鵝館:需要涼涼的房間和可以游泳的水池。
- 無尾熊 → 無尾熊館:來自澳洲,要吃尤加利葉。
- 台灣黑熊 → 臺灣動物區:老家在台灣的山上,胸前有白色的 V 字。
- 送錯時就說明那隻動物需要什麼,再試一次;搬家時不要畫關在小籠子裡。動物會更換,開工時可以再對一次動物園官網。

來源：

- 🟢 分區和地理生態展示法,有大貓熊、企鵝、長頸鹿、穿山甲（介紹、特殊條件）：[維基百科 臺北市立動物園](https://zh.wikipedia.org/zh-tw/%E8%87%BA%E5%8C%97%E5%B8%82%E7%AB%8B%E5%8B%95%E7%89%A9%E5%9C%92)、[觀光署 臺北市立動物園](https://www.taiwan.net.tw/m1.aspx?sNo=0001090&id=230)
- 🟡 圓山不能擴建,一九八六年遷到木柵;林旺和車隊（第 1 題）：[維基百科 臺北市立動物園](https://zh.wikipedia.org/zh-tw/%E8%87%BA%E5%8C%97%E5%B8%82%E7%AB%8B%E5%8B%95%E7%89%A9%E5%9C%92)、[觀光署 臺北市立動物園](https://www.taiwan.net.tw/m1.aspx?sNo=0001090&id=230)
- 🟢 無尾熊能分解尤加利葉的毒、很少喝水（第 2 題、特殊條件）：[臺大 CASE 報科學 無尾熊](https://case.ntu.edu.tw/blog/?p=32806)、[維基百科 無尾熊](https://zh.wikipedia.org/zh-tw/%E7%84%A1%E5%B0%BE%E7%86%8A)
- 🟡 黑腳企鵝住在南部非洲海岸,叫聲像驢（第 3 題）：[維基百科 黑腳企鵝](https://zh.wikipedia.org/zh-tw/%E9%BB%91%E8%85%B3%E4%BC%81%E9%B5%9D)
- 🟢 穿山甲無齒、長舌、胃裡有石頭、捲成球（第 4 題）：[新北市政府 遇到穿山甲三不原則](https://www.ntpc.gov.tw/ch/home.jsp?id=28&dataserno=202302160044)、[維基百科 穿山甲](https://zh.wikipedia.org/zh-tw/%E7%A9%BF%E5%B1%B1%E7%94%B2)
- 🟡 大貓熊的拇指、一半以上時間吃竹子（第 5 題）：[維基百科 大貓熊](https://zh.wikipedia.org/zh-tw/%E5%A4%A7%E8%B2%93%E7%86%8A)
- 🟡 長頸鹿七塊頸椎,每一塊很長;舌頭四十五公分（第 6 題）：[維基百科 長頸鹿](https://zh.wikipedia.org/zh-tw/%E9%95%B7%E9%A0%B8%E9%B9%BF)
- 🟡 各種動物在哪一區(台灣黑熊的展區依「台灣原生動物」推定)（特殊條件）：[維基百科 臺北市立動物園](https://zh.wikipedia.org/zh-tw/%E8%87%BA%E5%8C%97%E5%B8%82%E7%AB%8B%E5%8B%95%E7%89%A9%E5%9C%92)、[臺灣師大學生網頁 動物園介紹](https://web.ntnu.edu.tw/~499002267/01065.html)、[維基百科 臺灣黑熊](https://zh.wikipedia.org/zh-tw/%E8%87%BA%E7%81%A3%E9%BB%91%E7%86%8A)

### 貓空（`maokong`）

特殊條件「纜車賞茶人」：坐纜車上山，數出沿路有幾塊茶園

- 路線:動物園站 → 動物園南站 → 指南宮站 → 貓空站,路線像一個 L,大約二十五分鐘。
- 茶園的樣子:山坡上一排一排、整整齊齊的矮樹叢,高度到人的膝蓋或腰,綠綠的,像梳子梳過。
- 會混淆的東西:樹林、竹林、菜園、屋頂,都不算茶園。
- 前半段多半是樹林和台北市的風景,越靠近貓空站,茶園越多。
- 真的沿路有幾塊茶園沒有公開的數字,由遊戲自己決定張數(建議五到八塊);數錯可以重新坐一次。

來源：

- 🟢 溪床壺穴和地名由來(最常見的說法;另有「果子狸出沒的山谷」一說)（介紹、第 1 題）：[林業保育署 臺灣地景保育網 貓空壺穴](https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?id=kVsq7hIIvoI%253D&Sn=90)、[觀光署 貓空纜車](https://www.taiwan.net.tw/m1.aspx?sNo=0001090&id=A12-00078)、[維基百科 貓空](https://zh.wikipedia.org/zh-tw/%E8%B2%93%E7%A9%BA)
- 🟢 山坡茶園、茶館,纜車從動物園站上山（介紹、特殊條件）：[農業易遊網 三貓一日慢旅](https://ezgo.ardswc.gov.tw/zh-tw/column/5075/)、[維基百科 貓空](https://zh.wikipedia.org/zh-tw/%E8%B2%93%E7%A9%BA)、[維基百科 貓空纜車](https://zh.wikipedia.org/zh-tw/%E8%B2%93%E7%A9%BA%E7%BA%9C%E8%BB%8A)
- 🟡 鐵觀音是半發酵的烏龍茶;在台灣是一種製法（第 2 題）：[維基百科 鐵觀音](https://zh.wikipedia.org/zh-tw/%E9%90%B5%E8%A7%80%E9%9F%B3)
- 🟡 包種茶因為用紙包起來得名（第 3 題）：[維基百科 包種茶](https://zh.wikipedia.org/zh-tw/%E5%8C%85%E7%A8%AE%E8%8C%B6)
- 🟢 貓纜之眼是玻璃地板,限坐的人比較少（第 4 題）：[農業易遊網 三貓一日慢旅](https://ezgo.ardswc.gov.tw/zh-tw/column/5075/)、[維基百科 貓空纜車](https://zh.wikipedia.org/zh-tw/%E8%B2%93%E7%A9%BA%E7%BA%9C%E8%BB%8A)
- 🟡 茶區的古道是為了運茶葉而建（第 5 題）：[維基百科 貓空](https://zh.wikipedia.org/zh-tw/%E8%B2%93%E7%A9%BA)
- 🟢 茶樹靠修剪維持一公尺左右,不修剪可以長很高;茶園裡是及膝的矮樹（第 6 題、特殊條件）：[維基百科 茶樹](https://zh.wikipedia.org/zh-tw/%E8%8C%B6%E6%A8%B9)、[政治大學 貓空封茶體驗](https://oic.nccu.edu.tw/Post/13870)

### 大稻埕（`dadaocheng`）

特殊條件「年貨採買王」：照家人的清單，在老街找齊 6 樣年貨

- 六樣年貨(都是迪化街年貨大街真的在賣的):香菇(乾的,咖啡色,傘面有裂紋)、烏魚子(橘黃色,兩片連在一起的扁長塊,是烏魚的卵用鹽醃過再曬乾)、瓜子(小小扁扁的)、蜜餞(醃甜的水果)、糖果、春聯(紅紙寫字)。
- 可以混在旁邊讓玩家分辨的東西(老街也有,但不是清單上的):茶葉、布料、中藥材、蝦米、木耳、干貝。
- 店家分類:南北貨店找香菇、烏魚子;零食攤找瓜子、蜜餞、糖果;年節攤找春聯。
- 年貨大街在農曆春節前大約半個月舉辦;平常日子老街的南北貨店也都有開,所以任何一天都可以做。

來源：

- 🟢 地名來自曬稻穀的空地,平常當農產品交易場所（介紹、第 1 題）：[維基百科 大稻埕](https://zh.wikipedia.org/zh-tw/%E5%A4%A7%E7%A8%BB%E5%9F%95)、[淡蘭國家綠道 大稻埕](https://danlantrail.necoast-nsa.gov.tw/Towns-Content.aspx?a=3427&l=1&cat=3408&listid=3256&fromCnt=0)
- 🟢 迪化街是南北貨、茶葉、中藥、布匹的集散地;過年前有年貨大街（介紹、特殊條件）：[觀光署 迪化街](https://www.taiwan.net.tw/m1.aspx?sNo=0001016&id=R108)、[維基百科 迪化街](https://zh.wikipedia.org/zh-tw/%E8%BF%AA%E5%8C%96%E8%A1%97)、[社會創新平台 年貨大街散步](https://si.taiwan.gov.tw/Home/CitizensSay/View/2562)
- 🟢 店屋門面窄、屋身長,兼顧做生意和居住;樓井吊貨（第 2 題）：[觀光署 迪化街](https://www.taiwan.net.tw/m1.aspx?sNo=0001016&id=R108)、[維基百科 迪化街](https://zh.wikipedia.org/zh-tw/%E8%BF%AA%E5%8C%96%E8%A1%97)、[維基百科 大稻埕](https://zh.wikipedia.org/zh-tw/%E5%A4%A7%E7%A8%BB%E5%9F%95)
- 🟢 洋行把台灣茶賣到紐約,帶動大稻埕繁榮（第 3 題）：[維基百科 大稻埕](https://zh.wikipedia.org/zh-tw/%E5%A4%A7%E7%A8%BB%E5%9F%95)、[永樂國小 大稻埕商業](https://dadaochen.ylps.tp.edu.tw/content.php?titlename=commerce)
- 🟢 淡水河的河港,後來淤淺;碼頭現在是看夕陽的地方（第 4 題）：[維基百科 大稻埕](https://zh.wikipedia.org/zh-tw/%E5%A4%A7%E7%A8%BB%E5%9F%95)、[淡蘭國家綠道 大稻埕](https://danlantrail.necoast-nsa.gov.tw/Towns-Content.aspx?a=3427&l=1&cat=3408&listid=3256&fromCnt=0)
- 🟡 南北貨的意思,名稱和「郊」有關是其中一種說法（第 5 題）：[維基百科 南北貨](https://zh.wikipedia.org/zh-tw/%E5%8D%97%E5%8C%97%E8%B2%A8)、[維基百科 迪化街](https://zh.wikipedia.org/zh-tw/%E8%BF%AA%E5%8C%96%E8%A1%97)
- 🟢 霞海城隍廟的雞母穴傳說、廟小不擴建、月下老人（第 6 題）：[永樂國小 霞海城隍廟](https://dadaochen.ylps.tp.edu.tw/content.php?titlename=temple&output_menu=true)、[維基百科 台北霞海城隍廟](https://zh.wikipedia.org/zh-tw/%E5%8F%B0%E5%8C%97%E9%9C%9E%E6%B5%B7%E5%9F%8E%E9%9A%8D%E5%BB%9F)
- 🟢 年貨有瓜子、烏魚子、蜜餞、春聯、香菇、糖果（特殊條件）：[維基百科 迪化街](https://zh.wikipedia.org/zh-tw/%E8%BF%AA%E5%8C%96%E8%A1%97)、[社會創新平台 年貨大街散步](https://si.taiwan.gov.tw/Home/CitizensSay/View/2562)

### 陽明山擎天崗（`yangming`）

特殊條件「火山觀察員」：在草原和山谷找到 3 個證據，說明陽明山是火山

- 證據一(山谷):噴氣孔。小油坑的山壁有裂縫,一年到頭冒白煙,發出嘶嘶的聲音。說明:地底還有熱,把地下水加熱變成蒸氣噴出來。
- 證據二(山谷):硫磺結晶。噴氣孔旁邊鮮黃色的小結晶,是熱氣帶出來的硫磺結成的。
- 證據三(草原):平坦的熔岩平台。擎天崗的草原是竹篙山的岩漿往北流,冷掉以後變成的平台,所以這麼平。
- 備用證據:灰色的安山岩(岩漿冷掉變成的石頭)、溫泉(地底的熱把水加熱)。
- 不是證據、可以混在旁邊的東西:水牛、類地毯草、芒草、遊客步道。
- 注意:小油坑和擎天崗是兩個地方,坐遊園公車可以到。噴氣孔很燙,只能站在步道上看,不能碰;水牛也要遠遠地看。

來源：

- 🟢 擎天崗是竹篙山熔岩流形成的平台;牛長期吃草形成草原（介紹、第 1 題、特殊條件）：[氣象署 擎天崗](https://etour.cwa.gov.tw/scenery_inpage.php?stn_id=20&scn_id=75)、[維基百科 擎天崗](https://zh.wikipedia.org/zh-tw/%E6%93%8E%E5%A4%A9%E5%B4%97)
- 🟢 大屯火山群是活火山,用 S 波找到岩漿庫（介紹、第 2 題、特殊條件）：[中央研究院 大屯火山群](https://research.sinica.edu.tw/lin-cheng-horng-tatun-volcano-seismic-wave/)、[維基百科 大屯火山群](https://zh.wikipedia.org/zh-tw/%E5%A4%A7%E5%B1%AF%E7%81%AB%E5%B1%B1%E7%BE%A4)
- 🟢 小油坑的噴氣孔和鮮黃色硫磺結晶（介紹、第 3 題、特殊條件）：[臺灣地景保育網 小油坑](https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?id=kVsq7hIIvoI%253D&Sn=335)、[維基百科 小油坑](https://zh.wikipedia.org/zh-tw/%E5%B0%8F%E6%B2%B9%E5%9D%91)
- 🟢 魚路古道是挑魚到士林、大稻埕的路（第 4 題）：[維基百科 魚路古道](https://zh.wikipedia.org/zh-tw/%E9%AD%9A%E8%B7%AF%E5%8F%A4%E9%81%93)、[桃園觀光導覽網 魚路古道](https://travel.tycg.gov.tw/zh-tw/travel/tour/262)
- 🟡 水牛已經野化,防衛心強,靠近可能攻擊(維基寫成農民寄養的牛,以氣象署引用國家公園的說法為準)（第 5 題）：[氣象署 擎天崗](https://etour.cwa.gov.tw/scenery_inpage.php?stn_id=20&scn_id=75)
- 🟢 大屯火山群多是安山岩;安山岩是火山岩,三峽祖師廟的石柱也用它（第 6 題、特殊條件）：[維基百科 大屯火山群](https://zh.wikipedia.org/zh-tw/%E5%A4%A7%E5%B1%AF%E7%81%AB%E5%B1%B1%E7%BE%A4)、[維基百科 安山岩](https://zh.wikipedia.org/zh-tw/%E5%AE%89%E5%B1%B1%E5%B2%A9)、[內政部 臺灣宗教百景 三峽祖師廟](https://taiwangods.moi.gov.tw/html/landscape/1_0011.aspx?i=17)

### 九份老街（`jiufen`）

特殊條件「紅燈籠點燈人」：從石階最下面走到最上面，把紅燈籠一盞一盞點亮

- 路線就是豎崎路:三百多階的石階,從山下往上走,遊戲可以縮短成一段一段。
- 從下到上的三個路口:汽車路(最下面)→ 輕便路(路口有昇平戲院,還能看到五番坑的指標)→ 基山街(最熱鬧的小吃街,有觀景台可以看海)→ 石階最上面。每到一段就點亮那一段的紅燈籠。
- 真實的樣子:石頭砌的陡石階,兩旁是茶樓和掛成一排的紅燈籠,房子順著山坡一層一層往上。
- 注意:雨天石階很滑,慢慢走、靠邊走。燈籠是店家的,遊戲裡用「開燈」的方式點亮,不要用火。

來源：

- 🟢 山城、石階、紅燈籠、看海（介紹、特殊條件）：[新北市協拍中心 九份老街](https://www.filmassist.ntpc.gov.tw/scene/70)、[維基百科 九份老街](https://zh.wikipedia.org/zh-tw/%E4%B9%9D%E4%BB%BD%E8%80%81%E8%A1%97)、[維基百科 九份](https://zh.wikipedia.org/zh-tw/%E4%B9%9D%E4%BB%BD)
- 🟢 因為金礦興盛,一九七一年停止開採,電影讓它再出名（介紹）：[維基百科 九份](https://zh.wikipedia.org/zh-tw/%E4%B9%9D%E4%BB%BD)、[淡蘭國家綠道 九份](https://danlantrail.necoast-nsa.gov.tw/Towns-Content.aspx?a=3259&l=1&cat=2862&listid=3256&fromCnt=0)
- 🟢 九份地名:九十個腦灶說、九戶說（第 1 題）：[維基百科 九份](https://zh.wikipedia.org/zh-tw/%E4%B9%9D%E4%BB%BD)、[淡蘭國家綠道 九份](https://danlantrail.necoast-nsa.gov.tw/Towns-Content.aspx?a=3259&l=1&cat=2862&listid=3256&fromCnt=0)、[土城國中 九份名稱由來](https://www.tcjh.ntpc.edu.tw/p/406-1000-4897,r132.php)
- 🟡 豎崎路是陡坡的意思,三百多階（第 2 題、特殊條件）：[維基百科 九份](https://zh.wikipedia.org/zh-tw/%E4%B9%9D%E4%BB%BD)、[維基百科 九份老街](https://zh.wikipedia.org/zh-tw/%E4%B9%9D%E4%BB%BD%E8%80%81%E8%A1%97)
- 🟡 輕便路以前跑台車,通到五番坑（第 3 題）：[維基百科 九份](https://zh.wikipedia.org/zh-tw/%E4%B9%9D%E4%BB%BD)
- 🟡 「番」是號,九份有十個坑;坑口吹涼風、有青蛙（第 4 題、第 6 題）：[新北市立黃金博物館 九份坑道傳說](https://www.gep.ntpc.gov.tw/xmdoc/cont?xsmsid=0K259558079306285510&sid=0K261586226755949741)
- 🟡 從基隆河的砂金往上游找到金礦（第 5 題）：[維基百科 九份](https://zh.wikipedia.org/zh-tw/%E4%B9%9D%E4%BB%BD)、[維基百科 金瓜石](https://zh.wikipedia.org/zh-tw/%E9%87%91%E7%93%9C%E7%9F%B3)

### 平溪天燈（`pingxi`）

特殊條件「許願天燈師」：設計一盞天燈，選一個願望放上天

- 天燈的構造:竹條圍成圓圈當框架(平溪用當地的桂竹),外面貼四片或五片宣紙,燈的上面大、下面小,底下有鐵絲,用來掛浸過油的紙。
- 製作步驟:選紙的顏色 → 在四面寫字或畫圖 → 檢查有沒有破洞 → 綁上燃料 → 大人點火,把上面四個角拉平 → 等熱氣裝滿,燈變得鼓鼓的 → 放手。
- 可以選的願望:平安健康、學業進步、好朋友、全家一起出去玩;傳統的字有「五穀豐收」。
- 真實的規定(可以用旁白說一次):只有平溪的規定區域可以放,晚上十點到早上六點不能放,旁邊不能有容易著火的東西,未滿十四歲要有大人陪。遊戲裡點火的動作請交給大人角色。
- 天燈不能掛鞭炮或煙火。放完的天燈會掉下來,當地有人回收;結尾可以加一句「把天燈撿回來」。

來源：

- 🟢 天燈報平安的由來(流傳的說法);燈上寫願望（介紹）：[內政部 臺灣宗教百景 平溪天燈節](https://taiwangods.moi.gov.tw/html/landscape/1_0011.aspx?i=6)、[平溪區公所 天燈故鄉](https://www.pingxi.ntpc.gov.tw/home.jsp?id=69aaea7a71818a80)、[維基百科 平溪天燈節](https://zh.wikipedia.org/zh-tw/%E5%B9%B3%E6%BA%AA%E5%A4%A9%E7%87%88%E7%AF%80)
- 🟢 熱空氣比冷空氣輕,和熱氣球一樣;構造和施放步驟（第 1 題、第 4 題、特殊條件）：[維基百科 天燈](https://zh.wikipedia.org/zh-tw/%E5%A4%A9%E7%87%88)、[內政部 臺灣宗教百景 平溪天燈節](https://taiwangods.moi.gov.tw/html/landscape/1_0011.aspx?i=6)、[淡江大學 淡水維基館 平溪老街](https://tamsui.dils.tku.edu.tw/index.php?title=%E5%B9%B3%E6%BA%AA%E8%80%81%E8%A1%97)
- 🟢 孔明燈的兩種由來（第 2 題）：[平溪區公所 天燈故鄉](https://www.pingxi.ntpc.gov.tw/home.jsp?id=69aaea7a71818a80)、[內政部 臺灣宗教百景 平溪天燈節](https://taiwangods.moi.gov.tw/html/landscape/1_0011.aspx?i=6)
- 🟢 平溪線為了運煤興建,後來靠居民爭取保留（第 3 題）：[維基百科 平溪線](https://zh.wikipedia.org/zh-tw/%E5%B9%B3%E6%BA%AA%E7%B7%9A)、[淡江大學 淡水維基館 平溪老街](https://tamsui.dils.tku.edu.tw/index.php?title=%E5%B9%B3%E6%BA%AA%E8%80%81%E8%A1%97)
- 🟡 十分瀑布的水氣和彩虹,又叫彩虹淵（第 5 題）：[維基百科 十分瀑布](https://zh.wikipedia.org/zh-tw/%E5%8D%81%E5%88%86%E7%80%91%E5%B8%83)
- 🟢 只能在規定區域施放、晚上十點後禁止、未滿十四歲要大人陪;天燈有人回收（第 6 題、特殊條件）：[新北市 天燈施放管理辦法](https://web.law.ntpc.gov.tw/Scripts/FLAWDAT0202.aspx?fcode=C0260006)、[內政部 臺灣宗教百景 平溪天燈節](https://taiwangods.moi.gov.tw/html/landscape/1_0011.aspx?i=6)

### 野柳地質公園（`yehliu`）

特殊條件「奇岩想像家」：完成招牌玩法「奇岩想像」

- 招牌玩法已經做好(tripspot.js 的 sigRocks),四種石頭和名字都查證過,是對的。
- 女王頭:香菇石(蕈狀岩)的一種,上面硬、下面軟,脖子越磨越細;一九六二年前後頭頂裂掉一塊,才變成像女王的樣子。
- 燭台石:中間的「燭火」是硬的圓球(結核),外面有一圈海水磨出來的溝,整體上細下粗。
- 薑石:表面有很多縱橫的裂縫,又粗又皺,像老薑。
- 豆腐岩:兩組裂縫把岩石切成一塊一塊。
- 每塊石頭像什麼沒有標準答案;結尾提醒不能摸、不能爬。

來源：

- 🟢 香菇石上硬下軟,海浪和風磨出細脖子（介紹、特殊條件）：[維基百科 女王頭](https://zh.wikipedia.org/zh-tw/%E5%A5%B3%E7%8E%8B%E9%A0%AD)、[淡江大學 淡水維基館 野柳](https://tamsui.dils.tku.edu.tw/index.php?title=%E9%87%8E%E6%9F%B3%E5%9C%B0%E8%B3%AA%E5%85%AC%E5%9C%92)、[世新大學 小世界 女王頭](https://shuj.shu.edu.tw/blog/2023/04/30/%E5%A4%A7%E8%87%AA%E7%84%B6%E9%AC%BC%E6%96%A7%E7%A5%9E%E5%B7%A5-%E5%A5%B3%E7%8E%8B%E9%A0%AD%E6%96%B7%E9%A0%B8%E5%8D%B1%E6%A9%9F/)
- 🟢 燭台石的圓球是硬的結核,海水繞著磨出溝（第 1 題、特殊條件）：[觀光署 野柳地質公園](https://www.taiwan.net.tw/m1.aspx?sNo=0001091&id=2890)、[臺灣地景保育網 地景保育通訊](https://landscape.forest.gov.tw/Front/LandscapeNews/communication/Periodicals.aspx?id=7KShBTi6PLM%253D&Cn=53&Sn=427)、[臺灣地景保育網 野柳](https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?id=kVsq7hIIvoI%253D&Sn=114)
- 🟡 豆腐岩來自兩組垂直的裂縫;薑石的樣子（第 2 題、特殊條件）：[臺灣地景保育網 地景保育通訊](https://landscape.forest.gov.tw/Front/LandscapeNews/communication/Periodicals.aspx?id=7KShBTi6PLM%253D&Cn=53&Sn=427)
- 🟢 岩層有海膽化石,兩千多萬年前在海底沉積,後來抬升（第 3 題）：[臺灣地景保育網 野柳](https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?id=kVsq7hIIvoI%253D&Sn=114)、[維基百科 女王頭](https://zh.wikipedia.org/zh-tw/%E5%A5%B3%E7%8E%8B%E9%A0%AD)、[世新大學 小世界 女王頭](https://shuj.shu.edu.tw/blog/2023/04/30/%E5%A4%A7%E8%87%AA%E7%84%B6%E9%AC%BC%E6%96%A7%E7%A5%9E%E5%B7%A5-%E5%A5%B3%E7%8E%8B%E9%A0%AD%E6%96%B7%E9%A0%B8%E5%8D%B1%E6%A9%9F/)
- 🟡 地名來自西班牙文「魔鬼」的說法（第 4 題）：[維基百科 野柳風景特定區](https://zh.wikipedia.org/zh-tw/%E9%87%8E%E6%9F%B3%E9%A2%A8%E6%99%AF%E7%89%B9%E5%AE%9A%E5%8D%80)
- 🟢 像海龜的岬角,又叫野柳龜（第 5 題）：[觀光署 野柳地質公園](https://www.taiwan.net.tw/m1.aspx?sNo=0001091&id=2890)、[淡江大學 淡水維基館 野柳](https://tamsui.dils.tku.edu.tw/index.php?title=%E9%87%8E%E6%9F%B3%E5%9C%B0%E8%B3%AA%E5%85%AC%E5%9C%92)
- 🟢 女王頭脖子變細,觸摸會加快;園區禁止觸摸（第 6 題）：[世新大學 小世界 女王頭](https://shuj.shu.edu.tw/blog/2023/04/30/%E5%A4%A7%E8%87%AA%E7%84%B6%E9%AC%BC%E6%96%A7%E7%A5%9E%E5%B7%A5-%E5%A5%B3%E7%8E%8B%E9%A0%AD%E6%96%B7%E9%A0%B8%E5%8D%B1%E6%A9%9F/)、[觀光署 野柳地質公園](https://www.taiwan.net.tw/m1.aspx?sNo=0001091&id=2890)、[淡江大學 淡水維基館 野柳](https://tamsui.dils.tku.edu.tw/index.php?title=%E9%87%8E%E6%9F%B3%E5%9C%B0%E8%B3%AA%E5%85%AC%E5%9C%92)

### 烏來瀑布（`wulai`）

特殊條件「台車小司機」：開台車到瀑布，路上找到 3 個風景（查證後改過：真的烏來台車只有「烏來」和「瀑布」兩站,全長大約一點五公里,中間沒有可以停的車站,所以「停 3 站」改成在車上看風景。）

- 路線:烏來台車站(溫泉路口,在覽勝大橋旁邊)→ 沿著山壁和溪谷往上 → 瀑布站,全長大約一點五公里。
- 風景一:南勢溪的峽谷,溪水在下面,兩邊是陡陡的山壁。
- 風景二:烏來瀑布,大約八十公尺高,白白長長的一條。
- 風景三:瀑布站前面的掉頭隧道(一九八七年挖好),台車進去繞一圈就能掉頭。
- 車子的樣子:小小的、有棚子的開放式車廂,在很窄的鐵軌上跑;以前靠人推,一九七四年改成有引擎的車。
- 安全:手和頭不能伸出車外。遇到颱風或大雨會停駛,遊戲不用做。

來源：

- 🟢 瀑布大約八十公尺高;台車通到瀑布（介紹、第 4 題、特殊條件）：[觀光署 烏來](https://www.taiwan.net.tw/m1.aspx?sNo=0001091&id=8561)、[維基百科 烏來瀑布](https://zh.wikipedia.org/zh-tw/%E7%83%8F%E4%BE%86%E7%80%91%E5%B8%83)、[台灣山林悠遊網 烏來台車](https://recreation.forest.gov.tw/Forestry/FR?typ_id=0200041)
- 🟢 烏來是泰雅族語,和溫泉有關;獵人發現熱水的傳說（介紹）：[觀光署 烏來](https://www.taiwan.net.tw/m1.aspx?sNo=0001091&id=8561)、[烏來泰雅民族博物館 環境與生態](https://www.atayal.ntpc.gov.tw/information.php?p_id=31)、[維基百科 烏來區](https://zh.wikipedia.org/zh-tw/%E7%83%8F%E4%BE%86%E5%8D%80)
- 🟢 台車原本運木材,靠人推;只有兩站,約一點五公里（第 1 題、特殊條件）：[台灣山林悠遊網 烏來台車](https://recreation.forest.gov.tw/Forestry/FR?typ_id=0200041)、[維基百科 烏來台車](https://zh.wikipedia.org/zh-tw/%E7%83%8F%E4%BE%86%E5%8F%B0%E8%BB%8A)、[觀光署 烏來](https://www.taiwan.net.tw/m1.aspx?sNo=0001091&id=8561)
- 🟢 一九八七年開掉頭隧道,取代轉盤（第 2 題、特殊條件）：[台灣山林悠遊網 烏來台車](https://recreation.forest.gov.tw/Forestry/FR?typ_id=0200041)、[維基百科 烏來台車](https://zh.wikipedia.org/zh-tw/%E7%83%8F%E4%BE%86%E5%8F%B0%E8%BB%8A)
- 🟢 溫泉是碳酸泉,清澈透明（第 3 題）：[觀光署 烏來](https://www.taiwan.net.tw/m1.aspx?sNo=0001091&id=8561)、[維基百科 烏來溫泉](https://zh.wikipedia.org/zh-tw/%E7%83%8F%E4%BE%86%E6%BA%AB%E6%B3%89)
- 🟡 溪水下切力量強,形成河谷、斷崖、瀑布（第 4 題）：[烏來泰雅民族博物館 環境與生態](https://www.atayal.ntpc.gov.tw/information.php?p_id=31)
- 🟡 烏來杜鵑的原生地被翡翠水庫淹沒（第 5 題）：[維基百科 烏來杜鵑](https://zh.wikipedia.org/zh-tw/%E7%83%8F%E4%BE%86%E6%9D%9C%E9%B5%91)
- 🟢 泰雅族用苧麻織布,女子擅長織布（第 6 題）：[維基百科 泰雅族](https://zh.wikipedia.org/zh-tw/%E6%B3%B0%E9%9B%85%E6%97%8F)、[烏來泰雅民族博物館 環境與生態](https://www.atayal.ntpc.gov.tw/information.php?p_id=31)

### 碧潭（`bitan`）

特殊條件「天鵝船船長」：踩天鵝船穿過吊橋下面，再繞回岸邊

- 繞一圈的路線:東岸碼頭出發 → 往吊橋開 → 從橋下穿過 → 看西岸的小赤壁石壁和「碧潭」兩個大字 → 繞回東岸碼頭。
- 吊橋的樣子:兩座橋塔在兩岸,水裡沒有橋墩,船可以從橋下直接穿過去。
- 路上的風景:長長的吊橋、又高又陡的石壁、山頂的碧亭。
- 安全:上船先穿救生衣,離岸邊的石壁遠一點。

來源：

- 🟢 碧潭是新店溪變寬變緩的河段,不是湖;有吊橋和遊船（介紹、特殊條件）：[維基百科 碧潭](https://zh.wikipedia.org/zh-tw/%E7%A2%A7%E6%BD%AD)、[水利署第十河川分署 碧潭](https://www.wra.gov.tw/wra10/cp.aspx?n=26903)、[新店區公所 碧潭](https://www.xindian.ntpc.gov.tw/home.jsp?id=2b519b334822681d&act=be4f48068b2b0031&dataserno=bced6183b4d67af535c871cd71f636ef)、[維基百科 新店溪](https://zh.wikipedia.org/zh-tw/%E6%96%B0%E5%BA%97%E6%BA%AA)
- 🟢 小赤壁的名字和石壁上大石頭的名字（第 1 題、特殊條件）：[新店區公所 碧潭](https://www.xindian.ntpc.gov.tw/home.jsp?id=2b519b334822681d&act=be4f48068b2b0031&dataserno=bced6183b4d67af535c871cd71f636ef)、[淡江大學 淡水維基館 碧潭](https://tamsui.dils.tku.edu.tw/index.php?title=%E7%A2%A7%E6%BD%AD%E9%A2%A8%E6%99%AF%E5%8D%80)、[水利署第十河川分署 碧潭](https://www.wra.gov.tw/wra10/cp.aspx?n=26903)
- 🟢 以前靠渡船過河;新店渡現在還用人力划槳（第 2 題）：[水利署第十河川分署 碧潭](https://www.wra.gov.tw/wra10/cp.aspx?n=26903)、[維基百科 新店渡](https://zh.wikipedia.org/zh-tw/%E6%96%B0%E5%BA%97%E6%B8%A1)、[移民署 碧潭](https://nit.immigration.gov.tw/Multicultural/Detail/44018271-2d8b-4a35-9a0b-665e4eaf32b3)
- 🟢 吊橋用鋼索吊住橋面（第 3 題、特殊條件）：[維基百科 碧潭吊橋](https://zh.wikipedia.org/zh-tw/%E7%A2%A7%E6%BD%AD%E5%90%8A%E6%A9%8B)、[水利署第十河川分署 碧潭](https://www.wra.gov.tw/wra10/cp.aspx?n=26903)
- 🟢 瑠公圳引新店溪的水灌溉台北的農田（第 4 題）：[維基百科 瑠公圳](https://zh.wikipedia.org/zh-tw/%E7%91%A0%E5%85%AC%E5%9C%B3)、[水利署第十河川分署 碧潭](https://www.wra.gov.tw/wra10/cp.aspx?n=26903)
- 🟡 竹蛇籠裝石頭擋水（第 5 題）：[水利署第十河川分署 碧潭](https://www.wra.gov.tw/wra10/cp.aspx?n=26903)
- 🟡 新店溪的曲流切割岸邊;瀨和潭的意思（第 6 題）：[維基百科 新店溪](https://zh.wikipedia.org/zh-tw/%E6%96%B0%E5%BA%97%E6%BA%AA)

### 鶯歌陶瓷老街（`yingge`）

特殊條件「小小陶藝家」：拉坯、上釉、燒窯，做一個自己的陶杯

- 真實的順序:揉土 → 拉坯(邊轉邊用手把土往外、往上拉)→ 慢慢陰乾 → 第一次燒(素燒,變硬又會吸水,比較好上釉)→ 上釉(杯底不要上釉,不然會黏在窯裡)→ 第二次燒(釉熔成一層玻璃)→ 等窯涼了再開。
- 遊戲可以簡化成拉坯、上釉、燒窯三步,中間用一句話帶過「陰乾」和「第一次燒」,不要讓玩家以為剛拉好的濕杯子可以直接燒。
- 釉燒好以後顏色會變,燒之前看起來常常是粉粉的、不亮。
- 窯很燙,開窯和拿杯子的動作請交給大人角色。

來源：

- 🟢 兩百多年前開始做陶,有黏土和煤礦;老街賣陶器（介紹）：[觀光署 鶯歌陶瓷老街](https://www.taiwan.net.tw/m1.aspx?sNo=0001091&id=C100_82)、[鶯歌區公所](https://www.yingge.ntpc.gov.tw/home.jsp?id=6fed0da13b535525)、[維基百科 鶯歌區](https://zh.wikipedia.org/zh-tw/%E9%B6%AF%E6%AD%8C%E5%8D%80)、[維基百科 鶯歌陶瓷老街](https://zh.wikipedia.org/zh-tw/%E9%B6%AF%E6%AD%8C%E9%99%B6%E7%93%B7%E8%80%81%E8%A1%97)
- 🟢 老街留下燒煤時代的方形煙囪（介紹、第 2 題）：[觀光署 鶯歌陶瓷老街](https://www.taiwan.net.tw/m1.aspx?sNo=0001091&id=C100_82)、[鶯歌陶瓷博物館 數位典藏 煙囪](https://digital.ceramics.ntpc.gov.tw/zh-tw/Collection/2_33.htm?24=)
- 🟢 改用瓦斯燒窯以後,黑煙不見了（第 2 題）：[觀光署 鶯歌陶瓷老街](https://www.taiwan.net.tw/m1.aspx?sNo=0001091&id=C100_82)、[維基百科 新北市立鶯歌陶瓷博物館](https://zh.wikipedia.org/zh-tw/%E6%96%B0%E5%8C%97%E5%B8%82%E7%AB%8B%E9%B6%AF%E6%AD%8C%E9%99%B6%E7%93%B7%E5%8D%9A%E7%89%A9%E9%A4%A8)
- 🟢 鶯歌石像鳥的地名由來和傳說（第 3 題）：[觀光署 鶯歌陶瓷老街](https://www.taiwan.net.tw/m1.aspx?sNo=0001091&id=C100_82)、[維基百科 鶯歌石_(新北市)](https://zh.wikipedia.org/zh-tw/%E9%B6%AF%E6%AD%8C%E7%9F%B3_%28%E6%96%B0%E5%8C%97%E5%B8%82%29)、[維基百科 鶯歌區](https://zh.wikipedia.org/zh-tw/%E9%B6%AF%E6%AD%8C%E5%8D%80)
- 🟢 釉是一層玻璃,防水又讓陶器更堅固（第 1 題、特殊條件）：[維基百科 釉](https://zh.wikipedia.org/zh-tw/%E9%87%89)、[科技大觀園 釉](https://scitechvista.nat.gov.tw/Article/c000003/detail?ID=2716bb1b-9f2f-4748-80dd-0691fa1b9e1f)
- 🟢 拉坯和腳踢轆轤（第 4 題、特殊條件）：[維基百科 陶藝](https://zh.wikipedia.org/zh-tw/%E9%99%B6%E8%97%9D)、[世新大學 小世界 腳踢轆轤](https://shuj.shu.edu.tw/blog/2024/11/14/%E9%99%B6%E7%93%B7%E6%8A%80%E8%97%9D%E4%B8%96%E4%BB%A3%E8%AE%8A%E9%81%B7-%E5%8F%A4%E6%B3%95%E3%80%8C%E8%85%B3%E8%B8%A2%E8%BD%86%E8%BD%A4%E3%80%8D%E8%97%8F%E9%B6%AF%E6%AD%8C/)
- 🟡 先陰乾,乾太快會裂(出處寫的是交趾陶的做法)（第 5 題、特殊條件）：[葉葉陶醉 交趾陶的做法](https://www.trps.cyc.edu.tw/cyberfair/jiaozhi/two3.htm)
- 🟡 匣缽疊燒（第 6 題、特殊條件）：[鶯歌陶瓷博物館 數位典藏 匣缽](https://digital.ceramics.ntpc.gov.tw/zh-tw/Collection/2_45.htm?16=)

### 三峽老街（`sanxia`）

特殊條件「紅磚拱廊師」：把紅磚拱廊缺掉的磚塊補回去

- 拱廊的樣子:正面是紅磚,圓拱形的騎樓一間接一間連在一起。
- 可以拼的部分:左右兩根磚柱、中間的半圓拱、上面的牌樓(店名、花瓶、八卦、圓球等裝飾)。
- 疊磚的方法:上下兩層的磚縫要錯開;拱要從兩邊往中間拼,最後放正中間那一塊。(這是一般砌磚的做法,沒有查到三峽老街專門的說明。)
- 老街的房子正面是紅磚,屋裡的牆是用泥土做的土埆磚。

來源：

- 🟢 紅磚拱廊、牌樓裝飾（介紹、特殊條件）：[觀光署 三峽老街](https://www.taiwan.net.tw/m1.aspx?sNo=0001091&id=R13)、[新北市客家資料庫 三峽老街](https://www.hakka-portal.ntpc.gov.tw/article/%E4%B8%89%E5%B3%BD%E8%80%81%E8%A1%9717045717754653088)、[三峽區公所 三峽老街](https://www.sanxia.ntpc.gov.tw/home.jsp?id=835861ca7b2f623a)
- 🟢 溪水和大菁讓三峽的染布業很興盛（介紹、第 3 題）：[觀光署 三峽老街](https://www.taiwan.net.tw/m1.aspx?sNo=0001091&id=R13)、[新北市客家資料庫 三峽老街](https://www.hakka-portal.ntpc.gov.tw/article/%E4%B8%89%E5%B3%BD%E8%80%81%E8%A1%9717045717754653088)、[維基百科 三峽歷史](https://zh.wikipedia.org/zh-tw/%E4%B8%89%E5%B3%BD%E6%AD%B7%E5%8F%B2)
- 🟡 花瓶諧音平安、八卦避邪（第 1 題）：[觀光署 三峽老街](https://www.taiwan.net.tw/m1.aspx?sNo=0001091&id=R13)
- 🟢 三角湧是三條溪會合的地方（第 2 題）：[新北市客家資料庫 三峽老街](https://www.hakka-portal.ntpc.gov.tw/article/%E4%B8%89%E5%B3%BD%E8%80%81%E8%A1%9717045717754653088)、[維基百科 三峽區](https://zh.wikipedia.org/zh-tw/%E4%B8%89%E5%B3%BD%E5%8D%80)
- 🟡 大菁加石灰、碰到空氣變成藍色染料（第 3 題）：[維基百科 藍染](https://zh.wikipedia.org/zh-tw/%E8%97%8D%E6%9F%93)
- 🟡 騎樓又叫亭仔腳,可以遮雨遮太陽（第 4 題）：[維基百科 騎樓](https://zh.wikipedia.org/zh-tw/%E9%A8%8E%E6%A8%93)
- 🟡 祖師廟的百鳥石柱,參考鳥類圖鑑雕刻;李梅樹主持重建（第 5 題）：[內政部 臺灣宗教百景 三峽祖師廟](https://taiwangods.moi.gov.tw/html/landscape/1_0011.aspx?i=17)
- 🟡 金牛角的做法和口感（第 6 題）：[維基百科 金牛角](https://zh.wikipedia.org/zh-tw/%E9%87%91%E7%89%9B%E8%A7%92)

### 福隆海水浴場（`fulong`）

特殊條件「沙雕藝術家」：用沙子堆一座自己設計的沙雕

- 真實的做法:挑細沙加水,拌到濕濕的 → 裝進桶子壓緊,再倒扣出來 → 從上往下慢慢雕 → 在四周挖小溝或做小堤擋水。
- 工具:水桶、鏟子。題材自己設計(城堡、海龜、花園鰻都可以)。
- 地點要離海浪遠一點,漲潮會把作品沖掉;沙子乾掉會散開,要記得灑水。
- 福隆國際沙雕藝術季大約每年五月底到十月;自己堆沙不用等活動,任何一天都可以做。

來源：

- 🟢 金黃色的細沙來自雙溪河帶下來的石英（介紹）：[臺灣地景保育網 福隆](https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?id=kVsq7hIIvoI%253D&Sn=92)、[科技大觀園 福隆沙灘](https://scitechvista.nat.gov.tw/Article/C000003/detail?ID=6005e540-da13-4129-ad95-5f97e5bc750c)、[東北角風管處 福隆](https://www.necoast-nsa.gov.tw/Attraction-Content.aspx?a=193&l=1)
- 🟢 河口的沙嘴,沿岸流堆出來;河道會改變（第 1 題）：[臺灣地景保育網 福隆](https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?id=kVsq7hIIvoI%253D&Sn=92)、[東北角風管處 福隆](https://www.necoast-nsa.gov.tw/Attraction-Content.aspx?a=193&l=1)、[維基百科 福隆海水浴場](https://zh.wikipedia.org/zh-tw/%E7%A6%8F%E9%9A%86%E6%B5%B7%E6%B0%B4%E6%B5%B4%E5%A0%B4)
- 🟡 東北季風把沙吹成沙丘（第 2 題）：[臺灣地景保育網 福隆](https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?id=kVsq7hIIvoI%253D&Sn=92)
- 🟢 濕沙靠水黏住;福隆的沙適合沙雕（第 3 題、特殊條件）：[維基百科 沙雕](https://zh.wikipedia.org/zh-tw/%E6%B2%99%E9%9B%95)、[東北角風管處 福隆沙雕藝術季](https://www.necoast-nsa.gov.tw/Festival-Content.aspx?a=304&l=1)
- 🟡 福隆便當以前在月台叫賣（第 4 題）：[維基百科 福隆便當](https://zh.wikipedia.org/zh-tw/%E7%A6%8F%E9%9A%86%E4%BE%BF%E7%95%B6)
- 🟢 舊草嶺隧道改成自行車道（第 5 題）：[維基百科 舊草嶺隧道](https://zh.wikipedia.org/zh-tw/%E8%88%8A%E8%8D%89%E5%B6%BA%E9%9A%A7%E9%81%93)、[東北角風管處 福隆沙雕藝術季](https://www.necoast-nsa.gov.tw/Festival-Content.aspx?a=304&l=1)
- 🟡 遇到離岸流先往旁邊游（第 6 題）：[維基百科 離岸流](https://zh.wikipedia.org/zh-tw/%E9%9B%A2%E5%B2%B8%E6%B5%81)
- 🟢 沙雕藝術季的時間（特殊條件）：[福隆國際沙雕藝術季](https://events.necoast-nsa.gov.tw/fulong26/)、[維基百科 福隆海水浴場](https://zh.wikipedia.org/zh-tw/%E7%A6%8F%E9%9A%86%E6%B5%B7%E6%B0%B4%E6%B5%B4%E5%A0%B4)

### 猴硐貓村（`houtong`）

特殊條件「貓咪點名員」：完成招牌玩法「貓咪點名」

- 招牌玩法已經做好(tripspot.js 的 sigCats),八種花色都是真的有的毛色。
- 認貓的重點:灰背白胸白腳、橘色條紋、三花(白、橘、黑)、全黑、全白、咖啡色虎斑、玳瑁(黑和橘混在一起,沒有白色)、黑白乳牛。三花和玳瑁幾乎都是母貓。
- 貓常出現的地方:牆邊、台階、貓橋、屋簷下。白天太熱會躲在陰涼處,傍晚比較多。
- 守則:不追、不抱、不餵食、不開閃光燈,說話小聲。

來源：

- 🟢 煤礦小鎮沒落後,居民照顧貓,變成貓村（介紹、特殊條件）：[淡蘭國家綠道 猴硐](https://danlantrail.necoast-nsa.gov.tw/Towns-Content.aspx?a=3263&l=1&cat=2862&listid=3256&fromCnt=0)、[新北市政府 猴硐貓村](https://www.ntpc.gov.tw/ch/home.jsp?id=28&dataserno=202308070048)、[維基百科 猴硐貓村](https://zh.wikipedia.org/zh-tw/%E7%8C%B4%E7%A1%90%E8%B2%93%E6%9D%91)、[瑞芳區公所 猴硐](https://www.ruifang.ntpc.gov.tw/home.jsp?id=4bb46f3916aa92d4)
- 🟢 地名和猴子有關,曾改成侯硐又改回來（第 1 題）：[淡蘭國家綠道 猴硐](https://danlantrail.necoast-nsa.gov.tw/Towns-Content.aspx?a=3263&l=1&cat=2862&listid=3256&fromCnt=0)、[瑞芳區公所 猴硐](https://www.ruifang.ntpc.gov.tw/home.jsp?id=4bb46f3916aa92d4)、[維基百科 猴硐](https://zh.wikipedia.org/zh-tw/%E7%8C%B4%E7%A1%90)
- 🟡 「洞」有三點水,礦坑怕淹水才改成「硐」（第 2 題）：[淡蘭國家綠道 猴硐](https://danlantrail.necoast-nsa.gov.tw/Towns-Content.aspx?a=3263&l=1&cat=2862&listid=3256&fromCnt=0)
- 🟢 整煤廠用翻車機倒煤、選煤（第 3 題）：[新北市政府 猴硐運煤橋](https://www.ntpc.gov.tw/ch/home.jsp?id=e8ca970cde5c00e1&dataserno=a0e6399852cfb0757c6be9057cce2970)、[瑞芳區公所 猴硐整煤廠](https://www.ruifang.ntpc.gov.tw/home.jsp?id=c575b7d69217fb91)、[維基百科 猴硐煤礦博物園區](https://zh.wikipedia.org/zh-tw/%E7%8C%B4%E7%A1%90%E7%85%A4%E7%A4%A6%E5%8D%9A%E7%89%A9%E5%9C%92%E5%8D%80)
- 🟢 貓橋有給貓走的路（第 4 題）：[淡蘭國家綠道 猴硐](https://danlantrail.necoast-nsa.gov.tw/Towns-Content.aspx?a=3263&l=1&cat=2862&listid=3256&fromCnt=0)、[新北市政府 猴硐貓村](https://www.ntpc.gov.tw/ch/home.jsp?id=28&dataserno=202308070048)、[維基百科 猴硐貓村](https://zh.wikipedia.org/zh-tw/%E7%8C%B4%E7%A1%90%E8%B2%93%E6%9D%91)
- 🟡 三花貓幾乎都是母貓（第 5 題、特殊條件）：[維基百科 三花貓](https://zh.wikipedia.org/zh-tw/%E4%B8%89%E8%8A%B1%E8%B2%93)
- 🟡 拍貓不開閃光燈(新北市政府)、貓眼對光敏感(維基),兩個來源各說一半（第 6 題、特殊條件）：[新北市政府 猴硐貓村](https://www.ntpc.gov.tw/ch/home.jsp?id=28&dataserno=202308070048)、[維基百科 貓](https://zh.wikipedia.org/zh-tw/%E8%B2%93)

### 金山老街（`jinshan`）

特殊條件「挖地瓜好手」：看葉子和藤蔓，找到土裡的 5 顆地瓜

- 要找的東西:5 顆紅皮地瓜(金山最有名的是紅皮的台農 66 號),紡錘形,兩頭尖、中間胖,埋在土壟裡。
- 地面線索:藤貼著地面爬,葉子是心形或寬卵形,葉柄長;地瓜長在藤的根部下面,所以順著藤找到「頭」再挖。
- 可以放來混淆的東西:石頭、別種植物的葉子(不是心形、沒有爬藤)。
- 挖的動作要輕:地瓜皮薄,很容易碰傷。剛挖出來折斷會流白色的汁,越新鮮越多。
- 金山地瓜春天種,每年 7 到 11 月最好吃;畫面不用寫季節,任何一天都能玩。

來源：

- 🟢 鴨肉攤、烤紅心地瓜、三百多年老街;農產漁獲集散地（介紹、第 6 題）：[觀光署 金山老街](https://www.taiwan.net.tw/m1.aspx?sNo=0001016&id=A12-00273)、[桃園觀光導覽網 金包里古道](https://travel.tycg.gov.tw/zh-tw/travel/tour/266)、[經濟部 品牌一條街 金山地瓜](https://serv.gcis.nat.gov.tw/mainstreetbranding/story/detail/152)
- 🟢 大屯火山系的半砂質土,排水好,地瓜鬆綿;火山灰土壤適合地瓜（介紹、特殊條件）：[農業易遊網 金山汪汪地瓜園](https://ezgo.ardswc.gov.tw/zh-tw/column/4245/)、[經濟部 品牌一條街 金山地瓜](https://serv.gcis.nat.gov.tw/mainstreetbranding/story/detail/152)、[維基百科 番薯](https://zh.wikipedia.org/zh-tw/%E7%95%AA%E8%96%AF)
- 🟡 地瓜是塊根,藤匍匐地面,葉心形（第 1 題、特殊條件）：[維基百科 番薯](https://zh.wikipedia.org/zh-tw/%E7%95%AA%E8%96%AF)
- 🟢 魚路古道:漁民運魚到士林、大稻埕,也運茶葉、硫磺（第 2 題）：[桃園觀光導覽網 金包里古道](https://travel.tycg.gov.tw/zh-tw/travel/tour/266)、[維基百科 魚路古道](https://zh.wikipedia.org/zh-tw/%E9%AD%9A%E8%B7%AF%E5%8F%A4%E9%81%93)
- 🟢 燭臺雙嶼:海蝕洞→海拱→拱頂崩塌→兩根海蝕柱（第 3 題）：[北海岸風景區 燭臺雙嶼](https://www.northguan-nsa.gov.tw/user/article.aspx?Lang=1&SNo=04002744)、[臺灣地景保育網 金山岬](https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?id=kVsq7hIIvoI%253D&Sn=86)、[維基百科 燭臺雙嶼](https://zh.wikipedia.org/zh-tw/%E7%87%AD%E8%87%BA%E9%9B%99%E5%B6%BC)
- 🟡 金山溫泉屬於大屯火山群（第 4 題）：[維基百科 金山溫泉](https://zh.wikipedia.org/zh-tw/%E9%87%91%E5%B1%B1%E6%BA%AB%E6%B3%89)、[維基百科 金山區_(臺灣)](https://zh.wikipedia.org/zh-tw/%E9%87%91%E5%B1%B1%E5%8D%80_%28%E8%87%BA%E7%81%A3%29)
- 🟡 鴨肉攤自助端菜（第 5 題）：[桃園觀光導覽網 金包里古道](https://travel.tycg.gov.tw/zh-tw/travel/tour/266)

### 基隆廟口夜市（`keelung`）

特殊條件「雨港美食家」：在下雨的晚上，照線索找到 5 個攤位

- 5 個攤位可以用這些真的有的小吃:鼎邊趖(大鍋、白白的米片湯)、天婦羅(炸過的魚漿)、泡泡冰(碗裡綿密的冰)、蝦仁羹(湯)、營養三明治。也有蚵仔煎、豆簽羹。
- 真實的樣子:仁三路是固定攤位,每一攤都有編號和同樣格式的招牌,晚上招牌都亮著;奠濟宮就在攤位中間。
- 線索寫法:一條講味道或材料、一條講號碼或位置(例如「在廟的旁邊」)。不要用真的店名和真的攤號。
- 下雨是這一關自己的畫面效果(地上有倒影、撐傘的人),不要等真的天氣,這樣任何一天都能玩。
- 三明治和羹湯的樣子沒有查到官方來源,畫圖前再看照片。

來源：

- 🟢 夜市從奠濟宮廟埕的攤販發展出來;攤位有編號和統一招牌;仁三路小吃名單（介紹、第 1 題、特殊條件）：[臺師大學生網站 基隆廟口](https://web.ntnu.edu.tw/~497061415/main.html)、[維基百科 基隆廟口](https://zh.wikipedia.org/zh-tw/%E5%9F%BA%E9%9A%86%E5%BB%9F%E5%8F%A3)、[維基百科 奠濟宮](https://zh.wikipedia.org/zh-tw/%E5%A5%A0%E6%BF%9F%E5%AE%AE)
- 🟢 奠濟宮拜開漳聖王,漳州移民;慶安宮、城隍廟是另外的廟（第 1 題）：[臺師大學生網站 基隆廟口](https://web.ntnu.edu.tw/~497061415/main.html)、[維基百科 奠濟宮](https://zh.wikipedia.org/zh-tw/%E5%A5%A0%E6%BF%9F%E5%AE%AE)
- 🟢 冬天東北季風加上地形,多雨,叫雨港（第 2 題）：[觀光署 基隆市](https://www.taiwan.net.tw/m1.aspx?sNo=0001105)、[維基百科 基隆市](https://zh.wikipedia.org/zh-tw/%E5%9F%BA%E9%9A%86%E5%B8%82)
- 🟡 鼎邊趖的做法和「趖」的意思（第 3 題）：[維基百科 鼎邊銼](https://zh.wikipedia.org/zh-tw/%E9%BC%8E%E9%82%8A%E9%8A%BC)
- 🟡 甜不辣是魚漿做的,和日本天婦羅不同;廟口有 3 家天婦羅（第 4 題）：[維基百科 甜不辣](https://zh.wikipedia.org/zh-tw/%E7%94%9C%E4%B8%8D%E8%BE%A3)、[維基百科 基隆廟口](https://zh.wikipedia.org/zh-tw/%E5%9F%BA%E9%9A%86%E5%BB%9F%E5%8F%A3)
- 🟡 泡泡冰的做法和口感（第 5 題）：[維基百科 泡泡冰](https://zh.wikipedia.org/zh-tw/%E6%B3%A1%E6%B3%A1%E5%86%B0)
- 🟡 雞籠改名基隆,取「基地昌隆」;舊名的兩種說法（第 6 題）：[維基百科 基隆市](https://zh.wikipedia.org/zh-tw/%E5%9F%BA%E9%9A%86%E5%B8%82)

### 石門水庫（`shimen`）

特殊條件「水庫管理員」：看水位決定什麼時候開水門，讓水量剛剛好

- 玩法:水位慢慢上升,到標示的範圍就開水門,降到範圍內就關上;雨大時水位升得快,要開比較多座。
- 真實數字:滿水位是海拔 245 公尺;溢洪道有六座弧形閘門(可以一座一座開)。2024 年 10 月 31 日康芮颱風時,水位 244.85 公尺、存水 99%,所以開溢洪道放水。
- 為什麼要剛好:放太少,水漫過土石做的大壩會很危險;放太多,之後灌溉、喝水、發電的水就不夠。
- 放水的畫面:水沿著斜斜的滑道衝下去,在底部往前飛起來,落進後池。
- 安全:放水時不能進入下游的河道。可以加一個「先廣播,再開門」的步驟。
- 沒做好就讓水位重新來一次,不要畫淹水。

來源：

- 🟢 大壩是土石壩,裡面有黏土心層,不用鋼筋混凝土,土石採自附近台地和河床（介紹、第 1 題）：[水利署 石門水庫環境教育網 土石壩](https://web.wra.gov.tw/eeis/cp.aspx?n=8173)、[維基百科 石門水庫_(臺灣)](https://zh.wikipedia.org/zh-tw/%E7%9F%B3%E9%96%80%E6%B0%B4%E5%BA%AB_%28%E8%87%BA%E7%81%A3%29)、[維基百科 土石壩](https://zh.wikipedia.org/zh-tw/%E5%9C%9F%E7%9F%B3%E5%A3%A9)
- 🟢 石門名稱:溪口雙峰對峙像石門（第 2 題）：[教育部辭典 石門水庫](https://pedia.cloud.edu.tw/Entry/Detail/?title=%E7%9F%B3%E9%96%80%E6%B0%B4%E5%BA%AB&search=%E7%9F%B3%E9%96%80%E6%B0%B4%E5%BA%AB)、[維基百科 石門水庫_(臺灣)](https://zh.wikipedia.org/zh-tw/%E7%9F%B3%E9%96%80%E6%B0%B4%E5%BA%AB_%28%E8%87%BA%E7%81%A3%29)
- 🟢 溢洪道六座閘門,避免水漫過壩頂;底部像戽斗,保護後池（第 3 題、特殊條件）：[水利署 石門水庫環境教育網 溢洪道](https://web.wra.gov.tw/eeis/cp.aspx?n=8174)、[維基百科 石門水庫_(臺灣)](https://zh.wikipedia.org/zh-tw/%E7%9F%B3%E9%96%80%E6%B0%B4%E5%BA%AB_%28%E8%87%BA%E7%81%A3%29)
- 🟡 戽斗形底部、後池消能（第 4 題、特殊條件）：[水利署 石門水庫環境教育網 溢洪道](https://web.wra.gov.tw/eeis/cp.aspx?n=8174)、[水利署 石門水庫環境教育網 後池](https://web.wra.gov.tw/eeis/cp.aspx?n=8175)
- 🟡 颱風時水位和放水的實際例子;水庫功能（特殊條件）：[水利署北區分署 溢洪道洩洪](https://www.wra.gov.tw/wranb/News_Content.aspx?n=36753&s=221403)、[水利署北區分署 石門水庫](https://www.wra.gov.tw/wranb/News_Content.aspx?n=36731&s=191665)
- 🟡 大漢溪三萬年前被襲奪,在石門轉彎（第 5 題）：[維基百科 大漢溪](https://zh.wikipedia.org/zh-tw/%E5%A4%A7%E6%BC%A2%E6%BA%AA)、[維基百科 桃園台地](https://zh.wikipedia.org/zh-tw/%E6%A1%83%E5%9C%92%E5%8F%B0%E5%9C%B0)
- 🟡 桃園埤塘最多 8,846 個（第 6 題）：[維基百科 桃園台地](https://zh.wikipedia.org/zh-tw/%E6%A1%83%E5%9C%92%E5%8F%B0%E5%9C%B0)、[維基百科 石門水庫_(臺灣)](https://zh.wikipedia.org/zh-tw/%E7%9F%B3%E9%96%80%E6%B0%B4%E5%BA%AB_%28%E8%87%BA%E7%81%A3%29)

### 拉拉山（`lalashan`）

特殊條件「神木年輪師」：放大看，數出一段年輪有幾圈

- 數法:一圈淺色(春天,比較寬)加一圈深色(秋冬,比較窄)合起來是一年,只要數深色的線就好。
- 建議一段 12~20 圈,用放大鏡看;圈有寬有窄:天氣好的年份寬,天氣差的年份窄,看起來才像真的。
- 樹皮在最外面,最靠近樹皮的是最新的一圈。
- 畫面用倒下的木頭、展示用的圓木片,不要畫成把活的神木切開來看。
- 紅檜的心材帶一點淡紅色。

來源：

- 🟢 巨木紅檜、扁柏,霧林帶;1 號巨木要 5 個成人環抱,樹齡 500 年以上（介紹、第 2 題、第 5 題）：[台灣山林悠遊網 拉拉山](https://recreation.forest.gov.tw/forest/RA?typ_id=0200005)、[農業易遊網 水蜜桃](https://ezgo.ardswc.gov.tw/zh-tw/column/3858/)、[林業保育署 拉拉山](https://www.forest.gov.tw/0004401)、[維基百科 拉拉山](https://zh.wikipedia.org/zh-tw/%E6%8B%89%E6%8B%89%E5%B1%B1)
- 🟢 檜木只分布在北美、日本、台灣的雲霧帶;台灣檜木以前大量砍伐（第 2 題）：[台灣山林悠遊網 拉拉山](https://recreation.forest.gov.tw/forest/RA?typ_id=0200005)、[維基百科 紅檜](https://zh.wikipedia.org/zh-tw/%E7%B4%85%E6%AA%9C)
- 🟢 年輪一淺一深是一年;寬窄和氣候有關（第 1 題、特殊條件）：[科技大觀園 年輪](https://scitechvista.nat.gov.tw/Article/C000009/detail?ID=9151b1a5-d5d3-4480-9f98-836ebf490b1c)、[農業知識入口網 年輪](https://kmweb.moa.gov.tw/knowledge_view.php?id=3819)、[維基百科 年輪](https://zh.wikipedia.org/zh-tw/%E5%B9%B4%E8%BC%AA)
- 🟢 巴陵 Balung、拉拉 R’ra 的意思（第 3 題）：[台灣山林悠遊網 拉拉山](https://recreation.forest.gov.tw/forest/RA?typ_id=0200005)、[觀光署 拉拉山](https://www.taiwan.net.tw/m1.aspx?id=A12-00457&sNo=0001016)、[維基百科 拉拉山](https://zh.wikipedia.org/zh-tw/%E6%8B%89%E6%8B%89%E5%B1%B1)
- 🟢 水蜜桃要冬天低溫才會正常開花;拉拉山是產地（第 4 題）：[桃園農業改良場 水蜜桃開花](https://www.tydares.gov.tw/theme_data.php?theme=activity&id=6703)、[農業知識入口網 拉拉山水蜜桃](https://kmweb.moa.gov.tw/subject/subject.php?id=32402)
- 🟡 霧林帶水氣凝結成霧（第 5 題）：[台灣山林悠遊網 拉拉山](https://recreation.forest.gov.tw/forest/RA?typ_id=0200005)、[林業保育署 拉拉山](https://www.forest.gov.tw/0004401)
- 🟡 福巴越嶺步道原是泰雅族社路（第 6 題）：[台灣山林悠遊網 拉拉山](https://recreation.forest.gov.tw/forest/RA?typ_id=0200005)

### 大溪老街（`daxi`）

特殊條件「巴洛克花紋師」：把老房子正面的花紋拼回去

- 一片門面從上到下:最上面是山牆(三角形、半圓形或波浪形,頂端常有裝飾),中間是寫店名的匾額,兩邊是柱子,下面是一樓的拱門和騎樓。左右大致對稱,可以拿來當拼的線索。
- 可以用的花紋(都是真的有的):鯉躍龍門、兩隻獅子啣著彩帶或彩球、葫蘆(福祿)、牡丹、菊花、麒麟、蝙蝠、鳳凰、勳章、幾何四葉花。
- 材料:紅磚、洗石子(灰白色、有小石粒)、剪黏(用碎玻璃、碎瓷片拼成)、彩色磁磚。
- 真實的例子:松茂茶棧是三角形牌樓,頂端是彩球,兩隻獅子啣著彩帶,中間是鯉躍龍門。匾額上的字用遊戲自己的店名,不要用真的店名。

來源：

- 🟢 牌樓融合巴洛克和閩南吉祥圖案;商家用門面比美（介紹、第 1 題、特殊條件）：[桃園在地化課程 大溪](https://tlc.tyc.edu.tw/%E7%94%9F%E6%85%8B%E5%B7%A1%E7%A6%AE/%E5%A4%A7%E6%BA%AA%E5%8D%80%EF%BC%9A%E5%B0%8B%E8%A8%AA%E5%A4%A7%E6%BA%AA%E9%80%97%E9%99%A3%E4%BE%86/)、[觀光署 大溪區](https://www.taiwan.net.tw/m1.aspx?sNo=0042291&uid=32)、[觀光署 大溪老街](https://www.taiwan.net.tw/m1.aspx?sNo=0001016&id=2488)、[維基百科 大溪老街](https://zh.wikipedia.org/zh-tw/%E5%A4%A7%E6%BA%AA%E8%80%81%E8%A1%97)
- 🟢 大漢溪船運,運出茶葉、樟腦、木材（介紹）：[桃園在地化課程 大溪](https://tlc.tyc.edu.tw/%E7%94%9F%E6%85%8B%E5%B7%A1%E7%A6%AE/%E5%A4%A7%E6%BA%AA%E5%8D%80%EF%BC%9A%E5%B0%8B%E8%A8%AA%E5%A4%A7%E6%BA%AA%E9%80%97%E9%99%A3%E4%BE%86/)、[觀光署 大溪區](https://www.taiwan.net.tw/m1.aspx?sNo=0042291&uid=32)、[維基百科 大溪區](https://zh.wikipedia.org/zh-tw/%E5%A4%A7%E6%BA%AA%E5%8D%80)
- 🟡 鯉躍龍門、葫蘆、牡丹的意思;門面材料（第 2 題、特殊條件）：[維基百科 大溪老街](https://zh.wikipedia.org/zh-tw/%E5%A4%A7%E6%BA%AA%E8%80%81%E8%A1%97)
- 🟡 桃園大圳引水後水位下降,大船上不來（第 3 題）：[維基百科 大溪區](https://zh.wikipedia.org/zh-tw/%E5%A4%A7%E6%BA%AA%E5%8D%80)
- 🟢 黑豆干用紅糖做的焦糖上色,保存較久（第 4 題）：[桃園在地化課程 大溪](https://tlc.tyc.edu.tw/%E7%94%9F%E6%85%8B%E5%B7%A1%E7%A6%AE/%E5%A4%A7%E6%BA%AA%E5%8D%80%EF%BC%9A%E5%B0%8B%E8%A8%AA%E5%A4%A7%E6%BA%AA%E9%80%97%E9%99%A3%E4%BE%86/)、[維基百科 大溪豆干](https://zh.wikipedia.org/zh-tw/%E5%A4%A7%E6%BA%AA%E8%B1%86%E5%B9%B2)
- 🟢 靠近山區木材多,木器業興盛;木工、鑿花、漆工（第 5 題）：[桃園在地化課程 大溪](https://tlc.tyc.edu.tw/%E7%94%9F%E6%85%8B%E5%B7%A1%E7%A6%AE/%E5%A4%A7%E6%BA%AA%E5%8D%80%EF%BC%9A%E5%B0%8B%E8%A8%AA%E5%A4%A7%E6%BA%AA%E9%80%97%E9%99%A3%E4%BE%86/)、[維基百科 大溪區](https://zh.wikipedia.org/zh-tw/%E5%A4%A7%E6%BA%AA%E5%8D%80)
- 🟢 大溪在河階上;大漢溪下切形成河階群（第 6 題）：[桃園在地化課程 大溪](https://tlc.tyc.edu.tw/%E7%94%9F%E6%85%8B%E5%B7%A1%E7%A6%AE/%E5%A4%A7%E6%BA%AA%E5%8D%80%EF%BC%9A%E5%B0%8B%E8%A8%AA%E5%A4%A7%E6%BA%AA%E9%80%97%E9%99%A3%E4%BE%86/)、[維基百科 大漢溪](https://zh.wikipedia.org/zh-tw/%E5%A4%A7%E6%BC%A2%E6%BA%AA)

### 北埔老街（`beipu`）

特殊條件「擂茶小師傅」：照順序放材料、磨細、沖熱水，做好一碗擂茶

- 順序:1. 把綠茶茶葉放進有溝紋的陶碗(擂缽)磨碎 → 2. 加芝麻繼續磨成糊 → 3. 加炒熟的花生,磨到出油、看起來濕濕的 → 4. 加擂茶粉和米香 → 5. 沖熱水攪勻。
- 「磨細」的畫面:先是碎片,再變成粉,最後花生和芝麻的油跑出來,變成濕濕的糊,這時才可以沖水。
- 工具:擂缽是陶做的,裡面有一條一條的溝紋;擂棍大約 40 公分以上,常用芭樂樹或油茶樹。
- 有的會加南瓜子;傳統是鹹的,也可以加糖喝甜的。每家順序有一點不同,遊戲選上面這一種就好。
- 擂茶是 1998 年左右才在北埔開店推廣的,台灣原本的客家人並沒有普遍喝擂茶,不要寫成「幾百年前就在北埔流行」。

來源：

- 🟢 短短 200 公尺有 7 座古蹟,密度全台最高（介紹）：[觀光署 北埔老街](https://www.taiwan.net.tw/m1.aspx?sNo=0001108&id=A12-00275)、[參山風景區 北埔老街](https://www.trimt-nsa.gov.tw/zh-tw/attraction/48/)
- 🟢 擂是研磨;茶葉、芝麻、花生磨碎沖水（介紹、特殊條件）：[教育部數位機會中心 北埔老街](https://itaiwan.moe.gov.tw/sup/local_info.php?team=2&id=738)、[中央大學客家學院 擂茶](https://hakka.ncu.edu.tw/hakka_epaper/paper/paper108/05_21.html)、[臺師大 品嘗客家擂茶](https://pr.ntnu.edu.tw/ntnunews/index.php?mode=data&id=6678)、[維基百科 擂茶](https://zh.wikipedia.org/zh-tw/%E6%93%82%E8%8C%B6)
- 🟢 擂茶的順序、磨到出油、擂棍用可以吃的樹（第 1 題、特殊條件）：[教育部教育大市集 擂茶的製作方法](https://market.cloud.edu.tw/resources/web/171203)、[中央大學客家學院 擂茶](https://hakka.ncu.edu.tw/hakka_epaper/paper/paper108/05_21.html)、[臺師大 品嘗客家擂茶](https://pr.ntnu.edu.tw/ntnunews/index.php?mode=data&id=6678)
- 🟢 北埔擂茶 1998 年開始推廣（特殊條件）：[教育部數位機會中心 北埔擂茶](https://itaiwan.moe.gov.tw/doc/local_info.php?doc=279&id=345)、[維基百科 擂茶](https://zh.wikipedia.org/zh-tw/%E6%93%82%E8%8C%B6)
- 🟡 金廣福:廣東、福建合股;原是賽夏族地區（第 2 題）：[維基百科 金廣福公館](https://zh.wikipedia.org/zh-tw/%E9%87%91%E5%BB%A3%E7%A6%8F%E5%85%AC%E9%A4%A8)、[維基百科 北埔老街](https://zh.wikipedia.org/zh-tw/%E5%8C%97%E5%9F%94%E8%80%81%E8%A1%97)
- 🟢 小綠葉蟬造成蜜香;膨風的由來;北埔是產地（第 3 題、第 4 題）：[茶及飲料作物改良場 東方美人茶](https://www.tbrs.gov.tw/ws.php?id=3787)、[科技大觀園 東方美人茶與小綠葉蟬](https://scitechvista.nat.gov.tw/Article/C000003/detail?ID=ce252c11-1738-4469-bb1a-17d9c0dbe9d6)、[維基百科 東方美人茶](https://zh.wikipedia.org/zh-tw/%E6%9D%B1%E6%96%B9%E7%BE%8E%E4%BA%BA%E8%8C%B6)
- 🟢 石柿餅靠九降風,畚箕形地形（第 5 題）：[教育部數位機會中心 北埔老街](https://itaiwan.moe.gov.tw/sup/local_info.php?team=2&id=738)、[觀光署 北埔鄉](https://www.taiwan.net.tw/m1.aspx?sNo=0042291&uid=30)、[維基百科 北埔老街](https://zh.wikipedia.org/zh-tw/%E5%8C%97%E5%9F%94%E8%80%81%E8%A1%97)
- 🟡 姜阿新洋樓招待外國茶商（第 6 題）：[維基百科 姜阿新洋樓](https://zh.wikipedia.org/zh-tw/%E5%A7%9C%E9%98%BF%E6%96%B0%E6%B4%8B%E6%A8%93)、[參山風景區 北埔老街](https://www.trimt-nsa.gov.tw/zh-tw/attraction/48/)

### 內灣老街（`neiwan`）

特殊條件「小火車站長」：照時刻表，讓小火車準時進站 3 次

- 車站順序(往內灣方向):竹東 → 橫山 → 九讚頭 → 合興 → 富貴 → 內灣(終點)。時刻表可以用後面三站,剛好進站 3 次。
- 火車的樣子:竹中到內灣這一段沒有電線,跑的是柴油客車(DR1000 型),不要畫高鐵或有集電弓的電車。
- 合興車站是這條線唯一的木造車站。內灣是終點,火車到站後要換方向開回去。
- 時刻用遊戲自己編的時間(例如 10:00、10:30),不要說是真的班次;真的時刻表會改。
- 「準時」的判斷放寬一點,早或晚一點就讓火車慢慢倒回來再試一次。
- 月台安全:乘客站在黃線後面,車停好、門開了才上車。

來源：

- 🟢 內灣線為了運木材、煤、石灰石而蓋,後來轉成觀光鐵路（介紹、第 6 題、特殊條件）：[檔案管理局 內灣線的興築](https://www.archives.gov.tw/tw/arctw/69-1898.html)、[客家文化資產數位網 內灣支線](https://hch.hakka.gov.tw/reportdetail.asp?MenuID=9&SubID=27&ArID=1187&pageNums=5)、[觀光署 內灣線](https://www.taiwan.net.tw/m1.aspx?sNo=0027027)、[維基百科 內灣線](https://zh.wikipedia.org/zh-tw/%E5%85%A7%E7%81%A3%E7%B7%9A)
- 🟢 終點站、吊橋、油羅溪、野薑花粽（介紹、特殊條件）：[觀光署 內灣小鎮](https://www.taiwan.net.tw/m1.aspx?sNo=0001108&id=10387)、[觀光署 內灣線](https://www.taiwan.net.tw/m1.aspx?sNo=0027027)、[客家文化資產數位網 內灣支線](https://hch.hakka.gov.tw/reportdetail.asp?MenuID=9&SubID=27&ArID=1187&pageNums=5)、[觀光亮點獎 內灣老街](https://spotlightaward.taiwan.net.tw/tourpage.php?tag=1&id=955f987d-dd7c-4934-9208-aeba26d6bae7)
- 🟡 內灣戲院是給伐木工、礦工的休閒場所;五百個座位（第 1 題）：[維基百科 內灣戲院](https://zh.wikipedia.org/zh-tw/%E5%85%A7%E7%81%A3%E6%88%B2%E9%99%A2)、[維基百科 內灣老街](https://zh.wikipedia.org/zh-tw/%E5%85%A7%E7%81%A3%E8%80%81%E8%A1%97)
- 🟡 野薑花粽用葉子包、根磨粉;名字由來;像白蝴蝶（第 2 題）：[維基百科 野薑花](https://zh.wikipedia.org/zh-tw/%E9%87%8E%E8%96%91%E8%8A%B1)
- 🟢 四、五月是內灣螢火蟲季（第 3 題）：[觀光署 內灣線](https://www.taiwan.net.tw/m1.aspx?sNo=0027027)、[新竹市海洋教育網站 內灣老街](https://ocean.hcc.edu.tw/p/406-1147-489197,r2585.php?Lang=zh-tw)、[觀光亮點獎 內灣老街](https://spotlightaward.taiwan.net.tw/tourpage.php?tag=1&id=955f987d-dd7c-4934-9208-aeba26d6bae7)
- 🟡 螢火蟲發光求偶（第 3 題）：[維基百科 螢火蟲](https://zh.wikipedia.org/zh-tw/%E8%9E%A2%E7%81%AB%E8%9F%B2)
- 🟡 蒸汽火車加水站,水源是東窩溪（第 4 題）：[客家文化資產數位網 內灣支線](https://hch.hakka.gov.tw/reportdetail.asp?MenuID=9&SubID=27&ArID=1187&pageNums=5)
- 🟢 劉興欽漫畫帶動內灣觀光（第 5 題）：[觀光署 內灣小鎮](https://www.taiwan.net.tw/m1.aspx?sNo=0001108&id=10387)、[新竹市海洋教育網站 內灣老街](https://ocean.hcc.edu.tw/p/406-1147-489197,r2585.php?Lang=zh-tw)、[維基百科 內灣老街](https://zh.wikipedia.org/zh-tw/%E5%85%A7%E7%81%A3%E8%80%81%E8%A1%97)
- 🟢 石灰石運到竹東水泥廠（第 6 題）：[檔案管理局 內灣線的興築](https://www.archives.gov.tw/tw/arctw/69-1898.html)、[客家文化資產數位網 內灣支線](https://hch.hakka.gov.tw/reportdetail.asp?MenuID=9&SubID=27&ArID=1187&pageNums=5)
- 🟢 車站順序、合興是木造車站;柴油客車（特殊條件）：[觀光署 內灣線](https://www.taiwan.net.tw/m1.aspx?sNo=0027027)、[維基百科 內灣線](https://zh.wikipedia.org/zh-tw/%E5%85%A7%E7%81%A3%E7%B7%9A)

### 新竹南寮漁港（`nanliao`）

特殊條件「風箏飛行員」：設計一個風箏，看風向把它放到最高

- 風箏的做法(菱形):兩根竹條,直的長、橫的短,交叉在直竹條上面三分之一的地方 → 貼上紙 → 下面貼長尾巴 → 綁線,線和風箏要有一個斜角。可以讓玩家選顏色、圖案、尾巴長短。
- 尾巴的作用:太短會歪歪扭扭,夠長才穩。
- 放的方法:人背對著風站,讓風箏的正面吹到風;風變強時放線,風變弱時收線。看風向可以用旗子、草往哪邊倒。
- 安全:選大草地,遠離電線、馬路和人群;雷雨不放。
- 南寮離新竹機場大約 1 公里,真的放風箏不能飛太高,高度規定沒有查到;遊戲的「最高」畫在草地上空就好,不要飛到飛機旁邊。
- 背對風、放線收線、遠離電線是一般常識,沒有另外找到官方來源。

來源：

- 🟢 南寮大草坪是放風箏的地方;四季風都適合（介紹、特殊條件）：[新竹市稅務局 南寮漁港風箏](https://www.hcct.gov.tw/ch/home.jsp?id=19&parentpath=0,2&mcustomize=taxnews_view.jsp&dataserno=201910140001&mserno=201512120001)、[新竹市香山濕地生態網 魚鱗天梯](https://ssw.hccg.gov.tw/viewpoint/10)
- 🟡 魚鱗天梯取代消波塊,消浪又能看海（介紹、第 1 題）：[新竹市香山濕地生態網 魚鱗天梯](https://ssw.hccg.gov.tw/viewpoint/10)
- 🟢 九降風是農曆九月的強烈東北季風,用來吹乾米粉（介紹、第 2 題、第 3 題）：[教育部臺灣台語常用詞辭典 九降風](https://sutian.moe.edu.tw/zh-hant/su/27498/)、[維基百科 九降風](https://zh.wikipedia.org/zh-tw/%E4%B9%9D%E9%99%8D%E9%A2%A8)、[維基百科 新竹米粉](https://zh.wikipedia.org/zh-tw/%E6%96%B0%E7%AB%B9%E7%B1%B3%E7%B2%89)
- 🟡 風城的別名（介紹）：[維基百科 新竹市](https://zh.wikipedia.org/zh-tw/%E6%96%B0%E7%AB%B9%E5%B8%82)、[新竹市稅務局 南寮漁港風箏](https://www.hcct.gov.tw/ch/home.jsp?id=19&parentpath=0,2&mcustomize=taxnews_view.jsp&dataserno=201910140001&mserno=201512120001)
- 🟡 米粉十月到十二月風乾最好（第 2 題）：[維基百科 新竹米粉](https://zh.wikipedia.org/zh-tw/%E6%96%B0%E7%AB%B9%E7%B1%B3%E7%B2%89)
- 🟡 風箏的骨架、尾巴、線的角度（第 4 題、特殊條件）：[維基百科 風箏](https://zh.wikipedia.org/zh-tw/%E9%A2%A8%E7%AE%8F)
- 🟡 舊港淤塞,南寮漁港也要候潮出港,後來另建新港;離機場 1 公里（第 5 題、第 6 題、特殊條件）：[維基百科 新竹漁港](https://zh.wikipedia.org/zh-tw/%E6%96%B0%E7%AB%B9%E6%BC%81%E6%B8%AF)

### 獅頭山（`shitoushan`）

特殊條件「獅頭描線員」：在山的稜線上，描出獅子頭的樣子

- 真實的樣子:山頂附近有巨大的岩石,形狀像獅子的頭,所以才叫獅頭山(山頂約 492 公尺)。所以描線的重點是山頂的大岩石,不是整條山脈。
- 描的順序可以用:額頭 → 鼻子 → 嘴巴 → 下巴 → 後面的鬃毛(用樹林當鬃毛)。
- 山的四周:前面是中港溪,對岸是象山,兩座山面對面,可以當小彩蛋。
- 沒有查到「哪一個角度最像、哪裡是眼睛」的官方說明,畫圖前先找真的照片對照。
- 山上有很多廟,畫面裡不要拿神像來開玩笑。

來源：

- 🟢 山頂巨岩像獅頭而得名;中港溪在這裡轉九十度;對面是象山（介紹、特殊條件）：[運動部 i運動 獅頭山](https://isports.sa.gov.tw/Apps/TIS/TIS05/TIS0550M_02V1.aspx?PKNO=29)、[國家圖書館臺灣記憶 獅頭山](https://tm.ncl.edu.tw/article?lang=chn&u=001_002_0000362428)
- 🟢 古道 11 間寺廟,多依天然岩洞而建;獅頭在南庄、獅尾在峨眉（介紹、第 5 題）：[參山風景區 獅山古道](https://www.trimt-nsa.gov.tw/zh-tw/attraction/47/)、[參山風景區 萬佛庵](https://www.trimt-nsa.gov.tw/zh-tw/attraction/50/)、[維基百科 獅頭山_(苗栗縣)](https://zh.wikipedia.org/zh-tw/%E7%8D%85%E9%A0%AD%E5%B1%B1_%28%E8%8B%97%E6%A0%97%E7%B8%A3%29)
- 🟡 水濂洞、梵音寺名稱;糯米橋 1918 年;石子溪有壺穴（第 1 題、第 2 題、第 3 題）：[參山風景區 水濂橋及水濂洞步道](https://www.trimt-nsa.gov.tw/zh-tw/trail/57/)
- 🟡 壺穴的形成（第 3 題）：[維基百科 壺穴](https://zh.wikipedia.org/zh-tw/%E5%A3%BA%E7%A9%B4)
- 🟢 四、五月桐花（第 4 題）：[參山風景區 獅山古道](https://www.trimt-nsa.gov.tw/zh-tw/attraction/47/)、[運動部 i運動 獅頭山](https://isports.sa.gov.tw/Apps/TIS/TIS05/TIS0550M_02V1.aspx?PKNO=29)
- 🟡 油桐又叫五月雪,種子和各部分有毒（第 4 題）：[維基百科 油桐](https://zh.wikipedia.org/zh-tw/%E6%B2%B9%E6%A1%90)
- 🟡 中港溪碰到獅頭山轉向西流（第 6 題）：[運動部 i運動 獅頭山](https://isports.sa.gov.tw/Apps/TIS/TIS05/TIS0550M_02V1.aspx?PKNO=29)

### 南庄老街（`nanzhuang`）

特殊條件「溪邊蝴蝶員」：不驚動牠們，數出溪邊停了幾隻蝴蝶

- 為什麼會停在溪邊:雄蝶在潮濕的沙地、泥地吸水,補充鹽分;一隻停下來,其他的會跟著停,所以常常聚成一群。
- 可以畫的蝴蝶(台灣真的有、會到水邊吸水):青帶鳳蝶(黑色翅膀,中間一條藍綠色的帶子)、黃蝶(小小的、黃色)。吸水時口器伸向地面。
- 建議數量 6~9 隻,有的停、有的飛;只數停在地上的。慢慢看,太快移動畫面牠們就飛走,等一下又會停回來,沒有失敗。
- 只看不碰:不撈、不抓、不靠太近。
- 沒有查到南庄溪邊蝴蝶種類的官方資料,所以不要寫「南庄最有名的蝴蝶是…」。

來源：

- 🟢 桂花巷、桂花小吃、洗衫坑的石頭洗衣板（介紹）：[參山風景區 南庄老街](https://www.trimt-nsa.gov.tw/zh-tw/attraction/56/)、[客委會 客庄小旅行 桂花巷](https://romantichakka.hakka.gov.tw/attraction/Spot?a=928&id=642)、[維基百科 南庄老街](https://zh.wikipedia.org/zh-tw/%E5%8D%97%E5%BA%84%E8%80%81%E8%A1%97)
- 🟡 巷寬約兩米（介紹）：[客委會 客庄小旅行 桂花巷](https://romantichakka.hakka.gov.tw/attraction/Spot?a=928&id=642)
- 🟢 蝴蝶在溪邊吸水補充鹽分,多為雄蝶（第 1 題、特殊條件）：[國立自然科學博物館 蝴蝶趨泥的行為](https://www.nmns.edu.tw/ch/learn/museum-education/naturalist/scienceimages/detail/SciencePhotography-08041/)、[水利署南區分署 蝶類](https://web.wra.gov.tw/swreeis/cp.aspx?n=8199)
- 🟢 蓬萊溪因濫捕而封溪護魚,禁止釣魚、抓魚（第 2 題）：[參山風景區 蓬萊溪自然生態園區](https://www.trimt-nsa.gov.tw/zh-tw/attraction/3/)、[參山風景區 蓬萊溪步道](https://www.trimt-nsa.gov.tw/zh-tw/trail/34/)、[水利署 蓬萊溪護魚步道](https://www.wra.gov.tw/epaper/Article_Detail.aspx?s=2265&n=30173)
- 🟡 乃木崎名稱（第 3 題）：[參山風景區 南庄老街](https://www.trimt-nsa.gov.tw/zh-tw/attraction/56/)
- 🟡 一九三五年地震後重建,兩層日式木造街屋（第 4 題）：[維基百科 南庄老街](https://zh.wikipedia.org/zh-tw/%E5%8D%97%E5%BA%84%E8%80%81%E8%A1%97)、[觀光署 南庄鄉](https://www.taiwan.net.tw/m1.aspx?sNo=0042291&uid=116)
- 🟡 康濟吊橋看大東河、南河匯流成中港溪（第 5 題）：[參山風景區 南庄老街](https://www.trimt-nsa.gov.tw/zh-tw/attraction/56/)
- 🟡 巴斯達隘在向天湖,芒草結驅邪,每兩年一次（第 6 題）：[維基百科 矮靈祭](https://zh.wikipedia.org/zh-tw/%E7%9F%AE%E9%9D%88%E7%A5%AD)、[維基百科 賽夏族](https://zh.wikipedia.org/zh-tw/%E8%B3%BD%E5%A4%8F%E6%97%8F)
- 🟡 青帶鳳蝶吸水習性（特殊條件）：[維基百科 青帶鳳蝶](https://zh.wikipedia.org/zh-tw/%E9%9D%92%E5%B8%B6%E9%B3%B3%E8%9D%B6)

### 三義木雕街（`sanyi`）

特殊條件「木雕小師傅」：選一塊木頭，一步一步刻出一隻動物

- 真實的順序:一、看照片,照比例畫出動物的樣子;二、選一塊大小適合的木頭,鋸出外形;三、修出粗粗的形狀(叫做「粗胚」);四、慢慢修細;五、刻羽毛或毛的紋路;六、塗白色打底,再一層一層上顏色。
- 木頭可以選樟木:有香味、不怕蟲,是三義最早用的木頭。
- 三義的老師傅吳羅松最拿手的動物是老虎;三義也做過很多賣到國外的木頭鴨子,這兩種很適合當選項。
- 雕刻刀很利,畫面裡由老師傅拿刀,玩家選木頭、選順序、磨光、上色。

來源：

- 🟢 吳進寶撿枯木加工當擺飾,日本人喜歡,一九一八年開始生產（介紹）：[觀光署 三義木雕博物館](https://www.taiwan.net.tw/m1.aspx?sNo=0001110&id=2196)、[客家文化資產數位網 三義木雕](https://hch.hakka.gov.tw/reportdetail.asp?MenuID=9&SubID=27&ArID=1096&pageNums=3)
- 🟢 街上木雕店林立;佛像、大型動物、人物雕刻（介紹）：[維基百科 三義鄉](https://zh.wikipedia.org/zh-tw/%E4%B8%89%E7%BE%A9%E9%84%89_%28%E8%87%BA%E7%81%A3%29)、[三義木雕博物館 三義木雕源流](https://wood.mlc.gov.tw/video/Details.aspx?Parser=17,5,76,,,,102)
- 🟡 用鐵棒戳地聞樟樹香味找樹頭;樟樹頭是煉樟腦留下的（第 1 題、第 2 題）：[客家文化資產數位網 三義木雕](https://hch.hakka.gov.tw/reportdetail.asp?MenuID=9&SubID=27&ArID=1096&pageNums=3)
- 🟡 樟木芳香、抗蟲害、耐水溼,可以做家具、造船、雕刻;可提煉樟腦（第 2 題、第 3 題）：[維基百科 樟樹](https://zh.wikipedia.org/zh-tw/%E6%A8%9F%E6%A8%B9)
- 🟡 館內屏風用甲蟲幼蟲咬過的木頭切片做成,蛹道變成凹槽（第 4 題）：[三義木雕博物館 三義木雕源流](https://wood.mlc.gov.tw/video/Details.aspx?Parser=17,5,76,,,,102)
- 🟡 三義是冬天天氣的分界,冬季多霧稱霧鄉（第 5 題）：[維基百科 三義鄉](https://zh.wikipedia.org/zh-tw/%E4%B8%89%E7%BE%A9%E9%84%89_%28%E8%87%BA%E7%81%A3%29)
- 🟡 木雕順序:樣圖、鋸外形、粗胚、細修、刻羽毛、打底上色(野鳥木雕的做法)（第 6 題、特殊條件）：[國立自然科學博物館 好好玩的野鳥木雕](https://epub.nmns.edu.tw/d349-1/)
- 🟡 吳羅松擅長刻老虎;樟樹頭是最早的材料;木鴨外銷（特殊條件）：[客家文化資產數位網 三義木雕](https://hch.hakka.gov.tw/reportdetail.asp?MenuID=9&SubID=27&ArID=1096&pageNums=3)、[三義木雕博物館 三義木雕源流](https://wood.mlc.gov.tw/video/Details.aspx?Parser=17,5,76,,,,102)

### 高美濕地（`gaomei`）

特殊條件「風車與夕陽」：等太陽落到兩座風車中間，拍一張照

- 從岸上看,夕陽、風力發電的大風車和紅白燈塔可以一起入鏡。
- 畫面裡人要站在木棧道上,不走進草叢。

來源：

- 🟢 大甲溪出海口;原本是海水浴場,築沙堤後淤積成濕地（介紹、第 1 題、第 6 題）：[水利署電子報 高美濕地](https://www.wra.gov.tw/epaper/Article_Detail.aspx?s=4884&n=30173)、[維基百科 高美濕地](https://zh.wikipedia.org/zh-tw/%E9%AB%98%E7%BE%8E%E6%BF%95%E5%9C%B0)
- 🟢 棧道六百九十一公尺,讓遊客不踩踏濕地;全台最大的雲林莞草草澤（第 2 題、第 3 題）：[臺中市政府 木棧道落成](https://www.taichung.gov.tw/952424/post)、[維基百科 高美濕地](https://zh.wikipedia.org/zh-tw/%E9%AB%98%E7%BE%8E%E6%BF%95%E5%9C%B0)
- 🟢 燈塔紅白橫紋、八角形（第 4 題）：[觀光署 高美燈塔](https://www.taiwan.net.tw/m1.aspx?id=a12-00216&sno=0001016)、[童樂Q臺中 高美溼地](https://kidsfun.tc.edu.tw/export/sites/TCKids/themeArea/bilingualCity/route12/content04/index.html)
- 🟢 招潮蟹、彈塗魚、風車和夕陽（介紹、第 6 題、特殊條件）：[童樂Q臺中 高美溼地](https://kidsfun.tc.edu.tw/export/sites/TCKids/themeArea/bilingualCity/route12/content04/index.html)、[水利署電子報 高美濕地](https://www.wra.gov.tw/epaper/Article_Detail.aspx?s=4884&n=30173)
- 🟡 退潮時招潮蟹出來覓食(一般習性)（第 5 題）：[童樂Q臺中 高美溼地](https://kidsfun.tc.edu.tw/export/sites/TCKids/themeArea/bilingualCity/route12/content04/index.html)

### 逢甲夜市（`fengchia`）

特殊條件「雞排攤小幫手」：記住 5 位客人點的東西，全部送對

- 五位客人的點單(由少到多,每張都不一樣):一、原味雞排;二、小辣雞排,要切;三、海苔粉雞排加珍珠奶茶;四、起司雞排,不要切,加珍珠奶茶;五、大辣雞排,要切,加冰紅茶。答案就是照客人說的送,一項都不能換。
- 真實的選擇:辣粉分小辣、中辣、大辣;口味有五香粉、海苔粉、芥末粉、蜜汁、包起司;可以整片裝在防油紙袋裡,也可以先切開。
- 做法:雞胸肉先醃,裹地瓜粉或麵包粉,下鍋油炸,最後灑胡椒鹽。炸的動作由老闆做,玩家負責記和送。
- 送錯了就請客人再說一次,不扣分。

來源：

- 🟢 一九六三年逢甲大學搬來後發展成夜市;舊名文華夜市(文華路)（介紹、第 1 題、第 2 題）：[臺中市經濟發展局 逢甲觀光夜市](https://www.economic.taichung.gov.tw/1008239/post)、[維基百科 逢甲夜市](https://zh.wikipedia.org/zh-tw/%E9%80%A2%E7%94%B2%E5%A4%9C%E5%B8%82)
- 🟢 以創意美食和流行服飾吸引年輕人（介紹、第 3 題）：[臺中市經濟發展局 逢甲觀光夜市](https://www.economic.taichung.gov.tw/1008239/post)、[維基百科 逢甲夜市](https://zh.wikipedia.org/zh-tw/%E9%80%A2%E7%94%B2%E5%A4%9C%E5%B8%82)
- 🟡 雞排的做法、口味、辣度、切或不切（第 4 題、特殊條件）：[維基百科 香雞排](https://zh.wikipedia.org/zh-tw/%E9%A6%99%E9%9B%9E%E6%8E%92)
- 🟡 珍珠用樹薯澱粉做;樹薯有長圓柱形的塊根（第 5 題、特殊條件）：[維基百科 木薯](https://zh.wikipedia.org/zh-tw/%E6%9C%A8%E8%96%AF)、[維基百科 粉圓](https://zh.wikipedia.org/zh-tw/%E7%B2%89%E5%9C%93)、[維基百科 珍珠奶茶](https://zh.wikipedia.org/zh-tw/%E7%8F%8D%E7%8F%A0%E5%A5%B6%E8%8C%B6)
- 🟡 筏子溪的名字來自竹筏;平地河川,河床寬淺,流經西屯區（第 6 題）：[維基百科 筏子溪](https://zh.wikipedia.org/zh-tw/%E7%AD%8F%E5%AD%90%E6%BA%AA)

### 彩虹眷村（`rainbow`）

特殊條件「彩色牆畫家」：在一面空白的牆上，畫出自己設計的圖

- 黃爺爺的畫法:不打草稿、想到什麼畫什麼;顏色很鮮豔;圖案多半是人物、動物(例如貓熊團團、圓圓)、卡通明星,臉上的表情很有趣。
- 可以給玩家的圖章:圓圓的人臉、小鳥、貓、貓熊、花、星星、彩色條紋;文字圖章用真的標語:「出入平安」、「大家有福氣」、「感恩的心」。
- 要說清楚:玩家畫的是另外準備的空白牆,不是在爺爺的畫上面畫。真實參觀時不可以在牆上塗寫。
- 二〇二二年牆面曾經被人塗壞,整修後在二〇二三年重新開放,現在有些圖是後來的人一起畫的,所以不要寫「全部都是爺爺畫的」。黃爺爺在二〇二四年過世,介紹用過去的說法比較適合。

來源：

- 🟢 老房子因為都市重劃要拆,黃永阜在屋頂、牆面、地上作畫;師生發起搶救,市政府改成公園保留（介紹、第 2 題、第 5 題、特殊條件）：[退輔會榮光雙周刊 彩虹眷村](https://epaper.vac.gov.tw/zh-tw/C/2435%7C5/29579/1/Publish.htm)、[靜宜大學 南屯彩虹眷村](https://newsplus.pu.edu.tw/p/406-1120-67005,r11.php?Lang=zh-tw)、[維基百科 彩虹眷村](https://zh.wikipedia.org/zh-tw/%E5%BD%A9%E8%99%B9%E7%9C%B7%E6%9D%91)
- 🟡 不打草稿、清晨四點起床、題材、牆上的標語（第 1 題、第 4 題、特殊條件）：[退輔會榮光雙周刊 彩虹眷村](https://epaper.vac.gov.tw/zh-tw/C/2435%7C5/29579/1/Publish.htm)
- 🟢 眷村是給軍人和眷屬住的;彩虹眷村由九位老兵自己蓋（第 3 題）：[退輔會榮光雙周刊 彩虹眷村](https://epaper.vac.gov.tw/zh-tw/C/2435%7C5/29579/1/Publish.htm)、[維基百科 彩虹眷村](https://zh.wikipedia.org/zh-tw/%E5%BD%A9%E8%99%B9%E7%9C%B7%E6%9D%91)、[維基百科 眷村](https://zh.wikipedia.org/zh-tw/%E7%9C%B7%E6%9D%91)
- 🟡 彩虹出現在背對太陽的方向（第 6 題）：[維基百科 彩虹](https://zh.wikipedia.org/zh-tw/%E5%BD%A9%E8%99%B9)
- 🟢 二〇二二年整修,二〇二三年重新開放（特殊條件）：[靜宜大學 南屯彩虹眷村](https://newsplus.pu.edu.tw/p/406-1120-67005,r11.php?Lang=zh-tw)、[維基百科 彩虹眷村](https://zh.wikipedia.org/zh-tw/%E5%BD%A9%E8%99%B9%E7%9C%B7%E6%9D%91)

### 武陵農場（`wuling`）

特殊條件「鉤吻鮭領航員」：完成招牌玩法「櫻花鉤吻鮭往上游」

- 遊戲裡三個選擇都查過,是對的:拆開的水壩(魚過得去)、樹蔭下的冷水(夏天不能超過攝氏十七度)、清清的水和小石頭(十月到十一月生蛋,用砂石蓋住)。
- 路上吃的小蟲也對:牠主要吃水裡的昆蟲,也吃掉到水面的蟲。
- 可以多加的一句話:生蛋的時候水要更冷,大約攝氏十二度以下。
- 真實的地方不能下水,也不能釣魚或餵魚,只能在步道和觀景的地方看。

來源：

- 🟢 冰河時期來到台灣,河川改變後被留在大甲溪上游,成為陸封型（介紹、第 1 題）：[林業及自然保育署 臺灣櫻花鉤吻鮭野生動物保護區](https://www.forest.gov.tw/0007996)、[維基百科 櫻花鉤吻鮭](https://zh.wikipedia.org/zh-tw/%E8%87%BA%E7%81%A3%E6%AB%BB%E8%8A%B1%E9%89%A4%E5%90%BB%E9%AE%AD)
- 🟢 怕熱,夏天水溫上限約攝氏十七度,生蛋時十二度（第 2 題、特殊條件）：[科技大觀園 拆除攔沙壩](https://scitechvista.nat.gov.tw/Article/C000003/detail?ID=50da5639-fe68-402a-b681-ede7d90e714f)、[維基百科 櫻花鉤吻鮭](https://zh.wikipedia.org/zh-tw/%E8%87%BA%E7%81%A3%E6%AB%BB%E8%8A%B1%E9%89%A4%E5%90%BB%E9%AE%AD)
- 🟢 一九九九到二〇〇一年拆除武陵一帶四座攔砂壩,魚的數量增加（第 3 題、特殊條件）：[林業及自然保育署 臺灣櫻花鉤吻鮭野生動物保護區](https://www.forest.gov.tw/0007996)、[科技大觀園 拆除攔沙壩](https://scitechvista.nat.gov.tw/Article/C000003/detail?ID=50da5639-fe68-402a-b681-ede7d90e714f)
- 🟡 十月到十一月生蛋,用砂石蓋住;泥沙多會讓卵死亡;吃水生昆蟲（第 4 題、特殊條件）：[科技大觀園 拆除攔沙壩](https://scitechvista.nat.gov.tw/Article/C000003/detail?ID=50da5639-fe68-402a-b681-ede7d90e714f)
- 🟡 山谷地形、賞櫻、武陵和七家灣的名字（介紹、第 5 題）：[維基百科 武陵農場](https://zh.wikipedia.org/zh-tw/%E6%AD%A6%E9%99%B5%E8%BE%B2%E5%A0%B4)
- 🟡 河烏、鉛色水鶇是水域乾淨度的指標（第 6 題）：[林業及自然保育署 臺灣櫻花鉤吻鮭野生動物保護區](https://www.forest.gov.tw/0007996)

### 谷關溫泉（`guguan`）

特殊條件「藍色小鳥在哪裡」：在樹林裡找到 4 隻黑枕藍鶲，不驚動牠們

- 黑枕藍鶲的樣子:身長約十五公分。雄鳥上半身是亮麗的天藍色,後腦有一塊黑斑,脖子前面有一條細黑線,肚子灰白色。雌鳥頭是灰藍色,背是灰褐色,沒有黑斑和黑線。
- 四隻可以這樣放:兩隻雄鳥(一隻停在樹枝上等蟲、一隻繞著樹幹飛)、一隻雌鳥在竹林裡、一隻雌鳥停在藤蔓後面。
- 線索是叫聲:很大聲、很快的「回、回、回」。牠常常停在樹枝上不動,看到小蟲飛過才衝出去抓,再停回來。
- 可以混進別的鳥當干擾:粉紅鸚嘴、小彎嘴、繡眼畫眉,真的會和牠一起找食物。
- 不驚動:走慢一點、安靜看、不靠近巢。太吵時牠只是飛到另一根樹枝,可以再找。
- 牠住在海拔一千五百公尺以下的樹林,谷關大約八百公尺,所以合理;但是沒有找到寫明「谷關有黑枕藍鶲」的公開網頁。

來源：

- 🟢 谷關在大甲溪畔的山谷,海拔約八百公尺,原是泰雅族居地;紅色的捎來吊橋接步道（介紹、第 4 題）：[觀光署 谷關風景特定區](https://www.taiwan.net.tw/m1.aspx?sNo=0001016&id=2894)、[參山國家風景區 谷關公園](https://www.trimt-nsa.gov.tw/zh-tw/attraction/79/)、[維基百科 大甲溪](https://zh.wikipedia.org/zh-tw/%E5%A4%A7%E7%94%B2%E6%BA%AA)
- 🟡 一九〇七年發現,舊名明治溫泉（第 1 題）：[維基百科 谷關溫泉](https://zh.wikipedia.org/zh-tw/%E8%B0%B7%E9%97%9C%E6%BA%AB%E6%B3%89)
- 🟡 變質岩區溫泉,雨水滲入地底被地熱加溫,沿裂隙湧出（介紹、第 2 題）：[維基百科 谷關溫泉](https://zh.wikipedia.org/zh-tw/%E8%B0%B7%E9%97%9C%E6%BA%AB%E6%B3%89)、[維基百科 台灣溫泉](https://zh.wikipedia.org/zh-tw/%E5%8F%B0%E7%81%A3%E6%BA%AB%E6%B3%89)、[維基百科 溫泉](https://zh.wikipedia.org/zh-tw/%E6%BA%AB%E6%B3%89)
- 🟡 大甲溪坡度陡、落差大,有多座水壩和電廠（第 3 題）：[維基百科 大甲溪](https://zh.wikipedia.org/zh-tw/%E5%A4%A7%E7%94%B2%E6%BA%AA)
- 🟢 捎來是部落頭目的名字;泡腳前先洗腳（第 4 題、第 5 題）：[觀光署 捎來步道](https://www.taiwan.net.tw/m1.aspx?sNo=0001016&id=A12-00399)、[參山國家風景區 捎來步道](https://www.trimt-nsa.gov.tw/zh-tw/trail/66/)、[參山國家風景區 谷關公園](https://www.trimt-nsa.gov.tw/zh-tw/attraction/79/)
- 🟢 黑枕藍鶲的外形、叫聲、習性,分布在海拔一千五百公尺以下（第 6 題、特殊條件）：[國立海洋科技博物館 黑枕藍鶲](https://mscloud.nmmst.gov.tw/chhtml/opencontenttab.aspx?tdid=229)、[教育百科 黑枕藍鶲](https://pedia.cloud.edu.tw/Entry/Detail?title=%E9%BB%91%E6%9E%95%E8%97%8D%E9%B6%B2)、[維基百科 黑枕藍鶲](https://zh.wikipedia.org/zh-tw/%E9%BB%91%E6%9E%95%E8%97%8D%E9%B6%B2)

### 鹿港老街（`lukang`）

特殊條件「九曲巷嚮導」：走出彎彎曲曲的九曲巷

- 彎巷擋東北季風(九降風),也防盜賊;「九」是很多的意思,不是真的九個彎。
- 路上可以經過:十宜樓(橫過巷子上方的空中走廊,連通兩邊的房子)、鎗樓(以前的防禦建築)、頭尾的隘門。

來源：

- 🟢 彎巷擋九降風、防盜賊;十宜樓、隘門（介紹、第 1 題、特殊條件）：[彰化旅遊資訊網 九曲巷](https://tourism.chcg.gov.tw/AttractionsContent.aspx?id=168&chk=ae014527-b19b-4800-8e66-8dad6ef88d9e&l=CN)、[觀光署兒童網 九曲巷](https://child.taiwan.net.tw/0000000106.htm)、[觀光署 九曲巷](https://www.taiwan.net.tw/m1.aspx?sNo=0001016&id=7629)
- 🟡 老街前面開店、後面臨河卸貨（介紹）：[彰化旅遊資訊網 鹿港老街](https://tourism.chcg.gov.tw/AttractionsContent.aspx?id=152&chk=a85eda86-370a-434e-b612-b04b3dc848ab)
- 🟡 半邊井留一半給沒能力挖井的人（第 2 題）：[彰化旅遊資訊網 半邊井](https://tourism.chcg.gov.tw/AttractionsContent.aspx?id=144&chk=39faddf0-c42e-4fd3-bd61-32a8202bf77e)、[彰化旅遊資訊網 鹿港老街](https://tourism.chcg.gov.tw/AttractionsContent.aspx?id=152&chk=a85eda86-370a-434e-b612-b04b3dc848ab)
- 🟢 一府二鹿三艋舺;港口泥沙淤積（第 3 題、第 4 題）：[維基百科 鹿港鎮](https://zh.wikipedia.org/zh-tw/%E9%B9%BF%E6%B8%AF%E9%8E%AE)、[彰化旅遊資訊網 鹿港老街](https://tourism.chcg.gov.tw/AttractionsContent.aspx?id=152&chk=a85eda86-370a-434e-b612-b04b3dc848ab)
- 🟡 不見天街的棚子,一九三四年拓寬時拆除（第 5 題）：[維基百科 不見天街](https://zh.wikipedia.org/zh-tw/%E4%B8%8D%E8%A6%8B%E5%A4%A9%E8%A1%97)、[維基百科 鹿港鎮](https://zh.wikipedia.org/zh-tw/%E9%B9%BF%E6%B8%AF%E9%8E%AE)
- 🟡 鳳眼糕的形狀和材料（第 6 題）：[維基百科 鳳眼糕](https://zh.wikipedia.org/zh-tw/%E9%B3%B3%E7%9C%BC%E7%B3%95)

### 八卦山大佛（`baguashan`）

特殊條件「鷹群計數員」：用望遠鏡，數出天空有幾隻灰面鵟鷹

- 灰面鵟鷹的特徵:臉灰灰的、白色喉嚨中間有一條黑線、背是棕色、肚子有一條一條的棕色橫紋。飛起來翅膀張開、不太拍,一群一起繞圈往上升(叫做「起鷹」)。
- 數量建議八到十二隻,分成兩三群。可以混進兩三隻赤腹鷹(也會在春天一起經過)當干擾。
- 季節要寫成春天:最多是三月春分前後到四月。秋天也有灰面鵟鷹往南飛,但那是在恆春半島看(所以又叫國慶鳥),八卦山是看春天北返的鷹群。
- 真實看鷹的地方:賞鷹平台、安溪寮等,早上看起飛,下午看落下來休息。用望遠鏡遠遠看,不追、不吵。
- 現在的介紹有錯:寫「秋天灰面鵟鷹會在天空盤旋」,八卦山應該是春天。

來源：

- 🟢 大佛高約二十二、二十三公尺,坐在蓮花座上,可以遠眺彰化市區;鋼筋水泥,一九六一年完工;內部六層,展示佛陀的故事（介紹、第 3 題、第 4 題）：[參山國家風景區 八卦山大佛風景區](https://www.trimt-nsa.gov.tw/zh-tw/attraction/15/)、[內政部 臺灣宗教百景 彰化八卦山大佛](https://taiwangods.moi.gov.tw/html/landscape/1_0011.aspx?i=43)、[維基百科 大佛風景區](https://zh.wikipedia.org/zh-tw/%E5%85%AB%E5%8D%A6%E5%B1%B1%E5%A4%A7%E4%BD%9B)
- 🟢 灰面鵟鷹每年三、四月北返時經過八卦山;清明鳥、南路鷹的名字（介紹、第 1 題、特殊條件）：[彰化旅遊資訊網 鷹揚八卦](https://tourism.chcg.gov.tw/AttractionsContent.aspx?id=83&chk=a080d71b-d7f4-483c-9abc-16e5bcc7b49d)、[林業及自然保育署 八卦山賞鷹](https://www.forest.gov.tw/forest-news/0069166)、[參山國家風景區 灰面鵟鷹](https://www.trimt-nsa.gov.tw/zh-tw/ecology/71/)
- 🟡 利用上升氣流升高再滑翔;外形;十月從恆春半島南下（第 2 題、特殊條件）：[維基百科 灰面鵟鷹](https://zh.wikipedia.org/zh-tw/%E7%81%B0%E9%9D%A2%E9%B5%9F%E9%B7%B9)
- 🟡 山上曾有定軍寨,地勢不高但視野好（第 5 題）：[維基百科 八卦山](https://zh.wikipedia.org/zh-tw/%E5%85%AB%E5%8D%A6%E5%B1%B1_%28%E5%BD%B0%E5%8C%96%29)
- 🟡 彰化肉圓外皮用番薯粉,先蒸再炸（第 6 題）：[維基百科 肉圓](https://zh.wikipedia.org/zh-tw/%E5%BD%B0%E5%8C%96%E8%82%89%E5%9C%93)

### 日月潭（`sunmoonlake`）

特殊條件「環湖小騎士」：騎腳踏車沿著湖邊走，停 3 站看湖

- 真實的路線(向山自行車道,約三點四公里,大多很平):水社碼頭出發 → 水社壩 → 永結橋、同心橋 → 水上自行車道 → 向山遊客中心。
- 三個停下來看湖的站:一、水社壩(看整片湖水和遠遠的慈恩塔);二、同心橋(白色的橋,造型是邵族的四手網);三、向山的懸臂式觀景台(造型是邵族的杵,伸到湖面上)。中間會騎過四百公尺長、架在水面上的車道。
- 真實的規則可以做成小提醒:水社壩是木頭路面,不能騎,要下車牽過去;兩座橋附近下坡和彎路多,要慢慢騎;全程戴安全帽。
- 每停一站,看到的湖形狀不同:北邊比較圓(日),南邊比較彎(月),中間是拉魯島。
- 現在的介紹寫「台灣最大的湖」:如果把水庫也算進去,曾文水庫比較大,所以新介紹不寫這句。

來源：

- 🟢 拉魯島在湖中央,北半部像日輪、南半部像月鉤,所以叫日月潭(也有書說是因為兩邊水的顏色不同)（介紹、特殊條件）：[觀光署 日月潭拉魯島](https://www.taiwan.net.tw/m1.aspx?sNo=0001114&id=R45)、[維基百科 日月潭](https://zh.wikipedia.org/zh-tw/%E6%97%A5%E6%9C%88%E6%BD%AD)
- 🟢 拉魯島是邵族祖靈地,不開放登島（介紹、第 1 題）：[觀光署 日月潭拉魯島](https://www.taiwan.net.tw/m1.aspx?sNo=0001114&id=R45)、[南投旅遊網 拉魯島](https://travel.nantou.gov.tw/attractions/lalu-island/)
- 🟢 追白鹿發現日月潭;族名的意思是人（第 2 題）：[日月潭國家風景區 部落旅遊](https://www.sunmoonlake.gov.tw/guides/ArticlesFull?a=44)、[維基百科 邵族](https://zh.wikipedia.org/zh-tw/%E9%82%B5%E6%97%8F)
- 🟡 為了發電建壩,從濁水溪上游引水,湖面變大、拉魯島變小（第 3 題）：[維基百科 日月潭](https://zh.wikipedia.org/zh-tw/%E6%97%A5%E6%9C%88%E6%BD%AD)
- 🟡 抽蓄發電:離峰時抽水回日月潭（第 4 題）：[維基百科 明潭發電廠](https://zh.wikipedia.org/zh-tw/%E6%98%8E%E6%BD%AD%E7%99%BC%E9%9B%BB%E5%BB%A0)、[維基百科 抽水蓄能電站](https://zh.wikipedia.org/zh-tw/%E6%8A%BD%E6%B0%B4%E8%93%84%E8%83%BD%E9%9B%BB%E7%AB%99)
- 🟢 魚池盆地溫暖溼潤、常有雲霧;紅玉的香味（第 5 題）：[農業部 明潭紅茶情](https://www.moa.gov.tw/ws.php?id=2503461)、[維基百科 台茶18號](https://zh.wikipedia.org/zh-tw/%E5%8F%B0%E8%8C%B618%E8%99%9F)
- 🟢 四手網的構造和用法;同心橋的造型（第 6 題）：[臺灣記憶 四手網與圓木船](https://tm.ncl.edu.tw/article?u=001_003_0000362568)、[日月潭自行車旅遊網 向山段](https://theme.sunmoonlake.gov.tw/ComeBikeDay/FullPage.aspx?a=324&l=1)
- 🟢 向山段的路線、景點和注意事項（特殊條件）：[日月潭自行車旅遊網 向山段](https://theme.sunmoonlake.gov.tw/ComeBikeDay/FullPage.aspx?a=324&l=1)、[日月潭自行車旅遊網 環潭路線](https://theme.sunmoonlake.gov.tw/ComeBikeDay/Articles.aspx?a=323&l=1)、[觀光署 向山自行車道](https://www.taiwan.net.tw/m1.aspx?sNo=0001016&id=A12-00369)

### 清境農場（`qingjing`）

特殊條件「牧羊小幫手」：吹哨子請牧羊犬幫忙，帶 8 隻綿羊回羊圈

- 真實的做法:牧羊人用口令和哨聲指揮。狗繞到羊群的後面或旁邊,慢慢靠近,羊就會往反方向走。
- 遊戲規則可以這樣做:狗在羊的左邊,羊就往右走;狗離太近,羊會散開;狗停下來,羊群就會自己聚在一起。帶頭的羊進羊圈,其他的羊會跟著進去。
- 哨聲可以分成三種:去左邊、去右邊、停下來(這是遊戲簡化的,不是清境真正的哨音)。
- 要注意:只慢慢走,不讓狗追落單的羊,也不咬羊、不嚇羊。曾經有民眾反映趕羊表演會讓羊害怕,農場也調整過表演方式。
- 羊可以有一兩隻「黑鼻羊」:清境養了瑞士來的瓦萊黑鼻羊,臉和膝蓋附近是黑的,很好認(膝蓋顏色是一般知識,畫之前再看照片)。

來源：

- 🟢 一九六一年成立,安置退伍軍人開墾,種溫帶水果和蔬菜,後來變成觀光農場;草原和綿羊（介紹、第 6 題）：[檔案管理局 走過一甲子的清境農場](https://www.archives.gov.tw/tw/arctw/69-1920.html)、[維基百科 清境農場](https://zh.wikipedia.org/zh-tw/%E6%B8%85%E5%A2%83%E8%BE%B2%E5%A0%B4)
- 🟢 原名見晴農場,一九六七年因空氣清新、境地優雅改名（第 1 題）：[檔案管理局 走過一甲子的清境農場](https://www.archives.gov.tw/tw/arctw/69-1920.html)、[維基百科 清境農場](https://zh.wikipedia.org/zh-tw/%E6%B8%85%E5%A2%83%E8%BE%B2%E5%A0%B4)
- 🟢 滇緬地區來的軍人和家人住在這裡,帶來雲南菜和火把節（第 2 題）：[檔案管理局 走過一甲子的清境農場](https://www.archives.gov.tw/tw/arctw/69-1920.html)、[維基百科 清境農場](https://zh.wikipedia.org/zh-tw/%E6%B8%85%E5%A2%83%E8%BE%B2%E5%A0%B4)
- 🟡 綿羊是群居、反芻動物,會跟隨帶頭的羊（第 3 題、第 5 題、特殊條件）：[維基百科 綿羊](https://zh.wikipedia.org/zh-tw/%E7%B6%BF%E7%BE%8A)
- 🟡 牧羊犬用眼神和身體的壓迫感控制羊群（第 4 題、特殊條件）：[維基百科 邊境牧羊犬](https://zh.wikipedia.org/zh-tw/%E9%82%8A%E5%A2%83%E7%89%A7%E7%BE%8A%E7%8A%AC)
- 🟢 清境有牧羊犬趕羊,用口令和哨聲;養瓦萊黑鼻羊;民眾的意見和農場的回應（特殊條件、第 4 題）：[文化部博物之島 清境綿羊秀](https://museums.moc.gov.tw/MocEntrance/Detail?activityId=beef6cfc-6cfa-4316-af13-4e131339dcbe)、[退輔會榮光雙周刊 清境農場](https://epaper.vac.gov.tw/zh-tw/C/3514%7C19/34355/1/Publish.htm)、[公共政策網路參與平臺 綿羊秀](https://join.gov.tw/idea/detail/a08c51a4-0ee9-401f-ae82-03bdd0dcee59)

### 溪頭（`xitou`）

特殊條件「竹林測量員」：比一比，找出竹林裡最高的 3 棵孟宗竹

- 孟宗竹最高大約二十八公尺,差不多九層樓。畫面可以放十到十二根,最高的三根例如十九、十八、十七公尺,其他在十到十五公尺,差距要看得出來。
- 比高度的方法:竹子的底部要對齊同一條地面線,再比頂端。站在斜坡高處的竹子看起來比較高,可以當作小陷阱,拉到同一條線上就知道了。
- 也可以數節當線索,但是節數多不一定比較高,要以頂端為準。
- 孟宗竹的樣子:又粗又直、一根一根分開長、每一節上面長兩根小枝。不能搖、不能在竹子上刻字。
- 現在的介紹有錯:寫「紅檜神木」像是還站著,溪頭神木在二〇一六年九月已經倒下,現在看到的是躺著的樹。

來源：

- 🟢 溪頭是台灣大學實驗林的一部分;大學池名字的由來和竹橋（介紹、第 2 題）：[觀光署 溪頭自然教育園區](https://www.taiwan.net.tw/m1.aspx?sNo=0001114&id=2101)、[臺大實驗林 溪頭特色景點](https://www.exfo.ntu.edu.tw/xitou/page.php?id=23)、[維基百科 溪頭自然教育園區](https://zh.wikipedia.org/zh-tw/%E6%BA%AA%E9%A0%AD%E8%87%AA%E7%84%B6%E6%95%99%E8%82%B2%E5%9C%92%E5%8D%80)
- 🟡 竹子是禾本科的草,沒有年輪,各節同時生長（第 1 題）：[維基百科 竹](https://zh.wikipedia.org/zh-tw/%E7%AB%B9)
- 🟢 神木中空,經濟價值不高所以留下來;二〇一六年倒下（第 3 題、特殊條件）：[觀光署 溪頭自然教育園區](https://www.taiwan.net.tw/m1.aspx?sNo=0001114&id=2101)、[臺大實驗林 溪頭特色景點](https://www.exfo.ntu.edu.tw/xitou/page.php?id=23)、[維基百科 溪頭自然教育園區](https://zh.wikipedia.org/zh-tw/%E6%BA%AA%E9%A0%AD%E8%87%AA%E7%84%B6%E6%95%99%E8%82%B2%E5%9C%92%E5%8D%80)
- 🟢 空中走廊架在樹冠層,有鳥、松鼠、蕨類和蘭科（第 4 題）：[觀光署 溪頭自然教育園區](https://www.taiwan.net.tw/m1.aspx?sNo=0001114&id=2101)、[臺大實驗林 溪頭特色景點](https://www.exfo.ntu.edu.tw/xitou/page.php?id=23)
- 🟡 銀杏葉四季的變化（第 5 題）：[臺大實驗林 溪頭特色景點](https://www.exfo.ntu.edu.tw/xitou/page.php?id=23)
- 🟡 孟宗竹的名字、冬筍、高度和樣子（第 6 題、特殊條件）：[維基百科 孟宗竹](https://zh.wikipedia.org/zh-tw/%E5%AD%9F%E5%AE%97%E7%AB%B9)

### 合歡山（`hehuan`）

特殊條件「高山四季師」：把合歡山四個季節的風景排好

- 順序和答案:春 → 夏 → 秋 → 冬。
- 春(四、五月):雪融了,粉紅、紅白相間的高山杜鵑開滿山坡。
- 夏(六到八月):箭竹草原最綠,開很多小野花(玉山石竹、虎杖),晚上看銀河。
- 秋(十、十一月):山坡變得黃黃的、有點安靜,巒大花楸的葉子變紅,山谷裡鋪滿雲海。
- 冬(十二到二月):箭竹和冷杉蓋上白雪,整座山變白色。
- 杜鵑有時候五、六月還在開,所以夏天的圖不要畫杜鵑,免得分不清楚。雪也不是每天都有,可以寫「有時候會下雪」。

來源：

- 🟢 玉山箭竹草原、冬天雪景、武嶺海拔三千二百七十五公尺是開車能到的最高點、可以看雲海（介紹、第 1 題）：[台灣山林悠遊網 合歡山國家森林遊樂區](https://recreation.forest.gov.tw/Forest/RA?typ_id=0300004)、[南投旅遊網 合歡山](https://travel.nantou.gov.tw/article/%E5%90%88%E6%AD%A1%E5%B1%B1%E6%AD%A5%E9%81%93/)、[維基百科 合歡山](https://zh.wikipedia.org/zh-tw/%E5%90%88%E6%AD%A1%E5%B1%B1)、[維基百科 武嶺](https://zh.wikipedia.org/zh-tw/%E6%AD%A6%E5%B6%BA)
- 🟢 海拔越高氣溫越低,每上升一百公尺約降零點六度（第 2 題）：[玉山國家公園 高山生理](https://www.ysnp.gov.tw/StaticPage/MountainSickness)、[科技大觀園 高山森林的向上遷移](https://scitechvista.nat.gov.tw/Article/c000003/detail?ID=a0921a79-deac-4130-a5f6-b166f8520553)
- 🟡 高山杜鵑葉片革質、有蠟、葉緣反捲,減少水分蒸發和禦寒;花苞要經過低溫（第 3 題）：[林業及自然保育署 高山杜鵑](https://www.forest.gov.tw/0000014/0071305)
- 🟡 國際認證暗空公園,少有光害（第 4 題）：[南投旅遊網 合歡山](https://travel.nantou.gov.tw/article/%E5%90%88%E6%AD%A1%E5%B1%B1%E6%AD%A5%E9%81%93/)
- 🟡 酒紅朱雀、岩鷚是冰河時期的孑遺物種;東峰東側曾有滑雪訓練場（第 5 題、第 6 題）：[台灣山林悠遊網 合歡東峰步道](https://recreation.forest.gov.tw/Trail/RT?tr_id=062)
- 🟢 四季的景色（特殊條件）：[南投旅遊網 合歡山](https://travel.nantou.gov.tw/article/%E5%90%88%E6%AD%A1%E5%B1%B1%E6%AD%A5%E9%81%93/)、[台灣山林悠遊網 合歡東峰步道](https://recreation.forest.gov.tw/Trail/RT?tr_id=062)、[台灣山林悠遊網 合歡山國家森林遊樂區](https://recreation.forest.gov.tw/Forest/RA?typ_id=0300004)、[維基百科 合歡山](https://zh.wikipedia.org/zh-tw/%E5%90%88%E6%AD%A1%E5%B1%B1)

### 玉山（`yushan`）

特殊條件「玉山登頂隊員」：看天氣和體力安排休息，慢慢走到山頂

- 真實的路線:塔塔加登山口(二千六百公尺左右)→ 走八點五公里 → 排雲山莊(三千四百公尺左右,住一晚)→ 走二點四公里 → 玉山主峰(三千九百五十二公尺)。
- 要做的選擇,正確答案都是「慢慢來」:一、出發前先在山下住一晚,讓身體習慣;二、走一段就休息、喝水;三、頭痛或想吐,就停下來休息,沒有好就下山;四、下大雨、打雷或颱風,就留在山莊等天氣變好,改天再上去。
- 越往上越冷,每一百公尺大約降零點六度,所以往上走要加衣服、戴帽子。
- 快到山頂有一段叫「風口」,是碎石坡,風很大又滑,要扶著旁邊的登山鋼索慢慢走。
- 下山不算失敗,可以說「懂得回頭,也是很厲害的登山隊員」。真實去爬玉山要先申請入園。

來源：

- 🟢 玉山是台灣最高的山,主峰三千九百五十二公尺,冬天冰雪期長,山頂強風（介紹）：[維基百科 玉山](https://zh.wikipedia.org/zh-tw/%E7%8E%89%E5%B1%B1)、[科技大觀園 高山森林的向上遷移](https://scitechvista.nat.gov.tw/Article/c000003/detail?ID=a0921a79-deac-4130-a5f6-b166f8520553)、[嘉義縣教育網 玉山植物林帶](https://alishan.cyc.edu.tw/1996/yushan/html/ys_sport_1e.htm)
- 🟡 布農族和鄒族的聖山;玉山名字的由來;板塊擠壓（介紹、第 1 題、第 6 題）：[維基百科 玉山](https://zh.wikipedia.org/zh-tw/%E7%8E%89%E5%B1%B1)
- 🟢 玉山圓柏在迎風處變成低矮灌木,在避風處可以長成大樹（第 2 題）：[科技大觀園 高山森林的向上遷移](https://scitechvista.nat.gov.tw/Article/c000003/detail?ID=a0921a79-deac-4130-a5f6-b166f8520553)、[嘉義縣教育網 玉山植物林帶](https://alishan.cyc.edu.tw/1996/yushan/html/ys_sport_1e.htm)
- 🟡 高山症、氧氣量、慢慢上升是最重要的預防方法（第 3 題、特殊條件）：[玉山國家公園 高山症預防](https://www.ysnp.gov.tw/StaticPage/MountainSickness)
- 🟢 植物隨高度分成五個林帶,由闊葉林變成針葉林（第 4 題）：[玉山國家公園 植物](https://www.ysnp.gov.tw/StaticPage/Plant)、[維基百科 玉山](https://zh.wikipedia.org/zh-tw/%E7%8E%89%E5%B1%B1)、[科技大觀園 高山森林的向上遷移](https://scitechvista.nat.gov.tw/Article/c000003/detail?ID=a0921a79-deac-4130-a5f6-b166f8520553)
- 🟡 布農族的大洪水故事（第 5 題）：[維基百科 布農族](https://zh.wikipedia.org/zh-tw/%E5%B8%83%E8%BE%B2%E6%97%8F)
- 🟢 登山路線、排雲山莊、風口碎石坡（特殊條件）：[玉山國家公園 玉山群峰步道注意事項](https://www.ysnp.gov.tw/Trail/7fa5c242-df1a-4a8e-bcab-32dc55b1f7b6?Tab=5)、[維基百科 排雲山莊](https://zh.wikipedia.org/zh-tw/%E6%8E%92%E9%9B%B2%E5%B1%B1%E8%8E%8A)、[維基百科 玉山](https://zh.wikipedia.org/zh-tw/%E7%8E%89%E5%B1%B1)

### 北港朝天宮（`beigang`）

特殊條件「廟會小鼓手」：跟著鑼鼓的節奏，打完一段

- 隊伍最前面的是開路鼓「金聲順」:媽祖出巡時走在前面敲鑼打鼓、帶路,樂器有鼓、大鑼、中鑼、小鑼和鈸。
- 玩法建議:鼓打重拍「咚」,鑼打「鏘」,鈸打「嚓」。節奏用簡單的「咚、咚、鏘,咚咚、咚咚、鏘」,打完一段就完成,漏拍不扣分。這段節奏是遊戲編的,不是真的曲譜。
- 真正的迎媽祖在農曆三月十九、二十日;平常天也能玩,畫成廟口的練習就好,不必說今天是廟會。
- 畫面不要讓孩子拿鞭炮。

來源：

- 🟢 拜媽祖、分靈廟遍及全台、回祖廟謁祖;香火鼎盛;木雕和龍柱（介紹）：[內政部臺灣宗教文化地圖 北港朝天宮迎媽祖](https://taiwangods.moi.gov.tw/html/cultural/3_0011.aspx?i=112)、[觀光署 北港朝天宮](https://www.taiwan.net.tw/m1.aspx?sNo=0001115&id=2249)、[維基百科 北港朝天宮](https://zh.wikipedia.org/zh-tw/%E5%8C%97%E6%B8%AF%E6%9C%9D%E5%A4%A9%E5%AE%AE)
- 🟡 蕭孝子和孝子釘的傳說,在觀音殿前石階（第 1 題）：[維基百科 北港朝天宮](https://zh.wikipedia.org/zh-tw/%E5%8C%97%E6%B8%AF%E6%9C%9D%E5%A4%A9%E5%AE%AE)
- 🟢 從湄洲朝天閣請來媽祖,改名朝天宮作紀念（第 2 題）：[觀光署 北港朝天宮](https://www.taiwan.net.tw/m1.aspx?sNo=0001115&id=2249)、[維基百科 北港朝天宮](https://zh.wikipedia.org/zh-tw/%E5%8C%97%E6%B8%AF%E6%9C%9D%E5%A4%A9%E5%AE%AE)
- 🟢 藝閣由小孩子扮演故事人物（第 3 題）：[內政部臺灣宗教文化地圖 北港朝天宮迎媽祖](https://taiwangods.moi.gov.tw/html/cultural/3_0011.aspx?i=112)、[維基百科 藝閣](https://zh.wikipedia.org/zh-tw/%E8%97%9D%E9%96%A3)
- 🟡 吃炮的意思(維基),炸虎爺、吃炮是北港習俗(內政部);二媽不吃炮（第 4 題）：[維基百科 虎爺](https://zh.wikipedia.org/zh-tw/%E8%99%8E%E7%88%BA)、[內政部臺灣宗教文化地圖 北港朝天宮迎媽祖](https://taiwangods.moi.gov.tw/html/cultural/3_0011.aspx?i=112)、[維基百科 北港朝天宮](https://zh.wikipedia.org/zh-tw/%E5%8C%97%E6%B8%AF%E6%9C%9D%E5%A4%A9%E5%AE%AE)
- 🟡 北港溪沙質土適合花生;花生地上開花、地下結果（第 5 題）：[北港鎮衛生所 關於北港](https://bgphc.yunlin.gov.tw/cp.aspx?n=3397)、[維基百科 花生](https://zh.wikipedia.org/zh-tw/%E8%8A%B1%E7%94%9F)
- 🟢 媽祖是海神,保佑航行平安（第 6 題）：[維基百科 媽祖](https://zh.wikipedia.org/zh-tw/%E5%AA%BD%E7%A5%96)、[內政部臺灣宗教文化地圖 北港朝天宮迎媽祖](https://taiwangods.moi.gov.tw/html/cultural/3_0011.aspx?i=112)
- 🟢 開路鼓金聲順在媽祖前面帶路;鑼、鼓、鈸（特殊條件）：[北港鎮衛生所 關於北港](https://bgphc.yunlin.gov.tw/cp.aspx?n=3397)、[維基百科 北港朝天宮](https://zh.wikipedia.org/zh-tw/%E5%8C%97%E6%B8%AF%E6%9C%9D%E5%A4%A9%E5%AE%AE)

### 古坑華山咖啡（`gukeng`）

特殊條件「咖啡小農」：把白花、紅果、咖啡豆、一杯咖啡排好

- 排的順序(樹上到杯子):1 白花 → 2 綠色的小果實 → 3 紅色的成熟果實 → 4 去掉果皮、曬乾的生豆(顏色淺)→ 5 烘焙過的咖啡豆(深咖啡色)→ 6 磨成粉、沖成一杯咖啡。
- 只排 4 張時用:白花 → 紅果 → 咖啡豆 → 一杯咖啡。
- 白花:小小的白色花,有像茉莉花的香味,長在枝條上。紅果:橢圓形,大約一點五公分長,裡面通常有兩粒種子。
- 生豆要經過烘焙才會變成深咖啡色、有咖啡香。曬豆子時要常常翻動,才會乾得均勻。

來源：

- 🟢 古坑日治時期開始種咖啡,被稱為台灣咖啡的原鄉;山路沿途有很多咖啡館（介紹）：[農業部 古坑鄉華山地區](https://www.moa.gov.tw/ws.php?id=13087)、[食農教育資訊整合平臺 咖啡](https://fae.moa.gov.tw/map/food_item.php?type=AS02&id=181&local_id=182)、[維基百科 古坑咖啡](https://zh.wikipedia.org/zh-tw/%E5%8F%A4%E5%9D%91%E5%92%96%E5%95%A1)
- 🟡 咖啡豆是果實裡的種子,通常兩粒,一面平一面圓（第 1 題）：[維基百科 咖啡豆](https://zh.wikipedia.org/zh-tw/%E5%92%96%E5%95%A1%E8%B1%86)、[維基百科 咖啡樹](https://zh.wikipedia.org/zh-tw/%E5%92%96%E5%95%A1%E6%A8%B9)
- 🟢 果實由綠轉黃再轉紅,成熟是紅色（第 2 題）：[食農教育資訊整合平臺 咖啡](https://fae.moa.gov.tw/map/food_item.php?type=AS02&id=181&local_id=182)、[維基百科 咖啡樹](https://zh.wikipedia.org/zh-tw/%E5%92%96%E5%95%A1%E6%A8%B9)
- 🟡 種別的樹幫咖啡遮太陽;吊酒精引誘咖啡蟲（第 3 題、第 4 題）：[食農教育資訊整合平臺 咖啡](https://fae.moa.gov.tw/map/food_item.php?type=AS02&id=181&local_id=182)
- 🟢 北回歸線附近,日照雨量充足,試種後品質最好,御用咖啡（第 5 題）：[食農教育資訊整合平臺 咖啡](https://fae.moa.gov.tw/map/food_item.php?type=AS02&id=181&local_id=182)、[慢遊雲林 圖南咖啡故事館](https://tour.yunlin.gov.tw/mainssl/modules/MySpace/BlogInfo.php?xmlid=1037180)
- 🟢 九二一地震後居民想起從前的咖啡,重新種植（第 6 題）：[農業部 古坑鄉華山地區](https://www.moa.gov.tw/ws.php?id=13087)、[食農教育資訊整合平臺 咖啡](https://fae.moa.gov.tw/map/food_item.php?type=AS02&id=181&local_id=182)、[維基百科 古坑咖啡](https://zh.wikipedia.org/zh-tw/%E5%8F%A4%E5%9D%91%E5%92%96%E5%95%A1)
- 🟢 白花、紅果、去皮乾燥、烘焙、研磨（特殊條件）：[食農教育資訊整合平臺 咖啡](https://fae.moa.gov.tw/map/food_item.php?type=AS02&id=181&local_id=182)、[維基百科 咖啡樹](https://zh.wikipedia.org/zh-tw/%E5%92%96%E5%95%A1%E6%A8%B9)、[維基百科 咖啡豆](https://zh.wikipedia.org/zh-tw/%E5%92%96%E5%95%A1%E8%B1%86)、[維基百科 阿拉比卡咖啡](https://zh.wikipedia.org/zh-tw/%E9%98%BF%E6%8B%89%E6%AF%94%E5%8D%A1%E5%92%96%E5%95%A1)

### 阿里山（`alishan`）

特殊條件「雲海日出」：坐小火車上山，等太陽從雲海升起來的那一刻

- 火車:坐祝山線到祝山站,是台灣海拔最高的火車站(兩千四百五十一公尺)。
- 林鐵官方說不一定每天都看得到日出,要看天氣;遊戲裡一定看得到,可以加一句說明。
- 雲海:人站在比雲高的地方往下看。

來源：

- 🟢 嘉義站三十公尺到阿里山站兩千兩百一十六公尺,經過三種林相;祝山站最高（介紹、第 5 題、特殊條件）：[台灣山林悠遊網 阿里山林業鐵路](https://recreation.forest.gov.tw/Forestry/FR?typ_id=0900041)、[維基百科 阿里山林業鐵路](https://zh.wikipedia.org/zh-tw/%E9%98%BF%E9%87%8C%E5%B1%B1%E6%9E%97%E6%A5%AD%E9%90%B5%E8%B7%AF)
- 🟢 為運木材而建,一九一二年;獨立山螺旋路線（第 1 題、第 2 題）：[林鐵及文資處 沿線各站](https://afrch.forest.gov.tw/0000051)、[維基百科 阿里山林業鐵路](https://zh.wikipedia.org/zh-tw/%E9%98%BF%E9%87%8C%E5%B1%B1%E6%9E%97%E6%A5%AD%E9%90%B5%E8%B7%AF)、[台灣山林悠遊網 阿里山林業鐵路](https://recreation.forest.gov.tw/Forestry/FR?typ_id=0900041)
- 🟢 阿里山五奇（介紹、第 3 題）：[台灣山林悠遊網 阿里山](https://recreation.forest.gov.tw/forest/ra?typ_id=0500001)、[維基百科 阿里山國家森林遊樂區](https://zh.wikipedia.org/zh-tw/%E9%98%BF%E9%87%8C%E5%B1%B1%E5%9C%8B%E5%AE%B6%E6%A3%AE%E6%9E%97%E9%81%8A%E6%A8%82%E5%8D%80)
- 🟡 紅檜是台灣特有種（第 4 題）：[維基百科 紅檜](https://zh.wikipedia.org/zh-tw/%E7%B4%85%E6%AA%9C)
- 🟢 開車時間隨日出調整,不一定看得到日出（第 5 題、特殊條件）：[林鐵及文資處 常見問答](https://afrch.forest.gov.tw/faqs)、[維基百科 阿里山林業鐵路](https://zh.wikipedia.org/zh-tw/%E9%98%BF%E9%87%8C%E5%B1%B1%E6%9E%97%E6%A5%AD%E9%90%B5%E8%B7%AF)
- 🟡 鄒族、達邦、特富野、庫巴（第 6 題）：[維基百科 鄒族](https://zh.wikipedia.org/zh-tw/%E9%84%92%E6%97%8F)、[維基百科 阿里山國家森林遊樂區](https://zh.wikipedia.org/zh-tw/%E9%98%BF%E9%87%8C%E5%B1%B1%E5%9C%8B%E5%AE%B6%E6%A3%AE%E6%9E%97%E9%81%8A%E6%A8%82%E5%8D%80)

### 奮起湖（`fenqihu`）

特殊條件「鐵路便當師」：把菜擺進便當盒，蓋子要蓋得起來

- 便當的主角:古早味滷雞腿或炸排骨,二選一(雞腿最有代表性,以前以一整隻雞腿出名)。
- 盒子畫成圓角的鐵便當盒,底下先鋪白飯。
- 其他小格子的配菜(青菜、筍子、蛋、醃蘿蔔等)可以自由決定,沒有規定的標準菜色,不要寫成「真正的奮起湖便當一定有什麼」。
- 拼法:雞腿最大,先放;再放配菜;全部不超出盒子,蓋子蓋得起來就完成。
- 故事:中午蒸汽火車停下來加水加煤,要在火車開走前把便當準備好(不用真的倒數計時)。

來源：

- 🟢 奮起湖沒有湖,三面環山像畚箕,台語稱盆地為湖;山坡上的老街（介紹、第 1 題）：[台灣山林悠遊網 阿里山林業鐵路](https://recreation.forest.gov.tw/Forestry/FR?typ_id=0900041)、[維基百科 奮起湖](https://zh.wikipedia.org/zh-tw/%E5%A5%AE%E8%B5%B7%E6%B9%96)、[觀光署 奮起湖風景區](https://www.taiwan.net.tw/m1.aspx?sNo=0001016&id=C100_437)
- 🟢 蒸汽火車加水加煤、正好中午,形成便當文化（第 2 題）：[觀光署 奮起湖風景區](https://www.taiwan.net.tw/m1.aspx?sNo=0001016&id=C100_437)、[阿里山國家風景區管理處 奮起湖便當節](https://admin.taiwan.net.tw/ali-nsa/NewsAli/News?a=669&id=24929&p=4)、[維基百科 奮起湖](https://zh.wikipedia.org/zh-tw/%E5%A5%AE%E8%B5%B7%E6%B9%96)
- 🟡 畚箕湖改名奮起湖,因為發音相近、原名不雅（第 3 題）：[維基百科 奮起湖](https://zh.wikipedia.org/zh-tw/%E5%A5%AE%E8%B5%B7%E6%B9%96)、[維基百科 中和村_(竹崎鄉)](https://zh.wikipedia.org/zh-tw/%E4%B8%AD%E5%92%8C%E6%9D%91_%28%E7%AB%B9%E5%B4%8E%E9%84%89%29)
- 🟢 鐵路為了運檜木等木材而建（第 4 題）：[觀光署 奮起湖風景區](https://www.taiwan.net.tw/m1.aspx?sNo=0001016&id=C100_437)、[維基百科 阿里山林業鐵路](https://zh.wikipedia.org/zh-tw/%E9%98%BF%E9%87%8C%E5%B1%B1%E6%9E%97%E6%A5%AD%E9%90%B5%E8%B7%AF)
- 🟡 奮起湖有四方竹(林業署);竹稈略呈方形(維基)（第 5 題）：[台灣山林悠遊網 阿里山林業鐵路](https://recreation.forest.gov.tw/Forestry/FR?typ_id=0900041)、[維基百科 四方竹](https://zh.wikipedia.org/zh-tw/%E5%9B%9B%E6%96%B9%E7%AB%B9)
- 🟡 舊木造車庫改成蒸汽火車展示場（第 6 題）：[維基百科 奮起湖車站](https://zh.wikipedia.org/zh-tw/%E5%A5%AE%E8%B5%B7%E6%B9%96%E8%BB%8A%E7%AB%99)
- 🟢 便當有滷雞腿、炸排骨;大型鐵盒便當（特殊條件）：[阿里山國家風景區管理處 奮起湖便當節](https://admin.taiwan.net.tw/ali-nsa/NewsAli/News?a=669&id=24929&p=4)、[維基百科 奮起湖便當](https://zh.wikipedia.org/zh-tw/%E5%A5%AE%E8%B5%B7%E6%B9%96%E4%BE%BF%E7%95%B6)

### 嘉義文化路夜市（`chiayi`）

特殊條件「夜市算帳王」：幫老闆算對要找 5 位客人多少錢

- 一共 5 位客人,每位都是「付的錢 − 東西的價錢 = 要找的錢」。價錢是遊戲設定的,不是真的店家價目。
- 1 火雞肉飯一碗 40 元,付 50 元 → 找 10 元。
- 2 火雞肉飯 40 元 + 豆花 35 元 = 75 元,付 100 元 → 找 25 元。
- 3 粿仔湯 45 元,付 100 元 → 找 55 元。
- 4 火雞肉飯 2 碗 80 元 + 綠豆湯 30 元 = 110 元,付 200 元 → 找 90 元。
- 5 砂鍋魚頭 120 元 + 火雞肉飯 40 元 = 160 元,付 500 元 → 找 340 元。
- 每位給 3~4 組零錢讓玩家挑,算錯可以重選。夜市真的有的東西:火雞肉飯、粿仔湯、砂鍋魚頭、米糕、蚵仔煎、綠豆湯、豆花。

來源：

- 🟡 文化路晚上七點到十一點是行人徒步區,在噴水圓環旁;夜市小吃（介紹、第 3 題、特殊條件）：[維基百科 文化路夜市](https://zh.wikipedia.org/zh-tw/%E6%96%87%E5%8C%96%E8%B7%AF%E5%A4%9C%E5%B8%82)、[維基百科 中央七彩噴水池](https://zh.wikipedia.org/zh-tw/%E4%B8%AD%E5%A4%AE%E4%B8%83%E5%BD%A9%E5%99%B4%E6%B0%B4%E6%B1%A0)
- 🟢 火雞肉飯的做法;戰後美軍帶來火雞,體型大、價格低（介紹、第 1 題、第 2 題）：[嘉義市觀光旅遊網 火雞肉飯的起源](https://travel.chiayi.gov.tw/StaticPage/TurkeyRiceOrigin)、[維基百科 嘉義火雞肉飯](https://zh.wikipedia.org/zh-tw/%E5%98%89%E7%BE%A9%E7%81%AB%E9%9B%9E%E8%82%89%E9%A3%AF)
- 🟡 火雞原產北美洲（第 2 題）：[維基百科 火雞](https://zh.wikipedia.org/zh-tw/%E7%81%AB%E9%9B%9E)
- 🟡 桃城、桃仔尾的由來（第 4 題）：[維基百科 中央七彩噴水池](https://zh.wikipedia.org/zh-tw/%E4%B8%AD%E5%A4%AE%E4%B8%83%E5%BD%A9%E5%99%B4%E6%B0%B4%E6%B1%A0)、[維基百科 嘉義市](https://zh.wikipedia.org/zh-tw/%E5%98%89%E7%BE%A9%E5%B8%82)
- 🟡 噴水池中央是投手吳明捷的雕像（第 5 題）：[維基百科 中央七彩噴水池](https://zh.wikipedia.org/zh-tw/%E4%B8%AD%E5%A4%AE%E4%B8%83%E5%BD%A9%E5%99%B4%E6%B0%B4%E6%B1%A0)
- 🟡 諸羅來自洪雅族的諸羅山社,乾隆改名嘉義（第 6 題）：[維基百科 嘉義市](https://zh.wikipedia.org/zh-tw/%E5%98%89%E7%BE%A9%E5%B8%82)

### 東石漁人碼頭（`dongshi`）

特殊條件「蚵架小幫手」：等潮水退了，把蚵串掛滿一排蚵架

- 看水位:潮水慢慢退,蚵架的木樁和橫桿露出水面後,才可以走過去。退潮前只能等,不扣分。
- 蚵串的樣子:一條繩子串著 6~8 個舊蚵殼,蚵殼中間鑽了洞。一串一串直直垂掛在橫桿上,串和串之間要留空隙,水才流得過去。
- 一排蚵架掛滿(例如 8 串)就完成。
- 中秋過後放蚵苗,清明過後開始採收,一直到中秋。遊戲任何一天都可以掛,不用標季節。
- 海灘上的蚵架要看潮汐,漂在海上的蚵棚不用;畫面請畫海灘上的固定蚵架。

來源：

- 🟢 海上蚵棚、夕陽（介紹）：[雲嘉南濱海國家風景區 東石漁人碼頭](https://www.swcoast-nsa.gov.tw/zh-tw/attraction/details/35)、[嘉義縣文化觀光局 東石漁人碼頭](https://tbocc.cyhg.gov.tw/Sight_Content.aspx?n=100317&s=513724)
- 🟢 海水平靜適合養蚵,東石是蚵仔產地;外傘頂洲是屏障（介紹）：[食農教育資訊整合平臺 蚵](https://fae.moa.gov.tw/map/food_item.php?type=AS02&id=177&local_id=178)、[維基百科 外傘頂洲](https://zh.wikipedia.org/zh-tw/%E5%A4%96%E5%82%98%E9%A0%82%E6%B4%B2)
- 🟢 蚵仔吃浮游生物和藻類（第 1 題）：[食農教育資訊整合平臺 蚵](https://fae.moa.gov.tw/map/food_item.php?type=AS02&id=177&local_id=178)、[維基百科 牡蠣](https://zh.wikipedia.org/zh-tw/%E7%89%A1%E8%A0%A3)
- 🟢 把蚵殼串起來養蚵;幼蟲會固定在硬的東西上（第 2 題）：[食農教育資訊整合平臺 蚵](https://fae.moa.gov.tw/map/food_item.php?type=AS02&id=177&local_id=178)、[維基百科 牡蠣](https://zh.wikipedia.org/zh-tw/%E7%89%A1%E8%A0%A3)
- 🟡 海灘蚵架等退潮採收;用孟宗竹做蚵棚;泡水吐沙;剖蚵比賽（第 3 題、第 5 題、第 6 題、特殊條件）：[食農教育資訊整合平臺 蚵](https://fae.moa.gov.tw/map/food_item.php?type=AS02&id=177&local_id=178)
- 🟡 外傘頂洲由濁水溪泥沙堆成,沙變少而縮小（第 4 題）：[維基百科 外傘頂洲](https://zh.wikipedia.org/zh-tw/%E5%A4%96%E5%82%98%E9%A0%82%E6%B4%B2)

### 安平古堡（`anping`）

特殊條件「古堡修復員」：照形狀，把古堡缺掉的牆補回去

- 牆的樣子:紅磚一層一層疊,磚縫是灰白色的灰漿(糯米、糖水、蚵殼灰、沙),牆上可以畫老榕樹的根。
- 拼的形狀可以用真的城堡構造:長方形的牆段、城角往外突出的尖角稜堡、牆中間突出的半圓形堡壘、方形的門洞。
- 給 5~6 塊缺口,每一塊形狀不同,放對就卡住,放錯會彈回來。
- 補一句真實的說明:真正的古蹟殘牆只會保護,不會隨便補成新的,所以遊戲是「在圖上把城堡拼回來」。
- 現在的紅磚高台是日治時期蓋的,不是荷蘭時代的,拼的主角請用南邊的舊城牆。

來源：

- 🟢 荷蘭人一六二四年起蓋熱蘭遮城;外城南面磚牆是當時的遺跡;老榕盤根;高台是日治時期重建（介紹、特殊條件）：[觀光多媒體開放資料 安平古堡](https://media.taiwan.net.tw/zh-tw/portal/travel/details/attraction_395000000a_000671)、[維基百科 安平古堡](https://zh.wikipedia.org/zh-tw/%E5%AE%89%E5%B9%B3%E5%8F%A4%E5%A0%A1)、[教育百科 安平古堡](https://pedia.cloud.edu.tw/Entry/Detail/?title=%E5%AE%89%E5%B9%B3%E5%8F%A4%E5%A0%A1&search=%E5%B4%81)
- 🟢 糯米汁、糖水、蚵殼灰黏磚（第 1 題、特殊條件）：[農業知識入口網 安平古堡與赤崁樓的故事](https://kmweb.moa.gov.tw/theme_data.php?theme=news&sub_theme=agri_life&id=55119)、[維基百科 安平古堡](https://zh.wikipedia.org/zh-tw/%E5%AE%89%E5%B9%B3%E5%8F%A4%E5%A0%A1)
- 🟢 荷蘭人為了和明國、日本貿易來台;船隻停泊和轉運站（第 2 題）：[維基百科 安平古堡](https://zh.wikipedia.org/zh-tw/%E5%AE%89%E5%B9%B3%E5%8F%A4%E5%A0%A1)、[農業知識入口網 安平古堡與赤崁樓的故事](https://kmweb.moa.gov.tw/theme_data.php?theme=news&sub_theme=agri_life&id=55119)
- 🟢 四角稜堡放大砲（第 3 題、特殊條件）：[農業知識入口網 安平古堡與赤崁樓的故事](https://kmweb.moa.gov.tw/theme_data.php?theme=news&sub_theme=agri_life&id=55119)、[維基百科 安平古堡](https://zh.wikipedia.org/zh-tw/%E5%AE%89%E5%B9%B3%E5%8F%A4%E5%A0%A1)、[臺南文史研究資料庫 安平古堡與赤崁樓遺蹟考](https://tainanstudy.nmth.gov.tw/article/detail/271/read)
- 🟢 台江內海因河流改道和泥沙淤積變成陸地（第 4 題）：[觀光多媒體開放資料 安平古堡](https://media.taiwan.net.tw/zh-tw/portal/travel/details/attraction_395000000a_000671)、[維基百科 台江內海](https://zh.wikipedia.org/zh-tw/%E5%8F%B0%E6%B1%9F%E5%85%A7%E6%B5%B7)
- 🟡 劍獅是避邪物,多在安平民宅門簷（第 5 題）：[維基百科 劍獅](https://zh.wikipedia.org/zh-tw/%E5%8A%8D%E7%8D%85)
- 🟢 沈葆楨取城磚蓋億載金城（第 6 題）：[維基百科 安平古堡](https://zh.wikipedia.org/zh-tw/%E5%AE%89%E5%B9%B3%E5%8F%A4%E5%A0%A1)、[教育百科 安平古堡](https://pedia.cloud.edu.tw/Entry/Detail/?title=%E5%AE%89%E5%B9%B3%E5%8F%A4%E5%A0%A1&search=%E5%B4%81)

### 赤崁樓（`chikan`）

特殊條件「石龜點名員」：數出院子裡有幾隻背著石碑的石龜

- 答案是九座。四座漢文、四座滿文、一座滿漢合刻。
- 石碑是清朝平定林爽文事件後立的(乾隆五十三年,一七八八年),一九六〇年從大南門城搬到這裡。
- 石龜的正式名字是「贔屭」(ㄅㄧˋ ㄒㄧˋ),傳說是龍的九個孩子之一,喜歡背重的東西。

來源：

- 🟢 一六五三年荷蘭人建普羅民遮城,上面的樓閣是清朝加蓋;又叫紅毛樓（介紹、第 1 題、第 4 題）：[維基百科 赤崁樓](https://zh.wikipedia.org/zh-tw/%E8%B5%A4%E5%B4%81%E6%A8%93)、[臺灣文學虛擬博物館 文學小封神](https://tlvm.nmtl.gov.tw/zh/Travel/TravelRouteCont?Routeid=76)
- 🟢 九座贔屭碑,四漢文、四滿文、一合刻;龍生九子（介紹、第 2 題、第 3 題、特殊條件）：[臺灣文學虛擬博物館 文學小封神](https://tlvm.nmtl.gov.tw/zh/Travel/TravelRouteCont?Routeid=76)、[維基百科 赤崁樓](https://zh.wikipedia.org/zh-tw/%E8%B5%A4%E5%B4%81%E6%A8%93)
- 🟢 一八八六年沈受謙為振興文教建文昌閣、蓬壺書院（第 5 題）：[臺灣文學虛擬博物館 文學小封神](https://tlvm.nmtl.gov.tw/zh/Travel/TravelRouteCont?Routeid=76)、[維基百科 赤崁樓](https://zh.wikipedia.org/zh-tw/%E8%B5%A4%E5%B4%81%E6%A8%93)
- 🟡 第十座底座落水,後來在保安宮（第 6 題）：[臺灣文學虛擬博物館 文學小封神](https://tlvm.nmtl.gov.tw/zh/Travel/TravelRouteCont?Routeid=76)
- 🟡 紅毛指荷蘭人的髮色(一般說法)（第 4 題）：[維基百科 赤崁樓](https://zh.wikipedia.org/zh-tw/%E8%B5%A4%E5%B4%81%E6%A8%93)

### 七股鹽山（`qigu`）

特殊條件「琵鷺計數員」：完成招牌玩法「賞鳥望遠鏡」

- 招牌玩法「賞鳥望遠鏡」照現有的做;計數的鳥要能認:全身白色、臉是黑的、嘴巴又黑又扁又長像飯匙、腳是黑色。冬天的羽毛全白,到了快回北方的春天,頭後面的長羽毛和胸前會變黃。
- 白天牠們多半成群站在淺水裡不動,傍晚四、五點才開始理毛、洗澡、飛起來。白天的畫面請畫成一群站著休息,比較好數。
- 季節:大約十月來,隔年三到五月離開;在這段時間以外,可以說「這是去年冬天拍的觀察影片」,任何一天都能玩。
- 賞鳥亭離鳥很遠,一定要用望遠鏡,安靜看,不靠近、不餵。

來源：

- 🟢 曾是台灣最大曬鹽場;鹽堆長年放置結塊成約六層樓高的鹽山（介紹）：[雲嘉南濱海國家風景區 七股鹽山](https://www.swcoast-nsa.gov.tw/zh-tw/attraction/details/59)、[觀光署 七股鹽山](https://www.taiwan.net.tw/m1.aspx?sNo=0001016&id=10352)、[維基百科 七股鹽山](https://zh.wikipedia.org/zh-tw/%E4%B8%83%E8%82%A1%E9%B9%BD%E5%B1%B1)
- 🟡 鹽田用太陽蒸發海水,分蒸發區和結晶區;要有乾季,避免雨水破壞;鹵缸保存鹹水（第 1 題、第 2 題）：[維基百科 鹽田](https://zh.wikipedia.org/zh-tw/%E9%B9%BD%E7%94%B0)、[維基百科 七股鹽山](https://zh.wikipedia.org/zh-tw/%E4%B8%83%E8%82%A1%E9%B9%BD%E5%B1%B1)
- 🟢 成本高,比不過進口鹽,二〇〇二年停止曬鹽（第 3 題）：[七股區公所 風景名勝](https://cigu.tainan.gov.tw/cp.aspx?n=6318)、[維基百科 七股鹽山](https://zh.wikipedia.org/zh-tw/%E4%B8%83%E8%82%A1%E9%B9%BD%E5%B1%B1)、[觀光署 七股鹽山](https://www.taiwan.net.tw/m1.aspx?sNo=0001016&id=10352)
- 🟡 嘴在水裡掃動找食物（第 4 題）：[維基百科 黑面琵鷺](https://zh.wikipedia.org/zh-tw/%E9%BB%91%E9%9D%A2%E7%90%B5%E9%B7%BA)
- 🟢 選擇七股的原因:安全、淺水、魚蝦多;十月來,春天離開;白天休息（第 5 題、特殊條件）：[七股區公所 風景名勝](https://cigu.tainan.gov.tw/cp.aspx?n=6318)、[觀光署 黑面琵鷺保護區](https://www.taiwan.net.tw/m1.aspx?sNo=0001016&id=10349)、[維基百科 黑面琵鷺](https://zh.wikipedia.org/zh-tw/%E9%BB%91%E9%9D%A2%E7%90%B5%E9%B7%BA)
- 🟡 潟湖有沙洲隔開外海,波浪比較平穩（第 6 題）：[維基百科 七股潟湖](https://zh.wikipedia.org/zh-tw/%E4%B8%83%E8%82%A1%E6%BD%9F%E6%B9%96)

### 四草綠色隧道（`sicao`）

特殊條件「綠色隧道船夫」：撐著小船慢慢通過，不碰到樹根

- 船畫成平平的膠筏(大家也叫它竹筏),遊客坐著、戴斗笠、穿救生衣。真的膠筏有馬達,遊戲慢慢開就好。
- 水道不寬,兩岸是紅樹林:樹枝從兩邊伸過來交錯在頭上,岸邊有拱起來的支柱根和像手指的呼吸根。
- 要避開的東西:伸到水裡的樹根和垂下來的樹枝。碰到只會輕輕停一下,不扣分。
- 沿路可以看到:鷺鷥、夜鷺、招潮蟹、彈塗魚(只看,不靠近)。
- 四草常見的四種紅樹林:海茄苳、欖李、五梨跤(紅海欖)、水筆仔。

來源：

- 🟢 兩岸紅樹林枝葉伸向河道形成水上隧道;四種紅樹林;鷺鷥、招潮蟹、彈塗魚;救生衣和斗笠（介紹、第 6 題、特殊條件）：[雲嘉南濱海國家風景區 四草綠色隧道](https://www.swcoast-nsa.gov.tw/zh-tw/attraction/details/300)、[臺灣地景保育網 四草](https://landscape.forest.gov.tw/Front/LandscapePhoto/Otherphotos/Gallery.aspx?id=Mg19MK%252FlJN4%253D&Album=96&page=2)、[臺南市政府影視支援中心 四草大眾廟](https://asc.tainan.gov.tw/index.php?id=100&modify=place)
- 🟡 紅樹林耐鹽,長在河口潮間帶;呼吸根;胎生苗;排鹽（介紹、第 2 題、第 3 題、第 4 題）：[維基百科 紅樹林](https://zh.wikipedia.org/zh-tw/%E7%B4%85%E6%A8%B9%E6%9E%97)、[維基百科 海茄苳](https://zh.wikipedia.org/zh-tw/%E6%B5%B7%E8%8C%84%E8%8B%B3)、[維基百科 水筆仔](https://zh.wikipedia.org/zh-tw/%E6%B0%B4%E7%AD%86%E4%BB%94)
- 🟢 竹筏港一八二三年開闢,運送物資,寬度只容竹筏（第 1 題）：[臺灣地景保育網 四草](https://landscape.forest.gov.tw/Front/LandscapePhoto/Otherphotos/Gallery.aspx?id=Mg19MK%252FlJN4%253D&Album=96&page=2)、[維基百科 台江國家公園](https://zh.wikipedia.org/zh-tw/%E5%8F%B0%E6%B1%9F%E5%9C%8B%E5%AE%B6%E5%85%AC%E5%9C%92)
- 🟡 公招潮蟹有一隻大螯,揮動像招潮水;四草看得到招潮蟹（第 5 題）：[維基百科 招潮蟹](https://zh.wikipedia.org/zh-tw/%E6%8B%9B%E6%BD%AE%E8%9F%B9)、[雲嘉南濱海國家風景區 四草綠色隧道](https://www.swcoast-nsa.gov.tw/zh-tw/attraction/details/300)

### 關子嶺（`guanziling`）

特殊條件「蘭花園丁」：把隔壁後壁區溫室送來的蝴蝶蘭，照顏色和花紋分好（查證後改過：查不到關子嶺山下有蝴蝶蘭溫室;台南的蘭花溫室園區在隔壁的後壁區(關子嶺屬於白河區)。所以改成後壁送來的花,玩法和稱號不變。）

- 分成 4 組,每組 2~3 盆:
- 純白:整朵花白色,花瓣沒有花紋(像台灣原生的白花蝴蝶蘭)。
- 白瓣黃唇:花瓣白色,中間的「唇瓣」是黃色。
- 單一粉紅色:整朵粉紅,沒有斑點也沒有條紋。
- 有花紋:花瓣上有斑點、線條或深色的邊(像白底紫色線條、深紫鑲邊)。
- 分的順序:先看花瓣有沒有花紋 → 沒有花紋再看顏色 → 白色的再看中間的唇瓣。
- 花的構造:一朵花看起來像蝴蝶,左右兩片大花瓣像翅膀,中間小小、形狀特別的是唇瓣。花一朵一朵排在彎彎的花莖上。
- 溫室背景寫「後壁的蘭花溫室」,不要寫成關子嶺的溫室。
- 現在的介紹有錯:「山下的溫室種了很多漂亮的蝴蝶蘭」查不到根據,新介紹已經拿掉。

來源：

- 🟢 泥漿溫泉:灰黑色有微小泥粒,熱水流過泥岩地層（介紹、第 1 題）：[觀光署 關子嶺溫泉](https://www.taiwan.net.tw/m1.aspx?sNo=0001119&id=R171)、[臺灣地景保育網 關子嶺](https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?id=kVsq7hIIvoI%253D&Sn=7)、[維基百科 關子嶺溫泉](https://zh.wikipedia.org/zh-tw/%E9%97%9C%E5%AD%90%E5%B6%BA%E6%BA%AB%E6%B3%89)
- 🟢 水火同源:崖壁冒天然氣,同時有泉水（第 2 題）：[觀光署 關子嶺溫泉](https://www.taiwan.net.tw/m1.aspx?sNo=0001119&id=R171)、[臺灣地景保育網 關子嶺](https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?id=kVsq7hIIvoI%253D&Sn=7)、[維基百科 水火同源](https://zh.wikipedia.org/zh-tw/%E6%B0%B4%E7%81%AB%E5%90%8C%E6%BA%90)
- 🟡 斷層裂縫是熱水和天然氣的通道（第 3 題）：[臺灣地景保育網 關子嶺](https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?id=kVsq7hIIvoI%253D&Sn=7)
- 🟢 一八九八年日本士兵發現溫泉（第 4 題）：[觀光署 關子嶺溫泉](https://www.taiwan.net.tw/m1.aspx?sNo=0001119&id=R171)、[維基百科 關子嶺溫泉](https://zh.wikipedia.org/zh-tw/%E9%97%9C%E5%AD%90%E5%B6%BA%E6%BA%AB%E6%B3%89)
- 🟡 白河是全國最大的蓮子產地（第 5 題）：[維基百科 白河區](https://zh.wikipedia.org/zh-tw/%E7%99%BD%E6%B2%B3%E5%8D%80)
- 🟡 麒麟的傳說（第 6 題）：[維基百科 水火同源](https://zh.wikipedia.org/zh-tw/%E6%B0%B4%E7%81%AB%E5%90%8C%E6%BA%90)
- 🟢 蘭花溫室園區在後壁區;白河西邊是後壁區;蝴蝶蘭的顏色和花紋（特殊條件）：[觀光多媒體開放資料 臺灣蘭花生物科技園區](https://media.taiwan.net.tw/zh-tw/portal/travel/details/attraction_395000000a_000505)、[臺南區農業改良場 蘭花展示競賽](https://www.tndais.gov.tw/theme_data.php?theme=news&sub_theme=event&id=11533&print=Y)、[臺南區農業改良場 2023 國際蘭展](https://www.tndais.gov.tw/theme_data.php?theme=news&sub_theme=event&id=15695)、[維基百科 白河區](https://zh.wikipedia.org/zh-tw/%E7%99%BD%E6%B2%B3%E5%8D%80)、[國立自然科學博物館 臺灣白花蝴蝶蘭](https://www.nmns.edu.tw/ch/exhibitions/galleries/botanical-garden/flowers/Theme-F00707/)

### 高雄蓮池潭（`lotus`）

特殊條件「龍進虎出」：從龍的嘴巴走進去，從老虎的嘴巴走出來

- 路線:岸邊 → 走過彎彎曲曲的九曲橋 → 從龍的嘴巴進去 → 龍塔 → 虎塔 → 從老虎的嘴巴出來 → 走九曲橋回岸邊。
- 兩座塔並排立在水上,都是七層;門口是張大嘴巴的龍頭和虎頭。面對塔時龍和虎的左右位置,畫之前請看照片確認。
- 走錯(先走到老虎嘴巴)就提醒:「要從龍的嘴巴進去喔!」不扣分。
- 意思:相信這樣走能避開壞事、帶來好運。
- 塔裡牆上有勸人做好事的故事圖;不要畫十殿閻王,有些孩子會怕。

來源：

- 🟢 龍虎塔七層,從龍口進、虎口出,趨吉避凶;九曲橋（介紹、特殊條件）：[觀光署 蓮池潭](https://www.taiwan.net.tw/m1.aspx?sNo=0001016&id=2149)、[觀光亮點獎 蓮池潭龍虎塔](https://spotlightaward.taiwan.net.tw/tourpage.php?tag=3&id=91c04d69-673c-44ee-953f-bc247022f091)、[維基百科 龍虎塔](https://zh.wikipedia.org/zh-tw/%E9%BE%8D%E8%99%8E%E5%A1%94)
- 🟡 七層代表七級浮屠;雙螺旋樓梯（第 1 題）：[維基百科 龍虎塔](https://zh.wikipedia.org/zh-tw/%E9%BE%8D%E8%99%8E%E5%A1%94)
- 🟡 孔廟的泮池,種蓮花;曹瑾引水灌溉農田（第 2 題、第 3 題）：[維基百科 蓮池潭](https://zh.wikipedia.org/zh-tw/%E8%93%AE%E6%B1%A0%E6%BD%AD)
- 🟢 半屏山是單面山;石灰岩採礦;植樹成自然公園（第 4 題）：[臺灣地景保育網 半屏山](https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?id=kVsq7hIIvoI%253D&Sn=38)、[維基百科 半屏山](https://zh.wikipedia.org/zh-tw/%E5%8D%8A%E5%B1%8F%E5%B1%B1)
- 🟢 半屏山有珊瑚礁石灰岩,後來隆起（第 5 題）：[維基百科 半屏山](https://zh.wikipedia.org/zh-tw/%E5%8D%8A%E5%B1%8F%E5%B1%B1)、[臺灣地景保育網 半屏山](https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?id=kVsq7hIIvoI%253D&Sn=38)
- 🟡 騎龍觀音的傳說,在春閣和秋閣之間（第 6 題）：[觀光署 蓮池潭](https://www.taiwan.net.tw/m1.aspx?sNo=0001016&id=2149)

### 旗津（`cijin`）

特殊條件「燈塔守護員」：晚上點亮燈塔，帶 3 艘船平安進港

- 燈塔:白色八角形磚塔,頂部是黑色的圓筒形,外面有一圈陽台,立在旗後山頂。
- 船進港:從外海(西邊)開進旗後山旁邊的港口入口,再進到高雄港裡面。
- 玩法:點亮燈塔 → 光照到哪裡,船就跟著走 → 一次帶一艘,共 3 艘(漁船、渡輪、貨船)。
- 要避開的東西:岸邊的岩石和防波堤。碰到只會慢下來,不會翻船。
- 「晚上」是遊戲裡的畫面,任何時間都可以玩。

來源：

- 🟢 旗津原是沙洲半島,一九六七年因第二港口挖斷成島;山頂有白色燈塔（介紹）：[旗津區公所 歷史沿革](https://cijin.kcg.gov.tw/Content_List.aspx?n=C3A24BACC0E7BA38)、[維基百科 旗津區](https://zh.wikipedia.org/zh-tw/%E6%97%97%E6%B4%A5%E5%8D%80)、[觀光署 高雄燈塔](https://www.taiwan.net.tw/m1.aspx?sNo=0001121&id=A12-00183)
- 🟢 高屏溪泥沙順海流堆成（第 1 題）：[旗津區公所 歷史沿革](https://cijin.kcg.gov.tw/Content_List.aspx?n=C3A24BACC0E7BA38)、[科技大觀園 旗津的沙是什麼顏色](https://scitechvista.nat.gov.tw/Article/c000003/detail?ID=6005e540-da13-4129-ad95-5f97e5bc750c)
- 🟡 黑沙是板岩碎屑（第 2 題）：[科技大觀園 旗津的沙是什麼顏色](https://scitechvista.nat.gov.tw/Article/c000003/detail?ID=6005e540-da13-4129-ad95-5f97e5bc750c)、[高雄市政府 TAKAO 樂高雄 旗津](https://takao.kcg.gov.tw/article/2402)
- 🟢 燈塔幫助船隻進港;白色八角形磚塔,頂部圓筒形（第 3 題、特殊條件）：[觀光署 高雄燈塔](https://www.taiwan.net.tw/m1.aspx?sNo=0001121&id=A12-00183)、[維基百科 高雄燈塔](https://zh.wikipedia.org/zh-tw/%E9%AB%98%E9%9B%84%E7%87%88%E5%A1%94)、[高雄市政府 TAKAO 樂高雄 旗津](https://takao.kcg.gov.tw/article/2402)
- 🟡 三輪車從前是主要交通工具（第 4 題）：[高雄市政府 TAKAO 樂高雄 旗津](https://takao.kcg.gov.tw/article/2402)
- 🟡 旗後砲台門額「威震」以淺字呈現（第 5 題）：[高雄市政府 TAKAO 樂高雄 旗津](https://takao.kcg.gov.tw/article/2402)
- 🟢 過港隧道是台灣唯一的海底隧道;渡輪約十分鐘（第 6 題）：[維基百科 高雄港過港隧道](https://zh.wikipedia.org/zh-tw/%E9%AB%98%E9%9B%84%E6%B8%AF%E9%81%8E%E6%B8%AF%E9%9A%A7%E9%81%93)、[旗津區公所 歷史沿革](https://cijin.kcg.gov.tw/Content_List.aspx?n=C3A24BACC0E7BA38)、[高雄市政府 TAKAO 樂高雄 旗津](https://takao.kcg.gov.tw/article/2402)

### 佛光山（`foguang`）

特殊條件「包水餃高手」：包好 5 顆不會破的素水餃

- 素水餃的餡:大白菜、紅蘿蔔、木耳、香菇、粉絲、玉米粒,都切碎。不放肉,也不放蔥、蒜、韭菜(佛教素食不吃五辛)。
- 步驟:1. 餡放在皮的正中央,不要太多 → 2. 對摺,先把中間捏緊 → 3. 從中間往兩邊沿著邊緣捏合,不留縫 → 4. 用拇指和食指再把邊緣壓緊一次。
- 會破的原因:餡太多、邊緣沾到餡、有地方沒捏緊。每一種都可以在遊戲裡看到缺口,補捏一下就好,沒有失敗。
- 下鍋:水滾了才放,一邊放一邊輕輕攪,一次不要放太多,才不會黏在一起。

來源：

- 🟢 全台灣很大的佛寺園區;佛陀紀念館前有八塔、後有大佛;本館融合印度窣堵波,八塔是中式樓閣;寺區由五座小山組成,像蓮花瓣（介紹、第 1 題、第 4 題、第 6 題）：[內政部 臺灣宗教百景 佛光山](https://taiwangods.moi.gov.tw/html/landscape/1_0011.aspx?i=87)、[維基百科 佛光山佛陀紀念館](https://zh.wikipedia.org/zh-tw/%E4%BD%9B%E5%85%89%E5%B1%B1%E4%BD%9B%E9%99%80%E7%B4%80%E5%BF%B5%E9%A4%A8)
- 🟡 八塔的名字和意思、八正道、三好、四給;地宮收藏文物;大佛右手蓮花印（第 1 題、第 2 題、第 3 題、第 6 題）：[維基百科 佛光山佛陀紀念館](https://zh.wikipedia.org/zh-tw/%E4%BD%9B%E5%85%89%E5%B1%B1%E4%BD%9B%E9%99%80%E7%B4%80%E5%BF%B5%E9%A4%A8)
- 🟡 佛教的理念用在生活裡(人間佛教)（介紹）：[維基百科 佛光山](https://zh.wikipedia.org/zh-tw/%E4%BD%9B%E5%85%89%E5%B1%B1)
- 🟡 佛教素食不吃蔥、蒜、韭菜等五辛（第 5 題、特殊條件）：[維基百科 素食主義](https://zh.wikipedia.org/zh-tw/%E7%B4%A0%E9%A3%9F%E4%B8%BB%E7%BE%A9)
- 🟡 水餃怎麼包、怎麼煮才不會破;素餡的材料（特殊條件）：[維基百科 餃子](https://zh.wikipedia.org/zh-tw/%E9%A4%83%E5%AD%90)

### 駁二藝術特區（`pier2`）

特殊條件「倉庫大變身」：把一間舊倉庫，布置成自己的藝術展

- 倉庫的樣子:磚牆、斜斜的瓦屋頂、一大扇門,只有一層樓,裡面很空很高。
- 留住舊東西:磚牆、大門、屋頂都不拆,藝術品擺進去就好。
- 可以選的東西:鋼鐵雕塑、大公仔、貨櫃、掛在牆上的畫、投射燈、鐵道小火車模型。
- 布置方法:選一件最大的作品放中間 → 牆上掛畫 → 打燈 → 留一條走道給觀眾。每一種排法都可以。

來源：

- 🟢 以前存放砂糖和魚粉;找煙火地點時發現倉庫;貨運鐵路變成輕軌;鋼雕和大公仔（介紹、第 3 題、第 6 題、特殊條件）：[駁二藝術特區 關於駁二](https://pier2.khcc.gov.tw/about/)、[維基百科 駁二藝術特區](https://zh.wikipedia.org/zh-tw/%E9%A7%81%E4%BA%8C%E8%97%9D%E8%A1%93%E7%89%B9%E5%8D%80)
- 🟡 倉庫磚牆瓦頂;築港以前是鹽田和溼地;為了運砂糖和香蕉建港;貨運重心搬到新港區（介紹、第 2 題、第 3 題、第 5 題、特殊條件）：[高雄畫刊 駁二倉庫](https://takao.kcg.gov.tw/article/657)
- 🟡 駁二名字的意思（第 1 題）：[維基百科 駁二藝術特區](https://zh.wikipedia.org/zh-tw/%E9%A7%81%E4%BA%8C%E8%97%9D%E8%A1%93%E7%89%B9%E5%8D%80)
- 🟢 大港橋是第一座水平旋轉橋,讓船通過,每天固定時間轉動（第 4 題）：[維基百科 大港橋](https://zh.wikipedia.org/zh-tw/%E5%A4%A7%E6%B8%AF%E6%A9%8B)、[交通部觀光署 大港橋](https://www.taiwan.net.tw/m1.aspx?sNo=0001016&id=A12-00474)、[行政院南部服務中心 大港橋](https://eysc.ey.gov.tw/Page/DAB11F5DBDC11168/8581158f-d04b-4031-8a57-4e0328d72c22)
- 🟡 哈瑪星的名字來自日語「濱線」（第 6 題）：[維基百科 哈瑪星台灣鐵道館](https://zh.wikipedia.org/zh-tw/%E5%93%88%E7%91%AA%E6%98%9F%E5%8F%B0%E7%81%A3%E9%90%B5%E9%81%93%E9%A4%A8)

### 茂林紫蝶幽谷（`maolin`）

特殊條件「紫蝶調查員」：不驚動牠們，數出一棵樹上有幾隻紫斑蝶

- 看到的樣子:早上陽光還沒照到時,紫斑蝶合著翅膀,一隻接一隻掛在樹藤上,像一串葡萄;這時候看到的是褐色的翅膀和白點,不是紫色。
- 怎麼數:站在步道上不動 → 選一根樹藤 → 從上往下一隻一隻數(建議一棵樹三串,每串三到六隻)→ 記在本子上。
- 不驚動牠們:小聲說話、不搖樹、不丟東西、不碰、不抓。太靠近或太大聲,只是有幾隻飛起來換位置,等一下就停回去。
- 數完的獎勵畫面:太陽照進山谷,蝴蝶張開翅膀,露出藍紫色的光。
- 真的要看,要在十一月到隔年三月,最好是十二月到二月的早上。別的季節來,可以說「這是冬天的山谷」。

來源：

- 🟢 紫斑蝶每年到茂林山谷過冬,春天北返;陽光照到才張開翅膀（介紹、第 1 題、特殊條件）：[茂林國家風景區 賞蝶攻略](https://www.maolin-nsa.gov.tw/zh-tw/butterfly/)、[維基百科 紫斑蝶屬](https://zh.wikipedia.org/zh-tw/%E7%B4%AB%E6%96%91%E8%9D%B6%E5%B1%AC)、[茂林國家風景區 紫蝶網 紫蝶幽谷](https://theme.maolin-nsa.gov.tw/butterfly/page_2-1.html)
- 🟡 山谷避風、有水源和森林,谷口朝南（第 1 題）：[茂林國家風景區 紫蝶網 紫蝶幽谷](https://theme.maolin-nsa.gov.tw/butterfly/page_2-1.html)
- 🟡 鱗片的細溝讓翅膀出現幻色;太冷會受不了（第 1 題、第 2 題）：[茂林國家風景區 紫蝶網 生態](https://theme.maolin-nsa.gov.tw/butterfly/page_1-2.html)
- 🟢 幼蟲吃有毒植物,把毒留在體內（第 3 題）：[茂林國家風景區 紫蝶網 生態](https://theme.maolin-nsa.gov.tw/butterfly/page_1-2.html)、[維基百科 斑蝶亞科](https://zh.wikipedia.org/zh-tw/%E6%96%91%E8%9D%B6%E4%BA%9E%E7%A7%91)
- 🟡 四種紫斑蝶的口訣;賞蝶時間和守則（第 4 題、特殊條件）：[茂林國家風景區 賞蝶攻略](https://www.maolin-nsa.gov.tw/zh-tw/butterfly/)
- 🟡 高速公路封閉外側車道、架防護網（第 5 題）：[茂林國家風景區 紫蝶網 北返蝶道](https://theme.maolin-nsa.gov.tw/butterfly/page_3-1.html)
- 🟡 一生只來一次,靠太陽方位和風向（第 6 題）：[茂林國家風景區 紫蝶網 遷移](https://theme.maolin-nsa.gov.tw/butterfly/page_6-1.html)
- 🟡 茂林的居民以魯凱族為主（介紹）：[維基百科 茂林區](https://zh.wikipedia.org/zh-tw/%E8%8C%82%E6%9E%97%E5%8D%80)

### 壽山動物園（`shoushan`）

特殊條件「獼猴好鄰居」：遇到獼猴的 3 種情況，都選對怎麼做

- 情況一「獼猴在路邊坐著看你」:選「閉上嘴、移開眼睛,慢慢走過去」。不對的選項:一直盯著牠看、露牙齒笑、拍手叫牠。理由:一直對看,牠會覺得你在挑戰牠。
- 情況二「你手上拿著點心或塑膠袋」:選「把食物和袋子收進背包,不邊走邊吃」。不對的選項:分牠一口、把袋子拿高搖一搖。理由:獼猴看到袋子會以為裡面有吃的;餵食會讓牠不再自己找食物,在這裡餵還會被罰錢。
- 情況三「獼猴拉住你的東西」:選「不搶,放手,慢慢離開,找大人幫忙」。不對的選項:用力拉回來、揮手趕牠。理由:拉扯會讓牠更緊張。
- 看表情:露出牙齒是緊張害怕,不是在笑;嘴巴張成圓形是在警告。
- 選錯只要獼猴往後退一步、說明原因,再選一次就好。

來源：

- 🟡 壽山是隆起的珊瑚礁;柴山、猴山的由來（介紹、第 1 題、第 2 題）：[維基百科 壽山_(高雄市)](https://zh.wikipedia.org/zh-tw/%E5%A3%BD%E5%B1%B1_%28%E9%AB%98%E9%9B%84%E5%B8%82%29)、[維基百科 壽山國家自然公園](https://zh.wikipedia.org/zh-tw/%E5%A3%BD%E5%B1%B1%E5%9C%8B%E5%AE%B6%E8%87%AA%E7%84%B6%E5%85%AC%E5%9C%92)
- 🟢 壽山有野生的台灣獼猴;頰囊;吐出或排出的種子會發芽（介紹、第 3 題、第 4 題）：[科技大觀園 台灣獼猴與種子](https://scitechvista.nat.gov.tw/Article/c000003/detail?ID=a2982b1e-e653-4684-a17e-451eb03fe239)、[維基百科 台灣獼猴](https://zh.wikipedia.org/zh-tw/%E5%8F%B0%E7%81%A3%E7%8D%BC%E7%8C%B4)、[維基百科 頰囊](https://zh.wikipedia.org/zh-tw/%E9%A0%B0%E5%9B%8A)
- 🟢 空中走廊從動物棲地上方穿過,旁邊的網子減少打擾（介紹、第 5 題）：[高雄畫刊 壽山動物園](https://takao.kcg.gov.tw/article/871)、[壽山動物園 空中走廊](https://zoo.kcg.gov.tw/zh-tw/news/35/)
- 🟡 食物放在高低不同的地方,增加找食物的樂趣（第 6 題）：[壽山動物園 台灣黑熊的家](https://zoo.kcg.gov.tw/zh-tw/news/66/)
- 🟢 遇到獼猴:收好食物、不餵、不對看、被搶就放手（特殊條件）：[壽山動物園 防猴六妙招](https://zoo.kcg.gov.tw/zh-tw/news/61/)、[壽山動物園 獼猴守則](https://zoo.kcg.gov.tw/zh-tw/news/140/)、[中山大學 與獼猴相處](https://news.nsysu.edu.tw/p/16-1120-204769.php?Lang=zh-tw)、[花蓮縣政府 遇到獼猴怎麼辦](https://lam.hl.gov.tw/cl.aspx?n=33790)

### 墾丁（`kenting`）

特殊條件「梅花鹿追蹤員」：跟著地上的腳印走，遠遠看到梅花鹿

- 梅花鹿的腳印:兩片尖尖的蹄印並排,像一顆裂成兩半的豆子。腳印越大,身體越大。
- 會搞混的腳印:山豬也是兩片,但後面常常多兩個小點,旁邊的泥土還有被鼻子拱過的樣子。
- 走法:草原邊找到第一個腳印 → 沿著腳印走進樹林邊 → 看到樹幹上有被鹿角磨過的痕跡 → 停下來,在樹影裡找到牠。
- 梅花鹿的樣子:夏天是淡栗色,身上有白點,像陽光從樹葉間灑下來;冬天顏色變深。公鹿有角。
- 最後離得遠遠地看,不追、不餵、不摸。牠豎起白尾巴,就停下腳步,往後退一點。

來源：

- 🟢 梅花鹿從野外消失後重新野放,社頂和附近草原看得到;秋冬公鹿叫和鬥角;磨角傷樹（介紹、第 5 題、特殊條件）：[科技大觀園 梅花鹿復育](https://scitechvista.nat.gov.tw/Article/C000003/detail?ID=6431a05f-16e9-4a30-afea-cf8679b50c55)、[新竹市立動物園 梅花鹿](https://www.hccg.gov.tw/newzoo/app/artwebsite?module=artwebsite&id=15)、[維基百科 墾丁國家公園](https://zh.wikipedia.org/zh-tw/%E5%A2%BE%E4%B8%81%E5%9C%8B%E5%AE%B6%E5%85%AC%E5%9C%92)
- 🟢 豎起尾巴露出白毛警告同伴;毛色和白斑（第 2 題、特殊條件）：[壽山動物園 台灣梅花鹿](https://zoo.kcg.gov.tw/zh-tw/animal/55/)、[新竹市立動物園 梅花鹿](https://www.hccg.gov.tw/newzoo/app/artwebsite?module=artwebsite&id=15)
- 🟡 只有公鹿有角（第 5 題、特殊條件）：[維基百科 台灣梅花鹿](https://zh.wikipedia.org/zh-tw/%E5%8F%B0%E7%81%A3%E6%A2%85%E8%8A%B1%E9%B9%BF)
- 🟡 落山風;早期房子窗小屋低;樹像盆景（第 1 題）：[維基百科 墾丁國家公園](https://zh.wikipedia.org/zh-tw/%E5%A2%BE%E4%B8%81%E5%9C%8B%E5%AE%B6%E5%85%AC%E5%9C%92)、[維基百科 落山風](https://zh.wikipedia.org/zh-tw/%E8%90%BD%E5%B1%B1%E9%A2%A8)
- 🟢 珊瑚礁因地殼上升露出海面,長成森林;鐘乳石洞（介紹、第 3 題）：[林業及自然保育署 墾丁國家森林遊樂區](https://recreation.forest.gov.tw/Forest/RA?typ_id=0600002)、[維基百科 墾丁高位珊瑚礁自然保留區](https://zh.wikipedia.org/zh-tw/%E5%A2%BE%E4%B8%81%E9%AB%98%E4%BD%8D%E7%8F%8A%E7%91%9A%E7%A4%81%E8%87%AA%E7%84%B6%E4%BF%9D%E7%95%99%E5%8D%80)
- 🟡 地名來自招募客家壯丁開墾（第 4 題）：[維基百科 墾丁](https://zh.wikipedia.org/zh-tw/%E5%A2%BE%E4%B8%81)
- 🟡 灰面鵟鷹十月十日前後過境（第 6 題）：[維基百科 墾丁國家公園](https://zh.wikipedia.org/zh-tw/%E5%A2%BE%E4%B8%81%E5%9C%8B%E5%AE%B6%E5%85%AC%E5%9C%92)
- 🟡 鹿和山豬的腳印（特殊條件）：[國立自然科學博物館 腳印](https://web3.nmns.edu.tw/Exhibits/111/teeth-claws/unit-2.html)

### 鵝鑾鼻燈塔（`eluanbi`）

特殊條件「椰子蟹護送隊」：晚上請車子慢下來，讓椰子蟹平安過馬路

- 椰子蟹的樣子:身體很大,有兩隻有力的大螯(顏色畫圖前再看照片),走得很慢。晚上才出來。
- 為什麼過馬路:螃蟹住在海邊的樹林裡,母蟹要走到海邊把卵放進海水,中間隔著馬路。
- 遊戲順序:看到椰子蟹走到路邊 → 舉起「請慢行」的牌子,車子慢下來停好 → 靜靜等牠一步一步走完 → 牠進了草叢,謝謝司機,車子再開。
- 等的時候:手電筒往下照,不要照牠的眼睛;不碰、不抓、不推牠。車子都是自己停下來,不會有危險的畫面。
- 真的椰子蟹在台灣本島很少見,國家公園會在陸蟹過馬路的晚上請志工幫忙管制交通。遊戲裡可以說「今天運氣真好」。

來源：

- 🟢 白色圓塔、台灣本島最南的燈塔;圍牆有槍眼、外面有壕溝;面對巴士海峽;東亞之光（介紹、第 5 題）：[交通部觀光署 鵝鑾鼻燈塔](https://www.taiwan.net.tw/m1.aspx?sNo=0001016&id=A12-00181)、[交通部航港局 鵝鑾鼻燈塔](https://www.motcmpb.gov.tw/Lighthouse/Detail/eda2df84-8e3b-45d2-b65a-9fc70f6f32ee?SiteId=1&NodeId=50091)、[維基百科 鵝鑾鼻燈塔](https://zh.wikipedia.org/zh-tw/%E9%B5%9D%E9%91%BE%E9%BC%BB%E7%87%88%E5%A1%94)
- 🟢 沿岸海底多珊瑚礁;提醒船隻（第 1 題）：[維基百科 鵝鑾鼻](https://zh.wikipedia.org/zh-tw/%E9%B5%9D%E9%91%BE%E9%BC%BB)、[地景保育網 恆春半島珊瑚礁](https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?id=kVsq7hIIvoI%253D&Sn=152)
- 🟡 地名來自排灣語船帆;「鼻」是台語的岬角（第 2 題、第 3 題）：[維基百科 鵝鑾鼻](https://zh.wikipedia.org/zh-tw/%E9%B5%9D%E9%91%BE%E9%BC%BB)
- 🟡 屋頂是蓄水坪,雨水流到地下蓄水池;十秒閃一次（第 4 題、第 5 題）：[維基百科 鵝鑾鼻燈塔](https://zh.wikipedia.org/zh-tw/%E9%B5%9D%E9%91%BE%E9%BC%BB%E7%87%88%E5%A1%94)
- 🟡 不同的燈光閃法讓船員認出是哪一座燈（第 5 題）：[Wikipedia Light characteristic](https://en.wikipedia.org/wiki/Light_characteristic)
- 🟢 椰子蟹長大後腹部變硬、不背殼;晚上活動、行動慢、保育類（第 6 題、特殊條件）：[海洋保育署 椰子蟹](https://www.oca.gov.tw/ch/home.jsp?id=522&parentpath=0%252C298%252C386&mcustomize=ocamaritime_view.jsp&dataserno=202202220011)、[科技大觀園 椰子蟹](https://scitechvista.nat.gov.tw/Article/C000008/detail?ID=94317bdf-8dd6-470b-9a83-a570916c842f)、[維基百科 椰子蟹](https://zh.wikipedia.org/zh-tw/%E6%A4%B0%E5%AD%90%E8%9F%B9)
- 🟡 母蟹過馬路到海邊放卵;志工幫忙管制交通（特殊條件）：[科技大觀園 陸蟹過馬路](https://scitechvista.nat.gov.tw/Article/c000003/detail?ID=3453a90e-7f24-40da-a4df-5a58b609939d)

### 小琉球（`xiaoliuqiu`）

特殊條件「海龜分辨員」：看嘴巴和背甲，分清楚綠蠵龜和玳瑁

- 嘴巴:玳瑁尖尖彎彎像老鷹;綠蠵龜圓圓短短。
- 背甲邊緣:玳瑁有鋸齒,背上的甲片像屋瓦一樣疊著;綠蠵龜平滑,甲片不重疊。
- 兩眼中間的鱗片:綠蠵龜一對,玳瑁兩對。
- 吃的東西:綠蠵龜吃海草、海藻;玳瑁主要吃海綿。
- 年紀大的玳瑁,鋸齒和疊起來的樣子會變得不明顯,所以題目用年輕的玳瑁。

來源：

- 🟢 珊瑚礁島,現在還在隆起;花瓶岩的成因（介紹、第 1 題、第 2 題）：[大鵬灣風景區 花瓶岩](https://www.dbnsa.gov.tw/attraction/AttractionPage?a=222)、[琉球鄉公所 花瓶石](https://www.pthg.gov.tw/liuchiu/News_Content3.aspx?n=A81B0D40C32B621A&sms=965AEF670B1E7DC8&s=1AE794912D549C7F)、[維基百科 琉球嶼](https://zh.wikipedia.org/zh-tw/%E7%90%89%E7%90%83%E5%B6%BC)
- 🟢 綠蠵龜吃海草、海藻,體脂肪綠色（第 3 題）：[教育百科 綠蠵龜](https://pedia.cloud.edu.tw/Entry/Detail/?title=%E7%B6%A0%E8%A0%B5%E9%BE%9C%E3%80%81%E7%B6%A0%E6%B5%B7%E9%BE%9C&search=%E7%B6%A0)、[維基百科 綠蠵龜](https://zh.wikipedia.org/zh-tw/%E7%B6%A0%E8%A0%B5%E9%BE%9C)
- 🟢 玳瑁鷹嘴、鋸齒背甲、兩對前額鱗、吃海綿（第 4 題、特殊條件）：[海洋保育署 玳瑁](https://www.oca.gov.tw/ch/home.jsp?id=289&parentpath=0%252C5&mcustomize=ocamaritime_view.jsp&dataserno=202103170002)、[維基百科 玳瑁](https://zh.wikipedia.org/zh-tw/%E7%8E%B3%E7%91%81)
- 🟡 海龜要靜靜觀賞,不驚擾（第 5 題、介紹）：[大鵬灣全球資訊網](https://www.dbnsa.gov.tw/)
- 🟡 三年一科迎王、送王船（第 6 題）：[維基百科 琉球嶼](https://zh.wikipedia.org/zh-tw/%E7%90%89%E7%90%83%E5%B6%BC)

### 三地門（`sandimen`）

特殊條件「琉璃珠串珠師」：選喜歡的花紋，串一條自己的琉璃珠項鍊

- 可以選的珠子(名字和意思照原住民族委員會的說法):「高貴漂亮之珠」是最貴重的一種;「太陽的眼淚」說的是太陽離開大地時流下的眼淚;「雲豹之珠」也叫「孔雀之珠」,和一個愛情傳說有關。
- 沒有查到意思的花紋,只寫顏色和樣子(例如綠底黃線、藍白條紋),不要自己編意思。
- 串法:選一條線 → 最喜歡的大珠子放正中間 → 左右兩邊放一樣的小珠子 → 打結。左右不一樣也可以完成。
- 最後把項鍊拿起來看,說一說中間那顆珠子的故事。
- 珠子的花紋畫圖前要再看照片。

來源：

- 🟢 排灣族的三件寶物:琉璃珠、陶壺、青銅刀;琉璃珠是美麗的果子,以前只有貴族能擁有（介紹、第 1 題）：[茂林國家風景區 排灣族的琉璃文化](https://www.maolin-nsa.gov.tw/zh-tw/column/5092/)、[維基百科 排灣三寶](https://zh.wikipedia.org/zh-tw/%E6%8E%92%E7%81%A3%E4%B8%89%E5%AF%B6)
- 🟡 三地門在山地和平原交界,居民以排灣族為主（介紹）：[茂林國家風景區 三地門遊憩區](https://www.maolin-nsa.gov.tw/zh-tw/district/3/)
- 🟡 珠子的名字和傳說;祖先從陶壺誕生（第 1 題、第 2 題、第 3 題、第 5 題、特殊條件）：[原住民族委員會 排灣族](https://www.cip.gov.tw/zh-tw/tribe/grid-list/67E3CC5AE2F10A8BD0636733C6861689/info.html?cumid=8F19BF08AE220D65)
- 🟡 台灣的雲豹多年沒有找到,學者認為已經消失（第 3 題）：[維基百科 雲豹](https://zh.wikipedia.org/zh-tw/%E9%9B%B2%E8%B1%B9)
- 🟢 石板屋的屋頂由下往上鋪、不用黏著劑,雨水順著石片流下（第 4 題）：[文化資產局 世界遺產潛力點 石板屋](https://twh.boch.gov.tw/taiwan/intro.aspx?id=16&lang=zh_tw)、[維基百科 石板屋](https://zh.wikipedia.org/zh-tw/%E7%9F%B3%E6%9D%BF%E5%B1%8B)
- 🟡 陶壺要用雙手捧,壺口是陶壺的頭（第 5 題）：[維基百科 排灣三寶](https://zh.wikipedia.org/zh-tw/%E6%8E%92%E7%81%A3%E4%B8%89%E5%AF%B6)
- 🟡 吉拿富的裡層葉子可以吃,月桃葉要剝掉（第 6 題）：[維基百科 吉拿富](https://zh.wikipedia.org/zh-tw/%E5%90%89%E6%8B%BF%E5%AF%8C)

### 海洋生物博物館（`nmmba`）

特殊條件「深海潛水員」：坐潛水艇往下，在對的深度找到 4 種深海動物

- 潛水艇從海面慢慢往下,左邊有深度尺。越深越暗:兩百公尺以下只剩一點光,一千公尺以下完全沒有陽光。
- 第一種:燈籠魚,大約五百公尺(白天)。小小的銀色魚,肚子邊有一排發光的小點。晚上會游到比較淺的地方。
- 第二種:大王具足蟲,大約七百公尺的海底。像一隻超大的鼠婦,有很多腳,趴在沙地上。
- 第三種:大王魷,大約一千公尺。身體很長,有大大的眼睛和兩條特別長的觸腕。
- 第四種:鮟鱇魚,大約兩千公尺。圓圓的身體、大嘴巴,頭上有一根會發光的「釣竿」,先看到一點亮光才看到牠。
- 深度是在牠們住的範圍裡挑的數字,不是只住在那裡。停錯深度就看到空空的海水和一句提示(再深一點、再淺一點),沒有失敗。

來源：

- 🟢 門口有等比例鯨魚模型;台灣水域館、珊瑚王國館、世界水域館;沉船和海底隧道（介紹、第 1 題、第 3 題、第 4 題、第 5 題）：[國立海洋生物博物館 台灣水域館](https://www.nmmba.gov.tw/cp.aspx?n=C3B73A6100AC6F06&s=69474B2488494962)、[國立海洋生物博物館 展館介紹](https://www.nmmba.gov.tw/cp.aspx?n=3A3E61574AC53193&s=D7F94F9DBC1C6F5D)、[國立海洋生物博物館 世界水域館](https://www.nmmba.gov.tw/cp.aspx?n=C3B73A6100AC6F06&s=D2A0A3C15F74F632)、[交通部觀光署 國立海洋生物博物館](https://www.taiwan.net.tw/m1.aspx?sNo=0001122&id=2242)、[維基百科 國立海洋生物博物館](https://zh.wikipedia.org/zh-tw/%E5%9C%8B%E7%AB%8B%E6%B5%B7%E6%B4%8B%E7%94%9F%E7%89%A9%E5%8D%9A%E7%89%A9%E9%A4%A8)
- 🟡 照顧受傷海龜再放回大海;發現海龜打一一八（介紹、第 6 題）：[國立海洋生物博物館 海龜野放](https://www.nmmba.gov.tw/News_Content.aspx?n=FF40572369107C6E&s=0227F0A78C18A0A9)
- 🟢 珊瑚是動物,顏色多來自共生的藻;珊瑚礁面積小、物種多（第 1 題）：[維基百科 珊瑚](https://zh.wikipedia.org/zh-tw/%E7%8F%8A%E7%91%9A)、[科技大觀園 珊瑚礁](https://scitechvista.nat.gov.tw/Article/C000003/detail?ID=2af7c625-93c4-49e8-84d6-bc689ace43e6)
- 🟡 白鯨小時候灰色、長大變白,沒有背鰭（第 2 題）：[維基百科 白鯨](https://zh.wikipedia.org/zh-tw/%E7%99%BD%E9%AF%A8)
- 🟡 深海沒有陽光,有的動物會發光、有的眼睛退化;兩百公尺以下是深海（第 5 題、特殊條件）：[維基百科 深海](https://zh.wikipedia.org/zh-tw/%E6%B7%B1%E6%B5%B7)
- 🟡 鮟鱇的發光釣竿和深度（第 5 題、特殊條件）：[維基百科 鮟鱇目](https://zh.wikipedia.org/zh-tw/%E9%AE%9F%E9%B1%87%E7%9B%AE)
- 🟡 燈籠魚白天在三百五十到七百五十公尺（特殊條件）：[教育雲 燈籠魚](https://market.cloud.edu.tw/resources/web/1755856)
- 🟡 大王具足蟲和大王魷的深度（特殊條件）：[維基百科 大王具足蟲](https://zh.wikipedia.org/zh-tw/%E5%A4%A7%E7%8E%8B%E5%85%B7%E8%B6%B3%E8%9F%B2)、[維基百科 大王魷](https://zh.wikipedia.org/zh-tw/%E5%A4%A7%E7%8E%8B%E9%AD%B7)

### 礁溪溫泉（`jiaoxi`）

特殊條件「溫泉菜農」：用放涼的溫泉水種空心菜，等長高了再採

- 步驟:1. 溫泉剛湧出來大約五十度,太燙,先放進水池 → 2. 等溫度計降到大約三十度 → 3. 打開小水門,讓溫水流進田裡 → 4. 剪一段空心菜的莖,插進泥土 → 5. 等它長高 → 6. 從靠近根的地方剪下來,綁成一把。
- 什麼時候可以採:葉子又大又綠、莖又粗又長的時候。太早採就請它再長一下,不算失敗。
- 採完留下的根,過一陣子又會長出新的菜,一年可以採八到十次。
- 有趣的地方:農夫常常半夜三點就戴著頭燈去採。
- 畫面重點:水田冒著一點點白煙,空心菜一排排站在水裡。

來源：

- 🟡 平地溫泉;雨水滲入地下加熱後湧出（介紹、第 1 題、第 2 題）：[交通部觀光署 礁溪溫泉](https://www.taiwan.net.tw/m1.aspx?sNo=0011642)
- 🟢 泉水清澈,沒有味道;湯圍溝公園可以泡腳（介紹）：[維基百科 礁溪溫泉](https://zh.wikipedia.org/zh-tw/%E7%A4%81%E6%BA%AA%E6%BA%AB%E6%B3%89)、[蘭陽博物館 溫泉空心菜](https://www.lym.gov.tw/ch/collection/epaper/epaper-detail/bcdf540e-43dc-11ea-a67a-2760f1289ae7/)
- 🟢 溫泉水先放涼到大約三十度再種空心菜,冬天也能長;溫泉蔬菜四寶（介紹、第 3 題、第 5 題、特殊條件）：[農業部 食農教育 溫泉空心菜](https://fae.moa.gov.tw/map/food_item.php?type=AS02&id=80)、[蘭陽博物館 溫泉空心菜](https://www.lym.gov.tw/ch/collection/epaper/epaper-detail/bcdf540e-43dc-11ea-a67a-2760f1289ae7/)
- 🟡 用扦插種;一年採八到十次（第 4 題、特殊條件）：[蘭陽博物館 溫泉空心菜](https://www.lym.gov.tw/ch/collection/epaper/epaper-detail/bcdf540e-43dc-11ea-a67a-2760f1289ae7/)
- 🟡 空心菜的莖是空的（第 4 題）：[維基百科 蕹菜](https://zh.wikipedia.org/zh-tw/%E8%95%B9%E8%8F%9C)
- 🟡 五峰旗瀑布名字和三層（第 6 題）：[維基百科 五峰旗瀑布](https://zh.wikipedia.org/zh-tw/%E4%BA%94%E5%B3%B0%E6%97%97%E7%80%91%E5%B8%83)

### 太平山（`taipingshan`）

特殊條件「檜木林司機」：開小火車穿過雲海，看清楚軌道再轉彎

- 開車前:看前面的軌道 → 按一下鈴 → 慢慢往前。蹦蹦車沒有窗戶,風會直接吹進來。
- 路線順序:車站 → 檜木林(又高又直的樹)→ 一片雲霧,看不清楚 → 木橋 → 轉彎 → 終點。
- 穿過雲霧的方法:霧來了先慢下來,等霧散開、看清楚軌道往左還是往右,再轉彎。太早按就停下來等一下,不會出軌,也沒有失敗。
- 聲音:車輪壓過鐵軌接縫,「蹦、蹦、蹦」,開得慢聲音就慢。
- 真的蹦蹦車全長大約三公里,開二十分鐘。官網說從二〇二六年十月三日起只開一部分路段,所以介紹沒有寫「一定坐得到」。

來源：

- 🟢 以前是台灣很大的林場,後來變成森林遊樂區;檜木;翠峰湖;山毛櫸變金黃（介紹、第 3 題、特殊條件）：[林業及自然保育署 太平山國家森林遊樂區](https://recreation.forest.gov.tw/Forest/RA?typ_id=0100001)、[宜蘭勁好玩 太平山](https://travel.yilan.gov.tw/zh-tw/attraction/367/)、[維基百科 太平山國家森林遊樂區](https://zh.wikipedia.org/zh-tw/%E5%A4%AA%E5%B9%B3%E5%B1%B1%E5%9C%8B%E5%AE%B6%E6%A3%AE%E6%9E%97%E9%81%8A%E6%A8%82%E5%8D%80)
- 🟢 蹦蹦車原本載木頭;名字的兩種說法;車廂沒有窗;二〇二六年十月起局部行駛（介紹、第 2 題、特殊條件）：[太平山國家森林遊樂區 蹦蹦車](https://tps.forest.gov.tw/TPSWeb/wSite/ct?xItem=2969&ctNode=282&mp=1)、[林業及自然保育署 蹦蹦車](https://recreation.forest.gov.tw/Forestry/FR?typ_id=0100041)、[維基百科 太平山森林鐵路](https://zh.wikipedia.org/zh-tw/%E5%A4%AA%E5%B9%B3%E5%B1%B1%E6%A3%AE%E6%9E%97%E9%90%B5%E8%B7%AF)
- 🟡 雲海（介紹）：[維基百科 雲海](https://zh.wikipedia.org/zh-tw/%E9%9B%B2%E6%B5%B7)
- 🟡 用索道和鐵路接力把木頭送下山（第 1 題）：[維基百科 太平山森林鐵路](https://zh.wikipedia.org/zh-tw/%E5%A4%AA%E5%B9%B3%E5%B1%B1%E6%A3%AE%E6%9E%97%E9%90%B5%E8%B7%AF)
- 🟢 山毛櫸是冰河時期留下來的植物（第 3 題）：[國立臺灣史前文化博物館 台灣山毛櫸](https://m.nmp.gov.tw/accessibility/TNHH_12.html)、[林業及自然保育署 台灣山毛櫸步道](https://recreation.forest.gov.tw/Trail/RT?tr_id=013)、[維基百科 台灣山毛櫸](https://zh.wikipedia.org/zh-tw/%E5%8F%B0%E7%81%A3%E5%B1%B1%E6%AF%9B%E6%AB%B8)
- 🟡 翠峰湖靠雨水,水少時分成兩個湖（第 4 題）：[維基百科 翠峰湖](https://zh.wikipedia.org/zh-tw/%E7%BF%A0%E5%B3%B0%E6%B9%96)
- 🟡 檜木有香味、防蟲、不容易腐朽;生長很慢（第 5 題）：[維基百科 檜木](https://zh.wikipedia.org/zh-tw/%E6%AA%9C%E6%9C%A8)、[維基百科 紅檜](https://zh.wikipedia.org/zh-tw/%E7%B4%85%E6%AA%9C)
- 🟡 倒木上長出第二代「雙代木」（第 6 題）：[維基百科 太平山國家森林遊樂區](https://zh.wikipedia.org/zh-tw/%E5%A4%AA%E5%B9%B3%E5%B1%B1%E5%9C%8B%E5%AE%B6%E6%A3%AE%E6%9E%97%E9%81%8A%E6%A8%82%E5%8D%80)

### 龜山島（`guishan`）

特殊條件「海上龜島」：坐船繞島一圈，找到它最像烏龜的角度

- 繞島一圈,船停在四個地方看:1. 正對龜頭 → 2. 側面 → 3. 龜尾那一邊 → 4. 另一個側面。
- 最像烏龜的角度是側面:一頭是抬高的龜頭,中間最高的是龜背,另一頭是又低又長的龜尾,三樣排成一列。兩個側面都算對。
- 不像的角度:正對龜頭只看到一座陡陡的石頭山;從前後看,頭和背疊在一起,像三角形。
- 找到以後,畫面上用虛線把頭、背、尾巴描出來,就完成了。
- 沿路可以看到的東西:龜頭附近的牛奶海、冒白煙的地方。海豚只遠遠看,船不追。

來源：

- 🟢 活火山;形狀像烏龜;龜頭朝太平洋、龜尾朝台灣（介紹、第 3 題、特殊條件）：[地質調查及礦業管理中心 龜山島](https://twgeoref.gsmma.gov.tw/GipOpenWeb/wSite/ct?xItem=148205&ctNode=1407&mp=6)、[地景保育網 龜山島](https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?id=kVsq7hIIvoI%253D&Sn=323)、[維基百科 龜山島](https://zh.wikipedia.org/zh-tw/%E9%BE%9C%E5%B1%B1%E5%B3%B6)
- 🟢 在宜蘭外海;登島要申請;以前有人住,以捕魚為生（介紹、第 6 題）：[交通部觀光署 龜山島](https://www.taiwan.net.tw/m1.aspx?id=c100_164&sno=0001016)、[維基百科 龜山島](https://zh.wikipedia.org/zh-tw/%E9%BE%9C%E5%B1%B1%E5%B3%B6)
- 🟢 牛奶海是海底溫泉和海水混合（介紹、第 1 題、特殊條件）：[地質調查及礦業管理中心 牛奶海](https://twgeoref.gsmma.gov.tw/GipOpenWeb/wSite/ct?xItem=231238&ctNode=1407&mp=6)、[東北角電子報 龜山八景](https://events.necoast-nsa.gov.tw/neco-p/FrontEss/ePaper_view.aspx?sno=00000066&Do=P)
- 🟢 龜尾是礫石灘,隨季節的風和海流擺動（第 2 題）：[地景保育網 龜山島](https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?id=kVsq7hIIvoI%253D&Sn=323)、[東北角電子報 龜山八景](https://events.necoast-nsa.gov.tw/neco-p/FrontEss/ePaper_view.aspx?sno=00000066&Do=P)
- 🟡 從頭城和五結看到不同形狀（第 3 題、特殊條件）：[維基百科 龜山島](https://zh.wikipedia.org/zh-tw/%E9%BE%9C%E5%B1%B1%E5%B3%B6)
- 🟢 怪方蟹住在熱泉旁邊,撿掉下來的浮游生物吃（第 4 題）：[東北角電子報 龜山八景](https://events.necoast-nsa.gov.tw/neco-p/FrontEss/ePaper_view.aspx?sno=00000066&Do=P)、[維基百科 烏龜怪方蟹](https://zh.wikipedia.org/zh-tw/%E7%83%8F%E9%BE%9C%E6%80%AA%E6%96%B9%E8%9F%B9)
- 🟡 飛旋海豚轉圈的幾種說法（第 5 題）：[蘭陽博物館 鯨豚](https://whaleanddolphin.lym.gov.tw/whale_a.html)
- 🟢 飛旋海豚在龜山島附近常見（第 5 題）：[海洋保育署 長吻飛旋海豚](https://www.oca.gov.tw/ch/home.jsp?id=289&parentpath=0%252C5&mcustomize=ocamaritime_view.jsp&dataserno=202103160013)、[交通部觀光署 龜山島](https://www.taiwan.net.tw/m1.aspx?id=c100_164&sno=0001016)
- 🟡 龜尾湖引海水想做漁港,水半鹹半淡（第 6 題）：[宜蘭勁好玩 龜山島](https://travel.yilan.gov.tw/zh-tw/attraction/348/)

### 羅東夜市（`luodong`）

特殊條件「卜肉小廚師」：看顏色、聽聲音，等卜肉炸得剛剛好

- 卜肉的做法:豬里肌去掉筋和肥油,切成長條,沾調味的麵糊,下鍋油炸,炸到金黃色就撈起來,沾胡椒鹽吃。
- 畫面可以分三個階段:麵糊白白的(還沒好)→ 淡黃色(快好了)→ 金黃色(撈起來)。太早撈就放回去再炸一下,炸太久就換一條新的,不扣分。
- 聲音怎麼變沒有查到出處,只當遊戲提示,不要寫成知識句。
- 攤位背景:中山公園四周的民生路、民權路、公園路、興東路。

來源：

- 🟢 夜市在中山公園四周;賣卜肉、糕渣、包心粉圓（介紹）：[宜蘭勁好玩 羅東觀光夜市](https://travel.yilan.gov.tw/zh-tw/attraction/246/)、[維基百科 羅東夜市](https://zh.wikipedia.org/zh-tw/%E7%BE%85%E6%9D%B1%E5%A4%9C%E5%B8%82)
- 🟡 卜肉的「卜」是炸;豬里肌裹麵糊油炸（第 1 題、特殊條件）：[維基百科 卜肉](https://zh.wikipedia.org/zh-tw/%E5%8D%9C%E8%82%89)、[維基百科 宜蘭縣](https://zh.wikipedia.org/zh-tw/%E5%AE%9C%E8%98%AD%E7%B8%A3)
- 🟡 糕渣外冷內熱,雞湯肉漿煮濃、冷卻成凍、切塊油炸（介紹、第 2 題、第 3 題）：[維基百科 糕渣](https://zh.wikipedia.org/zh-tw/%E7%B3%95%E6%B8%A3)、[維基百科 宜蘭縣](https://zh.wikipedia.org/zh-tw/%E5%AE%9C%E8%98%AD%E7%B8%A3)
- 🟡 羅東是原住民語的猴子（第 4 題）：[羅東鎮公所 地名尋根](https://www.lotong.gov.tw/cp.aspx?n=17713)
- 🟢 太平山木材運到羅東,貯木池,空氣中有檜木香（第 5 題）：[羅東鎮公所 認識羅東](https://www.lotong.gov.tw/cp.aspx?n=17711)、[維基百科 羅東林業文化園區](https://zh.wikipedia.org/zh-tw/%E7%BE%85%E6%9D%B1%E6%9E%97%E6%A5%AD%E6%96%87%E5%8C%96%E5%9C%92%E5%8D%80)
- 🟡 蘭陽平原三面環山、東面向海,冬天東北季風帶來雨（第 6 題）：[維基百科 宜蘭縣](https://zh.wikipedia.org/zh-tw/%E5%AE%9C%E8%98%AD%E7%B8%A3)

### 蘇澳冷泉（`suao`）

特殊條件「冷泉實驗家」：把溫度計放對地方，分清楚冷泉和溫泉

- 分成兩組。冷泉:蘇澳冷泉大約二十二度,摸起來涼涼的,一直冒小氣泡(二氧化碳)。溫泉:三十度以上,例如知本溫泉(最熱的地方九十多度)。
- 分的理由:台灣的《溫泉法》把三十度以上的叫溫泉;低於三十度、但是水裡的礦物質成分合標準的叫冷泉。
- 溫度計要放進水裡,等數字不動了再看;不要放在水面上或只碰到池邊的石頭。
- 不要只用「有沒有氣泡」來分,要看溫度計。溫泉太燙不能伸手去摸。

來源：

- 🟢 水溫終年約二十二度;有大量二氧化碳氣泡;以前做彈珠汽水（介紹、第 1 題、第 4 題、特殊條件）：[維基百科 蘇澳冷泉](https://zh.wikipedia.org/zh-tw/%E8%98%87%E6%BE%B3%E5%86%B7%E6%B3%89)、[蘭陽博物館 蘇澳冷泉](https://www.lym.gov.tw/ch/collection/epaper/epaper-detail/Page1760000717110/)、[臺灣地景保育網 蘇澳冷泉](https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?id=kVsq7hIIvoI%253D&Sn=314)、[觀光署 蘇澳鎮](https://www.taiwan.net.tw/m1.aspx?sno=0042291&uid=70&page=1)
- 🟢 地底約五十度,上升時混合地下水,二氧化碳膨脹吸熱（第 2 題）：[維基百科 蘇澳冷泉](https://zh.wikipedia.org/zh-tw/%E8%98%87%E6%BE%B3%E5%86%B7%E6%B3%89)、[臺灣地景保育網 蘇澳冷泉](https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?id=kVsq7hIIvoI%253D&Sn=314)
- 🟡 二氧化碳太多,魚蝦沒辦法生長（第 3 題）：[維基百科 蘇澳冷泉](https://zh.wikipedia.org/zh-tw/%E8%98%87%E6%BE%B3%E5%86%B7%E6%B3%89)
- 🟡 彈珠塞住瓶口,喝時壓進瓶內卡在瓶頸（第 5 題）：[蘭陽博物館 蘇澳冷泉](https://www.lym.gov.tw/ch/collection/epaper/epaper-detail/Page1760000717110/)
- 🟡 軍港、商港、漁港三合一（第 6 題）：[觀光署 蘇澳鎮](https://www.taiwan.net.tw/m1.aspx?sno=0042291&uid=70&page=1)
- 🟡 溫泉法:三十度以上是溫泉,低於三十度而成分合標準的是冷泉（特殊條件）：[維基百科 溫泉](https://zh.wikipedia.org/zh-tw/%E6%BA%AB%E6%B3%89)

### 太魯閣（`taroko`）

特殊條件「峽谷的祕密」：照順序，看河水怎麼把大理石切成峽谷

- 第一步:海底的珊瑚等生物殘骸堆成石灰岩(大約兩億五千萬年前)。
- 第二步:石灰岩埋到地底,又熱又壓,變成大理岩。
- 第三步:兩個板塊互相推擠,把大理岩慢慢抬高,露出地面。
- 第四步:立霧溪帶著砂石往下切,山也繼續升高,切成又窄又深的峽谷。
- 條件只要排「河水切峽谷」的話,用第三、第四步拆開:平平的河床 → 切出淺溝 → 切成深谷 → 壺穴留在高高的岩壁上。
- 🟡 二〇二四年四月花蓮大地震以後,燕子口、砂卡礑、白楊等步道受損,園區部分封閉;二〇二五年十月又因為堰塞湖封閉過。開工時再查一次開放狀況,遊戲裡不要寫「現在可以走燕子口步道」。

來源：

- 🟢 大理岩、立霧溪下切、地殼抬升形成幾乎垂直的峽谷（介紹、第 1 題、特殊條件）：[臺灣地景保育網 燕子口](https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?id=kVsq7hIIvoI%253D&Sn=301)、[文化資產局 太魯閣國家公園](https://twh.boch.gov.tw/taiwan/intro.aspx?id=2&lang=zh_tw)、[觀光署 太魯閣遊客中心](https://www.taiwan.net.tw/m1.aspx?sNo=0001124&id=R43)、[維基百科 太魯閣國家公園](https://zh.wikipedia.org/zh-tw/%E5%A4%AA%E9%AD%AF%E9%96%A3%E5%9C%8B%E5%AE%B6%E5%85%AC%E5%9C%92)
- 🟢 原岩是生物殘骸堆成的石灰岩,變質成大理岩（第 2 題、特殊條件）：[臺灣地景保育網 燕子口](https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?id=kVsq7hIIvoI%253D&Sn=301)、[臺灣地景保育網 九曲洞](https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?id=kVsq7hIIvoI%253D&Sn=298)、[文化資產局 太魯閣申遺之路](https://twh.boch.gov.tw/taiwan/learn_detail.aspx?id=19)
- 🟢 燕子口小洞是壺穴,高懸岩壁是下切和抬升的證據;小雨燕、洋燕（第 3 題、第 4 題）：[臺灣地景保育網 燕子口](https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?id=kVsq7hIIvoI%253D&Sn=301)、[觀光署 太魯閣遊客中心](https://www.taiwan.net.tw/m1.aspx?sNo=0001124&id=R43)、[維基百科 太魯閣國家公園](https://zh.wikipedia.org/zh-tw/%E5%A4%AA%E9%AD%AF%E9%96%A3%E5%9C%8B%E5%AE%B6%E5%85%AC%E5%9C%92)
- 🟡 太魯閣來自太魯閣族的自稱 Truku（第 5 題）：[維基百科 太魯閣國家公園](https://zh.wikipedia.org/zh-tw/%E5%A4%AA%E9%AD%AF%E9%96%A3%E5%9C%8B%E5%AE%B6%E5%85%AC%E5%9C%92)
- 🟡 台灣長鬃山羊的蹄可以卡住岩石,台灣唯一野生牛科（第 6 題）：[維基百科 台灣長鬃山羊](https://zh.wikipedia.org/zh-tw/%E5%8F%B0%E7%81%A3%E9%95%B7%E9%AC%83%E5%B1%B1%E7%BE%8A)
- 🟡 二〇二四年地震和二〇二五年堰塞湖後封閉（特殊條件）：[維基百科 太魯閣國家公園](https://zh.wikipedia.org/zh-tw/%E5%A4%AA%E9%AD%AF%E9%96%A3%E5%9C%8B%E5%AE%B6%E5%85%AC%E5%9C%92)

### 七星潭（`qixingtan`）

特殊條件「疊石頭高手」：在海灘疊好 5 層石頭，再放回原來的地方

- 疊五層:最大最平的石頭放最下面,往上一顆比一顆小;每一顆都要放在下面那顆的正中間,才不會倒。
- 石頭的樣子:圓圓扁扁,灰色、白色、黑色、淡綠色,有的有白色條紋。
- 疊的地方要離海浪遠一點(這裡會有突然的大浪),不下水。
- 最後一定要做「放回原來的地方」這一步,不帶走石頭。倒了就重疊,不扣分。
- 石頭的顏色是照「中央山脈和海岸山脈的各種岩石」畫的,沒有查到每一種的名稱,不要在遊戲裡寫岩石名。

來源：

- 🟢 弧形礫石海灣;原本的湖在一九三六年填平,居民搬到月牙灣,沿用名字（介紹、第 1 題）：[維基百科 七星潭](https://zh.wikipedia.org/zh-tw/%E4%B8%83%E6%98%9F%E6%BD%AD)、[水利署電子報 七星潭](https://www.wra.gov.tw/epaper/Article_Detail.aspx?s=3355&n=30173)
- 🟡 原本的湖形狀像北斗七星（第 2 題）：[維基百科 七星潭](https://zh.wikipedia.org/zh-tw/%E4%B8%83%E6%98%9F%E6%BD%AD)
- 🟢 卵石是被水沖、碰撞摩擦,磨掉尖角（第 3 題）：[教育百科 卵石](https://pedia.cloud.edu.tw/Entry/Detail?title=%E5%8D%B5%E7%9F%B3&search=%E5%8D%B5%E7%9F%B3)、[維基百科 卵石](https://zh.wikipedia.org/zh-tw/%E5%8D%B5%E7%9F%B3)
- 🟡 石頭來自中央山脈和海岸山脈,顏色花紋多（第 4 題、特殊條件）：[地質調查及礦業管理中心 七星潭](https://twgeoref.gsmma.gov.tw/GipOpenWeb/wSite/ct?xItem=96143&ctNode=1407&mp=6)
- 🟢 定置漁網,捉大放小（第 5 題）：[農業易遊網 七星潭摸魚趣](https://ezgo.ardswc.gov.tw/zh-tw/tour/1211/)、[維基百科 七星潭](https://zh.wikipedia.org/zh-tw/%E4%B8%83%E6%98%9F%E6%BD%AD)
- 🟢 不到四百公尺水深驟降;瘋狗浪（第 6 題、特殊條件）：[國家教育研究院 蘇花海岸](https://epaper.naer.edu.tw/edm?content_no=2034&edm_no=80)、[維基百科 七星潭](https://zh.wikipedia.org/zh-tw/%E4%B8%83%E6%98%9F%E6%BD%AD)

### 鯉魚潭（`liyu`）

特殊條件「鯉魚潭划船手」：划船繞過 5 個浮球

- 湖的樣子:南北長、東西窄的長橢圓形,最長大約一點六公里,最寬大約九百三十公尺,四周是山。
- 浮球是遊戲設計的路線,不是湖裡真的東西:五個排成 S 形,照順序從左邊、右邊輪流繞過去。
- 划船的方法:右邊的槳往後划,船會往左轉;左邊的槳往後划,船會往右轉;兩邊一起划就直走。
- 碰到浮球只會輕輕彈開,不扣分。船上的人要穿救生衣。湖邊有水鳥就繞遠一點。

來源：

- 🟢 花蓮最大的湖,湖水來自地底湧泉,終年清澈;可以划船、騎腳踏車（介紹、第 1 題、特殊條件）：[臺灣山林悠遊網 鯉魚山步道群](https://recreation.forest.gov.tw/Trail/RT?tr_id=156)、[地質調查及礦業管理中心 鯉魚潭](https://twgeoref.gsmma.gov.tw/GipOpenWeb/wSite/ct?xItem=151437&ctNode=319)、[維基百科 鯉魚潭_(花蓮縣)](https://zh.wikipedia.org/zh-tw/%E9%AF%89%E9%AD%9A%E6%BD%AD_%28%E8%8A%B1%E8%93%AE%E7%B8%A3%29)
- 🟢 鯉魚山像鯉魚;另一說是從山頂看湖像跳躍的鯉魚（第 2 題）：[臺灣山林悠遊網 鯉魚山步道群](https://recreation.forest.gov.tw/Trail/RT?tr_id=156)、[維基百科 鯉魚潭_(花蓮縣)](https://zh.wikipedia.org/zh-tw/%E9%AF%89%E9%AD%9A%E6%BD%AD_%28%E8%8A%B1%E8%93%AE%E7%B8%A3%29)
- 🟢 河川襲奪和土石堵塞形成的堰塞湖（第 3 題、第 4 題）：[臺灣地景保育網 地景保育通訊](https://landscape.forest.gov.tw/Front/LandscapeNews/communication/Periodicals.aspx?id=7KShBTi6PLM%253D&Cn=28&Sn=216)、[地質調查及礦業管理中心 鯉魚潭](https://twgeoref.gsmma.gov.tw/GipOpenWeb/wSite/ct?xItem=151437&ctNode=319)、[維基百科 河川襲奪](https://zh.wikipedia.org/zh-tw/%E6%B2%B3%E5%B7%9D%E8%A5%B2%E5%A5%AA)
- 🟢 常見黑翅螢、大端黑螢,四、五月最多;螢火蟲發光求偶、溝通（第 5 題）：[臺灣山林悠遊網 鯉魚山步道群](https://recreation.forest.gov.tw/Trail/RT?tr_id=156)、[維基百科 螢火蟲](https://zh.wikipedia.org/zh-tw/%E8%9E%A2%E7%81%AB%E8%9F%B2)
- 🟢 池南的索道(流籠)運送木瓜山的木材;園區保存老火車頭和集材機（第 6 題）：[臺灣山林悠遊網 池南國家森林遊樂區](https://recreation.forest.gov.tw/Forest/RA?typ=0&typ_id=0800002)、[維基百科 池南國家森林遊樂區](https://zh.wikipedia.org/zh-tw/%E6%B1%A0%E5%8D%97%E5%9C%8B%E5%AE%B6%E6%A3%AE%E6%9E%97%E9%81%8A%E6%A8%82%E5%8D%80)

### 清水斷崖（`qingshui`）

特殊條件「斷崖瞭望員」：用望遠鏡，在海上和天空找到 3 樣東西

- 用望遠鏡找三樣:一、海上跳出水面轉圈的飛旋海豚(花蓮外海很常見,身體有深灰、淺灰、白三層顏色)。二、斷崖下面划獨木舟的人(真的有這種活動)。三、天空的小雨燕(全身黑色,腰部和喉嚨是白色,尾巴有一點點分叉)。
- 背景由上到下:長滿樹的山頂、灰白色的山壁、藍色的海。望遠鏡裡的畫面是圓形的,慢慢左右移動。
- 只看不追;海豚不會每次都出現,遊戲裡可以多等一下牠再跳一次。
- 🟡 小雨燕是用太魯閣燕子口的紀錄推的(同一個國家公園的大理岩壁),沒有找到清水斷崖的紀錄。畫之前再對照片。
- 二〇二四年四月大地震以後,觀景台有時候會封閉,不要在遊戲裡寫「現在一定進得去」。

來源：

- 🟢 大理岩、片麻岩堅硬不易崩落,地殼隆起,海浪侵蝕山腳,幾乎垂直（介紹、第 1 題、第 2 題）：[臺灣地景保育網 清水斷崖](https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?id=kVsq7hIIvoI%253D&Sn=306)、[維基百科 清水斷崖](https://zh.wikipedia.org/zh-tw/%E6%B8%85%E6%B0%B4%E6%96%B7%E5%B4%96)、[觀光署 清水斷崖](https://www.taiwan.net.tw/m1.aspx?sNo=0001124&id=2228)
- 🟡 花蓮海岸在大陸板塊斜坡邊緣,離岸不遠水深一千公尺以上（第 3 題）：[水利署 花蓮海岸](https://www.wra.gov.tw/News_Content.aspx?n=3253&s=19363)
- 🟡 北迴鐵路和蘇花改用隧道通過（第 4 題）：[維基百科 清水斷崖](https://zh.wikipedia.org/zh-tw/%E6%B8%85%E6%B0%B4%E6%96%B7%E5%B4%96)
- 🟡 得其黎在太魯閣族語是漁獲豐富（第 5 題）：[移民署 清水斷崖](https://nit.immigration.gov.tw/Multicultural/Detail/11ab380b-9086-42a1-86b0-51d34bb547a9)
- 🟡 清朝開北路,連繫東部和外地、鞏固防守（第 6 題）：[維基百科 蘇花公路](https://zh.wikipedia.org/zh-tw/%E8%98%87%E8%8A%B1%E5%85%AC%E8%B7%AF)、[維基百科 太魯閣國家公園](https://zh.wikipedia.org/zh-tw/%E5%A4%AA%E9%AD%AF%E9%96%A3%E5%9C%8B%E5%AE%B6%E5%85%AC%E5%9C%92)
- 🟡 花蓮外海常見飛旋海豚;斷崖下有獨木舟活動;小雨燕在太魯閣岩壁（特殊條件）：[海洋委員會兒童網 鯨豚](https://event.oac.gov.tw/kids/home.jsp?id=69&parentpath=0%252C6)、[移民署 清水斷崖](https://nit.immigration.gov.tw/Multicultural/Detail/11ab380b-9086-42a1-86b0-51d34bb547a9)、[農業兒童網 臺灣常見海豚](https://kids.moa.gov.tw/view.php?func=knowledge&subfunc=kids_knowledge&category=C20&id=258)、[觀光署 太魯閣遊客中心](https://www.taiwan.net.tw/m1.aspx?sNo=0001124&id=R43)、[維基百科 小白腰雨燕](https://zh.wikipedia.org/zh-tw/%E5%B0%8F%E7%99%BD%E8%85%B0%E9%9B%A8%E7%87%95)

### 玉里（`yuli`）

特殊條件「紅鳥尋蹤人」：在森林裡找到紅色的朱鸝，不驚動牠

- 朱鸝的樣子:大約二十五公分長。公鳥的頭、脖子、胸口上半和翅膀是黑色,背、肚子和尾巴是鮮紅色,嘴巴鉛藍色,眼睛虹膜是白色。母鳥差不多,但是胸口到肚子有白色羽毛和黑色直條紋。
- 躲的地方:闊葉林樹的上層,常常自己一隻,有時候和紅山椒鳥、小卷尾一起活動。
- 線索:先聽到低低的、婉轉的哨音,再看到樹葉中間有一小塊紅色。可以放紅色的葉子、紅山椒鳥當作像的東西。
- 不驚動牠:慢慢移動、不大聲、不播放鳥叫聲。朱鸝很怕吵,築巢時被打擾會放棄巢。動作太快牠就飛到旁邊另一棵樹,不算失敗。
- 🟡 查到朱鸝是花蓮縣鳥,台灣比較穩定的地方有花蓮瑞穗奇美等地;沒有找到寫明「玉里」的紀錄。保育等級不同網頁寫的不一樣(第一級或第二級),遊戲裡只寫「保育類」。

來源：

- 🟢 花東縱谷、秀姑巒溪;玉里大橋在板塊交界,每年升高二到三公分（介紹、第 1 題）：[維基百科 玉里鎮](https://zh.wikipedia.org/zh-tw/%E7%8E%89%E9%87%8C%E9%8E%AE)、[維基百科 玉里大橋](https://zh.wikipedia.org/zh-tw/%E7%8E%89%E9%87%8C%E5%A4%A7%E6%A9%8B)、[蘭陽博物館 板塊交界帶](https://www.lym.gov.tw/ch/collection/epaper/epaper-detail/c262a2cb-79e1-11ed-af51-2760f1289ae7/)
- 🟡 璞石閣改名玉里,璞是未磨的玉（第 2 題）：[維基百科 玉里鎮](https://zh.wikipedia.org/zh-tw/%E7%8E%89%E9%87%8C%E9%8E%AE)
- 🟢 玉里麵現煮現拌,沒有添加物,不能帶走;電風扇吹、翻攪讓麵條有彈性（第 3 題）：[維基百科 玉里麵](https://zh.wikipedia.org/zh-tw/%E7%8E%89%E9%87%8C%E9%BA%B5)、[教育部數位機會中心 玉里美食](https://itaiwan.moe.gov.tw/doc/local_info.php?doc=405&id=4799)
- 🟡 用電風扇吹並翻攪,增加彈性（第 4 題）：[維基百科 玉里麵](https://zh.wikipedia.org/zh-tw/%E7%8E%89%E9%87%8C%E9%BA%B5)
- 🟢 朱鸝的樣子和習性,花蓮縣鳥,怕干擾（第 5 題、特殊條件）：[花蓮縣政府 縣鳥](https://www.hl.gov.tw/cp.aspx?n=32771)、[農業知識入口網 朱鸝](https://kmweb.moa.gov.tw/theme_data.php?theme=bird_illustration&id=38)、[教育百科 朱鸝](https://pedia.cloud.edu.tw/Entry/WikiContent?title=%E6%9C%B1%E9%B8%9D&search=%E6%9C%B1%E9%B8%9D)、[維基百科 朱鸝](https://zh.wikipedia.org/zh-tw/%E6%9C%B1%E9%B8%9D)
- 🟢 赤柯山八、九月金針花;花蕾可以做成乾金針（第 6 題）：[客家委員會 玉里鎮](https://romantichakka.hakka.gov.tw/attraction/HakkaVillage?a=59&id=1193)、[維基百科 萱草](https://zh.wikipedia.org/zh-tw/%E8%90%B1%E8%8D%89)

### 花蓮賞鯨（`hualienport`）

特殊條件「賞鯨解說員」：看噴氣和背鰭的樣子，認出是哪一種鯨豚

- 分四種,每一種看兩個線索:
- 抹香鯨:噴氣低低的、一叢一叢,斜向左前方大約四十五度;頭像長方形,背後面只有一排小突起。下潛前常把大大的三角形尾巴舉出水面。
- 花紋海豚(瑞氏海豚):背鰭在背的正中間,又高又彎像鐮刀;頭圓圓的,身上有很多白色刮痕,年紀大的看起來很白。
- 飛旋海豚:嘴巴細長,身體有深灰、中灰、白三層顏色;會跳出水面轉圈,常常一大群。
- 弗氏海豚:身體短胖,背鰭是小小的三角形,有一條黑色帶子從眼睛往後延伸。
- 只比背鰭的話:高的鐮刀形是花紋海豚,小三角形是弗氏海豚;抹香鯨沒有明顯的背鰭,要看噴氣。分海豚就看背鰭和身體的花紋。
- 分錯就再給一個線索,不扣分。船和鯨豚要保持距離。

來源：

- 🟢 花蓮離岸不遠水深一千公尺以上;黑潮經過;常見海豚（介紹）：[水利署 花蓮海岸](https://www.wra.gov.tw/News_Content.aspx?n=3253&s=19363)、[國家教育研究院 蘇花海岸](https://epaper.naer.edu.tw/edm?content_no=2034&edm_no=80)、[東部海岸國家風景區 賞鯨](https://www.eastcoast-nsa.gov.tw/zh-tw/travel/whale-watching/)、[海洋委員會兒童網 鯨豚](https://event.oac.gov.tw/kids/home.jsp?id=69&parentpath=0%252C6)
- 🟡 抹香鯨只有左鼻孔呼吸,噴氣往左前方約四十五度（第 1 題、特殊條件）：[維基百科 抹香鯨](https://zh.wikipedia.org/zh-tw/%E6%8A%B9%E9%A6%99%E9%AF%A8)
- 🟢 鯨豚是用肺呼吸的哺乳類（第 2 題）：[東部海岸國家風景區 賞鯨](https://www.eastcoast-nsa.gov.tw/zh-tw/travel/whale-watching/)、[維基百科 抹香鯨](https://zh.wikipedia.org/zh-tw/%E6%8A%B9%E9%A6%99%E9%AF%A8)
- 🟢 花紋海豚的疤痕隨年紀增加;鐮刀形高背鰭（第 3 題、特殊條件）：[海洋保育署 瑞氏海豚](https://www.oca.gov.tw/ch/home.jsp?id=289&parentpath=0%252C5&mcustomize=ocamaritime_view.jsp&dataserno=202103160009)、[農業兒童網 臺灣常見海豚](https://kids.moa.gov.tw/view.php?func=knowledge&subfunc=kids_knowledge&category=C20&id=258)
- 🟢 飛旋海豚轉圈、三層體色（第 4 題、特殊條件）：[東部海岸國家風景區 賞鯨](https://www.eastcoast-nsa.gov.tw/zh-tw/travel/whale-watching/)、[農業兒童網 臺灣常見海豚](https://kids.moa.gov.tw/view.php?func=knowledge&subfunc=kids_knowledge&category=C20&id=258)
- 🟡 黑潮雜質和營養鹽少,較少反射陽光,顏色深（第 5 題）：[維基百科 黑潮](https://zh.wikipedia.org/zh-tw/%E9%BB%91%E6%BD%AE)
- 🟡 賞鯨五不守則（第 6 題）：[海洋委員會兒童網 鯨豚](https://event.oac.gov.tw/kids/home.jsp?id=69&parentpath=0%252C6)
- 🟢 弗氏海豚短胖、小三角形背鰭、過眼黑帶（特殊條件）：[農業兒童網 臺灣常見海豚](https://kids.moa.gov.tw/view.php?func=knowledge&subfunc=kids_knowledge&category=C20&id=258)、[維基百科 弗氏海豚](https://zh.wikipedia.org/zh-tw/%E5%BC%97%E6%B0%8F%E6%B5%B7%E8%B1%9A)

### 池上伯朗大道（`chishang`）

特殊條件「稻田四格畫」：把插秧、長高、結穗、收割排好

- 一、插秧:田裡有水,一排一排綠色的小秧苗,大約八到十公分高,田水像鏡子一樣。
- 二、長高:一株分成很多株(叫做分蘗),整片田變成濃濃的綠色。中間會把水放掉「曬田」。
- 三、結穗:稻穗從葉子中間長出來,開很小的白色小花,再慢慢長出稻穀;這時候稻穗還是綠色,直直的。
- 四、收割:稻穀變成金黃色,稻穗重得彎下來,收割機開進田裡。
- 辨認的線索:有沒有水、葉子的高度、稻穗的顏色和彎不彎。
- 人站在路上看,不踩進田裡。

來源：

- 🟢 伯朗大道沒有電線桿和房子,遠方是山;因為咖啡廣告出名（介紹、第 1 題）：[觀光署 伯朗大道](https://www.taiwan.net.tw/m1.aspx?sNo=0001016&id=A12-00329)、[維基百科 伯朗大道](https://zh.wikipedia.org/zh-tw/%E4%BC%AF%E6%9C%97%E5%A4%A7%E9%81%93)
- 🟡 池上在大坡池上方;大坡池是斷層池、有湧泉（第 2 題）：[維基百科 池上鄉](https://zh.wikipedia.org/zh-tw/%E6%B1%A0%E4%B8%8A%E9%84%89)、[維基百科 大坡池](https://zh.wikipedia.org/zh-tw/%E5%A4%A7%E5%9D%A1%E6%B1%A0)
- 🟡 溪水和表土含有機質、礦物質;池上米和池上便當有名（介紹、第 3 題）：[維基百科 池上鄉](https://zh.wikipedia.org/zh-tw/%E6%B1%A0%E4%B8%8A%E9%84%89)、[維基百科 池上便當](https://zh.wikipedia.org/zh-tw/%E6%B1%A0%E4%B8%8A%E4%BE%BF%E7%95%B6)
- 🟡 曬田讓根往下長、不容易倒（第 4 題）：[農業知識入口網 曬田](https://kmweb.moa.gov.tw/theme_data.php?theme=pedia&sub_theme=km&id=2488)、[農業知識入口網 分蘗](https://kmweb.moa.gov.tw/theme_data.php?theme=pedia&sub_theme=km&id=550)
- 🟡 便當從車站月台、列車上賣起,因為火車慢;木片盒（第 5 題、第 6 題）：[維基百科 池上飯包](https://zh.wikipedia.org/zh-tw/%E6%B1%A0%E4%B8%8A%E9%A3%AF%E5%8C%85)
- 🟢 插秧、分蘗、抽穗開花、金黃收割的順序（特殊條件）：[龍安國小 稻米的一生](https://info.lnes.tp.edu.tw/site4rice/rice.htm)、[農業知識入口網 分蘗](https://kmweb.moa.gov.tw/theme_data.php?theme=pedia&sub_theme=km&id=550)、[維基百科 水稻](https://zh.wikipedia.org/zh-tw/%E6%B0%B4%E7%A8%BB)

### 知本溫泉（`zhiben`）

特殊條件「黃裳鳳蝶變身」：把黃裳鳳蝶從卵到長出翅膀的樣子排好

- 第一步 卵:橙黃色的小圓球,一顆一顆分開,產在馬兜鈴的葉子上或附近的枯枝上。
- 第二步 幼蟲:黃褐色,有黑色條紋和一根一根軟軟的肉棘(尖端粉紅色),吃馬兜鈴的葉子,一共五齡,越長越大。
- 第三步 蛹:像捲起來的枯葉,黃褐色,用一條細絲像腰帶一樣把自己綁在枝條上。
- 第四步 成蟲:展翅後很大,前翅黑色(顏色對照片再確認),後翅金黃色。公的後翅是一大片金黃,母的比較大,後翅多一排黑色斑。
- 難一點可以在幼蟲中間多加一張「小幼蟲 → 大幼蟲」。
- 只看不摸:黃裳鳳蝶是保育類,馬兜鈴有毒,都不要碰。
- 🟡 黃裳鳳蝶分布在全島低海拔地區;讀到的知本網頁只寫「賞蝶」,沒有寫明是這一種。

來源：

- 🟢 無色無味的碳酸氫鈉泉,最高九十多度,以前從河床冒出（介紹、第 1 題）：[觀光署 知本溫泉](https://www.taiwan.net.tw/m1.aspx?sNo=0001123&id=772)、[維基百科 知本溫泉](https://zh.wikipedia.org/zh-tw/%E7%9F%A5%E6%9C%AC%E6%BA%AB%E6%B3%89)、[卑南鄉公所 知本溫泉](https://www.beinan.gov.tw/portfolio-item/%E7%9F%A5%E6%9C%AC%E6%BA%AB%E6%B3%89/)、[臺灣山林悠遊網 知本](https://recreation.forest.gov.tw/Forest/RA?amp=&typ=0&typ_id=0700001)
- 🟡 知本來自卑南語卡大地布,團結、在一起（第 2 題）：[維基百科 知本溫泉](https://zh.wikipedia.org/zh-tw/%E7%9F%A5%E6%9C%AC%E6%BA%AB%E6%B3%89)
- 🟢 白榕氣根著地變成支柱根,千根榕（第 3 題）：[農業易遊網 知本森林療育](https://ezgo.ardswc.gov.tw/zh-tw/tour/1224/)、[臺灣山林悠遊網 知本](https://recreation.forest.gov.tw/Forest/RA?amp=&typ=0&typ_id=0700001)
- 🟢 幼蟲吃馬兜鈴,毒留在體內;臭角驅敵（第 4 題）：[農業知識入口網 黃裳鳳蝶](https://kmweb.moa.gov.tw/theme_data.php?theme=butterfly_illustration&id=21)、[維基百科 黃裳鳳蝶](https://zh.wikipedia.org/zh-tw/%E9%BB%83%E8%A3%B3%E9%B3%B3%E8%9D%B6)、[維基百科 鳳蝶科](https://zh.wikipedia.org/zh-tw/%E9%B3%B3%E8%9D%B6%E7%A7%91)
- 🟢 蛹像捲曲的枯葉;卵、幼蟲、蛹、成蟲的樣子;保育類（第 5 題、特殊條件）：[農業知識入口網 黃裳鳳蝶](https://kmweb.moa.gov.tw/theme_data.php?theme=butterfly_illustration&id=21)、[維基百科 黃裳鳳蝶](https://zh.wikipedia.org/zh-tw/%E9%BB%83%E8%A3%B3%E9%B3%B3%E8%9D%B6)
- 🟡 釋迦沒軟就冷藏會變黑變硬;台東產量最多（第 6 題）：[維基百科 番荔枝](https://zh.wikipedia.org/zh-tw/%E7%95%AA%E8%8D%94%E6%9E%9D)
- 🟡 知本和北投溫泉的地質不同（第 1 題）：[維基百科 台灣溫泉](https://zh.wikipedia.org/zh-tw/%E5%8F%B0%E7%81%A3%E6%BA%AB%E6%B3%89)

### 三仙台（`sanxiantai`）

特殊條件「跨海拱橋」：數出橋有幾個拱，走到對面的小島

- 橋的樣子:紅色的跨海步橋,一共八個拱,一個接一個像波浪,一頭是台灣本島的海邊,另一頭是三仙台小島。答案是 8 個拱。
- 數法:從岸邊往小島,一個一個點亮拱,數完才走過橋。
- 走到小島以後看得到:三塊巨大的岩石、壺穴、海蝕溝、海蝕洞(合歡洞)、林投。
- 注意:觀光署公告八拱橋正在整修、暫時封閉,預計民國 116 年 12 月完工。遊戲裡可以照走,但不要寫「現在就可以走過去」;要提醒的話可以寫「出發前先查橋有沒有開放」。

來源：

- 🟢 原本是岬角,海水侵蝕後變成離岸島;八拱跨海步橋像龍;三塊巨石和八仙傳說（介紹、第 2 題、特殊條件）：[臺灣地景保育網 三仙台](https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?id=kVsq7hIIvoI%253D&Sn=266)、[觀光署 三仙台](https://www.taiwan.net.tw/m1.aspx?sNo=0001016&id=745)、[維基百科 三仙台](https://zh.wikipedia.org/zh-tw/%E4%B8%89%E4%BB%99%E5%8F%B0)
- 🟡 以前趁退潮涉水過去,1987 年八拱橋完工（第 1 題）：[臺灣地景保育網 三仙台](https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?id=kVsq7hIIvoI%253D&Sn=266)
- 🟢 火山角礫岩(火山集塊岩)（第 3 題）：[臺灣地景保育網 三仙台](https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?id=kVsq7hIIvoI%253D&Sn=266)、[臺東農場 三仙台](https://www.taitungfarm.gov.tw/sp/travel_view?id=1)
- 🟡 壺穴由打轉的石頭磨成;三仙台最大的直徑 5 公尺（第 4 題）：[維基百科 壺穴](https://zh.wikipedia.org/zh-tw/%E5%A3%BA%E7%A9%B4)、[維基百科 三仙台](https://zh.wikipedia.org/zh-tw/%E4%B8%89%E4%BB%99%E5%8F%B0)
- 🟡 比西里岸是牧羊之地;阿美族海龍傳說（第 5 題）：[維基百科 三仙台](https://zh.wikipedia.org/zh-tw/%E4%B8%89%E4%BB%99%E5%8F%B0)
- 🟢 三仙台島區是自然保護區,不採集動植物;林投、台灣海棗、白水木（第 6 題）：[臺東農場 三仙台](https://www.taitungfarm.gov.tw/sp/travel_view?id=1)、[維基百科 三仙台](https://zh.wikipedia.org/zh-tw/%E4%B8%89%E4%BB%99%E5%8F%B0)
- 🟡 八拱橋整修封閉,預計 116 年 12 月完工（特殊條件）：[觀光署 三仙台](https://www.taiwan.net.tw/m1.aspx?sNo=0001016&id=745)

### 綠島（`ludao`）

特殊條件「浮潛記錄員」：認出 5 種珊瑚礁的魚，只看不碰

- 5 種綠島看得到的魚(樣子):①蝴蝶魚:身體扁扁像盤子,嘴巴小小尖尖,很多種的眼睛上有一條黑色直帶;②鸚哥魚:嘴巴像鳥嘴,身體大、顏色鮮豔;③小丑魚(海葵魚):躲在海葵的觸手中間;④雀鯛:身體小小的、蛋形,常常一大群;⑤刺尾鯛:身體扁扁的橢圓形,尾巴根部有硬棘。
- 其他可以當背景的:花園鰻(在比較深的沙地上,一根一根從洞裡探出來;石朗外海的沙地就有,正好是遊戲主角的同類)。
- 怎麼認:看嘴巴、身體形狀和躲的地方,不要只看顏色。
- 地點:石朗、柴口是有名的浮潛區。只看不碰:不踩珊瑚、不餵魚、不追魚。

來源：

- 🟢 海底火山噴發形成,四周是裙狀珊瑚礁;浮潛很盛行（介紹）：[東部海岸國家風景區 探索綠島](https://www.eastcoast-nsa.gov.tw/greenisland/zh-tw/experience/explore)、[法務部矯正署綠島監獄 名稱之由來](https://www.gip.moj.gov.tw/289577/289578/289580/289581/539699/post)、[東部海岸國家風景區 石朗](https://www.eastcoast-nsa.gov.tw/greenisland/zh-tw/attractions/detail/66)
- 🟢 火燒島的由來:火山集塊岩如燻墨、草木焦黃;1949 年改名（第 1 題）：[法務部矯正署綠島監獄 名稱之由來](https://www.gip.moj.gov.tw/289577/289578/289580/289581/539699/post)、[維基百科 綠島鄉](https://zh.wikipedia.org/zh-tw/%E7%B6%A0%E5%B3%B6%E9%84%89)、[東部海岸國家風景區 探索綠島](https://www.eastcoast-nsa.gov.tw/greenisland/zh-tw/experience/explore)
- 🟢 朝日溫泉是海水滲入地下受地熱加熱再湧出（第 2 題）：[東部海岸國家風景區 朝日溫泉](https://www.eastcoast-nsa.gov.tw/greenisland/zh-tw/attractions/detail/95)、[臺灣地景保育網 朝日溫泉](https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?id=kVsq7hIIvoI%253D&Sn=238)、[維基百科 朝日溫泉](https://zh.wikipedia.org/zh-tw/%E6%9C%9D%E6%97%A5%E6%BA%AB%E6%B3%89)
- 🟢 珊瑚是珊瑚蟲組成的動物;大香菇約千年、2016 年颱風倒塌（第 3 題）：[維基百科 珊瑚](https://zh.wikipedia.org/zh-tw/%E7%8F%8A%E7%91%9A)、[東部海岸國家風景區 暢海洋](https://www.eastcoast-nsa.gov.tw/greenisland/zh-tw/experience/sea)、[東部海岸國家風景區 石朗](https://www.eastcoast-nsa.gov.tw/greenisland/zh-tw/attractions/detail/66)
- 🟡 鸚哥魚啃食藻類並排出沙子;綠島有鸚哥魚（第 4 題）：[維基百科 鸚嘴魚](https://zh.wikipedia.org/zh-tw/%E9%B8%9A%E5%98%B4%E9%AD%9A)、[臺灣魚類資料庫 綠島潛點](https://fishdb.sinica.edu.tw/chi/culture/a10.php)
- 🟡 胡佛總統號觸礁,美國人捐款蓋燈塔（第 5 題）：[維基百科 綠島燈塔](https://zh.wikipedia.org/zh-tw/%E7%B6%A0%E5%B3%B6%E7%87%88%E5%A1%94)
- 🟡 紀念園區以前關押政治犯（第 6 題）：[維基百科 白色恐怖綠島紀念園區](https://zh.wikipedia.org/zh-tw/%E7%99%BD%E8%89%B2%E6%81%90%E6%80%96%E7%B6%A0%E5%B3%B6%E7%B4%80%E5%BF%B5%E5%9C%92%E5%8D%80)
- 🟢 綠島常見魚類:蝴蝶魚、鸚哥魚、海葵魚、雀鯛、刺尾鯛;花園鰻（特殊條件）：[臺灣魚類資料庫 綠島潛點](https://fishdb.sinica.edu.tw/chi/culture/a10.php)、[東部海岸國家風景區 暢海洋](https://www.eastcoast-nsa.gov.tw/greenisland/zh-tw/experience/sea)、[維基百科 蝴蝶魚科](https://zh.wikipedia.org/zh-tw/%E8%9D%B4%E8%9D%B6%E9%AD%9A%E7%A7%91)、[維基百科 刺尾魚科](https://zh.wikipedia.org/zh-tw/%E5%88%BA%E5%B0%BE%E9%AD%9A%E7%A7%91)、[維基百科 雀鯛科](https://zh.wikipedia.org/zh-tw/%E9%9B%80%E9%AF%9B%E7%A7%91)、[維基百科 小丑魚](https://zh.wikipedia.org/zh-tw/%E5%B0%8F%E4%B8%91%E9%AD%9A)

### 蘭嶼（`lanyu`）

特殊條件「拼板舟學徒」：把一片一片木板，拼成一艘拼板舟

- 排的順序:①先放船底的龍骨(硬木,從船頭到船尾,大船用 3 塊);②兩側的船板由下往上,一層一層往上拼,左右一樣多;③每一層都用木釘接起來,不用鐵釘;④縫隙塞進蘭嶼花椒根部的纖維,防止滲水;⑤刻花紋,塗上白、黑、紅三色;⑥船頭、船尾畫上船眼(像太陽放射光芒的圓形)。
- 數量:小船大約 21 塊木板,大船大約 27 塊(史前館展出的十人大船是 21 塊:龍骨 3 塊、兩側各 9 塊)。遊戲可以簡化成 7~9 塊。
- 船的樣子:細細長長,頭尾尖尖地高高翹起。
- 尊重文化:拼板舟是達悟族重要的船。文字用「學習怎麼拼」的語氣,並提醒到蘭嶼時,沒有主人同意不要碰船、不要坐上去。族名可以寫「達悟族(雅美族)」。

來源：

- 🟢 拼板舟的木板、木釘、填縫、三色和船眼（介紹、第 2 題、特殊條件）：[國立臺灣史前文化博物館 拼板舟](https://m.nmp.gov.tw/accessibility/AH_15.html)、[國立臺灣歷史博物館 單人拼板舟](https://collections.nmth.gov.tw/CollectionContent.aspx?a=132&rno=2003.012.0074.0001)
- 🟢 達悟族是海洋民族,春夏捕飛魚（介紹）：[維基百科 達悟族](https://zh.wikipedia.org/zh-tw/%E9%81%94%E6%82%9F%E6%97%8F)、[維基百科 蘭嶼](https://zh.wikipedia.org/zh-tw/%E8%98%AD%E5%B6%BC)、[臺灣世界遺產潛力點 蘭嶼](https://twh.boch.gov.tw/taiwan/intro.aspx?id=11&lang=zh_tw)
- 🟡 船眼有避邪作用,人形紋代表家族英雄（第 1 題）：[臺灣世界遺產潛力點 蘭嶼](https://twh.boch.gov.tw/taiwan/intro.aspx?id=11&lang=zh_tw)、[國立臺灣史前文化博物館 拼板舟](https://m.nmp.gov.tw/accessibility/AH_15.html)
- 🟢 半地下的主屋防颱風和強風,涼台通風（第 3 題）：[臺灣世界遺產潛力點 蘭嶼](https://twh.boch.gov.tw/taiwan/intro.aspx?id=11&lang=zh_tw)、[國立臺灣藝術教育館 蘭嶼傳統住屋](https://web.arte.gov.tw/publicart/unit1/U1_2_2_1_.html)、[維基百科 蘭嶼雅美族野銀部落傳統建築](https://zh.wikipedia.org/zh-tw/%E8%98%AD%E5%B6%BC%E9%9B%85%E7%BE%8E%E6%97%8F%E9%87%8E%E9%8A%80%E9%83%A8%E8%90%BD%E5%82%B3%E7%B5%B1%E5%BB%BA%E7%AF%89)
- 🟡 飛魚為了躲避鮪魚、鬼頭刀而滑翔（第 4 題）：[維基百科 飛魚](https://zh.wikipedia.org/zh-tw/%E9%A3%9B%E9%AD%9A)
- 🟢 飛魚隨黑潮來到蘭嶼;招魚祭（第 5 題）：[臺灣世界遺產潛力點 蘭嶼](https://twh.boch.gov.tw/taiwan/intro.aspx?id=11&lang=zh_tw)、[維基百科 飛魚季](https://zh.wikipedia.org/zh-tw/%E9%A3%9B%E9%AD%9A%E5%AD%A3)
- 🟡 蘭嶼角鴞用自然腐朽的樹洞,公母叫聲不同（第 6 題）：[維基百科 蘭嶼角鴞](https://zh.wikipedia.org/zh-tw/%E8%98%AD%E5%B6%BC%E8%A7%92%E9%B4%9E)

### 鹿野高台（`luye`）

特殊條件「熱氣球駕駛員」：升高或降低找到順風，飛到終點

- 玩法根據:熱氣球不能自己轉彎,只能升高或降低。加熱(開燃燒器)會升高,停止加熱、空氣變冷會慢慢下降。
- 風的安排:把天空分成 3~4 層,每一層的風向不同(例如低空往左、中間往右、高空往前),玩家換高度找到往終點的風。實際上高度越高,風向大多會慢慢順時針改變。
- 動作要慢:加熱以後過一下才會上升,不會馬上停。
- 適合飛的天氣:清晨或傍晚、風小、不下雨、不太熱(32 度以下)。
- 風景:草坡、茶園、棋盤一樣的龍田村、卑南溪。飄過頭就再換一層風,沒有失敗。

來源：

- 🟢 草坡和縱谷、卑南溪谷的視野;夏天的熱氣球嘉年華;清晨傍晚（介紹）：[觀光署 鹿野高台](https://www.taiwan.net.tw/m1.aspx?sNo=0001016&id=A12-00330)、[觀光亮點獎 鹿野高台](https://spotlightaward.taiwan.net.tw/tourpage.php?tag=4&id=bed39a8e-fe4e-4bb0-ab19-2cd59ff0b356)、[維基百科 臺灣國際熱氣球嘉年華](https://zh.wikipedia.org/zh-tw/%E8%87%BA%E7%81%A3%E5%9C%8B%E9%9A%9B%E7%86%B1%E6%B0%A3%E7%90%83%E5%98%89%E5%B9%B4%E8%8F%AF)、[臺灣國際熱氣球嘉年華 常見問題](https://balloontaiwan.taitung.gov.tw/zh-tw/faq/experience)
- 🟢 加熱空氣、密度變小而上升（第 1 題、特殊條件）：[臺灣國際熱氣球嘉年華 熱氣球原理](https://balloontaiwan.taitung.gov.tw/zh-tw/about/flying-theory)、[維基百科 熱氣球](https://zh.wikipedia.org/zh-tw/%E7%86%B1%E6%B0%A3%E7%90%83)
- 🟡 隨風飛行,改變高度找不同風向（第 2 題、特殊條件）：[臺灣國際熱氣球嘉年華 熱氣球原理](https://balloontaiwan.taitung.gov.tw/zh-tw/about/flying-theory)
- 🟡 清晨傍晚氣流穩定;風大、下雨、太熱不適合（第 3 題、特殊條件）：[臺灣國際熱氣球嘉年華 常見問題](https://balloontaiwan.taitung.gov.tw/zh-tw/faq/experience)、[臺灣國際熱氣球嘉年華 熱氣球原理](https://balloontaiwan.taitung.gov.tw/zh-tw/about/flying-theory)
- 🟡 最早的乘客是羊、鴨、公雞（第 4 題）：[維基百科 熱氣球](https://zh.wikipedia.org/zh-tw/%E7%86%B1%E6%B0%A3%E7%90%83)
- 🟡 鹿野地名的兩種說法（第 5 題）：[維基百科 鹿野鄉](https://zh.wikipedia.org/zh-tw/%E9%B9%BF%E9%87%8E%E9%84%89)
- 🟡 紅烏龍的製法和由來;當地產紅烏龍（第 6 題）：[維基百科 紅烏龍](https://zh.wikipedia.org/zh-tw/%E7%B4%85%E7%83%8F%E9%BE%8D)、[農村水保署臺東分署 龍田社區](https://taitung.ardswc.gov.tw/Topic/show_detail?id=299d7dac5b3742ce8632b8e657a5c363)
- 🟢 龍田村棋盤式道路（特殊條件）：[農村水保署臺東分署 龍田社區](https://taitung.ardswc.gov.tw/Topic/show_detail?id=299d7dac5b3742ce8632b8e657a5c363)、[花東縱谷自行車網 鹿野龍田](https://theme.erv-nsa.gov.tw/bike/zh-tw/themes/luye)

### 七美雙心石滬（`penghu_qimei`）

特殊條件「雙心石滬修復師」：用石頭把石滬的缺口補好

- 拼的順序:①最底層放又大又重的玄武岩;②上一層的石頭放在下層兩塊石頭的中間,交錯疊(像疊磚,不要一直線對齊);③大的縫隙塞進小塊的玄武岩或咾咕石;④越往上牆越窄;⑤最上面一層的石頭斜斜地插緊。
- 不用水泥,要留小縫讓海水流過。
- 時間:一定是退潮的時候修,漲潮就收工。可以做成「漲潮以前補好,補不完下次退潮再來」,沒有失敗。
- 樣子:兩個心形的滬房連在一起,旁邊有長長彎彎的石牆(伸腳)。玄武岩是黑褐色,咾咕石是灰白色、有很多小洞。
- 真的石滬只能由師傅修理,提醒大家遠遠看就好,不要踩石牆、搬石頭。

來源：

- 🟢 兩個心形滬房、潮間帶的捕魚陷阱,退潮後魚被困住（介紹、第 1 題、特殊條件）：[維基百科 七美雙心石滬](https://zh.wikipedia.org/zh-tw/%E4%B8%83%E7%BE%8E%E9%9B%99%E5%BF%83%E7%9F%B3%E6%BB%AC)、[維基百科 澎湖石滬](https://zh.wikipedia.org/zh-tw/%E6%BE%8E%E6%B9%96%E7%9F%B3%E6%BB%AC)、[觀光署兒童網 雙心石滬](https://child.taiwan.net.tw/0000000175.htm)、[馬祖日報 雙心石滬修復](https://www.matsu-news.gov.tw/news/article/210970)
- 🟢 兩側彎曲的伸腳讓魚游不出去（第 1 題）：[農業易遊網 吉貝石滬文化館](https://ezgo.ardswc.gov.tw/zh-tw/spot/735/)、[維基百科 澎湖石滬](https://zh.wikipedia.org/zh-tw/%E6%BE%8E%E6%B9%96%E7%9F%B3%E6%BB%AC)
- 🟢 玄武岩和咾咕石(珊瑚礁石灰岩)（第 2 題、特殊條件）：[觀光署兒童網 雙心石滬](https://child.taiwan.net.tw/0000000175.htm)、[維基百科 七美雙心石滬](https://zh.wikipedia.org/zh-tw/%E4%B8%83%E7%BE%8E%E9%9B%99%E5%BF%83%E7%9F%B3%E6%BB%AC)、[馬祖日報 雙心石滬修復](https://www.matsu-news.gov.tw/news/article/210970)
- 🟡 不用凝固劑,石頭交錯疊、小石塞縫（第 3 題、特殊條件）：[維基百科 澎湖石滬](https://zh.wikipedia.org/zh-tw/%E6%BE%8E%E6%B9%96%E7%9F%B3%E6%BB%AC)
- 🟡 颱風吹倒後重建,1937 年完成,多一個滬房（第 4 題）：[維基百科 七美雙心石滬](https://zh.wikipedia.org/zh-tw/%E4%B8%83%E7%BE%8E%E9%9B%99%E5%BF%83%E7%9F%B3%E6%BB%AC)、[澎湖縣文化資產手冊 雙心石滬](https://www.penghu.gov.tw/ebook/07/files/basic-html/page168.html)
- 🟢 秋冬東北季風讓漁獲較多;風浪也會打壞石牆（第 5 題）：[維基百科 澎湖石滬](https://zh.wikipedia.org/zh-tw/%E6%BE%8E%E6%B9%96%E7%9F%B3%E6%BB%AC)、[馬祖日報 雙心石滬修復](https://www.matsu-news.gov.tw/news/article/210970)、[中山大學 搶救雙心石滬](https://www.nsysu.edu.tw/p/404-1000-40999.php?Lang=zh-tw)
- 🟡 趁退潮修理,漲潮收工（第 6 題、特殊條件）：[馬祖日報 雙心石滬修復](https://www.matsu-news.gov.tw/news/article/210970)

### 吉貝（`jibei`）

特殊條件「沙灘清潔隊」：把沙灘上的垃圾撿乾淨，分類放好

- 可回收:寶特瓶、鋁罐、鐵罐、玻璃瓶(空的)。
- 漁業垃圾:破漁網、浮球、繩子、保麗龍塊(漁網會纏住海裡的動物,要另外放、請大人處理)。
- 一般垃圾:吸管、塑膠袋、菸蒂、破掉的塑膠碎片。
- 留在沙灘上(不是垃圾):貝殼、珊瑚碎屑、海草、漂流木、活的螃蟹和寄居蟹。這一組是重點:沙灘就是貝殼和珊瑚碎片堆成的,不要帶走。
- 提醒:戴手套;尖的、碎的玻璃和針請大人撿。遊戲裡不要直接用手抓。

來源：

- 🟢 金黃色沙嘴,由珊瑚碎屑和貝殼砂堆積（介紹、第 1 題、特殊條件）：[澎湖國家風景區 吉貝沙尾](https://www.penghu-nsa.gov.tw/TravelInformationAccommodationDetailC001200.aspx?Cond=6c0cd820-bc9e-4f26-a7f7-1d06f3c8ebec&SortType=1&SearchAdvanced=False&Language=1028)、[臺灣地景保育網 吉貝嶼](https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?id=kVsq7hIIvoI%253D&Sn=13)、[觀光署 吉貝嶼](https://taiwan.net.tw/m1.aspx?id=663&sNo=0001125)
- 🟡 沿岸流隨季節風向改變,沙尾形狀跟著變（第 2 題）：[澎湖國家風景區 吉貝沙尾](https://www.penghu-nsa.gov.tw/TravelInformationAccommodationDetailC001200.aspx?Cond=6c0cd820-bc9e-4f26-a7f7-1d06f3c8ebec&SortType=1&SearchAdvanced=False&Language=1028)
- 🟡 島形像螺貝,舊名嘉貝嶼（第 3 題）：[維基百科 吉貝嶼](https://zh.wikipedia.org/zh-tw/%E5%90%89%E8%B2%9D%E5%B6%BC)
- 🟡 天人菊細毛防止水分散失;縣花、菊島、耐旱耐鹽（第 4 題）：[維基百科 澎湖特色植物](https://zh.wikipedia.org/zh-hant/%E6%BE%8E%E6%B9%96%E7%89%B9%E8%89%B2%E6%A4%8D%E7%89%A9)、[農業知識入口網 天人菊](https://kmweb.moa.gov.tw/theme_data.php?theme=plant_illustration&id=10)
- 🟡 仙人掌果肉紫紅色、葉變針刺;仙人掌冰（第 5 題）：[維基百科 澎湖特色植物](https://zh.wikipedia.org/zh-hant/%E6%BE%8E%E6%B9%96%E7%89%B9%E8%89%B2%E6%A4%8D%E7%89%A9)
- 🟢 吉貝有八十多座石滬,最密集;退潮困住魚（第 6 題）：[維基百科 吉貝嶼](https://zh.wikipedia.org/zh-tw/%E5%90%89%E8%B2%9D%E5%B6%BC)、[觀光署 吉貝嶼](https://taiwan.net.tw/m1.aspx?id=663&sNo=0001125)、[維基百科 澎湖石滬](https://zh.wikipedia.org/zh-tw/%E6%BE%8E%E6%B9%96%E7%9F%B3%E6%BB%AC)
- 🟢 海邊常見垃圾種類:瓶蓋、吸管、塑膠袋、寶特瓶、漁網;漂流木是自然的（特殊條件）：[新北市環保局 海廢調查](https://www.epd.ntpc.gov.tw/StaticPage/marine-debris-results)、[維基百科 海洋垃圾](https://zh.wikipedia.org/zh-tw/%E6%B5%B7%E6%B4%8B%E5%9E%83%E5%9C%BE)

### 澎湖跨海大橋（`penghubridge`）

特殊條件「跨海大橋駕駛」：過橋時吹來強風，穩穩開到對岸

- 橋的樣子:白沙和西嶼兩頭各有一座半圓形拱門(寫著「澎湖跨海大橋」),橋長 2,494 公尺,雙線道,一來一往。
- 風:冬天吹東北季風,風從北邊來。從白沙開往西嶼(大約往西)時,風大多從右手邊吹來,車子會被往左推,要輕輕往右修正。
- 玩法建議:陣風來以前先有提示(旗子飄、海浪變大),玩家慢慢開、輕輕修正方向。偏了就慢下來回到車道,不會掉下去。
- 終點:穿過西嶼那一頭的拱門。
- 真的風太大時要慢慢開,或等風小一點再過;在橋上不要停車拍照。

來源：

- 🟢 連接白沙和西嶼、兩端拱門、吼門水道水流湍急、冬天難行船（介紹、第 1 題、特殊條件）：[觀光署 澎湖跨海大橋](https://www.taiwan.net.tw/m1.aspx?sNo=0001016&id=658)、[澎湖國家風景區 跨海大橋](https://www.penghu-nsa.gov.tw/TravelInformationSceneryDetailC001200.aspx?Cond=bcd530cb-32e6-4b7a-ae23-9c30a6877edd&Language=1028)、[維基百科 澎湖跨海大橋](https://zh.wikipedia.org/zh-tw/%E6%BE%8E%E6%B9%96%E8%B7%A8%E6%B5%B7%E5%A4%A7%E6%A9%8B)
- 🟢 第一代橋因鹽害鋼筋鏽蝕,1996 年第二代通車（第 2 題）：[維基百科 澎湖跨海大橋](https://zh.wikipedia.org/zh-tw/%E6%BE%8E%E6%B9%96%E8%B7%A8%E6%B5%B7%E5%A4%A7%E6%A9%8B)、[澎湖國家風景區 跨海大橋](https://www.penghu-nsa.gov.tw/TravelInformationSceneryDetailC001200.aspx?Cond=bcd530cb-32e6-4b7a-ae23-9c30a6877edd&Language=1028)
- 🟢 建橋以前靠船往來（第 3 題）：[維基百科 澎湖跨海大橋](https://zh.wikipedia.org/zh-tw/%E6%BE%8E%E6%B9%96%E8%B7%A8%E6%B5%B7%E5%A4%A7%E6%A9%8B)、[澎湖國家風景區 跨海大橋](https://www.penghu-nsa.gov.tw/TravelInformationSceneryDetailC001200.aspx?Cond=bcd530cb-32e6-4b7a-ae23-9c30a6877edd&Language=1028)
- 🟢 黑糖糕和沖繩糕餅師傅的關係;原本是供品（第 4 題）：[觀光署 地方特產](https://www.taiwan.net.tw/m1.aspx?sNo=0027003)、[維基百科 澎湖黑糖糕](https://zh.wikipedia.org/zh-tw/%E6%BE%8E%E6%B9%96%E9%BB%91%E7%B3%96%E7%B3%95)
- 🟡 通梁古榕近百條氣根、三百多歲（第 5 題）：[維基百科 通梁古榕](https://zh.wikipedia.org/zh-tw/%E9%80%9A%E6%A2%81%E5%8F%A4%E6%A6%95)
- 🟡 澎湖是平坦的玄武岩熔岩台地（第 6 題）：[維基百科 澎湖群島](https://zh.wikipedia.org/zh-tw/%E6%BE%8E%E6%B9%96%E7%BE%A4%E5%B3%B6)
- 🟡 風從右邊來:依東北季風和橋的方向推算（特殊條件）：[維基百科 澎湖跨海大橋](https://zh.wikipedia.org/zh-tw/%E6%BE%8E%E6%B9%96%E8%B7%A8%E6%B5%B7%E5%A4%A7%E6%A9%8B)、[澎湖國家風景區 跨海大橋](https://www.penghu-nsa.gov.tw/TravelInformationSceneryDetailC001200.aspx?Cond=bcd530cb-32e6-4b7a-ae23-9c30a6877edd&Language=1028)

### 澎湖天后宮（`mazu`）

特殊條件「古廟雕刻尋寶」：在廟的樑柱上找到 5 種雕刻

- 5 種樑柱上的雕刻:①獅子(獅座):蹲在樑上,幫忙撐住屋頂;②兔子:小小的,在柱子上方;③人物故事:「趙子龍單騎救主」,一位騎馬的將軍;④花鳥:前殿走廊上方的木雕,樹枝在裡面、葉子在外面,一層一層的;⑤吊筒:從樑上垂下來的短柱,尾端刻成大大的花。
- 加分可以找:廟名匾額上的三條龍、正殿門板上的四季花鳥(燕子、白鶴、鴛鴦、百舌鳥和蜻蜓)。這兩個不在樑柱上,不要算進 5 種。
- 怎麼找:抬頭看屋簷下、樑和柱子連接的地方。
- 參觀禮貌:小聲說話,不摸木雕,不擋到正在拜拜的人。顏色是深木頭色,年代久了有點褪色。

來源：

- 🟢 全台歷史最久的媽祖廟、四百多年;木雕藝術（介紹）：[臺灣宗教文化地圖 澎湖天后宮(宗教百景)](https://taiwangods.moi.gov.tw/html/landscape/1_0011.aspx?i=62)、[澎湖國家風景區 澎湖天后宮](https://www.penghu-nsa.gov.tw/scenicspotdetail.aspx?Cond=73eae1ff-0b2f-4bfd-b1b3-b37f0c611a31)、[維基百科 澎湖天后宮](https://zh.wikipedia.org/zh-tw/%E6%BE%8E%E6%B9%96%E5%A4%A9%E5%90%8E%E5%AE%AE)
- 🟢 馬公地名來自媽宮（第 1 題）：[澎湖國家風景區 澎湖天后宮](https://www.penghu-nsa.gov.tw/scenicspotdetail.aspx?Cond=73eae1ff-0b2f-4bfd-b1b3-b37f0c611a31)、[維基百科 馬公市](https://zh.wikipedia.org/zh-tw/%E9%A6%AC%E5%85%AC%E5%B8%82)
- 🟢 金面媽祖,三尊（第 2 題）：[臺灣宗教文化地圖 澎湖天后宮(文化資產)](https://taiwangods.moi.gov.tw/html/cultural/3_0011.aspx?i=22)、[維基百科 澎湖天后宮](https://zh.wikipedia.org/zh-tw/%E6%BE%8E%E6%B9%96%E5%A4%A9%E5%90%8E%E5%AE%AE)
- 🟢 沈有容諭退荷蘭人的石碑,整修時挖到（第 3 題）：[臺灣宗教文化地圖 澎湖天后宮(宗教百景)](https://taiwangods.moi.gov.tw/html/landscape/1_0011.aspx?i=62)、[維基百科 澎湖天后宮](https://zh.wikipedia.org/zh-tw/%E6%BE%8E%E6%B9%96%E5%A4%A9%E5%90%8E%E5%AE%AE)、[臺灣記憶 沈有容](https://tm.ncl.edu.tw/article?u=016_001_0000008560)
- 🟡 三川殿和護龍相接,防風沙（第 4 題）：[臺灣宗教文化地圖 澎湖天后宮(宗教百景)](https://taiwangods.moi.gov.tw/html/landscape/1_0011.aspx?i=62)
- 🟡 屏門為了擋颱風雨水而裝,刻四季花鳥（第 5 題）：[臺灣宗教文化地圖 澎湖天后宮(宗教百景)](https://taiwangods.moi.gov.tw/html/landscape/1_0011.aspx?i=62)、[維基百科 澎湖天后宮](https://zh.wikipedia.org/zh-tw/%E6%BE%8E%E6%B9%96%E5%A4%A9%E5%90%8E%E5%AE%AE)
- 🟢 內枝外葉的刻法、樟木（第 6 題）：[臺灣宗教文化地圖 澎湖天后宮(宗教百景)](https://taiwangods.moi.gov.tw/html/landscape/1_0011.aspx?i=62)、[維基百科 澎湖天后宮](https://zh.wikipedia.org/zh-tw/%E6%BE%8E%E6%B9%96%E5%A4%A9%E5%90%8E%E5%AE%AE)
- 🟢 樑柱上的獅子、兔子、趙子龍、花鳥、吊筒（特殊條件）：[澎湖國家風景區 澎湖天后宮](https://www.penghu-nsa.gov.tw/scenicspotdetail.aspx?Cond=73eae1ff-0b2f-4bfd-b1b3-b37f0c611a31)、[澎湖國家風景區(日文) 天后宮](https://www.penghu-nsa.gov.tw/japan/InDepthExperience/ThematicToursjpn/CultureTourjpn/CultureTour02jpn.htm)、[臺灣宗教文化地圖 澎湖天后宮(宗教百景)](https://taiwangods.moi.gov.tw/html/landscape/1_0011.aspx?i=62)、[維基百科 澎湖天后宮](https://zh.wikipedia.org/zh-tw/%E6%BE%8E%E6%B9%96%E5%A4%A9%E5%90%8E%E5%AE%AE)

### 金門莒光樓（`juguang`）

特殊條件「蜂虎好鄰居」：遠遠數出土坡上有幾個栗喉蜂虎的洞

- 地點:栗喉蜂虎的土坡不在莒光樓旁邊,在金門的慈湖三角堡和青年農莊。畫面請做成「從莒光樓出發去賞鳥」,不要畫在莒光樓下。
- 土坡的樣子:幾乎沒有草的陡土坡,沙黃色或紅土色,上面有很多圓圓的小洞。真的數量每年不同,遊戲可以放 6~10 個洞。
- 容易數錯的東西:小石頭、草叢、影子。數洞,不要數鳥。
- 鳥的樣子:頭和背綠色,喉嚨栗子色,眼睛有黑色的過眼線,尾巴藍色、中間兩根特別長。嘴黑黑細細的,有點彎。
- 季節:大約四月到九月在金門,其他時候只看得到空的洞。
- 遠遠看:站在賞鳥平台的迷彩布後面,用望遠鏡,不靠近、不大聲說話、不把手伸進洞裡。

來源：

- 🟢 三層仿古城樓,1950 年代初興建,表彰軍人;登樓可看市區和海（介紹）：[觀光署 莒光樓](https://www.taiwan.net.tw/m1.aspx?sNo=0001126&id=C100_224)、[維基百科 莒光樓](https://zh.wikipedia.org/zh-tw/%E8%8E%92%E5%85%89%E6%A8%93)、[金門縣文化局 莒光樓講座](https://cabkc.kinmen.gov.tw/information?uid=37&pid=5281)
- 🟢 印在郵票上（介紹、第 3 題）：[觀光署兒童網 莒光樓](https://child.taiwan.net.tw/0000000168.htm)、[維基百科 莒光樓](https://zh.wikipedia.org/zh-tw/%E8%8E%92%E5%85%89%E6%A8%93)
- 🟡 仿紫禁城角樓的十字脊屋頂（第 1 題）：[維基百科 莒光樓](https://zh.wikipedia.org/zh-tw/%E8%8E%92%E5%85%89%E6%A8%93)
- 🟢 莒是古代齊國的城;田單復國的故事（第 2 題）：[金門日報 莒光樓五十年](https://www.kmdn.gov.tw/1117/1271/1274/32742)、[維基百科 毋忘在莒](https://zh.wikipedia.org/zh-tw/%E6%AF%8B%E5%BF%98%E5%9C%A8%E8%8E%92)
- 🟢 栗喉蜂虎在土坡挖洞、群聚、棋盤鳥（第 4 題、特殊條件）：[金門日報 栗喉蜂虎掘穴營巢](https://www.kmdn.gov.tw/1117/1271/1272/576671/)、[維基百科 栗喉蜂虎](https://zh.wikipedia.org/zh-tw/%E6%A0%97%E5%96%89%E8%9C%82%E8%99%8E)
- 🟡 用細長的嘴尖對付蜜蜂（第 5 題）：[金門日報 曠野中的彩色精靈](https://www.kmdn.gov.tw/1117/1271/1274/41018)
- 🟢 貢糖和捶打的關係（第 6 題）：[教育部臺灣台語常用詞辭典 貢糖](https://sutian.moe.edu.tw/zh-hant/su/14245/)、[金門日報 金門貢糖](https://www.kmdn.gov.tw/1117/1271/1277/338276)
- 🟡 賞鳥地點是慈湖三角堡和青年農莊（特殊條件）：[金門日報 栗喉蜂虎掘穴營巢](https://www.kmdn.gov.tw/1117/1271/1272/576671/)

### 翟山坑道（`zhaishan`）

特殊條件「坑道搖槳人」：用燈照路，把小船從坑道划出來

- 水道的樣子:A 字形,長 357 公尺、寬 11.5 公尺、高 8 公尺,和大海相通(細部走法沒有查到,遊戲可以自己安排)。旁邊有給人走的步道和停船碼頭。
- 洞裡的樣子:灰白色和深色的粗糙石壁,有些地方有黑色的條紋(玄武岩脈);很暗、很涼,石頭會滴水,聲音有回音。
- 玩法建議:燈照到哪裡才看得到哪裡,繞開石壁和碼頭,找到有亮光的出口。碰到石壁只是輕輕彈開。
- 注意:現在遊客是走步道參觀,平常沒有開放搭船(音樂節時,音樂家會在船上演奏)。遊戲可以寫成「想像自己是以前的小船船員」,不要寫成遊客可以去划船。現在介紹裡的「坐小船從洞裡進去」不對。

來源：

- 🟢 A 字形水道和步道、停小艇、花崗岩裡開鑿（介紹、第 1 題、特殊條件）：[觀光署 翟山坑道](https://www.taiwan.net.tw/m1.aspx?sNo=0001126&id=C100_230)、[維基百科 翟山坑道](https://zh.wikipedia.org/zh-tw/%E7%BF%9F%E5%B1%B1%E5%9D%91%E9%81%93)、[臺灣地景保育網 翟山坑道](https://landscape.forest.gov.tw/Front/land_search/Landscape.aspx?id=kVsq7hIIvoI%253D&Sn=63)
- 🟢 花崗片麻岩堅硬,開鑿費時;日夜輪班（第 2 題）：[馬祖日報 坑道中的歷史塵埃](https://www.matsu-news.gov.tw/news/article/108374)、[維基百科 翟山坑道](https://zh.wikipedia.org/zh-tw/%E7%BF%9F%E5%B1%B1%E5%9D%91%E9%81%93)、[金門日報 翟山坑道](https://www.kmdn.gov.tw/1117/1271/1277/313035)
- 🟢 音樂節和天然音箱（第 3 題、特殊條件）：[金門縣政府 坑道音樂節](https://www.kinmen.gov.tw/News_Content2.aspx?n=98E3CA7358C89100&sms=BF7D6D478B935644&s=8D7A21BBD9A2CFF8)、[觀光署 金門坑道音樂節](https://taiwan.net.tw/m1.aspx?lid=081873&sNo=0001019)、[金門日報 坑道裡的風聲](https://www.kmdn.gov.tw/1117/1271/1274/585001/)
- 🟡 水道通海,漲潮時利用水位運物資（第 4 題、特殊條件）：[馬祖日報 坑道中的歷史塵埃](https://www.matsu-news.gov.tw/news/article/108374)
- 🟡 泥沙淤積而廢棄;1998 年開放（第 5 題）：[維基百科 翟山坑道](https://zh.wikipedia.org/zh-tw/%E7%BF%9F%E5%B1%B1%E5%9D%91%E9%81%93)、[觀光署 翟山坑道](https://www.taiwan.net.tw/m1.aspx?sNo=0001126&id=C100_230)
- 🟡 金門石蚵用花崗岩石條養（第 6 題）：[金門日報 古寧師生探索石蚵](https://www.kmdn.gov.tw/1117/1271/1272/305392/)、[金門日報 金門石蚵的海洋史詩](https://www.kmdn.gov.tw/1117/1271/1274/586031/)

### 水頭聚落（`shuitou`）

特殊條件「紅磚古厝師」：用石頭、紅磚和紅瓦，拼好一間古厝的牆和屋頂（查證後改過：紅瓦是鋪在屋頂上的，古厝的牆下面用石頭打底、上面才砌紅磚。原本寫「用紅磚和紅瓦拼一面牆」，少了石頭，瓦的位置也不對。）

- 拼的順序(由下往上):①牆腳:白色或灰色的長條花崗石,排成一層一層;②牆身:紅磚,一層一層交錯疊;③窗戶:小小的窗戶(古厝牆厚、窗小,可以擋風和防盜);④屋頂:一排一排的紅瓦,由屋簷往屋脊鋪;⑤屋脊兩端:放上燕尾(翹起來分兩叉)或馬背(圓圓鼓起來)。
- 另一種金門特別的牆叫「出磚入石」:把用剩的石頭、紅磚和瓦片混在一起砌。可以當隱藏圖案或小知識。
- 顏色:紅磚是橘紅色,花崗石是灰白色。
- 水頭也有洋樓和得月樓,這一關只拼閩南古厝,不要混進西式的拱門。

來源：

- 🟢 閩南古厝和西式洋樓並存;出洋經商回鄉蓋屋（介紹）：[維基百科 水頭聚落](https://zh.wikipedia.org/zh-tw/%E6%B0%B4%E9%A0%AD%E8%81%9A%E8%90%BD)、[教育部數位走讀 水頭聚落得月樓](https://proj.moe.edu.tw/vr360nccu/cl.aspx?n=4618)、[金門日報 得月樓整修竣工](https://www.kmdn.gov.tw/1117/1271/287081/581169/)
- 🟢 得月樓的防禦用途、名字由來、當時最高（第 1 題）：[維基百科 前水頭得月樓及黃輝煌洋樓](https://zh.wikipedia.org/zh-tw/%E5%89%8D%E6%B0%B4%E9%A0%AD%E5%BE%97%E6%9C%88%E6%A8%93%E5%8F%8A%E9%BB%83%E8%BC%9D%E7%85%8C%E6%B4%8B%E6%A8%93)、[金門日報 得月樓整修竣工](https://www.kmdn.gov.tw/1117/1271/287081/581169/)
- 🟡 得月樓用可收起的木梯（第 2 題）：[金門日報 得月樓整修竣工](https://www.kmdn.gov.tw/1117/1271/287081/581169/)
- 🟢 有水頭富,無水頭厝（第 3 題）：[維基百科 水頭聚落](https://zh.wikipedia.org/zh-tw/%E6%B0%B4%E9%A0%AD%E8%81%9A%E8%90%BD)、[教育部數位走讀 水頭聚落得月樓](https://proj.moe.edu.tw/vr360nccu/cl.aspx?n=4618)
- 🟢 黃輝煌在印尼經商,洋樓中西合璧的裝飾（第 4 題）：[金門日報 得月樓整修竣工](https://www.kmdn.gov.tw/1117/1271/287081/581169/)、[維基百科 前水頭得月樓及黃輝煌洋樓](https://zh.wikipedia.org/zh-tw/%E5%89%8D%E6%B0%B4%E9%A0%AD%E5%BE%97%E6%9C%88%E6%A8%93%E5%8F%8A%E9%BB%83%E8%BC%9D%E7%85%8C%E6%B4%8B%E6%A8%93)
- 🟢 燕尾和馬背（第 5 題、特殊條件）：[金門日報 古厝](https://www.kmdn.gov.tw/1117/1271/1277/560166/)、[維基百科 燕尾脊](https://zh.wikipedia.org/zh-tw/%E7%87%95%E5%B0%BE%E8%84%8A)、[維基百科 馬背](https://zh.wikipedia.org/zh-tw/%E9%A6%AC%E8%83%8C)
- 🟢 水獺夜間活動,台灣只剩金門（第 6 題）：[金門日報 水獺](https://www.kmdn.gov.tw/1117/1271/1272/126835/)、[金門日報 世界水獺日](https://www.kmdn.gov.tw/1117/1271/1272/555277)、[維基百科 歐亞水獺](https://zh.wikipedia.org/zh-tw/%E6%AD%90%E4%BA%9E%E6%B0%B4%E7%8D%BA)
- 🟡 白石牆基、紅磚砌牆;出磚入石;厚牆窄窗（特殊條件）：[金門日報 紅磚古厝翔金一脈](https://www.kmdn.gov.tw/1117/1271/1274/39363/)、[金門日報 走讀金門古厝](https://www.kmdn.gov.tw/1117/1271/1274/540257)

### 芹壁村（`beigan`）

特殊條件「石頭村找路員」：在山坡的石頭屋之間，走到海邊

- 路線從上往下:公路 → 石階巷子(村裡大多是階梯)→ 石頭屋之間 → 海邊沙灘,抬頭可以看到海上的龜島。
- 路上可以認的東西:壓瓦石(屋頂上的石頭)、人字砌(石頭斜斜排成「人」字的牆)、又小又高的窗戶、方方正正像印章的房子、有石獅裝飾的二層洋樓。
- 現在還有人住,也有民宿,走路放輕聲,不走進別人家。

來源：

- 🟢 屋頂用石頭壓瓦、瓦縫透風、花崗岩就地取材、依山而建（介紹、第 1 題、第 2 題、特殊條件）：[馬祖風管處 聚落建築](https://www.matsu-nsa.gov.tw/geology-travel/beautiful_matsu_civilization3.html)、[金門日報 海上石頭城](https://www.kmdn.gov.tw/1117/1271/1274/553938)、[金門日報 馬祖石頭屋](https://www.kmdn.gov.tw/1117/1271/1272/212381/?cprint=pt)、[維基百科 馬祖列島](https://zh.wikipedia.org/zh-tw/%E9%A6%AC%E7%A5%96%E5%88%97%E5%B3%B6)
- 🟢 龜島和村名的兩種說法（第 3 題、特殊條件）：[觀光署 芹壁村](https://www.taiwan.net.tw/m1.aspx?sNo=0001016&id=C100_395)、[金門日報 海上石頭城](https://www.kmdn.gov.tw/1117/1271/1274/553938)
- 🟡 窗戶小、開在高處,防海風（第 4 題、特殊條件）：[維基百科 馬祖列島](https://zh.wikipedia.org/zh-tw/%E9%A6%AC%E7%A5%96%E5%88%97%E5%B3%B6)
- 🟢 捕蝦、曬蝦皮而繁華,後來人口外流（第 5 題）：[觀光署 芹壁村](https://www.taiwan.net.tw/m1.aspx?sNo=0001016&id=C100_395)、[金門日報 馬祖石頭屋](https://www.kmdn.gov.tw/1117/1271/1272/212381/?cprint=pt)
- 🟡 繼光餅中間有洞,用繩子串起來帶著（第 6 題）：[馬祖日報 繼光餅好滋味](https://www.matsu-news.gov.tw/news/article/234347)
- 🟢 牆的砌法、牆高於瓦（特殊條件）：[馬祖日報 北竿之美](https://www.matsu-news.gov.tw/news/article/245080)、[馬祖風管處 聚落建築](https://www.matsu-nsa.gov.tw/geology-travel/beautiful_matsu_civilization3.html)

### 南竿（`nangan`）

特殊條件「藍眼淚之夜」：把燈關掉，等眼睛習慣黑暗，看到海邊的藍光

- 真實的順序:天黑 → 關掉手電筒和手機螢幕 → 等眼睛習慣黑暗 → 海浪打到岸邊、或船槳撥動水面時,水裡閃出淡淡的藍光。
- 藍光不是一直亮著,是水被碰到的那一刻才亮;畫面可以讓每一道浪花碎開時閃一下藍點。
- 最常見的季節是四月到六月,不是每天都有;沒有月亮、沒有路燈的地方比較容易看到。介紹牌要寫「運氣好才看得到」。
- 不能用閃光燈;站在安全的步道上看,不下水。

來源：

- 🟡 南竿最大、多山、聚落在澳口;地名和媽祖的傳說（介紹、第 6 題）：[維基百科 南竿鄉](https://zh.wikipedia.org/zh-tw/%E5%8D%97%E7%AB%BF%E9%84%89)、[維基百科 馬祖列島](https://zh.wikipedia.org/zh-tw/%E9%A6%AC%E7%A5%96%E5%88%97%E5%B3%B6)
- 🟢 藍眼淚是夜光蟲,被海浪碰到時發光,四到六月最多（介紹、第 1 題、特殊條件）：[馬祖風管處 夜賞藍眼淚](https://www.matsu-nsa.gov.tw/zh-TW/festivals/5)、[馬祖風管處 藍眼淚生態之旅](https://www.matsu-nsa.gov.tw/zh-TW/topics/11)、[海洋大學 夜光蟲研究](https://mprp.ntou.edu.tw/p/404-1017-68517.php?Lang=zh-tw)、[馬祖日報 藍眼淚最佳觀賞期](https://www.matsu-news.gov.tw/news/article/198609)
- 🟢 要在沒有光害的地方看（第 2 題、特殊條件）：[馬祖風管處 藍眼淚生態之旅](https://www.matsu-nsa.gov.tw/zh-TW/topics/11)、[馬祖日報 藍眼淚最佳觀賞期](https://www.matsu-news.gov.tw/news/article/198609)、[海洋大學 夜光蟲研究](https://mprp.ntou.edu.tw/p/404-1017-68517.php?Lang=zh-tw)
- 🟢 閩江的養分讓矽藻增加,夜光蟲跟著增加（第 3 題）：[馬祖風管處 夜賞藍眼淚](https://www.matsu-nsa.gov.tw/zh-TW/festivals/5)、[海洋大學 夜光蟲研究](https://mprp.ntou.edu.tw/p/404-1017-68517.php?Lang=zh-tw)
- 🟢 北海坑道讓小艇停靠,八百二十個工作天;退潮才能走步道（第 4 題、第 5 題）：[南竿鄉公所 北海坑道](https://www.nankan.gov.tw/chhtml/Detail/2221?mcid=86068)、[維基百科 北海坑道_(南竿鄉)](https://zh.wikipedia.org/zh-tw/%E5%8C%97%E6%B5%B7%E5%9D%91%E9%81%93_%28%E5%8D%97%E7%AB%BF%E9%84%89%29)

### 東引燈塔（`dongyin`）

特殊條件「黑尾鷗守望員」：在海崖上的一群海鳥裡，找出黑尾鷗（查證後改過：黑嘴端鳳頭燕鷗出現在北竿、莒光那邊的無人島，東引的調查沒有牠的紀錄；東引真正有名的是黑尾鷗，這裡是台灣唯一有牠繁殖紀錄的地方。）

- 要找的黑尾鷗:白色的頭和肚子、深灰色的背、黃色的腳、黃色的嘴,嘴尖有紅色和黑色,尾巴末端有一條黑帶,站在岩壁的小平台上。
- 混在一起的鳥一(蒼燕鷗):體型小,全身幾乎白色,嘴和腳是黑色,眼睛後面像綁了一條黑頭巾。
- 混在一起的鳥二(鳳頭燕鷗):頭頂有一撮豎起來的黑色羽毛,整個嘴是黃色,腳是黑色。
- 混在一起的鳥三(白眉燕鷗):背部深色,額頭有白色的「V」字。
- 真實的觀察地點是安東坑道的洞口平台,在洞口裡面安靜地看,不靠近鳥窩。東引幾乎整年都看得到黑尾鷗。
- 現在的介紹有錯:說黑嘴端鳳頭燕鷗來東引生寶寶,應該是在北竿、莒光附近的無人島。

來源：

- 🟢 白色圓形紅磚塔,在東引島東邊,附近有很多暗礁（介紹、第 1 題）：[航港局 東引島燈塔](https://www.motcmpb.gov.tw/Lighthouse/Detail/67a66835-7a0c-4708-8427-d6a974fd5149?SiteId=1&NodeId=50091)、[觀光署 東引島燈塔](https://www.taiwan.net.tw/m1.aspx?id=a12-00213&sno=0001127)、[維基百科 東引島燈塔](https://zh.wikipedia.org/zh-tw/%E6%9D%B1%E5%BC%95%E5%B3%B6%E7%87%88%E5%A1%94)
- 🟡 英國船觸礁,全員平安,促成蓋燈塔;霧砲改成霧笛;每十五秒閃三次（第 1 題、第 2 題、第 3 題）：[維基百科 東引島燈塔](https://zh.wikipedia.org/zh-tw/%E6%9D%B1%E5%BC%95%E5%B3%B6%E7%87%88%E5%A1%94)
- 🟢 霧砲在起霧時定時發聲（第 2 題）：[東引鄉公所 歷史地圖](https://www.dongyin.gov.tw/chhtml/Detail/2534?mcid=97181)、[維基百科 東引島燈塔](https://zh.wikipedia.org/zh-tw/%E6%9D%B1%E5%BC%95%E5%B3%B6%E7%87%88%E5%A1%94)
- 🟡 燈塔用不同的閃光方式讓船分辨（第 3 題）：[維基百科 灯質](https://ja.wikipedia.org/wiki/%E7%81%AF%E8%B3%AA)
- 🟢 東引是國內唯一黑尾鷗繁殖地,在陡峭岩壁築巢（介紹、第 5 題、特殊條件）：[海保署 黑尾鷗再現東引](https://www.oca.gov.tw/ch/home.jsp?id=637&parentpath=0%252C296%252C636&mcustomize=ocamaritime_view.jsp&dataserno=202508290002)、[馬祖風管處 生態賞鷗](https://www.matsu-nsa.gov.tw/zh-TW/festivals/9)、[東引鄉公所 自然生態](https://www.dongyin.gov.tw/chhtml/Detail/2535?mcid=97205)
- 🟢 黑尾鷗叫聲像貓,日本叫海貓;嘴和尾巴的樣子（第 4 題、特殊條件）：[維基百科 黑尾鷗](https://zh.wikipedia.org/zh-tw/%E9%BB%91%E5%B0%BE%E9%B7%97)、[東引鄉公所 自然生態](https://www.dongyin.gov.tw/chhtml/Detail/2535?mcid=97205)
- 🟢 馬祖四個鄉只有東引沒有沙灘,海蝕崖多（第 6 題）：[維基百科 馬祖列島](https://zh.wikipedia.org/zh-tw/%E9%A6%AC%E7%A5%96%E5%88%97%E5%B3%B6)、[海保署 黑尾鷗再現東引](https://www.oca.gov.tw/ch/home.jsp?id=637&parentpath=0%252C296%252C636&mcustomize=ocamaritime_view.jsp&dataserno=202508290002)
- 🟢 黑嘴端鳳頭燕鷗在中島、蛇山等島;其他燕鷗的樣子（特殊條件）：[馬祖風管處 生態賞鷗](https://www.matsu-nsa.gov.tw/zh-TW/festivals/9)、[維基百科 馬祖列島燕鷗保護區](https://zh.wikipedia.org/zh-tw/%E9%A6%AC%E7%A5%96%E5%88%97%E5%B3%B6%E7%87%95%E9%B7%97%E4%BF%9D%E8%AD%B7%E5%8D%80)、[維基百科 黑嘴端鳳頭燕鷗](https://zh.wikipedia.org/zh-tw/%E9%BB%91%E5%98%B4%E7%AB%AF%E9%B3%B3%E9%A0%AD%E7%87%95%E9%B7%97)、[維基百科 鳳頭燕鷗](https://zh.wikipedia.org/zh-tw/%E9%B3%B3%E9%A0%AD%E7%87%95%E9%B7%97)

### 望安綠蠵龜保護區（`wangan`）

特殊條件「海龜媽媽守護員」：把海邊的燈一盞一盞關掉，讓綠蠵龜媽媽安心上岸生蛋（查證後改過：每年五月到十月的晚上八點到早上五點，保護區禁止遊客進入，所以不能讓玩家在沙灘上等；改成在保護區外面關燈，結果一樣是龜媽媽安心生蛋、回到海裡。）

- 畫面從保護區外面遠遠看:路燈、招牌、房子的燈一盞一盞關掉 → 沙灘變暗 → 龜媽媽從海裡爬上來。
- 龜媽媽的順序:滿潮的晚上爬上岸 → 用前腳挖一個能趴進去的大洞 → 用後腳挖一個深深的小洞 → 生大約一百顆蛋 → 用沙子蓋好 → 爬回海裡。整個過程真的要一到兩小時,遊戲用快轉。
- 還有燈亮著時,龜媽媽只是停在海裡等,不扣分。
- 不拍照、不用手電筒照、不摸蛋。
- 稱號不用改。

來源：

- 🟡 望安的草原和沙灘;網垵、牽罟的地名由來（介紹、第 6 題）：[觀光署 望安嶼](https://www.taiwan.net.tw/m1.aspx?sNo=0001016&id=669)
- 🟢 五到十月晚上上岸產卵,挖洞的步驟、草地邊緣、每窩約一百顆（介紹、第 5 題、特殊條件）：[海保署 望安島綠蠵龜產卵棲地保護區](https://www.oca.gov.tw/ch/home.jsp?id=37&parentpath=0%252C5&mcustomize=ocamaritime_view.jsp&dataserno=201910080010)、[臺灣大學 科學Online 綠蠵龜保育在澎湖](https://case.ntu.edu.tw/highscope/%E7%B6%A0%E8%A0%B5%E9%BE%9C%E4%BF%9D%E8%82%B2%E5%9C%A8%E6%BE%8E%E6%B9%96/index.html)、[維基百科 綠蠵龜](https://zh.wikipedia.org/zh-tw/%E7%B6%A0%E8%A0%B5%E9%BE%9C)
- 🟢 晚上八點到早上五點禁止進入;燈光會讓母龜放棄、讓小龜迷路（介紹、第 2 題、特殊條件）：[臺灣大學 科學Online 綠蠵龜保育在澎湖](https://case.ntu.edu.tw/highscope/%E7%B6%A0%E8%A0%B5%E9%BE%9C%E4%BF%9D%E8%82%B2%E5%9C%A8%E6%BE%8E%E6%B9%96/index.html)、[海保署 望安島綠蠵龜產卵棲地保護區](https://www.oca.gov.tw/ch/home.jsp?id=37&parentpath=0%252C5&mcustomize=ocamaritime_view.jsp&dataserno=201910080010)、[維基百科 綠蠵龜](https://zh.wikipedia.org/zh-tw/%E7%B6%A0%E8%A0%B5%E9%BE%9C)
- 🟢 吃海草海藻,脂肪是綠色（第 1 題）：[臺灣大學 科學Online 綠蠵龜保育在澎湖](https://case.ntu.edu.tw/highscope/%E7%B6%A0%E8%A0%B5%E9%BE%9C%E4%BF%9D%E8%82%B2%E5%9C%A8%E6%BE%8E%E6%B9%96/index.html)、[維基百科 綠蠵龜](https://zh.wikipedia.org/zh-tw/%E7%B6%A0%E8%A0%B5%E9%BE%9C)
- 🟢 沙子的溫度決定公母（第 3 題）：[臺灣大學 科學Online 綠蠵龜保育在澎湖](https://case.ntu.edu.tw/highscope/%E7%B6%A0%E8%A0%B5%E9%BE%9C%E4%BF%9D%E8%82%B2%E5%9C%A8%E6%BE%8E%E6%B9%96/index.html)、[維基百科 綠蠵龜](https://zh.wikipedia.org/zh-tw/%E7%B6%A0%E8%A0%B5%E9%BE%9C)
- 🟡 鹽腺排鹽,看起來像流淚（第 4 題）：[維基百科 鹽腺](https://zh.wikipedia.org/zh-tw/%E9%B9%BD%E8%85%BA)

### 彰化扇形車庫（`fanshed`）

特殊條件「轉車台調度員」：轉動轉車台，把 4 輛火車頭送進車庫

- 轉車台:在車庫正前方的圓形坑裡,中間有一段鐵軌,可以三百六十度慢慢轉。
- 車庫有十二條軌道,像扇子的骨架一樣,全部對準轉車台的中心。
- 玩法步驟:火車頭開上轉車台停好 → 轉動轉車台,讓上面的鐵軌對準空的車庫軌道 → 火車頭慢慢開進去 → 轉車台轉回來接下一輛。鐵軌沒對準就不能開。
- 為什麼要轉:蒸汽火車頭只有一邊有駕駛的位置,適合往前開,要靠轉車台調頭;柴油和電力火車頭兩邊都可以開。
- 車庫又叫「火車頭旅館」,火車頭跑完長路就進來休息、保養。
- 四輛可以用:黑色蒸汽火車頭兩輛、柴油火車頭一輛、電力火車頭一輛。
- 現在的介紹沒有錯(一九二二年啟用、台灣唯一保存下來)。

來源：

- 🟢 十二股道、三百六十度轉車盤、火車頭旅館、全台僅存（特殊條件）：[彰化旅遊資訊網 扇形車庫](https://tourism.chcg.gov.tw/AttractionsContent.aspx?id=29&chk=e51a4fad-7be7-43fd-9a61-56939757426f)、[觀光署 扇形車庫](https://www.taiwan.net.tw/m1.aspx?sNo=0001113&id=A12-00401)、[維基百科 彰化扇形車庫](https://zh.wikipedia.org/zh-tw/%E5%BD%B0%E5%8C%96%E6%89%87%E5%BD%A2%E8%BB%8A%E5%BA%AB)
- 🟡 蒸汽火車頭要靠轉車台調頭（特殊條件）：[維基百科 彰化扇形車庫](https://zh.wikipedia.org/zh-tw/%E5%BD%B0%E5%8C%96%E6%89%87%E5%BD%A2%E8%BB%8A%E5%BA%AB)

### 王功漁港（`wanggong`）

特殊條件「採蚵鐵牛隊」：看潮汐表，趁退潮開鐵牛車去採蚵

- 潮汐表:一天大約有兩次漲潮、兩次退潮,從最高到最低大約六個小時;每天的時間會往後延大約五十分鐘。
- 畫法:用一條上下彎的線表示海水高低,線往下走就是退潮,走到最低點叫乾潮。
- 出發時機:海水開始退、泥灘露出來時出發;海水快要漲回來以前就要回到堤防。最低點前後都可以採。
- 路線:坐鐵牛車過堤防 → 沿著退潮才露出來的路開到蚵田 → 採蚵 → 漲潮前回來。
- 蚵田的樣子:泥灘上插著一支支蚵架,橫著綁繩子,繩子上一串一串都是蚵殼,蚵仔長在上面(平掛式)。
- 太早出發水還很深,就在堤防上再等一下;沒有失敗。沿路看到招潮蟹、和尚蟹,看就好,不要抓。
- 現在的介紹沒有錯。

來源：

- 🟢 配合潮汐、退潮時坐鐵牛車到蚵田;平掛式蚵架（特殊條件）：[彰化旅遊資訊網 芳苑海牛採蚵](https://tourism.chcg.gov.tw/AttractionsContent.aspx?id=438&chk=328889f5-db47-495d-b93f-74dfb263a6c3&l=TW)、[農業易遊網 陽光水棧](https://ezgo.ardswc.gov.tw/zh-tw/spot/929/)、[教育部綠色學校 王功採蚵車之行](https://www.greenschool.moe.edu.tw/gs2/partner/item.aspx?k=1B6FBB9100D710E334DB0FD93699FEB9)、[農業部 王功漁港](https://www.moa.gov.tw/ws.php?id=2445781)
- 🟡 漲潮退潮的週期（特殊條件）：[維基百科 潮汐](https://zh.wikipedia.org/zh-tw/%E6%BD%AE%E6%B1%90)

### 西螺大橋（`xiluo`）

特殊條件「大橋組裝師」：把鋼架一節一節接起來，讓大橋通到對岸

- 鋼架:全橋有三十一節,每一節長六十多公尺,是用鋼條組成一個接一個的三角形(華倫式桁架),人和車從鋼架中間穿過去。
- 真實的蓋法:水泥橋墩先蓋好(一九四一年),鋼架十多年後才從美國運來;一九五二年從北邊和南邊同時往中間接,最後在中間接起來。
- 玩法順序:一、橋墩已經站在水裡 → 二、從兩岸把鋼架一節一節放到橋墩上 → 三、鋼架用鉚釘接牢 → 四、鋪上橋面 → 五、通車。遊戲可以縮成六到八節。
- 為什麼用三角形:三角形不容易變形,用比較少的鋼就很堅固。
- 以前橋上也有台糖小火車的鐵軌,汽車和火車一起走,一九七九年拆掉。
- 顏色:剛通車時是灰綠色,一九六二年改灰色,一九八六年以後是紅色。
- 二〇二五年起封閉整修,預計二〇二六年十二月完工,開工時再查一次是不是已經重新開放。
- 現在的介紹有錯:「銀灰色的鋼鐵大橋」要改成「紅色的鋼鐵大橋」。長度、一九五三年通車、「遠東第一大橋」都對。

來源：

- 🟢 三十一節華倫式鋼桁架;一九四一年橋墩、一九五二年鋼架、一九五三年通車（特殊條件）：[檔案管理局 西螺大橋:遠東第一大橋在臺灣](https://www.archives.gov.tw/tw/arctw/69-1751.html)、[彰化縣政府 西螺大橋維修補強](https://www.chcg.gov.tw/ch2/newsdetail.aspx?bull_id=419145)、[維基百科 西螺大橋](https://zh.wikipedia.org/zh-tw/%E8%A5%BF%E8%9E%BA%E5%A4%A7%E6%A9%8B)
- 🟡 從南北兩端往中間架設;橋的顏色(灰綠、灰、一九八六年起紅色)（特殊條件）：[維基百科 西螺大橋](https://zh.wikipedia.org/zh-tw/%E8%A5%BF%E8%9E%BA%E5%A4%A7%E6%A9%8B)
- 🟢 現在是紅油漆（特殊條件）：[中央研究院 西螺大橋的故事](https://digiarch.sinica.edu.tw/content/subject/resource_content.jsp?id=4764)、[維基百科 西螺大橋](https://zh.wikipedia.org/zh-tw/%E8%A5%BF%E8%9E%BA%E5%A4%A7%E6%A9%8B)
- 🟡 封閉整修,預計民國一一五年十二月完工（特殊條件）：[彰化縣政府 西螺大橋維修補強](https://www.chcg.gov.tw/ch2/newsdetail.aspx?bull_id=419145)

### 檜意森活村（`hinoki`）

特殊條件「日式木屋管理員」：在木屋裡找到 5 樣以前的東西

- 一、玄關的鞋櫃:一進門先脫鞋,再踏上比較高的木地板。
- 二、紙拉門(襖):木框兩面貼紙,不透光;拉開來,兩個小房間就變成一個大房間。
- 三、押入:大約一張榻榻米大的壁櫥,用來收棉被。
- 四、床之間:客廳角落凹進去的小空間,掛一幅畫軸、放一瓶花;名字有「床」,但不是睡覺的地方。
- 五、棟札:藏在屋頂梁上的木牌,寫著房子蓋好的日期;整修時真的找到四塊。
- 備用:榻榻米、木柱上烙印的「臺灣總督府營林局」字樣、屋脊上的鬼瓦、外牆一片片橫著的雨淋板。
- 找到一樣就說明它的用途;看得到的東西用點的就好,不要讓玩家搬走或爬上屋頂。
- 現在的介紹沒有錯(阿里山林業人員宿舍、一九一二年鐵路通車)。

來源：

- 🟢 玄關、押入、襖、座敷、雨淋板、鬼瓦的用途（特殊條件）：[林業保育署嘉義分署 日式建築介紹](https://chiayi.forest.gov.tw/0000715)、[林業及自然保育署阿里山林鐵處 檜意森活村特色館舍](https://afrch.forest.gov.tw/0000272)
- 🟢 床之間掛畫軸、插花（特殊條件）：[維基百科 床之間](https://zh.wikipedia.org/zh-tw/%E5%BA%8A%E4%B9%8B%E9%96%93)、[林業及自然保育署阿里山林鐵處 檜意森活村特色館舍](https://afrch.forest.gov.tw/0000272)
- 🟡 四塊棟札和營林局烙印（特殊條件）：[農業部 檜意森活村活化成果](https://www.moa.gov.tw/ws.php?id=2446105)
- 🟢 林業宿舍、檜木建造;鐵路一九一二年通車（特殊條件）：[觀光署 檜意森活村](https://www.taiwan.net.tw/m1.aspx?sNo=0001117&id=A12-00445)、[維基百科 檜意森活村](https://zh.wikipedia.org/zh-tw/%E6%AA%9C%E6%84%8F%E6%A3%AE%E6%B4%BB%E6%9D%91)、[維基百科 阿里山林業鐵路](https://zh.wikipedia.org/zh-tw/%E9%98%BF%E9%87%8C%E5%B1%B1%E6%9E%97%E6%A5%AD%E9%90%B5%E8%B7%AF)

### 蘭潭風景區（`lantan`）

特殊條件「蘭潭泛月」：等月亮升到湖面上，拍下水上的月光

- 「蘭潭泛月」是嘉義八景之一:月光映在水面上,潭面看起來朦朦朧朧。
- 看景的位置:水壩邊的三信觀賞樓,看得到整個湖面,四周是矮矮的山丘和樹林。
- 順序:天黑 → 月亮從山丘後面升起 → 水面出現一條發亮的月光 → 拍照。
- 拍照的重點:月亮和水裡的倒影都要在畫面裡。
- 可以放在畫面裡混淆的東西:湖邊亮著燈的藝術品「月影潭心」(像鳥巢)和彩色噴泉,它們會亮,但不是月亮。
- 真實的月亮不是每天晚上都看得到,遊戲裡讓月亮每次都升起來就好。

來源：

- 🟢 蘭潭泛月、三信觀賞樓、月影潭心（特殊條件）：[觀光署 蘭潭](https://www.taiwan.net.tw/m1.aspx?sNo=0001117&id=R178)、[嘉義市政府 蘭潭](https://www.chiayi.gov.tw/News_Content.aspx?n=512&s=216150)、[觀光署兒童網 蘭潭](https://child.taiwan.net.tw/0000000124.htm)、[維基百科 蘭潭](https://zh.wikipedia.org/zh-tw/%E8%98%AD%E6%BD%AD)

### 布袋港（`budai`）

特殊條件「鹽田小工人」：照順序，把海水曬成白白的鹽

- 曬鹽的順序:引海水進來 → 大蒸發池(一格一格曬,水越來越鹹)→ 小蒸發池(更鹹)→ 結晶池(長出白色的鹽粒)→ 把鹽推成小堆,收起來。
- 讓玩家看得懂的重點:太陽和風把水帶走,鹽留下來;從第一格到最後一格,水越來越少、越來越鹹。
- 全部大約要曬十幾天,遊戲可以用太陽快速升起、落下來表示。最怕下雨,可以做一次「下雨了,趕快收鹽」。
- 工具:用來推鹽和收鹽的工具(看過的資料沒有寫是哪一種,要畫的時候先看照片確認)。
- 布袋鹽場在二〇〇一年停產,現在的鹽田是保存和體驗用的。
- 現在的介紹補充:高跟鞋教堂是一座裝置藝術,裡面沒有神父或牧師,不是真的教堂;坐船到澎湖大約一個半小時,這是對的。

來源：

- 🟢 曬鹽的流程:引海水、蒸發、結晶、收鹽（特殊條件）：[科技大觀園 曬鹽](https://scitechvista.nat.gov.tw/Article/c000003/detail?ID=6f70e8ec-af15-4bf1-a9e8-2bee7d472c8c)、[檔案管理局 台灣鹽業](https://www.archives.gov.tw/tw/arctw/69-1750.html)、[維基百科 鹽田](https://zh.wikipedia.org/zh-tw/%E9%B9%BD%E7%94%B0)
- 🟡 布袋鹽場停產（特殊條件）：[維基百科 布袋鹽場](https://zh.wikipedia.org/zh-tw/%E5%B8%83%E8%A2%8B%E9%B9%BD%E5%A0%B4)
- 🟡 高跟鞋教堂是裝置藝術（特殊條件）：[維基百科 高跟鞋教堂](https://zh.wikipedia.org/zh-tw/%E9%AB%98%E8%B7%9F%E9%9E%8B%E6%95%99%E5%A0%82)
- 🟡 布袋到澎湖的船程（特殊條件）：[澎湖風管處 船班](https://www.penghu-nsa.gov.tw/ChiHoOneLer/transport/Traffic/Traffic/ship01.htm)

### 台中國家歌劇院（`opera`）

特殊條件「曲面探險家」：在沒有直角的走廊裡，找到路走到舞台

- 迷宮的牆全部畫成圓弧,不要有直角:真的歌劇院用五十八面彎彎的牆撐起來,沒有柱子,也沒有直直的牆角。
- 走廊像大大小小連在一起的洞穴,牆和地板上有圓圓的洞,光會照進來。
- 終點放在大劇院(大約兩千個座位);另外還有中劇院和小劇場,可以當走錯路時遇到的地方。
- 外觀像很多個酒壺排在一起,可以當入口的畫面。

來源：

- 🟢 五十八面曲牆、沒有樑柱、洞穴般的空間、三個劇場（特殊條件）：[觀光署 臺中國家歌劇院](https://www.taiwan.net.tw/m1.aspx?sNo=0001016&id=A12-00235)、[移民署 臺中國家歌劇院](https://nit.immigration.gov.tw/Multicultural/Detail/a17393ea-22fd-4743-9b3d-8cf801c2816c)、[童樂Q臺中 國家歌劇院](https://kidsfun.tc.edu.tw/export/sites/TCKids/themeArea/bilingualCity/route14/content03/index.html)、[維基百科 臺中國家歌劇院](https://zh.wikipedia.org/zh-tw/%E8%87%BA%E4%B8%AD%E5%9C%8B%E5%AE%B6%E6%AD%8C%E5%8A%87%E9%99%A2)

### 集集小火車與綠色隧道（`jiji`）

特殊條件「綠色隧道列車長」：開小火車沿著綠色隧道走，停 3 站載客人（查證後改過：綠色隧道是一條公路，兩旁的樟樹在馬路上方圍成拱形；火車的鐵軌在旁邊，幾乎和公路平行，不是從樹的隧道裡面穿過去。）

- 三站的順序:濁水 → 龍泉(在綠色隧道旁邊)→ 集集。
- 畫面:火車在鐵軌上跑,旁邊是一整排高大的樟樹和公路。
- 綠色隧道大約四點五公里長,種的是樟樹,枝葉在馬路上方連成拱形。
- 集集車站是日式的木造站房;集集盛產山蕉,客人可以提著香蕉上車。
- 集集線二〇二六年六月全線恢復行駛。
- 現在的介紹補充:集集車站一九三〇年蓋好,九二一地震時傾斜了,後來照原來的樣子重建,所以不完全是當年的老房子。

來源：

- 🟡 綠色隧道是公路,鐵軌在旁邊幾乎平行（特殊條件）：[維基百科 集集綠色隧道](https://zh.wikipedia.org/zh-tw/%E9%9B%86%E9%9B%86%E7%B6%A0%E8%89%B2%E9%9A%A7%E9%81%93)
- 🟢 四點五公里的樟樹隧道、集集線的車站（特殊條件）：[維基百科 集集線](https://zh.wikipedia.org/zh-tw/%E9%9B%86%E9%9B%86%E7%B7%9A)、[南投旅遊網 集集綠色隧道](https://travel.nantou.gov.tw/attractions/%E9%9B%86%E9%9B%86%E7%B6%A0%E8%89%B2%E9%9A%A7%E9%81%93%E5%8F%8A%E7%92%B0%E9%8E%AE%E8%87%AA%E8%A1%8C%E8%BB%8A%E9%81%93/)、[南投旅遊網 鐵道之旅](https://travel.nantou.gov.tw/theme-train-trip/)
- 🟢 集集車站重建（特殊條件）：[維基百科 集集車站](https://zh.wikipedia.org/zh-tw/%E9%9B%86%E9%9B%86%E8%BB%8A%E7%AB%99)、[觀光亮點獎 集集](https://spotlightaward.taiwan.net.tw/tourpage.php?tag=2&id=b6a2af22-c3ff-4b00-891e-a617b5de985e)

### 鹿谷凍頂茶園（`donding`）

特殊條件「製茶學徒」：照順序做茶，把茶葉揉成小球的樣子

- 順序:1. 採下嫩葉 → 2. 日光萎凋(曬太陽,讓葉子變軟) → 3. 室內萎凋和攪拌(葉子邊緣互相摩擦,開始有香味) → 4. 殺菁(用高溫炒,讓發酵停下來) → 5. 初乾 → 6. 團揉(用布把茶葉包成一大球,一直滾、一直壓,再打開弄散,重複很多次) → 7. 乾燥 → 8. 烘焙。
- 遊戲可以簡化成 5 步:採茶 → 曬太陽 → 攪拌 → 高溫炒 → 用布包起來揉成小球,最後烘乾。順序不能換。
- 「揉成小球」的重點是布包:不是用手一顆一顆搓,是整包一起滾,茶葉才慢慢捲緊。
- 做好的樣子:緊緊的小球,墨綠色、有光澤;泡出來的茶是金黃色,有烘焙的香味。
- 「發酵」在這裡是茶葉和空氣作用(氧化),凍頂烏龍大約 25~30%。
- 現在的介紹沒有錯;「揉捻」說得更準是「團揉」(用布包著揉)。

來源：

- 🟢 凍頂烏龍的製程和外觀（特殊條件）：[茶及飲料作物改良場 凍頂烏龍茶](https://www.tbrs.gov.tw/ws.php?id=3784&print=Y)、[農業知識入口網 凍頂烏龍茶](https://kmweb.moa.gov.tw/subject/subject.php?id=43237)、[維基百科 凍頂烏龍茶](https://zh.wikipedia.org/zh-tw/%E5%87%8D%E9%A0%82%E7%83%8F%E9%BE%8D%E8%8C%B6)
- 🟡 萎凋、攪拌、殺菁的作用;發酵程度（特殊條件）：[茶及飲料作物改良場 臺灣特色茶製程](https://www.tbrs.gov.tw/ws.php?id=4748&print=Y)

### 玉井芒果山（`yujing`）

特殊條件「芒果套袋員」：幫芒果套上袋子，等熟了再採

- 套袋時間:果實長到像雞蛋大小時就要套好。每一串只留 1~2 顆漂亮的,其他先拿掉。
- 袋子要選對:愛文芒果(紅皮)用透光的白色紙袋,因為要照到光才會變紅;金煌芒果(黃皮)用不透光的牛皮紙袋。這可以當小知識或小挑戰。
- 套的方法:果實放在袋子中間,袋口沿著果梗捲緊,不讓雨水和小蟲跑進去。
- 為什麼要套:擋住東方果實蠅,也可以少噴農藥。
- 什麼時候採:愛文要掛在樹上等熟了、變紅再採(叫「在欉紅」),農夫每天隔著袋子一顆一顆看。等待的畫面可以用袋子透出來的顏色:綠 → 橘紅 → 紅。
- 愛文大約 6~7 月採收。太早採就讓玩家再等一下,沒有失敗。
- 現在的介紹是對的:農業部寫玉井每年約 1 萬公噸,是全國第一,也叫「芒果之鄉」。

來源：

- 🟡 套袋時間、袋子種類、套法和目的（特殊條件）：[農業知識入口網 舒果、套袋](https://kmweb.moa.gov.tw/subject/subject.php?id=10859)
- 🟡 愛文在樹上熟了才採,每天隔袋檢查;套袋保護（特殊條件）：[農業知識入口網 臺南玉井芒果](https://kmweb.moa.gov.tw/theme_data.php?theme=news&sub_theme=agri_life&id=55256)、[維基百科 愛文芒果](https://zh.wikipedia.org/zh-tw/%E6%84%9B%E6%96%87%E8%8A%92%E6%9E%9C)
- 🟡 玉井產量全國第一、芒果之鄉（特殊條件）：[農業部 芒果夏鮮嚐](https://www.moa.gov.tw/ws.php?id=2503150)

### 奇美博物館（`chimei`）

特殊條件「提琴耳朵王」：聽聲音，分清楚小提琴和大提琴

- 分辨方法:小提琴是提琴家族裡最小、聲音最高的,聽起來又亮又細;大提琴大很多,聲音低,聽起來厚厚的、很溫暖,常有人說它最像人的聲音。
- 四條弦的音(從低到高),程式做聲音可以直接用:小提琴 G3、D4、A4、E5;大提琴 C2、G2、D3、A3。大提琴的音不要超過 A3 太多,不然會和小提琴混在一起。
- 每題放一小段旋律(大約 4~6 個音),兩種琴各用自己的音域。第一題差很多,後面再放近一點。
- 畫面提示:小提琴夾在肩膀和下巴中間拉;大提琴立在地上,用一根琴腳撐著,坐著拉。
- 答錯就再放一次,一起出現兩種琴的聲音比比看。
- 現在的介紹沒有錯:館裡的提琴目前超過 1,380 把,觀光署和臺師大都寫數量是世界第一。

來源：

- 🟡 小提琴最小、音最高,定弦 G D A E,夾在肩和下巴之間（特殊條件）：[維基百科 小提琴](https://zh.wikipedia.org/zh-tw/%E5%B0%8F%E6%8F%90%E7%90%B4)
- 🟡 大提琴定弦 C2 G2 D3 A3,有琴腳,坐著演奏（特殊條件）：[維基百科 大提琴](https://zh.wikipedia.org/zh-tw/%E5%A4%A7%E6%8F%90%E7%90%B4)
- 🟢 提琴收藏一千三百多把,世界第一（特殊條件）：[臺師大 絕色名琴](https://pr.ntnu.edu.tw/ntnunews/index.php?mode=data&id=5703&type_id=74)、[觀光署 奇美博物館](https://www.taiwan.net.tw/m1.aspx?id=2574&sNo=0001016)、[傳藝中心 傳藝online 奇美](https://magazine.ncfta.gov.tw/News_Content2.aspx?n=3135&s=103498&psn=103503)、[維基百科 奇美博物館](https://zh.wikipedia.org/zh-tw/%E5%A5%87%E7%BE%8E%E5%8D%9A%E7%89%A9%E9%A4%A8)

### 美濃客家小鎮（`meinong`）

特殊條件「油紙傘畫師」：畫一把自己設計的油紙傘

- 畫的畫面:傘打開、從上往下看是一個大圓,有一根一根的竹傘骨從中間往外放射,可以當作分格的線。
- 真的做法:竹子泡水一個月、曬乾 → 削成傘骨、穿線接起來 → 把棉紙浸柿子油,貼在傘骨上 → 等乾 → 在傘面上畫畫 → 塗桐油防水 → 裝上傘柄。所以是「先畫畫,再上油」。
- 畫好後可以加一步「刷桐油」:傘面變得亮亮的、有一點透光,然後在雨裡撐開,雨滴會滑下來。
- 常見的圖案:花、鳥、山水、人物。也可以讓玩家自己畫。
- 有意思的小知識:「油紙」的聲音像「有子」,打開的傘又是圓圓的,所以客家人在成年和結婚時會送一對紙傘,當作祝福。
- 現在的介紹大致沒有錯;「約一百年前傳到美濃」和搜尋到的「日治大正年間」相合,但是那份資料是 PDF,沒有打開讀過,標成比較沒把握。

來源：

- 🟢 做傘的順序:傘骨、柿子油貼紙、桐油防水（特殊條件）：[雲林科技大學 紙傘師傅訪談](https://teacher.yuntech.edu.tw/yangyf/csd/99y.html)、[教育部辭典 紙傘](https://pedia.cloud.edu.tw/Entry/Detail/?title=%E7%B4%99%E5%82%98&search=%E7%B4%99%E5%82%98)、[維基百科 油紙傘](https://zh.wikipedia.org/zh-tw/%E6%B2%B9%E7%B4%99%E5%82%98)
- 🟢 在傘面手繪花鳥、人物;遊客可以自己畫傘（特殊條件）：[教育部辭典 紙傘](https://pedia.cloud.edu.tw/Entry/Detail/?title=%E7%B4%99%E5%82%98&search=%E7%B4%99%E5%82%98)、[客委會 客庄小旅行 美濃](https://romantichakka.hakka.gov.tw/hakkatours/TourExpert?a=1202&fromlist=1&id=1212)、[高雄畫刊 美濃印象](https://takao.kcg.gov.tw/article/2276)
- 🟢 油紙和有子諧音,成年、結婚送一對紙傘（特殊條件）：[高雄畫刊 美濃印象](https://takao.kcg.gov.tw/article/2276)、[六堆客家文化園區 油紙傘](https://thcdc.hakka.gov.tw/8348/8349/8354/10298/)、[維基百科 油紙傘](https://zh.wikipedia.org/zh-tw/%E6%B2%B9%E7%B4%99%E5%82%98)

### 旗山老街（`qishan`）

特殊條件「香蕉列車裝貨員」：把香蕉一串一串，剛剛好裝滿車廂

- 香蕉的樣子:一整棵採下來的一大串叫「果房」,上面一層一層的叫「果把」(像一隻手),一根叫「果指」。拼的時候用「果把」當一塊,有 3 根、4 根、5 根等不同大小,彎的方向也不同。
- 顏色畫綠色到黃綠色比較合理(要運很遠),不過這一點沒有查到來源,先當作畫圖建議。
- 車廂:旗山的鐵路是糖廠的「五分車」(軌道比較窄的小火車),叫旗尾線;車廂畫成小小的貨車,前面是蒸汽小火車頭。
- 路線可以當故事:旗山車站 → 九曲堂 → 高雄港 → 坐船到日本。
- 香蕉的皮很薄,裝的時候要輕輕放、不要壓,可以當成玩法提示(放好才算,不用用力塞)。
- 現在的介紹沒有錯:旗山車站 1910 年蓋好,旗尾線運甘蔗和糖,也是香蕉運出去的路線;老街的拱廊叫「石拱圈亭仔腳」。
- 真的運香蕉時會先分級、包裝(裝進籠子),遊戲簡化成直接放進車廂;想更像真的,可以把格子畫成竹籠。

來源：

- 🟢 旗山香蕉靠糖鐵旗尾線集中,再送到港口、日本;要分級和包裝（特殊條件）：[國史館臺灣文獻館 日治時期旗山香蕉的物流網絡(摘要)](https://www.th.gov.tw/News_Content/128/5814/)、[高雄畫刊 旗山](https://takao.kcg.gov.tw/article/524)、[農業知識入口網 旗山香蕉](https://kmweb.moa.gov.tw/theme_data.php?theme=news&sub_theme=agri_life&id=55264)
- 🟢 旗尾線、五分車、旗山車站的歷史（特殊條件）：[高雄畫刊 旗山](https://takao.kcg.gov.tw/article/524)、[高雄畫刊 旗山糖鐵故事館](https://takao.kcg.gov.tw/article/2272)、[維基百科 旗山車站](https://zh.wikipedia.org/zh-tw/%E6%97%97%E5%B1%B1%E8%BB%8A%E7%AB%99)
- 🟡 日治時期用火車裝載香蕉的照片(臺中)（特殊條件）：[國家圖書館臺灣記憶 香蕉火車](https://tm.ncl.edu.tw/article?u=001_004_0000363662)
- 🟡 香蕉的果房、果把、果指（特殊條件）：[維基百科 香蕉](https://zh.wikipedia.org/zh-tw/%E9%A6%99%E8%95%89)
- 🟢 石拱圈亭仔腳（特殊條件）：[高雄畫刊 旗山](https://takao.kcg.gov.tw/article/524)、[維基百科 旗山老街](https://zh.wikipedia.org/zh-tw/%E6%97%97%E5%B1%B1%E8%80%81%E8%A1%97)

### 恆春古城（`hengchun`）

特殊條件「四城門嚮導」：走一圈，找齊東、西、南、北四座城門

- 四座城門都還在,是台灣現存的古城裡唯一四座城門都保留的。
- 東門:可以走上城牆,有砲台和城垛,城外還看得到護城河(城壕)的痕跡。
- 南門:也叫「明都門」,四座裡最完整,城門上有翹起來的屋頂(後來重建的),在鎮上最容易看到。
- 西門:登上城牆的斜坡(踏道)保存得比較好,門上沒有城樓。
- 北門:正對虎頭山,是以前的「官道」入口,有樓梯可以走上去,也沒有城樓。
- 建議的走法:西門 → 南門 → 東門 → 北門,繞一圈。古城牆一圈大約二千六百公尺。
- 分辨方法:有城樓的是南門和東門(東門的城樓後來壞過,畫圖前要再看近照);沒有城樓的是西門和北門。
- 現在的介紹有錯:「厚厚的石頭城牆」不對,城牆是用石灰、泥土和磚砌成的,石頭是門上的題字石板。

來源：

- 🟢 一八七五年開工,一八七九年完工;四座城門和各門的特色（特殊條件）：[大鵬灣國家風景區 恆春古城門](https://www.dbnsa.gov.tw/attraction/AttractionPage?a=206)、[觀光署 恆春鎮](https://www.taiwan.net.tw/m1.aspx?sNo=0042291&uid=58)、[維基百科 恆春縣城](https://zh.wikipedia.org/zh-tw/%E6%81%86%E6%98%A5%E5%8F%A4%E5%9F%8E)
- 🟢 城牆以磚、石灰土砌築;建議的徒步路線（特殊條件）：[國民健康署 東門城牆走道](https://www.hpa.gov.tw/Pages/Detail.aspx?nodeid=564&pid=9178)、[維基百科 恆春縣城](https://zh.wikipedia.org/zh-tw/%E6%81%86%E6%98%A5%E5%8F%A4%E5%9F%8E)

### 霧台魯凱石板屋（`wutai`）

特殊條件「石板屋工匠」：用一片一片的石板，疊好一間石板屋

- 拼的順序:一、在緩坡上挖平一塊地;二、用石板一片一片疊出兩邊和後面的厚牆(不用水泥);三、立柱子、架上木頭橫樑;四、豎起大片石板當前面的牆,留門和窗;五、鋪屋頂:先鋪木板,再鋪石板;六、屋裡的地上也鋪石板。
- 屋頂的石板要像百步蛇的鱗片一樣,上面一片壓住下面一片,雨水才會順著流下去,不會漏水。所以要從屋簷往上鋪。
- 石板是當地的板岩和頁岩,本來就容易裂成一片一片。又黑又重、敲起來聲音清脆的比較硬,適合做屋頂、柱子和地板;顏色淺、比較輕的容易碎,用在不重要的地方。
- 頭目和貴族的家,屋簷下面有雕刻的木板。遊戲裡只畫普通的家,不要讓玩家隨便雕頭目的圖案。
- 硬石和軟石的說法來自排灣族老七佳部落的資料,魯凱族的做法很相近。現在的介紹沒有發現錯誤,可以補一句「屋頂的橫樑是木頭」。

來源：

- 🟢 石板屋的材料、蓋法、屋頂像百步蛇鱗片可以排雨水（特殊條件）：[維基百科 石板屋](https://zh.wikipedia.org/zh-tw/%E7%9F%B3%E6%9D%BF%E5%B1%8B)、[文化資產局 石板屋聚落](https://twh.boch.gov.tw/taiwan/intro.aspx?id=16&lang=zh_tw)
- 🟡 魯凱族石板屋的部位:疊起來的石板、柱子、屋樑、木板、剷平的地基（特殊條件）：[臺東大學山海部落中心 石板屋回憶](https://outdoor.nttu.edu.tw/projects/chensslatehouse/)

### 和平島公園（`heping`）

特殊條件「海蝕觀察員」：照順序，看海浪和風怎麼做出蘑菇石

- 五步的順序:一、很久以前,沙子在海底一層一層堆起來,變成砂岩,裡面藏著一顆一顆特別硬的部分(含比較多碳酸鈣);二、地殼往上抬,岩石露出海面;三、海浪、雨水和東北季風開始磨掉岩石;四、軟的地方先被磨掉,硬的地方留下來,石頭上面大、下面細;五、脖子越來越細,就變成蘑菇的樣子。
- 重點一句話:「硬的留下來,軟的先不見」。
- 可以順便說豆腐岩:岩石有直直和橫橫的裂縫,海水沿著裂縫挖出溝,就切成一塊一塊的。
- 再磨下去,脖子會斷掉,所以不能爬、不能摸。
- 現在的介紹是對的(海浪加上東北季風)。

來源：

- 🟢 和平島的蕈狀岩、豆腐岩來自東北季風侵蝕、地殼抬升和海蝕（特殊條件）：[臺灣地景保育網 和平島地質公園](https://landscape.forest.gov.tw/Front/LandscapeConservation/News.aspx?id=S9EKPDmVPKo%253D&page=8&Sn=7)、[鼻頭國小 鬼斧神工](https://www.pitoues.ntpc.edu.tw/p/412-1000-724.php)
- 🟢 蕈狀岩頭部含較多碳酸鈣比較硬,頸部比較軟先被侵蝕（特殊條件）：[教育百科 蕈岩](https://pedia.cloud.edu.tw/Entry/Detail?title=%E8%95%88%E5%B2%A9)、[鼻頭國小 鬼斧神工](https://www.pitoues.ntpc.edu.tw/p/412-1000-724.php)、[維基百科 蕈狀岩](https://zh.wikipedia.org/zh-tw/%E8%95%88%E7%8B%80%E5%B2%A9)

### 潮境公園與海科館（`chaojing`）

特殊條件「潮間帶觀察員」：跟著解說員，在潮間帶找到 5 種生物，只看不帶走（查證後改過：潮境的潮間帶是保育區，真的去要先申請，而且一定要由合格的解說員帶領；每年 11 月到隔年 3 月不開放。條件加上「跟著解說員」，才不會讓人以為可以自己跑進去。）

- 五種生物和可以找的地方:一、藤壺(像小火山,一群黏在比較高、比較乾的石頭上);二、寄居蟹(背著螺殼,在潮池裡走);三、陽隧足(五隻細細長長的手,躲在石頭下面,手斷了會再長);四、海參(像小黃瓜,在潮池底吃沙子裡的東西);五、石蓴等綠藻(春天像綠色地毯鋪在石頭上)。
- 位置:高處常常露出水面,住藤壺和石蓴;低處一直溼溼的,住陽隧足和海星。
- 規則:不翻動、不抓起來、不帶走貝殼;石頭很滑,要穿防滑的鞋。遊戲用放大鏡或蹲下來看就好。
- 遊戲裡不用寫季節限制,任何一天都能玩;可以由解說員說一句「冬天要讓這裡休息」。真的開放時間是四月到十月,每天早上七點到下午六點。
- 沒有找到潮境官方列出這五種的清單,是照一般潮間帶的資料挑的,做之前請再確認寄居蟹和海參。
- 現在的介紹是對的(保育區、用北部火力發電廠改建)。

來源：

- 🟡 保育區不能採捕;四到十月經許可、由合格解說人員帶領才能進入潮間帶（特殊條件）：[基隆市海洋保護區 望海巷潮境海灣](https://mpa.klcg.gov.tw/cp.aspx?n=7486)
- 🟡 海科館在八斗子辦潮間帶觀察;春天石頭上覆蓋綠藻,石頭溼滑（特殊條件）：[國立海洋科技博物館 潮間帶觀察家](https://www.nmmst.gov.tw/chhtml//newsdetail/556/5817/0)
- 🟡 藤壺、石蓴在高處,陽隧足、海星在低處;陽隧足的腕會再生;海參過濾沙子中的東西吃（特殊條件）：[維基百科 潮間帶](https://zh.wikipedia.org/zh-tw/%E6%BD%AE%E9%96%93%E5%B8%B6)、[維基百科 蛇尾](https://zh.wikipedia.org/zh-tw/%E9%99%BD%E9%9A%A7%E8%B6%B3)、[維基百科 海參](https://zh.wikipedia.org/zh-tw/%E6%B5%B7%E5%8F%83)、[維基百科 寄居蟹](https://zh.wikipedia.org/zh-tw/%E5%AF%84%E5%B1%85%E8%9F%B9)
- 🟡 海科館由北部火力發電廠改建（特殊條件）：[維基百科 國立海洋科技博物館](https://zh.wikipedia.org/zh-tw/%E5%9C%8B%E7%AB%8B%E6%B5%B7%E6%B4%8B%E7%A7%91%E6%8A%80%E5%8D%9A%E7%89%A9%E9%A4%A8)

### 新埔柿餅（`xinpu`）

特殊條件「曬柿餅師傅」：把削皮、日曬、風乾排好，做出柿餅

- 排的順序:1 選柿子(七、八分熟,表皮黃綠色,太熟就削不了皮)→ 2 去蒂、洗乾淨 → 3 削皮 → 4 一顆一顆排在圓圓的竹篩上,放到棚架上日曬 → 5 用手輕輕捏壓,讓裡面的水分跑均勻 → 6 九降風吹乾 → 7 完成軟軟的柿餅。
- 只排 3 張時用:削皮 → 日曬 → 風乾。
- 真的做的時候,日曬、捏壓、風乾會反覆好幾次(三次以上),大約要一個星期。遊戲可以寫「這幾步要重複好幾次」。
- 顏色變化:橙色 → 深橘色 → 褐紅色。
- 下雨要趕快把竹篩收起來,不然會壞掉。
- 表面的白粉叫「柿霜」,是柿子自己跑出來的糖,不是發霉。
- 現在的介紹有錯:「家家戶戶都在曬柿餅」說得太多。旱坑里的柿餅產銷班一九九四年有十八戶,二〇二一年剩十二戶,建議改成「好幾家柿餅園都在曬柿餅」。

來源：

- 🟢 削皮、日曬、捻壓、風乾的步驟和天數;柿霜（特殊條件）：[食農教育資訊整合平臺 柿子](https://fae.moa.gov.tw/map/food_item.php?type=AS08&id=56)、[農業部 柿紅映秋景](https://www.moa.gov.tw/ws.php?id=2503583)、[淡江大學 淡水維基館 新竹柿餅](https://tamsui.dils.tku.edu.tw/index.php?title=%E6%96%B0%E7%AB%B9%E6%9F%BF%E9%A4%85)
- 🟢 九降風;旱坑里柿餅業者的戶數（特殊條件）：[客家文化資產數位網 旱坑柿餅](https://hch.hakka.gov.tw/reportdetail.asp?MenuID=9&SubID=27&ArID=1123&pageNums=1)、[農業部 柿紅映秋景](https://www.moa.gov.tw/ws.php?id=2503583)

### 新竹都城隍廟（`hccity`）

特殊條件「廟宇屋頂師」：把城隍廟的屋頂，一層一層疊回去

- 要疊的是正面「三川殿」的屋頂:三層屋簷疊在一起(觀光署叫「三疊式屋頂」),像一座牌樓,中間最高,兩邊低一點。
- 疊的順序由下往上:1 石柱和牆(正面有三個開間)→ 2 最下面、最寬的屋簷 → 3 中間一層 → 4 最上面、最窄的一層屋頂。
- 每一層比下面窄一點是遊戲的簡化畫法;放錯層會滑下來,不扣分。
- 可以加的細節:前殿的龍柱、門口一對小巧親切的石獅子、裡面的八角形藻井。
- 屋脊兩端和裝飾的樣子,畫之前請看照片確認。
- 現在介紹裡的「屋頂有好幾層」和「一七四八年」都是對的;今天看到的樣子是一九二四年重修的。

來源：

- 🟢 一七四八年落成;三川殿是牌樓式重簷、三疊式屋頂;一九二四年重修（特殊條件）：[內政部臺灣宗教文化地圖 新竹都城隍廟](https://taiwangods.moi.gov.tw/html/cultural/3_0011.aspx?i=153)、[觀光署 新竹都城隍廟](https://www.taiwan.net.tw/m1.aspx?sNo=0001109&id=447)、[維基百科 新竹都城隍廟](https://zh.wikipedia.org/zh-tw/%E6%96%B0%E7%AB%B9%E9%83%BD%E5%9F%8E%E9%9A%8D%E5%BB%9F)

### 新竹十七公里海岸（`coast17`）

特殊條件「濱海騎士」：沿著海岸騎車，經過紅樹林、濕地和賞鳥區

- 路線由北到南:新竹漁港(南寮漁港)→ 看海公園 → 港南運河 → 金城湖賞鳥區 → 香山濕地的賞蟹步道 → 紅樹林 → 南港賞鳥區(終點)。
- 紅樹林的位置照維基的說明,在香山濕地南段的海山罟。
- 每站看什麼:紅樹林看長在泥灘上、不怕鹹水的樹;濕地看招潮蟹、和尚蟹、彈塗魚(退潮時最多);金城湖看大白鷺、高蹺鴴,秋冬還可能有黑面琵鷺;南港看小水鴨。
- 賞蟹步道長二百五十公尺,漲潮和風大時不開放,畫成停好車再走進去;只在步道上看,不下去抓。
- 玩法:騎車經過 3 站各停一下,拍一張或蓋一格就完成。
- 現在的介紹:車道約十七公里是對的。「大甲溪以北最大」沒有找到同樣的說法,政府資料寫的是「北臺灣西北海岸最大的泥質潮間帶」,建議改用這個說法。

來源：

- 🟢 自行車道起點、沿線地點、長度（特殊條件）：[香山濕地生態網 17公里自行車道](https://ssw.hccg.gov.tw/viewpoint/14)、[維基百科 新竹十七公里海岸線自行車道](https://zh.wikipedia.org/zh-tw/%E6%96%B0%E7%AB%B9%E5%8D%81%E4%B8%83%E5%85%AC%E9%87%8C%E6%B5%B7%E5%B2%B8%E7%B7%9A%E8%87%AA%E8%A1%8C%E8%BB%8A%E9%81%93)
- 🟢 賞蟹步道、金城湖和南港賞鳥區的生物;濕地由北到南的分布（特殊條件）：[香山濕地生態網 金城湖](https://ssw.hccg.gov.tw/viewpoint/1)、[香山濕地生態網 賞蟹步道](https://ssw.hccg.gov.tw/viewpoint/4)、[觀光署 香山濕地賞蟹步道](https://www.taiwan.net.tw/m1.aspx?sNo=0001016&id=A12-00635)、[維基百科 香山濕地](https://zh.wikipedia.org/zh-tw/%E9%A6%99%E5%B1%B1%E6%BF%95%E5%9C%B0)

### 傳統藝術中心（`ncfta`）

特殊條件「戲班小幫手」：幫 4 位演員，配好角色的妝和衣服

- 4 位演員是戲曲的四大類角色:生、旦、淨、丑(京劇這樣分;歌仔戲也分生、旦、花面、丑)。
- 生(小生,年輕男子):妝乾淨俊秀,不畫臉譜,不戴鬍子;衣服配書生的長袍、帽子和扇子。
- 旦(小旦,年輕女子):妝漂亮,不畫臉譜;衣服配有長長水袖的衣裙和頭上的花飾。
- 淨(大花臉,豪邁的大人物):整張臉畫滿彩色臉譜;衣服配寬大威風的袍子。
- 丑(小花臉,好笑的人物):鼻樑上有一塊白色方塊;衣服配簡單輕便的短衣和小帽子。
- 判斷的方法:先看臉。沒有臉譜的是生和旦;整臉都畫的是淨;只有鼻子一塊白的是丑。
- 帽子和衣服的細節各劇團不同,上面是通用的畫法;畫之前請看劇照確認。
- 宜蘭是歌仔戲的發源地,戲台可以掛歌仔戲的布景。
- 現在的介紹有錯:三條街不是「照台灣各地老街的樣子設計」,傳藝中心自己的說明是「仿造三、四十年代臺灣民間聚落」。地點、冬山河和三條街名是對的。

來源：

- 🟢 生旦淨丑的妝和特色（特殊條件）：[國立傳統藝術中心 京劇行當](https://www.ncfta.gov.tw/cp.aspx?n=1774)、[維基百科 行當](https://zh.wikipedia.org/zh-tw/%E8%A1%8C%E7%95%B6)
- 🟡 歌仔戲發源於宜蘭（特殊條件）：[維基百科 歌仔戲](https://zh.wikipedia.org/zh-tw/%E6%AD%8C%E4%BB%94%E6%88%B2)
- 🟢 園區在五結鄉冬山河畔,仿三、四十年代民間聚落;魯班街、文昌街、臨水街（特殊條件）：[國立傳統藝術中心 宜蘭園區](https://www.ncfta.gov.tw/cp.aspx?n=1711)、[宜蘭博物館家族 宜蘭傳藝園區](https://families.lym.gov.tw/ch/search/TSILanMuseum-000042/)

### 六十石山金針花（`liushi`）

特殊條件「金針採收員」：只採還沒開的花苞，裝滿一籃

- 可以採的花苞:長長的、已經飽滿,顏色由綠轉成黃色,頭還緊緊合著(明天就要開的那種)。
- 還不能採:又短又綠的小花苞,還沒長大。
- 不能採:已經張開的花,像橘黃色的小喇叭;一開就不能做成金針菜了,留著給大家看。
- 採法:一手扶著花莖,從花苞的根部輕輕往下折,會有清脆的一聲「啪」。
- 為什麼要一大早採:花苞到了中午前就會打開,農夫要趕在開花以前採完。
- 玩法:籃子裝十二朵就滿。點到開著的花或小花苞,提示「這朵留在田裡」,不扣分。
- 真的花田不能自己走進去採,要先跟農民預約體驗。
- 現在的介紹大致對;「大約三百公頃」這次沒有查到出處,建議拿掉數字。海拔各家寫七百到一千公尺,「約八百公尺」可以留。

來源：

- 🟢 只採還沒開的花苞;清晨採,趕在中午開花以前;花苞由綠轉黃（特殊條件）：[農業部 食農教育 六十石山金針](https://fae.moa.gov.tw/map/food_item.php?type=AS02&id=145&local_id=175)、[農業易遊網 採金針](https://ezgo.ardswc.gov.tw/zh-tw/column/3486/)
- 🟡 採法、預約體驗（特殊條件）：[農業易遊網 採金針](https://ezgo.ardswc.gov.tw/zh-tw/column/3486/)
- 🟢 海拔和花季（特殊條件）：[交通部觀光署 六十石山](https://www.taiwan.net.tw/m1.aspx?sNo=0001124&id=R39)、[維基百科 六十石山](https://zh.wikipedia.org/zh-tw/%E5%85%AD%E5%8D%81%E7%9F%B3%E5%B1%B1)

### 光復糖廠（`guangfu`）

特殊條件「糖廠小廠長」：把甘蔗變成糖的步驟排好

- 正確順序:1. 壓榨 → 2. 清淨 → 3. 蒸發 → 4. 結晶 → 5. 分蜜。
- 1. 壓榨:甘蔗切段、壓扁,擠出甜甜的蔗汁;剩下的蔗渣可以當燃料。
- 2. 清淨:蔗汁加熱,再加一點石灰,髒東西沉到下面,上面的汁變清。
- 3. 蒸發:把水煮掉,蔗汁變成濃濃的糖漿。
- 4. 結晶:放進很小的糖粒當「種子」,糖粒慢慢長大。
- 5. 分蜜:放進轉得很快的機器,把黏黏的糖蜜甩掉,烘乾就是一粒一粒的砂糖。
- 排錯的提示:看東西的樣子(甘蔗 → 混濁的汁 → 清清的汁 → 濃糖漿 → 糖粒和糖蜜混在一起 → 砂糖),越後面水越少。
- 現在的介紹沒有發現錯。

來源：

- 🟢 甘蔗變成砂糖的五個步驟（特殊條件）：[科技大觀園 甘蔗變成糖](https://scitechvista.nat.gov.tw/Article/C000003/detail?ID=ca3b1ee1-7711-40a9-bad8-d5e5ec227734)、[維基百科 蔗糖](https://zh.wikipedia.org/zh-tw/%E8%94%97%E7%B3%96)
- 🟢 一九二一年設立、二〇〇二年停止製糖;煙囪和日式木屋（特殊條件）：[花蓮縣文化局 花蓮糖廠](https://www.hccc.gov.tw/zh-tw/CulturalHeritage/Detail/121)、[交通部觀光署兒童網 花蓮觀光糖廠](https://child.taiwan.net.tw/0000000153.htm)、[維基百科 花蓮糖廠](https://zh.wikipedia.org/zh-tw/%E8%8A%B1%E8%93%AE%E7%B3%96%E5%BB%A0)

### 太麻里日出（`taimali`）

特殊條件「第一道陽光」：等太陽從太平洋升起來的那一刻

- 天空變化的順序:1. 深藍色的天,還看得到星星 → 2. 海平面出現一條橘紅色的光 → 3. 雲的下面被照成粉紅和金色 → 4. 海平面冒出一點亮亮的邊(這一刻就是日出)→ 5. 變成半圓 → 6. 整顆太陽離開海面,海上出現一條金色的光。
- 按下去的時機:第 4 步,太陽剛露出一點亮邊的時候。
- 太早按:「再等一下,天還沒有亮起來。」太晚按:「太陽已經出來了,明天再試一次。」可以馬上重來,沒有失敗。
- 等的時候可以做的事:聽海浪聲、數星星一顆一顆不見。
- 地點:海邊的千禧曙光紀念園區,腳下是小石頭海灘。人站在步道上,不靠近海浪。
- 提醒:不要用眼睛直接看太陽;太陽一離開海面就看旁邊的雲和海。
- 現在的介紹有錯:「太麻里」的意思寫得太肯定。鄉公所說「太陽升起的地方」只是其中一種說法,原本的意思已經查不到了,建議改成「有人說」。

來源：

- 🟡 地名的意思只是其中一種說法（特殊條件）：[太麻里鄉公所 認識太麻里](https://www.taimali.gov.tw/home/index.php/2020-04-06-03-18-25.html)
- 🟡 千禧曙光紀念園區是看日出的地方,礫石海灘（特殊條件）：[太麻里鄉公所 千禧曙光紀念園區](https://www.taimali.gov.tw/home/index.php/sightseeing-guide/well/60-tourism/2020-06-16-03-45-56/158-2020-06-16-04-39-11.html)
- 🟡 日出是太陽剛出現在地平線的一刻;朝霞的顏色（特殊條件）：[維基百科 日出](https://zh.wikipedia.org/zh-tw/%E6%97%A5%E5%87%BA)
- 🟡 金針山海拔一千一百多公尺（特殊條件）：[農業易遊網 太麻里泰和社區](https://ezgo.ardswc.gov.tw/zh-tw/spot/315/)

### 都蘭新東糖廠（`dulan`）

特殊條件「都蘭音樂家」：選喜歡的樂器，排出一段自己的音樂

- 可以選的樂器:木鼓、木琴、竹鼓、銅鈴、口簧琴、鼻笛,再加一把吉他。
- 木鼓:把樹幹中間挖空,聲音低低的「咚」,以前用來傳信號。
- 木琴:幾根長短不同的木條,短的聲音高、長的聲音低。
- 竹鼓:竹子做的鼓。銅鈴:綁在身上,一動就叮叮響。
- 口簧琴:放在嘴邊彈,聲音「嗡嗡」的。鼻笛:用鼻子吹的笛子,聲音很柔。
- 吉他:代表現在住在都蘭的音樂人。
- 玩法:八個格子,每一格放一種樂器或留空 → 按播放 → 不喜歡再換。怎麼排都對。
- 只用樂器自己排的節奏。祭典的歌平常不能隨便唱,不要放進遊戲,也不要叫「祭典音樂」。
- 現在的介紹有錯:「週末還有音樂表演」不準,台東縣政府的說法是園區的店「不定時」有歌手唱歌,建議改成「有時候晚上還聽得到歌手唱歌」。「石頭很多的地方」改成「石頭堆起來的地方」比較準。

來源：

- 🟢 都蘭地名是石塊堆積的地方;都蘭山;糖廠變成藝術家的工作室（特殊條件）：[東部海岸國家風景區 都蘭](https://www.eastcoast-nsa.gov.tw/zh-tw/attractions/detail/34/)、[維基百科 新東糖廠](https://zh.wikipedia.org/zh-tw/%E6%96%B0%E6%9D%B1%E7%B3%96%E5%BB%A0)、[維基百科 都蘭_(臺灣)](https://zh.wikipedia.org/zh-tw/%E9%83%BD%E8%98%AD_%28%E8%87%BA%E7%81%A3%29)
- 🟡 不定時有歌手唱歌（特殊條件）：[台東觀光旅遊網 新東糖廠文化園區](https://tour.taitung.gov.tw/zh-tw/attraction/details/331)
- 🟢 阿美族的樂器和聲音;祭典音樂有禁忌（特殊條件）：[國立臺灣藝術教育館 阿美族樂器](https://web.arte.gov.tw/aborigine/02_explore_01amis.html)、[政治大學 原住民族知識百科 木琴木鼓](https://indigenapedia-alcd.nccu.edu.tw/detail?cat=0&id=9987&race=0&search=&writer=)、[維基百科 阿美族](https://zh.wikipedia.org/zh-tw/%E9%98%BF%E7%BE%8E%E6%97%8F)

### 西嶼西台古堡（`xitai`）

特殊條件「砲台探路員」：穿過兩道拱門，找到看得最遠的地方

- 路線照真的順序:外堡門(第一道拱門,上面有「西嶼西臺」四個字)→ 內壕溝 → 內堡門(第二道拱門)→ 拱頂的甬道(像隧道,兩邊是以前士兵住的磚砌房間)→ 階梯 → 砲座的高台。
- 終點是高台:砲座在圍牆裡面疊石頭做成的高台上,以前就是從這裡看守海面。
- 整座砲台是往下凹的方形,四周有外面和裡面兩圈厚厚的土牆,從外面不容易看見裡面。甬道排成「山」字形,走錯了可以繞回來,不算失敗。
- 要注意:高台和牆邊慢慢走,不爬牆、不站到牆的邊緣。畫面只放大砲的樣子,不發射、不演打仗。
- 🟡 哪一個位置看得最遠沒有查到官方寫法,是照「砲座在高台上」推的。
- 現在的介紹是對的(光緒十五年,也就是一八八九年完工;入口有兩道拱門)。

來源：

- 🟢 兩道拱門,第一道上面有門額;內外堡垣;砲座在壇上;山字形;一八八九年完工（特殊條件）：[觀光署 西嶼西臺](https://www.taiwan.net.tw/m1.aspx?sNo=0001125&id=2139)、[澎湖國家風景區 西嶼西臺](https://www.penghu-nsa.gov.tw/TravelInformationSceneryDetailC001200.aspx?Cond=50aa3b29-372c-4717-bb60-8eb60699121e&SortType=1&SearchAdvanced=False&Language=1028)、[維基百科 西嶼西臺](https://zh.wikipedia.org/zh-tw/%E8%A5%BF%E5%B6%BC%E8%A5%BF%E8%87%BA)
- 🟡 外堡門、內壕溝、內堡門、甬道、兵房的配置（特殊條件）：[維基百科 西嶼西臺](https://zh.wikipedia.org/zh-tw/%E8%A5%BF%E5%B6%BC%E8%A5%BF%E8%87%BA)

### 古寧頭（`guningtou`）

特殊條件「老房子修補員」：把紅磚老房子的破洞補好，讓它恢復原來的樣子

- 牆由下往上補:最下面是白色的花崗石條(牆基)→ 上面是紅磚牆 → 最上面是紅瓦的兩面斜屋頂。石頭的洞補石頭,磚牆的洞補紅磚,屋頂的洞補紅瓦。
- 屋脊有兩種:兩頭翹起來像燕子尾巴的「燕尾」,和圓圓像馬背的「馬背」。補的時候要左右對稱。
- 紅磚要一層一層錯開,上一層的磚蓋住下一層的縫,牆才會牢。(這一點是砌磚的常識,沒有另外查出處。)
- 古寧頭的北山古洋樓真的整修過,但是特意留下牆上的彈孔,讓後來的人記得以前的事。所以補好以後可以留一小面牆不補,旁邊放一塊說明牌。
- 只說「房子以前壞掉了,現在把它修好」,不演打仗。
- 現在的介紹沒有發現錯(戰役是一九四九年十月二十五日到二十七日)。

來源：

- 🟢 白石牆基、紅磚砌牆、紅瓦雙坡屋頂;燕尾和馬背;古寧頭留有成片紅磚古厝（特殊條件）：[金門日報 紅磚古厝](https://www.kmdn.gov.tw/1117/1271/1274/39363/)、[維基百科 北山古洋樓](https://zh.wikipedia.org/zh-tw/%E5%8C%97%E5%B1%B1%E5%8F%A4%E6%B4%8B%E6%A8%93)、[維基百科 閩南傳統建築](https://zh.wikipedia.org/zh-tw/%E9%96%A9%E5%8D%97%E5%82%B3%E7%B5%B1%E5%BB%BA%E7%AF%89)
- 🟡 北山古洋樓修復過,牆上還看得到彈孔（特殊條件）：[維基百科 北山古洋樓](https://zh.wikipedia.org/zh-tw/%E5%8C%97%E5%B1%B1%E5%8F%A4%E6%B4%8B%E6%A8%93)
- 🟡 戰役日期（特殊條件）：[維基百科 古寧頭戰役](https://zh.wikipedia.org/zh-tw/%E5%8F%A4%E5%AF%A7%E9%A0%AD%E6%88%B0%E5%BD%B9)

### 龍潭大池（`longtan`）

特殊條件「菱角採收員」：划小船找到菱角，裝滿一籃

- 菱角的樣子:葉子是一塊一塊的菱形,深綠色,一圈一圈浮在水面;葉柄胖胖的,裡面有空氣,所以浮得起來。花是白色的,很小,藏在葉子中間。
- 菱角長在葉子下面的水裡,要把整叢葉子輕輕翻過來才看得到。小的是綠色,長大變成暗紅色才可以採,形狀像兩邊尖尖的牛角。
- 玩法:划小船靠近葉子 → 翻開 → 暗紅色的採、綠色的放回去 → 裝滿一籃(大約十個)。尖角會刺手,要拿中間。
- 產季是九到十一月最多。遊戲任何一天都能玩,所以做成「回到以前的菱潭」,不要說現在的大池採得到菱角。
- 以前真的有這件事:早期水面長滿野菱,池水變少的時候,附近的小孩會結伴去撿菱角。現在大池可以踩船、坐龍舟,沒有查到還有沒有菱角。
- 現在的介紹沒有錯(菱潭、靈潭、龍潭都是這座池的舊名)。船的部分,查到的是腳踏船、電動船、立槳和龍舟,沒有查到「天鵝」造型,可以改寫成「踩腳踏船」比較穩。

來源：

- 🟢 早年池面長滿野菱,叫菱潭陂;孩童在枯水期撿菱角（特殊條件）：[客家雲 龍潭大池](https://cloud.hakka.gov.tw/Details?p=71669&pid=284333)、[桃園在地化課程 龍潭區](https://tlc.tyc.edu.tw/%E7%94%9F%E6%85%8B%E5%B7%A1%E7%A6%AE/%E9%BE%8D%E6%BD%AD%E5%8D%80%EF%BC%9A%E9%BE%8D%E8%8C%B6%E6%B0%B4%E6%B8%85%E5%8F%A4%E9%A2%A8%E9%87%87/)、[維基百科 龍潭大池](https://zh.wikipedia.org/zh-tw/%E9%BE%8D%E6%BD%AD%E5%A4%A7%E6%B1%A0)
- 🟡 湖濱公園有腳踏船、電動船、SUP、龍舟（特殊條件）：[桃園在地化課程 龍潭區](https://tlc.tyc.edu.tw/%E7%94%9F%E6%85%8B%E5%B7%A1%E7%A6%AE/%E9%BE%8D%E6%BD%AD%E5%8D%80%EF%BC%9A%E9%BE%8D%E8%8C%B6%E6%B0%B4%E6%B8%85%E5%8F%A4%E9%A2%A8%E9%87%87/)
- 🟡 菱角的葉、花、果實和產季（特殊條件）：[維基百科 菱角](https://zh.wikipedia.org/zh-tw/%E8%8F%B1%E8%A7%92)

### 札幌大通公園（`sapporo`）

特殊條件「雪祭雪雕師」：設計一座比房子還高的雪雕

- 「比房子還高」是真的:最大的雪雕有四、五層樓高。
- 做法的順序:卡車載雪來 → 搭框架和鷹架 → 吊車把雪倒進框架 → 壓緊 → 拆掉框架 → 由上往下雕刻 → 晚上打燈光。
- 常見的主題:有名的建築(城堡、宮殿)、卡通人物、動物。遊戲可以讓玩家選主題、底座、裝飾和燈光顏色。
- 背景可以放電視塔和兩旁有雪的大樹。

來源：

- 🟡 大通公園的位置、樹和花、電視塔;一八七一年留下的防火空地;南北兩邊不同（介紹、第 1 題）：[維基百科 大通公園](https://ja.wikipedia.org/wiki/%E5%A4%A7%E9%80%9A%E5%85%AC%E5%9C%92)
- 🟢 雪祭由中學生、高中生的六座雪雕開始,原本是丟雪的地方（介紹、第 2 題、第 3 題）：[日本觀光廳 雪祭的歷史](https://www.mlit.go.jp/tagengo-db/en/R2-00960.html)、[維基百科 さっぽろ雪まつり](https://ja.wikipedia.org/wiki/%E3%81%95%E3%81%A3%E3%81%BD%E3%82%8D%E9%9B%AA%E3%81%BE%E3%81%A4%E3%82%8A)
- 🟢 大雪雕的做法、高度和用雪量（第 4 題、第 5 題、特殊條件）：[日本觀光廳 大雪雕的做法](https://www.mlit.go.jp/tagengo-db/R2-00963.html)、[維基百科 さっぽろ雪まつり](https://ja.wikipedia.org/wiki/%E3%81%95%E3%81%A3%E3%81%BD%E3%82%8D%E9%9B%AA%E3%81%BE%E3%81%A4%E3%82%8A)
- 🟡 味噌拉麵是一九五五年札幌「味之三平」想出來的（第 6 題）：[維基百科 味噌ラーメン](https://ja.wikipedia.org/wiki/%E5%91%B3%E5%99%8C%E3%83%A9%E3%83%BC%E3%83%A1%E3%83%B3)

### 小樽運河（`otaru`）

特殊條件「運河倒影師」：把水面上的倒影，拼成完整的石頭倉庫

- 倒影要上下相反,左右不變;越靠近水面的部分,倒影也越靠近水面。
- 倉庫的樣子:灰色和米色的石塊牆、三角形的屋頂、小小的窗戶、大大的門,有的屋頂上有像魚的裝飾「鯱」。
- 倉庫前面有步道和煤氣燈(全部有六十三盞),傍晚亮起來。
- 拼圖可以分成:屋頂、窗戶、門、石牆、煤氣燈的光;拼完後水面有一點小波紋。

來源：

- 🟢 石倉庫、煤氣燈、填海造成、彎彎的水道（介紹、第 1 題、特殊條件）：[小樽市 小樽運河](https://www.city.otaru.lg.jp/docs/2020100900367/)、[維基百科 小樽運河](https://ja.wikipedia.org/wiki/%E5%B0%8F%E6%A8%BD%E9%81%8B%E6%B2%B3)、[日本觀光廳 小樽運河](https://www.mlit.go.jp/tagengo-db/en/R5-00044.html)
- 🟢 平底小船運貨,新碼頭蓋好後就用不到了（第 2 題、第 5 題）：[小樽市 小樽運河](https://www.city.otaru.lg.jp/docs/2020100900367/)、[日本觀光廳 小樽運河](https://www.mlit.go.jp/tagengo-db/en/R5-00044.html)、[日本觀光廳 小樽運河(二)](https://www.mlit.go.jp/tagengo-db/en/R5-00045.html)、[日本遺產 小樽](https://japan-heritage.bunka.go.jp/ja/stories/story105/)
- 🟢 木頭骨架、石頭外牆,比較不怕火（第 3 題、第 4 題、特殊條件）：[小樽市 木骨石造](https://www.city.otaru.lg.jp/docs/2020101600365/)、[日本觀光廳 舊島谷倉庫](https://www.mlit.go.jp/tagengo-db/en/R5-00018.html)、[維基百科 旧小樽倉庫](https://ja.wikipedia.org/wiki/%E6%97%A7%E5%B0%8F%E6%A8%BD%E5%80%89%E5%BA%AB)
- 🟢 市民的保護運動,最後只填一部分（第 6 題）：[日本遺產 小樽](https://japan-heritage.bunka.go.jp/ja/stories/story105/)、[日本觀光廳 小樽運河(二)](https://www.mlit.go.jp/tagengo-db/en/R5-00045.html)、[維基百科 小樽運河](https://ja.wikipedia.org/wiki/%E5%B0%8F%E6%A8%BD%E9%81%8B%E6%B2%B3)

### 富良野薰衣草田（`furano`）

特殊條件「花田設計師」：用不同顏色的花，排出一片自己的花田

- 真實的樣子:花不是亂種的,一種顏色排成一長條,一條接一條順著山坡彎過去,像彩虹。
- 可以用的花:紫色薰衣草(從淺紫到深紫有好幾種)、白色薰衣草、粉紅色薰衣草、顏色鮮豔的罌粟花;旁邊可以放綠色的樹。
- 薰衣草最漂亮的時候是七月;深紫色的早開,別的晚一點開。
- 背景放遠遠的十勝岳。走路只走在花田中間的小路,不踩進花裡、不摘花。

來源：

- 🟢 七月薰衣草花海、看得到十勝岳（介紹、特殊條件）：[中富良野町 町的介紹](https://www.town.nakafurano.lg.jp/hotnews/detail/00000175.html)、[日本觀光局 富田農場](https://www.japan.travel/tw/spot/546/)
- 🟢 先為香料種植,人造香料出現後大減,月曆照片讓花田出名（介紹、第 1 題、第 2 題）：[北海道廳 薰衣草](https://www.pref.hokkaido.lg.jp/kn/tkn/hana/flower/hk020.html)、[維基百科 ファーム富田](https://ja.wikipedia.org/wiki/%E3%83%95%E3%82%A1%E3%83%BC%E3%83%A0%E5%AF%8C%E7%94%B0)、[中富良野町 町的介紹](https://www.town.nakafurano.lg.jp/hotnews/detail/00000175.html)
- 🟢 在農場蒸餾精油（第 3 題）：[中富良野町 富田農場](https://www.town.nakafurano.lg.jp/hotnews/detail/00000195.html?device=sp)、[日本觀光局 富田農場](https://www.japan.travel/tw/spot/546/)
- 🟢 怕又熱又濕的夏天;冬天在雪底下（第 4 題）：[維基百科 ラベンダー](https://ja.wikipedia.org/wiki/%E3%83%A9%E3%83%99%E3%83%B3%E3%83%80%E3%83%BC)、[中富良野町 町的介紹](https://www.town.nakafurano.lg.jp/hotnews/detail/00000175.html)
- 🟡 地名來自阿伊努語,和硫磺味有關（第 5 題）：[維基百科 富良野市](https://ja.wikipedia.org/wiki/%E5%AF%8C%E8%89%AF%E9%87%8E%E5%B8%82)
- 🟡 薰衣草的名字可能和「洗」有關（第 6 題）：[維基百科 ラベンダー](https://ja.wikipedia.org/wiki/%E3%83%A9%E3%83%99%E3%83%B3%E3%83%80%E3%83%BC)
- 🟢 薰衣草有紫、白、粉紅;彩色花田的樣子（特殊條件）：[北海道廳 薰衣草](https://www.pref.hokkaido.lg.jp/kn/tkn/hana/flower/hk020.html)、[日本觀光局 富田農場](https://www.japan.travel/tw/spot/546/)、[日本觀光局 賞花活動](https://www.japan.travel/en/ph/special-features/japan-flower-viewing-festival-garden/)

### 函館夜景（`hakodate`）

特殊條件「夜景攝影師」：等天空從橘色變成深藍色，拍下函館的夜景

- 天空的順序:橘色 → 粉紫色 → 深藍色 → 黑色。最適合拍的是深藍色那一小段,天還看得到顏色,燈光也亮了。
- 燈光的順序:先是零星幾盞,接著街燈一排一排亮,最後整個城市亮起來。
- 畫面的形狀:下面(靠近山)寬、中間細、遠處又變寬,左右兩邊是黑色的海;夏天海上可以加幾點漁船的燈。
- 六月前後常常有霧,可以做成雲飄過去再散開。

來源：

- 🟢 細腰形的市區燈光和黑黑的海（介紹、第 1 題、特殊條件）：[函館工業高專 關於函館山](https://www.hakodate-ct.ac.jp/~hkawai/souzou/h_tuite.html)、[維基百科 函館山](https://zh.wikipedia.org/zh-tw/%E5%87%BD%E9%A4%A8%E5%B1%B1)、[日本觀光局 函館山夜景](https://www.japan.travel/tw/spot/1896/)
- 🟡 原本是島,沙子堆積後和陸地相連（介紹、第 2 題）：[維基百科 函館山](https://ja.wikipedia.org/wiki/%E5%87%BD%E9%A4%A8%E5%B1%B1)、[維基百科 函館山](https://zh.wikipedia.org/zh-tw/%E5%87%BD%E9%A4%A8%E5%B1%B1)、[維基百科 陸繋島](https://ja.wikipedia.org/wiki/%E9%99%B8%E7%B9%8B%E5%B3%B6)
- 🟢 海上是釣魷魚的漁船燈;市魚是魷魚;六月前後有霧（第 3 題、特殊條件）：[函館工業高專 關於函館山](https://www.hakodate-ct.ac.jp/~hkawai/souzou/h_tuite.html)、[維基百科 函館市](https://ja.wikipedia.org/wiki/%E5%87%BD%E9%A4%A8%E5%B8%82)
- 🟢 一八五九年開港,有西式的建築（第 4 題）：[維基百科 函館市](https://ja.wikipedia.org/wiki/%E5%87%BD%E9%A4%A8%E5%B8%82)、[日本觀光局 函館山夜景](https://www.japan.travel/tw/spot/1896/)
- 🟡 大火後拓寬坡道當防火帶（第 5 題）：[維基百科 函館市](https://ja.wikipedia.org/wiki/%E5%87%BD%E9%A4%A8%E5%B8%82)
- 🟡 約五十年不開放,自然保存下來（第 6 題）：[維基百科 函館山](https://ja.wikipedia.org/wiki/%E5%87%BD%E9%A4%A8%E5%B1%B1)、[維基百科 函館山](https://zh.wikipedia.org/zh-tw/%E5%87%BD%E9%A4%A8%E5%B1%B1)

### 知床半島（`shiretoko`）

特殊條件「棕熊安全員」：遇到棕熊的 3 種情況，都選對怎麼做

- 情況一「遠遠看到棕熊」:正確是不出聲、慢慢離開。錯的:大叫、跑過去拍照。
- 情況二「棕熊就在前面不遠」:正確是臉朝著牠,慢慢往後退。錯的:轉身就跑(熊會追跑走的東西,時速大約五十公里)、丟東西。
- 情況三「坐在車上看到棕熊」:正確是不停車、不下車、慢慢開過去。錯的:下車看、丟食物給牠。
- 備用情況「看到可愛的小熊」:正確是馬上離開,因為熊媽媽就在附近。
- 備用情況「食物被熊拿走」:正確是不要搶回來。
- 選錯時只要說明原因、再選一次;熊畫得自然,不要兇。

來源：

- 🟢 細長的半島、火山、一百公尺以上的海崖,熔岩被流冰侵蝕（介紹、第 5 題）：[日本環境省 知床國立公園的特徵](https://www.env.go.jp/nature/nationalparks/list/shiretoko/feature/)、[維基百科 知床半島](https://ja.wikipedia.org/wiki/%E7%9F%A5%E5%BA%8A%E5%8D%8A%E5%B3%B6)
- 🟢 流冰帶來的小植物是食物鏈的起點（介紹、第 1 題）：[日本環境省 知床國立公園的特徵](https://www.env.go.jp/nature/nationalparks/list/shiretoko/feature/)、[日本林野廳 知床的自然](https://www.rinya.maff.go.jp/j/sin_riyou/sekaiisan/siretoko_sizen.html)、[維基百科 知床_(世界遺産)](https://ja.wikipedia.org/wiki/%E7%9F%A5%E5%BA%8A_%28%E4%B8%96%E7%95%8C%E9%81%BA%E7%94%A3%29)
- 🟢 鮭魚把海的養分帶到陸地和森林（第 2 題）：[日本環境省 知床國立公園的特徵](https://www.env.go.jp/nature/nationalparks/list/shiretoko/feature/)、[日本林野廳 知床的自然](https://www.rinya.maff.go.jp/j/sin_riyou/sekaiisan/siretoko_sizen.html)、[維基百科 知床_(世界遺産)](https://ja.wikipedia.org/wiki/%E7%9F%A5%E5%BA%8A_%28%E4%B8%96%E7%95%8C%E9%81%BA%E7%94%A3%29)
- 🟡 用聲音讓棕熊知道有人（第 3 題）：[環境省 棕熊對策](https://policies.env.go.jp/park/shiretoko/trekking/bearsafety/)、[環境省 羅臼遊客中心 和棕熊共存](https://policies.env.go.jp/park/shiretoko/rausu-vc/kyozon/)、[環境省 羅臼遊客中心 避開棕熊的危險](https://policies.env.go.jp/park/shiretoko/rausu-vc/guidetour/caution/)
- 🟡 棕熊的食物八成以上是植物（第 4 題）：[環境省 羅臼遊客中心 和棕熊共存](https://policies.env.go.jp/park/shiretoko/rausu-vc/kyozon/)
- 🟡 地名來自阿伊努語,指陸地突出去的地方（第 6 題）：[維基百科 知床半島](https://ja.wikipedia.org/wiki/%E7%9F%A5%E5%BA%8A%E5%8D%8A%E5%B3%B6)
- 🟡 遇到棕熊的做法:遠的時候靜靜離開、近的時候面向牠後退、車上不停車不下車、不靠近小熊、不搶食物（特殊條件）：[環境省 棕熊對策](https://policies.env.go.jp/park/shiretoko/trekking/bearsafety/)、[環境省 羅臼遊客中心 和棕熊共存](https://policies.env.go.jp/park/shiretoko/rausu-vc/kyozon/)、[環境省 羅臼遊客中心 避開棕熊的危險](https://policies.env.go.jp/park/shiretoko/rausu-vc/guidetour/caution/)

### 釧路濕原（`kushiro`）

特殊條件「鶴舞學徒」：跟著丹頂鶴的動作，跳完一支舞

- 跳舞的動作順序:兩隻鶴面對面站好 → 一起把頭抬高 → 張開大翅膀 → 一邊叫一邊跳起來 → 低頭、再抬頭,重複一次。
- 丹頂鶴的樣子:身體是白色,脖子和翅膀後面的羽毛是黑色,頭頂紅色,腳是黑色。尾巴其實是白的,翅膀收起來時黑羽毛蓋住尾巴,看起來才像黑尾巴,不要畫錯。
- 背景是冬天的雪地,跳舞最多的時候大約在二月。
- 玩家站在遠遠的觀察區跟著做動作,不靠近、不餵。

來源：

- 🟢 日本最大的濕原,以前是海（介紹）：[環境省 釧路濕原國立公園的特徵](https://www.env.go.jp/nature/nationalparks/list/kushiro-shitsugen/feature/)、[維基百科 釧路湿原](https://ja.wikipedia.org/wiki/%E9%87%A7%E8%B7%AF%E6%B9%BF%E5%8E%9F)、[北海道開發局 釧路濕原自然再生](https://www.hkd.mlit.go.jp/ky/ki/kouhou/70th/history/03-20.html)
- 🟢 泥炭又軟又會滲水;由沒有完全分解的草堆成（第 1 題）：[環境省 兒童公園巡邏員 釧路](https://www.env.go.jp/kids/gokan/jpr/area/hokkaido-area/kushiro.html)、[維基百科 釧路湿原](https://ja.wikipedia.org/wiki/%E9%87%A7%E8%B7%AF%E6%B9%BF%E5%8E%9F)
- 🟢 頭頂是紅色的皮膚;身體各部分的顏色（第 2 題、特殊條件）：[日本觀光廳 丹頂鶴的四季](https://www.mlit.go.jp/tagengo-db/H30-00082.html)、[維基百科 タンチョウ](https://ja.wikipedia.org/wiki/%E3%82%BF%E3%83%B3%E3%83%81%E3%83%A7%E3%82%A6)
- 🟢 冬天雌雄面對面跳舞求偶（第 3 題、特殊條件）：[環境省 冬天的釧路濕原](https://www.env.go.jp/nature/nationalparks/list/kushiro-shitsugen/try/course/01/)、[日本觀光廳 丹頂鶴的四季](https://www.mlit.go.jp/tagengo-db/H30-00082.html)
- 🟢 冬天準備食物,數量慢慢恢復（第 4 題）：[釧路綜合振興局 遇見丹頂鶴的地方](https://www.kushiro.pref.hokkaido.lg.jp/ts/tss/navi/tanchou/tanchou01.html)、[日本觀光廳 丹頂鶴的四季](https://www.mlit.go.jp/tagengo-db/H30-00082.html)、[維基百科 タンチョウ](https://ja.wikipedia.org/wiki/%E3%82%BF%E3%83%B3%E3%83%81%E3%83%A7%E3%82%A6)
- 🟢 把拉直的河改回彎曲,泥沙減少、植物恢復（第 5 題）：[北海道開發局 釧路濕原自然再生](https://www.hkd.mlit.go.jp/ky/ki/kouhou/70th/history/03-20.html)、[維基百科 釧路湿原](https://ja.wikipedia.org/wiki/%E9%87%A7%E8%B7%AF%E6%B9%BF%E5%8E%9F)
- 🟢 谷地坊主是薹草每年長在舊株上（第 6 題）：[環境省 釧路濕原的景點](https://www.env.go.jp/nature/nationalparks/list/kushiro-shitsugen/spot/)、[維基百科 釧路湿原](https://ja.wikipedia.org/wiki/%E9%87%A7%E8%B7%AF%E6%B9%BF%E5%8E%9F)

### 登別地獄谷（`noboribetsu`）

特殊條件「溫泉尋源人」：跟著白煙，找到 4 個冒溫泉的地方

- 四個地方都有白煙:一、地獄谷山坡上的噴氣小洞;二、地獄谷中間的「鐵泉池」,在木頭步道的盡頭;三、「大湯沼」,像葫蘆的大水池,灰黑色,表面大約四、五十度;四、「大湯沼川」,森林裡溫溫的小河,可以泡腳。
- 路線:地獄谷入口 → 鐵泉池 → 森林步道 → 大湯沼 → 大湯沼川。
- 不要放「大正地獄」,那裡曾經噴出熱泥水,觀景臺關閉過。
- 只在步道上找,不碰熱水、不跨過欄杆;只有泡腳的小河可以把腳放進去。

來源：

- 🟢 火山爆發留下的大坑,是登別最大的溫泉來源（介紹）：[日本林野廳 登別溫泉風景林](https://www.rinya.maff.go.jp/j/kokuyu_rinya/kokumin_mori/katuyo/reku/rekumori/noboribetsu.html)、[登別市 快樂生活](https://www.city.noboribetsu.lg.jp/docs/2013031200132/)、[膽振綜合振興局 步道](https://www.iburi.pref.hokkaido.lg.jp/ss/srk/kanko/iburinomiti.html)、[維基百科 地獄谷_(登別市)](https://ja.wikipedia.org/wiki/%E5%9C%B0%E7%8D%84%E8%B0%B7_%28%E7%99%BB%E5%88%A5%E5%B8%82%29)
- 🟡 因為又熱又冒煙,傳說有鬼,街上有鬼的雕像（第 1 題）：[日本觀光局 鬼的小鎮登別](https://www.japan.travel/en/uk/inspiration/noboribetsu-japan-demon-town/)、[日本觀光局 登別](https://www.japan.travel/tw/spot/2156/)
- 🟡 九種溫泉水、「溫泉的百貨公司」、地名的意思、阿伊努人當藥水（第 2 題、第 3 題、第 6 題）：[維基百科 登別温泉](https://ja.wikipedia.org/wiki/%E7%99%BB%E5%88%A5%E6%B8%A9%E6%B3%89)
- 🟢 大湯沼流出的溫泉變成可以泡腳的小河（第 4 題、特殊條件）：[膽振綜合振興局 步道](https://www.iburi.pref.hokkaido.lg.jp/ss/srk/kanko/iburinomiti.html)、[登別市 快樂生活](https://www.city.noboribetsu.lg.jp/docs/2013031200132/)、[維基百科 登別温泉](https://ja.wikipedia.org/wiki/%E7%99%BB%E5%88%A5%E6%B8%A9%E6%B3%89)
- 🟢 地面有噴氣孔和高溫的溫泉,有步道可以走（第 5 題、特殊條件）：[維基百科 地獄谷_(登別市)](https://ja.wikipedia.org/wiki/%E5%9C%B0%E7%8D%84%E8%B0%B7_%28%E7%99%BB%E5%88%A5%E5%B8%82%29)、[維基百科 登別温泉](https://ja.wikipedia.org/wiki/%E7%99%BB%E5%88%A5%E6%B8%A9%E6%B3%89)、[膽振綜合振興局 步道](https://www.iburi.pref.hokkaido.lg.jp/ss/srk/kanko/iburinomiti.html)
- 🟢 鐵泉池在地獄谷中心;大湯沼的形狀、顏色、溫度（特殊條件）：[日本林野廳 登別溫泉風景林](https://www.rinya.maff.go.jp/j/kokuyu_rinya/kokumin_mori/katuyo/reku/rekumori/noboribetsu.html)、[登別市 快樂生活](https://www.city.noboribetsu.lg.jp/docs/2013031200132/)

### 青森與白神山地（`aomori`）

特殊條件「蘋果分級員」：照大小和顏色，把 10 顆蘋果分好

- 分法用兩個條件:大小(大、中、小)和顏色(整顆紅、只紅一半)。「富士」一顆大約三百克,可以當「中」的樣子。
- 顏色為什麼不一樣:被葉子遮住、沒曬到太陽的地方不會變紅,所以會有黃綠色的斑塊。
- 小提醒可以寫:顏色不均勻不代表不好吃,沒有套袋子、沒有摘葉子的蘋果通常更甜。
- 有些品種成熟了本來就是黃綠色(例如王林),這次的十顆都用紅色品種,才不會分錯。
- 沒有懲罰:分錯了,蘋果自己跳回來,再看一次大小和顏色。

來源：

- 🟡 青森蘋果產量約占日本六成（介紹）：[維基百科 リンゴ](https://ja.wikipedia.org/wiki/%E3%83%AA%E3%83%B3%E3%82%B4)
- 🟢 白神山地:東亞最大的原生山毛櫸林,有黑啄木鳥、亞洲黑熊;人很少開發,地形陡（介紹、第 3 題）：[日本環境省 白神山地的價值](https://tohoku.env.go.jp/nature/shirakami-sanchi/introduction/value.html)、[日本環境省 普遍價值](https://www.env.go.jp/nature/isan/worldheritage/shirakami/uiversal/index.html)、[維基百科 白神山地](https://ja.wikipedia.org/wiki/%E7%99%BD%E7%A5%9E%E5%B1%B1%E5%9C%B0)
- 🟡 山毛櫸林慢慢把水放出來（第 2 題）：[日本環境省 白神山地的水](https://www.env.go.jp/nature/isan/worldheritage/japanese/shirakami/water.html)
- 🟡 摘葉、轉果讓蘋果照光變紅;不摘葉、不套袋的比較甜;蜜是山梨糖醇積在果肉（第 1 題、第 4 題、特殊條件）：[維基百科 リンゴ](https://ja.wikipedia.org/wiki/%E3%83%AA%E3%83%B3%E3%82%B4)、[維基百科 ふじ_(リンゴ)](https://ja.wikipedia.org/wiki/%E3%81%B5%E3%81%98_%28%E3%83%AA%E3%83%B3%E3%82%B4%29)
- 🟡 富士蘋果在藤崎町培育,名字和藤崎、富士山有關;一顆約三百克（第 5 題、特殊條件）：[維基百科 ふじ_(リンゴ)](https://ja.wikipedia.org/wiki/%E3%81%B5%E3%81%98_%28%E3%83%AA%E3%83%B3%E3%82%B4%29)
- 🟡 睡魔祭人偶由竹架、蠟燭改成鐵絲、電燈（第 6 題）：[維基百科 青森ねぶた祭](https://ja.wikipedia.org/wiki/%E9%9D%92%E6%A3%AE%E3%81%AD%E3%81%B6%E3%81%9F%E7%A5%AD)
- 🟢 顏色受日照影響,品種的顏色和大小不同（特殊條件）：[日本農林水產省東北農政局 蘋果](https://www.maff.go.jp/tohoku/monosiritai/syokutaku/ringo.html)、[維基百科 リンゴ](https://ja.wikipedia.org/wiki/%E3%83%AA%E3%83%B3%E3%82%B4)

### 仙台七夕與青葉城（`sendai`）

特殊條件「七夕紙飾師」：做一串七夕的紙裝飾，選一個願望掛上去

- 一串的組成:最上面是用紙花做的圓球(くす玉),下面垂著長長的紙條(吹流し)。正式是五串掛在同一根竹竿上。
- 七種紙飾和心願:短冊(詩籤)=讀書寫字進步;紙衣=擋掉病痛、針線進步;紙鶴=健康長壽;錢包(巾着)=存錢、生意興隆;漁網(投網)=魚和農作物豐收;小紙簍(屑籠)=愛乾淨、不浪費;長紙條(吹流し)=織女的線,手藝進步。
- 材料是和紙,掛在竹子上,不用塑膠。
- 願望寫在細長的紙條(短冊)上,最後掛上去。

來源：

- 🟢 八月六日到八日;竹子上掛巨大手工紙飾;願望寫在紙條上（介紹、第 1 題、特殊條件）：[日本觀光廳 仙台七夕祭](https://www.mlit.go.jp/tagengo-db/en/R3-00002.html)、[日本觀光局 仙台七夕祭](https://www.japan.travel/tw/spot/423/)、[維基百科 仙台七夕](https://ja.wikipedia.org/wiki/%E4%BB%99%E5%8F%B0%E4%B8%83%E5%A4%95)
- 🟢 七種紙飾和各自的心願（介紹、第 2 題、第 3 題、特殊條件）：[東北福祉大學 仙台七夕](https://www.tfu.ac.jp/tushin/with/200406/10/01.html)、[東北學院大學 收藏品](https://www.tohoku-gakuin.ac.jp/facilities/museum/research01.html)、[維基百科 仙台七夕](https://ja.wikipedia.org/wiki/%E4%BB%99%E5%8F%B0%E4%B8%83%E5%A4%95)
- 🟡 仙台城在懸崖上,沒有天守（第 4 題、第 5 題）：[維基百科 仙台城](https://ja.wikipedia.org/wiki/%E4%BB%99%E5%8F%B0%E5%9F%8E)
- 🟡 毛豆泥用還沒成熟的大豆做成,夏天收成（第 6 題）：[維基百科 ずんだ](https://ja.wikipedia.org/wiki/%E3%81%9A%E3%82%93%E3%81%A0)

### 藏王樹冰與狐狸村（`zao`）

特殊條件「雪怪成形記」：照順序，看樹怎麼變成一隻隻雪怪

- 排的順序:一、冬天的冷風從日本海帶來水氣,變成雪雲;二、雲裡還沒結冰的冰冷小水滴,撞到針葉樹馬上結冰;三、樹枝上長出像蝦子尾巴的冰,朝著風吹來的方向;四、雪黏進冰的空隙,一層一層變厚;五、整棵樹被包起來,一、二月變成雪怪;六、三月天氣變暖,雪怪變瘦、倒下。
- 樹是一年四季都有葉子的針葉樹(高山冷杉,日文オオシラビソ),不要畫成掉光葉子的樹。
- 雪怪胖的那一面朝著風吹來的方向。
- 最好看的時間大約是二月前後。

來源：

- 🟢 小水滴撞樹結冰,再和雪黏在一起變成雪怪;樹是高山冷杉（介紹、第 1 題、第 2 題、第 3 題、特殊條件）：[山形大學 樹冰的研究](https://www.yamagata-u.ac.jp/jp/information/press/20251204/4/)、[維基百科 樹氷](https://ja.wikipedia.org/wiki/%E6%A8%B9%E6%B0%B7)、[維基百科 アイスモンスター](https://ja.wikipedia.org/wiki/%E3%82%A2%E3%82%A4%E3%82%B9%E3%83%A2%E3%83%B3%E3%82%B9%E3%82%BF%E3%83%BC)、[日本觀光局 藏王樹冰](https://www.japan.travel/tw/spot/661/)
- 🟡 雪怪的範圍變小,和天氣變暖有關;三月下旬變瘦倒下（第 4 題、特殊條件）：[維基百科 アイスモンスター](https://ja.wikipedia.org/wiki/%E3%82%A2%E3%82%A4%E3%82%B9%E3%83%A2%E3%83%B3%E3%82%B9%E3%82%BF%E3%83%BC)
- 🟢 御釜是火山口湖,名字像煮飯的鍋子（第 5 題）：[日本觀光局 藏王周邊](https://www.japan.travel/tw/destinations/tohoku/miyagi/zao-area/)、[維基百科 御釜_(蔵王連峰)](https://ja.wikipedia.org/wiki/%E5%BE%A1%E9%87%9C_%28%E8%94%B5%E7%8E%8B%E9%80%A3%E5%B3%B0%29)
- 🟡 狐狸冬天換厚毛,會挖洞、會咬（第 6 題）：[維基百科 宮城蔵王キツネ村](https://ja.wikipedia.org/wiki/%E5%AE%AE%E5%9F%8E%E8%94%B5%E7%8E%8B%E3%82%AD%E3%83%84%E3%83%8D%E6%9D%91)

### 秋田犬的故鄉（`akita`）

特殊條件「秋田犬知心人」：看耳朵和尾巴，猜對秋田犬的 3 種心情

- 秋田犬平常的樣子:耳朵直立、尾巴捲在背上。三種心情都要和平常的樣子比。
- 開心:尾巴高高地、大大地搖,耳朵和平常一樣,身體放鬆,會跳來跳去。
- 害怕:尾巴垂下來夾在後腿中間,耳朵往後倒,想躲開。
- 警戒:身體僵硬,眼睛盯著一個方向,耳朵往前立,尾巴舉高、小小地快速搖。
- 小提醒:害怕和警戒的狗不要靠近,也不要伸手;想摸狗,要先問主人。

來源：

- 🟢 八公在大館出生,是秋田犬,到澀谷車站等了約十年;約五十天大時送到東京（介紹、第 3 題）：[大館市 秋田犬](https://www.city.odate.lg.jp/city/kankou/highlight/animal/p4808)、[維基百科 忠犬ハチ公](https://ja.wikipedia.org/wiki/%E5%BF%A0%E7%8A%AC%E3%83%8F%E3%83%81%E5%85%AC)、[日本觀光局 大館](https://www.japan.travel/en/spot/2136/)
- 🟡 日本犬裡唯一的大型犬;立耳捲尾;混種後保護（介紹、第 1 題、第 2 題）：[維基百科 秋田犬](https://ja.wikipedia.org/wiki/%E7%A7%8B%E7%94%B0%E7%8A%AC)
- 🟢 日本第一種列為天然紀念物的狗（第 2 題）：[日本觀光局 大館](https://www.japan.travel/en/spot/2136/)、[維基百科 秋田犬](https://ja.wikipedia.org/wiki/%E7%A7%8B%E7%94%B0%E7%8A%AC)
- 🟢 從尾巴、耳朵、身體看狗的心情（第 4 題、特殊條件）：[中央動物專門學校 尾巴和心情](https://www.chuo-a.ac.jp/anilab/learn/1415/)、[東大阪市 狗用身體說的話](https://www.city.higashiosaka.lg.jp/0000002273.html)
- 🟡 切蒲英的名字和吃法（第 5 題）：[維基百科 きりたんぽ](https://ja.wikipedia.org/wiki/%E3%81%8D%E3%82%8A%E3%81%9F%E3%82%93%E3%81%BD)
- 🟡 生剝鬼的意思（第 6 題）：[維基百科 なまはげ](https://ja.wikipedia.org/wiki/%E3%81%AA%E3%81%BE%E3%81%AF%E3%81%92)

### 日光東照宮（`nikko`）

特殊條件「三猿記憶王」：看牆上三隻猴子的樣子，照「不看、不說、不聽」的順序跟著做對（查證後改過：牆上的雕刻從左到右是摀耳朵、摀嘴巴、遮眼睛,日本觀光局也寫成「不看、不說、不聽」;原來的條件寫「不看、不聽、不說」,和雕刻的排列不同。）

- 畫面上的位置(面對牆壁):左邊摀耳朵,中間摀嘴巴,右邊遮眼睛。日本人從右邊往左邊看,所以順序從右邊那隻開始。
- 順序和動作:一、不看=兩手遮眼睛;二、不說=兩手摀嘴巴;三、不聽=兩手摀耳朵。
- 位置:在神馬住的馬廄(神廄舍)的牆上,是八面猴子雕刻裡的一面。馬廄是沒有塗色的木頭,猴子有上色。
- 意思:小時候還不懂事,先不要看壞事、說壞話、聽壞話。
- 平常說的話是「不看、不聽、不說」,次序和雕刻不同,可以當作小知識告訴孩子。
- 真的雕刻只能看,不能摸。

來源：

- 🟢 三隻猴子從左到右:摀耳朵、摀嘴巴、遮眼睛（特殊條件）：[昭和館 三猿照片](https://search.showakan.go.jp/search/photo/detail.php?id=90115303)、[日本觀光局 日光東照宮](https://www.japan.travel/tw/spot/1482/)
- 🟢 陽明門五百零八個雕刻;三猿的順序和意思;想像的大象（介紹、第 4 題、特殊條件）：[日本觀光局 日光東照宮](https://www.japan.travel/tw/spot/1482/)、[維基百科 日光東照宮](https://ja.wikipedia.org/wiki/%E6%97%A5%E5%85%89%E6%9D%B1%E7%85%A7%E5%AE%AE)、[維基百科 三猿](https://ja.wikipedia.org/wiki/%E4%B8%89%E7%8C%BF)
- 🟢 猴子保護馬;馬廄是沒有塗色的木頭（第 1 題、特殊條件）：[日本國會圖書館參考資料 神廄舍](https://crd.ndl.go.jp/reference/entry/index.php?page=ref_view&id=1000189797)、[維基百科 日光東照宮](https://ja.wikipedia.org/wiki/%E6%97%A5%E5%85%89%E6%9D%B1%E7%85%A7%E5%AE%AE)
- 🟢 八面雕刻說的是一生（第 2 題）：[日本觀光局 日光東照宮](https://www.japan.travel/tw/spot/1482/)、[維基百科 日光東照宮](https://ja.wikipedia.org/wiki/%E6%97%A5%E5%85%89%E6%9D%B1%E7%85%A7%E5%AE%AE)
- 🟡 十二根柱子有一根花紋顛倒,故意不做到完美（第 3 題）：[維基百科 日光東照宮](https://ja.wikipedia.org/wiki/%E6%97%A5%E5%85%89%E6%9D%B1%E7%85%A7%E5%AE%AE)
- 🟡 日光豆皮從中間撈起,兩層（第 5 題）：[維基百科 湯葉](https://ja.wikipedia.org/wiki/%E6%B9%AF%E8%91%89)
- 🟡 松平正綱種杉樹,送給東照宮（第 6 題）：[維基百科 日光杉並木](https://ja.wikipedia.org/wiki/%E6%97%A5%E5%85%89%E6%9D%89%E4%B8%A6%E6%9C%A8)

### 淺草雷門（`asakusa`）

特殊條件「大燈籠師傅」：做一個自己的大紅燈籠，掛起來

- 做燈籠的步驟:一、用細竹條做一圈一圈的骨架;二、在外面貼上和紙;三、塗上紅色,寫上大字;四、上下裝好圓框;五、掛起來。
- 雷門燈籠的樣子:紅底黑字、上下有金屬圓框,底部有一條木頭刻的龍;正面寫「雷門」,背面寫「風雷神門」。
- 大小:高三點九公尺、直徑三點三公尺、重約七百公斤,和紙約三百張。
- 自己做的燈籠可以選顏色、寫一個字或畫圖案,不要寫成商店或公司的名字。

來源：

- 🟢 大燈籠的大小、風神雷神、底部的龍（介紹、特殊條件）：[台東區 雷門](https://t-navi.city.taito.lg.jp/spot/1003)、[日本觀光廳 雷門](https://www.mlit.go.jp/tagengo-db/en/R1-01373.html)、[維基百科 雷門](https://ja.wikipedia.org/wiki/%E9%9B%B7%E9%96%80)
- 🟡 竹骨架、三百張和紙;背面的字;摺起來;不能走高速公路（介紹、第 1 題、第 2 題、第 3 題、特殊條件）：[維基百科 雷門](https://ja.wikipedia.org/wiki/%E9%9B%B7%E9%96%80)
- 🟡 燈籠可以摺的構造（第 2 題、特殊條件）：[維基百科 提灯](https://ja.wikipedia.org/wiki/%E6%8F%90%E7%81%AF)
- 🟢 正式名稱是風雷神門（第 1 題）：[台東區 雷門](https://t-navi.city.taito.lg.jp/spot/1003)、[維基百科 雷門](https://ja.wikipedia.org/wiki/%E9%9B%B7%E9%96%80)
- 🟡 兩個漁夫撈到觀音像（第 4 題）：[維基百科 浅草寺](https://ja.wikipedia.org/wiki/%E6%B5%85%E8%8D%89%E5%AF%BA)
- 🟡 打掃換來開店的權利（第 5 題）：[維基百科 仲見世通り](https://ja.wikipedia.org/wiki/%E4%BB%B2%E8%A6%8B%E4%B8%96%E9%80%9A%E3%82%8A)
- 🟡 人形燒在淺草叫名所燒（第 6 題）：[維基百科 人形焼](https://ja.wikipedia.org/wiki/%E4%BA%BA%E5%BD%A2%E7%84%BC)

### 築地市場（`tsukiji`）

特殊條件「早市小師傅」：認出 4 種魚，配成對的壽司

- 四種魚和切開的樣子:一、鮪魚=深紅色;二、鮭魚=橘紅色,有白色條紋;三、比目魚=白色,有一點透明;四、鯖魚=背上的皮銀藍發亮。
- 鮪魚屬於「紅肉」,比目魚屬於「白肉」,鯖魚屬於「亮皮魚」(光物),常常先用醋醃過。
- 整條魚的樣子:鮪魚身體像砲彈;鮭魚身上有小黑點;比目魚扁扁的,兩隻眼睛在同一邊;鯖魚背上有波浪花紋。
- 鮭魚的橘紅色來自牠吃的食物(蝦、蟹等的紅色素)。鮭魚壽司是比較新的吃法,不是江戶時代就有,不要寫成傳統。
- 地點寫「築地場外市場」;批發的大市場已經搬到豐洲。

來源：

- 🟢 批發市場二〇一八年搬到豐洲,場外市場留下;小巷裡賣海鮮、乾貨、菜刀、玉子燒（介紹、特殊條件）：[日本觀光局 築地場外市場](https://www.japan.travel/tw/spot/1707/)、[日本觀光局 豐洲和築地場外](https://www.japan.travel/tw/tw/japan-magazine/1904_tsukijitoyosu/)、[維基百科 築地市場](https://ja.wikipedia.org/wiki/%E7%AF%89%E5%9C%B0%E5%B8%82%E5%A0%B4)
- 🟡 築地是填出來的土地（第 1 題）：[維基百科 築地](https://ja.wikipedia.org/wiki/%E7%AF%89%E5%9C%B0)
- 🟢 日本橋魚市場在大地震後搬到築地;彎形建築配合鐵路（第 2 題、第 3 題）：[多摩美術大學 築地市場](https://www.tamabi.ac.jp/kankyou/kishimoto/tokyo/54tsukiji/54tsukiji.htm)、[東京都立圖書館 市場的歷史](https://www.library.metro.tokyo.lg.jp/readings/closeup_tokyo/20181004/)、[維基百科 築地市場](https://ja.wikipedia.org/wiki/%E7%AF%89%E5%9C%B0%E5%B8%82%E5%A0%B4)
- 🟡 握壽司以前在路邊攤站著吃（第 4 題）：[維基百科 江戸前寿司](https://ja.wikipedia.org/wiki/%E6%B1%9F%E6%88%B8%E5%89%8D%E5%AF%BF%E5%8F%B8)
- 🟡 軍艦卷的由來（第 5 題）：[維基百科 軍艦巻き](https://ja.wikipedia.org/wiki/%E8%BB%8D%E8%89%A6%E5%B7%BB%E3%81%8D)
- 🟡 鮪魚一直游泳,肌肉有存氧氣的紅色素;紅肉、白肉、亮皮魚;鮭魚的顏色來自食物。整條魚的樣子是一般常識,開工畫圖前要對照片（第 6 題、特殊條件）：[維基百科 白身魚](https://ja.wikipedia.org/wiki/%E7%99%BD%E8%BA%AB%E9%AD%9A)、[維基百科 マグロ](https://ja.wikipedia.org/wiki/%E3%83%9E%E3%82%B0%E3%83%AD)、[維基百科 寿司](https://ja.wikipedia.org/wiki/%E5%AF%BF%E5%8F%B8)、[維基百科 サケ類](https://ja.wikipedia.org/wiki/%E3%82%B5%E3%82%B1%E9%A1%9E)、[維基百科 江戸前寿司](https://ja.wikipedia.org/wiki/%E6%B1%9F%E6%88%B8%E5%89%8D%E5%AF%BF%E5%8F%B8)

### 鎌倉大佛（`kamakura`）

特殊條件「繡球花小徑」：走過開滿繡球花的小路，走到大佛前面

- 繡球花的花期是六月到七月,顏色有藍、紫、粉紅、白。遊戲每天都能走,可以說「畫面是初夏的樣子」。
- 真實的地點:大佛在高德院;繡球花有名的是同樣在長谷的長谷寺(山坡上的「繡球花路」,上面看得到海)和北鎌倉的明月院(大多是淡藍色)。高德院不是以繡球花出名,所以小路要畫成「走去大佛的路上」,不要畫在大佛院子裡。
- 路上可以經過:石階、山坡上的繡球花、看得到海的地方、寺廟的門,最後是露天的大佛。
- 繡球花有毒,只看,不摘、不放進嘴裡。
- 大佛的樣子:青銅、坐著、兩手放在腿上,沒有屋頂。

來源：

- 🟢 大殿多次被大風吹倒,一三六九年以後沒有重建;分段鑄造時在旁邊堆土（介紹、第 1 題）：[文化遺產線上 鎌倉大佛殿遺址](https://online.bunka.go.jp/heritages/detail/163068)、[維基百科 鎌倉大仏](https://ja.wikipedia.org/wiki/%E9%8E%8C%E5%80%89%E5%A4%A7%E4%BB%8F)、[維基百科 高徳院](https://ja.wikipedia.org/wiki/%E9%AB%98%E5%BE%B3%E9%99%A2)
- 🟢 青銅、連台座約十三公尺、一百二十一噸、裡面是空的、金箔痕跡（介紹、第 2 題、第 3 題、特殊條件）：[放送大學 鎌倉大佛老照片](https://lib.ouj.ac.jp/gallery/koshashin/kamakuradaibutsu.html)、[維基百科 鎌倉大仏](https://ja.wikipedia.org/wiki/%E9%8E%8C%E5%80%89%E5%A4%A7%E4%BB%8F)
- 🟡 三面是山、一面是海,切通（第 4 題）：[維基百科 鎌倉](https://ja.wikipedia.org/wiki/%E9%8E%8C%E5%80%89)、[維基百科 切通し](https://ja.wikipedia.org/wiki/%E5%88%87%E9%80%9A%E3%81%97)
- 🟡 繡球花的顏色和泥土酸鹼;花期;有毒（第 5 題、特殊條件）：[維基百科 アジサイ](https://ja.wikipedia.org/wiki/%E3%82%A2%E3%82%B8%E3%82%B5%E3%82%A4)
- 🟡 明月院用繡球花代替木樁;長谷寺的繡球花路（第 6 題、特殊條件）：[維基百科 明月院](https://ja.wikipedia.org/wiki/%E6%98%8E%E6%9C%88%E9%99%A2)、[維基百科 長谷寺_(鎌倉市)](https://ja.wikipedia.org/wiki/%E9%95%B7%E8%B0%B7%E5%AF%BA_%28%E9%8E%8C%E5%80%89%E5%B8%82%29)

### 富士山（`fuji`）

特殊條件「倒過來的富士山」：在湖面上，找到倒過來的富士山

- 逆富士:晴天、沒有風、湖面平靜才看得到。
- 日本舊的千圓鈔票背面,畫的是本栖湖的逆富士。
- 玩法可以先吹風(看不清楚),等風停了再找。

來源：

- 🟢 日本最高峰三千七百七十六公尺、成層火山、一七〇七年最後噴發（介紹、第 1 題、第 2 題）：[日本內閣府 富士山](https://www.bousai.go.jp/kohou/kouhoubousai/h24/70/volcano.html)、[維基百科 富士山](https://ja.wikipedia.org/wiki/%E5%AF%8C%E5%A3%AB%E5%B1%B1)
- 🟢 火山灰飄到江戶,白天點蠟燭;寶永火口直徑約一公里（介紹、第 2 題、第 6 題）：[靜岡大學 寶永火口](https://www.cnh.shizuoka.ac.jp/research/barchive/mtfuji/012-2/)、[日本內閣府 富士山](https://www.bousai.go.jp/kohou/kouhoubousai/h24/70/volcano.html)
- 🟢 沒有風的晴天看得到逆富士;本栖湖（第 3 題、特殊條件）：[日本環境省 逆富士](https://kanto.env.go.jp/blog/2017/08/post-406.html)、[維基百科 逆さ富士](https://ja.wikipedia.org/wiki/%E9%80%86%E3%81%95%E5%AF%8C%E5%A3%AB)
- 🟢 富士五湖是火山活動形成（第 4 題）：[文化遺產線上 富士五湖](https://online.bunka.go.jp/heritages/detail/196258)、[維基百科 富士五湖](https://ja.wikipedia.org/wiki/%E5%AF%8C%E5%A3%AB%E4%BA%94%E6%B9%96)
- 🟡 二〇一三年世界文化遺產,信仰和藝術（第 5 題）：[維基百科 富士山](https://ja.wikipedia.org/wiki/%E5%AF%8C%E5%A3%AB%E5%B1%B1)、[維基百科 富士五湖](https://ja.wikipedia.org/wiki/%E5%AF%8C%E5%A3%AB%E4%BA%94%E6%B9%96)

### 箱根溫泉與大涌谷（`hakone`）

特殊條件「黑玉子實驗家」：把蛋放進溫泉池，等殼變成黑色

- 真的做法:先把生蛋放進溫泉池裡煮,再放進蒸籠用熱氣蒸。只有蛋殼變黑,裡面和一般的水煮蛋一樣。
- 變色順序可以畫成:白色→灰色→黑色。
- 蛋殼變黑的原因:以前說是鐵和硫,二〇二三年發表的研究說主要是像蛋白質的有機物變色。說明可以寫「溫泉和蛋殼發生變化,就變黑了」,不要只寫鐵和硫。
- 當地有「吃一個多活七年」的說法,要寫成「有人說」。
- 溫泉池非常燙,只有工作人員可以煮蛋;畫面要有欄杆,用長桿子把籃子放下去。

來源：

- 🟢 岩漿加熱,熱氣一直冒出;黑蛋的顏色幾天就褪;約三千年前山崩堵住早川（介紹、第 1 題、第 2 題）：[日本觀光廳 大涌谷](https://www.mlit.go.jp/tagengo-db/en/R1-01102.html)、[日本國立公園 大涌谷步道](https://www.japan.travel/national-parks/zh-hans/parks/fuji-hakone-izu/see-and-do/owakudani-trail/)、[維基百科 大涌谷](https://ja.wikipedia.org/wiki/%E5%A4%A7%E6%B6%8C%E8%B0%B7)、[維基百科 芦ノ湖](https://ja.wikipedia.org/wiki/%E8%8A%A6%E3%83%8E%E6%B9%96)
- 🟢 黑蛋變黑的研究（第 1 題、特殊條件）：[分析化學期刊 黑蛋的研究](https://www.jstage.jst.go.jp/article/bunsekikagaku/72/7.8/72_249/_article/-char/ja)、[維基百科 大涌谷](https://ja.wikipedia.org/wiki/%E5%A4%A7%E6%B6%8C%E8%B0%B7)
- 🟡 登山電車換三次方向,參考瑞士鐵路（第 3 題）：[維基百科 小田急箱根鉄道線](https://ja.wikipedia.org/wiki/%E5%B0%8F%E7%94%B0%E6%80%A5%E7%AE%B1%E6%A0%B9%E9%89%84%E9%81%93%E7%B7%9A)
- 🟡 寄木細工用木頭本來的顏色（第 4 題）：[維基百科 箱根寄木細工](https://ja.wikipedia.org/wiki/%E7%AE%B1%E6%A0%B9%E5%AF%84%E6%9C%A8%E7%B4%B0%E5%B7%A5)
- 🟡 關所檢查旅人,注意離開江戶的女性（第 5 題）：[維基百科 箱根関](https://ja.wikipedia.org/wiki/%E7%AE%B1%E6%A0%B9%E9%96%A2)
- 🟡 火山活動變強時限制進入,有氣體廣播;煮蛋的池子和蒸鍋（第 6 題、特殊條件）：[維基百科 大涌谷](https://ja.wikipedia.org/wiki/%E5%A4%A7%E6%B6%8C%E8%B0%B7)

### 地獄谷野猿公苑（`jigokudani`）

特殊條件「雪猴觀察員」：不靠近、不餵，數出溫泉裡有幾隻猴子

- 一次畫五到九隻,有的只露出頭,有的坐在池邊。要數的是「在水裡的」,池邊和雪地上的不算,答案才清楚。
- 泡溫泉的大多是母猴和小猴子,公猴很少下水;可以讓一隻大公猴坐在旁邊的石頭上。
- 樣子:灰褐色的長毛、紅紅的臉和屁股、尾巴很短(大約十公分)。小猴子的臉比較淡。
- 池子大約四公尺乘十公尺,水溫約四十二度,旁邊有雪和石頭。
- 猴子只看:站遠一點,不餵、不摸、不追、不拿食物出來,也不要一直盯著牠的眼睛。

來源：

- 🟢 猴子在冬天泡溫泉取暖;從小猴子開始,傳給下一代;猴子是野生的（介紹、第 1 題）：[京都大學 泡溫泉的研究](https://www.kyoto-u.ac.jp/ja/research-news/2018-04-04)、[日本觀光廳 野猿公苑](https://www.mlit.go.jp/tagengo-db/en/R1-02200.html)、[維基百科 地獄谷野猿公苑](https://ja.wikipedia.org/wiki/%E5%9C%B0%E7%8D%84%E8%B0%B7%E9%87%8E%E7%8C%BF%E5%85%AC%E8%8B%91)
- 🟢 地獄谷名字的由來（第 2 題）：[日本觀光廳 地獄谷噴泉](https://www.mlit.go.jp/tagengo-db/en/R1-02199.html)、[長野縣 信州生物](https://www.shinshu-ikimono.pref.nagano.lg.jp/letsgo/museum/museum-459/)
- 🟢 為了減少猴子和農田的衝突（第 3 題）：[日本觀光廳 野猿公苑](https://www.mlit.go.jp/tagengo-db/R1-02200.html)、[維基百科 地獄谷野猿公苑](https://ja.wikipedia.org/wiki/%E5%9C%B0%E7%8D%84%E8%B0%B7%E9%87%8E%E7%8C%BF%E5%85%AC%E8%8B%91)
- 🟡 毛又密又油,不容易著涼（第 4 題）：[中央動物專門學校 猴子泡溫泉](https://www.chuo-a.ac.jp/anilab/learn/640/)
- 🟢 世界上住得最北的猴子;寒冷地方的毛又長又密（第 5 題）：[日本觀光廳 野猿公苑](https://www.mlit.go.jp/tagengo-db/en/R1-02200.html)、[維基百科 ニホンザル](https://ja.wikipedia.org/wiki/%E3%83%8B%E3%83%9B%E3%83%B3%E3%82%B6%E3%83%AB)
- 🟡 臉和屁股沒有毛,紅色;尾巴短;下水的多半是母猴和小猴（第 6 題、特殊條件）：[維基百科 ニホンザル](https://ja.wikipedia.org/wiki/%E3%83%8B%E3%83%9B%E3%83%B3%E3%82%B6%E3%83%AB)、[維基百科 地獄谷野猿公苑](https://ja.wikipedia.org/wiki/%E5%9C%B0%E7%8D%84%E8%B0%B7%E9%87%8E%E7%8C%BF%E5%85%AC%E8%8B%91)

### 金澤兼六園（`kanazawa`）

特殊條件「雪吊師傅」：幫松樹綁好繩子，讓大雪壓不斷樹枝

- 拼的順序:一、在樹幹旁邊立一根比樹還高的柱子;二、把很多條繩子綁在柱子頂端;三、繩子往四面八方拉開,像傘的骨架;四、每一條繩子綁住一根樹枝。
- 為什麼要高柱子:繩子從上面往上拉,樹枝才撐得住雪的重量。
- 每年十一月開始綁,下雪的季節過了,三月拆掉。
- 完成以後可以讓雪落下來:綁好的樹枝撐得住,沒綁到的會彎下去(只是彎,不斷掉),再補綁就好。
- 繩子是稻草做的顏色(土黃色),整體像一個圓錐。

來源：

- 🟢 雪吊:用繩子吊住樹枝,避免被雪壓斷;由蘋果樹的做法而來（介紹、第 1 題、特殊條件）：[金澤市 雪吊](https://www4.city.kanazawa.lg.jp/soshikikarasagasu/bunkazaihogoka/gyomuannai/3/1/4/7/27914.html)、[日本觀光廳 兼六園](https://www.mlit.go.jp/tagengo-db/R1-01411.html)、[維基百科 雪吊り](https://ja.wikipedia.org/wiki/%E9%9B%AA%E5%90%8A%E3%82%8A)
- 🟢 噴水池只用兩個池子的高低差（第 2 題）：[石川縣 兼六園](https://www.pref.ishikawa.lg.jp/kensei/koho/internet/shisetsu/word/kenrokuen.html)、[維基百科 兼六園](https://ja.wikipedia.org/wiki/%E5%85%BC%E5%85%AD%E5%9C%92)
- 🟢 燈籠像琴柱,兩腳長度不同（第 3 題）：[日本國會圖書館參考資料 徽軫燈籠](https://crd.ndl.go.jp/reference/entry/index.php?page=ref_view&id=1000112536)、[維基百科 兼六園](https://ja.wikipedia.org/wiki/%E5%85%BC%E5%85%AD%E5%9C%92)
- 🟢 六種美景的名字（第 4 題）：[石川縣 兼六園六勝](https://shiro-niwa.pref.ishikawa.lg.jp/kenrokuen-garden/6place.html)、[維基百科 兼六園](https://ja.wikipedia.org/wiki/%E5%85%BC%E5%85%AD%E5%9C%92)
- 🟡 金澤地名的傳說;金箔產量（第 5 題）：[維基百科 金沢市](https://ja.wikipedia.org/wiki/%E9%87%91%E6%B2%A2%E5%B8%82)、[維基百科 金沢箔](https://ja.wikipedia.org/wiki/%E9%87%91%E6%B2%A2%E7%AE%94)
- 🟡 螢火魷用光藏住影子;春天大群靠近富山灣（第 6 題）：[維基百科 ホタルイカ](https://ja.wikipedia.org/wiki/%E3%83%9B%E3%82%BF%E3%83%AB%E3%82%A4%E3%82%AB)

### 名古屋城（`nagoya`）

特殊條件「金鯱修復師」：把屋頂上的一對金鯱拼回去

- 鯱的樣子:頭像老虎(也有人說像龍),身體是魚,全身有鱗片,背上有一排尖刺,尾巴向上翹。
- 一共 2 隻,放在大天守最高的屋脊兩端。拼的時候每一隻可以分成:頭、胸鰭、身體鱗片、背上的尖刺、尾巴。
- 以前的做法:木頭做芯,外面包金板;現在的一對是 1959 年重建天守時新做的。最早的一對高約 2.74 公尺。
- 古人放牠是為了防火,拼好以後可以演「噴水」。不要說成鯊魚或虎鯨。

來源：

- 🟢 鯱是虎頭(或龍頭)魚身的想像動物,放在屋頂防火;名古屋城大天守有一對金鯱（介紹、特殊條件）：[日本觀光局 名古屋城](https://www.japan.travel/en/spot/1241/)、[維基百科 鯱](https://ja.wikipedia.org/wiki/%E9%AF%B1)、[日本國立國會圖書館 Nagoya Castle](https://www.ndl.go.jp/en/landmarks/sights/nagoyajo)
- 🟡 金鯱是木芯包金板;藩裡缺錢時三次重鑄、降低含金量;最早高約 2.74 公尺;1959 年新做（第 1 題、特殊條件）：[維基百科 金鯱](https://ja.wikipedia.org/wiki/%E9%87%91%E9%AF%B1)、[維基百科 名古屋城](https://ja.wikipedia.org/wiki/%E5%90%8D%E5%8F%A4%E5%B1%8B%E5%9F%8E)、[維基百科 Nagoya_Castle](https://en.wikipedia.org/wiki/Nagoya_Castle)
- 🟡 大名分工築石牆,在石頭上打刻印（第 2 題）：[維基百科 名古屋城](https://ja.wikipedia.org/wiki/%E5%90%8D%E5%8F%A4%E5%B1%8B%E5%9F%8E)
- 🟡 清須容易淹水,1609 年決定搬到名古屋;西、北邊靠低濕地防守（第 3 題）：[維基百科 名古屋城](https://ja.wikipedia.org/wiki/%E5%90%8D%E5%8F%A4%E5%B1%8B%E5%9F%8E)、[維基百科 名古屋城](https://zh.wikipedia.org/zh-tw/%E5%90%8D%E5%8F%A4%E5%B1%8B%E5%9F%8E)
- 🟢 本丸御殿 2018 年復原完成,障壁畫照留存的襖繪和燒毀前的玻璃底片重畫（第 4 題）：[東京文化財研究所 名古屋城本丸御殿の復元](https://www.tobunken.go.jp/materials/nenshi/995471.html)、[維基百科 名古屋城](https://ja.wikipedia.org/wiki/%E5%90%8D%E5%8F%A4%E5%B1%8B%E5%9F%8E)
- 🟡 味噌豬排用八丁味噌等豆味噌;豆味噌用大豆麴（第 5 題）：[維基百科 味噌カツ](https://ja.wikipedia.org/wiki/%E5%91%B3%E5%99%8C%E3%82%AB%E3%83%84)、[維基百科 味噌](https://ja.wikipedia.org/wiki/%E5%91%B3%E5%99%8C)
- 🟢 石牆的岩石種類很多,來自各地,反映全國大名一起蓋城（第 6 題）：[地質學雜誌 名古屋城石垣的岩石種](https://www.jstage.jst.go.jp/article/geosoc/126/7/126_2020.0018/_article/-char/ja/)、[維基百科 名古屋城](https://ja.wikipedia.org/wiki/%E5%90%8D%E5%8F%A4%E5%B1%8B%E5%9F%8E)

### 伏見稻荷大社（`fushimi`）

特殊條件「鳥居嚮導」：穿過一座座紅色鳥居，選對岔路走到山上

- 路線(由低到高):樓門(兩邊是狐狸像)→ 本殿 → 千本鳥居 → 奧社奉拜所(有「重輕石」)→ 山路 → 三之峰 → 二之峰 → 一之峰(山頂,233 公尺)。
- 注意:千本鳥居一開始分成並排的兩條,兩條都通到奧社,不能把其中一條做成「走錯」。要做岔路,放在奧社之後的山路。
- 走錯不處罰:走到小神社或看到狐狸像,就提示回到有鳥居的路。
- 全山約 1 萬座鳥居,千本鳥居這一段約 800 座。真的繞山一圈要 2~3 小時。
- 重輕石:先許願再拿起石頭,覺得比想像中輕,傳說願望就會實現(可以當路上的小驚喜)。

來源：

- 🟢 稻荷山參道的鳥居由信眾捐獻,全山約 1 萬座（介紹、第 1 題、特殊條件）：[日本國立國會圖書館 參考諮詢 千本鳥居](https://crd.ndl.go.jp/reference/entry/index.php?page=ref_view&id=1000130073)、[日本觀光局 伏見稻荷大社](https://www.japan.travel/en/spot/1128/)、[維基百科 伏見稲荷大社](https://ja.wikipedia.org/wiki/%E4%BC%8F%E8%A6%8B%E7%A8%B2%E8%8D%B7%E5%A4%A7%E7%A4%BE)
- 🟡 「通る」的諧音是捐鳥居的由來;小型鳥居大約能用 5 年;千本鳥居並排兩條,約 800 座（第 1 題、第 5 題、特殊條件）：[日本國立國會圖書館 參考諮詢 千本鳥居](https://crd.ndl.go.jp/reference/entry/index.php?page=ref_view&id=1000130073)
- 🟢 狐狸是稻荷神的使者,不是神本身（第 2 題）：[日本觀光局 伏見稻荷大社](https://www.japan.travel/en/spot/1128/)、[日本國立國會圖書館 Fushimi Inari](https://www.ndl.go.jp/en/landmarks/column/fushimiinari)、[維基百科 稲荷神](https://ja.wikipedia.org/wiki/%E7%A8%B2%E8%8D%B7%E7%A5%9E)
- 🟢 稻荷神原本是稻米、五穀的神,後來也保佑生意（第 3 題）：[日本觀光局 伏見稻荷大社](https://www.japan.travel/en/spot/1128/)、[維基百科 稲荷神](https://ja.wikipedia.org/wiki/%E7%A8%B2%E8%8D%B7%E7%A5%9E)
- 🟢 稻荷壽司用油豆腐皮;狐狸愛吃的傳說;關東俵形、關西三角形（第 4 題）：[日本觀光局 伏見稻荷大社](https://www.japan.travel/en/spot/1128/)、[維基百科 稲荷寿司](https://ja.wikipedia.org/wiki/%E7%A8%B2%E8%8D%B7%E5%AF%BF%E5%8F%B8)
- 🟢 稻荷山三座山峰被當成神;高 233 公尺,東山三十六峰最南;三峰和重輕石（第 6 題、特殊條件）：[維基百科 伏見稲荷大社](https://ja.wikipedia.org/wiki/%E4%BC%8F%E8%A6%8B%E7%A8%B2%E8%8D%B7%E5%A4%A7%E7%A4%BE)、[日本國立國會圖書館 Fushimi Inari](https://www.ndl.go.jp/en/landmarks/column/fushimiinari)、[日本觀光局 伏見稻荷大社](https://www.japan.travel/en/spot/1128/)

### 嵐山竹林（`arashiyama`）

特殊條件「竹林聽風人」：放慢腳步，聽出竹林裡的 4 種聲音

- 主角的聲音:風吹竹葉的「沙沙」聲(「京的竹林」1996 年入選日本的音風景 100 選)。
- 可以用的 4 種:①風吹竹葉沙沙 ②竹竿互相輕碰叩叩(竹子中間是空的;這個聲音是照竹子構造推想的)③林子裡的鳥叫(嵐山是賞鳥的地方)④自己走在小路上的腳步聲(一般常識)。
- 做法:停下來不動才聽得清楚;聽到後選「這是什麼聲音」。不要讓玩家敲竹子或折竹子,京都市說過竹子被人刻傷的問題很嚴重。
- 小徑約 400 公尺,從野宮神社到大河內山莊,是有人走的窄路,聽的時候站在路邊。

來源：

- 🟢 小徑約 400 公尺,兩側是竹林和竹籬笆;聽得到風和竹葉的聲音（介紹、特殊條件）：[日本森林總合研究所 竹の小径の竹垣](https://www.ffpri.go.jp/snap/2023/11-takegaki.html)、[日本觀光局 嵐山竹林](https://www.japan.travel/en/spot/1141/)、[維基百科 竹林_(京都市)](https://ja.wikipedia.org/wiki/%E7%AB%B9%E6%9E%97_%28%E4%BA%AC%E9%83%BD%E5%B8%82%29)
- 🟡 京的竹林 1996 年入選日本的音風景 100 選（介紹、特殊條件）：[維基百科 日本の音風景100選](https://ja.wikipedia.org/wiki/%E6%97%A5%E6%9C%AC%E3%81%AE%E9%9F%B3%E9%A2%A8%E6%99%AF100%E9%81%B8)、[維基百科 竹林_(京都市)](https://ja.wikipedia.org/wiki/%E7%AB%B9%E6%9E%97_%28%E4%BA%AC%E9%83%BD%E5%B8%82%29)
- 🟢 竹子靠地下莖擴張;孟宗竹幾個月可長到 20 公尺;不整理會變暗變密（第 1 題、第 2 題）：[京都市 OPEN LABO 竹林景觀的保全](https://open-labo.city.kyoto.lg.jp/issue/preservation-of-bamboo-forest-landscape/)、[維基百科 モウソウチク](https://ja.wikipedia.org/wiki/%E3%83%A2%E3%82%A6%E3%82%BD%E3%82%A6%E3%83%81%E3%82%AF)
- 🟡 孟宗竹竹節一圈,真竹兩圈;表面有白粉（第 3 題）：[維基百科 モウソウチク](https://ja.wikipedia.org/wiki/%E3%83%A2%E3%82%A6%E3%82%BD%E3%82%A6%E3%83%81%E3%82%AF)
- 🟡 渡月橋名字和龜山上皇看月亮的傳說（第 4 題）：[維基百科 渡月橋](https://ja.wikipedia.org/wiki/%E6%B8%A1%E6%9C%88%E6%A9%8B)
- 🟡 竹籬笆用木頭當支柱、棕櫚繩固定;竹子接觸泥土容易從內側腐壞（第 5 題）：[日本森林總合研究所 竹の小径の竹垣](https://www.ffpri.go.jp/snap/2023/11-takegaki.html)
- 🟡 上游木材順河運到嵐山,現在有保津川遊船（第 6 題）：[維基百科 嵐山](https://ja.wikipedia.org/wiki/%E5%B5%90%E5%B1%B1)
- 🟡 竹子被故意刻傷;嵐山適合賞鳥;竹稈中空（特殊條件）：[京都市 竹林の散策路](https://www.city.kyoto.lg.jp/tokei/page/0000281566.html)、[日本林野廳 嵐山風景林](https://www.rinya.maff.go.jp/j/kokuyu_rinya/kokumin_mori/katuyo/reku/rekumori/arashiyama.html)、[維基百科 竹](https://ja.wikipedia.org/wiki/%E7%AB%B9)

### 奈良公園（`nara`）

特殊條件「鹿語小博士」：完成招牌玩法「和鹿打招呼」

- 現有招牌玩法「和鹿打招呼」不變。
- 日文維基說「點頭」可能是催人快給鹿仙貝,不是道謝;遊戲裡可以加一句。
- 縣政府提醒:不逗牠、不給鹿仙貝以外的東西、不丟垃圾。

來源：

- 🟢 約一千三百頭野生鹿,沒有主人,天然紀念物（介紹、第 2 題）：[維基百科 奈良の鹿](https://ja.wikipedia.org/wiki/%E5%A5%88%E8%89%AF%E3%81%AE%E9%B9%BF)、[科學技術振興機構 奈良的鹿](https://scienceportal.jst.go.jp/newsflash/20230209_n01/)
- 🟢 神的使者、受保護（介紹、第 1 題）：[科學技術振興機構 奈良的鹿](https://scienceportal.jst.go.jp/newsflash/20230209_n01/)、[維基百科 奈良の鹿](https://ja.wikipedia.org/wiki/%E5%A5%88%E8%89%AF%E3%81%AE%E9%B9%BF)
- 🟢 只能給鹿仙貝,要馬上給,逗牠會生氣（第 3 題、第 4 題、特殊條件）：[奈良縣 奈良公園的鹿](https://www.pref.nara.lg.jp/site/park/1003.html)、[維基百科 奈良の鹿](https://ja.wikipedia.org/wiki/%E5%A5%88%E8%89%AF%E3%81%AE%E9%B9%BF)
- 🟡 大佛高約十四點七公尺,七五二年開眼（第 5 題）：[維基百科 東大寺盧舎那仏像](https://ja.wikipedia.org/wiki/%E6%9D%B1%E5%A4%A7%E5%AF%BA%E7%9B%A7%E8%88%8E%E9%82%A3%E4%BB%8F%E5%83%8F)、[維基百科 東大寺](https://ja.wikipedia.org/wiki/%E6%9D%B1%E5%A4%A7%E5%AF%BA)
- 🟡 秋天的切鹿角;鹿角每年重長（第 6 題）：[維基百科 奈良の鹿](https://ja.wikipedia.org/wiki/%E5%A5%88%E8%89%AF%E3%81%AE%E9%B9%BF)

### 大阪城與道頓堀（`osaka`）

特殊條件「章魚燒職人」：看時間翻面，把章魚燒烤得圓圓的

- 順序:①鐵板熱到約 220 度,抹薄薄的油 ②倒麵糊,蓋過洞的邊緣 ③每洞放 1 塊章魚,再放天婦羅花(天かす)④等 1~2 分鐘,邊緣變白就用尖針把每一格劃開 ⑤先轉 90 度,讓裡面的麵糊流出來 ⑥再整個翻過去,把多出來的邊塞進去 ⑦繼續一直轉,變成漂亮的球 ⑧塗醬,撒青海苔粉和柴魚片。
- 看得懂的訊號:邊緣變白=可以翻;太早翻還是稀的,太晚翻底部顏色變深(遊戲裡只讓顏色不一樣,不算失敗)。
- 每個洞的火力不同,中途把烤得快和烤得慢的交換位置,顏色才會一樣。
- 時間要縮短成幾秒;真的鐵板很燙,加一句「請大人一起做」。

來源：

- 🟢 豐臣的大阪城埋在地下,現在的石牆和護城河是德川幕府 1620~1629 年重蓋,用來展現威勢（介紹、第 2 題）：[大阪市 大坂城跡(天守閣)](https://www.city.osaka.lg.jp/kensetsu/page/0000009663.html)、[維基百科 大坂城](https://ja.wikipedia.org/wiki/%E5%A4%A7%E5%9D%82%E5%9F%8E)
- 🟢 1931 年市民捐款重建天守閣;德川的天守 1665 年被雷打中燒掉（第 1 題）：[大阪市 大坂城跡(天守閣)](https://www.city.osaka.lg.jp/kensetsu/page/0000009663.html)、[維基百科 大坂城](https://ja.wikipedia.org/wiki/%E5%A4%A7%E5%9D%82%E5%9F%8E)
- 🟡 蛸石是城內最大的石頭;石材來自小豆島等瀨戶內海島嶼,也有剩下的殘念石（第 2 題、第 3 題）：[維基百科 大坂城](https://ja.wikipedia.org/wiki/%E5%A4%A7%E5%9D%82%E5%9F%8E)、[大阪觀光大學 大阪城](https://www.tourism.ac.jp/passport/report/1766.html)
- 🟢 道頓堀由商人出資開挖,南岸發展成戲院街;現在大招牌很多（介紹、第 4 題、第 5 題）：[日本觀光廳多語解說 道頓堀](https://www.mlit.go.jp/tagengo-db/R4-00636.html)、[日本國立國會圖書館 Dotonbori](https://www.ndl.go.jp/en/landmarks/sights/dotonbori)、[日本觀光局 道頓堀](https://www.japan.travel/en/spot/2207/)、[維基百科 道頓堀](https://ja.wikipedia.org/wiki/%E9%81%93%E9%A0%93%E5%A0%80)
- 🟡 章魚燒的做法:220 度、1~2 分鐘、先轉 90 度（第 6 題、特殊條件）：[日本農林水產省 たこ焼き 大阪府](https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/39_15_osaka.html)、[維基百科 たこ焼き](https://ja.wikipedia.org/wiki/%E3%81%9F%E3%81%93%E7%84%BC%E3%81%8D)

### 神戶港與北野異人館（`kobe`）

特殊條件「港口信號員」：看懂信號，讓 4 艘船停進對的碼頭

- 4 艘船和碼頭(照神戶港真實的分工):①載滿貨櫃的貨櫃船 → 港島的貨櫃碼頭 ②大型郵輪 → 新港第 4 突堤「神戶港客運碼頭」③載車子和旅客的渡輪 → 六甲島渡輪碼頭 ④港內觀光船 → 中突堤或高濱岸壁(在港塔旁邊)。
- 真的國際信號旗(可以直接用):G 旗(黃藍直條相間)=我需要領港員;H 旗(左白右紅)=領港員在船上;Q 旗(整面黃色)=船上的人都健康,請准許進港;K 旗=我想和你通信;U+W 兩面=祝你一路平安。
- 注意:信號旗不會說「要去哪個碼頭」。可以這樣做:先看旗子選回答(G → 派領港員),再看船的樣子帶到對的碼頭。
- 旗子一組共 40 面:字母 26、數字 10、代表旗 3、回答旗 1。

來源：

- 🟢 神戶港開放後,外國商人和外交官住在六甲山腳的北野,洋房保存到現在（介紹、第 2 題）：[日本觀光局 北野町](https://www.japan.travel/en/spot/1044/)、[維基百科 北野町山本通](https://ja.wikipedia.org/wiki/%E5%8C%97%E9%87%8E%E7%94%BA%E5%B1%B1%E6%9C%AC%E9%80%9A)
- 🟡 六甲山緊接大海,水深變化快,是天然良港;各碼頭名稱（第 1 題、特殊條件）：[維基百科 神戸港](https://ja.wikipedia.org/wiki/%E7%A5%9E%E6%88%B8%E6%B8%AF)
- 🟡 居留地太小又沒完工,所以設雜居地,山坡視野好（第 2 題）：[維基百科 北野町山本通](https://ja.wikipedia.org/wiki/%E5%8C%97%E9%87%8E%E7%94%BA%E5%B1%B1%E6%9C%AC%E9%80%9A)
- 🟢 風見雞之館是德國商人湯瑪斯的家,塔頂有鐵製風見雞（第 3 題）：[日本觀光廳多語解說 Weathercock House](https://www.mlit.go.jp/tagengo-db/en/R6-00440.html)、[維基百科 神戸市風見鶏の館](https://ja.wikipedia.org/wiki/%E7%A5%9E%E6%88%B8%E5%B8%82%E9%A2%A8%E8%A6%8B%E9%B6%8F%E3%81%AE%E9%A4%A8)
- 🟡 風見雞也有驅邪的意思（第 3 題）：[維基百科 風見鶏](https://ja.wikipedia.org/wiki/%E9%A2%A8%E8%A6%8B%E9%B6%8F)
- 🟡 神戶港塔用 32 根直鋼管斜排成雙曲面,像鼓（第 4 題）：[維基百科 神戸ポートタワー](https://ja.wikipedia.org/wiki/%E7%A5%9E%E6%88%B8%E3%83%9D%E3%83%BC%E3%83%88%E3%82%BF%E3%83%AF%E3%83%BC)
- 🟡 港島用山上的土填海,「山走到海裡去」（第 5 題）：[維基百科 ポートアイランド](https://ja.wikipedia.org/wiki/%E3%83%9D%E3%83%BC%E3%83%88%E3%82%A2%E3%82%A4%E3%83%A9%E3%83%B3%E3%83%89)、[維基百科 神戸港](https://ja.wikipedia.org/wiki/%E7%A5%9E%E6%88%B8%E6%B8%AF)
- 🟡 神戶牛是達到標準的但馬牛;原本是農家的役牛（第 6 題）：[維基百科 神戸ビーフ](https://ja.wikipedia.org/wiki/%E7%A5%9E%E6%88%B8%E3%83%93%E3%83%BC%E3%83%95)
- 🟡 G、H、Q 旗的意思;水先人在船上掛紅白兩色的 H 旗;Q 旗是黃旗（特殊條件）：[維基百科 国際信号旗](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%9A%9B%E4%BF%A1%E5%8F%B7%E6%97%97)、[維基百科 水先人](https://ja.wikipedia.org/wiki/%E6%B0%B4%E5%85%88%E4%BA%BA)、[維基百科 International_maritime_signal_flags](https://en.wikipedia.org/wiki/International_maritime_signal_flags)
- 🟢 信號旗共 40 面;K 旗;UW 祝一路平安（特殊條件）：[日本海上保安廳 國際信號旗](https://www.kaiho.mlit.go.jp/05kanku/wakayama/15kii/singo.html)、[北海道運輸局 用國際信號旗送行](https://wwwtb.mlit.go.jp/hokkaido/kushiro/club/topics/uw.html)、[維基百科 国際信号旗](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%9A%9B%E4%BF%A1%E5%8F%B7%E6%97%97)
- 🟡 大型郵輪停新港第 4 突堤;六甲島有渡輪碼頭（特殊條件）：[維基百科 神戸ポートターミナル](https://ja.wikipedia.org/wiki/%E7%A5%9E%E6%88%B8%E3%83%9D%E3%83%BC%E3%83%88%E3%82%BF%E3%83%BC%E3%83%9F%E3%83%8A%E3%83%AB)、[維基百科 六甲アイランド](https://ja.wikipedia.org/wiki/%E5%85%AD%E7%94%B2%E3%82%A2%E3%82%A4%E3%83%A9%E3%83%B3%E3%83%89)

### 熊野古道（`kumano`）

特殊條件「古道旅人」：照著古老的路標，走完一段山路

- 用「中邊路」這一段,從東往西的順序是:滝尻王子(進入神聖山區的入口)→ 不寢王子(約 15 分鐘)→ 高原池 → 大門王子 → 十丈王子 → 大坂本王子 → 牛馬童子像 → 近露王子。
- 路標的樣子:王子的石碑或小神社;牛馬童子像(高約 50 公分,一個小孩同時騎在牛和馬的背上,很好認);江戶時代留下的一里塚;石板路和石階。
- 玩法:每到岔路,找出像路標的東西再往前;走錯只會看到杉樹林,再走回來。
- 真的山路多雨、石頭濕滑,可以加一句「慢慢走,踩穩再走下一步」。不要說「每 500 公尺一根木牌」,這個沒有查到。

來源：

- 🟢 千年以上的參拜路,穿過森林,有石階、青苔和杉樹,通往熊野三山（介紹）：[日本環境省 熊野古道](https://www.env.go.jp/nature/nationalparks/try/all/act167.html)、[熊野市 熊野古道](https://www.city.kumano.lg.jp/vr/kumanokodo/index.php)、[維基百科 熊野古道](https://ja.wikipedia.org/wiki/%E7%86%8A%E9%87%8E%E5%8F%A4%E9%81%93)
- 🟢 因為多雨鋪石板路（第 1 題）：[熊野市 熊野古道](https://www.city.kumano.lg.jp/vr/kumanokodo/index.php)、[維基百科 熊野古道](https://ja.wikipedia.org/wiki/%E7%86%8A%E9%87%8E%E5%8F%A4%E9%81%93)
- 🟢 王子是路旁的神社,旅人在這裡參拜休息,將近一百座（第 2 題、特殊條件）：[維基百科 九十九王子](https://ja.wikipedia.org/wiki/%E4%B9%9D%E5%8D%81%E4%B9%9D%E7%8E%8B%E5%AD%90)、[維基百科 熊野古道](https://ja.wikipedia.org/wiki/%E7%86%8A%E9%87%8E%E5%8F%A4%E9%81%93)、[近畿地方整備局 近露王子](https://www.kkr.mlit.go.jp/kinan/fukeikaidokumano/kumano/area3/08-tikatuyuouji.html)
- 🟡 八咫烏替神武天皇帶路,是熊野的標誌,也是日本足球協會標誌（第 3 題）：[維基百科 八咫烏](https://ja.wikipedia.org/wiki/%E5%85%AB%E5%92%AB%E7%83%8F)
- 🟢 熊野信仰從拜瀑布、河、巨岩開始;那智瀑布 133 公尺,是飛瀧神社的神體（第 4 題）：[日本環境省 熊野古道](https://www.env.go.jp/nature/nationalparks/try/all/act167.html)、[維基百科 那智滝](https://ja.wikipedia.org/wiki/%E9%82%A3%E6%99%BA%E6%BB%9D)
- 🟡 豬垣是防野豬的石牆,約一個人高（第 5 題）：[熊野市 熊野古道](https://www.city.kumano.lg.jp/vr/kumanokodo/index.php)
- 🟡 「螞蟻的熊野參拜」（第 6 題）：[維基百科 熊野古道](https://ja.wikipedia.org/wiki/%E7%86%8A%E9%87%8E%E5%8F%A4%E9%81%93)
- 🟢 滝尻王子到牛馬童子的順序;牛馬童子像的樣子（特殊條件）：[近畿地方整備局 道の駅熊野古道中辺路](https://www.kkr.mlit.go.jp/kinan/fukeikaidokumano/kumano/area3/06-kumanokodounakaheji.html)、[近畿地方整備局 牛馬童子像](https://www.kkr.mlit.go.jp/kinan/fukeikaidokumano/kumano/area3/07-gyuubadouji.html)、[維基百科 牛馬童子像](https://ja.wikipedia.org/wiki/%E7%89%9B%E9%A6%AC%E7%AB%A5%E5%AD%90%E5%83%8F)

### 鳥取砂丘（`tottori`）

特殊條件「風紋藝術家」：控制風的方向，在沙丘上吹出自己的風紋

- 風紋的 3 個條件裡查到的:風速每秒 5~10 公尺、沙子很乾、沙子沒有黏在一起。
- 風速和結果:4~5 公尺沙子開始動;5~8 公尺出現漂亮的風紋;超過 10 公尺沙子亂飛;下過雨再吹 12 公尺以上的強風,會變成砂柱。
- 風向:風紋的線條和風的方向垂直(像水面的波浪),玩家改風向,線條要跟著轉。
- 做法:先選乾沙,再把風力調到中間,最後用手指決定風向。太小沒變化,太大圖案會糊掉,重吹一次就好。
- 不要做「用手或棍子在沙上畫字」:鳥取砂丘不希望大家在沙上塗鴉。

來源：

- 🟢 岩石風化成沙 → 千代川送進海 → 海浪和沿岸流推回岸 → 西北風吹進內陸（介紹）：[鳥取縣 砂丘怎麼形成](https://www.pref.tottori.lg.jp/153178.htm)、[日本遺產 日本海的風](https://www.japan-heritage.bunka.go.jp/ja/stories/story078/)、[鳥取大學 風和飛砂的特性](https://www.rs.tottori-u.ac.jp/geopark-handbook/c14.html)
- 🟡 第二砂丘列叫「馬背」,像一面沙牆（介紹）：[維基百科 鳥取砂丘](https://ja.wikipedia.org/wiki/%E9%B3%A5%E5%8F%96%E7%A0%82%E4%B8%98)
- 🟢 風紋需要乾沙和每秒 5~10 公尺的風;雨後強風會有砂柱（第 1 題、特殊條件）：[鳥取縣 砂丘是畫布](https://www.pref.tottori.lg.jp/153180.htm)、[鳥取大學 風和飛砂的特性](https://www.rs.tottori-u.ac.jp/geopark-handbook/c14.html)、[維基百科 鳥取砂丘](https://ja.wikipedia.org/wiki/%E9%B3%A5%E5%8F%96%E7%A0%82%E4%B8%98)
- 🟡 外來雜草讓沙丘變草原,1994 年起除草,2004 年起有志工（第 2 題）：[維基百科 鳥取砂丘](https://ja.wikipedia.org/wiki/%E9%B3%A5%E5%8F%96%E7%A0%82%E4%B8%98)
- 🟢 濕沙乾了滑落形成砂簾（第 3 題）：[鳥取縣 砂丘是畫布](https://www.pref.tottori.lg.jp/153180.htm)、[日本遺產 日本海的風](https://www.japan-heritage.bunka.go.jp/ja/stories/story078/)
- 🟡 沙粒會滾動、跳躍、漂浮;冬天的風浪把大量沙子帶上岸;用 120 根測量樁觀測（第 4 題、第 5 題、特殊條件）：[鳥取大學 風和飛砂的特性](https://www.rs.tottori-u.ac.jp/geopark-handbook/c14.html)
- 🟡 鳥取砂丘特產蕗蕎,常配咖哩飯（第 6 題）：[維基百科 ラッキョウ](https://ja.wikipedia.org/wiki/%E3%83%A9%E3%83%83%E3%82%AD%E3%83%A7%E3%82%A6)
- 🟡 風紋的線和風向垂直(沙紋的一般性質,由資料推想)（特殊條件）：[維基百科 砂紋](https://ja.wikipedia.org/wiki/%E7%A0%82%E7%B4%8B)

### 出雲大社（`izumo`）

特殊條件「大草繩師傅」：和大家一起，把稻草搓成粗粗的大草繩

- 製作順序(島根縣公布的工序):①割稻草、曬乾、保存 ②挑選整理 ③編成草蓆(菰)④做中間的芯 ⑤做「注連之子」(掛在下面像鈴鐺的草束)⑥把草蓆接起來 ⑦用草蓆把芯包起來 ⑧兩條粗繩互相扭在一起 ⑨掛上「注連之子」。
- 遊戲重點放在 ⑦⑧:很多人一起、同一個方向、照口令一起轉,兩條才會扭緊。
- 尺寸:神樂殿的長約 13 公尺、重約 5 公噸;由飯南町的人用手工做,隔幾年換新,換的時候要用吊車。
- 材料是縣內的稻草。不要讓玩家把硬幣往草繩上丟。

來源：

- 🟢 神樂殿的大注連繩長約 13 公尺、重約 5 公噸（介紹、特殊條件）：[日本觀光局 出雲大社](https://www.japan.travel/en/spot/937/)、[維基百科 Izumo-taisha](https://en.wikipedia.org/wiki/Izumo-taisha)、[維基百科 出雲大社](https://ja.wikipedia.org/wiki/%E5%87%BA%E9%9B%B2%E5%A4%A7%E7%A4%BE)
- 🟢 傳說農曆十月全國神明到出雲開會（介紹）：[日本觀光局 出雲大社](https://www.japan.travel/en/spot/937/)、[維基百科 神在月](https://ja.wikipedia.org/wiki/%E7%A5%9E%E5%9C%A8%E6%9C%88)、[維基百科 出雲大社](https://ja.wikipedia.org/wiki/%E5%87%BA%E9%9B%B2%E5%A4%A7%E7%A4%BE)
- 🟢 注連繩分隔神域,也有驅邪的意思（第 1 題）：[日本觀光局 出雲大社](https://www.japan.travel/en/spot/937/)、[維基百科 注連縄](https://ja.wikipedia.org/wiki/%E6%B3%A8%E9%80%A3%E7%B8%84)
- 🟡 飯南町用縣內稻草手工製作;工序（第 2 題、特殊條件）：[島根縣 飯南的注連繩](https://www.pref.shimane.lg.jp/industry/syoko/sangyo/dentou_kougei/kougei/inannoshimenawa.html?site=sp)
- 🟡 鞠躬兩次、拍手四次、鞠躬一次;求各種好緣分;大國主大神和白兔（第 3 題、第 4 題）：[日本觀光局 出雲大社](https://www.japan.travel/en/spot/937/)
- 🟢 挖出三根合成一根的大柱子;傳說高 48 公尺,現在約 24 公尺（第 5 題）：[日本觀光局 出雲大社](https://www.japan.travel/en/spot/937/)、[維基百科 出雲大社](https://ja.wikipedia.org/wiki/%E5%87%BA%E9%9B%B2%E5%A4%A7%E7%A4%BE)、[維基百科 Izumo-taisha](https://en.wikipedia.org/wiki/Izumo-taisha)
- 🟢 出雲蕎麥麵帶殼磨粉所以比較黑;割子三層（第 6 題）：[日本農林水產省 出雲そば](https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/izumosoba_shimane.html)、[維基百科 出雲そば](https://ja.wikipedia.org/wiki/%E5%87%BA%E9%9B%B2%E3%81%9D%E3%81%B0)

### 宮島嚴島神社（`hiroshima`）

特殊條件「潮起潮落」：等潮水漲上來，看鳥居像浮在水上

- 看起來像浮在水上:潮位大約 250 公分以上(這個數字只在搜尋摘要看到,當參考);可以走到腳邊:潮位 100 公分以下。遊戲用「低、中、高」三格就好。
- 宮島附近漲退最多差約 4 公尺。退潮到下一次漲潮大約 6 小時,遊戲要用快轉,可以同時讓太陽或月亮移動。
- 畫面順序:沙地露出來,可以看到小螃蟹和貝類 → 水慢慢蓋過沙地 → 淹過柱子底部 → 四周都是水,鳥居倒映在水面上。
- 大鳥居是 2 根大柱子加 4 根小柱子,一共 6 根,朱紅色。水漲上來時人要先回到岸上。鹿只看,不餵、不摸。

來源：

- 🟢 漲潮像浮在海上,退潮可以走到腳邊（介紹、特殊條件）：[日本環境省 厳島神社の干潟で](https://chushikoku.env.go.jp/blog/2009/09/543.html)、[維基百科 厳島神社大鳥居](https://ja.wikipedia.org/wiki/%E5%8E%B3%E5%B3%B6%E7%A5%9E%E7%A4%BE%E5%A4%A7%E9%B3%A5%E5%B1%85)
- 🟢 古人把整座島當成神,所以蓋在海上（介紹）：[日本環境省 厳島神社の干潟で](https://chushikoku.env.go.jp/blog/2009/09/543.html)、[維基百科 厳島神社](https://ja.wikipedia.org/wiki/%E5%8E%B3%E5%B3%B6%E7%A5%9E%E7%A4%BE)
- 🟢 大鳥居約 60 公噸,橫木裡放石頭,靠自重站立;6 根柱子;樟木耐腐防蟲、超過 500 歲（第 1 題、第 2 題、特殊條件）：[日本觀光廳多語解說 大鳥居](https://www.mlit.go.jp/tagengo-db/R1-00518.html)、[維基百科 厳島神社大鳥居](https://ja.wikipedia.org/wiki/%E5%8E%B3%E5%B3%B6%E7%A5%9E%E7%A4%BE%E5%A4%A7%E9%B3%A5%E5%B1%85)
- 🟡 潮汐由月亮和太陽的引力造成,一天約兩次;大潮在新月滿月前後（第 3 題、特殊條件）：[維基百科 潮汐](https://ja.wikipedia.org/wiki/%E6%BD%AE%E6%B1%90)
- 🟡 退潮的沙地有蛤蜊、螺、螃蟹（第 4 題、特殊條件）：[日本環境省 厳島神社の干潟で](https://chushikoku.env.go.jp/blog/2009/09/543.html)
- 🟡 宮島的鹿是野生動物,禁止餵食,避免誤食和受傷,讓牠們回到自然（第 5 題、特殊條件）：[廣島縣 宮島的鹿](https://www.pref.hiroshima.lg.jp/site/eco/miyajima-shika.html)
- 🟡 廣島燒層層疊起來,大阪燒多半先拌再煎（第 6 題）：[維基百科 広島風お好み焼き](https://ja.wikipedia.org/wiki/%E5%BA%83%E5%B3%B6%E9%A2%A8%E3%81%8A%E5%A5%BD%E3%81%BF%E7%84%BC%E3%81%8D)

### 岡山後樂園（`okayama`）

特殊條件「桃太郎的夥伴」：照故事的線索，找齊狗、猴子、雉雞三位夥伴

- 故事:桃太郎帶著吉備糰子出發,把糰子分給遇到的動物,動物就變成夥伴。常見的順序是狗 → 猴子 → 雉雞。
- 線索可以這樣寫:狗——會汪汪叫,鼻子很靈;猴子——會爬樹,手很靈活;雉雞——會飛,雄鳥身上是亮亮的綠色,眼睛旁邊紅紅的,尾巴長長的。
- 雉雞是日本的國鳥,住在草地和田邊,喜歡在地上走。畫的時候不要畫成公雞或孔雀。
- 桃太郎是故事,岡山是後來才大力宣傳成桃太郎的故鄉;吉備糰子也是「像故事裡的糰子」,現在主要用糯米做。說明時用「傳說」「故事裡」。
- 這三位是故事角色,園裡真正養的是丹頂鶴,不要寫成園裡有野生猴子;也不要做成餵真的動物。

來源：

- 🟢 日本三大名園;岡山藩主池田綱政 1687 年開始蓋、1700 年大致完成;有草地、池塘、唯心山,看得到岡山城（介紹）：[日本觀光廳多語解說 岡山後樂園概要](https://www.mlit.go.jp/tagengo-db/R2-01702.html)、[日本觀光廳多語解說 岡山後樂園歷史](https://www.mlit.go.jp/tagengo-db/R2-01703.html)、[日本觀光局 岡山後樂園](https://www.japan.travel/en/spot/916/)、[維基百科 後楽園](https://ja.wikipedia.org/wiki/%E5%BE%8C%E6%A5%BD%E5%9C%92)
- 🟢 名字來自「先憂後樂」,1871 年開放民眾時改名（第 1 題）：[維基百科 後楽園](https://ja.wikipedia.org/wiki/%E5%BE%8C%E6%A5%BD%E5%9C%92)、[日本文化廳 文化遺產資料庫 後樂園](https://online.bunka.go.jp/db/heritages/detail/139387)
- 🟢 借操山當背景;從延養亭看出去的風景（第 2 題）：[日本觀光廳多語解說 岡山後樂園概要](https://www.mlit.go.jp/tagengo-db/R2-01702.html)、[日本文化廳 文化遺產資料庫 後樂園](https://online.bunka.go.jp/db/heritages/detail/139387)
- 🟡 綱政喜歡田園風景所以有田;1771 年為省錢改成草皮;現在仍有稻田（第 3 題）：[維基百科 後楽園](https://ja.wikipedia.org/wiki/%E5%BE%8C%E6%A5%BD%E5%9C%92)、[日本觀光廳多語解說 岡山後樂園概要](https://www.mlit.go.jp/tagengo-db/R2-01702.html)
- 🟢 流店一樓開放,溪水穿過,水中有六顆石頭（第 4 題）：[日本觀光廳多語解說 流店](https://www.mlit.go.jp/tagengo-db/R2-01678.html)、[維基百科 後楽園](https://ja.wikipedia.org/wiki/%E5%BE%8C%E6%A5%BD%E5%9C%92)
- 🟡 丹頂鶴頭頂是裸露的紅色皮膚;1956 年起養鶴,元旦放到園內（第 5 題）：[維基百科 タンチョウ](https://ja.wikipedia.org/wiki/%E3%82%BF%E3%83%B3%E3%83%81%E3%83%A7%E3%82%A6)、[日本觀光局 岡山後樂園](https://www.japan.travel/en/spot/916/)、[維基百科 後楽園](https://ja.wikipedia.org/wiki/%E5%BE%8C%E6%A5%BD%E5%9C%92)
- 🟢 岡山城外牆黑色,又叫烏城;有橋相通（第 6 題）：[日本觀光局 岡山後樂園](https://www.japan.travel/en/spot/916/)、[維基百科 岡山城](https://ja.wikipedia.org/wiki/%E5%B2%A1%E5%B1%B1%E5%9F%8E)
- 🟡 桃太郎用黍糰子收狗、猴、雉雞當夥伴;岡山和桃太郎的連結是近代宣傳;吉備糰子主要用糯米（特殊條件）：[維基百科 桃太郎](https://ja.wikipedia.org/wiki/%E6%A1%83%E5%A4%AA%E9%83%8E)、[維基百科 吉備団子](https://ja.wikipedia.org/wiki/%E5%90%89%E5%82%99%E5%9B%A3%E5%AD%90)
- 🟡 雉雞是日本國鳥,雄鳥綠色、眼周紅色（特殊條件）：[維基百科 キジ](https://ja.wikipedia.org/wiki/%E3%82%AD%E3%82%B8)

### 道後溫泉（`dogo`）

特殊條件「蜜柑採收員」：找出熟了的蜜柑，裝滿一籃

- 真實的地點:松山市外海的中島,山坡上種滿溫州蜜柑,十一月到十二月採收。
- 熟了的蜜柑:整顆都是橘色。還沒熟的:整顆綠色,或是半綠半橘。畫面可以放綠色、半綠半橘、全橘三種,只有全橘的才放進籃子。
- 樹的外圍、大顆的通常先熟,樹裡面和靠近地面的比較慢,所以要分好幾次採。
- 採的動作(可以做成演出):用剪刀先留一小段梗剪下來,再放在手心把梗剪短,最後放進肩上背的籃子(叫做「てぼ」)。
- 果實被雨或露水弄濕時不採,所以畫面用晴天。

來源：

- 🟢 木造三層樓、一八九四年完工、屋頂有塔屋（介紹）：[日本觀光局 道後溫泉](https://www.japan.travel/tw/spot/821/)、[文化遺產線上 道後溫泉本館](https://online.bunka.go.jp/heritages/detail/187486)、[維基百科 道後温泉本館](https://ja.wikipedia.org/wiki/%E9%81%93%E5%BE%8C%E6%B8%A9%E6%B3%89%E6%9C%AC%E9%A4%A8)
- 🟡 紅色玻璃的小高樓、頂端的白鷺（介紹、第 1 題）：[日本觀光局 道後溫泉](https://www.japan.travel/tw/spot/821/)
- 🟡 白鷺泡熱水治好腳傷的傳說、鷺石（介紹、第 1 題）：[維基百科 道後温泉](https://ja.wikipedia.org/wiki/%E9%81%93%E5%BE%8C%E6%B8%A9%E6%B3%89)
- 🟡 振鷺閣的太鼓,早上六點、中午、傍晚六點各敲一次（第 2 題）：[維基百科 道後温泉本館](https://ja.wikipedia.org/wiki/%E9%81%93%E5%BE%8C%E6%B8%A9%E6%B3%89%E6%9C%AC%E9%A4%A8)
- 🟡 道後是非火山型溫泉;地底越深越熱（第 3 題）：[維基百科 道後温泉](https://ja.wikipedia.org/wiki/%E9%81%93%E5%BE%8C%E6%B8%A9%E6%B3%89)、[維基百科 温泉](https://ja.wikipedia.org/wiki/%E6%B8%A9%E6%B3%89)
- 🟢 又新殿是皇室專用的浴室（第 4 題）：[文化遺產線上 道後溫泉本館](https://online.bunka.go.jp/heritages/detail/187486)、[維基百科 道後温泉本館](https://ja.wikipedia.org/wiki/%E9%81%93%E5%BE%8C%E6%B8%A9%E6%B3%89%E6%9C%AC%E9%A4%A8)
- 🟢 兩種鯛魚飯（第 5 題）：[日本觀光局 道後溫泉](https://www.japan.travel/tw/spot/821/)、[維基百科 鯛めし](https://ja.wikipedia.org/wiki/%E9%AF%9B%E3%82%81%E3%81%97)
- 🟢 採蜜柑要剪兩次,免得梗刺傷別的蜜柑;熟了是橘色;分批採收（第 6 題、特殊條件）：[日本農林水產省 蜜柑農家的早晨](https://www.maff.go.jp/j/pr/aff/2301/morning08.html)、[德島縣 溫州蜜柑十一月的管理](https://www.pref.tokushima.lg.jp/shien/tokushima/5011501)

### 高知桂濱與鰹魚（`kochi`）

特殊條件「一支釣漁夫」：看準時間，一尾一尾釣起 5 條鰹魚

- 順序:①看到海鳥聚在一起,就是有鰹魚群 ②撒活的沙丁魚,把鰹魚引到船邊 ③用灑水機往海面灑水,看起來像小魚在跳 ④漁夫在船邊拿一支竿子,用像小魚的假餌(叫做「カブラ」) ⑤鰹魚一咬,就往上一甩,一尾一尾釣上船。
- 時機:浮現咬餌的樣子(竿子往下彎)再拉起來;太早或太晚只是魚游走,再等下一尾,不算失敗。
- 鰹魚的樣子:背是深藍色,肚子是銀白色;活著、興奮的時候身上會出現橫紋,釣上來以後才變成一條一條的直紋。

來源：

- 🟢 一支釣:撒沙丁魚、一尾一尾用竿子釣（介紹、特殊條件）：[高知縣 鰹魚一支釣漁業](https://www.pref.kochi.lg.jp/doc/katuoipponturi/)、[黑潮町 土佐佐賀的鰹魚](https://www.town.kuroshio.lg.jp/pb/cont/sangyo-kankou/2830)
- 🟡 桂濱在龍頭岬和龍王岬中間、龍馬銅像、青年募款、一九二八年完成（介紹、第 6 題）：[維基百科 桂浜](https://ja.wikipedia.org/wiki/%E6%A1%82%E6%B5%9C)
- 🟡 灑水讓鰹魚以為小魚在逃;假餌叫カブラ（第 1 題、特殊條件）：[高知縣 鰹魚一支釣漁業](https://www.pref.kochi.lg.jp/doc/katuoipponturi/)
- 🟢 鰹魚跟著鯨魚、海鳥、漂流物,漁夫用來找魚群（第 2 題）：[高知縣 鰹魚一支釣漁業](https://www.pref.kochi.lg.jp/doc/katuoipponturi/)、[維基百科 カツオ](https://ja.wikipedia.org/wiki/%E3%82%AB%E3%83%84%E3%82%AA)
- 🟡 鰹魚春天沿黑潮北上、秋天南下,初鰹和戻鰹;身上的紋路（第 3 題、特殊條件）：[維基百科 カツオ](https://ja.wikipedia.org/wiki/%E3%82%AB%E3%83%84%E3%82%AA)
- 🟡 黑潮養分少、浮游生物少、透明,所以是青黑色（第 4 題）：[維基百科 黒潮](https://ja.wikipedia.org/wiki/%E9%BB%92%E6%BD%AE)
- 🟡 炙燒鰹魚用稻草的火快速烤（第 5 題）：[維基百科 鰹のタタキ](https://ja.wikipedia.org/wiki/%E9%B0%B9%E3%81%AE%E3%82%BF%E3%82%BF%E3%82%AD)

### 福岡屋台（`fukuoka`）

特殊條件「屋台小老闆」：照 3 位客人的口味，煮好豚骨拉麵

- 每位客人選兩件事:麵的硬度、上面放的料。
- 麵的硬度從軟到硬:很軟(バリやわ)、軟(やわ)、普通、硬(カタ)、很硬(バリカタ)。越硬,煮的時間越短。當地人最喜歡硬的。
- 固定的:白色的豚骨湯、又細又直的麵、青蔥、叉燒。
- 可以選的料:木耳絲、紅薑、白芝麻、辣高菜、海苔、豆芽菜。
- 三位客人的例子:①「麵要硬,多一點青蔥」②「麵要軟,放木耳」③「麵普通,放紅薑和芝麻」。
- 做的順序:煮麵 → 把水甩掉 → 放進湯裡 → 放叉燒、青蔥和客人要的料。
- 做錯了就請客人再說一次,不扣分。

來源：

- 🟢 中洲的屋台晚上營業,賣拉麵、關東煮（介紹）：[日本觀光局 福岡屋台](https://www.japan.travel/en/ph/special-features/street-food-stall-yatai-fukuoka/)、[日本政府 JapanGov 福岡](https://www.japan.go.jp/tomodachi/2019/spring-summer2019/all_nine_host_cities_fukuoka.html)、[維基百科 屋台](https://ja.wikipedia.org/wiki/%E5%B1%8B%E5%8F%B0)
- 🟡 規則要求容易移動;設置和收攤的時間在下午五點到隔天早上四點之間（介紹、第 1 題）：[維基百科 屋台](https://ja.wikipedia.org/wiki/%E5%B1%8B%E5%8F%B0)
- 🟡 豬骨的膠質讓水和油混在一起,湯變白;以前的湯是清的（第 2 題）：[維基百科 博多ラーメン](https://ja.wikipedia.org/wiki/%E5%8D%9A%E5%A4%9A%E3%83%A9%E3%83%BC%E3%83%A1%E3%83%B3)、[維基百科 豚骨ラーメン](https://ja.wikipedia.org/wiki/%E8%B1%9A%E9%AA%A8%E3%83%A9%E3%83%BC%E3%83%A1%E3%83%B3)
- 🟡 長濱魚市場、細麵、替玉;麵的硬度和配料（第 3 題、第 4 題、特殊條件）：[維基百科 長浜ラーメン](https://ja.wikipedia.org/wiki/%E9%95%B7%E6%B5%9C%E3%83%A9%E3%83%BC%E3%83%A1%E3%83%B3)、[維基百科 替え玉](https://ja.wikipedia.org/wiki/%E6%9B%BF%E3%81%88%E7%8E%89)、[維基百科 博多ラーメン](https://ja.wikipedia.org/wiki/%E5%8D%9A%E5%A4%9A%E3%83%A9%E3%83%BC%E3%83%A1%E3%83%B3)
- 🟢 豚骨湯和細麵（特殊條件）：[日本政府 JapanGov 福岡](https://www.japan.go.jp/tomodachi/2019/spring-summer2019/all_nine_host_cities_fukuoka.html)、[維基百科 博多ラーメン](https://ja.wikipedia.org/wiki/%E5%8D%9A%E5%A4%9A%E3%83%A9%E3%83%BC%E3%83%A1%E3%83%B3)
- 🟡 中洲在那珂川和博多川中間（第 5 題）：[維基百科 中洲](https://ja.wikipedia.org/wiki/%E4%B8%AD%E6%B4%B2)
- 🟡 福岡是城下町、博多是商人的城鎮,後來合併（第 6 題）：[維基百科 福岡市](https://ja.wikipedia.org/wiki/%E7%A6%8F%E5%B2%A1%E5%B8%82)

### 熊本城與阿蘇（`kumamoto`）

特殊條件「石牆修復隊」：把熊本城的石牆，一塊一塊放回去

- 真實的做法:①石頭掉下來以後,先在原地拍照 ②搬到空地,再拍石頭正面的樣子 ③在石頭上寫編號,編號有三段:哪一區(英文字母)、哪一面牆、第幾個搬的 ④用電腦比對地震前後的照片,找出原來的位置 ⑤照位置放回去。
- 拼的時候:給一張地震前的照片(或淡淡的輪廓),石頭的形狀和編號對得上才放得進去。遊戲可以用六到九塊。
- 石牆角落的石頭是長方形的大石頭,長邊和短邊一層一層交替疊(叫做「算木積」),大石頭中間的縫用小石頭塞住。
- 黑色的是上面房子的木板外牆,不是石牆。
- 整座城大約有九百八十面石牆,要放回去的石頭有七萬到十萬塊,預計要修到二〇五二年度。

來源：

- 🟢 二〇一六年地震,石頭拍照、編號、放回原位;石頭是文化財（介紹、第 1 題、特殊條件）：[熊本大學 石牆比對系統](https://www.kumamoto-u.ac.jp/whatsnew/sizen/20220927)、[日本觀光廳 熊本城石牆的修復](https://www.mlit.go.jp/tagengo-db/R2-02014.html)
- 🟡 外牆是塗柿漆的黑色木板;修到二〇五二年度;一百二十口井、瓠瓜乾和芋頭莖（介紹、第 3 題、特殊條件）：[維基百科 熊本城](https://ja.wikipedia.org/wiki/%E7%86%8A%E6%9C%AC%E5%9F%8E)
- 🟡 武者返擋住了進攻的人（第 2 題、介紹）：[維基百科 熊本城](https://ja.wikipedia.org/wiki/%E7%86%8A%E6%9C%AC%E5%9F%8E)
- 🟡 石牆角落的算木積和塞縫的小石頭（特殊條件）：[維基百科 石垣](https://ja.wikipedia.org/wiki/%E7%9F%B3%E5%9E%A3)
- 🟢 阿蘇破火山口的大小和成因（第 4 題）：[日本環境省 阿蘇九重國立公園的故事](https://www.env.go.jp/nature/nationalparks/list/aso-kuju/feature/story/)、[維基百科 阿蘇山](https://ja.wikipedia.org/wiki/%E9%98%BF%E8%98%87%E5%B1%B1)、[維基百科 カルデラ](https://ja.wikipedia.org/wiki/%E3%82%AB%E3%83%AB%E3%83%87%E3%83%A9)
- 🟢 燒草原是為了不讓它變成樹林;不到一個月發芽（第 5 題）：[日本環境省 草原和人們的生活](https://www.env.go.jp/park/aso/data/mtasovc/coexisting-with-glasslands.html)、[維基百科 野焼き](https://ja.wikipedia.org/wiki/%E9%87%8E%E7%84%BC%E3%81%8D)
- 🟡 雨水穿過火山地層變成湧泉,大約五十年（第 6 題）：[日本環境省 阿蘇九重國立公園的故事](https://www.env.go.jp/nature/nationalparks/list/aso-kuju/feature/story/)

### 櫻島火山（`kagoshima`）

特殊條件「火山灰觀測員」：看風往哪裡吹，猜對火山灰會飄到哪一邊

- 規則:灰會飄向風吹去的那一邊,不是風吹來的那一邊。「西北風」是從西北邊吹過來的風,灰會飄到東南邊。
- 位置:櫻島在鹿兒島灣裡;西邊是鹿兒島市,東邊和大隅半島連在一起,東南邊是垂水市,北邊是霧島市和姶良市。
- 分的例子:①西風 → 灰飄到東邊的大隅半島 ②西北風(冬天最多)→ 灰飄到東南邊的垂水市 ③東南風(夏天常有)→ 灰飄向西北邊,可能到鹿兒島市 ④東風 → 灰飄到西邊的鹿兒島市 ⑤南風 → 灰飄到北邊的姶良市那一帶。
- 畫面要有:火山的煙、一個風向箭頭、地圖上的四個方向。猜完讓煙真的飄過去。
- 真實的觀測:氣象廳會發布「降灰預報」,告訴大家灰會飄到哪裡。
- 猜錯就讓灰飄一次給大家看,再猜一次,不扣分。

來源：

- 🟢 一九一四年岩漿把海峽填滿,和大隅半島連在一起（介紹、第 1 題）：[日本氣象廳 櫻島](https://www.data.jma.go.jp/vois/data/fukuoka/506_Sakurajima/506_index.html)、[鹿兒島市 大正噴發](https://www.city.kagoshima.lg.jp/kikikanri/kazan/taisho_eruption.html)、[維基百科 桜島](https://ja.wikipedia.org/wiki/%E6%A1%9C%E5%B3%B6)
- 🟢 常冒煙的活火山,離鹿兒島市很近（介紹）：[日本氣象廳 櫻島](https://www.data.jma.go.jp/vois/data/fukuoka/506_Sakurajima/506_index.html)、[鹿兒島大學 風和火山灰](https://www.sci.kagoshima-u.ac.jp/oyo/advanced/disaster/ash_cloud.html)
- 🟢 克灰袋裝火山灰,市政府免費發（第 2 題）：[鹿兒島市 清除火山灰](https://www.city.kagoshima.lg.jp/kikikanri/kazan/kouhai.html)、[維基百科 克灰袋](https://ja.wikipedia.org/wiki/%E5%85%8B%E7%81%B0%E8%A2%8B)
- 🟡 冬天西北風、夏天東南風;灰的方向;降灰預報（第 3 題、特殊條件）：[鹿兒島大學 風和火山灰](https://www.sci.kagoshima-u.ac.jp/oyo/advanced/disaster/ash_cloud.html)
- 🟢 櫻島蘿蔔最大;火山灰土通氣、排水好、天氣溫暖（第 4 題）：[鹿兒島大學 櫻島的農業](https://www.sci.kagoshima-u.ac.jp/oyo/advanced/geology/agri.html)、[維基百科 桜島大根](https://ja.wikipedia.org/wiki/%E6%A1%9C%E5%B3%B6%E5%A4%A7%E6%A0%B9)
- 🟡 黑神的埋沒鳥居（第 5 題）：[維基百科 桜島](https://ja.wikipedia.org/wiki/%E6%A1%9C%E5%B3%B6)
- 🟢 鹿兒島灣北邊是姶良破火山口,櫻島在它的南邊（第 6 題）：[日本氣象廳 櫻島](https://www.data.jma.go.jp/vois/data/fukuoka/506_Sakurajima/506_index.html)、[維基百科 桜島](https://ja.wikipedia.org/wiki/%E6%A1%9C%E5%B3%B6)

### 屋久島（`yakushima`）

特殊條件「青苔森林嚮導」：踩著石頭走，不踩到青苔，走到大杉樹

- 參考的地方:白谷雲水峽的「青苔森林」,大石頭、樹根、樹幹上全部都是青苔。
- 真實的規則是走在步道上、不踩活的青苔。所以可以踩的格子要畫成沒有青苔的灰色花崗岩石頭或木棧道;長了青苔的石頭不能踩。
- 終點放一棵樹幹很粗、樹皮有很多皺紋的屋久杉。真的繩文杉在深山裡,要走八到十個小時,所以終點不要寫成繩文杉,寫「屋久杉」就好。
- 路上可以看到:清澈的小溪、蕨類、霧,屋久鹿和屋久獼猴只在遠處,不餵、不追。
- 踩到青苔就輕輕退回上一塊石頭,不算失敗。

來源：

- 🟢 一千年以上的屋久杉、樹木長滿青苔（介紹、特殊條件）：[日本林野廳 屋久島的自然](https://www.rinya.maff.go.jp/j/sin_riyou/sekaiisan/yakusima_sizen.html)、[日本內閣府 屋久島](https://www8.cao.go.jp/ocean/kokkyouritou/ritou_kankou/area/area_13.html)、[日本觀光廳 白谷雲水峽](https://www.mlit.go.jp/tagengo-db/R5-00527.html)
- 🟢 濕空氣遇到高山變成雨,全日本雨最多（介紹、第 2 題）：[日本觀光廳 屋久島的氣候](https://www.mlit.go.jp/tagengo-db/R2-00884.html)、[維基百科 屋久島](https://ja.wikipedia.org/wiki/%E5%B1%8B%E4%B9%85%E5%B3%B6)
- 🟡 長得慢、樹脂多、不容易爛,所以活得久（第 1 題）：[維基百科 屋久杉](https://ja.wikipedia.org/wiki/%E5%B1%8B%E4%B9%85%E6%9D%89)
- 🟢 植物隨高度變化（第 3 題）：[日本林野廳 屋久島的自然](https://www.rinya.maff.go.jp/j/sin_riyou/sekaiisan/yakusima_sizen.html)、[維基百科 屋久島](https://ja.wikipedia.org/wiki/%E5%B1%8B%E4%B9%85%E5%B3%B6)
- 🟡 繩文杉的大小、只能從木平台看（第 4 題）：[日本林野廳 屋久島的自然](https://www.rinya.maff.go.jp/j/sin_riyou/sekaiisan/yakusima_sizen.html)、[維基百科 縄文杉](https://ja.wikipedia.org/wiki/%E7%B8%84%E6%96%87%E6%9D%89)
- 🟡 威爾遜株和豐臣秀吉的傳說（第 5 題）：[日本林野廳 屋久島的自然](https://www.rinya.maff.go.jp/j/sin_riyou/sekaiisan/yakusima_sizen.html)、[維基百科 ウィルソン株](https://ja.wikipedia.org/wiki/%E3%82%A6%E3%82%A3%E3%83%AB%E3%82%BD%E3%83%B3%E6%A0%AA)
- 🟡 工藝品用土埋木(以前的樹樁和倒木)（第 6 題）：[維基百科 屋久杉](https://ja.wikipedia.org/wiki/%E5%B1%8B%E4%B9%85%E6%9D%89)
- 🟢 步道規則:不踩活的青苔、不餵動物（特殊條件）：[日本觀光廳 白谷雲水峽](https://www.mlit.go.jp/tagengo-db/R5-00527.html)、[日本內閣府 屋久島](https://www8.cao.go.jp/ocean/kokkyouritou/ritou_kankou/area/area_13.html)

### 沖繩美麗海水族館（`churaumi`）

特殊條件「水族館解說員」：幫美麗海水族館的 4 種動物，配對牠們吃的東西（查證後改過：大水槽裡能確定的主角是鯨鯊和鬼蝠魟,兩種都吃浮游生物,配對會有一樣的答案;其他魚沒有查到可以打開的名單。改成整個園區看得到、吃的東西都不一樣的四種。）

- 鯨鯊(大水槽)→ 浮游生物:張開大嘴吸進海水,再把小小的生物濾出來。
- 海牛(海牛館)→ 水草和海草:牙齒平平的,很會磨草。
- 玳瑁(海龜館)→ 海綿:嘴巴尖尖的像鳥嘴,可以伸進珊瑚礁的縫裡。
- 瓶鼻海豚(海豚劇場)→ 魚和烏賊:牙齒尖尖的,可以咬住滑溜溜的魚。
- 四樣食物畫成四個盤子,一種動物只配一個盤子。配錯時說出理由,再試一次就好。
- 海牛館、海龜館、海豚劇場都在水族館旁邊,同一個公園裡。海牛的資料是二〇一〇年的,做之前請到官網看一下還有沒有展示。

來源：

- 🟢 大水槽有八公尺多的鯨鯊和鬼蝠魟;鯨鯊是最大的魚,只吃小型浮游生物（介紹、特殊條件）：[日本觀光局 沖繩美麗海水族館](https://www.japan.travel/tw/spot/581/)、[維基百科 沖縄美ら海水族館](https://ja.wikipedia.org/wiki/%E6%B2%96%E7%B8%84%E7%BE%8E%E3%82%89%E6%B5%B7%E6%B0%B4%E6%97%8F%E9%A4%A8)
- 🟡 水槽深十公尺是因為鯨鯊直立吃東西（第 1 題）：[維基百科 沖縄美ら海水族館](https://ja.wikipedia.org/wiki/%E6%B2%96%E7%B8%84%E7%BE%8E%E3%82%89%E6%B5%B7%E6%B0%B4%E6%97%8F%E9%A4%A8)
- 🟡 鯨鯊斑點每隻不同、像指紋（第 2 題）：[東京ECO 鯨鯊](https://www.tcaeco.ac.jp/contents/animalbook/whale-shark/)
- 🟡 珊瑚是動物,和褐蟲藻一起生活;水太熱會白化（第 3 題）：[維基百科 造礁サンゴ](https://ja.wikipedia.org/wiki/%E9%80%A0%E7%A4%81%E3%82%B5%E3%83%B3%E3%82%B4)
- 🟡 大翅鯨冬天到溫暖的海生寶寶、會唱歌（第 4 題）：[維基百科 ザトウクジラ](https://ja.wikipedia.org/wiki/%E3%82%B6%E3%83%88%E3%82%A6%E3%82%AF%E3%82%B8%E3%83%A9)
- 🟡 沖繩麵只用小麥粉;以前用木灰水（第 5 題）：[維基百科 沖縄そば](https://ja.wikipedia.org/wiki/%E6%B2%96%E7%B8%84%E3%81%9D%E3%81%B0)
- 🟡 壓克力牆厚六十公分、水量七千五百立方公尺（第 6 題）：[維基百科 沖縄美ら海水族館](https://ja.wikipedia.org/wiki/%E6%B2%96%E7%B8%84%E7%BE%8E%E3%82%89%E6%B5%B7%E6%B0%B4%E6%97%8F%E9%A4%A8)
- 🟡 海牛、海龜、海豚的設施和展示的種類（特殊條件）：[維基百科 沖縄美ら海水族館](https://ja.wikipedia.org/wiki/%E6%B2%96%E7%B8%84%E7%BE%8E%E3%82%89%E6%B5%B7%E6%B0%B4%E6%97%8F%E9%A4%A8)
- 🟡 四種動物吃的東西（特殊條件）：[東京ECO 鯨鯊](https://www.tcaeco.ac.jp/contents/animalbook/whale-shark/)、[維基百科 アメリカマナティー](https://ja.wikipedia.org/wiki/%E3%82%A2%E3%83%A1%E3%83%AA%E3%82%AB%E3%83%9E%E3%83%8A%E3%83%86%E3%82%A3%E3%83%BC)、[維基百科 タイマイ](https://ja.wikipedia.org/wiki/%E3%82%BF%E3%82%A4%E3%83%9E%E3%82%A4)、[維基百科 ハンドウイルカ](https://ja.wikipedia.org/wiki/%E3%83%8F%E3%83%B3%E3%83%89%E3%82%A6%E3%82%A4%E3%83%AB%E3%82%AB)

### 西表島（`iriomote`）

特殊條件「山貓調查員」：看自動相機的照片和腳印，找出西表山貓

- 西表山貓的樣子:大小像家貓(身體五十到六十公分),深灰褐色,身上是一塊一塊的斑點,耳朵又圓又短、後面有白斑,眼睛周圍有白線,尾巴粗。
- 照片的對照組:家貓(條紋、尖耳朵、細尾巴)、琉球山豬(黑色、長鼻子)、白腹秧雞(臉和肚子是白色的鳥)、大冠鷲(頭後面有羽冠的褐色老鷹)。
- 腳印:貓科是圓圓的,一塊大肉墊加四個腳趾,走路時爪子會收起來,通常看不到爪印;山豬是兩片蹄印;鳥是細細的三叉形。
- 家貓和山貓的腳印很像,只看腳印分不出來,所以最後一步一定要看照片裡的耳朵後面和身上的斑點。
- 自動相機是真的調查方法,由島上的西表野生生物保護中心在做。照片用晚上或清晨的畫面。
- 只看照片和腳印,不追、不餵、不靠近山貓。

來源：

- 🟢 只有西表島有;大約一百隻;長相和家貓的不同（介紹、第 1 題、特殊條件）：[九州森林管理局 西表山貓](https://www.rinya.maff.go.jp/kyusyu/keikaku/hogorin/kisyousyu/iriomoteyamaneko.html)、[日本環境省 西表山貓](https://www.env.go.jp/nature/kisho/hogozoushoku/iriomoteyamaneko.html)、[日本觀光廳 西表山貓](https://www.mlit.go.jp/tagengo-db/en/R4-00494.html)
- 🟡 西表島九成是森林、紅樹林（介紹）：[維基百科 西表島](https://ja.wikipedia.org/wiki/%E8%A5%BF%E8%A1%A8%E5%B3%B6)
- 🟢 能抓的動物少,所以吃七十多種;會游泳潛水（第 2 題）：[日本觀光廳 西表山貓](https://www.mlit.go.jp/tagengo-db/en/R4-00494.html)、[維基百科 イリオモテヤマネコ](https://ja.wikipedia.org/wiki/%E3%82%A4%E3%83%AA%E3%82%AA%E3%83%A2%E3%83%86%E3%83%A4%E3%83%9E%E3%83%8D%E3%82%B3)
- 🟡 紅樹林的呼吸根和支柱根（第 3 題）：[維基百科 マングローブ](https://ja.wikipedia.org/wiki/%E3%83%9E%E3%83%B3%E3%82%B0%E3%83%AD%E3%83%BC%E3%83%96)、[維基百科 ヤエヤマヒルギ](https://ja.wikipedia.org/wiki/%E3%83%A4%E3%82%A8%E3%83%A4%E3%83%9E%E3%83%92%E3%83%AB%E3%82%AE)
- 🟡 銀葉樹的板根做船舵（第 4 題）：[維基百科 サキシマスオウノキ](https://ja.wikipedia.org/wiki/%E3%82%B5%E3%82%AD%E3%82%B7%E3%83%9E%E3%82%B9%E3%82%AA%E3%82%A6%E3%83%8E%E3%82%AD)
- 🟡 由布島和西表島中間的海很淺,坐水牛車（第 5 題）：[維基百科 由布島](https://ja.wikipedia.org/wiki/%E7%94%B1%E5%B8%83%E5%B3%B6)
- 🟢 動物用的隧道;夜間清晨容易發生車禍;自動相機調查（第 6 題、特殊條件）：[日本環境省 西表山貓交通事故的通知](https://kyushu.env.go.jp/okinawa/pre_2012/0406a.html)、[維基百科 イリオモテヤマネコ](https://ja.wikipedia.org/wiki/%E3%82%A4%E3%83%AA%E3%82%AA%E3%83%A2%E3%83%86%E3%83%A4%E3%83%9E%E3%83%8D%E3%82%B3)
- 🟡 貓科會收爪子;山豬、白腹秧雞、大冠鷲的樣子（特殊條件）：[維基百科 ネコ科](https://ja.wikipedia.org/wiki/%E3%83%8D%E3%82%B3%E7%A7%91)、[維基百科 リュウキュウイノシシ](https://ja.wikipedia.org/wiki/%E3%83%AA%E3%83%A5%E3%82%A6%E3%82%AD%E3%83%A5%E3%82%A6%E3%82%A4%E3%83%8E%E3%82%B7%E3%82%B7)、[維基百科 シロハラクイナ](https://ja.wikipedia.org/wiki/%E3%82%B7%E3%83%AD%E3%83%8F%E3%83%A9%E3%82%AF%E3%82%A4%E3%83%8A)、[維基百科 カンムリワシ](https://ja.wikipedia.org/wiki/%E3%82%AB%E3%83%B3%E3%83%A0%E3%83%AA%E3%83%AF%E3%82%B7)

### 奄美大島（`amami`）

特殊條件「黑兔守護員」：晚上慢慢開車，看到奄美黑兔就停下來等牠過

- 真實的規則(三太郎線):晚上要先預約,每三十分鐘只讓一台車進去,每小時最多開十公里。
- 看到黑兔的順序:①慢慢開 ②路邊有黑影就先停車 ③在車上安靜等,不按喇叭、不用力關車門、不追 ④等牠走進草叢 ⑤再慢慢開。
- 黑兔的樣子:全身黑褐色,耳朵很短(大約四公分)、眼睛小、腳短、爪子長。不要畫成長耳朵的家兔。
- 出現的時間是晚上;路上也會有青蛙和水窪,也要繞過去。
- 黑兔在德之島也有,所以文字寫「全世界只有奄美大島和德之島有」,不要寫「只有這裡才有」。

來源：

- 🟡 森林、紅樹林;黑兔只在奄美大島和德之島;長相（介紹、特殊條件）：[維基百科 奄美大島](https://ja.wikipedia.org/wiki/%E5%A5%84%E7%BE%8E%E5%A4%A7%E5%B3%B6)、[維基百科 アマミノクロウサギ](https://ja.wikipedia.org/wiki/%E3%82%A2%E3%83%9E%E3%83%9F%E3%83%8E%E3%82%AF%E3%83%AD%E3%82%A6%E3%82%B5%E3%82%AE)
- 🟢 黑兔晚上活動（介紹、第 3 題）：[奄美野生生物保護中心 三太郎線](https://kyushu.env.go.jp/okinawa/awcc/tourism-management-about-santarou.html)、[維基百科 アマミノクロウサギ](https://ja.wikipedia.org/wiki/%E3%82%A2%E3%83%9E%E3%83%9F%E3%83%8E%E3%82%AF%E3%83%AD%E3%82%A6%E3%82%B5%E3%82%AE)
- 🟡 和大陸分開,留下特有的動物;二〇二一年世界自然遺產（第 1 題）：[維基百科 奄美大島](https://ja.wikipedia.org/wiki/%E5%A5%84%E7%BE%8E%E5%A4%A7%E5%B3%B6)、[奄美野生生物保護中心 三太郎線](https://kyushu.env.go.jp/okinawa/awcc/tourism-management-about-santarou.html)
- 🟡 媽媽餵完奶把洞口塞住（第 2 題）：[維基百科 アマミノクロウサギ](https://ja.wikipedia.org/wiki/%E3%82%A2%E3%83%9E%E3%83%9F%E3%83%8E%E3%82%AF%E3%83%AD%E3%82%A6%E3%82%B5%E3%82%AE)
- 🟢 夜間規則:每小時十公里、預約、安靜觀察（第 3 題、特殊條件）：[日本環境省 三太郎線的夜間規則](https://kyushu.env.go.jp/okinawa/pre_2021/post_155.html)、[奄美市 三太郎線的夜間規則](https://www.city.amami.lg.jp/pjsenryaku/nature/santarou201119.html)、[日本環境省 減少路殺](https://kyushu.env.go.jp/blog/page_00144.html)
- 🟡 大島紬的泥染（第 4 題）：[維基百科 大島紬](https://ja.wikipedia.org/wiki/%E5%A4%A7%E5%B3%B6%E7%B4%AC)
- 🟡 奄美星空河豚的圓形巢（第 5 題）：[維基百科 アマミホシゾラフグ](https://ja.wikipedia.org/wiki/%E3%82%A2%E3%83%9E%E3%83%9F%E3%83%9B%E3%82%B7%E3%82%BE%E3%83%A9%E3%83%95%E3%82%B0)
- 🟡 雞飯淋雞湯,原本是招待官員的料理（第 6 題）：[維基百科 鶏飯](https://ja.wikipedia.org/wiki/%E9%B6%8F%E9%A3%AF)

### 琵琶湖（`biwako`）

特殊條件「琵琶湖拼圖師」：把湖的形狀拼好，看看像不像一把琵琶

- 湖的形狀:北邊的「北湖」又大又寬,像琵琶圓圓的肚子;南邊的「南湖」又小又窄,像琵琶的長脖子。整個湖從東北斜向西南。
- 最窄的地方有琵琶湖大橋,就是肚子和脖子的交界。
- 拼圖可以分成五到七塊:北湖的北、東、西、中間,最窄的地方(畫一座橋),南湖。北湖大約是南湖的十倍大。
- 湖上的三座島也可以當線索:竹生島(北邊)、多景島(東邊,彥根外海)、沖島(中間偏東,最大,有人住)。
- 拼好以後把一把琵琶疊上去比一比。名字由來的說法不只一種,像樂器是最多人說的;還有人說是因為水波聲像琵琶聲。

來源：

- 🟢 大約四百萬年的古老湖泊,有很多特有的魚和貝類（介紹、第 2 題）：[滋賀縣 琵琶湖的生物(一)](https://www.pref.shiga.lg.jp/biwakatsu/20519.html)、[維基百科 琵琶湖](https://ja.wikipedia.org/wiki/%E7%90%B5%E7%90%B6%E6%B9%96)
- 🟡 日本最大的湖,湖上有島;北湖和南湖、琵琶湖大橋（介紹、特殊條件）：[維基百科 琵琶湖](https://ja.wikipedia.org/wiki/%E7%90%B5%E7%90%B6%E6%B9%96)、[維基百科 琵琶湖(中文)](https://zh.wikipedia.org/zh-tw/%E7%90%B5%E7%90%B6%E6%B9%96)
- 🟢 名字來自樂器琵琶的形狀,和竹生島的弁才天（第 1 題、特殊條件）：[滋賀縣立圖書館 琵琶湖的名字](https://crd.ndl.go.jp/reference/entry/index.php?id=1000092717&page=ref_view)、[日本國土交通省 琵琶湖的名字](https://www.kkr.mlit.go.jp/biwako/aquabiwa/mail/2022/2022_11_29.html)
- 🟡 冬天的全層循環,又叫琵琶湖的深呼吸（第 3 題）：[維基百科 琵琶湖](https://ja.wikipedia.org/wiki/%E7%90%B5%E7%90%B6%E6%B9%96)
- 🟢 蘆葦叢是魚產卵、小魚長大的地方,也是鳥和昆蟲的家（第 4 題）：[滋賀縣 琵琶湖的生物(二)](https://www.pref.shiga.lg.jp/biwakatsu/20520.html)、[滋賀縣 似五郎鮒](https://www.pref.shiga.lg.jp/ippan/shigotosangyou/suisan/18670.html)、[日本國土交通省 琵琶湖的似五郎鮒](https://www.kkr.mlit.go.jp/biwako/aquabiwa/biwazu/41/01.html)
- 🟢 鮒壽司用鹽和飯發酵,能保存（第 5 題）：[日本國土交通省 琵琶湖的似五郎鮒](https://www.kkr.mlit.go.jp/biwako/aquabiwa/biwazu/41/01.html)、[維基百科 鮒寿司](https://ja.wikipedia.org/wiki/%E9%AE%92%E5%AF%BF%E5%8F%B8)
- 🟡 魞是箭頭形的網,把魚引進壺裡,主要抓香魚（第 6 題）：[滋賀縣立圖書館 琵琶湖的漁法](https://crd.ndl.go.jp/reference/modules/d3ndlcrdentry/index.php?page=ref_view&id=1000092512)

### 下關關門海峽（`shimonoseki`）

特殊條件「關門海峽船長」：看懂潮水的方向，把船從下關開到九州

- 潮水的規則:漲潮時往西流,退潮時往東流;大約每六個小時換一次方向,一天換四次。最窄的地方叫「早鞆瀨戶」,最快大約十節(每小時十八公里多)。
- 電光板的看法:第一個是方向(E 往東、W 往西),第二個是速度(數字越大越快),第三個是箭頭(↑ 會變快、↓ 會變慢)。例如「W、8、↑」就是往西流、八節、還會更快。
- 方位:下關在北邊,九州的門司在南邊;往東是瀨戶內海,往西是日本海。
- 走法:水往東流,船會被推向東邊,所以船頭要偏西一點;水往西流就偏東一點。這樣才會剛好到對岸的門司。
- 要讓路給從東西方向通過的大貨船。被水沖偏了就再調整方向,沒有失敗。
- 畫面可以有關門橋(很長的吊橋)、巖流島、電光板。

來源：

- 🟢 海峽在本州和九州中間、最窄六百五十公尺、潮水一天換四次方向（介紹、特殊條件）：[日本國土交通省 關門航路](https://www.pa.qsr.mlit.go.jp/kanmon/about/index_kaikyou.html)、[維基百科 関門海峡](https://ja.wikipedia.org/wiki/%E9%96%A2%E9%96%80%E6%B5%B7%E5%B3%A1)
- 🟡 下關在本州最西邊、河豚集散地（介紹、第 5 題）：[維基百科 下関市](https://ja.wikipedia.org/wiki/%E4%B8%8B%E9%96%A2%E5%B8%82)
- 🟢 兩邊漲退潮高低不同,每六小時換方向（第 1 題）：[日本國土交通省 關門航路](https://www.pa.qsr.mlit.go.jp/kanmon/about/index_kaikyou.html)、[日本觀光廳 關門海峽的潮水](https://www.mlit.go.jp/tagengo-db/en/R5-00689.html)
- 🟢 電光板顯示方向、速度、變快或變慢（第 2 題、特殊條件）：[日本海上保安廳 潮流信號所](https://www6.kaiho.mlit.go.jp/kanmon/info/others/tidal_station/tidal-station.htm)、[維基百科 関門海峡](https://ja.wikipedia.org/wiki/%E9%96%A2%E9%96%80%E6%B5%B7%E5%B3%A1)
- 🟡 走路的海底隧道,大約十五分鐘,中間有縣界（第 3 題）：[維基百科 関門トンネル_(国道2号)](https://ja.wikipedia.org/wiki/%E9%96%A2%E9%96%80%E3%83%88%E3%83%B3%E3%83%8D%E3%83%AB_%28%E5%9B%BD%E9%81%932%E5%8F%B7%29)
- 🟡 河豚吸水把身體變成兩倍以上;處理要執照（第 4 題）：[維基百科 フグ](https://ja.wikipedia.org/wiki/%E3%83%95%E3%82%B0)、[維基百科 フグ料理](https://ja.wikipedia.org/wiki/%E3%83%95%E3%82%B0%E6%96%99%E7%90%86)
- 🟡 河豚的念法和「福」同音(說法之一)（第 5 題）：[維基百科 フグ料理](https://ja.wikipedia.org/wiki/%E3%83%95%E3%82%B0%E6%96%99%E7%90%86)
- 🟡 巖流島原名船島,名字來自小次郎的稱號;島上有兩人的銅像（第 6 題）：[維基百科 巌流島](https://ja.wikipedia.org/wiki/%E5%B7%8C%E6%B5%81%E5%B3%B6)

### 平泉中尊寺（`hiraizumi`）

特殊條件「金箔師傅」：把一片木雕貼滿金箔，一格都不漏

- 步驟:木雕先塗一層黑色的漆 → 趁漆還有黏性時,把金箔一張一張輕輕放上去 → 用軟刷子壓平、刷掉多的碎片。漆就是黏金箔的膠水。
- 金色堂真的是這樣做的:從外面的走廊到屋簷,裡裡外外都塗黑漆、貼金箔。
- 金箔很薄,一吹就飛,所以動作要輕;不能用手指抓,要用夾子。方形的金箔要稍微疊在一起,才不會露出黑色的縫。
- 木雕的圖案可以用寶相華(像大朵的花和捲捲的藤蔓),金色堂裡的柱子就有用貝殼薄片鑲成的這種花紋。
- 漏掉的格子會看到黑色,再補一片就好,不扣分。
- 現在的介紹是對的(一一二四年建成,距今大約九百年)。補充:金色堂現在在另一間水泥做的保護建築裡面,隔著玻璃看,不是直接露在樹林裡。
- 🟡「趁漆還黏的時候貼、用軟刷子壓、要用夾子、稍微重疊」是金箔工藝的一般做法,這次沒有另外打開出處。

來源：

- 🟢 內外都塗黑漆、貼金箔;寶相華螺鈿花紋（特殊條件）：[日本文化廳 文化遺產線上 中尊寺金色堂](https://online.bunka.go.jp/heritages/detail/199039)、[維基百科 中尊寺金色堂](https://ja.wikipedia.org/wiki/%E4%B8%AD%E5%B0%8A%E5%AF%BA%E9%87%91%E8%89%B2%E5%A0%82)
- 🟡 一一二四年建成;現在在鋼筋混凝土的覆堂裡,用玻璃隔開（特殊條件）：[維基百科 中尊寺金色堂](https://ja.wikipedia.org/wiki/%E4%B8%AD%E5%B0%8A%E5%AF%BA%E9%87%91%E8%89%B2%E5%A0%82)、[維基百科 中尊寺](https://ja.wikipedia.org/wiki/%E4%B8%AD%E5%B0%8A%E5%AF%BA)

### 會津鶴城（`aizu`）

特殊條件「紅瓦師傅」：把紅色的瓦片，鋪滿鶴城的屋頂

- 顏色:瓦片是紅褐色(偏深的磚紅色),牆是白色。遠看像鶴:白色的羽毛、紅色的頭頂。
- 屋頂有五層,從最下面的大屋頂往上,越高越小。每一層由屋簷往上鋪,上面一片壓住下面一片的邊緣,雨水才不會流進去。
- 為什麼用紅瓦:瓦的表面有一層含鐵的釉藥,燒好就變成紅色;會津冬天很冷、雪很多,這種瓦不容易凍裂。
- 時間:以前的城在明治時代拆掉,現在的天守閣是 1965 年重建的;那時用灰黑色的瓦,2011 年才換回江戶時代末期的紅瓦。可以做成「把灰黑色的瓦換成紅瓦」。

來源：

- 🟢 白牆紅瓦像鶴;1965 年重建、2011 年由灰(黑)瓦換成紅瓦（特殊條件）：[日本觀光廳 多語解說 鶴城(英文)](https://www.mlit.go.jp/tagengo-db/en/R4-00497.html)、[維基百科 若松城](https://ja.wikipedia.org/wiki/%E8%8B%A5%E6%9D%BE%E5%9F%8E)
- 🟡 紅瓦在會津的寒冷氣候也不易裂（特殊條件）：[福島縣 鶴ヶ城篇](https://www.pref.fukushima.lg.jp/site/movie-now/ch-shitte-tsurugajyo.html)

### 水戶偕樂園（`kairakuen`）

特殊條件「賞梅專家」：看花瓣和花梗，分清楚梅花和櫻花

- 分成兩組:梅花、櫻花。先看花瓣,再看花梗。
- 梅花:①花瓣前端圓圓的,沒有缺口;②花梗很短,花好像直接貼在樹枝上;③香味很濃;④比較早開(大約一月底到四月)。
- 櫻花:①花瓣前端有一個小缺口(像愛心);②花梗長長的,花會從樹枝垂下來;③一個地方常常長出好幾朵;④香味很淡;⑤比較晚開(大約三月中到四月)。
- 不要用顏色分:梅花和櫻花都有白色和粉紅色。
- 這是「一般的品種」,有些重瓣品種不容易分,圖請畫單瓣的五片花瓣。
- 偕樂園最有名的是梅林,開場可以放梅林,再混進幾張櫻花的卡片。現在的介紹沒有錯。

來源：

- 🟢 花瓣前端:梅圓、櫻有缺口;花梗:梅短、櫻長（特殊條件）：[北海道 ウメ](https://www.pref.hokkaido.lg.jp/kn/tkn/hana/flower/hk003.html)、[日本兒童教育專門學校 桜と梅と桃の違い](https://jje.ac.jp/news/23727/)、[維基百科 サクラ](https://ja.wikipedia.org/wiki/%E3%82%B5%E3%82%AF%E3%83%A9)
- 🟡 香味和開花時間（特殊條件）：[日本農林水產省 日本の桜の歴史](https://www.maff.go.jp/j/pr/aff/2303/spe1_02.html)
- 🟡 偕樂園是日本三名園之一,以梅林聞名（特殊條件）：[維基百科 偕楽園](https://ja.wikipedia.org/wiki/%E5%81%95%E6%A5%BD%E5%9C%92)

### 草津溫泉湯畑（`kusatsu`）

特殊條件「攪溫泉好手」：跟著節奏，用長木板攪動熱水，讓它變涼

- 為什麼要攪:溫泉剛流出來大約五十到九十度,太燙不能泡;加冷水會變淡,所以用長木板攪動讓它變涼。
- 這個動作叫「湯揉」(湯もみ),大家一邊唱草津節,一邊照節奏攪。
- 現在介紹裡的「湧出的熱水量是日本第一」是對的(每分鐘三萬兩千公升以上,自然湧出)。

來源：

- 🟢 用木板攪溫泉降溫(湯もみ);自然湧出量日本第一（特殊條件）：[日本國土交通省 草津溫泉](https://www.mlit.go.jp/tagengo-db/H30-00374.html)、[維基百科 草津温泉](https://ja.wikipedia.org/wiki/%E8%8D%89%E6%B4%A5%E6%B8%A9%E6%B3%89)

### 川越小江戶（`kawagoe`）

特殊條件「時之鐘報時員」：看懂時鐘，幫時之鐘敲對 3 次時間

- 真的報時時間,一天四次:早上 6 點、中午 12 點、下午 3 點、傍晚 6 點。遊戲從這四個裡選三個,時鐘的指針要對。
- 指針:6 點 = 時針指 6、分針指 12;12 點 = 兩根都指 12;3 點 = 時針指 3、分針指 12。四個時間分針都指 12,所以重點是看時針;想難一點,可以混進 2 點半、5 點半這種還沒到的時間。
- 早上 6 點和傍晚 6 點的時針一樣,要用天空的顏色分辨(日出、夕陽)。
- 鐘塔的樣子:木頭做的三層塔,高 16 公尺,下面可以走過去,鐘掛在最上面,深褐色。鐘塔上沒有時鐘面,時鐘請畫在旁邊的卡片上。
- 以前是有人看時間敲鐘,現在是機器自動敲。敲幾下沒有查到,不要寫「幾點就敲幾下」是真的規矩。
- 現在的鐘塔是第四代,大火以後在 1894 年重建;「約四百年前開始報時」是指最早那一座,介紹沒有錯。

來源：

- 🟡 一天四次的時間;三層、16 公尺;以前人敲、現在自動（特殊條件）：[維基百科 時の鐘_(川越市)](https://ja.wikipedia.org/wiki/%E6%99%82%E3%81%AE%E9%90%98_%28%E5%B7%9D%E8%B6%8A%E5%B8%82%29)、[Wikipedia Time Bell Tower](https://en.wikipedia.org/wiki/Time_Bell_Tower)

### 成田山新勝寺（`narita`）

特殊條件「參道尋店人」：照線索，在老店街找到 4 家店

- 參道:從車站到新勝寺大約 800 公尺,兩旁是江戶時代風格的木造老店。下面 4 種店都是真的常見的店,不要寫真實店名。
- ①鰻魚飯店。線索:「門口聞得到甜甜的醬油香,師傅正在烤長長的魚」。原因:以前的人走好幾天來拜拜,店家用附近河裡和沼澤的鰻魚,幫客人補充體力。
- ②羊羹店。線索:「用紅豆做的,一條一條,切成厚片,甜甜的」。
- ③醬菜店(鐵砲漬)。線索:「把瓜的中間挖空,像一根大砲管,裡面塞進用紫蘇葉包的青辣椒」。
- ④藥店。線索:「以前走路來拜拜的人,會在這裡買藥帶在路上」。
- 容易混的店(當錯的選項):茶葉店、木頭玩具店(這兩種是遊戲自己加的,沒有查證)。
- 街上還找得到十二生肖的石像,可以當路標。現在的介紹沒有錯。

來源：

- 🟢 800 公尺的參道、餐廳、點心店、藥店、土產店;生肖像（特殊條件）：[日本觀光廳 成田山表參道](https://www.mlit.go.jp/tagengo-db/H30-00442.html)、[日本觀光廳 成田山表參道(全體)](https://www.mlit.go.jp/tagengo-db/H30-00422.html)、[維基百科 成田市](https://ja.wikipedia.org/wiki/%E6%88%90%E7%94%B0%E5%B8%82)
- 🟢 鰻魚、羊羹、鐵砲漬是名產;鰻魚給走路來的人補體力（特殊條件）：[日本觀光廳 Local Narita Cuisine](https://www.mlit.go.jp/tagengo-db/en/H30-00444.html)、[維基百科 川豊](https://ja.wikipedia.org/wiki/%E5%B7%9D%E8%B1%8A)、[維基百科 成田市](https://ja.wikipedia.org/wiki/%E6%88%90%E7%94%B0%E5%B8%82)

### 佐渡島朱鷺之森（`sado`）

特殊條件「朱鷺回來了」：照順序，看大家怎麼讓朱鷺飛回天空

- 正確的順序(六步,太多可以拿掉第三步):
- 一、一九八一年,把野外最後五隻朱鷺帶進佐渡的保護中心照顧。
- 二、一九九九年,中國送來一對朱鷺「友友」和「洋洋」,同一年生下寶寶「優優」,是日本第一次在保護中心成功養出小朱鷺。
- 三、大家整理稻田,讓田裡有青蛙、泥鰍、蚯蚓可以吃,旁邊的樹林可以築巢。
- 四、二〇〇七年開始,在大籠子裡練習飛、找食物、習慣人的活動,一次大約三個月。
- 五、二〇〇八年,十隻朱鷺第一次放飛到佐渡的天空。
- 六、二〇一二年,放飛的朱鷺在野外生下寶寶。
- 第三步是一直在做的事,沒有固定的年份;如果要排,放在「放飛」前面。
- 看朱鷺要離得遠遠的、小聲,牠很膽小,嚇到就會飛走。
- 現在的介紹沒有錯。二〇二六年五月,石川縣也開始放飛朱鷺,不要寫「只有佐渡才有」。

來源：

- 🟢 一九九九年優優誕生、二〇〇八年開始放飛、二〇二六年石川縣放飛（特殊條件）：[日本環境省 朱鷺](https://www.env.go.jp/nature/kisho/hogozoushoku/toki.html)、[石川縣 朱鷺回到野外](https://www.pref.ishikawa.lg.jp/sizen/toki/toki-douga-yaseihukkihen.html)、[維基百科 トキ](https://ja.wikipedia.org/wiki/%E3%83%88%E3%82%AD)
- 🟡 一九八一年帶走最後五隻、二〇〇七年開始練習（特殊條件）：[維基百科 トキ](https://ja.wikipedia.org/wiki/%E3%83%88%E3%82%AD)
- 🟢 練習的內容、田裡的食物、二〇一二年野外的寶寶、遠遠看（特殊條件）：[石川縣 朱鷺回到野外](https://www.pref.ishikawa.lg.jp/sizen/toki/toki-douga-yaseihukkihen.html)、[維基百科 トキ](https://ja.wikipedia.org/wiki/%E3%83%88%E3%82%AD)

### 立山黑部雪之大谷（`toyama`）

特殊條件「雪壁測量員」：用巴士當尺，量出雪壁有幾輛巴士那麼高

- 雪壁的高度:每年不同,大約十五到二十公尺,雪多的年份可以到二十公尺。
- 巴士的高度:觀光巴士大約三點三到三點六公尺,遊戲可以用「一輛大約三點六公尺」。
- 答案:十八公尺的雪壁,大約是五輛巴士疊起來(三點六乘以五等於十八)。疊的時候最上面那輛剛好和雪壁頂端差不多高。
- 雪壁的樣子:幾乎垂直,有一層一層淡淡的橫線;中間的路有巴士在走,旁邊有給人走的路。
- 為什麼這麼高:這裡在山的背風面,風把雪都吹過來堆在一起;再用機器把路挖出來,兩邊就變成牆。
- 看得到的時間大約是四月中到六月;挖路從三月左右開始,用衛星定位找到雪底下的路。
- 現在的介紹有錯:「最高可以到十幾公尺」應該是「最高可以到二十公尺左右」;另外「立山黑部」是一條穿過高山的觀光路線,不是一座山的名字。

來源：

- 🟢 雪壁高度最高約二十公尺（特殊條件）：[維基百科 立山黒部アルペンルート](https://ja.wikipedia.org/wiki/%E7%AB%8B%E5%B1%B1%E9%BB%92%E9%83%A8%E3%82%A2%E3%83%AB%E3%83%9A%E3%83%B3%E3%83%AB%E3%83%BC%E3%83%88)、[日本觀光廳 立山](https://www.mlit.go.jp/tagengo-db/en/R5-00485.html)
- 🟡 風把雪吹來堆積;三月開始挖路;路線的說明（特殊條件）：[維基百科 立山黒部アルペンルート](https://ja.wikipedia.org/wiki/%E7%AB%8B%E5%B1%B1%E9%BB%92%E9%83%A8%E3%82%A2%E3%83%AB%E3%83%9A%E3%83%B3%E3%83%AB%E3%83%BC%E3%83%88)
- 🟡 觀光巴士的高度（特殊條件）：[維基百科 ハイデッカー](https://ja.wikipedia.org/wiki/%E3%83%8F%E3%82%A4%E3%83%87%E3%83%83%E3%82%AB%E3%83%BC)

### 福井恐龍博物館（`fukui`）

特殊條件「化石挖掘隊」：用小刷子清出化石，拼成一隻恐龍

- 拼的恐龍用「福井盜龍」:在勝山挖到,是日本第一隻拼出全身骨架的肉食恐龍,身長大約四到五公尺,用兩隻後腳走路。
- 拼圖的部位:頭骨、脖子和背骨、肋骨、兩隻前手(有又大又彎的爪子)、兩隻後腳、長尾巴。大爪子長在「手」上,以前的科學家也曾經以為是腳上的,可以做成小提示。
- 真實的步驟:在岩石裡找到化石 → 連石頭一起帶回去 → 用細針和刷子一點一點清掉旁邊的石頭和沙 → 塗保護的東西 → 做成複製品 → 照順序拼起來。
- 只用刷子清不掉硬石頭,遊戲可以先用小工具敲掉大塊,再用刷子刷沙。
- 也可以換成吃植物的「福井龍」,身長大約四點七公尺,頭骨保存得很好。
- 現在的介紹沒有錯;館裡的全身骨架有五十具左右,其中十具用的是真的化石。

來源：

- 🟢 勝山是日本有名的恐龍化石產地,一九八九年開始正式調查（特殊條件）：[日本文化廳 勝山恐龍化石群](https://online.bunka.go.jp/heritages/detail/440666)、[維基百科 福井県立恐竜博物館](https://ja.wikipedia.org/wiki/%E7%A6%8F%E4%BA%95%E7%9C%8C%E7%AB%8B%E6%81%90%E7%AB%9C%E5%8D%9A%E7%89%A9%E9%A4%A8)
- 🟡 福井盜龍的大小、爪子、第一隻復原的肉食恐龍（特殊條件）：[維基百科 フクイラプトル](https://ja.wikipedia.org/wiki/%E3%83%95%E3%82%AF%E3%82%A4%E3%83%A9%E3%83%97%E3%83%88%E3%83%AB)
- 🟡 福井龍的大小和頭骨;骨架的數量（特殊條件）：[維基百科 フクイサウルス](https://ja.wikipedia.org/wiki/%E3%83%95%E3%82%AF%E3%82%A4%E3%82%B5%E3%82%A6%E3%83%AB%E3%82%B9)、[維基百科 福井県立恐竜博物館](https://ja.wikipedia.org/wiki/%E7%A6%8F%E4%BA%95%E7%9C%8C%E7%AB%8B%E6%81%90%E7%AB%9C%E5%8D%9A%E7%89%A9%E9%A4%A8)
- 🟢 用細針、刷子清理化石,再做複製品（特殊條件）：[岡山理科大學 清理化石體驗](https://www.ous.ac.jp/topics/detail.php?id=3325&cat=6)、[東北大學博物館 清理鯨魚化石](https://www.museum.tohoku.ac.jp/research_intro/special/whale.html)

### 牧之原茶園（`makinohara`）

特殊條件「採茶好手」：只採最上面的嫩葉，裝滿一籃

- 要採的:最上面還沒打開的尖尖嫩芽,加上下面兩片小嫩葉,叫做「一芯二葉」。顏色是亮亮的淺綠色,摸起來軟軟的,輕輕一折就斷。
- 不要採的:下面深綠色、又厚又硬的老葉子,還有樹枝。
- 採錯只要說「這片太老了,留給茶樹」,不扣分。
- 採茶的季節:第一次在四月中到五月上旬,叫「新茶」,最嫩最香;夏天還會再採一、兩次。
- 現在大部分是用機器採,手採的比較少、比較珍貴。
- 現在的介紹沒有錯:牧之原從明治初年開始大規模種茶,到現在一百五十多年。當時來開墾的是失去工作的武士,後來由附近的農民接著做。

來源：

- 🟢 一芯二葉的採法（特殊條件）：[日本農林水產省 從茶園到好喝的茶](https://www.maff.go.jp/j/pr/aff/2204/spe1_02.html)、[中村學園大學 採茶體驗](https://www.nakamura-u.ac.jp/jc_nutrition_topics/12361/)
- 🟡 採茶的季節、用機器和用手採（特殊條件）：[日本農林水產省 從茶園到好喝的茶](https://www.maff.go.jp/j/pr/aff/2204/spe1_02.html)
- 🟢 牧之原開墾種茶的歷史（特殊條件）：[日本關東農政局 牧之原台地開發的歷史](https://www.maff.go.jp/kanto/nouson/sekkei/kokuei/nishikan/makinohara/rekishi.html)、[維基百科 牧之原台地](https://ja.wikipedia.org/wiki/%E7%89%A7%E4%B9%8B%E5%8E%9F%E5%8F%B0%E5%9C%B0)

### 白川鄉合掌村（`shirakawago`）

特殊條件「合掌屋頂師」：試試不同的斜度，找到雪會自己滑下來的屋頂

- 第一種「平平的屋頂」:雪一直堆在上面,越來越重,不行。
- 第二種「有一點斜(大約二、三十度)」:雪滑得很慢,還是堆很多,不行。
- 第三種「很斜(大約四十五到六十度)」:雪比較容易自己滑下來,答對。真的合掌屋就在這個範圍。
- 理由:白川鄉的雪很多、很重,屋頂陡,雪和雨水都比較不會停在上面。
- 另一個好處:屋頂高,裡面可以隔成二到四層,以前拿來養蠶寶寶。
- 屋頂是用乾草(茅草)一束一束鋪的,幾十年要換一次,全村的人一起幫忙。
- 不要寫「完全不用鏟雪」:雪太多時還是要有人清理。
- 現在的介紹沒有錯。二、三十度那一組是遊戲的簡化,不是查到的數字。

來源：

- 🟢 陡屋頂讓雪滑下來（特殊條件）：[日本觀光廳 合掌造的看點](https://www.mlit.go.jp/tagengo-db/R5-00143.html)、[日本觀光廳 合掌造民家](https://www.mlit.go.jp/tagengo-db/R2-00128.html)、[白川村 什麼是合掌造](https://www.vill.shirakawa.lg.jp/1231.htm)、[維基百科 合掌造り](https://ja.wikipedia.org/wiki/%E5%90%88%E6%8E%8C%E9%80%A0%E3%82%8A)
- 🟡 屋頂斜度四十五到六十度;雪多時還是要清（特殊條件）：[維基百科 合掌造り](https://ja.wikipedia.org/wiki/%E5%90%88%E6%8E%8C%E9%80%A0%E3%82%8A)
- 🟢 屋頂裡養蠶,分成二到四層;全村一起換屋頂（特殊條件）：[白川村 什麼是合掌造](https://www.vill.shirakawa.lg.jp/1231.htm)、[日本觀光廳 合掌造的看點](https://www.mlit.go.jp/tagengo-db/R5-00143.html)、[維基百科 合掌造り](https://ja.wikipedia.org/wiki/%E5%90%88%E6%8E%8C%E9%80%A0%E3%82%8A)

### 伊勢神宮（`ise`）

特殊條件「二十年一次」：照順序，幫忙把神宮的建築重新蓋好

- 排的順序:一、到山裡砍檜木;二、大家一起用繩子把木頭拉進神宮(御木曳);三、把柱子立起來;四、裝上屋頂最高的橫木(上棟);五、用萱草鋪屋頂;六、在新房子四周鋪上白色石頭(御白石持);七、晚上把神請到新房子(遷御)。遊戲可以只用其中五步。
- 房子的樣子:沒有塗油漆的檜木、柱子直接插進土裡、厚厚的萱草屋頂。
- 兩塊一樣大的地並排,每二十年輪流蓋,所以新房子蓋在舊房子旁邊。
- 為什麼二十年:有好幾種說法,其中一種是老師傅可以把技術教給年輕人;柱子插在土裡、草屋頂,也比較容易壞。
- 舊木頭不丟掉:最粗的柱子會改做宇治橋兩頭的鳥居,再用二十年。
- 第七步是很莊嚴的儀式,文字要尊重,不要搞笑。

來源：

- 🟢 每二十年重建、兩塊地輪流、檜木和萱草屋頂、傳承技術、舊木頭再利用（特殊條件）：[日本國土交通省 遷宮和技術傳承](https://www.mlit.go.jp/hakusyo/mlit/h25/hakusho/h26/html/n1233c20.html)、[維基百科 神宮式年遷宮](https://ja.wikipedia.org/wiki/%E7%A5%9E%E5%AE%AE%E5%BC%8F%E5%B9%B4%E9%81%B7%E5%AE%AE)
- 🟢 大家一起拉木頭的御木曳（特殊條件）：[日本文化廳 御木曳](https://www.dentou-hasshin.bunka.go.jp/search/698.html)、[維基百科 神宮式年遷宮](https://ja.wikipedia.org/wiki/%E7%A5%9E%E5%AE%AE%E5%BC%8F%E5%B9%B4%E9%81%B7%E5%AE%AE)
- 🟡 立柱、上棟、鋪屋頂、鋪白石、遷御的先後（特殊條件）：[維基百科 神宮式年遷宮](https://ja.wikipedia.org/wiki/%E7%A5%9E%E5%AE%AE%E5%BC%8F%E5%B9%B4%E9%81%B7%E5%AE%AE)

### 鳴門漩渦（`naruto`）

特殊條件「漩渦觀測員」：看懂潮水的時間，等到最大的漩渦

- 潮水的時間:滿潮和退潮大約每六小時換一次。滿潮、退潮的前後一個半小時,漩渦最好看。
- 玩法建議:畫一個潮水時鐘,指針走到「滿潮」或「退潮」附近時漩渦變大,走到兩個中間時漩渦變小。等到最大的時候按一下就過關,沒按到就再等下一次。
- 什麼時候特別大:新月和滿月的大潮,尤其是春天和秋天。遊戲可以畫月亮當線索,但是不要規定要哪一天。
- 為什麼有漩渦:海峽兩邊的水位可以差到一點五公尺,水從高的一邊衝到低的一邊;中間流得快、靠岸邊流得慢,快慢交界的地方就捲出漩渦。
- 大小:大的直徑有十五公尺以上;一個漩渦只轉幾十秒就消失,會一直有新的出現。
- 順著水流看,右邊的漩渦往右轉,左邊的往左轉。
- 在橋上的步道「渦之道」或觀潮船上看。

來源：

- 🟢 滿潮、退潮前後一個半小時最好看;春秋大潮較大（特殊條件）：[德島縣 漩渦什麼時候好看](https://www.pref.tokushima.lg.jp/FAQ/docs/00014199/)、[鳴門市 鳴門漩渦](https://www.city.naruto.lg.jp/docs/2024042503686/)、[維基百科 鳴門の渦潮](https://ja.wikipedia.org/wiki/%E9%B3%B4%E9%96%80%E3%81%AE%E6%B8%A6%E6%BD%AE)
- 🟢 水位差、快慢水流交界產生漩渦;大小和時間（特殊條件）：[鳴門市 鳴門漩渦](https://www.city.naruto.lg.jp/docs/2024042503686/)、[德島縣 為什麼有漩渦](https://www.pref.tokushima.lg.jp/FAQ/docs/00028837/)

### 高松栗林公園（`takamatsu`）

特殊條件「松樹造型師」：幫松樹修剪出自己喜歡的形狀

- 公園裡大約有一千四百棵松樹,其中約一千棵由專門的園丁定期修剪。
- 有名的形狀可以當範本:一、箱松:遠遠看像一個長長的箱子;二、鶴龜松:一百多顆石頭排成烏龜,背上的黑松像站著的仙鶴;三、根上五葉松:粗粗的樹根露在地面上。
- 修剪的方法:春天到初夏,把新長出來的嫩芽(日文叫「綠」)用手指折掉或剪短,留長留短可以決定樹的形狀。
- 玩法建議:每一團枝葉可以剪成方的、圓的、扁平的雲,沒有對錯,剪完取一個名字。
- 松樹要很多年才能長成這個樣子,文字可以寫「園丁一代接一代照顧」。
- 真的公園裡只能看,不能自己剪樹。

來源：

- 🟢 一千四百棵松樹,約一千棵由園丁修剪;箱松、鶴龜松的樣子（特殊條件）：[日本觀光廳 栗林公園和松樹](https://www.mlit.go.jp/tagengo-db/R2-01860.html)、[香川縣 造園工作](https://www.pref.kagawa.lg.jp/jinjii/saiyou/job/garden-6.html)
- 🟡 摘嫩芽決定松樹形狀（特殊條件）：[維基百科 みどり摘み](https://ja.wikipedia.org/wiki/%E3%81%BF%E3%81%A9%E3%82%8A%E6%91%98%E3%81%BF)

### 吉野里歷史公園（`yoshinogari`）

特殊條件「古村落建築師」：把房子、倉庫、壕溝放回對的位置

- 位置一、壕溝和木柵:圍在整個村子的最外面,溝挖成V字形,外溝大約二點五公里長。村子裡面還有兩個小區,也用溝圍起來。
- 位置二、北邊的小區(北內郭):最重要的地方,有兩層溝和只有一個的出入口,裡面有很高的大房子(祭祀用)和瞭望台。
- 位置三、南邊的小區(南內郭):地位高的人住的地方,大多是半地下的茅草房子(豎穴住居),出入口旁邊有瞭望台。
- 位置四、倉庫(高床倉庫):在南邊小區的西側,一大群腳很高的房子,旁邊可能是交換東西的市場。
- 每一種的理由:壕溝和木柵=保護村子;瞭望台=看有沒有人來;高腳倉庫=不怕潮溼和老鼠,用來放稻米;半地下的房子=住人。
- 拼圖可以簡化成四樣:外面一圈壕溝、中間的住家、西邊的高腳倉庫、出入口旁的瞭望台。
- 房子的用途有些是考古學家推測的,文字可以寫「應該是」。

來源：

- 🟢 北內郭、南內郭、西側倉庫群、瞭望台、壕溝的位置和用途（特殊條件）：[佐賀縣 遺跡的復原](https://www.pref.saga.lg.jp/kiji0031327/index.html)、[佐賀縣 吉野里遺跡](https://www.pref.saga.lg.jp/kiji0031321/index.html)、[維基百科 吉野ヶ里遺跡](https://ja.wikipedia.org/wiki/%E5%90%89%E9%87%8E%E3%83%B6%E9%87%8C%E9%81%BA%E8%B7%A1)
- 🟡 高腳倉庫防潮、防老鼠（特殊條件）：[維基百科 高床式倉庫](https://ja.wikipedia.org/wiki/%E9%AB%98%E5%BA%8A%E5%BC%8F%E5%80%89%E5%BA%AB)

### 長崎出島（`nagasaki`）

特殊條件「出島貨物員」：把船上的貨物，搬進對的倉庫

- 貨物和倉庫(照復原的出島倉庫):砂糖 → 一號倉庫、二號倉庫、十四號倉庫(出島有專門放砂糖的倉庫);蘇木(做紅色染料的木頭)→ 一號或二號倉庫;丁香(香料)→ 十六號倉庫;銅 → 銅倉庫。
- 遊戲建議分 3 組就好:①砂糖倉庫 ②染料倉庫(蘇木)③香料倉庫(丁香)。不要讓玩家記倉庫號碼,用圖案表示。
- 銅要注意方向:銅是日本賣出去的東西,從倉庫搬上船,不是從船上搬下來。可以當最後一關「換我們裝貨」。
- 進出都走「水門」:貨物從船上卸下,先秤重,再放進倉庫。砂糖怕水,要放在乾的地方(一般常識)。
- 島的形狀像一把打開的扇子,四周是石牆。大船停在外面,用小船接駁貨物(小船這一點沒有查到來源,要用再查)。
- 介紹大致正確(出島 1634~1636 年蓋好)。小提醒:食物裡的「長崎蛋糕」和「長崎卡斯提拉」是同一種東西,建議留一個。

來源：

- 🟢 砂糖卸貨、秤重後放進專用倉庫;出島 1636 年完成（特殊條件）：[日本遺產 出島和蘭商館跡](https://japan-heritage.bunka.go.jp/ja/culturalproperties/result/5425/)、[日本觀光廳多語解說 出島和蘭商館跡](https://www.mlit.go.jp/tagengo-db/R2-00456.html)、[維基百科 出島](https://ja.wikipedia.org/wiki/%E5%87%BA%E5%B3%B6)
- 🟡 一號、二號倉庫放砂糖和蘇木,十四號放砂糖,十六號放丁香,銅倉庫放出口的銅;水門是貨物進出口;扇形人工島（特殊條件）：[維基百科 出島](https://ja.wikipedia.org/wiki/%E5%87%BA%E5%B3%B6)

### 別府地獄溫泉（`beppu`）

特殊條件「地獄溫泉配色師」：看顏色，把溫泉和它們的名字配對

- 顏色配對:海地獄=像海一樣的藍色(鈷藍);血池地獄=紅色;白池地獄=乳白色;鬼石坊主地獄=灰色的泥漿,一顆顆泡泡像和尚的光頭;鬼山地獄=帶一點綠的白色。
- 不看顏色的一種:龍卷地獄是間歇泉,大約每 30~40 分鐘噴一次,可以當「哪一個會噴水?」的加分題。
- 顏色的理由:血池地獄的紅色來自氧化鐵(和鐵鏽同一類);白池地獄剛噴出來是透明的,碰到空氣變涼以後才變白。海地獄為什麼是藍色,資料說法不同(硫酸鐵,或很細的礦物粒子),不要寫死,說「和水裡的礦物有關」就好。
- 海地獄看起來很涼,其實大約 98 度。這些地獄是用來看的,不能泡,也不能伸手摸;玩法要站在欄杆外面看。
- 名字的由來:冒著熱氣的水池像古人想像的地獄,是名字而已,不用做恐怖的畫面。
- 現在的介紹沒有錯(別府的源泉數和湧出量都是日本第一,寫「最多的地方之一」也可以)。

來源：

- 🟢 海地獄藍、血池地獄紅、白池地獄白濁、龍卷地獄是間歇泉（特殊條件）：[日本文化遺產線上 別府的地獄](https://online.bunka.go.jp/heritages/detail/212280)、[日本觀光廳多語解說 海地獄](https://www.mlit.go.jp/tagengo-db/R2-02057.html)、[日本觀光局 別府地獄巡禮](https://www.japan.travel/en/spot/713/)、[維基百科 別府地獄めぐり](https://ja.wikipedia.org/wiki/%E5%88%A5%E5%BA%9C%E5%9C%B0%E7%8D%84%E3%82%81%E3%81%90%E3%82%8A)
- 🟢 地獄是觀賞用,不是泡湯用;鬼石坊主地獄的泥泡像和尚頭（特殊條件）：[日本觀光廳多語解說 海地獄](https://www.mlit.go.jp/tagengo-db/R2-02057.html)、[維基百科 別府地獄めぐり](https://ja.wikipedia.org/wiki/%E5%88%A5%E5%BA%9C%E5%9C%B0%E7%8D%84%E3%82%81%E3%81%90%E3%82%8A)
- 🟡 氧化鐵染紅;白池遇冷變白;海地獄約 98 度;龍卷 30~40 分鐘噴一次（特殊條件）：[維基百科 別府地獄めぐり](https://ja.wikipedia.org/wiki/%E5%88%A5%E5%BA%9C%E5%9C%B0%E7%8D%84%E3%82%81%E3%81%90%E3%82%8A)
- 🟡 源泉數和湧出量日本第一（特殊條件）：[維基百科 別府温泉](https://ja.wikipedia.org/wiki/%E5%88%A5%E5%BA%9C%E6%B8%A9%E6%B3%89)

### 高千穗峽（`takachiho`）

特殊條件「石柱的祕密」：照順序，看火山和河水怎麼做出峽谷

- 排的順序:①阿蘇火山大噴發 ②又熱又快的火山灰和碎石(火碎流)沿著河谷流過來,把山谷填滿 ③熱熱的火山灰黏在一起變成硬石頭,變冷時縮小、裂開,變成一根根石柱 ④五瀨川的水一點一點往下切,變成又深又窄的峽谷。
- ③的石頭叫「熔結凝灰岩」,裂開的樣子叫「柱狀節理」。石柱是冷掉時自己裂開的,不是人刻的,也不是一根一根長出來的。
- 噴發其實有兩次:大約 12 萬年前(下面的石柱)和 9 萬年前(上面的石柱)。遊戲可以簡化成一次。
- 畫面大小:懸崖平均約 80 公尺高,最高約 100 公尺;真名井瀑布高 17 公尺。阿蘇火山在峽谷西北方約 25 公里。
- 現在的介紹沒有錯。「噴發物」比「岩漿」準確,不要改成岩漿流過來。

來源：

- 🟢 阿蘇兩次火碎流(約 12 萬年前、9 萬年前)、冷卻成石柱、五瀨川侵蝕成峽谷（特殊條件）：[日本觀光廳多語解說 高千穗峽 峽谷](https://www.mlit.go.jp/tagengo-db/R1-01031.html)、[日本觀光廳多語解說 高千穗峽 溪谷](https://www.mlit.go.jp/tagengo-db/H30-01356.html)、[維基百科 高千穂峡](https://ja.wikipedia.org/wiki/%E9%AB%98%E5%8D%83%E7%A9%82%E5%B3%A1)
- 🟡 熔結凝灰岩冷卻收縮產生柱狀節理（特殊條件）：[維基百科 溶結凝灰岩](https://ja.wikipedia.org/wiki/%E6%BA%B6%E7%B5%90%E5%87%9D%E7%81%B0%E5%B2%A9)、[維基百科 柱状節理](https://ja.wikipedia.org/wiki/%E6%9F%B1%E7%8A%B6%E7%AF%80%E7%90%86)

### 首里城（`shuri`）

特殊條件「琉球航海家」：看著航海圖，把船開到做生意的地方

- 從那霸的港口出發,可以開去的地方:①中國的福建(往西)②日本本島(往東北)③朝鮮(往北)④東南亞:泰國(當時叫暹羅)、越南、爪哇、麻六甲(往西南,最遠)。
- 琉球做的是「轉運貿易」:把中國的東西賣到日本和東南亞,再把東南亞的東西帶回來賣。可以做成兩站任務:先到 A 載貨,再到 B 交貨。
- 首里城正殿以前掛過一口大鐘,上面刻著「以舟楫為萬國之津梁」,意思是用船當世界各國之間的橋。可以當過關時的一句話。
- 時代是十五世紀前後,用帆船,不用蒸汽船;航海圖方向要對:中國在西,日本在東北,東南亞在西南。
- 現在的介紹沒有錯。正殿 2019 年失火,2026 年 11 月重建完成並重新開放,寫「有紅色的大殿」現在是對的。

來源：

- 🟡 琉球和中國、日本、朝鮮、越南、泰國、爪哇、麻六甲做轉運貿易（特殊條件）：[維基百科 琉球王国](https://ja.wikipedia.org/wiki/%E7%90%89%E7%90%83%E7%8E%8B%E5%9B%BD)
- 🟢 首里城是琉球王國的王城,受中國和日本影響（特殊條件）：[日本內閣府 首里城公園](https://www8.cao.go.jp/okinawa/5/52.html)、[維基百科 首里城](https://ja.wikipedia.org/wiki/%E9%A6%96%E9%87%8C%E5%9F%8E)
- 🟡 萬國津梁之鐘的銘文（特殊條件）：[維基百科 万国津梁の鐘](https://ja.wikipedia.org/wiki/%E4%B8%87%E5%9B%BD%E6%B4%A5%E6%A2%81%E3%81%AE%E9%90%98)
- 🟡 正殿 2026 年 11 月重建完成（特殊條件）：[維基百科 首里城](https://ja.wikipedia.org/wiki/%E9%A6%96%E9%87%8C%E5%9F%8E)

### 松本城（`matsumoto`）

特殊條件「城堡剪影王」：看剪影，從 5 座城堡裡認出松本城

- 松本城(正確答案):中間最高的大天守看得到五層屋頂;一邊用走廊接著三層的乾小天守,另一邊接著矮矮的辰巳附櫓和月見櫓。剪影像一大一小兩座塔,旁邊再拖一段矮房子。蓋在平地,底下是護城河。
- 姬路城:大天守旁邊有三座小天守圍在一起,而且蓋在小山上。
- 犬山城:只有三層,最上面一圈有可以走出去的陽台,只有一座主要的塔。
- 彥根城:三層,屋頂上三角形和彎彎的「破風」特別多。
- 弘前城:三層,小小的一座,自己站著,旁邊沒有小天守。
- 配對的理由一次只看一件事:先數屋頂有幾層,再看旁邊有沒有小塔,最後看破風多不多。松本城的破風很少,線條很直。
- 認出來以後再把剪影變成彩色:松本城是黑色木板配白牆,姬路城幾乎全白。
- 現在的介紹大致正確:「烏鴉城」是大家取的外號。要更精確的話,可以寫松本城是現在還留著的五層天守裡最老的一座。

來源：

- 🟢 松本城外面五層、裡面六階,現存最古老的五層天守（特殊條件）：[日本觀光廳 松本城](https://www.mlit.go.jp/tagengo-db/en/R4-00216.html)、[維基百科 松本城](https://ja.wikipedia.org/wiki/%E6%9D%BE%E6%9C%AC%E5%9F%8E)
- 🟢 月見櫓、乾小天守、辰巳附櫓的位置和樣子（特殊條件）：[日本觀光廳 松本城月見櫓](https://www.mlit.go.jp/tagengo-db/en/R4-00217.html)、[維基百科 松本城](https://ja.wikipedia.org/wiki/%E6%9D%BE%E6%9C%AC%E5%9F%8E)
- 🟡 其他四座城的層數和特徵（特殊條件）：[維基百科 姫路城](https://ja.wikipedia.org/wiki/%E5%A7%AB%E8%B7%AF%E5%9F%8E)、[維基百科 犬山城](https://ja.wikipedia.org/wiki/%E7%8A%AC%E5%B1%B1%E5%9F%8E)、[維基百科 彦根城](https://ja.wikipedia.org/wiki/%E5%BD%A6%E6%A0%B9%E5%9F%8E)、[維基百科 弘前城](https://ja.wikipedia.org/wiki/%E5%BC%98%E5%89%8D%E5%9F%8E)

### 旭山動物園（`asahiyama`）

特殊條件「企鵝散步隊長」：跟企鵝保持距離，陪牠們排隊走完一圈

- 散步的主角是國王企鵝:大大的,背是灰黑色,肚子是白色,耳朵旁邊和胸口有橘黃色。
- 只有積雪的季節才有散步,所以畫面固定用冬天的雪地。目的是讓企鵝在冬天也有足夠的運動。
- 走的規則:走在路邊的線外面,和企鵝保持距離;企鵝停下來就跟著停,牠走才走;不摸、不餵、不擋路、不大叫。
- 靠太近時,畫面提醒「退後一步」,退回去就能繼續,不算失敗。
- 企鵝自己決定走多快。不要做成趕企鵝前進。
- 終點是企鵝住的地方。
- 現在的介紹有錯:企鵝不是在水中隧道「裡面」游。隧道是給遊客走的,企鵝在隧道外面的水裡游,從遊客的頭上經過,看起來像在飛。

來源：

- 🟢 企鵝在雪季散步;遊客從水中隧道看企鵝（特殊條件）：[日本觀光局 旭山動物園](https://www.japan.travel/tw/spot/1891/)、[維基百科 旭川市旭山動物園](https://ja.wikipedia.org/wiki/%E6%97%AD%E5%B7%9D%E5%B8%82%E6%97%AD%E5%B1%B1%E5%8B%95%E7%89%A9%E5%9C%92)
- 🟡 散步是為了讓企鵝冬天有運動（特殊條件）：[維基百科 旭川市旭山動物園](https://ja.wikipedia.org/wiki/%E6%97%AD%E5%B7%9D%E5%B8%82%E6%97%AD%E5%B1%B1%E5%8B%95%E7%89%A9%E5%9C%92)
- 🟡 國王企鵝的樣子（特殊條件）：[維基百科 キングペンギン](https://ja.wikipedia.org/wiki/%E3%82%AD%E3%83%B3%E3%82%B0%E3%83%9A%E3%83%B3%E3%82%AE%E3%83%B3)

### 上野動物園（`ueno`）

特殊條件「腳印配對王」：把 5 種動物和牠們的腳印配對

- 亞洲象:很大的圓形,前面有一排蹄子的印子,前腳五個、後腳四個。
- 蘇門答臘虎:圓圓的大肉墊加四個腳趾,沒有爪子的印子,因為老虎走路時會把爪子收起來。
- 日本黑熊:五個腳趾,前面有爪痕;後腳的腳印長長的,有點像人的腳。
- 東部黑犀牛:三個大腳趾,中間的最大,像一片三葉草。
- 網紋長頸鹿:兩片長長的蹄子並排,中間有一條縫。
- 五種腳印都不一樣,先數腳趾再看有沒有爪痕,就分得出來。答對後可以顯示腳印和動物的大小比較。
- 不要放大貓熊:上野動物園只養到二〇二六年,現在已經沒有大貓熊了。河馬的腳印沒有查到,也不要用。
- 現在的介紹沒有發現錯誤。

來源：

- 🟡 上野動物園有這五種動物;大貓熊飼養到二〇二六年;一八八二年開園（特殊條件）：[維基百科 恩賜上野動物園](https://ja.wikipedia.org/wiki/%E6%81%A9%E8%B3%9C%E4%B8%8A%E9%87%8E%E5%8B%95%E7%89%A9%E5%9C%92)
- 🟢 熊有五個腳趾和爪痕,後腳的腳印長（特殊條件）：[千歲市 熊的腳印](https://www.city.chitose.lg.jp/c50/1002703/1002708/1005971.html)、[釧路市 熊的腳印](https://www.city.kushiro.lg.jp/kurashi/doubutsu/1004364/1004370/1017140.html)
- 🟡 大象、犀牛、長頸鹿、老虎的腳（特殊條件）：[維基百科 アジアゾウ](https://ja.wikipedia.org/wiki/%E3%82%A2%E3%82%B8%E3%82%A2%E3%82%BE%E3%82%A6)、[維基百科 サイ](https://ja.wikipedia.org/wiki/%E3%82%B5%E3%82%A4)、[維基百科 偶蹄目](https://ja.wikipedia.org/wiki/%E5%81%B6%E8%B9%84%E7%9B%AE)、[維基百科 ネコ科](https://ja.wikipedia.org/wiki/%E3%83%8D%E3%82%B3%E7%A7%91)

### 大阪海遊館（`kaiyukan`）

特殊條件「環太平洋潛水員」：把 5 種動物，放回牠們住的海

- 花魁鳥(黑身體、白臉、橘色大嘴的海鳥)→ 阿留申群島:太平洋最北邊的冷海。
- 加州海獅(有小小的耳朵,會用前腳撐起身體)→ 美國的蒙特雷灣:北美洲的西岸。
- 企鵝 → 南極:太平洋最南邊的冰和海。
- 擬刺尾鯛(藍色身體、黃色尾巴)→ 澳洲的大堡礁:溫暖的珊瑚礁。
- 鯨鯊(身上有白色斑點的大魚)→ 太平洋中間溫暖的海。
- 畫一張太平洋的地圖,五個地方各有一個圈,把動物拖過去。冷的海用淺藍色,溫暖的海用藍綠色,當作線索。
- 不要放太平洋斑紋海豚:牠在館裡住的是「塔斯曼海」水槽,野生的卻只住在北太平洋,配對會教錯。
- 現在的介紹沒有發現錯誤。

來源：

- 🟢 海遊館照環太平洋的各個海域分水槽（特殊條件）：[日本觀光局 大阪海遊館](https://www.japan.travel/tw/spot/1113/)、[維基百科 海遊館](https://ja.wikipedia.org/wiki/%E6%B5%B7%E9%81%8A%E9%A4%A8)
- 🟡 每個水槽住的動物（特殊條件）：[Wikipedia Osaka Aquarium Kaiyukan](https://en.wikipedia.org/wiki/Osaka_Aquarium_Kaiyukan)、[維基百科 海遊館](https://ja.wikipedia.org/wiki/%E6%B5%B7%E9%81%8A%E9%A4%A8)
- 🟡 花魁鳥、加州海獅住的地方;太平洋斑紋海豚只住北太平洋（特殊條件）：[維基百科 エトピリカ](https://ja.wikipedia.org/wiki/%E3%82%A8%E3%83%88%E3%83%94%E3%83%AA%E3%82%AB)、[維基百科 カリフォルニアアシカ](https://ja.wikipedia.org/wiki/%E3%82%AB%E3%83%AA%E3%83%95%E3%82%A9%E3%83%AB%E3%83%8B%E3%82%A2%E3%82%A2%E3%82%B7%E3%82%AB)、[維基百科 カマイルカ](https://ja.wikipedia.org/wiki/%E3%82%AB%E3%83%9E%E3%82%A4%E3%83%AB%E3%82%AB)

## 🟡 清單（498 條，沒有把握的先看這裡）

- 淡水老街:阿給的名字和做法
- 淡水老街:魚酥:漁獲太多、冰庫不夠才研發(另一個說法是不小心炸了第二次)
- 淡水老街:滬是圍石捕魚;另有原住民語的說法
- 淡水老街:淡水河道淤積,大型船舶出入不便
- 紅毛城:方形、牆厚、外石內磚、穹窿互相垂直
- 漁人碼頭:斜張橋靠橋塔和鋼纜拉起橋面
- 漁人碼頭:浮動碼頭隨潮水上下;取代淤塞的舊漁港;一八八七年海底電報線
- 漁人碼頭:日落時藍光被散射,剩紅橙色
- 漁人碼頭:淡江大橋二〇二六年五月十二日通車
- 紅樹林:單寧氧化變紅褐色,樹皮做染料;鹽度高、土質鬆軟適合胎生
- 紅樹林:根過濾鹽分,老葉脫落排鹽
- 紅樹林:雄招潮蟹一大一小的螯,揮螯得名
- 紅樹林:白花、名字來自像筆的幼苗
- 八里渡船頭:觀音山是火山、安山岩、名字的兩種說法;福佑宮用觀音山石砌成
- 八里渡船頭:孔雀蛤吃浮游生物、養殖不用飼料
- 台北101:颱風的擺幅容易大於地震;蘇迪勒一百公分
- 台北101:八層一節、八代表好運;外圓內方的銅錢
- 台北101:三百八十根基樁打進岩盤;台北盆地以前是湖,積了沉積物
- 台北101:雙層玻璃擋住一半的熱;LEED 綠建築
- 中正紀念堂:八十四階加五階,代表八十九歲
- 中正紀念堂:戲劇院廡殿頂、音樂廳歇山頂和山牆
- 中正紀念堂:荷蘭手工製管風琴,四千一百七十二根管子
- 艋舺龍山寺:廣場石板以前用來壓船艙
- 艋舺龍山寺:艋舺是平埔族語的獨木舟
- 故宮博物院:近七十萬件,大多是皇宮舊藏;一九六五年在台北開幕;北溝庫房和 U 形山洞
- 故宮博物院:書畫每三個月更換(原因是怕光,一般的保存原則)
- 士林夜市:大餅包小餅的做法
- 士林夜市:竹籤丟進垃圾桶(生活常識)
- 北投溫泉:北投的意思是女巫
- 北投溫泉:圖書館用木材抵抗硫磺氣,台灣首座綠建築圖書館
- 北投溫泉:溫泉蛋的溫度、時間和樣子
- 台北市立動物園:圓山不能擴建,一九八六年遷到木柵;林旺和車隊
- 台北市立動物園:黑腳企鵝住在南部非洲海岸,叫聲像驢
- 台北市立動物園:大貓熊的拇指、一半以上時間吃竹子
- 台北市立動物園:長頸鹿七塊頸椎,每一塊很長;舌頭四十五公分
- 台北市立動物園:各種動物在哪一區(台灣黑熊的展區依「台灣原生動物」推定)
- 貓空:鐵觀音是半發酵的烏龍茶;在台灣是一種製法
- 貓空:包種茶因為用紙包起來得名
- 貓空:茶區的古道是為了運茶葉而建
- 大稻埕:南北貨的意思,名稱和「郊」有關是其中一種說法
- 陽明山擎天崗:水牛已經野化,防衛心強,靠近可能攻擊(維基寫成農民寄養的牛,以氣象署引用國家公園的說法為準)
- 九份老街:豎崎路是陡坡的意思,三百多階
- 九份老街:輕便路以前跑台車,通到五番坑
- 九份老街:「番」是號,九份有十個坑;坑口吹涼風、有青蛙
- 九份老街:從基隆河的砂金往上游找到金礦
- 平溪天燈:十分瀑布的水氣和彩虹,又叫彩虹淵
- 野柳地質公園:豆腐岩來自兩組垂直的裂縫;薑石的樣子
- 野柳地質公園:地名來自西班牙文「魔鬼」的說法
- 烏來瀑布:溪水下切力量強,形成河谷、斷崖、瀑布
- 烏來瀑布:烏來杜鵑的原生地被翡翠水庫淹沒
- 碧潭:竹蛇籠裝石頭擋水
- 碧潭:新店溪的曲流切割岸邊;瀨和潭的意思
- 鶯歌陶瓷老街:先陰乾,乾太快會裂(出處寫的是交趾陶的做法)
- 鶯歌陶瓷老街:匣缽疊燒
- 三峽老街:花瓶諧音平安、八卦避邪
- 三峽老街:大菁加石灰、碰到空氣變成藍色染料
- 三峽老街:騎樓又叫亭仔腳,可以遮雨遮太陽
- 三峽老街:祖師廟的百鳥石柱,參考鳥類圖鑑雕刻;李梅樹主持重建
- 三峽老街:金牛角的做法和口感
- 福隆海水浴場:東北季風把沙吹成沙丘
- 福隆海水浴場:福隆便當以前在月台叫賣
- 福隆海水浴場:遇到離岸流先往旁邊游
- 猴硐貓村:「洞」有三點水,礦坑怕淹水才改成「硐」
- 猴硐貓村:三花貓幾乎都是母貓
- 猴硐貓村:拍貓不開閃光燈(新北市政府)、貓眼對光敏感(維基),兩個來源各說一半
- 金山老街:地瓜是塊根,藤匍匐地面,葉心形
- 金山老街:金山溫泉屬於大屯火山群
- 金山老街:鴨肉攤自助端菜
- 基隆廟口夜市:鼎邊趖的做法和「趖」的意思
- 基隆廟口夜市:甜不辣是魚漿做的,和日本天婦羅不同;廟口有 3 家天婦羅
- 基隆廟口夜市:泡泡冰的做法和口感
- 基隆廟口夜市:雞籠改名基隆,取「基地昌隆」;舊名的兩種說法
- 石門水庫:戽斗形底部、後池消能
- 石門水庫:颱風時水位和放水的實際例子;水庫功能
- 石門水庫:大漢溪三萬年前被襲奪,在石門轉彎
- 石門水庫:桃園埤塘最多 8,846 個
- 拉拉山:霧林帶水氣凝結成霧
- 拉拉山:福巴越嶺步道原是泰雅族社路
- 大溪老街:鯉躍龍門、葫蘆、牡丹的意思;門面材料
- 大溪老街:桃園大圳引水後水位下降,大船上不來
- 北埔老街:金廣福:廣東、福建合股;原是賽夏族地區
- 北埔老街:姜阿新洋樓招待外國茶商
- 內灣老街:內灣戲院是給伐木工、礦工的休閒場所;五百個座位
- 內灣老街:野薑花粽用葉子包、根磨粉;名字由來;像白蝴蝶
- 內灣老街:螢火蟲發光求偶
- 內灣老街:蒸汽火車加水站,水源是東窩溪
- 新竹南寮漁港:魚鱗天梯取代消波塊,消浪又能看海
- 新竹南寮漁港:風城的別名
- 新竹南寮漁港:米粉十月到十二月風乾最好
- 新竹南寮漁港:風箏的骨架、尾巴、線的角度
- 新竹南寮漁港:舊港淤塞,南寮漁港也要候潮出港,後來另建新港;離機場 1 公里
- 獅頭山:水濂洞、梵音寺名稱;糯米橋 1918 年;石子溪有壺穴
- 獅頭山:壺穴的形成
- 獅頭山:油桐又叫五月雪,種子和各部分有毒
- 獅頭山:中港溪碰到獅頭山轉向西流
- 南庄老街:巷寬約兩米
- 南庄老街:乃木崎名稱
- 南庄老街:一九三五年地震後重建,兩層日式木造街屋
- 南庄老街:康濟吊橋看大東河、南河匯流成中港溪
- 南庄老街:巴斯達隘在向天湖,芒草結驅邪,每兩年一次
- 南庄老街:青帶鳳蝶吸水習性
- 三義木雕街:用鐵棒戳地聞樟樹香味找樹頭;樟樹頭是煉樟腦留下的
- 三義木雕街:樟木芳香、抗蟲害、耐水溼,可以做家具、造船、雕刻;可提煉樟腦
- 三義木雕街:館內屏風用甲蟲幼蟲咬過的木頭切片做成,蛹道變成凹槽
- 三義木雕街:三義是冬天天氣的分界,冬季多霧稱霧鄉
- 三義木雕街:木雕順序:樣圖、鋸外形、粗胚、細修、刻羽毛、打底上色(野鳥木雕的做法)
- 三義木雕街:吳羅松擅長刻老虎;樟樹頭是最早的材料;木鴨外銷
- 高美濕地:退潮時招潮蟹出來覓食(一般習性)
- 逢甲夜市:雞排的做法、口味、辣度、切或不切
- 逢甲夜市:珍珠用樹薯澱粉做;樹薯有長圓柱形的塊根
- 逢甲夜市:筏子溪的名字來自竹筏;平地河川,河床寬淺,流經西屯區
- 彩虹眷村:不打草稿、清晨四點起床、題材、牆上的標語
- 彩虹眷村:彩虹出現在背對太陽的方向
- 武陵農場:十月到十一月生蛋,用砂石蓋住;泥沙多會讓卵死亡;吃水生昆蟲
- 武陵農場:山谷地形、賞櫻、武陵和七家灣的名字
- 武陵農場:河烏、鉛色水鶇是水域乾淨度的指標
- 谷關溫泉:一九〇七年發現,舊名明治溫泉
- 谷關溫泉:變質岩區溫泉,雨水滲入地底被地熱加溫,沿裂隙湧出
- 谷關溫泉:大甲溪坡度陡、落差大,有多座水壩和電廠
- 鹿港老街:老街前面開店、後面臨河卸貨
- 鹿港老街:半邊井留一半給沒能力挖井的人
- 鹿港老街:不見天街的棚子,一九三四年拓寬時拆除
- 鹿港老街:鳳眼糕的形狀和材料
- 八卦山大佛:利用上升氣流升高再滑翔;外形;十月從恆春半島南下
- 八卦山大佛:山上曾有定軍寨,地勢不高但視野好
- 八卦山大佛:彰化肉圓外皮用番薯粉,先蒸再炸
- 日月潭:為了發電建壩,從濁水溪上游引水,湖面變大、拉魯島變小
- 日月潭:抽蓄發電:離峰時抽水回日月潭
- 清境農場:綿羊是群居、反芻動物,會跟隨帶頭的羊
- 清境農場:牧羊犬用眼神和身體的壓迫感控制羊群
- 溪頭:竹子是禾本科的草,沒有年輪,各節同時生長
- 溪頭:銀杏葉四季的變化
- 溪頭:孟宗竹的名字、冬筍、高度和樣子
- 合歡山:高山杜鵑葉片革質、有蠟、葉緣反捲,減少水分蒸發和禦寒;花苞要經過低溫
- 合歡山:國際認證暗空公園,少有光害
- 合歡山:酒紅朱雀、岩鷚是冰河時期的孑遺物種;東峰東側曾有滑雪訓練場
- 玉山:布農族和鄒族的聖山;玉山名字的由來;板塊擠壓
- 玉山:高山症、氧氣量、慢慢上升是最重要的預防方法
- 玉山:布農族的大洪水故事
- 北港朝天宮:蕭孝子和孝子釘的傳說,在觀音殿前石階
- 北港朝天宮:吃炮的意思(維基),炸虎爺、吃炮是北港習俗(內政部);二媽不吃炮
- 北港朝天宮:北港溪沙質土適合花生;花生地上開花、地下結果
- 古坑華山咖啡:咖啡豆是果實裡的種子,通常兩粒,一面平一面圓
- 古坑華山咖啡:種別的樹幫咖啡遮太陽;吊酒精引誘咖啡蟲
- 阿里山:紅檜是台灣特有種
- 阿里山:鄒族、達邦、特富野、庫巴
- 奮起湖:畚箕湖改名奮起湖,因為發音相近、原名不雅
- 奮起湖:奮起湖有四方竹(林業署);竹稈略呈方形(維基)
- 奮起湖:舊木造車庫改成蒸汽火車展示場
- 嘉義文化路夜市:文化路晚上七點到十一點是行人徒步區,在噴水圓環旁;夜市小吃
- 嘉義文化路夜市:火雞原產北美洲
- 嘉義文化路夜市:桃城、桃仔尾的由來
- 嘉義文化路夜市:噴水池中央是投手吳明捷的雕像
- 嘉義文化路夜市:諸羅來自洪雅族的諸羅山社,乾隆改名嘉義
- 東石漁人碼頭:海灘蚵架等退潮採收;用孟宗竹做蚵棚;泡水吐沙;剖蚵比賽
- 東石漁人碼頭:外傘頂洲由濁水溪泥沙堆成,沙變少而縮小
- 安平古堡:劍獅是避邪物,多在安平民宅門簷
- 赤崁樓:第十座底座落水,後來在保安宮
- 赤崁樓:紅毛指荷蘭人的髮色(一般說法)
- 七股鹽山:鹽田用太陽蒸發海水,分蒸發區和結晶區;要有乾季,避免雨水破壞;鹵缸保存鹹水
- 七股鹽山:嘴在水裡掃動找食物
- 七股鹽山:潟湖有沙洲隔開外海,波浪比較平穩
- 四草綠色隧道:紅樹林耐鹽,長在河口潮間帶;呼吸根;胎生苗;排鹽
- 四草綠色隧道:公招潮蟹有一隻大螯,揮動像招潮水;四草看得到招潮蟹
- 關子嶺:斷層裂縫是熱水和天然氣的通道
- 關子嶺:白河是全國最大的蓮子產地
- 關子嶺:麒麟的傳說
- 高雄蓮池潭:七層代表七級浮屠;雙螺旋樓梯
- 高雄蓮池潭:孔廟的泮池,種蓮花;曹瑾引水灌溉農田
- 高雄蓮池潭:騎龍觀音的傳說,在春閣和秋閣之間
- 旗津:黑沙是板岩碎屑
- 旗津:三輪車從前是主要交通工具
- 旗津:旗後砲台門額「威震」以淺字呈現
- 佛光山:八塔的名字和意思、八正道、三好、四給;地宮收藏文物;大佛右手蓮花印
- 佛光山:佛教的理念用在生活裡(人間佛教)
- 佛光山:佛教素食不吃蔥、蒜、韭菜等五辛
- 佛光山:水餃怎麼包、怎麼煮才不會破;素餡的材料
- 駁二藝術特區:倉庫磚牆瓦頂;築港以前是鹽田和溼地;為了運砂糖和香蕉建港;貨運重心搬到新港區
- 駁二藝術特區:駁二名字的意思
- 駁二藝術特區:哈瑪星的名字來自日語「濱線」
- 茂林紫蝶幽谷:山谷避風、有水源和森林,谷口朝南
- 茂林紫蝶幽谷:鱗片的細溝讓翅膀出現幻色;太冷會受不了
- 茂林紫蝶幽谷:四種紫斑蝶的口訣;賞蝶時間和守則
- 茂林紫蝶幽谷:高速公路封閉外側車道、架防護網
- 茂林紫蝶幽谷:一生只來一次,靠太陽方位和風向
- 茂林紫蝶幽谷:茂林的居民以魯凱族為主
- 壽山動物園:壽山是隆起的珊瑚礁;柴山、猴山的由來
- 壽山動物園:食物放在高低不同的地方,增加找食物的樂趣
- 墾丁:只有公鹿有角
- 墾丁:落山風;早期房子窗小屋低;樹像盆景
- 墾丁:地名來自招募客家壯丁開墾
- 墾丁:灰面鵟鷹十月十日前後過境
- 墾丁:鹿和山豬的腳印
- 鵝鑾鼻燈塔:地名來自排灣語船帆;「鼻」是台語的岬角
- 鵝鑾鼻燈塔:屋頂是蓄水坪,雨水流到地下蓄水池;十秒閃一次
- 鵝鑾鼻燈塔:不同的燈光閃法讓船員認出是哪一座燈
- 鵝鑾鼻燈塔:母蟹過馬路到海邊放卵;志工幫忙管制交通
- 小琉球:海龜要靜靜觀賞,不驚擾
- 小琉球:三年一科迎王、送王船
- 三地門:三地門在山地和平原交界,居民以排灣族為主
- 三地門:珠子的名字和傳說;祖先從陶壺誕生
- 三地門:台灣的雲豹多年沒有找到,學者認為已經消失
- 三地門:陶壺要用雙手捧,壺口是陶壺的頭
- 三地門:吉拿富的裡層葉子可以吃,月桃葉要剝掉
- 海洋生物博物館:照顧受傷海龜再放回大海;發現海龜打一一八
- 海洋生物博物館:白鯨小時候灰色、長大變白,沒有背鰭
- 海洋生物博物館:深海沒有陽光,有的動物會發光、有的眼睛退化;兩百公尺以下是深海
- 海洋生物博物館:鮟鱇的發光釣竿和深度
- 海洋生物博物館:燈籠魚白天在三百五十到七百五十公尺
- 海洋生物博物館:大王具足蟲和大王魷的深度
- 礁溪溫泉:平地溫泉;雨水滲入地下加熱後湧出
- 礁溪溫泉:用扦插種;一年採八到十次
- 礁溪溫泉:空心菜的莖是空的
- 礁溪溫泉:五峰旗瀑布名字和三層
- 太平山:雲海
- 太平山:用索道和鐵路接力把木頭送下山
- 太平山:翠峰湖靠雨水,水少時分成兩個湖
- 太平山:檜木有香味、防蟲、不容易腐朽;生長很慢
- 太平山:倒木上長出第二代「雙代木」
- 龜山島:從頭城和五結看到不同形狀
- 龜山島:飛旋海豚轉圈的幾種說法
- 龜山島:龜尾湖引海水想做漁港,水半鹹半淡
- 羅東夜市:卜肉的「卜」是炸;豬里肌裹麵糊油炸
- 羅東夜市:糕渣外冷內熱,雞湯肉漿煮濃、冷卻成凍、切塊油炸
- 羅東夜市:羅東是原住民語的猴子
- 羅東夜市:蘭陽平原三面環山、東面向海,冬天東北季風帶來雨
- 蘇澳冷泉:二氧化碳太多,魚蝦沒辦法生長
- 蘇澳冷泉:彈珠塞住瓶口,喝時壓進瓶內卡在瓶頸
- 蘇澳冷泉:軍港、商港、漁港三合一
- 蘇澳冷泉:溫泉法:三十度以上是溫泉,低於三十度而成分合標準的是冷泉
- 太魯閣:太魯閣來自太魯閣族的自稱 Truku
- 太魯閣:台灣長鬃山羊的蹄可以卡住岩石,台灣唯一野生牛科
- 太魯閣:二〇二四年地震和二〇二五年堰塞湖後封閉
- 七星潭:原本的湖形狀像北斗七星
- 七星潭:石頭來自中央山脈和海岸山脈,顏色花紋多
- 清水斷崖:花蓮海岸在大陸板塊斜坡邊緣,離岸不遠水深一千公尺以上
- 清水斷崖:北迴鐵路和蘇花改用隧道通過
- 清水斷崖:得其黎在太魯閣族語是漁獲豐富
- 清水斷崖:清朝開北路,連繫東部和外地、鞏固防守
- 清水斷崖:花蓮外海常見飛旋海豚;斷崖下有獨木舟活動;小雨燕在太魯閣岩壁
- 玉里:璞石閣改名玉里,璞是未磨的玉
- 玉里:用電風扇吹並翻攪,增加彈性
- 花蓮賞鯨:抹香鯨只有左鼻孔呼吸,噴氣往左前方約四十五度
- 花蓮賞鯨:黑潮雜質和營養鹽少,較少反射陽光,顏色深
- 花蓮賞鯨:賞鯨五不守則
- 池上伯朗大道:池上在大坡池上方;大坡池是斷層池、有湧泉
- 池上伯朗大道:溪水和表土含有機質、礦物質;池上米和池上便當有名
- 池上伯朗大道:曬田讓根往下長、不容易倒
- 池上伯朗大道:便當從車站月台、列車上賣起,因為火車慢;木片盒
- 知本溫泉:知本來自卑南語卡大地布,團結、在一起
- 知本溫泉:釋迦沒軟就冷藏會變黑變硬;台東產量最多
- 知本溫泉:知本和北投溫泉的地質不同
- 三仙台:以前趁退潮涉水過去,1987 年八拱橋完工
- 三仙台:壺穴由打轉的石頭磨成;三仙台最大的直徑 5 公尺
- 三仙台:比西里岸是牧羊之地;阿美族海龍傳說
- 三仙台:八拱橋整修封閉,預計 116 年 12 月完工
- 綠島:鸚哥魚啃食藻類並排出沙子;綠島有鸚哥魚
- 綠島:胡佛總統號觸礁,美國人捐款蓋燈塔
- 綠島:紀念園區以前關押政治犯
- 蘭嶼:船眼有避邪作用,人形紋代表家族英雄
- 蘭嶼:飛魚為了躲避鮪魚、鬼頭刀而滑翔
- 蘭嶼:蘭嶼角鴞用自然腐朽的樹洞,公母叫聲不同
- 鹿野高台:隨風飛行,改變高度找不同風向
- 鹿野高台:清晨傍晚氣流穩定;風大、下雨、太熱不適合
- 鹿野高台:最早的乘客是羊、鴨、公雞
- 鹿野高台:鹿野地名的兩種說法
- 鹿野高台:紅烏龍的製法和由來;當地產紅烏龍
- 七美雙心石滬:不用凝固劑,石頭交錯疊、小石塞縫
- 七美雙心石滬:颱風吹倒後重建,1937 年完成,多一個滬房
- 七美雙心石滬:趁退潮修理,漲潮收工
- 吉貝:沿岸流隨季節風向改變,沙尾形狀跟著變
- 吉貝:島形像螺貝,舊名嘉貝嶼
- 吉貝:天人菊細毛防止水分散失;縣花、菊島、耐旱耐鹽
- 吉貝:仙人掌果肉紫紅色、葉變針刺;仙人掌冰
- 澎湖跨海大橋:通梁古榕近百條氣根、三百多歲
- 澎湖跨海大橋:澎湖是平坦的玄武岩熔岩台地
- 澎湖跨海大橋:風從右邊來:依東北季風和橋的方向推算
- 澎湖天后宮:三川殿和護龍相接,防風沙
- 澎湖天后宮:屏門為了擋颱風雨水而裝,刻四季花鳥
- 金門莒光樓:仿紫禁城角樓的十字脊屋頂
- 金門莒光樓:用細長的嘴尖對付蜜蜂
- 金門莒光樓:賞鳥地點是慈湖三角堡和青年農莊
- 翟山坑道:水道通海,漲潮時利用水位運物資
- 翟山坑道:泥沙淤積而廢棄;1998 年開放
- 翟山坑道:金門石蚵用花崗岩石條養
- 水頭聚落:得月樓用可收起的木梯
- 水頭聚落:白石牆基、紅磚砌牆;出磚入石;厚牆窄窗
- 芹壁村:窗戶小、開在高處,防海風
- 芹壁村:繼光餅中間有洞,用繩子串起來帶著
- 南竿:南竿最大、多山、聚落在澳口;地名和媽祖的傳說
- 東引燈塔:英國船觸礁,全員平安,促成蓋燈塔;霧砲改成霧笛;每十五秒閃三次
- 東引燈塔:燈塔用不同的閃光方式讓船分辨
- 望安綠蠵龜保護區:望安的草原和沙灘;網垵、牽罟的地名由來
- 望安綠蠵龜保護區:鹽腺排鹽,看起來像流淚
- 彰化扇形車庫:蒸汽火車頭要靠轉車台調頭
- 王功漁港:漲潮退潮的週期
- 西螺大橋:從南北兩端往中間架設;橋的顏色(灰綠、灰、一九八六年起紅色)
- 西螺大橋:封閉整修,預計民國一一五年十二月完工
- 檜意森活村:四塊棟札和營林局烙印
- 布袋港:布袋鹽場停產
- 布袋港:高跟鞋教堂是裝置藝術
- 布袋港:布袋到澎湖的船程
- 集集小火車與綠色隧道:綠色隧道是公路,鐵軌在旁邊幾乎平行
- 鹿谷凍頂茶園:萎凋、攪拌、殺菁的作用;發酵程度
- 玉井芒果山:套袋時間、袋子種類、套法和目的
- 玉井芒果山:愛文在樹上熟了才採,每天隔袋檢查;套袋保護
- 玉井芒果山:玉井產量全國第一、芒果之鄉
- 奇美博物館:小提琴最小、音最高,定弦 G D A E,夾在肩和下巴之間
- 奇美博物館:大提琴定弦 C2 G2 D3 A3,有琴腳,坐著演奏
- 旗山老街:日治時期用火車裝載香蕉的照片(臺中)
- 旗山老街:香蕉的果房、果把、果指
- 霧台魯凱石板屋:魯凱族石板屋的部位:疊起來的石板、柱子、屋樑、木板、剷平的地基
- 潮境公園與海科館:保育區不能採捕;四到十月經許可、由合格解說人員帶領才能進入潮間帶
- 潮境公園與海科館:海科館在八斗子辦潮間帶觀察;春天石頭上覆蓋綠藻,石頭溼滑
- 潮境公園與海科館:藤壺、石蓴在高處,陽隧足、海星在低處;陽隧足的腕會再生;海參過濾沙子中的東西吃
- 潮境公園與海科館:海科館由北部火力發電廠改建
- 傳統藝術中心:歌仔戲發源於宜蘭
- 六十石山金針花:採法、預約體驗
- 太麻里日出:地名的意思只是其中一種說法
- 太麻里日出:千禧曙光紀念園區是看日出的地方,礫石海灘
- 太麻里日出:日出是太陽剛出現在地平線的一刻;朝霞的顏色
- 太麻里日出:金針山海拔一千一百多公尺
- 都蘭新東糖廠:不定時有歌手唱歌
- 西嶼西台古堡:外堡門、內壕溝、內堡門、甬道、兵房的配置
- 古寧頭:北山古洋樓修復過,牆上還看得到彈孔
- 古寧頭:戰役日期
- 龍潭大池:湖濱公園有腳踏船、電動船、SUP、龍舟
- 龍潭大池:菱角的葉、花、果實和產季
- 札幌大通公園:大通公園的位置、樹和花、電視塔;一八七一年留下的防火空地;南北兩邊不同
- 札幌大通公園:味噌拉麵是一九五五年札幌「味之三平」想出來的
- 富良野薰衣草田:地名來自阿伊努語,和硫磺味有關
- 富良野薰衣草田:薰衣草的名字可能和「洗」有關
- 函館夜景:原本是島,沙子堆積後和陸地相連
- 函館夜景:大火後拓寬坡道當防火帶
- 函館夜景:約五十年不開放,自然保存下來
- 知床半島:用聲音讓棕熊知道有人
- 知床半島:棕熊的食物八成以上是植物
- 知床半島:地名來自阿伊努語,指陸地突出去的地方
- 知床半島:遇到棕熊的做法:遠的時候靜靜離開、近的時候面向牠後退、車上不停車不下車、不靠近小熊、不搶食物
- 登別地獄谷:因為又熱又冒煙,傳說有鬼,街上有鬼的雕像
- 登別地獄谷:九種溫泉水、「溫泉的百貨公司」、地名的意思、阿伊努人當藥水
- 青森與白神山地:青森蘋果產量約占日本六成
- 青森與白神山地:山毛櫸林慢慢把水放出來
- 青森與白神山地:摘葉、轉果讓蘋果照光變紅;不摘葉、不套袋的比較甜;蜜是山梨糖醇積在果肉
- 青森與白神山地:富士蘋果在藤崎町培育,名字和藤崎、富士山有關;一顆約三百克
- 青森與白神山地:睡魔祭人偶由竹架、蠟燭改成鐵絲、電燈
- 仙台七夕與青葉城:仙台城在懸崖上,沒有天守
- 仙台七夕與青葉城:毛豆泥用還沒成熟的大豆做成,夏天收成
- 藏王樹冰與狐狸村:雪怪的範圍變小,和天氣變暖有關;三月下旬變瘦倒下
- 藏王樹冰與狐狸村:狐狸冬天換厚毛,會挖洞、會咬
- 秋田犬的故鄉:日本犬裡唯一的大型犬;立耳捲尾;混種後保護
- 秋田犬的故鄉:切蒲英的名字和吃法
- 秋田犬的故鄉:生剝鬼的意思
- 日光東照宮:十二根柱子有一根花紋顛倒,故意不做到完美
- 日光東照宮:日光豆皮從中間撈起,兩層
- 日光東照宮:松平正綱種杉樹,送給東照宮
- 淺草雷門:竹骨架、三百張和紙;背面的字;摺起來;不能走高速公路
- 淺草雷門:燈籠可以摺的構造
- 淺草雷門:兩個漁夫撈到觀音像
- 淺草雷門:打掃換來開店的權利
- 淺草雷門:人形燒在淺草叫名所燒
- 築地市場:築地是填出來的土地
- 築地市場:握壽司以前在路邊攤站著吃
- 築地市場:軍艦卷的由來
- 築地市場:鮪魚一直游泳,肌肉有存氧氣的紅色素;紅肉、白肉、亮皮魚;鮭魚的顏色來自食物。整條魚的樣子是一般常識,開工畫圖前要對照片
- 鎌倉大佛:三面是山、一面是海,切通
- 鎌倉大佛:繡球花的顏色和泥土酸鹼;花期;有毒
- 鎌倉大佛:明月院用繡球花代替木樁;長谷寺的繡球花路
- 富士山:二〇一三年世界文化遺產,信仰和藝術
- 箱根溫泉與大涌谷:登山電車換三次方向,參考瑞士鐵路
- 箱根溫泉與大涌谷:寄木細工用木頭本來的顏色
- 箱根溫泉與大涌谷:關所檢查旅人,注意離開江戶的女性
- 箱根溫泉與大涌谷:火山活動變強時限制進入,有氣體廣播;煮蛋的池子和蒸鍋
- 地獄谷野猿公苑:毛又密又油,不容易著涼
- 地獄谷野猿公苑:臉和屁股沒有毛,紅色;尾巴短;下水的多半是母猴和小猴
- 金澤兼六園:金澤地名的傳說;金箔產量
- 金澤兼六園:螢火魷用光藏住影子;春天大群靠近富山灣
- 名古屋城:金鯱是木芯包金板;藩裡缺錢時三次重鑄、降低含金量;最早高約 2.74 公尺;1959 年新做
- 名古屋城:大名分工築石牆,在石頭上打刻印
- 名古屋城:清須容易淹水,1609 年決定搬到名古屋;西、北邊靠低濕地防守
- 名古屋城:味噌豬排用八丁味噌等豆味噌;豆味噌用大豆麴
- 伏見稻荷大社:「通る」的諧音是捐鳥居的由來;小型鳥居大約能用 5 年;千本鳥居並排兩條,約 800 座
- 嵐山竹林:京的竹林 1996 年入選日本的音風景 100 選
- 嵐山竹林:孟宗竹竹節一圈,真竹兩圈;表面有白粉
- 嵐山竹林:渡月橋名字和龜山上皇看月亮的傳說
- 嵐山竹林:竹籬笆用木頭當支柱、棕櫚繩固定;竹子接觸泥土容易從內側腐壞
- 嵐山竹林:上游木材順河運到嵐山,現在有保津川遊船
- 嵐山竹林:竹子被故意刻傷;嵐山適合賞鳥;竹稈中空
- 奈良公園:大佛高約十四點七公尺,七五二年開眼
- 奈良公園:秋天的切鹿角;鹿角每年重長
- 大阪城與道頓堀:蛸石是城內最大的石頭;石材來自小豆島等瀨戶內海島嶼,也有剩下的殘念石
- 大阪城與道頓堀:章魚燒的做法:220 度、1~2 分鐘、先轉 90 度
- 神戶港與北野異人館:六甲山緊接大海,水深變化快,是天然良港;各碼頭名稱
- 神戶港與北野異人館:居留地太小又沒完工,所以設雜居地,山坡視野好
- 神戶港與北野異人館:風見雞也有驅邪的意思
- 神戶港與北野異人館:神戶港塔用 32 根直鋼管斜排成雙曲面,像鼓
- 神戶港與北野異人館:港島用山上的土填海,「山走到海裡去」
- 神戶港與北野異人館:神戶牛是達到標準的但馬牛;原本是農家的役牛
- 神戶港與北野異人館:G、H、Q 旗的意思;水先人在船上掛紅白兩色的 H 旗;Q 旗是黃旗
- 神戶港與北野異人館:大型郵輪停新港第 4 突堤;六甲島有渡輪碼頭
- 熊野古道:八咫烏替神武天皇帶路,是熊野的標誌,也是日本足球協會標誌
- 熊野古道:豬垣是防野豬的石牆,約一個人高
- 熊野古道:「螞蟻的熊野參拜」
- 鳥取砂丘:第二砂丘列叫「馬背」,像一面沙牆
- 鳥取砂丘:外來雜草讓沙丘變草原,1994 年起除草,2004 年起有志工
- 鳥取砂丘:沙粒會滾動、跳躍、漂浮;冬天的風浪把大量沙子帶上岸;用 120 根測量樁觀測
- 鳥取砂丘:鳥取砂丘特產蕗蕎,常配咖哩飯
- 鳥取砂丘:風紋的線和風向垂直(沙紋的一般性質,由資料推想)
- 出雲大社:飯南町用縣內稻草手工製作;工序
- 出雲大社:鞠躬兩次、拍手四次、鞠躬一次;求各種好緣分;大國主大神和白兔
- 宮島嚴島神社:潮汐由月亮和太陽的引力造成,一天約兩次;大潮在新月滿月前後
- 宮島嚴島神社:退潮的沙地有蛤蜊、螺、螃蟹
- 宮島嚴島神社:宮島的鹿是野生動物,禁止餵食,避免誤食和受傷,讓牠們回到自然
- 宮島嚴島神社:廣島燒層層疊起來,大阪燒多半先拌再煎
- 岡山後樂園:綱政喜歡田園風景所以有田;1771 年為省錢改成草皮;現在仍有稻田
- 岡山後樂園:丹頂鶴頭頂是裸露的紅色皮膚;1956 年起養鶴,元旦放到園內
- 岡山後樂園:桃太郎用黍糰子收狗、猴、雉雞當夥伴;岡山和桃太郎的連結是近代宣傳;吉備糰子主要用糯米
- 岡山後樂園:雉雞是日本國鳥,雄鳥綠色、眼周紅色
- 道後溫泉:紅色玻璃的小高樓、頂端的白鷺
- 道後溫泉:白鷺泡熱水治好腳傷的傳說、鷺石
- 道後溫泉:振鷺閣的太鼓,早上六點、中午、傍晚六點各敲一次
- 道後溫泉:道後是非火山型溫泉;地底越深越熱
- 高知桂濱與鰹魚:桂濱在龍頭岬和龍王岬中間、龍馬銅像、青年募款、一九二八年完成
- 高知桂濱與鰹魚:灑水讓鰹魚以為小魚在逃;假餌叫カブラ
- 高知桂濱與鰹魚:鰹魚春天沿黑潮北上、秋天南下,初鰹和戻鰹;身上的紋路
- 高知桂濱與鰹魚:黑潮養分少、浮游生物少、透明,所以是青黑色
- 高知桂濱與鰹魚:炙燒鰹魚用稻草的火快速烤
- 福岡屋台:規則要求容易移動;設置和收攤的時間在下午五點到隔天早上四點之間
- 福岡屋台:豬骨的膠質讓水和油混在一起,湯變白;以前的湯是清的
- 福岡屋台:長濱魚市場、細麵、替玉;麵的硬度和配料
- 福岡屋台:中洲在那珂川和博多川中間
- 福岡屋台:福岡是城下町、博多是商人的城鎮,後來合併
- 熊本城與阿蘇:外牆是塗柿漆的黑色木板;修到二〇五二年度;一百二十口井、瓠瓜乾和芋頭莖
- 熊本城與阿蘇:武者返擋住了進攻的人
- 熊本城與阿蘇:石牆角落的算木積和塞縫的小石頭
- 熊本城與阿蘇:雨水穿過火山地層變成湧泉,大約五十年
- 櫻島火山:冬天西北風、夏天東南風;灰的方向;降灰預報
- 櫻島火山:黑神的埋沒鳥居
- 屋久島:長得慢、樹脂多、不容易爛,所以活得久
- 屋久島:繩文杉的大小、只能從木平台看
- 屋久島:威爾遜株和豐臣秀吉的傳說
- 屋久島:工藝品用土埋木(以前的樹樁和倒木)
- 沖繩美麗海水族館:水槽深十公尺是因為鯨鯊直立吃東西
- 沖繩美麗海水族館:鯨鯊斑點每隻不同、像指紋
- 沖繩美麗海水族館:珊瑚是動物,和褐蟲藻一起生活;水太熱會白化
- 沖繩美麗海水族館:大翅鯨冬天到溫暖的海生寶寶、會唱歌
- 沖繩美麗海水族館:沖繩麵只用小麥粉;以前用木灰水
- 沖繩美麗海水族館:壓克力牆厚六十公分、水量七千五百立方公尺
- 沖繩美麗海水族館:海牛、海龜、海豚的設施和展示的種類
- 沖繩美麗海水族館:四種動物吃的東西
- 西表島:西表島九成是森林、紅樹林
- 西表島:紅樹林的呼吸根和支柱根
- 西表島:銀葉樹的板根做船舵
- 西表島:由布島和西表島中間的海很淺,坐水牛車
- 西表島:貓科會收爪子;山豬、白腹秧雞、大冠鷲的樣子
- 奄美大島:森林、紅樹林;黑兔只在奄美大島和德之島;長相
- 奄美大島:和大陸分開,留下特有的動物;二〇二一年世界自然遺產
- 奄美大島:媽媽餵完奶把洞口塞住
- 奄美大島:大島紬的泥染
- 奄美大島:奄美星空河豚的圓形巢
- 奄美大島:雞飯淋雞湯,原本是招待官員的料理
- 琵琶湖:日本最大的湖,湖上有島;北湖和南湖、琵琶湖大橋
- 琵琶湖:冬天的全層循環,又叫琵琶湖的深呼吸
- 琵琶湖:魞是箭頭形的網,把魚引進壺裡,主要抓香魚
- 下關關門海峽:下關在本州最西邊、河豚集散地
- 下關關門海峽:走路的海底隧道,大約十五分鐘,中間有縣界
- 下關關門海峽:河豚吸水把身體變成兩倍以上;處理要執照
- 下關關門海峽:河豚的念法和「福」同音(說法之一)
- 下關關門海峽:巖流島原名船島,名字來自小次郎的稱號;島上有兩人的銅像
- 平泉中尊寺:一一二四年建成;現在在鋼筋混凝土的覆堂裡,用玻璃隔開
- 會津鶴城:紅瓦在會津的寒冷氣候也不易裂
- 水戶偕樂園:香味和開花時間
- 水戶偕樂園:偕樂園是日本三名園之一,以梅林聞名
- 川越小江戶:一天四次的時間;三層、16 公尺;以前人敲、現在自動
- 佐渡島朱鷺之森:一九八一年帶走最後五隻、二〇〇七年開始練習
- 立山黑部雪之大谷:風把雪吹來堆積;三月開始挖路;路線的說明
- 立山黑部雪之大谷:觀光巴士的高度
- 福井恐龍博物館:福井盜龍的大小、爪子、第一隻復原的肉食恐龍
- 福井恐龍博物館:福井龍的大小和頭骨;骨架的數量
- 牧之原茶園:採茶的季節、用機器和用手採
- 白川鄉合掌村:屋頂斜度四十五到六十度;雪多時還是要清
- 伊勢神宮:立柱、上棟、鋪屋頂、鋪白石、遷御的先後
- 高松栗林公園:摘嫩芽決定松樹形狀
- 吉野里歷史公園:高腳倉庫防潮、防老鼠
- 長崎出島:一號、二號倉庫放砂糖和蘇木,十四號放砂糖,十六號放丁香,銅倉庫放出口的銅;水門是貨物進出口;扇形人工島
- 別府地獄溫泉:氧化鐵染紅;白池遇冷變白;海地獄約 98 度;龍卷 30~40 分鐘噴一次
- 別府地獄溫泉:源泉數和湧出量日本第一
- 高千穗峽:熔結凝灰岩冷卻收縮產生柱狀節理
- 首里城:琉球和中國、日本、朝鮮、越南、泰國、爪哇、麻六甲做轉運貿易
- 首里城:萬國津梁之鐘的銘文
- 首里城:正殿 2026 年 11 月重建完成
- 松本城:其他四座城的層數和特徵
- 旭山動物園:散步是為了讓企鵝冬天有運動
- 旭山動物園:國王企鵝的樣子
- 上野動物園:上野動物園有這五種動物;大貓熊飼養到二〇二六年;一八八二年開園
- 上野動物園:大象、犀牛、長頸鹿、老虎的腳
- 大阪海遊館:每個水槽住的動物
- 大阪海遊館:花魁鳥、加州海獅住的地方;太平洋斑紋海豚只住北太平洋
