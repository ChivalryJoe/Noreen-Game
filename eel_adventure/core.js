'use strict';
/* ===== 花園鰻大冒險・闖關篇・共用核心 =====
   試玩頁 preview.html 和儀表板 tools/readiness.html 共用:讀檔、規格檢查、6 格動畫(order、hit_frames、hurt 分段)、
   向量佔位圖、關卡建造、無死路檢查。全部放在 window.EA 底下,以後鑲嵌進主遊戲也不會和主遊戲的全域變數撞名。 */
(function () {
  const EA = window.EA = window.EA || {};
  const T = 64, ROWS = 12;
  Object.assign(EA, { T, ROWS, W: 1024, H: 768 });
  const ACTIONS = EA.ACTIONS = ['idle', 'walk', 'jump', 'melee', 'magic', 'ultimate', 'hurt'];
  const FR = EA.FR = ['F1', 'F2', 'F3', 'F4', 'F5', 'F6'];
  const HIT_ACTS = EA.HIT_ACTS = ['melee', 'magic', 'ultimate'];
  const ROLES = EA.ROLES = ['hero', 'minion', 'miniboss', 'boss'];
  EA.ACT_ZH = { idle: '待機', walk: '走路', jump: '跳躍', melee: '近戰', magic: '魔法', ultimate: '大絕招', hurt: '受傷' };
  EA.ROLE_ZH = { hero: '主角', minion: '小兵', miniboss: '小魔王', boss: '大魔王' };
  EA.ROLE_DIR = { hero: 'characters', minion: 'monsters', miniboss: 'monsters', boss: 'bosses' };
  // 屬性:顏色、圖示、大絕招預設型態(strikes 從天上落下、wave 地面衝擊波、burst 四面八方)。新增屬性魔法就在這裡加一行
  EA.ELEM = {
    thunder: { zh: '雷', icon: '⚡', c: '#9b6bff', c2: '#ffe14d', ult: 'strikes' },
    heal: { zh: '醫療', icon: '💚', c: '#2fbf63', c2: '#c8ffd8', ult: 'burst' },
    water: { zh: '水', icon: '💧', c: '#2f9cf0', c2: '#bfe8ff', ult: 'wave' },
    wind: { zh: '風', icon: '🍃', c: '#4caf50', c2: '#e2ffd0', ult: 'wave' },
    fire: { zh: '火', icon: '🔥', c: '#ff6a3a', c2: '#ffd36a', ult: 'strikes' },
    ice: { zh: '冰', icon: '❄️', c: '#4fb8f0', c2: '#ffffff', ult: 'strikes' },
    rock: { zh: '岩', icon: '🪨', c: '#a07a50', c2: '#e8d2b0', ult: 'wave' },
    star: { zh: '星', icon: '⭐', c: '#f5b400', c2: '#fff6c0', ult: 'burst' },
    shadow: { zh: '影', icon: '🌑', c: '#6a4a9a', c2: '#d8c8ff', ult: 'burst' }
  };
  // magic_element 可以寫代號(thunder…),也可以寫一段屬性描述(例:「幽靈星塵與夢幻魔力」):
  // 描述就用關鍵字找最接近的屬性,借它的顏色、圖示和絕招型態(base 記下借了誰),畫面上照樣顯示原本那段描述
  const ELEM_KW = [['heal', /醫療|治療|治癒|heal/i], ['thunder', /雷|電|thunder|lightning/i], ['water', /水|海|浪|water|sea/i], ['wind', /風|wind/i],
    ['fire', /火|炎|熔岩|fire|flame|lava/i], ['ice', /冰|雪|霜|ice|snow|frost/i], ['rock', /岩|石|rock|stone/i], ['star', /星|star/i], ['shadow', /影|幽|暗|夢|ghost|shadow|dark|dream/i]], EC = new Map();
  EA.elemOf = s => {
    const v = String((s && s.magic_element) || '');
    if (Object.prototype.hasOwnProperty.call(EA.ELEM, v)) return EA.ELEM[v];
    if (!EC.has(v)) { const E = EA.ELEM[(ELEM_KW.find(([, re]) => re.test(v)) || ['thunder'])[0]]; EC.set(v, Object.assign({}, E, { zh: v || E.zh, base: E.icon + E.zh })); }
    return EC.get(v);
  };
  // 6 格的排列:每個動作可以自己寫 direction,沒寫就用整隻角色的 animations.order
  EA.orderOf = (A, act) => ((A || {})[act] || {}).direction || (A || {}).order;
  EA.THEME = {
    coast: { sky: ['#8fd8ff', '#e8fbff'], far: '#5bb8e6', mid: '#73c4a0', near: '#ff9eb0', ground: '#e8c27a', top: '#fff0c2', edge: '#c99a52', plat: '#b07b4a', pit: '#3fa9f5', props: ['🐚', '🌴', '🪸'] },
    forest: { sky: ['#bfe8cf', '#f2fff5'], far: '#9cc9b0', mid: '#5a9e6a', near: '#3f7f4f', ground: '#8a6440', top: '#7cc95a', edge: '#5e4128', plat: '#9c6b3e', pit: '#2f4a30', props: ['🍄', '🌿', '🌲'] },
    volcano: { sky: ['#ffb38a', '#ffe6cc'], far: '#a5584a', mid: '#7a4a3a', near: '#c0705a', ground: '#5d4a48', top: '#ff8a4a', edge: '#3e2f2e', plat: '#6d5048', pit: '#ff5a1f', props: ['🪨', '♨️', '🌋'] },
    snow: { sky: ['#bfe3ff', '#ffffff'], far: '#dbeaf7', mid: '#7fa8c4', near: '#a9d4ef', ground: '#b8d6ec', top: '#ffffff', edge: '#86aac4', plat: '#9fc4dc', pit: '#3f7fb0', props: ['⛄', '🌲', '❄️'] },
    sky: { sky: ['#3b3a80', '#a493e0'], far: '#5a4a9a', mid: '#cfc6ff', near: '#8e7fd6', ground: '#cfc8f0', top: '#ffffff', edge: '#9a8fd0', plat: '#b9aef0', pit: '#1f1a40', props: ['☁️', '✨', '🏛️'], stars: true }
  };
  // 物理:關卡檢查用同一組數字算「跳得多高、多遠」
  const PHYS = EA.PHYS = { G: 0.75, MAXFALL: 15, SPRING: 22, JUMP2: 0.9 };
  EA.reach = jump => {
    const h1 = jump * jump / (2 * PHYS.G), j2 = jump * PHYS.JUMP2, h2 = j2 * j2 / (2 * PHYS.G), hs = PHYS.SPRING * PHYS.SPRING / (2 * PHYS.G);
    return { up: Math.floor((h1 + h2) / T), spring: Math.min(6, Math.floor((hs + h2) / T) - 1), x: 4 };
  };
  // 飄在空中的怪獸最高離地多少像素:主角單跳最高約 140,近戰框再往上 ~96,留一點餘地 → 200 以內主角跳起來一定打得到
  EA.HOVER_MAX = 200;
  // ai = 移動型態 + 戰鬥傾向;ultimate_kind 沒寫就照屬性(EA.ELEM 的 ult)
  EA.AI = { minion: ['walk', 'hop', 'fly', 'shoot'], miniboss: ['brute', 'caster', 'jumper', 'pouncer', 'flyer'], boss: ['boss', 'brute', 'caster', 'jumper', 'pouncer', 'flyer'] };      // pouncer:小跳步移動,撲之前先在地上畫落點
  EA.ULT_KINDS = ['strikes', 'wave', 'burst', 'cone', 'dive'];      // dive:怪獸自己飛上天再砸下來
  EA.STATUS = ['freeze', 'burn', 'paralyze'];      // attacks.*.status;attacks.*.element 是 EA.ELEM 的代號(只換那一招的顏色)
  EA.elemFor = (s, act) => EA.ELEM[(((s.attacks || {})[act]) || {}).element] || EA.elemOf(s);
  // 攻擊資料:spec.attacks.{melee,magic,ultimate} 沒寫的欄位,就用原本寫死在引擎裡的數字(所以沒寫 = 行為完全不變)
  // melee: range 身體外多伸出幾像素、hitbox [寬, 高]、damage;magic: speed 彈速、radius 半徑、range 飛多遠(像素)、damage;ultimate: damage(null = 原本的公式);扇形(cone)另有 range 長度、cone [靠怪獸端的高, 最遠端的高]
  EA.attackOf = (s, act) => {
    const a = ((s.attacks || {})[act]) || {}, hero = s.role === 'hero', w = s.box[0], h = s.box[1], atk = (s.stats || {}).atk, mini = s.role === 'minion';
    const ex = { element: a.element || null, status: a.status || null, fx: a.fx || null };
    if (act === 'melee') return { range: a.range != null ? a.range : hero ? 34 : 28, hitbox: a.hitbox || (hero ? [80, h + 16] : [60 + w * .3, h + 10]), damage: a.damage != null ? a.damage : atk, ...ex };
    if (act === 'magic') { const speed = a.speed != null ? a.speed : mini ? 3.4 : 4.4; return { speed, radius: a.radius != null ? a.radius : mini ? 11 : 14, life: Math.round((a.range != null ? a.range : (mini ? 3.4 : 4.4) * 220) / speed), damage: a.damage != null ? a.damage : atk, ...ex }; }
    return { damage: a.damage != null ? a.damage : null, range: a.range != null ? a.range : 560, cone: a.cone || [40, 240], ...ex };
  };

  /* ---------- 讀檔 ---------- */
  EA.getJSON = async url => { const r = await fetch(url, { cache: 'no-cache' }); if (!r.ok) throw new Error(url + ' 讀不到(' + r.status + ')'); return r.json(); };
  EA.loadAll = async (base = '') => {
    const man = await EA.getJSON(base + 'manifest.json'), specs = {}, stages = {};
    const list = [...man.heroes, ...man.minions, ...man.minibosses, ...man.bosses];
    await Promise.all(list.map(async e => {
      try { specs[e.id] = await EA.getJSON(base + e.spec); } catch (err) { specs[e.id] = { id: e.id, _err: err.message }; }
      specs[e.id]._path = e.spec;
    }));
    await Promise.all(man.stages.map(async s => { try { stages[s.id] = await EA.getJSON(base + s.file); } catch (err) { stages[s.id] = { id: s.id, _err: err.message }; } }));
    return { man, specs, stages, base, list };
  };
  EA.img = {};
  EA.loadImg = url => EA.img[url] || (EA.img[url] = new Promise(res => {
    const im = new Image(), rec = { im, ok: false, w: 0, h: 0 };
    im.onload = () => { Object.assign(rec, { ok: true, w: im.naturalWidth, h: im.naturalHeight }); res(rec); };
    im.onerror = () => res(rec); im.src = url;
  }));
  EA.sheet = {};        // EA.sheet[角色ID][動作] = { im, ok, w, h }
  EA.asset = {};        // EA.asset[素材ID] = { im, ok, w, h }
  EA.pic = {};          // EA.pic[角色ID] = 主圖(正面照,spec 的 portrait),當圖示用
  const dirOf = (D, s) => D.base + (s._path || s.json_file || '').replace(/[^/]*$/, '');
  EA.sheetUrl = (D, s, act) => dirOf(D, s) + s.animations[act].file;
  EA.picUrl = (D, s) => dirOf(D, s) + s.portrait;
  EA.loadSheets = (D, ids) => Promise.all((ids || Object.keys(D.specs)).map(id => D.specs[id]).filter(s => s && !s._err && s.animations)
    .flatMap(s => [...ACTIONS.filter(a => s.animations[a]).map(a => EA.loadImg(EA.sheetUrl(D, s, a)).then(r => { (EA.sheet[s.id] = EA.sheet[s.id] || {})[a] = r; })),
      ...['fx', 'ultimate_fx'].filter(k => s[k]).map(k => EA.loadImg(dirOf(D, s) + s[k].file).then(r => { (EA.sheet[s.id] = EA.sheet[s.id] || {})[k] = r; })),
      ...(s.portrait ? [EA.loadImg(EA.picUrl(D, s)).then(r => { EA.pic[s.id] = r; })] : [])]));
  // 主遊戲 sw.js 會把網址含 /audio/ 的回應永久存在 eel-audio 快取(連 404 也存):只刪冒險自己「讀失敗」的那幾筆,以後補上的音檔才讀得到
  EA.purgeAudio404 = async () => { try { if (!window.caches) return; const c = await caches.open('eel-audio'); for (const r of await c.keys()) if (r.url.includes('/eel_adventure/')) { const m = await c.match(r); if (!m || !m.ok) await c.delete(r); } } catch (e) { } };
  EA.loadAssets = D => Promise.all([...D.man.accessories, ...Object.entries(D.man.assets).filter(([k]) => k !== 'audio').flatMap(([, v]) => v)]
    .map(a => EA.loadImg(D.base + a.file).then(r => { EA.asset[a.id] = r; })));

  // 6 格特效圖每一格實際有內容的範圍 [x, y, 寬, 高](空格是 null),算一次就記住
  EA.frameBoxes = (rec, fw, fh) => rec.boxes || (rec.boxes = [0, 1, 2, 3, 4, 5].map(k => {
    const c = document.createElement('canvas'); c.width = fw; c.height = fh;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(rec.im, k * fw, 0, fw, fh, 0, 0, fw, fh);
    const p = g.getImageData(0, 0, fw, fh).data; let x0 = fw, y0 = fh, x1 = -1, y1 = -1;
    for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) if (p[(y * fw + x) * 4 + 3] > 20) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    return x1 < 0 ? null : [x0, y0, x1 - x0 + 1, y1 - y0 + 1];
  }));

  /* ---------- 規格檢查(回傳問題清單,空的 = 通過) ---------- */
  EA.checkSpec = (s, D) => {
    const P = [], A = s.animations || {}, st = s.stats || {};
    for (const k of ['id', 'name', 'melee_name', 'melee_desc', 'magic_name', 'magic_desc', 'ultimate_name', 'ultimate_desc', 'json_file']) if (typeof s[k] !== 'string' || !s[k].trim()) P.push('缺少 ' + k);
    if (!ROLES.includes(s.role)) P.push('role 要是 hero / minion / miniboss / boss');
    if (!Number.isInteger(s.stage) || s.stage < 1) P.push('stage 要是 1 以上的整數');
    else if (D && s.stage > D.man.stages.length) P.push('還沒有第 ' + s.stage + ' 關');
    if (typeof s.magic_element !== 'string' || !s.magic_element.trim()) P.push('缺少 magic_element(寫屬性代號,例如 thunder,或一段屬性描述)');
    for (const k of s.role === 'hero' ? ['hp', 'atk', 'speed', 'mp', 'jump'] : ['hp', 'atk', 'speed']) if (!(typeof st[k] === 'number' && st[k] >= 0 && (k === 'atk' || st[k] > 0))) P.push('stats.' + k + ' 要是正數');
    if (typeof s.json_file === 'string' && !/\.json$/.test(s.json_file)) P.push('json_file 要以 .json 結尾');
    if (s._path && s.json_file !== s._path) P.push('json_file 和 manifest 裡的位置不同(' + s._path + ')');
    if (!Array.isArray(s.box) || s.box.length !== 2 || !(s.box[0] > 0 && s.box[1] > 0)) P.push('box 要是 [寬, 高]');
    if (s.portrait != null && !(typeof s.portrait === 'string' && /\.png$/i.test(s.portrait))) P.push('portrait(主圖)要是 .png 檔名');
    const ORD = ['right_to_left', 'left_to_right'];
    if (A.order != null && !ORD.includes(A.order)) P.push('animations.order 要是 right_to_left 或 left_to_right');
    if (!['left', 'right'].includes(A.face)) P.push('animations.face 要是 left 或 right');
    if (!(A.frame_w > 0 && A.frame_h > 0)) P.push('animations.frame_w / frame_h 要是正數');
    for (const a of ACTIONS) {
      const x = A[a];
      if (!x) { if (!(a === 'jump' && (s.ai === 'fly' || s.ai === 'flyer'))) P.push('缺少動作 ' + a); continue; }      // 飛行怪獸不會跳,jump 可以不寫
      if (!x.file || !/\.png$/i.test(x.file)) P.push(a + ' 的 file 要是 .png');
      if (!(x.frames === 6 || (Array.isArray(x.frames) && x.frames.join() === FR.join()))) P.push(a + ' 要剛好 6 格(frames 寫 6 或 F1~F6)');
      if (!ORD.includes(EA.orderOf(A, a))) P.push(a + ' 的 direction(或整隻的 animations.order)要是 right_to_left 或 left_to_right');
      if (x.fps != null && !(x.fps >= 1 && x.fps <= 60)) P.push(a + ' 的 fps 要是 1~60');
      if (x.frame_ms != null && !(Array.isArray(x.frame_ms) && x.frame_ms.length === 6 && x.frame_ms.every(v => typeof v === 'number' && v >= 30 && v <= 2000))) P.push(a + ' 的 frame_ms 要是 6 個 30~2000 的毫秒數');
      if (x.key_timings != null && typeof x.key_timings !== 'string') P.push(a + ' 的 key_timings 要是文字');
      const hf = x.hit_frames;
      if (HIT_ACTS.includes(a)) {
        if (!Array.isArray(hf) || !hf.length) P.push(a + ' 要有 hit_frames');
        else if (hf.some(f => !FR.includes(f)) || new Set(hf).size !== hf.length) P.push(a + ' 的 hit_frames 只能是不重複的 F1~F6');
      } else if (hf && hf.length) P.push(a + ' 不能有 hit_frames(只有 melee / magic / ultimate 有攻擊判定)');
    }
    if (A.hurt && A.hurt.rows != null && A.hurt.rows !== 2) P.push('hurt.rows 只能是 2(第 1 列受擊、第 2 列擊敗)');
    for (const a of ACTIONS) { const x = A[a]; if (x && ((x.frame_w != null && !(x.frame_w > 0)) || (x.frame_h != null && !(x.frame_h > 0)))) P.push(a + ' 的 frame_w / frame_h 要是正數'); }
    if (A.baseline != null && !(typeof A.baseline === 'number' && A.baseline >= .5 && A.baseline <= 1)) P.push('animations.baseline(腳底在格子高度的幾成)要是 0.5~1');
    if (s.hover_height != null) {
      if (s.role === 'hero') P.push('主角不能有 hover_height');
      else if (!(typeof s.hover_height === 'number' && s.hover_height >= 0 && s.hover_height <= EA.HOVER_MAX)) P.push('hover_height(離地像素)要是 0~' + EA.HOVER_MAX + ' 的數字');
    }
    if (s.ai != null && EA.AI[s.role] && !EA.AI[s.role].includes(s.ai)) P.push('ai(' + EA.ROLE_ZH[s.role] + ')要是 ' + EA.AI[s.role].join(' / '));
    if (s.ultimate_kind != null && !EA.ULT_KINDS.includes(s.ultimate_kind)) P.push('ultimate_kind 要是 ' + EA.ULT_KINDS.join(' / '));
    if (s.attacks != null) {
      const AT = s.attacks, num = (v, lo, hi) => typeof v === 'number' && v >= lo && v <= hi;
      if (typeof AT !== 'object' || Array.isArray(AT)) P.push('attacks 要是物件');
      else for (const [k, v] of Object.entries(AT)) {
        if (!HIT_ACTS.includes(k)) { P.push('attacks.' + k + ' 不是攻擊動作(只有 melee / magic / ultimate)'); continue; }
        if (!v || typeof v !== 'object') { P.push('attacks.' + k + ' 要是物件'); continue; }
        for (const [f, x] of Object.entries(v)) {
          const ok = f === 'fx' ? typeof x === 'string' && /^[\w\-]+\.png$/i.test(x) : f === 'hitbox' ? Array.isArray(x) && x.length === 2 && x.every(n => num(n, 1, 600))
            : f === 'cone' ? k === 'ultimate' && Array.isArray(x) && x.length === 2 && x.every(n => num(n, 1, 600)) && x[1] >= x[0]
            : f === 'element' ? Object.prototype.hasOwnProperty.call(EA.ELEM, x) : f === 'status' ? EA.STATUS.includes(x)
            : f === 'range' ? num(x, 0, 1200) : f === 'damage' ? num(x, 0, 99) : f === 'speed' ? num(x, .5, 20) : f === 'radius' ? num(x, 2, 80) : false;
          if (!ok) P.push('attacks.' + k + '.' + f + ' 不合規格(欄位:range / hitbox / damage / speed / radius / fx / element / status,大絕招另有 cone)');
        }
      }
    }
    const sp = A.hurt && A.hurt.split;
    if (sp && !['stun', 'down'].every(k => Array.isArray(sp[k]) && sp[k].length && sp[k].every(f => FR.includes(f)))) P.push('hurt.split 的 stun / down 要是 F1~F6');
    return P;
  };

  /* ---------- 6 格動畫:order 決定格子在圖上的位置,hit_frames 那幾格才觸發攻擊 ---------- */
  EA.frameCol = (order, i) => order === 'right_to_left' ? 5 - i : i;      // F1 = i 0
  EA.hurtRange = (s, part) => {
    const H = (s.animations || {}).hurt || {};
    if (H.rows === 2) return part === 'stun' ? { from: 0, to: 2, row: 0 } : { from: 0, to: 5, row: 1 };
    const sp = H.split || {}, L = sp[part] || (part === 'stun' ? FR.slice(0, 3) : FR.slice(3));
    const from = FR.indexOf(L[0]), to = FR.indexOf(L[L.length - 1]);
    return from < 0 || to < from ? (part === 'stun' ? { from: 0, to: 2 } : { from: 3, to: 5 }) : { from, to };
  };
  class Anim {
    constructor(spec) { this.spec = spec; this.play('idle'); }
    // o: from/to(0~5)、loop、hold(停在最後一格)、fps、pause:[第幾格, 停幾下](大絕招蓄力)、onHit(格名)、onEnd()
    play(act, o = {}) {
      const A = (this.spec.animations || {})[act] || {};
      Object.assign(this, { act, row: o.row || 0, from: o.from || 0, to: o.to == null ? 5 : o.to, t: 0, done: false, manual: false, hold: !!o.hold,
        loop: o.loop == null ? act === 'idle' || act === 'walk' : o.loop, fps: o.fps || A.fps || 10, ms: Array.isArray(A.frame_ms) && A.frame_ms.length === 6 ? A.frame_ms : null, onHit: o.onHit, onEnd: o.onEnd,
        hits: new Set(HIT_ACTS.includes(act) ? A.hit_frames || [] : []), pause: o.pause ? o.pause.slice() : null });
      this.i = this.from; this.enter();
    }
    loopAct(act) { if (this.act !== act || this.manual || this.done) this.play(act, { loop: true }); }
    setFrame(act, i) { this.act = act; this.i = i; this.manual = true; this.done = false; this.onHit = null; this.hits = new Set(); }
    enter() { if (this.onHit && this.hits.has(FR[this.i])) this.onHit(FR[this.i]); }
    step(dt = 1 / 60) {
      if (this.done || this.manual) return;
      if (this.pause && this.i === this.pause[0] && this.pause[1] > 0) { this.pause[1]--; return; }
      this.t += dt * (this.ms ? 1000 / this.ms[this.i] : this.fps);      // frame_ms:每一格自己的毫秒數;沒寫就照 fps
      while (this.t >= 1 && !this.done) {
        this.t -= 1; const was = this.ms ? this.ms[this.i] : 0;
        if (this.i < this.to) { this.i++; if (was) this.t *= was / this.ms[this.i]; this.enter(); }      // 換格時剩下的時間照新那格的長度換算
        else if (this.loop) { this.i = this.from; if (was) this.t *= was / this.ms[this.i]; this.enter(); }
        else { this.done = true; const f = this.onEnd; this.onEnd = null; if (f) f(); }
      }
    }
    get frame() { return FR[this.i]; }
    isHit() { return this.hits.has(FR[this.i]); }
  }
  EA.Anim = Anim;

  /* ---------- 向量佔位圖 ---------- */
  const INK = '#4a3826';
  const svgImg = svg => { const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); return im; };
  // 主角:照主遊戲的花園鰻畫(200×360 座標,a 橘白條紋、b 白底黑斑、c 擴充槽)
  const eelSVG = kind => {
    const OR = kind === 'c' ? '#5fc9b8' : '#ffa23a';
    const art = kind === 'b'
      ? [[80, 112, 15, 19], [88, 200, 8, 8], [82, 270, 17, 13], [112, 235, 5, 5], [76, 160, 5, 5], [116, 170, 6, 6], [104, 312, 7, 7]].map(([x, y, a, b]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${INK}"/>`).join('')
      : [[40, 118], [178, 22], [222, 30], [276, 34]].map(([y, h], i) => `<rect x="40" y="${i ? y : 40}" width="130" height="${i ? h : y}" fill="${OR}"/>`).join('');
    const eye = kind === 'b' ? '<circle cx="122" cy="106" r="18" fill="#ffd400"/>' : '<circle cx="122" cy="106" r="17" fill="#fff" stroke="#d8cfc0" stroke-width="2"/>';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 360" width="400" height="720"><defs><clipPath id="c"><rect x="60" y="90" width="80" height="262" rx="40"/><ellipse cx="100" cy="112" rx="54" ry="48"/></clipPath></defs>
<g fill="none" stroke="${INK}" stroke-width="7"><rect x="60" y="90" width="80" height="262" rx="40"/><ellipse cx="100" cy="112" rx="54" ry="48"/></g>
<g clip-path="url(#c)"><rect width="200" height="360" fill="#fffdf6"/>${art}<ellipse cx="78" cy="215" rx="9" ry="84" fill="#fff" opacity=".4"/></g>
${eye}<circle cx="122" cy="106" r="11" fill="${INK}"/><circle cx="127" cy="101" r="4.5" fill="#fff"/><ellipse cx="138" cy="130" rx="10" ry="6.5" fill="#ff9db1" opacity=".65"/>
<path d="M110 138 Q126 150 146 138" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>${kind === 'c' ? `<text x="100" y="262" font-size="96" text-anchor="middle" font-family="sans-serif" font-weight="bold" fill="${INK}">?</text>` : ''}</svg>`;
  };
  const OK = `stroke="${INK}" stroke-width="3" stroke-linejoin="round"`;
  // 飾品(名字和主遊戲的換裝一樣,座標也一樣)
  EA.ACC_SVG = {
    蝴蝶結: `<path d="M100 160 L66 142 L66 178 Z M100 160 L134 142 L134 178 Z" fill="#ff7eb6" ${OK}/><circle cx="100" cy="160" r="8" fill="#e91e8c" ${OK}/>`,
    墨鏡: `<rect x="96" y="92" width="54" height="26" rx="10" fill="#111" opacity=".92"/><path d="M98 102 L70 96" stroke="#111" stroke-width="4"/>`,
    帽子: `<path d="M58 84 Q100 6 146 84 Z" fill="#e53935" ${OK}/><circle cx="102" cy="26" r="9" fill="#fff" ${OK}/>`,
    圍巾: `<rect x="54" y="150" width="92" height="22" rx="11" fill="#43a047" ${OK}/><rect x="108" y="160" width="18" height="46" rx="8" fill="#2e7d32" ${OK}/>`,
    皇冠: `<path d="M62 78 L66 40 L84 58 L100 30 L116 58 L134 40 L138 78 Q100 90 62 78Z" fill="#ffd23a" ${OK}/><circle cx="100" cy="56" r="5" fill="#e5473f"/><circle cx="78" cy="66" r="5" fill="#e5473f"/><circle cx="122" cy="66" r="5" fill="#e5473f"/>`
  };
  EA.ACC_ICON = { 蝴蝶結: '🎀', 墨鏡: '🕶️', 帽子: '🎩', 圍巾: '🧣', 皇冠: '👑' };
  const EEL = {}, ACC = {};
  EA.eelImg = k => EEL[k] || (EEL[k] = svgImg(eelSVG(k)));
  EA.accImg = id => { const a = EA.asset[id]; if (a && a.ok) return a.im; if (!EA.ACC_SVG[id]) return null; return ACC[id] || (ACC[id] = svgImg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 360" width="400" height="720">${EA.ACC_SVG[id]}</svg>`)); };
  const ready = im => im && im.complete && im.naturalWidth > 0;
  // 每個動作 6 格的姿勢(位移、旋轉、壓扁拉長)
  const POSE = {
    idle: i => ({ dy: Math.sin(i / 6 * 6.283) * 2, sy: 1 + Math.sin(i / 6 * 6.283) * .03 }),
    walk: i => ({ dy: -Math.abs(Math.sin(i / 3 * 3.1416)) * 6, rot: i % 2 ? .08 : -.08 }),
    jump: i => [{ sy: .82, sx: 1.12 }, { sy: 1.12, sx: .9, dy: -4 }, { sy: 1.08, sx: .94, dy: -6 }, { dy: -6 }, { sy: .96, sx: 1.04, dy: -4 }, { sy: .9, sx: 1.08 }][i],
    melee: i => [{ rot: -.12, dx: -4 }, { rot: -.2, dx: -8 }, { rot: -.24, dx: -10, sy: .95 }, { rot: .3, dx: 16, sx: 1.1 }, { rot: .18, dx: 10 }, { rot: .05, dx: 3 }][i],
    magic: i => [{ sy: .96 }, { sy: .94, dy: 2 }, { sy: 1.04, dy: -4 }, { sy: 1.1, dy: -8, rot: -.05 }, { sy: 1.04, dy: -4 }, {}][i],
    ultimate: i => [{ sy: .9 }, { sy: 1.1, dy: -10 }, { sy: 1.15, dy: -20 }, { sy: 1.2, sx: 1.05, dy: -24 }, { sy: 1.2, sx: 1.05, dy: -24 }, { dy: -6 }][i],
    hurt: i => [{ rot: -.25, dx: -8 }, { rot: -.3, dx: -10 }, { rot: -.2, dx: -6 }, { rot: -.6, dy: 4 }, { rot: -1.1, dy: 8 }, { rot: -1.45, dy: 10 }][i]
  };
  EA.pose = (act, i) => Object.assign({ dx: 0, dy: 0, rot: 0, sx: 1, sy: 1 }, (POSE[act] || POSE.idle)(i) || {});
  const ell = (g, x, y, rx, ry, fill, lw) => { g.beginPath(); g.ellipse(x, y, Math.abs(rx), Math.abs(ry), 0, 0, 7); g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); } };
  const poly = (g, pts, fill, lw) => { g.beginPath(); pts.forEach(([x, y], k) => k ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); } };
  // 怪獸:身體 + 特徵(角、翅膀、螯、刺、皇冠…),面向右邊,腳底在 (0,0)
  function drawBeast(g, s, act, i) {
    const P = s.placeholder || {}, h = (s.draw_h || 100) * .9, F = new Set(P.features || []), c = P.color || '#999', ac = P.accent || '#fff';
    const body = P.body || 'round', rx = h * (body === 'wide' ? .55 : body === 'tall' ? .34 : .44), ry = h * (body === 'tall' ? .5 : body === 'wide' ? .36 : .42);
    const fly = s.ai === 'fly' || s.ai === 'flyer', cy = -ry - h * (fly ? .1 : .05), lw = Math.max(2, h * .03), flap = Math.sin(i / 6 * 6.283) * .6, boss = s.role !== 'minion';
    if (F.has('cloud')) for (let k = 0; k < 6; k++) ell(g, Math.cos(k) * rx * .9, cy + Math.sin(k) * ry * .8, rx * .45, ry * .4, '#fff', lw);
    if (F.has('wings')) for (const sgn of [-1, 1]) { g.save(); g.translate(-rx * .2, cy - ry * .2); g.rotate(sgn * (.5 + flap * .5) - .3); ell(g, 0, -ry * .6, rx * .35, ry * .7, ac, lw); g.restore(); }
    if (F.has('tail')) { g.lineWidth = h * .08; g.strokeStyle = c; g.lineCap = 'round'; g.beginPath(); g.moveTo(-rx * .7, cy + ry * .4); g.quadraticCurveTo(-rx * 1.5, cy + ry * .2 + flap * 8, -rx * 1.3, cy - ry * .5); g.stroke(); }
    if (F.has('spikes')) for (let k = 0; k < 4; k++) { const a = Math.PI * (.6 + k * .14), x = Math.cos(a) * rx, y = cy - Math.sin(a) * ry; poly(g, [[x - 8, y + 4], [x + Math.cos(a) * h * .14, y - Math.sin(a) * h * .14], [x + 8, y + 2]], ac, lw * .7); }
    if (F.has('shell')) { ell(g, -rx * .55, cy - ry * .1, ry * .75, ry * .75, ac, lw); g.beginPath(); g.arc(-rx * .55, cy - ry * .1, ry * .35, 0, 5); g.stroke(); }
    if (F.has('fins')) poly(g, [[-rx * .2, cy - ry * .9], [-rx * .7, cy - ry * 1.35], [-rx * .7, cy - ry * .6]], ac, lw);
    if (F.has('tentacles')) { g.strokeStyle = c; g.lineWidth = h * .07; g.lineCap = 'round'; for (let k = 0; k < 4; k++) { const x = -rx * .6 + k * rx * .4; g.beginPath(); g.moveTo(x, cy + ry * .6); g.quadraticCurveTo(x + Math.sin(i + k) * 10, cy + ry * 1.2, x + Math.sin(i * 1.3 + k) * 8, -2); g.stroke(); } }
    const bodyC = F.has('cap') ? '#ffe9c4' : c;
    ell(g, 0, cy, rx, ry, bodyC, lw);
    ell(g, rx * .15, cy + ry * .3, rx * .55, ry * .5, 'rgba(255,255,255,.28)');
    if (F.has('cap')) { g.beginPath(); g.ellipse(0, cy - ry * .25, rx * 1.25, ry * .9, 0, Math.PI, 0); g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); [[-.6, -.7], [0, -.95], [.6, -.6]].forEach(([a, b]) => ell(g, rx * a, cy + ry * b, rx * .16, ry * .12, '#fff')); }
    if (F.has('ears')) for (const sgn of [-1, 1]) poly(g, [[sgn * rx * .25 + rx * .1, cy - ry * .8], [sgn * rx * .55 + rx * .1, cy - ry * 1.35], [sgn * rx * .7 + rx * .1, cy - ry * .65]], c, lw);
    if (F.has('horns')) for (const sgn of [-1, 1]) poly(g, [[sgn * rx * .3 + rx * .1, cy - ry * .85], [sgn * rx * .7 + rx * .1, cy - ry * 1.5], [sgn * rx * .5 + rx * .1, cy - ry * .75]], ac, lw);
    if (F.has('horn1')) poly(g, [[rx * .2, cy - ry * .9], [rx * .45, cy - ry * 1.45], [rx * .32, cy - ry * 1.42], [rx * .55, cy - ry * 1.95], [rx * .62, cy - ry * 1.3], [rx * .5, cy - ry * 1.32], [rx * .55, cy - ry * .85]], ac, lw);
    if (F.has('leaf')) { g.save(); g.translate(0, cy - ry); g.rotate(-.4 + flap * .2); ell(g, 0, -ry * .3, rx * .18, ry * .35, '#7cb342', lw); g.restore(); }
    if (F.has('crown')) poly(g, [[-rx * .4, cy - ry * .85], [-rx * .45, cy - ry * 1.35], [-rx * .2, cy - ry * 1.1], [0, cy - ry * 1.45], [rx * .2, cy - ry * 1.1], [rx * .45, cy - ry * 1.35], [rx * .4, cy - ry * .85]], '#ffd23a', lw);
    if (F.has('claws')) for (const k of [0, 1]) { const x = rx * (.85 + k * .1), y = cy + ry * (.15 + k * .35); ell(g, x, y, h * .12, h * .1, c, lw); poly(g, [[x + h * .04, y - 2], [x + h * .16, y - h * .05], [x + h * .13, y + 2]], ac); }
    // 臉:眼睛、眉毛、嘴巴(受傷時打叉)
    const ex = [rx * .12, rx * .55], ey = cy - ry * .2, er = h * .09;
    for (const x of ex) {
      if (act === 'hurt') { g.strokeStyle = INK; g.lineWidth = lw * 1.2; g.beginPath(); g.moveTo(x - er * .7, ey - er * .7); g.lineTo(x + er * .7, ey + er * .7); g.moveTo(x + er * .7, ey - er * .7); g.lineTo(x - er * .7, ey + er * .7); g.stroke(); continue; }
      ell(g, x, ey, er * .85, er, '#fff', lw * .7); ell(g, x + er * .3, ey + er * .1, er * .45, er * .55, INK); ell(g, x + er * .45, ey - er * .25, er * .16, er * .16, '#fff');
      if (boss) { g.strokeStyle = INK; g.lineWidth = lw * 1.1; g.beginPath(); g.moveTo(x - er, ey - er * 1.4); g.lineTo(x + er, ey - er * (x === ex[0] ? .9 : 1.7)); g.stroke(); }
    }
    g.strokeStyle = INK; g.lineWidth = lw; g.beginPath();
    if (boss) { const mx = rx * .3, my = cy + ry * .3; g.moveTo(mx - 12, my); for (let k = 0; k < 4; k++) g.lineTo(mx - 9 + k * 7, my + (k % 2 ? 7 : 0)); } else g.arc(rx * .35, cy + ry * .2, h * .08, .2, 2.9);
    g.stroke();
    if (!fly && !F.has('tentacles') && !F.has('cloud')) { const st = act === 'walk' ? Math.sin(i / 6 * 6.283) * h * .07 : 0; ell(g, -rx * .35 + st, -h * .04, rx * .28, h * .06, c, lw); ell(g, rx * .35 - st, -h * .04, rx * .28, h * .06, c, lw); }
    const E = EA.elemOf(s); { g.font = `${Math.round(h * .16)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(E.icon, -rx * .55, cy - ry * .55); }
  }
  // 佔位圖上的動作提示(揮擊弧線、魔法球、絕招光環、受傷星星)
  function actFx(g, s, act, i) {
    const h = s.draw_h || 100, E = EA.elemOf(s);
    g.save();
    if (act === 'melee' && (i === 3 || i === 4)) { g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 8; g.beginPath(); g.arc(h * .2, -h * .5, h * .5, -1.1, 1.1); g.stroke(); }
    if (act === 'magic' && i >= 1 && i <= 3) { ell(g, h * .45, -h * .75, 6 + i * 5, 6 + i * 5, E.c2); ell(g, h * .45, -h * .75, 3 + i * 3, 3 + i * 3, E.c); }
    if (act === 'ultimate' && i >= 1 && i <= 4) { g.strokeStyle = E.c; g.globalAlpha = .6; g.lineWidth = 6; g.beginPath(); g.arc(0, -h * .5, h * (.55 + i * .08), 0, 7); g.stroke(); }
    if (act === 'hurt') { g.font = `${Math.round(h * .22)}px sans-serif`; g.textAlign = 'center'; g.fillText(i < 3 ? '💥' : '💫', 0, -h * (i < 3 ? 1 : .7)); }
    g.restore();
  }
  // 畫一個角色:有 6 格圖就切格子畫,沒有就畫向量佔位圖。o = { spec, act, i, x, y(腳底), facing(1 右 / -1 左), alpha, acc, label }
  // 這個動作還沒有圖、但已經有待機圖:用待機圖加上佔位圖的動作和攻擊提示,才不會一下真的圖、一下佔位圖
  EA.drawActor = (g, o) => {
    const s = o.spec, A = s.animations || {}, act = o.act, i = o.i, S = EA.sheet[s.id] || {}, own = !!(S[act] && S[act].ok), sh = own ? S[act] : S.idle, dh = s.draw_h || 100;
    if (o.shadowY != null) {      // 飄在空中:地面畫一個橢圓影子,越高越小越淡(shadowY = 地面的 y,高度 = 影子和腳底的差)
      const up = Math.max(0, o.shadowY - o.y), f = Math.max(.35, 1 - up / 420);
      g.save(); g.globalAlpha = (o.alpha == null ? 1 : o.alpha) * .32 * f; g.fillStyle = '#000'; g.beginPath(); g.ellipse(o.x, o.shadowY, (s.box ? s.box[0] : 60) * .5 * f + 6, 7 * f + 2, 0, 0, 7); g.fill(); g.restore();
    }
    g.save(); g.translate(o.x, o.y); if (o.alpha != null) g.globalAlpha *= o.alpha;
    const hero = s.role === 'hero', k = dh / 360, b0 = (A[own ? act : 'idle'] || {}).baseline || A.baseline, bl = b0 > 0 && b0 <= 1 ? b0 : 1;      // baseline:圖裡腳底在格子高度的幾成(新規格 0.92,舊圖 1)
    if (sh && sh.ok && A.frame_w) {
      const X = own && A[act] ? A[act] : {}, fw = X.frame_w || A.frame_w, fh = X.frame_h || A.frame_h, sc = dh / A.frame_h, row = own && X.rows ? Math.min(X.rows - 1, o.row || 0) : 0, col = EA.frameCol(EA.orderOf(A, own ? act : 'idle'), i);      // 縮放永遠照基本格 frame_h
      if (own) { if (o.facing !== (A.face === 'left' ? -1 : 1)) g.scale(-1, 1); }
      else { if (o.facing < 0) g.scale(-1, 1); const p = EA.pose(act, i); g.translate(p.dx, p.dy); g.rotate(p.rot); g.scale(p.sx, p.sy); }
      const flip = !own && A.face === 'left';      // 借用待機圖時:只有圖本身照原圖朝向翻,攻擊提示要朝前進的方向
      if (flip) { g.save(); g.scale(-1, 1); }
      g.drawImage(sh.im, col * fw, row * fh, fw, fh, -fw * sc / 2, -fh * sc * bl, fw * sc, fh * sc);
      if (flip) g.restore();
      if (!own) actFx(g, s, act, i);
      if (hero && o.acc) {
        const ai = EA.accImg(o.acc), off = ((A[act] || {}).acc_offset || [])[i] || [0, 0];
        if (o.facing !== 1 && A.face === 'left') g.scale(-1, 1);
        if (ready(ai)) g.drawImage(ai, -100 * k + off[0], -352 * k + off[1], 200 * k, 360 * k);
      }
    } else {
      if (o.facing < 0) g.scale(-1, 1);
      const p = EA.pose(act, i);
      g.translate(p.dx, p.dy); g.rotate(p.rot); g.scale(p.sx, p.sy);
      if (hero) {
        const im = EA.eelImg((s.placeholder || {}).eel || 'a');
        if (ready(im)) g.drawImage(im, -100 * k, -352 * k, 200 * k, 360 * k); else ell(g, 0, -dh / 2, dh * .2, dh / 2, '#ffa23a', 3);
        const ai = o.acc && EA.accImg(o.acc); if (ready(ai)) g.drawImage(ai, -100 * k, -352 * k, 200 * k, 360 * k);
      } else drawBeast(g, s, act, i);
      actFx(g, s, act, i);
    }
    g.restore();
    if (o.label) {
      const hit = HIT_ACTS.includes(act) && ((A[act] || {}).hit_frames || []).includes(FR[i]), t = `${EA.ACT_ZH[act] || act} ${act} ${FR[i]}/6`;
      g.save(); g.font = 'bold 13px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const w = g.measureText(t).width + 12, y = o.y - dh - 16;
      g.fillStyle = hit ? 'rgba(229,57,53,.92)' : 'rgba(40,40,60,.7)'; g.beginPath(); g.roundRect(o.x - w / 2, y - 10, w, 20, 10); g.fill();
      g.fillStyle = '#fff'; g.fillText(t, o.x, y); g.restore();
    }
  };

  /* ---------- 關卡:把 segments 一段一段接成格子地圖 ----------
     格子:0 空、1 地面、2 浮台(可以從下面跳上去)、3 可以打破的石塊、4 彈簧 */
  const segW = s => s.t === 'arena' || s.t === 'boss' ? 16 : s.w || 3;
  EA.SEG_TYPES = ['flat', 'gap', 'plats', 'move', 'lift', 'break', 'cp', 'arena', 'boss'];
  EA.buildStage = S => {
    const segs = S.segments || [], cols = segs.reduce((a, s) => a + segW(s), 0) + 1, g = new Uint8Array(cols * ROWS);
    const B = { id: S.id, name: S.name, theme: EA.THEME[S.theme] ? S.theme : 'coast', slippery: !!S.slippery, cols, g, items: [], foes: [], movers: [], cps: [], arenas: [], boss: null, portal: null, props: [], top: [] };
    const set = (x, y, v) => { if (x >= 0 && x < cols && y >= 0 && y < ROWS) g[y * cols + x] = v; };
    let c = 0, gy = S.ground || 9, uid = 0;
    const item = (k, x, y) => B.items.push({ id: uid++, k, x, y });
    for (const s of segs) {
      const w = segW(s);
      if (s.dy) gy = Math.max(3, Math.min(10, gy + s.dy));
      const pit = s.t === 'gap' || s.t === 'move' || (s.t === 'plats' && s.pit);
      if (!pit) for (let x = c; x < c + w; x++) for (let y = gy; y < ROWS; y++) set(x, y, 1);
      for (const [dx, h, len] of s.p || []) for (let k = 0; k < len; k++) set(c + dx + k, gy - h, 2);
      if (s.spring != null) set(c + s.spring, gy - 1, 4);
      const len = s.len || 2;
      if (s.t === 'move') B.movers.push({ ax: 'x', x0: (c + 1) * T, x1: (c + w - 1 - len) * T, y: (gy - (s.h || 0)) * T, w: len * T });
      if (s.t === 'lift') B.movers.push({ ax: 'y', x: (c + 1) * T, y0: (gy - 1) * T, y1: (gy - s.up) * T, w: 2 * T });
      if (s.t === 'break') {
        const m = c + (w >> 1);
        for (let y = gy - s.h; y < gy; y++) set(m, y, 3);
        if (s.item === 'chest') { for (let y = gy - s.h; y < gy - 1; y++) set(m + 1, y, 3); item('chest', m + 1, gy - 1); }
      }
      if (s.t === 'cp') B.cps.push({ x: c + 1, y: gy });
      if (s.t === 'arena') B.arenas.push({ id: s.id, x0: c, x1: c + 16, trig: c + 3, spawn: c + 12, y: gy });
      if (s.t === 'boss') { B.boss = { id: s.id, x0: c, x1: c + 16, trig: c + 3, spawn: c + 12, y: gy }; B.portal = { x: c + 14, y: gy }; }
      if (s.coins) for (let k = 0; k < s.coins; k++) { const t = s.coins > 1 ? k / (s.coins - 1) : .5; item('coin', c + 1 + Math.round(t * Math.max(0, w - 3)), gy - 2 - Math.round(Math.sin(t * Math.PI) * 1.5)); }
      if (s.heal != null) item('heal', c + s.heal, gy - 1);
      if (s.mana != null) item('mana', c + s.mana, gy - 1);
      for (const [id, dx, h] of s.foes || []) B.foes.push({ uid: uid++, id, x: c + dx, y: gy - (h || 0) });
      if (!pit && s.t !== 'arena' && s.t !== 'boss' && s.t !== 'break' && w >= 5) B.props.push({ x: c + w - 2, y: gy, k: (c >> 1) % 3 });
      if (s.t === 'lift') gy = Math.max(3, gy - s.up);
      c += w;
    }
    for (let y = 0; y < ROWS; y++) set(cols - 1, y, 1);         // 最右邊是牆
    B.start = { x: 2, y: S.ground || 9 };
    for (const it of B.items) if (it.k === 'coin') while (it.y > 0 && g[it.y * cols + it.x] && g[it.y * cols + it.x] !== 2) it.y--;   // 星星幣不要卡在牆裡
    for (let x = 0; x < cols; x++) { let y = 0; while (y < ROWS && g[y * cols + x] !== 1) y++; B.top[x] = y; }
    return B;
  };

  /* ---------- 關卡檢查:從起點走得到哪裡、有沒有「進得去出不來」的死路 ----------
     站立點 (x,y) = 角色下半身所在的格子(腳下 y+1 要能站)。破得掉的石塊當作可以通過;移動平台走過的格子當作浮台。 */
  EA.checkStage = (B, jump = 14.5, D) => {
    const R = EA.reach(jump), { cols, g } = B, P = [];
    const at = (x, y) => g[y * cols + x], ride = new Set();
    for (const m of B.movers) {
      if (m.ax === 'x') for (let x = m.x0 / T; x < (m.x1 + m.w) / T; x++) ride.add(x * 32 + m.y / T);
      else for (let y = m.y1 / T; y <= m.y0 / T; y++) for (let x = m.x / T; x < (m.x + m.w) / T; x++) ride.add(x * 32 + y);
    }
    const solid = (x, y) => x < 0 || x >= cols || (y >= 0 && y < ROWS && at(x, y) === 1);
    const sup = (x, y) => y >= 0 && y < ROWS && x >= 0 && x < cols && (at(x, y) > 0 || ride.has(x * 32 + y));
    const stand = (x, y) => y >= 1 && y < ROWS - 1 && !solid(x, y) && !solid(x, y - 1) && sup(x, y + 1);
    const clear = (x0, x1, y0, y1) => { for (let k = Math.min(x0, x1); k <= Math.max(x0, x1); k++) for (let r = Math.min(y0, y1); r <= Math.max(y0, y1); r++) if (solid(k, r)) return false; return true; };
    const N = new Map();
    const node = (x, y) => {
      const key = x * 32 + y; if (N.has(key)) return N.get(key);
      const out = [], up = y + 1 < ROWS && at(x, y + 1) === 4 ? R.spring : R.up; let pit = false;
      for (const d of [-1, 1]) {
        if (stand(x + d, y)) { out.push((x + d) * 32 + y); continue; }
        if (solid(x + d, y) || solid(x + d, y - 1)) continue;
        let yy = y; while (yy < ROWS && !stand(x + d, yy) && !solid(x + d, yy)) yy++;      // 走出邊緣往下掉
        if (yy >= ROWS) pit = true; else if (stand(x + d, yy)) out.push((x + d) * 32 + yy);
      }
      for (let tx = x - R.x; tx <= x + R.x; tx++) for (let ty = y - up; ty <= y + 8; ty++) {
        if ((tx === x && ty === y) || !stand(tx, ty)) continue;
        const hy = Math.min(y, ty);
        if (clear(x, tx, hy - 1, hy) && clear(x, x, hy - 1, y) && clear(tx, tx, hy - 1, ty)) out.push(tx * 32 + ty);
      }
      const n = { x, y, out, pit }; N.set(key, n); return n;
    };
    const sx = B.start.x, sy = B.start.y - 1;
    if (!stand(sx, sy)) P.push('起點站不住');
    const seen = new Set([sx * 32 + sy]), q = [sx * 32 + sy];
    while (q.length) { const k = q.shift(), n = node(k >> 5, k & 31); for (const o of n.out) if (!seen.has(o)) { seen.add(o); q.push(o); } }
    const can = (x, y) => seen.has(x * 32 + y - 1);
    const goalK = B.portal ? B.portal.x * 32 + B.portal.y - 1 : -1, rev = new Map();
    for (const k of seen) for (const o of N.get(k).out) { if (!rev.has(o)) rev.set(o, []); rev.get(o).push(k); }
    const good = new Set([goalK, ...[...seen].filter(k => N.get(k).pit)]), q2 = [...good];   // 走得到終點,或掉進坑重來(不會卡死)
    while (q2.length) { const k = q2.shift(); for (const p of rev.get(k) || []) if (!good.has(p)) { good.add(p); q2.push(p); } }
    const dead = [...seen].filter(k => !good.has(k)).map(k => [k >> 5, k & 31]);
    const r = { goal: seen.has(goalK), cps: B.cps.map(c => can(c.x, c.y)), arenas: B.arenas.map(a => can(a.trig, a.y)), boss: !!B.boss && can(B.boss.trig, B.boss.y), dead, nodes: seen.size };
    if (B.arenas.length !== 3) P.push(`小魔王菁英戰要 3 場(現在 ${B.arenas.length} 場)`);
    if (!B.boss) P.push('沒有大魔王房');
    if (!B.cps.length) P.push('沒有檢查點');
    if (!r.goal) P.push('走不到終點傳送門');
    r.cps.forEach((v, k) => v || P.push(`第 ${k + 1} 個檢查點走不到`));
    r.arenas.forEach((v, k) => v || P.push(`第 ${k + 1} 場小魔王戰走不到`));
    if (B.boss && !r.boss) P.push('大魔王房走不到');
    if (dead.length) P.push(`有 ${dead.length} 個死路站點,例如第 ${dead[0][0]} 格`);
    if (D) {      // 關卡裡寫的角色要存在、而且身分對
      const role = id => (D.specs[id] || {}).role;
      B.arenas.forEach(a => { if (role(a.id) !== 'miniboss') P.push(`菁英戰 ${a.id} 不是小魔王`); });
      if (B.boss && role(B.boss.id) !== 'boss') P.push(`大魔王房 ${B.boss.id} 不是大魔王`);
      B.foes.forEach(f => { if (role(f.id) !== 'minion') P.push(`小兵 ${f.id} 不是小兵`); });
    }
    r.problems = P; r.ok = !P.length;
    return r;
  };
  EA.checkStageJSON = S => (S.segments || []).map((s, k) => EA.SEG_TYPES.includes(s.t) ? null : `第 ${k + 1} 段的種類 ${s.t} 不認得`).filter(Boolean);
})();
