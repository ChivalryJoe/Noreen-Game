# 美術規格：畫什麼

明信片、動植物、要小心的生物三類圖的唯一準則。怎麼派工、驗收、裝圖看 `art-pipeline.md`。

## 1. 類別

每一項都是成對兩張：**全彩版**（看真實的樣子）和**著色線圖**（在遊戲裡點格子填色）。玩家 12 歲。

| 類別 | kind | 數量 |
|---|---|---|
| 動植物（動物、植物、海洋生物） | `friend` | 375 |
| 要小心的生物（害蟲、外來種） | `pest` | 14 |
| 明信片（每個景點 1–3 張不同地標） | `postcard` | 239 |

## 2. 畫風

溫馨繪本。每次生圖附基準圖：`img/eels/eel_a_base.png`、`eel_a_base_happy.png`、`eel_b_base.png`；明信片另附 `img/home/bedroom/room_day.jpg`。

- 柔和色鉛筆＋淡彩水彩：紙張顆粒、自然漸層、柔和高光。
- 圓潤的深棕細線（基準圖鰻 B 是灰線，新圖一律深棕）。
- 高明度、低飽和、偏暖粉彩。
- 不要：平塗色塊、貼紙白邊、漫畫網點、厚重陰影、霓虹色。（B 扁平貼紙風已廢止。）
- **動植物**可以有像鰻的圓亮眼睛和淡腮紅。
- **要小心的生物**照寫實比例，不加大眼、腮紅、笑臉（免得小朋友覺得可愛就去碰），也不畫得可怕。

## 3. 先寫實、後可愛

- 動筆前看清單的「辨識特徵（必畫）」「不要畫」和真實照片。照片在 `參考圖片/`，只看特徵，不照描構圖，不放進 git、不送外部驗收。
- 簡化筆觸，不簡化特徵：數量、比例、位置、花紋、葉緣、果實、建築輪廓都要和真的一樣，一眼認得出是哪一種、哪個景點。
- 清單特徵全部畫到。標 🟡 的照畫，回報時列出。
- 特徵畫錯，整組（線稿＋全彩）重做。

## 4. 規格

| | 動植物、要小心的生物 | 明信片 |
|---|---|---|
| 尺寸 | 1024×1024 | 1536×1024 |
| 背景 | 透明（工具自動去背） | 滿版不透明 |
| 構圖 | 單一主體置中，佔畫面寬或高 80–90% | 滿版風景，避開保留區 |
| 線稿區塊數 | 至少 1，沒有上限 | 25–60 |
| 線寬 | 約 6–8 像素 | 約 9–12 像素 |

- **單一主體**（動植物、要小心的生物）：只畫一隻／一株完整個體。照片裡是一堆、一群、人手抓著或背景雜亂，也只畫一個。
- **地面**：植物和固著生物可以帶貼身的生長基質（水筆仔的泥灘、藤壺的礁石）。動物只畫主體。
- **明信片保留區**：右上角寬 28%×高 28%（x > 1106、y < 287）會被郵票郵戳蓋住，四邊各 3% 被花邊框蓋住，主要地標不放這裡。
- **文字**：景點和建築上真的有的字（匾額、招牌、牆上名稱，含外文）要照畫，字和排列方向同實景，生圖時就寫進去；寫錯了才用字型貼。其他文字、數字、注音、國旗、商標、浮水印、簽名一律不要。
- **線稿**：只有純黑和純白。線寬一致、轉角圓潤、每格封閉。格子至少約圖寬 4% 見方，太碎就合併或改成不封閉的裝飾短線。
- **區塊數**只管線稿。動植物本身沒有分節或斑紋時，不可為湊數加線。
- **全彩版**：每一區保留真實的色彩層次、光澤與漸層（翠玉白菜從乳白到翠綠），不可單色平塗。

## 5. 生圖提示詞

`tools/art_brief.py` 依 `art:` 標記組提示詞，改這裡就生效；標記名稱和 `[ ]` 欄位不要改。線稿 = `art:line` ＋該類段落；上色 = `art:color` ＋該類段落（`pest` 用 `color-friend`）。

```art:line
Children's colouring-book line art of [主體]. It must clearly show these real identifying features: [特徵]. Pure black (#000000) outlines on pure white (#FFFFFF) only: no grey, shading, hatching, texture or fills. Uniform rounded lines. Every shape fully closed with no gaps. Keep areas large and finger-sized; merge tiny details.
```

```art:line-friend
Square 1024x1024, lines about 7 px thick. A cute storybook character in the spirit of the attached eel references, but with real anatomy and counts. Exactly one complete individual, centred, filling about 85% of the frame, plain white background; no piles, groups, hands or background objects (a plant or sessile animal may keep the small patch it grows on). Draw only the divisions the real animal or plant has; never add lines just to create more areas, few areas are fine. No text, letters or numbers.
```

```art:line-pest
Square 1024x1024, lines about 7 px thick. Realistic proportions: no big cute eyes, no blush, no smile, not scary. Exactly one complete individual, centred, filling about 85% of the frame, plain white background; no piles, groups, hands or background objects (a plant or sessile animal may keep the small patch it grows on). Draw only the divisions the real animal or plant has; never add lines just to create more areas, few areas are fine. No text, letters or numbers.
```

```art:line-postcard
A 1536x1024 landscape postcard, full bleed, lines about 10 px thick, about 25 to 60 separate fully closed areas. Keep the main landmark out of the top-right corner (28% of width x 28% of height) and away from the outer 3% edge. Keep lettering that really exists on the landmark (name boards, wall signs), written exactly and correctly in Traditional Chinese or the real local script; add no other text, flags or logos.
```

```art:color
Colour this exact line drawing. Do not move, add or remove any line; keep everything pixel-aligned with the input and output the same size. Soft coloured-pencil and light watercolour picture-book look like the attached references: fine paper grain, gentle gradients, soft highlights, warm high-value, low-saturation palette. Inside every area keep the rich, realistic colour variation, sheen and natural gradients of the real [主體]; never flat single-colour fills.
```

```art:color-friend
Plain white background outside the subject. No text.
```

```art:color-postcard
Keep existing lettering as is; add no new text.
```

## 6. 檔名

| 類別 | 全彩版 | 著色線圖 |
|---|---|---|
| 動植物 | `img/friends_color/<id>.png` | `img/friends_line/<id>.png` |
| 要小心的生物 | `img/pests_color/<id>.png` | `img/pests_line/<id>.png` |
| 明信片 | `img/postcards_color/<id>.png` | `img/postcards_line/<id>.png` |

`<id>` 一字不差照清單（大小寫有分，線上網站讀不到寫錯的）。同景點第 2、3 張明信片是 `<景點id>~1`、`~2`。
