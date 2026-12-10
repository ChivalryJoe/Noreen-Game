/* B 階段:主畫面環狀狀態 + 我的家(6 間房)。房間先接既有功能,拖曳餵食、書櫃、佈置、打掃之後再補。 */
const ROOMS = {
  hall:  { n: '大廳',   ic: '🛋️', acts: [['🎈 玩耍', () => playMenu()], ['⭐ 技能', () => magicMenu()]] },
  kitchen:{ n: '廚房',  ic: '🍳', acts: [['🍙 餵食', () => feedMenu()], ['🍳 料理', () => cookMenu()]] },
  bed:   { n: '臥室',   ic: '🛏️', acts: [['😴 睡覺', () => sleepRoom()]] },
  bath:  { n: '浴室',   ic: '🛁', acts: [['🛁 洗澡', () => bathTime()]] },
  closet:{ n: '衣帽間', ic: '👕', acts: [['👕 換裝', () => outfitMenu()]] },
  coll:  { n: '收藏室', ic: '📚', acts: [['📖 收藏', () => collection()]] }
};
const NEED_ROOM = { mood: 'hall', hunger: 'kitchen', thirst: 'kitchen', sleep: 'bed', energy: 'bed', clean: 'bath' };
// shortcut: 房間只是既有功能的入口;拖曳餵食、書櫃、佈置、打掃要等素材到位再做。
function ringsHTML(e) {
  return STATS.map(([k, ic, lb], i) => {
    const v = Math.round(e[k]), low = v < 35, C = 2 * Math.PI * 24;
    return `<div class="ring ${low ? 'low' : ''}" style="top:${112 + i * 74}px" title="${lb} ${v}%"><svg width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" fill="rgba(255,251,232,.9)" stroke="#efe6c9" stroke-width="7"/><circle cx="32" cy="32" r="24" fill="none" stroke="${low ? '#e8604c' : '#5fc36b'}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(C * v / 100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 32 32)"/></svg><span>${ic}</span></div>`;
  }).join('');
}
function myHome(room) {
  if (room) return roomScreen(room);
  const sc = screen('bg-home', '');
  Object.keys(ROOMS).forEach((id, i) => {
    const r = ROOMS[id], c = document.createElement('div'); c.className = 'card';
    c.style.cssText = `left:${60 + (i % 3) * 300}px;top:${130 + Math.floor(i / 3) * 210}px;width:260px;height:180px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:28px`;
    c.innerHTML = `<div style="font-size:64px">${r.ic}</div><div>${zh(r.n)}</div>`;
    c.onclick = () => { SND.pop(); roomScreen(id); };
    sc.appendChild(c);
  });
  put(sc, btn('🏠 回主畫面', 20, 14, () => home(), ''));
  put(sc, Object.assign(document.createElement('div'), { className: 'say', innerHTML: zh('我的家'), style: 'left:380px;top:14px;font-size:26px;padding:0 20px' }));
}
function roomScreen(id) {
  const r = ROOMS[id], e = S.eels[S.active], sc = screen('bg-home', ringsHTML(e) +
    `<div class="eelw wiggle" style="left:380px;top:150px;width:250px;height:350px;overflow:hidden">${eelSVG(S.active, e.outfit, 250)}</div>
     <div class="say" style="left:380px;top:14px;font-size:26px;padding:0 20px">${r.ic} ${zh(r.n)}</div>`);
  put(sc, btn('⬅ 我的家', 20, 14, () => myHome(), ''));
  const bar = put(sc, Object.assign(document.createElement('div'), { className: 'homebtns' }));
  r.acts.forEach(([l, f]) => { const b = btn(l, 0, 0, f, ''); b.style.position = 'static'; bar.appendChild(b); });
}
