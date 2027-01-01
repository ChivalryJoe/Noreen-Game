# 圖檔更新紀錄

每次美術交件接進遊戲後，在「更新紀錄」加一列，並把新檔名補進下面的清單。

- 遊戲讀的是 `img/friends/<id>.webp`、`img/postcards/<id>.webp`、`img/pests/<id>.webp`，下面列的就是這些檔。著色用的線圖是 `img/lines/friends/<id>.svg`、`img/lines/postcards/<id>.svg`。
- 每一個 id 都有兩張原始 PNG（全彩版、著色線圖），檔名同 id，放在 `img/friends_color/`、`img/friends_line/`、`img/postcards_color/`、`img/postcards_line/`、`img/pests_color/`、`img/pests_line/`。這 6 個資料夾不放進 git，只留在本機；第 1～10 批的 202 組可以從 git 歷史的 commit `1c6f6b9` 取回，**第 11～32 批的 426 組 git 裡沒有，要自己留備份**。
- 怎麼把新批次接進來：看 `docs/art-receive.md`。

## 進度

| 類別 | 遊戲裡的總數 | 全彩圖已接進遊戲 | 著色線圖已收到 | 著色線圖已接進遊戲 |
|---|---|---|---|---|
| 動植物朋友 | 375 | 375 | 375 | 375 |
| 明信片 | 239 | 239 | 239 | 239 |
| 要小心的生物 | 14 | 14 | 14 | 0 |

著色畫面從 eel-v235 起用新線圖。要小心的生物沒有著色玩法，線稿只留在本機。守護家園裡的害蟲仍用 `img/guard/pests/`。

## 更新紀錄

| 遊戲版本 | 日期 | 批次 | 新增朋友 | 新增明信片 | WebP 容量 |
|---|---|---|---|---|---|
| eel-v209 | 2026-12-24 | 第 1～10 批 | 141 | 61 | 朋友 5.2 MB、明信片 9.5 MB |
| eel-v244 | 2026-12-27 | 第 11～32 批 | 234 | 178 | 全部合計：朋友 13.5 MB、明信片 36.5 MB、要小心的生物 0.5 MB（這次新增 14 種）、線圖 17.2 MB |
| eel-v284 | 2027-01-01 | 重畫 7 張（彩圖＋線稿）：`dot`、`tide`、`flyingFish`、`bfZebra`、`swinhoe`、`wuling`、`bali` | 0 | 0 | 幾乎不變 |

重畫明信片線稿時，舊線稿要留在 `img/lines/postcards_old/`，並在 `minigames.js` 的 `LINE_OLD` 記下舊的格子數，孩子以前畫的作品才能繼續編輯。新舊線稿的格子數不能一樣。

## eel-v209 全彩朋友圖（141 張，`img/friends/`）

### 第 1–2 批：29 張（交件 2026-12-18，`8e0c93e`）

| 檔名 | 名稱 |
|---|---|
| `azalea.webp` | 玉山杜鵑 |
| `barbet.webp` | 五色鳥 |
| `bat.webp` | 蝙蝠 |
| `bfBirdwing.webp` | 黃裳鳳蝶 |
| `biscuit.webp` | 餅乾 |
| `blackBear.webp` | 台灣黑熊 |
| `blueTang.webp` | 藍倒吊 |
| `boxTurtle.webp` | 食蛇龜 |
| `bulbul.webp` | 白頭翁 |
| `cabbage.webp` | 翠玉白菜 |
| `capybara.webp` | 水豚 |
| `catCalico.webp` | 三花貓 |
| `civet.webp` | 白鼻心 |
| `dot.webp` | 點點 |
| `egret.webp` | 白鷺鷥 |
| `firefly.webp` | 螢火蟲 |
| `hermit.webp` | 寄居蟹 |
| `heron.webp` | 黑冠麻鷺 |
| `jpCrane.webp` | 丹頂鶴 |
| `jpSakura.webp` | 染井吉野櫻 |
| `jpTanuki.webp` | 日本狸 |
| `lanque.webp` | 台灣藍鵲 |
| `mochi.webp` | 麻糬 |
| `mud.webp` | 彈塗魚 |
| `muntjac.webp` | 山羌 |
| `panda.webp` | 大貓熊 |
| `pen.webp` | 水筆仔 |
| `swallow.webp` | 燕子 |
| `tide.webp` | 招潮蟹 |

### 第 3 批：14 張（交件 2026-12-23，`a57b656`）

| 檔名 | 名稱 |
|---|---|
| `butterfly.webp` | 蝴蝶 |
| `cat.webp` | 貓 |
| `catBlack.webp` | 黑貓 |
| `catBlue.webp` | 英國短毛貓 |
| `catOrange.webp` | 橘貓 |
| `catSiamese.webp` | 暹邏貓 |
| `catTabby.webp` | 虎斑貓 |
| `catTortie.webp` | 玳瑁貓 |
| `catWhite.webp` | 白貓 |
| `duck.webp` | 鴨子 |
| `gull.webp` | 海鷗 |
| `kingfisher.webp` | 翠鳥 |
| `owl.webp` | 領角鴞 |
| `turtle.webp` | 綠蠵龜 |

