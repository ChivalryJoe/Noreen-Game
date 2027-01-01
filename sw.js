// 離線快取:先連網取最新檔案,沒網路時用快取。遊戲更新時,把 VERSION 數字加一。
const VERSION = 'eel-v281';
const FILES = ['./', 'index.html', 'style.css', 'zhuyin.js', 'zhuyin3.js', 'zhuyin4.js', 'voice.js', 'art.js', 'mapdata.js', 'regdata.js',
  'twdata.js', 'species2.js', 'scenes2.js', 'friends2.js', 'places2.js', 'savedb.js', 'emolist.js', 'emoart.js', 'growth.js', 'uikit.js', 'game.js', 'rooms.js', 'zhuyin2.js',
  'places.js', 'map.js', 'scenes.js', 'minigames.js', 'species.js', 'extras.js', 'life.js', 'tales.js', 'life2.js', 'bath.js', 'sleep.js',
  'history.js', 'books.js', 'quizdata.js', 'bee.js', 'beelv.js', 'games2.js', 'ecodata.js', 'foodweb.js', 'photo.js', 'xdata.js', 'triptext.js', 'advfit.js', 'adv.js', 'levels.js',
  'sokoban.js', 'colorzzle.js', 'bubble.js', 'cook.js', 'cook2.js', 'ranch.js', 'icons.js', 'jpdata.js', 'jpfriends.js', 'japan.js',
  'japan2.js', 'dspots.js', 'jp3.js', 'tw3.js', 'tw4.js', 'dfriends.js', 'dsea.js', 'dzoo.js', 'doutfit.js', 'dfood.js',
  'dbento.js', 'dlunar.js', 'dfest.js', 'diffeco.js', 'vendor/planck.min.js', 'hornet.js', 'hornet_ex.js', 'hornet_lv.js', 'hornet_ui.js', 'hornet_edit.js', 'ferry.js', 'animalhome.js', 'turtle.js',
  'solverw.js', 'parking.js', 'parking_lv.js', 'veg.js', 'market.js', 'cookgame.js', 'mystery.js', 'rhythm.js', 'guard.js', 'guard_trait.js', 'guard_tech.js', 'guard_fx.js', 'guard_content.js', 'guard_auto.js', 'guard_lv.js', 'guard_art.js', 'guard_ui.js', 'guard_data.js', 'guard_bal.js', 'tools/guard_view.js', 'tools/guard_dashboard.html', 'emini.js', 'town2.js', 'sceneart_map.js', 'sceneart.js', 'scenekit.js', 'farmdata.js', 'farm.js', 'farmplay.js', 'farmcare.js', 'ranch2.js', 'port.js', 'wool.js',
  'adv2.js', 'advmeet.js', 'tripdir.js', 'tripspot.js', 'townmap.js', 'townbay.js', 'pasture.js', 'harbor.js', 'works.js', 'grocer.js', 'pests.js', 'pano.js', 'tripfare.js', 'trip.js', 'tripshop.js', 'tripfeat_data.js', 'tripfeat.js', 'tripguide.js', 'tripdiary.js', 'tripparent.js', 'study.js', 'tripride.js', 'festival2.js', 'outfits.js', 'festival.js', 'manifest.json', 'read.js', 'kidui.js', 'artindex.js', 'fonts/NoreenRound.woff2', 'fonts/NoreenRoundExtra.ttf',
  'img/ui/back.svg', 'img/ui/water.svg', 'img/ui/play.svg', 'img/ui/retry.svg', 'img/ui/edit.svg', 'img/ui/done.svg', 'img/ui/skip.svg', 'img/ui/help.svg', 'img/ui/unlock.svg', 'img/ui/trash.svg',
  'img/ui/save.svg', 'img/ui/load.svg', 'img/ui/list.svg', 'img/ui/globe.svg', 'img/ui/taiwan.svg', 'img/ui/japan.svg', 'img/ui/tag.svg', 'img/ui/ball.svg', 'img/ui/book.svg', 'img/ui/bowl.svg',
  'img/ui/chest.svg', 'img/ui/compass.svg', 'img/ui/energy.svg', 'img/ui/friends.svg', 'img/ui/games.svg', 'img/ui/gear.svg', 'img/ui/heart.svg', 'img/ui/hint.svg', 'img/ui/home.svg', 'img/ui/lock.svg',
  'img/ui/magic.svg', 'img/ui/map.svg', 'img/ui/moon.svg', 'img/ui/pan.svg', 'img/ui/rice.svg', 'img/ui/shirt.svg', 'img/ui/sound.svg', 'img/ui/star.svg', 'img/ui/town.svg', 'img/ui/bolt.svg',
  'img/ui/bee.svg', 'img/ui/restore.svg', 'img/ui/farm.svg', 'img/ui/ranch.svg', 'img/ui/factory.svg', 'img/ui/trophy.svg', 'img/ui/sparkle.svg', 'img/ui/popper.svg', 'img/ui/bubble.svg', 'img/ui/pinkheart.svg',
  'img/ui/blossom.svg', 'img/games/all.svg', 'img/games/bridge.svg', 'img/games/bubble.svg', 'img/games/calc.svg', 'img/games/colorzzle.svg', 'img/games/cooking.svg', 'img/games/diff.svg', 'img/games/ferry.svg', 'img/games/foodchain.svg',
  'img/games/lights.svg', 'img/games/lock.svg', 'img/games/maze.svg', 'img/games/memory.svg', 'img/games/photo.svg', 'img/games/quiz.svg', 'img/games/run.svg', 'img/games/simon.svg', 'img/games/slide.svg', 'img/games/sokoban.svg',
  'img/games/stars.svg', 'img/games/parking.svg', 'img/games/veg.svg',
  'icon-192.png', 'icon-512.png', 'apple-touch-icon.png',
  // 3D 小鎮離線資源，網址與試玩入口相同。
  'try/', 'try/NoreenTry.ttf', 'try/try.css?v=5', 'try/village.css?v=16',
  'try/ranch.css?v=3', 'try/farm.css?v=1', 'try/town.css?v=3', 'try/clinic.css?v=5',
  'try/hall.css?v=1', 'try/lab.css?v=1', 'try/hole.css?v=3', 'try/gearplay.css?v=1', 'try/workshop.css?v=4',
  'try/workshop_finish.css?v=2', 'try/clinic3d.css?v=2', 'try/facilities.css?v=4', 'try/coast.css?v=2',
  'try/public.css?v=2', 'try/try-safe.js?v=1', 'try/kit.js?v=4', 'try/art.js?v=3',
  'try/art_ranch.js?v=1', 'try/art_farm.js?v=1', 'try/art_town.js?v=1', 'try/art_clinic.js?v=2',
  'try/art_village.js?v=3', 'try/places.js?v=4', 'try/estate.js?v=1', 'try/cafe.js?v=1', 'try/facilities.js?v=5',
  'try/coast.js?v=3', 'try/residents.js?v=6', 'vendor/three.min.js?v=160', (self.DecompressionStream ? 'try/meadow.bin?v=4' : 'try/meadow.glb.js?v=4'), 'try/public.glb.js?v=2',
  'try/workshop.glb.js?v=2', 'try/public.js?v=7', 'try/meadow-life.js?v=2', 'try/meadow.js?v=22', 'try/gearworks.glb.js?v=1', 'try/houses.glb.js?v=4', 'try/gearplay.js?v=1', 'try/gearroom.js?v=1', 'try/gearchain.js?v=1', 'try/gearworks.js?v=4',
  'try/home.js?v=16', 'try/ranch.js?v=3', 'try/farm.js?v=3', 'try/craft.js?v=1',
  'try/workshop_finish.js?v=2', 'try/workshop.js?v=5', 'try/town.js?v=5', 'try/clinic_data.js?v=1',
  'try/clinic_cases_extra.js?v=1', 'try/clinic.js?v=5', 'try/clinic3d.js?v=2',
  'try/hall.js?v=1', 'try/lab_rule.js?v=1', 'try/lab.js?v=1', 'try/goo.js?v=1',
  'try/goo_ui.js?v=1', 'try/hole_ui.js?v=3', 'try/hole_art.js?v=3', 'try/hole_lv.js?v=3', 'try/hole_rooms.js?v=2', 'try/hole.js?v=4', 'try/hole3d.js?v=3', 'try/hole3d_rooms.js?v=2',
  'try/img/resident_bun.webp', 'try/img/resident_pigchef.webp', 'try/img/resident_squirrel.webp',
  'img/friends/rabbit.webp', 'img/friends/otter.webp', 'img/friends/blackBear.webp', 'img/friends/pangolin.webp',
  'img/friends/owl.webp', 'img/friends/leopardCat.webp', 'img/friends/goat.webp', 'img/friends/treeFrog.webp', 'img/friends/dogGolden.webp',
  'try/img/eel_a.webp', 'try/img/eel_a_eat.webp', 'try/img/eel_a_happy.webp', 'try/img/eel_a_sway.webp', 'try/img/eel_a_yawn.webp',
  'try/img/eel_b.webp', 'try/img/eel_b_eat.webp', 'try/img/eel_b_happy.webp', 'try/img/eel_b_sway.webp', 'try/img/eel_b_yawn.webp'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== 'eel-audio' && k !== 'eel-art').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const NET_MS = 8000, AUDIO_MS = 15000;      // 連網優先的檔案等這麼久還沒回應,就先用快取;配音這麼久還沒下載完就放棄(改用裝置朗讀,下次再抓)
