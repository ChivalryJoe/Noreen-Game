# 美術流程：派工、驗收、裝圖

畫什麼看 `art-spec.md`。背景執行的通則看外層 `交接工具/ai-routing.md`「背景工作」。

流程：Claude 派工 → Codex 畫 → 工具檢查 → Antigravity 看 → 使用者看總圖核可 → 裝圖。

## 清單

CSV，欄位同 `tools/art_todo.mjs` 產出：`id,kind,名稱,學名或地點,構圖,辨識特徵（必畫）,不要畫,信心,來源`。
特徵是「待查證」的不能派。重畫舊圖可加兩欄：`原圖`（保留構圖）、`照片`（參考照片）。

## 派工

```
python3.12 tools/art_brief.py run <清單.csv>        # 放背景跑
python3.12 tools/art_brief.py prompt <清單.csv> [id]  # 只看提示詞
```

`run` 一次一項：線稿 → `art_pair.mjs line` → 上色 → 對位 → `compose` → `check` → Antigravity。NG 重畫最多 2 次，仍 NG 列給使用者。做完的跳過，可直接重跑。成果在外層 `art_work/<清單名>/`：`img/`、`result.md`、`sheet.jpg`（總圖）。

自己停下來回報的情況：連續 3 項失敗、Antigravity 額度不夠（**要通知使用者**）、Codex 週額度或本機用量上限、重置時間看不懂。Codex 5 小時額度則睡到重置自己重試。

## 驗收（三關，全過才裝）

1. `art_pair.mjs check` 全 ✓。
2. Antigravity 逐張 OK/NG＋原因：必畫特徵、不要畫的項目、實景文字逐字、單一主體與保留區、可見浮水印。只送成品和說明，不送 `參考圖片/`。
3. 使用者看總圖核可。

## 手動流程（使用者自己用 Gemini 等工具畫）

使用者開口就走這條；Codex 週額度低於 20% 時 Claude 先問。

1. `python3.12 tools/art_brief.py manual <清單.csv>` 產生 `art_work/<清單名>/清單.md`。第一次先出 4 項試畫。
2. **一次畫一張、一檔一張**。先交線稿；Claude 用 `line` 清好回給使用者，再上色。
3. 交回的圖短邊不足 1024 像素就退件；較大的縮成規格尺寸（明信片 3:2）。
4. 之後 `compose`、驗收三關。

## 單張手動指令

```
node tools/art_pair.mjs line    <原始線稿.png> <線稿.png>
node tools/art_pair.mjs compose <線稿.png> <上色圖.png> <全彩版.png>
node tools/art_pair.mjs check   <清單.csv> --root <放 img/ 的資料夾>
```

線稿改過就要重新上色、合成。全彩版合成後不能再用別的軟體修改。

## 裝圖與發版

1. 把核可的 PNG 放進 `img/<類別>_color/`、`img/<類別>_line/`。
2. `python3.12 tools/art_index.py`：全彩 PNG 轉成 `img/friends|postcards|pests/<id>.webp`，重做 `artindex.js`。遊戲不讀 PNG 母檔。
3. `node tools/line_art.mjs`：線稿描成 `img/lines/friends|postcards/<id>.svg`，再跑 `node tools/trip_test/lines.js`。
   換掉已上線的明信片線稿時，舊 SVG 移到 `img/lines/postcards_old/`，並加進 `minigames.js` 的 `LINE_OLD`。
4. 更新 `ART_CHANGELOG.md`，`sw.js` 版號加一。只 commit WebP、SVG、`artindex.js`、紀錄。

**PNG 母檔不進 git**（`.gitignore` 已擋），只留本機。
- 有人把 PNG commit 進 `main`：合進工作分支後跑 `art_index.py` → `git rm -r --cached --ignore-unmatch img/friends_color img/friends_line img/postcards_color img/postcards_line` → commit。
- 放母檔的電腦不要 `git checkout main`（`main` 若還追蹤 PNG，切回來會刪掉母檔）。上線用 `git push origin claude/content-overhaul:main`。
- 母檔不見了（第 1～10 批在 `1c6f6b9`）：`git restore --source=1c6f6b9 --worktree -- img/friends_color img/friends_line img/postcards_color img/postcards_line`。
