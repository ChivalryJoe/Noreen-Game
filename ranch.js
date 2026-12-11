'use strict';
/* ===== 農場(植物)、牧場(動物)、工廠(加工食品) =====
   - 農場:只能種植物類的食材(蔥、小麥、紅豆、芒果…),澆水長大,收成。
   - 牧場:只能養動物類的食材(雞蛋→母雞、豬肉→小豬、蝦…),餵食長大,收成。
   - 工廠:加工食品(麵粉、醬油、冰糖、白飯…)只能在這裡用原料做出來,冒險過關與每日禮物不會掉加工食品。
   - 農場達人、牧場達人、工廠達人:每升 1 級,等待時間縮短 15%(最高 5 級,快 75%)。 */
const PLANTS = '蔥 高麗菜 空心菜 山蘇 青草 野菜 艾草 仙草 海帶 海草 仙人掌 地瓜 芋頭 薑 洋蔥 竹筍 山葵 甘蔗 蘋果 芒果 芭樂 鳳梨 椰子 釋迦 水蜜桃 烏梅 紅豆 黃豆 花生 芝麻 小米 稻米 小麥 糯米 咖啡豆 茶葉 桂花 竹筒 粽葉'.split(' ');
const ANIMALS = '雞蛋 豬肉 牛肉 牛奶 鴨肉 雞肉 火雞肉 羊肉 蝦 魷魚 活魚 虱目魚 小魚 蚵仔 淡菜'.split(' ');
// 工廠可以做的加工食品:需要的原料、做一批要幾秒、一批做幾個
const FACTORY = {
  麵粉: { need: { 小麥: 2 }, sec: 120 }, 麵條: { need: { 麵粉: 1 }, sec: 120 }, 醬油: { need: { 黃豆: 2 }, sec: 150 },
  冰糖: { need: { 甘蔗: 2 }, sec: 150 }, 黑糖: { need: { 甘蔗: 2 }, sec: 150 }, 鹽: { need: {}, sec: 90 },
  海苔: { need: { 海帶: 2 }, sec: 120 }, 豆皮: { need: { 黃豆: 2 }, sec: 120 }, 魚漿: { need: { 活魚: 2 }, sec: 120 },
  小魚乾: { need: { 小魚: 2 }, sec: 120 }, 白飯: { need: { 稻米: 1 }, sec: 90 }, 米粉: { need: { 稻米: 2 }, sec: 120 },
  地瓜粉: { need: { 地瓜: 2 }, sec: 120 }
};
const FACTORY_YIELD = 2;
const FACTORY_HOW = { 麵粉: '把小麥磨成粉', 麵條: '把麵粉和水揉開,切成長長的麵條', 醬油: '黃豆發酵,慢慢變成醬油', 冰糖: '甘蔗榨汁、熬煮,結成一塊一塊的冰糖', 黑糖: '甘蔗汁熬到濃濃的,做成黑糖', 鹽: '把海水曬乾,留下白色的鹽', 海苔: '將「紫菜」(屬於紅藻,而非褐藻類的海帶)洗淨切碎後,鋪平壓成薄片並烘乾製成', 豆皮: '黃豆煮成豆漿,表面那層撈起來就是豆皮', 魚漿: '把魚肉拌打成黏黏的魚漿', 小魚乾: '小魚煮熟,再曬乾', 白飯: '稻米洗乾淨,加水煮成香氣濃郁的白飯', 米粉: '稻米磨成粉,做成細緻的米粉', 地瓜粉: '地瓜磨碎、洗出澱粉,曬乾成粉' };
const KIND = {};
PLANTS.forEach(k => KIND[k] = 'plant'); ANIMALS.forEach(k => KIND[k] = 'animal'); Object.keys(FACTORY).forEach(k => KIND[k] = 'made');
KIND['小蝦'] = 'animal';
const ANIMAL_NAME = { 雞蛋: '小雞', 豬肉: '小豬', 牛肉: '小牛', 牛奶: '乳牛', 鴨肉: '小鴨', 雞肉: '土雞', 火雞肉: '火雞', 羊肉: '小羊', 蝦: '小蝦', 魷魚: '魷魚', 活魚: '活魚', 虱目魚: '虱目魚', 小魚: '小魚', 蚵仔: '牡蠣', 淡菜: '淡菜' };
const ANIM_ART = { 雞蛋: 'hen', 雞肉: 'hen', 豬肉: 'pig', 牛肉: 'cow', 牛奶: 'cow', 鴨肉: 'duck', 羊肉: 'sheep', 火雞肉: 'turkey' };
const SK_SPEED = .15;
const waitMul = sk => 1 - SK_SPEED * skLv(sk);   // 技能越高,等待越短

