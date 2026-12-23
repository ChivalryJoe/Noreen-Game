'use strict';
/* ===== 儀表板的 GitHub 連線(兩個倉庫)=====
   成品倉庫 Noreen-Game(公開,claude/content-overhaul):只「讀」,不用 Token。
     先用 API 拿分支最新的 commit 和檔案清單(沒 Token 一小時 60 次,一次同步用 2 次),
     之後檔案一律從 raw.githubusercontent.com/<commit sha>/ 讀(網址含 sha,內容不會變,也不會有 5 分鐘快取的問題)。
     core.js 的 EA.getJSON / EA.loadImg 遇到「gh:路徑」由這裡接手。
   上傳倉庫 Noreen-Game-inbox(私有):手機 Token 只能寫這個。手機「只新增檔案」:
     inbox/<角色ID>/<角色ID>_<slot>.<yyyyMMdd-HHmmss>.<jpg|png|webp>   圖
     inbox/<角色ID>/<角色ID>_spec.<時間>.json                             資料修改檔(只放改了的欄位)
     inbox/<角色ID>/<角色ID>_accept.<時間>.json                           驗收檔({"accept":["idle",…]})
   唯一會刪檔的是 raw/(已驗收的原圖)。真正處理和寫進成品倉庫的,是電腦上的 npm run ingest。
   Token 只存在這個瀏覽器的 localStorage(30 天到期提醒),只會送到 api.github.com 的上傳倉庫。 */
