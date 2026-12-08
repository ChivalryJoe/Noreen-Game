'use strict';
/* ===== 怪獸上傳工具 =====
   貼上怪獸 JSON、選圖片(主圖 + 7 個動作各一張「橫向 1 列 6 格」),送出後自動去背、切 6 格、對齊腳底、縮成遊戲用的尺寸,
   存進 eel_adventure 對應的資料夾,manifest.json 也一起更新(儀表板重新整理就看得到)。
   ID:Monster_第幾關_編號;編號 1 = 大魔王(assets/bosses/),2、3、4 = 小魔王(assets/monsters/)。ID 已經有了就覆蓋,沒有就新建。
   主角(Hero_…)和小兵(Minion_關_編號)只能換已經有的角色的圖和資料,位置照 manifest。
   存檔靠 serve.ps1:這台電腦用 localhost 開,或手機輸入 serve.ps1 視窗上的配對碼。
   GitHub Pages 上、儀表板貼過 Token(tools/github.js):讀 GitHub 上最新的資料檢查,送出時把 JSON 和原圖放進 inbox/(一個 commit),
   GitHub Actions 用這一頁(?auto=1)照一樣的流程處理。其他網址(試看版)只檢查、預覽,不存檔。 */
(function () {
  let BASE = '../';
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clone = o => JSON.parse(JSON.stringify(o));
  const SLOTS = [['portrait', '① 主圖(正面照,當圖示)'], ['idle', '② 待機呼吸'], ['walk', '③ 走路移動'], ['jump', '④ 跳躍騰空'],
    ['melee', '⑤ 近戰物理攻擊'], ['magic', '⑥ 遠程魔法攻擊'], ['ultimate', '⑦ 專屬華麗大絕招'], ['hurt', '⑧ 受擊與擊敗反應']];
  const FRAME = { boss: 512, miniboss: 320, minion: 192, hero: 256 }, PIC = 256, MAXPX = 8e6;     // 工作畫布最多 800 萬像素(電腦端處理用;手機端上傳前先縮到 800 萬)
  const GROUP = { hero: 'heroes', minion: 'minions', miniboss: 'minibosses', boss: 'bosses' }, ROLE_TAG = { hero: '🐍 主角', minion: '👾 小兵', miniboss: '😈 小魔王', boss: '👑 大魔王' };
  const U = EA.U = { D: null, can: false, gh: false, ghErr: '', job: null, code: '', slots: {}, user: null, info: {}, spec: null, ok: false, faceTouched: false };     // 測試會讀這裡
  try { U.code = localStorage.getItem('eel.upload.code') || ''; } catch (e) { }

  /* ---------- 讀 JSON、ID ---------- */
  function readJSON(t) {
    t = t.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');     // 從聊天視窗複製常會帶著 ``` 框
    if (!t) return {};
    const obj = o => o && typeof o === 'object' && !Array.isArray(o) ? { user: o } : { err: 'JSON 要是一個 { … } 物件' };
    try { return obj(JSON.parse(t)); } catch (e) {
      if (/[“”]/.test(t)) try { return Object.assign(obj(JSON.parse(t.replace(/[“”]/g, '"'))), { note: '把彎引號 “ ” 換成了直引號' }); } catch (e2) { }
      return { err: 'JSON 格式有錯:' + e.message };
    }
  }
  U.parseId = id => {
    const m = /^Monster_([1-9]\d*)_(\d+)$/.exec(id || ''), n = U.D ? U.D.man.stages.length : 5;
    if (!m) {      // 主角、小兵:只認 manifest 裡已經有的 ID
      const e = U.D && [...U.D.man.heroes, ...U.D.man.minions].find(x => x.id === id);
      return e ? { id, stage: e.stage, role: e.role, path: e.spec } : { err: 'ID 要寫成 Monster_第幾關_編號(例如 Monster_1_1),或是已經有的主角、小兵 ID(例如 Hero_Xiaoju、Minion_1_1)' };
    }
    const stage = +m[1], k = +m[2], role = k === 1 ? 'boss' : 'miniboss';
    if (k < 1 || k > 4) return { err: '編號只能是 1(大魔王)或 2、3、4(小魔王)' };
    if (stage > n) return { err: `還沒有第 ${stage} 關(現在有 ${n} 關)` };
    return { id, stage, k, role, path: `assets/${EA.ROLE_DIR[role]}/${id}/spec.json` };
  };

  /* ---------- 從動作說明找攻擊判定格:「第N格…觸發/判定」,第 N 格是從圖的左邊數 ---------- */
  const CN = { 一: 1, 二: 2, 兩: 2, 三: 3, 四: 4, 五: 5, 六: 6 }, D1 = '([1-6１-６一二兩三四五六])';
  const num = c => CN[c] || (c.charCodeAt(0) > 0xFF00 ? c.charCodeAt(0) - 0xFF10 : +c);
  const REF = new RegExp(`第\\s*${D1}\\s*格(?:\\s*(至|到|~|～|-|－|—|、|與|和|及)\\s*第?\\s*${D1}\\s*格)?`, 'g');
  function cellsNear(text, kw) {      // 每個關鍵字往前找最近的「第N格」「第N格至第M格」「第N格與第M格」
    const refs = [], out = new Set(); let m;
    REF.lastIndex = 0;
    while ((m = REF.exec(text))) {
      const a = num(m[1]), b = m[3] ? num(m[3]) : a, list = !m[2] || /[、與和及]/.test(m[2]);
      refs.push({ end: m.index + m[0].length, cells: list ? [a, b] : Array.from({ length: Math.abs(b - a) + 1 }, (_, i) => Math.min(a, b) + i) });
    }
    const re = new RegExp(kw, 'g');
    while ((m = re.exec(text))) { const r = refs.filter(x => x.end <= m.index).pop(); if (r) r.cells.forEach(n => out.add(n)); }
    return out;
  }
  const toFr = (set, dir) => EA.FR.filter((f, i) => set.has(dir === 'right_to_left' ? 6 - i : i + 1));     // right_to_left:第 6 格是 F1
  U.hits = (text, dir) => toFr(cellsNear(String(text || ''), '判定|觸發|命中|擊中|打中'), dir);
  U.split = (text, dir) => {
    const t = String(text || ''), stun = toFr(cellsNear(t, '硬直|受擊|後仰|吃痛'), dir), down = toFr(cellsNear(t, '擊敗|倒地|倒下|暈倒|昏倒|暈|昏|KO'), dir);
    const row = L => L.length && EA.FR.indexOf(L[L.length - 1]) - EA.FR.indexOf(L[0]) === L.length - 1;      // 要是連續的幾格
    return row(stun) && row(down) && !stun.some(f => down.includes(f)) ? { stun, down } : null;
  };

  /* ---------- 合成規格:有 ID 就用現在的規格當底(覆蓋),沒有就借同身分的第一隻(新建) ---------- */
  const TXT = ['name', 'name_en', 'magic_element', 'melee_name', 'melee_desc', 'magic_name', 'magic_desc', 'ultimate_name', 'ultimate_desc'];
  U.buildSpec = (user, info, face, hasPic) => {
    const D = U.D, cur = D.specs[info.id], isNew = !(cur && !cur._err && cur.animations), notes = [];
    let s;
    if (!isNew) s = clone(cur);
    else {
      if (!user) return { err: ['這是新的怪獸,要貼上 JSON(名字、屬性、招式說明)'] };
      const e = D.man[GROUP[info.role]].find(x => D.specs[x.id] && !D.specs[x.id]._err && D.specs[x.id].animations);
      if (!e) return { err: ['找不到可以當範本的' + EA.ROLE_ZH[info.role]] };
      s = clone(D.specs[e.id]);      // 只借數值、AI、大小、階段;文字和動作說明下面會換成 JSON 的
      delete s.portrait;
      for (const a of EA.ACTIONS) if (s.animations[a]) { delete s.animations[a].key_timings; delete s.animations[a].direction; }
    }
    delete s._path; delete s._err;
    if (user) {
      const prev = !isNew && cur.template === false && cur.name === user.name ? cur : {};      // 同一隻(名字一樣)再上傳:JSON 沒寫的招式名沿用之前的
      for (const k of TXT) delete s[k];      // 覆蓋:文字全部換成貼上的(沒寫的不會留下舊怪獸的字)
      for (const [k, v] of Object.entries(user)) if (k !== 'animations' && k !== 'stats') s[k] = clone(v);
      if (user.stats && typeof user.stats === 'object') s.stats = Object.assign({}, s.stats, user.stats);
      const UA = user.animations && typeof user.animations === 'object' ? user.animations : {};
      for (const k of ['order', 'face', 'frame_w', 'frame_h']) if (UA[k] != null) s.animations[k] = UA[k];
      for (const a of EA.ACTIONS) {
        const ua = UA[a] && typeof UA[a] === 'object' ? UA[a] : {}, x = s.animations[a] = s.animations[a] || {};
        delete x.key_timings; delete x.direction;
        Object.assign(x, clone(ua));
        const dir = EA.orderOf(s.animations, a), kt = typeof x.key_timings === 'string' ? x.key_timings : '';
        if (EA.HIT_ACTS.includes(a) && !ua.hit_frames && kt) {
          const h = U.hits(kt, dir);
          if (h.length) x.hit_frames = h; else notes.push(`${EA.ACT_ZH[a]}:說明裡找不到「第N格…判定/觸發」,攻擊判定格先用原本的 ${(x.hit_frames || []).join('、') || '(沒有)'}`);
        }
        if (a === 'hurt' && !ua.split && kt) { const sp = U.split(kt, dir); if (sp) x.split = sp; else notes.push('受傷:說明裡分不出哪幾格是「硬直」、哪幾格是「倒下」,先用原本的分法'); }
      }
      for (const [k, w] of [['melee_name', '近戰攻擊'], ['magic_name', '魔法攻擊']]) if (!s[k]) { s[k] = prev[k] || w; if (!prev[k]) notes.push(`JSON 沒有 ${k},先叫「${w}」,可以在儀表板改`); }
      if (user.role != null && user.role !== info.role) notes.push(`JSON 的 role 寫 ${user.role},照 ID 規則改成 ${info.role}(${EA.ROLE_ZH[info.role]})`);
      if (user.stage != null && user.stage !== info.stage) notes.push(`JSON 的 stage 寫 ${user.stage},照 ID 改成第 ${info.stage} 關`);
      s.template = false;
    }
    Object.assign(s, { id: info.id, role: info.role, stage: info.stage, json_file: info.path });
    for (const a of EA.ACTIONS) if (s.animations[a]) s.animations[a].file = `${info.id}_${a}.png`;
    if (face) s.animations.face = face;
    if (hasPic) s.portrait = `${info.id}_portrait.png`;
    return { spec: s, notes, isNew };
  };
  U.manPut = (m, info, name) => {      // manifest:放進這個身分的名單(別的名單有同 ID 就拿掉),依關卡、ID 排好
    const G = GROUP[info.role], e = { id: info.id, name, role: info.role, stage: info.stage, spec: info.path };
    for (const g of ['heroes', 'minions', 'minibosses', 'bosses']) if (g !== G) m[g] = (m[g] || []).filter(x => x.id !== info.id);
    const L = m[G] = m[G] || [], o = L.find(x => x.id === info.id);
    if (o) Object.assign(o, e); else { L.push(e); L.sort((a, b) => a.stage - b.stage || (a.id < b.id ? -1 : 1)); }
    return m;
  };

  /* ---------- 圖片:去背 → 切 6 格 → 留主體 → 對齊腳底、同一個比例縮放 ---------- */
  const loadImage = file => new Promise((res, rej) => { const u = URL.createObjectURL(file), im = new Image(); im.onload = () => { URL.revokeObjectURL(u); res(im); }; im.onerror = () => { URL.revokeObjectURL(u); rej(new Error('讀不出這張圖')); }; im.src = u; });
  function cutout(d, W, H) {      // 從邊框往內把「和背景同色」的地方挖空,邊緣那一圈再把混到的背景色變透明(不會有白邊)
    const p = d.data, n = W * H, border = [];
    for (let x = 0; x < W; x++) border.push(x, (H - 1) * W + x);
    for (let y = 1; y < H - 1; y++) border.push(y * W, y * W + W - 1);
    if (border.filter(i => p[i * 4 + 3] < 128).length > border.length / 2) return 'alpha';      // 本來就是透明背景
    const med = [0, 1, 2].map(ch => { const v = border.map(i => p[i * 4 + ch]).sort((a, b) => a - b); return v[v.length >> 1]; });
    const light = Math.min(...med) >= 175 && Math.max(...med) - Math.min(...med) <= 24;      // 白底或灰白格子底(假透明格子的灰常是 #ccc 或 #c0c0c0,JPEG 還會再暗一點)
    const isBg = i => {
      const r = p[i * 4], g = p[i * 4 + 1], b = p[i * 4 + 2];
      if (p[i * 4 + 3] < 128) return true;
      return light ? Math.min(r, g, b) >= 175 && Math.max(r, g, b) - Math.min(r, g, b) <= 28 : (r - med[0]) ** 2 + (g - med[1]) ** 2 + (b - med[2]) ** 2 <= 2304;
    };
    const bg = new Uint8Array(n), st = new Int32Array(n); let sp = 0;
    for (const i of border) if (!bg[i] && isBg(i)) { bg[i] = 1; st[sp++] = i; }
    while (sp) {
      const i = st[--sp], x = i % W;
      if (x > 0 && !bg[i - 1] && isBg(i - 1)) { bg[i - 1] = 1; st[sp++] = i - 1; }
      if (x < W - 1 && !bg[i + 1] && isBg(i + 1)) { bg[i + 1] = 1; st[sp++] = i + 1; }
      if (i >= W && !bg[i - W] && isBg(i - W)) { bg[i - W] = 1; st[sp++] = i - W; }
      if (i < n - W && !bg[i + W] && isBg(i + W)) { bg[i + W] = 1; st[sp++] = i + W; }
    }
    const pure = light ? i => Math.min(p[i * 4], p[i * 4 + 1], p[i * 4 + 2]) >= 250 : i => (p[i * 4] - med[0]) ** 2 + (p[i * 4 + 1] - med[1]) ** 2 + (p[i * 4 + 2] - med[2]) ** 2 <= 100;
    d.pockets = pockets(p, W, H, bg, isBg, pure);
    const B = light ? [255, 255, 255] : med;
    for (let i = 0; i < n; i++) {
      if (bg[i]) { p[i * 4 + 3] = 0; continue; }
      const x = i % W;
      if (!((x > 0 && bg[i - 1]) || (x < W - 1 && bg[i + 1]) || (i >= W && bg[i - W]) || (i < n - W && bg[i + W]))) continue;
      let a = 0;
      for (let ch = 0; ch < 3; ch++) { const c = p[i * 4 + ch], b = B[ch]; a = Math.max(a, c > b ? (c - b) / (255 - b || 1) : c < b ? (b - c) / (b || 1) : 0); }
      if (a <= 0.02) { p[i * 4 + 3] = 0; continue; }
      for (let ch = 0; ch < 3; ch++) p[i * 4 + ch] = Math.round((p[i * 4 + ch] - B[ch]) / a + B[ch]);
      p[i * 4 + 3] = Math.round(p[i * 4 + 3] * a);
    }
    return light ? 'white' : 'color';
  }
  function pockets(p, W, H, bg, isBg, pure) {      // 被手臂和身體圍住的背景(從邊框挖不到):跟背景同色、離外面很近、周圍是深色描邊的才挖掉
    const n = W * H, nb = (i, f) => { const x = i % W; if (x > 0) f(i - 1); if (x < W - 1) f(i + 1); if (i >= W) f(i - W); if (i < n - W) f(i + W); };
    let top = H, bot = -1;
    for (let i = 0; i < n; i++) if (!bg[i]) { const y = (i / W) | 0; if (y < top) top = y; bot = y; }
    const R = Math.min(250, Math.max(4, Math.round((bot - top) * .06)));      // 怪獸身高的 6%:眼睛反光離外面比較遠(約 8% 以上),不會被挖
    const dist = new Uint8Array(n); let fr = [];
    for (let i = 0; i < n; i++) if (!bg[i]) { let e = false; nb(i, j => { if (bg[j]) e = true; }); if (e) { dist[i] = 1; fr.push(i); } }
    for (let d = 2; d <= R && fr.length; d++) { const nx = []; for (const i of fr) nb(i, j => { if (!bg[j] && !dist[j]) { dist[j] = d; nx.push(j); } }); fr = nx; }
    const seen = new Uint8Array(n), mark = new Int32Array(n); let id = 0, cnt = 0;
    for (let i0 = 0; i0 < n; i0++) {
      if (bg[i0] || seen[i0] || !isBg(i0)) continue;
      const c = [i0]; seen[i0] = 1; let near = 0, np = 0;
      for (let k = 0; k < c.length; k++) { const i = c[k]; if (dist[i] && (!near || dist[i] < near)) near = dist[i]; if (pure(i)) np++; nb(i, j => { if (!bg[j] && !seen[j] && isBg(j)) { seen[j] = 1; c.push(j); } }); }
      if (c.length < 12 || !near || np < c.length * .25) continue;      // 細長的口袋邊緣多,純白只佔 3~4 成;身體上的淺色亮面幾乎沒有純白
      id++; for (const i of c) mark[i] = -id;
      let ring = c, dark = 0, tot = 0;      // 往外 4 像素一圈:手臂和身體之間的口袋會碰到深色描邊(約 6 成),魔法光球的白心旁邊是亮的(0)
      for (let s = 0; s < 4; s++) { const nx = []; for (const i of ring) nb(i, j => { if (mark[j] === id || mark[j] === -id || bg[j]) return; mark[j] = id; nx.push(j); tot++; if (Math.max(p[j * 4], p[j * 4 + 1], p[j * 4 + 2]) < 170) dark++; }); ring = nx; }
      if (dark < tot * .3) continue;
      for (const i of c) bg[i] = 1;
      cnt++;
    }
    return cnt;
  }
  function keepMain(d, W, H, x0, x1) {      // 一格裡:留下最大的一塊和它旁邊的東西,擦掉遠處的小點(浮水印、雜點);算出範圍和下半身的中心
    const p = d.data, w = x1 - x0, lab = new Int32Array(w * H), comps = [], st = [], on = (x, y) => p[(y * W + x0 + x) * 4 + 3] > 40;
    for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) {
      if (lab[y * w + x] || !on(x, y)) continue;
      const c = { id: comps.length + 1, n: 0, x0: x, x1: x, y0: y, y1: y, lo: 0, sat: 0 }; comps.push(c); lab[y * w + x] = c.id; st.push(y * w + x);
      while (st.length) {
        const q = st.pop(), qx = q % w, qy = (q / w) | 0, i = (qy * W + x0 + qx) * 4, mn = Math.min(p[i], p[i + 1], p[i + 2]); c.n++; c.lo += mn; c.sat += Math.max(p[i], p[i + 1], p[i + 2]) - mn;
        if (qx < c.x0) c.x0 = qx; if (qx > c.x1) c.x1 = qx; if (qy > c.y1) c.y1 = qy;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = qx + dx, ny = qy + dy;
          if (nx >= 0 && ny >= 0 && nx < w && ny < H && !lab[ny * w + nx] && on(nx, ny)) { lab[ny * w + nx] = c.id; st.push(ny * w + nx); }
        }
      }
    }
    if (!comps.length) return { x0, x1, empty: true };
    const L = comps.reduce((a, b) => b.n > a.n ? b : a), mx = (L.x1 - L.x0) * .25, my = (L.y1 - L.y0) * .25, keep = new Uint8Array(comps.length + 1);
    const bgLike = c => c.lo / c.n >= 170 && c.sat / c.n <= 40;      // 淺灰白的小碎塊多半是沒挖乾淨的背景
    for (const c of comps) keep[c.id] = c.n >= L.n * .03 || (!bgLike(c) && c.x0 >= L.x0 - mx && c.x1 <= L.x1 + mx && c.y0 >= L.y0 - my && c.y1 <= L.y1 + my) ? 1 : 0;
    let bx0 = w, bx1 = -1, by0 = H, by1 = -1;
    for (let j = 0; j < lab.length; j++) {
      const id = lab[j]; if (!id) continue;
      const x = j % w, y = (j / w) | 0;
      if (!keep[id]) { p[(y * W + x0 + x) * 4 + 3] = 0; continue; }
      if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y;
    }
    let sx = 0, sn = 0;
    for (let y = Math.ceil(by1 - (by1 - by0) * .25); y <= by1; y++) for (let x = bx0; x <= bx1; x++) if (keep[lab[y * w + x]]) { sx += x; sn++; }
    const P = 2, X0 = Math.max(0, bx0 - P), Y0 = Math.max(0, by0 - P);      // 多留 2 像素,邊緣的半透明不會被切掉
    const big = comps.filter(c => c.n >= L.n * .25).length;
    return { x0, x1, big, bx: x0 + X0, by: Y0, bw: Math.min(w - 1, bx1 + P) - X0 + 1, bh: Math.min(H - 1, by1 + P) - Y0 + 1, ax: x0 + (sn ? sx / sn : (bx0 + bx1) / 2),
      mb: [x0 + L.x0, L.y0, L.x1 - L.x0 + 1, L.y1 - L.y0 + 1] };      // mb:最大那一塊(怪獸本體)的範圍,算身高和裁圖示用,旁邊飄的特效不算
  }
  function framesN(d, W, H, N) {      // 在寬的 1/N、2/N… 附近找最空的直線當分界(圖沒有剛好等分也切得對)
    const p = d.data, col = new Uint32Array(W), cuts = [0], half = W / (2 * N);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (p[(y * W + x) * 4 + 3] > 40) col[x]++;
    for (let k = 1; k < N; k++) {
      const b = Math.round(W * k / N); let best = b, bv = Infinity;
      for (let x = Math.max(cuts[k - 1] + 1, Math.round(b - half * .8)); x <= Math.min(W - 1, Math.round(b + half * .8)); x++) { const v = col[x] * W + Math.abs(x - b); if (v < bv) { bv = v; best = x; } }
      cuts.push(best);
    }
    cuts.push(W);
    return cuts.slice(0, N).map((x0, k) => Object.assign(keepMain(d, W, H, x0, cuts[k + 1]), { cutDirty: k > 0 && col[x0] > 0 }));      // cutDirty:分界線上還有東西 = 這格和上一格的內容連在一起,可能被切到
  }
  const frames6 = (d, W, H) => framesN(d, W, H, 6);
  U.analyze = async (key, file) => {
    const im = file instanceof Blob ? await loadImage(file) : file, w0 = im.naturalWidth || im.width, h0 = im.naturalHeight || im.height;
    const k = Math.min(1, Math.sqrt(MAXPX / (w0 * h0))), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w0 * k)); c.height = Math.max(1, Math.round(h0 * k));
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, c.width, c.height);
    const d = g.getImageData(0, 0, c.width, c.height), mode = cutout(d, c.width, c.height);
    const F = key === 'portrait' ? [keepMain(d, c.width, c.height, 0, c.width)] : frames6(d, c.width, c.height);
    g.putImageData(d, 0, 0);
    return { c, F, H: c.height, mode, size: [w0, h0], ratio: w0 / h0, pockets: d.pockets || 0 };
  };
  const tall2 = an => { const h = an.F.filter(f => !f.empty).map(f => f.mb[3]).sort((a, b) => b - a); return h.length ? h[Math.min(1, h.length - 1)] / an.H : 0; };     // 本體第二高的那格 ≈ 站著的身高(佔整張圖高的比例);特效不算,分開上傳的動作圖才會一樣大
  U.sheetOut = (an, fw, fh, ref) => {      // ref:待機圖的身高比例。每張都用它換算,7 個動作的怪獸才會一樣大
    const F = an.F.filter(f => !f.empty); if (!F.length) return null;
    let s = .86 * fh / ((ref || tall2(an)) * an.H);
    for (const f of F) s = Math.min(s, .98 * fh / f.bh, .98 * fw / f.bw);      // 最大的那格(大招特效)也要放得下
    const out = document.createElement('canvas'); out.width = fw * 6; out.height = fh;
    const g = out.getContext('2d'); g.imageSmoothingQuality = 'high';
    an.F.forEach((f, k) => {
      if (f.empty) return;
      const w = f.bw * s, h = f.bh * s, x = Math.max(0, Math.min(fw - w, fw / 2 - (f.ax - f.bx) * s));      // 下半身中心放在格子正中間,腳底貼齊格子底
      g.drawImage(an.c, f.bx, f.by, f.bw, f.bh, k * fw + x, fh - h, w, h);
    });
    out.dataset.scale = s.toFixed(3);
    return out;
  };
  U.picOut = an => {      // 圖示:以怪獸本體為中心裁成正方形(血條上只有 26 像素,周圍的特效會被裁掉一些)
    const f = an.F[0]; if (f.empty) return null;
    const [mx, my, mw, mh] = f.mb, side = Math.max(mw, mh) / .92, sx = mx + mw / 2 - side / 2, sy = my + mh / 2 - side / 2, k = PIC / side;
    const x0 = Math.max(0, sx), y0 = Math.max(0, sy), x1 = Math.min(an.c.width, sx + side), y1 = Math.min(an.c.height, sy + side);
    const out = document.createElement('canvas'); out.width = out.height = PIC;
    const g = out.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(an.c, x0, y0, x1 - x0, y1 - y0, (x0 - sx) * k, (y0 - sy) * k, (x1 - x0) * k, (y1 - y0) * k);
    return out;
  };
  function composeAll(fw, fh) {
    const idle = U.slots.idle && U.slots.idle.an, ref = idle ? tall2(idle) : 0;
    for (const [k, S] of Object.entries(U.slots)) {
      if (!S.an) continue;
      const key = k === 'portrait' ? 'pic' : `${fw}x${fh}/${ref}`;
      if (S.key === key) continue;
      S.key = key; S.out = k === 'portrait' ? U.picOut(S.an) : U.sheetOut(S.an, fw, fh, ref);
      slotRender(k);
    }
  }

  /* ---------- v2:多列 / N 格、黑底特效、腳底基準線 92%、品質檢查(給 ingest 用,自動模式 ?auto=2) ----------
     slot 的列數、格數、底色、來源格倍數都來自 manifest.json 的 slots。回傳 { canvas, checks:[{level:'error'|'warn',msg}], … }。 */
  const BL = .92, TARGET = .86, OUT_MAX = 1.5;      // 腳底在格高的 92%;怪獸站著的身高 = 格高的 86%;大絕招成品格子最多是本體格的 1.5 倍
  function keyBlack(d) {      // 黑底特效:亮度當透明度(最亮的那個色頻 = 不透明度),顏色還原成「疊在黑底上看起來一樣」
    const p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      const a = Math.max(p[i], p[i + 1], p[i + 2]);
      if (a < 10) { p[i + 3] = 0; continue; }
      const k = 255 / a; p[i] = Math.min(255, p[i] * k); p[i + 1] = Math.min(255, p[i + 1] * k); p[i + 2] = Math.min(255, p[i + 2] * k); p[i + 3] = Math.round(a * p[i + 3] / 255);
    }
  }
  function rowCuts(d, W, H, R) {      // 多列圖:在高的 1/R… 附近找最空的橫線當分界
    const p = d.data, row = new Uint32Array(H), cuts = [0], half = H / (2 * R);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (p[(y * W + x) * 4 + 3] > 40) row[y]++;
    for (let k = 1; k < R; k++) {
      const b = Math.round(H * k / R); let best = b, bv = Infinity;
      for (let y = Math.max(cuts[k - 1] + 1, Math.round(b - half * .8)); y <= Math.min(H - 1, Math.round(b + half * .8)); y++) { const v = row[y] * H + Math.abs(y - b); if (v < bv) { bv = v; best = y; } }
      cuts.push(best);
    }
    cuts.push(H); return cuts;
  }
  function mainHue(d, W, f) {      // 怪獸的主色調(色相 0~360):只看飽和的像素;太淡(白、灰、黑)的怪獸回傳 null,不拿來比
    const p = d.data, bins = new Float64Array(36); let tot = 0, col = 0;
    const [mx, my, mw, mh] = f.mb;
    for (let y = my; y < my + mh; y += 2) for (let x = mx; x < mx + mw; x += 2) {
      const i = (y * W + x) * 4; if (p[i + 3] < 200) continue; tot++;
      const r = p[i], g = p[i + 1], b = p[i + 2], mxv = Math.max(r, g, b), mnv = Math.min(r, g, b), s = mxv ? (mxv - mnv) / mxv : 0; if (s < .25 || mxv < 60) continue;
      let h = mxv === r ? ((g - b) / (mxv - mnv)) % 6 : mxv === g ? (b - r) / (mxv - mnv) + 2 : (r - g) / (mxv - mnv) + 4; h = (h * 60 + 360) % 360;
      bins[Math.floor(h / 10) % 36] += s; col++;
    }
    if (!tot || col < tot * .04) return null;
    let bi = 0; for (let k = 1; k < 36; k++) if (bins[k] > bins[bi]) bi = k;
    return bi * 10 + 5;
  }
  // 把一張原圖處理成 slot 規定的樣子。ctx = { fw, fh(角色的基本格大小), refFrac(待機圖的身高比例,沒有就用這張自己的) }
  U.v2 = async (file, key, ctx) => {
    const def = U.D.man.slots[key]; if (!def) throw new Error('不認得的圖種類:' + key);
    const checks = [], add = (level, msg) => checks.push({ level, msg }), R = def.rows.length, cs = def.cell_scale || 1, black = def.bg === 'black';
    const im = await loadImage(file), w0 = im.naturalWidth || im.width, h0 = im.naturalHeight || im.height;
    const k0 = Math.min(1, Math.sqrt(MAXPX / (w0 * h0))), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w0 * k0)); c.height = Math.max(1, Math.round(h0 * k0));
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, c.width, c.height);
    const W = c.width, H = c.height, d = g.getImageData(0, 0, W, H);
    let mode;
    if (black) {
      const b = [], P = d.data; for (let x = 0; x < W; x += 7) b.push(Math.max(P[x * 4], P[x * 4 + 1], P[x * 4 + 2]), Math.max(P[((H - 1) * W + x) * 4], P[((H - 1) * W + x) * 4 + 1], P[((H - 1) * W + x) * 4 + 2]));
      b.sort((a, z) => a - z); if (b[b.length >> 1] > 60) add('warn', '純特效圖的背景應該是純黑,這張的背景偏亮,特效可能會帶著底色');
      keyBlack(d); mode = 'black';
    } else mode = cutout(d, W, H);
    g.putImageData(d, 0, 0);
    if (key === 'portrait') {      // 主圖:一格,以怪獸本體為中心裁成正方形;檢查全身完整、只有一隻
      const f = keepMain(d, W, H, 0, W); g.putImageData(d, 0, 0);
      if (f.empty) { add('error', '去背後什麼都沒有:背景顏色可能和怪獸太像,或是整張都是空的'); return { checks, mode, size: [w0, h0] }; }
      const an = { c, F: [f], H };
      if (f.bx <= 0 || f.by <= 0 || f.bx + f.bw >= W || f.by + f.bh >= H) add('warn', '怪獸碰到圖的邊緣:主圖要全身完整、四周留白');
      if (f.big > 1) add('warn', `圖裡有 ${f.big} 個大塊的東西,主圖應該只有一隻怪獸`);
      if (Math.min(f.mb[2], f.mb[3]) < 120) add('warn', '怪獸在原圖裡太小(不到 120 像素),圖示會糊');
      return { canvas: U.picOut(an), checks, mode, size: [w0, h0], hue: mainHue(d, W, f) };
    }
    // 切列、切格
    const cuts = R > 1 ? rowCuts(d, W, H, R) : [0, H], rowsF = [], bands = [];
    for (let r = 0; r < R; r++) {
      const y0 = cuts[r], bh = cuts[r + 1] - y0, bd = new ImageData(W, bh); bd.data.set(d.data.subarray(y0 * W * 4, (y0 + bh) * W * 4));
      const F = framesN(bd, W, bh, def.rows[r].frames), bc = document.createElement('canvas'); bc.width = W; bc.height = bh; bc.getContext('2d').putImageData(bd, 0, 0);
      rowsF.push(F); bands.push({ bc, bh, bd });
    }
    const A = ctx, ow = Math.round(A.fw * Math.min(cs, OUT_MAX)), oh = Math.round(A.fh * Math.min(cs, OUT_MAX)), COLS = 6;
    // 檢查
    let hasBody = !black && !/fx/.test(key), foot = [];
    rowsF.forEach((F, r) => {
      const nm = def.rows[r].name, empties = F.filter(f => f.empty).length;
      if (empties === F.length) add('error', `「${nm}」整列都是空的:切不出任何東西`);
      else if (empties) add('error', `「${nm}」有 ${empties} 格是空的(要 ${F.length} 格)`);
      F.forEach((f, k) => {
        if (f.empty) return;
        const bh = bands[r].bh, t = [];
        if (f.bx <= f.x0) t.push('左'); if (f.bx + f.bw >= f.x1) t.push('右'); if (f.by <= 0) t.push('上'); if (f.by + f.bh >= bh) t.push('下');
        if (f.cutDirty) t.push('和上一格連在一起');
        if (t.length) add('warn', `「${nm}」第 ${k + 1} 格的內容碰到格子邊緣(${t.join('、')}),可能被切到`);
      });
      if (hasBody && ['idle', 'walk', 'melee', 'magic_cast'].includes(key)) {      // 腳底基準:這幾個動作腳都在地上,每格最低點應該差不多高
        const fs = F.filter(f => !f.empty).map(f => f.mb[1] + f.mb[3]), bh = Math.max(...F.filter(f => !f.empty).map(f => f.mb[3]), 1);
        if (fs.length > 1) { const med = fs.slice().sort((a, b) => a - b)[fs.length >> 1], dev = Math.max(...fs.map(v => Math.abs(v - med))) / bh; if (dev > (key === 'walk' ? .08 : .05)) add('warn', `腳底高低不一(最多差身高的 ${(dev * 100).toFixed(0)}%),動畫會上下抖`); }
      }
    });
    const small = Math.min(...rowsF.flatMap((F, r) => F.filter(f => !f.empty).map(f => Math.min(f.x1 - f.x0, bands[r].bh)))) ;
    if (isFinite(small) && small < 100) add('warn', `原圖的格子只有約 ${small} 像素,放大後會糊`);
    if (checks.some(x => x.level === 'error')) return { checks, mode, size: [w0, h0] };
    // 比例:全部圖共用「待機圖的身高比例」,分開上傳的動作大小才會一樣
    const own = hasBody ? (() => { const hs = rowsF.flatMap(F => F.filter(f => !f.empty).map(f => f.mb[3])).sort((a, b) => b - a); return hs.length ? hs[Math.min(1, hs.length - 1)] / (bands[0].bh / cs) : 0; })() : 0;      // 站著的身高:第二高的那格,佔「一般大小的格」高的比例
    const frac = A.refFrac || own, bandH = bands[0].bh / cs;
    if (hasBody && !A.refFrac && key !== 'idle') add('warn', '還沒有待機圖當大小基準,這張先用自己的身高算;之後上傳待機圖時要重新處理這張');
    let s = frac ? TARGET * A.fh / (frac * bandH) : oh / bands[0].bh;
    if (!frac) add('warn', '沒有待機圖當比例基準,特效大小暫時用整格比例');
    // 放得下:最大的那格不能超出格子
    for (const [r, F] of rowsF.entries()) for (const f of F) if (!f.empty) s = Math.min(s, .98 * ow / f.bw, (hasBody ? .98 * BL * oh : .98 * oh) / f.bh);
    const out = document.createElement('canvas'); out.width = ow * COLS; out.height = oh * R;
    const og = out.getContext('2d'); og.imageSmoothingQuality = 'high'; let over = 0;
    rowsF.forEach((F, r) => F.forEach((f, k) => {
      if (f.empty) return;
      const wv = f.bw * s, hv = f.bh * s, x = Math.max(0, Math.min(ow - wv, ow / 2 - (hasBody ? f.ax - f.bx : f.bw / 2) * s));
      let y;
      if (hasBody) y = BL * oh - (f.mb[1] + f.mb[3] - f.by) * s;      // 本體最低點對齊基準線,下面的特效(煙塵、水花)留在基準線下方
      else if (key === 'ultimate_fx') y = BL * oh - hv;      // 大範圍特效從地面長出來:底邊貼基準線
      else y = (oh - hv) / 2;      // 魔法彈、命中特效:置中
      if (y + hv > oh) { over++; y = oh - hv; } if (y < 0) y = 0;
      og.drawImage(bands[r].bc, f.bx, f.by, f.bw, f.bh, k * ow + x, r * oh + y, wv, hv);
    }));
    if (over) add('warn', `${over} 格的特效超出格子下緣(基準線下面只留 8%),已經往上移`);
    const first = rowsF[0].find(f => !f.empty);
    return { canvas: out, checks, mode, size: [w0, h0], out: [ow, oh], rows: R, scale: +s.toFixed(4), bodyFrac: key === 'idle' ? +own.toFixed(4) : null, hue: hasBody && first ? mainHue(bands[0].bd, W, first) : null };
  };
  async function auto2() {      // 電腦端 ingest 開這一頁:拿工作清單、處理每個 slot、把結果(PNG 用 base64)和檢查結果回報
    let r;
    try {
      const job = await (await fetch('/__job')).json(), results = [];
      let refFrac = job.body_frac || null;
      for (const s of [...job.slots].sort((a, b) => (b.slot === 'idle') - (a.slot === 'idle'))) {      // 待機圖先處理,其他圖才有大小基準
        try {
          const o = await U.v2(await (await fetch(s.url)).blob(), s.slot, { fw: job.frame_w, fh: job.frame_h, refFrac });
          if (s.slot === 'idle' && o.bodyFrac) refFrac = o.bodyFrac;
          results.push({ slot: s.slot, checks: o.checks, mode: o.mode, size: o.size, out: o.out || null, scale: o.scale || null, bodyFrac: o.bodyFrac || null, hue: o.hue == null ? null : o.hue,
            png: o.canvas && !o.checks.some(x => x.level === 'error') ? o.canvas.toDataURL('image/png').split(',')[1] : null });
        } catch (e) { results.push({ slot: s.slot, checks: [{ level: 'error', msg: '處理出錯:' + (e.message || e) }], png: null }); }
      }
      r = { ok: true, results };
    } catch (e) { r = { ok: false, msg: ['自動處理出錯:' + (e.message || e)] }; }
    await fetch('/__done', { method: 'POST', body: JSON.stringify(r) });
  }

  /* ---------- 畫面 ---------- */
  const DEF_TIP = k => k === 'portrait' ? '正面照:會去背、置中,存成 256×256 的圖示' : '橫向 1 列 6 格:會去背、切格、對齊腳底,縮成遊戲用的大小';
  function slotsInit() {
    $('#slots').innerHTML = SLOTS.map(([k, t]) => `<div class="slot" data-s="${k}"><h3><span>${t}</span><label class="pick">📷 選圖片<input type="file" accept="image/*" data-file="${k}"></label><button class="b" data-rm="${k}" hidden>✕ 不上傳</button></h3>
      <div class="msg" data-info="${k}"><small>${DEF_TIP(k)}</small></div><div class="msg" data-hit="${k}"></div><div class="out" data-out="${k}"></div></div>`).join('');
  }
  function slotRender(k) {
    const S = U.slots[k], info = $(`[data-info="${k}"]`), out = $(`[data-out="${k}"]`);
    $(`[data-rm="${k}"]`).hidden = !S; out.innerHTML = '';
    if (!S) { info.innerHTML = `<small>${DEF_TIP(k)}</small>`; $(`[data-file="${k}"]`).value = ''; return; }
    if (S.busy) { info.innerHTML = `⏳ ${esc(S.name)} 處理中…`; return; }
    if (S.err) { info.innerHTML = `<span class="bad">❌ ${esc(S.name)}:${esc(S.err)}</span>`; return; }
    const an = S.an, w = [], G = an.F.filter(f => !f.empty);
    const cr = G.length ? (Math.max(...G.map(f => f.bx + f.bw)) - Math.min(...G.map(f => f.bx))) / (Math.max(...G.map(f => f.by + f.bh)) - Math.min(...G.map(f => f.by))) : 0;      // 看畫的東西(不是整張圖):16:9 留很多白邊也沒關係
    if (k !== 'portrait' && cr < 2.5) w.push(`圖裡的東西寬只有高的 ${cr.toFixed(1)} 倍,看起來不像「橫向 1 列 6 格」`);
    if (k !== 'portrait' && an.F.some(f => f.empty)) w.push(`有 ${an.F.filter(f => f.empty).length} 格是空的`);
    if (!S.out) w.push('去背後什麼都沒留下:背景顏色可能和怪獸太像');
    info.innerHTML = `✅ ${esc(S.name)}・原圖 ${an.size[0]}×${an.size[1]}・${an.mode === 'alpha' ? '原本就是透明背景' : '已去背'}${an.pockets ? `(連手臂和身體之間圍住的 ${an.pockets} 塊背景)` : ''}${S.out ? `・存成 ${S.out.width}×${S.out.height}` : ''}` +
      w.map(x => `<br><span class="warn">⚠️ ${esc(x)}</span>`).join('');
    if (!S.out) return;
    S.out.className = 'chk ' + (k === 'portrait' ? 'pic' : 'strip'); out.append(S.out);
    if (k !== 'portrait') { S.anim = S.anim || Object.assign(document.createElement('canvas'), { width: 240, height: 240, className: 'chk anim' }); out.append(S.anim); }
  }
  function hitsRender() {      // 每張動作圖下面:這個動作的攻擊判定格 / 受傷分段(從 JSON 換算出來的)
    const A = U.spec && U.spec.animations;
    for (const [k] of SLOTS) {
      const el = $(`[data-hit="${k}"]`), x = A && A[k]; if (!el) continue;
      const ord = A && EA.orderOf(A, k), cell = f => `第${EA.frameCol(ord, EA.FR.indexOf(f)) + 1}格`;
      const st = k === 'hurt' && x && EA.hurtRange(U.spec, 'stun'), dn = st && EA.hurtRange(U.spec, 'down');
      el.innerHTML = !x ? '' : EA.HIT_ACTS.includes(k) ? `<small>⚔ 攻擊判定:${(x.hit_frames || []).map(f => `${f}(${cell(f)})`).join('、') || '沒有'}・排列 ${esc(ord)}</small>`
        : st ? `<small>💥 硬直 F${st.from + 1}~F${st.to + 1}・倒下 F${dn.from + 1}~F${dn.to + 1}・排列 ${esc(ord)}</small>` : '';
    }
  }
  function connRender() {
    const el = $('#conn'), http = location.protocol === 'http:';
    el.innerHTML = U.can ? '<b class="ok">✅ 已連上電腦:送出後會直接存進 eel_adventure 資料夾</b>'
      : U.gh ? `<b class="ok">☁️ 已連上 GitHub(${esc(EA.gh.cfg.branch)} 最新版 ${esc(EA.gh.head)}):送出後 JSON 和原圖放進 eel_adventure/inbox/,GitHub 自動去背、切格、存檔</b>`
      : http ? `<b>🔑 輸入電腦上 serve.ps1 視窗顯示的 6 位數配對碼,才能存檔</b><div class="row"><input type="text" id="code" inputmode="numeric" maxlength="6" value="${esc(U.code)}" placeholder="例如 123456"><button class="b" id="link">連線</button></div>${U.code ? '<small class="bad">這個配對碼不對,或 serve.ps1 還是舊版(要關掉重開)</small>' : ''}`
      : /\.github\.io$/.test(location.hostname) ? `<b>👀 還沒連上 GitHub:現在只能檢查,不會存檔。</b><br><small>先到 <a href="readiness.html">📊 儀表板</a> 最上面「🔑 GitHub 同步設定」貼上 Token,再回來重新整理這一頁,按鈕會變成「☁️ 送到 GitHub 自動處理」。</small>${U.ghErr ? `<br><span class="bad">❌ ${esc(U.ghErr)}</span>` : ''}`
        : '<b>👀 試看版:可以貼 JSON、選圖看處理結果,但不會存檔。</b><br><small>要存檔:在家用電腦開 serve.ps1,手機連同一個 Wi-Fi,打開 serve.ps1 視窗上寫的上傳網址。</small>';
    $('#send').textContent = U.can ? '📤 送出' : U.gh ? '☁️ 送到 GitHub 自動處理' : '🔍 檢查(這裡不會存檔)';
  }
  async function probe() {
    if (!U.gh) try { const r = await fetch(BASE + 'manifest.json', { cache: 'no-cache', headers: U.code ? { 'X-EEL-Code': U.code } : {} }); U.can = r.headers.get('X-EEL-Save') === '1'; try { if (r.body) r.body.cancel(); } catch (e) { } } catch (e) { U.can = false; }
    connRender();
  }
  function update() {
    const J = readJSON($('#json').value), idEl = $('#id'), errs = [], notes = J.note ? [J.note] : [];
    U.user = J.user || null;
    if (U.user && typeof U.user.id === 'string' && U.user.id.trim()) { idEl.value = U.user.id.trim(); idEl.readOnly = true; } else idEl.readOnly = false;
    const id = idEl.value.trim(), info = U.info = U.parseId(id), P = U.slots.portrait;
    if (J.err) errs.push(J.err);
    else if (info.err && (id || U.user || Object.keys(U.slots).length)) errs.push(id ? info.err : 'JSON 裡沒有 id:請在上面填怪獸 ID');
    if (U.user && !U.user.id && id) notes.push('JSON 裡沒有 id,用上面填的 ' + id);
    let spec = null, isNew = false;
    if (!info.err && !J.err) {
      const cur = U.D.specs[info.id];
      if (!U.faceTouched) $('#face').value = (U.user && U.user.animations && U.user.animations.face) || (cur && cur.animations && cur.animations.face) || 'left';
      const r = U.buildSpec(U.user, info, $('#face').value, !!(P && P.an && !P.an.F[0].empty));
      if (r.err) errs.push(...r.err);
      else { spec = r.spec; isNew = r.isNew; notes.push(...r.notes); errs.push(...EA.checkSpec(Object.assign({}, spec, { _path: info.path }), U.D)); }
    }
    U.spec = spec;
    const A = spec && spec.animations, fw = A ? A.frame_w : FRAME[info.role] || 320, fh = A ? A.frame_h : FRAME[info.role] || 320;
    composeAll(fw, fh); hitsRender();
    const busy = Object.values(U.slots).some(S => S.busy), files = Object.keys(U.slots).filter(k => U.slots[k].out);
    const S = U.D.stages[info.stage], used = !/boss/.test(info.role) || (S && !S._err && (S.segments || []).some(x => x.id === info.id));      // 只有魔王要在關卡檔裡排一場
    let h = '';
    if (spec) {
      const dir = info.path.replace(/spec\.json$/, ''), cur = U.D.specs[info.id];
      h += `📍 <b>${esc(info.id)}</b>・第 ${info.stage} 關・${ROLE_TAG[info.role]}・${isNew ? '✨ <b>新建</b>' : `♻️ <b>覆蓋</b>現在的「${esc(cur.name)}」`}${spec.name !== (cur || {}).name ? ` → 「${esc(spec.name)}」` : ''}` +
        `<br>📁 會存進 eel_adventure/${esc(dir)}:${[U.user || files.length ? 'spec.json' : '', ...files.map(k => `${info.id}_${k}.png`)].filter(Boolean).map(esc).join('、')}` +
        (!files.length ? '<br><small>沒有選圖片:只更新資料,原本的圖不動</small>' : '') + (used ? '' : `<br><span class="warn">⚠️ 第 ${info.stage} 關的關卡檔還沒有用到 ${esc(info.id)},要在 assets/stages/stage_${info.stage}.json 加一場才會在遊戲裡出現</span>`);
    }
    h += notes.map(x => `<br><span class="warn">⚠️ ${esc(x)}</span>`).join('') + errs.filter(Boolean).map(x => `<br><span class="bad">❌ ${esc(x)}</span>`).join('');
    if (!U.user && !files.length) h += '<br><small>貼上 JSON 或選圖片以後就可以送出</small>';
    $('#plan').innerHTML = h.replace(/^<br>/, '');
    U.ok = !!spec && !errs.filter(Boolean).length && !busy && !!(U.user || files.length);
    $('#send').disabled = !U.ok || U.sending;
    const jo = $('#jsonOut'); if (jo) jo.textContent = spec ? JSON.stringify(spec, null, 2) : '';
    return U.ok;
  }
  const blobOf = c => new Promise((res, rej) => c.toBlob(b => b ? res(b) : rej(new Error('圖片轉檔失敗')), 'image/png'));
  async function put(path, body, type) {
    const r = await fetch(BASE + path, { method: 'PUT', headers: Object.assign({ 'Content-Type': type }, U.code ? { 'X-EEL-Code': U.code } : {}), body });
    if (!r.ok) throw new Error(`${path} 存檔失敗(${r.status}${r.status === 403 ? ':沒有權限,檢查配對碼' : ''})`);
  }
  U.send = async () => {
    if (!update()) return;
    const info = U.info, spec = U.spec, dir = info.path.replace(/spec\.json$/, ''), keys = Object.keys(U.slots).filter(k => U.slots[k].out), res = $('#res');
    if (U.gh) return ghSend(info, keys, res);
    if (!U.can) { res.innerHTML = `<span class="ok">✅ 檢查通過。</span>在電腦上送出的話,會存 ${esc(info.path)}${keys.length ? ' 和 ' + keys.length + ' 張圖' : ''}。<small>(這裡是試看版,沒有存檔;下面「📄」可以看 spec.json 的內容)</small>`; return; }
    U.sending = true; $('#send').disabled = true;
    const done = [], step = t => { res.innerHTML = `⏳ ${esc(t)}…`; };
    try {
      for (const k of keys) { step(`上傳 ${EA.ACT_ZH[k] || '主圖'}(${done.length + 1}/${keys.length + 1})`); await put(dir + `${info.id}_${k}.png`, await blobOf(U.slots[k].out), 'image/png'); done.push(`${info.id}_${k}.png`); }
      if (U.user || keys.length) { step('存 spec.json'); await put(info.path, JSON.stringify(spec, null, 2), 'application/json; charset=utf-8'); done.push('spec.json'); }
      const m = await EA.getJSON(BASE + 'manifest.json'), before = JSON.stringify(m, null, 2), after = JSON.stringify(U.manPut(m, info, spec.name), null, 2);      // 重新讀最新的 manifest 再改
      if (after !== before) { step('更新 manifest.json'); await put('manifest.json', after, 'application/json; charset=utf-8'); done.push('manifest.json'); }
      const isNew = !(U.D.specs[info.id] && !U.D.specs[info.id]._err);
      $('#done').innerHTML = `<div class="okbox">✅ 上傳成功!<b>${esc(info.id)} ${esc(spec.name)}</b> 已${isNew ? '新建' : '覆蓋'}。<br><small>存進 eel_adventure/${esc(dir)}:${done.filter(f => f !== 'manifest.json').map(esc).join('、')}${done.includes('manifest.json') ? '・manifest.json 也更新了' : ''}。儀表板按「🔄 重新掃描」或重新整理就看得到。可以接著上傳下一隻。</small></div>`;
      res.innerHTML = '';
      clearAll();
      U.D = await EA.loadAll(BASE); idList();
      window.scrollTo(0, 0);
    } catch (e) {
      res.innerHTML = `<span class="bad">❌ ${esc(e.message)}</span><br><small>${done.length ? '已經存好:' + done.map(esc).join('、') + '。' : ''}表單沒有清掉,檢查好可以再按一次送出。</small>`;
    } finally { U.sending = false; update(); }
  };
  async function ghSend(info, keys, res) {      // GitHub:JSON 和原圖放進 inbox/(同一個 commit),GitHub Actions 用這一頁照一樣的流程處理
    const bad = keys.filter(k => !EA.gh.ext(U.slots[k].file));
    if (bad.length) { res.innerHTML = `<span class="bad">❌ ${bad.map(k => EA.ACT_ZH[k] || '主圖').join('、')}:送到 GitHub 只能用 JPG、PNG 或 WebP 的圖</span>`; return; }
    // 「臉朝哪邊」只能跟著 JSON 送(animations.face);只送圖時 GitHub 會用原本的方向
    const face = $('#face').value, cur = U.D.specs[info.id], was = (cur && cur.animations && cur.animations.face) || 'left';
    if (U.faceTouched && !U.user && face !== was) { res.innerHTML = `<span class="bad">❌ 只送圖片時,改過的「臉朝哪邊」送不到 GitHub:請把 JSON 一起貼上,或改回${was === 'left' ? '◀ 朝左' : '朝右 ▶'}</span>`; return; }
    const user = U.user && U.faceTouched ? Object.assign({}, U.user, { animations: Object.assign({}, U.user.animations, { face }) }) : U.user;
    U.sending = true; $('#send').disabled = true; res.innerHTML = '⏳ 送到 GitHub…(圖大的話要等一下)';
    try {
      const files = await Promise.all(keys.map(async k => ({ name: EA.gh.name(info.id, k, U.slots[k].file), bytes: new Uint8Array(await U.slots[k].file.arrayBuffer()) })));
      if (user) files.unshift({ name: info.id + '.json', bytes: new TextEncoder().encode(JSON.stringify(user, null, 2)) });
      U.job = await EA.gh.inbox(files, `📱 ${info.id}:${[user ? 'JSON' : '', ...keys.map(k => EA.gh.ZH[k])].filter(Boolean).join('、')}(上傳工具)`);
      $('#gh').innerHTML = `<div class="okbox">✅ 已送進自動處理(約 15~30 秒完成):<b>${esc(info.id)}</b><br><small>${U.job.names.map(esc).join('、')}</small><br><button class="b" id="ghRes">🔍 查看處理結果</button> <a href="${esc(EA.gh.inboxUrl())}" target="_blank" rel="noopener">在 GitHub 上看</a><div id="ghOut" class="msg"></div></div>`;
      res.innerHTML = ''; clearAll(); window.scrollTo(0, 0);
    } catch (e) { res.innerHTML = `<span class="bad">❌ ${esc(e.message)}</span><br><small>表單沒有清掉,檢查好可以再按一次。</small>`; }
    finally { U.sending = false; update(); }
  }
  async function ghRes() {      // 處理好了就重新讀 GitHub,下一隻用最新的資料檢查
    const out = $('#ghOut'); out.innerHTML = '⏳ 讀處理結果…';
    try {
      const r = await EA.gh.results(U.job.names, U.job.before);
      out.innerHTML = { done: '✅ 處理好了!已經去背、切好格子存進 GitHub;儀表板重新整理就看得到。', fail: '❌ 有檔案沒處理成功,原因在下面;改好可以再送一次。', wait: '⏳ 還在處理,等 10 秒再按一次。' }[r.state] +
        (r.text && r.state !== 'wait' ? `<pre>${esc(r.text)}</pre>` : '');      // 還在處理時,README 裡的是上一次的結果,不顯示
      if (r.state === 'done') { await EA.gh.sync(); U.D = await EA.loadAll(BASE); idList(); connRender(); update(); }
    } catch (e) { out.innerHTML = '❌ ' + esc(e.message); }
  }
  function clearAll() {
    $('#json').value = ''; $('#id').value = ''; U.slots = {}; U.faceTouched = false;
    for (const [k] of SLOTS) slotRender(k);
  }
  function idList() {
    const m = U.D.man, L = [...m.heroes, ...[...m.bosses, ...m.minibosses, ...m.minions].sort((a, b) => a.stage - b.stage || (a.id < b.id ? -1 : 1))];
    $('#idList').innerHTML = L.map(e => `<option value="${esc(e.id)}">${esc(e.name)}(第 ${e.stage} 關・${EA.ROLE_ZH[e.role]})</option>`).join('');
  }
  function loop(t) {      // 每張動作圖旁邊的小動畫:照這個動作的 fps 和排列播 F1~F6
    requestAnimationFrame(loop);
    const A = (U.spec && U.spec.animations) || { order: (U.D && U.D.man.order_default) || 'right_to_left' };
    for (const [k, S] of Object.entries(U.slots)) {
      if (k === 'portrait' || !S.out || !S.anim) continue;
      const x = A[k] || {}, i = Math.floor(t / 1000 * (x.fps || 10)) % 6, col = EA.frameCol(EA.orderOf(A, k), i), fw = S.out.width / 6, fh = S.out.height, g = S.anim.getContext('2d');
      g.clearRect(0, 0, 240, 240); g.drawImage(S.out, col * fw, 0, fw, fh, 0, 0, 240, 240);
    }
  }

  /* ---------- 事件 ---------- */
  document.addEventListener('input', e => { if (e.target.id === 'json' || e.target.id === 'id') { $('#done').innerHTML = ''; update(); } });
  document.addEventListener('change', async e => {
    const t = e.target;
    if (t.id === 'face') { U.faceTouched = true; return update(); }
    const k = t.dataset && t.dataset.file; if (!k || !t.files || !t.files[0]) return;
    const file = t.files[0], S = U.slots[k] = { busy: true, name: file.name, file };      // 原圖留著:送到 GitHub 時傳原圖
    $('#done').innerHTML = ''; slotRender(k); update();
    await new Promise(r => setTimeout(r, 30));      // 先讓「處理中」顯示出來
    try { S.an = await U.analyze(k, file); } catch (err) { S.err = err.message || String(err); }
    S.busy = false;
    if (U.slots[k] !== S) return;      // 處理中又換了一張
    slotRender(k); update();
  });
  document.addEventListener('click', async e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.rm) { delete U.slots[t.dataset.rm]; slotRender(t.dataset.rm); return update(); }
    if (t.id === 'send') return U.send();
    if (t.id === 'ghRes') return ghRes();
    if (t.id === 'link') { U.code = $('#code').value.trim(); try { localStorage.setItem('eel.upload.code', U.code); } catch (err) { } await probe(); update(); }
  });

  /* ---------- 自動模式(?auto=1):tools/inbox.mjs 開這一頁,照手動的步驟處理一隻怪獸,結果回報給它 ---------- */
  async function auto() {
    const lines = s => [...document.querySelectorAll(s)].flatMap(e => e.innerText.split('\n')).map(t => t.trim()).filter(Boolean);
    let r;
    try {
      const job = await (await fetch('/__job')).json(), keys = Object.keys(job.files);
      $('#id').value = job.id; if (job.json) $('#json').value = job.json;      // JSON 裡有 id 會蓋過去
      for (const k of keys) {
        const S = U.slots[k] = { name: job.files[k].name };
        try { S.an = await U.analyze(k, await (await fetch(job.files[k].url)).blob()); } catch (e) { S.err = e.message || String(e); }
      }
      update(); keys.forEach(slotRender);
      const plan = lines('#plan'), pics = keys.flatMap(k => lines(`[data-info="${k}"]`)), warn = plan.filter(t => t.startsWith('⚠️'));
      if (U.info.id && U.info.id !== job.id) r = { ok: false, msg: [`JSON 裡的 id 是 ${U.info.id},可是檔名寫 ${job.id}`] };
      else if (!U.ok) r = { ok: false, msg: [...plan.filter(t => t.startsWith('❌')), ...pics.filter(t => /^[❌⚠️]/u.test(t))] };
      else {
        const name = U.spec.name, isNew = !(U.D.specs[U.info.id] && !U.D.specs[U.info.id]._err);
        await U.send();
        r = $('#done .okbox') ? { ok: true, name, isNew, warn, pics } : { ok: false, msg: lines('#res') };
      }
    } catch (e) { r = { ok: false, msg: ['自動處理出錯:' + (e.message || e)] }; }
    await fetch('/__done', { method: 'POST', body: JSON.stringify(r) });
  }

  (async () => {
    slotsInit();
    if (EA.gh.auto()) try { await EA.gh.sync(); BASE = EA.gh.P; U.gh = true; } catch (e) { U.ghErr = e.message; }      // GitHub Pages 上、貼過 Token:讀 GitHub 最新的
    try { U.D = await EA.loadAll(BASE); }
    catch (e) { $('#conn').innerHTML = `<b class="bad">❌ 讀不到 manifest.json(${esc(e.message)}):要用 serve.ps1 開這一頁</b>`; window.__ready = true; return; }
    idList(); await probe(); update(); requestAnimationFrame(loop);
    window.__ready = true;
    if (/[?&]auto=2\b/.test(location.search)) auto2(); else if (/[?&]auto=1\b/.test(location.search)) auto();
  })();
})();
