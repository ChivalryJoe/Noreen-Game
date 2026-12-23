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


/* ===== 第 13~18 關「物種鑑定員」:看的次數有限,先決定看哪個部位,再用證據判斷是哪一種 =====
   OB.SP[代號] = { n 名字, f 朋友圖(可以沒有), v 每個部位的樣子(照關卡 parts 的順序), know 鑑定完的說明, inv 外來種 }
   關卡 = { ob, t, parts: [[部位, { 樣子代號: [圖鑑的文字, 圖] }]], cases: [{ c 候選, hide: { 第幾個部位: 看不到的原因 }, max 能看幾次 }], snd 有叫聲, act 要選做法 }
   判斷只看「看過的部位」:還有別種也符合就是證據不足,猜對也不算,所以亂猜拿不到第 3 顆星。 */
const OB = {};
OB.pic = d => d.startsWith('<svg') ? d : `<svg viewBox="0 0 100 100" width="84" height="84" style="background:#eaf6ff;border-radius:12px"><g fill="none" stroke="#4a3826" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${d}</g></svg>`;
OB.rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

// ---- 圖:同一個部位只畫要比的特徵,其他地方畫成一樣,不會從圖上別的地方看出答案 ----
OB.D = {
  head: '<ellipse cx="50" cy="82" rx="15" ry="12" fill="#b99a73"/>',
  six: '<path d="M42 40 20 26M42 48H16M42 56 20 74M58 40 80 26M58 48H84M58 56 80 74"/><ellipse cx="50" cy="70" rx="10" ry="22" fill="#c9ad86"/><circle cx="50" cy="46" r="12" fill="#b99a73"/><circle cx="50" cy="25" r="9" fill="#c9ad86"/>',
  shell: '<path d="M14 48Q22 20 50 20T86 48Q80 78 50 80 20 78 14 48Z" fill="#a9b08a"/>',
  blob: '<path d="M30 30Q50 12 70 30 78 52 50 56 22 52 30 30Z" fill="#8a6a4a" stroke="none"/>',
  toe: '<path d="M0 0H100V100H0Z" fill="#e6d3b3" stroke="none"/><ellipse cx="50" cy="62" rx="22" ry="27" fill="#8a6a4a" stroke="none"/>',
  dome: '<path d="M10 80Q10 24 50 24T90 80Z" fill="#a7a7a7"/>',
  toad: '<path d="M0 100V52Q14 24 44 26 78 26 100 48V100Z" fill="#b08d63"/>',
  eye: '<circle cx="34" cy="50" r="13" fill="#e8b64c"/><ellipse cx="34" cy="50" rx="8" ry="4" fill="#2b2b38"/>'
};
OB.wing = (col, d) => `<path d="M66 10Q10 14 10 54T66 94Z" fill="${col}"/><path d="M66 10Q90 14 94 40M66 94Q88 90 94 68" stroke-dasharray="4 7" opacity=".5"/>${d}`;      // 只畫左邊的翅鞘,接縫在 x = 66
OB.dots = (A, r, col = '#2b2b38') => A.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="none"/>`).join('');

// ---- 物種 ----
OB.SP = {
  butterfly: { n: '蝴蝶', f: 'butterfly', v: ['club', 'apart', 'up', 'six'], know: '蝴蝶的觸角細長,尖端膨大,像小棒子。這比翅膀的顏色可靠得多。休息時,大多會把翅膀合起來。' },
  moth: { n: '蛾', v: ['feather', 'apart', 'flat', 'six'], know: '蛾的觸角大多像羽毛或細線,尖端不會膨大。休息時,翅膀大多平放,或是像屋頂一樣蓋在背上。有些蛾也很鮮豔,有些白天也會活動,所以顏色和時間都不能當證據。' },
  dragonfly: { n: '蜻蜓', f: 'jpDragonfly', v: ['hair', 'meet', 'flat', 'six'], know: '蜻蜓的兩顆複眼很大,大多在頭頂靠在一起。休息時,翅膀大多平平攤開。' },
  damselfly: { n: '豆娘', v: ['hair', 'apart', 'up', 'six'], know: '豆娘的兩顆複眼分得[˙ㄉㄜ]很開。休息時,翅膀大多收在背上,不過也有少數[ㄕㄨˋ]種類會張開,所以最好多看一個特徵。' },

  threeSpot: { n: '三點蟹', f: 'dot', v: ['three', 'spine', 'bare', 'paddle', 'ten'], know: '三點蟹正式的名字是紅星梭子蟹。殼的後半部有三個紅斑,殼的兩側各有一根長刺。最後一對腳像槳,很會游泳。' },
  crossCrab: { n: '花蟹', v: ['cross', 'blunt', 'bare', 'paddle', 'ten'], know: '花蟹的殼上有紅褐色的條紋,中間大多有一個淺色的十字。牠也是梭子蟹家族的成員,最後一對腳像槳。' },
  mudCrab: { n: '紅蟳[ㄒㄩㄣˊ]', v: ['plain', 'blunt', 'bare', 'paddle', 'ten'], know: '紅蟳[ㄒㄩㄣˊ]和三點蟹同樣屬於梭子蟹科,所以最後一對腳也像槳。只看腳分不出來,要看殼上的紅斑或兩側的長刺。' },
  mitten: { n: '毛蟹', v: ['plain', 'blunt', 'hairy', 'point', 'ten'], know: '毛蟹的大螯上有一大片濃密的絨毛。牠平常住在溪流裡,到了秋天,會順著河水往下游走,到海口去繁殖。' },

  seven: { n: '七星瓢蟲', f: 'ladybug', v: ['s7', 'red', 'shiny', 'aphid', 'six'], know: '左右翅鞘各有 3 個黑點,正中間還有 1 個是兩邊共用的,3 + 3 + 1 = 7。牠會吃蚜蟲,是農夫的好幫手。' },
  sixBar: { n: '六條瓢蟲', v: ['wave', 'red', 'shiny', 'aphid', 'six'], know: '六條瓢蟲的翅鞘上,大多有黑色的波浪橫紋。不過牠的花紋變化很多,有的幾乎全黑,連專家也要小心比對。牠也吃蚜蟲。' },
  redTwo: { n: '赤星瓢蟲', v: ['r2', 'black', 'shiny', 'aphid', 'six'], know: '赤星瓢蟲的翅鞘是黑色的,左右大多各有一個大紅斑,1 + 1 = 2。牠也會吃蚜蟲。' },
  yellow: { n: '黃瓢蟲', v: ['none', 'yel', 'shiny', 'mildew', 'six'], know: '黃瓢蟲的翅鞘是黃色的,沒有斑點。牠不吃蚜蟲,而是吃長在葉子上的白粉菌。白粉菌會讓植物生病。' },
  s28: { n: '茄二十八星瓢蟲', v: ['s28', 'red', 'fuzzy', 'leaf', 'six'], know: '左右翅鞘各有 14 個黑點,14 + 14 = 28。翅鞘上有短毛,看起來不太亮。牠吃茄子、馬鈴薯這類植物的葉子,所以農夫很傷腦筋。' },

  leopardCat: { n: '石虎', f: 'leopardCat', v: ['paw', 'no', 'none', 'dir'], know: '貓科動物走路時會把爪子收起來,所以腳印上大多沒有爪痕。家貓也是這樣,所以在野外只靠腳印還不夠,研究人員會用自動相機拍下身上的花紋來確認。' },
  dog: { n: '狗', f: 'dogTaiwan', v: ['paw', 'claw', 'none', 'dir'], know: '狗的爪子不能收起來,所以腳印的趾頭前面,常常留下爪痕。石虎和狗的腳印都有四個趾頭,最好的線索就是爪痕。' },
  muntjac: { n: '山羌', f: 'muntjac', v: ['hoof2', 'no', 'none', 'dir'], know: '山羌的腳印是兩瓣的小蹄印,只有 3 公分左右。牠後面的懸蹄位置比較高,平常走路時,大多不會印在地上。' },
  boar: { n: '野豬', f: 'wildBoar', v: ['hoof2', 'no', 'dew', 'dir'], know: '野豬也有兩瓣的蹄印,可是後面常常多出兩個小印子,那是懸蹄。山羌和野豬,就要靠這裡分辨。' },
  egret: { n: '小白鷺', f: 'egret', v: ['bird3', 'claw', 'hind', 'dir'], know: '小白鷺有三根趾頭向前,還有一根長長的趾頭向後,趾頭之間沒有像鴨子那樣的蹼。' },
  duck: { n: '鴨子', f: 'duck', v: ['web', 'claw', 'none', 'dir'], know: '鴨子向前的三根趾頭中間有蹼,像一把小扇子。向後的趾頭很小,常常不會印在地上。' },

  barbet: { n: '五色鳥', f: 'barbet', v: ['day', 'low', 'knock', 'talk'], call: ['C', [0, .45, .9, 1.35]] },
  cicada: { n: '蟬', f: 'jpCicada', v: ['day', 'high', 'long', 'talk'], call: ['A', [0, .42, .84, 1.26]] },
  cricket: { n: '蟋蟀', v: ['night', 'high', 'long', 'talk'], call: ['G', [0, .33, .66, .99, 1.32]] },
  owl: { n: '領角鴞', f: 'owl', v: ['night', 'low', 'one', 'talk'], call: ['C', [0]] },
  sparrow: { n: '麻雀', f: 'mochi', v: ['day', 'high', 'chirp', 'talk'], call: ['G', [0, .4, 1.1]] },

  spotFrog: { n: '斑腿樹蛙', inv: 1, v: ['pad', 'dots', 'soft', 'none', 'brown'], know: '斑腿樹蛙是外來種,大腿內側是黑底白點。牠 2006 年在台中被發現,後來擴散到很多縣市,會和長得很像的布氏樹蛙競爭。' },
  netFrog: { n: '布氏樹蛙', v: ['pad', 'net', 'soft', 'none', 'brown'], know: '布氏樹蛙是台灣原生種,大腿內側是白底黑網。背上的花紋兩種都可能有,所以要看大腿。叫聲也不同:牠是一下一下的「答、答、答」。' },
  blackToad: { n: '黑眶[ㄎㄨㄤ]蟾蜍', v: ['bare', 'plain', 'ridge', 'long', 'brown'], know: '黑眶[ㄎㄨㄤ]蟾蜍是台灣原生種,眼睛周圍有黑色的稜線,像戴了黑框眼鏡。牠常常出現在平地的農田和校園。' },
  mtToad: { n: '盤古蟾蜍', v: ['bare', 'plain', 'soft', 'long', 'brown'], know: '盤古蟾蜍是台灣特有種,全世界只有台灣有。牠也有長橢圓形的毒腺,外側是黑色的,但是頭上沒有黑色的稜線。' },
  caneToad: { n: '海蟾蜍', inv: 1, v: ['bare', 'plain', 'soft', 'tri', 'brown'], know: '海蟾蜍原本住在中南美洲,2021 年在南投草屯被發現。牠眼睛後面的毒腺是大大的三角形,一直伸到肩膀,毒液很多,貓狗咬到會有危險。' }
};

// ---- 做法(第 18 關)----
OB.ACT = ['拍照,記下時間和地點,請大人幫忙通報', '拍照看看就好,讓牠留在原地', '抓回家養', '帶到別的池塘放生'];
OB.NOACT = {
  inv: ['', '牠是外來種,會影響原生的動物。留下照片、時間和地點,通報以後,專業的人才能去處理。', '不要自己抓。毒液、認錯種類都是問題,而且有害的外來種不能隨便飼養。', '換地方放生,等於幫外來種擴散到新的地方。'],
  nat: ['牠是台灣原生種,本來就住在這裡,不必當成外來種通報。', '', '野生動物屬於野外,看看牠、拍張照就好。', '牠本來就住在這裡,換了地方不一定活得[˙ㄉㄜ]下去。']
};

// ---- 關卡 ----
OB.RULES = ['每一隻都鑑定出來', '選錯和多看的次數,合計不超過 2 次', '沒有選錯,也沒有多看'];
OB.LV = [
  { t: '先找有差別的部位,再決定要看哪裡', parts: [
    ['觸角', { club: ['細長,尖端膨大', OB.D.head + '<path d="M44 72 24 22M56 72 76 22"/><ellipse cx="23" cy="20" rx="6" ry="11" transform="rotate(-20 23 20)" fill="#4a3826"/><ellipse cx="77" cy="20" rx="6" ry="11" transform="rotate(20 77 20)" fill="#4a3826"/>'],
      feather: ['大多像羽毛或細線', OB.D.head + '<path d="M44 72Q36 40 20 14M56 72Q64 40 80 14"/>' + OB.rep(7, i => { const x = 40 - i * 2.8, y = 60 - i * 7; return `<path stroke-width="2.5" d="M${x} ${y}l-13 -5M${x} ${y}l9 -9M${100 - x} ${y}l13 -5M${100 - x} ${y}l-9 -9"/>`; })],
      hair: ['很短,像細毛', OB.D.head + '<path stroke-width="2" d="M45 71 40 60M55 71 60 60"/>'] }],
    ['眼睛', { apart: ['分開在頭的兩邊', '<rect x="26" y="40" width="48" height="22" rx="11" fill="#c9ad86"/><circle cx="20" cy="51" r="15" fill="#4b8f6a"/><circle cx="80" cy="51" r="15" fill="#4b8f6a"/>'],
      meet: ['很大,大多靠在一起', '<ellipse cx="50" cy="70" rx="24" ry="14" fill="#c9ad86"/><circle cx="27" cy="48" r="23" fill="#4b8f6a"/><circle cx="73" cy="48" r="23" fill="#4b8f6a"/>'] }],
    ['休息的姿勢', { up: ['翅膀大多合起來', '<path d="M34 72Q30 22 84 14 92 48 44 73Z" fill="#cfe3f2"/><path d="M38 72Q42 34 88 28 88 58 46 74Z" fill="#e6f1f9"/><path d="M20 76 88 80" stroke-width="8"/><circle cx="17" cy="75" r="8" fill="#b99a73"/>'],
      flat: ['翅膀大多不合起來', '<path d="M48 40Q10 14 6 32 6 48 48 48ZM52 40Q90 14 94 32 94 48 52 48ZM48 50Q8 52 14 70 24 80 48 56ZM52 50Q92 52 86 70 76 80 52 56Z" fill="#cfe3f2"/><path d="M50 32V90" stroke-width="8"/><circle cx="50" cy="26" r="8" fill="#b99a73"/>'] }],
    ['身體和腳', { six: ['三段身體,六隻腳', OB.D.six] }]],
    cases: [{ c: ['butterfly', 'moth'], max: 1 }, { c: ['dragonfly', 'damselfly'], max: 1 }, { c: ['butterfly', 'moth', 'dragonfly', 'damselfly'], max: 2 }] },
  { t: '有的部位被遮住了,要換別的線索', parts: [
    ['殼上的花紋', { three: ['後面有三個紅斑', OB.D.shell + '<g fill="#c0392b" stroke="#f6e7c8"><circle cx="28" cy="58" r="7"/><circle cx="50" cy="64" r="7"/><circle cx="72" cy="58" r="7"/></g>'],
      cross: ['紅條紋和十字', OB.D.shell + '<path d="M26 34Q20 52 30 70M74 34Q80 52 70 70M38 27Q32 50 40 76M62 27Q68 50 60 76" stroke="#a5452f" stroke-width="6"/><path d="M50 32V62M40 44H60" stroke="#fff6df" stroke-width="7"/>'], plain: ['沒有明顯的花紋', OB.D.shell] }],
    ['殼的兩側', { spine: ['左右各一根長刺', '<path d="M2 50 24 40Q34 24 50 24T76 40L98 50 78 58Q68 78 50 78T22 58Z" fill="#a9b08a"/>'], blunt: ['沒有長刺', '<path d="M18 50l6 -9 4 -1 3 -8 6 -1Q50 22 63 31l6 1 3 8 4 1 6 9Q74 78 50 78T18 50Z" fill="#a9b08a"/>'] }],
    ['大螯', { bare: ['沒有絨毛', '<path d="M10 78Q20 46 48 40 56 14 84 10 70 26 72 36 84 30 92 32 88 58 62 66 40 74 22 92Z" fill="#a9b08a"/>'],
      hairy: ['有一大片絨毛', '<path d="M10 78Q20 46 48 40 56 14 84 10 70 26 72 36 84 30 92 32 88 58 62 66 40 74 22 92Z" fill="#a9b08a"/>' + OB.rep(24, i => `<path stroke="#5a3d22" stroke-width="3.5" d="M${26 + i % 8 * 5.5} ${50 + Math.floor(i / 8) * 9 - i % 8 * 1.5}l-5 12"/>`)] }],
    ['最後一對腳', { paddle: ['扁扁的,像槳', '<path d="M8 20 34 34 50 54" stroke-width="13" stroke="#4a3826"/><path d="M8 20 34 34 50 54" stroke-width="8" stroke="#a9b08a"/><ellipse cx="68" cy="72" rx="25" ry="14" transform="rotate(42 68 72)" fill="#a9b08a"/>'],
      point: ['細長,末端尖尖的', '<path d="M8 20 40 30 62 58" stroke-width="13" stroke="#4a3826"/><path d="M8 20 40 30 62 58" stroke-width="8" stroke="#a9b08a"/><path d="M57 60 67 55 88 94Z" fill="#a9b08a"/>'] }],
    ['腳的數量', { ten: ['連大螯共十隻', '<path d="M32 40 12 14M28 48 6 40M28 54 6 58M30 60 10 76M36 66 22 90M68 40 88 14M72 48 94 40M72 54 94 58M70 60 90 76M64 66 78 90"/><ellipse cx="50" cy="52" rx="25" ry="18" fill="#a9b08a"/>'] }]],
    cases: [{ c: ['threeSpot', 'mudCrab'], max: 1 }, { c: ['threeSpot', 'mudCrab', 'mitten'], hide: { 0: '殼上蓋滿泥巴' }, max: 2 }, { c: ['threeSpot', 'crossCrab', 'mudCrab', 'mitten'], hide: { 2: '大螯藏在石縫裡' }, max: 2 }] },
  { t: '瓢蟲只看得到左邊的翅鞘,要算出全部的星數[ㄕㄨˋ]', parts: [
    ['左邊翅鞘', { s7: ['全部共 7 個黑點', OB.wing('#e8613a', OB.dots([[66, 22], [40, 32], [26, 58], [48, 68]], 8))],
      wave: ['大多是黑色波浪紋', OB.wing('#e8613a', '<path d="M66 32 52 26 40 38 26 30M66 60 52 52 38 64 16 56" stroke="#2b2b38" stroke-width="7"/>' + OB.dots([[48, 80]], 6))], r2: ['全部共 2 個紅斑', OB.wing('#3a3a42', '<ellipse cx="38" cy="50" rx="15" ry="12" fill="#e8442a" stroke="none"/>')],
      none: ['沒有斑點', OB.wing('#f5cf3a', '')], s28: ['全部共 28 個黑點', OB.wing('#e8823a', OB.dots([[56, 20], [42, 24], [28, 32], [58, 36], [45, 38], [32, 44], [19, 48], [57, 52], [44, 55], [30, 60], [18, 64], [56, 70], [42, 74], [56, 85]], 4.2))] }],
    ['底色', { red: ['橘色到紅色', '<path d="M18 50Q16 18 50 16T84 48 52 86 18 50Z" fill="#e8613a"/>'], black: ['黑色', '<path d="M18 50Q16 18 50 16T84 48 52 86 18 50Z" fill="#3a3a42"/>'], yel: ['黃色', '<path d="M18 50Q16 18 50 16T84 48 52 86 18 50Z" fill="#f5cf3a"/>'] }],
    ['翅鞘表面', { shiny: ['光滑發亮', OB.D.dome + '<path d="M26 56Q30 38 48 34" stroke="#fff" stroke-width="8"/>'], fuzzy: ['有短毛,不太亮', OB.D.dome + OB.rep(9, i => { const a = Math.PI * (i + 1) / 10, x = 50 - 39 * Math.cos(a), y = 78 - 53 * Math.sin(a); return `<path stroke-width="2.5" d="M${x} ${y}l${-9 * Math.cos(a)} ${-11 * Math.sin(a)}"/>`; }) + OB.rep(12, i => `<path stroke-width="2.5" d="M${26 + i % 4 * 15} ${50 + Math.floor(i / 4) * 11}l3 -7"/>`)] }],
    ['正在吃什麼', { aphid: ['蚜蟲', '<path d="M50 96V8" stroke="#5a9e4f" stroke-width="8"/>' + [[36, 24], [64, 36], [35, 50], [65, 62], [36, 76]].map(([x, y]) => `<path stroke-width="2" d="M${x - 8} ${y + 7}l-4 6M${x + 8} ${y + 7}l4 6M${x - 3} ${y - 8}l-4 -7M${x + 3} ${y - 8}l4 -7"/><ellipse cx="${x}" cy="${y}" rx="11" ry="8" fill="#b7dd6b"/>`).join('')],
      mildew: ['葉子上的白粉菌', '<path d="M50 94Q6 60 50 6 94 60 50 94Z" fill="#7bbf5e"/><path d="M50 94V20"/><g fill="#fff" stroke="none"><circle cx="38" cy="46" r="9"/><circle cx="62" cy="40" r="7"/><circle cx="60" cy="64" r="10"/><circle cx="40" cy="70" r="6"/></g>'],
      leaf: ['葉子', '<path d="M50 94Q6 60 50 6 94 60 50 94Z" fill="#7bbf5e"/><path d="M50 94V20"/><g fill="#eaf6ff" stroke-width="2"><ellipse cx="36" cy="50" rx="8" ry="11"/><ellipse cx="63" cy="42" rx="7" ry="9"/><ellipse cx="62" cy="68" rx="8" ry="6"/></g>'] }],
    ['腳', { six: ['六隻腳', OB.D.six] }]],
    cases: [{ c: ['seven', 's28'], max: 1 }, { c: ['seven', 'redTwo', 's28'], hide: { 0: '翅鞘被葉子擋住' }, max: 2 }, { c: ['seven', 'sixBar', 'redTwo', 'yellow', 's28'], max: 1 }] },
  { t: '泥地上的腳印:先分大類,再看細節', parts: [
    ['腳印的形狀', { paw: ['肉墊加四個趾頭', ECODB.footSVG('paw', 84)], hoof2: ['兩瓣的蹄印', ECODB.footSVG('hoof2', 84)], bird3: ['三根趾頭往前張開', ECODB.footSVG('bird3', 84)], web: ['趾頭中間有蹼', ECODB.footSVG('web', 84)] }],
    ['前面的爪痕', { claw: ['大多有尖尖的爪痕', OB.D.toe + '<path d="M40 30 50 3 60 30Z" fill="#5a3d22" stroke="none"/>'], no: ['大多沒有爪痕', OB.D.toe] }],
    ['腳印的後面', { none: ['大多沒有別的印子', OB.D.blob], dew: ['多兩個小印子', OB.D.blob + '<g fill="#8a6a4a" stroke="none"><ellipse cx="32" cy="78" rx="7" ry="10"/><ellipse cx="68" cy="78" rx="7" ry="10"/></g>'], hind: ['一根長長的趾頭', OB.D.blob + '<path d="M50 56V94" stroke="#8a6a4a" stroke-width="8"/>'] }],
    ['腳印的方向', { dir: ['只知道往哪裡走', '<g fill="#8a6a4a" stroke="none"><ellipse cx="22" cy="82" rx="8" ry="10"/><ellipse cx="42" cy="62" rx="8" ry="10"/><ellipse cx="40" cy="34" rx="8" ry="10"/></g><path d="M72 86V22M58 38 72 20 86 38" stroke="#e08e00" stroke-width="6"/>'] }]],
    cases: [{ c: ['leopardCat', 'dog', 'muntjac'], max: 2 }, { c: ['leopardCat', 'dog', 'boar', 'egret'], hide: { 0: '中間糊掉了,看不出形狀' }, max: 2 }, { c: ['leopardCat', 'dog', 'muntjac', 'boar', 'egret', 'duck'], max: 2 }] },
  { t: '聽聲辨認:時間、音高、節奏都是線索', snd: 1, parts: [
    ['什麼時候叫', { day: ['大多在白天', '<path d="M50 8V20M50 80V92M8 50H20M80 50H92M20 20l9 9M71 71l9 9M80 20l-9 9M29 71l-9 9" stroke="#e08e00" stroke-width="5"/><circle cx="50" cy="50" r="20" fill="#ffd54f"/>'], night: ['大多在晚上', '<path d="M0 0H100V100H0Z" fill="#2f3f6b" stroke="none"/><path d="M62 18A34 34 0 1 0 84 66 28 28 0 0 1 62 18Z" fill="#ffe9a0" stroke="none"/><g fill="#fff" stroke="none"><circle cx="24" cy="22" r="3"/><circle cx="82" cy="30" r="3"/></g>'] }],
    ['聲音的高低', { high: ['比較高、比較尖', OB.rep(5, i => `<path opacity=".35" d="M10 ${18 + i * 16}H90"/>`) + '<path d="M24 26V8M18 14 24 6 30 14" stroke="#e08e00"/><circle cx="58" cy="18" r="11" fill="#e8613a"/>'], low: ['比較低沉', OB.rep(5, i => `<path opacity=".35" d="M10 ${18 + i * 16}H90"/>`) + '<path d="M24 74V92M18 86 24 94 30 86" stroke="#e08e00"/><circle cx="58" cy="82" r="11" fill="#3b82c4"/>'] }],
    ['節奏', { knock: ['一下一下,像在敲東西', '<path d="M6 82H94" opacity=".4"/>' + OB.rep(6, i => `<path d="M${14 + i * 14.5} 82V36" stroke="#e8613a" stroke-width="7"/>`)], long: ['密密的,連續叫很久', '<path d="M6 82H94" opacity=".4"/><path stroke="#e8613a" stroke-width="4" d="M6 50' + OB.rep(15, i => `l3 ${i % 2 ? 22 : -22}l3 ${i % 2 ? -22 : 22}`) + '"/>'],
      one: ['一聲,隔很久再一聲', '<path d="M6 82H94" opacity=".4"/><path d="M10 82Q18 24 28 82Z" fill="#e8613a"/><path d="M36 60H84" stroke-dasharray="2 9"/><path d="M88 82Q92 50 94 48" stroke="#e8613a"/>'], chirp: ['短短的,兩三聲一組', '<path d="M6 82H94" opacity=".4"/>' + [12, 20, 50, 58, 66, 88].map(x => `<path d="M${x} 70 ${x + 4} 44" stroke="#e8613a" stroke-width="5"/>`).join('')] }],
    ['為什麼要叫', { talk: ['把訊息告訴同類', '<path d="M12 20H88V66H46L30 84V66H12Z" fill="#fff"/><g fill="#4a3826" stroke="none"><circle cx="32" cy="43" r="5"/><circle cx="50" cy="43" r="5"/><circle cx="68" cy="43" r="5"/></g>'] }]],
    cases: [{ c: ['cicada', 'cricket'], max: 1 }, { c: ['barbet', 'cicada', 'owl'], hide: { 2: '風聲太大,聽不出節奏' }, max: 2 }, { c: ['barbet', 'cicada', 'cricket', 'owl', 'sparrow'], max: 2 }] },
  { t: '入侵者調[ㄉㄧㄠˋ]查:認出外來種,再選正確的做法', act: 1, parts: [
    ['指尖', { pad: ['有圓圓的吸盤', '<path d="M50 96V70M50 70 20 34M50 70 50 28M50 70 80 34" stroke="#8a6a4a" stroke-width="9"/><g fill="#c9ad86"><circle cx="18" cy="30" r="12"/><circle cx="50" cy="20" r="12"/><circle cx="82" cy="30" r="12"/></g>'], bare: ['沒有吸盤', '<path d="M50 96V70M50 70 20 30M50 70 50 18M50 70 80 30" stroke="#8a6a4a" stroke-width="9"/>'] }],
    ['大腿內側', { dots: ['黑底白點', '<rect x="8" y="22" width="84" height="56" rx="26" fill="#2b2b38"/>' + OB.dots([[24, 40], [38, 34], [54, 38], [70, 34], [80, 48], [30, 56], [46, 52], [62, 54], [74, 64], [40, 68], [56, 68], [20, 54]], 4.5, '#fff')],
      net: ['白底黑網', '<rect x="8" y="22" width="84" height="56" rx="26" fill="#fff"/><path stroke="#2b2b38" stroke-width="2.5" d="M26 24 38 40 30 56 42 76M46 23 58 38 48 56 62 77M68 23 78 42 68 58 78 74M10 44 38 40 58 38 78 42 91 40M12 60 30 56 48 56 68 58 90 60"/>'], plain: ['沒有網紋', '<rect x="8" y="22" width="84" height="56" rx="26" fill="#c9ad86"/>'] }],
    ['眼睛周圍', { ridge: ['有黑色的稜線', OB.D.toad + '<path d="M6 62Q14 32 36 32T62 50" stroke="#111" stroke-width="8"/>' + OB.D.eye], soft: ['沒有黑色稜線', OB.D.toad + OB.D.eye] }],
    ['眼睛後面', { none: ['沒有大毒腺', OB.D.toad + OB.D.eye], long: ['長橢圓形的毒腺', OB.D.toad + OB.D.eye + '<ellipse cx="68" cy="50" rx="16" ry="6" transform="rotate(12 68 50)" fill="#7d5a36"/>'], tri: ['三角形,到肩膀', OB.D.toad + OB.D.eye + '<path d="M50 42 98 46 92 86Z" fill="#7d5a36"/>'] }],
    ['身體的顏色', { brown: ['褐色,深淺會變', '<g stroke="none"><path d="M8 20H36V80H8Z" fill="#d9c09a"/><path d="M36 20H64V80H36Z" fill="#a98255"/><path d="M64 20H92V80H64Z" fill="#6b4a2e"/></g>'] }]],
    cases: [{ c: ['spotFrog', 'netFrog', 'blackToad'], max: 1 }, { c: ['blackToad', 'mtToad', 'caneToad'], max: 2 }, { c: ['spotFrog', 'netFrog', 'blackToad', 'mtToad', 'caneToad'], max: 2 }] }
].map(L => Object.assign(L, { ob: 1, rules: OB.RULES }));
MG_NEW.diff = MGL.diff.length + 1;
MG_CH.diff = [{ n: '找不同和比一比', em: '🔍', k: MGL.diff.length }, { n: '物種鑑定員', em: '🔬', k: OB.LV.length }];
MGL.diff.push(...OB.LV);

// ---- 規則(不碰畫面;p 是第幾個部位)----
OB.v = (c, p) => OB.SP[c].v[p];
OB.open = (L, q) => L.parts.map((_, i) => i).filter(i => !(q.hide && q.hide[i]));      // 這一隻看得到的部位
OB.fit = (cs, a, seen) => cs.filter(c => seen.every(p => OB.v(c, p) === OB.v(a, p)));      // 看過這些部位以後,還有誰符合
OB.split = (cs, p) => Object.values(cs.reduce((g, c) => { (g[OB.v(c, p)] = g[OB.v(c, p)] || []).push(c); return g; }, {}));
OB.after = (cs, ps, p) => Math.max(...OB.split(cs, p).map(g => OB.depth(g, ps.filter(x => x !== p))));      // 先看 p,最壞還要再看幾次
OB.depth = (cs, ps) => cs.length < 2 ? 0 : 1 + Math.min(Infinity, ...ps.filter(p => OB.split(cs, p).length > 1).map(p => OB.after(cs, ps, p)));      // 一定分得出來最少要看幾次
OB.best = (cs, ps) => ps.slice().sort((a, b) => OB.after(cs, ps, a) - OB.after(cs, ps, b))[0];
OB.judge = (cs, a, seen, c) => {      // 判斷是 c:none 還沒看、bad 有部位對不起來、more 還有別種也符合、ok
  if (!seen.length) return { k: 'none' };
  const p = seen.find(x => OB.v(c, x) !== OB.v(a, x)); if (p != null) return { k: 'bad', p };
  const rest = OB.fit(cs, a, seen).filter(x => x !== c); return rest.length ? { k: 'more', rest } : { k: 'ok' };
};
OB.rival = (cs, a, ps) => cs.filter(c => c !== a).sort((x, y) => ps.filter(p => OB.v(x, p) !== OB.v(a, p)).length - ps.filter(p => OB.v(y, p) !== OB.v(a, p)).length)[0];      // 最像的那一種
OB.prove = (a, b, seen, p) => OB.v(a, p) === OB.v(b, p) ? 'same' : seen.includes(p) ? 'ok' : 'unseen';
OB.right = a => OB.SP[a].inv ? 0 : 1;      // 正確的做法
OB.deal = L => { for (;;) {      // 每一隻的答案:不重複;第 18 關一定有外來種,也有原生種
  const A = L.cases.map(q => rand(q.c)); if (new Set(A).size === A.length && (!L.act || new Set(A.map(OB.right)).size === 2)) return A;
} };

// ---- 畫面 ----
OB.CSS = `<style>.ob *{box-sizing:border-box}.ob button{font:inherit;color:inherit;cursor:pointer;padding:2px}.ob>*{position:absolute;border-radius:14px}
  .ob .obm{left:16px;top:2px;width:992px;height:82px;background:#fff9e8;border:4px solid #8a6d3b;padding:0 14px;display:flex;align-items:center;font-size:22px;line-height:1.35}
  .ob .obq{left:16px;top:90px;width:160px;background:#5a4a3a;color:#fff;border:4px solid #3b3226;font-size:22px;text-align:center}
  .ob .obt{top:90px;background:#fff;border:4px solid #8a6d3b;font-size:19px;text-align:center;line-height:1.2;overflow:hidden}.ob .obt.un{background:#ffe9a0}.ob .obt.hid{background:#ddd5c8}
  .ob .obc{left:16px;width:160px;background:#ffd98a;border:4px solid #e08e00;font-size:20px;font-weight:bold;line-height:1.2}
  .ob .obv{background:#fff;border:2px solid #d8c7a2;font-size:19px;line-height:1.2;display:flex;align-items:center;justify-content:center;text-align:center;padding:0 4px}
  .ob .dim{opacity:.25}.ob .hl,.ob .obh{box-shadow:0 0 0 5px #ff9f1c,0 0 16px #ff9f1c}
  .ob .obk{left:16px;width:992px;background:#fff9e8;border:4px solid #8a6d3b;padding:14px 20px}.ob .obk p{margin:0;font-size:23px;line-height:1.5}
  .ob .oba{position:absolute;width:466px;height:120px;border-radius:16px;border:4px solid #e08e00;background:#ffe9a0;font-size:22px;line-height:1.3}</style>`;
OB.play = (play, done, loc, Ls) => {
  const L = Ls[0], P = L.parts, ans = OB.deal(L), W = 832 / P.length, TH = P.length > 4 ? 166 : 142, Y = TH + 96; let r = 0, seen = [], left = L.cases[0].max, slips = 0, phase = 'look', arm = -1, over = false, tm = 0, text = '';
  const nm = c => OB.SP[c].n, val = (c, p) => P[p][1][OB.v(c, p)], $ = s => play.querySelector(s), $$ = s => [...play.querySelectorAll(s)];
  const miss = () => { SND.soft(); if (perfMiss()) slips++; };
  const show = () => { const m = $('.obm'); m.innerHTML = `<div>${zh(text)}</div>`; for (let f = 22; f > 19 && m.scrollHeight > m.clientHeight; f--) m.style.fontSize = f - 1 + 'px'; };
  const tell = t => { text = t; show(); say(t, 'guide'); };
  const glow = e => { if (!e) return; e.classList.add('obh'); vClear(tm); tm = vTimeout(() => e.classList.remove('obh'), 2600); };
  const intro = () => tell((L.snd ? '點左邊的喇叭聽叫聲。' : '') + `${L.cases[r].c.length}種裡面,牠是哪一種?先比較下面的圖鑑,選一個部位來看,這次能看 ${left} 次。`);
  function call() {
    if (typeof RH === 'undefined' || !RH.ctx()) { tell('現在沒有聲音。沒關係,看「聲音的高低」和[ㄏㄢˋ]「節奏」的圖,一樣能判斷。'); return; }
    stopVoice(); const [f, at] = OB.SP[ans[r]].call; at.forEach(t => RH.call(ans[r], f, t));
  }
  function draw() {
    const Q = L.cases[r], A = ans[r], hide = Q.hide || {}, open = phase === 'act' || phase === 'end', H = Math.min(84, Math.floor((668 - Y) / Q.c.length) - 6), rv = phase === 'prove' ? OB.rival(Q.c, A, OB.open(L, Q)) : '';
    const X = i => 182 + i * W, cell = (c, y, h, cls) => P.map((_, i) => `<div class="obv ${cls}" style="left:${X(i)}px;top:${y}px;width:${W - 6}px;height:${h}px"><div>${zh(val(c, i)[0])}</div></div>`).join('');
    const box = `<b>${r + 1} / ${L.cases.length}</b><div style="font-size:${L.snd ? 44 : 52}px;line-height:1.25">${L.snd ? '🔊' : '❓'}</div>🔍 × ${left}`;
    play.innerHTML = `${OB.CSS}<div class="ob" style="position:absolute;inset:0"><div class="obm"></div>${L.snd ? `<button class="obq" style="height:${TH}px" aria-label="聽叫聲">${box}</button>` : `<div class="obq" style="height:${TH}px">${box}</div>`}` +
      P.map((p, i) => { const on = open || seen.includes(i), no = !on && hide[i];
        return `<button class="obt ${on ? '' : no ? 'hid' : 'un'} ${phase === 'prove' && !no ? 'hl' : ''}" data-p="${i}" style="left:${X(i)}px;width:${W - 6}px;height:${TH}px"><div style="height:86px;display:flex;align-items:center;justify-content:center">${on ? OB.pic(val(A, i)[1]) : no ? `<span>${zh(no)}</span>` : '<span style="font-size:46px">🔍</span>'}</div>${zh(p[0])}</button>`; }).join('') +
      (!open ? Q.c.map((c, k) => { const y = Y + k * (H + 6), cls = rv && c !== A && c !== rv ? 'dim' : ''; return `<button class="obc ${cls}" data-c="${c}" style="top:${y}px;height:${H}px">${zh(nm(c))}</button>` + cell(c, y, H, cls); }).join('')
        : `<div class="obc" style="top:${Y}px;height:74px;display:flex;align-items:center;justify-content:center;text-align:center"><div>${zh(nm(A))}</div></div>` + cell(A, Y, 74, '') +
          (phase === 'act' ? `<div class="obk" style="top:${Y + 80}px;height:${584 - Y}px">${OB.ACT.map((t, i) => `<button class="oba" data-a="${i}" style="left:${12 + i % 2 * 484}px;top:${24 + (i >> 1) * 138}px">${zh(t)}</button>`).join('')}</div>`
            : `<div class="obk" style="top:${Y + 80}px;height:${584 - Y}px"><div style="display:flex;gap:20px;align-items:center">${OB.SP[A].f ? `<div style="flex:none">${face(OB.SP[A].f, 120)}</div>` : ''}<p>${zh(know(A))}</p></div></div>`)) + '</div>';
    show();
    if (L.snd) $('.obq').onclick = call;
    $$('.obt').forEach(b => b.onclick = () => phase === 'look' ? look(+b.dataset.p) : phase === 'prove' ? prove(+b.dataset.p) : 0);
    $$('button.obc').forEach(b => b.onclick = () => phase === 'look' && judge(b.dataset.c));
    $$('.oba').forEach(b => b.onclick = () => act(+b.dataset.a));
    if (phase === 'end') put($('.ob'), btn(r + 1 < L.cases.length ? '下一隻 ▶' : '完成 ✓', 400, 590, next, 'go'));
  }
  const know = A => OB.SP[A].know || RH.AN[A].why;
  function look(p) {
    const Q = L.cases[r], name = P[p][0];
    if (Q.hide && Q.hide[p]) { SND.soft(); tell(`${Q.hide[p]}。這次看不到「${name}」,換別的部位吧。`); return; }
    if (seen.includes(p)) { tell(`「${name}」看過了。把圖和[ㄏㄢˋ]下面那一欄的說明比一比。`); return; }
    if (left < 1 && arm !== p) { arm = p; SND.soft(); tell(`能看的次數用完了。想多看 1 次,就再點一次「${name}」,不過這一關會少星星。`); return; }
    if (left > 0) left--; else miss();
    arm = -1; seen.push(p); SND.pop(); draw();
    tell(OB.split(Q.c, p).length < 2 ? `這幾種的「${name}」都一樣,看了也分不出來。下次先比較圖鑑,找有差別的部位。` : `看仔細「${name}」的圖,和[ㄏㄢˋ]下面那一欄的說明比一比。證據夠了,就點左邊的名字。`);
  }
  function judge(c) {
    const Q = L.cases[r], A = ans[r], J = OB.judge(Q.c, A, seen, c);
    if (J.k === 'none') { SND.soft(); tell('還沒有證據喔。先點上面的部位,看一看再判斷。'); return; }
    if (J.k === 'bad') { miss(); tell(`「${P[J.p][0]}」對不起來。${nm(c)}應該是「${val(c, J.p)[0]}」,再看一次圖。`); return; }
    if (J.k === 'more') { miss(); tell(`證據還不夠。從你看過的部位來看,也可能是${J.rest.map(nm).join('、')},再看一個部位吧。`); return; }
    SND.ok(); phase = 'prove'; draw(); tell(`沒錯,是${nm(A)}!你看過的部位裡,哪一個可以證明牠不是${nm(OB.rival(Q.c, A, OB.open(L, Q)))}?點上面的圖。`);
  }
  function prove(p) {
    const Q = L.cases[r], A = ans[r], B = OB.rival(Q.c, A, OB.open(L, Q)), name = P[p][0];
    if (Q.hide && Q.hide[p]) { SND.soft(); tell(`這次看不到「${name}」,不能當證據。`); return; }
    const k = OB.prove(A, B, seen, p);
    if (k === 'same') { miss(); tell(`${nm(A)}和${nm(B)}的「${name}」都是「${val(A, p)[0]}」,不能當證據。`); return; }
    if (k === 'unseen') { SND.soft(); tell(`「${name}」真的不一樣,可是你剛才沒有看。選一個看過的部位當證據。`); return; }
    SND.ok(); if (L.act) { phase = 'act'; draw(); tell(`證據成立!${nm(A)}是${OB.SP[A].inv ? '外來種' : '台灣原生種'}。在野外遇到牠,應該怎麼做?`); } else end(`證據成立!${nm(A)}的「${name}」是「${val(A, p)[0]}」。`);
  }
  function act(i) {
    const A = ans[r]; if (i !== OB.right(A)) { miss(); tell(OB.NOACT[OB.SP[A].inv ? 'inv' : 'nat'][i]); return; }
    SND.ok(); end(OB.SP[A].inv ? '做得好!留下照片、時間和地點,專業的人就能去處理。不要自己抓,也不要帶走。' : '做得好!保持距離看一看,就是對原生動物最好的照顧。');
  }
  function end(t) { phase = 'end'; text = t; draw(); say(t + know(ans[r]), 'guide'); }
  function next() {
    if (over) return;
    if (++r < L.cases.length) { seen = []; left = L.cases[r].max; phase = 'look'; arm = -1; SND.pop(); draw(); intro(); return; }
    r--; over = true; done({ sc: Math.max(0, 1 - slips * .12), ok: [slips <= 2, slips === 0], rules: L.rules });
  }
  draw(); intro();
  window.__observer = { L, ans, get r() { return r; }, get seen() { return seen; }, get left() { return left; }, get slips() { return slips; }, get phase() { return phase; }, get text() { return text; } };
  return {
    stop() { over = true; vClear(tm); },
    hint() {
      const Q = L.cases[r], A = ans[r], ps = OB.open(L, Q), f = OB.fit(Q.c, A, seen), rest = ps.filter(p => !seen.includes(p));
      if (phase === 'look' && f.length > 1) { const p = OB.best(f, rest); glow($(`.obt[data-p="${p}"]`)); tell(`看發亮的「${P[p][0]}」。剩下的幾種,在這裡有差別。`); }
      else if (phase === 'look') { glow($(`.obc[data-c="${A}"]`)); tell('證據已經夠了。只有發亮的這一種,每個看過的部位都符合。'); }
      else if (phase === 'prove') { const B = OB.rival(Q.c, A, ps), p = seen.find(x => OB.v(A, x) !== OB.v(B, x)); glow($(`.obt[data-p="${p}"]`)); tell(`比一比${nm(A)}和${nm(B)}的「${P[p][0]}」。`); }
      else if (phase === 'act') { glow($(`.oba[data-a="${OB.right(A)}"]`)); tell(OB.SP[A].inv ? '外來種要讓專業的人知道牠在哪裡。' : '原生種本來就住在這裡,不要打擾牠。'); }
      else glow($('.btn.go'));
    }
  };
};
{ const old = GAMES.diff; GAMES.diff = (p, d, l, Ls) => Ls[0] && Ls[0].ob ? OB.play(p, d, l, Ls) : old(p, d, l, Ls); }
