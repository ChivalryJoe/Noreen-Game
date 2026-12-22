// 編輯器、試看板的冒煙測試(用電腦裡的 Chrome 無頭模式,不用裝 playwright、不截圖):node tools/gd_page_smoke.js
const fs = require('fs'), os = require('os'), path = require('path'), { execFile } = require('child_process'), dir = __dirname;
const CH = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].find(p => p && fs.existsSync(p));
if (!CH) { console.log('找不到 Chrome,沒有測'); process.exit(1); }
/** 開一頁、跑 fn(bad)、回傳 { bad } */
const page = (file, fn) => new Promise(done => {
  const t = path.join(dir, '_smoke_' + file), ud = fs.mkdtempSync(path.join(os.tmpdir(), 'gdp-'));
  let h = fs.readFileSync(path.join(dir, file), 'utf8').replace(/<head>/, '<head><script>window.__E=[];addEventListener("error",e=>__E.push(e.message+"@"+String(e.filename).split("/").pop()+":"+e.lineno));addEventListener("unhandledrejection",e=>__E.push("rej "+e.reason));{const f=console.error;console.error=(...a)=>{__E.push("console "+a.join(" "));f(...a);};}window.alert=()=>{};window.confirm=()=>true;window.prompt=()=>"x1";</script>');
  h = h.replace(/<\/body>(?![\s\S]*<\/body>)/, () => `<script>setTimeout(async()=>{const bad=[];try{await (${fn})(bad);}catch(e){bad.push('測試中斷 '+(e.stack||e));}const p=document.createElement('pre');p.id='__res';p.textContent=JSON.stringify(__E.concat(bad));document.body.innerHTML='';document.body.appendChild(p);},300)</script></body>`);
  fs.writeFileSync(t, h);
  execFile(CH, ['--headless=new', '--disable-gpu', '--no-first-run', '--window-size=1440,900', '--virtual-time-budget=60000', '--dump-dom', '--user-data-dir=' + ud, 'file:///' + t.replace(/\\/g, '/')], { maxBuffer: 1 << 28, timeout: 100000 }, (e, out) => {
    fs.unlinkSync(t); const m = /<pre id="__res">([\s\S]*?)<\/pre>/.exec(out || ''); done(m ? JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')) : ['沒有結果 ' + (e || '')]);
  });
});
const editor = async bad => {
  const $ = q => document.querySelector(q), chk = (c, m) => { if (!c) bad.push(m); }, odd = (h, n) => { if (/undefined|\[object Object\]|NaN/.test(h)) bad.push(n + ' 有怪字 ' + /.{0,40}(undefined|\[object Object\]|NaN).{0,20}/.exec(h.replace(/\s+/g, ' '))[0]); };
  for (const t of 'ABCDEF') { switchTab(t); await new Promise(r => setTimeout(r, 30)); chk($('#mainArea').children.length, t + ' 空的'); odd($('#mainArea').innerHTML, t); }
  switchTab('A'); for (const k of Object.keys(DATA.TOWERS)) { selectTower(k); odd($('#drawerBody').innerHTML, k); const s = [...document.querySelectorAll('#drawerBody select')].find(x => /1x1/.test(x.innerHTML)); chk(s && s.value === DATA.TOWERS[k].footprint.join('x'), k + ' 抽屜沒有所需欄位數'); chk(/佔 \d 格/.test($('#mainArea').textContent), k + ' 卡片沒有佔幾格'); for (const id of Object.keys(DATA.SPEC[k] || {})) { editSpecNode(id); odd($('#drawerBody').innerHTML, k + id); } }
  selectTower('water'); UI.setFoot('TOWERS.water', '2x2'); chk(DATA.TOWERS.water.footprint.join() === '2,2' && GD.cells(GD.TOWERS.water) === 4, '改佔地沒有生效'); chk(/"footprint": \[\s*2,\s*2\s*\]/.test(buildJsModuleString()), '匯出沒有佔地');
  switchTab('D'); for (const m of ['tt', 'th', 'hcombo', 'hide', 'lvcombo', 'merge', 'field']) { STATE.matrixMode = m; render(); odd($('#mainArea').innerHTML, 'D ' + m); } for (const k in DATA.MERGE) { UI.editMerge(k); odd($('#drawerBody').innerHTML, '合體 ' + k); chk(/footprint/.test($('#drawerBody').innerHTML), k + ' 沒有所需欄位數'); }
  switchTab('E'); for (const p of Object.keys(DATA.PESTD)) { editPest(p); odd($('#drawerBody').innerHTML, p); }
};
const board = async bad => {
  const odd = n => { const h = document.body.innerHTML.replace(/<script[\s\S]*?<\/script>/g, ''); if (/undefined|\[object Object\]|NaN/.test(h)) bad.push(n + ' 有怪字 ' + /.{0,40}(undefined|\[object Object\]|NaN).{0,20}/.exec(h.replace(/\s+/g, ' '))[0]); };
  odd('首頁'); if (!/所需欄位數/.test(document.body.textContent) || !/每格戰力/.test(document.body.textContent)) bad.push('總覽沒有所需欄位數');
  const go = [...new Set([...document.querySelectorAll('[data-go]')].map(b => b.dataset.go))]; if (go.length < 6) bad.push('分頁太少 ' + go);
  for (const g of go) { const b = document.querySelector(`[data-go="${g}"]`); if (b) b.click(); await new Promise(r => setTimeout(r, 60)); odd(g); if (['tree', 'mrg'].includes(g) && !/佔 \d 格/.test(document.body.textContent)) bad.push(g + ' 沒有佔幾格'); }
};
Promise.all([page('guard_editor.html', editor), page('guard_dashboard.html', board)]).then(r => { let n = 0; ['編輯器', '試看板'].forEach((k, i) => { n += r[i].length; console.log((r[i].length ? '✗ ' : '✓ ') + k + (r[i].length ? '\n  ' + r[i].slice(0, 12).join('\n  ') : '')); }); process.exit(n ? 1 : 0); });
