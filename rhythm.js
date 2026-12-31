'use strict';
/* ===== 動物合唱團(E-12):節奏遊戲。每隻動物一排,音符(動物頭像)從右邊滑到線上的時候點一下,那隻動物就叫一聲,叫聲拼起來就是一首歌。=====
   RH.AN 20 種動物的叫聲(用 WebAudio 合成,是暫代的聲音,之後可換真實錄音)、RH.TUNES 12 首沒有版權的童謠、RH.LV 12 關(4 個棲地,2~6 排)。
   歌的每個音高對應一排,排愈多音高愈多。叫聲的音高就是那首歌的音高,所以 A 排叫一聲、B 排叫一聲,拼起來聽得出歌。
   shortcut: 叫聲是合成的暫代音;判定用遊戲時間 vnow(),拍子校正存在設定裡(S.settings.rh,毫秒),iPad 上的真實延遲要實機調。 */
const RH = {};
RH.F = { C: 262, D: 294, E: 330, F: 349, G: 392, A: 440 };
// 歌:'音名+長度(半拍為單位:2 是一拍)'
RH.TUNES = {
  cuckoo: { n: '布穀鳥', s: 'G2 E2 G2 E2 G2 G2 E4 G2 E2 G2 E2 G2 G2 E4' },
  buns: { n: '熱騰騰的十字麵包', s: 'E2 D2 C4 E2 D2 C4 C1 C1 C1 C1 D1 D1 D1 D1 E2 D2 C4' },
  mary: { n: '瑪麗有隻小綿羊', s: 'E2 D2 C2 D2 E2 E2 E4 D2 D2 D4 E2 G2 G4 E2 D2 C2 D2 E2 E2 E2 E2 D2 D2 E2 D2 C4' },
  clair: { n: '月光下', s: 'C2 C2 C2 D2 E4 D4 C2 E2 D2 D2 C8 C2 C2 C2 D2 E4 D4 C2 E2 D2 D2 C8' },
  jingle: { n: '鈴兒響叮噹', s: 'E2 E2 E4 E2 E2 E4 E2 G2 C3 D1 E8 E2 E2 E4 E2 E2 E4 E2 G2 C3 D1 E8' },
  oldmac: { n: '老麥克唐納有個農場', s: 'C2 C2 C2 G2 A2 A2 G4 E2 E2 D2 D2 C4 C2 C2 C2 G2 A2 A2 G4 E2 E2 D2 D2 C8' },
  saints: { n: '聖者進行曲', s: 'C2 E2 F2 G6 C2 E2 F2 G6 C2 E2 F2 G4 E2 C2 E2 C8' },
  bee: { n: '小蜜蜂', s: 'G2 E2 E4 F2 D2 D4 C2 D2 E2 F2 G2 G2 G4 G2 E2 E4 F2 D2 D4 C2 E2 G2 G2 C8' },
  tiger: { n: '兩隻老虎', s: 'C2 D2 E2 C2 C2 D2 E2 C2 E2 F2 G4 E2 F2 G4 C2 D2 E2 C2 C2 D2 E2 C2 E2 F2 G4 E2 F2 G4' },
  ode: { n: '歡樂頌', s: 'E2 E2 F2 G2 G2 F2 E2 D2 C2 C2 D2 E2 E3 D1 D4 E2 E2 F2 G2 G2 F2 E2 D2 C2 C2 D2 E2 D3 C1 C4' },
  london: { n: '倫敦鐵橋垮下來', s: 'G3 A1 G2 F2 E2 F2 G4 D2 E2 F4 E2 F2 G4 G3 A1 G2 F2 E2 F2 G4 D2 G2 E2 C4' },
  twinkle: { n: '小星星', s: 'C2 C2 G2 G2 A2 A2 G4 F2 F2 E2 E2 D2 D2 C4 G2 G2 F2 F2 E2 E2 D4 C2 C2 G2 G2 A2 A2 G4 F2 F2 E2 E2 D2 D2 C4' }
};
// 動物:n 名字、e 圖示、v 叫聲種類、why 為什麼會叫
RH.AN = {
  bluepie: { n: '台灣藍鵲', e: '🐦', v: 'chat', why: '台灣藍鵲是只有台灣才有的鳥,長長的尾巴藍藍的。牠嘎嘎嘎地叫;遇到危險會發出警戒叫聲,也會保護自己鳥巢附近的地盤。' },
  barbet: { n: '五色鳥', e: '🦜', v: 'knock', why: '五色鳥的叫聲像在敲木魚,「叩、叩、叩」。牠是在宣示自己的地盤,也在吸引伴侶。' },
  cicada: { n: '蟬', e: '🪲', v: 'buzz', why: '會叫的蟬大多是雄蟬。牠們肚子兩邊各有一片會震動的膜,叫是為了吸引雌蟬。' },
  owl: { n: '領角鴞', e: '🦉', v: 'hoot', why: '領角鴞晚上才出來活動,叫聲是低低的一聲「嗚」,一聲又一聲地重複叫,是在告訴別的貓頭鷹:這裡是我的地盤。' },
  frog: { n: '青蛙', e: '🐸', v: 'croak', why: '青蛙叫,主要是雄蛙在求偶。春夏的晚上,牠們鼓起喉嚨下面的聲囊,想讓雌蛙聽見。' },
  egret: { n: '白鷺鷥', e: '🕊️', v: 'squawk', why: '白鷺鷥平常很安靜,受到驚嚇或是搶地盤的時候,才會發出沙啞的叫聲。' },
  cricket: { n: '蟋蟀', e: '🦗', v: 'trill', why: '蟋蟀的叫聲,是雄蟋蟀把兩片翅膀互相摩擦發出來的,用來求偶,也用來宣示地盤。' },
  buffalo: { n: '水牛', e: '🐃', v: 'moo', why: '水牛的叫聲是「哞」,牠用叫聲聯絡,像母牛和小牛會互相呼喚。' },
  sparrow: { n: '麻雀', e: '🐤', v: 'tweet', why: '麻雀「啾啾」地叫,常常成群聚在一起。麻雀啾啾叫,可以招呼同伴聚在一起;發現危險時也會叫。' },
  gull: { n: '海鷗', e: '🐦', v: 'cry', why: '海鷗的叫聲又大又尖,在海風裡也能傳得很遠。牠用叫聲聯絡同伴、宣示地盤,也用來搶食物。' },
  dolphin: { n: '海豚', e: '🐬', v: 'whistle', why: '海豚會用像口哨一樣的聲音互相聯絡,還會發出喀喀聲來找東西,這叫回聲定位。' },
  crab: { n: '招潮蟹', e: '🦀', v: 'clack', why: '雄招潮蟹有一隻特別大的螯,會一直揮,有時還會敲出聲音,是在求偶和宣示地盤。' },
  whale: { n: '座頭鯨', e: '🐋', v: 'moan', why: '座頭鯨的雄鯨會唱很長很長的歌,歌聲可以傳得很遠。科學家認為這可能是為了求偶。' },
  sealion: { n: '海獅', e: '🦭', v: 'bark', why: '海獅的叫聲像在汪汪叫。雄海獅用叫聲宣示自己的地盤,媽媽海獅也用叫聲找自己的寶寶。' },
  jcicada: { n: '日本的蟬', e: '🪲', v: 'buzz2', why: '日本的暮蟬,叫聲像「咖那咖那」,常在夏天傍晚叫;日本人聽到,常會想到夏天快過完了。' },
  deer: { n: '奈良的鹿', e: '🦌', v: 'pyoo', why: '秋天的時候,公鹿會發出尖尖的叫聲,是在吸引母鹿,也在警告別的公鹿不要靠近。' },
  crane: { n: '丹頂鶴', e: '🦢', v: 'trumpet', why: '丹頂鶴夫妻會一起大聲鳴叫,還會跳舞。這是在求偶,也能加深夫妻感情。' },
  crow: { n: '烏鴉', e: '🐦‍⬛', v: 'caw', why: '烏鴉很聰明,會用不同的叫聲跟同伴聯絡。有危險的時候,也會用叫聲警告大家。' },
  macaque: { n: '日本獼猴', e: '🐒', v: 'chatter', why: '日本獼猴用不同的叫聲跟同伴溝通,有警告的叫聲,也有表示親近的叫聲。' },
  uguisu: { n: '日本樹鶯', e: '🐥', v: 'hoho', why: '日本樹鶯在春天,會叫出「呼——呼嘰嚓」。這是雄鳥在宣示地盤、吸引伴侶,日本人把牠當成春天的使者。' }
};
RH.CH = [
  { n: '森林合唱團', e: '🌲', an: ['bluepie', 'barbet', 'cicada', 'owl'], bg: ['#0d3b2a', '#1b5e3a'], know: '動物會叫的原因很多,像是求偶、警告同伴、宣示地盤。很多動物會用叫聲傳訊息,森林裡也一樣。這一章,讓森林的動物一起唱歌。每一排是一種動物,音符滑到線上的時候,點一下那一排,牠就會叫。' },
  { n: '稻田合唱團', e: '🌾', an: ['frog', 'egret', 'cricket', 'buffalo', 'sparrow'], bg: ['#2e6b2a', '#7cb342'], know: '稻田裡,晚上特別熱鬧。青蛙和蟋蟀大多是雄的在叫,想要吸引雌的。' },
  { n: '海邊合唱團', e: '🌊', an: ['gull', 'dolphin', 'crab', 'whale', 'sealion'], bg: ['#0b3d6b', '#2f8fd0'], know: '海邊的動物,有的用叫聲聯絡同伴,有的用歌聲傳到很遠的地方。海水可以把聲音傳得比空氣更快更遠。' },
  { n: '日本四季合唱團', e: '🗾', an: ['jcicada', 'deer', 'crane', 'crow', 'macaque', 'uguisu'], bg: ['#4a1a2a', '#c2185b'], know: '日本的春夏秋冬,各有不同的聲音:春天的樹鶯、夏天的蟬、秋天的鹿叫、冬天北海道的鶴鳴。這是最後一章,有六排動物一起大合唱。' }
];
// 關卡:tune 歌、bpm 速度;排數 = 這首歌用到幾種音高
RH.LV = [
  [0, '布穀鳥', '兩排動物,輪流叫。跟著拍子,在音符碰到線的時候點。', 'cuckoo', 70], [0, '十字麵包', '三排動物。最短的音符,拍子比較快。', 'buns', 78], [0, '瑪麗有隻小綿羊', '四排動物,森林全部到齊。', 'mary', 80],
  [1, '月光下', '稻田的動物,三排。', 'clair', 76], [1, '鈴兒響叮噹', '四排。有的音符比較短。', 'jingle', 90], [1, '老麥克唐納', '五排,稻田的動物全部到齊。', 'oldmac', 88],
  [2, '聖者進行曲', '海邊的動物。四排。', 'saints', 96], [2, '小蜜蜂', '五排。', 'bee', 92], [2, '兩隻老虎', '五排,大家都會唱的歌。', 'tiger', 100],
  [3, '歡樂頌', '日本的動物,五排。', 'ode', 92], [3, '倫敦鐵橋', '六排,最多的一次。', 'london', 96], [3, '小星星大合唱', '六排動物一起唱,最後一首!', 'twinkle', 100]
].map(([ch, t, h, tune, bpm], i, A) => {
  const T = RH.TUNES[tune], notes = []; let pos = 0; T.s.split(' ').forEach(w => { const d = +w.slice(1); notes.push({ p: w[0], at: pos, d }); pos += d; });
  const ps = [...new Set(notes.map(x => x.p))].sort((a, b) => RH.F[a] - RH.F[b]);
  return { ch, t, h, tune, bpm, notes, ps, lanes: ps.length, an: RH.CH[ch].an.slice(0, ps.length), i, n: A.slice(0, i).filter(x => x[0] === ch).length + 1 };
});
STAR_RULES.simon = ['唱完整首歌(打中六成以上)', '完美的音符有七成以上', '完美七成以上,而且整首沒有錯過任何一個音符'];
MGL.simon = RH.LV;

