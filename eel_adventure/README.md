# ⚡ 花園鰻大冒險・闖關篇(獨立模組)

2D 橫向捲軸動作冒險:小橘、白白 × 近戰 + 雷魔法 / 醫療魔法 + 大絕招,5 關,每關都有小兵、3 場小魔王菁英戰、1 隻有血條和階段變化的大魔王。
**目前是獨立模組,沒有放進主遊戲選單,也不會動到主遊戲的存檔與 sw.js。**

## 怎麼開

一定要用本機伺服器開(直接雙擊 html 檔案時,瀏覽器不讓網頁讀 JSON):

1. 在 `prototype` 資料夾執行 `serve.ps1`(PowerShell)。
2. 電腦打開 `http://localhost:8080/eel_adventure/preview.html` 試玩。
3. 素材儀表板:`http://localhost:8080/eel_adventure/tools/readiness.html`。
4. iPad 和電腦連同一個 Wi-Fi 時,iPad 打開 `http://<電腦的 IP>:8080/eel_adventure/preview.html`。
5. 怪獸上傳工具:`http://localhost:8080/eel_adventure/tools/upload.html`(手機用法看下面「上傳怪獸」)。

**手機、iPad 不用開電腦**:打開 https://chivalryjoe.github.io/Noreen-Game/eel_adventure/tools/readiness.html (GitHub Pages,放在 `main` 分支)。
打開就讀 `feat/eel-adventure` 最新的資料(不用 Token)。要上傳或驗收才需要 Token,見下面「手機上傳」。
- 儀表板程式改了,要把 `main` 也更新成 `feat/eel-adventure` 一樣(`git push origin feat/eel-adventure:main`),手機上的網頁才會換新。資料不用:儀表板一直讀 `feat/eel-adventure`。

## 手機上傳(私有上傳倉庫 + 電腦進貨)

手機只把原圖放進**私有**倉庫 `Noreen-Game-inbox`;去背、切格、寫進遊戲,是電腦跑 `npm run ingest` 做的。

第一次設定:
1. 在 GitHub 建**私有**倉庫 `Noreen-Game-inbox`(勾 Add a README)。
2. 電腦上 clone 到「阿蟹遊戲專案」資料夾裡,和 `prototype` 並列。
3. 做一個 fine-grained token:**只勾 `Noreen-Game-inbox`**、Contents 選 Read and write、30 天。貼到儀表板最上面「🔑 GitHub 連線設定」,按「🔌 測試連線」。Token 只存在那個瀏覽器(`eeladv.gh.token`)。

平常:手機上傳(或改資料、按驗收)→ 電腦在 `prototype` 資料夾跑 `npm run ingest` → 看報告 → 按 `y` 寫入並 commit / push。

`ingest` 要的圖(定義在 `manifest.json` 的 `slots`):角色一律**面向右**、格子**由左至右**。
- 主圖 1 格;待機、走路、跳躍、近戰、施法姿勢、大絕招:1 列 6 格;受擊+擊敗:**2 列**(3 格 + 6 格)。白底。
- 魔法特效(3 列:4 / 6 / 4 格)、大絕招特效(1 列 6 格):黑底或白底(看四個角落自動判斷)。
- 飛行怪獸不用跳躍圖。手機上用儀表板編輯器的「☁️ 上傳圖片」,10 種圖都能選。

用手機 Gemini 生圖和 JSON 的提示詞、完整檔名表:`GEMINI_PROMPTS.md`。

測試:`npm run eel:test`。

## 上傳怪獸(貼 JSON + 圖,電腦直接存檔)

這一節是用 `serve.ps1` 直接存檔的舊流程,圖的格式是「全部 1 列 6 格」,和上面 `ingest` 的格式不同。

