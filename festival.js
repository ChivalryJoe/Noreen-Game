'use strict';
/* ===== 台灣放假的節慶:當天顯示節慶的問候、介紹和怎麼過;經歷過的節慶會收進「收藏」 =====
   國曆節日直接用日期;農曆節日(春節、端午、中秋)用瀏覽器內建的農曆(Intl)算出今天是農曆幾月幾日,
   清明節是國曆 4/4 或 4/5。新增節慶:在 FESTIVALS 加一筆即可。 */
const FESTIVALS = [
  {
    id: 'newyear', n: '元旦', e: '🎆', when: '國曆 1 月 1 日', solar: [1, 1],
    greet: '新年快樂!今天是元旦,新的一年開始囉!',
    intro: '元旦是一年的第一天。在台灣,元旦也是中華民國開國紀念日,因為在 1912 年的 1 月 1 日,中華民國成立了。',
    how: '這一天會舉行升旗典禮。很多人前一天晚上會一起倒數,看跨年煙火,然後許下新年的願望。這天全國放假一天。', food: ''
  },
  {
    id: 'cny', n: '春節', e: '🧧', when: '農曆正月初一(前一天是除夕)', lunar: 'cny',
    greet: '新年快樂!恭喜發財,紅包拿來!',
    intro: '春節就是農曆新年,是台灣最盛大的節日。農曆的新年,在國曆的 1 月底到 2 月之間。',
    how: '春節會放好幾天的假。大家穿上新衣服,見面說吉祥話,叫做拜年,小朋友還可以拿到紅包。', food: '年糕、魚、湯圓、長年菜',
    days: {
      除夕: { greet: '除夕快樂!今天要一家人團圓喔!', intro: '除夕是農曆一年的最後一天。今天全家人會回到家,一起吃豐盛的年夜飯,這頓飯叫做團圓飯。', how: '大家會把家裡打掃得乾乾淨淨,貼上紅紅的春聯。晚上圍著桌子吃年夜飯,吃完以後長輩會發壓歲錢紅包給小朋友,還有人會一起守歲,等著新年到來。', food: '魚代表年年有餘,年糕代表年年高升' },
      初一: { greet: '新年快樂!恭喜發財,紅包拿來!', intro: '農曆正月初一是新年的第一天,也就是春節。新的一年開始了,大家都希望平安又順利。', how: '大家穿上新衣服,見面說吉祥話拜年。很多人會去廟裡拜拜,祈求新的一年健康平安。小朋友最期待的,就是拿紅包!', food: '年糕、糖果、水果' },
      初二: { greet: '今天是初二,是回外婆家的日子!', intro: '初二這天,出嫁的女兒會帶著先生和孩子,回到自己的爸爸媽媽家看看,所以叫做回娘家。', how: '回到外公外婆家,會帶著水果和禮物,大家一起吃飯聊天,好熱鬧。', food: '水果、餅乾' },
      初三: { greet: '今天是初三,可以多睡一會兒喔!', intro: '傳說初三是老鼠娶親的日子,大家會早早睡覺,不去吵牠們。也有人說這天不要出門拜年,在家好好休息。', how: '這一天很多人會待在家裡,睡得飽飽的,或是玩玩遊戲、看看電視,輕鬆的過年。', food: '' }
    }
  },
  {
    id: 'peace', n: '和平紀念日', e: '🕊️', when: '國曆 2 月 28 日', solar: [2, 28],
    greet: '今天是和平紀念日,我們要和平相處喔!',
    intro: '很久以前,在 1947 年的 2 月 28 日,發生了一件讓很多人受傷難過的事情。後來大家把這天訂為和平紀念日。',
    how: '這一天我們要記得這段歷史,也要學習互相尊重,不吵架、不欺負別人,讓大家一起過和平快樂的生活。這天全國放假一天。', food: ''
  },
  {
    id: 'children', n: '兒童節', e: '🎈', when: '國曆 4 月 4 日', solar: [4, 4],
    greet: '兒童節快樂!今天是小朋友的節日!',
    intro: '兒童節是 4 月 4 日,是專門給小朋友的節日,希望所有的小朋友都能健康、快樂的長大。',
    how: '這一天學校放假,爸爸媽媽會帶小朋友出去玩,有的小朋友還會收到禮物。別忘了,也要謝謝照顧你的大人喔!', food: '蛋糕、糖果'
  },
  {
    id: 'qingming', n: '清明節', e: '🌿', when: '國曆 4 月 4 日或 5 日', qingming: true,
    greet: '清明節快樂!今天要想念我們的祖先。',
    intro: '清明節大約在 4 月 4 日或 5 日。這一天我們會回家掃墓,想念已經不在身邊的家人和祖先,謝謝他們照顧我們。',
    how: '大家會到墓地,把雜草拔乾淨,擺上水果和點心拜一拜。春天天氣很舒服,有人也會順便踏青。這天全國放假。', food: '潤餅、清明粿'
  },
  {
    id: 'labor', n: '勞動節', e: '👷', when: '國曆 5 月 1 日', solar: [5, 1],
    greet: '勞動節快樂!謝謝每一位辛苦工作的人!',
    intro: '勞動節是 5 月 1 日,是要感謝所有努力工作的人,像是爸爸媽媽、老師、清潔隊叔叔、警察和消防員。',
    how: '這一天很多人可以放假,好好休息。你也可以對辛苦工作的人,說一聲謝謝您!', food: ''
  },
  {
    id: 'dragon', n: '端午節', e: '🐲', when: '農曆 5 月 5 日', lunar: [5, 5],
    greet: '端午節快樂!我們來吃粽子吧!',
    intro: '端午節是農曆五月初五。傳說很久以前有一位愛國的大臣叫屈原,大家為了紀念他,就在這天划龍舟、吃粽子。',
    how: '這一天有划龍舟比賽,大家一起用力划,鼓聲咚咚響。家家戶戶會包粽子,門口掛上艾草和菖蒲,趕走蚊蟲。有些小朋友還會戴香包。聽說正中午的時候,還能把雞蛋立起來呢!', food: '粽子'
  },
  {
    id: 'moon', n: '中秋節', e: '🌕', when: '農曆 8 月 15 日', lunar: [8, 15],
    greet: '中秋節快樂!今晚的月亮又圓又亮喔!',
    intro: '中秋節是農曆八月十五。這天晚上的月亮又圓又亮,代表一家人團團圓圓。傳說月亮上住著嫦娥和一隻玉兔。',
    how: '台灣人會全家一起烤肉、賞月、吃月餅和柚子。吃柚子,是希望大家都能被保佑,平平安安。這天全國放假。', food: '月餅、柚子、烤肉'
  },
  {
    id: 'national', n: '國慶日', e: '🎇', when: '國曆 10 月 10 日', solar: [10, 10],
    greet: '國慶日快樂!中華民國生日快樂!',
    intro: '國慶日是 10 月 10 日。在 1911 年的 10 月 10 日,發生了武昌起義,後來中華民國成立了,所以這天是我們國家的生日。',
    how: '這一天會升旗、唱國歌,晚上常常有漂亮的煙火。很多人也會掛上國旗。這天全國放假一天。', food: ''
  }
];
// 今天是農曆幾月幾日(用瀏覽器內建的農曆;不支援就回傳 null,農曆節慶就不會出現)
const LUNAR_FMT = (() => { try { return new Intl.DateTimeFormat('zh-TW-u-ca-chinese', { month: 'numeric', day: 'numeric' }); } catch (e) { return null; } })();
function lunarOf(d) {
  if (!LUNAR_FMT) return null;
  const p = LUNAR_FMT.formatToParts(d), m = p.find(x => x.type === 'month'), dd = p.find(x => x.type === 'day');
  if (!m || !dd || /閏|bis/.test(m.value)) return null;
  return [parseInt(m.value, 10), parseInt(dd.value, 10)];
}
let lunarOK = (() => { const l = (() => { try { return lunarOf(new Date(2026, 1, 17, 12)); } catch (e) { return null; } })(); return !!l && l[0] === 1 && l[1] === 1; })();
// 今天有哪些節慶:回傳 [{f, day}]
function festivalsToday(d = new Date()) {
  const m = d.getMonth() + 1, day = d.getDate(), out = [];
  const lu = lunarOK ? lunarOf(d) : null;
  const tom = lunarOK ? lunarOf(new Date(d.getFullYear(), d.getMonth(), day + 1, 12)) : null;
  FESTIVALS.forEach(f => {
    if (f.solar && f.solar[0] === m && f.solar[1] === day) out.push({ f });
    else if (f.qingming && m === 4 && day === (d.getFullYear() % 4 < 2 ? 4 : 5)) out.push({ f });
    else if (f.lunar === 'cny') {
      if (tom && tom[0] === 1 && tom[1] === 1) out.push({ f, day: '除夕' });
      else if (lu && lu[0] === 1 && lu[1] >= 1 && lu[1] <= 3) out.push({ f, day: ['初一', '初二', '初三'][lu[1] - 1] });
    } else if (Array.isArray(f.lunar) && lu && lu[0] === f.lunar[0] && lu[1] === f.lunar[1]) out.push({ f });
  });
  return out;
}
const festText = (f, day) => Object.assign({}, f, day && f.days ? f.days[day] : {});
function festRecord(f, day) {
  const r = S.festivals[f.id] = S.festivals[f.id] || { dates: [], days: [] };
  const k = dateKey(); if (!r.dates.includes(k)) r.dates.push(k);
  if (day && !r.days.includes(day)) r.days.push(day);
}
// 節慶徽章:有新圖(img/fest/<id>.webp,寫在 artindex.js 的 FEST_IMG)就用圖,沒有才用表情符號
const fesIcon = (f, px) => (typeof FEST_IMG !== 'undefined' && FEST_IMG.has(f.id))
  ? `<img class="locb" src="img/fest/${f.id}.webp" alt="" draggable="false" style="width:${px}px;height:${px}px" onerror="this.outerHTML='${f.e}'">`
  : `<span style="font-size:${Math.round(px * .72)}px;line-height:${px}px">${f.e}</span>`;
