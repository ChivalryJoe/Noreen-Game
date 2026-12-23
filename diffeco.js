'use strict';
/* ===== 生態觀察家(找不同)的另外兩種回合:誰不屬於這裡 / 相似物種大比對,加上「成長變化」的知識差異 =====
   minigames.js 的 GAMES.diff 依關卡輪流呼叫;io = { cnt(找到, 總數), miss(), win() } */
const ECO = {};

// ---- 誰不屬於這裡:每個棲地有 ok 清單 [表情, 名稱]、特別的外人 bad [表情, 說明](外來種、垃圾、住錯地方)、一般的外人 out(說明在 ECO.OUT) ----
// out 只放「野外真的不會出現在這個棲地」的:青蛙、蛇、鳥、螃蟹、狐狸這類跨棲地的動物不要放;例外很多(紐西蘭有住森林的企鵝、海邊有仙人掌、非洲有沙漠象),加新的要先查證
ECO.OUT = { '🐙': '章魚住在海裡', '🦑': '魷魚住在海裡', '🐋': '鯨魚住在大海裡', '🦈': '鯊魚住在大海裡', '🦞': '龍蝦住在海底', '🪸': '珊瑚是住在海裡的動物', '🐠': '這種熱帶魚住在海裡的珊瑚礁',
  '🐪': '駱駝住在乾乾的沙漠', '🐻‍❄️': '北極熊住在冰天雪地的北極', '🐘': '大象住在非洲和亞洲的草原或森林', '🦒': '長頸鹿住在非洲的草原', '🦓': '斑馬住在非洲的草原', '🐨': '無尾熊住在澳洲的尤加利樹林', '🐼': '大貓熊住在中國的高山竹林',
  '🌵': '仙人掌大多長在乾燥的地方', '🪷': '荷花長在淡水的池塘裡', '🌾': '稻子大多種[ㄓㄨㄥˋ]在有水的田裡', '🌴': '椰子樹長在溫暖的熱帶', '🧊': '冰山漂在寒冷的海上' };