- **ID 規則**:`Monster_<第幾關>_<編號>`。編號 `1` = 大魔王(存在 `assets/bosses/`),`2`、`3`、`4` = 小魔王(存在 `assets/monsters/`,依序是關卡裡第 1、2、3 場菁英戰)。
- **8 張圖都可以各自選、各自換**:① 主圖(正面照,當圖示)② 待機呼吸 ③ 走路移動 ④ 跳躍騰空 ⑤ 近戰物理攻擊 ⑥ 遠程魔法攻擊 ⑦ 專屬華麗大絕招 ⑧ 受擊與擊敗反應。②~⑧ 是「橫向 1 列 6 格」。
- **送出時自動處理**:去掉白底或單色底(也吃 JPG、透明 PNG),連手臂和身體之間圍住的背景也挖掉(眼睛反光、魔法光球的白心會留著);切成 6 格、清掉浮水印和小雜點、每格的腳對齊底部、身體置中。大小依怪獸本體的身高算(旁邊飄的特效不算),所以 7 張分開上傳也會一樣大。大魔王每格 512×512、小魔王每格 320×320;主圖以怪獸本體為中心裁成 256×256。原圖不會留下來。
- **公開倉庫的舊信箱**:`eel_adventure/inbox/` 加 GitHub Actions 還在,直接在 GitHub 網站傳檔進去仍會用這個舊流程處理;儀表板已經不往那裡傳。
- **ID 已經有 → 覆蓋**:有貼 JSON 就換掉名字、介紹、數值和每個動作的說明;只上傳圖也可以(不用貼 JSON)。**ID 還沒有 → 新建**:一定要貼 JSON,其他欄位先用同一種魔王的範本補上。
- **攻擊判定格、受傷分段**:沒寫 `hit_frames` 時,從 `key_timings` 的「第N格…判定/觸發/命中」自動算;受擊和擊敗的格數從「硬直/受擊」「倒地/擊敗」這些字算。
- 送出成功會顯示「✅ 上傳成功」,清空 JSON 和圖片,可以馬上傳下一隻;manifest.json 和儀表板會一起更新。
- 主圖會出現在:魔王血條的名字前面、魔王圖鑑、儀表板。
- **用手機上傳**:手機和電腦連同一個 Wi-Fi,打開 serve.ps1 視窗列出的 `http://<電腦IP>:8080/eel_adventure/tools/upload.html`,輸入視窗顯示的 6 位數「配對碼」(每次開 serve.ps1 都會換)。配對碼打錯 20 次會鎖住,重開 serve.ps1 才恢復。
  - serve.ps1 要能讓手機連進來,第一次要用「系統管理員」身分開 PowerShell 執行下面兩行(之後一般身分執行 serve.ps1 就可以;Wi-Fi 要設成「私人網路」):
    ```
    netsh http add urlacl url=http://+:8080/ user=$env:USERNAME
    netsh advfirewall firewall add rule name="eel_adventure 8080" dir=in action=allow protocol=TCP localport=8080 profile=private
    ```
  - serve.ps1 視窗寫「只開在 localhost」時,就是還沒設定好,手機連不進來。

## 操作

| 動作 | iPad 觸控 | 鍵盤 |
|---|---|---|
| 左右移動 | 左下 ◀ ▶(按著滑過去可換方向) | ← → / A D |
| 跳、二段跳 | ⤴(空中再按一次;按久跳比較高) | 空白鍵 / ↑ / W / Z |
| 近戰 | 👊 | X / J |
| 魔法 | ⚡ / 💚 | C / K |
| 換魔法 | 🔄 | Q / V |
| 大絕招(能量滿了才能用) | ✨ | E / L |
| 暫停 | ⏸ | Esc / P |

## 檔案

