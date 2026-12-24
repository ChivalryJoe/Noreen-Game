'use strict';
/* ===== 護田:會換裝的稻草人、抓害蟲、水池和防旱、護田小本子 =====
   接在 farmplay.js 後面(手勢視窗 hbTask 在 harbor.js)。規則和知識在 farmdata.js「護田」那一段,這裡只管畫面。A = farm.js 給的 API。 */

/* ---------- 稻草人:4 種帽子、4 種衣服、4 種手上的東西 ---------- */
const FM_HAT = [['草帽', `<path d="M20 15 Q40 8 60 15 Q50 18 40 17 Q30 18 20 15Z M29 13 Q31 0 40 0 Q49 0 51 13Z" fill="#e8b84a" ${FA_O}/>`], ['斗笠', `<path d="M16 17 L40 -2 L64 17 Q40 23 16 17Z" fill="#d9b06a" ${FA_O}/><path d="M28 16 L40 0 L52 16" fill="none" stroke="#a87a3a" stroke-width="2"/>`],
  ['紅帽子', `<path d="M27 14 Q27 0 40 0 Q53 0 53 14Z" fill="#e5605a" ${FA_O}/><path d="M50 13 h16 q-2 5 -16 4Z" fill="#c9443e" ${FA_O}/>`], ['花圈', [[27, 14], [34, 8], [42, 7], [50, 10], [55, 16]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5.500" fill="${['#ff8aa8', '#ffd54f', '#fff', '#c58af0', '#ff9d5c'][i]}" ${FA_O}/>`).join('')]];
const FM_CLO = [['藍衣服', '#5b9bd5', ''], ['格子衣', '#e5605a', '<path d="M26 47 H55 M25 57 H56 M33 35 V66 M47 35 V66" stroke="#fff" stroke-width="2.500"/>'], ['點點衣', '#ffd54f', '<g fill="#e5605a"><circle cx="30" cy="42" r="3"/><circle cx="49" cy="46" r="3"/><circle cx="36" cy="56" r="3"/><circle cx="50" cy="60" r="3"/></g>'], ['綠雨衣', '#5da24a', '<path d="M40 44 V66" stroke="#fff" stroke-width="2.500" stroke-dasharray="3 4"/>']];
const FM_HOLD = [['空空的', ''], ['亮亮彩帶', '<path d="M68 40 q10 6 2 12 t2 12 t2 10 M11 40 q-10 6 -2 12 t-2 12 t2 10" fill="none" stroke="#4a3826" stroke-width="6"/><path d="M68 40 q10 6 2 12 t2 12 t2 10 M11 40 q-10 6 -2 12 t-2 12 t2 10" fill="none" stroke="#e8f2ff" stroke-width="3.500"/>'],
  ['紙風車', `<path d="M70 40 V66" stroke="#4a3826" stroke-width="3"/><g class="fpin">${[0, 90, 180, 270].map((a, i) => `<path d="M70 36 L70 23 Q80 25 70 36Z" transform="rotate(${a} 70 36)" fill="${['#ff8aa8', '#ffd54f', '#7fcbe4', '#8fcf6a'][i]}" stroke="#4a3826" stroke-width="1.500"/>`).join('')}</g>`], ['鈴鐺', `<path d="M70 41 V46 M62 60 Q64 46 70 46 Q76 46 78 60Z" fill="#ffcf3f" ${FA_O}/><circle cx="70" cy="62" r="3" fill="#4a3826"/>`]];
// 圖都載好了就一層一層疊(木架、衣服、手上的東西、頭、帽子),還沒載好用下面的向量圖
const fmCrowSVG = c => { const L = ['pole', 'c' + c.c, c.t ? 't' + c.t : '', 'head', 'h' + c.h].filter(Boolean).map(k => 'crow_' + k); return L.every(k => FARM_OK[k]) ? `<svg viewBox="-4 -4 90 82" width="80" height="76">${L.map(k => farmG(k, -4, -4, 90, 82, '')).join('')}</svg>` : fmCrowOld(c); };
const fmCrowOld = c => `<svg viewBox="-4 -4 90 82" width="80" height="76"><path d="M40 28 V75 M10 40 H70" stroke="#4a3826" stroke-width="8" stroke-linecap="round"/><path d="M40 28 V75 M10 40 H70" stroke="#b98a52" stroke-width="4" stroke-linecap="round"/><path d="M22 34 H58 L62 46 L54 47 L56 66 H24 L26 47 L18 46Z" fill="${FM_CLO[c.c][1]}" ${FA_O}/>${FM_CLO[c.c][2]}${FM_HOLD[c.t][1]}<circle cx="40" cy="22" r="12" fill="#f6dfaa" ${FA_O}/>${FM_HAT[c.h][1]}<circle cx="35.500" cy="22" r="1.800" fill="#33241a"/><circle cx="44.500" cy="22" r="1.800" fill="#33241a"/><path d="M35 27 q5 4 10 0" fill="none" stroke="#4a3826" stroke-width="2" stroke-linecap="round"/></svg>`;

/** 小本子第一次學到這一頁:說出來、給看;以前學過就回傳 false */
function fmTeach(A, k) { const x = FM_CARE[k]; if (!fmLearn(k)) return false; toast(`📒 小本子多了一頁:${x[1]}`, 3000); say(x[2], 'guide'); if (A.isOn()) A.render(); return true; }

/* ---------- 田下面的四個護田牌子(農場 2、3、6 級陸續出現) ---------- */
function fmCareCells() {
  const D = fmData(), cell = (c, id, art, t, cls) => `<div class="scz on${cls || ''}" data-care="${id}" role="button" tabindex="0" style="grid-area:4/${c}">${art}<span>${t}</span></div>`, L = fmCrowLeft(), B = fmOn('bug') ? fmBugs().length : 0, P = fmOn('water') ? fmPond() : null, dry = fmArid();
  return [cell(1, 'crow', fmCrowSVG(D.crow), L ? zh('守著' + ZONES.find(z => z.id === D.crow.z).n) : zh('麻雀看膩了'), L ? '' : ' warn'),
    fmOn('bug') ? cell(2, 'bug', `<em>${B ? '🐛' : '🔍'}</em>`, B ? zh(`${B} 塊有害蟲`) : zh('田很健康'), B ? ' warn' : '') : '',
    P ? cell(3, 'pond', `<em class="fpo"><i style="height:${Math.round(P.w / FM_POND * 100)}%"></i></em>`, `${dry ? '☀️' + zh('缺水') : zh('水池')} ${P.w}/${FM_POND}`, dry && fmCanFix() ? ' warn' : '') : '', cell(4, 'note', '<em>📒</em>', `${zh('小本子')} ${Object.keys(D.know).length}/${Object.keys(FM_CARE).length}`)].filter(Boolean);
}
function fmCareGo(A, id) {
  if (id === 'crow') return fmCrowPanel(A); if (id === 'pond') return fmPondPanel(A); if (id === 'note') return fmNote();
  const L = fmBugs(); if (!L.length) { const t = '巡過田了,現在沒有害蟲。輪流種不一樣的作物,害蟲會比較少'; toast(t, 2800); say(t, 'guide'); return; }
  A.page(L[0] >> 3); fmPestGo(A, L[0]);
}
function fmNote() {
  const D = fmData(), n = Object.keys(D.know).length;
  const o = overlay('📒 護田小本子', `<div class="sn-sum">${zh(`學會 ${n} 頁,一共 ${Object.keys(FM_CARE).length} 頁。點一頁可以聽。`)}</div>` + Object.entries(FM_CARE).map(([k, x]) => D.know[k] ? `<div class="row" data-k="${k}"><span class="sn-ic">${x[0]}</span><div class="sn-tx">${zh(x[1])}<small>${zh(x[2])}</small></div></div>` : `<div class="row sn-lr off"><span class="sn-ic">❔</span><div class="sn-tx">?<small>${zh('怎麼學:' + x[3])}</small></div></div>`).join(''));
  o.querySelector('.pb').addEventListener('click', ev => { const r = ev.target.closest('[data-k]'); if (r) { SND.pop(); say(FM_CARE[r.dataset.k][2], 'guide'); } });
}
function fmCrowPanel(A) {
  const C = Object.assign({}, fmData().crow), L = fmCrowLeft(), o = overlay('🧑‍🌾 幫稻草人換裝', `<div class="sn-sum">${zh(L ? `麻雀還會怕 ${L} 天。先換好也可以,重新算 3 天。` : '麻雀看膩了,一點都不怕!換個位置或樣子,牠們才會嚇一跳。')}</div><div class="fm-cr"><div class="fm-cv"></div><div class="fm-co"></div></div>`, null, '先不要');
  const G = [['z', '守哪裡', ZONES.map(z => z.n), ZONES.map(z => z.id)], ['h', '帽子', FM_HAT.map(x => x[0])], ['c', '衣服', FM_CLO.map(x => x[0])], ['t', '手上', FM_HOLD.map(x => x[0])]];
  const draw = () => { o.querySelector('.fm-cv').innerHTML = fmCrowSVG(C); o.querySelector('.fm-co').innerHTML = G.map(([k, n, T, V]) => `<div class="fm-cg"><b>${zh(n)}</b>${T.map((t, i) => { const v = V ? V[i] : i; return `<button class="${C[k] === v ? 'on' : ''}" data-g="${k}" data-v="${v}">${zh(t)}</button>`; }).join('')}</div>`).join(''); };
  o.querySelector('.fm-co').onclick = ev => { const b = ev.target.closest('[data-g]'); if (!b) return; SND.pop(); const k = b.dataset.g; C[k] = k === 'z' ? b.dataset.v : +b.dataset.v; draw(); };
  o.querySelector('.pf').prepend(btn('就這樣', 0, 0, () => {
    if (!fmDress(C)) { SND.soft(); toast('和原本一樣,麻雀看得出來喔!換一個地方試試看'); return; } o.remove(); SND.ok(); A.render();
    const Z = ZONES.findIndex(z => z.id === C.z), i = [0, 4].map(r => r + Z).find(j => { const p = fmData().plots[j]; return p && p.w < 3 && !fmGH(j); });
    if (!fmTeach(A, 'crow')) { const t = '稻草人換好了,麻雀不敢來' + ZONES[Z].n; toast(t); say(t, 'guide'); }
    if (i != null) { A.page(0); setTimeout(() => { if (A.isOn() && !A.sc.querySelector('.overlay')) A.bird(i); }, 900); }      // 馬上來一群麻雀,看得到換裝有用
  }, 'ok')); draw();
}

/* ---------- 抓害蟲:先翻葉子(菜園、茶園),再碰害蟲;好幫手要留下來。水田用長夾子,果園套袋子 ---------- */
const FM_BUGS = {
  snail: `<path d="M-30 22 Q-34 -2 -8 -6 Q-2 -34 22 -22 Q40 -8 26 20Z" fill="#b8843c" ${HB_O}/><path d="M22 6 Q8 -14 -2 2 Q-2 14 10 10" fill="none" stroke="#6b4520" stroke-width="4" stroke-linecap="round"/><path d="M-30 22 Q-44 14 -42 4 M-26 20 Q-38 8 -34 -4" stroke="#4a3826" stroke-width="3" stroke-linecap="round" fill="none"/>`,
  egg: `<path d="M0 60 V-60" stroke="#5a9e4f" stroke-width="9" stroke-linecap="round"/><g fill="#ff8fb4" stroke="#c9527c" stroke-width="2">${[[-7, -26], [7, -24], [-9, -12], [4, -11], [-5, 1], [9, 1], [-8, 13], [5, 14], [0, 25]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8"/>`).join('')}</g>`,
  aphid: `<g fill="#a5d65a" stroke="#4d7a2e" stroke-width="2.500">${[[-18, -8], [2, -16], [18, -2], [-6, 6], [10, 16], [-20, 14]].map(([x, y]) => `<path d="M${x - 6} ${y + 7} l-4 5 M${x + 6} ${y + 7} l4 5"/><ellipse cx="${x}" cy="${y}" rx="9" ry="8"/><circle cx="${x + 5}" cy="${y - 2}" r="1.500" fill="#33241a" stroke="none"/>`).join('')}</g>`,
  hop: `<path d="M-30 6 Q-10 -18 26 -6 Q34 0 26 8 Q-6 18 -30 6Z" fill="#9ad84f" ${HB_O}/><path d="M-26 5 Q0 -6 22 0" fill="none" stroke="#4d8a2e" stroke-width="3"/><circle cx="24" cy="-3" r="4" fill="#33241a"/><path d="M-6 12 l-12 14 M6 12 l4 14" stroke="#4d8a2e" stroke-width="4" stroke-linecap="round"/>`,
  lady: `<circle r="23" fill="#e5483e" ${HB_O}/><path d="M0 -23 V23" stroke="#4a3826" stroke-width="3"/><path d="M-13 -20 Q0 -38 13 -20Z" fill="#33241a"/>${[[0, -11], [-12, -7], [12, -7], [-13, 6], [13, 6], [-7, 15], [7, 15]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.800" fill="#33241a"/>`).join('')}`,
  frog: `<ellipse cy="8" rx="28" ry="20" fill="#8aa05a" ${HB_O}/><circle cx="-13" cy="-12" r="9" fill="#8aa05a" ${HB_O}/><circle cx="13" cy="-12" r="9" fill="#8aa05a" ${HB_O}/><circle cx="-13" cy="-13" r="4" fill="#33241a"/><circle cx="13" cy="-13" r="4" fill="#33241a"/><path d="M-12 8 Q0 17 12 8" fill="none" stroke="#4a3826" stroke-width="3" stroke-linecap="round"/>`,
  spider: `<path d="M-14 -6 L-36 -22 M-16 2 H-40 M-14 9 L-34 26 M14 -6 L36 -22 M16 2 H40 M14 9 L34 26" stroke="#4a3826" stroke-width="4" stroke-linecap="round"/><ellipse cy="5" rx="16" ry="18" fill="#c79a66" ${HB_O}/><circle cy="-14" r="10" fill="#a8743c" ${HB_O}/><circle cx="-4" cy="-16" r="2" fill="#fff"/><circle cx="4" cy="-16" r="2" fill="#fff"/>`,
  fruit: `<path d="M0 -30 V-52" stroke="#6b4520" stroke-width="6" stroke-linecap="round"/><circle r="31" fill="#ff9d5c" ${HB_O}/><path d="M2 -30 Q22 -50 32 -34 Q18 -22 2 -30Z" fill="#6fae4a" ${HB_O}/>`,
  bag: `<path d="M0 -36 V-52" stroke="#6b4520" stroke-width="6" stroke-linecap="round"/><path d="M-12 -38 H12 L36 -14 V38 H-36 V-14Z" fill="#fff3d6" ${HB_O}/><path d="M-15 -34 H15" stroke="#c98a5a" stroke-width="6" stroke-linecap="round"/>`,
  fall: `<circle r="25" fill="#c98a4a" ${HB_O}/><circle cx="-7" cy="-4" r="5" fill="#6b4520"/><circle cx="8" cy="7" r="4" fill="#6b4520"/>`,
  leaf: `<path d="M-56 34 Q-62 -40 0 -58 Q62 -40 56 34 Q0 62 -56 34Z" fill="#6fbf4a" ${HB_O}/><path d="M0 -52 V44 M0 -20 L-32 -8 M0 -20 L32 -8 M0 10 L-34 24 M0 10 L34 24" stroke="#4d8a2e" stroke-width="4" stroke-linecap="round" fill="none"/>`
};
const FM_BUGB = { snail: [-50, -40, 100, 76], aphid: [-40, -32, 80, 64], egg: [-28, -66, 56, 132], hop: [-45, -32, 90, 64], lady: [-35, -36, 70, 72], frog: [-44, -36, 88, 72], spider: [-52, -40, 104, 80], fruit: [-42, -60, 84, 104], bag: [-44, -60, 88, 104], fall: [-32, -32, 64, 64], leaf: [-68, -68, 136, 136], under: [-68, -68, 136, 136] };
const fmBugG = k => farmG('g_' + k, ...FM_BUGB[k], k === 'under' ? FM_BUGS.leaf.replace('#6fbf4a', '#b7dd8a') : FM_BUGS[k]);
const FM_HUNT = {      // t:[x, y, 是什麼, 好幫手?];cover = 蓋著葉子,要先翻開
  paddy: { cover: 0, t: [[110, 150, 'egg'], [250, 280, 'snail'], [360, 130, 'egg'], [470, 285, 'snail'], [600, 150, 'egg'], [330, 300, 'frog', '青蛙會吃田裡的小蟲,留下牠']], bg: '<rect width="700" height="380" rx="24" fill="#8fd0e4"/><path d="M0 340 H700 V380 H0Z" fill="#8a6a40"/>' + [50, 180, 300, 420, 530, 660].map(x => `<path d="M${x} 350 q-8 -90 -34 -130 M${x} 350 V190 M${x} 350 q8 -90 34 -130" fill="none" stroke="#5a9e4f" stroke-width="8" stroke-linecap="round"/>`).join(''), tool: `<path d="M0 0 L42 -78 M10 4 L58 -70" stroke="#4a3826" stroke-width="13" stroke-linecap="round"/><path d="M0 0 L42 -78 M10 4 L58 -70" stroke="#d8dee6" stroke-width="7" stroke-linecap="round"/>` },
  veg: { cover: 1, t: [[110, 110, 'aphid'], [270, 110, 'lady', '瓢蟲會吃蚜蟲,留下牠'], [430, 110, 'aphid'], [590, 110, 'aphid'], [110, 270, 'lady', '瓢蟲會吃蚜蟲,留下牠'], [270, 270, 'aphid'], [430, 270, 'aphid'], [590, 270, 'aphid']], bg: '<rect width="700" height="380" rx="24" fill="#a8743c"/><path d="M0 190 H700" stroke="#8a5a2a" stroke-width="16"/>', tool: '' },
  orch: { cover: 0, t: [[120, 120, 'fruit'], [260, 100, 'fruit'], [410, 120, 'fruit'], [560, 100, 'fruit'], [200, 320, 'fall'], [370, 330, 'fall'], [540, 318, 'fall']], bg: '<rect width="700" height="380" rx="24" fill="#c4e69a"/><path d="M0 280 H700 V356 Q700 380 676 380 H24 Q0 380 0 356Z" fill="#9ad06a"/><path d="M20 40 Q350 10 680 40" fill="none" stroke="#8a5a2a" stroke-width="20" stroke-linecap="round"/><g fill="#5da24a"><circle cx="60" cy="42" r="34"/><circle cx="190" cy="28" r="32"/><circle cx="335" cy="26" r="34"/><circle cx="485" cy="26" r="32"/><circle cx="640" cy="42" r="34"/></g>', tool: '' }
};
FM_HUNT.tea = Object.assign({}, FM_HUNT.veg, { t: FM_HUNT.veg.t.map(([x, y, k]) => k === 'lady' ? [x, y, 'spider', '蜘蛛會抓小蟲,留下牠'] : [x, y, 'hop']), bg: '<rect width="700" height="380" rx="24" fill="#6fae62"/><path d="M0 190 H700" stroke="#4a8a48" stroke-width="20"/>' });
HB_TASK.fmhunt = z => {
  const H = FM_HUNT[z], T = H.t, bad = T.map((t, i) => t[3] ? -1 : i).filter(i => i >= 0); let sv, left = bad.slice(), open = T.map(() => !H.cover), at = T.map(() => 0), told = 0;
  const G = i => sv.querySelectorAll('.fh-i')[i], flip = i => { open[i] = true; at[i] = Date.now(); G(i).classList.add('open'); SND.pop(); }, off = i => { left = left.filter(x => x !== i); if (!open[i]) flip(i); G(i).classList.add('done'); SND.pop(); };
  const hit = (x, y, tap) => {
    let n = 0; if (H.tool) hbTf(sv.querySelector('.hb-tool'), x, y);
    T.forEach((t, i) => { if (Math.hypot(t[0] - x, t[1] - y) > 56) return; if (!open[i]) return flip(i); if (Date.now() - at[i] < 350) return; if (t[3]) { if (tap || !told) { told = 1; toast(t[3]); G(i).classList.add('hi'); } return; } if (left.includes(i)) { off(i); n++; } });
    return n / bad.length;
  };
  return {
    svg: H.bg + T.map(([x, y, k]) => `<g transform="translate(${x} ${y})"><g class="fh-i${H.cover ? '' : ' open'}">${H.cover ? `<g transform="scale(1.1)">${fmBugG('under')}</g>` : ''}<g class="fh-b">${fmBugG(k)}</g>${k === 'fruit' ? `<g class="fh-a">${fmBugG('bag')}</g>` : ''}${H.cover ? `<g class="fh-c"><g transform="scale(1.1)">${fmBugG('leaf')}</g></g>` : ''}</g></g>`).join('') + (H.tool ? `<g class="hb-tool" style="transform:translate(350px,200px)">${H.tool}</g>` : ''), step: 0,
    bind(s) { sv = s; }, down(x, y) { sv._d = [x, y]; }, move: (x, y) => hit(x, y), up(x, y, tapped) { return tapped ? hit(x, y, 1) : 0; },
    set(q) { while (left.length > bad.length - Math.floor(q * bad.length + .02)) off(left[0]); }
  };
};
const FM_HUNT_TIP = { paddy: '用長夾子夾走福壽螺和粉紅色的卵塊,青蛙要留下來', veg: '先翻開葉子,再把蚜蟲刷掉。看到瓢蟲要留下牠', orch: '幫樹上的水果套袋子,再把掉在地上的水果撿乾淨', tea: '先翻開葉子,再把小綠葉蟬趕走。看到蜘蛛要留下牠' };
function fmPestGo(A, i) {
  const z = ZONES[i % 4], x = fmPest(i), end = keep => { const up = fmPestOff(i, keep); if (!up) return; A.ups(up); if (!fmTeach(A, x[2])) fmSay(A, keep ? '留下小綠葉蟬,茶葉會更香。收成的時候多一顆星' : z.n + '的害蟲處理好了,作物又能好好長大'); A.render(); };
  const go = () => fmTask(A, 'fmhunt', `${x[1]} ${z.n}有${x[0]}`, FM_HUNT_TIP[z.id], [z.id], () => end(false));
  if (z.id !== 'tea' || !fmOn('star')) return go();
  const t = '小綠葉蟬咬過的茶葉,會長得慢一點,可是會有蜂蜜一樣的香味。你想怎麼做?', o = overlay('🦗 茶園有小綠葉蟬', `<div class="sn-big">🍃🦗</div><div class="row">${zh(t)}</div>`, null, '再想想'); say(t, 'guide');
  o.querySelector('.pf').prepend(btn('趕走牠', 0, 0, () => { o.remove(); go(); }, 'ok'), btn('留著,讓茶更香', 0, 0, () => { o.remove(); SND.ok(); end(true); }, 'ok'));
}

/* ---------- 水池和防旱 ---------- */
// 修水圳:用泥土補好 5 個漏水的洞
HB_TASK.fmleak = () => {
  const H = [[90, 150], [220, 240], [350, 150], [480, 240], [610, 150]]; let sv, left = H.map((_, i) => i); const off = i => { left = left.filter(x => x !== i); sv.querySelectorAll('.fl-h')[i].classList.add('done'); SND.pop(); };
  const hit = (x, y) => { hbTf(sv.querySelector('.hb-tool'), x, y); const L = left.filter(i => Math.hypot(H[i][0] - x, H[i][1] - y) < 54); L.forEach(off); return L.length / 5; };
  return {
    svg: `<rect width="700" height="380" rx="24" fill="#d9c27a"/><path d="M60 40 l20 26 l-12 22 M300 30 l-14 24 l20 18 M560 44 l18 20 l-10 22 M150 330 l22 -18 l20 16 M420 340 l16 -22 l24 12 M620 330 l-20 -20" fill="none" stroke="#a88a4a" stroke-width="5" stroke-linecap="round"/><path d="M0 195 H700" stroke="#8a5a2a" stroke-width="116"/><path d="M0 195 H700" stroke="#6cc7ee" stroke-width="82"/><path d="M40 184 h50 M180 206 h60 M330 186 h50 M480 204 h60 M600 184 h50" stroke="#dff5fb" stroke-width="6" stroke-linecap="round"/>${H.map(([x, y]) => { const u = y < 195 ? -1 : 1; return `<g class="fl-h" transform="translate(${x} ${y})"><path d="M-20 0 L-8 ${u * 12} L-16 ${u * 22} H16 L8 ${u * 10} L20 0Z" fill="#6cc7ee"/><path class="fl-w" d="M0 ${u * 16} q-16 ${u * 22} 0 ${u * 38} q16 ${u * 14} 4 ${u * 34}" fill="none" stroke="#6cc7ee" stroke-width="18" stroke-linecap="round"/><ellipse class="fl-m" rx="36" ry="24" fill="#7a4a22" ${HB_O}/></g>`; }).join('')}<g class="hb-tool" style="transform:translate(350px,330px)"><path d="M0 0 L40 60" stroke="#4a3826" stroke-width="14" stroke-linecap="round"/><path d="M0 0 L40 60" stroke="#c79a66" stroke-width="8" stroke-linecap="round"/><path d="M-26 -22 L14 -14 L6 14 L-20 10Z" fill="#b8c2cf" ${HB_O}/></g>`, step: 0,
    bind(s) { sv = s; }, move: hit, up: (x, y, tapped) => tapped ? hit(x, y) : 0, set(q) { while (left.length > 5 - Math.floor(q * 5 + .02)) off(left[0]); }
  };
};
function fmPondPanel(A) {
  const P = fmPond(), T = fmData().tool, dry = fmArid(), fix = fmCanFix(), t = dry ? '已經 3 天沒下雨了!澆水要用水池的水。想一想,怎麼省水?' : '最近有下雨,水夠用。先準備好稻草,缺水的時候就不怕。';
  const o = overlay('💧 水池', `<div class="row">${zh(t)}</div><div class="row">${zh('水池')} <span class="fm-pw"><i style="width:${P.w / FM_POND * 100}%"></i></span> ${P.w}/${FM_POND}</div>
    <div class="row"><span class="sn-ic">🔧</span><div class="sn-tx">${zh('修水圳')}<small>${zh(!dry ? '缺水的日子,水圳漏水就要趕快修。' : fix ? '水在半路漏掉了!修好會多 30 份水。' : '今天修好了,明天再來看看。')}</small></div>${fix ? `<button class="btn go" data-a="fix">${zh('去修')}</button>` : ''}</div>
    <div class="row"><span class="sn-ic">🌾</span><div class="sn-tx">${zh(`鋪稻草,手上有 ${T.straw} 份`)}<small>${zh('鋪了稻草的田,澆水少用 1 份。收成稻子和麥子就有稻草。')}</small></div>${T.straw > 0 ? `<button class="btn go" data-a="mulch">${zh('去鋪')}</button>` : ''}</div>
    <div class="row"><span class="sn-ic">🍠</span><div class="sn-tx">${zh('換省水的作物')}<small>${zh('地瓜、黃豆、玉米,澆水少用 1 份。')}</small></div></div><div class="row"><span class="sn-ic">🚿</span><div class="sn-tx">${zh('滴灌管')}<small>${zh(T.drip ? '裝好了,每塊田澆水都少用 1 份。' : '到「蓋東西」就能裝,每塊田澆水都少用 1 份。')}</small></div></div>`);
  if (!dry || !fmTeach(A, 'dry')) say(t, 'guide');
  o.querySelector('.pb').addEventListener('click', ev => {
    const b = ev.target.closest('[data-a]'); if (!b) return; SND.pop(); o.remove(); if (b.dataset.a === 'mulch') { A.mode('mulch'); say('點一塊種了東西的田,鋪上稻草', 'guide'); return; }
    fmTask(A, 'fmleak', '🔧 修水圳', '用泥土把漏水的洞補起來', [], () => { if (fmFix() && !fmTeach(A, 'leak')) fmSay(A, '水圳修好了,水池多了 30 份水'); });
  });
}
