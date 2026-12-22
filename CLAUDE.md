# CLAUDE.md:永久開發規範

這份規範每一次對話都自動遵守。詞彙照 `GLOSSARY.md`;美術工作照 `AGENTS.md`;架構決定在 `docs/adr/`。

## 1. 編輯器待設計需求主動偵測(強制優先)

每次啟動對話、被要求匯入或檢查最新的編輯器資料(`guard_data.js` 或相關設定檔)時:

1. **第一時間**自動掃描資料裡有沒有 `needsAiDesign: true` 或 `_pendingAiSpecs`(標記「待 AI 設計新機制」的項目)。
2. 有的話,**動手改程式之前**先列出所有被標記的項目:名稱、中文描述、備註。
3. 用 **Plan 模式**提出具體的遊戲機制和反應實作方案,讓使用者討論拍板,拍板後才實作。

快速掃描:

```bash
grep -n "needsAiDesign\|_pendingAiSpecs" guard_data.js
```

## 2. 討論、規劃階段(Plan 模式或設計討論)

說清楚建議的設計方向、取捨和背後的原因,並提供具體選項讓使用者決定。

## 3. 實作、執行階段(寫程式、改數值、跑測試)

- **全程靜默執行**:不輸出中間思考過程、階段性進度播報,也不寫「接下來我要讀哪支檔案」這類說明。
- 驗證網頁只用 headless 瀏覽器確認沒有 console error、DOM 正常渲染;**除非明確要求,否則不產生截圖**。
- 完成後只輸出精簡的 Markdown 表格和驗收摘要。

## 4. 守護家園的檔案和檢查

| 檔案 | 內容 |
|---|---|
| `guard.js`、`guard_trait.js`、`guard_tech.js`、`guard_fx.js` | 規則(積木表 `GD.FXB` 在 `guard_fx.js`) |
| `guard_content.js` | 新塔、3-5-5 進化樹、合體、戰術領域、互動的資料 |
| `guard_data.js` | 編輯器寫回的覆蓋檔,最後載入 |
| `guard_auto.js`、`guard_ui.js` | 英雄自動戰鬥、畫面 |
| `guard_lv.js` | 18 張地圖(虛線格子)、6 章普通 36 關 + 困難 36 關 |
| `guard_bal.js` | 平衡計算(遊戲不載入) |
| `tools/guard_editor.html`、`tools/guard_dashboard.html` | 編輯器、唯讀試看板 |

改完跑這些(可以同時跑):

```bash
node tools/gd_dmg_test.js && node tools/gd_content_test.js && node tools/gd_roundtrip_test.js && node tools/gd_auto_test.js && node tools/gd_check.js -u && node tools/gd_smoke.js
```

- 改了關卡、塔、害蟲的數值,跑整章實戰驗證:`node tools/gd_campaign.js 1`(第 1 章;1~6 可以分開同時跑)、`seq`(只打普通模式,一路打到最後)、`adv`(冒險短關)。
- 看數值有沒有偏掉:`node tools/gd_bal.js`(每一條進化路線的性價比都要在 ±15% 內,不是只看平均)。
- 改了遊戲會載入的檔案,`sw.js` 的 `VERSION` 加一。
- 新增的玩家文字要有注音:`gd_check.js -u` 會列出缺的字;新的字要重做字型(`tools/font_subset.py`)。
