# 畫風說明：B 扁平貼紙風

> **已廢止（2026-12-15）**：明信片、動植物、要小心的生物改用 `img/eels/` 的色鉛筆水彩繪本風，規格以 repo 根目錄的 `AGENTS.md` 為準。以下內容只保留作歷史紀錄；檢查清單（物種特徵、48px 縮小測試、圖上無文字）已搬進 AGENTS.md。

2026-12-10 定案。之後所有角色、圖示、景點和小遊戲圖都照這份說明生成，畫風才會一致。
參考圖：`styles/style_B.jpg`。生成時一定要附上這張圖（codex `-i`）。

## 規則

- **顏色**：每個色塊都是平塗，不用漸層，不加紋理、雜點或噴槍陰影。
  - 唯一例外是角色腳下一塊淡淡的橢圓影子。
- **線條**：所有外框和內部線條都用同一種深咖啡色 `#4a3826`。
  - 粗細固定，換算成 512px 的圖大約 6px。
  - 線條的轉角和端點都是圓的。
- **貼紙白邊**：外框外面再包一圈白邊，寬度大約是線寬的 2 倍。
- **眼睛**：
  - 角色用大大的圓眼睛，眼裡有 1 到 2 個白色反光點。
  - 臉頰加粉紅色的橢圓腮紅 `#ff9db1`。
- **比例**：身體圓滾滾的，頭比較大，四肢短。
  - 一定要保留真實生物最好認的特徵（斑紋、顏色、形狀），孩子才認得出是什麼物種。
- **背景**：
  - 單一角色和圖示用透明背景，或單一奶油色 `#fbf3e4`，方便去背。
  - 圖上不能有任何文字、字母或數字。
- **調色盤**：飽和但溫和。
  - 橘 `#ffa23a`、奶白 `#fffdf6`、草綠 `#7cc35a`、天藍 `#5ab4e8`、紅 `#e5473f`、黃 `#ffd23a`、粉 `#ff9db1`、沙 `#f1d9a6`。

## 生成提示詞開頭（英文，直接貼）

```
STYLE (must match the attached reference exactly): flat vector sticker style. Solid flat colour fills only: no gradients, no texture, no airbrush shading. One uniform dark-brown outline (#4a3826) of constant weight with round joins, around every shape and for inner details. A thick white sticker border around each object's outer silhouette. Big round friendly eyes with one or two white highlights, pink oval cheeks. Chunky rounded proportions. Keep the real species' key identifying features. Only a soft flat oval ground shadow is allowed. NO text, letters or numbers anywhere.
```

## 用途和輸出

| 類別 | 生成方式 | 遊戲裡的格式 |
|---|---|---|
| 花園鰻（橘橘、白白） | 只用生成圖當設計稿 | 照設計稿手寫 SVG，保留眨眼和 51 件換裝的座標（200×360） |
| 介面圖示 | 一張一組，再切成單張 | 轉成 SVG |
| 朋友（270 位） | 每批 8 到 12 位，附這張參考圖 | 轉成 SVG。色塊同時當作著色遊戲的上色區塊 |
| 景點徽章（138 個） | 每批 10 個 | 轉成 SVG，或用 WebP |
| 小遊戲圖示（19 個） | 一張一組 | 轉成 SVG |

## 檢查清單（每一批都要做）

1. **物種特徵**：數斑點，看顏色和身體結構，和真實生物對照。例如三點蟹背上就是 3 個紅點。
2. **畫風一致**：和參考圖比，線條粗細、白邊和腮紅都要一樣。
3. **縮小測試**：縮成 48px 時還認得出來。
4. **圖上沒有文字**；景點也不能出現國旗、商標。