// 加工食品不從冒險掉落:把掉落清單裡的加工食品換成它的原料
const PROC_RAW = { 麵粉: '小麥', 麵條: '小麥', 醬油: '黃豆', 冰糖: '甘蔗', 黑糖: '甘蔗', 鹽: '', 海苔: '海帶', 豆皮: '黃豆', 魚漿: '活魚', 小魚乾: '小魚', 白飯: '稻米', 米粉: '稻米', 地瓜粉: '地瓜' };
LOCS.forEach(l => { l.loot = [...new Set(l.loot.map(k => k in PROC_RAW ? PROC_RAW[k] : k).filter(Boolean))]; if (!l.loot.length) l.loot = ['稻米']; });

const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + pad2(s % 60); };
const pct = L => Math.round(SK_SPEED * L * 100);

/* ---------- 農場與牧場:同一套玩法(種/養 → 澆水/餵食 3 次 → 收成) ---------- */
const GROW = {
  farm: {
    save: 'farm', title: '開心農場', skill: '農場達人', base: 3 * 60 * 1000, stages: 3, ok: k => KIND[k] === 'plant',
    hint: '點空地種植物,定時澆水,長大就能收成!', welcome: '歡迎來到開心農場!', first: { 蔥: 2 }, firstSay: '歡迎來到開心農場!送你兩個蔥,種下去試試看吧',
    pick: '種什麼?', verb: '種', act: '澆水', actIcon: '💧', empty: '還沒有植物類的食材,出門冒險就會得到!',
    start: k => `種下${k}了!先澆水吧`, startSay: k => `種下${k}了,先澆水吧`, grown: k => `${k}長大了,可以收成!`, grownSay: k => `${k}長大了,可以收成了`,
    done: '咕嚕咕嚕~澆好水了', doneSay: '澆好水了,要慢慢長大喔', tired: '還不渴,', sky: 'bg-map'
  },
  ranch: {
    save: 'ranch', title: '快樂牧場', skill: '牧場達人', base: 3 * 60 * 1000, stages: 3, ok: k => KIND[k] === 'animal',
    hint: '點空欄放養動物,定時餵食,長大就能收成!', welcome: '歡迎來到快樂牧場!', first: { 雞蛋: 2 }, firstSay: '歡迎來到快樂牧場!送你兩顆雞蛋,孵出小雞養養看吧',
    pick: '養什麼?', verb: '養', act: '餵食', actIcon: '🌾', empty: '還沒有動物類的食材,出門冒險就會得到!',
    start: k => `開始養${ANIMAL_NAME[k] || k}了!先餵牠吃東西吧`, startSay: k => `開始養${ANIMAL_NAME[k] || k}了,先餵牠吃東西吧`, grown: k => `${ANIMAL_NAME[k] || k}長大了,可以收成!`, grownSay: k => `${ANIMAL_NAME[k] || k}長大了,可以收成了`,
    done: '吃得飽飽的~', doneSay: '吃飽了,要慢慢長大喔', tired: '還不餓,', sky: 'bg-map'
  }
};
function growArt(cfgKey, k, stage, px) {
  const sc = [.5, .75, 1][Math.min(stage, 2)];
  if (cfgKey === 'farm') {
    if (stage >= 3) return ico(k);
    return svgIc(stage === 0 ? SEEDS : SPROUT[stage - 1]);
  }
  const inner = ANIM_ART[k] ? ANIM[ANIM_ART[k]] : (ING[k] || '');
  return `<svg class="ic" viewBox="0 0 64 64" style="transform:scale(${stage >= 3 ? 1 : sc});transform-origin:50% 100%">${inner}</svg>`;
}
function growPlace(cfgKey) {
  const C = GROW[cfgKey], e = S.eels[S.active], key = S.active === 'a' ? 'eelA' : 'eelB';
  let first = false;
  if (!S[C.save]) { S[C.save] = { plots: Array(6).fill(null) }; Object.keys(C.first).forEach(k => S.inv[k] = (S.inv[k] || 0) + C.first[k]); save(); first = true; }
  const data = S[C.save], ivl = () => C.base * waitMul(C.skill);
  const sc = screen(C.sky, `<div class="title" style="top:14px;font-size:50px">${zh(C.title)}</div>
    <div class="say" style="left:20px;top:92px;font-size:22px;padding:0 16px;width:830px;box-sizing:border-box">${zh(C.hint)}${skLv(C.skill) ? ' ' + zh(C.skill + '讓等待縮短了 ' + pct(skLv(C.skill)) + '%') : ''}</div>
    <div id="plots"></div>
    <div class="eelw wiggle" style="left:870px;top:260px;width:110px;height:160px;overflow:hidden">${eelSVG(S.active, e.outfit, 110)}</div>`);
  const box = sc.querySelector('#plots'), now = () => Date.now();
  const PX = [70, 320, 570], PY = [185, 415];
  const ranch = cfgKey === 'ranch';
  function view(p, i) {
    const x = PX[i % 3], y = PY[Math.floor(i / 3)];
    let top = ranch ? svgIc(HAY) : '🪴', label = zh(C.verb + '東西'), sub = '', glow = '';
    if (!p) top = ranch ? svgIc(HAY) : svgIc(SEEDS).replace('<svg ', '<svg style="opacity:.55" ');
    if (p) {
      const wait = ivl() - (now() - p.last), thirsty = p.w < C.stages && wait <= 0;
      top = growArt(cfgKey, p.k, p.w >= C.stages ? 3 : p.w, 76); label = zh(ranch ? (ANIMAL_NAME[p.k] || p.k) : p.k);
      if (p.w >= C.stages) { sub = '🎉 ' + zh('點我收成'); glow = 'box-shadow:0 0 0 6px #ffe27a,0 0 24px #ffd54f;'; }
      else { sub = thirsty ? C.actIcon + ' ' + zh('點我' + C.act) : '⏳ ' + mmss(wait); }
      if (thirsty) glow = 'box-shadow:0 0 0 6px #7fd0f0;';
    }
    const ground = ranch ? 'background:#7fc25a;border:6px solid #5a9a3a;' : 'background:#a8743c;border:6px solid #8a5a2a;';
    return `<div class="plot" data-i="${i}" style="position:absolute;left:${x}px;top:${y}px;width:220px;height:210px;cursor:pointer;text-align:center">
      <div style="position:absolute;left:0;top:70px;width:220px;height:130px;border-radius:50%;${ground}box-sizing:border-box;${glow}"></div>
      <div style="position:absolute;left:0;top:14px;width:220px;font-size:86px;line-height:1.2">${top}</div>
      <div style="position:absolute;left:0;top:146px;width:220px;font-size:22px;color:#fff;text-shadow:0 2px 0 #3a3a18">${label}</div>
      <div style="position:absolute;left:0;top:176px;width:220px;font-size:20px;color:#fff;text-shadow:0 2px 0 #3a3a18">${sub}</div></div>`;
  }
  function render() { box.innerHTML = data.plots.map(view).join(''); }
  function picker(i) {
    const items = Object.keys(S.inv).filter(k => S.inv[k] > 0 && C.ok(k));
    const o = overlay(C.pick, items.length ? items.map(k => `<div class="row"><span style="font-size:40px">${ico(k)}</span>${zh(k)} x${S.inv[k]}<button class="btn" data-k="${k}">${zh(C.verb)}</button></div>`).join('') : `<div>${zh(C.empty)}</div>`);
    o.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      const k = b.dataset.k; if (!(S.inv[k] > 0) || data.plots[i]) return;
      S.inv[k]--; data.plots[i] = { k, w: 0, last: now() - ivl(), t: now() }; save(); SND.pop(); o.remove(); render();
      toast(C.start(k)); say(C.startSay(k), key);
    });
  }
  box.onclick = ev => {
    const el = ev.target.closest('.plot'); if (!el) return; const i = +el.dataset.i, p = data.plots[i];
    if (!p) { picker(i); return; }
    if (p.w >= C.stages) {
      const n = 3 + (Math.random() < .25 ? 1 : 0);
      S.inv[p.k] = (S.inv[p.k] || 0) + n; data.plots[i] = null; add(e, 'mood', 3); save(); SND.ok(); render();
      toast(`收成了!得到 ${n} 個${p.k}`, 2200); say(`收成了,得到${n}個${p.k}`, key); return;
    }
    const wait = ivl() - (now() - p.last);
    if (wait > 0) { SND.soft(); toast(C.tired + mmss(wait) + ' 後再來'); return; }
    p.w++; p.last = now(); save(); SND.pop(); tone(900, .1, 'sine', .08); render();
    if (p.w >= C.stages) { SND.ok(); toast(C.grown(p.k), 2000); say(C.grownSay(p.k), key); } else { toast(C.done); say(C.doneSay, key); }
  };
  put(sc, btn('🏠 回家', 840, 12, () => home(), 'go'));
  render();
  const iv = setInterval(render, 1000);
  cleanup = () => clearInterval(iv);
  say(first ? C.firstSay : C.welcome, key);
}
function farm() { growPlace('farm'); }
function ranch() { growPlace('ranch'); }

