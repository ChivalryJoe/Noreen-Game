# 發版與 git

從 `AGENTS.md` 第 17 節原文搬來。

- 改了遊戲會載入的檔案，`sw.js` 的 `VERSION` 加一（`eel-vN`）。
- 收到美術交件、PNG 母檔怎麼處理：看 [`docs/art-receive.md`](art-receive.md)。**放母檔的電腦不要 `git checkout main`**（母檔會被刪），上線用 `git push origin claude/content-overhaul:main`。
- 新的 JS 要同時加進 `index.html` 的 `<script>` 和 `sw.js` 的 `FILES`。`FILES` 只要有一個檔案不存在，離線快取就整批裝不起來，刪檔、改名時要一起改。
- **完整測試在推工作分支時就跑，不要等使用者說「上線」**：推完馬上在背景跑 `node tools/release_test.js`。過了的會記住，內容沒變就不重跑，所以說「上線」時只剩合併後真的變了的部分。
- 使用者說「上線」：`git fetch` → 合併 → 先跑 `node tools/release_test.js --list`，把要跑幾項、約幾分鐘告訴使用者 → 跑完全過就推 `main` → 等 GitHub Pages 換版（約 1.5 分鐘），打開線上版看一次。
- 測試沒過：指令會自己單獨重跑一次。△ 是電腦忙造成的誤報，可以上線；✗ 是真的沒過，不能上線。不要再拿舊版整支重跑來比對。
- 工作分支是 `claude/content-overhaul`。`main` 是線上正式版（GitHub Pages），使用者說「上線」才動。開工前先 `git fetch`，看別人有沒有更新。
- 只 stage 自己改的檔案，不用 `git add .`。
- 闖關篇的線上儀表板（`eel_adventure/tools/github.js`）和自動處理怪獸圖（`.github/workflows/eel-inbox.yml`）都讀 `claude/content-overhaul`。工作分支改名或換掉時，這兩處要一起改。自動處理會直接 commit 到這個分支，開工前先 `git fetch`。
