// 離線快取:先連網取最新檔案,沒網路時用快取。遊戲更新時,把 VERSION 數字加一。
const VERSION = 'eel-v194';
const FILES = ['./', 'index.html', 'style.css', 'zhuyin.js', 'zhuyin3.js', 'zhuyin4.js', 'voice.js', 'art.js', 'mapdata.js', 'regdata.js',
  'twdata.js', 'species2.js', 'scenes2.js', 'friends2.js', 'places2.js', 'savedb.js', 'growth.js', 'game.js', 'rooms.js', 'zhuyin2.js',
  'places.js', 'map.js', 'scenes.js', 'minigames.js', 'species.js', 'extras.js', 'life.js', 'tales.js', 'life2.js', 'bath.js', 'sleep.js',
  'history.js', 'books.js', 'quizdata.js', 'bee.js', 'beelv.js', 'games2.js', 'games3.js', 'xdata.js', 'adv.js', 'levels.js',
  'sokoban.js', 'colorzzle.js', 'bubble.js', 'cook.js', 'cook2.js', 'ranch.js', 'icons.js', 'jpdata.js', 'jpfriends.js', 'japan.js',
  'japan2.js', 'dspots.js', 'jp3.js', 'tw3.js', 'tw4.js', 'dfriends.js', 'dsea.js', 'dzoo.js', 'doutfit.js', 'dfood.js',
  'dbento.js', 'dlunar.js', 'dfest.js', 'diffeco.js', 'vendor/planck.min.js', 'hornet.js', 'hornet_ex.js', 'hornet_lv.js', 'hornet_ui.js', 'hornet_edit.js', 'ferry.js', 'animalhome.js', 'turtle.js',
  'solverw.js', 'parking.js', 'parking_lv.js', 'veg.js', 'market.js', 'rhythm.js', 'guard.js', 'guard_trait.js', 'guard_tech.js', 'guard_fx.js', 'guard_content.js', 'guard_auto.js', 'guard_lv.js', 'guard_ui.js', 'guard_data.js', 'guard_bal.js', 'tools/guard_view.js', 'tools/guard_dashboard.html', 'emini.js', 'town2.js', 'ranch2.js', 'port.js', 'wool.js',
  'adv2.js', 'pests.js', 'festival2.js', 'outfits.js', 'festival.js', 'manifest.json', 'read.js', 'kidui.js', 'artindex.js', 'fonts/huninn.woff2',
  'img/ui/back.svg', 'img/ui/water.svg', 'img/ui/play.svg', 'img/ui/retry.svg', 'img/ui/edit.svg', 'img/ui/done.svg', 'img/ui/skip.svg', 'img/ui/help.svg', 'img/ui/unlock.svg', 'img/ui/trash.svg',
  'img/ui/save.svg', 'img/ui/load.svg', 'img/ui/list.svg', 'img/ui/globe.svg', 'img/ui/taiwan.svg', 'img/ui/japan.svg', 'img/ui/tag.svg', 'img/ui/ball.svg', 'img/ui/book.svg', 'img/ui/bowl.svg',
  'img/ui/chest.svg', 'img/ui/compass.svg', 'img/ui/energy.svg', 'img/ui/friends.svg', 'img/ui/games.svg', 'img/ui/gear.svg', 'img/ui/heart.svg', 'img/ui/hint.svg', 'img/ui/home.svg', 'img/ui/lock.svg',
  'img/ui/magic.svg', 'img/ui/map.svg', 'img/ui/moon.svg', 'img/ui/pan.svg', 'img/ui/rice.svg', 'img/ui/shirt.svg', 'img/ui/sound.svg', 'img/ui/star.svg', 'img/ui/town.svg', 'img/ui/bolt.svg',
  'img/ui/bee.svg', 'img/ui/restore.svg', 'img/ui/farm.svg', 'img/ui/ranch.svg', 'img/ui/factory.svg', 'img/ui/trophy.svg', 'img/ui/sparkle.svg', 'img/ui/popper.svg', 'img/ui/bubble.svg', 'img/ui/pinkheart.svg',
  'img/ui/blossom.svg', 'img/games/all.svg', 'img/games/bridge.svg', 'img/games/bubble.svg', 'img/games/calc.svg', 'img/games/colorzzle.svg', 'img/games/cooking.svg', 'img/games/diff.svg', 'img/games/ferry.svg', 'img/games/foodchain.svg',
  'img/games/lights.svg', 'img/games/lock.svg', 'img/games/maze.svg', 'img/games/memory.svg', 'img/games/photo.svg', 'img/games/quiz.svg', 'img/games/run.svg', 'img/games/simon.svg', 'img/games/slide.svg', 'img/games/sokoban.svg',
  'img/games/stars.svg',
  'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== 'eel-audio' && k !== 'eel-art').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (e.request.url.includes('/audio/') && !e.request.url.endsWith('index.json')) {      // 配音檔:有存過就直接用,沒有再下載並存起來
    e.respondWith(caches.open('eel-audio').then(ca => ca.match(e.request).then(m => m && m.ok ? m : fetch(e.request).then(r => { if (r.status === 200) ca.put(e.request, r.clone()); return r; }))));
    return;
  }
  // 朋友、景點、節慶、鰻、家具、農場、背景的圖(大又多,用到才下載):存在 eel-art,改版時不會被清掉;存過的直接顯示(不用等網路),背景再抓新的,下次看到就是新圖
  const art = /\/img\/(friends|places|fest|eels|home|town|backgrounds)\//.test(e.request.url) ? 'eel-art' : null;
  const net = () => fetch(e.request, { cache: 'no-cache' }).then(r => { const c = r.clone(); if (r.ok) caches.open(art || VERSION).then(ch => ch.put(e.request, c)); return r; });
  if (!art) return e.respondWith(net().catch(() => caches.match(e.request)));
  e.respondWith(caches.match(e.request).then(m => { if (!m) return net(); e.waitUntil(net().catch(() => { })); return m; }));
});
