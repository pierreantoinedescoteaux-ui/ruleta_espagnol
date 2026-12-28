// Offline cache. Bump VERSION on every release so phones get the new files.
const VERSION = 'ruleta-v1.79.0';
const FILES = [
  'js/offline.js','vendor/three.module.min.js',
  'js/tour.js','js/chiva.js','css/tour.css',
  'assets/tour/coffee.webp','assets/tour/drum.webp','assets/tour/flowers.webp','assets/tour/guitar.webp','assets/tour/laguna.webp','assets/tour/macaw.webp','assets/tour/mango.webp','assets/tour/maracas.webp','assets/tour/pitaya.webp',
  'js/souvenirs.js','js/postcards.js','js/voyage.js','css/voyage.css',
  'assets/salento.webp','assets/medellin.webp','assets/cartagena.webp','assets/velitas.webp',
  'js/meaning-map.js','js/nearby-data.js','js/word-links.js','css/word-links.css',
  'js/independent.js','js/independent-ui.js','js/competencies.js','js/verb-uses.js','css/independent.css',
  'js/category-slots.js','js/order-goals.js','js/batch-registry.js','js/content-batches.js','js/learning-batches.js','js/foundation-batches.js','js/bronze-goals.js','js/phrase-variants.js','js/accepted-answers.js','js/independent-cases.js','assets/topics/market.webp',
  'js/camino.js','assets/sounds/camino.mp3','assets/sounds/calma.mp3','assets/sounds/carrera.mp3',
  'js/curriculum.js','js/unit-path.js','js/notebook-exchange.js',
  'js/feedback.js','css/feedback.css',
  'js/adaptive-review.js','js/part-practice.js',
  'js/similar.js','js/word-home.js','js/word-parts.js','js/guided-pass.js','js/practice-plan.js','js/answer-parts.js','js/verb-attribution.js','js/measures.js',
  'js/dictionary-forms.js','js/metadata-enrichment.js','js/topic-study.js','js/topic-lobby.js','js/topic-view.js','js/connections.js','css/connections.css','js/scenario-progress.js','js/dialogue-tasks.js','js/dialogue-domains.js','js/scenario-data.js','js/scenario-engine.js','css/topic-lobby.css','css/topic-study.css',
  'js/meeting.js','js/meeting-engine.js','js/verb-progress.js','js/roulette-recall.js','js/verb-wall.js','js/verb-start.js','js/related-books.js','js/verb-prep.js','js/sense-context.js','js/sentence-memory.js','js/sentence-terms.js',
  'js/journey-data.js','js/journey.js','js/journey-ui.js','css/journey.css',
  'js/coach.js','js/coach-ui.js','js/blocks.js','css/coach.css',
  'js/path.js','js/path-ui.js','css/path.css',
  'js/grammar-use.js','js/grammar-order.js','js/rule-session.js','js/grammar-patterns.js','js/rule-words.js','js/rules.js','js/rule-engine.js','js/rule-links.js','js/rule-data.js','css/rules.css',
  'js/intent.js','js/intent-data.js','css/choices.css','js/choices.js','js/word-lesson.js','js/word-cue.js','js/example-rotation.js','js/rounds.js','js/next-step.js','js/placement.js','js/placement-plan.js','css/placement.css','css/pace.css',
  'js/trials.js','assets/topics/hike.webp','assets/topics/meet.webp',
  'assets/sounds/cheers/good.wav','assets/sounds/cheers/great.wav',
  'assets/sounds/cheers/super.wav','assets/sounds/cheers/perfect.wav',
  'assets/sounds/cheers/good.ogg','assets/sounds/cheers/great.ogg',
  'assets/sounds/cheers/super.ogg','assets/sounds/cheers/perfect.ogg',
  'assets/sounds/cheers/congratulation.wav','assets/sounds/cheers/awesome.wav',
  'assets/sounds/cheers/congratulation.ogg','assets/sounds/cheers/awesome.ogg',
  'assets/sounds/cheers/CREDITS.txt','assets/sounds/cheers/COPYING.txt',
  'js/study-cards.js','js/memory.js','js/memory-ui.js','js/word-start.js','js/word-start-ui.js','css/memory.css',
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
  'css/daily-goal.css','js/word-evidence.js','js/goal-calendar.js','js/goal-words.js','js/goal-ui.js',
  'css/rumbo.css','assets/rumbo.webp','css/drill.css','css/verb-filters.css','css/mosaico.css',
  'js/mark-cycle.js','js/known.js','js/frequency.js','js/frequency-data.js','js/prompt-gloss.js','js/topic-art.js','js/venue-lines.js',
  'js/transfer.js','js/filter-menu.js','js/verb-filters.js','assets/topics/agreement.webp','assets/topics/animals.webp',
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
  'js/introduce.js','js/free.js','js/bilan.js','js/free-data.js','js/free-engine.js','js/sprint-plan.js','css/free.css',
  'assets/topics/run.webp','assets/topics/feel.webp','assets/topics/coffee.webp','assets/terrain.webp',
  'assets/cities/bogota.webp','assets/cities/bus.webp','assets/cities/cafe.webp','assets/cities/cali.webp','assets/cities/cartagena.webp','assets/cities/gym.webp','assets/cities/leticia.webp','assets/cities/medellin.webp','assets/cities/salento.webp','assets/cities/salsa.webp',
  'js/notebook.js','js/library.js','js/notebook-ui.js','css/notebook.css','js/dictionary.js','js/dictionary-data.js','assets/symbols.svg','vendor/phosphor.LICENSE','css/search.css','js/search.js','js/search-index.js','js/nature.js','js/taxonomy.js','js/route-plan.js','js/verb-sheet.js','css/verb-sheet.css','js/lesson.js','js/catalog.js','js/review.js','js/learning-policy.js','js/learning-settings.js','js/recall.js','css/recall.css','assets/cafe.webp','assets/bus.webp','assets/salsa.webp','assets/gym.webp','assets/band.png','assets/sounds/nylon36.wav','assets/sounds/nylon40.wav','assets/sounds/nylon45.wav','assets/sounds/nylon48.wav','assets/sounds/nylon53.wav','assets/sounds/nylon60.wav','assets/sounds/nylon64.wav','assets/sounds/nylon67.wav','assets/sounds/nylon72.wav','assets/sounds/nylon76.wav','assets/sounds/nylon79.wav','vendor/nunito.woff2','vendor/baloo-2.woff2','vendor/three.LICENSE','vendor/nunito.LICENSE','vendor/baloo-2.LICENSE','js/voice-input.js','js/drill.js','js/verb-round.js','js/rewards.js','css/aventura.css','css/voice-input.css','assets/cup.png','assets/compass.png','assets/colombia.svg','assets/plaza.png', 'js/situations.js', 'assets/sounds/clave.wav', 'assets/sounds/conga.wav', 'assets/sounds/bongo.wav', 'assets/sounds/maracas.wav', 'assets/sounds/muted.wav', 'js/plaza.js','js/contexts.js','js/dialogue.js','js/sprint.js','css/plaza.css','css/contexts.css','css/dialogue.css','css/sprint.css','js/cafe.js', 'js/cafe-data.js', 'js/stars.js', 'js/directions.js', 'js/vocab.js', 'js/word-building.js', 'css/cafe.css', './', 'index.html', 'css/style.css', 'js/app.js', 'js/lexicon.js', 'js/grammar-groups.js', 'js/lexicon-data.js', 'js/quiz.js', 'css/lexicon.css', 'css/quiz.css', 'js/course.js', 'js/map.js', 'js/mic.js', 'js/spoken.js', 'css/mic.css', 'css/map.css', 'js/verbs.js', 'js/conjugate.js', 'js/sentences.js', 'js/store.js', 'js/audio.js', 'manifest.webmanifest', 'assets/cocora.webp', 'js/trip.js', 'js/chapters.js', 'js/itinerary.js', 'css/itinerary.css', 'assets/stop1.webp', 'assets/stop2.webp', 'assets/stop3.webp', 'assets/stop4.webp', 'assets/icon.svg', 'assets/icon-192.png', 'assets/icon-512.png'];