### 第 4–5 批：28 張（交件 2026-12-23，`27fa919`）

| 檔名 | 名稱 |
|---|---|
| `catBengal.webp` | 孟加拉貓 |
| `catCow.webp` | 乳牛貓 |
| `catFold.webp` | 折耳貓 |
| `catMaine.webp` | 緬因貓 |
| `catNorwegian.webp` | 挪威森林貓 |
| `catPersian.webp` | 波斯貓 |
| `catRagdoll.webp` | 布偶貓 |
| `catSilver.webp` | 銀漸層貓 |
| `catSphynx.webp` | 無毛貓 |
| `dogAkita.webp` | 秋田犬 |
| `dogBeagle.webp` | 米格魯 |
| `dogBorder.webp` | 邊境牧羊犬 |
| `dogBulldog.webp` | 鬥牛犬 |
| `dogChihuahua.webp` | 吉娃娃 |
| `dogCorgi.webp` | 柯基犬 |
| `dogDachshund.webp` | 臘腸狗 |
| `dogFrenchie.webp` | 法國鬥牛犬 |
| `dogGolden.webp` | 黃金獵犬 |
| `dogGsd.webp` | 德國狼犬 |
| `dogHusky.webp` | 哈士奇 |
| `dogLab.webp` | 拉布拉多犬 |
| `dogMaltese.webp` | 馬爾濟斯 |
| `dogPomeranian.webp` | 博美犬 |
| `dogPoodle.webp` | 貴賓狗 |
| `dogSchnauzer.webp` | 雪納瑞 |
| `dogShiba.webp` | 柴犬 |
| `dogTaiwan.webp` | 台灣土狗 |
| `dogYorkie.webp` | 約克夏梗 |

### 第 6 批：14 張（交件 2026-12-23，`2eedbe2`）

| 檔名 | 名稱 |
|---|---|
| `bfBlueTiger.webp` | 青斑蝶 |
| `bfCabbage.webp` | 紋白蝶 |
| `bfLeaf.webp` | 枯葉蝶 |
| `bfPaperkite.webp` | 大白斑蝶 |
| `bfPurpleCrow.webp` | 端紫斑蝶 |
| `bfPurpleEmperor.webp` | 大紫蛺蝶 |
| `bfSwallowtail.webp` | 黑鳳蝶 |
| `bfYellow.webp` | 黃蝶 |
| `dogBichon.webp` | 比熊犬 |
| `dogDalmatian.webp` | 大麥町 |
| `dogPug.webp` | 巴哥犬 |
| `dogSamoyed.webp` | 薩摩耶 |
| `dogShihTzu.webp` | 西施犬 |
| `dogStBernard.webp` | 聖伯納犬 |

### 第 7–10 批：56 張（交件 2026-12-23，`9556c28`）

| 檔名 | 名稱 |
|---|---|
| `bamboo.webp` | 孟宗竹 |
| `beeEater.webp` | 栗喉蜂虎 |
| `bfBlue.webp` | 藍灰蝶 |
| `bfGlassy.webp` | 青帶鳳蝶 |
| `bfGreen.webp` | 綠斑鳳蝶 |
| `bfMonarchStyle.webp` | 金斑蝶 |
| `bfPeacock.webp` | 孔雀蛺蝶 |
| `bfZebra.webp` | 玉帶鳳蝶 |
| `buzzard.webp` | 灰面鵟鷹 |
| `cactus.webp` | 仙人掌 |
| `cedar.webp` | 台灣杉 |
| `cherry.webp` | 山櫻花 |
| `cloudLeopard.webp` | 台灣雲豹 |
| `coconutCrab.webp` | 椰子蟹 |
| `cowHolstein.webp` | 乳牛 |
| `cowJersey.webp` | 娟姍牛 |
| `cowWater.webp` | 水牛 |
| `cowYellow.webp` | 黃牛 |
| `cypress.webp` | 紅檜 |
| `egretYellow.webp` | 黃頭鷺 |
| `flyingFish.webp` | 飛魚 |
| `gaillardia.webp` | 天人菊 |
| `goat.webp` | 台灣長鬃山羊 |
| `golden.webp` | 台灣欒樹 |
| `hawksbill.webp` | 玳瑁 |
| `horseshoeCrab.webp` | 鱟 |
| `kingBird.webp` | 黑枕藍鶲 |
| `leopardCat.webp` | 石虎 |
| `lily.webp` | 台灣百合 |
| `macaque.webp` | 台灣獼猴 |
| `maple.webp` | 台灣楓香 |
| `marten.webp` | 黃喉貂 |
| `mikado.webp` | 帝雉 |
| `orchid.webp` | 蝴蝶蘭 |
| `oriole.webp` | 朱鸝 |
| `otter.webp` | 歐亞水獺 |
| `owlBarn.webp` | 草鴞 |
| `owlLanyu.webp` | 蘭嶼角鴞 |
| `palm.webp` | 椰子樹 |
| `pangolin.webp` | 穿山甲 |
| `rabbit.webp` | 台灣野兔 |
| `reed.webp` | 蘆葦 |
| `salamander.webp` | 台灣山椒魚 |
| `salmon.webp` | 櫻花鉤吻鮭 |
| `sambarDeer.webp` | 水鹿 |
| `sikaDeer.webp` | 台灣梅花鹿 |
| `sperm.webp` | 抹香鯨 |
| `spinnerDolphin.webp` | 飛旋海豚 |
| `spoonbill.webp` | 黑面琵鷺 |
| `swinhoe.webp` | 藍腹鷴 |
| `tern.webp` | 黑嘴端鳳頭燕鷗 |
| `tit.webp` | 冠羽畫眉 |
| `treeFrog.webp` | 莫氏樹蛙 |
| `treeFrog2.webp` | 中國樹蟾 |
| `whistlingThrush.webp` | 台灣紫嘯鶇 |
| `whiteDolphin.webp` | 中華白海豚 |

