// 書房:每個東西都點得到、不互相蓋住、書名放得下,6 本書、日記、護照、地圖、相框都打得開也回得來;圖載不到有文字;舊存檔沒有 wall 也能用
const { run } = require('./lib');
run('study', async ({ open, ok, wait }) => {
  for (const zy of [0, 1]) {
    const [pg, er, cx] = await open({ zy, save: { stamps: ['jiufen', 'nara', 'alishan'], friends: ['barbet'] } });
    let r = await pg.evaluate(async () => {
      await document.fonts.ready; giveCard(locBy('jiufen'), () => { }); document.querySelectorAll('.overlay').forEach(o => o.remove()); roomScreen('coll'); await Promise.all([...document.querySelectorAll('.st img')].map(i => i.decode().catch(() => 0)));
      const o = []; document.querySelectorAll('.st-b').forEach(b => { const R = b.getBoundingClientRect(), l = b.querySelector('.st-lb'); for (const [x, y] of [[.5, .5], [.3, .35], [.7, .7]]) { const e = document.elementFromPoint(R.left + R.width * x, R.top + R.height * y); if (!e || e.closest('.st-b') !== b) o.push(b.dataset.a + ' 被蓋住 ' + (e && e.className)); }
        if (R.left < 0 || R.right > 1024 || R.bottom > 768) o.push(b.dataset.a + ' 出畫面'); if (Math.min(R.width, R.height) < 44) o.push(b.dataset.a + ' 太小'); if (l) { const t = l.firstChild; if (t.offsetWidth > l.clientWidth + 1 || t.offsetHeight > l.clientHeight + 1) o.push(b.dataset.a + ' 字太大 ' + l.style.fontSize); } });
      const bt = [...document.querySelectorAll('.homebtns .btn,.radar,.bk')].map(e => e.getBoundingClientRect()); document.querySelectorAll('.st-b').forEach(b => { const R = b.getBoundingClientRect(); if (bt.some(q => q.left < R.right && q.right > R.left && q.top < R.bottom && q.bottom > R.top)) o.push(b.dataset.a + ' 和按鈕重疊'); });
      return { o, n: document.querySelectorAll('.st-b').length, no: !!document.querySelector('.st.no') };
    }); ok(r.n === 12 && !r.o.length && !r.no, (zy ? '注音:' : '') + '12 樣東西都點得到、放得下 ' + r.o.slice(0, 5));
    r = await pg.evaluate(async () => {
      const o = [], w8 = t => new Promise(r => setTimeout(r, t)), tap = a => document.querySelector(`.st-b[data-a=${a}]`).click(), bk = () => { const b = document.querySelector('.bk'); if (b) b.click(); };
      for (let i = 0; i < 6; i++) { roomScreen('coll'); tap('b' + i); await w8(30); const v = document.querySelector('.overlay'); if (!v) o.push('書 ' + i); else v.remove(); if (!document.querySelector('.st')) o.push('書 ' + i + ' 離開了書房'); }
      for (const [a, t] of [['d', '旅行日記'], ['p', '旅行護照'], ['m', '足跡地圖']]) { roomScreen('coll'); tap(a); await w8(30); const h = document.querySelector('.tr-tt').textContent.replace(/[ㄅ-ㄩˊˇˋ˙\s]/g, ''); if (!h.includes(t)) o.push(a + ' ' + h); bk(); await w8(30); if (!document.querySelector('.st')) o.push(t + ' 回不來'); } return o;
    }); ok(!r.length, '6 本書、日記、護照、地圖都打得開也回得來 ' + r);
    r = await pg.evaluate(async () => {      // 相框:空的 → 選 → 掛上 → 放大 → 拿下來;代號不在了就當空的
      const o = [], q = s => document.querySelector(s), T = e => e.textContent.replace(/[ㄅ-ㄩˊˇˋ˙\s]/g, ''); delete homeData().wall; homeData().souv = { alishan: 1 }; roomScreen('coll'); q('[data-a=f1]').click(); if (!q('.st-pick [data-v="c:scene_jiufen"]')) o.push('沒有明信片可選'); q('.st-pick [data-v]').click(); if (S.home.wall[1] !== 'c:scene_jiufen' || !q('[data-a=f1] svg')) o.push('沒掛上');
      q('[data-a=f0]').click(); [...document.querySelectorAll('.overlay .dy-tag')][1].click(); const v = q('.st-pick [data-v="d:sv_alishan"]'); if (!v) o.push('沒有紀念品'); else v.click(); if (S.home.wall[0] !== 'd:sv_alishan') o.push('紀念品沒掛上'); if ([...document.querySelectorAll('.st-pick')].length) o.push('視窗沒關');
      q('[data-a=f1]').click(); if (!q('.st-view svg')) o.push('沒放大'); [...document.querySelectorAll('.overlay .btn')].find(b => /拿下來/.test(T(b))).click(); if (S.home.wall[1] !== null || q('[data-a=f1] svg')) o.push('沒拿下來'); S.home.wall[2] = 'c:gone'; roomScreen('coll'); if (q('[data-a=f2] svg')) o.push('不見的明信片'); q('[data-a=f2]').click(); if (!q('.st-pick')) o.push('壞掉的相框不能重選'); document.querySelectorAll('.overlay').forEach(x => x.remove()); return o;
    }); ok(!r.length, '相框:掛上、放大、拿下來 ' + r);
    r = await pg.evaluate(async () => {
      const o = [], P = document.querySelector.bind(document); for (const j of [0, 1]) { footMap(j); const sv = P('.st-map>svg'), C = [...sv.querySelectorAll('circle')], R = sv.getBoundingClientRect(); if (C.some(c => { const b = c.getBoundingClientRect(); return b.left < R.left || b.right > R.right || b.top < R.top || b.bottom > R.bottom; })) o.push(j + ' 點點超出地圖'); if (C.length !== LOCS.filter(l => isJapanLoc(l) == j).length) o.push(j + ' 少景點'); }
      footMap(0); const c = P('circle[data-l=jiufen]').getBoundingClientRect(); P('.st-map>svg').dispatchEvent(new MouseEvent('click', { clientX: c.left + c.width / 2, clientY: c.top + c.height / 2, bubbles: true })); if (!P('circle.on') || P('circle.on').dataset.l !== 'jiufen') o.push('點九份沒選到'); P('.dy-tag[data-z]').click(); if (!/ 20\d/.test(P('.st-map>svg').getAttribute('viewBox')) || !P('circle.on')) o.push('放大 ' + P('.st-map>svg').getAttribute('viewBox')); const d = P('.dy-r'); if (d.scrollWidth > d.clientWidth + 1) o.push('右邊超出');
      decorMode('coll'); if (!P('.st.bare') || !P('#dcdr')) o.push('佈置'); return o;
    }); ok(!r.length, '足跡地圖:189 個點都在、點得到、能放大;佈置能開 ' + r); ok(!er.length, '沒有錯誤 ' + er.slice(0, 3)); await cx.close();
  }
  const [p2, e2, c2] = await open({}); await c2.route('**/study_*', q => q.abort()); const n = await p2.evaluate(async () => { roomScreen('coll'); await new Promise(r => setTimeout(r, 500)); return [!!document.querySelector('.st.no'), document.querySelectorAll('.st-lb').length, getComputedStyle(document.querySelector('.st-lb')).backgroundColor]; }); ok(n[0] && n[1] === 9 && n[2] === 'rgb(251, 242, 220)' && !e2.length, '圖載不到:還有文字卡片 ' + n);
});
