/* 守護家園 害蟲特性表(規則)。為什麼這樣分:docs/adr/0001-guard-trait-table.md
 * 只放規則,不碰畫面;要讓畫面有反應就推 W.ev 事件,由 guard_ui.js 的 GD_EVFX 接。
 * node 的 tools/gd_check.js 會載入這個檔,並自動跑每個特性的 test。 */

/**
 * 一種害蟲特性。key 是 PESTS 的 td.traits 裡的字;出場時放進害蟲的 p.tr。只填用得到的函式,其他欄位放數值。
 * @typedef {Object} GdTrait
 * @property {(W: Object, p: Object) => void} [spawn] 出場(已經在 W.pests 裡)
 * @property {(W: Object, p: Object, dt: number) => void} [tick] 每格;還活著才跑,被關在籠子裡也會跑(要看 p.trap 自己判斷)
 * @property {(W: Object, p: Object) => number} [spd] 一般走路的速度倍數;被燈光吸引、迷路、被誘餌引走時不套用
 * @property {(W: Object, p: Object, el: string, m: number, src: ?Object) => number} [hit] 被打到:拿到目前的傷害倍數 m,回傳新的倍數
 * @property {(W: Object, p: Object, o: Object) => boolean} [bite] 回傳 false:不停下來咬 o(英雄、網子、關著同伴的籠子)
 * @property {(W: Object, p: Object, who: Object) => boolean} [seen] 回傳 false:塔或英雄 who 看不到牠,不會選牠當目標
 * @property {() => string[]} test 單元測試(gd_check 自動跑):回傳問題清單,空陣列就是通過
 */

Object.assign(GD.TRAIT, {});
