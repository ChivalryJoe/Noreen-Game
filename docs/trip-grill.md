# 「旅行去！」第 5 批：拷問題目和開工步驟

規格在 [`trip-spec.md`](trip-spec.md)。規格裡「已經決定的」不要再問。

## 要問清楚的 12 題

| # | 問題 | 建議 |
|---|---|---|
| 1 | 過一關 20 元，高雄高鐵來回約 314 元，等於 16 關，會不會太久？ | 先照真實物價，模擬後再決定要不要調過關的錢 |
| 2 | 旅行裡過了 3 天，農場、鰻的肚子要不要跟著過 3 天？ | 不要，照遊戲原本的時間 |
| 3 | 行程走到一半，好幾天沒開遊戲怎麼辦？ | 原地等，隨時接著走，不扣錢 |
| 4 | 中繼站可以選哪裡？ | 台灣 101 區都可以；日本用有景點的城市 |
| 5 | 小盆栽和植物卡做多少種？ | 盆栽先做 8 種；植物卡用現有的朋友圖 |
| 6 | 五星評分要不要讓兩隻鰻也各給一個？ | 不要，只有小朋友評 |
| 7 | 旅行途中可以去銀行領錢加預算嗎？ | 可以領存款；借錢只有回家不夠時才出現 |
| 8 | 真實世界整修或部分開放的地方（北投溫泉博物館、太魯閣部分步道）怎麼處理？ | 照樣能去，加一句「出發前先查有沒有開放」 |
| 9 | 提早回家，住宿全部退錢，和真實不一樣，可以嗎？ | 可以，遊戲不懲罰；補一句真實世界不一定能退 |
| 10 | 舊存檔以前去過的景點，再去要不要買票？ | 要，每一趟都重新買；以前拿到的東西都保留 |
| 11 | 在日本錢不夠回家，跟家人借的錢用哪種錢記？ | 一律換成台幣記，上限才算得清楚 |
| 12 | 銀行 200 元上限，回家不夠時可以超過嗎？ | 可以，只限回家最便宜的車票，不然會被困住 |

## 第一步：拷問（大約 30～60 分鐘，不寫程式）

打開遊戲資料夾的終端機，先看有沒有還沒存的修改。有列出已修改的檔案，或目前在 `main`，就先停下來。

```bash
git status
```

下載最新內容。**不要切到 `main`**，本機的美術母檔可能會被刪掉。

```bash
git fetch origin
```

```bash
git switch claude/content-overhaul
```

```bash
git pull --ff-only
```

在 Claude Code 輸入 `/grill`，看選單有沒有 `grill-with-docs`。沒有的話在終端機安裝這三個（少一個就不能用），再重開 Claude Code。

```bash
npx skills@latest add mattpocock/skills --skill=grill-with-docs --skill=grilling --skill=domain-modeling
```

開新對話，貼上：

```text
/grill-with-docs 請先讀 docs/trip-spec.md、docs/trip-grill.md、GLOSSARY.md 和 docs/adr/。照 docs/trip-grill.md 的 12 題拷問我，一次只問一題，每題附建議答案；發現新的矛盾也要問。「已經決定的」不要重問，和規格其他地方有衝突時以它為準。查得到的自己查。詞彙寫進 GLOSSARY.md（不要另外建 CONTEXT.md），難改又有取捨的決定才寫進 docs/adr/，計畫的修改寫回 docs/trip-spec.md。全程不要寫程式，也不要動 main。
```

問完後說：

```text
達成共識。請只 commit 這次改的文件，推上 claude/content-overhaul，不要動 main。
```

## 第二步：開工

再開一個新對話，貼上：

```text
請先讀 AGENTS.md 第 11 節起、docs/trip-spec.md、docs/trip-grill.md、docs/trip-prices.md、GLOSSARY.md 和 docs/adr/，再看 tripfare.js、tripride.js 兩支草稿。照規格做「旅行去！」第 5 批，可以用子代理，分工照規格的「子代理分工」。先用 Plan 模式列出檔案、存檔格式和函式介面給我核准，再動手。版本號從 eel-v232 開始。不改 SAVE_VER、不刪舊 MP3、不動 main、不開 PR。推之前先抓 claude/content-overhaul 最新版合併，規格的「驗證」全部通過才推。
```

一次只讓一個對話改這個資料夾，免得互相蓋到。
