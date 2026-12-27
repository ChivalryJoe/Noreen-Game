# 收到美術交件怎麼接

- 收到美術交件（ZIP 或雲端資料夾）：解壓到 `img/` 對應的資料夾 → `node tools/art_pair.mjs check <該批清單>` → 跑 `python3.12 tools/art_index.py` → 更新 `ART_CHANGELOG.md` → `sw.js` 版號加一 → 只 commit WebP、`artindex.js` 和紀錄。`art_index.py` 做的事：把全彩 PNG 轉成遊戲用的 `img/friends/<id>.webp`、`img/postcards/<id>.webp`、`img/pests/<id>.webp`（「要小心的生物」書和觀察紀錄用），並重做 `artindex.js`。遊戲不直接讀 PNG 母檔。**線稿也要轉檔**：跑 `node tools/line_art.mjs`，把 `img/*_line/` 描成遊戲著色用的 `img/lines/friends/<id>.svg`、`img/lines/postcards/<id>.svg`（一格一塊），一起 commit，再跑 `node tools/trip_test/lines.js`。
- **原始 PNG 母檔不進 git**（`img/friends_*`、`img/pests_*`、`img/postcards_*` 的 `_color`、`_line`，已列進 `.gitignore`），只留專案負責人本機；倉庫只放 WebP。每次接圖同步更新 `ART_CHANGELOG.md`。
  - 萬一有人還是把 PNG commit 進 `main`，合併進工作分支後：跑 `art_index.py` → `git rm -r --cached --ignore-unmatch img/friends_color img/friends_line img/postcards_color img/postcards_line` → commit。
  - **放母檔的電腦不要 `git checkout main`**：`main` 還追蹤這些 PNG 時，切過去再切回來，或在 `main` 上合併工作分支，本機母檔會被 git 刪掉。上線改用 `git push origin claude/content-overhaul:main`，不用切分支。
  - 母檔不見了，可以從歷史取回（第 1～10 批在 `1c6f6b9`）：`git restore --source=1c6f6b9 --worktree -- img/friends_color img/friends_line img/postcards_color img/postcards_line`。
