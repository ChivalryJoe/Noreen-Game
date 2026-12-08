# stages/ 關卡資料

`stage_<N>.json`,一關一個檔案。要加第 6 關:複製一個檔案改內容,再在 `manifest.json` 的 `stages` 加一行。

## 欄位
- `id`、`name`、`theme`(coast 海岸、forest 森林、volcano 火山、snow 雪山、sky 天空,決定背景和地板顏色)、`intro`(開場說明)、`bgm`、`ground`(起點地面高度,第幾列,0 是最上面、11 是最下面)。
- `reward.chest`:隱藏寶箱裡的飾品。`slippery: true`:地面會滑。
- `segments`:從左到右一段一段接起來(一格 64 像素,畫面高 12 格):
  - `flat` 平地(`w` 寬度、`dy` 地面先升高(負)或降低(正)幾格、`spring` 彈簧位置)
  - `gap` 坑洞、`plats` 浮台(`p: [[第幾格, 離地幾格, 長度]]`,`pit: true` 底下是坑)
  - `move` 左右移動平台(`h` 高度、`len` 長度)、`lift` 升降台(`up` 往上幾格)
  - `break` 可以打破的石塊牆(`h` 高度,`item: "chest"` 藏寶箱)、`cp` 檢查點
  - `arena` 小魔王菁英戰(寬 16 格,畫面會鎖住,`id` 小魔王)、`boss` 大魔王房(`id`,打倒後出現終點傳送門)
  - 每一段都可以加 `coins` 星星幣數量、`heal` 補血點心位置、`mana` 魔力水晶位置、`foes: [[小兵ID, 第幾格, 離地幾格]]`
- 每一關要有 3 個 `arena`、1 個 `boss`,儀表板會檢查從起點走得到每個檢查點、小魔王、大魔王和終點,而且沒有走進去就出不來的死路。
