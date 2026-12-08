# monsters/ 一般小兵與小魔王

- 小兵:`Minion_<關>_<編號>`,每關 2 種(走路、跳跳、飛行或射擊)。
- 小魔王:`Monster_<關>_2`、`_3`、`_4`,每關 3 隻,依序在關卡裡的 3 場菁英戰出現。(`Monster_<關>_1` 是大魔王,放在 `assets/bosses/`。)
- 完整範例在 `assets/bosses/Monster_1_1/spec.json`(幽角星靈獸);這裡的小魔王都是標準範本(`"template": true`),名字、能力都可以在儀表板改,或用怪獸上傳工具 `tools/upload.html` 貼 JSON 和圖直接換掉(手機可以把圖傳到 GitHub 的 `eel_adventure/inbox/`,會自動處理)。
- 小魔王也可以放主圖 `<ID>_portrait.png`(256×256,spec.json 寫 `"portrait"`),會當圖示放在血條的名字前面、圖鑑和儀表板。
- 每個動作可以多寫:`direction`(這個動作自己的排列,沒寫就用 `animations.order`)、`key_timings`(每一格在做什麼的說明);`frames` 寫 `6` 或 `["F1",…,"F6"]` 都可以。`magic_element` 可以寫代號(例如 `thunder`)或一段屬性描述。
- `key_timings` 裡的「第N格」是圖上由左數來第 N 格;right_to_left 時第 6 格 = F1、第 1 格 = F6。
- 小兵每格 192×192(整張 1152×192);小魔王每格 320×320(整張 1920×320)。

## 資料夾
`assets/monsters/<ID>/spec.json` 和 7 張動作圖 `<ID>_<動作>.png`。

## 6 格橫條 PNG 規格
- 透明背景 PNG。一張圖 = 一個動作,橫向排 6 格,每格一樣大、中間不留縫。
- 小兵每格 192×192 像素(整張 1152×192),小魔王每格 320×320 像素(整張 1920×320);寬都是高的 6 倍。
- 角色的腳貼齊格子底部(底下留約 8% 空白),身體左右置中;6 格裡角色的大小要一樣。
- 原圖朝向寫在 spec.json 的 `animations.face`(主角預設 right、怪獸預設 left),遊戲會依移動方向自動左右翻轉,只要畫一個方向。

## right_to_left 排列(預設)
`animations.order` 是 `"right_to_left"` 時,F1 在最右邊,F6 在最左邊:

| 最左 |    |    |    |    | 最右 |
|:----:|:--:|:--:|:--:|:--:|:----:|
| F6 | F5 | F4 | F3 | F2 | F1 |

改成 `"left_to_right"` 就是 F1 在最左邊。

## 7 個動作的檔名
`<ID>_idle.png` 待機、`<ID>_walk.png` 走路、`<ID>_jump.png` 跳躍、`<ID>_melee.png` 近戰、`<ID>_magic.png` 魔法、`<ID>_ultimate.png` 大絕招、`<ID>_hurt.png` 受傷。

## 攻擊判定格 hit_frames
只有 melee、magic、ultimate 有 `hit_frames`,例如 `["F4"]` 或 `["F4","F5"]`。動畫播到這幾格時才會打中人、射出魔法彈或放出大絕招,其他格都不會。

## 受傷 hurt
被打到時播 F1~F3(硬直一下);體力歸零時播 F4~F6,停在 F6 暈倒。所以 F4~F6 請畫「慢慢倒下」。

## 還沒放圖時
遊戲會自動畫向量佔位動畫,上面標出動作名稱和 F1~F6(紅色標籤 = 攻擊判定格)。放進 PNG 後重新整理就會換成真的圖;到 `tools/readiness.html` 檢查有沒有補齊、比例對不對。
