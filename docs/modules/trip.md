<!-- 只寫程式看不出來的事;檔案、相依、測試由 node tools/mod.js trip 算 -->
- 規格：`docs/trip-spec.md`。
- `tripfare.js`（價格、路線、門票、住宿、停留時間；改價格要附出處，看 `docs/trip-prices.md`）
- `trip.js`（選住家、大禮包、行程、信封、過夜、回家、借錢；**旅行中扣錢一律走 `trPay()`**）
- `tripshop.js`（逛街、門票、種子、朋友請客）
- `tripfeat.js`＋`tripfeat_data.js`（189 個景點的特殊條件：表格由 `docs/trip-feats.md` 產生，玩法內容在 `FEAT_D`；`locGames` 決定景點有哪些小遊戲）
- `tripguide.js`（導遊團、晚上）
- `tripdiary.js`（日記、評分、感想、護照、紀念章）
- `tripparent.js`（家長密碼和家長頁；密碼不在存檔 `S` 裡）
- `tripride.js`（車窗景、抵達；檔尾把 `map()` 改成「旅行中回到行程，不然從家出發」，單純選站用 `mapPick()`）
