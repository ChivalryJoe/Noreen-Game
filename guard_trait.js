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
 * @property {(W: Object, p: Object, dd: number, k: number) => number} [cut] 防禦、克制都算完以後,這一下真的要扣 dd 點,回傳改過的;k 是佔一下攻擊的幾分之幾(每秒慢慢扣的不會來)
 * @property {(W: Object, p: Object, o: Object) => boolean} [bite] 回傳 false:不停下來咬 o(英雄、網子、關著同伴的籠子)
 * @property {(W: Object, p: Object, who: Object) => boolean} [seen] 回傳 false:塔或英雄 who 看不到牠,不會選牠當目標
 * @property {string} [n] 名稱;有名稱的可以寫在波次字串裡(*代號),整波害蟲都有。em 圖示、d 效果、tip 怎麼破:出發前和波次之間的預告用
 * @property {() => string[]} test 單元測試(gd_check 自動跑):回傳問題清單,空陣列就是通過
 */

/* ---------- 困難模式的反制特性(遊戲設定,不是真的習性) ----------
 * 每一種剋一個流派,寫在波次字串裡(guard_lv.js):厚皮剋生態、絕緣剋理化、分身剋奇幻、愛乾淨剋防治。 */
Object.assign(GD.TRAIT, {
  thick: {
    n: '厚皮', em: '🛡️', less: 6, keep: .3, d: '每一下受到的傷害少 6 點,但至少會受到三成。', tip: '力氣小的塔會打不太動,先把幾座主力塔升級。',
    cut(W, p, dd, k) { return Math.max(dd * this.keep, dd - this.less * k); },
    test: () => gtTest('thick')
  },
  insul: {
    n: '絕緣', em: '🌂', d: '身上不會濕,而且反應加成和換元素加成都沒有用。', tip: '不要只靠噴水塔,多用力氣大的塔。',
    spawn(W, p) { p.dry = 1; Object.defineProperty(p.st, 'wet', { enumerable: true, get: () => 0, set() { } }); },      // 弄濕的地方很多(水、融冰、水霧、水窪、積木),在這裡一次擋掉
    test: () => gtTest('insul')
  },
  clean: {
    n: '愛乾淨', em: '🛁', every: 5, d: '每 5 秒就把身上的狀態全部清掉。', tip: '不要只靠讓害蟲變慢、變弱的效果,要有直接打很痛的塔。',
    spawn(W, p) { p.clT = W.t + this.every; },
    tick(W, p) {
      if (W.t < p.clT) return; p.clT = W.t + this.every; const s = p.st; if (!(p.mkT > W.t || p.oilT > 0 || p.toxT > 0 || GD_TICK.some(k => s[k] > 0))) return;
      GD_TICK.forEach(k => { s[k] = 0; }); s.burn = s.frzPre = p.burnT = p.oilT = p.toxT = p.mkT = 0; s.mfx = s.sfx = null; W.ev.push({ k: 'clean', x: p.x, y: p.y });
    },
    test: () => gtTest('clean')
  },
  split: {
    n: '分身', em: '👥', kids: 2, hp: .25, d: '被捉到的時候,會跑出 2 隻小的。小的沒有除害獎勵。', tip: '用一次打很多隻的塔,家門前面也要有塔或英雄。',
    test: () => gtTest('split')
  }
});
GD.ON.cap.push((W, p) => {
  const T = GD.TRAIT.split; if (!p.tr.includes(T)) return;
  for (let i = 0; i < T.kids; i++) { gdSpawn(W, p.id, p.ri); const q = W.pests[W.pests.length - 1]; q.mini = 1; q.st.check = 0; q.hp = q.max = p.max * T.hp; q.d = Math.max(0, p.d - i * 16); gdPos(W, q); }
  W.ev.push({ k: 'split', x: p.x, y: p.y });
});