// ---- 判定(純函式):dt = 點的時間 − 音符的時間(毫秒)----
RH.PERFECT = 80; RH.GOOD = 160;
RH.judge = dt => { const a = Math.abs(dt); return a <= RH.PERFECT ? 'perfect' : a <= RH.GOOD ? 'good' : null; };
RH.rate = (r, total) => { const hit = r.perfect + r.good; return { pass: hit >= total * .6, ok2: r.perfect >= total * .7, ok3: r.perfect >= total * .7 && r.miss === 0 }; };

// ---- 叫聲合成(暫代):f 是這個音的頻率 ----
RH.ctx = () => { if (typeof MUTE !== 'undefined' && MUTE) return null; try { if (!AC) tone(1, .01, 'sine', 0, 1e-4); return AC && AC.state !== 'closed' ? AC : null; } catch (e) { return null; } };
RH.o = (c, type, f0, f1, t, d, v, a, lp) => {
  const o = c.createOscillator(), g = c.createGain(); let end = g; o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + d * .9);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + (a || .012)); g.gain.exponentialRampToValueAtTime(.0005, t + d);
  o.connect(g); if (lp) { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = lp; g.connect(q); end = q; } end.connect(TONE_OUT); o.start(t); o.stop(t + d + .05);
};
RH.am = (c, type, f, t, d, v, rate) => {      // 抖動的聲音(蟬、青蛙、蟋蟀)
  const o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(); o.type = type; o.frequency.value = f; l.frequency.value = rate; lg.gain.value = v * .5; g.gain.value = v * .5;
  const e = c.createGain(); e.gain.setValueAtTime(.0001, t); e.gain.linearRampToValueAtTime(1, t + .03); e.gain.setValueAtTime(1, t + d - .08); e.gain.linearRampToValueAtTime(.0001, t + d);
  l.connect(lg); lg.connect(g.gain); o.connect(g); g.connect(e); e.connect(TONE_OUT); o.start(t); l.start(t); o.stop(t + d + .05); l.stop(t + d + .05);
};
RH.click = (c, t, v, fc) => {
  const n = Math.floor(c.sampleRate * .04), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
  const s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = fc; q.Q.value = 3; g.gain.value = v; s.connect(q); q.connect(g); g.connect(TONE_OUT); s.start(t);
};
RH.VOICE = {
  chat: (c, f, t) => { [0, .11, .22].forEach((x, i) => RH.o(c, 'square', f * 2, f * (2.3 - i * .15), t + x, .09, .08, .005, 3000)); },
  knock: (c, f, t) => { [0, .16].forEach(x => { RH.o(c, 'sine', f * 1.8, f * 1.1, t + x, .1, .22, .004); RH.click(c, t + x, .25, 900); }); },
  buzz: (c, f, t) => RH.am(c, 'sawtooth', f * 3, t, .5, .1, 48),
  hoot: (c, f, t) => RH.o(c, 'sine', f * .5, f * .46, t, .5, .25, .06),
  croak: (c, f, t) => RH.am(c, 'square', f * .5, t, .3, .12, 26),
  squawk: (c, f, t) => { RH.o(c, 'sawtooth', f * 1.3, f * .8, t, .32, .12, .01, 2500); RH.click(c, t, .08, 1800); },
  trill: (c, f, t) => RH.am(c, 'sine', f * 5, t, .4, .12, 34),
  moo: (c, f, t) => RH.o(c, 'sawtooth', f * .55, f * .38, t, .85, .16, .08, 700),
  tweet: (c, f, t) => { RH.o(c, 'sine', f * 3, f * 3.8, t, .08, .18); RH.o(c, 'sine', f * 3.2, f * 4, t + .11, .09, .18); },
  cry: (c, f, t) => RH.o(c, 'sawtooth', f * 2.2, f * 1.4, t, .42, .1, .02, 3200),
  whistle: (c, f, t) => { RH.o(c, 'sine', f * 1.5, f * 3.2, t, .3, .2); [.3, .36, .42].forEach(x => RH.click(c, t + x, .15, 3500)); },
  clack: (c, f, t) => [0, .09].forEach(x => { RH.click(c, t + x, .35, 2000); RH.o(c, 'triangle', f * 2, f * 2, t + x, .2, .22, .004); }),      // 敲擊聲加上歌的音高(高八度),像木琴
  moan: (c, f, t) => RH.o(c, 'sine', f * .5, f * .95, t, 1.1, .3, .25),
  bark: (c, f, t) => { [0, .2].forEach(x => RH.o(c, 'square', f * .7, f * .5, t + x, .16, .12, .008, 1200)); },
  buzz2: (c, f, t) => RH.am(c, 'sine', f * 6, t, .6, .14, 13),
  pyoo: (c, f, t) => RH.o(c, 'sine', f * 1.5, f * 2.6, t, .55, .22, .05),
  trumpet: (c, f, t) => { RH.o(c, 'sawtooth', f * 1.2, f * 1.1, t, .6, .12, .04, 1800); RH.o(c, 'sawtooth', f * 1.205, f * 1.1, t, .6, .08, .04, 1800); },
  caw: (c, f, t) => { RH.o(c, 'sawtooth', f * .9, f * .6, t, .24, .13, .01, 1600); RH.click(c, t, .1, 1200); },
  chatter: (c, f, t) => [0, .08, .16, .24].forEach(x => RH.o(c, 'square', f * 1.6, f * 1.2, t + x, .06, .08, .004, 2500)),
  hoho: (c, f, t) => { RH.o(c, 'sine', f * 1.2, f * 1.25, t, .5, .22, .08); RH.o(c, 'sine', f * 1.9, f * 3.2, t + .58, .1, .2); RH.o(c, 'sine', f * 2, f * 3.4, t + .72, .1, .2); }
};
RH.call = (an, p, at) => { const c = RH.ctx(); if (!c) return; try { RH.VOICE[RH.AN[an].v](c, RH.F[p], c.currentTime + (at || 0)); } catch (e) { } };

