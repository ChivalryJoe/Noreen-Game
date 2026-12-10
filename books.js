'use strict';
/* B-3 書櫃補完:旅遊書 4 盞星燈(去過、朋友全認識、明信片全上色、做過在地料理)+全亮金框與紀念品、時光隧道、今日一頁。計畫書第 24 項。
   還沒做:每景點一句「歷史小故事」旁白、動植物圖鑑等其他 5 本書的共通功能(翻面小檔案、棲地篩選、翻書動畫…)。 */
const LAMPS = ['去過', '朋友全認識', '明信片全上色', '做過在地料理'];
const madeDish = r => { const R = RECIPES[r]; return !!(R && ((S.made || {})[R.n] || (S.xpOnce || {})['dish:' + r] || (S.dishes[R.n] || 0) > 0)); };
const lamps = l => [S.stamps.includes(l.id), (l.friends || []).length > 0 && l.friends.every(f => S.friends.includes(f)), !!(S.cards || {})['scene_' + l.id], (l.recipes || []).some(madeDish)];
const lampsLit = l => lamps(l).filter(Boolean).length;

/* ---------- 時光隧道:依時代排的景點。集到該時代的景點(去過)就亮起,第一次亮起得時代徽章 ---------- */
const ERAS = [
  { id: 'early', ic: '🦴', n: '更早以前', yr: '好久好久以前', t: '很久很久以前,島上就住著原住民,他們和山、海、森林一起生活。', ids: ['sandimen', 'lanyu', 'wulai', 'maolin'] },
  { id: 'dutch', ic: '🚢', n: '荷蘭時期', yr: '約四百年前', t: '荷蘭人坐大船來到台灣,在海邊蓋起堅固的城堡。', ids: ['fort', 'anping', 'chikan'] },
  { id: 'qing', ic: '🏮', n: '清朝', yr: '約兩百到三百年前', t: '很多人坐船來台灣開墾,蓋起廟宇和熱鬧的老街。', ids: ['oldst', 'dadaocheng', 'longshan', 'lukang', 'beigang', 'beipu', 'daxi', 'mazu', 'sanxia', 'bali'] },
  { id: 'nihon', ic: '🚂', n: '日治時期', yr: '約八十到一百三十年前', t: '台灣修了鐵路、開了礦山,也蓋了很多新的房子。', ids: ['beitou', 'alishan', 'fenqihu', 'houtong', 'jiufen', 'pingxi'] },
  { id: 'modern', ic: '🏙️', n: '現代台灣', yr: '現在', t: '現在的台灣有高高的大樓、博物館和熱鬧的夜市。', ids: ['taipei101', 'chiang', 'npm', 'rainbow', 'pier2', 'zoo', 'maokong', 'shilin'] },
  { id: 'jp_old', ic: '⛩️', n: '日本古代', yr: '一千多年前', t: '日本很早就蓋了神社和大寺院,守護著大家。', ids: ['nara', 'izumo', 'kumano', 'fushimi', 'hiroshima', 'arashiyama'] },
  { id: 'jp_war', ic: '🏯', n: '鎌倉與戰國', yr: '約四百到八百年前', t: '武士很有力量,蓋起了雄偉的大佛和大城堡。', ids: ['kamakura', 'nagoya', 'osaka', 'kumamoto'] },
  { id: 'edo', ic: '🎎', n: '江戶時代', yr: '約四百到一百五十年前', t: '江戶時代有熱鬧的城下町、漂亮的庭園和華麗的神社。', ids: ['nikko', 'asakusa', 'kanazawa', 'okayama', 'hakone'] },
  { id: 'meiji', ic: '🚃', n: '明治以後', yr: '約一百五十年前開始', t: '日本開了新的港口,有了火車和西式的房子。', ids: ['hakodate', 'otaru', 'kobe', 'tsukiji', 'sapporo'] }
];
const eraLocs = E => E.ids.map(id => LOCS.find(l => l.id === id)).filter(Boolean);
const eraLit = E => eraLocs(E).some(l => S.stamps.includes(l.id));
function timeTunnel() {
  S.eraBadge = S.eraBadge || {};
  const fresh = ERAS.filter(E => eraLit(E) && !S.eraBadge[E.id]); fresh.forEach(E => { S.eraBadge[E.id] = 1; }); if (fresh.length) { save(); SND.ok(); }
  const body = ERAS.map(E => {
    const lit = eraLit(E), ls = eraLocs(E);
    return `<div class="row" data-e="${E.id}" style="display:block;cursor:pointer;opacity:${lit ? 1 : .5};${lit ? 'border:4px solid #ffc83a;background:#fff3c4' : ''}"><div style="font-size:30px">${lit ? E.ic : '❔'} ${zh(E.n)} <small>${zh(E.yr)}</small> ${lit ? '🏅' : ''}</div>
      <div style="font-size:22px;line-height:1.7">${zh(lit ? E.t : '去這個時代的景點玩一玩,就會亮起來喔!')}</div>
      <div style="font-size:20px">${ls.map(l => `<span style="display:inline-block;margin:2px 10px 2px 0;opacity:${S.stamps.includes(l.id) ? 1 : .4}">${S.stamps.includes(l.id) ? l.e : '❔'}${zh(l.n)}</span>`).join('')}</div></div>`;
  }).join('');
  const o = overlay('時光隧道', `<div class="row" style="font-size:20px">${zh('🏅 = 時代徽章。去過那個時代的景點,就會亮起來')}</div>${body}`, stopVoice);
  o.querySelectorAll('[data-e]').forEach(r => r.onclick = () => { const E = ERAS.find(x => x.id === r.dataset.e); if (eraLit(E)) { SND.pop(); say(E.n + '。' + E.t, 'guide'); } else { SND.soft(); toast('去' + eraLocs(E).slice(0, 2).map(l => l.n).join('或') + '玩一玩吧!', 2200); } });
  if (fresh.length) setTimeout(() => toast('🏅 得到時代徽章:' + fresh.map(E => E.n).join('、'), 2800), 400);
}

