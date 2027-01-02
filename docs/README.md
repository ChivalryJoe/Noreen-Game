# 文件目錄

只讀做這件事要用的那一份。改程式先問 `node tools/mod.js <模組>`，它會一起印出模組的注意事項。

| 要做的事 | 讀 |
|---|---|
| 每次都要遵守的規範 | `../AGENTS.md` |
| 寫程式的慣例和陷阱 | `conventions.md` |
| commit、推送、發版 | `release.md` |
| 查資料、開網頁 | `web-lookup.md` |
| 重構 | `refactor.md` |
| 選測試、跑測試 | `tests.md`（或直接 `node tools/mod.js test --run`） |
| 模組怎麼分、哪些能單獨打包販售 | `modularity.md`、`modules/` |
| 注音、字型、Emoji 圖 | `text-font-emoji.md` |
| 明信片、動植物、要小心的生物畫什麼 | `art-spec.md` |
| 畫圖的派工、驗收、裝圖 | `art-pipeline.md` |
| 場景的繪本風圖 | `scene-art.md` |
| 還沒開始的大項 | `roadmap.md` |
| 換電腦 | `筆電接手.md` |
| 架構決定、名詞 | `adr/`、`../GLOSSARY.md` |

## 各主題的企劃和規格

| 主題 | 文件 |
|---|---|
| 遊戲廳 7 款大作 | `game-hall-plan.md`、`animal-skills-proposal.md` |
| 守護家園 | `guard-td-overhaul-spec.md`、`多格塔位與全新關卡設計總結報告.md` |
| 旅行去！ | `trip-spec.md`（很長，先搜尋）、`trip-grill.md`、`trip-prices.md`、`trip-feats.md` |
| 小鎮、農場 | `town-city-plan.md`、`farm-spec.md`、`town-handoff.md` |
| 試玩頁 `try/` | `try-pages.md` |
| 風格樣稿 | `ui-proposal/` |

`trip-sources.md`（490 KB）、`診所知識來源.md`（200 KB）是來源清單，只用搜尋，不要整份讀。

## 做內容用的工具（在電腦上用）

| 工具 | 用途 |
|---|---|
| `tools/guard_editor.html` | 守護家園關卡和塔 |
| `tools/hole_editor.html` | 異洞雙鰻關卡：畫地圖、試玩、錄參考解、檢查標準 |
| `tools/hotspot.html` | 在大圖上標可以點的地方（自然偵探社、化石獵人） |
| `node tools/art_todo.mjs` | 還缺哪些全彩圖，產生下一批交接清單 |
| `node tools/pack.js <代號>` | 把一款遊戲單獨打包 |
