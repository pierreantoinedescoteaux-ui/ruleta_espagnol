// Offline cache. Bump VERSION on every release so phones get the new files.
const VERSION = 'ruleta-v1.45.0';
const FILES = [
  'js/feedback.js','css/feedback.css',
  'js/adaptive-review.js','js/part-practice.js',
  'js/guided-pass.js','js/practice-plan.js','js/answer-parts.js','js/measures.js',
  'js/dictionary-forms.js','js/metadata-enrichment.js','js/topic-study.js','js/topic-lobby.js','js/topic-view.js','js/connections.js','css/connections.css','js/scenario-progress.js','js/scenario-data.js','js/scenario-engine.js','css/topic-lobby.css','css/topic-study.css',
  'js/meeting.js','js/meeting-engine.js','js/verb-progress.js','js/roulette-recall.js','js/verb-wall.js','js/related-books.js','js/verb-prep.js','js/sentence-memory.js','js/sentence-terms.js',
  'js/journey-data.js','js/journey.js','js/journey-ui.js','css/journey.css',
  'js/coach.js','js/coach-ui.js','js/blocks.js','css/coach.css',
  'js/path.js','js/path-ui.js','css/path.css',
  'js/rule-words.js','js/rules.js','js/rule-engine.js','js/rule-links.js','js/rule-data.js','css/rules.css',
  'js/intent.js','js/intent-data.js','js/word-cue.js','js/example-rotation.js','js/rounds.js','js/next-step.js','js/placement.js','js/placement-plan.js','css/placement.css','css/pace.css',
  'js/trials.js','assets/topics/hike.webp','assets/topics/meet.webp',
  'assets/sounds/cheers/good.wav','assets/sounds/cheers/great.wav',
  'assets/sounds/cheers/super.wav','assets/sounds/cheers/perfect.wav',
  'assets/sounds/cheers/good.ogg','assets/sounds/cheers/great.ogg',
  'assets/sounds/cheers/super.ogg','assets/sounds/cheers/perfect.ogg',
  'assets/sounds/cheers/congratulation.wav','assets/sounds/cheers/awesome.wav',
  'assets/sounds/cheers/congratulation.ogg','assets/sounds/cheers/awesome.ogg',
  'assets/sounds/cheers/CREDITS.txt','assets/sounds/cheers/COPYING.txt',
  'js/study-cards.js','js/memory.js','js/memory-ui.js','css/memory.css',
  'js/verb-roster.js','js/extra-verbs.js','js/extra-verb-data.js',
  'js/daily.js','assets/topics/daily.webp',
  'js/quantities.js','assets/topics/quantities.webp',
  'css/pronunciation.css','js/pronunciation.js','js/articulation.js','js/voice-mirror.js',
  'assets/sounds/rr/ara.wav','assets/sounds/rr/arra.wav','assets/sounds/rr/pero.wav',
  'assets/sounds/rr/perro.wav','assets/sounds/rr/caro.wav','assets/sounds/rr/carro.wav',
  'js/time-data.js','assets/topics/time.webp','js/group-practice.js',
  'js/dictionary-gender.js','js/word-hints.js','css/word-hints.css',
  'js/lookup.js','js/lookup-index.js','css/lookup.css',
  'js/social.js','js/social-data.js',
  'css/drill.css','css/verb-filters.css','css/mosaico.css',
  'js/known.js','js/topic-art.js','js/venue-lines.js',
  'js/verb-filters.js','assets/topics/agreement.webp','assets/topics/animals.webp',
  'assets/topics/body.webp','assets/topics/bridge.webp','assets/topics/clock.webp',
  'assets/topics/colombia.webp','assets/topics/colors.webp','assets/topics/friends.webp',
  'assets/topics/group-run.webp','assets/topics/landscape.webp','assets/topics/link.webp',
  'assets/topics/motion.webp','assets/topics/objects.webp','assets/topics/outdoors.webp',
  'assets/topics/people.webp','assets/topics/pronouns.webp','assets/topics/questions.webp',
  'assets/topics/restaurant.webp','assets/topics/speed.webp','assets/topics/tastes.webp',
  'assets/topics/verbs.webp','assets/topics/wish.webp','assets/topics/writing.webp',
  'js/advance.js','css/advance.css','css/impulso.css','js/mistakes.js','js/topics.js',
  'js/levels.js','js/flow-feedback.js','js/flow.js','js/flow-controls.js','js/frames.js','js/exchange.js','js/exchange-ui.js',
  'css/flow.css','css/exchange.css',
  'js/target-kind.js','js/playback.js','js/repairs.js','js/correction.js','js/gloss.js','js/quick-settings.js',
  'css/correction.css','css/gloss.css','css/quick-settings.css',
  'assets/pair.webp','assets/lift.webp','css/lift.css',
  'js/introduce.js','js/free.js','js/free-data.js','js/free-engine.js','js/sprint-plan.js','css/free.css',
  'assets/topics/run.webp','assets/topics/feel.webp','assets/topics/coffee.webp','assets/terrain.webp',
  'assets/cities/bogota.webp','assets/cities/bus.webp','assets/cities/cafe.webp','assets/cities/cali.webp','assets/cities/cartagena.webp','assets/cities/gym.webp','assets/cities/leticia.webp','assets/cities/medellin.webp','assets/cities/salento.webp','assets/cities/salsa.webp',
  'js/notebook.js','js/library.js','js/notebook-ui.js','css/notebook.css','js/dictionary.js','js/dictionary-data.js','assets/symbols.svg','vendor/phosphor.LICENSE','css/search.css','js/search.js','js/search-index.js','js/nature.js','js/taxonomy.js','js/route-plan.js','js/verb-sheet.js','css/verb-sheet.css','js/lesson.js','js/catalog.js','js/review.js','js/recall.js','css/recall.css','assets/cafe.webp','assets/bus.webp','assets/salsa.webp','assets/gym.webp','assets/band.png','assets/sounds/nylon36.wav','assets/sounds/nylon40.wav','assets/sounds/nylon45.wav','assets/sounds/nylon48.wav','assets/sounds/nylon53.wav','assets/sounds/nylon60.wav','assets/sounds/nylon64.wav','assets/sounds/nylon67.wav','assets/sounds/nylon72.wav','assets/sounds/nylon76.wav','assets/sounds/nylon79.wav','vendor/nunito.woff2','vendor/baloo-2.woff2','vendor/three.LICENSE','vendor/nunito.LICENSE','vendor/baloo-2.LICENSE','js/voice-input.js','js/drill.js','js/verb-round.js','js/rewards.js','css/aventura.css','css/voice-input.css','assets/cup.png','assets/compass.png','assets/colombia.svg','assets/plaza.png', 'js/situations.js', 'assets/sounds/clave.wav', 'assets/sounds/conga.wav', 'assets/sounds/bongo.wav', 'assets/sounds/maracas.wav', 'assets/sounds/muted.wav', 'js/plaza.js','js/contexts.js','js/dialogue.js','js/sprint.js','css/plaza.css','css/contexts.css','css/dialogue.css','css/sprint.css','js/cafe.js', 'js/cafe-data.js', 'js/stars.js', 'js/directions.js', 'js/vocab.js', 'js/word-building.js', 'css/cafe.css', './', 'index.html', 'css/style.css', 'js/app.js', 'js/lexicon.js', 'js/grammar-groups.js', 'js/lexicon-data.js', 'js/quiz.js', 'css/lexicon.css', 'css/quiz.css', 'js/course.js', 'js/map.js', 'js/mic.js', 'js/spoken.js', 'css/mic.css', 'css/map.css', 'js/verbs.js', 'js/conjugate.js', 'js/sentences.js', 'js/store.js', 'js/audio.js', 'manifest.webmanifest', 'assets/cocora.webp', 'js/trip.js', 'js/chapters.js', 'js/itinerary.js', 'css/itinerary.css', 'assets/stop1.webp', 'assets/stop2.webp', 'assets/stop3.webp', 'assets/stop4.webp', 'assets/icon.svg', 'assets/icon-192.png', 'assets/icon-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES).then(() => c.add('vendor/three.module.min.js').catch(() => {}))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('ruleta-v') && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
// Network first (fresh code when online), cache as fallback (offline). Fonts cached as they load.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then((r) => { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
