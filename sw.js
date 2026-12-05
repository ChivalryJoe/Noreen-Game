// 離線快取:先連網取最新檔案,沒網路時用快取。遊戲更新時,把 VERSION 數字加一。
const VERSION = 'eel-v10';
const FILES = ['./', 'index.html', 'style.css', 'zhuyin.js', 'voice.js', 'art.js', 'mapdata.js', 'regdata.js', 'game.js', 'places.js', 'map.js', 'scenes.js', 'minigames.js', 'species.js', 'extras.js', 'life.js', 'quizdata.js', 'games2.js', 'manifest.json',
  'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const c = r.clone(); caches.open(VERSION).then(ch => ch.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
});
