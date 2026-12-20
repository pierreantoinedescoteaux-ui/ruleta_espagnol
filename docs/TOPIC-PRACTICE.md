# Topic practice and venue free play

**Voz 1.14.** The first three packs work offline. Home tiles under Phrases libres open a five-prompt round. Search *générateur* to jump to one. À trous accepts a spoken blank or sentence. Phrase entière hides the model. It checks reviewed forms and limited subject variants. Mots, De mémoire, Sprint and the book are adjacent. Lexique and search include the sets. The remainder describes the broader target. Arbitrary filters currently support word practice where available. They do not generate arbitrary sentences.

## Production recipe

1. Run `node scripts/subject.mjs "Course à pied" courir footing rythme carrera` or supply a new bilingual seed list. Inspect matched cards, target meanings, verbs, frames and dictionary leads separately. The local report includes dictionary provenance. Keep raw outputs outside the app. Use [context mining](CONTEXT-SOURCES.md) and the [level and topic audit](DATA-ENRICHMENT.md) to fill gaps.
2. Use the [draft and validation script](UNIT-DRAFTS.md) to prefill candidate groups and check coverage. Write reviewed French and Spanish slot pairs, aims, frame pairs and compatible replies in js/free-data.js. Each group needs at least four distinct choices. Use @ for a meaning and # for a conjugation. Supply the matching infinitive, tense and person. Include a non-conjugation model per group and at least two distinct supported verbs per pack. Check every variant for agreement, elision, temporal cues and plausible response.
3. Register the pack with a stable ID. Add the semantic family in js/taxonomy.js, reuse existing cards with their exact sense keys and add aliases where useful. Include a [topic object](IMAGES.md) in the offline list. Check global search, word-class filtering and existing history. Keep the home shortlist compact as the library grows.
4. Run `node tests/free-engine.test.mjs`, inspect examples(id) and run the mobile suite. Ritmo has 59 running cards across 12 aims, 36 emotion cards across eight aims and 39 café cards across eight aims. Some verbs overlap. Rotation weights the previous round, misses, new material and demonstrated recall. Each reply is a model response. Branching conversations remain a separate venue exercise.

## What the learner should be able to do

| Starting point | Experience |
|---|---|
| Search *émotions* | See one recognizable topic card with an illustration, a short title and the available word types. Start **Phrases** or **Mots** directly. Open the book to browse the whole group. Keep the list of individual words inside the topic. Global search shows a few destinations and allows direct verb tables. |
| Search *verbes émotions* or narrow the topic to verbs | Open the same topic with the filter applied. Keep active filters visible and easy to clear. Practise the selected subset. Return to the same filter, query and scroll position. |
| Browse a topic | Scroll a visual list, see what has been encountered, mark or unmark a word as already known, save it for later, hear it or open its translated example. Keep verb tables one tap away. |
| Finish a venue foundation such as Gym | Offer **Continuer en pratique libre** as a natural next step. Mix core and extra vocabulary in varied sentences and short exchanges. Preserve replay and open access, even before completing the foundation. |
| Encounter an unfamiliar tense anywhere | Try it now with compact help for that form, or jump to the corresponding family and tense to practise, then return to the same prompt. The learner can always carry on. |

Use the existing visual vocabulary of bold Colombian colors, reusable symbols and generous touch targets. Keep the book secondary and the first practice action obvious. Avoid a mandatory information page between search and practice. Most topics only need free play. Add a sequence later where skills build on each other, for example expressing increasingly nuanced feelings. An animal category can work well without a prescribed path.

## One catalog, many views

