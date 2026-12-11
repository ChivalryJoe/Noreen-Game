'use strict';
/* ===== 便當(D-9,計畫書第 50 項):純邏輯,不碰畫面和主遊戲存檔 =====
   出發前從冰箱挑最多 5 道;關卡中點了才吃,每道吃一次。
   效果依五大類:全穀=回體力、蛋白質=攻擊變強、蔬菜=受傷減半、水果=跑快跳高、甜點=大絕招充一點能量。
   等級強度 ×1 / ×1.5 / ×2(時間也比較長);含 3 類多 1 顆愛心,5 類齊全再多 1 顆且效果時間 +50%;只帶甜點沒有加成。
   辣的料理(用到辣椒或花椒)另外提高攻擊;小橘吃蛋白質、白白吃甜點,效果再多一點;每個地區 1 道招牌菜有專屬特效。 */
(function () {
  const EA = window.EA = window.EA || {};
  const CATS = ['全穀', '蛋白質', '蔬菜', '水果', '甜點'];
  const CAT_ICON = { 全穀: '🍚', 蛋白質: '🍗', 蔬菜: '🥦', 水果: '🍎', 甜點: '🍰' };
  const CAT_TIP = { 全穀: '回體力', 蛋白質: '攻擊變強', 蔬菜: '受傷減半', 水果: '跑快、跳高', 甜點: '絕招充能' };
  const MAX = 5;
  const MUL = [0, 1, 1.5, 2], SEC = [0, 12, 16, 20];       // 依等級段:強度倍率、基本持續秒數
  // 主遊戲等級 → 強度段(可以調整:升級需要的經驗是 10×等級,每天最多 60 點)
  const tierOf = lv => lv >= 15 ? 3 : lv >= 8 ? 2 : 1;
  // 每個地區 1 道招牌菜的專屬特效(名稱要和主遊戲的料理名一樣)
  const SIG = {
    '麻辣臭豆腐': { id: 'stunAll', area: '台灣北部', say: '臭味讓敵人暈頭轉向!' },
    '冰糖枇杷': { id: 'mpFull', area: '台灣中部', say: '喉嚨潤潤的,魔力全滿!' },
    '蜂蜜文旦': { id: 'speedJump', area: '台灣南部', say: '蜂蜜給你滿滿活力!' },
    '池上便當': { id: 'fullHeal', area: '台灣東部', say: '池上米飯吃得飽,體力全滿!' },
    '仙人掌果冰': { id: 'inv', area: '台灣離島', say: '仙人掌的刺保護你!' },
    '北海道牛奶冰淇淋': { id: 'freezeAll', area: '日本北海道', say: '冰淇淋冰住了敵人!' },
    '芋煮鍋': { id: 'regen', area: '日本東北', say: '熱呼呼的鍋,慢慢回體力。' },
    '七味烏龍麵': { id: 'atkBig', area: '日本關東', say: '七味辣辣,力量大爆發!' },
    '冰涼白桃': { id: 'ultPlus', area: '日本中部', say: '清涼白桃,絕招能量上升!' },
    '章魚燒': { id: 'coins', area: '日本近畿', say: '大阪人的好運,撿到錢!' },
    '炙燒鰹魚': { id: 'burnAll', area: '日本中四國', say: '炙燒的火燒著敵人!' },
    '島辣椒沖繩麵': { id: 'ultFull', area: '日本九州沖繩', say: '島辣椒辣出滿滿絕招!' }
  };
  const HERO_A = 'Hero_Xiaoju', HERO_B = 'Hero_Baibai';

  // 把挑好的料理整理成一份便當:items = [{n, ic, cat, spicy}]
  function make(items, o = {}) {
    const list = (items || []).slice(0, MAX).map(x => ({ n: x.n, ic: x.ic || '🍱', cat: CATS.includes(x.cat) ? x.cat : '全穀', spicy: !!x.spicy, used: false }));
    const groups = new Set(list.map(x => x.cat)), onlySweet = list.length > 0 && list.every(x => x.cat === '甜點');
    const hearts = onlySweet ? 0 : groups.size >= 5 ? 2 : groups.size >= 3 ? 1 : 0;
    const tier = Math.min(3, Math.max(1, o.tier || 1));
    return { items: list, groups: groups.size, hearts, long: !onlySweet && groups.size >= 5, tier, hero: o.hero || '' };
  }
  // 吃一道的效果:instant(馬上生效)、buffs(一段時間)、special(招牌菜的特效)
  function effectOf(B, i) {
    const it = B.items[i]; if (!it) return null;
    const m = MUL[B.tier], sec = Math.round(SEC[B.tier] * (B.long ? 1.5 : 1)), E = { instant: {}, buffs: [], special: null, lines: [] };
    const A = B.hero === HERO_A, Bb = B.hero === HERO_B;
    if (it.cat === '全穀') { E.instant.heal = Math.round(2 * m); E.lines.push('回 ' + E.instant.heal + ' 點體力'); }
    else if (it.cat === '蛋白質') { E.buffs.push({ k: 'atk', v: .25 * m + (A ? .1 : 0), sec }); E.lines.push('攻擊變強'); }
    else if (it.cat === '蔬菜') { E.buffs.push({ k: 'guard', v: .5, sec }); E.lines.push('受傷減半'); }
    else if (it.cat === '水果') { E.buffs.push({ k: 'speed', v: .2 * m, jv: .08 * m, sec }); E.lines.push('跑得快、跳得高'); }
    else if (it.cat === '甜點') { E.instant.ult = Math.round(25 * m * (Bb ? 1.4 : 1)); E.lines.push('絕招能量 +' + E.instant.ult); }
    if (it.spicy) { E.buffs.push({ k: 'atk', v: .15 * m, sec }); E.lines.push('辣辣的,攻擊更強'); }
    if (SIG[it.n]) { E.special = { id: SIG[it.n].id, sec }; E.lines.push(SIG[it.n].say); }
    return E;
  }
  // 目前有效的各種加成(給引擎每格算一次)
  function sum(buffs) {
    const o = { atk: 1, guard: 0, sp: 1, jp: 1 };
    for (const b of buffs) {
      if (b.k === 'atk') o.atk += b.v;
      else if (b.k === 'guard') o.guard = 1;
      else if (b.k === 'speed') { o.sp = Math.max(o.sp, 1 + b.v); o.jp = Math.max(o.jp, 1 + (b.jv || 0)); }
    }
    o.atk = Math.min(2.5, o.atk);
    return o;
  }
  EA.Bento = { CATS, CAT_ICON, CAT_TIP, MAX, MUL, SEC, SIG, tierOf, make, effectOf, sum };
})();
