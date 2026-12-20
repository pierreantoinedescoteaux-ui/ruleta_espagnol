// Offline cache. Bump VERSION on every release so phones get the new files.
const VERSION = 'ruleta-v1.6.0';
const FILES = ['assets/plaza.png', 'js/situations.js', 'assets/sounds/clave.wav', 'assets/sounds/conga.wav', 'assets/sounds/bongo.wav', 'assets/sounds/maracas.wav', 'assets/sounds/muted.wav', 'js/plaza.js','js/contexts.js','js/dialogue.js','js/sprint.js','css/plaza.css','css/contexts.css','css/dialogue.css','css/sprint.css','js/cafe.js', 'js/cafe-data.js', 'js/stars.js', 'js/directions.js', 'js/vocab.js', 'js/word-building.js', 'css/cafe.css', './', 'index.html', 'css/style.css', 'js/app.js', 'js/lexicon.js', 'js/grammar-groups.js', 'js/lexicon-data.js', 'js/quiz.js', 'css/lexicon.css', 'css/quiz.css', 'js/course.js', 'js/map.js', 'js/mic.js', 'js/spoken.js', 'css/mic.css', 'css/map.css', 'js/verbs.js', 'js/conjugate.js', 'js/sentences.js', 'js/store.js', 'js/audio.js', 'manifest.webmanifest', 'assets/cocora.webp', 'js/trip.js', 'js/chapters.js', 'js/itinerary.js', 'css/itinerary.css', 'assets/stop1.webp', 'assets/stop2.webp', 'assets/stop3.webp', 'assets/stop4.webp', 'assets/icon.svg', 'assets/icon-192.png', 'assets/icon-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES).then(() => c.add('vendor/three.module.min.js').catch(() => {}))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
// Network first (fresh code when online), cache as fallback (offline). Fonts cached as they load.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then((r) => { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
