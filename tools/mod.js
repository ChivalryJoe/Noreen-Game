'use strict';
/* 模組導覽:改一個地方之前,先問它「要讀哪些檔、會影響誰、要跑哪些測試」,不用整個專案搜尋。只用 Node 18 以上,不用裝套件。
     node tools/mod.js                  全部模組,一行一個
     node tools/mod.js <模組>           模組卡:檔案、要讀的文件、對外提供什麼、用到誰、被誰改寫、測試、注意事項
     node tools/mod.js <檔名.js>        這支檔案提供和用到的全域名稱
     node tools/mod.js <函式或變數名>    在哪裡定義、誰改寫(照載入順序)、誰在用
     node tools/mod.js test [--run]     依 git 改過的檔案,列出(或直接跑)要跑的測試
     node tools/mod.js check            每支檔都有模組、index.html 和 sw.js 一致、載入順序、沒有新增跨模組的相依
     node tools/mod.js check --accept   新增的相依是故意的:記進 modules.json
     node tools/mod.js graph            模組相依的 JSON(畫流程圖用)
   模組表在 modules.json;每個模組手寫的注意事項在 docs/modules/<模組>.md。單獨打包看 tools/pack.js。
   相依是讀程式算出來的:字串裡的 onclick、用變數組出來的名稱看不到。 */
const fs = require('fs'), path = require('path'), cp = require('child_process'), ROOT = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

/** 語法分析器用 Node 自己內建的 acorn。要有 --expose-internals,沒有就重新啟動自己一次
 *  shortcut: 靠 Node 內部路徑,哪一版拿掉了就改裝 acorn 套件 */
function acorn() { return require('internal/deps/acorn/acorn/dist/acorn'); }
if (require.main === module && !process.execArgv.includes('--expose-internals')) process.exit(cp.spawnSync(process.execPath, ['--expose-internals', __filename, ...process.argv.slice(2)], { stdio: 'inherit' }).status ?? 1);

