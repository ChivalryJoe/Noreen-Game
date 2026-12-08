# bosses/ 關底大魔王

每關 1 隻:`Monster_<關>_1`(`Monster_1_1` ~ `Monster_5_1`)。大魔王有專屬血條,依 `phases` 分階段(血量剩 66%、33% 時換招式、變快)。
`Monster_1_1` 幽角星靈獸是完整範例;其他是標準範本(`"template": true`)。

最簡單的做法是用怪獸上傳工具 `tools/upload.html`:貼 JSON、選圖,會自動去背、切格、縮成下面的尺寸並存進來(用法看 eel_adventure/README.md 的「上傳怪獸」)。用手機的話,把圖傳到 GitHub 的 `eel_adventure/inbox/` 也會自動處理(看 `inbox/README.md`)。

## 資料夾
`assets/bosses/<ID>/spec.json`、7 張動作圖 `<ID>_<動作>.png`,每格 512×512(整張 3072×512);可以再放一張主圖 `<ID>_portrait.png`。

## 主圖(正面照,可以不放)
`<ID>_portrait.png`,256×256 透明背景,spec.json 寫 `"portrait": "<ID>_portrait.png"`。會當圖示放在魔王血條的名字前面、魔王圖鑑和儀表板。

## 6 格橫條 PNG 規格
- 透明背景 PNG。一張圖 = 一個動作,橫向排 6 格,每格一樣大、中間不留縫。
- 這個資料夾每格 512×512 像素,整張 3072×512 像素(寬是高的 6 倍)。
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
