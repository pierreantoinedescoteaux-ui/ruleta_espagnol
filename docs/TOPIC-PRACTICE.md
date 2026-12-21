# Topic practice and venue free play

## Brújula 1.20 • nested categories

Search *birds* or open Animaux de Colombie and select Oiseaux. The same reviewed senses supply all three levels, Libre and the book. Children share the parent's artwork. The child gets its own completion history. Recall of a word follows it everywhere. Search *conversation oiseaux* or *conversation durée* for a direct exchange.

The 142 lists include categories, tags, word classes and families. They overlap. All have sentence practice. 94 have more prompts than cards and nine inherit at least one reviewed dialogue role. A single reviewed example is a useful starting point but will repeat. One-card sets use production when choices would reveal the answer. A three-day route remains available where a timed or four-mode shortcut cannot be offered.

## Encuentro 1.19 • shared conversations

Search *conversation gym*, *conversation café*, *conversation salsa* or *conversation animaux*. Start **Dialogue** on a practice tile or change the mode during a round. The Café entre amis set alternates shared plans with the existing bespoke stories. The guided Situations exercises keep their own routes.

Two reusable goals cover going together now and arranging a later meeting. A learner can propose or respond, choose an activity, explain a reason, follow a related tangent and confirm or revise details. A gym partner can adjust to a sore knee. A café partner can react to a snack choice or move a meeting from a full terrace to a window. The same planner also supports a wildlife photography outing.

- Start with 3–4 learner turns. Level 2 has 5–7, level 3 and Libre have 8–10. The initial probabilities of an unexpected change are 9%, 34% and 68%. These are tuning defaults. The speaker alternates informal, concise and polite language. Further humor and register variation are open.
- Within the open practice sheet, successful and assisted decisions carry over by role. Unconfirmed answers, abandoned scenes and self-graded models never set a preference. Only the selected primary sense can earn credit. A linked noun such as *la rodilla* can change a response without affecting the Gym award.
- Say or type *Me tengo que ir, gracias*, *Hasta luego* or another supported farewell, or tap 👋. Choose Terminer or continue with a fresh scene. Ending early preserves confirmed mistakes and awards no XP or dialogue completion. This applies to free practice exchanges, including the older packs.
- Start at [the review protocol](RELATED.md) for a new subject. The generator is deterministic given its inputs and random seed. It accepts reviewed alternatives and offers comparison. Unrestricted conversation still belongs in Speak.

**Mosaico 1.18 preview.** Accueil and Lexique share Pratique libre → Tout voir. The 26 catalog topics and four overlapping collections have independent level choices. The three most recent shelf selections appear first on the next load. Generic groups offer vocabulary Mix, choices, recall and, with four eligible cards, Sprint. Use the book for the full list. The exercise menu for a venue can open its existing situation. Search *générateur* for the three reviewed conversational packs, Course à pied, Émotions and Au café (Café entre amis on the shelf). Search *dialogue libre*, *à trous* or *phrase entière* for a specific mode.

**Grouped navigation.** Tout voir keeps seven Lexique headings and a final Thèmes croisés group. The horizontal strip uses recency and alphabetical order. Every tile has its own 3D render, progress ring and name. Open Les verbes de A à Z for regularity, ending and tense filters. Filtering spans levels without changing their membership. Leaving filtered Mix returns to the active selection.

**Venue sentences.** Search *gym libre* or *salsa libre*, or open En situation on the expanded shelf and choose Phrases. Mix can progress from word recognition to recall, a gap and a full line. Gym has 40 models and Salsa has 20. Both have two prompts per target, a French translation and a reply. Their guided dialogues remain in Situations. A new set needs reviewed frames for each target before enabling sentence practice and separate branching exchanges before offering Dialogue in Mix.

**Mix.** The speedometer sets 2, 4 or 7 introductions per ten prompts for the current topic. The gear offers any whole number from 1 to 10 and keeps earlier choices of 6. Changes apply to the next available slot and leave the live answer intact. Reviews use the balance. A pending repair may reduce intake. The picker counts remaining words, including later stages of that topic. Previewing a later word does not validate a level or widen a filtered list. Start with recognition, then recall the same meanings and use available sentence or dialogue tasks. Three misses among the latest five scored targets can prompt a slowdown. Five successes with enough fresh supply can prompt a faster pace. Both require consent.

**Feedback.** Ordinary feedback advances after three seconds with a pause control. Choose manual or 2, 3, 5, 8 or 12 seconds in Réglages → Suite automatique. At 10 free practice prompts or 3 completed dialogues, stop on a summary with stars and earned XP. A correct independent response earns 5 XP and a correct guided response earns 2. This score never certifies proficiency. Sprint offers 5, 30 or continuous play. Continue with the band and cumulative score. Every five answers, when more cards are available, add up to two words through untimed study and independent recall.

