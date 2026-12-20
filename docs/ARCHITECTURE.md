# Architecture

Static site, no build. `index.html` loads `js/app.js` as an ES module. `sw.js` caches files for offline use.

## Conjugation engine (`js/conjugate.js`)
Forms are arrays of 5: `[yo, tú, él/ella/usted, nosotros, ellos/ellas/ustedes]`.
- Present: regular endings; `sc` stem change (e→ie, o→ue, e→i, jugar u→ue) except nosotros; `yo` override; `pres` full override.
- Pretérito: regular endings; `pretS` strong stem (-e -iste -o -imos -ieron, -eron after j); `sc3` -ir 3rd-person change;
  -car/-gar/-zar yo spelling; `pret` full override.
- Future: infinitive + endings, or `fut` irregular stem.
- Ir a: `voy/vas/va/vamos/van a + infinitive`.
- `explain()` returns `{regular, title, rule, why}` in French for the specific person asked.

## Spaced repetition (`js/store.js`)
Item = `verb|tense|personIndex`, stores `{i: interval days, e: ease, d: due timestamp, n: reps, l: lapses, g: last grade}`.
| Grade | Effect |
|---|---|
| 0 Raté | lapse +1, due in 10 min, back in this session after 3 spins |
| 1 Hésitant | due tomorrow, back in this session after 6 spins |
| 2 Bon mais à revoir | due in 2 days (proves it sticks across days) |
| 3 Facile | interval 4 days, then × ease (≈2.5) |
Session picker: missed items first when their turn comes, then ~60% due items, else a new random combo.

## Storage
`localStorage["ruleta.v1"]` = `{xp, streak, lastGoalDay, day, dayCount, bestCombo, total, settings, items}`.
`navigator.storage.persist()` is requested. Backup = JSON `{app:"ruleta", v:1, data}`.

## Chapters
js/chapters.js holds story prompts. js/trip.js builds fixed sessions using the same item keys and conjugator as free roulette. Errors feed normal review. js/itinerary.js presents the route. The optional badges array in ruleta.v1 stores zero-based "stop-lesson" IDs, with lesson 2 denoting the mixed challenge. Old saves default to an empty list. No XP is reset.

## Grammar path and speech
The course field on ruleta.v1 counts consecutive rounds passed, from 0 through 24. Legacy saves start at 0 without changing XP, item history or badges. course.js builds five-card sessions. map.js renders previews from the same units. store.advanceCourse checks the current index and score. Version 1.3 uses three rounds and a challenge per unit.

mic.js uses browser SpeechRecognition on tap. The browser may process audio remotely. Ruleta stores neither transcripts nor audio. spoken.js compares words to the answer or guided example. A mismatch allows retry. Speech recognition itself is optional and may need a network connection.