const FN = /^(FunctionDeclaration|FunctionExpression|ArrowFunctionExpression)$/;
const names = (n, o = []) => { if (n) switch (n.type) { case 'Identifier': o.push(n.name); break; case 'ObjectPattern': n.properties.forEach(p => names(p.value || p.argument, o)); break; case 'ArrayPattern': n.elements.forEach(e => names(e, o)); break; case 'AssignmentPattern': names(n.left, o); break; case 'RestElement': names(n.argument, o); } return o; };
/** 一支檔案的全域名稱。defs:名稱 → 種類;refs:名稱 → { n 次數, top 載入時就會用到 };writes:改寫別人的名稱(! 結尾是載入時就改) */
function scan(src) {
  const ast = acorn().parse(src, { ecmaVersion: 'latest' }), defs = new Map(), refs = new Map(), writes = new Set(); let depth = 0;
  const vars = (n, s, top) => { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) return n.forEach(x => vars(x, s, top)); if (FN.test(n.type) && !top) return; if (n.type === 'VariableDeclaration' && n.kind === 'var') n.declarations.forEach(d => names(d.id).forEach(x => s.add(x))); for (const k in n) if (k !== 'type' && n[k] && typeof n[k] === 'object') vars(n[k], s, false); };
  const decl = (list, f) => list.forEach(x => { if (x.type === 'FunctionDeclaration' || x.type === 'ClassDeclaration') f(x.id.name, x.type === 'ClassDeclaration' ? 'class' : 'function'); else if (x.type === 'VariableDeclaration') x.declarations.forEach(d => names(d.id).forEach(y => f(y, x.kind))); });
  const set = list => { const s = new Set(); decl(list, x => s.add(x)); return s; };
  decl(ast.body, (x, k) => defs.set(x, k)); { const g = new Set(); vars(ast, g, true); g.forEach(x => defs.has(x) || defs.set(x, 'var')); }
  const win = x => { if (!defs.has(x)) defs.set(x, 'window'); };
  const use = (x, sc, w) => { if (sc.some(s => s.has(x))) return; const r = refs.get(x) || { n: 0, top: false }; r.n++; if (!depth) r.top = true; refs.set(x, r); if (w) writes.add(x + (depth ? '' : '!')); };
  const pat = (n, sc, w) => { if (n) switch (n.type) { case 'Identifier': if (w) use(n.name, sc, true); break; case 'ObjectPattern': n.properties.forEach(p => { if (p.computed) go(p.key, sc); pat(p.value || p.argument, sc, w); }); break; case 'ArrayPattern': n.elements.forEach(e => pat(e, sc, w)); break; case 'AssignmentPattern': pat(n.left, sc, w); go(n.right, sc); break; case 'RestElement': pat(n.argument, sc, w); break; default: go(n, sc); } };
  const isWin = n => n && n.type === 'Identifier' && n.name === 'window';
  function go(n, sc) {
    if (!n || typeof n !== 'object') return; if (Array.isArray(n)) return n.forEach(x => go(x, sc));
    switch (n.type) {
      case 'Identifier': return use(n.name, sc);
      case 'MemberExpression': go(n.object, sc); if (n.computed) go(n.property, sc); else if (isWin(n.object)) use(n.property.name, sc); return;
      case 'Property': case 'PropertyDefinition': case 'MethodDefinition': if (n.computed) go(n.key, sc); return go(n.value, sc);
      case 'LabeledStatement': return go(n.body, sc); case 'BreakStatement': case 'ContinueStatement': return;
      case 'CallExpression': if (n.callee.type === 'MemberExpression' && n.callee.object.name === 'Object' && n.callee.property.name === 'assign' && isWin(n.arguments[0])) n.arguments.slice(1).forEach(a => a.type === 'ObjectExpression' && a.properties.forEach(p => p.key && win(p.key.name || p.key.value))); break;
      case 'AssignmentExpression': if (n.left.type === 'MemberExpression' && isWin(n.left.object) && !n.left.computed) { win(n.left.property.name); writes.add(n.left.property.name + (depth ? '' : '!')); } else pat(n.left, sc, true); if (n.operator !== '=' && n.left.type === 'Identifier') use(n.left.name, sc); return go(n.right, sc);
      case 'UpdateExpression': return n.argument.type === 'Identifier' ? use(n.argument.name, sc, true) : go(n.argument, sc);
      case 'VariableDeclaration': return n.declarations.forEach(d => { pat(d.id, sc); go(d.init, sc); });
      case 'FunctionDeclaration': case 'FunctionExpression': case 'ArrowFunctionExpression': { const s = new Set(['arguments']); if (n.id && n.type === 'FunctionExpression') s.add(n.id.name); n.params.forEach(p => names(p).forEach(x => s.add(x))); vars(n.body, s, true); const S = [s, ...sc]; depth++; n.params.forEach(p => pat(p, S)); go(n.body, S); depth--; return; }
      case 'ClassDeclaration': case 'ClassExpression': go(n.superClass, sc); return go(n.body.body, sc);
      case 'BlockStatement': return go(n.body, [set(n.body), ...sc]);
      case 'SwitchStatement': go(n.discriminant, sc); return go(n.cases, [set(n.cases.flatMap(c => c.consequent)), ...sc]);
      case 'ForStatement': case 'ForInStatement': case 'ForOfStatement': { const i = n.init || n.left, S = [i && i.type === 'VariableDeclaration' ? set([i]) : new Set(), ...sc]; if (n.left && n.left.type !== 'VariableDeclaration') pat(n.left, S, true); else go(i, S); go(n.right, S); go(n.test, S); go(n.update, S); return go(n.body, S); }
      case 'CatchClause': return go(n.body, [new Set(names(n.param)), ...sc]);
    }
    for (const k in n) if (k !== 'type' && n[k] && typeof n[k] === 'object') go(n[k], sc);
  }
  go(ast.body, []); return { defs, refs, writes };
}

