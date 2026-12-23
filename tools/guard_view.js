'use strict';
/* ===== 守護家園 唯讀的畫面零件(編輯器 guard_editor.html 和試看板 guard_dashboard.html 共用;遊戲不載入) =====
   只讀 GD.*(和 guard_bal.js 的計算),回傳 HTML 字串,不改任何資料。 */
const GV = {
  esc: s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
  SC: { phys: '#2f7fd0', eco: '#3f8f24', magic: '#7b4fcf', ctl: '#c2711a' },
  LT: { hot: ['🔴', '太強'], cold: ['🔵', '太弱'], mid: ['🟡', '略偏'], ok: ['🟢', '剛好'] },
  f2: x => (Math.round(x * 100) / 100).toFixed(2), pct: x => Math.round(x * 100) + '%',
  css: `
.gv-chip{display:inline-flex;align-items:center;gap:3px;padding:1px 8px;border-radius:99px;font-size:11.5px;font-weight:600;border:1px solid #d6dde6;background:#f8fafc;color:#1e293b;white-space:nowrap}
.gv-chip i{width:8px;height:8px;border-radius:50%;display:inline-block}
.gv-chips{display:flex;flex-wrap:wrap;gap:4px}
.gv-chip.wrap{white-space:normal}
.gv-ai{background:#f3e8ff;border-color:#c084fc;color:#6b21a8}.gv-warn{background:#fff7ed;border-color:#fb923c;color:#9a3412}
.gv-hot{background:#fee2e2;border-color:#f87171;color:#991b1b}.gv-cold{background:#dbeafe;border-color:#60a5fa;color:#1e40af}.gv-mid{background:#fef9c3;border-color:#eab308;color:#713f12}.gv-ok{background:#dcfce7;border-color:#4ade80;color:#166534}
.gv-tb{border-collapse:separate;border-spacing:2px;font-size:12.5px}.gv-tb th{font-weight:600;color:#475569;padding:3px 6px;text-align:center;white-space:nowrap}.gv-tb td{padding:4px 7px;text-align:center;border-radius:5px;background:#f1f3f5;color:#334155;min-width:44px}
.gv-tb td.up{background:#f7c3bb;color:#7f1d1d;font-weight:700}.gv-tb td.dn{background:#bcd6f5;color:#1e3a8a;font-weight:700}.gv-tb td.sum{background:#fff;border:1px solid #d6dde6}
.gv-scroll{overflow-x:auto;max-width:100%;-webkit-overflow-scrolling:touch}
.gv-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px}
.gv-card{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:12px 14px;min-width:0}.gv-card h4{margin:0 0 8px;font-size:14px}
.gv-bar{display:grid;grid-template-columns:64px 1fr 56px;gap:8px;align-items:center;font-size:12.5px;margin:4px 0}.gv-bar .t{height:12px;background:#eef1f5;border-radius:0 4px 4px 0;position:relative;overflow:hidden}.gv-bar .t b{position:absolute;left:0;top:0;bottom:0;border-radius:0 4px 4px 0}.gv-bar span:last-child{text-align:right;font-variant-numeric:tabular-nums}
.gv-list{width:100%;border-collapse:collapse;font-size:12.5px}.gv-list th{text-align:left;color:#64748b;font-weight:600;padding:5px 8px;border-bottom:2px solid #e2e8f0;white-space:nowrap}.gv-list td{padding:5px 8px;border-bottom:1px solid #eef1f5;vertical-align:top}
.gv-note{font-size:12px;color:#64748b;line-height:1.6}
.gv-tree{position:relative}.gv-tree svg.ln{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}.gv-tier{display:grid;gap:10px;margin-bottom:34px;position:relative}
.gv-node{background:#fff;border:1.5px solid #cbd5e1;border-radius:10px;padding:8px 9px;font-size:12px;line-height:1.5;min-width:0;overflow-wrap:anywhere}.gv-node.fus{border:2px dashed #dc2626}.gv-node b{font-size:13px}`,
  style() { if (document.getElementById('gvcss')) return; const s = document.createElement('style'); s.id = 'gvcss'; s.textContent = GV.css; document.head.appendChild(s); },

  /* ---------- 小標籤 ---------- */
  chip: (t, c, cls = '', tip = '') => `<span class="gv-chip ${cls}"${tip ? ` title="${GV.esc(tip)}"` : ''}>${c ? `<i style="background:${c}"></i>` : ''}${t}</span>`,
  /** 佔地:小方格圖 + 「佔 2 格(1×2)」 */
  foot: D => { const [w, h] = GD.fpOf(D); return GV.chip(`<span style="display:inline-grid;grid-template-columns:repeat(${w},8px);gap:1px;vertical-align:middle;margin-right:4px">${'<i style="width:8px;height:8px;border-radius:1px;background:#8a5a1a;margin:0"></i>'.repeat(w * h)}</span>佔 ${w * h} 格(${w}×${h})`, '', '', '所需欄位數:蓋這座塔要佔幾格虛線格子'); },
  tags: D => (D.tags || (GD.EL2E[D.el] ? [GD.EL2E[D.el]] : [])).filter(t => GD.ELEM[t]).map(t => GV.chip(GD.ELEM[t].em + GD.ELEM[t].n, GD.ELEM[t].c)).join(''),
  /** 物理、魔法、真實各幾成 */
  sh: D => D.sh || (GD.custom(D) ? GD.shares({ pAtk: GV.num(D.pAtk), mAtk: GV.num(D.mAtk), tAtk: GV.num(D.tAtk) }) : GD.shares({}, D.sc === 'magic')),
  /** 地面區域的名稱(舊的幾種不在 GD.ZONE 表裡) */
  zn: z => (GD.ZONE[z] || {}).n || { frost: '霜地', hot: '熱石', glue: '黏液', poison: '毒霧', fog: '霧', grav: '重力區', hole: '黑洞', bhole: '大黑洞', crush: '重力壓', flock: '麻雀群' }[z] || z,
  num: a => Array.isArray(a) ? +a[0] || 0 : +a || 0,
  kind: sh => sh[2] >= .5 ? '真傷' : sh.filter(x => x >= .1).length > 1 ? '混傷' : sh[1] > .5 ? '純魔法' : '純物理',
  dmg: D => { const s = GV.sh(D), n = ['物', '魔', '真'], c = ['#8a6a3a', '#7a55c0', '#475569']; return GV.chip(s.map((x, i) => x >= .05 ? n[i] + Math.round(x * 100) : '').filter(Boolean).join(' / '), c[s.indexOf(Math.max(...s))], '', '物理 / 魔法 / 真實 各佔幾 %') + (s[0] >= .05 && D.pType ? GV.chip('🗡️' + (GD.CNAME[D.pType] || D.pType)) : '') + (s[1] >= .05 && D.mType ? GV.chip('🔮' + (GD.CNAME[D.mType] || D.mType)) : ''); },
  pill: i => { const l = GD.light(i); return GV.chip(GV.LT[l][0] + ' ' + GV.f2(i), '', 'gv-' + l, '性價比 ' + GV.f2(i) + ':' + GV.LT[l][1] + '(1 = 剛好)'); },
  fx: fx => GD.fxList(fx).map(([k, v]) => GV.chip(GV.esc(GD.fxTxt(k, v)), '', 'wrap' + (GD.FXB[k] ? '' : ' gv-warn'), k)).join(''),
  /** 節點、塔的其他數值機制(不是積木的那些)→ 中文 */
  stat: N => [['dm', v => '傷害 ×' + v], ['rt', v => '間隔 ×' + v], ['rg', v => '範圍 ×' + v], ['dur', v => '效果時間 ×' + v], ['aoe', v => '爆開 ' + v + ' 像素'], ['tg', v => '一次打 ' + v + ' 隻'], ['chain', v => '連跳 ' + v + ' 隻'], ['pierce', v => '沿路貫穿 ' + v + ' 隻'], ['fan', v => '扇形掃 ' + v + ' 隻'], ['push', v => '推回 ' + v + ' 像素'], ['zone', v => '地上留「' + GV.zn(v[0]) + '」' + v[2] + ' 秒'], ['el2', v => '再加「' + ((GD.ELEM[GD.EL2E[v]] || {}).n || v) + '」'], ['pulse', () => '範圍全打'], ['place', v => '路上放' + (v[0] === 'cage' ? '籠子' : '網子')], ['tp', v => '傳回去 ' + v[0] + ' 隻'], ['aura', v => '光環'], ['buff', () => '幫旁邊的塔'], ['power', () => '🔌 要電'], ['minRng', v => '最近打 ' + v]].filter(([k]) => N[k] !== undefined && N[k] !== false && N[k] !== 0).map(([k, f]) => GV.chip(GV.esc(f(N[k])))).join('') + Object.entries(N.vs || {}).map(([k, v]) => GV.chip('對' + ({ fly: '會飛的', frozen: '凍住的', shell: '硬殼', plant: '植物', wet: '濕的', big: '大隻', slow: '走慢的', night: '夜行', heavy: '變重的', water: '水裡的' }[k] || k) + ' ×' + v)).join(''),
  tech: key => { if (!key) return ''; const T = GD.techOf(key); return GV.chip('🔬 要點亮 ' + GV.esc(T ? T.n : key), '', 'wrap'); },
  flags: (o, kind = 'spec', key) => { const w = GV.why(kind, o, key); return (o.needsAiDesign ? GV.chip('🤖 待 AI 設計', '', 'gv-ai', o.aiNote || '') : '') + (w ? GV.chip('⚠️ ' + GV.esc(w), '', 'gv-warn wrap') : ''); },

  /* ---------- 描述有沒有綁到真的機制、待 AI 設計清單 ---------- */
  NO: '描述尚未綁定實際機制',
  /** kind:spec tower merge field tal skill tech combo inter pest hide;回傳 '' = 沒問題 */
  why(kind, N, key) {
    const has = GD.fxList(N.fx).length, d = (N.d || '').trim(), badFx = kind !== 'tech' && GD.fxBad(N.fx); if (badFx && badFx.length) return '引擎不認得:' + badFx.join('、');
    if (kind === 'tech') { const ks = Object.keys(N.fx || {}), b = ks.filter(k => !GV.techOk(k)); return b.length ? '引擎不認得:' + b.join('、') : ks.length || !d ? '' : GV.NO; }
    if (kind === 'tal') return has || Object.keys(N).some(k => !['n', 'd', 'k', 'fx', 'needsAiDesign', 'aiNote'].includes(k)) || !d ? '' : GV.NO;
    if (kind === 'skill') return has || GV.H0.has(key) || !d ? '' : GV.NO;
    if (kind === 'combo') return has || GV.C0.has(key) || !d ? '' : GV.NO;
    if (kind === 'field') return has || N.zone || !d ? '' : GV.NO;
    if (kind === 'inter') { const B = GD.parseBonus(N.bonus); return B.bad.length ? '引擎不認得:' + B.bad.join('、') : B.dmg !== 1 || B.slow || B.rng || B.el || Object.keys(B.fx).length || !d ? '' : GV.NO; }
    if (kind === 'pest') { const b = (N.traits || []).filter(t => !GV.R0.has(t)); return b.length ? '引擎不認得特性:' + b.join('、') : ''; }
    if (kind === 'hide') return N.by || N.food ? '' : '還沒選朋友或食材';
    return !N.pol && GD.unbound(N) ? GV.NO : '';
  },
  /** 載入時就有程式的東西(之後新加的要用積木才會動) */
  T0: new Set(Object.values(GD.TECH).flatMap(B => B.t.flat().flatMap(N => Object.keys(N.fx || {})))), H0: new Set(Object.keys(GD.HEROES)), C0: new Set(Object.keys(GD.HERO_COMBO || {}).filter(k => GD.HERO_COMBO[k].fn)),
  R0: new Set(Object.keys(GD.TRAIT).concat(...(typeof PESTS !== 'undefined' ? PESTS.map(p => (p.td && p.td.traits) || []) : []))),
  /** 科技的效果鍵引擎認不認得 */
  techOk: k => { const [a, s, b] = k.split('.'), sc = s === 'all' || !!GD.SCHOOLS[s]; return GV.T0.has(k) || (['dmg', 'rng', 'rate', 'dur'].includes(a) && sc) || (['tg', 'chain', 'pierce', 'aoe'].includes(a) && !!GD.TOWERS[s]) || (a === 'fx' && (sc || !!GD.TOWERS[s]) && !!GD.FXB[b]); },
  TAB: { A: 'A 塔與特化', B: 'B 科技樹', C: 'C 英雄與特性', D: 'D 互動與奇效', E: 'E 害蟲與戰鬥' },
  /** 走過每一個可以編輯的項目:cb({ id, tab, kind, key, o 物件, n 名稱, d 描述 });D 沒給 = 現在的 GD */
  walk(cb, D = GD) {
    const go = (tab, kind, id, key, o, n) => { if (o) cb({ id, tab, kind, key, o, n: n || o.n || id, d: o.d || '' }); }, E = o => Object.entries(o || {}), pd = D.PESTD || (typeof PESTS !== 'undefined' ? Object.fromEntries(PESTS.filter(p => p.td).map(p => [p.id, p.td])) : {}), pn = id => (typeof PESTS !== 'undefined' && (PESTS.find(p => p.id === id) || {}).n) || id;
    E(D.TOWERS).forEach(([k, o]) => go('A', 'tower', 'TOWERS.' + k, k, o)); E(D.SPEC).forEach(([k, S]) => E(S).forEach(([id, o]) => go('A', 'spec', 'SPEC.' + k + '.' + id, id, o, ((D.TOWERS[k] || {}).n || k) + ' ' + GV.id(id) + ' ' + o.n)));
    E(D.TECH).forEach(([b, B]) => (B.t || []).forEach((row, i) => row.forEach((o, k) => go('B', 'tech', `TECH.${b}.t.${i}.${k}`, b, o))));
    E(D.HEROES).forEach(([k, H]) => { go('C', 'hero', 'HEROES.' + k, k, H); ['mag', 'ult'].forEach(s => go('C', 'skill', `HEROES.${k}.${s}`, k, H[s], H.n + ' ' + (H[s] || {}).n)); });
    E(D.TAL).forEach(([h, L]) => L.forEach((r, i) => r.forEach((o, j) => go('C', 'tal', `TAL.${h}.${i}.${j}`, h, o)))); E(D.AWAKE).forEach(([h, L]) => L.forEach((o, i) => go('C', 'tal', `AWAKE.${h}.${i}`, h, o)));
    E(D.TRAIT_META || D.TRAIT).forEach(([k, o]) => go('C', 'trait', (D.TRAIT_META ? 'TRAIT_META.' : 'TRAIT.') + k, k, o, k));
    E(D.INTERACTIONS).forEach(([k, o]) => go('D', 'inter', 'INTERACTIONS.' + k, k, o)); E(D.MERGE).forEach(([k, o]) => go('D', 'merge', `MERGE.${k}.D`, k, o.D)); E(D.FIELD).forEach(([k, o]) => go('D', 'field', 'FIELD.' + k, k, o)); E(D.HERO_COMBO).forEach(([k, o]) => go('D', 'combo', 'HERO_COMBO.' + k, k, o)); E(D.HIDE).forEach(([k, o]) => go('D', 'hide', 'HIDE.' + k, k, o, ((D.TOWERS[k] || {}).n || k) + '的隱藏解鎖'));
    E(pd).forEach(([k, o]) => go('E', 'pest', 'PESTD.' + k, k, o, pn(k)));
  },
  /** 標記「待 AI 設計」的全部項目 → _pendingAiSpecs */
  pending: D => { const L = []; GV.walk(x => { if (x.o.needsAiDesign) L.push({ id: x.id, tab: GV.TAB[x.tab], n: x.n, d: x.d || x.o.q || x.o.tip || x.o.note || '', note: x.o.aiNote || '' }); }, D); return L; },
  /** 描述還沒綁機制的全部項目 */
  unbound: D => { const L = []; GV.walk(x => { if (!['trait', 'hero'].includes(x.kind)) { const w = GV.why(x.kind, x.o, x.key); if (w) L.push({ id: x.id, tab: x.tab, n: x.n, w }); } }, D); return L; },
  id: id => id[0] === 'X' ? '融合' + id.slice(1) : /^\d[A-Z]$/.test(id) ? id[0] + '-' + id[1] : id,
  /** 前置條件的字:OR / AND / 場上要有 */
  req: (k, id) => { const N = GD.SPEC[k][id], R = GD.specReqs(k, id), nm = (a, b) => (a === k ? '' : (GD.TOWERS[a] || { n: a }).n + ' ') + GV.id(b) + '「' + ((GD.SPEC[a] || {})[b] || { n: '?' }).n + '」'; return (R.length ? (R.length > 1 ? (N.reqMode === 'all' ? 'AND 全部:' : 'OR 任一:') : '接在:') + R.map(r => nm(k, r)).join(N.reqMode === 'all' ? ' 和 ' : ' 或 ') : '') + (N.field && N.field.length ? (R.length ? ';' : '') + 'AND 場上同時要有:' + N.field.map(([a, b]) => nm(a, b)).join(' 和 ') : ''); },

  /* ---------- 克制表 ---------- */
  table: (name, rows, cols, nm) => { const T = GD[name], S = GD.sumBal(T, rows, cols), c = v => v > 1.001 ? 'up' : v < .999 ? 'dn' : ''; return `<div class="gv-scroll"><table class="gv-tb"><thead><tr><th>攻 \\ 防</th>${cols.map(x => `<th>${nm(x)}</th>`).join('')}<th>平均</th></tr></thead><tbody>${rows.map((r, i) => `<tr><th>${nm(r)}</th>${cols.map(x => { const v = T[r] && T[r][x] != null ? T[r][x] : 1; return `<td class="${c(v)}" title="${GV.esc(nm(r).replace(/<[^>]*>/g, '') + ' 打 ' + nm(x).replace(/<[^>]*>/g, '') + ':×' + v)}">${v === 1 ? '1' : '×' + v}</td>`; }).join('')}<td class="sum">${GV.f2(S.rows[i][1])}</td></tr>`).join('')}<tr><th>平均</th>${S.cols.map(x => `<td class="sum">${GV.f2(x[1])}</td>`).join('')}<td></td></tr></tbody></table></div>`; },
  tables: () => { const cn = x => GV.esc(GD.CNAME[x] || x), en = x => GD.ELEM[x].em + GD.ELEM[x].n, E = Object.keys(GD.ELEM); return `<div class="gv-grid"><div class="gv-card"><h4>🗡️ 物理攻擊 × 物理防禦 P_COUNTER</h4>${GV.table('P_COUNTER', GD.PTYPES, GD.PARMORS, cn)}</div><div class="gv-card"><h4>🔮 魔法攻擊 × 魔法防禦 M_COUNTER</h4>${GV.table('M_COUNTER', GD.MTYPES, GD.MARMORS, cn)}</div></div><div class="gv-card" style="margin-top:12px"><h4>🌈 元素相剋(${E.length} 種,每種剋 3 種、被 3 種剋)</h4>${GV.table('ELEM_X', E, E, en)}<p class="gv-note">紅 = 剋(傷害變多)、藍 = 被剋(傷害變少)、灰 = 沒差。${E.map(e => en(e) + ':' + GV.esc(GD.ELEM[e].w)).join('；')}</p></div>`; },
  sumBad: S => S.rows.concat(S.cols).filter(x => Math.abs(x[1] - 1) > .06).length,

  /* ---------- 圖 ---------- */
  bar: (label, v, max, txt, c) => `<div class="gv-bar" title="${GV.esc(label)}:${GV.esc(txt)}"><span>${label}</span><span class="t"><b style="width:${Math.max(1, Math.min(100, v / max * 100))}%;background:${c}"></b></span><span>${txt}</span></div>`,
  /** 一個流派一張雷達圖(灰線 = 四派平均);vals、avg 是 0~1 */
  radar: (vals, avg, axes, c) => { const n = axes.length, R = 62, C = 92, pt = (v, i, k = 1) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [(C + Math.cos(a) * R * v * k).toFixed(1), (C + Math.sin(a) * R * v * k).toFixed(1)]; }, poly = V => V.map((v, i) => pt(Math.max(.03, Math.min(1, v)), i).join()).join(' '); return `<svg viewBox="0 0 184 184" width="184" height="184" role="img" style="max-width:100%">${[.5, 1].map(r => `<polygon points="${axes.map((_, i) => pt(r, i).join()).join(' ')}" fill="none" stroke="#e2e8f0"/>`).join('')}${axes.map((_, i) => `<line x1="${C}" y1="${C}" x2="${pt(1, i)[0]}" y2="${pt(1, i)[1]}" stroke="#eef1f5"/>`).join('')}<polygon points="${poly(avg)}" fill="none" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4 3"/><polygon points="${poly(vals)}" fill="${c}" fill-opacity=".16" stroke="${c}" stroke-width="2"/>${axes.map((t, i) => { const [x, y] = pt(1.24, i); return `<text x="${x}" y="${+y + 4}" text-anchor="middle" font-size="10.5" fill="#475569">${t}</text>`; }).join('')}</svg>`; },
  /** 每個進化節點的性價比:一點一個;灰底 = ±15% 以內 */
  strip: (nodes, c, h = 34) => { const X = i => 10 + (Math.max(.6, Math.min(1.4, i)) - .6) / .8 * 300; return `<svg viewBox="0 0 320 ${h + 14}" width="100%" style="max-width:420px;display:block"><rect x="${X(.85)}" y="0" width="${X(1.15) - X(.85)}" height="${h}" fill="#eef2f6" rx="4"/><line x1="${X(1)}" x2="${X(1)}" y1="0" y2="${h}" stroke="#94a3b8"/>${nodes.map((n, i) => `<circle cx="${X(n.idx).toFixed(1)}" cy="${6 + (i * 7) % (h - 10)}" r="4" fill="${c}" fill-opacity=".75" stroke="#fff"><title>${GV.esc(n.t)}:${GV.f2(n.idx)}</title></circle>`).join('')}${[.7, .85, 1, 1.15, 1.3].map(v => `<text x="${X(v)}" y="${h + 11}" font-size="9.5" fill="#64748b" text-anchor="middle">${v}</text>`).join('')}</svg>`; },

  /* ---------- 儀表板四區(編輯器、試看板共用) ---------- */
  lights: b => { const S = b.schools, bad = b.bad.length, d = S.length ? Math.max(...S.map(s => s.n)) - Math.min(...S.map(s => s.n)) : 0, sc = Math.max(...S.map(s => Math.abs(s.idx - 1))), ct = GV.sumBad(b.P) + GV.sumBad(b.M) + GV.sumBad(b.E), H = b.heroes, hv = H.length ? H.reduce((a, h) => a + h.cp, 0) / H.length : 1, hd = Math.max(...H.map(h => Math.abs(h.cp / hv - 1)), 0), hn = H.length ? Math.max(...H.map(h => h.n)) - Math.min(...H.map(h => h.n)) : 0, L = (r, y) => r ? 'hot' : y ? 'mid' : 'ok';
    return [['流派', L(sc > .15 || d > 2, sc > .08 || d > 0), `塔的種類差 ${d}、平均性價比差 ${GV.pct(sc)}`], ['塔和進化', L(bad > 0, false), bad ? b.paths.bad + ' 條路線超出 ±15%' : b.paths.n + ' 條路線都在 ±15% 內'], ['克制表', L(ct > 3, ct > 0), ct ? ct + ' 種攻防偏強或偏弱' : '每一種平均都是 1 左右'], ['英雄', L(hd > .15 || hn > 6, hd > .1 || hn > 2), `戰力差 ${GV.pct(hd)}、互動數差 ${hn}`]]; },
  /** 流派區:長條圖 + 雷達圖。雷達圖的軸、刻度、說明文字都來自 GD.AXES 和 s.ax(GD.schoolAxes),不另外算 */
  schools: b => { const S = b.schools, E = Object.keys(GD.ELEM).length, X = GD.AXES, V = s => X.map(a => s.ax[a.k] / a.max), A = X.map((_, i) => S.reduce((a, s) => a + V(s)[i], 0) / S.length), nm = s => GD.SCHOOLS[s.sc].em + GD.SCHOOLS[s.sc].n.replace('派', ''), grp = (t, f, max, txt) => `<div class="gv-card"><h4>${t}</h4>${S.map(s => GV.bar(nm(s), f(s), max, txt(s), GV.SC[s.sc])).join('')}</div>`;
    return `<div class="gv-grid">${grp('平均性價比(1 = 剛好)', s => s.idx, 1.4, s => GV.f2(s.idx))}${grp('塔的種類(不含發電機、檢疫站)', s => s.n, 9, s => s.n + ' 種')}${grp('元素覆蓋率(連進化一起算)', s => s.els.length, E, s => GV.pct(s.els.length / E))}</div><div class="gv-grid" style="margin-top:12px">${S.map(s => `<div class="gv-card" style="text-align:center"><h4>${GV.esc(GD.SCHOOLS[s.sc].em + ' ' + GD.SCHOOLS[s.sc].n)}</h4>${GV.radar(V(s), A, X.map(a => a.n), GV.SC[s.sc])}<div class="gv-note">${X.map(a => a.n + ' ' + a.f(s.ax[a.k])).join('、')}</div></div>`).join('')}</div><p class="gv-note">虛線 = 四派平均;每一軸的刻度固定(${X.map(a => a.n + '滿分 ' + a.f(a.max)).join('、')})。${X.map(a => a.n + ':' + a.d).join('。')}。</p>`; },
  route: p => p.map(GV.id).join(' → '),
  /** 一座塔每條路線的性價比、累計花費 */
  routes: t => `<div class="gv-scroll"><table class="gv-list"><tr><th>路線</th><th>最後的進化</th><th>共花</th><th>性價比</th></tr>${t.nodes.flatMap(n => n.paths.map(r => `<tr><td>${GV.route(r.p)}</td><td>${GV.esc(GD.SPEC[t.k][n.id].n)}</td><td>🏅${r.cum}</td><td>${GV.pill(r.i)}</td></tr>`)).join('')}</table></div>`,
  nodesOf: b => b.towers.map(t => ({ t, pts: t.nodes.flatMap(n => n.paths.map(r => ({ idx: r.i, t: GD.TOWERS[t.k].n + ' ' + GV.route(r.p) + ' ' + GD.SPEC[t.k][n.id].n }))) })),
  alarms: (b, go) => { const B = b.bad; return `<div class="gv-grid">${b.schools.map(s => { const p = GV.nodesOf(b).filter(x => x.t.sc === s.sc).flatMap(x => x.pts); return `<div class="gv-card"><h4>${GD.SCHOOLS[s.sc].em} ${GD.SCHOOLS[s.sc].n}:${p.length} 條路線</h4>${GV.strip(p, GV.SC[s.sc])}</div>`; }).join('')}</div><div class="gv-card" style="margin-top:12px"><h4>超出 ±15% 的進化(${B.length});${b.paths.n} 條路線在 ${GV.f2(b.paths.min)} ~ ${GV.f2(b.paths.max)}</h4>${B.length ? `<div class="gv-scroll"><table class="gv-list"><tr><th>塔</th><th>進化</th><th>性價比</th><th>建議的傷害倍率 dm</th></tr>${B.map(x => `<tr${go ? ` style="cursor:pointer" onclick="${go}('${x.k}','${x.id}')"` : ''}><td>${GV.esc(GD.TOWERS[x.k].em + GD.TOWERS[x.k].n)}</td><td>${GV.route(x.p)} ${GV.esc(GD.SPEC[x.k][x.id].n)}</td><td>${GV.pill(x.idx)}</td><td>${x.sug[0]} ~ ${x.sug[1]}</td></tr>`).join('')}</table></div>` : '<div class="gv-note">沒有。每一點是一條路線,灰底是 ±15% 的範圍(滑鼠停在點上看名字)。</div>'}<p class="gv-note">性價比 = 戰力 ÷ 花一樣多錢的標準塔該有的戰力;每一條走得到的路線分開算。控制、支援用估計值折算,不是實戰結果。</p></div>`; },
  heroes: b => `<div class="gv-grid">${b.heroes.map(h => { const H = GD.HEROES[h.id]; return `<div class="gv-card"><h4>🦸 ${GV.esc(H.n)} ${GV.chip('戰力 ' + h.cp)}</h4><div class="gv-chips">${GV.tags(H)}${GV.dmg(H)}</div>${GV.bar('戰力', h.cp, 120, String(h.cp), '#475569')}${GV.bar('互動', h.n, GD.TOWER_KEYS.length, h.n + ' 座塔', '#475569')}<div class="gv-note">加成 ${h.good}、互相抵消 ${h.n - h.good}</div></div>`; }).join('')}</div>`,
  counters: b => { const one = (t, S, nm) => { const bad = S.rows.map(x => ['攻 ' + nm(x[0]), x[1]]).concat(S.cols.map(x => ['防 ' + nm(x[0]), x[1]])).filter(x => Math.abs(x[1] - 1) > .06); return `<div class="gv-card"><h4>${t} ${GV.chip(bad.length ? '🟡 ' + bad.length + ' 種偏掉' : '🟢 平衡', '', bad.length ? 'gv-mid' : 'gv-ok')}</h4><div class="gv-note">${bad.length ? bad.map(x => x[0] + ' 平均 ' + GV.f2(x[1])).join('、') : '每一種攻擊、每一種防禦的平均倍率都是 1 左右'}</div></div>`; }, cn = x => GD.CNAME[x] || x, en = x => GD.ELEM[x].n; return `<div class="gv-grid">${one('🗡️ 物理', b.P, cn)}${one('🔮 魔法', b.M, cn)}${one('🌈 元素', b.E, en)}</div>`; },
  lightRow: b => `<div class="gv-chips">${GV.lights(b).map(([n, l, t]) => GV.chip(GV.LT[l][0] + ' ' + n + ':' + t, '', 'wrap gv-' + l)).join('')}</div>`,

  /* ---------- 進化樹(唯讀) ---------- */
  node: (k, id, b) => { const N = GD.SPEC[k][id], n = b && b.nodes.find(x => x.id === id), D = GD.TOWERS[k], r = GV.req(k, id); return `<div class="gv-node ${N.fus ? 'fus' : ''}" data-n="${id}"><b>${N.fus ? '🧬 ' : N.lv === 9 ? '⭐ ' : ''}${GV.id(id)} ${GV.esc(N.n)}</b> <span style="white-space:nowrap">🏅${Math.round(GD.lvCost(D, N.lv) * (N.cm || 1))}</span><div>${GV.esc(N.d)}</div>${r ? `<div class="gv-note">${GV.esc(r)}</div>` : ''}<div class="gv-chips" style="margin-top:4px">${GV.flags(N)}${GV.tech(N.tech)}${GV.fx(N.fx)}${GV.stat(N)}${N.tags || N.sh ? GV.tags(N.tags ? N : D) + (N.sh ? GV.dmg(Object.assign({ pType: D.pType, mType: D.mType }, N)) : '') : ''}${n ? GV.pill(n.far) + (n.paths.length > 1 ? GV.chip(`${n.paths.length} 條路 ${GV.f2(n.min)} ~ ${GV.f2(n.max)}`) : '') : ''}</div></div>`; },
  tree: (k, b) => { const sp = GD.SPEC[k] || {}, row = (ids, t) => ids.length ? `<div class="gv-note" style="margin:4px 0"><b>${t}</b></div><div class="gv-tier" style="grid-template-columns:repeat(${ids.length},minmax(0,1fr))">${ids.map(id => GV.node(k, id, b)).join('')}</div>` : '', of = (lv, f) => Object.keys(sp).filter(id => GD.specTierLv(k, id) === lv && !!sp[id].fus === f); return `<div class="gv-scroll"><div class="gv-tree" data-tree="${k}" style="min-width:900px"><svg class="ln"></svg>${row(of(3, false), '第 3 級:三選一')}${row(of(6, false), '第 6 級:五選一')}${row(of(9, false), '第 9 級:終極奇觀')}${row(of(9, true), '第 9 級:融合黑科技(紅色虛線 = AND)')}</div></div>`; },
  lines(root) { (root || document).querySelectorAll('.gv-tree').forEach(T => { const k = T.dataset.tree, sp = GD.SPEC[k] || {}, B = T.getBoundingClientRect(), at = id => { const e = T.querySelector(`[data-n="${id}"]`); if (!e) return null; const q = e.getBoundingClientRect(); return { x: q.left + q.width / 2 - B.left, a: q.top - B.top, b: q.bottom - B.top }; }; let h = ''; Object.keys(sp).forEach(id => { const F = (sp[id].field || []).filter(f => f[0] === k).map(f => f[1]); (sp[id].fus && F.length ? F : GD.specReqs(k, id)).forEach(q => { const u = at(q), v = at(id); if (u && v) h += `<path d="M${u.x} ${u.b}C${u.x} ${u.b + 18} ${v.x} ${v.a - 18} ${v.x} ${v.a}" fill="none" stroke="${sp[id].fus ? '#dc2626' : sp[id].reqMode === 'all' ? '#dc2626' : '#94a3b8'}" stroke-width="1.8" ${sp[id].fus ? 'stroke-dasharray="6 5" opacity=".6"' : ''}/>`; }); }); T.querySelector('svg.ln').innerHTML = h; }); },
  merge: (key, b) => { const M = GD.MERGE[key], D = M.D, x = b && b.merges.find(m => m.key === key); return `<div class="gv-card"><h4>${GV.esc(D.em + ' ' + D.n)} ${GV.chip(GV.esc((GD.SCHOOLS[D.sc] || { n: D.sc }).n), GV.SC[D.sc])}</h4><div>${M.from.map(([a, i]) => GV.esc(GD.TOWERS[a].em + GD.TOWERS[a].n) + (i && i.length ? '(' + i.map(q => GV.id(q) + ' ' + GV.esc((GD.SPEC[a][q] || { n: '?' }).n)).join(' 或 ') + ')' : '(第 6 級)')).join(' <b>AND</b> ')}</div><div class="gv-note">${GV.esc(D.d)}</div><div class="gv-chips" style="margin-top:4px">${GV.flags(D, 'merge')}${GV.foot(D)}${GV.chip('🏅 合體費 ' + M.fee)}${GV.tech(M.tech)}${GV.tags(D)}${GV.dmg(D)}${GV.fx(D.fx)}${GV.stat(D)}${x ? GV.pill(x.idx) : ''}</div></div>`; },
  /** 科技樹節點的效果鍵 → 中文 */
  techFx(key, v) { const P = { dmg: '傷害', rng: '範圍', rate: '攻速', dur: '效果時間', cost: '蓋塔省錢', evoCost: '第 9 級省錢', wonder: '奇觀效果' }, [a, s] = key.split('.'), who = s && (s === 'all' ? '全部的塔' : (GD.SCHOOLS[s] || GD.TOWERS[s] || { n: s }).n); if (P[a] && who) return who + P[a] + ' ' + (v > 0 ? '+' : '') + Math.round(v * 100) + '%'; if (a === 'evo') return '解鎖' + who + '的 3-E 奇觀'; if (a === 'fuse') return '解鎖' + who + '的融合黑科技'; if (a === 'skill') return who + '點選技能'; if (['tg', 'chain', 'pierce', 'splash', 'aoe'].includes(a) && who) return who + { tg: '多打 ', chain: '多跳 ', pierce: '多貫穿 ', splash: '分裂 ', aoe: '爆開 ' }[a] + v; if (a === 'fx') { const [, , b] = key.split('.'); return who + ':' + GD.fxTxt(b, v); } if (key === 'merge') return '解鎖兩座塔合體'; if (key === 'fieldAdv') return '解鎖高階機關'; const T = GD.techOf(key); return (T ? T.N.n : key) + (typeof v === 'number' && v !== 1 ? ' ' + v : ''); }
};
if (typeof window !== 'undefined') window.GV = GV;
