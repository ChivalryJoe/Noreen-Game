'use strict';
/* ===== 出門冒險流程改版(C 階段,計畫書第 39、40 項)=====
   抵達動畫(搭船或火車、明信片翻開、旁白一句)→ 旅遊書頁樣式的景點頁(明信片+4 盞星燈;頁籤:走走看看(tripdir.js)、小遊戲、朋友、料理)
   → 遊戲格子標「推薦」→ 同行朋友預設上次那位、點頭像可換 → 結算動畫(獎品飛進背包、經驗條增加)。
   第 40 項(已過關卡較少出現、優先出下一關、冒險打過的最高關同步算進遊戲廳進度)在 A 階段已經做好(levels.js advSpecs、adv.js advSync)。 */
const ETIQ = ['進屋要先脫鞋,把外面的灰塵與髒污留在門口。', '搭電車要小聲說話,不吵到別人。', '垃圾要帶回家,日本街上的垃圾桶很少,大家習慣自己帶走。', '排隊要排整齊,一個接一個,不插隊。'];
const ISLES = new Set(['xiaoliuqiu', 'guishan', 'ludao', 'lanyu', 'hiroshima', 'yakushima', 'amami', 'sado']);      // 縣市在本島、景點在島上(hiroshima 是宮島)
const isIsland = l => /澎湖|金門|連江|沖繩/.test(l.cn || '') || ISLES.has(l.id);      // 要坐船去的地方:看縣市,不看地名(內灣、鹿港、北港不是海島)
const shortBlurb = l => { const p = (l.blurb || '').split('。').filter(Boolean); return (p.length > 1 ? p[1] : p[0] || l.n) + '。'; };

function arrival(loc, cb) {      // 同一天再來同一個景點:不重播,直接進景點頁
  const A = S.arrive && S.arrive.d === gDay() ? S.arrive : (S.arrive = { d: gDay(), ids: [] });
  if (A.ids.includes(loc.id)) return cb();
  A.ids.push(loc.id); save();
  const jp = isJapanLoc(loc), isl = isIsland(loc), veh = isl ? '⛴️' : jp ? '🚄' : '🚆', line = shortBlurb(loc) + (jp ? '小禮儀:' + ETIQ[LOCS.indexOf(loc) % ETIQ.length] : '');
  const sc = screen('bg-map', `<div style="position:absolute;left:0;top:0;width:100%;height:100%;background:linear-gradient(#9ad4ff,#dff3ff 55%,${isl ? '#4aa0d8' : '#9ad07a'} 55%,${isl ? '#2a78b0' : '#6aa84a'})"></div>
    <style>@keyframes arv{from{transform:translateX(-260px)}to{transform:translateX(330px)}}@keyframes arf{0%{transform:rotateY(180deg)}100%{transform:rotateY(0)}}</style>
    <div id="veh" style="position:absolute;left:0;top:${isl ? 430 : 400}px;font-size:150px;animation:arv 2.2s ease-out forwards">${veh}</div>
    <div style="position:absolute;left:60px;top:${isl ? 500 : 490}px;width:900px;height:8px;background:${isl ? 'rgba(255,255,255,.5)' : '#6b5a3a'};border-radius:4px"></div>
    <div id="pc" style="position:absolute;left:300px;top:120px;width:420px;height:270px;opacity:0;perspective:900px"><div id="pci" style="width:100%;height:100%;background:#fffdf3;border:8px solid #fff;border-radius:14px;box-shadow:0 8px 24px rgba(0,0,0,.3);text-align:center;transform:rotateY(180deg);backface-visibility:hidden;box-sizing:border-box;padding-top:18px"><div style="font-size:110px;line-height:1.1">${cardPic(loc, 170)}</div><div style="font-size:40px;color:#6b4a1a">${zh(loc.n)}</div></div></div>
    <div class="say" id="arl" style="left:112px;top:610px;width:800px;box-sizing:border-box;text-align:center;font-size:28px;opacity:0">${zh(line)}</div>`);
  let done = 0; const go = () => { if (done) return; done = 1; cb(); };
  setTimeout(() => { if (!sc.isConnected) return; SND.ok(); const pc = sc.querySelector('#pc'); pc.style.transition = 'opacity .3s'; pc.style.opacity = 1; sc.querySelector('#pci').style.animation = 'arf .9s forwards'; }, 2000);
  setTimeout(() => { if (!sc.isConnected) return; const a = sc.querySelector('#arl'); a.style.transition = 'opacity .4s'; a.style.opacity = 1; say('歡迎來到' + loc.n + '。' + line, 'guide'); }, 3000);
  const t = setTimeout(() => { if (sc.isConnected) go(); }, 7000);
  put(sc, btn('▶ 下車', 440, 690, () => { clearTimeout(t); go(); }, 'go'));
  tone(300, .2, 'sine', .06);
}
const _rl = runLevel;
runLevel = function (loc) {
  if (S.resume && S.resume.loc === loc.id) return _rl(loc);   // 接著上次玩到一半的,不重播抵達
  arrival(loc, () => dirOpen(loc, () => advMenu(loc)));      // 真正用的是 pests.js 那一層(先演害蟲)
};