ECO.HAB = [
  { n: '稻田', out: ['🐙', '🦑', '🪸', '🐪', '🐻‍❄️', '🌵', '🐨', '🦒'], bg: ['#cdeeff', '#b9e08e'], ok: [['🌾', '稻子'], ['🐸', '青蛙'], ['🦆', '鴨子'], ['🐟', '泥鰍'], ['🦗', '蟋蟀'], ['🐦', '白鷺鷥'], ['🐛', '毛毛蟲'], ['🐍', '蛇']],
    bad: [['🐌', '福壽螺是從南美洲來的外來種,會啃食稻苗,不屬於台灣的稻田。'], ['🐧', '企鵝幾乎都住在南半球的海邊,稻田裡找不到企鵝。'], ['🦈', '鯊魚住在大海裡,稻田的水太淺了。']] },
  { n: '墾丁海灘', out: ['🐨', '🐼', '🦒', '🦓', '🐘', '🪷', '🧊'], bg: ['#bfe9ff', '#f6e2a8'], ok: [['🦀', '螃蟹'], ['🐚', '貝殼'], ['🌴', '椰子樹'], ['🐢', '海龜'], ['🦅', '老鷹'], ['🏖️', '沙灘']],
    bad: [['🐧', '企鵝幾乎都住在南半球,墾丁在北半球,海邊沒有野生的企鵝。'], ['🐻‍❄️', '北極熊住在冰天雪地的北極,不住在墾丁。'], ['🐪', '駱駝住在乾乾的沙漠,不住在海邊。']] },
  { n: '海底', out: ['🐪', '🦒', '🦓', '🐨', '🐼', '🌵', '🪷'], bg: ['#7fd3f0', '#2f8fc2'], ok: [['🐠', '熱帶魚'], ['🐙', '章魚'], ['🪸', '珊瑚'], ['🐢', '海龜'], ['🐡', '河豚'], ['🦑', '魷魚'], ['🐚', '貝殼'], ['🐟', '魚']],
    bad: [['🛍️', '塑膠袋飄在海裡,海龜會把它當成水母吃下去,很危險。'], ['🐘', '大象住在陸地上,不會潛到海底。'], ['🐿️', '松鼠住在森林的樹上,不會游到海底。']] },
  { n: '森林', out: ['🦑', '🐋', '🐠', '🦞', '🐪', '🧊'], bg: ['#d9f2c8', '#6fb26a'], ok: [['🌲', '大樹'], ['🦌', '鹿'], ['🐿️', '松鼠'], ['🦉', '貓頭鷹'], ['🍄', '野菇'], ['🐗', '山豬'], ['🦊', '狐狸'], ['🐦', '小鳥']],
    bad: [['🐙', '章魚住在海裡,森林裡沒有章魚。'], ['🪸', '珊瑚是住在海裡的動物,森林裡沒有珊瑚。'], ['🦈', '鯊魚住在海裡,森林裡沒有那麼多水。']] },
  { n: '沙漠', out: ['🐙', '🦈', '🪸', '🐋', '🌾', '🐼', '🐻‍❄️'], bg: ['#ffe9b8', '#e8c47c'], ok: [['🌵', '仙人掌'], ['🐪', '駱駝'], ['🦂', '蠍子'], ['🦎', '蜥蜴'], ['🐍', '蛇']],
    bad: [['🐟', '魚要住在水裡,沙漠裡幾乎沒有水,魚活不了[ㄌㄧㄠˇ]。'], ['🪷', '荷花要長在水裡,沙漠太乾了,荷花活不了[ㄌㄧㄠˇ]。'], ['🐠', '這種熱帶魚住在海裡的珊瑚礁,不住在沙漠。']] },
  { n: '北極', out: ['🐪', '🐘', '🦒', '🐨', '🐠', '🌵', '🌴', '🪷'], bg: ['#e8f6ff', '#c9e4f4'], ok: [['🐻‍❄️', '北極熊'], ['🦭', '海豹'], ['🐋', '鯨魚'], ['🦊', '北極狐'], ['🧊', '冰山']],
    bad: [['🐧', '企鵝住在南極那一邊,北極沒有企鵝喔。'], ['🐒', '猴子大多住在溫暖的森林,北極太冷,也沒有樹可以爬。'], ['🦜', '鸚鵡住在溫暖的熱帶森林,不住在北極。']] },
  { n: '池塘', out: ['🦈', '🐙', '🦑', '🪸', '🐋', '🐻‍❄️', '🐨', '🌵'], bg: ['#d6f0ff', '#9fd4a0'], ok: [['🐸', '青蛙'], ['🪷', '荷花'], ['🦆', '鴨子'], ['🐟', '魚'], ['🐢', '烏龜'], ['🦋', '蝴蝶'], ['🦐', '米蝦']],
    bad: [['🐪', '駱駝住在沙漠,池塘不是牠的家。'], ['🐧', '企鵝幾乎都住在南半球的海邊,池塘裡沒有企鵝。'], ['🐠', '這種熱帶魚住在鹹鹹的海裡,不能在淡水的池塘裡生活。']] }
];
ECO.GEN = [['🛍️', '塑膠袋不屬於大自然,要帶走,乾淨的還可以回收。'], ['🥤', '飲料杯不屬於大自然,要帶走,沖乾淨拿去回收。'], ['🥫', '鐵罐不屬於大自然,要帶走,沖乾淨拿去回收。'], ['🧴', '塑膠瓶不屬於大自然,要帶走,沖乾淨拿去回收。']];

// ---- 成長變化:左邊是前一個樣子,右邊是後一個樣子(「找不同」裡的知識型差異)----
ECO.STG = [['🐛', '🦋', '毛毛蟲會變成蝴蝶,中間要先結成蛹。'], ['🥚', '🐥', '小雞是從蛋裡孵出來的。'], ['🌱', '🌳', '小樹苗慢慢長大,會變成大樹。'],
  ['🌸', '🍒', '花謝了以後,會長出果實。'], ['🌰', '🌱', '種子遇到水和溫暖,就會發芽。'], ['🥚', '🐢', '小海龜是從沙灘的蛋裡孵出來的。'], ['🌳', '🍂', '秋天來了,葉子裡的綠色變少,葉子就變黃變紅。']];

