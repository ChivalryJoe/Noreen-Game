// 離線快取:先連網取最新檔案,沒網路時用快取。遊戲更新時,把 VERSION 數字加一。
const VERSION = 'eel-v93';
const FILES = ['./', 'index.html', 'style.css', 'zhuyin.js', 'zhuyin3.js', 'zhuyin4.js', 'voice.js', 'art.js', 'mapdata.js', 'regdata.js', 'twdata.js', 'species2.js', 'scenes2.js', 'friends2.js', 'places2.js', 'savedb.js', 'growth.js', 'game.js', 'rooms.js', 'zhuyin2.js', 'places.js', 'map.js', 'scenes.js', 'minigames.js', 'species.js', 'extras.js', 'life.js', 'tales.js', 'life2.js', 'sleep.js', 'history.js', 'books.js', 'quizdata.js', 'bee.js', 'beelv.js', 'games2.js', 'games3.js', 'xdata.js', 'adv.js', 'levels.js', 'sokoban.js', 'colorzzle.js', 'bubble.js', 'cook.js', 'cook2.js', 'ranch.js', 'icons.js', 'jpdata.js', 'jpfriends.js', 'japan.js', 'japan2.js', 'dspots.js', 'jp3.js', 'tw3.js', 'tw4.js', 'dfriends.js', 'dsea.js', 'dzoo.js', 'doutfit.js', 'dfood.js', 'dbento.js', 'dlunar.js', 'dfest.js', 'diffeco.js', 'hornet.js', 'hornet_lv.js', 'hornet_ui.js', 'ferry.js', 'animalhome.js', 'turtle.js', 'parking.js', 'parking_lv.js', 'veg.js', 'market.js', 'rhythm.js', 'emini.js', 'town2.js', 'ranch2.js', 'port.js', 'wool.js', 'adv2.js', 'pests.js', 'festival2.js', 'outfits.js', 'festival.js', 'manifest.json',
  'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== 'eel-audio').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (e.request.url.includes('/audio/') && !e.request.url.endsWith('index.json')) {      // 配音檔:有存過就直接用,沒有再下載並存起來
    e.respondWith(caches.open('eel-audio').then(ca => ca.match(e.request).then(m => m || fetch(e.request).then(r => { ca.put(e.request, r.clone()); return r; }))));
    return;
  }
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const c = r.clone(); caches.open(VERSION).then(ch => ch.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
});
