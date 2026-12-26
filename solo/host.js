'use strict';
/* ===== 單獨打包用的外殼(只給 tools/pack.js 打包的遊戲用,正式遊戲不載入)=====
   小遊戲在正式遊戲裡會碰到「養鰻、朋友、景點、錢包」;單獨賣的時候沒有那些,這裡給最小的替身。
   這裡定義的名稱,打包工具就不會從正式遊戲抓;其他缺的(關卡表、評星、暫停…)自動從正式遊戲抓同一份程式。
   新的小遊戲需要別的替身,加在這裡或 solo/<代號>.js。 */
const SOLO = window.SOLO;
let S = null;
const save = () => { try { localStorage.setItem(SOLO.store, JSON.stringify(S)); } catch (e) { toast('這台裝置現在不能存檔'); } };
function soloLoad() {
  let o = null; try { o = JSON.parse(localStorage.getItem(SOLO.store)); } catch (e) { }
  if (!o || typeof o !== 'object') o = {};
  S = Object.assign({ active: 'a', friends: [], inv: {}, settings: {} }, o);
  S.eels = { a: { name: '橘橘', mood: 100, hunger: 100, outfit: null, skills: [] }, b: { name: '白白', mood: 100, hunger: 100, outfit: null, skills: [] } };
  if (!SOLO.games.includes((S.mg || {}).tab)) S.mg = Object.assign({ next: {} }, S.mg, { tab: SOLO.games[0] });
  ZY_ON = !!S.settings.zy; setMute(!!S.settings.mute);
}
// ---- 正式遊戲才有的東西:給空的替身 ----
const LOCS = [{ id: 'solo', n: '', recipes: [], loot: [], friends: [] }], FRIENDS = {}, ADV = { mg: true, extra: [] };
const compBud = () => { }, compFire = () => { }, hasSkill = () => false, buff = () => 0, advSpecs = () => [{}], mgJoin = () => { };
const invAdd = (k, n = 1) => { S.inv[k] = (S.inv[k] || 0) + n; }, ico = n => zh(n), face = id => (FRIENDS[id] || {}).e || '🐾';
const locHabs = () => [], pestOk = () => true, outfitList = () => [], outfitImg = () => null, outfitSVG = () => '', outfitHint = () => '';
const GAME_NAMES = {}, GAME_EMOJI = {}, GAME_ORDER = [], GAME_OUT = {};
const xpLeft = () => 1, lvUnlockText = () => [], money = n => String(n);
/** 過關結算:只有星星;要給獎勵的遊戲在 solo/<代號>.js 設 SOLO.prize(遊戲, 關, 新星星數) */
function mgSettle(g, n, res) {
  const st = mgState(); st.next[g] = Math.max(st.next[g] || 1, n + 1);
  const J = Object.assign(judgeStars(g, res), { g }), R = recordStars(st.best[g] = st.best[g] || {}, n, J);
  if (SOLO.prize) SOLO.prize(g, n, R.newStars.length); save(); return { J, R, its: [], x: { got: 0, ups: [] }, cash: 0 };
}
// ---- 開始畫面 ----
const map = () => home(), mgHall = () => home();
function home() {
  const sc = screen('bg-start', `<div class="title" style="top:120px;font-size:72px">${zh(SOLO.title)}</div>
    <div class="say" style="left:162px;top:270px;width:700px;box-sizing:border-box;text-align:center;font-size:28px">${zh(SOLO.sub)}</div>`);
  put(sc, btn('▶ 開始玩', 402, 420, () => mgList(SOLO.games[0]), 'go', 220));
  put(sc, btn(S.settings.zy ? '注音:開' : '注音:關', 262, 540, () => { S.settings.zy = !S.settings.zy; ZY_ON = S.settings.zy; save(); home(); }));
  put(sc, btn(S.settings.mute ? '🔇 聲音關' : '🔊 聲音開', 432, 540, () => { S.settings.mute = !S.settings.mute; setMute(S.settings.mute); save(); home(); }));
  put(sc, btn('關於', 632, 540, () => overlay('關於', SOLO.credits.map(t => `<div class="row" style="font-size:20px">${zh(t)}</div>`).join(''))));
}
function soloBoot() {
  SOLO.games.forEach(g => { MG_TABS.push([g, SOLO.emoji || '🎮', GAME_NAMES[g] || SOLO.title]); }); soloLoad();
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); }); home();
}