/* ---------- 景點頁:旅遊書頁樣式 ---------- */
const compName = () => S.comp && S.friends.includes(S.comp) && FRIENDS[S.comp] ? FRIENDS[S.comp].n : '';
function advGo(loc, g) {
  SND.pop(); say(GNAME(g), 'guide');
  if (!S.compSet) return pickCompanion(g, () => runGame(loc, g));      // 還沒用頭像設定過同行夥伴:照舊讓他選
  const f = S.comp && S.friends.includes(S.comp) ? S.comp : '';
  if (f) say(FRIENDS[f].n + (helps(f, g) ? '跟你一起去!' : '陪你去,不過這一關牠的技能幫不上忙,加油!'));
  runGame(loc, g);
}
function pickAnyComp(redraw) {
  const fs = [...new Set(S.friends)].filter(f => FRIENDS[f] && FRIENDS[f].skill);
  const o = overlay('帶誰一起去冒險?', fs.length ? `<div class="row" style="background:#fff7d6;font-size:22px">${zh('選一位同行,下次出門還是帶牠。技能能幫上忙的小遊戲,牠會發動技能喔!')}</div>` + fs.map(f => `<div class="row" data-f="${f}" style="cursor:pointer;gap:12px${S.comp === f ? ';background:#ffe9a0' : ''}">${face(f, 48)}<div style="flex:1"><b>${zh(FRIENDS[f].n)}</b> <small>${zh(FRIENDS[f].skill)}</small></div></div>`).join('') : `<div class="row">${zh('還沒有認識會技能的朋友。多玩小遊戲認識新朋友吧!')}</div>`, null, '關閉');
  const none = btn('🚶 不帶夥伴', 0, 0, () => { S.comp = ''; S.compSet = 1; save(); o.remove(); redraw(); }, ''); o.querySelector('.pf').prepend(none);
  o.querySelectorAll('[data-f]').forEach(r => r.onclick = () => { S.comp = r.dataset.f; S.compSet = 1; save(); SND.ok(); o.remove(); redraw(); say(FRIENDS[S.comp].n + '跟你一起去!'); });
}
function advRecommend(loc) {   // 推薦:沒玩過的優先;全玩過就推薦星星還沒拿滿的
  const pl = (S.played || {})[loc.id] || [], un = ADV_GAMES.filter(([k]) => !pl.includes(k)).map(x => x[0]);
  if (un.length) return un.slice(0, 4);
  return ADV_GAMES.filter(([k]) => { const b = bestOf(loc, k); return !b || (b.s || 0) < 3; }).map(x => x[0]).slice(0, 3);
}
function lackHere(loc) {   // 這個景點拿得到、而你手上缺、又是想做的料理要用的食材
  const need = {}; Object.keys(RECIPES).forEach(r => Object.keys(RECIPES[r].need).forEach(k => { need[k] = Math.max(need[k] || 0, RECIPES[r].need[k]); }));
  return (loc.loot || []).filter(k => (S.inv[k] || 0) < (need[k] || 0));
}
function advBook(loc, tab) {
  const La = lamps(loc), lit = La.filter(Boolean).length, gold = lit === 4;
  const sc = screen('bg-game', `<div class="title" style="top:12px;left:20px;right:20px;white-space:nowrap;font-size:36px">${zh(loc.e + ' ' + loc.n)}</div>
    <div style="position:absolute;left:24px;top:76px;width:440px;height:600px;background:#fff8e6;border:6px solid ${gold ? '#ffc83a' : '#c8a24a'};border-radius:22px 6px 6px 22px;box-shadow:${gold ? '0 0 18px #ffd34e' : '0 4px 12px rgba(0,0,0,.2)'};box-sizing:border-box;padding:14px 18px">
      <div style="height:150px;border-radius:12px;background:linear-gradient(135deg,#a8dcff,#ffe9b8);border:6px solid #fff;box-shadow:0 3px 8px rgba(0,0,0,.25);text-align:center;transform:rotate(-1.5deg);overflow:hidden"><div style="font-size:84px;line-height:1.7">${cardPic(loc, 138)}</div></div>
      <div style="font-size:17px;margin-top:8px;line-height:1.45;max-height:100px;overflow:hidden">${zh(shortBlurb(loc))}</div>
      <div style="margin-top:8px;display:flex;justify-content:space-around;text-align:center">${LAMPS.map((t, i) => `<div style="width:92px"><div style="font-size:36px;${La[i] ? 'filter:drop-shadow(0 0 8px #ffd34e)' : 'filter:grayscale(1);opacity:.4'}">💡</div><div style="font-size:15px;line-height:1.2">${zh(t)}</div></div>`).join('')}</div>
      <div style="font-size:18px;margin-top:6px;text-align:center;color:#8a6a2a">${zh(gold ? '四盞燈全亮了!' : '亮起 ' + lit + ' / 4 盞燈')}</div>
      <div id="cmp" style="position:absolute;left:14px;right:14px;bottom:12px;display:flex;align-items:center;gap:10px;background:#fff;border:3px solid #e8d49a;border-radius:16px;padding:6px 12px;cursor:pointer"></div></div>
    <div style="position:absolute;left:480px;top:76px;width:520px;height:600px;background:#fffdf3;border:6px solid #c8a24a;border-radius:6px 22px 22px 6px;box-sizing:border-box;padding:12px 14px">
      <div id="tabs" style="margin-bottom:8px"></div><div id="tc" class="scroll" style="height:500px;overflow-y:auto;overflow-x:hidden"></div></div>`);
  fitTitle(sc.querySelector('.title'));
  const cmp = sc.querySelector('#cmp'), tabsEl = sc.querySelector('#tabs'), tc = sc.querySelector('#tc');
  const drawCmp = () => { const n = compName(); cmp.innerHTML = (n ? face(S.comp, 44) : '<span style="font-size:36px">🚶</span>') + `<div style="flex:1;font-size:20px">${zh(n ? '同行:' + n : '沒有同行夥伴')}<br><small style="color:#8a6a2a">${zh('點我換')}</small></div>`; };
  cmp.onclick = () => { SND.pop(); pickAnyComp(drawCmp); }; drawCmp();
  const TABS = [['now', '🧳 走走看看'], ['play', '🎮 小遊戲'], ['friends', '🧑‍🤝‍🧑 朋友'], ['food', '🍱 料理']];
  function draw() {
    tabsEl.innerHTML = TABS.map(([k, l]) => `<button class="btn" data-t="${k}" style="position:static;margin-right:6px;font-size:19px;padding:2px 7px;${k === tab ? 'background:#ffd54f' : ''}">${zh(l)}</button>`).join('');
    tabsEl.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; SND.pop(); draw(); });
    if (tab === 'now') dirTab(loc, tc, sc);      // tripdir.js
    else if (tab === 'play') {
      const rec = advRecommend(loc), pl = (S.played || {})[loc.id] || [], lack = lackHere(loc);
      const ord = ADV_GAMES.slice().sort((a, b) => rec.includes(b[0]) - rec.includes(a[0]));
      tc.innerHTML = (lack.length ? `<div class="row" style="background:#e6f7e0;font-size:20px;display:block">🥕 ${zh('這裡拿得到你缺的食材:' + lack.slice(0, 5).join('、'))}</div>` : '') + `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">` + ord.map(([k, em, n]) => {
        const b = bestOf(loc, k), r = rec.includes(k);
        return `<div class="card" data-g="${k}" style="position:relative;left:auto;top:auto;width:auto;height:96px;display:flex;align-items:center;gap:8px;padding:0 8px;box-sizing:border-box;text-align:left;cursor:pointer${r ? ';border-color:#ff8a3d' : ''}">${r ? `<span style="position:absolute;left:-6px;top:-10px;background:#ff8a3d;color:#fff;font-size:16px;border-radius:10px;padding:0 8px">${zh('推薦')}</span>` : ''}<div style="font-size:38px">${em}</div><div style="flex:1;min-width:0;font-size:19px;font-weight:700;line-height:1.15">${zh(n)}</div><div style="position:absolute;right:6px;top:4px">${b ? gbadge(b) : pl.includes(k) ? '✓' : ''}</div></div>`;
      }).join('') + '</div>';
      tc.querySelectorAll('[data-g]').forEach(c => c.onclick = () => advGo(loc, c.dataset.g));
    } else if (tab === 'friends') {
      tc.innerHTML = (loc.friends || []).length ? loc.friends.filter(f => FRIENDS[f]).map(f => { const k = S.friends.includes(f); return `<div class="row" data-f="${f}" style="gap:12px;cursor:pointer">${k ? face(f, 52) : '<span style="font-size:44px;width:52px;text-align:center">❓</span>'}<div style="flex:1">${zh(k ? FRIENDS[f].n : '還沒認識')}<br><small style="color:#8a6a2a">${zh(k ? (FRIENDS[f].rar || '') : '在這裡走走看看,有機會遇到')}</small></div></div>`; }).join('') : `<div class="row">${zh('這裡沒有特別的朋友')}</div>`;
      tc.querySelectorAll('[data-f]').forEach(r => r.onclick = () => { if (S.friends.includes(r.dataset.f)) introduce(r.dataset.f); else { SND.soft(); say('在這裡走走看看,有機會遇到新朋友', 'guide'); } });
    } else {
      tc.innerHTML = (loc.recipes || []).filter(r => RECIPES[r]).map(r => {
        const R = RECIPES[r], has = S.recipes.includes(r), made = madeDish(r);
        return `<div class="row" style="display:block"><span style="font-size:40px">${ico(R.n)}</span> ${zh(R.n)} ${made ? '✅' : ''} <small style="color:#8a6a2a">${zh(has ? '食譜拿到了' : '過關可能拿到食譜')}</small><br><small>${Object.keys(R.need).map(k => { const lack = (S.inv[k] || 0) < R.need[k], here = (loc.loot || []).includes(k); return `<span style="${lack ? 'color:#c0392b' : 'color:#2e7d32'}">${ico(k)}${zh(k)} ${S.inv[k] || 0}/${R.need[k]}${lack && here ? ' ' + zh('(這裡有)') : ''}</span>`; }).join(' ')}</small></div>`;
      }).join('') || `<div class="row">${zh('這裡還沒有在地料理')}</div>`;
    }
  }
  draw();
  const bar = document.createElement('div'); bar.className = 'advbar'; sc.appendChild(bar);      // 下面一排按鈕:用版面自動排,開注音變寬也不會疊在一起
  bar.appendChild(btn('🧭 回地圖', 0, 0, () => map(), 'go')); pestLogBtn(bar, loc); panoBtn(bar, loc);
  say(tab === 'now' ? dirSay() : '想玩哪一個小遊戲?', 'guide');
}
advMenu = function (loc) { advBook(loc, 'now'); };

