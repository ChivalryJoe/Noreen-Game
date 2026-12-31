# CLAUDE.md

規範全部寫在 `AGENTS.md`（寫程式看第 11 節起），這裡不另寫。

# 引用共用規範
@AGENTS.md

# Codex 協作指揮規則
當我要求你請 Codex 執行任務時，請遵守以下流程：
1. 使用終端機執行非互動指令：`codex exec "具體任務描述" > codex_report.md`（若需修改檔案，請加上 `-s workspace-write` 參數，例如：`codex exec -s workspace-write "任務內容" > codex_report.md`）。
2. 指令執行完畢後，主動讀取 `codex_report.md` 以及 `git diff`，向我總結 Codex 做了哪些修改與結果。
