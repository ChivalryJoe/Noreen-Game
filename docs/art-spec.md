# 美術規格：明信片、動植物、要小心的生物

這一波美術交接**唯一的準則**，給做美術交接的人（OpenAI Codex，以及操作它的畫家）看。寫程式的規範在 `AGENTS.md`（第 11 節起），不是給你的工作。

- 文中的路徑都從 repo 根目錄算起（`img/…`、`tools/…`、`../art_work/`），不是從 `docs/`。
- 和其他文件衝突時，以這份為準。`docs/ui-proposal/art-style-B.md`（B 扁平貼紙風）已經廢止，不要照它畫。

## 1. 你要做什麼

為 iPad 學習遊戲「花園鰻大冒險」畫三類圖。玩家是 12 歲的小朋友。每一項都要**成對**交兩張：

- **全彩版**：小朋友先看它，認識真實的樣子。
- **著色線圖**：黑白線稿，小朋友在遊戲裡點格子自己填色。

| 類別 | kind | 數量（全部） | 說明 |
|---|---|---|---|
| 動植物朋友 | `friend` | 375 位 | 遊戲裡會遇到的動物、植物、海洋生物 |
| 要小心的生物 | `pest` | 14 種 | 害蟲與外來種，例如紅火蟻、小花蔓澤蘭 |
| 明信片 | `postcard` | 約 235 張 | 每個景點 1–3 張不同地標 |

**每一批只畫清單裡的項目。** 第一批是試做，清單在 `handoff_for_friend/items_pilot.csv`（5 項）。之後每批 20 項，清單是 `handoff_for_friend/items_batchNN.csv`，由專案負責人提供。

**不要做：**
- 不改任何程式碼（`*.js`、`*.html`、`sw.js`、`tools/` 裡的檢查門檻）。
- 不改、不刪 `img/` 裡已經有的檔案。只能在第 6 節那 6 個資料夾新增檔案。
- 不做語音、音效、介面按鈕、室內背景、花園鰻。
- 不把參考照片或工作中的草稿放進 repo。

## 2. 畫風基準（每次生圖都附上）

| 用途 | 附這些圖 |
|---|---|
| 全部 | `img/eels/eel_a_base.png`、`img/eels/eel_a_base_happy.png`、`img/eels/eel_b_base.png` |
| 明信片另外附 | `img/home/bedroom/room_day.jpg`（滿版場景的畫法） |

畫風要像同一本溫馨繪本：

- **質感**：柔和的色鉛筆＋淡彩水彩，有細緻的紙張顆粒、自然漸層、柔和高光。
- **線條**：圓潤的深棕色細線。基準圖裡鰻 B 是灰線，新圖一律用深棕，合成工具會自動統一顏色。
- **色調**：高明度、低飽和、偏暖的粉彩色。
- **角色**：動植物朋友可以有像鰻一樣圓亮的眼睛和淡淡腮紅，但真實特徵優先，見第 3 節。
- **要小心的生物**：照寫實比例畫，不加大眼睛、腮紅、笑臉，免得小朋友覺得可愛就去碰。也不要畫得可怕。
- **不要**：平塗色塊、貼紙白邊、漫畫網點、厚重陰影、霓虹色。

> **鐵律（色彩）**：區塊數要求（動植物至少 1 區、明信片 25–60 區）僅規範黑白線稿的封閉格子數；全彩圖在各區塊內部必須保留真實物種或文物的豐富色彩層次、光澤與自然漸層（例如翠玉白菜從乳白到嫩綠、翠綠的細膩過渡），嚴禁簡化為單色平塗色塊。

## 3. 最高鐵律：先寫實、後可愛（一眼辨識）

1. **先看真的。** 動筆前先讀清單的「辨識特徵（必畫）」和「不要畫」，再看真實照片。
   - 照片是私下另外傳的，不在 repo 裡。請放在 repo 資料夾旁邊、同一層的 `參考圖片/`，路徑是 `../參考圖片/<分類>/<id>_<中文名>.jpg`；對照表是 `../參考圖片/圖片來源紀錄.json`，裡面的 `id` 就是遊戲 id。
   - 照片只用來看特徵，不要照描構圖。沒有照片的項目，就照清單的特徵畫。
2. **再轉成繪本可愛風。** 簡化筆觸，但不能簡化特徵。
   - **動植物**：螯的大小比例、斑點的數量和位置、花紋分布、葉緣有沒有鋸齒、果實構造，都要和真的一樣。小朋友在現實中看到時，要能一眼認出來。不可以畫成模糊的通用卡通圖案。
   - **明信片**：地標輪廓、建築特色、周邊的自然環境要像真的。看一眼就知道是哪個景點，不可以畫成通用的風景畫。
3. **清單特徵要全部畫到。** 標 🟡 的特徵信心較低，照畫，但在回報裡列出來，由負責人確認。
4. **特徵畫錯，這一組（線稿＋全彩）整組重做。**

## 4. 規格

