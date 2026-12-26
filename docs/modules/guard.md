<!-- 只寫程式看不出來的事;檔案、相依、測試由 node tools/mod.js guard 算 -->
| 檔案 | 內容 |
|---|---|
| `guard.js`、`guard_trait.js`、`guard_tech.js`、`guard_fx.js` | 規則（積木表 `GD.FXB` 在 `guard_fx.js`；困難模式的害蟲特性在 `guard_trait.js`，波次字串加 `*代號`） |
| `guard_content.js` | 新塔、3-5-5 進化樹、合體、戰術領域、互動的資料 |
| `guard_data.js` | 編輯器寫回的覆蓋檔，最後載入 |
| `guard_auto.js`、`guard_ui.js` | 英雄自動戰鬥、畫面 |
| `guard_art.js` | 圖片：用到才載入、還沒好就用 Emoji；Emoji 對圖示的表 `GD_ICO`、每張地圖的裝飾 `GD_SCN`、背景 `gdScene`。圖在 `img/guard/`，由 `tools/guard_art.js` 畫。兩隻鰻不用這裡的圖：`gdEelSpr` 把主畫面的鰻圖、穿的衣服和沙洞疊起來 |
| `guard_lv.js` | 18 張地圖（虛線格子）、6 章普通 36 關 + 困難 36 關 |
| `guard_bal.js` | 平衡計算（遊戲不載入） |
| `tools/guard_editor.html`、`tools/guard_dashboard.html` | 編輯器、唯讀試看板 |

現況：28 座塔加 2 座政策建築（發電機、檢疫站），佔 1、2、4 格；科技樹 6 枝 × 8 層，共 122 個節點。每一關的設計看 `docs/多格塔位與全新關卡設計總結報告.md`。

改了關卡、塔、害蟲的數值：跑 `node tools/gd_campaign.js <章>` 和 `node tools/gd_bal.js`。全部指令看 `docs/tests.md`。