// CacheStorage belongs to an origin. Isolate other apps and previews on the
// same host, and never serve their responses to this installation.
const prefix='ruleta-v';
const scope=self.registration.scope;
const cacheName=VERSION+'@'+scope;
const files=new Set(FILES.map(path=>new URL(path,scope).href));
const requestFor=url=>new Request(url,{cache:'reload',credentials:'same-origin'});

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(cacheName);
    // addAll commits together. A failed refresh must leave the active worker
    // and its entire older package available, including the start URL.
    await cache.addAll([...files].map(requestFor));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    await self.clients.claim();
    for(const name of await caches.keys()){
      if(name===cacheName || !name.startsWith(prefix))continue;
      const legacy=/^\d+\.\d+\.\d+$/.test(name.slice(prefix.length));
      if(name.endsWith('@'+scope) || (legacy && await caches.match(scope,{cacheName:name}))){
        await caches.delete(name);
      }
    }
  })());
});

async function inspect(repair){
  const cache=await caches.open(cacheName);
  const present=new Set((await cache.keys()).map(r=>r.url));
  const missing=[...files].filter(url=>!present.has(url));
  if(repair && missing.length){
    await cache.addAll(missing.map(requestFor));
    return inspect(false);
  }
  return {version:VERSION.slice(prefix.length),total:files.size,missing:missing.length};
}
self.addEventListener('message',event=>{
  const port=event.ports[0];
  if(!port || event.data?.type!=='ruleta-offline')return;
  event.waitUntil(inspect(event.data.repair===true).then(
    status=>port.postMessage(status),()=>port.postMessage({error:true})
  ));
});

self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  url.search='';
  url.hash='';
  if(!files.has(url.href))return;
  event.respondWith((async()=>{
    // The browser checks sw.js separately for updates. Neither a spotty
    // connection nor an HTTP error should replace a working lesson.
    try{
      const cached=await caches.match(url.href,{cacheName});
      if(cached)return cached;
    }catch{ /* The browser may have removed local storage. */ }
    return fetch(request);
  })());
});