// 配音:一律抓完整的檔案存起來(Safari 的 <audio> 只要一段,206 不能存進快取),同一個檔正在下載就共用
const AUDIO_GET = new Map();
function audioFull(e) {
  const u = e.request.url;
  if (!AUDIO_GET.has(u)) {
    const ab = new AbortController(), tm = setTimeout(() => ab.abort(), AUDIO_MS), p = fetch(u, { signal: ab.signal }); AUDIO_GET.set(u, p);
    e.waitUntil(p.then(r => r.status === 200 && caches.open('eel-audio').then(ca => ca.put(e.request, r.clone()))).catch(() => { }).then(() => { clearTimeout(tm); AUDIO_GET.delete(u); }));      // 存不進去也不影響播放
  }
  return AUDIO_GET.get(u).then(r => r.clone());
}
// 把完整的檔案切成 Range 要的那一段;沒有 Range、寫法看不懂或一次要好幾段,就給完整的檔案
async function cutRange(r, range) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(range || '');
  if (r.status !== 200 || !m || !(m[1] || m[2]) || (m[1] && m[2] && +m[1] > +m[2])) return r;
  const type = r.headers.get('Content-Type') || 'audio/mpeg', b = await r.arrayBuffer(), n = b.byteLength;
  const from = m[1] ? +m[1] : Math.max(0, n - m[2]), to = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
  if (from >= n) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${n}`, 'Accept-Ranges': 'bytes' } });
  return new Response(b.slice(from, to + 1), { status: 206, headers: { 'Content-Type': type, 'Content-Length': String(to - from + 1), 'Content-Range': `bytes ${from}-${to}/${n}`, 'Accept-Ranges': 'bytes' } });
}
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (e.request.url.includes('/audio/') && !e.request.url.endsWith('index.json')) {      // 配音檔:有存過就直接用,沒有再下載並存起來
    const range = e.request.headers && e.request.headers.get('Range');
    e.respondWith(caches.open('eel-audio').then(ca => ca.match(e.request, { ignoreVary: true })).catch(() => null).then(m => m && m.ok ? m : audioFull(e)).then(r => cutRange(r, range)));
    return;
  }
  // 朋友、要小心的生物、明信片、景點、節慶、鰻、家具、農場、背景、Emoji 換的圖、360 全景(大又多,用到才下載):存在 eel-art,改版時不會被清掉;存過的直接顯示(不用等網路),背景再抓新的,下次看到就是新圖
  const art = /\/img\/(friends|pests|postcards|lines|places|fest|eels|home|town|backgrounds|guard|emo|pano)\//.test(e.request.url) ? 'eel-art' : null;
  const net = () => fetch(e.request, { cache: 'no-cache' }).then(r => { const c = r.clone(); if (r.ok) e.waitUntil(caches.open(art || VERSION).then(ch => ch.put(e.request, c)).catch(() => { })); return r; });
  // 3D 模型以版本網址更新，進鎮時直接用安裝好的副本。
  if (/\/try\/\w+\.(?:bin|glb\.js)\?v=\d+$/.test(e.request.url)) {
    return e.respondWith(caches.open(VERSION).then(c => c.match(e.request)).then(m => m || net(), net));
  }
  if (!art) {      // 逾時而且有快取才用快取;沒有快取就繼續等。晚到的新檔照樣存起來,下次用
    const n = net(); let tm; e.waitUntil(n.catch(() => { }));
    const late = new Promise(ok => { tm = setTimeout(ok, NET_MS); }).then(() => caches.match(e.request)).then(m => m || n, () => n);
    return e.respondWith(Promise.race([n, late]).catch(() => caches.match(e.request)).finally(() => clearTimeout(tm)));
  }
  e.respondWith(caches.match(e.request).then(m => { if (!m) return net(); e.waitUntil(net().catch(() => { })); return m; }));
});
