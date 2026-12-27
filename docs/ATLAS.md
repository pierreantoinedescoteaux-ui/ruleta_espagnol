# Atlas · 1.47.0 review guide

Historical screens. For the current [word, import and music routes](WORDS.md), follow the 1.62 guide.

[Decisions for the installed version](OLDER-FEATURES.md) · [R91–94](REVIEW.md#atlas-and-notebook--1460-under-review) · [Test results](TEST-STATUS.md)

## Listen on the map

[R95](REVIEW.md#atlas-music--1461-under-review) is optional. Enable **Réglages → Audio → Musique · Monde** or tap the note on Accueil. Visit **Carte**, then **Plaza**. The melody should continue at the same point, quieter and slower on the map and back to the original on the plaza. Open a unit for a quiet break, return to continue the tune and switch music off on Accueil. The map should stay quiet. The installed 1.45.0 version does not have this change.

Try [Carrera](REVIEW.md#camino-de-montaña--1470-under-review) with **Réglages → Audio → Guitare · Sprint**. Start a timed Sprint with sound on. Pause and resume, then earn five first-try successes. Listen for the conga joining the faster guitar. Switch the option off to return to the classic band.

## Follow an existing unit

1. In **Carte**, pick Cali. Start **Course à pied**, go back and open **Parties du corps**. Both should have the same progress, book and learning controls you see from the other entry points.
2. Pick Bogotá and **-ER · Passé terminé**. Check the table and start practice. Exit the drill. The map should return to that stop. The **Autres verbes** section groups additional irregular forms by tense. Choose any stop without passing earlier ones.
3. Try **Sans médaille** for first passes and **À finir** for everything below gold. **Suite** jumps to the next suggested unit. **24 rondes de grammaire** keeps the old rounds, tables and scores separately.

A city organizes the path. A unit opens one current topic or verb skill. The map has no separate mastery score.

| Medal | Topic | Verb skill |
|---|---|---|
| Bronze | Level 1 earned | Ready for the next step on the existing verb board |
| Argent | Level 2 earned | Ready and each relevant person recalled independently |
| Or | Level 3 earned | Full retained score on the verb board |

The map counts one medal per unit at the highest earned level. The city header counts the main path. Additional irregulars have their own subtotal. Supplementary skills remain selectable at any time. The next suggestion prioritizes the main path and lower medals, then follows the order of the units. No level or XP is awarded by browsing.

Run `node scripts/unit-path.mjs --all` to inspect order and destinations. [The route](../js/unit-path.js) combines a curated starting order and preparation links with a score for additions. Since 1.76, [new topics](CURRICULUM-PLACEMENT.md) use subject, difficulty, size, context and preparation. Unlisted grammar lessons receive a suggested position too. A new irregular cell follows its regular family in the corresponding tense. Keep immutable catalog IDs, append new topics and move their display order independently. A new topic does not erase another topic’s award. Check a fresh and an existing profile. Read the resulting order for sense before adding new cities. The score is a suggestion, and no unit is locked.

## Add a word

In **Lexique → ＋**, try *mochila*. Inspect the proposed translation, gender, category and example. With *loro*, choose the correct meaning. With an unknown Spanish term, save a draft. Supply a translation later to make it playable. **Lexique → Mon carnet → Pratiquer** and the **Mon carnet** map stop open the same unit. The map stop appears when there is a playable sheet.

New, unambiguous bilingual matches use the corresponding catalog evidence. Existing independent personal cards keep their own IDs. A draft does not take part in exercises. A translated card can be practised with some optional metadata still missing. Adding a word does not certify it for generated dialogue.

## Complete private fields

**Réglages → Mes retours → Carnet à compléter** appears when there are gaps. The normal text download still contains feedback only. **Retours + fiches · JSON** includes the currently filtered feedback and all incomplete private sheets. It works even without reports. Check the file before sharing. Feedback text and the words themselves can be personal. No automatic upload, central account, public catalog edit or progress replacement is involved.

For the person helping with a file, work outside the repository. Leave each word’s ID and `current` snapshot untouched. Put only verified missing values in `fill`. Use the existing French category and word-class labels, with `m` or `f` for verified noun gender. When returning the JSON, remove the feedback array contents if desired. For example, a sheet for *el canasto* already marked as a noun might accept `"fill": {"gender":"m","category":"Maison"}` if both fields are missing. Leave uncertain meanings blank. Never copy private sheets or reports into the shared data.

The learner uses **Importer les compléments** in that same panel, reviews the proposed values and chooses **Appliquer**. Changed or absent sheets are skipped. A malformed or conflicting update cannot overwrite a filled field, change a current score, create new cards or import feedback. **Sauvegarde → Importer** is reserved for a separate full progress backup.
