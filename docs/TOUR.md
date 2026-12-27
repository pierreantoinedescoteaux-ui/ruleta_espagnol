# La chiva · Rumbo 1.75.0

[Open Ruleta](https://pierreantoinedescoteaux-ui.github.io/ruleta_espagnol/) · [Phone checks](REVIEW.md#la-chiva--1750) · [Test history](TEST-STATUS.md)

The village bus takes a trip while you practise. Start any lesson that gives XP. Watch the painted bus on the little road. The number shows how many more XP it takes to reach the next town. You keep the points.

<img src="images/tour-start-175.png" width="245" alt="First destination, paint choices and six city miniatures"> <img src="images/tour-lesson-175.png" width="245" alt="Grammar practice with the bus above the question"> <img src="images/tour-macaw-175.png" width="245" alt="Night trip, a turquoise bus carrying the Leticia macaw and the Spanish phrase for the bird">

## Try the first stop

1. Open **Accueil**. Tap the little bus on the right to choose a paint or preview the stops. Mangue is ready from the start. Lagon unlocks at 50 lifetime XP and Pitaya at 200. Tap a locked colour to see how much remains.
2. Practise until you earn 15 new XP. You can leave halfway through and keep every saved point. A star on the bus means there’s been an arrival. Keep practising or open your ticket in the results. There is no deadline.
3. Tap the drum in Cartagena. Listen to *el tambor* if a Spanish voice is available, then choose **Garder sur le toit** to keep it there when you reach Medellín. Tap another unlocked souvenir to change it. **Détacher** follows the latest arrival again.
4. After all six towns the sky changes. Visit each city at night for a short Spanish line and its French translation. A crescent marks a collected night line. You can come back to it during the day.

**Réglages → Pratique → Afficher la chiva** hides the extra visuals. The trip keeps counting. **Mon voyage** still has a ticket beside the original picture hunt. Opening it leaves your backdrop and hunt progress alone.

<img src="images/tour-narrow-175.png" width="240" alt="Both village shortcuts fit on a 320 pixel phone"> <img src="images/tour-map-175.png" width="245" alt="Travel ticket below the map with the separate lesson medal count">

## What XP does

| Destination | Souvenir | New XP for first visit | New XP for night line |
|---|---|---:|---:|
| Cartagena | el tambor | 15 | 255 |
| Medellín | las flores | 55 | 295 |
| Salento | el tinto | 95 | 335 |
| Cali | las maracas | 135 | 375 |
| Bogotá | la guitarra | 175 | 415 |
| Leticia | la guacamaya | 215 | 455 |

These totals start when the profile first uses the feature. Previous points unlock paint immediately. Each later stop costs 40 XP of travel distance, with no deduction from the total. A big award can cross several stops. All unlocks remain available, and the arrival notice names the latest stop. Day and night alternate every six stops. After the first two circuits the trip repeats with the same collection.

The route mirrors the six chapters of [the learning path](GRAMMAR-PATH.md). It never assumes that visiting a city completes its lessons. A learner can earn the macaw by working on just verbs. This avoids rewarding a rush through the curriculum or introducing a new way to skip words. The thresholds are an initial design choice to test on a phone. The second circuit is an invitation to revisit the same objects in a sentence, with no score or obligation.

## Design and implementation

- [Travel rules](../js/tour.js) read the original XP counter. No extra answers, random drops, inventory transactions or separate currency. The five saved fields are the starting XP, paint, optional pinned stop, last arrival seen and visibility. A backup from before the trip gets its own starting point. Invalid or inaccessible choices fall back safely.
- [Presentation](../js/chiva.js) draws a non-interactive lane during XP practice, a ticket outside questions and an optional garage. Only the garage plays speech and only on request. The [styling](../css/tour.css) honours reduced motion. Replace the theme by changing its stop descriptions, artwork and renderer. Keep stable stop and paint IDs for existing saves.
- The shared lane appears in word, sentence and dialogue rounds using the free practice engine, grammar, verb roulette and the guided Cali route. XP-free activities such as Sprint retain their own feedback. No timing, auto-advance, scoring, review, XP amount, mastery or medal logic changed.
- [Nine original Blender models and renders](IMAGES.md#la-chiva--1750) reuse the existing village lighting. Backdrops and city models are shared with the album and map. The service worker caches the trip for offline play. Speech depends on the device's voices.

## What we checked

An isolated simulated learner at 320 × 640 found the first implementation displayed progress only on exit from the default word quiz. After moving the lane to the shared practice surface, the reviewer saw the answer take the bus to Cartagena and the next destination appear. They also confirmed that a different paint and souvenir survived a reload. A separate home check reproduced an overlap when **Nouvelle escale** and **Dans 34 XP** appeared together. With compact spacing the gap measured 22 CSS pixels at 320 and stayed positive through 412. The screenshots use new and simulated returning profiles.

Automated [reward checks](../tests/tour.test.mjs) cover exact boundaries, repeated saves, skipped stops, old backups and cosmetic isolation. [Mobile tests](../scripts/smoke.py) include a scored grammar round and the map, album, opt-out, reload, warm start, night lines and practice routes. Physical phone comfort and whether this actually makes returning more enjoyable are still open.
