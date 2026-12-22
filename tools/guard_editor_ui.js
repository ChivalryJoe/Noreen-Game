'use strict';
/* ===== 守護家園 編輯器的視覺化元件(guard_editor.html 用) =====
   機制積木(中文分類下拉 + 按鈕)、描述關鍵字建議、待 AI 設計標記、合體配方、戰術領域、關卡組合、即時平衡儀表板。
   改資料一律走 guard_editor.html 的 mutate();路徑(path)是 DATA 裡的位置,例:SPEC.water.2A。 */
const UI = {
  cat: 'st', tcat: 'sc', bal: null,
  opt: (L, v) => L.map(([k, n]) => `<option value="${esc(k)}" ${String(v) === String(k) ? 'selected' : ''}>${esc(n)}</option>`).join(''),
  /** 改資料 → 重畫主畫面和現在開著的抽屜 */
  mut(fn) { mutate(fn); if (typeof STATE.redraw === 'function') STATE.redraw(); },
  q: s => esc(String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'")),
  norm: o => { if (o.fx && (typeof o.fx === 'string' || Array.isArray(o.fx))) o.fx = Object.fromEntries(GD.fxList(o.fx).map(([k]) => [k, (GD.FXB[k] || { def: 1 }).def])); },

  /* ---------- 機制積木 ---------- */
  /** 一個項目的機制區:已加的積木、建議、分類下拉、按鈕、提醒、AI 標記。kind 見 GV.why;dk 描述欄位名 */
  box(path, kind, key, title = '🧩 效果機制(fx)') {
    const o = pathGet(path) || {}, P = UI.q(path);
    return `<div class="section-box fxbox" data-fx="${esc(path)}"><h4>${title}</h4>${UI.warn(o, kind, key)}<div class="fx-list">${GD.fxList(o.fx).map(([k, v]) => UI.row(P, k, v)).join('') || '<span class="muted">還沒有積木</span>'}</div>
      <div id="guess-${esc(path)}">${UI.guessHtml(path, o.d)}</div>${UI.adder(P, kind)}${UI.ai(path)}</div>`;
  },
  warn: (o, kind, key) => { const w = GV.why(kind, o, key); return w ? `<div class="gv-chip gv-warn wrap">⚠️ ${esc(w)}</div>` : ''; },
  row(P, k, v) {
    const B = GD.FXB[k];
    if (!B) return `<div class="fx-row"><span class="gv-chip gv-warn">⚠️ ${esc(k)}(引擎不認得)</span><span></span><button class="danger mini-btn" onclick="UI.del('${P}','${UI.q(k)}')">✕</button></div>`;
    const inp = k === 'imbue' ? `<select onchange="UI.set('${P}','${k}',this.value)">${UI.opt(Object.keys(GD.ELEM).map(e => [e, GD.ELEM[e].em + GD.ELEM[e].n]), v)}</select>` : B.u ? `<span class="fx-num"><input type="number" step="any" min="0" value="${v}" onchange="UI.set('${P}','${k}',+this.value)"><small>${esc(B.u)}</small></span>` : '<small class="muted">開啟</small>';
    return `<div class="fx-row" title="${esc(GD.fxTxt(k, v))}"><span><b>${B.em} ${esc(B.n)}</b><br><small class="muted">${esc(GD.fxTxt(k, v).replace(B.em + ' ', ''))}</small></span>${inp}<button class="danger mini-btn" onclick="UI.del('${P}','${k}')">✕</button></div>`;
  },
  /** 哪些分類對哪種項目真的有用:英雄、招式只會執行「打到害蟲」的積木 */
  usable: (k, kind) => { const B = GD.FXB[k]; if (['skill', 'combo', 'field', 'hero'].includes(kind)) return !!B.hit; if (kind === 'tal') return !!B.hit || !!B.hero; if (kind === 'inter') return !!B.hit; return !B.hero; },
  adder(P, kind) {
    const cats = Object.keys(GD.FXC).filter(c => Object.keys(GD.FXB).some(k => GD.FXB[k].cat === c && UI.usable(k, kind))), c = cats.includes(UI.cat) ? UI.cat : cats[0];
    return `<div class="field"><label>加積木:先選分類</label><select class="fx-cat" onchange="UI.cat=this.value;STATE.redraw&&STATE.redraw()">${UI.opt(cats.map(x => [x, GD.FXC[x]]), c)}</select></div>
      <div class="fx-btns">${Object.keys(GD.FXB).filter(k => GD.FXB[k].cat === c && UI.usable(k, kind)).map(k => `<button type="button" class="mini-btn fx-add" data-k="${k}" title="${esc(GD.fxTxt(k, GD.FXB[k].def))}" onclick="UI.add('${P}','${k}')">${GD.FXB[k].em} ${esc(GD.FXB[k].n)}</button>`).join('')}</div>`;
  },
  add(path, k, v) { UI.mut(() => { const o = pathGet(path); if (path.startsWith('INTERACTIONS.')) return UI.bonusSet(o, B => { B.fx[k] = v === undefined ? GD.FXB[k].def : v; }); UI.norm(o); o.fx = Object.assign({}, o.fx, { [k]: v === undefined ? GD.FXB[k].def : v }); }); },
  set(path, k, v) { if (typeof v === 'number' && !isFinite(v)) return toast('請輸入數字'); UI.add(path, k, v); },
  del(path, k) { UI.mut(() => { const o = pathGet(path); if (path.startsWith('INTERACTIONS.')) return UI.bonusSet(o, B => { delete B.fx[k]; }); UI.norm(o); delete o.fx[k]; if (!Object.keys(o.fx).length) delete o.fx; }); },

  /* ---------- 描述關鍵字 → 建議積木 ---------- */
  kindOf: p => p.startsWith('TECH.') ? 'tech' : p.startsWith('INTERACTIONS.') ? 'inter' : /^HEROES\.[^.]+\.(mag|ult)$/.test(p) ? 'skill' : /^(TAL|AWAKE)\./.test(p) ? 'tal' : p.startsWith('FIELD.') ? 'field' : p.startsWith('HERO_COMBO.') ? 'combo' : p.startsWith('HEROES.') ? 'hero' : 'spec',
  guess(path, d) {
    const o = pathGet(path) || {}, kind = UI.kindOf(path);
    const fx = kind === 'inter' ? GD.parseBonus(o.bonus).fx : kind === 'tech' ? Object.fromEntries(Object.keys(o.fx || {}).filter(k => k.startsWith('fx.')).map(k => [k.split('.')[2], 1])) : o.fx;
    return GD.fxGuess(d == null ? o.d : d, fx).filter(g => UI.usable(g.k, kind) && !(GD.FXB[g.k].rule && !GD.FXB[g.k].hero));
  },
  guessHtml(path, d) {
    const G = UI.guess(path, d), P = UI.q(path); if (!G.length) return '';
    return `<div class="fx-guess"><b>💡 描述提到這些效果,要加上嗎?</b>${G.map(g => `<div class="fx-row"><span>${esc(GD.fxTxt(g.k, g.v))}</span><span></span><button type="button" class="success mini-btn fx-one" data-k="${g.k}" onclick="UI.apply('${P}',${UI.q(JSON.stringify([g]))})">套用</button></div>`).join('')}${G.length > 1 ? `<button type="button" class="primary mini-btn fx-all" onclick="UI.apply('${P}',${UI.q(JSON.stringify(G))})">✨ 一鍵全部套用</button>` : ''}</div>`;
  },
  /** 邊打字邊建議(還沒離開輸入框也會跳) */
  live(path, d) { const e = document.getElementById('guess-' + path); if (e) e.innerHTML = UI.guessHtml(path, d); },
  /** 套用建議:寫進 fx,順便補元素標籤;打到一半的描述也一起存 */
  apply(path, G) {
    const ta = document.querySelector(`textarea[data-d="${CSS.escape(path)}"]`), TAG = { wet: 'water', surge: 'water', zPuddle: 'water', chill: 'ice', ice: 'ice', zFrost: 'ice', zIce: 'ice', ignite: 'fire', burnP: 'fire', zFire: 'fire', numb: 'elec', shockM: 'elec', zSpark: 'elec', toxic: 'poison', acidP: 'poison', zSwamp: 'poison', root: 'plant', zVine: 'plant', shove: 'wind', quake: 'earth', zMud: 'earth', gather: 'mag', spook: 'dark', dazed: 'psy', healT: 'holy', healH: 'holy', zHalo: 'holy' };
    UI.mut(() => {
      const o = pathGet(path), kind = UI.kindOf(path); if (ta) o.d = ta.value;
      if (kind === 'inter') return UI.bonusSet(o, B => G.forEach(g => { B.fx[g.k] = g.v; }));
      if (kind === 'tech') { o.fx = o.fx || {}; G.forEach(g => { o.fx['fx.' + (path.split('.')[1] in GD.SCHOOLS ? path.split('.')[1] : 'all') + '.' + g.k] = g.v; }); return; }
      UI.norm(o); o.fx = Object.assign({}, o.fx, Object.fromEntries(G.map(g => [g.k, g.v])));
      if (kind === 'spec') { const t = [...new Set(G.map(g => g.k === 'imbue' ? g.v : TAG[g.k]).filter(Boolean))]; if (t.length) { const base = o.tags || (path.startsWith('SPEC.') ? (DATA.TOWERS[path.split('.')[1]] || {}).tags : null) || []; o.tags = [...new Set(base.concat(t))]; } }
    });
    toast('✨ 已套用 ' + G.length + ' 塊積木');
  },
  /** 描述輸入框(改了會即時跳建議) */
  desc: (path, label = '說明 (d)') => `<div class="field"><label>${label}</label><textarea rows="2" data-d="${esc(path)}" oninput="UI.live('${UI.q(path)}',this.value)" onchange="setF('${UI.q(path)}.d',this.value,'s')">${esc((pathGet(path) || {}).d || '')}</textarea></div>`,

  /* ---------- 待 AI 設計 ---------- */
  ai(path) {
    const o = pathGet(path) || {}, P = UI.q(path);
    return `<div class="ai-box ${o.needsAiDesign ? 'on' : ''}"><button type="button" class="mini-btn ai-btn" onclick="UI.aiTog('${P}')">${o.needsAiDesign ? '🤖 已標記待 AI 設計(點一下取消)' : '🤖 標記待 AI 實作新機制'}</button>${o.needsAiDesign ? `<textarea rows="2" placeholder="備註:想要什麼效果?什麼時候觸發?(可以不寫)" onchange="setF('${P}.aiNote',this.value,'s')">${esc(o.aiNote || '')}</textarea>` : ''}</div>`;
  },
  aiTog(path) { UI.mut(() => { const o = pathGet(path); if (o.needsAiDesign) { delete o.needsAiDesign; delete o.aiNote; } else o.needsAiDesign = true; }); },

  /* ---------- 科技樹的效果 ---------- */
  techBox(path) {
    const o = pathGet(path), P = UI.q(path), who = [['all', '全部的塔']].concat(Object.keys(GD.SCHOOLS).map(s => [s, GD.SCHOOLS[s].em + GD.SCHOOLS[s].n])), tw = Object.keys(DATA.TOWERS).map(k => [k, DATA.TOWERS[k].em + DATA.TOWERS[k].n]);
    const rules = [...GV.T0].filter(k => !/^(dmg|rng|rate|dur|tg|chain|pierce|aoe)\./.test(k)).sort((a, b) => a.localeCompare(b)), c = UI.tcat, cats = [['sc', '📈 流派加成(傷害、範圍、攻速、時間)'], ['tw', '🎯 單一座塔加強'], ['fx', '🧩 加機制積木'], ['rule', '📜 改變規則、解鎖']];
    const s1 = (id, L) => `<select id="${id}">${UI.opt(L)}</select>`, B = c === 'sc' ? s1('tk1', [['dmg', '傷害'], ['rng', '範圍'], ['rate', '攻速'], ['dur', '效果時間']]) + s1('tk2', who) : c === 'tw' ? s1('tk1', [['tg', '多打幾隻'], ['chain', '多跳幾隻'], ['pierce', '多貫穿幾隻'], ['aoe', '爆開範圍']]) + s1('tk2', tw) : c === 'fx' ? s1('tk2', who.concat(tw)) + s1('tk3', Object.keys(GD.FXB).filter(k => !GD.FXB[k].hero && !GD.FXB[k].rule).map(k => [k, GD.FXB[k].em + ' ' + GD.FXB[k].n])) : s1('tk1', rules.map(k => { const T = GD.techOf(k); return [k, (T ? T.N.n + ':' + T.N.d.slice(0, 16) : k)]; }));
    return `<div class="section-box fxbox" data-fx="${esc(path)}"><h4>🧩 效果</h4>${UI.warn(o, 'tech')}<div class="fx-list">${Object.entries(o.fx || {}).map(([k, v]) => `<div class="fx-row"><span><b>${esc(GV.techFx(k, v))}</b><br><small class="muted">${esc(k)}</small></span>${typeof v === 'number' ? `<span class="fx-num"><input type="number" step="any" value="${v}" onchange="UI.techSet('${P}','${UI.q(k)}',+this.value)"></span>` : `<small>${esc(v)}</small>`}<button class="danger mini-btn" onclick="UI.techSet('${P}','${UI.q(k)}')">✕</button></div>`).join('') || '<span class="muted">還沒有效果</span>'}</div>
      <div id="guess-${esc(path)}">${UI.guessHtml(path, o.d)}</div>
      <div class="field"><label>加效果:先選分類</label><select class="fx-cat" onchange="UI.tcat=this.value;STATE.redraw&&STATE.redraw()">${UI.opt(cats, c)}</select></div><div class="tk-add">${B}<button type="button" class="primary mini-btn" onclick="UI.techAdd('${P}')">＋ 加上</button></div>${UI.ai(path)}</div>`;
  },
  techSet(path, k, v) { UI.mut(() => { const o = pathGet(path); o.fx = o.fx || {}; if (v === undefined) delete o.fx[k]; else if (isFinite(v)) o.fx[k] = v; }); },
  techAdd(path) { const g = i => (document.getElementById(i) || {}).value, c = UI.tcat, k = c === 'fx' ? 'fx.' + g('tk2') + '.' + g('tk3') : c === 'rule' ? g('tk1') : g('tk1') + '.' + g('tk2'), T = GD.techOf(k); UI.techSet(path, k, c === 'sc' ? .1 : c === 'fx' ? GD.FXB[g('tk3')].def : c === 'rule' ? (T ? T.N.fx[k] : 1) : g('tk1') === 'aoe' ? 40 : 1); },

  /* ---------- 塔 × 塔、塔 × 英雄 ---------- */
  bonusStr(B) { const p = []; if (B.dmg !== 1) p.push('dmg*' + Math.round(B.dmg * 100) / 100); if (B.el) p.push('el:' + B.el); if (B.slow) p.push('slow:' + B.slow); if (B.dur) p.push('dur:' + B.dur); if (B.rng) p.push('rng+' + B.rng); Object.entries(B.fx).forEach(([k, v]) => p.push('fx:' + k + '=' + v)); return p.concat(B.bad).join('; '); },
  bonusSet(o, fn) { const B = GD.parseBonus(o.bonus); fn(B); o.bonus = UI.bonusStr(B); },
  bonusF(path, f, v) { UI.mut(() => UI.bonusSet(pathGet(path), B => { B[f] = f === 'el' ? v : v === '' ? (f === 'dmg' ? 1 : 0) : +v; })); },
  /** 一格互動的抽屜內容 */
  inter(key) {
    const path = 'INTERACTIONS.' + key, o = DATA.INTERACTIONS[key], P = UI.q(path), [ty, rest] = [key.slice(0, 2), key.slice(3)], ks = rest.split('+'), nm = ty === 'tt' ? ks.map(k => (DATA.TOWERS[k] || { n: k }).n) : [(DATA.TOWERS[ks[0]] || { n: ks[0] }).n, (DATA.HEROES[ks[1]] || { n: ks[1] }).n];
    if (!o) return `<p class="muted">${esc(nm.join(' × '))}:還沒有互動。</p><button class="primary" id="mxNew" onclick="UI.interNew('${UI.q(key)}')">＋ 建立互動</button>`;
    const B = GD.parseBonus(o.bonus), row = (f, n, u, st) => `<div class="field"><label>${n}</label><span class="fx-num"><input type="number" step="${st}" value="${f === 'dmg' ? B.dmg : B[f] || ''}" placeholder="0" onchange="UI.bonusF('${P}','${f}',this.value)"><small>${u}</small></span></div>`;
    return `${UI.meter([['傷害倍率 ×' + B.dmg, B.dmg > 1.351 || (B.dmg < 1 && B.dmg < .749) ? 'hot' : B.dmg > 1 && B.dmg < 1.2 ? 'mid' : 'ok', '建議 1.2 ~ 1.35;互相抵消 0.75 ~ 0.85']])}
      <div class="field-row"><div class="field"><label>名稱</label><input value="${esc(o.n)}" onchange="setF('${P}.n',this.value,'s')"></div><div class="field"><label>圖示</label><input value="${esc(o.em || '')}" onchange="setF('${P}.em',this.value,'s')"></div></div>
      ${ty === 'tt' ? `<div class="field"><label>誰吃到加成</label><select onchange="setF('${P}.to',this.value,'s')">${UI.opt([['', '兩邊都有']].concat(ks.map((k, i) => [k, nm[i]])), o.to || '')}</select></div>` : ''}
      ${UI.desc(path)}
      <div class="section-box"><h4>🎚️ 數值</h4><div class="field-row">${row('dmg', '⚔️ 傷害倍率', '倍', .05)}${row('slow', '🐌 走慢', '%', 5)}</div><div class="field-row">${row('dur', '⏱️ 時間', '秒', .5)}${row('rng', '🎯 波及範圍', '像素', 5)}</div>
      <div class="field"><label>✨ 帶上元素(攻擊變混傷)</label><select onchange="UI.bonusF('${P}','el',this.value)">${UI.opt([['', '沒有']].concat(elList().filter(e => GD.EL2E[e]).map(e => [e, GD.ELEM[GD.EL2E[e]].em + GD.ELEM[GD.EL2E[e]].n + '(' + e + ')'])), B.el)}</select></div></div>
      <div class="section-box fxbox" data-fx="${esc(path)}"><h4>🧩 效果機制</h4>${UI.warn(o, 'inter')}<div class="fx-list">${Object.entries(B.fx).map(([k, v]) => UI.row(P, k, v)).join('') || '<span class="muted">還沒有積木</span>'}</div><div id="guess-${esc(path)}">${UI.guessHtml(path, o.d)}</div>${UI.adder(P, 'inter')}<small class="muted">存成:<code>${esc(o.bonus || '(空)')}</code></small>${UI.ai(path)}</div>
      <div class="field"><label>知識卡 (k)</label><textarea rows="2" onchange="setF('${P}.k',this.value,'s')">${esc(o.k || '')}</textarea></div>
      <button class="danger" onclick="UI.kill('${P}')">🗑️ 移除這個互動</button>`;
  },
  interNew(key) { UI.mut(() => { DATA.INTERACTIONS[key] = { n: '新互動', em: '✨', d: '', bonus: 'dmg*1.2' }; }); },
  kill(path, ask = '確定刪除?') { if (!confirm(ask)) return; const i = path.lastIndexOf('.'), p = path.slice(0, i), k = path.slice(i + 1); STATE.redraw = null; mutate(() => { delete pathGet(p)[k]; }); closeDrawer(); },

  /* ---------- 合體配方、戰術領域、關卡組合 ---------- */
  merges() { const q = STATE.search; return `<div style="display:flex;gap:8px;align-items:center"><b>🤝 兩座塔合體(${Object.keys(DATA.MERGE).length} 種)</b><button onclick="UI.mergeNew()">＋ 新增配方</button><span class="muted">兩座塔都到第 6 級、各走對路線、靠在一起,就能合成一座。</span></div><div class="card-grid">${Object.keys(DATA.MERGE).filter(k => !q || UI.txt(DATA.MERGE[k].D, k).includes(q)).map(k => `<div class="pick ${STATE.mergeId === k ? 'selected' : ''}" onclick="UI.editMerge('${UI.q(k)}')">${GV.merge(k, UI.bal)}</div>`).join('')}</div>`; },
  /** 所需欄位數(佔地):base 是塔或合體塔的資料路徑 */
  foot(base) { const D = base.split('.').reduce((o, k) => o[k], DATA), v = GD.fpOf(D).join('x'); return `<div class="field"><label>所需欄位數 (footprint)</label><select onchange="UI.setFoot('${base}',this.value)">${UI.opt([['1x1', '1×1 = 1 格(輕型、陷阱)'], ['1x2', '1×2 = 2 格(直的)'], ['2x1', '2×1 = 2 格(橫的)'], ['2x2', '2×2 = 4 格(大型核心)']], v)}</select><small class="muted">1 格的塔力氣 ×${GD.FP_K[1]}、4 格的 ×${GD.FP_K[4]};性價比也把佔地算成成本</small></div>`; },
  setFoot(base, v) { UI.mut(() => { base.split('.').reduce((o, k) => o[k], DATA).footprint = v.split('x').map(Number); }); },
  mergeNew() { const id = prompt('新合體塔的英文代號:'); if (!id || !/^[a-zA-Z0-9_]+$/.test(id)) return; if (DATA.MERGE[id] || DATA.TOWERS[id]) return alert('代號已存在'); mutate(() => { DATA.MERGE[id] = { from: [['water', ['2A']], ['cold', ['2A']]], fee: 150, tech: 'merge', D: { n: '新合體塔', em: '🤝', sc: 'phys', cost: [100, 110, 120], merged: 1, d: '', el: 'water', rng: 125, rate: 1.2, dmg: [12, 18, 25], pType: 'impact', mType: 'thermal', tags: ['water'], footprint: [1, 2] } }; }); UI.editMerge(id); },
  editMerge(id) {
    STATE.mergeId = id; render(); STATE.redraw = () => UI.editMerge(id); const M = DATA.MERGE[id], base = 'MERGE.' + id, x = UI.bal && UI.bal.merges.find(m => m.key === id);
    openDrawer(`合體塔:${M.D.n}`, `${x ? UI.meter([['性價比 ' + GV.f2(x.idx), GD.light(x.idx), '兩座塔加合體費共 🏅' + x.cum]]) : ''}
      ${M.from.map(([k, ids], i) => `<div class="section-box"><h4>材料 ${i + 1}</h4><select onchange="UI.mergeFrom('${UI.q(id)}',${i},this.value)">${UI.opt(Object.keys(DATA.TOWERS).filter(q => DATA.SPEC[q]).map(q => [q, DATA.TOWERS[q].em + DATA.TOWERS[q].n]), k)}</select><div class="gv-chips">${Object.keys(DATA.SPEC[k] || {}).filter(q => GD.specTierLv(k, q) === 6).map(q => `<label class="req-item"><input type="checkbox" ${(ids || []).includes(q) ? 'checked' : ''} onchange="UI.mergeNode('${UI.q(id)}',${i},'${q}',this.checked)">${GV.id(q)} ${esc(DATA.SPEC[k][q].n)}</label>`).join('')}</div></div>`).join('')}
      <div class="field-row"><div class="field"><label>合體費 🏅</label><input type="number" value="${M.fee}" onchange="setF('${base}.fee',this.value,'n')"></div>${UI.techSel(base)}</div>
      <div class="field-row"><div class="field"><label>名稱</label><input value="${esc(M.D.n)}" onchange="setF('${base}.D.n',this.value,'s')"></div><div class="field"><label>圖示</label><input value="${esc(M.D.em)}" onchange="setF('${base}.D.em',this.value,'s')"></div></div>
      ${UI.foot(base + '.D')}${UI.desc(base + '.D')}<div class="field-row-3">${fNum(base + '.D.rng', '範圍')}${fNum(base + '.D.rate', '間隔秒數')}${fNum(base + '.D.aoe', '爆開範圍', 0)}</div><div class="field-row-3">${fNum(base + '.D.tg', '一次打幾隻', 1)}${fNum(base + '.D.chain', '連跳', 0)}${fNum(base + '.D.pierce', '沿路貫穿', 0)}</div>
      ${combatBox(base + '.D', 'tower')}${UI.tagBox(base + '.D')}${UI.box(base + '.D', 'merge', id)}<button class="danger" onclick="UI.kill('${base}')">🗑️ 刪除配方</button>`);
  },
  mergeFrom(id, i, k) { UI.mut(() => { DATA.MERGE[id].from[i] = [k, Object.keys(DATA.SPEC[k] || {}).filter(q => GD.specTierLv(k, q) === 6).slice(0, 1)]; }); },
  mergeNode(id, i, n, on) { UI.mut(() => { const F = DATA.MERGE[id].from[i]; F[1] = on ? [...new Set((F[1] || []).concat(n))] : (F[1] || []).filter(x => x !== n); }); },
  fields() { return `<b>🪤 永續陷阱(戰術領域):不佔塔位、咬不壞、用完自己充能</b><div class="card-grid">${Object.entries(DATA.FIELD).map(([k, F]) => `<div class="hero-card ${STATE.fieldId === k ? 'selected' : ''}" onclick="UI.editField('${UI.q(k)}')"><strong>${esc(F.em + ' ' + F.n)}</strong><div class="nc-desc">${esc(F.d)}</div><div class="gv-chips">${GV.flags(F, 'field')}${GV.chip('🏅' + F.cost)}${GV.chip('持續 ' + F.dur + ' 秒')}${GV.chip('充能 ' + F.cd + ' 秒')}${GV.chip(F.air ? '會飛的也有效' : '只對地上')}${F.zone ? GV.chip('地面:' + esc(GV.zn(F.zone))) : ''}${GV.fx(F.fx)}${GV.tech(F.tech)}</div></div>`).join('')}</div>`; },
  editField(k) {
    STATE.fieldId = k; render(); STATE.redraw = () => UI.editField(k); const b = 'FIELD.' + k, F = DATA.FIELD[k];
    openDrawer(`陷阱:${F.n}`, `<div class="field-row"><div class="field"><label>名稱</label><input value="${esc(F.n)}" onchange="setF('${b}.n',this.value,'s')"></div><div class="field"><label>圖示</label><input value="${esc(F.em)}" onchange="setF('${b}.em',this.value,'s')"></div></div>${UI.desc(b)}<div class="field-row">${fNum(b + '.cost', '造價 🏅')}${fNum(b + '.r', '半徑')}</div><div class="field-row">${fNum(b + '.dur', '持續幾秒')}${fNum(b + '.cd', '充能幾秒')}</div>
      <div class="field-row"><div class="field"><label>地面種類</label><select onchange="setF('${b}.zone',this.value,'s')">${UI.opt([['', '沒有']].concat(Object.keys(GD.ZONE).map(z => [z, GV.zn(z) + '(' + z + ')'])), F.zone || '')}</select></div>${UI.techSel(b)}</div><label class="req-item"><input type="checkbox" ${F.air ? 'checked' : ''} onchange="setF('${b}.air',this.checked?'1':'','n')">會飛的也有效</label>${UI.box(b, 'field', k)}`);
  },
  lvcombos() { const L = DATA.LVCOMBO, all = Object.keys(L); return `<b>📜 關卡奇效組合:這幾種塔都蓋了,整關有獎勵(每關兩組)</b><table class="data-table"><thead><tr><th>關卡</th><th>組合(點塔可以拿掉,用選單加上)</th></tr></thead><tbody>${all.map(k => `<tr><td><b>${esc(UI.lvName(k))}</b></td><td>${(L[k] || []).map((c, i) => `<div class="gv-chips" style="margin:3px 0">${c.map(t => `<button class="mini-btn" onclick="UI.lvc('${k}',${i},'${UI.q(t)}')">${esc((DATA.TOWERS[t] || { em: '', n: t }).em + (DATA.TOWERS[t] || { n: t }).n)} ✕</button>`).join('')}<select style="width:110px;padding:2px 6px" onchange="UI.lvc('${k}',${i},this.value,1)">${UI.opt([['', '＋ 加塔']].concat(Object.keys(DATA.TOWERS).filter(t => !c.includes(t) && !DATA.TOWERS[t].pol).map(t => [t, DATA.TOWERS[t].em + DATA.TOWERS[t].n])))}</select></div>`).join('')}</td></tr>`).join('')}</tbody></table>${DATA.LV.some(l => l.combo && l.combo.length) ? `<b>關卡本來就有的組合</b><table class="data-table"><tbody>${DATA.LV.map((l, i) => l.combo && l.combo.length ? `<tr><td>第 ${i + 1} 關(第 ${l.ch} 章)</td><td>${l.combo.map(c => `<span class="tag">${c.t.map(t => esc((DATA.TOWERS[t] || { n: t }).n)).join('+')}</span>`).join(' ')}</td></tr>` : '').join('')}</tbody></table>` : ''}`; },
  lvName: k => ({ n: '一般', h: '困難' }[k[0]] || '') + '第 ' + k.slice(1) + ' 關',
  lvc(k, i, t, add) { if (!t) return; mutate(() => { const c = DATA.LVCOMBO[k][i]; if (add) c.push(t); else if (c.length > 2) c.splice(c.indexOf(t), 1); else toast('一組至少要兩種塔'); }); },

  /* ---------- 小零件 ---------- */
  meter: rows => `<div class="balance-box">${rows.map(([t, l, hint]) => `<div><span class="gv-chip gv-${l}">${GV.LT[l][0]} ${esc(t)}</span> <small class="muted">${esc(hint || '')}</small></div>`).join('')}</div>`,
  techSel(base) { const K = [...new Set(Object.values(DATA.TECH).flatMap(B => B.t.flat().flatMap(N => Object.keys(N.fx || {}))))].filter(k => /^(evo|fuse|merge|fieldAdv)(\.|$)/.test(k) || pathGet(base + '.tech') === k); return `<div class="field"><label>要先點亮的科技</label><select onchange="setF('${UI.q(base)}.tech',this.value,'s')">${UI.opt([['', '不用']].concat(K.map(k => [k, (GD.techOf(k) || { n: k }).n])), pathGet(base + '.tech') || '')}</select></div>`; },
  tagBox: base => { const cur = pathGet(base + '.tags') || []; return `<div class="field"><label>🌈 元素標籤(算相剋用)</label><div class="gv-chips tagbox">${Object.keys(GD.ELEM).map(e => `<button type="button" class="gv-chip ${cur.includes(e) ? 'on' : ''}" onclick="togEl('${UI.q(base)}.tags','${e}',${!cur.includes(e)})"><i style="background:${GD.ELEM[e].c}"></i>${GD.ELEM[e].em}${GD.ELEM[e].n}</button>`).join('')}</div></div>`; },
  /** 搜尋用的字:名稱、描述、知識、代號、元素、積木 */
  txt: (o, key = '') => [key, o.n, o.d, o.k, o.q, o.by, o.food, o.trigger, o.note, o.aiNote, ...(o.tags || []).map(t => (GD.ELEM[t] || {}).n), ...GD.fxList(o.fx).map(([k]) => k + ' ' + ((GD.FXB[k] || {}).n || '')), o.needsAiDesign ? '待 AI 設計' : ''].filter(Boolean).join(' ').toLowerCase(),
  /** 塔列表的篩選:流派、元素、狀態 */
  filt: { sc: '', el: '', st: '' },
  towerOk(k) {
    const T = DATA.TOWERS[k], S = Object.entries(DATA.SPEC[k] || {}), F = UI.filt, b = UI.bal && UI.bal.towers.find(t => t.k === k);
    if (STATE.search && !UI.txt(T, k).includes(STATE.search) && !S.some(([id, N]) => UI.txt(N, id).includes(STATE.search))) return false;
    if (F.sc && T.sc !== F.sc) return false; if (F.el && !(T.tags || []).includes(F.el) && !S.some(([, N]) => (N.tags || []).includes(F.el))) return false;
    if (F.st === 'ai' && !T.needsAiDesign && !S.some(([, N]) => N.needsAiDesign)) return false; if (F.st === 'un' && !GV.why('tower', T) && !S.some(([id, N]) => GV.why('spec', N, id))) return false;
    if (F.st === 'bad' && !(b && b.nodes.some(n => ['hot', 'cold'].includes(GD.light(n.far))))) return false; if (F.st === 'new' && !T.isNew) return false; return true;
  },
  filters: () => `<div class="filt"><select onchange="UI.filt.sc=this.value;render()">${UI.opt([['', '全部流派']].concat(Object.keys(GD.SCHOOLS).map(s => [s, GD.SCHOOLS[s].em + GD.SCHOOLS[s].n])), UI.filt.sc)}</select><select onchange="UI.filt.el=this.value;render()">${UI.opt([['', '全部元素']].concat(Object.keys(GD.ELEM).map(e => [e, GD.ELEM[e].em + GD.ELEM[e].n])), UI.filt.el)}</select><select onchange="UI.filt.st=this.value;render()">${UI.opt([['', '全部狀態'], ['new', '🆕 新塔'], ['ai', '🤖 待 AI 設計'], ['un', '⚠️ 沒綁機制'], ['bad', '🔴 性價比超標']], UI.filt.st)}</select></div>`,

  /* ---------- 📊 即時平衡儀表板 ---------- */
  calc() { try { UI.bal = GD.balance(); UI.err = ''; } catch (e) { UI.bal = null; UI.err = e.message; } return UI.bal; },
  lightBar() { const e = document.getElementById('lightBar'); if (!e) return; const n = GV.pending(DATA).length, u = GV.unbound(DATA).length; e.innerHTML = (UI.bal ? GV.lightRow(UI.bal) : `<span class="gv-chip gv-warn">⚠️ 平衡算不出來:${esc(UI.err)}</span>`) + `<span class="gv-chip ${n ? 'gv-ai' : ''}">🤖 待 AI 設計 ${n}</span><span class="gv-chip ${u ? 'gv-warn' : ''}">⚠️ 沒綁機制 ${u}</span>`; },
  board(area) {
    const b = UI.bal; if (!b) { area.innerHTML = `<div class="scroll-wrap">⚠️ 平衡算不出來:${esc(UI.err)}</div>`; return; } const P = GV.pending(DATA), N = GV.unbound(DATA), jump = (L, f) => L.length ? `<table class="gv-list">${L.map(x => `<tr style="cursor:pointer" onclick="UI.go('${UI.q(x.id)}')"><td>${esc(x.tab.length > 1 ? x.tab : GV.TAB[x.tab])}</td><td><b>${esc(x.n)}</b></td><td>${f(x)}</td></tr>`).join('')}</table>` : '<span class="muted">沒有</span>';
    area.innerHTML = `<div class="scroll-wrap" id="balBoard"><h3>① 四流派戰力與塔數</h3>${GV.schools(b)}<h3>② 塔和進化的性價比</h3>${GV.alarms(b, 'UI.goNode')}<h3>③ 元素和攻防的克制總和</h3>${GV.counters(b)}<h3>④ 英雄強度與互動</h3>${GV.heroes(b)}<div class="gv-grid"><div class="gv-card"><h4>🤖 待 AI 設計(${P.length})</h4>${jump(P, x => esc(x.d) + (x.note ? '<br><small>備註:' + esc(x.note) + '</small>' : ''))}</div><div class="gv-card"><h4>⚠️ 沒綁機制(${N.length})</h4>${jump(N, x => esc(x.w))}</div></div></div>`;
  },
  goNode(k, id) { UI.go('SPEC.' + k + '.' + id); },
  /** 跳到某個項目的編輯畫面 */
  go(id) {
    const p = id.split('.'), A = p[0];
    if (A === 'TOWERS' || A === 'SPEC') { switchTab('A'); STATE.towerKey = p[1]; STATE.simPath = []; render(); if (p[2]) editSpecNode(p[2]); else editBaseTower(); }
    else if (A === 'TECH') { switchTab('B'); STATE.techBranch = p[1]; editTechNode(p[1], +p[3], +p[4]); } else if (['HEROES', 'TAL', 'AWAKE'].includes(A)) { switchTab('C'); editHero(p[1]); } else if (A === 'TRAIT_META') { switchTab('C'); editTrait(p[1]); }
    else if (A === 'PESTD') { switchTab('E'); editPest(p[1]); } else { switchTab('D'); const k = p.slice(1).join('.'); if (A === 'INTERACTIONS') { STATE.matrixMode = k.slice(0, 2); const [a, b] = k.slice(3).split('+'); (k[1] === 't' ? editMatrixTT : editMatrixTH)(a, b); } else if (A === 'MERGE') { STATE.matrixMode = 'merge'; UI.editMerge(p[1]); } else if (A === 'FIELD') { STATE.matrixMode = 'field'; UI.editField(p[1]); } else if (A === 'HERO_COMBO') { STATE.matrixMode = 'hcombo'; render(); editHeroCombo(k); } else { STATE.matrixMode = 'hide'; render(); editHide(p[1]); } }
  }
};
/* 打完字直接按按鈕:先不要讓輸入框失焦(失焦會重畫、按鈕就不見了),等點擊發生時再存 */
document.addEventListener('mousedown', e => { const a = document.activeElement; if (a && a.matches && a.matches('input,textarea') && !a.matches('[type=checkbox],[type=range]') && a !== e.target && e.target.closest && e.target.closest('button,[onclick]') && !e.target.closest('input,textarea,select,label')) e.preventDefault(); });
document.addEventListener('click', e => { const a = document.activeElement; if (a && a.matches && a.matches('input,textarea') && a !== e.target && e.target.closest('button,[onclick]')) a.blur(); }, true);
