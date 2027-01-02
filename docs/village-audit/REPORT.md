# Village 7 audit

2 January 2027. Compared [Village 7](https://github.com/pierreantoinedescoteaux-ui/ruleta_espagnol/tree/0051ccf13e2df36732e8cc99d30d056103d656f0/design-plan/) at `0051ccf` (212 plates) with main `ff1a774` (1.97.0) and the archived editions. Documentation review only. App code, tests, assets, status logs and the design and Codex branches are untouched.

**Result.** The archive lost no files. The larger gap is that Village 7 does not cover every feature that works today. Ten live areas have no plate and are not named in [ECARTS](https://github.com/pierreantoinedescoteaux-ui/ruleta_espagnol/blob/0051ccf13e2df36732e8cc99d30d056103d656f0/design-plan/ECARTS.md), which only says in general terms that missing functions stay available. Village 7 already records the main conflicts. This report adds the ones it misses.

**Authority.** Village 7 decides appearance and placement. Current behavior, saved data and credit rules stay binding until their owner validates a change. An absent plate never means a feature is removed.

## For the library builder now

These affect component interfaces. None blocks the gallery.

1. **Correction.** Accept any number of differences of four kinds: wrong word, missing word, extra word, accent only. Village 7 draws substitution and omission. The extra word case survives only in [archive 06](https://github.com/pierreantoinedescoteaux-ui/ruleta_espagnol/tree/0051ccf13e2df36732e8cc99d30d056103d656f0/design-plan/archive/06). An accent alone is shown without penalty and without a category menu (41f).
2. **"My answer was valid" differs from "don't count this".** The live choice is **Réponse valable**. Village 7 offers **Ne pas compter**. Keep both meanings possible and leave their labels to the caller. Another correct wording should produce no mark at all.
3. **Exercise actions.** Leave an optional slot for **Je ne sais pas**. It exists today in dialogues, rules and tests. Village 7 shows it only on plate 62.
4. **Gauge and ∞ are two inputs.** Do not derive one from the other.
5. **Rank progress is supplied text.** Do not calculate "Encore 4 mots pour l’argent" from a word count. Silver and gold also depend on practice days or a fast route in [levels.js](../../js/levels.js).
6. **Sprint timer is optional.** The component must also render an untimed version. The rule for medals is undecided.
7. **Pronunciation availability is an input.** Do not hard-code **Bientôt** from plates 43 and 43a. An R/RR pilot already works.
8. **Reel lock is optional and off.** It appears in the component list, help 70 and an icon, but on no Roulette plate and not in the live app.
9. **Images need a fallback.** Use a plain color and the subject symbol when an image is missing. The [art branch](https://github.com/pierreantoinedescoteaux-ui/ruleta_espagnol/tree/art/village-7-pack/tools/art-review/village-7) keeps the CSS version as its fallback.
10. **Use the coverage map before app integration.** [Archive 04, gabarits](https://github.com/pierreantoinedescoteaux-ui/ruleta_espagnol/blob/0051ccf13e2df36732e8cc99d30d056103d656f0/design-plan/archive/04/gabarits.md) maps 80 current entries to a layout. It is the only complete list found and no active page presents it as a checklist.

## Live features without a Village 7 home

| Feature today | In Village 7 | Recommended home |
|---|---|---|
| **Mes retours**, thumb report and downloadable list. [feedback.js](../../js/feedback.js) | None | Help sheet during practice. List in the side menu. |
| **R/RR pronunciation pilot**. [pronunciation.js](../../js/pronunciation.js) | 43 and 43a say **Bientôt** | Open the pilot from the same button. Label it as a first sound if needed. |
| **Places, guided order, Se revoir, Cali route, Histoires**. [contexts.js](../../js/contexts.js), [meeting.js](../../js/meeting.js), [journey.js](../../js/journey.js) | Dialogues by unit only | One **Lieux et histoires** group under Dialogues. |
| **Chiva, garage, postcards, picture hunt, XP**. [tour.js](../../js/tour.js), [voyage.js](../../js/voyage.js) | **Mes décors** and the object hunt | Group under **Mes décors**. Retain XP because it unlocks rewards and some stories. |
| **Vocabulary placement and the 15-form verb test**. [placement.js](../../js/placement.js), [verb-start.js](../../js/verb-start.js) | A Test icon without a screen | **Mes acquis** and the verb unit. |
| **Verb rounds and challenges**. [course.js](../../js/course.js) | 74a says no series, [PARCOURS](https://github.com/pierreantoinedescoteaux-ui/ruleta_espagnol/blob/0051ccf13e2df36732e8cc99d30d056103d656f0/design-plan/PARCOURS.md) still names Séries | Keep the data and route. Resolve the two pages before integrating 74a. |
| **Sentences to repair**, including one-word repair. [repairs.js](../../js/repairs.js) | 01 announces "1 phrase". 56 has no sentence section | Add a sentence section to 56. The saved sentence is the course model, not the learner’s attempt. |
| **Je ne sais pas** in dialogues | Hints then model | Secondary action in the answer area. |
| **Difficult word flag**, R211 | Icon without a rule or screen | Word detail sheet and a Lexique filter. |
| **Voice speed, ambience, learning mix, review spacing, installation, update recovery** | Settings 65–70 and 77 are provisional | Include all when settings are finalized. |

## Requirements left only in the archive

Carry these into active design when the relevant screen is next edited.

- Interpret meaning before comparing characters. Accept an omitted subject or another correct wording and credit its correct parts (archive 07).
- Strike only the extra word when one word is extra (archive 06).
- The verb table covers six tenses, with arrows, swipe and keyboard, and keeps the selected person (archive 07).
- Detect new local colors, sizes and button styles automatically (archive 04). This is a useful guard for the library.
- City order is Cartagena, Medellín, Salento, Cali, Bogotá, Leticia. Emblems stay legible at 42, 88 and 120 px.
- Sprint needs four distinct pairs the learner has already recalled. Smaller sets use untimed recall. This also remains enforced in [sprint-plan.js](../../js/sprint-plan.js).

## Contradictions

| Subject | Earlier rule or live behavior | Village 7 | Status |
|---|---|---|---|
| Blue | [LEARNER](../LEARNER.md) asks for plum ink and no blue backgrounds or navigation | Deep blue ink, dark blue night surfaces, blue emphasis | Village 7 wins for appearance. ECARTS lists DESIGN but missed LEARNER. Note added. |
| Main navigation | Five labeled tabs and a settings gear, 1.60 trial | Four tabs, settings in the side menu | Village 7 wins. Old links stay valid. Note added. |
| Personal words | Whole list from home in one tap | Filter inside Lexique | Open placement detail. Recommend that the Lexique tab remember **Mes mots**. F. |
| ∞ | A mistake or help clears it. [review.js](../../js/review.js), [ONE-CONTROL](../ONE-CONTROL.md) | It stays until the learner changes it | **Decision 2.** D and G. Test a miss, hint, undo, old profile and reimport. |
| Medal Sprint | Medals depend on coverage, mastery and days or a fast route. Earlier rules say speed never blocks | Timed Sprint required before the rank | **Decision 1.** B, C, D and X. No accessible alternative is described. |
| Medal text | Real criteria include days or a fast route | 12 and 41 mention words alone | Supply real criteria. B and D. |
| Small spelling slip | One older LEARNER line calls it a real miss. Live code treats it as a minor correction | **Coquille** keeps the level | Village 7 and the code mostly agree. Note added. D decides whether the next check still comes sooner. |
| Hints | One dot per remaining letter. [word-cue.js](../../js/word-cue.js) | Never reveals length. Reveals 20, 40, then 60% | C changes the shared helper at integration and checks help credit. |
| First visit | A real café attempt before choosing a level | 61a is a demonstration, then level at 62 | Keep the skippable real attempt at integration. F and B. |
| Eye | Once meant "I know this word" | Hide text | Village 7 wins. Do not reuse the eye for knowledge. |

ECARTS already covers the format grid, 2 × 2 grading, custom pace, guided selection, recent infinitives, verb transfer, plan credit and backups. Those entries stand.

## Decisions for the learner

1. **Can the clock alone block a medal?** Recommended: no. Keep the Sprint challenge and offer an untimed route. Existing medal rules stay until this is settled.
2. **Does ∞ survive a mistake?** Recommended: yes. Only the learner removes it.
3. **Where do the world, rewards and stories live?** Recommended: keep all of them. Rewards go under **Mes décors**, places and stories under **Dialogues**.
4. **Show the working R/RR pilot?** Recommended: yes, in place of **Bientôt**.

The reel lock can wait without a decision. Leave it off.

## What was checked

| Check | Result |
|---|---|
| Files from before the archive move to Village 7 | 289 before, 336 now, none deleted. 41 older files differ. The sampled ones only gained an archive banner and adjusted links. |
| Village 7 rebuilt without the archive | Output identical, 212 plates. |
| Links in design-plan | 1,394 checked. Two failures, both an old prototype anchor in archive 04. Harmless. |
| Requirements from edition 10 to 7 | The correction rule was reworded and the 74a structure replaced with a stated reason. |
| Older features | Compared plate text with the archived 80-entry map, LEARNER, OLDER-FEATURES, open REVIEW items and app modules. |

**Not checked.** The app was not run and no phone was used. Images were not compared by pixel. Long historical documents were searched rather than read line by line. Tests tied to the old layout were not listed. The component library branch was not on GitHub at the time of this review.

## Documentation changes

- [DESIGN](../DESIGN.md) and the [F guide](../areas/F.md) now point to pinned Village 7.
- [REDESIGN](../REDESIGN.md), [UI-BOARD](../UI-BOARD.md), [ACTION-AUDIT](../ACTION-AUDIT.md) and [SCREEN-AUDIT](../SCREEN-AUDIT.md) carry a dated note. Their findings and anchors remain.
- Three LEARNER lines carry a supersession note: navigation trial, small slips and blue.
- No file was moved or deleted. Undecided rules were left as they are.

`scripts/checkpoint.py --check` already fails on clean main because the test status is outdated. This branch leaves that status log alone.
