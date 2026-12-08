'use strict';
/* ===== 素材儀表板 =====
   分頁 1「鑲嵌閘門」:自動掃描 manifest、全部 spec.json、11 個素材資料夾說明、7 個動作的 6 格圖比例、hit_frames / order、5 關無死路。
     必要項目全部 ✅ 才會出現「🚀 已達標」和打開步驟。
   分頁 2「角色設計編輯器」:改名字、身分、關卡、屬性、數值、招式、每個動作的設定(direction、fps、hit_frames、key_timings),即時預覽 6 格動畫。
     用 serve.ps1 在這台電腦開(localhost)時,改了就自動寫進 JSON 檔;其他地方(iPad、試看版)改用下載 / 複製。
   最上面「🔑 GitHub 同步設定」(tools/github.js):改讀 GitHub 上 feat/eel-adventure 最新的資料(BASE 變成 gh:),
     編輯器按「☁️ 儲存資料到 GitHub」存回去;「☁️ 上傳圖片」把圖送進 eel_adventure/inbox/,GitHub Actions 自動去背、切格。 */
(function () {
  let BASE = '../';
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clone = o => JSON.parse(JSON.stringify(o));
  const R = EA.R = { rows: [], D: null, open: false, render };      // 測試會讀這裡
  let tt = 0;
  const toast = s => { const t = $('#toast'); t.textContent = s; t.style.opacity = 1; clearTimeout(tt); tt = setTimeout(() => { t.style.opacity = 0; }, 2600); };
  const exists = async url => { if (url.startsWith(EA.gh.P)) return EA.gh.has(url); try { const r = await fetch(url, { cache: 'no-cache' }); try { if (r.body) r.body.cancel(); } catch (e) { } return r.ok; } catch (e) { return false; } };
  const ratioOk = (r, want) => Math.abs(r.w / r.h / want - 1) < .02;
  const ICON = { ok: '✅', todo: '⬜', bad: '❌' };
  const AWORD = { ok: '✅ 已補齊', todo: '⬜ 待補齊（佔位圖中）', bad: '❌ 要修正' }, CWORD = { ok: '✅ 通過', todo: '⬜ 待補齊', bad: '❌ 要修正' };
  const SEC = { manifest: '📋 清單 manifest.json', readme: '📁 11 個素材資料夾說明 README.md', spec: '🧾 角色規格 spec.json(欄位、order、hit_frames)',
    sheet: '🖼️ 角色 7 個動作 × 6 格動作圖', stage: '🗺️ 5 關關卡(走得到終點、3 場小魔王、大魔王房、檢查點、無死路)', opt: '🎨 選用素材(沒有也能玩:用向量圖和合成音效代替)' };
  const CAT = { portraits: '怪獸主圖(正面照,當圖示)', accessories: '飾品', backgrounds: '背景(每關遠/中/近 3 層)', props: '場景配件', tiles: '地形磚', effects: '特效(6 格)', items: '道具(6 格)', audio: '音樂與音效' };
  const STEPS = `1. eel_adventure/embed_adapter.js:把 EMBED_ENABLED = false 改成 true。
2. 主遊戲 index.html 的 </body> 前面加:
   <script src="eel_adventure/save.js"></script><script src="eel_adventure/embed_adapter.js"></script>
3. 在主遊戲選單加一個「⚡ 星雷大冒險」按鈕,按下去呼叫 EA.Embed.mount()。冒險選單的「✖ 回主遊戲」會自動關掉。
4. 存檔保險箱:主遊戲匯出備份時,把 EA.Embed.bundle() 放進備份檔的 adventure 欄位;匯入時呼叫 EA.Embed.restore(備份.adventure)。
5. (選用)主遊戲的衣服與朋友技能:EA.Embed.fromMain(S, FRIENDS, 冒險飾品名單) 算出可用的飾品與魔法,加進冒險存檔。
6. sw.js:FILES 加入 eel_adventure 底下的 html、js、json 和補齊的圖,VERSION 加一。
7. 在 iPad 上從主遊戲打開冒險,5 關各玩一次,確認存檔、匯出、匯入都正常,才算完成。`;

  /* ---------- 分頁 1:掃描 ---------- */
  async function scan() {
    const rows = [], add = (sec, label, need, state, note, x) => rows.push(Object.assign({ sec, label, need, state, note: note || '' }, x));
    let D;
    try { D = await EA.loadAll(BASE); }
    catch (e) { add('manifest', 'manifest.json', true, 'bad', e.message + (EA.gh.on ? '' : '(請用 serve.ps1 開本機伺服器再打開這頁)')); return render(rows, null); }
    add('manifest', 'manifest.json', true, 'ok', `${D.list.length} 個角色、${D.man.stages.length} 關、${Object.values(D.man.assets).reduce((a, v) => a + v.length, 0)} 個選用素材欄位`);
    const rd = await Promise.all(D.man.folders.map(f => exists(`${BASE}assets/${f}/README.md`)));
    D.man.folders.forEach((f, k) => add('readme', `assets/${f}/README.md`, true, rd[k] ? 'ok' : 'bad', rd[k] ? '' : '找不到說明檔'));
    for (const e of D.list) { const s = D.specs[e.id], P = s._err ? [s._err] : EA.checkSpec(s, D); add('spec', e.id, true, P.length ? 'bad' : 'ok', P.join(';'), { e }); }
    await Promise.all([EA.loadSheets(D), EA.loadAssets(D)]);
    for (const e of D.list) {
      const s = D.specs[e.id]; if (s._err || !s.animations) continue;
      const A = s.animations, want = 6 * A.frame_w / A.frame_h;
      for (const a of EA.ACTIONS) {      // 6 格橫排:整張寬高比 = 6 × 每格寬 / 每格高
        const r = (EA.sheet[s.id] || {})[a], st = !r || !r.ok ? 'todo' : ratioOk(r, want) ? 'ok' : 'bad';
        add('sheet', `${e.id} ${a}`, e.enabled !== false, st, st === 'todo' ? '' : `${r.w}×${r.h}` + (st === 'bad' ? `:比例不對,要 6 格橫排(建議 ${6 * A.frame_w}×${A.frame_h})` : ''), { e, a });
      }
    }
    const js = D.man.heroes.filter(h => h.enabled !== false).map(h => +(((D.specs[h.id] || {}).stats || {}).jump) || 14.5), jump = js.length ? Math.min(...js) : 14.5;   // 用跳最低的主角檢查
    for (const st of D.man.stages) {
      const S = D.stages[st.id];
      if (!S || S._err) { add('stage', `第 ${st.id} 關`, true, 'bad', (S && S._err) || '讀不到'); continue; }
      const B = EA.buildStage(S), r = EA.checkStage(B, jump, D), P = [...EA.checkStageJSON(S), ...r.problems];
      add('stage', `第 ${st.id} 關・${S.name}`, true, P.length ? 'bad' : 'ok', P.join(';') || `寬 ${B.cols} 格・站得到的點 ${r.nodes}・檢查點 ${B.cps.length}・小魔王 ${B.arenas.length} 場・大魔王 1・死路 ${r.dead.length}`, { B, r });
    }
    const ast = (a, rec) => !rec || !rec.ok ? 'todo' : a.frames && !ratioOk(rec, a.frames) ? 'bad' : 'ok';
    for (const e of [...D.man.bosses, ...D.man.minibosses].sort((a, b) => a.stage - b.stage || (a.id < b.id ? -1 : 1))) {      // 主圖用「📤 上傳怪獸」上傳
      const s = D.specs[e.id] || {}, r = EA.pic[e.id];
      add('opt', e.id, false, r && r.ok ? 'ok' : 'todo', r && r.ok ? `${r.w}×${r.h}` : '', { cat: 'portraits', file: e.spec.replace(/[^/]*$/, '') + (s.portrait || e.id + '_portrait.png') });
    }
    for (const a of D.man.accessories) { const r = EA.asset[a.id], st = ast(a, r); add('opt', a.id, false, st, r && r.ok ? `${r.w}×${r.h}` : '', { cat: 'accessories', file: a.file }); }
    for (const [cat, list] of Object.entries(D.man.assets)) {
      if (cat === 'audio') { await EA.purgeAudio404(); const ok = await Promise.all(list.map(a => exists(BASE + a.file))); list.forEach((a, k) => add('opt', a.id, false, ok[k] ? 'ok' : 'todo', '', { cat, file: a.file })); continue; }
      for (const a of list) { const r = EA.asset[a.id], st = ast(a, r); add('opt', a.id, false, st, r && r.ok ? `${r.w}×${r.h}` + (st === 'bad' ? ':要 6 格橫排' : '') : '', { cat, file: a.file }); }
    }
    render(rows, D);
  }

  function render(rows, D) {
    Object.assign(R, { rows, D: D || R.D });
    const ok = L => L.filter(r => r.state === 'ok').length, pct = (a, b) => b ? Math.floor(a / b * 1000) / 10 : 0;    // 無條件捨去:99.9% 不會顯示成 100%
    const req = rows.filter(r => r.need), rOk = ok(req), open = req.length > 0 && rOk === req.length, miss = {};
    for (const r of req) if (r.state !== 'ok') miss[r.sec] = (miss[r.sec] || 0) + 1;
    Object.assign(R, { open, reqPct: pct(rOk, req.length), allPct: pct(ok(rows), rows.length), miss });
    let h = `<div class="sum">
      <div class="meter">必要項目完成度<br><b>${R.reqPct}%</b> <small>${rOk} / ${req.length}</small><div class="pbar"><i style="width:${R.reqPct}%"></i></div></div>
      <div class="meter">全部素材完成度(含選用)<br><b>${R.allPct}%</b> <small>${ok(rows)} / ${rows.length}</small><div class="pbar"><i style="width:${R.allPct}%"></i></div></div>
      <div class="meter" style="display:flex;align-items:center;gap:8px"><button class="b go" id="rescan">🔄 重新掃描</button><small>補好圖以後按這裡</small></div></div>`;
    h += open
      ? `<div class="gate open" id="gateBox"><h2>🚀 已達標，可安全鑲嵌至主遊戲</h2>必要項目 100% 綠燈。照下面步驟一步一步打開,做完一定要在 iPad 上試玩:<pre id="steps">${esc(STEPS)}</pre><button class="b go" id="copySteps">📋 一鍵複製打開步驟</button></div>`
      : `<div class="gate lock" id="gateBox"><h2>🔒 還不能鑲嵌到主遊戲</h2>必要項目還差 ${req.length - rOk} 項:${Object.entries(miss).map(([k, n]) => `${SEC[k].replace(/[((].*$/, '')} ${n} 項`).join('、')}。<br><small>現在一樣可以在「🎮 獨立試玩」玩完 5 關:沒有圖的角色會用標了動作名稱和 F1~F6 的佔位圖。</small></div>`;
    const tbl = (sec, W) => { const L = rows.filter(r => r.sec === sec); if (!L.length) return ''; return `<section><h2>${SEC[sec]} <small>${ok(L)} / ${L.length}</small></h2><table>${L.map(r => `<tr><td>${esc(r.label)}${r.e ? ` <small>${esc(r.e.name)}・${EA.ROLE_ZH[r.e.role] || ''}・第 ${r.e.stage} 關</small>` : ''}</td><td class="st ${r.state}">${W[r.state]}</td><td>${esc(r.note)}</td></tr>`).join('')}</table></section>`; };
    h += tbl('manifest', CWORD) + tbl('readme', CWORD);
    const SH = rows.filter(r => r.sec === 'sheet'), by = new Map();
    for (const r of SH) { if (!by.has(r.e.id)) by.set(r.e.id, []); by.get(r.e.id).push(r); }
    if (SH.length) h += `<section><h2>${SEC.sheet} <small>必要 ${ok(SH.filter(r => r.need))} / ${SH.filter(r => r.need).length} 張(檔名:角色ID_動作.png,放在 spec.json 同一個資料夾)</small></h2><table><tr><th>角色</th><th>狀態</th><th>idle walk jump melee magic ultimate hurt</th></tr>` +
      [...by.values()].map(L => { const e = L[0].e, n = ok(L), bad = L.some(r => r.state === 'bad'), st = bad ? 'bad' : n === L.length ? 'ok' : 'todo';
        return `<tr><td>${esc(e.id)} <small>${esc(e.name)}・${EA.ROLE_ZH[e.role] || ''}${L[0].need ? '' : '・選用'}</small></td><td class="st ${st}">${AWORD[st]}${st === 'todo' ? ` ${n}/7` : ''}</td><td>${L.map(r => `<span class="chip ${r.state}" title="${esc(r.note)}">${ICON[r.state]} ${r.a}</span>`).join('')}${L.filter(r => r.state === 'bad').map(r => `<div class="bad">${r.a}:${esc(r.note)}</div>`).join('')}</td></tr>`; }).join('') + '</table></section>';
    h += tbl('spec', CWORD);
    const SG = rows.filter(r => r.sec === 'stage');
    if (SG.length) h += `<section><h2>${SEC.stage} <small>${ok(SG)} / ${SG.length}</small></h2>${SG.map((r, k) => `<div style="margin:8px 0"><b>${esc(r.label)}</b> <span class="${r.state}">${CWORD[r.state]}</span> <small>${esc(r.note)}</small>${r.B ? `<canvas class="mini" data-mm="${k}"></canvas>` : ''}</div>`).join('')}
      <small>小地圖:棕=地面、黃=浮台、淺棕=可打破的石塊、紅=彈簧、橘線=移動平台、綠=檢查點、紫底=小魔王戰、紅底=大魔王房、紫點=終點、紅叉=死路</small></section>`;
    const OP = rows.filter(r => r.sec === 'opt'), cats = [...new Set(OP.map(r => r.cat))];
    if (OP.length) h += `<section><h2>${SEC.opt} <small>${ok(OP)} / ${OP.length}</small></h2><table>${cats.map(c => { const L = OP.filter(r => r.cat === c); return `<tr><td style="width:190px">${CAT[c] || c} <small>${ok(L)} / ${L.length}</small></td><td>${L.map(r => `<span class="chip ${r.state}" title="${esc(r.file + ' ' + r.note)}">${ICON[r.state]} ${esc(r.label)}</span>`).join('')}</td></tr>`; }).join('')}</table></section>`;
    $('#gate').innerHTML = h;
    $$('canvas[data-mm]').forEach(c => { const r = SG[+c.dataset.mm]; miniMap(c, r.B, r.r); });
  }
  function miniMap(c, B, r) {
    const k = 4, g = c.getContext('2d'), COL = { 1: '#9c6b3e', 2: '#e8b830', 3: '#d2a679', 4: '#ff4d4d' };
    c.width = B.cols * k; c.height = EA.ROWS * k;
    g.fillStyle = 'rgba(123,63,191,.22)'; for (const a of B.arenas) g.fillRect(a.x0 * k, 0, 16 * k, c.height);
    if (B.boss) { g.fillStyle = 'rgba(229,57,53,.2)'; g.fillRect(B.boss.x0 * k, 0, 16 * k, c.height); }
    for (let y = 0; y < EA.ROWS; y++) for (let x = 0; x < B.cols; x++) { const t = B.g[y * B.cols + x]; if (t) { g.fillStyle = COL[t]; g.fillRect(x * k, y * k, k, t === 2 ? k / 2 : k); } }
    g.fillStyle = '#ff9f1a';
    for (const m of B.movers) if (m.ax === 'x') g.fillRect(m.x0 / EA.T * k, m.y / EA.T * k, (m.x1 - m.x0 + m.w) / EA.T * k, 2); else g.fillRect(m.x / EA.T * k, m.y1 / EA.T * k, m.w / EA.T * k, (m.y0 - m.y1) / EA.T * k + 2);
    g.fillStyle = '#2e7d32'; for (const p of B.cps) g.fillRect(p.x * k + 1, (p.y - 2) * k, 2, 2 * k);
    if (B.portal) { g.fillStyle = '#7b3fbf'; g.fillRect(B.portal.x * k, (B.portal.y - 2) * k, k, 2 * k); }
    g.strokeStyle = '#e53935'; g.lineWidth = 1.5;
    for (const [x, y] of r.dead) { g.beginPath(); g.moveTo(x * k, y * k); g.lineTo(x * k + k, y * k + k); g.moveTo(x * k + k, y * k); g.lineTo(x * k, y * k + k); g.stroke(); }
  }

  /* ---------- 分頁 2:角色設計編輯器 ---------- */
  const ED = R.ed = { items: [], k: -1, act: 'melee', face: 1, t0: 0 };
  const GROUPS = [['hero', '🐍 主角'], ['minion', '👾 小兵'], ['miniboss', '😈 小魔王'], ['boss', '👑 大魔王']];
  const STAT_ZH = { hp: '體力 hp', mp: '魔力 mp', atk: '攻擊 atk', speed: '速度 speed', jump: '跳躍力 jump' };
  // 直接存檔:serve.ps1 在這台電腦(localhost)開時,回應會帶 X-EEL-Save: 1,儀表板就把修改直接寫進 JSON 檔
  const SV = R.sv = { can: false, man: '', msg: '', t: 0, q: Promise.resolve() };
  const moved = it => !it.orig || it.s.id !== it.orig.id || it.s.role !== it.orig.role || it.s.json_file !== it.orig.spec;
  // 上傳圖片到 GitHub:檔名「角色ID_待機.jpg」放進 eel_adventure/inbox/,GitHub Actions 自動去背、切格、歸檔
  const UPS = [['portrait', '① 主圖(正面照)'], ['idle', '② 待機呼吸'], ['walk', '③ 走路移動'], ['jump', '④ 跳躍騰空'], ['melee', '⑤ 近戰物理攻擊'], ['magic', '⑥ 遠程魔法攻擊'], ['ultimate', '⑦ 專屬華麗大絕招'], ['hurt', '⑧ 受擊與擊敗反應']];
  const UP = { slot: 'idle', file: null, url: '', name: '', before: '', msg: '' };
  const upMsg = h => { UP.msg = h; const el = $('#upMsg'); if (el) el.innerHTML = h; };
  function upPick(f) {      // 選了圖:預覽、大小、會存成什麼檔名
    if (UP.url) URL.revokeObjectURL(UP.url);
    UP.file = f || null; UP.url = f ? URL.createObjectURL(f) : '';
    const el = $('#upPv'); if (!el) return;
    const s = ED.items[ED.k].s, mb = f ? f.size / 1048576 : 0, ok = !!f && !!EA.gh.ext(f);
    el.innerHTML = !f ? '' : `<img src="${esc(UP.url)}" alt="選的圖片"><div>${esc(f.name)}・${mb < 1 ? Math.max(1, Math.round(f.size / 1024)) + ' KB' : mb.toFixed(1) + ' MB'}${ok ? ` → 會存成 <b>${esc(EA.gh.name(s.id, UP.slot, f))}</b>` : ''}</div>` +
      (!ok ? '<div class="bad">❌ 只能上傳 JPG、PNG 或 WebP 的圖片</div>' : mb > 3 ? `<div class="warn">⚠️ 這張有 ${mb.toFixed(1)} MB,超過 3 MB:上傳和處理都會比較久。可以的話先縮小再傳;要直接傳也可以。</div>` : '');
    $('#upGo').disabled = !ok;
  }
  async function upGo() {
    const it = ED.items[ED.k], f = UP.file; if (!f) return;
    if (!EA.gh.token() || !EA.gh.on) return upMsg('⚠️ 要先在最上面「🔑 GitHub 同步設定」貼上 Token,再按「🔄 從 GitHub 同步最新進度」');
    if (it.s.role !== 'hero' && !/^(Monster_[1-9]\d*_[1-4]|Minion_\d+_\d+)$/.test(it.s.id))      // 和 upload.js 的 parseId 一樣的規則
      return upMsg(`⚠️ 自動處理只認得 Monster_關_編號(編號 1~4)、Minion_關_編號 和主角的 ID,「${esc(it.s.id)}」要先改 ID 並存到 GitHub`);
    if (moved(it)) return upMsg('⚠️ 這個角色還沒存到 GitHub:先按「☁️ 儲存資料到 GitHub」,再上傳圖片');
    $('#upGo').disabled = true; upMsg('⏳ 上傳中…(大張的圖要等一下)');
    try {
      Object.assign(UP, await EA.gh.upload(it.s.id, UP.slot, f));
      $('#upFile').value = ''; upPick(null);
      upMsg(`✅ 已送進自動處理(約 15~30 秒完成):<b>${esc(UP.name)}</b><br><button class="b" id="upRes">🔍 查看處理結果</button> <a href="${esc(EA.gh.inboxUrl())}" target="_blank" rel="noopener">在 GitHub 上看</a>`);
    } catch (e) { upMsg('❌ ' + esc(e.message)); $('#upGo').disabled = false; }
  }
  async function upRes() {      // 處理好了就自動重新同步,新的圖馬上出現在預覽
    upMsg('⏳ 讀處理結果…');
    const again = '<button class="b" id="upRes">🔍 再看一次</button>';
    try {
      const r = await EA.gh.results(UP.name, UP.before), head = { done: `✅ 處理好了!${esc(UP.name)} 已經去背、切好格子存進 GitHub。`, fail: `❌ ${esc(UP.name)} 沒處理成功,原因在下面;改好可以再傳一次。`, wait: '⏳ 還在處理,等 10 秒再按一次。' }[r.state];
      upMsg(`${head}<br>${again}${r.text && r.state !== 'wait' ? `<pre class="upPre">${esc(r.text)}</pre>` : ''}`);      // 還在處理時,README 裡的是上一次的結果,不顯示
      if (r.state === 'done' && await reload(true)) { EA.gh.status(`✅ 同步好了:${esc(EA.gh.cfg.branch)} 最新版 ${EA.gh.head}`); toast('已同步:新的圖在預覽裡'); }
    } catch (e) { upMsg(`❌ ${esc(e.message)}<br>${again}`); }
  }
  async function ghSave() {      // spec.json 合併 GitHub 上最新的版本;manifest 只改這個角色那一行
    const it = ED.items[ED.k], s = it.s, P = probs(it), o = it.orig;
    if (P.length) return saveMsg(`⚠️ 還有 ${P.length} 個問題(紅字),修好才能存`);
    if (!EA.gh.token()) return saveMsg('⚠️ 要先在最上面「🔑 GitHub 同步設定」貼上 Token');
    const mv = moved(it), b = o && R.D.specs[o.id], spec = JSON.parse(specText(s));
    const entry = Object.assign({ id: s.id, name: s.name, role: s.role, stage: s.stage, spec: s.json_file }, s.role === 'hero' ? { enabled: it.enabled !== false } : {});
    saveMsg('⏳ 存到 GitHub 中…');
    try {
      const r = await EA.gh.saveChar({ spec, base: !mv && b && !b._err ? JSON.parse(specText(b)) : null, entry, oldId: o && o.id !== s.id ? o.id : null });
      R.D.specs[s.id] = Object.assign(clone(r.saved), { _path: s.json_file }); if (r.man) R.D.man = r.man;
      it.s = clone(R.D.specs[s.id]); it.orig = r.entry; it.dirty = false;
      saveMsg(`✅ ${now()} ` + (r.done.length ? `已存到 GitHub ${esc(EA.gh.cfg.branch)}:${r.done.map(f => 'eel_adventure/' + esc(f)).join('、')}` : '和 GitHub 上的一樣,不用存') +
        (mv && o && o.spec !== s.json_file ? `<br>📁 舊檔 ${esc(o.spec)} 還在 GitHub 上,不用的話可以刪掉` : ''));
      edList(); edForm(); edPreview();
    } catch (e) { saveMsg('❌ ' + esc(e.message)); }
  }
  async function reload(gh) {      // 重新讀資料(gh:讀 GitHub 上最新的);編輯器裡還沒存的修改會不見,先問
    if (ED.items.some(it => it.dirty) && !confirm('編輯器裡還沒存的修改會不見,確定重新讀取?')) return false;
    const keep = ED.items[ED.k] && ED.items[ED.k].s.id;
    if (gh) { await EA.gh.sync(); BASE = EA.gh.P; SV.can = false; }
    R.D = null; await scan();
    if (R.D) { if (!EA.gh.on) await probeSave(); edInit(R.D, keep); }
    else { ED.items = []; $('#edit').innerHTML = '<p class="bad">❌ 讀不到角色資料,原因看「🚦 鑲嵌閘門」分頁最上面</p>'; }      // 別讓編輯器拿舊資料存到新的地方
    return true;
  }
  const now = () => new Date().toLocaleTimeString('zh-TW', { hour12: false });
  function saveMsg(m) { SV.msg = m; const el = $('#saveSt'); if (el) el.innerHTML = m; }
  async function put(path, text) {
    const r = await fetch(BASE + path, { method: 'PUT', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: text });
    if (!r.ok) throw new Error(`${path} 存檔失敗(${r.status})`);
  }
  async function probeSave() {
    try { const r = await fetch(BASE + 'manifest.json', { cache: 'no-cache' }); SV.can = r.headers.get('X-EEL-Save') === '1'; try { if (r.body) r.body.cancel(); } catch (e) { } } catch (e) { }
    SV.man = JSON.stringify(R.D.man, null, 2);
  }
  function queueSave() { if (!SV.can) return; clearTimeout(SV.t); saveMsg('⏳ 改好了,等一下會自動存檔…'); SV.t = setTimeout(() => saveAll(false), 600); }
  const saveAll = manual => (SV.q = SV.q.then(() => doSave(manual)));
  async function doSave(manual) {      // 自動存:數值和文字的修改;改了 ID / 身分 / 位置或新角色(會多出新檔)要按 💾 存檔
    const done = [], warn = [], left = [];
    for (const it of ED.items.filter(x => x.dirty)) {
      const s = it.s, mv = moved(it), P = probs(it);
      if (mv && !manual) { warn.push(`${esc(s.id)}:改了 ID / 身分 / 位置或是新角色,按「💾 存檔」才會存`); continue; }
      if (P.length) { warn.push(`${esc(s.id)}:還有 ${P.length} 個問題,修好才會存`); continue; }
      try { await put(s.json_file, specText(s)); } catch (e) { warn.push(esc(e.message)); continue; }
      if (mv && it.orig && it.orig.spec !== s.json_file) left.push(it.orig.spec);
      if (mv) { it.orig = { id: s.id, name: s.name, role: s.role, stage: s.stage, spec: s.json_file }; R.D.specs[s.id] = Object.assign(clone(s), { _path: s.json_file }); }
      it.dirty = false; done.push(s.json_file);
    }
    const m = manOut();      // 角色都存好了才更新 manifest,免得指到還沒存的檔
    if (!ED.items.some(x => x.dirty) && m !== SV.man) { try { await put('manifest.json', m); SV.man = m; done.push('manifest.json'); } catch (e) { warn.push(esc(e.message)); } }
    saveMsg((done.length ? `✅ ${now()} 已存進 ${done.map(f => 'eel_adventure/' + esc(f)).join('、')}` : warn.length ? '' : '✅ 已經是最新的了') +
      (left.length ? `<br>📁 舊檔 ${left.map(esc).join('、')} 還在,不用的話可以手動刪掉` : '') + (warn.length ? '<br>⚠️ ' + warn.join('<br>⚠️ ') : ''));
    edList();
  }
  const jsonFill = () => { const d = $('#jsonView'); if (d && d.open) $('#jsonPre').textContent = specText(ED.items[ED.k].s); };
  const autoPath = (id, role) => `assets/${EA.ROLE_DIR[role] || 'monsters'}/${id}/spec.json`;
  const specText = s => JSON.stringify(s, (k, v) => k === '_path' || k === '_err' ? undefined : v, 2);
  function probs(it) {
    const s = it.s; if (s._err) return [s._err];
    const P = EA.checkSpec(Object.assign({}, s, { _path: s.json_file }), R.D);      // 依「要存去的位置」檢查
    if (!/^[A-Za-z0-9_]+$/.test(s.id || '')) P.push('ID 只能用英文、數字、底線');
    if (ED.items.some(o => o !== it && o.s.id === s.id)) P.push('ID 和別的角色重複了');
    return P;
  }
  function edInit(D, keep) {      // keep:重新讀取後還是選同一個角色
    ED.items = D.list.map(e => ({ s: clone(D.specs[e.id]), orig: e, enabled: e.enabled }));
    $('#edit').innerHTML = `<select id="edSel" class="edSel" aria-label="選角色"></select><div class="ed"><div class="list" id="edList"></div><div class="form" id="edForm"></div><div class="pv" id="edPv"></div></div>`;
    const k = ED.items.findIndex(it => it.s.id === keep);
    edPick(k >= 0 ? k : ED.items.findIndex(it => it.s.id === 'Monster_1_1'));
    if (!ED.loop) { ED.loop = true; requestAnimationFrame(pvLoop); }
  }
  function edPick(k) { ED.k = Math.max(0, k); ED.t0 = performance.now(); upPick(null); edList(); edForm(); edPreview(); }
  function edList() {      // 左邊的清單;手機直放時換成上面的下拉選單
    const of = role => ED.items.map((it, k) => [it, k]).filter(([it]) => (EA.ROLES.includes(it.s.role) ? it.s.role : 'minion') === role);
    $('#edList').innerHTML = GROUPS.map(([role, t]) => {
      const L = of(role);
      return `<h3>${t} ${L.length}</h3>` + L.map(([it, k]) => `<button class="li ${k === ED.k ? 'on' : ''}" data-k="${k}">${probs(it).length ? '<span class="bad">❌</span> ' : ''}${picTag(it.s)}${esc(it.s.name || it.s.id)} <small>${esc(it.s.id)}${it.orig ? '' : '・新'}${it.dirty ? '・✏️未存' : ''}</small></button>`).join('');
    }).join('');
    $('#edSel').innerHTML = GROUPS.map(([role, t]) => `<optgroup label="${t}">${of(role).map(([it, k]) => `<option value="${k}"${k === ED.k ? ' selected' : ''}>${probs(it).length ? '❌ ' : ''}${esc(it.s.name || it.s.id)}(${esc(it.s.id)})${it.orig ? '' : '・新'}${it.dirty ? '・✏️未存' : ''}</option>`).join('')}</optgroup>`).join('');
  }
  function edForm() {
    const it = ED.items[ED.k], s = it.s;
    if (s._err || !s.animations) { $('#edForm').innerHTML = `<p class="bad">${esc(s._err || '這個 spec.json 缺少 animations')}</p>`; return; }
    const st = s.stats || (s.stats = {}), keys = [...new Set([...(s.role === 'hero' ? ['hp', 'mp', 'atk', 'speed', 'jump'] : ['hp', 'atk', 'speed']), ...Object.keys(st)])];
    $('#edForm').innerHTML = `
      <div class="note">${EA.gh.on ? `☁️ 這裡是 GitHub 上 <b>${esc(EA.gh.cfg.branch)}</b> 的資料(${EA.gh.head})。改好按下面「☁️ 儲存資料到 GitHub」才會存,不會自動存。`
        : SV.can ? '💾 這裡改的數值和文字會<b>自動存進 JSON 檔</b>(位置寫在下面),不用再下載。改了 ID / 身分 / 位置或新增角色,要按「💾 存檔」。'
        : '這個網址不能直接改檔案:要在放專案的電腦上用 serve.ps1 開 <b>http://localhost:8080</b>,改了才會自動存進 JSON 檔。現在可以先按「⬇️ 下載」或「📋 複製 JSON」。要存到 GitHub:先按最上面「🔑 GitHub 同步設定」裡的「🔄 從 GitHub 同步最新進度」。'}</div>
      <div class="upBox"><b>☁️ 上傳圖片到 GitHub</b> <small>自動去背、切 6 格,存進 ${esc(s.id)} 的資料夾</small>
        <select id="upSlot" aria-label="哪一張圖">${UPS.map(([k, t]) => `<option value="${k}"${UP.slot === k ? ' selected' : ''}>${t}</option>`).join('')}</select>
        <input id="upFile" type="file" accept="image/jpeg,image/png,image/webp" aria-label="從相簿選圖片" style="margin-top:6px">
        <div id="upPv"></div><button class="b go" id="upGo" disabled>☁️ 上傳並自動去背</button><div id="upMsg" class="probs">${UP.msg}</div></div>
      <div class="grid3">
        <div><label>ID(英文、數字、底線)</label><input data-f="id" value="${esc(s.id)}"></div>
        <div><label>名字 name</label><input data-f="name" value="${esc(s.name)}"></div>
        <div><label>英文名 name_en</label><input data-f="name_en" value="${esc(s.name_en || '')}"></div>
        <div><label>身分 role</label><select data-f="role">${EA.ROLES.map(r => `<option value="${r}" ${s.role === r ? 'selected' : ''}>${EA.ROLE_ZH[r]} ${r}</option>`).join('')}</select></div>
        <div><label>出現關卡 stage</label><input data-f="stage" type="number" min="1" max="${R.D.man.stages.length}" step="1" value="${esc(s.stage)}"></div>
        <div><label>屬性 magic_element(代號或一段描述)</label><input data-f="magic_element" list="elemList" value="${esc(s.magic_element)}"><datalist id="elemList">${Object.entries(EA.ELEM).map(([k, E]) => `<option value="${k}">${E.icon} ${E.zh}</option>`).join('')}</datalist></div>
      </div>
      <label>數值 stats</label><div class="grid3">${keys.map(k => `<div><label>${STAT_ZH[k] || k}</label><input data-stat="${esc(k)}" type="number" step="any" value="${esc(st[k] == null ? '' : st[k])}"></div>`).join('')}</div>
      ${EA.HIT_ACTS.map(a => `<div class="grid3" style="grid-template-columns:1fr 2fr"><div><label>${EA.ACT_ZH[a]}招式名 ${a}_name</label><input data-f="${a}_name" value="${esc(s[a + '_name'])}"></div><div><label>${EA.ACT_ZH[a]}說明 ${a}_desc</label><textarea data-f="${a}_desc">${esc(s[a + '_desc'])}</textarea></div></div>`).join('')}
      <label>規格檔位置 json_file</label><input data-f="json_file" value="${esc(s.json_file)}">
      ${s.role === 'hero' ? `<label style="font-size:15px;color:#5a4630"><input type="checkbox" data-en ${it.enabled !== false ? 'checked' : ''} style="width:auto"> 在試玩選單開放這個主角(manifest 的 enabled)</label>` : ''}
      <div id="edProbs" class="probs"></div>
      <div>${EA.gh.on ? '<button class="b go" data-do="gh">☁️ 儲存資料到 GitHub</button>' : SV.can ? '<button class="b go" data-do="save">💾 存檔</button>' : ''}<button class="b" data-do="spec">⬇️ 下載 spec.json</button><button class="b" data-do="copy">📋 複製 JSON</button><button class="b" data-do="man">⬇️ 下載 manifest.json</button><button class="b" data-do="clone">➕ 複製成新角色</button><button class="b" data-do="revert">${it.orig ? '↩️ 還原成打開時的樣子' : '🗑️ 刪掉這個新角色'}</button></div>
      <details id="jsonView"><summary>📄 JSON 原文(存進檔案的就是這一份)</summary><pre id="jsonPre"></pre></details>`;
    if (UP.file) upPick(UP.file);      // 表單重畫(例如先按了儲存資料)時,選好的圖還在
    edProbs();
  }
  function edProbs() {
    const it = ED.items[ED.k], s = it.s, P = probs(it), el = $('#edProbs'); if (!el) return;
    el.innerHTML = (P.length ? P.map(p => `<div class="bad">❌ ${esc(p)}</div>`).join('') : '<div class="ok">✅ 規格檢查通過</div>') +
      `<div>📁 要存到:<b>eel_adventure/${esc(s.json_file)}</b>${it.orig && it.orig.spec !== s.json_file ? `<span class="bad">(原本在 ${esc(it.orig.spec)},舊檔記得刪掉)</span>` : ''}</div>` +
      (it.orig && s.id !== it.orig.id ? `<div class="bad">⚠️ ID 改了:關卡檔 assets/stages 裡用到「${esc(it.orig.id)}」的地方也要一起改</div>` : '') +
      `<div>🖼️ 6 格圖檔名:${EA.ACTIONS.map(a => esc((s.animations[a] || {}).file || '?')).join('、')}</div><div id="saveSt">${SV.msg}</div>`;
  }
  const picTag = s => { const r = EA.pic[s.id]; return r && r.ok ? `<img src="${esc(r.im.src)}" alt="">` : ''; };      // 有主圖就當圖示
  function edPreview() {
    const it = ED.items[ED.k], s = it.s;
    if (s._err || !s.animations) { $('#edPv').innerHTML = ''; return; }
    $('#edPv').innerHTML = `${picTag(s) ? `<div class="pvpic">${picTag(s)}主圖(正面照):${esc(s.portrait)}</div>` : ''}<canvas id="pvc" width="800" height="600" style="width:100%;max-width:400px;height:auto"></canvas>
      <div class="acts">${EA.ACTIONS.map(a => `<button data-act="${a}" class="${ED.act === a ? 'on' : ''}">${EA.ACT_ZH[a]}</button>`).join('')}<button data-flip>↔️ 翻面</button></div>
      <div id="pvInfo" style="font-size:14px;text-align:center;line-height:1.5"></div>
      <div style="font-size:13px;margin-top:6px">圖片上的排列(<b id="pvOrder"></b>)・紅框 ⚔ = hit_frames 攻擊判定格</div><div class="film" id="film"></div><div id="actBox" class="form"></div>`;
    film(); actBox();
  }
  function film() {
    const s = ED.items[ED.k].s, A = s.animations, x = A[ED.act] || {}, ord = EA.orderOf(A, ED.act), hits = new Set(EA.HIT_ACTS.includes(ED.act) ? x.hit_frames || [] : []), sh = (EA.sheet[s.id] || {})[ED.act], hurt = ED.act === 'hurt' && EA.hurtRange(s, 'stun');
    $('#pvOrder').textContent = (ord === 'right_to_left' ? 'right_to_left:F1 在最右邊(第6格)、F6 在最左邊(第1格)' : 'left_to_right:F1 在最左邊(第1格)') + (x.direction ? '・這個動作自己設定的' : '');
    const cols = [0, 1, 2, 3, 4, 5].map(col => EA.frameCol(ord, col));      // 由左數第 col+1 格放的是第幾個影格
    $('#film').innerHTML = cols.map((i, col) => `<div class="${hits.has(EA.FR[i]) ? 'hit' : ''}" data-fi="${i}"><canvas width="120" height="120"></canvas>${EA.FR[i]}${hits.has(EA.FR[i]) ? ' ⚔' : ''}<br><small>第${col + 1}格</small>${hurt ? `<br>${i <= hurt.to ? '硬直' : '倒下'}` : ''}</div>`).join('');
    $$('#film canvas').forEach((c, col) => {
      const g = c.getContext('2d'), i = cols[col];
      if (sh && sh.ok) { const fw = sh.w / 6, sc = Math.min(120 / fw, 120 / sh.h); g.drawImage(sh.im, col * fw, 0, fw, sh.h, (120 - fw * sc) / 2, 120 - sh.h * sc, fw * sc, sh.h * sc); return; }
      const k = 100 / Math.max(100, s.draw_h || 100); g.translate(60, 114); g.scale(k, k);
      EA.drawActor(g, { spec: s, act: ED.act, i, x: 0, y: 0, facing: A.face === 'left' ? -1 : 1 });
    });
  }
  function actBox() {      // 目前這個動作的設定:改了一樣會自動存
    const el = $('#actBox'), s = ED.items[ED.k].s, A = s.animations, a = ED.act, x = A[a] || {}, ord = EA.orderOf(A, a), H = new Set(x.hit_frames || []); if (!el) return;
    el.innerHTML = `<label>🎬 ${EA.ACT_ZH[a]} ${a} 的設定</label>
      <div class="grid3"><div><label>排列 direction</label><select data-af="direction"><option value="">跟整隻(${esc(A.order || '未設定')})</option>${['right_to_left', 'left_to_right'].map(o => `<option ${x.direction === o ? 'selected' : ''}>${o}</option>`).join('')}</select></div>
        <div><label>速度 fps(格/秒)</label><input data-af="fps" type="number" min="1" max="60" step="1" value="${esc(x.fps == null ? '' : x.fps)}"></div>
        <div><label>格數 frames</label><input value="6" disabled></div></div>
      ${EA.HIT_ACTS.includes(a) ? `<label>攻擊判定格 hit_frames(打勾的格子才會打到人)</label><div>${EA.FR.map((f, i) => `<label class="hf"><input type="checkbox" data-hf="${f}" ${H.has(f) ? 'checked' : ''}>${f}<small>・第${EA.frameCol(ord, i) + 1}格</small></label>`).join('')}</div>` : ''}
      <label>動作說明 key_timings(每一格在做什麼)</label><textarea data-af="key_timings" style="height:110px">${esc(x.key_timings || '')}</textarea>`;
  }
  function pvLoop(now) {
    requestAnimationFrame(pvLoop);
    const c = $('#pvc'), it = ED.items[ED.k]; if (!c || $('#edit').hidden || !it || !it.s.animations) return;
    const s = it.s, A = s.animations[ED.act] || {}, i = Math.floor((now - ED.t0) / 1000 * (A.fps || 10)) % 6, g = c.getContext('2d'), k = Math.min(1, 220 / (s.draw_h || 100));
    g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, 400, 300); g.fillStyle = '#e8c27a'; g.fillRect(0, 266, 400, 34);
    g.save(); g.translate(200, 266); g.scale(k, k); EA.drawActor(g, { spec: s, act: ED.act, i, x: 0, y: 0, facing: ED.face, label: true }); g.restore();
    $$('#film [data-fi]').forEach(d => { d.style.outline = +d.dataset.fi === i ? '3px solid #7b3fbf' : ''; });
    const E = EA.elemOf(s), st = s.stats || {}, info = `${EA.ROLE_ZH[s.role] || s.role}・${E.icon}${esc(E.zh)}屬性${E.base ? `(顏色和絕招借用${E.base})` : ''}・體力 ${st.hp}・攻擊 ${st.atk}・速度 ${st.speed}${s.ai ? '・AI ' + s.ai : ''}<br>現在:${EA.ACT_ZH[ED.act]} ${EA.FR[i]}・${A.fps || 10} 格/秒・面向${ED.face > 0 ? '右' : '左'}(圖是面向${s.animations.face === 'left' ? '左' : '右'}畫的,自動翻面)`;
    const pi = $('#pvInfo'); if (pi.innerHTML !== info) pi.innerHTML = info;
  }
  function relink(s, old) {      // 改 ID 或身分:規格檔位置、7 張圖的檔名跟著改(只改還是預設命名的)
    if (s.json_file === autoPath(old.id, old.role)) s.json_file = autoPath(s.id, s.role);
    for (const a of EA.ACTIONS) { const x = s.animations[a]; if (x && x.file === `${old.id}_${a}.png`) x.file = `${s.id}_${a}.png`; }
    const j = $('[data-f=json_file]'); if (j) j.value = s.json_file;
  }
  const download = (name, text) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); };
  function manOut() {      // 用編輯後的規格重建 manifest 的角色名單,其他欄位照舊
    const m = clone(R.D.man), G = { hero: 'heroes', minion: 'minions', miniboss: 'minibosses', boss: 'bosses' };
    for (const g of Object.values(G)) m[g] = [];
    for (const it of ED.items) {
      const s = it.s;
      if (s._err || !G[s.role]) { if (it.orig) m[G[it.orig.role] || 'minions'].push(clone(it.orig)); continue; }
      const e = { id: s.id, name: s.name, role: s.role, stage: s.stage, spec: s.json_file };
      if (s.role === 'hero') e.enabled = it.enabled !== false;
      m[G[s.role]].push(e);
    }
    return JSON.stringify(m, null, 2);
  }
  function copy(text) {
    const fb = () => { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); toast('複製好了'); } catch (e) { toast('複製失敗,請手動複製'); } t.remove(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => toast('複製好了'), fb); else fb();
  }
  function edDo(a) {
    const it = ED.items[ED.k], s = it.s;
    if (a === 'save') saveAll(true);
    else if (a === 'gh') ghSave();
    else if (a === 'spec') { download('spec.json', specText(s)); toast('下載好了:請存到 eel_adventure/' + s.json_file); }
    else if (a === 'copy') copy(specText(s));
    else if (a === 'man') { download('manifest.json', manOut()); toast('下載好了:請覆蓋 eel_adventure/manifest.json'); }
    else if (a === 'clone') {
      const c = clone(s), old = { id: s.id, role: s.role }; let n = 2;
      while (ED.items.some(o => o.s.id === `${s.id}_${n}`)) n++;
      c.id = `${s.id}_${n}`; c.name = `${s.name} ${n}`; c.template = true; delete c._path;
      ED.items.push({ s: c, orig: null, enabled: it.enabled, dirty: true }); ED.k = ED.items.length - 1; relink(c, old); edPick(ED.k); queueSave();
    } else if (a === 'revert') {
      if (it.orig) { it.s = clone(R.D.specs[it.orig.id]); it.dirty = true; queueSave(); } else { ED.items.splice(ED.k, 1); ED.k = Math.min(ED.k, ED.items.length - 1); }
      edPick(ED.k);
    }
  }

  /* ---------- 事件 ---------- */
  document.addEventListener('click', e => {
    const t = e.target.closest('button,[data-k]'); if (!t) return;
    if (t.dataset.tab) { $$('.tab[data-tab]').forEach(b => b.classList.toggle('on', b === t)); $('#gate').hidden = t.dataset.tab !== 'gate'; $('#edit').hidden = t.dataset.tab !== 'edit'; return; }
    if (t.id === 'rescan') {
      if (EA.gh.on) { EA.gh.status('⏳ 同步中…'); reload(true).then(ok => ok && EA.gh.status(`✅ 同步好了:${esc(EA.gh.cfg.branch)} 最新版 ${EA.gh.head}`), e => EA.gh.status('❌ ' + esc(e.message))); }
      else if (!ED.items.some(it => it.dirty) || confirm('編輯器裡還沒存檔的修改會不見,確定重新掃描?')) location.reload();
      return;
    }
    if (t.id === 'upGo') return upGo();
    if (t.id === 'upRes') return upRes();
    if (t.id === 'copySteps') return copy(STEPS);
    if (t.dataset.k != null && t.closest('#edList')) return edPick(+t.dataset.k);
    if (t.dataset.act) { ED.act = t.dataset.act; ED.t0 = performance.now(); $$('.acts [data-act]').forEach(b => b.classList.toggle('on', b === t)); film(); return actBox(); }
    if (t.dataset.flip != null) { ED.face *= -1; return; }
    if (t.dataset.do) return edDo(t.dataset.do);
  });
  $('#edit').addEventListener('input', e => {
    const t = e.target, it = ED.items[ED.k]; if (!it || !t.closest('#edForm,#actBox')) return;
    const s = it.s, x = (s.animations || {})[ED.act];
    if (t.dataset.stat) { if (t.value === '') delete s.stats[t.dataset.stat]; else s.stats[t.dataset.stat] = +t.value; }
    else if (t.dataset.en != null) it.enabled = t.checked;
    else if (t.dataset.af && x) {
      const f = t.dataset.af;
      if (t.value === '') delete x[f]; else x[f] = f === 'fps' ? Number(t.value) : t.value;
      if (f === 'direction') { film(); actBox(); }
    } else if (t.dataset.hf && x) {
      const H = new Set(x.hit_frames || []); if (t.checked) H.add(t.dataset.hf); else H.delete(t.dataset.hf);
      x.hit_frames = EA.FR.filter(f => H.has(f)); film();
    } else if (t.dataset.f) {
      const f = t.dataset.f, old = { id: s.id, role: s.role };
      s[f] = f === 'stage' ? (t.value === '' ? '' : Number(t.value)) : t.value;
      if (f === 'id' || f === 'role') relink(s, old);
      if (f === 'role') { edForm(); edPreview(); }
      if (f === 'magic_element') film();
    } else return;
    it.dirty = true; edProbs(); edList(); jsonFill(); queueSave();
  });
  $('#edit').addEventListener('toggle', e => { if (e.target.id === 'jsonView') jsonFill(); }, true);
  $('#edit').addEventListener('change', e => {      // 手機的角色下拉選單、上傳圖片
    const t = e.target;
    if (t.id === 'edSel') edPick(+t.value);
    else if (t.id === 'upFile') upPick(t.files[0]);
    else if (t.id === 'upSlot') { UP.slot = t.value; upPick(UP.file); }
  });

  Object.assign(R, { scan, manOut, specText, saveAll, reload });
  (async () => {      // 在 GitHub Pages 上、已經貼過 Token:打開就讀 GitHub 上最新的
    let err = '';
    if (EA.gh.auto()) try { await EA.gh.sync(); BASE = EA.gh.P; } catch (e) { err = e.message; }
    await scan(); if (R.D) { if (!EA.gh.on) await probeSave(); edInit(R.D); }
    EA.gh.status(err ? `❌ ${esc(err)}(先顯示這個網站上的檔案)` : EA.gh.on ? `✅ 已讀 GitHub ${esc(EA.gh.cfg.branch)} 最新版 ${EA.gh.head}` : null);
    window.__ready = true;
  })();
})();