// ---- 相似物種大比對:traits 是 [屬於誰('a'或'b'), 特徵];圖不能和特徵矛盾,表情符號不像的就用朋友圖或 SVG ----
// 豆娘(俯視):眼睛分開在兩邊、身體細長、翅膀合在背上
ECO.DAMSEL = '<svg viewBox="0 0 100 100" width="72" height="72" style="vertical-align:middle;border-radius:50%;background:#e3f4ff"><g stroke="#4a3826" stroke-width="2" stroke-linejoin="round"><rect x="47.5" y="36" width="5" height="56" rx="2.5" fill="#3fa7d6"/><path d="M48 50h4M48 62h4M48 74h4"/><ellipse cx="46" cy="60" rx="4" ry="25" transform="rotate(5 46 36)" fill="#fff" fill-opacity=".8"/><ellipse cx="54" cy="60" rx="4" ry="25" transform="rotate(-5 54 36)" fill="#fff" fill-opacity=".8"/><ellipse cx="50" cy="31" rx="5.5" ry="9" fill="#2b86b0"/><rect x="38" y="15" width="24" height="7" rx="3.5" fill="#3fa7d6"/><circle cx="37" cy="18.5" r="6.5" fill="#2b2b38"/><circle cx="63" cy="18.5" r="6.5" fill="#2b2b38"/></g></svg>';
ECO.SIM = [
  { a: { n: '蝴蝶', e: '🦋' }, b: { n: '蛾', e: '🦋', f: 'sepia(.9) saturate(.5) brightness(.8)' }, t: [
    ['a', '休息時翅膀常常合起來豎著'], ['a', '觸角細細的,尖端膨大像小棒子'], ['a', '大多在白天出來活動'], ['a', '身體比較細瘦'],
    ['b', '休息時翅膀常常平平攤開'], ['b', '觸角像羽毛或細線'], ['b', '很多在晚上出來活動'], ['b', '身體比較粗壯、毛茸茸']] },
  { a: { n: '青蛙', e: '🐸' }, b: { n: '蟾蜍', e: '🐸', f: 'sepia(.8) saturate(.6) brightness(.75)' }, t: [
    ['a', '皮膚光滑又濕濕的'], ['a', '後腳又長又有力,很會跳'], ['a', '常常待在水邊'], ['a', '身體比較細瘦'],
    ['b', '皮膚粗粗的,有疙瘩'], ['b', '腿比較短,常常用爬的'], ['b', '眼睛後面有毒腺'], ['b', '身體胖胖的']] },
  { a: { n: '海龜', e: face('turtle', 72) }, b: { n: '陸龜', e: '🐢', f: 'sepia(.7) saturate(1.2) brightness(.8)' }, t: [
    ['a', '四肢像船槳,很會游泳'], ['a', '頭和四肢不能縮進殼裡'], ['a', '殼比較扁,游起來不費力'], ['a', '住在海裡,媽媽要上岸生蛋'],
    ['b', '四肢粗粗的,像大象的腳'], ['b', '遇到危險,頭和腳可以縮進殼裡'], ['b', '殼高高隆起,像圓圓的屋頂'], ['b', '住在陸地上,吃草和葉子']] },
  { a: { n: '海豚', e: '🐬' }, b: { n: '鯊魚', e: '🦈' }, t: [
    ['a', '用肺呼吸,要浮出水面換氣'], ['a', '是哺乳類,寶寶喝媽媽的奶'], ['a', '尾巴上下擺動'], ['a', '頭上有一個噴氣孔'],
    ['b', '用鰓呼吸,不用浮出水面'], ['b', '是魚類,用產卵或胎生的方式生寶寶'], ['b', '尾巴左右擺動'], ['b', '牙齒掉了會再長出新的']] },
  { a: { n: '蜜蜂', e: '🐝' }, b: { n: '虎頭蜂', e: '🐝', f: 'hue-rotate(-25deg) saturate(1.6)' }, t: [
    ['a', '身體圓圓胖胖,有細細的毛'], ['a', '採花蜜和花粉回家'], ['a', '螫人以後,螫針會留在皮膚裡'], ['a', '會把花蜜釀成蜂蜜'],
    ['b', '身體光滑,有橘黃色和黑色的條紋'], ['b', '會捕捉昆蟲,帶回去餵小寶寶'], ['b', '螫針不會斷,可以螫很多次'], ['b', '體型比蜜蜂大']] },
  { a: { n: '麻雀', e: face('mochi', 72) }, b: { n: '白頭翁', e: face('bulbul', 72) }, t: [
    ['a', '臉頰上有一塊黑色的斑點'], ['a', '頭頂是咖啡色的'], ['a', '常常成群在房子附近找東西吃'], ['a', '身體小小的,羽毛是咖啡色'],
    ['b', '後腦勺有一塊白色的羽毛'], ['b', '頭頂是黑色的'], ['b', '很愛吃水果'], ['b', '常常停在樹上唱歌']] },
  { a: { n: '蜻蜓', e: face('jpDragonfly', 72) }, b: { n: '豆娘', e: ECO.DAMSEL }, t: [
    ['a', '休息時翅膀平平攤開'], ['a', '身體比較粗壯'], ['a', '兩顆大眼睛靠得很近'], ['a', '飛得又快又穩'],
    ['b', '休息時翅膀合起來豎在背上'], ['b', '身體細細長長'], ['b', '兩顆眼睛分開在頭的兩邊'], ['b', '飛起來軟軟慢慢的']] }
];