**Conversation.** Scene order advances on entry so leaving early changes the next visit without awarding progress. Émotions rotates among support, stress and family. Café adds tasting and music. A reply such as *Necesito tu opinión* can be grammatical yet ask for an opinion where the goal calls for advice. Offer a model, retry, self-comparison or a miss without forcing a listed answer. A confirmed missed target goes to review immediately, even on an unfinished scene. Speech uncertainty alone cannot score a miss.

The 66 original patterns make 264 lines. Another 19 generate 430 using compatible slots. There are 124 alternative answers across both sets. Running now has before, during and after scenes. Café and Émotions each have three branching scenarios. A session can continue indefinitely and will eventually repeat material. The app checks reviewed formulations and offers comparison. Unrestricted speech understanding, a fixed 75/25 topic ratio and automatic publication for arbitrary categories stay outside this preview.

## Production recipe

1. Run `node scripts/subject.mjs "Course à pied" courir footing rythme carrera` or supply a new bilingual seed list. Inspect matched cards, target meanings, verbs, frames and dictionary leads separately. The local report includes dictionary provenance. Keep raw outputs outside the app. Use [context mining](CONTEXT-SOURCES.md) and the [level and topic audit](DATA-ENRICHMENT.md) to fill gaps.
2. Use the [draft and validation script](UNIT-DRAFTS.md) to prefill candidate groups and check coverage. Write reviewed French and Spanish slot pairs, aims, frame pairs and compatible replies in js/free-data.js. Each group needs at least four distinct choices. Use @ for a meaning and # for a conjugation. Supply the matching infinitive, tense and person. Include a non-conjugation model per group and at least two distinct supported verbs per pack. Check every variant for agreement, elision, temporal cues and plausible response.
3. Register the pack with a stable ID. Add the semantic family in js/taxonomy.js, reuse existing cards with their exact sense keys and add aliases where useful. Include a [topic object](IMAGES.md) in the offline list. Check global search, word-class filtering and existing history. Keep the home shortlist compact as the library grows.
4. Inspect examples(id) and variations(id), then run the checkpoint and mobile suite. Course à pied has 59 cards, Émotions 36 and Au café 39. Some verbs overlap. Connect a topic's dialogue decisions and focus words in js/exchange.js. Test the final agreement, interruptions, conflicting speech alternatives and each valid decision in both roles.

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

### Generator decisions

These are the agreed product goals. See the preview summary above for the implemented scope.

- Open a subject directly in continuous practice with a compact mode selector. Give each mode its own pace. Advance routine feedback automatically and stop at celebrations for an explicit choice. Keep quitting available throughout. Use 10–20 answers as an initial reference, with dialogue breaks between exchanges.
- Offer Mix alongside dedicated modes. Bridge a meaning across tasks. For example, recognize *el ritmo*, recall it, complete a sentence and negotiate a pace with a partner. Revisit missed vocabulary in new contexts. Keep roughly three quarters of practice on topic and allow related tangents. Apply this across a session, never force a tangent into an exchange.
- Vary time, subject, verb, tense, activity, location and qualifiers independently where compatible. Spread variation across turns. Retain agreed details until someone renegotiates them. A runner suggests going out this week, the partner mentions fatigue, they agree on an easier pace, then choose a meeting spot by the water. The first turn can vary the invitation while the last draws on shared landscape and directions vocabulary. Changing the location must preserve the agreed pace. Fatigue should affect which responses fit. Six minutes per kilometre is one possible agreement, never a universal definition of easy.
- Allow natural unfamiliar grammar when the situation calls for it. Keep progression by adjusting support. Gently suggest the matching foundation lesson, offer a single translated example in place, and preserve the exchange on return. If grammar help repeatedly interrupts practice, bias toward familiar patterns.

- Have the learner initiate, answer and ask follow-up questions within a continuous situation. Keep track of who proposed what, which details are tentative and which were accepted. A new scene starts with a clean slate.
- Accept reviewed equivalents for the requested intent. For a request to express interest, *Quiero correr mañana* and *Me gustaría correr mañana* can both work. If the objective is producing the conditional, only the second demonstrates it. Offer comparison and self-validation for an unrecognized answer. Keep the learner moving without treating uncertainty as a mistake or self-validation as independent mastery. If the answer could change the plan, let the learner select what they meant before advancing it.
- Occasionally draw on an optional editable local profile. Use a generic scene when empty. Keep optional topic, tense, verb and input preferences behind the gear. Default practice must work without visiting settings or completing a profile.
- Combine evidence for the word sense, the grammar skill and the exercise type. A learner who recognizes *ritmo* but struggles to say it should practise recalling it in a new exchange. If only the verb is unfamiliar, offer targeted grammar help and preserve the vocabulary judgement. Keep each signal separately inspectable.

