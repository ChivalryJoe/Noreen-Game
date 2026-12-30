# 小鎮試玩頁（`try/`）

正式遊戲的「小鎮」先開 3D 小鎮。玩家可按「原有設施」回到舊地圖，繼續使用尚未轉入 3D 的功能及原有進度。3D 小鎮沿用試玩頁的存檔。

- 開法：正式遊戲網址後面加 `?try`，會轉到 `try/`；`try/#ranch`、`#farm`、`#town`、`#clinic` 直接開那一頁。
- **遊戲廳新作的原型**（給孩子挑，挑中的才做精緻版；企劃看 `docs/game-hall-plan.md`）：`try/#hall` 是選單（異洞雙鰻兩款要先在小鎮打開，見下面）；`#lab`、`#make`、`#gear` 是鰻鰻實驗室的 3 個，`#hole`、`#hole3d` 是異洞雙鰻的「機關工廠」和「深處的訊號」。遊戲廳一開始不列出這兩款：在小鎮海邊走進老工廠才出現第一款，全過後碰地下室的門才出現第二款；試玩用網址可以直接開。
- 單一檔案版：`node tools/try_pack.js` 會產生一個 HTML，可以直接傳給別人打開。
- 測試：`node tools/try_test.js [頁]`，`link` 測四頁互通。全部跑一次約 25 分鐘，可以拆開同時跑：`ZY=0`、`ZY=1` 只跑關、開注音；`RANCH=`、`TOWN=`、`CLINIC=`、`LAB=rule|lab|make|gear`、`GOO=rule|slime|snow`、`HOLE=rule|1-6|13-18|ui`（房間從幾到幾都可以）、`H3D=rule|play|ui|從-到`、`GEARPLAY=town|room|chain` 只跑某幾段（段名看 `tools/try_test/<頁>.js`）。`HOLE`、`H3D` 的規則和過關只在 `ZY=0` 跑。**不要用 `timeout` 包短時限**：時間到會先砍掉分頁，看起來像 "Target crashed"（實驗室的動手做一次要將近 3 分鐘）。
- 改了文字：跑 `try_test.js font` 看字型缺不缺字。缺的話用 `tools/font_extra.mjs` 重做，搬成 `try/NoreenTry.ttf`（那支工具會覆蓋 `fonts/NoreenRoundExtra.ttf`，要先還原正式檔），再改 `try/try.css` 的 `unicode-range`。
- 還沒驗證：iPad 觸控手感、Safari、聲音、很多動物同時走的流暢度。診所的醫療內容已打開原頁逐句核對（`docs/診所知識來源.md`），放進正式遊戲前最好再請醫護看過；牧場、農場、打工的知識句（`docs/小鎮知識句清單.md`）來源還只看過搜尋摘要。

## 地圖與名字

- 點地圖上的房子進場景，或用「找地方」按功能找。按鎮名、場景上方的名字或「設計招牌」可以換名字和樣式。原本的注音、換鰻和重設按鈕在「找地方」裡。
- 3D 樣板包含雙鰻散步、農牧園區、診所、手作棚與溪流。舊打工街景和 13 種工作可由 `try/#town` 直達。舊存檔的萬事屋招牌及工作紀錄繼續保留，舊建築的位置可以整地。日後由外部地圖上的居民觸發事件。
- 「蓋小鎮」裡點「看地圖」換工具。整地前先用「收起」清掉物件。「搬家」要找同高度的 3×3 空地。用「立路牌」點路、橋、花圃、長椅或樹。復原紀錄只在這次地圖畫面保留，離開前會保存實際配置。
- 「我的園區」可以為田地、動物、商品和品牌取名字。農場每區九格，點未開的區域可付 30 元開墾。選擇另一區就會切換主畫面的田地。牧場每天放牧一次，割草後可以送去農場堆肥。
- 試玩存檔沿用 `try_save_v1`。地圖在 `T.village`，名字在 `T.signs`，用固定代號讀取，不能拿玩家輸入的名字判斷遊戲邏輯。農牧進度在各自的 `estate`。當前九格仍在 `T.farm.plots`，其他區放在 `T.farm.more`。過一天會一起生長。
- 用 `node tools/try_test.js village` 查地圖、招牌、改名、搬遷、園區與舊存檔。跨場景測試另跑 `link`。

## 原則（改這裡之前先看）

1. 沒有失敗、沒有扣分、沒有倒數，不會變壞。不加等級、任務清單、收藏冊。
2. **不做「拖滿進度條」**：每個動作的做法要改變結果，結果要看得到、留下來。
3. 心情和喜好用動作、表情表現，不寫數字。
4. 給玩家看的字都要經過 `zh()`（注音、全形標點）；`talk()`、`toast()`、`btn()`、`choose()`、`win({t})` 已經內含。
5. 字最小 20px（注音開著也要放得下），按鈕至少 50×50。手指蓋得住的東西要夠大。
6. 知識句只用 `docs/小鎮知識句清單.md`、`docs/診所知識來源.md` 裡有來源的。
7. 圖只寫在 `art*.js`，畫風選定後只換這幾支。
8. 不能碰正式遊戲的存檔：`try-safe.js` 最先載入，只准讀寫 `try_` 開頭的 key。

## 檔案

