'use strict';
/* ===== 試玩頁的存檔保護:最先載入 =====
   試玩和正式遊戲同一個網址,會共用 localStorage 和 IndexedDB。
   所以試玩頁「只准」讀寫 try_ 開頭的 key,其他一律讀不到、寫不進、刪不掉;IndexedDB、快取、service worker 都關掉。
   存檔功能不能用(單一檔案直接打開、無痕模式)時,改存在記憶體裡,一樣能玩。 */
(function () {
  const ok = k => String(k).startsWith('try_');
  const wrap = name => {
    let real = null; try { real = window[name]; real.getItem('try_x'); } catch (e) { real = null; }
    const mem = {};
    const keys = () => real ? Array.from({ length: real.length }, (_, i) => real.key(i)).filter(ok) : Object.keys(mem);
    const api = {
      getItem: k => !ok(k) ? null : real ? real.getItem(k) : k in mem ? mem[k] : null,
      setItem: (k, v) => { if (!ok(k)) return; v = String(v); mem[k] = v; if (real) try { real.setItem(k, v); } catch (e) { } },
      removeItem: k => { if (!ok(k)) return; delete mem[k]; if (real) real.removeItem(k); },
      clear: () => { },      // 絕對不清整個存檔
      key: i => { const a = keys(); return i < a.length ? a[i] : null; }
    };
    Object.defineProperty(api, 'length', { get: () => keys().length });
    const safe = Object.freeze(api);
    try { Object.defineProperty(window, name, { value: safe, configurable: false, writable: false }); } catch (e) { }
    if (window[name] !== safe) throw new Error('試玩頁不能保護存檔,所以停止載入');      // 擋不住就不要跑,不冒險
  };
  const off = (o, name) => { try { Object.defineProperty(o, name, { value: undefined, configurable: false, writable: false }); } catch (e) { } if (o[name] !== undefined) throw new Error('試玩頁關不掉 ' + name); };
  wrap('localStorage'); wrap('sessionStorage');
  off(window, 'indexedDB'); off(window, 'caches');
  try { if (navigator.serviceWorker) navigator.serviceWorker.register = () => Promise.reject(new Error('試玩頁不裝 service worker')); } catch (e) { }
  // voice.js 會去抓配音清單;試玩的句子都沒有配音檔,不用抓
  const f = window.fetch; window.fetch = (u, ...a) => /audio\/index\.json/.test(String(u)) ? Promise.reject(new Error('試玩頁沒有配音')) : f.call(window, u, ...a);
})();