- Give each sense a stable identity shared across search, browsing, exercises, venues and review. Link related senses, lemmas and inflected forms. Do not merge identical spellings with different meanings or lose old save keys.
- Keep grammatical type independent of meaning. Use a family, a narrower category and optional subcategory plus multiple tags for situations or interests. A single topic can span nouns, verbs, adjectives and chunks. For example, *el miedo*, *temer* and *tener miedo* belong together. These are illustrative entries.
- Support combinations of topic, word class and context. Rank the matching group or filtered group before incidental mentions. Index French labels with accent tolerance and useful Spanish and English aliases. Distinguish countries (*pays*) from landscapes (*paysages*). Group aliases for the same concept. Preserve genuine narrower themes.
- Expand systematically across everyday life. Candidate families include people and relationships, feelings and opinions, body and health, food and cooking, countries and languages, travel and transport, housing and neighborhoods, time and routines, work and money, clothing, weather, nature and wildlife, arts and music, movement and sport. Grow from gaps in useful conversation and reviewed data. Do not hardcode one screen per example or publish empty groups.
- Prefer licensed, already categorized data. Audit Spanish sense coverage, Colombian usage, French glosses and reuse terms. Use scripts to propose mappings, identify duplicates, report sparse categories and flag uncertain senses. Keep source, license and attribution with imported data. Reuse [source research](REUSE.md) and [context candidates](CONTEXT-SOURCES.md). Check proper names separately because the earlier dictionary filter excluded them. Keep English when available.

## Repeatable subject workflow

Relieve varies the person, tense and a few complements around one verb per place. The running dialogue and goal use authored lines. Ritmo adds the following subject workflow alongside those lessons.

1. **Describe the scope.** A category such as Émotions groups meanings. A subject such as Course à pied links several categories and actions across places. A situation such as a café conversation draws on several subjects, social aims and roles. Overlap is intentional. Keep this as metadata behind existing search and practice routes.
2. **Mine and tag.** Give a script the subject, ES/FR aliases, optional English aliases and conversational aims. Reuse the catalog, dictionary and reviewed candidates from scripts/mine-contexts.py. Propose related words, multiword chunks, actions, typical questions, replies and collocations. Deduplicate by meaning and preserve sources. Flag gaps for bilingual review. Produce a core set and a substantial extension set that feed the book, search, Mots and Phrases together.
3. **Compose.** Define bilingual frames with typed slots. For running combine an invitation with a pace, distance, route, time or partner. For example, “¿Corremos a un ritmo suave?” pairs with “On court à une allure tranquille ?” Vary compatible pace descriptions as data. Count this as one pattern. Reuse planning, feelings, duration and preference language from earlier lessons.
4. **Converse.** Cover arranging a run, talking mid-run, changing pace, discussing habits and reconnecting afterwards. Include natural questions such as “¿Desde cuándo corres?” and “¿Cómo te encuentro en Strava?” Follow a reply about fatigue with a slower pace or a break. Rotate intentions as well as vocabulary. Keep free practice directly accessible beside the guided goal.
5. **Check coverage.** Report distinct senses by word class, conversational aims, compatible frames and follow-ups per aim, unsupported words and repeats across seeded sessions. Substituting adjectives alone cannot establish depth. Check that a new subject only needs reviewed data. Test the same generator for an emotion and a café chat beyond ordering.

For every variable verb, check evidence for that family and tense and the specific irregular form. Recommend the matching lesson if weak or unseen. Allow learning it inline instead. Resume the same exchange after a detour. Apply the support rule below without blocking new language.

## Shared practice engine

Categories, subjects and venues supply a pool of eligible senses and an optional context. Keep the same selection, feedback, history and return behavior across all entries. No paid or live AI dependency.

**Mots.** Start unfamiliar words with support, such as multiple choice. Allow a spoken Spanish answer even when choices are visible, alongside tapping. As recall improves, hide the answer and ask for speech or typing. Allow reveal, retry and a return to choices. Keep voice optional. A failed transcript alone should never count as a language error. Keep timed drills optional for familiar words.

**Phrases.** Generate varied, meaningful Spanish sentences with French prompts and translations using reviewed bilingual frames and compatible vocabulary. Vary person, tense, complements and conversational follow-ups. Show a short gloss for a new supporting word so one unknown does not obscure the target skill. If the word is the target, teach it first or offer help and distinguish assisted attempts.