/* ---------- 工廠:用原料做加工食品 ---------- */
const FAC_MACH = `<svg class="ic" viewBox="0 0 64 64" style="font-size:150px">
  <rect x="6" y="14" width="52" height="38" rx="6" fill="#9aa8b8" stroke="#5b6a7a" stroke-width="2.2"/><rect x="10" y="18" width="30" height="20" rx="3" fill="#d6e4f0" stroke="#5b6a7a" stroke-width="1.6"/>
  <circle cx="48" cy="26" r="4" fill="#e5473f" stroke="#5b6a7a" stroke-width="1.6"/><circle cx="48" cy="38" r="4" fill="#f6c630" stroke="#5b6a7a" stroke-width="1.6"/>
  <rect x="2" y="50" width="60" height="8" rx="4" fill="#5b6a7a"/><rect x="26" y="4" width="12" height="12" fill="#7b8a9a" stroke="#5b6a7a" stroke-width="2"/></svg>`;
function factory() {
  const e = S.eels[S.active], key = S.active === 'a' ? 'eelA' : 'eelB';
  let first = false;
  if (!S.factory) { S.factory = { slots: [null, null, null] }; S.inv['小麥'] = (S.inv['小麥'] || 0) + 2; save(); first = true; }
  const data = S.factory, now = () => Date.now(), durOf = k => FACTORY[k].sec * 1000 * waitMul('工廠達人');
  const sc = screen('bg-map', `<div style="position:absolute;left:0;top:0;width:100%;height:100%;background:linear-gradient(#cfd8e3,#e7ecf2 60%,#b8c2cf);"></div>
    <div class="title" style="top:14px;font-size:50px">${zh('快樂工廠')}</div>
    <div class="say" style="left:20px;top:92px;font-size:22px;padding:0 16px;width:830px;box-sizing:border-box">${zh('原料放進機器,就能做出加工食品!')}${skLv('工廠達人') ? ' ' + zh('工廠達人讓等待縮短了 ' + pct(skLv('工廠達人')) + '%') : ''}</div>
    <div id="plots"></div>
    <div class="eelw wiggle" style="left:870px;top:260px;width:110px;height:160px;overflow:hidden">${eelSVG(S.active, e.outfit, 110)}</div>`);
  const box = sc.querySelector('#plots'), PX = [50, 310, 570];
  function view(p, i) {
    const x = PX[i]; let body = '', sub = '', label = zh('空機器'), glow = '', anim = '';
    if (!p) { sub = '➕ ' + zh('點我開始做'); }
    else {
      const wait = durOf(p.k) - (now() - p.t); label = zh(p.k);
      if (wait <= 0) { sub = '🎉 ' + zh('點我收成'); glow = 'filter:drop-shadow(0 0 12px #ffd54f);'; body = `<div style="position:absolute;left:0;top:70px;width:240px;text-align:center;font-size:96px;animation:cpHop .8s infinite">${ico(p.k)}</div>`; }
      else { sub = '⏳ ' + mmss(wait); anim = 'animation:cpShake .4s infinite;'; body = `<div style="position:absolute;left:0;top:30px;width:240px;text-align:center;font-size:56px;animation:cpGear 1.2s linear infinite">⚙️</div>`; }
    }
    return `<div class="plot" data-i="${i}" style="position:absolute;left:${x}px;top:190px;width:240px;height:380px;cursor:pointer;text-align:center">
      <div style="position:absolute;left:0;top:30px;width:240px;${glow}${anim}">${FAC_MACH.replace('font-size:150px', 'font-size:240px')}</div>${body}
      <div style="position:absolute;left:0;top:262px;width:240px;font-size:26px;color:#33414f">${label}</div>
      <div style="position:absolute;left:0;top:302px;width:240px;font-size:22px;color:#33414f">${sub}</div></div>`;
  }
  function render() { box.innerHTML = '<style>@keyframes cpGear{to{transform:rotate(360deg)}}@keyframes cpShake{0%,100%{transform:translateX(-2px)}50%{transform:translateX(2px)}}@keyframes cpHop{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}</style>' + data.slots.map(view).join(''); }
  function picker(i) {
    const rows = Object.keys(FACTORY).map(k => {
      const F = FACTORY[k], ok = Object.keys(F.need).every(r => (S.inv[r] || 0) >= F.need[r]);
      const need = Object.keys(F.need).map(r => ico(r) + zh(r) + (S.inv[r] || 0) + '/' + F.need[r]).join(' ') || zh('不用原料');
      return `<div class="row"><span style="font-size:40px">${ico(k)}</span><div style="flex:1">${zh(k)} <small>${need}</small><br><small style="color:#8a6a2a">${zh(FACTORY_HOW[k])},${zh('約' + mmss(durOf(k)) + '分鐘,做出 ' + FACTORY_YIELD + ' 個')}</small></div><button class="btn" data-k="${k}" ${ok ? '' : 'disabled style="opacity:.4"'}>${zh('做')}</button></div>`;
    }).join('');
    const o = overlay('做什麼?', rows);
    o.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      const k = b.dataset.k, F = FACTORY[k]; if (data.slots[i] || !Object.keys(F.need).every(r => (S.inv[r] || 0) >= F.need[r])) return;
      Object.keys(F.need).forEach(r => S.inv[r] -= F.need[r]);
      data.slots[i] = { k, t: now() }; save(); SND.pop(); o.remove(); render();
      toast('機器開始做' + k + '了!'); say('機器開始做' + k + '了', key); typeof machineAnim === 'function' && machineAnim(k);
    });
  }
  box.onclick = ev => {
    const el = ev.target.closest('.plot'); if (!el) return; const i = +el.dataset.i, p = data.slots[i];
    if (!p) { picker(i); return; }
    const wait = durOf(p.k) - (now() - p.t);
    if (wait > 0) { SND.soft(); toast('還在做,' + mmss(wait) + ' 後再來'); return; }
    S.inv[p.k] = (S.inv[p.k] || 0) + FACTORY_YIELD; data.slots[i] = null; add(e, 'mood', 3); save(); SND.ok(); render();
    toast(`做好了!得到 ${FACTORY_YIELD} 個${p.k}`, 2200); say(`做好了,得到${FACTORY_YIELD}個${p.k}`, key);
  };
  put(sc, btn('🏠 回家', 840, 12, () => home(), 'go'));
  render();
  const iv = setInterval(render, 1000);
  cleanup = () => clearInterval(iv);
  say(first ? '歡迎來到快樂工廠!送你兩袋小麥,磨成麵粉試試看吧' : '歡迎來到快樂工廠!', key);
}

/* ---------- 小鎮:農場、牧場、工廠合在一起,用頁籤切換 ---------- */
function town(tab = 'farm') {
  ({ farm, ranch, factory })[tab]();
  const sc = stage.firstChild;
  [['farm', '🌱 農場'], ['ranch', '🐄 牧場'], ['factory', '🏭 工廠']].forEach(([k, l], i) => { const b = put(sc, btn(l, 12 + i * 156, 14, () => town(k), k === tab ? 'go' : '', 150)); b.style.fontSize = '20px'; b.style.padding = '2px 6px'; b.style.whiteSpace = 'nowrap'; });
  const t = sc.querySelector('.title'); if (t) { t.style.cssText += ';left:480px;right:auto;width:340px;font-size:38px;white-space:nowrap'; }
}
