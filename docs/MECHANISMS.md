# How Ruleta chooses the next exercise

## Curriculum placement · 1.76.0

[Placement rules and estimates](CURRICULUM-PLACEMENT.md) decide when a new card appears and where a new unit belongs. Existing book snapshots, exercise scores and medals remain independent. Every release checks all map stops and all topic tiers.

## Optional travel · 1.75.0

[La chiva](TOUR.md) reads the same XP earned during practice. Lifetime XP unlocks paint. New XP moves the bus with no spending. The first souvenir takes 15 new XP, the next ones 40 apiece. Six stops unlock a night tour. A cosmetic choice cannot change a lesson, score or recall interval. The [projection](../js/tour.js) and [display](../js/chiva.js) are independent.

## Grammar on the path · 1.74.0

[Shared rule decisions](GRAMMAR-PATH.md) use the same pace band as word learning. Five independent attempts form the moving window. Aided work cannot establish recall. The second conversation requires an earlier independent response on a prior day. [Rule bookmarks](../js/rule-session.js) store references to the actual remaining questions. The map, home and practice hub read the same evidence.

## One decision at a time · 1.73.0

[Marking](ONE-CONTROL.md) reuses existing evidence and one sequence. Groups preserve individual exceptions. A filtered row can stay on screen briefly after its score updates so another tap still changes the same word. Binary choices, independent commands and the review of a bulk change keep their own semantics.

