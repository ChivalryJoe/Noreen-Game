'use strict';
/* ===== 給小朋友的輸入小工具 =====
   askText:取代瀏覽器內建的 prompt()(沒有注音、字很小、樣式不搭),改成遊戲裡的彈窗
   輸入框的提示字:placeholder 不能加注音,所以自動換成一行有注音的提示字(打字後消失) */

// 用法:const nm = await askText('幫牠取個名字吧!', '橘橘');   按取消回傳 null
function askText(title, value = '', max = 8) {
  return new Promise(res => {
    let done = false;
    const fin = v => { if (done) return; done = true; res(v); };
    const o = overlay(title, `<div style="text-align:center;padding:18px 0 6px">
      <input class="ti askin" maxlength="${max}" value="${String(value).replace(/"/g, '&quot;')}" style="width:420px;font-size:40px;text-align:center;margin:0 auto;display:block" enterkeyhint="done" autocomplete="off">
      <div style="font-size:22px;margin-top:12px;color:#7a5618">${zh('最多 ' + max + ' 個字')}</div></div>`, () => fin(null), '取消');
    const inp = o.querySelector('.askin');
    const ok = () => { const v = inp.value.trim(); o.classList.add('out'); setTimeout(() => o.remove(), 160); fin(v); };
    const pf = o.querySelector('.pf'), cancel = pf.querySelector('.btn'); if (cancel) cancel.classList.remove('go');   // 「好」是黃色主按鈕,「取消」用一般樣式
    pf.prepend(btn('好', 0, 0, ok, 'go'));
    inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); ok(); } });
    setTimeout(() => { inp.focus(); try { inp.select(); } catch (e) { } }, 250);
  });
}

// 有 placeholder 的文字輸入框 → 包一層,放一行有注音的提示字
function zhPlaceholder(inp) {
  if (inp.dataset.zph || !['text', 'search'].includes(inp.type)) return;
  const t = inp.getAttribute('placeholder'); if (!t || t.length < 2) return;
  inp.dataset.zph = t; inp.removeAttribute('placeholder');
  const w = document.createElement('span'); w.className = 'zphw';
  const cs = inp.style;
  w.style.flex = cs.flex || ''; if (cs.width) { w.style.width = cs.width; cs.width = '100%'; } else if (cs.flex) cs.width = '100%';
  inp.replaceWith(w); w.appendChild(inp);
  const lab = document.createElement('span'); lab.className = 'zph'; lab.innerHTML = zh(t);
  lab.style.fontSize = getComputedStyle(inp).fontSize;
  w.appendChild(lab);
  const sync = () => lab.style.display = inp.value ? 'none' : '';
  inp.addEventListener('input', sync); sync();
}
(function () {
  const run = root => { if (root.querySelectorAll) root.querySelectorAll('input[placeholder]').forEach(zhPlaceholder); };
  const start = () => {
    const st = document.getElementById('stage'); if (!st) return;
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) { if (n.matches && n.matches('input[placeholder]')) zhPlaceholder(n); else run(n); } }))).observe(st, { childList: true, subtree: true });
    run(st);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