/* ---------- 旅遊書 ---------- */
function souvSync() {   // 全亮得到的紀念品要放進佈置的裝飾清單
  const H = homeData(); Object.keys(H.souv || {}).forEach(id => { const l = LOCS.find(x => x.id === id); if (l && !DECOR.some(d => d.id === 'sv_' + id)) DECOR.push({ id: 'sv_' + id, ic: l.e, n: l.n + '紀念品', w: 'in', k: l.n + '的紀念品,看到它就想起那一趟旅行。' }); });
}
{ const f = placeDecor; placeDecor = function (...a) { souvSync(); return f.apply(this, a); }; }
function travelBook() {
  const H = homeData(); H.souv = H.souv || {};
  const won = LOCS.filter(l => lampsLit(l) === 4 && !H.souv[l.id]); won.forEach(l => { H.souv[l.id] = 1; }); if (won.length) { souvSync(); save(); }
  const o = overlay('旅遊書', '', stopVoice), pb = o.querySelector('.pb');
  const draw = () => {
    const list = LOCS.filter(l => CTRY === 'all' || (l.country || 'tw') === CTRY), tot = list.length * 4, lit = list.reduce((n, l) => n + lampsLit(l), 0);
    pb.innerHTML = `<div id="cb"></div><div class="row" style="font-size:20px;display:block">${zh('💡 = ' + LAMPS.join(' ・ '))}<br>${zh('💡 全部亮起來,就有金框和紀念品!')} ${zh(lit + ' / ' + tot + ' 盞')}</div>` + list.map(l => {
      const La = lamps(l), n = La.filter(Boolean).length, gold = n === 4, was = La[0];
      return `<div class="row" data-l="${l.id}" style="font-size:22px;opacity:${was ? 1 : .45};cursor:pointer;${gold ? 'border:4px solid #ffc83a;background:#fff3c4;box-shadow:0 0 12px #ffd34e' : ''}">${was ? l.e : '❔'} ${zh(l.n)}${gold ? ' 🏅' : ''}<span style="margin-left:auto;letter-spacing:4px">${La.map(x => x ? '💡' : '▫️').join('')}</span></div>`;
    }).join('');
    const cb = pb.querySelector('#cb'); cb.innerHTML = ctryBar(); bindCtryBar(cb, draw);
    pb.querySelectorAll('[data-l]').forEach(r => r.onclick = () => {
      const l = LOCS.find(x => x.id === r.dataset.l), La = lamps(l), miss = LAMPS.filter((_, i) => !La[i]);
      SND.pop(); const tip = miss.length ? '還差:' + miss.join('、') : l.n + '的四盞燈全亮了,紀念品在佈置裡找找看!', st = La[0] && HISTORY[l.id];   // 去過才聽得到小故事
      toast((st ? (NATURE.has(l.id) ? '地形小故事:' : '歷史小故事:') + st + ' ' : '') + tip, 4200); say(st || tip, 'guide');
    });
  };
  draw(); o.querySelector('.pf').prepend(btn('⏳ 時光隧道', 0, 0, () => timeTunnel(), 'ok'));
  if (won.length) setTimeout(() => { SND.ok(); toast('🏅 ' + won.map(l => l.n).join('、') + ':四盞燈全亮,得到紀念品!', 3000); }, 400);
}

/* ---------- 今日一頁:每天從去過的景點抽一頁複習,答對得少量經驗(每天一次) ---------- */
function todayPage() {
  const pool = LOCS.filter(l => S.stamps.includes(l.id) && l.quiz && l.quiz.length);
  if (!pool.length) { SND.soft(); toast('先出門冒險,去過的景點才會出現在今日一頁!', 2400); return; }
  const k = dayNum(gDay()), l = pool[k % pool.length], q = l.quiz[k % l.quiz.length], opts = q.o.map((t, i) => [t, i]).sort(() => Math.random() - .5);
  const o = overlay('今日一頁', `<div class="row" style="display:block;font-size:26px;line-height:1.8"><span style="font-size:50px">${l.e}</span> ${zh(l.n)}<br>${zh(l.blurb || '')}</div>
    <div class="row" style="display:block;font-size:26px;background:#e6f4ff">${zh('考考你:' + q.q)}</div>` + opts.map(([t, i]) => `<div class="row" data-i="${i}" style="font-size:26px;cursor:pointer">${zh(t)}</div>`).join(''), stopVoice);
  say(l.blurb || l.n, 'guide');
  o.querySelectorAll('[data-i]').forEach(r => r.onclick = () => {
    if (+r.dataset.i !== q.a) { SND.soft(); r.style.opacity = .35; toast('再想想看!', 1400); return; }
    SND.ok(); r.style.background = '#c8f0c0'; const g = xpOnce('page:' + gDay(), XP_VAL.page, 'page'); save();
    toast(g.dup ? '答對了!今天的一頁已經複習過囉' : g.got ? '答對了!經驗 +' + g.got : '答對了!今天的經驗滿了,明天再來', 2400);
    if (g.ups.length) setTimeout(() => toast('升到 ' + g.ups[g.ups.length - 1] + ' 級了!', 2600), 2600);
  });
}
