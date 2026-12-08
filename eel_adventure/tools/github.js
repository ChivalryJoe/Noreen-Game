'use strict';
/* ===== 儀表板的 GitHub 同步(預設 ChivalryJoe/Noreen-Game 的 feat/eel-adventure 分支)=====
   Token 只存在這個瀏覽器的 localStorage(eeladv.gh.token),只會送到 api.github.com,不會寫進任何檔案。
   讀:先拿分支最新的檔案清單(git tree),只讀真的有的檔(blob);core.js 的 EA.getJSON / EA.loadImg 遇到「gh:路徑」由這裡接手。
   寫:圖片放進 eel_adventure/inbox/,GitHub Actions(tools/inbox.mjs)會自動去背、切格、歸檔;
       角色資料直接改 spec.json 和 manifest.json:存之前先讀 GitHub 上最新的,只把這次改的地方合併進去(不會蓋掉剛處理好的圖)。 */
(function () {
  const API = 'https://api.github.com', P = 'gh:', KEY = 'eeladv.gh.v1', TKEY = 'eeladv.gh.token', $ = s => document.querySelector(s);
  const DEF = { owner: 'ChivalryJoe', repo: 'Noreen-Game', branch: 'feat/eel-adventure' };
  const ZH = { portrait: '主圖', idle: '待機', walk: '走路', jump: '跳躍', melee: '近戰', magic: '魔法', ultimate: '絕招', hurt: '受擊' };      // 檔名裡的字:inbox.mjs 靠它認是哪一張
  const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }, MARK = '<!-- 自動處理結果(下面這段每次處理完會換掉) -->';
  const GROUP = { hero: 'heroes', minion: 'minions', miniboss: 'minibosses', boss: 'bosses' };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const read = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const store = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  let memTok = '';      // localStorage 不能用(無痕模式)時,Token 只留在這一頁
  const cfg = Object.assign({}, DEF);
  try { const c = JSON.parse(read(KEY) || '{}'); for (const k in DEF) if (typeof c[k] === 'string' && c[k].trim()) cfg[k] = c[k].trim(); } catch (e) { }
  const G = EA.gh = { P, cfg, ZH, on: false, idx: new Map(), head: '', time: '', token: () => read(TKEY) || memTok };

  /* ---------- 呼叫 GitHub ---------- */
  const rp = () => `/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}`;
  const cp = rel => `${rp()}/contents/${('eel_adventure/' + rel).split('/').map(encodeURIComponent).join('/')}`;
  const ref = () => '?ref=' + encodeURIComponent(cfg.branch);
  async function api(method, path, o = {}) {
    await G.ready;
    const t = G.token(), h = { Accept: o.accept || 'application/vnd.github+json' };
    if (t) h.Authorization = 'Bearer ' + t;
    if (o.body) h['Content-Type'] = 'application/json';
    try { return await fetch(API + path, { method, headers: h, body: o.body && JSON.stringify(o.body), cache: o.cache || 'no-store' }); }
    catch (e) { throw new Error('連不到 GitHub(沒有網路,或這個網址不能連到別的網站,例如 claude.ai 上的試看版)'); }
  }
  async function fail(r, what) {      // GitHub 的錯誤換成看得懂的話
    let m = ''; try { m = (await r.json()).message || ''; } catch (e) { }
    const why = r.status === 401 ? 'Token 不對或過期了,請重新貼一個'
      : (r.status === 403 || r.status === 429) && /rate limit/i.test(m) ? 'GitHub 說這個小時用太多次了,等一下再試(有貼 Token 可以用很多次)'
      : r.status === 403 || r.status === 404 ? 'Token 沒有這個倉庫的權限,或倉庫、分支名稱打錯了(Token 的 Contents 要選 Read and write)'
      : r.status === 409 || r.status === 422 ? 'GitHub 上剛好有人改了同一個檔案,請再按一次' : m;
    return new Error(`${what}失敗(${r.status}${why ? ':' + why : ''})`);
  }
  const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = s => new TextDecoder().decode(Uint8Array.from(atob(String(s).replace(/\s/g, '')), c => c.charCodeAt(0)));
  const utf8 = t => new TextEncoder().encode(t);

  G.test = async () => {
    if (!G.token()) throw new Error('還沒貼 Token');
    const u = await api('GET', '/user'); if (!u.ok) throw await fail(u, '登入 GitHub ');
    const who = (await u.json()).login, r = await api('GET', rp()); if (!r.ok) throw await fail(r, `讀 ${cfg.owner}/${cfg.repo} `);
    const b = await api('GET', `${rp()}/branches/${encodeURIComponent(cfg.branch)}`); if (!b.ok) throw await fail(b, `找分支 ${cfg.branch} `);
    // 寫入權限要真的試:fine-grained Token 的 Contents 只給「讀」時,倉庫資料一樣說可以 push。故意送一個不合格的分支(不存在的 sha):
    // 能寫的話會被擋在「不合格」(422,什麼都沒建立);不能寫是 403 / 404
    const w = await api('POST', rp() + '/git/refs', { body: { ref: 'refs/heads', sha: '0'.repeat(40) } });
    return w.status !== 422 ? `⚠️ 連得上(${who}),但這個 Token 不能上傳:Token 的 Contents 要選「Read and write」` : `✅ 連線成功:${who} 可以讀寫 ${cfg.owner}/${cfg.repo} 的 ${cfg.branch}`;
  };

  /* ---------- 讀:分支最新的檔案清單 + 內容 ---------- */
  G.sync = async () => {
    const b = await api('GET', `${rp()}/branches/${encodeURIComponent(cfg.branch)}`); if (!b.ok) throw await fail(b, `讀分支 ${cfg.branch} `);
    const c = (await b.json()).commit, t = await api('GET', `${rp()}/git/trees/${c.commit.tree.sha}?recursive=1`); if (!t.ok) throw await fail(t, '讀檔案清單');
    const T = await t.json(), idx = new Map();
    if (T.truncated) throw new Error('GitHub 的檔案清單太長,沒有一次給完');      // shortcut: 整個倉庫超過 10 萬個檔才會發生,到時改成只讀 eel_adventure 那一層的 tree
    for (const f of T.tree) if (f.type === 'blob' && f.path.startsWith('eel_adventure/')) idx.set(f.path.slice(14), f);
    Object.assign(G, { on: true, idx, head: c.sha.slice(0, 7), time: new Date().toLocaleTimeString('zh-TW', { hour12: false }) });
  };
  G.has = url => G.idx.has(url.slice(P.length));
  const blobs = new Map();      // 同一份內容(blob sha)只下載一次
  const blob = sha => blobs.get(sha) || blobs.set(sha, api('GET', `${rp()}/git/blobs/${sha}`, { accept: 'application/vnd.github.raw+json', cache: 'default' })
    .then(async r => { if (!r.ok) throw await fail(r, '讀檔'); return r.blob(); }).catch(e => { blobs.delete(sha); throw e; })).get(sha);
  const getJSON0 = EA.getJSON, loadImg0 = EA.loadImg;
  EA.getJSON = async url => {
    if (!String(url).startsWith(P)) return getJSON0(url);
    const f = G.idx.get(url.slice(P.length)); if (!f) throw new Error(url.slice(P.length) + ' 讀不到(GitHub 上沒有這個檔)');
    return JSON.parse(await (await blob(f.sha)).text());
  };
  EA.loadImg = url => {
    if (!String(url).startsWith(P)) return loadImg0(url);
    const f = G.idx.get(url.slice(P.length)), key = f ? P + f.sha : url;      // 用內容的 sha 當快取的鑰匙:GitHub 上換了圖,同步後就讀新的
    return EA.img[key] || (EA.img[key] = (async () => {
      const im = new Image(), rec = { im, ok: false, w: 0, h: 0 };
      if (f) try { im.src = URL.createObjectURL(await blob(f.sha)); await im.decode(); Object.assign(rec, { ok: true, w: im.naturalWidth, h: im.naturalHeight }); } catch (e) { }
      return rec;
    })());
  };

  /* ---------- 寫:先讀最新的 → 算出要存的內容 → 帶 sha 存回去(剛好被別人改了就重來) ---------- */
  async function save(rel, make, message) {      // make(最新的檔,沒有就是 null) 回傳要存的位元組;回傳 null = 一樣,不用存
    for (let n = 0; ; n++) {
      const g = await api('GET', cp(rel) + ref(), { accept: 'application/vnd.github.object+json' });
      if (!g.ok && g.status !== 404) throw await fail(g, `讀 ${rel} `);
      const cur = g.ok ? await g.json() : null, body = await make(cur);
      if (body == null) return false;
      const r = await api('PUT', cp(rel), { body: Object.assign({ message, content: b64(body), branch: cfg.branch }, cur ? { sha: cur.sha } : {}) });
      if (r.ok) return true;
      if ((r.status === 409 || r.status === 422) && n < 2) continue;
      throw await fail(r, `存 ${rel} `);
    }
  }
  G.ext = f => EXT[f.type];
  G.name = (id, slot, f) => `${id}_${ZH[slot]}.${EXT[f.type]}`;
  const readme = async () => {      // inbox/README.md:sha + 最下面那段處理結果
    const r = await api('GET', cp('inbox/README.md') + ref(), { accept: 'application/vnd.github.object+json' }); if (!r.ok) throw await fail(r, '讀處理結果');
    const o = await r.json(); return { sha: o.sha, text: (unb64(o.content || '').split(MARK)[1] || '').trim() };
  };
  G.commit = async (files, message) => {      // 好幾個檔放進同一個 commit:只觸發一次自動處理,處理時檔案都到齊了
    const tree = [];
    for (const f of files) {
      const r = await api('POST', rp() + '/git/blobs', { body: { content: b64(f.bytes), encoding: 'base64' } }); if (!r.ok) throw await fail(r, `上傳 ${f.path} `);
      tree.push({ path: 'eel_adventure/' + f.path, mode: '100644', type: 'blob', sha: (await r.json()).sha });
    }
    for (let n = 0; ; n++) {
      const b = await api('GET', `${rp()}/branches/${encodeURIComponent(cfg.branch)}`); if (!b.ok) throw await fail(b, `讀分支 ${cfg.branch} `);
      const c = (await b.json()).commit, t = await api('POST', rp() + '/git/trees', { body: { base_tree: c.commit.tree.sha, tree } }); if (!t.ok) throw await fail(t, '存檔');
      const k = await api('POST', rp() + '/git/commits', { body: { message, tree: (await t.json()).sha, parents: [c.sha] } }); if (!k.ok) throw await fail(k, '存檔');
      const u = await api('PATCH', `${rp()}/git/refs/heads/${cfg.branch.split('/').map(encodeURIComponent).join('/')}`, { body: { sha: (await k.json()).sha } });
      if (u.ok) return;
      if (u.status === 422 && n < 2) continue;      // 分支剛好被往前推了(例如自動處理剛存好):用最新的再做一次
      throw await fail(u, '存檔');
    }
  };
  G.inbox = async (files, message) => {      // files:[{ name, bytes }] 放進 inbox/;回傳 { names, before }:before = 放進去之前處理結果的版本,用來分辨「上次的結果」和「這次的結果」
    const before = await readme().then(r => r.sha, () => '');
    await G.commit(files.map(f => ({ path: 'inbox/' + f.name, bytes: f.bytes })), message);
    return { names: files.map(f => f.name), before };
  };
  G.upload = async (id, slot, f) => {      // 儀表板:一張圖
    if (!EXT[f.type]) throw new Error('只能上傳 JPG、PNG 或 WebP 的圖片');
    const name = G.name(id, slot, f);
    return Object.assign(await G.inbox([{ name, bytes: new Uint8Array(await f.arrayBuffer()) }], `📱 ${id} ${ZH[slot]}(儀表板上傳)`), { name });
  };
  G.inboxUrl = () => `https://github.com/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/tree/${cfg.branch.split('/').map(encodeURIComponent).join('/')}/eel_adventure/inbox`;
  G.results = async (names, before) => {      // 都不在 inbox 了 = 處理好了;有留著的、處理結果也換過而且寫到它 = 沒處理成功;其他 = 還在處理
    names = [].concat(names);
    const { sha, text } = await readme(), r = await api('GET', cp('inbox') + ref()); if (!r.ok) throw await fail(r, '讀 inbox ');
    const have = new Set((await r.json()).map(x => x.name)), left = names.filter(n => have.has(n));
    return { text, left, state: !left.length ? 'done' : sha !== before && left.some(n => text.includes(n)) ? 'fail' : 'wait' };
  };
  const isO = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const diffs = (a, b, p = [], out = []) => {      // a → b 改了哪些地方:[路徑, 新值](undefined = 刪掉);陣列當成一整個值
    if (isO(a) && isO(b)) for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diffs(a[k], b[k], [...p, k], out);
    else if (JSON.stringify(a) !== JSON.stringify(b)) out.push([p, b]);
    return out;
  };
  G.merge = (base, mine, latest) => {      // 把 base → mine 改的地方套到 GitHub 上最新的 latest(兩邊改了同一個地方:用這次改的)
    if (!isO(base) || !isO(latest)) return mine;
    const o = JSON.parse(JSON.stringify(latest));
    for (const [p, v] of diffs(base, mine)) {
      let t = o; for (const k of p.slice(0, -1)) { if (!isO(t[k])) t[k] = {}; t = t[k]; }
      if (v === undefined) delete t[p[p.length - 1]]; else t[p[p.length - 1]] = JSON.parse(JSON.stringify(v));
    }
    return o;
  };
  function upsert(m, e, oldId) {      // manifest 只動這個角色那一行(改了 ID 或身分就拿掉舊的那行),其他角色照 GitHub 上最新的
    const g0 = GROUP[e.role], hit = (m[g0] || []).find(x => x.id === e.id);
    for (const g of Object.values(GROUP)) m[g] = (m[g] || []).filter(x => x === hit || (x.id !== e.id && x.id !== oldId));
    if (hit) Object.assign(hit, e);
    else { m[g0].push(e); if (g0 !== 'heroes') m[g0].sort((a, b) => (a.stage || 0) - (b.stage || 0) || (a.id < b.id ? -1 : 1)); }
    return m;
  }
  G.saveChar = async ({ spec, base, entry, oldId }) => {      // spec 編輯後的規格、base 讀進來時的樣子(新角色、搬了位置是 null)、entry manifest 那一行
    const msg = `✏️ ${spec.id} ${spec.name || ''}(儀表板修改)`, done = [];
    let saved = spec, man = null;
    const out = (o, old) => old && JSON.stringify(o) === JSON.stringify(old) ? null : utf8(JSON.stringify(o, null, 2));      // 內容一樣就不存(不會多一個只差換行的 commit)
    if (await save(spec.json_file, cur => {
      const old = cur && cur.content ? JSON.parse(unb64(cur.content)) : null;
      saved = G.merge(base, spec, old);
      return out(saved, old);
    }, msg)) done.push(spec.json_file);
    entry = Object.assign({}, entry, { name: saved.name ?? entry.name, stage: saved.stage ?? entry.stage });      // 名字、關卡照合併後的 spec(別人剛改的名字不會被舊的蓋掉)
    if (await save('manifest.json', cur => {
      if (!cur || !cur.content) throw new Error('GitHub 上找不到 manifest.json');
      const old = JSON.parse(unb64(cur.content));
      man = upsert(JSON.parse(JSON.stringify(old)), entry, oldId);
      return out(man, old);
    }, msg)) done.push('manifest.json');
    return { saved, man, done, entry };
  };

  /* ---------- 設定面板(readiness.html 最上面的 #ghBox) ---------- */
  G.auto = () => /\.github\.io$/.test(location.hostname) && !!G.token();      // 在 GitHub Pages 上、有 Token:打開就讀 GitHub 最新的
  G.status = msg => {
    const s = $('#ghSum'), t = G.token(); if (!s) return;
    s.textContent = (G.on ? `・顯示 GitHub ${cfg.branch} 最新版(${G.head},${G.time} 同步)` : '・顯示這個網站上的檔案') + (t ? `・🔑 已存 Token(…${t.slice(-4)})` : '・還沒貼 Token');
    if (msg != null) $('#ghMsg').innerHTML = msg;
  };
  function keepTok() {      // 格子裡貼了 Token 就存起來,然後清掉格子(畫面上不留 Token);存了回傳 true
    const el = $('#ghTok'), v = el ? el.value.trim() : ''; if (!v) return false;
    el.value = '';
    if (/\s/.test(v)) { G.status('❌ 這不像 Token(中間有空白),請重新複製一次'); return false; }
    memTok = v;
    G.status(store(TKEY, v) ? '🔑 Token 存好了(只存在這個瀏覽器)' : '⚠️ 這個瀏覽器不讓網頁存資料(無痕模式?):Token 只在這一頁有效,重新整理要再貼');
    return true;
  }
  const box = $('#ghBox');
  if (box) {
    box.open = !G.token();
    box.innerHTML = `<summary>🔑 GitHub 同步設定 <small id="ghSum"></small></summary>
      <div class="ghGrid"><label>owner<input id="ghOwner" value="${esc(cfg.owner)}" autocapitalize="off"></label><label>repo<input id="ghRepo" value="${esc(cfg.repo)}" autocapitalize="off"></label><label>branch<input id="ghBranch" value="${esc(cfg.branch)}" autocapitalize="off"></label></div>
      <label>GitHub Token(Personal Access Token)<input id="ghTok" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="貼上 github_pat_ 開頭的 Token"></label>
      <div><button class="b" id="ghTest">🔌 測試連線</button><button class="b" id="ghClear">🧹 清除 Token</button><button class="b go" id="ghSync">🔄 從 GitHub 同步最新進度</button></div>
      <div id="ghMsg" class="probs"></div>
      <details><summary>怎麼拿 Token?(第一次要做)</summary><ol class="ghHow">
        <li>打開 <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">github.com/settings/personal-access-tokens/new</a>(要先登入 GitHub)。</li>
        <li>Token name 隨便取(例如「星雷儀表板」),Expiration 選 90 天,到期再做一個。</li>
        <li>Repository access 選「Only select repositories」,只勾 <b>${esc(cfg.repo)}</b>。</li>
        <li>Permissions 加上 <b>Contents</b>,選「Read and write」,其他都不用。</li>
        <li>按「Generate token」,複製 github_pat_ 開頭那一串,貼到上面的格子。</li>
      </ol><small>Token 只存在這個瀏覽器裡,不會寫進任何檔案,也只會送到 api.github.com。不要貼到聊天或別的網站;不小心外流,就到 GitHub 的 Settings → Personal access tokens 把它刪掉(Revoke)。</small></details>`;
    G.status();
    box.addEventListener('change', e => {
      const t = e.target;
      if (t.id === 'ghTok') { if (keepTok() && !G.on) $('#ghSync').click(); return; }      // 貼好 Token 就直接同步,不用再找按鈕
      const k = { ghOwner: 'owner', ghRepo: 'repo', ghBranch: 'branch' }[t.id]; if (!k) return;
      cfg[k] = t.value.trim() || DEF[k]; t.value = cfg[k]; store(KEY, JSON.stringify(cfg));
      G.status('設定改好了。按「🔄 從 GitHub 同步最新進度」讀新的位置。');
    });
    box.addEventListener('click', async e => {
      const b = e.target.closest('#ghTest,#ghClear,#ghSync'); if (!b) return;
      keepTok();
      if (b.id === 'ghClear') { memTok = ''; store(TKEY, null); return G.status('🧹 Token 清掉了(這個瀏覽器裡已經沒有)'); }
      b.disabled = true;
      try {
        if (b.id === 'ghTest') { G.status('⏳ 測試中…'); G.status(esc(await G.test())); }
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
