// 花園鰻大冒險・闖關篇自己的 service worker,什麼都不攔(沒有 fetch 事件):
// 在 GitHub Pages 上,eel_adventure/ 底下的頁面改由它管,主遊戲的 sw.js 就不會把儀表板從 GitHub 讀的圖和資料
// 一直存進主遊戲的離線快取(主遊戲的快取和存檔在同一個網域,塞爆了可能被瀏覽器清掉)。
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