// 節慶卡片:鰻的問候、節慶介紹、怎麼過(今天第一次進遊戲,和從收藏點開都用這個)
function showFestival(f, day, onClose, fromCollection) {
  const T = festText(f, day), key = S.active === 'a' ? 'eelA' : 'eelB';
  const title = f.n + (day ? '·' + day : '');
  const body = `<div class="row" style="background:#ffe0ec">${fesIcon(f, 110)}<div><div style="font-size:34px">${zh(title)}</div><small>${zh(f.when)}</small></div></div>
    ${fromCollection ? '' : `<div class="row" style="background:#fff7d6;display:block;line-height:1.8">🎉 ${zh(S.eels[S.active].name + ':' + T.greet)}</div>`}
    <div class="row" style="display:block;line-height:1.9"><b>${zh('這是什麼節日?')}</b><br>${zh(T.intro)}</div>
    <div class="row" style="display:block;line-height:1.9"><b>${zh('怎麼過?')}</b><br>${zh(T.how)}</div>
    ${T.food ? `<div class="row" style="display:block"><b>${zh('好吃的')}</b>:${zh(T.food)}</div>` : ''}`;
  const o = overlay('節慶', body, () => { stopVoice(); onClose && onClose(); }, fromCollection ? '關閉' : '知道了');
  o.querySelector('.pf').prepend(btn('🔊 聽介紹', 0, 0, () => say(T.intro + T.how, 'guide'), 'ok'));
  if (!fromCollection) { SND.ok(); say(T.greet, key); }
  return o;
}
function showFestivalChain(list, done) {
  if (!list.length) return done && done();
  const [x, ...rest] = list;
  showFestival(x.f, x.day, () => showFestivalChain(rest, done));
}