## eel-v209 全彩明信片（61 張，`img/postcards/`）

### 第 1–2 批：13 張（交件 2026-12-18，`8e0c93e`）

| 檔名 | 名稱 |
|---|---|
| `bali.webp` | 八里渡船頭 |
| `chiang.webp` | 中正紀念堂 |
| `fort.webp` | 紅毛城 |
| `fuji.webp` | 富士山 |
| `fushimi.webp` | 伏見稻荷大社 |
| `kamakura.webp` | 鎌倉大佛 |
| `mangrove.webp` | 紅樹林 |
| `oldst.webp` | 淡水老街 |
| `sunmoonlake.webp` | 日月潭 |
| `taipei101.webp` | 台北101 |
| `taroko.webp` | 太魯閣 |
| `wharf.webp` | 漁人碼頭 |
| `yehliu.webp` | 野柳地質公園 |

### 第 3 批：6 張（交件 2026-12-23，`a57b656`）

| 檔名 | 名稱 |
|---|---|
| `beitou.webp` | 北投溫泉 |
| `longshan.webp` | 艋舺龍山寺 |
| `maokong.webp` | 貓空 |
| `npm.webp` | 故宮博物院 |
| `shilin.webp` | 士林夜市 |
| `zoo.webp` | 台北市立動物園 |

### 第 4–5 批：12 張（交件 2026-12-23，`27fa919`）

| 檔名 | 名稱 |
|---|---|
| `bitan.webp` | 碧潭 |
| `dadaocheng.webp` | 大稻埕 |
| `fulong.webp` | 福隆海水浴場 |
| `houtong.webp` | 猴硐貓村 |
| `jinshan.webp` | 金山老街 |
| `jiufen.webp` | 九份老街 |
| `keelung.webp` | 基隆廟口夜市 |
| `pingxi.webp` | 平溪天燈 |
| `sanxia.webp` | 三峽老街 |
| `wulai.webp` | 烏來瀑布 |
| `yangming.webp` | 陽明山擎天崗 |
| `yingge.webp` | 鶯歌陶瓷老街 |

### 第 6 批：6 張（交件 2026-12-23，`2eedbe2`）

| 檔名 | 名稱 |
|---|---|
| `beipu.webp` | 北埔老街 |
| `daxi.webp` | 大溪老街 |
| `lalashan.webp` | 拉拉山 |
| `nanliao.webp` | 新竹南寮漁港 |
| `neiwan.webp` | 內灣老街 |
| `shimen.webp` | 石門水庫 |

### 第 7–10 批：24 張（交件 2026-12-23，`9556c28`）

| 檔名 | 名稱 |
|---|---|
| `alishan.webp` | 阿里山 |
| `anping.webp` | 安平古堡 |
| `baguashan.webp` | 八卦山大佛 |
| `beigang.webp` | 北港朝天宮 |
| `chiayi.webp` | 嘉義文化路夜市 |
| `chikan.webp` | 赤崁樓 |
| `dongshi.webp` | 東石漁人碼頭 |
| `fengchia.webp` | 逢甲夜市 |
| `fenqihu.webp` | 奮起湖 |
| `gaomei.webp` | 高美濕地 |
| `guguan.webp` | 谷關溫泉 |
| `gukeng.webp` | 古坑華山咖啡 |
| `hehuan.webp` | 合歡山 |
| `lukang.webp` | 鹿港老街 |
| `nanzhuang.webp` | 南庄老街 |
| `qigu.webp` | 七股鹽山 |
| `qingjing.webp` | 清境農場 |
| `rainbow.webp` | 彩虹眷村 |
| `sanyi.webp` | 三義木雕街 |
| `shitoushan.webp` | 獅頭山 |
| `sicao.webp` | 四草綠色隧道 |
| `wuling.webp` | 武陵農場 |
| `xitou.webp` | 溪頭 |
| `yushan.webp` | 玉山 |

