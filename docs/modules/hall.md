<!-- 只寫程式看不出來的事;檔案、相依、測試由 node tools/mod.js hall 算 -->
- `emini.js`（名稱和順序）、`minigames.js`、`games2.js`、`foodweb.js`、`photo.js`、`ecodata.js`（共用自然資料：誰吃誰、腳印、叫聲）、`parking*.js`、`sokoban.js`、`ferry.js`、`rhythm.js` 等；求解器走 `solverw.js`
- 小遊戲的介面：`GAMES[代號] = (play, done, loc, Ls) => { … return { hint, stop } }`、關卡表 `MGL[代號]`、星星條件 `STAR_RULES[代號]`、`done({ sc, ok: [ok2, ok3], rules })`。名稱和順序在 `emini.js`。
- `mgPlay(代號, 關卡)`（`life.js`）直接開一關。