[Grammar](GRAMMAR-PRACTICE.md#second-learner-walkthrough--1730) can now move to a wider gap after three strong early responses, then a reviewed exchange. The bonus has its own evidence, and stops appearing automatically on independent success. Replaying it manually is possible from the lesson sheet. [Vocabulary coverage](LEXICAL-REUSE.md) counts active meaning pairs and direct grammar targets separately from spellings found incidentally.

## Grammar and sentence choices · 1.72.0

[Grammar in context](GRAMMAR-PRACTICE.md) uses the same pace bounds as the vocabulary flow. A five-judgment window belongs to the individual pattern. The extra help after two early misses operates only while that window is filling. A model, choices, voluntary hints or automatic assistance cannot count as evidence of independent recall. A later retry without help can. The wider prompt hides a short phrase. Showing choices restores the shorter span for that exercise.

[Supporting words](CONTEXT-PRIORITY.md) can break a tie between legal prompts. Weakness never justifies changing the intended answer, subject, saved dialogue branch or sentence difficulty. The [lexical batch](LEXICAL-LIFT.md) uses the ordinary flow. Its three checks for recognition, retrieval and sentence work apply to each meaning independently.

## Review settings · 1.71.0

[Learning policy](../js/learning-policy.js) validates all panel values on load and restore. [Settings](../js/learning-settings.js) owns the single panel shared with the lesson menu. [Examples and scheduling boundaries](LEARNING-CONTROLS.md) cover presets, retry distance, selection, check marks, doubling and optional retirement. New word-review fields are step for the extended interval and streak for consecutive due successes. Only the former can inherit an old level. Infinity is represented by Number.MAX_SAFE_INTEGER in knownDue on a mastered placement so 1.70 can still read the evidence. A real lapse clears it.

## Review rotation and diagnosis · 1.70.0

[Word lessons](../js/word-lesson.js) rotate persistent errors by last attempt and [Mots](../js/word-home.js) can offer another tier after two recent misses. [Review selection](../js/practice-plan.js) accepts deadlines for adaptive and guided vocabulary. Other consumers retain their existing priorities. [Answer parts](../js/answer-parts.js) resolve unambiguous inflected example slots, while separate word and form records handle the corrections. [Reproduce the trials](LEARNING-TRIALS.md) before changing priorities. [Review examples](DIAGNOSIS.md) when expanding contexts.

## Vocabulary placement · 1.69.0

[Mes acquis](WORD-START.md) groups the existing Mes mots inventory by unit, collection and grammatical type. [Draft decisions](../js/word-start.js) share the bilingual key. A group can raise marks, individual edits take priority and reset returns to saved values. [Saving](../js/memory.js) uses the existing reversible checkmarks. [Review scheduling](../js/review.js) derives an indefinite delay for paused ✓✓ marks without overwriting dates. Real mistakes can reopen practice. [Home](../js/next-step.js) checks the guided pool before proposing a finished group. Inline checks on an introduction and verb self-placement have distinct controls.

## Choosing verb lessons · 1.68.0

[Mes acquis](VERB-CATCHUP.md) stores existing skill IDs in the optional settings array `familiarSkills`. The [drill planner](../js/drill.js) filters these IDs from automatic offers. An unresolved grade below 3 keeps the relevant skill eligible, even when a different verb demonstrates the same ending. A real attempt still belongs to verb, tense and person. A bookmarked round takes precedence. Manual replay, delayed review, measured dialogue readiness and the vocabulary checkmarks keep their own evidence.

## Learning words · 1.67.0

[Apprendre](WORD-LESSONS.md) draws up to four meanings from one selection. The preview uses [three targets](WORD-LESSONS.md#recall-settings--1670). A checked word with a positive target keeps a verification flag until enough independent answers, a miss, help or a change in placement. Score only actual answers. The library keeps ordinary placement. Apart from this optional flag, lesson selection reuses the existing progress records. Quiz speed uses the existing multiplier. Spaced review, goal credit and recall streaks still have distinct jobs. Two independent productions are the typical minimum for a new target, followed by a contextual check where available. A real mistake clears the run, an assisted answer cannot advance it and a skipped card can return. The original session cap stays in effect.

## One answer, one meaning · 1.64.0

- **Independent production.** Count an identified meaning at most once per reply, even when it is both the named target and part of a sentence. The same answer can still teach several meanings. Three unaided successes in any mix of word and sentence production normally give three days of rest. Three of each give seven. A longer scheduled interval still wins. A real lapse reopens practice. Seeing the answer, selecting a choice or using a hint cannot build that independent run.
- **Selection.** Automatic queues consult the current bilingual meaning, its due date and any reviewed components. Each linked component must be strong enough (60% or above, or previously practised for a measurement), without an unresolved lapse. The original phrase and any favourite are preserved. Learners can still explicitly replay an exhausted selection. A known word can occur in a different exercise as supporting language.
- **Verb attribution.** Check the requested paradigm and regularized forms before matching a complete substitute at the same tense and person. A different identifiable verb in a French recall prompt can schedule the intended meaning. A supplied infinitive, ambiguous form, equivalent translation or overlapping French gloss cannot establish a forgotten word. A strict prompt can still require another try. The same verb in a wrong person or tense still tests the form. With no clear slot, avoid inventing a substitution.
- **Personal contrasts.** Keep up to 32 distinct ordered pairs of bilingual keys in the local profile, without storing an answer transcript. The most recent eligible pair wins within the current filters. A resting neighbour can illustrate the contrast. It cannot become a target until due. Three independent successes on the intended meaning retire its pair history. Older profiles start empty. Standard lookalikes remain available without personal pairs.

See [coverage and exceptions](PRACTICE-AUDIT.md) and [repeatable cases](../tests/practice-audit.test.mjs).

## Similar words and mixed recall · 1.62.0

[Spelling groups](WORDS.md#how-lookalikes-work) use a local substring index and bounded edit distance over eligible bilingual cards. Scoring, manual placement, discovery and hints retain their original keys. A wrong answer affects the target only. The selected alternative gets no proficiency event from that mistake.

Two direct recalls and one correctly attributed sentence or dialogue use now qualify for the same three-day break as three direct recalls. Three of each still extend the break to seven days. A choice can move a learner to recall without earning a production. Adaptive review rechecks queued items, looks for other words before a fresh retention check and caps short rounds to available work. An explicit filtered retry stays available in Mes mots.

## Learning goals · 1.61.0

[Counting and pace](GOALS.md) use shared word identities, current library membership and cumulative first successes in course objectives. No answer history is synthesized when upgrading. Keep the activity counter, streak and proficiency separate. [Edge cases](../tests/learning-goals.test.mjs).

## Daily routes · 1.60.0

- **Accueil** resumes a supported goal. A new learner starts with subject pronouns, question words, numbers and time. **Mots** chooses the earliest available tier across topics in path order. A chosen theme takes priority while it has fresh words. **Parler** offers up to four quick topics, prioritizing recent visits. **Toutes les situations** uses the full list of playable conversation topics.
- **Mes mots** opens on seen words. Expressions remain accessible through Format. For browsing, ✓ includes, × excludes and a third tap clears. Combine inclusions in a filter with OR, apply exclusions as vetoes and intersect different filters. Practice checkboxes remain positive selections. Neither verb meaning placement nor infinitive review grants a tense medal.
- **Time expressions** use the exact bilingual construction. *A la una* and *a las ocho* share an appointment pattern, with *uno* and *ocho* scored independently. *Es la una* and *son las ocho* use a separate telling-time pattern. Keep the singular article and plural agreement. The [clock checks](../tests/time-parts.test.mjs) include mismatched glosses and private examples. These rules bring the number of decomposable catalogue entries to 146. Generated combinations are test cases, not new cards.
- **Feedback** reads a single advance preference. At the default three seconds, a preview allows five seconds for one card through eight seconds for four. Express speed can shorten the feedback delay. Automatic transitions between stages take three to five seconds. Manual mode disables all those timers. Looking up a word, hearing playback or viewing a correction gives the learner time. Do not submit an answer or select an optional next activity by timeout.
- **Follow-ups** use evidence from the round. Prioritize unresolved targets. A missed infinitive can open meaning practice. Correct unaided forms with matching examples can lead to sentences. A successful verb meaning can lead to conjugation. Only offer a topic conversation if that subject has one. See [journeys](JOURNEYS.md) and the [transfer tests](../tests/journeys.test.mjs).

## Shared proficiency · 1.59.0

| What happened | What changes |
|---|---|
| Saw a word, received help, recognized it | 10%, 20% or 30% respectively, as a floor for weaker words. Re-reading alone never earns production credit. |
| Supplied the word correctly in a sentence | 35%, 60%, then 85% from contextual evidence alone. Count the same meaning once per answer. Exclude words revealed by hints and the partner’s lines. |
| Produced the word independently | The first due recall reaches 75%. Three direct successes can reach 90%. Combined evidence can reach 100%. Early repeats cannot create extra spaced review days. |
| Three independent successes in total (updated in 1.62) | A three-day break. Three in both channels extends it to seven days. Keep a later due date if one already exists. Misses or direct help end the break. |
| ✓ or ✓✓ | At least 60% with a three-day check or 100% with a 30-day check. Undo on the open sheet or remove the placement later. Preserve attempts. A first lapse brings a placed word back. Two misses by default bring it back to choices. |
| A review becomes due | Red indicates a missed or due item. The score stays steady until new evidence. Yellow means seen, turquoise recalled, green established, grey unseen. Sprint requires its own unassisted recall. |

**Mots** offers a quiz and memory practice for new words from one theme at a time. Start at the first remaining tier in path order. **Parcours guidé** resumes a guided batch or begins the normal progression. **Réviser mes mots** draws on seen vocabulary. Manual review is available even when every word is resting. In **Réglages → Apprentissage et rappels → Nouveautés et révisions**, 0% takes only new targets while available. 10% aims for one review in a normal eight-item pass. The default stays at 25%. Weak results can increase reviews on nonzero settings.

**Voir le lexique** has separate filters for the score, placement, progress, frequency, part of speech, unit, domain, theme, gender, format and collection. Combine alternatives within one filter and intersect different filters. Selecting all includes matching pages below the fold. Rule prompts retain their own control.

**Combinations.** At launch, 135 reviewed bilingual cards refer to 179 distinct component meanings. The estimated score is the weakest component if stronger than the phrase’s own history. A reviewed phrase can leave discovery once each component reaches 60%. Recognized quantities keep the earlier shortcut. An active miss on either component prevents that shortcut. Work through an example in [the regression cases](../tests/strength.test.mjs). A different French meaning or private card cannot inherit a match by spelling alone. No past transcript is inferred.

**French verb cues.** A different known verb in the requested person and tense sends the infinitive to vocabulary review. A wrong form of the target affects its conjugation. Ask the learner about unclear errors. Giving the infinitive lets the learner practise the ending separately. Existing grades lack a reliable cause and remain unchanged.

## Targeted practice · 1.57.0

- **✓ Assez bien** keeps the three-day placement below. **✓✓ Maîtrisé** gives a personal placement of 100% with a check in 30 calendar days. The latter can finish Bronze. Later tiers retain their independent practice requirements. Tap the same mark again to undo it or the other mark to switch. Neither click writes a successful recall or earns XP. Earned medals stay in place.
- A correct target in an otherwise wrong sentence can advance a unit. For *¿Cuándo vuelves a Cali?*, a clear error in *vuelves* goes to *volver*, present, *tú*. On an ambiguous substitution the learner can mark the differing part for review. A direct French prompt hint makes that meaning assisted. Revealing dialogue choices or resuming a previously assisted dialogue turn protects the entire reply. Grey dots open a dictionary search.
- Three independent word recalls plus three correct uses in context rest a meaning for seven days or until its later scheduled review. Store at most three per counter, once per answer. A real miss or direct help clears the runs. A practice hint cannot create a success. Active targets leave guided acquisition while other targets remain. Deliberate review can still reach them.
- Below the lower pace threshold, default 60%, prioritize review. In a dialogue, prioritize repair on an actual miss. An assisted replay does not undo an existing unlock. The cumulative scenario score measures progress over time. A normal guided group uses its own 80% recognition and 75% recall thresholds. The first repair can advance automatically. A single-word follow-up after repeated errors waits for input or a deliberate skip. It adds no separate scored turn.
- The map uses saved membership. A partial topic displays the number seen over its current cumulative tier total. The existing numeral is the earned medal. Partial grammar progress uses the verb cell percentage.

## Familiar words and discovery · 1.56.1 baseline

- **Je connais** (now ✓ Assez bien) sets provisional strength to 60% for a new meaning. Opening or ticking a word never earns XP, a medal, or Sprint eligibility. The first check is scheduled for the start of the third following calendar day. A later earned date or an outstanding lapse takes priority. Untick to undo placement. Actual study evidence stays.
- A first genuine lapse on a self-placed word brings it back for recall at 40%. At the configured miss threshold (default two), return to choices. Placement follows the meaning across topics. Guided passes drop unattempted familiar words without adding them to the correct count. Explicit practice can still target familiar words.
- **⚡ Nouveaux mots** in a subject book or Mes mots filters the current selection down to unintroduced meanings. Take at most the session length, show up to four with French prompts together and use Quiz or De mémoire. The next batch rechecks eligibility. Keep the guided bookmark. Words actually presented are seen even if the learner leaves early.
- The multiplier changes the delay after a correct answer only. Start each run at ×1, add 0.25 on success up to ×4, subtract 0.5 on failure down to ×1. A three-second delay becomes 0.75 seconds at ×4. Leave preview time, speech, manual advance and mistakes at their usual settings. No accelerated delay below 0.5 seconds. The usual input rules and word scoring apply.

**Ritmo 1.45.0** · [Try these changes](REVIEW.md#third-phone-review--ritmo-1440) · [Product checks](FEATURES.md)

## Selecting and resuming

Choose several items in a practice filter. Two tenses mean either tense. Adding a family filter restricts both tenses to that family. Related endings share a column only when the complete regular pattern matches. Each family still has its own progress.

In regular Roulette and focused verb rounds, Home can resume the latest unfinished round. Automatic grades save at feedback. Manual self-ratings save when selected. The bookmark records form IDs, assistance, grades and the remaining draw, without your text or audio. Starting another activity can replace this bookmark. Special return trips, course and map lessons, mistake lists and custom sets keep graded progress but use their own navigation.

## Learn or review

**Apprendre** starts a guided batch. **Reprendre** gives priority to that batch over a manual visit to a harder dialogue. A manually opened scene has its own saved turn. Selecting the recommended next vocabulary tier after completing a conversation can start guided learning when no unfinished guided session exists.

**Réviser** chooses the exercise per meaning. An explicit exercise selection takes precedence. A deliberate memory-only test or timed Sprint keeps its own format.

| Evidence | Default next step |
|---|---|
| Unfamiliar meaning | Show the bilingual pair, hide it and ask from French. |
| Fragile word | Offer choices. One independent recognition can unlock recall but adds zero recall days. |
| Previously recalled word | Ask from memory. One real error raises priority. Two bring back choices. Help and a missing acute accent do not count as two mistakes. |
| Two successful recall intervals | Use a sentence when a suitable model exists. A same-day repeat cannot add another interval. Fall back to word recall if needed. |
| One clearly missed content word twice | Offer an isolated retry with audio if the meaning is unambiguous. This cannot clear the phrase’s scheduled review or earn mastery. |

**Preview 1.49.1.** In mixed review, a missed card may return after two intervening questions. At most every other turn can be an inserted retry. If that card is already next, the ordinary turn suffices. An incidental mention still needs teaching. With no familiar cards or new intake turned off, reserve words cannot replace the selected collection. In Objectifs, an immediate retry after revealing a model keeps its assisted status. [Boundary checks](EDGE-CASES.md) cover this distinction.

Under **Réglages → Pratique → Révision adaptative**, set recognition to 1–3 successes, fallback to 2–4 mistakes, sentences to 1–3 intervals or off, and the threshold for new words to 40%, 60%, 80% or off. The thresholds are starting assumptions for testing.

In unfiltered **Mémoire**, 60 out of 100 words ready for recall is enough to introduce others. At ×1, aim for four new words per ten prompts. With at least a quarter of familiar words flagged, halve that intake. With at least half flagged, pause additions. If a collection has fewer eligible items, availability limits the mix. The book and filtered reviews keep their own pools.

The multiplier expresses a target relative to four new words per ten turns. The usual steps are ×0.5, ×1, ×1.75 and ×2.5. A guided batch retains its members. **Annuler** restores the prior pace. With the standard 60–80% range, the first upward change needs five counted attempts and over 80% correct, with room to add words. Below 60%, another failed retry can slow the pace.

## Targeted verb returns

When at least 60% of the persons in each chosen skill reach 60 points, a return lesson can concentrate on remaining forms, due items and a check on a less-practised person. Single-family transfer to French cues can still require a pass through all five persons. A second failure on a person in the same pattern reopens the table during ordinary drills. The placement test remains independent.

For regular *nosotros*, compare *hablamos / hablamos*, *comemos / comimos* and *vivimos / vivimos* for present and completed past. In the future, attach *-emos* to the infinitive. Shared endings simplify the comparison without merging the separate skills.

## One worked example

At **Réglages → Pratique → Questions par série → 15**, a guided pass through **Course à pied** takes up to eight meanings. With six new words and two reviews you see the new ones in groups of four and two. The Spanish model disappears before the French question. Seven of eight correct choices meet the default 80% threshold. The same eight then appear from memory. Six independent recalls reach 75%. A compatible exchange or sentence follows. A dialogue ends with a choice.

A test of recognition tells us what you have seen. A successful guess cannot establish independent recall. Asking for help keeps the example open and changes the evidence recorded for that turn.

## What decides each step?

| Decision | Rule in this trial | Where to change it |
|---|---|---|
| Length | A standard round stops at its cap or its available pool. Caps of 5, 10, 15, 20 and 30 correspond to 4, 6, 8, 10 and 15 meanings per guided stage. A guided pass can exceed the number of questions in a standalone round. Explicit saved choices persist. | Pratique → Questions par série |
| New or review | At the normal pace, start with a quarter for review. Below 80% last time or with at least a quarter of familiar words weak, aim for at least half review. Below 60% or with half weak, aim for three quarters. Count at least four familiar words in the denominator to avoid overreacting to one miss. Fill from the available pool without duplicates. | Apprentissage et rappels → Nouveautés et révisions |
| Which review | Prioritize weak items, scheduled reviews and low strength. Add slight variation. By default every fifth review makes room for a stronger item if available. For instance, a mixed review of 15 forms can include three retention checks. | Apprentissage et rappels → Nouveautés et révisions |
| Moving on | Compare choices and independent recall with separate targets. Below target, offer a focused retry. If still below, wait for a decision. A weak result highlights review. | Apprentissage et rappels → Passage au rappel et aux phrases |
| Speed | Separate from promotion. With the usual 60–80% band, a strong run can raise novelty. A poor run gets a second chance before slowing. Use **Annuler** to override. The pace control affects subsequent draws. | Apprentissage et rappels → Passage au rappel et aux phrases |
| Verb practice | Learn a pattern by tense and person. A regular person transfers within the family. An exceptional form needs its own evidence. Mix in regular contrasts, normally one in three. | Pratique → Formes régulières parmi les exceptions |
| First verb round | Cap an unseen single-tense lesson at the smaller of 10 and your usual length. For a named verb, check that verb and tense. For a family lesson, check the family and tense. A mixed selection with familiar skills uses your usual length. | Pratique → Nouveau temps |
| Verb assistance | A correct answer after opening Tableau earns 2 XP, or 4 after an ordinary hint. A new supported form starts at 10% for that person. Repeating with help adds no recall days and preserves prior independent evidence. | Open Tableau or Indice on the current prompt |
| Verb progression | Try all 15 regular forms. At 14 independent answers, move on and retain the missed form for review. Normal drills suggest progression from 80% independent target answers. Prioritize the present, completed past and near future. A later day confirms retention. | Verbes → Tableau et test de niveau → Test de niveau |
| Similar choices | Prefer plausible grammatical and semantic peers as familiarity grows. Remove duplicates and known equivalent answers. A shorter safe list is possible. | Automatic in compatible word exercises and Sprint |
| Conversation | Filter for compatible levels, meanings, grammar and context first. Suggest an unfinished or weak scenario, then weight eligible meanings inside it. Use a short introduction for supported unfamiliar terms. | Topic → Dialogues |
| Corrections | Credit identifiable parts separately. A light correction has a smaller impact than a real miss. An uncertain interpretation can be corrected by the learner. A single known noun cannot prove the conjugation beside it. | Feedback after a sentence |

## What is shared

Guided word review, mixed verb review and the single scenario suggestion use the same ranking function. Each supplies its own eligible pool, due dates and evidence. A single suggestion has no fifth position. Timed Sprint, placement tests, explicitly selected exercises and authored dialogue turns retain their own constraints. The regular assessment always covers three families and five persons regardless of round length.

Future tuning should compare same-day accuracy with later independent recall. Keep new vocabulary, reviewing a word and transferring a grammar pattern separate when measuring success.
