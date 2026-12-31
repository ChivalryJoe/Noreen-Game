# 測試與驗證指令

平常用 `node tools/mod.js test` 列出這次要跑的（加 `--run` 直接跑）。這裡是全部指令的說明；用法以各檔檔頭為準。

改完守護家園跑這一串（可以同時跑）：

```bash
node tools/gd_dmg_test.js && node tools/gd_content_test.js && node tools/gd_roundtrip_test.js && node tools/gd_auto_test.js && node tools/gd_check.js -u && node tools/gd_smoke.js
```

| 指令 | 驗什麼 |
|---|---|
| `node tools/release_test.js` | **上線前跑這一支就好**：`modules.json` 和 `try_test.js` 的全部測試，長的拆段、同時跑 5 支，內容沒變的不重跑。`--list` 只看要跑什麼、要多久；後面加名稱開頭（`town hole`）只跑那幾支；`--fresh` 全部重跑 |
| `node tools/gd_check.js -u` | 機制單元測試和守護家園文字的注音缺字。不加 `-u` 會多跑「科技樹全部點滿」的整關模擬 |
| `node tools/gd_dmg_test.js` | 攻防公式：物理、魔法、真實、克制、元素 |
| `node tools/gd_content_test.js` | 內容：塔、積木、進化、合體、戰術領域、平衡 |
| `node tools/gd_grid_test.js` | 虛線格子和佔地 |
| `node tools/gd_school_test.js` | 流派規則(座位、群落、換元素、狀態疊加)、雷達圖的六軸只有一個來源、座數和強度的關係(`-q` 不跑實戰)。`-r` 量理化派比其他三派強幾倍(約 3 分鐘,上限 2 倍,2026-12-24 是 2.17 倍,還沒達標)。改了 `GD.SCHOOLS`、`guard_bal.js` 就跑 |
| `node tools/gd_roundtrip_test.js` | 編輯器匯出 `guard_data.js` 再載入，值真的進去 |
| `node tools/gd_auto_test.js` | 英雄自動戰鬥（`-v` 印每一關的比較） |
| `node tools/gd_smoke.js [game\|editor\|board]` | 遊戲、編輯器、試看板的畫面冒煙測試。**要有 playwright 才測得到遊戲畫面**；沒有的話自動改跑下一列，只測編輯器和試看板 |
| `node tools/gd_page_smoke.js` | 編輯器、試看板冒煙測試，只要電腦有 Chrome。改了編輯器或試看板就跑 |
| `node tools/gd_campaign.js 1` | 第 1 章整章實戰驗證；1～6 可以分開同時跑 |
| `node tools/gd_campaign.js n3 h5` | 只看普通第 3 關、困難第 5 關 |
| `node tools/gd_campaign.js seq` | 只打普通模式，一路打到最後 |
| `node tools/gd_campaign.js adv` | 出門冒險的短關 |
| `node tools/gd_campaign.js card` | 補給箱每次都選第一張，72 關照樣過得了（後面加 1～6 只看那一章）。改了 `GD.DRAFT` 就跑 |
| `node tools/card_art.js [代號]` | 重畫補給箱卡片的圖（`img/guard/cards/`），要有 playwright 和 Pillow |
| `node tools/gd_bal.js [塔的代號]` | 每一條進化路線的性價比都要在 ±15% 內，不是只看平均 |
| `node tools/gd_base.js > x.json` | 改 `guard.js` 前後各跑一次再 diff，看結果有沒有變 |
| `node tools/town_test.js` | 小鎮骨架：訂單和心願一定拿得到、不會重複給獎勵、換日、施工、藍圖、舊存檔。也驗農場：小鎮需要的作物、每種作物都有田和圖。也驗海灣新區的三棟建築和雜貨舖包裹，以及場景底座和農場的季節、任務、地力、星星、機器、市集、收成祭、護田。改了 `townmap.js`、`townbay.js`、`grocer.js`、`scenekit.js`、`farm.js`、`farmdata.js`、`farmplay.js`、`farmcare.js`、田地分類或食材、料理資料就跑 |
| `node tools/try_test.js [頁]` | 試玩頁 `try/`（牧場、農場、打工、診所，和遊戲廳新作的 5 個原型；網址加 `?try`，說明在 `docs/try-pages.md`）：存檔保護、規則、每個玩法、注音、字型、四頁互通。改了 `try/` 就跑，要有 playwright |
| `node tools/hn_check.js` | 虎頭蜂關卡（`1-8 12` 只看指定的關） |
| `node tools/eel_test.js` | 小遊戲（畫線保護、泡泡、渡河、停車、虎頭蜂）畫的鰻和大廳一樣，換衣服、睡衣、圖載不到都對。改了 `games2.js` 的 `eelImage`、`outfits.js` 的 `outfitImg` 就跑，要有 playwright |
| `node tools/line_art.mjs [check]` | 把本機線稿母檔描成 `img/lines/` 的向量線圖；`check` 看有沒有和全彩圖成對、格子數合不合理 |
| `node tools/study_art.js [代號]` | 重畫書房的家具和書（`--sheet x.png` 排總表）；位置要和 `study.js` 的 `ST` 一起改。`node tools/icon_art.js` 重做主畫面圖示和網址預覽圖 `og.jpg`。都要有 playwright |
| `node tools/sw_test.js` | service worker：語音快取、分段請求（206）、全景圖看過一次離線也能開、離線、逾時，`FILES` 列的檔案都存在。改了 `sw.js` 或增刪檔案就跑 |
| `node tools/adv_test.js [data\|flow\|meet\|dir\|save\|pano\|trip\|fps]` | 旅行去！：189 個景點、375 位朋友、14 種害蟲都在而且遇得到；日本的害蟲規則、交通工具；動物和景點的對照表；進景點 → 過關 → 回景點頁；再遇到老朋友的每一種；`dir` 是旅行導演（開場不連續重複、每種認識方法、明信片和寄信、紀念章、5 個招牌玩法，約 1 分半）；舊存檔數量不變；野柳全景能拖、換站、點介紹、退回平面圖；新文字的注音和字型。`trip` 跑 `tools/trip_test/` 的每一支（價格路線、算錢、逛街、特殊條件、日記、走完一趟、文字和查證版本一致），後面加組名只跑那幾組，例如 `trip money`；`trip lines` 是新線圖上色和珍藏版，`trip study` 是書房，`trip diary` 含感想。`fps` 只量全景每秒張數。要有 playwright。改了 `pests.js`、`adv*.js`、`trip*.js`、`pano.js`、景點或朋友資料就跑 |
| `python tools/pano/yehliu.py --out img/pano` | 重算野柳全景（繪本感 3 站），要有 Python 3.13 和 `bpy`、`numpy`、`pillow`；`--quick` 先出小圖，參數看檔頭。全部重算約 15 分鐘（4 核心 CPU，不需要顯示卡） |
| `node tools/gd_sprite_test.js` | 守護家園的 emoji 離屏小圖快取 |
| `node tools/gd_art_test.js` | 每座塔、合體塔、害蟲、機關、地上區域、圖示、地圖裝飾都有圖，也沒有多出來的。加了新塔、害蟲、地圖就跑 |
| `node tools/guard_art.js [類別/代號]` | 重畫守護家園的場景、塔、害蟲、朋友英雄、圖示（`--sheet x.png` 另外排總表），要有 playwright 和 Pillow。共用的畫法在 `tools/art_kit.js`，改了補給箱卡片也會變 |
| `node tools/emo_art.js [代號或檔名]` | 重畫全遊戲 Emoji 換的圖（`img/emo/`）並重做 `emolist.js`（`--list` 只重做對照表，`--sheet x.png` 排總表），要有 playwright 和 Pillow。圖的程式在 `tools/emo_art/` |
| `node tools/web.mjs <網址> [關鍵字]` | 查網頁的工具（第 13 節「查資料、開網頁」）。改了它就跑 `node tools/web.mjs selftest`，不連網路 |
| `node tools/zy_dict.mjs 字或詞` | 查讀音：教育部辭典加 3 份公開資料，和遊戲現在標的注音。`--missing` 列出全遊戲沒有注音的字。資料在 `.scratch/`，第一次會下載 |
| `node tools/sfx_test.js` | 真實音效(`audio/sfx/`)放得出來、關聲音會停、載不到改放合成音。改了 `uikit.js` 的 `sfx` 或換音檔就跑,要有 playwright。剪音檔用 `node tools/mp3_cut.js` |
| `node tools/emo_test.js` | 遊戲檔裡的 Emoji 都有圖、對照表指到的圖都在、沒有多的圖。用了新的 Emoji 或改了 `img/emo/` 就跑（`-v` 列出不換的） |

- 改了關卡、塔、害蟲的數值：跑整章實戰驗證 `gd_campaign.js`，再用 `gd_bal.js` 看數值有沒有偏掉。
- `tools/gd_smoke_edit.js` 是 `gd_smoke.js` 用的模組，不能單獨跑；`gd_fix.js`、`gd_test_nodes.js` 是測試資料。
- 改過的 JS 都先跑 `node --check <檔案>`。
- 沒有 playwright 時，遊戲畫面要用專案負責人本機的冒煙工具（不在這個倉庫）；沒跑就在回報寫明。
- 觸控手感、iPad Safari 才有的行為，電腦測不到，一律標「待實機驗證」。
