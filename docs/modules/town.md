<!-- 只寫程式看不出來的事;檔案、相依、測試由 node tools/mod.js town 算 -->
- `townmap.js`（小鎮地圖、訂單、訪客、建設、佈置；`town()` 開地圖，`town('farm')` 開場景）
- `townbay.js`（海灣新區：遊戲場、公寓、健身房，稱號和城市規劃總覽；`townMap('bay')`）
- `town2.js`（頁籤、田地分類、雜貨舖的買和賣）
- `grocer.js`（雜貨舖店面和包裹櫃台：包裝訂單、居民喜好）
- `sceneart.js`（繪本風：把場景裡的 Emoji 和向量圖換成畫好的圖；圖用 `tools/scene_art.js` 和 `tools/scene_paint.js` 產生，**改了場景的向量圖要重跑 `scene_paint.js`**，看 `docs/scene-art.md`）
- `sceneart_map.js`（自動產生的對照表，不要手改）
- `scenekit.js`（場景共用底座：四季、10 級、任務，之後的場景都接它）
- `works.js`（加工坊；資料在 `ranch.js`、`wool.js`、`japan2.js`）