### Example scenario

Use **Course à pied** as a pilot. The following is one possible exchange. Change the speakers on replay. The learner should sometimes invite the partner and sometimes respond to the invitation.

| Speaker | Spanish | French | What carries forward |
|---|---|---|---|
| Learner | ¿Salimos a correr este sábado? | On va courir ce samedi ? | Saturday proposed |
| Partner | Sí, pero estoy cansada. ¿Podemos ir más despacio? | Oui, mais je suis fatiguée. On peut ralentir un peu ? | Saturday agreed, gentler pace requested |
| Learner | Claro. ¿Qué tal a seis minutos por kilómetro? | Bien sûr. Ça te va, six minutes au kilomètre ? | Pace proposed |
| Partner | Me parece bien. ¿Dónde nos vemos? | Ça me va. On se retrouve où ? | Pace agreed, meeting place open |
| Learner | ¿Nos vemos junto al río? | On se retrouve au bord de la rivière ? | Riverside proposed |
| Partner | ¡Listo! Nos vemos el sábado junto al río. | Ça marche ! On se retrouve samedi au bord de la rivière. | Confirm the agreed day and place |

**Acceptance checks.** Change Saturday to Sunday and confirm the final line changes. Replace the river with a park and keep the agreed day and pace. Decline Saturday and ensure the partner asks for an alternative before confirming anything. Interrupt a turn for grammar help, return to the same draft and keep the mic paused. Reuse a missed word in a different frame later. Never interrupt an unfinished conversation with a milestone.

### Implementation order for the next topic

1. Validate the bilingual data with the [unit drafter](UNIT-DRAFTS.md). Retain stable meaning keys, word class, speaker, tense, agreement and reviewed equivalents.
2. Check the target can appear in Mix, Mots, De mémoire, À trous and Phrase entière. Provide enough different frames to revisit mistakes. Use the shared scheduler and existing Sprint controls.
3. Add decisions to a new scene only where the learner can affect a meaningful outcome. Test rejection, acceptance and changed plans in both roles. Never infer a decision from an unknown reply.
4. Run the same checks across all packs. Verify voice interruption, backup, glossary, sparse filters and offline operation. Review actual generated samples for naturalness.

### Mode behavior

**Mots.** Start unfamiliar words with support, such as multiple choice. Allow a spoken Spanish answer even when choices are visible, alongside tapping. As recall improves, hide the answer and ask for speech or typing. Allow reveal, retry and a return to choices. Keep voice optional. A failed transcript alone should never count as a language error. Keep timed drills optional for familiar words.

**Phrases.** Generate varied, meaningful Spanish sentences with French prompts and translations using reviewed bilingual frames and compatible vocabulary. Vary person, tense, complements and conversational follow-ups. Show a short gloss for a new supporting word so one unknown does not obscure the target skill. If the word is the target, teach it first or offer help and distinguish assisted attempts.

- With a topic, anchor each prompt in the selected meaning and respect the target word class. Permit natural supporting words outside the filter. A verb round should ask for a verb, even if the sentence also includes a noun.
- With a venue, keep the setting plausible while exploring adjacent topics. For example, go from choosing a run to how someone feels after training or suggesting a quieter route. Avoid a stock question repeated at every venue. Prioritize talking with people alongside practical tasks.
- Match semantic roles, verb complements, prepositions, gender, number, person and temporal cues before filling slots. Validate the French and Spanish together. For instance, *Ayer sentí miedo* and *Mañana hablaré con mi amiga* illustrate different time cues. Never apply a tense mechanically to a fixed expression.
- Rotate recently used frames and words, vary difficulty and include fresh vocabulary throughout. Keep a mix of weak, familiar and unseen words. Do not restrict generation to known items. If a filter is sparse, use a reviewed translated example or a supported single-word exercise and report the gap. Avoid fabricated distractors or silently dropping the filter.

## Progressive practice and local Spanish

**Agreed direction.** Use one generator for a category like Émotions, a subject like Course à pied and a venue like Au café. Start by teaching a small core with variety in familiar surroundings. Gradually increase the range of vocabulary, grammar, sentence structures and decisions. Keep free practice continuous, direct modes open and weak words in rotation. An incidental difficulty can affect review without blocking completion of the chosen topic.

**Impulso preview.** The yellow mode selector and short milestones still measure activity in the open session. The segmented ring and Progrès panel track durable topic progress across sessions. The book groups targets by the level that first introduces them, flags words to review and lists optional supporting pools. Read the [baseline and comparison](GENERATOR-AUDIT.md).

### What counts as progress

