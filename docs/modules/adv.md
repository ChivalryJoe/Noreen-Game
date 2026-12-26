<!-- 只寫程式看不出來的事;檔案、相依、測試由 node tools/mod.js adv 算 -->
- `pests.js`（害蟲只在 `PEST_AT` 列的景點出現，第一次才演，之後看「觀察紀錄」；加景點要附出處）
- `advfit.js`（動物和景點的對照：`FIT_DEL`、`FIT_ADD`，標準是當地常見或有名，附出處；原始資料檔不動）
- `advmeet.js`（再遇到老朋友：句子在 `MEET`、景點專屬的在 `MEET_AT`；新朋友要補一句）
- `tripdir.js`（旅行導演：每次抵達的開場 `DIR_OPEN`、景點頁的「走走看看」、認識朋友的方法 `MEET_ACT`、明信片三種拿法和寄信、做過什麼記在 `S.did`；最近用過的不連續重複，稀有、傳說的朋友要看小遊戲星數。加新朋友時照習性加進 `MEET_CALL`、`MEET_QUIET`、`MEET_NIGHT`、`MEET_TRACK`、`MEET_HELP`、`MEET_POSE`，線索不清楚就寫進 `CLUE`；**不做餵食、觸摸、追逐野生動物的互動**）
- `tripspot.js`（景點招牌玩法 `SIG`：猴硐、野柳、七股、武陵、奈良；重算野柳全景要重看 `ROCK_ASK` 的取景）
- `pano.js`（360 度環顧，原生 WebGL；資料在 `PANO`，圖在 `img/pano/`，用 `tools/pano/yehliu.py` 算。現在只有野柳；畫風已選定**繪本感**，之後的景點都照這個做）。玩家看到的名稱是「旅行去！」，程式代號還是 `adv`
