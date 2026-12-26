# 待辦路線圖（還沒開始的大項）

都還沒開始，沒有使用者指示不要動手。

1. **語音**：暫時維持現狀（`audio/` 的 mp3，沒有的句子用裝置朗讀），未來換成 BreezyVoice。檔名的算法要和 `voice.js` 的 `vkey()` 一樣，並重做清單 `audio/index.json`，可參考 `tools/gen_voice.py`。
2. **搬到 Cloudflare Pages**：
   - 網址一變，瀏覽器裡的舊存檔不會跟過去，要先用「存檔保險箱」匯出，到新網址再匯入。
   - 倉庫有一萬多個檔案（大多是 `audio/`），先查官方現在的檔案數和大小限制。
3. **Capacitor 打包 App**：用白名單挑檔案，不要整個倉庫打包。

| 要不要進 App | 檔案 |
|---|---|
| 要 | `index.html`、`style.css`、`index.html` 載入的 134 支 JS、`vendor/`、`fonts/`（連 `OFL.txt`）、`manifest.json`、圖示、`img/`、`audio/`（連 `index.json`） |
| 不要 | `tools/`（含編輯器、試看板）、`guard_bal.js`、`docs/`、`handoff_for_friend/`、所有 `*.md`、`.env`、`.scratch/`、`.github/`、`node_modules/`、`package*.json`、`serve.ps1` |
| 待決定 | `eel_adventure/`（闖關篇，目前停用）；`audio/`、`img/` 合計約 320 MB，全部放進去還是分批下載；`img/` 裡遊戲還沒用到的圖 |

- 不能直接拿 `sw.js` 的 `FILES` 當白名單：它沒有列 `audio/` 和大部分的 `img/`，又列了試看板用的 `guard_bal.js`、`tools/guard_view.js`、`tools/guard_dashboard.html`。
- **service worker 在 App 裡要不要用：待決定**。檔案已經在 App 裡，不需要離線快取；不用就不註冊（`index.html` 最後一段）。要用就先把 `tools/` 那幾個檔從 `FILES` 拿掉。
- App 的存檔和網頁版分開，要用「存檔保險箱」搬。App 裡的語音、音效、存檔都要實機驗證。
- 上架前先看 `game.js` 的 `CREDITS`：要標示的授權都在那裡；日本地圖資料營利使用還要通知對方。

4. **守護家園科技樹和新塔的收尾**（原本的設計和工作票已封存，不在這個倉庫）：
   - **🦸 游泳課**（英雄枝第 2 層，key `swim`，`ch: 2`）：點了以後兩隻鰻可以站在淡水水路上。節點已經在科技樹裡、標「（之後開放）」，效果還沒做（`GD.TECH_TODO` 只剩它）。現在有 2 張地圖有水道（`GD.MAPS[].water`），但只影響路的顏色，誰都能站；所以要先決定並做出「哪些英雄能站水道」的限制，這個節點才有意義。做完要加單元測試（沒點不能站、點了能站），並看科技樹第 2 層 3 個選項的版面。
   - **知識句查證**：科技樹和新塔的 45 句等使用者回填結果（清單在專案負責人本機），標「要改」的再改回程式。
   - **新塔圖示**：油塔、天敵棲地、藍調塔、搖滾塔、監測站、流行音樂塔，加上地上區域（油區、熱地、卵片）、小天敵、鳥巢箱、特殊事件燈。先列規格清單（檔名、尺寸、內容、備援），圖由使用者製作；放進 `img/` 後用 `upg` 接上，載入失敗就用現在的 Emoji。