const _eh = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));

/* ---------- 誰不屬於這裡 ---------- */
ECO.roundB = (play, sp, io) => {
  const h = rand(ECO.HAB), n = Math.min(sp.n || 3, 7), size = sp.sm ? 46 : 62, W = 820, H = 380, cross = h.out.map(e => [e, `${ECO.OUT[e]},不屬於${h.n}。`]);
  const pool = [...shuffle(h.bad).slice(0, Math.ceil(n / 2)), ...shuffle(ECO.GEN).slice(0, 1), ...shuffle(cross)], bad = [];
  pool.forEach(b => { if (bad.length < n && !bad.some(x => x[0] === b[0])) bad.push(b); });
  const ok = shuffle(h.ok).concat(shuffle(h.ok)).slice(0, Math.min(10, 6 + Math.floor(n / 2)));      // 同一種可以出現兩三次,畫面比較熱鬧
  const cols = 6, rows = 3, cells = shuffle([...Array(cols * rows).keys()]).slice(0, ok.length + bad.length), items = [];
  [...ok.map(o => ({ e: o[0], nm: o[1], bad: 0 })), ...bad.map(b => ({ e: b[0], fact: b[1], bad: 1 }))].forEach((it, i) => {
    const c = cells[i]; it.x = (c % cols + .5) * W / cols + rnd(-14, 14); it.y = 40 + (Math.floor(c / cols) + .5) * (H - 50) / rows + rnd(-8, 8); items.push(it);
  });
  const found = new Set(), total = bad.length;
  play.insertAdjacentHTML('afterbegin', `<div style="position:absolute;left:102px;top:70px;width:${W}px;height:${H}px;border-radius:18px;overflow:hidden;border:5px solid #5a4a3a">
    <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${h.bg[0]}"/><stop offset="1" stop-color="${h.bg[1]}"/></linearGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#hg)"/><ellipse cx="410" cy="${H}" rx="520" ry="70" fill="#000" opacity=".08"/>
    <text x="16" y="36" font-size="28" font-weight="bold" fill="#3b3226" opacity=".8">${h.n}</text>
    ${items.map(it => `<text x="${it.x}" y="${it.y + size * .33}" font-size="${size}" text-anchor="middle">${it.e}</text>`).join('')}</svg></div>`);
  const svg = play.querySelector('svg');
  svg.onpointerdown = e => {
    if (found.size === total) return;      // 全部找到了:等說明念完的時候亂點,不算失誤
    const [x, y] = svgPoint(svg, e, W, H); let best = null, bd = 1e9;
    items.forEach(it => { const d = Math.hypot(it.x - x, it.y - y); if (d < size * .7 && d < bd && !it.gone) { bd = d; best = it; } });
    if (!best) { if (perfMiss()) SND.soft(); return; }
    if (best.bad) {
      best.gone = 1; found.add(best); SND.pop();
      svg.insertAdjacentHTML('beforeend', `<circle cx="${best.x}" cy="${best.y}" r="${size * .62}" fill="none" stroke="#2ecc71" stroke-width="6"/>`);
      toast(best.fact, 3600); say(best.fact); io.cnt(found.size, total);
      if (found.size === total) { SND.ok(); whenVoiceDone(() => vTimeout(io.win, 600)); }
    } else {
      perfMiss(); SND.soft(); const t = `${best.nm}沒有放錯,這裡本來就有喔。`; toast(t, 2600); say(t);
    }
  };
  io.cnt(0, total); io.say(`這裡是${h.n}。找出${total}個不屬於這裡的東西!`);
  return { hint() {
    const b = items.find(it => it.bad && !it.gone); if (!b) return;
    svg.insertAdjacentHTML('beforeend', `<circle class="hn" cx="${b.x}" cy="${b.y}" r="${size * .8}" fill="none" stroke="#ffb02e" stroke-width="6" stroke-dasharray="8"/>`);
    vTimeout(() => svg.querySelectorAll('.hn').forEach(c => c.remove()), 2000); say('看看橘色圈圈的地方');
  }, items, habitat: h };
};

