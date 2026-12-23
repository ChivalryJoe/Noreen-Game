'use strict';
/* ===== 素材儀表板 =====
   分頁 1「鑲嵌閘門」:自動掃描 manifest、全部 spec.json、11 個素材資料夾說明、7 個動作的 6 格圖比例、hit_frames / order、5 關無死路。
     必要項目全部 ✅ 才會出現「🚀 已達標」和打開步驟。
   分頁 2「角色設計編輯器」:改名字、身分、關卡、屬性、數值、招式、每個動作的設定(direction、fps、hit_frames、key_timings),即時預覽 6 格動畫。
     用 serve.ps1 在這台電腦開(localhost)時,改了就自動寫進 JSON 檔;其他地方(iPad、試看版)改用下載 / 複製。
   分頁 3「進度與驗收」:讀 progress.json(電腦跑 npm run ingest 才會更新):每關進度、每隻角色每種圖的狀態和檢查結果、疊圖預覽、容量紅燈、驗收。
   最上面「🔑 GitHub 連線設定」(tools/github.js):讀成品倉庫 claude/content-overhaul 最新的資料(BASE 變成 gh:,不用 Token);
     Token(只有私有上傳倉庫的權限)用來「新增」檔案:上傳圖片、資料修改檔、驗收檔。真正處理圖片、寫進成品倉庫的是電腦上的 npm run ingest。 */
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
3. 在主遊戲選單加一個「⚔️ 闖關篇」按鈕,按下去呼叫 EA.Embed.mount()。冒險選單的「✖ 回主遊戲」會自動關掉。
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
      const A = s.animations;
      for (const a of EA.ACTIONS) {      // 6 格橫排:整張寬高比 = 6 × 每格寬 / (每格高 × 列數);大絕招格子比較大、受擊有 2 列
        const x = A[a] || {}, fw = x.frame_w || A.frame_w, fh = x.frame_h || A.frame_h, rows = typeof x.rows === 'number' ? x.rows : 1, want = 6 * fw / (fh * rows);
        const r = (EA.sheet[s.id] || {})[a], st = !r || !r.ok ? 'todo' : ratioOk(r, want) ? 'ok' : 'bad';
        const optional = a === 'jump' && (D.man.slots.jump.optional_ai || []).includes(s.ai);      // 飛行怪獸不會跳,不擋閘門
        add('sheet', `${e.id} ${a}`, e.enabled !== false && !optional, st, st === 'todo' ? '' : `${r.w}×${r.h}` + (st === 'bad' ? `:比例不對,要 6 格橫排${rows > 1 ? '、' + rows + ' 列' : ''}(建議 ${6 * fw}×${fh * rows})` : ''), { e, a });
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
        return `<tr><td>${esc(e.id)} <small>${esc(e.name)}・${EA.ROLE_ZH[e.role] || ''}${e.enabled !== false ? '' : '・選用'}</small></td><td class="st ${st}">${AWORD[st]}${st === 'todo' ? ` ${n}/7` : ''}</td><td>${L.map(r => `<span class="chip ${r.state}" title="${esc(r.note)}">${ICON[r.state]} ${r.a}</span>`).join('')}${L.filter(r => r.state === 'bad').map(r => `<div class="bad">${r.a}:${esc(r.note)}</div>`).join('')}</td></tr>`; }).join('') + '</table></section>';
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
  // 上傳圖片:放進私有上傳倉庫的 inbox/<角色ID>/(檔名自動加時間),電腦跑 npm run ingest 才會去背、切格
  const upSlots = s => Object.entries(R.D.man.slots).filter(([, d]) => d.roles.includes(s.role)).map(([k, d]) => [k, d.zh]);
  const UP = { slot: 'idle', file: null, url: '', msg: '' };
  const upMsg = h => { UP.msg = h; const el = $('#upMsg'); if (el) el.innerHTML = h; };
  function upPick(f) {      // 選了圖:預覽和大小(太大會在上傳前自動縮小壓縮)
    if (UP.url) URL.revokeObjectURL(UP.url);
    UP.file = f || null; UP.url = f ? URL.createObjectURL(f) : '';
    const el = $('#upPv'); if (!el) return;
    const mb = f ? f.size / 1048576 : 0, ok = !!f && /^image\//.test(f.type || 'image/'), big = mb > 40;
    el.innerHTML = !f ? '' : `<img src="${esc(UP.url)}" alt="選的圖片"><div>${esc(f.name)}・${mb < 1 ? Math.max(1, Math.round(f.size / 1024)) + ' KB' : mb.toFixed(1) + ' MB'}</div>` +
      (!ok ? '<div class="bad">❌ 只能上傳圖片</div>' : big ? '<div class="bad">❌ 原檔超過 40 MB,請先縮小</div>' : mb > 3 ? '<div class="warn">⚠️ 這張有 ' + mb.toFixed(1) + ' MB:會先在手機上縮小壓縮再傳(超過 800 萬像素縮到 800 萬)</div>' : '');
    $('#upGo').disabled = !ok || big;
  }
  async function upGo() {
    const it = ED.items[ED.k], f = UP.file; if (!f) return;
    if (!EA.gh.token()) return upMsg('⚠️ 要先在最上面「🔑 GitHub 連線設定」貼上 Token(只有上傳倉庫的權限)');
    if (!it.orig) return upMsg('⚠️ 手機只能上傳已經在 manifest 裡的角色;新角色要先在電腦上加');
    $('#upGo').disabled = true; upMsg('⏳ 檢查、壓縮、上傳中…(大張的圖要等一下)');
    try {
      const r = await EA.gh.upload(R.D.man, it.orig.id, UP.slot, f);
      $('#upFile').value = ''; upPick(null);
      upMsg(`✅ 已放進上傳倉庫:<b>${esc(r.name)}</b>(${esc(r.note)})${r.warn.map(w => `<br>⚠️ ${esc(w)}`).join('')}<br>👉 到電腦跑 <b>npm run ingest</b> 才會去背、切格(處理好以後按最上面的「🔄 同步」就看得到)。<a href="${esc(EA.gh.inboxUrl())}" target="_blank" rel="noopener">在 GitHub 上看</a>`);
      pgLoad(true);
    } catch (e) { upMsg('❌ ' + esc(e.message)); $('#upGo').disabled = false; }
  }
  const PT = ['name', 'name_en', 'magic_element', 'melee_name', 'melee_desc', 'magic_name', 'magic_desc', 'ultimate_name', 'ultimate_desc', 'hover_height', 'attacks', 'box', 'draw_h', 'ai', 'ultimate_kind'], PA = ['fps', 'frame_ms', 'hit_frames', 'key_timings'];      // 和 ingest.mjs 的白名單一樣
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function specDiff(a, b) {      // 原本的 a → 編輯後的 b:只列手機可以改的欄位
    const o = {};
    for (const k of PT) if (!same(a[k], b[k])) o[k] = b[k] === undefined ? (k === 'hover_height' ? 0 : a[k]) : b[k];
    for (const k of Object.keys(b.stats || {})) if (!same((a.stats || {})[k], b.stats[k])) (o.stats = o.stats || {})[k] = b.stats[k];
    for (const act of EA.ACTIONS) for (const k of PA) if (b.animations[act] && !same((a.animations[act] || {})[k], b.animations[act][k]) && b.animations[act][k] !== undefined) ((o.animations = o.animations || {})[act] = o.animations[act] || {})[k] = b.animations[act][k];
    return o;
  }
  async function ghPaste() {      // 手機:貼上 Gemini 的 JSON → 先照電腦同一套規格檢查 → 放進上傳倉庫(檔名帶時間,和其他資料修改照先後套用)
    const it = ED.items[ED.k], o = it.orig, b = o && R.D.specs[o.id], say = h => { UP.jmsg = h; const el = $('#gjMsg'); if (el) el.innerHTML = h; };
    if (!o || !b || b._err) return say('⚠️ 手機只能改已經在 manifest 裡的角色');
    const raw = ($('#gjText') || {}).value || '', t = raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1);
    let j; try { j = JSON.parse(t); } catch (e) { try { j = JSON.parse(t.replace(/[“”]/g, '"')); } catch (e2) { return say('❌ 這不是完整的 JSON:請把 Gemini 給的 { … } 整段貼上'); } }
    if (!j || typeof j !== 'object') return say('❌ 這不是完整的 JSON:請把 Gemini 給的 { … } 整段貼上');
    if (j.id != null && j.id !== o.id) return say(`❌ JSON 的 id 是 ${esc(j.id)},現在選的是 ${esc(o.id)}:先換成對的角色`);
    const send = {}, skip = [], m = clone(b), obj = v => v && typeof v === 'object' && !Array.isArray(v);
    for (const [k, v] of Object.entries(j)) {
      if (PT.includes(k)) send[k] = m[k] = v;
      else if (k === 'stats' && obj(v)) { send.stats = v; Object.assign(m.stats, v); }
      else if (k === 'animations' && obj(v)) for (const [a, x] of Object.entries(v)) {
        if (!obj(x) || !m.animations[a]) { skip.push('animations.' + a); continue; }
        for (const [f, y] of Object.entries(x)) if (PA.includes(f)) { ((send.animations = send.animations || {})[a] = send.animations[a] || {})[f] = m.animations[a][f] = y; } else skip.push(`animations.${a}.${f}`);
      } else if (k !== 'id') skip.push(k);
    }
    if (!Object.keys(send).length) return say('❌ 裡面沒有可以改的欄位');
    const P = EA.checkSpec(Object.assign(m, { _path: o.spec }), R.D);
    if (P.length) return say(P.map(p => `<div class="bad">❌ ${esc(p)}</div>`).join('') + '沒有送出:把紅字貼回給 Gemini 請它修正');
    if (!EA.gh.token()) return say('⚠️ 要先在最上面「🔑 GitHub 連線設定」貼上 Token');
    say('⏳ 送出中…');
    try {
      const name = await EA.gh.patch(R.D.man, o.id, send);
      UP.json = ''; const el = $('#gjText'); if (el) el.value = '';
      say(`✅ ${now()} 已放進上傳倉庫:${esc(name)}${skip.length ? `<br>⚠️ 這些欄位沒有送:${skip.map(esc).join('、')}` : ''}<br>👉 到電腦跑 <b>npm run ingest</b> 才會套用`);
    } catch (e) { say('❌ ' + esc(e.message)); }
  }
  async function ghSave() {      // 手機:改的欄位包成「資料修改檔」放進上傳倉庫,電腦跑 npm run ingest 時合併進 spec.json
    const it = ED.items[ED.k], s = it.s, P = probs(it), o = it.orig, b = o && R.D.specs[o.id];
    if (P.length) return saveMsg(`⚠️ 還有 ${P.length} 個問題(紅字),修好才能送`);
    if (!EA.gh.token()) return saveMsg('⚠️ 要先在最上面「🔑 GitHub 連線設定」貼上 Token');
    if (!o || !b || b._err || moved(it)) return saveMsg('⚠️ 改 ID、身分、關卡、檔案位置或新增角色,手機做不到:請在電腦上改(manifest.json 只有電腦會動)');
    const d = specDiff(b, s); if (!Object.keys(d).length) return saveMsg('和 GitHub 上的一樣,沒有要送的修改');
    saveMsg('⏳ 送出中…');
    try {
      const name = await EA.gh.patch(R.D.man, o.id, d); it.dirty = false;
      saveMsg(`✅ ${now()} 已放進上傳倉庫:${esc(name)}<br>改了:${Object.keys(d).map(esc).join('、')}<br>👉 到電腦跑 <b>npm run ingest</b> 才會套用到 spec.json(不合規格的值會被擋下,原因寫在報告裡)`);
      edList();
    } catch (e) { saveMsg('❌ ' + esc(e.message)); }
  }
  async function reload(gh) {      // 重新讀資料(gh:讀 GitHub 上最新的);編輯器裡還沒存的修改會不見,先問
    if (ED.items.some(it => it.dirty) && !confirm('編輯器裡還沒存的修改會不見,確定重新讀取?')) return false;
    const keep = ED.items[ED.k] && ED.items[ED.k].s.id;
    if (gh) { await EA.gh.sync(); BASE = EA.gh.P; SV.can = false; }
    R.D = null; await scan();
    if (R.D) { if (!EA.gh.on) await probeSave(); edInit(R.D, keep); pgLoad(true); }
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
      <div class="note">${EA.gh.on ? `☁️ 這裡是 GitHub 上 <b>${esc(EA.gh.cfg.branch)}</b> 的資料(${EA.gh.head})。改好按下面「☁️ 送出資料修改」:只會放一個修改檔進上傳倉庫,<b>電腦跑 npm run ingest 才會真的改到 spec.json</b>。改 ID、身分、關卡、檔案位置要在電腦上改。`
        : SV.can ? '💾 這裡改的數值和文字會<b>自動存進 JSON 檔</b>(位置寫在下面),不用再下載。改了 ID / 身分 / 位置或新增角色,要按「💾 存檔」。'
        : '這個網址不能直接改檔案:要在放專案的電腦上用 serve.ps1 開 <b>http://localhost:8080</b>,改了才會自動存進 JSON 檔。現在可以先按「⬇️ 下載」或「📋 複製 JSON」。要看 GitHub 上最新的:先按最上面「🔑 GitHub 連線設定」裡的「🔄 從 GitHub 同步最新進度」。'}</div>
      <div class="upBox"><b>☁️ 上傳圖片到上傳倉庫</b> <small>${esc(s.id)} 的圖;電腦跑 npm run ingest 時自動去背、切格、檢查</small>
        <select id="upSlot" aria-label="哪一張圖">${upSlots(s).map(([k, t]) => `<option value="${k}"${UP.slot === k ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>
        <input id="upFile" type="file" accept="image/*" aria-label="從相簿選圖片" style="margin-top:6px">
        <div id="upPv"></div><button class="b go" id="upGo" disabled>☁️ 上傳(之後由電腦處理)</button><div id="upMsg" class="probs">${UP.msg}</div></div>
      <div class="upBox"><b>📋 貼上 Gemini JSON</b> <small>改 ${esc(s.id)} 的名字、招式、移動型態…</small>
        <textarea id="gjText" aria-label="Gemini 給的 JSON" rows="5" autocapitalize="off" spellcheck="false" placeholder='{ "name": "…" }' style="margin-top:6px">${esc(UP.json || '')}</textarea>
        <button class="b go" data-do="paste">☁️ 檢查並上傳</button><div id="gjMsg" class="probs">${UP.jmsg || ''}</div></div>
      <div class="grid3">
        <div><label>ID(英文、數字、底線)</label><input data-f="id" value="${esc(s.id)}"></div>
        <div><label>名字 name</label><input data-f="name" value="${esc(s.name)}"></div>
        <div><label>英文名 name_en</label><input data-f="name_en" value="${esc(s.name_en || '')}"></div>
        <div><label>身分 role</label><select data-f="role">${EA.ROLES.map(r => `<option value="${r}" ${s.role === r ? 'selected' : ''}>${EA.ROLE_ZH[r]} ${r}</option>`).join('')}</select></div>
        <div><label>出現關卡 stage</label><input data-f="stage" type="number" min="1" max="${R.D.man.stages.length}" step="1" value="${esc(s.stage)}"></div>
        ${s.role === 'hero' ? '' : `<div><label>飄浮高度 hover_height(離地像素 0~${EA.HOVER_MAX},0 = 走在地上)</label><input data-f="hover_height" type="number" min="0" max="${EA.HOVER_MAX}" step="1" value="${esc(s.hover_height == null ? '' : s.hover_height)}"></div>`}
        <div><label>屬性 magic_element(代號或一段描述)</label><input data-f="magic_element" list="elemList" value="${esc(s.magic_element)}"><datalist id="elemList">${Object.entries(EA.ELEM).map(([k, E]) => `<option value="${k}">${E.icon} ${E.zh}</option>`).join('')}</datalist></div>
      </div>
      <label>數值 stats</label><div class="grid3">${keys.map(k => `<div><label>${STAT_ZH[k] || k}</label><input data-stat="${esc(k)}" type="number" step="any" value="${esc(st[k] == null ? '' : st[k])}"></div>`).join('')}</div>
      ${EA.HIT_ACTS.map(a => `<div class="grid3" style="grid-template-columns:1fr 2fr"><div><label>${EA.ACT_ZH[a]}招式名 ${a}_name</label><input data-f="${a}_name" value="${esc(s[a + '_name'])}"></div><div><label>${EA.ACT_ZH[a]}說明 ${a}_desc</label><textarea data-f="${a}_desc">${esc(s[a + '_desc'])}</textarea></div></div>`).join('')}
      <label>規格檔位置 json_file</label><input data-f="json_file" value="${esc(s.json_file)}">
      ${s.role === 'hero' ? `<label style="font-size:15px;color:#5a4630"><input type="checkbox" data-en ${it.enabled !== false ? 'checked' : ''} style="width:auto"> 在試玩選單開放這個主角(manifest 的 enabled)</label>` : ''}
      <div id="edProbs" class="probs"></div>
      <div>${EA.gh.on ? '<button class="b go" data-do="gh">☁️ 送出資料修改</button>' : SV.can ? '<button class="b go" data-do="save">💾 存檔</button>' : ''}<button class="b" data-do="spec">⬇️ 下載 spec.json</button><button class="b" data-do="copy">📋 複製 JSON</button><button class="b" data-do="man">⬇️ 下載 manifest.json</button><button class="b" data-do="clone">➕ 複製成新角色</button><button class="b" data-do="revert">${it.orig ? '↩️ 還原成打開時的樣子' : '🗑️ 刪掉這個新角色'}</button></div>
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
    const hv = s.role === 'hero' ? 0 : +s.hover_height || 0, bob = hv ? Math.sin(now / 318) * 5 : 0;
    g.save(); g.translate(200, 266); g.scale(k, k); EA.drawActor(g, Object.assign({ spec: s, act: ED.act, i, x: 0, y: -hv - bob, facing: ED.face, label: true }, hv ? { shadowY: 0 } : {})); g.restore();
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
    else if (a === 'paste') ghPaste();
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

  /* ---------- 分頁 3:進度與驗收(資料來自 progress.json;電腦跑 npm run ingest 才會更新) ---------- */
  const PG = R.pg = { prog: null, lst: null, err: '', lerr: '', sel: null, msg: '', imgs: {} };
  const SI = { missing: '⬜', error: '❌', warn: '⚠️', ok: '✅', accepted: '🏁' }, SZ = { missing: '還沒有圖', error: '處理失敗(原圖在 raw/)', warn: '已處理,有警告,等你驗收', ok: '已處理,等你驗收', accepted: '驗收完成' };
  const pgMsg = h => { PG.msg = h; const el = $('#pgMsg'); if (el) el.innerHTML = h; };
  async function pgLoad(live) {
    PG.err = ''; PG.lerr = '';
    try { PG.prog = await EA.getJSON(BASE + 'progress.json'); } catch (e) { PG.prog = null; PG.err = '還沒有 progress.json:在電腦跑一次 npm run ingest 就會產生'; }
    if (live && EA.gh.token() && R.D) { try { PG.lst = await EA.gh.listing(); } catch (e) { PG.lst = null; PG.lerr = e.message; } } else if (!EA.gh.token()) PG.lst = null;
    pgRender();
  }
  const pgAcceptable = id => {      // 這隻現在可以驗收的圖;主圖還沒驗收時,只能先驗收主圖
    const C = ((PG.prog || {}).characters || {})[id]; if (!C) return [];
    const L = Object.entries(C.slots).filter(([k, r]) => (C.required || []).includes(k) && ['ok', 'warn'].includes(r.state)).map(([k]) => k);
    return (C.slots.portrait || {}).state === 'accepted' ? L : L.filter(k => k === 'portrait');
  };
  function pgImg(id, slot) {      // 這張圖的成品 + 92% 腳底線 + 格線(舊流程留下的圖基準線是 100%,不畫線)
    const D = R.D, s = D && D.specs[id]; if (!s || s._err) return '';
    const dir = s.json_file.replace(/[^/]*$/, ''), def = D.man.slots[slot], act = def.action, file = slot === 'portrait' ? s.portrait : act ? ((s.animations || {})[act] || {}).file : (s[slot] || {}).file;
    if (!file) return '';
    const url = BASE + dir + file, rec = PG.imgs[url];
    if (!rec) { PG.imgs[url] = { loading: true }; EA.loadImg(url).then(r => { PG.imgs[url] = r; if (!$('#prog').hidden) pgRender(); }); return '<small>讀圖中…</small>'; }
    if (rec.loading) return '<small>讀圖中…</small>';
    if (!rec.ok) return '<small class="bad">這張成品讀不到</small>';
    const N = Math.max(...def.rows.map(r => r.frames)), rows = def.rows.length, legacy = (((PG.prog || {}).characters || {})[id].slots[slot] || {}).legacy, base = slot === 'portrait' || slot === 'fx' || slot === 'ultimate_fx' ? null : legacy ? null : .92;
    let bg = []; if (N > 1) bg.push(`repeating-linear-gradient(90deg,transparent 0 calc(${100 / N}% - 1px),rgba(123,63,191,.45) calc(${100 / N}% - 1px) ${100 / N}%)`);
    if (base) for (let r = 0; r < rows; r++) bg.push(`linear-gradient(rgba(229,57,53,.8),rgba(229,57,53,.8)) 0 ${(r + base) / rows * 100}%/100% 2px no-repeat`);
    return `<div class="ov" style="background:${bg.join(',') || 'none'}"><img src="${esc(rec.im.src)}" alt="${esc(slot)}"></div>`;
  }
  function pgRender() {
    const el = $('#prog'); if (!el) return;
    const P = PG.prog, st = (P && P.storage) || {}, L = PG.lst, tk = EA.gh.token(), d = EA.gh.tokenDays(), lim = EA.gh.LIMIT_MB, D = R.D;
    const rawMb = L ? L.rawMb : st.raw_mb, repoMb = L ? L.repoMb : st.repo_mb, W = [];
    if (rawMb >= lim) W.push(`🔴 原圖資料夾 raw/ 已經 <b>${rawMb} MB</b>(上限 ${lim} MB):按下面「🧹 清理全部已驗收原圖」,或每隻角色按「✅ 驗收完成並刪除原圖」。`);
    if (repoMb >= lim) W.push(`🔴 上傳倉庫實際大小 <b>${repoMb} MB</b>(≥ ${lim} MB)。刪檔不會讓它變小:<b>下次在電腦跑 npm run ingest(inbox 清空時)會問你要不要壓縮歷史</b>。`);
    if (tk && d != null && d <= 5) W.push(`⏰ 手機 Token ${d <= 0 ? '已經到期' : `還有 ${d} 天到期`}:到 GitHub 重做一個(步驟在最上面「怎麼拿 Token」)。`);
    if (tk && PG.lerr) W.push(`❌ 讀不到上傳倉庫:${esc(PG.lerr)}`);
    let h = `<div class="sum"><div class="meter">💾 容量<br><b>raw/ ${rawMb == null ? '?' : rawMb} MB</b> <small>・上傳倉庫 ${repoMb == null ? '?' : repoMb} MB・上限 ${lim} MB</small><br><small>${L ? '現在(用 Token 讀的)' : st.measured ? `電腦 ${esc(st.measured)} 量的(${esc(st.repo_source || '')})` : '還沒量過'}</small></div>
      <div class="meter" style="display:flex;align-items:center;gap:8px"><button class="b go" id="pgRefresh">🔄 重新讀</button><small>${P ? `進度檔更新:${esc(P.generated || '?')}` : ''}</small></div></div>`;
    if (W.length) h += `<div class="gate lock capbar">${W.join('<br>')}</div>`;
    h += '<div id="pgMsg" class="probs">' + PG.msg + '</div>';
    if (!P) return void (el.innerHTML = h + `<p class="todo">${esc(PG.err)}</p>`);
    h += `<section><h2>🗺️ 每一關的進度</h2><table><tr><th>關</th><th>驗收完成</th><th>已處理</th><th>失敗</th></tr>${Object.entries(P.stages || {}).sort((a, b) => a[0] - b[0]).map(([k, v]) => `<tr><td>第 ${esc(k)} 關</td><td>${v.accepted} / ${v.required} <div class="pbar"><i style="width:${v.required ? v.accepted / v.required * 100 : 0}%"></i></div></td><td>${v.done} / ${v.required}</td><td class="${v.error ? 'bad' : ''}">${v.error}</td></tr>`).join('')}</table>
      <small>${SI.missing} 還沒有圖・${SI.error} 失敗・${SI.warn} 有警告・${SI.ok} 已處理・${SI.accepted} 驗收完成・📥 在上傳倉庫等電腦處理</small></section>`;
    h += `<div><button class="b" data-pg="clean"${tk ? '' : ' disabled'}>🧹 清理全部已驗收原圖</button>${tk ? '' : ' <small>沒有 Token:只能看,不能驗收或清理</small>'}</div>`;
    const ents = Object.entries(P.characters || {}).sort((a, b) => (a[1].stage || 0) - (b[1].stage || 0) || (a[0] < b[0] ? -1 : 1));
    for (const [id, C] of ents) {
      const s = D && D.specs[id], A = pgAcceptable(id), show = Object.entries(C.slots).filter(([k, r]) => (C.required || []).includes(k) || r.state !== 'missing');
      h += `<section><h2>${esc((s && s.name) || id)} <small>${esc(id)}・${EA.ROLE_ZH[C.role] || ''}・第 ${esc(C.stage)} 關${s && s.hover_height ? `・飄 ${esc(s.hover_height)}px` : ''}</small></h2>
        <div>${show.map(([k, r]) => `<button class="chip ${r.state === 'accepted' || r.state === 'ok' ? 'ok' : r.state === 'missing' ? 'todo' : 'bad'}" data-pgsel="${esc(id + ':' + k)}" title="${esc(SZ[r.state])}">${SI[r.state]} ${esc(k)}${L && L.pending.some(x => x.id === id && x.slot === k) ? ' 📥' : ''}</button>`).join('')}</div>`;
      if (A.length) h += `<div><button class="b go" data-pg="accdel" data-id="${esc(id)}"${tk ? '' : ' disabled'}>✅ 驗收完成並刪除原圖(${A.length})</button><button class="b" data-pg="acc" data-id="${esc(id)}"${tk ? '' : ' disabled'}>🏁 只驗收(留著原圖)</button> <small>${A.join('、')}</small></div>`;
      else if ((C.slots.portrait || {}).state !== 'accepted' && Object.values(C.slots).some(r => ['ok', 'warn'].includes(r.state))) h += '<div class="warn">先驗收主圖,其他圖才能驗收</div>';
      if (PG.sel && PG.sel.startsWith(id + ':')) {
        const k = PG.sel.slice(id.length + 1), r = C.slots[k] || {};
        h += `<div class="upBox"><b>${SI[r.state]} ${esc(k)}</b>:${esc(SZ[r.state])}${r.legacy ? '(舊流程上傳的圖,沒有檢查紀錄)' : ''}<br>${r.original ? `<small>原圖 ${esc(r.original)}・處理 ${esc(r.processed || '')}${r.out ? '・成品 ' + esc(r.out.join('×')) : ''}</small>` : ''}
          ${(r.checks || []).map(c => `<div class="${c.level === 'error' ? 'bad' : 'warn'}">${c.level === 'error' ? '❌' : '⚠️'} ${esc(c.msg)}</div>`).join('')}${(r.superseded || []).length ? `<small>被取代的舊圖:${r.superseded.map(esc).join('、')}</small>` : ''}
          <div class="pgpair">${k !== 'portrait' && (C.slots.portrait || {}).state !== 'missing' ? `<div>${pgImg(id, 'portrait')}<small>主圖(外觀標準)</small></div>` : ''}<div>${r.state === 'missing' ? '' : pgImg(id, k)}<small>紅線 = 腳底 92%、紫線 = 格線</small></div></div></div>`;
      }
      h += '</section>';
    }
    el.innerHTML = h;
  }
  async function pgDo(t) {
    const a = t.dataset.pg, id = t.dataset.id, man = R.D.man;
    if (!EA.gh.token()) return pgMsg('⚠️ 要先貼 Token');
    t.disabled = true; pgMsg('⏳ 處理中…');
    try {
      if (a === 'clean') {
        const acc = {}; for (const [i, C] of Object.entries(PG.prog.characters)) acc[i] = Object.entries(C.slots).filter(([, r]) => r.state === 'accepted').map(([k]) => k);
        const L = await EA.gh.listing(), del = L.raw.filter(x => x.slot && (acc[x.id] || []).includes(x.slot)), mb = Math.round(del.reduce((s, x) => s + x.size, 0) / 104857.6) / 10;
        if (!del.length) pgMsg('沒有可以清理的原圖(已驗收的圖在 raw/ 裡沒有檔案)');
        else if (confirm(`刪掉 ${del.length} 個已驗收的原圖(約 ${mb} MB)?刪了就找不回來,除非你自己有留一份。`)) { await EA.gh.commit(del.map(x => ({ path: x.path, bytes: null })), '🧹 清理已驗收原圖'); pgMsg(`✅ 刪了 ${del.length} 個原圖(${mb} MB)。倉庫實際大小要等 GitHub 回收,或之後壓縮歷史才會變小。`); }
        else pgMsg('');
      } else {
        const slots = pgAcceptable(id), C = PG.prog.characters[id], warn = slots.filter(k => C.slots[k].state === 'warn');
        if (!slots.length) pgMsg('這隻現在沒有可以驗收的圖');
        else if (warn.length && !confirm(`${warn.join('、')} 有警告,確定驗收?`)) pgMsg('');
        else { const r = await EA.gh.accept(man, id, slots, a === 'accdel'); pgMsg(`✅ 已送出驗收:${slots.join('、')}${r.freed ? `,刪了原圖 ${Math.round(r.freed / 104857.6) / 10} MB` : ''}。<br>👉 電腦跑 <b>npm run ingest</b> 以後,進度才會變成 🏁。`); }
      }
    } catch (e) { pgMsg('❌ ' + esc(e.message)); }
    finally { t.disabled = false; try { PG.lst = await EA.gh.listing(); } catch (e) { } pgRender(); }
  }

  /* ---------- 事件 ---------- */
  document.addEventListener('click', e => {
    const t = e.target.closest('button,[data-k]'); if (!t) return;
    if (t.dataset.tab) { $$('.tab[data-tab]').forEach(b => b.classList.toggle('on', b === t)); $('#gate').hidden = t.dataset.tab !== 'gate'; $('#edit').hidden = t.dataset.tab !== 'edit'; $('#prog').hidden = t.dataset.tab !== 'prog'; return; }
    if (t.id === 'rescan') {
      if (EA.gh.on) { EA.gh.status('⏳ 同步中…'); reload(true).then(ok => ok && EA.gh.status(`✅ 同步好了:${esc(EA.gh.cfg.branch)} 最新版 ${EA.gh.head}`), e => EA.gh.status('❌ ' + esc(e.message))); }
      else if (!ED.items.some(it => it.dirty) || confirm('編輯器裡還沒存檔的修改會不見,確定重新掃描?')) location.reload();
      return;
    }
    if (t.id === 'upGo') return upGo();
    if (t.dataset.pg) return pgDo(t);
    if (t.dataset.pgsel != null) { PG.sel = PG.sel === t.dataset.pgsel ? null : t.dataset.pgsel; return pgRender(); }
    if (t.id === 'pgRefresh') return pgLoad(true);
    if (t.id === 'copySteps') return copy(STEPS);
    if (t.dataset.k != null && t.closest('#edList')) return edPick(+t.dataset.k);
    if (t.dataset.act) { ED.act = t.dataset.act; ED.t0 = performance.now(); $$('.acts [data-act]').forEach(b => b.classList.toggle('on', b === t)); film(); return actBox(); }
    if (t.dataset.flip != null) { ED.face *= -1; return; }
    if (t.dataset.do) return edDo(t.dataset.do);
  });
  $('#edit').addEventListener('input', e => {
    const t = e.target, it = ED.items[ED.k]; if (!it || !t.closest('#edForm,#actBox')) return;
    if (t.id === 'gjText') { UP.json = t.value; return; }      // 表單重畫時貼好的字還在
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
      if (f === 'hover_height') { if (t.value === '') delete s[f]; else s[f] = Number(t.value); } else s[f] = f === 'stage' ? (t.value === '' ? '' : Number(t.value)) : t.value;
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

  Object.assign(R, { scan, manOut, specText, saveAll, reload, pgLoad, pgRender });
  (async () => {      // 在 GitHub Pages 上、已經貼過 Token:打開就讀 GitHub 上最新的
    let err = '';
    if (EA.gh.auto()) try { await EA.gh.sync(); BASE = EA.gh.P; } catch (e) { err = e.message; }      // GitHub Pages 上:不用 Token 就讀 feat 最新版
    await scan(); if (R.D) { if (!EA.gh.on) await probeSave(); edInit(R.D); await pgLoad(true); }
    EA.gh.status(err ? `❌ ${esc(err)}(先顯示這個網站上的檔案)` : EA.gh.on ? `✅ 已讀 GitHub ${esc(EA.gh.cfg.branch)} 最新版 ${EA.gh.head}` : null);
    window.__ready = true;
  })();
})();