- With a topic, anchor each prompt in the selected meaning and respect the target word class. Permit natural supporting words outside the filter. A verb round should ask for a verb, even if the sentence also includes a noun.
- With a venue, keep the setting plausible while exploring adjacent topics. For example, go from choosing a run to how someone feels after training or suggesting a quieter route. Avoid a stock question repeated at every venue. Prioritize talking with people alongside practical tasks.
- Match semantic roles, verb complements, prepositions, gender, number, person and temporal cues before filling slots. Validate the French and Spanish together. For instance, *Ayer sentí miedo* and *Mañana hablaré con mi amiga* illustrate different time cues. Never apply a tense mechanically to a fixed expression.
- Rotate recently used frames and words, vary difficulty and include fresh vocabulary throughout. Keep a mix of weak, familiar and unseen words. Do not restrict generation to known items. If a filter is sparse, use a reviewed translated example or a supported single-word exercise and report the gap. Avoid fabricated distractors or silently dropping the filter.

## What to remember on the device

| Evidence | Meaning and behavior |
|---|---|
| Encountered | Track actual exposure to a sense, including mapped words inside sentences, separately from quiz scores. Loading the catalog or prefetching a question is insufficient. Show a subtle marker in the book. |
| Learner says “I know this” | Reversible, even before the app has presented the word. Independent of exposure, favorites and demonstrated recall. A check or thumb is a possible control. |
| Word practice | Distinguish recognition, assisted answers, misses and unaided recall. Use these to adjust support and delayed review. A choice alone does not establish recall. |
| Grammar exposure | Distinguish opening a table or studying a lesson from producing a correct form. Record tense and family across grammar, topic and venue practice. |
| Grammar performance | Estimate support needs by regular family × tense, using evidence across different verbs and persons. Retain exception evidence for the individual form. Avoid counting a revealed answer, repeated guess or ambiguous transcript as independent success. |

Use small optional records keyed to stable IDs in the existing local save. Keep old exports readable and include new state in backup and restore. Avoid raw speech or per-sentence logs. Unknown history stays unknown. Do not infer an encounter from a star or mastery from visiting a page.

**Support rule.** For new or weak patterns, offer the exact verb, a brief French explanation and a direct route to an appropriate drill. Keep a clear option to stay. For a familiar regular pattern, default to the infinitive, meaning and table icon. Keep unusual forms accessible even for strong families. Success with present *-ar* does not imply future *-ar*. Success in several contexts can reduce hints without completing a grammar gate. Conversely, a passed gate should not suppress help after repeated misses.

**Still to calibrate.** The learner's 30% and 70% examples illustrate different support levels. They are not cutoffs. Decide how much evidence is sufficient, how to weight recent results, whether to show a percentage and how to handle optional confidence levels after testing. Avoid a misleading score from a single answer. Preserve manual help at every level.

## Regression checks and further coverage

1. **Audit and connect data.** In the 1.10.1 audit, `js/taxonomy.js` derives 82 overlapping groups from 281 cards. The Émotions tag has eight cards across four word types. The narrower Sentiments category has two. `verbes émotions` returns individual words. Reuse the filtered search available since 1.10.2. Test accents, synonyms, mixed types, sparse filters and navigation back.
2. **Separate learning signals.** Reuse `js/stars.js` identities and `js/review.js` scheduling. Its “seen” event schedules recall and cannot represent all exposure. `js/store.js` holds self-grades per form. `js/lesson.js` already fades help using course progress or ratings. Keep recent objective evidence distinct. Test legacy saves, restored backups, marking an unseen word and undoing the mark.
3. **Exercise all three scopes with one generator.** Pilot Course à pied, then Émotions and a café conversation. Extend `js/situations.js` beyond one anchor verb per venue. Reuse the existing conjugator, quiz, recall, voice and dialogue controls. Check that changing the topic changes the targets, repeat rounds vary, and every generated combination makes sense. Review Spanish and French manually alongside deterministic tests.
4. **Test transfer and interruptions.** Start with an unfamiliar future form in a situation. Try the help and drill routes, then resume without losing the question or reopening the mic. Demonstrate a regular pattern across verbs, verify that help recedes in both routes, then try an exception and a different tense. Confirm unseen words still appear. Test offline and run a [simulated learner review](PLAYTEST.md) before broadening coverage.
