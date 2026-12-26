# 程式慣例與陷阱

改遊戲程式前看一次。各模組自己的陷阱在 `docs/modules/`。

- 全域腳本：後載入的檔可以重新指派前面的全域函式（wrapper 模式，例如 `town = function…`）；頂層 `const` 跨檔共用（`TOWN_TABS`、`TOWN_FN`、`COLL_EXTRA`、`OUTFIT_EXTRA`、`FEST_X`、`DECOR`…）。
- UI 工具：`screen` `btn` `put` `overlay` `toast` `say` `zh` `dialog` `tapTask` `dragGhost` `upg`（圖片升級含備援）`face` `ico` `earn/spend/wallet` `careXP`。
- 小遊戲：`GAMES[key]=(play,done,loc,Ls)=>{…return {hint,stop}}`、`MGL[key]` 關卡表、`STAR_RULES[key]`、`done({sc, ok:[ok2,ok3], rules})`；名稱與順序在 `emini.js` 的 `GAME_NAMES`/`GAME_ORDER`；`mgPlay(key, 關卡)`（life.js）直接開一關。通則只在第一次進入時出現，角落「關卡說明」有新元素時亮紅點；`MG_QUIET` 讓遊戲初始化時的 `say` 靜音。
- 存檔：全域 `S`，`savedb.js` 的 `SAVE_VER = 7`；升版前先備份到 IndexedDB，備份失敗就不升；新欄位要能從舊存檔補上。
- `gDay()` 回傳**日期字串**，日數運算用 `dayNum(gDay())`。
- **視口**：1024×768 舞台放在 `#vp` 裡；`uikit.js` 的 `fit()` 只用 visualViewport 決定 `#vp` 大小，舞台扣掉安全區後等比例置中（`window.SC` 是縮放比）。不要再加回 body 位移、scrollTo、輪詢重算這些舊做法。
- **注音**：`zh()` / `zyHTML()`（uikit.js）產生 `.zy` 標記（`.p/.b/.sy/.tn`），**不是 `<ruby>`**。`html{-webkit-text-size-adjust:100%}` 不能拿掉，不然 iPad 會自動放大小字，讓注音疊在一起。
- **語音**：`voice.js` 的 `speakDevice` 會先套 `TTS_FIX` 破音字整詞替換表（只影響裝置朗讀，mp3 的檔名 key 不變）。
- **canvas**：`uikit.js` 包了 `fillText`：fillStyle 是漸層時暫時換成純色（WebKit 會把 emoji 塗成漸層剪影）。
- **除錯**：網址加 `?debug`（或 `#debug`）會顯示舞台紅框、四角色塊、視窗與注音量測。舊的 `#vv` 已經失效。
- 換行：用 node 改檔時，搜尋字串要能同時對上 `\r?\n`（曾經因此把整個檔案重複貼上一次）；新檔用 LF。
