# 場景的繪本風圖：怎麼運作、怎麼重畫

小鎮的每個場景（小鎮地圖、海灣、農場、牧場、漁港、加工坊、毛線工坊、雜貨舖、銀行）都是同一種畫風：深棕圓線、水彩斑駁、紙張顆粒。
程式照樣寫 Emoji 和向量圖（`<svg>`），畫面出現時由 `sceneart.js` 自動換成畫好的圖。載不到圖就留著原本的樣子，照樣可以玩。

| 種類 | 怎麼畫 | 放在哪裡 |
|---|---|---|
| 小圖示（Emoji） | `tools/scene_art.js` 的 `IC`，對照表是 `sceneart.js` 的 `SA_IC` | `img/town/icons/`（母檔）、`img/town/art/icons.bin`（遊戲讀這個） |
| 場景的向量圖、食材圖 | 照場景檔案裡的 `<svg>` 自動上色，不用另外畫 | `img/town/art/<場景>.bin`、對照表 `sceneart_map.js` |
| 農場的田、作物、背景 | `tools/scene_art.js` 的 `F2` | `img/town/farm2/`（看 `docs/farm-spec.md`） |

## 什麼時候要重跑

- 改了場景檔案裡的向量圖、食材圖（`icons.js`）：跑 `scene_paint.js`。沒跑的話不會壞，那張圖會變回平塗的向量圖。
- 多一種 Emoji：在 `IC` 畫一張、`SA_IC` 加一行，跑 `scene_art.js <代號>`，再跑 `scene_paint.js`（打包）。

```bash
export NODE_PATH=$(npm root -g)
node tools/scene_art.js 代號        # 只重畫這張小圖示
node tools/scene_paint.js           # 全部場景，約半分鐘；加 -s 資料夾 會另外存總表
```

要有 playwright。產生的檔案（`img/town/art/*.bin`、`sceneart_map.js`）要一起 commit。

## 加一個新畫面

1. 畫面裝好後呼叫 `saWatch(sc, '場景')`。
2. 在 `tools/scene_paint.js` 的 `PLAN` 把它的每一種樣子（時間、天氣、等級、視窗）擺出來。
3. 重跑 `scene_paint.js`，看總表。

## 寫向量圖要注意

- 程式會去改的零件（動畫、手勢、變色）一定要有 `class`、`id`、`data-` 或 `style`，或用 `currentColor`。沒有的會被當成不會動的圖，合成一張換掉，之後再改它就沒有作用。
- 不要讓整頁一直重寫 `innerHTML`。內容沒變就不要重畫。