// ---- 畫面 ----
GAMES.simon = (play, done, loc, Ls) => {
  const L = Ls[0] && Ls[0].tune ? Ls[0] : RH.LV[0], CH = RH.CH[L.ch], W = 1024, H = 500, TOP = 112, LINE = 190, TR = 2300, N = L.notes.length;
  let stopped = false, raf = 0, mode = 'ready', t0 = 0, unit = 30000 / L.bpm, run = null, shown = 0, flashes = [], first = true, rh = (S.settings && S.settings.rh) || 0, ended = false;
  const lh = Math.min(84, Math.floor(H / L.lanes)), laneY = k => TOP + (L.lanes - 1 - k) * lh, laneC = k => laneY(k) - (TOP - 8);      // 音高愈高、愈在上面
  const seenBefore = new Set(RH.LV.filter(x => x.ch === L.ch && x.i < L.i).flatMap(x => x.an));
  play.innerHTML = `<div class="say" id="rh0" style="left:62px;top:0;width:900px;text-align:center;font-size:24px;box-sizing:border-box;padding:0 20px">${CH.e} ${zh(CH.n + ':' + L.t)}</div><div class="say" id="rh1" style="left:62px;top:56px;width:900px;text-align:center;font-size:21px;box-sizing:border-box;padding:0 20px"></div>
    <canvas id="rhc" style="position:absolute;left:0;top:${TOP - 8}px;touch-action:none"></canvas><div id="rhb"></div>`;
  const cv = document.getElementById('rhc'), g = hidpi(cv, W, H + 16), hud = document.getElementById('rh1');
  const setHud = t => { hud.innerHTML = t; };
  const nt = n => run.base + (8 + n.at) * unit;      // 音符的時間(count-in 4 拍 = 8 個半拍)
  function newRun(demo) {
    const base = vnow() + 400; run = { demo, base, hits: new Array(N).fill(null), perfect: 0, good: 0, miss: 0, combo: 0, best: 0, done: false, ticks: 0 };
    if (demo) run.base -= 0; mode = demo ? 'demo' : 'play'; ended = false; flashes = [];
  }
  const hear = (k, p, snd) => RH.call(L.an[k], p);
  const laneOf = p => L.ps.indexOf(p);
  function tap(k, at) {      // 點某一排。at 是測試用的時間
    if (mode !== 'play' || !run || run.done) { if (mode !== 'demo' && L.an[k]) hear(k, L.ps[k]); return; }
    const now = at != null ? at : vnow(); let best = -1, bd = 1e9;
    L.notes.forEach((n, i) => { if (run.hits[i] || laneOf(n.p) !== k) return; const dt = now - rh - nt(n); if (Math.abs(dt) < Math.abs(bd) && Math.abs(dt) <= RH.GOOD) { bd = dt; best = i; } });
    hear(k, L.ps[k]);
    if (best < 0) { flashes.push({ k, x: LINE, y: laneC(k) + lh / 2, txt: '', t: now, c: '#fff' }); return; }
    const j = RH.judge(bd); run.hits[best] = j; run[j]++; run.combo++; run.best = Math.max(run.best, run.combo); flashes.push({ k, x: LINE, y: laneC(k) + lh / 2, txt: j === 'perfect' ? '完美!' : '好', t: now, c: j === 'perfect' ? '#ffd54f' : '#9be37a' }); if (j === 'perfect') SND.pop();
  }
  cv.onpointerdown = e => { const b = cv.getBoundingClientRect(), y = (e.clientY - b.top) * (H + 16) / b.height - 8; const k = L.lanes - 1 - Math.floor(y / lh); if (k >= 0 && k < L.lanes) tap(k); };
  function frame(now) {
    if (stopped) return; raf = vRAF(frame);
    const R = run; g.clearRect(0, 0, W, H + 16);
    const grd = g.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, CH.bg[0]); grd.addColorStop(1, CH.bg[1]); g.fillStyle = grd; g.fillRect(0, 8, W, lh * L.lanes + 8);
    for (let k = 0; k < L.lanes; k++) {
      const y = laneC(k); g.fillStyle = k % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.12)'; g.fillRect(0, y, W, lh);
      g.fillStyle = 'rgba(255,255,255,.88)'; g.beginPath(); g.arc(60, y + lh / 2, lh * .42, 0, 7); g.fill(); g.font = lh * .55 + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText(RH.AN[L.an[k]].e, 60, y + lh / 2 + 2);
      g.font = '15px sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'left'; g.fillText(RH.AN[L.an[k]].n, 100, y + lh / 2);
    }
    g.strokeStyle = '#ffeb3b'; g.lineWidth = 4; g.beginPath(); g.moveTo(LINE, 8); g.lineTo(LINE, 8 + lh * L.lanes + 8); g.stroke();
    if (R) {
      const t = now; let missed = 0;
      L.notes.forEach((n, i) => {
        const at = nt(n), dx = (at - t) / TR; if (R.demo && !R.sounded) R.sounded = new Set();
        if (R.demo && !R.sounded.has(i) && t >= at) { R.sounded.add(i); hear(laneOf(n.p), n.p); R.flash = { i, t }; }
        const x = LINE + dx * (W - LINE - 20), y = laneC(laneOf(n.p)) + lh / 2, st = R.hits[i];
        if (!R.demo && !st && t - rh - at > RH.GOOD) { R.hits[i] = 'miss'; R.miss++; R.combo = 0; if (!R.flashedMiss) R.flashedMiss = 1; flashes.push({ k: laneOf(n.p), x: LINE, y, txt: '錯過', t, c: '#ff8a80' }); }
        if (st && st !== 'miss') return; if (x > W + 30 || x < -40) return;
        g.globalAlpha = st === 'miss' ? .35 : 1; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, lh * .4, 0, 7); g.fill(); g.strokeStyle = st === 'miss' ? '#999' : '#ff9800'; g.lineWidth = 3; g.stroke(); g.font = lh * .5 + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000'; g.fillText(RH.AN[L.an[laneOf(n.p)]].e, x, y + 2); g.globalAlpha = 1;
      });
      flashes = flashes.filter(f => t - f.t < 600); flashes.forEach(f => { const a = 1 - (t - f.t) / 600; g.globalAlpha = Math.max(0, a); g.fillStyle = f.c; g.font = 'bold 26px sans-serif'; g.textAlign = 'left'; g.fillText(f.txt, LINE + 24, f.y - 20 - (t - f.t) / 20); g.globalAlpha = 1; });
      // count-in 的拍子:數字
      const beat = Math.floor((t - R.base) / (unit * 2));
      if (!R.demo && t < R.base + 8 * unit && beat >= 0) { g.fillStyle = 'rgba(255,255,255,.9)'; g.font = 'bold 90px sans-serif'; g.textAlign = 'center'; g.fillText(String(4 - beat), W / 2, 8 + lh * L.lanes / 2); if (beat > R.ticks - 1 && beat < 4) { R.ticks = beat + 1; tone(beat === 3 ? 880 : 660, .08, 'square', 0, .08); } }
      if (R.demo && t < R.base + 8 * unit) { g.fillStyle = 'rgba(255,255,255,.9)'; g.font = 'bold 36px sans-serif'; g.textAlign = 'center'; g.fillText('先聽一遍', W / 2, 8 + lh * L.lanes / 2); }
      const lastAt = nt(L.notes[N - 1]);
      if (!R.demo) setHud(`⭐ ${zh('完美 ' + R.perfect + ' · 好 ' + R.good + ' · 錯過 ' + R.miss + ' · 連擊 ' + R.combo)}   ${zh('拍子校正 ' + (rh >= 0 ? '+' : '') + rh + ' 毫秒')}`);
      if (t > lastAt + (R.demo ? 1400 : RH.GOOD + 900) && !R.done) { R.done = true; vTimeout(() => !stopped && finish(R), 300); }
    }
  }
  function ready(t0msg) {
    mode = 'ready'; run = null; const bar = document.getElementById('rhb'); bar.innerHTML = '';
    setHud(zh(t0msg || '準備好了嗎?'));
    put(bar, btn('▶ 先聽一遍', 62, 640, () => { if (mode === 'ready') startDemo(); }, '')); put(bar, btn('🎵 我要開始', 400, 640, () => { if (mode === 'ready') startPlay(); }, ''));
    put(bar, btn('◀', 700, 640, () => { rh = Math.max(-200, rh - 20); S.settings.rh = rh; save(); toast('拍子校正:' + rh + ' 毫秒(點得比聲音早就往 − 調)'); setHud(zh('拍子校正 ' + rh + ' 毫秒')); }, '', 70));
    put(bar, btn('▶', 780, 640, () => { rh = Math.min(200, rh + 20); S.settings.rh = rh; save(); toast('拍子校正:' + rh + ' 毫秒(點得比聲音晚就往 + 調)'); setHud(zh('拍子校正 ' + rh + ' 毫秒')); }, '', 70));
    const lb = document.createElement('div'); lb.className = 'say'; lb.style.cssText = 'left:860px;top:642px;font-size:16px;padding:0 10px'; lb.innerHTML = zh('拍子校正'); bar.appendChild(lb);
  }
  function startDemo() { document.getElementById('rhb').innerHTML = ''; newRun(true); setHud(zh('先聽一遍,看動物怎麼唱')); }
  function startPlay() { document.getElementById('rhb').innerHTML = ''; newRun(false); }
  function finish(R) {
    if (ended || stopped) return; ended = true;
    if (R.demo) { first = false; ready('換你了!音符滑到黃線的時候,點那一排'); say('換你了!音符滑到黃線的時候,點那一排'); return; }
    const r = RH.rate(R, N), pct = Math.round(R.perfect / N * 100);
    if (R.miss) perfMiss();
    const msg = r.pass ? `唱完了!完美 ${R.perfect} 個,好 ${R.good} 個,錯過 ${R.miss} 個。` + (r.ok3 ? '整首都沒有錯過,太厲害了!' : r.ok2 ? '完美有七成以上!' : '再練習,可以拿到更多完美。') : `只打中 ${R.perfect + R.good} 個,再唱一次,跟著拍子點。`;
    toast(msg, 5200); say(msg);
    if (!r.pass) { SND.soft(); vTimeout(() => !stopped && ready('再唱一次'), 1500); return; }
    SND.ok(); whenVoiceDone(() => vTimeout(() => !stopped && done({ sc: Math.min(1, R.perfect / N / .7), ok: [r.ok2, r.ok3], rules: STAR_RULES.simon }), 700));
  }
  // 開場:旁白,新動物的介紹,然後先聽一遍
  const fresh = L.an.filter(a => !seenBefore.has(a)), intro = CH.n + '。' + L.t + '。' + L.h + (L.n === 1 ? CH.know : '') + fresh.map(a => RH.AN[a].n + '。' + RH.AN[a].why).join('');
  say(intro); if (L.n === 1) toast(CH.know, 7000);
  if (fresh.length) vTimeout(() => !stopped && toast(fresh.map(a => RH.AN[a].e + RH.AN[a].n + ':' + RH.AN[a].why).join(' '), 9000), 600);
  ready(); raf = vRAF(frame);
  window.__rh = { get L() { return L; }, get run() { return run; }, get mode() { return mode; }, tap, nt, startDemo, startPlay, notes: L.notes, laneOf, get rh() { return rh; } };
  return {
    stop() { stopped = true; vCAF(raf); },
    hint() { if (mode === 'ready') { startDemo(); return; } toast('看黃線:音符滑到線上的那一刻,點那一排', 3600); say('音符滑到黃線的那一刻,點那一排'); }
  };
};
