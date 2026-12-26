# 注音、字型、Emoji 換成的圖

- 新增的玩家文字都要有注音。`gd_check.js -u` 會列出**守護家園**缺的字，補進 `zhuyin4.js`；虎頭蜂用 `hn_check.js`。它不查 `guard_data.js` 和其他檔案的文字，改到那些要自己對 `zhuyin*.js`。
- 破音字在文字裡用 `字[注音]` 指定，或加進 `zhuyin3.js` 的上下文規則。文字不要為了避開讀音而改得不自然。
- 裝置朗讀念錯：改 `voice.js` 的 `TTS_FIX`，不要改句子（配音檔的檔名是照句子算出來的，改句子就對不到檔）。
- 字型只留遊戲用到的字，檔案是 `fonts/NoreenRound.woff2`。`gd_check.js` **不查字型**；有新的字要重做字型（`tools/font_subset.py`）。重做前先讀檔頭：有一批字是後來另外補的，直接重跑會少掉。只缺幾個字就用 `node tools/font_extra.mjs <全部要補的字>`（不用裝套件），產生 `fonts/NoreenRoundExtra.ttf`，再改 `style.css` 的 `unicode-range`。
- 字型改過字，不能用原本的保留名稱，所以叫 `NoreenRound`；授權檔 `fonts/OFL.txt` 要跟著字型走。

## Emoji 換成的圖

- 程式和資料裡照樣寫 Emoji，`emoart.js` 在顯示時換成 `img/emo/` 的圖（網頁文字、SVG 的 `<text>`、畫布的 `fillText` 都會換）；圖還沒下載好或載不到就顯示原本的 Emoji。文字內容沒變，所以配音檔名、注音、伴讀、存檔都不受影響。
- **和 `sceneart.js` 的分工**（同一個 Emoji 只有一支檔會換，判斷寫在 `sceneart.js` 的 `saOwn()`）：小鎮的場景裡，`SA_IC` 有畫的小圖示歸 `sceneart.js`，沒有畫的、照名字指定圖的歸 `emoart.js`；小鎮以外的 Emoji 全部歸 `emoart.js`，向量圖和按鈕圖示（`img/ui`、`img/games`）歸 `sceneart.js`。明信片、著色頁 `#sv`（內容會存進存檔）、冒險遇到的朋友、標 `data-sa="0"` 的，兩支都不換（`EMO_KEEP`、`SA_KEEP`）。
- 用了新的 Emoji：在 `tools/emo_art/` 加一張圖，跑 `emo_art.js` 和 `emo_test.js`。純文字符號（▶ ✔ ✖…）和國旗不換，寫在 `emo_test.js` 的 `KEEP`。
- 同一個 Emoji 代表不同東西（🐟 是虱目魚也是沙丁魚）：在 `tools/emo_art/names.js` 寫「名字 → 圖」，資料加進 `emoart.js` 的 `emTagAll()`，或顯示時用 `emFor(Emoji, 名字)`。有畫家圖的朋友會自動用朋友圖。**加過記號的 Emoji 不能寫進存檔，也不能拿來比對**，所以 `FRIENDS` 不加。