| | 動植物朋友、要小心的生物 | 明信片 |
|---|---|---|
| 尺寸 | 1024×1024 | 1536×1024 |
| 全彩版 | PNG，背景透明（合成工具自動去背） | PNG，滿版不透明 |
| 著色線圖 | PNG，背景透明，主體裡的格子白底黑線（合成工具自動去背） | PNG，白底黑線 |
| 構圖 | 單一主體置中，佔畫面寬或高的 80–90%，四周留白；可以有貼身的一小塊地面（例如水筆仔腳下的泥灘），不畫背景場景 | 滿版風景，見下面的保留區 |
| 線稿區塊數 | 至少 1（沒有上限，依實際長相） | 25–60 |

> **鐵律（單一完整主體原則）**：朋友（動植物）與要小心的生物一律只畫「單一隻／單一株完整獨立的個體」置中呈現；即使參考照片出現漁獲堆（如三點蟹）、成群動物、植物叢生、人手抓握或雜亂背景，也嚴禁畫出成堆、重疊群體、人手或背景物件。

- **全部**：圖上不能有文字、字母、數字、注音、國旗、商標、浮水印、簽名。
- **交接一律交 PNG**（明信片也是）。放進遊戲時，專案那邊會再轉成 JPG 或 WebP。
- **明信片保留區**：遊戲會在明信片上疊郵票、郵戳和花邊框。
  - 右上角寬 28%×高 28%（x > 1106、y < 287 像素）會被郵票郵戳蓋住，不要放主要地標。
  - 四邊各 3%（左右約 46 像素、上下約 31 像素）會被花邊框蓋住。
- **著色線圖**：
  - 只有純黑 `#000000` 和純白 `#FFFFFF`。沒有灰階、陰影、網點、水彩暈染、雜點。
  - 線寬一致、轉角圓潤，大約是圖寬的 0.6–0.8%：1024 寬約 6–8 像素，1536 寬約 9–12 像素。
  - 每個格子都要封閉，不能有斷線缺口，不然一點就會漏色。
  - 區塊數只算手指點得到的大格子，至少約圖寬 4% 見方（1024 寬約 40×40 像素）。太碎的細節就合併，或改成不封閉的裝飾短線。
  - 動植物（含要小心的生物）不限區塊數：物種本身沒有分節或斑紋時，不可為了湊區塊數加線，區塊少也算合格。
  - 動植物的線稿：主體外面的背景透明（`line` 指令自動去背），主體裡的格子是白色。生圖時照樣畫在白底上。
- **全彩版**：線條由合成工具從線稿疊上去，所以和線稿 100% 對齊。合成後不能再用其他軟體修改，檢查會抓到。

## 5. 成對流程（線稿是母版）

兩張圖的線條要 100% 對齊，所以**先畫線稿，全彩版從線稿長出來**。工作中的草稿放在 repo 外的 `../art_work/`。

1. **畫線稿。** 附上第 2 節的畫風基準圖和真實照片，用第 7 節的線稿提示詞，依清單特徵生成，存成 `../art_work/<id>_raw.png`。尺寸照第 4 節：OpenAI 生圖的 1024×1024、1536×1024 剛好可以直接用。

2. **清理線稿。**
   ```
   node tools/art_pair.mjs line ../art_work/<id>_raw.png img/<類別>_line/<id>.png
   ```
   工具會轉成純黑白、補起很小的缺口，動植物會自動把外面的背景變透明，並回報區塊數、線寬、碎塊。
   - 出現 ✗ 就要修改原始線稿再重跑：可以用圖片編輯補線、合併碎塊，或重新生成。
   - 出現 ⚠ 要看一下補的地方自不自然。

3. **用線稿上色。** 把「清好的線稿」當輸入圖做圖片編輯，用第 7 節的上色提示詞，同尺寸輸出，存成 `../art_work/<id>_paint.png`。所有線條要留在原位，不要移動、增加或刪除。
   > **鐵律（色彩）**：區塊數要求（動植物至少 1 區、明信片 25–60 區）僅規範黑白線稿的封閉格子數；全彩圖在各區塊內部必須保留真實物種或文物的豐富色彩層次、光澤與自然漸層（例如翠玉白菜從乳白到嫩綠、翠綠的細膩過渡），嚴禁簡化為單色平塗色塊。

4. **合成全彩版。**
   ```
   node tools/art_pair.mjs compose img/<類別>_line/<id>.png ../art_work/<id>_paint.png img/<類別>_color/<id>.png
   ```
   工具會把線稿的每條線染成深棕，疊在上色圖最上層；動植物會自動把外面的背景變透明。各區塊裡的顏色照上色圖原樣保留。
   - 上色時如果顏色超出線外一點，會被線蓋住或被去背切掉。
   - 如果線裡面留了白縫，要回第 3 步重新上色。

5. **檢查。**
   ```
   node tools/art_pair.mjs check handoff_for_friend/items_pilot.csv
   ```
   - 每一項都要是 ✓ 才算完成。之後的批次換成該批的清單。
   - 然後照第 9 節用眼睛檢查。
   - 第 2 步的線稿只要有修改，就要重做第 3–5 步。

