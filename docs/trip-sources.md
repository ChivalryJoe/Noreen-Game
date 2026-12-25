# 景點知識來源

「旅行去！」第 5 批用的知識：景點成就的特殊條件（[`trip-feats.md`](trip-feats.md)）、重寫的介紹和知識問答（`triptext.js`）。目前 10 個景點，全部應該是 189 個。

- 🟢：至少 2 個不同機構的網頁支持（維基百科不管哪一種語言，都只算 1 個）。🟡：只有 1 個來源，或只有間接依據。
- 「來源」只列真的用 `tools/web.mjs` 打開讀過的頁，沒有只看搜尋摘要就列進來的。
- 每個景點先列做特殊條件要用的內容（步驟的順序、答案、要注意的事），開工時直接用，不用再查一次。
- 這是程式查資料核對的，不是專家審的。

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

### 草津溫泉湯畑（`kusatsu`）

特殊條件「攪溫泉好手」：跟著節奏，用長木板攪動熱水，讓它變涼

- 為什麼要攪:溫泉剛流出來大約五十到九十度,太燙不能泡;加冷水會變淡,所以用長木板攪動讓它變涼。
- 這個動作叫「湯揉」(湯もみ),大家一邊唱草津節,一邊照節奏攪。
- 現在介紹裡的「湧出的熱水量是日本第一」是對的(每分鐘三萬兩千公升以上,自然湧出)。

來源：

- 🟢 用木板攪溫泉降溫(湯もみ);自然湧出量日本第一（特殊條件）：[日本國土交通省 草津溫泉](https://www.mlit.go.jp/tagengo-db/H30-00374.html)、[維基百科 草津温泉](https://ja.wikipedia.org/wiki/%E8%8D%89%E6%B4%A5%E6%B8%A9%E6%B3%89)

## 🟡 清單（18 條，沒有把握的先看這裡）

- 故宮博物院:近七十萬件,大多是皇宮舊藏;一九六五年在台北開幕;北溝庫房和 U 形山洞
- 故宮博物院:書畫每三個月更換(原因是怕光,一般的保存原則)
- 士林夜市:大餅包小餅的做法
- 士林夜市:竹籤丟進垃圾桶(生活常識)
- 高美濕地:退潮時招潮蟹出來覓食(一般習性)
- 鹿港老街:老街前面開店、後面臨河卸貨
- 鹿港老街:半邊井留一半給沒能力挖井的人
- 鹿港老街:不見天街的棚子,一九三四年拓寬時拆除
- 鹿港老街:鳳眼糕的形狀和材料
- 阿里山:紅檜是台灣特有種
- 阿里山:鄒族、達邦、特富野、庫巴
- 赤崁樓:第十座底座落水,後來在保安宮
- 赤崁樓:紅毛指荷蘭人的髮色(一般說法)
- 小琉球:海龜要靜靜觀賞,不驚擾
- 小琉球:三年一科迎王、送王船
- 富士山:二〇一三年世界文化遺產,信仰和藝術
- 奈良公園:大佛高約十四點七公尺,七五二年開眼
- 奈良公園:秋天的切鹿角;鹿角每年重長