/* ---------- 相似物種大比對:把特徵配給對的動物 ---------- */
ECO.roundC = (play, sp, io) => {
  const P = rand(ECO.SIM), n = Math.min(sp.n || 3, 7), A = shuffle(P.t.filter(t => t[0] === 'a')), B = shuffle(P.t.filter(t => t[0] === 'b'));
  const na = Math.max(1, Math.min(A.length, Math.floor(n / 2) + (Math.random() < .5 ? n % 2 : 0))), nb = Math.min(B.length, n - na);
  const sel = shuffle([...A.slice(0, na), ...B.slice(0, nb)]).map((t, i) => ({ w: t[0], t: t[1], i })), total = sel.length;
  let pick = null; const got = new Set();
  const card = (k, S) => `<div class="eco-card" data-k="${k}"><div style="display:flex;align-items:center;justify-content:center;gap:14px"><span style="font-size:64px;line-height:72px;${S.f ? 'filter:' + S.f : ''}">${S.e}</span><span style="font-size:34px;font-weight:bold">${zh(S.n)}</span></div><div class="eco-ls" style="margin-top:4px;text-align:left;font-size:19px;min-height:160px"></div></div>`;
  play.insertAdjacentHTML('afterbegin', `<style>.eco-card{position:absolute;top:66px;width:410px;height:292px;box-sizing:border-box;border:5px solid #5a4a3a;border-radius:20px;background:#fff9e8;text-align:center;padding:8px 14px;cursor:pointer;overflow:hidden}
    .eco-card.on{border-color:#ff9f1c;background:#fff1c9}.eco-chips{position:absolute;left:30px;right:30px;top:374px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
    .eco-chip{font-size:19px;padding:4px 12px;border-radius:30px;border:4px solid #8a6d3b;background:#fff;cursor:pointer}.eco-chip.sel{background:#ffd54f;border-color:#e08e00}.eco-chip.no{animation:ecoshake .35s}
    @keyframes ecoshake{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}</style>
    <div id="ecoA">${card('a', P.a).replace('class="eco-card"', 'class="eco-card" style="left:60px"')}</div><div id="ecoB">${card('b', P.b).replace('class="eco-card"', 'class="eco-card" style="left:554px"')}</div>
    <div style="position:absolute;left:468px;top:190px;width:88px;text-align:center;font-size:38px;font-weight:bold;color:#c0392b">VS</div>
    <div class="eco-chips">${sel.map(s => `<div class="eco-chip" data-i="${s.i}">${zh(s.t)}</div>`).join('')}</div>`);
  const chips = [...play.querySelectorAll('.eco-chip')], cards = [...play.querySelectorAll('.eco-card')];
  const choose = c => { chips.forEach(x => x.classList.remove('sel')); if (c && !c.dataset.done) { c.classList.add('sel'); pick = sel[+c.dataset.i]; } else pick = null; };
  chips.forEach(c => c.onclick = () => { SND.soft(); choose(c); if (pick) say(pick.t); });
  cards.forEach(cd => cd.onclick = () => {
    if (!pick) { toast('先點一個特徵,再點動物'); return; }
    const k = cd.dataset.k, S = P[k], chip = chips[pick.i];
    if (pick.w === k) {
      const line = `${S.n}${pick.t}。`; got.add(pick.i); chip.dataset.done = 1; chip.remove();
      cd.querySelector('.eco-ls').insertAdjacentHTML('beforeend', `<div>✅ ${zh(pick.t)}</div>`);
      SND.pop(); say(line); toast(line, 3200); pick = null; io.cnt(got.size, total);
      if (got.size === total) { SND.ok(); whenVoiceDone(() => vTimeout(io.win, 600)); }
    } else {
      perfMiss(); SND.soft(); chip.classList.remove('no'); void chip.offsetWidth; chip.classList.add('no');
      const line = `「${pick.t}」不是${S.n}的特色,再想一想!`; toast(line, 2600); say(line);
    }
  });
  io.cnt(0, total); io.say(`${P.a.n}和${P.b.n}長得很像。先點一個特徵,再點牠是誰的!`);
  return { hint() {
    const s = sel.find(x => !got.has(x.i)); if (!s) return; const k = s.w, cd = cards.find(c => c.dataset.k === k);
    cd.classList.add('on'); vTimeout(() => cd.classList.remove('on'), 2000); chips[s.i].classList.add('sel'); pick = s; say(`「${s.t}」是${P[k].n}喔,點點看橘色框框`);
  }, pair: P, sel };
};
