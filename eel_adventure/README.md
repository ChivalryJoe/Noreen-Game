# ⚡ 花園鰻星雷大冒險(獨立模組)

2D 橫向捲軸動作冒險:小橘、白白 × 近戰 + 雷魔法 / 醫療魔法 + 大絕招,5 關,每關都有小兵、3 場小魔王菁英戰、1 隻有血條和階段變化的大魔王。
**目前是獨立模組,沒有放進主遊戲選單,也不會動到主遊戲的存檔與 sw.js。**

## 怎麼開

一定要用本機伺服器開(直接雙擊 html 檔案時,瀏覽器不讓網頁讀 JSON):

1. 在 `prototype` 資料夾執行 `serve.ps1`(PowerShell)。
2. 電腦打開 `http://localhost:8080/eel_adventure/preview.html` 試玩。
3. 素材儀表板:`http://localhost:8080/eel_adventure/tools/readiness.html`。
4. iPad 和電腦連同一個 Wi-Fi 時,iPad 打開 `http://<電腦的 IP>:8080/eel_adventure/preview.html`。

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
| `tools/readiness.html` | 素材儀表板:鑲嵌閘門 + 角色設計編輯器 |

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
- **直接存檔**:在放專案的電腦上用 `serve.ps1` 開 `http://localhost:8080/eel_adventure/tools/readiness.html`,編輯器改的數值和文字會自動寫進 JSON 檔(serve.ps1 只接受這台電腦、eel_adventure 底下 .json 的存檔)。iPad 或其他網址打開時改用「⬇️ 下載」/「📋 複製 JSON」。`serve.ps1` 在 .gitignore 裡,是本機檔。
- **加角色**:儀表板「角色設計編輯器」選一個相近的角色 →「➕ 複製成新角色」→ 改好 → 按「💾 存檔」(不能直接存檔時:下載 spec.json 和 manifest.json)。
- **加主角**:`Hero_Slot_3` 是留給自己畫的新主角;畫好 7 張 6 格圖、改好 spec.json,在編輯器勾「開放這個主角」(會自動存進 manifest.json)。
- **角色 JSON 格式**:每個動作可以寫自己的 `direction`、`key_timings`(每一格在做什麼),`frames` 寫 6 或 F1~F6;`magic_element` 可以寫代號或一段描述(用關鍵字借最接近屬性的顏色和絕招)。範例:`assets/monsters/Monster_1_1/spec.json`。
- **加屬性魔法**:`game.js` 的 `EA.MAGIC` 加一個,`core.js` 的 `EA.ELEM` 加屬性,manifest.json 的 `magics` 加一行。

## 鑲嵌到主遊戲(現在關閉)

儀表板「🚦 鑲嵌閘門」的必要項目(manifest、11 份說明、全部規格、224 張角色 6 格圖、5 關檢查)100% 綠燈時,會出現「🚀 已達標」和一鍵複製的打開步驟。沒達標前請不要打開。
