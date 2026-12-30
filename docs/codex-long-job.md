# Codex 長時間工作

在專案根目錄，用已登入的本機 Codex 和 Node.js 啟動工作。PowerShell 視窗需維持開啟。

```powershell
node tools/codex-long-job.mjs start "先寫進度檔，再完成並驗證第二階段。在真正完成前繼續執行。"
```

工具會印出工作階段 ID，並把狀態和重置時間寫到 `.scratch/codex-long-job/<ID>.json`。Codex 回報用量額度已滿時，工具會查詢帳號的額度時段，等所有已用完的時段重置後再多等兩分鐘，接著在同一工作階段送出續跑指令。

## 查看與接續

```powershell
node tools/codex-long-job.mjs status "<工作階段 ID>"
node tools/codex-long-job.mjs resume "<工作階段 ID>"
```

重新開機或關掉終端機後，`resume` 會沿用已記下的時間。若程式被強制關閉並留下同名 `.json.lock`，先確認舊的 Node 程序已停止，再移除該鎖定檔。也可用 `resume` 接續一個已停下的本機 Codex 工作階段。

如果 Codex 確認額度已滿但沒有回報能使用的重置時間，請從介面確認時間並帶上時區。

```powershell
node tools/codex-long-job.mjs resume "<工作階段 ID>" --reset-at "2026-12-29T18:30:00+08:00"
```

自動等待只處理 Codex 回報的用量額度用完。其他錯誤會停止，由你決定是否接續。執行使用 `workspace-write` 沙箱，無人值守時不會代為核准升級權限。工具會保存接續狀態，實作步驟和下一步仍由執行工作的 Codex 寫到專案進度檔。

任務較長時，可用 `start --prompt-file <UTF-8 檔案>`。需執行發版等已授權的步驟時，可加上 `--auto-review` 請 Codex 自動審查命令。沙箱保持開啟。如果審查要求本人核可或拒絕，過夜工作應停止該步並留下紀錄。

支援第二代子代理的 Codex CLI 可加上 `--subagents`。此選項會與自動審查設定一起記在該工作的進度檔中，以便接續。

工具僅追蹤由它啟動或接續的工作。已經在 IDE 中執行的對話，須先停下，再用其工作階段 ID 接續。本機休眠或關機期間無法執行。