/* ---------- 收藏:有搜尋框,可以一次搜尋紀念章、朋友、明信片、節慶、食材 ---------- */
const OLD_TAG = () => `<br><small class="oldtag">🏅 ${zh('珍藏版')}</small>`;      // 舊圖的作品:以前就玩的人才有
const COLL_EXTRA = {};   // 其他檔案可以加收藏頁:COLL_EXTRA['頁名'] = (搜尋字, 是否符合) => html
function collection() {
  const ov = overlay('收藏', `<div class="row" style="padding:2px 10px"><span style="font-size:30px">🔍</span><input id="cq" placeholder="${'搜尋朋友、明信片、節慶、食材…'}" style="font-size:24px;flex:1;min-width:0;border:3px solid #c9b48a;border-radius:14px;padding:2px 10px;font-family:inherit"></div><div id="ctabs" style="margin:8px 0 0"></div><div id="cbody"></div>`);
  { const pn = ov.querySelector('.panel'), pb = pn.querySelector('.pb'), cb = document.createElement('div');
    pn.classList.add('wide');   // 收藏內容多,用大一點的面板
    cb.id = 'ccb'; cb.style.cssText = 'position:absolute;top:28px;right:46px;display:flex'; pn.appendChild(cb);   // 國家按鈕放在標題右邊的空位
    pn.insertBefore(ov.querySelector('#cq').closest('.row'), pb); pn.insertBefore(ov.querySelector('#ctabs'), pb);   // 搜尋和分頁固定在上面,捲動時不會跑掉
  }
  const body = ov.querySelector('#cbody'), inp = ov.querySelector('#cq');
  const sec = (title, inner, tip) => `<div style="margin-top:12px"><b>${zh(title)}</b>${tip ? '(' + zh(tip) + ')' : ''}<br>${inner}</div>`;
  const TABS = ['紀念章', '朋友', '明信片', '貼紙', '節慶', '食材', ...Object.keys(COLL_EXTRA), '技能'];
  let tab = TABS[0];
  function draw() {
    const q = inp.value.trim(), has = (s) => !q || String(s).includes(q);
    const cb = ov.querySelector('#ccb'); cb.innerHTML = ctryBar(); bindCtryBar(cb, draw);
    const tb = ov.querySelector('#ctabs'); tb.innerHTML = TABS.map(t => `<button class="ctab" data-t="${t}" style="font-family:inherit;font-size:19px;padding:2px 8px;margin:0 4px 4px 0;border-radius:18px;border:3px solid ${t === tab ? '#ffb02e' : '#c9b48a'};background:${t === tab ? '#ffe9a8' : '#fff8e0'};cursor:pointer">${zh(t)}</button>`).join('');
    tb.querySelectorAll('.ctab').forEach(b => b.onclick = () => { tab = b.dataset.t; draw(); });
    let h = '';
    if (tab === '紀念章') {
      const stamps = LOCS.filter(l => has(l.n) && (CTRY === 'all' || l.country === CTRY));
      if (stamps.length) h += sec('紀念章', '<div class="sgrid">' + stamps.map(l => { const got = S.stamps.includes(l.id); return `<span class="stp" data-id="${l.id}" style="opacity:${got ? 1 : .25}"><span style="display:block;height:76px">${locIcon(l, 72)}</span><small>${zh(l.n)}</small></span>`; }).join('') + '</div>', '點一下看景點介紹');
    } else if (tab === '朋友') {
      const fr = friendGrid(q);
      if (fr) h += sec('朋友', `<div id="fg">${fr}</div>`, '點一下聽自我介紹');
    } else if (tab === '明信片') {
      const later = LOCS.filter(l => S.laterCards?.[l.id] && !hasDrawnAt(l) && has(l.n) && (CTRY === 'all' || l.country === CTRY));
      if (later.length) h += sec('以後再畫', later.map(l => `<button class="ctab" data-later="${l.id}" style="font:inherit;padding:8px;margin:4px">🎨 ${zh(l.n)}</button>`).join(''));
      const cards = Object.keys(S.cards || {}).filter(k => has(S.cards[k].t) && (CTRY === 'all' || !/^(scene|mine)_/.test(k) || ((cardLoc(k) || {}).country || 'tw') === CTRY));
      if (cards.length) h += sec('明信片', cards.map(k => `<div class="pcard" data-k="${k}" style="display:inline-block;margin:6px 10px 6px 0;cursor:pointer;text-align:center"><svg viewBox="0 0 600 400" width="200" height="133" class="frame">${S.cards[k].svg}</svg><div>${zh((k.startsWith('mine_') ? '🎨 ' : '') + S.cards[k].t)}${cardOld(k) ? OLD_TAG() : ''}</div></div>`).join(''), '點一下放大');
      else if (!q && !later.length) h += sec('明信片', zh('旅行拿到的明信片,會收藏在這裡!'));
    } else if (tab === '貼紙') {
      const sks = Object.keys(S.stickers || {}).filter(k => FRIENDS[artId(k)] && has(FRIENDS[artId(k)].n));
      if (sks.length) h += sec('貼紙', sks.map(k => `<span style="display:inline-block;text-align:center;margin-right:10px"><svg viewBox="${stkBB(S.stickers[k]).join(' ')}" width="110" height="105">${stkSvg(S.stickers[k])}</svg><br>${zh(FRIENDS[artId(k)].n)}${stkOld(k) ? OLD_TAG() : ''}</span>`).join(''), '編輯明信片時,按「🏷️ 貼紙」就可以貼上去');
      else if (!q) h += sec('貼紙', zh('認識新朋友、幫他上色,就會變成貼紙收藏在這裡!'));
    } else if (tab === '節慶') {
      const fes = FESTIVALS.filter(f => (CTRY === 'all' || (f.ctry || 'tw') === CTRY) && (has(f.n) || (q && (f.intro + f.how + f.food).includes(q))));
      if (fes.length) h += sec('節慶', fes.map(f => { const r = (S.festivals || {})[f.id]; return `<span class="fes" data-f="${f.id}" style="display:inline-block;width:150px;margin:0 12px 10px 0;text-align:center;cursor:pointer;vertical-align:top;${r ? '' : 'opacity:.4'}"><span style="display:block;height:96px">${r ? fesIcon(f, 96) : '<span style="font-size:52px;line-height:96px">❔</span>'}</span>${zh(f.n)}${r ? '' : '<br><small>' + zh(f.when) + '</small>'}</span>`; }).join(''), '遇到那一天,就會收進來;點一下再看一次');
    } else if (tab === '食材') {
      const inv = Object.keys(S.inv).filter(k => S.inv[k] > 0 && has(k) && inCtry(ingCtrys(k)));
      if (inv.length) h += sec('食材', inv.map(k => `<span style="display:inline-block;margin-right:10px">${ico(k)}${zh(k)}x${S.inv[k]}</span>`).join(''));
      else if (!q) h += sec('食材', zh('空空的'));
    } else if (COLL_EXTRA[tab]) {
      const x = COLL_EXTRA[tab](q, has); if (x) h += sec(tab, x);
    } else {
      h += sec('技能', Object.keys(S.eels).map(k => { const E = S.eels[k], l = SKILLS.filter(x => skLv(x, E)).map(x => zh(x) + zh('第') + skLv(x, E) + zh('級')).join('、'); return zh(E.name) + ':' + (l || zh('尚未學會')) + (skPts(E) ? ' ⭐' + skPts(E) : ''); }).join('<br>'));
      h += sec('錢包', '💰' + money(wallet().twd) + (wallet().jpy ? ' ・ ' + money(wallet().jpy, 'jpy') : ''));
    }
    body.innerHTML = h || `<div style="margin-top:14px">${zh('找不到喔,換個字試試看!')}</div>`;
    body.querySelectorAll('.stp').forEach(el => el.onclick = () => {
      const l = LOCS.find(x => x.id === el.dataset.id); if (!l) return;
      if (!S.stamps.includes(l.id)) { SND.soft(); toast('去過' + l.n + ',就能得到這個紀念章喔!', 2600); return; }
      const fr = (l.friends || []).filter(f => FRIENDS[f]).map(f => face(f, 40) + zh(FRIENDS[f].n)).join('  ');
      overlay(LOC_IMG.has(l.id) ? l.n : l.e + ' ' + l.n, `${LOC_IMG.has(l.id) ? `<div style="float:right;margin:0 0 8px 16px">${locIcon(l, 170)}</div>` : ''}<div style="font-size:26px;line-height:1.8">${zh(l.blurb || '')}</div>${fr ? `<div style="margin-top:12px;font-size:26px">${zh('在這裡認識的朋友')}:${fr}</div>` : ''}`, stopVoice).style.zIndex = 50;
      say(l.blurb || l.n);
    });
    body.querySelectorAll('[data-later]').forEach(b => b.onclick = () => {
      drawAt(LOCS.find(l => l.id === b.dataset.later), () => { home(); collection(); });
    });
    body.querySelectorAll('#fg .fr').forEach(el => el.onclick = () => introduce(el.dataset.f));
    body.querySelectorAll('.fes').forEach(el => el.onclick = () => {
      const f = FESTIVALS.find(x => x.id === el.dataset.f), r = (S.festivals || {})[f.id];
      if (!r) { SND.soft(); toast('等到 ' + f.when + ' ,就會認識這個節慶喔!'); return; }
      showFestival(f, r.days && r.days.length ? r.days[0] : null, null, true);
    });
    body.querySelectorAll('.pcard').forEach(el => el.onclick = () => {
      const c = S.cards[el.dataset.k], v = document.createElement('div'); v.className = 'overlay'; v.style.zIndex = 50;
      v.innerHTML = `<svg viewBox="0 0 600 400" width="900" height="600" class="frame" style="position:absolute;left:62px;top:70px">${c.svg}</svg><div class="say" style="left:62px;top:8px;font-size:30px;padding:0 24px">${zh(c.t)}</div>`;
      v.appendChild(btn('關閉', 800, 690, () => v.remove(), 'go'));
      const key = el.dataset.k;
      if (c.pre) v.appendChild(btn('🎨 自己設計一張', 460, 690, () => { const back = () => { home(); collection(); }; designCard(cardLoc(key), back); }, 'ok'));
      else if (/^(card|scene|mine)_/.test(key)) v.appendChild(btn('✏️ 繼續編輯', 520, 690, () => editCard(key), 'ok'));
      stage.appendChild(v);
    });
  }
  inp.oninput = draw; draw();
  ov.querySelector('.pf').prepend(btn('🔎 ' + GAME_NAMES.quiz, 0, 0, () => { ov.remove(); mgList('quiz'); }, ''));
  const cr = btn('圖片來源', 0, 0, credits, ''); cr.style.fontSize = '20px'; cr.style.marginRight = 'auto'; ov.querySelector('.pf').prepend(cr);
}