- Put core or extra on the relationship between a topic and a meaning. Keep independent evidence for the meaning itself across the whole app. A color can be core in Couleurs and background in Course à pied. A sense can be core in more than one topic. A new topic or a larger optional pool should not erase existing accomplishments.
- Separate the success of the whole utterance, the skill being practised, and errors in supporting words or grammar. Count only demonstrated skills. An assisted answer can move the introduction along without proving independent recall. Avoid awarding two successes from a single attempt. A model reply shown to the learner is exposure only.
- **Regression case.** Flujo used to penalize the shoe target when a supporting color was wrong. Compás tests this with real running sentences, including *¿Me prestas los tenis de correr rojos?* and the related color cards in the book. The simplified labels below illustrate the same distinctions.

| For a prompt asking for the red shoes | Evidence to keep |
|---|---|
| *los tenis azules* | Credit independent retrieval of the shoe term when clearly demonstrated. Correct the color and revisit *rojo* elsewhere. Do not block the running award. |
| *los tenis rojo* | Correct the plural agreement. Preserve recognition of the color. |
| *los tenis rojos* after seeing the model | Supported production. No independent recall or Sprint unlock. |
| Ambiguous transcript, paraphrase or changed meaning | Allow comparison before attributing a miss. Never infer correctness from an isolated matching word. |
| *rojo* tested directly in Couleurs | A confirmed color error counts toward that skill and the current practice target. |

### How new content should scale

Reuse stable meaning keys. The topic supplies an ordered core, optional extras and communicative goals. A bilingual pattern identifies the primary target, mapped supporting senses, compatible grammatical features and the sentence's purpose. A script can propose matches and enumerate legal combinations. Validate agreement, prepositions, sense ambiguity, translation, alternative answers and follow-up consistency before publishing. Keep a sparse topic usable with simpler activities. Avoid creating an independent engine, modal or new navigation path per subject. Review novel idioms and genuinely new social situations by hand.

Treat fixed expressions as units, including their meaning in context. Tag by function, register, geography and suitable speaker relationship. Keep regional scope separate from informality. Use *¡De una!* for enthusiastic acceptance, *¡Qué chévere!* for a positive reaction and *¿Qué más?* as an informal greeting in appropriate company. Keep the French meaning and a neutral Spanish equivalent one tap away. Use adjective variants only with compatible nouns, inflection and sense. Introduce a phrase in a partner turn, later invite the learner to use it with a different person or activity. Accept a natural neutral alternative in ordinary conversation. Reserve strict production for an explicitly targeted expression.

### Approved progression and initial calibration

1. A topic has a practical core, then two widening pools. For a fresh set, target roughly 35%, 70% and 100% of its distinct practice senses. Give the foundation at least 20 where possible, retaining space for two expansions. Start Mix with small groups of up to four. The first few goals are ordered for usefulness. Rotate other words, favour weak senses and gradually use more challenging sentences and dialogue.
2. Keep all modes and levels open. **Libre** includes all targets and contributes to the next award for its eligible words. The three ring segments are earned in order and permanent. Their boundaries freeze when started. New senses expand unstarted tiers proportionally, then enter Libre once every tier has been used. They never revoke an award. A pink dot recommends review.
3. **Découverte** can be earned in one sitting. **Pratique** and **Maîtrise** each require unaided production on three different local calendar days at that stage, or the four-mode fast track. Each stage needs attempts on every eligible meaning and strong independent production across those meanings. Initial thresholds are 80% of distinct targets for the first and 85% for later stages. These are adjustable implementation choices. A correct choice demonstrates recognition. Only unaided recall, full production and demonstrated dialogue responses can establish active use. A later confirmed miss prompts review.
4. **Fast track.** Reach at least 95% on first attempts in each of Mots including recall, Phrases including gaps, Dialogue and Sprint. It only waives the day requirement. Use up to 20 recent scored attempts per mode and require at least 10, 8, 3 and 15 respectively. Exclude guided successes, self-validation, queued retries and out-of-scope targets. A complete dialogue counts once. These sample sizes are initial tuning choices.
5. Word familiarity and form practice carry across topics. A new topic still checks active use. Introduce familiar Colombian expressions periodically in partner lines from the start and practise natural replies later. Tap the register note for a neutral alternative. Keep neutral replies valid in ordinary conversation.

| Topic | Découverte | Pratique | Maîtrise |
|---|---:|---:|---:|
| Course à pied | 21 | 41 | 59 |
| Émotions | 20 | 25 | 36 |
| Au café | 20 | 27 | 39 |

The numbers are cumulative, before optional supporting cards. An example 100-card topic starts at 35, then 70, then 100. If a learner had already started the 21-card foundation when a 59-card topic grew to 100, their targets would be 21, 70 and 100.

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