工具是純 Node，不用安裝任何套件。對工具有疑問時，可以先跑 `node tools/art_pair.mjs selftest`。

## 6. 檔名與資料夾

| 類別 | 全彩版 | 著色線圖 |
|---|---|---|
| 動植物朋友 | `img/friends_color/<id>.png` | `img/friends_line/<id>.png` |
| 要小心的生物 | `img/pests_color/<id>.png` | `img/pests_line/<id>.png` |
| 明信片 | `img/postcards_color/<id>.png` | `img/postcards_line/<id>.png` |

- `<id>` 一字不差照清單的 `id` 欄，**大小寫也要一樣**，例如 `bfBirdwing`、`penghu_qimei`。Windows 不分大小寫，但線上網站分，寫錯就會讀不到圖。`check` 會抓。
- 同一個景點的第 2、3 張明信片，id 是 `<景點id>~1`、`<景點id>~2`，例如 `taroko~1.png`。清單會直接寫好。
- 全彩版和線稿放在兩個平行資料夾，**檔名完全相同**。

## 7. 生圖提示詞（英文，把 [ ] 換成清單內容）

**線稿（動植物朋友）**

```
Children's colouring-book line art of [英文名或學名], drawn as a cute storybook character in the spirit of the attached eel references, but with real anatomy. It must clearly show these real identifying features: [辨識特徵]. Pure black (#000000) outlines on pure white (#FFFFFF) only: no grey, no shading, no hatching, no texture, no fills. Uniform rounded lines about 7 px thick. Every shape fully closed with no gaps. Draw only the divisions the real animal or plant has (body parts, segments, markings); never add lines just to create more areas, few areas are fine. Keep areas large and finger-sized; merge tiny details. Single subject centred (no piles, groups, hands or background objects), filling about 85% of the 1024x1024 frame, plain white background. No text, letters or numbers.
```

**要小心的生物**：用上面那段，把 `drawn as a cute storybook character ... but with real anatomy` 換成 `with realistic proportions: no big cute eyes, no blush, no smile, not scary`。

**線稿（明信片）**

```
Children's colouring-book line art postcard of [地標] in [地點], 1536x1024 landscape, full bleed. It must clearly show these real identifying features: [辨識特徵]. Pure black (#000000) outlines on pure white (#FFFFFF) only: no grey, no shading, no hatching, no texture, no fills. Uniform rounded lines about 10 px thick. Every shape fully closed with no gaps. About 25 to 60 large, finger-sized areas; merge tiny details. Keep the main landmark out of the top-right corner (28% of width x 28% of height) and away from the outer 3% edge. No text, signs, flags or logos.
```

**上色（以清好的線稿為輸入圖做圖片編輯）**

```
Colour this exact line drawing. Do not move, add or remove any line; keep everything pixel-aligned with the input and output the same size. Style: soft coloured-pencil and light watercolour picture-book look like the attached references: fine paper grain, gentle gradients, soft highlights, warm high-value, low-saturation palette. Inside every area keep the rich, realistic colour variation, sheen and natural gradients of the real [物種或地標] (for example a jade cabbage shading from milky white to tender green to emerald); never flat single-colour fills. [動植物：plain white background outside the subject.] No text.
```

## 8. 每批流程與交付

1. **試做**：`items_pilot.csv` 的 5 項（三點蟹、麻雀、水筆仔、太魯閣、富士山）。交回後等專案負責人核可；核可的這 5 組會成為之後每批的樣板。
2. **量產**：每批 20 項，清單 `items_batchNN.csv`。
3. **交付**：
   - **不要 commit、不要開 PR**：原始 PNG 不放進 git，會被 `.gitignore` 擋住。
   - 把這一批的 PNG 打包成一個 ZIP（檔名例如 `batch11.zip`），或放到雲端資料夾分享。裡面照第 6 節的資料夾放（`img/friends_color/`、`img/friends_line/`…），只放這一批的檔案。
   - 自己的原始 PNG 要留一份備份。專案負責人收到後，在本機檢查、轉成 WebP 再放進遊戲。
   - 一起附上回報：這批完成哪些、`check` 的輸出、🟡 特徵怎麼畫的、哪些地方沒把握。

## 9. 自我檢查清單（每一組都要）

1. **特徵**：對照清單一條一條打勾，數斑點、看顏色和身體結構、看地標輪廓。例如三點蟹背上一定是 3 個紅點。
2. **畫風**：和鰻圖放在一起，看起來像同一本繪本。
3. **縮小測試**：動植物縮到 48 像素、明信片縮到 200 像素寬，還認得出是什麼。
4. **沒有文字**：圖上沒有任何字、注音、國旗、商標。
5. **全彩版有層次**：每一區都有自然漸層和光澤，不是單色平塗。
6. **工具檢查**：`check` 全部 ✓。

## 10. 這份文件怎麼改

這份文件和 `tools/art_pair.mjs` 只由專案負責人那邊修改。覺得規格有問題、門檻不合理時，寫在回報裡，不要自己改。
