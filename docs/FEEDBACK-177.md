# Finishing a unit · plan and verification

[Difficulty flags in 1.77.1](#difficulty-flags--1771) supersede the original manual-only behavior.

Start from 1.76.0 (35596c3). Preserve saved tiers, XP, learning history and explicit review. Keep the first action relevant to the learner’s starting point.

| Case | Observation | Outcome to verify |
|---|---|---|
| 01 | Two bars above “Avant le dialogue” | One progress bar by default, saved itinerary intact |
| 02 | Four choices after an error | Editable default per word, one main action, accent and typo boundaries |
| 03 | A watch recalled in a sentence | Global recall credit only for independently retrieved words, excluding lookups |
| 04 | Zapatos for tenis | Retain the concept and distinguish exact production, exclude tennis the sport |
| 05 | Purple is hard to retain | Reversible delayed recall without an immediate drill, respect ∞ |
| 06 | Score hides mistakes | Reveal and collapse real misses, including a perfect round |
| 07 | Colours finished, nowhere to go | Medal transition, visible rim, path vs chosen unit, sensible Back |
| 08 | Uno and cuatro repeat at 70% | Reconcile old progress, refill after marks, skip mastered tiers |
| 09 | 19/20 and all seen | Distinguish exposure from attainment, match across views |
| 10 | Six questions at ×1.75 | Configurable length, speed expands rotation, progress per word |
| 11 | No and quiero hidden behind counts | Direct, actionable preparation with separate form evidence |
| 12 | Comparer blocks improvised dialogue | Smooth comparison and editable judgment |
| 13 | Endless time dialogues, then unavailable | Bounded guided session and accurate replay availability |
| 14 | Choisir un itinéraire looks like a dialogue | Distinguish related vocabulary, situations and playable conversations |

Verify with focused regression cases, independent learner review, phone-sized journeys and an upgrade of a synthetic saved profile. Correct review findings before release. Check actual dialogue coverage separately from the number of words in a unit.

## What changed

- The bus and extra XP lane are hidden until **Réglages → Pratique → Afficher la chiva** is enabled. City progress and souvenirs stay saved.
- **Questions par série** in the same section now sets the guided question budget. Previously a separate helper shrank 10 questions to 6 and 15 to 8. The new default is 15. A short review or an exhausted book can still finish early. The multiplier increases the intake of different words, with four or fewer per preview. It does not speed up audio. A word can be ready for sentences while a newer word is still at multiple choice. A custom one-mode drill stays in its chosen mode.
- Use ✓, ✓✓ or ∞ in a preview to move on. When the current level is mostly familiar, the learner can choose another stop. Bronze requires coverage of the level and sufficient progress on 80% of its entries. An unblocked 60% word can contribute. The stricter mastered count is separate. A new level on a saved profile does not invent successful practice days.
- For unaided French to Spanish recall, give credit for identifiable supporting meanings even in an imperfect sentence. Looking up a term excludes that term. Editable defaults distinguish a small slip from a word to review. One confirmation applies the choices. A spoken improvised answer can be compared automatically. The learner still decides about unrecognized variants.
- An approved alternative can satisfy a meaning for ordinary practice while the exact target remains unproduced. For example, *zapatos* can work for a footwear cue about *tenis*. The sporting sense does not qualify. This relies on reviewed prompts and compatible phrases. Do not extend by similarity alone.
- Tap a score to reveal mistakes. Tap **Difficile pour moi** there or in a word entry to request a delayed memory check. The default is three days, adjustable in **Réglages → Apprentissage et rappels → Espacer les révisions**. Changing the flag leaves the proficiency score alone. ∞ pauses reminders.
- Map and Home continuation favour the next stop. A manually selected book favours its next level. Both keep alternatives within reach. Guided dialogue suggestions stop after two exchanges. Additional play remains voluntary.

## What can be practised

Run `node scripts/audit-dialogues.mjs` to compare the book listing and the playable modes. Of 63 main topics, 21 have dialogue, including 15 at all three levels. The other six have Bronze only. There are 25 Bronze, 20 Silver and 17 Gold entries. One topic can contain several entries. Some filtered books expose the same material. Do not add them to the topic count.

In 24 generated runs per entry (1,488 samples), the learner averaged 2.8, 3.7 and 5.1 replies by tier. The corresponding means for **Heure et durée** were 2.6, 5.2 and 7.4. Reply length alone did not increase reliably. Shared patterns work with compatible vocabulary roles, agreement and sufficient choices. An unrelated book still needs content work. **Choisir un itinéraire** is a four-entry vocabulary list. Its link is now labelled as related vocabulary.

<details>
<summary>Dialogue entries by book</summary>

| Book | Bronze | Argent | Or |
|---|---:|---:|---:|
| Au restaurant | 1 | 1 | 1 |
| Dans les transports | 1 | 1 | 1 |
| Une soirée salsa à Cali | 1 | 1 | 1 |
| Au café à Cartagena | 1 | 1 | 1 |
| À la salle de sport | 1 | 2 | 1 |
| Animaux de Colombie | 1 | 1 | 1 |
| Course à pied | 2 | 3 | 2 |
| Émotions | 2 | 1 | 1 |
| Au café | 3 | 3 | 2 |
| Heure et durée | 1 | 1 | 1 |
| Nombres et quantités | 1 | 1 | 1 |
| Mon quartier et mes proches | 1 | 1 | 1 |
| Randonnée en groupe | 1 | 1 | 1 |
| Faire connaissance à Cali | 1 | 1 | 1 |
| Au marché | 1 | 1 | 1 |
| À la pharmacie | 1 | 0 | 0 |
| Un sentier fermé | 1 | 0 | 0 |
| Monter un projet | 1 | 0 | 0 |
| Objets perdus | 1 | 0 | 0 |
| Visite guidée | 1 | 0 | 0 |
| Dépannage Internet | 1 | 0 | 0 |

</details>

## Review and regression cases

Two independent agents reviewed the first draft. One exercised synthetic mobile profiles and compared sixteen watch sentences with and without help. The other reviewed saved profiles, stage transitions and phone-sized screens. Their findings led to fixes for inconsistent slip attribution, an overdue difficult synonym, a stale recall label, a blocked upper tier, missing day requirements, resuming a finished five-question round after switching to thirty, and duplicate difficulty toggles. The integration audit also caught a missing French lookup for *turistas* in a newly available dialogue.

[Phone checks R211–215](REVIEW.md#practice-flow--1770) cover the remaining learner judgment. [Automated outcomes](TEST-STATUS.md) include the reusable regressions. Browser simulations cannot establish whether the chosen spacing works for a particular learner over several weeks.

The [initial integration run](test-runs/2026-12-27T170034Z-full.md) had three failures. The medal needed the existing pause and reward hook. The legacy-backup test still expected the bus to be visible and the test for expanded verb entries lacked the new difficulty button. Rechecked all three after the fixes.

A synthetic installation upgraded from 1.76 to 1.77 with a Silver medal, tier assignments, XP, a roof pin, previous recall and a three-day streak. Tested offline launch and a real answer toward the daily goal, the transition to independent recall after the old quiz, optional chiva, placement exceptions, a mixed verb lesson, grammar resume and all 23 grammar map links.

The [final full run](test-runs/2026-12-27T172436Z-full.md) passed 165 code suites and 104 mobile browser journeys on app revision `5cf283e`. If a release regression requires recovery, retain the current learner data, use the last working application sources from `35596c3` as a reference, check compatibility of the new evidence fields and publish a fresh cache version after verification. Never clear device storage as an update step.

## Difficulty flags · 1.77.1

The first release assumed people would revisit every difficult word to remove its reminder. Now a tap on the flag toggles extra memory practice in an expanded entry or a supported session summary. Hold to see the interval and progress. The flag overrides automatic suppression of familiar combinations, but ∞ still pauses it.

The interval and removal threshold are distinct. Both live in **Réglages → Apprentissage et rappels → Espacer les révisions**. The default interval is three days. The default threshold is three successful scheduled productions of the target. Choose two, five or manual removal if that works better. An early retry, a choice, a passive mention or an accepted alternative for the target cannot complete a scheduled check of its exact form. An error or lookup on the target restarts the count. Those rules concern the extra reminder. Normal learning evidence remains separate. Existing flagged words start with zero qualifying recalls because earlier versions did not count these.

A synthetic upgrade preserved the prior flag, five-day preference, streak, XP and Silver medal. Mobile Chromium verified touch and hold, tapping, offline reload and removal. Automated date changes exercise the scheduler. Only real follow-up can establish retention.

## How far synonym grading extends

The [encoder experiment](CONCEPT-PILOT.md) tested multilingual representations, including NLLB. The offline [discovery index](DISCOVERY.md) used E5 and bilingual WordNet candidates on an older snapshot. The current grader uses [reviewed bilingual prompts and sentence frames](../js/phrase-variants.js). Across 2,520 built-in cards, 161 had at least one different Spanish response from `variants(card.es,card.fr)`. All 304 card and response pairs passed `assessTurn` in recall mode. This counts alternatives for card prompts, including phrases. It does not measure dialogue coverage, real-world synonym recall or the linguistic precision of the underlying list. Keep tests for changed facts and different meanings alongside the accepted cases.
