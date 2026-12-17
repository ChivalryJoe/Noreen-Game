'use strict';
/* B-3 臥室睡眠:夜間睡眠(睡前 6 習慣、專屬睡衣、夢見今天、真的睡到早上)、午睡。計畫書第 21 項。
   畫面在 life2.js 的 sleepRoom;這裡放時間規則、睡衣、睡著時各處的反應。 */
const SLP = { open: 2.5, wake: 6, grace: 1, rate: 12, full: 8 };   // 就寢前幾小時開放、起床鐘點、沒哄睡時的寬限(小時)、睡著每小時回復、睡飽飽門檻(小時)
const PJ = { a: ['橘白條紋睡衣', '睡帽'], b: ['黑點睡衣', '眼罩'] };
// 專屬睡衣(不放進 OUTFIT_NAMES,所以不會出現在衣帽間的收集裡)
{
  const K = 'stroke="#4a3826" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  const rr = (x, y, w, h, r, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${K}/>`;
  OUTFIT['橘白條紋睡衣'] = ['身體', rr(56, 178, 88, 118, 16, '#fff') + [192, 214, 236, 258, 280].map(y => `<rect x="58" y="${y}" width="84" height="11" fill="#ffa23a"/>`).join('') + rr(56, 178, 88, 118, 16, 'none') + rr(86, 172, 28, 14, 7, '#ffa23a')];
  OUTFIT['睡帽'] = ['頭', `<path d="M56 84 Q62 30 108 30 Q140 32 156 66 L148 88Z" fill="#ffa23a" ${K}/>` + rr(54, 76, 100, 14, 7, '#fff') + `<circle cx="158" cy="64" r="10" fill="#fff" ${K}/>`];
  OUTFIT['黑點睡衣'] = ['身體', rr(56, 178, 88, 118, 16, '#fffdf6') + [[76, 198], [110, 206], [90, 232], [124, 240], [72, 266], [108, 276], [128, 202]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#2a2420"/>`).join('') + rr(86, 172, 28, 14, 7, '#2a2420')];
  OUTFIT['眼罩'] = ['臉', `<ellipse cx="123" cy="106" rx="27" ry="18" fill="#3a3f6b" ${K}/><path d="M110 108 Q123 118 136 108" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M98 102 L58 96" fill="none" stroke="#3a3f6b" stroke-width="5" stroke-linecap="round"/>`];
}
// 會念出來的固定句子(旁白);tools/gen_b_voice.js 會把它們輸出成語音清單
const SLP_TXT = {
  wrong: { warm: '天氣冷冷的,不用開冷氣和電扇喔,蓋好棉被就暖暖的。', cool: '天氣好熱,不用開暖氣喔,開電風扇就涼快了。', none: '現在不冷也不熱,不用開喔,省電又健康。',
    dry: '現在是梅雨季,空氣濕濕黏黏的,開冷氣的「除濕」最舒服喔。', warmDry: '天氣冷冷的,不用開除濕喔,開暖氣、蓋好棉被就暖暖的。', coolDry: '天氣好熱,開電風扇或冷氣會比較涼快喔。' },   // 開錯的時候:先找「室溫+Dry」(開的是除濕),沒有就用室溫那句
  hint: { cool: '現在天氣很熱,開電風扇或冷氣吧', warm: '現在天氣很冷,開暖氣、蓋好棉被吧', none: '現在不冷也不熱,什麼都不用開', dry: '現在是梅雨季,開冷氣的除濕吧' },
  morn: ['早安!睡飽飽,今天特別有精神!', '早安!新的一天開始了!'], nap: '先蓋上棉被再午睡喔', pj: '我要先換上睡衣,才能睡覺喔!'
};
const MORN = {
  couch: ['哎唷,我在沙發上睡著了,脖子好痠喔……', '睡覺前要回到床上睡,才不會脖子痠喔。'],
  block: ['揉揉眼睛,繼續睡……', '鰻睡著了,你也要早點睡覺喔!']
};

/* ---------- 時間 ---------- */
const slp = () => { const Z = S.sleep = S.sleep || {}; if (Z.bed == null) Z.bed = 21; if (Z.night == null) Z.night = gDay(lastBed(gNow())); return Z; };
const hourAt = (t, h) => { const d = new Date(t); d.setHours(h, 0, 0, 0); return d.getTime(); };
const lastBed = t => { const b = hourAt(t, (S.sleep && S.sleep.bed) || 21); return b <= t ? b : b - DAY_MS; };   // 最近一次(已過)的就寢時間
const nightKey = t => gDay(new Date(t).getHours() < SLP.wake ? t - DAY_MS : t);                                  // 6 點前算前一天晚上
const nextWake = t => { const w = hourAt(t, SLP.wake); return w > t ? w : w + DAY_MS; };
// 現在能不能哄睡:就寢前 2.5 小時到早上 6 點
const inNight = (t = gNow()) => new Date(t).getHours() < SLP.wake || t >= hourAt(t, slp().bed) - SLP.open * 36e5;
// 室溫:看季節和時間。cool 要涼(電扇或冷氣)、warm 要暖(暖氣)、dry 要除濕、none 什麼都不用開
function roomNeed(t = gNow()) {
  const d = new Date(t), m = d.getMonth() + 1, h = d.getHours(), day = d.getDate();
  if ((m === 5 && day >= 15) || (m === 6 && day <= 15)) return 'dry';   // 梅雨季:氣象署說約 5 月中下旬到 6 月中下旬,5 月中到 6 月中最容易下大雨
  if (m >= 6 && m <= 9) return 'cool';
  if (m === 12 || m <= 2) return 'warm';
  return [4, 5, 10].includes(m) && h >= 11 && h < 16 ? 'cool' : 'none';   // 春秋的午後有點熱
}
const sleepBuff = () => (S.buff && S.buff.sleep && S.buff.day === gDay() ? 1 : 0);   // 睡飽飽的加成;闖關篇(adv.js)還沒接,先留給 C 階段

/* ---------- 睡衣 ---------- */
const hasPj = k => outfitList(S.eels[k].outfit).some(n => /睡衣$/.test(n));   // 專屬睡衣或在衣帽間自己穿上的睡衣(星空、雲朵…)都算
// 幫一隻(或兩隻)換睡衣;原本的衣服各自記在 Z.saved[k],醒來再換回去
function wearPj(ks = ['a', 'b']) {
  const Z = slp(); Z.saved = Z.saved || {};
  [].concat(ks).forEach(k => { if (!Z.saved[k]) Z.saved[k] = outfitList(S.eels[k].outfit).slice(); const own = Z.saved[k].find(n => /睡衣$/.test(n) && n !== PJ[k][0]); S.eels[k].outfit = own ? [own, PJ[k][1]] : PJ[k].slice(); });   // 穿著自己挑的睡衣(星空、雲朵)就穿牠
}
function restorePj() { const Z = slp(); if (!Z.saved) return; ['a', 'b'].forEach(k => { if (Z.saved[k]) S.eels[k].outfit = Z.saved[k]; }); Z.saved = null; }

/* ---------- 睡著、醒來 ---------- */
function startSleep(t0, couch, stars) {
  const Z = slp(); Object.assign(Z, { on: true, couch, t0, last: t0, wake: nextWake(t0), stars, night: nightKey(t0), morn: null });
  if (!couch) wearPj();
  save();
}
// 把睡著這段時間的效果算進去:精神、體力每小時 +12;飽足、水分照常下降(最低到 30,和離開時一樣)
function sleepSettle() {
  const Z = slp(), now = gNow();
  if (!Z.on) {
    const lb = lastBed(now), t0 = lb + SLP.grace * 36e5;
    if (gDay(lb) !== Z.night && now >= t0) startSleep(t0, true, 0);   // 整晚沒哄睡:時間到了在沙發睡著
    else { if (Z.saved && !inNight(now)) { restorePj(); save(); } return; }
  }
  const to = Math.min(now, Z.wake), hs = Math.max(0, (to - Z.last) / 36e5);
  if (hs > 0) ['a', 'b'].forEach(k => { const e = S.eels[k]; add(e, 'sleep', SLP.rate * hs); add(e, 'energy', SLP.rate * hs); ['hunger', 'thirst'].forEach(s => { e[s] = Math.max(Math.min(e[s], 30), e[s] - hs * 6); }); });
  Z.last = to;
  if (now >= Z.wake) wakeUp(); else save();
}
function wakeUp(early) {
  const Z = slp(), end = early ? gNow() : Z.wake, perfect = !Z.couch && !early && Z.stars >= 6 && (end - Z.t0) / 36e5 >= SLP.full;
  Z.on = false; Z.last = end; if (!Z.couch) restorePj();
  if (perfect) { ['a', 'b'].forEach(k => add(S.eels[k], 'mood', 12)); S.buff = { day: gDay(end), sleep: 1 }; }
  Z.morn = { couch: Z.couch, perfect, early: !!early }; save();
}
// 鰻睡著時,需要鰻的事只看到牠揉眼睛繼續睡;不鎖遊戲
function sleepBlock() {
  if (!(S.sleep && S.sleep.on)) return false;
  const n = S.eels[S.active].name; toast('😪 ' + n + MORN.block[0], 2400); SND.soft(); setTimeout(() => say(MORN.block[1], 'guide'), 400);
  return true;
}
[['feedDrag'], ['bathRoom'], ['outfitMenu'], ['hallRoom']].forEach(([n]) => { const f = window[n]; window[n] = function (...a) { return sleepBlock() ? undefined : f.apply(this, a); }; });
{ const f = sleepRoom; sleepRoom = function () { if (S.sleep && S.sleep.on) { if (confirm(S.eels[S.active].name + '睡得正香,要叫醒牠們嗎?')) { sleepSettle(); if (S.sleep.on) wakeUp(true); home(); } return; } return f(); }; }
{
  const f = home;
  home = function (fresh) {
    sleepSettle(); if (fresh) S.t = Math.max(S.t || 0, S.sleep.last || 0);   // 睡著那段已經另外算過,離開時間不要再扣一次
    f(fresh); sleepHomeFx();
  };
}
function sleepHomeFx() {
  const Z = S.sleep, me = document.getElementById('me'); if (!Z || !me) return;
  if (Z.on) {
    me.style.filter = 'brightness(.85)';
    me.parentNode.insertAdjacentHTML('beforeend', '<style>@keyframes zzf{0%{transform:translateY(0);opacity:0}30%{opacity:1}100%{transform:translateY(-60px) scale(1.3);opacity:0}}</style><div style="position:absolute;left:600px;top:150px;font-size:56px;z-index:4;pointer-events:none;animation:zzf 2.4s infinite" id="hzz">💤</div>');
    if (!Z.couch) { eelMood(me, 'sleeping', 0, () => { const z = document.getElementById('hzz'); if (z) z.remove(); }); eelMood(document.getElementById('ot'), 'sleeping'); }   // 穿睡衣睡著:換成睡著的圖(圖裡有 Z 字);在沙發上睡著沒穿睡衣,維持原圖和 💤
  }
  if (Z.morn) {
    const m = Z.morn; Z.morn = null; save();
    const t = m.couch ? MORN.couch : m.perfect ? [SLP_TXT.morn[0], BED_GUIDE[9]] : [SLP_TXT.morn[1], BED_GUIDE[8]];
    setTimeout(() => { toast('☀️ ' + t[0], 2600); say(t[0], 'guide'); setTimeout(() => say(t[1], 'guide'), 2800); }, 1200);
  }
}

/* ---------- 夢見今天:說晚安後,把今天做過的事回顧一遍 ---------- */
function dreamRecap(done) {
  const T = { adv: '出門冒險,看到好多新地方', star: '玩了好玩的小遊戲', dish: '做了好吃的料理', friend: '交到新朋友', care: '被好好照顧', page: '翻開一頁書' };
  const by = xpToday().by || {}, got = Object.keys(by).filter(k => T[k]).map(k => T[k]), lines = got.length ? got : ['藍藍的海和閃亮亮的沙灘'];
  const o = document.createElement('div'); o.className = 'overlay'; o.style.zIndex = 40; o.style.background = 'rgba(20,24,70,.95)';
  o.innerHTML = `<div class="title" style="top:30px;font-size:46px;color:#ffe8a0">🌙 ${zh('夢見今天')}</div>` + lines.map((l, i) => `<div class="say" style="left:162px;top:${160 + i * 80}px;width:700px;box-sizing:border-box;font-size:32px;text-align:center;opacity:0;transition:opacity 1s ${i * .9}s">⭐ ${zh(l)}</div>`).join('');
  stage.appendChild(o); requestAnimationFrame(() => requestAnimationFrame(() => o.querySelectorAll('.say').forEach(x => { x.style.opacity = 1; })));
  say('今天夢見了' + lines.join('、') + '。晚安!', 'guide');
  put(o, btn('晚安 🌙', 400, 650, () => { stopVoice(); o.remove(); done(); }, 'go'));
}