| 檔案 | 用途 |
|---|---|
| `preview.html` | 獨立試玩頁(選主角、飾品、魔法、5 關、結算、圖鑑、匯出匯入) |
| `core.js` | 共用核心:讀檔、規格檢查、6 格動畫(order、hit_frames、hurt 分段)、佔位圖、關卡建造與無死路檢查 |
| `game.js` | 遊戲引擎:物理、戰鬥、小魔王 / 大魔王 AI、檢查點、計分、畫面、Web Audio 合成音 |
| `save.js` | 獨立存檔 |
| `embed_adapter.js` | 鑲嵌主遊戲的預留介面(`EMBED_ENABLED = false`) |
| `manifest.json` | 總索引:角色、關卡、魔法、飾品、全部素材欄位 |
| `assets/` | 11 個素材資料夾,每個都有 README.md 說明檔名和尺寸 |
| `tools/readiness.html`、`tools/readiness.js` | 素材儀表板:鑲嵌閘門 + 角色設計編輯器 |
| `tools/github.js` | 儀表板的 GitHub 連線:讀分支最新的資料、把圖 / 修改 / 驗收放進私有上傳倉庫 |
| `tools/ingest.mjs`、`slots.js` | 電腦進貨(`npm run ingest`):去背、切格、檢查、更新 spec.json 和 progress.json |
| `eel-sw.js` | 空的 service worker:在 GitHub Pages 上讓主遊戲的 sw.js 不去快取儀表板讀的資料 |
| `tools/upload.html`、`tools/upload.js` | 怪獸上傳工具:貼 JSON + 8 張圖,自動去背、切格,存進對應資料夾 |
| `inbox/`、`tools/inbox.mjs` | 上傳信箱:放進來的圖和 JSON 會自動處理(GitHub 上由 `.github/workflows/eel-inbox.yml` 執行) |

## 存檔

- 存在 localStorage 的 `eeladv.save.v1`(主遊戲是 `eel_名字`,互不影響)。
- 自動存:開放到第幾關、每關最高分與最佳評級(C/B/A/S)、選的主角 / 飾品 / 魔法、魔王圖鑑、關卡中的檢查點。
- 每次寫入前會把上一份備份到 `.bak`;讀不出來會自動用備份,壞掉的原文留在 `.corrupt`;匯入前的存檔留在 `.pre_import`。
- 選單有「💾 匯出存檔」「📂 匯入存檔」,做法和主遊戲的存檔保險箱一樣(iPad 可以存到「檔案」App)。

## 規則(12 歲友善)

- 倒下回到最近的檢查點,體力魔力全滿,可以一直挑戰;魔王剩下的體力不會恢復。
- 掉進坑只扣 2 點體力,回到剛剛站穩的地方。不計時。
- 分數:星星幣 10、小兵 20、小魔王 150、大魔王 500、寶箱 200、零失誤 +300、每次倒下 -100。評級 S ≥ 90%、A ≥ 70%、B ≥ 45%,其他 C。

## 擴充

- **加關卡**:在 `assets/stages/` 放 `stage_6.json`(格式看那裡的 README),manifest.json 的 `stages` 加一行。儀表板會檢查走不走得到終點、有沒有死路。
- **直接存檔**:在放專案的電腦上用 `serve.ps1` 開 `http://localhost:8080/eel_adventure/tools/readiness.html`,編輯器改的數值和文字會自動寫進 JSON 檔(serve.ps1 只接受這台電腦或輸入配對碼的手機,而且只收 eel_adventure 底下的 .json 和 assets 底下的 .png)。不能直接存檔時改用「⬇️ 下載」/「📋 複製 JSON」。`serve.ps1` 在 .gitignore 裡,是本機檔。
- **加角色**:儀表板「角色設計編輯器」選一個相近的角色 →「➕ 複製成新角色」→ 改好 → 按「💾 存檔」(不能直接存檔時:下載 spec.json 和 manifest.json)。
- **加主角**:`Hero_Slot_3` 是留給自己畫的新主角;畫好 7 張 6 格圖、改好 spec.json,在編輯器勾「開放這個主角」(會自動存進 manifest.json)。
- **角色 JSON 格式**:每個動作可以寫自己的 `direction`、`key_timings`(每一格在做什麼),`frames` 寫 6 或 F1~F6;`magic_element` 可以寫代號或一段描述(用關鍵字借最接近屬性的顏色和絕招)。範例:`assets/bosses/Monster_1_1/spec.json`(幽角星靈獸,第 1 關大魔王)。
- **加屬性魔法**:`game.js` 的 `EA.MAGIC` 加一個,`core.js` 的 `EA.ELEM` 加屬性,manifest.json 的 `magics` 加一行。

## 鑲嵌到主遊戲(現在關閉)

儀表板「🚦 鑲嵌閘門」的必要項目(manifest、11 份說明、全部規格、217 張角色 6 格圖(飛行怪獸不用跳躍)、5 關檢查)100% 綠燈時,會出現「🚀 已達標」和一鍵複製的打開步驟。沒達標前請不要打開。