const MODS = () => JSON.parse(rd('modules.json'));
const loaded = () => [...rd('index.html').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
/** 整個遊戲(index.html 載入的檔)的相依。uses[檔][被用的檔] = [名稱…];over = [{ by, name, from, top }] */
function build() {
  const files = loaded().filter(f => !f.startsWith('vendor/')), R = {}, own = new Map(), uses = {}, over = [];
  const cf = path.join(ROOT, '.scratch', 'mod-cache.json'), sum = s => require('crypto').createHash('sha1').update(s).digest('hex'), me = sum(rd('tools/mod.js')); let C = {}, dirty = false; try { C = JSON.parse(fs.readFileSync(cf, 'utf8')); } catch { } if (C.me !== me) C = { me, f: {} };      // 沒改過的檔不重新分析
  files.forEach(f => { const s = rd(f), h = sum(s); let c = C.f[f]; if (!c || c.h !== h) { const r = scan(s); c = C.f[f] = { h, d: [...r.defs], r: [...r.refs], w: [...r.writes] }; dirty = true; } R[f] = { defs: new Map(c.d), refs: new Map(c.r), writes: new Set(c.w) }; });
  if (dirty) { fs.mkdirSync(path.dirname(cf), { recursive: true }); fs.writeFileSync(cf, JSON.stringify(C)); }
  files.forEach(f => R[f].defs.forEach((k, x) => { if (!own.has(x)) own.set(x, f); }));
  for (const f of files) {
    uses[f] = {}; R[f].refs.forEach((r, x) => { const o = own.get(x); if (o && o !== f) (uses[f][o] = uses[f][o] || []).push(x); });
    R[f].writes.forEach(w => { const top = w.endsWith('!'), x = w.replace('!', ''), o = own.get(x); if (o && o !== f && !(x === 'cleanup' || x === 'S')) over.push({ by: f, name: x, from: o, top }); });
  }
  return { files, R, own, uses, over };
}
const modOf = M => { const o = {}; Object.entries(M).forEach(([k, m]) => m.files.forEach(f => { o[f] = k; })); return o; };
/** 模組 → 模組:{ a: { b: [名稱…] } } */
function between(G, M) { const at = modOf(M), o = {}; for (const f of G.files) for (const [t, x] of Object.entries(G.uses[f])) { const a = at[f], b = at[t]; if (a && b && a !== b) { o[a] = o[a] || {}; o[a][b] = [...new Set([...(o[a][b] || []), ...x])]; } } return o; }
const kb = f => Math.round(fs.statSync(path.join(ROOT, f)).size / 1024), cut = (a, n = 14) => a.slice(0, n).join(' ') + (a.length > n ? ` …共 ${a.length} 個` : '');

function card(k, G, M) {
  const m = M[k], B = between(G, M), here = new Set(m.files), out = [];
  out.push(`# ${k}　${m.zh}`, '', '檔案(只讀需要的):'); m.files.forEach(f => out.push(`- ${f}(${kb(f)} KB)${fs.existsSync(path.join(ROOT, f)) && !f.endsWith('.html') ? ' ' + (rd(f).match(/\/\* ?=* ?([^=\n*]{4,60})/) || [])[1] || '' : ''}`));
  if (m.docs) out.push('', '文件:' + m.docs.join('、'));
  const give = {}; Object.entries(B).forEach(([a, o]) => (o[k] || []).forEach(x => (give[x] = give[x] || []).push(a)));
  const G1 = Object.entries(give).sort((a, b) => b[1].length - a[1].length); if (G1.length) out.push('', '別的模組在用(改了會影響它們):', ...G1.slice(0, 30).map(([x, a]) => `- ${x}(${G.own.get(x)}):${cut(a, 8)}`), ...(G1.length > 30 ? [`- …共 ${G1.length} 個`] : []));
  const need = Object.entries(B[k] || {}).sort((a, b) => b[1].length - a[1].length); if (need.length) out.push('', '用到別的模組:', ...need.map(([b, x]) => `- ${b}:${cut(x)}`));
  const W = G.over.filter(w => here.has(w.by) !== here.has(w.from) && (here.has(w.by) || here.has(w.from))); if (W.length) out.push('', '跨模組改寫(後載入的蓋掉前面的):', ...W.map(w => `- ${w.name}:${w.from} → ${w.by}${w.top ? '' : '(執行中才改)'}`));
  if (m.tests) out.push('', '改完要跑:', ...m.tests.map(t => '- node ' + t)); const n = `docs/modules/${k}.md`; if (fs.existsSync(path.join(ROOT, n))) out.push('', `注意事項(${n}):`, rd(n).trim());
  return out.join('\n');
}
function symbol(x, G) {
  const o = G.own.get(x); if (!o) return null; const line = (f, r) => rd(f).split('\n').findIndex(l => r.test(l)) + 1, e = x.replace(/\$/g, '\\$'), D = new RegExp(`(function\\*?|const|let|var|class)\\s+${e}\\b|[,{]\\s*${e}\\s*[=,}:]|window\\.${e}\\s*=`), W = new RegExp(`(^|[^.\\w$])(window\\.)?${e}\\s*=[^=]`);
  const use = G.files.filter(f => f !== o && G.R[f].refs.has(x)); return [`${x}:${G.R[o].defs.get(x)},定義在 ${o}:${line(o, D) || line(o, W)}`, ...G.over.filter(w => w.name === x).map(w => `  改寫 → ${w.by}:${line(w.by, W)}${w.top ? '' : '(執行中才改)'}`), `用到它的檔(${use.length}):${use.join(' ') || '沒有'}`].join('\n');
}
const git = (...a) => cp.spawnSync('git', a, { cwd: ROOT, encoding: 'utf8' }).stdout.split(/\r?\n/).filter(Boolean);
/** 改過的檔案 → 模組 → 測試。base:和哪個 commit 比 */
function tests(M, base = 'HEAD') {
  const ch = [...new Set([...git('-c', 'core.quotepath=off', 'diff', '--name-only', '--relative', base), ...git('-c', 'core.quotepath=off', 'ls-files', '-o', '--exclude-standard')])], T = new Set(), hit = {};
  for (const [k, m] of Object.entries(M)) { const h = ch.filter(f => m.files.includes(f) || (m.also || []).some(p => f.startsWith(p))); if (h.length) { hit[k] = h; (m.tests || []).forEach(t => T.add(t)); } }
  if (ch.some(f => f === 'sw.js' || f === 'index.html')) T.add('tools/sw_test.js'); if (ch.some(f => /^[^/]+\.(js|html)$/.test(f))) T.add('tools/mod.js check'); return { ch, hit, T: [...T] };
}
function check(G, M, accept) {
  let bad = 0; const no = m => { bad++; console.log('✗ ' + m); }, at = {}; Object.entries(M).forEach(([k, m]) => m.files.forEach(f => { if (at[f]) no(`${f} 同時在 ${at[f]} 和 ${k}`); at[f] = k; if (!fs.existsSync(path.join(ROOT, f))) no(`modules.json 的 ${k} 寫了不存在的 ${f}`); (m.docs || []).concat((m.tests || []).map(t => t.split(' ')[0])).forEach(d => { if (!fs.existsSync(path.join(ROOT, d))) no(`${k} 指到不存在的 ${d}`); }); }));
  const root = fs.readdirSync(ROOT).filter(f => /\.js$/.test(f)); root.filter(f => !at[f]).forEach(f => no(`${f} 還沒放進任何模組(modules.json)`));
  const L = loaded(), F = [...(rd('sw.js').match(/const FILES = \[([\s\S]*?)\];/) || [, ''])[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
  L.filter(f => !F.includes(f)).forEach(f => no(`${f} 在 index.html,不在 sw.js 的 FILES`));
  for (const url of F) if (!fs.existsSync(path.join(ROOT, url.split(/[?#]/, 1)[0]))) no(`sw.js 的 FILES 有不存在的 ${url}`);
  [...new Set(L.filter((f, i) => L.indexOf(f) !== i))].forEach(f => no(`index.html 重複載入 ${f}`));
  G.files.forEach((f, i) => G.R[f].refs.forEach((r, x) => { const o = G.own.get(x); if (r.top && o && G.files.indexOf(o) > i && !new RegExp('typeof ' + x.replace(/\$/g, '\\$')).test(rd(f))) no(`${f} 載入時就用到 ${x},但它在後面的 ${o} 才定義`); }));
  const B = between(G, M), add = []; for (const [a, o] of Object.entries(B)) for (const b of Object.keys(o)) if (!(M[a].uses || []).includes(b)) add.push([a, b, o[b]]);
  if (accept) { for (const k in M) M[k].uses = Object.keys(B[k] || {}).sort(); fs.writeFileSync(path.join(ROOT, 'modules.json'), fmt(M)); console.log('已記住現在的相依'); } else add.forEach(([a, b, x]) => no(`新的跨模組相依 ${a} → ${b}:${cut(x, 6)}。能不要就不要;真的需要就 node tools/mod.js check --accept`));
  console.log(bad ? `有 ${bad} 個問題` : `✓ ${root.length} 支 js、${Object.keys(M).length} 個模組都對得上`); return bad;
}
const fmt = M => '{\n' + Object.entries(M).map(([k, m]) => `  ${JSON.stringify(k)}: {\n` + Object.entries(m).map(([a, v]) => `    ${JSON.stringify(a)}: ${JSON.stringify(v)}`).join(',\n') + '\n  }').join(',\n') + '\n}\n';

module.exports = { scan, build, between, modOf, loaded, MODS };
if (require.main === module) {
  const a = process.argv.slice(2), M = MODS(), q = a[0];
  if (!q) { for (const [k, m] of Object.entries(M)) console.log(`${k.padEnd(9)}${m.zh}(${m.files.length} 檔,${m.files.reduce((t, f) => t + kb(f), 0)} KB)`); console.log('\nnode tools/mod.js <模組|檔名|名稱>、test、check'); }
  else if (q === 'test') {
    const i = a.indexOf('--base'), r = tests(M, i > 0 ? a[i + 1] : 'HEAD'); console.log(`改了 ${r.ch.length} 個檔:` + Object.entries(r.hit).map(([k, h]) => `${k}(${h.length})`).join(' ')); let bad = 0;
    for (const t of r.T) { if (!a.includes('--run')) { console.log('node ' + t); continue; } const s = Date.now(), p = cp.spawnSync(process.execPath, t.split(' '), { cwd: ROOT, encoding: 'utf8', maxBuffer: 1e8 }), out = (p.stdout + p.stderr).split('\n').filter(l => /✗|Error|失敗/.test(l)).slice(0, 8); if (p.status) bad++; console.log(`${p.status ? '✗' : '✓'} ${t}(${Math.round((Date.now() - s) / 1000)} 秒)${p.status ? '\n  ' + out.join('\n  ') : ''}`); }
    process.exitCode = bad ? 1 : 0;
  } else { const G = build(); if (q === 'check') process.exitCode = check(G, M, a.includes('--accept')) ? 1 : 0; else if (q === 'graph') console.log(JSON.stringify(between(G, M)));
    else if (M[q]) console.log(card(q, G, M)); else if (G.R[q]) { const k = modOf(M)[q]; console.log(`${q}(${kb(q)} KB,模組 ${k})\n提供:${[...G.R[q].defs.keys()].filter(x => G.files.some(f => f !== q && G.R[f].refs.has(x))).join(' ') || '沒有別的檔在用'}\n用到:\n${Object.entries(G.uses[q]).map(([o, x]) => `- ${o}:${x.join(' ')}`).join('\n')}`); }
    else { const s = symbol(q, G); if (s) console.log(s); else { const near = [...G.own.keys()].filter(x => x.toLowerCase().includes(q.toLowerCase())).slice(0, 20), mm = Object.entries(M).filter(([k, m]) => (k + m.zh + m.files.join(' ')).includes(q)).map(([k, m]) => `${k}(${m.zh})`); console.log(`沒有「${q}」。` + (mm.length ? '相關模組:' + mm.join('、') : '') + (near.length ? '\n相近的名稱:' + near.join(' ') : '')); process.exitCode = 1; } } }
}