/* ---------- 過關以後回景點頁(以前會送回主畫面) ----------
   只有「從景點頁進去的那一關」才算:runGame 記下景點,遊戲廳、玩耍、小鎮訂單不走 runGame(ADV.mg 是 true),照原本的路回去。
   meet() 裡有好幾個地方最後呼叫 home(),所以在 meet 開始時記下要回哪裡,下一次 home() 改成打開景點頁;中途去地圖或進別的遊戲就作廢。 */
let advAt = '', advRet = '';
const _rg = runGame, _mt = meet, _hmA = home, _mpA = map, _pgA = playGame;
runGame = function (loc, g) { advAt = loc.id; _rg(loc, g); };
playGame = function (loc, g, done, opt) { advRet = ''; if (ADV.mg) advAt = ''; _pgA(loc, g, done, opt); };
map = function () { advAt = advRet = ''; _mpA(); };
meet = function (loc) { advRet = !ADV.mg && advAt === loc.id ? loc.id : ''; _mt(loc); };
home = function (fresh, swap) {
  const l = advRet && !ADV.mg && LOCS.find(x => x.id === advRet); advRet = '';
  if (l) return advMenu(l);
  advAt = ''; return _hmA(fresh, swap);
};

/* ---------- 結算:獎品飛進背包、經驗條增加 ---------- */
const _rw = reward;
reward = function (loc, first, ex) {
  PEST_NEW = '';      // 害蟲的收尾旁白只說一次(pests.js)
  const x0 = xpToday().n; _rw(loc, first, ex);
  const o = [...stage.querySelectorAll('.overlay')].pop(); if (!o) return;
  const pb = o.querySelector('.pb'), x1 = xpToday().n, f0 = x0 / XP_CAP, f1 = Math.min(1, x1 / XP_CAP);
  pb.insertAdjacentHTML('afterbegin', `<div class="row" style="gap:10px"><span style="font-size:30px">✨</span><div style="flex:1;background:#eee;border-radius:10px;height:18px;overflow:hidden"><div id="xfx" style="width:${f0 * 100}%;height:18px;background:linear-gradient(90deg,#ffd54f,#ff9f1c);transition:width 1.2s ease-out"></div></div><small>${zh('今天經驗 ' + x1 + '/' + XP_CAP)}</small></div>`);
  setTimeout(() => { const b = o.querySelector('#xfx'); if (b) b.style.width = f1 * 100 + '%'; }, 400);
  // 獎品(🥕 食材)從列表飛到右下角的背包
  const bag = document.createElement('div'); bag.textContent = '🎒'; bag.style.cssText = 'position:absolute;right:26px;bottom:20px;font-size:64px;z-index:70;transition:transform .2s'; stage.appendChild(bag); setTimeout(() => bag.remove(), 4200);
  const sr = stage.getBoundingClientRect(), k = sr.width / 1024;
  [...pb.querySelectorAll('.row')].filter(r => r.textContent.includes('🥕') || r.textContent.includes('🌟')).slice(0, 8).forEach((r, i) => {
    const em = document.createElement('div'), rr = r.getBoundingClientRect(); em.textContent = r.textContent.includes('🌟') ? '🌟' : '🥕';
    em.style.cssText = `position:absolute;left:${(rr.left - sr.left) / k + 30}px;top:${(rr.top - sr.top) / k}px;font-size:44px;z-index:71;transition:left .9s ease-in,top .9s ease-in,transform .9s,opacity .9s`; stage.appendChild(em);
    setTimeout(() => { em.style.left = '930px'; em.style.top = '690px'; em.style.transform = 'scale(.5)'; em.style.opacity = '.3'; }, 700 + i * 220);
    setTimeout(() => { em.remove(); bag.style.transform = 'scale(1.25)'; setTimeout(() => bag.style.transform = '', 160); tone(600 + i * 60, .08, 'sine', .06); }, 1650 + i * 220);
  });
};