| 檔案 | 內容 |
|---|---|
| `try-safe.js` | 保護存檔。只准 `try_` 開頭的 key，關掉 IndexedDB、快取、service worker |
| `kit.js` | 共用底座：舞台、注音、聲音、手勢、視窗、對話、背包、換頁、過一天 |
| `art.js` | 共用的圖：按鈕圖示 `ICN`、東西 `ITEM`、動物 `animal()`、居民 `npc()`、花園鰻 `eelPic()`、飾品 `craftWear()`、`craftIcon()` |
| `home.js`、`art_village.js`、`village.css` | 地圖操作、地形與建築、招牌圖和共用樣式 |
| `places.js`、`estate.js` | 取名與招牌編輯、農牧園區和市集 |
| `<頁>.js`、`<頁>.css`、`art_<頁>.js` | 各頁的玩法、樣式、圖 |
| `hall.js` | 遊戲廳新作的選單 |
| `lab_rule.js`、`lab.js` | 實驗室：反應規則（純函式，份量連續計算）、實驗台和 18 個實驗 |
| `goo.js`、`goo_ui.js` | 動手做的史萊姆和人造雪：不是比例表，是真的材料。`goo.js` 是規則（史萊姆用粒子加彈簧，手感數字在 `T`；雪是會吸水脹大的顆粒），`goo_ui.js` 是畫面、手勢、聲音和「發現」的句子 |
| `hole_lv.js`、`hole_rooms.js`、`hole.js` | 異洞雙鰻：機關工廠（側面版）。規則、原型 12 間和新房間、參考解和錯解、章節表 `HOLE.CH`；找捷徑用 `node tools/hole_solve.js <編號>` |
| `hole3d.js`、`hole3d_rooms.js` | 異洞雙鰻：深處的訊號（第一人稱，原生 WebGL）。章節表 `HOLE3D.CH`；找捷徑用 `node tools/hole3d_solve.js <編號>`。鰻的模型從 `meadow.js` 的 `Meadow.models()` 來 |
| `hole_ui.js`、`hole_art.js` | 兩款共用：章節選單、故事、收藏冊、設定、音樂、過關視窗；選單和故事的圖 |
| `gearworks.js`、`gearworks.glb.js` | 小鎮海邊的老工廠：開啟規則、修好幾部分。模型由 `tools/gearworks_model.py` 產生 |
| `gearplay.js`、`gearplay.css` | 老工廠開張以後（側面版 6 章一般房間全過）：工廠裡面、傳送洞、發條玩具、小機器人。存檔在 `T.gw` |
| `gearroom.js` | 自己設計房間：存之前要自己走到出口；規則直接用 `hole_lv.js`。還沒有滾球和風車 |
| `gearchain.js` | 連鎖反應台：球、骨牌、斜坡、洞、鈴。用 `vendor/planck.min.js`，同一份作品每次結果都一樣 |
| `craft.js` | 手作桌，四頁共用 |
| `NoreenTry.ttf` | 試玩頁才用到的 75 個字 |
| `clinic_data.js` | 病例資料表（加病例只改這裡） |

## 底座用法

- **頁面**：`PAGE.ranch = { t:'牧場', init(){ T.ranch = T.ranch || {…} }, open(sc, arg){ sc.innerHTML = …; }, day(){ 過一天的規則，不碰畫面 }, rules:{ 給測試用的純函式 } }`。整支檔案包在 `(() => { … })();` 裡，只有要給別頁用的才掛到全域或 PAGE。上面 64px 是共用列（自動加），自己的畫面從 y=64 開始。
- **存檔** `T`：`{ day, money, bag:{id:數量}, craft:[飾品], wear:{誰:{head,neck}}, eel:'a'|'b', ranch, farm, town, clinic }`；改了要 `save()`。`init()` 要能補上舊存檔沒有的欄位。
- **東西**：`give(id, n)`、`take(id, n)`（不夠回傳 false）、`has(id)`、`cash(±n)`、`itemPic(id, 數量)`；新東西 `Object.assign(ITEM, { id:{ n, k:'food|seed|mat|fun', ic } })`。
- **畫面**：`screen(cls, html)` 換整個畫面；`win({ t, html, w, h, x, onClose })` 視窗，回傳 `{ el, close() }`；`await talk(who, 句子或陣列, 選項)`；`await choose(標題, [{ pic, t, sub, off }])`；`await askName(標題, 預設, 名字清單)`；`toast(字)`；`fly(svg, x, y, 目的)`；`puff(x, y, svg)`；`btn(字, 'w|g|p|s', 圖)`；`tap(元素, fn)`。
- **手勢**：`drag(元素, { down(x,y), move(x,y,dx,dy), up(x,y,移動距離) })`，座標是舞台 0~1024、0~768；`inBox(x, y, 元素, 多抓幾 px)`；`boxOf(元素)`。
- **動畫**：`loop(dt => …, 元素)` 元素不見就自動停；`await wait(ms)`（測試會加速，不要自己用 setTimeout 等流程）。
- **聲音**：`SND.*`、`CRY[動物](音高, 幾秒後)`、`tone(頻率, 秒, 波形, 幾秒後, 音量, 滑到)`、`noise(秒, 幾秒後, 音量, 頻率)`、`speak(字)`。
- **飾品**：`{ id, type, n, c:[主色,花紋色,邊色], pat, deco:[{k,c}], beads:[{k,c}] }`，種類看 `CRAFT_AT`。`wearOn(誰, 飾品)` 戴上；手作桌 `CRAFT.open({ type 指定種類, who 做給誰, done(飾品) })`。
- **換頁**：`go('clinic', { npc:'bun', id:'scrape', back:'town' })`。