(function () {
  const API = 'https://api.github.com', RAW = 'https://raw.githubusercontent.com', P = 'gh:', KEY = 'eeladv.gh.v3', TKEY = 'eeladv.gh.token', TAT = 'eeladv.gh.tokAt', TEXP = 'eeladv.gh.tokExp', $ = s => document.querySelector(s);
  const DEF = { owner: 'ChivalryJoe', repo: 'Noreen-Game', branch: 'claude/content-overhaul', inbox: 'Noreen-Game-inbox' };
  const TOKEN_DAYS = 30, LIMIT_MB = 500, MAX_PX = 8e6, MAX_IN = 40 * 1048576, MAX_IN_PX = 5e7, MAX_OUT = 10 * 1048576;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const read = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const store = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  let memTok = '';      // localStorage 不能用(無痕模式)時,Token 只留在這一頁
  const cfg = Object.assign({}, DEF);
  try { const c = JSON.parse(read(KEY) || '{}'); for (const k in DEF) if (typeof c[k] === 'string' && c[k].trim()) cfg[k] = c[k].trim(); } catch (e) { }
  const G = EA.gh = { P, cfg, LIMIT_MB, on: false, idx: new Map(), head: '', sha: '', time: '', token: () => read(TKEY) || memTok };
  const SL = () => EA.slots;

  /* ---------- 呼叫 GitHub ---------- */
  const rp = () => `/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}`;      // 成品倉庫(只讀,不帶 Token)
  const ip = () => `/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.inbox)}`;      // 上傳倉庫(帶 Token)
  async function api(method, path, o = {}) {
    await G.ready;
    const t = o.anon ? '' : G.token(), h = { Accept: o.accept || 'application/vnd.github+json' };
    if (t) h.Authorization = 'Bearer ' + t;
    if (o.body) h['Content-Type'] = 'application/json';
    let r;
    try { r = await fetch(API + path, { method, headers: h, body: o.body && JSON.stringify(o.body), cache: 'no-store' }); }
    catch (e) { throw new Error('連不到 GitHub(沒有網路,或這個網址不能連到別的網站,例如 claude.ai 上的試看版)'); }
    const ex = t && r.headers.get('github-authentication-token-expiration'); if (ex) store(TEXP, ex);      // GitHub 自己告訴我們 Token 哪天到期
    return r;
  }
  async function fail(r, what) {      // GitHub 的錯誤換成看得懂的話
    let m = ''; try { m = (await r.json()).message || ''; } catch (e) { }
    const why = r.status === 401 ? 'Token 不對或過期了,請重新貼一個'
      : (r.status === 403 || r.status === 429) && /rate limit/i.test(m) ? 'GitHub 說這個小時用太多次了,等一下再試'
      : r.status === 403 || r.status === 404 ? '沒有權限,或名稱打錯了(Token 要選上傳倉庫、Contents 選 Read and write)'
      : r.status === 409 || r.status === 422 ? 'GitHub 上剛好有人改了同一個地方,請再按一次' : m;
    return new Error(`${what}失敗(${r.status}${why ? ':' + why : ''})`);
  }
  const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
  const utf8 = t => new TextEncoder().encode(t);
  const enc = s => s.split('/').map(encodeURIComponent).join('/');

  /* ---------- Token:30 天提醒、測試連線、權限過大檢查 ---------- */
  G.tokenDays = () => {      // 還有幾天到期;不知道回傳 null。GitHub 有給到期日就用它,沒有就用「貼上那天 + 30 天」
    if (!G.token()) return null;
    const ex = Date.parse(read(TEXP) || ''), at = +read(TAT);
    const end = ex || (at ? at + TOKEN_DAYS * 864e5 : 0); return end ? Math.ceil((end - Date.now()) / 864e5) : null;
  };
  G.test = async () => {
    if (!G.token()) throw new Error('還沒貼 Token');
    const u = await api('GET', '/user'); if (!u.ok) throw await fail(u, '登入 GitHub ');
    const who = (await u.json()).login, info = await G.repoInfo(); const out = [];
    // 寫入權限要真的試:送一個不合格的 ref。能寫 → 被擋在「不合格」(422,什麼都沒建立);不能寫 → 403 / 404
    const can = async rep => (await api('POST', `/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(rep)}/git/refs`, { body: { ref: 'refs/heads', sha: '0'.repeat(40) } })).status === 422;
    out.push(await can(cfg.inbox) ? `✅ 可以寫上傳倉庫 ${cfg.owner}/${cfg.inbox}(${info.private ? '私有' : '⚠️ 這個倉庫是公開的,上傳的原圖誰都看得到'})` : `⚠️ 連得上(${who}),但不能寫 ${cfg.inbox}:Token 的 Contents 要選「Read and write」,倉庫要勾 ${cfg.inbox}`);
    out.push(await can(cfg.repo) ? `🚨 這個 Token 也能寫 ${cfg.repo}(孩子在玩的網站)!權限太大,請到 GitHub 把它刪掉,重做一個只勾 ${cfg.inbox} 的` : `✅ 不能寫 ${cfg.repo}(正確)`);
    const d = G.tokenDays(); if (d != null) out.push(d <= 0 ? '🚨 Token 已經到期,請重做一個' : d <= 5 ? `⏰ Token 還有 ${d} 天到期,先重做一個比較安心` : `🔑 Token 還有 ${d} 天到期`);
    return out;
  };
  G.repoInfo = async () => {      // { size_kb, branch, private } — size 是 GitHub 統計的,會慢幾小時
    const r = await api('GET', ip()); if (!r.ok) throw await fail(r, `讀上傳倉庫 ${cfg.inbox} `);
    const j = await r.json(); return (G.info = { size_kb: j.size, branch: j.default_branch, private: j.private });
  };

  /* ---------- 讀成品倉庫:分支最新的檔案清單 + raw 網址 ---------- */
  G.sync = async () => {
    const b = await api('GET', `${rp()}/branches/${encodeURIComponent(cfg.branch)}`, { anon: true }); if (!b.ok) throw await fail(b, `讀分支 ${cfg.branch} `);
    const c = (await b.json()).commit, t = await api('GET', `${rp()}/git/trees/${c.commit.tree.sha}?recursive=1`, { anon: true }); if (!t.ok) throw await fail(t, '讀檔案清單');
    const T = await t.json(), idx = new Map();
    if (T.truncated) throw new Error('GitHub 的檔案清單太長,沒有一次給完');      // shortcut: 整個倉庫超過 10 萬個檔才會發生,到時改成只讀 eel_adventure 那一層的 tree
    for (const f of T.tree) if (f.type === 'blob' && f.path.startsWith('eel_adventure/')) idx.set(f.path.slice(14), f);
    Object.assign(G, { on: true, idx, sha: c.sha, head: c.sha.slice(0, 7), time: new Date().toLocaleTimeString('zh-TW', { hour12: false }) });
  };
  G.has = url => G.idx.has(url.slice(P.length));
  G.url = rel => `${RAW}/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/${G.sha}/eel_adventure/${enc(rel)}`;
  const blobs = new Map();      // 同一份內容(blob sha)只下載一次
  const blob = f => blobs.get(f.sha) || blobs.set(f.sha, fetch(G.url(f.rel), { cache: 'default' })
    .then(async r => { if (!r.ok) throw new Error(`讀 ${f.rel} 失敗(${r.status})`); return r.blob(); }).catch(e => { blobs.delete(f.sha); throw e; })).get(f.sha);
  const file = rel => { const f = G.idx.get(rel); return f && { sha: f.sha, rel }; };
  const getJSON0 = EA.getJSON, loadImg0 = EA.loadImg;
  EA.getJSON = async url => {
    if (!String(url).startsWith(P)) return getJSON0(url);
    const f = file(url.slice(P.length)); if (!f) throw new Error(url.slice(P.length) + ' 讀不到(GitHub 上沒有這個檔)');
    return JSON.parse(await (await blob(f)).text());
  };
  EA.loadImg = url => {
    if (!String(url).startsWith(P)) return loadImg0(url);
    const f = file(url.slice(P.length)), key = f ? P + f.sha : url;      // 用內容的 sha 當快取的鑰匙:GitHub 上換了圖,同步後就讀新的
    return EA.img[key] || (EA.img[key] = (async () => {
      const im = new Image(), rec = { im, ok: false, w: 0, h: 0 };
      if (f) try { im.src = URL.createObjectURL(await blob(f)); await im.decode(); Object.assign(rec, { ok: true, w: im.naturalWidth, h: im.naturalHeight }); } catch (e) { }
      return rec;
    })());
  };
  G.progress = async () => {      // eel_adventure/progress.json(電腦跑 npm run ingest 才會有);沒有回傳 null
    const f = file('progress.json'); if (!f) return null;
    try { return JSON.parse(await (await blob(f)).text()); } catch (e) { return null; }
  };

  /* ---------- 寫上傳倉庫:只新增檔案(唯一的刪除是 raw/) ---------- */
  G.commit = async (files, message) => {      // files:[{ path, bytes }];bytes = null 代表刪掉這個檔(只准 raw/)
    for (const f of files) if (f.bytes == null && !f.path.startsWith('raw/')) throw new Error('只能刪 raw/ 裡的檔案');
    const info = G.info || await G.repoInfo(), br = enc(info.branch), tree = [];
    for (const f of files) {
      if (f.bytes == null) { tree.push({ path: f.path, mode: '100644', type: 'blob', sha: null }); continue; }
      const r = await api('POST', ip() + '/git/blobs', { body: { content: b64(f.bytes), encoding: 'base64' } }); if (!r.ok) throw await fail(r, `上傳 ${f.path} `);
      tree.push({ path: f.path, mode: '100644', type: 'blob', sha: (await r.json()).sha });
    }
    for (let n = 0; ; n++) {
      const b = await api('GET', `${ip()}/branches/${br}`); if (!b.ok) throw await fail(b, `讀上傳倉庫的 ${info.branch} 分支(倉庫要先有至少一個 commit)`);
      const c = (await b.json()).commit, t = await api('POST', ip() + '/git/trees', { body: { base_tree: c.commit.tree.sha, tree } }); if (!t.ok) throw await fail(t, '存檔');
      const k = await api('POST', ip() + '/git/commits', { body: { message, tree: (await t.json()).sha, parents: [c.sha] } }); if (!k.ok) throw await fail(k, '存檔');
      const u = await api('PATCH', `${ip()}/git/refs/heads/${br}`, { body: { sha: (await k.json()).sha } });
      if (u.ok) return;
      if (u.status === 422 && n < 2) continue;      // 剛好被別人往前推了:用最新的再做一次
      throw await fail(u, '存檔');
    }
  };
  const stampNow = () => SL().stamp();
  const need = (man, id) => { if (!SL().idOk(man, id)) throw new Error(`ID「${id}」不在 manifest 裡:新角色要先在電腦上加進 manifest,手機只能上傳已經有的角色`); };

  G.prep = async f => {      // 上傳前檢查和壓縮 → { bytes, type, ext, note }。不是圖、太大都直接擋下(Q11)
    if (!f) throw new Error('沒有選圖');
    if (f.size > MAX_IN) throw new Error(`原檔 ${(f.size / 1048576).toFixed(0)} MB,超過 40 MB`);
    let bm; try { bm = await createImageBitmap(f); } catch (e) { throw new Error('這不是看得懂的圖片(或這個瀏覽器打不開它)。HEIC 在 iPhone / iPad 的 Safari 上會自動轉,其他瀏覽器請先轉成 JPG'); }
    const w0 = bm.width, h0 = bm.height; if (w0 * h0 > MAX_IN_PX) { bm.close && bm.close(); throw new Error(`圖有 ${(w0 * h0 / 1e6).toFixed(0)} 百萬像素,超過 5000 萬`); }
    const k = Math.min(1, Math.sqrt(MAX_PX / (w0 * h0))), w = Math.max(1, Math.round(w0 * k)), h = Math.max(1, Math.round(h0 * k));
    const keep = k === 1 && ['image/png', 'image/jpeg', 'image/webp'].includes(f.type) && f.size <= MAX_OUT;      // 沒超過 800 萬像素的 jpg / png / webp 原樣上傳,不重壓
    const warn = []; if (w0 < 600 || h0 < 200) warn.push(`圖只有 ${w0}×${h0},太小:放大後會糊`);
    if (keep) { bm.close && bm.close(); return { bytes: new Uint8Array(await f.arrayBuffer()), type: f.type, ext: { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[f.type], note: '原樣上傳', warn, w: w0, h: h0 }; }
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(bm, 0, 0, w, h); bm.close && bm.close();
    let alpha = false; if (f.type === 'image/png' || f.type === 'image/webp') { const d = g.getImageData(0, 0, w, h).data; for (let i = 3; i < d.length; i += 4) if (d[i] < 250) { alpha = true; break; } }
    const type = alpha ? 'image/png' : 'image/jpeg', out = await new Promise(res => c.toBlob(res, type, 0.92));
    if (!out) throw new Error('壓縮失敗');
    if (out.size > MAX_OUT) throw new Error(`壓縮後還有 ${(out.size / 1048576).toFixed(1)} MB,超過 10 MB:請先縮小再傳`);
    return { bytes: new Uint8Array(await out.arrayBuffer()), type, ext: alpha ? 'png' : 'jpg', note: `${k < 1 ? `縮到 ${w}×${h}、` : ''}轉成 ${alpha ? 'PNG(有透明)' : 'JPG 0.92'},${(out.size / 1048576).toFixed(1)} MB`, warn, w, h };
  };
  G.fileName = (man, id, slot, ext) => { need(man, id); if (!man.slots[slot]) throw new Error('沒有這種圖:' + slot); return SL().fileName(id, slot, stampNow(), ext); };
  G.upload = async (man, id, slot, f) => {      // 一張圖 → inbox/<id>/<id>_<slot>.<時間>.<ext>
    const p = await G.prep(f), name = G.fileName(man, id, slot, p.ext);
    await G.commit([{ path: `inbox/${id}/${name}`, bytes: p.bytes }], `📱 ${id} ${slot}(儀表板上傳)`);
    return Object.assign(p, { name });
  };
  G.patch = async (man, id, obj) => {      // 資料修改檔:只放改了的欄位(能改哪些由電腦的 ingest 決定,不認得的它會略過)
    need(man, id); const name = `${id}_spec.${stampNow()}.json`;
    await G.commit([{ path: `inbox/${id}/${name}`, bytes: utf8(JSON.stringify(obj, null, 2)) }], `✏️ ${id} 資料修改(儀表板)`); return name;
  };
  G.accept = async (man, id, slots, delRaw) => {      // 驗收檔;delRaw:同時刪掉這幾種圖在 raw/ 的原圖
    need(man, id); const name = `${id}_accept.${stampNow()}.json`, files = [{ path: `inbox/${id}/${name}`, bytes: utf8(JSON.stringify({ accept: slots })) }];
    let freed = 0;
    if (delRaw) { const L = (await G.listing()).raw.filter(x => x.id === id && slots.includes(x.slot)); for (const x of L) { files.push({ path: x.path, bytes: null }); freed += x.size; } }
    await G.commit(files, `🏁 ${id} 驗收 ${slots.join(',')}${delRaw ? '(刪原圖)' : ''}`); return { name, freed };
  };
  G.listing = async () => {      // 上傳倉庫現在有什麼:等電腦處理的檔案、raw/ 的原圖和總大小
    const info = G.info || await G.repoInfo(), r = await api('GET', `${ip()}/git/trees/${enc(info.branch)}?recursive=1`); if (!r.ok) throw await fail(r, '讀上傳倉庫的檔案清單');
    const T = await r.json(), pending = [], raw = [];
    for (const f of T.tree) {
      if (f.type !== 'blob') continue;
      const m = /^(inbox|raw)\/([^/]+)\/([^/]+)$/.exec(f.path); if (!m) continue;
      const pn = SL().parseName(EA.R.D.man, m[3]);
      if (m[1] === 'inbox') pending.push({ id: m[2], name: m[3], slot: pn && pn.slot, size: f.size });
      else raw.push({ path: f.path, id: m[2], name: m[3], slot: pn && pn.slot, size: f.size });
    }
    G.lst = { pending, raw, rawMb: Math.round(raw.reduce((a, x) => a + x.size, 0) / 1048576 * 10) / 10, repoMb: Math.round(info.size_kb / 1024 * 10) / 10, truncated: !!T.truncated }; return G.lst;
  };
  G.inboxUrl = () => `https://github.com/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.inbox)}/tree/${enc(G.info ? G.info.branch : 'main')}/inbox`;

  /* ---------- 設定面板(readiness.html 最上面的 #ghBox) ---------- */
  G.auto = () => /\.github\.io$/.test(location.hostname);      // 在 GitHub Pages 上:打開就讀成品倉庫 feat 最新版(不用 Token)
  G.status = msg => {
    const s = $('#ghSum'), t = G.token(), d = G.tokenDays(); if (!s) return;
    s.textContent = (G.on ? `・顯示 GitHub ${cfg.branch} 最新版(${G.head},${G.time} 同步)` : '・顯示這個網站上的檔案') +
      (t ? `・🔑 已存 Token(…${t.slice(-4)}${d == null ? '' : d <= 0 ? ',已到期' : `,剩 ${d} 天`})` : '・沒有 Token(只能看,不能上傳)');
    if (msg != null) $('#ghMsg').innerHTML = msg;
  };
  function keepTok() {      // 格子裡貼了 Token 就存起來,然後清掉格子(畫面上不留 Token);存了回傳 true
    const el = $('#ghTok'), v = el ? el.value.trim() : ''; if (!v) return false;
    el.value = '';
    if (/\s/.test(v)) { G.status('❌ 這不像 Token(中間有空白),請重新複製一次'); return false; }
    memTok = v; store(TEXP, null); store(TAT, String(Date.now()));
    G.status(store(TKEY, v) ? '🔑 Token 存好了(只存在這個瀏覽器,30 天後提醒你換)。按「🔌 測試連線」確認權限' : '⚠️ 這個瀏覽器不讓網頁存資料(無痕模式?):Token 只在這一頁有效,重新整理要再貼');
    return true;
  }
  const box = $('#ghBox');
  if (box) {
    box.open = !G.token();
    box.innerHTML = `<summary>🔑 GitHub 連線設定 <small id="ghSum"></small></summary>
      <div class="ghGrid"><label>owner<input id="ghOwner" value="${esc(cfg.owner)}" autocapitalize="off"></label><label>成品倉庫(只讀)<input id="ghRepo" value="${esc(cfg.repo)}" autocapitalize="off"></label><label>分支<input id="ghBranch" value="${esc(cfg.branch)}" autocapitalize="off"></label><label>上傳倉庫(私有)<input id="ghInbox" value="${esc(cfg.inbox)}" autocapitalize="off"></label></div>
      <label>手機上傳用的 Token(只有上傳倉庫的權限)<input id="ghTok" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="貼上 github_pat_ 開頭的 Token"></label>
      <div><button class="b" id="ghTest">🔌 測試連線</button><button class="b" id="ghClear">🧹 清除 Token</button><button class="b go" id="ghSync">🔄 從 GitHub 同步最新進度</button></div>
      <div id="ghMsg" class="probs"></div>
      <details><summary>怎麼拿 Token?(第一次要做)</summary><ol class="ghHow">
        <li>先在電腦上建一個<b>私有</b>倉庫「${esc(cfg.inbox)}」(放一個 README 讓它有第一個 commit),並 clone 到「阿蟹遊戲專案」資料夾裡,和 prototype 並列。</li>
        <li>打開 <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">github.com/settings/personal-access-tokens/new</a>(要先登入 GitHub)。</li>
        <li>Token name 填「花園鰻闖關篇上傳(手機)」,Expiration 選 <b>30 days</b>,Resource owner 選 ${esc(cfg.owner)}。</li>
        <li>Repository access 選「Only select repositories」,<b>只勾 ${esc(cfg.inbox)}</b>(不要勾 ${esc(cfg.repo)})。</li>
        <li>Permissions → Repository permissions 的 <b>Contents</b> 選「Read and write」(Metadata 會自動變唯讀),其他都不給。</li>
        <li>按「Generate token」,複製 github_pat_ 開頭那一串,貼到上面的格子,再按「🔌 測試連線」:要看到 ✅ 可以寫上傳倉庫、✅ 不能寫 ${esc(cfg.repo)}。</li>
      </ol><small>Token 只存在這個瀏覽器裡,不會寫進任何檔案,也只會送到 api.github.com。不要貼到聊天、筆記或截圖。不小心外流:GitHub → Settings → Developer settings → Fine-grained tokens → 點那個 Token → Delete,馬上失效;再按這裡的「🧹 清除 Token」。</small></details>`;
    G.status();
    box.addEventListener('change', e => {
      const t = e.target;
      if (t.id === 'ghTok') { keepTok(); return; }
      const k = { ghOwner: 'owner', ghRepo: 'repo', ghBranch: 'branch', ghInbox: 'inbox' }[t.id]; if (!k) return;
      cfg[k] = t.value.trim() || DEF[k]; t.value = cfg[k]; store(KEY, JSON.stringify(cfg)); G.info = null;
      G.status('設定改好了。按「🔄 從 GitHub 同步最新進度」讀新的位置。');
    });
    box.addEventListener('click', async e => {
      const b = e.target.closest('#ghTest,#ghClear,#ghSync'); if (!b) return;
      keepTok();
      if (b.id === 'ghClear') { memTok = ''; store(TKEY, null); store(TAT, null); store(TEXP, null); G.info = null; return G.status('🧹 Token 清掉了(這個瀏覽器裡已經沒有)'); }
      b.disabled = true;
      try {
        if (b.id === 'ghTest') { G.status('⏳ 測試中…'); G.status((await G.test()).map(esc).join('<br>')); }
        else { G.status('⏳ 同步中…'); G.status(await EA.R.reload(true) ? `✅ 同步好了:${esc(cfg.branch)} 最新版 ${G.head}` : ''); }
      } catch (err) { G.status('❌ ' + esc(err.message)); }
      finally { b.disabled = false; }
    });
  }
  // 見 eel-sw.js。第一次打開時這頁還歸主遊戲的 sw.js 管:等 eel-sw.js 接手(最多 3 秒)再連 GitHub,讀到的資料才不會進主遊戲的快取
  const sw = 'serviceWorker' in navigator && location.protocol === 'https:' && navigator.serviceWorker;
  G.ready = !sw ? Promise.resolve() : sw.register('../eel-sw.js', { scope: '../' }).then(() => {
    if (!sw.controller || /\/eel-sw\.js$/.test(sw.controller.scriptURL)) return;
    return new Promise(res => { sw.addEventListener('controllerchange', res, { once: true }); setTimeout(res, 3000); });
  }).catch(() => { });
})();