## eel-v244 全彩朋友圖（234 張，`img/friends/`，第 11–32 批）

| 檔名 | 名稱 |
|---|---|
| `abalone.webp` | 九孔 |
| `africanElephant.webp` | 非洲象 |
| `alpaca.webp` | 羊駝 |
| `anemone.webp` | 海葵 |
| `angelfish.webp` | 刺蓋魚 |
| `anglerfish.webp` | 鮟鱇魚 |
| `arapaima.webp` | 巨骨舌魚 |
| `arcticTern.webp` | 北極燕鷗 |
| `armBeetle.webp` | 台灣長臂金龜 |
| `asianElephant.webp` | 亞洲象 |
| `badger.webp` | 鼬獾 |
| `bambooPartridge.webp` | 竹雞 |
| `bambooViper.webp` | 赤尾青竹絲 |
| `barnacle.webp` | 藤壺 |
| `bass.webp` | 鱸魚 |
| `blackbulbul.webp` | 紅嘴黑鵯 |
| `blueWhale.webp` | 藍鯨 |
| `boxfish.webp` | 箱魨 |
| `brainCoral.webp` | 腦紋珊瑚 |
| `brittleStar.webp` | 陽遂足 |
| `butterflyfish.webp` | 蝴蝶魚 |
| `calla.webp` | 海芋 |
| `carp.webp` | 鯉魚 |
| `chicken.webp` | 土雞 |
| `chiton.webp` | 石鱉 |
| `chub.webp` | 苦花 |
| `clam.webp` | 文蛤 |
| `cleanerShrimp.webp` | 清潔蝦 |
| `cleanerWrasse.webp` | 裂唇魚 |
| `clown.webp` | 小丑魚 |
| `coati.webp` | 長鼻浣熊 |
| `cobra.webp` | 眼鏡蛇 |
| `conch.webp` | 海螺 |
| `cormorant.webp` | 鸕鷀 |
| `cosmos.webp` | 波斯菊 |
| `cowWagyu.webp` | 黑毛和牛 |
| `cutlass.webp` | 白帶魚 |
| `damselfish.webp` | 雀鯛 |
| `dogWhelk.webp` | 荔枝螺 |
| `dove.webp` | 珠頸斑鳩 |
| `drongo.webp` | 大卷尾 |
| `dumbo.webp` | 扁面蛸 |
| `dungBeetle.webp` | 糞金龜 |
| `fieldsnail.webp` | 田螺 |
| `fighter.webp` | 台灣鬥魚 |
| `gecko.webp` | 壁虎 |
| `giantSquid.webp` | 大王烏賊 |
| `giantclam.webp` | 硨磲貝 |
| `ginger.webp` | 野薑花 |
| `giraffe.webp` | 長頸鹿 |
| `goose.webp` | 鵝 |
| `gorilla.webp` | 大猩猩 |
| `greatWhite.webp` | 大白鯊 |
| `grouper.webp` | 石斑魚 |
| `hammerhead.webp` | 雙髻鯊 |
| `harborSeal.webp` | 海豹 |
| `hedgehog.webp` | 刺蝟 |
| `hippo.webp` | 河馬 |
| `hydrangea.webp` | 八仙花 |
| `isopod.webp` | 大王具足蟲 |
| `jpAlbatross.webp` | 短尾信天翁 |
| `jpAmamiRabbit.webp` | 奄美黑兔 |
| `jpAyu.webp` | 香魚 |
| `jpBeech.webp` | 日本山毛櫸 |
| `jpBeetle.webp` | 日本獨角仙 |
| `jpBiwaCatfish.webp` | 琵琶湖鯰 |
| `jpBlackBear.webp` | 日本黑熊 |
| `jpBoar.webp` | 日本野豬 |
| `jpBonito.webp` | 鰹魚 |
| `jpBrownBear.webp` | 北海道棕熊 |
| `jpCamellia.webp` | 山茶花 |
| `jpChrysanthemum.webp` | 菊花 |
| `jpCicada.webp` | 蟬 |
| `jpCrow.webp` | 大嘴烏鴉 |
| `jpDeer.webp` | 奈良鹿 |
| `jpDormouse.webp` | 日本睡鼠 |
| `jpDragonfly.webp` | 赤蜻蜓 |
| `jpDugong.webp` | 儒艮 |
| `jpEel.webp` | 日本鰻 |
| `jpFirefly.webp` | 源氏螢 |
| `jpFishOwl.webp` | 毛腿漁鴞 |
| `jpFlyingSquirrel.webp` | 日本鼯鼠 |
| `jpFox.webp` | 北海道赤狐 |
| `jpFujiSakura.webp` | 富士櫻 |
| `jpGiantSalamander.webp` | 日本大鯢 |
| `jpGinkgo.webp` | 銀杏 |
| `jpGoldfish.webp` | 金魚 |
| `jpHare.webp` | 日本野兔 |
| `jpHeron.webp` | 蒼鷺 |
| `jpHinoki.webp` | 日本扁柏 |
| `jpHumpback.webp` | 座頭鯨 |
| `jpHydrangea.webp` | 繡球花 |
| `jpIbis.webp` | 朱鷺 |
| `jpIriomote.webp` | 西表山貓 |
| `jpIris.webp` | 花菖蒲 |
| `jpKingCrab.webp` | 帝王蟹 |
| `jpLavender.webp` | 薰衣草 |
| `jpLoggerhead.webp` | 赤蠵龜 |
| `jpLongTailed.webp` | 北方長尾山雀 |
| `jpMacaque.webp` | 日本獼猴 |
| `jpMaple.webp` | 日本楓 |
| `jpMarten.webp` | 日本貂 |
| `jpMasu.webp` | 櫻鱒 |
| `jpMedaka.webp` | 日本青鱂 |
| `jpMikan.webp` | 溫州蜜柑 |
| `jpMisakiHorse.webp` | 御崎馬 |
| `jpMoss.webp` | 苔蘚 |
| `jpNemophila.webp` | 粉蝶花 |
| `jpNewt.webp` | 日本火腹蠑螈 |
| `jpOcto.webp` | 章魚 |
| `jpOrca.webp` | 虎鯨 |
| `jpPersimmon.webp` | 柿子樹 |
| `jpPheasant.webp` | 日本雉 |
| `jpPine.webp` | 日本黑松 |
| `jpPufferfish.webp` | 河豚 |
| `jpPuffin.webp` | 角嘴海雀 |
| `jpRail.webp` | 山原水雞 |
| `jpRapeseed.webp` | 油菜花 |
| `jpRice.webp` | 稻子 |
| `jpSalmon.webp` | 鮭魚 |
| `jpSaury.webp` | 秋刀魚 |
| `jpSeaBream.webp` | 真鯛 |
| `jpSeaEagle.webp` | 虎頭海鵰 |
| `jpSeaOtter.webp` | 海獺 |
| `jpSeal.webp` | 斑海豹 |
| `jpSerow.webp` | 日本羚羊 |
| `jpSnowCrab.webp` | 松葉蟹 |
| `jpSpiderCrab.webp` | 高腳蟹 |
| `jpSpiderLily.webp` | 彼岸花 |
| `jpSquid.webp` | 螢火魷 |
| `jpSquirrel.webp` | 日本松鼠 |
| `jpStagBeetle.webp` | 鍬形蟲 |
| `jpStoneTurtle.webp` | 日本石龜 |
| `jpSugi.webp` | 日本柳杉 |
| `jpSusuki.webp` | 芒草 |
| `jpSwan.webp` | 大天鵝 |
| `jpTea.webp` | 茶樹 |
| `jpTreeFrog.webp` | 日本雨蛙 |
| `jpUme.webp` | 梅花 |
| `jpUrchin.webp` | 海膽 |
| `jpWarbler.webp` | 日本樹鶯 |
| `jpWeasel.webp` | 日本鼬 |
| `jpWisteria.webp` | 紫藤 |
| `jpWoodpecker.webp` | 野口啄木鳥 |
| `jpYakusugi.webp` | 屋久杉 |
| `jpYellowtail.webp` | 鰤魚 |
| `jpYuzu.webp` | 柚子 |
| `kapok.webp` | 木棉花 |
| `kingPenguin.webp` | 國王企鵝 |
| `kite.webp` | 黑鳶 |
| `koala.webp` | 無尾熊 |
| `koi.webp` | 錦鯉 |
| `krill.webp` | 磷蝦 |
| `ladybug.webp` | 七星瓢蟲 |
| `leopard.webp` | 花豹 |
| `lion.webp` | 獅子 |
| `lionfish.webp` | 獅子魚 |
| `longhorn.webp` | 星天牛 |
| `lotus.webp` | 蓮花 |
| `mackerel.webp` | 鯖魚 |
| `magnolia.webp` | 玉蘭花 |
| `mallard.webp` | 綠頭鴨 |
| `mandarin.webp` | 鴛鴦 |
| `manta.webp` | 鬼蝠魟 |
| `marlin.webp` | 旗魚 |
| `milkfish.webp` | 虱目魚 |
| `miniDonkey.webp` | 迷你驢 |
| `mole.webp` | 台灣鼴鼠 |
| `mongoose.webp` | 食蟹獴 |
| `moonJelly.webp` | 海月水母 |
| `moorhen.webp` | 紅冠水雞 |
| `mullet.webp` | 烏魚 |
| `mussel.webp` | 淡菜 |
| `myna.webp` | 白尾八哥 |
| `nightHeron.webp` | 夜鷺 |
| `nudibranch.webp` | 海蛞蝓 |
| `okapi.webp` | 霍加狓 |
| `orangutan.webp` | 紅毛猩猩 |
| `osmanthus.webp` | 桂花 |
| `oyster.webp` | 蚵仔 |
| `parrotfish.webp` | 鸚哥魚 |
| `pelicanEel.webp` | 吞噬鰻 |
| `phoenix.webp` | 鳳凰花 |
| `pigeon.webp` | 鴿子 |
| `pigtailMacaque.webp` | 豬尾猴 |
| `pitViper.webp` | 龜殼花 |
| `plum.webp` | 國花梅花 |
| `polarBear.webp` | 北極熊 |
| `pondTurtle.webp` | 斑龜 |
| `pygmyGoat.webp` | 侏儒羊 |
| `pygmyHippo.webp` | 侏儒河馬 |
| `redPanda.webp` | 小貓熊 |
| `redSquirrel.webp` | 赤腹松鼠 |
| `rhino.webp` | 犀牛 |
| `rhinoBeetle.webp` | 獨角仙 |
| `roselle.webp` | 洛神花 |
| `scallop.webp` | 扇貝 |
| `scarab.webp` | 金龜子 |
| `seaCucumber.webp` | 海參 |
| `seaHare.webp` | 海兔 |
| `seaLion.webp` | 海獅 |
| `seabream.webp` | 嘉鱲魚 |
| `seahorse.webp` | 海馬 |
| `serpentEagle.webp` | 大冠鷲 |
| `shijimi.webp` | 蜆 |
| `shoebill.webp` | 鯨頭鸛 |
| `skink.webp` | 麗紋石龍子 |
| `snowLeopard.webp` | 雪豹 |
| `snowyOwl.webp` | 雪鴞 |
| `stagBeetle.webp` | 台灣大鍬形蟲 |
| `staghornCoral.webp` | 鹿角珊瑚 |
| `starfish.webp` | 海星 |
| `stripeSquirrel.webp` | 條紋松鼠 |
| `sunBear.webp` | 馬來熊 |
| `sunfish.webp` | 翻車魚 |
| `sunflower.webp` | 向日葵 |
| `tiger.webp` | 老虎 |
| `tilapia.webp` | 吳郭魚 |
| `treeLizard.webp` | 斯文豪氏攀蜥 |
| `tuna.webp` | 黑鮪魚 |
| `tung.webp` | 油桐花 |
| `turban.webp` | 蠑螺 |
| `turkey.webp` | 火雞 |
| `vampireSquid.webp` | 幽靈蛸 |
| `venus.webp` | 海瓜子 |
| `weasel.webp` | 黃鼠狼 |
| `weevil.webp` | 象鼻蟲 |
| `whaleShark.webp` | 鯨鯊 |
| `whiteeye.webp` | 綠繡眼 |
| `wildBoar.webp` | 山豬 |
| `wisteria.webp` | 紫藤花 |
| `wolf.webp` | 狼 |
| `woodpecker.webp` | 小啄木 |
| `zebra.webp` | 斑馬 |

