# Mon voyage · Ruleta 1.63

The [chiva](TOUR.md) now has its own ticket under the postcard. Opening the bus keeps the chosen landscape, stamps and picture hunt intact.

[Open Ruleta](https://pierreantoinedescoteaux-ui.github.io/ruleta_espagnol/) · [What to try](REVIEW.md#mon-voyage--1630) · [Test history](TEST-STATUS.md)

Tap **Mon voyage** on the village, then listen to the clue and tap the detail you see. **Un indice** gives the French translation. **Montrer où** adds a circle. A first find dates your stamp. **Chercher encore** offers two optional details per place. Pick any stop from the top row or swipe the card.

| An open postcard | The home village after the journey |
| --- | --- |
| ![The runner hunt on Medellín’s athletics track](images/voyage-medellin.png) | ![The illuminated village with candles, butterflies and fireflies](images/voyage-velitas.png) |

### What changes as you learn

| When | Discovery |
| --- | --- |
| Start | The original village and its first hunt are open. |
| Earn 5 total XP | A yellow butterfly arrives. A second joins after two stamps and a third after five. |
| Get three different café meanings right | Visit Salento. Look for the coffee harvest, the jeep and wax palms. |
| Get five different meanings right across running and the gym | Visit Medellín. Look for the gym, the runner and the Metrocable. |
| Reach 200 total XP | Sail into Cartagena. |
| Stamp the first four cards in any order | Return to the original village by candlelight for Noche de las Velitas. |
| Find all 15 details | Fireflies appear on the home landscape. |

Challenges use small selections from existing lessons. For example, *un tinto* and *la taza* count for Salento. A song or dance from the same café lesson does not. A successful quiz or recall in any exercise with the same bilingual identity can contribute. Merely seeing the answer, marking it known or using a hint does not unlock it. A successful word counts once for its destination. If all the eligible words were already self-marked, the challenge offers review.

Home follows new discoveries. Tap the heart to keep a favorite, then tap it again to resume following new arrivals. Existing profiles keep their home village and receive their earned stops quietly. The primary lesson button still starts the ordinary lesson. XP is cumulative. The image hunt itself changes no scores, streaks, lesson bookmarks or XP.

The settings backup contains the album. Restoring an older backup restores its own learning history and derives its eligible stops. A file from before 1.63 has no stamp dates or favorite to restore. There is no account or automatic sync between devices.

### How to change it

| Decision | Change here | What survives |
| --- | --- | --- |
| Replace an XP threshold, switch the metric or change prerequisites | [Campaign rules](../js/postcards.js) | Existing earned IDs and stamp dates |
| Change which meanings count | Bilingual keys and units in [the theme lists](../js/postcards.js) | Shared word scores, study order and prior awards |
| Redesign a scene | [Blender scene](../scripts/render-postcards.py), picture, clue text and tap regions in percent of the full frame | The reward ID, favorite and dates |
| Change presentation or interaction | [Voyage UI](../js/voyage.js) and [styles](../css/voyage.css) | The [reward engine](../js/souvenirs.js) and the saved album |

Keep the reward ID stable. Keep existing clues in order because a stamp stores the local day of each successive discovery. Append a new detail or use a new ID for a separate hunt. Keep the home image flexible and the playable postcard uncropped. Change the independent touch coordinates in the browser check after inspecting new artwork. Update the offline cache and version when publishing.

### Learner feedback

The learner found the hidden-object hunt charming, fun and usable, and especially liked choosing a backdrop. The entrance was a little hidden. Its effect on Spanish learning and motivation across the rest of the app remains unclear.

A low-priority idea for the next map review is a small, optional postcard on the path when a lesson unlocks a place. Keep the next lesson one tap away. Check whether the learner notices the reward and recognizes a word from the lesson in the Spanish clue. Keep the hunt separate from mastery scores.

### Verification

- Run `node --test tests/village.test.mjs` for thresholds, distinct meanings, old evidence, assisted answers, double taps, invalid imports, restore and changing reward rules.
- Run `python3 -Bu scripts/smoke.py --only village` for a real café session, the 320 px and 412 px routes, the decodable home image, all 15 targets, points, pinning, reload and reduced motion.
- Check on Android whether the voice sounds natural, the clues feel fair and the artwork remains easy to tap. The Spanish voice depends on the phone. Every clue also works silently.

These are stylized illustrations. The views combine local references and imagined streets. They are independent of the course map.