## eel-v244 全彩明信片（178 張，`img/postcards/`，第 11–32 批）

| 檔名 | 名稱 |
|---|---|
| `aizu.webp` | 會津鶴城 |
| `aizu~1.webp` | 會津鶴城・大內宿 |
| `akita.webp` | 秋田犬的故鄉 |
| `amami.webp` | 奄美大島 |
| `aomori.webp` | 青森與白神山地 |
| `arashiyama.webp` | 嵐山竹林 |
| `asahiyama.webp` | 旭山動物園 |
| `asahiyama~1.webp` | 旭山動物園・企鵝館 |
| `asahiyama~2.webp` | 旭山動物園・海豹館 |
| `asakusa.webp` | 淺草雷門 |
| `beigan.webp` | 芹壁村 |
| `beppu.webp` | 別府地獄溫泉 |
| `beppu~1.webp` | 別府地獄溫泉・鶴見岳 |
| `biwako.webp` | 琵琶湖 |
| `budai.webp` | 布袋港 |
| `budai~1.webp` | 布袋港・洲南鹽場 |
| `budai~2.webp` | 布袋港・高跟鞋教堂 |
| `chaojing.webp` | 潮境公園 |
| `chaojing~1.webp` | 潮境公園與海科館・海洋科技博物館 |
| `chimei.webp` | 奇美博物館 |
| `chishang.webp` | 池上伯朗大道 |
| `churaumi.webp` | 沖繩美麗海水族館 |
| `cijin.webp` | 旗津 |
| `coast17.webp` | 新竹十七公里海岸 |
| `coast17~1.webp` | 新竹十七公里海岸・南寮漁港 |
| `dogo.webp` | 道後溫泉 |
| `donding.webp` | 鹿谷凍頂茶園 |
| `donding~1.webp` | 鹿谷凍頂茶園・雲霧山景 |
| `dongyin.webp` | 東引燈塔 |
| `dulan.webp` | 都蘭新東糖廠 |
| `dulan~1.webp` | 都蘭新東糖廠・都蘭山海景 |
| `eluanbi.webp` | 鵝鑾鼻燈塔 |
| `fanshed.webp` | 彰化扇形車庫 |
| `foguang.webp` | 佛光山 |
| `fukui.webp` | 福井恐龍博物館 |
| `fukui~1.webp` | 福井恐龍博物館・東尋坊 |
| `fukuoka.webp` | 福岡屋台 |
| `furano.webp` | 富良野薰衣草田 |
| `guangfu.webp` | 光復糖廠 |
| `guangfu~1.webp` | 光復糖廠・日式木屋 |
| `guanziling.webp` | 關子嶺 |
| `guishan.webp` | 龜山島 |
| `guningtou.webp` | 古寧頭 |
| `guningtou~1.webp` | 古寧頭・北山古洋樓 |
| `hakodate.webp` | 函館夜景 |
| `hakone.webp` | 箱根溫泉與大涌谷 |
| `hccity.webp` | 新竹都城隍廟 |
| `hccity~1.webp` | 新竹都城隍廟・城隍廟前小吃街 |
| `hengchun.webp` | 恆春古城 |
| `hengchun~1.webp` | 恆春古城・恆春老街 |
| `heping.webp` | 和平島公園 |
| `heping~1.webp` | 和平島公園・千疊敷岩台 |
| `hinoki.webp` | 檜意森活村 |
| `hinoki~1.webp` | 檜意森活村・北門驛 |
| `hiraizumi.webp` | 平泉中尊寺 |
| `hiraizumi~1.webp` | 平泉中尊寺・毛越寺庭園 |
| `hiroshima.webp` | 宮島嚴島神社 |
| `hualienport.webp` | 花蓮賞鯨 |
| `iriomote.webp` | 西表島 |
| `ise.webp` | 伊勢神宮 |
| `ise~1.webp` | 伊勢神宮・夫婦岩 |
| `izumo.webp` | 出雲大社 |
| `jiaoxi.webp` | 礁溪溫泉 |
| `jibei.webp` | 吉貝 |
| `jigokudani.webp` | 地獄谷野猿公苑 |
| `jiji.webp` | 集集小火車與綠色隧道 |
| `jiji~1.webp` | 集集小火車與綠色隧道・綠色隧道 |
| `juguang.webp` | 金門莒光樓 |
| `kagoshima.webp` | 櫻島火山 |
| `kairakuen.webp` | 水戶偕樂園 |
| `kairakuen~1.webp` | 水戶偕樂園・好文亭 |
| `kaiyukan.webp` | 大阪海遊館 |
| `kaiyukan~1.webp` | 大阪海遊館・太平洋水槽 |
| `kanazawa.webp` | 金澤兼六園 |
| `kawagoe.webp` | 川越小江戶 |
| `kawagoe~1.webp` | 川越小江戶・冰川神社 |
| `kenting.webp` | 墾丁 |
| `kobe.webp` | 神戶港與北野異人館 |
| `kochi.webp` | 高知桂濱與鰹魚 |
| `kumamoto.webp` | 熊本城與阿蘇 |
| `kumano.webp` | 熊野古道 |
| `kusatsu.webp` | 草津溫泉湯畑 |
| `kusatsu~1.webp` | 草津溫泉湯畑・湯釜火山湖 |
| `kushiro.webp` | 釧路濕原 |
| `lantan.webp` | 蘭潭風景區 |
| `lanyu.webp` | 蘭嶼 |
| `liushi.webp` | 六十石山金針花 |
| `liushi~1.webp` | 六十石山金針花・小瑞士觀景台 |
| `liyu.webp` | 鯉魚潭 |
| `longtan.webp` | 龍潭大池 |
| `longtan~1.webp` | 龍潭大池・跨湖吊橋 |
| `lotus.webp` | 高雄蓮池潭 |
| `ludao.webp` | 綠島 |
| `luodong.webp` | 羅東夜市 |
| `luye.webp` | 鹿野高台 |
| `makinohara.webp` | 牧之原茶園 |
| `makinohara~1.webp` | 牧之原茶園・蒸汽火車 |
| `maolin.webp` | 茂林紫蝶幽谷 |
| `matsumoto.webp` | 松本城 |
| `matsumoto~1.webp` | 松本城・上高地河童橋 |
| `mazu.webp` | 澎湖天后宮 |
| `meinong.webp` | 美濃客家小鎮 |
| `meinong~1.webp` | 美濃客家小鎮・美濃田野 |
| `nagasaki.webp` | 長崎出島 |
| `nagasaki~1.webp` | 長崎出島・眼鏡橋 |
| `nagasaki~2.webp` | 長崎出島・稻佐山夜景 |
| `nagoya.webp` | 名古屋城 |
| `nangan.webp` | 南竿 |
| `nara.webp` | 奈良公園 |
| `narita.webp` | 成田山新勝寺 |
| `narita~1.webp` | 成田山新勝寺・表參道老街 |
| `naruto.webp` | 鳴門漩渦 |
| `naruto~1.webp` | 鳴門漩渦・大鳴門橋 |
| `ncfta.webp` | 傳統藝術中心 |
| `ncfta~1.webp` | 傳統藝術中心・冬山河畔 |
| `nikko.webp` | 日光東照宮 |
| `nmmba.webp` | 海洋生物博物館 |
| `noboribetsu.webp` | 登別地獄谷 |
| `okayama.webp` | 岡山後樂園 |
| `opera.webp` | 台中國家歌劇院 |
| `opera~1.webp` | 台中國家歌劇院・草悟道 |
| `osaka.webp` | 大阪城與道頓堀 |
| `otaru.webp` | 小樽運河 |
| `penghu_qimei.webp` | 七美雙心石滬 |
| `penghubridge.webp` | 澎湖跨海大橋 |
| `pier2.webp` | 駁二藝術特區 |
| `qingshui.webp` | 清水斷崖 |
| `qishan.webp` | 旗山老街 |
| `qishan~1.webp` | 旗山老街・旗山車站 |
| `qixingtan.webp` | 七星潭 |
| `sado.webp` | 佐渡島朱鷺之森 |
| `sado~1.webp` | 佐渡島朱鷺之森・佐渡金山 |
| `sandimen.webp` | 三地門 |
| `sanxiantai.webp` | 三仙台 |
| `sapporo.webp` | 札幌大通公園 |
| `sendai.webp` | 仙台七夕與青葉城 |
| `shimonoseki.webp` | 下關關門海峽 |
| `shirakawago.webp` | 白川鄉合掌村 |
| `shirakawago~1.webp` | 白川鄉合掌村・雪景展望台 |
| `shiretoko.webp` | 知床半島 |
| `shoushan.webp` | 壽山動物園 |
| `shuitou.webp` | 水頭聚落 |
| `shuri.webp` | 首里城 |
| `shuri~1.webp` | 首里城・守禮門 |
| `suao.webp` | 蘇澳冷泉 |
| `taimali.webp` | 太麻里日出 |
| `taimali~1.webp` | 太麻里日出・金針山 |
| `taipingshan.webp` | 太平山 |
| `takachiho.webp` | 高千穗峽 |
| `takachiho~1.webp` | 高千穗峽・天岩戶神社 |
| `takamatsu.webp` | 高松栗林公園 |
| `takamatsu~1.webp` | 高松栗林公園・屋島 |
| `tottori.webp` | 鳥取砂丘 |
| `toyama.webp` | 立山黑部雪之大谷 |
| `toyama~1.webp` | 立山黑部雪之大谷・黑部水壩 |
| `tsukiji.webp` | 築地市場 |
| `ueno.webp` | 上野動物園 |
| `ueno~1.webp` | 上野動物園・五重塔 |
| `wangan.webp` | 望安綠蠵龜保護區 |
| `wanggong.webp` | 王功漁港 |
| `wanggong~1.webp` | 王功漁港・蚵田潮間帶 |
| `wutai.webp` | 霧台魯凱石板屋 |
| `wutai~1.webp` | 霧台魯凱石板屋・石板屋 |
| `xiaoliuqiu.webp` | 小琉球 |
| `xiluo.webp` | 西螺大橋 |
| `xiluo~1.webp` | 西螺大橋・西螺老街 |
| `xinpu.webp` | 新埔柿餅 |
| `xinpu~1.webp` | 新埔柿餅・新埔老街 |
| `xitai.webp` | 西嶼西台古堡 |
| `xitai~1.webp` | 西嶼西台古堡・西嶼海岸 |
| `yakushima.webp` | 屋久島 |
| `yoshinogari.webp` | 吉野里歷史公園 |
| `yoshinogari~1.webp` | 吉野里歷史公園・高床倉庫 |
| `yujing.webp` | 玉井芒果山 |
| `yuli.webp` | 玉里 |
| `zao.webp` | 藏王樹冰與狐狸村 |
| `zhaishan.webp` | 翟山坑道 |
| `zhiben.webp` | 知本溫泉 |

## eel-v244 要小心的生物（14 張，`img/pests/`，第 11–32 批）

| 檔名 | 名稱 |
|---|---|
| `applesnail.webp` | 福壽螺 |
| `armyworm.webp` | 斜紋夜盜蟲 |
| `bass.webp` | 大口黑鱸 |
| `fireant.webp` | 紅火蟻 |
| `giantsnail.webp` | 非洲大蝸牛 |
| `hornet.webp` | 虎頭蜂 |
| `ibis.webp` | 埃及聖䴉 |
| `litchibug.webp` | 荔枝椿象 |
| `melonfly.webp` | 瓜實蠅 |
| `mikania.webp` | 小花蔓澤蘭 |
| `raccoon.webp` | 浣熊 |
| `redback.webp` | 赤背蜘蛛 |
| `slider.webp` | 巴西龜 |
| `tilapia.webp` | 吳郭魚 |
